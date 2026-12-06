// Pelajaran (daftar kosakata), kuis, dan hasil
Screens.lesson = {
  chrome: 'none',
  html({ id }) {
    const s = Content.stage(id);
    const colors = Content.meta().articleColors || {};
    const vocab = (s.vocab || []).map(v => `
      <button class="vocab" data-say="${esc(Content.sayText(v))}">
        ${v.color ? `<span class="swatch" style="background:${v.color}"></span>` : ''}
        <span class="vw">${v.art ? `<i class="art-chip" style="background:${colors[v.art] || '#999'}">${esc(v.art)}</i>` : ''}${esc(v.w)}</span>
        <span class="vm">${esc(v.m)}</span>
        <span class="vs"></span>
      </button>`).join('');
    return `<div class="page">
      <div class="page-head"><button class="ui-btn ui-back" id="l-back" aria-label="Kembali"></button><div><small>${esc(s.chapter.id)} · Stage ${s.num}</small><b>${esc(s.title)}</b></div></div>
      <div class="lesson-panel"><p class="lead">${esc(s.intro || '')}</p>
      <div class="vocab-list">${vocab}</div></div>
      ${Speech.available ? '' : '<p class="muted">Browser ini tidak mendukung suara pelafalan.</p>'}
      <div class="bottom-cta"><button class="cta" id="l-go">${Icon.play(20)} Mulai Soal</button></div>
    </div>`;
  },
  mount(el, { id }) {
    UI.bindSpeak(el);
    $('#l-back', el).onclick = () => { Sfx.click(); UI.go('map'); };
    $('#l-go', el).onclick = () => { Sfx.click(); Quiz.start('stage', Content.stage(id)); };
  }
};

const Quiz = {
  st: null,

  start(mode, stage) {
    Sfx.unlock();
    let questions, lives = null;
    if (mode === 'daily') questions = Content.dailyQuestions();
    else {
      questions = Content.stageQuestions(stage);
      if (mode === 'stage') lives = Content.level(stage.level).lives;
    }
    this.st = { mode, stage, questions, idx: 0, lives, maxLives: lives, correct: 0, answered: false };
    UI.go('quiz');
  },

  answer(i) {
    const st = this.st;
    if (st.answered) return;
    st.answered = true;
    const q = st.questions[st.idx];
    const ok = i === q.answer;
    if (ok) { st.correct++; Sfx.correct(); } else { Sfx.wrong(); if (st.lives != null) st.lives--; }
    Content.srsUpdate(q.itemId, ok);
    Store.save();
    if (q.ansSay && autoplayOn()) say(q.ansSay);
    return ok;
  },

  next() {
    const st = this.st;
    st.idx++; st.answered = false;
    if ((st.lives != null && st.lives <= 0) || st.idx >= st.questions.length) this.finish();
    else UI.go('quiz');
  },

  finish() {
    const st = this.st, L = Store.L(), meta = Content.meta(), rw = meta.rewards;
    const total = st.questions.length;
    const pct = Math.round(st.correct / total * 100);
    let passed, reward = 0, ck;
    if (st.mode === 'daily') {
      passed = true;
      const lastLevel = (Content.learnedItems().slice(-1)[0] || {}).stage;
      ck = Content.currencyForLevel(lastLevel ? lastLevel.level : Content.flat()[0].level);
      if (L.dailyLast !== todayStr()) { reward = rw.daily; L.dailyLast = todayStr(); }
    } else {
      const s = st.stage;
      ck = Content.currencyForLevel(s.level);
      passed = s.boss ? pct >= 80 : st.lives > 0;
      if (passed) {
        const rec = L.stages[s.id];
        reward = s.boss ? (rec ? rw.bossReplay : rw.boss) : (rec ? rw.replay : rw.firstClear);
        L.stages[s.id] = { clears: (rec ? rec.clears : 0) + 1, best: Math.max(rec ? rec.best : 0, pct) };
      }
    }
    if (reward) L.cur[ck] = (L.cur[ck] || 0) + reward;
    if (passed) Store.bumpStreak();
    Store.save();
    UI.go('result', { passed, pct, correct: st.correct, total, reward, ck, mode: st.mode, stageId: st.stage && st.stage.id });
  }
};

