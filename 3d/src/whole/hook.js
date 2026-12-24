'use strict';
// Loaded right after script.js: every line of dialogue remembers who's saying it, so the camera can look at them.
(function () {
  for (const n of ['say', 'ask', 'text']) { const f = G[n]; G[n] = (name, text, ...a) => { const d = f(name, text, ...a), up = d.start; d.who = name || null; d.via = n; d.opts = n === 'ask' ? a[0] : null; d.start = function () { up.call(this); this.top = false; }; return d; }; }
}());
