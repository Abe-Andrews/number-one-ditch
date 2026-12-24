'use strict';
// Lafayette's people (and the Easton fair's): Nate before he gets his hat back, his friends, his
// professors, Doron, and the walking sacred numbers.
(function () {
  const { M, V, MB, Ch: C, Md } = E, { person, crit, bz, mix3 } = C, TAU = Math.PI * 2, s = Math.sin, c = Math.cos, RY = Math.PI / 2;
  // tapered sides and back, for short haircuts
  const short = (k) => { for (const q of [-1, 1]) { k(bz([q * 0.148, 0.075, 0.045], [q * 0.176, 0.045, 0.055], [q * 0.168, -0.012, 0.058], 8), 0.024); k(bz([q * 0.146, 0.07, -0.05], [q * 0.182, 0.02, -0.06], [q * 0.16, -0.06, -0.07], 8), 0.034); } for (let i = 0; i < 7; i++) { const x = -0.12 + i * 0.04; k(bz([x, 0.06, -0.14 + Math.abs(x) * 0.3], [x * 1.08, -0.03, -0.192 + Math.abs(x) * 0.4], [x * 0.95, -0.12, -0.155 + Math.abs(x) * 0.4], 8), 0.04); } };
  // a mop of loose waves: n locks from the crown out
  const mop = (k, n, len, r, up = 0.21, wob = 0.03, front = 0.1) => { for (let i = 0; i < n; i++) { const a = i / n * TAU + (i % 2) * 0.12, f = Math.max(0, c(a)); const y1 = len + (i % 3) * 0.018 + f * front; k(bz([s(a) * 0.03, up - 0.01, c(a) * 0.03 - 0.02], [s(a) * (0.16 + (i % 2) * wob), up + 0.02, c(a) * (0.16 + (i % 2) * wob) - 0.02], [s(a + 0.2) * 0.185, y1, c(a + 0.2) * 0.185 - 0.012], 8), r); } for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.3; k(bz([s(a) * 0.02, up, c(a) * 0.02 - 0.02], [s(a) * 0.09, up + 0.045, c(a) * 0.09 - 0.02], [s(a) * 0.14, up - 0.04, c(a) * 0.15 - 0.02], 8), r * 0.95); } };
  const swoop = (k, n = 6, lift = 0.23, q = 1) => { for (let i = 0; i < n; i++) { const x = -0.105 + i * 0.21 / (n - 1); k(bz([x - 0.05 * q, 0.15, 0.03], [x - 0.02 * q, lift, 0.15 - Math.abs(x) * 0.3], [x + 0.06 * q, 0.115 + (i % 2) * 0.012, 0.172 - Math.abs(x + 0.03) * 0.42], 8), 0.046); } };
  const crown = (k, r = 0.05, up = 0.2) => { for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; k(bz([s(a) * 0.04, up - 0.01, c(a) * 0.04 - 0.02], [s(a) * 0.115, up + 0.014, c(a) * 0.115 - 0.02], [s(a) * 0.16, up - 0.085, c(a) * 0.165 - 0.02], 8), r); } };
  const longHair = (k, col, len, n = 17, wav = 0.02, r = 0.052) => { const fall = (a, l, R0) => { const p = [], bn = []; for (let i = 0; i < 11; i++) { const t = i / 10, R = 0.05 + E.smooth(0, 0.28, t) * 0.1 + s(t * 2.4) * 0.02 + s(t * 15 + a * 3) * wav * t; p.push([s(a) * R, 0.17 - t * (l + 0.05), c(a) * R - 0.02]); bn.push([2, 15, E.clamp(1.25 - t * 1.1, 0, 1)]); } k(p, R0, bn, col); }; for (let i = 0; i < n; i++) fall(1.0 + i / (n - 1) * 4.28, len + (i % 3) * 0.02, r); };
  const tee = (o) => Object.assign({ sleeve: 0.5, shoes: { col: '#f0f0f0', sole: '#d8d8d4', laces: '#c8c8c4' } }, o);

  Object.assign(C.defs, {
    // Nate, hair and all: swept auburn waves
    nateBare: () => person({
      skin: '#f6c49e', face: { skin: '#f6c49e', eyes: '#7a4a26', brow: '#7a3418' }, nose: 1.15, build: { sh: 1, torso: 1 },
      shirt: { mat: 'plaid', tu: 2, tv: 3.1, atu: 1, buttons: '#e8e0cc' }, collar: { mat: 'plaid' }, tee: '#17171c', pants: { mat: 'denim' }, shoes: { col: '#8c4a22', boot: 0.2, laces: '#f0d8a0', sole: '#f0e8d4' },
      hair: { col: '#b04c20', thick: 1.09, top: 0.06, line: (d) => 0.52 - Math.abs(d[0]) * 0.55, nape: -0.58, locks: (k) => { short(k); swoop(k, 7, 0.245); crown(k, 0.056, 0.215); for (let i = 0; i < 4; i++) { const x = -0.09 + i * 0.05; k(bz([x - 0.08, 0.17, 0.0], [x - 0.02, 0.255, 0.08], [x + 0.08, 0.17, 0.13 - Math.abs(x) * 0.3], 8), 0.05); } } },
    }),
    // Ben: a tousled light brown mop, a pale blue sweatshirt, headphones around his neck
    ben: () => person({
      skin: '#f8d2ba', face: { skin: '#f8d2ba', eyes: '#5a8ab0', brow: '#80582f', blushA: 0.8 }, nose: 1.05, jaw: 0.85, build: { sh: 0.98, torso: 1.02, leg: 1.08 }, shirt: { mat: 'satin', col: '#9cb8cc' }, tee: '#f4f4ee', pants: { col: '#4a5468' }, shoes: { col: '#e8e8e8', sole: '#c8c8c4', laces: '#d0d0cc' },
      hair: { col: '#a0703e', thick: 1.14, top: 0.1, line: (d) => 0.4 - Math.abs(d[0]) * 0.4, nape: -0.55, locks: (k) => { short(k); mop(k, 13, 0.06, 0.056, 0.225, 0.045, 0.03); for (let i = 0; i < 5; i++) { const x = -0.11 + i * 0.055; k(bz([x + 0.05, 0.2, 0.08], [x + 0.04, 0.2, 0.19 - Math.abs(x) * 0.35], [x - 0.045, 0.075 + (i % 2) * 0.02, 0.182 - Math.abs(x) * 0.5], 8), 0.046); } } },
      extra: (b, q) => { q.one(1); const y = q.Y(1.345); b.use('satin', '#1c1c22'); b.tube(Array.from({ length: 15 }, (_, i) => { const a = Math.PI * 0.62 + i / 14 * Math.PI * 1.76; return [s(a) * 0.125, y - 0.01 + c(a) * -0.018, c(a) * 0.1, 0.017]; }), 8); for (const t of [-1, 1]) { b.at(M.trs(t * 0.088, y - 0.055, q.tz + 0.03, t * 0.35, 0.25), () => { b.use('satin', '#24242a'); b.ball(0, 0, 0, 0.055, 0.062, 0.03, 16, 10); b.use('shiny', '#3a3a42'); b.ball(0, 0, 0.018, 0.036, 0.04, 0.018, 14, 8); }); } },
    }),
    // Prof. Sunderlin: short brown hair, broad shoulders, a gray polo
    prof: () => person(tee({
      skin: '#eec09c', face: { skin: '#eec09c', eyes: '#5a7a8a', brow: '#5a3c26', browW: 12 }, nose: 1.2, jaw: 0.6, build: { sh: 1.14, torso: 1.12, leg: 1.12, arm: 1.12 }, shirt: { mat: 'satin', col: '#7a8088' }, collar: { col: '#8c929a' }, pants: { col: '#5a5448' }, shoes: { col: '#4a3424', sole: '#2c1c14', laces: '#8a6a4a' },
      hair: { col: '#6e4c30', thick: 1.07, top: 0.03, line: (d) => 0.6 - Math.abs(d[0]) * 0.75, nape: -0.4, locks: (k) => { for (let i = 0; i < 6; i++) { const x = -0.1 + i * 0.04; k(bz([x, 0.16, 0.05], [x, 0.215, 0.13 - Math.abs(x) * 0.3], [x + 0.015, 0.165, 0.158 - Math.abs(x) * 0.42], 8), 0.032); } } },
    })),
    // Prof. Carley: long, straight brown hair, a red cardigan over white
    carley: () => person({
      skin: '#f4d0b8', face: { skin: '#f4d0b8', eyes: '#5a4a30', brow: '#5a3820', fem: true, lash: '#2e1c14', lip: '#d0565c', browW: 7 }, nose: 0.75, jaw: 1.15, head: 0.98, build: { sh: 0.88, torso: 0.9, leg: 1.12, arm: 0.88, hand: 0.88 },
      shirt: { mat: 'satin', col: '#f6f2ec', tuck: true }, coat: { mat: 'satin', col: '#d83c40', gap: 0.075, hem: 0.8 }, necklace: '#e8c868', earring: '#f0d890', pants: { col: '#7a7a82' }, shoes: { col: '#3a3038', sole: '#241c22' },
      hair: { col: '#6a4226', thick: 1.1, top: 0.03, line: (d) => 0.55 - Math.abs(d[0]) * 0.7, nape: -0.7, locks: (k) => { longHair(k, null, 0.5, 17, 0.004); for (const q of [-1, 1]) { k(bz([q * 0.01, 0.2, 0.06], [q * 0.13, 0.19, 0.14], [q * 0.172, -0.02, 0.09], 8), 0.042); k(bz([q * 0.02, 0.2, 0.02], [q * 0.15, 0.2, 0.08], [q * 0.182, -0.08, 0.05], 8), 0.044); } } },
    }),
    // Jack Braun: honey-blond swoop, a blue polo, navy shorts
    jack: () => person(tee({
      skin: '#f4caa8', face: { skin: '#f4caa8', eyes: '#4a7a9a', brow: '#8a6434', browY: 3, mouthY: 199 }, nose: 0.95, jaw: 1, shorts: true, socks: '#f4f4f0', build: { sh: 1, torso: 0.98, leg: 1.12, arm: 1 }, shirt: { mat: 'satin', col: '#5c92d8', buttons: '#e8f0fa' }, collar: { col: '#79aae6' }, pants: { col: '#2a3460' },
      hair: { col: '#c09450', thick: 1.1, top: 0.07, line: (d) => 0.5 - Math.abs(d[0]) * 0.5, nape: -0.45, locks: (k) => { short(k); swoop(k, 7, 0.27, 1.4); crown(k, 0.054, 0.215); for (let i = 0; i < 4; i++) { const x = -0.08 + i * 0.05; k(bz([x - 0.09, 0.18, 0.02], [x - 0.02, 0.28, 0.1], [x + 0.09, 0.19, 0.15 - Math.abs(x) * 0.3], 8), 0.046); } } },
      extra: (b, q) => { q.one(5); b.use('shiny', '#d8dce4'); b.tube([[q.sx + 0.072, q.Y(0.845), 0.004, 0.05], [q.sx + 0.076, q.Y(0.825), 0.004, 0.05]], 14); },
    })),
    // Bismarck: black twists, a goatee, a huge grin, an aqua tee
    bismarck: () => person(tee({
      skin: '#7e4c32', face: { skin: '#7e4c32', eyes: '#3a2214', brow: '#1a100c', lip: '#6a2824', blushA: 0.25, browY: 1 }, nose: 1.2, jaw: 0.8, build: { sh: 1.04, torso: 1, leg: 1.12, arm: 1.04 }, shirt: { mat: 'satin', col: '#72c8d0' }, pants: { col: '#3a4258' },
      hair: { col: '#241a18', thick: 1.09, top: 0.05, line: (d) => 0.5 - Math.abs(d[0]) * 0.4, nape: -0.5, locks: (k) => { const n = 26; for (let i = 0; i < n; i++) { const a = i / n * TAU + 0.05, f = Math.max(0, c(a)), L = (f > 0.4 ? 0.06 : -0.07 - (i % 3) * 0.02) + (f > 0.4 ? (i % 2) * 0.03 : 0), tw = []; const p = bz([s(a) * 0.03, 0.205, c(a) * 0.03 - 0.02], [s(a) * 0.185, 0.235, c(a) * 0.185 - 0.02], [s(a) * (0.205 + (i % 2) * 0.02), L, c(a) * (0.195 + (i % 2) * 0.012) - 0.01], 9); for (const [j, q] of p.entries()) tw.push([q[0] + s(j * 2.2 + i) * 0.006, q[1], q[2] + c(j * 2.2 + i) * 0.006]); k(tw, 0.03); } } },
      extra: (b, q) => { q.one(2); q.hd(0, () => { b.use('hair', '#1c1210'); b.ball(0, -0.15, 0.118, 0.042, 0.032, 0.042, 14, 10); }); q.one(1); b.use('satin', '#e88a30'); b.ball(0.07, q.Y(1.19), q.tz + 0.012, 0.028, 0.024, 0.008, 12, 8); b.use('satin', '#3a8a40'); b.ball(0.07, q.Y(1.215), q.tz + 0.014, 0.008, 0.01, 0.006, 6, 5); },
    })),
    vendor: () => person(tee({
      skin: '#dca67c', face: { skin: '#dca67c', eyes: '#5a3a20', brow: '#2e1c12' }, nose: 1.15, jaw: 0.7, build: { sh: 1.02, torso: 1.08, belly: 1.14, leg: 1 }, shirt: { mat: 'satin', col: '#fafafa', buttons: '#d8d8d8' }, collar: { col: '#ffffff' }, pants: { col: '#5878b8' }, shoes: { col: '#303036', sole: '#e8e8e4' }, hat: 'ball', cap: { col: '#ffffff', patch: '#e87890' },
      hair: { col: '#3a2418', thick: 1.05, line: () => 0.45, nape: -0.42, locks: short }, extra: (b, q) => { q.one(1); b.use('satin', '#f088a0'); for (const t of [-1, 1]) b.at(M.trs(t * 0.035, q.Y(1.325), q.tz * 0.72, 0, 0, t * 0.2), () => b.ball(0, 0, 0, 0.034, 0.024, 0.014, 10, 7)); b.ball(0, q.Y(1.325), q.tz * 0.74, 0.013, 0.015, 0.014, 8, 6); },
    })),
    officer: () => person({
      skin: '#dca884', face: { skin: '#dca884', eyes: '#4a5a6a', brow: '#4a3424', browW: 12 }, nose: 1.25, jaw: 0.6, build: { sh: 1.14, torso: 1.12, leg: 1.12, arm: 1.1, belly: 1.06 }, sleeve: 0.5, shirt: { mat: 'satin', col: '#30457c', tuck: true, buttons: '#c8ccd8' }, belt: '#16161c', collar: { col: '#28396a' }, pants: { col: '#1e2644' }, shoes: { col: '#1c1c22', sole: '#0e0e12' }, hat: 'ball', cap: { col: '#1e2c52', patch: '#e8c060' },
      hair: { col: '#4a3626', thick: 1.05, line: () => 0.45, nape: -0.4, locks: short }, extra: (b, q) => { q.one(1); b.use('shiny', '#e8c050'); b.ball(0.075, q.Y(1.2), q.tz + 0.012, 0.022, 0.028, 0.008, 6, 5); b.use('satin', '#16161c'); b.cbox(-0.09, q.Y(1.17), q.tz + 0.02, 0.04, 0.07, 0.026); b.beam([-0.08, q.Y(1.24), q.tz + 0.02], [-0.08, q.Y(1.31), q.tz], 0.008); },
    }),
    // Gus, the groundskeeper
    gus: () => person({
      skin: '#e4b088', face: { skin: '#e4b088', eyes: '#5a7a5a', brow: '#c0c0c4', browW: 14, browY: -2 }, nose: 1.35, jaw: 0.6, build: { sh: 1.02, torso: 1.1, belly: 1.18, leg: 0.94 }, sleeve: 0.5, collar: { col: '#6a9a60' }, shirt: { mat: 'satin', col: '#4e8048', buttons: '#e0e4cc', tuck: true }, pants: { col: '#8a7450' }, shoes: { col: '#5a3e2a', boot: 0.22, sole: '#2c1c14', laces: '#d8c088' }, hat: 'ball', cap: { col: '#dcc48c' }, beard: '#d4d4d8', hair: { col: '#c4c4ca', thick: 1.06, line: () => 0.45, nape: -0.42, locks: short },
      extra: (b, q) => { q.one(1); b.use('satin', '#8a7450'); for (const t of [-1, 1]) b.tube([[t * 0.095, q.Y(0.94), q.tz + 0.03, 0.021, 0.008], [t * 0.1, q.Y(1.12), q.tz + 0.02, 0.021, 0.008], [t * 0.1, q.Y(1.27), q.tz - 0.03, 0.021, 0.008], [t * 0.095, q.Y(1.325), 0, 0.021, 0.008]], 8); },
    }),
    // Dr. Nataro: a shaved head, a salt-and-pepper beard, a shirt with outer space on it
    nataro: () => person({
      skin: '#eebc98', face: { skin: '#eebc98', eyes: '#4a6a80', brow: '#5a5452', browW: 11 }, nose: 1.2, jaw: 0.65, build: { sh: 1.06, torso: 1.1, belly: 1.1, leg: 1.04 }, shirt: { mat: 'cosmos', col: '#ffffff', tu: 2, tv: 3 }, collar: { mat: 'cosmos' }, tee: '#2a3048', pants: { col: '#3a3a44' }, shoes: { col: '#2a2a2e', sole: '#141418' }, beard: '#8c8782', hair: { col: '#8a8884', line: () => 9, nape: 9 },
    }),
    // Brooks: tall and thin, glasses, a light cap, an olive hoodie
    brooks: () => person({
      skin: '#f2cab0', face: { skin: '#f2cab0', eyes: '#5a4632', brow: '#3a2a20' }, nose: 1.05, jaw: 1, head: 0.98, build: { sh: 0.95, torso: 0.92, leg: 1.3, arm: 0.9 }, shirt: { mat: 'satin', col: '#66725a' }, pants: { col: '#26262c' }, shoes: { col: '#e8e8e8', sole: '#c8c8c4', laces: '#d0d0cc' }, hat: 'ball', cap: { col: '#dcdce0' }, glasses: { col: '#202024', square: true, rx: 0.055, ry: 0.048 }, hair: { col: '#3e2c20', thick: 1.05, line: () => 0.45, nape: -0.42, locks: short },
      extra: (b, q) => { q.one(1); b.use('satin', '#5a664e'); b.tube(Array.from({ length: 17 }, (_, i) => { const a = i / 16 * TAU; return [s(a) * 0.1, q.Y(1.325) - c(a) * 0.028, c(a) * 0.09 - 0.012, 0.036, 0.03]; }), 10); b.ball(0, q.Y(1.27), -0.12, 0.11, 0.09, 0.05, 14, 9); b.use('satin', '#d8d8d0'); for (const t of [-1, 1]) b.beam([t * 0.035, q.Y(1.3), q.tz - 0.012], [t * 0.04, q.Y(1.17), q.tz + 0.012], 0.009); b.use('satin', '#5a664e'); b.at(M.tr(0, q.Y(1.0), q.tz + 0.004), () => b.ball(0, 0, 0, 0.1, 0.055, 0.018, 14, 8)); },
    }),
    // Doron: army, all shoulders, a gray polo, an earring
    doron: () => person({
      skin: '#6a4230', face: { skin: '#6a4230', eyes: '#2a1810', brow: '#120c0a', lip: '#5a2420', blushA: 0.2, browW: 12 }, nose: 1.25, jaw: 0.45, build: { sh: 1.3, torso: 1.22, leg: 1.2, arm: 1.42, hand: 1.12, legw: 1.15 }, sleeve: 0.5, shirt: { mat: 'satin', col: '#7e8086', tuck: true }, belt: '#1c1c22', collar: { col: '#eeeeee' }, pants: { col: '#2c2e3c' }, shoes: { col: '#26262c', sole: '#e8e8e4' }, earring: '#eef0f6',
      hair: { col: '#1a1414', thick: 1.03, line: (d) => 0.56 - Math.abs(d[0]) * 0.5, nape: -0.32 },
    }),
  });

  // ================================================================ the walking sacred number
  // bones: 0 body, 1 the stem on top, 2 3 feet, 4 5 hands
  C.defs.six = crit([[-1, 0, 0.16, 0], [0, -0.33, 0.8, 0], [0, 0.17, 0.2, 0], [0, -0.17, 0.2, 0], [0, 0.5, 0.62, 0], [0, -0.5, 0.62, 0]], (b) => {
    const R = '#e8303c', R2 = '#ff6a5c', put = (pts, r, bones) => { b.use('shiny', R); b.tube(pts.map((p, i) => [...p, r[i]]), 20, { bones }); };
    const loop = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU + Math.PI; loop.push([c(a) * 0.33, 0.66 + s(a) * 0.33, 0]); }
    b.one(0); b.use('shiny', R); b.tube(loop.map((p) => [...p, 0.185]), 20, { cap0: false, cap1: false });
    const st = [[-0.33, 0.64], [-0.335, 0.86], [-0.3, 1.08], [-0.2, 1.3], [-0.04, 1.47], [0.13, 1.56], [0.25, 1.575]]; put(st.map((p) => [p[0], p[1], 0]), [0.186, 0.184, 0.178, 0.168, 0.155, 0.14, 0.115], st.map((_, i) => [0, 1, E.clamp(1 - i / 2.5, 0, 1)])); b.one(1); b.use('shiny', R); b.ball(0.25, 1.575, 0, 0.12, 0.116, 0.116, 16, 12);
    b.one(0); b.use('shiny', R2); for (const [x, y, w, h, q] of [[-0.4, 0.95, 0.03, 0.12, 0.1], [0.25, 0.92, 0.09, 0.028, -0.7]]) b.at(M.trs(x, y, 0.15, 0, 0, q), () => b.ball(0, 0, 0, w, h, 0.03, 10, 8));
    // big, furious eyes over the loop
    for (const t of [-1, 1]) { b.use('white', '#ffffff'); b.at(M.trs(t * 0.115, 0.985, 0.155, 0, -0.1, 0), () => { b.ball(0, 0, 0, 0.1, 0.125, 0.07, 18, 14); b.use('shiny', '#1a0c10'); b.ball(-t * 0.022, -0.015, 0.05, 0.042, 0.058, 0.03, 12, 10); b.use('white', '#ffffff'); b.ball(-t * 0.022 + 0.014, 0.012, 0.074, 0.013, 0.017, 0.008, 6, 5); }); b.use('satin', '#5a0810'); b.at(M.trs(t * 0.12, 1.115, 0.2, 0, 0, t * 0.42), () => b.ball(0, 0, 0, 0.115, 0.032, 0.035, 12, 8)); }
    // a grumpy mouth under the hole, with one snaggle tooth
    b.use('satin', '#5a0810'); b.tube(Array.from({ length: 9 }, (_, i) => { const a = (i / 8 - 0.5) * 1.9; return [s(a) * 0.12, 0.27 + c(a) * 0.055, 0.186 - Math.abs(s(a)) * 0.02, 0.016]; }), 7); b.use('white', '#fffbe8'); b.at(M.trs(0.05, 0.295, 0.196, 0, 0, 0.1), () => b.cbox(0, 0, 0, 0.045, 0.045, 0.02));
    for (const [i, t] of [[2, 1], [3, -1]]) { b.one(i); b.use('satin', '#3a2a34'); b.tube([[t * 0.17, 0.24, 0, 0.04], [t * 0.18, 0.08, 0, 0.036]], 9); b.use('shiny', '#f8f4ec'); b.ball(t * 0.19, 0.06, 0.06, 0.11, 0.075, 0.17, 16, 10, { def: (d, q) => [q[0], Math.max(q[1], -0.058), q[2]] }); b.use('satin', '#c8202c'); b.tube([[t * 0.19, 0, 0.06, 0.115, 0.172], [t * 0.19, 0.03, 0.06, 0.115, 0.172]], 18); }
    for (const [i, t] of [[4, 1], [5, -1]]) { b.one(i); b.use('satin', '#3a2a34'); b.tube([[t * 0.48, 0.64, 0, 0.034], [t * 0.62, 0.56, 0.03, 0.03], [t * 0.7, 0.62, 0.1, 0.03]], 8); b.use('shiny', '#fbfaf4'); b.ball(t * 0.715, 0.66, 0.12, 0.085, 0.085, 0.085, 14, 10); b.ball(t * 0.66, 0.7, 0.16, 0.034, 0.045, 0.034, 8, 6); }
  });

  // ================================================================ things to hold up
  const model = (n, f) => { Md[n] = () => { const b = new MB(); f(b); return b.finish(); }; };
  model('hatUp', (b) => { b.use('tweed', '#ffffff'); b.at(M.trs(0, 0, 0, 0, 0.12, 0, 1.7), () => { b.ball(0, 0, 0, 0.209, 0.096, 0.232, 34, 18, { tu: 5, tv: 2, def: (d, q) => { const f = Math.max(0, d[2]); return [q[0] * (1 - f * 0.1), q[1] * (d[1] < 0 ? 0.42 : 1) - f * f * 0.02, q[2]]; } }); b.use('matte', '#6a4e2c'); b.ball(0, 0.097, 0, 0.018, 0.009, 0.014, 8, 5); b.use('tweed', '#d8c8ac'); b.at(M.trs(0, -0.03, 0.152, 0, 0.3), () => b.ball(0, 0, 0, 0.158, 0.018, 0.128, 24, 10, { tu: 5, tv: 1, def: (d, q) => [q[0], q[1] - d[0] * d[0] * 0.02, Math.max(-0.02, q[2])] })); }); });
  model('hammerUp', (b) => b.at(M.trs(0, -0.2, 0, 0, 0, 0.35, 1.7), () => { b.use('wood', '#d89858'); b.tube([[0, -0.13, 0, 0.018], [0, 0, 0, 0.021], [0, 0.42, 0, 0.017]], 9, { tu: 1, tv: 2 }); b.use('satin', '#2a50a0'); b.tube([[0, -0.14, 0, 0.024], [0, 0.09, 0, 0.024]], 9); b.use('shiny', '#c8ccd6'); b.box(-0.032, 0.38, -0.04, 0.032, 0.455, 0.1); b.use('shiny', '#a4a8b4'); b.box(-0.038, 0.372, 0.09, 0.038, 0.463, 0.135); b.use('shiny', '#d8dce4'); b.tube([[0, 0.418, -0.03, 0.036, 0.034], [0, 0.41, -0.13, 0.034, 0.024], [0, 0.375, -0.23, 0.03, 0.006]], 8); }));
  // the Doosh De Luche: a waffle cone with a big caramel swirl
  model('doosh', (b) => { b.use('linen', '#d89a50'); b.tube([[0, -0.36, 0, 0.012], [0, 0, 0, 0.15], [0, 0.03, 0, 0.158], [0, 0.05, 0, 0.14]], 18, { tu: 6, tv: 6 }); b.use('satin', '#f4dcb4'); b.ball(0, 0.08, 0, 0.165, 0.09, 0.165, 20, 12); const p = []; for (let i = 0; i <= 46; i++) { const t = i / 46, a = t * TAU * 2.6; p.push([c(a) * 0.1 * (1 - t), 0.11 + t * 0.26, s(a) * 0.1 * (1 - t), 0.078 * (1 - t * 0.72)]); } b.use('satin', '#f0cc94'); b.tube(p, 12); b.use('shiny', '#a85c20'); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, h = 0.05 + (i % 3) * 0.03; b.tube([[c(a) * 0.1, 0.17, s(a) * 0.1, 0.024], [c(a) * 0.155, 0.1, s(a) * 0.155, 0.024], [c(a) * 0.168, 0.1 - h, s(a) * 0.168, 0.019]], 7); } b.use('shiny', '#a85c20'); b.ball(0, 0.37, 0, 0.05, 0.035, 0.05, 12, 8); });
  model('rockC', (b) => { const r = E.rng(3); b.use('stone', '#c4bcae'); b.ball(0, 0, 0, 0.24, 0.17, 0.2, 10, 7, { def: (d, q) => q.map((v) => v * (0.88 + Math.abs(s(d[0] * 5 + d[1] * 7 + d[2] * 3)) * 0.22)), tu: 2, tv: 1 }); b.use('white', '#fbf8ee'); b.cbox(0.05, 0.06, 0.17, 0.1, 0.07, 0.03); });
  C.items.phone = (d) => ({ bone: 8, at: M.trs(d.hand[1][0] * 0.6, d.hand[1][1] - 0.05, 0.06, 0, -1.2, 0, 0.72), meshes: Md.phoneItem() });
  C.items.hatBrown = (d) => { const b = new MB();  const m = Md.hatUp(); return { bone: 8, at: M.trs(d.hand[1][0], d.hand[1][1] - 0.02, 0.1, 0, 0.3, 0, 0.62), meshes: m }; };
  // giant glacial erratic: pink feldspar granite, big enough to block a road
  Md.erratic = () => { const b = new MB(); const h = (d) => { const n = E.noise(d[0] * 2.1 + 9, d[1] * 2.1 + d[2] * 1.7 + 4), m = E.noise(d[2] * 3.4 + 2, d[0] * 2.8 + d[1] * 3 + 7); return 0.86 + n * 0.24 + m * 0.1; }; b.use('granite', '#ffffff'); b.ball(0, 1.35, 0, 2.45, 1.95, 1.75, 44, 30, { def: (d, q) => { const k = h(d); return [q[0] * k, Math.max(-1.55, q[1] * k), q[2] * k]; }, tu: 5, tv: 3 }); return b.finish(); };
}());
