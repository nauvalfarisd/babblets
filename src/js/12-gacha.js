// Gacha: banner, tarikan, animasi buka kartu
const Gacha = {
  rollRarity(banner, L) {
    const pity = banner.pity;
    const count = (L.pity[banner.id] || 0) + 1;
    if (pity && count >= pity.at) return pity.rarity;
    let r = Math.random(), acc = 0;
    for (const [rar, p] of Object.entries(banner.rates)) { acc += p; if (r < acc) return rar; }
    return Object.keys(banner.rates)[0];
  },

  pullOne(banner) {
    const L = Store.L(), meta = Content.meta();
    const all = Content.chars().filter(c => c.banner === banner.id);
    let rarity = this.rollRarity(banner, L);
    let pool = all.filter(c => c.rarity === rarity);
    if (!pool.length) { pool = all; rarity = null; }
    const unowned = pool.filter(c => !L.owned[c.id]);
    const c = unowned.length ? pick(unowned) : pick(pool);
    const isNew = !L.owned[c.id];
    L.owned[c.id] = (L.owned[c.id] || 0) + 1;
    let shards = 0;
    if (!isNew) { shards = meta.duplicateShards[c.rarity] || 0; L.shards += shards; }
    if (banner.pity) L.pity[banner.id] = c.rarity === banner.pity.rarity ? 0 : (L.pity[banner.id] || 0) + 1;
    L.pulls++;
    if (!L.avatar) L.avatar = c.id;
    return { c, isNew, shards };
  },

  pull(banner, n) {
    const L = Store.L();
    const cost = banner.cost * n;
    if (!Store.testMode()) {
      if ((L.cur[banner.currency] || 0) < cost) return null;
      L.cur[banner.currency] -= cost;
    }
    const res = [];
    for (let i = 0; i < n; i++) res.push(this.pullOne(banner));
    Store.save();
    return res;
  }
};

Screens.gacha = {
  html() {
    const L = Store.L(), meta = Content.meta();
    const banners = meta.banners.map((b, bi) => {
      const chars = Content.chars().filter(c => c.banner === b.id);
      const locked = !chars.length;
      const have = chars.filter(c => L.owned[c.id]).length;
      const rates = Object.entries(b.rates).map(([r, p]) => `<span class="rate r-${r}">${rarityLabel(r)} ${Math.round(p * 100)}%</span>`).join('');
      // Pratinjau: 3 karakter dari pool (rarity tertinggi dulu)
      const order = { legendary: 0, rare: 1, common: 2 };
      const feat = chars.slice().sort((x, y) => order[x.rarity] - order[y.rarity]).slice(0, 3);
      const bal = L.cur[b.currency] || 0;
      const free = Store.testMode();
      return `<div class="banner ${bi ? 'banner-b' : 'banner-a'} ${locked ? 'locked' : ''}">
        <div class="banner-head"><b>${esc(b.name)}</b><span class="ban-bal">${curIcon(b.currency, 18)}<b>${free ? '∞' : fmt(bal)}</b></span></div>
        <div class="banner-feat">${locked ? `<div class="locked-msg"><i class="lock-ic"></i><span>${esc(b.lockedText || 'Segera')}</span></div>` : feat.map(c => `<div class="feat-char r-${c.rarity}">${charIcon(c, { skin: null })}<small>${rarityLabel(c.rarity)}</small></div>`).join('')}</div>
        <div class="rates">${rates}${b.pity ? `<span class="rate">${rarityLabel(b.pity.rarity)} dijamin ≤ tarikan ke-${b.pity.at}</span>` : ''}</div>
        ${locked ? '' : `<div class="banner-info">Koleksi ${have}/${chars.length} · karakter baru dijamin selama rarity belum lengkap</div>
        <div class="pull-row">
          <button class="pull pull-1" data-b="${b.id}" data-n="1" ${bal < b.cost && !free ? 'disabled' : ''}><b>Tarik 1x</b><small>${curIcon(b.currency, 15)} ${b.cost}</small></button>
          <button class="pull pull-10" data-b="${b.id}" data-n="10" ${bal < b.cost * 10 && !free ? 'disabled' : ''}><b>Tarik 10x</b><small>${curIcon(b.currency, 15)} ${b.cost * 10}</small></button>
        </div>`}
      </div>`;
    }).join('');
    const test = Store.testMode() ? `<div class="test-note">Mode tes: tarikan gratis. Matikan di menu debug.</div>` : '';
    return `<div class="page"><h2 class="page-title">Gacha</h2>${test}${banners}
      <p class="on-bg center">Kartu duplikat jadi ${curIcon('shard', 16)} ${esc(meta.shard.name)}. Pakai di halaman Koleksi.</p></div>`;
  },
  mount(el) {
    $$('.pull', el).forEach(b => {
      b.onclick = () => {
        const banner = Content.meta().banners.find(x => x.id === b.dataset.b);
        const res = Gacha.pull(banner, +b.dataset.n);
        if (!res) { UI.toast('Mata uang tidak cukup'); return; }
        Sfx.pull();
        UI.go('reveal', { res, banner: banner.id });
      };
    });
  }
};

Screens.reveal = {
  chrome: 'none',
  html({ res }) {
    const one = res.length === 1;
    const cards = res.map((r, i) => `<div class="rslot ${r.isNew ? 'is-new' : ''}" data-i="${i}">
      ${Card.html(r.c, { flipped: true })}
      <small class="rtag">${one ? '' : `<b>${esc(r.c.name)}</b>`}${r.isNew ? '<i class="new">BARU</i>' : `<span>+${r.shards} ${esc(curName('shard'))}</span>`}</small></div>`).join('');
    return `<div class="reveal ${one ? 'single' : 'multi'}">
      <h2 id="rv-title">Ketuk kartu untuk membuka</h2>
      <div class="rgrid">${cards}</div>
      <div class="col">${one ? '' : '<button class="btn ghost" id="rv-all">Buka semua</button>'}
      <button class="btn primary" id="rv-done" hidden>Lanjut</button></div>
    </div>`;
  },
  mount(el, { res }) {
    let opened = 0;
    const title = $('#rv-title', el);
    const open = slot => {
      if (slot.classList.contains('open')) return;
      const r = res[+slot.dataset.i];
      slot.classList.add('open', 'glow-' + r.c.rarity);
      $('.bb-card', slot).classList.remove('flipped');
      Sfx.reveal(r.c.rarity);
      opened++;
      if (res.length === 1) title.innerHTML = `${esc(r.c.name)} <small class="rv-rar r-${r.c.rarity}">${rarityLabel(r.c.rarity)}</small>`;
      else title.textContent = opened === res.length ? 'Hasil tarikan' : `Terbuka ${opened}/${res.length}`;
      if (opened === res.length) { const all = $('#rv-all', el); if (all) all.hidden = true; $('#rv-done', el).hidden = false; }
    };
    Card.bind(el, {
      onClick: card => {
        const s = card.closest('.rslot');
        // Kartu yang sudah terbuka tetap terbuka. Multi: ketuk lagi untuk lihat detail.
        if (!s.classList.contains('open')) open(s);
        else if (res.length > 1) UI.go('detail', { id: res[+s.dataset.i].c.id, from: 'collection' });
      }
    });
    const all = $('#rv-all', el);
    if (all) all.onclick = () => { $$('.rslot', el).forEach((s, i) => setTimeout(() => open(s), i * 120)); };
    $('#rv-done', el).onclick = () => { Sfx.click(); UI.go('gacha'); };
  }
};
