import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'

import {
  Worker,
  isMainThread,
  parentPort
} from 'node:worker_threads'

process.env.INNGEST_DEV = '1'

process.env.INNGEST_BASE_URL =
  'http://127.0.0.1:8288'

if (!isMainThread) {
  const {
    default: lab
  } = await import('./api/laboratorio.mjs')

  process.on('recibo-local', fila => {
    parentPort.postMessage(fila)
  })

  createServer(lab).listen(
    3001,
    '127.0.0.1',
    () => console.log('Laboratorio en 3001')
  )
} else {
  const rutas = new Map()

  for (const nombre of [
    'inngest',
    'probar',
    'lanzar',
    'seguir'
  ]) {
    rutas.set(
      '/api/' + nombre,
      (
        await import(
          './api/' + nombre + '.mjs'
        )
      ).default
    )
  }

  const historial = new Map()

  function registrar(fila) {
    const filas =
      historial.get(fila.id) || []

    historial.set(
      fila.id,
      [...filas, fila].slice(-40)
    )

    if (historial.size > 100) {
      historial.delete(
        historial.keys().next().value
      )
    }
  }

  process.on(
    'recibo-local',
    registrar
  )

  new Worker(
    new URL(import.meta.url)
  ).on('message', registrar)

  createServer((req, res) => {
    const {
      pathname,
      searchParams
    } = new URL(
      req.url,
      'http://localhost'
    )

    if (rutas.has(pathname)) {
      return rutas.get(pathname)(req, res)
    }

    if (pathname === '/registro') {
      return res.writeHead(
        200,
        {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-store'
        }
      ).end(
        JSON.stringify(
          historial.get(
            searchParams.get('id')
          ) || []
        )
      )
    }

    if (pathname === '/') {
      return res.writeHead(
        200,
        {
          'Content-Type': 'text/html; charset=utf-8'
        }
      ).end(
        readFileSync('public/index.html')
      )
    }

    res.writeHead(404).end()
  }).listen(
    3000,
    '127.0.0.1',
    () => console.log('http://127.0.0.1:3000')
  )
}