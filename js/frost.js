'use strict';
/* ===== La Caverna Helada: seis cuevas enlazadas, frío, hielo que frena y fauna ===== */

/* ---- casillas nuevas: se pintan encima del terreno base ---- */
Object.assign(GR, { ICE: 20, F_WOOD: 21, F_TILE: 22, F_BRICK: 23, F_STONE: 24, F_STRAW: 25, SNOW: 26 });
const XT = {}; // id: { b: casilla que hay debajo, c(X, Y, x, y): color, rim: [borde, sombra], sq: 1 si es cuadrada }
const ground = m => m.cave ? GR.CF : GR.GRASS;
XT[GR.ICE] = { b: ground, rim: ['#f4feff', '#86cbe6'], c(X, Y) { const n = noise(X / 15, Y / 15, 71), q = Math.abs(n - .5); if (q < .012) return '#78bede'; if (q < .022) return '#dff8ff'; const s = (X + Y * 2 + 9000) % 58; if (s < 4 || s > 7 && s < 9) return '#d2f4fe'; if (hash(X >> 1, Y >> 1, 72) > .994) return '#ffffff'; return n > .62 ? '#94d6ee' : '#a8e2f5'; } };
XT[GR.SNOW] = { b: ground, rim: ['#c4d4ec', '#ffffff'], c(X, Y) { const n = noise(X / 11, Y / 8, 73); return hash(X, Y, 74) > .988 ? '#ffffff' : n > .6 ? '#d8e4f4' : '#e8f0fa'; } };
const chunkX = drawChunk;
drawChunk = function (m, cx, cy) {
  const L = []; for (let y = cy * 16 - 2; y < cy * 16 + 18; y++) for (let x = cx * 16 - 2; x < cx * 16 + 18; x++) if (m.in(x, y)) { const k = m.i(x, y), t = m.g[k]; if (t >= 20 && XT[t]) { L.push([x, y, k, t]); m.g[k] = XT[t].b(m); } }
  if (!L.length) return chunkX(m, cx, cy); let cv; try { cv = chunkX(m, cx, cy); } finally { for (const q of L) m.g[q[2]] = q[3]; }
  const p = new Pix(256, 256);
  for (const [x, y, , t] of L) {
    if (t === GR.ICE || t === GR.SNOW) continue; const D = XT[t], ox = (x - cx * 16) * 16, oy = (y - cy * 16) * 16; if (ox < 0 || oy < 0 || ox > 255 || oy > 255) continue; const s = (a, b) => m.gt(x + a, y + b) === t, l = s(-1, 0), r = s(1, 0), u = s(0, -1), d = s(0, 1);
    for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) {
      let e = Math.min(l ? 99 : i, r ? 99 : 15 - i, u ? 99 : j, d ? 99 : 15 - j); if (!D.sq) for (const [a, b, f] of [[i, j, !l && !u], [15 - i, j, !r && !u], [i, 15 - j, !l && !d], [15 - i, 15 - j, !r && !d]]) if (f && a < 7 && b < 7) e = Math.min(e, 7 - Math.hypot(7 - a, 7 - b));
      if (e < 0) continue; const X = x * 16 + i, Y = y * 16 + j; p.set(ox + i, oy + j, D.rim && e < 1 ? D.rim[0] : D.rim && e < 2.2 ? D.rim[1] : D.c(X, Y, i, j));
    }
  }
  cv.getContext('2d').drawImage(p.cv(), 0, 0); return cv;
};
const slipAt = (m, x, y) => m.gt(x, y) === GR.ICE ? (count('crampon') ? .92 : .48) : 1;

/* ---- objetos ---- */
Object.assign(ITEMS, { crampon: { id: 'crampon', name: 'Crampones', cat: 'gear', price: 450, icon: 'f 3 5 10 5 #8a5a3a;f 3 5 10 1 #c98c54;l 4 10 4 13 1 #c8d0e0;l 7 10 7 13 1 #c8d0e0;l 10 10 10 13 1 #c8d0e0;l 12 10 12 13 1 #c8d0e0;f 6 3 4 2 #d8485a', desc: 'Con ellos en la mochila, el hielo ya no te frena.' } });
const COATS = ['coat']; let hasCoat = () => COATS.some(c => count(c));
const coldZone = () => { const m = G.map; return !!(m.frost || (m.cave && m.biome === 1) || coldAt()); };

