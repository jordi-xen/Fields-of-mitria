'use strict';
/* ===== Mapas: terreno por píxel, valle, interiores y cuevas ===== */
const GR = { GRASS: 0, DIRT: 1, TILL: 2, WATER: 3, SAND: 4, COB: 5, CLIFF: 6, WOOD: 7, TILE: 8, WALL: 9, CF: 10, CW: 11, LAVA: 12, VOID: 13, BRIDGE: 14, SLAB: 15, DIG: 16, FALL: 17, TOP: 18, STAIR: 19 };
const SOLIDG = new Set([3, 6, 9, 11, 12, 13, 17, 18]);
const WALKO = new Set(['x', 'dig', 'crop', 'weed', 'fern', 'flowers', 'forage', 'p_stone', 'p_cobble', 'p_dirt', 'blanket', 'rug', 'arch', 'branch', 'pebble', 'hole', 'glow', 'cal', 'iwin', 'painting', 'step']);
const FLAT = new Set(['step', 'p_stone', 'p_cobble', 'p_dirt', 'blanket', 'rug', 'x']);
const FOOT = { house: 0, bench: [2, 1], seat: [2, 1], table: [2, 1], blanket: [2, 2], arch: [2, 1], tent: [3, 2], trough: [2, 1], cart: [2, 1], bell: [2, 1], guardian: [2, 1], well: [2, 2], bin: [2, 1], board: [3, 1], fountain: [3, 2], windmill: [3, 2], waterwheel: [1, 2], cavemouth: [2, 2], shelf: [2, 1], books: [2, 1], bed: [1, 2], stove: [3, 1], kitchen: [3, 1], itable: [2, 1] };
function footOf(o) { if (o.t === 'bld') return [BLD[o.b].w, BLD[o.b].h]; if (o.t === 'counter' || o.t === 'rug') return [o.w, o.h || 1]; return FOOT[o.t] || [1, 1]; }

class GMap {
  constructor(id, w, h, fill = 0) { this.id = id; this.w = w; this.h = h; this.g = new Uint8Array(w * h).fill(fill); this.hi = new Uint8Array(w * h); this.wet = new Uint8Array(w * h); this.objs = []; this.occ = new Map(); this.ents = []; this.warps = []; this.ch = {}; this.biome = 0; }
  i(x, y) { return y * this.w + x; }
  in(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h; }
  gt(x, y) { return this.in(x, y) ? this.g[y * this.w + x] : this.id === 'valle' ? 0 : GR.VOID; }
  at(x, y) { return this.occ.get(y * this.w + x); }
  add(o) { const [w, h] = footOf(o); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (!(o.t === 'rug' || o.over) && this.in(o.x + i, o.y + j)) this.occ.set(this.i(o.x + i, o.y + j), o); this.objs.push(o); return o; }
  del(o) { const k = this.objs.indexOf(o); if (k >= 0) this.objs.splice(k, 1); const [w, h] = footOf(o); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (this.at(o.x + i, o.y + j) === o) this.occ.delete(this.i(o.x + i, o.y + j)); }
  free(x, y, w = 1, h = 1) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (!this.in(x + i, y + j) || this.at(x + i, y + j) || SOLIDG.has(this.gt(x + i, y + j)) || this.hi[this.i(x + i, y + j)] || this.warps.some(q => q.x === x + i && q.y === y + j)) return false; return true; }
  solid(x, y) { if (!this.in(x, y)) return true; const k = this.i(x, y); if (!(SOLIDG.has(this.g[k]) || this.hi[k])) { const o = this.occ.get(k); if (!o || WALKO.has(o.t) || o.t === 'tree' && o.age < 2) return false; } return !this.warps.some(q => q.x === x && q.y === y); }
  set(x, y, v) { if (this.in(x, y)) { delete this.ch.room; this.g[this.i(x, y)] = v; this.dirty(x, y); } }
  dirty(x, y) { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const k = ((x + i) >> 4) + ',' + ((y + j) >> 4); delete this.ch[k]; PREP.delete(k); } }
  path(x0, y0, x1, y1, w, t = GR.DIRT) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) { const x = Math.round(lerp(x0, x1, i / n)), y = Math.round(lerp(y0, y1, i / n)); for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) { const X = x + a - (w >> 1), Y = y + b - (w >> 1); if (this.in(X, Y) && [0, 4].includes(this.gt(X, Y)) && !this.hi[this.i(X, Y)]) this.g[this.i(X, Y)] = t; } } }
  area(x, y, w, h, t) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (this.in(x + i, y + j)) this.g[this.i(x + i, y + j)] = t; }
  chunk(cx, cy) { const k = cx + ',' + cy; return this.ch[k] || (this.ch[k] = drawChunk(this, cx, cy)); }
}

