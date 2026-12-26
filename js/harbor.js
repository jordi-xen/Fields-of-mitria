'use strict';
/* ===== El puerto de Áurea: suelo, muelles, barcos, carga y ambiente ===== */

/* ---- paleta y trazo: madera cálida, contorno ciruela ---- */
const INK = '#2a1420';
const HW = { hi: '#f4c182', l: '#dd9c5c', a: '#c07c44', b: '#985832', c: '#703e28', d: '#4a2622' };
const IRON = { hi: '#a4b0c4', l: '#74809a', a: '#4c566e', b: '#343a50', c: '#232638' };
const AL = (c, a) => ((C(c) & 0xffffff) | a << 24) >>> 0; // color con transparencia
const portLit = () => G.night > .3 || !!(G.map && G.map.cave);
const onSea = () => !!(G.map && G.map.id === 'valle');

// dibuja una pieza aparte, con su contorno, y la pega
function part(p, x, y, w, h, f, ink = INK) { const q = new Pix(w, h); f(q); q.outline(ink); p.blit(q, x, y); return p; }
// tablas: v = verticales; cada una con su tono, canto claro, junta y veta
function boards(p, x, y, w, h, c, o = {}) {
  const s = o.s || 5, seed = o.seed || 1, L = o.v ? w : h, D = o.v ? h : w;
  for (let i = 0; i < L; i++) {
    const n = Math.floor(i / s), k = i % s, base = sh(c, (hash(n, seed, 71) - .5) * .3);
    for (let j = 0; j < D; j++) {
      let v = k === 0 ? sh(base, .26) : k === s - 1 ? sh(base, -.42) : base;
      if (k === 2 && hash(j >> 2, n + seed * 9, 72) < .22) v = sh(base, -.16);
      p.set(x + (o.v ? i : j), y + (o.v ? j : i), v);
    }
    if (k === 1 && s > 3) for (const j of [1, D - 2]) p.set(x + (o.v ? i : j), y + (o.v ? j : i), HW.d);
  }
}
// tejas de madera, por hileras desiguales
const shingle = (x, y, c, seed = 1) => { const r = Math.floor(y / 5), k = ((y % 5) + 5) % 5, q = x + (r & 1) * 4 + 400, n = Math.floor(q / 7), b = sh(c, (hash(n, r, seed) - .5) * .34); return k === 4 ? sh(b, -.45) : q % 7 === 0 ? sh(b, -.3) : k === 0 ? sh(b, .24) : b; };
function ptext(p, s, x, y, c) { for (const ch of s) { const g = GLY[ch] || GLY['?']; for (const q of g.p) p.set(x + q[0], y + q[1], c); x += g.w + 1; } return x; }
function stamp(p, x, y, rows, c) { rows.forEach((r, j) => [...r].forEach((q, i) => { if (q === '#') p.set(x + i, y + j, c); })); }
const MARK = {
  farol: ['...#...', '..###..', '.#...#.', '.#.#.#.', '.#.#.#.', '.#####.', '..###..'],
  pino: ['...#...', '..###..', '...#...', '.#####.', '..###..', '#######', '...#...'],
  pez: ['..###..#', '.#####.#', '##.#####', '.#####.#', '..###..#'],
  ancla: ['...#...', '..#.#..', '...#...', '.#####.', '...#...', '#..#..#', '.#####.'],
  ojo: ['..###..', '.#...#.', '#.###.#', '#.###.#', '.#...#.', '..###..'],
  luna: ['..###', '.##..', '##...', '##...', '.##..', '..###'],
};
function fishy(p, x, y, c, f = 1) { p.ell(x, y, 4, 2, c); for (const [i, j] of [[5, -2], [5, -1], [4, 0], [5, 1], [5, 2], [6, -2], [6, 2]]) p.set(x + i * f, y + j, sh(c, -.22)); p.set(x - 2 * f, y - 1, INK); p.rect(x - 1, y + 1, 3, 1, sh(c, .5)); }
const SILVER = ['#8fb4cc', '#e08a7a', '#7fa0d4', '#a8c4c0'];

/* ---- carga ---- */
// w ancho, d fondo de la tapa, h frente; o: st sello, op contenido, x aspa
function crateP(w, d, h, c, o = {}) {
  const up = o.op ? 7 : 0, p = new Pix(w + 2, d + h + 2 + up), y0 = 1 + up, f = y0 + d;
  boards(p, 1, y0, w, d, sh(c, .2), { s: 4, seed: w + h }); p.rect(1, y0, w, 1, sh(c, .55));
  if (o.op) p.rect(3, y0 + 1, w - 4, d - 1, '#3a1c24');
  boards(p, 1, f, w, h, sh(c, -.14), { s: 5, seed: w * 3 + h });
  const lt = sh(c, .14), dk = sh(c, -.42);
  if (o.x) { p.line(4, f + h - 4, w - 3, f + 4, dk, 4); p.line(4, f + h - 5, w - 3, f + 3, lt, 3); }
  for (const x of [1, w - 2]) { p.rect(x, f, 3, h, lt); p.rect(x === 1 ? 4 : x - 1, f + 3, 1, h - 6, dk); }
  p.rect(1, f, w, 3, lt); p.rect(1, f, w, 1, sh(c, .5)); p.rect(4, f + 3, w - 6, 1, dk); p.rect(1, f + h - 3, w, 3, lt); p.rect(1, f + h - 1, w, 1, dk);
  for (const x of [2, w - 1]) for (const y of [f + 1, f + h - 2]) p.set(x, y, HW.d);
  if (o.st) { const m = MARK[o.st]; stamp(p, 1 + (w - m[0].length >> 1), f + (h - m.length >> 1), m, o.ink || HW.d); }
  if (o.op) o.op(p, w, y0 + d - 1);
  return p.outline(INK);
}
const FILL = {
  fruta: c => (p, w, b) => { for (let j = 0; j < 2; j++) for (let i = 0; i < (w - 5) / 4; i++) { const x = 5 + i * 4 + (j ? 0 : 2), y = b - 4 + j * 3; if (x > w - 3) continue; p.ell(x, y, 2, 2, c); p.set(x - 1, y - 1, sh(c, .7)); if ((i + j) % 3 === 0) p.rect(x, y - 3, 2, 1, '#4a9a58'); } },
  peces: (p, w, b) => { for (let x = 3; x < w - 1; x += 3) { p.rect(x, b - 3 - (x & 1), 3, 4, '#dff4fc'); p.set(x, b - 3, '#ffffff'); p.set(x + 2, b - 1, '#a8d4ea'); } for (let i = 0; i < (w - 8) / 7; i++) { fishy(p, 7 + i * 7, b - 3 - (i & 1) * 2, SILVER[i % 4]); } },
  paja: (p, w, b) => { for (let i = 0; i < w; i++) { const x = 3 + hash(i, 1, 5) * (w - 6); p.line(x, b, x + (hash(i, 2, 5) - .5) * 7, b - 3 - hash(i, 3, 5) * 4, i % 3 ? '#e8bc5a' : '#fbe08c'); } p.rect(w / 2 - 2, b - 7, 5, 6, '#5a9a86'); p.rect(w / 2 - 1, b - 8, 3, 2, '#c8844a'); p.rect(w / 2 - 2, b - 7, 1, 5, '#a8dcc4'); },
};
OS.cajas = o => {
  const p = new Pix(46, 50), k = (o.v || 0) % 6, B = 49, put = (q, x, y) => p.blit(q, x, y - q.h);
  if (k === 0) { put(crateP(18, 6, 15, '#c8844a', { x: 1 }), 24, B); put(crateP(21, 6, 17, '#b8763e', { st: 'farol' }), 2, B); put(crateP(18, 5, 11, '#d8a05c', { op: FILL.fruta('#e8573a') }), 7, B - 21); }
  else if (k === 1) { put(crateP(26, 8, 22, '#a86c42', { st: 'pino', ink: '#f4d8a0' }), 1, B); put(crateP(16, 5, 11, '#6f9a94', { st: 'pez', ink: '#e8f4e0' }), 27, B); part(p, 6, 8, 18, 14, q => { q.ell(8, 8, 6, 3, '#e8c890'); q.ell(8, 6, 6, 3, '#d8b070'); q.ell(8, 5, 6, 3, '#f0d8a4'); q.ell(8, 5, 2, 1, '#8a5a3a', 1); }); }
  else if (k === 2) { put(crateP(20, 8, 9, '#5f94a8', { op: FILL.peces }), 23, B); put(crateP(20, 8, 9, '#c8844a', { op: FILL.peces }), 1, B); put(crateP(20, 8, 9, '#d8a05c', { op: FILL.peces }), 11, B - 14); }
  else if (k === 3) part(p, 1, 9, 44, 41, q => { const c = '#6f8a5a'; for (let x = 1; x < 43; x++) { const u = (x - 21.5) / 21, t = 7 + Math.pow(Math.abs(u), 3) * 11 + Math.sin(x * .33) * 1.2 + (x > 23 ? 5 : 0), b = 37 + ((x >> 2) % 3); for (let y = Math.round(t); y < b; y++) { const f = Math.sin(x * .7 + y * .06); q.set(x, y, y < t + 2 ? sh(c, .4) : sh(c, (f > .6 ? .14 : f < -.6 ? -.24 : 0) - Math.max(0, u) * .16 - (y - t) * .006)); } } for (const x of [11, 31]) for (let y = 4; y < 38; y++) if (q.get(x, y)) { q.set(x, y, y & 2 ? '#e8cc90' : '#b08a54'); q.set(x + 1, y, HW.c); } for (let x = 1; x < 43; x++) { const y = 23 + Math.round(Math.sin(x * .15) * 1.5); q.set(x, y, x & 2 ? '#e8cc90' : '#b08a54'); q.set(x, y + 1, HW.c); } q.rect(17, 13, 8, 7, '#a8b070'); for (let i = 0; i < 8; i += 2) { q.set(17 + i, 12, '#f4e8c0'); q.set(17 + i, 20, '#f4e8c0'); } });
  else if (k === 4) { put(crateP(20, 9, 10, '#d8a05c', { op: FILL.fruta('#f6a52e') }), 1, B); put(crateP(20, 9, 10, '#c8844a', { op: FILL.fruta('#a8c848') }), 23, B); put(crateP(19, 8, 12, '#b8763e', { op: FILL.paja }), 12, B - 15); }
  else { put(crateP(17, 6, 14, '#8a5c7c', { st: 'luna', ink: '#fbe6a8' }), 26, B); put(crateP(22, 7, 19, '#c8844a', { st: 'ojo' }), 2, B); }
  return p;
};
const barV = o => o.v !== undefined ? o.v : onSea() ? hash(o.x, o.y, 91) * 4 | 0 : hash(o.x, o.y, 91) > .6 ? 3 : 0;
OS.barrel = o => {
  const p = new Pix(22, 30), k = barV(o), y0 = 8, y1 = 28, cx = 10.5;
  for (let y = y0; y < y1; y++) {
    const t = (y - y0) / (y1 - y0), hw = 7 + Math.sin(t * Math.PI) * 2.1, hoop = [2, 3, 8, 14, 17, 18].includes(y - y0);
    for (let x = Math.round(cx - hw); x <= cx + hw; x++) { const u = (x - cx) / hw, s = Math.asin(clamp(u, -1, 1)) * 2.6 + 9, n = Math.floor(s), b = hoop ? IRON.a : sh(HW.a, (hash(n, 3, k + 20) - .5) * .24); let v = s - n < .24 && !hoop ? sh(b, -.4) : b; v = sh(v, u < -.72 ? -.06 : u < -.3 ? .26 : u > .72 ? -.42 : u > .35 ? -.2 : 0); if (y > y1 - 3) v = sh(v, -.18); p.set(x, y, v); }
  }
  p.ell(cx, y0, 7, 3, HW.b, 1); p.ell(cx, y0 - .4, 6, 2.2, k === 1 ? '#3f9fd0' : k === 2 ? '#3a1c24' : HW.l, 1);
  if (k === 0 || k === 3) { for (const x of [7, 11, 15]) p.rect(x, y0 - 2, 1, 4, HW.b); p.rect(6, y0 - 2, 8, 1, HW.hi); }
  if (k === 1) { p.rect(7, y0 - 1, 5, 1, '#b8ecff'); p.poly([[11, 1], [16, 0], [14, 5], [13, 8], [11, 8]], '#e08a7a'); p.poly([[8, 1], [12, 4], [12, 7]], '#c86a60'); p.rect(10, y0 + 1, 6, 1, '#e8fbff'); }
  if (k === 2) for (const [x, y, c] of [[7, 7, '#e8573a'], [14, 7, '#f0a03a'], [10, 5, '#e8573a'], [11, 8, '#c8d050']]) { p.ell(x, y, 2, 2, c); p.set(x - 1, y - 1, '#fff0c0'); }
  if (k === 3) { part(p, 7, 20, 9, 8, q => { q.rect(3, 1, 3, 3, '#e8b84a'); q.rect(2, 3, 5, 2, '#c8902e'); q.rect(4, 5, 2, 1, '#e8b84a'); }); p.set(11, 29, '#7ad0fa'); }
  return p.outline(INK);
};