/* ---- arte ---- */
const ICEC = { hi: '#f0fdff', l: '#c2f0fc', a: '#8fd4ee', b: '#5fa8d4', c: '#3f78b0', d: '#284a80' };
const shard = (p, x, y, w, h, l = ICEC.l, a = ICEC.a, b = ICEC.b) => { p.poly([[x, y - h], [x - w, y], [x + w, y]], a); p.poly([[x, y - h], [x - w, y], [x - w * .2, y]], l); p.poly([[x, y - h], [x + w, y], [x + w * .45, y]], b); p.line(x - 1, y - h * .7, x - w * .5, y - 2, ICEC.hi); };
const ICEINK = '#1e2c54';
Object.assign(OS, {
  boca: o => {
    const p = new Pix(52, 48), n = o.lk ? '#0c1024' : '#101632'; part(p, 0, 0, 52, 48, q => { for (const [x, w, h] of [[6, 6, 28], [45, 6, 30], [12, 5, 38], [40, 5, 36]]) shard(q, x, 45, w, h); q.ell(25.5, 22, 17, 17, ICEC.l); q.rect(9, 22, 34, 24, ICEC.a); q.rect(9, 22, 3, 24, ICEC.hi); q.rect(39, 22, 4, 24, ICEC.b); }, ICEINK);
    p.ell(25.5, 23, 12, 13, ICEINK, 1); p.rect(13, 23, 26, 25, ICEINK); p.ell(25.5, 24, 11, 12, n, 1); p.rect(14.5, 24, 23, 24, n); for (let y = 30; y < 48; y++) for (let x = 15; x < 37; x++) if (Math.abs(x - 25.5) < (y - 28) * .55 && (x + y) % 2) p.set(x, y, '#24407a');
    for (const [x, h] of [[17, 8], [22, 5], [28, 9], [33, 6]]) { p.poly([[x - 2, 12], [x + 2, 12], [x, 13 + h]], ICEC.l); p.set(x - 1, 14, ICEC.hi); } return p;
  },
  puertah: () => { const p = new Pix(34, 46); part(p, 0, 0, 34, 46, q => { q.poly([[3, 44], [3, 14], [16.5, 2], [30, 14], [30, 44]], ICEC.a); q.poly([[3, 44], [3, 14], [16.5, 2], [12, 44]], ICEC.l); q.line(16, 4, 16, 43, ICEC.c); q.line(8, 18, 14, 30, ICEC.hi); q.line(22, 14, 27, 26, ICEC.hi); q.line(20, 32, 27, 40, ICEC.c); }, ICEINK); for (const [x, y] of [[8, 25], [16, 17], [24, 25]]) { p.ell(x, y, 3.5, 3.5, ICEINK, 1); p.ell(x, y, 2, 2, '#ffcf6a', 1); } return p; },
  braserh: o => { const p = new Pix(24, 38), f = o.f || 0; part(p, 1, 12, 22, 26, q => { q.poly([[2, 2], [19, 2], [15, 10], [6, 10]], IRON.a); q.rect(2, 2, 18, 2, IRON.l); q.rect(9, 10, 4, 10, IRON.b); q.rect(9, 10, 1, 10, IRON.hi); q.poly([[5, 24], [16, 24], [12, 18], [9, 18]], IRON.b); }); if (o.on) { p.poly([[4, 14], [8, 4 - f], [11, 8], [14, 2 + f], [19, 14]], '#ff7a2e'); p.poly([[7, 14], [10, 7 + f], [13, 9], [16, 14]], '#ffc84a'); p.rect(10, 11, 4, 3, '#fff4b0'); } else for (const x of [7, 11, 15]) p.ell(x, 13, 2.4, 2, '#2c2834'); return p; },
  grieta: () => { const p = new Pix(20, 30); part(p, 0, 0, 20, 30, q => { q.rect(1, 3, 17, 25, '#6a8ab8'); q.rect(1, 3, 17, 5, '#8fb0d8'); q.rect(1, 3, 2, 25, '#a4c4e4'); q.rect(1, 26, 17, 2, '#46608c'); }, ICEINK); p.line(6, 5, 10, 12, ICEINK); p.line(10, 12, 7, 18, ICEINK); p.line(10, 12, 14, 17, ICEINK); p.line(7, 18, 9, 25, ICEINK); p.set(11, 11, '#d8f4ff'); p.set(8, 17, '#d8f4ff'); return p; },
  carambano: o => { const p = new Pix(26, 40), v = (o.v || 0) % 3; part(p, 0, 0, 26, 40, q => { const S = [[[13, 6, 34], [6, 4, 18], [20, 4, 14]], [[9, 5, 24], [18, 5, 30]], [[13, 7, 20], [5, 3, 12], [21, 4, 24]]][v]; for (const [x, w, h] of S) shard(q, x, 38, w, h); }, ICEINK); return p; },
  iglu: o => { const p = new Pix(62, 46); part(p, 0, 0, 62, 46, q => { for (let y = 3; y < 44; y++) for (let x = 2; x < 50; x++) { const u = (x - 25.5) / 23, v = (y - 43) / 39; if (u * u + v * v < 1) { const r = Math.floor((y + 1) / 7), k = (x + (r & 1) * 6) % 12; q.set(x, y, (y + 1) % 7 === 0 || k === 0 ? '#a8bcdc' : u > .55 ? '#cddcf0' : u < -.45 && v < -.3 ? '#ffffff' : '#ecf4fc'); } } q.ell(47, 34, 11, 11, '#e0ebf8'); q.rect(36, 34, 22, 11, '#e0ebf8'); }, ICEINK); p.ell(49, 35, 7, 8, ICEINK, 1); p.rect(42, 35, 15, 10, ICEINK); p.ell(49, 36, 5.6, 7, '#ffcf7a', 1); p.rect(43.5, 36, 12, 9, '#f0a848'); p.rect(43, 42, 13, 3, '#8a4a3a'); part(p, 12, 0, 12, 14, q => { q.rect(4, 2, 1, 11, HW.b); q.poly([[5, 2], [10, 4], [5, 7]], o.c || '#e0566a'); }, ICEINK); return p; },
  trineo: () => { const p = new Pix(46, 28); part(p, 0, 0, 46, 28, q => { q.line(4, 24, 38, 24, '#c0485a', 2); q.line(38, 24, 44, 16, '#c0485a', 2); for (const x of [9, 20, 31]) q.rect(x, 18, 2, 6, HW.b); boards(q, 4, 13, 34, 6, HW.l, { s: 3, seed: 4 }); q.poly([[8, 13], [12, 4], [26, 4], [30, 13]], '#4f8f9a'); q.rect(11, 7, 17, 2, '#e8c868'); q.ell(20, 4, 4, 2, '#e8c868'); }, ICEINK); return p; },
  cantor: o => { const p = new Pix(24, 44), c = o.c || '#8fd4ee', l = sh(c, .5), d = sh(c, -.3); part(p, 0, 0, 24, 44, q => { q.poly([[12, 2], [4, 14], [6, 36], [18, 36], [20, 14]], c); q.poly([[12, 2], [4, 14], [6, 36], [11, 36]], l); q.poly([[20, 14], [18, 36], [15, 36], [15, 12]], d); q.rect(3, 36, 18, 6, '#8088a8'); q.rect(3, 36, 18, 2, '#b8c4dc'); }, ICEINK); for (const x of [9, 14]) { p.rect(x, 20, 2, o.on ? 1 : 3, ICEINK); } p.ell(12, 27, 2, o.on ? 3 : 1, ICEINK, 1); if (o.on) for (const [x, y] of [[2, 6], [21, 5]]) { p.rect(x, y, 1, 5, '#fff'); p.rect(x - 1, y + 4, 2, 2, '#fff'); } return p; },
  gigante: o => {
    const p = new Pix(150, 96), f = o.f || 0, w = '#dfeafa', s = '#aac0e2', b = '#86a0cc'; part(p, 0, 0, 150, 96, q => {
      q.ell(88, 62 - f, 54, 32 + f, w); q.ell(96, 72, 46, 21, s, 1); q.ell(80, 54 - f, 44, 22, w, 1); q.ell(130, 80, 17, 13, w); q.ell(128, 84, 12, 8, s, 1); q.ell(34, 62, 30, 26, w); q.ell(34, 70, 26, 17, '#b8cdec', 1); q.ell(60, 84, 24, 10, w); q.ell(60, 86, 20, 7, s, 1);
      for (let i = 0; i < 46; i++) { const x = 44 + hash(i, 1, 81) * 90, y = 38 + hash(i, 2, 81) * 44; if (q.get(x | 0, y | 0)) { q.line(x, y, x - 3, y + 5, i % 3 ? s : '#ffffff'); } } for (const x of [12, 54]) { q.poly([[x, 44], [x + (x < 30 ? -10 : 8), 26], [x + 8, 40]], '#8a7a98'); q.poly([[x, 44], [x + (x < 30 ? -10 : 8), 26], [x + 2, 40]], '#c0b0cc'); }
    }, ICEINK);
    p.line(20, 62, 28, 64, ICEINK, 2); p.line(38, 64, 46, 62, ICEINK, 2); p.ell(33, 69, 5, 3, '#6a7eb0', 1); p.ell(33, 78 + (f ? 1 : 0), 6, 3 + f, '#4a5a90', 1); p.rect(28, 76, 3, 4, '#fff'); p.rect(36, 76, 3, 4, '#fff'); part(p, 34, 78, 40, 14, q => { q.rect(1, 3, 37, 8, '#d8504a'); q.rect(1, 3, 37, 2, '#ff8a78'); for (let x = 4; x < 38; x += 8) q.rect(x, 3, 3, 8, '#f4d8a0'); }, ICEINK);
    for (const [x, h] of [[72, 14], [92, 18], [110, 12]]) { p.poly([[x, 40 - h - f], [x - 6, 42 - f], [x + 6, 42 - f]], ICEC.a); p.poly([[x, 40 - h - f], [x - 6, 42 - f], [x - 1, 42 - f]], ICEC.l); } return p;
  },
  reyp: o => { const p = new Pix(30, 42), f = o.f || 0; part(p, 0, 0, 30, 42, q => { q.ell(14.5, 26, 11, 13, '#38425e'); q.ell(14.5, 28, 8, 11, '#fbfdff', 1); q.ell(14.5, 13, 8, 7, '#38425e'); q.rect(9, 38, 5, 3, '#f0a030'); q.rect(16, 38, 5, 3, '#f0a030'); q.poly([[8, 8], [7, 1], [11, 4], [14.5, 0], [18, 4], [22, 1], [21, 8]], '#f0c040'); q.rect(8, 6, 14, 3, '#d89a2a'); q.set(14, 7, '#e0384a'); q.poly([[4, 20], [1, 34], [6, 32]], '#c0485a'); q.poly([[25, 20], [28, 34], [23, 32]], '#c0485a'); q.rect(6, 19, 18, 3, '#f8f0f4'); }, ICEINK); p.rect(10, 12, 2, f ? 1 : 3, '#fff'); p.rect(18, 12, 2, f ? 1 : 3, '#fff'); if (!f) { p.set(11, 13, OUT); p.set(18, 13, OUT); } p.poly([[12, 15], [18, 15], [15, 19]], '#f0a030'); return p; },
});
Object.assign(FOOT, { iglu: [3, 2], trineo: [2, 1], gigante: [8, 3] });
Object.assign(ANIMR, { gigante: () => (G.t * .8 | 0) & 1, reyp: () => (G.t % 5 < .2 ? 1 : 0) });
WALKO.add('boca'); NOSH.add('boca'); NOSH.add('gigante'); DDY.boca = 14;
const lit1 = o => !!P().fl['br_' + o.n], sing = o => (o.sg || 0) > G.t;
Object.assign(DKEY, { boca: () => 'b', puertah: () => 'p', grieta: () => 'g', braserh: o => lit1(o) ? 'L' + ((G.t * 6 | 0) % 2) : '-', carambano: o => (o.v || 0) % 3, iglu: o => o.c || '', trineo: () => 't', cantor: o => (o.c || '') + (sing(o) ? 1 : 0) });
wOn('braserh', o => ({ on: lit1(o), f: (G.t * 6 | 0) % 2 })); wOn('cantor', o => ({ on: sing(o) }));
Object.assign(LIGHTS, { boca: [40, '#8ad0ff'], braserh: [86, '#ffa050'], cantor: [38, '#c8e8ff'], iglu: [56, '#ffc880'], carambano: [24, '#7ab8f0'], gigante: [90, '#a8d0ff'], puertah: [48, '#a8e0ff'] });
const lightF = lightOf; lightOf = function (o) { if (o.t === 'braserh' && !lit1(o)) return null; if (o.t === 'carambano' && (o.x + o.y) % 3) return null; return lightF(o); };
const calcF = calcLights; calcLights = function () { calcF(); if (G.map.frost) for (const o of G.map.objs) if ((o.t === 'braserh' && lit1(o) || o.t === 'iglu')) for (const l of G.lights) if (Math.abs(l.x - (o.x * 16 + footOf(o)[0] * 8)) < 2 && Math.abs(l.y - (o.y + footOf(o)[1]) * 16 + 12) < 2) l.h = 1; };

