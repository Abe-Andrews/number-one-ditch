'use strict';
// Abe and Hannah's street in Chesapeake, laid out from the 2-D map: one map tile is 1.5 units.
// The golf course is west (-x), the main road is east (+x); their front door faces south (+z).

(function () {
  const { M, V, MB, Md, W } = E, TAU = Math.PI * 2, { box, post, put, at } = W, raw = W.raw3;
  const C = E.Cp = {}, X = C.X = (t) => t * 1.5 - 46.5, Z = C.Z = (t) => t * 1.5 - 30;

  // the street: in from the main road, around the bend, down past the driveway and off southwest
  const curve = (pts, step = 0.75) => { const d = []; for (let i = 0; i < pts.length; i++) { const p = pts[i]; if (p.length === 2) d.push(p); else { const [cx, cz, x, z] = p, a = d[d.length - 1]; for (let k = 1; k <= 14; k++) { const t = k / 14, u = 1 - t; d.push([u * u * a[0] + 2 * u * t * cx + t * t * x, u * u * a[1] + 2 * u * t * cz + t * t * z]); } } } const o = [d[0]]; let last = d[0]; for (let i = 1; i < d.length; i++) { const p = d[i]; let L = Math.hypot(p[0] - last[0], p[1] - last[1]); while (L >= step) { last = [last[0] + (p[0] - last[0]) * step / L, last[1] + (p[1] - last[1]) * step / L]; o.push(last); L = Math.hypot(p[0] - last[0], p[1] - last[1]); } } return o; };
  const ST = curve([[40, Z(2.5)], [X(43), Z(2.5)], [X(39.5), Z(2.5), X(39.5), Z(6)], [X(39.5), Z(22)], [X(39.5), Z(34), X(14), Z(41.5)], [-60, 44]]), HW = 2.7, MR = X(56); C.street = ST;
  const roadD = (x, z) => { let d = 99; for (let i = 0; i < ST.length; i += 2) d = Math.min(d, Math.hypot(ST[i][0] - x, ST[i][1] - z)); return Math.min(d - HW, Math.abs(x - MR) - 3); };
  C.roadD = roadD;
  const rectD = (x, z, a, b, c, d) => Math.hypot(Math.max(a - x, 0, x - c), Math.max(b - z, 0, z - d));
  const B1 = [-19.5, -18, -1.5, -3], B2 = [-19.5, -36, -1.5, -21], TD = [-21, 3, -6, 15]; C.house = B1;
  const TRAPS = [[X(3), Z(6), 2.3, 1.7], [X(2), Z(22), 1.8, 1.5]];
  const flat = (x, z) => Math.min(roadD(x, z), rectD(x, z, ...B1), rectD(x, z, ...B2), rectD(x, z, ...TD), rectD(x, z, X(30), Z(3), X(38), Z(17)), rectD(x, z, X(21), Z(30), X(27), Z(38)), rectD(x, z, X(41), Z(8), X(44), Z(21)), rectD(x, z, X(13), Z(8), X(18), Z(15)));
  const terrain = (x, z) => {
    let h = 0.12 + E.noise(x / 11 + 3, z / 11 + 7) * 0.5 + E.noise(x / 4, z / 4) * 0.08;
    if (x < -34) h += E.smooth(-34, -42, x) * (0.35 + E.noise(x / 9 + 40, z / 9) * 0.9);
    h = E.lerp(0.02, h, E.smooth(0.3, 5, flat(x, z)));
    for (const [a, b, c, d] of TRAPS) { const q = Math.hypot((x - a) / c, (z - b) / d); h -= (1 - E.smooth(0.55, 1.1, q)) * 0.42; h += Math.exp(-Math.pow((q - 1.15) * 5, 2)) * 0.1; }
    const e = Math.max(0, Math.hypot(x, z * 1.2) - 62); return h + Math.min(2, e * 0.06);
  };

  const paint = ({ R, A, D, L, soft, path, rect }) => {
    const P = (x) => { x.beginPath(); ST.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); x.stroke(); };
    soft(R, HW * 2 + 1, P); soft(R, 0.1, rect(MR - 3.5, -90, MR + 3.5, 90, 0.1)); soft(A, HW * 2, P); soft(A, 0.1, rect(MR - 3, -90, MR + 3, 90, 0.1));
    // visitor parking, with its beds of mulch
    soft(D, 0.4, rect(X(41) - 0.2, Z(4), X(53.4), Z(7.8), 1)); soft(D, 0.4, rect(X(44), Z(7), X(53.4), Z(38), 1.4)); soft(D, 0.4, rect(X(41) - 0.3, Z(12), X(45), Z(17), 0.6)); soft(D, 0.4, rect(X(43), Z(22), X(50), Z(39), 2));
    for (const [a, c] of [[8, 12], [17, 21]]) { soft(R, 0.1, rect(X(41) - 1.4, Z(a) - 0.25, X(44) + 0.3, Z(c) + 0.25, 0.3)); soft(A, 0.05, rect(X(41) - 1.6, Z(a), X(44), Z(c), 0.1)); D.globalAlpha = 1; }
    // driveways and walks
    soft(R, 0.05, rect(X(30), Z(14), X(38.4), Z(17), 0.1)); soft(R, 0.05, rect(X(30), Z(9), X(38.4), Z(11), 0.1)); soft(R, 0.05, rect(X(30), Z(2.6), X(38.6), Z(6), 0.1)); soft(R, 0.05, rect(X(21.2), Z(30), X(27), Z(39), 0.1)); soft(R, 0.05, rect(X(19), Z(30), X(20.8), Z(31.4), 0.1)); soft(R, 0.05, rect(X(19.4), Z(31), X(21.6), Z(32.2), 0.1));
    soft(R, 0.05, rect(X(23), Z(19), X(32), Z(20), 0.1)); soft(R, 0.05, rect(X(24), Z(18.6), X(25), Z(19.4), 0.1)); soft(R, 0.05, rect(X(30.6), Z(16.8), X(32), Z(19.4), 0.1)); soft(R, 0.05, rect(X(24), Z(6), X(26), Z(7), 0.1)); soft(R, 0.05, rect(X(24), Z(6.8), X(33), Z(7.7), 0.1));
    // patios
    soft(R, 0.05, rect(X(14), Z(12), X(18), Z(15), 0.1)); soft(R, 0.05, rect(X(14), Z(8), X(18), Z(11), 0.1));
    // mulch by the walls
    for (const q of [[18, 18, 23.6, 18.7], [25.4, 18, 30, 18.7], [30, 5.9, 31.2, 8.9], [30, 11.1, 31.2, 13.9], [18, 6, 24, 6.8], [17, 30, 18.9, 30.9]]) soft(D, 0.15, rect(X(q[0]), Z(q[1]), X(q[2]), Z(q[3]), 0.3));
    for (const [x, z, r] of [[X(34), Z(20), 2.4], [X(32), Z(25), 1.6], [X(14), Z(25), 1.6], [X(36.4), Z(12.5), 1], [X(37.4), Z(27), 1.8]]) { D.beginPath(); D.arc(x, z, r, 0, TAU); D.fill(); }
    // the golf course: mowed in stripes
    L.beginPath(); L.moveTo(-90, -90); L.lineTo(X(6.6), -90); for (let z = -40; z <= 60; z += 3) L.lineTo(X(6.4) + Math.sin(z * 0.16) * 1.1, z); L.lineTo(-90, 90); L.fill();
  };

  function build() {
    const house = Md.condo();
    put(house, -1.5, 0.02, -3); box(-19.5, -18, -7.6, -3); box(-7.6, -18, -1.5, -14.6, 9, -9); box(-7.6, -13.2, -1.4, -3); box(-7.6, -18, -3.1, -13); post(-0.85, -12.9, 0.12); post(-0.85, -17.9, 0.12); box(-12.75, -3, -12.3, -2, 3); // (front stoop posts)
    box(-2.9, -11.1, -0.05, -10.85, 0.9, -9, { see: true });
    put(house, -1.5, 0.02, -21); box(-19.5, -36, -1.4, -21); put(Md.tanDuplex(), -21, 0.02, 15); box(-21, 3, -14, 11); box(-21, 9, -15.6, 13.8); box(-15.7, 6, -6, 15);
    // ...and more of the neighborhood, past where you can go
    const far = [[house, 62, 14, Math.PI], [house, 64, -16, Math.PI], [house, 62, 44, Math.PI * 0.95], [house, 22, 62, Math.PI * 0.8], [house, -6, 60, Math.PI * 0.72]]; for (const [m, x, z, ry] of far) put(m, x, terrain(x, z), z, ry); for (const [x, z, ry] of [[56, -42, Math.PI], [4, -58, 0], [-30, -50, 0.2]]) put(W.model('tanDuplex'), x, terrain(x, z), z, ry);

    // curbs, the double yellow, stall lines, the manhole
    const b = new MB(), D = (x, z) => rectD(x, z, X(30), Z(14), X(38.4), Z(17)) < 0.1 || rectD(x, z, X(30), Z(9), X(38.4), Z(11)) < 0.1 || rectD(x, z, X(30), Z(2.6), X(38.8), Z(6)) < 0.1 || rectD(x, z, X(21.2), Z(30), X(27), Z(41)) < 0.1 || Math.abs(x - MR) < 3.6, park = (x, z) => D(x, z) || rectD(x, z, X(40), Z(8), X(44), Z(12)) < 0.05 || rectD(x, z, X(40), Z(17), X(44), Z(21)) < 0.05;
    Md.curb(b, ST, HW, D, 0.02); Md.curb(b, ST, -HW, park, 0.02); const mr = Array.from({ length: 121 }, (_, i) => [MR, -75 + i * 1.25]); Md.curb(b, mr, 3, () => false, 0.02); Md.curb(b, mr, -3, (x, z) => Math.hypot(x, 0) < 0 || roadD(x - 0.8, z) < 0 && Math.abs(z - Z(2.5)) < 3.2, 0.02);
    for (const [a, c] of [[8, 12], [17, 21]]) for (const [p, off] of [[[[X(41), Z(a)], [X(44), Z(a)]], -0.0001], [[[X(44), Z(c)], [X(41), Z(c)]], -0.0001], [[[X(44), Z(a) - 0.1], [X(44), Z(c) + 0.1]], -0.0001]]) Md.curb(b, p, off, () => false, 0.02);
    b.use('satin', '#e8b83c'); for (const o of [-0.14, 0.14]) for (let z = -75; z < 75; z += 3) b.quad([MR + o - 0.06, 0.035, z + 3], [MR + o + 0.06, 0.035, z + 3], [MR + o + 0.06, 0.035, z], [MR + o - 0.06, 0.035, z]);
    b.use('satin', '#f4f2ea'); for (const [a, c] of [[8, 12], [17, 21]]) for (let i = 1; i < 2; i++) b.box(X(41) - 1, 0.02, Z((a + c) / 2) - 0.05, X(44) - 0.2, 0.035, Z((a + c) / 2) + 0.05);
    b.use('satin', '#4a4c52'); b.cyl(X(39.5), 0.02, Z(19.25), 0.42, 0.018, 24); b.use('satin', '#6a6c72'); for (let i = 0; i < 5; i++) b.box(X(39.5) - 0.3, 0.036, Z(19.25) - 0.26 + i * 0.12, X(39.5) + 0.3, 0.046, Z(19.25) - 0.2 + i * 0.12);
    // seams in the driveways, where the new concrete meets the old
    b.use('concrete', '#a89f90'); for (const [z0, z1] of [[14, 17], [9, 11], [2.6, 6]]) for (const x of [31.9, 34.4, 36.6]) b.box(X(x) - 0.03, 0.02, Z(z0), X(x) + 0.03, 0.032, Z(z1));
    // white river stones behind the parking
    const r = E.rng(50); for (let i = 0; i < 260; i++) { const k = i % 2, x = X(44) + 0.5 + r() * 0.9, z = Z(k ? 8 : 17) + r() * 6, R = 0.07 + r() * 0.1, v = 0.8 + r() * 0.3; b.use('satin', [v, v * 0.98, v * 0.94]); b.ball(x, terrain(x, z) + 0.03, z, R, R * 0.6, R, 6, 4); }
    raw(b);

    // cars
    const car = (n, x, z, ry) => { put(W.model(n), x, 0.03, z, ry); const t = Math.abs(Math.sin(ry)) > 0.7; box(x - (t ? 2.15 : 1), z - (t ? 1 : 2.15), x + (t ? 2.15 : 1), z + (t ? 1 : 2.15), 1.95); };
    car('jeep', X(33.6), Z(15.4), -Math.PI / 2 + Math.PI); car('suvBlack', X(25.2), Z(32.6), 0); car('suvBlack', X(42.4), Z(9), -Math.PI / 2); car('suvBlue', X(42.4), Z(18), -Math.PI / 2); C.cars = { jeep: [X(33.6), Z(15.4)] };
    // the patio out back: grill, lawn chairs pointed at the golf course, the fence between
    at('privacyFence', X(16), Z(11.5), 0, [3, 0.12], { y: 0.02 }); at('traeger', X(15.6), Z(12.6), 0, 0.6, { y: 0.03, top: 1.5 }); at('lawnChair', X(14.6), Z(13.6), -Math.PI / 2, 0.4, { y: 0.03, top: 1.1 }); at('lawnChair', X(14.6), Z(14.5), -Math.PI / 2 + 0.15, 0.4, { y: 0.03, top: 1.1 }); at('acUnit', X(17.4), Z(7.4), 0, 0.55, { top: 1 }); at('acUnit', X(17.4), Z(15.8), 0, 0.55, { top: 1 });
    at('trashPen', X(30.8), Z(13.35), -Math.PI / 2, [0.95, 0.85], { top: 1.4, see: true, s: 0.9 });
    for (const [x, z] of [[36.6, 12.5], [36.8, 21.5]]) at('postLamp', X(x), Z(z), 0, 0.16); at('streetLight', X(42), Z(24), 0, 0.2);
    W.lights.push({ p: [X(36.6), 2.6, Z(12.5)], r: 9, c: [1.5, 1.05, 0.6], k: 0, lamp: 1 }, { p: [X(36.8), 2.6, Z(21.5)], r: 9, c: [1.5, 1.05, 0.6], k: 0, lamp: 1 });
    // Anette's garden, behind tall hedges
    for (let y = 0; y <= 4; y++) for (let x = 13; x <= 18; x++) { if (!(x === 13 || x === 18 || y === 0 || y === 4) || x === 16 && y === 4) continue; at('hedge', X(x + 0.5), Z(y + 0.5), (x + y) % 2 ? Math.PI : 0, null, { s: 1.08 }); } for (const [a, c, d, e] of [[13, 0, 19, 1], [13, 4, 16, 5], [17, 4, 19, 5], [13, 1, 14, 4], [18, 1, 19, 4]]) box(X(a), Z(c), X(d), Z(e), 2.2); C.gate = { box: box(X(16), Z(4.3), X(17), Z(4.7), 2.2), m: at('gardenGate', X(16.5), Z(4.5)) }; C.gate.items = W.items.slice(-W.model('gardenGate').length);
    at('stoneBench', X(15), Z(1.5), 0, [0.8, 0.3], { top: 0.6 }); at('birdbath', X(16.5), Z(2.5), 0, 0.5, { top: 1 }); at('gnome', X(17.5), Z(3.4), -0.6, 0.2, { top: 0.7 });
    W.index(); W.groundMesh(terrain, 0.35);
    for (const [x, z, a, c] of TRAPS) W.patch('sand', '#e6d2a4', x, z, (t) => { const k = 1 + Math.sin(t * 3 + x) * 0.08; return [a * k, c * k]; }, 0.12);
    plants();
  }

  function plants() {
    const r = E.rng(303), T = terrain, clear = (x, z, m = 1) => roadD(x, z) > m && W.surf(x, z)[0] + W.surf(x, z)[1] < 0.2;
    const O = [1, 2, 3, 4].map((i) => Md.oak(i, { h: 6 + i * 0.35, cols: i % 2 ? ['#27561f', '#4f8f34', '#a0cc58'] : ['#2f5e22', '#5b9a38', '#b4d060'] })), P = [1, 2, 3].map((i) => Md.loblolly(i, 11 + i * 1.3)), big = Md.oak(31, { h: 7.6, s: 1.35, n: 8, size: 0.6, cols: ['#2a5a20', '#5f9c36', '#bcd660'] });
    // the big shade tree on the island across from the driveway, and trees from the map
    W.tree(big, X(42.6), Z(14.4), 1, 0.6);
    for (const [x, y, k] of [[46, 4, 1], [50, 5], [48, 9, 1], [52, 8], [51, 12, 1], [46, 14], [48, 16], [45, 19, 1], [52, 16], [50, 20], [47, 23], [51, 25, 1], [48, 28], [52, 31], [47, 33, 1], [50, 36], [46, 38], [13, 24], [13, 31, 1], [14, 36], [31, 24], [36, 35], [30, 38], [40, 31], [41, 37, 1]]) { const x1 = X(x + 1), z1 = Z(y + 1.4); if (clear(x1, z1)) W.tree(k ? P[(x + y) % 3] : O[(x + y) % 4], x1 + (r() - 0.5) * 0.6, z1 + (r() - 0.5) * 0.6, 0.9 + r() * 0.3, k ? 0.36 : 0.42, k ? '#2f6a38' : null); }
    // the strip of woods between the patios and the fairway
    for (let i = 0; i < 26; i++) { const z = -29 + i * 2.4 + r(), x = X(9.6) + r() * 4.2; if (Math.abs(z - Z(13)) < 3.4 || !clear(x, z)) continue; W.tree(i % 3 ? O[i % 4] : P[i % 3], x, z, 0.8 + r() * 0.35, 0.36); }
    // past the edges
    W.ring(61, 620, 48, 78, (x, z) => (x > 43.5 && x < 90 || z < -33 && x > -24 || z > 34 && roadD(x, z) > 2 && x > -22 || x < -66 || x < -30 && Math.abs(z) > 44) && !(x > 50 && Math.abs(z - 8) < 48 && x < 68) && roadD(x, z) > 1.5 && rectD(x, z, -20, -37, 0, -20) > 3);
    // the thicket along the fairway (too thick to get through), and the gap Romulus finds
    for (let z = -29; z < 29.5; z += 1.05) for (let k = 0; k < 2; k++) { const x = X(10.2) + k * 1.05 + Math.sin(z * 1.7 + k) * 0.25, gz = Math.abs(z - Z(13.7)); if (gz < 1.0) continue; W.bush(k ? 'boxwood' : (Math.round(z * 3) % 7 ? 'boxwood' : 'azalea'), x, z + k * 0.5, (gz < 2.4 ? 2.1 : 1.6) + r() * 0.5, false); } for (const [q, w] of [[-2.0, 1], [2.1, 2]]) W.tree(O[w], X(10.4), Z(13.7) + q, 0.92, 0.4); W.bush('boxwood', X(9.2), Z(13.7), 2.2, false); C.gap = [X(11.6), Z(13.7)];
    // hedges and beds by the doors
    const B = (n, x, y, s = 1) => W.bush(n, X(x + 0.5), Z(y + 0.45), s); for (const x of [18, 19, 20, 21, 25.6, 27, 29]) B('boxwood', x, 18, 1.08); for (const x of [22, 26.3, 28]) B('azalea', x, 18, 1); for (const y of [6, 8, 11]) B('boxwood', 30, y, 1.05); for (const y of [7, 12]) B('azalea', 30, y, 1); for (const x of [19, 21, 23]) B('boxwood', x, 6, 1.05); for (const x of [17, 18]) B('boxwood', x, 30.2, 1.05); for (const x of [32, 34, 36]) if (clear(X(x), Z(30))) B('boxwood', x, 30);
    for (let y = 5; y <= 38; y++) for (let x = 44 + (y % 2); x <= 53; x += 2) if (y % 4 === 1 && !(y > 21 && x < 46) && clear(X(x), Z(y), 0.6)) W.bush((x + y) % 6 ? 'boxwood' : 'azalea', X(x + 0.5), Z(y + 0.5), 1.1);
    for (let y = 23; y <= 37; y += 1.6) if (clear(X(44.5), Z(y + 1), 0.8)) { put(W.model('arborvitae'), X(44.5), T(X(44.5), Z(y + 1)), Z(y + 1), r() * 6, { s: 1.05 }); post(X(44.5), Z(y + 1), 0.42, 3); }
    // Abe's hiding spot
    C.shrub = [X(18), Z(19.2)]; put(W.model('boxwoodBig'), ...[C.shrub[0], T(...C.shrub) - 0.1, C.shrub[1]], 0, { s: 1.05 }); post(...C.shrub, 1.15, 1.7).see = true;
    for (let i = 0; i < 40; i++) { const x = X(9) + r() * 5, z = -29 + r() * 58; if (Math.abs(z - Z(13)) > 3 && clear(x, z)) W.bush('boxwood', x, z, 0.9 + r() * 0.8, false); }
    // roses in the garden
    for (const [x, y] of [[17.5, 1.5], [14.5, 2.5]]) W.bush('azalea', X(x), Z(y), 1.1);
    const open = (x, z) => { const s = W.surf(x, z); return s[0] + s[1] + s[2] < 0.25 && roadD(x, z) > 0.6 && rectD(x, z, ...B1) > 0.1 && rectD(x, z, ...B2) > 0.1 && rectD(x, z, -21, 3, -6, 15) > 0.1 && !TRAPS.some(([a, b, c, d]) => Math.hypot((x - a) / c, (z - b) / d) < 1.12); }; W.open = open;
    W.lawn([-47, -33, 34.5, 34], 24000, (x, z) => open(x, z) && x > X(6.8), { flowers: [[X(10), Z(4), 5, 60], [X(10), Z(24), 7, 110], [X(33), Z(26), 5, 50], [X(16), Z(18.5), 3, 26]] });
    W.lawn([-47, -33, X(7), 34], 9000, open, { a: '#74b04a', b: '#a0d060', h: 0.6, seed: 12 });
    W.tallGrass([[X(9.5), Z(18), 2.6], [X(8.6), Z(26), 3.2], [X(9.4), Z(3), 3], [X(33), Z(34), 2.6]], open);
  }

  // the light through a Virginia afternoon: warm, green, a little hazy
  const sun = W.sun, times = {
    day: { sun: sun(38, 46), sunC: [2.2, 1.9, 1.4], skyA: [0.42, 0.54, 0.78], gndA: [0.28, 0.29, 0.18], fog: [0.55, 0.72, 0.86], fogSun: [1.0, 0.92, 0.72], fogR: [34, 125], zen: [0.06, 0.25, 0.68], hor: [0.52, 0.74, 0.94], cloudL: [1.28, 1.22, 1.14], cloudD: [0.55, 0.66, 0.82], sunD: [1.6, 1.4, 1.1], cov: [0.46], expo: 0.8, bloom: 0.1, bloomT: 1.6, sat: 1.03, rays: 0.12, lamp: 0.05 },
    gold: { sun: sun(-68, 17), sunC: [2.6, 1.55, 0.75], skyA: [0.70, 0.60, 0.78], gndA: [0.42, 0.33, 0.2], fog: [0.94, 0.62, 0.42], fogSun: [1.7, 0.95, 0.42], fogR: [26, 110], zen: [0.2, 0.3, 0.6], hor: [1.05, 0.62, 0.38], cloudL: [1.7, 1.0, 0.62], cloudD: [0.55, 0.4, 0.5], sunD: [2.6, 1.6, 0.8], cov: [0.44], expo: 0.88, bloom: 0.18, bloomT: 1.8, sat: 1.1, rays: 0.36, lamp: 1.3 },
  };
  C.times = times;
  const limit = (p) => { let hit = false; if (p[0] < X(11.7) && !C.through) { p[0] = X(11.7); hit = true; } if (p[0] > MR - 3.6) { const near = Math.abs(p[2] - Z(2.5)) < 2.6; if (!near || p[0] > MR + 1) { p[0] = near ? MR + 1 : MR - 3.6; hit = true; } } return hit; };
  W.area('street', { tex: ['concrete', 'asphalt', 'mulch'], mow: [1.02, 1.22, 0.86, 3], terrain, times, time: 'day', edge: [-45.5, -28.6, 40, 29], limit, build() { W.splat(paint); build(); }, plan: () => [[...B1, '#e8d8b0'], [...B2, '#d8c8a4'], [...TD, '#c89c74'], [X(13), Z(0), X(19), Z(5), '#3f7a38']] });
}());
