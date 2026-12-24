'use strict';
// remember what a blown-up picture was made from (big bosses are drawn from twice-size copies)
{ const f = G.art.scale2, from = G.art.from = new WeakMap(); G.art.scale2 = (im) => { const o = f(im); from.set(o, im); return o; }; }
// Loaded right after script.js: every line of dialogue remembers who's saying it, so the camera can look at them.
(function () {
  for (const n of ['say', 'ask', 'text']) { const f = G[n]; G[n] = (name, text, ...a) => { const d = f(name, text, ...a), up = d.start; d.who = name || null; d.via = n; d.opts = n === 'ask' ? a[0] : null; d.start = function () { up.call(this); this.top = false; }; const pic = d.draw; d.draw = function (ctx) { const V = window.E && E.View; if (!V || !E.UI.say || ctx !== E.Flat.ctx || E.Flat.full) return pic.call(this, ctx); let face = this._face; if (face === undefined || this.openT < 5) { face = null; pic.call(this, { set fillStyle(v) {}, fillRect() {}, drawImage(im) { if (im.width >= 14) face = im; }, set globalAlpha(v) {}, save() {}, restore() {} }); this._face = face; } E.UI.say(this, face); }; return d; }; }
}());
