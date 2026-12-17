import { randomUUID } from 'node:crypto'
import { motor, evento } from '../flujos.mjs'

export default async function probar(req, res) {
  res.setHeader('Content-Type', 'application/json')
  res.setHeader('Cache-Control', 'no-store')

  const q = new URL(
    req.url,
    'http://localhost'
  ).searchParams

  const dia = Number(q.get('dia'))
  const accion = q.get('accion')

  const id = accion
    ? q.get('id')
    : randomUUID()

  const valido =
    (
      dia === 4 &&
      ['aprobar', 'ajena'].includes(accion)
    ) ||
    (
      dia === 5 &&
      accion === 'cancelar'
    )

  if (
    req.method !== 'POST' ||
    req.headers['x-demo'] !== 'recibo' ||
    ![1, 2, 3, 4, 5, 6].includes(dia) ||
    (accion && !valido) ||
    !/^[a-f0-9-]{36}$/.test(id)
  ) {
    return res.writeHead(400).end('{}')
  }

  const monto = dia === 2 ? -7 : 7

  const hora = Date.now() + 8000

  const crear = (nombre, datos = {}) => ({
    name: 'demo2/' + nombre,
    data: {
      id,
      ...datos
    }
  })

  let envio = {
    name: evento,
    data: {
      id,
      dia,
      monto
    }
  }

  if (dia === 4) {
    envio = accion
      ? crear('aprobado', {
          id: accion === 'ajena'
            ? randomUUID()
            : id
        })
      : crear('revision')
  }

  if (dia === 5) {
    envio = accion
      ? crear('cancelado')
      : crear('programado', { hora })
  }

  if (dia === 6) {
    envio = [
      'A',
      'A',
      'A',
      'A',
      'B'
    ].map((cuenta, numero) =>
      crear('cuenta', {
        cuenta,
        numero
      })
    )
  }

  try {
    const { ids } = await motor.send(envio)

    res.writeHead(202).end(
      JSON.stringify({
        id,
        dia,
        monto,
        hora,
        evento: ids[0],
        ids
      })
    )
  } catch {
    res.writeHead(503).end(
      '{"error":"Inngest no disponible"}'
    )
  }
}
