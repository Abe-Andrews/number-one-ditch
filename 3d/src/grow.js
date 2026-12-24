'use strict';
// Planting an area: trees, bushes, woods around the edge, grass blades, flowers, tall grass to whack.

(function () {
  const { M, V, MB, Md, W } = E, TAU = Math.PI * 2, { put, post } = W, raw = W.raw3;
  const spin = E.rng(404), cache = {};
  const model = W.model = (n, ...a) => { const k = n + a.join(); return cache[k] || (cache[k] = Md[n](...a)); };
  // put a model on the ground; solid: a radius, or [half width, half depth] (before turning by quarters)
  W.at = (n, x, z, ry = 0, solid, o = {}) => { const y = o.y == null ? W.ground(x, z) : o.y; const m = put(typeof n === 'string' ? model(n) : n, x, y, z, ry, o); if (solid != null) { const top = y + (o.top || 9); if (Array.isArray(solid)) { const t = Math.abs(Math.sin(ry)) > 0.7, [a, c] = t ? [solid[1], solid[0]] : solid; W.box(x - a, z - c, x + a, z + c, top, -9, o.see ? { see: true } : null); } else { const c = post(x, z, solid, top); if (o.see) c.see = true; } } return m; };
  W.tree = (m, x, z, s = 1, cr = 0.42, col) => { put(m, x, W.terrain(x, z) - 0.05, z, spin() * TAU, { s }); if (cr) post(x, z, cr * s); W.shade.push([x, z, 2.4 * s, col]); };
  W.bush = (n, x, z, s = 1, solid = true) => { put(model(n), x, W.terrain(x, z) - 0.05, z, spin() * TAU, { s }); if (solid) { const c = post(x, z, 0.46 * s, W.terrain(x, z) + 0.85 * s, -9); c.see = true; } };
  // a deep ring of merged trees: ok(x, z) says where they may stand
  W.ring = (seed, n, r0, r1, ok, cols) => {
    const r = E.rng(seed), G = (cols || [['#28541e', '#4c8832', '#94bc50'], ['#345e22', '#62963a', '#b0c858'], ['#23502c', '#3f7f40', '#7cac5c'], ['#2a5a28', '#4a8a40', '#88b860']]).map((c, i) => Md.wood(i + 1 + seed % 5, c)), w = {};
    for (let i = 0; i < n; i++) { const a = r() * TAU, q = r0 + r() * (r1 - r0), x = Math.cos(a) * q, z = Math.sin(a) * q; if (!ok(x, z)) continue; const k = Math.floor(a / TAU * 14) + (q < r0 + (r1 - r0) * 0.45 ? 'a' : 'b'); (w[k] || (w[k] = new MB())).add(G[i % G.length], M.trs(x, W.terrain(x, z) - 0.2, z, r() * TAU, 0, 0, 0.9 + r() * 0.55), 0.85 + r() * 0.3); }
    for (const k in w) raw(w[k], { still: k.endsWith('a'), noShadow: k.endsWith('b') });
  };
  // blades of grass over a rectangle, and flowers scattered in it
  W.lawn = ([x0, z0, x1, z1], n, open, o = {}) => {
    const r = E.rng(o.seed || 11), cells = {}, cell = (x, z) => { const k = Math.floor(x / 12) + ',' + Math.floor(z / 12); return cells[k] || (cells[k] = new MB()); }, gA = E.hex(o.a || '#689a48'), gB = E.hex(o.b || '#94b85e'), T = W.terrain;
    for (let i = 0; i < n; i++) {
      const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0); if (!open(x, z)) continue;
      const b = cell(x, z), a = r() * Math.PI, h = (0.08 + r() * 0.12) * (o.h || 1), w = 0.24 + r() * 0.2, y = T(x, z), c = Math.cos(a) * w, s = Math.sin(a) * w;
      b.use('lawn', V.mul(V.lerp(gA, gB, r()), 2.05)); const k = b.v(x - c, y - 0.02, z - s, 0, 1, 0, 0, 0); b.v(x + c, y - 0.02, z + s, 0, 1, 0, 1, 0); b.a = 0.5; b.v(x + c, y + h, z + s, 0, 1, 0, 1, 1); b.v(x - c, y + h, z - s, 0, 1, 0, 0, 1); b.a = 0; b.tri(k, k + 1, k + 2); b.tri(k, k + 2, k + 3);
    }
    for (const [cx, cz, R, m] of o.flowers || []) for (let i = 0; i < m; i++) { const a = r() * TAU, q = Math.sqrt(r()) * R, x = cx + Math.cos(a) * q, z = cz + Math.sin(a) * q; if (!open(x, z)) continue; const b = cell(x, z), y = T(x, z), h = 0.16 + r() * 0.2, N = V.norm([(r() - 0.5) * 0.7, 1, (r() - 0.5) * 0.7 + 0.25]); b.use('flower', ['#ffffff', '#ffe23c', '#f8a0d0', '#c8a0ff', '#ffffff'][i % 5]); b.a = 0.5; Md.card(b, [x, y + h, z], 0.07 + r() * 0.05, N, V.norm(V.cross(N, [1, 0, 0]).map((v) => -v))); b.a = 0; }
    for (const k in cells) raw(cells[k], { still: false, far: 40, noShadow: true });
  };
  // tall grass you can whack: patches are [x, z, radius]
  W.tallGrass = (list, open) => {
    const r = E.rng(77);
    for (const [mx, mz, mr] of list) {
      const b = new MB(), mine = []; b.use('blades');
      for (let i = 0; i < mr * mr * 4.2; i++) {
        const a = r() * TAU, q = Math.sqrt(r()) * mr, x = mx + Math.cos(a) * q, z = mz + Math.sin(a) * q; if (!open(x, z) || W.shade.some((t) => Math.hypot(t[0] - x, t[1] - z) < 0.7)) continue;
        const y = W.terrain(x, z), h = 0.6 + r() * 0.4, i0 = b.count, col = V.lerp(E.hex('#5a9432'), E.hex('#b4c85c'), r() * 0.75); b.col(col);
        for (let k = 0; k < 3; k++) { const t = a + k * 1.05, w = 0.36, c = Math.cos(t) * w, s = Math.sin(t) * w, v = b.v(x - c, y - 0.05, z - s, 0, 1, 0, 0, 0); b.v(x + c, y - 0.05, z + s, 0, 1, 0, 1, 0); b.a = 1; b.v(x + c * 1.15, y + h, z + s * 1.15, 0, 1, 0, 1, 1); b.v(x - c * 1.15, y + h, z - s * 1.15, 0, 1, 0, 0, 1); b.a = 0; b.tri(v, v + 1, v + 2); b.tri(v, v + 2, v + 3); }
        mine.push({ x, y, z, i0, n: 12, col });
      }
      if (!mine.length) continue; const mesh = E.mesh(b.k, 'blades', false, true); W.items.push({ mesh, m: null, still: false, far: 60 }); for (const c of mine) { c.mesh = mesh; W.tall.push(c); }
    }
  };
  // a flat patch of something laid over the ground, following it (sand traps, putting greens): r(angle) is its edge
  W.patch = (mat, col, x, z, r, lift = 0.02, t = 0.35, o) => { const b = new MB(), n = 56, m = 12, id = []; b.use(mat, col); for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const a = i / n * TAU, [rx, rz] = r(a), k = j / m, px = x + Math.cos(a) * rx * k, pz = z + Math.sin(a) * rz * k, y = W.terrain(px, pz) + lift * (1 - k ** 9) + 0.012 * k ** 9, e = 0.3; const N = V.norm([W.terrain(px - e, pz) - W.terrain(px + e, pz), 2 * e, W.terrain(px, pz - e) - W.terrain(px, pz + e)]); id.push(b.v(px, y, pz, ...N, px * t, pz * t)); } for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, c = a + n + 1; b.tri(id[a], id[c + 1], id[c]); b.tri(id[a], id[a + 1], id[c + 1]); } raw(b, o); };
}());
