import assert from 'node:assert/strict';
import test from 'node:test';
import { validatePage, targetFor } from './paginas.mjs';
const front = '---\ntitle: Prueba\ndescription: Una página\n---\nTexto.';
test('una página válida tiene metadatos y título principal en el HTML', () => {
  assert.doesNotThrow(() => validatePage(front, '<html><h1 class="titulo">Prueba</h1></html>'));
  assert.throws(() => validatePage(front, '<html><h2>Prueba</h2></html>'), /h1/);
});
test('no se aceptan metadatos fuera del frontmatter', () => {
  assert.throws(() => validatePage('---\ntitle: Prueba\n---\ndescription: texto', '<h1>Prueba</h1>'), /description/);
});
test('el índice y las rutas anidadas se resuelven dentro de dist', () => {
  assert.equal(targetFor('src/content/docs/index.mdx'), 'dist/index.html');
  assert.equal(targetFor('src/content/docs/ejemplos/node.md'), 'dist/ejemplos/node/index.html');
  assert.throws(() => targetFor('src/content/docs/../secret.md'));
});

test('la pérdida de una página del despliegue hace fallar la verificación', async t => {
  const { mkdirSync, mkdtempSync, writeFileSync, rmSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const { fileURLToPath } = await import('node:url');
  const { spawnSync } = await import('node:child_process');
  const dir = mkdtempSync(join(tmpdir(), 'docs-sitio-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  mkdirSync(join(dir, 'src/content/docs'), { recursive: true });
  mkdirSync(join(dir, 'dist'));
  writeFileSync(join(dir, 'src/content/docs/index.mdx'), front);
  const run = () => spawnSync(process.execPath, [fileURLToPath(new URL('./paginas.mjs', import.meta.url))],
    { cwd: dir, env: { ...process.env, PLAN: '{"mode":"full"}' }, encoding: 'utf8' });
  writeFileSync(join(dir, 'dist/index.html'), '<h1>Prueba</h1>');
  assert.equal(run().status, 0);
  rmSync(join(dir, 'dist/index.html'));
  const failed = run();
  assert.equal(failed.status, 1);
  assert.match(failed.stderr, /dist\/index.html/);
});

test('la página de error raíz se publica en 404.html y las demás rutas conservan su directorio', () => {
  assert.equal(targetFor('src/content/docs/404.md'), 'dist/404.html');
  assert.equal(targetFor('src/content/docs/404.mdx'), 'dist/404.html');
  assert.equal(targetFor('src/content/docs/referencia/404.md'), 'dist/referencia/404/index.html');
});
