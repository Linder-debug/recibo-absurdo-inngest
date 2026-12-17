import {
  createHmac,
  randomBytes,
  randomUUID,
  timingSafeEqual
} from 'node:crypto'

export const local =
  !process.env.VERCEL &&
  process.env.INNGEST_DEV === '1'

const secreto =
  process.env.RECIBO_SECRET ||
  (local ? randomBytes(32) : null)

function firma(texto) {
  if (!secreto || secreto.length < 32) {
    throw Error('Falta RECIBO_SECRET')
  }

  return createHmac('sha256', secreto)
    .update(texto)
    .digest('base64url')
}

export function emitir(
  dia,
  id = randomUUID(),
  evento = ''
) {
  const contenido = [
    dia,
    id,
    Date.now() + 120000,
    evento
  ].join('.')

  return contenido + '.' + firma(contenido)
}

export function leer(token) {
  if (
    typeof token !== 'string' ||
    token.length > 220
  ) {
    return null
  }

  const partes = token.split('.')

  if (partes.length !== 5) {
    return null
  }

  const mac = Buffer.from(partes.pop())

  const real = Buffer.from(
    firma(partes.join('.'))
  )

  if (
    mac.length !== real.length ||
    !timingSafeEqual(mac, real)
  ) {
    return null
  }

  const [
    dia,
    id,
    vence,
    evento
  ] = partes

  if (Date.now() >= Number(vence)) {
    return null
  }

  return {
    dia: Number(dia),
    id,
    evento
  }
}

export function identificar(
  req,
  dia,
  accion = false
) {
  const token = req.headers['x-recibo']

  if (local && !token) {
    return accion
      ? new URL(
          req.url,
          'http://localhost'
        ).searchParams.get('id')
      : randomUUID()
  }

  const pase = leer(token)

  return pase?.dia === dia && !pase.evento
    ? pase.id
    : null
}