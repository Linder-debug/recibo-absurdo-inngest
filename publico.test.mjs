import test from 'node:test'
import assert from 'node:assert/strict'

import {
  setTimeout as pausa
} from 'node:timers/promises'

import { once } from 'node:events'

async function post(
  ruta,
  pase = '',
  ok = true
) {
  const r = await fetch(
    'http://127.0.0.1:3000/api/' + ruta,
    {
      method: 'POST',

      headers: {
        'x-demo': 'recibo',
        'x-recibo': pase
      }
    }
  )

  if (!ok) {
    return assert.ok(
      [400, 403].includes(r.status)
    )
  }

  assert.ok(r.ok, ruta)

  assert.match(
    r.headers.get('cache-control'),
    /no-store/
  )

  return r.json()
}

async function abrir(t, dia) {
  const {
    ws,
    pase,
    channel
  } = await post(
    'seguir?dia=' + dia
  )

  const socket = new WebSocket(ws)

  t.after(() => socket.close())

  const filas = []

  let listo = false

  socket.onmessage = e => {
    const m = JSON.parse(e.data)

    if (m.kind !== 'data') {
      return
    }

    assert.equal(
      m.channel,
      channel
    )

    assert.equal(
      m.topic,
      'paso'
    )

    if (m.data.listo) {
      listo = true
    } else {
      filas.push(m.data)
    }
  }

  await once(
    socket,
    'open',
    {
      signal: AbortSignal.timeout(5000)
    }
  )

  for (
    let i = 0;
    i < 6 && !listo;
    i++
  ) {
    await post(
      'seguir?ping',
      pase
    )

    await pausa(250)
  }

  assert.ok(listo)

  return {
    filas,
    pase,
    channel
  }
}

test(
  'rechaza pases alterados y de otro día',
  async () => {
    const { pase } = await post(
      'seguir?dia=4'
    )

    await post(
      'seguir?estado',
      pase,
      false
    )

    await post(
      'probar?dia=5&accion=cancelar',
      pase,
      false
    )

    await post(
      'probar?dia=4&accion=aprobar',
      pase + 'x',
      false
    )

    await post(
      'lanzar?dia=11',
      pase,
      false
    )
  }
)

test(
  'dos visitantes reciben solo sus pasos',
  async t => {
    const a = await abrir(t, 2)
    const b = await abrir(t, 12)

    assert.notEqual(
      a.channel,
      b.channel
    )

    await Promise.all([
      post('probar?dia=2', a.pase),
      post('lanzar?dia=12', b.pase)
    ])

    for (
      let i = 0;
      i < 50 &&
      (
        a.filas.length < 2 ||
        b.filas.length < 4
      );
      i++
    ) {
      await pausa(300)
    }

    await pausa(500)

    assert.deepEqual(
      a.filas
        .map(f => f.etapa)
        .sort(),
      [
        'aviso',
        'validar'
      ]
    )

    assert.deepEqual(
      b.filas
        .map(f => f.variante)
        .sort(),
      [
        'absurdo',
        'absurdo',
        'formal',
        'formal'
      ]
    )

    for (const f of [
      ...a.filas,
      ...b.filas
    ]) {
      assert.ok(
        !(
          'id' in f ||
          'resultado' in f ||
          '_inngest' in f
        )
      )
    }
  }
)

test(
  'cancelación confirmada por Inngest',
  async t => {
    const {
      pase,
      filas
    } = await abrir(t, 5)

    const {
      consulta
    } = await post(
      'probar?dia=5',
      pase
    )

    await pausa(2000)

    await post(
      'probar?dia=5&accion=cancelar',
      pase
    )

    await pausa(7500)

    assert.equal(
      (
        await post(
          'seguir?estado',
          consulta
        )
      ).cancelado,
      true
    )

    assert.deepEqual(filas, [])
  }
)

test(
  'sin modo local exige firma, caducidad y día correcto',
  async t => {
    const {
      randomBytes
    } = await import('node:crypto')

    const anterior =
      process.env.RECIBO_SECRET

    process.env.RECIBO_SECRET =
      randomBytes(32).toString('hex')

    const {
      emitir,
      identificar
    } = await import(
      './acceso.mjs?prueba'
    )

    if (anterior === undefined) {
      delete process.env.RECIBO_SECRET
    } else {
      process.env.RECIBO_SECRET =
        anterior
    }

    const req = {
      headers: {}
    }

    assert.equal(
      identificar(req, 4),
      null
    )

    req.headers['x-recibo'] =
      emitir(4)

    assert.ok(
      identificar(req, 4)
    )

    assert.equal(
      identificar(req, 5),
      null
    )

    const futuro =
      Date.now() + 121000

    t.mock.method(
      Date,
      'now',
      () => futuro
    )

    assert.equal(
      identificar(req, 4),
      null
    )
  }
)