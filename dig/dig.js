'use strict';
// "You Have Everything You Need": the trailer behind the QR code on Nate's real rock hammer.
// He taps the rock three times (which also lets a phone play sound), it cracks open, and the
// trailer runs by itself. Rules it keeps: no bosses fought, no areas, Father Eggmas is never shown
// (an empty shelf, his note, his laugh), and the number never gets to stay on screen.
//
// Each scene is { len, at: { frame: fn }, draw(t) }, 60 frames a second; draw only depends on t
// (and the chips flying around), so a scene can be looked at on its own: dig.go('coords'), dig.run(90).
(function () {
  const F = G.font, sfx = (n) => G.audio.sfx(n);
  const cv = document.getElementById('screen'), ctx = cv.getContext('2d');
  let W = 195, H = 340;

  // the canvas is small, and every one of its pixels is a whole number of the screen's pixels
  function fit() {
    const dpr = window.devicePixelRatio || 1, pw = innerWidth * dpr, ph = innerHeight * dpr;
    const s = Math.max(1, Math.floor(Math.min(pw / 180, ph / 210)));
    W = Math.ceil(pw / s); H = Math.ceil(ph / s);
    cv.width = W; cv.height = H;
    cv.style.width = (W * s) / dpr + 'px'; cv.style.height = (H * s) / dpr + 'px';
    ctx.imageSmoothingEnabled = false;
    snap = null;
  }

  // ---------------------------------------------------------------- music: the title tune, in a minor
  // key and marching, until the title itself, where it finally comes out in the major
  const MARCH = {
    lead: 'G4:4 C5:4 D#5:6 D5:2 | C5:4 G#4:4 G4:8 | G#4:4 C5:4 F5:6 D#5:2 | D5:12 R:4 | G4:4 C5:4 D#5:6 G5:2 | G#5:4 G5:4 D#5:8 | F5:4 D#5:4 D5:4 B4:4 | C5:12 R:4',
    bass: 'C3:4 C3:4 G2:4 G2:4 | G#2:4 G#2:4 D#2:4 D#2:4 | F2:4 F2:4 C3:4 C3:4 | G2:4 G2:4 G2:4 G2:4 | C3:4 C3:4 D#3:4 D#3:4 | F3:4 F3:4 C3:4 C3:4 | D3:4 D3:4 G2:4 G2:4 | C3:4 C3:4 C3:4 C3:4',
    drum: 'k:4 h:4 s:4 h:2 h:2',
  };
  // (start: which bar it comes in on, so the tune moves along each time the music is cut off)
  const from = (notes, bar) => { const b = notes.split(' | '); return [...b.slice(bar), ...b.slice(0, bar)].join(' | '); };
  const march = (bar) => ({
    bpm: 112,
    tracks: [
      { wave: 'square', vol: 0.11, notes: from(MARCH.lead, bar) },
      { wave: 'triangle', vol: 0.3, notes: from(MARCH.bass, bar) },
      { wave: 'square', vol: 0.03, notes: from(MARCH.bass, bar).replace(/([A-G]#?)(\d)/g, (m, n, o) => n + (+o + 1)) },
      { wave: 'noise', vol: 0.07, notes: MARCH.drum },
    ],
  });
  G.SONGS = {
    march0: march(0), march2: march(4), march3: march(5),
    title: {
      bpm: 100,
      tracks: [
        { wave: 'square', vol: 0.13, notes: 'G4:4 C5:4 E5:6 D5:2 | C5:4 A4:4 G4:8 | A4:4 C5:4 F5:6 E5:2 | D5:12 R:4 | G4:4 C5:4 E5:6 G5:2 | A5:4 G5:4 E5:8 | F5:4 E5:4 D5:4 B4:4 | C5:12 R:4' },
        { wave: 'triangle', vol: 0.32, notes: 'C3:8 G2:8 | A2:8 E2:8 | F2:8 C3:8 | G2:8 G2:8 | C3:8 E3:8 | F3:8 C3:8 | D3:8 G2:8 | C3:8 C3:8' },
        { wave: 'square', vol: 0.045, notes: 'E4:8 D4:8 | C4:8 B3:8 | C4:8 A3:8 | B3:8 D4:8 | E4:8 G4:8 | F4:8 E4:8 | D4:8 B3:8 | E4:8 E4:8' },
        { wave: 'noise', vol: 0.06, notes: 'k:4 h:4 s:4 h:4' },
      ],
    },
  };
  const play = (n) => G.audio.play(n), hush = () => G.audio.stop();

  // ---------------------------------------------------------------- sprites and text
  const sheet = new Image(); sheet.src = 'sprites.png?v=1';
  const AT = { d0: [0, 16, 23], d1: [17, 16, 23], d2: [34, 16, 23], blink: [51, 16, 23], hold: [68, 16, 23], up: [85, 16, 16], diag: [102, 16, 16], boulder: [119, 64, 48] };
  // one sprite, n times bigger; dark (0-1) fades it into the black
  const cache = new Map();
  function sprite(k, dark = 0) {
    const key = k + Math.round(dark * 12);
    if (cache.has(key)) return cache.get(key);
    const [sx, w, h] = AT[k], c = G.canvas(w, h), x = c.getContext('2d');
    x.drawImage(sheet, sx, 0, w, h, 0, 0, w, h);
    if (dark > 0) { x.globalCompositeOperation = 'source-atop'; x.fillStyle = `rgba(0,0,0,${Math.round(dark * 12) / 12})`; x.fillRect(0, 0, w, h); }
    if (sheet.complete && sheet.naturalWidth) cache.set(key, c);
    return c;
  }
  const GOLD = (r) => ['#fff4b0', '#ffe070', '#ffd040', '#ffb830', '#ff9a28', '#f07820', '#e05818', '#c84818', '#a83810'][r] || '#a83810';
  const WHITE = (r) => (r < 4 ? '#ffffff' : r < 6 ? '#d8d4e4' : '#a8a0bc');
  const RED = (r) => (r < 2 ? '#ffb0a8' : r < 4 ? '#f86858' : '#c83848');
  const lines = new Map();
  function bigImg(str, n, fill) {
    const key = str + n + (fill === GOLD ? 'g' : fill === RED ? 'r' : 'w');
    if (lines.has(key)) return lines.get(key);
    const c = G.canvas(F.bigWidth(str, n) + 4, 9 * n + 4);
    F.drawBig(c.getContext('2d'), str, 2, 2, n, fill, '#1c1424');
    lines.set(key, c);
    return c;
  }
  // a line of big text that slams in at frame t0 (too big, then just right), centered on cy
  function slam(str, cy, t, t0, n = 2, fill = WHITE) {
    const k = t - t0;
    if (k < 0) return;
    const im = bigImg(str, n, fill), s = k < 6 ? 1 + (6 - k) * 0.22 : 1, w = Math.round(im.width * s), h = Math.round(im.height * s);
    ctx.globalAlpha = Math.min(1, (k + 1) / 4);
    ctx.drawImage(im, Math.round((W - w) / 2), Math.round(cy - h / 2), w, h);
    ctx.globalAlpha = 1;
  }
  const small = (str, cy, col) => F.draw(ctx, str, Math.round((W - F.width(str)) / 2), Math.round(cy), col);
  const ease = (k) => { k = G.clamp(k, 0, 1); return 1 - (1 - k) ** 3; };
  const black = (a) => { if (a > 0) { ctx.fillStyle = `rgba(0,0,0,${Math.min(1, a)})`; ctx.fillRect(0, 0, W, H); } };

  // ---------------------------------------------------------------- chips, dust and sparkles
  let bits = [], shake = 0;
  const burst = (x, y, cols, n, sp, g = 0.12) => {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = sp * (0.3 + Math.random());
      bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * 0.5, g, t: 30 + Math.random() * 40, s: 1 + Math.floor(Math.random() * 3), c: cols[i % cols.length] });
    }
  };
  const STONE = ['#b0a8a0', '#8a827c', '#5e5854', '#d8d0c8'], GEM = ['#c898ff', '#f0d8ff', '#8a50d8', '#ffffff'];
  // two halves of the same jagged crack, down the middle of the rock (x, for each y)
  const JAG = [32, 33, 35, 34, 31, 29, 30, 33, 36, 35, 32, 30, 28];
  const jag = (y) => { const k = y / 4, i = Math.min(11, Math.floor(k)); return JAG[i] + (JAG[i + 1] - JAG[i]) * (k - i); };

  // ================================================================ THE ROCK
  let hits = 0, hitT = 99, hitAt = [0, 0];
  const rockN = () => 2, rockY = () => Math.round(H * 0.52);
  function drawRock(t) {
    const n = rockN(), cx = Math.round(W / 2), cy = rockY(), x = cx - 32 * n, y = cy - 24 * n;
    const open = hits >= 3 ? ease(hitT / 40) : 0, gap = Math.round(open * 34), j = hitT < 10 ? Math.round(Math.sin(hitT * 2.4) * (10 - hitT) * 0.4) : 0;
    // a soft light on it, so it isn't just floating in the dark
    const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, 100);
    g.addColorStop(0, hits >= 3 ? `rgba(200,152,255,${0.5 + open * 0.4})` : 'rgba(120,112,150,0.34)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, cy - 100, W, 200);
    const im = sprite('boulder');
    for (const side of [-1, 1]) {
      for (let r = 0; r < 48; r++) {
        const e = Math.round(jag(r)), sx = side < 0 ? 0 : e, w = side < 0 ? e : 64 - e;
        ctx.drawImage(im, sx, r, w, 1, x + sx * n + side * gap + j, y + r * n + Math.round(open * open * 10), w * n, n);
        // (it's a geode: the broken faces are lined with amethyst)
        if (open > 0 && r > 4 && r < 43) {
          const d = 2 + ((r * 7) % 3);
          ctx.fillStyle = GEM[(r * 5) % 3]; ctx.fillRect(x + e * n + side * gap + j + (side < 0 ? -d * n : 0), y + r * n + Math.round(open * open * 10), d * n, n);
        }
      }
    }
    // the cracks so far
    if (hits && hits < 3) {
      const from0 = hits === 1 ? 12 : 3, to = hits === 1 ? 30 : 45;
      for (let r = from0; r < to; r++) {
        const e = Math.round(jag(r));
        ctx.fillStyle = '#1c1424'; ctx.fillRect(x + e * n + j, y + r * n, n, n);
        ctx.fillStyle = hits === 2 ? '#c898ff' : '#3a3440'; ctx.fillRect(x + e * n + j + (hits === 2 ? 0 : 1), y + r * n, hits === 2 ? 1 : n - 1, n);
        if (hits === 2 && r % 9 === 4) for (let q = 1; q < 8; q++) { ctx.fillStyle = '#1c1424'; ctx.fillRect(x + (e + (r % 2 ? q : -q)) * n + j, y + (r + (q >> 1)) * n, n, n); }
      }
    }
    // the hammer comes down where he tapped
    if (hitT < 16) {
      const k = hitT < 4 ? 'up' : 'diag', m = 3, im2 = sprite(k);
      ctx.save(); ctx.translate(hitAt[0] + (hitT < 4 ? 10 : 6), hitAt[1] + (hitT < 4 ? 8 : 14)); ctx.scale(-1, 1);
      ctx.drawImage(im2, hitT < 4 ? -24 : -44, hitT < 4 ? -44 : -14, 16 * m, 16 * m); ctx.restore();
    }
    black((open > 0.4 && hitT > 46) ? (hitT - 46) / 24 : 0);
  }
  function tapRock(x, y) {
    if (hits >= 3 || (hits && hitT < 12)) return;
    // (a tap anywhere counts; the hammer lands on the rock either way)
    const n = rockN(), cx = W / 2, cy = rockY();
    hitAt = [G.clamp(x, cx - 24 * n, cx + 24 * n), G.clamp(y, cy - 16 * n, cy + 16 * n)];
    hits++; hitT = 0; shake = 4 + hits * 3;
    sfx('clank'); if (hits > 1) sfx('crack');
    burst(hitAt[0], hitAt[1], hits === 3 ? GEM : STONE, hits * 14, 1.6 + hits * 0.6);
    if (hits === 3) sfx('boom');
  }

  // ================================================================ THE SCENES
  const mid = () => Math.round(H / 2);
  const E6 = '#f86858';
  // the Ditch's coordinates (the same ones as on the paper). Each character and the frame it lands;
  // a 6 stops the music, sits there for a moment, and gets scratched out
  const ROWS = [
    ['36°33\'29"N', [40, 52, 148, 158, 166, 174, 184, 192, 200, 210]],
    ['76°20\'18"W', [232, 244, 324, 334, 342, 350, 360, 368, 376, 386]],
  ];
  const SCRATCH = [[0, 1, 52], [1, 1, 244]];
  const NATE_STOP = 150, SWING = 214, IMPACT = 222, BREAK = 282;

  const SCENES = {
    shelf: {
      len: 250,
      at: { 1: () => play('march0'), 40: () => sfx('creak'), 100: () => thud(5), 135: () => thud(7) },
      draw(t) {
        const cx = Math.round(W / 2), sy = mid() + 28, on = t < 12 ? 0 : t < 18 ? 0.5 : t < 24 ? 0 : 1;
        if (on) {
          ctx.globalAlpha = on;
          // the wall behind it: old striped paper, only where the light reaches
          ctx.save(); ctx.beginPath(); ctx.ellipse(cx, sy - 34, 72, 62, 0, 0, Math.PI * 2); ctx.clip();
          ctx.fillStyle = '#2e2838'; ctx.fillRect(cx - 80, sy - 100, 160, 140);
          ctx.fillStyle = '#342e40'; for (let i = -80; i < 80; i += 12) ctx.fillRect(cx + i, sy - 100, 6, 140);
          // ...and the egg-shaped spot where the paper never faded, because somebody always sat there
          ctx.fillStyle = '#75668c'; for (let r = -42; r < 0; r++) { const k = (r + 18) / (r < -18 ? 24 : 18), w = Math.round(17 * Math.sqrt(Math.max(0, 1 - k * k * (r < -18 ? 1 : 0.8)))); ctx.fillRect(cx - w, sy + r, w * 2, 1); }
          ctx.restore();
          // the shelf
          ctx.fillStyle = '#1c1424'; ctx.fillRect(cx - 53, sy - 1, 106, 10);
          ctx.fillStyle = '#b87840'; ctx.fillRect(cx - 52, sy, 104, 3); ctx.fillStyle = '#8a5428'; ctx.fillRect(cx - 52, sy + 3, 104, 5);
          ctx.fillStyle = '#6a3c1c'; for (let i = 0; i < 9; i++) ctx.fillRect(cx - 48 + i * 11 + (i % 3), sy + 4 + (i % 3), 7, 1);
          for (const bx of [-38, 32]) { ctx.fillStyle = '#1c1424'; ctx.fillRect(cx + bx - 1, sy + 8, 8, 13); ctx.fillStyle = '#6a3c1c'; ctx.fillRect(cx + bx, sy + 9, 6, 11); }
          // dust, except right there
          ctx.fillStyle = '#c8b8a0'; for (let i = -50; i < 50; i++) if (Math.abs(i) > 13 && G.hash(i, 3) > 0.35) ctx.fillRect(cx + i, sy, 1, 1);
          // a cobweb already
          ctx.fillStyle = '#a8a0bc'; for (let i = 0; i < 9; i++) { ctx.fillRect(cx - 50 + i, sy + 8 + (9 - i), 1, 1); if (i < 6) ctx.fillRect(cx - 50 + i, sy + 8 + Math.round((6 - i) * 0.8), 1, 1); }
          // motes drifting through the light
          ctx.fillStyle = '#d8ccb0'; for (let i = 0; i < 12; i++) { const a = G.hash(i, 1), b = G.hash(i, 2); ctx.globalAlpha = on * (0.25 + 0.35 * Math.sin(t * 0.04 + i)); if (ctx.globalAlpha > 0.05) ctx.fillRect(Math.round(cx - 56 + ((a * 112 + t * 0.1) % 112)), Math.round(sy - 74 + ((b * 70 + t * 0.12 * (0.5 + a)) % 70)), 1, 1); }
          ctx.globalAlpha = 1;
          // the edge of the light
          const g = ctx.createRadialGradient(cx, sy - 34, 34, cx, sy - 34, 74); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.92)');
          ctx.fillStyle = g; ctx.fillRect(cx - 80, sy - 110, 160, 108);
        }
        slam('FATHER EGGMAS', sy - 134, t, 100); slam('IS GONE.', sy - 110, t, 135, 2, RED);
        black((t - 232) / 16);
      },
    },
    note: {
      len: 290,
      at: { 6: () => sfx('swing'), 138: () => { sfx('hohoho'); shake = 4; } },
      draw(t) {
        const k = ease(t / 26), cx = Math.round(W / 2), cy = Math.round(mid() + (1 - k) * H * 0.8), w = 170, h = 128;
        ctx.save(); ctx.translate(cx, cy); ctx.rotate((1 - k) * 0.9 - 0.04);
        // a torn-off sheet, taped up
        ctx.fillStyle = '#000'; ctx.globalAlpha = 0.5; ctx.fillRect(-w / 2 + 4, -h / 2 + 5, w, h); ctx.globalAlpha = 1;
        ctx.fillStyle = '#e8dcc0'; ctx.fillRect(-w / 2, -h / 2, w, h);
        for (let i = 0; i < w; i += 3) { const d = Math.round(G.hash(i, 8) * 4); ctx.fillRect(-w / 2 + i, h / 2, 3, d); }
        ctx.fillStyle = '#d0c098'; for (let i = 0; i < 7; i++) ctx.fillRect(-w / 2 + 10, -h / 2 + 30 + i * 15, w - 20, 1);
        ctx.fillStyle = 'rgba(248,240,200,0.75)'; ctx.fillRect(-20, -h / 2 - 7, 40, 13);
        const ink = '#8a1828', write = (s, y, n, t0) => {
          const shown = s.slice(0, Math.max(0, Math.floor((t - t0) / 2)));
          let x = -Math.round(F.bigWidth(s, n) / 2);
          for (const ch of shown) { const c = inkGlyph(ch, ink); ctx.drawImage(c, x, y, c.width * n, c.height * n); x += (F.width(ch) + 1) * n; }
        };
        write('THE NUMBER', -49, 2, 30); write('ONE DITCH', -29, 2, 52); write('SHALL BE MINE.', -9, 2, 72); write('HO HO HO.', 24, 2, 138);
        ctx.restore();
        if (t > 30 && t < 100 && t % 4 === 0 && t !== this.last) { this.last = t; sfx('blip'); }
        black((t - 272) / 16);
      },
    },
    you: {
      len: 260,
      at: { 12: () => thud(4), 130: () => { hush(); thud(8); }, 184: () => sfx('blip') },
      draw(t) {
        if (t < 120) { slam('SOMEBODY', mid() - 24, t, 12); slam('HAS TO', mid(), t, 12); slam('STOP HIM.', mid() + 24, t, 12); } else {
          slam('IT\'S YOU.', mid() - 8, t, 130, 3, GOLD);
          if (t > 184) small('SORRY.', mid() + 22, '#a8a0bc');
        }
        black((t - 244) / 14);
      },
    },
    hammer: {
      len: 215,
      at: { 1: () => play('march2'), 10: () => thud(4), 20: () => sfx('swing'), 34: () => sfx('swing'), 48: () => sfx('swing'), 66: () => { sfx('clank'); shake = 9; burst(W / 2, mid() + 20, ['#ffffff', '#f8e070', '#a8b0c0'], 26, 2.2); } },
      draw(t) {
        const k = Math.min(1, t / 66), n = 6, im = sprite('up'), bob = t > 66 ? Math.round(Math.sin((t - 66) / 18) * 2) : 0, cy = mid() + 24 + bob;
        slam('YOU HAVE', mid() - 84, t, 10); slam('THE HAMMER.', mid() - 60, t, 10, 2, GOLD);
        if (t > 14) {
          if (k >= 1) rays(W / 2, cy, t);
          ctx.save(); ctx.translate(Math.round(W / 2), Math.round(cy - (1 - ease(k)) * H * 0.7)); ctx.rotate((1 - ease(k)) * -14);
          ctx.drawImage(im, -8 * n, -8 * n, 16 * n, 16 * n); ctx.restore();
          // a glint along the steel
          const q = t - 92; if (q > 0 && q < 24) star(W / 2 - 24 + q * 2.4, cy - 36, q < 12 ? q / 2 : (24 - q) / 2);
        }
        black((t - 200) / 14);
      },
    },
    coords: {
      len: 520,
      at: {
        10: () => thud(4), 52: gotcha, 88: scratch, 148: () => play('march3'), 244: gotcha, 272: scratch, 398: () => sfx('buzz'), 414: () => thud(7),
      },
      draw(t) {
        slam('YOU HAVE THE', mid() - 84, t, 10); slam('COORDINATES.', mid() - 60, t, 10, 2, GOLD);
        const n = 3;
        ROWS.forEach(([str, when], r) => {
          const y = mid() - 24 + r * 36; let x = Math.round((W - F.bigWidth(str, n)) / 2);
          [...str].forEach((ch, i) => {
            const bad = SCRATCH.find((s) => s[0] === r && s[1] === i), w = (F.width(ch) + 1) * n;
            if (t >= when[i] && ch !== ' ') {
              const k = bad ? t - bad[2] : 99, j = bad && k < 34 ? ((k >> 1) % 2 ? 1 : -1) : 0;
              const im = bigImg(ch, n, bad ? RED : WHITE); ctx.drawImage(im, x - 2 + j, y - 2);
              if (t === when[i] && !bad && this.last !== t) { this.last = t; sfx('blip'); }
              // scratched out: a fast, angry scribble (it never gets a clean look again)
              if (bad) { const s0 = r ? 28 : 36, m = G.clamp((k - s0) / 14, 0, 1); if (m > 0) scribble(x - 1, y - 3, F.width(ch) * n, 7 * n + 4, m); }
            }
            x += w;
          });
        });
        // the cursor
        if (t > 30 && t < 398 && (t >> 4) & 1) { const r = t < 222 ? 0 : 1, [str, when] = ROWS[r]; let x = Math.round((W - F.bigWidth(str, n)) / 2); [...str].forEach((ch, i) => { if (t >= when[i]) x += (F.width(ch) + 1) * n; }); ctx.fillStyle = '#78e070'; ctx.fillRect(x, mid() - 24 + r * 36, 3, 7 * n); }
        slam('NICE TRY.', mid() + 74, t, 414, 2, RED);
        black((t - 504) / 14);
      },
    },
    nate: {
      len: BREAK + 1,
      at: {
        1: hush, 30: () => sfx('step'), [NATE_STOP + 28]: () => sfx('blip'), [SWING]: () => sfx('swing'),
        [IMPACT]: () => { sfx('clank'); sfx('crack'); sfx('boom'); shake = 14; burst(W / 2 + 8, mid() + 40, ['#ffffff', '#c8e8ff', '#f8e070'], 34, 3); },
        [IMPACT + 26]: () => sfx('crack'), [IMPACT + 44]: () => sfx('crack'),
      },
      draw(t) {
        const k = Math.min(1, t / NATE_STOP), n = 5, walking = t < NATE_STOP, f = walking ? ['d1', 'd0', 'd2', 'd0'][(t >> 3) % 4] : t > NATE_STOP + 14 && t < NATE_STOP + 22 ? 'blink' : 'd0';
        const size = Math.max(1, Math.round(1 + k * (n - 1))), dark = G.clamp(1.1 - k * 1.25, 0, 1), feet = Math.round(mid() - 14 + k * 74);
        if (walking && t % 16 === 0 && t > 24 && t !== this.last) { this.last = t; sfx('step'); }
        // he brings his own light
        const g = ctx.createRadialGradient(W / 2, feet - 40, 4, W / 2, feet - 40, 96); g.addColorStop(0, `rgba(248,208,120,${0.28 * k})`); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        if (k > 0.2) { ctx.fillStyle = `rgba(0,0,0,${0.5})`; ctx.beginPath(); ctx.ellipse(W / 2, feet - size, 7 * size, 2 * size, 0, 0, Math.PI * 2); ctx.fill(); }
        const raise = t >= NATE_STOP + 28 && t < SWING, x = Math.round(W / 2 - 8 * size), y = feet - 23 * size;
        ctx.drawImage(sprite(raise ? 'hold' : f, dark), x, y, 16 * size, 23 * size);
        // the hammer: at his side, up over his head, then straight at the glass
        const H0 = (img, q, hx, hy, s = size) => { const p = img === 'up' ? [8, 15] : [2, 14]; ctx.save(); ctx.translate(x + hx * size, y + hy * size); ctx.rotate((q * Math.PI) / 2); ctx.drawImage(sprite(img, dark), -p[0] * s, -p[1] * s, 16 * s, 16 * s); ctx.restore(); };
        if (t < NATE_STOP + 28) H0('up', 2, 13, 14 + (walking && (t >> 3) % 2 ? 1 : 0));
        else if (raise) H0('up', 0, 14, 4);
        else if (t < IMPACT) H0('diag', 1, 11, 13, size + 1);
        else H0('up', 2, 9, 12, size + 2);
        if (t >= IMPACT) cracks(t - IMPACT);
      },
    },
    title: {
      len: 330,
      at: { 1: () => { sfx('glass'); sfx('boom'); shake = 12; }, 26: () => play('title') },
      draw(t) {
        const cy = mid(), k = ease((t - 8) / 30);
        if (k > 0) {
          rays(W / 2, cy, t, 0.5 * k);
          const s = 'JOURNEY TO THE'; F.draw(ctx, s, Math.round((W - F.width(s)) / 2), cy - 62, '#ffffff', { shadow: '#1c1424' });
          const a = bigImg('NUMBER ONE', 3, GOLD), b = bigImg('DITCH', 5, GOLD), bob = Math.round(Math.sin(t / 30) * 1.5);
          ctx.drawImage(a, Math.round((W - a.width) / 2), cy - 46); ctx.drawImage(b, Math.round((W - b.width) / 2), cy - 8 + bob);
          for (let i = 0; i < 7; i++) { const q = (t + i * 31) % 84; if (q < 16) star(W / 2 + (G.hash(i, Math.floor((t + i * 31) / 84)) - 0.5) * 170, cy - 50 + G.hash(i, 9 + Math.floor((t + i * 31) / 84)) * 90, q < 8 ? q / 2 : (16 - q) / 2); }
        }
        shards(t);
        black((t - 312) / 16);
      },
    },
    save: {
      len: Infinity,
      at: { 14: () => thud(5), 46: () => { sfx('clank'); thud(5); }, 130: hush, 170: () => sfx('hohoho'), 178: () => { shake = 3; } },
      draw(t) {
        slam('NOW GO SAVE', mid() - 14, t, 14); slam('THE DITCH.', mid() + 12, t, 46, 2, GOLD);
        // a laugh, from somewhere in the dark
        if (t > 170 && t < 290) { ctx.globalAlpha = 0.55 * Math.min(1, (t - 170) / 20, (290 - t) / 40); ['ho', 'ho', 'ho'].forEach((s, i) => { if (t > 170 + i * 19) F.draw(ctx, s, Math.round(W / 2 - 30 + i * 24), mid() + 62 - i * 5, '#f86858'); }); ctx.globalAlpha = 1; }
        if (t > 380) { ctx.globalAlpha = Math.min(1, (t - 380) / 40) * 0.6; small('TAP TO WATCH AGAIN', H - 34, '#9890a8'); ctx.globalAlpha = 1; }
      },
    },
  };
  const ORDER = Object.keys(SCENES);

  // ---- the pieces those scenes share
  function thud(n) { shake = Math.max(shake, n); sfx('thud'); }
  function gotcha() { hush(); sfx('wrong'); shake = 8; }
  function scratch() { sfx('scratch'); shake = 5; }
  const inkCache = new Map();
  function inkGlyph(ch, col) {
    if (!inkCache.has(ch)) { const c = G.canvas(Math.max(1, F.width(ch) + 1), 9); F.draw(c.getContext('2d'), ch, 0, 0, col); inkCache.set(ch, c); }
    return inkCache.get(ch);
  }
  function rays(x, y, t, a = 0.8) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,210,110,${0.13 * a})`;
    for (let i = 0; i < 10; i++) { const q = t * 0.006 + (i * Math.PI) / 5, R = i % 2 ? 130 : 180; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(q - 0.12) * R, y + Math.sin(q - 0.12) * R); ctx.lineTo(x + Math.cos(q + 0.12) * R, y + Math.sin(q + 0.12) * R); ctx.fill(); }
    ctx.restore();
  }
  function star(x, y, r) { x = Math.round(x); y = Math.round(y); r = Math.round(r); ctx.fillStyle = '#fff4c0'; ctx.fillRect(x - r, y, r * 2 + 1, 1); ctx.fillRect(x, y - r, 1, r * 2 + 1); ctx.fillStyle = '#fff'; ctx.fillRect(x - 1, y - 1, 3, 3); }
  function scribble(x, y, w, h, m) {
    const N = 170;
    for (let i = 0; i < N * m; i++) {
      const p = i / N, zig = Math.abs(((p * 11) % 2) - 1);
      ctx.fillStyle = i % 3 ? '#f8f8f0' : '#d8d4e4'; ctx.fillRect(Math.round(x + zig * w), Math.round(y + p * h + (zig - 0.5) * 3), 2, 2);
    }
  }
  // the glass: cracks spread from where he hit it, then it all comes down
  const hub = () => [Math.round(W / 2 + 8), mid() + 40];
  const SPOKES = Array.from({ length: 13 }, (_, i) => (i / 13) * Math.PI * 2 + (G.hash(i, 4) - 0.5) * 0.3);
  const ringAt = (i, r) => { const R = [0, 26, 62, 120, 420][r]; const [hx, hy] = hub(), a = SPOKES[i % 13] + (r && r < 4 ? (G.hash(i % 13, r + 5) - 0.5) * 0.22 : 0), d = R * (r < 4 ? 0.8 + G.hash(i % 13, r) * 0.45 : 1); return [hx + Math.cos(a) * d, hy + Math.sin(a) * d]; };
  function cracks(k) {
    const reach = k < 26 ? 1.7 : k < 44 ? 2.8 : 4;
    ctx.save();
    for (const [col, off] of [['#000000', 1], ['#e8f4ff', 0]]) {
      ctx.strokeStyle = col; ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i < 13; i++) {
        for (let r = 0; r < 4; r++) {
          const m = G.clamp(reach - r, 0, 1); if (!m) continue;
          const [ax, ay] = ringAt(i, r), [bx, by] = ringAt(i, r + 1);
          ctx.moveTo(ax + off, ay + off); ctx.lineTo(ax + (bx - ax) * m + off, ay + (by - ay) * m + off);
          if (r && m === 1 && (i + r) % 3) { const [qx, qy] = ringAt(i + 1, r); ctx.moveTo(ax + off, ay + off); ctx.lineTo(qx + off, qy + off); }
        }
      }
      ctx.stroke();
    }
    ctx.restore();
    if (k < 5) { ctx.fillStyle = `rgba(255,255,255,${0.7 - k * 0.14})`; ctx.fillRect(0, 0, W, H); }
  }
  let snap = null; // the last look at the glass before it falls
  function shards(t) {
    if (!snap || t > 90) return;
    for (let i = 0; i < 13; i++) {
      for (let r = 0; r < 4; r++) {
        const p = [ringAt(i, r), ringAt(i + 1, r), ringAt(i + 1, r + 1), ringAt(i, r + 1)], mx = (p[0][0] + p[2][0]) / 2, my = (p[0][1] + p[2][1]) / 2, [hx, hy] = hub();
        const q = Math.max(0, t - r * 3), a = Math.atan2(my - hy, mx - hx), v = 1.1 + G.hash(i, r + 20) * 1.6, dx = Math.cos(a) * v * q, dy = Math.sin(a) * v * q * 0.6 + 0.09 * q * q;
        if (my + dy > H + 420) continue;
        ctx.save(); ctx.translate(mx + dx, my + dy); ctx.rotate((G.hash(i, r + 30) - 0.5) * 0.07 * q); ctx.translate(-mx, -my);
        ctx.beginPath(); p.forEach(([x, y], j) => (j ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath();
        ctx.save(); ctx.clip(); ctx.drawImage(snap, 0, 0); ctx.restore();
        ctx.strokeStyle = 'rgba(232,244,255,0.7)'; ctx.stroke(); ctx.restore();
      }
    }
    if (t < 6) { ctx.fillStyle = `rgba(255,255,255,${0.6 - t * 0.1})`; ctx.fillRect(0, 0, W, H); }
  }

  // ================================================================ RUNNING IT
  let scene = 'rock', t = 0;
  function go(name) { scene = name; t = 0; if (name !== 'title') bits = []; for (const k in SCENES) SCENES[k].last = -1; }
  function restart() { hush(); hits = 0; hitT = 99; go('rock'); }
  function step() {
    t++; G.tick++; hitT++;
    if (shake > 0) shake -= 0.5;
    for (const b of bits) { b.x += b.vx; b.y += b.vy; b.vy += b.g; b.t--; }
    bits = bits.filter((b) => b.t > 0);
    if (scene === 'rock') { if (hits >= 3 && hitT > 80) go('shelf'); return; }
    const S = SCENES[scene];
    if (S.at[t]) S.at[t]();
    if (t >= S.len) {
      if (scene === 'nate') { draw(true); snap = G.canvas(W, H); snap.getContext('2d').drawImage(cv, 0, 0); }
      go(ORDER[ORDER.indexOf(scene) + 1]);
    }
  }
  function draw(still) {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    if (shake > 0 && !still) ctx.translate(Math.round((Math.random() - 0.5) * shake), Math.round((Math.random() - 0.5) * shake));
    if (scene === 'rock') {
      drawRock(t);
      if (hits < 3) {
        slam('YOU HAVE', rockY() - 108, t, 20); slam('A HAMMER.', rockY() - 84, t, 20); slam('USE IT.', rockY() + 78, t, 80, 2, GOLD);
        if (t > 150 && (hits || t % 90 < 66)) small(hits === 0 ? '(On the rock. With your finger.)' : hits === 1 ? 'Again.' : 'One more.', rockY() + 104, '#9890a8');
      }
    } else SCENES[scene].draw(t);
    for (const b of bits) { ctx.fillStyle = b.c; ctx.fillRect(Math.round(b.x), Math.round(b.y), b.s, b.s); }
  }

  // the game is mixed for headphones and a laptop; this is for a phone's little speaker, so
  // everything goes through a boost (and a limiter, so the loud parts don't crackle) on its way out
  const plug = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (to, ...rest) {
    if (!(to instanceof AudioDestinationNode)) return plug.call(this, to, ...rest);
    const up = this.context.createGain(), lim = this.context.createDynamicsCompressor();
    up.gain.value = 3; lim.threshold.value = -9; lim.knee.value = 0; lim.ratio.value = 12; lim.attack.value = 0.002; lim.release.value = 0.15;
    plug.call(this, up); plug.call(up, lim); plug.call(lim, to);
    return to;
  };

  // sounds the game doesn't have, made the same way: a thump under the words, a footstep, and glass
  // (they go through the game's drums and bass, so they're as loud as the rest of it)
  const game = G.audio.sfx, I = G.audio.inst, made = {
    thud: () => { I.kick(); I.tom(false); },
    wrong: () => game('slip'), // (what the game plays when Nate slips and says it)
    step: () => I.tom(false),
    hohoho: () => { game('hohoho'); game('hohoho'); },
    scratch: () => { for (let i = 0; i < 7; i++) setTimeout(() => I.snare(), i * 34); },
    glass: () => { for (let i = 0; i < 9; i++) setTimeout(() => I.pan(84 + Math.floor(Math.random() * 18), 0.35), i * 38); game('crack'); },
  };
  G.audio.sfx = (n) => (made[n] ? made[n]() : game(n));

  // a phone only lets sound start from a finished tap, so both ends of one ask for it. (audioSession:
  // newer iPhones then play it even with the ringer switch on silent)
  const wake = () => { try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* fine */ } G.audio.unlock(); };
  cv.addEventListener('pointerdown', (e) => {
    wake();
    const r = cv.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * W, y = ((e.clientY - r.top) / r.height) * H;
    if (scene === 'rock') tapRock(x, y);
    else if (scene === 'save' && t > 380) restart();
  });
  for (const ev of ['pointerup', 'touchend', 'click']) cv.addEventListener(ev, wake);
  cv.addEventListener('contextmenu', (e) => e.preventDefault());
  addEventListener('keydown', (e) => { if (e.repeat || !/^(Space|Enter|KeyZ)$/.test(e.code)) return; wake(); if (scene === 'rock') tapRock(W / 2 + 6, rockY() - 10); else if (scene === 'save' && t > 380) restart(); });
  addEventListener('resize', fit);

  fit();
  let last = 0, owed = 0;
  function frame(now) {
    // (60 steps a second whatever the screen does; a pause, like a locked phone, doesn't get caught up on)
    owed += Math.min(100, now - last); last = now;
    if (window.dig.paused) owed = 0;
    while (owed >= 1000 / 60) { owed -= 1000 / 60; step(); }
    if (!window.dig.paused) draw();
    requestAnimationFrame(frame);
  }
  // (for checking a scene by itself, from the console)
  window.dig = { paused: false, go, restart, tap: tapRock, run: (n) => { for (let i = 0; i < n; i++) step(); draw(true); }, where: () => [scene, t, W, H] };
  requestAnimationFrame(frame);
})();