/* ---- piezas del muelle ---- */
OS.bolardo = o => {
  const p = new Pix(20, 22), i = '#4a4e68'; p.ell(9.5, 18, 7, 3, sh(i, -.3), 1); p.ell(9.5, 17, 6, 2, i, 1); p.rect(6, 7, 8, 11, i); p.rect(6, 7, 2, 11, sh(i, .3)); p.rect(12, 7, 2, 11, sh(i, -.3)); p.ell(9.5, 5, 7, 4, i, 1); p.ell(9, 4, 5, 2, sh(i, .34), 1); p.rect(6, 3, 3, 1, '#d0d8ec');
  for (const [y, s] of [[10, 0], [12, 1], [14, 0]]) for (let x = 5; x < 15; x++) p.set(x, y, (x + s) % 3 ? '#e8cc90' : '#a87e4c'), p.set(x, y + 1, '#8a6240');
  p.line(14, 14, 17, 19, '#e8cc90'); p.set(16, 18, '#a87e4c'); return p.outline(INK);
};
OS.redes = o => {
  const p = new Pix(50, 46), v = (o.x || 0) & 1;
  for (const x of [5, 41]) { p.line(x - 3, 43, x + 3, 5, HW.c, 3); p.line(x + 4, 43, x - 2, 5, HW.b, 3); p.line(x + 3, 42, x - 3, 5, HW.l); }
  p.rect(1, 7, 47, 4, HW.b); p.rect(1, 7, 47, 1, HW.hi); p.rect(1, 10, 47, 1, HW.c);
  const nc = v ? '#86c4b4' : '#e0c088'; for (let x = 7; x < 42; x++) { const u = (x - 24) / 17, b = 33 - Math.abs(Math.sin(x * .2)) * 5 - u * u * 3; for (let y = 10; y < b; y++) { const w = y + Math.sin(x * .2) * 2 | 0; if ((x + w) % 5 === 0 || (x - w + 100) % 5 === 0) p.set(x, y, nc); else if (((x * 3 + w) % 17) === 0) p.set(x, y, sh(nc, -.5)); } if (x % 6 === 1) { p.ell(x, b, 2, 2, x % 12 === 1 ? '#e8573a' : '#fbe8c0'); } }
  part(p, 11, 14, 14, 13, q => { stamp(q, 2, 1, ['....#....', '...###...', '#########', '.#######.', '..#####..', '.###.###.', '.#.....#.'], '#f08a4a'); q.rect(6, 3, 1, 3, '#ffd098'); });
  part(p, 28, 17, 11, 17, q => { q.ell(5, 7, 2.6, 5, SILVER[v ? 1 : 0]); q.poly([[2, 14], [8, 14], [5, 10]], SILVER[2]); q.set(4, 4, INK); });
  return p.outline(INK);
};
OS.nasas = () => {
  const p = new Pix(44, 38), pot = (x, y, c) => part(p, x, y, 24, 20, q => { for (let j = 2; j < 18; j++) for (let i = 1; i < 22; i++) { const u = (i - 11.5) / 10.5, t = 2 + (1 - Math.sqrt(Math.max(0, 1 - u * u))) * 11; if (j < t) continue; const bar = i % 5 === 1 || j === 17 || j < t + 1.6 || j === 10; q.set(i, j, bar ? (j < t + 1.6 ? sh(c, .3) : c) : (i + j) % 3 ? '#4a2a2c' : '#8a6a4a'); } q.ell(12, 12, 3, 3, '#2a1420', 1); q.ell(12, 12, 4, 4, 0, 1); for (let a = 0; a < 16; a++) q.set(12 + Math.cos(a / 16 * TAU) * 4, 12 + Math.sin(a / 16 * TAU) * 4, '#f0d8a4'); q.ell(12, 12, 3, 3, '#2a1420', 1); });
  pot(1, 17, HW.a); pot(19, 18, HW.l); pot(9, 2, HW.a);
  part(p, 30, 5, 12, 14, q => { q.ell(5, 7, 4, 4, '#e8573a'); q.rect(1, 6, 9, 2, '#fff0d8'); q.rect(5, 1, 1, 3, HW.b); }); return p;
};
OS.cuerda = () => { const p = new Pix(24, 18); for (let k = 0; k < 4; k++) { const y = 13 - k * 2; for (let a = 0; a < 60; a++) { const t = a / 60 * TAU, x = 11 + Math.cos(t) * (9 - k * .8), yy = y + Math.sin(t) * (3.6 - k * .3); p.set(x, yy, a % 4 < 2 ? '#f0d8a0' : '#c89c60'); p.set(x, yy + 1, '#94683e'); } } p.ell(11, 7, 4, 1.5, '#4a2a2c', 1); p.line(17, 14, 22, 15, '#c89c60', 2); return p.outline(INK); };
OS.ancla = () => {
  const p = new Pix(48, 64); ashlar(p, 5, 48, 38, 13, '#b8a8a8', 4); p.rect(3, 46, 42, 4, '#dccfc8'); p.rect(3, 46, 42, 1, '#fbf0e4'); p.rect(3, 61, 42, 2, '#8a7a84');
  part(p, 6, 1, 36, 47, q => { const a = IRON.a, l = IRON.hi, d = IRON.b; q.ell(17.5, 6, 5, 5, a); q.ell(17.5, 6, 2, 2, 0, 1); q.rect(15, 10, 6, 30, a); q.rect(15, 10, 2, 30, l); q.rect(20, 10, 1, 30, d); q.rect(7, 14, 22, 4, HW.b); q.rect(7, 14, 22, 1, HW.hi); for (let i = 0; i <= 30; i++) { const t = Math.PI * (.06 + i / 30 * .88), x = 17.5 + Math.cos(t) * 14, y = 26 + Math.sin(t) * 15; q.rect(x - 2, y - 2, 4, 4, x > 24 ? d : a); q.set(x - 1, y - 2, l); } for (const s of [-1, 1]) q.poly([[17.5 + s * 16, 18], [17.5 + s * 9, 28], [17.5 + s * 17, 29]], s < 0 ? IRON.l : d); });
  for (let i = 0; i < 26; i++) { const y = 14 + i * 1.3, x = 24 + Math.sin(i * .42) * 7; p.rect(x, y, 3, 2, i % 3 ? '#e8cc90' : '#a87e4c'); p.rect(x, y + 2, 3, 1, '#8a6240'); }
  for (const [x, c] of [[6, '#ff8aa8'], [12, '#ffe07a'], [34, '#ffffff'], [40, '#ff8aa8']]) { p.ell(x, 45, 3, 2, '#3f9a68'); p.ell(x, 42, 2, 2, c); p.set(x, 42, '#d8703a'); }
  p.rect(17, 53, 15, 5, '#e8b84a'); p.rect(17, 53, 15, 1, '#ffe8a0'); p.rect(19, 55, 11, 1, '#8a5a2a'); return p.outline(INK);
};
OS.carrito = () => {
  const p = new Pix(54, 62), c = '#e0604a'; for (const x of [8, 43]) { p.rect(x, 14, 3, 30, HW.b); p.rect(x, 14, 1, 30, HW.hi); }
  part(p, 3, 30, 48, 20, q => { boards(q, 1, 8, 46, 11, '#4f8f9a', { s: 5, seed: 4 }); q.rect(1, 8, 46, 2, '#8fc8c8'); for (let x = 2; x < 46; x += 3) { q.rect(x, 4 - (x & 1), 3, 5, '#e4f6fc'); q.set(x, 4, '#fff'); q.set(x + 2, 7, '#a8d4ea'); } for (let i = 0; i < 5; i++) fishy(q, 8 + i * 8, 4 + (i & 1), SILVER[i % 4]); });
  part(p, 17, 40, 20, 9, q => { q.rect(1, 1, 18, 7, '#fbeac8'); ptext(q, 'PEZ', 3, 1, '#a83a3a'); });
  for (const x of [13, 40]) part(p, x - 8, 45, 17, 17, q => { q.ell(8, 8, 7, 7, HW.c, 1); q.ell(8, 8, 5, 5, '#fbdca0', 1); for (let a = 0; a < 4; a++) { const t = a / 4 * Math.PI; q.line(8 - Math.cos(t) * 5, 8 - Math.sin(t) * 5, 8 + Math.cos(t) * 5, 8 + Math.sin(t) * 5, HW.b); } q.ell(8, 8, 1.5, 1.5, '#e8b84a', 1); });
  part(p, 1, 1, 52, 20, q => { for (let x = 1; x < 51; x++) { const s = (x - 1) / 8 & 1, u = Math.abs(x - 25.5) / 25, t = 3 + u * u * 4, b = 14 + ((x - 1) % 8 > 0 && (x - 1) % 8 < 7 ? 3 : 1), k = s ? c : '#fff4e0'; for (let y = Math.round(t); y < b; y++) q.set(x, y, y < t + 2 ? sh(k, .35) : y > 12 ? sh(k, -.24) : y === 12 ? sh(k, -.4) : sh(k, u > .7 && x > 25 ? -.14 : 0)); } });
  return p.outline(INK);
};
OS.pinom = o => { const p = new Pix(34, 56), rp = RAMPS.pine[o.sea || 0].map(C); p.rect(15, 38, 4, 8, '#7c482c'); crown(p, 17, 3, [[9, 5], [18, 9], [28, 12], [37, 14]], rp, { sharp: 1, amp: 3, sd: 3, lw: 5, droop: 5 }); part(p, 6, 40, 23, 15, q => { for (let y = 1; y < 14; y++) for (let x = 1 + (y >> 3); x < 21 - (y >> 3); x++) { const h = y === 3 || y === 10; q.set(x, y, y === 1 ? HW.hi : h ? IRON.a : x % 5 === 0 ? HW.c : x < 6 ? HW.l : x > 16 ? HW.b : HW.a); } }); return p.outline(INK); };
OS.catal = () => { const p = new Pix(28, 40); p.rect(5, 36, 15, 3, IRON.b); p.rect(5, 36, 15, 1, IRON.l); p.poly([[11, 18], [14, 18], [16, 37], [9, 37]], IRON.a); p.rect(11, 18, 1, 18, IRON.hi); part(p, 1, 1, 26, 22, q => { q.line(4, 16, 21, 6, '#c8902e', 7); q.line(3, 14, 19, 4, '#ffe08a', 2); q.line(6, 18, 22, 8, '#94602a', 1); q.ell(22, 6, 3, 4, '#8a5a2a', 1); q.ell(22.5, 6, 2, 3, '#9ae0f4', 1); q.rect(1, 14, 4, 5, IRON.b); }); p.rect(10, 24, 5, 6, '#e8573a'); p.rect(12, 25, 1, 3, INK); return p.outline(INK); };
OS.boya = o => { const p = new Pix(24, 40), c = o.c || '#e8573a', w = 31; p.poly([[8, 12], [14, 12], [18, 27], [4, 27]], c); p.poly([[8, 12], [10, 12], [8, 27], [4, 27]], sh(c, .3)); p.rect(5, 18, 12, 4, '#fff4e0'); p.ell(11, 27, 9, 4, c); p.rect(3, 26, 16, 1, sh(c, .5)); p.rect(8, 5, 7, 7, IRON.b); p.rect(9, 6, 5, 5, o.on ? '#fff0a0' : '#ffd878'); p.rect(7, 4, 9, 2, IRON.a); p.rect(11, 1, 1, 3, IRON.l); p.outline(INK); return mirror(p, w, 8); };

