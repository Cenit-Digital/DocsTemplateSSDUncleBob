import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { selectScope } from '../../.harness/ci-scope.mjs';
const config = JSON.parse(readFileSync(new URL('../../.harness/ci-map.json', import.meta.url)));
const example = 'src/content/docs/ejemplos/python.md';
test('un ejemplo conocido valida su HTML y la portada', () => {
  const plan = selectScope(config, [example], { event: 'pull_request' });
  assert.deepEqual(plan.tests, ['src/content/docs/index.mdx', example]);
  assert.equal(plan.mode, 'affected');
});
test('la configuración del sitio, workflows, páginas nuevas y eventos de integración validan todo', () => {
  for (const file of ['astro.config.mjs', '.github/workflows/ci.yml', 'src/content/docs/nueva.md']) {
    assert.equal(selectScope(config, [example, file], { event: 'pull_request' }).mode, 'full');
  }
  for (const event of ['push', 'schedule']) assert.equal(selectScope(config, [example], { event }).mode, 'full');
});
