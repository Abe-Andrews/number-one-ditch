'use strict';
// Everybody in the original game's cast, built as a 3-D person from the same description their
// pixel version is drawn from (skin, hair, clothes, height), unless they've been made by hand already.

(function () {
  const { M, V, Ch: C, Lo } = E, TAU = Math.PI * 2, s = Math.sin, c = Math.cos, bz = C.bz;
  const dark = (h, k) => Lo.mix(h, '#000000', k), light = (h, k) => Lo.mix(h, '#ffffff', k), bright = (h) => { const q = E.hex(h); return q[0] * 0.3 + q[1] * 0.6 + q[2] * 0.1; };
  // the hand-made ones to use as they are (cast name: model name)
  const HAND = { nate: 'nate', nate_nocap: 'nateBare', lily: 'lily', michelle: 'michelle', mikey: 'mikey', dad: 'dad', abe: 'abe', anette: 'anette', paulLady: 'paulLady', toroServer: 'server', toroDiner1: 'diner1', toroDiner2: 'diner2', toroDiner3: 'diner3', golferA: 'golferA', golferB: 'golferB', golferC: 'golferC', ben: 'ben', prof: 'prof', carley: 'carley', jack: 'jack', bismarck: 'bismarck', vendor: 'vendor', officer: 'officer', gus: 'gus', nataro: 'nataro', brooks: 'brooks', doron: 'doron', elenglish: 'elenglish', ref: 'ref', superfan: 'superfan', attendant: 'attendant', lemonade: 'lemonade', pete: 'pete', rose: 'rose', earl: 'earl', wrestler_red: 'wRed', wrestler_blue: 'wBlue', wrestler_gold: 'wGold', wrestler_green: 'wGreen' };
  Lo.HAND = HAND;

  // ---- hair, by style
  const cape = (k, n, a0, a1, R, len, r, wob = 0) => { for (let i = 0; i < n; i++) { const a = E.lerp(a0, a1, i / (n - 1)), p = [], bn = []; for (let j = 0; j < 9; j++) { const t = j / 8, q = R * E.smooth(-0.1, 0.32, t) + 0.05 + s(t * 7 + i * 1.7) * wob * t; p.push([s(a) * q, 0.17 - t * (len + 0.05), c(a) * q - 0.02]); bn.push([2, 15, E.clamp(1.3 - t * 1.4, 0, 1)]); } k(p, r, bn); } };
  const sideburns = (k) => { for (const q of [-1, 1]) { k(bz([q * 0.148, 0.075, 0.045], [q * 0.176, 0.045, 0.055], [q * 0.168, -0.012, 0.058], 8), 0.024); k(bz([q * 0.146, 0.07, -0.05], [q * 0.182, 0.02, -0.06], [q * 0.16, -0.06, -0.07], 8), 0.034); } for (let i = 0; i < 7; i++) { const x = -0.12 + i * 0.04; k(bz([x, 0.06, -0.14 + Math.abs(x) * 0.3], [x * 1.08, -0.03, -0.192 + Math.abs(x) * 0.4], [x * 0.95, -0.1, -0.16 + Math.abs(x) * 0.4], 8), 0.036); } };
  const fringe = (k, n = 5, w = 0.045, drop = 0.09, lean = 0.04) => { for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * w; k(bz([x * 0.6 - lean * 0.5, 0.185, 0.05], [x, 0.21, 0.15 - Math.abs(x) * 0.3], [x + lean, 0.2 - drop, 0.178 - Math.abs(x) * 0.5], 8), 0.036); } };
  const curls = (k, n, r) => { for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, y = 1 - t * 1.25, R = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.4, z = c(a) * R; if (y < 0.35 && z > 0.35) continue; const q = [s(a) * R * 0.175, 0.03 + y * 0.18, z * 0.175 - 0.01]; k([q, V.add(q, [s(a) * 0.02, 0.012, z * 0.02]), V.add(q, [s(a + 1) * 0.03, -0.01, z * 0.02])].map((v) => v), r); } };
  const HAIR = {
    short: { thick: 1.09, top: 0.04, line: (d) => 0.5 - Math.abs(d[0]) * 0.55, nape: -0.5, locks: (k) => { sideburns(k); fringe(k, 5, 0.044, 0.07); } },
    cropped: { thick: 1.06, line: (d) => 0.52 - Math.abs(d[0]) * 0.5, nape: -0.42, locks: sideburns },
    buzz: { thick: 1.035, line: (d) => 0.54 - Math.abs(d[0]) * 0.5, nape: -0.38 },
    receding: { thick: 1.05, line: (d) => 0.82 - Math.abs(d[0]) * 0.95, nape: -0.42, locks: sideburns },
    bald: { thick: 0.9, line: () => 2, nape: 2 },
    cap: { thick: 1.05, line: () => 0.45, nape: -0.45, locks: sideburns },
    swoop: { thick: 1.1, top: 0.05, line: (d) => 0.5 - Math.abs(d[0]) * 0.5, nape: -0.5, locks: (k) => { sideburns(k); for (let i = 0; i < 6; i++) { const z = 0.13 - i * 0.045; k(bz([-0.11, 0.13, z], [-0.02, 0.27, z + 0.05], [0.14, 0.14, z + 0.02], 8), 0.046); } } },
    mop: { thick: 1.16, top: 0.05, line: (d) => 0.36 - Math.abs(d[0]) * 0.4, nape: -0.62, locks: (k) => { fringe(k, 7, 0.036, 0.12, 0.02); sideburns(k); curls(k, 26, 0.05); } },
    wavy: { thick: 1.11, top: 0.04, line: (d) => 0.5 - Math.abs(d[0]) * 0.6, nape: -0.7, locks: (k) => { cape(k, 15, 1.02, TAU - 1.02, 0.15, 0.34, 0.05, 0.014); fringe(k, 4, 0.05, 0.05, 0.06); } },
    shoulder: { thick: 1.1, top: 0.03, line: (d) => 0.52 - Math.abs(d[0]) * 0.65, nape: -0.7, locks: (k) => { cape(k, 17, 1.0, TAU - 1.0, 0.145, 0.36, 0.052); for (const q of [-1, 1]) k(bz([q * 0.01, 0.19, 0.06], [q * 0.13, 0.18, 0.12], [q * 0.17, 0.01, 0.07], 8), 0.034); } },
    long: { thick: 1.1, top: 0.03, line: (d) => 0.54 - Math.abs(d[0]) * 0.7, nape: -0.7, locks: (k) => { cape(k, 19, 1.06, TAU - 1.06, 0.15, 0.56, 0.05, 0.012); for (const q of [-1, 1]) k(bz([q * 0.01, 0.19, 0.06], [q * 0.13, 0.18, 0.12], [q * 0.17, 0.01, 0.07], 8), 0.034); } },
    pony: { thick: 1.09, top: 0.03, line: (d) => 0.54 - Math.abs(d[0]) * 0.6, nape: -0.55, locks: (k) => { fringe(k, 4, 0.05, 0.05, 0.05); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, p = [], bn = []; for (let j = 0; j < 9; j++) { const t = j / 8; p.push([s(a) * 0.03 * s(0.4 + t * 2.4) * 1.4, 0.12 + s(t * 2.6) * 0.05 - t * 0.38, -0.18 - s(t * 2.4) * 0.09 + c(a) * 0.03]); bn.push([2, 15, 1 - t]); } k(p, 0.05, bn); } } },
    locs: { thick: 1.09, top: 0.03, line: (d) => 0.5 - Math.abs(d[0]) * 0.55, nape: -0.6, locks: (k) => { cape(k, 22, 0.98, TAU - 0.98, 0.15, 0.32, 0.026); cape(k, 16, 1.2, TAU - 1.2, 0.165, 0.38, 0.026); } },
  };
  const paper = {}; // patterned cloth, one texture each
  const cloth = (id, o) => {
    const p = o.pattern; if (!p && !o.logo && !o.graphic) return null; const m = 'wear_' + id; if (paper[m]) return m; paper[m] = 1; const T = E.texTools, cv = T.paint(256, 256, id.length * 7 + 3, (x, r, w, h) => { x.fillStyle = o.shirt; x.fillRect(0, 0, w, h);
      if (p === 'plaid') { for (const [col, ww, a] of [[o.plaidL || light(o.shirt, 0.4), 26, 0.6], [o.plaidW || dark(o.shirt, 0.35), 10, 0.75]]) { x.globalAlpha = a; x.fillStyle = col; for (let i = 0; i < 4; i++) { x.fillRect(i * 64 + 20, 0, ww, h); x.fillRect(0, i * 64 + 20, w, ww); } } x.globalAlpha = 1; }
      else if (/tripes/.test(p || '')) { x.fillStyle = o.plaidL || light(o.shirt, 0.7); for (let i = 0; i < 6; i++) x.fillRect(0, i * 43 + 8, w, 17); }
      else if (p === 'stars' || p === 'cosmic') { for (let i = 0; i < 60; i++) { x.fillStyle = ['#ffffff', '#f8e070', '#c8a0ff', '#78e8e8'][i % 4]; const a = r() * w, b = r() * h, R = 3 + r() * 6; x.beginPath(); for (let q = 0; q < 10; q++) x.lineTo(a + s(q * 0.628) * (q % 2 ? R * 0.42 : R), b + c(q * 0.628) * (q % 2 ? R * 0.42 : R)); x.fill(); } }
      else if (p === 'floral') { for (let i = 0; i < 40; i++) { const a = r() * w, b = r() * h; x.fillStyle = ['#ffffff', '#f8a0c0', '#f8d850'][i % 3]; for (let q = 0; q < 5; q++) { x.beginPath(); x.arc(a + s(q * 1.257) * 6, b + c(q * 1.257) * 6, 4.6, 0, 7); x.fill(); } } } });
    E.material(m, { tex: E.texFrom(cv), rim: 0.45 }); return p ? m : null;
  };
  // ---- one person
  C.fromCast = (id) => {
    const o = G.CAST[id], fem = !!(o.blush && /shoulder|long|pony|wavy|bangs/.test(o.hairStyle || '')) || !!o.dress || !!o.earring && !!o.blush, kid = o.torso + o.legs < 8, old = bright(o.hair) > 0.45 && !/^#(f8d|e8c|f0d)/.test(o.hair), H = Object.assign({ col: o.hair }, HAIR[o.hairStyle] || HAIR.short), wear = cloth(id, o), hat = o.hat ? (o.hatStyle === 'wide' ? 'wide' : o.hatStyle === 'flat' ? 'flat' : 'ball') : null;
    if (o.messy && H.locks) { const L = H.locks; H.locks = (k, b) => { L(k, b); curls(k, 14, 0.05); } } if (hat && H.locks && !/long|shoulder|wavy|pony|locs/.test(o.hairStyle)) H.locks = sideburns;
    const sl = o.sleeves === 0 ? 0 : o.sleeves === 'long' || o.coat && o.sleeves == null ? 1 : typeof o.sleeves === 'number' ? 0.6 : 0.5, eye = !/^nate/.test(id) && o.eyes && bright(o.eyes) > 0.02 ? o.eyes : /^nate/.test(id) ? '#7a4a26' : ['#4a7ab0', '#5a8a5a', '#6a4a2a', '#4a2e1a'][id.length % 4], q = {
      skin: o.skin, face: { skin: o.skin, eyes: eye, brow: o.brows || dark(o.hair === o.skin ? '#6a4a34' : o.hair, 0.25), fem, lash: fem ? '#3a221c' : undefined, lip: o.smile && !kid ? o.smile : fem ? '#c8505c' : dark(o.skin, 0.38), browW: fem ? 7 : old ? 12 : 10, freckles: o.freckles, swirl: o.swirl, blushA: o.blush ? 0.6 : 0.38 },
      nose: fem || kid ? 0.76 : old ? 1.2 : 1, jaw: fem ? 1.2 : 0.85, head: kid ? 1.06 : 1, sleeve: sl,
      build: { sh: (fem ? 0.88 : 1.02) * (o.wide ? 1.12 : 1) * (o.big ? 1.12 : 1) * (kid ? 0.88 : 1), torso: (o.wide ? 1.16 : fem ? 0.92 : 1), belly: o.wide ? 1.22 : 1, leg: 1, arm: (fem ? 0.88 : 1) * (o.wide || o.big ? 1.14 : 1), hand: fem || kid ? 0.9 : 1 },
      shirt: { mat: wear || 'satin', col: wear ? '#ffffff' : o.shirt, tu: 2, tv: 3 }, pants: { col: o.pants || '#3a4a6a' }, shoes: { col: o.shoes, boot: o.boots ? 0.22 : undefined, sole: dark(o.shoes, 0.3) }, hair: H,
    };
    if (o.dress) { q.dress = o.dress; q.shirt.col = wear ? '#ffffff' : o.shirt; } if (o.shorts) { q.shorts = true; q.socks = '#f0f0ec'; } if (o.coat) q.coat = { mat: 'satin', col: o.coat, gap: 0.07, hem: 0.8, lapel: dark(o.coat, 0.18) }; if (o.cardigan) q.coat = { mat: 'satin', col: o.shirt, gap: 0.06, hem: 0.86 }; if (o.collar) q.collar = { col: o.collar }; if (o.beard) q.beard = o.beard; if (o.glasses || o.shades) q.glasses = { col: o.glasses || o.shades, rx: 0.056, ry: 0.05, w: 0.014 }; if (o.earring || o.earrings2) q.earring = o.earring || '#f4e8c0'; if (o.necklace) q.necklace = o.necklace; if (o.belt) { q.belt = o.belt; q.shirt.tuck = !o.dress; }
    if (hat === 'ball' || hat === 'flat') { q.hat = hat; if (hat === 'ball') q.cap = { col: o.hat, patch: o.patch, brim: o.hatBand }; }
    if (hat === 'flat') q.hat = 'flat';
    q.extra = (b, k) => {
      const { hd, one, Y, J, HIP, tz } = k; one(2);
      if (hat === 'wide') b.at(J, () => { b.use('satin', o.hat); b.ball(0, 0.1, -0.01, 0.36, 0.022, 0.36, 30, 8, { def: (d, v) => [v[0], v[1] - (d[0] * d[0] + d[2] * d[2]) * 0.03, v[2]] }); b.ball(0, 0.13, -0.01, 0.185, 0.15, 0.185, 26, 14, { def: (d, v) => [v[0], Math.max(-0.02, Math.min(v[1], 0.115)), v[2]] }); b.use('satin', o.hatBand || dark(o.hat, 0.4)); b.tube([[0, 0.115, -0.01, 0.189], [0, 0.155, -0.01, 0.187]], 26, { cap0: false, cap1: false }); });
      if (o.hood) b.at(J, () => { b.use('satin', o.hood); b.ball(0, 0.0, -0.02, 0.235, 0.255, 0.235, 34, 24, { def: (d, v) => (d[2] > 0.55 && Math.abs(d[0]) < 0.7 && d[1] < 0.62 ? [v[0] * 1.02, v[1], -0.02] : v) }); });
      if (o.headphones) b.at(J, () => { b.use('satin', o.headphones); b.tube(Array.from({ length: 13 }, (_, i) => { const a = -1.75 + i / 12 * 3.5; return [s(a) * 0.215, 0.02 + c(a) * 0.205, 0, 0.018]; }), 8); for (const e of [-1, 1]) b.ball(e * 0.205, -0.03, 0, 0.04, 0.075, 0.07, 14, 10); });
      if (o.mask) b.at(J, () => { b.use('satin', o.mask); b.ball(0, 0.004, -0.004, 0.194, 0.206, 0.188, 34, 24, { def: (d, v) => (d[2] > 0.25 && Math.abs(Math.abs(d[0]) - 0.36) < 0.26 && Math.abs(d[1]) < 0.3 || d[2] > 0.5 && Math.abs(d[0]) < 0.36 && d[1] < -0.42 ? V.mul(v, 0.86) : v) }); if (o.maskTrim) { b.use('satin', o.maskTrim); for (const e of [-1, 1]) b.tube(Array.from({ length: 19 }, (_, i) => { const a = i / 18 * TAU; const X = e * 0.064 + s(a) * 0.052, Q = -0.004 + c(a) * 0.056; return [X, Q, 0.196 - X * X * 3.4, 0.009]; }), 7, { cap0: false, cap1: false }); } });
      if (o.goatee || o.mustache) b.at(J, () => { b.use('hair', o.goatee || o.hair); if (o.goatee) b.ball(0, -0.142, 0.15, 0.05, 0.045, 0.035, 12, 9); for (const e of [-1, 1]) b.at(M.trs(e * 0.036, -0.079, 0.172, 0, 0, e * -0.25), () => b.ball(0, 0, 0, 0.044, 0.016, 0.02, 12, 8)); });
      if (o.longBeard) b.at(J, () => { b.use('hair', o.beard || o.hair); for (let i = 0; i < 9; i++) { const X = (i - 4) * 0.032; b.tube([[X, -0.09, 0.15 - Math.abs(X) * 0.4, 0.035], [X * 0.95, -0.2, 0.17 - Math.abs(X) * 0.4, 0.034], [X * 0.6, -0.33 + Math.abs(X) * 0.6, 0.15, 0.012]], 8); } });
      if (o.cloak) { b.use('cloth2', o.cloak); b.bone = [1, 0, 0.6]; const R = [[Y(1.33), 0.13, 0.12], [Y(1.2), 0.25, 0.2], [Y(0.95), 0.31, 0.25], [0.12, 0.38, 0.32]]; for (let j = 0; j < 3; j++) for (let i = 0; i < 22; i++) { const g = (a, r) => [s(a) * r[1], r[0], c(a) * r[2]], a0 = 0.35 + i / 22 * (TAU - 0.7), a1 = 0.35 + (i + 1) / 22 * (TAU - 0.7); b.poly([g(a0, R[j + 1]), g(a1, R[j + 1]), g(a1, R[j]), g(a0, R[j])]); } }
      if (o.logo) { one(1); b.use('satin', o.logo); b.ball(0, Y(1.14), tz + 0.012, 0.05, 0.04, 0.012, 14, 8); }
      if (o.gloves) { for (const [e, h] of [[1, 5], [-1, 8]]) { one(h); b.use('satin', o.gloves); b.ball(e * (k.sx + 0.08), Y(0.755), 0.006, 0.075, 0.085, 0.085, 16, 12); } }
    };
    return C.person(q);
  };
  const DEFS = {};
  // their model's name, and how big they are next to a grown-up (from how many rows of pixels they take)
  Lo.who = (id) => { let d = DEFS[id]; if (d) return d; const o = G.CAST[id]; if (!o && !HAND[id]) return null; let def = HAND[id]; if (!def || !C.defs[def]) { def = 'cast_' + id; if (!C.defs[def]) C.defs[def] = () => C.fromCast(id); } const rows = o ? o.torso + o.legs : 10; return DEFS[id] = { def, s: HAND[id] && C.defs[HAND[id]] ? 1 : E.clamp(0.52 + rows * 0.048, 0.62, 1.14) }; };
  // whose sprites are these?
  const back = new Map(); Lo.idOf = (S) => { if (!back.size) for (const id in G.sprites) { const v = id === 'hannah' ? null : G.sprites[id]; if (v) back.set(v, id); } return back.get(S) || null; };
}());
