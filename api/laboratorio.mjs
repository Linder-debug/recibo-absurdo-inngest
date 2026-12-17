import { serve } from 'inngest4/node'

import {
  lab,
  funciones
} from '../laboratorio.mjs'

import { observar } from '../publicar.mjs'

export default observar(
  serve({
    client: lab,
    functions: funciones
  }),

  (ref, data) =>
    lab.realtime.publish(ref, data)
)
