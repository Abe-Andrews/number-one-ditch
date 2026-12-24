'use strict';
// More things to build: Abe and Hannah's neighborhood in Chesapeake (from the family's photos and
// the 2-D map), and the bits that make a yard or a street anywhere.

(function () {
  const { M, V, MB, Md } = E, TAU = Math.PI * 2, { slab, car, pane, prop, leaves, limb } = Md;

  // walls, trim and windows for one mesh, in one set of colors. Everything faces +z; turn it with b.at
  const kit = Md.kit = (b, c = {}) => {
    const k = { b }, wall = c.wall || '#f4e8cc', tr = c.trim || '#fbfaf5', mat = c.mat || 'clap', CL = c.cl || 1.6;
    k.W = (pts, col) => { b.use(mat, col || wall); b.poly(pts, CL); };
    k.F = (x0, y0, x1, y1, z, col) => k.W([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], col);
    k.B = (x0, y0, x1, y1, z, col) => k.W([[x1, y0, z], [x0, y0, z], [x0, y1, z], [x1, y1, z]], col);
    k.L = (z0, y0, z1, y1, x, col) => k.W([[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]], col);
    k.R = (z0, y0, z1, y1, x, col) => k.W([[x, y0, z1], [x, y0, z0], [x, y1, z0], [x, y1, z1]], col);
    k.trim = (x0, y0, z0, x1, y1, z1, col) => { b.use('white', col || tr); b.box(x0, y0, z0, x1, y1, z1); };
    k.win = (x, y, w, h, z, o = {}) => b.at(M.trs(x, y, z, [0, Math.PI / 2, Math.PI, -Math.PI / 2][o.dir || 0]), () => {
      const f = 0.1, hw = w / 2; b.use('glass', '#ffffff'); b.pic([-hw, 0, 0.03], [hw, 0, 0.03], [hw, h, 0.03], [-hw, h, 0.03]);
      if (o.curtain) { b.use('white', '#eceae4'); for (const s of [-1, 1]) for (let i = 0; i < 2; i++) b.box(s * (hw - 0.04 - i * 0.08) - 0.035, 0, 0.032, s * (hw - 0.04 - i * 0.08) + 0.035, h, 0.05); }
      if (o.blind) { b.use('white', '#e4e6e6'); for (let i = 0; i < h / 0.075; i++) b.box(-hw, h - 0.035 - i * 0.075, 0.032, hw, h - i * 0.075, 0.04); }
      k.trim(-hw - f, h, 0, hw + f, h + f * 1.2, 0.1); k.trim(-hw - f * 1.4, -f, 0, hw + f * 1.4, 0, 0.14); k.trim(-hw - f, 0, 0, -hw, h, 0.09); k.trim(hw, 0, 0, hw + f, h, 0.09);
      const nx = o.nx == null ? 2 : o.nx, ny = o.ny == null ? 2 : o.ny, g = o.g == null ? 0.02 : o.g; if (o.pair) k.trim(-0.05, 0, 0.02, 0.05, h, 0.09);
      const n = nx * (o.pair ? 2 : 1); for (let i = 1; i < n; i++) k.trim(-hw + w * i / n - g, 0, 0.03, -hw + w * i / n + g, h, 0.055); for (let i = 1; i < ny; i++) k.trim(-hw, h * i / ny - g, 0.03, hw, h * i / ny + g, 0.06);
    });
    // a six-panel door
    k.door = (x, y, z, w = 1, h = 2.1, col = '#f6f4ee', o = {}) => b.at(M.trs(x, y, z, [0, Math.PI / 2, Math.PI, -Math.PI / 2][o.dir || 0]), () => { const hw = w / 2; k.trim(-hw - 0.11, 0, 0, -hw, h + 0.11, 0.1); k.trim(hw, 0, 0, hw + 0.11, h + 0.11, 0.1); k.trim(-hw, h, 0, hw, h + 0.11, 0.1); b.use('satin', col); b.box(-hw, 0, 0, hw, h, 0.05); const q = E.hex(col); for (const [a, c] of [[0.1, 0.36], [0.42, 0.74], [0.8, 0.94]]) for (const s of [-1, 1]) { b.col(V.mul(q, 0.84)); b.box(s * hw * 0.48 - w * 0.17, h * a, 0.05, s * hw * 0.48 + w * 0.17, h * c, 0.056); b.col(q); b.box(s * hw * 0.48 - w * 0.13, h * a + 0.05, 0.05, s * hw * 0.48 + w * 0.13, h * c - 0.05, 0.075); } b.use('shiny', o.knob || '#d8b050'); b.ball((o.left ? -1 : 1) * hw * 0.8, h * 0.45, 0.1, 0.045, 0.045, 0.045, 10, 7); });
    k.lantern = (x, y, z, dir = 0) => b.at(M.trs(x, y, z, [0, Math.PI / 2, Math.PI, -Math.PI / 2][dir]), () => { b.use('shiny', '#b8904a'); b.cbox(0, 0, 0.13, 0.18, 0.04, 0.18); b.cbox(0, 0.32, 0.13, 0.22, 0.05, 0.22); b.cbox(0, 0.37, 0.13, 0.08, 0.08, 0.08); b.cbox(0, 0.36, 0.05, 0.04, 0.05, 0.16); b.use('lamp', '#ffe0a0'); b.cbox(0, 0.04, 0.13, 0.12, 0.28, 0.12); });
    // a white garage door with a row of little arched lights across the top
    k.garage = (x, y, w, h, z) => { k.trim(x - w / 2 - 0.14, y, z, x - w / 2, y + h + 0.14, z + 0.09); k.trim(x + w / 2, y, z, x + w / 2 + 0.14, y + h + 0.14, z + 0.09); k.trim(x - w / 2, y + h, z, x + w / 2, y + h + 0.14, z + 0.09); b.use('white', '#f5f4f0'); b.box(x - w / 2, y, z - 0.04, x + w / 2, y + h, z + 0.01); const n = 4; for (let j = 0; j < 4; j++) { b.use('white', '#cfd0d0'); b.box(x - w / 2, y + h * j / 4 - 0.01, z, x + w / 2, y + h * j / 4 + 0.012, z + 0.014); for (let i = 0; i < n; i++) { const cx = x - w / 2 + w * (i + 0.5) / n, cw = w / n * 0.38, y0 = y + h * j / 4 + 0.1, y1 = y + h * (j + 1) / 4 - 0.09; if (j < 3) { b.use('white', '#dadad8'); b.box(cx - cw, y0, z, cx + cw, y1, z + 0.012); b.use('white', '#fbfaf6'); b.box(cx - cw + 0.05, y0 + 0.05, z, cx + cw - 0.05, y1 - 0.05, z + 0.03); } } } for (const s of [-1, 1]) { const cx = x + s * w / 4, R = w * 0.19, y0 = y + h * 0.78; b.use('glass', '#ffffff'); const P = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI; P.push([cx + Math.cos(a) * R, y0 + Math.sin(a) * R * 0.52, z + 0.02]); } b.poly(P); b.use('white', '#fbfaf6'); for (const a of [0.25, 0.5, 0.75]) b.beam([cx, y0, z + 0.03], [cx + Math.cos(a * Math.PI) * R, y0 + Math.sin(a * Math.PI) * R * 0.52, z + 0.03], 0.03); b.tube(P.map((p) => [...p, 0.028]), 5); } };
    // the big half-round window over a pair of tall ones
    k.arch = (x, y, w, h, z, o = {}) => { k.win(x, y, w, h, z, { pair: true, nx: 2, ny: 3, blind: o.blind }); const R = w / 2, y0 = y + h + 0.12, P = []; for (let i = 0; i <= 20; i++) { const a = i / 20 * Math.PI; P.push([x + Math.cos(a) * R, y0 + Math.sin(a) * R, z + 0.03]); } b.use('glass', '#ffffff'); b.poly(P); b.use('white', tr); for (const a of [0.2, 0.4, 0.6, 0.8]) b.beam([x, y0, z + 0.05], [x + Math.cos(a * Math.PI) * R, y0 + Math.sin(a * Math.PI) * R, z + 0.05], 0.035); b.tube(Array.from({ length: 11 }, (_, i) => { const a = i / 10 * Math.PI; return [x + Math.cos(a) * R * 0.45, y0 + Math.sin(a) * R * 0.45, z + 0.045, 0.02]; }), 5); b.tube(P.map((p) => [p[0] + (p[0] - x) * 0.05, p[1] + (p[1] - y0) * 0.05, z + 0.05, 0.07]), 6); };
    return k;
  };

  // ================================================================ Abe and Hannah's building
  // The street side (garage, big half-round window, tall gable over the neighbors' porch) faces +x and the
  // front door is around the side, on +z. The corner by the garage and the front walk is at 0, 0.
  const DARK = '#7c7a80', BROWN = '#d0a07c', TAN = '#dcbb88';
  Md.condo = (o = {}) => {
    const b = new MB(), k = kit(b, { wall: o.wall || '#f7ebcd' }), { W, F, B, L, R, trim, win } = k, roof = o.roof || DARK, T = o.tan || TAN;
    const S = (a, c, d, e, th = 0.16) => slab(b, a, c, d, e, th, 'roof', 0.42, roof, T);
    const D = 18, eave = 5, wB = -4.5, mid = -11.25, top = 8.35, sl = (top - eave) / 6.75, ry = (w) => eave + (6.75 - Math.abs(w - mid)) * sl;
    b.at(M.ry(Math.PI / 2), () => { // u: north along the street side; z: out toward the street
      b.use('brick', '#ffffff'); b.box(0.02, -0.6, -4.5, 6.2, 0.42, 0.04, 0.55); b.box(6.2, -0.6, -2, 9.8, 0.62, 0.2, 0.55); b.box(9.8, -0.6, -1.62, 15, 0.42, -1.56, 0.55); b.box(0.02, -0.6, -D + 0.02, 14.98, 0.3, wB, 0.55);
      // the main block
      F(0, 0, 15, eave, wB); B(0, 0, 15, eave, -D);
      W([[15, 0, wB], [15, 0, -D], [15, eave, -D], [15, top, mid], [15, eave, wB]]);
      S([-0.45, eave - 0.05, wB + 0.5], [15.45, eave - 0.05, wB + 0.5], [15.45, top + 0.14, mid], [-0.45, top + 0.14, mid]); S([15.45, eave - 0.05, -D - 0.5], [-0.45, eave - 0.05, -D - 0.5], [-0.45, top + 0.14, mid], [15.45, top + 0.14, mid]);
      for (const u of [2.6, 4.6]) { const z = -6.9, y = ry(z) + 0.16; b.at(M.trs(u, y, z, 0, Math.atan(sl)), () => { b.use('white', '#e8e6e0'); b.box(-0.52, 0, -0.72, 0.52, 0.12, 0.72); b.use('glass', '#ffffff'); b.pic([-0.44, 0.13, 0.64], [0.44, 0.13, 0.64], [0.44, 0.13, -0.64], [-0.44, 0.13, -0.64]); }); } // skylights
      // the garage
      F(0, 0, 6.2, 2.9, 0); L(wB, 0, 0, 2.9, 0); W([[0, 2.9, wB], [0, 2.9, 0], [0, 4.75, wB]]); k.garage(3.75, 0.03, 4.1, 2.35, 0.02);
      S([-0.4, 2.78, 0.5], [6.4, 2.78, 0.5], [6.4, 4.92, wB], [-0.4, 4.92, wB]); trim(-0.4, 2.62, 0.4, 6.4, 2.76, 0.54); k.lantern(0.95, 1.7, 0); k.lantern(6.1, 1.7, 0.2);
      // the gable with the big window
      const a0 = 6.2, a1 = 9.8, ac = 8, ae = 3.35, at = 5.15, az = 0.2; W([[a0, 0, az], [a1, 0, az], [a1, ae, az], [ac, at, az], [a0, ae, az]]); L(-5, 0, az, ae, a0); R(-2, 0, az, ae, a1);
      for (const s of [-1, 1]) { const x = ac + s * 2.15, y = ae - 0.34; S([x, y + 0.12, az + 0.45], [ac, at + 0.14, az + 0.45], [ac, at + 0.14, -6.4], [x, y + 0.12, -6.4]); b.use('white', T); b.beam([x, y + 0.02, az + 0.42], [ac, at + 0.04, az + 0.42], 0.09, 0.3); }
      k.arch(ac, 0.95, 2.1, 1.45, az, { blind: true });
      // the tall gable, over the neighbors' porch
      const t0 = 9.8, t1 = 15, tc = 12.4, te = 5.15, tt = 7.75; W([[t0, 2.7, 0], [t1, 2.7, 0], [t1, te, 0], [tc, tt, 0], [t0, te, 0]]); L(-5, 2.7, 0, te, t0); R(-5, 0, 0, te, t1);
      for (const s of [-1, 1]) { const x = tc + s * 3.05, y = te - 0.45; S([x, y + 0.12, 0.5], [tc, tt + 0.14, 0.5], [tc, tt + 0.14, -11], [x, y + 0.12, -11]); b.use('white', T); b.beam([x, y + 0.02, 0.47], [tc, tt + 0.04, 0.47], 0.1, 0.34); }
      win(tc + 0.1, 3.75, 2.2, 1.55, 0, { pair: true, nx: 2, ny: 2, blind: true }); b.use('white', T); b.box(tc - 0.42, 6.3, 0, tc + 0.42, 7.2, 0.1); for (let i = 0; i < 5; i++) { b.use('white', i % 2 ? '#b28d5c' : '#c49d6a'); b.at(M.trs(tc, 6.42 + i * 0.15, 0.1, 0, 0.5), () => b.box(-0.32, -0.05, -0.02, 0.32, 0.07, 0.03)); }
      F(t0, 0, t1, 2.75, -1.6); S([t0 - 0.25, 2.55, 0.85], [t1 + 0.3, 2.55, 0.85], [t1 + 0.3, 3.3, -0.05], [t0 - 0.25, 3.3, -0.05], 0.12); b.use('white', '#efe9da'); b.quad([t0, 2.55, 0.8], [t0, 2.6, -1.6], [t1, 2.6, -1.6], [t1, 2.55, 0.8]); trim(t0 - 0.2, 2.36, 0.62, t1 + 0.2, 2.56, 0.76);
      for (const x of [t0 + 0.12, t1 - 0.1]) trim(x - 0.09, 0, 0.58, x + 0.09, 2.4, 0.76); b.use('concrete', '#ffffff'); b.box(t0, -0.6, -1.6, t1, 0.12, 0.8, 0.4);
      k.door(11.1, 0.12, -1.6, 1, 2.1, '#5a6f8a'); k.lantern(11.95, 1.55, -1.6); win(13.5, 0.75, 1.9, 1.4, -1.6, { pair: true, nx: 2, ny: 2, blind: true });
      // the two little chairs with checked pillows
      for (const x of [12.75, 13.9]) b.at(M.trs(x, 0.12, -0.95), () => { b.use('satin', '#3a3a42'); b.box(-0.3, 0.32, -0.28, 0.3, 0.38, 0.28); b.box(-0.3, 0.38, -0.3, 0.3, 0.95, -0.24); for (const s of [-1, 1]) { b.box(s * 0.3 - 0.03, 0, -0.28, s * 0.3 + 0.03, 0.6, 0.28); } b.use('white', '#f4f0e6'); b.at(M.trs(0, 0.6, -0.14, 0, -0.25), () => b.ball(0, 0, 0, 0.22, 0.2, 0.08, 12, 8)); });
      // the short weathered railing by the garage
      b.use('oldwood', '#d8ccb8'); for (let i = 0; i < 8; i++) b.box(6.32 + i * 0.2, 0.02, 1.3, 6.45 + i * 0.2, 0.85, 1.35); b.box(6.25, 0.82, 1.24, 7.95, 0.9, 1.4); b.box(6.25, 0.25, 1.26, 7.95, 0.32, 1.3);
      // the back: the slider out to the patio, and a few windows
      for (const u of [1.5, 12.5]) win(u, 3.35, 1.6, 1.25, -D, { dir: 2, pair: true, nx: 1, ny: 2 });
      for (const u of [7.5, 13]) b.at(M.trs(u, 0.05, -D, Math.PI), () => { b.use('glass', '#ffffff'); b.pic([-1.2, 0.05, 0.03], [1.2, 0.05, 0.03], [1.2, 2.1, 0.03], [-1.2, 2.1, 0.03]); trim(-1.3, 0, 0, -1.2, 2.2, 0.1); trim(1.2, 0, 0, 1.3, 2.2, 0.1); trim(-1.3, 2.1, 0, 1.3, 2.22, 0.1); trim(-0.06, 0, 0.02, 0.06, 2.1, 0.09); trim(-1.2, 0, 0, 1.2, 0.09, 0.1); });
      win(3, 0.9, 1.6, 1.4, -D, { dir: 2, pair: true, nx: 1, ny: 2 }); win(7.5, 3.35, 2.2, 1.25, -D, { dir: 2, pair: true, nx: 2, ny: 2 });
      win(15, 0.9, 1.5, 1.4, -14, { dir: 1, pair: true, nx: 1 }); win(15, 3.3, 1.5, 1.3, -11.2, { dir: 1, pair: true, nx: 1 }); win(15, 0.9, 1.5, 1.4, -8, { dir: 1, pair: true, nx: 1 });
    });
    // Abe and Hannah's side: the big window, and the front door under its little roof
    const x0 = -D, x1 = wB, y = (x) => ry(x); W([[x0, 0, 0], [x1, 0, 0], [x1, eave, 0], [mid, top, 0], [x0, eave, 0]]); b.use('white', T); for (const s of [-1, 1]) b.beam([mid + s * 7.2, eave - 0.18, 0.4], [mid, top - 0.02, 0.4], 0.09, 0.3);
    win(-15, 0.75, 3, 2, 0, { pair: true, nx: 2, ny: 2, curtain: true }); win(-15, 3.55, 2.2, 1.35, 0, { pair: true, nx: 2, ny: 2 }); win(-7, 3.4, 1.5, 1.35, 0, { pair: true, nx: 1, ny: 2 }); win(-7, 0.95, 1.5, 1.3, 0, { pair: true, nx: 1, ny: 2, blind: true });
    b.use('white', T); b.box(mid - 0.45, 6.6, 0, mid + 0.45, 7.55, 0.1); for (let i = 0; i < 5; i++) { b.use('white', i % 2 ? '#b28d5c' : '#c49d6a'); b.at(M.trs(mid, 6.73 + i * 0.16, 0.1, 0, 0.5), () => b.box(-0.34, -0.05, -0.02, 0.34, 0.08, 0.03)); }
    const dx = -9.75; k.door(dx, 0.2, 0.02, 1.06, 2.15, '#f8f6f0'); k.lantern(dx + 0.92, 1.6, 0); W([[dx - 1.35, 2.75, 0.95], [dx + 1.35, 2.75, 0.95], [dx, 3.62, 0.95]]); for (const s of [-1, 1]) { S([dx + s * 1.6, 2.72, 1.15], [dx, 3.76, 1.15], [dx, 3.76, 0], [dx + s * 1.6, 2.72, 0], 0.1); trim(dx + s * 1.2 - 0.07, 0.2, 0.82, dx + s * 1.2 + 0.07, 2.72, 0.96); } trim(dx - 1.4, 2.58, 0.8, dx + 1.4, 2.75, 0.98);
    b.use('brick', '#ffffff'); b.box(dx - 1.4, -0.6, 0, dx + 1.4, 0.2, 1.15, 0.55); b.box(dx - 1.1, -0.6, 1.15, dx + 1.1, 0.08, 1.5, 0.55); b.use('hay', '#c8a878'); b.box(dx - 0.5, 0.2, 0.25, dx + 0.5, 0.225, 0.85, 0.8); // the doormat
    return b.finish();
  };
  // across the grass: the tan duplex, its big brown hip roof and two garage doors. Garages face +z.
  Md.tanDuplex = () => {
    const b = new MB(), k = kit(b, { wall: '#ecdcc0' }), { F, B, L, R, W, trim, win } = k, S = (a, c, d, e) => slab(b, a, c, d, e, 0.16, 'roof', 0.42, BROWN, '#f0ece2');
    const hip = (x0, z0, x1, z1, y, h, o = 0.5) => { x0 -= o; z0 -= o; x1 += o; z1 += o; const w = x1 - x0, d = z1 - z0, r = Math.min(w, d) / 2, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, A = w > d ? [x0 + r, y + h, cz] : [cx, y + h, z0 + r], C = w > d ? [x1 - r, y + h, cz] : [cx, y + h, z1 - r]; if (w > d) { S([x0, y, z1], [x1, y, z1], C, A); S([x1, y, z0], [x0, y, z0], A, C); S([x0, y, z0], [x0, y, z1], A, A); S([x1, y, z1], [x1, y, z0], C, C); } else { S([x0, y, z0], [x0, y, z1], C, A); S([x1, y, z1], [x1, y, z0], A, C); S([x0, y, z1], [x1, y, z1], C, C); S([x1, y, z0], [x0, y, z0], A, A); } };
    // the two-story end
    F(0, 0, 7, 5, -4); B(0, 0, 7, 5, -12); L(-12, 0, -4, 5, 0); R(-12, 0, -4, 5, 7); hip(0, -12, 7, -4, 5, 2.3); win(3.5, 3.3, 2, 1.35, -4, { pair: true, nx: 2, ny: 2 }); win(0, 3.3, 1.6, 1.3, -8, { dir: 3, pair: true, nx: 1 }); win(0, 0.9, 1.6, 1.3, -8, { dir: 3, pair: true, nx: 1 }); win(3.5, 3.3, 1.8, 1.3, -12, { dir: 2, pair: true, nx: 1 });
    // the low end, with the garages out front
    F(0, 0, 5.4, 2.9, -1.2); L(-4, 0, -1.2, 2.9, 0); F(5.4, 0, 15, 2.9, 0); B(7, 0, 15, 2.9, -9); R(-9, 0, 0, 2.9, 15); L(-1.2, 0, 0, 2.9, 5.4);
    hip(5.4, -9, 15, 0, 2.85, 2.7); S([-0.5, 2.8, -0.7], [5.4, 2.8, -0.7], [5.4, 4.3, -4], [-0.5, 4.3, -4]);
    k.garage(7.9, 0.03, 3.9, 2.35, 0.02); k.garage(12.4, 0.03, 3.9, 2.35, 0.02); k.lantern(10.15, 1.6, 0); k.door(3.3, 0.15, -1.18, 1, 2.1, '#8a5a3c'); win(1.35, 0.9, 1.3, 1.3, -1.2, { nx: 2 }); k.lantern(4.2, 1.55, -1.2);
    for (const z of [-2.5, -6]) win(15, 0.9, 1.5, 1.35, z, { dir: 1, pair: true, nx: 1 }); b.use('white', '#f0ece2'); b.cbox(5.3, 0, 0.1, 0.12, 2.85, 0.12); b.cbox(14.95, 0, 0.1, 0.12, 2.85, 0.12);
    b.use('brick', '#ffffff'); b.box(0.02, -0.6, -11.98, 6.98, 0.35, -1.16, 0.55); b.box(5.42, -0.6, -8.98, 5.75, 0.35, 0.04, 0.55); b.box(14.55, -0.6, -8.98, 14.98, 0.35, 0.04, 0.55); b.box(2.5, -0.6, -1.2, 4.1, 0.15, -0.2, 0.55);
    return b.finish();
  };

  // ================================================================ cars
  // o: { body, cab: [z, y] outlines, w, cw, col, wheels, wr, side windows, roof rack ... } nose toward -z
  const suv = (col, o = {}) => () => {
    const b = new MB(), dk = V.mul(E.hex(col), 0.45);
    car(b, [[2.05, 0.36], [2.12, 0.64], [2.08, 1.0], [1.0, 1.05], [-0.85, 1.02], [-1.95, 0.9], [-2.14, 0.66], [-2.1, 0.36]], [[2.02, 0.98], [1.72, 1.6], [0.6, 1.7], [-0.25, 1.63], [-1.12, 1.0]], 1.86, 1.76, col, { wheels: [[1.35, 0.81], [-1.32, 0.81]], wr: 0.38 });
    for (const s of [-1, 1]) { const X = s * 0.81, q = (z0, z1, z2, z3) => s > 0 ? pane(b, [X + 0.045, 1.07, z0], [X + 0.045, 1.07, z1], [X - 0.075, 1.53, z2], [X - 0.075, 1.53, z3]) : pane(b, [X - 0.045, 1.07, z1], [X - 0.045, 1.07, z0], [X + 0.075, 1.53, z3], [X + 0.075, 1.53, z2]); q(0.42, -0.86, -0.28, 0.4); q(1.7, 0.52, 0.5, 1.56); b.use('satin', dk); b.box(X + s * 0.08 - 0.03, 0.36, -1, X + s * 0.08 + 0.03, 0.48, 1); for (const z of [-1.32, 1.35]) b.at(M.trs(s * 0.9, 0.38, z, 0, 0, Math.PI / 2), () => b.cyl(0, -0.03, 0, 0.47, 0.06, 18)); b.use('shiny', col); b.cbox(s * 1.0, 1.02, -0.72, 0.2, 0.15, 0.1); if (o.rack !== false) { b.use('satin', '#8a8e96'); b.beam([s * 0.62, 1.74, 1.45], [s * 0.62, 1.7, -0.1], 0.045); } }
    pane(b, [0.66, 1.06, -1.05], [-0.66, 1.06, -1.05], [-0.6, 1.57, -0.36], [0.6, 1.57, -0.36]); pane(b, [-0.66, 1.08, 2.02], [0.66, 1.08, 2.02], [0.6, 1.53, 1.8], [-0.6, 1.53, 1.8]);
    b.use('grille', '#ffffff'); b.pic([0.5, 0.54, -2.16], [-0.5, 0.54, -2.16], [-0.48, 0.84, -2.1], [0.48, 0.84, -2.1]); b.use('shiny', '#fffbe8'); for (const s of [-1, 1]) b.ball(s * 0.66, 0.77, -2.02, 0.2, 0.09, 0.1, 10, 6); b.use('shiny', '#d02020'); for (const s of [-1, 1]) b.box(s * 0.78 - 0.09, 0.8, 2.03, s * 0.78 + 0.09, 1.2, 2.11); b.use('white', '#e8e4d8'); b.box(-0.2, 0.62, 2.1, 0.2, 0.76, 2.14);
    return b.finish();
  };
  Md.suvPaint = (c) => suv(c, { rack: false }); Md.suvBlack = suv('#1b1c22'); Md.suvBlue = suv('#5b7f98'); Md.suvRed = suv('#b03030'); Md.suvGray = suv('#7c828c'); Md.suvWhite = suv('#e8e8e6', { rack: false });
  Md.jeep = () => { // the silver Jeep: square shoulders, seven slots, roof rails
    const b = new MB(), C = '#c4c8ce', K = '#5c6068';
    car(b, [[2.0, 0.42], [2.1, 0.62], [2.08, 1.08], [0.9, 1.1], [-0.95, 1.08], [-1.98, 1.0], [-2.12, 0.72], [-2.08, 0.42]], [[2.0, 1.06], [1.86, 1.72], [0.6, 1.8], [-0.4, 1.76], [-1.05, 1.06]], 1.84, 1.76, C, { wheels: [[1.32, 0.8], [-1.34, 0.8]], wr: 0.42 });
    b.use('satin', K); for (const s of [-1, 1]) { b.box(s * 0.915 - 0.03, 0.42, -2.0, s * 0.915 + 0.03, 0.62, 2.02); for (const z of [-1.34, 1.32]) b.at(M.trs(s * 0.9, 0.44, z, 0, 0, Math.PI / 2), () => b.cyl(0, -0.03, 0, 0.53, 0.06, 18)); } b.box(-0.9, 0.42, 2.06, 0.9, 0.66, 2.2); b.box(-0.9, 0.42, -2.22, 0.9, 0.62, -2.08);
    for (const s of [-1, 1]) { const X = s * 0.81, q = (z0, z1, z2, z3) => s > 0 ? pane(b, [X + 0.045, 1.13, z0], [X + 0.045, 1.13, z1], [X - 0.075, 1.63, z2], [X - 0.075, 1.63, z3]) : pane(b, [X - 0.045, 1.13, z1], [X - 0.045, 1.13, z0], [X + 0.075, 1.63, z3], [X + 0.075, 1.63, z2]); q(0.32, -0.8, -0.38, 0.3); q(1.1, 0.42, 0.4, 1.08); q(1.82, 1.2, 1.18, 1.74); b.use('satin', '#3c4048'); b.beam([s * 0.64, 1.86, 1.6], [s * 0.64, 1.86, -0.2], 0.05); for (const z of [1.5, 0.7, -0.1]) b.cbox(s * 0.64, 1.74, z, 0.05, 0.12, 0.08); b.use('shiny', C); b.cbox(s * 1.0, 1.1, -0.72, 0.2, 0.17, 0.1); b.use('shiny', '#d02020'); b.box(s * 0.8 - 0.08, 0.86, 2.04, s * 0.8 + 0.08, 1.3, 2.11); b.use('shiny', '#fffbe8'); b.ball(s * 0.68, 0.86, -2.06, 0.16, 0.13, 0.08, 12, 8); }
    pane(b, [0.68, 1.14, -1.0], [-0.68, 1.14, -1.0], [-0.62, 1.66, -0.5], [0.62, 1.66, -0.5]); pane(b, [-0.66, 1.16, 2.0], [0.66, 1.16, 2.0], [0.62, 1.62, 1.9], [-0.62, 1.62, 1.9]);
    b.use('satin', '#22242a'); for (let i = 0; i < 7; i++) b.box(-0.42 + i * 0.13, 0.72, -2.13, -0.36 + i * 0.13, 1.0, -2.06); b.use('white', '#e8e4d8'); b.box(-0.2, 0.74, 2.08, 0.2, 0.88, 2.13);
    return b.finish();
  };
  Md.bus = () => { // the school bus; nose toward -z
    const b = new MB(), Y = '#f8b81c', K = '#1c1c20'; b.use('shiny', Y); b.box(-1.15, 0.55, -2.6, 1.15, 2.75, 4.4); b.box(-1, 0.55, -4, 1, 1.5, -2.6); b.at(M.tr(0, 2.72, 0.9), () => b.ball(0, 0, 0, 1.12, 0.24, 3.5, 16, 8)); b.use('satin', K); for (const y of [0.95, 1.28]) { b.box(-1.17, y, -2.6, 1.17, y + 0.06, 4.42); } b.box(-1.2, 0.45, 4.4, 1.2, 0.72, 4.55); b.box(-1.1, 0.45, -4.18, 1.1, 0.72, -4);
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const z = -1.9 + i * 0.86, x = s * 1.165; if (s > 0) pane(b, [x, 1.6, z + 0.72], [x, 1.6, z], [x, 2.35, z], [x, 2.35, z + 0.72]); else pane(b, [x, 1.6, z], [x, 1.6, z + 0.72], [x, 2.35, z + 0.72], [x, 2.35, z]); }
    pane(b, [1, 1.6, -2.62], [-1, 1.6, -2.62], [-1, 2.45, -2.62], [1, 2.45, -2.62]); pane(b, [-0.9, 1.5, 4.43], [0.9, 1.5, 4.43], [0.9, 2.3, 4.43], [-0.9, 2.3, 4.43]); b.use('grille', '#ffffff'); b.pic([0.6, 0.75, -4.02], [-0.6, 0.75, -4.02], [-0.6, 1.3, -4.02], [0.6, 1.3, -4.02]); b.use('shiny', '#fffbe8'); for (const s of [-1, 1]) b.ball(s * 0.8, 1, -4, 0.14, 0.14, 0.07, 10, 8); b.use('shiny', '#e02020'); for (const s of [-1, 1]) for (const z of [-2.66, 4.44]) b.ball(s * 0.85, 2.62, z, 0.11, 0.11, 0.06, 10, 8);
    for (const z of [-3.1, 2.6]) for (const s of [-1, 1]) b.at(M.trs(s * 0.95, 0.48, z, 0, 0, Math.PI / 2), () => { b.use('white', K); b.cyl(0, -0.15, 0, 0.48, 0.3, 18); b.use('shiny', '#c8ccd0'); b.cyl(0, s > 0 ? -0.17 : -0.11, 0, 0.25, 0.28, 12); });
    b.use('shiny', '#d02020'); b.at(M.trs(-1.2, 1.35, -1.9, 0, 0, 0), () => b.cyl(0, 0, 0, 0.02, 0.02, 8)); return b.finish();
  };

  // ================================================================ the yard and the street
  const LEAF = ['#1f4a22', '#3c7a34', '#7cb450'];
  Object.assign(Md, {
    boxwood: prop((b) => leaves(b, [[0, 0.42, 0, 0.5]], 'leaf', LEAF, 230, 0.17, E.rng(5))),
    boxwoodBig: prop((b) => leaves(b, [[0, 0.7, 0, 1.05], [0.75, 0.55, 0.3, 0.8], [-0.7, 0.6, -0.2, 0.85], [0, 0.5, -0.8, 0.75], [0.1, 1.15, 0.1, 0.8]], 'leaf', ['#1b4426', '#34703a', '#6ea458'], 60, 0.32, E.rng(6))),
    azalea: prop((b) => { const r = E.rng(7); leaves(b, [[0, 0.4, 0, 0.5]], 'leaf', LEAF, 150, 0.17, r); leaves(b, [[0, 0.42, 0, 0.55]], 'blossom', ['#d03080', '#f05aa0', '#ffb0d4'], 90, 0.16, r); }),
    arborvitae: prop((b) => { const r = E.rng(8), q = []; for (let i = 0; i < 8; i++) { const t = i / 7; q.push([0, 0.35 + t * 2.7, 0, (0.52 - t * 0.36) * (1 - Math.exp(-(i + 0.6) * 1.4))]); } leaves(b, q, 'leaf', ['#1c4a2a', '#347242', '#74ac60'], 210, 0.18, r); b.use('bark', '#a8957f'); b.cyl(0, -0.2, 0, 0.09, 0.5, 6); }),
    hedge: prop((b) => { const r = E.rng(9); b.use('hedge', '#5c9048'); b.box(-0.68, -0.3, -0.62, 0.68, 1.95, 0.62, 0.5); leaves(b, [[-0.35, 1.7, 0, 0.6], [0.35, 1.7, 0, 0.6], [-0.4, 1, 0.25, 0.65], [0.4, 1, 0.25, 0.65], [-0.4, 1, -0.25, 0.65], [0.4, 1, -0.25, 0.65], [0.4, 0.4, 0, 0.7], [-0.4, 0.4, 0, 0.7]], 'leaf', LEAF, 66, 0.24, r); }),
    // a tall loblolly pine: all trunk, with a crown way up
    loblolly: (seed, H = 12) => { const b = new MB(), r = E.rng(seed); b.use('bark', '#c09a80'); b.tube([[0, -0.4, 0, 0.42], [0.05, 0.4, 0, 0.3], [0.12, H * 0.5, 0.06, 0.23], [0, H * 0.94, 0, 0.09]], 9, { tu: 2, tv: 0.45, cap0: false }); const q = []; for (let i = 0; i < 8; i++) { const a = i * 2.4 + r(), d = i < 6 ? 0.8 + r() * 0.9 : 0.2, y = H * (0.62 + i * 0.048), R = 1.35 - i * 0.06; q.push([Math.cos(a) * d, y, Math.sin(a) * d, R]); b.use('bark', '#b08a70'); limb(b, [0.05, y - 0.9, 0], [Math.cos(a) * d, y, Math.sin(a) * d], 0.09, 0.03, 0.3, r); } leaves(b, q, 'needles', ['#24502c', '#467c3e', '#94b860'], 16, 0.72, r); return b.finish(); },
    postLamp: prop((b) => { b.use('satin', '#20222a'); b.tube([[0, 0, 0, 0.13], [0, 0.35, 0, 0.09], [0, 0.4, 0, 0.055], [0, 2.4, 0, 0.045], [0, 2.46, 0, 0.13]], 10); b.cbox(0, 2.46, 0, 0.3, 0.04, 0.3); b.use('lamp', '#fff0c8'); b.tube([[0, 2.5, 0, 0.1], [0, 2.84, 0, 0.15]], 8); b.use('satin', '#20222a'); b.tube([[0, 2.84, 0, 0.21], [0, 3.02, 0, 0.05]], 8); b.ball(0, 3.06, 0, 0.045, 0.06, 0.045, 8, 6); }),
    streetLight: prop((b) => { b.use('concrete', '#e4ded0'); b.tube([[0, 0, 0, 0.16], [0, 6.4, 0, 0.09]], 10, { tu: 1, tv: 0.5 }); b.use('satin', '#9a9ea6'); b.tube([[0, 6.2, 0, 0.05], [-0.5, 6.75, 0, 0.045], [-1.4, 6.9, 0, 0.04]], 8); b.box(-2, 6.82, -0.16, -1.3, 6.96, 0.16); b.use('lamp', '#fff4d8'); b.box(-1.92, 6.79, -0.12, -1.4, 6.83, 0.12); }),
    trashPen: prop((b) => { b.use('whitewood', '#efe4cc'); for (const [x0, z0, x1, z1] of [[-0.9, -0.8, 0.9, -0.74], [-0.9, -0.8, -0.84, 0.8], [0.84, -0.8, 0.9, 0.8]]) b.box(x0, 0, z0, x1, 1.3, z1, 0.6); for (const x of [-0.42, 0.42]) { b.use('satin', x < 0 ? '#2f6a48' : '#2c5a94'); b.tube([[x, 0.06, 0, 0.27], [x, 1.02, 0, 0.33]], 4, { twist: 0 }); b.box(x - 0.3, 0.06, -0.3, x + 0.3, 1.0, 0.3); b.col(x < 0 ? '#245438' : '#234a7a'); b.box(x - 0.34, 1.0, -0.36, x + 0.34, 1.08, 0.36); } }),
    privacyFence: prop((b) => { b.use('wood', '#d8b48c'); for (let i = 0; i < 40; i++) b.box(-3 + i * 0.15, -0.1, -0.03, -2.87 + i * 0.15, 1.85, 0.03, 0.8); b.use('wood', '#b8946c'); for (const x of [-3, -1, 1, 3]) b.cbox(x, -0.2, 0, 0.14, 2.15, 0.14); b.box(-3.05, 1.85, -0.09, 3.05, 1.92, 0.09); }),
    traeger: prop((b) => { b.use('satin', '#2a2624'); for (const [x, z] of [[-0.5, -0.24], [0.5, -0.24], [-0.5, 0.24], [0.5, 0.24]]) b.cbox(x, 0, z, 0.07, 0.62, 0.07); b.box(-0.55, 0.2, -0.26, 0.55, 0.25, 0.26); b.use('shiny', '#5a3a26'); b.at(M.trs(0, 0.88, 0, 0, 0, Math.PI / 2), () => b.cyl(0, -0.62, 0, 0.32, 1.24, 20)); b.use('shiny', '#3a2a20'); b.cbox(0.82, 0.55, 0, 0.42, 0.62, 0.5); b.cyl(0.55, 1.1, -0.14, 0.06, 0.6, 10); b.cyl(0.55, 1.7, -0.14, 0.09, 0.05, 10); b.use('shiny', '#d0d4d8'); b.beam([-0.4, 0.98, 0.34], [0.4, 0.98, 0.34], 0.035); b.use('wood', '#d8a868'); b.box(-0.6, 0.72, 0.34, 0.6, 0.76, 0.6); b.use('shiny', '#f07a28'); b.cbox(0.82, 0.92, 0.26, 0.24, 0.1, 0.02); }),
    lawnChair: prop((b) => { b.use('satin', '#f8f8f4'); b.box(-0.27, 0.38, -0.25, 0.27, 0.43, 0.27); for (let i = 0; i < 5; i++) b.beam([-0.21 + i * 0.105, 0.42, -0.24], [-0.21 + i * 0.105, 0.92, -0.36], 0.075, 0.025); b.beam([-0.25, 0.94, -0.365], [0.25, 0.94, -0.365], 0.09, 0.04); for (const s of [-1, 1]) { b.beam([s * 0.27, 0.62, -0.28], [s * 0.29, 0.6, 0.27], 0.075, 0.035); b.beam([s * 0.29, 0, 0.29], [s * 0.27, 0.6, 0.24], 0.05); b.beam([s * 0.29, 0, -0.33], [s * 0.26, 0.62, -0.26], 0.05); } }),
    acUnit: prop((b) => { b.use('concrete', '#ffffff'); b.cbox(0, 0, 0, 1, 0.08, 1); b.use('satin', '#d8d6cc'); b.cbox(0, 0.08, 0, 0.82, 0.8, 0.82); b.col('#a8a69c'); for (let i = 0; i < 7; i++) b.cbox(0, 0.17 + i * 0.095, 0, 0.84, 0.03, 0.84); b.use('satin', '#3a3c40'); b.cyl(0, 0.88, 0, 0.32, 0.02, 18); b.use('satin', '#8a8c90'); for (let i = 0; i < 4; i++) b.at(M.trs(0, 0.905, 0, i * Math.PI / 4), () => b.box(-0.32, 0, -0.012, 0.32, 0.012, 0.012)); }),
    gardenGate: prop((b) => { b.use('satin', '#2c3a34'); for (const s of [-1, 1]) { b.cbox(s * 0.7, 0, 0, 0.09, 1.9, 0.09); b.ball(s * 0.7, 1.95, 0, 0.07, 0.07, 0.07, 8, 6); } for (let i = 0; i < 9; i++) { const x = -0.58 + i * 0.145; b.cyl(x, 0.12, 0, 0.018, 1.2 + Math.sin(i / 8 * Math.PI) * 0.4, 6); } for (const y of [0.2, 0.75, 1.25]) b.box(-0.68, y, -0.02, 0.68, y + 0.05, 0.02); }),
    stoneBench: prop((b) => { b.use('stone', '#e0e4d4'); b.box(-0.75, 0.42, -0.24, 0.75, 0.56, 0.24, 0.6); for (const s of [-1, 1]) b.cbox(s * 0.5, 0, 0, 0.2, 0.44, 0.38, 0.6); b.use('hedge', '#7ca05c'); b.ball(-0.3, 0.55, 0.05, 0.3, 0.035, 0.16, 10, 5); b.ball(0.48, 0.55, -0.08, 0.2, 0.03, 0.12, 10, 5); }),
    birdbath: prop((b) => { b.use('concrete', '#e8e4d8'); b.tube([[0, 0, 0, 0.3], [0, 0.08, 0, 0.28], [0, 0.14, 0, 0.12], [0, 0.7, 0, 0.1], [0, 0.78, 0, 0.2], [0, 0.92, 0, 0.5], [0, 0.98, 0, 0.5]], 20, { tu: 2, tv: 1, cap1: false }); b.tube([[0, 0.98, 0, 0.46], [0, 0.86, 0, 0.3], [0, 0.86, 0, 0.01]], 20, { cap0: false }); b.use('shiny', '#8ad0f0'); b.cyl(0, 0.9, 0, 0.43, 0.03, 20); }),
    gnome: prop((b) => { b.use('satin', '#3c6ab0'); b.tube([[0, 0, 0, 0.17], [0, 0.3, 0, 0.12]], 14); b.use('satin', '#f0c0a0'); b.ball(0, 0.36, 0.02, 0.1, 0.1, 0.1, 12, 9); b.ball(0, 0.36, 0.13, 0.035, 0.03, 0.035, 8, 6); b.use('satin', '#ffffff'); b.ball(0, 0.27, 0.08, 0.1, 0.13, 0.07, 12, 9); b.use('satin', '#d02c34'); b.tube([[0, 0.4, 0, 0.13], [0, 0.55, -0.01, 0.08], [0.03, 0.72, -0.04, 0.01]], 12); b.use('shiny', '#16101c'); for (const s of [-1, 1]) b.ball(s * 0.04, 0.39, 0.105, 0.012, 0.016, 0.01, 6, 5); }),
    golfPin: prop((b) => { b.use('satin', '#f4f4f0'); b.cyl(0, 0, 0, 0.03, 2.7, 8); b.use('satin', '#1c2a1c'); b.cyl(0, 0.005, 0, 0.11, 0.015, 16); }),
    golfFlag: prop((b) => { b.use('usflag', '#e83838'); }),
    ringStop: prop((b) => { b.use('satin', '#ff3838'); b.tube(Array.from({ length: 33 }, (_, i) => { const a = i / 32 * TAU; return [Math.cos(a), 0.05, Math.sin(a), 0.06, 0.03]; }), 6, { cap0: false, cap1: false }); }),
  });
  // a raised curb along a path of [x, z] points; gaps: (x, z) => true where a driveway crosses
  Md.curb = (b, pts, off, gap, y = 0) => { const L = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], c = pts[Math.min(pts.length - 1, i + 1)], d = V.norm([c[0] - a[0], 0, c[1] - a[1]]); return [p[0] - d[2] * off, p[1] + d[0] * off, -d[2] * Math.sign(off), d[0] * Math.sign(off)]; }); b.use('concrete', '#f4efe4'); for (let i = 0; i < L.length - 1; i++) { const p = L[i], q = L[i + 1]; if (gap((p[0] + q[0]) / 2, (p[1] + q[1]) / 2)) continue; const P = (v, o, h) => [v[0] + v[2] * o, y + h, v[1] + v[3] * o], pr = [[0, 0], [0.12, 0.1], [0.36, 0.13], [0.42, -0.1]]; for (let k = 0; k < 3; k++) { const [o0, h0] = pr[k], [o1, h1] = pr[k + 1]; const A = P(p, o0, h0), B = P(q, o0, h0), C = P(q, o1, h1), D = P(p, o1, h1); if (off > 0) b.quad(A, B, C, D, 0.5); else b.quad(B, A, D, C, 0.5); } } };
}());
