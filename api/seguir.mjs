import { motor } from '../flujos.mjs'

import {
  emitir,
  leer,
  local
} from '../acceso.mjs'

export default async function seguir(req, res) {
  res.setHeader(
    'Cache-Control',
    'private, no-store'
  )

  res.setHeader(
    'Content-Type',
    'application/json'
  )

  const responder = (
    codigo,
    datos = {}
  ) =>
    res.writeHead(codigo).end(
      JSON.stringify(datos)
    )

  if (
    req.method !== 'POST' ||
    req.headers['x-demo'] !== 'recibo'
  ) {
    return responder(403)
  }

  const q = new URL(
    req.url,
    'http://localhost'
  ).searchParams

  try {
    const dia = Number(q.get('dia'))

    if (
      Number.isInteger(dia) &&
      dia >= 1 &&
      dia <= 12
    ) {
      const pase = emitir(dia)

      const { id } = leer(pase)

      const channel = 'recibo-' + id

      const { key } =
        await motor.realtime.getSubscriptionToken({
          channel,
          topics: ['paso']
        })

      const host = local
        ? 'ws://127.0.0.1:8288'
        : 'wss://api.inngest.com'

      return responder(200, {
        pase,
        channel,
        ws:
          host +
          '/v1/realtime/connect?token=' +
          encodeURIComponent(key)
      })
    }

    const p = leer(
      req.headers['x-recibo']
    )

    if (!p) {
      return responder(403)
    }

    if (!p.evento && q.has('ping')) {
      await motor.realtime.publish({
        channel: 'recibo-' + p.id,
        topic: 'paso',
        data: {
          listo: true
        }
      })

      return responder(200)
    }

    if (
      p.dia !== 5 ||
      !p.evento ||
      !q.has('estado')
    ) {
      return responder(403)
    }

    const r = await motor.inngestApi.req(
      '/v1/events/' +
      encodeURIComponent(p.evento) +
      '/runs'
    )

    if (!r.ok || !r.value.ok) {
      return responder(503)
    }

    const { data } = await r.value.json()

    const estado = data?.[0]?.status

    return responder(200, {
      cancelado: /^cancelled$/i.test(estado)
    })
  } catch {
    return responder(503)
  }
}
