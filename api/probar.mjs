import { randomUUID } from 'node:crypto'
import { motor, evento } from '../flujos.mjs'

export default async function probar(req, res) {
    res.setHeader('Content-Type', 'application/json')
    res.setHeader('Cache-Control', 'no-store')

  const dia = Number(
        new URL(req.url, 'http://localhost').searchParams.get('dia')
      )

  if (
        req.method !== 'POST' ||
        req.headers['x-demo'] !== 'recibo' ||
        ![1, 2, 3].includes(dia)
      ) {
        res.writeHead(400).end('{}')
        return
  }

  const data = {
        id: randomUUID(),
        dia,
        monto: dia === 2 ? -7 : 7
  }

  try {
        const { ids } = await motor.send({
                name: evento,
                data
        })

      res.writeHead(202).end(
              JSON.stringify({
                        ...data,
                        evento: ids[0]
              })
            )
  } catch {
        res.writeHead(503).end(
                '{"error":"No se pudo enviar el evento a Inngest"}'
              )
  }
}
