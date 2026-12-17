import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'

process.env.INNGEST_DEV = '1'
process.env.INNGEST_BASE_URL = 'http://127.0.0.1:8288'

const { default: inngest } = await import('./api/inngest.mjs')
const { default: probar } = await import('./api/probar.mjs')

const historial = new Map()

process.on('recibo-local', registro => {
  const filas = historial.get(registro.id) || []

  historial.set(
    registro.id,
    [...filas, registro].slice(-20)
  )

  if (historial.size > 100) {
    historial.delete(historial.keys().next().value)
  }
})

createServer((req, res) => {
  const path = req.url.split('?')[0]

  if (path === '/registro') {
    const id = new URL(
      req.url,
      'http://localhost'
    ).searchParams.get('id')

    return res.writeHead(200, {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store'
    }).end(
      JSON.stringify(historial.get(id) || [])
    )
  }

  if (path === '/api/inngest') {
    return inngest(req, res)
  }

  if (path === '/api/probar') {
    return probar(req, res)
  }

  if (path === '/') {
    return res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8'
    }).end(
      readFileSync('public/index.html')
    )
  }

  res.writeHead(404).end()
}).listen(3000, '127.0.0.1', () => {
  console.log('http://127.0.0.1:3000')
})