/* ---- fauna ---- */
const FAU = {
  ping(p, f, s) { if (s) { p.ell(12, 14, 9, 5, '#38425e'); p.ell(12, 16, 8, 3, '#fbfdff', 1); p.ell(20, 12, 4, 4, '#38425e'); p.rect(23, 12, 3, 2, '#f0a030'); p.set(21, 11, '#fff'); p.rect(2, 13, 3, 2, '#f0a030'); return; } p.ell(12, 13, 6, 8, '#38425e'); p.ell(13, 14, 4, 6, '#fbfdff', 1); p.ell(12, 5, 5, 4, '#38425e'); p.rect(16, 5, 4, 2, '#f0a030'); p.set(14, 4, '#fff'); p.rect(12, 3, 3, 1, '#f4c860'); p.rect(8 + f, 20, 3, 2, '#f0a030'); p.rect(14 - f, 20, 3, 2, '#f0a030'); p.poly([[6, 10], [3, 17 - f * 3], [7, 17]], '#2a3248'); },
  pingu(p, f) { p.ell(12, 16, 5, 6, '#a8b4cc'); p.ell(13, 17, 3, 4, '#f4f8ff', 1); p.ell(12, 10, 4, 4, '#4a5470'); p.ell(13, 11, 3, 2, '#f4f8ff', 1); p.rect(15, 10, 3, 2, '#f0a030'); p.set(13, 10, OUT); p.rect(9 + f, 21, 2, 1, '#f0a030'); p.rect(13 - f, 21, 2, 1, '#f0a030'); },
  foca(p, f) { p.ell(12, 16, 10, 5, '#98a8c0'); p.ell(12, 18, 9, 3, '#c4d0e0', 1); p.ell(20, 11 - f, 5, 5, '#98a8c0'); p.ell(22, 13 - f, 3, 2, '#dfe8f2', 1); p.rect(20, 9 - f, 2, 2, OUT); p.set(20, 9 - f, '#fff'); p.set(24, 12 - f, OUT); p.poly([[3, 15], [0, 11 + f], [1, 18]], '#7c8ca8'); p.poly([[14, 18], [12, 22], [18, 20]], '#7c8ca8'); for (const [x, y] of [[8, 13], [12, 12], [6, 16]]) p.set(x, y, '#6a7a98'); },
  zorro(p, f) { for (const [x, i] of [[7, 0], [10, 1], [15, 0], [18, 1]]) p.rect(x, 17, 2, 5 - (i === f ? 1 : 0), '#d8e2f0'); p.ell(12, 14, 7, 4, '#f6f9ff'); p.ell(20, 10, 4, 4, '#f6f9ff'); p.poly([[17, 7], [17, 1], [20, 6]], '#f6f9ff'); p.poly([[21, 6], [24, 1], [24, 8]], '#f6f9ff'); p.rect(23, 11, 3, 2, '#f6f9ff'); p.set(25, 11, OUT); p.set(21, 9, OUT); p.ell(4, 11 - f, 4, 4, '#eaf0fa'); p.ell(2, 9 - f, 2, 2, '#c4d2e8', 1); },
  liebre(p, f) { p.ell(11, 16 - f * 2, 6, 5, '#f4f6fc'); p.ell(17, 11 - f * 2, 4, 4, '#f4f6fc'); p.rect(15, 2 - f, 2, 8, '#f4f6fc'); p.rect(18, 2 - f, 2, 8, '#f4f6fc'); p.rect(15, 2 - f, 2, 2, '#5a5a74'); p.rect(18, 2 - f, 2, 2, '#5a5a74'); p.set(18, 10 - f * 2, OUT); p.set(21, 12 - f * 2, '#f090a0'); p.ell(4, 15 - f * 2, 2, 2, '#ffffff'); p.rect(8, 20 - f, 4, 2, '#d4dcec'); p.rect(14, 20 - f, 3, 2, '#d4dcec'); },
  perro(p, f, s, c) { for (const [x, i] of [[7, 0], [10, 1], [15, 0], [18, 1]]) p.rect(x, 17, 2, 5 - (i === f ? 1 : 0), sh(c, -.2)); p.ell(12, 14, 7, 4, c); p.ell(12, 16, 5, 2, '#fff4e4', 1); p.ell(20, 9, 4, 4, c); p.rect(22, 10, 4, 3, '#fff4e4'); p.set(25, 10, OUT); p.set(21, 8, OUT); p.rect(16, 5, 3, 7, sh(c, -.35)); p.line(4, 12, 2, 7 + f * 2, c, 2); p.rect(17, 13, 4, 1, '#e0384a'); },
  patin(p, f) { p.ell(11, 15, 7, 4, '#fff6d8'); p.ell(8, 14, 4, 2, '#f0dca8', 1); p.ell(18, 9, 3, 3, '#3f9a68'); p.rect(17, 11, 2, 2, '#ffffff'); p.rect(21, 9, 3, 2, '#f0a030'); p.set(19, 8, OUT); p.rect(10 + f, 19, 2, 3, '#f0a030'); p.rect(13 - f, 19, 2, 3, '#f0a030'); },
  ardilla(p, f) { p.ell(14, 17, 4, 4, '#c8693a'); p.ell(18, 12, 3, 3, '#c8693a'); p.rect(17, 7, 2, 3, '#c8693a'); p.set(19, 11, OUT); p.ell(14, 18, 2, 3, '#fbe4c8', 1); p.ell(8, 12 - f, 4, 7, '#a84f2a'); p.ell(8, 11 - f, 2, 5, '#d8804a', 1); p.rect(13, 20, 4, 2, '#8a3f22'); },
};
const FAUZ = {}; // lienzo de cada animal
const fauS = (t, fr, fl, s, c) => memo(['fau', t, fr, fl, s, c].join(), () => { const p = new Pix(...(FAUZ[t] || [28, 24])); FAU[t](p, fr, s, c || undefined); p.outline(); return (fl ? p.flip() : p).cv(); });
const FAUV = { ping: 20, pingu: 24, foca: 9, zorro: 46, liebre: 58, perro: 34, patin: 16, ardilla: 48 };
const FAUM = { ping: ['¡Cuac! (Formal.)', 'Te hace una reverencia. O ha resbalado.', 'Lleva una piedrecita en el pico. La mira. Te mira. Se la queda.'], pingu: ['¡Pip pip pip!', 'Se te sube al pie. Está calentito.'], foca: ['¡Arf! Aplaude sola.', 'Bosteza. Huele a sardina.'], zorro: ['El zorro blanco te estudia y decide que eres de fiar.'], liebre: ['Mueve la nariz a toda velocidad.'], perro: ['¡Guau! Mueve el rabo con el cuerpo entero.', 'Te trae un palo. Es un palo buenísimo.'], patin: ['Cua, cua. Camina con prisa a ningún sitio.'], ardilla: ['Se guarda una bellota. Ha olvidado dónde. Otra vez.'] };
function mkFau(t, x, y, o = {}) { return { k: 'fau', t, x: x * 16 + 8, y: y * 16 + 12, hx: x * 16 + 8, hy: y * 16 + 12, tt: R() * 3, a: R() * TAU, an: R() * 9, ...(t === 'ping' && R() < .4 ? { c: pick(['#e0566a', '#4a90c0', '#f0b83a', '#5aa86a']) } : {}), ...o }; }
function upFau(e, dt) {
  const p = P(), m = G.map, d = dist(e.x, e.y, p.x, p.y), ice = m.gt(e.x >> 4, e.y - 2 >> 4) === GR.ICE; e.tt -= dt; e.love = Math.max(0, (e.love || 0) - dt);
  const shy = ['zorro', 'liebre', 'ardilla'].includes(e.t); if (shy && d < 46 && p.mv && keys.Shift && !e.love) { e.go = 1; e.a = Math.atan2(e.y - p.y, e.x - p.x); e.tt = 1.2; e.run = 1; }
  if (e.tt <= 0) { e.run = 0; e.go = R() < .55; e.tt = e.go ? .8 + R() * 2 : 1 + R() * 3.4; e.a = dist(e.x, e.y, e.hx, e.hy) > 90 ? Math.atan2(e.hy - e.y, e.hx - e.x) + (R() - .5) : R() * TAU; e.sl = e.t === 'ping' && ice && e.go && R() < .6; }
  if (!e.go || e.love) { e.z = 0; return; } const v = FAUV[e.t] * (e.run ? 2 : 1) * (e.sl ? 3.2 : 1); if (moveE(e, Math.cos(e.a) * v * dt, Math.sin(e.a) * v * dt * .8, 4)) { e.a += 2.2; e.sl = 0; } if (e.sl && !ice) e.sl = 0;
  e.fx = Math.cos(e.a) < 0; e.z = e.t === 'liebre' || e.t === 'ardilla' ? Math.abs(Math.sin(e.an * 1.4)) * 5 : 0;
}
/* Gente que pasea por los pueblos: misma idea que la fauna */
function upGente(e, dt) { const p = P(), m = G.map; e.tt -= dt; if (e.tt <= 0) { e.go = R() < .7; e.dir = ri(0, 3); e.tt = 1.5 + R() * 4; } if (!e.go || dist(e.x, e.y, p.x, p.y) < 16) return; const d = DV[e.dir], x = e.x + d[0] * 32 * dt, y = e.y + d[1] * 32 * dt, tx = x + d[0] * 6 >> 4, ty = y - 3 + d[1] * 5 >> 4; if (m.solid(tx, ty) || ![1, 5, 15].includes(m.gt(tx, ty)) || m.warps.some(w => w.x === tx && w.y === ty)) { e.go = 0; e.tt = .3; } else { e.x = x; e.y = y; } }
const upEntsF = upEnts; upEnts = function (dt) { upEntsF(dt); for (const e of G.map.ents) if (e.k === 'fau') upFau(e, dt); else if (e.k === 'gente') upGente(e, dt); };
const drawEntF = drawEnt; drawEnt = function (e, c, t) {
  if (e.k === 'fau') { const x = e.x - c.x, y = e.y - c.y; if (x < -40 || y < -40 || x > VW + 40 || y > VH + 40) return; const s = fauS(e.t, e.go ? Math.floor(e.an * 1.2) & 1 : 0, e.fx, e.sl ? 1 : 0, e.c); shadow(x, y, Math.max(8, s.width - 8)); X.drawImage(s, Math.round(x - s.width / 2), Math.round(y - s.height + 2 - (e.z || 0))); return; }
  if (e.k === 'gente') return person(e.look, e.x - c.x, e.y - c.y, e.dir, e.go ? Math.floor(e.an * 1.1) % 4 : 0); return drawEntF(e, c, t);
};
const interactF = interact; interact = function (soft) {
  const e = G.map.ents.find(q => (q.k === 'fau' || q.k === 'gente') && near(q, 26) && (G.kb || dist(q.x, q.y - 10, mouse.x + G.cam.x, mouse.y + G.cam.y) < 16));
  if (e && e.k === 'fau') { e.love = 2.4; sfx('talk'); G.fx.push({ k: 't', s: '♥', x: e.x, y: e.y - 26, c: '#ff5a8a', l: 1.2 }); stat('fauna'); return msg(pick(FAUM[e.t])); }
  if (e) { e.go = 0; e.tt = 4; e.dir = Math.abs(P().x - e.x) > Math.abs(P().y - e.y) ? (P().x > e.x ? 2 : 3) : P().y > e.y ? 0 : 1; sfx('talk'); return say(e.who, [e.say]); } return interactF(soft);
};

