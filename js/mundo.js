'use strict';
/* ===== El mundo grande: 512x320 casillas. El valle de siempre queda en su sitio y siete regiones lo rodean ===== */
const MUW = 512, MUH = 320;
REGS.push(
  ['blancas', 'Tierras Blancas', 'El frío aquí muerde. Busca las hogueras', 256, 0, 384, 64], ['blancas', 'Tierras Blancas', 'El frío aquí muerde. Busca las hogueras', 384, 0, 512, 96],
  ['dorada', 'Arboleda Dorada', 'Aquí siempre es otoño', 256, 64, 384, 208], ['ambar', 'Marca Sombría', 'Nadie cuida ya del viejo castillo', 384, 96, 512, 224],
  ['ceniza', 'Sierra Ceniza', 'La montaña respira', 384, 224, 512, 320], ['reino', 'Llanos del Castillo', 'Dominios de la reina Aldara', 240, 208, 384, 320],
  ['espejo', 'Lago Espejo', 'Los cerezos no pierden la flor', 120, 194, 240, 320], ['pantano', 'Pantano Susurro', 'No contestes si te llaman', 0, 160, 120, 320]);
const regK = (x, y) => (regAt(x, y) || [''])[0];
const NIEVE2 = y => y < 22 ? 3 : y < 42 ? 2 : 1; // altura de las Tierras Blancas: cuanto más al norte, más frío
/* busca sitio para una cosa (o un grupo): suelo llano, sin camino debajo ni detrás, y sin pegarse a lo que ya hay */
const NATL = new Set(['tree', 'rock', 'bush', 'weed', 'branch', 'fern', 'flowers', 'stump', 'pebble', 'forage', 'glow', 'ore', 'helecho', 'cactus', 'arbmu', 'crystal', 'carambano']);
function lugarMu(m, L, x, y, r) {
  const K = regK(x, y), T = L.map(([t, a, b, o = {}]) => { const n = { t, x: 0, y: 0, fix: 1, ...o }, [w, h] = footOf(n); let H = h + 1; try { H = Math.max(h, Math.ceil(objSprite({ ...n }).c.height / 16)); } catch (e) { } return { n, a, b, w, h, H }; }), C = new Set([1, 5, 14, 15, 19]);
  const vale = (X, Y) => T.every(({ a, b, w, h, H }) => { for (let j = h - H; j <= h; j++) for (let i = -1; i <= w; i++) { const u = X + a + i, v = Y + b + j; if (!m.in(u, v)) return false; const g = m.gt(u, v), pie = j >= 0 && j < h, o = m.at(u, v); if (C.has(g) && (j < h || i < 0 || i >= w ? pie || j < h : false)) return false; if (o && !(NATL.has(o.t) && !o.pl && !o.fr)) return false; if (pie || j === h) if (m.hi[m.i(u, v)] || SOLIDG.has(g) || g === GR.ICE) return false; if (m.warps.some(q => q.x === u && q.y === v)) return false; } for (let j = h + 1; j < h + 5; j++) for (let i = -1; i <= w; i++) { const o = m.in(X + a + i, Y + b + j) && m.at(X + a + i, Y + b + j); if (o && !NATL.has(o.t)) return false; } return regK(X + a, Y + b) === K; });
  let B = null, bd = 1e9; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const d = i * i + j * j; if (d < bd && vale(x + i, y + j)) { B = [x + i, y + j]; bd = d; } } if (!B) return null; let R0 = null;
  for (const { n, a, b, w, h, H } of T) { for (let j = h - H; j < h + 5; j++) for (let i = -2; i < w + 2; i++) { const o = m.in(B[0] + a + i, B[1] + b + j) && m.at(B[0] + a + i, B[1] + b + j); if (o && NATL.has(o.t) && !o.pl && !o.fr && !(o.t === 'crystal' || o.t === 'carambano') || o && j >= 0 && j < h && i >= 0 && i < w) m.del(o); } }
  for (const { n, a, b } of T) R0 = m.add({ ...n, x: B[0] + a, y: B[1] + b }) || R0; return R0;
}
/* faroles guía: clave, nombre, x, y */
const GUIAS = [['granja', 'Granja', 34, 19], ['aurea', 'Puerto Áurea', 173, 94], ['dorada', 'Arboleda Dorada', 272, 75], ['refugio', 'Refugio del Paso', 303, 53], ['cima', 'Campamento Alto', 472, 33], ['ambar', 'Laguna Sombría', 437, 143], ['ceniza', 'Sierra Ceniza', 424, 243], ['castillo', 'Castillo', 319, 298], ['espejo', 'Lago Espejo', 214, 246], ['pantano', 'Pantano Susurro', 78, 246]];
{
  const { GRASS, DIRT, WATER, SAND, COB, CLIFF, BRIDGE, SLAB, STAIR, ICE, SNOW, LAVA } = GR;
  const NAT = ['tree', 'rock', 'bush', 'weed', 'branch', 'fern', 'flowers', 'stump', 'pebble', 'forage', 'glow'];
  const limpiaC = (m, x, y) => { const o = m.at(x, y); if (o && !o.pl && NAT.includes(o.t)) m.del(o); };
  /* camino en línea recta, tal cual */
  function recto(m, L, w = 2, t = DIRT) {
    for (let k = 1; k < L.length; k++) { const [x0, y0] = L[k - 1], [x1, y1] = L[k], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) { const x = Math.round(lerp(x0, x1, i / n)) + a - (w >> 1), y = Math.round(lerp(y0, y1, i / n)) + b - (w >> 1); if (!m.in(x, y)) continue; const q = m.i(x, y), g = m.g[q]; limpiaC(m, x, y); if (m.hi[q] || g === CLIFF) { m.hi[q] = 0; m.g[q] = STAIR; } else if (g === WATER || g === LAVA) m.g[q] = BRIDGE; else if ([GRASS, SAND, SNOW, ICE].includes(g) || t === SLAB && g === DIRT) m.g[q] = t; } }
  }
  /* camino que busca paso: tramos rectos, cortados solo de frente, y rodea lagos, lava y mesetas */
  function senda(m, L, w = 2, t = DIRT) { for (let k = 1; k < L.length; k++) if (!tramo(m, L[k - 1], L[k], w, t)) recto(m, [L[k - 1], [L[k][0], L[k - 1][1]], L[k]], w, t); }
  function tramo(m, [ax, ay], [bx, by], w, t) {
    const M = 26, X0 = Math.max(2, Math.min(ax, bx) - M), Y0 = Math.max(2, Math.min(ay, by) - M), W = Math.min(m.w - 3, Math.max(ax, bx) + M) - X0 + 1, H = Math.min(m.h - 3, Math.max(ay, by) + M) - Y0 + 1, N = W * H, h0 = w >> 1;
    const cu = new Float32Array(N), co = new Uint8Array(N), INF = 1e9; // coste de cada casilla y si es cortado o agua
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = m.i(X0 + x, Y0 + y), g = m.g[i], k = y * W + x, o = m.at(X0 + x, Y0 + y); if (m.hi[i] || g === GR.FALL) { cu[k] = INF; continue; } cu[k] = g === WATER || g === LAVA ? 5 : g === ICE ? 5 : [DIRT, STAIR, SLAB, COB, BRIDGE].includes(g) ? .5 : 1; co[k] = g === CLIFF || g === STAIR ? 1 : g === WATER || g === LAVA ? 2 : 0; if (g === CLIFF) cu[k] = 3; if (o && !NAT.includes(o.t)) cu[k] += 40; }
    const pas = (x, y, d) => { let c = 0, f = 0; for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) { const u = x + a - h0, v = y + b - h0; if (u < 0 || v < 0 || u >= W || v >= H) return [INF, 0]; const k = v * W + u; c += cu[k]; if (co[k]) f |= co[k]; } if (c >= INF) return [INF, 0]; c /= w * w; if (f & 1 && !d) return [INF, 1]; return [c, f]; };
    const S = N * 2, G0 = new Float32Array(S).fill(INF), de = new Int32Array(S).fill(-1), he = [], me = (f, q) => { let i = he.push([f, q]) - 1; while (i) { const j = i - 1 >> 1; if (he[j][0] <= he[i][0]) break; [he[i], he[j]] = [he[j], he[i]]; i = j; } }, sa = () => { const r = he[0], u = he.pop(); if (he.length) { he[0] = u; let i = 0; for (;;) { let j = i * 2 + 1; if (j >= he.length) break; if (j + 1 < he.length && he[j + 1][0] < he[j][0]) j++; if (he[i][0] <= he[j][0]) break; [he[i], he[j]] = [he[j], he[i]]; i = j; } } return r; };
    const ex = bx - X0, ey = by - Y0, H1 = (x, y) => (Math.abs(x - ex) + Math.abs(y - ey)) * .5, st = ((ay - Y0) * W + ax - X0) * 2; for (const d of [0, 1]) { G0[st + d] = 0; me(H1(ax - X0, ay - Y0), st + d); } let fin = -1;
    while (he.length) { const [f, q] = sa(), d = q & 1, c = q >> 1, x = c % W, y = c / W | 0, g = G0[q]; if (f > g + H1(x, y) + 1e-3) continue; if (x === ex && y === ey) { fin = q; break; }
      for (const [i, j, e] of [[1, 0, 0], [-1, 0, 0], [0, 1, 1], [0, -1, 1]]) { const u = x + i, v = y + j; if (u < 0 || v < 0 || u >= W || v >= H) continue; const [k, z] = pas(u, v, e); if (k >= INF) continue; let n = g + k; if (e !== d) { const aq = pas(x, y, 1)[1]; if (aq & 1) continue; n += aq & 2 ? 45 : 5; } const r = (v * W + u) * 2 + e; if (n < G0[r] - 1e-4) { G0[r] = n; de[r] = q; me(n + H1(u, v), r); } } }
    if (fin < 0) return false; const R = []; for (let q = fin; q >= 0; q = de[q]) R.push([(q >> 1) % W + X0, ((q >> 1) / W | 0) + Y0, q & 1]); R.reverse();
    const tz = (x, y) => { const L = []; for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) L.push([x + a - h0, y + b - h0]); return L; };
    // agua y lava: el puente ocupa todo el ancho y no se corta por un palmo de tierra
    const moj = R.map(([x, y]) => tz(x, y).some(([a, b]) => [WATER, LAVA, BRIDGE].includes(m.gt(a, b)))); for (let i = 1; i < moj.length; i++) if (moj[i - 1] && !moj[i]) { let j = i; while (j < moj.length && !moj[j]) j++; if (j < moj.length && j - i < 4) for (let q = i; q < j; q++) moj[q] = 2; }
    const BR = new Set(); R.forEach(([x, y, d], i) => { if (!moj[i]) return; for (let k = 0; k < w; k++) { const T = tz(x, y), fila = d ? T.filter(q => q[1] === y + k - h0) : T.filter(q => q[0] === x + k - h0); if (moj[i] === 2 || fila.some(([a, b]) => [WATER, LAVA].includes(m.gt(a, b)))) fila.forEach(([a, b]) => BR.add(m.i(a, b))); } });
    // cortados: se allanan junto al paso para que los escalones queden enrasados con la roca
    for (let i = 0; i < R.length; i++) { const [x, y] = R[i], T = tz(x, y).filter(([a, b]) => m.gt(a, b) === CLIFF); if (!T.length) continue; const x0 = x - h0; let c0 = 1e9; for (let a = 0; a < w; a++) for (let b = y - 4; b < y + 5; b++) if (m.gt(x0 + a, b) === CLIFF) c0 = Math.min(c0, b);
      for (let a = x0 - 3; a < x0 + w + 3; a++) { let ok = 1, hay = 0; for (let b = c0 - 2; b < c0 + 5; b++) { if (!m.in(a, b) || m.hi[m.i(a, b)]) ok = 0; else if (m.gt(a, b) === CLIFF) hay = 1; } const den = a >= x0 && a < x0 + w; if (!ok || !hay) { if (den) for (let b = c0 - 1; b < c0 + 4; b++) if (m.gt(a, b) === CLIFF) m.g[m.i(a, b)] = STAIR; continue; }
        for (let b = c0 - 2; b < c0 + 5; b++) if (m.gt(a, b) === CLIFF) { const v = m.gt(a, b < c0 ? c0 - 3 : c0 + 5); m.g[m.i(a, b)] = [GRASS, SAND, SNOW].includes(v) ? v : GRASS; } for (const b of [c0, c0 + 1]) { limpiaC(m, a, b); m.g[m.i(a, b)] = den ? STAIR : CLIFF; } } }
    for (const [x, y] of R) for (const [a, b] of tz(x, y)) { const q = m.i(a, b), g = m.g[q]; limpiaC(m, a, b); if (BR.has(q)) { if (g !== STAIR && g !== CLIFF) m.g[q] = BRIDGE; } else if ([GRASS, SAND, SNOW].includes(g)) m.g[q] = t; } return true;
  }
  /* lo que une el valle antiguo con lo nuevo; también se aplica a las partidas guardadas */
  function empalma(m) { recto(m, [[238, 78], [264, 78]], 3); recto(m, [[24, 148], [24, 168]], 2); }

  function mundo(b) {
    const m = new GMap('valle', MUW, MUH), r = RNG(b.objs.length * 7 ^ (G.seed | 0) ^ 0x3a91), W0 = b.w, H0 = b.h; for (const k in b) if (!['w', 'h', 'g', 'hi', 'wet', 'zone', 'objs', 'occ', 'ch'].includes(k)) m[k] = b[k];
    m.zone = new Uint8Array(MUW * MUH); for (let y = 0; y < H0; y++) for (let x = 0; x < W0; x++) { const i = m.i(x, y), j = y * W0 + x; m.g[i] = b.g[j]; m.hi[i] = b.hi[j]; m.wet[i] = b.wet[j]; m.zone[i] = b.zone[j]; } b.objs.forEach(o => m.add(o));
    const nuevo = (x, y) => x >= W0 || y >= H0, box = (x0, y0, x1, y1, f) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (m.in(x, y) && nuevo(x, y)) f(x, y, m.i(x, y)); };
    const alto = (x0, y0, x1, y1) => { box(x0, y0, x1, y1, (x, y, i) => { m.hi[i] = 1; m.g[i] = 0; }); box(x0, y1 + 1, x1, y1 + 2, (x, y, i) => { if (!m.hi[i]) m.g[i] = CLIFF; }); };
    const elip = (cx, cy, rx, ry, v, k = .3) => box(cx - rx - 3 | 0, cy - ry - 3 | 0, cx + rx + 3 | 0, cy + ry + 3 | 0, (x, y, i) => { if (!m.hi[i] && Math.pow((x - cx) / rx, 2) + Math.pow((y - cy) / ry, 2) + noise(x / 4, y / 4, 31) * k - k / 2 < 1) m.g[i] = v; });
    const W6 = [0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1], corte = (y0, x0, x1) => { for (let x = x0; x <= x1; x++) { const c = y0 + W6[(x >> 3) % 16]; for (const y of [c, c + 1]) if (!m.hi[m.i(x, y)]) m.g[m.i(x, y)] = CLIFF; } };
    const F = (t, x, y, o = {}) => { const n = { t, x, y, fix: 1, ...o }, [w, h] = footOf(n); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) limpiaC(m, x + i, y + j); return m.free(x, y, w, h) || t === 'nenuf' ? m.add(n) : null; };
    const Z = { dorada: 4, ceniza: 5, pantano: 6, espejo: 7, blancas: 2, ambar: 8 };

    // suelo base de cada región
    box(0, 0, MUW - 1, MUH - 1, (x, y, i) => { const nx = Math.round((noise(x / 9, y / 9, 81) - .5) * 12), ny = Math.round((noise(x / 9, y / 9, 82) - .5) * 10), k = regK(clamp(x + nx, x < W0 ? 0 : W0, MUW - 1), clamp(y + ny, y < H0 && x < W0 ? 0 : x < W0 ? H0 : 0, MUH - 1)) || regK(x, y); m.zone[i] = Z[k] || 0; if (y >= 224 && Math.abs(x - 384) < 12) m.zone[i] = x < 384 ? 0 : 5; if (x > 384 && y > 86 && y < 104) m.zone[i] = y < 97 ? 2 : 8; if (!k || (k === 'dorada' && x < 258)) m.g[i] = y < 104 ? 0 : k ? SAND : WATER; });
    const costaP = y => 60 + noise(5, y / 7, 6) * 5, costaS = x => 198 + noise(x / 6, 9, 4) * 7;
    box(0, 160, 255, 212, (x, y, i) => { const c = costaS(x); if (x < costaP(y) - 5) return; if (y < c - 5) m.g[i] = x < costaP(y) ? SAND : WATER; else if (y < c) m.g[i] = SAND; });
    box(256, 106, 262, 209, (x, y, i) => { if (x < 258 + noise(y / 6, 4, 8) * 5) m.g[i] = SAND; });

    // --- Tierras Blancas: tres alturas, lagos helados y nieve honda
    box(256, 0, 511, 95, (x, y, i) => { if (m.zone[i] === 2 && noise(x / 9, y / 7, 41) > .6) m.g[i] = SNOW; });
    for (const [x, y, a, c] of [[330, 32, 21, 6], [424, 52, 17, 6], [432, 82, 22, 7], [285, 14, 12, 4], [400, 13, 14, 4], [494, 60, 9, 9]]) elip(x, y, a, c, ICE);
    alto(256, 0, 511, 3); corte(22, 256, 511); corte(42, 256, 511); corte(68, 385, 511); corte(62, 256, 383); corte(94, 385, 511); alto(380, 60, 384, 92); alto(256, 4, 258, 60); alto(508, 4, 511, 318);
    // --- Marca Sombría: páramo con una laguna quieta
    elip(446, 148, 10, 6, 0, .2); elip(446, 148, 7, 4, WATER, .2); corte(221, 385, 507);
    // --- Sierra Ceniza: ríos de lava
    box(385, 226, 507, 316, (x, y, i) => { const n = noise(x / 13, y / 10, 51); if (Math.abs(n - .5) < .045 && y > 236 && x > 390 && x < 505) m.g[i] = LAVA; });
    elip(478, 284, 16, 10, LAVA, .15); elip(478, 284, 11, 6.5, 0, .1); alto(384, 226, 386, 262); alto(384, 276, 386, 318); rios(m);
    // --- Castillo: foso, explanada y jardines
    box(283, 222, 344, 288, (x, y, i) => { m.g[i] = WATER; }); box(288, 227, 339, 283, (x, y, i) => { m.g[i] = 0; }); box(303, 237, 324, 283, (x, y, i) => { m.g[i] = x > 309 && x < 318 ? SLAB : COB; });
    // --- Lago Espejo con sus islotes
    elip(178, 262, 44, 33, SAND, .2); elip(178, 262, 41, 30, WATER, .2); for (const [x, y, a, c] of [[178, 260, 9, 7], [154, 248, 5, 4], [201, 276, 6, 4], [160, 279, 4, 3]]) { elip(x, y, a, c, SAND, .2); elip(x, y, a - 1.6, c - 1.4, 0, .2); }
    // --- Pantano: charcas
    box(0, 168, 118, 316, (x, y, i) => { if (m.g[i] === 0 && noise(x / 8, y / 6, 61) > .63) m.g[i] = WATER; });
    alto(0, 317, 511, 319);

    // --- caminos: enlazan todas las regiones en un gran anillo
    const S = (L, w, t) => senda(m, L, w, t);
    S([[256, 78], [272, 78], [300, 78], [300, 90], [310, 90], [310, 206], [313, 214]], 3); S([[313, 214], [350, 214], [350, 296]], 2); S([[300, 80], [300, 58], [320, 50], [330, 46], [330, 40]], 2); S([[330, 46], [372, 50], [390, 54], [408, 60], [410, 76], [446, 88], [446, 100]], 2); S([[408, 60], [440, 60], [470, 46], [470, 34], [478, 26], [478, 14]], 2); S([[330, 27], [330, 40]], 2); S([[330, 27], [300, 18], [280, 20], [272, 34], [280, 46], [300, 56]], 2); S([[330, 27], [366, 18], [392, 20], [430, 20], [440, 27], [470, 34]], 2);
    S([[310, 148], [392, 148], [436, 144]], 2); S([[446, 100], [440, 120], [436, 144]], 2); S([[436, 144], [462, 134], [483, 134]], 2); recto(m, [[483, 121], [483, 134]], 2, SLAB); S([[436, 144], [428, 170], [446, 188], [446, 232], [428, 244]], 2); S([[428, 244], [434, 262], [452, 274], [470, 284]], 2); S([[428, 244], [414, 268], [390, 269], [366, 270], [350, 296], [313, 300]], 2);
    recto(m, [[314, 236], [314, 299]], 4, SLAB); S([[313, 300], [262, 296], [240, 270], [226, 250], [214, 236], [178, 226], [178, 258]], 2); S([[178, 226], [137, 226], [120, 240], [80, 248], [52, 250]], 2); S([[52, 250], [44, 224], [30, 206], [24, 184], [24, 160]], 2); S([[52, 250], [60, 280], [40, 298]], 2); recto(m, [[178, 262], [201, 262], [201, 275]], 2); S([[313, 212], [262, 214], [240, 236], [214, 236]], 2);
    S([[310, 110], [356, 104], [356, 92]], 2); S([[356, 148], [356, 172]], 2);
    // en el pantano los charcos que toca un camino se secan: nada de medios puentes
    { const L = []; box(0, 162, 118, 316, (x, y, i) => { if (m.g[i] === BRIDGE && (x < costaP(y) - 6 || y > costaS(x) + 2)) L.push([x, y]); }); for (const [x, y] of L) { m.g[m.i(x, y)] = DIRT; for (let b = -3; b < 4; b++) for (let a = -3; a < 4; a++) if (m.gt(x + a, y + b) === WATER && a * a + b * b < 12) m.g[m.i(x + a, y + b)] = 0; } }
    box(29, 285, 48, 300, (x, y, i) => { if (m.g[i] === WATER) m.g[i] = 0; });

    // --- lugares
    const calle = (x, y, w, h) => { for (let b = -1; b <= h; b++) for (let a = -1; a <= w; a++) if ([DIRT, COB, SLAB, BRIDGE, STAIR, WATER].includes(m.gt(x + a, y + b))) return true; return false; };
    const F0 = F, pon = (t, x, y, o = {}, r = 9) => lugarMu(m, [[t, 0, 0, o]], x, y, r) || F0(t, x, y, o), chest = (k, x, y) => k === 'laberinto' ? F0('xchest', x, y, { k }) : pon('xchest', x, y, { k }), hoguera = (x, y, c) => lugarMu(m, [['campfire', 0, 0], ['iglu', -5, -1, { c }], ['logs', 2, 0]], x, y, 14);
    hoguera(306, 55, '#8a5ad0'); hoguera(336, 42, '#e0566a'); hoguera(275, 27, '#4a9ad0'); hoguera(414, 62, '#5aa86a'); hoguera(450, 91, '#e8a02e'); hoguera(468, 31, '#e0566a'); hoguera(394, 23, '#4a9ad0'); hoguera(366, 21, '#5aa86a');
    F('altarh', 477, 9); for (const [x, y] of [[470, 8], [486, 8], [470, 14], [486, 14]]) F('carambano', x, y, { v: x % 3 }); for (const [x, y] of [[322, 48], [440, 63], [398, 57], [288, 48]]) pon('mnieve', x, y); chest('hielo2', 330, 33); chest('hielo3', 494, 61); chest('cumbre2', 284, 9); pon('trineo', 312, 57);
    for (const [x, y] of [[345, 56], [362, 38], [420, 36], [490, 40], [462, 64], [500, 80], [420, 8], [300, 8], [372, 26]]) pon('crystal', x, y, { v: x % 3, hp: 3 });
    // peñascos: rocas grandes sueltas, siempre lejos de los caminos
    for (const [x, y] of [[354, 31], [377, 11], [312, 48], [407, 30], [454, 53], [470, 77], [342, 10], [451, 12], [394, 110], [422, 107], [463, 163], [402, 180], [495, 146], [436, 198], [479, 199], [402, 255], [445, 238], [490, 245], [416, 287], [459, 303]]) { pon('penas', x, y, { v: 0, z: m.zone[m.i(x, y)] }, 10); lugarMu(m, [['penas', 0, 0, { v: 1, z: m.zone[m.i(x, y)] }]], x + 6, y + 4, 6); }
    // arboleda dorada: cuadra, cementerio, laberinto y claro de setas
    F('cuadra', 262, 70); F('trough', 269, 73); for (let k = 0; k < 7; k++) F('fence', 262 + k, 68);
    for (let x = 344; x < 372; x++) for (const y of [80, 97]) if (x < 354 || x > 357 || y === 80) F('fence', x, y); for (let y = 81; y < 97; y++) for (const x of [344, 371]) F('fence', x, y); for (let y = 83; y < 95; y += 3) for (let x = 347; x < 370; x += 3) if (x < 354 || x > 358) F('tumba', x, y, { v: x * 7 + y * 5 + (x * y % 5) }); F('arbmu', 345, 82); F('arbmu', 370, 82); F('arbmu', 345, 95, { c: '#6a6070' }); F('guardian', 355, 84); F0('xchest', 369, 95, { k: 'tumbas' });
    laberinto(m, 262, 176, 15, 13, r, F, chest); for (const [x, y, c] of [[358, 170, '#d85a7a'], [364, 174, '#e8a02e'], [355, 178, '#8a5ad0'], [362, 181, '#4a9ad0'], [368, 169, '#d85a7a']]) pon('gseta', x, y, { c }); chest('setas', 361, 176);
    F('arcob', 309, 118, { ax: -8 }); F('arcob', 309, 196, { ax: -8 }); for (const [x, y] of [[304, 120], [318, 120], [304, 198], [318, 198]]) pon('seat', x, y);
    // Marca Sombría: el castillo olvidado, con su patio a los dos lados del eje (x = 483)
    F('castr', 477, 117); if (!m.warps.some(q => q.to === 'mz')) for (const x of [482, 483]) m.warps.push({ x, y: 121, to: 'mz', tx: x - 461, ty: 38 });
    const par2 = (t, x, y, o = {}) => { const w = footOf({ t, ...o })[0]; F(t, x, y, o); F(t, 966 - x - w, y, o); };
    for (const y of [123, 130]) par2('brasm', 480, y); par2('gargol', 480, 127); par2('almen', 471, 122); par2('almen', 471, 132, { v: 1 }); par2('arbmu', 469, 127, { c: '#5c5066' }); for (const [x, y] of [[473, 126], [475, 126], [477, 126], [473, 129], [475, 129], [477, 129]]) par2('tumba', x, y, { v: x + y }); par2('ruina', 478, 122, { v: 1 });
    for (const [x, y, v] of [[404, 130, 0], [410, 134, 1], [400, 136, 3], [406, 137, 2]]) pon('ruina', x, y, { v }); for (const [x, y] of [[416, 160], [464, 180], [494, 170], [400, 200]]) pon('costill', x, y); for (const [x, y] of [[440, 140], [453, 141], [456, 152], [438, 153]]) pon('arbmu', x, y, { c: '#5c5066' }); pon('tent', 429, 138); pon('campfire', 433, 139); chest('duna', 402, 133); chest('oasis', 500, 210);
    // ceniza
    for (const [x, y] of [[410, 246], [432, 254], [458, 262], [400, 270], [444, 290], [494, 262], [430, 306], [470, 312]]) pon('fumar', x, y); F0('xchest', 478, 281, { k: 'lava' }); pon('campfire', 420, 241); pon('tent', 416, 240);
    // castillo
    F('castf', 307, 231); if (!m.warps.some(q => q.to === 'castillo')) for (const x of [313, 314]) m.warps.push({ x, y: 237, to: 'castillo', tx: 10, ty: 15 });
    for (let y = 242; y < 282; y += 5) { for (const x of [304, 323]) F('lamp', x, y); } for (const y of [241, 254, 258, 271, 277]) for (const x of [293, 332]) F('macizo', x, y, { v: y & 1 }); for (let y = 240; y < 282; y++) for (const x of [300, 327]) if (y % 10 < 7) F('seto', x, y); for (const y of [248, 264]) for (const x of [290, 332]) F('kiosco', x, y);
    for (let x = 354; x < 379; x += 4) for (let y = 230; y < 262; y += 4) F('tree', x, y, { k: ['sakura', 'appletree', 'orangetree', 'cherrytree', 'oak', 'teal', 'sakura'][(x - 354) / 4 | 0], age: 3, hp: 10, fr: 2, fix: 0 }); // vergel en hileras
    for (let x = 246; x < 280; x += 5) for (let y = 226; y < 262; y += 6) { const t = ((x - 246) / 5 + (y - 226) / 6) % 2 ? 'macizo' : 'flowerbed'; if (!calle(x, y, footOf({ t })[0], 1)) F(t, x, y, { v: x }); } for (const [x, y] of [[250, 302], [262, 304], [274, 302], [340, 306], [352, 304]]) lugarMu(m, [['blanket', 0, 0], ['basket', 2, 0]], x, y, 9); F('arcob', 312, 292);
    // lago y pantano
    F('arcob', 176, 229); F('fuentem', 177, 258); for (const y of [256, 264]) for (const x of [173, 182]) F('monol', x, y, { r: 1 }); F0('xchest', 201, 277, { k: 'islote' }); for (let k = 0; k < 60; k++) { const x = 138 + (r() * 82 | 0), y = 232 + (r() * 60 | 0); if (m.gt(x, y) === WATER) F('nenuf', x, y, { v: k }); } for (const [x, y] of [[212, 250], [140, 226], [150, 218], [206, 226], [222, 260]]) pon('seat', x, y);
    F('bld', 34, 290, { b: 'hut' }); pon('cauldron', 41, 296, { br: 1 }); pon('campfire', 45, 298); chest('bruja', 31, 296); for (let k = 0; k < 90; k++) { const x = 4 + (r() * 110 | 0), y = 172 + (r() * 140 | 0); if (m.gt(x, y) === WATER && (x < costaP(y) - 6 || y > costaS(x) + 2) && m.zone[m.i(x, y)] === 6) F('nenuf', x, y, { v: k }); }
    for (const [gk, , x, y] of GUIAS) if (nuevo(x, y)) pon('guia', x, y, { gk }, 14);

    // --- vegetación: espesuras con claros, nunca pegada a los caminos
    const camino = (x, y) => { for (let b2 = -1; b2 < 2; b2++) for (let a = -1; a < 2; a++) if ([DIRT, COB, SLAB, BRIDGE, STAIR].includes(m.gt(x + a, y + b2))) return true; return false; }, quema = (x, y) => { for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) if (m.gt(x + a, y + b) === LAVA) return true; return false; }, tapa = (x, y) => { for (let b = -4; b < 2; b++) for (let a = -2; a < 3; a++) if ([DIRT, COB, SLAB, BRIDGE, STAIR, LAVA].includes(m.gt(x + a, y + b))) return true; return false; }, V = (t, x, y, o) => quema(x, y) || t === 'arbmu' && tapa(x, y) ? null : m.add({ t, x, y, ...o }), arb = (x, y, k) => tapa(x, y) ? null : V('tree', x, y, { k, age: 3, hp: 10 });
    const veda = new Uint8Array(MUW * MUH); box(463, 4, 493, 20, (x, y, i) => { veda[i] = 1; }); box(466, 276, 490, 292, (x, y, i) => { veda[i] = 1; }); for (const o of m.objs) if (nuevo(o.x, o.y) && !NAT.includes(o.t) && !['seto', 'fence', 'nenuf', 'crystal'].includes(o.t)) { const [w, h] = footOf(o); box(o.x - 2, o.y - 1, o.x + w + 1, o.y + h + 5, (x, y, i) => { veda[i] = 1; }); } for (const [a, b, c, d] of [[283, 222, 344, 290], [244, 224, 282, 262], [352, 228, 381, 263], [466, 119, 499, 136], [343, 79, 372, 98]]) box(a, b, c, d, (x, y, i) => { veda[i] = 1; });
    box(1, 1, MUW - 2, MUH - 2, (x, y, i) => { if (veda[i]) return;
      const k = regK(x, y), g = m.g[i], q = r(), n = noise(x / 10, y / 9, 71); if (!k || !m.free(x, y) || ![0, SNOW, DIRT].includes(g)) return; if (camino(x, y)) return; const par = (x + y) % 2 === 0, borde = x > 505 || y > 312;
      if (k === 'blancas') { if (n > .56 && par && q < .34 || borde && q < .5) arb(x, y, q < .2 ? 'pine' : 'teal'); else if (q > .988) V('rock', x, y, { v: x % 4, hp: 3 }); else if (q > .985) V('carambano', x, y, { v: x % 3, fix: 1 }); }
      else if (k === 'dorada') { if (n > .52 && par && q < .4) arb(x, y, ['oak', 'sakura', 'appletree', 'teal'][(r() * 3.4) | 0]); else if (q > .985) V('rock', x, y, { v: x % 4, hp: 3 }); else if (q > .975) V('branch', x, y); }
      else if (k === 'ambar') { if (n > .55 && par && q < .32) q < .12 ? V('arbmu', x, y, { c: x % 3 ? '#5c5066' : '#4a4458', fix: 1 }) : arb(x, y, q < .24 ? 'pine' : 'teal'); else if (q > .987) V('rock', x, y, { v: x % 4, hp: 3 }); else if (q > .977) V('glow', x, y); else if (q > .962) V('fern', x, y, { v: x % 3 }); }
      else if (k === 'ceniza') { if (q < .03) V('rock', x, y, { v: x % 4, hp: 4 }); else if (q > .991) V('arbmu', x, y, { c: '#4a3c44', fix: 1 }); }
      else if (k === 'reino') { if ((n > .58 && par && q < .42) || y > 306 && q < .3) arb(x, y, ['oak', 'sakura', 'teal'][(r() * 3) | 0]); else if (q > .975) V('flowers', x, y, { v: x % 4 }); else if (q > .97) V('bush', x, y); }
      else if (k === 'espejo') { if (n > .54 && par && q < .36) arb(x, y, q < .27 ? 'sakura' : 'teal'); else if (q > .96) V('flowers', x, y, { v: x % 4 }); }
      else if (k === 'pantano') { if (n > .5 && par && q < .3) q < .17 ? arb(x, y, 'teal') : V('arbmu', x, y, { m: 1, c: '#6a6a58', fix: 1 }); else if (q > .985) V('helecho', x, y, { fix: 1 }); else if (q > .955) V('fern', x, y, { v: x % 3 }); else if (q > .945) V('glow', x, y); }
    });
    m.ch = {}; empalma(m); return m;
  }
  /* la lava corre entera: se unen las esquinas sueltas y se borran los charquitos */
  function rios(m) {
    const es = (x, y) => m.gt(x, y) === LAVA; for (let y = 226; y < 318; y++) for (let x = 386; x < 508; x++) for (const s of [-1, 1]) if (es(x, y) && es(x + s, y + 1) && !es(x + s, y) && !es(x, y + 1) && !m.hi[m.i(x + s, y)]) m.g[m.i(x + s, y)] = LAVA;
    const V = new Set(); for (let y = 226; y < 318; y++) for (let x = 386; x < 508; x++) { const i = m.i(x, y); if (!es(x, y) || V.has(i)) continue; const q = [[x, y]], L = [i]; V.add(i); while (q.length) { const [a, b] = q.pop(); for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = m.i(a + u, b + v); if (es(a + u, b + v) && !V.has(k)) { V.add(k); L.push(k); q.push([a + u, b + v]); } } } if (L.length < 45) for (const k of L) m.g[k] = 0; }
    V.clear(); for (let y = 226; y < 318; y++) for (let x = 387; x < 508; x++) { const i = m.i(x, y), su = (a, b) => a > 386 && a < 508 && b > 225 && b < 318 && m.gt(a, b) === 0 && !m.hi[m.i(a, b)]; if (!su(x, y) || V.has(i)) continue; const q = [[x, y]], L = [i]; V.add(i); while (q.length) { const [a, b] = q.pop(); for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = m.i(a + u, b + v); if (su(a + u, b + v) && !V.has(k)) { V.add(k); L.push(k); q.push([a + u, b + v]); } } } if (L.length < 60) for (const k of L) m.g[k] = LAVA; } // islotes sin salida
  }
  function laberinto(m, X0, Y0, cw, ch, r, F, chest) { // setos: se talla en profundidad, así siempre tiene salida
    const w = cw * 2 + 1, h = ch * 2 + 1, L = new Uint8Array(w * h).fill(1), P0 = [[cw >> 1, 0]]; L[1 * w + (cw >> 1) * 2 + 1] = 0;
    while (P0.length) { const [x, y] = P0[P0.length - 1], V = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => x + a >= 0 && y + b >= 0 && x + a < cw && y + b < ch && L[((y + b) * 2 + 1) * w + (x + a) * 2 + 1]); if (!V.length) { P0.pop(); continue; } const [a, b] = V[r() * V.length | 0]; L[(y * 2 + 1 + b) * w + x * 2 + 1 + a] = 0; L[((y + b) * 2 + 1) * w + (x + a) * 2 + 1] = 0; P0.push([x + a, y + b]); }
    const sx = (cw >> 1) * 2 + 1; L[sx] = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = m.i(X0 + x, Y0 + y); m.hi[i] = 0; limpiaC(m, X0 + x, Y0 + y); m.g[i] = L[y * w + x] ? 0 : COB; if (L[y * w + x]) F('seto', X0 + x, Y0 + y); }
    chest('laberinto', X0 + sx, Y0 + (ch >> 1) * 2 + 1); senda(m, [[X0 + sx, Y0 - 1], [X0 + sx, Y0 - 4], [310, 172]], 2);
  }
  const genMu = genValle; genValle = function (s) { const m = mundo(genMu(s)); guiasViejas(m); return m; };
  /* los dos faroles guía del valle antiguo buscan un hueco junto a su sitio */
  function guiasViejas(m) { for (const [gk, , x, y] of GUIAS) { if (m.objs.some(o => o.t === 'guia' && o.gk === gk)) continue; let best = null, bd = 99; for (let j = -7; j <= 7; j++) for (let i = -7; i <= 7; i++) { const d = Math.hypot(i, j), a = x + i, b = y + j; if (d < bd && m.free(a, b) && m.free(a, b + 1) && ![GR.TILL, GR.DIRT].includes(m.gt(a, b)) && !m.warps.some(q => Math.abs(q.x - a) < 2 && Math.abs(q.y - b) < 3)) { bd = d; best = [a, b]; } } if (best) m.add({ t: 'guia', x: best[0], y: best[1], fix: 1, gk }); } }
  /* partidas guardadas con el mapa de 256x160: se conserva todo y se añade lo nuevo alrededor */
  const growMu = growOld; growOld = function (m, s) {
    if (s.w !== 256) { growMu(m, s); empalma(m); guiasViejas(m); return; } const n = 256 * 160, g = new Uint8Array(n), w = new Uint8Array(n), keep = m.objs.filter(o => o.x >= 256 || o.y >= 160); unrle(s.g, g); unrle(s.wet, w);
    for (let y = 0; y < 160; y++) for (let x = 0; x < 256; x++) { const i = m.i(x, y); m.g[i] = g[y * 256 + x]; m.wet[i] = w[y * 256 + x]; } m.objs = []; m.occ.clear(); s.o.forEach(o => m.add(o)); keep.forEach(o => { if (!m.at(o.x, o.y)) m.add(o); }); empalma(m); guiasViejas(m);
  };
}
/* el suelo ya pintado ocupa memoria: se sueltan los trozos más viejos */
const chunkMu = GMap.prototype.chunk; GMap.prototype.chunk = function (cx, cy) { if (this.id === 'valle') { const k = Object.keys(this.ch); if (k.length > 130 && !this.ch[cx + ',' + cy]) { const u = (G.cam.x + VW / 2) / 256, v = (G.cam.y + VH / 2) / 256, D = q => { const [a, b] = q.split(','); return Math.hypot(a - u, b - v); }; for (const [, q] of k.map(q => [D(q), q]).sort((a, b) => b[0] - a[0]).slice(0, 30)) delete this.ch[q]; } } return chunkMu.call(this, cx, cy); };

