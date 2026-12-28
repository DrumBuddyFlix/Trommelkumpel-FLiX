/** webseite.mjs – schreibt die App ohne Kommentare und Werkzeuge in einen Ordner, bereit für GitHub Pages */
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const ORDNER = ['assets', 'audio', 'css', 'js', 'modules', 'vendor', 'videos', 'welt'];
const BLEIBT = new Set(['.git', 'videos']); // im Ziel nie löschen; dort liegen auch Videos, die es hier nicht gibt
const ESBUILD = 'esbuild@0.25.12';

const ziel = process.argv[2];
if (!ziel) throw new Error('Zielordner fehlt: npm run webseite -- <Ordner>');
mkdirSync(ziel, { recursive: true });
const fremd =
  readdirSync(ziel).length && !existsSync(join(ziel, '.nojekyll')) && !existsSync(join(ziel, '.git'));
if (fremd) throw new Error(`${ziel} ist nicht leer und keine frühere Webseite`);
for (const name of readdirSync(ziel)) if (!BLEIBT.has(name)) rmSync(join(ziel, name), { recursive: true });

const dateien = execFileSync('git', ['ls-files', '-z', ...ORDNER], { encoding: 'utf8' })
  .split('\0')
  .filter(Boolean);
const istCode = (d) => /\.(js|css)$/.test(d) && !d.startsWith('vendor/');
for (const d of dateien.filter((d) => !istCode(d))) {
  mkdirSync(dirname(join(ziel, d)), { recursive: true });
  cpSync(d, join(ziel, d));
}
execFileSync('npx', [
  '--yes',
  ESBUILD,
  ...dateien.filter(istCode),
  '--minify',
  '--charset=utf8',
  '--loader:.woff2=copy',
  '--outbase=.',
  `--outdir=${ziel}`,
  '--log-level=warning',
]);

// wer den Link hat, kommt hin; Suchmaschinen sollen die Seite noch nicht zeigen
const seite = readFileSync('index.html', 'utf8')
  .replace(/<meta name="claude:search"[^>]*>\n/, '')
  .replace('<meta name="theme-color"', '<meta name="robots" content="noindex">\n<meta name="theme-color"');
writeFileSync(join(ziel, 'index.html'), seite);
writeFileSync(join(ziel, '.nojekyll'), '');
console.log(`${dateien.length + 1} Dateien nach ${ziel}`);
