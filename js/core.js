'use strict';
/* ===== Utilidades, pintor de píxeles, fuente, entrada y audio ===== */
const TAU = Math.PI * 2, TS = 16;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const dist = (a, b, c, d) => Math.hypot(a - c, b - d);
function RNG(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const R = Math.random;
const ri = (a, b) => a + Math.floor(R() * (b - a + 1));
const pick = (a, r = R) => a[Math.floor(r() * a.length)];
function hash(x, y, s = 0) { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1274126177); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; }
function noise(x, y, s = 0) { return noise1(x * .82 - y * .57, x * .57 + y * .82, s) * .74 + noise1(x * 1.9 + y * .9 + 31, y * 1.9 - x * .9 + 17, s + 1) * .26; }
function noise1(x, y, s) { const xi = Math.floor(x), yi = Math.floor(y), f = x - xi, g = y - yi, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return lerp(lerp(hash(xi, yi, s), hash(xi + 1, yi, s), u), lerp(hash(xi, yi + 1, s), hash(xi + 1, yi + 1, s), u), v); }

/* ---- color ---- */
const _cc = {};
function C(h) { // '#rgb' | '#rrggbb' -> uint32 ABGR
  if (typeof h === 'number') return h;
  let v = _cc[h]; if (v !== undefined) return v;
  let s = h.slice(1); if (s.length === 3) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
  const n = parseInt(s, 16);
  return _cc[h] = (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0;
}
function mix(a, b, t) { a = C(a); b = C(b); const f = (sh) => Math.round(lerp(a >>> sh & 255, b >>> sh & 255, t)); return (0xff000000 | f(16) << 16 | f(8) << 8 | f(0)) >>> 0; }
const LITE = C('#fff6d8'), DARK = C('#2c1440');
const sh = (c, k) => k >= 0 ? mix(c, LITE, k) : mix(c, DARK, -k); // sombra con giro de tono
const OUT = C('#0d0912');

/* ---- lienzo de píxeles ---- */
class Pix {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Uint32Array(w * h); }
  set(x, y, c) { x = Math.floor(x); y = Math.floor(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c ? C(c) : 0; return this; }
  get(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.d[y * this.w + x] : 0; }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c); return this; }
  // caja con luz arriba y sombra abajo
  box(x, y, w, h, c) { this.rect(x, y, w, h, c); this.rect(x, y, w, 1, sh(c, .35)); this.rect(x, y + h - 1, w, 1, sh(c, -.3)); this.rect(x + w - 1, y + 1, 1, h - 1, sh(c, -.18)); return this; }
  // caja con contorno
  obox(x, y, w, h, c) { this.rect(x, y, w, h, OUT); return this.box(x + 1, y + 1, w - 2, h - 2, c); }
  ell(cx, cy, rx, ry, c, flat) {
    const b = C(c), l = sh(c, .4), d = sh(c, -.28), d2 = sh(c, -.45);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const u = (x - cx) / (rx + .3), v = (y - cy) / (ry + .3); if (u * u + v * v > 1) continue;
      const k = u * .6 + v * .9; this.set(x, y, flat ? b : k < -.62 ? l : k > .85 ? d2 : k > .42 ? d : b);
    } return this;
  }
  line(x0, y0, x1, y1, c, w = 1) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) { const x = Math.round(lerp(x0, x1, i / n)), y = Math.round(lerp(y0, y1, i / n)); this.rect(x - (w >> 1), y - (w >> 1), w, w, c); } return this; }
  poly(pts, c) { // [[x,y]..]
    let y0 = 1e9, y1 = -1e9; for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.floor(y0); y <= y1; y++) { const xs = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); } xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) this.set(x, y, c); }
    return this;
  }
  outline(c = OUT) { const s = this.d.slice(), w = this.w, h = this.h; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (s[y * w + x]) continue; if ((x && s[y * w + x - 1]) || (x < w - 1 && s[y * w + x + 1]) || (y && s[(y - 1) * w + x]) || (y < h - 1 && s[(y + 1) * w + x])) this.d[y * w + x] = C(c); } return this; }
  blit(p, ox, oy) { for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const c = p.d[y * p.w + x]; if (c) this.set(ox + x, oy + y, c); } return this; }
  flip() { const r = new Pix(this.w, this.h); for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) r.d[y * this.w + x] = this.d[y * this.w + this.w - 1 - x]; return r; }
  tint(f) { for (let i = 0; i < this.d.length; i++) if (this.d[i]) this.d[i] = f(this.d[i], i % this.w, i / this.w | 0); return this; }
  cv() { const c = mk(this.w, this.h), g = c.getContext('2d'); g.putImageData(new ImageData(new Uint8ClampedArray(this.d.buffer), this.w, this.h), 0, 0); return c; }
}
function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

