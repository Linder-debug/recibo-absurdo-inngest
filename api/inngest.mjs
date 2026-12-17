import { serve } from 'inngest/node'
import { motor, funciones } from '../flujos.mjs'
import { esperas } from '../esperas.mjs'

export default serve({
  client: motor,
  functions: [
    ...funciones,
    ...esperas
  ]
})