/* ---- faroles y guirnaldas ---- */
function farolP(p, x, y, on, c = IRON.a) { p.rect(x + 2, y, 5, 1, sh(c, .3)); p.rect(x + 1, y + 1, 7, 2, c); p.rect(x, y + 3, 9, 1, sh(c, -.3)); p.rect(x + 1, y + 4, 7, 8, on ? '#ffd870' : '#f4dca4'); p.rect(x + 2, y + 5, 2, 6, on ? '#fffbe0' : '#fff6dc'); p.rect(x + 4, y + 7, 2, 4, on ? '#ff9a3a' : '#e8a860'); p.rect(x + 1, y + 4, 1, 8, c); p.rect(x + 7, y + 4, 1, 8, c); p.rect(x, y + 12, 9, 2, c); p.rect(x, y + 12, 9, 1, sh(c, .34)); }
OS.clamp = o => {
  const p = new Pix(36, 64), i = '#3f5468', l = sh(i, .32), d = sh(i, -.34); p.rect(15, 14, 5, 42, i); p.rect(15, 14, 1, 42, l); p.rect(19, 14, 1, 42, d);
  for (const y of [22, 40]) { p.rect(14, y, 7, 3, i); p.rect(14, y, 7, 1, l); } p.poly([[14, 48], [20, 48], [24, 60], [10, 60]], i); p.line(13, 50, 11, 59, l); p.rect(8, 59, 19, 4, d); p.rect(8, 59, 19, 1, l);
  p.rect(5, 17, 26, 2, i); p.rect(5, 16, 26, 1, l); for (const s of [-1, 1]) for (let a = 0; a < 9; a++) { const t = a / 8 * Math.PI; p.rect(17 + s * (6 + Math.cos(t) * 3), 19 + Math.sin(t) * 4, 1, 2, i); }
  for (const x of [1, 26]) farolP(p, x, 2, o.on, i); p.rect(16, 9, 3, 7, i); p.ell(17, 7, 2, 2, '#e8b84a');
  part(p, 19, 25, 12, 20, q => { const c = o.pc || '#c8485a'; q.rect(0, 1, 11, 1, HW.l); q.poly([[1, 2], [10, 2], [10, 17], [5.5, 13], [1, 17]], c); q.rect(1, 2, 2, 14, sh(c, .25)); stamp(q, 2, 4, MARK.farol.map(r => r), '#ffe8a8'); });
  return p.outline(INK);
}; wOn('clamp', () => ({ on: portLit() }));
OS.pfarol = o => {
  const p = new Pix(26, 58), m = q => { const w = 5; q.rect(3, 6, w, 50, HW.a); q.rect(3, 6, 1, 50, HW.hi); q.rect(7, 6, 1, 50, HW.c); q.rect(2, 4, 7, 3, HW.b); q.rect(3, 3, 5, 1, HW.hi); for (const y of [15, 28, 47]) q.rect(4, y, 2, 1, HW.c); for (const y of [38, 40, 42]) for (let x = 2; x < 9; x++) { q.set(x, y, x % 3 ? '#f0d8a0' : '#a87e4c'); q.set(x, y + 1, '#8a6240'); } q.line(7, 18, 13, 11, HW.b, 2); q.rect(7, 9, 14, 3, HW.b); q.rect(7, 9, 14, 1, HW.hi); q.rect(17, 12, 1, 3, IRON.l); farolP(q, 13, 15, o.on); };
  m(p); p.outline(INK); return o.r ? p.flip() : p;
}; wOn('pfarol', () => ({ on: portLit() }));
OS.guirn = o => {
  const W = o.w * 16, p = new Pix(W, 64), a = 8, b = W - 8, at = x => { const u = (x - a) / (b - a) * 2 - 1; return 18 + (1 - u * u) * 13; }, cs = ['#ff8a5a', '#ffd860', '#7ad8b0', '#ff9ac0', '#8ac0ff'];
  for (let x = a; x <= b; x++) p.set(x, at(x), HW.d); let k = 0; for (let x = a + 9; x < b - 5; x += 9, k++) { const y = Math.round(at(x)), c = cs[k % 5]; if (k & 1) { const q = new Pix(9, 11); q.rect(3, 1, 3, 2, IRON.b); q.ell(4, 5, 2, 2, c, 1); q.set(3, 4, '#fff'); if (o.on) q.ell(4, 5, 1, 1, '#fffbe0', 1); q.outline(INK); if (o.on) for (let j = 0; j < 11; j++) for (let i = 0; i < 9; i++) if (!q.get(i, j) && Math.hypot(i - 4, j - 5) < 5) q.set(i, j, AL(c, 70)); p.blit(q, x - 4, y - 1); } else part(p, x - 4, y, 9, 10, q => q.poly([[1, 1], [7, 1], [4, 8]], c)); } return p;
}; wOn('guirn', () => ({ on: portLit() }));
OS.arco = o => {
  const p = new Pix(76, 72); for (const x of [6, 64]) { p.rect(x, 14, 6, 56, HW.a); p.rect(x, 14, 1, 56, HW.hi); p.rect(x + 5, 14, 1, 56, HW.c); for (const y of [22, 37, 58]) p.rect(x + 2, y, 2, 1, HW.c); for (const y of [48, 50, 52]) for (let i = -1; i < 7; i++) { p.set(x + i, y, i % 3 ? '#f0d8a0' : '#a87e4c'); p.set(x + i, y + 1, '#8a6240'); } p.ell(x + 2.5, 68, 5, 2, '#9a8c94'); }
  p.rect(2, 11, 72, 5, HW.b); p.rect(2, 11, 72, 1, HW.hi); p.rect(2, 15, 72, 1, HW.c); 
  for (const x of [20, 55]) p.rect(x, 16, 1, 5, '#e8cc90'); part(p, 12, 18, 52, 17, q => { boards(q, 1, 1, 50, 15, '#e0a860', { s: 5, seed: o.n || 1 }); const s = 'MUELLE ' + (o.n || 1), w = [...s].reduce((a, ch) => a + GLY[ch].w + 1, 0) - 1; ptext(q, s, 26 - (w >> 1), 5, '#5a2430'); });
  part(p, 28, 0, 20, 15, q => { q.ell(9.5, 7, 8, 6, '#fbe6b0', 1); q.ell(9.5, 7, 6, 4, '#3f7f8a', 1); stamp(q, 6, 4, MARK.ancla, '#fff4d0'); }); p.outline(INK); const f = new Pix(76, 78); f.blit(p, 0, 6); for (const x of [3, 61]) part(f, x, 1, 12, 17, q => farolP(q, 1, 1, o.on)); return f;
}; wOn('arco', () => ({ on: portLit() }));