/* ---- fuente 5x7 con acentos ---- */
const FONT = '00000000000000 5f0000 0007000700 147f147f14 242a7f2a12 2313086462 3649562050 0008070300 001c224100 0041221c00 2a1c7f1c2a 08083e0808 0080703000 0808080808 0000606000 2010080402 3e5149453e 00427f4000 7249494946 2141494d33 1814127f10 2745454539 3c4a494931 4121110907 3649494936 464949291e 0000140000 0040340000 0008142241 1414141414 0041221408 0201590906 3e415d594e 7c1211127c 7f49494936 3e41414122 7f4141413e 7f49494941 7f09090901 3e41415173 7f0808087f 00417f4100 2040413f01 7f08142241 7f40404040 7f021c027f 7f0408107f 3e4141413e 7f09090906 3e4151215e 7f09192946 2649494932 03017f0103 3f4040403f 1f2040201f 3f4038403f 6314081463 0304780403 6159494d43 007f414141 0204081020 004141417f 0402010204 4040404040 0003070800 2054547840 7f28444438 3844444428 384444287f 3854545418 00087e0902 18a4a49c78 7f08040478 00447d4000 2040403d00 7f10284400 00417f4000 7c04780478 7c08040478 3844444438 fc18242418 18242418fc 7c08040408 4854545424 04043f4424 3c4040207c 1c2040201c 3c4030403c 4428102844 4c9090907c 4464544c44 0008364100 0000770000 0041360800 0201020402'.replace(/ /g, '');
const GLY = {};
(() => {
  const g = (hex) => { const px = []; for (let c = 0; c < 5; c++) { const b = parseInt(hex.substr(c * 2, 2), 16); for (let r = 0; r < 8; r++) if (b >> r & 1) px.push([c, r]); } return px; };
  for (let i = 0; i < 95; i++) GLY[String.fromCharCode(32 + i)] = g(FONT.substr(i * 10, 10));
  const up = (b, o, ex) => GLY[o] = GLY[b].concat(ex);
  const no = GLY.i.filter(p => p[1] > 1);
  'aeou'.split('').forEach((b, i) => up(b, 'áéóú'[i], [[2, 1], [3, 0]]));
  GLY['í'] = no.concat([[2, 1], [3, 0]]);
  'AEIOU'.split('').forEach((b, i) => up(b, 'ÁÉÍÓÚ'[i], [[2, -1], [3, -2]]));
  up('n', 'ñ', [[1, 1], [2, 0], [3, 1], [4, 0]]); up('N', 'Ñ', [[1, -1], [2, -2], [3, -1], [4, -2]]); up('u', 'ü', [[1, 0], [3, 0]]);
  GLY['¡'] = GLY['!'].map(p => [p[0], 7 - p[1]]); GLY['¿'] = GLY['?'].map(p => [4 - p[0], 7 - p[1]]);
  GLY['♥'] = g('0e1f3e1f0e'); GLY['×'] = g('0028102800'); GLY['·'] = g('0000080000'); GLY['°'] = g('0002050200'); GLY['→'] = g('08082a1c08'); GLY['★'] = g('24147f1424'); GLY['✓'] = g('1020100804'); GLY['«'] = g('0814081400'); GLY['»'] = g('0814081400').map(p => [4 - p[0], p[1]]); GLY['←'] = g('081c2a0808'); GLY['↓'] = g('10207e2010'); GLY['—'] = GLY['-']; GLY['…'] = g('4000400040');
  for (const k in GLY) { const p = GLY[k]; let a = 9, b = -1; for (const q of p) { a = Math.min(a, q[0]); b = Math.max(b, q[0]); } GLY[k] = p.length ? { p: p.map(q => [q[0] - a, q[1]]), w: b - a + 1 } : { p, w: 2 }; }
})();
let X; // contexto activo
const _gc = {};
function glyph(ch, col) { const k = ch + col; if (_gc[k]) return _gc[k]; const g = GLY[ch] || GLY['?'], p = new Pix(Math.max(1, g.w), 10); for (const q of g.p) p.set(q[0], q[1] + 2, col); const c = p.cv(); c.gw = g.w; return _gc[k] = c; }
const textW = (s, sc = 1) => { let w = 0; for (const ch of String(s)) w += ((GLY[ch] || GLY['?']).w + 1) * sc; return w - sc; };
// cifras gruesas blancas con contorno negro
GLY['\u0001'] = { p: [[0, 1], [0, 2], [0, 5], [0, 6]], w: 1 };
const _tb = new Map(); // cifras ya compuestas, a resolución de pantalla (×3)
function TB(s, x, y, o = {}) {
  s = String(s).replace(/:/g, '\u0001').replace(/0/g, 'O'); const sc = o.sc || 1, k = [s, sc, o.c, o.sh, o.out].join('|'); let q = _tb.get(k);
  if (!q) {
    const w = [...s].reduce((a, ch) => a + ((GLY[ch] || GLY['?']).w + 3) * sc, 0) - sc, cv = document.createElement('canvas'), M = 6, R = 3; cv.width = Math.ceil(w + M * 2) * R; cv.height = Math.ceil(12 * sc + M * 2) * R; const g2 = cv.getContext('2d'); g2.imageSmoothingEnabled = false; g2.scale(R, R);
    const run = (dx, dy, c) => { let cx = M + dx; for (const ch of s) { const g = glyph(ch, c); for (let i = 0; i <= 1; i++) g2.drawImage(g, cx + i * sc, M + dy - 2 * sc, g.width * sc, 10 * sc); cx += (g.gw + 3) * sc; } };
    if (o.sh) run(1, 2, o.sh); if (o.out !== 0) for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) run(a, b, '#0d0912'); run(0, 0, o.c || '#fff');
    if (_tb.size > 300) _tb.clear(); q = { cv, w }; _tb.set(k, q);
  }
  if (o.al === 'r') x -= q.w; else if (o.al === 'c') x -= q.w >> 1; X.drawImage(q.cv, Math.floor(x) - 6, Math.floor(y) - 6, q.cv.width / 3, q.cv.height / 3); return q.w;
}
const _tt = new Map(); // frases ya compuestas: una frase, un dibujo
function T(s, x, y, col = '#4a2c3a', o = {}) {
  s = String(s); const sc = o.sc || 1; if (o.al === 'c') x -= Math.floor(textW(s, sc) / 2); else if (o.al === 'r') x -= textW(s, sc); x = Math.floor(x); y = Math.floor(y); if (!s) return;
  if (Number.isInteger(sc)) {
    const k = s + '|' + sc + '|' + col + '|' + (o.out || '') + '|' + (o.sh || ''); let q = _tt.get(k);
    if (!q) {
      let w = 0; for (const ch of s) w += ((GLY[ch] || GLY['?']).w + 1) * sc; const p = new Pix(w + 3, 11 * sc + 3), run = (dx, dy, c) => { let cx = 1 + dx; for (const ch of s) { const g = GLY[ch] || GLY['?']; for (const [a, b] of g.p) p.rect(cx + a * sc, 1 + dy + (b + 2) * sc, sc, sc, c); cx += (g.w + 1) * sc; } };
      if (o.out) for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) run(a, b, o.out); if (o.sh) run(0, 1, o.sh); run(0, 0, col);
      if (_tt.size > 700) { let n = 350; for (const z of _tt.keys()) { _tt.delete(z); if (!--n) break; } } _tt.set(k, q = p.cv());
    }
    X.drawImage(q, x - 1, y - 2 * sc - 1); return;
  }
  const run = (dx, dy, c) => { let cx = x + dx; for (const ch of s) { const g = glyph(ch, c); X.drawImage(g, cx, y + dy - 2 * sc, g.width * sc, 10 * sc); cx += (g.gw + 1) * sc; } };
  if (o.out) for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) run(a, b, o.out);
  if (o.sh) run(0, 1, o.sh);
  run(0, 0, col);
}
function wrap(s, w) { const out = []; for (const par of String(s).split('\n')) { let l = ''; for (const wd of par.split(' ')) { const n = l ? l + ' ' + wd : wd; if (textW(n) > w && l) { out.push(l); l = wd; } else l = n; } out.push(l); } return out; }

