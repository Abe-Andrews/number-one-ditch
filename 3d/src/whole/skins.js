'use strict';
// The places that were built by hand (Bedminster, the condo, campus, the fair and so on), worn over
// the original's maps: the original still runs the place, tile by tile; these decide how it looks.

(function () {
  const { W, Lo, Md, M } = E, UP = E.Ci.UP;
  // a: the hand-built area. X = tile * sx + ox, Z = tile * sz + oz. y0: which floor.
  // draw: pictures the hand-built place doesn't have, so they still get drawn from the original's
  const at = (cx, cz, sx, sz = sx) => ({ sx, sz, ox: -cx * sx, oz: -cz * sz });
  const S = Lo.SKIN = {
    home: Object.assign(at(30, 28, 1.5), { a: 'home' }),
    condo: Object.assign(at(31, 20, 1.5), { a: 'street' }),
    condoDown: Object.assign(at(13.5, 10.5, 1.08), { a: 'condo', y0: 0 }), condoUp: Object.assign(at(13.5, 10.5, 1.08), { a: 'condo', y0: UP }),
    condoStorage: Object.assign(at(6, 5.5, 1.25), { a: 'storage' }), toroLocoIn: Object.assign(at(10, 7.5, 1.25), { a: 'toroIn' }), toroLoco: Object.assign(at(15, 8.5, 1.5), { a: 'toroOut' }), golf: Object.assign(at(20, 15, 1.5), { a: 'golf' }),
    campus: Object.assign(at(20, 15, 2), { a: 'campus' }), lab: Object.assign(at(6.5, 5, 1.12, 1.2), { a: 'lab' }), science: Object.assign(at(7.5, 6, 1.25), { a: 'science' }), geology: Object.assign(at(11, 8.5, 1.25), { a: 'geology' }), fair: Object.assign(at(21, 16, 2), { a: 'fair' }),
  };
  const C = E.Ch, P = G.play, src = (p) => p._src || (p._src = p.draw ? String(p.draw) : ''), rig = (L, n, id) => { const R = L.rigs || (L.rigs = {}); if (!R[n]) { const q = Lo.who(id || n); R[n] = new C.Rig(q.def); R[n].s = q.s; R[n].t = 0; } return R[n]; };
  // keep: moving things the hand-built place has no copy of. noSign: it has its own signs.
  S.home.keep = /const PER = 80/; S.home.draw = ['flowerStand'];
  S.condo.keep = /schoolBus|const cols/; S.condo.draw = ['fakeRock']; S.condo.wear = (L, w) => { const g = E.Cp.gate; if (g && g.items) { const open = w.props.some((p) => p.img && Lo.name(p.img) === 'gardenGateOpen'); for (const it of g.items) it.hide = open; } }; S.condo.live = S.condo.wear;
  S.toroLocoIn.keep = /sp\.x|this\.hide/; S.toroLoco.keep = /nelsoniteFound/; S.campus.noSign = S.geology.noSign = S.fair.noSign = true;
  S.fair.keep = /goat|striker|w\.race/; S.fair.draw = ['signs.cave', 'highStriker', 'duckBooth', 'raceBooth'];
  // Hannah in her reading chair (or the book she left open on it)
  S.condoDown.live = (L, w, o) => { const [x, z] = E.Ci.nook; if (G.hannahReading && G.hannahReading()) { const g = rig(L, 'hannah'); g.t += o.dt; g.x = x + 0.02; g.z = z + 0.02; g.y = 0.1; g.yaw = 0.35; g.pose(Object.assign(C.P.seat(g.t), { 2: [0.32, Math.sin(g.t * 0.5) * 0.08, 0], 3: [-0.75, 0, -0.12], 4: [-1.25, 0, -0.3], 6: [-0.75, 0, 0.12], 7: [-1.25, 0, 0.3] }), 1); g.draw(o.list, o.dt); for (const mesh of book()) o.list.push({ mesh, m: M.trs(x + 0.13, 1.0, z + 0.4, 0.35, -0.75) }); } else for (const mesh of book()) o.list.push({ mesh, m: M.trs(x, 0.52, z + 0.05, 0.6, Math.PI, 0) }); };
  let bk; const book = () => bk || (bk = (() => { const b = new E.MB(); for (const q of [-1, 1]) b.at(M.trs(0, 0, 0, 0, 0, q * 0.22), () => { b.use('satin', '#7a2c4a'); b.box(q < 0 ? -0.2 : 0, -0.015, -0.14, q < 0 ? 0 : 0.2, 0, 0.14); b.use('white', '#fffaf0'); b.box(q < 0 ? -0.185 : 0, 0, -0.125, q < 0 ? 0 : 0.185, 0.025, 0.125); }); return b.finish(); })());
  // people who are sitting down in a booth (which one, and which side of the table)
  const BO = [[1.75, 4.7], [1.75, 7.35], [1.75, 10.1], [18.25, 7.5], [18.25, 10.2]], booth = (i, sd, dx = 0) => (L) => [L.X(BO[i][0] * 16) + dx, 0.12, L.Z(BO[i][1] * 16) + sd * 0.98, sd > 0 ? Math.PI : 0];
  S.toroLocoIn.seat = { toroDiner1: booth(0, 1), toroDiner2: booth(2, -1), toroDiner3: booth(4, 1), paulLady: (L, e) => (e.y < 5.4 * 16 ? null : booth(3, -1, 0.25)(L)) };
  S.toroLocoIn.live = (L, w, o) => { const p = w.slothProp; if (p && !p.hide) for (const mesh of W.model('sloth')) o.list.push({ mesh, m: M.trs(L.X(BO[3][0] * 16) - 0.42, 0.44, L.Z(BO[3][1] * 16) - 0.95, 0.1, 0, 0, 1.15) }); };
  // where the floor is higher than it looks on the original's flat map
  S.toroLocoIn.step = (x, z) => (x > (15.7 - 10) * 1.25 && z < -0.5 * 1.25 - 1.6 ? 0.36 : 0); S.toroLocoIn.y0 = 0;
  const warm = (t) => t.sunC[0] > t.sunC[2] * 1.9, dim = (t) => t.sunC[0] + t.sunC[1] + t.sunC[2] < 1.6;
  Lo.wear = (w, k) => {
    const T0 = performance.now(), d = W.areas[k.a], { sx, sz, ox, oz } = k, X = (p) => p / 16 * sx + ox, Z = (p) => p / 16 * sz + oz, out = Lo.isOut(w), at = (x, y) => Lo.kindAt(w, x, y);
    // the time of day: the area's own light for it if it has one, otherwise its daylight, tinted the original's way
    const base = d.base || (d.base = Object.assign({}, d.times)), first = d.time0 || (d.time0 = d.time || 'day'); let light = Lo.lightFor(w, out); if (out && w.def.tint) { if (dim(light) && base.night) light = base.night; else if (warm(light) && base.gold) light = base.gold; else light = Lo.lightFor(w, out, Object.assign({}, base[first])); } else light = Lo.lightFor(w, out, Object.assign({}, base[first])); d.times = Object.assign({}, base, { now: light }); d.time = 'now'; if (W.built[k.a]) W.built[k.a].time = 'now';
    W.load(k.a); if (!out && !W.a.melts) { W.a.melts = 1; for (const it of W.items) it.cut = 1; } if (out && !W.a.melts) { W.a.melts = 1; for (const it of W.items) if (!/^(ground|water|sea|hedge)$/.test(it.mesh.mat)) it.cut = 1; for (const c of W.col) if (c.r) c.see = true; }
    const y0 = k.y0, L = { w, U: (sx + sz) / 2, X, Z, back: (x, z) => [(x - ox) / sx * 16, (z - oz) / sz * 16], out, sea: false, tiles: w.t.map((r) => r.slice()), auto: false, skin: k, wallH: 3, y: (x, z) => (y0 != null ? y0 + (k.step ? k.step(x, z) : 0) : W.ground(x, z, 1.7, 0)), bush: {}, tall: {} };
    // the bushes you can cut down
    if (W.a.bushes) for (const it of W.a.bushes) { const i = W.items.indexOf(it); if (i >= 0) W.items.splice(i, 1); } const mine = W.a.bushes = [];
    for (let y = 0; y < w.h; y++) for (let x = 0; x < w.w; x++) if (at(x, y) === 'bush') { const i = W.items.length, q = E.hash(x, y), bx = X(x * 16 + 8), bz = Z(y * 16 + 8); W.put(W.model('bush'), bx, W.terrain(bx, bz) - 0.05, bz, q * 6, { s: 1.0 + q * 0.2 }); const got = L.bush[x + ',' + y] = W.items.slice(i); mine.push(...got); }
    const names = new Set(k.draw || []); L.has = (p) => { if (p.draw) return !(k.keep && k.keep.test(src(p))); const n = p.img ? Lo.name(p.img) : ''; if (L.first && !L.first.has(p) && p.img) return !!(k.not && k.not.test(n)); return !(names.has(n) || names.has(n.split('.')[0])); };
    if (k.wear) k.wear(L, w); L.first = new Set(w.props); L.ms = Math.round(performance.now() - T0); return L;
  };
}());