/* ---- agua, bichos, animales y lo que brota cada día ---- */
Object.assign(FISHES, { espejo: ['f_carp', 'f_perch', 'f_carp', 'f_trout', 'f_axo'], blancas: ['f_char', 'f_ice', 'f_ice', 'f_trout'], ambar: ['f_catfish', 'f_perch', 'f_ambar'], panta: ['f_catfish', 'f_axo', 'f_angui', 'f_angui'] });
const poolMu = poolAt; poolAt = function (m, x, y) { if (m.id === 'valle' && (x >= 256 || y >= 160)) { const k = regK(x, y); return { espejo: FISHES.espejo, blancas: FISHES.blancas, ambar: FISHES.ambar, pantano: FISHES.panta, reino: FISHES.espejo, dorada: FISHES.sea }[k] || FISHES.sea; } return poolMu(m, x, y); };
const bugsMu = bugsAt; bugsAt = function (p) { const k = regK(p.x >> 4, p.y >> 4); return { blancas: ['b_alpine', 'b_snow'], pantano: ['b_swamp', 'b_fire'], espejo: ['b_white', 'b_dragon', 'b_mon'], dorada: ['b_mon', 'b_beetle'], ambar: ['b_beetle'], ceniza: ['b_moth'], reino: ['b_white', 'b_lady', 'b_mon'] }[k] || bugsMu(p); };
WILD.push({ r: [256, 4, 511, 41], n: 5, L: ['ping', 'pingu', 'zorro'] }, { r: [256, 42, 511, 95], n: 6, L: ['zorro', 'liebre', 'liebre', 'foca'] }, { r: [256, 64, 383, 207], n: 7, L: ['ardilla', 'ardilla', 'liebre', 'perro'] }, { r: [240, 208, 383, 319], n: 7, L: ['perro', 'patin', 'ardilla'] }, { r: [120, 196, 239, 319], n: 7, L: ['patin', 'patin', 'liebre', 'ardilla'] }, { r: [0, 164, 119, 319], n: 3, L: ['patin'] });
const BROTA = { blancas: [['frostlily', 'snowdrop', 'pinecone', 'escar'], 16, ['f', 'f', 'i', 'g', 'gem'], 16], dorada: [['chestnut', 'bolete', 'rosehip', 'hojad', 'hojad'], 22, ['c', 'coal'], 6], ambar: [['datil', 'chumbo', 'chumbo'], 16, ['g', 'gem', 'i'], 12], ceniza: [['azufre'], 12, ['o', 'o', 'coal', 'g', 'm'], 18], reino: [['violet', 'mint', 'rosehip', 'garlic'], 14, 0, 0], espejo: [['loto', 'loto', 'mint', 'violet'], 16, 0, 0], pantano: [['setal', 'setal', 'glowcap', 'loto', 'amanita'], 20, ['coal', 'c'], 5] };
const spawnMu = dailySpawn; dailySpawn = function (big) {
  spawnMu(big); const v = G.maps.valle; if (v.w < MUW) return; const n = {}; for (const o of v.objs.filter(o => (o.x >= 256 || o.y >= 160) && ['forage', 'ore', 'hueso'].includes(o.t))) { if (o.t === 'forage' && R() < .3) { v.del(o); continue; } const k = o.t + regK(o.x, o.y); n[k] = (n[k] || 0) + 1; }
  for (const z in BROTA) { const [fo, nf, or, no] = BROTA[z], L = REGS.filter(q => q[0] === z), mete = (t, max, f) => { for (let c = n[t + z] || 0, k = 0; c < max && k < 500; k++) { const q = pick(L), x = ri(q[3] + 3, q[5] - 4), y = ri(q[4] + 5, q[6] - 5); if ([0, 1, 4, 26].includes(v.gt(x, y)) && v.free(x, y) && (v.gt(x, y) !== 1 || z === 'ceniza')) { v.add({ t, x, y, ...f() }); c++; } } }; mete('forage', nf, () => ({ id: pick(fo) })); if (or) mete('ore', no, () => ({ m: pick(or), hp: 5 })); if (z === 'ambar') mete('hueso', 4, () => ({})); }
};