/* ---- barcos ---- */
// reflejo ondulado bajo la línea de flotación
function mirror(p, wl, n) { for (let k = 0; k < n; k++) for (let x = 0; x < p.w; x++) { const c = p.get(Math.round(x + Math.sin(k * 1.5) * 1.6), wl - 1 - Math.round(k * 1.7)); if (c && !p.get(x, wl + k)) p.set(x, wl + k, AL(mix(c, '#1d5a94', .62), Math.round(170 * (1 - k / n)))); } return p; }
// casco de tablas: top y bot dan la borda y la quilla para cada u de 0 (popa) a 1 (proa)
function hull(p, x0, x1, top, bot, c, o = {}) {
  const trim = o.trim || '#fbe6bc';
  for (let x = x0; x <= x1; x++) { const u = (x - x0) / (x1 - x0), a = Math.round(top(u)), b = Math.round(bot(u)); for (let y = a; y <= b; y++) { const d = y - a, t = d / Math.max(1, b - a), n = Math.floor((d - 4) / 5), k = (d - 4) % 5; let v; if (d < 4) v = d === 0 ? sh(trim, .5) : d === 3 ? sh(trim, -.45) : trim; else { v = sh(c, (hash(n, o.seed || 1, 6) - .5) * .12 - t * .22 - (u > .8 ? (u - .8) * .9 : 0) + (u < .3 ? .05 : 0)); if (k === 4) v = sh(v, -.3); if (k === 0) v = sh(v, .16); if (k !== 4 && (x + n * 11) % 23 === 0) v = sh(v, -.26); if (b - y < 4) v = sh('#e8d4b0', b - y === 3 ? 0 : -.3); } p.set(x, y, v); } }
}
OS.velero = o => {
  const c = o.c || '#c8485a', p = new Pix(116, 134), WL = 122, mx = 55, em = { '#4a6ab0': 'luna', '#5a9a6a': 'pino' }[c] || 'farol';
  // jarcia y velas
  for (const [x, y] of [[12, 92], [110, 82]]) p.line(mx + 1, 6, x, y, '#7a5a4a');
  p.rect(mx - 2, 5, 5, 90, HW.a); p.rect(mx - 2, 5, 1, 90, HW.hi); p.rect(mx + 2, 5, 1, 90, HW.c); for (const y of [30, 60]) p.rect(mx - 2, y, 5, 2, '#e8cc90');
  part(p, 0, 0, 116, 100, q => { for (let y = 14; y < 82; y++) { const t = (y - 14) / 68, w = 5 + Math.pow(t, .8) * 31 + Math.sin(t * Math.PI) * 6; for (let i = 0; i < w; i++) { const u = i / w, seam = Math.round(y + Math.sin(u * 3) * 3) % 14 === 0; let v = sh('#fff2d8', u > .78 ? -.2 : u > .55 ? -.08 : u < .14 ? -.05 : .1); if (seam) v = sh(v, -.2); if (y > 78) v = c; q.set(mx - 4 - i, y, v); } } });
  part(p, 0, 0, 116, 100, q => { for (let y = 12; y < 80; y++) { const t = (y - 12) / 68, w = 1 + t * 41 - Math.sin(t * Math.PI) * 6, b = Math.floor((y + 2) / 11) & 1; for (let i = 0; i < w; i++) { const u = i / w, k = b ? c : '#fff2d8'; q.set(mx + 5 + i + t * 2, y, sh(k, u > .8 ? -.18 : u < .2 ? -.12 : .08)); } } });
  const m = MARK[em]; m.forEach((r, j) => [...r].forEach((h, i) => { if (h === '#') p.rect(mx - 26 + i * 2, 52 + j * 2, 2, 2, sh(c, -.08)); }));
  p.rect(mx - 17, 30, 8, 7, '#e8c898'); for (let i = 0; i < 8; i += 2) { p.set(mx - 17 + i, 29, HW.c); p.set(mx - 16 + i, 37, HW.c); } for (const y of [31, 34]) { p.set(mx - 18, y, HW.c); p.set(mx - 9, y, HW.c); }
  p.rect(mx - 42, 83, 44, 3, HW.b); p.rect(mx - 42, 83, 44, 1, HW.hi); p.outline(INK);
  // caseta de popa, casco y mascarón
  part(p, 12, 78, 32, 26, q => { boards(q, 3, 8, 26, 17, '#e8b878', { v: 1, s: 5 }); for (let y = 1; y < 9; y++) for (let x = 1; x < 31; x++) q.set(x, y, shingle(x, y, sh(c, -.12), 3)); q.rect(1, 1, 30, 1, sh(c, .4)); for (const x of [7, 18]) { q.rect(x - 1, 11, 8, 8, HW.d); q.rect(x, 12, 6, 6, o.on ? '#ffe28a' : '#8ad4e8'); q.rect(x, 12, 6, 2, o.on ? '#fff6c0' : '#c8f0f8'); q.rect(x + 3, 12, 1, 6, HW.d); } });
  part(p, 0, 0, 116, 124, q => { hull(q, 6, 109, u => 97 - Math.pow(Math.abs(u - .42) / .58, 2.2) * 13 + (u < .22 ? -2 : 0), u => u < .08 ? 121 - Math.pow((.08 - u) / .08, 2) * 16 : u > .66 ? 121 - Math.pow((u - .66) / .34, 1.7) * 34 : 121, c, { seed: c.charCodeAt(2) }); q.line(8, 106, 98, 105, '#ffd878'); for (const x of [26, 42, 58, 74]) { q.ell(x, 111, 4, 4, '#e8b84a', 1); q.ell(x, 111, 2.6, 2.6, o.on ? '#ffe28a' : '#5aa8c8', 1); q.set(x - 1, 110, '#e8fbff'); } });
  part(p, 100, 74, 16, 16, q => { farolP(q, 3, 1, o.on, '#c8902e'); });
  part(p, 85, 96, 13, 13, q => { q.ell(6, 6, 5, 5, '#fff4e0', 1); q.ell(6, 6, 2, 2, HW.c, 1); for (const [x, y] of [[6, 2], [6, 10], [2, 6], [10, 6]]) q.rect(x - 1, y - 1, 3, 3, '#e8573a'); });
  return mirror(p, WL, 12);
}; wOn('velero', () => ({ on: portLit() }));
OS.bote = o => {
  const c = o.c || '#4a90b8', p = new Pix(62, 44), WL = 34;
  part(p, 0, 0, 62, 36, q => {
    const T0 = u => 16 - Math.pow(Math.abs(u - .46) / .54, 2.4) * 7, B0 = u => u < .1 ? 33 - Math.pow((.1 - u) / .1, 2) * 8 : u > .72 ? 33 - Math.pow((u - .72) / .28, 1.7) * 18 : 33;
    for (let x = 4; x < 58; x++) { const u = (x - 3) / 55, a = T0(u) - Math.sin(u * Math.PI) * 7; for (let y = Math.round(a); y < T0(u) + 2; y++) q.set(x, y, y < a + 1.5 ? '#fbe6bc' : y < a + 3 ? sh(c, -.35) : (x % 9 < 2 ? HW.c : HW.d)); }
    for (const x of [15, 36]) { q.rect(x, 9, 7, 7, HW.a); q.rect(x, 9, 7, 2, HW.hi); q.rect(x, 15, 7, 1, HW.c); }
    hull(q, 2, 59, u => T0(u) + 1, B0, c, { seed: 5 });
  });
  part(p, 6, 0, 50, 18, q => { q.line(4, 14, 40, 3, HW.b, 2); q.line(4, 13, 40, 2, HW.hi); q.poly([[38, 1], [47, 0], [48, 4], [39, 6]], HW.l); });
  part(p, 23, 3, 13, 14, q => { if (hash(c.charCodeAt(1), c.charCodeAt(3), 2) > .5) { q.rect(2, 4, 8, 8, '#94a4b8'); q.rect(2, 4, 2, 8, '#d0dcec'); q.rect(1, 3, 10, 2, '#6a7890'); fishy(q, 5, 3, SILVER[1]); } else { q.ell(6, 9, 5, 3, '#e0c088'); q.ell(6, 7, 4, 3, '#f0d8a4'); q.ell(8, 6, 2, 2, '#e8573a'); } });
  part(p, 40, 17, 10, 10, q => stamp(q, 1, 1, MARK.pez.map(r => r.slice(0, 8)), '#fff4d8'), sh(c, -.5));
  return onSea() ? mirror(p, WL, 9) : p;
};
OS.barca = o => {
  const c = '#2f8f86', p = new Pix(84, 92), WL = 78;
  p.rect(60, 12, 2, 46, HW.b); p.line(61, 14, 78, 52, '#7a5a4a'); part(p, 61, 8, 16, 12, q => { q.poly([[1, 1], [14, 4], [1, 10]], '#e8b84a'); q.rect(3, 4, 4, 3, '#a83a3a'); }); p.outline(INK);
  part(p, 14, 10, 12, 24, q => { q.rect(2, 4, 8, 19, '#e8573a'); q.rect(2, 4, 2, 19, '#ff9a78'); q.rect(8, 4, 2, 19, '#a83a34'); q.rect(2, 9, 8, 4, '#fff4e0'); q.rect(1, 1, 10, 4, IRON.b); });
  part(p, 10, 28, 46, 36, q => { boards(q, 3, 8, 40, 27, '#f4dcae', { v: 1, s: 5, seed: 8 }); for (let y = 1; y < 10; y++) for (let x = 1; x < 45; x++) q.set(x, y, shingle(x, y, '#c8543e', 6)); q.rect(1, 1, 44, 1, '#ff9a78'); q.rect(1, 9, 44, 1, '#6a2a2c'); for (const x of [6, 19]) { q.rect(x - 1, 12, 12, 12, HW.c); q.rect(x, 13, 10, 10, o.on ? '#ffe28a' : '#7accdc'); q.rect(x, 13, 10, 3, o.on ? '#fff6c0' : '#c0f0f4'); q.rect(x + 5, 13, 1, 10, HW.c); q.line(x + 1, 21, x + 4, 17, '#f0ffff'); } q.rect(33, 13, 9, 22, HW.c); q.rect(34, 14, 7, 21, '#4a7ab0'); q.ell(37, 19, 2, 2, o.on ? '#ffe28a' : '#c0f0f4', 1); });
  part(p, 0, 0, 84, 80, q => { hull(q, 3, 80, u => 57 - Math.pow(Math.abs(u - .4) / .6, 2.4) * 11, u => u < .06 ? 77 - Math.pow((.06 - u) / .06, 2) * 9 : u > .74 ? 77 - Math.pow((u - .74) / .26, 1.8) * 26 : 77, c, { seed: 9 }); });
  for (const x of [16, 34, 52]) part(p, x - 5, 60, 12, 13, q => { q.ell(5.5, 6, 5, 5, '#4a4256', 1); q.ell(5.5, 6, 2, 2, sh(c, -.4), 1); q.rect(2, 3, 3, 1, '#8a8098'); });
  part(p, 60, 60, 12, 10, q => stamp(q, 2, 1, MARK.ancla, '#ffe8a8'), sh(c, -.5)); part(p, 62, 40, 12, 17, q => farolP(q, 1, 1, o.on, '#c8902e'));
  return mirror(p, WL, 11);
}; wOn('barca', () => ({ on: portLit() }));
// casco en reparación sobre borriquetas
OS.varado = () => {
  const p = new Pix(92, 72), c = '#d8a03a'; for (const x of [20, 62]) { p.line(x - 5, 69, x + 4, 48, HW.c, 4); p.line(x + 13, 69, x + 4, 48, HW.b, 4); p.rect(x - 4, 60, 17, 3, HW.b); p.rect(x - 4, 60, 17, 1, HW.hi); } p.outline(INK);
  part(p, 0, 4, 92, 56, q => { hull(q, 5, 86, u => 21 - Math.pow(Math.abs(u - .44) / .56, 2.2) * 13, u => u < .08 ? 49 - Math.pow((.08 - u) / .08, 2) * 12 : u > .68 ? 49 - Math.pow((u - .68) / .32, 1.7) * 30 : 49, c, { seed: 3 }); q.poly([[30, 29], [52, 28], [54, 39], [33, 41]], '#3a1c24'); for (const x of [36, 43, 50]) q.rect(x, 28, 2, 12, HW.a); q.poly([[56, 27], [69, 25], [69, 30], [56, 32]], '#f0c890'); q.set(58, 29, HW.d); q.set(67, 27, HW.d); for (let x = 10; x < 24; x++) for (let y = 30; y < 38 + (x % 4); y++) if (q.get(x, y)) q.set(x, y, '#5aa8a0'); });
  part(p, 70, 30, 20, 42, q => { q.line(3, 40, 9, 2, HW.a, 2); q.line(12, 40, 17, 2, HW.b, 2); for (let y = 8; y < 38; y += 7) q.rect(4 + (38 - y) * .14, y, 10, 2, HW.l); });
  part(p, 4, 56, 14, 14, q => { q.rect(2, 4, 10, 9, '#94a4b8'); q.rect(2, 4, 2, 9, '#dce8f4'); q.rect(1, 2, 12, 3, '#5aa8a0'); q.rect(8, 5, 3, 4, '#5aa8a0'); }); return p;
};

