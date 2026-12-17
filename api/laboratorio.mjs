import { serve } from 'inngest4/node'

import {
  lab,
  funciones
} from '../laboratorio.mjs'

export default serve({
  client: lab,
  functions: funciones
})
