import test from 'node:test'
import assert from 'node:assert/strict'
import { setTimeout as pausa } from 'node:timers/promises'

const base = 'http://127.0.0.1:3000'

async function probar(
  dia,
  eventos,
  cantidad,
  margen
) {
  const r = await fetch(
    base + '/api/probar?dia=' + dia,
    {
      method: 'POST',
      headers: {
        'x-demo': 'recibo'
      }
    }
  )

  assert.equal(r.status, 202)

  const { id, ids } = await r.json()

  assert.equal(ids.length, eventos)

  assert.equal(
    new Set(ids).size,
    eventos
  )

  const leer = async () =>
    (
      await fetch(
        base + '/registro?id=' + id
      )
    ).json()

  for (let i = 0; i < 120; i++) {
    if ((await leer()).length >= cantidad) {
      await pausa(margen)

      const filas = await leer()

      assert.equal(
        filas.length,
        cantidad
      )

      return filas
    }

    await pausa(250)
  }

  assert.fail(
    'Tiempo agotado para ' + id
  )
}

test(
  '07 · cuatro inicios espaciados',
  async () => {
    const filas = (
      await probar(7, 4, 4, 500)
    ).sort(
      (a, b) => a.inicio - b.inicio
    )

    assert.deepEqual(
      filas.map(f => f.numero).sort(),
      [1, 2, 3, 4]
    )

    for (const [i, f] of filas.entries()) {
      assert.equal(
        f.etapa,
        'dibujo'
      )

      if (i) {
        assert.ok(
          f.inicio >= filas[i - 1].fin
        )

        assert.ok(
          f.inicio - filas[i - 1].inicio >= 1500
        )
      }
    }
  }
)

test(
  '08 · ocho ediciones y una vista previa',
  async () => {
    const [f] = await probar(
      8,
      8,
      1,
      3500
    )

    assert.equal(
      f.etapa,
      'previa'
    )

    assert.equal(
      f.texto,
      'Alquiler de una nube · versión 8'
    )
  }
)

test(
  '09 · solo Sol reintenta',
  async () => {
    const filas = await probar(
      9,
      1,
      4,
      2000
    )

    const historial = destino =>
      filas
        .filter(f => f.destino === destino)
        .map(f => [
          f.etapa,
          f.intento
        ])

    assert.deepEqual(
      historial('Luna'),
      [
        ['enviado', 0]
      ]
    )

    assert.deepEqual(
      historial('Mar'),
      [
        ['enviado', 0]
      ]
    )

    assert.deepEqual(
      historial('Sol'),
      [
        ['fallo', 0],
        ['enviado', 1]
      ]
    )
  }
)