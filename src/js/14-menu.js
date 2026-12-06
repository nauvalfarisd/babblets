// Dungeon harian, menu, pilih bahasa, debug
Screens.dungeon = {
  html() {
    const L = Store.L(), meta = Content.meta();
    const learned = Content.learnedItems().length;
    const claimed = L.dailyLast === todayStr();
    const lastStage = (Content.learnedItems().slice(-1)[0] || {}).stage;
    const ck = Content.currencyForLevel(lastStage ? lastStage.level : Content.flat()[0].level);
    return `<div class="page">
      <h2 class="page-title">${esc(meta.daily.name)}</h2>
      <div class="dungeon-card">
        <p>Soal acak dari materi yang sudah kamu pelajari. Kata yang sering salah akan lebih sering muncul (spaced repetition).</p>
        <div class="facts"><span>Item dipelajari: ${learned}</span><span>Jatuh tempo: ${learned ? Content.dueCount() : 0}</span></div>
        <div class="bonus">${curIcon(ck, 30)}<b>${claimed ? 'Hadiah hari ini sudah diambil' : `+${meta.rewards.daily} ${esc(curName(ck))}`}</b><small>${claimed ? 'Tetap bisa latihan' : 'maks. 1x/hari'}</small></div>
        <button class="cta" id="dg-go" ${learned ? '' : 'disabled'}>${learned ? 'Masuk Dungeon' : 'Selesaikan Stage 1 dulu'}</button>
      </div>
    </div>`;
  },
  mount(el) {
    $('#dg-go', el).onclick = () => { if (!Content.learnedItems().length) return; Sfx.click(); Quiz.start('daily'); };
  }
};

Screens.menu = {
  html() {
    const lang = Content.languages().find(l => l.code === Store.data.lang);
    return `<div class="page">
      <div class="page-head"><button class="ui-btn ui-back" id="m-back" aria-label="Kembali"></button><div><b>Pengaturan</b></div></div>
      <div class="card">
        <label class="lbl">Nama pemain</label>
        <div class="row"><input id="m-name" maxlength="16" value="${esc(Store.data.name)}"><button class="btn primary sm" id="m-save">Simpan</button></div>
      </div>
      <div class="card">
        <label class="lbl">Bahasa yang dipelajari</label>
        <div class="row"><span class="lang-now">${flagSVG(lang.flag, 32)} <b>${esc(lang.name)}</b></span><button class="btn ghost sm" id="m-lang">Ganti</button></div>
      </div>
      <div class="card">
        <label class="lbl">Simpan data</label>
        <p class="muted">Progres tersimpan otomatis di browser ini. Salin kode untuk pindah perangkat atau cadangan.</p>
        <div class="row"><button class="btn ghost" id="m-export">Export kode</button><button class="btn ghost" id="m-import">Import kode</button></div>
      </div>
      <div class="card">
        <label class="lbl">Suara</label>
        <div class="row"><span>Efek suara</span><button class="ui-switch ${Store.data.sound !== false ? 'on' : ''}" id="m-sound" aria-label="Efek suara"></button></div>
        <div class="row"><span>Autoplay pelafalan</span><button class="ui-switch ${Store.data.autoplay !== false ? 'on' : ''}" id="m-auto" aria-label="Autoplay"></button></div>
        <div class="row"><span>Pelafalan</span><span class="muted">${Speech.available ? 'Didukung' : 'Tidak didukung'}</span></div>
      </div>
      <div class="card"><label class="lbl">Prototipe</label>
        <div class="row"><span class="muted">Mode tes, tambah mata uang, buka stage</span><button class="btn ghost sm" id="m-debug">Menu debug</button></div></div>
      <p class="on-bg center" id="m-ver">${GAME_NAME} · prototipe ${VERSION}</p>
    </div>`;
  },
  mount(el) {
    $('#m-save', el).onclick = () => {
      const v = $('#m-name', el).value.trim();
      if (!v) return;
      Store.data.name = v; Store.save(); Sfx.click(); UI.toast('Nama disimpan'); UI.refresh();
    };
    $('#m-lang', el).onclick = () => { Sfx.click(); UI.go('lang'); };
    $('#m-auto', el).onclick = () => { Store.data.autoplay = Store.data.autoplay === false; Store.save(); Sfx.click(); UI.refresh(); };
    $('#m-debug', el).onclick = () => { Sfx.click(); Debug.open(); };
    $('#m-back', el).onclick = () => { Sfx.click(); UI.go(UI.back || 'map'); };
    $('#m-sound', el).onclick = () => { Store.data.sound = Store.data.sound === false; Store.save(); Sfx.click(); UI.refresh(); };
    $('#m-export', el).onclick = () => {
      const code = Store.exportCode();
      UI.sheet(`<div class="sheet-title">Kode save</div><textarea readonly id="ex">${esc(code)}</textarea>
        <div class="row"><button class="btn ghost" data-close>Tutup</button><button class="btn primary" id="ex-copy">Salin</button></div>`,
        (s) => {
          const ta = $('#ex', s);
          $('#ex-copy', s).onclick = async () => {
            ta.select();
            try { await navigator.clipboard.writeText(code); UI.toast('Disalin'); }
            catch (e) { document.execCommand('copy'); UI.toast('Disalin'); }
          };
        });
    };
    $('#m-import', el).onclick = () => {
      UI.sheet(`<div class="sheet-title">Import kode save</div><p class="muted">Data di perangkat ini akan diganti.</p><textarea id="im" placeholder="LG1:..."></textarea>
        <div class="row"><button class="btn ghost" data-close>Batal</button><button class="btn primary" id="im-go">Import</button></div>`,
        (s, close) => {
          $('#im-go', s).onclick = () => {
            try { Store.importCode($('#im', s).value); close(); UI.toast('Import berhasil'); boot(); }
            catch (e) { UI.toast('Gagal: ' + e.message); }
          };
        });
    };
    let taps = 0;
    $('#m-ver', el).onclick = () => { if (++taps >= 5) { taps = 0; Debug.open(); } };
  }
};