/* zonas con vida en el valle: aparecen cerca de quien juega y se van al alejarse */
const WILD = [
  { r: [154, 7, 232, 19], n: 9, L: ['ping', 'ping', 'pingu', 'zorro', 'liebre', 'liebre'] }, { r: [154, 22, 232, 47], n: 5, L: ['liebre', 'ardilla', 'zorro'] },
  { r: [80, 10, 146, 45], n: 7, L: ['perro', 'patin', 'ardilla', 'patin', 'perro'] }, { r: [118, 52, 146, 82], n: 4, L: ['ardilla', 'perro', 'patin'] }, { r: [215, 56, 250, 82], n: 5, L: ['patin', 'perro', 'ardilla'] },
];
const MITS = ['¡Han abierto ayuntamiento! Ya nos podemos quejar por escrito.', 'En el parque nuevo hay columpios. Son para niños. Voy a las siete, que no hay nadie.', 'El quiosco suena mejor si no toca mi cuñado.', 'Pía dice que un hogar sin farolillos es solo un tejado.', 'Dicen que en la Caverna Helada hay un pueblo entero de pingüinos.', 'Remedios firma con pluma de ganso. El ganso firma también.', 'Sin abrigo no subas a la cumbre. Mi tío subió en camisa. Volvió en manta.', 'Antes aquí solo había árboles. Ahora hay árboles y vecinos.', 'El impuesto del pan no existe. Todavía.'];
function wild(dt) {
  const m = G.map, p = P(); if (m.id !== 'valle') return; const tx = p.x >> 4, ty = p.y >> 4, inZ = (z, x, y) => x >= z.r[0] && y >= z.r[1] && x <= z.r[2] && y <= z.r[3];
  m.ents = m.ents.filter(e => !(e.k === 'fau' || e.k === 'gente') || dist(e.x, e.y, p.x, p.y) < Math.max(520, VW * .8)); const z = WILD.find(q => inZ(q, tx, ty)); if (!z) return;
  const spot = f => { for (let k = 0; k < 16; k++) { const rx = (VW >> 5) + 5, ry = (VH >> 5) + 5, x = tx + ri(-rx, rx), y = ty + ri(-ry, ry); if (inZ(z, x, y) && !m.solid(x, y) && !m.at(x, y) && f(m.gt(x, y)) && (G.fade > .8 ? dist(x, y, tx, ty) > 3 : fueraVista(x, y))) return [x, y]; } };
  for (let q = G.fade > .8 ? 30 : R() < dt * 4 ? 1 : 0; q--;) {
  if (m.ents.filter(e => e.k === 'fau').length < z.n && G.night < .8) { const s = spot(g => [0, 1, 5, 20, 26].includes(g)); if (s) { const t = pick(z.L); m.ents.push(mkFau(t, ...s, { c: t === 'perro' ? pick(['#c98c54', '#6a5a5a', '#e8c890', '#a8583a']) : '' })); } }
  if (tx > 78 && tx < 147 && ty < 47 && m.ents.filter(e => e.k === 'gente').length < (G.night > .7 ? 2 : 9)) { const s = spot(g => g === 1 || g === 5); if (s) m.ents.push({ k: 'gente', x: s[0] * 16 + 8, y: s[1] * 16 + 12, dir: ri(0, 3), tt: R() * 2, an: R() * 9, who: 'Vecindad de Mitria', say: pick(MITS), look: { hair: pick(CWL.hair), hs: pick(CWL.hs), shirt: pick(CWL.shirt), pants: pick(CWL.pants), skin: ri(0, 3), kid: R() < .22 ? 1 : 0, hat: pick([0, 0, 0, 'straw', 'bow', 'cap']) || undefined } }); }
  }
}
const updateF = update; update = function (dt) { updateF(dt); if (G.mode === 'play' && G.map && !G.ui && !G.dlg && !G.cs) wild(dt); };

