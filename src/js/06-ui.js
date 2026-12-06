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
    // Pill mata uang: A = Münze (koin), B = Sterne (permata)
    const pills = ['A', 'B'].filter(k => meta.currencies[k]).map(k => `<button class="tb-pill ${k === 'A' ? 'munze' : 'sterne'}" data-cur="${k}" aria-label="${esc(curName(k))}"><b id="cur-${k}">${Store.testMode() ? '∞' : fmtShort(L.cur[k] || 0)}</b></button>`).join('');
    $('#topbar').innerHTML = `
      <button class="tb-badge" id="tb-avatar" aria-label="Profil">
        <span class="tb-av">${av ? charIcon(av) : `<i>${esc(Store.data.name.slice(0, 1).toUpperCase())}</i>`}</span>
        <span class="tb-name"><b>${esc(Store.data.name)}</b><small>${esc(Content.level(lvl).name || lvl)}</small></span>
      </button>
      <div class="tb-cur">${pills}</div>
      <button class="ui-btn ui-menu" id="tb-menu" aria-label="Pengaturan"></button>`;
    let taps = 0, tt;
    $('#tb-avatar').onclick = () => {
      taps++; clearTimeout(tt); tt = setTimeout(() => { taps = 0; }, 1500);
      if (taps >= 5) { taps = 0; Debug.open(); }
    };
    $$('#topbar .tb-pill').forEach(b => { b.onclick = () => { Sfx.click(); UI.toast(`${curName(b.dataset.cur)} didapat dari stage dan dungeon`); }; });
    $('#tb-menu').onclick = () => { Sfx.click(); this.settings(); };
  },

  // Pengaturan cepat dari tombol roda gigi
  settings() {
    const sw = (id, on, label) => `<div class="set-row"><span>${label}</span><button class="ui-switch ${on ? 'on' : ''}" id="${id}" aria-label="${label}"></button></div>`;
    this.sheet(`<div class="sheet-title">Pengaturan</div>
      ${sw('st-sound', Store.data.sound !== false, 'Efek suara')}
      ${sw('st-auto', Store.data.autoplay !== false, 'Putar suara otomatis')}
      <div class="row"><button class="btn ghost" data-close>Tutup</button><button class="btn primary" id="st-menu">Menu lengkap</button></div>`,
      (s, close) => {
        $('#st-sound', s).onclick = e => { Store.data.sound = Store.data.sound === false; Store.save(); e.currentTarget.classList.toggle('on', Store.data.sound !== false); Sfx.click(); };
        $('#st-auto', s).onclick = e => { Store.data.autoplay = Store.data.autoplay === false; Store.save(); e.currentTarget.classList.toggle('on', Store.data.autoplay !== false); Sfx.click(); };
        $('#st-menu', s).onclick = () => { Sfx.click(); close(); UI.go('menu'); };
      });
  },

  nav() {
    const items = [
      ['map', 'Peta', 'var(--ui-glyph-peta)'], ['dungeon', 'Dungeon', 'var(--ui-glyph-dungeon)'], ['gacha', 'Gacha', 'var(--ui-glyph-gacha)'],
      ['collection', 'Koleksi', 'var(--ui-glyph-koleksi)'], ['menu', 'Profil', 'var(--ui-glyph-profil)']];
    const cur = this.current === 'detail' ? 'collection' : this.current;
    $('#nav').innerHTML = items.map(([id, label, ic]) => `<button data-go="${id}" class="${cur === id ? 'on' : ''}"><i class="nav-ic" style="background-image:${ic}"></i><span>${label}</span></button>`).join('');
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
    return `<button class="speak ${cls}" data-say="${esc(text)}" aria-label="Dengarkan"></button>`;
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

// Hati nyawa (aset gambar)
function hearts(lives, max) { return Array.from({ length: max }, (_, i) => `<i class="heart ${i < lives ? 'on' : 'off'}"></i>`).join(''); }

// Angka ringkas untuk pill (123456 -> 123K) supaya muat di 360px
function fmtShort(n) { return n >= 1e6 ? (Math.floor(n / 1e5) / 10).toLocaleString('id-ID') + 'M' : n >= 1e4 ? Math.floor(n / 1000) + 'K' : fmt(n); }
