'use strict';
// The Bedminster property, laid out from the 2-D map: one map tile is 1.5 units.
// X(tile column), Z(tile row): south (the road) is +z, north (Brady Brook) is -z.

(function () {
  const { M, V, MB, Md, W } = E, TAU = Math.PI * 2, { box, post, put } = W, raw = W.raw3;
  const X = (t) => t * 1.5 - 45, Z = (t) => t * 1.5 - 42; W.HX = X; W.HZ = Z;

  // ================================================================ the lay of the land
  const boxD = (x, z, x0, z0, x1, z1) => Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1));
  const brookZ = (x) => Z(2 + 0.15 * (x + 45) / 1.5) + Math.sin(x * 0.16) * 0.7;
  const poolC = [30.2, 3.1];
  // the free-form swimming pool: how far out its edge is, at an angle
  const poolR = (a) => 3.9 + 0.75 * Math.cos(2 * a) - 0.55 * Math.sin(a) * Math.cos(a * 1) + 0.35 * Math.cos(3 * a + 0.6);
  const poolIn = (x, z, pad = 0) => { const dx = x - poolC[0], dz = (z - poolC[1]) / 0.72; return Math.hypot(dx, dz) < poolR(Math.atan2(dz, dx)) + pad; };
  const brookD = (x, z) => {
    let d = Math.abs(z - brookZ(x)) * 0.985 - 1.45; // from the water's edge
    const q = (Math.hypot((x + 33) / 6.6, (z + 36.6) / 4.3) - 1) * 4.4; d = Math.min(d, q);
    return Math.max(d, 1.9 - Math.hypot(x + 33, z + 37)); // (the island)
  };
  const lay = (x, z) => {
    let h = 0.1 + E.noise(x / 13 + 5, z / 13 + 9) * 0.75 + E.noise(x / 5, z / 5) * 0.12;
    const ex = Math.max(0, Math.abs(x) - 47), nz = Math.max(0, -z - 45), sz = Math.max(0, z - 43);
    h += (1 - Math.exp(-(ex + nz + sz * 0.6) / 22)) * (6 + E.noise(x / 17, z / 17) * 7);
    const d = Math.min(boxD(x, z, -31, -21, 37, 8.6), boxD(x, z, -14, 8, 28, 20), boxD(x, z, 4, -21, 22, 0));
    h = E.lerp(1, h, E.smooth(0, 5, d));
    if (x < -15 && z > 8 && z < 24) h = Math.min(h, E.lerp(1, 0.22, E.smooth(8.8, 9.4, z) * E.smooth(-15.5, -17, x)));
    h = E.lerp(0.02, h, E.smooth(2.4, 6.5, Math.abs(z - Z(54)))); // the road
    return h;
  };
  const terrain = (x, z) => {
    let h = lay(x, z);
    const d = brookD(x, z);
    if (d < 5) h = Math.min(h, E.lerp(-2, h, E.smooth(-1.9, 3.2, d)) + (d > 0 ? 0 : 0));
    if (d > 0 && h < W.WATER + 0.12) h = W.WATER + 0.12 * E.smooth(0, 0.6, d);
    return h;
  };
  // (what the ground is actually drawn at: like terrain(), but dug out under the pool)
  const drawn = (x, z) => terrain(x, z) - (poolIn(x, z, 0.5) ? 1.7 : 0);

  // no swimming
  const limit = (p, r, o) => {
    let hit = false;
    if (!o.fly) { // no swimming
      const onBridge = Math.abs(p[0] - 33) < 1.6 && p[2] > -31.6 && p[2] < -22.4;
      if (!onBridge) { for (let k = 0; k < 6; k++) { const d = W.brookD(p[0], p[2]); if (d > r * 0.7) break; const e = 0.1, gx = W.brookD(p[0] + e, p[2]) - d, gz = W.brookD(p[0], p[2] + e) - d, l = Math.hypot(gx, gz) || 1; p[0] += gx / l * (r * 0.7 - d); p[2] += gz / l * (r * 0.7 - d); hit = true; } }
      if (W.poolIn(p[0], p[2], r + 0.12)) { const a = Math.atan2((p[2] - poolC[1]) / 0.72, p[0] - poolC[0]), R = poolR(a) + r + 0.14; p[0] = poolC[0] + Math.cos(a) * R; p[2] = poolC[1] + Math.sin(a) * R * 0.72; hit = true; }
    }
    if (Math.abs(p[0]) > 44.5) { p[0] = Math.sign(p[0]) * 44.5; hit = true; }
    if (p[2] > 40.2) { p[2] = 40.2; hit = true; } if (p[2] < -41) { p[2] = -41; hit = true; }
    return hit;
  };

  // ================================================================ paint on the ground
  const paint = ({ R, A, D, L, soft, path, rect }) => {
    const road = [[21, 40], [21, 34], [20.9, 27], [19.6, 23], [19.5, 14], [19.5, 0], [19.6, -12], [20.4, -17.5], [24, -21], [29, -23], [33, -26], [33, -34], [33, -60]];
    W.drive = road;
    soft(R, 3, path(road));
    soft(A, 0.6, rect(-14.6, 12.3, 23.8, 19.2, 1.4)); soft(A, 0.6, rect(7.6, 8.6, 18.2, 13, 0.5)); soft(A, 0.3, rect(-90, Z(53) - 0.2, 90, Z(55) + 0.5, 0.1)); soft(A, 0.8, (x) => { x.beginPath(); x.moveTo(21, 38); x.lineTo(21, 36.4); x.stroke(); });
    const g = (x, z, r) => D.arc(x, z, r, 0, TAU);
    soft(D, 0.3, rect(-4.4, -15, 15, -13.7, 0.5)); soft(D, 0.3, rect(5.2, -14, 7, -6.3, 0.5)); soft(D, 0.3, rect(1.6, -13.4, 4.4, -8.6, 0.3)); soft(D, 0.3, rect(-2.8, -18.2, 6, -14.8, 0.3)); soft(D, 0.2, rect(9.2, -18, 13.4, -15, 0.3));
    for (const [x, z, r] of [[-23.3, 17.2, 1.1], [23, 38.7, 0.7], [-27.8, 13.7, 0.8], [0, 0, 0]]) { D.globalAlpha = 0.6; D.beginPath(); g(x, z, r); D.fill(); } D.globalAlpha = 1;
    // muddy banks
    D.globalAlpha = 0.55; D.lineWidth = 5.4; D.beginPath(); for (let x = -75; x <= 75; x += 2) D.lineTo(x, brookZ(x)); D.stroke(); D.beginPath(); D.ellipse(-33, -36.6, 7.6, 5.2, 0, 0, TAU); D.fill(); D.globalAlpha = 1;
    // where Dad mows
    L.fillRect(-44, -24, 88, 60); L.fillStyle = '#000'; for (const [x, z, r] of W.meadow) { L.globalAlpha = 0.8; L.beginPath(); L.ellipse(x, z, r * 1.15, r, 0, 0, TAU); L.fill(); }
  };
  // patches of tall grass and wildflowers, left unmowed: [x, z, radius]
  W.meadow = [[-32, 27, 6], [-13, 30.5, 6], [6, 27, 5.5], [33.5, 28, 5], [-37, 8, 4], [-36, -14, 5.5], [-18, -20, 5], [37.5, -12, 4.5], [-2, 33.5, 3.6]];

  function water() {
    const b = new MB(); b.use('water');
    const s = 0.75, id = {};
    for (let i = -100; i <= 100; i++) for (let j = -76; j <= -10; j++) {
      const x = i * s, z = j * s, d = W.WATER - W.terrain(x, z);
      if (W.brookD(x, z) > 1.8) continue;
      b.a = E.clamp(d / 1.1, 0, 1); const still = E.smooth(6, 3, Math.hypot((x + 33) / 1.2, z + 37)); id[i + ',' + j] = b.v(x, W.WATER, z, 0, 1, 0, -E.lerp(0.75, 0.12, still), -E.lerp(0.11, 0.05, still));
    }
    for (const k in id) { const [i, j] = k.split(',').map(Number), a = id[k], c = id[i + ',' + (j + 1)], d = id[(i + 1) + ',' + (j + 1)], e = id[(i + 1) + ',' + j]; if (c != null && d != null && e != null) { b.tri(a, c, d); b.tri(a, d, e); } }
    raw(b, { still: false });
    // stones in the brook, and the gravel bar
    const r = E.rng(44), g = new MB();
    for (let i = 0; i < 70; i++) { const x = -44 + r() * 88, z = brookZ(x) + (r() < 0.5 ? -1 : 1) * (1 + r() * 1.1), R = 0.14 + r() * r() * 0.5; if (Math.abs(x - 33) < 2.2 || Math.hypot(x + 33, z + 37) < 8) continue; const v = 0.35 + r() * 0.35; g.use('satin', [v, v * 0.95, v * 0.88]); g.at(M.trs(x, W.WATER - 0.02, z, r() * 6), () => g.ball(0, 0, 0, R, R * 0.55, R * 0.8, 9, 6, { def: (d, q) => V.mul(q, 0.8 + E.noise(d[0] * 3 + i, d[2] * 3 + d[1]) * 0.4) })); }
    for (let i = 0; i < 90; i++) { const x = X(48) + (r() - 0.5) * 2.6, z = brookZ(x) + 0.9 + (r() - 0.5) * 1.1, R = 0.06 + r() * 0.13, v = 0.5 + r() * 0.3; g.use('satin', [v, v * 0.94, v * 0.8]); g.ball(x, W.WATER + 0.02 + r() * 0.05, z, R, R * 0.6, R, 6, 4); }
    raw(g);
    // the swimming pool: tiled walls, a stone lip, and the deck around it
    const p = new MB(), n = 64, ring = (pad, y) => Array.from({ length: n + 1 }, (_, i) => { const a = i / n * TAU, R = poolR(a) + pad; return [poolC[0] + Math.cos(a) * R, y, poolC[1] + Math.sin(a) * R * 0.72]; });
    const lip = ring(0, 1.1), out = ring(0.42, 1.1), bot = ring(-0.5, -0.35), wl = ring(0.02, 0.86), T = 1.08;
    const strip = (A, B, up, su, sv) => { let u = 0; for (let i = 0; i < n; i++) { const L = V.len(V.sub(A[i + 1], A[i])); const nn = up || V.norm([poolC[0] - A[i][0], 0.2, (poolC[1] - A[i][2])]); const k = p.v(...A[i], ...nn, u * su, 0); p.v(...A[i + 1], ...nn, (u + L) * su, 0); p.v(...B[i + 1], ...nn, (u + L) * su, sv); p.v(...B[i], ...nn, u * su, sv); if (up) { p.tri(k, k + 1, k + 2); p.tri(k, k + 2, k + 3); } else { p.tri(k, k + 2, k + 1); p.tri(k, k + 3, k + 2); } u += L; } };
    p.use('satin', '#7fd0e4'); strip(lip, bot, null, 1, 1); p.use('satin', '#9ae0ee'); const c0 = p.v(poolC[0], -0.45, poolC[1], 0, 1, 0, 0, 0); const id2 = bot.map((q) => p.v(...q, 0, 1, 0, 0, 0)); for (let i = 0; i < n; i++) p.tri(c0, id2[i + 1], id2[i]);
    p.use('flag', '#fffaf0'); { const A = lip.map((q) => [q[0], T + 0.05, q[2]]), B = out.map((q) => [q[0], T + 0.05, q[2]]); strip(A, B, [0, 1, 0], 0.5, 0.2); const lo = lip.map((q) => [q[0], T - 0.12, q[2]]); strip(A, lo, null, 0.5, 0.1); strip(out.map((q) => [q[0], T - 0.1, q[2]]), B, null, 0.5, 0.1); }
    p.use('flag', '#f4ecd8'); { const D = Array.from({ length: n + 1 }, (_, i) => { const a = i / n * TAU; return [30.1 + Math.cos(a) * 6.6, T, 3.2 + Math.sin(a) * 5.1]; }); for (let i = 0; i < n; i++) { const q = [out[i], out[i + 1], D[i + 1], D[i]].map((v) => [v[0], T, v[2]]); const k = q.map((v) => p.v(...v, 0, 1, 0, v[0] * 0.3, v[2] * 0.3))[0]; p.tri(k, k + 1, k + 2); p.tri(k, k + 2, k + 3); } const lo = D.map((q) => [q[0], 0.7, q[2]]); for (let i = 0; i < n; i++) { p.quad(lo[i + 1], lo[i], D[i], D[i + 1], 0.4); } }
    raw(p);
    const w = new MB(); w.use('pool'); w.a = 0.6; const c = w.v(poolC[0], 0.9, poolC[1], 0, 1, 0, 0.05, 0.03), wi = ring(0, 0.9).map((q) => w.v(...q, 0, 1, 0, 0.05, 0.03)); for (let i = 0; i < n; i++) w.tri(c, wi[i + 1], wi[i]); raw(w, { still: false });
    W.box(30.1 - 6.6, 3.2 - 5.1, 30.1 + 6.6, 3.2 + 5.1, T, 0, { see: true, top: (x, z) => Math.hypot((x - 30.1) / 6.6, (z - 3.2) / 5.1) < 1 ? T : -9 });
  }

  // ================================================================ plants
  const PETAL = ['#e8386a', '#f07aa8', '#f8f4ec', '#f2a02c', '#b83ad0', '#e02c30', '#f8d048', '#ff8a70'];
  function plants() {
    const r = E.rng(101), T = W.terrain;
    // trees around the yard, from the map
    const oaks = [1, 2, 3, 4].map((i) => Md.oak(i, { h: 5.4 + i * 0.3 })), gold = [Md.oak(9, { h: 6, cols: ['#54702a', '#a4a43a', '#ecc850'] })];
    const tree = (m, x, z, s = 1, cr = 0.42) => { put(m, x, T(x, z) - 0.05, z, r() * TAU, { s }); post(x, z, cr * s); W.shade.push([x, z, 2.4 * s]); };
    W.shade.length = 0;
    [[8, 30], [5, 26], [24, 20], [14, 23], [0, 19], [0, 23], [0, 27], [0, 31], [56, 14], [58, 16], [56, 20], [58, 22], [56, 26], [58, 28], [56, 31], [58, 33], [8, 40], [9, 35], [15, 45], [28, 46], [38, 46], [47, 42], [6, 47], [18, 49], [33, 49], [57, 37], [57, 41], [57, 45], [0, 35], [0, 39], [0, 43], [0, 47]]
      .forEach(([x, y], i) => tree(i % 7 === 3 ? gold[0] : oaks[i % 4], X(x + 1) + (r() - 0.5), Z(y + 1.4) + (r() - 0.5), i === 1 ? 1.45 : 0.95 + r() * 0.3));
    const pink = Md.oak(21, { h: 4, s: 0.82, mat: 'blossom', cols: ['#c04a80', '#f088b4', '#ffd8e8'], size: 0.5, dens: 26 }), purple = Md.oak(22, { h: 4.1, s: 0.85, mat: 'blossom', cols: ['#6a48b0', '#a080e0', '#e0d0ff'], size: 0.5, dens: 26 });
    tree(pink, X(37), Z(43.4)); tree(pink, X(25), Z(44.4), 1.1); tree(purple, X(56), Z(30.4), 1.05);
    tree(Md.pine(1, 9), X(17), Z(20.5), 1, 0.35); tree(Md.pine(2, 8), X(47), Z(24.5), 1, 0.35);
    put(Md.bigTree(), X(27.05), T(X(27), Z(34.4)), Z(34.2)); post(X(27.05), Z(34.2), 0.95); W.shade.push([X(27), Z(34.2), 5]);
    // the woods along both banks of the brook
    for (let x = 0; x < 59; x += 2) { if (x >= 43 && x <= 54) continue; const c = 1 + x * 0.15; if (c >= 3.6) tree(oaks[(x >> 1) % 4], X(x + 1), Z(c - 2.4) - 0.6 + r() * 0.5, 0.9 + r() * 0.25); if ((x % 4 === 0 || x > 18) && (x < 3 || x > 12)) tree(x % 10 === 8 ? gold[0] : oaks[(x >> 1) % 4], X(x + 1), Z(c + 4.6) + 0.5 + r() * 0.5, 0.9 + r() * 0.25); }
    // ...and all the way around, past the fence
    const G = [[['#28541e', '#4c8832', '#94bc50'], 1], [['#345e22', '#62963a', '#b0c858'], 2], [['#4e6a24', '#94a038', '#e0c04a'], 3], [['#2a5a28', '#4a8a40', '#88b860'], 4]].map(([c, s]) => Md.wood(s, c));
    const woods = {};
    for (let i = 0; i < 560; i++) { const a = r() * TAU, q = 48 + r() * 26, x = Math.cos(a) * q * 1.12, z = Math.sin(a) * q * 1.05; const ok = Math.abs(x) > 47.5 || z < -45 || z > 46; if (!ok || Math.abs(x - 33) < 4 && z < 0 || W.brookD(x, z) < 1.6 || Math.abs(z - Z(54)) < 5 && Math.abs(x) < 63) continue; const k = Math.floor((a / TAU) * 14) + (q < 60 ? 'a' : 'b'); (woods[k] || (woods[k] = new MB())).add(G[i % 11 === 0 ? 2 : i % 4 === 2 ? 3 : i % 2], M.trs(x, T(x, z) - 0.2, z, r() * TAU, 0, 0, 0.85 + r() * 0.5), 0.85 + r() * 0.3); }
    for (const k in woods) raw(woods[k], { still: k.endsWith('a'), noShadow: k.endsWith('b') });
    // bushes: along the edges, under the big tree, by the doors, by the patio
    const bush = Md.bush(), B = (x, z, s = 1, solid = true) => { put(bush, x, T(x, z) - 0.05, z, r() * TAU, { s }); if (solid) post(x, z, 0.52 * s, T(x, z) + 0.85 * s, -9); };
    for (let i = 0; i < 74; i++) { const s = i % 2 ? 1 : -1, z = -40 + r() * 76; if (W.brookD(s * 46.2, z) > 1) B(s * (46 + r() * 2), z, 1 + r() * 1.1, false); }
    for (let i = 0; i < 40; i++) { const x = -44 + r() * 88; if (Math.abs(x - 33) > 4) B(x, brookZ(x) - 5.5 - r() * 3, 0.8 + r() * 0.8, false); }
    for (const x of [20.4, 21.4]) B(X(x) , Z(34.6), 1.05); for (const x of [24.5, 25.5]) B(X(x) - 0.1, Z(34.55), 0.95); B(X(26.4), Z(35.7), 0.9); B(X(27.7), Z(35.75), 0.95);
    for (let i = 0; i < 4; i++) B(-24.8 + i * 1.35, 14.3, 0.92); B(-29.6, 12, 1);

    // Mom's dahlias: rows and rows, every color
    const d = new MB(), bloom = (x, z, h, c, s) => { const y = T(x, z); d.use('leaf', '#4a8434'); d.a = 0; const a = r() * TAU; d.a = 0.15; Md.card(d, [x, y + h * 0.5, z], 0.2, [0, 1, 0], [0, 1, 0], 0.17, h * 0.42); d.use('satin', '#4a7a34'); d.a = 0; d.tube([[x, y, z, 0.018], [x + 0.03, y + h, z, 0.012]], 4, { cap0: false, cap1: false }); d.use('dahlia', c); d.a = 0.3; const n = V.norm([Math.sin(a) * 0.5, 1, 0.75 + Math.cos(a) * 0.3]); Md.card(d, [x + 0.03, y + h, z], s, n, V.norm(V.cross(n, [1, 0, 0]).map((v) => -v))); d.a = 0; };
    for (let j = 0; j < 7; j++) for (let i = 0; i < 9; i++) bloom(1.8 + i * 0.31, -13.1 + j * 0.72 + (r() - 0.5) * 0.2, 0.55 + r() * 0.3, PETAL[(j + (i > 4 ? 3 : 0)) % 8], 0.17 + r() * 0.07);
    for (let i = 0; i < 26; i++) bloom(-5.2 + i * 0.37, -6.85 + (r() - 0.5) * 0.3, 0.4 + r() * 0.3, PETAL[i % 8], 0.15 + r() * 0.06);
    for (let i = 0; i < 24; i++) bloom(7.6 + i * 0.36, -6.9 + (r() - 0.5) * 0.3, 0.4 + r() * 0.3, PETAL[(i * 3) % 8], 0.15 + r() * 0.06);
    raw(d);

    // wildflowers, and lawn everywhere there isn't something else
    const lawn = {}, cell = (x, z) => { const k = Math.floor((x + 48) / 12) + ',' + Math.floor((z + 48) / 12); return lawn[k] || (lawn[k] = new MB()); };
    const open = (x, z) => { const g = W.garage, h = W.house; if (x > g[0] - 0.3 && x < g[0] + 10.8 && z > g[1] - 9.3 && z < g[1] + 0.3 || x > h[0] + 1 && x < h[0] + 22.6 && z > h[2] - 10.2 && z < h[2] + 0.1 && !(x > h[0] + 17 && z > h[2] - 0.5)) return false; const s = W.surf(x, z); return s[0] + s[1] + s[2] < 0.25 && W.brookD(x, z) > 0.8 && !W.poolIn(x, z, 0.6) && Math.hypot((x - 30.1) / 6.8, (z - 3.2) / 5.3) > 1 && W.ground(x, z, 99, 99) < T(x, z) + 0.05; };
    W.open = open;
    const gA = E.hex('#689a48'), gB = E.hex('#94b85e');
    for (let i = 0; i < 26000; i++) {
      const x = -46 + r() * 92, z = -42 + r() * 78; if (!open(x, z)) continue;
      const b = cell(x, z), a = r() * Math.PI, h = 0.08 + r() * 0.12, w = 0.24 + r() * 0.2, st = Math.sin(x * Math.PI / 3) > 0 ? 1.08 : 0.9, y = T(x, z);
      b.use('lawn', V.mul(V.lerp(gA, gB, r()), st * 2.1)); const c = Math.cos(a) * w, s = Math.sin(a) * w;
      const k = b.v(x - c, y - 0.02, z - s, 0, 1, 0, 0, 0); b.v(x + c, y - 0.02, z + s, 0, 1, 0, 1, 0); b.a = 0.5; b.v(x + c, y + h, z + s, 0, 1, 0, 1, 1); b.v(x - c, y + h, z - s, 0, 1, 0, 0, 1); b.a = 0; b.tri(k, k + 1, k + 2); b.tri(k, k + 2, k + 3);
    }
    const fl = (x, z, c, s) => { const b = cell(x, z), y = T(x, z), h = 0.2 + r() * 0.22; b.use('flower', c); b.a = 0.5; const n = V.norm([(r() - 0.5) * 0.7, 1, (r() - 0.5) * 0.7 + 0.25]); Md.card(b, [x, y + h, z], s, n, V.norm(V.cross(n, [1, 0, 0]).map((v) => -v))); b.a = 0; };
    for (let i = 0; i < 620; i++) { const m = W.meadow[i % W.meadow.length], a = r() * TAU, q = Math.sqrt(r()) * m[2] * 1.35, x = m[0] + Math.cos(a) * q, z = m[1] + Math.sin(a) * q; if (open(x, z)) fl(x, z, ['#ffffff', '#ffe23c', '#f8a0d0', '#c8a0ff', '#ffffff'][i % 5], 0.08 + r() * 0.06); }
    for (const k in lawn) raw(lawn[k], { still: false, far: 40, noShadow: true });

    // tall grass you can whack: each clump remembers its corners, so it can be cut down
    for (const [mx, mz, mr] of W.meadow) {
      const b = new MB(), mine = []; b.use('blades');
      for (let i = 0; i < mr * mr * 4.2; i++) {
        const a = r() * TAU, q = Math.sqrt(r()) * mr, x = mx + Math.cos(a) * q, z = mz + Math.sin(a) * q; if (!open(x, z) || W.shade.some((t) => Math.hypot(t[0] - x, t[1] - z) < 0.7)) continue;
        const y = T(x, z), h = 0.62 + r() * 0.4, i0 = b.count, col = V.lerp(E.hex('#5a9432'), E.hex('#c4cc62'), r() * 0.75);
        b.col(col);
        for (let k = 0; k < 3; k++) { const t = a + k * 1.05, w = 0.36, c = Math.cos(t) * w, s = Math.sin(t) * w, v = b.v(x - c, y - 0.05, z - s, 0, 1, 0, 0, 0); b.v(x + c, y - 0.05, z + s, 0, 1, 0, 1, 0); b.a = 1; b.v(x + c * 1.15, y + h, z + s * 1.15, 0, 1, 0, 1, 1); b.v(x - c * 1.15, y + h, z - s * 1.15, 0, 1, 0, 0, 1); b.a = 0; b.tri(v, v + 1, v + 2); b.tri(v, v + 2, v + 3); }
        mine.push({ x, y, z, i0, n: 12, col });
      }
      const mesh = E.mesh(b.k, 'blades', false, true); W.items.push({ mesh, m: null, still: false, far: 60 }); for (const c of mine) { c.mesh = mesh; W.tall.push(c); }
    }
  }  // ================================================================ everything that got built
  function build() {
    const T = W.terrain, HX = X(11), HZ = Z(34), at = (n, tx, tz, ry, o) => { const x = X(tx), z = Z(tz); put(Md[n](), x, W.ground(x, z), z, ry, o); return [x, z]; };
    put(Md.house(), HX, 1, HZ); W.house = [HX, 1, HZ];
    // walls you can't walk through (the porch stays open)
    const h = (a, b, c, d) => box(HX + a, HZ + b, HX + c, HZ + d); h(1.12, -8, 2.2, 0); h(2.2, -9.5, 12.3, -1.9); h(4.4, -1.9, 8.9, -1.3); h(12.28, -10, 16.95, 0.25); h(16.9, -6.6, 22.45, -0.6); h(-0.05, -3.3, 1.2, -0.75); h(1.1, -11.4, 5.7, -8);
    for (const x of [25, 95, 129.4]) post(HX + x * 1.5 / 16, HZ + 0.35, 0.12); box(HX + 2.2, HZ - 1.9, HX + 12.3, HZ + 0.02, 1.02, -9);
    put(Md.patio(10.6, 4.4, 0.85), X(12) - 0.1, 0.17, HZ); const px = X(12) - 0.1; W.patio = [px, HZ];
    box(px, HZ - 0.1, px + 10.6, HZ + 4.4, 1.02, -9, { see: true }); box(px + 1.6, HZ + 3.98, px + 10.6, HZ + 4.45, 1.45); box(px + 10.2, HZ + 0.6, px + 10.65, HZ + 4.4, 1.45); for (let i = 0; i < 4; i++) box(px + 0.1, HZ + 4.4, px + 1.5, HZ + 4.4 + 0.35 * (i + 1), 0.82 - i * 0.2, -9, { see: true });
    put(Md.garage(), X(35), 1, Z(34)); { const gx = X(35), gz = Z(34); for (const [a, c] of [[0, 3.95], [6.55, 10.5]]) box(gx + a, gz - 0.25, gx + c, gz); box(gx, gz - 9, gx + 0.2, gz); box(gx + 10.3, gz - 9, gx + 10.5, gz); box(gx, gz - 9, gx + 10.5, gz - 7.7); box(gx + 1, gz - 8.5, gx + 2.1, gz - 7.4); box(gx, gz - 4, gx + 10.5, gz - 9, 9, 3.6); W.garage = [gx, gz]; box(gx + 3.95, gz - 9, gx + 6.55, gz, 9, 3.4); }
    put(Md.poolHouse(), X(44) - 0.1, 1.0, Z(33)); box(X(44) - 0.15, Z(33) - 4.55, X(44) + 2.95, Z(33) - 1.4); for (const x of [0, 2.8]) post(X(44) + x, Z(33), 0.1); post(X(44) + 0.75, Z(33) - 0.7, 0.4, 2.2);

    // the yard
    let q = at('grill', 13.6, 34.7, 0); post(...q, 0.5, 2.2); q = at('umbrellaNavy', 15.6, 35.2); post(...q, 0.2); q = at('woodStack', 18.2, 34.45); box(q[0] - 0.6, q[1] - 0.25, q[0] + 0.6, q[1] + 0.25, 1.8);
    q = at('firePit', 14.5, 39.5); post(...q, 0.85, 0.8); q = at('lawnSet', 17, 38.7, 0.3); post(...q, 0.95, 1.1); q = at('sawhorses', 6.5, 38.7, 0.12); box(q[0] - 1.6, q[1] - 0.6, q[0] + 1.6, q[1] + 0.6, 1.3);
    q = at('flagpole', 12.5, 41.6); post(...q, 0.2); W.flag = { mesh: Md.flagCloth()[0], m: M.trs(q[0] + 0.05, T(...q) + 4.85, q[1], 0.25), still: false }; W.items.push(W.flag);
    q = at('adirondack', 7.4, 27.6, 0.5); post(...q, 0.5, 2);
    q = [X(21), Z(38.6)]; put(Md.suv(), q[0], T(...q), q[1], 0.05); box(q[0] - 1, q[1] - 2.2, q[0] + 1, q[1] + 2.2, 2.7); q = [X(45), Z(37.7)]; put(Md.truck(), q[0], T(...q), q[1], -0.06); box(q[0] - 1.05, q[1] - 2.55, q[0] + 1.05, q[1] + 2.6, 2.8);
    q = at('woodRack', 29.5, 34.5); box(q[0] - 2.2, q[1] - 0.36, q[0] + 2.2, q[1] + 0.36, 2.4); q = at('woodRack', 32.6, 34.5); box(q[0] - 2.2, q[1] - 0.36, q[0] + 2.2, q[1] + 0.36, 2.4); q = at('woodPile', 32, 35.7); post(...q, 0.85, 1.4); q = at('hoop', 34.35, 35); post(...q, 0.4);
    put(Md.lounger(), X(49.6), 1.08, Z(26.85), 0); post(X(49.6), Z(26.85), 0.55, 1.9); put(Md.lounger(), X(51.4), 1.08, Z(26.85), 0); post(X(51.4), Z(26.85), 0.55, 1.9); put(Md.marketUmbrella(), X(50.5), 1.08, Z(26.6)); post(X(50.5), Z(26.6), 0.1);
    put(Md.teakSet(), X(49.8), 1.08, Z(32.75)); post(X(49.8), Z(32.75), 1.05, 2); put(Md.marketUmbrella(), X(49.8), 1.08, Z(32.75)); q = at('teakBench', 53.4, 33.9, Math.PI - 0.4); post(...q, 0.8, 1.9);
    q = at('picnic', 30, 24.7); box(q[0] - 1.3, q[1] - 0.95, q[0] + 1.3, q[1] + 0.95, 1.85);
    // the garden
    const fx = X(26) + 0.4, fz0 = Z(15) + 0.5, fz1 = Z(24) - 0.9, fw = 21.5; put(Md.xFence(9, fw / 9), fx, 1, fz0); box(fx, fz0 - 0.12, fx + fw, fz0 + 0.12, 2.4, -9, { see: true });
    for (const x of [fx, fx + fw]) { put(Md.xFence(5, (fz1 - fz0) / 5), x, 1, fz0, -Math.PI / 2); box(x - 0.12, fz0, x + 0.12, fz1, 2.4, -9, { see: true }); }
    put(Md.xFence(4, (5.1 - fx) / 4), fx, 1, fz1); box(fx, fz1 - 0.12, 5.1, fz1 + 0.12, 2.4, -9, { see: true }); put(Md.xFence(4, (fx + fw - 7.1) / 4), 7.1, 1, fz1); box(7.1, fz1 - 0.12, fx + fw, fz1 + 0.12, 2.4, -9, { see: true });
    W.pen = [fx + 0.7, -14.9, fx + fw - 0.7, fz1 - 0.6];
    put(Md.coop(), X(28), 1, Z(18)); box(X(28), Z(18) - 3, X(28) + 9, Z(18) - 0.1, 4); put(Md.hutch(), X(36) - 0.3, 1, Z(18)); box(X(36) - 0.3, Z(18) - 3, X(36) + 4.2, Z(18) + 0.05, 1.7, -9, { see: true });
    for (const [x, z] of [[29, 19.7], [29, 21.9], [38, 19.7], [38, 21.9]]) { q = at('bed', x, z); box(q[0] - 1.45, q[1] - 0.7, q[0] + 1.45, q[1] + 0.7, 1.4, -9, { see: true }); }
    // out by the road
    q = at('mailbox', 46.6, 51.6, Math.PI); post(...q, 0.25, 1.7); q = at('farmSign', 40.6, 50.6, 0.12); box(q[0] - 1.2, q[1] - 0.3, q[0] + 1.2, q[1] + 0.3); for (const x of [42.5, 45.5]) { q = at('gatePost', x, 52.5); post(...q, 0.38, 2.4); }
    const F = (tx, n) => { const x = X(tx); for (let i = 0; i < n; i += 4) { const k = Math.min(4, n - i), xx = x + i * 2; put(Md.railFence(k, 2), xx, T(xx + k, Z(52.5)), Z(52.5)); } box(x, Z(52.5) - 0.15, x + n * 2, Z(52.5) + 0.15, 1.5, -9, { see: true }); };
    F(0, 31); F(46.5, 10); box(-46, Z(52.5) - 0.15, X(42.3), Z(52.5) + 0.15, 1.5, -9, { see: true });
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const z = -34 + i * 8; if (W.brookD(s * 45.4, z + 4) < 5) continue; put(Md.railFence(4, 2), s * 45.4, T(s * 45.4, z + 4), z, -Math.PI / 2); }
    // Brady Brook
    put(Md.bridge(), 33, -0.12, -27); const by = (x, z) => -0.12 + 0.13 + Math.sin(E.clamp((z + 31.3) / 8.6, 0, 1) * Math.PI) * 0.35; box(31.4, -31.3, 34.6, -22.7, 0.4, -9, { see: true, top: by }); for (const s of [-1, 1]) box(33 + s * 1.68 - 0.12, -31.3, 33 + s * 1.68 + 0.12, -22.7, 1.5, -9, { see: true });
    q = at('brookSign', 53.6, 12.4, -0.3); post(...q, 0.3, 1.6); q = at('boulder', 45.4, 12, 0.6); post(...q, 1.3); put(Md.shale(), -33, W.terrain(-33, -37) - 0.05, -37);
    // the double yellow line
    const y = new MB(); y.use('satin', '#e8b83c'); for (const o of [-0.12, 0.12]) for (let x = -75; x < 75; x += 2) y.quad([x, T(x, 39.6) + 0.02, 39.6 + o + 0.05], [x + 2, T(x + 2, 39.6) + 0.02, 39.6 + o + 0.05], [x + 2, T(x + 2, 39.6) + 0.02, 39.6 + o - 0.05], [x, T(x, 39.6) + 0.02, 39.6 + o - 0.05]); raw(y, { still: false });
    // the brick walk to the side door
    const w = new MB(); w.use('brick', '#ffffff'); w.box(X(23), 0.9, HZ + 0.1, X(24.2), 1.035, Z(36.4), 0.55); raw(w);
  }
  // ================================================================ time of day
  const H = E.hex, sun = W.sun;
  const times = {
    // a clear fall afternoon (the sun is over by the chimney end)
    day: { sun: sun(-52, 43), sunC: [2.15, 1.86, 1.36], skyA: [0.42, 0.55, 0.80], gndA: [0.27, 0.27, 0.19], fog: [0.50, 0.68, 0.86], fogSun: [0.95, 0.88, 0.72], fogR: [34, 120], zen: [0.07, 0.24, 0.66], hor: [0.48, 0.70, 0.93], cloudL: [1.25, 1.2, 1.14], cloudD: [0.52, 0.63, 0.80], sunD: [1.6, 1.4, 1.1], cov: [0.5], expo: 0.80, bloom: 0.1, bloomT: 1.6, sat: 1.0, rays: 0.12, lamp: 0.05 },
    // golden hour, from the family's sunset photo
    gold: { sun: sun(-74, 11), sunC: [2.6, 1.4, 0.62], skyA: [0.74, 0.60, 0.82], gndA: [0.46, 0.32, 0.22], fog: [0.92, 0.50, 0.32], fogSun: [1.7, 0.86, 0.32], fogR: [22, 100], zen: [0.18, 0.22, 0.52], hor: [1.05, 0.50, 0.30], cloudL: [1.7, 0.92, 0.55], cloudD: [0.52, 0.34, 0.46], sunD: [2.6, 1.5, 0.7], cov: [0.44], expo: 0.9, bloom: 0.2, bloomT: 1.8, sat: 1.12, rays: 0.42, lamp: 1.5 },
    // after: the sky from the garden photo
    dusk: { sun: sun(-80, 9), sunC: [1.7, 0.85, 0.62], skyA: [0.50, 0.50, 0.92], gndA: [0.26, 0.22, 0.27], fog: [0.40, 0.31, 0.46], fogSun: [1.1, 0.48, 0.3], fogR: [18, 90], zen: [0.05, 0.07, 0.25], hor: [0.72, 0.34, 0.34], cloudL: [1.05, 0.5, 0.42], cloudD: [0.22, 0.20, 0.36], sunD: [1.2, 0.6, 0.4], cov: [0.42], expo: 1.0, bloom: 0.24, bloomT: 1.5, sat: 1.1, rays: 0.25, lamp: 2.6 },
  };
  W.area('home', { plan: () => { const [hx, , hz] = W.house, [gx, gz] = W.garage; return [[hx + 1, hz - 9.5, hx + 12.3, hz, '#8a8e9c'], [hx + 12.3, hz - 10, hx + 17, hz + 0.2, '#9a9eac'], [hx + 17, hz - 6.6, hx + 22.5, hz - 0.6, '#8a8e9c'], [gx, gz - 9, gx + 10.5, gz, '#4e7c66'], [21, 3, 24, 6.2, '#8a8e9c'], [-3, -18, 6, -15, '#c04838']]; },
    tex: ['gravel', 'asphalt', 'dirt'], terrain, brookD, poolIn, limit, times, time: 'day', build() { W.splat(paint); build(); W.index(); W.groundMesh(drawn); water(); W.index(); plants(); } });
}());
