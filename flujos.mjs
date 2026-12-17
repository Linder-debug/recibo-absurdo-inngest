import {
  Inngest,
  NonRetriableError,
  RetryAfterError
} from 'inngest'

import { randomUUID } from 'node:crypto'

export const motor = new Inngest({
  id: 'recibo-absurdo'
})

export const evento = 'absurdo/recibo.solicitado'

function registrar(id, etapa, detalles = {}) {
  const registro = {
    id,
    etapa,
    ...detalles
  }

  process.emit('recibo-local', registro)
  console.info(JSON.stringify(registro))

  return registro
}

function dibujar(datos, intento) {
  registrar(datos.id, 'render', {
    intento,
    redaccion: datos.redaccion
  })

  if (intento === 0) {
    throw new RetryAfterError('Atasco simulado', '1s')
  }

  return {
    ...datos,
    dibujo: '☁︎  ·  ☁︎  ·  ☁︎',
    intento
  }
}

const render = motor.createFunction(
  {
    id: 'render-hijo',
    retries: 2
  },
  {
    event: 'absurdo/render.interno'
  },
  ({ step, event, attempt }) =>
    step.run('dibujar', () =>
      dibujar(event.data, attempt)
    )
)

const recibo = motor.createFunction(
  {
    id: 'emitir',
    retries: 1,

    onFailure: ({ event, step }) =>
      step.run('aviso', () => {
        const { id, monto } = event.data.event.data

        return registrar(id, 'aviso', {
          motivo: monto <= 0
            ? 'Monto inválido'
            : 'Error de emisión'
        })
      })
  },
  {
    event: evento
  },
  async ({ step, event, attempt }) => {
    const { id, dia, monto } = event.data

    await step.run('validar', () => {
      registrar(id, 'validar', {
        intento: attempt
      })

      if (!Number.isSafeInteger(monto) || monto <= 0) {
        throw new NonRetriableError('Monto inválido')
      }

      return true
    })

    const texto = await step.run('redactar', () =>
      registrar(id, 'redactar', {
        monto,
        concepto: 'Alquiler de una nube',
        redaccion: randomUUID()
      })
    )

    const resultado = dia === 3
      ? await step.invoke('invocar-render', {
          function: render,
          data: texto
        })
      : await step.run('dibujar', () =>
          dibujar(texto, attempt)
        )

    return step.run('entregar', () =>
      registrar(id, 'entrega', {
        resultado
      })
    )
  }
)

export const funciones = [recibo, render]