/* ---- las cuevas ---- */
const TORCH = L => L.map(([x, y]) => ['torch', x, y]);
Object.assign(GROTS, {
  g_hielo: {
    n: 'Caverna Helada', b: 1, w: 80, h: 62, fz: 1, or: 34, oreL: ['coal', 'coal', 'coal', 'i', 'i', 'gem', 'g'], mon2: [['slime1', 3], ['bat', 2]], fau: [['ping', 6], ['pingu', 3], ['foca', 2], ['zorro', 2], ['liebre', 4]],
    bl: [[40, 53, 9, 4], [40, 40, 14, 6.5], [14, 42, 10, 7], [65, 42, 12, 8], [40, 22, 18, 7.5], [12, 20, 9, 7], [68, 18, 9.5, 7.5], [40, 8, 9, 4]], pa: [[40, 53, 40, 40], [40, 40, 14, 42], [40, 40, 65, 42], [40, 40, 40, 22], [40, 22, 12, 20], [40, 22, 68, 18], [40, 22, 40, 8], [14, 42, 12, 20], [65, 42, 68, 18]], ex: [[40, 59, 'valle', 214, 8]],
    ob: [['carte', 44, 52, { s: 'CAVERNA HELADA. Tres braseros, tres cuevas. Cuando ardan los tres, quien duerme en el fondo abrirá su puerta.' }], ['mnieve', 35, 52], ['campfire', 40, 42], ['tent', 32, 38], ['tent', 46, 38], ['logs', 38, 43], ['wbench', 34, 43], ['crate', 47, 42], ['barrel', 48, 42, { v: 3 }], ['cajas', 45, 44, { v: 4 }], ['carte', 37, 37, { s: 'CAMPAMENTO GRISÚ. ← Filón Negro · Lago Dormido → · Galería de los Susurros ↖ · Villa Pingüino ↗' }], ['vagon', 24, 41], ...[...Array(15)].map((_, i) => ['rail', 16 + i, 42]), ['trineo', 62, 14], ['iglu', 70, 20, { c: '#4a90c0' }], ['mnieve', 65, 20], ['guardian', 12, 17], ['ruina', 27, 20, { v: 1 }], ['ruina', 53, 20, { v: 3 }], ['statue', 33, 18], ['statue', 47, 18], ['crystallamp', 36, 8], ['crystallamp', 44, 8], ['crystallamp', 30, 24], ['crystallamp', 50, 24], ...TORCH([[36, 36], [44, 36], [20, 38], [57, 38], [37, 50], [43, 50]]), ['crystals', 7, 19, { c: '#7cc4f0' }], ['crystals', 17, 22, { c: '#dce4ff' }], ['crystals', 73, 39, { c: '#7cc4f0' }]],
    doors: [[10, 34, 'g_filon'], [71, 32, 'g_lago'], [8, 11, 'g_cristal'], [72, 8, 'g_ping'], [40, 2, 'g_gigante', 1]], ice: [[40, 23, 11, 4], [66, 44, 8, 4], [13, 24, 5, 2]], snow: [[40, 53, 6, 2], [68, 17, 7, 4], [14, 44, 5, 2]],
    sec: [{ k: 'sw', a: [12, 48, 12, 56], r: [12, 56, 6, 2.6], ob: [['xchest', 9, 56, { k: 'ladron' }], ['candles', 12, 55], ['skull', 15, 55], ['crate', 16, 57]] }, { k: 'se', a: [70, 49, 71, 55], r: [70, 56, 6, 2.6], ob: [['xchest', 73, 56, { k: 'nevera' }], ['ping', 0, 0], ['crystals', 67, 55, { c: '#f098c0' }], ['sofa', 69, 56, { c: '#4a7ab0' }]] }, { k: 'c', a: [24, 23, 24, 33], r: [24, 33, 4, 2], ob: [['xchest', 24, 33, { k: 'poeta' }], ['candles', 22, 33]] }],
  },
  g_filon: {
    n: 'Filón Negro', b: 0, w: 54, h: 42, fz: 1, or: 40, oreL: ['coal', 'coal', 'coal', 'coal', 'c', 'i', 'gem'], mon2: [['bat', 4], ['golem', 2], ['slime1', 3]], fau: [['liebre', 1]],
    bl: [[27, 35, 7, 3.5], [27, 24, 15, 6.5], [9, 22, 7, 7], [44, 20, 7, 7.5], [27, 9, 13, 5]], pa: [[27, 35, 27, 24], [27, 24, 9, 22], [27, 24, 44, 20], [27, 24, 27, 9], [9, 22, 27, 9], [44, 20, 27, 9]], ex: [[27, 40, 'g_hielo', 0, 0], [9, 34, 'g_cristal', 38, 30]],
    ob: [...[...Array(27)].map((_, i) => ['rail', 13 + i, 23]), ['vagon', 18, 22], ['vagon', 34, 24], ['braserh', 27, 7, { n: 1 }], ['wbench', 23, 7], ['cajas', 31, 7, { v: 1 }], ['barrel', 33, 8, { v: 0 }], ['barrel', 20, 8, { v: 2 }], ['coal', 40, 17], ['coal', 47, 18], ['coal', 7, 19], ['campfire', 9, 24], ['stool', 7, 24], ['stool', 11, 24], ['carte', 30, 34, { s: 'FILÓN NEGRO. Prohibido cantar: las piedras se saben la letra y corrigen.' }], ...TORCH([[21, 20], [33, 20], [16, 26], [38, 26], [24, 5], [30, 5]])], snow: [[27, 35, 4, 1.6]],
  },
  g_lago: {
    n: 'Lago Dormido', b: 1, w: 58, h: 42, fz: 1, or: 12, oreL: ['i', 'gem', 'coal'], fau: [['ping', 9], ['pingu', 5], ['foca', 5]], mon2: [['bat', 1]],
    bl: [[29, 20, 24, 12], [29, 35, 5, 3.5], [9, 9, 6, 4]], pa: [[29, 35, 29, 24], [9, 9, 20, 15]], ex: [[29, 40, 'g_hielo', 0, 0], [45, 35, 'valle', 190, 8]], wa: [[20, 19, 2.6, 1.6], [38, 21, 2.4, 1.5]],
    ob: [['braserh', 8, 8, { n: 2 }], ['varado', 27, 13], ['xchest', 32, 13, { k: 'lago' }], ['seat', 21, 28], ['crate', 24, 28], ['carte', 33, 32, { s: 'LAGO DORMIDO. Se pesca por los agujeros. Los agujeros también pescan.' }], ['crystallamp', 12, 26], ['crystallamp', 46, 26], ['crystallamp', 13, 13], ['crystallamp', 46, 13], ['mnieve', 24, 34], ['barrel', 34, 28, { v: 1 }], ['crystals', 51, 20, { c: '#7cc4f0' }], ['crystals', 6, 10, { c: '#a8f0d0' }]], ice: [[29, 20, 17, 7]], snow: [[29, 30, 8, 2], [9, 9, 4, 2]],
  },
  g_cristal: {
    n: 'Galería de los Susurros', b: 3, w: 52, h: 40, fz: 1, or: 18, oreL: ['gem', 'gem', 'gem', 'g', 'coal'], mon2: [['bat', 2]], fau: [['zorro', 2], ['liebre', 2]],
    bl: [[26, 32, 6, 3.5], [26, 21, 16, 7], [9, 12, 6, 5], [43, 12, 6, 5], [26, 7, 10, 4]], pa: [[26, 32, 26, 21], [26, 21, 9, 12], [26, 21, 43, 12], [26, 21, 26, 7], [9, 12, 26, 7], [43, 12, 26, 7]], ex: [[26, 37, 'g_hielo', 0, 0], [38, 31, 'g_filon', 9, 33]],
    ob: [['braserh', 26, 5, { n: 3 }], ['cantor', 20, 20, { c: '#f0c04a', q: 3 }], ['cantor', 32, 20, { c: '#6ab8f0', q: 0 }], ['cantor', 23, 24, { c: '#f098c0', q: 2 }], ['cantor', 29, 24, { c: '#7ae0a0', q: 1 }], ['carte', 29, 31, { s: 'Canta primero el cielo, luego la hierba, luego la flor. El sol, siempre el último.' }], ['crystals', 8, 10, { c: '#c890f4' }], ['crystals', 11, 13, { c: '#7cc4f0' }], ['crystals', 6, 13, { c: '#8ae0a0' }], ['crystals', 42, 10, { c: '#f098c0' }], ['crystals', 45, 13, { c: '#f0c04a' }], ['crystals', 40, 13, { c: '#c890f4' }], ['crystals', 14, 20], ['crystals', 38, 22, { c: '#8ae0f0' }], ['crystals', 20, 6, { c: '#c890f4' }], ['crystals', 32, 6, { c: '#7cc4f0' }], ['glow', 18, 25], ['glow', 34, 18], ['glow', 22, 32], ['xchest', 43, 9, { k: 'eco' }], ['lectern', 9, 9]], ice: [[26, 17, 5, 1.8]],
  },
  g_ping: {
    n: 'Villa Pingüino', b: 1, w: 50, h: 38, fz: 1, or: 6, oreL: ['coal', 'gem'], fau: [['ping', 13], ['pingu', 9], ['foca', 2]],
    bl: [[25, 18, 20, 10], [25, 31, 5, 4], [25, 7, 8, 3.5]], pa: [[25, 31, 25, 18], [25, 18, 25, 7]], ex: [[25, 36, 'g_hielo', 0, 0]], wa: [[38, 22, 2.4, 1.5]],
    ob: [['reyp', 25, 8], ['rrug', 23, 9, { over: 1, w: 5, h: 2, c: '#f4ead8', q: '#c8485a' }], ['banner', 21, 6, { c: '#4a90c0' }], ['banner', 29, 6, { c: '#4a90c0' }], ['iglu', 9, 14, { c: '#e0566a' }], ['iglu', 15, 11, { c: '#5aa86a' }], ['iglu', 32, 11, { c: '#f0b83a' }], ['iglu', 38, 14, { c: '#8a5ad0' }], ['iglu', 11, 21, { c: '#4a90c0' }], ['iglu', 32, 24, { c: '#e0803a' }], ['campfire', 25, 19], ['seat', 22, 19], ['seat', 27, 19], ['crate', 20, 25], ['cajas', 17, 26, { v: 2 }], ['barrel', 30, 17, { v: 1 }], ['trineo', 29, 27], ['mnieve', 20, 13], ['mnieve', 30, 14], ['clamp', 19, 17], ['clamp', 31, 20], ['clamp', 25, 13], ['clamp', 24, 27], ['carte', 28, 30, { s: 'VILLA PINGÜINO. Población: bastante. Prohibido correr. Permitido resbalar.' }]], ice: [[17, 19, 5, 2.6], [35, 19, 4, 2]], snow: [[25, 12, 12, 3], [25, 25, 9, 2.5], [40, 16, 4, 3], [9, 18, 4, 2]],
  },
  g_gigante: {
    n: 'Sala del Gran Durmiente', b: 1, w: 48, h: 36, fz: 1, or: 8, oreL: ['g', 'gem', 'gem'], fau: [['pingu', 3], ['liebre', 2]],
    bl: [[24, 15, 18, 9.5], [24, 28, 4.5, 5]], pa: [[24, 28, 24, 15]], ex: [[24, 34, 'g_hielo', 0, 0]], ob: [['gigante', 20, 11], ['xchest', 30, 12, { k: 'gigante' }], ['candles', 17, 13], ['candles', 31, 14], ['crystallamp', 11, 14], ['crystallamp', 37, 14], ['crystallamp', 18, 21], ['crystallamp', 30, 21], ['crystals', 12, 11, { c: '#dce4ff' }], ['crystals', 36, 11, { c: '#7cc4f0' }], ['basket', 18, 14], ['obook', 19, 15, { over: 1 }]], ice: [[24, 19, 6, 2]], snow: [[24, 24, 3, 2]],
  },
});
const FZ = Object.keys(GROTS).filter(k => GROTS[k].fz);
/* añade a cada cueva el suelo, los pasadizos ocultos y las puertas interiores */
const makeGrotF = makeGrot; makeGrot = function (id) {
  const D = GROTS[id], m = makeGrotF(id); if (!D.fz) return m; m.frost = 1; const CFs = [GR.CF, GR.ICE, GR.SNOW], put = (t, x, y, o) => { const n = { t, x, y, fix: 1, ...o }, [w, h] = footOf(n); if (n.over || m.free(x, y, w, h)) m.add(n); };
  const paint = (L, t, wob) => { for (const [cx, cy, rx, ry] of L || []) for (let y = 2; y < D.h - 2; y++) for (let x = 1; x < D.w - 1; x++) if (m.gt(x, y) === GR.CF && Math.pow((x - cx) / rx, 2) + Math.pow((y - cy) / ry, 2) + (noise(x / 2.4, y / 2.4, 91) - .5) * wob < 1) m.g[m.i(x, y)] = t; };
  paint(D.snow, GR.SNOW, .7); paint(D.ice, GR.ICE, .5);
  for (let y = 2; y < D.h - 2; y++) for (let x = 1; x < D.w - 1; x++) if (m.gt(x, y) === GR.CF) { const n = noise(x / 5, y / 4, D.w + 5); if (n > .72 && id !== 'g_filon') m.g[m.i(x, y)] = GR.SNOW; else if (n < .2 && D.b === 1) m.g[m.i(x, y)] = GR.ICE; }
  for (const s of D.sec || []) { // pasadizo tapado por una pared que se rompe a pico
    const [x0, y0, x1, y1] = s.a, [cx, cy, rx, ry] = s.r; for (let y = 2; y < D.h - 1; y++) for (let x = 1; x < D.w - 1; x++) if (Math.pow((x - cx) / rx, 2) + Math.pow((y - cy) / ry, 2) < 1) m.g[m.i(x, y)] = GR.CF;
    const n = Math.abs(y1 - y0); let wl = null; for (let i = 0; i <= n; i++) { const x = Math.round(lerp(x0, x1, i / n)), y = y0 + i, px = Math.round(lerp(x0, x1, Math.max(0, i - 1) / n)); const was = m.gt(x, y); m.g[m.i(x, y)] = GR.CF; if (px !== x) m.g[m.i(px, y)] = GR.CF; if (!wl && !CFs.includes(was)) wl = [x, y]; } if (wl && !P0fl('fw_' + s.k)) m.add({ t: 'grieta', x: wl[0], y: wl[1], fix: 1, k: s.k, hp: 4 }); for (const q of s.ob) if (OS[q[0]]) put(...q);
  }
  m.doorAt = {}; for (const [x, y0, to, sealed] of D.doors || []) { let y = y0; while (y < D.h - 3 && !CFs.includes(m.gt(x, y))) y++; m.objs.filter(o => Math.abs(o.x - x) < 2 && o.y >= y - 1 && o.y <= y + 1).forEach(o => m.del(o)); m.g[m.i(x, y - 1)] = GR.CF; for (let i = -1; i < 2; i++) for (let j = 0; j < 2; j++) if (m.gt(x + i, y + j) === GR.CW) m.g[m.i(x + i, y + j)] = GR.CF; const E = GROTS[to].ex[0]; m.add({ t: 'boca', x, y: y - 1, fix: 1, over: 1 }); m.warps.push({ x, y: y - 1, to, tx: E[0], ty: E[1] - 1 }); m.doorAt[to] = [x, y]; if (sealed && !giantOpen()) m.add({ t: 'puertah', x, y, fix: 1 }); }
  const r = RNG(D.w * 31 + D.h); for (let i = 0, k = 0; k < D.w * D.h / 46 && i < 4000; i++) { const x = 2 + r() * (D.w - 4) | 0, y = 4 + r() * (D.h - 7) | 0; if (CFs.includes(m.gt(x, y)) && m.gt(x, y - 1) === GR.CW && m.free(x, y) && !m.warps.some(w => Math.abs(w.x - x) < 3 && Math.abs(w.y - y) < 5)) { m.add({ t: 'carambano', x, y, v: i % 3, fix: 1 }); k++; } }
  stockGrot(m); return m;
};
const P0fl = k => !!(G.p && G.p.fl && G.p.fl[k]), giantOpen = () => [1, 2, 3].every(n => P0fl('br_' + n));
const stockF = stockGrot; stockGrot = function (m, r = R) {
  stockF(m, r); const D = GROTS[m.id]; if (!D || !D.fz) return;
  const spot = e => { for (let k = 0; k < 80; k++) { const x = 2 + r() * (m.w - 4) | 0, y = 3 + r() * (m.h - 6) | 0; if ((e ? [10, 20, 26] : [10, 26]).includes(m.gt(x, y)) && m.free(x, y) && !m.warps.some(w => Math.abs(w.x - x) < 3 && Math.abs(w.y - y) < 6) && (e || ![[1, 0], [-1, 0]].some(q => m.at(x + q[0], y)))) return [x, y]; } };
  for (let i = 0; i < D.or; i++) { const s = spot(); if (s) m.add({ t: 'ore', x: s[0], y: s[1], m: pick(D.oreL, r), hp: 5, gen: 1 }); } for (let i = 0; i < D.or * .5; i++) { const s = spot(); if (s) m.add(r() < .6 ? { t: 'rock', x: s[0], y: s[1], v: r() * 4 | 0, hp: 3, gen: 1 } : { t: 'crystal', x: s[0], y: s[1], v: r() * 3 | 0, hp: 3, gen: 1 }); }
  const E = m.warps[0]; for (const [t, n] of D.mon2 || []) for (let i = 0; i < n; i++) { const s = spot(1); if (s && dist(s[0], s[1], E.x, E.y) > 14) { const q = mkMon(t, s[0] * 16 + 8, s[1] * 16 + 8, m.id === 'g_hielo' ? 1 : 3); if (m.id === 'g_hielo') q.dmg = Math.ceil(q.dmg * .55); m.ents.push(q); } } for (const [t, n] of D.fau || []) for (let i = 0; i < n; i++) { const s = spot(1); if (s) m.ents.push(mkFau(t, ...s)); }
};
/* las salidas de cada cueva interior devuelven a su puerta */
const interF = interiors; interiors = function () { const Q = interF(), H = Q.g_hielo; for (const k in H.doorAt) for (const w of Q[k].warps) if (w.to === 'g_hielo') [w.tx, w.ty] = [H.doorAt[k][0], H.doorAt[k][1] + 1]; return Q; };

