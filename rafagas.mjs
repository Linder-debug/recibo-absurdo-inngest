import { RetryAfterError } from 'inngest'
import { setTimeout as pausa } from 'node:timers/promises'
import { motor } from './flujos.mjs'

function registrar(etapa, datos) {
  const fila = {
    ...datos,
    etapa
  }

  process.emit('recibo-local', fila)
  console.info(JSON.stringify(fila))

  return fila
}

const limitar = motor.createFunction(
  {
    id: 'limitar-render',
    throttle: {
      limit: 1,
      period: '2s',
      burst: 0
    }
  },
  {
    event: 'demo3/render'
  },
  ({ event, step }) =>
    step.run('dibujar', async () => {
      const inicio = Date.now()

      await pausa(250)

      return registrar('dibujo', {
        ...event.data,
        inicio,
        fin: Date.now()
      })
    })
)

const previa = motor.createFunction(
  {
    id: 'vista-previa',
    debounce: {
      key: 'event.data.id',
      period: '3s'
    }
  },
  {
    event: 'demo3/editar'
  },
  ({ event, step }) =>
    step.run('generar', () =>
      registrar('previa', event.data)
    )
)

const repartir = motor.createFunction(
  {
    id: 'repartir'
  },
  {
    event: 'demo3/repartir'
  },
  ({ event, step }) =>
    step.sendEvent(
      'por-destino',
      ['Luna', 'Sol', 'Mar'].map(destino => ({
        name: 'demo3/destino',
        data: {
          id: event.data.id,
          destino
        }
      }))
    )
)

const entregar = motor.createFunction(
  {
    id: 'por-destino',
    retries: 2
  },
  {
    event: 'demo3/destino'
  },
  ({ event, step, attempt }) =>
    step.run('entregar', () => {
      const datos = {
        ...event.data,
        intento: attempt
      }

      if (
        datos.destino === 'Sol' &&
        attempt === 0
      ) {
        registrar('fallo', datos)

        throw new RetryAfterError(
          'Buzón de Sol ocupado',
          '1s'
        )
      }

      return registrar('enviado', datos)
    })
)

export const rafagas = [
  limitar,
  previa,
  repartir,
  entregar
]