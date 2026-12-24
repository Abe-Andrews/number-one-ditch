'use strict';
// Every surface in the game, painted in code when the page loads.

(function () {
  const TAU = Math.PI * 2;
  const paint = (w, h, seed, f) => { const c = E.canvas(w, h), x = c.getContext('2d'); f(x, E.rng(seed), w, h); return c; };
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => { a = rgb(a); b = rgb(b); return 'rgb(' + a.map((v, i) => Math.round(v + (b[i] - v) * t)).join() + ')'; };
  E.mixHex = mix;
  // draw something so it wraps around the edges, and the texture tiles
  const wrap = (x, w, h, px, py, r, f) => { for (const ox of [0, -w, w]) for (const oy of [0, -h, h]) if (px + ox > -r && px + ox < w + r && py + oy > -r && py + oy < h + r) { x.save(); x.translate(px + ox, py + oy); f(x); x.restore(); } };
  const blot = (x, r, w, h, n, cols, r0, r1, a) => { for (let i = 0; i < n; i++) { const R = r0 + r() * (r1 - r0), c = cols[Math.floor(r() * cols.length)], A = a * (0.4 + r() * 0.6); wrap(x, w, h, r() * w, r() * h, R, (q) => { const g = q.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, c); g.addColorStop(1, c + '00'); q.globalAlpha = A; q.fillStyle = g; q.fillRect(-R, -R, R * 2, R * 2); }); } };
  const speck = (x, r, w, h, n, cols, s0, s1, a = 1) => { for (let i = 0; i < n; i++) { x.globalAlpha = a * (0.4 + r() * 0.6); x.fillStyle = cols[Math.floor(r() * cols.length)]; const s = s0 + r() * (s1 - s0); x.fillRect(r() * w, r() * h, s, s); } x.globalAlpha = 1; };

  const T = E.T = {
    white: () => paint(4, 4, 1, (x) => { x.fillStyle = '#fff'; x.fillRect(0, 0, 4, 4); }),
    grass: () => paint(512, 512, 2, (x, r, w, h) => {
      x.fillStyle = '#5b9a35'; x.fillRect(0, 0, w, h);
      blot(x, r, w, h, 60, ['#447f28', '#6fae40', '#84b84a', '#3d7426'], 30, 90, 0.5);
      for (let i = 0; i < 9000; i++) { // little brush strokes, all leaning a bit
        const c = ['#3f7a26', '#4f8f2e', '#66a63a', '#7fbb4a', '#9acb5e', '#58973a'][Math.floor(r() * r() * 6)], l = 5 + r() * 11, a = -1.57 + (r() - 0.5) * 1.3;
        wrap(x, w, h, r() * w, r() * h, 18, (q) => { q.globalAlpha = 0.35 + r() * 0.45; q.strokeStyle = c; q.lineWidth = 1 + r() * 1.8; q.beginPath(); q.moveTo(0, 0); q.quadraticCurveTo(Math.cos(a) * l * 0.5, Math.sin(a) * l * 0.5, Math.cos(a + 0.35) * l, Math.sin(a + 0.35) * l); q.stroke(); });
      }
    }),
    gravel: () => paint(512, 512, 3, (x, r, w, h) => {
      x.fillStyle = '#9c9080'; x.fillRect(0, 0, w, h); blot(x, r, w, h, 40, ['#857a6a', '#b4a894', '#8d8272'], 30, 80, 0.5);
      for (let i = 0; i < 3400; i++) { const R = 2 + r() * r() * 7, c = ['#c8bda8', '#a39884', '#877c6c', '#b7ab99', '#7d7468', '#d4cab8', '#a08a74'][Math.floor(r() * 7)], a = r() * 3; wrap(x, w, h, r() * w, r() * h, 9, (q) => { q.rotate(a); q.fillStyle = '#5a5046'; q.globalAlpha = 0.5; q.beginPath(); q.ellipse(0.8, 1.4, R, R * 0.75, 0, 0, TAU); q.fill(); q.globalAlpha = 1; q.fillStyle = c; q.beginPath(); q.ellipse(0, 0, R, R * 0.75, 0, 0, TAU); q.fill(); q.fillStyle = '#ffffff'; q.globalAlpha = 0.18; q.beginPath(); q.ellipse(-R * 0.25, -R * 0.25, R * 0.45, R * 0.3, 0, 0, TAU); q.fill(); }); }
    }),
    asphalt: () => paint(512, 512, 4, (x, r, w, h) => {
      x.fillStyle = '#55555c'; x.fillRect(0, 0, w, h); blot(x, r, w, h, 30, ['#46464e', '#66666c', '#4c4c54'], 40, 110, 0.55);
      speck(x, r, w, h, 14000, ['#3c3c44', '#77777c', '#8c8c90', '#48484f'], 1, 2.6, 0.7);
      x.strokeStyle = '#34343b'; x.globalAlpha = 0.5; for (let i = 0; i < 5; i++) { let px = r() * w, py = r() * h, a = r() * TAU; x.lineWidth = 1.2; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 14; k++) { a += (r() - 0.5) * 1.1; px += Math.cos(a) * 9; py += Math.sin(a) * 9; x.lineTo(px, py); } x.stroke(); } x.globalAlpha = 1;
    }),
    dirt: () => paint(512, 512, 5, (x, r, w, h) => {
      x.fillStyle = '#9a7448'; x.fillRect(0, 0, w, h); blot(x, r, w, h, 90, ['#80603a', '#b48c5a', '#8a6840', '#a88050'], 16, 70, 0.55); speck(x, r, w, h, 5000, ['#6e5030', '#c8a470', '#7c5c38'], 1, 4, 0.55);
    }),
    // concrete, a little sparkly; bunker sand; dark shredded mulch; close-cut grass
    concrete: () => paint(512, 512, 60, (x, r, w, h) => { x.fillStyle = '#cfc8ba'; x.fillRect(0, 0, w, h); blot(x, r, w, h, 40, ['#bdb5a5', '#ddd7ca', '#c4bcac'], 40, 120, 0.5); speck(x, r, w, h, 11000, ['#a9a193', '#e6e1d6', '#b7ae9c', '#98907f'], 1, 2.4, 0.55); }),
    sand: () => paint(512, 512, 61, (x, r, w, h) => { x.fillStyle = '#ecdcb2'; x.fillRect(0, 0, w, h); blot(x, r, w, h, 40, ['#e0cd9e', '#f6e9c8', '#dcc896'], 30, 90, 0.5); speck(x, r, w, h, 9000, ['#d2bc88', '#fbf2da', '#c8b080'], 1, 2.2, 0.5); x.globalAlpha = 0.28; x.strokeStyle = '#c4ad7a'; x.lineWidth = 3; for (let j = 0; j < 22; j++) { x.beginPath(); for (let i = 0; i <= 32; i++) x.lineTo(i * 16, j * 512 / 22 + Math.sin(i / 32 * TAU * 2 + j) * 5); x.stroke(); } x.globalAlpha = 1; }),
    mulch: () => paint(512, 512, 62, (x, r, w, h) => { x.fillStyle = '#4a3226'; x.fillRect(0, 0, w, h); for (let i = 0; i < 3600; i++) { const c = ['#6a4836', '#3a261c', '#7c5640', '#54392c', '#2e1e16', '#8a6450'][Math.floor(r() * 6)], l = 6 + r() * 16, a = r() * TAU; wrap(x, w, h, r() * w, r() * h, 18, (q) => { q.rotate(a); q.globalAlpha = 0.8; q.fillStyle = c; q.fillRect(-l / 2, -1.6, l, 3.2); }); } }),
    green: () => paint(512, 512, 63, (x, r, w, h) => { x.fillStyle = '#7cc452'; x.fillRect(0, 0, w, h); blot(x, r, w, h, 30, ['#70b848', '#8ad05e'], 40, 120, 0.5); speck(x, r, w, h, 12000, ['#5fa53c', '#98da6c', '#6cb446'], 1, 2.4, 0.5); }),
    // indoors: planks, tile, carpet, plaster, granite, rugs
    floor: () => paint(1024, 1024, 64, (x, r, w, h) => { for (let j = 0; j < 8; j++) { let px = -r() * 300; while (px < w) { const L = 260 + r() * 260, c = ['#c99a66', '#d2a572', '#bf8e5a', '#d8ae7e', '#c4945f'][Math.floor(r() * 5)]; x.fillStyle = c; x.fillRect(px, j * 128, L, 128); for (let i = 0; i < 26; i++) { x.globalAlpha = 0.14; x.fillStyle = r() < 0.6 ? '#8a5c30' : '#f0cf9e'; x.fillRect(px + r() * L * 0.6, j * 128 + r() * 124, 40 + r() * L * 0.5, 1 + r() * 2.5); } x.globalAlpha = 0.7; x.fillStyle = '#7a5230'; x.fillRect(px, j * 128, 3, 128); x.globalAlpha = 1; px += L; } x.fillStyle = '#80562f'; x.fillRect(0, j * 128 + 125, w, 3); } }),
    tile: () => paint(256, 256, 65, (x, r, w, h) => { x.fillStyle = '#d3cfc6'; x.fillRect(0, 0, w, h); for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const g = x.createLinearGradient(i * 128, j * 128, i * 128 + 128, j * 128 + 128); g.addColorStop(0, '#fbfaf6'); g.addColorStop(1, '#ece9e2'); x.fillStyle = g; x.fillRect(i * 128 + 3, j * 128 + 3, 122, 122); } }),
    saltillo: () => paint(512, 512, 66, (x, r, w, h) => { x.fillStyle = '#9a8068'; x.fillRect(0, 0, w, h); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const c = ['#c8693e', '#d47a4a', '#bb5c34', '#dc8a58', '#c4643c'][Math.floor(r() * 5)]; x.fillStyle = c; rr(x, i * 128 + 5, j * 128 + 5, 118, 118, 9); x.fill(); x.save(); x.clip(); blot(x, r, w, h, 3, ['#e8a070', '#a04c28'], 20, 60, 0.5); x.restore(); } speck(x, r, w, h, 4000, ['#8c4424', '#f0b084'], 1, 3, 0.3); }),
    carpet: () => paint(256, 256, 67, (x, r, w, h) => { x.fillStyle = '#c9c0b2'; x.fillRect(0, 0, w, h); speck(x, r, w, h, 16000, ['#b4aa9a', '#ddd6ca', '#a89e8e', '#e8e2d8'], 1, 3, 0.5); }),
    plaster: () => paint(256, 256, 68, (x, r, w, h) => { x.fillStyle = '#f4f2ee'; x.fillRect(0, 0, w, h); blot(x, r, w, h, 26, ['#eae7e1', '#fdfcfa'], 20, 70, 0.5); speck(x, r, w, h, 2600, ['#e2dfd8', '#ffffff'], 1, 2.4, 0.4); }),
    marble: () => paint(256, 256, 69, (x, r, w, h) => { x.fillStyle = '#e8e6e4'; x.fillRect(0, 0, w, h); blot(x, r, w, h, 20, ['#d0ced0', '#f8f7f6', '#c4c2c8'], 20, 60, 0.5); x.strokeStyle = '#a6a4ac'; for (let i = 0; i < 12; i++) { let px = r() * w, py = r() * h, a = r() * TAU; x.lineWidth = 0.6 + r() * 1.6; x.globalAlpha = 0.45; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 12; k++) { a += (r() - 0.5) * 0.9; px += Math.cos(a) * 12; py += Math.sin(a) * 12; x.lineTo(px, py); } x.stroke(); } x.globalAlpha = 1; }),
    // the living room rug, from the photos: navy, with pale leaves and white cranes
    rug: () => paint(768, 1024, 70, (x, r, w, h) => {
      x.fillStyle = '#2c3a52'; x.fillRect(0, 0, w, h); speck(x, r, w, h, 9000, ['#26324a', '#3a4a66', '#202a3c'], 1, 3, 0.5); x.strokeStyle = '#c9bd9c'; x.lineWidth = 10; x.strokeRect(26, 26, w - 52, h - 52); x.lineWidth = 3; x.strokeRect(46, 46, w - 92, h - 92);
      x.save(); x.beginPath(); x.rect(56, 56, w - 112, h - 112); x.clip(); for (let i = 0; i < 46; i++) { const px = r() * w, py = r() * h, a = r() * TAU, l = 60 + r() * 90; x.save(); x.translate(px, py); x.rotate(a); x.strokeStyle = x.fillStyle = ['#8fa08a', '#b9b796', '#6f8790', '#a8a27c'][i % 4]; x.globalAlpha = 0.85; x.lineWidth = 3; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(l * 0.5, -14, l, 0); x.stroke(); for (let k = 1; k < 7; k++) for (const s of [-1, 1]) { x.save(); x.translate(l * k / 7, -10 * Math.sin(k / 7 * Math.PI)); x.rotate(s * 0.9); x.beginPath(); x.ellipse(11, 0, 12, 4.5, 0, 0, TAU); x.fill(); x.restore(); } x.restore(); }
      for (const [px, py, s, f] of [[210, 230, 1.15, 1], [560, 380, 1, -1], [230, 610, 1, 1], [540, 800, 1.2, -1]]) { x.save(); x.translate(px, py); x.scale(s * f, s); x.fillStyle = '#f2ecdc'; x.beginPath(); x.ellipse(0, 0, 52, 22, -0.25, 0, TAU); x.fill(); x.beginPath(); x.moveTo(-10, -10); x.quadraticCurveTo(-60, -90, -120, -80); x.quadraticCurveTo(-60, -40, 20, 6); x.fill(); x.beginPath(); x.moveTo(0, -10); x.quadraticCurveTo(10, -100, 70, -120); x.quadraticCurveTo(50, -50, 36, 0); x.fill(); x.strokeStyle = '#f2ecdc'; x.lineWidth = 9; x.lineCap = 'round'; x.beginPath(); x.moveTo(44, -8); x.quadraticCurveTo(80, -20, 76, -56); x.quadraticCurveTo(76, -78, 98, -72); x.stroke(); x.fillStyle = '#d0543c'; x.beginPath(); x.arc(90, -78, 7, 0, TAU); x.fill(); x.strokeStyle = '#3c3a40'; x.lineWidth = 4; for (const q of [0, 14]) { x.beginPath(); x.moveTo(-36, 10 + q * 0.3); x.lineTo(-104, 40 + q); x.stroke(); } x.restore(); } x.restore();
    }),
    runner: () => paint(256, 768, 71, (x, r, w, h) => { x.fillStyle = '#9c4a3c'; x.fillRect(0, 0, w, h); x.fillStyle = '#e0c89c'; x.fillRect(14, 14, w - 28, h - 28); x.fillStyle = '#33506e'; x.fillRect(24, 24, w - 48, h - 48); for (let i = 0; i < 5; i++) { x.save(); x.translate(w / 2, 90 + i * 147); x.rotate(Math.PI / 4); for (const [s, c] of [[88, '#e0c89c'], [70, '#9c4a3c'], [46, '#e0c89c'], [26, '#33506e']]) { x.fillStyle = c; x.fillRect(-s / 2, -s / 2, s, s); } x.restore(); } speck(x, r, w, h, 5000, ['#241c20', '#ffffff'], 1, 2, 0.12); }),
    // what's outside the windows
    outside: () => paint(256, 256, 72, (x, r, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#8cc4f0'); g.addColorStop(0.5, '#dcf0fa'); x.fillStyle = g; x.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { x.fillStyle = ['#4c8a3a', '#68a84c', '#3c7630', '#82bc5c'][i % 4]; x.beginPath(); x.arc(r() * w, 128 + r() * 34, 16 + r() * 22, 0, TAU); x.fill(); } x.fillStyle = '#8ccc5a'; x.fillRect(0, 164, w, 92); x.fillStyle = '#a4dc6e'; for (let i = 0; i < 4; i++) x.fillRect(i * 64, 172, 32, 84); }),
    vines: () => paint(256, 256, 73, (x, r, w, h) => { x.fillStyle = '#f4f3f0'; x.fillRect(0, 0, w, h); x.strokeStyle = x.fillStyle = '#a9abb0'; for (let i = 0; i < 16; i++) { wrap(x, w, h, r() * w, r() * h, 60, (q) => { q.rotate(i * 1.7); q.lineWidth = 2; q.beginPath(); q.moveTo(-40, 0); q.quadraticCurveTo(0, -26, 40, 4); q.stroke(); for (let k = 0; k < 6; k++) { q.beginPath(); q.ellipse(-34 + k * 14, -12 + (k % 2) * 12, 8, 4, k, 0, TAU); q.fill(); } }); } }),
    leafy: () => paint(256, 256, 74, (x, r, w, h) => { x.fillStyle = '#fbfaf4'; x.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { const c = ['#4f9a48', '#78b858', '#2f7a44'][i % 3]; wrap(x, w, h, r() * w, r() * h, 26, (q) => { q.rotate(r() * TAU); q.fillStyle = c; for (const s of [-1, 0, 1]) { q.beginPath(); q.ellipse(s * 9, -Math.abs(s) * -5, 6, 15, s * 0.7, 0, TAU); q.fill(); } }); } for (let i = 0; i < 18; i++) wrap(x, w, h, r() * w, r() * h, 9, (q) => { q.fillStyle = '#f4c83c'; for (let k = 0; k < 5; k++) { q.rotate(TAU / 5); q.beginPath(); q.arc(0, 4.5, 3.6, 0, TAU); q.fill(); } }); }),
    books: () => paint(512, 256, 75, (x, r, w, h) => { x.fillStyle = '#2a1c14'; x.fillRect(0, 0, w, h); let px = 0; while (px < w) { const W = 14 + r() * 22, H = 170 + r() * 70, c = ['#b8423a', '#3a6a98', '#e0c070', '#4a8a5c', '#7a4a88', '#e8e0d0', '#c87838', '#2c4460', '#d8889c', '#5aa0a8'][Math.floor(r() * 10)]; x.fillStyle = c; x.fillRect(px, h - H, W - 2, H); x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(px + 2, h - H, 3, H); x.fillStyle = 'rgba(255,240,200,.8)'; x.fillRect(px + 4, h - H + 22, W - 10, 5); x.fillRect(px + 4, h - H + 34, W - 10, 3); px += W; } }),
    // white clapboard: one board per repeat of a quarter
    clap: () => paint(256, 256, 6, (x, r, w, h) => {
      for (let i = 0; i < 4; i++) { const g = x.createLinearGradient(0, i * 64, 0, i * 64 + 64); g.addColorStop(0, '#d9d8d2'); g.addColorStop(0.06, '#f4f3ee'); g.addColorStop(0.86, '#fbfaf6'); g.addColorStop(0.93, '#e4e2da'); g.addColorStop(0.95, '#a9a8a2'); g.addColorStop(1, '#a09f9a'); x.fillStyle = g; x.fillRect(0, i * 64, w, 64); }
      for (let i = 0; i < 160; i++) { x.globalAlpha = 0.05; x.fillStyle = r() < 0.5 ? '#8a8878' : '#fff'; x.fillRect(r() * w, r() * h, 20 + r() * 90, 1); } x.globalAlpha = 1;
    }),
    roof: () => paint(512, 512, 7, (x, r, w, h) => {
      x.fillStyle = '#4c4f5a'; x.fillRect(0, 0, w, h);
      for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const px = i * 64 + (j % 2) * 32, py = j * 64, c = ['#5b5f6b', '#535762', '#626672', '#4e525d', '#5e6069'][Math.floor(r() * 5)]; for (const o of [0, -w]) { const g = x.createLinearGradient(0, py, 0, py + 64); g.addColorStop(0, '#3c3f49'); g.addColorStop(0.12, c); g.addColorStop(0.8, c); g.addColorStop(1, '#74788a'); x.fillStyle = g; x.fillRect(px + o + 1.5, py, 61, 61); x.fillStyle = '#2b2d36'; x.fillRect(px + o, py + 60, 64, 4); x.fillRect(px + o + 62, py, 2.5, 64); } }
      speck(x, r, w, h, 7000, ['#3a3c46', '#80848f'], 1, 2.5, 0.35);
    }),
    // the garage's dark green cedar shakes
    shake: () => paint(512, 512, 8, (x, r, w, h) => {
      x.fillStyle = '#24423a'; x.fillRect(0, 0, w, h);
      for (let j = 0; j < 4; j++) { let px = -r() * 40; while (px < w) { const W = 34 + r() * 46, c = ['#2f5247', '#294a40', '#365c50', '#2b4e46'][Math.floor(r() * 4)], g = x.createLinearGradient(0, j * 128, 0, j * 128 + 128); g.addColorStop(0, '#1b332d'); g.addColorStop(0.14, c); g.addColorStop(1, mix('#365c50', '#4a7466', r())); x.fillStyle = g; x.fillRect(px, j * 128, W - 3, 122); for (let k = 0; k < 6; k++) { x.globalAlpha = 0.16; x.fillStyle = '#132620'; x.fillRect(px + r() * W, j * 128, 1.4, 120); } x.globalAlpha = 1; x.fillStyle = '#10201c'; x.fillRect(px + W - 3, j * 128, 3, 128); px += W; } x.fillStyle = '#0d1a17'; x.fillRect(0, j * 128 + 121, w, 7); }
    }),
    // whitewashed brick
    brick: () => paint(512, 512, 9, (x, r, w, h) => {
      x.fillStyle = '#bda48f'; x.fillRect(0, 0, w, h);
      for (let j = 0; j < 16; j++) for (let i = -1; i < 9; i++) { const px = i * 64 + (j % 2) * 32, py = j * 32, k = Math.floor((i + 8) % 8) * 31 + j * 7, c = ['#a4432f', '#8f3827', '#b2503a', '#983e2c', '#7f3226'][Math.floor(E.hash(k, 3) * 5)]; x.fillStyle = c; x.fillRect(px + 2, py + 2, 60, 28); x.fillStyle = 'rgba(255,210,180,.16)'; x.fillRect(px + 2, py + 2, 60, 4); x.fillStyle = 'rgba(40,10,5,.25)'; x.fillRect(px + 2, py + 26, 60, 4); }
      speck(x, r, w, h, 4000, ['#6e2c20', '#d08a70'], 1, 3, 0.3);
    }),
    wash: () => paint(512, 512, 10, (x, r, w, h) => { x.drawImage(E.canvases.brick, 0, 0); for (let i = 0; i < 260; i++) { const R = 8 + r() * 34, a = 0.25 + r() * 0.5; wrap(x, w, h, r() * w, r() * h, R, (q) => { q.globalAlpha = a; q.fillStyle = '#efe6dc'; q.beginPath(); q.ellipse(0, 0, R, R * 0.42, 0, 0, TAU); q.fill(); }); } }),
    // fieldstone wall and flagstone paving
    stone: () => paint(512, 512, 11, (x, r, w, h) => {
      x.fillStyle = '#5c5346'; x.fillRect(0, 0, w, h);
      for (let j = 0; j < 7; j++) { let px = 0; const y0 = j * h / 7; while (px < w - 8) { let W = 46 + r() * 74; if (w - px - W < 40) W = w - px; const c = ['#a99a80', '#8f8470', '#b8a88a', '#9c8c76', '#84796a', '#b09478', '#98938a'][Math.floor(r() * 7)], H = h / 7; x.fillStyle = '#3c352c'; rr(x, px + 2, y0 + 3, W - 3, H - 3, 12); x.fill(); const g = x.createLinearGradient(px, y0, px, y0 + H); g.addColorStop(0, mix(c, '#ffffff', 0.22)); g.addColorStop(0.35, c); g.addColorStop(1, mix(c, '#2a2018', 0.35)); x.fillStyle = g; rr(x, px + 3, y0 + 2, W - 7, H - 7, 12); x.fill(); px += W; } }
      speck(x, r, w, h, 5000, ['#5a5040', '#d8ccb0'], 1, 4, 0.22);
    }),
    flag: () => paint(512, 512, 12, (x, r, w, h) => {
      x.fillStyle = '#716a5a'; x.fillRect(0, 0, w, h);
      const cell = 512 / 5, P = []; for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) P.push([(i + 0.5 + (r() - 0.5) * 0.7) * cell, (j + 0.5 + (r() - 0.5) * 0.7) * cell, ['#b9ae98', '#a79d8a', '#c4b89e', '#9b9384', '#b3a48a', '#a8a69c'][Math.floor(r() * 6)]]);
      const im = x.getImageData(0, 0, w, h), d = im.data, C = P.map((p) => rgb(p[2]));
      for (let y = 0; y < h; y++) for (let X = 0; X < w; X++) { let a = 1e9, b = 1e9, k = 0; for (let n = 0; n < P.length; n++) { let dx = Math.abs(P[n][0] - X), dy = Math.abs(P[n][1] - y); if (dx > 256) dx = 512 - dx; if (dy > 256) dy = 512 - dy; const q = Math.hypot(dx, dy); if (q < a) { b = a; a = q; k = n; } else if (q < b) b = q; } const e = b - a, i = (y * w + X) * 4, s = e < 7 ? 0.5 : e < 13 ? 0.86 + (e - 7) * 0.03 : 1.02, nz = (E.noise(X / 22, y / 22) - 0.5) * 22 + (E.hash(X, y) - 0.5) * 12; for (let c = 0; c < 3; c++) d[i + c] = C[k][c] * s + nz; }
      x.putImageData(im, 0, 0);
    }),
    bark: () => paint(256, 512, 13, (x, r, w, h) => {
      x.fillStyle = '#7a6853'; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 520; i++) { const c = ['#5c4c3c', '#8f7c64', '#a08c72', '#4c3e30', '#6c5a48'][Math.floor(r() * 5)], l = 26 + r() * 70, W = 2 + r() * 7; wrap(x, w, h, r() * w, r() * h, 90, (q) => { q.globalAlpha = 0.55; q.fillStyle = c; q.beginPath(); q.ellipse(0, 0, W * 0.6, l * 0.5, (r() - 0.5) * 0.16, 0, TAU); q.fill(); }); }
    }),
    wood: () => planks(14, ['#a97a48', '#b98a56', '#9c6e40', '#b28250'], '#5e3f22'),
    oldwood: () => planks(15, ['#8b7a66', '#9a8872', '#7c6c5a', '#92806a'], '#453a2e'),
    whitewood: () => planks(16, ['#f2f0ea', '#ebe9e2', '#f6f5f0', '#eeece6'], '#c4c2ba'),
    redwood: () => planks(17, ['#a8342c', '#98291f', '#b03c32', '#a02e26'], '#5c1812'),
    // split firewood, seen end-on
    logs: () => paint(512, 512, 18, (x, r, w, h) => {
      x.fillStyle = '#20160e'; x.fillRect(0, 0, w, h);
      for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) { const R = 27 + r() * 6, a = r() * TAU, n = 3 + Math.floor(r() * 3), c = ['#c89a62', '#b98a54', '#d4aa74', '#a87c4c', '#c09060'][Math.floor(r() * 5)], cx = (i + 0.5 + (j % 2) * 0.5) * w / 9, cy = (j + 0.5) * h / 9; wrap(x, w, h, cx % w, cy, 36, (q) => { q.rotate(a); q.beginPath(); for (let k = 0; k < n; k++) { const t = k / n * TAU; q.lineTo(Math.cos(t) * R * 1.12, Math.sin(t) * R * 1.12); } q.closePath(); q.lineJoin = 'round'; q.lineWidth = 9; q.strokeStyle = '#6a4c30'; q.stroke(); q.lineWidth = 3; q.strokeStyle = c; q.fillStyle = c; q.fill(); q.globalAlpha = 0.3; q.strokeStyle = '#6a4424'; q.lineWidth = 1.4; for (let k = 1; k < 5; k++) { q.beginPath(); q.arc(R * 0.4, 0, k * 7, 2.2, 4.1); q.stroke(); } }); }
    }),
    // leaves on a clear card
    leaf: () => leafCard(20, (q, s) => { q.beginPath(); q.moveTo(0, -s); q.quadraticCurveTo(s * 0.75, -s * 0.2, 0, s); q.quadraticCurveTo(-s * 0.75, -s * 0.2, 0, -s); q.fill(); }, 130, 15, 25),
    blossom: () => leafCard(21, (q, s) => { for (let k = 0; k < 5; k++) { q.rotate(TAU / 5); q.beginPath(); q.ellipse(0, -s * 0.5, s * 0.36, s * 0.5, 0, 0, TAU); q.fill(); } q.fillStyle = '#ffe9a0'; q.beginPath(); q.arc(0, 0, s * 0.2, 0, TAU); q.fill(); }, 90, 12, 21),
    needles: () => paint(256, 256, 22, (x, r, w) => { x.lineCap = 'round'; for (let i = 0; i < 26; i++) { const a = -0.2 + i / 25 * 3.54, l = 60 + r() * 62; x.save(); x.translate(128, 40); x.rotate(a - 1.57); x.strokeStyle = '#6c6c6c'; x.lineWidth = 4; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, l * 1.5); x.stroke(); for (let k = 0; k < 22; k++) { const y = 8 + k / 22 * l * 1.5, s = 16 * (1 - k / 30); x.strokeStyle = 'rgb(' + [1, 1, 1].map(() => 150 + Math.floor(r() * 90)).join() + ')'; x.lineWidth = 3; x.beginPath(); x.moveTo(-s, y + s); x.lineTo(0, y); x.lineTo(s, y + s); x.stroke(); } x.restore(); } }),
    hedge: () => paint(256, 256, 23, (x, r, w, h) => { x.fillStyle = '#2f5a24'; x.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { const c = ['#3c7030', '#4c8438', '#24491c', '#5f9a44', '#33632a'][Math.floor(r() * 5)], s = 3 + r() * 5, a = r() * TAU; wrap(x, w, h, r() * w, r() * h, 10, (q) => { q.rotate(a); q.fillStyle = c; q.beginPath(); q.ellipse(0, 0, s * 0.55, s, 0, 0, TAU); q.fill(); }); } }),
    // tall grass, and the little lawn tufts
    blades: () => paint(256, 256, 24, (x, r, w, h) => { for (let i = 0; i < 44; i++) { const px = 16 + r() * 224, l = 110 + r() * 130, b = (r() - 0.5) * 80, W = 5 + r() * 6, v = Math.floor(150 + r() * 90); const g = x.createLinearGradient(0, h, 0, h - l); g.addColorStop(0, 'rgb(' + [v * 0.55, v * 0.62, v * 0.5].map(Math.round).join() + ')'); g.addColorStop(1, 'rgb(' + [v, v, v * 0.9].map(Math.round).join() + ')'); x.fillStyle = g; x.beginPath(); x.moveTo(px - W, h); x.quadraticCurveTo(px + b * 0.2, h - l * 0.6, px + b, h - l); x.quadraticCurveTo(px + b * 0.3 + W, h - l * 0.5, px + W, h); x.fill(); } }),
    flower: () => paint(128, 128, 25, (x) => { x.translate(64, 64); for (let k = 0; k < 8; k++) { x.rotate(TAU / 8); x.fillStyle = k % 2 ? '#ffffff' : '#ececec'; x.beginPath(); x.ellipse(0, -34, 14, 26, 0, 0, TAU); x.fill(); } x.fillStyle = '#ffd23c'; x.beginPath(); x.arc(0, 0, 15, 0, TAU); x.fill(); }),
    // a dahlia: rings and rings of petals
    dahlia: () => paint(256, 256, 26, (x) => { x.translate(128, 128); for (let j = 0; j < 6; j++) { const n = 18 - j * 2, R = 118 - j * 20; for (let k = 0; k < n; k++) { x.save(); x.rotate(k / n * TAU + j * 0.2); const v = 150 + j * 17; x.fillStyle = 'rgb(' + [v, v, v].join() + ')'; x.strokeStyle = 'rgba(60,60,60,.28)'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, -R * 0.35); x.quadraticCurveTo(R * 0.24, -R * 0.75, 0, -R); x.quadraticCurveTo(-R * 0.24, -R * 0.75, 0, -R * 0.35); x.fill(); x.stroke(); x.restore(); } } x.fillStyle = '#ffe08a'; x.beginPath(); x.arc(0, 0, 9, 0, TAU); x.fill(); }),
    glass: () => paint(256, 256, 27, (x, r, w, h) => { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#6f8db0'); g.addColorStop(0.45, '#3c5472'); g.addColorStop(1, '#2a3c54'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,.2)'; x.beginPath(); x.moveTo(20, 0); x.lineTo(95, 0); x.lineTo(20, h); x.lineTo(-55, h); x.fill(); }),
    metal: () => paint(128, 128, 28, (x, r, w, h) => { x.fillStyle = '#dcdfe2'; x.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { x.fillStyle = '#ffffff'; x.fillRect(i * 16, 0, 5, h); x.fillStyle = '#a4a9ae'; x.fillRect(i * 16 + 11, 0, 4, h); } }),
    wire: () => paint(128, 128, 29, (x) => { x.strokeStyle = '#8d9296'; x.lineWidth = 5; for (let i = -1; i < 5; i++) { x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32 + 128, 128); x.stroke(); x.beginPath(); x.moveTo(i * 32 + 128, 0); x.lineTo(i * 32, 128); x.stroke(); } }),
    hay: () => paint(256, 256, 30, (x, r, w, h) => { x.fillStyle = '#d2ae5e'; x.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { x.strokeStyle = ['#b58f42', '#e8cc82', '#c49e4e', '#f0da98'][Math.floor(r() * 4)]; x.lineWidth = 2; const a = (r() - 0.5) * 1.2, l = 10 + r() * 30, X = r() * w, y = r() * h; x.beginPath(); x.moveTo(X, y); x.lineTo(X + Math.cos(a) * l, y + Math.sin(a) * l); x.stroke(); } }),

    // ---- clothes
    // Nate's flannel, from his photo: olive and gray checks with cream lines
    plaid: () => paint(256, 256, 31, (x, r, w, h) => {
      x.fillStyle = '#7c8468'; x.fillRect(0, 0, w, h);
      const band = (v, p, s, c, a) => { x.globalAlpha = a; x.fillStyle = c; v ? x.fillRect(p, 0, s, h) : x.fillRect(0, p, w, s); };
      for (const v of [0, 1]) { band(v, 0, 74, '#454b3c', 0.62); band(v, 128, 46, '#3a4438', 0.55); band(v, 88, 12, '#f0ecdc', 0.72); band(v, 108, 6, '#f0ecdc', 0.6); band(v, 196, 10, '#f0ecdc', 0.7); band(v, 222, 18, '#a88a58', 0.42); band(v, 34, 5, '#c8c4ac', 0.55); }
      x.globalAlpha = 0.09; for (let i = 0; i < 256; i += 4) { x.fillStyle = i % 8 ? '#000' : '#fff'; x.save(); x.beginPath(); x.rect(0, 0, w, h); x.clip(); x.translate(i * 2 - 256, 0); x.rotate(0.785); x.fillRect(0, -300, 2, 800); x.restore(); } x.globalAlpha = 1;
    }),
    denim: () => paint(256, 256, 32, (x, r, w, h) => { x.fillStyle = '#48659c'; x.fillRect(0, 0, w, h); blot(x, r, w, h, 30, ['#5c7cb4', '#3c5588', '#6a8ac0'], 24, 70, 0.4); for (let i = 0; i < 3500; i++) { x.globalAlpha = 0.25; x.fillStyle = r() < 0.5 ? '#2c4070' : '#8ca8d4'; x.fillRect(r() * w, r() * h, 1, 4); } x.globalAlpha = 1; }),
    tweed: () => paint(256, 256, 33, (x, r, w, h) => { x.fillStyle = '#7d643e'; x.fillRect(0, 0, w, h); for (let i = 0; i < 32; i++) { const g = x.createLinearGradient(i * 8, 0, i * 8 + 8, 0); g.addColorStop(0, '#4d3b22'); g.addColorStop(0.5, '#a08558'); g.addColorStop(1, '#4d3b22'); x.fillStyle = g; x.fillRect(i * 8, 0, 8, h); } speck(x, r, w, h, 1600, ['#c0a470', '#43331e'], 1, 2, 0.4); }),
    hair: () => paint(256, 256, 34, (x, r, w, h) => { x.fillStyle = '#c4c4c4'; x.fillRect(0, 0, w, h); for (let i = 0; i < 420; i++) { const v = Math.floor(120 + r() * 135), X = r() * w, c = (r() - 0.5) * 26; x.globalAlpha = 0.45; x.strokeStyle = 'rgb(' + [v, v, v].join() + ')'; x.lineWidth = 1.5 + r() * 4; for (const o of [0, -w, w]) { x.beginPath(); x.moveTo(X + o, 0); x.quadraticCurveTo(X + o + c, h / 2, X + o, h); x.stroke(); } } x.globalAlpha = 1; }),
    puffer: () => paint(128, 256, 35, (x, r, w, h) => { for (let i = 0; i < 4; i++) { const g = x.createLinearGradient(0, i * 64, 0, i * 64 + 64); g.addColorStop(0, '#6f6f6f'); g.addColorStop(0.2, '#d8d8d8'); g.addColorStop(0.5, '#ffffff'); g.addColorStop(0.92, '#a8a8a8'); g.addColorStop(1, '#666666'); x.fillStyle = g; x.fillRect(0, i * 64, w, 64); } }),
    fur: () => paint(256, 256, 36, (x, r, w, h) => { x.fillStyle = '#b8b8b8'; x.fillRect(0, 0, w, h); for (let i = 0; i < 3200; i++) { const v = Math.floor(90 + r() * 165), l = 8 + r() * 14, a = 1.57 + (r() - 0.5) * 0.8; wrap(x, w, h, r() * w, r() * h, 22, (q) => { q.globalAlpha = 0.5; q.strokeStyle = 'rgb(' + [v, v, v].join() + ')'; q.lineWidth = 2; q.beginPath(); q.moveTo(0, 0); q.lineTo(Math.cos(a) * l, Math.sin(a) * l); q.stroke(); }); } }),

    // ---- signs and pictures
    farmSign: () => paint(512, 640, 40, (x, r, w, h) => {
      x.fillStyle = '#f4f1e6'; x.fillRect(0, 0, w, h); x.strokeStyle = '#1e7040'; x.lineWidth = 12; x.strokeRect(26, 26, w - 52, h - 52);
      x.textAlign = 'center'; x.fillStyle = '#1e7040'; x.font = 'bold 130px Georgia, serif'; x.fillText('HHF', w / 2, 158); x.fillStyle = '#1c1c20'; x.font = 'bold 54px Georgia, serif'; x.fillText('Hummingbird', w / 2, 232); x.fillText('Hill', w / 2, 470);
      x.fillStyle = '#1e7040'; x.font = 'bold 110px Georgia, serif'; x.fillText('FARM', w / 2, 580);
      x.save(); x.translate(w / 2 + 14, 338); x.fillStyle = '#16161a'; x.beginPath(); x.ellipse(0, 0, 50, 18, 0.35, 0, TAU); x.fill(); x.beginPath(); x.arc(-48, -24, 17, 0, TAU); x.fill(); x.beginPath(); x.moveTo(-58, -30); x.lineTo(-132, -42); x.lineTo(-60, -20); x.fill(); x.beginPath(); x.moveTo(-10, -8); x.quadraticCurveTo(30, -92, 88, -70); x.quadraticCurveTo(54, -30, 20, 2); x.fill(); x.beginPath(); x.moveTo(34, 8); x.lineTo(100, 34); x.lineTo(92, 56); x.lineTo(28, 18); x.fill(); x.restore();
    }),
    usflag: () => paint(380, 200, 41, (x) => { for (let i = 0; i < 13; i++) { x.fillStyle = i % 2 ? '#f6f4ee' : '#b8283a'; x.fillRect(0, i * 200 / 13, 380, 16); } x.fillStyle = '#2a3868'; x.fillRect(0, 0, 152, 108); x.fillStyle = '#fff'; for (let j = 0; j < 9; j++) for (let i = 0; i < (j % 2 ? 5 : 6); i++) { x.beginPath(); x.arc(14 + i * 25 + (j % 2 ? 12 : 0), 12 + j * 10.5, 3.4, 0, TAU); x.fill(); } }),
    brookSign: () => paint(256, 128, 42, (x, r, w, h) => { x.drawImage(E.canvases.wood, 0, 0, 512, 512, 0, 0, w, h); x.fillStyle = '#fff6dc'; x.font = 'bold 40px Georgia, serif'; x.textAlign = 'center'; x.fillText('BRADY', w / 2, 56); x.fillText('BROOK', w / 2, 100); }),
    hoop: () => paint(256, 192, 43, (x, r, w, h) => { x.fillStyle = '#eef2f6'; x.fillRect(0, 0, w, h); x.strokeStyle = '#2450a8'; x.lineWidth = 16; x.strokeRect(8, 8, w - 16, h - 16); x.strokeStyle = '#d23030'; x.lineWidth = 9; x.strokeRect(88, 74, 80, 66); }),
    gift: () => paint(256, 256, 44, (x, r, w, h) => { x.fillStyle = '#cf2434'; x.fillRect(0, 0, w, h); x.fillStyle = '#e5404e'; for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) if ((i + j) % 2) { x.beginPath(); x.arc(i * 32 + 16, j * 32 + 16, 6, 0, TAU); x.fill(); } x.fillStyle = '#f6cf3c'; x.fillRect(104, 0, 48, h); x.fillStyle = '#ffe684'; x.fillRect(112, 0, 9, h); }),
    door: () => paint(128, 256, 45, (x, r, w, h) => { x.fillStyle = '#2a2826'; x.fillRect(0, 0, w, h); x.strokeStyle = '#4a4742'; x.lineWidth = 5; for (const [a, b, c, d] of [[14, 16, 44, 92], [70, 16, 44, 92], [14, 130, 44, 108], [70, 130, 44, 108]]) { x.fillStyle = '#332f2c'; x.fillRect(a, b, c, d); x.strokeRect(a, b, c, d); } }),
    garageDoor: () => paint(512, 384, 46, (x, r, w, h) => { x.fillStyle = '#f0f0ec'; x.fillRect(0, 0, w, h); for (let j = 0; j < 4; j++) { x.fillStyle = '#c4c4be'; x.fillRect(0, j * 96, w, 5); for (let i = 0; i < 8; i++) { const X = i * 64 + 10, y = j * 96 + 18; x.fillStyle = '#c2c2bc'; x.fillRect(X, y, 46, 62); x.fillStyle = '#f6f6f2'; x.fillRect(X + 4, y + 5, 42, 57); x.fillStyle = '#e6e6e0'; x.fillRect(X + 9, y + 11, 31, 43); } } }),
    grille: () => paint(256, 128, 47, (x, r, w, h) => { x.fillStyle = '#d8dce0'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a2e34'; for (let i = 0; i < 6; i++) x.fillRect(12, 12 + i * 18, w - 24, 9); }),
  };
  function rr(x, a, b, w, h, r) { r = Math.min(r, w / 2, h / 2); x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
  E.rr = rr;
  function planks(seed, cols, gap) {
    return paint(512, 512, seed, (x, r, w, h) => {
      for (let j = 0; j < 4; j++) { const y = j * 128; x.fillStyle = cols[j]; x.fillRect(0, y, w, 128); for (let i = 0; i < 90; i++) { const yy = y + 8 + r() * 112, l = 80 + r() * 300, X = r() * w; x.globalAlpha = 0.13; x.fillStyle = r() < 0.6 ? gap : '#ffffff'; for (const o of [0, -w]) x.fillRect(X + o, yy, l, 1 + r() * 2.4); } x.globalAlpha = 0.9; x.fillStyle = gap; x.fillRect(0, y + 123, w, 5); x.globalAlpha = 0.35; x.fillStyle = '#ffffff'; x.fillRect(0, y, w, 3); x.globalAlpha = 1; }
    });
  }
  function leafCard(seed, shape, n, s0, s1) {
    return paint(256, 256, seed, (x, r) => {
      for (let i = 0; i < n; i++) { const k = i / n, a = r() * TAU, d = Math.sqrt(r()) * 104, s = s0 + r() * (s1 - s0), v = Math.floor(105 + k * 105 + r() * 45); x.save(); x.translate(128 + Math.cos(a) * d, 128 + Math.sin(a) * d); x.rotate(r() * TAU); x.fillStyle = 'rgb(' + [v, v, v * 0.96].map((q) => Math.min(255, Math.round(q))).join() + ')'; shape(x, s); x.restore(); }
    });
  }
  // signs and screens, painted for one level: E.paintTex(name, w, h, seed, fn)
  E.paintTex = (name, w, h, seed, f, o) => { T[name] = () => paint(w, h, seed, f); E.lateMats = E.lateMats || {}; E.lateMats[name] = o || {}; };
  E.texTools = { blot, speck, wrap, mix, paint, rr };
  // transparent texels take the average color, so leaves don't get dark halos as they shrink
  const bleed = (c) => { const x = c.getContext('2d'), im = x.getImageData(0, 0, c.width, c.height), d = im.data; let s = [0, 0, 0], n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) { s[0] += d[i]; s[1] += d[i + 1]; s[2] += d[i + 2]; n++; } s = s.map((v) => v / n); for (let i = 0; i < d.length; i += 4) if (d[i + 3] < 40) { d[i] = s[0]; d[i + 1] = s[1]; d[i + 2] = s[2]; d[i + 3] = Math.max(1, d[i + 3]); } return im; };

  E.canvases = {};
  E.loadTextures = () => {
    const C = E.canvases, X = {};
    for (const k in T) C[k] = T[k]();
    for (const k in C) X[k] = E.texFrom(['leaf', 'blossom', 'needles', 'blades', 'flower', 'dahlia', 'wire'].includes(k) ? bleed(C[k]) : C[k], { clamp: ['blades', 'flower', 'dahlia', 'farmSign', 'usflag'].includes(k) });
    E.X = X;
    const m = E.material, leaf = { prog: 'leaf', double: true, rim: 0, glow: 0.75, fade: 4.4 };
    for (const k of ['white', 'clap', 'roof', 'shake', 'brick', 'wash', 'stone', 'flag', 'bark', 'wood', 'oldwood', 'whitewood', 'redwood', 'logs', 'hay', 'plaid', 'denim', 'tweed', 'puffer', 'farmSign', 'brookSign', 'hoop', 'gift', 'door', 'garageDoor', 'grille', 'gravel', 'dirt', 'hedge', 'fur']) m(k, { tex: X[k], rim: ['clap', 'roof', 'flag', 'stone'].includes(k) ? 0.12 : 0.35 });
    m('bark', { tex: X.bark, rim: 0.35, fade: 4.6 }); // trunks melt away when the camera is right behind one
    m('hair', { tex: X.white, rim: 0.55, spec: 0.1 });
    m('skin', { tex: X.white, rim: 0.22, tint: [0.88, 0.88, 0.88, 1] });
    m('shiny', { tex: X.white, rim: 0.5, spec: 0.9 });
    m('satin', { tex: X.white, rim: 0.5, spec: 0.25 });
    m('metal', { tex: X.metal, rim: 0.4, spec: 0.5 });
    m('glass', { tex: X.glass, rim: 0.6, spec: 1.2 });
    m('lamp', { tex: X.white, emis: [2.2, 1.5, 0.7] });
    m('leaf', { ...leaf, tex: X.leaf }); m('blossom', { ...leaf, tex: X.blossom }); m('needles', { ...leaf, tex: X.needles });
    m('dahlia', { ...leaf, tex: X.dahlia, fade: 0, glow: 0.4 }); m('flower', { ...leaf, tex: X.flower, fade: 0, bend: 0.7, noShadow: true });
    m('blades', { ...leaf, tex: X.blades, fade: 0, bend: 0.85, wind: 1.4, glow: 0.6 }); m('lawn', { ...leaf, tex: X.blades, fade: 0, bend: 0.6, noShadow: true, wind: 0.8, glow: 0.35 });
    m('wire', { ...leaf, tex: X.wire, fade: 0, glow: 0, wind: 0 });
    m('usflag', { tex: X.usflag, prog: 'cloth', double: true, wind: 2.4 });
    m('cloth', { tex: X.white, prog: 'cloth', double: true, wind: 0.5 });
    m('matte', { tex: X.white, rim: 0.12 }); m('word', { tex: X.white, rim: 1, emis: [0.75, 0.42, 0.6] });
    m('cloth2', { tex: X.white, rim: 0.4, double: true });
    for (const k of ['concrete', 'floor', 'tile', 'saltillo', 'carpet', 'plaster', 'marble', 'rug', 'runner', 'vines', 'leafy', 'books', 'mulch', 'sand']) m(k, { tex: X[k], rim: 0.1, spec: k === 'floor' || k === 'marble' ? 0.16 : k === 'tile' || k === 'saltillo' ? 0.12 : 0 });
    m('outside', { tex: X.outside, rim: 0, emis: [1.1, 1.1, 1.05] }); m('sheer', { tex: X.white, prog: 'cloth', double: true, wind: 0.12, emis: [0.25, 0.25, 0.22], noShadow: true });
    for (const k in E.lateMats || {}) m(k, Object.assign({ tex: X[k], rim: 0.15 }, E.lateMats[k]));
    m('ground', { prog: 'terr', tex: X.grass, rim: 0, more: (u, bind) => { const q = E.W.ter, w = E.W.def.mow || [1, 1, 1, 3]; bind(1, X[q[0]], u.uT1); bind(2, X[q[1]], u.uT2); bind(3, X[q[2]], u.uT3); if (u.uMow) E.gl.uniform4fv(u.uMow, w); bind(5, E.X.splat, u.uSpl); E.gl.uniform4fv(u.uSplR, E.splatRect); } });
    m('water', { prog: 'water', tint: [0.045, 0.16, 0.24, 1], water: [0.9, 1, 0.5, 1], blend: true, noShadow: true });
    m('pool', { prog: 'water', tint: [0.05, 0.36, 0.55, 1], water: [1.5, 0.8, 1.6, 0], blend: true, noShadow: true });
    m('ghost', { tex: X.white, blend: true, noShadow: true, rim: 1 });
  };
}());