/* ---- secretos y encuentros ---- */
Object.assign(LOOT, { gigante: 'opal:3,diamond:2,f_ice:2,gold:1500', ladron: 'n_doub:1,topaz:2,gold:450', nevera: 'cakeb:2,f_sword:1,gold:300', poeta: 'd_scroll:1,hotch:2,gold:180', lago: 'n_spy:1,n_pearl:1,gold:600', eco: 'sapphire:2,amethyst:2,gold:350' });
Object.assign(EGGS, { gigante: 'El Gran Durmiente', ping: 'Amistad pingüina', eco: 'La canción de los cristales', ladron: 'El escondite del ladrón friolero', nevera: 'La nevera secreta', poeta: 'El rincón del poeta helado' });
const xchF = XACT.xchest; XACT.xchest = function (o) { const f = P0fl('x_' + o.k); xchF(o); if (!f && EGGS[o.k] && ['gigante', 'ladron', 'nevera', 'poeta'].includes(o.k)) secret(o.k); if (!f && o.k === 'poeta') say('Una nota congelada', ['«Aquí escribí el mejor verso de mi vida. Luego estornudé y se me congeló.»']); };
const sealTxt = () => `Tres huecos esperan tres fuegos. Arden ${[1, 2, 3].filter(n => P0fl('br_' + n)).length} de 3.`;
Object.assign(XACT, {
  puertah() { say('Puerta de hielo', [sealTxt(), 'Hay un brasero apagado en el Filón Negro, otro junto al Lago Dormido y otro en la Galería de los Susurros.']); },
  braserh(o) {
    if (lit1(o)) return msg('Da un calor estupendo'); const c = count('coal') ? 'coal' : count('torch') ? 'torch' : ''; if (!c) return say('Brasero apagado', ['Con un trozo de carbón prendería enseguida. En estas cuevas sobra: busca vetas negras y usa el pico.']);
    ask('', 'Brasero apagado', `¿Lo enciendes con 1 de ${ITEMS[c].name.toLowerCase()}?`, [['Encender', () => { take(c); P().fl['br_' + o.n] = 1; sfx('level'); burst(o.x * 16 + 8, o.y * 16 - 8, '#ffb040', 26, 90); G.shake = .3; const H = G.maps.g_hielo; if (giantOpen()) { H.objs.filter(q => q.t === 'puertah').forEach(q => H.del(q)); G.banner = { s: 'Algo enorme cambia de postura', u: 'La puerta de hielo del norte se ha derretido', t: 5 }; } else msg(sealTxt()); }], ['Ahora no', () => { }]]);
  },
  gigante() { say('El Gran Durmiente', ['Zzz… grrrumf… zzz…', 'Lleva una bufanda igual que la del yeti de la cumbre. Será de familia.', P0fl('x_gigante') ? 'Parece que sonríe.' : 'Ha dejado un cofre al lado de la almohada. Tiene tu tamaño de letra: «Para quien traiga el calor».']); },
  cantor(o) { const m = G.map; o.sg = G.t + .8; sfx('magic', [1, 1.25, 1.5, 1.9][o.q]); G.fx.push({ k: 't', s: '♪', x: o.x * 16 + 8, y: o.y * 16 - 26, c: '#fff', l: 1.2 }); m.song = o.q === (m.song || 0) ? (m.song || 0) + 1 : o.q === 0 ? 1 : 0; if (m.song === 4) { m.song = 0; if (secret('eco')) giveL('diamond:1,essence:5'); else msg('Los cristales tararean contigo'); } else if (!m.song) msg('Desafina. Vuelve a empezar.'); },
  reyp() { const p = P(); if (P0fl('rey')) return say('Emperador Pingo III', [pick(['El pueblo te saluda. Con las aletas, que es lo que hay.', 'Hemos votado. Eres pingüino de honor. No hay carné: se nos moja.', 'Si oyes ronquidos detrás del hielo del norte, no los despiertes. Es mi primo.'])]); const F0 = p.inv.filter(s => s && ITEMS[s.id].cat === 'fish'), n = F0.reduce((a, s) => a + s.n, 0); if (n < 3) return say('Emperador Pingo III', ['Cuac. Eres grande y no tienes plumas. Sospechoso.', 'Trae tres pescados para el banquete y hablaremos de amistad.', 'Los agujeros del Lago Dormido dan buena pesca.']); ask('', 'Emperador Pingo III', '¡Eso que huelo es pescado! ¿Tres piezas para el banquete?', [['Compartir 3', () => { let k = 3; for (const s of F0) { const q = Math.min(k, s.n); take(s.id, q); k -= q; if (!k) break; } p.fl.rey = 1; giveL('crampon:1,gold:400'); secret('ping'); }], ['Ni una raspa', () => { }]]); },
  iglu() { msg(pick(['Dentro huele a sopa de sardina.', 'Alguien dentro ronca en do menor.', 'Un cartel diminuto: «Pasa sin llamar. Agáchate.»'])); }, trineo() { msg('Un trineo rojo. Quien lo use la próxima vez, que frene.'); }, grieta() { msg('La pared suena a hueco. Un buen golpe de pico…'); }, coal() { msg('Carbón apilado. Tiene dueño y bigote.'); }, carambano() { msg('Un carámbano. No lo chupes.'); },
});
const toolF = toolHit; toolHit = function (id, tx, ty) {
  const m = G.map, o = m.at(tx, ty); if (id === 'pick' && o && o.t === 'grieta') { const p = P(); o.sk = .2; sfx('mine'); burst(tx * 16 + 8, ty * 16 + 6, '#c2f0fc', 9); o.hp -= 1 + p.tl.pick; if (o.hp <= 0) { m.del(o); p.fl['fw_' + o.k] = 1; G.shake = .25; sfx('level'); burst(tx * 16 + 8, ty * 16 + 6, '#ffffff', 26, 100); msg('¡Había un pasadizo detrás!'); } return; }
  return toolF(id, tx, ty);
};
/* al cargar o empezar, las cuevas se rehacen con lo que ya sabe la partida */
function syncFrost() { const H = G.maps.g_hielo; if (!H) return; H.objs.filter(o => o.t === 'grieta' && P0fl('fw_' + o.k) || o.t === 'puertah' && giantOpen()).forEach(o => H.del(o)); if (!giantOpen() && !H.objs.some(o => o.t === 'puertah')) { const [x, y] = H.doorAt.g_gigante; H.add({ t: 'puertah', x, y, fix: 1 }); } }

