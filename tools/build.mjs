// Build: gabungkan src/ menjadi satu index.html di root repo.
// Font, materi bahasa, dan gambar karakter (assets/build/<kode>/*.webp) ditanam sebagai data.
import { readFileSync, writeFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'src');
const read = p => readFileSync(p, 'utf8');
const readJSON = p => JSON.parse(read(p));

// Font: fredoka-<subset>-<weight>-normal.woff2
const LATIN_EXT = 'U+0100-02AF, U+0304, U+0308, U+0329, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF';
const LATIN = 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD';
const fonts = readdirSync(join(SRC, 'fonts')).filter(f => f.endsWith('.woff2')).sort().map(f => {
  const m = f.match(/^fredoka-(latin|latin-ext)-(\d+)-normal\.woff2$/);
  if (!m) return '';
  const b64 = readFileSync(join(SRC, 'fonts', f)).toString('base64');
  return `@font-face{font-family:'Fredoka';font-style:normal;font-weight:${m[2]};font-display:swap;src:url(data:font/woff2;base64,${b64}) format('woff2');unicode-range:${m[1] === 'latin' ? LATIN : LATIN_EXT};}`;
}).join('\n');

// Materi bahasa
const contentDir = join(SRC, 'content');
const languages = readJSON(join(contentDir, 'languages.json'));
const packs = {};
for (const code of readdirSync(contentDir)) {
  const dir = join(contentDir, code);
  if (!statSync(dir).isDirectory() || !existsSync(join(dir, 'meta.json'))) continue;
  packs[code] = {
    meta: readJSON(join(dir, 'meta.json')),
    lessons: readJSON(join(dir, 'lessons.json')),
    characters: readJSON(join(dir, 'characters.json'))
  };
}

// Gambar hasil tools/process_assets.py:
//   assets/build/<kode>/c01-nama.webp -> "c01", c01-nama-skin1.webp -> "c01-skin1", maps/a1-1.webp -> "map:a1-1"
const images = {}, dims = {};
const imgRoot = join(ROOT, 'assets', 'build');
let imgCount = 0;
const addImg = (code, id, file) => {
  (images[code] ||= {})[id] = 'data:image/webp;base64,' + readFileSync(file).toString('base64');
  imgCount++;
};
if (existsSync(imgRoot)) {
  for (const code of readdirSync(imgRoot)) {
    const dir = join(imgRoot, code);
    if (!statSync(dir).isDirectory()) continue;
    for (const f of readdirSync(dir).filter(f => f.endsWith('.webp'))) {
      const m = f.match(/^([crl]\d{2})-[a-z0-9]+(-skin\d+)?\.webp$/);
      if (m) addImg(code, m[1] + (m[2] || ''), join(dir, f));
    }
    const mdir = join(dir, 'maps');
    if (existsSync(mdir)) for (const f of readdirSync(mdir).filter(f => f.endsWith('.webp'))) addImg(code, 'map:' + f.slice(0, -5), join(mdir, f));
    if (existsSync(join(dir, 'dims.json'))) dims[code] = readJSON(join(dir, 'dims.json'));
  }
}

// Aset UI: assets/ui/*.png -> assets/build/ui/*.webp (tools/process_ui.py), lalu ditanam sebagai
// variabel CSS --ui-<nama>. Hanya aset yang disebut di src/ (var(--ui-nama)) yang ikut.
try { execFileSync('python3', [join(ROOT, 'tools', 'process_ui.py')], { stdio: 'inherit' }); }
catch (e) { console.warn('process_ui.py gagal, pakai hasil lama:', e.message); }
const uiDir = join(ROOT, 'assets', 'build', 'ui');
const srcText = read(join(SRC, 'styles.css')) + readdirSync(join(SRC, 'js')).map(f => read(join(SRC, 'js', f))).join('\n');
const uiNames = [...new Set([...srcText.matchAll(/--ui-([a-z0-9-]+)/g)].map(m => m[1]))].sort();
const uiMissing = uiNames.filter(n => !existsSync(join(uiDir, n + '.webp')));
if (uiMissing.length) throw new Error('Aset UI tidak ada: ' + uiMissing.join(', '));
const uiCss = ':root{' + uiNames.map(n => `--ui-${n}:url(data:image/webp;base64,${readFileSync(join(uiDir, n + '.webp')).toString('base64')});`).join('') + '}';

const data = JSON.stringify({ languages, packs, images, dims }).replace(/</g, '\\u003c');
const jsFiles = readdirSync(join(SRC, 'js')).filter(f => f.endsWith('.js')).sort();
const js = "(function(){'use strict';\n" + jsFiles.map(f => `// ---- ${f} ----\n` + read(join(SRC, 'js', f))).join('\n') + '\n})();';

let html = read(join(SRC, 'index.html'));
const put = (marker, value) => {
  if (!html.includes(marker)) throw new Error('Marker hilang: ' + marker);
  html = html.split(marker).join(value);
};
put('/*FONTS*/', fonts);
put('/*STYLE*/', uiCss + '\n' + read(join(SRC, 'styles.css')));
put('/*DATA*/', data);
put('/*JS*/', js.replace(/<\/script/gi, '<\\/script'));

writeFileSync(join(ROOT, 'index.html'), html);
console.log(`index.html: ${(html.length / 1024).toFixed(1)} KB · bahasa: ${Object.keys(packs).join(', ')} · gambar: ${imgCount} · aset UI: ${uiNames.length}`);
