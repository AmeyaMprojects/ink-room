// Cache-busting without a build step. GitHub Pages lets browsers keep files for 10 minutes; a page that
// gets new HTML but old cached modules breaks (a new import meets an old file). So every JS/CSS URL
// carries ?v=<hash of all asset files>, and the import map gives nested module imports the same stamp.
// Run `npm run stamp` after changing any JS or CSS; the version test fails until you do.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const PAGES = ['index.html', 'work.html'];

function walk(dir) {
  return readdirSync(dir).flatMap(f => { const p = join(dir, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
}
const assets = () => ['js', 'css', 'lib'].flatMap(d => walk(join(ROOT, d))).filter(f => /\.(js|css)$/.test(f)).sort();

export function assetVersion() {
  const h = createHash('sha1');
  for (const f of assets()) h.update(relative(ROOT, f)).update(readFileSync(f));
  return h.digest('hex').slice(0, 8);
}

function importMap(v) {
  const imports = { three: `./lib/three.module.min.js?v=${v}` };
  for (const f of assets()) {
    const rel = './' + relative(ROOT, f).split('\\').join('/');
    if (rel.endsWith('.js')) imports[rel] = `${rel}?v=${v}`;
  }
  return `<script type="importmap">${JSON.stringify({ imports })}</script>`;
}

export function stamp() {
  const v = assetVersion();
  for (const page of PAGES) {
    const file = join(ROOT, page);
    let html = readFileSync(file, 'utf8');
    html = html.replace(/((?:src|href)="(?:js|css|lib)\/[^"?]+)(?:\?v=[^"]*)?"/g, `$1?v=${v}"`);
    html = /<script type="importmap">.*?<\/script>/s.test(html)
      ? html.replace(/<script type="importmap">.*?<\/script>/s, importMap(v))
      : html.replace('</head>', `${importMap(v)}\n</head>`);
    writeFileSync(file, html);
  }
  return v;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) console.log('stamped', stamp());
