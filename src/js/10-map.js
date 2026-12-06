// Layar peta: pulau isometrik dengan node stage
const MAP_W = 360, MAP_H = 640;
const NODE_POS = [[95, 520], [222, 486], [272, 398], [160, 352], [92, 268], [206, 178]];

function islandSVG(nodes) {
  const top = 'M40 480 C26 430 62 410 52 366 C40 306 44 258 72 218 C92 178 112 146 152 118 C194 96 244 106 272 136 C302 168 292 216 302 256 C322 306 334 350 314 398 C302 440 324 482 294 524 C262 566 200 562 150 568 C98 574 50 534 40 480Z';
  const road = 'M' + nodes.map(p => p.join(' ')).join(' L');
  const trees = [[70, 420], [60, 330], [120, 220], [250, 250], [290, 300], [300, 460], [140, 450], [250, 540], [110, 560], [235, 120]];
  const waves = [[30, 70], [110, 40], [20, 600], [300, 610], [330, 200], [20, 250], [330, 440]];
  return `<svg viewBox="0 0 ${MAP_W} ${MAP_H}" preserveAspectRatio="xMidYMid meet" class="map-svg">
    ${waves.map(([x, y]) => `<path d="M${x} ${y} q8 -6 16 0 t16 0" fill="none" stroke="#bfeaf7" stroke-width="3" stroke-linecap="round" opacity=".8"/>`).join('')}
    <g transform="translate(300 64)" opacity=".75">
      <ellipse rx="44" ry="20" cy="10" fill="#9a8cc4"/><ellipse rx="44" ry="20" fill="#cfe9a6" stroke="${INK}" stroke-width="3"/>
      <g transform="translate(-7 -9)" style="color:${INK}">${Icon.lock(14)}</g>
    </g>
    <path d="${top}" transform="translate(0 20)" fill="#9a86c8" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="${top}" fill="#b6e27e" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M70 300 C120 280 170 300 200 340 C230 380 280 400 300 380 L310 420 C280 450 200 440 170 400 C140 360 90 360 60 360Z" fill="#f6efd9" opacity=".9"/>
    <path d="${road}" fill="none" stroke="#f6efd9" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${road}" fill="none" stroke="#d9c9a3" stroke-width="3" stroke-dasharray="2 10" stroke-linecap="round" stroke-linejoin="round"/>
    ${trees.map(([x, y]) => `<g transform="translate(${x} ${y})"><rect x="-3" y="2" width="6" height="10" rx="2" fill="#a0724a"/><circle r="11" fill="#6cc25a" stroke="${INK}" stroke-width="3"/><circle cx="-3" cy="-3" r="3.5" fill="#9be07a"/></g>`).join('')}
  </svg>`;
}

Screens.map = {
  html() {
    const ch = Content.pack().lessons.chapters[0];
    const stages = Content.flat().filter(s => s.chapter === ch);
    const next = Content.nextStage();
    const done = stages.filter(s => Content.isCleared(s.id)).length;
    const L = Store.L();
    const owned = Content.chars().filter(c => L.owned[c.id]);
    const side = owned.slice(0, 6);
    const nodes = stages.map((s, i) => {
      const [x, y] = NODE_POS[i] || [180, 300 - i * 40];
      const cleared = Content.isCleared(s.id), open = Content.isUnlocked(s.id);
      const state = cleared ? 'cleared' : open ? 'open' : 'locked';
      const inner = cleared ? Icon.check(22) : !open ? Icon.lock(18) : s.boss ? Icon.crown(26) : s.num;
      const isNext = next && next.id === s.id;
      return `<button class="node ${state} ${s.boss ? 'boss' : ''} ${isNext ? 'next' : ''}" data-stage="${s.id}" style="left:${x / MAP_W * 100}%;top:${y / MAP_H * 100}%">
        <span class="node-dot">${s.boss && open && !cleared ? Icon.crown(26) : inner}</span>
        <span class="node-label">${esc(s.boss ? 'Boss' : s.title)}</span>
        ${isNext ? `<span class="hero">${L.avatar ? charArt(Content.char(L.avatar)) : heroSVG()}</span>` : ''}
      </button>`;
    }).join('');
    const sideHTML = side.map((c, i) => {
      const left = i % 2 === 0, row = Math.floor(i / 2);
      return `<button class="side-char ${left ? 'l' : 'r'}" data-char="${c.id}" style="top:${14 + row * 13}%">${charArt(c)}<span>${esc(c.name)}</span></button>`;
    }).join('');
    return `<div class="map-screen">
      <div class="chapter-chip"><b>${esc(ch.id)}</b> ${esc(ch.title)} <span>${done}/${stages.length}</span></div>
      <div class="map-wrap">${islandSVG(NODE_POS.slice(0, stages.length))}
        <div class="cloud c1"></div><div class="cloud c2"></div>
        ${nodes}${sideHTML}
        <div class="soon" style="left:${300 / MAP_W * 100}%;top:${108 / MAP_H * 100}%">A1-2 · segera</div>
      </div>
      <div class="cta-float">
        <button class="cta" id="cta">${next ? `${Icon.play(20)} ${next.boss ? 'Lawan Boss' : 'Stage ' + next.num + ': ' + esc(next.title)}` : 'Dungeon Harian'}</button>
      </div>
    </div>`;
  },
  mount(el) {
    $$('.node', el).forEach(b => { b.onclick = () => { Sfx.click(); openStageSheet(b.dataset.stage); }; });
    $$('.side-char', el).forEach(b => { b.onclick = () => { Sfx.click(); UI.go('detail', { id: b.dataset.char, from: 'map' }); }; });
    $('#cta', el).onclick = () => {
      Sfx.click();
      const next = Content.nextStage();
      if (next) openStageSheet(next.id); else UI.go('dungeon');
    };
    // Gulir supaya node berikutnya terlihat
    const n = $('.node.next', el);
    if (n) setTimeout(() => n.scrollIntoView({ block: 'center' }), 30);
    const L = Store.L();
    if (!L.introSeen) showIntro();
  }
};

