// Kartu karakter Babblets: depan (common / rare / legendary) dan belakang.
// Tanpa ikon speaker: ketuk nama, kata, kalimat, atau habitat untuk mendengar.
const GAME_NAME = 'Babblets';

const Card = (() => {
  const tapSay = (text, inner, cls = '') => `<span class="${cls} tap" data-say="${esc(text)}">${inner}</span>`;

  function artChip(art) {
    const col = (Content.meta().articleColors || {})[art] || '#888';
    return `<i class="bc-art" style="--ac:${col}">${esc(art)}</i>`;
  }

  function parts(c) {
    return `<div class="bc-parts">${c.parts.map(p => tapSay((p.art ? p.art + ' ' : '') + p.w, `${p.art ? artChip(p.art) : ''}${esc(p.w)}`, 'bc-part')).join('<b class="bc-plus">+</b>')}</div>
      <div class="bc-mean">${c.parts.map(p => esc(p.m)).join(' + ')}</div>`;
  }

  function texts(c) {
    const ex = c.ex || {};
    return `${ex.de ? tapSay(ex.de, esc(ex.de), 'bc-ex') : ''}
      ${ex.id ? `<div class="bc-tr">${esc(ex.id)}</div>` : ''}
      ${c.habitat ? `<div class="bc-hab"><svg viewBox="0 0 24 24"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" fill="currentColor"/></svg>${tapSay(c.habitat, esc(c.habitat))}</div>` : ''}`;
  }

  const stars = n => Array.from({ length: n }, (_, i) => `<i class="bc-star s${i}"></i>`).join('');

  function front(c) {
    const img = charImg(c, null);
    const pic = img ? `<img src="${img}" alt="" draggable="false">` : charScene(c, { skin: null });
    const name = tapSay(c.name, esc(c.name), 'bc-name');
    if (c.rarity === 'legendary') {
      return `<div class="bc-face bc-front">
        <div class="bc-full">${pic}</div><div class="bc-holo"></div><div class="bc-glare"></div>
        <div class="bc-badge">Legendary</div>
        <div class="bc-glass">
          ${c.legend ? `<div class="bc-tabs"><button class="on" data-tab="card">Kartu</button><button data-tab="legend">Legende</button></div>` : ''}
          <div class="bc-tab-card">${name}${parts(c)}${texts(c)}</div>
          ${c.legend ? `<div class="bc-tab-legend" hidden><b>Legende</b><p>${esc(c.legend)}</p></div>` : ''}
        </div>
      </div>`;
    }
    return `<div class="bc-face bc-front">
      ${c.rarity === 'rare' ? stars(5) : '<div class="bc-wobble"></div>'}
      <div class="bc-body">
        <div class="bc-top">${name}<span class="bc-rar">${c.rarity === 'rare' ? '★★' : '★'}</span></div>
        <div class="bc-win">${pic}</div>
        ${c.rarity === 'rare' ? '<hr class="bc-line">' : ''}
        ${parts(c)}
        ${c.rarity === 'rare' ? '<hr class="bc-line">' : ''}
        ${texts(c)}
      </div>
    </div>`;
  }

  function back() {
    return `<div class="bc-face bc-back">
      <div class="bk-pattern"></div>
      <div class="bk-frame"></div>
      <div class="bk-medal"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="url(#bkGold)" stroke="#5a3d00" stroke-width="4"/><circle cx="50" cy="50" r="35" fill="none" stroke="#fff3b8" stroke-width="2" opacity=".7"/>
        <path d="M50 22l8.2 17 18.7 2.3-13.8 12.8 3.6 18.5L50 63.5 33.3 72.6l3.6-18.5L23.1 41.3l18.7-2.3z" fill="#fff6c8" stroke="#5a3d00" stroke-width="3" stroke-linejoin="round"/></svg></div>
      <div class="bk-ribbon"><span>${GAME_NAME}</span></div>
    </div>`;
  }

  // opts: { flipped, silhouette, size: 'lg'|'sm' }
  function html(c, opts = {}) {
    const sil = opts.silhouette ? ' unknown' : '';
    return `<div class="bcard ${c.rarity}${opts.flipped ? ' flipped' : ''}${sil} ${opts.size || ''}" data-id="${c.id}">
      <div class="bc-inner">${opts.silhouette ? silFront(c) : front(c)}${back()}</div></div>`;
  }

  function silFront(c) {
    return `<div class="bc-face bc-front"><div class="bc-body"><div class="bc-top"><span class="bc-name">???</span></div>
      <div class="bc-win">${charScene(c, { silhouette: true, skin: null })}</div><div class="bc-mean">Belum dimiliki</div></div></div>`;
  }

  // ---- Interaksi: ketuk teks = suara, ketuk kartu = balik, hologram ----
  let tiltOn = false, tiltAsked = false;
  function setHolo(card, x, y) {
    card.style.setProperty('--mx', x + '%');
    card.style.setProperty('--my', y + '%');
    card.style.setProperty('--rx', ((50 - y) / 5).toFixed(1) + 'deg');
    card.style.setProperty('--ry', ((x - 50) / 4).toFixed(1) + 'deg');
  }
  function onTilt(e) {
    if (e.gamma == null) return;
    const x = Math.max(0, Math.min(100, 50 + e.gamma * 1.6));
    const y = Math.max(0, Math.min(100, 50 + (e.beta - 45) * 1.6));
    $$('.bcard.legendary').forEach(c => { if (!c.dataset.touch) setHolo(c, x, y); });
  }
  function askTilt() {
    if (tiltAsked) return;
    tiltAsked = true;
    const D = window.DeviceOrientationEvent;
    if (!D) return;
    const start = () => { if (!tiltOn) { tiltOn = true; window.addEventListener('deviceorientation', onTilt); } };
    if (typeof D.requestPermission === 'function') D.requestPermission().then(r => { if (r === 'granted') start(); }).catch(() => {});
    else start();
  }

  function bind(root, opts = {}) {
    $$('.bcard', root).forEach(card => {
      $$('[data-say]', card).forEach(t => {
        t.onclick = e => { e.stopPropagation(); askTilt(); say(t.dataset.say); t.classList.add('said'); setTimeout(() => t.classList.remove('said'), 600); };
      });
      $$('.bc-tabs button', card).forEach(b => {
        b.onclick = e => {
          e.stopPropagation();
          $$('.bc-tabs button', card).forEach(x => x.classList.toggle('on', x === b));
          $('.bc-tab-card', card).hidden = b.dataset.tab !== 'card';
          $('.bc-tab-legend', card).hidden = b.dataset.tab !== 'legend';
        };
      });
      if (opts.flip !== false) card.addEventListener('click', () => { askTilt(); card.classList.toggle('flipped'); if (opts.onFlip) opts.onFlip(card); });
      if (card.classList.contains('legendary')) {
        card.addEventListener('pointermove', e => {
          const r = card.getBoundingClientRect();
          card.dataset.touch = '1';
          setHolo(card, (e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100);
        });
        card.addEventListener('pointerleave', () => { delete card.dataset.touch; setHolo(card, 50, 50); });
      }
    });
  }

  return { html, bind };
})();
