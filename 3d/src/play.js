'use strict';
// The game itself: controls, the camera behind Nate, the hammer and the bidet, talking, and the
// frame loop. Each level's own story, people and critters live in its own file, and use G (below).
(function () {
  const { M, V, W, Ch, UI, Au } = E, TAU = Math.PI * 2, P0 = Ch.P, sin = Math.sin, cos = Math.cos, hyp = Math.hypot;
  const rnd = (a, b) => a + Math.random() * (b - a), pick = (a) => a[Math.floor(Math.random() * a.length)], hex = E.hex;
  const S = E.S = { p: null, hp: 6, maxHp: 6, hpBump: 0, teeth: 0, who: 'nate', title: 1, titleT: 0, dots: [], goal: null, act: null, boxCool: 0, x: 'box', has: {}, water: 1, talk: null, banner: null, big: null, paused: false, fade: [0, 0, 0, 1], f: {} };
  // what the levels share with the engine: the things that change, and (further down) the tools
  const G = E.G = { shake: 0, freeze: 0, clock: 0, shot: null, lastSp: null, follow: null, snap: false };
  const LV = E.levels = {}; E.level = (id, o) => { LV[id] = Object.assign({ id, zones() {}, tick() {}, draw() {}, goal: () => null, dots: () => [], ambient() {}, setup() {} }, o); }; let L = null;
  const list = [], parts = [];
  const sfx = Au.sfx;

  // ================================================================ controls
  const K = {}, hit = {}, KEY = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', KeyZ: 'z', KeyJ: 'z', KeyX: 'x', KeyK: 'x', ShiftLeft: 'roll', ShiftRight: 'roll', Space: 'jump', KeyQ: 'cl', KeyE: 'cr', KeyC: 'behind', KeyF: 'swap', Enter: 'start', Escape: 'start', KeyM: 'mute' };
  const press = E.press = (k, v) => { if (v && !K[k]) hit[k] = true; K[k] = v; };
  let mdx = 0, mdy = 0, drag = false, pad = [0, 0, 0, 0];
  addEventListener('keydown', (e) => { const k = KEY[e.code]; if (!k || e.metaKey || e.ctrlKey) return; e.preventDefault(); Au.start(); if (!e.repeat) press(k, true); });
  addEventListener('keyup', (e) => { const k = KEY[e.code]; if (k) press(k, false); });
  addEventListener('blur', () => { for (const k in K) K[k] = false; });
  E.cv.addEventListener('mousedown', (e) => { Au.start(); if (!document.pointerLockElement && E.cv.requestPointerLock) { try { const r = E.cv.requestPointerLock(); if (r && r.catch) r.catch(() => {}); } catch (_) { /* no mouse lock here: dragging still works */ } } drag = true; if (e.button === 2) press('x', true); else press('z', true); });
  addEventListener('mouseup', (e) => { drag = false; press(e.button === 2 ? 'x' : 'z', false); });
  addEventListener('mousemove', (e) => { if (document.pointerLockElement || drag) { mdx += e.movementX; mdy += e.movementY; } });
  addEventListener('contextmenu', (e) => e.preventDefault());
  const padOld = {};
  function pollPad() { const g = navigator.getGamepads && [...navigator.getGamepads()].find((q) => q && q.connected); pad = [0, 0, 0, 0]; if (!g) return; const dz = (v) => Math.abs(v) < 0.18 ? 0 : v; pad = [dz(g.axes[0] || 0), dz(g.axes[1] || 0), dz(g.axes[2] || 0), dz(g.axes[3] || 0)]; [[0, 'z'], [2, 'x'], [1, 'roll'], [3, 'jump'], [9, 'start'], [4, 'behind'], [5, 'swap'], [12, 'up'], [13, 'down'], [14, 'left'], [15, 'right']].forEach(([i, k]) => { const v = !!(g.buttons[i] && g.buttons[i].pressed); if (v !== !!padOld[i]) { press(k, v); padOld[i] = v; if (v) Au.start(); } }); }

  // ================================================================ bits that fly around
  const fx = E.fx = (o) => { if (parts.length < 1100) parts.push(Object.assign({ vx: 0, vy: 0, vz: 0, g: 0, s: 0.1, s1: null, life: 1, t: 0, a0: 1, a: 1, c: [1, 1, 1], k: 0, rot: rnd(0, TAU), spin: 0, drag: 0, add: false }, o)); };
  const burst = (p, n, cols, o = {}) => { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = (o.v || 3) * rnd(0.4, 1), u = rnd(0.1, 1); fx(Object.assign({ x: p[0], y: p[1], z: p[2], vx: cos(a) * v, vz: sin(a) * v, vy: u * (o.up || 3), g: 9, s: rnd(0.06, 0.14), s1: 0, life: rnd(0.4, 0.9), c: hex(pick(cols)), k: 1, spin: rnd(-6, 6) }, o.p)); } };
  const poof = (p, r = 1, c = [1, 0.97, 0.9]) => { for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; fx({ x: p[0], y: p[1], z: p[2], vx: cos(a) * 2.6 * r, vz: sin(a) * 2.6 * r, vy: rnd(0.3, 1.8), s: 0.3 * r, s1: 0.75 * r, life: rnd(0.4, 0.7), c, a0: 0.85, drag: 4 }); } fx({ x: p[0], y: p[1], z: p[2], s: 0.3, s1: 1.9 * r, life: 0.3, k: 4, c: [1, 0.9, 0.6], add: true }); };
  const spark = (p) => { fx({ x: p[0], y: p[1], z: p[2], s: 0.2, s1: 1.1, life: 0.16, k: 2, c: [1, 0.95, 0.7], add: true }); for (let i = 0; i < 9; i++) { const a = rnd(0, TAU), v = rnd(3, 7); fx({ x: p[0], y: p[1], z: p[2], vx: cos(a) * v, vz: sin(a) * v, vy: rnd(-1, 5), g: 12, s: 0.09, s1: 0, life: 0.35, k: 2, c: [1, 0.8, 0.35], add: true }); } };
  const dust = (x, y, z, n = 1, s = 0.22) => { const q = W.surf(x, z), c = q[0] + q[2] > 0.4 ? [0.72, 0.62, 0.48] : q[1] > 0.4 ? [0.6, 0.6, 0.64] : [0.66, 0.74, 0.46]; for (let i = 0; i < n; i++) fx({ x: x + rnd(-0.1, 0.1), y: y + 0.08, z: z + rnd(-0.1, 0.1), vx: rnd(-0.5, 0.5), vz: rnd(-0.5, 0.5), vy: rnd(0.3, 0.9), s: s * 0.6, s1: s * 1.7, life: rnd(0.35, 0.6), c, a0: 0.42, drag: 2 }); };
  function tickParts(dt) { for (const p of parts) { p.t += dt; const d = 1 - Math.min(1, p.drag * dt); p.vx *= d; p.vy *= d; p.vz *= d; p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.rot += p.spin * dt; const k = p.t / p.life; if (p.s0 == null) p.s0 = p.s; if (p.s1 != null) p.s = E.lerp(p.s0, p.s1, k); p.a = p.a0 * (p.soft ? Math.min(1, k * 5) : 1) * Math.min(1, (1 - k) * 2.4); } for (let i = parts.length - 1; i >= 0; i--) if (parts[i].t >= parts[i].life) { parts[i] = parts[parts.length - 1]; parts.pop(); } }

  // words you can throw: chunky 3-D letters
  E.words = {}; const word = (s, col) => { const k = s + col; if (E.words[k]) return E.words[k]; const b = new E.MB(); b.use('word', col); let u = 0; const w = 0.24, L = { N: 0.95, O: 1.1, '.': 0.42, n: 0.68, o: 0.75 }; const tot = [...s].reduce((a, c) => a + L[c], 0); u = -tot / 2; for (const c of s) { if (c === 'N') { b.beam([u + 0.15, 0, 0], [u + 0.15, 1, 0], w); b.beam([u + 0.72, 0, 0], [u + 0.72, 1, 0], w); b.beam([u + 0.15, 0.97, 0], [u + 0.72, 0.03, 0], w * 0.95); } else if (c === 'O' || c === 'o') { const r = c === 'O' ? [0.38, 0.45, 0.5] : [0.24, 0.26, 0.26]; const pts = []; for (let i = 0; i <= 22; i++) { const a = i / 22 * TAU; pts.push([u + (c === 'O' ? 0.52 : 0.36) + cos(a) * r[0], r[2] + sin(a) * r[1], 0, w * 0.58]); } b.tube(pts, 8, { cap0: false, cap1: false }); } else if (c === 'n') { b.beam([u + 0.12, 0, 0], [u + 0.12, 0.52, 0], w * 0.8); b.beam([u + 0.48, 0, 0], [u + 0.48, 0.42, 0], w * 0.8); b.beam([u + 0.12, 0.44, 0], [u + 0.48, 0.44, 0], w * 0.8); } else b.cbox(u + 0.18, 0.1, 0, 0.22, 0.22, 0.22); u += L[c]; } return E.words[k] = b.finish(); };
  const GM = {}; // little models, made the first time they're needed
  const gm = (n) => GM[n] || (GM[n] = n === 'pollen' ? (() => { const b = new E.MB(); b.use('satin', '#ffe25a'); b.ball(0, 0, 0, 0.17, 0.17, 0.17, 12, 9); return b.finish(); })() : n === 'string' ? (() => { const b = new E.MB(); b.use('matte', '#f4f0f0'); b.cyl(0, 0, 0, 0.007, 1, 5); return b.finish(); })() : E.Md[n]());
  const show = (n, m, o) => { for (const mesh of typeof n === 'string' ? gm(n) : n) list.push(Object.assign({ mesh, m }, o)); };
  const string = (a, b) => { const d = V.sub(b, a), l = V.len(d), y = V.mul(d, 1 / l), x = V.norm(V.cross(y, [0.01, 0, 1])), z = V.cross(x, y); show('string', [x[0], x[1], x[2], 0, d[0], d[1], d[2], 0, z[0], z[1], z[2], 0, a[0], a[1], a[2], 1]); };

  // ================================================================ people
  class Actor {
    constructor(name, x, z, yaw, pose = 'idle') { this.name = name; this.area = W.cur; this._on = true; this.rig = new Ch.Rig(name); Object.assign(this, { x, z, y: W.ground(x, z, 1.4), yaw, home: yaw, pose, t: rnd(0, 9), spd: 0, ph: 0, vy: 0, r: 0.32, talking: false, look: null }); }
    // (somebody in another area isn't here)
    get on() { return this._on && (!this.area || this.area === W.cur); }
    set on(v) { this._on = v; }
    get head() { return [this.x, this.y + this.rig.d.H - 0.3, this.z]; }
    hold(n) { const h = Ch.items[n](this.rig.d); h.name = n; this.rig.held.push(h); return this; }
    tick(dt) {
      this.t += dt; if (this.fix != null) this.y = this.fix; else { const g = W.ground(this.x, this.z, this.y + 0.1); this.y += (g - this.y) * Math.min(1, dt * 14); } let y = this.look != null ? this.look : this.home;
      if (this.mv) { const [tx, tz, v] = this.mv, dx = tx - this.x, dz = tz - this.z, d = hyp(dx, dz); y = Math.atan2(dx, dz); if (d < v * dt * 1.5) { this.mv = null; this.spd = 0; } else { this.x += dx / d * v * dt; this.z += dz / d * v * dt; this.spd = v; } } else this.spd *= 0.8;
      this.yaw += E.angDiff(this.yaw, y) * Math.min(1, dt * 7);
    }
    draw(dt) {
      if (!this.on) return; const r = this.rig; let p, k = Math.min(1, dt * 9); if (this.spd > 0.4) { this.ph += dt * (3.2 + this.spd * 1.65); p = P0.run(this.ph, E.clamp((this.spd - 1.6) / 4.4, 0, 1)); k = Math.min(1, dt * 16); } else p = this.act ? this.act(this.t) : this.talking ? P0.talk(this.t) : P0[this.pose](this.t);
      if (this.carry && !this.act) for (const i of [6, 7, 3, 4]) if (this.carry[i]) p[i] = this.carry[i];
      r.pose(p, k); r.x = this.x; r.y = this.y + (this.lift || 0); r.z = this.z; r.yaw = this.yaw; r.draw(list, dt);
    }
  }
  const A = E.A = {}; // everyone on screen, by the name on their dialogue

  // ================================================================ Nate (and Lily, when it's her turn)
  const p = S.p = { x: 21, y: 0, z: 37.5, vx: 0, vy: 0, vz: 0, yaw: Math.PI, camYaw: Math.PI, pitch: 0.2, dist: 5.4, st: 'free', t: 0, combo: 0, buf: 0, inv: 0, ground: true, ph: 0, spd: 0, hold: 0, charge: 0, man: 9, r: 0.3, lean: 0, hitset: new Set() };
  const me = () => A[S.who === 'nate' ? 'Nate' : 'Lily'];
  const at = (h = 0) => [p.x, p.y + h, p.z], fwd = (a = p.yaw) => [sin(a), 0, cos(a)];
  S.hurt = (n, fx0, fz0) => {
    if (p.inv > 0 || p.st === 'roll' || p.st === 'down' || script.busy) return false; S.hp = Math.max(0, S.hp - n); S.hpBump = 1; p.inv = 1.3; p.st = 'hurt'; p.t = 0; p.charge = 0; p.hold = 0; const d = V.norm([p.x - fx0, 0, p.z - fz0 + 0.001]); p.vx = d[0] * 6; p.vz = d[2] * 6; p.vy = 3; sfx('hurt'); G.shake = 0.3; G.freeze = 0.07; spark(at(1));
    if (S.hp <= 0) { p.st = 'down'; script.run(faint()); } return true;
  };
  function* faint() { p.st = 'down'; yield wait(1.1); yield fade(1, 0.6); S.hp = S.maxHp; p.st = 'free'; p.inv = 2; if (S.boss) S.boss.reset(); else if (L.respawn) L.respawn(); for (const e of foes) if (e.shots) e.cool = 2; shots.length = 0; yield wait(0.3); yield fade(0, 0.6); }

  function swingHit(R, arc, dmg) {
    const f = fwd();
    for (const e of foes.concat(hens)) { if (e.dead || p.hitset.has(e)) continue; const dx = e.x - p.x, dz = e.z - p.z, d = hyp(dx, dz); if (d > R + e.r || Math.abs((e.y || 0) - p.y) > 2.2) continue; if (d > 0.6 && (dx * f[0] + dz * f[2]) / d < arc) continue; p.hitset.add(e); e.hit(dmg, p.x, p.z); G.freeze = Math.max(G.freeze, 0.055); G.shake = Math.max(G.shake, 0.12); }
    for (const s of shots) if (s.kind === 'pollen' && !s.mine && hyp(s.x - p.x, s.z - p.z) < R + 0.4) { s.mine = true; const t = s.from; const d = t && !t.dead ? V.norm([t.x - s.x, 0.4, t.z - s.z]) : f; s.vx = d[0] * 13; s.vz = d[2] * 13; s.vy = d[1] * 2; s.life = 2; sfx('hit'); spark([s.x, s.y, s.z]); }
    for (const t of W.shade) if (!p.hitset.has(t) && hyp(t[0] - p.x, t[1] - p.z) < 1.8 && p.t > 0.12) { p.hitset.add(t); sfx('bump'); G.shake = Math.max(G.shake, 0.1); for (let i = 0; i < 16; i++) fx({ x: t[0] + rnd(-1.8, 1.8), y: p.y + rnd(3.5, 5), z: t[1] + rnd(-1.8, 1.8), vx: rnd(-0.5, 0.5), vy: -0.6, vz: rnd(-0.5, 0.5), g: 0.4, s: 0.12, life: rnd(1.5, 3), k: 3, c: hex(pick(['#7cb03a', '#c8b840', '#e89030'])), spin: rnd(-3, 3) }); if (!t.used && Math.random() < 0.6) { t.used = true; drop(t[0] + f[0] * -1.2, p.y + 3, t[1] - f[2] * 1.2, 1); } }
  }
  const mow = (x, z, r) => { const g = W.cut(x, z, r); if (!g.length) return; sfx('cut'); for (const c of g) { for (let i = 0; i < 5; i++) fx({ x: c.x + rnd(-0.2, 0.2), y: c.y + rnd(0.1, 0.6), z: c.z + rnd(-0.2, 0.2), vx: rnd(-1.6, 1.6), vy: rnd(1.5, 3.6), vz: rnd(-1.6, 1.6), g: 7, s: 0.1, s1: 0.05, life: rnd(0.5, 0.9), k: 3, c: V.mul(c.col, rnd(0.8, 1.3)), spin: rnd(-9, 9) }); if (Math.random() < 0.055) drop(c.x, c.y + 0.5, c.z, 1); else if (Math.random() < 0.02) drop(c.x, c.y + 0.5, c.z, 0, 'heart'); } };

  // what X can do right now, in the order F goes through them
  G.xs = () => [S.has.box !== false && S.boxN !== 0 && 'box', S.has.bidet && 'bidet', S.doosh > 0 && 'doosh', S.has.pipe && 'pipe'].filter(Boolean);
  // Dad's pipe: "Peace Be With You" calms down everybody nearby for ten seconds
  const puff = () => { S.puff = 1.2; sfx('bell'); UI.pop('PEACE BE WITH YOU', at(2.5), '#f8e070', 42, 1.8); for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; fx({ x: p.x + cos(a) * 0.5, y: p.y + 0.8, z: p.z + sin(a) * 0.5, vx: cos(a) * 9, vz: sin(a) * 9, vy: 0.2, drag: 1.1, s: 0.3, s1: 1.1, life: 0.95, c: [1, 0.95, 0.75], a0: 0.4 }); } let n = 0; for (const e of foes) if (!e.dead && !(S.boss && e.a) && hyp(e.x - p.x, e.z - p.z) < 9) { e.calm = 10; n++; } if (!n) UI.pop('(nobody to calm down)', at(2.1), '#c8c8d0', 30, 1.4); };
  const eat = () => { if (S.hp >= S.maxHp) { sfx('weak'); UI.pop('Not hungry yet', at(2.1), '#f8e0c0', 32); return; } S.doosh--; S.hp = Math.min(S.maxHp, S.hp + 8); S.hpBump = 1; sfx('heart'); UI.pop('DOOSH!', at(2.1), '#f0b070', 52); burst(at(1.3), 18, ['#f0c890', '#c88a48', '#fff4dc'], { v: 2.4, up: 3 }); };

  function control(dt) {
    let ix = (K.right ? 1 : 0) - (K.left ? 1 : 0) + pad[0], iy = (K.up ? 1 : 0) - (K.down ? 1 : 0) - pad[1]; const il = Math.min(1, hyp(ix, iy)), n = hyp(ix, iy) || 1; ix /= n; iy /= n;
    const cy = p.camYaw, wx = -cos(cy) * ix + sin(cy) * iy, wz = sin(cy) * ix + cos(cy) * iy; p.in = il; p.inYaw = Math.atan2(wx, wz);
    // the camera: mouse, right stick, or Q and E
    const turn = -mdx * 0.0028 - pad[2] * dt * 2.8 + ((K.cl ? 1 : 0) - (K.cr ? 1 : 0)) * dt * 2.3, tilt = mdy * 0.0022 + pad[3] * dt * 1.6; mdx = mdy = 0;
    p.camYaw += turn; p.pitch = E.clamp(p.pitch + tilt, -0.12, 0.95); if (Math.abs(turn) + Math.abs(tilt) > 0.0004) p.man = 0; else p.man += dt;
    if (hit.behind) p.recenter = 0.4; if (p.recenter > 0) { p.recenter -= dt; p.camYaw += E.angDiff(p.camYaw, p.yaw) * Math.min(1, dt * 11); p.pitch += (0.2 - p.pitch) * dt * 8; }
    if (p.st === 'down') return;
    p.t += dt; p.buf -= dt; const lily = S.who === 'lily', RUN = lily ? 5.9 : 6.3; let tv = RUN * il * (p.slow > 0 ? 0.42 : 1), acc = p.ground ? 13 : 4.5, face = true;
    // what's Z for, right here?
    S.act = null; let near = null; if (p.st === 'free' && p.ground && !S.boss) { let bd = 9; const f = fwd(); for (const s of W.spots) { if (s.off && s.off() || s.a && s.a.on === false) continue; const sx = s.a ? s.a.x : s.x, sz = s.a ? s.a.z : s.z, d = hyp(sx - p.x, sz - p.z) + (s.y != null && Math.abs(s.y - p.y) > 1.6 ? 99 : 0) + (s.a && Math.abs(s.a.y - p.y) > 1.6 ? 99 : 0), fc = ((sx - p.x) * f[0] + (sz - p.z) * f[2]) / (d || 1); if (d < s.r && fc > (d < 0.9 ? -1 : 0.25) && d < bd) { bd = d; near = s; } } if (near) S.act = near.label || 'Look'; }
    if (hit.z) p.buf = 0.2;
    if (p.st === 'free') {
      if (p.buf > 0 && near && p.ground) { p.buf = 0; near.go(); return; }
      if (lily) { // wind up a "No."
        if (K.z && p.ground) { p.hold += dt; tv = 0; acc = 16; p.charge = Math.min(1, p.hold / 0.85); if (p.charge >= 1 && !p.full) { p.full = true; sfx('ready'); fx({ x: p.x, y: p.y + 1.1, z: p.z, s: 0.4, s1: 2.6, life: 0.35, k: 4, c: [1, 0.5, 0.8], add: true }); } if (S.boss) { p.yaw += E.angDiff(p.yaw, Math.atan2(S.boss.x - p.x, S.boss.z - p.z)) * Math.min(1, dt * 12); face = false; } if (Math.random() < 0.6) { const a = rnd(0, TAU), q = 1.3; fx({ x: p.x + cos(a) * q, y: p.y + rnd(0.2, 1.8), z: p.z + sin(a) * q, vx: -cos(a) * 3.2, vz: -sin(a) * 3.2, s: 0.1 * (0.5 + p.charge), s1: 0.02, life: 0.36, k: 2, c: p.full ? [1, 0.85, 0.4] : [1, 0.5, 0.8], add: true }); } } else if (p.hold > 0) { sayNo(p.full); p.hold = p.charge = 0; p.full = false; p.st = 'no'; p.t = 0; }
      } else {
        if (p.buf > 0) { p.buf = 0; if (S.has.hammer !== false) startSwing(0); }
        if (K.z && S.has.hammer !== false) { p.hold += dt; if (p.hold > 0.35) { p.charge = Math.min(1, (p.hold - 0.35) / 0.55); if (p.charge >= 1 && !p.full) { p.full = true; sfx('ready'); } tv *= 0.45; if (Math.random() < 0.5) { const h = tip(); fx({ x: h[0], y: h[1], z: h[2], vx: rnd(-0.6, 0.6), vy: rnd(-0.6, 0.6), vz: rnd(-0.6, 0.6), s: 0.13, s1: 0, life: 0.3, k: 2, c: p.full ? [1, 0.75, 0.3] : [0.5, 0.8, 1], add: true }); } } } else { if (p.full) { p.st = 'spin'; p.t = 0; p.hitset.clear(); sfx('spin'); } p.hold = p.charge = 0; p.full = false; }
        const xs = G.xs(); if (!xs.includes(S.x)) S.x = xs[0] || ''; if (hit.swap && xs.length > 1) { S.x = xs[(xs.indexOf(S.x) + 1) % xs.length]; sfx('select'); }
        p.spray = false; if (S.x === 'bidet' && S.has.bidet) { if (K.x && p.ground) { tv *= 0.5; face = bidet(dt); } else p.fillHold = p.dry = false; } else if (S.x === 'doosh') { if (hit.x) eat(); } else if (S.x === 'pipe') { if (hit.x && p.ground && !(S.puff > 0)) puff(); } else if (hit.x && S.x === 'box' && S.boxCool <= 0 && S.has.box !== false && S.boxN !== 0 && p.st === 'free' && (!W.def.indoor || W.def.boxes)) { S.boxCool = 2.2; p.st = 'throw'; p.t = 0; p.thrown = false; }
      }
      if (hit.roll && p.ground && p.st === 'free') { p.st = 'roll'; p.t = 0; if (il > 0.2) p.yaw = p.inYaw; sfx('dash'); dust(p.x, p.y, p.z, 5, 0.3); p.hold = p.charge = 0; }
      if (hit.jump && p.ground && p.st === 'free') { p.vy = 6.6; p.ground = false; sfx('jump'); dust(p.x, p.y, p.z, 3); }
    } else if (p.st === 'swing') {
      const D = p.combo === 2 ? 0.52 : 0.4, t = p.t / D; tv *= 0.25; face = false; if (t < 0.45) { const f = fwd(); p.vx = f[0] * 2.6; p.vz = f[2] * 2.6; }
      if (t > 0.26 && t < 0.62) { swingHit(p.combo === 2 ? 2.2 : 1.9, p.combo === 2 ? 0.3 : -0.1, p.combo === 2 ? 2 : 1); const f = fwd(); mow(p.x + f[0] * 1.05, p.z + f[2] * 1.05, 1.15); if (p.combo === 2 && t > 0.46 && !p.slam) { p.slam = true; G.shake = Math.max(G.shake, 0.16); sfx('bump'); const q = V.add(at(), V.mul(f, 1.25)); dust(q[0], p.y, q[2], 9, 0.42); fx({ x: q[0], y: p.y + 0.15, z: q[2], s: 0.2, s1: 1.4, life: 0.22, k: 4, c: [1, 0.9, 0.6], add: true }); } }
      if (hit.z) p.next = true; if (t > 0.66 && p.next && p.combo < 2) startSwing(p.combo + 1); else if (t >= 1) p.st = 'free';
    } else if (p.st === 'spin') { tv *= 0.5; face = false; swingHit(2.5, -2, 2); mow(p.x, p.z, 2.1); if (p.t > 0.62) p.st = 'free'; } else if (p.st === 'roll') { const f = fwd(), v = 9.4 * (1 - p.t * 0.7); p.vx = f[0] * v; p.vz = f[2] * v; tv = -1; if (Math.random() < 0.4) dust(p.x, p.y, p.z); if (p.t > 0.42) { p.st = 'free'; } } else if (p.st === 'hurt') { tv = -1; p.vx *= 1 - dt * 3; p.vz *= 1 - dt * 3; if (p.t > 0.42) p.st = 'free'; } else if (p.st === 'throw') { tv *= 0.2; if (p.t > 0.2 && !p.thrown) { p.thrown = true; if (S.boxN > 0) S.boxN--; const f = fwd(); boxes.push({ x: p.x + f[0] * 0.5, y: p.y + 1.7, z: p.z + f[2] * 0.5, vx: f[0] * 6.4 + p.vx * 0.4, vy: 4.6, vz: f[2] * 6.4 + p.vz * 0.4, t: 0, rot: 0 }); sfx('swing'); } if (p.t > 0.42) p.st = 'free'; } else if (p.st === 'no') { tv = 0; face = false; if (p.t > 0.34) p.st = 'free'; }
    if (tv >= 0) { const k = Math.min(1, dt * acc); p.vx += (wx * tv - p.vx) * k; p.vz += (wz * tv - p.vz) * k; if (face && il > 0.1) { const d = E.angDiff(p.yaw, p.inYaw); p.yaw += d * Math.min(1, dt * 13); p.lean += (E.clamp(-d * 0.35, -0.22, 0.22) - p.lean) * Math.min(1, dt * 8); } else p.lean *= 0.85; }
    // ...and it swings around behind you by itself as you go
    if (p.man > 1.1 && il > 0.3 && p.st !== 'hurt' && !S.boss) { const d = E.angDiff(p.camYaw, p.yaw); p.camYaw += sin(d) * Math.min(1, dt * 1.75) * il; p.pitch += (0.2 - p.pitch) * dt * 0.8; }
    if (S.boss && p.man > 0.9) { const b = S.boss, d = E.angDiff(p.camYaw, Math.atan2(b.x - p.x, b.z - p.z)); p.camYaw += d * Math.min(1, dt * 3.2); p.pitch += (0.23 - p.pitch) * dt * 2; }
  }
  // The Portable Bidet: hold X. By a pond, a sink or a toilet it fills up; anywhere else it sprays.
  // Returns whether Nate still turns the way he's walking.
  function bidet(dt) {
    const f = fwd(), nz = [p.x + f[0] * 0.55, p.y + 1.02, p.z + f[2] * 0.55], src = !p.sprayed && W.def.refill && W.def.refill(p, f); if (hit.x) p.sprayed = false;
    if ((src || p.fillHold) && !p.sprayed) {
      if (!src) { p.fillHold = false; return true; } if (!p.fillHold) { p.fillHold = true; if (S.water >= 1) UI.pop('It\'s already full.', at(2.2), '#a8d8ff', 30); else if (L.fill) L.fill(src); }
      if (S.water < 1) { const o = S.water; S.water = Math.min(1, S.water + dt / (S.boss ? 3.4 : 1.6)); if (Math.floor(o * 9) !== Math.floor(S.water * 9)) sfx('fill'); if (S.water >= 1) { sfx('ready'); UI.pop('Full!', at(2.2), '#a8d8ff', 40); } fx({ x: nz[0] + rnd(-0.1, 0.1), y: nz[1] - 0.2, z: nz[2] + rnd(-0.1, 0.1), vy: 1.4, g: 4, s: 0.07, life: 0.4, k: 1, c: [0.55, 0.85, 1] }); } return true;
    }
    if (S.water <= 0) { if (!p.dry) { p.dry = true; sfx('bump'); if (L.dry) L.dry(); } return true; }
    p.spray = p.sprayed = true; p.wasSpray = 0.25; S.water = Math.max(0, S.water - dt / 2.9); p.spt = (p.spt || 0) - dt; if (p.spt < 0) { p.spt = 0.09; sfx('spray'); }
    // aim at whatever's closest to straight ahead
    let best = null, bd = 0.75; const T = (L.wet ? L.wet() : []).concat(foes.filter((e) => !e.dead && e.spray)); for (const e of T) { const dx = e.x - p.x, dz = e.z - p.z, d = hyp(dx, dz), a = Math.abs(E.angDiff(p.in > 0.2 ? p.inYaw : p.yaw, Math.atan2(dx, dz))); if (d < 7.5 + (e.r || 0) && a < bd) { bd = a; best = e; } }
    if (best) p.yaw += E.angDiff(p.yaw, Math.atan2(best.x - p.x, best.z - p.z)) * Math.min(1, dt * 14);
    for (let i = 0; i < 3; i++) { const v = rnd(10.5, 12.5), up = rnd(0.9, 1.9), sd = rnd(-0.5, 0.5); fx({ x: nz[0] + f[0] * i * 0.12, y: nz[1], z: nz[2] + f[2] * i * 0.12, vx: f[0] * v + f[2] * sd + p.vx * 0.5, vz: f[2] * v - f[0] * sd + p.vz * 0.5, vy: up, g: 7, s: rnd(0.07, 0.12), s1: 0.16, life: 0.56, k: i ? 0 : 1, c: i ? [0.5, 0.82, 1] : [0.85, 0.96, 1], a0: 0.85 }); }
    for (const e of T) { const dx = e.x - p.x, dz = e.z - p.z, d = hyp(dx, dz), R = e.r || 0.4; if (d > 6.6 + R || Math.abs((e.y || 0) - p.y) > 2) continue; const along = dx * f[0] + dz * f[2], off = Math.abs(dx * f[2] - dz * f[0]); if (along > -0.2 && off < R + 0.35 + along * 0.05) { e.spray(dt); if (Math.random() < 0.6) fx({ x: e.x - f[0] * R + rnd(-0.3, 0.3), y: e.y + (e.mid || 0.6) * rnd(0.6, 1.3), z: e.z - f[2] * R + rnd(-0.3, 0.3), vx: rnd(-2, 2), vy: rnd(1, 3), vz: rnd(-2, 2), g: 9, s: 0.09, s1: 0.03, life: 0.4, k: 1, c: [0.75, 0.93, 1] }); } }
    return !best;
  }
  const startSwing = (n) => { p.st = 'swing'; p.combo = n; p.t = 0; p.next = false; p.slam = false; p.hitset.clear(); sfx('swing'); if (p.in > 0.2) p.yaw = p.inYaw; let b = null, bd = 3.4; for (const e of foes) if (!e.dead) { const d = hyp(e.x - p.x, e.z - p.z), a = Math.abs(E.angDiff(p.yaw, Math.atan2(e.x - p.x, e.z - p.z))); if (d < bd && a < 1.5) { bd = d; b = e; } } if (b) p.yaw = Math.atan2(b.x - p.x, b.z - p.z); };
  const tip = () => { const a = me().rig, h = a.held[0]; return h ? a.bonePt(8, M.pt(h.at, [0, 0.43, 0])) : at(1); };
  function physics(dt) {
    if (p.st === 'down') { p.vx *= 0.9; p.vz *= 0.9; }
    p.x += p.vx * dt; p.z += p.vz * dt; const q = [p.x, p.y, p.z]; W.collide(q, p.r, 1.6); for (const n in A) { const a = A[n]; if (a === me() || !a.on || a === G.follow || a === G.follow2 || a.soft) continue; const dx = q[0] - a.x, dz = q[2] - a.z, d = hyp(dx, dz), R = p.r + 0.34; if (d < R && Math.abs(a.y - p.y) < 1.5) { q[0] = a.x + dx / (d || 1) * R; q[2] = a.z + dz / (d || 1) * R; } } p.x = q[0]; p.z = q[2];
    const g = W.ground(p.x, p.z, p.y); if (p.ground) { if (g < p.y - 0.45) { p.ground = false; p.vy = 0; } else { p.y += (g - p.y) * Math.min(1, dt * 18); p.vy = 0; } } if (!p.ground) { p.vy -= 19 * dt; p.y += p.vy * dt; if (p.y <= g && p.vy <= 0) { p.y = g; p.ground = true; sfx('land'); dust(p.x, p.y, p.z, 4); p.vy = 0; } }
    p.spd = hyp(p.vx, p.vz); p.inv -= dt; p.wasSpray = Math.max(0, (p.wasSpray || 0) - dt); p.slow = Math.max(0, (p.slow || 0) - dt); S.boxCool -= dt; S.puff = (S.puff || 0) - dt; S.hpBump *= 0.9;
  }
  const trail = [];
  function drawMe(dt) {
    const a = me(), r = a.rig, t = G.clock; let pose, k = Math.min(1, dt * 13), yaw = p.yaw, spinX = 0;
    a.x = p.x; a.y = p.y; a.z = p.z; a.yaw = p.yaw;
    if (p.st === 'down') { pose = P0.down(); k = dt * 7; } else if (p.st === 'swing') { pose = P0.swing(p.combo, p.t / (p.combo === 2 ? 0.52 : 0.4)); k = Math.min(1, dt * 30); } else if (p.st === 'spin') { pose = P0.swing(0, 0.5); yaw -= E.smooth(0, 1, p.t / 0.62) * TAU * 2; k = Math.min(1, dt * 25); } else if (p.st === 'roll') { pose = P0.roll(); spinX = p.t / 0.42 * TAU; k = Math.min(1, dt * 26); } else if (p.st === 'hurt') { pose = P0.hurt(); k = dt * 16; } else if (p.st === 'throw') { pose = P0.throwy(p.t / 0.42); k = dt * 22; } else if (p.st === 'no') { pose = P0.no(); k = dt * 26; } else if (!p.ground) pose = P0.air(p.vy); else if (p.spd > 0.5) { const o = p.ph; p.ph += dt * (3.4 + p.spd * 1.5); pose = P0.run(p.ph, E.clamp((p.spd - 1.8) / 4.2, 0, 1)); k = Math.min(1, dt * 20); if (Math.floor(o / Math.PI + 0.5) !== Math.floor(p.ph / Math.PI + 0.5)) { const q = W.surf(p.x, p.z); sfx(q[0] > 0.4 ? 'stepR' : q[1] > 0.4 || p.y > W.terrain(p.x, p.z) + 0.08 ? 'stepH' : 'stepG'); if (p.spd > 4.5) dust(p.x, p.y, p.z, 1, 0.2); } if (p.charge > 0.05 && S.who === 'nate') { pose[6] = [0.7, 0, -0.7]; pose[7] = [-1.2, 0, 0]; } } else pose = p.hold > 0.05 && S.who === 'lily' ? P0.wind(t, p.charge) : p.charge > 0 ? Object.assign(P0.idle(t), { 6: [0.9, 0, -0.7], 7: [-1.2, 0, 0], 1: [0.15, -0.5, 0], 2: [0, 0.45, 0] }) : a.act ? a.act(a.t) : a.talking ? P0.talk(t) : P0.idle(t);
    if (S.who === 'nate') { const on = S.x === 'bidet' && S.has.bidet && (p.wasSpray > 0 || p.fillHold) && p.st === 'free'; if (on) { pose = Object.assign({}, pose, { 3: [-1.32, -0.28, 0.06], 4: [-0.22, 0, 0], 1: V.add(pose[1] || [0, 0, 0], [0.05, -0.16, 0]) }); k = Math.min(1, dt * 24); } for (const h of r.held) if (h.name === 'bidet') h.hide = !on; else if (h.name === 'phone') h.hide = !(S.phone && S.phone.on); else if (h.name === 'hammer' && S.has.hammer === false) h.hide = true; }
    a.t += dt; r.pose(pose, k); r.x = p.x; r.y = p.y; r.z = p.z; r.yaw = yaw; r.roll = p.st === 'free' && p.ground ? p.lean * Math.min(1, p.spd / 5) : 0; r.pitch = 0;
    if (spinX) { r.pitch = spinX; const h = 0.62; r.y = p.y + h - cos(spinX) * h * 1; r.x -= sin(spinX) * h * sin(yaw); r.z -= sin(spinX) * h * cos(yaw); }
    r.flash = p.inv > 1.15 ? [0.7, 0.1, 0.1] : p.inv > 0 && p.st !== 'down' && Math.floor(p.inv * 14) % 2 ? [0.25, 0.25, 0.25] : null; a.on = true; const n0 = list.length; r.draw(list, dt); if (!G.shot && cd < 0.95) for (let i = n0; i < list.length; i++) list[i] = Object.assign({}, list[i], { hide: true });
    // the streak behind the hammer
    if (S.who === 'nate' && (p.st === 'swing' && p.t > 0.08 && p.t < 0.3 || p.st === 'spin')) { const h = tip(), l = trail[0]; trail.unshift(h); if (l) for (let i = 0; i < 5; i++) { const q = V.lerp(l, h, i / 5); fx({ x: q[0], y: q[1], z: q[2], s: 0.24, s1: 0.03, life: 0.17, c: p.st === 'spin' || p.combo === 2 ? [1, 0.72, 0.3] : [0.75, 0.9, 1], a0: 0.55, add: true }); } trail.length = 1; } else trail.length = 0;
  }

  // ================================================================ the camera
  const cam = E.cam = { eye: [0, 5, 0], at: [0, 1, 0], fov: 0.95, focus: [0, 0, 0], roll: 0 }; let camY = 1.4, cd = 5.4, dofT = 0;
  const r0 = () => Math.min(cd, W.def.camDist || p.dist);
  const cut = (eye, a, fov = 0.8, o = {}) => { G.shot = Object.assign({ eye, at: a, fov, k: 5, dof: 0 }, o); if (o.cut) { cam.eye = eye.slice(); cam.at = a.slice(); cam.fov = fov; } };
  const free = () => { G.shot = null; };
  function camera(dt) {
    let eye, a, fov, k, dof = 0;
    if (G.shot) { if (G.shot.fn) { const r = G.shot.fn(G.shot.t = (G.shot.t || 0) + dt); eye = r[0]; a = r[1]; } else { eye = G.shot.eye; a = G.shot.at; } fov = G.shot.fov; k = G.shot.fn ? 1 : 1 - Math.exp(-dt * G.shot.k); dof = G.shot.dof; } else {
      camY += (p.y - camY) * Math.min(1, dt * (p.ground ? 9 : 3.5)); const bs = S.boss, h = 1.42, f = fwd(p.camYaw), look = [p.x, camY + h, p.z], cp = cos(p.pitch); let upK = false; const want = (W.def.camDist || p.dist) + (bs ? bs.camOut || 0.1 : 0) + p.spd * 0.06, d = [-f[0] * cp, sin(p.pitch) + 0.06, -f[2] * cp], _ = 0; let dn = V.norm(d), r = W.ray(look, dn, want, 0.28); if (r < 2.4) for (const up of [0.45, 0.8, 1.1]) { const c2 = cos(up), d2 = V.norm([-f[0] * c2, sin(up), -f[2] * c2]), r2 = W.ray(look, d2, 3.6, 0.28); if (r2 > r + 0.8) { r = r2; dn = d2; upK = true; break; } } cd = r < cd ? E.lerp(cd, r, Math.min(1, dt * 18)) : cd + (r - cd) * Math.min(1, dt * 2.5);
      if (r < 2.6 && p.man > 0.5) { const go = (o) => { const y = p.camYaw + o; return W.ray(look, V.norm([-sin(y) * cp, sin(p.pitch) + 0.06, -cos(y) * cp]), want, 0.28); }, L = go(0.7), Q = go(-0.7); if (Math.max(L, Q) > r + 0.2) p.camYaw += (L > Q ? 1 : -1) * dt * 3.4; } eye = V.add(look, V.mul(dn, cd)); const gy = W.terrain(eye[0], eye[2]) + 0.35; if (eye[1] < gy) eye[1] = gy; a = V.add(look, V.mul(f, 0.7)); if (bs) { a = V.lerp(a, [bs.x, bs.y + 1.5, bs.z], upK ? 0.1 : 0.33); } fov = 0.98 + Math.min(0.08, p.spd * 0.008); k = 1 - Math.exp(-dt * 22);
    }
    if (G.snap) { G.snap = false; k = 1; camY = p.y; cd = r0(); }
    cam.eye = V.lerp(cam.eye, eye, k); cam.at = V.lerp(cam.at, a, k); cam.fov += (fov - cam.fov) * Math.min(1, k * 0.8); dofT += (dof - dofT) * Math.min(1, dt * 5); cam.focus = G.shot ? cam.at.slice() : [p.x + sin(p.camYaw) * 7, p.y, p.z + cos(p.camYaw) * 7];
    G.shake = Math.max(0, G.shake - dt); const o = G.shake * 0.6; const R = [rnd(-o, o), rnd(-o, o), rnd(-o, o)]; return Object.assign(cam, { eye0: cam.eye, sh: R });
  }
  // over the listener's shoulder, onto whoever is talking
  let side = 1;
  function talkShot(sp, li, first) {
    const s = [sp.x, sp.y, sp.z], l = li ? [li.x, li.y, li.z] : V.add(s, V.mul([sin(sp.yaw), 0, cos(sp.yaw)], 2)), hs = sp.rig ? sp.rig.d.eye * (sp.rig.s || 1) : 1.4, T = V.add(s, [0, hs - 0.1, 0]), a0 = Math.atan2(l[0] - s[0], l[2] - s[2]), pr = sp === me() ? -1 : 1; let best = null;
    // try a few angles, and take the first where nobody's head is in the way
    for (const [o, D] of [[0.62, 2.45], [-0.62, 2.45], [0.95, 2.4], [-0.95, 2.4], [0.3, 1.9], [-0.3, 1.9], [1.3, 2.3], [-1.3, 2.3]]) { const g = a0 + o * pr * side; let v = V.norm([sin(g), 0.09, cos(g)]); const r = Math.min(D, W.ray(T, v, D, 0.2)), eye = V.add(T, V.mul(v, r)); let q = r / D; for (const n in A) { const c = A[n]; if (c === sp || c.on === false || n === 'Daisy') continue; const px = c.x - s[0], pz = c.z - s[2], u = E.clamp(px * v[0] + pz * v[2], 0, r + 0.5), m = hyp(px - v[0] * u, pz - v[2] * u); if (m < 0.8) q -= (0.8 - m) * 2.4; } if (!best || q > best.q + 0.02) best = { q, eye, g }; if (q > 0.97) break; }
    cut(best.eye, V.add(T, [-cos(best.g) * 0.1, 0, sin(best.g) * 0.1]), 0.72, { k: first ? 4 : 30, dof: 0.8, cut: !first });
  }

  // ================================================================ the story runs on these
  const script = E.script = { busy: false, g: null, w: null, q: [], run(g) { if (this.busy) { this.q.push(g); return; } this.g = g; this.busy = true; this.w = null; p.hold = p.charge = 0; p.full = false; if (p.st === 'swing' || p.st === 'spin' || p.st === 'roll' || p.st === 'throw' || p.st === 'hurt') p.st = 'free'; p.vx = p.vz = 0; UI.barsTo = 1; S.act = null; G.lastSp = null; }, tick(dt) { if (!this.busy) return; for (let i = 0; i < 20; i++) { if (this.w && !this.w(dt)) return; const r = this.g.next(this.ret); this.ret = undefined; dt = 0; if (r.done) { this.busy = false; this.g = this.w = null; S.talk = null; G.phoneDown(); UI.barsTo = 0; for (const n in A) { A[n].talking = false; A[n].rig.look = 0; A[n].look = null; } free(); if (this.q.length) this.run(this.q.shift()); return; } this.w = r.value; } } };
  const wait = (t) => (dt) => (t -= dt) <= 0, until = (f) => () => f(), fade = (to, d = 0.5, c = [0, 0, 0]) => { let f0 = null; return (dt) => { if (f0 == null) { f0 = S.fade[3]; S.fade = [...c, f0]; } S.fade[3] += (to > f0 ? 1 : -1) * dt / d; if ((to > f0) === (S.fade[3] >= to) || to === f0) { S.fade[3] = to; return true; } return false; }; };
  const say = E.say = (name, text) => { let st = false, vt = 0; const T = { name, text, n: 0, open: S.talk ? 1 : 0, done: false }, len = text.replace(/\{.\}/g, '').length; return (dt) => {
    const a = A[name], other = a === me() ? S.partner : me();
    if (!st) { st = true; S.talk = T; for (const n in A) { A[n].talking = false; A[n].rig.look = 0; } if (a && a.on) { if (!S.keepShot && (G.lastSp !== a || !G.shot)) talkShot(a, other && other !== a ? other : null, !G.lastSp); G.lastSp = a; if (other && other !== a && a !== me()) a.look = Math.atan2(other.x - a.x, other.z - a.z); if (a === me() && other) p.yaw = Math.atan2(other.x - a.x, other.z - a.z); else if (a && a !== me()) p.yaw = Math.atan2(a.x - p.x, a.z - p.z); } }
    T.open = Math.min(1, T.open + dt * 6); const run = T.n < len + 12; if (run) { T.n += dt * (K.z && T.n > 6 ? 120 : 44); vt -= dt; if (vt < 0 && T.n < len) { vt = 0.068; Au.voice(name); } }
    if (a) { a.talking = T.n < len; a.rig.look = T.n < len ? (sin(T.n * 0.9) > -0.1 ? 2 : 0) : S.faces && S.faces[name] || 0; }
    T.done = T.n >= len; if ((hit.z || hit.start || S.auto && T.n > len + 11) && T.n > 3) { hit.z = false; if (!T.done) { T.n = 999; T.done = true; } else { sfx('menu'); if (a) { a.talking = false; a.rig.look = 0; } S.talk = null; return true; } } return false; }; };
  // a question, with answers to pick from; hands back which one
  const ask = (name, text, opts) => { const s = say(name, text); let i = 0, T = null; return (dt) => { if (!T) { s(dt); T = S.talk; T.opts = null; return false; } if (!T.done) { hit.start = false; s(dt); if (T.done) hit.z = false; return false; } if (!T.opts) { T.opts = opts; T.sel = 0; const a = A[name]; if (a) { a.talking = false; a.rig.look = 0; } return false; } if (hit.up || hit.left) { i = (i + opts.length - 1) % opts.length; sfx('blip'); } if (hit.down || hit.right) { i = (i + 1) % opts.length; sfx('blip'); } T.sel = i; T.t = (T.t || 0) + dt; if (T.t > 0.15 && (hit.z || hit.start || S.auto)) { hit.z = false; sfx('select'); script.ret = S.auto ? S.pick || 0 : i; S.talk = null; return true; } return false; }; };
  // the family group chat: a phone at the left of the screen, one text at a time
  const text = (name, line) => { let t = 0, st = 0; return (dt) => {
    if (!st) { st = 1; S.talk = null; const ph = S.phone && S.phone.on ? S.phone : (S.phone = { m: [], k: S.phone ? S.phone.k : 0, on: true }); ph.type = name || null; if (!me().act) me().act = P0.phone; if (!G.shot) G.phoneShot(); }
    t += dt; const ph = S.phone; if (st === 1 && t > (name ? 0.42 : 0.1)) { st = 2; ph.type = null; ph.m.push({ who: name, s: line.replace(/\{.\}/g, ''), t: 0 }); if (name) sfx(name === 'Nate' ? 'select' : 'text'); }
    if (st === 2 && t > 0.6 && (hit.z || hit.start || S.auto)) { hit.z = false; return true; } return false; }; };
  G.phoneShot = () => { const h = p.yaw; let best = null; for (const o of [0.55, -0.55, 0.95, -0.95, 0.2, 1.4, -1.4]) { const v = V.norm([sin(h + o), 0.16, cos(h + o)]), r = W.ray(at(1.35), v, 3, 0.2); if (!best || r > best[1] + 0.25) best = [v, r]; } const e = V.add(at(1.35), V.mul(best[0], best[1])), rt = V.norm([best[0][2], 0, -best[0][0]]); cut(e, V.add(at(1.2), V.mul(rt, -0.62)), 0.8, { k: 4, dof: 0.6 }); };
  G.phoneDown = () => { if (S.phone) S.phone.on = false; if (me().act === P0.phone) me().act = null; };
  // Abe's Rule #1: a number with that one in it gets said as a sum (it's "5+1")
  G.sayable = (n) => { if (!String(n).includes('6')) return String(n); for (let m = n - 1; m >= 0; m--) if (!/6/.test(m + '+' + (n - m))) return m + '+' + (n - m); return String(n); };
  G.pay = (n) => { S.teeth = Math.max(0, S.teeth - n); while (String(S.teeth).includes('6')) S.teeth++; };
  // Nate said it
  G.slip = function* () { sfx('slip'); G.shake = 0.6; S.slips = (S.slips || 0) + 1; yield banner('THE SACRED NUMBER WAS SPOKEN', 'Said ' + G.sayable(S.slips) + (S.slips === 1 ? ' time' : ' times'), 2.5, '#ffb0a0', '#e02c3c'); };
  const banner = (title, sub, dur = 2.8, a, b) => { let st = false; return (dt) => { if (!st) { st = true; S.banner = { title, sub, dur, t: 0, a, b }; } S.banner.t += dt; if (S.banner.t >= dur) { S.banner = null; return true; } return false; }; };
  const bigText = (s, d) => { let t = 0; return (dt) => { S.big = { s, t: t += dt }; G.shake = Math.max(G.shake, 0.1); if (t > d) { S.big = null; return true; } return false; }; };
  const walk = (a, x, z, v = 2.2) => { let st = false, t = 0; if (a === me()) return (dt) => { const dx = x - p.x, dz = z - p.z, d = hyp(dx, dz); t += dt; if (d < 0.12 || t > 8) { p.vx = p.vz = 0; return true; } p.vx = dx / d * v; p.vz = dz / d * v; p.yaw += E.angDiff(p.yaw, Math.atan2(dx, dz)) * Math.min(1, dt * 10); return false; }; return () => { if (!st) { st = true; a.mv = [x, z, v]; } return !a.mv; }; };
  const face = (a, b) => { const y = Math.atan2(b.x - a.x, b.z - a.z); if (a === me()) p.yaw = y; else a.look = y; };
  const bang = (a) => { UI.pop('!', V.add(a.head, [0, 0.55, 0]), '#ffd84a', 64, 0.8); sfx('select'); a.rig.look = 3; return wait(0.5); };
  const itemUp = (n, text, scale = 1) => { let st = false; const s = say(null, text); return (dt) => { if (!st) { st = true; S.up = { n, t: 0, scale }; me().act = P0.hold; sfx('fanfare'); let g = p.yaw, bq = -1; for (const o of [0.5, -0.5, 1, -1, 1.5, -1.5, 2, -2]) { let q = 9; for (const nm in A) { const c = A[nm]; if (c === me() || c.on === false || nm === 'Daisy') continue; const px = c.x - p.x, pz = c.z - p.z, u = E.clamp(px * sin(p.yaw + o) + pz * cos(p.yaw + o), 0, 3.4); q = Math.min(q, hyp(px - sin(p.yaw + o) * u, pz - cos(p.yaw + o) * u)); } if (q > bq + 0.05) { bq = Math.min(q, 1.1); g = p.yaw + o; } } p.yaw = g; cut(V.add(at(1.95), [sin(g) * 3.3, 0, cos(g) * 3.3]), at(1.7), 0.95, { k: 9, dof: 0.5 }); } if (s(dt)) { S.up = null; me().act = null; return true; } return false; }; };

  // ================================================================ things that can hurt you
  const foes = [], hens = [], shots = [], boxes = [], loot = E.loot = [], met = {};
  const LINES = G.LINES = {}; // what Nate says the first time he sees one
  const drop = (x, y, z, n, kind = 'tooth') => { for (let i = 0; i < (kind === 'heart' ? 1 : n); i++) { const a = rnd(0, TAU); loot.push({ x, y, z, vx: cos(a) * rnd(0.8, 2), vz: sin(a) * rnd(0.8, 2), vy: rnd(3.5, 5.5), kind, t: 0, free: true }); } };
  class Foe {
    constructor(rig, x, z, hp, r) { this.rig = new Ch.Rig(rig); Object.assign(this, { x, z, y: W.ground(x, z), hp, r, hx: x, hz: z, vx: 0, vz: 0, yaw: rnd(0, TAU), t: rnd(0, 5), fl: 0, dead: false, cool: rnd(1, 2), st: 'idle', sq: 0 }); this.rig.pose({}, 1); foes.push(this); }
    hit(n, x, z) { if (this.dead) return; this.hp -= n; this.fl = 0.14; this.sq = 1; const d = V.norm([this.x - x, 0, this.z - z + 0.001]); this.kx = d[0] * 6; this.kz = d[2] * 6; sfx('hit'); spark([this.x - d[0] * this.r, this.y + (this.mid || 0.7), this.z - d[2] * this.r]); if (this.hp <= 0) this.die(); }
    die() { this.dead = true; poof([this.x, this.y + 0.6, this.z]); burst([this.x, this.y + 0.7, this.z], 16, this.bits, { v: 4, up: 5 }); sfx('poof'); drop(this.x, this.y + 0.8, this.z, 3); if (S.hp < S.maxHp && Math.random() < 0.5) drop(this.x, this.y + 0.8, this.z, 1, 'heart'); }
    intro(k) { if (met[k]) return; met[k] = true; if (LINES[k]) bubble('Nate', LINES[k]); }
    base(dt) { this.t += dt; this.fl -= dt; this.sq *= 1 - Math.min(1, dt * 9); this.dx = p.x - this.x; this.dz = p.z - this.z; this.d = hyp(this.dx, this.dz) || 1; this.cool -= dt; const r = this.rig; r.flash = this.fl > 0 ? [0.9, 0.9, 0.9] : null; }
    move(dt, solid = true) { if (this.kx) { this.x += this.kx * dt; this.z += this.kz * dt; this.kx *= 1 - dt * 8; this.kz *= 1 - dt * 8; if (Math.abs(this.kx) + Math.abs(this.kz) < 0.2) this.kx = 0; } this.x += this.vx * dt; this.z += this.vz * dt; const q = [this.x, this.y, this.z], h = solid && W.collide(q, this.r, 1.4); this.x = q[0]; this.z = q[2]; this.y += (W.ground(this.x, this.z, this.y + 0.2) - this.y) * Math.min(1, dt * 12); return h; }
    turn(y, dt, k = 6) { this.yaw += E.angDiff(this.yaw, y) * Math.min(1, dt * k); }
    draw(dt) { const r = this.rig; r.x = this.x; r.y = this.y + (this.hop || 0); r.z = this.z; r.yaw = this.yaw; const q = this.sq * 0.3; r.sc = [1 + q, 1 - q + (this.st2 || 0), 1 + q]; r.draw(list, dt); }
  }
  // lines said out loud while you keep playing
  const bubble = (name, ls) => { if (S.bub && S.bub.s.length) S.bub.s.push(...ls); else S.bub = { name, s: ls.slice(), t: 0 }; };

  // Lily says no
  function sayNo(full) { const f = fwd(), s = full ? 13 : 5; shots.push({ kind: 'no', full, x: p.x + f[0] * 0.8, y: p.y + (full ? 0.75 : 0.95), z: p.z + f[2] * 0.8, vx: f[0] * s, vz: f[2] * s, vy: 0, g: 0, life: full ? 1.4 : 0.9, mine: true, r: full ? 1.05 : 0.5, t: 0 }); sfx(full ? 'no' : 'weak'); if (full) { G.shake = 0.18; for (let i = 0; i < 2; i++) fx({ a0: 0.4, x: p.x + f[0] * (0.6 + i * 0.5), y: p.y + 1.2, z: p.z + f[2] * (0.6 + i * 0.5), s: 0.3, s1: 1.9 - i * 0.3, life: 0.3 + i * 0.06, k: 4, c: [1, 0.55, 0.85], add: true }); } }

  function tickShots(dt) {
    for (const s of shots) { s.t = (s.t || 0) + dt; s.life -= dt; if (s.kind === 'heart') { const dx = p.x - s.x, dz = p.z - s.z, d = hyp(dx, dz) || 1, v = 3.9; s.vx += (dx / d * v - s.vx) * dt * 1.7; s.vz += (dz / d * v - s.vz) * dt * 1.7; s.y += (p.y + 1 - s.y) * dt * 1.5; if (Math.random() < 0.3) fx({ x: s.x, y: s.y, z: s.z, s: 0.12, s1: 0, life: 0.5, k: 2, c: [1, 0.4, 0.6], add: true }); } s.vy -= s.g * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; const gy = W.ground(s.x, s.z, s.y); if (s.kind === 'pollen' && (s.y < gy + 0.05)) { s.life = 0; } if (s.kind === 'pollen' && Math.random() < 0.6) fx({ x: s.x, y: s.y, z: s.z, s: 0.1, s1: 0.02, life: 0.4, c: s.mine ? [1, 0.6, 0.3] : [1, 0.9, 0.35], add: true });
      if (s.kind === 'no' && s.full) { for (let i = 0; i < 2; i++) fx({ x: s.x + rnd(-0.5, 0.5), y: s.y + rnd(0, 1), z: s.z + rnd(-0.5, 0.5), s: 0.13, s1: 0, life: 0.4, k: 2, c: [1, 0.6, 0.85], add: true }); for (const o of shots) if (o.kind === 'note' || o.kind === 'heart') if (o.life > 0 && hyp(o.x - s.x, o.z - s.z) < 1.2) { o.life = 0; burst([o.x, o.y, o.z], 6, ['#f8d040', '#ff98d0']); } }
      if (s.mine) { if (s.kind === 'no') { const b = S.boss; if (b && b.st !== 'out' && hyp(b.x - s.x, b.z - s.z) < s.r + 0.45) { s.life = 0; b.no(s); } } else for (const e of foes) if (!e.dead && hyp(e.x - s.x, e.z - s.z) < e.r + 0.4) { s.life = 0; e.hit(2, s.x, s.z); break; } } else if (!script.busy && hyp(p.x - s.x, p.z - s.z) < s.r && s.y > p.y - 0.2 && s.y < p.y + 1.8) { if (p.st !== 'roll') { S.hurt(1, s.x - s.vx, s.z - s.vz); s.life = 0; } }
      if (s.life <= 0 && s.kind !== 'no') burst([s.x, s.y, s.z], 5, s.kind === 'heart' ? ['#ff5a80'] : ['#ffe060']); }
    for (let i = shots.length - 1; i >= 0; i--) if (shots[i].life <= 0) shots.splice(i, 1);
    for (const b of boxes) { b.t += dt; b.vy -= 14 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.rot += dt * 5 * Math.min(1, hyp(b.vx, b.vz)); const g = W.ground(b.x, b.z, b.y), q = [b.x, b.y, b.z]; if (W.collide(q, 0.22, 0.4)) { b.vx *= -0.3; b.vz *= -0.3; } b.x = q[0]; b.z = q[2]; if (b.y < g) { b.y = g; b.vy = Math.abs(b.vy) > 1.5 ? -b.vy * 0.35 : 0; b.vx *= 0.55; b.vz *= 0.55; } b.f = (b.f || 0) - dt; if (b.f < 0) { b.f = 0.09; sfx('fuse'); fx({ x: b.x, y: b.y + 0.5, z: b.z, vy: 1.2, s: 0.09, s1: 0, life: 0.3, k: 2, c: [1, 0.8, 0.3], add: true }); } let near = b.t > 1.35; for (const e of foes) if (!e.dead && b.t > 0.25 && hyp(e.x - b.x, e.z - b.z) < e.r + 0.45) near = true; if (near) { b.done = true; const c = [b.x, b.y + 0.4, b.z]; sfx('boom'); G.shake = 0.45; for (let i = 0; i < 22; i++) { const a = rnd(0, TAU); fx({ x: c[0], y: c[1], z: c[2], vx: cos(a) * rnd(1, 6), vy: rnd(0.5, 5), vz: sin(a) * rnd(1, 6), drag: 3, s: 0.4, s1: 1.2, life: rnd(0.3, 0.6), c: [1, rnd(0.35, 0.75), 0.15], add: true, a0: 0.8 }); } for (let i = 0; i < 14; i++) { const a = rnd(0, TAU); fx({ x: c[0], y: c[1], z: c[2], vx: cos(a) * rnd(1, 3), vy: rnd(1, 3), vz: sin(a) * rnd(1, 3), drag: 2, s: 0.5, s1: 1.5, life: rnd(0.7, 1.3), c: [0.3, 0.28, 0.3], a0: 0.55 }); } burst(c, 40, ['#f04050', '#ffd040', '#50c0f0', '#70d860', '#f090d0'], { v: 7, up: 8, p: { k: 5, g: 6, life: 1.7, s: 0.1, s1: 0.07 } }); fx({ x: c[0], y: c[1], z: c[2], s: 0.5, s1: 4.5, life: 0.3, k: 4, c: [1, 0.85, 0.5], add: true }); mow(b.x, b.z, 2.4); for (const e of foes) if (!e.dead && hyp(e.x - b.x, e.z - b.z) < 3 + e.r) e.hit(3, b.x, b.z, true); for (const e of hens) if (hyp(e.x - b.x, e.z - b.z) < 3) e.hit(1, b.x, b.z); if (hyp(p.x - b.x, p.z - b.z) < 1.6) S.hurt(1, b.x, b.z); } }
    for (let i = boxes.length - 1; i >= 0; i--) if (boxes[i].done) boxes.splice(i, 1);
  }
  // Nate can't say it, so the counter never shows it
  const more = (n) => { for (let i = 0; i < n; i++) do S.teeth++; while (String(S.teeth).includes('6')); };
  function tickLoot(dt) { for (const l of loot) { l.t += dt; const dx = p.x - l.x, dz = p.z - l.z, dy = p.y + 0.8 - l.y, d = hyp(dx, dz); if (l.free) { l.vy -= 13 * dt; l.x += l.vx * dt; l.y += l.vy * dt; l.z += l.vz * dt; const g = W.ground(l.x, l.z, l.y) + 0.35; if (l.y < g) { l.y = g; if (l.vy < -2) { l.vy *= -0.45; l.vx *= 0.6; l.vz *= 0.6; } else { l.free = false; } } } if ((!l.free || l.t > 0.45) && d < 2.1 && Math.abs(dy) < 2.4 && S.who === 'nate') { const k = Math.min(1, dt * 11); l.x += dx * k; l.z += dz * k; l.y += dy * k; l.free = false; if (d < 0.55) { l.got = true; if (l.kind === 'heart') { S.hp = Math.min(S.maxHp, S.hp + 2); S.hpBump = 1; sfx('heart'); } else { more(1); sfx('tooth'); } for (let i = 0; i < 6; i++) { const a = rnd(0, TAU); fx({ x: l.x, y: l.y, z: l.z, vx: cos(a) * 1.8, vy: rnd(0.5, 2.5), vz: sin(a) * 1.8, s: 0.11, s1: 0, life: 0.45, k: 2, c: l.kind === 'heart' ? [1, 0.4, 0.5] : [1, 0.95, 0.6], add: true }); } } } if (!l.got && Math.random() < 0.012) fx({ x: l.x + rnd(-0.2, 0.2), y: l.y + rnd(-0.1, 0.3), z: l.z + rnd(-0.2, 0.2), s: 0.16, s1: 0, life: 0.4, k: 2, c: [1, 1, 0.85], add: true }); } for (let i = loot.length - 1; i >= 0; i--) if (loot[i].got) loot.splice(i, 1); }

  function tickFollow(dt) { trailAfter(G.follow, 1.35, 0.75, dt); trailAfter(G.follow2, -1.35, 1.0, dt); }
  function trailAfter(l, sd, bk, dt) { if (!l || script.busy) return; l.look = null; const f = fwd(), tx = p.x - f[0] * bk + f[2] * sd, tz = p.z - f[2] * bk - f[0] * sd, dx = tx - l.x, dz = tz - l.z, d = hyp(dx, dz); l.lost = d > 3.4 ? (l.lost || 0) + dt : 0; if (d > 14 || l.lost > 2.4 || Math.abs(l.y - p.y) > 2.4 && d > 3) { l.lost = 0; const q = [p.x - f[0] * bk, p.y, p.z - f[2] * bk]; W.collide(q, 0.28); l.x = q[0]; l.z = q[2]; l.y = p.y; return; } const go = d > 1.1 || l.going && d > 0.3; l.going = go; const v = go ? Math.min(7.4, 1 + d * 4.5) : 0; if (go) { l.home = Math.atan2(dx, dz); const q = [l.x + dx / d * v * dt, l.y, l.z + dz / d * v * dt]; W.collide(q, 0.28); l.x = q[0]; l.z = q[2]; l.spd = v; } else l.home = Math.atan2(p.x - l.x, p.z - l.z); l.keep = l.spd; }

  // ================================================================ getting from place to place
  const stash = {}, ready = new Set();
  // step into an area (building it, the first time)
  const enter = G.enter = (id) => {
    if (W.cur) stash[W.cur] = [foes, hens, loot].map((a) => a.splice(0)); foes.length = hens.length = loot.length = shots.length = boxes.length = parts.length = 0; UI.pops.length = 0; W.load(id); if (stash[id]) [foes, hens, loot].forEach((a, i) => a.push(...stash[id][i])); if (!ready.has(id)) { ready.add(id); L.setup(id); W.index(); }
    if (!W.a.map) UI.makeMap();
  };
  const put = G.put = (x, z, yaw, y) => { p.x = x; p.z = z; p.y = y == null ? W.ground(x, z) : y; p.yaw = p.camYaw = yaw; p.vx = p.vz = p.vy = 0; p.ground = true; p.pitch = 0.2; p.st = 'free'; G.snap = true; cd = W.def.camDist || p.dist; for (const [l, sd] of [[G.follow, 0.7], [G.follow2, -0.7]]) if (l) { l.area = W.cur; const q = [x - sin(yaw) * 1.1 + cos(yaw) * sd, p.y, z - cos(yaw) * 1.1 - sin(yaw) * sd]; W.collide(q, 0.28); l.x = q[0]; l.z = q[2]; l.y = p.y; l.yaw = l.home = yaw; l.mv = null; } me().area = null; };
  // fade out, go somewhere, fade in
  // coming out of a door: the camera starts wherever there's room behind Nate, not up on the porch roof
  G.clearCam = () => { const want = (W.def.camDist || p.dist) * 0.95, look = [p.x, p.y + 1.42, p.z]; let best = 0, by = p.camYaw; for (const o of [0, 0.35, -0.35, 0.7, -0.7, 1.05, -1.05, 1.4, -1.4, 1.75, -1.75]) { const y = p.yaw + o, r = Math.min(want, W.ray(look, V.norm([-sin(y) * 0.98, 0.24, -cos(y) * 0.98]), want, 0.35)); if (r > best + 0.3) { best = r; by = y; } if (r >= want - 0.05) break; } p.camYaw = by; };
  const travel = G.travel = function* (id, x, z, yaw, o = {}) { if (o.sfx !== null) sfx(o.sfx || 'door'); yield fade(1, 0.45); enter(id); free(); put(x, z, yaw, o.y); G.clearCam(); if (L.music) Au.play(L.music(id)); if (o.then) o.then(); yield wait(0.12); yield fade(0, 0.45); if (L.enter && !o.quiet) { const g = L.enter(id); if (g) yield* g; } };
  // start a whole level: on = 'title' just shows it behind the title
  G.level = (id, on) => { S.goal = null; S.dots = []; S.bub = null; S.boss = null; G.follow = G.follow2 = null; S.f = {}; S.has = {}; S.x = 'box'; S.boxN = undefined; S.phone = null; S.puff = 0; for (const n in A) delete A[n]; for (const k in stash) delete stash[k]; ready.clear(); for (const a of Object.keys(W.built)) { W.built[a].spots.length = 0; for (const c of W.built[a].col) if (c.tmp) c.off = true; } foes.length = hens.length = loot.length = shots.length = boxes.length = 0; if (L && L.leave) L.leave(); L = G.L = LV[id]; S.lv = id; S.who = 'nate'; W.load(L.area); A.Nate = new Actor('nate', 0, 0, 0); A.Nate.area = null; A.Nate.hold('hammer').hold('bidet'); L.start(); W.cur = null; enter(L.area); cam.focus = [p.x, p.y, p.z]; if (on !== 'title') script.run(L.begin()); };
  // on to another level, once the story's done with this one
  G.goTo = (id) => { S.fade = [0, 0, 0, 1]; G.level(id); if (L.music) Au.play(L.music(L.area)); };
  G.pickTitle = (d) => { const o = E.order, i = (o.indexOf(S.lv) + d + o.length) % o.length; if (o.length < 2) return; S.fade = [0, 0, 0, 1]; S.titleT = 1.5; G.level(o[i], 'title'); Au.want = L.music ? L.music(L.area) : L.id; if (Au.ctx) { const w = Au.want; Au.want = null; Au.play(w); } };

  // ================================================================ every frame
  function frame(dt) {
    E.time += dt; G.clock += dt; list.length = 0; if (hit.mute) Au.mute();
    if (hit.start && !S.title && !script.busy) { S.paused = !S.paused; sfx('select'); if (S.paused && document.exitPointerLock) document.exitPointerLock(); hit.start = false; }
    const real = dt; if (S.paused) dt = 0; if (G.freeze > 0) { G.freeze -= dt; dt *= 0.06; }
    if (S.title) { S.titleT += dt; if (!S.go && (hit.left || hit.right)) { sfx('select'); G.pickTitle(hit.left ? -1 : 1); } if (S.titleT > 1.2 && (hit.z || hit.start || hit.jump) && !S.go) { S.go = true; sfx('fanfare'); Au.start(); } if (S.go) { S.fade = [0, 0, 0, Math.min(1, S.fade[3] + dt * 1.6)]; if (S.fade[3] >= 1) { S.title = 0; script.run(L.begin()); } } else S.fade[3] = Math.max(0, S.fade[3] - dt * 0.8); mdx = mdy = 0; } else if (!S.paused) { script.tick(dt); if (!script.busy) control(dt); else { mdx = mdy = 0; } }
    for (const k in hit) hit[k] = false; if (G.next && !script.busy) { const n = G.next; G.next = null; G.goTo(n); }
    if (dt > 0) {
      if (!S.title) physics(dt); if (!S.title && !script.busy) L.zones(); tickFollow(dt); for (const n in A) { const a = A[n]; if (a !== me() && a.tick && a.on && !(S.boss && S.boss.a === a)) { const k = (a === G.follow || a === G.follow2) && !script.busy ? a.spd : null; a.tick(dt); if (k != null) a.spd = k; } if (a.greet && !script.busy && !S.boss) a.look = a.greet() ? Math.atan2(p.x - a.x, p.z - a.z) : null; }
      L.tick(dt); if (!script.busy && S.boss) S.boss.tick(dt); if (!S.boss) for (const e of foes) if (!e.dead && (hyp(e.x - p.x, e.z - p.z) < 34)) { if (e.calm > 0) { e.calm -= dt; e.t += dt; e.fl -= dt; e.rig.flash = null; if (Math.random() < dt * 2) UI.pop('♪', [e.x, e.y + 2, e.z], '#f8e070', 30, 1); } else e.tick(dt); } for (const h of hens) h.tick(dt); S.swarm = (S.swarm || 0) - dt; for (let i = foes.length - 1; i >= 0; i--) if (foes[i].dead) foes.splice(i, 1); tickShots(dt); if (!S.title) tickLoot(dt); tickParts(dt); L.ambient(dt); W.tick(dt);
    }
    drawMe(dt); for (const n in A) { const a = A[n]; if (a !== me() && a.draw) a.draw(dt); } for (const e of foes) if (hyp(e.x - cam.eye[0], e.z - cam.eye[2]) < 70) e.draw(dt); for (const h of hens) h.draw(dt); L.draw(dt);
    for (const s of shots) { if (s.kind === 'pollen') show('pollen', M.trs(s.x, s.y, s.z, 0, 0, 0, 1 + sin(G.clock * 20) * 0.1), { emis: [0.5, 0.38, 0.05] }); else if (s.kind === 'note') show('note', M.trs(s.x, s.y + sin(s.t * 7) * 0.08, s.z, p.camYaw + Math.PI, 0, sin(s.t * 9) * 0.25, 1.25), { emis: s.c ? [0.9, 0.42, 0.05] : [0.45, 0.3, 0.05] }); else if (s.kind === 'letter') show('let' + s.ch, M.trs(s.x, s.y + sin(s.t * 6) * 0.06, s.z, p.camYaw + Math.PI, 0, sin(s.t * 5 + s.x) * 0.2, 1.15), { emis: [0.4, 0.26, 0.03] }); else if (s.kind === 'heart') show('heart', M.trs(s.x, s.y, s.z, s.t * 3, 0, 0, 1.25 + sin(s.t * 12) * 0.12), { emis: [0.4, 0.03, 0.12] }); else { const k = Math.min(1, s.t * 9), g = s.full ? 1.35 : 0.8; show(word(s.full ? 'NO.' : 'no...', s.full ? '#ff4f9e' : '#c8a0c0'), M.trs(s.x, s.y, s.z, Math.atan2(s.vx, s.vz) + Math.PI, 0, 0, g * k * (1 + sin(s.t * 26) * 0.04))); } }
    for (const q of boxes) show('gift', M.trs(q.x, q.y, q.z, q.rot, 0, 0, 1 + Math.max(0, q.t - 0.7) * sin(q.t * 40) * 0.2)); for (const l of loot) { if (hyp(l.x - cam.eye[0], l.z - cam.eye[2]) > 48) continue; show(l.kind, M.trs(l.x, l.y + (l.free ? 0 : sin(G.clock * 2.4 + l.x) * 0.07), l.z, G.clock * 2.2 + l.x, 0, 0, l.kind === 'heart' ? 1 : 1.15), { emis: l.kind === 'heart' ? [0.2, 0.02, 0.04] : [0.1, 0.09, 0.06] }); }
    if (S.up) { S.up.t += dt; const a = me(), k = Math.min(1, S.up.t * 5), y = a.y + a.rig.d.H + 0.42; show(S.up.n, M.trs(p.x, y + sin(G.clock * 2) * 0.03, p.z, S.up.n === 'paper' ? p.yaw + sin(G.clock * 1.8) * 0.5 : G.clock * 1.6, 0, 0, S.up.scale * k)); if (Math.random() < 0.4) { const q = rnd(0, TAU); fx({ x: p.x + cos(q) * 0.5, y: y + rnd(-0.4, 0.4), z: p.z + sin(q) * 0.5, s: 0.16, s1: 0, life: 0.5, k: 2, c: [1, 0.95, 0.6], add: true }); } }
    if (S.title) { const c = L.title(S.titleT); cam.eye = c[0]; cam.at = c[1]; cam.fov = c[2] || 0.9; cam.focus = c[3] || [0, 0, 8]; cam.sh = [0, 0, 0]; } else if (!S.paused) camera(dt || real * 0.01);
    if (S.bub) { const u = S.bub; if (!u.s.length) S.bub = null; else { u.t -= dt; if (u.t <= 0) { if (u.on) u.s.shift(); if (u.s.length) { u.on = true; u.t = 1.4 + u.s[0].length * 0.045; Au.voice(u.name); } } } }
    S.goal = S.boss ? null : L.goal(); S.dots = L.dots().filter(Boolean); if (G.follow && G.follow.on) S.dots.push({ x: G.follow.x, z: G.follow.z, c: UI.NAME[G.follow.name2] || '#ff7ac0' }); if (G.follow2 && G.follow2.on) S.dots.push({ x: G.follow2.x, z: G.follow2.z, c: UI.NAME.Abe });
    Au.tick(real, Math.max(0, 1 - Math.max(0, W.brookD(p.x, p.z)) / 14), W.def.indoor ? 'indoor' : W.time); E.player = [p.x, p.y, p.z];
  }
  const sc = { list: [], parts, fade: [0, 0, 0, 1] };
  function render(dt) {
    const e0 = cam.eye, sh = cam.sh || [0, 0, 0]; cam.eye = V.add(e0, sh); sc.list = W.items.concat(list); sc.fade = S.fade; sc.dof = dofT; sc.dofZ = V.len(V.sub(cam.at, cam.eye)); E.render(sc, cam); UI.draw(S, dt, cam); cam.eye = e0;
  }

  // ---- go
  let scale = 1, slow = 0, last = 0;
  const size = () => { const d = Math.min(devicePixelRatio || 1, 2), w = innerWidth, h = innerHeight; let H = Math.min(h * d, 1080) * scale; H = Math.max(360, Math.round(H)); E.resize(Math.round(w / h * H), H); UI.resize(Math.round(w * d), Math.round(h * d)); };
  
  const loop = (t) => { requestAnimationFrame(loop); if (E.hold) return; const dt = Math.min(0.05, (t - last) / 1000 || 0.016); const gap = t - last; last = t; if (gap < 120) slow = slow * 0.97 + dt * 0.03; // a long gap is a hidden tab, not a slow computer
    if (slow > 0.0195 && scale > 0.6 && t > 6000) { scale -= 0.1; slow = 0.016; size(); } pollPad(); frame(dt); render(dt); };
  // everything a level's file can use
  Object.assign(G, { S, A, p, K, hit, list, parts, foes, hens, shots, boxes, loot, script, cam, me, at, fwd, rnd, pick, hex, sin, cos, hyp, sfx, fx, burst, poof, spark, dust, show, gm, string, word, Actor, Foe, drop, more, mow, bubble, cut, free, talkShot, wait, until, fade, say, ask, text, banner, bigText, walk, face, bang, itemUp, swingHit, lines: (...l) => function* () { for (const [n, t] of l) yield say(n, t); } });
  // E.order: the levels, first to last. ?level=chesapeake starts on that one.
  E.boot = () => { E.loadTextures(); size(); addEventListener('resize', size); const q = new URLSearchParams(location.search).get('level'); G.level(LV[q] ? q : E.order[0], 'title'); Au.want = L.music ? L.music(L.area) : L.id; requestAnimationFrame(loop); };
  // for testing: run it by hand, a frame at a time
  E.D = { S, G, p, A, get F() { return S.f; }, K, hit, foes, shots, press, script, cam, step(n = 1, dt = 1 / 60) { E.hold = true; for (let i = 0; i < n; i++) frame(dt); }, render() { render(1 / 60); }, async shot(name, w = 1280, h = 720) { E.hold = true; E.resize(w, h); UI.resize(w, h); UI.hud = UI.barsTo || S.title ? 0 : 1; UI.bars = UI.barsTo; render(1 / 60); const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(E.cv, 0, 0, w, h); x.drawImage(UI.cv, 0, 0, w, h); await fetch('/shot/' + name, { method: 'POST', body: c.toDataURL('image/jpeg', 0.9) }); return [name, E.stats.draws, Math.round(E.stats.tris)]; } };
}());
