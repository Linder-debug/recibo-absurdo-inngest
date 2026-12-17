import { serve } from 'inngest/node'
import { motor, funciones } from '../flujos.mjs'

export default serve({
    client: motor,
    functions: funciones
})
