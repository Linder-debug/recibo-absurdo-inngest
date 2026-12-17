import {
  setTimeout as pausa
} from 'node:timers/promises'

import {
  emitir,
  identificar
} from '../acceso.mjs'

import { randomUUID } from 'node:crypto'

import {
  motor,
  evento
} from '../flujos.mjs'

export default async function probar(req, res) {
  res.setHeader(
    'Content-Type',
    'application/json'
  )

  res.setHeader(
    'Cache-Control',
    'no-store'
  )

  const q = new URL(
    req.url,
    'http://localhost'
  ).searchParams

  const dia = Number(q.get('dia'))
  const accion = q.get('accion')

  const id = identificar(
    req,
    dia,
    accion
  )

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
    !Number.isInteger(dia) ||
    dia < 1 ||
    dia > 9 ||
    (accion && !valido) ||
    !/^[a-f0-9-]{36}$/.test(id)
  ) {
    return res.writeHead(400).end('{}')
  }

  const monto = dia === 2 ? -7 : 7

  const hora = Date.now() + 8000

  let seq = 0

  const crear = (
    name,
    datos = {}
  ) => ({
    id:
      id +
      '-' +
      (accion || 'inicio') +
      '-' +
      seq++,

    name,

    data: {
      id,
      ...datos
    }
  })

  let envio = crear(evento, {
    dia,
    monto
  })

  if (dia === 4) {
    envio = accion
      ? crear('demo2/aprobado', {
          id: accion === 'ajena'
            ? randomUUID()
            : id
        })
      : crear('demo2/revision')
  }

  if (dia === 5) {
    envio = accion
      ? crear('demo2/cancelado')
      : crear('demo2/programado', {
          hora
        })
  }

  if (dia === 6) {
    envio = [
      'A',
      'A',
      'A',
      'A',
      'B'
    ].map((cuenta, numero) =>
      crear('demo2/cuenta', {
        cuenta,
        numero
      })
    )
  }

  if (dia === 7) {
    envio = [1, 2, 3, 4].map(numero =>
      crear('demo3/render', {
        numero
      })
    )
  }

  if (dia === 9) {
    envio = crear('demo3/repartir')
  }

  try {
    const ids = []

    if (dia === 8) {
      for (let i = 1; i <= 8; i++) {
        if (i > 1) {
          await pausa(125)
        }

        const texto =
          'Alquiler de una nube · versión ' + i

        const r = await motor.send(
          crear('demo3/editar', {
            texto
          })
        )

        ids.push(...r.ids)
      }
    } else {
      ids.push(
        ...(await motor.send(envio)).ids
      )
    }

    const consulta =
      dia === 5 && !accion
        ? emitir(5, id, ids[0])
        : undefined

    res.writeHead(202).end(
      JSON.stringify({
        consulta,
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
