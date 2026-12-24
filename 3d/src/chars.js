'use strict';
// People and critters: smooth bodies on little skeletons, painted faces, and the poses that move them.
// Everybody faces +z. Their left is +x.

(function () {
  const { M, V, MB } = E, TAU = Math.PI * 2, C = E.Ch = {};
  const mix3 = (a, b, t) => V.lerp(E.hex(a), E.hex(b), t);

  // ================================================================ faces
  // Each face is a strip of looks: 0 eyes open, 1 blink, 2 talking, 3 shocked, 4 happy
  function faceTex(o) {
    const S = 256, N = 5, c = E.canvas(S * N, S), x = c.getContext('2d');
    for (let k = 0; k < N; k++) {
      x.save(); x.beginPath(); x.rect(k * S, 0, S, S); x.clip(); x.translate(k * S, 0); x.lineCap = x.lineJoin = 'round';
      x.fillStyle = o.skin; x.fillRect(0, 0, S, S); if (o.paint) o.paint(x, k);
      for (const s of [-1, 1]) { const px = 128 + s * 66, g = x.createRadialGradient(px, 176, 4, px, 176, 27); g.addColorStop(0, '#ff8f7c'); g.addColorStop(1, '#ff8f7c00'); x.globalAlpha = o.blushA || 0.5; x.fillStyle = g; x.fillRect(px - 30, 140, 60, 70); x.globalAlpha = 1; }
      if (o.freckles) { x.fillStyle = '#d98f6a'; for (const s of [-1, 1]) for (const [u, v] of [[52, 168], [64, 174], [73, 166]]) { x.beginPath(); x.arc(128 + s * u, v, 2.7, 0, TAU); x.fill(); } }
      const ey = o.eyeY || 131, ex = o.eyeX || 29, w = o.eyeW || 19, h = (o.eyeH || 31) * (k === 3 ? 1.14 : 1), line = o.lash || '#2e1c1c';
      for (const s of [-1, 1]) {
        x.save(); x.translate(128 + s * ex, ey);
        if (k === 1 || k === 4) { x.strokeStyle = line; x.lineWidth = 7; x.beginPath(); if (k === 1) { x.moveTo(-w + 1, 6); x.quadraticCurveTo(0, 17, w - 1, 6); } else { x.moveTo(-w + 1, 9); x.quadraticCurveTo(0, -16, w - 1, 9); } x.stroke(); } else {
          x.beginPath(); x.ellipse(0, 0, w, h, 0, 0, TAU); x.fillStyle = '#ffffff'; x.fill(); x.save(); x.clip(); const q = k === 3 ? 0.68 : 1, ix = -s * 5; // big, simple, friendly eyes
          if (o.swirl || o.dizzy && k === 3) { x.strokeStyle = o.swirl ? '#a02830' : '#2a2030'; x.lineWidth = 4.6; x.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU * 2.6; x.lineTo(Math.cos(a) * i * 0.3, 1 + Math.sin(a) * i * 0.42); } x.stroke(); x.restore(); } else {
          x.fillStyle = o.eyes; x.beginPath(); x.ellipse(ix, 4, 14.5 * q, 21 * q, 0, 0, TAU); x.fill(); x.fillStyle = '#16101c'; x.beginPath(); x.ellipse(ix, 4, 8.6 * q, 14 * q, 0, 0, TAU); x.fill(); x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(ix + 4, -5, 4.6, 6.4, 0, 0, TAU); x.fill(); x.restore(); }
          x.strokeStyle = line; x.lineWidth = o.fem ? 6 : 3.6; x.beginPath(); x.ellipse(0, 0, w + 0.6, h + 0.6, 0, Math.PI * (o.fem ? 1.04 : 1.12), Math.PI * (o.fem ? 1.96 : 1.88)); x.stroke();
          if (o.fem) { x.lineWidth = 5; for (const [u, v, a, b] of [[w - 2, -15, w + 9, -23], [w + 1, -6, w + 11, -10]]) { x.beginPath(); x.moveTo(s * u, v); x.lineTo(s * a, b); x.stroke(); } }
        }
        x.strokeStyle = o.brow; x.lineWidth = o.browW || 11; const by = -h - 11 - (k === 3 ? 7 : k === 4 ? 2 : 0) + (o.browY || 0); x.beginPath(); x.moveTo(-s * 13, by + 3); x.quadraticCurveTo(s * 2, by - 8, s * 17, by + 4); x.stroke(); x.restore();
      }
      const my = o.mouthY || 197, lip = o.lip || '#9c4038'; x.strokeStyle = lip;
      const open = (rx, ry, y) => { x.beginPath(); x.moveTo(128 - rx, y - ry * 0.55); x.quadraticCurveTo(128, y - ry * 0.25, 128 + rx, y - ry * 0.55); x.bezierCurveTo(128 + rx, y + ry * 1.25, 128 - rx, y + ry * 1.25, 128 - rx, y - ry * 0.55); x.closePath(); x.fillStyle = '#7c1f2c'; x.fill(); x.save(); x.clip(); x.fillStyle = '#ff8088'; x.beginPath(); x.ellipse(128, y + ry * 0.85, rx * 0.72, ry * 0.55, 0, 0, TAU); x.fill(); x.fillStyle = '#ffffff'; x.fillRect(128 - rx, y - ry, rx * 2, ry * 0.86); x.restore(); x.lineWidth = 4; x.stroke(); };
      if (k === 2) open(20, 17, my); else if (k === 4) open(27, 20, my - 2); else if (k === 3) { x.fillStyle = '#7c1f2c'; x.beginPath(); x.ellipse(128, my + 5, 12, 16, 0, 0, TAU); x.fill(); x.lineWidth = 4; x.stroke(); } else { x.lineWidth = o.lipW || 5.5; x.beginPath(); x.moveTo(106, my - 5); x.quadraticCurveTo(128, my + 14, 150, my - 5); x.stroke(); }
      x.restore();
    }
    return E.texFrom(c, { clamp: true });
  }

  // ================================================================ a person
  // bones: 0 hips, 1 chest, 2 head, 3-5 left arm, 6-8 right arm, 9-11 left leg, 12-14 right leg, 15 hair/hat, 16 skirt
  const PAR = [-1, 0, 1, 1, 3, 4, 1, 6, 7, 0, 9, 10, 0, 12, 13, 2, 0];
  let faceN = 0;
  function person(o) {
    const b = new MB(), k = o.build || {}, sw = k.sh || 1, tw = 1.1 * (k.torso || 1), L = 0.7 * (k.leg || 1), hs = 1.62 * (o.head || 1), HC = 1.63, LW = 1.2, SH = 1.42, HD = 1.72;
    const HIP = 0.86 * L, up = HIP - 0.86, sx = 0.2 * sw, Y = (y) => y + up;
    const piv = [[0, HIP, 0], [0, Y(0.98), 0], [0, Y(1.37), 0], [sx, Y(1.27), 0], [sx + 0.05, Y(1.025), 0], [sx + 0.075, Y(0.81), 0], [-sx, Y(1.27), 0], [-sx - 0.05, Y(1.025), 0], [-sx - 0.075, Y(0.81), 0], [0.088, HIP, 0], [0.098, 0.46 * L, 0], [0.098, 0.1, 0], [-0.088, HIP, 0], [-0.098, 0.46 * L, 0], [-0.098, 0.1, 0], [0, Y(HC) - 0.02, -0.1], [0, Y(0.92), 0]];
    const one = (i) => { b.bone = [i, i, 1]; };
    // a body ring that can be left open down the front (coats)
    const shell = (rings, bones, mat, col, opt = {}) => {
      b.use(mat, col); const seg = opt.open ? 64 : 28, R = [], i0 = b.count; let vl = 0;
      rings.forEach((r, i) => { if (i) vl += V.len(V.sub(rings[i], rings[i - 1]).slice(0, 3)); b.bone = bones[i]; if (opt.cols) b.col(opt.cols[i]); const q = []; for (let j = 0; j <= seg; j++) { const a = j / seg * TAU + Math.PI, s = Math.sin(a), c = Math.cos(a); let f = 1; if (opt.open) { const g = opt.open[i], d = Math.abs(s) * r[3]; if (c > 0) f = E.lerp(0.78, 1, E.smooth(g * 0.82, g * 1.12, d)); } const w = opt.wave ? 1 + Math.sin(a * opt.wave) * 0.05 * (i / rings.length) * 1.4 : 1; q.push(b.v(r[0] + s * r[3] * f * w, r[1], r[2] + c * r[4] * f * w, s / r[3], 0, c / r[4], j / seg * (opt.tu || 3), vl * (opt.tv || 4))); } R.push(q); });
      for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < seg; j++) { const dn = rings[i + 1][1] < rings[i][1]; const [A, B] = dn ? [R[i + 1], R[i]] : [R[i], R[i + 1]]; b.tri(A[j], A[j + 1], B[j + 1]); b.tri(A[j], B[j + 1], B[j]); }
      b.smooth(i0);
    };
    const tz = 0.126 * (k.belly || 1), T = (y, rx, rz) => [0, Y(y), 0, rx * tw, rz];

    // ---- legs and shoes
    for (const [s, h] of [[1, 9], [-1, 12]]) {
      const X = s * 0.088, X2 = s * 0.104, p = o.pants, bare = o.dress || o.shorts, fat = LW * (k.legw || 1);
      if (bare) { b.use('skin', o.skin); b.tube([[X, HIP - 0.04, 0, 0.072], [X2, 0.62 * L, 0.004, 0.066], [X2, 0.46 * L, 0.006, 0.058], [X2, 0.32 * L, -0.004, 0.056], [X2, 0.08, 0, 0.046]], 12, { bones: [[0, h, 0.4], [h, h, 1], [h, h + 1, 0.5], [h + 1, h + 1, 1], [h + 1, h + 2, 0.5]] }); } else { b.use(p.mat || 'satin', p.col || '#ffffff'); b.tube([[X * 0.9, HIP + 0.02, 0, 0.082 * fat, 0.094 * fat], [X, 0.74 * L, 0, 0.082 * fat], [X2, 0.52 * L, 0.004, 0.07 * fat], [X2, 0.43 * L, 0.004, 0.067 * fat], [X2, 0.29 * L, -0.002, 0.068 * fat], [X2, 0.12, 0, 0.072 * fat], [X2, 0.105, 0, 0.06 * fat]], 12, { bones: [[0, h, 0.75], [h, h, 1], [h, h + 1, 0.8], [h, h + 1, 0.25], [h + 1, h + 1, 1], [h + 1, h + 1, 1], [h + 1, h + 1, 1]], tu: 1, tv: 2 }); }
      if (o.shorts) { b.use(p.mat || 'satin', p.col); b.tube([[X * 0.9, HIP + 0.02, 0, 0.086 * fat, 0.098 * fat], [X, 0.8 * L, 0, 0.088 * fat], [X2, 0.66 * L, 0.004, 0.09 * fat], [X2 + s * 0.004, 0.55 * L, 0.006, 0.096 * fat], [X2, 0.55 * L, 0.006, 0.07 * fat]], 14, { bones: [[0, h, 0.75], [h, h, 1], [h, h, 1], [h, h, 1], [h, h, 1]], cap1: false, tu: 1, tv: 2 }); if (o.socks) { one(h + 1); b.use('satin', o.socks); b.tube([[X2, 0.1, 0, 0.062 * fat], [X2, 0.24, 0, 0.066 * fat]], 14, { cap0: false }); } }
      one(h + 2); const sh = o.shoes; b.at(M.mul(M.tr(X2, 0, 0), M.sc(SH)), () => {
        if (sh.sandal) { b.use('skin', o.skin); b.ball(0, 0.038, 0.03, 0.044, 0.036, 0.088, 14, 9); b.use('satin', sh.col); b.tube([[0, 0, 0.026, 0.05, 0.1], [0, 0.018, 0.026, 0.05, 0.1]], 18); b.ball(0, 0.052, 0.062, 0.049, 0.026, 0.018, 12, 7); return; }
        b.use('satin', sh.col); if (sh.boot) { b.tube([[0, 0.045, -0.014, 0.054], [0, 0.09, -0.008, 0.06], [0, sh.boot / SH, -0.002, 0.07]], 18); b.tube([[0, sh.boot / SH - 0.016, -0.002, 0.075], [0, sh.boot / SH + 0.004, -0.002, 0.076]], 18); } b.ball(0, 0.052, 0.03, 0.062, 0.058, 0.108, 18, 12, { def: (d, q) => [q[0] * (d[2] > 0 ? 1.1 : 0.9), Math.max(q[1], -0.04), q[2]] }); b.use('satin', sh.sole || '#e8dcc4'); b.tube([[0, 0, 0.03, 0.068, 0.114], [0, 0.022, 0.03, 0.07, 0.116]], 20, {});
        if (sh.laces) { b.use('satin', sh.laces); for (let i = 0; i < 2; i++) b.at(M.trs(0, 0.098 - i * 0.012, 0.062 + i * 0.026, 0, 0.5), () => b.ball(0, 0, 0, 0.034, 0.009, 0.009, 8, 5)); }
      });
    }
    if (!o.dress) { one(0); b.use(o.pants.mat || 'satin', o.pants.col || '#ffffff'); b.ball(0, HIP + 0.02, 0, 0.158 * tw, 0.125, 0.138 * (k.belly || 1), 16, 10, { tu: 3, tv: 1 }); if (o.shirt.tuck) { b.use('satin', o.belt || '#4a2e1c'); b.tube([T(0.925, 0.146, 0.116), T(0.965, 0.146, 0.116)], 18, { cap0: false, cap1: false }); b.use('shiny', '#d8c070'); b.cbox(0, Y(0.93), 0.116 * (k.belly || 1), 0.05, 0.035, 0.012); } }

    // ---- the shirt (and a coat over it)
    const chest = [[0, 1, 0.75], [0, 1, 0.5], [1, 1, 1], [1, 1, 1], [1, 1, 1], [1, 1, 1], [1, 1, 1]], S = o.shirt, hem = S.tuck ? 0.94 : 0.855;
    shell([T(hem, S.tuck ? 0.142 : 0.184, tz + (S.tuck ? 0.012 : 0.034)), T(0.95, 0.166, tz + 0.018), T(1.05, 0.152, tz), T(1.16, 0.17, tz + 0.007), T(1.25, 0.17, tz + 0.001), T(1.31, 0.125, 0.09), T(1.345, 0.068, 0.066)], chest, S.mat || 'satin', S.col || '#ffffff', { tu: S.tu || 3, tv: S.tv || 4 });
    if (S.buttons) { one(1); b.use('satin', S.buttons); for (let i = 0; i < 5; i++) b.ball(0, Y(0.97 + i * 0.068), tz + 0.004 + (i > 1 ? 0.006 : 0), 0.009, 0.009, 0.006, 8, 5); }
    if (o.coat) { const K = o.coat, g = K.gap || 0.05; shell([T(K.hem || 0.76, 0.205, tz + 0.06), T(0.88, 0.197, tz + 0.052), T(0.98, 0.186, tz + 0.04), T(1.1, 0.18, tz + 0.028), T(1.2, 0.19, tz + 0.026), T(1.275, 0.178, tz + 0.012), T(1.33, 0.12, 0.092), T(1.375, 0.088, 0.086)], [[0, 0, 1], [0, 1, 0.8], ...chest.slice(1, 7)], K.mat || 'satin', K.col, { open: [g * 1.5, g * 1.3, g * 1.1, g, g, g * 1.1, g * 1.3, g * 1.4], tu: K.tu || 2, tv: K.tv || 4 }); if (K.lapel) { one(1); b.use('satin', K.lapel); for (const s of [-1, 1]) { b.poly(s > 0 ? [[0.035, Y(1.08), tz + 0.032], [0.1, Y(1.22), tz + 0.034], [0.075, Y(1.34), 0.082]] : [[-0.035, Y(1.08), tz + 0.032], [-0.075, Y(1.34), 0.082], [-0.1, Y(1.22), tz + 0.034]]); } } }
    // neck and collar
    b.use('skin', o.skin); b.tube([[0, Y(1.28), 0, 0.056], [0, Y(1.36), 0.004, 0.053], [0, Y(1.46), 0.01, 0.06]], 12, { bones: [[1, 1, 1], [1, 2, 0.5], [2, 2, 1]] });
    if (o.tee) { one(1); b.use('satin', o.tee); b.ball(0, Y(1.315), 0.028, 0.055, 0.04, 0.05, 12, 8); }
    if (o.collar) { one(1); b.use(o.collar.mat || 'satin', o.collar.col || '#ffffff'); for (const s of [-1, 1]) b.at(M.trs(s * 0.048, Y(1.345), 0.045, s * 0.62, 0.62, s * -0.3), () => b.box(-0.04, -0.038, -0.006, 0.036, 0.03, 0.006, 4)); b.tube([[0, Y(1.33), -0.008, 0.075, 0.072], [0, Y(1.375), -0.012, 0.068, 0.066]], 14, { cap0: false, cap1: false, tu: 2, tv: 4 }); }
    if (o.necklace) { one(1); b.use('shiny', o.necklace); for (let i = 0; i < 11; i++) { const a = (i / 10 - 0.5) * 2; b.ball(a * 0.06, Y(1.315) - (1 - a * a) * 0.05, 0.075 + (1 - a * a) * 0.03, 0.006, 0.006, 0.006, 6, 4); } }

    if (o.pack) { one(1); b.use('satin', o.pack); for (const s of [-1, 1]) b.tube(Array.from({ length: 11 }, (_, i) => { const a = (i / 10 - 0.12) * Math.PI * 1.02, sy = Math.sin(a), cy = Math.cos(a); return [s * 0.108 * tw, Y(1.16) + sy * 0.17 * (cy > 0 ? 1 : 1), cy * (tz + 0.022), 0.024, 0.012]; }), 8, { cap0: false, cap1: false }); b.ball(0, Y(1.12), -tz - 0.07, 0.15 * tw, 0.2, 0.095, 20, 14); b.ball(0, Y(1.05), -tz - 0.15, 0.1 * tw, 0.1, 0.04, 16, 10); }

    // ---- arms
    for (const [s, h] of [[1, 3], [-1, 6]]) {
      const P = [[s * (sx - 0.1), Y(1.262), 0], [s * (sx - 0.03), Y(1.252), 0], [s * (sx + 0.014), Y(1.205), 0], [s * (sx + 0.035), Y(1.12), 0], [s * (sx + 0.05), Y(1.025), 0], [s * (sx + 0.062), Y(0.93), 0.002], [s * (sx + 0.076), Y(0.82), 0.004]], bn = [[1, 1, 1], [1, h, 0.45], [h, h, 1], [h, h, 1], [h, h + 1, 0.5], [h + 1, h + 1, 1], [h + 1, h + 1, 1]], w = 1.16 * (k.arm || 1);
      const sl = o.sleeve == null ? 1 : o.sleeve, cl = o.coat || S;
      b.use('skin', o.skin); if (sl < 1) { b.bone = [1, h, 0.4]; b.ball(s * (sx - 0.028), Y(1.228), 0, 0.056 * w, 0.056 * w, 0.056 * w, 16, 12); b.tube(P.map((p, i) => [...p, [0.03, 0.05, 0.05, 0.043, 0.037, 0.035, 0.027][i] * w]), 12, { bones: bn }); }
      if (sl > 0) { const n = sl === 1 ? 7 : 4, R = (o.coat ? [0.05, 0.068, 0.075, 0.071, 0.066, 0.063, 0.06] : [0.045, 0.06, 0.066, 0.061, 0.056, 0.053, 0.05]).map((v) => v * w); b.use(cl.mat || 'satin', cl.col || '#ffffff'); b.bone = [1, h, 0.4]; b.ball(s * (sx - 0.03), Y(1.232), 0, R[2] * 1.06, R[2] * 1.04, R[2] * 1.1, 18, 14, { tu: 1.4, tv: 0.5 }); b.tube(P.slice(0, n).map((p, i) => [...p, R[i]]), 16, { bones: bn.slice(0, n), tu: cl.atu || 1.4, tv: cl.tv || 4 }); if (sl === 1) { b.tube([[...V.lerp(P[5], P[6], 0.8), R[6] + 0.004], [...V.lerp(P[5], P[6], 1.06), R[6] + 0.003]], 12, { bones: [bn[6], bn[6]], tu: 1, tv: 4 }); } }
      one(h + 2); b.use('skin', o.skin); b.at(M.mul(M.tr(s * (sx + 0.08), Y(0.775), 0.006), M.sc(HD * (k.hand || 1))), () => { // big round cartoon hands: a palm, a thumb and three fingers
        b.ball(0, -0.014, 0, 0.034, 0.037, 0.04, 18, 14); b.at(M.trs(-s * 0.012, -0.012, 0.036, 0, -0.5), () => b.ball(0, 0, 0, 0.0155, 0.027, 0.0165, 12, 9)); for (let i = 0; i < 3; i++) b.ball(-s * 0.008, -0.039, -0.023 + i * 0.0225, 0.021, 0.0225, 0.0155, 12, 9); });
    }

    // ---- the skirt of a dress
    if (o.dress) shell([T(1.02, 0.142, tz + 0.004), T(0.94, 0.15, tz + 0.018), T(0.8, 0.21, 0.19), T(0.69, 0.25, 0.225), T(0.6, 0.285, 0.26)], [[1, 0, 0.5], [0, 0, 1], [0, 16, 0.5], [16, 16, 1], [16, 16, 1]], 'cloth2', o.dress, { wave: 8 });

    // ---- the head
    const HY = Y(HC), hd = (m, f) => b.at(M.mul(M.tr(0, HY, 0.012), M.sc(hs)), f), fm = 'face' + (faceN++);
    E.material(fm, { tex: faceTex(o.face), rim: 0.22, tint: [0.88, 0.88, 0.88, 1] });
    const skull = (d) => { const j = Math.max(0, -d[1]), fz = d[2] > 0 ? 1 : 0; const w = 0.178 * (1 - 0.13 * j * j * (o.jaw || 1)) * (1 + 0.07 * Math.exp(-Math.pow((d[1] + 0.38) * 3, 2))); return [d[0] * w, d[1] * (d[1] < 0 ? 0.178 : 0.192), d[2] * (fz ? 0.166 + 0.008 * j : 0.178)]; };
    one(2); hd(0, () => {
      b.use(fm, '#ffffff'); b.ball(0, 0, 0, 1, 1, 1, 30, 22, { def: skull, uv: (d, q) => [(E.clamp(d[2] > -0.1 ? q[0] / 0.4 : Math.sign(q[0]) * 0.46, -0.46, 0.46) + 0.5) / 5, E.clamp(q[1] / 0.44 + 0.5, 0.02, 0.98)] });
      b.use('skin', o.face.skin); const nz = o.nose || 1; b.col(V.mul(E.hex(o.face.skin), [1.06, 0.88, 0.84][0] ? 1 : 1).map((v, i) => v * [1.04, 0.86, 0.8][i])); b.ball(0, -0.044, 0.176, 0.036 * nz, 0.032 * nz, 0.034 * nz, 16, 12); b.use('skin', o.face.skin); for (const s of [-1, 1]) b.ball(s * 0.178, -0.03, -0.012, 0.027, 0.045, 0.036, 12, 9);
    });
    // hair: a shell that dips inside the head wherever there isn't any, plus separate locks
    const HA = o.hair, line = HA.line || ((d) => 0.42), lock = (pts, r, bones, col) => { const n = pts.length; b.use('hair', col || HA.col); r *= 1.22; b.tube(pts.map((p, i) => [p[0] * 1.1, p[1], p[2] * 1.05, r * W2(i / (n - 1), n), r * W2(i / (n - 1), n) * 0.62]), 9, { bones: bones || pts.map(() => [2, 2, 1]), tu: 1, tv: 3 }); };
    const J = M.mul(M.tr(0, HY, 0.012), M.sc(hs));
    b.at(J, () => {
      one(2); b.use('hair', HA.col); const th = HA.thick || 1.09;
      b.ball(0, 0.004, -0.004, 1, 1, 1, 44, 30, { def: (d) => { const q = skull(d); const L0 = E.lerp(HA.nape == null ? -0.72 : HA.nape, line(d), E.smooth(-0.3, 0.05, d[2])), f = E.lerp(0.88, th + (HA.top || 0) * Math.max(0, d[1]), E.smooth(-0.1, 0.1, d[1] - L0)); const v = V.mul(q, f); if (o.hat && v[1] > 0.1) v[1] = 0.1 + (v[1] - 0.1) * 0.25; return v; }, tu: 6, tv: 1 });
      if (HA.locks) HA.locks(lock, b);
      const g = o.glasses; if (g) { one(2); b.use('matte', g.col); for (const s of [-1, 1]) { const n = 30, rx = g.rx || 0.056, ry = g.ry || 0.058, cx = s * 0.062, cy = g.y || -0.006, pts = []; for (let i = 0; i <= n; i++) { const a = i / n * TAU, e = g.square ? 0.5 : 1, px = cx + Math.pow(Math.abs(Math.cos(a)), e) * Math.sign(Math.cos(a)) * rx; pts.push([px, cy + Math.pow(Math.abs(Math.sin(a)), e) * Math.sign(Math.sin(a)) * ry, 0.198 - px * px * 3.6, (g.w || 0.012) * 0.58]); } b.tube(pts, 8, { cap0: false, cap1: false }); b.beam([s * 0.116, cy + 0.01, 0.15], [s * 0.188, cy + 0.008, -0.02], 0.011); } }
      if (o.beard) { b.use('hair', o.beard); b.ball(0, -0.004, 0.003, 1, 1, 1, 44, 34, { def: (d) => { const q = skull(d), side = Math.abs(d[0]), y = d[1]; const k = E.smooth(-0.35, -0.15, d[2]) * E.smooth(0.08, -0.08, y - (-0.42 + side * 0.62)) * (d[2] > 0.4 ? E.smooth(0.16, 0.34, Math.hypot(side, (y + 0.63) * 1.7)) : 1); return V.mul(q, E.lerp(0.9, 1.055, k)); }, tu: 6, tv: 2 }); for (const s of [-1, 1]) b.at(M.trs(s * 0.036, -0.079, 0.172, 0, 0, s * -0.25), () => b.ball(0, 0, 0, 0.044, 0.018, 0.02, 12, 8)); }
      if (o.earring) { b.use('shiny', o.earring); for (const s of [-1, 1]) b.ball(s * 0.192, -0.084, -0.005, 0.015, 0.02, 0.015, 10, 8); }
      if (o.hat === 'ball') { // a ball cap: a dome, a curved brim, and a patch on the front
        const cc = o.cap; one(2); b.use('satin', cc.col); b.ball(0, 0.052, -0.012, 0.2, 0.172, 0.205, 32, 18, { def: (d, q) => [q[0], Math.max(q[1], -0.012), q[2]] }); b.use('satin', cc.brim || cc.col); b.at(M.trs(0, 0.062, 0.15, 0, 0.16), () => b.ball(0, 0, 0, 0.15, 0.012, 0.15, 26, 10, { def: (d, q) => [q[0], q[1] - d[0] * d[0] * 0.038, Math.max(-0.03, q[2])] })); b.use('satin', cc.brim || cc.col); b.ball(0, 0.226, -0.012, 0.018, 0.01, 0.018, 9, 6);
        if (cc.patch) { b.use('satin', cc.patch); b.at(M.trs(0, 0.132, 0.168, 0, -0.42), () => b.ball(0, 0, 0, 0.062, 0.04, 0.014, 18, 10)); if (cc.patch2) { b.use('satin', cc.patch2); b.at(M.trs(0, 0.13, 0.181, 0, -0.42), () => b.tube([[-0.036, -0.012, 0, 0.006], [-0.014, 0.014, 0.002, 0.006], [0.004, -0.002, 0.002, 0.006], [0.016, 0.01, 0.002, 0.006], [0.036, -0.012, 0, 0.006]], 6)); } }
      }
      if (o.hat === 'flat') { // Nate's tweed flat cap
        b.use('tweed', '#ffffff'); one(2);
        b.at(M.trs(0, 0.122, -0.01, 0, 0.15), () => { b.ball(0, 0, 0, 0.209, 0.096, 0.232, 34, 18, { tu: 5, tv: 2, def: (d, q) => { const f = Math.max(0, d[2]); return [q[0] * (1 - f * 0.1), q[1] * (d[1] < 0 ? 0.42 : 1) - f * f * 0.02 + (d[1] > 0 ? Math.max(0, -d[2]) * 0.012 : 0), q[2]]; } }); b.use('matte', '#6a4e2c'); b.ball(0, 0.097, 0, 0.018, 0.009, 0.014, 8, 5); });
        b.use('tweed', '#d8c8ac'); b.at(M.trs(0, 0.092, 0.142, 0, 0.3), () => b.ball(0, 0, 0, 0.158, 0.018, 0.128, 24, 10, { tu: 5, tv: 1, def: (d, q) => [q[0], q[1] - Math.abs(d[0]) * Math.abs(d[0]) * 0.02, Math.max(-0.02, q[2])] }));
      }
    });
    if (o.extra) o.extra(b, { one, hd, Y, tz, tw, sx, sw, HIP, L, J, lock, skull, M });
    return { meshes: b.finish(true), piv, par: PAR, face: fm, H: HY + 0.2 * hs, eye: HY - 0.02, hand: [[sx + 0.08, Y(0.735), 0.012], [-sx - 0.08, Y(0.735), 0.012]] };
  }

  const W2 = (t, n) => (n > 5 && n !== 6 || n === 7 ? E.smooth(1.05, 0.62, t) * 0.86 + 0.14 : Math.sin(Math.PI * (0.22 + 0.75 * t))) + 0.04;
  const bz = (a, c, d, n = 5) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1); return V.lerp(V.lerp(a, c, t), V.lerp(c, d, t), t); });
  C.defs = {
    nate: () => person({
      skin: '#f6c49e', face: { skin: '#f6c49e', eyes: '#3f8fd0', brow: '#7a3418' }, nose: 1.15, build: { sh: 1, torso: 1 },
      shirt: { mat: 'plaid', tu: 2, tv: 3.1, atu: 1, buttons: '#e8e0cc' }, collar: { mat: 'plaid' }, tee: '#17171c', pants: { mat: 'denim' }, shoes: { col: '#8c4a22', boot: 0.2, laces: '#f0d8a0', sole: '#f0e8d4' }, hat: 'flat',
      hair: { col: '#b04c20', line: (d) => 0.5 - Math.abs(d[0]) * 0.62, nape: -0.58, locks: (k) => { for (let i = 0; i < 4; i++) { const x = -0.075 + i * 0.045; k(bz([x + 0.05, 0.08, 0.13 - Math.abs(x) * 0.35], [x + 0.01, 0.082, 0.18 - Math.abs(x) * 0.4], [x - 0.045, 0.056 + (i % 2) * 0.008, 0.172 - Math.abs(x) * 0.45], 8), 0.031); } for (const s of [-1, 1]) { k(bz([s * 0.145, 0.09, 0.05], [s * 0.176, 0.05, 0.06], [s * 0.16, -0.02, 0.062], 8), 0.026); k(bz([s * 0.145, 0.08, -0.06], [s * 0.186, 0.01, -0.075], [s * 0.158, -0.09, -0.08], 8), 0.04); } for (let i = 0; i < 7; i++) { const x = -0.12 + i * 0.04; k(bz([x, 0.06, -0.14 + Math.abs(x) * 0.3], [x * 1.1, -0.05, -0.2 + Math.abs(x) * 0.4], [x * 0.95, -0.14 - (i % 2) * 0.012, -0.155 + Math.abs(x) * 0.4], 8), 0.042); } } },
    }),
    lily: () => person({
      skin: '#f6cdb6', face: { skin: '#f6cdb6', eyes: '#2fa58a', brow: '#a8451c', fem: true, freckles: true, lash: '#3a1a14', lip: '#d8465c', browW: 7 }, jaw: 1.3, nose: 0.68, head: 0.97, build: { sh: 0.86, torso: 0.86, leg: 1.12, arm: 0.86, hand: 0.86 },
      shirt: { mat: 'satin', col: '#f8f4ea', tuck: true }, dress: '#f8f4ea', sleeve: 0, necklace: '#e8c060', shoes: { sandal: true, col: '#b8845c' }, pants: {},
      hair: { col: '#dc5a1c', thick: 1.1, top: 0.03, line: (d) => 0.56 - Math.abs(d[0]) * 0.75, nape: -0.6, locks: (k) => { const wv = (a, len, s, f) => { const p = [], bn = []; for (let i = 0; i < 12; i++) { const t = i / 11; const R = 0.045 + E.smooth(0, 0.24, t) * 0.1 + Math.sin(t * Math.PI) * 0.032 + t * 0.012, w = Math.sin(t * 9 + s) * 0.018 * t; p.push([Math.sin(a + w * 3) * (R + w), 0.165 - t * (len + 0.06), Math.cos(a + w * 3) * (R * 0.98 + w) - 0.02 - (Math.abs(a) > 2 ? 0.01 : 0)]); bn.push([2, 15, E.clamp(1.25 - t * 1.3, 0, 1)]); } k(p, f, bn); }; for (let i = 0; i < 19; i++) { const a = 1.12 + i / 18 * 4.04; wv(a, 0.52 + (i % 3) * 0.035, i * 1.7, 0.052); } for (const s of [-1, 1]) { wv(s * 1.15, 0.46, s, 0.036); wv(s * 0.95, 0.3, s * 2, 0.026); k(bz([s * 0.01, 0.185, 0.06], [s * 0.11, 0.17, 0.15], [s * 0.15, 0.03, 0.09]), 0.03); k(bz([s * 0.0, 0.19, 0.03], [s * 0.13, 0.19, 0.1], [s * 0.172, 0.02, 0.04]), 0.034); } } },
    }),
    michelle: () => person({
      skin: '#f0c4a6', face: { skin: '#f0c4a6', eyes: '#8a5a30', brow: '#4c2a18', fem: true, freckles: true, lash: '#2e1814', lip: '#d0504e', browW: 7 }, jaw: 1.2, nose: 0.74, head: 0.97, build: { sh: 0.92, torso: 0.95, leg: 1.02, arm: 0.92, hand: 0.88 },
      shirt: { mat: 'satin', col: '#e8dce4' }, coat: { mat: 'puffer', col: '#b893ae', gap: 0.06, tu: 1, tv: 5.2, hem: 0.8 }, pants: { mat: 'denim' }, shoes: { col: '#3f7434', boot: 0.34, sole: '#2c4a28' }, glasses: { col: '#8a5224', rx: 0.058, ry: 0.058, w: 0.014 }, earring: '#f0c850',
      hair: { col: '#6a3c22', thick: 1.1, top: 0.02, line: (d) => 0.52 - Math.abs(d[0]) * 0.7 + (d[0] > 0 ? 0.05 : 0), nape: -0.7, locks: (k) => { const fall = (a, len, r) => { const p = [], bn = []; for (let i = 0; i < 9; i++) { const t = i / 8, R = 0.05 + E.smooth(0, 0.3, t) * 0.095 + Math.sin(t * 2.6) * 0.026; p.push([Math.sin(a) * R, 0.165 - t * (len + 0.05) - E.smooth(0, 0.3, t) * 0.01, Math.cos(a) * R - 0.015 + (t > 0.8 ? 0.01 : 0)]); bn.push([2, 15, E.clamp(1.3 - t, 0, 1)]); } k(p, r, bn); }; for (let i = 0; i < 17; i++) fall(1.02 + i / 16 * 4.24, 0.31 + (i % 2) * 0.02, 0.052); for (const s of [-1, 1]) { k(bz([-0.03, 0.19, 0.06], [s * 0.12, 0.18, 0.14], [s * 0.158, 0.02, 0.085]), 0.036); k(bz([-0.02, 0.195, 0.02], [s * 0.14, 0.2, 0.09], [s * 0.174, -0.03, 0.05]), 0.036); } } },
    }),
    mikey: () => person({
      skin: '#f0c4a4', face: { skin: '#f0c4a4', eyes: '#7a4a24', brow: '#5a3218', blushA: 0.7 }, nose: 0.95, build: { sh: 0.94, torso: 0.92, leg: 1.04, arm: 0.9 }, sleeve: 0.5,
      shirt: { mat: 'satin', col: '#1c1c26' }, collar: { col: '#34343e' }, pants: { col: '#5c6678' }, shoes: { col: '#26262c', sole: '#f0f0f0' }, glasses: { col: '#23263a', square: true, rx: 0.057, ry: 0.052, w: 0.015 },
      hair: { col: '#7c4824', thick: 1.09, top: 0.05, line: (d) => 0.5 - Math.abs(d[0]) * 0.45, nape: -0.45, locks: (k) => { for (let i = 0; i < 5; i++) { const x = -0.085 + i * 0.04; k(bz([x - 0.05, 0.16, 0.05], [x - 0.01, 0.215, 0.15 - Math.abs(x) * 0.3], [x + 0.055, 0.112, 0.168 - Math.abs(x + 0.03) * 0.42], 8), 0.043); } for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; k(bz([Math.sin(a) * 0.05, 0.19, Math.cos(a) * 0.05 - 0.02], [Math.sin(a) * 0.12, 0.225, Math.cos(a) * 0.12 - 0.02], [Math.sin(a) * 0.155, 0.13, Math.cos(a) * 0.16 - 0.02], 8), 0.05); } } },
    }),
    dad: () => person({
      skin: '#ecbc9a', face: { skin: '#ecbc9a', eyes: '#4a7fae', brow: '#80603c', browW: 12, mouthY: 205 }, nose: 1.25, jaw: 0.6, build: { sh: 1.1, torso: 1.14, leg: 1.12, arm: 1.08, belly: 1.2 },
      shirt: { mat: 'satin', col: '#26304a' }, coat: { mat: 'satin', col: '#e6dcc4', gap: 0.075, lapel: '#d6caae', hem: 0.74 }, pants: { col: '#4a4a58' }, shoes: { col: '#4a3020', sole: '#2c1c14' }, glasses: { col: '#4a3c38', rx: 0.056, ry: 0.057, w: 0.012 }, beard: '#8a663e',
      hair: { col: '#a27c4c', thick: 1.065, line: (d) => 0.6 - Math.abs(d[0]) * 0.8, nape: -0.4 },
    }),
  };

  // ================================================================ critters
  C.person = person; C.bz = bz; C.mix3 = mix3; const crit = C.crit = (bones, f) => () => { const b = new MB(); b.one = (i) => { b.bone = [i, i, 1]; }; f(b); return { meshes: b.finish(true), piv: bones.map((q) => q.slice(1)), par: bones.map((q) => q[0]) }; };
  Object.assign(C.defs, {
    // bones: root, stem, head, top jaw, bottom jaw
    snapdragon: crit([[-1, 0, 0, 0], [0, 0, 0.45, 0], [1, 0, 0.95, 0], [2, 0, 1.12, -0.12], [2, 0, 1.12, -0.12]], (b) => {
      b.use('satin', '#3e8a34'); b.tube([[0, -0.1, 0, 0.08], [0, 0.25, 0.03, 0.065], [0, 0.55, -0.02, 0.058], [0, 0.95, 0, 0.066], [0, 1.1, 0, 0.09]], 9, { bones: [[0, 0, 1], [0, 1, 0.6], [1, 1, 1], [1, 2, 0.5], [2, 2, 1]] });
      const leaf = (a, y, l, bn) => { b.bone = bn; b.at(M.trs(0, y, 0, a), () => { b.use('satin', '#54a83e'); const i0 = b.count; b.ball(0, 0.1, l * 0.55, 0.13, 0.025, l * 0.52, 12, 8, { def: (d, q) => [q[0] * (1 - Math.max(0, d[2]) * 0.5), q[1] + (1 - d[2] * d[2]) * 0.09 - Math.abs(d[0]) * -0.05, q[2]] }); }); };
      for (let i = 0; i < 5; i++) leaf(i / 5 * TAU, 0.02, 0.62, [0, 0, 1]); leaf(0.7, 0.5, 0.42, [1, 1, 1]); leaf(3.6, 0.62, 0.42, [1, 1, 1]);
      const P = ['#c81e5c', '#f04a8e', '#ff9ac4'], jaw = (up) => { b.one(up ? 3 : 4); const g = up ? 1 : -1; b.use('satin'); b.ball(0, 1.13, 0.1, 0.36, 0.33, 0.42, 22, 14, { def: (d, q) => [q[0] * (1 + 0.05 * Math.sin(Math.atan2(d[0], d[2]) * 5)), g > 0 ? Math.max(0, q[1]) * 1.12 : Math.min(0, q[1]) * 0.78, q[2]], col: (d) => mix3(P[0], P[1], E.clamp(0.4 + d[1] * g * 0.5 + d[2] * 0.2, 0, 1)) }); b.use('satin', '#5a0c28'); b.ball(0, 1.128 + g * 0.004, 0.1, 0.33, 0.012, 0.39, 20, 4); b.use('satin', '#fffbe8'); for (let i = 0; i < 9; i++) { const a = -1.35 + i / 8 * 2.7; b.at(M.trs(Math.sin(a) * 0.32, 1.13, 0.1 + Math.cos(a) * 0.38, a), () => b.tube([[0, 0, 0, 0.042], [0, -g * 0.12, 0, 0.003]], 6)); } if (up) { b.use('satin', '#ffe04a'); for (const s of [-1, 1]) { b.ball(s * 0.15, 1.42, 0.32, 0.075, 0.085, 0.05, 10, 8); } b.use('satin', '#1a0a10'); for (const s of [-1, 1]) { b.ball(s * 0.145, 1.42, 0.362, 0.026, 0.055, 0.018, 8, 6); b.at(M.trs(s * 0.15, 1.52, 0.33, 0, 0, s * 0.5), () => b.cbox(0, 0, 0, 0.17, 0.035, 0.05)); } b.use('satin', P[2]); for (let i = 0; i < 5; i++) { const a = Math.PI + (i - 2) * 0.55; b.at(M.trs(Math.sin(a) * 0.3, 1.25, 0.05 + Math.cos(a) * 0.32, a, -0.5), () => b.ball(0, 0.12, 0, 0.13, 0.24, 0.035, 10, 8)); } } else { b.use('satin', '#e85a78'); b.ball(0, 1.12, 0.22, 0.13, 0.03, 0.24, 12, 6); } };
      jaw(true); jaw(false);
    }),
    // a birdhouse gourd with feet of vine
    gourd: crit([[-1, 0, 0, 0], [0, 0, 0.1, 0]], (b) => {
      b.one(1); b.use('satin'); b.ball(0, 0.38, 0, 0.36, 0.38, 0.36, 22, 16, { def: (d, q) => { const t = Math.max(0, d[1]); return [q[0] * (1 - t * 0.55), q[1] + t * t * t * 0.16, q[2] * (1 - t * 0.55)]; }, col: (d) => mix3('#8e6630', '#e8c284', E.clamp(0.55 + d[1] * 0.35 + Math.sin(d[0] * 9 + d[1] * 7) * 0.12, 0, 1)) }); b.use('satin', '#d8ac68'); b.ball(0, 0.92, 0, 0.13, 0.15, 0.13, 14, 10); b.use('satin', '#6a5028'); b.tube([[0, 1.02, 0, 0.05], [0.02, 1.14, 0.01, 0.035], [0.09, 1.22, 0.02, 0.024]], 8); b.use('satin', '#1e120a'); b.ball(0, 0.42, 0.31, 0.125, 0.125, 0.06, 16, 10); b.use('satin', '#f8e060'); for (const s of [-1, 1]) b.ball(s * 0.045, 0.44, 0.362, 0.024, 0.03, 0.012, 8, 6); b.use('satin', '#a87c40'); b.tube([[0, 0.25, 0.3, 0.022], [0, 0.25, 0.46, 0.018]], 7); b.use('satin', '#5c4422'); for (const s of [-1, 1]) b.ball(s * 0.17, 0.03, 0.08, 0.09, 0.05, 0.13, 9, 6);
      b.use('satin', '#5c4422'); for (const s of [-1, 1]) b.at(M.trs(s * 0.14, 0.62, 0.27, 0, 0.3, s * -0.5), () => b.cbox(0, 0, 0, 0.16, 0.035, 0.05));
    }),
    bird: crit([[-1, 0, 0, 0], [0, 0.07, 0.03, 0], [0, -0.07, 0.03, 0]], (b) => { b.one(0); b.use('satin', '#8a5a38'); b.ball(0, 0, 0, 0.1, 0.1, 0.16, 12, 10); b.ball(0, 0.09, 0.13, 0.08, 0.075, 0.08, 12, 9); b.use('satin', '#ecdcb8'); b.ball(0, -0.03, 0.04, 0.085, 0.08, 0.13, 10, 8); b.use('satin', '#e8a030'); b.tube([[0, 0.085, 0.2, 0.025], [0, 0.075, 0.27, 0.002]], 6); b.use('shiny', '#141014'); for (const s of [-1, 1]) b.ball(s * 0.055, 0.115, 0.18, 0.016, 0.016, 0.012, 7, 5); b.use('satin', '#5e3a22'); b.cbox(0, 0, -0.22, 0.09, 0.02, 0.17); for (const s of [1, -1]) { b.one(s > 0 ? 1 : 2); b.ball(s * 0.22, 0.03, -0.02, 0.17, 0.016, 0.09, 12, 6); } }),
    // bones: body, head, jaw, then thigh/shin for front-left, front-right, back-left, back-right
    bear: crit([[-1, 0, 0.85, 0], [0, 0, 1.0, 0.72], [1, 0, 0.92, 0.98], [0, 0.27, 0.78, 0.5], [3, 0.28, 0.4, 0.52], [0, -0.27, 0.78, 0.5], [5, -0.28, 0.4, 0.52], [0, 0.27, 0.78, -0.55], [7, 0.28, 0.4, -0.58], [0, -0.27, 0.78, -0.55], [9, -0.28, 0.4, -0.58]], (b) => {
      const K = '#3a322e', k2 = '#4c423c'; b.one(0); b.use('fur', K); b.ball(0, 0.88, -0.05, 0.47, 0.44, 0.86, 22, 16, { def: (d, q) => [q[0] * (1 + 0.12 * Math.max(0, -d[2])), q[1] + 0.08 * Math.exp(-Math.pow((d[2] - 0.45) * 3, 2)) * (d[1] > 0 ? 1 : 0), q[2]], tu: 5, tv: 3 }); b.ball(0, 1.0, 0.62, 0.32, 0.31, 0.34, 16, 12, { tu: 3, tv: 2 }); b.ball(0, 0.92, -0.92, 0.09, 0.08, 0.09, 8, 6);
      b.one(1); b.ball(0, 1.08, 0.98, 0.29, 0.26, 0.28, 20, 14, { tu: 3, tv: 2 }); for (const s of [-1, 1]) { b.use('fur', K); b.ball(s * 0.21, 1.31, 0.93, 0.1, 0.1, 0.05, 12, 8); b.use('fur', '#7a5a48'); b.ball(s * 0.21, 1.305, 0.965, 0.06, 0.06, 0.03, 10, 6); } b.use('fur', '#b08a64'); b.ball(0, 1.03, 1.22, 0.145, 0.115, 0.17, 16, 10); for (const s of [-1, 1]) { b.ball(s * 0.11, 1.2, 1.18, 0.035, 0.022, 0.02, 8, 5); } b.use('shiny', '#141012'); b.ball(0, 1.085, 1.37, 0.06, 0.042, 0.035, 12, 8); for (const s of [-1, 1]) b.ball(s * 0.115, 1.145, 1.215, 0.03, 0.034, 0.022, 10, 8); b.one(2); b.use('fur', '#96704e'); b.ball(0, 0.95, 1.18, 0.105, 0.05, 0.15, 14, 8); b.use('satin', '#fff8e8'); for (const s of [-1, 1]) b.tube([[s * 0.06, 0.96, 1.29, 0.017], [s * 0.06, 1.02, 1.3, 0.002]], 6);
      for (const [i, s, z] of [[3, 1, 0.5], [5, -1, 0.5], [7, 1, -0.55], [9, -1, -0.55]]) { b.use('fur', k2); b.tube([[s * 0.24, 0.98, z, 0.2, 0.24], [s * 0.28, 0.7, z, 0.18, 0.2], [s * 0.28, 0.42, z, 0.14], [s * 0.28, 0.14, z, 0.135], [s * 0.28, 0.06, z + 0.01, 0.12]], 12, { bones: [[0, i, 0.5], [i, i, 1], [i, i + 1, 0.5], [i + 1, i + 1, 1], [i + 1, i + 1, 1]], tu: 2, tv: 1.5 }); b.one(i + 1); b.ball(s * 0.28, 0.07, z + 0.09, 0.145, 0.085, 0.19, 12, 8); b.use('satin', '#e0d0b0'); for (let c = 0; c < 4; c++) b.tube([[s * 0.28 - 0.08 + c * 0.053, 0.07, z + 0.24, 0.018], [s * 0.28 - 0.08 + c * 0.053, 0.02, z + 0.33, 0.003]], 5); }
    }),
    bunny: crit([[-1, 0, 0, 0], [0, 0, 0.17, 0.1]], (b) => { b.use('fur', '#a8a4ae'); b.one(0); b.ball(0, 0.15, -0.03, 0.12, 0.14, 0.18, 14, 10, { tu: 2, tv: 1 }); b.ball(0.07, 0.05, 0.0, 0.05, 0.05, 0.11, 9, 6); b.ball(-0.07, 0.05, 0.0, 0.05, 0.05, 0.11, 9, 6); b.use('fur', '#ffffff'); b.ball(0, 0.15, -0.21, 0.055, 0.055, 0.05, 9, 7); b.one(1); b.use('fur', '#a8a4ae'); b.ball(0, 0.24, 0.13, 0.085, 0.08, 0.1, 12, 9); for (const s of [-1, 1]) { b.use('fur', '#a8a4ae'); b.at(M.trs(s * 0.04, 0.3, 0.09, 0, -0.35, s * -0.16), () => { b.ball(0, 0.1, 0, 0.03, 0.115, 0.018, 9, 8); b.use('satin', '#f0a8b0'); b.ball(0, 0.1, 0.01, 0.017, 0.09, 0.012, 8, 6); }); b.use('shiny', '#141014'); b.ball(s * 0.062, 0.26, 0.19, 0.014, 0.017, 0.012, 7, 5); } b.use('satin', '#f090a0'); b.ball(0, 0.235, 0.228, 0.014, 0.01, 0.01, 7, 5); }),
  });
  const hen = (main, dark, tail) => crit([[-1, 0, 0.27, 0], [0, 0, 0.36, 0.13], [0, 0.13, 0.32, 0], [0, -0.13, 0.32, 0], [0, 0.06, 0.18, 0], [0, -0.06, 0.18, 0]], (b) => {
    b.one(0); b.use('fur', main); b.ball(0, 0.29, -0.01, 0.15, 0.145, 0.21, 16, 12, { def: (d, q) => [q[0], q[1] + Math.max(0, -d[2]) * 0.08, q[2]], tu: 2, tv: 1 }); b.use('fur', tail); for (let i = 0; i < 5; i++) b.at(M.trs((i - 2) * 0.028, 0.36, -0.19, (i - 2) * 0.12, -0.75), () => b.ball(0, 0.09, 0, 0.035, 0.12, 0.022, 8, 7));
    b.bone = [0, 1, 0.5]; b.use('fur', main); b.tube([[0, 0.33, 0.1, 0.1], [0, 0.43, 0.15, 0.07], [0, 0.5, 0.165, 0.06]], 10, { bones: [[0, 0, 1], [0, 1, 0.5], [1, 1, 1]] }); b.one(1); b.ball(0, 0.52, 0.17, 0.068, 0.07, 0.075, 12, 9); b.use('satin', '#e02c2c'); for (let i = 0; i < 3; i++) b.ball(0, 0.595 - Math.abs(i - 1) * 0.01, 0.14 + i * 0.035, 0.014, 0.032, 0.024, 8, 6); b.ball(0, 0.465, 0.235, 0.018, 0.034, 0.014, 8, 6); b.use('satin', '#f0a828'); b.tube([[0, 0.515, 0.235, 0.022], [0, 0.505, 0.295, 0.002]], 7); b.use('shiny', '#141014'); for (const s of [-1, 1]) b.ball(s * 0.055, 0.54, 0.205, 0.012, 0.013, 0.009, 7, 5);
    for (const s of [1, -1]) { b.one(s > 0 ? 2 : 3); b.use('fur', dark); b.ball(s * 0.145, 0.3, -0.03, 0.03, 0.09, 0.145, 10, 8); b.one(s > 0 ? 4 : 5); b.use('satin', '#f0a828'); b.cyl(s * 0.06, 0.01, 0, 0.012, 0.18, 6); for (const a of [-0.5, 0, 0.5]) b.at(M.trs(s * 0.06, 0.01, 0, a), () => b.box(-0.007, 0, 0, 0.007, 0.012, 0.075)); }
  });
  C.defs.henWhite = hen('#f4f2ec', '#e4e0d4', '#f4f2ec'); C.defs.henBrown = hen('#a85a30', '#8a4222', '#5c2c1a');

  // ================================================================ a living copy of one
  const cache = {};
  class Rig {
    constructor(name) {
      const d = this.d = cache[name] || (cache[name] = C.defs[name]()); this.name = name; this.n = d.par.length;
      this.rot = d.par.map(() => [0, 0, 0]); this.off = [0, 0, 0]; this.sc = [1, 1, 1]; this.bones = new Float32Array(16 * 24); this.w = [];
      this.x = this.y = this.z = this.yaw = this.pitch = this.roll = 0; this.s = 1; this.look = 0; this.blinkT = 2 + Math.random() * 3; this.held = []; this.flash = null; this.tint = null;
      this.items = d.meshes.map((mesh) => ({ mesh, m: M.id(), bones: this.bones, big: 1.2 }));
    }
    // ease toward a pose: { bone: [x, y, z] }, anything not mentioned relaxes to straight
    pose(p, k = 1) { for (let i = 0; i < this.n; i++) { const t = p[i] || [0, 0, 0], r = this.rot[i]; for (let j = 0; j < 3; j++) r[j] += ((t[j] || 0) - r[j]) * k; } const o = p.off || [0, 0, 0]; for (let j = 0; j < 3; j++) this.off[j] += (o[j] - this.off[j]) * k; }
    solve() {
      const { par, piv } = this.d; let m = M.trs(this.x, this.y, this.z, this.yaw, this.pitch, this.roll, [this.s * this.sc[0], this.s * this.sc[1], this.s * this.sc[2]]); this.m = m;
      for (let i = 0; i < this.n; i++) { const p = piv[i], r = this.rot[i], o = i === 0 ? this.off : [0, 0, 0]; let q = M.trs(p[0] + o[0], p[1] + o[1], p[2] + o[2], r[1], r[0], r[2]); q = M.mul(q, M.tr(-p[0], -p[1], -p[2])); const w = par[i] < 0 ? q : M.mul(this.w[par[i]], q); this.w[i] = w; this.bones.set(w, i * 16); }
    }
    bonePt(i, p) { return M.pt(this.m, M.pt(this.w[i], p)); }
    draw(list, dt) {
      this.solve(); this.blinkT -= dt; if (this.blinkT < -0.13) this.blinkT = 1.6 + Math.random() * 3.6;
      const f = this.look || (this.blinkT < 0 ? 1 : 0);
      for (const it of this.items) { it.m = this.m; it.flash = this.flash; it.tint = this.tint; if (it.mesh.mat === this.d.face) it.uv = [1, 1, f / 5, 0]; list.push(it); }
      for (const h of this.held) if (!h.hide) { const m = M.mul(M.mul(this.m, this.w[h.bone]), h.at); for (const mesh of h.meshes) list.push({ mesh, m }); }
    }
  }
  C.Rig = Rig;

  // ================================================================ poses for people
  const s = Math.sin, c = Math.cos, mx = Math.max;
  const P = C.P = {
    idle: (t) => ({ 1: [0.03 + s(t * 1.9) * 0.018, 0, 0], 2: [-0.02 + s(t * 1.9 + 1) * 0.014, s(t * 0.5) * 0.1, 0], 3: [0.05, 0, 0.12 + s(t * 1.9) * 0.02], 4: [-0.24, 0, 0], 6: [0.05, 0, -0.12 - s(t * 1.9) * 0.02], 7: [-0.24, 0, 0], 9: [0, 0, 0.05], 12: [0, 0, -0.05], 15: [s(t * 1.3) * 0.05, 0, 0], 16: [s(t * 1.7) * 0.03, 0, s(t * 1.2) * 0.03], off: [0, -0.004 - s(t * 1.9) * 0.004, 0] }),
    // f: where in the stride (radians); v: 0 walk .. 1 run
    run: (f, v) => { const A = 0.5 + v * 0.55, L = s(f), R = -L, cl = c(f), kn = 0.5 + v * 0.95; return { 0: [0, L * 0.1, 0], 1: [0.05 + v * 0.2, -L * (0.1 + v * 0.18), 0], 2: [-0.04 - v * 0.14, L * 0.06, 0], 3: [L * A * 0.95, 0, 0.1 + v * 0.12], 4: [-0.35 - v * 0.95 - mx(0, -L) * 0.2, 0, 0], 6: [R * A * 0.95, 0, -0.1 - v * 0.12], 7: [-0.35 - v * 0.95 - mx(0, L) * 0.2, 0, 0], 9: [-L * A - 0.1 * v, 0, 0], 10: [0.12 + mx(0, cl) * kn, 0, 0], 11: [-0.1 + mx(0, -cl) * 0.25 * v, 0, 0], 12: [-R * A - 0.1 * v, 0, 0], 13: [0.12 + mx(0, -cl) * kn, 0, 0], 14: [-0.1 + mx(0, cl) * 0.25 * v, 0, 0], 15: [-0.35 * v + s(f * 2) * 0.1, 0, L * 0.08], 16: [0.16 * v + s(f * 2) * 0.06, 0, L * 0.1], off: [0, -0.015 - 0.035 * v + Math.abs(cl) * (0.025 + 0.06 * v), 0] }; },
    // the hammer: three swings, one after another; t: 0..1
    swing: (n, t) => { const w = E.smooth(0, 0.24, t), h = E.smooth(0.24, 0.5, t), r = E.smooth(0.72, 1, t), q = 1 - r; if (n === 0) return { 0: [0, (0.5 * w - 1.15 * h) * -q, 0], 1: [0.12 * h * q, (0.55 * w - 1.35 * h) * -q, 0], 2: [0, (0.5 * w - 1.3 * h) * 0.8 * q, 0], 3: [0.5 * h * q, 0, 0.35], 4: [-0.9, 0, 0], 6: [(-1.45 * w) * q, (-1.35 * w + 2.4 * h) * q, -0.25], 7: [(-1.1 * w + 0.95 * h) * q, 0, 0], 8: [0.3 * h * q, 0, 0], 9: [-0.45 * h * q, 0, 0.08], 10: [0.4 * h * q, 0, 0], 12: [0.4 * h * q, 0, -0.08], 13: [0.15, 0, 0], off: [0, -0.07 * h * q, 0] }; if (n === 1) return { 0: [0, (-0.6 * w + 1.2 * h) * -q, 0], 1: [0.1 * h * q, (-0.7 * w + 1.4 * h) * -q, 0], 2: [0, (-0.6 * w + 1.2 * h) * 0.8 * q, 0], 3: [0.2, 0, 0.4], 4: [-0.8, 0, 0], 6: [-1.4 * w * q, (1.35 * w - 2.5 * h) * q, -0.2], 7: [(-1.5 * w + 1.35 * h) * q, 0, 0], 9: [0.35 * h * q, 0, 0.08], 10: [0.2, 0, 0], 12: [-0.45 * h * q, 0, -0.08], 13: [0.45 * h * q, 0, 0], off: [0, -0.07 * h * q, 0] }; return { 1: [(-0.35 * w + 0.95 * h) * q, 0, 0], 2: [(0.2 * w - 0.5 * h) * q, 0, 0], 3: [(-2.9 * w + 2.0 * h) * q, 0, -0.18 * q], 4: [(-0.6 * w + 0.3 * h) * q, 0, 0], 6: [(-2.9 * w + 2.0 * h) * q, 0, 0.18 * q], 7: [(-0.6 * w + 0.3 * h) * q, 0, 0], 9: [-0.75 * h * q, 0, 0.1], 10: [0.85 * h * q, 0, 0], 12: [0.35 * h * q, 0, -0.1], 13: [0.55 * h * q, 0, 0], off: [0, (0.05 * w - 0.2 * h) * q, 0] }; },
    air: (v) => ({ 1: [0.12, 0, 0], 3: [-0.5, 0, 0.9], 4: [-0.5, 0, 0], 6: [-0.5, 0, -0.9], 7: [-0.5, 0, 0], 9: [-0.7, 0, 0.05], 10: [0.9, 0, 0], 12: [0.25, 0, -0.05], 13: [0.6, 0, 0], 15: [v > 0 ? 0.4 : -0.5, 0, 0], 16: [0.2, 0, 0] }),
    roll: () => ({ 1: [0.9, 0, 0], 2: [0.7, 0, 0], 3: [-1.1, 0, 0.3], 4: [-1.6, 0, 0], 6: [-1.1, 0, -0.3], 7: [-1.6, 0, 0], 9: [-1.9, 0, 0.1], 10: [2.1, 0, 0], 12: [-1.9, 0, -0.1], 13: [2.1, 0, 0], off: [0, -0.32, 0] }),
    hurt: () => ({ 1: [-0.35, 0.2, 0], 2: [-0.3, 0, 0.1], 3: [-0.6, 0, 1.0], 4: [-0.7, 0, 0], 6: [-0.6, 0, -1.0], 7: [-0.7, 0, 0], 9: [-0.35, 0, 0.12], 10: [0.5, 0, 0], 12: [0.2, 0, -0.12], 13: [0.5, 0, 0], off: [0, -0.05, 0] }),
    down: () => ({ 0: [-1.45, 0, 0], 2: [-0.1, 0.5, 0], 3: [-0.2, 0, 1.2], 6: [-0.2, 0, -1.2], 9: [-0.1, 0, 0.18], 12: [-0.3, 0, -0.15], 13: [0.5, 0, 0], off: [0, -0.72, 0] }),
    phone: (t) => ({ 1: [0.05, 0, 0], 2: [0.34, 0.12, 0], 3: [0.05, 0, 0.12], 6: [-0.62, 0.22, -0.08], 7: [-1.25 + s(t * 9) * 0.02, 0, 0], off: [0, s(t * 2.4) * 0.006, 0] }),
    hold: (t) => ({ 1: [-0.1, 0, 0], 2: [-0.35, 0, 0], 3: [0, 0, 2.42], 4: [-0.15, 0, 0], 6: [0, 0, -2.42], 7: [-0.15, 0, 0], 9: [0, 0, 0.08], 12: [0, 0, -0.08], off: [0, s(t * 3) * 0.008, 0] }),
    talk: (t, e = 1) => ({ 1: [0.03, s(t * 1.7) * 0.06, 0], 2: [s(t * 5.2) * 0.05 * e, s(t * 1.4) * 0.12, s(t * 2.1) * 0.05], 3: [-0.35 - s(t * 2.6) * 0.2 * e, 0, 0.16], 4: [-1.15 + s(t * 3.1) * 0.28 * e, 0, 0], 6: [0.02, 0, -0.13], 7: [-0.3, 0, 0], 9: [0, 0, 0.05], 12: [0, 0, -0.05], 15: [s(t * 1.3) * 0.05, 0, 0], off: [0, s(t * 2.2) * 0.006, 0] }),
    throwy: (t) => { const w = E.smooth(0, 0.3, t), h = E.smooth(0.3, 0.6, t); return { 1: [-0.2 * w + 0.5 * h, 0, 0], 3: [-2.4 * w + 1.4 * h, 0, -0.1], 4: [-0.7 * w, 0, 0], 6: [-2.4 * w + 1.4 * h, 0, 0.1], 7: [-0.7 * w, 0, 0], 9: [-0.3, 0, 0], 10: [0.3, 0, 0], 12: [0.3, 0, 0] }; },
    // Lily winding up a "No."; k: how charged
    wind: (t, k) => ({ 1: [-0.12 * k, 0, 0], 2: [0.12 - 0.3 * k, 0, s(t * 30) * 0.02 * k], 3: [0.35, 0, 0.55], 4: [-1.75, 0, 0], 6: [0.35, 0, -0.55], 7: [-1.75, 0, 0], 9: [-0.05, 0, 0.16], 12: [0.05, 0, -0.16], 15: [0.25 * k, 0, 0], 16: [s(t * 9) * 0.07 * k, 0, 0], off: [0, -0.03 * k, 0] }),
    no: () => ({ 1: [0.3, 0, 0], 2: [-0.1, 0, 0], 3: [0.65, 0, 0.5], 4: [-0.3, 0, 0], 6: [-1.5, 0.15, -0.05], 7: [-0.12, 0, 0], 9: [-0.35, 0, 0.1], 10: [0.3, 0, 0], 12: [0.35, 0, -0.1], 15: [-0.7, 0, 0], 16: [0.3, 0, 0], off: [0, -0.05, 0] }),
    water: (t) => ({ 1: [0.22, s(t * 0.8) * 0.16, 0], 2: [0.18, s(t * 0.8) * 0.1, 0], 3: [0.1, 0, 0.12], 4: [-0.4, 0, 0], 6: [-0.85, s(t * 0.8) * 0.2, -0.1], 7: [-0.35, 0, 0], 9: [-0.05, 0, 0.07], 12: [0.03, 0, -0.07], 15: [0.1, 0, 0] }),
    bouquet: (t) => ({ 1: [0.03 + s(t * 2) * 0.02, s(t * 0.9) * 0.05, 0], 2: [0.02, s(t * 0.9) * 0.12, s(t * 1.1) * 0.04], 3: [-0.55, 0, 0.06], 4: [-1.3, 0, -0.1], 6: [-0.55, 0, -0.12], 7: [-1.15, 0, 0.1], 9: [0, 0, 0.05], 12: [0, 0, -0.05], off: [0, Math.abs(s(t * 2)) * 0.01, 0] }),
    sing: (t) => ({ 1: [-0.12 + s(t * 4) * 0.06, s(t * 2) * 0.12, 0], 2: [-0.32 + s(t * 4) * 0.08, 0, s(t * 2) * 0.1], 3: [-1.15 + s(t * 2) * 0.2, 0, 0.75], 4: [-0.35, 0, 0], 6: [-0.6, 0, -0.1], 7: [-1.4, 0, 0.1], 9: [0, 0, 0.09], 12: [0, 0, -0.09], off: [0, Math.abs(s(t * 4)) * 0.025, 0] }),
    sad: (t) => ({ 1: [0.3, 0, 0], 2: [0.5, s(t * 1.2) * 0.08, 0], 3: [0.05, 0, 0.05], 4: [-0.1, 0, 0], 6: [-0.3, 0, -0.05], 7: [-0.6, 0, 0], off: [0, -0.02, 0] }),
    work: (t) => ({ 1: [0.28, 0, 0], 2: [0.3, 0, 0], 3: [-0.75, 0, 0.1], 4: [-0.95, 0, -0.1], 6: [-0.75 + s(t * 6) * 0.12, 0, -0.1], 7: [-0.95 + s(t * 6) * 0.22, 0, 0.1] }),
  };

  // ---- things people carry
  const item = (bone, at, f) => () => { const b = new MB(); f(b); return { bone, at, meshes: b.finish() }; };
  // (local to the hand: -y runs down past the fingers, +z is forward)
  C.items = {
    hammer: (d) => { const h = item(8, M.trs(d.hand[1][0], d.hand[1][1] - 0.01, 0.012, 0, 1.45, 0, 1.22), (b) => { b.use('wood', '#d89858'); b.tube([[0, -0.13, 0, 0.018], [0, 0.0, 0, 0.021], [0, 0.42, 0, 0.017]], 9, { tu: 1, tv: 2 }); b.use('satin', '#2a50a0'); b.tube([[0, -0.14, 0, 0.024], [0, 0.09, 0, 0.024]], 9); b.use('shiny', '#c8ccd6'); b.box(-0.032, 0.38, -0.04, 0.032, 0.455, 0.1); b.use('shiny', '#a4a8b4'); b.box(-0.038, 0.372, 0.09, 0.038, 0.463, 0.135); b.use('shiny', '#d8dce4'); b.tube([[0, 0.42, -0.03, 0.034, 0.036], [0, 0.418, -0.12, 0.028, 0.022], [0, 0.4, -0.2, 0.006, 0.005]], 8); }); return h(); },
    // the Portable Bidet: a squeezy bottle with a bent nozzle, in his left hand
    bidet: (d) => item(5, M.trs(d.hand[0][0], d.hand[0][1] - 0.01, 0.05, 0, 1.52, 0, 1.25), (b) => { b.use('shiny', '#f4f8fa'); b.tube([[0, -0.2, 0, 0.05], [0, -0.17, 0, 0.066], [0, -0.03, 0, 0.066], [0, 0.03, 0, 0.044], [0, 0.05, 0, 0.034]], 14); b.use('shiny', '#58b8f0'); b.tube([[0, -0.15, 0, 0.068], [0, -0.06, 0, 0.068]], 14, { cap0: false, cap1: false }); b.use('shiny', '#3a88d0'); b.tube([[0, 0.05, 0, 0.04], [0, 0.085, 0, 0.04]], 12); b.use('shiny', '#f4f8fa'); b.tube([[0, 0.08, 0, 0.018], [0, 0.17, 0, 0.016], [0, 0.23, 0.02, 0.015], [0, 0.26, 0.05, 0.018]], 9); })(),
    can: (d) => item(8, M.trs(d.hand[1][0], d.hand[1][1] - 0.04, 0.02, 0, 0.5, 0), (b) => { b.use('metal', '#7fae98'); b.cyl(0, -0.34, 0.02, 0.12, 0.24, 14, 0.105); b.use('satin', '#6a9a86'); b.tube([[0, -0.28, 0.12, 0.024], [0, -0.16, 0.28, 0.019], [0, -0.08, 0.36, 0.018]], 8); b.tube([[0, -0.09, 0.35, 0.02], [0, -0.05, 0.4, 0.05]], 10); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI, e = (i + 1) / 8 * Math.PI; b.beam([0, -0.1 + s(a) * 0.1, 0.02 + c(a) * 0.1], [0, -0.1 + s(e) * 0.1, 0.02 + c(e) * 0.1], 0.02); } })(),
    bouquet: (d) => item(8, M.trs(d.hand[1][0] + 0.03, d.hand[1][1], 0.03, 0, 1.75, 0, 1.3), (b) => { b.use('satin', '#f0e4c8'); b.tube([[0, -0.14, 0, 0.018], [0, 0, 0, 0.04], [0, 0.17, 0, 0.12]], 12, { cap1: false }); const cs = ['#e83850', '#f8a0c0', '#ffffff', '#f8d048', '#e83850', '#c060d8', '#ff8a70']; for (let i = 0; i < 13; i++) { const a = i * 2.4, r = Math.sqrt(i / 13) * 0.12; b.use('dahlia', cs[i % 7]); b.a = 0; const n = V.norm([c(a) * r * 5, 1, s(a) * r * 5]); E.Md.card(b, [c(a) * r, 0.21 - r * 0.25 + (i % 3) * 0.012, s(a) * r], 0.062, n, V.norm(V.cross(n, [1, 0, 0]))); b.use('satin', '#4c8c3c'); b.ball(c(a) * r * 1.05, 0.165 - r * 0.2, s(a) * r * 1.05, 0.03, 0.02, 0.03, 6, 4); } })(),
    pipe: (d) => item(8, M.trs(d.hand[1][0], d.hand[1][1] - 0.04, 0.05, 0, 0.6, 0), (b) => { b.use('wood', '#a85c30'); b.tube([[0, -0.03, 0.05, 0.026], [0, 0.03, 0.05, 0.03]], 10); b.use('satin', '#1c1418'); b.tube([[0, -0.02, 0.05, 0.014], [0, 0.0, -0.04, 0.011], [0, 0.03, -0.12, 0.009]], 8); })(),
  };
}());
