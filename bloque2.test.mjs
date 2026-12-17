import test from 'node:test'
import assert from 'node:assert/strict'
import { setTimeout as pausa } from 'node:timers/promises'

const base = 'http://127.0.0.1:3000'

async function enviar(
  dia,
  id = '',
  accion = ''
) {
  const r = await fetch(
    base +
    '/api/probar?dia=' + dia +
    '&id=' + id +
    '&accion=' + accion,
    {
      method: 'POST',
      headers: {
        'x-demo': 'recibo'
      }
    }
  )

  assert.equal(r.status, 202)

  return r.json()
}

const filas = async r =>
  (
    await fetch(
      base + '/registro?id=' + r.id
    )
  ).json()

const etapas = async r =>
  (await filas(r)).map(f => f.etapa)

test(
  '04 · aprobación por ID y vencimiento',
  async () => {
    const a = await enviar(4)
    const b = await enviar(4)

    await pausa(2000)

    await enviar(4, a.id, 'ajena')

    await pausa(1200)

    assert.deepEqual(
      await etapas(a),
      []
    )

    await enviar(4, a.id, 'aprobar')

    await pausa(2000)

    assert.deepEqual(
      await etapas(a),
      ['aprobado']
    )

    assert.deepEqual(
      await etapas(b),
      []
    )

    await pausa(5000)

    assert.deepEqual(
      await etapas(b),
      ['vencido']
    )
  }
)

test(
  '05 · cancelar solo una entrega',
  async () => {
    const a = await enviar(5)
    const b = await enviar(5)

    await pausa(2000)

    await enviar(5, a.id, 'cancelar')

    await pausa(8000)

    const { data } = await (
      await fetch(
        'http://127.0.0.1:8288/v1/events/' +
        a.evento +
        '/runs'
      )
    ).json()

    assert.match(
      data[0].status,
      /^cancelled$/i
    )

    assert.deepEqual(
      await etapas(a),
      []
    )

    assert.deepEqual(
      await etapas(b),
      ['entrega']
    )

    assert.ok(
      (await filas(b))[0].instante >= b.hora
    )
  }
)

test(
  '06 · dos cuentas con cupos independientes',
  async () => {
    const r = await enviar(6)

    for (
      let n = 0;
      n < 50 && (await filas(r)).length < 5;
      n++
    ) {
      await pausa(300)
    }

    const lista = await filas(r)

    assert.equal(lista.length, 5)

    const a = lista
      .filter(f => f.cuenta === 'A')
      .sort((x, y) => x.inicio - y.inicio)

    const b = lista.find(
      f => f.cuenta === 'B'
    )

    assert.equal(a.length, 4)

    assert.ok(
      a.every(
        (f, i) =>
          !i || a[i - 1].fin <= f.inicio
      )
    )

    assert.ok(
      a.some(
        f =>
          f.inicio < b.fin &&
          b.inicio < f.fin
      )
    )
  }
)