Screens.lang = {
  chrome: 'none',
  html() {
    const cards = Content.languages().map(l => `<button class="lang-card ${l.active && Content.packOf(l.code) ? '' : 'off'}" data-code="${l.code}">
      ${flagSVG(l.flag, 48)}<div><b>${esc(l.name)}</b><small>${esc(l.native)}</small></div>
      <span>${l.active && Content.packOf(l.code) ? (Store.data.langs[l.code] ? 'Lanjut' : 'Mulai') : 'Segera'}</span></button>`).join('');
    return `<div class="page lang-page">
      <div class="logo-img" role="img" aria-label="${GAME_NAME}"></div>
      <h2 class="page-title center">Mau belajar bahasa apa?</h2>
      <div class="lang-list">${cards}</div>
      <p class="muted center">Progres, koleksi, dan mata uang disimpan terpisah untuk tiap bahasa.</p>
    </div>`;
  },
  mount(el) {
    $$('.lang-card', el).forEach(b => {
      b.onclick = () => {
        Sfx.unlock();
        if (b.classList.contains('off')) { UI.toast('Bahasa ini segera hadir'); return; }
        Sfx.click();
        Store.data.lang = b.dataset.code; Store.L(); Store.save();
        UI.go('map');
      };
    });
  }
};

const Debug = {
  open() {
    const keys = Object.keys(Content.meta().currencies);
    UI.sheet(`<div class="sheet-title">Debug</div>
      <div class="row"><span>Mode tes (gacha gratis)</span><button class="ui-switch ${Store.testMode() ? 'on' : ''}" id="db-test" aria-label="Mode tes"></button></div>
      <div class="dbg">
        <button class="btn ghost sm" id="db-resetcoll">Kosongkan koleksi</button>
        ${keys.map(k => `<button class="btn ghost sm" data-add="${k}">+1000 ${esc(curName(k))}</button>`).join('')}
        <button class="btn ghost sm" id="db-shard">+200 ${esc(curName('shard'))}</button>
        <button class="btn ghost sm" id="db-unlock">Buka semua stage</button>
        <button class="btn ghost sm" id="db-daily">Reset hadiah harian</button>
        <button class="btn ghost sm" id="db-chars">Dapat semua karakter</button>
        <button class="btn ghost sm" id="db-leg">Dapat legendary</button>
        <button class="btn ghost sm" id="db-nodes">Edit node peta</button>
        <button class="btn ghost sm" id="db-crop">Edit crop ikon</button>
        <button class="btn danger sm" id="db-reset">Reset progres bahasa ini</button>
        <button class="btn danger sm" id="db-wipe">Hapus semua data</button>
      </div>
      <button class="btn ghost" data-close>Tutup</button>`,
      (s, close) => {
        const L = Store.L();
        const done = msg => { Store.save(); UI.toast(msg); close(); UI.refresh(); };
        $$('[data-add]', s).forEach(b => { b.onclick = () => { L.cur[b.dataset.add] = (L.cur[b.dataset.add] || 0) + 1000; done('Ditambah'); }; });
        $('#db-test', s).onclick = () => { Store.data.testMode = !Store.testMode(); done(Store.testMode() ? 'Mode tes nyala' : 'Mode tes mati'); };
        $('#db-resetcoll', s).onclick = () => { L.owned = {}; L.shards = 0; L.pity = {}; L.avatar = null; L.equipped = {}; L.skins = {}; L.favs = []; done('Koleksi dikosongkan'); };
        $('#db-shard', s).onclick = () => { L.shards += 200; done('Ditambah'); };
        $('#db-unlock', s).onclick = () => { Content.flat().forEach(st => { if (!L.stages[st.id]) L.stages[st.id] = { clears: 1, best: 100 }; }); done('Semua stage terbuka'); };
        $('#db-daily', s).onclick = () => { L.dailyLast = ''; done('Hadiah harian bisa diambil lagi'); };
        $('#db-nodes', s).onclick = () => { MapEdit.on = true; close(); UI.go('map'); };
        $('#db-crop', s).onclick = () => { CropEdit.on = true; Content.chars().forEach(c => { L.owned[c.id] = L.owned[c.id] || 1; }); Store.save(); close(); UI.toast('Buka kartu di Koleksi untuk atur crop'); UI.go('collection'); };
        $('#db-leg', s).onclick = () => { Content.chars().filter(c => c.rarity === 'legendary').forEach(c => { L.owned[c.id] = (L.owned[c.id] || 0) + 1; }); done('Legendary didapat'); };
        $('#db-chars', s).onclick = () => { Content.chars().forEach(c => { L.owned[c.id] = L.owned[c.id] || 1; }); done('Semua karakter didapat'); };
        // Konfirmasi dengan ketuk dua kali (confirm() diblokir di sebagian browser/iframe)
        const twice = (btn, fn) => { btn.onclick = () => { if (btn.dataset.sure) { fn(); return; } btn.dataset.sure = '1'; btn.textContent = 'Ketuk lagi untuk yakin'; }; };
        twice($('#db-reset', s), () => { Store.resetLang(Store.data.lang); close(); boot(); });
        twice($('#db-wipe', s), () => { Store.resetAll(); close(); boot(); });
      });
  }
};

