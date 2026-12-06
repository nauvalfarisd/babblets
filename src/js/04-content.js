// Akses materi bahasa (dari src/content/<kode>/) dan pembuatan soal.
// Tidak ada materi bahasa di sini: semua dibaca dari paket konten.
const DATA = window.__LG__ || { languages: [], packs: {}, images: {} };
const SRS_DAYS = [0, 1, 2, 4, 7, 14];

const Content = {
  languages() { return DATA.languages; },
  packOf(code) { return DATA.packs[code]; },
  pack() { return DATA.packs[Store.data.lang]; },
  meta() { return this.pack().meta; },
  image(id) { const m = DATA.images[Store.data.lang]; return m ? m[id] : null; },
  imageDims(id) { const m = (DATA.dims || {})[Store.data.lang]; return m ? m[id] : null; },

  chars() { return this.pack().characters.characters; },
  char(id) { return this.chars().find(c => c.id === id); },
  skins() { return this.pack().characters.skins || []; },
  skinsOf(charId) { return this.skins().filter(s => s.char === charId); },

  level(id) { return this.pack().lessons.levels.find(l => l.id === id) || { questionCount: 8, lives: 3, bossCount: 10 }; },

  // Daftar datar semua stage (termasuk boss), urut progres
  flat() {
    if (this._flat && this._flatLang === Store.data.lang) return this._flat;
    const out = [];
    this.pack().lessons.chapters.forEach(ch => {
      ch.stages.forEach((st, i) => out.push(Object.assign({}, st, { chapter: ch, level: ch.level, num: i + 1, boss: false })));
      if (ch.boss) out.push(Object.assign({}, ch.boss, { chapter: ch, level: ch.level, num: ch.stages.length + 1, boss: true }));
    });
    this._flat = out; this._flatLang = Store.data.lang;
    return out;
  },
  stage(id) { return this.flat().find(s => s.id === id); },

  currencyForLevel(level) {
    const cs = this.meta().currencies;
    return Object.keys(cs).find(k => cs[k].levels.includes(level)) || Object.keys(cs)[0];
  },

  isCleared(id) { const s = Store.L().stages[id]; return !!(s && s.clears > 0); },
  isUnlocked(id) {
    const f = this.flat(), i = f.findIndex(s => s.id === id);
    return i === 0 || (i > 0 && this.isCleared(f[i - 1].id));
  },
  nextStage() { return this.flat().find(s => !this.isCleared(s.id)) || null; },

  // Item belajar (unit spaced repetition) dari satu stage
  items(stage) {
    const out = [];
    (stage.vocab || []).forEach((v, i) => out.push({ id: stage.id + '#v' + i, kind: 'vocab', v, stage }));
    (stage.questions || []).forEach((q, i) => out.push({ id: stage.id + '#q' + i, kind: 'q', q, stage }));
    return out;
  },
  itemsOfChapter(ch) {
    return this.flat().filter(s => s.chapter === ch && !s.boss).flatMap(s => this.items(s));
  },
  learnedItems() {
    return this.flat().filter(s => !s.boss && this.isCleared(s.id)).flatMap(s => this.items(s));
  },

  // ---- Pembuatan soal ----
  wordLabel(v) { return v.art ? v.art + ' ' + v.w : v.w; },
  sayText(v) { return v.say || this.wordLabel(v).replace(/…/g, '').trim(); },

  makeQuestion(item, avoidType) {
    if (item.kind === 'q') {
      const q = item.q;
      const target = q.oLang !== 'id';   // opsi berbahasa target (default) atau Indonesia
      const opts = shuffle(q.o.map((t, i) => ({ label: t, ok: i === q.a, say: target ? t : null })));
      const full = q.s ? q.s.replace('___', q.o[q.a]) : (target ? q.o[q.a] : null);
      return {
        itemId: item.id, type: 'custom', prompt: q.q, sentence: q.s || null,
        say: q.say || (q.s ? q.s.replace('___', '…') : null),
        illus: q.illustration || null,
        options: opts, answer: opts.findIndex(o => o.ok),
        ans: full || q.o[q.a], ansMean: q.m || (target ? '' : q.o[q.a]), ansSay: full
      };
    }
    const v = item.v, st = item.stage, langName = this.meta().name;
    let types = (st.gen || ['meaning', 'reverse']).filter(t => (t !== 'article' || v.art) && (t !== 'listen' || Speech.available));
    if (types.length > 1 && avoidType) types = types.filter(t => t !== avoidType);
    if (!types.length) types = ['meaning'];
    const type = pick(types);
    const others = shuffle((st.vocab || []).filter(o => o !== v && o.m !== v.m && o.w !== v.w)).slice(0, 2);
    const say = this.sayText(v);
    let q;
    if (type === 'article') {
      const arts = this.meta().articles || [];
      q = { prompt: 'Pilih artikelnya', big: v.w, bigSay: v.w, sub: v.m, illus: v.illustration, options: arts.map(a => ({ label: a, ok: a === v.art, art: a, say: a })) };
    } else if (type === 'reverse') {
      q = {
        prompt: 'Mana bahasa ' + langName + '-nya?', big: v.m, illus: v.illustration,
        options: shuffle([v, ...others].map(o => ({ label: this.wordLabel(o), ok: o === v, say: this.sayText(o) })))
      };
    } else if (type === 'listen') {
      q = { prompt: 'Dengarkan, lalu pilih artinya', listen: true, illus: null, neutral: 'listen', options: shuffle([v, ...others].map(o => ({ label: o.m, ok: o === v, swatch: o.color }))) };
    } else {
      q = { prompt: 'Apa artinya?', big: this.wordLabel(v), bigSay: say, illus: null, neutral: 'meaning', options: shuffle([v, ...others].map(o => ({ label: o.m, ok: o === v, swatch: o.color }))) };
    }
    return Object.assign(q, {
      itemId: item.id, type, say: q.bigSay || (type === 'listen' ? say : null),
      answer: q.options.findIndex(o => o.ok), ans: this.wordLabel(v), ansMean: v.m, ansSay: say
    });
  },

  buildSet(items, count) {
    const out = [];
    let pool = shuffle(items);
    const lastType = {};
    while (out.length < count && items.length) {
      if (!pool.length) pool = shuffle(items);
      const it = pool.pop();
      const q = this.makeQuestion(it, lastType[it.id]);
      lastType[it.id] = q.type;
      out.push(q);
    }
    return out;
  },

  stageQuestions(stage) {
    const lv = this.level(stage.level);
    if (stage.boss) return this.buildSet(this.itemsOfChapter(stage.chapter), lv.bossCount || 10);
    return this.buildSet(this.items(stage), lv.questionCount || 8);
  },

  // Daily dungeon: utamakan item yang jatuh tempo, lalu kotak Leitner terendah
  dailyQuestions() {
    const srs = Store.L().srs, today = todayStr();
    const items = this.learnedItems().map(it => {
      const r = srs[it.id] || { b: 0, due: today };
      return { it, due: r.due, b: r.b, rnd: Math.random() };
    });
    items.sort((a, b) => (a.due <= today ? 0 : 1) - (b.due <= today ? 0 : 1) || a.b - b.b || a.due.localeCompare(b.due) || a.rnd - b.rnd);
    const n = this.meta().daily.count || 8;
    return shuffle(items.slice(0, n).map(x => this.makeQuestion(x.it)));
  },

  dueCount() {
    const srs = Store.L().srs, today = todayStr();
    return this.learnedItems().filter(it => !srs[it.id] || srs[it.id].due <= today).length;
  },

  srsUpdate(itemId, correct) {
    const L = Store.L(), today = todayStr();
    const r = L.srs[itemId] || { b: 0, due: today };
    r.b = correct ? Math.min(r.b + 1, SRS_DAYS.length - 1) : 0;
    r.due = addDays(today, SRS_DAYS[r.b]);
    L.srs[itemId] = r;
  }
};
