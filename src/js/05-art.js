// Ikon dan gambar karakter. Placeholder dibuat dengan SVG sampai aset asli ada.
const INK = '#2d2a3e';

const Icon = {
  coin: (s = 22) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#ffc83d" stroke="${INK}" stroke-width="2"/><circle cx="12" cy="12" r="6" fill="none" stroke="#e59a12" stroke-width="2"/><path d="M9 9.5h1.5l1.5 2 1.5-2H15v5" fill="none" stroke="#e59a12" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  star: (s = 22) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M12 2.5l2.9 6 6.5.8-4.8 4.5 1.2 6.5L12 17.1l-5.8 3.2 1.2-6.5L2.6 9.3l6.5-.8z" fill="#b69cff" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/></svg>`,
  spark: (s = 22) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z" fill="#ff8a5c" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/></svg>`,
  heart: (on, s = 22) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z" fill="${on ? '#ff5d73' : '#d9d6e3'}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/></svg>`,
  speaker: (s = 22) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
  sound: (on, s = 22) => on ? Icon.speaker(s) : `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
  close: (s = 22) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>`,
  back: (s = 22) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  lock: (s = 18) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="11" rx="2.5" fill="currentColor"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.5"/></svg>`,
  check: (s = 18) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  crown: (s = 22) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M3 18l1.5-10 5 4L12 5l2.5 7 5-4L21 18z" fill="#ffc83d" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/></svg>`,
  play: (s = 22) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M7 4.5v15l12-7.5z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>`,
  nav: {
    map: `<svg viewBox="0 0 24 24"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z" fill="#9be07a" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M9 4v14M15 6v14" stroke="${INK}" stroke-width="2"/></svg>`,
    dungeon: `<svg viewBox="0 0 24 24"><path d="M4 21V11a8 8 0 0 1 16 0v10z" fill="#a993d6" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M9 21v-7a3 3 0 0 1 6 0v7z" fill="${INK}"/></svg>`,
    gacha: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M3 12a9 9 0 0 1 18 0z" fill="#ff8a5c" stroke="${INK}" stroke-width="2"/><circle cx="12" cy="12" r="3" fill="#fff" stroke="${INK}" stroke-width="2"/></svg>`,
    cards: `<svg viewBox="0 0 24 24"><rect x="3" y="5" width="11" height="15" rx="2" fill="#7cc7f2" stroke="${INK}" stroke-width="2" transform="rotate(-8 8 12)"/><rect x="10" y="4" width="11" height="15" rx="2" fill="#ffd76a" stroke="${INK}" stroke-width="2" transform="rotate(8 15 11)"/></svg>`,
    menu: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="#ffd0e0" stroke="${INK}" stroke-width="2"/><path d="M8 9.5h8M8 12h8M8 14.5h8" stroke="${INK}" stroke-width="2" stroke-linecap="round"/></svg>`
  }
};

function curIcon(key, s) {
  const meta = Content.meta();
  const ic = key === 'shard' ? meta.shard.icon : meta.currencies[key].icon;
  return (Icon[ic] || Icon.coin)(s);
}
function curName(key) {
  const meta = Content.meta();
  return key === 'shard' ? meta.shard.name : meta.currencies[key].name;
}

// ---- Placeholder karakter (SVG prosedural dari data "ph") ----
function placeholderBody(c) {
  const p = c.ph || { body: '#cccccc', accent: '#999999', ears: 'round', pattern: 'none' };
  const B = p.body, A = p.accent, D = shade(B, -0.25), sw = 5;
  const st = `stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"`;
  let back = '', front = '', pat = '';
  switch (p.ears) {
    case 'cat': back = `<path d="M52 78 L60 30 L92 62Z" fill="${B}" ${st}/><path d="M148 78 L140 30 L108 62Z" fill="${B}" ${st}/><path d="M62 62 L64 44 L78 58Z" fill="${A}"/><path d="M138 62 L136 44 L122 58Z" fill="${A}"/>`; break;
    case 'round': back = `<circle cx="58" cy="60" r="22" fill="${B}" ${st}/><circle cx="142" cy="60" r="22" fill="${B}" ${st}/><circle cx="58" cy="60" r="10" fill="${A}"/><circle cx="142" cy="60" r="10" fill="${A}"/>`; break;
    case 'floppy': back = `<ellipse cx="44" cy="100" rx="16" ry="30" fill="${D}" ${st} transform="rotate(20 44 100)"/><ellipse cx="156" cy="100" rx="16" ry="30" fill="${D}" ${st} transform="rotate(-20 156 100)"/>`; break;
    case 'long': back = `<ellipse cx="74" cy="34" rx="14" ry="38" fill="${B}" ${st} transform="rotate(-10 74 34)"/><ellipse cx="126" cy="34" rx="14" ry="38" fill="${B}" ${st} transform="rotate(10 126 34)"/><ellipse cx="74" cy="36" rx="6" ry="26" fill="${A}" transform="rotate(-10 74 36)"/><ellipse cx="126" cy="36" rx="6" ry="26" fill="${A}" transform="rotate(10 126 36)"/>`; break;
    case 'horn': back = `<path d="M66 66 L60 26 L86 56Z" fill="${A}" ${st}/><path d="M134 66 L140 26 L114 56Z" fill="${A}" ${st}/>`; break;
    case 'fin': back = `<path d="M80 62 Q100 10 128 60Z" fill="${A}" ${st}/><path d="M160 120 L194 96 L190 150Z" fill="${A}" ${st}/>`; break;
    case 'tuft': back = `<path d="M58 70 L56 36 L84 58Z" fill="${D}" ${st}/><path d="M142 70 L144 36 L116 58Z" fill="${D}" ${st}/>`; break;
    case 'frog': back = `<circle cx="70" cy="62" r="22" fill="${B}" ${st}/><circle cx="130" cy="62" r="22" fill="${B}" ${st}/>`; break;
  }
  switch (p.pattern) {
    case 'dots': pat = [[70, 110], [130, 112], [84, 150], [118, 150], [100, 168]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="${shade(B, 0.35)}" stroke="${shade(B, -0.2)}" stroke-width="2"/>`).join(''); break;
    case 'holes': pat = `<circle cx="66" cy="120" r="9" fill="${A}"/><circle cx="136" cy="108" r="7" fill="${A}"/><circle cx="128" cy="160" r="10" fill="${A}"/>`; break;
    case 'stripes': pat = `<path d="M54 110 Q100 96 146 110M50 140 Q100 126 150 140" fill="none" stroke="${A}" stroke-width="9" stroke-linecap="round"/>`; break;
    case 'fluff': back += [[50, 110], [60, 80], [100, 66], [140, 80], [150, 112], [146, 150], [54, 150]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="20" fill="${B}" ${st}/>`).join(''); break;
    case 'crust': pat = `<path d="M44 112 Q100 50 156 112" fill="none" stroke="${A}" stroke-width="12" stroke-linecap="round"/>`; break;
    case 'bolt': pat = `<path d="M106 128 L90 156 L102 156 L94 180 L118 148 L104 148 L114 128Z" fill="${A}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`; break;
    case 'spikes': back += [[42, 120], [52, 84], [148, 84], [158, 120]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="${A}" ${st}/>`).join(''); break;
    case 'window': pat = `<circle cx="100" cy="158" r="13" fill="#bfe6ff" stroke="${A}" stroke-width="6"/>`; front = `<path d="M60 176 L40 196 L74 190Z M140 176 L160 196 L126 190Z" fill="${A}" ${st}/>`; break;
  }
  const rare = c.rarity !== 'common';
  return `<ellipse cx="100" cy="198" rx="56" ry="9" fill="rgba(0,0,0,.12)"/>
    ${back}
    <path d="M100 52 C150 52 166 90 164 128 C162 172 136 192 100 192 C64 192 38 172 36 128 C34 90 50 52 100 52Z" fill="${B}" ${st}/>
    ${pat}
    <ellipse cx="100" cy="150" rx="30" ry="22" fill="${shade(B, 0.3)}" opacity=".55"/>
    <g>
      <ellipse cx="78" cy="${p.ears === 'frog' ? 64 : 106}" rx="9" ry="11" fill="${INK}"/><circle cx="81" cy="${p.ears === 'frog' ? 60 : 102}" r="3.5" fill="#fff"/>
      <ellipse cx="122" cy="${p.ears === 'frog' ? 64 : 106}" rx="9" ry="11" fill="${INK}"/><circle cx="125" cy="${p.ears === 'frog' ? 60 : 102}" r="3.5" fill="#fff"/>
      <ellipse cx="64" cy="124" rx="9" ry="5" fill="#ff8fab" opacity=".7"/><ellipse cx="136" cy="124" rx="9" ry="5" fill="#ff8fab" opacity=".7"/>
      <path d="M92 122 Q100 130 108 122" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    </g>
    ${front}
    ${rare ? `<path d="M168 40l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill="#fff6a8" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>` : ''}`;
}
function placeholderSVG(c) { return `<svg viewBox="0 0 200 210" class="ph-svg">${placeholderBody(c)}</svg>`; }

// Latar lingkungan placeholder (sampai gambar asli diupload)
function envSVG(c, w, h) {
  const e = (c.ph && c.ph.env) || { top: '#cdeffd', ground: '#a8dd7a', kind: 'field' };
  const gy = h * 0.68, uid = 'e' + c.id + w;
  const star = (x, y) => `<circle cx="${x}" cy="${y}" r="2.5" fill="#fff6c2"/>`;
  let deco = '';
  switch (e.kind) {
    case 'field': deco = [0.1, 0.25, 0.75, 0.9].map(f => `<path d="M${w * f} ${gy + 10} v-60" stroke="#6bbf59" stroke-width="6"/><ellipse cx="${w * f + 6}" cy="${gy - 40}" rx="7" ry="16" fill="#f6c945" stroke="${INK}" stroke-width="3"/>`).join(''); break;
    case 'orchard': deco = [0.12, 0.88].map(f => `<rect x="${w * f - 6}" y="${gy - 50}" width="12" height="50" fill="#a0724a" stroke="${INK}" stroke-width="3"/><circle cx="${w * f}" cy="${gy - 70}" r="40" fill="#6bbf59" stroke="${INK}" stroke-width="4"/><circle cx="${w * f - 14}" cy="${gy - 72}" r="6" fill="#ef5b5b"/><circle cx="${w * f + 12}" cy="${gy - 58}" r="6" fill="#ef5b5b"/>`).join(''); break;
    case 'kitchen': deco = Array.from({ length: 8 }, (_, i) => `<rect x="${i * w / 8}" y="${gy}" width="${w / 8}" height="${h - gy}" fill="${i % 2 ? '#fff' : '#ffe2b8'}" opacity=".6"/>`).join('') + `<rect x="${w * 0.7}" y="${h * 0.12}" width="${w * 0.2}" height="${h * 0.22}" rx="6" fill="#bfe6ff" stroke="${INK}" stroke-width="4"/>`; break;
    case 'sky': deco = [[0.15, 0.2], [0.8, 0.3], [0.5, 0.85]].map(([x, y]) => `<ellipse cx="${w * x}" cy="${h * y}" rx="44" ry="18" fill="#fff" stroke="${INK}" stroke-width="3"/>`).join(''); break;
    case 'pond': deco = `<ellipse cx="${w / 2}" cy="${gy + 30}" rx="${w * 0.42}" ry="34" fill="#5ec8e5" stroke="${INK}" stroke-width="4"/><ellipse cx="${w * 0.2}" cy="${gy + 26}" rx="22" ry="8" fill="#6bbf59" stroke="${INK}" stroke-width="3"/>`; break;
    case 'sea': deco = [[0.15, 0.3], [0.85, 0.2], [0.8, 0.6], [0.2, 0.7]].map(([x, y]) => `<circle cx="${w * x}" cy="${h * y}" r="8" fill="none" stroke="#bfe6ff" stroke-width="3"/>`).join('') + `<path d="M${w * 0.08} ${h} q10 -60 0 -110 M${w * 0.92} ${h} q-10 -50 0 -90" stroke="#4caf50" stroke-width="8" fill="none"/>`; break;
    case 'night': deco = [[.1, .1], [.3, .25], [.85, .12], [.7, .3], [.5, .08], [.92, .45]].map(([x, y]) => star(w * x, h * y)).join('') + `<circle cx="${w * 0.82}" cy="${h * 0.2}" r="26" fill="#fff3b0" stroke="${INK}" stroke-width="3"/>`; break;
    case 'desert': deco = `<circle cx="${w * 0.84}" cy="${h * 0.18}" r="30" fill="#ffd84a" stroke="${INK}" stroke-width="3"/><path d="M0 ${gy} q${w * 0.25} -40 ${w * 0.5} 0 t${w * 0.5} 0" fill="#f2c46d" stroke="${INK}" stroke-width="3"/>`; break;
    case 'space': deco = [[.1, .15], [.2, .6], [.35, .1], [.9, .7], [.8, .1], [.6, .2]].map(([x, y]) => star(w * x, h * y)).join('') + `<circle cx="${w * 0.15}" cy="${h * 0.3}" r="22" fill="#ff8fab" stroke="${INK}" stroke-width="3"/><ellipse cx="${w * 0.15}" cy="${h * 0.3}" rx="36" ry="8" fill="none" stroke="${INK}" stroke-width="3"/>`; break;
  }
  return `<defs><linearGradient id="${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${e.top}"/><stop offset="1" stop-color="${shade(e.top, 0.35)}"/></linearGradient></defs>
    <rect width="${w}" height="${h}" fill="url(#${uid})"/>${e.kind === 'space' || e.kind === 'sea' || e.kind === 'sky' || e.kind === 'night' ? '' : `<rect y="${gy}" width="${w}" height="${h - gy}" fill="${e.ground}"/><path d="M0 ${gy}H${w}" stroke="${INK}" stroke-width="3"/>`}${deco}`;
}

function charSkin(c, opts) {
  const skinId = opts.skin !== undefined ? opts.skin : Store.L().equipped[c.id];
  return skinId ? Content.skins().find(s => s.id === skinId) : null;
}
function charImg(c, skin) { return (skin && Content.image(skin.id)) || Content.image(c.id); }
function artFilter(c, skin, opts) {
  if (opts.silhouette) return 'filter:brightness(0) opacity(.2)';
  if (skin && !Content.image(skin.id) && skin.filter) return 'filter:' + skin.filter;
  return '';
}
const isTall = c => c.rarity === 'legendary';

// Isi kartu yang belum dimiliki: slot polos + gembok, tanpa gambar/siluet karakter
function lockedArt() { return '<span class="locked-art"><i class="lock-mark"></i></span>'; }

// Gambar penuh: common/rare 4:3, legendary 2:3 (latar lingkungan ikut)
function charScene(c, opts = {}) {
  if (opts.silhouette) return `<div class="scene ${isTall(c) ? 'tall' : 'wide'}">${lockedArt()}</div>`;
  const skin = charSkin(c, opts), img = charImg(c, skin);
  const [w, h] = isTall(c) ? [400, 600] : [400, 300];
  const inner = img ? `<img src="${img}" alt="" draggable="false">`
    : `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice">${envSVG(c, w, h)}<svg x="${w / 2 - 110}" y="${h * 0.68 - 200}" width="220" height="231" viewBox="0 0 200 210">${placeholderBody(c)}</svg></svg>`;
  return `<div class="scene ${isTall(c) ? 'tall' : 'wide'}" style="${artFilter(c, skin, opts)}">${inner}</div>`;
}

// Ikon kotak: crop dari gambar penuh (titik crop di characters.json "icon")
function charIcon(c, opts = {}) {
  if (opts.silhouette) return `<div class="icon-art">${lockedArt()}</div>`;
  const skin = charSkin(c, opts), img = charImg(c, skin);
  const style = artFilter(c, skin, opts);
  if (!img) {
    const e = (c.ph && c.ph.env) || { top: '#cdeffd' };
    return `<div class="icon-art" style="background:${opts.silhouette ? '#d9d4e6' : e.top}"><div class="ia-in" style="${style}">${placeholderSVG(c)}</div></div>`;
  }
  const ic = c.icon || { x: 50, y: 50, s: 60 };
  const dims = Content.imageDims(skin && Content.image(skin.id) ? skin.id : c.id) || (isTall(c) ? [512, 768] : [640, 480]);
  const s = ic.s / 100, ar = dims[1] / dims[0];
  const left = (0.5 - (ic.x / 100) / s) * 100, top = (0.5 - (ic.y / 100) * ar / s) * 100;
  return `<div class="icon-art crop" style="${opts.silhouette ? 'background:#d9d4e6' : ''}"><img src="${img}" alt="" draggable="false" style="${style};width:${(100 / s).toFixed(2)}%;left:${left.toFixed(2)}%;top:${top.toFixed(2)}%"></div>`;
}

// Kompatibel: dipakai di tempat lama (avatar, hero, banner) → ikon
function charArt(c, opts = {}) { return charIcon(c, opts); }

// Kartu lengkap
function charCard(c, opts = {}) {
  const own = !opts.silhouette;
  const name = own ? esc(c.name) : '???';
  if (isTall(c)) return `<div class="card-full r-${c.rarity}">${charScene(c, opts)}<div class="cf-name">${name}</div><i class="cf-rar">${rarityLabel(c.rarity)}</i></div>`;
  return `<div class="card-frame r-${c.rarity}"><div class="cw">${charScene(c, opts)}</div><div class="cf-name">${name}</div><i class="cf-rar">${rarityLabel(c.rarity)}</i></div>`;
}

function rarityLabel(r) { return { common: 'Common', rare: 'Rare', legendary: 'Legendary' }[r] || r; }

function flagSVG(colors, s = 44) {
  const [a, b, c] = colors;
  return `<svg width="${s}" height="${s * 0.7}" viewBox="0 0 30 21" class="flag"><rect width="30" height="7" fill="${a}"/><rect y="7" width="30" height="7" fill="${b}"/><rect y="14" width="30" height="7" fill="${c}"/><rect width="30" height="21" fill="none" stroke="${INK}" stroke-width="1.5" rx="2"/></svg>`;
}

// Mini-card 3:4 (showcase profil, banner gacha, koleksi): bingkai sesuai rarity,
// ilustrasi penuh object-fit cover, fokus di titik "icon" supaya wajah di tengah.
function miniFocus(c, skin) {
  const ic = c.icon || { x: 50, y: 50 };
  const d = Content.imageDims(skin && Content.image(skin.id) ? skin.id : c.id) || (isTall(c) ? [534, 800] : [800, 600]);
  const a = d[0] / d[1], b = 3 / 4;
  const pos = (center, f) => (f >= 1 ? 50 : Math.max(0, Math.min(100, (center / 100 - f / 2) / (1 - f) * 100)));
  // a > b: gambar lebih lebar dari jendela → geser horizontal; sebaliknya vertikal
  return a > b ? `${pos(ic.x, b / a).toFixed(1)}% 50%` : `50% ${pos(ic.y, a / b).toFixed(1)}%`;
}
function miniCard(c, opts = {}) {
  const locked = !!opts.locked;
  const skin = locked ? null : charSkin(c, opts);
  const img = charImg(c, skin);
  const name = locked ? '???' : c.name;
  const art = locked ? lockedArt() : img ? `<img src="${img}" alt="" draggable="false" style="object-position:${miniFocus(c, skin)}">` : charIcon(c);
  return `<span class="mini r-${c.rarity} ${locked ? 'locked' : ''}"><span class="mini-win">${art}</span>${opts.noName ? '' : `<span class="mini-name">${esc(name)}</span>`}${opts.badge || ''}</span>`;
}
