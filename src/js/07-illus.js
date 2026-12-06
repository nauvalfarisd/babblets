// Library ilustrasi soal: komponen SVG yang bisa digabung.
// Spesifikasi dari file materi, contoh: "sky=morning; clock h=7; person pose=wave; person pose=wave flip"
// atau objek { sky: 'morning', items: [{ t: 'clock', h: 7 }, ...] }.
const Illus = (() => {
  const W = 320, H = 180, GY = 156;          // lebar, tinggi, garis tanah
  const O = `stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
  const O3 = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

  function parse(spec) {
    if (!spec) return null;
    if (typeof spec === 'object') return { sky: spec.sky || 'day', items: spec.items || [] };
    const out = { sky: 'day', items: [] };
    spec.split(';').map(s => s.trim()).filter(Boolean).forEach(part => {
      const toks = part.match(/(\S+=("[^"]*"|\S+)|\S+)/g) || [];
      if (toks[0].startsWith('sky=')) { out.sky = toks[0].slice(4); return; }
      const it = { t: toks[0] };
      toks.slice(1).forEach(tk => {
        const i = tk.indexOf('=');
        if (i < 0) { it[tk] = true; return; }
        let v = tk.slice(i + 1).replace(/^"|"$/g, '');
        it[tk.slice(0, i)] = /^-?\d+(\.\d+)?$/.test(v) ? Number(v) : v;
      });
      out.items.push(it);
    });
    return out;
  }

  // ---------- Latar ----------
  function sky(kind) {
    const star = (x, y) => `<path d="M${x} ${y - 4}l1.2 2.8 2.8 1.2-2.8 1.2-1.2 2.8-1.2-2.8-2.8-1.2 2.8-1.2z" fill="#fff6c2"/>`;
    const hill = (c1, c2) => `<path d="M0 ${GY - 8} Q80 ${GY - 22} 160 ${GY - 10} T320 ${GY - 12} V${H} H0Z" fill="${c1}"/><path d="M0 ${GY - 8} Q80 ${GY - 22} 160 ${GY - 10} T320 ${GY - 12}" fill="none" ${O3}/><path d="M0 ${GY + 8} Q120 ${GY} 320 ${GY + 10} V${H} H0Z" fill="${c2}" opacity=".5"/>`;
    const grad = (id, a, b) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#${id})"/>`;
    const cloud = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-22 6 a10 10 0 0 1 6-16 a13 13 0 0 1 24-2 a10 10 0 0 1 14 12 a6 6 0 0 1-2 6z" fill="#fff" ${O3}/></g>`;
    const uid = 'g' + Math.random().toString(36).slice(2, 7);
    switch (kind) {
      case 'morning': return grad(uid, '#ffcf9e', '#fff2d6') + `<circle cx="272" cy="${GY - 14}" r="26" fill="#ffb347" ${O3}/><path d="M232 ${GY - 46}l-8-8M272 ${GY - 52}v-12M312 ${GY - 46}l8-8" ${O3}/>` + cloud(70, 40, .8) + hill('#a8dd7a', '#8fcf63');
      case 'evening': return grad(uid, '#ff8f70', '#ffd4a3') + `<circle cx="56" cy="${GY - 18}" r="24" fill="#ff6b4a" ${O3}/>` + cloud(240, 36, .8) + hill('#9cc77a', '#7fae63');
      case 'night': return grad(uid, '#232766', '#4a4f9a') + `<circle cx="270" cy="40" r="20" fill="#fff3b0" ${O3}/><circle cx="279" cy="34" r="17" fill="#2c3070"/>` + star(40, 30) + star(110, 20) + star(190, 44) + star(150, 70) + star(60, 80) + hill('#5d7c5a', '#4a6648');
      case 'indoor': return `<rect width="${W}" height="${H}" fill="#fff0d4"/><rect x="0" y="0" width="${W}" height="${GY - 30}" fill="#ffe3b3" opacity=".5"/><rect x="236" y="22" width="60" height="50" rx="4" fill="#bfe6ff" ${O3}/><path d="M266 22v50M236 47h60" ${O3}/><rect x="0" y="${GY - 6}" width="${W}" height="${H - GY + 6}" fill="#e2b98a"/><path d="M0 ${GY - 6}H${W}" ${O3}/>`;
      case 'none': return `<rect width="${W}" height="${H}" fill="#fff8e8"/><circle cx="${W / 2}" cy="${H / 2 + 6}" r="70" fill="#ffeccc"/>`;
      default: return grad(uid, '#8fd8ff', '#dcf4ff') + `<circle cx="276" cy="36" r="20" fill="#ffd84a" ${O3}/>` + cloud(70, 38) + cloud(190, 60, .7) + hill('#a8dd7a', '#8fcf63');
    }
  }

  // ---------- Komponen (digambar dengan titik (0,0) = tengah bawah) ----------
  function face(mood, cy, noMouth) {
    const e = mood === 'sleepy' ? `<path d="M-9 ${cy}h6M3 ${cy}h6" ${O3}/>`
      : mood === 'surprised' ? `<circle cx="-6" cy="${cy}" r="3.6" fill="${INK}"/><circle cx="6" cy="${cy}" r="3.6" fill="${INK}"/>`
      : mood === 'happy' ? `<path d="M-9 ${cy + 1}q3-5 6 0M3 ${cy + 1}q3-5 6 0" fill="none" ${O3}/>`
      : `<circle cx="-6" cy="${cy}" r="2.8" fill="${INK}"/><circle cx="6" cy="${cy}" r="2.8" fill="${INK}"/>`;
    const m = mood === 'sad' ? `<path d="M-5 ${cy + 11}q5-5 10 0" fill="none" ${O3}/>`
      : mood === 'surprised' ? `<ellipse cx="0" cy="${cy + 10}" rx="3.5" ry="4.5" fill="${INK}"/>`
      : mood === 'neutral' || mood === 'sleepy' ? `<path d="M-4 ${cy + 9}h8" ${O3}/>`
      : `<path d="M-6 ${cy + 7}q6 7 12 0" fill="#fff" ${O3}/>`;
    const brows = mood === 'sad' ? `<path d="M-10 ${cy - 7}l6 2M10 ${cy - 7}l-6 2" ${O3}/>` : '';
    return e + (noMouth ? '' : m) + brows + `<ellipse cx="-11" cy="${cy + 6}" rx="3.5" ry="2" fill="#ff8fab" opacity=".7"/><ellipse cx="11" cy="${cy + 6}" rx="3.5" ry="2" fill="#ff8fab" opacity=".7"/>`;
  }

  function arm(x1, y1, x2, y2, color, paw) {
    return `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M${x1} ${y1} L${x2} ${y2}" stroke="${color}" stroke-width="7" stroke-linecap="round"/><circle cx="${x2}" cy="${y2}" r="5.5" fill="${paw || color}" ${O3}/>`;
  }

  const POSES = {
    stand: [[-24, -44], [24, -44]],
    wave: [[-24, -44], [30, -110]],
    handshake: [[-24, -44], [28, -58]],
    'point-self': [[-24, -44], [2, -62]],
    point: [[-24, -44], [42, -82]],
    think: [[-24, -44], [8, -86]],
    give: [[22, -58], [30, -60]],
    receive: [[-26, -64], [26, -64]],
    shrug: [[-34, -82], [34, -82]]
  };

  // Aturan GDD: figur di ilustrasi selalu hewan lucu, tidak pernah manusia.
  // "person" di materi digambar sebagai hewan. Pilih dengan animal=bear|fox|cat|chicken|owl,
  // kalau tidak ada dipilih dari warna baju (supaya dua tokoh dalam satu soal berbeda).
  const ANIMALS = {
    bear: { fur: '#b07a4a', belly: '#ecc99c', ears: 'round', snout: true },
    fox: { fur: '#f08a3c', belly: '#fff4e6', ears: 'point', snout: true, earIn: '#fff4e6' },
    cat: { fur: '#9aa0b5', belly: '#f1f2f8', ears: 'point', snout: true, whisk: true, earIn: '#ffb3c6' },
    chicken: { fur: '#fffaf0', belly: '#fffaf0', ears: 'comb', beak: true, feet: '#f5a524' },
    owl: { fur: '#a0724a', belly: '#f3dcb8', ears: 'tuft', beak: true, rings: true, feet: '#f5a524' }
  };
  const BY_SHIRT = { '#e2547a': 'fox', '#3bb273': 'chicken', '#f2a65a': 'cat', '#8e7dff': 'owl', '#5a5f7a': 'owl' };

  function ears(a, shirt) {
    const f = a.fur;
    if (a.ears === 'round') return `<circle cx="-15" cy="-114" r="8" fill="${f}" ${O3}/><circle cx="15" cy="-114" r="8" fill="${f}" ${O3}/><circle cx="-15" cy="-114" r="3.5" fill="${a.belly}"/><circle cx="15" cy="-114" r="3.5" fill="${a.belly}"/>`;
    if (a.ears === 'point') return `<path d="M-19 -104 L-16 -126 L-4 -116Z M19 -104 L16 -126 L4 -116Z" fill="${f}" ${O3}/><path d="M-15 -108 L-14 -120 L-8 -114Z M15 -108 L14 -120 L8 -114Z" fill="${a.earIn}"/>`;
    if (a.ears === 'comb') return `<path d="M-8 -116 q-2 -12 6 -10 q2 -10 8 -2 q8 -4 6 8z" fill="#ef4b4b" ${O3}/>`;
    return `<path d="M-18 -108 L-20 -124 L-8 -116Z M18 -108 L20 -124 L8 -116Z" fill="${f}" ${O3}/>`;
  }

  function person(p) {
    const k = p.kid ? 0.74 : 1;
    const shirt = p.shirt || '#4a90e2';
    const kind = ANIMALS[p.animal] ? p.animal : (BY_SHIRT[String(shirt).toLowerCase()] || 'bear');
    const an = ANIMALS[kind], fur = an.fur;
    const [la, ra] = POSES[p.pose] || POSES.stand;
    const feet = an.feet || shade(fur, -0.15);
    const bow = p.hs === 'long' || p.hs === 'bun' ? `<g transform="translate(14 -116) rotate(20)"><path d="M0 0 l-9 -6 v12z M0 0 l9 -6 v12z" fill="${shirt}" ${O3}/><circle r="3" fill="${shirt}" ${O3}/></g>` : '';
    const body = `
      <ellipse cx="-9" cy="-3" rx="10" ry="6" fill="${feet}" ${O3}/><ellipse cx="9" cy="-3" rx="10" ry="6" fill="${feet}" ${O3}/>
      <ellipse cx="0" cy="-42" rx="23" ry="36" fill="${fur}" ${O}/>
      <ellipse cx="0" cy="-36" rx="14" ry="24" fill="${an.belly}"/>
      <path d="M-19 -74 Q0 -64 19 -74 L17 -66 Q0 -57 -17 -66Z" fill="${shirt}" ${O3}/>
      ${p.tie ? `<path d="M0 -64 l-4 5 4 18 4-18z" fill="#e53935" ${O3}/>` : ''}
      ${p.tag ? `<rect x="-11" y="-50" width="22" height="11" rx="2" fill="#fff" ${O3}/><text x="0" y="-41.5" font-size="7" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="600" fill="${INK}">${esc(p.tag)}</text>` : ''}`;
    const rings = an.rings ? `<circle cx="-7" cy="-99" r="7.5" fill="#fff6e0" ${O3}/><circle cx="7" cy="-99" r="7.5" fill="#fff6e0" ${O3}/>` : '';
    const snout = an.snout ? `<ellipse cx="0" cy="-89" rx="10" ry="7.5" fill="${an.belly}" ${O3}/><ellipse cx="0" cy="-93" rx="3.5" ry="2.6" fill="${INK}"/>` : '';
    const beak = an.beak ? `<path d="M-5 -92 L5 -92 L0 -84Z" fill="#f5a524" ${O3}/>` : '';
    const whisk = an.whisk ? `<path d="M-24 -92h10M-24 -87h10M14 -92h10M14 -87h10" stroke="${INK}" stroke-width="2"/>` : '';
    const head = `${ears(an, shirt)}<circle cx="0" cy="-98" r="21" fill="${fur}" ${O}/>${rings}${snout}${face(p.mood || 'happy', -99, !an.snout)}${beak}${whisk}${bow}`;
    const arms = arm(-14, -70, la[0], la[1], fur) + arm(14, -70, ra[0], ra[1], fur);
    const zzz = p.mood === 'sleepy' ? `<text x="24" y="-120" font-size="14" font-family="Fredoka, sans-serif" font-weight="700" fill="${INK}">z</text>` : '';
    const bubble = p.bubble ? bubbleSVG((p.flip ? -36 : 36) * k, -132 * k, p.bubble, !!p.flip) : '';
    const inner = `<g transform="scale(${p.flip ? -k : k} ${k})">${body}${arms}${head}${zzz}</g>`;
    return { w: (p.bubble ? 90 : 64) * k, h: (p.bubble ? 150 : 128) * k, svg: inner + bubble };
  }

  function bubbleSVG(x, y, text, flip) {
    const t = esc(String(text));
    const w = Math.max(30, t.length * 11 + 16);
    return `<g transform="translate(${x} ${y})"><rect x="${-w / 2}" y="-16" width="${w}" height="30" rx="14" fill="#fff" ${O3}/>
      <path d="M${flip ? 6 : -6} 13 l${flip ? 8 : -8} 12 l${flip ? -2 : 2}-12z" fill="#fff" ${O3}/><path d="M${flip ? 3 : -9} 12.5h12" stroke="#fff" stroke-width="4"/>
      <text y="5" font-size="17" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" fill="${INK}">${t}</text></g>`;
  }

  function clock(p) {
    const h = (p.h || 0) % 12, m = p.m || 0;
    const ha = (h + m / 60) * 30 - 90, ma = m * 6 - 90, r = 30, cy = -44;
    const hand = (a, len, w) => `<path d="M0 ${cy} l${(Math.cos(a * Math.PI / 180) * len).toFixed(1)} ${(Math.sin(a * Math.PI / 180) * len).toFixed(1)}" stroke="${INK}" stroke-width="${w}" stroke-linecap="round"/>`;
    const ticks = Array.from({ length: 12 }, (_, i) => {
      const a = i * 30 * Math.PI / 180, big = i % 3 === 0;
      return `<path d="M${(Math.sin(a) * (r - 4)).toFixed(1)} ${(cy - Math.cos(a) * (r - 4)).toFixed(1)} L${(Math.sin(a) * (r - (big ? 10 : 7))).toFixed(1)} ${(cy - Math.cos(a) * (r - (big ? 10 : 7))).toFixed(1)}" stroke="${INK}" stroke-width="${big ? 3 : 2}" stroke-linecap="round"/>`;
    }).join('');
    return { w: 74, h: 88, svg: `<path d="M-20 -8 l-8 8 M20 -8 l8 8" ${O}/><circle cx="-18" cy="${cy - r + 2}" r="8" fill="#ff8a5c" ${O3}/><circle cx="18" cy="${cy - r + 2}" r="8" fill="#ff8a5c" ${O3}/>
      <circle cx="0" cy="${cy}" r="${r + 5}" fill="#ff8a5c" ${O}/><circle cx="0" cy="${cy}" r="${r}" fill="#fff"/><path d="M12 ${cy - 26} A30 30 0 0 1 12 ${cy + 26}" fill="none" stroke="#ffe0d1" stroke-width="5"/>
      ${ticks}${hand(ha, 15, 5)}${hand(ma, 23, 3.5)}<circle cx="0" cy="${cy}" r="3.5" fill="${INK}"/>` };
  }

  function house(p) {
    const roof = p.roof || '#e8603c', wall = p.wall || '#fff1d6';
    return { w: 96, h: 102, svg: `<rect x="-38" y="-62" width="76" height="62" fill="${wall}" ${O}/><rect x="16" y="-62" width="22" height="62" fill="${shade(wall, -0.1)}"/><rect x="-38" y="-62" width="76" height="62" fill="none" ${O}/>
      <path d="M-48 -58 L0 -100 L48 -58Z" fill="${roof}" ${O}/><path d="M0 -100 L48 -58 L30 -58Z" fill="${shade(roof, -0.18)}"/>
      <rect x="-10" y="-34" width="20" height="34" rx="3" fill="#a0724a" ${O3}/><rect x="-30" y="-48" width="16" height="14" fill="#bfe6ff" ${O3}/><rect x="16" y="-48" width="16" height="14" fill="#bfe6ff" ${O3}/>` };
  }

  function bed() {
    return { w: 120, svg: `<rect x="-56" y="-46" width="10" height="46" rx="3" fill="#a0724a" ${O3}/><rect x="-50" y="-30" width="104" height="22" rx="6" fill="#8fd3f4" ${O}/>
      <circle cx="-40" cy="-52" r="6" fill="#b07a4a" ${O3}/><circle cx="-20" cy="-52" r="6" fill="#b07a4a" ${O3}/><circle cx="-30" cy="-40" r="14" fill="#b07a4a" ${O}/><ellipse cx="-30" cy="-34" rx="7" ry="5" fill="#ecc99c"/><ellipse cx="-30" cy="-37" rx="2.5" ry="2" fill="${INK}"/><path d="M-37 -43h5M-28 -43h5" ${O3}/>
      <path d="M-16 -36 Q20 -44 54 -34 L54 -12 L-16 -12Z" fill="#ffd76a" ${O}/><path d="M0 -36 l6 22 M24 -38 l6 24" stroke="#f2a65a" stroke-width="3"/>
      <rect x="-58" y="-10" width="116" height="10" rx="3" fill="#a0724a" ${O3}/><text x="-10" y="-62" font-size="15" font-weight="700" font-family="Fredoka, sans-serif" fill="#fff6c2" stroke="${INK}" stroke-width="1">z z</text>` };
  }

  function gift() {
    return { w: 46, svg: `<rect x="-18" y="-34" width="36" height="34" rx="3" fill="#ff8fab" ${O}/><rect x="-21" y="-42" width="42" height="10" rx="3" fill="#ff6b8b" ${O3}/><path d="M0 -42v42" stroke="#ffd84a" stroke-width="6"/><path d="M0 -42 q-14-14-16-2 q4 4 16 2 q14-14 16-2 q-4 4-16 2" fill="#ffd84a" ${O3}/>` };
  }

  function flag(p) {
    const cols = String(p.colors || '#e53935,#ffffff').split(',');
    const hh = 48 / cols.length;
    return { w: 84, h: 104, svg: `<path d="M-30 0 V-96" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><circle cx="-30" cy="-98" r="5" fill="#ffd84a" ${O3}/>
      ${cols.map((c, i) => `<rect x="-28" y="${-92 + i * hh}" width="62" height="${hh}" fill="${c}"/>`).join('')}<rect x="-28" y="-92" width="62" height="48" fill="none" ${O}/>` };
  }

  function globe() {
    return { w: 70, svg: `<path d="M-16 0h32M0 0v-14" ${O}/><circle cx="0" cy="-46" r="30" fill="#5ec8e5" ${O}/><path d="M-20 -60 q10 -6 16 4 q6 8 -4 14 q-8 4 -6 14 q-10 -6 -12 -18z M8 -66 q12 2 16 14 q-8 6 -14 -2 q-6 -6 -2 -12z M4 -30 q10 -2 14 6 q-8 8 -16 4z" fill="#8fd16a" ${O3}/>` };
  }

  function heart() {
    return { w: 50, svg: `<path d="M0 -14 C-24 -30 -24 -58 -10 -60 C-4 -61 0 -56 0 -52 C0 -56 4 -61 10 -60 C24 -58 24 -30 0 -14Z" fill="#ff5d73" ${O}/><circle cx="-9" cy="-50" r="3" fill="#fff"/>` };
  }

  function swatch(p) {
    const c = p.color || '#e53935';
    return { w: 150, h: 100, svg: `<path d="M-60 -20 Q-70 -70 -30 -86 Q0 -100 30 -86 Q72 -72 62 -30 Q56 0 20 -4 Q0 -6 -14 6 Q-40 18 -60 -20Z" fill="${c}" ${O}/><path d="M30 -82 Q60 -70 58 -40" fill="none" stroke="${shade(c, -0.25)}" stroke-width="6" stroke-linecap="round"/><ellipse cx="-24" cy="-62" rx="12" ry="7" fill="#fff" opacity=".5"/>
      <g transform="translate(58 -8) rotate(-30)"><rect x="-4" y="-50" width="8" height="40" rx="3" fill="#c9965f" ${O3}/><path d="M-8 -12 h16 l-2 16 q-6 6 -12 0z" fill="${c}" ${O3}/></g>` };
  }

  function sign(p) { return { w: 30, svg: `<text y="-36" font-size="34" font-weight="700" text-anchor="middle" font-family="Fredoka, sans-serif" fill="${INK}">${esc(p.text || '+')}</text>` }; }

  function bubbleItem(p) { return { w: 60, svg: bubbleSVG(0, -60, p.text || '?', false) }; }

  // Benda A1 (kunci visual, bukan materi bahasa)
  const NOUN = {
    apple: s => `<g transform="scale(${s})"><path d="M0 -6 C-26 -4 -30 -40 -14 -48 C-8 -51 -3 -49 0 -46 C3 -49 8 -51 14 -48 C30 -40 26 -4 0 -6Z" fill="#ef5b5b" ${O}/><path d="M0 -46 q2 -10 6 -14" ${O3}/><path d="M4 -54 q10 -8 16 0 q-8 6 -16 0z" fill="#6bbf59" ${O3}/><ellipse cx="-12" cy="-34" rx="4" ry="7" fill="#fff" opacity=".45"/></g>`,
    bread: s => `<g transform="scale(${s})"><path d="M-26 -4 Q-34 -30 -16 -38 Q0 -46 16 -38 Q34 -30 26 -4Z" fill="#d9a066" ${O}/><path d="M-12 -30l6 8M0 -34l6 8M12 -30l6 8" stroke="#a8693a" stroke-width="3" stroke-linecap="round"/></g>`,
    table: () => `<rect x="-50" y="-58" width="100" height="12" rx="3" fill="#c9965f" ${O}/><path d="M-40 -46 V0 M40 -46 V0" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M-40 -46 V0 M40 -46 V0" stroke="#a0724a" stroke-width="5" stroke-linecap="round"/><path d="M-10 -58 v-12 h20 v12" fill="#ff8fab" ${O3}/>`,
    chair: () => `<path d="M-22 -100 V0 M22 -50 V0" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M-22 -100 V0 M22 -50 V0" stroke="#a0724a" stroke-width="5" stroke-linecap="round"/><rect x="-28" y="-58" width="56" height="12" rx="3" fill="#c9965f" ${O}/><rect x="-28" y="-102" width="14" height="44" rx="4" fill="#ffd76a" ${O3}/>`,
    dog: () => `<ellipse cx="0" cy="-26" rx="32" ry="18" fill="#d9a066" ${O}/><path d="M-22 -12v12M-8 -12v12M10 -12v12M24 -12v12" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M30 -32 q14 -10 12 -22" fill="none" ${O}/><circle cx="-30" cy="-50" r="18" fill="#d9a066" ${O}/><ellipse cx="-44" cy="-50" rx="7" ry="13" fill="#a8693a" ${O3}/><ellipse cx="-16" cy="-52" rx="6" ry="12" fill="#a8693a" ${O3}/><circle cx="-34" cy="-54" r="2.8" fill="${INK}"/><circle cx="-24" cy="-54" r="2.8" fill="${INK}"/><ellipse cx="-29" cy="-44" rx="4" ry="3" fill="${INK}"/>`,
    cat: () => `<ellipse cx="0" cy="-24" rx="26" ry="22" fill="#f2a65a" ${O}/><path d="M22 -14 q22 -4 18 -34" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M22 -14 q22 -4 18 -34" fill="none" stroke="#f2a65a" stroke-width="4" stroke-linecap="round"/><path d="M-18 -60 l2 -18 l12 10 M18 -60 l-2 -18 l-12 10" fill="#f2a65a" ${O3}/><circle cx="0" cy="-56" r="20" fill="#f2a65a" ${O}/><circle cx="-7" cy="-58" r="2.8" fill="${INK}"/><circle cx="7" cy="-58" r="2.8" fill="${INK}"/><path d="M-4 -50 q4 4 8 0" fill="none" ${O3}/><path d="M-26 -52h10M-26 -46h10M16 -52h10M16 -46h10" stroke="${INK}" stroke-width="2"/>`,
    lamp: () => `<ellipse cx="0" cy="-4" rx="22" ry="6" fill="#8e7dff" ${O}/><path d="M0 -8 V-60" stroke="${INK}" stroke-width="6"/><path d="M-26 -60 L-16 -96 L16 -96 L26 -60Z" fill="#ffd84a" ${O}/><path d="M-30 -56 l-10 10 M30 -56 l10 10 M0 -52 v12" stroke="#ffd84a" stroke-width="4" stroke-linecap="round"/>`,
    door: () => `<rect x="-30" y="-120" width="60" height="120" rx="4" fill="#a0724a" ${O}/><rect x="-22" y="-110" width="44" height="40" rx="3" fill="none" stroke="#7a522f" stroke-width="3"/><rect x="-22" y="-60" width="44" height="46" rx="3" fill="none" stroke="#7a522f" stroke-width="3"/><circle cx="18" cy="-60" r="5" fill="#ffd84a" ${O3}/>`,
    flower: () => `<path d="M0 0 V-50" stroke="${INK}" stroke-width="7"/><path d="M0 0 V-50" stroke="#4caf50" stroke-width="3"/><path d="M0 -24 q-20 -6 -22 -20 q16 0 22 20" fill="#6bbf59" ${O3}/>${[0, 72, 144, 216, 288].map(a => `<circle cx="${(Math.cos(a * Math.PI / 180) * 14).toFixed(1)}" cy="${(-62 + Math.sin(a * Math.PI / 180) * 14).toFixed(1)}" r="11" fill="#ff8fab" ${O3}/>`).join('')}<circle cx="0" cy="-62" r="9" fill="#ffd84a" ${O3}/>`,
    book: () => `<path d="M-40 -14 L0 -6 L40 -14 L40 -60 L0 -52 L-40 -60Z" fill="#fff" ${O}/><path d="M0 -52 V-6" ${O3}/><path d="M-40 -14 L0 -6 L40 -14 L40 -8 L0 0 L-40 -8Z" fill="#4a90e2" ${O3}/><path d="M-32 -48 l24 4 M-32 -38 l24 4 M8 -44 l24 -4 M8 -34 l24 -4" stroke="#c9c3d9" stroke-width="3" stroke-linecap="round"/>`,
    car: () => `<path d="M-50 -14 L-50 -34 Q-46 -40 -36 -40 L-24 -58 L22 -58 L36 -40 Q50 -40 52 -30 L52 -14Z" fill="#ef5b5b" ${O}/><path d="M-18 -52 L-8 -52 L-8 -40 L-28 -40Z M0 -52 L18 -52 L28 -40 L0 -40Z" fill="#bfe6ff" ${O3}/><circle cx="-28" cy="-12" r="11" fill="${INK}"/><circle cx="-28" cy="-12" r="4" fill="#ddd"/><circle cx="30" cy="-12" r="11" fill="${INK}"/><circle cx="30" cy="-12" r="4" fill="#ddd"/>`,
    banana: () => `<path d="M-40 -60 Q-30 -10 30 -12 Q44 -14 42 -24 Q0 -20 -26 -62Z" fill="#ffd84a" ${O}/><path d="M-40 -60 l-4 -6" ${O}/>`,
    grass: () => `${[-48, -24, 0, 24, 48].map(x => `<path d="M${x - 12} 0 Q${x - 8} -40 ${x - 2} -50 Q${x} -30 ${x + 2} 0Z M${x} 0 Q${x + 6} -34 ${x + 14} -40 Q${x + 10} -20 ${x + 12} 0Z" fill="#6bbf59" ${O3}/>`).join('')}`,
    cloud: () => `<path d="M-50 -60 a18 18 0 0 1 10 -30 a24 24 0 0 1 44 -4 a18 18 0 0 1 26 22 a12 12 0 0 1 -4 12z" fill="#fff" ${O}/>`
  };
  const NOUN_H = { door: 122, chair: 104, lamp: 98, table: 72, flower: 76, cloud: 92 };
  const NOUN_W = { table: 110, chair: 70, dog: 100, cat: 90, lamp: 70, door: 70, flower: 56, book: 90, car: 110, apple: 70, bread: 70, banana: 90, grass: 120, cloud: 120 };

  function noun(p) {
    const f = NOUN[p.obj] || NOUN.apple;
    return { w: NOUN_W[p.obj] || 80, h: NOUN_H[p.obj] || 64, svg: f(1) };
  }

  function count(p) {
    const n = p.n || 0, obj = p.obj || 'apple';
    if (!n) return { w: 90, svg: `<ellipse cx="0" cy="-10" rx="40" ry="12" fill="#fff" ${O}/><ellipse cx="0" cy="-12" rx="26" ry="6" fill="#eee"/>` };
    const cols = n <= 4 ? n : n <= 6 ? 3 : 4, rows = Math.ceil(n / cols), s = n > 6 ? 0.5 : 0.62, cw = 36 * s / 0.62;
    let svg = '';
    for (let i = 0; i < n; i++) {
      const c = i % cols, r = Math.floor(i / cols);
      svg += `<g transform="translate(${(c - (cols - 1) / 2) * cw} ${-r * cw})">${NOUN[obj](s)}</g>`;
    }
    return { w: cols * cw + 10, h: rows * cw + 10, svg };
  }

  function handshake(p) {
    const a = person({ pose: 'handshake', mood: 'happy', shirt: p.a || '#4a90e2', tie: p.tie, animal: 'bear' });
    const b = person({ pose: 'handshake', mood: 'happy', shirt: p.b || '#e2547a', flip: true, tie: p.tie, animal: 'fox' });
    return { w: 112, h: 122, svg: `<g transform="translate(-28 0)">${a.svg}</g><g transform="translate(28 0)">${b.svg}</g>` };
  }

  const PARTS = { person, animal: person, clock, house, bed, gift, flag, globe, heart, swatch, sign, bubble: bubbleItem, noun, count, handshake };

  function render(spec) {
    const s = parse(spec);
    if (!s) return '';
    const parts = s.items.map(it => (PARTS[it.t] ? PARTS[it.t](it) : null)).filter(Boolean);
    const gap = 10;
    const total = parts.reduce((a, p) => a + p.w, 0) + gap * Math.max(0, parts.length - 1);
    const base = s.sky === 'none' ? GY - 10 : GY;
    const maxH = Math.max(60, ...parts.map(p => p.h || 70));
    const scale = Math.min(1.7, (W - 20) / Math.max(total, 1), (base - 10) / maxH);
    let x = W / 2 - total * scale / 2;
    const body = parts.map(p => {
      const cx = x + p.w * scale / 2;
      x += (p.w + gap) * scale;
      return `<g transform="translate(${cx.toFixed(1)} ${base}) scale(${scale.toFixed(3)})">${p.svg}</g>`;
    }).join('');
    return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" class="illus" role="img">${sky(s.sky)}${body}</svg>`;
  }

  // Ilustrasi netral (untuk soal yang tidak boleh membocorkan jawaban)
  function neutral(listen) {
    return render({ sky: 'none', items: [{ t: 'person', animal: 'owl', pose: listen ? 'think' : 'point', mood: 'happy', bubble: listen ? '♪' : '?' }] });
  }

  return { render, neutral, parse };
})();
