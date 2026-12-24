'use strict';
// The Easton fair's people: masked wrestlers, a mysterious main event, and everybody in the crowd.
(function () {
  const { M, V, MB, Ch: C, Md } = E, { person, bz } = C, TAU = Math.PI * 2, s = Math.sin, c = Math.cos, PI = Math.PI, T = E.texTools;
  E.paintTex('refShirt', 256, 256, 120, (x, r, w, h) => { x.fillStyle = '#f8f8f4'; x.fillRect(0, 0, w, h); x.fillStyle = '#1c1c24'; for (let i = 0; i < 4; i++) x.fillRect(i * 64 + 16, 0, 32, h); }, { rim: 0.3 });
  E.paintTex('plaidRed', 256, 256, 121, (x, r, w, h) => { x.fillStyle = '#b83030'; x.fillRect(0, 0, w, h); x.globalAlpha = 0.55; x.fillStyle = '#2a1418'; for (const i of [0, 2]) { x.fillRect(i * 64 + 10, 0, 44, h); x.fillRect(0, i * 64 + 10, w, 44); } x.globalAlpha = 0.8; x.fillStyle = '#e8a080'; for (const i of [1, 3]) { x.fillRect(i * 64 + 28, 0, 6, h); x.fillRect(0, i * 64 + 28, w, 6); } x.globalAlpha = 1; }, { rim: 0.3 });
  const short = (k) => { for (const q of [-1, 1]) { k(bz([q * 0.148, 0.075, 0.045], [q * 0.176, 0.045, 0.055], [q * 0.168, -0.012, 0.058], 8), 0.024); k(bz([q * 0.146, 0.07, -0.05], [q * 0.182, 0.02, -0.06], [q * 0.16, -0.06, -0.07], 8), 0.034); } for (let i = 0; i < 7; i++) { const x = -0.12 + i * 0.04; k(bz([x, 0.06, -0.14 + Math.abs(x) * 0.3], [x * 1.08, -0.03, -0.192 + Math.abs(x) * 0.4], [x * 0.95, -0.12, -0.155 + Math.abs(x) * 0.4], 8), 0.04); } };
  const wavy = (k, len, r = 0.05) => { for (let j = 0; j < 17; j++) { const a = 1.0 + j / 16 * 4.28, p = [], bn = []; for (let i = 0; i < 10; i++) { const t = i / 9, R = 0.05 + E.smooth(0, 0.28, t) * 0.115 + s(t * 11 + j) * 0.012; p.push([s(a) * R, 0.17 - t * (len + (j % 3) * 0.02), c(a) * R - 0.015]); bn.push([2, 15, E.clamp(1.25 - t * 1.1, 0, 1)]); } k(p, r, bn); } for (const q of [-1, 1]) for (const [u, e] of [[0.03, 0.06], [0.09, 0.03]]) k(bz([q * 0.01, 0.2, 0.05], [q * (0.09 + u), 0.2, 0.15], [q * (0.15 + u * 0.3), 0.0, e + 0.05], 8), 0.042); };
  const crown = (k, r = 0.05, up = 0.2) => { for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; k(bz([s(a) * 0.04, up - 0.01, c(a) * 0.04 - 0.02], [s(a) * 0.115, up + 0.014, c(a) * 0.115 - 0.02], [s(a) * 0.16, up - 0.085, c(a) * 0.165 - 0.02], 8), r); } };
  const tee = (o) => Object.assign({ sleeve: 0.5, shoes: { col: '#f0f0f0', sole: '#d8d8d4', laces: '#c8c8c4' } }, o);

  // ================================================================ masks
  // painted right over the whole face, with the eyes and mouth showing through
  const maskPaint = (col, trim, skin, o = {}) => (x) => {
    x.fillStyle = col; x.fillRect(0, 0, 256, 256); const E1 = (a, b, r1, r2, q, f) => { x.fillStyle = f; x.beginPath(); x.ellipse(a, b, r1, r2, q, 0, TAU); x.fill(); };
    // flames sweeping back from the eyes
    x.fillStyle = trim; for (const q of [-1, 1]) { x.beginPath(); x.moveTo(128 + q * 8, 150); x.quadraticCurveTo(128 + q * 10, 84, 128 + q * 44, 78); x.quadraticCurveTo(128 + q * 78, 70, 128 + q * 100, 44); x.quadraticCurveTo(128 + q * 92, 92, 128 + q * 76, 102); x.quadraticCurveTo(128 + q * 96, 104, 128 + q * 116, 92); x.quadraticCurveTo(128 + q * 100, 136, 128 + q * 72, 142); x.quadraticCurveTo(128 + q * 90, 156, 128 + q * 108, 154); x.quadraticCurveTo(128 + q * 82, 184, 128 + q * 34, 168); x.closePath(); x.fill(); }
    E1(128, 201, 38, 27, 0, trim); E1(128, 201, 30, 20, 0, skin); for (const q of [-1, 1]) E1(128 + q * 29, 131, 25, 37, 0, '#1a1420');
    if (o.star) { x.fillStyle = o.star; x.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - PI / 2, r = i % 2 ? 10 : 23; x.lineTo(128 + c(a) * r, 66 + s(a) * r); } x.fill(); }
  };
  // a seam up the middle, a trim collar and laces down the back
  const maskExtra = (col, trim, more) => (b, q) => {
    q.one(2); b.at(q.J, () => { b.use('satin', trim); const fin = Array.from({ length: 15 }, (_, i) => { const a = -0.15 + i / 14 * 2.35; return [0, s(a) * 0.196 + 0.002, c(a) * 0.17 + (c(a) < 0 ? c(a) * 0.012 : 0), 0.017, 0.012]; }).filter((p) => p[1] > 0.09 || p[2] < 0); b.tube(fin, 8); b.use('white', trim); for (let i = 0; i < 4; i++) for (const t of [-1, 1]) b.beam([t * 0.034, 0.06 - i * 0.045, -0.181 + i * 0.008], [-t * 0.034, 0.03 - i * 0.045, -0.183 + i * 0.009], 0.008); }); if (more) more(b, q);
  };
  const wrestler = (col, trim, skin, boots, o = {}) => () => person({
    skin, face: { skin: col, paint: maskPaint(col, trim, skin, o), eyes: o.eyes || '#3a2a20', dizzy: true, brow: col, browW: 1, blushA: 0.01, lash: '#1a1420', mouthY: 201, eyeW: 18, eyeH: 27 }, nose: 0.9, jaw: 0.4, sleeve: 0, shorts: true, build: { sh: 1.28, torso: 1.2, arm: 1.5, leg: 0.98, legw: 1.25, hand: 1.12, belly: 1.1, ...o.build },
    shirt: { mat: 'satin', col: o.suit || col, tuck: true }, belt: o.belt || trim, pants: { col: o.suit || col }, shoes: { col: boots, boot: 0.26, sole: '#26222c', laces: trim }, hair: { col, thick: 0.8, line: () => 9, nape: 9 },
    extra: maskExtra(col, trim, (b, q) => { q.one(1); b.use('satin', trim); for (const t of [-1, 1]) b.tube([[t * 0.12, q.Y(1.02), q.tz + 0.006, 0.014], [t * 0.09, q.Y(1.16), q.tz + 0.024, 0.014], [t * 0.075, q.Y(1.27), q.tz - 0.012, 0.014]], 7); for (const [h, t] of [[4, 1], [7, -1]]) { q.one(h); b.use('satin', trim); const x = t * (q.sx + 0.064); b.tube([[x, q.Y(0.9), 0.002, 0.056], [x + t * 0.004, q.Y(0.85), 0.003, 0.054]], 14); } }),
  });
  Object.assign(C.defs, {
    wRed: wrestler('#d83038', '#f8d040', '#e8b08a', '#f0f0f0'), wBlue: wrestler('#3058c8', '#e8e8f0', '#c88a60', '#2a3a8a', { star: '#ffffff' }), wGold: wrestler('#e8b830', '#1c1c24', '#a86a48', '#1c1c24', { suit: '#1c1c24', belt: '#e8c040' }), wGreen: wrestler('#38a048', '#ffffff', '#f0c8a8', '#f0f0f0', { star: '#f8d040' }),
    // El EEENGLISH: a cream blazer, a navy mask, and eyes that go round and round
    elenglish: () => person({
      skin: '#ecbc9a', face: { skin: '#1c2c6c', eyes: '#4a7fae', brow: '#1c2c6c', browW: 1, blushA: 0.01, lash: '#0c1434', mouthY: 201, paint: (x, k) => { maskPaint('#1c2c6c', '#e8e8f0', '#ecbc9a')(x); x.fillStyle = '#d03038'; x.beginPath(); for (const [u, v] of [[-26, 38], [26, 38], [26, 47], [-14, 47], [-14, 55], [18, 55], [18, 63], [-14, 63], [-14, 72], [26, 72], [26, 81], [-26, 81]]) x.lineTo(128 + u * 0.8, v + 3); x.fill(); } , swirl: true }, nose: 1.2, jaw: 0.6, build: { sh: 1.16, torso: 1.14, leg: 1.12, arm: 1.16, belly: 1.2, hand: 1.08 },
      shirt: { mat: 'satin', col: '#26304a' }, coat: { mat: 'satin', col: '#e6dcc4', gap: 0.075, lapel: '#d6caae', hem: 0.74 }, pants: { col: '#4a4a58' }, shoes: { col: '#4a3020', sole: '#2c1c14' }, hair: { col: '#1c2c6c', thick: 0.8, line: () => 9, nape: 9 }, extra: maskExtra('#1c2c6c', '#e8e8f0'),
    }),
    // the referee: stripes, a bow tie, a whistle
    ref: () => person(tee({
      skin: '#e8b890', face: { skin: '#e8b890', eyes: '#5a4030', brow: '#3a2418', browW: 12 }, nose: 1.15, jaw: 0.7, build: { sh: 1.04, torso: 1, leg: 1.08 }, shirt: { mat: 'refShirt', col: '#ffffff', tu: 2, tv: 1 }, collar: { col: '#ffffff' }, pants: { col: '#1c1c24' }, shoes: { col: '#1c1c24', sole: '#101014', laces: '#f0f0f0' },
      hair: { col: '#3a2418', thick: 1.04, line: (d) => 0.55 - Math.abs(d[0]) * 0.55, nape: -0.35 }, extra: (b, q) => { q.one(1); b.use('satin', '#1c1c24'); for (const t of [-1, 1]) b.at(M.trs(t * 0.035, q.Y(1.325), q.tz * 0.72, 0, 0, t * 0.2), () => b.ball(0, 0, 0, 0.034, 0.024, 0.014, 10, 7)); b.ball(0, q.Y(1.325), q.tz * 0.74, 0.013, 0.015, 0.014, 8, 6); b.use('shiny', '#d8dce4'); b.ball(0.02, q.Y(1.19), q.tz + 0.014, 0.02, 0.016, 0.014, 10, 7); },
    })),
    superfan: () => person(tee({
      skin: '#f0c8a8', face: { skin: '#f0c8a8', eyes: '#5a7a3a', brow: '#5a3a20', blushA: 0.7 }, nose: 1, jaw: 0.95, build: { sh: 0.98, torso: 1.06, belly: 1.1, leg: 0.96 }, shirt: { mat: 'satin', col: '#d03038' }, pants: { col: '#3a4258' }, hat: 'ball', cap: { col: '#d03038', patch: '#f8d040' }, hair: { col: '#5a3a20', thick: 1.05, line: () => 0.45, nape: -0.45, locks: short },
      extra: (b, q) => { q.one(1); b.use('satin', '#f8d040'); b.at(M.tr(0, q.Y(1.13), q.tz + 0.02), () => { for (let i = 0; i < 5; i++) b.at(M.trs(0, 0, 0, 0, 0, i / 5 * TAU), () => b.ball(0, 0.034, 0, 0.02, 0.04, 0.008, 8, 5)); b.ball(0, 0, 0, 0.034, 0.034, 0.01, 10, 6); }); q.one(8); b.use('satin', '#f8d040'); b.at(M.tr(-(q.sx + 0.09), q.Y(0.66), 0.04), () => { b.cbox(0, -0.1, 0, 0.07, 0.17, 0.12); b.ball(-0.0, -0.13, 0, 0.034, 0.05, 0.026, 10, 7); }); },
    })),
    attendant: () => person(tee({
      skin: '#c88a60', face: { skin: '#c88a60', eyes: '#3a2414', brow: '#2a1a14', blushA: 0.3 }, nose: 1.1, jaw: 0.8, build: { sh: 1.02, torso: 1, leg: 1.12 }, shirt: { mat: 'satin', col: '#f08020' }, collar: { col: '#f8e040' }, pants: { col: '#3a3a44' }, shoes: { col: '#202024', sole: '#e8e8e4', laces: '#f0f0f0' }, hair: { col: '#2a1a14', thick: 1.09, top: 0.05, line: (d) => 0.5 - Math.abs(d[0]) * 0.55, nape: -0.45, locks: (k) => { short(k); crown(k, 0.05, 0.212); for (let i = 0; i < 6; i++) { const x = -0.1 + i * 0.04; k(bz([x, 0.17, 0.05], [x, 0.235, 0.13], [x - 0.03, 0.14, 0.16 - Math.abs(x) * 0.4], 8), 0.04); } } },
      extra: (b, q) => { q.one(1); b.use('satin', '#f8e040'); for (const y of [0.98, 1.12]) b.tube([[0, q.Y(y), 0, 0.171, q.tz + 0.012], [0, q.Y(y + 0.035), 0, 0.166, q.tz + 0.012]], 24, { cap0: false, cap1: false }); },
    })),
    lemonade: () => person(tee({
      skin: '#f8d8c0', face: { skin: '#f8d8c0', eyes: '#5a8a4a', brow: '#b08838', fem: true, lash: '#4a3418', lip: '#d8606a', browW: 7 }, nose: 0.75, jaw: 1.1, head: 0.98, build: { sh: 0.88, torso: 0.92, leg: 1.06, arm: 0.88, hand: 0.9 }, shirt: { mat: 'satin', col: '#f8e040' }, collar: { col: '#ffffff' }, pants: { col: '#5878b8' }, hair: { col: '#e8c060', thick: 1.1, top: 0.03, line: (d) => 0.5 - Math.abs(d[0]) * 0.65, nape: -0.7, locks: (k) => wavy(k, 0.3) },
      extra: (b, q) => { q.one(1); b.use('satin', '#ffffff'); b.tube([[0, q.Y(0.87), 0.012, 0.18, q.tz + 0.036], [0, q.Y(1.1), 0.012, 0.142, q.tz + 0.006]], 24, { cap0: false, cap1: false }); },
    })),
    // Pyro Pete: an orange cap, a beard, singed gloves
    pete: () => person(tee({
      skin: '#e8b890', face: { skin: '#e8b890', eyes: '#5a4a30', brow: '#6a4028', browW: 13, mouthY: 203 }, nose: 1.3, jaw: 0.6, build: { sh: 1.12, torso: 1.12, belly: 1.14, arm: 1.12, leg: 1.04 }, shirt: { mat: 'satin', col: '#2a2a30' }, pants: { col: '#5a4c3c' }, shoes: { col: '#4a3420', boot: 0.22, sole: '#241810', laces: '#d8b060' }, beard: '#6a4028', hat: 'ball', cap: { col: '#e05020', patch: '#f8d040' }, hair: { col: '#6a4028', thick: 1.05, line: () => 0.45, nape: -0.42, locks: short },
      extra: (b, q) => { q.one(1); b.use('satin', '#f08020'); b.at(M.tr(0, q.Y(1.12), q.tz + 0.022), () => { for (const [x, h, w] of [[-0.03, 0.05, 0.022], [0, 0.085, 0.032], [0.032, 0.055, 0.022]]) b.ball(x, h * 0.4 - 0.03, 0, w, h * 0.62, 0.01, 10, 8); b.use('satin', '#f8d040'); b.ball(0, -0.02, 0.006, 0.018, 0.034, 0.008, 8, 6); }); for (const [h, t] of [[4, 1], [7, -1]]) { q.one(h); b.use('satin', '#8a5a30'); const x = t * (q.sx + 0.068); b.tube([[x, q.Y(0.88), 0.002, 0.06], [x + t * 0.006, q.Y(0.8), 0.004, 0.058]], 14); } },
    })),
    // Grandma Rose: white hair, a pink cardigan, a very full purse
    rose: () => person({
      skin: '#f4d4c0', face: { skin: '#f4d4c0', eyes: '#6a8aa8', brow: '#d0d0d8', fem: true, lash: '#6a5a68', lip: '#d8707c', blushA: 0.85 }, nose: 0.95, jaw: 0.75, head: 1, build: { sh: 0.92, torso: 1.04, belly: 1.12, leg: 0.8, arm: 0.94 }, dress: '#8a7ab0', shirt: { mat: 'satin', col: '#e8a0c0' }, coat: { mat: 'satin', col: '#f0c0d8', gap: 0.06, hem: 0.82 }, necklace: '#fbf6ec', earring: '#fbf6ec', glasses: { col: '#8a6a9a', rx: 0.055, ry: 0.053 }, pants: { col: '#8a7ab0' }, shoes: { col: '#f0f0f0', sole: '#d8d0d8' },
      hair: { col: '#ececf2', thick: 1.13, top: 0.05, line: (d) => 0.5 - Math.abs(d[0]) * 0.6, nape: -0.6, locks: (k) => { for (let j = 0; j < 3; j++) for (let i = 0; i < 9; i++) { const a = 1.05 + i / 8 * 4.18, y = 0.11 - j * 0.085, R = 0.168 + (j === 1 ? 0.018 : 0); k(Array.from({ length: 8 }, (_, q) => { const g = q / 7 * 5; return [s(a) * R + s(a + PI / 2) * c(g) * 0.028, y + s(g) * 0.03, c(a) * R - 0.012 + c(a + PI / 2) * c(g) * 0.028]; }), 0.03); } crown(k, 0.056, 0.208); for (const q of [-1, 1]) k(bz([0, 0.19, 0.07], [q * 0.08, 0.215, 0.14], [q * 0.13, 0.09, 0.13], 8), 0.05); } },
      extra: (b, q) => { q.one(4); b.use('satin', '#7a3a6a'); const x = q.sx + 0.08; b.at(M.tr(x, q.Y(0.62), 0.05), () => { b.ball(0, 0, 0, 0.055, 0.1, 0.14, 16, 10); b.use('shiny', '#e8c868'); b.ball(0, 0.09, 0, 0.02, 0.018, 0.03, 8, 6); b.use('satin', '#5a2a4e'); b.tube(Array.from({ length: 11 }, (_, i) => { const a = i / 10 * PI; return [0, 0.08 + s(a) * 0.16, c(a) * 0.09, 0.011]; }), 6); }); },
    }),
    // Big Earl: red plaid, a green cap, a great big beard
    earl: () => person({
      skin: '#e8b090', face: { skin: '#e8b090', eyes: '#5a6a4a', brow: '#5a3a20', browW: 14 }, nose: 1.4, jaw: 0.4, head: 1.04, build: { sh: 1.26, torso: 1.3, belly: 1.36, leg: 1.12, arm: 1.3, hand: 1.14, legw: 1.12 }, shirt: { mat: 'plaidRed', col: '#ffffff', tu: 3, tv: 3, atu: 1.4, buttons: '#f0e4d0' }, collar: { mat: 'plaidRed' }, tee: '#f0ece4', pants: { mat: 'denim' }, shoes: { col: '#5a4030', boot: 0.22, sole: '#2c1c14', laces: '#d8c088' }, beard: '#5a3a20', hat: 'ball', cap: { col: '#3a6a3a', patch: '#f0f0f0' }, hair: { col: '#5a3a20', thick: 1.05, line: () => 0.45, nape: -0.42, locks: short },
      extra: (b, q) => { q.one(2); b.at(q.J, () => { b.use('hair', '#5a3a20'); b.ball(0, -0.2, 0.09, 0.11, 0.1, 0.08, 18, 12); }); },
    }),
  });

  // ================================================================ how wrestlers move
  Object.assign(C.P, {
    flex: (t) => ({ 1: [-0.12, 0, 0], 2: [-0.1, s(t * 3) * 0.12, 0], 3: [0, 0, 1.5], 4: [0, 0, 1.55 + s(t * 7) * 0.14], 6: [0, 0, -1.5], 7: [0, 0, -1.55 - s(t * 7) * 0.14], 9: [0, 0, 0.2], 12: [0, 0, -0.2], off: [0, s(t * 7) * 0.012, 0] }),
    windup: (t) => ({ 0: [0, s(t * 44) * 0.05, 0], 1: [0.5, 0, 0], 2: [-0.42, 0, 0], 3: [0.9, 0, 0.5], 4: [-1.5, 0, 0], 6: [0.9, 0, -0.5], 7: [-1.5, 0, 0], 9: [-0.7, 0, 0.15], 10: [0.9, 0, 0], 12: [0.35, 0, -0.15], 13: [0.5, 0, 0], off: [0, -0.1, 0] }),
    dropkick: () => ({ 0: [-1.2, 0, 0], 1: [0.2, 0, 0], 2: [0.75, 0, 0], 3: [-0.3, 0, 1.2], 4: [-0.5, 0, 0], 6: [-0.3, 0, -1.2], 7: [-0.5, 0, 0], 9: [-0.35, 0, 0.05], 10: [0.1, 0, 0], 12: [-0.35, 0, -0.05], 13: [0.1, 0, 0], off: [0, 0.1, 0] }),
    dizzy: (t) => ({ 0: [s(t * 4) * 0.12, 0, c(t * 4) * 0.16], 1: [0.2, 0, c(t * 4) * 0.1], 2: [0.15 + s(t * 4) * 0.2, 0, c(t * 4) * 0.3], 3: [0.1, 0, 0.35], 4: [-0.1, 0, 0], 6: [0.1, 0, -0.35], 7: [-0.1, 0, 0], 9: [0, 0, 0.16], 10: [0.3, 0, 0], 12: [0, 0, -0.16], 13: [0.3, 0, 0], off: [0, -0.05, 0] }),
    preach: (t) => ({ 1: [-0.14 + s(t * 6) * 0.04, 0, 0], 2: [-0.25, s(t * 2) * 0.1, 0], 3: [-1.0, 0, 1.0], 4: [-0.7 + s(t * 9) * 0.2, 0, 0], 6: [-1.0, 0, -1.0], 7: [-0.7 - s(t * 9) * 0.2, 0, 0], 9: [0, 0, 0.14], 12: [0, 0, -0.14] }),
    lift: (t) => ({ 1: [-0.1, 0, 0], 2: [-0.3, 0, 0], 3: [0, 0, 2.7], 4: [-0.1, 0, 0.1], 6: [0, 0, -2.7], 7: [-0.1, 0, -0.1], 9: [0, 0, 0.22], 10: [0.15, 0, 0], 12: [0, 0, -0.22], 13: [0.15, 0, 0], off: [0, s(t * 30) * 0.006 - 0.03, 0] }),
    hug: () => ({ 1: [0.4, 0, 0], 2: [0.1, 0, 0], 3: [-1.1, 0, 0.4], 4: [-0.5, 0, -0.5], 6: [-1.1, 0, -0.4], 7: [-0.5, 0, 0.5], 9: [-0.7, 0, 0.2], 10: [1.0, 0, 0], 12: [-0.7, 0, -0.2], 13: [1.0, 0, 0], off: [0, -0.16, 0] }),
    cheer: (t) => ({ 1: [-0.1, 0, 0], 2: [-0.2, 0, 0], 3: [0, 0, 2.3 + s(t * 9) * 0.3], 4: [-0.3, 0, 0], 6: [0, 0, -2.3 - s(t * 9 + 1) * 0.3], 7: [-0.3, 0, 0], off: [0, Math.abs(s(t * 9)) * 0.05, 0] }),
  });
  const item = (bone, at, f) => () => { const b = new MB(); f(b); return { bone, at, meshes: b.finish() }; };
  C.items.giftHand = () => ({ bone: 8, at: M.trs(-0.26, 0.76, 0.17, 0, 0, 0, 0.75), meshes: Md.gift() });

  const model = (n, f) => { Md[n] = () => { const b = new MB(); f(b); return b.finish(); }; };
  // the letters he shouts: big chunky gold ones
  const L = { E: [[-1, -1, -1, 1], [-1, 1, 0.8, 1], [-1, 0, 0.6, 0], [-1, -1, 0.8, -1]], N: [[-1, -1, -1, 1], [-1, 1, 1, -1], [1, -1, 1, 1]], L: [[-1, 1, -1, -1], [-1, -1, 0.8, -1]], I: [[0, -1, 0, 1], [-0.6, 1, 0.6, 1], [-0.6, -1, 0.6, -1]], H: [[-1, -1, -1, 1], [1, -1, 1, 1], [-1, 0, 1, 0]] };
  for (const k in L) model('let' + k, (b) => { b.use('shiny', '#ffc828'); for (const [x0, y0, x1, y1] of L[k]) b.tube([[x0 * 0.2, y0 * 0.27, 0, 0.075], [x1 * 0.2, y1 * 0.27, 0, 0.075]], 10); });
  const arcT = (f, a0, a1, r = 0.075, n = 14) => Array.from({ length: n + 1 }, (_, i) => [...f(a0 + (a1 - a0) * i / n), 0, r]);
  model('letG', (b) => { b.use('shiny', '#ffc828'); b.tube(arcT((a) => [c(a) * 0.22, s(a) * 0.27], 0.8, TAU), 10); b.tube([[0.03, 0, 0, 0.075], [0.22, 0, 0, 0.075]], 10); });
  model('letS', (b) => { b.use('shiny', '#ffc828'); b.tube([...arcT((a) => [c(a) * 0.18, 0.14 + s(a) * 0.14], 0.5, PI * 1.5, 0.075, 10), ...arcT((a) => [c(a) * 0.18, -0.14 + s(a) * 0.14], PI / 2, -PI * 0.85, 0.075, 10)], 10); });
  model('ticket', (b) => b.at(M.trs(0, 0, 0, 0, 0, 0.12), () => { b.use('satin', '#f8d040'); b.cbox(0, -0.17, 0, 0.72, 0.34, 0.03); b.use('white', '#d03038'); for (const z of [-0.018, 0.018]) { b.cbox(0, -0.12, z, 0.52, 0.035, 0.006); b.cbox(0, 0.085, z, 0.52, 0.035, 0.006); for (let i = 0; i < 5; i++) b.at(M.trs(0, 0, z, 0, 0, i / 5 * TAU), () => b.ball(0, 0.04, 0, 0.022, 0.05, 0.006, 8, 5)); b.beam([0.29, -0.16, z], [0.29, 0.16, z], 0.012); } }));
  model('gift3', (b) => { for (const [x, y, z, q, k] of [[-0.24, 0, 0, 0.2, 0.85], [0.24, 0, 0.04, -0.3, 0.85], [0, 0.35, 0, 0.5, 0.8]]) b.at(M.trs(x, y - 0.25, z, q, 0, 0, k), () => { b.use('satin', '#e03040'); b.cbox(0, 0, 0, 0.46, 0.4, 0.46); b.use('satin', '#ffe08a'); b.cbox(0, -0.004, 0, 0.09, 0.41, 0.468); b.cbox(0, -0.004, 0, 0.468, 0.41, 0.09); for (const t of [-1, 1]) b.at(M.trs(t * 0.08, 0.46, 0, 0, 0, -t * 0.5), () => b.ball(0, 0, 0, 0.09, 0.055, 0.04, 12, 8)); }); });
  model('funnelCake', (b) => { b.use('white', '#fbf8f0'); b.cyl(0, -0.12, 0, 0.3, 0.03, 22); b.use('satin', '#d8963c'); for (let k = 0; k < 6; k++) b.tube(Array.from({ length: 21 }, (_, q) => { const a = q / 20 * TAU; return [c(a + k) * (0.25 - k * 0.02), -0.05 + k * 0.016 + s(a * 3 + k) * 0.025, s(a) * (0.12 + k * 0.022), 0.03]; }), 7); b.use('white', '#ffffff'); for (let k = 0; k < 26; k++) b.ball(c(k * 2.4) * (0.05 + k * 0.007), 0.06 - k * 0.002, s(k * 2.4) * (0.05 + k * 0.007), 0.024, 0.012, 0.024, 5, 4); });
  model('eastonite', (b) => { const r = E.rng(4); for (let i = 0; i < 9; i++) b.at(M.trs((r() - 0.5) * 0.12, -0.2 + i * 0.045, (r() - 0.5) * 0.12, r() * 3, (r() - 0.5) * 0.2), () => { b.use('shiny', i % 2 ? '#8ab89a' : '#c8e0cc'); b.cyl(0, 0, 0, 0.24 - Math.abs(i - 4) * 0.02, 0.036, 6); }); });
  model('stromatolite', (b) => { const cs = ['#a89c84', '#d8ccb0', '#8a8070', '#c8b894', '#9c8f78', '#e4dcc4']; for (let i = 0; i < 6; i++) { b.use('satin', cs[i]); const k = 1 - i * 0.145; b.ball(0, -0.18, 0, 0.36 * k, 0.4 * k, 0.3, 22, 14, { def: (d, q) => [q[0] * (1 + 0.06 * s(d[1] * 9 + i)), Math.max(-0.2, q[1]), d[2] > 0.18 ? 0.055 + i * 0.012 : q[2]] }); } });
  // Dad's pipe, hand-carved
  model('pipeUp', (b) => b.at(M.trs(0, 0, 0, 0, 0, -0.1, 3), () => { b.use('wood', '#9a5428'); b.tube([[0.13, -0.075, 0, 0.03], [0.135, -0.05, 0, 0.05], [0.14, 0.02, 0, 0.056], [0.14, 0.055, 0, 0.05], [0.14, 0.055, 0, 0.036], [0.14, 0.02, 0, 0.034]], 18, { cap1: false, tu: 1, tv: 2 }); b.use('satin', '#241812'); b.cyl(0.14, 0.02, 0, 0.034, 0.01, 14); b.use('wood', '#8a4a24'); b.tube([[0.12, -0.055, 0, 0.03], [0.04, -0.045, 0, 0.021], [-0.05, -0.005, 0, 0.016]], 12, { tu: 1, tv: 2 }); b.use('shiny', '#e8c868'); b.tube([[-0.048, -0.006, 0, 0.0185], [-0.066, 0.003, 0, 0.0185]], 12); b.use('shiny', '#1c1a20'); b.tube([[-0.066, 0.003, 0, 0.015], [-0.14, 0.032, 0, 0.012], [-0.17, 0.038, 0, 0.015]], 10); }));
}());
