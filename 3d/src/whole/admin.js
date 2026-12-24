'use strict';
// Admin mode for the 3-D version: a panel (the ` key, F2, or the ADMIN button) that goes anywhere and starts
// anything: every chapter, place, boss, minigame and big scene, anybody in the cast, plus cheats, a flying
// camera, the time of day and the weather. Admin runs never save (that's the original game's own rule).
(function () {
  const P = G.play, Vw = E.View, Lo = E.Lo, S = G.SCRIPTS, V = E.V, el = (t, c, s) => { const e = document.createElement(t); if (c) e.className = c; if (s != null) e.textContent = s; return e; };
  const A = E.Admin = { open: false, tab: 'chapters', q: '', ghost: false, speed: 1, light: 'story', sky: 'story', fly: null };
  G.adminShown = true;

  // ================================================================ getting places
  const cpAt = (s) => Math.max(0, G.ADMIN_CHECKPOINTS.findIndex((c) => c.name.startsWith(s))), FREE = cpAt('Everything done'), LATE = cpAt('Mom and Dad at the condo');
  const calm = () => { G.script.reset(); P.menu = P.overlay = null; P.warping = false; P.cinema = false; P.camFocus = null; P.zoom = 1; G.fade = G.iris = 0; P.whiteout = 0; G.flashback = null; };
  // the run you're in turns into an admin run: from here on it only lives in memory, and your save stays as it was
  const adminRun = (cp) => { if (cp == null && G.scene === P && G.state && P.world && !G.state.rush && !G.state.night) { G.state.admin = true; if (G.state.adminCp == null) G.state.adminCp = FREE; calm(); } else { calm(); G.adminStart(cp == null ? FREE : cp); calm(); } };
  // somewhere clear to stand, as near the middle of the front of the map as there is
  const spot = (id) => {
    const pl = G.ADMIN_PLACES.find((p) => p.map === id) || G.ADMIN_CHECKPOINTS.find((p) => p.map === id); if (pl) return [pl.at[0] * 16 + 8, pl.at[1] * 16 + 14, pl.at[2]];
    const w = new G.World(id); let mx = w.pw / 2, my = w.ph * 0.7, d = 1e9, best = [mx, my]; for (let y = 1; y < w.h - 1; y++) for (let x = 1; x < w.w - 1; x++) { const X = x * 16 + 8, Y = y * 16 + 12, q = Math.hypot(X - mx, Y - my); if (q < d && !w.blocked([X - 7, Y - 8, X + 7, Y + 2])) { d = q; best = [X, Y]; } } return [best[0], best[1], 'up'];
  };
  const land = (id, at) => { const [x, y, d] = at ? [at[0] * 16 + 8, at[1] * 16 + 14, at[2]] : spot(id); P.loadMap(id, x, y, d || 'up', true); P.snapCam && P.snapCam(); Vw.snap(); G.fade = G.iris = 0; };
  A.chapter = (i) => { calm(); G.adminStart(i); };
  A.place = (id, at) => { adminRun(); G.state.playAs = null; land(id, at); };
  A.boss = (i) => {
    const r = G.RUSH[i]; adminRun(FREE); const s = G.state; Object.assign(s.flags, r.flags); if (r.state) Object.assign(s, r.state); s.playAs = r.as || null; s.maxHp = Math.max(s.maxHp, 20); s.hp = s.maxHp;
    Object.assign(s.items, { package: 9, eggs: 40, firstAid: G.KIT_MAX, pipe: true, bidet: true, rod: true, chicken: true, bidetWater: G.BIDET_MAX }); if (r.x) s.xItem = r.x; land(r.map, r.at); calm(); const w = P.world, b = r.start(w); if (b && b.maxHp == null) b.maxHp = b.hp; if (r.song) G.audio.play(r.song); return b;
  };
  // m: [name, a line about it, the map it happens on, how it starts, flags to set first, and the chapter it belongs to]
  A.game = (m) => { if (m[5]) adminRun(cpAt(m[5])); else { adminRun(LATE); G.adminAllItems(); G.adminAllMinigames(); G.state.party = ['nate', 'doron', 'lily', 'abe', 'hannah']; G.state.teeth = 500; } if (m[4]) Object.assign(G.state.flags, m[4]); land(m[2]); calm(); G.script.run(m[3]()); };
  const near = () => { const p = P.player; return new G.NPC({ sprite: 'ben', name: '', x: p.x, y: p.y }); };
  const sift = function* () { const q = P.world.props.find((p) => p.sift); if (q) yield* q.talk(true); };
  const fish = (sp) => () => S.mattTrip(sp);
  A.GAMES = [
    ['Make a pipe', 'Saw, lathe, sand, bend, stain and buff', 'garage', () => S.pipeBench('pipe')], ['Blend tobacco', 'Pick, mix and pack', 'garage', () => S.pipeBench('tin')], ['Finish Nate\'s bass', 'Rub in the Danish oil', 'garage', () => S.bassFinish()],
    ['Jam with Abe', 'Every song on the setlist', 'condoUp', () => S.abeAmp()], ['Studio B', 'Record a whole song', 'studioB', () => S.studioDesk()], ['Typing test', 'Beat Abe\'s high score', 'condoUp', () => S.abeDesk()],
    ['Doron\'s fight night', 'Every fighter unlocked', 'locker', () => S.fightCard()], ['Hannah\'s NICU shift', 'All the shifts', 'chkdNicu', () => S.chargeNurse()], ['Not My Dahlias', 'Mom\'s garden at night', 'home', () => S.gardenPick()],
    ['Fishing: Island 2', 'Off the side of Matt\'s boat', 'cbbtMid', fish(null)], ...Object.keys(G.FISH_SPOTS).map((k) => ['Fishing: ' + G.FISH_SPOTS[k].name, 'Out on the bay', 'cbbtMid', fish(k)]), ['Drive Matt\'s boat', 'All over the bay', 'bayBoat', function* () {}],
    ['Sift for fossils', 'The gravel at the Ditch', 'ditchDay', sift, { photoDone: true, dayIntro: true, tylerDitch: true, auroraNews: true }], ['The Last One Up', 'Turn off every light', 'homeDown', () => S.lastUpStart()], ['The 2 AM Taco Bell run', 'Sneak out as Lily', 'homeUp', () => S.tacoRunStart()],
    ['Balloon pop', 'Easton Fairgrounds', 'fair', () => S.balloonGame(), { balloonWon: false }], ['High striker', 'Easton Fairgrounds', 'fair', () => S.highStriker(), { reach_bell: false }], ['Duck pond', 'Easton Fairgrounds', 'fair', () => S.duckBooth(), { goldenDuck: false }], ['Race booth', 'Easton Fairgrounds', 'fair', function* () { G.state.xItem = 'bidet'; yield* S.raceBooth(); }],
    ['The refrigerator game', 'Get Lily out', 'homeDown', () => S.fridgeGame(), null, 'Refrigerator game'], ['Acid test', 'The chem lab', 'science', () => S.acidTest(near()), { acidDone: false }], ['EEENGLISH exam', 'Pardee Hall', 'pardee', () => S.englishExam(near())], ['Tuesday night dancing', 'The grocery store', 'grocery', () => S.hipHopDad(near())], ['Shopping cart', 'The grocery store', 'grocery', () => S.shoppingCart(near())],
    ['Boss Rush', 'Every boss, back to back', 'homeDown', () => S.rushStart()],
  ].filter((g) => G.MAPS[g[2]]);
  A.SCENES = [
    ['The start of the game', 'Eggmas steals the ditch', null, () => { calm(); G.adminStart(0); calm(); G.intro.enter(); }], ['Golden Hour', 'Mikey\'s big entrance', 'goldenHour', () => S.goldenIntro(), null, 'Golden Hour'], ['Romulus throws a fit', 'Meeting him at the condo', 'condoDown', () => S.romulusMeet(), { romulusMet: false }, 'Chesapeake: Abe'], ['The roof at night', 'The family decides to go', 'chkdRoof', () => S.roofScene(), { roofSeen: false }, 'CHKD: Hannah joined'],
    ['The last drive', 'Two cars, heading south', 'condo', () => S.finaleDrive(), { finDrive: false }], ['Dunked by Abe', 'That\'s three', 'home', () => S.abeDunk()], ['Dunked, a long way from water', 'He finds some anyway', 'science', () => S.abeDunk()], ['The final dance', 'Tuesday, after close', 'grocery', () => S.finalDance()], ['The Taco Bell parking lot', 'Lily and Freya', 'tacoLot', () => S.tacoBossDefeated(), { mikeyBeaten: true }],
    ['The family photo', 'The morning after, then the credits', 'ditchDay', () => S.photoTake(), { fin_done: true, photoDone: false }], ['The credits', 'Hold Z to hurry them along', 'ditchDay', () => S.rewatchCredits()],
  ];
  A.scene = (m) => (m[2] ? A.game(m) : m[3]());
  // bring anybody over
  A.bring = (id) => { if (G.scene !== P || !P.world) adminRun(FREE); else { G.state.admin = true; calm(); } const p = P.player, w = P.world; if (A.guest) A.guest.dead = true; const a = Vw.yaw, tries = [[1.6, 0], [1.6, 0.6], [1.6, -0.6], [1.2, 1], [1.2, -1], [1, 0], [0, 0.4]]; let at = [p.x, p.y + 18]; for (const [r, q] of tries) { const x = p.x + Math.sin(a + q) * r * 20, y = p.y + Math.cos(a + q) * r * 20; if (!w.blocked([x - 7, y - 6, x + 7, y + 2])) { at = [x, y]; break; } } const dx = p.x - at[0], dy = p.y - at[1]; A.guest = w.add(new G.NPC({ sprite: id, name: '', x: at[0], y: at[1], dir: Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up' })); };

  // ================================================================ cheats
  const B0 = G.World.prototype.blocked; G.World.prototype.blocked = function (r, self) { if (A.ghost && self && self === P.player) return r[0] < 2 || r[1] < 2 || r[2] > this.pw - 2 || r[3] > this.ph - 2; return B0.call(this, r, self); };
  let part = 0; const U0 = P.update; P.update = function (...a) { if (A.open || A.fly && A.freeze) return; part += A.speed; let n = 0; while (part >= 1 && n++ < 4) { part -= 1; U0.apply(this, a); if (n < A.speed) G.input.endTick(); } if (A.fly) { G.input.eat('a'); G.input.eat('b'); } };
  const need = () => { if (G.scene !== P || !P.world) adminRun(FREE); else G.state.admin = true; };
  A.CHEATS = () => { const s = G.state && G.scene === P ? G.state : null; return [
    ['Can\'t be hurt', s && s.god, () => { need(); G.state.god = !G.state.god; }], ['Walk through walls', A.ghost, () => { need(); A.ghost = !A.ghost; }],
    ['Fill up the hearts', null, () => { need(); G.state.hp = G.state.maxHp; }], ['Twenty hearts', null, () => { need(); G.state.maxHp = G.state.hp = 40; }], ['+500 shark teeth', null, () => { need(); P.addTeeth(500); }], ['Every item and collectable', null, () => { need(); G.adminAllItems(); }], ['All minigame content', null, () => { need(); G.adminAllMinigames(); }], ['One of every rock', null, () => { need(); G.adminAllRocks(); }],
    ['Everybody joins the party', null, () => { need(); G.state.party = ['nate', 'doron', 'lily', 'abe', 'hannah']; }],
    ...['nate', 'lily', 'doron', 'abe', 'hannah'].map((w) => ['Walk with ' + (w === 'nate' ? 'nobody' : w[0].toUpperCase() + w.slice(1)), s && (w === 'nate' ? !s.follower : s.follower === w), () => { need(); const st = G.state; if (w !== 'nate' && !st.party.includes(w)) st.party.push(w); P.setFollower(w === 'nate' ? null : w); }]),
  ]; };

  // ================================================================ light, weather, and flying around
  const LIGHTS = { story: 'As the story has it', day: 'Midday', gold: 'Golden hour', night: 'Night' }, SKIES = { story: 'As the story has it', rain: 'Rain', snow: 'Snow' };
  Vw.envs = Vw.envs || []; Vw.envs.push((e, L) => { if (A.light === 'story' || !L.out || G.flashback) return e; const t = E.Cp.times[A.light] || (Lo.TIMES && Lo.TIMES[A.light]); return t ? Object.assign({}, e, t, { near: e.near, cov: typeof t.cov === 'number' ? t.cov : e.cov }) : e; });
  const drops = Array.from({ length: 520 }, () => [Math.random(), Math.random(), Math.random(), 0.7 + Math.random() * 0.6]);
  Vw.weather = (kind, cam, parts, dt, n = 520) => { const snow = kind === 'snow', R = 13, H = 9; for (let i = 0; i < n; i++) { const d = drops[i]; d[1] -= dt * (snow ? 0.13 : 1.5) * d[3]; if (d[1] < 0) d[1] += 1; const w = (v, c) => ((v * R * 2 - c) % (R * 2) + R * 2) % (R * 2) - R + c, sway = snow ? Math.sin(E.time * 0.8 + i) * 0.5 : 0; parts.push({ x: w(d[0], cam.eye[0]) + sway, y: cam.eye[1] - H * 0.55 + d[1] * H, z: w(d[2], cam.eye[2]), s: snow ? 0.045 * d[3] : 0.03, k: 0, rot: 0, c: snow ? [1, 1, 1] : [0.72, 0.82, 0.95], a: snow ? 0.9 : 0.55 }); if (!snow) for (let j = 1; j < 3; j++) parts.push({ x: w(d[0], cam.eye[0]), y: cam.eye[1] - H * 0.55 + d[1] * H + j * 0.045, z: w(d[2], cam.eye[2]), s: 0.026, k: 0, rot: 0, c: [0.72, 0.82, 0.95], a: 0.4 }); } };
  Vw.extra = Vw.extra || []; Vw.extra.push((o) => { if (A.sky !== 'story' && o.L.out) Vw.weather(A.sky, Vw.cam, o.parts, o.dt); });

  const K = {}; const fwd = (f) => [Math.sin(f.yaw) * Math.cos(f.pit), Math.sin(f.pit), Math.cos(f.yaw) * Math.cos(f.pit)];
  const hide = (on) => { E.UI.cv.style.visibility = E.Flat.cv.style.visibility = on ? 'hidden' : 'visible'; };
  A.flyOn = (o = {}) => { if (A.fly || G.scene !== P || !P.world) return; const c = Vw.cam, d = V.norm(V.sub(c.at, c.eye)); A.fly = { p: c.eye.slice(), v: [0, 0, 0], yaw: Math.atan2(d[0], d[2]), pit: Math.asin(d[1]), fov: 0.9, t: 0, photo: o.photo }; hide(true); tip.textContent = o.photo ? 'WASD: move   E and Q: up and down   Shift: faster   Mouse: look   Wheel: zoom   Enter: save the picture   F: done' : 'WASD: fly   E and Q: up and down   Shift: faster   Mouse: look   Wheel: zoom   Space: freeze everybody   F: done'; tip.style.display = 'block'; Vw.director = direct; };
  A.flyOff = () => { if (!A.fly) return; A.fly = null; if (Vw.director === direct) Vw.director = null; A.freeze = false; hide(false); tip.style.display = 'none'; Vw.snap(); for (const k in K) K[k] = false; };
  const direct = () => { const f = A.fly, dt = Vw.dt || 0.016, d = fwd(f), r = [-Math.cos(f.yaw), 0, Math.sin(f.yaw)], sp = K.ShiftLeft || K.ShiftRight ? 16 : 5.5; f.t += dt; const g = (a, b) => (K[a] ? 1 : 0) - (K[b] ? 1 : 0), z = g('KeyW', 'KeyS') + g('ArrowUp', 'ArrowDown'), x = g('KeyD', 'KeyA') + g('ArrowRight', 'ArrowLeft'), y = g('KeyE', 'KeyQ'); const q = 1 - Math.exp(-dt * 6); for (let i = 0; i < 3; i++) { f.v[i] += ((d[i] * z + r[i] * x + (i === 1 ? y : 0)) * sp - f.v[i]) * q; f.p[i] += f.v[i] * dt; } f.p[1] = Math.max(f.p[1], E.W.terrain(f.p[0], f.p[2]) + 0.25); return { eye: f.p.slice(), at: V.add(f.p, V.mul(d, 7)), fov: f.fov }; };
  addEventListener('mousemove', (e) => { const f = A.fly; if (!f || !(document.pointerLockElement || e.buttons)) return; const k = 0.0032 * f.fov; f.yaw -= e.movementX * k; f.pit = E.clamp(f.pit - e.movementY * k, -1.5, 1.5); });
  addEventListener('wheel', (e) => { if (A.fly) { A.fly.fov = E.clamp(A.fly.fov * (e.deltaY > 0 ? 1.07 : 0.935), 0.18, 1.5); e.stopImmediatePropagation(); } }, { capture: true, passive: true });
  A.snapshot = () => { const c = E.canvas(E.gl.canvas.width, E.gl.canvas.height); P.draw(E.Flat.ctx); c.getContext('2d').drawImage(E.gl.canvas, 0, 0); c.toBlob((b) => { const a = el('a'); a.href = URL.createObjectURL(b); a.download = 'number-one-ditch.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }, 'image/png'); const v = document.getElementById('veil'); v.style.transition = 'none'; v.style.background = '#fff'; v.style.opacity = 0.9; };

  // ================================================================ the panel itself
  const css = el('style'); css.textContent = `
  #adm, #adm *, #admb, #admt { box-sizing: border-box; font-family: "SF Pro Rounded", ui-rounded, "Arial Rounded MT Bold", "Nunito", "Trebuchet MS", system-ui, sans-serif; }
  #admb { position: fixed; top: 12px; right: 14px; z-index: 12; border: 2px solid rgba(253,248,236,.75); border-radius: 999px; background: rgba(36,27,68,.72); color: #fdf8ec; font-weight: 800; font-size: 12px; letter-spacing: .05em; padding: 5px 12px; cursor: pointer; opacity: .55; } #admb:hover, #admb:focus-visible { opacity: 1; }
  #admt { position: fixed; left: 50%; bottom: 18px; transform: translateX(-50%); z-index: 12; display: none; background: rgba(22,16,38,.72); color: #fdf8ec; font-weight: 700; font-size: 14px; padding: 8px 18px; border-radius: 999px; pointer-events: none; white-space: pre; }
  #adm { position: fixed; inset: 0; z-index: 15; display: none; align-items: center; justify-content: center; background: rgba(12,8,24,.55); color: #fdf8ec; }
  #adm .box { width: min(1120px, 94vw); height: min(760px, 90vh); display: grid; grid-template: auto 1fr auto / 190px 1fr; background: #241b44; border: 4px solid #f2e6c8; border-radius: 26px; overflow: hidden; }
  #adm header { grid-column: 1 / -1; display: flex; align-items: center; gap: 16px; padding: 14px 20px; background: #35286a; } #adm h1 { margin: 0; font-size: 22px; font-weight: 900; color: #ffe27a; } #adm header span { font-size: 14px; color: #cfc4ec; flex: 1; }
  #adm input { width: 230px; font-size: 15px; font-weight: 700; padding: 8px 14px; border-radius: 999px; border: 2px solid #6a54b0; background: #1a1334; color: #fdf8ec; outline: none; } #adm input:focus { border-color: #ffe27a; }
  #adm button { font-weight: 800; color: inherit; background: none; border: 0; cursor: pointer; text-align: left; } #adm .x { font-size: 15px; padding: 8px 16px; border-radius: 999px; background: #1a1334; }
  #adm nav { display: flex; flex-direction: column; gap: 4px; padding: 14px 10px; background: #1e163a; overflow-y: auto; } #adm nav button { font-size: 16px; padding: 10px 14px; border-radius: 14px; color: #cfc4ec; } #adm nav button:hover { background: #2c2152; } #adm nav button.on { background: #f2e6c8; color: #2a1d4e; }
  #adm main { overflow-y: auto; padding: 16px; display: grid; grid-template-columns: repeat(auto-fill, minmax(196px, 1fr)); gap: 12px; align-content: start; grid-auto-rows: max-content; } #adm main h2 { grid-column: 1 / -1; margin: 6px 0 0; font-size: 15px; color: #ffe27a; }
  #adm .c { background: #33276070; border: 2px solid #4a3a86; border-radius: 16px; overflow: hidden; display: flex; flex-direction: column; padding: 0; min-height: 56px; } #adm .c:hover, #adm .c:focus-visible { border-color: #ffe27a; outline: none; } #adm .c.on { background: #2f7a48; border-color: #8af0a8; }
  #adm .c img { width: 100%; aspect-ratio: 8 / 5; object-fit: cover; display: block; background: #1a1334; } #adm .c canvas { height: 84px; margin: 12px auto 0; image-rendering: auto; } #adm .c b { font-size: 14.5px; padding: 10px 12px 0; line-height: 1.25; } #adm .c b:last-child { padding-bottom: 11px; } #adm .c i { font-style: normal; font-weight: 700; font-size: 12.5px; color: #bcb0de; padding: 3px 12px 11px; line-height: 1.3; }
  #adm footer { grid-column: 1 / -1; padding: 9px 20px; font-size: 13px; font-weight: 700; color: #bcb0de; background: #1e163a; }
  @media (max-width: 700px) { #adm .box { grid-template-columns: 116px 1fr; } #adm nav button { font-size: 13px; padding: 9px 8px; } #adm header span { display: none; } #adm input { width: 120px; flex: 1; } }`; document.head.appendChild(css);
  const btn = el('button', '', 'ADMIN'); btn.id = 'admb'; btn.title = 'Admin mode ( ` )'; document.body.appendChild(btn); const tip = el('div'); tip.id = 'admt'; document.body.appendChild(tip);
  const root = el('div'); root.id = 'adm'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Admin mode'); const box = el('div', 'box'), head = el('header'), nav = el('nav'), main = el('main'), find = el('input'), shut = el('button', 'x', 'Close'); find.placeholder = 'Search'; find.setAttribute('aria-label', 'Search'); head.append(el('h1', '', 'ADMIN MODE'), el('span', '', 'Go anywhere, start anything.'), find, shut); box.append(head, nav, main, el('footer', '', 'Nothing you do from here is saved, and your own saved game is left alone.   ` opens and closes this.')); root.appendChild(box); document.body.appendChild(root);
  const nice = (id) => id.replace(/([A-Z])/g, ' $1').replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());
  const thumb = (id) => '3d/shots/' + id + '.jpg', go = (f) => () => { A.hide(); try { f(); } catch (e) { console.error('admin:', e.stack || e); } };
  const TABS = {
    chapters: ['Chapters', () => G.ADMIN_CHECKPOINTS.map((c, i) => ({ t: c.name, img: c.map, go: go(() => A.chapter(i)) }))],
    places: ['Places', () => { const got = new Set(), L = G.ADMIN_PLACES.map((p) => { got.add(p.map); return { t: p.name, img: p.map, go: go(() => A.place(p.map, p.at)) }; }); for (const id in G.MAPS) if (!got.has(id)) L.push({ t: (G.MAPS[id].name || nice(id)), s: nice(id), img: id, go: go(() => A.place(id)) }); return L; }],
    bosses: ['Bosses', () => G.RUSH.map((r, i) => ({ t: r.name, s: r.as ? 'You play as ' + nice(r.as) : '', img: r.map, go: go(() => A.boss(i)) }))],
    games: ['Minigames', () => A.GAMES.map((g) => ({ t: g[0], s: g[1], img: g[2], go: go(() => A.game(g)) }))],
    scenes: ['Big scenes', () => A.SCENES.map((g) => ({ t: g[0], s: g[1], img: g[2] || 'ditchFinal', go: go(() => A.scene(g)) }))],
    people: ['People', () => Object.keys(G.sprites).filter((id) => { try { return G.sprites[id].down && Lo.who(id); } catch (e) { return false; } }).map((id) => ({ t: nice(id), pic: G.sprites[id].down[0], go: go(() => A.bring(id)) }))],
    cheats: ['Cheats', () => A.CHEATS().map(([t, on, f]) => ({ t, s: on == null ? '' : on ? 'On' : 'Off', on, go: () => { f(); fill(); } }))],
    view: ['Camera and sky', () => [{ h: 'Camera' }, { t: 'Fly around', s: 'Go anywhere, look at anything ( F )', go: go(() => { need(); setTimeout(() => A.flyOn(), 60); }) }, ...(Vw.firstOn ? [{ t: 'Through Nate\'s eyes', s: Vw.first ? 'On' : 'Off ( V )', on: Vw.first, go: () => { Vw.firstOn(!Vw.first); fill(); } }] : []),
      { h: 'Time of day (outdoors)' }, ...Object.keys(LIGHTS).map((k) => ({ t: LIGHTS[k], on: A.light === k, go: () => { A.light = k; E.shadowDirty(); fill(); } })), { h: 'Weather (outdoors)' }, ...Object.keys(SKIES).map((k) => ({ t: SKIES[k], on: A.sky === k, go: () => { A.sky = k; fill(); } })), { h: 'Speed' }, ...[[0.25, 'Slow motion'], [0.5, 'Half speed'], [1, 'Normal'], [2, 'Double speed']].map(([v, t]) => ({ t, on: A.speed === v, go: () => { A.speed = v; fill(); } }))]],
  };
  A.TABS = TABS;
  const fill = () => {
    nav.textContent = ''; for (const k in TABS) { const b = el('button', k === A.tab && !A.q ? 'on' : '', TABS[k][0]); b.onclick = () => { A.tab = k; A.q = find.value = ''; fill(); main.scrollTop = 0; }; nav.appendChild(b); } main.textContent = ''; const q = A.q.toLowerCase();
    for (const k of q ? Object.keys(TABS) : [A.tab]) { let L = TABS[k][1](); if (q) { L = L.filter((c) => c.t && (c.t + ' ' + (c.s || '')).toLowerCase().includes(q)); if (!L.length) continue; main.appendChild(el('h2', '', TABS[k][0])); }
      for (const c of L) { if (c.h) { main.appendChild(el('h2', '', c.h)); continue; } const b = el('button', 'c' + (c.on ? ' on' : '')); if (c.img) { const i = el('img'); i.loading = 'lazy'; i.alt = ''; i.onerror = () => i.remove(); i.src = thumb(c.img); b.appendChild(i); } if (c.pic) { const s = E.Flat.smooth(c.pic) || c.pic, v = E.canvas(s.width, s.height); v.getContext('2d').drawImage(s, 0, 0); b.appendChild(v); } b.appendChild(el('b', '', c.t)); if (c.s) b.appendChild(el('i', '', c.s)); b.onclick = c.go; main.appendChild(b); } }
    if (!main.firstChild) main.appendChild(el('h2', '', 'Nothing by that name.'));
  };
  find.oninput = () => { A.q = find.value.trim(); fill(); }; shut.onclick = () => A.hide(); btn.onclick = () => { btn.blur(); A.open ? A.hide() : A.show(); }; root.addEventListener('mousedown', (e) => { if (e.target === root) A.hide(); });
  for (const n of ['mousedown', 'mouseup', 'wheel', 'pointerdown', 'contextmenu']) { root.addEventListener(n, (e) => e.stopPropagation()); btn.addEventListener(n, (e) => e.stopPropagation()); }
  A.show = (tab) => { A.flyOff(); if (tab) A.tab = tab; A.open = true; if (document.exitPointerLock) document.exitPointerLock(); for (const k of ['up', 'down', 'left', 'right', 'a', 'b', 'start']) G.input.eat(k); fill(); root.style.display = 'flex'; }; A.hide = () => { A.open = false; root.style.display = 'none'; if (document.activeElement) document.activeElement.blur(); };
  G.adminPick.enter = () => A.show('chapters');
  // keys: these come before the game's own
  addEventListener('keydown', (e) => {
    const box2 = e.target && /^(TEXTAREA|INPUT)$/.test(e.target.tagName) && e.target !== find; if (box2) return;
    if (e.code === 'Backquote' || e.code === 'F2') { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) A.open ? A.hide() : A.show(); return; }
    if (A.open) { if (e.code === 'Escape') { A.hide(); e.preventDefault(); } e.stopImmediatePropagation(); return; }
    if (A.fly && !G.paused) { K[e.code] = true; e.stopImmediatePropagation(); if (!/^Key[RI]$|^F\d/.test(e.code)) e.preventDefault(); if (e.repeat) return; if (e.code === 'KeyF' || e.code === 'Escape' || e.code === 'KeyX') A.flyOff(); else if (e.code === 'Space' && !A.fly.photo) A.freeze = !A.freeze; else if (e.code === 'Enter') A.snapshot(); return; }
    if (e.code === 'KeyF' && !e.repeat && !e.metaKey && !e.ctrlKey && Vw.roam()) { A.freeze = true; A.flyOn({ photo: true }); }
  }, true);
  addEventListener('keyup', (e) => { if (A.fly) K[e.code] = false; }, true); addEventListener('blur', () => { for (const k in K) K[k] = false; });
  const over1 = G.drawOverlays; G.drawOverlays = (c) => { if (A.fly && (G.scene !== P || G.fade > 0.9)) A.flyOff(); over1(c); btn.style.display = !A.fly && (G.scene === G.title || Vw.roam() && !document.pointerLockElement) ? '' : 'none'; };
}());