/* ---- terreno por píxel ---- */
const TEETH = [0, 1, 2, 1], CAVEB = [{ f: '#8a6a5c', f2: '#7e5f54', w: '#7a5648', t: '#2a1c2a' }, { f: '#8aa8c8', f2: '#7c9abc', w: '#46608c', t: '#1e2a48' }, { f: '#7a4a48', f2: '#6e4040', w: '#4a2430', t: '#260f1c' }, { f: '#7c6aa4', f2: '#705e98', w: '#463470', t: '#1e1438' }];
// manchas de hierba en forma de nube: racimos de círculos, fijos por zona del mapa
function grassPatch(cx, cy) {
  const a = new Uint8Array(65536), S = 112;
  for (let j = Math.floor(cy * 256 / S) - 2; j <= (cy + 1) * 256 / S + 1; j++) for (let i = Math.floor(cx * 256 / S) - 2; i <= (cx + 1) * 256 / S + 1; i++) {
    if (hash(i, j, 61) > .42) continue; const X0 = (i + hash(i, j, 62)) * S - cx * 256, Y0 = (j + hash(i, j, 63)) * S - cy * 256, n = 5 + (hash(i, j, 64) * 5 | 0);
    for (let k = 0; k < n; k++) { const r = 13 + hash(i * 9 + k, j, 65) * 13, x = X0 + (k - n / 2) * 15, y = Y0 + (hash(i * 9 + k, j, 66) - .5) * 26; for (let v = Math.max(0, Math.ceil(y - r * .8)); v <= Math.min(255, y + r * .8); v++) for (let u = Math.max(0, Math.ceil(x - r)); u <= Math.min(255, x + r); u++) if (Math.pow((u - x) / r, 2) + Math.pow((v - y) / (r * .8), 2) <= 1) a[v * 256 + u] = 1; }
  }
  return a;
}
const TUFTS = [['#...#...#', '.#..#..#.', '.#..#..#.'], ['#...#', '.#.#.', '..#..'], ['#..#.....', '.#.#.#..#', '...#..#.#']].map(q => q.map(s => [...s].map(c => c === '#')));
/* el suelo se puede pintar por tandas: preparaChunk avanza hasta la hora límite y drawChunk recoge lo que ya esté hecho */
const PREP = new Map();
function preparaChunk(m, a, b, hasta) {
  const k = a + ',' + b; if (m.ch[k]) return true; let q = PREP.get(k); if (!q || q.m !== m || q.sea !== G.sea) { if (PREP.size > 7) PREP.delete(PREP.keys().next().value); PREP.set(k, q = { m, sea: G.sea, g: chunkG(m, a, b), cv: null }); }
  while (!q.cv) { const r = q.g.next(); if (r.done) q.cv = r.value; else if (performance.now() > hasta) return false; } return true;
}
// nieve, hielo y demás capas se pintan después: aquí debajo se ve su suelo base
const sinCapas = m => { const o = Object.create(m); o.gt = (x, y) => { const t = m.gt(x, y); return t >= 20 && XT[t] ? XT[t].b(m) : t; }; return o; };
function drawChunk(m, cx, cy) {
  const k = cx + ',' + cy, q = PREP.get(k); let g = null; if (q) { PREP.delete(k); if (q.m === m && q.sea === G.sea) { if (q.cv) return q.cv; g = q.g; } }
  g = g || chunkG(m, cx, cy); for (; ;) { const r = g.next(); if (r.done) return r.value; }
}
// cada archivo añade su capa envolviendo chunkG; los yield son los puntos donde se puede parar
let chunkG = pintaSuelo;
function* pintaSuelo(m, cx, cy) {
  const patch = m.cave ? null : grassPatch(cx, cy);
  const p = new Pix(256, 256), P = PALS[G.sea], { GRASS, DIRT, TILL, WATER, SAND, COB, CLIFF, WOOD, TILE, WALL, CF, CW, LAVA, VOID, BRIDGE, SLAB, DIG, FALL, TOP, STAIR } = GR;
  const c0 = {}; for (const k in P) c0[k] = C(P[k]); const zs = m.zone ? new Set() : null; if (zs) for (let j = -1; j < 17; j++) for (let i = -1; i < 17; i++) if (m.in(cx * 16 + i, cy * 16 + j)) zs.add(m.zone[m.i(cx * 16 + i, cy * 16 + j)]); const zOne = zs ? (zs.size > 1 ? -1 : [...zs][0] || 0) : 0; const B = CAVEB[m.biome], out = OUT, dt = C('#e8ba82'), dt2 = C('#dcaa72'), dsh = C('#c8965e'), till = C('#bc8450'), tillD = C('#a87044'), wet = C('#92603e'), wetD = C('#7a4c34');
  const cl0 = ['#e2b070', '#d29a5c', '#b87c4a', '#a0673e', '#c98f55', '#dba766', '#b2784a', '#8a5636'].map(C), wa = C('#46b4f4'), wa2 = C('#3a9eea'), wd = C('#2e8ed6'), foam = C('#dcf8ff'), foam2 = C('#8ad8ff');
  const sd = C('#f6e0ac'), sd2 = C('#ecd098'), ck0 = ['#dcb078', '#cc9860', '#ac7650', '#94604a'].map(C);
  const dF = (test, tx, ty, r) => { // campo de distancia a vecinos que cumplen test
    const L = test(tx - 1, ty), Rr = test(tx + 1, ty), U = test(tx, ty - 1), D = test(tx, ty + 1), a = test(tx - 1, ty - 1), b = test(tx + 1, ty - 1), e = test(tx - 1, ty + 1), f = test(tx + 1, ty + 1);
    if (!(L || Rr || U || D || a || b || e || f)) return null;
    return (x, y) => { const h = Math.min(L ? x : 99, Rr ? 15 - x : 99), v = Math.min(U ? y : 99, D ? 15 - y : 99); let d = h < r && v < r ? r - Math.hypot(r - h, r - v) : Math.min(h, v); if (a && !L && !U) d = Math.min(d, Math.hypot(x, y)); if (b && !Rr && !U) d = Math.min(d, Math.hypot(15 - x, y)); if (e && !L && !D) d = Math.min(d, Math.hypot(x, 15 - y)); if (f && !Rr && !D) d = Math.min(d, Math.hypot(15 - x, 15 - y)); return d; };
  };
  yield; let nT = 0; const isG = (x, y) => m.gt(x, y) === GRASS && !(m.in(x, y) && m.hi[m.i(x, y)]), isGA = (x, y) => m.gt(x, y) === GRASS;
  for (let ty = cy * 16; ty < cy * 16 + 16; ty++) for (let tx = cx * 16; tx < cx * 16 + 16; tx++) {
    if (++nT % 8 === 0) yield; let zT = zOne; if (zT < 0) { zT = m.zone[m.i(clamp(tx, 0, m.w - 1), clamp(ty, 0, m.h - 1))]; for (let j = -1; j < 2 && zT >= 0; j++) for (let i = -1; i < 2; i++) if (m.zone[m.i(clamp(tx + i, 0, m.w - 1), clamp(ty + j, 0, m.h - 1))] !== zT) { zT = -1; break; } } // lejos de una frontera no hace falta calcularla píxel a píxel
    const t = m.gt(tx, ty), hi = m.in(tx, ty) && m.hi[m.i(tx, ty)], ox = (tx - cx * 16) * 16, oy = (ty - cy * 16) * 16, h1 = hash(tx, ty, 11), h2 = hash(tx, ty, 12);
    const wt = (a, b) => { const q = m.gt(a, b); return q === WATER || q === FALL || q === BRIDGE; };
    let gd = null, od = null, sdst = null;
    const ed = t === GRASS ? dF((x, y) => [DIRT, TILL, SAND, COB, DIG, SLAB].includes(m.gt(x, y)), tx, ty, 0) : null;
    if ([DIRT, TILL, SAND, COB, DIG, SLAB].includes(t)) gd = dF(isG, tx, ty, 7);
    if (t === WATER) { gd = m.cave ? null : dF((x, y) => !wt(x, y) && m.gt(x, y) !== SAND && m.gt(x, y) !== CF && m.gt(x, y) !== CLIFF, tx, ty, 8); sdst = dF((x, y) => m.gt(x, y) === SAND || m.gt(x, y) === CF, tx, ty, 8); }
    if (t === LAVA) sdst = dF((x, y) => m.gt(x, y) !== LAVA, tx, ty, 8);
    if (t === TILL) od = dF((x, y) => m.gt(x, y) !== TILL, tx, ty, 6);
    if (t === DIG) od = dF((x, y) => m.gt(x, y) !== DIG, tx, ty, 4);
    if (t === DIRT || t === COB) od = dF((x, y) => { const q = m.gt(x, y); return q === SAND || (t === DIRT && q === COB); }, tx, ty, 7);
    const cliffR = t === CLIFF || t === FALL ? (m.gt(tx, ty - 1) === CLIFF || m.gt(tx, ty - 1) === FALL ? 1 : 0) : 0, cwF = t === CW && ![CW, VOID].includes(m.gt(tx, ty + 1));
    const topN = t === CLIFF && !cliffR, isW = m.in(tx, ty) && m.wet[m.i(tx, ty)];
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const X = tx * 16 + x, Y = ty * 16 + y; let v, z = zT; if (z < 0) { const j = (noise(X / 9, Y / 9, 77) - .5) * 26, zx = clamp(X + j >> 4, 0, m.w - 1), zy = clamp(Y + j >> 4, 0, m.h - 1); z = m.zone[m.i(zx, zy)]; } const c = z ? zPal(z) : c0, ck = z ? ZCK[z] : ck0, cl = z && ZCL[z] || cl0;
      switch (t) {
        case GRASS: {
          v = hi ? c.hi : patch && patch[(oy + y) * 256 + ox + x] ? c.g2 : c.g;
          if (h1 < .09) { const T3 = TUFTS[h2 * 3 | 0], q = x - 2 - Math.floor(h2 * 13 % 4), w = y - 3 - Math.floor(h1 * 90); if (T3[w] && T3[w][q]) v = c.tuft; }
          if (ed) { const d = ed(x, y), k = (X + Y) % 7; if ((k > 1 && k < 5 && d < .6) || (k === 3 && d < 1.6)) v = c.e1; }
          else if (h1 > .965) { const q = x - 7, w = y - 7; if (Math.abs(q) + Math.abs(w) === 1) v = c.fl; else if (!q && !w) v = C('#ffcf5a'); }
          if (hi) { // borde lateral de meseta
            const l = m.in(tx - 1, ty) && !m.hi[m.i(tx - 1, ty)], r = m.in(tx + 1, ty) && !m.hi[m.i(tx + 1, ty)], e = Math.min(l ? x : 99, r ? 15 - x : 99); const an = 9 + ((Y >> 2) * 5 & 3); if (e < 1) v = out; else if (e < an) v = Y % 8 === 7 || (e + (Y >> 3) * 5) % 9 === 0 ? ck[2] : cl[((Y >> 3) * 3 + (e >> 2)) % 8]; else if (e === an) v = out; else if (e < an + 2 + TEETH[Y & 3]) v = c.e1; // pared de roca bien visible: por ahí no se pasa
          } break;
        }
        case DIRT: v = dt; if (h1 > .9) for (const [a, b, r] of h2 > .5 ? [[5, 6, 2.6], [11, 10, 1.8]] : [[8, 8, 2.2]]) { const q = Math.hypot(x - a, (y - b) * 1.25); if (q > r - 1 && q < r) v = dt2; else if (q <= r - 1) v = sh(dt, .12); } break;
        case DIG: v = C('#dca86c'); if (h1 > .86) { const q = Math.hypot(x - 7, (y - 8) * 1.3); if (q < 2.6) v = q > 1.5 ? C('#c8925a') : C('#e6b87c'); } if (od) { const nTop = m.gt(tx, ty - 1) !== DIG, d = od(x, y); if (nTop && y < 13) v = y < 1 ? out : y < 4 ? C('#e6b87c') : y > 11 ? C('#8a5636') : cl[2 + (y + (Math.sin(X * .4) * 1.2 | 0) + 8 >> 2) % 3]; else if (d < 1) v = out; else if (d < 4) v = C('#a86e42'); } break;
        case TILL: { const a = isW ? wet : till, b = isW ? wetD : tillD; v = a; if (hash(X >> 1, Y, 2) < .02) v = b; if (hash(X, Y, 3) < .012) v = sh(a, .2); if (y > 11 && Math.abs(x - 7.5) < 6 - (y > 14 ? 2 : 0) && (m.at(tx, ty) || {}).t === 'crop') v = b; if (od) { const d = od(x, y) - (Math.sin((X + Y) * .42) > .3 ? 1 : 0); if (d < 1) v = dt; else if (d < 2) v = b; } break; }
        case SAND: v = noise(X / 30, Y / 12, 4) > .58 ? sd2 : sd; if (hash(X, Y, 7) < .008) v = C('#d8b87c'); break;
        case COB: { const r = Math.floor(Y / 8), q = X + (r & 1) * 5 + (hash(0, r, 3) * 6 | 0), bx = Math.floor(q / 11), u = ((q % 11) + 11) % 11, w = Y % 8, hh = hash(bx, r, 21); v = C('#d9ab78'); if (u > 0 && u < 10 && w > 0 && w < 7 && !((u === 1 || u === 9) && (w === 1 || w === 6))) v = w === 1 ? C('#d6dfdc') : w === 6 ? C('#98a4a8') : hh > .6 ? C('#c3cdcc') : hh > .3 ? C('#b6c2c2') : C('#adb8bc'); break; }
        case SLAB: v = C('#d4ccd4'); if (x === 15 || y === 15) v = C('#9a92a4'); else if (x === 0 || y === 0) v = C('#ece6ee'); break;
        case CLIFF: { const yy = cliffR * 16 + y, w1 = 13 + Math.round(Math.abs(Math.sin(X * .11)) * 3), w2 = 24 + Math.round(Math.abs(Math.sin(X * .13 + 1)) * 3); v = yy < w1 ? ck[0] : yy < w1 + 3 ? ck[3] : yy < w2 ? (yy < w1 + 5 ? ck[0] : ck[1]) : ck[2]; if (yy < 9) v = ck[1]; if (yy === w1 - 1 || yy === w2 - 1) v = ck[1];
          const bt = m.gt(tx, ty + 1); if (bt !== CLIFF) { const bm = (X % 16 > 6 && X % 16 < 10) ? 1 : 0; if (y > 13 - bm) v = y === 14 - bm ? out : bt === GRASS ? c.e2 : dsh; } if (topN) { const s7 = X % 7, e = 4 + [0, 1, 2, 2, 2, 1, 0][s7]; if (y < e) v = y < 2 ? c.hi : s7 === 0 ? c.e2 : y > e - 2 ? c.e2 : c.e1; else if (y === e) v = out; else if (y < e + 3) v = ck[2]; }
          const l = m.gt(tx - 1, ty), r = m.gt(tx + 1, ty), sl = q => q === GRASS || q === DIRT; if (x === 0 && sl(l) && !(m.in(tx - 1, ty) && m.hi[m.i(tx - 1, ty)])) v = out; if (x === 15 && sl(r) && !(m.in(tx + 1, ty) && m.hi[m.i(tx + 1, ty)])) v = out; break; }
        case FALL: { const s = hash(X >> 1, 0, 9); v = s > .7 ? foam2 : s > .35 ? wa : wa2; break; }
        case WATER: { const n = noise(X / 40, Y / 26, 6); v = n > .6 ? wa2 : wa; const dn = sdst ? sdst(x, y) - TEETH[X >> 1 & 3] * .6 : 99; if (dn < 2) v = foam; else if (dn < 4) v = foam2; if (m.id !== 'valle' && m.biome === 1) v = sh(v, .1); break; }
        case LAVA: { const n = noise(X / 14, Y / 14, 6); v = n > .6 ? C('#ffb02e') : n > .3 ? C('#ff6a1e') : C('#e8401e'); const d = sdst ? sdst(x, y) : 99; if (d < 1.5) v = C('#3a1420'); else if (d < 3) v = C('#ffd84a'); break; }
        case BRIDGE: { const q = X % 8; v = q === 0 ? C('#6a4030') : q === 1 ? C('#d8a068') : C('#bd8250'); if (hash(X >> 3, Y >> 1, 4) < .1) v = C('#a86e42'); const u = m.gt(tx, ty - 1) !== BRIDGE, d = m.gt(tx, ty + 1) !== BRIDGE; if ((u && y < 4) || (d && y > 11)) v = (u ? y === 0 || y === 3 : y === 15 || y === 12) ? out : C('#d09a62'); break; }
        case STAIR: v = y % 5 === 0 ? C('#7a7484') : y % 5 === 1 ? C('#ece6ee') : C('#c2bac6'); break;
        case WOOD: { const r = Y >> 3, q = X + r * 13; v = hash(q >> 5, r, 3) > .5 ? C('#d9a066') : C('#d0955c'); if (Y % 8 === 0) v = C('#a86c42'); if (q % 32 === 0) v = C('#a86c42'); if (Y % 8 === 4 && hash(q >> 2, r, 8) < .15) v = C('#c0854e'); break; }
        case TILE: { const cols = m.tile || ['#78aca0', '#92ccb6', '#62968e'], a = (X + Y) % 32, b = ((X - Y) % 32 + 32) % 32; v = a < 2 || b < 2 ? C(cols[2]) : (((X + Y) >> 5) + ((X - Y) >> 5) & 1) ? C(cols[0]) : C(cols[1]); break; }
        case WALL: { const up = m.gt(tx, ty - 1) === WALL, W = m.wall || ['#fff0d0', '#ecd6a8']; v = (X >> 2) % 3 === 0 ? C(W[1]) : C(W[0]); if (!up) { if (y < 4) v = y === 3 ? C('#6a3a2a') : C('#a8683e'); else if (y === 4) v = sh(v, -.25); } else if (y > 9) v = y === 10 ? C('#e0a068') : y === 15 ? C('#5a3028') : C('#b5713e'); break; }
        case TOP: { v = X % 16 === 0 ? C('#8a5230') : (X >> 4 & 1) ? C('#cc9058') : C('#c48850'); if (Y % 16 === 0 && (X >> 4 & 1)) v = C('#8a5230'); const f = (a, b) => { const q = m.gt(a, b); return q !== TOP && q !== VOID; }; if ((f(tx + 1, ty) && x > 13) || (f(tx - 1, ty) && x < 2) || (f(tx, ty + 1) && y > 13) || (f(tx, ty - 1) && y < 2)) v = C('#5a3028'); break; }
        case CF: { v = noise(X / 12, Y / 12, 3) > .58 ? C(B.f2) : C(B.f); if (h1 > .8) { const q = Math.hypot(x - 8, y - 9); if (q > 1.4 && q < 2.5) v = sh(B.f, -.22); } else if (h1 < .06 && Math.abs(x - y) < 2 && x > 3 && x < 10) v = sh(B.f, .2); if (m.gt(tx, ty - 1) === CW && y < 3) v = sh(B.f, -.4 + y * .1); break; }
        case CW: { if (cwF) { const wv = Math.sin(X * .35) * 1.5, k = Math.floor((y + wv + 4) / 4); v = sh(B.w, k % 2 ? .12 : .02); if (Math.floor(y + wv + 4) % 4 === 0) v = sh(B.w, -.25); if (y < 2) v = sh(B.w, .4); if (y > 14) v = C('#140a18'); } else { v = noise(X / 10, Y / 10, 3) > .6 ? sh(B.t, .06) : C(B.t); const f = (a, b) => m.gt(a, b) !== CW && m.gt(a, b) !== VOID, fw = (a, b) => m.gt(a, b) === CW && ![CW, VOID].includes(m.gt(a, b + 1)); if ((f(tx + 1, ty) && x > 13) || (f(tx - 1, ty) && x < 2) || (f(tx, ty - 1) && y < 2)) v = sh(B.w, .25); if (fw(tx, ty + 1) && y > 13) v = sh(B.w, .3); } break; }
        default: v = C('#140c18');
      }
      if (gd) { const e = gd(x, y) - TEETH[(X + Y) & 3]; if (t === WATER) { const q = m.gt(tx, ty - 1), nT = q === GRASS || q === DIRT || q === COB, dd = gd(x, y); if (m.zone && inCity(tx, ty)) { const nS = q !== WATER && q !== FALL && q !== BRIDGE; if (nS && y < 11) v = y < 1 ? C('#6e6480') : y < 3 ? C('#ece6ee') : y === 3 ? out : y > 9 ? foam2 : (X + (y > 6 ? 5 : 0)) % 11 === 0 || y === 6 ? C('#6e6480') : C('#978ca4'); else if (dd < 1) v = out; else if (dd < 3) v = C('#c4bac8'); else if (dd < 4) v = C('#6e6480'); else if (dd < 5) v = foam2; } else if (nT && y < 9) v = y < 2 + TEETH[X & 3] ? c.e1 : y === 2 + TEETH[X & 3] ? c.e2 : y < 7 ? cl[3 - (y & 1)] : foam; else if (dd < 1) v = c.g; else if (e < 2) v = c.e1; else if (e < 3) v = c.e2; else if (e < 5) v = foam2; } else { const d = gd(x, y), q = d - [0, 1.1, 2.4, 1.1][X + Y & 3] * (.7 + hash(X + Y >> 2, 5, 9) * .6); if (d < 0) v = c.g; else if (q < 1.4) v = c.e1; else if (q < 2.4) v = c.e2; else if (q < 3.6) v = sh(v, -.2); } }
      else if (od && (t === DIRT || t === COB)) { const e = od(x, y); if (e < 1.5) v = sh(v, .3); }
      p.d[(oy + y) * 256 + ox + x] = v;
    }
  }
  return p.cv();
}

