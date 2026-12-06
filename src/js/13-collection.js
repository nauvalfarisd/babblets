// Koleksi, detail kartu, toko Funken
Screens.collection = {
  html() {
    const L = Store.L(), chars = Content.chars();
    const have = chars.filter(c => L.owned[c.id]).length;
    const order = { legendary: 0, rare: 1, common: 2 };
    const sorted = chars.slice().sort((a, b) => order[a.rarity] - order[b.rarity] || a.id.localeCompare(b.id));
    const cards = sorted.map(c => {
      const own = L.owned[c.id];
      return `<button class="ccard r-${c.rarity} ${own ? '' : 'missing'}" data-id="${c.id}">
        ${charArt(c, { silhouette: !own })}
        <b>${own ? esc(c.name) : '???'}</b>
        ${own > 1 ? `<i class="dup">x${own}</i>` : ''}
      </button>`;
    }).join('');
    return `<div class="page">
      <h2 class="page-title">Koleksi</h2>
      <div class="coll-head">
        <div class="progress"><div class="bar"><div style="width:${have / chars.length * 100}%"></div></div><b>${have}/${chars.length}</b></div>
        <span class="pill">${curIcon('shard', 18)}<b>${fmt(L.shards)}</b></span>
      </div>
      <div class="cgrid">${cards}</div>
    </div>`;
  },
  mount(el) {
    $$('.ccard', el).forEach(b => { b.onclick = () => { Sfx.click(); UI.go('detail', { id: b.dataset.id }); }; });
  }
};

Screens.detail = {
  html({ id }) {
    const c = Content.char(id), L = Store.L(), meta = Content.meta();
    const own = L.owned[id];
    const colors = meta.articleColors || {};
    const price = meta.shardPrices[c.rarity];
    const parts = c.parts.map(p => `<button class="part" data-say="${esc((p.art ? p.art + ' ' : '') + p.w)}">
      ${p.art ? `<i class="art-chip" style="background:${colors[p.art] || '#999'}">${esc(p.art)}</i>` : ''}<b>${esc(p.w)}</b><small>${esc(p.m)}</small></button>`).join('<span class="plus">+</span>');
    const skins = Content.skinsOf(id);
    const skinRow = own && skins.length ? `<div class="sect">Skin</div><div class="skins">
      <button class="skin ${!L.equipped[id] ? 'on' : ''}" data-skin="">${charArt(c, { skin: null })}<small>Default</small></button>
      ${skins.map(s => `<button class="skin ${L.equipped[id] === s.id ? 'on' : ''} ${L.skins[s.id] ? '' : 'buy'}" data-skin="${s.id}">${charArt(c, { skin: s.id })}
        <small>${L.skins[s.id] ? esc(s.name) : `${curIcon('shard', 14)} ${meta.shardPrices.skin}`}</small></button>`).join('')}
    </div>` : '';
    return `<div class="page detail r-${c.rarity}">
      <div class="page-head"><button class="icon-btn" id="d-back">${Icon.back()}</button><div><small>${rarityLabel(c.rarity)} · ${esc(c.id.toUpperCase())}</small><b>${own ? esc(c.name) : '???'}</b></div></div>
      <div class="detail-card">
        <div class="detail-art">${charArt(c, { silhouette: !own })}</div>
        ${own ? `<div class="detail-name">${esc(c.name)} ${UI.speakBtn(c.name)}</div>
        <div class="parts">${parts}</div>
        <p class="desc">${esc(c.desc)}</p>
        <div class="row small"><span class="muted">Dimiliki: ${own}</span>
          <button class="btn ghost sm" id="d-avatar" ${L.avatar === id ? 'disabled' : ''}>${L.avatar === id ? 'Avatar aktif' : 'Jadikan avatar'}</button></div>`
        : `<p class="muted center">Belum dimiliki. Dapatkan dari gacha atau beli dengan ${esc(meta.shard.name)}.</p>
        <button class="btn primary" id="d-buy" ${L.shards < price ? 'disabled' : ''}>Beli · ${curIcon('shard', 18)} ${price}</button>
        <p class="muted center">Saldo: ${fmt(L.shards)} ${esc(meta.shard.name)}</p>`}
      </div>
      ${skinRow}
    </div>`;
  },
  mount(el, p) {
    const id = p.id, c = Content.char(id), L = Store.L(), meta = Content.meta();
    UI.bindSpeak(el);
    $('#d-back', el).onclick = () => { Sfx.click(); UI.go(p.from || 'collection'); };
    const av = $('#d-avatar', el);
    if (av) av.onclick = () => { L.avatar = id; Store.save(); Sfx.click(); UI.refresh(); };
    const buy = $('#d-buy', el);
    if (buy) buy.onclick = () => {
      const price = meta.shardPrices[c.rarity];
      if (L.shards < price) return;
      L.shards -= price; L.owned[id] = 1; Store.save(); Sfx.reveal(c.rarity); UI.refresh();
    };
    $$('.skin', el).forEach(b => {
      b.onclick = () => {
        const sid = b.dataset.skin;
        if (sid && !L.skins[sid]) {
          const price = meta.shardPrices.skin;
          if (L.shards < price) { UI.toast(`${meta.shard.name} tidak cukup (${price})`); return; }
          L.shards -= price; L.skins[sid] = true; Sfx.coin();
        } else Sfx.click();
        if (sid) L.equipped[id] = sid; else delete L.equipped[id];
        Store.save(); UI.refresh();
      };
    });
  }
};
