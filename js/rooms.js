'use strict';
/* ===== Salas: marco, paredes, más muebles, distribución y vida ===== */

/* ---- estilo de cada sala: f = marco, w = papel, k = tipo de pared, z = zócalo ---- */
const ROOMS = {
  house: { f: '#a9693f', k: 'board', w: ['#fbeedd', '#eed8c0'], z: '#b87650', tile: ['#a995a6', '#b5a2b0', '#c8b8c2'], fl: 'octo', zones: [[4, 3, 5, 2, 'herring']] },
  shop: { f: '#b57a4c', k: 'stripe', w: ['#fbf0d2', '#ecd9a8'], z: '#c47e5a', tile: ['#7db5a7', '#8fc6b4', '#6ba394'], fl: 'diamond' },
  smith: { f: '#6c5f6c', k: 'stone', w: ['#a79ba4', '#978b96'], z: '#7c6a70', zones: [[8, 3, 5, 7, 'flag'], [1, 3, 3, 1, 'flag']] },
  museum: { f: '#7d5a52', k: 'column', w: ['#7584c0', '#6675b2'], z: '#8a5a48', tile: ['#d3c7e2', '#e0d6ec', '#beb0d4'], fl: 'diamond' },
  inn: { f: '#7c444c', k: 'timber', w: ['#fbe8cc', '#f0d4ac'], z: '#8a4e44', zones: [[1, 3, 6, 2, 'octo'], [9, 3, 5, 2, 'herring']] },
  tower: { f: '#6a4674', k: 'stone', w: ['#8a76b0', '#7c68a2'], z: '#5a3c68', col: 1, wood: ['#7c5f86', '#75587f', '#5c4468'] },
  faro: { f: '#d9cdca', k: 'lattice', w: ['#e4eef2', '#c6dae2'], z: '#7fa8bc', wood: ['#dcb48a', '#d6ac80', '#bd9068'] },
};
const WALLS = {
  board: (X0, y, w) => X0 % 8 === 0 ? sh(w[1], -.12) : X0 % 8 === 1 ? sh(w[0], .4) : w[0],
  stripe: (X0, y, w) => { const s = (X0 + 4) % 16; return s === 0 || s === 8 ? sh(w[1], -.07) : s < 8 ? w[0] : w[1]; },
  stone: (X0, y, w) => { const r = y >> 3, q = X0 + (r & 1) * 10, b = Math.floor(q / 20), u = q % 20, v = y & 7; return u === 0 || v === 0 ? sh(w[1], -.3) : v === 1 || u === 1 ? sh(w[0], .16) : hash(b, r, 9) > .55 ? w[0] : w[1]; },
  column: (X0, y, w) => { const a = Math.abs(X0 % 16 - 8) + Math.abs(y % 16 - 8); return a === 5 ? sh(w[0], .22) : a < 2 ? '#d8c890' : (X0 % 16 < 1 && y % 4 < 2) ? w[1] : w[0]; },
  timber: (X0, y, w) => { const u = (X0 + 64) % 80, d = Math.abs(u - 40), e = 9 + Math.pow(d / 40, 3) * 22; return d > 36 || y < e ? (y > e - 1.5 && d < 36 || d === 37 ? '#4a2a2c' : u % 7 === 0 ? '#7a4a40' : '#8a5648') : y < e + 2 ? sh(w[1], -.15) : w[0]; },
  lattice: (X0, y, w) => { const a = (X0 + y) & 7, b = (X0 - y) & 7, u = X0 % 48 - 24, top = 18 + u * u * .03; return y < top ? '#f6f0ea' : y < top + 1.4 ? '#8fb4c4' : a === 0 || b === 0 ? '#f6fafa' : w[1]; },
};
function floorKind(m, x, y) {
  const g = m.gt(x, y), S = ROOMS[m.id] || {}; if (g === GR.SLAB) return floorKind(m, x, y - 1);
  for (const z of S.zones || []) if (x >= z[0] && y >= z[1] && x < z[0] + z[2] && y < z[1] + z[3]) return z[4];
  return g === GR.TILE ? (S.fl || 'diamond') : g === GR.WALL || g === GR.TOP || g === GR.VOID ? '' : 'planks';
}
const PADR = 32;
function roomCanvas(m) { if (m.ch.room) return m.ch.room; const g = roomCanvasG(m); for (; ;) { const r = g.next(); if (r.done) return r.value; } }
function* roomCanvasG(m) { // por partes, para poder pintarla antes de entrar
  const S = ROOMS[m.id] || ROOMS.house, W = m.w * 16 + PADR * 2, H = m.h * 16 + PADR * 2, p = new Pix(W, H), x0 = 16, x1 = (m.w - 1) * 16, y0 = 0, y1 = (m.h - 2) * 16, T0 = 26;
  const f = S.f, hi = sh(f, .28), lo = sh(f, -.25), deep = sh(f, -.62), put = (x, y, v) => { p.d[(y + PADR) * W + x + PADR] = C(v); };
  for (let y = -PADR; y < H - PADR; y++) { if (y % 4 === 0) yield; for (let x = -PADR; x < W - PADR; x++) {
    const dx = Math.max(x0 - x, x - x1 + 1, 0), dy = Math.max(y0 - y, y - y1 + 1, 0), d = Math.max(dx, dy);
    if (d) {
      const q = Math.max(0, dx - T0 + 7), r = Math.max(0, dy - T0 + 7), e = Math.max(d, q && r ? T0 - 7 + Math.hypot(q, r) : 0); if (e > T0 + .4) continue;
      put(x, y, e < 2 ? OUT : e < 3 ? hi : e < 8 ? f : e < 9 ? lo : e < 10 ? OUT : e < 13 ? deep : e < 14 ? OUT : e < 15 ? hi : e < 24 ? f : e < 25.5 ? lo : OUT); continue;
    }
    let v; const tx = x >> 4, ty = y >> 4;
    if (y < 48) {
      if (y < 1) v = hi; else if (y < 6) v = x % 14 < 3 && y > 2 ? sh(S.z, -.45) : y < 3 ? S.z : sh(S.z, -.18); else if (y < 7) v = OUT;
      else if (y > 46) v = OUT; else if (y > 36) v = y === 37 ? sh(S.z, .35) : y === 38 ? S.z : y === 39 ? sh(S.z, -.4) : y > 44 ? sh(S.z, -.35) : x % 16 < 1 ? sh(S.z, -.35) : x % 16 === 1 ? sh(S.z, .18) : S.z;
      else { v = WALLS[S.k](x, y, S.w); if (y < 10) v = sh(v, -.2); }
      if (S.k === 'column' || S.col) { const u = (x + 34) % 80; if (u < 10 && y > 6 && y < 47) { const cc = S.col ? '#a08cc0' : '#e8dcd0'; v = u === 0 || u === 9 ? OUT : y < 10 || y > 42 ? sh(cc, .1) : u < 3 ? sh(cc, .3) : u > 6 ? sh(cc, -.25) : u === 5 ? sh(cc, -.12) : cc; } }
      if (y > 6 && y < 47 && (x < x0 + 4 || x >= x1 - 3)) v = sh(v, -.16);
    } else {
      const k = floorKind(m, tx, ty); v = FLOORS[k](x, y, S); const kl = floorKind(m, tx - 1, ty), ku = floorKind(m, tx, ty - 1); if (kl && kl !== k && !(x & 15) || ku && ku !== k && !(y & 15)) v = MW.c;
      const s = Math.max(y < 54 ? .26 : 0, x < x0 + 6 ? .2 : 0); if (s) v = sh(v, -s);
    }
    put(x, y, v);
  } }
  const knob = (x, y, w, h) => { p.rect(x + PADR - 1, y + PADR - 1, w + 2, h + 2, OUT); p.rect(x + PADR, y + PADR, w, h, f); p.rect(x + PADR, y + PADR, w, 2, hi); p.rect(x + PADR, y + PADR + h - 2, w, 2, lo); };
  for (const q of [.27, .73]) { knob(Math.round(lerp(x0, x1, q)) - 5, y0 - 12, 10, 12); knob(Math.round(lerp(x0, x1, q)) - 5, y1, 10, 12); }
  for (const q of [.36, .8]) { knob(x0 - 12, Math.round(lerp(y0, y1, q)) - 5, 12, 10); knob(x1, Math.round(lerp(y0, y1, q)) - 5, 12, 10); }
  for (const e of m.warps.filter(e => !e.up)) { // portal de salida con felpudo
    const x = e.x * 16, y = e.y * 16; knob(x - 13, y - 2, 42, 32); p.rect(x + PADR - 1, y + PADR - 3, 18, 18, OUT);
    for (let j = -3; j < 14; j++) for (let i = 0; i < 16; i++) { let v = FLOORS[floorKind(m, e.x, e.y)](x + i, y + j, S); if (j > 0 && j < 13 && i > 0 && i < 15) v = j === 1 || j === 12 || i === 1 || i === 14 ? '#35605c' : j === 3 || j === 10 || i === 3 || i === 12 ? '#7fb0a0' : '#4c807a'; put(x + i, y + j, v); }
    for (const i of [-7, 4, 15]) { p.rect(x + i + PADR, y + PADR + 20, 8, 5, OUT); p.rect(x + i + PADR + 1, y + PADR + 23, 6, 1, deep); }
  }
  return m.ch.room = p.cv();
}
function roomBack(c) {
  const m = G.map; X.drawImage(roomCanvas(m), -PADR - c.x, -PADR - c.y); if (G.night > .3 || ['rain', 'storm'].includes(G.weather)) return;
  X.save(); X.beginPath(); X.rect(16 - c.x, 48 - c.y, (m.w - 2) * 16, (m.h - 5) * 16); X.clip(); X.fillStyle = '#fff4c0'; for (const o of m.objs) if (o.t === 'iwin') { const x = o.x * 16 + 8 - c.x, y = 50 - c.y; X.globalAlpha = .13 + Math.sin(G.t * .6) * .015; for (let j = 0; j < 40; j++) { const e = x - 8 + (j >> 1); X.fillRect(Math.round(e), y + j, 8, 1); X.fillRect(Math.round(e) + 10, y + j, 8, 1); } } X.restore();
}