/* ---- generación del valle ---- */
function genValle(seed) {
  const m = new GMap('valle', 128, 96), r = RNG(seed), A = (t, x, y, o = {}) => m.add({ t, x, y, ...o });
  const cl = x => 5 + [2, 1, 0, 0, 1, 0, 1, 2, 1, 0, 0, 1, 1, 0, 1, 2][Math.floor(x / 8)];
  for (let x = 0; x < 128; x++) { const c = cl(x); for (let y = 0; y < c; y++) m.hi[m.i(x, y)] = 1; m.g[m.i(x, c)] = m.g[m.i(x, c + 1)] = GR.CLIFF; }
  // meseta oriental baja con escalera
  for (let x = 112; x < 128; x++) { for (let y = 46; y < 50; y++) m.hi[m.i(x, y)] = 1; m.g[m.i(x, 50)] = m.g[m.i(x, 51)] = GR.CLIFF; }
  // mar y playa
  for (let y = 70; y < 96; y++) for (let x = 0; x < 128; x++) { const s = 87 + Math.sin(x * .13) * 1.6 + noise(x / 7, 3, 4) * 2, b = 79 + noise(x / 9, 8, 2) * 4 + (x < 64 ? (64 - x) * 1.2 : 0); if (x > 58 && y > s) m.g[m.i(x, y)] = GR.WATER; else if (x > 55 && y > b) m.g[m.i(x, y)] = GR.SAND; }
  for (let x = 50; x < 60; x++) for (let y = 88; y < 96; y++) if (m.gt(x, y) !== 0 || x > 57) m.g[m.i(x, y)] = GR.SAND;
  // río con cascada
  for (let y = 0; y < 90; y++) { const cx = 72 + Math.round(Math.sin(y * .09) * 2.2); for (let x = cx - 2; x <= cx + 2; x++) { const i = m.i(x, y); if (m.g[i] === GR.CLIFF) m.g[i] = GR.FALL; else m.g[i] = GR.WATER; } }
  // lago del bosque
  for (let y = 58; y < 80; y++) for (let x = 14; x < 42; x++) if (Math.pow((x - 27) / 8, 2) + Math.pow((y - 71) / 5, 2) + noise(x / 3, y / 3, 9) * .4 < 1.1) m.g[m.i(x, y)] = GR.WATER;
  // caminos
  m.path(6, 31, 66, 31, 3); m.path(66, 31, 82, 31, 3); m.path(82, 31, 112, 31, 3); m.path(52, 11, 52, 31, 2); m.path(98, 18, 98, 78, 3); m.path(80, 19, 119, 19, 2); m.path(80, 43, 112, 43, 2); m.path(98, 62, 106, 62, 2); m.path(16, 31, 16, 66, 2); m.path(16, 58, 46, 58, 2); m.path(46, 58, 46, 31, 2); m.path(98, 80, 86, 80, 2); m.path(117, 19, 117, 32, 2); m.path(108, 78, 98, 78, 2);
  m.area(92, 26, 13, 10, GR.COB); for (const y of [30, 31, 32]) for (let x = 66; x < 79; x++) if (m.gt(x, y) === GR.WATER) m.g[m.i(x, y)] = GR.BRIDGE; for (let y = 73; y < 75; y++) for (let x = 64; x < 80; x++) if (m.gt(x, y) === GR.WATER) m.g[m.i(x, y)] = GR.BRIDGE; m.path(46, 58, 46, 74, 2); m.path(46, 74, 98, 74, 2);
  // muelle
  m.area(86, 85, 2, 8, GR.BRIDGE);
  // campo inicial y excavación
  m.area(24, 21, 13, 7, GR.DIRT); m.area(23, 23, 15, 4, GR.DIRT); m.area(104, 59, 13, 9, GR.DIG); m.area(107, 57, 3, 2, GR.DIRT); m.area(98, 57, 10, 2, GR.DIRT);
  const bld = (b, x, y, to, tx, ty) => { A('bld', x, y, { b, fix: 1 }); const B = BLD[b], dx = x + B.door[0]; if (to) { m.warps.push({ x: dx, y: y + 3, to, tx, ty }); if (b !== 'house') m.path(dx, y + 4, dx, y + 5, 1); } return dx; };
  bld('house', 26, 10, 'house', 7, 11); bld('barn', 10, 13); bld('shop', 82, 13, 'shop', 6, 10); bld('smith', 93, 13, 'smith', 6, 9); bld('museum', 104, 13, 'museum', 7, 11); bld('inn', 82, 37, 'inn', 7, 11); bld('tower', 115, 22, 'tower', 5, 8); bld('hut', 13, 57); bld('hut2', 85, 76); bld('faro', 116, 71, 'faro', 5, 8); m.path(108, 78, 119, 78, 3); m.area(112, 75, 10, 6, GR.DIRT);
  m.path(15, 61, 16, 62, 2);
  m.warps.push({ x: 52, y: cl(52) + 1, to: 'cave', tx: 0, ty: 0 }, { x: 53, y: cl(52) + 1, to: 'cave', tx: 0, ty: 0 });
  A('cavemouth', 52, cl(52), { fix: 1, over: 1 });
  for (const [t, x, y, o] of [['well', 38, 11], ['bin', 22, 14], ['mailbox', 34, 14, { mail: 1 }], ['guardian', 43, 12, { gid: 'g1' }], ['guardian', 36, 63, { gid: 'g2' }], ['guardian', 110, 79, { gid: 'g3' }], ['guardian', 56, 12, { gid: 'g4' }], ['board', 88, 26, { mail: 1 }], ['fountain', 97, 28], ['windmill', 108, 38], ['waterwheel', 76, 19], ['signpost', 48, 28], ['signpost', 80, 28], ['signpost', 96, 56], ['tent', 109, 54], ['cart', 113, 57], ['bell', 106, 25], ['well', 92, 45], ['raincol', 21, 12]]) A(t, x, y, { ...o, fix: 1 });
  for (const [x, y] of [[31, 15], [24, 15], [80, 33], [91, 25], [105, 36], [91, 36], [105, 26], [90, 41], [96, 48], [50, 29], [101, 60], [84, 81], [18, 61], [112, 33]]) if (m.free(x, y)) A('lamp', x, y, { fix: x > 60 ? 1 : 0 });
  for (let y = 14; y < 30; y++) if (m.free(29, y) && m.gt(29, y) === 0) A('step', 29, y, { fix: 1 });
  A('scarecrow', 30, 21); A('chest', 36, 19, { inv: Array(30).fill(null), col: 0 });
  for (const [x, y] of [[33, 15], [92, 18], [94, 25], [103, 25], [83, 42], [89, 42], [102, 18], [113, 18]]) if (m.free(x, y)) A('pot', x, y);
  for (const [x, y] of [[94, 34], [101, 34], [101, 27]]) if (m.free(x, y, 2)) A('seat', x, y);
  // vallas: campo y corral
  const fen = (x0, y0, x1, y1, gaps) => { for (let x = x0; x <= x1; x++) for (const y of [y0, y1]) if (!gaps.some(g => g[0] === x && g[1] === y) && m.free(x, y)) A('fence', x, y); for (let y = y0 + 1; y < y1; y++) for (const x of [x0, x1]) if (!gaps.some(g => g[0] === x && g[1] === y) && m.free(x, y)) A('fence', x, y); };
  fen(22, 18, 38, 29, [[28, 18], [29, 18], [30, 18], [28, 29], [29, 29], [30, 29]]); fen(7, 18, 19, 27, [[13, 18], [19, 23], [13, 27], [14, 27]]); A('trough', 9, 20, { n: 10 });
  // huertos y jardines del pueblo
  for (let i = 0; i < 4; i++) for (const y of [35, 40]) if (m.free(114 + i * 3, y)) A('tree', 114 + i * 3, y, { k: ['appletree', 'sakura', 'cherrytree', 'orangetree'][i], age: 3, hp: 10, fr: i === 1 ? 0 : 3, fix: 1 });
  for (const [x, y] of [[90, 23], [106, 22], [90, 34], [107, 34]]) if (m.free(x, y)) A('tree', x, y, { k: 'sakura', age: 3, hp: 10, fix: 1 });
  // vegetación dispersa
  const near = (x, y, d) => { for (let j = -d; j <= d; j++) for (let i = -d; i <= d; i++) { const o = m.at(x + i, y + j); if (o && (o.t === 'tree' || o.t === 'bld')) return true; } return false; };
  const keep = new Set(Object.values(NPCS).flatMap(n => n.h.filter(q => q[1] === 'valle').map(q => q[2] + ',' + q[3])));
  for (let y = 7; y < 95; y++) for (let x = 0; x < 128; x++) {
    if (keep.has(x + ',' + y)) continue;
    if (m.gt(x, y) !== 0 || !m.free(x, y)) continue; const farm = x > 5 && x < 60 && y < 44, town = x > 78 && y < 54, forest = y > 46 && x < 66, edge = x < 5 || y > 90 || x > 123, h = r(), n = noise(x / 8, y / 8, 31);
    const roadN = [[-1, 0], [1, 0], [0, 1], [0, -1]].some(([a, b]) => [1, 5].includes(m.gt(x + a, y + b)));
    if (!roadN && !near(x, y, edge ? 1 : 2) && h < (edge ? .8 : forest ? .32 : town ? .02 : (x > 40 || y > 33 || x < 21) ? .1 : 0)) { A('tree', x, y, { k: pick(forest ? ['oak', 'oak', 'pine', 'pine', 'teal', 'sakura'] : ['oak', 'pine', 'teal', 'sakura'], r), age: 3, hp: 10 }); continue; }
    if (x > 24 && x < 36 && y < 18) continue;
    const k = r(), dens = town ? .12 : farm ? .2 : .3;
    if (k < dens * n * 1.5) { const q = r(); if (q < .42) A('flowers', x, y, { v: Math.floor(noise(x / 5, y / 5, 7) * 6) }); else if (q < .62) A('weed', x, y); else if (q < .78) A('fern', x, y); else if (q < .86) A('bush', x, y, { b: r() < .5 }); else if (!town && q < .94) A('rock', x, y, { v: r() * 4 | 0, hp: 3 }); else if (!town) A('branch', x, y); }
  }
  return m;
}

