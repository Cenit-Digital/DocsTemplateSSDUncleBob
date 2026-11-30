import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const dir = mkdtempSync(path.join(tmpdir(), 'docs-mutacion-'));
try {
  const code = readFileSync(new URL('./paginas.mjs', import.meta.url), 'utf8');
  const readOutput = "readFileSync(targetFor(source), 'utf8')";
  if (code.split(readOutput).length !== 2) throw new Error('No se reconoce la lectura de la página compilada');
  const suite = readFileSync(new URL('./paginas.test.mjs', import.meta.url));
  writeFileSync(path.join(dir, 'paginas.test.mjs'), suite);
  for (const mutant of [false, true]) {
    writeFileSync(path.join(dir, 'paginas.mjs'), mutant ? code.replace(readOutput, "'<h1>Contenido supuesto</h1>'") : code);
    const result = spawnSync(process.execPath, ['--test', '--test-reporter=tap', 'paginas.test.mjs'], { cwd: dir, encoding: 'utf8' });
    if (mutant ? result.status !== 1 || !/^not ok \d+ - la pérdida de una página/m.test(result.stdout) : result.status !== 0) {
      throw new Error('Resultado inesperado al validar la mutación: ' + (result.stdout || result.error));
    }
  }
  console.log('Mutación detectada al sustituir la página compilada por contenido supuesto');
} finally {
  rmSync(dir, { recursive: true, force: true });
}
