import { serve } from 'inngest/node'

import {
  motor,
  funciones
} from '../flujos.mjs'

import { esperas } from '../esperas.mjs'
import { rafagas } from '../rafagas.mjs'
import { observar } from '../publicar.mjs'

export default observar(
  serve({
    client: motor,

    functions: [
      ...funciones,
      ...esperas,
      ...rafagas
    ]
  }),

  (ref, data) =>
    motor.realtime.publish({
      ...ref,
      data
    })
)
