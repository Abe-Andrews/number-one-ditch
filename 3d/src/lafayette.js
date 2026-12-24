'use strict';
// The start of the game: Nate's lab, a very loud group chat, and a campus full of walking sacred
// numbers. (All the words are from the 2-D game.)
(function () {
  const { M, V, W, Ch, UI, Au, G } = E, C = E.La, X = C.X, Z = C.Z, LB = C.lab, SC = C.sci, GE = C.geo, TAU = Math.PI * 2, PI = Math.PI, N = 'Nate', P0 = Ch.P, NT = 'Dr. Nataro', PS = 'Prof. Sunderlin', PC = 'Prof. Carley', JB = 'Jack Braun', CS = 'Campus Safety';
  const { S, A, p, foes, script, cam, me, at, fwd, rnd, pick, hex, sin, cos, hyp, sfx, fx, burst, poof, spark, dust, show, Actor, Foe, drop, more, bubble, cut, free, wait, until, fade, say, ask, text, banner, walk, face, bang, itemUp, travel } = G;
  const T = C.T = {}; let F = S.f; const f = () => S.f;
  Object.assign(G.LINES, { six: [] });
  Au.tune('field', { bpm: 132, mel: 'E4:2 G4:2 C5:4 B4:2 G4:2 E4:4 | F4:2 A4:2 D5:4 C5:2 A4:2 F4:4 | E4:2 G4:2 C5:2 D5:2 E5:4 D5:2 C5:2 | B4:2 G4:2 A4:2 B4:2 C5:8 | A4:2 C5:2 A4:4 G4:2 E4:2 C4:4 | F4:2 G4:2 A4:4 G4:4 R:4 | E4:2 F4:2 G4:2 E4:2 D4:4 C4:2 D4:2 | E4:4 D4:4 C4:8', bas: 'C3:4 G3:4 C3:4 G3:4 | F2:4 C3:4 F2:4 C3:4 | C3:4 G3:4 E3:4 G3:4 | G2:4 D3:4 G2:4 B2:4 | A2:4 E3:4 A2:4 E3:4 | F2:4 C3:4 F2:4 C3:4 | C3:4 G2:4 F2:4 G2:4 | C3:4 G2:4 C3:8', ch: [[55, 60, 64], [57, 60, 65], [55, 60, 64], [55, 59, 62], [57, 60, 64], [57, 60, 65], [55, 60, 64], [55, 60, 64]] });

  const tell = T.tell = function* (ls) { for (const [n, t] of ls) yield say(n, t); };
  const look = (...ls) => () => tell(ls.map((t) => (Array.isArray(t) ? t : [null, t])));
  const spot = T.spot = (x, z, r, go, label = 'Look', o) => W.spots.push(Object.assign({ x, z, r, label, go: () => { S.partner = null; script.run(go()); } }, o));
  const who = T.who = (n, go, o) => W.spots.push(Object.assign({ a: A[n], r: 2.2, label: 'Talk', go: () => { S.partner = A[n]; face(A[n], p); face(me(), A[n]); script.run(go()); } }, o));
  const place = T.place = (a, area, x, z, yaw, y) => { a.area = area; a.x = x; a.z = z; if (y != null) a.y = y; else if (area === W.cur) a.y = W.ground(x, z, 1.2); a.yaw = a.home = yaw; a.mv = null; a.spd = 0; a.look = null; };
  const pop = T.pop = (a, t, c = '#f8f8f0', s = 44, d = 1.2) => UI.pop(t, [a.x, (a.y || 0) + (a.tall || 1.6) * (a.s || 1), a.z], c, s, d);
  const mk = T.mk = (k, n, area, x, z, yaw, pose) => { const a = A[k] = new Actor(n, x, z, yaw, pose); a.area = area; a.home = yaw; a.greet = function () { return hyp(this.x - p.x, this.z - p.z) < 3.4; }; return a; };
  const buzz = T.buzz = function* () { sfx('buzz'); G.shake = 0.12; yield wait(0.55); };
  const chat = T.chat = function* (ls) { for (const [n, t] of ls) yield n === N || n === '-' ? say(n === '-' ? null : n, t) : text(n === '.' ? null : n, t); };
  const teeth = T.teeth = (n) => { more(n); sfx('tooth'); UI.pop('+' + G.sayable(n), at(2.2), '#fff6d8', 50); burst(at(1.8), 12, ['#ffffff', '#e8e4da', '#ffe9a0'], { v: 2.6, up: 3 }); };
  const heartUp = T.heartUp = function* (line) { S.maxHp += 2; S.hp = S.maxHp; S.hpBump = 1; yield itemUp('heart', line, 2.4); };

  // with his hat, or without it
  const dress = T.dress = (hat) => { const o = A.Nate, n = new Actor(hat ? 'nate' : 'nateBare', o ? o.x : 0, o ? o.z : 0, o ? o.yaw : 0); if (o) n.y = o.y; n.area = null; n.hold('hammer').hold('bidet').hold('phone'); A.Nate = n; };

  // ================================================================ Nate's lab
  let lid = 0;
  function lab() {
    const ex = LB.X(6.5), ez = LB.Z(8), H = LB.chest;
    spot(LB.X(1.75), LB.z0 + 0.6, 1.5, look('A corn stalk named Feldspar, growing in a pot. Somehow, it\'s thriving.'));
    spot(LB.X(3.6), LB.z0 + 0.6, 1.9, look('Nate\'s homemade fireworks, drying on the bench.', [N, 'Not stable enough to carry yet. Science takes time. And a fire extinguisher.']));
    spot(LB.X(6.6), LB.z0 + 0.2, 1.45, look('A periodic table. Nate has memorized it. Twice.', [N, 'Hydrogen ion concentration... I think about pH often.']));
    spot(...LB.desk, 1.7, phone, 'Phone'); spot(LB.X(10), LB.z0 + 0.35, 1.4, look('Books: "Rocks for Jocks." "Fireworks for Beginners." "How to Never Say Numbers." That last one is highlighted.'));
    spot(LB.X(11.4), LB.z0 + 1.9, 1.6, look('Nate\'s bed. It smells faintly of sulfur.')); spot(...LB.rocks, 1.5, look('Nate\'s rock collection. A fine specimen of gneiss.', [N, 'Very gneiss.']));
    spot(...H, 1.6, hammer, 'Open', { off: () => F.hammer }); spot(ex, ez - 0.2, 1.6, leaveLab, 'Go out');
  }
  function* begin() {
    F = S.f; G.enter('lab'); const bx = LB.X(4.45), bz = LB.z0 + 1.22; G.put(bx, bz, PI); me().act = P0.work; me().rig.look = 0; free(); cut([LB.X(1.9), 2.35, LB.Z(7.1)], [LB.X(5.2), 0.9, LB.z0 + 1], 1.05, { cut: true, k: 0.75 }); if (Au.play) Au.play(music('lab'));
    yield fade(0, 1.2); yield wait(0.3); cut([bx + 1.9, 1.75, bz + 1.25], [bx - 0.15, 1.15, bz - 0.2], 0.85, { k: 1.5, dof: 0.4 }); yield wait(1.7); S.keepShot = true;
    yield say(N, 'Two more drops of base... and...'); yield say(N, 'Perfectly neutral. A pH of exactly 7. Beautiful.'); yield wait(0.35); yield* buzz(); yield* buzz(); me().act = null; yield bang(me()); face(me(), { x: LB.desk[0], z: LB.desk[1] }); cut([LB.desk[0] - 1.7, 1.9, LB.desk[1] + 2.2], [LB.desk[0], 0.9, LB.desk[1]], 0.75, { k: 2.4, dof: 0.5 }); F.buzz = true; yield* buzz();
    yield say(null, 'Bzzt! Bzzt! Nate\'s phone is going crazy over on the {y}desk{/}.'); S.keepShot = false; F.phoneBuzz = true; free(); p.camYaw = PI;
  }
  function* phone() {
    if (F.readChat) { yield say(null, 'The family group chat. 147 unread messages. Most of them are Nani sending inspirational messages.'); return; }
    F.buzz = false; sfx('select'); const q = LB.desk; p.x = q[0] - 1.1; p.z = q[1] + 1.2; p.yaw = 0.15; S.keepShot = true; G.phoneShot(); yield wait(0.4);
    yield* chat([['Lily', 'NATE'], ['Lily', 'nate nate nate nate nate'], ['Lily', 'FATHER EGGMAS IS GONE. his shelf is EMPTY'], ['Abe', 'it wasnt me this time'], ['Hannah', 'it was literally always you'], ['Lily', 'he left a note. it says "THE NUMBER ONE DITCH SHALL BE MINE. HO HO HO."']]);
    me().rig.look = 3; yield say(N, 'Not the Number One Ditch!! It\'s the best ditch in the WORLD!'); me().rig.look = 0;
    yield* chat([['Doron', 'Nobody touches that ditch. I\'m mobilizing.'], ['Dad', 'What is this group chat. Do you all speak EEENGLISH?'], ['Lily', 'dad no'], ['Abe', 'hannah and i are right here in chesapeake. we got eyes on the ditch'], ['Hannah', 'from the couch'], ['Abe', 'nate get down here. not fighting a plush humpty dumpty without you'], ['Abe', 'oh quick question. how many legs does an insect have?']]);
    const c = yield ask(N, 'How many legs does an insect have...', ['Six!', 'Eight.', 'No idea.']);
    if (c === 0) { yield* G.slip(); yield* chat([['Abe', 'GOT HIM'], ['Lily', 'LMAOOOOO'], ['Hannah', 'every single time'], [N, 'What? That\'s the RIGHT answer!'], ['Abe', 'u forgot the rule'], [N, '...Oh no. THE rule.'], ['Abe', 'the number. u cant say it. not ever'], [N, 'That\'s unfair. That was a SCIENCE question.']]); }
    else yield* chat([...(c === 1 ? [['Lily', 'nate thats spiders'], ['Abe', 'close call tho']] : [['Abe', 'hm. suspicious']]), ['Abe', 'just remember the rule'], [N, '...Which rule?'], ['Abe', 'u know which number u cant say'], [N, 'Oh. THAT rule. I\'m not going to say it, Abe.']]);
    yield text('Lily', 'GO. SAVE. THE. DITCH.'); F.readChat = true; G.phoneDown(); S.keepShot = false; yield say(N, 'If I\'m going out there, I need my {y}rock hammer{/}. It\'s in the {y}chest{/}.'); free(); p.camYaw = 1.2;
  }
  function* hammer() {
    const [x, z] = LB.chest; p.x = x - 0.1; p.z = z - 1.15; p.yaw = 0; cut([x - 2.1, 1.9, z - 2.2], [x, 0.7, z - 0.3], 0.8, { k: 4, dof: 0.5 }); yield wait(0.35); sfx('chest'); F.hammer = true; for (let t = 0; t < 1; t += 0.05) { lid = E.smooth(0, 1, t); yield wait(0.02); } burst([x, 0.7, z], 18, ['#ffe9a0', '#ffd84a', '#ffffff'], { v: 1.4, up: 3.4, p: { add: true, g: 3 } });
    yield itemUp('hammerUp', 'You got the {y}Rock Hammer{/}! A geologist\'s best friend.', 0.95); S.has.hammer = true; for (const h of me().rig.held) if (h.name === 'hammer') h.hide = false; free();
    yield* tell([[null, 'Press {y}Z{/} to swing it. Great for rocks, tall grass... and anything shaped like the sacred number.'], [N, 'Hammer: check. Hat: ...wait. Where\'s my {y}hat{/}?!'], [N, 'I never go anywhere without my hat. Maybe it blew away on the quad...']]);
  }
  function* leaveLab() {
    if (!F.readChat) { yield say(N, 'My phone\'s blowing up. I should check it first.'); return; } if (!F.hammer) { yield say(N, 'Can\'t leave without my rock hammer. A geologist is nothing without his hammer.'); return; }
    yield* travel('campus', C.dormDoor[0], C.dormDoor[1] + 1.5, 0); if (!F.out) { F.out = true; const [x, z] = C.dormDoor; S.fade[3] = 0; cut([0, 11, 15], [-1, 7, -16], 0.95, { cut: true, fn: (t) => [[sin(0.35 - t * 0.12) * 27, 11.5 - t * 0.3, 13 - t * 0.6], [-1, 7, -16]] }); yield banner('LAFAYETTE COLLEGE', 'Easton, Pennsylvania', 3.4); free(); G.snap = true; }
  }

  // ================================================================ the walking sacred numbers
  const SPOTS = [[23, 17], [31, 23], [36, 24.6], [30, 25.6], [6, 22], [10, 24], [15, 26], [33, 24], [12, 22], [27, 26], [4, 20]]; let sixT = 0;
  class Six extends Foe {
    constructor(x, z) { super('six', x, z, 2, 0.55); this.bits = ['#e83a44', '#ff8a80', '#ffffff']; this.mid = 0.8; this.w = rnd(0.5, 2); this.wa = rnd(0, TAU); this.ph = rnd(0, 9); this.born = 0; }
    die() { super.die(); S.sixes = (S.sixes || 0) + 1; const n = S.sixes; if (!F.hat && n <= 10) { UI.pop(n === 10 ? '10/10! Go see Gus!' : G.sayable(n) + '/10', [this.x, this.y + 2.2, this.z], '#ffd84a', 50, 1.7); if (n === 10) sfx('fanfare'); } }
    tick(dt) {
      this.base(dt); this.born += dt; this.w -= dt; const { d } = this, hx = this.hx - this.x, hz = this.hz - this.z, hd = hyp(hx, hz); let v = 0;
      if (script.busy) v = 0; else if (this.cool > 0 && this.st === 'bonk') { v = -1.6; if (this.cool < 0.05) this.st = 'idle'; } else if (d < 7.5 && hd < 13 && !S.boss && Math.abs(this.y - p.y) < 2) { if (this.st !== 'mad') { this.st = 'mad'; sfx('blip'); UI.pop('!', [this.x, this.y + 2.3, this.z], '#ff5a4a', 56, 0.7); } this.turn(Math.atan2(this.dx, this.dz), dt, 5); v = 2.7; if (d < 0.95 && p.y < this.y + 1) { S.hurt(1, this.x, this.z); this.st = 'bonk'; this.cool = 0.7; } } else { if (this.st === 'mad') this.st = 'idle'; if (this.w < 0) { this.w = rnd(1.2, 2.8); this.go = Math.random() < 0.7; this.wa = hd > 4.5 ? Math.atan2(hx, hz) : rnd(0, TAU); } if (this.go) { this.turn(this.wa, dt, 3); v = 1.1; } }
      this.vx = sin(this.yaw) * v; this.vz = cos(this.yaw) * v; this.move(dt); this.ph += dt * (v ? 4 + Math.abs(v) * 3.4 : 2.4); const q = this.ph, a = Math.min(1, Math.abs(v) * 0.5), mad = this.st === 'mad' ? 1 : 0; this.hop = Math.abs(sin(q)) * 0.09 * a; this.rig.pose({ 0: [mad * 0.14, 0, sin(q) * 0.13 * a + sin(this.t * 2.2) * 0.03], 1: [sin(q * 2 + 1) * 0.07 * a, 0, sin(this.t * 2.6) * 0.06], 2: [sin(q) * 0.85 * a, 0, 0], 3: [-sin(q) * 0.85 * a, 0, 0], 4: [mad * -1.3 + sin(q) * 0.5 * a, 0, 0.15 + mad * 0.3], 5: [mad * -1.3 - sin(q) * 0.5 * a, 0, -0.15 - mad * 0.3] }, Math.min(1, dt * 14));
    }
    draw(dt) { this.st2 = -(1 - E.smooth(0, 0.4, this.born)); super.draw(dt); }
  }
  C.Six = Six;
  // the glacial erratic: it takes more than a rock hammer
  class Erratic extends Foe {
    constructor(x, z) { super('six', x, z, 99, 2.3); this.jig = 0; this.y = W.terrain(x, z); }
    hit(n, x, z) { if (script.busy || this.gone) return; this.jig = 1; sfx('bump'); sfx('hit'); const k = V.norm([x - this.x, 0, z - this.z]); spark([this.x + k[0] * 2.1, p.y + 0.8, this.z + k[2] * 2.1]); burst([this.x + k[0] * 2.1, p.y + 0.8, this.z + k[2] * 2.1], 6, ['#c4a09a', '#e0b8ae', '#6a6466'], { v: 2, up: 2.5 }); G.shake = 0.3; F.bHits = (F.bHits || 0) + 1; if (F.dadBeaten) { script.run(T.smash()); return; } if (!F.boulderHit) { F.boulderHit = true; script.run((function* () { yield wait(0.35); yield say(N, 'Ow. OW. My hands are vibrating.'); yield* boulder(); }())); } }
    tick(dt) { this.jig *= 1 - Math.min(1, dt * 7); } draw() { if (this.gone) return; show('erratic', M.trs(this.x + rnd(-1, 1) * this.jig * 0.04, this.y - 0.15 + (this.up || 0), this.z, 0.5 + (this.spin || 0), this.tip || 0)); }
  }

  // ================================================================ the campus
  let rock = null, rockCol = null, cChest = 0;
  function campus() {
    foes.length = 0; if (!F.boulderGone) { rock = C.rock = new Erratic(0, 27); rockCol = C.rockCol = W.post(0, 27, 2.35, 4); rockCol.tmp = true; rockCol.see = true; } cChest = 0; for (const i of [1, 4, 5, 7, 8]) foes.push && new Six(X(SPOTS[i][0]), Z(SPOTS[i][1]));
    spot(...C.dormDoor, 1.7, () => travel('lab', LB.X(6.5), LB.Z(7.1), PI), 'Go in'); spot(...C.pardeeDoor, 2, function* () { yield say(null, 'Locked. From inside, someone bellows: {y}"DO YOU SPEAK EEENGLISH?!"{/}'); yield say(N, '...Dad?'); }, 'Open'); spot(...C.sciDoor, 2, () => travel('science', SC.X(7.5), SC.Z(9.2), PI), 'Go in'); spot(...C.vwDoor, 2.1, () => travel('geology', GE.X(11), GE.Z(12.1), PI), 'Go in');
    const s = C.signs, sg = (k, ...l) => spot(s[k][0], s[k][1], 1.7, look(...l), 'Read'); sg('sgWest', 'WEST: College Hill. Shops, groceries, and {y}Tom\'s Pizza{/}.'); sg('sgDorm', 'NATE\'S DORM. Home of "The Lab." (Not an official lab.)'); sg('sgNorth', 'NORTH: the Williams Center for the Arts.', 'Music, theater, the art gallery. And downstairs: {y}STUDIO B{/}, a recording studio.'); sg('sgPardee', 'PARDEE HALL. Department of {y}EEENGLISH{/}. Do you speak it?'); sg('sgEast', 'EAST: Easton Fairgrounds. Tonight: {y}MICRO MAYHEM WRESTLING{/}!'); sg('sgScience', 'SCIENCE CENTER. Reopened (mostly) after "an incident involving homemade fireworks."', 'Today: {y}CHEMISTRY FINAL{/} with Dr. Nataro.'); sg('sgVan', 'VAN WICKLE HALL', 'Geology & Environmental Geosciences. The college library from 1900 to 1963. Exhibits open weekdays.'); sg('sgSouth', 'SOUTH: Chesapeake, VA. 251 miles.', '{y}NUMBER ONE DITCH{/}  ***** "The best ditch in the world." (4,031 reviews)');
    const g = { gneiss: ['Banded gneiss from the Reading Prong. Over a billion years old: the oldest rock in the garden.', 'Older than the dinosaurs. Older than the sacred number.'], limestone: ['Jacksonburg limestone, from the Ordovician. Gray, a little fizzy if you put acid on it.', 'Nate has put acid on it.'], conglomerate: ['Shawangunk conglomerate. Silurian. Quartz pebbles cemented together, hard as nails.', 'The cliffs at the Gunks are made of this. Rock climbers love it. So does Nate.'], sandstone: ['Catskill red sandstone. Devonian, the youngest rock in the garden. It\'s red because of the iron in it.', 'Iron oxide. Rust, basically. A rusty rock.'] };
    for (const k in g) spot(...C.rocks[k], 1.75, function* () { if (!F.garden) { F.garden = true; yield say(null, 'Van Wickle\'s rock garden: big specimens from all over Eastern Pennsylvania, lined up oldest to youngest.'); } yield* look(...g[k])(); });
    spot(...C.ledge, 3, function* () { if (F.split) { yield say(D, 'It had it coming.'); return; } yield say(N, 'A thick dolomite ledge with wavy layers all through it. Fossils, maybe. Way too thick to hammer.'); yield say(N, 'I need somebody really strong. Somebody who suplexes rocks for breakfast.'); if (T.split) yield* T.split(); }); spot(0, 27, 3.7, boulder, 'Look', { off: () => F.boulderGone });
    spot(X(36.4), Z(26.3), 1.7, function* () { const x = X(36.4), z = Z(26.3); F.chest = true; sfx('chest'); for (let t = 0; t < 1; t += 0.06) { cChest = E.smooth(0, 1, t); yield wait(0.02); } burst([x, 1, z], 18, ['#ffe9a0', '#ffd84a', '#ffffff'], { v: 1.4, up: 3.4, p: { add: true, g: 3 } }); more(20); sfx('tooth'); yield itemUp('tooth', 'You found a stash of {y}20 shark teeth{/}!', 3); }, 'Open', { off: () => F.chest });
    { const c = W.box(X(36.4) - 0.6, Z(26.3) - 0.4, X(36.4) + 0.6, Z(26.3) + 0.4, 1, -1, { see: true }); c.tmp = true; }
    who('Ben', ticket('Ben', ben)); who(PS, prof); who(JB, ticket(JB, jack)); who('Bismarck', ticket('Bismarck', function* () { yield say('Bismarck', 'Did you see Pardee Hall? It\'s the Department of {y}EEENGLISH{/} now.'); yield say('Bismarck', 'Some guy in a cream blazer keeps asking everyone if they speak it.'); })); who('Vendor', vendor, { r: 3 }); who('Gus', ticket('Gus', gus)); who(CS, () => safety(false));
  }
  // Doron's spare tickets: people get offered one first, once Nate has some to give (see the fair)
  const ticket = (n, go) => function* () { if (T.offer) { const g = T.offer(n); if (g) { yield* g; return; } } yield* go(); };

  function* ben() {
    const B = 'Ben'; if (F.phDone) { yield say(B, 'Rain is acidic. Life is acidic. Go save your ditch, man.'); return; }
    yield say(B, 'Nate! Perfect timing. Quick chem question for you.'); let c; do { c = yield ask(B, 'What is the pH of rainwater?', ['7', 'Why do you ask?']); if (S.auto) c = 0; if (c === 1) yield say(B, 'No reason. Totally no reason. Nobody paid me to ask you this.'); } while (c === 1);
    yield say(B, 'Okay, sure. But what if it was... {y}slightly acidic{/}?'); c = yield ask(N, 'Slightly acidic would be...', ['6', '5.6', 'Nice try.']);
    if (c === 0) { yield say(N, '6.'); yield* G.slip(); yield* tell([[N, '...!!!'], [N, 'THAT\'S UNFAIR! I think about pH often!'], [B, 'Abe said you\'d say exactly that. He paid me ten shark teeth.'], [B, 'Here, you can have them. I feel kind of bad.']]); }
    else if (c === 1) { yield say(N, '5.6. Clean rain absorbs CO2 and makes carbonic acid. Obvi-'); yield* G.slip(); yield* tell([[N, '...!!!'], [N, 'The RIGHT answer has it in it?! That\'s a TRAP!'], [B, 'Abe said you\'d get it right AND still say it. He paid me ten shark teeth.'], [B, 'Here, you can have them. That one was just mean.']]); }
    else yield* tell([[B, 'Abe said you\'d fall for it...'], [N, 'Tell Abe I am NOT gullible.'], [B, 'He said you\'d say that too. Here, take these. Don\'t tell him.']]);
    F.phDone = true; teeth(10); yield say(null, 'Got {y}10 shark teeth{/}!');
  }
  function* prof() { if (F.prof) { yield say(PS, 'Remember: every rock tells a story. Most of them are about pressure.'); return; } F.prof = true; yield* tell([[PS, 'Nate! I hear a plush egg is after the Number One Ditch.'], [PS, 'Tragic. Coastal plain ditches are fascinating. Flat. Wet. Extremely ditchy.'], [PS, 'My advice: when in doubt, hit it with your rock hammer.'], [PS, 'Rocks, mostly. But those walking {r}sacred numbers{/} on the lawn seem to qualify.']]); }
  const JT = [[[JB, 'Nate. My guy. Heading out?']], [[JB, 'My cousin in Virginia goes shark tooth hunting every weekend. She says there\'s a guy on the beach named {c}Tyler{/} who screams about mosasaurs.'], [JB, 'Anyway.']], [[JB, 'No reason. I just like to know these things.']], [[N, 'Jack, I\'m walking to class.'], [JB, 'Totally. Totally.']], [[JB, 'If you could text me ten minutes before you come up, that would be huge.'], [N, 'It\'s my room too.'], [JB, 'Totally.']]];
  function* jack() { const n = F.jack || 0; F.jack = n + 1; yield* tell(JT[n % JT.length]); const c = yield ask(JB, 'What time will you be back?', ['Late', 'Soon', 'I live here, Jack']); if (c === 0) yield say(JB, 'Late. Perfect. Take your time.'); else if (c === 1) { yield say(JB, '...How soon is soon?'); yield say(JB, 'Could it be less soon?'); } else yield say(JB, 'Totally. So what time?'); }
  function* vendor() {
    const Vn = 'Vendor'; if (!F.vendor) { F.vendor = true; yield* tell([[Vn, 'Ice cream! Get your fresh dulce de leche!'], [N, 'One {y}Doosh De Luche{/}, please.'], [Vn, '...It\'s dulce de leche.'], [N, 'That\'s what I said. Doosh De Luche.'], [Vn, 'I... fine. Doosh De Luche.']]); }
    const c = yield ask(Vn, 'One Doosh De Luche: {y}10 shark teeth{/}. Heals 4 hearts.', ['Buy one', 'No thanks']); if (c !== 0) { yield say(Vn, 'Come back when you\'re craving Doosh.'); return; } if (S.doosh >= 3) { yield say(Vn, 'Your pockets are already full of Doosh. That\'s a lot of Doosh.'); return; } if (S.teeth < 10) { yield say(Vn, 'That\'s not enough teeth. Try whacking some tall grass.'); return; }
    G.pay(10); S.doosh = (S.doosh || 0) + 1; if (!S.x) S.x = 'doosh'; yield itemUp('doosh', 'You got a {y}Doosh De Luche{/}! Press {y}X{/} to eat it and heal 4 hearts.', 2);
  }
  function* gus() {
    const n = Math.min(10, S.sixes || 0), g = A.Gus; if (F.hat) { yield say('Gus', 'Lawn\'s looking great. My petunias thank you.'); return; }
    if (!F.capQuest) {
      yield say('Gus', 'Afternoon. Found this blowing around the quad this morning.'); g.act = P0.hatOut; g.rig.held[0].hide = false; yield say(null, 'Gus holds up a brown corduroy {y}hat{/}.'); me().rig.look = 3; yield say(N, 'MY HAT! That\'s mine!'); me().rig.look = 0; yield say('Gus', 'Is it now. Very distinguished. Tell you what...'); g.act = null; g.rig.held[0].hide = true;
      yield* tell([['Gus', 'Those walking... uh... {r}sixes{/} have been tearing up my lawn all morning.'], [N, 'The {r}sacred numbers{/}. I\'m not allowed to say it.'], ['Gus', '...Sure. Bonk {y}10{/} of your sacred numbers and the hat\'s all yours.']]); F.capQuest = true;
      if (n > 0) yield say('Gus', 'I saw you already got ' + G.sayable(n) + '. Those count. ' + G.sayable(10 - n) + ' to go.'); else yield say('Gus', 'They\'re on the lawns south of the main path. Go get \'em.'); if (n < 10) return;
    }
    if (n < 10) { yield say('Gus', 'That\'s ' + G.sayable(n) + ' so far. I need 10. Keep bonking.'); return; }
    yield say('Gus', 'Ten sacred numbers! My lawn is saved. A deal\'s a deal. Here\'s your brown hat.'); g.act = P0.hatOut; g.rig.held[0].hide = false; yield* tell([[N, 'Green.'], ['Gus', '...What?'], [N, 'It\'s a GREEN hat, Gus.'], ['Gus', 'Son, that hat is brown. I have been looking at it all morning.'], [N, 'It\'s green. It has always been green.'], ['Gus', '...Just take your hat.']]);
    g.act = null; g.rig.held[0].hide = true; F.hat = true; yield itemUp('hatUp', 'You got your {y}Hat{/} back! Corduroy. Distinguished. Green, according to Nate.', 1.35); dress(true); poof(at(1.7)); sfx('poof'); S.partner = g; yield say(N, 'Ahh. Now I can think clearly.'); yield* heartUp('With his lucky hat back, Nate feels braver. You got a {r}Heart Container{/}! Max hearts +1.');
  }
  P0.hatOut = () => ({ 1: [0.04, 0, 0], 6: [-1.15, 0.15, -0.1], 7: [-0.35, 0, 0] });
  function* boulder() {
    if (F.dadBeaten) { yield* T.smash(); return; }
    if (F.boulderSeen) { yield say(null, 'A massive glacial erratic. It\'s not going anywhere without some serious muscle.'); return; } F.boulderSeen = true; S.keepShot = true; cut([-6.4, 2, 19.2], [-0.4, 1.7, 26.4], 0.95, { k: 2, dof: 0.3 }); face(me(), rock);
    yield* tell([[N, 'Whoa. Is that... a {y}glacial erratic{/}?!'], [N, 'A giant boulder dragged here by a glacier over ten thousand years ago. Granite, with pink feldspar. Gorgeous.'], [N, '...It\'s also completely blocking the road to Chesapeake.'], [N, 'My rock hammer won\'t even scratch this thing. I need someone {y}really{/} strong.']]); S.keepShot = false; if (!F.doronChat) yield* doronChat();
  }
  function* doronChat() {
    F.doronChat = true; free(); yield wait(0.4); yield* buzz(); yield bang(me()); yield say(null, 'Bzzt! Bzzt! The family group chat again.'); S.keepShot = true; G.phoneShot();
    yield* chat([['Doron', 'MICRO MAYHEM WRESTLING. TONIGHT. easton fairgrounds'], ['Doron', 'i have 6 tickets. who\'s coming'], ['.', 'Seen by Lily, Abe, Hannah, Dad and Nani.'], ['Nani', 'Doron, you are a bright light in this world. Keep shining! Love, Nani'], ['Doron', 'nani are you coming'], ['.', 'Seen by Nani.']]); yield wait(0.5);
    yield say(N, '...Doron is basically a human forklift. If anyone can move this boulder, it\'s him.'); yield say(N, 'The fairgrounds are {y}east{/} of campus. Looks like I\'m going to Micro Mayhem.'); S.keepShot = false; G.phoneDown(); free();
  }
  const back = function* (dx, dz) { yield walk(me(), p.x + dx, p.z + dz, 3.4); p.yaw = Math.atan2(dx, dz); p.camYaw = p.yaw; };
  function* safety(up) { if (F.chemPassed) { yield say(CS, 'Chemistry final. Science Center. Pass it, and College Hill is all yours.'); return; } if (up) face(A[CS], p); yield say(CS, 'Whoa there. It\'s finals week. Nobody leaves campus until their exams are done.'); yield say(N, F.chemMet ? 'I still have Dr. Nataro\'s chem final...' : '...What exams?'); yield say(CS, 'Chemistry final. Science Center. Pass it, and College Hill is all yours.'); if (up) yield* back(2.4, 0); }
  function* arts() { yield say(N, 'The Williams Center for the Arts. Music, theater, a whole recording studio...'); yield say(N, 'Nothing to bring up there yet, though. I\'ll come back when I\'ve got something to record.'); yield* back(0, 3); }
  function* notEast() { yield say(N, !F.doronChat ? 'The fairgrounds? No time for that. Chesapeake is {y}south{/}, not east.' : F.capQuest ? 'I\'m not showing up anywhere without my hat. {y}Gus{/} has it. Ten sacred numbers, then it\'s mine.' : 'I\'m not going anywhere without my {y}hat{/}. Someone on the quad must have seen it.'); yield* back(-2.6, 0); }
  function* sixIntro(s) {
    F.sixSeen = true; S.keepShot = true; const d = V.norm([s.x - p.x, 0, s.z - p.z]), e = V.add([s.x, s.y + 1.35, s.z], V.add(V.mul(d, -3.4), [d[2] * 1.2, 0.3, -d[0] * 1.2])); face(me(), s); s.yaw = Math.atan2(p.x - s.x, p.z - s.z) + 0.25; cut(e, [s.x, s.y + 0.85, s.z], 0.8, { k: 3, dof: 0.6 }); yield wait(0.9);
    yield say(N, 'Wait... are those...'); yield say(N, 'Walking {r}sacred numbers{/}?! Father Eggmas must have sent them!'); S.keepShot = false; yield say(N, 'I won\'t say their name. I\'ll just hit them with a hammer.'); free();
  }

  // ================================================================ the chem final
  const CHEM = [
    { q: 'How many carbon atoms are in a benzene ring?', opts: ['5', '6', 'Five plus one', '12'], answer: 2, note: 'Benzene is a ring of six carbons.' }, { q: 'What is the atomic number of carbon?', opts: ['6', '12', 'Half a dozen', '14'], answer: 2, note: 'Carbon has six protons.' }, { q: 'Quartz crystals grow as prisms with how many sides?', opts: ['4', 'One more than five', '6', '8'], answer: 1, note: 'Quartz is hexagonal. Six sides.' },
    { q: 'If [H+] is 10 to the -6 molar, what is the pH?', opts: ['6', '8', 'Slightly acidic: 5+1', '-6'], answer: 2, note: 'The pH is six. You of all people should know that.' }, { hard: true, trap: 1, q: 'How many unpaired electrons does a gadolinium(III) ion have?', opts: ['6', 'Half a dozen', '7', '14'], answer: 2, note: 'Gadolinium(III) is 4f7. Seven unpaired electrons.' },
  ];
  function science() {
    who(NT, chem, { r: 2.6 }); who('Brooks', ticket('Brooks', function* () { yield say('Brooks', 'I heard nobody has EVER gotten the last question on this final right.'); })); spot(...SC.tray, 2.1, acid); spot(...SC.shower, 1.6, function* () { yield say(null, 'The emergency shower and eyewash station. A big green sign: PULL ONLY IN AN EMERGENCY.'); yield say(NT, 'Do NOT touch that unless something is on fire. Or in your eyes. Or both.'); }); spot(SC.X(7.5), SC.Z(9.8), 1.6, () => travel('campus', C.sciDoor[0], C.sciDoor[1] + 1.2, 0), 'Go out');
  }
  function* chem() {
    if (F.chemPerfect) { yield say(NT, 'My star student! Go blow something up. Responsibly.'); return; } if (!F.chemMet) { F.chemMet = true; yield* tell([[NT, 'Nate! You\'re late for the chemistry final.'], [N, 'Final? I have a ditch to save!'], [NT, 'Five questions. Answer carefully.'], [N, 'How hard can it be?']]); } else yield say(NT, 'Back for a retake? Same five questions.');
    if ((yield ask(NT, 'Ready to take the final?', ['Ready.', 'Not yet.'])) !== 0) { yield say(NT, 'Come back when you\'re ready. Study your hexagons.'); return; } let score = 0, slips = 0;
    for (let i = 0; i < CHEM.length; i++) {
      const Q = CHEM[i]; if (Q.hard) yield say(NT, 'And now... the final question. Nobody has ever gotten this one right.'); let a = yield ask(NT, 'Question ' + (i + 1) + ': ' + Q.q, Q.opts); if (S.auto && S.ace) a = Q.answer;
      if (a === Q.opts.indexOf('6')) { slips++; yield say(N, '6.'); yield* G.slip(); if (Q.hard) yield say(NT, 'Incorrect. AND you said the number. ' + Q.note); else { score++; yield say(NT, '...Correct. Why are you crying?'); } }
      else if (a === Q.answer) { score++; sfx('select'); if (Q.hard) { A[NT].rig.look = 3; yield say(NT, '...Correct?! Nobody has EVER gotten that right!'); A[NT].rig.look = 0; } else yield say(NT, ['Correct!', 'Correct. Interesting phrasing.', 'Correct... I suppose.'][i % 3]); }
      else { sfx('no'); yield say(NT, 'Incorrect. ' + Q.note); if (Q.hard && a === Q.trap) { yield say(N, '...I just assumed it was the same as the others.'); yield say(NT, 'Never assume. That\'s the first rule of chemistry.'); } }
    }
    yield say(NT, 'Final score: ' + G.sayable(score) + ' out of 5.'); if (score < 3) { yield say(NT, 'You need 3 to pass. Retake it whenever you\'re ready.'); return; } if (!F.chemPassed) { F.chemPassed = true; teeth(30); yield say(NT, 'You passed! Here, {y}30 shark teeth{/}. Don\'t ask why I have them.'); }
    if (score === 5 && !slips) { F.chemPerfect = true; yield say(NT, 'A perfect score, and you never said the number once. That deserves extra credit.'); yield* heartUp('Extra credit! You got a {r}Heart Container{/}! Max hearts +1.'); } else yield say(NT, score === 5 ? 'A perfect score! But you said the sacred number. Retake it without saying it for {y}extra credit{/}.' : 'Get a perfect score without saying the sacred number for {y}extra credit{/}.');
  }
  function* acid() {
    if (F.acid) { yield say(null, 'The tray of gray rocks. Nate already found the dolomite. Rock C. Obviously.'); return; } yield* look('A tray of three gray rocks, labeled A, B and C, and a dropper bottle of dilute acid. A sticky note: "WHICH ONE IS DOLOMITE? - Dr. M."', 'Nate drips a little acid on each one.')(); sfx('hiss'); const [x, z] = SC.tray; burst([x - 0.55, 1.15, z + 0.05], 14, ['#ffffff', '#e8f4ff'], { v: 0.6, up: 1.6, p: { g: 1.5, s: 0.07 } });
    yield say(null, '{y}A{/} fizzes like crazy. {y}B{/} does nothing at all. {y}C{/} does nothing... until Nate scratches some into powder. Then the powder fizzes, a little.'); const c = yield ask(N, 'Which one is dolomite?', ['A: fizzes a lot', 'B: no fizz at all', 'C: fizzes as powder']);
    if (c !== 2) { yield say(N, c === 0 ? '...No. Fizzing like that is calcite. That\'s limestone.' : '...No. Nothing at all? That\'s quartzite. Acid doesn\'t touch quartz.'); yield say(N, 'Think, Nate. You think about this stuff OFTEN.'); return; } F.acid = true; yield say(N, 'C. Dolomite barely reacts to cold acid, until you powder it. Calcite fizzes right away. Quartz never does.'); yield say(NT, 'Correct! Keep it. You\'re the first student all week who didn\'t try to lick them.'); teeth(10);
  }

  // ================================================================ Van Wickle Hall
  const CL = ['The Southern Alps are some of the fastest-rising mountains on Earth. We\'ll see them up close.', 'Rotorua smells like rotten eggs. That\'s the sulfur. You\'re going to love it, Nate.', 'The Alpine Fault runs right up the South Island. You can stand on it. Please don\'t jump on it.', 'Glaciers that reach almost down to the rainforest. Pack layers. Lots of layers.', 'Go save your ditch first. I can\'t take you to New Zealand if you\'re worried about a Number Two Ditch.'];
  let shakeT = 0;
  function geology() {
    who(PC, function* () { if (!F.carley) { F.carley = 1; yield* tell([[PC, 'Nate! Have you started packing for New Zealand yet?'], [N, 'I\'ve been packing since the day I signed up.'], [PC, 'Good. We\'ll be right on top of a plate boundary the whole trip: the Pacific and Australian plates, grinding right past each other.'], [PC, 'Volcanoes, glaciers, geysers, the Alpine Fault... It\'s going to be the best field trip of your life.'], [N, 'I\'m bringing my rock hammer.'], [PC, '...We\'ll talk about what you\'re allowed to bring home.']]); return; } yield say(PC, CL[F.carley++ % CL.length]); });
    const g = GE, cs = { quartz: ['Quartz, amethyst and a big chunk of smoky quartz, laid out on blue felt with tiny labels.', [N, 'I could stare at these for hours. I have.']], garnet: ['Garnets: deep red, almost purple, each one a perfect little twelve-sided crystal.', [N, 'Rhombic dodecahedron. My favorite crystal shape to say out loud.']], fluor: ['The fluorescent case, under a black light: willemite glowing green, calcite glowing red.', 'From Franklin, New Jersey: the fluorescent mineral capital of the world.'], fossil: ['Fossils: a trilobite, a fern frond, an ammonite. Half a billion years old, give or take.', [N, 'Give or take a few million. Geologists round generously.']], pyrite: ['Pyrite cubes so perfect they look machined. Fool\'s gold.', [N, 'I am no fool. I have a whole jar of it at home.']] }; for (const k in cs) spot(...g.cases[k], 1.7, look(...cs[k]));
    spot(...g.wall, 2.3, look('The cross-section rock wall: slices of rock from eleven spots around Eastern Pennsylvania, stacked oldest to youngest. 1.2 billion years, about twenty feet long.', 'Every slice sits the way it did in the ground.', [N, 'Gneiss on the bottom. Then limestone, then the Shawangunk, then the Catskill red beds on top. I could recite it in my sleep.'])); for (const q of g.glass) spot(q[0], q[1], 1.2, look('Stained glass from when Van Wickle was the college library, back in 1900.', 'Now it lights up rocks instead of books.'));
    spot(...g.meteor, 1.5, look('A meteorite under a glass dome. An actual rock from outer space.', [N, 'I am not allowed to touch it. I think about touching it every day.'])); spot(...g.sign, 1.6, look('GEOLOGY & ENVIRONMENTAL GEOSCIENCES', '"Every rock has a story." Exhibits open weekdays. Please do not lick the minerals.'), 'Read'); spot(...g.crusher, 2, crusher); spot(...g.saw, 1.8, look('A diamond-blade rock saw in a tray of water. It cuts the paper-thin slices for microscope slides.', [N, 'It makes a noise I find very soothing.'])); spot(...g.buckets, 1.5, look('Buckets of field samples labeled in Sharpie: GUNKS, CATSKILL, JACKSONBURG, and "DO NOT CRUSH (YET)".'));
    spot(...g.board, 1.6, look('A chalkboard covered in crystal systems: cubic, tetragonal, hexagonal... and a tiny doodle of a rock with a face.')); spot(...g.scopes[0], 1.8, look('Petrographic microscopes. Put a thin slice of rock under polarized light and it glows like stained glass.')); spot(...g.scopes[1], 1.8, look('More microscopes. Somebody left a thin section of granite on the stage. It looks like a kaleidoscope.')); spot(...g.cong, 1.5, look('A plain gray rock at the back of the classroom: a conglomerate made of pieces of an even older conglomerate.', 'A rock full of other rocks\' stories. The professors call it one of the most prized things in the building.', [N, 'It doesn\'t look like much. That\'s what makes it great.'])); spot(g.X(11), g.Z(12.7), 1.7, () => travel('campus', C.vwDoor[0], C.vwDoor[1] + 1.6, 0), 'Go out');
  }
  function* crusher() {
    if (!F.crusher) { F.crusher = true; yield* look('The jaw crusher: two steel jaws that chew rocks into gravel. Taped to the front is a permission slip.', '{d}"Nate is authorized to operate the rock crusher. Please supervise him anyway. - Prof. Sunderlin"{/}', [N, 'I have a permission slip. For the rock crusher. This is the best day of my life.'])(); }
    const [x, z] = GE.crusher; if (F.crushed) { yield say(null, 'Buckets of field samples labeled in Sharpie: GUNKS, CATSKILL, JACKSONBURG, and "DO NOT CRUSH (YET)".'); return; } const c = yield ask(N, 'What goes in the crusher?', ['A field sample', 'Not right now']); if (c) return; F.crushed = true; yield say(null, 'Nate grabs a field sample from the bucket, puts on his safety glasses, and drops it in the hopper.'); S.keepShot = true; cut([x + 2, 2.1, z + 2.3], [x, 1, z], 0.8, { k: 4, dof: 0.4 });
    for (let i = 0; i < 16; i++) { shakeT = 1; G.shake = 0.18; if (i % 3 === 0) sfx('bump'); if (i % 4 === 0) sfx('cut'); burst([x, 1.35, z], 4, ['#c8bcac', '#9a9088', '#e0d8cc'], { v: 1.1, up: 2.4, p: { s: 0.09 } }); yield wait(0.12); } S.keepShot = false;
    const FI = [[4, 'Just gravel. Very fine, very gray gravel.', 0], [3, 'Hidden inside: a pocket of clear quartz crystals!', 5], [2, 'Garnets! A little cluster of deep red crystals.', 10], [2, 'A fossil: a tiny brachiopod shell, about 400 million years old.', 10], [1, 'Pyrite! A perfect gold cube, right in the middle of the rock.', 15], [1, 'A GEODE. Hollow, sparkling, purple inside. Nate needs a minute.', 25]]; let r = Math.random() * 13, q = FI[0]; for (const k of FI) { r -= k[0]; if (r < 0) { q = k; break; } } yield say(null, q[1]); if (q[2]) { teeth(q[2]); yield say(null, 'A geology major trades Nate {y}' + G.sayable(q[2]) + ' shark teeth{/} for it on the spot.'); } else yield say(N, 'Still worth it.');
  }

  // ================================================================ every frame
  const music = (id) => (id === 'campus' ? 'field' : id === 'fair' ? 'fair' : id === 'arena' || id === 'ring' ? 'arena' : 'house');
  function zones() {
    S.partner = null; if (T.zones && T.zones()) return; if (W.cur !== 'campus') return;
    if (p.x < -40) { script.run(F.chemPassed ? T.hill() : safety(true)); return; } if (p.z < -31) { script.run(arts()); return; } if (p.x > 40.2) { script.run(F.doronChat && F.hat ? travel('fair', ...C.fairIn) : notEast()); return; }
    if (!F.sixSeen) for (const e of foes) if (e instanceof Six && !e.dead && e.d && hyp(e.x - p.x, e.z - p.z) < 10.5) { script.run(sixIntro(e)); return; }
  }
  T.hill = function* () { yield banner('COLLEGE HILL', 'Not in the 3-D version yet', 2); yield* back(2.4, 0); };
  function tick(dt) {
    shakeT *= 1 - Math.min(1, dt * 6); if (T.tick) T.tick(dt); if (W.cur === 'lab' && F.buzz && !script.busy) { F.bz = (F.bz || 0) - dt; if (F.bz < 0) { F.bz = 2.6; sfx('buzz'); } }
    if (W.cur !== 'campus' || script.busy) return; sixT -= dt; if (sixT < 0) { sixT = 3; const live = foes.filter((e) => e instanceof Six && !e.dead).length; if (live < (F.dadBeaten ? 3 : 5)) { const q = pick(SPOTS.filter(([x, z]) => hyp(X(x) - p.x, Z(z) - p.z) > 13 && !foes.some((e) => hyp(e.x - X(x), e.z - Z(z)) < 3))); if (q) { const e = new Six(X(q[0]), Z(q[1])); poof([e.x, e.y + 0.6, e.z]); } } }
  }
  function draw(dt) {
    const c = W.cur; if (T.draw) T.draw(dt);
    if (c === 'lab') { const [x, z] = LB.chest, d = LB.desk, b = F.buzz && Math.sin(G.clock * 2.4) > 0.2; show('chestBox', M.trs(x, 0, z)); show('chestLid', M.trs(x, 0.43, z - 0.34, 0, -lid * 1.75)); if (!(S.phone && S.phone.on)) show('phoneItem', M.trs(d[0] - 0.22 + (b ? rnd(-0.012, 0.012) : 0), 0.805, d[1] + 0.12, 0.2 + (b ? rnd(-0.06, 0.06) : 0)), b ? { emis: [0.25, 0.25, 0.4] } : undefined); if (F.buzz && Math.random() < 0.08) fx({ x: d[0] - 0.22, y: 1.05, z: d[1] + 0.12, s: 0.1, s1: 0.6, life: 0.4, k: 4, c: [0.6, 0.8, 1], add: true, a0: 0.5 }); }
    if (c === 'campus') { const x = X(36.4), z = Z(26.3), y = W.terrain(x, z); show('chestBox', M.trs(x, y, z, PI)); show('chestLid', M.trs(x, y + 0.43, z + 0.34, PI, -cChest * 1.75)); show('doosh', M.trs(C.cart[0] - 0.7, W.terrain(...C.cart) + 1.42, C.cart[1] + 0.15, G.clock * 0.6, 0, 0, 1.1)); }
  }
  function ambient(dt) { if (W.cur !== 'campus') return; if (Math.random() < dt * 0.3) sfx('bird'); if (Math.random() < dt * 4) { const t = pick(C.trees.filter((q) => q[2] > 1)); fx({ x: t[0] + rnd(-2.5, 2.5), y: rnd(4, 6.5), z: t[1] + rnd(-2.5, 2.5), vx: rnd(0.2, 0.8), vy: -0.7, vz: rnd(-0.4, 0.4), g: 0.15, s: 0.13, life: rnd(4, 6), k: 3, c: hex(pick(['#e8a030', '#d86030', '#e8c840'])), spin: rnd(-3, 3) }); } if (Math.random() < dt * 0.8) fx({ x: C.POND[0] + rnd(-5, 5), y: C.POND[4] + 0.02, z: C.POND[1] + rnd(-3, 3), s: 0.1, s1: 0.8, life: 1.2, k: 4, c: [0.9, 1, 1], a0: 0.4 }); }
  function goal() {
    if (T.goal) { const g = T.goal(); if (g !== undefined) return g; } const c = W.cur; if (c === 'lab') return !F.readChat ? LB.desk : !F.hammer ? LB.chest : [LB.X(6.5), LB.Z(8)]; if (c === 'science') return F.chemPassed ? [SC.X(7.5), SC.Z(10)] : [A[NT].x, A[NT].z]; if (c === 'geology') return null; if (c !== 'campus') return null;
    if (!F.hat) { if (F.capQuest && (S.sixes || 0) < 10) { let b = null, d = 99; for (const e of foes) if (e instanceof Six && !e.dead) { const q = hyp(e.x - p.x, e.z - p.z); if (q < d) { d = q; b = e; } } return b && [b.x, b.z]; } return [A.Gus.x, A.Gus.z]; } if (!F.doronChat) return [0, 26]; return [40, Z(13)];
  }

  E.level('lafayette', {
    tag: 'LAFAYETTE', area: 'campus', zones, tick, ambient, draw, goal, begin, music,
    start() {
      F = S.f; lid = 0; cChest = 0; sixT = 0; S.teeth = 0; S.sixes = 0; S.slips = 0; S.doosh = 0; S.maxHp = 6; S.hp = 6; S.x = ''; S.has = { box: false, hammer: false }; S.strikes = 0; dress(false); p.x = X(6.5); p.z = -11; p.y = 0.3; p.yaw = p.camYaw = 0;
      mk('Ben', 'ben', 'campus', X(9.6), Z(10.6), 0.5); mk(PS, 'prof', 'campus', X(30.4), Z(10.4), -0.4); mk(JB, 'jack', 'campus', X(3.2), Z(9.2), 1.2); mk('Bismarck', 'bismarck', 'campus', X(23.2), Z(9.8), 0.2); mk('Vendor', 'vendor', 'campus', X(24.3), Z(15.1), -PI / 2 - 0.4); const g = mk('Gus', 'gus', 'campus', X(6.6), Z(16.2), 0.9); g.hold('hatBrown'); g.rig.held[0].hide = true; mk(CS, 'officer', 'campus', X(1.3), Z(12.1), PI / 2);
      mk(NT, 'nataro', 'science', SC.X(7.5), SC.Z(3.4), 0); mk('Brooks', 'brooks', 'science', SC.X(13), SC.Z(7.6), -PI / 2); mk(PC, 'carley', 'geology', GE.X(14.5), GE.Z(11.2), -0.5); if (T.start) T.start();
    },
    setup(id) { const o = { campus, lab, science, geology }[id]; if (o) o(); else T.setup[id](); }, enter(id) { if (id === 'geology' && !F.vw) { F.vw = true; return tell([[N, 'Van Wickle Hall. The geology building. My favorite place on campus.'], [N, 'It used to be the college library. Now it\'s a library of ROCKS.']]); } return T.enter ? T.enter(id) : null; },
    respawn() { const q = { campus: [C.dormDoor[0], C.dormDoor[1] + 1, 0] }[W.cur]; if (q) G.put(...q); else if (T.respawn) T.respawn(); },
    title(t) { const a = -0.55 + t * 0.045; return [[sin(a) * 31 + 2, 14.5 + sin(t * 0.13) * 1.6, cos(a) * 31 - 4], [-1, 6.6, -12], 0.95, [-2, 0, -4]]; },
    dots: () => [...['Ben', PS, 'Bismarck', 'Vendor', 'Gus', JB].filter((k) => A[k].area === W.cur).map((k) => ({ x: A[k].x, z: A[k].z, c: UI.NAME[k] })), ...foes.filter((e) => e instanceof Six && !e.dead).map((e) => ({ x: e.x, z: e.z, c: '#ff4a40' })), ...(T.dots ? T.dots() : [])],
  });
}());
