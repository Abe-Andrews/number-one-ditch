'use strict';
// The world, whichever part of it Nate is in: what's solid, how high the ground is, the paint on
// the ground, and the light. Each place (an "area") is described in its own file with W.area().
// South is +z, north is -z.

(function () {
  const { M, V, MB, Md } = E, TAU = Math.PI * 2;
  const W = E.W = { WATER: -0.85, areas: {}, built: {}, cur: null, a: null, def: {} };
  // Fields that belong to one area, swapped in when Nate gets there
  const OWN = ['items', 'col', 'spots', 'tall', 'shade', 'lights'];
  W.area = (id, def) => { W.areas[id] = Object.assign({ id }, def); };
  W.load = (id) => {
    const d = W.def = W.areas[id]; let a = W.built[id]; const fresh = !a; if (fresh) { a = W.built[id] = { grid: {} }; for (const k of OWN) a[k] = []; }
    W.a = a; W.cur = id; for (const k of OWN) W[k] = a[k]; grid = a.grid;
    W.terrain = d.terrain || (() => 0); W.brookD = d.brookD || (() => 99); W.poolIn = d.poolIn || (() => false); W.surf = a.surf || d.surf || (() => [0, 0, 0]); W.ter = d.tex || ['gravel', 'asphalt', 'dirt']; W.arena = null; W.times = d.times; W.now = W.fin = null;
    if (fresh) { d.build(); W.index(); } E.X.splat = a.splatT || E.X.splat; E.lights = W.lights; W.setTime(a.time || d.time || 'day'); E.shadowDirty(); return a;
  };

  // ================================================================ collisions
  // Boxes and posts. Anything with a top you could step onto works as a floor, too.
  const box = W.box = (x0, z0, x1, z1, y1 = 9, y0 = -9, o) => { const c = Object.assign({ x0, z0, x1, z1, y0, y1 }, o); W.col.push(c); return c; };
  const post = W.post = (x, z, r, y1 = 9, y0 = -9) => { const c = { x, z, r, y0, y1 }; W.col.push(c); return c; };
  const GS = 4; let grid = {};
  W.index = () => { grid = W.a.grid = {}; for (const c of W.col) { const a = c.r ? [c.x - c.r, c.z - c.r, c.x + c.r, c.z + c.r] : [c.x0, c.z0, c.x1, c.z1]; for (let i = Math.floor(a[0] / GS); i <= Math.floor(a[2] / GS); i++) for (let j = Math.floor(a[1] / GS); j <= Math.floor(a[3] / GS); j++) (grid[i + ',' + j] || (grid[i + ',' + j] = [])).push(c); } };
  const near = (x, z, r) => { const s = new Set(); for (let i = Math.floor((x - r) / GS); i <= Math.floor((x + r) / GS); i++) for (let j = Math.floor((z - r) / GS); j <= Math.floor((z + r) / GS); j++) for (const c of grid[i + ',' + j] || []) s.add(c); return s; };
  W.ground = (x, z, y = 99, step = 0.5) => {
    let h = W.terrain(x, z);
    for (const c of near(x, z, 0.05)) if (!c.off && (c.r ? Math.hypot(x - c.x, z - c.z) < c.r : x > c.x0 && x < c.x1 && z > c.z0 && z < c.z1)) { const t = c.top ? c.top(x, z) : c.y1; if (t <= y + step && t > h) h = t; }
    return h;
  };
  // push a round body out of whatever it's touching. Returns true if it hit something.
  W.collide = (p, r, tall = 1.6, o = {}) => {
    let hit = false;
    for (let k = 0; k < 2; k++) for (const c of near(p[0], p[2], r + 0.1)) {
      if (c.off || c.y0 >= p[1] + tall || (c.only && !c.only(o)) || (c.top ? c.top(E.clamp(p[0], c.x0, c.x1), E.clamp(p[2], c.z0, c.z1)) : c.y1) <= p[1] + 0.5) continue;
      if (c.r) { const dx = p[0] - c.x, dz = p[2] - c.z, d = Math.hypot(dx, dz), R = r + c.r; if (d < R) { const l = d || 1; p[0] = c.x + dx / l * R; p[2] = c.z + dz / l * R; hit = true; } } else {
        const qx = E.clamp(p[0], c.x0, c.x1), qz = E.clamp(p[2], c.z0, c.z1), dx = p[0] - qx, dz = p[2] - qz, d = Math.hypot(dx, dz);
        if (d === 0) { const s = [p[0] - c.x0, c.x1 - p[0], p[2] - c.z0, c.z1 - p[2]], m = s.indexOf(Math.min(...s)); if (m === 0) p[0] = c.x0 - r; else if (m === 1) p[0] = c.x1 + r; else if (m === 2) p[2] = c.z0 - r; else p[2] = c.z1 + r; hit = true; } else if (d < r) { p[0] = qx + dx / d * r; p[2] = qz + dz / d * r; hit = true; }
      }
    }
    if (W.def.limit && W.def.limit(p, r, o)) hit = true;
    const bx = W.arena; if (bx) { const dx = p[0] - bx[0], dz = p[2] - bx[1], d = Math.hypot(dx, dz); if (d > bx[2]) { p[0] = bx[0] + dx / d * bx[2]; p[2] = bx[1] + dz / d * bx[2]; hit = true; } }
    { const e = W.def.edge; if (e) { const x = E.clamp(p[0], e[0], e[2]), z = E.clamp(p[2], e[1], e[3]); if (x !== p[0] || z !== p[2]) { p[0] = x; p[2] = z; hit = true; } } }
    return hit;
  };
  // how far a ray gets before something solid stops it (for the camera)
  W.ray = (a, d, max, pad = 0.25) => {
    let best = max;
    const mid = V.add(a, V.mul(d, max / 2));
    for (const c of near(mid[0], mid[2], max / 2 + 1)) {
      if (c.see || c.off) continue;
      const x0 = (c.r ? c.x - c.r : c.x0) - pad, x1 = (c.r ? c.x + c.r : c.x1) + pad, z0 = (c.r ? c.z - c.r : c.z0) - pad, z1 = (c.r ? c.z + c.r : c.z1) + pad;
      let t0 = 0, t1 = best;
      for (const [o, v, lo, hi] of [[a[0], d[0], x0, x1], [a[1], d[1], c.y0, c.y1 + pad], [a[2], d[2], z0, z1]]) { if (Math.abs(v) < 1e-6) { if (o < lo || o > hi) { t0 = 1e9; break; } continue; } let p = (lo - o) / v, q = (hi - o) / v; if (p > q) [p, q] = [q, p]; t0 = Math.max(t0, p); t1 = Math.min(t1, q); }
      if (t0 <= t1 && t0 < best && t0 > 0) best = t0;
    }
    for (let t = 0.4; t < best; t += 0.4) { const p = V.add(a, V.mul(d, t)); if (p[1] < W.terrain(p[0], p[2]) + 0.25) { best = Math.max(0.3, t - 0.3); break; } }
    return best;
  };
  // ================================================================ the ground
  const put = W.put = (meshes, x, y, z, ry = 0, o = {}) => { const m = M.trs(x, y, z, ry, o.rx || 0, o.rz || 0, o.s || 1); for (const mesh of meshes) W.items.push(Object.assign({ mesh, m, still: true }, o.it)); return m; };
  const raw = W.raw3 = (b, o = {}) => { for (const mesh of b.finish()) W.items.push(Object.assign({ mesh, m: null, still: true }, o)); };

  W.splat = (paint, N = 1024) => { // where the gravel, asphalt and dirt go
    const S = 150, k = N / S, lay = () => { const c = E.canvas(N), x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#000'; x.fillRect(0, 0, N, N); x.fillStyle = x.strokeStyle = '#fff'; x.lineCap = x.lineJoin = 'round'; x.setTransform(k, 0, 0, k, N / 2, N / 2); return x; };
    const R = lay(), A = lay(), D = lay(), L = lay();
    const soft = (x, w, f) => { for (const [e, a] of [[1.1, 0.3], [0.55, 0.45], [0, 1]]) { x.globalAlpha = a; x.lineWidth = w + e; f(x); } x.globalAlpha = 1; };
    const path = (p) => (x) => { x.beginPath(); x.moveTo(...p[0]); for (let i = 1; i < p.length - 1; i++) x.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); x.lineTo(...p[p.length - 1]); x.stroke(); };
    paint({ R, A, D, L, soft, path, rect: (x0, z0, x1, z1, r) => (x) => { E.rr(x, x0, z0, x1 - x0, z1 - z0, r); x.fill(); x.stroke(); }, TAU });
    const [r, a, d, l] = [R, A, D, L].map((x) => x.canvas.getContext('2d').getImageData(0, 0, N, N).data), out = new Uint8Array(N * N * 4);
    for (let i = 0; i < N * N * 4; i += 4) { out[i] = r[i]; out[i + 1] = a[i]; out[i + 2] = d[i]; out[i + 3] = 255 - l[i]; }
    const gl = E.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, out); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    W.a.splatT = E.X.splat = t; E.splatRect = [-S / 2, -S / 2, 1 / S, 1 / S];
    W.a.surf = W.surf = (x, z) => { const i = Math.floor((x + S / 2) * k), j = Math.floor((z + S / 2) * k); if (i < 0 || j < 0 || i >= N || j >= N) return [0, 0, 0]; const q = (j * N + i) * 4; return [out[q] / 255, out[q + 1] / 255, out[q + 2] / 255]; };
    W.splatData = { out, N };
  };

  W.groundMesh = (drawn = W.terrain, hills = true) => {
    const n = 200, s = 0.75, half = 75;
    for (let cx = 0; cx < 5; cx++) for (let cz = 0; cz < 5; cz++) {
      const b = new MB(); b.use('ground');
      const m = n / 5, id = [];
      for (let j = 0; j <= m; j++) for (let i = 0; i <= m; i++) { const x = (cx * m + i) * s - half, z = (cz * m + j) * s - half, e = 0.4, h = drawn(x, z), T = W.terrain; id.push(b.v(x, h, z, T(x - e, z) - T(x + e, z), 2 * e, T(x, z - e) - T(x, z + e), 0, 0)); }
      for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) { const a = j * (m + 1) + i, c = a + m + 1; b.tri(id[a], id[c], id[c + 1]); b.tri(id[a], id[c + 1], id[a + 1]); }
      raw(b);
    }
    if (!hills) return;
    // far hills, all around
    const b = new MB(); b.use('hedge'); const q = 72, rings = [[74, -2], [96, 13], [130, 24], [170, 30]], id = [];
    for (const [r, h0] of rings) for (let i = 0; i <= q; i++) { const h = h0 * (hills === true ? 1 : hills), a = i / q * TAU, y = h + (h > 0 ? (E.noise(Math.cos(a) * 4 + 9, Math.sin(a) * 4 + r) - 0.5) * h * 0.9 : 0); b.col(V.lerp([0.30, 0.42, 0.2], [0.55, 0.62, 0.3], E.noise(Math.cos(a) * 9 + r, Math.sin(a) * 9))); id.push(b.v(Math.cos(a) * r, y, Math.sin(a) * r, -Math.cos(a) * 0.6, 0.8, -Math.sin(a) * 0.6, a * r * 0.05, y * 0.12)); }
    for (let k = 0; k < rings.length - 1; k++) for (let i = 0; i < q; i++) { const a = k * (q + 1) + i, c = a + q + 1; b.tri(id[a], id[a + 1], id[c + 1]); b.tri(id[a], id[c + 1], id[c]); }
    b.smooth(0); raw(b, { still: false, noShadow: true });
  };

  // knock down the tall grass near a spot; returns the clumps that got cut
  W.cut = (x, z, r) => {
    const gl = E.gl, got = [];
    for (const c of W.tall) if (!c.cut && Math.hypot(c.x - x, c.z - z) < r) { c.cut = true; got.push(c); const { f, st, buf } = c.mesh.data; for (let i = 0; i < c.n; i++) { const o = (c.i0 + i) * st / 4; f[o + 1] = c.y + (f[o + 1] > c.y ? 0.1 : -0.05); } gl.bindBuffer(gl.ARRAY_BUFFER, c.mesh.vb); gl.bufferSubData(gl.ARRAY_BUFFER, c.i0 * st, new Uint8Array(buf, c.i0 * st, c.n * st)); }
    return got;
  };

  // ================================================================ the light
  W.sun = (az, el) => { const a = az * Math.PI / 180, e = el * Math.PI / 180; return [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)]; };
  W.time = 'day'; let fromT = null, toT = null, tk = 1;
  const blend = (a, b, t) => { const o = {}; for (const k in a) o[k] = Array.isArray(a[k]) ? a[k].map((v, i) => E.lerp(v, b[k][i], t)) : E.lerp(a[k], b[k], t); o.sun = V.norm(o.sun); if (o.cov.length) o.cov = o.cov[0]; return o; };
  W.setTime = (n, dur = 0) => { fromT = dur && W.now || W.times[n]; if (typeof fromT.cov === 'number') fromT = Object.assign({}, fromT, { cov: [fromT.cov] }); toT = W.times[n]; W.time = n; tk = dur ? 0 : 1; W.tdur = dur; W.tick(0); };
  W.tick = (dt) => { if (!toT) return; if (dt && W.def.tick) W.def.tick(dt); if (tk < 1) tk = Math.min(1, tk + dt / W.tdur); else if (W.now === W.fin && dt) return; W.now = blend(fromT, toT, E.smooth(0, 1, tk)); if (tk >= 1) W.fin = W.now; E.env = W.now; const l = W.now.lamp; E.mats.glass.emis = [l * 1.5, l * 0.85, l * 0.3]; E.mats.lamp.emis = [1.2 + l * 1.6, 0.8 + l, 0.35 + l * 0.4]; };
}());
