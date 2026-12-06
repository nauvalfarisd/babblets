// Kartu karakter Babblets — meniru docs/kartu-referensi.html (struktur & CSS).
// Kartu digambar pada lebar 340px lalu diskalakan agar pas dengan wadahnya.
// Tanpa ikon speaker: ketuk nama, kata, atau kalimat untuk mendengar.
const GAME_NAME = 'Babblets'
const VERSION = 'v0.6';

const Card = (() => {
  const BASE_W = 340;
  const TILT = { common: 'soft', rare: 'mid', legendary: 'strong' };
  const LIM = { soft: 8, mid: 12, strong: 16 };
  const TOTAL = 60; // nomor urut global: common 1–34, rare 35–54, legendary 55–60
  let uid = 0;

  const tap = (text, inner, cls = '') => `<span class="${cls} tap" data-say="${esc(text)}">${inner}</span>`;
  const no = c => '#' + String(c.no || parseInt(c.id.slice(1), 10)).padStart(3, '0') + ' / ' + TOTAL;

  // Habitat tanpa artikel untuk footer ("die Küche" -> "Küche")
  function place(c) {
    const h = c.habitat || '';
    const arts = Content.meta().articles || [];
    const sp = h.indexOf(' ');
    return sp > 0 && arts.includes(h.slice(0, sp)) ? h.slice(sp + 1) : h;
  }

  function words(c, sep) {
    const txt = c.parts.map(p => (p.art ? p.art + ' ' : '') + p.w).join(' ');
    return tap(txt, c.parts.map(p => `${p.art ? `<span class="${esc(p.art)}">${esc(p.art)}</span> ` : ''}${esc(p.w)}`).join(sep), 'words');
  }

  function sent(c) {
    const ex = c.ex || {};
    if (!ex.de) return '';
    return tap(ex.de, `${esc(ex.de)}<small>${esc(ex.id || '')}</small>`, 'sent');
  }

  function img(c, silhouette) {
    const src = charImg(c, null);
    const style = silhouette ? ' style="filter:brightness(0) opacity(.25)"' : '';
    return src ? `<img alt="" src="${src}" draggable="false"${style}>` : charScene(c, { skin: null, silhouette });
  }

  function common(c, sil) {
    return `<div class="face c">
      <div class="top">${sil ? '<span class="nm">???</span>' : tap(c.name, esc(c.name), 'nm')}<span class="badge">● Common</span></div>
      <div class="art">${img(c, sil)}</div>
      <div class="info">
        ${sil ? '<div class="mean">Belum dimiliki</div>' : `${words(c, ' + ')}
        <div class="mean">${c.parts.map(p => esc(p.m)).join(' + ')}</div>
        ${sent(c)}`}
      </div>
      <div class="foot"><span>${esc(place(c))} · ${esc(c.level || 'A1')}</span><span>${no(c)}</span></div>
      <div class="paint"></div>
    </div>`;
  }

  function rare(c, sil) {
    return `<div class="face r foil">
      <div class="in">
        <div class="art">${img(c, sil)}<span class="badge">◆ Rare · ${esc(c.level || 'A2')}</span></div>
        <div class="seam foil"></div>
        <div class="info">
          ${sil ? '<div class="nm">???</div>' : `${tap(c.name, esc(c.name), 'nm')}
          ${words(c, ' + ')}
          ${sent(c)}`}
        </div>
        <div class="foot"><span>${esc(place(c))}</span><span>${no(c)}</span></div>
        <div class="tw"><i style="left:84%;top:62%"></i><i style="left:8%;top:70%;animation-delay:.9s"></i><i style="left:62%;top:8%;animation-delay:1.6s"></i><i style="left:90%;top:86%;animation-delay:.4s"></i></div>
      </div>
    </div>`;
  }

  function legendary(c, sil) {
    return `<div class="face l">
      <div class="full-wrap">${img(c, sil)}</div>
      <div class="holo"></div><div class="glint"></div>
      <div class="top"><span class="badge">✦ Legendary</span></div>
      <div class="panel">
        ${sil ? '<div class="nm">???</div>' : `<div class="pv pv-card">
          ${tap(c.name, esc(c.name), 'nm')}
          <div class="sub">${esc(c.habitat || '')} · ${esc(c.level || 'B1')} · ${no(c)}</div>
          ${words(c, ' · ')}
          ${sent(c)}
        </div>
        ${c.legend ? `<div class="pv pv-legend" hidden><div class="nm">Legende</div><div class="lg-text">${esc(c.legend)}</div></div>
        <button class="lg-tab" data-tab>Legende</button>` : ''}`}
      </div>
    </div>`;
  }

  function back() {
    const n = ++uid;
    return `<div class="foil" style="position:absolute;inset:0;border-radius:22px;padding:5px"><div style="position:relative;width:100%;height:100%;border-radius:17px;overflow:hidden">
<svg viewBox="0 0 250 350" width="100%" height="100%" style="display:block" xmlns="http://www.w3.org/2000/svg">
<defs><filter id="ew${n}"><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="6"/><feDisplacementMap in="SourceGraphic" scale="4"/></filter>
<g id="toad${n}"><ellipse cx="0" cy="2" rx="9" ry="7"/><path d="M-9 0l-6-4 1 5z"/><ellipse cx="0" cy="-5" rx="5" ry="2"/><circle cx="0" cy="-8" r="1.6"/></g>
<g id="owl${n}"><circle cx="0" cy="0" r="8"/><circle cx="-6" cy="-8" r="3.2"/><circle cx="6" cy="-8" r="3.2"/><path d="M-5 7l5 6 5-6z"/></g>
<g id="hare${n}"><ellipse cx="0" cy="4" rx="7" ry="6"/><circle cx="0" cy="-4" r="5"/><path d="M-3-8l-2-9 3 1zM3-8l2-9-3 1z"/><path d="M-4-10l-6-5M4-10l6-5" stroke-width="1.6" fill="none"/></g>
<pattern id="pt${n}" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="#1b2d5c"/>
<g fill="#26407a" stroke="#26407a"><use href="#toad${n}" transform="translate(15 16)"/><use href="#owl${n}" transform="translate(45 18)"/><use href="#hare${n}" transform="translate(15 46)"/><use href="#toad${n}" transform="translate(45 46) scale(-1 1)"/></g></pattern>
<path id="e4${n}" d="M0-10C1.5-2 2-1.5 10 0C2 1.5 1.5 2 0 10C-1.5 2-2 1.5-10 0C-2-1.5-1.5-2 0-10Z"/></defs>
<rect width="250" height="350" fill="url(#pt${n})"/>
<g filter="url(#ew${n})">
<circle cx="125" cy="150" r="64" fill="#13224a" stroke="#ffd98a" stroke-width="5"/>
<circle cx="125" cy="150" r="54" fill="none" stroke="#ffd98a" stroke-width="2" stroke-dasharray="3 6" stroke-linecap="round"/>
<path d="M28 236h194l-12 18 12 18H28l12-18z" fill="#fdf0d5" stroke="#0f1a3a" stroke-width="4.5" stroke-linejoin="round"/>
</g>
<use href="#e4${n}" transform="translate(125 150) scale(3)" fill="#ffd98a" stroke="#0f1a3a" stroke-width=".8"/>
<text x="125" y="263" text-anchor="middle" font-family="Fredoka,system-ui" font-weight="700" font-size="26" fill="#1b2d5c">${esc(GAME_NAME.toUpperCase())}</text>
</svg></div></div>`;
  }

  // opts: { flipped, silhouette }
  function html(c, opts = {}) {
    const sil = !!opts.silhouette;
    const front = c.rarity === 'legendary' ? legendary(c, sil) : c.rarity === 'rare' ? rare(c, sil) : common(c, sil);
    return `<div class="bb-fit"><div class="bb"><div class="bb-card${opts.flipped ? ' flipped' : ''}" data-tilt="${TILT[c.rarity] || 'soft'}" data-id="${c.id}">
      ${front}<div class="face back">${back()}</div></div></div></div>`;
  }

  // ---- Skala: kartu 340px diperkecil/diperbesar sesuai wadah ----
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(es => es.forEach(e => {
    const w = e.contentRect.width;
    if (w) e.target.firstElementChild.style.transform = `scale(${w / BASE_W})`;
  })) : null;

  // ---- Kemiringan HP (legendary) ----
  let tiltOn = false, tiltAsked = false;
  function onOrient(e) {
    if (e.gamma == null) return;
    const x = Math.max(0, Math.min(1, .5 + e.gamma / 60)), y = Math.max(0, Math.min(1, .5 + (e.beta - 45) / 60));
    $$('.bb-card[data-tilt="strong"]').forEach(card => { if (!card.dataset.touch) setTilt(card, x, y, true); });
  }
  function askTilt() {
    if (tiltAsked) return;
    tiltAsked = true;
    const D = window.DeviceOrientationEvent;
    if (!D) return;
    const start = () => { if (!tiltOn) { tiltOn = true; window.addEventListener('deviceorientation', onOrient); } };
    if (typeof D.requestPermission === 'function') D.requestPermission().then(r => { if (r === 'granted') start(); }).catch(() => {});
    else start();
  }
  function setTilt(card, x, y, soft) {
    const m = LIM[card.dataset.tilt] || 10;
    card.style.transition = soft ? 'transform .2s linear' : 'transform .08s linear';
    card.style.setProperty('--ry', ((x - .5) * m * 2).toFixed(1) + 'deg');
    card.style.setProperty('--rx', ((.5 - y) * m * 2).toFixed(1) + 'deg');
    ['mx', 'my', 'hx', 'hy', 'gx'].forEach(k => card.style.setProperty('--' + k, ((k.endsWith('y') ? y : x) * 100).toFixed(0) + '%'));
  }

  // Hologram melayang pelan walau tidak disentuh
  let drift = 0, driftOn = false;
  function driftLoop() {
    drift += .01;
    const cards = $$('.bb-card[data-tilt="strong"]');
    if (!cards.length) { driftOn = false; return; }
    cards.forEach(L => {
      if (L.dataset.touch || tiltOn) return;
      L.style.setProperty('--hx', (50 + 40 * Math.sin(drift)) + '%'); L.style.setProperty('--hy', (50 + 30 * Math.cos(drift * .7)) + '%');
      L.style.setProperty('--mx', (50 + 25 * Math.sin(drift * .8)) + '%'); L.style.setProperty('--my', (40 + 20 * Math.cos(drift)) + '%');
    });
    requestAnimationFrame(driftLoop);
  }

  // opts: { flip: true/false, onClick(card) }
  function bind(root, opts = {}) {
    $$('.bb-fit', root).forEach(f => { if (ro) ro.observe(f); else f.firstElementChild.style.transform = `scale(${f.clientWidth / BASE_W})`; });
    $$('.bb-card', root).forEach(card => {
      $$('[data-say]', card).forEach(t => {
        t.addEventListener('click', e => {
          if (card.classList.contains('flipped') || opts.flip === 'never') return;
          e.stopPropagation(); askTilt();
          say0(t.dataset.say);
          t.classList.add('said'); setTimeout(() => t.classList.remove('said'), 600);
        });
      });
      const tab = $('[data-tab]', card);
      if (tab) tab.addEventListener('click', e => {
        e.stopPropagation();
        const leg = $('.pv-legend', card), crd = $('.pv-card', card);
        const showLeg = leg.hidden;
        leg.hidden = !showLeg; crd.hidden = showLeg; tab.textContent = showLeg ? 'Kartu' : 'Legende';
      });
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        if (x < 0 || x > 1 || y < 0 || y > 1) return;
        card.dataset.touch = '1';
        setTilt(card, x, y);
      });
      const reset = () => { delete card.dataset.touch; card.style.transition = ''; card.style.setProperty('--ry', '0deg'); card.style.setProperty('--rx', '0deg'); };
      card.addEventListener('pointerleave', reset);
      card.addEventListener('pointercancel', reset);
      card.addEventListener('click', () => {
        askTilt();
        if (opts.onClick) { opts.onClick(card); return; }
        if (opts.flip === false || opts.flip === 'never') return;
        card.style.transition = '';
        card.classList.toggle('flipped');
      });
    });
    if (!driftOn && $('.bb-card[data-tilt="strong"]', root) && !matchMedia('(prefers-reduced-motion: reduce)').matches) { driftOn = true; requestAnimationFrame(driftLoop); }
  }

  function say0(t) { Speech.speak(t, Content.meta().speechLang); }

  return { html, bind };
})();
