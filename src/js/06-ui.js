// Kerangka UI: router layar, top bar, bottom nav, sheet, toast
const Screens = {};

const UI = {
  current: null,
  params: null,

  go(name, params = {}) {
    const scr = Screens[name];
    this.current = name; this.params = params;
    const app = $('#app');
    const chrome = scr.chrome || 'full';
    app.dataset.chrome = chrome;
    app.dataset.screen = name;
    const el = $('#screen');
    el.scrollTop = 0;
    el.innerHTML = scr.html(params);
    if (chrome === 'full') { this.topbar(); this.nav(); }
    if (scr.mount) scr.mount(el, params);
  },

  refresh() { if (this.current) this.go(this.current, this.params); },

  topbar() {
    const L = Store.L(), meta = Content.meta();
    const next = Content.nextStage();
    const lvl = next ? next.level : Content.flat()[Content.flat().length - 1].level;
    const av = L.avatar ? Content.char(L.avatar) : null;
    const curKeys = Object.keys(meta.currencies).filter(k => k === 'A' || (L.cur[k] || 0) > 0 || meta.currencies[k].levels.includes(lvl));
    $('#topbar').innerHTML = `
      <button class="avatar" id="tb-avatar" aria-label="Avatar">${av ? charArt(av) : `<div class="avatar-ph">${esc(Store.data.name.slice(0, 1).toUpperCase())}</div>`}</button>
      <div class="tb-name"><b>${esc(Store.data.name)}</b><small>${esc(Content.level(lvl).name || lvl)}</small></div>
      <div class="tb-cur">${curKeys.map(k => `<span class="pill" title="${esc(curName(k))}">${curIcon(k, 20)}<b id="cur-${k}">${Store.testMode() ? '∞' : fmt(L.cur[k] || 0)}</b></span>`).join('')}</div>
      <button class="icon-btn" id="tb-sound" aria-label="Suara">${Icon.sound(Store.data.sound !== false)}</button>`;
    let taps = 0, tt;
    $('#tb-avatar').onclick = () => {
      taps++; clearTimeout(tt); tt = setTimeout(() => { taps = 0; }, 1500);
      if (taps >= 5) { taps = 0; Debug.open(); }
    };
    $('#tb-sound').onclick = () => { Store.data.sound = Store.data.sound === false; Store.save(); this.topbar(); Sfx.click(); };
  },

  nav() {
    const items = [['map', 'Peta', 'map'], ['dungeon', 'Dungeon', 'dungeon'], ['gacha', 'Gacha', 'gacha'], ['collection', 'Koleksi', 'cards'], ['menu', 'Menu', 'menu']];
    const cur = this.current === 'detail' ? 'collection' : this.current;
    $('#nav').innerHTML = items.map(([id, label, ic]) => `<button data-go="${id}" class="${cur === id ? 'on' : ''}">${Icon.nav[ic]}<span>${label}</span></button>`).join('');
    $$('#nav button').forEach(b => { b.onclick = () => { Sfx.click(); UI.go(b.dataset.go); }; });
  },

  sheet(html, mount) {
    const ov = $('#overlay');
    ov.innerHTML = `<div class="sheet-bg"></div><div class="sheet">${html}</div>`;
    ov.classList.add('open');
    const close = () => { ov.classList.remove('open'); ov.innerHTML = ''; };
    $('.sheet-bg', ov).onclick = close;
    $$('[data-close]', ov).forEach(b => { b.onclick = () => { Sfx.click(); close(); }; });
    if (mount) mount($('.sheet', ov), close);
    return close;
  },
  closeSheet() { const ov = $('#overlay'); ov.classList.remove('open'); ov.innerHTML = ''; },

  toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(this._tt);
    this._tt = setTimeout(() => t.classList.remove('show'), 2200);
  },

  speakBtn(text, cls = '') {
    return `<button class="speak ${cls}" data-say="${esc(text)}" aria-label="Dengarkan">${Icon.speaker(20)}</button>`;
  },
  bindSpeak(root) {
    $$('[data-say]', root).forEach(b => {
      b.onclick = e => {
        e.stopPropagation();
        if (!Speech.speak(b.dataset.say, Content.meta().speechLang)) UI.toast('Suara tidak tersedia di browser ini');
      };
    });
  }
};

function say(text) { Speech.speak(text, Content.meta().speechLang); }