/* ---- entrada ---- */
const keys = {}, just = {}, mouse = { x: 0, y: 0, down: false, click: false, rclick: false, wheel: 0 };
let VW = 480, VH = 270, SC = 3, typed = '';
function initInput(cv) {
  addEventListener('keydown', e => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (!keys[k]) just[k] = true; keys[k] = true; if (e.key.length === 1 && !e.ctrlKey) typed += e.key; if (e.key === 'Backspace') typed += '\b'; if (['Tab', ' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Backspace', '/', "'"].includes(e.key)) e.preventDefault(); AU.start(); });
  addEventListener('keyup', e => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; keys[k] = false; });
  addEventListener('blur', () => { for (const k in keys) keys[k] = false; mouse.down = false; });
  const mv = e => { mouse.x = e.clientX * devicePixelRatio / SC; mouse.y = e.clientY * devicePixelRatio / SC; };
  cv.addEventListener('mousemove', mv);
  cv.addEventListener('mousedown', e => { mv(e); AU.start(); if (e.button === 0) { mouse.down = true; mouse.click = true; } if (e.button === 2) mouse.rclick = true; });
  addEventListener('mouseup', e => { if (e.button === 0) mouse.down = false; });
  cv.addEventListener('contextmenu', e => e.preventDefault());
  cv.addEventListener('wheel', e => { mouse.wheel += Math.sign(e.deltaY); e.preventDefault(); }, { passive: false });
}
function endInput() { for (const k in just) delete just[k]; mouse.click = mouse.rclick = false; mouse.wheel = 0; typed = ''; }

