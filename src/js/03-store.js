// Penyimpanan (localStorage), progres per bahasa
const SAVE_KEY = 'lgacha_save_v1';
const SAVE_PREFIX = 'LG1:';

const Store = {
  data: null,

  fresh() {
    return { v: 1, lang: null, name: 'Petualang', sound: true, autoplay: true, langs: {} };
  },

  load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      this.data = raw ? JSON.parse(raw) : this.fresh();
    } catch (e) {
      this.data = this.fresh();
    }
    if (!this.data.langs) this.data.langs = {};
    this.migrate();
  },

  // Ganti id karakter lama (mis. c08 → r08) sesuai "oldIds" di materi
  migrate() {
    Object.entries(this.data.langs).forEach(([code, L]) => {
      const pack = Content.packOf(code);
      if (!pack) return;
      pack.characters.characters.forEach(c => (c.oldIds || []).forEach(old => {
        if (L.owned[old]) { L.owned[c.id] = (L.owned[c.id] || 0) + L.owned[old]; delete L.owned[old]; }
        if (L.avatar === old) L.avatar = c.id;
        if (L.equipped[old]) { L.equipped[c.id] = L.equipped[old]; delete L.equipped[old]; }
      }));
      pack.characters.skins && Object.keys(L.equipped).forEach(k => {
        const sk = L.equipped[k];
        if (sk && !pack.characters.skins.some(s => s.id === sk)) {
          const alt = pack.characters.skins.find(s => s.char === k);
          if (alt && L.skins[sk]) { L.skins[alt.id] = true; delete L.skins[sk]; L.equipped[k] = alt.id; } else delete L.equipped[k];
        }
      });
    });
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

  // Mode tes (prototipe): gacha gratis tanpa batas. Default MATI, hanya dinyalakan dari menu debug.
  testMode() { return this.data.testMode === true; },

  // Streak harian: naik sekali per hari saat menyelesaikan stage/dungeon
  bumpStreak() {
    const L = this.L(), t = todayStr();
    const s = L.streak || { last: '', n: 0 };
    if (s.last === t) return;
    const y = new Date(); y.setDate(y.getDate() - 1);
    const ys = todayStr(y);
    L.streak = { last: t, n: s.last === ys ? s.n + 1 : 1 };
  },
  streak() {
    const s = this.L().streak;
    if (!s) return 0;
    const y = new Date(); y.setDate(y.getDate() - 1);
    return s.last === todayStr() || s.last === todayStr(y) ? s.n : 0;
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
