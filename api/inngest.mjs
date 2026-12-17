import { serve } from 'inngest/node'
import { motor, funciones } from '../flujos.mjs'
import { esperas } from '../esperas.mjs'
import { rafagas } from '../rafagas.mjs'

export default serve({
  client: motor,
  functions: [
    ...funciones,
    ...esperas,
    ...rafagas
  ]
})