/* ---- muebles nuevos ---- */
const legs = (p, x, y, w, h, c = MW.d) => { p.rect(x, y, 3, h, c); p.rect(x + w - 3, y, 3, h, c); };
const cup = (p, x, y, c = '#ffffff') => { p.rect(x - 1, y - 1, 6, 6, OUT); p.rect(x, y, 4, 4, c); p.rect(x + 1, y, 2, 1, '#8a5038'); p.set(x + 5, y + 2, OUT); };
const plate = (p, x, y, c) => { p.ell(x, y, 4, 3, OUT, 1); p.ell(x, y - .4, 3.4, 2.3, '#ffffff', 1); p.rect(x - 1, y - 1, 3, 2, c); };
const sprig = (p, x, y, rp, n = 5) => { for (let i = 0; i < n; i++) { const a = -Math.PI * (i + .5) / n, u = x + Math.cos(a) * 5, v = y + Math.sin(a) * 6; p.line(x, y, u, v, rp[1], 3); p.line(x, y, u, v, rp[3]); } };
const GR0 = () => GREENS[0][0].map(C), GR1 = () => GREENS[0][1].map(C);
function flame(p, x, y, f) { p.rect(x, y - 3 - (f & 1), 2, 4, '#ffb040'); p.rect(x, y - 1, 2, 2, '#fff4b0'); }
function candle(p, x, y, h, f) { p.rect(x - 1, y - h - 1, 5, h + 2, OUT); p.rect(x, y - h, 3, h, '#fff4e4'); p.rect(x + 2, y - h, 1, h, '#dccabc'); flame(p, x, y - h - 1, f); }
Object.assign(OS, {
  sofa: o => { const p = new Pix(36, 31), c = o.c || '#e8b84c', d = sh(c, -.25), l = sh(c, .35); p.rect(3, 3, 30, 15, c); p.rect(3, 2, 30, 2, l); p.rect(4, 15, 28, 8, l); p.rect(4, 21, 28, 5, d); p.rect(17, 5, 1, 18, d); p.rect(1, 9, 5, 17, c); p.rect(30, 9, 5, 17, c); p.rect(1, 9, 5, 2, l); p.rect(30, 9, 5, 2, l); p.rect(5, 12, 1, 14, d); p.rect(30, 12, 1, 14, d); p.rect(8, 8, 7, 7, OUT); p.rect(9, 9, 5, 5, o.q || '#fff0dc'); p.rect(9, 9, 5, 1, '#fff'); p.rect(3, 26, 4, 3, MW.d); p.rect(29, 26, 4, 3, MW.d); return p.outline(); },
  armch: o => { const p = new Pix(22, 28), c = o.c || '#3f8a7a', d = sh(c, -.28), l = sh(c, .35); p.rect(2, 2, 7, 21, c); p.rect(2, 2, 7, 2, l); p.rect(2, 3, 2, 19, l); p.rect(8, 13, 11, 4, l); p.rect(8, 16, 11, 7, d); p.rect(6, 10, 12, 3, c); p.rect(6, 10, 12, 1, l); p.rect(3, 23, 3, 4, MW.d); p.rect(15, 23, 3, 4, MW.d); p.outline(); return o.f ? p.flip() : p; },
  chairs: o => { const p = new Pix(18, 30), c = o.c || '#e58a9a'; p.rect(3, 3, 3, 24, MW.b); p.rect(3, 3, 1, 24, MW.hi); p.rect(3, 6, 3, 1, MW.d); p.rect(3, 11, 3, 1, MW.d); p.rect(5, 15, 11, 3, c); p.rect(5, 15, 11, 1, sh(c, .4)); p.rect(5, 18, 11, 2, MW.b); p.rect(13, 20, 3, 7, MW.c); p.outline(); return o.f ? p.flip() : p; },
  dtable: o => { const p = new Pix(36, 38), c = o.c || '#fbf0de', d = sh(c, -.16), e = o.e || '#8fc0a0'; p.rect(2, 7, 32, 18, c); p.rect(2, 7, 32, 1, '#ffffff'); for (let x = 5; x < 31; x++) { p.set(x, 10, e); p.set(x, 22, e); } for (let y = 10; y < 23; y++) { p.set(5, y, e); p.set(30, y, e); } for (let x = 2; x < 34; x++) { const h = 6 + (x % 8 < 4 ? 1 : 0); p.rect(x, 25, 1, h, x % 8 === 0 ? sh(d, -.15) : d); p.set(x, 24 + h, e); } legs(p, 4, 31, 28, 6);
    plate(p, 10, 14, '#d8934a'); plate(p, 26, 14, '#d8504a'); if (o.k) { cup(p, 9, 18, '#e2a840'); cup(p, 23, 18, '#e2a840'); } p.rect(15, 11, 6, 8, OUT); p.rect(16, 12, 4, 6, '#6a8fc4'); p.rect(16, 12, 1, 6, '#c8dcf4'); for (const [x, y, q] of [[12, 6, '#ff9ab8'], [16, 3, '#fff'], [20, 6, '#ffcf5a'], [16, 8, '#e0506a']]) { p.rect(x - 1, y - 1, 6, 6, OUT); p.rect(x, y, 4, 4, q); p.set(x + 1, y + 1, '#fff6c8'); } return p.outline(); },
  rtable: o => { const p = new Pix(36, 33), c = o.c || '#2f7468'; p.rect(6, 22, 4, 9, MW.d); p.rect(26, 22, 4, 9, MW.d); p.ell(17.5, 14, 16, 10, MW.d, 1); p.ell(17.5, 12, 16, 10, MW.b, 1); p.ell(17.5, 12, 14, 8.6, OUT, 1); p.ell(17.5, 12, 13.4, 8, c, 1); for (let i = 0; i < 12; i++) { const a = i / 6 * Math.PI; p.line(17.5 + Math.cos(a) * 6, 12 + Math.sin(a) * 3.6, 17.5 + Math.cos(a) * 11, 12 + Math.sin(a) * 6.4, sh(c, .3)); } if (o.k === 'te') { p.ell(17, 10, 5, 4, OUT, 1); p.ell(17, 10, 4, 3.2, '#d8607a', 1); p.rect(14, 8, 2, 2, '#ffb0bc'); p.rect(16, 5, 3, 2, OUT); p.rect(22, 8, 3, 2, OUT); cup(p, 7, 12); cup(p, 25, 13); } else { p.rect(13, 14, 10, 4, OUT); p.rect(14, 15, 8, 2, '#e2a840'); p.ell(17.5, 9, 6, 6, OUT, 1); p.ell(17.5, 9, 5, 5, '#7ec4ec', 1); p.rect(15, 5, 3, 2, '#e6fbff'); p.rect(17, 10, 4, 2, '#5c9c62'); } return p.outline(); },
  flamp: o => { const p = new Pix(18, 42), n = G.night > .3; p.rect(8, 15, 2, 23, '#8a5a3a'); p.rect(8, 15, 1, 23, '#d9a26e'); p.rect(5, 37, 8, 3, MW.c); p.rect(5, 37, 8, 1, MW.hi); p.poly([[6, 3], [11, 3], [16, 14], [1, 14]], n ? '#ffe694' : '#fbeec8'); p.rect(6, 3, 5, 1, '#fffbe8'); p.line(6, 4, 3, 13, '#fffbe8'); p.rect(2, 13, 14, 2, o.c || '#d8a04a'); return p.outline(); },
  pshelf: o => { const p = new Pix(34, 44), a = GR0(), b = GR1(); for (const x of [2, 29]) { p.rect(x, 12, 3, 30, MW.b); p.rect(x, 12, 1, 30, MW.hi); } for (const y of [20, 36]) { p.rect(2, y, 30, 3, MW.a); p.rect(2, y, 30, 1, MW.hi); p.rect(2, y + 3, 30, 1, MW.d); } const po = (x, y, c, r, f) => { sprig(p, x + 3, y - 5, r, 5); p.rect(x - 1, y - 6, 8, 6, OUT); p.rect(x, y - 5, 6, 5, c); p.rect(x, y - 5, 6, 1, sh(c, .4)); if (f) for (const [i, j] of [[0, -11], [4, -13], [6, -9]]) { p.rect(x + i - 1, y + j - 1, 4, 4, OUT); p.rect(x + i, y + j, 2, 2, f); } }; po(5, 20, '#d8604a', a); po(14, 20, '#fbeedd', b, '#ff9ab8'); po(23, 20, '#6a8fc4', a, '#ffcf5a'); po(6, 36, '#e2a840', b); po(20, 36, '#d8604a', a, '#ffffff'); return p.outline(); },
  ptree: o => { const p = new Pix(30, 42), c = o.c || '#f0a0b8', r = [sh(c, -.45), sh(c, -.2), C(c), sh(c, .4)]; p.line(15, 30, 14, 16, MW.c, 3); p.line(14, 20, 6, 12, MW.c, 2); p.line(15, 18, 23, 10, MW.c, 2); for (const [x, y, a] of [[7, 11, 5], [22, 10, 6], [14, 7, 6], [15, 15, 4]]) leafBall(p, x, y, a, a - 1, r, x); pot3(p, 9, 29, 12, 12, o.q || '#c85a7a'); return p.outline(); },
  pstand: () => { const p = new Pix(20, 40), r = GR0(); for (const [x, y] of [[4, 14], [15, 11], [5, 6], [13, 4], [10, 9]]) { p.line(10, 24, x, y, MW.c); p.ell(x, y, 4, 3, OUT, 1); p.ell(x, y, 3, 2.4, r[2], 1); p.line(x - 2, y, x + 2, y, r[3]); } pot3(p, 5, 22, 10, 9, '#8a7466'); p.rect(3, 31, 14, 2, MW.a); legs(p, 4, 33, 12, 5, MW.c); return p.outline(); },
  hplant: () => { const p = new Pix(20, 28), r = GR0(); p.line(10, 1, 6, 8, '#c8a070'); p.line(10, 1, 14, 8, '#c8a070'); for (const [x, y] of [[2, 18], [5, 24], [10, 26], [15, 23], [18, 17]]) { p.line(10, 11, x, y, r[1], 4); p.line(10, 10, x, y - 1, r[2], 2); p.set(x, y - 2, r[3]); } leafBall(p, 10, 9, 6, 4, r, 5); return p.outline(); },
  wreath: () => { const p = new Pix(20, 20), r = GR0(); for (let i = 0; i < 14; i++) { const a = i / 7 * Math.PI; p.rect(9 + Math.cos(a) * 6, 10 + Math.sin(a) * 6, 4, 4, r[1 + i % 3]); } for (const i of [2, 5, 9, 12]) p.rect(10 + Math.cos(i / 7 * Math.PI) * 6, 11 + Math.sin(i / 7 * Math.PI) * 6, 2, 2, '#ff9ab8'); p.rect(6, 1, 9, 5, '#d8506a'); p.rect(9, 2, 3, 3, '#ff9ab0'); return p.outline(); },
  rrug: o => { // alfombra redonda con cenefas
    const w = o.w * 16, h = o.h * 16, p = new Pix(w, h), c = o.c || '#f0dfc4', l = o.q || '#cfae86'; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = (x + .5 - w / 2) / (w / 2 - 1), v = (y + .5 - h / 2) / (h / 2 - 1), r = Math.hypot(u, v), a = Math.atan2(v, u), k = 16, s = Math.abs((a / Math.PI * k + 100) % 1 - .5); if (r > 1 - s * .07) continue; p.set(x, y, r > .94 ? sh(l, -.25) : r > .84 ? l : r > .8 ? sh(c, .35) : r > .5 && r < .74 && s > .3 - Math.abs(r - .62) ? sh(l, .3) : r > .4 && r < .44 ? l : r < .22 ? sh(l, .25) : c); } return p;
  },
  frug: o => { const w = o.w * 16, h = o.h * 16, p = new Pix(w, h), c = o.c || '#fbdfe6'; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = (x + .5 - w / 2) / (w / 2), v = (y + .5 - h / 2) / (h / 2), r = Math.hypot(u, v), a = Math.atan2(v, u), e = .76 + .2 * Math.abs(Math.cos(a * 3.5)); if (r > e) continue; p.set(x, y, r > e - .07 ? sh(c, -.25) : r < .2 ? '#ffd870' : r < .25 ? '#d8a040' : Math.abs(Math.cos(a * 3.5)) < .1 && r > .4 ? sh(c, -.12) : c); } return p; },
  magic: () => { const w = 80, h = 56, p = new Pix(w, h), g = '#e8c060'; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = (x + .5 - 40) / 39, v = (y + .5 - 28) / 27, r = Math.hypot(u, v); if (Math.abs(r - .97) < .025 || Math.abs(r - .82) < .018 || Math.abs(r - .4) < .022) p.set(x, y, g); } const P2 = i => [40 + Math.cos(i / 3 * Math.PI - Math.PI / 2) * 31, 28 + Math.sin(i / 3 * Math.PI - Math.PI / 2) * 21]; for (let i = 0; i < 6; i++) p.line(...P2(i), ...P2(i + 2), g); for (let i = 0; i < 12; i++) { const a = i / 6 * Math.PI, x = 40 + Math.cos(a) * 35, y = 28 + Math.sin(a) * 24; p.rect(x - 1, y - 1, 2, 2, '#fff0b0'); } return p; },
  obook: () => { const p = new Pix(24, 16); p.rect(1, 3, 22, 11, '#8a4a86'); p.rect(2, 1, 9, 11, '#fff6e6'); p.rect(13, 1, 9, 11, '#fff6e6'); p.rect(11, 2, 2, 11, '#d8c8b4'); for (const x of [4, 15]) for (const y of [3, 5, 7, 9]) p.rect(x, y, 5, 1, '#b9a898'); return p.outline(); },
  cat: o => { const p = new Pix(22, 16), c = o.c || '#e89a4c', d = sh(c, -.25), b = o.f ? 0 : 1; p.ell(11, 9 + b * .4, 8, 5, c, 1); p.ell(11, 11, 7, 3, d, 1); p.ell(11, 8 + b * .4, 7, 3.4, c, 1); for (const x of [9, 12, 15]) p.rect(x, 4 + b, 1, 4, d); p.ell(5, 9, 4, 3.4, c, 1); p.rect(2, 4, 2, 3, c); p.rect(6, 4, 2, 3, c); p.set(2, 5, '#f8b8b0'); p.rect(3, 9, 2, 1, OUT); p.rect(6, 9, 2, 1, OUT); p.set(5, 10, '#d8506a'); p.line(18, 10, 12, 13, '#fff0dc', 2); return p.outline(); },
  basket: () => { const p = new Pix(20, 20); for (const [x, y, c] of [[6, 7, '#d8506a'], [12, 6, '#6a8fc4'], [9, 4, '#ffcf5a']]) { p.ell(x, y, 4, 4, OUT, 1); p.ell(x, y, 3, 3, c, 1); p.line(x - 2, y - 1, x + 2, y + 1, sh(c, .45)); } p.rect(2, 9, 16, 9, '#c8935a'); for (let y = 9; y < 18; y += 2) for (let x = 2 + (y >> 1 & 1) * 2; x < 18; x += 4) p.rect(x, y, 2, 2, '#e8bc84'); p.rect(2, 9, 16, 1, '#f4d8a4'); p.rect(3, 17, 14, 1, MW.c); return p.outline(); },
  cakes: () => { const p = new Pix(34, 38); front(p, 1, 27, 32, 9, 16); p.rect(1, 9, 32, 18, '#5c8c9c'); p.rect(2, 10, 30, 16, '#d6eef2'); p.rect(2, 18, 30, 1, '#f4fcff'); p.rect(2, 19, 30, 1, '#8ab4c0'); const ck = (x, y, c) => { p.rect(x - 1, y - 6, 9, 7, OUT); p.rect(x, y - 3, 7, 3, '#e8b878'); p.rect(x, y - 5, 7, 2, c); p.rect(x + 2, y - 7, 3, 2, '#d8304a'); }; ck(4, 18, '#fff'); ck(13, 18, '#f8a8bc'); ck(22, 18, '#8a5038'); for (let i = 0; i < 4; i++) GOODS.loaf(p, 3 + i * 7, 26); p.rect(1, 7, 32, 3, MW.a); p.rect(1, 7, 32, 1, MW.hi); p.line(4, 24, 9, 12, '#ffffff'); p.rect(12, 1, 10, 6, OUT); p.rect(13, 2, 8, 4, '#f8a8bc'); p.rect(13, 2, 8, 1, '#fff'); p.rect(16, 0, 2, 2, '#d8304a'); return p.outline(); },
  mannequin: o => { const p = new Pix(18, 38), c = o.c || '#6a8fc4'; p.rect(8, 26, 2, 8, MW.c); p.rect(4, 34, 10, 2, MW.b); p.ell(8.5, 5, 3, 4, '#f4e0c8', 1); p.rect(7, 9, 4, 3, '#e0c4a4'); p.rect(4, 11, 10, 9, c); p.poly([[4, 19], [13, 19], [16, 28], [1, 28]], c); p.rect(4, 11, 2, 9, sh(c, .3)); p.rect(4, 18, 10, 2, '#ffcf5a'); p.rect(2, 27, 14, 1, '#fff'); p.rect(7, 12, 3, 2, '#fff'); return p.outline(); },
  armor: () => { const p = new Pix(22, 40), a = '#9aa4b8', l = '#e0e8f0', d = '#646e84'; p.rect(4, 35, 14, 3, MW.b); p.rect(7, 27, 3, 8, a); p.rect(12, 27, 3, 8, d); p.rect(5, 13, 12, 14, a); p.rect(5, 13, 3, 13, l); p.rect(14, 14, 3, 12, d); p.rect(5, 22, 12, 2, '#8a5a3a'); p.ell(3.5, 15, 2.5, 3, a, 1); p.ell(18, 15, 2.5, 3, d, 1); p.rect(2, 18, 3, 7, a); p.rect(17, 18, 3, 7, d); p.rect(7, 4, 8, 9, a); p.rect(7, 4, 2, 8, l); p.rect(8, 8, 6, 2, OUT); p.rect(10, 1, 3, 4, '#d8504a'); return p.outline(); },
  wbench: () => { const p = new Pix(36, 34); slab(p, 1, 9, 34, 13); p.rect(1, 22, 34, 2, MW.d); front(p, 2, 24, 32, 9, 16); p.rect(4, 5, 8, 10, OUT); p.rect(5, 6, 6, 5, '#77748a'); p.rect(5, 6, 6, 1, '#c3c4d4'); p.rect(7, 11, 2, 3, '#565266'); p.line(15, 18, 22, 12, MW.c, 2); p.rect(21, 9, 5, 5, OUT); p.rect(22, 10, 3, 3, '#a6b0be'); p.rect(27, 12, 7, 7, OUT); p.rect(28, 13, 5, 5, '#fff4e0'); p.line(29, 14, 31, 16, '#6a8fc4'); return p.outline(); },
  grind: () => { const p = new Pix(24, 26); p.line(6, 13, 3, 24, MW.c, 3); p.line(17, 13, 20, 24, MW.c, 3); p.rect(3, 14, 18, 3, MW.a); p.ell(11.5, 11, 8, 8, '#8c8690', 1); p.ell(11.5, 10.5, 7, 7, '#b8b0b8', 1); p.ell(11.5, 11, 5, 5, '#a098a2', 1); p.rect(10, 10, 4, 3, MW.c); return p.outline(); },
  coal: () => { const p = new Pix(22, 18); for (const [x, y, r] of [[5, 13, 4], [11, 13, 4], [17, 13, 3], [8, 8, 4], [14, 8, 4], [11, 4, 3]]) { p.ell(x, y, r, r - .5, '#2c2834', 1); p.ell(x - .5, y - 1, r - 1.4, r - 2, '#4a4456', 1); p.set(x - 1, y - 2, '#8a849c'); } return p.outline(); },
  shield: o => { const p = new Pix(18, 20), c = o.c || '#c4485c'; p.poly([[2, 2], [15, 2], [15, 10], [8.5, 18], [2, 10]], '#dcb45a'); p.poly([[4, 4], [13, 4], [13, 10], [8.5, 15], [4, 10]], c); p.rect(8, 4, 2, 11, '#fbeedd'); p.rect(4, 7, 10, 2, '#fbeedd'); return p.outline(); },
  statue: () => { const p = new Pix(26, 46), a = '#b8b0bc', l = '#e2dce4', d = '#857d8c'; p.rect(4, 34, 18, 10, a); p.rect(4, 34, 18, 2, l); p.rect(4, 42, 18, 2, d); for (const s of [-1, 1]) { p.poly([[13 + s * 3, 14], [13 + s * 11, 6], [13 + s * 10, 26], [13 + s * 4, 28]], s < 0 ? l : a); for (const k of [7, 10]) p.line(13 + s * k, 11, 13 + s * (k - 1), 24, d); } p.rect(9, 14, 8, 20, a); p.rect(9, 14, 2, 19, l); p.rect(15, 14, 2, 20, d); p.ell(12.5, 9, 4, 5, a, 1); p.rect(10, 6, 2, 5, l); p.rect(10, 20, 6, 3, l); return p.outline(); },
  vase: o => { const p = new Pix(18, 38), c = o.c || '#4f92a6'; p.rect(2, 24, 14, 12, '#d8ccd4'); p.rect(1, 22, 16, 3, '#f0e8ec'); p.rect(12, 25, 4, 11, '#b0a4b4'); p.rect(6, 5, 6, 4, c); p.ell(8.5, 14, 5.5, 7, c, 1); p.rect(5, 4, 8, 2, sh(c, .4)); p.rect(5, 10, 2, 7, sh(c, .5)); for (let x = 4; x < 14; x += 2) p.rect(x, 13 + (x >> 1 & 1), 2, 2, '#f8e0a0'); return p.outline(); },
  crystals: o => { const p = new Pix(26, 40), c = o.c || '#f098c0', l = sh(c, .55), d = sh(c, -.25); for (const [x, y, w, b] of [[13, 1, 5, 35], [6, 14, 4, 35], [20, 11, 4, 35], [10, 22, 3, 37], [17, 24, 3, 37]]) { p.poly([[x, y], [x + w, y + 6], [x + w - 1, b], [x - w + 1, b], [x - w, y + 6]], d); p.poly([[x, y], [x + 1, y + 6], [x, b], [x - w + 1, b], [x - w, y + 6]], c); p.line(x - 1, y + 4, x - 2, b - 4, l); p.line(x + w, y + 6, x + w - 1, b, OUT); } p.ell(13, 36, 10, 3, '#7a6a90', 1); return p.outline(); },
  lectern: () => { const p = new Pix(20, 34); p.rect(8, 18, 4, 12, MW.b); p.rect(8, 18, 1, 12, MW.hi); p.rect(4, 29, 12, 3, MW.c); p.poly([[1, 13], [18, 13], [16, 20], [3, 20]], MW.a); p.rect(2, 8, 8, 9, OUT); p.rect(10, 8, 8, 9, OUT); p.rect(3, 9, 6, 7, '#fff6e6'); p.rect(11, 9, 6, 7, '#fff6e6'); for (const y of [11, 13]) { p.rect(4, y, 4, 1, '#b9a898'); p.rect(12, y, 4, 1, '#b9a898'); } return p.outline(); },
  cauldron: o => { const p = new Pix(28, 32), f = o.f & 1; for (const x of [6, 13, 20]) { p.rect(x, 27, 3, 4, '#f0601e'); p.rect(x, 25 + f, 2, 3, '#ffb040'); } p.ell(13.5, 18, 12, 10, '#4c4460', 1); p.ell(9, 17, 4, 6, '#6e6488', 1); p.ell(13.5, 9, 11, 4, '#7c7298', 1); p.ell(13.5, 9, 9.4, 3, OUT, 1); p.ell(13.5, 9.4, 8.6, 2.4, '#58d090', 1); p.rect(9, 8, 4, 1, '#c8ffd8'); p.rect(16 - f, 9, 2, 2, '#c8ffd8'); p.rect(1, 14, 3, 5, '#e2a840'); p.rect(24, 14, 3, 5, '#e2a840'); p.rect(5, 26, 4, 4, '#342c44'); p.rect(19, 26, 4, 4, '#342c44'); return p.outline(); },
  candles: o => { const p = new Pix(20, 24); candle(p, 3, 20, 7, o.f); candle(p, 13, 21, 5, o.f + 1); candle(p, 8, 22, 11, o.f); p.rect(2, 20, 15, 2, '#f0dcc8'); return p.outline(); },
  frog: () => { const p = new Pix(26, 26), c = '#6cb860'; p.ell(12.5, 17, 11, 7, c, 1); p.ell(12.5, 20, 7, 4, '#c8e8a0', 1); for (const x of [6, 19]) { p.ell(x, 8, 4, 4, c, 1); p.rect(x - 1, 7, 3, 3, '#fff'); p.rect(x, 7, 2, 3, OUT); } p.ell(12.5, 12, 9, 5, c, 1); p.rect(8, 14, 10, 1, '#2c6a3c'); p.rect(4, 14, 3, 1, '#f8a0a0'); p.rect(19, 14, 3, 1, '#f8a0a0'); p.poly([[8, 5], [18, 5], [14, 0]], '#5a3f8a'); p.rect(6, 5, 14, 2, '#5a3f8a'); p.rect(9, 4, 8, 1, '#ffd04a'); return p.outline(); },
  skull: () => { const p = new Pix(18, 26); for (const [y, c] of [[20, '#4f6aa8'], [16, '#8a4a86'], [12, '#4f9a80']]) { p.rect(1, y, 16, 5, OUT); p.rect(2, y, 14, 4, c); p.rect(12, y, 4, 4, '#fbeedd'); } p.ell(8.5, 6, 5.5, 5, '#fbf0e0', 1); p.rect(6, 10, 6, 2, '#e0d0c0'); p.rect(5, 6, 3, 3, OUT); p.rect(10, 6, 3, 3, OUT); p.set(7, 11, OUT); p.set(10, 11, OUT); return p.outline(); },
  buoy: () => { const p = new Pix(20, 20); p.ell(9.5, 9.5, 8.5, 8.5, '#fbf4ec', 1); for (const [x, y] of [[7, 0], [7, 14], [0, 7], [14, 7]]) for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) if (p.get(x + i, y + j)) p.set(x + i, y + j, '#d8504a'); p.ell(9.5, 9.5, 4, 4, OUT, 1); p.ell(9.5, 9.5, 3, 3, '#c6dae2', 1); return p.outline(); },
  shipb: () => { const p = new Pix(20, 34); slab(p, 1, 16, 18, 7); front(p, 1, 23, 18, 9, 18); p.rect(2, 5, 13, 11, OUT); p.rect(3, 6, 11, 9, '#bfe4f0'); p.rect(15, 8, 4, 5, '#c89058'); p.rect(4, 12, 9, 3, '#4f92c0'); p.rect(5, 10, 7, 2, MW.c); p.poly([[8, 5], [12, 10], [8, 10]], '#ffffff'); p.rect(3, 6, 4, 1, '#ffffff'); return p.outline(); },
  gclock: () => { const p = new Pix(18, 48); p.rect(2, 4, 14, 41, MW.b); p.rect(2, 4, 2, 41, MW.a); p.poly([[1, 5], [8.5, 0], [16, 5]], MW.a); p.ell(8.5, 12, 5.4, 5.4, OUT, 1); p.ell(8.5, 12, 4.4, 4.4, '#fff6e6', 1); p.line(8, 12, 8, 9, OUT); p.line(8, 12, 11, 12, '#d8504a'); p.rect(4, 20, 9, 18, OUT); p.rect(5, 21, 7, 16, DARKR); p.rect(8, 21, 1, 10, '#e2a840'); p.ell(8.5, 32, 2, 2, '#ffd36a', 1); p.rect(1, 42, 16, 4, MW.c); return p.outline(); },
});
for (const [t, w, h] of [['sofa', 2, 1], ['dtable', 2, 1], ['rtable', 2, 1], ['pshelf', 2, 1], ['cakes', 2, 1], ['wbench', 2, 1], ['obook', 1, 1], ['magic', 5, 4]]) FOOT[t] = [w, h];
for (const t of ['rrug', 'frug', 'magic', 'obook']) { FLAT.add(t); WALKO.add(t); }
const footRoom = footOf; footOf = function (o) { return o.t === 'rrug' || o.t === 'frug' ? [o.w || 1, o.h || 1] : footRoom(o); };
// animación por fotogramas y variantes de color
const ANIMR = { cat: () => (G.t * .7 | 0) & 1, cauldron: () => (G.t * 5 | 0) & 1, candles: () => (G.t * 6 | 0) & 1 };
for (const t of ['sofa', 'armch', 'chairs', 'dtable', 'rtable', 'ptree', 'rrug', 'frug', 'mannequin', 'shield', 'vase', 'crystals']) DKEY[t] = o => [o.w, o.h, o.c, o.q, o.k, o.f, o.e].join();
DKEY.flamp = o => (G.night > .3 ? 1 : 0) + (o.c || '');
Object.assign(DDY, { hplant: 5, wreath: 6, shield: 7, buoy: 2 });
const objRoom = objSprite;
objSprite = function (o) { const a = ANIMR[o.t]; if (!a) return objRoom(o); const f = a(); return { c: memo('a_' + o.t + f + (o.c || ''), () => OS[o.t]({ ...o, f }).cv()) }; };
Object.assign(LIGHTS, { flamp: [58, '#ffe0a0'], candles: [40, '#ffc070'], cauldron: [48, '#70e8a0'], crystals: [44, '#e0a0ff'] });