/* ---- carta del mundo entero ---- */
const VMW = MUW / 4, VMH = MUH / 4; let visMu = { s: null, a: null };
const verMu = () => { const p = P(); if (typeof p.visM !== 'string' || p.visM.length !== VMW * VMH) p.visM = '0'.repeat(VMW * VMH); if (visMu.s !== p.visM) visMu = { s: p.visM, a: Uint8Array.from(p.visM, c => +c) }; return visMu.a; };
const vistoMu = (x, y) => { x |= 0; y |= 0; return !!verMu()[clamp(y >> 2, 0, VMH - 1) * VMW + clamp(x >> 2, 0, VMW - 1)] || x < 256 && y < 160 && visto(x, y); };
const exploraMu = explora; explora = function () { exploraMu(); const p = P(), a = verMu(), x = p.x / 64, y = p.y / 64; let n = 0; for (let j = Math.max(0, y - 3 | 0); j <= Math.min(VMH - 1, y + 3); j++) for (let i = Math.max(0, x - 5 | 0); i <= Math.min(VMW - 1, x + 5); i++) if (!a[j * VMW + i] && Math.pow((i + .5 - x) / 4.4, 2) + Math.pow((j + .5 - y) / 3, 2) < 1) { a[j * VMW + i] = 1; n = 1; } if (n) { p.visM = a.join(''); visMu.s = p.visM; } };
function pintaMundo(v, W, H) {
  const q = new Pix(W, H), kx = MUW / W, ky = MUH / H, cs = { 1: '#d8a666', 2: '#b98a58', 3: '#5cabc4', 4: '#f2dca8', 5: '#e2ccaa', 12: '#f08040', 14: '#a86e42', 15: '#f0e0c2', 17: '#a8dede', 19: '#e4d6cc', 20: '#c4ecf4', 26: '#f4f8fc' }, pz = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(z => mix(zPal(z).g, '#e8cf94', z === 2 ? .1 : z === 5 ? .16 : .34));
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = Math.min(MUW - 1, (i + (noise(i / 5, j / 5, 201) - .5) * 1.6) * kx | 0), y = Math.min(MUH - 1, Math.max(0, (j + (noise(i / 5, j / 5, 202) - .5) * 1.6) * ky | 0)), a = Math.max(0, x), n = v.i(a, y), g = v.g[n], z = v.zone[n]; let c = v.hi[n] ? sh(pz[z], -.14) : g === 6 ? sh(pz[z], -.3) : cs[g] ? C(cs[g]) : pz[z]; if (g !== 3 && !v.hi[n] && (v.gt(a, y + 2) === 3 || v.gt(a - 2, y) === 3 || v.gt(a + 2, y) === 3 || v.gt(a, y - 2) === 3) && g !== 14) c = C('#8a6248'); if (noise(i / 2.6, j / 2.6, 210) > .74) c = sh(c, -.05); q.d[j * W + i] = c; }
  const T1 = new Set(), L = []; for (const o of v.objs) { const i = o.x / kx | 0, j = o.y / ky | 0; if (['tree', 'cactus', 'palm', 'arbmu', 'gseta'].includes(o.t)) { const k = (i / 6 | 0) + (j / 5 | 0) * 999; if (T1.has(k)) continue; T1.add(k); L.push([j, i, o]); } else if (o.t === 'bld' && ['faro', 'barn', 'house', 'mayt', 'cmus', 'shop', 'inn'].includes(o.b) || o.t === 'castf' || o.t === 'castr') L.push([j + 3, i, o]); }
  L.sort((a, b) => a[0] - b[0]); for (const [j, i, o] of L) { const z = v.zone[v.i(o.x, o.y)]; if (i < 5 || i > W - 6 || j < 9 || j > H - 4) continue; if (o.t === 'castf' || o.t === 'castr') { const c = o.t === 'castf' ? '#d8cfe0' : '#7d7690', d = o.t === 'castf' ? '#5a5ab0' : '#4a3f66'; q.rect(i - 5, j - 6, 11, 6, '#3a2c3c'); q.rect(i - 4, j - 5, 9, 5, c); for (const k of [-6, 4]) { q.rect(i + k, j - 9, 4, 9, '#3a2c3c'); q.rect(i + k + 1, j - 8, 2, 8, c); q.rect(i + k, j - 11, 4, 3, d); } q.rect(i, j - 3, 2, 3, '#3a2c3c'); } else if (o.t === 'bld') o.b === 'faro' ? MICO.faro(q, i, j) : MICO.casa(q, i, j, '#c8604a', 8); else if (o.t === 'cactus') { if (hash(i, j, 3) > .5) { q.rect(i, j - 5, 2, 5, '#4a9a5c'); q.rect(i - 2, j - 4, 5, 1, '#4a9a5c'); } } else if (o.t === 'palm') MICO.palma(q, i, j); else if (o.t === 'arbmu') q.rect(i, j - 4, 1, 4, '#5a4a48'); else if (hash(i, j, 5) > .35) MICO[o.k === 'pine' || z === 2 ? 'pino' : 'copa'](q, i, j, z === 2 ? '#a8c4d4' : LEAF[o.k || 'oak'][z === 4 ? 2 : z === 7 ? 0 : G.sea]); }
  return q.cv();
}
function nieblaMundo(W, H) { const q = new Pix(W, H), F1 = new Uint8Array(W * H), kx = MUW / W, ky = MUH / H; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (!vistoMu((i + (noise(i / 5, j / 5, 217) - .5) * 9) * kx, (j + (noise(i / 5, j / 5, 218) - .5) * 9) * ky)) F1[j * W + i] = 1; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const n = j * W + i; if (F1[n]) q.d[n] = i && !F1[n - 1] || i < W - 1 && !F1[n + 1] || j && !F1[n - W] || j < H - 1 && !F1[n + W] ? C('#8a6444') : noise(i / 34, j / 17, 205) * 4 % 1 < .07 ? C('#dcc690') : C(PERG); } return q.cv(); }
const LUGM = [['Granja', 30, 25], ['Mitria', 100, 40], ['Áurea', 178, 90], ['Cumbre', 190, 16], ['Hueco', 30, 125], ['Blancas', 420, 40], ['Dorada', 320, 130], ['Sombría', 446, 165], ['Ceniza', 450, 275], ['Castillo', 314, 262], ['Espejo', 178, 290], ['Pantano', 60, 235]];
const mapaMu = M.map; M.map = function (x, y, w, h, u) {
  const p = P(), en = G.map === G.maps.valle, lejos = en && (p.x >> 4 >= 256 || p.y >> 4 >= 160); if (u.mu === undefined) u.mu = lejos ? 1 : 0; const mw = Math.round(AW * mapaK()), mh = Math.round(AH * mapaK()), mx = Math.round(x + (w - mw) / 2), my = y + 3;
  if (!u.mu) { mapaMu(x, y, w, h, u); if (btn(mx, my + mh + 8, 46, 14, 'Mundo', { c: '#b8e8f4' })) { u.mu = 1; sfx('click'); } return; }
  if (en) explora(); const v = G.maps.valle, at = (i, j) => [Math.round(mx + i * mw / MUW), Math.round(my + j * mh / MUH)]; X.drawImage(marcoMapa(mw, mh), mx - 5, my - 5); X.drawImage(lamina('m', 'mundo', [mw, G.day, G.sea, G.seed].join(), () => pintaMundo(v, mw, mh)), mx, my); X.drawImage(lamina('n', 'mundo', mw + p.visM + (p.vis || '').length, () => nieblaMundo(mw, mh)), mx, my);
  for (const [s, i, j] of LUGM) if (vistoMu(i, j)) cinta(s, ...at(i, j), mx, mx + mw); for (const [gk, n, i, j] of GUIAS) if (p.guia && p.guia[gk]) { const [a, b] = at(i, j); F(a - 2, b - 3, 5, 6, '#4a3060'); F(a - 1, b - 2, 3, 4, '#ffe07a'); if (inR(a - 3, b - 4, 7, 8)) tip = ['Farol guía', '', n, '', '']; }
  if (inR(mx, my, mw, mh) && !tip) { const i = (mouse.x - mx) * MUW / mw, j = (mouse.y - my) * MUH / mh, r = regAt(i | 0, j | 0); tip = vistoMu(i, j) ? r && [r[1], '', r[2], '', ''] : ['Sin explorar', '', 'El pergamino se dibuja solo cuando pasas por allí.', '', '']; }
  if (en) { const [i, j] = at(p.x / 16, p.y / 16), bb = (G.t * 3 | 0) % 2; rr(i - 9, j - 22 - bb, 19, 18, '#fff4dc', '#c8283c'); X.drawImage(charSprite(p.look, 0, 0), 5, 3, 16, 15, i - 7, j - 20 - bb, 16, 15); F(i - 1, j - 3 - bb, 3, 2, '#c8283c'); }
  if (btn(mx, my + mh + 8, 46, 14, 'Valle', { c: '#ffd890' })) { u.mu = 0; sfx('click'); } let nv = 0; for (const c of verMu()) nv += c; T(`Mundo explorado: ${Math.round(nv / (VMW * VMH) * 100)} %`, x + w / 2, my + mh + 12, UI.soft, { al: 'c' });
};