/* ---- audio sintetizado ---- */
const AU = {
  ctx: null, mv: .5, sv: .6, mode: 'day', step: 0, next: 0,
  start() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    const c = this.ctx = new A(); this.mus = c.createGain(); this.sfxg = c.createGain(); this.mus.connect(c.destination); this.sfxg.connect(c.destination);
    const dl = c.createDelay(1), fb = c.createGain(); dl.delayTime.value = .33; fb.gain.value = .3; this.mus.connect(dl); dl.connect(fb); fb.connect(dl); fb.connect(c.destination);
    this.vol(); this.next = c.currentTime + .1; setInterval(() => this.tick(), 60);
  },
  vol() { if (this.ctx) { this.mus.gain.value = this.mv * .35; this.sfxg.gain.value = this.sv * .5; } },
  tone(f, t, d, type, v, dst, f2) { const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(dst); o.start(t); o.stop(t + d + .02); },
  noise(t, d, v, fq) { const c = this.ctx; if (!this.nb) { this.nb = c.createBuffer(1, c.sampleRate, c.sampleRate); const a = this.nb.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = R() * 2 - 1; } const s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(); s.buffer = this.nb; f.type = 'bandpass'; f.frequency.value = fq; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f); f.connect(g); g.connect(this.sfxg); s.start(t, R() * .5, d + .02); },
  // música generativa: progresión de acordes + melodía pentatónica que se repite con variaciones
  tick() {
    const c = this.ctx; if (c.currentTime > this.next + 1) this.next = c.currentTime + .05;
    while (this.next < c.currentTime + .2) {
      const M = { day: [.21, 60, [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]], [0, 2, 4, 7, 9, 12, 14, 16]], town: [.17, 65, [[0, 4, 7], [5, 9, 12], [2, 5, 9], [7, 11, 14]], [0, 2, 4, 5, 7, 9, 12, 14]], night: [.34, 57, [[0, 3, 7], [8, 12, 15], [3, 7, 10], [10, 14, 17]], [0, 3, 5, 7, 10, 12, 15, 17]], cave: [.38, 50, [[0, 3, 7], [1, 5, 8], [0, 3, 7], [-2, 2, 5]], [0, 1, 3, 7, 8, 12, 13, 15]], boss: [.13, 48, [[0, 3, 7], [1, 5, 8], [3, 7, 10], [1, 5, 8]], [0, 1, 3, 6, 7, 12, 13, 15]] }[this.mode];
      const s = this.step++, t = this.next, bar = Math.floor(s / 8), ch = M[2][bar % 4], b = s % 8, hz = n => 440 * Math.pow(2, (M[1] + n - 69) / 12), rest = (bar >> 3) % 4 === 3;
      if (b === 0) { this.tone(hz(ch[0] - 12), t, M[0] * 7, 'triangle', .3, this.mus); }
      if (b === 4) this.tone(hz(ch[2] - 12), t, M[0] * 3, 'triangle', .2, this.mus);
      if (b % 2 === 0 || this.mode === 'boss') this.tone(hz(ch[(s >> 1) % 3]), t, M[0] * 3, 'sine', .13, this.mus);
      const h = hash(b, bar % 4 + ((bar >> 2) % 3) * 7, 77); if (!rest && h < (this.mode === 'cave' ? .25 : .55)) { const i = Math.floor(hash(b + bar % 8 * 8, 3, 5 + (bar >> 5)) * 8); this.tone(hz(M[3][i] + 12), t, M[0] * 4, 'triangle', .17, this.mus); this.tone(hz(M[3][i] + 24), t, M[0] * 1.5, 'sine', .04, this.mus); }
      this.next += M[0];
    }
  },
};
function sfx(n, k = 1) {
  if (!AU.ctx) return; const t = AU.ctx.currentTime, d = AU.sfxg, q = (f, dt, l, ty, v, f2) => AU.tone(f * k, t + dt, l, ty, v, d, f2 && f2 * k), z = (dt, l, v, f) => AU.noise(t + dt, l, v, f);
  switch (n) {
    case 'chop': z(0, .09, .9, 500); q(140, 0, .1, 'square', .18, 70); break;
    case 'mine': z(0, .06, .8, 2600); q(900, 0, .07, 'square', .12, 500); break;
    case 'dig': z(0, .12, .8, 320); break;
    case 'water': for (let i = 0; i < 5; i++) q(500 + R() * 600, i * .04, .07, 'sine', .15, 900 + R() * 400); break;
    case 'swing': z(0, .1, .35, 1400); break;
    case 'hit': q(220, 0, .12, 'square', .25, 80); z(0, .08, .6, 900); break;
    case 'hurt': q(320, 0, .2, 'sawtooth', .25, 90); break;
    case 'pick': q(660, 0, .07, 'square', .13); q(990, .06, .1, 'square', .13); break;
    case 'coin': q(1180, 0, .06, 'square', .12); q(1570, .06, .2, 'square', .12); break;
    case 'click': q(700, 0, .04, 'square', .1); break;
    case 'open': q(300, 0, .08, 'triangle', .3, 500); break;
    case 'no': q(180, 0, .15, 'square', .15, 130); break;
    case 'craft': q(520, 0, .08, 'triangle', .3); q(660, .08, .08, 'triangle', .3); q(1040, .16, .18, 'triangle', .3); break;
    case 'level': [0, 4, 7, 12, 16].forEach((s, i) => q(523 * Math.pow(2, s / 12), i * .09, .25, 'triangle', .3)); break;
    case 'eat': z(0, .06, .6, 700); z(.12, .06, .6, 800); z(.24, .06, .6, 650); break;
    case 'door': z(0, .08, .5, 260); q(130, 0, .12, 'triangle', .3, 90); break;
    case 'magic': for (let i = 0; i < 8; i++) q(600 + i * 180, i * .04, .2, 'sine', .14); break;
    case 'talk': q(420 + R() * 160, 0, .035, 'square', .05); break;
    case 'step': z(0, .03, .08, 500); break;
    case 'thunder': z(0, 1.6, 1.2, 110); z(.1, .5, .8, 220); break;
    case 'bite': q(880, 0, .08, 'square', .2); q(1320, .09, .15, 'square', .2); break;
    case 'die': q(400, 0, .3, 'square', .2, 60); break;
  }
}