// Profil: bingkai avatar, 3 kartu favorit, statistik
Screens.profile = {
  html() {
    const L = Store.L(), chars = Content.chars();
    const next = Content.nextStage();
    const lvl = next ? next.level : Content.flat()[Content.flat().length - 1].level;
    const favs = (L.favs || []).filter(id => L.owned[id]);
    const slots = [0, 1, 2].map(i => {
      const c = favs[i] ? Content.char(favs[i]) : null;
      return `<button class="sc-card ${c ? 'r-' + c.rarity : 'empty'}" data-slot="${i}">${c ? `<span class="sc-img">${charIcon(c)}</span><small>${esc(c.name)}</small>` : '<b>+</b>'}</button>`;
    }).join('');
    const stages = Content.flat(), cleared = stages.filter(s => Content.isCleared(s.id)).length;
    const have = chars.filter(c => L.owned[c.id]).length;
    const stat = (cls, n, label) => `<div class="stat"><i class="stat-ic ${cls}"></i><b>${n}</b><small>${label}</small></div>`;
    return `<div class="page profile">
      <h2 class="page-title">Profil</h2>
      <div class="card prof-head">
        <div class="prof-frame">${playerIcon()}</div>
        <div class="prof-name"><b>${esc(Store.data.name)}</b><small>${esc(Content.level(lvl).name || 'Level ' + lvl)}</small></div>
      </div>
      <div class="card">
        <label class="lbl">Kartu favorit</label>
        <div class="showcase">${slots}</div>
        <p class="muted center">${have ? 'Ketuk slot untuk memilih kartu.' : 'Dapatkan kartu dari gacha dulu.'}</p>
      </div>
      <div class="stats">
        ${stat('st-cards', `${have}/${chars.length}`, 'Kartu terkumpul')}
        ${stat('st-stage', `${cleared}/${stages.length}`, 'Stage selesai')}
        ${stat('st-streak', Store.streak(), 'Hari streak')}
      </div>
    </div>`;
  },
  mount(el) {
    const L = Store.L();
    $$('.sc-card', el).forEach(b => {
      b.onclick = () => {
        Sfx.click();
        const owned = Content.chars().filter(c => L.owned[c.id]);
        if (!owned.length) { UI.toast('Belum punya kartu'); return; }
        const i = +b.dataset.slot;
        UI.sheet(`<div class="sheet-title">Pilih kartu favorit</div>
          <div class="fav-grid">${owned.map(c => `<button class="fav-pick" data-id="${c.id}">${charIcon(c)}<small>${esc(c.name)}</small></button>`).join('')}</div>
          <div class="row"><button class="btn ghost" id="fav-clear">Kosongkan slot</button><button class="btn ghost" data-close>Tutup</button></div>`,
          (s, close) => {
            const favs = (L.favs || []).slice(0, 3);
            $$('.fav-pick', s).forEach(p => {
              p.onclick = () => {
                const id = p.dataset.id, j = favs.indexOf(id);
                if (j >= 0) favs[j] = favs[i];
                favs[i] = id;
                L.favs = favs; Store.save(); Sfx.click(); close(); UI.refresh();
              };
            });
            $('#fav-clear', s).onclick = () => { favs[i] = null; L.favs = favs; Store.save(); close(); UI.refresh(); };
          });
      };
    });
  }
};

// Layar pembuka
Screens.splash = {
  chrome: 'none',
  html() {
    return `<div class="splash">
      <div class="logo-img splash-logo" role="img" aria-label="${GAME_NAME}"></div>
      <button class="cta" id="sp-go">Mulai</button>
      <small class="splash-ver">${VERSION}</small>
    </div>`;
  },
  mount(el) {
    $('#sp-go', el).onclick = () => {
      Sfx.unlock(); Sfx.click();
      const lang = Store.data.lang;
      UI.go(!lang || !Content.packOf(lang) ? 'lang' : 'map');
    };
  }
};