function heroSVG() {
  return `<svg viewBox="0 0 60 70" class="hero-svg"><ellipse cx="30" cy="66" rx="16" ry="4" fill="rgba(0,0,0,.2)"/>
    <path d="M14 62 C14 44 20 36 30 36 C40 36 46 44 46 62Z" fill="#4a90e2" stroke="${INK}" stroke-width="3"/>
    <circle cx="30" cy="24" r="16" fill="#ffd9b0" stroke="${INK}" stroke-width="3"/>
    <path d="M14 22 C14 6 46 6 46 22 L40 16 L34 20 L28 14 L22 20Z" fill="#ffcf4a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="24" cy="26" r="2.5" fill="${INK}"/><circle cx="36" cy="26" r="2.5" fill="${INK}"/></svg>`;
}

function showIntro() {
  const meta = Content.meta();
  const bonus = Object.entries(meta.startBonus || {}).map(([k, v]) => `${fmt(v)} ${esc(curName(k))}`).join(' + ');
  UI.sheet(`
    <div class="sheet-title">Selamat datang di Pulau ${esc(meta.native)}!</div>
    <p>Selesaikan stage untuk belajar bahasa ${esc(meta.name)} dan dapatkan mata uang. Pakai mata uang untuk menarik gacha dan koleksi semua karakter.</p>
    <div class="bonus">${curIcon('A', 36)}<b>Bonus awal: ${bonus}</b></div>
    <p class="muted">1 tarikan = ${meta.banners[0].cost}. Coba tarik 3x sekarang!</p>
    <div class="row"><button class="btn ghost" id="i-learn">Mulai belajar</button><button class="btn primary" id="i-gacha">Coba Gacha</button></div>`,
    (s, close) => {
      Store.L().introSeen = true; Store.save();
      $('#i-learn', s).onclick = () => { Sfx.click(); close(); };
      $('#i-gacha', s).onclick = () => { Sfx.click(); close(); UI.go('gacha'); };
    });
}

function openStageSheet(id) {
  const s = Content.stage(id);
  if (!Content.isUnlocked(id)) { UI.toast('Selesaikan stage sebelumnya dulu'); return; }
  const meta = Content.meta(), rw = meta.rewards, ck = Content.currencyForLevel(s.level);
  const rec = Store.L().stages[id];
  const reward = s.boss ? (rec ? rw.bossReplay : rw.boss) : (rec ? rw.replay : rw.firstClear);
  const lv = Content.level(s.level);
  const rules = s.boss ? `${lv.bossCount} soal · lulus ≥80%` : `${lv.questionCount} soal · ${lv.lives} nyawa`;
  UI.sheet(`
    <div class="sheet-kicker">${esc(s.chapter.id)} · ${s.boss ? 'Boss' : 'Stage ' + s.num}</div>
    <div class="sheet-title">${esc(s.title)}</div>
    <p>${esc(s.intro || '')}</p>
    <div class="facts"><span>${rules}</span><span>${rec ? 'Terbaik: ' + rec.best + '%' : 'Belum pernah'}</span></div>
    <div class="bonus">${curIcon(ck, 30)}<b>+${reward} ${esc(curName(ck))}</b><small>${rec ? 'ulang' : 'clear pertama'}</small></div>
    <div class="row"><button class="btn ghost" data-close>Batal</button><button class="btn primary" id="s-go">${s.boss ? 'Lawan!' : 'Mulai'}</button></div>`,
    (sh, close) => {
      $('#s-go', sh).onclick = () => { Sfx.click(); close(); if (s.boss) Quiz.start('boss', s); else UI.go('lesson', { id }); };
    });
}
