'use strict';
// Puts the pictures together: the 3-D world, then the game's own words and menus over it, then fades.
(function () {
  const P = G.play, Vw = E.View, Fl = E.Flat, UI = E.UI, glc = document.getElementById('gl'), uic = UI.cv, veil = document.getElementById('veil');
  const flat = () => { const x = Fl.ctx; x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, Fl.cv.width, Fl.cv.height); Fl.home(); };
  // scenes with their own 3-D picture (the title, the story) start here
  UI.stage = () => { flat(); Vw.tick(); Fl.full = false; UI.clear(); shown = true; glc.style.visibility = 'visible'; dim(0); };
  let was = false;
  P.draw = function (ctx) {
    if (ctx !== Fl.ctx) return; flat(); Vw.tick(); const c = G.script.cur && G.script.cur.cmd; Vw.talk = c && c.pages && c.pageLen ? { name: c.who, cmd: c } : null; was = Fl.full; Fl.full = false;
    if (!was) { try { Vw.world(); } catch (e) { if (Vw.err !== e.message) { Vw.err = e.message; console.error('3-D view:', e.stack); } } }
    glc.style.visibility = 'visible'; UI.clear(); if (!this.cinema) G.hud.draw(ctx);
    if (this.bubbles && this.bubbles.length && !G.script.busy && !this.menu) this.drawBubble(ctx, this.bubbles[0]); G.pipe.draw(ctx);
    const boss = this.world.ents.find((e) => e.boss && e.state !== 'defeated' && !e.noBar && !e.hidden); if (boss) G.hud.bossBar(ctx, boss); if (!this.menu) G.toasts.draw(ctx, !!boss); if (!this.menu && !boss && !this.overlay) G.menuLessonCard(ctx);
    G.areaBanner.draw(ctx); G.regionCard.draw(ctx); if (this.overlay) this.overlay.draw(ctx); G.script.draw(ctx); if (this.menu) this.menu.draw(ctx); shown = true; dim(Fl.full ? 1 : 0);
  };
  let shown = false, blank = 0, dimmed = -1; const dim = (v) => { if (v === dimmed) return; dimmed = v; glc.style.opacity = v ? 0.0 : 1; uic.style.opacity = v ? 0 : 1; };
  // fades and the circle wipe cover the whole window, not just the middle of it
  const over0 = G.drawOverlays;
  G.drawOverlays = (ctx) => {
    if (!shown) { dim(1); if (!blank) blank = 1; } else blank = 0; shown = false; const f = G.fade, i = G.iris; G.fade = G.iris = 0; over0(ctx); G.fade = f; G.iris = i;
    if (i > 0) { let u = 0.5, v = 0.5; if (G.scene === P && P.player && Vw.L) { const q = E.project(Vw.cam, [E.player[0], E.player[1] + 1, E.player[2]]); if (q) { u = q[0]; v = q[1]; } } const w = innerWidth, h = innerHeight, r = i >= 1 ? 0 : Math.hypot(w, h) * 0.62 * (1 - i) * (1 - i * 0.15); veil.style.opacity = 1; veil.style.background = r <= 0 ? '#000' : `radial-gradient(circle at ${u * w}px ${v * h}px, transparent ${r}px, #000 ${r + 2}px)`; }
    else if (f > 0) { veil.style.background = '#000'; veil.style.opacity = Math.min(1, f); } else veil.style.opacity = 0;
  };
  for (const k of ['title']) { const s = G[k], en = s.enter; s.enter = function (...a) { en.apply(this, a); this.opts = this.opts.filter((o) => o !== 'Get the App'); }; }
  if (G.title.opts) G.title.opts = G.title.opts.filter((o) => o !== 'Get the App');
  E.X.splat = E.X.splat || null; Vw.size(); Fl.fit(); UI.ready = true;
}());