/* ---- grúa de madera y tienda de rarezas ---- */
OS.grua = o => {
  const p = new Pix(132, 122), B = 120; ashlar(p, 38, 106, 52, 14, '#a89aa4', 6); p.rect(36, 104, 56, 3, '#d4c8cc'); p.ell(64, 102, 24, 4, IRON.b, 1); p.ell(64, 101, 24, 3, IRON.a, 1); for (let x = 42; x < 88; x += 4) p.rect(x, 101, 2, 4, IRON.l);
  // contrapeso, mástil y pluma
  p.line(60, 50, 24, 58, HW.b, 5); p.line(60, 48, 24, 56, HW.l, 1); p.line(64, 18, 26, 54, '#b08a54'); p.line(66, 16, 116, 18, '#b08a54'); p.line(66, 24, 114, 20, '#7a5a4a');
  p.rect(60, 14, 8, 44, HW.a); p.rect(60, 14, 2, 44, HW.hi); p.rect(66, 14, 2, 44, HW.c); p.outline(INK);
  part(p, 0, 0, 132, 122, q => { q.line(66, 62, 116, 18, HW.b, 7); q.line(65, 58, 114, 15, HW.hi, 2); q.line(69, 64, 118, 21, HW.c, 1); for (const t of [.25, .5, .75]) { const x = lerp(66, 116, t), y = lerp(62, 18, t); q.line(x - 3, y - 3, x + 3, y + 4, IRON.a, 3); q.set(x - 1, y - 2, IRON.hi); } });
  part(p, 110, 8, 18, 18, q => { q.ell(8, 8, 7, 7, IRON.a); q.ell(8, 8, 4, 4, HW.l); q.ell(8, 8, 1.4, 1.4, IRON.c, 1); });
  part(p, 11, 52, 26, 24, q => { boards(q, 2, 2, 21, 20, HW.b, { s: 5, seed: 2 }); q.rect(2, 2, 21, 2, IRON.l); q.rect(2, 19, 21, 3, IRON.a); stamp(q, 9, 8, MARK.pino, '#f4d8a0'); });
  // cabina
  part(p, 42, 58, 46, 45, q => { boards(q, 3, 8, 39, 36, '#c8844a', { v: 1, s: 6, seed: 5 }); q.rect(3, 8, 39, 3, sh('#c8844a', -.45)); q.rect(6, 15, 17, 15, HW.d); q.rect(8, 17, 13, 11, o.on ? '#ffe28a' : '#8ad4e0'); q.rect(8, 17, 13, 3, o.on ? '#fff6c0' : '#d0f4f4'); q.rect(14, 17, 1, 11, HW.d); q.rect(8, 22, 13, 1, HW.d); q.rect(4, 30, 21, 3, HW.hi); q.line(27, 12, 36, 20, HW.l, 4); q.set(28, 13, HW.d); q.set(35, 19, HW.d); q.rect(28, 24, 11, 20, HW.d); q.rect(29, 25, 9, 19, '#4f8f9a'); q.rect(29, 25, 2, 19, '#8fc8c8'); q.rect(35, 34, 2, 2, '#ffe08a'); });
  part(p, 34, 42, 62, 28, q => { for (let y = 1; y < 25; y++) { const e = Math.round((1 - y / 25) * 14), sag = Math.round(Math.sin(y) * .6); for (let x = 1 + e + sag; x < 60 - e; x++) q.set(x, y + (x % 7 === 3 && y > 22 ? 1 : 0), shingle(x, y, '#b8503c', 4)); } q.rect(15, 1, 31, 2, '#f08a68'); for (const [x, y] of [[20, 11], [40, 16]]) { q.rect(x, y, 8, 5, HW.l); q.set(x + 1, y + 1, HW.d); q.set(x + 6, y + 3, HW.d); } });
  part(p, 82, 78, 28, 28, q => { q.ell(13, 13, 12, 12, HW.b, 1); q.ell(13, 13, 9.5, 9.5, 0, 1); for (let a = 0; a < 3; a++) { const t = a / 3 * Math.PI + .3; q.line(13 - Math.cos(t) * 11, 13 - Math.sin(t) * 11, 13 + Math.cos(t) * 11, 13 + Math.sin(t) * 11, HW.a, 2); } q.ell(13, 13, 3, 3, IRON.l); for (let a = 0; a < 40; a++) q.set(13 + Math.cos(a / 40 * TAU) * 11.5, 13 + Math.sin(a / 40 * TAU) * 11.5, a > 18 && a < 34 ? HW.hi : HW.c); });
  part(p, 60, 0, 22, 15, q => { q.rect(3, 0, 2, 15, HW.b); q.poly([[5, 1], [19, 4], [5, 10]], '#e8b84a'); q.line(5, 2, 16, 4, '#fff0a8'); }); return p;
}; wOn('grua', () => ({ on: portLit() }));
const loadS = v => memo('pload' + v, () => { const p = new Pix(34, 36); p.rect(16, 0, 2, 5, IRON.a); p.line(17, 5, 6, 15, '#e8cc90'); p.line(17, 5, 27, 15, '#e8cc90'); if (v) { p.ell(16.5, 21, 11, 11, '#6a4a3c', 1); for (let i = 0; i < 7; i++) fishy(p, 11 + (i % 3) * 5, 14 + (i / 3 | 0) * 6 + (i & 1), SILVER[i % 4], i & 1 ? 1 : -1); for (let y = 9; y < 34; y++) for (let x = 4; x < 30; x++) if (((x + y) % 6 === 0 || (x - y + 60) % 6 === 0) && Math.hypot(x - 16.5, y - 21) < 11.5) p.set(x, y, '#f0d8a4'); } else p.blit(crateP(22, 5, 15, '#c8844a', { st: 'farol' }), 5, 12); return p.outline(INK).cv(); });
OS.caseta = o => {
  const p = new Pix(116, 118), B = 116, wall = '#a86a40', hx = 57;
  part(p, 76, 8, 14, 40, q => { q.rect(4, 6, 6, 33, IRON.a); q.rect(4, 6, 2, 33, IRON.hi); q.rect(3, 18, 8, 3, IRON.b); q.poly([[7, 1], [12, 6], [2, 6]], IRON.l); });
  part(p, 0, 0, 116, 118, q => { boards(q, 20, 62, 76, 51, wall, { s: 6, seed: 12 }); boards(q, 72, 66, 20, 13, '#8a5a4a', { s: 6, seed: 3 }); q.rect(20, 62, 76, 4, sh(wall, -.5)); q.rect(18, 112, 80, 4, '#9a8c94'); q.rect(18, 112, 80, 1, '#d8ccd0'); for (const x of [20, 91]) { q.rect(x, 64, 5, 49, HW.l); q.rect(x, 64, 1, 49, HW.hi); q.rect(x + 4, 64, 1, 49, HW.c); } });
  // tejado a dos aguas con frontón, tejas caídas y remiendos
  part(p, 0, 0, 116, 118, q => { for (let y = 12; y < 72; y++) { const h = (y - 10) * .86 + 2; for (let x = Math.round(hx - h); x <= hx + h; x++) { const e = h - Math.abs(x - hx); q.set(x, y, e < 11 ? (e < 2 ? sh('#4f7f78', .35) : shingle(x + (x < hx ? 0 : 3), y + Math.floor(e / 3), '#4f7f78', 7)) : e < 13 ? INK : y > 66 ? sh(wall, -.45) : 0); } } });
  { const q = new Pix(116, 118); for (let y = 26; y < 70; y++) { const h = (y - 10) * .86 - 11; for (let x = Math.round(hx - h); x <= hx + h; x++) if ((x + 100) % 6 === 0) q.set(x, y, sh(wall, -.4)); else q.set(x, y, sh(wall, (hash((x + 100) / 6 | 0, 4, 9) - .5) * .3 + ((x + 100) % 6 === 1 ? .2 : 0) - (y < 32 ? .3 : 0))); } for (let i = 0; i < q.d.length; i++) if (q.d[i] && !p.d[i]) p.d[i] = q.d[i]; else if (q.d[i]) { const y = i / 116 | 0, x = i % 116, h = (y - 10) * .86 - 12; if (Math.abs(x - hx) < h && y < 66) p.d[i] = q.d[i]; } }
  for (const [x, y] of [[22, 54], [84, 50]]) part(p, x, y, 13, 10, q => { boards(q, 1, 1, 11, 8, HW.l, { s: 8, seed: x }); });
  // ventana redonda que parece mirar
  part(p, hx - 11, 33, 23, 21, q => { q.ell(11, 10, 10, 9, HW.l, 1); q.ell(11, 10, 8, 7, HW.d, 1); q.ell(11, 10, 7, 6, o.on ? '#ffe28a' : '#8ad4c8', 1); q.rect(10, 4, 2, 13, HW.d); q.ell(11, 10, 3, 3, o.on ? '#e8803a' : '#2f7a78', 1); q.rect(11, 8, 1, 5, INK); q.set(9, 7, '#fff'); });
  // rótulo torcido con una letra descolgada
  part(p, 12, 54, 92, 24, q => { for (let x = 1; x < 90; x++) { const s = Math.round((x - 45) * -.045); for (let y = 0; y < 14; y++) q.set(x, y + 6 + s + (hash(x >> 3, 1, 3) > .7 && (y === 0) ? 1 : 0), y === 0 ? '#ffe0a0' : y === 13 ? '#a8683a' : y === 7 ? '#d09450' : '#eab468'); } for (const x of [4, 85]) q.ell(x, 13 - Math.round((x - 45) * .045), 1, 1, IRON.b, 1); let x = 8; [...'RAREZAS'].forEach((ch, i) => { const g = GLY[ch], y = 9 - Math.round((x - 45) * .045) + (i === 6 ? 3 : i === 3 ? -1 : 0); for (const a of g.p) q.rect(x + a[0] * 2, y + a[1] * (i === 6 ? 1.3 : 1.1), 2, 2, i === 6 ? '#c8483a' : '#6a2438'); x += g.w * 2 + 1; }); });
  // puerta, escaparate y farol
  part(p, 48, 78, 22, 37, q => { q.rect(1, 1, 20, 35, HW.l); boards(q, 3, 3, 16, 33, '#c8543e', { v: 1, s: 5, seed: 4 }); q.ell(10.5, 11, 5, 5, HW.d, 1); q.ell(10.5, 11, 4, 4, o.on ? '#ffe28a' : '#8ad4c8', 1); q.rect(10, 7, 1, 9, HW.d); q.ell(16, 21, 1.4, 1.4, '#ffe08a', 1); q.rect(6, 25, 9, 6, '#fff4d8'); q.rect(7, 27, 7, 1, '#8a4a4a'); q.rect(7, 29, 4, 1, '#8a4a4a'); });
  part(p, 72, 80, 22, 25, q => { q.rect(1, 1, 20, 20, HW.l); q.rect(3, 3, 16, 16, o.on ? '#ffd878' : '#5a9aa4'); q.rect(3, 3, 16, 4, o.on ? '#fff0b0' : '#8accd0'); q.rect(5, 10, 5, 8, '#b8f0c0'); q.ell(7, 14, 1.6, 1.6, '#fff', 1); q.set(7, 14, INK); q.ell(14, 15, 3, 3, '#e8d8f8'); q.rect(12, 15, 2, 2, INK); q.rect(15, 15, 2, 2, INK); q.rect(1, 20, 20, 4, HW.b); q.rect(1, 20, 20, 1, HW.hi); });
  part(p, 25, 82, 22, 25, q => { q.rect(1, 1, 20, 20, HW.l); q.rect(3, 3, 16, 16, o.on ? '#ffd878' : '#5a9aa4'); q.rect(3, 3, 16, 4, o.on ? '#fff0b0' : '#8accd0'); q.rect(10, 3, 1, 16, HW.b); q.rect(3, 10, 16, 1, HW.b); q.rect(1, 20, 20, 4, HW.b); q.rect(1, 20, 20, 1, HW.hi); for (let i = 3; i < 20; i += 4) { q.ell(i, 19, 2, 1.6, '#3f9a68', 1); q.set(i, 17, i & 4 ? '#ffb0c8' : '#ffe07a'); } });
  part(p, 34, 0, 46, 18, q => { q.rect(22, 6, 2, 12, IRON.b); q.ell(21, 6, 7, 4, '#e8b84a'); q.poly([[27, 6], [35, 1], [34, 11]], '#c8902e'); q.set(17, 5, INK); q.poly([[19, 3], [24, 0], [25, 3]], '#c8902e'); }); return p;
}; wOn('caseta', () => ({ on: portLit() }));

