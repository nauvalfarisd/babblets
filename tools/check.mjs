// Validasi konten + smoke test headless (Playwright, jika tersedia).
// Pakai: node tools/check.mjs [--shots <folder>]
import { readFileSync, readdirSync, existsSync, statSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];
const err = m => errors.push(m);

// ---- Validasi konten ----
const cdir = join(ROOT, 'src', 'content');
for (const code of readdirSync(cdir)) {
  const d = join(cdir, code);
  if (!statSync(d).isDirectory()) continue;
  const meta = JSON.parse(readFileSync(join(d, 'meta.json'), 'utf8'));
  const lessons = JSON.parse(readFileSync(join(d, 'lessons.json'), 'utf8'));
  const chars = JSON.parse(readFileSync(join(d, 'characters.json'), 'utf8'));
  if (!meta.speechLang) err(`${code}: speechLang kosong`);
  const ids = new Set();
  for (const ch of lessons.chapters) {
    for (const st of [...ch.stages, ch.boss].filter(Boolean)) {
      if (ids.has(st.id)) err(`${code}: id stage ganda ${st.id}`);
      ids.add(st.id);
      (st.questions || []).forEach((q, i) => { if (!(q.a >= 0 && q.a < q.o.length)) err(`${code}/${st.id} q${i}: jawaban di luar opsi`); });
      (st.vocab || []).forEach((v, i) => {
        if (!v.w || !v.m) err(`${code}/${st.id} v${i}: w/m kosong`);
        if (v.art && !meta.articles.includes(v.art)) err(`${code}/${st.id} v${i}: artikel tidak dikenal`);
      });
      if (st.vocab && st.vocab.length < 3) err(`${code}/${st.id}: vocab < 3 (distraktor kurang)`);
    }
  }
  const cids = new Set();
  for (const c of chars.characters) {
    if (cids.has(c.id)) err(`${code}: id karakter ganda ${c.id}`);
    cids.add(c.id);
    if (c.banner !== null && !meta.banners.some(b => b.id === c.banner)) err(`${code}/${c.id}: banner tidak ada`);
    if (!c.parts || c.parts.length < 2) err(`${code}/${c.id}: parts < 2`);
  }
  for (const s of chars.skins || []) if (!cids.has(s.char)) err(`${code}/${s.id}: karakter skin tidak ada`);
  console.log(`konten ${code}: ${ids.size} stage, ${cids.size} karakter`);
}

// ---- Smoke test ----
let chromium;
try { chromium = createRequire(import.meta.url)('playwright').chromium; }
catch (e) { try { chromium = createRequire('/usr/lib/node_modules/')('playwright').chromium; } catch (e2) { chromium = null; } }
const shotsIdx = process.argv.indexOf('--shots');
const shots = shotsIdx > 0 ? process.argv[shotsIdx + 1] : null;

if (chromium && existsSync(join(ROOT, 'index.html'))) {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 390, height: 780 } });
  page.on('pageerror', e => err('JS error: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') err('console: ' + m.text()); });
  page.on('request', r => { if (!r.url().startsWith('file:') && !r.url().startsWith('data:')) err('request eksternal: ' + r.url()); });
  await page.goto(pathToFileURL(join(ROOT, 'index.html')).href);
  const shot = async n => { if (shots) { mkdirSync(shots, { recursive: true }); await page.screenshot({ path: join(shots, n + '.png') }); } };
  await shot('01-lang');
  await page.click('#sp-go');
  await page.click('.lang-card[data-code="de"]');
  await page.waitForSelector('.map-screen');
  await shot('02-map-intro');
  await page.click('#i-learn');
  await page.click('.node[data-stage$="-1"]');
  await page.click('#s-go');
  await page.waitForSelector('.vocab-list');
  await shot('03-lesson');
  await page.click('#l-go');
  // Jawab semua soal dengan benar
  for (let i = 0; i < 20; i++) {
    if (!(await page.$('.quiz'))) break;
    const ans = await page.evaluate(() => { const st = window.__lg.Quiz.st; return st.questions[st.idx].answer; });
    if (i === 1) await shot('04-quiz');
    await page.click(`.opt[data-i="${ans}"]`);
    if (i === 1) await shot('05-feedback');
    await page.click('#q-next');
  }
  await page.waitForSelector('.result');
  await shot('06-result');
  const cur = await page.evaluate(() => window.__lg.Store.L().cur.A);
  if (cur !== 330) err('Münze setelah stage 1 harus 330, dapat ' + cur);
  await page.evaluate(() => { window.__lg.Store.data.testMode = false; });
  await page.click('#r-gacha');
  await page.waitForSelector('.banner');
  await shot('07-gacha');
  await page.click('.pull[data-n="1"]');
  await page.click('.rslot .bb-card');
  await page.waitForTimeout(800);
  await shot('08-reveal');
  await page.click('#rv-done');
  // Gacha: aturan "selalu karakter baru" sampai rarity lengkap
  const res = await page.evaluate(() => {
    const { Store, Gacha, Content } = window.__lg;
    const L = Store.L(); L.cur.A += 5000;
    const b = Content.meta().banners[0];
    const r = Gacha.pull(b, 9);
    return { owned: Object.keys(L.owned).length, newCount: r.filter(x => x.isNew).length };
  });
  console.log('gacha 10 tarikan total → karakter unik:', res.owned);
  await page.click('#nav button[data-go="collection"]');
  await shot('09-collection');
  await page.click('.ccard');
  await shot('10-detail');
  await page.click('#nav button[data-go="dungeon"]');
  await shot('11-dungeon');
  await page.click('#dg-go');
  await page.waitForSelector('.quiz');
  await page.click('#nav button[data-go="map"]').catch(() => {});
  const code = await page.evaluate(() => window.__lg.Store.exportCode());
  const ok = await page.evaluate(c => { window.__lg.Store.importCode(c); return window.__lg.Store.data.lang; }, code);
  if (ok !== 'de') err('export/import gagal');
  await page.evaluate(() => window.__lg.UI.go('map'));
  await shot('12-map-after');
  await browser.close();
  console.log('smoke test selesai');
} else {
  console.log('Playwright tidak tersedia, smoke test dilewati');
}

if (errors.length) { console.error('GAGAL:\n- ' + errors.join('\n- ')); process.exit(1); }
console.log('OK');
