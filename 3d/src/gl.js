'use strict';
// The 3-D engine: math, mesh building, textures, shaders and the render passes.
// Plain WebGL 2, no libraries, no build step (same as the 2-D game).

const E = window.E = {};

(function () {
  const cv = E.cv = document.getElementById('gl');
  const gl = E.gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) { document.getElementById('nogl').style.display = 'flex'; throw new Error('WebGL 2 is not available'); }
  const HDR = !!gl.getExtension('EXT_color_buffer_float') || !!gl.getExtension('EXT_color_buffer_half_float');
  const ANI = gl.getExtension('EXT_texture_filter_anisotropic');

  // ================================================================ math
  E.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  E.lerp = (a, b, t) => a + (b - a) * t;
  E.smooth = (a, b, x) => { const t = E.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  E.angDiff = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
  E.rng = (seed) => { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
  E.hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  E.noise = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), h = E.hash;
    return E.lerp(E.lerp(h(xi, yi), h(xi + 1, yi), u), E.lerp(h(xi, yi + 1), h(xi + 1, yi + 1), u), v);
  };
  // '#rrggbb' -> linear-light [r, g, b]
  const LIN = (c) => Math.pow(c, 2.2);
  E.hex = (h) => [1, 3, 5].map((i) => LIN(parseInt(h.slice(i, i + 2), 16) / 255));

  const V = E.V = {
    add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
    mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    len: (a) => Math.hypot(a[0], a[1], a[2]), norm: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
    lerp: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
  };
  const M = E.M = {
    id: () => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]),
    mul(a, b) {
      const o = new Float32Array(16);
      for (let c = 0; c < 16; c += 4) {
        const x = b[c], y = b[c + 1], z = b[c + 2], w = b[c + 3];
        o[c] = a[0] * x + a[4] * y + a[8] * z + a[12] * w; o[c + 1] = a[1] * x + a[5] * y + a[9] * z + a[13] * w;
        o[c + 2] = a[2] * x + a[6] * y + a[10] * z + a[14] * w; o[c + 3] = a[3] * x + a[7] * y + a[11] * z + a[15] * w;
      }
      return o;
    },
    tr: (x, y, z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]),
    sc: (x, y = x, z = x) => new Float32Array([x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]),
    rx: (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); },
    ry: (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); },
    rz: (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); },
    // translate, then turn (yaw, pitch, roll), then scale
    trs(x, y, z, ry = 0, rx = 0, rz = 0, s = 1) {
      let m = M.mul(M.tr(x, y, z), M.ry(ry));
      if (rx) m = M.mul(m, M.rx(rx));
      if (rz) m = M.mul(m, M.rz(rz));
      return s === 1 ? m : M.mul(m, typeof s === 'number' ? M.sc(s) : M.sc(s[0], s[1], s[2]));
    },
    pt: (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]],
    persp(fov, asp, n, f) { const t = 1 / Math.tan(fov / 2), o = new Float32Array(16); o[0] = t / asp; o[5] = t; o[10] = (f + n) / (n - f); o[11] = -1; o[14] = 2 * f * n / (n - f); return o; },
    ortho(r, n, f) { const o = M.id(); o[0] = 1 / r; o[5] = 1 / r; o[10] = -2 / (f - n); o[14] = -(f + n) / (f - n); return o; },
    look(e, t, up = [0, 1, 0]) {
      const z = V.norm(V.sub(e, t)), x = V.norm(V.cross(up, z)), y = V.cross(z, x);
      return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -V.dot(x, e), -V.dot(y, e), -V.dot(z, e), 1]);
    },
    inv(m) {
      const o = new Float32Array(16), a = m;
      const b00 = a[0] * a[5] - a[1] * a[4], b01 = a[0] * a[6] - a[2] * a[4], b02 = a[0] * a[7] - a[3] * a[4], b03 = a[1] * a[6] - a[2] * a[5], b04 = a[1] * a[7] - a[3] * a[5], b05 = a[2] * a[7] - a[3] * a[6];
      const b06 = a[8] * a[13] - a[9] * a[12], b07 = a[8] * a[14] - a[10] * a[12], b08 = a[8] * a[15] - a[11] * a[12], b09 = a[9] * a[14] - a[10] * a[13], b10 = a[9] * a[15] - a[11] * a[13], b11 = a[10] * a[15] - a[11] * a[14];
      const d = 1 / (b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06);
      o[0] = (a[5] * b11 - a[6] * b10 + a[7] * b09) * d; o[1] = (a[2] * b10 - a[1] * b11 - a[3] * b09) * d; o[2] = (a[13] * b05 - a[14] * b04 + a[15] * b03) * d; o[3] = (a[10] * b04 - a[9] * b05 - a[11] * b03) * d;
      o[4] = (a[6] * b08 - a[4] * b11 - a[7] * b07) * d; o[5] = (a[0] * b11 - a[2] * b08 + a[3] * b07) * d; o[6] = (a[14] * b02 - a[12] * b05 - a[15] * b01) * d; o[7] = (a[8] * b05 - a[10] * b02 + a[11] * b01) * d;
      o[8] = (a[4] * b10 - a[5] * b08 + a[7] * b06) * d; o[9] = (a[1] * b08 - a[0] * b10 - a[3] * b06) * d; o[10] = (a[12] * b04 - a[13] * b02 + a[15] * b00) * d; o[11] = (a[9] * b02 - a[8] * b04 - a[11] * b00) * d;
      o[12] = (a[5] * b07 - a[4] * b09 - a[6] * b06) * d; o[13] = (a[0] * b09 - a[1] * b07 + a[2] * b06) * d; o[14] = (a[13] * b01 - a[12] * b03 - a[14] * b00) * d; o[15] = (a[8] * b03 - a[9] * b01 + a[10] * b00) * d;
      return o;
    },
  };

  // ================================================================ textures
  E.canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h || w; return c; };
  E.texFrom = (src, o = {}) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, o.linear ? gl.RGBA8 : gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    const wr = o.clamp ? gl.CLAMP_TO_EDGE : gl.REPEAT;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wr); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wr);
    if (ANI) gl.texParameterf(gl.TEXTURE_2D, ANI.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    return t;
  };

  // ================================================================ mesh building
  // Shapes get added into buckets by material; finish() turns each bucket into one draw.
  class MB {
    constructor() { this.b = {}; this.m = M.id(); this.st = []; this.c = [1, 1, 1]; this.a = 0; this.mat = 'white'; this.bone = [0, 0, 1]; this.hook = null; }
    get k() { return this.b[this.mat] || (this.b[this.mat] = { p: [], n: [], u: [], c: [], w: [], i: [] }); }
    use(mat, c) { this.mat = mat; if (c) this.col(c); return this; }
    col(c) { this.c = typeof c === 'string' ? E.hex(c) : c; return this; }
    push(m) { this.st.push(this.m); if (m) this.m = M.mul(this.m, m); return this; }
    pop() { this.m = this.st.pop(); return this; }
    at(m, f) { this.push(m); f(); return this.pop(); }
    v(x, y, z, nx, ny, nz, u, v) {
      const k = this.k, m = this.m;
      const px = m[0] * x + m[4] * y + m[8] * z + m[12], py = m[1] * x + m[5] * y + m[9] * z + m[13], pz = m[2] * x + m[6] * y + m[10] * z + m[14];
      // normals go through the cofactor matrix, so stretched shapes still light properly
      const ax = m[5] * m[10] - m[6] * m[9], ay = m[6] * m[8] - m[4] * m[10], az = m[4] * m[9] - m[5] * m[8];
      const bx = m[2] * m[9] - m[1] * m[10], by = m[0] * m[10] - m[2] * m[8], bz = m[1] * m[8] - m[0] * m[9];
      const cx = m[1] * m[6] - m[2] * m[5], cy = m[2] * m[4] - m[0] * m[6], cz = m[0] * m[5] - m[1] * m[4];
      let ox = ax * nx + bx * ny + cx * nz, oy = ay * nx + by * ny + cy * nz, oz = az * nx + bz * ny + cz * nz;
      const l = Math.hypot(ox, oy, oz) || 1;
      k.p.push(px, py, pz); k.n.push(ox / l, oy / l, oz / l); k.u.push(u, v);
      let c = this.c; if (this.hook) c = this.hook(px, py, pz, c);
      k.c.push(c[0], c[1], c[2], this.a); k.w.push(this.bone[0], this.bone[1], this.bone[2]);
      return k.p.length / 3 - 1;
    }
    tri(a, b, c) { this.k.i.push(a, b, c); }
    // a flat four-corner face (counter-clockwise from outside); su, sv: texture repeats per unit
    quad(a, b, c, d, su = 1, sv = su, uv0 = [0, 0]) {
      const n = V.norm(V.cross(V.sub(b, a), V.sub(d, a))), wu = V.len(V.sub(b, a)) * su, wv = V.len(V.sub(d, a)) * sv, [u, v] = uv0;
      const i = this.v(...a, ...n, u, v); this.v(...b, ...n, u + wu, v); this.v(...c, ...n, u + wu, v + wv); this.v(...d, ...n, u, v + wv);
      this.tri(i, i + 1, i + 2); this.tri(i, i + 2, i + 3);
    }
    // a four-corner face showing one whole picture (or part of it)
    pic(a, b, c, d, r = [0, 0, 1, 1]) {
      const n = V.norm(V.cross(V.sub(b, a), V.sub(d, a)));
      const i = this.v(...a, ...n, r[0], r[1]); this.v(...b, ...n, r[2], r[1]); this.v(...c, ...n, r[2], r[3]); this.v(...d, ...n, r[0], r[3]);
      this.tri(i, i + 1, i + 2); this.tri(i, i + 2, i + 3);
    }
    poly(pts, su = 1) { // flat convex polygon facing whichever way its corners wind
      const n = V.norm(V.cross(V.sub(pts[1], pts[0]), V.sub(pts[2], pts[0]))), ax = Math.abs(n[0]) > 0.7;
      const i0 = pts.map((p) => this.v(...p, ...n, (ax ? p[2] : p[0]) * su, (Math.abs(n[1]) > 0.7 ? p[2] : p[1]) * su))[0];
      for (let i = 1; i < pts.length - 1; i++) this.tri(i0, i0 + i, i0 + i + 1);
    }
    // a box from corner to corner; the texture is laid on in world units (t repeats per unit)
    box(x0, y0, z0, x1, y1, z1, t = 1) {
      const f = (P, n, U) => { const i = P.map((p, j) => this.v(...p, ...n, U[j][0] * t, U[j][1] * t))[0]; this.tri(i, i + 1, i + 2); this.tri(i, i + 2, i + 3); };
      f([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [0, 0, 1], [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
      f([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], [0, 0, -1], [[-x1, y0], [-x0, y0], [-x0, y1], [-x1, y1]]);
      f([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], [1, 0, 0], [[-z1, y0], [-z0, y0], [-z0, y1], [-z1, y1]]);
      f([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], [-1, 0, 0], [[z0, y0], [z1, y0], [z1, y1], [z0, y1]]);
      f([[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], [0, 1, 0], [[x0, -z1], [x1, -z1], [x1, -z0], [x0, -z0]]);
      f([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], [0, -1, 0], [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]);
    }
    cbox(x, y, z, w, h, d, t = 1) { this.box(x - w / 2, y, z - d / 2, x + w / 2, y + h, z + d / 2, t); }
    // a plank between two points
    beam(a, b, w, h = w, t = 1) {
      const d = V.sub(b, a), l = V.len(d), yaw = Math.atan2(d[0], d[2]), pit = -Math.asin(E.clamp(d[1] / l, -1, 1));
      this.at(M.trs(a[0], a[1], a[2], yaw, pit), () => this.box(-w / 2, -h / 2, 0, w / 2, h / 2, l, t));
    }
    // a smooth tube along points [x, y, z, r] (or [x, y, z, rx, rz] for an oval); opt.bones: one per ring
    tube(pts, seg = 8, o = {}) {
      const rings = [], n = pts.length;
      const vlen = [0]; for (let i = 1; i < n; i++) vlen.push(vlen[i - 1] + V.len(V.sub(pts[i], pts[i - 1])));
      let side = null;
      for (let i = 0; i < n; i++) {
        const p = pts[i], dir = V.norm(V.sub(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)]));
        if (!side) side = V.norm(V.cross(Math.abs(dir[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0], dir)); // (vertical tubes: side = +-x)
        side = V.norm(V.sub(side, V.mul(dir, V.dot(side, dir))));
        const fw = V.cross(dir, side), rx = p[3], rz = p[4] == null ? rx : p[4];
        const pv = pts[Math.max(0, i - 1)], nx = pts[Math.min(n - 1, i + 1)], dl = V.len(V.sub(nx, pv)) || 1, sl = -(nx[3] - pv[3]) / dl;
        if (o.bones) this.bone = o.bones[i];
        if (o.cols) this.col(o.cols[i]);
        if (o.wind) this.a = o.wind[i];
        const r = [];
        for (let j = 0; j <= seg; j++) {
          const a = (j / seg) * Math.PI * 2 + (o.twist || 0), c = Math.cos(a), s = Math.sin(a);
          const q = V.add(p, V.add(V.mul(side, c * rx), V.mul(fw, s * rz)));
          let N = V.norm(V.add(V.mul(side, c / Math.max(rx, 1e-4)), V.mul(fw, s / Math.max(rz, 1e-4))));
          N = V.norm(V.add(N, V.mul(dir, sl)));
          r.push(this.v(q[0], q[1], q[2], N[0], N[1], N[2], (j / seg) * (o.tu || 1), vlen[i] * (o.tv || 1)));
        }
        rings.push(r);
      }
      for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) { const a = rings[i], b = rings[i + 1]; this.tri(a[j], a[j + 1], b[j + 1]); this.tri(a[j], b[j + 1], b[j]); }
      const cap = (i, s) => {
        const p = pts[i], d = V.mul(V.norm(V.sub(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)])), s);
        if (o.bones) this.bone = o.bones[i]; if (o.cols) this.col(o.cols[i]); if (o.wind) this.a = o.wind[i];
        const c = this.v(p[0], p[1], p[2], d[0], d[1], d[2], 0.5, 0.5), P = this.k.p, r = rings[i].map((q) => { // (the ring again, with flat normals)
          const k = this.k; k.p.push(P[q * 3], P[q * 3 + 1], P[q * 3 + 2]); k.n.push(...k.n.slice(c * 3, c * 3 + 3)); k.u.push(k.u[q * 2], 0.5); k.c.push(...k.c.slice(c * 4, c * 4 + 4)); k.w.push(...this.bone); return k.p.length / 3 - 1;
        });
        for (let j = 0; j < seg; j++) s < 0 ? this.tri(c, r[j + 1], r[j]) : this.tri(c, r[j], r[j + 1]);
      };
      if (o.cap0 !== false) cap(0, -1);
      if (o.cap1 !== false) cap(n - 1, 1);
    }
    cyl(x, y, z, r, h, seg = 10, r1 = r, o) { this.tube([[x, y, z, r], [x, y + h, z, r1]], seg, o); }
    // a ball; def(dir, r) can push its surface around
    ball(x, y, z, rx, ry = rx, rz = rx, su = 14, sv = 10, o = {}) {
      const g = [], R = [];
      for (let i = 0; i <= sv; i++) {
        const f = (o.v0 || 0) + ((o.v1 || 1) - (o.v0 || 0)) * (i / sv), th = f * Math.PI, r = []; R.push(r);
        for (let j = 0; j <= su; j++) {
          const ph = (j / su) * Math.PI * 2, d = [Math.sin(th) * Math.sin(ph), Math.cos(th), Math.sin(th) * Math.cos(ph)];
          let q = [d[0] * rx, d[1] * ry, d[2] * rz]; if (o.def) q = o.def(d, q);
          const n = V.norm([d[0] / rx, d[1] / ry, d[2] / rz]);
          if (o.bone) this.bone = o.bone(d); if (o.col) this.col(o.col(d));
          const uv = o.uv ? o.uv(d, q) : [(j / su) * (o.tu || 1), (1 - f) * (o.tv || 1)];
          r.push(this.v(x + q[0], y + q[1], z + q[2], n[0], n[1], n[2], uv[0], uv[1]));
        }
      }
      for (let i = 0; i < sv; i++) for (let j = 0; j < su; j++) { this.tri(R[i][j], R[i + 1][j], R[i + 1][j + 1]); this.tri(R[i][j], R[i + 1][j + 1], R[i][j + 1]); }
      if (o.def) this.smooth(R[0][0]);
      return g;
    }
    // re-work the normals from the shape itself, from vertex i0 on (corners in the same place share one)
    smooth(i0) {
      const k = this.k, sum = {}, key = (i) => Math.round(k.p[i * 3] * 2000) + ',' + Math.round(k.p[i * 3 + 1] * 2000) + ',' + Math.round(k.p[i * 3 + 2] * 2000);
      const at = (i) => [k.p[i * 3], k.p[i * 3 + 1], k.p[i * 3 + 2]];
      for (let t = 0; t < k.i.length; t += 3) {
        const [a, b, c] = [k.i[t], k.i[t + 1], k.i[t + 2]]; if (a < i0) continue;
        const n = V.cross(V.sub(at(b), at(a)), V.sub(at(c), at(a)));
        for (const q of [a, b, c]) { const s = sum[key(q)] || (sum[key(q)] = [0, 0, 0]); s[0] += n[0]; s[1] += n[1]; s[2] += n[2]; }
      }
      for (let i = i0; i < k.p.length / 3; i++) { const s = sum[key(i)]; if (!s) continue; const n = V.norm(s); k.n[i * 3] = n[0]; k.n[i * 3 + 1] = n[1]; k.n[i * 3 + 2] = n[2]; }
    }
    // copy another builder's shapes in, moved into place (for merging a whole wood into a few draws)
    add(o, m, tint = 1) {
      const keep = [this.mat, this.m, this.c, this.a];
      for (const mat in o.b) { const s = o.b[mat]; this.mat = mat; this.m = m; const i0 = this.count; for (let i = 0; i < s.p.length / 3; i++) { this.c = [s.c[i * 4] * tint, s.c[i * 4 + 1] * tint, s.c[i * 4 + 2] * tint]; this.a = s.c[i * 4 + 3]; this.v(s.p[i * 3], s.p[i * 3 + 1], s.p[i * 3 + 2], s.n[i * 3], s.n[i * 3 + 1], s.n[i * 3 + 2], s.u[i * 2], s.u[i * 2 + 1]); } const k = this.k; for (const q of s.i) k.i.push(q + i0); }
      [this.mat, this.m, this.c, this.a] = keep;
    }
    get count() { return this.k.p.length / 3; }
    finish(skin) { const o = []; for (const mat in this.b) if (this.b[mat].i.length) o.push(E.mesh(this.b[mat], mat, skin)); return o; }
  }
  E.MB = MB;

  E.mesh = (k, mat, skin, dyn) => {
    const n = k.p.length / 3, st = skin ? 36 : 28, buf = new ArrayBuffer(n * st), f = new Float32Array(buf), b = new Uint8Array(buf), s8 = new Int8Array(buf);
    let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < n; i++) {
      const F = i * st / 4, B = i * st;
      for (let j = 0; j < 3; j++) { const v = k.p[i * 3 + j]; f[F + j] = v; if (v < lo[j]) lo[j] = v; if (v > hi[j]) hi[j] = v; s8[B + 12 + j] = Math.round(k.n[i * 3 + j] * 127); }
      f[F + 4] = k.u[i * 2]; f[F + 5] = k.u[i * 2 + 1];
      // (colors are stored square-rooted: finer steps in the darks. The shader squares them back.)
      for (let j = 0; j < 3; j++) b[B + 24 + j] = Math.min(255, Math.sqrt(Math.max(0, k.c[i * 4 + j]) / 2) * 255); // (up to 2x bright)
      b[B + 27] = E.clamp(k.c[i * 4 + 3], 0, 1) * 255;
      if (skin) { b[B + 28] = k.w[i * 3]; b[B + 29] = k.w[i * 3 + 1]; b[B + 32] = k.w[i * 3 + 2] * 255; b[B + 33] = 255 - b[B + 32]; }
    }
    const vao = gl.createVertexArray(), vb = gl.createBuffer(), ib = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, buf, dyn ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);
    const at = (l, c, t, no, o) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, c, t, no, st, o); };
    at(0, 3, gl.FLOAT, false, 0); at(1, 3, gl.BYTE, true, 12); at(2, 2, gl.FLOAT, false, 16); at(3, 4, gl.UNSIGNED_BYTE, true, 24);
    if (skin) { gl.enableVertexAttribArray(4); gl.vertexAttribIPointer(4, 2, gl.UNSIGNED_BYTE, st, 28); at(5, 2, gl.UNSIGNED_BYTE, true, 32); }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
    const big = n > 65535; gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, big ? new Uint32Array(k.i) : new Uint16Array(k.i), gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    const c = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2];
    return { vao, vb, n: k.i.length, it: big ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, mat, skin: !!skin, c, r: Math.hypot(hi[0] - c[0], hi[1] - c[1], hi[2] - c[2]), data: dyn ? { buf, f, st } : null };
  };

  // ================================================================ shaders
  const COMMON = `
uniform vec3 uSun, uSunC, uSkyA, uGndA, uEye, uFog, uFogSun; uniform vec2 uFogR; uniform float uT;
vec3 fogged(vec3 c, vec3 wp){ vec3 d=wp-uEye; float l=length(d); d/=l; float f=1.-exp(-pow(max(0.,l-uFogR.x)/uFogR.y,1.4));
  float s=pow(max(0.,dot(d,uSun)),6.); return mix(c, mix(uFog,uFogSun,s), f*.92); }`;
  const SHADOW = `
uniform highp sampler2DShadow uSh0, uSh1; uniform mat4 uSM0, uSM1;
const vec2 PO[8]=vec2[8](vec2(-.33,-.93),vec2(.79,-.52),vec2(-.86,.12),vec2(.18,.22),vec2(.93,.3),vec2(-.42,.78),vec2(.35,.9),vec2(-.12,-.3));
float shadowAt(vec3 wp, vec3 N){
  float a=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)*6.283; mat2 R=mat2(cos(a),sin(a),-sin(a),cos(a));
  vec3 p=wp+N*.045; vec4 s=uSM0*vec4(p,1.); vec3 c=s.xyz*.5+.5; float e=max(abs(s.x),abs(s.y)), n=0., f=0.;
  if(e<.98){ for(int i=0;i<8;i++) n+=texture(uSh0,vec3(c.xy+R*PO[i]*.00095,c.z-.0006)); n/=8.; }
  if(e>.8){ p=wp+N*.16; s=uSM1*vec4(p,1.); c=s.xyz*.5+.5;
    if(max(abs(s.x),abs(s.y))<.99){ for(int i=0;i<8;i+=2) f+=texture(uSh1,vec3(c.xy+R*PO[i]*.0008,c.z-.0012)); f/=4.; } else f=1.; }
  return mix(n,f,smoothstep(.8,.98,e)); }`;

  const VS = (d) => `#version 300 es
${d}
precision highp float;
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec2 aU; layout(location=3) in vec4 aC;
#ifdef SKIN
layout(location=4) in uvec2 aB; layout(location=5) in vec2 aW; uniform mat4 uB[24];
#endif
uniform mat4 uVP, uM; uniform vec4 uUV; uniform float uT; uniform vec3 uPl; uniform vec4 uWind;
out vec3 vP, vN; out vec2 vU; out vec4 vC;
void main(){
  mat4 m=uM;
#ifdef SKIN
  m=uM*(uB[aB.x]*aW.x+uB[aB.y]*aW.y);
#endif
  vec4 p=m*vec4(aP,1.); vN=mat3(m)*aN;
#ifdef WIND
  float w=aC.a*uWind.x, ph=uT*1.6+p.x*.35+p.z*.28;
  p.xz+=vec2(sin(ph)+.5*sin(ph*2.3+p.y),.6*cos(ph*.8+1.)) * w*.13;
  p.xyz+=vec3(sin(uT*4.+p.x*3.+p.y*2.),cos(uT*3.6+p.z*3.),sin(uT*4.4+p.y*3.)) * w*.018;
  if(uWind.y>0.){ vec2 d=p.xz-uPl.xz; float l=length(d); float k=smoothstep(uWind.y,0.,l)*step(abs(p.y-uPl.y),1.6)*aC.a; p.xz+=d/max(l,.05)*k*.42; p.y-=k*.22; }
#endif
  vP=p.xyz; vU=aU*uUV.xy+uUV.zw; vC=vec4(aC.rgb*aC.rgb*2.,aC.a); gl_Position=uVP*p; }`;

  const FS = (d) => `#version 300 es
${d}
precision highp float; precision highp sampler2DShadow;
in vec3 vP, vN; in vec2 vU; in vec4 vC; out vec4 o;

#ifndef TERRAIN
uniform sampler2D uTex;
#endif
uniform vec4 uL[8]; uniform vec3 uLC[8]; uniform int uLN; // lamps: where (and how far they reach), and what color
uniform vec4 uTint; uniform vec3 uEmis; uniform vec4 uMat; // uMat: spec, rim, leaf glow, near fade
uniform vec3 uFlash; uniform vec4 uCut; // uCut: whatever stands between the camera and this spot melts away (w: how wide a hole)
${COMMON}
${SHADOW}
void main(){
  if(uCut.w>0.){ vec3 ax=uCut.xyz-uEye, r=vP-uEye; float L=length(ax); ax/=L; float q=dot(r,ax), wd=uCut.w; bool low=vP.y<uCut.y-.93; if(wd>10.) wd=vP.y>uCut.y+.1?7.:wd-10.; if(q<L-.75&&!low){ float k=smoothstep(.62,1.,length(r-ax*q)/max(q,.01)*L/wd); if(k<1.){ float h=fract(52.98*fract(.0671*gl_FragCoord.x+.00584*gl_FragCoord.y)); if(h>=k) discard; } } }
  vec4 t=texture(uTex,vU); vec3 N=normalize(vN); vec3 E=uEye-vP; float dist=length(E); E/=dist;
#ifdef ALPHA
  float al=(t.a-.42)/max(fwidth(t.a),.08)+.5; if(al<.06) discard; al=clamp(al,0.,1.);
  if(uMat.w>0.){ float k=smoothstep(uMat.w*.45,uMat.w,dist); if(k<1.){ float h=fract(52.98*fract(.0671*gl_FragCoord.x+.00584*gl_FragCoord.y)); if(h>k) discard; } }
#else
  float al=1.;
  if(uMat.w>0.){ float k=smoothstep(uMat.w*.5,uMat.w,dist); if(k<1.){ float h=fract(52.98*fract(.0671*gl_FragCoord.x+.00584*gl_FragCoord.y)); if(h>k) discard; } }
  if(!gl_FrontFacing) N=-N;
#endif
  vec3 a=t.rgb*vC.rgb*uTint.rgb;
#ifdef TERRAIN
  a=terrain(vP,N);
#endif
  float nl=dot(N,uSun), sh=shadowAt(vP,N);
  float lit=smoothstep(-.12,.92,nl);
#ifdef ALPHA
  lit=smoothstep(-.55,.85,nl); float back=pow(max(0.,dot(-E,uSun)),3.)*uMat.z;
#endif
  vec3 amb=mix(uGndA,uSkyA,N.y*.5+.5);
  vec3 c=a*(amb+uSunC*lit*mix(.0,1.,sh));
#ifdef ALPHA
  c+=a*uSunC*back*(.25+.75*sh);
#endif
  float fr=pow(1.-max(0.,dot(N,E)),3.);
  for(int i=0;i<uLN;i++){ vec3 l=uL[i].xyz-vP; float d=length(l), k=max(0.,1.-d/uL[i].w); if(k>0.){ l/=d; c+=a*uLC[i]*k*k*(.3+.7*smoothstep(-.35,.9,dot(N,l))); if(uMat.x>0.) c+=uLC[i]*k*k*pow(max(0.,dot(N,normalize(E+l))),40.)*uMat.x*.6; } }
  c+=(uSkyA*.6+uSunC*.35*sh*smoothstep(-.3,.5,nl+.3))*fr*uMat.y*(a+.06);
  if(uMat.x>0.){ vec3 H=normalize(E+uSun); c+=uSunC*sh*pow(max(0.,dot(N,H)),48.)*uMat.x; c+=uSkyA*fr*uMat.x*.8; }
  c+=uEmis*a; c=mix(c,uFlash,clamp(length(uFlash)*.6,0.,.75));
  o=vec4(fogged(c,vP),al*uTint.a); }`;

  // the ground: grass, gravel, asphalt, dirt and flagstone, painted on by a map of the whole property
  const TERR = `#define TERRAIN
precision highp float; uniform sampler2D uTex, uT1, uT2, uT3, uSpl; uniform vec4 uSplR; uniform vec4 uMow; // uMow: the color of mowed grass, and how wide the stripes are
float bl(float m, float h){ return smoothstep(.36,.64,m+(min(h,1.)-.5)*.55); }
vec3 terrain(vec3 p, vec3 N){
  vec2 q=p.xz; vec4 s=texture(uSpl,(q-uSplR.xy)*uSplR.zw); s.a=1.-s.a;
  vec3 g=texture(uTex,q*.23).rgb, g2=texture(uTex,q*.061+.37).rgb; float big=texture(uTex,q*.013).g, h=dot(g,vec3(.6));
  vec3 a=g*mix(vec3(.74,.84,.70),vec3(1.06,1.0,.80),smoothstep(.12,.34,g2.g))*mix(.86,1.12,smoothstep(.16,.3,big));
  // Dad's mowing stripes, same as the 2-D lawn
  float st=smoothstep(-.12,.12,sin(q.x*3.14159/uMow.w)); a*=mix(vec3(.9,.93,.88),vec3(1.1,1.08,1.02),mix(.5,st,s.a))*mix(vec3(1.),uMow.rgb,s.a);
  a*=vec3(.88,.84,1.1); a=mix(a,a*vec3(1.0,.86,.62)*.92,smoothstep(.75,.55,N.y));
  vec3 gr=texture(uT1,q*.42).rgb, as=texture(uT2,q*.3).rgb, di=texture(uT3,q*.4).rgb;
  a=mix(a,di,bl(s.b,di.g*2.)); a=mix(a,gr,bl(s.r,gr.g*1.4)); a=mix(a,as*(.9+.3*texture(uT3,q*.05).r),bl(s.g,as.g*3.));
  return a; }`;

  const DVS = (d) => `#version 300 es
${d}
precision highp float; layout(location=0) in vec3 aP; layout(location=2) in vec2 aU; layout(location=3) in vec4 aC;
#ifdef SKIN
layout(location=4) in uvec2 aB; layout(location=5) in vec2 aW; uniform mat4 uB[24];
#endif
uniform mat4 uVP,uM; uniform float uT; uniform vec4 uWind; out vec2 vU;
void main(){ mat4 m=uM;
#ifdef SKIN
 m=uM*(uB[aB.x]*aW.x+uB[aB.y]*aW.y);
#endif
 vec4 p=m*vec4(aP,1.);
#ifdef WIND
 float w=aC.a*uWind.x, ph=uT*1.6+p.x*.35+p.z*.28; p.xz+=vec2(sin(ph)+.5*sin(ph*2.3+p.y),.6*cos(ph*.8+1.))*w*.13;
#endif
 vU=aU; gl_Position=uVP*p; }`;
  const DFS = (d) => `#version 300 es
${d}
precision mediump float; in vec2 vU; uniform sampler2D uTex; void main(){
#ifdef ALPHA
 if(texture(uTex,vU).a<.4) discard;
#endif
}`;

  const QVS = `#version 300 es
precision highp float; out vec2 vU; void main(){ vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*2.; vU=p; gl_Position=vec4(p*2.-1.,1.,1.); }`;
  const NOISE = `float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float s=0.,a=.5; for(int i=0;i<5;i++){ s+=a*ns(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=.5; } return s; }`;
  const SKY = `
uniform vec3 uZen, uHor, uCloudL, uCloudD, uSunD; uniform float uCov;
vec3 sky(vec3 d){ float y=max(d.y,0.), sd=max(0.,dot(d,uSun));
  vec3 c=mix(uHor,uZen,pow(smoothstep(0.,.75,y),.62)); c=mix(c,uFogSun,pow(sd,5.)*(1.-smoothstep(0.,.55,y))*.75);
  c+=uSunD*(pow(sd,900.)*9.+pow(sd,60.)*.22+pow(sd,9.)*.07);
  return c; }
vec3 clouds(vec3 d, vec3 c){ if(d.y<.015) return c; vec2 p=d.xz/(d.y+.16)*1.25+uT*.0045;
  float n=fbm(p+fbm(p*1.7)*.35), m=smoothstep(uCov,uCov+.17,n)*smoothstep(.015,.16,d.y);
  float l=fbm(p+uSun.xz*.22+fbm(p*1.7)*.35); float sh=clamp((n-l)*2.6+.62,0.,1.); float sd=max(0.,dot(d,uSun));
  vec3 cc=mix(uCloudD,uCloudL,sh)+uFogSun*pow(sd,8.)*.5; return mix(c,cc,m*.93); }`;

  const prog = (vs, fs) => {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o);
      if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o) + '\n' + s.split('\n').map((l, i) => (i + 1) + ': ' + l).slice(0, 90).join('\n'));
      gl.attachShader(p, o);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name.replace('[0]', '')] = gl.getUniformLocation(p, a.name); }
    return { p, u };
  };
  const D = (...a) => a.map((x) => '#define ' + x).join('\n');
  const P = E.P = {
    base: prog(VS(''), FS('')), skin: prog(VS(D('SKIN')), FS('')), leaf: prog(VS(D('WIND')), FS(D('ALPHA'))), cloth: prog(VS(D('WIND')), FS('')), terr: prog(VS(''), FS(TERR)),
    dBase: prog(DVS(''), DFS('')), dSkin: prog(DVS(D('SKIN')), DFS('')), dLeaf: prog(DVS(D('WIND')), DFS(D('ALPHA'))), dCloth: prog(DVS(D('WIND')), DFS('')),
    sky: prog(QVS, `#version 300 es
precision highp float; in vec2 vU; out vec4 o; uniform mat4 uIVP; ${COMMON} ${NOISE} ${SKY}
void main(){ vec4 p=uIVP*vec4(vU*2.-1.,1.,1.); vec3 d=normalize(p.xyz/p.w-uEye); o=vec4(clouds(d,sky(d)),1.); }`),
    water: prog(VS(''), `#version 300 es
precision highp float; precision highp sampler2DShadow; in vec3 vP,vN; in vec2 vU; in vec4 vC; out vec4 o; uniform vec4 uTint; uniform vec4 uMat; ${COMMON} ${SHADOW} ${NOISE} ${SKY}
void main(){ vec2 q=vP.xz*uMat.x; vec2 fl=vU*uT; // vU: which way it runs
  float a=ns(q*1.3+fl), b=ns(q*2.1-fl*.6+7.3), c1=ns(q*.6+fl*.4);
  float e=.06; vec2 g=vec2(ns((q+vec2(e,0))*1.3+fl)-a+ns((q+vec2(e,0))*2.1-fl*.6+7.3)-b, ns((q+vec2(0,e))*1.3+fl)-a+ns((q+vec2(0,e))*2.1-fl*.6+7.3)-b)/e;
  vec3 N=normalize(vec3(-g.x*.16*uMat.y,1.,-g.y*.16*uMat.y)), E=normalize(uEye-vP); float sh=shadowAt(vP,vec3(0,1,0));
  float dep=vC.a; vec3 body=mix(uTint.rgb*1.55+vec3(.03,.07,.04),uTint.rgb,smoothstep(0.,.8,dep));
  float cau=pow(1.-abs(a-b),12.); vec3 c=body*(uSkyA*1.1+uSunC*(.35+.65*sh)*.8)+uSunC*sh*cau*body*.55*uMat.z;
  float fr=.03+.75*pow(1.-max(0.,dot(N,E)),4.); vec3 R=reflect(-E,N); R.y=abs(R.y); c=mix(c,clouds(R,sky(R))*.9,fr);
  vec3 H=normalize(E+uSun); c+=uSunC*sh*pow(max(0.,dot(N,H)),260.)*3.;
  float foam=smoothstep(.55,.8,(1.-smoothstep(0.,.22+.1*c1,dep))+(a+b-1.)*.55)*uMat.w; c=mix(c,(uSkyA+uSunC*sh)*.62,foam*.75);
  o=vec4(fogged(c,vP),mix(.55,.96,smoothstep(0.,.5,dep+fr))); }`),
    part: prog(`#version 300 es
precision highp float; layout(location=0) in vec3 aP; layout(location=1) in vec4 aQ; layout(location=2) in vec4 aC; uniform mat4 uVP; uniform vec3 uR,uU; out vec2 vU; out vec4 vC; flat out int vK;
void main(){ vec2 q=vec2(gl_VertexID&1,(gl_VertexID>>1)&1)*2.-1.; vU=q; float s=sin(aQ.y),c=cos(aQ.y); q=mat2(c,s,-s,c)*q*aQ.x; vC=aC; vK=int(aQ.z); gl_Position=uVP*vec4(aP+uR*q.x+uU*q.y,1.); }`, `#version 300 es
precision highp float; in vec2 vU; in vec4 vC; flat in int vK; out vec4 o; void main(){ float r=length(vU), a;
 if(vK==0) a=smoothstep(1.,.15,r); else if(vK==1) a=smoothstep(.95,.8,r); else if(vK==2){ vec2 q=abs(vU); a=smoothstep(.16,.0,min(q.x,q.y)*max(q.x,q.y)*3.+max(0.,r-.9)); }
 else if(vK==3){ vec2 q=vU; q.x*=1.9; float p=length(q); a=smoothstep(1.,.85,p); } else if(vK==4) a=smoothstep(1.,.9,r)*smoothstep(.62,.8,r); else a=smoothstep(1.,.92,max(abs(vU.x),abs(vU.y)));
 if(a<.01) discard; o=vec4(vC.rgb,vC.a*a); }`),
    ao: prog(QVS, `#version 300 es
precision highp float; in vec2 vU; out vec4 o; uniform sampler2D uD; uniform mat4 uIP; uniform vec2 uPx; uniform float uK;
vec3 vp(vec2 u){ u=(floor(u/uPx)+.5)*uPx; vec4 p=uIP*vec4(vec3(u,texture(uD,u).r)*2.-1.,1.); return p.xyz/p.w; }
void main(){ vec3 p=vp(vU); if(p.z<-70.){ o=vec4(1.); return; } vec3 N=normalize(cross(dFdx(p),dFdy(p)));
  float a=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283, s=0.;
  for(int i=0;i<12;i++){ float r=(float(i)+.5)/12., t=a+float(i)*2.4; vec2 q=vU+vec2(cos(t),sin(t))*r*uK*uPx/max(1.,-p.z); vec3 v=vp(q)-p; float d=length(v); s+=max(0.,dot(N,v/max(d,.001))-.12)*smoothstep(1.1,.0,d); }
  o=vec4(clamp(1.-s/12.*2.1,0.,1.)); }`),
    aoBlur: prog(QVS, `#version 300 es
precision highp float; in vec2 vU; out vec4 o; uniform sampler2D uA,uD; uniform vec2 uPx; float L(vec2 u){ float d=texture(uD,u).r; return 1./(1.0001-d); }
void main(){ float c=L(vU),s=0.,w=0.; for(int y=-2;y<2;y++)for(int x=-2;x<2;x++){ vec2 u=vU+(vec2(x,y)+.5)*uPx; float k=1./(1.+abs(L(u)-c)*.6); s+=texture(uA,u).r*k; w+=k; } o=vec4(s/w); }`),
    bright: prog(QVS, `#version 300 es
precision highp float; in vec2 vU; out vec4 o; uniform sampler2D uC; uniform vec2 uPx; uniform float uTh; void main(){ vec3 c=vec3(0.); for(int i=0;i<4;i++) c+=min(texture(uC,vU+(vec2(i&1,i>>1)-.5)*uPx).rgb,vec3(12.)); c*=.25; float l=max(c.r,max(c.g,c.b)); o=vec4(c*smoothstep(uTh,uTh+.9,l),1.); }`),
    down: prog(QVS, `#version 300 es
precision highp float; in vec2 vU; out vec4 o; uniform sampler2D uC; uniform vec2 uPx; void main(){ vec3 c=texture(uC,vU).rgb*4.; for(int i=0;i<4;i++) c+=texture(uC,vU+(vec2(i&1,i>>1)*2.-1.)*uPx).rgb; o=vec4(c/8.,1.); }`),
    up: prog(QVS, `#version 300 es
precision highp float; in vec2 vU; out vec4 o; uniform sampler2D uC; uniform vec2 uPx; void main(){ vec3 c=vec3(0.); for(int i=0;i<4;i++){ vec2 d=vec2(i&1,i>>1)*2.-1.; c+=texture(uC,vU+d*uPx).rgb*2.; c+=texture(uC,vU+(i<2?vec2(d.x*2.,0.):vec2(0.,d.x*2.))*uPx).rgb; } o=vec4(c/12.,1.); }`),
    rays: prog(QVS, `#version 300 es
precision highp float; in vec2 vU; out vec4 o; uniform sampler2D uC,uD; uniform vec2 uS; void main(){ vec2 d=(uS-vU)/28.*.85, p=vU+d*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))); vec3 c=vec3(0.); float w=1.;
 for(int i=0;i<28;i++){ if(texture(uD,p).r>.99999) c+=min(texture(uC,p).rgb,vec3(3.))*w; w*=.955; p+=d; } o=vec4(c/28.,1.); }`),
    final: prog(QVS, `#version 300 es
precision highp float; in vec2 vU; out vec4 o; uniform sampler2D uC,uB,uA,uRy,uD; uniform vec4 uK; uniform vec3 uRC; uniform vec4 uFade; uniform vec2 uPx; uniform vec2 uDof; uniform mat4 uIP;
vec3 tm(vec3 x){ x*=uK.x; vec3 a=x*(x*2.2+.12), b=x*(x*2.05+.58)+.12; return clamp(a/b,0.,1.); }
void main(){ vec3 c=texture(uC,vU).rgb;
 if(uDof.y>0.){ float d=texture(uD,vU).r; vec4 q=uIP*vec4(vU*2.-1.,d*2.-1.,1.); float z=-q.z/q.w; float k=clamp((z-uDof.x)/uDof.x*.6,0.,1.)*uDof.y; if(k>.02){ vec3 s=c; float w=1.; for(int i=0;i<14;i++){ float r=sqrt((float(i)+.5)/14.),t=float(i)*2.4; vec2 u=vU+vec2(cos(t),sin(t))*r*k*7.*uPx; float dz=texture(uD,u).r; float ok=step(d-.0004,dz); s+=texture(uC,u).rgb*ok; w+=ok; } c=s/w; } }
 c*=mix(1.,texture(uA,vU).r,.8); c+=texture(uB,vU).rgb*uK.y; c+=texture(uRy,vU).rgb*uRC; c=tm(c);
 float l=dot(c,vec3(.25,.6,.15)); c=mix(vec3(l),c,uK.z); c=mix(c,c*c*(3.-2.*c),.22); c=pow(c,vec3(1./2.2)); vec2 q=vU-.5; c*=1.-dot(q,q)*uK.w; c=mix(c,uFade.rgb,uFade.a);
 c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5)-.5)/255.; o=vec4(c,1.); }`),
  };

  // ================================================================ materials
  // Each names its texture (tex.js) and how it takes the light.
  E.mats = {};
  E.material = (name, o) => { E.mats[name] = Object.assign({ prog: 'base', spec: 0, rim: 0.35, glow: 0, fade: 0, emis: [0, 0, 0], wind: 1, bend: 0, tint: [1, 1, 1, 1] }, o); };

  // ================================================================ targets
  const tex = (w, h, i, f, t, lin = true) => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, i, w, h, 0, f, t, null); const q = lin ? gl.LINEAR : gl.NEAREST; for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, q], [gl.TEXTURE_MAG_FILTER, q], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); return x; };
  const fbo = (c, d) => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); if (c) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, c, 0); if (d) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, d, 0); return f; };
  const SHN = 2048;
  const shadow = [0, 1].map(() => {
    const t = tex(SHN, SHN, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
    const f = fbo(null, t); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
    return { t, f, m: M.id() };
  });
  let T = null;
  E.resize = (w, h) => {
    w = Math.max(16, w | 0); h = Math.max(16, h | 0);
    if (T && T.w === w && T.h === h) return;
    if (T) { for (const x of T.tx) gl.deleteTexture(x); for (const f of T.fb) gl.deleteFramebuffer(f); T.rb.forEach((r) => gl.deleteRenderbuffer(r)); }
    cv.width = w; cv.height = h;
    const I = HDR ? gl.RGBA16F : gl.RGBA8, ty = HDR ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE;
    const smp = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
    const ms = gl.createFramebuffer(), rc = gl.createRenderbuffer(), rd = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, rc); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, smp, I, w, h);
    gl.bindRenderbuffer(gl.RENDERBUFFER, rd); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, smp, gl.DEPTH_COMPONENT24, w, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, ms); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, rc); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rd);
    const c = tex(w, h, I, gl.RGBA, ty), d = tex(w, h, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, false), f = fbo(c, d);
    const hw = w >> 1, hh = h >> 1, a1 = tex(hw, hh, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE), a2 = tex(hw, hh, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE);
    const bl = []; let bw = hw, bh = hh; for (let i = 0; i < 6; i++) { const t = tex(bw, bh, I, gl.RGBA, ty); bl.push({ t, f: fbo(t), w: bw, h: bh }); bw = Math.max(2, bw >> 1); bh = Math.max(2, bh >> 1); }
    const ry = tex(w >> 2, h >> 2, I, gl.RGBA, ty);
    T = { w, h, ms, c, d, f, a1, a2, fa1: fbo(a1), fa2: fbo(a2), bl, ry, fry: fbo(ry), rb: [rc, rd] };
    T.tx = [c, d, a1, a2, ry, ...bl.map((b) => b.t)]; T.fb = [ms, f, T.fa1, T.fa2, T.fry, ...bl.map((b) => b.f)];
    E.w = w; E.h = h;
  };

  // ================================================================ drawing
  // The scene is a list of { mesh, m (matrix), bones?, tint?, flash?, uv?, still, noShadow }
  E.env = {}; // light and sky, set by the time of day (world.js)
  const ID = M.id(), UV1 = [1, 1, 0, 0], W4 = [1, 1, 1, 1], Z3 = [0, 0, 0];
  const bind = (u, t, loc) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); if (loc) gl.uniform1i(loc, u); };
  // the nearest lamps: { p, r, c, k (brightness) }
  let lamps = []; const lampA = new Float32Array(32), lampC = new Float32Array(24); E.lights = [];
  const pickLamps = (f) => { lamps = E.lights.filter((l) => l.k !== 0); if (lamps.length > 8) lamps = lamps.map((l) => [V.len(V.sub(l.p, f)) - l.r * 0.4, l]).sort((a, b) => a[0] - b[0]).slice(0, 8).map((q) => q[1]); lamps.forEach((l, i) => { const k = l.k == null ? 1 : l.k; lampA.set([...l.p, l.r], i * 4); lampC.set(l.c.map((v) => v * k), i * 3); }); };
  const envU = (p, cam) => {
    const e = E.env, u = p.u, s = (n, v) => { if (u[n]) (v.length === 2 ? gl.uniform2fv(u[n], v) : gl.uniform3fv(u[n], v)); };
    for (const [n, v] of [['uSun', e.sun], ['uSunC', e.sunC], ['uSkyA', e.skyA], ['uGndA', e.gndA], ['uFog', e.fog], ['uFogSun', e.fogSun], ['uFogR', e.fogR], ['uZen', e.zen], ['uHor', e.hor], ['uCloudL', e.cloudL], ['uCloudD', e.cloudD], ['uSunD', e.sunD]]) s(n, v);
    if (u.uLN) { const n = Math.min(8, lamps.length); gl.uniform1i(u.uLN, n); if (n) { gl.uniform4fv(u.uL, lampA); gl.uniform3fv(u.uLC, lampC); } }
    if (u.uCov) gl.uniform1f(u.uCov, e.cov);
    if (u.uEye) gl.uniform3fv(u.uEye, cam.eye);
    if (u.uT) gl.uniform1f(u.uT, E.time);
    if (u.uSh0) { gl.uniform1i(u.uSh0, 8); gl.uniform1i(u.uSh1, 9); gl.uniformMatrix4fv(u.uSM0, false, shadow[0].m); gl.uniformMatrix4fv(u.uSM1, false, shadow[1].m); }
  };
  E.time = 0; E.player = [0, 0, 0]; E.stats = { draws: 0, tris: 0 };
  const Z4 = [0, 0, 0, 0]; const planes = (m) => { const r = []; for (let i = 0; i < 3; i++) for (const s of [1, -1]) { const p = [m[3] + s * m[i], m[7] + s * m[4 + i], m[11] + s * m[8 + i], m[15] + s * m[12 + i]], l = Math.hypot(p[0], p[1], p[2]); r.push(p.map((v) => v / l)); } return r; };
  const seen = (pl, o) => { const g = o.mesh, m = o.m || ID, c = M.pt(m, g.c), r = g.r * (o.big || 1.05) * Math.max(Math.hypot(m[0], m[1], m[2]), Math.hypot(m[4], m[5], m[6])) + (g.skin ? 0.8 : 0); for (const p of pl) if (p[0] * c[0] + p[1] * c[1] + p[2] * c[2] + p[3] < -r) return false; return true; };

  function drawList(list, depth, vp, cam) {
    const pl = planes(vp); let cur = null, cm = null;
    for (const o of list) {
      const g = o.mesh, mt = E.mats[g.mat]; if (!mt) throw new Error('no material ' + g.mat);
      if (o.hide || (o.cast && !depth) || (depth && (o.noShadow || mt.noShadow)) || !seen(pl, o)) continue;
      if (!depth && o.far && V.len(V.sub(M.pt(o.m || ID, g.c), cam.eye)) - g.r > o.far) continue;
      const pn = depth ? (g.skin ? 'dSkin' : mt.prog === 'leaf' ? 'dLeaf' : mt.prog === 'cloth' ? 'dCloth' : 'dBase') : g.skin ? 'skin' : mt.prog, p = P[pn], u = p.u;
      if (cur !== p) { cur = p; cm = null; gl.useProgram(p.p); gl.uniformMatrix4fv(u.uVP, false, vp); if (!depth) envU(p, cam); if (u.uT) gl.uniform1f(u.uT, E.time); if (u.uPl) gl.uniform3fv(u.uPl, E.player); }
      if (cm !== mt) {
        cm = mt;
        if (u.uTex) bind(0, mt.tex, u.uTex);
        if (u.uWind) gl.uniform4f(u.uWind, mt.wind, mt.bend, 0, 0);
        if (mt.double) gl.disable(gl.CULL_FACE); else gl.enable(gl.CULL_FACE);
        if (!depth) {
          if (u.uMat) mt.water ? gl.uniform4fv(u.uMat, mt.water) : gl.uniform4f(u.uMat, mt.spec, mt.rim, mt.glow, o.bones ? mt.fade : Math.max(mt.fade, E.env.near || 0));
          if (mt.more) mt.more(u, bind);
          if (mt.prog === 'leaf') gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); else gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
        }
      }
      gl.uniformMatrix4fv(u.uM, false, o.m || ID);
      if (g.skin) gl.uniformMatrix4fv(u.uB, false, o.bones);
      if (!depth) {
        const t = o.tint || W4, q = mt.tint; if (u.uTint) gl.uniform4f(u.uTint, t[0] * q[0], t[1] * q[1], t[2] * q[2], (t[3] == null ? 1 : t[3]) * q[3]);
        if (u.uEmis) gl.uniform3fv(u.uEmis, o.emis || mt.emis); if (u.uFlash) gl.uniform3fv(u.uFlash, o.flash || Z3); if (u.uCut) gl.uniform4fv(u.uCut, o.cut && E.cut || Z4); if (u.uUV) gl.uniform4fv(u.uUV, o.uv || UV1);
      }
      gl.bindVertexArray(g.vao); gl.drawElements(gl.TRIANGLES, g.n, g.it, 0); E.stats.draws++; E.stats.tris += g.n / 3;
    }
    gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
  }

  const quad = (p, f, w, h, set) => { gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, w, h); gl.useProgram(p.p); set(p.u); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  const emptyVao = gl.createVertexArray();

  // particles: one little square each, always facing the camera
  const PN = 1600, pbuf = new Float32Array(PN * 11), pvb = gl.createBuffer(), pvao = gl.createVertexArray();
  gl.bindVertexArray(pvao); gl.bindBuffer(gl.ARRAY_BUFFER, pvb); gl.bufferData(gl.ARRAY_BUFFER, pbuf.byteLength, gl.DYNAMIC_DRAW);
  [[0, 3, 0], [1, 4, 12], [2, 4, 28]].forEach(([l, n, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 44, o); gl.vertexAttribDivisor(l, 1); });
  gl.bindVertexArray(null);

  let farKey = '';
  E.shadowDirty = () => { farKey = ''; };
  const sunMat = (c, r) => {
    const s = E.env.sun, v0 = M.look(V.add(c, V.mul(s, 90)), c), p = M.ortho(r, 1, 200), t = 2 * r / SHN;
    // snap to whole texels so the shadow edges don't crawl as the camera moves
    v0[12] = Math.round(v0[12] / t) * t; v0[13] = Math.round(v0[13] / t) * t;
    return M.mul(p, v0);
  };
  E.render = (sc, cam) => {
    const e = E.env; E.stats.draws = E.stats.tris = 0; pickLamps(cam.focus);
    cam.view = M.look(cam.eye, cam.at); if (cam.roll) cam.view = M.mul(M.rz(cam.roll), cam.view);
    cam.proj = M.persp(cam.fov, T.w / T.h, 0.12, 420); cam.vp = M.mul(cam.proj, cam.view);
    const ivp = M.inv(cam.vp), ip = M.inv(cam.proj), still = sc.list.filter((o) => o.still);
    gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.enable(gl.CULL_FACE); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.6, 2);
    // shadows: a sharp map around the player every frame, and one of the whole property only when the sun moves
    shadow[0].m = sunMat(cam.focus, sc.shR || 21);
    const jobs = [[shadow[0], sc.list]], fk = e.sun.map((v) => v.toFixed(3)).join() + still.length;
    if (fk !== farKey) { farKey = fk; shadow[1].m = sunMat([0, 0, 0], 66); jobs.push([shadow[1], still]); }
    for (const [s, l] of jobs) { gl.bindFramebuffer(gl.FRAMEBUFFER, s.f); gl.viewport(0, 0, SHN, SHN); gl.clear(gl.DEPTH_BUFFER_BIT); drawList(l, true, s.m, cam); }
    gl.disable(gl.POLYGON_OFFSET_FILL);
    bind(8, shadow[0].t); bind(9, shadow[1].t);
    // the scene
    gl.bindFramebuffer(gl.FRAMEBUFFER, T.ms); gl.viewport(0, 0, T.w, T.h); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    drawList(sc.list.filter((o) => !E.mats[o.mesh.mat].blend), false, cam.vp, cam);
    gl.bindVertexArray(emptyVao); gl.disable(gl.CULL_FACE); gl.depthFunc(gl.LEQUAL); gl.depthMask(false);
    gl.useProgram(P.sky.p); envU(P.sky, cam); gl.uniformMatrix4fv(P.sky.u.uIVP, false, ivp); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(true);
    drawList(sc.list.filter((o) => E.mats[o.mesh.mat].blend), false, cam.vp, cam);
    gl.depthMask(false); gl.disable(gl.CULL_FACE);
    const ps = sc.parts, R = [cam.view[0], cam.view[4], cam.view[8]], U = [cam.view[1], cam.view[5], cam.view[9]];
    if (ps && ps.length) {
      gl.useProgram(P.part.p); gl.uniformMatrix4fv(P.part.u.uVP, false, cam.vp); gl.uniform3fv(P.part.u.uR, R); gl.uniform3fv(P.part.u.uU, U);
      for (const add of [false, true]) {
        let n = 0; for (const p of ps) if (!!p.add === add && n < PN) { const c = p.c, k = n++ * 11; pbuf[k] = p.x; pbuf[k + 1] = p.y; pbuf[k + 2] = p.z; pbuf[k + 3] = p.s; pbuf[k + 4] = p.rot || 0; pbuf[k + 5] = p.k || 0; pbuf[k + 7] = c[0]; pbuf[k + 8] = c[1]; pbuf[k + 9] = c[2]; pbuf[k + 10] = p.a; }
        if (!n) continue;
        gl.blendFunc(gl.SRC_ALPHA, add ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA);
        gl.bindVertexArray(pvao); gl.bindBuffer(gl.ARRAY_BUFFER, pvb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, pbuf.subarray(0, n * 11)); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
      }
    }
    gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(emptyVao);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, T.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, T.f); gl.blitFramebuffer(0, 0, T.w, T.h, 0, 0, T.w, T.h, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT, gl.NEAREST);
    // finishing touches: contact shading, glow, sunbeams, color
    const hw = T.w >> 1, hh = T.h >> 1;
    quad(P.ao, T.fa1, hw, hh, (u) => { bind(0, T.d, u.uD); gl.uniformMatrix4fv(u.uIP, false, ip); gl.uniform2f(u.uPx, 1 / T.w, 1 / T.h); gl.uniform1f(u.uK, T.h * 0.95); });
    quad(P.aoBlur, T.fa2, hw, hh, (u) => { bind(0, T.a1, u.uA); bind(1, T.d, u.uD); gl.uniform2f(u.uPx, 1 / hw, 1 / hh); });
    quad(P.bright, T.bl[0].f, hw, hh, (u) => { bind(0, T.c, u.uC); gl.uniform2f(u.uPx, 1 / T.w, 1 / T.h); gl.uniform1f(u.uTh, e.bloomT); });
    for (let i = 1; i < 6; i++) quad(P.down, T.bl[i].f, T.bl[i].w, T.bl[i].h, (u) => { bind(0, T.bl[i - 1].t, u.uC); gl.uniform2f(u.uPx, 0.5 / T.bl[i].w, 0.5 / T.bl[i].h); });
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    for (let i = 5; i > 0; i--) quad(P.up, T.bl[i - 1].f, T.bl[i - 1].w, T.bl[i - 1].h, (u) => { bind(0, T.bl[i].t, u.uC); gl.uniform2f(u.uPx, 0.5 / T.bl[i].w, 0.5 / T.bl[i].h); });
    gl.disable(gl.BLEND);
    const sp = V.add(cam.eye, V.mul(e.sun, 300)), vp = cam.vp, sw = vp[3] * sp[0] + vp[7] * sp[1] + vp[11] * sp[2] + vp[15], sx = (vp[0] * sp[0] + vp[4] * sp[1] + vp[8] * sp[2] + vp[12]) / sw * 0.5 + 0.5, sy = (vp[1] * sp[0] + vp[5] * sp[1] + vp[9] * sp[2] + vp[13]) / sw * 0.5 + 0.5;
    const on = sw > 0 ? E.smooth(0.9, 0.35, Math.max(Math.abs(sx - 0.5), Math.abs(sy - 0.5))) : 0;
    if (on > 0) quad(P.rays, T.fry, T.w >> 2, T.h >> 2, (u) => { bind(0, T.c, u.uC); bind(1, T.d, u.uD); gl.uniform2f(u.uS, sx, sy); });
    quad(P.final, null, T.w, T.h, (u) => {
      bind(0, T.c, u.uC); bind(1, T.bl[0].t, u.uB); bind(2, T.a2, u.uA); bind(3, T.ry, u.uRy); bind(4, T.d, u.uD);
      gl.uniform4f(u.uK, e.expo, e.bloom, e.sat, 0.42); const r = e.rays * on; gl.uniform3f(u.uRC, r * e.fogSun[0], r * e.fogSun[1], r * e.fogSun[2]);
      const f = sc.fade || [0, 0, 0, 0]; gl.uniform4f(u.uFade, f[0], f[1], f[2], f[3]); gl.uniform2f(u.uPx, 1 / T.w * T.h / 720, 1 / T.h * T.h / 720); gl.uniform2f(u.uDof, sc.dofZ || 10, sc.dof || 0); gl.uniformMatrix4fv(u.uIP, false, ip);
    });
  };
  // where a point in the world lands on the screen (0-1), or null if it's behind the camera
  E.project = (cam, p) => { const m = cam.vp; if (!m) return null; const w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; if (w < 0.1) return null; return [(m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w * 0.5 + 0.5, 0.5 - (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w * 0.5, w]; };
}());