/* ---- frío ---- */
const COLDT = 45; // segundos que aguantas sin abrigo antes de perder vida
const surviveF = survive; survive = function (dm, dt) {
  const p = P(); if (!coldZone()) { p.cold = Math.max(0, (p.cold || 0) - dt / 5); return surviveF(dm, dt); }
  const safe = hasCoat(), fire = G.lights.some(l => l.h && dist(l.x, l.y, p.x, p.y) < 62), warm = p.warm > 0, c0 = p.cold || 0; if (p.temp < 24) p.temp = 24; surviveF(dm, dt); if (p.temp < (safe ? 45 : 24)) p.temp = safe ? 45 : 24; if (p.dead) return;
  if (safe || fire || warm) { p.cold = Math.max(0, c0 - dt / (fire ? 4 : 9)); return; } p.cold = Math.min(1, c0 + dt / COLDT);
  if (c0 === 0 && !(G.coldT > G.t)) { G.coldT = G.t + 40; msg('Aquí hace un frío de mil demonios. Necesitas un abrigo.', 'coat'); } if (c0 < .6 && p.cold >= .6) { msg('Empiezas a tiritar: busca fuego o algo caliente'); sfx('no'); } if (c0 < 1 && p.cold >= 1) { msg('¡Te congelas! Pierdes vida poco a poco'); sfx('hurt'); }
  if (p.cold >= 1 && !G.god) { p.hp -= dt * 1.15; p.coldN = (p.coldN || 0) + dt; if (p.coldN > 2) { p.coldN = 0; floatT('-2 frío', p.x, p.y - 30, '#a8e4ff'); sfx('hurt', .7); for (let i = 0; i < 5; i++) G.fx.push({ k: 'p', x: p.x + (R() - .5) * 14, y: p.y - 22, vx: (R() - .5) * 20, vy: -8, g: 20, c: '#e8faff', l: .8, s: 1 }); } if (p.hp <= 0) die(); }
};
const hudF = hud; hud = function () {
  const p = P(), k = p.cold || 0; if (k > .02 && !G.ui) {
    if (k > .45) { const a = (k - .45) * .9; X.fillStyle = '#e4f8ff'; for (let i = 0; i < 90; i++) { const e = i & 3, q = hash(i, 5, 92), d = hash(i, 6, 92) * 26 * k + 3, s = 3 + hash(i, 7, 92) * 9; X.globalAlpha = a * (.35 + hash(i, 8, 92) * .5); if (e === 0) X.fillRect(q * VW | 0, 0, s, d); else if (e === 1) X.fillRect(q * VW | 0, VH - d | 0, s, d + 1); else if (e === 2) X.fillRect(0, q * VH | 0, d, s); else X.fillRect(VW - d | 0, q * VH | 0, d + 1, s); } X.globalAlpha = 1; }
    const w = 104, x = VW - w >> 1, y = 22, hot = k >= 1 && (G.t * 4 | 0) % 2; rr(x, y, w, 15, '#eefaff', '#0d0912'); T('Frío', x + 7, y + 4, UI.ink); F(x + 31, y + 5, w - 38, 6, '#16304a'); F(x + 32, y + 6, (w - 40) * k, 4, hot ? '#ff6a7a' : k > .6 ? '#5a9aff' : '#7ad0f8'); F(x + 32, y + 6, (w - 40) * k, 1, '#e8fbff');
  } hudF();
};
const drawPlF = drawPlayer; drawPlayer = function (c, t) { const p = P(), L = p.look; if (hasCoat() && coldZone()) p.look = { ...L, shirt: '#c85a3a', pants: '#a8482e', hat: 'hood' }; try { drawPlF(c, t); } finally { p.look = L; } if (!p.dead && coldZone() && (t % 2.6) < .9) { const k = t % 2.6; X.globalAlpha = .5 * (1 - k); X.fillStyle = '#fff'; X.fillRect(Math.round(p.x - c.x + (p.dir === 3 ? -12 : 6) + (p.dir === 3 ? -k * 8 : k * 8)), Math.round(p.y - c.y - 17 - k * 5), 4 + (k * 4 | 0), 3); X.globalAlpha = 1; } };

