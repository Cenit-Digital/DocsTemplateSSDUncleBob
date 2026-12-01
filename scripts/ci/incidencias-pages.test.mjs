import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const workflow = (nombre) => readFileSync(new URL('../../.github/workflows/' + nombre + '.yml', import.meta.url), 'utf8');

test('el resultado de Pages activa su propio aviso en los push de main', () => {
  const nombre = workflow('deploy').match(/^name: (.+)$/m)[1];
  const aviso = workflow('incidencias-pages');
  assert.ok(aviso.includes("workflows: ['" + nombre + "']"));
  assert.match(aviso, /types: \[completed\]/);
  assert.match(aviso, /branches: \[main\]/);
  assert.match(aviso, /workflow_run\.event == 'push'/);
  assert.match(aviso, /workflow_run\.head_repository\.full_name == github\.repository/);
  assert.match(aviso, /INTENTO: \$\{\{ github\.event\.workflow_run\.run_attempt \}\}/);
  assert.match(aviso, /--run-url "\$URL_RUN" --attempt "\$INTENTO"/);
});

test('el aviso de la documentación se ejecuta en GitHub con escritura limitada a incidencias', () => {
  const aviso = workflow('incidencias-pages');
  assert.match(aviso, /^permissions: \{\}$/m);
  assert.match(aviso, /runs-on: ubuntu-24\.04/);
  assert.deepEqual(aviso.match(/^\s*[\w-]+: write$/gm)?.map(s => s.trim()), ['issues: write']);
  assert.match(aviso, /persist-credentials: false/);
  assert.doesNotMatch(aviso, /cenit-runners|download-artifact|head_sha|pull_request_target/);
});
