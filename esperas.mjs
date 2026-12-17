import { setTimeout as pausa } from 'node:timers/promises'
import { motor } from './flujos.mjs'

function registrar(id, etapa, datos = {}) {
  const fila = {
    id,
    etapa,
    ...datos
  }

  process.emit('recibo-local', fila)
  console.info(JSON.stringify(fila))

  return fila
}

const aprobar = motor.createFunction(
  {
    id: 'aprobar'
  },
  {
    event: 'demo2/revision'
  },
  async ({ event, step }) => {
    const respuesta = await step.waitForEvent(
      'visto-bueno',
      {
        event: 'demo2/aprobado',
        match: 'data.id',
        timeout: '8s'
      }
    )

    return step.run('resolver', () =>
      registrar(
        event.data.id,
        respuesta ? 'aprobado' : 'vencido'
      )
    )
  }
)

const programar = motor.createFunction(
  {
    id: 'programar',
    cancelOn: [
      {
        event: 'demo2/cancelado',
        match: 'data.id'
      }
    ]
  },
  {
    event: 'demo2/programado'
  },
  async ({ event, step }) => {
    await step.sleepUntil(
      'hora',
      new Date(event.data.hora)
    )

    return step.run('entregar', () =>
      registrar(event.data.id, 'entrega', {
        instante: Date.now()
      })
    )
  }
)

const cuenta = motor.createFunction(
  {
    id: 'cuentas',
    concurrency: [
      {
        limit: 2
      },
      {
        limit: 1,
        key: 'event.data.cuenta'
      }
    ]
  },
  {
    event: 'demo2/cuenta'
  },
  ({ event, step }) =>
    step.run('procesar', async () => {
      const { id, cuenta, numero } = event.data

      const inicio = Date.now()

      await pausa(800)

      return registrar(id, 'procesado', {
        cuenta,
        numero,
        inicio,
        fin: Date.now()
      })
    })
)

export const esperas = [
  aprobar,
  programar,
  cuenta
]