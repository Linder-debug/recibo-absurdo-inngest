import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const patrones = JSON.parse(readFileSync(new URL('./patrones.json', import.meta.url), 'utf8'));

test('el contrato enumera los doce días, en orden y sin duplicados', () => {
  assert.deepEqual(patrones.map(({ dia }) => dia), Array.from({ length: 12 }, (_, i) => i + 1));
  assert.equal(new Set(patrones.map(({ clave }) => clave)).size, 12);
});

test('cada patrón tiene un escenario distinto y un estado explícito', () => {
  const escenarios = patrones.map(({ escenario }) => escenario);
  assert.equal(new Set(escenarios).size, 12);
  for (const { clave, escenario, estado } of patrones) {
    assert.match(clave, /^[a-z0-9-]+$/);
    assert.match(escenario, /^[a-z0-9-]+$/);
    assert.ok(['pendiente', 'implementado', 'verificado'].includes(estado));
  }
});
