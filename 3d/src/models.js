'use strict';
// Everything that gets built: the house, the garage, the pool, the garden, trees, trucks and
// props. Laid out from the 2-D map, the survey and the family's photos.

(function () {
  const { M, V, MB } = E, TAU = Math.PI * 2;
  const Md = E.Md = {};

  // a leaf card: a flat picture whose light comes from the shape of the whole clump, not the card
  const card = Md.card = (b, c, r, n, up, w = r, h = r) => {
    const s = V.norm(V.cross(Math.abs(up[1]) > 0.95 && Math.abs(up[0]) < 0.3 ? [n[2], 0, -n[0] + 1e-3] : [0, 1, 0], up)), a = V.mul(s, w), u = V.mul(up, h);
    const P = [V.sub(V.sub(c, a), u), V.sub(V.add(c, a), u), V.add(V.add(c, a), u), V.add(V.sub(c, a), u)];
    const i = b.v(...P[0], ...n, 0, 0); b.v(...P[1], ...n, 1, 0); b.v(...P[2], ...n, 1, 1); b.v(...P[3], ...n, 0, 1);
    b.tri(i, i + 1, i + 2); b.tri(i, i + 2, i + 3);
  };
  // ...and one that faces a given way, turned at random (for foliage)
  const leafCardAt = (b, c, r, n, face, turn) => {
    const x = V.norm(V.cross(Math.abs(face[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], face)), y = V.cross(face, x), cs = Math.cos(turn) * r, sn = Math.sin(turn) * r, a = V.add(V.mul(x, cs), V.mul(y, sn)), u = V.add(V.mul(x, -sn), V.mul(y, cs));
    const i = b.v(...V.sub(V.sub(c, a), u), ...n, 0, 0); b.v(...V.sub(V.add(c, a), u), ...n, 1, 0); b.v(...V.add(V.add(c, a), u), ...n, 1, 1); b.v(...V.add(V.sub(c, a), u), ...n, 0, 1);
    b.tri(i, i + 1, i + 2); b.tri(i, i + 2, i + 3);
  };
  const rdir = (r) => { const z = r() * 2 - 1, a = r() * TAU, q = Math.sqrt(1 - z * z); return [Math.cos(a) * q, z, Math.sin(a) * q]; };

  // ================================================================ trees
  // blobs: [x, y, z, radius]; cols: [shade, middle, sunlit]
  function leaves(b, blobs, mat, cols, dens, size, r) {
    const C = cols.map((c) => E.hex(c)), lo = Math.min(...blobs.map((q) => q[1] - q[3])), hi = Math.max(...blobs.map((q) => q[1] + q[3]));
    b.use(mat); b.a = 0.8;
    for (const [x, y, z, R] of blobs) {
      const n = Math.round(R * R * dens), tint = 0.86 + r() * 0.28;
      for (let i = 0; i < n; i++) {
        const d = rdir(r), k = 0.72 + r() * 0.3, c = [x + d[0] * R * k, y + d[1] * R * k * 0.86, z + d[2] * R * k];
        if (blobs.some((q) => q[3] !== R && Math.hypot(c[0] - q[0], (c[1] - q[1]) / 0.86, c[2] - q[2]) < q[3] * 0.62)) continue; // buried in the next clump
        const h = (c[1] - lo) / (hi - lo), t = E.clamp(h * 0.75 + d[1] * 0.3 + (r() - 0.5) * 0.3, 0, 1), q = t < 0.5 ? V.lerp(C[0], C[1], t * 2) : V.lerp(C[1], C[2], t * 2 - 1);
        b.col(V.mul(q, tint));
        const N = V.norm([d[0], d[1] + 0.35, d[2]]), face = V.norm(V.add(V.mul(rdir(r), 0.75), d));
        leafCardAt(b, c, size * (0.75 + r() * 0.5), N, face, r() * TAU);
      }
    }
    b.a = 0;
  }
  function limb(b, a, c, r0, r1, bend, r) {
    const p = []; const s = [(r() - 0.5) * bend, (r() - 0.2) * bend * 0.5, (r() - 0.5) * bend];
    for (let i = 0; i <= 4; i++) { const t = i / 4, q = V.add(V.lerp(a, c, t), V.mul(s, Math.sin(t * Math.PI))); p.push([...q, E.lerp(r0, r1, t)]); }
    b.tube(p, 7, { tu: 2, tv: 0.5, cap0: false });
  }
  Md.oak = (seed, o = {}) => {
    const b = new MB(), r = E.rng(seed), H = o.h || 5.6, S = o.s || 1;
    b.use('bark', '#c8b49c');
    b.tube([[0, -0.4, 0, 0.62 * S], [0, 0.1, 0, 0.44 * S], [0, 0.7, 0, 0.32 * S], [0.06, 1.7 * S, 0.02, 0.27 * S], [0.02, H * 0.52, 0, 0.2 * S]], 9, { tu: 2, tv: 0.45, cap0: false });
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + r(); limb(b, [Math.cos(a) * 0.3, 0.12, Math.sin(a) * 0.3], [Math.cos(a) * 0.85 * S, -0.16, Math.sin(a) * 0.85 * S], 0.17, 0.04, 0.1, r); }
    const blobs = [[0, H * 0.78, 0, 1.75 * S]], n = o.n || 6;
    for (let i = 0; i < n; i++) { const a = i / n * TAU + r() * 0.6, R = (1.15 + r() * 0.45) * S, d = (1.25 + r() * 0.35) * S, y = H * (0.6 + r() * 0.16); blobs.push([Math.cos(a) * d, y, Math.sin(a) * d, R]); limb(b, [0, H * 0.4, 0], [Math.cos(a) * d * 0.8, y - 0.2, Math.sin(a) * d * 0.8], 0.14 * S, 0.05, 0.4, r); }
    blobs.push([(r() - 0.5) * 0.7, H * 0.98, (r() - 0.5) * 0.7, 1.2 * S]);
    leaves(b, blobs, o.mat || 'leaf', o.cols || ['#2f5e22', '#5b9a38', '#a4cc58'], o.dens || 17, (o.size || 0.62) * Math.sqrt(S), r);
    return b.finish();
  };
  // a cheaper one for the woods beyond the fence
  Md.wood = (seed, cols) => { const b = new MB(), r = E.rng(seed), H = 6 + r() * 2.5; b.use('bark', '#a8957f'); b.tube([[0, -0.6, 0, 0.36], [0, H * 0.55, 0, 0.18]], 6, { cap0: false, cap1: false, tu: 2, tv: 0.4 }); leaves(b, [[0, H * 0.72, 0, 2.2], [0.9, H * 0.56, 0.5, 1.6], [-1, H * 0.6, -0.3, 1.6], [0.1, H * 0.95, -0.2, 1.4]], 'leaf', cols, 8, 0.95, r); return b; };
  Md.pine = (seed, H = 8) => {
    const b = new MB(), r = E.rng(seed), C = ['#1d4430', '#2f6a44', '#6aa064'].map((c) => E.hex(c));
    b.use('bark', '#a08a74'); b.tube([[0, -0.4, 0, 0.34], [0, 0.4, 0, 0.24], [0, H * 0.96, 0, 0.03]], 8, { tu: 2, tv: 0.45, cap0: false });
    b.use('needles'); b.a = 0.7;
    for (let j = 0; j < 13; j++) { const t = j / 12, y = 1 + t * (H - 1.2), R = (1 - t) * 2.25 + 0.25, n = Math.round(11 - t * 5); for (let i = 0; i < n; i++) { const a = i / n * TAU + j * 0.7 + r() * 0.3, d = [Math.cos(a), 0, Math.sin(a)], k = r(); b.col(V.lerp(V.lerp(C[0], C[1], k), C[2], t * 0.35 + k * 0.2)); const o = V.norm([d[0], -0.42 + t * 0.2, d[2]]); card(b, [d[0] * R * 0.55, y - R * 0.1, d[2] * R * 0.55], R * 0.62, V.norm([d[0] * 0.8, 0.75, d[2] * 0.8]), V.mul(o, -1), 0.5 + R * 0.3, R * 0.62); } }
    b.a = 0; return b.finish();
  };
  // the big double-trunk tree between the house and the driveway, just starting to turn for fall
  Md.bigTree = () => {
    const b = new MB(), r = E.rng(77); b.use('bark', '#c4b29c');
    b.tube([[0, -0.5, 0, 1.25, 1.05], [0, 0.15, 0, 0.98, 0.8], [0, 1.1, 0, 0.8, 0.62], [0, 1.9, 0, 0.86, 0.56]], 12, { tu: 4, tv: 0.4, cap0: false, cap1: false });
    const tr = [[[-0.36, 1.2, 0], [-0.75, 3.4, 0.1], [-1.5, 6, 0.3], [-1.9, 8.4, 0.2]], [[0.36, 1.2, 0], [0.8, 3.2, -0.1], [1.7, 5.8, -0.4], [2.3, 8.6, -0.3]]];
    for (const t of tr) b.tube(t.map((p, i) => [...p, [0.5, 0.43, 0.32, 0.16][i]]), 10, { tu: 3, tv: 0.4, cap0: false });
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + 0.3; limb(b, [Math.cos(a) * 0.7, 0.25, Math.sin(a) * 0.6], [Math.cos(a) * 1.9, -0.2, Math.sin(a) * 1.7], 0.3, 0.05, 0.15, r); }
    const blobs = [[0, 9.4, 0, 2.7], [-3.1, 7.9, 0.9, 2.1], [3.5, 8, -0.7, 2.2], [-1.7, 10.4, -1.1, 1.9], [2, 10.7, 0.6, 2], [0.4, 7.6, 2.5, 1.9], [0.2, 7.8, -2.7, 1.9], [-3.9, 6.5, -1.1, 1.3], [4.7, 6.7, 0.9, 1.35], [0.3, 11.9, -0.1, 1.4]];
    for (const q of blobs.slice(1, 9)) { const t = q[0] < 0 ? tr[0] : tr[1]; limb(b, t[q[1] > 8.4 ? 2 : 1].map((v, i) => v + (i === 1 ? 0.9 : 0)), [q[0] * 0.86, q[1] - 0.4, q[2] * 0.86], 0.25, 0.07, 0.7, r); }
    leaves(b, blobs, 'leaf', ['#3f6e26', '#86ab3a', '#e6d258'], 15, 0.72, r);
    return b.finish();
  };

  // ================================================================ building parts
  // a flat slab of roof with some thickness: four corners (eave to ridge), any order that goes around
  const slab = (b, a, c, d, e, th = 0.14, mat = 'roof', rep = 0.42, col = '#ffffff', edge = '#f2f0ea') => {
    let P = [a, c, d, e]; let n = V.norm(V.cross(V.sub(P[1], P[0]), V.sub(P[3], P[0]))); if (n[1] < 0) { P = [c, a, e, d]; n = V.mul(n, -1); }
    const Q = P.map((p) => V.sub(p, V.mul(n, th)));
    b.use(mat, col); b.quad(P[0], P[1], P[2], P[3], rep, rep);
    b.use('white', edge); b.quad(Q[3], Q[2], Q[1], Q[0], 1);
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; b.quad(Q[i], Q[j], P[j], P[i], 1); }
  };
  const P16 = 1.5 / 16; // one pixel of the 2-D house, in 3-D

  Md.house = () => {
    const b = new MB(), p = (px) => px * P16, CL = 1.25;
    const W = (pts) => { b.use('clap', '#ffffff'); b.poly(pts, CL); };
    const wallF = (x0, y0, x1, y1, z) => W([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]]); // faces the front
    const wallB = (x0, y0, x1, y1, z) => W([[x1, y0, z], [x0, y0, z], [x0, y1, z], [x1, y1, z]]);
    const wallL = (z0, y0, z1, y1, x) => W([[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]]);
    const wallR = (z0, y0, z1, y1, x) => W([[x, y0, z1], [x, y0, z0], [x, y1, z0], [x, y1, z1]]);
    const trim = (x0, y0, z0, x1, y1, z1) => { b.use('white', '#fbfaf5'); b.box(x0, y0, z0, x1, y1, z1); };
    // a white-framed window with panes, on a wall facing dir (0 front, 1 right, 2 back, 3 left)
    const win = (x, y, w, h, z, dir = 0, o = {}) => b.at(M.trs(x, y, z, [0, Math.PI / 2, Math.PI, -Math.PI / 2][dir]), () => {
      const f = 0.09, hw = w / 2;
      b.use('glass', o.curtain ? '#d8dce4' : '#ffffff'); b.pic([-hw, 0, 0.03], [hw, 0, 0.03], [hw, h, 0.03], [-hw, h, 0.03]);
      if (o.curtain) { b.use('white', '#e9e8e6'); for (const s of [-1, 1]) for (let i = 0; i < 2; i++) b.box(s * (hw - 0.04 - i * 0.07) - 0.03, 0, 0.032, s * (hw - 0.04 - i * 0.07) + 0.03, h, 0.05); }
      trim(-hw - f, h, 0, hw + f, h + f * 1.3, 0.1); trim(-hw - f * 1.5, -f, 0, hw + f * 1.5, 0, 0.15); trim(-hw - f, 0, 0, -hw, h, 0.09); trim(hw, 0, 0, hw + f, h, 0.09);
      const nx = o.nx == null ? 2 : o.nx, ny = o.ny == null ? 2 : o.ny;
      for (let i = 1; i < nx; i++) trim(-hw + w * i / nx - 0.02, 0, 0.03, -hw + w * i / nx + 0.02, h, 0.06);
      for (let i = 1; i < ny; i++) trim(-hw, h * i / ny - 0.025, 0.03, hw, h * i / ny + 0.025, 0.07);
      if (o.shut) for (const s of [-1, 1]) { const x0 = s < 0 ? -hw - f - o.shut : hw + f, x1 = x0 + o.shut; b.use('satin', '#1d2c28'); b.box(x0, -0.05, 0, x1, h + 0.06, 0.07); b.col('#2a3e38'); for (let i = 0; i < 9; i++) b.box(x0 + 0.05, 0.03 + i * h / 9, 0.06, x1 - 0.05, 0.03 + (i + 0.62) * h / 9, 0.095); }
    });
    const lantern = (x, y, z) => { b.use('satin', '#1c1c22'); b.cbox(x, y, z + 0.13, 0.2, 0.05, 0.2); b.cbox(x, y + 0.34, z + 0.13, 0.24, 0.06, 0.24); b.cbox(x, y + 0.4, z + 0.13, 0.1, 0.09, 0.1); b.cbox(x, y + 0.42, z + 0.05, 0.05, 0.05, 0.16); b.use('lamp', '#ffd890'); b.cbox(x, y + 0.05, z + 0.13, 0.13, 0.29, 0.13); };
    const vent = (x, y, z) => { trim(x - 0.36, y, z, x + 0.36, y + 0.72, z + 0.07); b.use('white', '#8a8d95'); for (let i = 0; i < 5; i++) b.box(x - 0.27, y + 0.09 + i * 0.12, z + 0.05, x + 0.27, y + 0.15 + i * 0.12, z + 0.09); };

    // ---- the footings
    b.use('stone', '#d8d2c8');
    b.box(p(12), -1.2, -8, p(24), 0.02, 0.03, 0.4); b.box(p(24), -1.2, -9.5, p(131), 0.0, -1.7, 0.4); b.box(p(131), -1.2, -10, p(181), 0.24, 0.28, 0.4); b.box(p(180), -1.2, -6.6, p(239.5), 0.2, -0.57, 0.4);

    // ---- A: the tall gable by the chimney, with its long roof sweeping down over the porch
    const ax = p(35.5), aT = 7.4, sl = 0.965, ay = (x) => aT - Math.abs(x - ax) * sl, a0 = p(12), a1 = p(84);
    wallF(a0, 0, p(23.5), 2.5, 0);
    W([[a0, 2.5, 0], [a1, 2.5, 0], [a1, ay(a1), 0], [ax, aT, 0], [a0, ay(a0), 0]]);
    W([[a1, 0, -8], [a0, 0, -8], [a0, ay(a0), -8], [ax, aT, -8], [a1, ay(a1), -8]]);
    wallL(-8, 0, 0, ay(a0), a0); wallR(-1.9, 0, 0, 3.1, p(23.5));
    slab(b, [a0 - 0.32, ay(a0 - 0.32) + 0.12, 0.38], [ax, aT + 0.12, 0.38], [ax, aT + 0.12, -8.35], [a0 - 0.32, ay(a0 - 0.32) + 0.12, -8.35]);
    slab(b, [ax, aT + 0.12, 0.38], [a1 + 0.12, ay(a1 + 0.12) + 0.12, 0.38], [a1 + 0.12, ay(a1 + 0.12) + 0.12, -8.35], [ax, aT + 0.12, -8.35]);
    win(p(36), 4.75, 0.78, 1.05, 0, 0, { shut: 0.33 }); vent(ax, 6.15, 0);
    win(a0, 3.6, 0.85, 1.2, -4.9, 3, { shut: 0.32 }); win(a0, 0.9, 0.95, 1.4, -4.9, 3, { shut: 0.34 });
    // the little shed dormer on the long roof
    { const x0 = p(60), x1 = p(83), z0 = -2.1, z1 = -6.6, y1 = 5.75; wallF(x0, 3, x1, y1, z0); wallB(x0, 3, x1, y1, z1); wallR(z1, 3, z0, y1, x1); slab(b, [x0 - 0.7, y1 + 0.62, z0 + 0.25], [x1 + 0.25, y1 + 0.02, z0 + 0.25], [x1 + 0.25, y1 + 0.02, z1 - 0.25], [x0 - 0.7, y1 + 0.62, z1 - 0.25], 0.12); win(p(75), 4.75, 0.8, 0.5, z0, 0, { nx: 3, ny: 1 }); win(x1, 4.6, 0.9, 0.7, -4.3, 1, { nx: 2, ny: 1 }); }

    // ---- B: the two-story block behind the porch
    const b0 = p(83), b1 = p(132), bz = -1.9, bb = -9.2, bE = 4.62, bT = 6.75, bm = (bz + bb) / 2;
    wallF(b0, 2.9, b1, bE, bz); wallB(b0, 0, b1, bE, bb); W([[b0, 2.9, bb], [b0, 2.9, bz], [b0, bE, bz], [b0, bT, bm], [b0, bE, bb]]);
    slab(b, [b0 - 0.25, bE - 0.02, bz + 0.38], [b1 + 0.6, bE - 0.02, bz + 0.38], [b1 + 0.6, bT + 0.1, bm], [b0 - 0.25, bT + 0.1, bm]);
    slab(b, [b1 + 0.6, bE - 0.02, bb - 0.38], [b0 - 0.25, bE - 0.02, bb - 0.38], [b0 - 0.25, bT + 0.1, bm], [b1 + 0.6, bT + 0.1, bm]);
    win(p(92), 3.42, 0.58, 0.85, bz); win(p(113), 3.32, 0.78, 1.04, bz, 0, { shut: 0.3 });
    b.use('white', '#d4d8dc'); b.box(p(113) - 0.34, 3.33, bz + 0.05, p(113) + 0.34, 3.74, bz + 0.42); b.col('#8d939a'); for (let i = 0; i < 6; i++) b.box(p(113) - 0.28, 3.39 + i * 0.05, bz + 0.41, p(113) + 0.28, 3.41 + i * 0.05, bz + 0.435); // the AC unit
    win(p(95), 3.3, 0.8, 1, bb, 2, { shut: 0.3 }); win(p(118), 3.3, 0.8, 1, bb, 2, { shut: 0.3 }); win(p(95), 0.8, 0.9, 1.3, bb, 2, { shut: 0.3 }); win(p(118), 0.8, 0.9, 1.3, bb, 2, { shut: 0.3 });

    // ---- the porch: a shingled roof on white posts, the sunroom and the front door
    wallF(p(23.5), 0, p(131), 3.1, bz); wallB(p(23.5), 0, p(84), 3, -8.02);
    slab(b, [p(23.5), 2.38, 0.55], [p(131) - 0.02, 2.38, 0.55], [p(131) - 0.02, 3.16, bz], [p(23.5), 3.16, bz], 0.12);
    trim(p(23.5), 2.12, 0.28, p(131), 2.34, 0.42); b.use('whitewood', '#c4ccd4'); b.quad([p(23.5), 2.33, 0.4], [p(23.5), 2.6, bz], [p(131), 2.6, bz], [p(131), 2.33, 0.4], 0.6);
    for (const x of [25, 47, 95, 129.4]) { trim(p(x) - 0.08, 0, 0.27, p(x) + 0.08, 2.14, 0.43); trim(p(x) - 0.13, 0, 0.22, p(x) + 0.13, 0.16, 0.48); trim(p(x) - 0.13, 1.98, 0.22, p(x) + 0.13, 2.14, 0.48); }
    win(p(31), 0.12, 0.62, 1.85, bz, 0, { nx: 2, ny: 4 });
    b.use('satin', '#f4f4f0'); b.box(p(37.5), 0, bz, p(45.5), 1.35, bz + 0.5); b.col('#9a9aa2'); b.box(p(37), 1.35, bz, p(46), 1.42, bz + 0.55); b.col('#3a3a40'); b.cbox(p(40), 0.85, bz + 0.52, 0.05, 0.14, 0.05); b.cbox(p(43), 0.85, bz + 0.52, 0.05, 0.14, 0.05);
    { const z = bz + 0.55; trim(p(47), 0, bz, p(94.5), 0.16, z + 0.1); trim(p(47), 2.05, bz, p(94.5), 2.6, z + 0.08); for (let i = 0; i <= 4; i++) { const x = p(48) + i * p(11.4); trim(x - 0.1, 0, z - 0.1, x + 0.1, 2.1, z + 0.08); if (i < 4) win(x + p(5.7), 0.2, p(8.9), 1.82, z - 0.04, 0, { nx: 1, ny: 1, curtain: true }); } wallL(bz, 0, z, 2.1, p(47)); wallR(bz, 0, z, 2.1, p(94.5)); }
    trim(p(99), 0, bz, p(115), 2.25, bz + 0.12); b.use('door', '#ffffff'); b.pic([p(100.5), 0.06, bz + 0.13], [p(113.5), 0.06, bz + 0.13], [p(113.5), 2.13, bz + 0.13], [p(100.5), 2.13, bz + 0.13]); b.use('shiny', '#f0c040'); b.ball(p(112), 1.02, bz + 0.17, 0.045, 0.045, 0.045, 8, 6);
    { const wx = p(107), wy = 1.5, wz = bz + 0.19; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; b.use('hedge', i % 3 ? '#9ad08a' : '#d8ffb0'); b.ball(wx + Math.cos(a) * 0.22, wy + Math.sin(a) * 0.22, wz, 0.075, 0.075, 0.06, 6, 5); } b.use('satin', '#d02c34'); b.ball(wx - 0.09, wy - 0.22, wz + 0.05, 0.09, 0.06, 0.04, 8, 6); b.ball(wx + 0.09, wy - 0.22, wz + 0.05, 0.09, 0.06, 0.04, 8, 6); b.ball(wx, wy - 0.22, wz + 0.07, 0.045, 0.045, 0.04, 6, 5); }
    lantern(p(97), 1.35, bz); lantern(p(117), 1.35, bz); win(p(124), 0.85, 0.75, 1.1, bz);

    // ---- C: the big front gable
    const c0 = p(131), c1 = p(180), cx = p(155.5), cT = 6.95, cz = 0.25, cB = -10, cy = (x) => cT - Math.abs(x - cx) * 0.86;
    W([[c0, 0, cz], [c1, 0, cz], [c1, cy(c1), cz], [cx, cT, cz], [c0, cy(c0), cz]]); W([[c1, 0, cB], [c0, 0, cB], [c0, cy(c0), cB], [cx, cT, cB], [c1, cy(c1), cB]]);
    wallL(cB, 0, cz, cy(c0), c0); wallR(cB, 0, cz, cy(c1), c1);
    for (const s of [-1, 1]) { const e = s < 0 ? c0 - 0.34 : c1 + 0.34; slab(b, [e, cy(e) + 0.13, cz + 0.4], [cx, cT + 0.13, cz + 0.4], [cx, cT + 0.13, cB - 0.35], [e, cy(e) + 0.13, cB - 0.35]); }
    for (const x of [c0, c1]) { trim(x - 0.07, 0, cz - 0.07, x + 0.07, cy(x), cz + 0.05); }
    vent(cx, 5.55, cz); win(p(144), 3.35, 0.78, 1.1, cz, 0, { shut: 0.33 }); win(p(168), 3.35, 0.78, 1.1, cz, 0, { shut: 0.33 });
    { const x0 = p(141), w = p(6); for (let i = 0; i < 5; i++) win(x0 + (i + 0.5) * w, 0.82, w - 0.11, 1.12, cz, 0, { nx: 1, ny: 1 }); for (const x of [p(136.6), p(175)]) { b.use('satin', '#1d2c28'); b.box(x - 0.17, 0.76, cz, x + 0.17, 2.06, cz + 0.07); b.col('#2a3e38'); for (let i = 0; i < 10; i++) b.box(x - 0.12, 0.82 + i * 0.12, cz + 0.06, x + 0.12, 0.9 + i * 0.12, cz + 0.095); } }
    for (const z of [-3, -7]) win(c1, 3.3, 0.8, 1.1, z, 1, { shut: 0.3 }); win(c1, 0.8, 0.9, 1.3, -8.4, 1, { shut: 0.3 }); win(p(147), 3.3, 0.8, 1.1, cB, 2, { shut: 0.3 }); win(p(165), 3.3, 0.8, 1.1, cB, 2, { shut: 0.3 }); win(p(156), 0.8, 1.6, 1.3, cB, 2, { nx: 3 });

    // ---- D: the one-story wing with the side door everybody uses
    const d0 = p(180), d1 = p(239), dz = -0.6, dB = -6.6, dm = (dz + dB) / 2, dE = 2.85, dT = 4.5;
    wallF(d0, 0, d1, dE, dz); wallB(d0, 0, d1, dE, dB); W([[d1, 0, dz], [d1, 0, dB], [d1, dE, dB], [d1, dT, dm], [d1, dE, dz]]);
    slab(b, [d0 - 0.05, dE - 0.04, dz + 0.42], [d1 + 0.3, dE - 0.04, dz + 0.42], [d1 + 0.3, dT + 0.08, dm], [d0 - 0.05, dT + 0.08, dm]);
    slab(b, [d1 + 0.3, dE - 0.04, dB - 0.4], [d0 - 0.05, dE - 0.04, dB - 0.4], [d0 - 0.05, dT + 0.08, dm], [d1 + 0.3, dT + 0.08, dm]);
    trim(d1 - 0.07, 0, dz - 0.05, d1 + 0.05, dE, dz + 0.06);
    trim(p(193), 0, dz, p(207), 2.3, dz + 0.1); b.use('satin', '#f6f5f1'); b.box(p(194.5), 0.06, dz + 0.05, p(205.5), 2.16, dz + 0.13); b.use('glass', '#ffffff'); b.pic([p(196), 0.72, dz + 0.14], [p(204), 0.72, dz + 0.14], [p(204), 2.0, dz + 0.14], [p(196), 2.0, dz + 0.14]); b.use('shiny', '#d0d0d0'); b.box(p(204.3), 0.98, dz + 0.13, p(205), 1.14, dz + 0.2);
    b.use('stone', '#ffffff'); b.box(p(191), -1, dz, p(209), 0.0, dz + 0.75, 0.5);
    lantern(p(190), 1.35, dz); win(p(216.5), 0.95, 0.68, 1.05, dz, 0, { shut: 0.24 }); win(p(232), 0.95, 0.68, 1.05, dz, 0, { shut: 0.24 }); win(d1, 0.95, 0.8, 1.1, dm, 1, { shut: 0.28 }); win(p(195), 0.95, 0.8, 1.1, dB, 2, { shut: 0.28 }); win(p(222), 0.95, 0.8, 1.1, dB, 2, { shut: 0.28 });

    // ---- the lean-to behind the chimney: French doors and white steps
    { const x0 = p(12), x1 = p(60), z0 = -8, z1 = -11.4; wallL(z1, 0, z0, 2.5, x0); wallB(x0, 0, x1, 2.5, z1); wallR(z1, 0, z0, 2.5, x1); W([[x0, 2.5, z1], [x0, 2.5, z0], [x0, 3.7, z0]]); W([[x1, 2.5, z0], [x1, 2.5, z1], [x1, 3.7, z0]]); slab(b, [x0 - 0.3, 2.42, z1 - 0.35], [x1 + 0.3, 2.42, z1 - 0.35], [x1 + 0.3, 3.85, z0], [x0 - 0.3, 3.85, z0]); win(x0, 0.1, 1.7, 2, -9.7, 3, { nx: 4, ny: 4 }); b.use('whitewood', '#ffffff'); for (let i = 0; i < 4; i++) b.box(x0 - 0.35 - i * 0.32, -1.2, -10.8, x0 - i * 0.32, 0 - i * 0.22, -8.6, 0.5); for (const z of [-10.85, -8.55]) { b.beam([x0 - 1.4, 0.2, z], [x0 - 0.05, 1, z], 0.09); b.cbox(x0 - 1.4, -1, z, 0.12, 1.3, 0.12); b.cbox(x0 - 0.1, -0.2, z, 0.12, 1.3, 0.12); } win(p(36), 0.8, 1.6, 1.2, z1, 2, { nx: 3 }); }

    // ---- the tall brick chimney, its whitewash flaking off toward the bottom
    b.use('wash', '#ffffff'); b.box(-0.05, -1.2, -3.3, a0 + 0.02, 2.6, -0.75, 0.45);
    b.quad([-0.05, 2.6, -0.75], [a0, 2.6, -0.75], [a0, 3.4, -1.1], [0.14, 3.4, -1.1], 0.45); b.quad([-0.05, 2.6, -3.3], [-0.05, 2.6, -0.75], [0.14, 3.4, -1.1], [0.14, 3.4, -2.95], 0.45); b.quad([a0, 2.6, -3.3], [-0.05, 2.6, -3.3], [0.14, 3.4, -2.95], [a0, 3.4, -2.95], 0.45);
    b.use('brick', '#ffffff'); b.box(0.14, 3.4, -2.95, a0 + 0.04, 9.6, -1.1, 0.45); b.box(0.02, 9.25, -3.07, a0 + 0.16, 9.5, -0.98, 0.45); b.use('brick', '#9a8a84'); b.box(0.07, 9.6, -3.02, a0 + 0.1, 9.85, -1.03, 0.45); b.use('satin', '#241c1c'); b.cbox(0.62, 9.85, -2.5, 0.4, 0.35, 0.4); b.cbox(0.62, 9.85, -1.55, 0.4, 0.25, 0.4);
    return b.finish();
  };

  // the raised stone patio: flagstone on top, a fieldstone wall, brick steps at the chimney end
  Md.patio = (w, d, h) => {
    const b = new MB(); b.use('stone', '#ffffff'); b.box(0, -0.6, 0, w, h - 0.1, d, 0.42); b.use('flag', '#f0ead8'); b.box(-0.08, h - 0.1, 0, w + 0.08, h, d + 0.08, 0.3); b.box(0.75, h - 0.1, -2.05, 10.95, h, 0.02, 0.3); // and on under the porch, right to the front door
    b.use('stone', '#ffffff'); b.box(1.6, h, d - 0.42, w, h + 0.34, d, 0.42); b.box(w - 0.4, h, 0.6, w, h + 0.34, d - 0.42, 0.42); b.use('flag', '#fff8e8'); b.box(1.52, h + 0.34, d - 0.5, w + 0.08, h + 0.42, d + 0.08, 0.35); b.box(w - 0.48, h + 0.34, 0.6, w + 0.08, h + 0.42, d - 0.5, 0.35);
    b.use('brick', '#ffffff'); for (let i = 0; i < 4; i++) b.box(0.1, -0.6, d, 1.5, h - 0.2 - i * 0.2, d + 0.35 * (i + 1), 0.5);
    return b.finish();
  };

  Md.garage = () => { // 10.5 wide, 9 deep; the front is at z = 0, the middle door is up
    const b = new MB(), w = 10.5, d = -9, e = 2.9, t = 5.3, S = 0.5, cx = w / 2, G = '#d8efe6';
    const F = (pts) => { b.use('shake', G); b.poly(pts, S); }, D = [[0.75, 3.35], [3.95, 6.55], [7.15, 9.75]], dh = 2.35;
    let x = 0; for (const [a, c] of D) { F([[x, 0, 0], [a, 0, 0], [a, dh, 0], [x, dh, 0]]); x = c; } F([[x, 0, 0], [w, 0, 0], [w, dh, 0], [x, dh, 0]]); F([[0, dh, 0], [w, dh, 0], [w, e, 0], [cx, t, 0], [0, e, 0]]);
    F([[w, 0, d], [0, 0, d], [0, e, d], [cx, t, d], [w, e, d]]); F([[0, 0, d], [0, 0, 0], [0, e, 0], [0, e, d]]); F([[w, 0, 0], [w, 0, d], [w, e, d], [w, e, 0]]);
    for (const s of [0, 1]) { const E1 = s ? w + 0.35 : -0.35, y = e - 0.35 * 0.457; slab(b, [E1, y + 0.12, 0.45], [cx, t + 0.12, 0.45], [cx, t + 0.12, d - 0.35], [E1, y + 0.12, d - 0.35], 0.16); }
    b.use('white', '#f6f5ef'); for (const [a, c] of D) { b.box(a - 0.12, 0, -0.02, a, dh + 0.14, 0.09); b.box(c, 0, -0.02, c + 0.12, dh + 0.14, 0.09); b.box(a, dh, -0.02, c, dh + 0.14, 0.09); }
    for (const i of [0, 2]) { const [a, c] = D[i]; b.use('garageDoor', '#ffffff'); b.pic([a, 0, -0.1], [c, 0, -0.1], [c, dh, -0.1], [a, dh, -0.1]); }
    b.use('white', '#f6f5ef'); b.box(cx - 0.32, 4.1, 0, cx + 0.32, 4.75, 0.08); b.col('#8a8d95'); for (let i = 0; i < 5; i++) b.box(cx - 0.24, 4.17 + i * 0.115, 0.05, cx + 0.24, 4.23 + i * 0.115, 0.1);
    // the cupola and the running-horse weathervane
    b.use('whitewood', '#ffffff'); b.cbox(cx, t - 0.2, -3, 0.95, 1.05, 0.95, 0.8); slab(b, [cx - 0.68, t + 0.8, -2.32], [cx + 0.68, t + 0.8, -2.32], [cx, t + 1.4, -3], [cx, t + 1.4, -3], 0.05); slab(b, [cx - 0.68, t + 0.8, -3.68], [cx + 0.68, t + 0.8, -3.68], [cx, t + 1.4, -3], [cx, t + 1.4, -3], 0.05); slab(b, [cx - 0.68, t + 0.8, -3.68], [cx - 0.68, t + 0.8, -2.32], [cx, t + 1.4, -3], [cx, t + 1.4, -3], 0.05); slab(b, [cx + 0.68, t + 0.8, -3.68], [cx + 0.68, t + 0.8, -2.32], [cx, t + 1.4, -3], [cx, t + 1.4, -3], 0.05);
    b.use('satin', '#26262a'); b.cyl(cx, t + 1.35, -3, 0.025, 0.75, 6); b.beam([cx - 0.4, t + 1.72, -3], [cx + 0.4, t + 1.72, -3], 0.03); b.ball(cx, t + 2.2, -3, 0.3, 0.12, 0.04, 10, 6); b.beam([cx + 0.24, t + 2.24, -3], [cx + 0.42, t + 2.44, -3], 0.07); b.ball(cx + 0.47, t + 2.44, -3, 0.1, 0.05, 0.03, 8, 5); for (const [a, c] of [[-0.2, -0.36], [-0.12, -0.02], [0.16, 0.05], [0.2, 0.4]]) b.beam([cx + a, t + 2.14, -3], [cx + c, t + 1.9, -3], 0.03); b.beam([cx - 0.28, t + 2.22, -3], [cx - 0.48, t + 2.28, -3], 0.04);
    // Dad's workshop, seen through the open door
    b.use('oldwood', '#8a6a4c'); const I = 0.15; b.quad([I, 0, d + I], [w - I, 0, d + I], [w - I, 3, d + I], [I, 3, d + I], 0.4); b.quad([I, 0, -I], [I, 0, d + I], [I, 3, d + I], [I, 3, -I], 0.4); b.quad([w - I, 0, d + I], [w - I, 0, -I], [w - I, 3, -I], [w - I, 3, d + I], 0.4); b.quad([I, 2.9, -I], [w - I, 2.9, -I], [w - I, 2.9, d + I], [I, 2.9, d + I].map((v) => v), 0.4);
    b.quad([w, 2.88, -I], [0, 2.88, -I], [0, 2.88, d], [w, 2.88, d], 0.4); b.use('dirt', '#c8c0b4'); b.box(0.05, -0.8, d + 0.05, w - 0.05, 0.02, 0, 0.3);
    b.use('wood', '#ffffff'); b.box(2.4, 0.82, d + 0.2, 8.4, 0.94, d + 1.15, 0.5); for (const q of [2.6, 5.4, 8.2]) { b.cbox(q, 0, d + 0.4, 0.12, 0.84, 0.12); b.cbox(q, 0, d + 1, 0.12, 0.84, 0.12); } b.use('oldwood', '#c8a884'); b.box(2.6, 1.4, d + 0.2, 8.2, 2.5, d + 0.26, 0.5);
    const tool = ['#c03028', '#e0b030', '#3868b0', '#40a060', '#c8ccd0']; for (let i = 0; i < 15; i++) { b.use('satin', tool[i % 5]); b.cbox(3 + i * 0.36, 1.62 + (i % 3) * 0.16, d + 0.3, 0.07, 0.42, 0.05); b.use('wood', '#c89a62'); b.cbox(3 + i * 0.36, 1.5 + (i % 3) * 0.16, d + 0.3, 0.05, 0.2, 0.05); }
    b.use('satin', '#c02a24'); b.cbox(1.5, 0, d + 0.9, 1.1, 1.25, 0.7); b.col('#e8e8e8'); for (let i = 0; i < 4; i++) b.box(1.1, 0.24 + i * 0.27, d + 1.25, 1.9, 0.27 + i * 0.27, d + 1.29); b.use('satin', '#3f7d58'); b.cbox(8.9, 0, d + 1.2, 0.8, 0.9, 0.7); b.col('#e0e4e4'); b.cbox(8.9, 0.9, d + 1.2, 0.3, 0.7, 0.3); b.use('satin', '#f0ece0'); b.cbox(9.6, 0, -3.4, 0.85, 1.7, 0.8); // the old garage fridge
    b.use('lamp', '#fff4d8'); b.cbox(cx, 2.72, -3, 2, 0.08, 0.22); b.cbox(cx, 2.72, -6, 2, 0.08, 0.22);
    // a pipe on the bench, and the bass he's helping Nate build
    b.use('wood', '#b0683c'); b.ball(5.2, 1.02, d + 0.75, 0.32, 0.06, 0.2, 12, 6); b.beam([5.45, 1.02, d + 0.75], [6.2, 1.02, d + 0.75], 0.08, 0.05);
    return b.finish();
  };

  // the little white pool house, 3 wide, 4.5 deep, porch at the front
  Md.poolHouse = () => {
    const b = new MB(), w = 3, z0 = -1.4, z1 = -4.5, e = 2.4, t = 3.5; b.use('clap', '#ffffff'); const F = (q) => b.poly(q, 1.25);
    F([[0, 0, z0], [w, 0, z0], [w, e, z0], [w / 2, t, z0], [0, e, z0]]); F([[w, 0, z1], [0, 0, z1], [0, e, z1], [w / 2, t, z1], [w, e, z1]]); F([[0, 0, z1], [0, 0, z0], [0, e, z0], [0, e, z1]]); F([[w, 0, z0], [w, 0, z1], [w, e, z1], [w, e, z0]]);
    for (const s of [-1, 1]) { const E1 = w / 2 + s * (w / 2 + 0.3), y = e - 0.22; slab(b, [E1, y + 0.1, 0.25], [w / 2, t + 0.1, 0.25], [w / 2, t + 0.1, z1 - 0.3], [E1, y + 0.1, z1 - 0.3], 0.12); }
    b.use('whitewood', '#ffffff'); b.box(-0.05, -0.6, z0, w + 0.05, 0.1, 0.1, 0.6); for (const x of [0.1, w - 0.1]) b.cbox(x, 0.1, 0, 0.13, 2.3, 0.13); b.box(0.1, 0.78, -0.05, 1.9, 0.86, 0.05); for (let i = 0; i < 9; i++) b.cbox(0.25 + i * 0.2, 0.1, 0, 0.04, 0.7, 0.04); b.box(0, 2.35, -0.07, w, 2.5, 0.07);
    b.poly([[0, 2.45, 0.02], [w, 2.45, 0.02], [w / 2, t, 0.02]], 0.6);
    b.use('satin', '#3a5a78'); b.box(1.7, 0.1, z0, 2.6, 2.1, z0 + 0.06); b.use('white', '#ffffff'); b.box(1.62, 0.1, z0, 1.7, 2.18, z0 + 0.09); b.box(2.6, 0.1, z0, 2.68, 2.18, z0 + 0.09); b.box(1.62, 2.1, z0, 2.68, 2.2, z0 + 0.09); b.use('glass', '#ffffff'); b.pic([0.4, 0.95, z0 + 0.03], [1.25, 0.95, z0 + 0.03], [1.25, 1.9, z0 + 0.03], [0.4, 1.9, z0 + 0.03]);
    b.use('white', '#ffffff'); b.box(0.32, 0.87, z0, 1.33, 0.95, z0 + 0.1); b.box(0.32, 1.9, z0, 1.33, 1.98, z0 + 0.1); b.cbox(0.82, 0.95, z0 + 0.04, 0.05, 0.95, 0.05);
    // the white rocking chair
    b.at(M.trs(0.85, 0.1, -0.7, 0.3), () => { b.box(-0.28, 0.38, -0.25, 0.28, 0.43, 0.28); for (let i = 0; i < 5; i++) b.beam([-0.22 + i * 0.11, 0.42, -0.25], [-0.22 + i * 0.11, 1.15, -0.42], 0.05, 0.03); b.beam([-0.28, 1.14, -0.42], [0.28, 1.14, -0.42], 0.07); for (const s of [-0.27, 0.27]) { b.beam([s, 0.05, -0.45], [s, 0.0, 0], 0.05); b.beam([s, 0.0, 0], [s, 0.06, 0.42], 0.05); b.cbox(s, 0, 0.24, 0.05, 0.62, 0.05); b.cbox(s, 0, -0.24, 0.05, 0.62, 0.05); b.box(s - 0.04, 0.6, -0.3, s + 0.04, 0.64, 0.3); } });
    return b.finish();
  };

  // ================================================================ cars: a side view, given some width
  function car(b, body, cab, w, cw, col, o) {
    // body and cab: [z, y] outlines, going around; cab gets glass
    const ext = (pts, hw, hwT, c, mat) => {
      b.use(mat, c); const ys = pts.map((q) => q[1]), lo = Math.min(...ys), hi = Math.max(...ys), W = (y) => E.lerp(hw, hwT, E.smooth(lo + (hi - lo) * 0.45, hi, y));
      const R = pts.map(([z, y]) => [W(y), y, z]), L = pts.map(([z, y]) => [-W(y), y, z]), n = pts.length;
      for (let i = 0; i < n; i++) { const j = (i + 1) % n; b.quad(L[i], R[i], R[j], L[j], 1); }
      const c0 = [0, (lo + hi) / 2, pts.reduce((s, q) => s + q[0], 0) / n];
      for (let i = 0; i < n; i++) { const j = (i + 1) % n; b.poly([[W(c0[1]), c0[1], c0[2]], R[j], R[i]], 1); b.poly([[-W(c0[1]), c0[1], c0[2]], L[i], L[j]], 1); }
    };
    ext(body, w / 2, w / 2 - 0.1, col, 'shiny'); if (cab) ext(cab, cw / 2, cw / 2 - 0.17, col, 'shiny');
    for (const [z, x] of o.wheels) for (const s of [-1, 1]) b.at(M.trs(s * x, o.wr, z, 0, 0, Math.PI / 2), () => { b.use('white', '#1b1b1f'); b.cyl(0, -0.13, 0, o.wr, 0.26, 18); b.use('shiny', '#c8ccd0'); b.cyl(0, s > 0 ? -0.15 : -0.1, 0, o.wr * 0.62, 0.25, 14); b.use('satin', '#5a5e64'); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; b.cbox(Math.cos(a) * o.wr * 0.36, s > 0 ? -0.165 : 0.1, Math.sin(a) * o.wr * 0.36, 0.07, 0.065, 0.07); } });
  }
  const pane = (b, a, c, d, e) => { b.use('glass', '#aab4c4'); b.pic(a, c, d, e); };
  Md.suv = () => { // a navy SUV, nose toward -z
    const b = new MB();
    car(b, [[2.05, 0.34], [2.12, 0.62], [2.08, 0.98], [1.0, 1.02], [-0.85, 1.0], [-1.95, 0.86], [-2.12, 0.62], [-2.1, 0.34]], [[2.02, 0.97], [1.78, 1.56], [0.6, 1.66], [-0.25, 1.6], [-1.1, 0.98]], 1.82, 1.74, '#20306a', { wheels: [[1.35, 0.8], [-1.32, 0.8]], wr: 0.36 });
    for (const s of [-1, 1]) { const X = s * 0.8; const q = (z0, z1, z2, z3) => s > 0 ? pane(b, [X + 0.045, 1.05, z0], [X + 0.045, 1.05, z1], [X - 0.075, 1.5, z2], [X - 0.075, 1.5, z3]) : pane(b, [X - 0.045, 1.05, z1], [X - 0.045, 1.05, z0], [X + 0.075, 1.5, z3], [X + 0.075, 1.5, z2]); q(0.42, -0.86, -0.28, 0.4); q(1.72, 0.52, 0.5, 1.6); b.use('satin', '#101426'); b.box(X + s * 0.07 - 0.03, 0.34, -1, X + s * 0.07 + 0.03, 0.46, 1); for (const z of [-1.32, 1.35]) b.at(M.trs(s * 0.88, 0.36, z, 0, 0, Math.PI / 2), () => b.cyl(0, -0.03, 0, 0.45, 0.06, 18)); b.use('shiny', '#20306a'); b.cbox(s * 0.98, 1.0, -0.72, 0.2, 0.15, 0.1); b.use('satin', '#a8acb4'); b.beam([s * 0.62, 1.7, 1.5], [s * 0.62, 1.66, -0.1], 0.045); }
    pane(b, [0.66, 1.04, -1.03], [-0.66, 1.04, -1.03], [-0.6, 1.54, -0.36], [0.6, 1.54, -0.36]); pane(b, [-0.66, 1.06, 2.02], [0.66, 1.06, 2.02], [0.6, 1.5, 1.84], [-0.6, 1.5, 1.84]);
    b.use('grille', '#ffffff'); b.pic([0.5, 0.52, -2.14], [-0.5, 0.52, -2.14], [-0.48, 0.8, -2.08], [0.48, 0.8, -2.08]); b.use('shiny', '#fffbe8'); for (const s of [-1, 1]) b.ball(s * 0.66, 0.74, -2, 0.2, 0.09, 0.1, 10, 6); b.use('shiny', '#d02020'); for (const s of [-1, 1]) b.box(s * 0.76 - 0.1, 0.78, 2.04, s * 0.76 + 0.1, 1.04, 2.12); b.use('white', '#e8dcb0'); b.box(-0.2, 0.62, 2.1, 0.2, 0.76, 2.14);
    return b.finish();
  };
  Md.truck = () => { // Dad's old teal pickup, bed toward +z
    const b = new MB(), T = '#2a8286', hi = '#f0f0ea';
    car(b, [[-2.35, 0.42], [-0.05, 0.42], [-0.05, 1.12], [-2.2, 1.06], [-2.38, 0.9]], [[0.35, 0.44], [0.35, 1.12], [0.22, 1.74], [-0.62, 1.78], [-1.06, 1.12], [-1.06, 0.44]], 1.84, 1.78, T, { wheels: [[-1.55, 0.8], [1.45, 0.8]], wr: 0.4 });
    b.use('shiny', T); b.box(-0.92, 0.5, 0.36, -0.78, 1.14, 2.4); b.box(0.78, 0.5, 0.36, 0.92, 1.14, 2.4); b.box(-0.92, 0.5, 2.3, 0.92, 1.14, 2.42); b.box(-0.92, 0.5, 0.34, 0.92, 1.14, 0.42); b.use('oldwood', '#8a8078'); b.box(-0.8, 0.52, 0.4, 0.8, 0.6, 2.32, 0.6); b.use('hay', '#ffffff'); b.at(M.trs(-0.1, 0.6, 1.2, 0.2), () => b.cbox(0, 0, 0, 0.9, 0.42, 0.55, 1.2)); b.use('shiny', hi); b.box(-0.96, 0.4, 2.42, 0.96, 0.58, 2.54); b.box(-0.96, 0.42, -2.52, 0.96, 0.58, -2.4); b.box(-0.935, 0.84, -2.2, -0.92, 0.9, 2.38); b.box(0.92, 0.84, -2.2, 0.935, 0.9, 2.38);
    for (const s of [-1, 1]) { const X = s * 0.84, q = (z0, z1, z2, z3) => s > 0 ? pane(b, [X + 0.035, 1.17, z0], [X + 0.035, 1.17, z1], [X - 0.085, 1.66, z2], [X - 0.085, 1.66, z3]) : pane(b, [X - 0.035, 1.17, z1], [X - 0.035, 1.17, z0], [X + 0.085, 1.66, z3], [X + 0.085, 1.66, z2]); q(0.24, -0.92, -0.52, 0.16); b.use('satin', '#143c40'); for (const z of [-1.55, 1.45]) b.at(M.trs(s * 0.9, 0.42, z, 0, 0, Math.PI / 2), () => b.cyl(0, -0.03, 0, 0.5, 0.06, 18)); b.use('shiny', '#d02020'); b.box(s * 0.84 - 0.06, 0.66, 2.4, s * 0.84 + 0.06, 0.94, 2.45); b.use('shiny', '#fffbe8'); b.ball(s * 0.7, 0.8, -2.38, 0.13, 0.13, 0.06, 12, 8); b.use('shiny', hi); b.cbox(s * 1.0, 1.2, -0.8, 0.12, 0.2, 0.05); }
    pane(b, [0.7, 1.18, -1.04], [-0.7, 1.18, -1.04], [-0.62, 1.68, -0.7], [0.62, 1.68, -0.7]); pane(b, [-0.66, 1.2, 0.36], [0.66, 1.2, 0.36], [0.6, 1.64, 0.27], [-0.6, 1.64, 0.27]);
    b.use('grille', '#ffffff'); b.pic([0.52, 0.64, -2.41], [-0.52, 0.64, -2.41], [-0.52, 0.94, -2.4], [0.52, 0.94, -2.4]);
    return b.finish();
  };

  // ================================================================ props (each centered on its own spot)
  const prop = (f) => () => { const b = new MB(); f(b); return b.finish(); };
  const legs4 = (b, x, z, h, t) => { for (const s of [-1, 1]) for (const q of [-1, 1]) b.cbox(s * x, 0, q * z, t, h, t); };
  const umbrella = (b, col, h, r, open) => { b.use('satin', '#8a6a48'); b.cyl(0, 0, 0, 0.035, h, 8); b.use('cloth', col); if (open) { b.a = 0; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, c = (i + 1) / 8 * TAU, y = h - 0.55, A = [Math.sin(a) * r, y, Math.cos(a) * r], C = [Math.sin(c) * r, y, Math.cos(c) * r]; b.poly([A, C, [0, h + 0.05, 0]]); b.a = 0.4; b.quad([A[0], y - 0.16, A[2]], [C[0], y - 0.16, C[2]], C, A); b.a = 0; } b.use('satin', '#e8d8b0'); b.ball(0, h + 0.08, 0, 0.06, 0.07, 0.06, 8, 6); } else { b.tube([[0, h * 0.42, 0, 0.13], [0, h * 0.5, 0, 0.17], [0, h * 0.75, 0, 0.12], [0, h, 0, 0.03]], 10); b.use('satin', '#e8d8b0'); b.ball(0, h * 0.56, 0, 0.17, 0.03, 0.17, 10, 5); } };
  const lounger = (b) => { b.use('wood', '#e0a868'); for (let i = 0; i < 9; i++) b.box(-0.34, 0.32, -0.3 + i * 0.13, 0.34, 0.37, -0.2 + i * 0.13); for (let i = 0; i < 6; i++) b.at(M.trs(0, 0.35, -0.32, 0, 0.75), () => b.box(-0.34, 0, -0.12 - i * 0.13, 0.34, 0.05, -0.02 - i * 0.13)); legs4(b, 0.3, 0.3, 0.34, 0.07); b.box(-0.36, 0.26, -0.32, -0.3, 0.34, 0.9); b.box(0.3, 0.26, -0.32, 0.36, 0.34, 0.9); for (const s of [-0.3, 0.3]) b.cbox(s, 0, 0.82, 0.07, 0.3, 0.07); };
  Object.assign(Md, {
    grill: prop((b) => { b.use('satin', '#26262b'); b.box(-0.45, 0.62, -0.28, 0.45, 0.85, 0.28); b.at(M.trs(0, 0.85, 0), () => b.ball(0, 0, 0, 0.47, 0.34, 0.3, 14, 8, { v1: 0.52 })); b.use('shiny', '#c8ccd0'); b.beam([-0.3, 1.0, 0.31], [0.3, 1.0, 0.31], 0.035); b.box(-0.4, 0.64, 0.28, 0.4, 0.78, 0.3); b.use('satin', '#3a3a40'); legs4(b, 0.38, 0.22, 0.64, 0.05); b.box(-0.4, 0.2, -0.24, 0.4, 0.24, 0.24); b.use('wood', '#c89a62'); b.box(0.45, 0.76, -0.24, 0.82, 0.8, 0.24); b.box(-0.82, 0.76, -0.24, -0.45, 0.8, 0.24); b.use('satin', '#e8e8ec'); b.cyl(0, 0.24, 0, 0.17, 0.3, 12); }),
    umbrellaNavy: prop((b) => { umbrella(b, '#233058', 2.5, 1, false); b.use('stone', '#ffffff'); b.cyl(0, 0, 0, 0.25, 0.09, 14); }),
    marketUmbrella: prop((b) => umbrella(b, '#1f6a48', 2.6, 1.55, true)),
    woodStack: prop((b) => { b.use('logs', '#ffffff'); b.cbox(0, 0, 0, 1.2, 0.7, 0.5, 0.6); }),
    woodRack: prop((b) => { b.use('logs', '#ffffff'); b.box(-2.05, 0.12, -0.3, 2.05, 1.25, 0.3, 0.55); b.use('bark', '#b09a80'); b.box(-2.05, 1.22, -0.3, 2.05, 1.27, 0.3, 0.7); b.use('oldwood', '#ffffff'); for (const s of [-2.12, 0, 2.12]) { b.cbox(s, 0, -0.34, 0.12, 1.5, 0.1); b.cbox(s, 0, 0.34, 0.12, 1.5, 0.1); } b.box(-2.2, 0.03, -0.36, 2.2, 0.12, 0.36, 0.6); }),
    woodPile: prop((b) => { const r = E.rng(5); for (let i = 0; i < 26; i++) { const l = 0.45 + r() * 0.2, h = Math.floor(i / 11) * 0.17; b.at(M.trs((r() - 0.5) * (2 - h * 3), 0.1 + h, (r() - 0.5) * (1 - h), r() * 3, 0, r() * 0.3), () => { b.use('bark', '#b8a288'); b.tube([[0, 0, -l / 2, 0.1], [0, 0, l / 2, 0.1]], 5, { cap0: false, cap1: false }); b.use('wood', '#f4cc94'); b.tube([[0, 0, -l / 2 - 0.004, 0.085], [0, 0, l / 2 + 0.004, 0.085]], 5); }); } }),
    hoop: prop((b) => { b.use('satin', '#1b1b20'); b.cbox(0, 0, 0.05, 0.95, 0.24, 0.7); b.cyl(0, 0.2, 0, 0.055, 3, 10); b.beam([0, 2.9, 0], [0, 3.3, 0.5], 0.08); b.use('hoop', '#ffffff'); b.box(-0.78, 2.9, 0.5, 0.78, 3.95, 0.54, 0.001); b.pic([-0.78, 2.9, 0.545], [0.78, 2.9, 0.545], [0.78, 3.95, 0.545], [-0.78, 3.95, 0.545]); b.use('shiny', '#e8641e'); const n = 18; for (let i = 0; i < n; i++) { const a = i / n * TAU, c = (i + 1) / n * TAU; b.beam([Math.cos(a) * 0.23, 3.08, 0.8 + Math.sin(a) * 0.23], [Math.cos(c) * 0.23, 3.08, 0.8 + Math.sin(c) * 0.23], 0.025); } b.use('white', '#f8f8f8'); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, c = (i + 1) / 10 * TAU; b.beam([Math.cos(a) * 0.23, 3.07, 0.8 + Math.sin(a) * 0.23], [Math.cos(c) * 0.13, 2.7, 0.8 + Math.sin(c) * 0.13], 0.012); b.beam([Math.cos(c) * 0.23, 3.07, 0.8 + Math.sin(c) * 0.23], [Math.cos(a) * 0.13, 2.7, 0.8 + Math.sin(a) * 0.13], 0.012); } }),
    firePit: prop((b) => { b.use('stone', '#ffffff'); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; b.at(M.trs(Math.cos(a) * 0.72, 0, Math.sin(a) * 0.72, -a), () => b.ball(0, 0.1, 0, 0.17, 0.15, 0.21, 7, 5)); } b.use('satin', '#4a3a34'); b.tube([[0, 0.12, 0, 0.3], [0, 0.4, 0, 0.55]], 16, { cap0: true, cap1: false }); b.tube([[0, 0.4, 0, 0.53], [0, 0.14, 0, 0.28]], 16, { cap1: true, cap0: false }); b.use('bark', '#5a4a40'); for (const a of [0.2, 1.4, 2.5]) b.at(M.trs(0, 0.3, 0, a), () => b.tube([[-0.36, 0, 0, 0.07], [0.36, 0.07, 0, 0.07]], 6)); }),
    lawnSet: prop((b) => { b.use('satin', '#fbfbf7'); b.cyl(0, 0.66, 0, 0.42, 0.035, 18); b.cyl(0, 0, 0, 0.035, 0.67, 8); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; b.beam([0, 0.12, 0], [Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3], 0.03); } const chair = (x, z, ry, c) => b.at(M.trs(x, 0, z, ry), () => { b.use('satin', c); b.box(-0.24, 0.42, -0.22, 0.24, 0.455, 0.24); legs4(b, 0.21, 0.19, 0.43, 0.035); for (let i = 0; i < 6; i++) b.beam([-0.21 + i * 0.084, 0.44, -0.21], [-0.21 + i * 0.084, 0.98, -0.32], 0.022); b.beam([-0.24, 0.98, -0.32], [0.24, 0.98, -0.32], 0.035); for (const s of [-0.24, 0.24]) { b.beam([s, 0.66, -0.24], [s, 0.66, 0.22], 0.03); b.cbox(s, 0.43, 0.2, 0.03, 0.23, 0.03); } }); chair(-0.85, 0.05, 1.5, '#fbfbf7'); chair(0.05, -0.85, 0.1, '#fbfbf7'); chair(1, 0.2, -1.4, '#f4d850'); }),
    sawhorses: prop((b) => { b.use('wood', '#e8c8a0'); for (const s of [-1.1, 1.1]) { b.box(s - 0.06, 0.8, -0.65, s + 0.06, 0.92, 0.65, 0.7); for (const z of [-0.5, 0.5]) for (const q of [-1, 1]) b.beam([s + q * 0.32, 0, z * 1.15], [s + q * 0.04, 0.85, z], 0.08); } b.use('wood', '#ffe2b0'); for (let i = 0; i < 4; i++) b.box(-1.7 + i * 0.08, 0.92 + (i % 2) * 0.07, -0.45 + i * 0.24, 1.7 + i * 0.05, 0.99 + (i % 2) * 0.07, -0.25 + i * 0.24, 0.7); }),
    picnic: prop((b) => { b.use('wood', '#e0a878'); for (let i = 0; i < 4; i++) b.box(-1.2, 0.74, -0.42 + i * 0.215, 1.2, 0.8, -0.24 + i * 0.215, 0.5); for (const s of [-1, 1]) { b.box(-1.2, 0.42, s * 0.78 - 0.14, 1.2, 0.48, s * 0.78 + 0.14, 0.5); b.box(s * 0.85 - 0.05, 0.36, -0.85, s * 0.85 + 0.05, 0.44, 0.85); for (const q of [-1, 1]) b.beam([s * 0.85, 0, q * 0.72], [s * 0.85, 0.76, q * 0.26], 0.09); } b.use('satin', '#d84040'); b.cyl(-0.4, 0.8, 0.05, 0.06, 0.18, 10); b.use('satin', '#f4f0e0'); b.cyl(0.35, 0.8, -0.05, 0.16, 0.02, 14); }),
    adirondack: prop((b) => { b.use('satin', '#2f7a50'); for (let i = 0; i < 6; i++) b.at(M.trs(0, 0.38, 0.35, 0, 0.18), () => b.box(-0.3, 0, -0.1 - i * 0.115, 0.3, 0.03, 0 - i * 0.115)); for (let i = 0; i < 6; i++) b.beam([-0.27 + i * 0.108, 0.26, -0.26], [-0.31 + i * 0.124, 1.06 - Math.abs(i - 2.5) * 0.05, -0.62], 0.095, 0.03); for (const s of [-1, 1]) { b.box(s * 0.38 - 0.08, 0.62, -0.42, s * 0.38 + 0.08, 0.66, 0.42); b.cbox(s * 0.38, 0, 0.32, 0.06, 0.62, 0.1); b.beam([s * 0.34, 0.36, 0.36], [s * 0.34, 0.03, -0.7], 0.06, 0.12); } }),
    mailbox: prop((b) => { b.use('oldwood', '#ffffff'); b.cbox(0, 0, 0, 0.13, 1.1, 0.13); b.beam([0, 0.75, -0.02], [0, 1.02, 0.3], 0.07); b.use('satin', '#1d1d22'); b.box(-0.15, 1.1, -0.25, 0.15, 1.3, 0.4); b.at(M.trs(0, 1.3, -0.25, 0, Math.PI / 2), () => b.tube([[0, 0, 0, 0.15], [0, 0.65, 0, 0.15]], 14)); b.use('satin', '#e02c34'); b.box(0.155, 1.28, 0.05, 0.175, 1.62, 0.1); b.box(0.155, 1.5, 0.05, 0.175, 1.62, 0.24); }),
    farmSign: prop((b) => { const G = '#1e7040'; b.use('satin', G); for (const s of [-1.1, 1.1]) { b.cbox(s, 0, 0, 0.17, 3.05, 0.17); b.ball(s, 3.12, 0, 0.13, 0.13, 0.13, 10, 8); } b.box(-1.25, 3.0, -0.2, 1.25, 3.12, 0.2); b.poly([[-1.05, 3.12, 0.14], [1.05, 3.12, 0.14], [0.55, 3.4, 0.14], [-0.55, 3.4, 0.14]]); b.poly([[1.05, 3.12, -0.14], [-1.05, 3.12, -0.14], [-0.55, 3.4, -0.14], [0.55, 3.4, -0.14]]); b.quad([-0.55, 3.4, 0.14], [0.55, 3.4, 0.14], [0.55, 3.4, -0.14], [-0.55, 3.4, -0.14]); b.quad([-1.05, 3.12, -0.14], [-1.05, 3.12, 0.14], [-0.55, 3.4, 0.14], [-0.55, 3.4, -0.14]); b.quad([1.05, 3.12, 0.14], [1.05, 3.12, -0.14], [0.55, 3.4, -0.14], [0.55, 3.4, 0.14]); b.box(-1.15, 0.52, -0.1, 1.15, 0.64, 0.1); b.box(-1.05, 0.64, -0.05, 1.05, 3.0, 0.05); b.use('farmSign', '#ffffff'); b.pic([-1, 0.66, 0.06], [1, 0.66, 0.06], [1, 2.98, 0.06], [-1, 2.98, 0.06]); b.pic([1, 0.66, -0.06], [-1, 0.66, -0.06], [-1, 2.98, -0.06], [1, 2.98, -0.06]); }),
    gatePost: prop((b) => { b.use('satin', '#f8f7f1'); b.cbox(0, -0.3, 0, 0.5, 1.95, 0.5); b.cbox(0, -0.3, 0, 0.62, 0.55, 0.62); b.cbox(0, 1.65, 0, 0.66, 0.1, 0.66); b.cbox(0, 1.75, 0, 0.42, 0.08, 0.42); b.ball(0, 2.04, 0, 0.24, 0.24, 0.24, 16, 12); }),
    lounger: prop(lounger),
    teakSet: prop((b) => { b.use('wood', '#d89c60'); for (let i = 0; i < 6; i++) b.box(-0.9, 0.7, -0.5 + i * 0.17, 0.9, 0.75, -0.35 + i * 0.17); legs4(b, 0.8, 0.42, 0.72, 0.08); for (const [x, z, a] of [[-0.5, 0.95, Math.PI], [0.5, 0.95, Math.PI], [-0.5, -0.95, 0], [0.5, -0.95, 0]]) b.at(M.trs(x, 0, z, a), () => { b.box(-0.24, 0.42, -0.2, 0.24, 0.47, 0.24); legs4(b, 0.21, 0.19, 0.43, 0.05); b.box(-0.24, 0.62, -0.24, 0.24, 1.0, -0.2, 2); for (const s of [-0.22, 0.22]) b.cbox(s, 0.42, -0.22, 0.05, 0.6, 0.05); }); }),
    teakBench: prop((b) => { b.use('wood', '#d89c60'); b.box(-0.85, 0.42, -0.2, 0.85, 0.48, 0.28); legs4(b, 0.78, 0.2, 0.44, 0.07); for (let i = 0; i < 12; i++) b.cbox(-0.77 + i * 0.14, 0.5, -0.2, 0.06, 0.42, 0.04); b.box(-0.88, 0.9, -0.24, 0.88, 1.0, -0.16); for (const s of [-0.85, 0.85]) { b.box(s - 0.04, 0.68, -0.22, s + 0.04, 0.73, 0.28); b.cbox(s, 0.42, 0.24, 0.06, 0.28, 0.06); } }),
    flagpole: prop((b) => { b.use('satin', '#f0f0f2'); b.cyl(0, 0, 0, 0.06, 6, 10, 0.035); b.use('shiny', '#f4cc48'); b.ball(0, 6.08, 0, 0.1, 0.1, 0.1, 12, 8); b.use('stone', '#ffffff'); b.cyl(0, 0, 0, 0.28, 0.14, 14, 0.22); }),
    // the flag itself: a grid, so the wind can ripple it
    flagCloth: prop((b) => { b.use('usflag', '#ffffff'); const n = 14, m = 5, R = []; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { b.a = i / n; R.push(b.v(i / n * 1.9, j / m * 1.0, Math.sin(i * 0.7) * 0.06 * i / n, 0, 0, 1, i / n, j / m)); } b.a = 0; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = R[j * (n + 1) + i], c = a + n + 1; b.tri(a, a + 1, c + 1); b.tri(a, c + 1, c); } }),
    brookSign: prop((b) => { b.use('oldwood', '#ffffff'); b.cbox(-0.35, 0, 0, 0.1, 1.15, 0.1); b.cbox(0.35, 0, 0, 0.1, 1.15, 0.1); b.box(-0.62, 0.62, 0.05, 0.62, 1.22, 0.11, 0.8); b.use('brookSign', '#ffffff'); b.pic([-0.62, 0.62, 0.115], [0.62, 0.62, 0.115], [0.62, 1.22, 0.115], [-0.62, 1.22, 0.115]); }),
    boulder: prop((b) => { b.use('satin', '#6c6e7a'); b.ball(0, 0.75, 0, 1.45, 1.15, 1.2, 24, 18, { col: (d) => V.mul(E.hex('#74767f'), 0.6 + E.noise(d[0] * 5 + 3, d[1] * 5 + d[2] * 6) * 0.8), def: (d, q) => { const n = 0.82 + E.noise(d[0] * 2.4 + 9, d[1] * 2.4 + d[2] * 3) * 0.34; return V.mul(q, n); }, tu: 3, tv: 2 }); }),
    shale: prop((b) => { const r = E.rng(9); for (let i = 0; i < 9; i++) { b.use('stone', ['#b04a3a', '#983c30', '#c05a44'][i % 3]); b.at(M.trs((r() - 0.5) * 0.7, i * 0.11, (r() - 0.5) * 0.5, r() * 0.7), () => b.cbox(0, 0, 0, 1.7 - i * 0.12, 0.13, 1.1 - i * 0.07, 0.02)); } }),
    coop: prop((b) => { // the run on the left, the red henhouse on the right; 9 wide, 3 deep
      b.use('redwood', '#ffffff'); b.box(5.4, 0, -2.8, 8.9, 2.1, -0.2, 0.55); b.poly([[8.9, 2.1, -0.2], [8.9, 2.1, -2.8], [8.9, 2.9, -1.5]], 0.5); b.poly([[5.4, 2.1, -2.8], [5.4, 2.1, -0.2], [5.4, 2.9, -1.5]], 0.5);
      slab(b, [-0.1, 2.02, 0.1], [9.15, 2.02, 0.1], [9.15, 2.98, -1.5], [-0.1, 2.98, -1.5], 0.06, 'metal', 0.8); slab(b, [9.15, 2.02, -3.1], [-0.1, 2.02, -3.1], [-0.1, 2.98, -1.5], [9.15, 2.98, -1.5], 0.06, 'metal', 0.8);
      b.use('white', '#fbfaf4'); for (const x of [5.4, 8.9]) b.cbox(x, 0, -0.17, 0.12, 2.1, 0.1); b.box(7.6, 0, -0.2, 8.5, 1.7, -0.13); b.use('redwood', '#ffffff'); b.box(7.68, 0.08, -0.2, 8.42, 1.62, -0.11, 0.6); b.use('white', '#fbfaf4'); b.beam([7.7, 0.12, -0.1], [8.4, 1.58, -0.1], 0.08, 0.03); b.box(6.02, 0.85, -0.2, 6.98, 1.65, -0.12); b.use('glass', '#ffffff'); b.pic([6.12, 0.95, -0.1], [6.88, 0.95, -0.1], [6.88, 1.55, -0.1], [6.12, 1.55, -0.1]);
      b.use('oldwood', '#ffffff'); for (const x of [0, 1.8, 3.6, 5.3]) { b.cbox(x, 0, -0.2, 0.1, 2.05, 0.1); b.cbox(x, 0, -2.8, 0.1, 2.05, 0.1); } b.box(0, 1.95, -0.25, 5.4, 2.05, -0.15); b.box(0, 0, -0.25, 5.4, 0.3, -0.15, 0.5); b.box(0, 0, -2.85, 5.4, 0.3, -2.75, 0.5); b.box(-0.05, 0, -2.8, 0.05, 0.3, -0.2, 0.5);
      b.use('wire', '#ffffff'); b.quad([0, 0.3, -0.2], [5.4, 0.3, -0.2], [5.4, 1.95, -0.2], [0, 1.95, -0.2], 3); b.quad([0, 0.3, -2.8], [5.4, 0.3, -2.8], [5.4, 1.95, -2.8], [0, 1.95, -2.8], 3); b.quad([0, 0.3, -2.8], [0, 0.3, -0.2], [0, 1.95, -0.2], [0, 1.95, -2.8], 3); b.use('hay', '#ffffff'); b.box(0.1, 0, -2.7, 5.4, 0.06, -0.3, 0.6); b.beam([1, 0.8, -2.5], [1, 0.8, -0.5], 0.07); b.beam([2.6, 1.2, -2.5], [2.6, 1.2, -0.5], 0.07);
    }),
    hutch: prop((b) => { // Daisy's house and its picket fence; 4.5 wide, 3 deep
      b.use('wood', '#e8b888'); b.box(0.9, 0.3, -2.4, 2.7, 1.35, -1.2, 0.8); b.poly([[0.9, 1.35, -1.2], [2.7, 1.35, -1.2], [1.8, 2.05, -1.2]], 0.8); b.poly([[2.7, 1.35, -2.4], [0.9, 1.35, -2.4], [1.8, 2.05, -2.4]], 0.8); slab(b, [0.7, 1.24, -1], [1.8, 2.12, -1], [1.8, 2.12, -2.6], [0.7, 1.24, -2.6], 0.07, 'redwood', 0.8); slab(b, [1.8, 2.12, -1], [2.9, 1.24, -1], [2.9, 1.24, -2.6], [1.8, 2.12, -2.6], 0.07, 'redwood', 0.8); legs4(b, 0, 0, 0, 0); b.use('wood', '#c89868'); for (const x of [1, 2.6]) for (const z of [-2.3, -1.3]) b.cbox(x, 0, z, 0.1, 0.32, 0.1); b.use('white', '#241a14'); b.at(M.trs(1.8, 0.62, -1.19), () => { b.box(-0.26, -0.3, 0, 0.26, 0.12, 0.02); b.ball(0, 0.12, 0, 0.26, 0.26, 0.02, 14, 8); }); b.use('satin', '#5a8ad0'); b.box(1.6, 0.33, -1.22, 2.0, 0.4, -1.12); b.use('wood', '#d8a878'); b.beam([1.8, 0.3, -1.2], [1.8, 0.02, -0.55], 0.5, 0.05);
      b.use('satin', '#fbfaf4'); const row = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / 0.19); b.beam([x0, 0.2, z0], [x1, 0.2, z1], 0.04, 0.06); b.beam([x0, 0.46, z0], [x1, 0.46, z1], 0.04, 0.06); const ya = Math.atan2(x1 - x0, z1 - z0) + Math.PI / 2; for (let i = 0; i <= n; i++) b.at(M.trs(E.lerp(x0, x1, i / n), 0, E.lerp(z0, z1, i / n), ya), () => { b.box(-0.05, 0, -0.02, 0.05, 0.6, 0.02); b.poly([[-0.05, 0.6, 0.02], [0.05, 0.6, 0.02], [0, 0.68, 0.02]]); b.poly([[0.05, 0.6, -0.02], [-0.05, 0.6, -0.02], [0, 0.68, -0.02]]); }); }; row(0.1, 0, 4.4, 0); row(0.1, -2.9, 4.4, -2.9); row(0.1, -2.9, 0.1, 0); row(4.4, -2.9, 4.4, 0); b.use('satin', '#d8a060'); b.cyl(3.5, 0, -2.2, 0.2, 0.12, 12); }),
    bridge: prop((b) => { const L = 8.6, n = 22; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, z = -L / 2 + t * L, y = Math.sin(t * Math.PI) * 0.35; b.use('wood', i % 2 ? '#d0a880' : '#bf9870'); b.box(-1.75, y, z - L / n / 2 + 0.02, 1.75, y + 0.13, z + L / n / 2 - 0.02, 0.5); } b.use('oldwood', '#e8d0b0'); for (const s of [-1, 1]) { for (let i = 0; i < 6; i++) { const t = i / 5, z = -L / 2 + 0.2 + t * (L - 0.4), y = Math.sin(t * Math.PI) * 0.35; b.cbox(s * 1.68, y - 0.9, z, 0.18, 2.0, 0.18); b.cbox(s * 1.68, y + 1.1, z, 0.24, 0.07, 0.24); if (i < 5) { const t2 = (i + 1) / 5, z2 = -L / 2 + 0.2 + t2 * (L - 0.4), y2 = Math.sin(t2 * Math.PI) * 0.35; b.beam([s * 1.68, y + 0.98, z], [s * 1.68, y2 + 0.98, z2], 0.1, 0.13); b.beam([s * 1.68, y + 0.55, z], [s * 1.68, y2 + 0.55, z2], 0.08, 0.1); } } b.beam([s * 1.45, -0.18, -L / 2], [s * 1.45, 0.2, 0], 0.2, 0.3); b.beam([s * 1.45, 0.2, 0], [s * 1.45, -0.18, L / 2], 0.2, 0.3); } }),
    bush: prop((b) => { const r = E.rng(31), C = ['#22501c', '#3c7a2c', '#78ac48'].map((c) => E.hex(c)); b.use('hedge', '#8ab070'); b.ball(0, 0.42, 0, 0.62, 0.5, 0.62, 10, 7, { tu: 3, tv: 2 }); b.use('leaf'); b.a = 0.25; for (let i = 0; i < 80; i++) { const d = rdir(r); if (d[1] < -0.35) continue; b.col(V.lerp(C[d[1] < 0.2 ? 0 : 1], C[d[1] < 0.2 ? 1 : 2], r())); leafCardAt(b, [d[0] * 0.62, 0.42 + d[1] * 0.5, d[2] * 0.62], 0.25, V.norm([d[0], d[1] + 0.3, d[2]]), V.norm(V.add(V.mul(rdir(r), 0.7), d)), r() * TAU); } }),
    bed: prop((b) => { b.use('oldwood', '#d8b890'); for (const s of [-1, 1]) { b.box(-1.4, 0, s * 0.62 - 0.05, 1.4, 0.36, s * 0.62 + 0.05, 0.6); b.box(s * 1.4 - 0.05, 0, -0.67, s * 1.4 + 0.05, 0.36, 0.67, 0.6); } b.use('dirt', '#7a5a40'); b.box(-1.36, 0, -0.6, 1.36, 0.3, 0.6, 0.5); const r = E.rng(17); b.use('leaf'); b.a = 0.3; for (let i = 0; i < 46; i++) { b.col(['#4c8a34', '#6cac44', '#3c7030'][i % 3]); card(b, [(r() - 0.5) * 2.5, 0.42 + r() * 0.16, (r() - 0.5) * 1], 0.2, [0, 1, 0], V.norm([r() - 0.5, 1, r() - 0.5])); } b.use('satin', '#e04830'); b.a = 0; for (let i = 0; i < 12; i++) b.ball((r() - 0.5) * 2.4, 0.46 + r() * 0.12, (r() - 0.5) * 0.9, 0.065, 0.065, 0.065, 7, 5); }),
    gift: prop((b) => { b.use('gift', '#ffffff'); for (let i = 0; i < 4; i++) b.at(M.ry(i * Math.PI / 2), () => b.pic([-0.24, 0, 0.24], [0.24, 0, 0.24], [0.24, 0.42, 0.24], [-0.24, 0.42, 0.24])); b.pic([-0.24, 0.42, 0.24], [0.24, 0.42, 0.24], [0.24, 0.42, -0.24], [-0.24, 0.42, -0.24]); b.use('satin', '#ffd84a'); for (const s of [-1, 1]) b.at(M.trs(s * 0.1, 0.49, 0, 0, 0, s * -0.4), () => b.ball(0, 0, 0, 0.13, 0.07, 0.06, 10, 6)); b.ball(0, 0.47, 0, 0.05, 0.05, 0.05, 8, 6); }),
    paper: prop((b) => { b.use('matte', '#fdf8e6'); b.at(M.trs(0, 0, 0, 0, 0, 0.12), () => { b.cbox(0, 0, 0, 0.34, 0.34, 0.03); b.use('matte', '#e6dcc0'); b.cbox(0, 0.0, 0.018, 0.34, 0.012, 0.006); b.cbox(0, 0, 0.018, 0.012, 0.34, 0.006); b.use('matte', '#fffdf4'); b.poly([[-0.17, 0.17, 0.02], [0.0, 0.02, 0.04], [0.17, 0.17, 0.02]]); b.use('satin', '#ff4a78'); for (const s of [-1, 1]) b.ball(s * 0.026, 0.02, 0.045, 0.034, 0.034, 0.012, 12, 8); b.at(M.trs(0, 0.0, 0.043, 0, 0, Math.PI / 4), () => b.cbox(0, 0, 0, 0.062, 0.062, 0.014)); }); }),
    tooth: prop((b) => { const o = [[-0.2, 0.12], [0, 0.07], [0.2, 0.12], [0.14, -0.02], [0.09, -0.15], [0.02, -0.3], [-0.05, -0.17], [-0.13, -0.02]], n = o.length; b.use('shiny', '#ffffff'); for (let i = 0; i < n; i++) { const j = (i + 1) % n, A = [...o[i], 0], B = [...o[j], 0]; b.poly([[0, -0.03, 0.085], B, A]); b.poly([[0, -0.03, -0.085], A, B]); } b.use('satin', '#c9bda8'); for (const s of [-1, 1]) b.at(M.trs(s * 0.1, 0.135, 0, 0, 0, s * 0.28), () => b.ball(0, 0, 0, 0.125, 0.055, 0.062, 14, 10)); }),
    heart: prop((b) => { b.use('shiny', '#ff2a44'); b.ball(0, 0, 0, 0.2, 0.2, 0.13, 18, 14, { def: (d) => { const a = Math.atan2(d[0], d[1]), t = Math.abs(a) / Math.PI, r = Math.hypot(d[0], d[1]); const x = 16 * Math.pow(Math.sin(a), 3) / 16, y = (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16; return [x * 0.2 * r, (y * 0.2 + 0.02) * r, d[2] * 0.11 * (1 - t * 0.2)]; } }); }),
    note: prop((b) => { b.use('lamp', '#ffc838'); b.at(M.trs(-0.08, -0.16, 0, 0, 0, 0.4), () => b.ball(0, 0, 0, 0.12, 0.085, 0.07, 10, 8)); b.beam([0.02, -0.14, 0], [0.02, 0.24, 0], 0.035); b.beam([0.02, 0.24, 0], [0.16, 0.1, 0], 0.05, 0.05); }),
  });
  // a stretch of split-rail fence along the road, and the X-braced one around the garden
  Md.railFence = (n, L) => { const b = new MB(), r = E.rng(n * 7 + 3); for (let i = 0; i <= n; i++) { b.use('oldwood', '#d8b48c'); b.at(M.trs(i * L, 0, 0, (r() - 0.5) * 0.15, 0, (r() - 0.5) * 0.04), () => b.cbox(0, -0.3, 0, 0.16, 1.45, 0.16, 0.6)); if (i < n) for (const y of [0.42, 0.88]) b.beam([i * L, y + (r() - 0.5) * 0.04, 0.05], [(i + 1) * L, y + (r() - 0.5) * 0.04, 0.05], 0.07, 0.15, 0.7); } return b.finish(); };
  Md.xFence = (n, L) => { const b = new MB(); for (let i = 0; i <= n; i++) { b.use('oldwood', '#c0a080'); b.cbox(i * L, -0.3, 0, 0.17, 1.75, 0.17, 0.6); if (i < n) { const a = i * L, c = a + L; b.beam([a, 1.32, 0], [c, 1.32, 0], 0.09, 0.12, 0.6); b.beam([a, 0.12, 0], [c, 0.12, 0], 0.09, 0.12, 0.6); b.beam([a, 0.14, 0.03], [c, 1.3, 0.03], 0.06, 0.1, 0.6); b.beam([a, 1.3, -0.03], [c, 0.14, -0.03], 0.06, 0.1, 0.6); b.use('wire', '#c8ccd0'); b.quad([a, 0.1, 0], [c, 0.1, 0], [c, 1.3, 0], [a, 1.3, 0], 2.4); } } return b.finish(); };
  Object.assign(Md, { slab, car, pane, prop, legs4, leaves, limb, umbrella, leafCardAt, rdir });
}());
