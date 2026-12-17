import assert from 'node:assert/strict'
import test from 'node:test'
import { setTimeout as pausa } from 'node:timers/promises'

const base = 'http://127.0.0.1:3000'

for (const dia of [1, 2, 3]) {
  test('Dev Server · día ' + dia, async () => {
    const respuesta = await fetch(
      base + '/api/probar?dia=' + dia,
      {
        method: 'POST',
        headers: {
          'x-demo': 'recibo'
        }
      }
    )

    assert.equal(respuesta.status, 202)

    const { id, evento } = await respuesta.json()

    for (let i = 0; i < 50; i++) {
      await pausa(300)

      const filas = await (
        await fetch(base + '/registro?id=' + id)
      ).json()

      if (
        !filas.some(f =>
          ['aviso', 'entrega'].includes(f.etapa)
        )
      ) {
        continue
      }

      await pausa(800)

      const { data } = await (
        await fetch(
          'http://127.0.0.1:8288/v1/events/' +
          evento +
          '/runs'
        )
      ).json()

      const run = data?.[0]

      if (!run?.ended_at) continue

      assert.equal(
        run.status,
        dia === 2 ? 'Failed' : 'Completed'
      )

      const etapas = filas.map(f => f.etapa)

      if (dia === 2) {
        assert.deepEqual(etapas, [
          'validar',
          'aviso'
        ])

        assert.equal(
          filas[1].motivo,
          'Monto inválido'
        )
      } else {
        assert.deepEqual(etapas, [
          'validar',
          'redactar',
          'render',
          'render',
          'entrega'
        ])

        assert.deepEqual(
          filas.slice(2, 4).map(f => f.intento),
          [0, 1]
        )

        for (const f of filas.slice(2, 4)) {
          assert.equal(
            f.redaccion,
            filas[1].redaccion
          )
        }

        assert.equal(
          run.output.resultado.redaccion,
          filas[1].redaccion
        )

        assert.equal(
          Boolean(
            run.output.resultado._inngest?.correlation_id
          ),
          dia === 3
        )
      }

      return
    }

    assert.fail(
      'No hubo resultado final para ' + id
    )
  })
}