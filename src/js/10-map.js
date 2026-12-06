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

// Data peta chapter: gambar latar (jika sudah diupload) + koordinat node dalam persen
function mapInfo(ch) {
  const m = ch.map || {};
  const img = m.image ? Content.image('map:' + m.image) : null;
  if (img) {
    const ov = MapEdit.override(ch.id);
    return { img, aspect: m.aspect || [2, 3], nodes: ov || m.nodes };
  }
  return { img: null, aspect: [MAP_W, MAP_H], nodes: NODE_POS.map(([x, y]) => [x / MAP_W * 100, y / MAP_H * 100]) };
}

Screens.map = {
  html() {
    const ch = Content.pack().lessons.chapters[0];
    const stages = Content.flat().filter(s => s.chapter === ch);
    const next = Content.nextStage();
    const done = stages.filter(s => Content.isCleared(s.id)).length;
    const L = Store.L();
    const info = mapInfo(ch);
    const owned = Content.chars().filter(c => L.owned[c.id]);
    const pos = stages.map((s, i) => info.nodes[i] || [50, 90 - i * 12]);
    // Sisi label: berlawanan dengan arah jalur (tetangga), supaya tidak menutupi jalan dan node lain
    const side = i => {
      const [x] = pos[i];
      if (x < 24) return 'r';
      if (x > 76) return 'l';
      const nb = [pos[i - 1], pos[i + 1]].filter(Boolean);
      const dx = nb.reduce((a, n) => a + (n[0] - x), 0);
      return dx > 0 ? 'l' : 'r';
    };
    const nodes = stages.map((s, i) => {
      const [x, y] = pos[i];
      const cleared = Content.isCleared(s.id), open = Content.isUnlocked(s.id);
      const state = cleared ? 'cleared' : open ? 'open' : 'locked';
      const isNext = next && next.id === s.id;
      const inner = state === 'open' && !s.boss ? `<b>${s.num}</b>` : cleared && s.boss ? '<i class="boss-ok"></i>' : '';
      return `<button class="node ${state} ${s.boss ? 'boss' : ''} ${isNext ? 'next' : ''}" data-stage="${s.id}" data-i="${i}" style="left:${x}%;top:${y}%">
        <span class="node-dot">${inner}</span>
        <span class="node-label ${side(i)}"><span>${esc(s.boss ? 'Boss' : s.title)}</span></span>
        ${isNext ? `<span class="hero">${playerIcon()}</span>` : ''}
      </button>`;
    }).join('');
    const col = arr => arr.map(c => `<button class="side-char" data-char="${c.id}"><span class="sc-slot">${charIcon(c)}</span><span class="sc-name"><span>${esc(c.name)}</span></span></button>`).join('');
    const left = owned.filter((_, i) => i % 2 === 0).slice(0, 4), right = owned.filter((_, i) => i % 2 === 1).slice(0, 4);
    const editing = MapEdit.on;
    return `<div class="map-screen ${editing ? 'editing' : ''}">
      <div class="map-area" id="map-area">
        <div class="map-wrap" id="map-wrap">
          ${info.img ? `<img class="map-img" src="${info.img}" alt="" draggable="false">` : islandSVG(NODE_POS.slice(0, stages.length))}
          ${nodes}
        </div>
        <div class="map-head"><div class="chapter-title"><small>${esc(ch.id)}</small><b>${esc(ch.title)}</b></div><div class="chip-prog">${done}/${stages.length}</div></div>
        ${editing ? '' : `<div class="side-col l">${col(left)}</div><div class="side-col r">${col(right)}</div>`}
        ${editing ? `<div class="edit-panel"><b>Edit node</b><small>Geser node dengan jari.</small>
          <div class="row"><button class="btn ghost sm" id="me-reset">Reset</button><button class="btn primary sm" id="me-copy">Salin koordinat</button><button class="btn ghost sm" id="me-done">Selesai</button></div>
          <textarea id="me-out" readonly></textarea></div>`
        : `<div class="cta-float"><button class="cta" id="cta">${next ? `${Icon.play(20)}<span>${next.boss ? 'Lawan Boss' : 'Stage ' + next.num + ': ' + esc(next.title)}</span>` : 'Dungeon Harian'}</button></div>`}
      </div>
    </div>`;
  },
  mount(el) {
    const ch = Content.pack().lessons.chapters[0];
    const info = mapInfo(ch);
    const area = $('#map-area', el), wrap = $('#map-wrap', el);
    const ar = info.aspect[0] / info.aspect[1];
    const fit = () => {
      const r = area.getBoundingClientRect();
      if (!r.width) return;
      const w = Math.min(r.width, r.height * ar);
      wrap.style.width = w + 'px'; wrap.style.height = (w / ar) + 'px';
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(area);
    $$('.side-char', el).forEach(b => { b.onclick = () => { Sfx.click(); UI.go('detail', { id: b.dataset.char, from: 'map' }); }; });
    if (MapEdit.on) { MapEdit.mount(el, ch, info); return; }
    $$('.node', el).forEach(b => { b.onclick = () => { Sfx.click(); openStageSheet(b.dataset.stage); }; });
    $('#cta', el).onclick = () => {
      Sfx.click();
      const next = Content.nextStage();
      if (next) openStageSheet(next.id); else UI.go('dungeon');
    };
    if (!Store.L().introSeen) showIntro();
  }
};

// Mode edit node (debug): geser node, salin koordinat persen
const MapEdit = {
  on: false,
  KEY: 'lgacha_map_edit',
  all() { try { return JSON.parse(localStorage.getItem(this.KEY)) || {}; } catch (e) { return {}; } },
  override(chId) { return this.all()[Store.data.lang + ':' + chId] || null; },
  setOverride(chId, nodes) {
    const a = this.all();
    if (nodes) a[Store.data.lang + ':' + chId] = nodes; else delete a[Store.data.lang + ':' + chId];
    try { localStorage.setItem(this.KEY, JSON.stringify(a)); } catch (e) { /* abaikan */ }
  },
  mount(el, ch, info) {
    const wrap = $('#map-wrap', el), out = $('#me-out', el);
    const nodes = info.nodes.map(n => n.slice());
    const show = () => { out.value = '"nodes": ' + JSON.stringify(nodes.map(([x, y]) => [+x.toFixed(1), +y.toFixed(1)])); };
    show();
    $$('.node', el).forEach(b => {
      const i = +b.dataset.i;
      b.onpointerdown = e => {
        e.preventDefault();
        b.setPointerCapture(e.pointerId);
        b.classList.add('drag');
        const move = ev => {
          const r = wrap.getBoundingClientRect();
          const x = Math.max(0, Math.min(100, (ev.clientX - r.left) / r.width * 100));
          const y = Math.max(0, Math.min(100, (ev.clientY - r.top) / r.height * 100));
          nodes[i] = [x, y];
          b.style.left = x + '%'; b.style.top = y + '%';
          show();
        };
        const up = () => {
          b.classList.remove('drag');
          b.removeEventListener('pointermove', move); b.removeEventListener('pointerup', up);
          if (info.img) this.setOverride(ch.id, nodes);
        };
        b.addEventListener('pointermove', move); b.addEventListener('pointerup', up);
      };
    });
    $('#me-copy', el).onclick = async () => {
      out.select();
      try { await navigator.clipboard.writeText(out.value); UI.toast('Koordinat disalin'); }
      catch (e) { try { document.execCommand('copy'); UI.toast('Koordinat disalin'); } catch (e2) { UI.toast('Salin manual dari kotak teks'); } }
    };
    $('#me-reset', el).onclick = () => { this.setOverride(ch.id, null); UI.refresh(); };
    $('#me-done', el).onclick = () => { this.on = false; UI.refresh(); };
    if (!info.img) UI.toast('Gambar peta belum ada: koordinat hanya untuk peta sementara');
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
