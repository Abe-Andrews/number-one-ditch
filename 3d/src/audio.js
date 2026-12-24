'use strict';
// Sound: the 2-D game's effects, fuller arrangements of its themes, and the outdoors.
(function () {
  let ctx = null, master, sfx, mus, amb, verb, noiseBuf, song = null, next = 0, step = 0, el = null, muted = false;
  const N = (m) => 440 * Math.pow(2, (m - 69) / 12), NAMES = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
  const A = E.Au = {};
  function init() {
    if (ctx) { if (ctx.state !== 'running') ctx.resume().catch(() => {}); if (el && el.paused) el.play().catch(() => {}); return; }
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* only iPhones have this: play even with the ringer off */ }
    ctx = new (window.AudioContext || window.webkitAudioContext)(); A.ctx = ctx; if (ctx.state !== 'running') ctx.resume().catch(() => {});
    master = ctx.createGain(); master.gain.value = muted ? 0 : 0.8; const cp = ctx.createDynamicsCompressor(); master.connect(cp); cp.connect(ctx.destination);
    const g = (v, to) => { const q = ctx.createGain(); q.gain.value = v; q.connect(to); return q; };
    sfx = g(0.5, master); mus = g(0.42, master); amb = g(0.5, master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    verb = ctx.createConvolver(); const ir = ctx.createBuffer(2, ctx.sampleRate * 1.6, ctx.sampleRate); for (let c = 0; c < 2; c++) { const q = ir.getChannelData(c); for (let i = 0; i < q.length; i++) q[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / q.length, 3.2); } verb.buffer = ir; const vg = g(0.32, master); verb.connect(vg);
    mus.connect(verb);
    // a little wind, and the brook when you're near it
    for (const [k, f, q] of [['wind', 420, 0.5], ['brook', 1500, 0.7]]) { const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true; const fl = ctx.createBiquadFilter(); fl.type = 'bandpass'; fl.frequency.value = f; fl.Q.value = q; const v = g(0, amb); s.connect(fl); fl.connect(v); s.start(); A[k] = v; }
  }
  const env = (g, t, d, v, a = 0.004) => { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + d); };
  const tone = (f, t, d, type, v, to, bus) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); env(g, t, d, v); o.connect(g); g.connect(bus || sfx); o.start(t); o.stop(t + d + 0.02); };
  const noise = (t, d, v, f, bus, type = 'bandpass') => { const s = ctx.createBufferSource(), g = ctx.createGain(), l = ctx.createBiquadFilter(); s.buffer = noiseBuf; l.type = type; l.frequency.value = f; l.Q.value = 0.8; env(g, t, d, v); s.connect(l); l.connect(g); g.connect(bus || sfx); s.start(t, Math.random() * 0.8); s.stop(t + d + 0.02); };
  const FX = {
    text: (t) => { tone(988, t, 0.06, 'sine', 0.2); tone(1319, t + 0.06, 0.12, 'sine', 0.2); }, slip: (t) => { [[70, 0], [69, 0.16], [68, 0.32], [67, 0.48]].forEach(([n, d], i) => { tone(N(n), t + d, i > 2 ? 0.7 : 0.16, 'sawtooth', 0.12, i > 2 ? N(60) : 0); tone(N(n - 12), t + d, i > 2 ? 0.7 : 0.16, 'square', 0.09, i > 2 ? N(48) : 0); }); noise(t, 0.3, 0.4, 300, 0, 'lowpass'); },
    blip: (t) => tone(1046, t, 0.025, 'square', 0.05), menu: (t) => tone(784, t, 0.04, 'square', 0.08),
    select: (t) => { tone(784, t, 0.05, 'square', 0.09); tone(1175, t + 0.05, 0.08, 'square', 0.09); },
    swing: (t) => { noise(t, 0.16, 0.5, 1800); tone(260, t, 0.1, 'triangle', 0.15, 700); }, spin: (t) => { for (let i = 0; i < 3; i++) noise(t + i * 0.13, 0.18, 0.5, 1400 + i * 500); tone(200, t, 0.45, 'triangle', 0.16, 900); },
    cut: (t) => { noise(t, 0.12, 0.4, 4000); noise(t + 0.03, 0.1, 0.25, 6500); }, hit: (t) => { tone(330, t, 0.09, 'square', 0.18, 90); noise(t, 0.08, 0.5, 1200); tone(120, t, 0.14, 'sine', 0.5, 50); },
    hurt: (t) => tone(500, t, 0.18, 'sawtooth', 0.14, 120), poof: (t) => { noise(t, 0.3, 0.55, 900); tone(200, t, 0.2, 'triangle', 0.15, 60); },
    tooth: (t) => { tone(1568, t, 0.07, 'triangle', 0.2); tone(2093, t + 0.05, 0.16, 'triangle', 0.2); }, heart: (t) => [72, 76, 79].forEach((n, i) => tone(N(n), t + i * 0.05, 0.12, 'triangle', 0.18)),
    door: (t) => { noise(t, 0.15, 0.4, 500); tone(150, t, 0.12, 'triangle', 0.2); }, bump: (t) => { tone(120, t, 0.09, 'square', 0.12, 60); noise(t, 0.05, 0.2, 500); }, dash: (t) => { noise(t, 0.2, 0.4, 1500); tone(180, t, 0.15, 'triangle', 0.14, 420); },
    cluck: (t) => { tone(620, t, 0.05, 'square', 0.05, 520); tone(560, t + 0.08, 0.05, 'square', 0.05, 480); }, bawk: (t) => { tone(500, t, 0.18, 'sawtooth', 0.09, 900); tone(820, t + 0.14, 0.16, 'square', 0.06, 430); },
    boom: (t) => { noise(t, 0.6, 0.9, 400, 0, 'lowpass'); noise(t, 0.25, 0.4, 2500); tone(110, t, 0.45, 'sine', 0.5, 35); }, clank: (t) => { tone(1900, t, 0.16, 'square', 0.1, 1500); tone(2750, t, 0.24, 'sine', 0.16, 2500); noise(t, 0.05, 0.3, 5200); }, fuse: (t) => noise(t, 0.05, 0.1, 7000), yell: (t) => { tone(330, t, 0.35, 'sawtooth', 0.08, 520); tone(247, t, 0.35, 'square', 0.05, 392); }, growl: (t) => { for (let i = 0; i < 7; i++) tone(74 + Math.random() * 22, t + i * 0.09, 0.12, 'sawtooth', 0.22, 52); noise(t, 0.6, 0.35, 260); },
    no: (t) => { tone(659, t, 0.09, 'square', 0.1); tone(440, t + 0.09, 0.3, 'square', 0.12, 330); tone(110, t, 0.35, 'sine', 0.5, 45); noise(t, 0.25, 0.4, 900); }, weak: (t) => { tone(420, t, 0.1, 'triangle', 0.1); tone(330, t + 0.1, 0.16, 'triangle', 0.08, 280); }, ready: (t) => { tone(1318, t, 0.08, 'triangle', 0.2); tone(1976, t + 0.06, 0.25, 'triangle', 0.2); },
    bell: (t) => [0, 0.18, 0.36].forEach((d) => { tone(1568, t + d, 0.5, 'triangle', 0.14); tone(2349, t + d, 0.3, 'sine', 0.06); }), jump: (t) => tone(300, t, 0.13, 'triangle', 0.13, 560), land: (t) => noise(t, 0.07, 0.25, 320), pop: (t) => { noise(t, 0.05, 0.9, 2600); tone(900, t, 0.07, 'square', 0.12, 160); },
    fanfare: (t) => [[67, 0], [71, 0.12], [74, 0.24], [79, 0.36], [78, 0.62], [79, 0.76]].forEach(([n, d], i) => { tone(N(n), t + d, i > 2 ? 0.5 : 0.2, 'triangle', 0.24); tone(N(n - 12), t + d, 0.25, 'square', 0.05); }),
    stepG: (t) => noise(t, 0.05, 0.09 + Math.random() * 0.05, 2600), stepR: (t) => { noise(t, 0.045, 0.2, 3800 + Math.random() * 900); noise(t + 0.015, 0.04, 0.12, 5200); }, stepH: (t) => { noise(t, 0.035, 0.14, 700); tone(130, t, 0.04, 'sine', 0.13, 70); },
    bird: (t) => { const f = 2400 + Math.random() * 1600; for (let i = 0; i < 2 + Math.random() * 3; i++) tone(f * (1 + Math.random() * 0.2), t + i * 0.13, 0.09, 'sine', 0.035, f * (0.8 + Math.random() * 0.5), amb); }, yelp: (t) => { tone(980, t, 0.09, 'triangle', 0.3, 1750); tone(1650, t + 0.08, 0.16, 'triangle', 0.28, 800); }, whine: (t) => { tone(720, t, 0.3, 'sine', 0.16, 980); tone(960, t + 0.26, 0.4, 'sine', 0.14, 520); },
    woof: (t) => { tone(190, t, 0.16, 'sawtooth', 0.4, 90); noise(t, 0.12, 0.7, 520); tone(110, t, 0.2, 'sine', 0.6, 60); tone(170, t + 0.22, 0.14, 'sawtooth', 0.28, 84); noise(t + 0.22, 0.1, 0.5, 480); }, bark: (t) => { tone(260, t, 0.16, 'sawtooth', 0.34, 110); noise(t, 0.1, 0.6, 700); tone(120, t, 0.24, 'sine', 0.55, 55); },
    honk: (t) => { for (const d of [0, 0.17]) { tone(330, t + d, 0.13, 'sawtooth', 0.16, 290); tone(436, t + d, 0.13, 'square', 0.07, 380); } }, bushonk: (t) => { for (const d of [0, 0.3]) { tone(311, t + d, 0.24, 'sawtooth', 0.12); tone(392, t + d, 0.24, 'sawtooth', 0.1); } }, hiss: (t) => noise(t, 0.6, 0.4, 5200),
    squeak: (t) => { tone(1500, t, 0.09, 'triangle', 0.25, 2500); tone(2400, t + 0.1, 0.12, 'triangle', 0.22, 1500); }, chest: (t) => [67, 72, 76, 79].forEach((n, i) => tone(N(n), t + i * 0.07, 0.2, 'triangle', 0.2)), buzz: (t) => { for (let i = 0; i < 5; i++) { tone(110, t + i * 0.05, 0.04, 'sawtooth', 0.16); noise(t + i * 0.05, 0.03, 0.22, 6200); } },
    bassRiff: (t) => [[40, 0], [40, 0.22], [43, 0.44], [45, 0.62], [40, 0.92], [38, 1.14], [40, 1.36]].forEach(([n, d]) => { tone(N(n), t + d, 0.3, 'triangle', 0.55); tone(N(n), t + d, 0.2, 'sawtooth', 0.12); }), clap: (t) => { for (let i = 0; i < 26; i++) noise(t + Math.random() * 1.5, 0.04, 0.12 + Math.random() * 0.14, 1500 + Math.random() * 1600); }, clank: (t) => { tone(1100, t, 0.18, 'square', 0.08, 900); tone(1720, t, 0.25, 'triangle', 0.12); noise(t, 0.05, 0.4, 4000); },
    spray: (t) => { noise(t, 0.13, 0.26, 3300); noise(t, 0.12, 0.12, 6400); }, fill: (t) => { const f = 420 + (E.S.water || 0) * 700; tone(f, t, 0.09, 'sine', 0.24, f * 1.35); noise(t, 0.08, 0.1, 1800); }, splash: (t) => { noise(t, 0.35, 0.6, 1300); tone(300, t, 0.2, 'sine', 0.2, 90); }, golf: (t) => { tone(1900, t, 0.05, 'triangle', 0.3, 900); noise(t, 0.03, 0.5, 4200); }, thud: (t) => { tone(140, t, 0.14, 'sine', 0.5, 50); noise(t, 0.06, 0.3, 400); }, rustle: (t) => { for (let i = 0; i < 5; i++) noise(t + i * 0.05 + Math.random() * 0.03, 0.06, 0.22, 3000 + Math.random() * 2500); },
    cricket: (t) => { for (let i = 0; i < 4; i++) tone(4300, t + i * 0.045, 0.03, 'sine', 0.018, 0, amb); },
  };
  A.sfx = (n) => { if (ctx && FX[n]) FX[n](ctx.currentTime + 0.001); };
  const VO = { Hannah: [311, 'triangle'], Doron: [104, 'triangle'], Ben: [175, 'triangle'], 'Prof. Sunderlin': [139, 'triangle'], 'Prof. Carley': [300, 'triangle'], 'Jack Braun': [185, 'triangle'], Bismarck: [147, 'triangle'], Vendor: [208, 'triangle'], Gus: [110, 'triangle'], 'Dr. Nataro': [123, 'triangle'], 'Campus Safety': [128, 'triangle'], Brooks: [196, 'triangle'], 'Pyro Pete': [120, 'triangle'], Superfan: [220, 'triangle'], Attendant: [156, 'triangle'], 'Grandma Rose': [277, 'triangle'], 'Big Earl': [87, 'triangle'], Referee: [175, 'triangle'], Lemonade: [349, 'triangle'], Carny: [139, 'triangle'], 'El EEENGLISH': [98, 'triangle'], Nate: [165, 'triangle'], Mikey: [262, 'triangle'], Michelle: [330, 'triangle'], Lily: [392, 'triangle'], Dad: [118, 'triangle'], Abe: [131, 'triangle'], Anette: [294, 'triangle'], 'Paul McCartney Lady': [233, 'triangle'], Golfer: [147, 'sawtooth'], Server: [220, 'triangle'], Diner: [196, 'triangle'] };
  A.voice = (who) => { if (!ctx) return; const v = VO[who] || [520, 'sine']; const f = v[0] * (0.9 + Math.random() * 0.24); tone(f, ctx.currentTime, 0.055, v[1], VO[who] ? 0.17 : 0.05, f * 0.86); };

  // ---- the Bedminster theme, from the 2-D game: plucked melody, a second voice, soft chords, a bass
  const P = (s) => { const o = []; let t = 0; for (const b of s.split('|')) for (const n of b.trim().split(/\s+/)) { const [a, l] = n.split(':'); if (a !== 'R') { const m = /([A-G]#?)(\d)/.exec(a); o.push([t, NAMES[m[1]] + 12 * (+m[2] + 1), +l]); } t += +l; } return o; };
  const TUNES = {
    home: { bpm: 96, mel: P('B4:4 D5:4 G5:6 F#5:2 | E5:4 D5:4 B4:8 | C5:4 E5:4 A5:6 G5:2 | F#5:12 R:4 | B4:4 D5:4 G5:6 B5:2 | A5:4 G5:4 E5:8 | C5:4 B4:4 A4:4 D5:4 | G4:12 R:4'), bas: P('G2:8 D3:8 | C3:8 G2:8 | A2:8 E3:8 | D3:8 D2:8 | G2:8 B2:8 | C3:8 E3:8 | A2:8 D3:8 | G2:16'), ch: [[55, 59, 62], [55, 60, 64], [57, 60, 64], [54, 57, 62], [55, 59, 62], [55, 60, 64], [54, 57, 60], [55, 59, 62]] },
  };
  Object.assign(TUNES, { dusk: Object.assign({}, TUNES.home, { bpm: 78, soft: true }) });
  // more for other levels: A.tune('name', { bpm, mel, bas, ch, soft, drive }), eight bars of 16ths
  A.tune = (n, o) => { TUNES[n] = Object.assign({}, o, { mel: P(o.mel), bas: P(o.bas) }); };
  const pluck = (m, t, d, v) => { const f = N(m); tone(f, t, d * 1.5 + 0.25, 'triangle', v, 0, mus); tone(f * 2, t, 0.22, 'sine', v * 0.35, 0, mus); tone(f * 1.003, t, 0.12, 'sawtooth', v * 0.12, 0, mus); noise(t, 0.012, v * 0.35, 3400, mus); };
  const pad = (m, t, d, v) => { const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), l = ctx.createBiquadFilter(); o.type = o2.type = 'sawtooth'; o.frequency.value = N(m) * 0.9975; o2.frequency.value = N(m) * 1.003; l.type = 'lowpass'; l.frequency.value = 780; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + d * 0.35); g.gain.linearRampToValueAtTime(0.0001, t + d * 1.15); o.connect(l); o2.connect(l); l.connect(g); g.connect(mus); for (const q of [o, o2]) { q.start(t); q.stop(t + d * 1.2); } };
  function tick() {
    if (!ctx || !song) return; const s16 = 60 / song.bpm / 4, { mel, bas, ch } = song;
    while (next < ctx.currentTime + 0.25) {
      const B = song.bar || 16, TT = B * ch.length, k = step % TT, bar = Math.floor(k / B), rep = Math.floor(step / TT), t = next, soft = song.soft, dr = song.drive;
      for (const [a, m, l] of mel) if (a === k) { if (dr) { const f = N(m + (rep % 4 === 3 ? 12 : 0)); tone(f, t, l * s16 * 0.95, 'square', 0.075, 0, mus); tone(f * 1.006, t, l * s16 * 0.95, 'sawtooth', 0.06, 0, mus); tone(f / 2, t, l * s16, 'triangle', 0.12, 0, mus); } else pluck(m + (rep % 4 === 3 ? 12 : 0), t, l * s16, soft ? 0.15 : 0.2); }
      for (const [a, m, l] of bas) if (a === k) { tone(N(m), t, l * s16 * 1.1, 'triangle', 0.32, 0, mus); if (dr) tone(N(m), t, l * s16 * 0.8, 'sawtooth', 0.07, 0, mus); }
      const c = ch[bar]; if (k % B === 0) c.forEach((m) => pad(m, t, B * s16, 0.026 + (rep % 2) * 0.012));
      if (k % 2 === 0 && (rep % 4 || soft)) { const q = [0, 1, 2, 1, 2, 1, 2, 1][(k >> 1) % 8]; pluck(c[q % c.length] + 12, t + (k % 4 ? 0.012 : 0), s16 * 2, soft ? 0.04 : 0.055); }
      if (B === 12) { if (k % 12 === 0) tone(96, t, 0.16, 'sine', 0.3, 46, mus); else if (k % 4 === 0) noise(t, 0.05, 0.08, 5200, mus); } else if (!soft && (rep > 0 || dr)) { if (k % 8 === 4) noise(t, dr ? 0.12 : 0.05, dr ? 0.3 : 0.09, dr ? 2200 : 5200, mus); if (k % 2 === 0) noise(t, 0.025, k % 4 ? 0.03 : 0.05, 8800, mus); if (k % 16 === 0 || k % 16 === 10 || dr && k % 8 === 0) tone(dr ? 120 : 96, t, 0.16, 'sine', dr ? 0.55 : 0.3, 46, mus); }
      next += s16; step++;
    }
  }
  A.play = (n) => {
    if (!ctx) { A.want = n; return; } if (A.cur === n) return; A.cur = n; song = null; if (el) { el.pause(); el = null; }
    if (n === 'golden') { el = new Audio('../assets/music/golden-hour.m4a'); el.loop = true; el.volume = muted ? 0 : 0.6; el.play().catch(() => {}); } else if (n) { song = TUNES[n] || TUNES.home; step = 0; next = ctx.currentTime + 0.1; }
  };
  A.start = () => { init(); if (A.want) { const w = A.want; A.want = null; A.play(w); } };
  // a note in the corner while the sound's off, so an accidental M is never a mystery
  let tag = null; const note = () => { if (!tag) { tag = document.createElement('div'); tag.textContent = 'Sound is off. Press M or click here to turn it on.'; tag.style.cssText = 'position:fixed;left:50%;top:12px;transform:translateX(-50%);z-index:20;padding:8px 16px;border-radius:18px;background:rgba(28,20,44,.88);color:#fff;font:700 15px ui-rounded,"Arial Rounded MT Bold",system-ui,sans-serif;cursor:pointer;white-space:nowrap'; tag.onclick = () => { init(); A.mute(false); }; document.body.appendChild(tag); } tag.style.display = muted ? 'block' : 'none'; };
  A.mute = (m) => { muted = m == null ? !muted : m; note(); if (master) master.gain.value = muted ? 0 : 0.8; if (el) el.volume = muted ? 0 : 0.6; return muted; };
  for (const n of ['pointerup', 'touchend', 'click']) addEventListener(n, () => A.start(), { passive: true });
  let birdT = 2;
  A.tick = (dt, brook, time) => { if (!ctx) return; tick(); A.wind.gain.value = 0.05 + Math.sin(E.time * 0.3) * 0.02; A.brook.gain.value += (brook * 0.16 - A.brook.gain.value) * Math.min(1, dt * 3); A.wind.gain.value = time === 'indoor' ? 0.008 : A.wind.gain.value; birdT -= dt; if (birdT < 0 && time !== 'indoor') { birdT = time !== 'gold' && time !== 'dusk' ? 1.2 + Math.random() * 4 : 0.5 + Math.random() * 0.7; A.sfx(time !== 'gold' && time !== 'dusk' ? 'bird' : 'cricket'); } };
}());
