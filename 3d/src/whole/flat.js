'use strict';
// The original game's flat screens (menus, minigames, the title), drawn sharp: real lettering in
// place of the pixel font, and its little pictures smoothed out as they're blown up.
(function () {
  const cv = document.getElementById('screen'), ctx = cv.getContext('2d'), F = G.font, X = E.Flat = { cv, ctx, k: 4, full: false };
  const FACE = '"SF Pro Rounded", ui-rounded, "Arial Rounded MT Bold", "Nunito", "Trebuchet MS", system-ui, sans-serif';

  // ---- pictures: each one doubled twice, rounding off the stairsteps
  const twice = (w, h, s) => { const o = new Uint32Array(w * h * 4), at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : s[y * w + x]); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = s[y * w + x], a = at(x, y - 1), b = at(x + 1, y), c = at(x - 1, y), d = at(x, y + 1), i = (y * 2 * w + x) * 2; o[i] = c === a && c !== d && a !== b ? a : p; o[i + 1] = a === b && a !== c && b !== d ? b : p; o[i + w * 2] = d === c && d !== b && c !== a ? c : p; o[i + w * 2 + 1] = b === d && b !== a && d !== c ? d : p; } return o; };
  X.big = (img, n = 2) => { let w = img.width, h = img.height; const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(img, 0, 0); let s = new Uint32Array(q.getImageData(0, 0, w, h).data.buffer.slice(0)); for (let i = 0; i < n; i++) { s = twice(w, h, s); w *= 2; h *= 2; } c.width = w; c.height = h; q.putImageData(new ImageData(new Uint8ClampedArray(s.buffer), w, h), 0, 0); return c; };
  // the pictures that never change once they're made (anything else is drawn as it is)
  X.names = new Map(); const seen = new Set(), walk = (o, p, d) => { if (!o || d > 5 || typeof o !== 'object' || seen.has(o)) return; if (o instanceof HTMLCanvasElement) { if (!X.names.has(o)) X.names.set(o, p); return; } if (o instanceof HTMLImageElement) return; seen.add(o); for (const k in o) { let v; try { v = o[k]; } catch (e) { continue; } walk(v, p ? p + '.' + k : k, d + 1); } };
  X.learn = () => { seen.clear(); walk(G.spr, '', 0); walk(G.sprites, '@', 0); }; const bigs = new Map();
  X.smooth = (img) => { if (!X.names.has(img)) return null; let b = bigs.get(img); if (!b) { if (bigs.size > 900) bigs.clear(); b = X.big(img); bigs.set(img, b); } return b; };
  const D0 = CanvasRenderingContext2D.prototype.drawImage;
  ctx.drawImage = function (img, ...a) {
    if (img.width >= G.W && img.height >= G.H) X.full = true; const b = img.width * img.height < 60000 ? X.smooth(img) : null; if (!b) { D0.call(ctx, img, ...a); return; }
    ctx.imageSmoothingEnabled = true; if (a.length === 2) D0.call(ctx, b, a[0], a[1], img.width, img.height); else if (a.length === 4) D0.call(ctx, b, ...a); else D0.call(ctx, b, a[0] * 4, a[1] * 4, a[2] * 4, a[3] * 4, a[4], a[5], a[6], a[7]); ctx.imageSmoothingEnabled = false;
  };
  // something painted over the whole screen means a minigame or a full page is up
  const R0 = CanvasRenderingContext2D.prototype.fillRect; ctx.fillRect = function (x, y, w, h) { const wide = x <= 0 && x + w >= G.W, tall = y <= 0 && y + h >= G.H; if (wide && tall && ctx.globalAlpha > 0.9 && !/rgba/.test(ctx.fillStyle)) X.full = true; if (wide && !X.nested()) { x = -X.mx; w = G.W + X.mx * 2; if (y <= 0) { h += y + X.my; y = -X.my; } if (y + h >= G.H) h = G.H + X.my - y; } R0.call(ctx, x, y, w, h); };
  X.nested = () => { const m = ctx.getTransform(); return Math.abs(m.a - X.k) > 0.01 || Math.abs(m.e - X.ox) > 1; };

  // ---- lettering, word by word, each one just as wide as it was in pixels
  const wide = new Map(), measure = (w) => { let m = wide.get(w); if (m == null) { ctx.save(); ctx.font = `800 9px ${FACE}`; m = ctx.measureText(w).width; ctx.restore(); if (wide.size > 6000) wide.clear(); wide.set(w, m); } return m; };
  const word = (s, x, y, col, k = 1, line) => { const W = F.width(s) + 0.6, m = measure(s) || 1; ctx.save(); ctx.translate(x, y + 7 * k); ctx.scale(k * Math.min(1.12, W / m), k); ctx.font = `800 9px ${FACE}`; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; if (line) { ctx.lineJoin = 'round'; ctx.lineWidth = line / k * 1.6; ctx.strokeStyle = typeof line === 'number' ? '#1c1424' : line; ctx.strokeText(s, 0, 0); } ctx.fillStyle = col; ctx.fillText(s, 0, 0); ctx.restore(); };
  const draw0 = F.draw, big0 = F.drawBig, C = F.COLORS;
  F.draw = (c, str, x, y, color = C.w, opt = {}) => {
    if (c !== ctx) return draw0(c, str, x, y, color, opt); str = String(str); let col = color, left = opt.max == null ? 1e9 : opt.max, cx = x;
    for (const part of str.split(/(\{[^}]*\})/)) { if (/^\{.*\}$/.test(part)) { const q = part.slice(1, -1); col = q === '/' ? color : C[q] || q; continue; } for (const w of part.split(/( +)/)) { if (!w || left <= 0) continue; const s = w.slice(0, left); left -= w.length; if (s[0] !== ' ') { if (opt.shadow) word(s, cx + 0.6, y + 0.7, opt.shadow); word(s, cx, y, col); } cx += F.width('|' + w + '|') - F.width('|') * 2 - 1; } }
    return cx - x;
  };
  F.drawBig = (c, str, x, y, scale, fill, outline) => { if (c !== ctx) return big0(c, str, x, y, scale, fill, outline); let col = fill; if (typeof fill === 'function') { col = ctx.createLinearGradient(0, -7, 0, 1); for (let i = 0; i < 7; i++) col.addColorStop(i / 7, fill(i)); } let cx = x; for (const w of String(str).split(/( +)/)) { if (!w) continue; if (w[0] !== ' ') { const W = F.bigWidth(w, 1) + 0.6, m = measure(w) || 1; ctx.save(); ctx.translate(cx, y + 7 * scale); ctx.scale(scale * Math.min(1.15, W / m), scale); ctx.font = `900 9px ${FACE}`; ctx.lineJoin = 'round'; ctx.lineWidth = 2.2 / Math.sqrt(scale); ctx.strokeStyle = outline || '#1c1424'; ctx.strokeText(w, 0, 0); ctx.fillStyle = col; ctx.fillText(w, 0, 0); ctx.restore(); } cx += F.bigWidth('|' + w + '|', scale) - F.bigWidth('||', scale); } return cx - x; };

  // ---- how big it all is
  // (the original's 3-by-2 picture sits in the middle; the canvas itself covers the whole window)
  X.fit = () => { const d = Math.min(devicePixelRatio || 1, 2), w = innerWidth, h = innerHeight, s = Math.min(w / G.W, h / G.H); X.k = s * d; cv.width = Math.round(w * d); cv.height = Math.round(h * d); X.mx = (w / s - G.W) / 2; X.my = (h / s - G.H) / 2; X.ox = X.mx * X.k; X.oy = X.my * X.k; X.home(); X.rect = { left: X.mx * s, top: X.my * s, width: G.W * s, height: G.H * s, right: (X.mx + G.W) * s, bottom: (X.my + G.H) * s, x: X.mx * s, y: X.my * s }; cv.style.cssText = 'position:fixed;z-index:3;left:0;top:0;width:100%;height:100%;pointer-events:none'; };
  X.home = () => { ctx.setTransform(X.k, 0, 0, X.k, X.ox, X.oy); ctx.imageSmoothingEnabled = false; }; cv.getBoundingClientRect = () => X.rect;
  addEventListener('resize', X.fit); X.fit(); X.learn();
}());