/* ---- distribución: [tipo, x, y, opciones]; W = colgado en la pared ---- */
const W1 = { over: 1 }, wall = o => ({ over: 1, ...o });
const LAY = {
  house: [
    ['iwin', 3, 1, W1], ['stove', 5, 2], ['wreath', 8, 1, W1], ['books', 9, 2], ['wshelf', 11, 1, W1], ['kitchen', 11, 2], ['iwin', 14.4, 1, W1],
    ['rrug', 1, 3, wall({ w: 3, h: 3, c: '#e8d4dc', q: '#c08aa0' })], ['bed', 1, 3], ['nightstand', 2, 3], ['logs', 8, 3], ['prep', 15, 3],
    ['rrug', 1, 7, wall({ w: 5, h: 4 })], ['sofa', 1, 7], ['flamp', 3, 7], ['armch', 1, 9], ['rtable', 2, 9, { k: 'te' }], ['ptree', 1, 11], ['basket', 3, 11],
    ['rug', 6, 6, { w: 5, h: 3 }], ['chairs', 6, 7], ['dtable', 7, 7], ['chairs', 9, 7, { f: 1 }],
    ['frug', 11, 8, wall({ w: 3, h: 3 })], ['cat', 12, 9], ['pshelf', 14, 8], ['pstand', 15, 11], ['obook', 10, 11, W1], ['crate', 13, 11]],
  shop: [
    ['cal', 1.5, 1, W1], ['iwin', 3.5, 1, W1], ['wreath', 5.4, 1, W1], ['shelf', 7, 2], ['shelf', 9, 2], ['shelf', 11, 2], ['broom', 13, 1, W1],
    ['rug', 1, 3, { w: 5, h: 3, c: '#c89a6a' }], ['counter', 1, 6, { w: 5, shop: 'shop' }], ['plant', 6, 3], ['crate', 13, 3], ['sack', 13, 4], ['mannequin', 13, 6, { c: '#e58aa0' }],
    ['shelf', 8, 7], ['shelf', 10, 7], ['barrel', 13, 8], ['barrel', 13, 9], ['flamp', 1, 8], ['cakes', 2, 8], ['basket', 4, 8], ['ptree', 1, 10], ['cat', 3, 10, { c: '#8a8494' }], ['veg', 9, 10], ['pshelf', 12, 10], ['rrug', 5, 9, wall({ w: 3, h: 2, c: '#fbf0d2', q: '#d8a04a' })]],
  smith: [
    ['stove', 1, 2], ['rack', 4.5, 1, W1], ['shelf', 7, 2], ['shield', 9, 1, W1], ['rack', 10.4, 1, W1], ['shield', 12, 1, wall({ c: '#4f6aa8' })],
    ['logs', 4, 3], ['armor', 9, 3], ['barrel', 11, 3], ['barrel', 12, 3], ['anvil', 9, 5], ['bucket', 10, 5], ['furnace', 12, 6], ['counter', 4, 6, { w: 4, shop: 'smith' }],
    ['wbench', 1, 6], ['rrug', 5, 7, wall({ w: 3, h: 3, c: '#b06a50', q: '#e0b070' })], ['coal', 12, 7], ['grind', 12, 8], ['ingots', 12, 9], ['crate', 1, 9], ['sack', 1, 8], ['cat', 3, 9, { c: '#4a4456' }]],
  museum: [
    ['books', 1, 2], ['banner', 3, 1, wall({ c: '#7d4c9c' })], ['painting', 5, 1, W1], ['fossil', 7, 2], ['painting', 10.4, 1, W1], ['banner', 13, 1, wall({ c: '#7d4c9c' })], ['books', 14, 2],
    ['crystals', 1, 4], ['statue', 4, 3], ['lectern', 6, 3], ['globe', 10, 3], ['statue', 12, 3], ['crystals', 15, 4, { c: '#7cc4f0' }], ['vase', 1, 6], ['vase', 15, 6, { c: '#c8604a' }],
    ['flamp', 5, 6], ['counter', 6, 6, { w: 4, shop: 'museum' }], ['flamp', 10, 6], ['rug', 6, 8, { w: 3, h: 4, c: '#7d4c9c' }], ['pstand', 2, 11], ['pstand', 14, 11]],
  inn: [
    ['wshelf', 2, 1, W1], ['kitchen', 2, 2], ['keg', 5, 2], ['shelf', 7, 2], ['sconce', 9, 1, W1], ['stove', 10, 2], ['sconce', 13.4, 1, W1], ['logs', 13, 3], ['barrel', 14, 3],
    ['counter', 2, 5, { w: 5, shop: 'inn' }], ['stool', 3, 6], ['stool', 5, 6],
    ['rug', 2, 8, { w: 4, h: 2, c: '#5c8c6a' }], ['chairs', 2, 8], ['dtable', 3, 8, { k: 1, e: '#d8848c' }], ['chairs', 5, 8, { f: 1 }],
    ['rug', 10, 6, { w: 4, h: 3, c: '#4a7ab0' }], ['chairs', 10, 7], ['dtable', 11, 7, { k: 1, e: '#6a8fc4' }], ['chairs', 13, 7, { f: 1 }],
    ['rrug', 9, 9, wall({ w: 5, h: 3, c: '#e8c8a0', q: '#b06a58' })], ['armch', 9, 11, { c: '#a8485a' }], ['rtable', 10, 11, { k: 'te', c: '#7c444c' }], ['armch', 12, 11, { c: '#a8485a', f: 1 }], ['gclock', 14, 5], ['flamp', 14, 9], ['plant', 14, 11], ['pstand', 1, 11], ['cat', 3, 11, { c: '#fbf0e0' }], ['hplant', 1, 1, W1]],
  tower: [
    ['books', 1, 2], ['books', 3, 2], ['banner', 5, 1, wall({ c: '#4a3a8a' })], ['crystallamp', 6, 3], ['starmap', 7, 1, W1], ['books', 9, 2],
    ['crystals', 1, 4, { c: '#c890f4' }], ['skull', 3, 3], ['candles', 8, 3], ['telescope', 10, 4], ['magic', 2, 5, W1], ['cauldron', 4, 6], ['lectern', 2, 6],
    ['rug', 7, 5, { w: 4, h: 3, c: '#5a3a9a' }], ['itable', 8, 6], ['armch', 10, 6, { c: '#7a58b0', f: 1 }], ['candles', 7, 8], ['ptree', 1, 8, { c: '#b088e0', q: '#5a3f8a' }], ['globe', 8, 8], ['frog', 10, 8], ['obook', 3, 8, W1]],
  faro: [
    ['buoy', 1, 1, W1], ['books', 3, 2], ['iwin', 5.5, 1, W1], ['shelf', 7, 2], ['bed', 1, 3], ['nightstand', 2, 3], ['flamp', 8, 3],
    ['armch', 1, 6, { c: '#5f8fb8' }], ['shipb', 2, 6], ['rrug', 4, 5, wall({ w: 4, h: 3, c: '#f4ead8', q: '#7fa8bc' })], ['barrel', 1, 8], ['rope', 2, 8], ['pstand', 8, 6], ['cat', 7, 5, { c: '#fbf0e0' }], ['telescope', 8, 8]],
};
function dressRoom(m) {
  if (!LAY[m.id]) return; for (const o of m.objs.filter(o => o.fix && o.t !== 'display')) m.del(o);
  for (const [t, x, y, o] of LAY[m.id]) {
    const n = { t, x, y, fix: 1, ...o }, [w, h] = footOf(n); if (t === 'itable') n.it = 'libros';
    if (!n.over && t !== 'rug') { let ok = true; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (m.at(x + i, y + j)) ok = false; if (!ok) continue; }
    m.add(n);
  }
}
const roomsBase = interiors;
interiors = function () { const Q = roomsBase(); for (const k in Q) dressRoom(Q[k]); return Q; };