function autoplayOn() { return Store.data.autoplay !== false; }

Screens.quiz = {
  chrome: 'none',
  html() {
    const st = Quiz.st, q = st.questions[st.idx];
    const prog = Math.round(st.idx / st.questions.length * 100);
    const colors = Content.meta().articleColors || {};
    const hearts_ = st.lives != null ? `<div class="hearts">${hearts(st.lives, st.maxLives)}</div>`
      : `<div class="q-count">${st.idx + 1}/${st.questions.length}</div>`;
    const illus = q.illus ? Illus.render(q.illus) : Illus.neutral(q.neutral === 'listen');
    let main = '';
    if (q.listen) main = `<button class="big-speak" data-say="${esc(q.say)}" aria-label="Dengarkan"></button>`;
    else if (q.big) main = `<div class="big-word">${esc(q.big)}${q.bigSay ? UI.speakBtn(q.bigSay) : ''}</div>${q.sub ? `<div class="sub">${esc(q.sub)}</div>` : ''}`;
    if (q.sentence) main += `<div class="sentence">${esc(q.sentence).replace('___', '<span class="blank">___</span>')}${UI.speakBtn(q.say)}</div>`;
    else if (q.type === 'custom' && q.say) main += `<div class="center">${UI.speakBtn(q.say, 'wide')}</div>`;
    const opts = q.options.map((o, i) => `<div class="opt-row">
      <button class="opt ${o.art ? 'opt-art' : ''}" data-i="${i}" ${o.art ? `style="--ac:${colors[o.art] || '#999'}"` : ''}>
        ${o.swatch ? `<span class="swatch sm" style="background:${o.swatch}"></span>` : ''}<span>${esc(o.label)}</span></button>
      ${o.say ? UI.speakBtn(o.say, 'opt-speak') : ''}</div>`).join('');
    const title = st.mode === 'daily' ? Content.meta().daily.name : st.stage.title;
    return `<div class="quiz">
      <div class="quiz-top"><button class="ui-btn ui-close" id="q-quit" aria-label="Keluar"></button>
        <div class="qbar"><div class="qbar-fill" style="width:${prog}%"></div></div>${hearts_}</div>
      <div class="q-stack">
        <div class="q-illus">${illus}</div>
        <div class="q-panel">
        <div class="quiz-title">${esc(title)}</div>
        <div class="q-prompt">${esc(q.prompt)}</div>
        ${main ? `<div class="q-main">${main}</div>` : ''}
        <div class="opts ${q.type === 'article' ? 'opts-row' : ''}">${opts}</div>
        </div>
      </div>
      <div class="feedback" id="fb"></div>
    </div>`;
  },
  mount(el) {
    const st = Quiz.st, q = st.questions[st.idx];
    UI.bindSpeak(el);
    if (q.listen || (autoplayOn() && q.say)) setTimeout(() => say(q.say), 250);
    $('#q-quit', el).onclick = () => {
      Sfx.click();
      UI.sheet(`<div class="sheet-title">Keluar dari soal?</div><p>Progres stage ini tidak disimpan.</p>
        <div class="row"><button class="btn ghost" data-close>Lanjut main</button><button class="btn danger" id="qq">Keluar</button></div>`,
        (s, close) => { $('#qq', s).onclick = () => { close(); UI.go(st.mode === 'daily' ? 'dungeon' : 'map'); }; });
    };
    $$('.opt', el).forEach(b => {
      b.onclick = () => {
        if (st.answered) return;
        const i = +b.dataset.i;
        const ok = Quiz.answer(i);
        $$('.opt', el).forEach(x => { x.disabled = true; });
        b.classList.add('sel');
        setTimeout(() => {
          b.classList.remove('sel');
          $$('.opt', el).forEach((x, j) => { if (j === q.answer) x.classList.add('ok'); });
          if (!ok) b.classList.add('bad');
        }, 180);
        const last = st.idx + 1 >= st.questions.length || (st.lives != null && st.lives <= 0);
        const fill = $('.qbar-fill', el);
        if (fill) fill.style.width = Math.round((st.idx + 1) / st.questions.length * 100) + '%';
        const fb = $('#fb', el);
        fb.className = 'feedback show ' + (ok ? 'good' : 'wrong');
        $('.quiz', el).classList.add('answered');
        fb.innerHTML = `<div class="fb-head"><b>${ok ? pick(['Benar!', 'Mantap!', 'Sehr gut!', 'Keren!']) : 'Kurang tepat'}</b></div>
          <div class="fb-ans"><div><span class="fb-de">${esc(q.ans)}</span>${q.ansMean ? `<small>${esc(q.ansMean)}</small>` : ''}</div>
          ${q.ansSay ? UI.speakBtn(q.ansSay) : ''}</div>
          <button class="btn ${ok ? 'primary' : 'danger'}" id="q-next">${last ? 'Lihat hasil' : 'Lanjut'}</button>`;
        UI.bindSpeak(fb);
        if (st.lives != null) $('.hearts', el).innerHTML = hearts(st.lives, st.maxLives);
        $('#q-next', el).onclick = () => { Sfx.click(); Quiz.next(); };
      };
    });
  }
};

