import {
  Inngest,
  experiment
} from 'inngest4'

import {
  createScorer,
  scoreMiddleware
} from 'inngest4/experimental'

import { z } from 'zod'

import {
  setTimeout as pausa
} from 'node:timers/promises'

export const lab = new Inngest({
  id: 'recibo-laboratorio',
  middleware: [
    scoreMiddleware()
  ]
})

function guardar(fila) {
  process.emit('recibo-local', fila)
  console.info(JSON.stringify(fila))

  return fila
}

const cola = lab.createFunction(
  {
    id: 'cola',

    triggers: [
      {
        event: 'lab/cola'
      }
    ],

    concurrency: {
      limit: 1
    },

    priority: {
      run: "event.data.tipo == 'U' ? 120 : 0"
    }
  },
  ({ event, step }) =>
    step.run('entregar', async () => {
      const inicio = Date.now()

      await pausa(700)

      return guardar({
        ...event.data,
        inicio,
        fin: Date.now()
      })
    })
)

const lotes = lab.createFunction(
  {
    id: 'aperturas',

    triggers: [
      {
        event: 'lab/abrir'
      }
    ],

    batchEvents: {
      maxSize: 50,
      timeout: '5s',
      key: 'event.data.id'
    }
  },
  ({ events, step }) =>
    step.run('escribir', () =>
      guardar({
        id: events[0].data.id,
        numeros: events.map(
          e => e.data.numero
        )
      })
    )
)

const evaluar = createScorer(
  lab,
  {
    id: 'evaluar-reaccion',

    schema: z.object({
      id: z.string(),
      recibo: z.string(),
      variante: z.string(),
      texto: z.string()
    })
  },
  async ({ event, step, parents }) => {
    const {
      id,
      recibo,
      variante,
      texto
    } = event.data

    const ref = parents[0].experiment

    if (
      ref?.experimentName !== 'tono-recibo' ||
      ref.variant !== variante
    ) {
      throw Error('Atribución incorrecta')
    }

    const gusta = await step.run(
      'reaccion-ficticia',
      () => !recibo.endsWith('-0')
    )

    await step.run('atribuir', () =>
      guardar({
        id,
        recibo,
        variante,
        texto,
        gusta
      })
    )

    return {
      name: 'me-gusta',
      value: gusta
    }
  }
)

const tonos = lab.createFunction(
  {
    id: 'tonos',

    triggers: [
      {
        event: 'lab/tono'
      }
    ]
  },
  async ({
    event,
    step,
    group,
    defer
  }) => {
    const {
      id,
      recibo,
      tono
    } = event.data

    const {
      result,
      variant,
      experimentRef
    } = await group.experiment(
      'tono-recibo',
      {
        variants: {
          formal: () =>
            step.run(
              'formal',
              () => 'Alquiler de una nube por un día.'
            ),

          absurdo: () =>
            step.run(
              'absurdo',
              () => 'Tu nube tiene llaves. Devuélvela sin lluvia.'
            )
        },

        select: experiment.fixed(tono)
      }
    )

    const data = {
      id,
      recibo,
      variante: variant,
      texto: result
    }

    defer('reaccion', {
      function: evaluar,
      data,
      experiment: experimentRef
    })

    return data
  }
)

export const funciones = [
  cola,
  lotes,
  tonos,
  evaluar
]