/* ---- quien vende abrigo ---- */
NPCS.grisu = { name: 'Grisú', job: 'Capataz', look: { hair: '#b8a898', hs: 'short', shirt: '#e0a83a', pants: '#3a4a6a', skin: 1, beard: 1, hat: 'hood' }, love: ['stew', 'coal', 'hotch'], like: ['coffee', 'cheese', 'i_ore'], h: [[0, 'g_hielo', 42, 41]], say: ['Primera norma de la caverna: junto al fuego. Segunda norma: no hay más normas.', 'El carbón bueno está en el Filón Negro, por la boca del oeste.', 'Hay paredes con grietas. Las grietas son la pared diciendo «dale».', 'Tres braseros, tres cuevas. Encendí uno hace años. Lo apagó un pingüino por educación.'] };
Object.assign(XSHOP, { nieves: { n: 'Mochila de Nieves', s: () => [['coat', 900], ['crampon', 650], ['hotch', 120], ['stew', 320], ['torch', 18], ['bandage', 70], ['oil', 45]] }, grisu: { n: 'Suministros de Grisú', s: () => [['coat', 1100], ['crampon', 650], ['hotch', 140], ['coal', 40], ['torch', 20], ['oil', 50], ['stew', 330], ['bandage', 80]] } });
const TALKX = { nieves: ['Comprar abrigo', () => G.ui = { k: 'shop', shop: 'nieves' }], grisu: ['Suministros', () => G.ui = { k: 'shop', shop: 'grisu' }] }; // id: [texto, acción]
const talkF = talk; talk = function (n) { talkF(n); const d = G.dlg, q = TALKX[n.id]; if (d && q && d.id === n.id && d.ch.length && d.ch[d.ch.length - 1][0] === 'Adiós') d.ch.splice(d.ch.length - 1, 0, [q[0], () => { sfx('open'); q[1](n); }]); };

/* ---- la cumbre: placas de hielo, cartel y segunda boca ---- */
function dressCumbre(m) {
  if (!m || m.w < AW) return; const wx = 190; let y = 0; while (y < 20 && m.gt(wx, y) !== GR.CLIFF) y++; if (!m.warps.some(w => w.to === 'g_lago')) m.warps.push({ x: wx, y: y + 1, to: 'g_lago', tx: 45, ty: 34 }); if (m.objs.some(o => o.fz)) return;
  const F = (t, a, b, o) => { const [w, h] = footOf({ t, ...o }); m.objs.filter(q => !q.fix && q.x >= a && q.x < a + w && q.y >= b && q.y < b + h).forEach(q => m.del(q)); if ((o || {}).over || m.free(a, b, w, h)) m.add({ t, x: a, y: b, fix: 1, fz: 1, ...o }); }; F('hueco', wx, y + 1, { over: 1 }); m.objs.filter(q => !q.fix && Math.abs(q.x - wx) < 2 && q.y > y + 1 && q.y < y + 4).forEach(q => m.del(q));
  F('carte', 211, 9, { s: 'CAVERNA HELADA. Con abrigo, un paseo. Sin abrigo, tres cuartos de minuto.' }); F('trineo', 216, 9); F('iglu', 160, 9, { c: '#e0566a' }); F('carte', 180, 17, { s: 'Ojo con las placas de hielo: frenan a cualquiera sin crampones.' }); F('mnieve', 188, 9);
  for (let j = 8; j < 20; j++) for (let i = 154; i < 232; i++) if (m.gt(i, j) === 0 && !m.hi[m.i(i, j)] && noise(i / 4, j / 3, 95) > .69 && !m.at(i, j)) m.g[m.i(i, j)] = GR.ICE; m.ch = {};
}
const genF = genValle; genValle = function (s) { const m = genF(s); dressCumbre(m); return m; };
const loadF = load; load = function () { const r = loadF(); if (r) { dressCumbre(G.maps.valle); syncFrost(); } return r; };
const newF = newGame; newGame = function (...a) { const r = newF(...a); syncFrost(); return r; };