/* ---- gaviota y palmera ---- */
OS.gaviota = o => {
  const f = o.f || 0, p = new Pix(24, 22), w = '#ffffff', g = '#9cb0c8'; p.poly([[0, 11], [8, 8], [9, 14]], g); p.set(1, 11, INK); p.set(2, 11, INK); p.ell(9.5, 12, 6.5, 4, '#f4f6fc'); p.rect(5, 15, 9, 1, '#c8d0e0'); p.poly([[2, 9], [11, 7], [13, 12], [6, 13]], g); p.line(3, 9, 11, 8, '#c4d2e4'); p.line(5, 12, 11, 12, '#7488a8'); p.rect(12, 5 + f, 5, 8 - f, '#f4f6fc'); p.ell(15, 5 + f, 3.4, 3, w, 1); p.rect(18, 5 + f, 4, 2, '#ffb03a'); p.rect(18, 7 + f, 2, 1, '#e0702a'); p.rect(15, 4 + f, 2, 2, INK); p.set(15, 4 + f, w); p.rect(8, 16, 1, 4, '#ff9a3a'); p.rect(12, 16, 1, 4, '#ff9a3a'); p.rect(8, 19, 3, 1, '#ff9a3a'); p.rect(12, 19, 3, 1, '#ff9a3a'); return p.outline(INK);
};
OS.palm = o => {
  const p = new Pix(74, 80), g = ['#1f7a58', '#2f9e68', '#52c47c', '#9cec98'], cx = 40, cy = 24;
  for (let i = 0; i < 54; i++) { const t = i / 54, x = 32 + Math.sin(t * 1.7) * 9, w = 6 - t * 2, r = i % 6; p.rect(x - w / 2, 77 - i, w + 1, 1, r === 0 ? '#7a4a34' : r === 1 ? '#e8b478' : '#c08a58'); p.set(x + w / 2, 77 - i, '#8a5a3c'); } p.ell(32, 77, 6, 2, '#8a5a3c', 1); p.outline(INK);
  for (const [ex, ey, k] of [[8, 14, 0], [72, 16, 0], [24, 3, 0], [58, 3, 0], [4, 38, 1], [72, 42, 1], [20, 48, 1], [56, 52, 1]]) part(p, 0, 0, 74, 80, q => { const mx = (cx + ex) / 2, my = Math.min(cy, ey) - 9 + k * 5; for (let i = 0; i <= 34; i++) { const t = i / 34, x = (1 - t) * (1 - t) * cx + 2 * t * (1 - t) * mx + t * t * ex, y = (1 - t) * (1 - t) * cy + 2 * t * (1 - t) * my + t * t * ey, w = Math.sin(Math.pow(t, .7) * Math.PI) * 7 + 1; for (let j = -w * .4; j < w; j++) if (i % 5 !== 4 || j < w * .45) q.set(x, y + j, j < 0 ? g[3] : j < w * .35 ? g[2] : j < w * .7 ? g[1] : g[0]); } }, '#143c34');
  for (const [x, y] of [[35, 27], [43, 28], [39, 31]]) { p.ell(x, y, 4, 4, INK, 1); p.ell(x, y, 3, 3, '#a8683a'); } return p;
};

