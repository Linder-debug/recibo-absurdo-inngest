import { identificar } from '../acceso.mjs'

import {
  setTimeout as pausa
} from 'node:timers/promises'

import { motor } from '../flujos.mjs'

export default async function lanzar(req, res) {
  res.setHeader(
    'Content-Type',
    'application/json'
  )

  res.setHeader(
    'Cache-Control',
    'no-store'
  )

  const dia = Number(
    new URL(
      req.url,
      'http://localhost'
    ).searchParams.get('dia')
  )

  if (
    req.method !== 'POST' ||
    req.headers['x-demo'] !== 'recibo' ||
    ![10, 11, 12].includes(dia)
  ) {
    return res.writeHead(400).end('{}')
  }

  const id = identificar(req, dia)

  if (!id) {
    return res.writeHead(403).end('{}')
  }

  let seq = 0

  const crear = (name, datos) => ({
    id: id + '-' + seq++,

    name,

    data: {
      id,
      ...datos
    }
  })

  const ids = []

  async function enviar(eventos) {
    ids.push(
      ...(await motor.send(eventos)).ids
    )
  }

  try {
    if (dia === 10) {
      await enviar(
        Array.from(
          { length: 18 },
          (_, i) =>
            crear('lab/cola', {
              tipo: 'N' + i
            })
        )
      )

      await pausa(1300)

      await enviar(
        crear('lab/cola', {
          tipo: 'U',
          llegada: Date.now()
        })
      )
    }

    if (dia === 11) {
      await enviar(
        Array.from(
          { length: 120 },
          (_, numero) =>
            crear('lab/abrir', {
              numero
            })
        )
      )
    }

    if (dia === 12) {
      await enviar(
        [
          'formal',
          'absurdo',
          'formal',
          'absurdo'
        ].map((tono, i) =>
          crear('lab/tono', {
            recibo: id + '-' + i,
            tono
          })
        )
      )
    }

    res.writeHead(202).end(
      JSON.stringify({
        id,
        ids,
        evento: ids[0]
      })
    )
  } catch {
    res.writeHead(503).end('{}')
  }
}
