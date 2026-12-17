import test from 'node:test'
import assert from 'node:assert/strict'
import { setTimeout as pausa } from 'node:timers/promises'

const base = 'http://127.0.0.1:3000'

async function probar(dia, enviados, total) {
  const r = await fetch(
    base + '/api/lanzar?dia=' + dia,
    {
      method: 'POST',
      headers: {
        'x-demo': 'recibo'
      }
    }
  )

  assert.equal(r.status, 202)

  const { id, ids } = await r.json()

  assert.equal(ids.length, enviados)
  assert.equal(new Set(ids).size, enviados)

  const leer = async () =>
    (
      await fetch(
        base + '/registro?id=' + id
      )
    ).json()

  const contar = filas =>
    dia === 11
      ? filas.reduce(
          (n, f) => n + f.numeros.length,
          0
        )
      : filas.length

  for (let i = 0; i < 150; i++) {
    await pausa(300)

    if (contar(await leer()) < total) {
      continue
    }

    await pausa(1000)

    const filas = await leer()

    assert.equal(contar(filas), total)

    assert.ok(
      filas.every(f => f.id === id)
    )

    return filas
  }

  assert.fail('Tiempo agotado para ' + id)
}

test(
  '10 · la urgente adelanta sin interrumpir',
  async () => {
    const filas = (
      await probar(10, 19, 19)
    ).sort(
      (a, b) => a.inicio - b.inicio
    )

    assert.equal(
      new Set(filas.map(f => f.tipo)).size,
      19
    )

    const i = filas.findIndex(
      f => f.tipo === 'U'
    )

    assert.ok(i > 0 && i < 18)

    assert.ok(
      filas[0].inicio < filas[i].llegada
    )

    assert.ok(
      filas.every(
        (f, j) =>
          f.fin - f.inicio >= 650 &&
          (
            !j ||
            filas[j - 1].fin <= f.inicio
          )
      )
    )
  }
)

test(
  '11 · 120 aperturas sin pérdidas ni duplicados',
  async () => {
    const filas = await probar(11, 120, 120)

    const max = filas[0].limite

    assert.ok([5, 50].includes(max))

    assert.ok(
      filas.every(
        f =>
          f.limite === max &&
          f.numeros.length > 0 &&
          f.numeros.length <= max
      )
    )

    assert.ok(
      filas.length >= Math.ceil(120 / max)
    )

    console.log(
      'Máximo',
      max,
      '· escrituras',
      filas.length,
      filas.map(f => f.numeros.length)
    )

    assert.deepEqual(
      filas
        .flatMap(f => f.numeros)
        .sort((a, b) => a - b),

      Array.from(
        { length: 120 },
        (_, i) => i
      )
    )
  }
)

test(
  '12 · texto y reacción de cada variante',
  async () => {
    const filas = await probar(12, 4, 4)

    for (let i = 0; i < 4; i++) {
      const f = filas.find(
        x => x.recibo === x.id + '-' + i
      )

      assert.ok(f)

      assert.equal(
        f.variante,
        i % 2 ? 'absurdo' : 'formal'
      )

      assert.match(
        f.texto,
        i % 2 ? /llaves/ : /Alquiler/
      )

      assert.equal(f.gusta, i !== 0)
    }
  }
)