/* ---- vida: vapor, chispas, burbujas y motas de polvo en la luz ---- */
function roomLife(c, t) {
  const m = G.map, puff = (x, y, col, n, h) => { X.fillStyle = col; for (let i = 0; i < n; i++) { const k = (t * .4 + i / n) % 1, s = 1 + (k * 3 | 0); X.globalAlpha = (1 - k) * .5; X.fillRect(Math.round(x + Math.sin(k * 5 + i * 2) * 3 - c.x), Math.round(y - k * h - c.y), s, s); } X.globalAlpha = 1; };
  for (const o of m.objs) {
    const x = o.x * 16, y = o.y * 16;
    if (o.t === 'stove') puff(x + 24, y - 6, '#fff4e8', 4, 16); else if (o.t === 'cauldron') puff(x + 8, y - 6, '#9cf0b8', 6, 22); else if (o.t === 'rtable' && o.k === 'te') puff(x + 22, y - 6, '#ffffff', 3, 11);
    else if ((o.t === 'crystals' || o.t === 'crystallamp' || o.t === 'magic') && ((t * 2 + x) | 0) % 4 === 0) star(Math.round(x + 4 + hash(x, t * 2 | 0, 3) * (o.t === 'magic' ? 70 : 10) - c.x), Math.round(y - (o.t === 'magic' ? -hash(x, t * 2 | 0, 4) * 50 : 4 + hash(x, t * 2 | 0, 4) * 14) - c.y));
    else if (o.t === 'cat') { const k = (t * .35 + x) % 1; X.globalAlpha = 1 - k; T('z', x + 2 + k * 6 - c.x, y - 6 - k * 12 - c.y, '#fff', { out: '#3a2030' }); X.globalAlpha = 1; }
  }
  if (G.night < .3) { X.fillStyle = '#fff8d8'; for (let i = 0; i < 14; i++) { const x = 24 + ((hash(i, 1) * 999 + t * 3) % ((m.w - 3) * 16)), y = 40 + ((hash(i, 2) * 999 + Math.sin(t * .5 + i) * 6 + t * 2) % ((m.h - 6) * 16)); X.globalAlpha = .25 + .25 * Math.sin(t + i * 2); X.fillRect(Math.round(x - c.x), Math.round(y - c.y), 1, 1); } X.globalAlpha = 1; }
}
