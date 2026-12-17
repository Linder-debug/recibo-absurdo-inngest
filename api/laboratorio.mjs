import { waitUntil } from '@vercel/functions'
import { AsyncLocalStorage } from 'node:async_hooks'

const contexto = new AsyncLocalStorage()

const campos = [
  'etapa',
  'intento',
  'cuenta',
  'inicio',
  'fin',
  'numero',
  'texto',
  'destino',
  'tipo',
  'recibo',
  'variante',
  'gusta',
  'motivo'
]

process.on('recibo-local', fila => {
  const ctx = contexto.getStore()

  if (!ctx || !fila.id) return

  const data = {}

  for (const k of campos) {
    const v = fila[k]

    if (typeof v === 'string') {
      data[k] = v.slice(0, 140)
    }

    if (
      typeof v === 'boolean' ||
      Number.isFinite(v)
    ) {
      data[k] = v
    }
  }

  if (Array.isArray(fila.numeros)) {
    data.cantidad = fila.numeros.length
    data.limite = fila.limite
    data.lote = Math.min(...fila.numeros)
  }

  const ref = {
    channel: 'recibo-' + fila.id,
    topic: 'paso'
  }

  ctx.cola = ctx.cola
    .then(() => ctx.enviar(ref, data))
    .catch(() => {
      console.warn('No se pudo publicar el paso')
    })

  waitUntil(ctx.cola)
})

export function observar(handler, enviar) {
  return (req, res) =>
    contexto.run(
      {
        enviar,
        cola: Promise.resolve()
      },
      () => handler(req, res)
    )
}