/* ---- interiores ---- */
function room(id, w, h, floor, o = {}) {
  const m = new GMap(id, w + 2, h + 5, GR.VOID); m.area(0, 0, w + 2, h + 5, GR.TOP); m.area(1, 1, w, 2, GR.WALL); m.area(1, 3, w, h, floor); m.indoor = 1; if (o.tile) m.tile = o.tile; if (o.wall) m.wall = o.wall; return m;
}
function interiors() {
  const M = {}, put = (m, l) => l.forEach(([t, x, y, o]) => m.add({ t, x, y, fix: 1, ...o })), exit = (m, x, y, bx, by) => { m.g[m.i(x, y)] = GR.SLAB; m.warps.push({ x, y, to: 'valle', tx: bx, ty: by }); };
  let m = M.house = room('house', 15, 9, GR.WOOD, { wall: ['#fff2dc', '#f6d8c0'] }); m.area(10, 3, 6, 3, GR.TILE); m.tile = ['#b8a4b4', '#c8b6c2', '#9a88a0'];
  put(m, [['stove', 5, 2], ['kitchen', 11, 2], ['iwin', 3, 1, { over: 1 }], ['painting', 9, 1, { over: 1 }], ['bed', 1, 3], ['rug', 5, 6, { w: 5, h: 3 }], ['itable', 6, 7], ['stool', 5, 7], ['stool', 8, 7], ['books', 1, 9], ['plant', 15, 9], ['chest', 3, 3, { inv: Array(30).fill(null), col: 1, fix: 0 }]]); exit(m, 7, 12, 29, 14);
  m = M.shop = room('shop', 13, 8, GR.TILE); put(m, [['counter', 1, 6, { w: 5, shop: 'shop' }], ['shelf', 7, 2], ['shelf', 9, 2], ['shelf', 11, 2], ['cal', 2, 1, { over: 1 }], ['iwin', 4, 1, { over: 1 }], ['plant', 6, 3], ['shelf', 8, 7], ['shelf', 10, 7], ['barrel', 13, 9], ['barrel', 13, 8], ['plant', 1, 10]]); exit(m, 6, 11, 84, 17);
  m = M.smith = room('smith', 12, 7, GR.WOOD, { wall: ['#b8aeb4', '#a89ea6'] }); put(m, [['stove', 1, 2], ['counter', 4, 6, { w: 4, shop: 'smith' }], ['anvil', 9, 5], ['barrel', 12, 3], ['barrel', 11, 3], ['shelf', 7, 2], ['furnace', 12, 6]]); exit(m, 6, 10, 96, 17);
  m = M.museum = room('museum', 15, 9, GR.TILE, { tile: ['#d8cce8', '#e6dcf0', '#b8a8d0'], wall: ['#6a7ab8', '#5a6aa8'] }); put(m, [['counter', 6, 6, { w: 4, shop: 'museum' }], ['books', 1, 2], ['books', 14, 2], ['painting', 5, 1, { over: 1 }], ['painting', 10, 1, { over: 1 }], ['plant', 4, 3], ['plant', 12, 3]]); for (let i = 0; i < 12; i++) m.add({ t: 'display', x: [1, 3, 5, 11, 13, 15][i % 6], y: i < 6 ? 8 : 10, fix: 1, n: i }); exit(m, 7, 12, 108, 17);
  m = M.inn = room('inn', 14, 9, GR.WOOD, { wall: ['#ffe4b8', '#f8cc94'] }); put(m, [['stove', 10, 2], ['counter', 2, 5, { w: 5, shop: 'inn' }], ['kitchen', 2, 2], ['itable', 4, 8], ['itable', 11, 7], ['stool', 6, 8], ['stool', 13, 7], ['stool', 10, 7], ['plant', 14, 11], ['shelf', 7, 2], ['rug', 9, 9, { w: 4, h: 2, c: '#4a7ab0' }]]); exit(m, 7, 12, 85, 41);
  m = M.tower = room('tower', 10, 6, GR.WOOD, { wall: ['#5a4a90', '#4c3e80'] }); put(m, [['books', 1, 2], ['books', 3, 2], ['books', 9, 2], ['crystallamp', 6, 3], ['rug', 4, 5, { w: 4, h: 2, c: '#5a3a9a' }], ['itable', 8, 6], ['plant', 1, 7]]); exit(m, 5, 9, 117, 26);
  m = M.faro = room('faro', 8, 6, GR.WOOD, { wall: ['#f4e8dc', '#e0ccc4'] }); put(m, [['bed', 1, 3], ['books', 3, 2], ['shelf', 6, 2], ['iwin', 5, 1, { over: 1 }], ['barrel', 1, 8], ['rug', 4, 6, { w: 3, h: 2, c: '#c8485a' }], ['plant', 8, 8]]); exit(m, 5, 9, 118, 75);
  return M;
}