/* ---- huellas, luces, claves y movimiento ---- */
Object.assign(FOOT, { nasas: [2, 1], ancla: [2, 1], carrito: [2, 1], arco: [4, 1], varado: [4, 1], caseta: [4, 2] });
const footPort = footOf; footOf = function (o) { return o.t === 'guirn' ? [o.w, 1] : footPort(o); };
Object.assign(LIGHTS, { pfarol: [66, '#ffd08a'], guirn: [84, '#ffc890'], arco: [58, '#ffd08a'], caseta: [80, '#ffc070'], grua: [46, '#ffc878'], boya: [26, '#ff9a6a'], barca: [44, '#ffd08a'], velero: [52, '#ffd08a'] });
const lightPort = lightOf; lightOf = function (o) { return ['pfarol', 'guirn', 'arco', 'caseta', 'grua', 'boya', 'barca', 'velero'].includes(o.t) && !portLit() ? null : lightPort(o); };
const litK = () => portLit() ? 1 : 0; wOn('boya', () => ({ on: portLit() })); wS('pinom');
Object.assign(DKEY, { cajas: o => (o.v || 0) % 6, barrel: barV, bolardo: () => 'p', redes: o => (o.x || 0) & 1, bote: o => (o.c || '') + (onSea() ? 1 : 0), velero: o => (o.c || '') + litK(), barca: litK, boya: o => (o.c || '') + litK(), pfarol: o => (o.r ? 1 : 0) + ',' + litK(), guirn: o => o.w + ',' + litK(), arco: o => o.n + ',' + litK(), grua: litK, caseta: litK, pinom: seaK });
for (const t of ['velero', 'bote', 'barca', 'boya', 'guirn', 'arco']) NOSH.add(t); for (const t of ['caseta', 'grua']) TALL.add(t);
const FLOATS = { velero: 12, bote: 9, barca: 11, boya: 8 }; // alto del reflejo
const objPort = objSprite;
objSprite = function (o) { const r = objPort(o), n = FLOATS[o.t]; if (r && n && onSea() && o.fix) r.dy = n + Math.round(Math.sin(G.t * 1.3 + o.x * 1.7) * 1.3); if (r && o.t === 'barca' && o.fix && onSea()) r.dx = G.map.gt(o.x + 3, o.y) === GR.BRIDGE ? -17 : G.map.gt(o.x - 1, o.y) === GR.BRIDGE || G.map.gt(o.x, o.y) === GR.BRIDGE ? 17 : 0; else if (r && G.map && G.map.indoor && o.x === 1 && (o.t === 'cajas' || o.t === 'barrel')) r.dx = o.t === 'cajas' ? 6 : 2; else if (r && o.t === 'pfarol') r.dx = o.r ? 7 : -7; return r; };
const foamLine = (n, a, b) => (o, sx, sy, t, c) => { if (!onSea() || !o.fix) return; const y = sy + c.height - n - 1; for (let x = a; x < c.width - b; x += 4) { const k = Math.sin(t * 2.2 + x * .5 + o.x); X.fillStyle = k > .1 ? '#eafcff' : '#9ae0fc'; X.fillRect(sx + x + (k * 1.5 | 0), y + (k > .6 ? 1 : 0), k > .1 ? 4 : 3, 1); } };
Object.assign(OVER, {
  velero: foamLine(12, 10, 28), bote: foamLine(9, 6, 14), boya: foamLine(8, 2, 3),
  barca(o, sx, sy, t, c) { foamLine(11, 6, 18)(o, sx, sy, t, c); smoke(sx + 20, sy + 9, t); },
  caseta(o, sx, sy, t) { smoke(sx + 83, sy + 8, t); },
  grua(o, sx, sy, t) { const a = Math.sin(t * .9 + o.x) * .1, L = 30 + Math.sin(t * .35 + o.x) * 7, x = sx + 118, y = sy + 24, ex = x + Math.sin(a) * L, ey = y + Math.cos(a) * L; X.globalAlpha = .3; X.drawImage(SH(26, 7), Math.round(ex - 13), sy + 114); X.globalAlpha = 1; X.fillStyle = INK; for (let i = 0; i <= L; i++) X.fillRect(Math.round(lerp(x, ex, i / L)), Math.round(y + i * Math.cos(a)), 1, 1); X.drawImage(loadS(o.x & 1), Math.round(ex - 17), Math.round(ey)); },
});
const pick1 = L => msg(L[Math.random() * L.length | 0]);
Object.assign(XACT, {
  caseta() { say('Tienda de Rarezas', [pick(['«Vuelvo en cinco minutos». El cartel lleva ahí desde el otoño.', 'En el escaparate, un frasco te sigue con la mirada.', 'Un papel pegado a la puerta: «NO son sombras. Son clientes tímidos».', 'La ventana redonda parpadea. Tú también.'])]); },
  ancla() { say('Ancla de la Farolera', ['«A quienes salieron con niebla y volvieron con luz».']); }, carrito(o) { G.ui = { k: 'shop', shop: 'lonja', o }; sfx('open'); },
  catal() { msg(G.night > .5 ? 'Mar adentro, algo enciende y apaga una luz.' : 'Se ve la Isla del Bostezo. Alguien duerme la siesta.'); }, varado() { msg('Le falta medio costado y le sobra optimismo.'); },
  cajas() { pick1(['Pone «FRÁGIL». Y debajo: «más o menos».', 'Carga para la Lonja. Huele a que sí.', 'Algo se ha movido dentro. O no.']); }, redes() { pick1(['Redes al sol. Una estrella de mar se ha quedado a vivir.', 'Huele a sal y a paciencia.']); }, nasas() { msg('Nasas vacías. Los cangrejos lo celebran.'); }, bolardo() { msg('Un noray. El cabo está bien amarrado.'); }, cuerda() { msg('Un cabo enrollado con mucho cariño.'); }, pinom() { msg('Un pino en un barril. Huele a montaña.'); },
});
WALKO.add('cuerda');

/* ---- suelo: losas, malecón, muelles y mar ---- */
const FLAGC = ['#d6c6c0', '#cbbabc', '#dfd0c4', '#c2b2b8', '#d2c0b4'].map(C), MORT = C('#93808c');
function flagAt(X, Y) { // losas grandes e irregulares
  const r = Math.floor(Y / 13), v = Y - r * 13, off = hash(0, r, 31) * 40 | 0, q = X + off + 4000, cell = Math.floor(q / 44), u0 = q - cell * 44, cut = 15 + (hash(cell, r, 32) * 15 | 0), b = u0 < cut ? 0 : 1, u = b ? u0 - cut : u0, w = b ? 44 - cut : cut, id = cell * 2 + b, h = hash(id, r, 33);
  if (u === 0 || v === 0) return hash(X >> 1, Y >> 1, 34) < .07 ? C('#7fa878') : MORT; if ((u === 1 || u === w - 1) && (v === 1 || v === 12)) return MORT;
  let c = FLAGC[h * 5 | 0]; if (v === 1 || u === 1) c = sh(c, .3); else if (v === 12 || u === w - 1) c = sh(c, -.17); else if (h > .82) { const k = Math.abs(u - w * .5 - (v - 6) * .8 + Math.sin(v * 1.3)); if (k < .7 && v < 10) c = sh(c, -.26); } else if (hash(X, Y, 35) < .014) c = sh(c, -.14); return c;
}
function wallAt(X, y, Y0) { // malecón visto de frente: albardilla, sillares, algas y espuma
  if (y < 5) { const j = (X + 7) % 26; return j === 0 ? MORT : y === 0 ? C('#fff2e2') : y === 4 ? C('#a896a0') : j === 1 ? C('#f4e6dc') : C('#e2d2ca'); } if (y === 5) return C(INK);
  const alga = 13 + Math.round(Math.sin(X * .31) * 1.5 + hash(X >> 1, 3, 36) * 2), r = y < 12 ? 0 : 1, j = (X + r * 9) % 18, v = r ? y - 12 : y - 6, id = Math.floor((X + r * 9) / 18); if (y > alga) return hash(X, y, 37) < .3 ? C('#4f9a78') : C('#2f7468');
  if (j === 0 || v === 5) return C('#544a68'); const c = ['#9484a0', '#8a7a98', '#a090a6'][hash(id, r, 38) * 3 | 0]; return sh(c, v === 0 || j === 1 ? .22 : v > 3 ? -.12 : 0);
}
function pierAt(X, Y, x0, x1) { // tablones cruzados, cada uno con su largo
  const r = Math.floor(Y / 6), v = Y - r * 6, h = hash(r, x0, 41), a = x0 + (hash(r, x0, 42) * 3 | 0), b = x1 - (hash(r, x0, 43) * 3 | 0); if (X < a || X > b) return 0; if (v === 5) return C(HW.d);
  let c = C(h > .9 ? '#e8b070' : h > .72 ? '#a86a40' : h > .38 ? '#c88850' : '#bc7c48'); if (v === 0) c = sh(c, .36); else if (v === 4) c = sh(c, -.2); if ((X - a === 3 || b - X === 3) && v === 2) return C(HW.d); if (hash(X >> 2, r * 3 + v, 44) < .09) c = sh(c, -.17); if (X === a || X === b) c = sh(c, -.22); if (h > .5 && h < .58 && v > 2 && Math.abs(X - x0 - 14) < 3) return C(HW.d); return c;
}
const chunkPort = chunkG;
chunkG = function* (m, cx, cy) {
  const cv = yield* chunkPort(m, cx, cy); if (m.id !== 'valle' || m.w < AW || cx * 16 + 16 < 58 || cy * 16 + 16 < 62) return cv;
  const p = new Pix(256, 256), OX = cx * 256, OY = cy * 256, { WATER, SLAB, COB, SAND, BRIDGE, FALL } = GR, at = (X, Y, c) => p.set(X - OX, Y - OY, c), g = (x, y) => m.gt(x, y), pier = (x, y) => g(x, y) === BRIDGE && saltAt(x, y) && (y >= 106 || x > 85 && x < 88);
  for (let ty = cy * 16 - 1; ty < cy * 16 + 17; ty++) for (let tx = cx * 16 - 1; tx < cx * 16 + 17; tx++) {
    if (tx % 6 === 0) yield; if (!m.in(tx, ty)) continue; const t = g(tx, ty), X0 = tx * 16, Y0 = ty * 16, city = inCity(tx, ty), up = g(tx, ty - 1);
    if (t === SLAB && city) { const L = g(tx - 1, ty) === SAND, Rr = g(tx + 1, ty) === SAND, e = g(tx, ty + 1) === WATER; for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const X = X0 + x, Y = Y0 + y, d = 3 + noise(Y / 9, 2, 9) * 9; if ((L && x < d) || (Rr && 15 - x < d)) { at(X, Y, (L ? x : 15 - x) > d - 1.5 ? '#d8bc84' : '#f6e0ac'); continue; } at(X, Y, e && y > 5 ? (y === 6 ? MORT : (X + 5) % 30 === 0 ? MORT : y === 7 ? '#f0e2d8' : y > 13 ? '#c4b2b4' : '#d8c8c2') : flagAt(X, Y)); } }
    if (t === WATER && saltAt(tx, ty)) for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { // mar: claros y rizos en media luna
      const X = X0 + x, Y = Y0 + y, n = noise(X / 52 + 9, Y / 30, 51); if (n > .66 && noise(X / 40, Y / 26, 6) <= .6) at(X, Y, '#5cc4f8'); const a = Math.floor(X / 38), b = Math.floor(Y / 21), h = hash(a, b, 52); if (h < .42) { const u = X - a * 38 - 5 - h * 40, w = 5 + h * 12, v = Y - b * 21 - 9 - hash(a, b, 53) * 6, k = Math.abs(u) / w; if (k < 1 && Math.abs(v - k * k * 3) < .75) at(X, Y, '#8adcfc'); else if (k < .8 && Math.abs(v - 2 - k * k * 3) < .6) at(X, Y, '#2f8cd8'); }
    }
    if (t === WATER && city && (up === SLAB || up === COB)) { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) at(X0 + x, Y0 + y, wallAt(X0 + x, y)); }
    if (t === WATER && city && g(tx, ty - 1) === WATER && [SLAB, COB].includes(g(tx, ty - 2))) for (let x = 0; x < 16; x++) { const X = X0 + x, w = 2 + Math.round(Math.sin(X * .42) + Math.sin(X * .17) * 1.4); for (let y = 0; y < 7 + w; y++) at(X, Y0 + y, y < w ? '#eafcff' : y < w + 1 ? '#8adcfc' : AL('#1d5a94', 70)); }
    if (t === BRIDGE && city && !pier(tx, ty)) { const U = up !== BRIDGE, D = g(tx, ty + 1) !== BRIDGE; for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const X = X0 + x, n = Math.floor(X / 6), k = X % 6, h = hash(n, 7, 45); let c = sh(h > .7 ? '#a86a40' : h > .3 ? '#c88850' : '#d89c60', k === 0 ? .3 : k === 5 ? -.55 : 0); if (hash(X, (Y0 + y) >> 2, 46) < .08) c = sh(c, -.16); if (U && y < 6) c = y === 5 ? AL(INK, 150) : y === 0 || y === 4 ? INK : y === 1 ? HW.hi : HW.a; if (D && y > 9) c = y === 10 || y === 15 ? INK : y === 11 ? HW.hi : HW.a; if ((U && y < 9 || D && y > 7) && X % 24 < 6) c = X % 24 === 0 || X % 24 === 5 ? INK : (y === (D ? 8 : 0)) ? INK : X % 24 === 1 ? HW.hi : HW.l; at(X, Y0 + y, c); } }
  }
  // muelles: sombra en el agua, tablones y pilotes
  for (let ty = cy * 16 - 3; ty < cy * 16 + 19; ty++) for (let tx = cx * 16 - 3; tx < cx * 16 + 19; tx++) {
    if (!pier(tx, ty) || pier(tx - 1, ty)) continue; let n = 1; while (pier(tx + n, ty)) n++; const x0 = tx * 16, x1 = (tx + n) * 16 - 1, Y0 = ty * 16, end = !pier(tx, ty + 1) && g(tx, ty + 1) === WATER;
    for (let y = 0; y < 16; y++) { for (let X = x0; X <= x1; X++) { at(X, Y0 + y, pierAt(X, Y0 + y, x0, x1) || (g(tx - 1, ty) === SAND ? '#c8a070' : '#1f5c98')); } for (let k = 1; k < 9; k++) at(x1 + k, Y0 + y, AL('#143c70', k < 7 ? 120 : 60)); }
    if (end) for (let X = x0; X <= x1; X++) for (let y = 0; y < 14; y++) at(X, Y0 + 16 + y, y < 4 ? (y === 0 ? HW.l : y === 3 ? INK : HW.b) : y < 11 ? AL('#143c70', 150) : AL('#143c70', 70));
  }
  for (let ty = cy * 16 - 3; ty < cy * 16 + 19; ty++) for (let tx = cx * 16 - 3; tx < cx * 16 + 19; tx++) {
    if (!pier(tx, ty)) continue; const end = !pier(tx, ty + 1) && g(tx, ty + 1) === WATER; if (ty % 3 !== 1 && !end) continue;
    for (const s of [-1, 1]) if (!pier(tx + s, ty)) { const x = s < 0 ? tx * 16 - 3 : tx * 16 + 12, y = ty * 16 + (end ? 9 : 3), H = 17; for (let j = -5; j < H; j++) for (let i = 0; i < 7; i++) { const cap = j < 0, e = cap ? Math.pow((i - 3) / 3.6, 2) + Math.pow((j + 2) / 3.2, 2) : 0; if (e > 1) continue; const rim = cap ? e > .62 : i === 0 || i === 6; at(x + i, y + j, rim ? INK : cap ? (e < .2 ? '#c88850' : '#f0c484') : j > H - 4 && g(tx + s, ty + 1) === WATER ? '#2f7468' : j === 5 || j === 7 ? (i % 3 ? '#f0d8a0' : '#a87e4c') : i === 1 ? HW.l : i === 5 ? HW.c : HW.b); } if (g(tx + s, ty + 1) === WATER) for (let i = -2; i < 9; i++) at(x + i, y + H, i & 1 ? '#eafcff' : '#8adcfc'); }
  }
  cv.getContext('2d').drawImage(p.cv(), 0, 0); return cv;
};

