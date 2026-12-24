'use strict';
// The 3-D version keeps its saves apart from the 2-D game's (they share a web address), so
// playing one never touches the other. This runs before any of the 2-D game's own files.
(function () {
  const P = 'n1d-3d:';
  for (const n of ['getItem', 'setItem', 'removeItem']) { const f = Storage.prototype[n]; Storage.prototype[n] = function (k, ...a) { return f.call(this, P + k, ...a); }; }
}());
// The game makes thousands of tiny pictures. Browsers like to give each its own piece of graphics memory,
// and run out; these live in ordinary memory instead (all but the two that are on the screen).
(function () {
  const get = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, o) { return get.call(this, t, t === '2d' && this.id !== 'screen' && this.id !== 'ui' ? Object.assign({ willReadFrequently: true }, o) : o); };
}());