/* ---- cuevas ---- */
function genCave(lv) {
  const boss = lv === 24, W = boss ? 30 : 46, H = boss ? 24 : 36, m = new GMap('cave', W, H, GR.CW), b = m.biome = Math.min(3, Math.floor((lv - 1) / 6)); m.lv = lv; m.cave = 1;
  const F = GR.CF, dig = (x, y, r) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + .5 && x + i > 1 && y + j > 2 && x + i < W - 2 && y + j < H - 2) m.g[m.i(x + i, y + j)] = F; };
  if (boss) { dig(15, 12, 9); dig(10, 12, 8); dig(20, 12, 8); }
  else { let px = 0, py = 0; const n = 8 + ri(0, 3); for (let k = 0; k < n; k++) { const x = ri(5, W - 6), y = ri(5, H - 6); dig(x, y, ri(2, 4)); if (k) { let a = px, c = py; while (a !== x || c !== y) { if (R() < .5 ? a !== x : c === y) a += Math.sign(x - a); else c += Math.sign(y - c); dig(a, c, 1); } } px = x; py = y; } }
  // quitar columnas finas
  for (let k = 0; k < 2; k++) for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) if (m.gt(x, y) === GR.CW && ((m.gt(x - 1, y) === F && m.gt(x + 1, y) === F) || (m.gt(x, y - 1) === F && m.gt(x, y + 1) === F))) m.g[m.i(x, y)] = F;
  const fl = []; for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) if (m.gt(x, y) === F) fl.push([x, y]);
  const top = fl.filter(([x, y]) => m.gt(x, y - 1) === GR.CW && m.gt(x, y + 1) === F), s = boss ? [15, 20] : pick(top); m.start = [s[0], s[1] + (boss ? -1 : 1)];
  m.add({ t: 'ladder', x: s[0], y: s[1], fix: 1 }); if (lv % 3 === 0 && !boss) { const q = top.find(([x, y]) => Math.abs(x - s[0]) > 1 && Math.abs(x - s[0]) < 7 && m.free(x, y)) || pick(top); if (m.free(...q)) m.add({ t: 'lift', x: q[0], y: q[1], fix: 1 }); }
  // distancias desde la entrada
  const D = bfs(m, m.start[0], m.start[1]), reach = fl.filter(([x, y]) => D[m.i(x, y)] >= 0).sort((a, c) => D[m.i(...c)] - D[m.i(...a)]);
  if (!boss) { const e = reach.find(([x, y]) => m.free(x, y)); m.add({ t: 'hole', x: e[0], y: e[1], fix: 1 }); m.hole = e; }
  // lagos subterráneos / lava (nunca cortan el camino: se comprueba)
  if (!boss && R() < (b === 2 ? .9 : .5)) for (let k = 0; k < (b === 2 ? 3 : 1); k++) { const [x, y] = pick(reach), sv = m.g.slice(); for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (i * i + j * j < 5 && m.gt(x + i, y + j) === F && !m.at(x + i, y + j) && dist(x + i, y + j, ...m.start) > 3) m.g[m.i(x + i, y + j)] = b === 2 ? GR.LAVA : GR.WATER; if (bfs(m, ...m.start)[m.i(...m.hole)] < 0) m.g = sv; }
  // objetos fijos solo en zonas abiertas, para no tapar pasillos
  const open = (x, y) => { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const o = m.at(x + i, y + j); if (m.gt(x + i, y + j) !== F || (o && ['ladder', 'lift', 'hole'].includes(o.t))) return false; } return true; };
  const metal = () => { const q = R(); return q < .12 ? 'coal' : q < .2 ? 'gem' : ['c', R() < .35 ? 'c' : 'i', R() < .4 ? 'i' : 'g', R() < .4 ? 'g' : 'm'][b]; };
  if (!boss) {
    for (const [x, y] of fl) { if (!m.free(x, y) || dist(x, y, ...m.start) < 2.5) continue; const q = R(); if (q < .1) m.add({ t: 'crock', x, y, v: ri(0, 3), b, hp: 2 + b }); else if (q < .135) m.add({ t: 'ore', x, y, m: metal(), hp: 4 + b * 2 }); else if (q < .145) m.add({ t: 'crystal', x, y, v: ri(0, 3), hp: 3 }); else if (q < .152) m.add({ t: 'barrel', x, y, hp: 1 }); else if (q < .162) m.add({ t: 'glow', x, y }); else if (q < .168) m.add({ t: 'x', x, y }); else if (q < .171 && b > 0) m.add({ t: 'forage', id: 'crystalberry', x, y }); }
    for (let k = 0; k < 6 + Math.min(9, lv / 2); k++) { const [x, y] = pick(reach); if (dist(x, y, ...m.start) > 7 && !m.solid(x, y)) m.ents.push(mkMon(pick([['slime0', 'slime0', 'bat', 'shroom'], ['slime1', 'bat', 'golem', 'shroom'], ['slime2', 'wisp', 'golem', 'bat'], ['slime3', 'shade', 'wisp', 'golem']][b]), x * 16 + 8, y * 16 + 12, lv)); }
    if (R() < .45 || lv % 3 === 2) { const q = reach.slice(0, 60).find(([x, y]) => m.free(x, y) && open(x, y)); if (q) m.add({ t: 'tchest', x: q[0], y: q[1], fix: 1 }); }
    m.ents = m.ents.filter(e => !m.solid(e.x >> 4, e.y - 3 >> 4));
  } else { for (const [x, y] of [[6, 8], [24, 8], [6, 16], [24, 16]]) m.add({ t: 'crystallamp', x, y, fix: 1 }); if (!P().st.boss) m.ents.push(mkMon('boss', 15 * 16, 9 * 16, lv)); }
  return m;
}
function bfs(m, sx, sy, npc, fin = -1) { const d = new Int16Array(m.w * m.h).fill(-1), q = [m.i(sx, sy)]; d[q[0]] = 0; for (let k = 0; k < q.length; k++) { const c = q[k]; if (c === fin) break; const x = c % m.w, y = c / m.w | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b; if (!m.in(X, Y)) continue; const n = m.i(X, Y); if (d[n] >= 0 || m.solid(X, Y)) { if (!(npc && d[n] < 0 && softNpc(m, X, Y))) continue; } d[n] = d[c] + 1; q.push(n); } } return d; }
const softNpc = (m, x, y) => { const o = m.at(x, y); return !!o && ['fence', 'wfence', 'bush', 'rock', 'chest', 'pot'].includes(o.t) && !SOLIDG.has(m.gt(x, y)); };
