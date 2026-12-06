// Penyimpanan (localStorage), progres per bahasa
const SAVE_KEY = 'lgacha_save_v1';
const SAVE_PREFIX = 'LG1:';

const Store = {
  data: null,

  fresh() {
    return { v: 1, lang: null, name: 'Petualang', sound: true, langs: {} };
  },

  load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      this.data = raw ? JSON.parse(raw) : this.fresh();
    } catch (e) {
      this.data = this.fresh();
    }
    if (!this.data.langs) this.data.langs = {};
  },

  save() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(this.data)); } catch (e) { /* penuh / private mode */ }
  },

  freshLang(code) {
    const meta = Content.packOf(code).meta;
    const cur = {};
    Object.keys(meta.currencies).forEach(k => { cur[k] = (meta.startBonus && meta.startBonus[k]) || 0; });
    return {
      cur, shards: 0, owned: {}, skins: {}, equipped: {}, avatar: null,
      stages: {}, srs: {}, dailyLast: '', pity: {}, pulls: 0, introSeen: false
    };
  },

  // Data progres bahasa aktif
  L() {
    const code = this.data.lang;
    if (!this.data.langs[code]) { this.data.langs[code] = this.freshLang(code); this.save(); }
    return this.data.langs[code];
  },

  addCur(key, n) {
    const L = this.L();
    L.cur[key] = Math.max(0, (L.cur[key] || 0) + n);
    this.save();
  },

  exportCode() { return SAVE_PREFIX + utf8ToB64(JSON.stringify(this.data)); },

  importCode(code) {
    const s = code.trim().replace(/\s+/g, '');
    if (!s.startsWith(SAVE_PREFIX)) throw new Error('Format kode tidak dikenal');
    const obj = JSON.parse(b64ToUtf8(s.slice(SAVE_PREFIX.length)));
    if (!obj || obj.v !== 1 || typeof obj.langs !== 'object') throw new Error('Isi kode tidak valid');
    this.data = obj;
    this.save();
  },

  resetLang(code) { delete this.data.langs[code]; this.save(); },
  resetAll() { this.data = this.fresh(); this.save(); }
};