/* ---- distribución: se aplica al generar y también a las partidas guardadas ---- */
const PORTV = 1, OLDP = new Set(['cajas', 'barrel', 'grua', 'redes', 'bolardo', 'gaviota', 'velero', 'bote', 'clamp']);
function dressPort(m) {
  if (!m || m.w < AW || m.objs.some(o => o.pv === PORTV)) return; const inP = o => o.x >= 142 && o.x < 215 && o.y >= 96 && o.y < 119;
  m.objs.filter(o => inP(o) && o.fix && !o.pl && (OLDP.has(o.t) && !(o.t === 'clamp' && o.y < 105 && o.x !== 156) || o.pv)).forEach(o => m.del(o));
  const keep = [[173, 103], [173, 104], [171, 96], [172, 96]];
  const F = (t, x, y, o = {}) => { const n = { t, x, y, fix: 1, pv: PORTV, ...o }, [w, h] = footOf(n); if (n.over) return m.add(n); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (keep.some(k => k[0] === x + i && k[1] === y + j)) return; if (m.free(x, y, w, h)) m.add(n); }, W = (t, x, y, o = {}) => m.add({ t, x, y, fix: 1, pv: PORTV, ...o });
  for (const [x, w] of [[146, 11], [172, 7], [178, 9], [186, 11], [206, 7]]) F('guirn', x, 98, { w, over: 1 });
  for (const [x, n] of [[151, 1], [185, 3]]) F('arco', x, 105, { n, over: 1 }); F('arco', 169, 105, { n: 2, over: 1 });
  for (const x of [144, 148, 156, 160, 164, 176, 180, 190, 194, 198, 204, 208, 211]) F('bolardo', x, 105);
  // extremo oeste: pesca
  F('redes', 143, 101); F('nasas', 147, 101); F('barrel', 149, 98, { v: 1 }); F('barrel', 150, 99, { v: 0 }); F('cajas', 143, 98, { v: 2 }); F('cuerda', 146, 103);
  // carga y tienda de rarezas
  F('grua', 156, 100); F('cajas', 155, 102, { v: 5 }); F('barrel', 154, 99, { v: 3 }); F('caseta', 163, 99); F('pinom', 162, 101); F('pinom', 167, 101); F('catal', 166, 104); F('cuerda', 161, 103);
  // lonja y ancla
  F('carrito', 175, 99); F('cajas', 177, 101, { v: 2 }); F('barrel', 174, 98, { v: 1 }); F('ancla', 180, 100);
  // muelle de carga
  F('cajas', 183, 98, { v: 3 }); F('barrel', 185, 99, { v: 0 }); F('barrel', 184, 100, { v: 2 }); F('grua', 189, 100); F('cajas', 192, 102, { v: 0 }); F('cajas', 195, 102, { v: 4 }); F('cajas', 197, 99, { v: 1 }); F('barrel', 195, 99, { v: 3 }); F('cuerda', 183, 104);
  // astillero, al otro lado del canal
  F('varado', 205, 101); F('cajas', 210, 98, { v: 5 }); F('barrel', 213, 101, { v: 2 }); F('nasas', 210, 102); F('redes', 206, 98); F('cuerda', 204, 103); F('barrel', 213, 99, { v: 0 });
  // agua
  for (const [x, y, r] of [[152, 109, 0], [153, 116, 1], [170, 109, 0], [171, 116, 1], [186, 109, 0], [187, 116, 1]]) F('pfarol', x, y, { r });
  W('velero', 145, 109); W('velero', 175, 111, { c: '#4a6ab0' }); W('velero', 191, 112, { c: '#5a9a6a' }); W('velero', 159, 115, { c: '#d8903a' }); W('bote', 155, 109, { c: '#e0a02e' }); W('bote', 147, 115); W('bote', 182, 108, { c: '#d8604a' }); W('bote', 206, 109, { c: '#8a6ab0' }); W('bote', 197, 108, { c: '#4fa088' });
  for (const [x, y, c] of [[163, 107], [181, 116, '#f0b83a'], [200, 114], [144, 117, '#f0b83a'], [211, 113]]) W('boya', x, y, c ? { c } : {});
  for (const [x, y] of [[150, 102], [163, 103], [181, 103], [193, 104], [198, 101], [208, 103], [153, 112], [170, 114], [187, 113]]) F('gaviota', x, y);
  m.ch = {};
}
const genPort = genValle; genValle = function (seed) { const m = genPort(seed); dressPort(m); return m; };
const loadPort = load; load = function () { const r = loadPort(); if (r) dressPort(G.maps.valle); return r; };

/* ---- gaviotas en vuelo ---- */
const flyG = f => memo('flyg' + f, () => { const p = new Pix(34, 20), w = '#ffffff', y = [3, 9, 15][f]; for (const s of [-1, 1]) { p.line(16 + s * 3, 10, 16 + s * 8, (10 + y) / 2 - 1, w, 4); p.line(16 + s * 8, (10 + y) / 2 - 1, 16 + s * 14, y, '#b4c4d8', 3); p.rect(16 + s * 14 - 1, y - 1, 2, 2, INK); } p.ell(16, 11, 4, 3, w); p.rect(19, 9, 3, 3, w); p.rect(22, 10, 3, 1, '#ffb03a'); p.set(20, 9, INK); return p.outline(INK).cv(); });
const weatherP = weather; weather = function (c, t) {
  weatherP(c, t); if (!onSea() || G.night > .6 || ['rain', 'storm'].includes(G.weather) || !inCity(P().x >> 4, clamp(P().y >> 4, 62, 117)) || P().y < 94 * 16) return;
  for (let i = 0; i < 4; i++) { const v = 26 + i * 7, x = 136 * 16 + (t * v + i * 430) % (84 * 16) - c.x, y = (101 + i * 4) * 16 + Math.sin(t * .5 + i * 2) * 34 - c.y; if (x < -40 || x > VW + 40) continue; const f = (t + i) % 5 < 2.6 ? 1 : [0, 1, 2, 1][(t * 8 + i | 0) % 4]; X.globalAlpha = .2; X.drawImage(SH(18, 6), Math.round(x - 9), Math.round(y + 62)); X.globalAlpha = 1; X.drawImage(flyG(f), Math.round(x - 17), Math.round(y - 10)); }
};
