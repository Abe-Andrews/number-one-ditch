'use strict';
// The original game's little pictures as solid things: furniture gets a front and a top, small stuff
// gets puffed up like a plush toy, posters hang on the wall, rugs lie on the floor. Anything with a
// proper model (furnish.js, models.js and friends) uses that instead: see Lo.MODEL.

(function () {
  const { M, V, MB, Md, W, Lo } = E, Fl = E.Flat, PX = Lo.PX, U = Lo.U;
  const cache = new WeakMap(); let n = 0;
  Lo.name = (img) => Fl.names.get(img) || '';

  // the picture itself, cleaned up: dark outlines take on the color inside them, and it's smoothed four times over
  function look(img) {
    let o = cache.get(img); if (o) return o; const w = img.width, h = img.height, c = E.canvas(w, h), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0); const im = x.getImageData(0, 0, w, h), d = im.data, src = d.slice(), at = (i, j) => (i < 0 || j < 0 || i >= w || j >= h ? 0 : src[(j * w + i) * 4 + 3]), lum = (q) => src[q] * 0.3 + src[q + 1] * 0.6 + src[q + 2] * 0.1;
    let x0 = w, x1 = 0, y0 = h, y1 = 0, cnt = 0;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = (j * w + i) * 4; if (src[k + 3] < 100) { d[k + 3] = 0; continue; } d[k + 3] = 255; cnt++; x0 = Math.min(x0, i); x1 = Math.max(x1, i + 1); y0 = Math.min(y0, j); y1 = Math.max(y1, j + 1); if (lum(k) > 46 || !(at(i - 1, j) < 100 || at(i + 1, j) < 100 || at(i, j - 1) < 100 || at(i, j + 1) < 100)) continue; let s = [0, 0, 0], m = 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) { const i2 = i + a, j2 = j + b; if (at(i2, j2) < 100) continue; const q = (j2 * w + i2) * 4; if (lum(q) <= 46) continue; s[0] += src[q]; s[1] += src[q + 1]; s[2] += src[q + 2]; m++; } if (m) for (let q = 0; q < 3; q++) d[k + q] = s[q] / m * 0.78; }
    x.putImageData(im, 0, 0); if (x1 <= x0) { x0 = y0 = 0; x1 = w; y1 = h; } const big = Fl.big(c, 2), mat = 'pic' + n++;
    // color under the see-through part, so the edges don't go dark
    { const q = big.getContext('2d', { willReadFrequently: true }), I = q.getImageData(0, 0, big.width, big.height), D = I.data, B = big.width; for (let pass = 0; pass < 3; pass++) { const S = D.slice(); for (let k = 0; k < D.length; k += 4) if (S[k + 3] === 0) for (const e of [4, -4, B * 4, -B * 4]) { const z = k + e; if (z >= 0 && z < D.length && S[z + 3] > 0) { D[k] = S[z]; D[k + 1] = S[z + 1]; D[k + 2] = S[z + 2]; D[k + 3] = 1; break; } } } q.putImageData(I, 0, 0); }
    E.material(mat, { prog: 'leaf', tex: E.texFrom(big, { clamp: true }), wind: 0, bend: 0, glow: 0, rim: 0.16, double: false }); E.material(mat + 's', Object.assign({}, E.mats[mat], { prog: 'base' }));
    o = { img, w, h, mat, x0, x1, y0, y1, fill: cnt / ((x1 - x0) * (y1 - y0)), side: Lo.avg(c, [x0, y0, x1 - x0, y1 - y0]), clean: c, src: d }; cache.set(img, o); return o;
  }
  Lo.look = look;
  const uv = (o, i, j) => [i / o.w, 1 - j / o.h];

  // ---- puffed up: thick in the middle, thin at the edges, the same front and back
  Lo.puff = (img, k = 1) => {
    const o = look(img), key = 'puff' + k; if (o[key]) return o[key]; const S = 2, w = o.w * S, h = o.h * S, on = new Uint8Array((w + 2) * (h + 2)), I = (i, j) => (j + 1) * (w + 2) + i + 1; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) on[I(i, j)] = o.src[((j >> 1) * o.w + (i >> 1)) * 4 + 3] ? 1 : 0;
    const dist = new Float32Array(on.length).fill(0); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (on[I(i, j)]) dist[I(i, j)] = Math.min(dist[I(i - 1, j)] + 1, dist[I(i, j - 1)] + 1, dist[I(i - 1, j - 1)] + 1.4, dist[I(i + 1, j - 1)] + 1.4); for (let j = h - 1; j >= 0; j--) for (let i = w - 1; i >= 0; i--) if (on[I(i, j)]) dist[I(i, j)] = Math.min(dist[I(i, j)], dist[I(i + 1, j)] + 1, dist[I(i, j + 1)] + 1, dist[I(i + 1, j + 1)] + 1.4, dist[I(i - 1, j + 1)] + 1.4);
    const R = E.clamp(Math.min(o.x1 - o.x0, o.y1 - o.y0) * 0.36, 1.6, 7) * k, Z = (i, j) => { const a = (dist[I(i - 1, j - 1)] + dist[I(i, j - 1)] + dist[I(i - 1, j)] + dist[I(i, j)]) / 4 / S, t = Math.min(1, a / R); return Math.sqrt(1 - (1 - t) * (1 - t)) * R * 0.72; }, st = Math.max(1, Math.round(Math.max(w, h) / 56)), b = new MB(); b.use(o.mat);
    for (const s of [1, -1]) { const id = new Map(), i0 = b.count, vt = (i, j) => { const q = j * (w + 9) + i; let v = id.get(q); if (v == null) { const z = Z(Math.min(i, w), Math.min(j, h)) * s; v = b.v((i / S - o.w / 2) * PX, (o.h - j / S) * PX, z * PX, 0, 0, s, ...uv(o, i / S, j / S)); id.set(q, v); } return v; };
      for (let j = 0; j < h; j += st) for (let i = 0; i < w; i += st) { let any = 0; for (let v = -1; v <= st && !any; v++) for (let u = -1; u <= st; u++) if (i + u >= -1 && i + u <= w && j + v >= -1 && j + v <= h && on[I(i + u, j + v)]) { any = 1; break; } if (!any) continue; const a = vt(i, j + st), c = vt(i + st, j + st), d = vt(i + st, j), e = vt(i, j); if (s > 0) { b.tri(a, c, d); b.tri(a, d, e); } else { b.tri(a, d, c); b.tri(a, e, d); } } b.smooth(i0); }
    return o[key] = b.finish();
  };
  // ---- a box: the lower part of the picture is its front, the upper part its top
  Lo.crate = (img, dep, top) => {
    const o = look(img), key = 'crate' + dep + ',' + top; if (o[key]) return o[key]; const b = new MB(), x0 = (o.x0 - o.w / 2) * PX, x1 = (o.x1 - o.w / 2) * PX, H = (o.y1 - o.y0 - top) * PX, D = dep * PX, m = o.mat + 's', f = [o.x0 / o.w, 1 - o.y1 / o.h, o.x1 / o.w, 1 - (o.y0 + top) / o.h], t = [o.x0 / o.w, 1 - (o.y0 + top) / o.h, o.x1 / o.w, 1 - o.y0 / o.h]; b.use(m);
    b.pic([x0, 0, 0], [x1, 0, 0], [x1, H, 0], [x0, H, 0], f); if (top > 0) b.pic([x0, H, 0], [x1, H, 0], [x1, H, -D], [x0, H, -D], t); else { b.use('satin', o.side); b.quad([x0, H, 0], [x1, H, 0], [x1, H, -D], [x0, H, -D]); } b.use(m); b.col([0.86, 0.86, 0.86]); const e = 1.5 / o.w; b.pic([x1, 0, 0], [x1, 0, -D], [x1, H, -D], [x1, H, 0], [f[2] - e, f[1], f[2], f[3]]); b.pic([x0, 0, -D], [x0, 0, 0], [x0, H, 0], [x0, H, -D], [f[0], f[1], f[0] + e, f[3]]); b.use('satin', Lo.mix(o.side, '#000000', 0.12)); b.quad([x1, 0, -D], [x0, 0, -D], [x0, H, -D], [x1, H, -D]);
    return o[key] = b.finish();
  };
  // ---- a picture on the wall (its bottom edge at 0), and one flat on the ground (centered)
  Lo.hung = (img, t = 0.05) => { const o = look(img); if (o.hung) return o.hung; const b = new MB(), x0 = (o.x0 - o.w / 2) * PX, x1 = (o.x1 - o.w / 2) * PX, y0 = (o.h - o.y1) * PX, y1 = (o.h - o.y0) * PX; if (o.fill > 0.93) { b.use('satin', Lo.mix(o.side, '#000000', 0.25)); b.box(x0, y0, 0, x1, y1, t); b.use(o.mat + 's'); } else b.use(o.mat); b.pic([x0, y0, t + 0.004], [x1, y0, t + 0.004], [x1, y1, t + 0.004], [x0, y1, t + 0.004], [o.x0 / o.w, 1 - o.y1 / o.h, o.x1 / o.w, 1 - o.y0 / o.h]); return o.hung = b.finish(); };
  Lo.decal = (img) => { const o = look(img); if (o.decal) return o.decal; const b = new MB(), a = o.w * PX / 2, c = o.h * PX / 2; b.use(o.mat); b.pic([-a, 0, c], [a, 0, c], [a, 0, -c], [-a, 0, -c]); return o.decal = b.finish(); };
  // ---- a plain card, for pictures that change all the time
  Lo.card = (img) => { const o = look(img); if (o.card) return o.card; const b = new MB(), a = o.w * PX / 2, h = o.h * PX; b.use(o.mat); b.pic([-a, 0, 0], [a, 0, 0], [a, h, 0], [-a, h, 0]); b.pic([a, 0, -0.01], [-a, 0, -0.01], [-a, h, -0.01], [a, h, -0.01], [1, 0, 0, 1]); return o.card = b.finish(); };

  // ================================================================ buildings, from their plans
  const oldAdd = G.World.prototype.addBuilding; G.World.prototype.addBuilding = function (o) { const i = this.props.length; oldAdd.call(this, o); this.props[i].bld = o; };
  Lo.building = (o) => {
    const b = new MB(), w = o.w * U, d = o.h * U * 0.92, h = 3.4 + (o.tower ? 1.4 : 0), wm = { brick: 'brick', stone: 'ashlar', clapboard: 'clap', shake: 'shake', metal: 'metal' }[o.style] || 'white', wc = o.wall && wm !== 'brick' ? Lo.tint(wm, o.wall) : '#ffffff', x0 = -w / 2, x1 = w / 2; b.use(wm, wc); b.box(x0, 0, -d, x1, h, 0, 0.4); const rf = Lo.tint('roof', o.roof || '#56607e'), e = 0.35, rh = d * 0.38; b.use('roof', rf);
    const A = [x0 - e, h, e], B = [x1 + e, h, e], C = [x1 + e, h, -d - e], D = [x0 - e, h, -d - e], R0 = [x0 + d * 0.3, h + rh, -d / 2], R1 = [x1 - d * 0.3, h + rh, -d / 2]; b.poly([A, B, R1, R0], 0.4); b.poly([C, D, R0, R1], 0.4); b.poly([B, C, R1], 0.4); b.poly([D, A, R0], 0.4); b.use('satin', '#f4f0e6'); b.box(x0 - e, h - 0.12, -d - e, x1 + e, h, e);
    const dx = x0 + (o.door + 0.5) * U; if (!o.garageDoors) { b.use('door', '#ffffff'); b.pic([dx - 0.55, 0, 0.03], [dx + 0.55, 0, 0.03], [dx + 0.55, 2.2, 0.03], [dx - 0.55, 2.2, 0.03]); } for (let i = 0; i < (o.garageDoors ? 0 : o.w); i++) { const x = x0 + (i + 0.5) * U; if (Math.abs(x - dx) < 0.9) continue; for (const y of h > 4 ? [0.9, 3] : [1.1]) { b.use('satin', '#f4f0e6'); b.box(x - 0.4, y - 0.07, 0, x + 0.4, y + 1.2, 0.05); b.use('glass', '#ffffff'); b.pic([x - 0.32, y, 0.055], [x + 0.32, y, 0.055], [x + 0.32, y + 1.1, 0.055], [x - 0.32, y + 1.1, 0.055]); } }
    for (let i = 0; i < (o.garageDoors || 0); i++) { const x = x0 + w * (i + 0.5) / o.garageDoors, g = w / o.garageDoors * 0.4; b.use(i === o.openDoor ? 'matte' : 'garageDoor', i === o.openDoor ? '#1a1820' : '#ffffff'); b.pic([x - g, 0, 0.03], [x + g, 0, 0.03], [x + g, 2.5, 0.03], [x - g, 2.5, 0.03]); }
    return b.finish();
  };

  // ================================================================ putting a prop where it goes
  Lo.MODEL = {}; // name: (prop, land, look) => meshes, or { m: meshes, x, y, z, ry, s }: offsets from the middle of its base
  const FLATTISH = /desk|table|bench|bed|counter|sofa|couch|settee|ottoman|chest|crate|rug|bin|stage|box|piano|grand|rack/i;
  Lo.prop = (p, L) => {
    const w = L.w, img = p.img, nm = Lo.name(img), cx = p.x + img.width / 2, bot = p.y + img.height, put = (meshes, x, y, z, ry = 0, s = 1, o = {}) => { const m = M.trs(x, y, z, ry, 0, 0, s); return meshes.map((mesh) => Object.assign({ mesh, m, still: true, cut: 1 }, o, mesh.mat === 'domeGlass' ? { tint: [0.85, 0.96, 1.08, 0.3], noShadow: true } : null)); };
    if (p.bld) return put(Lo.building(p.bld), L.X(cx), 0, L.Z(bot), 0);
    const model = Lo.MODEL[nm] || Lo.MODEL[nm.replace(/\..*$/, '.*')]; if (model) { const lk = { w: img.width, h: img.height, i: +(/\.(\d+)$/.exec(nm) || [0, 0])[1], n: nm }, q = model(p, L, lk); if (q === null) return []; if (q) { const r = Array.isArray(q) ? { m: q } : q, z = L.Z(p.base != null ? Math.min(bot, p.base + 1) : bot) - (r.back == null ? 0.42 : r.back), x = L.X(cx) + (r.x || 0), zz = z + (r.z || 0); return put(r.m, x, (r.abs ? 0 : L.y(x, L.Z(bot - 2))) + (r.y || 0), zz, r.ry || 0, r.s || 1, r.it); } }
    const o = look(img), tx = Math.floor(cx / 16), cy = Math.floor((p.y + img.height / 2) / 16), midK = Lo.kindAt(w, tx, cy), onWall = midK && Lo.isWall(midK);
    if (p.flat && onWall || /_$/.test(nm) || onWall && !w.block[Math.floor((bot - 2) / 16) * w.w + tx] && Lo.isWall(Lo.kindAt(w, tx, Math.floor((bot - 1) / 16)) || '')) { // hung on whichever wall is behind it
      let fy = cy; while (Lo.isWall(Lo.kindAt(w, tx, fy) || '') && fy < w.h) fy++; const zb = fy * 16; return put(Lo.hung(img), L.X(cx), Math.max(0.02, Math.min((zb - bot) * PX, L.wallH - o.h * PX - 0.1)), L.Z(zb) + 0.02); }
    if (p.flat) return put(Lo.decal(img), L.X(cx), L.y(L.X(cx), L.Z(p.y + img.height / 2)) + 0.045 + (img.width * img.height < 900 ? 0.01 : 0), L.Z(p.y + img.height / 2), 0, 1, { cut: 0, noShadow: true });
    // how deep it stands: the rows of tiles it blocks
    let rows = 0; for (let y = Math.floor((bot - 2) / 16); y >= Math.floor(p.y / 16) && y >= 0 && w.block[y * w.w + tx]; y--) rows++; const bw = o.x1 - o.x0, bh = o.y1 - o.y0, X = L.X(cx), Z = L.Z(p.base != null ? p.base + 1 : bot), Y = L.y(X, Z - 0.1);
    if (o.fill > 0.84 && bw > 12 && bh > 8) { const low = FLATTISH.test(nm), dep = E.clamp(rows * 16 - 2, 9, Math.max(14, low ? 60 : 26)), top = Math.round(low || bw > bh * 1.15 ? Math.min(dep, bh * 0.5) : bh * 0.1); return put(Lo.crate(img, dep, top), X, Y - (img.height - o.y1) * 0, Z); }
    return put(Lo.puff(img), X, Y - (o.h - o.y1) * PX, Z - Math.min(0.5, rows * 0.4));
  };
}());
