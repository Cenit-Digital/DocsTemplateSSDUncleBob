import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = 'src/content/docs';
export function targetFor(source) {
  const match = /^src\/content\/docs\/((?:[a-z0-9-]+\/)*[a-z0-9-]+)\.mdx?$/.exec(source);
  if (!match) throw new Error('Ruta de documentación inesperada: ' + source);
  if (match[1] === '404') return path.join('dist', '404.html');
  const route = match[1].split('/');
  if (route.at(-1) === 'index') route.pop();
  return path.join('dist', ...route, 'index.html');
}

export function validatePage(markdown, html) {
  const front = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(markdown)?.[1] ?? '';
  for (const key of ['title', 'description']) {
    if (!new RegExp('^' + key + ':[ \\t]+\\S', 'm').test(front)) throw new Error('Falta ' + key);
  }
  if (!/<h1(?:\s|>)/i.test(html)) throw new Error('Falta h1 en el HTML compilado');
}

function sources(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) return sources(file);
    return entry.isFile() && /\.mdx?$/.test(entry.name) ? [file] : [];
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const plan = JSON.parse(process.env.PLAN);
  const pages = plan.mode === 'affected' ? plan.tests : sources(root);
  if (!pages.length) throw new Error('La selección de páginas está vacía');
  for (const source of pages) {
    try {
      validatePage(readFileSync(source, 'utf8'), readFileSync(targetFor(source), 'utf8'));
    } catch (error) {
      throw new Error(source + ': ' + error.message, { cause: error });
    }
  }
  console.log(pages.length + ' páginas verificadas');
}