Screens.result = {
  chrome: 'none',
  html(p) {
    const title = p.mode === 'daily' ? 'Dungeon selesai!' : p.passed ? (p.mode === 'boss' ? 'Boss kalah!' : 'Stage selesai!') : (p.mode === 'boss' ? 'Belum lulus' : 'Nyawa habis');
    const L = Store.L();
    const canPull = Content.meta().banners.some(b => (L.cur[b.currency] || 0) >= b.cost && Content.chars().some(c => c.banner === b.id));
    const note = p.mode === 'boss' && !p.passed ? 'Butuh minimal 80% benar.' : p.mode === 'daily' && !p.reward ? 'Hadiah harian sudah diambil hari ini.' : '';
    return `<div class="result ${p.passed ? 'win' : 'lose'}">
      <div class="burst">${p.passed ? Icon.crown(72) : Icon.heart(false, 72)}</div>
      <h1>${title}</h1>
      <div class="score"><b>${p.correct}/${p.total}</b> benar · ${p.pct}%</div>
      ${p.reward ? `<div class="bonus big">${curIcon(p.ck, 40)}<b>+${p.reward} ${esc(curName(p.ck))}</b></div>` : ''}
      ${note ? `<p class="muted">${note}</p>` : ''}
      <div class="col">
        ${canPull ? `<button class="cta" id="r-gacha">Tarik Gacha!</button>` : ''}
        <button class="btn primary" id="r-map">${p.mode === 'daily' ? 'Kembali' : 'Ke Peta'}</button>
        ${p.mode !== 'daily' ? `<button class="btn ghost" id="r-retry">Ulangi</button>` : ''}
      </div>
    </div>`;
  },
  mount(el, p) {
    if (p.passed) { Sfx.win(); if (p.reward) setTimeout(() => Sfx.coin(), 500); } else Sfx.lose();
    $('#r-map', el).onclick = () => { Sfx.click(); UI.go(p.mode === 'daily' ? 'dungeon' : 'map'); };
    const g = $('#r-gacha', el); if (g) g.onclick = () => { Sfx.click(); UI.go('gacha'); };
    const r = $('#r-retry', el); if (r) r.onclick = () => { Sfx.click(); Quiz.start(p.mode, Content.stage(p.stageId)); };
  }
};
