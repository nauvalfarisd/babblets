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
    const banners = meta.banners.map(b => {
      const chars = Content.chars().filter(c => c.banner === b.id);
      const locked = !chars.length;
      const have = chars.filter(c => L.owned[c.id]).length;
      const rates = Object.entries(b.rates).map(([r, p]) => `<span class="rate r-${r}">${rarityLabel(r)} ${Math.round(p * 100)}%</span>`).join('');
      const feat = chars.filter(c => c.rarity !== 'common').slice(0, 3);
      const bal = L.cur[b.currency] || 0;
      return `<div class="banner ${locked ? 'locked' : ''}" style="--b1:${b.theme[0]};--b2:${b.theme[1]}">
        <div class="banner-head"><b>${esc(b.name)}</b><span class="pill">${curIcon(b.currency, 18)}<b>${fmt(bal)}</b></span></div>
        <div class="banner-feat">${locked ? `<div class="locked-msg">${Icon.lock(34)}<span>${esc(b.lockedText || 'Segera')}</span></div>` : feat.map(c => `<div class="feat-char">${charIcon(c, { silhouette: !L.owned[c.id], skin: null })}</div>`).join('')}</div>
        <div class="rates">${rates}${b.pity ? `<span class="rate">${rarityLabel(b.pity.rarity)} dijamin ≤ tarikan ke-${b.pity.at}</span>` : ''}</div>
        ${locked ? '' : `<div class="banner-info">Koleksi ${have}/${chars.length} · karakter baru dijamin selama rarity belum lengkap</div>
        <div class="row">
          <button class="btn pull" data-b="${b.id}" data-n="1" ${bal < b.cost && !Store.testMode() ? 'disabled' : ''}>Tarik 1x<small>${curIcon(b.currency, 16)} ${b.cost}</small></button>
          <button class="btn pull primary" data-b="${b.id}" data-n="10" ${bal < b.cost * 10 && !Store.testMode() ? 'disabled' : ''}>Tarik 10x<small>${curIcon(b.currency, 16)} ${b.cost * 10}</small></button>
        </div>`}
      </div>`;
    }).join('');
    const test = Store.testMode() ? `<div class="test-note">Mode tes: tarikan gratis tanpa batas. Matikan di Menu.</div>` : '';
    return `<div class="page"><h2 class="page-title">Gacha</h2>${test}${banners}
      <p class="muted center">Kartu duplikat jadi ${curIcon('shard', 16)} ${esc(meta.shard.name)}. Pakai di halaman Koleksi.</p></div>`;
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
      <small class="rtag">${r.isNew ? '<i class="new">BARU</i>' : `+${r.shards} ${esc(curName('shard'))}`}</small></div>`).join('');
    return `<div class="reveal ${one ? 'single' : 'multi'}">
      <h2>Ketuk kartu untuk membuka</h2>
      <div class="rgrid">${cards}</div>
      <div class="col"><button class="btn ghost" id="rv-all">Buka semua</button>
      <button class="btn primary" id="rv-done" hidden>Lanjut</button></div>
    </div>`;
  },
  mount(el, { res }) {
    let opened = 0;
    const open = slot => {
      if (slot.classList.contains('open')) return;
      const r = res[+slot.dataset.i];
      slot.classList.add('open', 'glow-' + r.c.rarity);
      $('.bb-card', slot).classList.remove('flipped');
      Sfx.reveal(r.c.rarity);
      opened++;
      if (opened === res.length) { $('#rv-all', el).hidden = true; $('#rv-done', el).hidden = false; }
    };
    Card.bind(el, {
      onClick: card => {
        const s = card.closest('.rslot');
        if (!s.classList.contains('open')) open(s);
        else if (res.length > 1) UI.go('detail', { id: res[+s.dataset.i].c.id, from: 'collection' });
        else card.classList.toggle('flipped');
      }
    });
    $('#rv-all', el).onclick = () => { $$('.rslot', el).forEach((s, i) => setTimeout(() => open(s), i * 120)); };
    $('#rv-done', el).onclick = () => { Sfx.click(); UI.go('gacha'); };
  }
};
