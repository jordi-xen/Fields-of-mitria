'use strict';
/* ===== El gran mapa: sierra, ciudad, puerto, islas, bosque, cuevas y secretos ===== */
const AW = 256, AH = 160, OLDW = 128, OLDH = 96;

/* ---- regiones: clave, nombre, subtítulo, x0, y0, x1, y1 ---- */
const REGS = [
  ['oculto', 'Valle Escondido', 'Aquí no llegan ni los mapas', 238, 6, 252, 47],
  ['nieve', 'Cumbre Cornuda', 'Abrígate bien', 154, 0, 233, 21], ['sierra', 'Sierra Cornuda', 'Terrazas, cascadas y huesos viejos', 150, 21, 238, 61],
  ['ciudad', 'Puerto Áurea', 'La ciudad junto al mar', 140, 62, 214, 118], ['prado', 'Prado del Paso', 'El camino hacia la ciudad', 128, 0, 150, 90], ['este', 'Campos del Este', 'Donde nunca pasa nada', 215, 61, 256, 118],
  ['bosque', 'Bosque Hueco', 'Los árboles escuchan', 0, 96, 60, 160], ['bostezo', 'Isla del Bostezo', 'Arena, palmeras y siesta', 78, 112, 116, 142], ['calavera', 'Isla Calavera', 'Morgana Tres Dientes estuvo aquí', 160, 126, 194, 154], ['pato', 'Islote sin nombre', 'Cuac', 222, 126, 244, 146]];
const regAt = (x, y) => REGS.find(r => x >= r[3] && y >= r[4] && x < r[5] && y < r[6]);
const inCity = (x, y) => x >= 142 && x < 215 && y >= 62 && y < 118;
const saltAt = (x, y) => !(x >= 262 || y >= 200) && x > 58 && y > 84 && !(x >= 128 && y < 106 && x < 215);
function poolAt(m, x, y) { if (m.grot) return FISHES.grot; if (m.id !== 'valle') return null; if (x < 60 && y >= OLDH) return FISHES.swamp; if (x >= OLDW && saltAt(x, y) && x > 138) return FISHES.port; if (x >= OLDW && y < 106) return FISHES.mount; return saltAt(x, y) ? FISHES.sea : null; }
function bugsAt(p) { const r = regAt(p.x >> 4, p.y >> 4), k = r && r[0]; if (k === 'oculto') return R() < .12 ? ['b_gold'] : null; if (k === 'nieve') return ['b_alpine', 'b_snow']; if (k === 'sierra') return R() < .5 ? ['b_alpine'] : null; if (k === 'ciudad') return G.night > .4 ? ['b_city'] : null; if (k === 'bosque') return R() < .6 ? ['b_swamp'] : null; return null; }

/* ---- colores por zona: 0 valle, 1 sierra, 2 nieve, 3 bosque hueco ---- */
const zPal = z => memo2('zp' + z + G.sea, () => { const o = {}, b = PALS[z === 2 ? 3 : G.sea]; for (const k in b) o[k] = z === 1 ? mix(b[k], G.sea === 3 ? '#ffffff' : '#b8c48a', .34) : z === 3 ? mix(b[k], '#3f7a80', .36) : z === 4 ? mix(PALS[2][k], '#f4b04a', .34) : z === 5 ? mix(b[k], '#5a4a54', .88) : z === 6 ? mix(PALS[1][k], '#3c5a3a', .46) : z === 7 ? C(PALS[0][k]) : z === 8 ? mix(PALS[1][k], '#4c4868', .66) : C(b[k]); return o; });
const _m2 = {}, memo2 = (k, f) => _m2[k] || (_m2[k] = f());
const ZCK = [null, ['#b4b0bc', '#9c98a8', '#807c90', '#686478'].map(C), ['#c4d0e4', '#a4b4d0', '#8494b8', '#68789c'].map(C), ['#a89078', '#8c7664', '#705c50', '#5a483f'].map(C), ['#d09a68', '#b47c50', '#94603e', '#764a34'].map(C), ['#6a5a64', '#54464f', '#40343e', '#2e252e'].map(C), ['#8a8a68', '#6e7054', '#565a44', '#424636'].map(C), ['#d8a8a8', '#bc8890', '#9a6c7a', '#7a5466'].map(C), ['#8c86a0', '#726c88', '#59536e', '#433e56'].map(C)];
const ZCL = [null, ['#b0acb8', '#a09cac', '#8a8698', '#74708a', '#96929e', '#a8a4b2', '#848094', '#6c687c'].map(C), null, null];

/* ---- ampliación del terreno ---- */
const genOld = genValle;
genValle = function (seed) {
  const b = genOld(seed), m = new GMap('valle', AW, AH); m.zone = new Uint8Array(AW * AH);
  for (let y = 0; y < OLDH; y++) for (let x = 0; x < OLDW; x++) { m.g[m.i(x, y)] = b.g[b.i(x, y)]; m.hi[m.i(x, y)] = b.hi[b.i(x, y)]; }
  b.objs.forEach(o => m.add(o)); m.warps = b.warps; extendMap(m, RNG(seed ^ 0x51ed)); joinRoads(m); openWays(m); return m;
};
// los arboles se siembran al azar: si alguno cierra el paso a una puerta o a un secreto, se quita
const WAYS = new Set(['carte', 'xchest', 'gnomo', 'yeti', 'pato', 'barca', 'tapa', 'monol', 'fuenteg', 'puesto', 'hueso', 'skullr', 'tronco', 'board', 'falso']);
function openWays(m) {
  const n = m.w * m.h, D = new Int32Array(n).fill(1e9), from = new Int32Array(n).fill(-1), door = new Set(m.warps.map(q => m.i(q.x, q.y))), cut = o => o && o.t === 'tree' && !o.fix && !o.pl;
  const cost = k => { if (door.has(k)) return 0; const o = m.occ.get(k); if (SOLIDG.has(m.g[k]) || m.hi[k]) return -1; return !o || WALKO.has(o.t) || o.t === 'rock' || (o.t === 'tree' && o.age < 2) ? 0 : cut(o) ? 1 : -1; };
  let cur = [[29, 15], [96, 116], [177, 129], [233, 129], [245, 8]].map(q => m.i(...q)), next = []; cur.forEach(k => { D[k] = 0; });
  for (let d = 0; cur.length; d++, cur = next, next = []) while (cur.length) { const k = cur.pop(); if (D[k] !== d) continue; const x = k % m.w, y = k / m.w | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { if (!m.in(x + a, y + b)) continue; const j = m.i(x + a, y + b), c = cost(j); if (c < 0 || D[j] <= d + c) continue; D[j] = d + c; from[j] = k; (c ? next : cur).push(j); } }
  const open = cells => { let k = -1; for (const [x, y] of cells) if (m.in(x, y)) { const j = m.i(x, y); if (D[j] < 1e9 && (k < 0 || D[j] < D[k])) k = j; } for (; k >= 0; k = from[k]) { const o = m.occ.get(k); if (cut(o)) m.del(o); } };
  for (const q of m.warps) { const o = m.at(q.x, q.y + 1); if (o && o.t === 'bush' && !o.fix && !o.pl) m.del(o); open([[q.x, q.y + 1]]); }
  for (const o of m.objs.filter(q => WAYS.has(q.t))) { const [w, h] = footOf(o), c = []; for (let i = 0; i < w; i++) c.push([o.x + i, o.y - 1], [o.x + i, o.y + h]); for (let j = 0; j < h; j++) c.push([o.x - 1, o.y + j], [o.x + w, o.y + j]); open(c); }
}
function clearNat(m, x, y) { const o = m.at(x, y); if (o && !o.pl && ['tree', 'rock', 'bush', 'weed', 'branch', 'fern', 'flowers', 'stump', 'pebble', 'forage'].includes(o.t)) m.del(o); }
function joinRoads(m) { // une el valle antiguo con lo nuevo; también se aplica a partidas guardadas
  const road = (x0, y0, x1, y1, w) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) for (let b = -1; b <= w; b++) for (let a = -1; a <= w; a++) { const x = Math.round(lerp(x0, x1, i / n)) + a - (w >> 1), y = Math.round(lerp(y0, y1, i / n)) + b - (w >> 1); if (x < OLDW + 4 && y < OLDH + 4) clearNat(m, x, y); } m.path(x0, y0, x1, y1, w); };
  road(112, 31, 132, 31, 3); road(16, 60, 16, 68, 2); road(9, 68, 16, 68, 2); road(9, 68, 9, 98, 2);
  for (let y = 84; y < 96; y++) for (let x = 118; x < 128; x++) if (m.gt(x, y) === GR.SAND) clearNat(m, x, y);
  const put = (t, x, y, o) => { if (!m.at(x, y)) m.add({ t, x, y, fix: 1, nw: 1, ...o }); };
  if (!m.objs.some(o => o.t === 'barca' && o.x < OLDW)) put('barca', 89, 89, {}); put('carte', 120, 29, { s: 'Puerto Áurea → · Sierra Cornuda ↗ · Mitria ←' }); clearNat(m, 11, 66); put('carte', 11, 66, { s: 'Bosque Hueco ↓ (no te fíes de los arbustos)' }); put('carte', 85, 84, { s: 'Barca de Roque: isla, ciudad y vuelta' });
}
function extendMap(m, r) {
  const g = (x, y, v) => { if (m.in(x, y)) m.g[m.i(x, y)] = v; }, A = (t, x, y, o = {}) => m.add({ t, x, y, ...o }), cl = x => 5 + [2, 1, 0, 0, 1, 0, 1, 2, 1, 0, 0, 1, 1, 0, 1, 2][(x >> 3) % 16];
  const F1 = (t, x, y, o = {}) => { const n = { t, x, y, fix: 1, ...o }, [w, h] = footOf(n); if (o.over || m.free(x, y, w, h)) return m.add(n); }, box = (x0, y0, x1, y1, f) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (m.in(x, y)) f(x, y, m.i(x, y)); };
  const hi = (x0, y0, x1, y1) => { box(x0, y0, x1, y1, (x, y, i) => { m.hi[i] = 1; m.g[i] = 0; }); box(x0, y1 + 1, x1, y1 + 2, (x, y, i) => { m.g[i] = GR.CLIFF; m.hi[i] = 0; }); };
  // zonas de color
  box(150, 0, 255, 60, (x, y, i) => { m.zone[i] = x > 237 && y > 7 ? 0 : y < 21 ? 2 : 1; }); box(0, 97, 59, 159, (x, y, i) => { m.zone[i] = 3; });
  // mar, playas e islas
  const coast = x => x < 142 ? lerp(88, 107, clamp((x - 126) / 16, 0, 1)) + noise(x / 5, 3, 4) * 2 : x < 215 ? 106 : 106 - (x - 214) * .2 + noise(x / 6, 5, 4) * 4;
  box(0, 84, 255, 159, (x, y, i) => { if (x < OLDW && y < OLDH) return; if (x >= OLDW) { const c = coast(x); if (y >= c) m.g[i] = GR.WATER; else if (y >= c - 6 && (x < 142 || x > 214)) m.g[i] = GR.SAND; } else { const e = 58 + noise(3, y / 7, 6) * 5 - 2; if (x > e) m.g[i] = GR.WATER; else if (x > e - 5) m.g[i] = GR.SAND; } });
  for (const [cx, cy, rx, ry] of [[96, 128, 15, 10], [176, 140, 14, 9], [232, 136, 8, 6]]) box(cx - rx - 2, cy - ry - 2, cx + rx + 2, cy + ry + 2, (x, y, i) => { const d = Math.pow((x - cx) / rx, 2) + Math.pow((y - cy) / ry, 2) + noise(x / 4, y / 4, 12) * .35 - .17; if (d < 1) m.g[i] = d < .5 ? 0 : GR.SAND; });
  // sierra: paredes, terrazas y escaleras
  for (let x = OLDW; x < AW; x++) { const c = cl(x); for (let y = 0; y < c; y++) m.hi[m.i(x, y)] = 1; g(x, c, GR.CLIFF); g(x, c + 1, GR.CLIFF); }
  hi(128, 46, 138, 49); hi(150, 0, 153, 49);
  const W6 = [0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1], band = (y0, x0, x1, st, keep) => { for (let x = x0; x <= x1; x++) { const c = y0 + (keep.some(k => Math.abs(x - k) < 5) ? 0 : W6[(x >> 2) % 16]); g(x, c, GR.CLIFF); g(x, c + 1, GR.CLIFF); } for (let x = st; x < st + 3; x++) { g(x, y0, GR.STAIR); g(x, y0 + 1, GR.STAIR); } };
  band(48, 154, 232, 168, [154, 169, 187, 201, 232]); band(34, 154, 232, 222, [154, 201, 223, 229, 232]); band(20, 154, 232, 176, [154, 177, 201, 232]);
  hi(233, 0, 237, 47); hi(238, 45, 251, 47); hi(252, 0, 255, 47);
  // el río nace en la cumbre y cruza la ciudad como canal
  g(202, 36, 0); for (let y = 0; y < 107; y++) for (let x = 200; x < 203; x++) { const i = m.i(x, y); if (y === 36 && x === 202) continue; m.g[i] = m.g[i] === GR.CLIFF ? GR.FALL : GR.WATER; }
  box(195, 10, 207, 13, (x, y, i) => { if (Math.pow((x - 201) / 6, 2) + Math.pow((y - 11.5) / 2.4, 2) < 1) m.g[i] = GR.WATER; });
  // ciudad
  box(142, 64, 214, 105, (x, y, i) => { if (m.g[i] !== GR.WATER) m.g[i] = y > 96 ? GR.SLAB : GR.COB; }); box(159, 74, 177, 90, (x, y, i) => { m.g[i] = GR.SLAB; });
  for (const [x, y, w, h] of [[159, 77, 4, 6], [174, 77, 4, 6], [143, 65, 56, 2], [204, 65, 10, 2], [211, 73, 3, 6], [204, 77, 6, 2]]) m.area(x, y, w, h, GR.GRASS);
  // caminos y puentes
  m.path(128, 31, 146, 31, 3); m.path(146, 31, 146, 65, 3); m.path(146, 55, 169, 55, 2); m.path(169, 55, 169, 50, 3); m.path(169, 47, 169, 41, 3); m.path(169, 41, 223, 41, 2); m.path(223, 41, 223, 36, 3); m.path(223, 33, 223, 27, 3); m.path(223, 27, 177, 27, 2); m.path(177, 27, 177, 22, 3); m.path(177, 19, 177, 15, 3); m.path(177, 16, 215, 16, 2); m.path(214, 16, 214, 8, 2); m.path(187, 51, 187, 55, 2); m.path(169, 55, 187, 55, 2); m.path(187, 55, 199, 55, 2); m.path(203, 55, 226, 55, 2); m.path(226, 55, 226, 78, 2); m.path(215, 78, 240, 78, 2);
  for (const [y, n] of [[15, 2], [26, 2], [40, 2], [54, 2], [74, 3], [86, 3], [99, 4]]) box(200, y, 202, y + n - 1, (x, yy, i) => { m.g[i] = GR.BRIDGE; });
  // bosque hueco
  const TR = [[9, 98, 9, 112], [9, 112, 42, 112], [14, 112, 14, 124], [14, 124, 30, 124], [30, 124, 30, 149], [24, 149, 30, 149], [42, 112, 42, 120], [42, 120, 45, 120], [45, 120, 45, 138], [30, 134, 45, 134]];
  for (const [x0, y0, x1, y1] of TR) m.path(x0, y0, x1, y1, 2); for (const [cx, cy, rx, ry] of [[36, 128, 5, 3], [8, 138, 5, 4], [20, 104, 3, 2]]) box(cx - 7, cy - 6, cx + 7, cy + 6, (x, y, i) => { if (m.g[i] === 0 && Math.pow((x - cx) / rx, 2) + Math.pow((y - cy) / ry, 2) + noise(x / 3, y / 3, 4) * .3 < 1.05) m.g[i] = GR.WATER; });
  // muelles
  for (const x of [152, 170, 186]) m.area(x, 106, 2, 11, GR.BRIDGE); m.area(95, 113, 2, 8, GR.BRIDGE); m.area(176, 127, 2, 7, GR.BRIDGE); m.area(232, 127, 2, 5, GR.BRIDGE);
  for (const [x, y] of [[152, 116], [171, 116], [186, 116], [152, 109], [186, 109]]) F1('clamp', x, y);
  // edificios
  const bld = (b, x, y, to, tx, ty) => { A('bld', x, y, { b, fix: 1 }); const d = x + BLD[b].door[0]; if (to) for (let i = 0; i < (b === 'cmus' ? 2 : 1); i++) m.warps.push({ x: d + i, y: y + 3, to, tx, ty }); };
  bld('cpa', 143, 68); bld('cayt', 150, 68); bld('cmus', 161, 68, 'gmuseum', 10, 11); bld('cbib', 177, 68, 'cbib', 7, 11); bld('cpb', 187, 68); bld('cpd', 194, 68); bld('cpc', 205, 68);
  bld('ccafe', 143, 80, 'ccafe', 7, 10); bld('cpc', 151, 80); bld('cbaz', 181, 80, 'cbaz', 7, 10); bld('cpa', 189, 80); bld('cteat', 204, 81);
  bld('cpb', 143, 92); bld('cpd', 152, 92); bld('cpc', 159, 92); bld('clon', 168, 92, 'clon', 6, 9); bld('calm', 180, 92); bld('cpa', 189, 92); bld('calm', 205, 92);
  const npcs = new Set(Object.values(NPCS).flatMap(n => n.h.filter(q => q[1] === 'valle').map(q => q[2] + ',' + q[3])));
  const F = (t, x, y, o) => { const [w, h] = footOf({ t, ...o }); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (npcs.has((x + i) + ',' + (y + j))) return; return F1(t, x, y, o); };
  // plaza, mercado y calles
  F('fuenteg', 166, 80); for (const [x, y] of [[160, 78], [161, 81], [175, 78], [176, 81]]) F('tree', x, y, { k: 'sakura', age: 3, hp: 1e9 }); for (const [x, y, v] of [[164, 76, 0], [171, 76, 1], [164, 84, 2], [171, 84, 3], [159, 83, 1], [175, 83, 0]]) F('jard', x, y, { v });
  for (const [x, y] of [[164, 79], [171, 79], [164, 82], [171, 82]]) F('seat', x, y);
  F('puesto', 159, 88, { c: '#e0566a' }); F('puesto', 163, 88, { c: '#4a90c0', g: ['#c8d8e8', '#8ab4dc', '#f09ab0'] }); F('puesto', 170, 88, { c: '#5aa86a', g: ['#ffb0cc', '#ffffff', '#c890f4'] }); F('puesto', 174, 88, { c: '#e0a02e', g: ['#e0a85a', '#f0d08a', '#c87a4a'] });
  for (const x of [146, 156, 163, 172, 178, 186, 196, 206, 212]) for (const y of [73, 98]) if (y === 73 || x !== 163) F('clamp', x, y); for (const x of [150, 158, 178, 188, 197, 204]) F('clamp', x, 85); for (const [x, y] of [[143, 86], [148, 86], [148, 88]]) F('parasol', x, y, { c: x === 143 ? '#4a90c0' : '#e8604a' });
  for (const [x, y] of [[149, 73], [160, 73], [185, 73], [204, 73]]) F('hidra', x, y); F('buzonc', 176, 73); F('buzonc', 158, 97); F('tapa', 194, 88); F('board', 153, 73, { mail: 1 }); for (const [x, y, v] of [[155, 73, 2], [190, 73, 1], [197, 73, 3], [183, 85, 2], [193, 85, 0], [206, 86, 1], [210, 86, 2]]) F('jard', x, y, { v });
  for (let x = 143; x < 199; x++) if (x < 144 || x > 148) F('seto', x, 64); for (let x = 204; x < 214; x++) F('seto', x, 64); for (const y of [66, 72, 77, 80, 84, 90, 95]) for (const x of [199, 203]) F('bolardo', x, y); for (const [x, y] of [[212, 75], [212, 78], [206, 77]]) F('tree', x, y, { k: 'oak', age: 3, hp: 1e9 });
  // puerto
  for (let x = 144; x < 214; x += 4) if (![152, 168, 172, 184, 200].includes(x)) F('bolardo', x, 105); F('grua', 189, 99); F('grua', 157, 99); for (const [x, y, v] of [[180, 99, 0], [183, 102, 1], [194, 102, 0], [206, 98, 1], [209, 101, 0], [145, 99, 1], [148, 102, 0]]) F('cajas', x, y, { v }); for (const [x, y] of [[161, 102], [165, 99], [176, 101], [208, 104]]) F('redes', x, y);
  for (const [x, y] of [[151, 98], [175, 98], [186, 99], [187, 98], [196, 99], [212, 99]]) F('barrel', x, y); for (const [x, y] of [[150, 101], [163, 104], [178, 103], [198, 97], [207, 102], [153, 112], [171, 114], [187, 109], [104, 122]]) F('gaviota', x, y);
  const W = (t, x, y, o = {}) => A(t, x, y, { fix: 1, ...o }); W('velero', 146, 108); W('velero', 174, 112, { c: '#4a6ab0', e: '#e8485a' }); W('velero', 190, 110, { c: '#5a9a6a' }); W('bote', 148, 114); W('bote', 155, 109, { c: '#e0a02e' }); W('bote', 182, 109, { c: '#d8604a' }); W('bote', 205, 109); W('barca', 167, 112); W('barca', 97, 115); W('barca', 178, 129); W('barca', 234, 129);
  // cuevas y pasos
  const mouth = (x, y, to, tx, ty) => { W('cavemouth', x, y, { over: 1 }); m.warps.push({ x, y: y + 1, to, tx, ty }, { x: x + 1, y: y + 1, to, tx, ty }); }, hole = (x, y, to, tx, ty) => { W('hueco', x, y, { over: 1 }); m.warps.push({ x, y, to, tx, ty }); };
  const ent = id => { const e = GROTS[id].ex[0]; return [id, e[0], e[1] - 1]; };
  mouth(186, 48, ...ent('g_mina')); mouth(214, cl(214), ...ent('g_hielo')); m.warps.push({ x: 202, y: 35, to: 'g_fall', tx: GROTS.g_fall.ex[0][0], ty: GROTS.g_fall.ex[0][1] - 1 });
  hole(229, 35, ...ent('g_tunel')); { const e = GROTS.g_tunel.ex[1]; hole(245, cl(245) + 1, 'g_tunel', e[0], e[1] - 1); } A('rock', 229, 37, { v: 1, hp: 3 }); A('rock', 228, 36, { v: 2, hp: 3 }); A('rock', 230, 36, { v: 0, hp: 3 });
  W('tronco', 22, 145); m.warps.push({ x: 24, y: 146, to: 'g_raton', tx: 4, ty: 7 }); W('skullr', 180, 137); m.warps.push({ x: 182, y: 138, to: 'g_pirata', tx: GROTS.g_pirata.ex[0][0], ty: GROTS.g_pirata.ex[0][1] - 1 });
  box(24, 147, 25, 150, (x, y, i) => { m.g[i] = GR.DIRT; });
  // detalles con historia
  for (const [x, y, s] of [[144, 34, 'Puerto Áurea ↓ · Sierra Cornuda ↘ · Mitria ←'], [172, 57, 'Sierra Cornuda. Tres terrazas, tres escaleras.'], [190, 51, 'MINA CERRADA. Firmado: las vagonetas.'], [240, 81, 'Aquí no hay nada.'], [100, 121, 'Isla del Bostezo. Prohibido tener prisa.'], [28, 109, 'Si un arbusto no pincha, desconfía.'], [180, 132, 'NO CAVAR. En serio. — M. T. D.']]) F('carte', x, y, { s });
  F('yeti', 208, 13); F('mnieve', 183, 13); F('mnieve', 219, 14); F('tent', 172, 44); F('campfire', 176, 45); F('logs', 170, 44); F('pato', 230, 134); W('gnomo', 233, 138, { n: 11 });
  for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; F('monol', Math.round(45 + Math.cos(a) * 4), Math.round(142 + Math.sin(a) * 3.4), {}); } for (const [x, y, v] of [[39, 137, 0], [51, 138, 1], [38, 145, 2], [52, 146, 3], [45, 149, 0]]) F('ruina', x, y, { v });
  for (const [x, y, c] of [[13, 108, '#d85a7a'], [31, 116, '#5a90d8'], [18, 129, '#e0a03a'], [36, 135, '#8a5ad0'], [28, 144, '#d85a7a'], [48, 126, '#5ab890'], [6, 120, '#e0a03a']]) F('gseta', x, y, { c });
  // claro secreto rodeado de arbustos; uno es falso
  box(43, 99, 57, 112, (x, y, i) => { const d = Math.hypot(x - 49, y - 105); if (d < 5.2) { m.g[i] = 0; if (d > 3.4 && d < 4.7) A(x === 45 && y === 105 ? 'falso' : 'bush', x, y, { fix: 1, b: 0 }); } }); W('xchest', 49, 103, { k: 'claro' }); W('gnomo', 51, 106, { n: 3 });
  // valle escondido
  box(240, 24, 249, 32, (x, y, i) => { if (Math.pow((x - 245) / 4, 2) + Math.pow((y - 28) / 3, 2) < 1) m.g[i] = GR.WATER; }); W('xchest', 245, 41, { k: 'valle' }); W('gnomo', 240, 40, { n: 7 }); W('guardian', 243, 17, {}); F('seat', 244, 34);
  // gnomos viajeros
  [[134, 60], [212, 104], [231, 23], null, [156, 24], [3, 150], [87, 133], null, [229, 93], [198, 66], [161, 60]].forEach((q, n) => { if (q) { let [x, y] = q; for (let k = 0; k < 40 && !m.free(x, y); k++) { x = q[0] + (k % 5) - 2; y = q[1] + (k / 5 | 0) - 3; } if (m.free(x, y)) A('gnomo', x, y, { n, fix: 1 }); } });
  // vegetación
  const near = (x, y, d) => { for (let j = -d; j <= d; j++) for (let i = -d; i <= d; i++) { const o = m.at(x + i, y + j); if (o && (o.t === 'tree' || o.t === 'bld' || o.t === 'palm')) return 1; } return 0; }, road = (x, y) => { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if ([1, 5, 14, 15, 19].includes(m.gt(x + i, y + j))) return 1; return 0; };
  const muelle = (x, y) => { for (let j = -5; j < 3; j++) for (let i = -3; i < 4; i++) if (m.gt(x + i, y + j) === GR.BRIDGE) return 1; return 0; };
  const doors = (x, y) => m.warps.some(w => Math.abs(w.x - x) < 3 && y - w.y >= 0 && y - w.y < 4);
  box(0, 0, 255, 159, (x, y) => {
    if (x < OLDW && y < OLDH || npcs.has(x + ',' + y) || !m.free(x, y) || road(x, y) || doors(x, y) || inCity(x, y) || Math.hypot(x - 49, y - 105) < 5) return; const z = regAt(x, y), k = z ? z[0] : '', t = m.gt(x, y), h = r(), q = r(), n = noise(x / 7, y / 7, 31);
    if (t === GR.SAND) { if (h < .035 && !near(x, y, 2) && y < 150 && !muelle(x, y)) A('palm', x, y, { fix: 1 }); else if (h > .99) A('rock', x, y, { v: q * 4 | 0, hp: 3 }); return; } if (t !== 0) return;
    const tree = (p, d, L) => { if (h < p && !near(x, y, d)) { A('tree', x, y, { k: pick(L, r), age: 3, hp: 10 }); return 1; } };
    if (k === 'bosque') { if (Math.hypot(x - 45, y - 142) < 6) { if (q < .1) A('flowers', x, y, { v: 2 }); return; } if (tree(x < 3 || y > 156 ? .9 : .62, 1, ['oak', 'pine', 'teal', 'teal'])) return; if (q < .16) A('fern', x, y); else if (q < .2) A('glow', x, y); else if (q < .26) A('weed', x, y); return; }
    if (k === 'oculto') { if (y > 42 || tree(.14, 2, ['sakura', 'sakura', 'cherrytree'])) return; if (q < .4) A('flowers', x, y, { v: q * 90 | 0 }); return; }
    if (k === 'nieve') { if (tree(.09, 2, ['pine', 'teal'])) return; if (q < .03) A('rock', x, y, { v: q * 130 | 0, hp: 3 }); else if (q < .038) A('crystal', x, y, { v: q * 500 | 0, hp: 3 }); return; }
    if (k === 'sierra') { if (tree(.1, 2, ['pine', 'pine', 'teal', 'oak'])) return; if (q < .06) A('rock', x, y, { v: q * 66 | 0, hp: 3 }); else if (q < .1 && n > .5) A('flowers', x, y, { v: q * 90 | 0 }); else if (q < .14) A('weed', x, y); return; }
    if (k === 'bostezo' || k === 'calavera' || k === 'pato') { if (h < .12 && !near(x, y, 2) && !muelle(x, y)) A('palm', x, y, { fix: 1 }); else if (q < .12) A('fern', x, y); else if (q < .2) A('flowers', x, y, { v: 1 }); return; }
    if (tree(x > 251 ? .9 : .05, x > 251 ? 1 : 2, ['oak', 'sakura', 'teal'])) return; if (q < .34 * n) A('flowers', x, y, { v: Math.floor(noise(x / 5, y / 5, 7) * 6) }); else if (q > .95) A('weed', x, y); else if (q > .935) A('bush', x, y, { b: 1 });
  });
}

/* ---- cuevas fijas ---- */
const GROTS = {
  g_fall: { n: 'Gruta de la Cascada', b: 1, w: 28, h: 22, bl: [[14, 9, 10, 6], [14, 17, 2, 4], [5, 7, 4, 3]], ex: [[14, 20, 'valle', 202, 36]], wa: [[17, 8, 5, 3]], ob: [['crystals', 8, 5, { c: '#7cc4f0' }], ['crystals', 21, 12, { c: '#8ae0f0' }], ['crystals', 11, 13], ['crystallamp', 4, 6], ['xchest', 3, 8, { k: 'fall' }], ['glow', 9, 9], ['glow', 12, 6], ['glow', 19, 13], ['statue', 7, 6]], egg: 'fall' },
  g_mina: { n: 'Mina Abandonada', b: 0, w: 44, h: 30, bl: [[22, 25, 5, 3], [22, 17, 3, 8], [10, 15, 8, 5], [34, 15, 8, 5], [22, 7, 9, 4], [36, 6, 5, 3], [7, 6, 5, 3]], pa: [[10, 15, 34, 15], [22, 7, 36, 6], [22, 7, 7, 6]], ex: [[22, 28, 'valle', 186, 51]], ob: [...[...Array(19)].map((_, i) => ['rail', 13 + i, 15, {}]), ['vagon', 16, 14], ['vagon', 29, 16], ['torch', 19, 24], ['torch', 25, 24], ['torch', 6, 13], ['torch', 38, 13], ['torch', 18, 5], ['torch', 26, 5], ['cajas', 5, 17], ['crate', 38, 18], ['barrel', 39, 17], ['xchest', 37, 5, { k: 'mina' }], ['raton', 6, 5], ['wbench', 32, 12]], ores: 26, mon: 4 },
  g_hielo: { n: 'Caverna Helada', b: 1, w: 34, h: 24, bl: [[17, 11, 12, 6], [17, 19, 3, 4], [27, 7, 5, 4]], ex: [[17, 22, 'valle', 214, 8]], wa: [[13, 10, 5, 3]], ob: [['crystals', 6, 9, { c: '#7cc4f0' }], ['crystals', 22, 7, { c: '#dce4ff' }], ['crystals', 26, 14, { c: '#7cc4f0' }], ['mnieve', 20, 14], ['xchest', 28, 6, { k: 'hielo' }], ['crystallamp', 30, 7], ['crystallamp', 24, 9]], ores: 8 },
  g_tunel: { n: 'Paso del Suspiro', b: 3, w: 36, h: 16, bl: [[6, 9, 4, 4], [30, 7, 4, 4]], pa: [[6, 9, 16, 6], [16, 6, 24, 9], [24, 9, 30, 7]], ex: [[6, 14, 'valle', 229, 36], [30, 14, 'valle', 245, 8]], ob: [['glow', 9, 7], ['glow', 17, 5], ['glow', 26, 9], ['skull', 5, 7], ['candles', 15, 6]] },
  g_pirata: { n: 'Guarida de Morgana', b: 0, w: 32, h: 24, bl: [[16, 10, 11, 6], [16, 19, 2, 4], [26, 6, 4, 3]], ex: [[16, 22, 'valle', 182, 139]], wa: [[8, 12, 3, 2]], ob: [['bote', 20, 14, { c: '#7a4a5a' }], ['barrel', 9, 6], ['barrel', 10, 6], ['cajas', 11, 6], ['globe', 14, 6], ['wbench', 16, 6], ['skull', 19, 6], ['candles', 12, 9], ['candles', 20, 9], ['keg', 21, 6], ['xchest', 26, 5, { k: 'pirata' }], ['crystals', 28, 6, { c: '#f0c04a' }], ['shipb', 24, 9], ['hammock', 0, 0]].filter(o => o[0] !== 'hammock'), egg: 'pirata' },
  g_gatos: { n: 'Bajo la calle', b: 2, w: 28, h: 20, bl: [[14, 9, 9, 5], [14, 16, 2, 3]], ex: [[14, 18, 'valle', 194, 87]], ob: [['rrug', 11, 7, { over: 1, w: 6, h: 4, c: '#5a8a6a', q: '#e0c070' }], ['rtable', 13, 8, { c: '#2f7468' }], ['gatoj', 12, 8, { c: '#4a4456', n: 0 }], ['gatoj', 15, 8, { c: '#fbf0e0', n: 1 }], ['gatoj', 13, 10, { c: '#e89a4c', n: 2 }], ['gatoj', 14, 7, { c: '#8a8494', n: 3 }], ['flamp', 11, 6], ['flamp', 17, 6], ['clamp', 6, 8], ['keg', 19, 6], ['sofa', 20, 9, { c: '#a8485a' }], ['basket', 7, 11], ['xchest', 21, 11, { k: 'gatos' }], ['cajas', 8, 6]], egg: 'gatos' },
};
OS.gatoj = o => OS.cat(o); ANIMR.gatoj = ANIMR.cat;
function makeGrot(id) {
  const D = GROTS[id], m = new GMap(id, D.w, D.h, GR.CW), r = RNG(id.length * 77 + D.w); m.cave = 1; m.grot = 1; m.biome = D.b; m.name = D.n;
  const el = (cx, cy, rx, ry, v, k = .3) => { for (let y = 2; y < D.h - 2; y++) for (let x = 1; x < D.w - 1; x++) if (Math.pow((x - cx) / rx, 2) + Math.pow((y - cy) / ry, 2) + (noise(x / 3, y / 3, D.w) - .5) * k < 1) m.g[m.i(x, y)] = v; };
  for (const [a, b, c, d] of D.bl) el(a, b, c, d, GR.CF); for (const [a, b, c, d] of D.pa || []) { const n = Math.max(Math.abs(c - a), Math.abs(d - b)); for (let i = 0; i <= n; i++) for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) m.g[m.i(Math.round(lerp(a, c, i / n)) + u, Math.round(lerp(b, d, i / n)) + v)] = GR.CF; }
  for (const [a, b, c, d] of D.wa || []) el(a, b, c, d, GR.WATER, .1);
  for (const [x, y, to, tx, ty] of D.ex) { for (let j = y; j > y - 7 && (j > y - 3 || m.gt(x, j) !== GR.CF); j--) for (const i of [0, ...(j < y ? [-1, 1] : [])]) m.g[m.i(x + i, j)] = GR.CF; m.warps.push({ x, y, to, tx, ty }); m.add({ t: 'salida', x, y, fix: 1, over: 1 }); }
  for (const [t, x, y, o] of D.ob) { const n = { t, x, y, fix: 1, ...o }, [w, h] = footOf(n); if (n.over || m.free(x, y, w, h)) m.add(n); }
  stockGrot(m, r); return m;
}
function stockGrot(m, r = R) {
  const D = GROTS[m.id]; if (!D) return; m.objs.filter(o => o.gen).forEach(o => m.del(o)); m.ents = [];
  const spot = () => { for (let k = 0; k < 60; k++) { const x = 2 + r() * (m.w - 4) | 0, y = 3 + r() * (m.h - 6) | 0; if (m.gt(x, y) === GR.CF && m.free(x, y) && m.gt(x, y - 1) === GR.CF && !m.warps.some(w => Math.abs(w.x - x) < 2 && w.y - y < 5)) return [x, y]; } };
  for (let i = 0; i < (D.ores || 0); i++) { const s = spot(); if (s) m.add({ t: 'ore', x: s[0], y: s[1], m: pick(m.biome === 1 ? ['gem', 'i', 'gem'] : ['coal', 'c', 'c', 'i', 'i', 'gem', 'g'], r), hp: 5, gen: 1 }); }
  for (let i = 0; i < (D.mon || 0); i++) { const s = spot(); if (s) m.ents.push(mkMon('slime0', s[0] * 16 + 8, s[1] * 16 + 8, 3)); }
}
const interC = interiors;
interiors = function () { const Q = interC(), N = cityRooms(); for (const k in N) { dressRoom(N[k]); Q[k] = N[k]; } for (const k in GROTS) Q[k] = makeGrot(k); return Q; };
ANIMR.xchest = undefined; delete ANIMR.xchest; DKEY.xchest = o => P().fl['x_' + o.k] ? 1 : 0; OS.xchest = o => OS.tchest({ open: !!P().fl['x_' + o.k] });

/* ---- árboles nevados en la cumbre ---- */
const objAt = objSprite;
objSprite = function (o) { if (o.t === 'tree' && G.map && G.map.zone && G.map.in(o.x, o.y)) { const z = G.map.zone[G.map.i(o.x, o.y)]; if (z === 2 || z === 4 || z === 7) return { c: treeSprite(o.k, z === 2 ? 3 : z === 4 ? 2 : 0, o.age, z === 2 ? 0 : o.fr || 0) }; } if (o.t === 'gnomo') return { c: memo('gn' + (o.n || 0) % 5, () => OS.gnomo(o).cv()) }; return objAt(o); };

/* ---- secretos ---- */
const EGGS = { fall: 'La gruta tras la cascada', valle: 'El valle que no sale en los mapas', yeti: 'El amigo de la nieve', pirata: 'La guarida de Morgana', raton: 'La casa del ratón', gatos: 'El club de los gatos', claro: 'El arbusto mentiroso', pato: 'El gran pato', circulo: 'El círculo despierta', nada: 'Aquí no hay nada', arcade: 'Nivel tres', fuente: 'Siete deseos', gnomos: 'Los doce gnomos' };
const eggN = () => Object.keys(P().egg || {}).length;
function secret(k) { const p = P(); p.egg = p.egg || {}; if (p.egg[k]) return false; p.egg[k] = 1; p.ess += 5; sfx('level'); burst(p.x, p.y - 14, '#ffe07a', 34, 110); G.banner = { s: '¡Secreto encontrado!', u: `${EGGS[k]} · ${eggN()} de ${Object.keys(EGGS).length}`, t: 5 }; return true; }
const LOOT = { fall: 'moonst:1,f_ice:1,gold:600', mina: 'g_ore:12,onyx:2,gold:900', hielo: 'opal:2,frostlily:3,gold:700', pirata: 'n_doub:1,n_compass:1,n_spy:1,gold:2500', raton: 'd_key:1,cheese:3', gatos: 'onyx:1,f_tuna:2,gold:777', claro: 'opal:1,potionh:2,gold:300', valle: 'moonst:1,diamond:1,gold:1200' };
const giveL = s => s.split(',').forEach(q => { const [i, n] = q.split(':'); if (i === 'gold') { P().gold += +n; msg(`+${n} de oro`, 'coin2'); } else if (give(i, +n)) drop(i, +n, P().x, P().y); });
const say = (t, L, after) => ask('', t, L[0], [[L.length > 1 ? '…' : 'Vale', () => L.length > 1 ? say(t, L.slice(1), after) : after && after()]]);
function sail(x, y) { sfx('water'); goMap('valle', x, y); G.camT = null; msg('El mar está en calma. Buen viaje.'); }
const caseMsg = o => P().don[o.it] ? say(ITEMS[o.it].name, [ITEMS[o.it].desc || DESC[o.it] || 'Una de las joyas de la colección.']) : msg('Peana vacía: aquí falta una pieza');
const XACT = {
  hueso(o) { G.map.del(o); const L = ['o_skull', 'o_rib', 'o_leg', 'o_tail', 'o_egg', 'o_ammon'], w = L.filter(i => !P().don[i] && !count(i)); give(R() < .75 && w.length ? pick(w) : pick([...L, 'opal', 'onyx', 'clay'])); sfx('dig'); addXp('mine', 5); },
  barca() { const L = [['Playa', 87, 88], ['Ciudad', 170, 111], ['Bostezo', 96, 116], ['Calavera', 177, 129]]; if (P().fl.x_pirata) L.push(['¿Cuac?', 233, 129]); ask('', 'Barca de Roque', '¿Adónde te llevo?', [...L.map(q => [q[0], () => sail(q[1], q[2])]), ['Nada', () => { }]]); },
  xchest(o) { const f = 'x_' + o.k; if (P().fl[f]) return msg('Vacío. Pero qué buen rato fue.'); P().fl[f] = 1; sfx('level'); giveL(LOOT[o.k]); if (o.k === 'claro' || o.k === 'valle') secret(o.k); },
  mostr(o) { sfx('open'); if (o.sh === 'museo') { wingRewards(); G.ui = { k: 'museum', o }; } else if (o.sh === 'libros') say('Índigo ha dejado una nota', [pick(LIBROS)]); else G.ui = { k: 'shop', shop: o.sh, o }; },
  pecera(o) { const L = TANKS[o.g], h = L.filter(i => P().don[i]); say(TANKN[o.g], [`Nadan ${h.length} de ${L.length} especies.` + (h.length ? ' ' + h.map(i => ITEMS[i].name).join(', ') + '.' : ' Dona peces en el mostrador y los verás aquí.')]); },
  pedes: caseMsg, vitri: caseMsg,
  dinos() { const b = boneBits(), n = [0, 1, 2, 3].filter(i => b >> i & 1).length; say('Farolosaurio', [n === 4 ? '¡Completo! Los expertos creen que atraía a sus presas con un farol. Como tú, pero al revés.' : `Montado ${n} de 4 partes. Busca huesos en la Sierra Cornuda.`]); },
  gnomo(o) { if (!o.fix) return msg('Te guiña un ojo. O eso crees.'); const p = P(); G.map.del(o); p.gn = p.gn || {}; p.gn[o.n] = 1; const n = Object.keys(p.gn).length, T0 = 12; sfx('level'); give('gnomo'); msg(`Gnomo viajero ${n} de ${T0}`, 'gnomo'); if (n >= T0) { secret('gnomos'); p.gold += 3000; } },
  raton() { if (G.map.id !== 'g_raton') return msg('¡Iiik!'); secret('raton'); say('Ratón', ['Iiik. (Traducción: pasa, estás en tu casa.)', 'Iik iiik. (Traducción: toma, esto no abre nada, pero brilla.)'], () => { if (!P().fl.x_raton) { P().fl.x_raton = 1; giveL(LOOT.raton); } }); },
  yeti() { say('Alguien muy grande', ['…', 'Hola. Bufanda nueva. ¿Gusta?', 'Tú, amigo. Amigo toma piedra bonita.'], () => { if (secret('yeti')) giveL('opal:1,hotch:2'); }); },
  pato() { say('El Gran Pato', ['Es de goma. Mide lo que una casa. Flota desde antes de que hubiera mar.', 'CUAC.'], () => { sfx('bite'); if (secret('pato')) giveL('d_duck:1'); }); },
  monol() { if (G.night < .6) return msg('Piedra fría. Quizá de noche…'); if (secret('circulo')) { giveL('mistgem:2,moonst:1'); G.flash = .3; } else msg('Las runas laten despacio'); },
  arcad() { const n = stat('arc'), L = ['Nivel 1. Te come una sombra. FIN DEL JUEGO.', 'Nivel 1. Olvidaste encender el farol. FIN DEL JUEGO.', 'Nivel 2. Un nabo te mira. FIN DEL JUEGO.', 'Nivel 2. Casi. FIN DEL JUEGO.']; say('EL FAROL Y LA BRUMA 8-BIT', [n < 5 ? L[n - 1] : 'NIVEL TRES. Aparece un mensaje: «Gracias por jugar. Riega los nabos.»'], () => { if (n >= 5 && secret('arcade')) giveL('gold:999'); }); },
  tapa() { ask('', 'Tapa de alcantarilla', 'Debajo se oyen maullidos… y alguien barajando.', [['Bajar', () => { sfx('door'); goMap('g_gatos', 14, 16); }], ['Ni hablar', () => { }]]); },
  gatoj(o) { say('Gato', [['Miau. (Voy con todo.)', 'Miau. (Ese de ahí hace trampas.)', 'Miau. (Tú no has visto nada.)', 'Miau. (¿Traes sardinas?)'][o.n]]); },
  carte(o) { if (o.s === 'Aquí no hay nada.') { const n = stat('nada'); say('Cartel', [n < 3 ? o.s : n === 3 ? 'Bueno, vale. Algo hay. Pero no se lo digas a nadie.' : 'Ya no queda nada. Esta vez de verdad.'], () => { if (n >= 3 && secret('nada')) giveL('onyx:1,gold:404'); }); } else say('Cartel', [o.s]); },
  fuenteg() { const p = P(); ask('', 'Fuente del Farol', 'El agua está llena de monedas. ¿Tiras una?', [['Tirar 1 de oro', () => { if (p.gold < 1) return msg('No llevas monedas'); p.gold--; sfx('coin'); const n = stat('fuente'); if (n >= 7 && secret('fuente')) giveL('diamond:1'); else msg('Pides un deseo'); }], ['Beber', () => { p.water = clamp(p.water + 30, 0, 100); sfx('water'); }], ['Nada', () => { }]]); },
  puesto(o) { G.ui = { k: 'shop', shop: o.c === '#4a90c0' ? 'lonja' : o.c === '#e0a02e' ? 'cafe' : 'shop', o }; sfx('open'); },
  gaviota(o) { msg('¡Craaa!'); sfx('talk'); }, skullr() { msg('Una roca con muy mala cara. La boca parece honda.'); }, vagon() { msg('Llena de mineral. Se ha movido un poco.'); }, mnieve() { msg('Un muñeco de nieve. Lleva un sombrero mejor que el tuyo.'); },
  velero() { msg('Un velero amarrado. Huele a sal y a siesta.'); }, bote() { msg('Un bote de remos. Sin remos.'); }, grua() { msg('Una grúa del puerto. Cruje.'); }, buzonc() { msg('Correo de la ciudad. No hay nada para ti.'); }, statue() { msg('Una guardiana de mármol. Te devuelve la mirada.'); }, frog() { msg('Croac. (Con mucha dignidad.)'); }, globe() { msg('Mitria no sale. Tampoco la buscaban.'); }, telescope() { msg(G.night > .5 ? 'Las estrellas forman un farol. O un pato.' : 'De día solo se ve azul.'); }, gclock() { msg(`Son las ${Math.floor(G.min / 60) % 24}:${String(Math.floor(G.min % 60)).padStart(2, '0')}`); }, ruina() { msg('Piedra de Aurel. Alguien talló un farol en la base.'); }, tronco() { msg('Un árbol hueco… ¿con puerta?'); },
};
const LIBROS = ['«Sobre los gnomos viajeros»: son doce y ninguno sabe volver a casa.', '«Guía del puerto»: el pez espada pica desde los muelles, con paciencia y buena caña.', '«Osteología cornuda»: los huesos asoman cada mañana en las terrazas de la sierra.', '«Cartas náuticas»: quien abre el cofre de Morgana aprende una ruta más.', '«Aguas que caen»: junto al río de la segunda terraza, la roca está mojada por dentro.', '«Piedras que esperan»: el círculo del Bosque Hueco despierta con la noche.'];

/* ---- paseantes de la ciudad ---- */
const CWL = { hair: ['#5a3828', '#e8b04a', '#3a2a4a', '#c85a3a', '#8a9ab0', '#f0e0d0', '#5ab0a0'], hs: ['short', 'long', 'bun', 'twin', 'spiky'], shirt: ['#e0604a', '#4a90c0', '#5aa86a', '#f0c04a', '#8a5ad0', '#f4ead8', '#e08ab0'], pants: ['#3a4a6a', '#6a4a3a', '#4a5a4a', '#5a3a5a'] };
const CWS = ['¿Has visto el museo? ¡Los peces nadan de verdad!', 'El café de Bruno me ha salvado la vida. Tres veces hoy.', 'Dicen que la estatua de la plaza cumple el séptimo deseo.', 'Vivo en la Casa Estrecha. Duermo de pie.', 'De noche, la tapa de la calle del canal maúlla.', 'Desde la sierra se ve hasta el Faro.', '¿Tú eres de Mitria? ¡Qué pintoresco!', 'Roque te lleva a las islas. Lleva algo de comer.', 'En el puerto pican peces que en el río ni sueñan.', 'La directora Casilda paga bien por los huesos raros.'];
function crowd(dt) {
  const m = G.map, p = P(), L = G.crowd = G.crowd || []; if (m.id !== 'valle') { L.length = 0; return; } const dentro = p.x > 134 * 16 && p.y > 58 * 16 && p.y < 120 * 16 && p.x < 222 * 16; const h = G.min / 60, max = h > 21 || h < 7 ? 3 : (G.day - 1) % 7 === 3 ? 14 : 8; // los jueves hay mercadillo
  if (dentro) for (let q = G.fade > .8 ? 60 : 4; q-- && L.length < max;) { const rx = (VW >> 5) + 5, ry = (VH >> 5) + 5, x = clamp((p.x >> 4) + ri(-rx, rx), 143, 213), y = clamp((p.y >> 4) + ri(-ry, ry), 73, 104); if ([5, 15].includes(m.gt(x, y)) && !m.solid(x, y) && (G.fade > .8 ? dist(x, y, p.x >> 4, p.y >> 4) > 2 : fueraVista(x, y))) { L.push({ x: x * 16 + 8, y: y * 16 + 12, dir: ri(0, 3), tt: 1 + R() * 3, an: 0, say: ri(0, CWS.length - 1), look: { hair: pick(CWL.hair), hs: pick(CWL.hs), shirt: pick(CWL.shirt), pants: pick(CWL.pants), skin: ri(0, 3), kid: R() < .15 ? 1 : 0, hat: pick([0, 0, 0, 'cap', 'straw', 'bow']) || undefined } }); } }
  for (const a of L.slice()) {
    a.tt -= dt; if (a.tt <= 0) { a.go = R() < .7; a.dir = ri(0, 3); a.tt = 1.5 + R() * 4; } if (dist(a.x, a.y, p.x, p.y) > Math.max(460, VW * .75)) { L.splice(L.indexOf(a), 1); continue; }
    if (a.go && dist(a.x, a.y, p.x, p.y) > 18) { const d = DV[a.dir], x = a.x + d[0] * 34 * dt, y = a.y + d[1] * 34 * dt, tx = (x + d[0] * 6) >> 4, ty = (y - 3 + d[1] * 5) >> 4; if (m.solid(tx, ty) || ![5, 15, 14].includes(m.gt(tx, ty)) || m.warps.some(w => w.x === tx && w.y === ty)) { a.go = 0; a.tt = .4; } else { a.x = x; a.y = y; a.an += dt * 7; } }
  }
}
const interactC = interact;
interact = function (soft) { if (G.map.id === 'valle' && G.crowd) { const a = G.crowd.find(q => near(q, 24) && (G.kb || dist(q.x, q.y - 12, mouse.x + G.cam.x, mouse.y + G.cam.y) < 18)); if (a) { a.go = 0; a.tt = 4; a.dir = Math.abs(P().x - a.x) > Math.abs(P().y - a.y) ? (P().x > a.x ? 2 : 3) : P().y > a.y ? 0 : 1; sfx('talk'); return say('Vecino de Áurea', [CWS[a.say]]); } } return interactC(soft); };

/* ---- cada fotograma y cada día ---- */
function upWorld(dt) {
  const p = P(), m = G.map; if (!p || !m) return; crowd(dt); if ((G.rt = (G.rt || 0) - dt) > 0) return; G.rt = .5; p.reg = p.reg || {};
  if (m.id === 'valle') { const r = regAt(p.x >> 4, p.y >> 4), k = r ? r[0] : ''; if (k !== G.reg) { G.reg = k; if (r && !G.cs) { if (!G.banner) G.banner = { s: r[1], u: r[2], t: 3 }; if (!p.reg[k]) { p.reg[k] = 1; p.ess += 2; } } } }
  if (m.grot && !G.banner && G.reg !== m.id) { G.reg = m.id; const e = GROTS[m.id].egg; if (!(e && secret(e))) G.banner = { s: m.name, u: P().lan ? '' : 'Pulsa F para encender el farol', t: 3 }; }
}
const updateC = update; update = function (dt) { updateC(dt); if (G.mode === 'play' && G.p && G.map) upWorld(dt); };
const spawnC = dailySpawn;
dailySpawn = function (big) {
  spawnC(big); const v = G.maps.valle; if (v.w < AW) return; const cnt = (t, z) => v.objs.filter(o => o.t === t && (o.x >= OLDW || o.y >= OLDH) && (!z || (regAt(o.x, o.y) || [])[0] === z)).length;
  v.objs.filter(o => o.t === 'forage' && (o.x >= OLDW || o.y >= OLDH) && R() < .4).forEach(o => v.del(o));
  const put = (z, t, n, max, f, gr = [0]) => { const r = REGS.find(q => q[0] === z); for (let i = 0, c = cnt(t, z); i < n && c < max; i++) for (let k = 0; k < 30; k++) { const x = ri(r[3], r[5] - 1), y = ri(r[4], r[6] - 1); if (gr.includes(v.gt(x, y)) && v.free(x, y) && !v.warps.some(q => Math.abs(q.x - x) < 3 && y >= q.y && y - q.y < 4) && (regAt(x, y) || [])[0] === z && !(z === 'bosque' && Math.hypot(x - 49, y - 105) < 5)) { v.add({ t, x, y, ...f() }); c++; break; } } }, fo = L => () => ({ id: pick(L) });
  put('sierra', 'hueso', 3, 6, () => ({})); put('nieve', 'hueso', 2, 3, () => ({})); put('sierra', 'ore', 4, 12, () => ({ m: pick(['c', 'c', 'i', 'coal', 'gem']), hp: 5 })); put('nieve', 'ore', 3, 7, () => ({ m: pick(['i', 'g', 'gem']), hp: 5 })); put('sierra', 'rock', 3, 45, () => ({ v: ri(0, 3), hp: 3 }));
  put('sierra', 'forage', 6, 10, fo(FORAGE[G.sea])); put('nieve', 'forage', 4, 6, fo(['snowdrop', 'frostlily', 'pinecone'])); put('bosque', 'forage', 8, 14, fo([...FORAGE[G.sea], 'glowcap', 'bolete'])); put('bosque', 'glow', 4, 26, () => ({})); put('oculto', 'forage', 4, 6, fo(FORAGE.flat())); put('prado', 'forage', 3, 6, fo(FORAGE[G.sea])); put('este', 'forage', 3, 6, fo(FORAGE[G.sea]));
  for (const z of ['bostezo', 'calavera', 'pato', 'este']) put(z, 'forage', 4, 7, fo(['shell', 'shell', 'coral', 'nautilus']), [4]); for (const z of ['bostezo', 'calavera']) put(z, 'x', 1, 2, () => ({}), [0, 4]);
  for (const k in GROTS) if (G.maps[k] && G.map !== G.maps[k]) stockGrot(G.maps[k]);
};
// nieve perpetua en la cumbre
const weatherC = weather; weather = function (c, t) { const w = G.weather, s = G.map.zone && ['nieve', 'blancas'].includes((regAt(P().x >> 4, P().y >> 4) || [])[0]); if (s) G.weather = 'snow'; weatherC(c, t); G.weather = w; };
const coldAt = () => G.map.zone && G.map.zone[G.map.i(clamp(P().x >> 4, 0, G.map.w - 1), clamp(P().y >> 4, 0, G.map.h - 1))] === 2 ? 20 : 0;

/* ---- partidas de antes: conserva el valle y le añade el mundo nuevo ---- */
function growOld(m, s) {
  const g = new Uint8Array(OLDW * OLDH), w = new Uint8Array(OLDW * OLDH), keep = m.objs.filter(o => o.x >= OLDW || o.y >= OLDH || o.nw); unrle(s.g, g); unrle(s.wet, w);
  for (let y = 0; y < OLDH; y++) for (let x = 0; x < OLDW; x++) { const a = m.i(x, y), b = y * OLDW + x; m.g[a] = g[b]; m.wet[a] = w[b]; }
  m.objs = []; m.occ.clear(); s.o.forEach(o => m.add(o)); keep.filter(o => !m.at(o.x, o.y)).forEach(o => m.add(o)); joinRoads(m); openWays(m);
}

/* ---- mapa ---- */
M.map = function (x, y, w, h, u) {
  const v = G.maps.valle, p = P(), k = .86, mw = AW * k, mh = AH * k, mx = x + (w - mw) / 2, my = y - 2; p.reg = p.reg || {};
  if (!u.map) { const q = new Pix(AW, AH), cs = { 1: '#eab97c', 2: '#b9784a', 3: '#4cb6f2', 4: '#f6e0ac', 5: '#c3cdcc', 6: '#a0673e', 14: '#a86e42', 15: '#d4ccd4', 16: '#dba468', 17: '#a8e6ff', 19: '#e8e0ea', 20: '#b8ecff', 21: '#c98c54', 22: '#e8dcd8', 23: '#b8705a', 24: '#9a90a0', 25: '#e8c890' }; for (let i = 0; i < AW * AH; i++) { const z = zPal(v.zone[i]); q.d[i] = v.hi[i] ? (v.zone[i] ? ZCK[v.zone[i]][2] : z.e1) : v.g[i] === 0 ? z.g : v.g[i] === 6 && v.zone[i] ? ZCK[v.zone[i]][3] : C(cs[v.g[i]] || '#000'); } for (const o of v.objs) { if (o.t === 'tree') { const c = LEAF[o.k][v.zone[v.i(o.x, o.y)] === 2 ? 3 : G.sea]; q.set(o.x, o.y, sh(c, -.15)); q.set(o.x, o.y - 1, c); } if (o.t === 'bld') { q.rect(o.x, o.y, BLD[o.b].w, 4, BLD[o.b].roof); q.rect(o.x, o.y + 3, BLD[o.b].w, 1, '#fff0d8'); } } for (const r of REGS) if (!p.reg[r[0]]) for (let j = r[4]; j < r[6]; j++) for (let i = r[3]; i < r[5]; i++) if (q.d[j * AW + i] !== C('#4cb6f2') && (regAt(i, j) || [])[0] === r[0]) q.set(i, j, (i + j) % 6 === 0 ? '#6a5a80' : '#54466c'); u.map = q.cv(); }
  F(mx - 2, my - 2, mw + 4, mh + 4, '#0d0912'); X.drawImage(u.map, mx, my, mw, mh); const lab = (s, a, b) => T(s, mx + a * k, my + b * k, '#fff', { al: 'c', out: '#3a2030' });
  lab('Granja', 30, 22); lab('Mitria', 98, 22); lab('Faro', 119, 66); lab('Bosque', 28, 50); lab('Playa', 88, 80); for (const [id, , , x0, y0, x1, y1] of REGS) if (p.reg[id]) lab({ oculto: 'Oculto', nieve: 'Cumbre', sierra: 'Sierra', ciudad: 'Áurea', prado: 'Prado', este: 'Campos', bosque: 'Hueco', bostezo: 'Bostezo', calavera: 'Calavera', pato: 'Cuac' }[id], (x0 + x1) / 2, id === 'pato' ? y1 : (y0 + y1) / 2 - 3); else if (id !== 'oculto' && id !== 'pato') lab('?', (x0 + x1) / 2, (y0 + y1) / 2 - 3);
  for (const o of v.objs) if (o.gid) { F(mx + o.x * k, my + o.y * k - 1, 3, 3, '#2b1b2c'); F(mx + o.x * k + 1, my + o.y * k, 1, 1, o.awake ? '#e08cff' : '#fff'); }
  for (const q in p.qa) { const c = QDEF[q].main ? '#ffd84a' : '#7ae0ff'; for (const t of qTargets(q)) { if (!t) continue; let a = t.x / 16, b = t.y / 16; if (t.map !== 'valle') { const z = v.warps.find(e => e.to === t.map); if (!z) continue; a = z.x; b = z.y; } const X1 = mx + a * k, Y1 = my + b * k, bb = (G.t * 3 | 0) % 2; rr(X1 - 5, Y1 - 15 - bb, 11, 13, c); F(X1 - 1, Y1 - 2 - bb, 3, 3, '#2b1b2c'); T('!', X1 + .5, Y1 - 12 - bb, UI.ink, { al: 'c' }); if (inR(X1 - 4, Y1 - 10, 9, 12)) tip = [QDEF[q].t, QDEF[q].main ? 'Principal' : 'Secundaria', qStepOf(q).d, '', '']; } }
  for (const n of G.npcs) if (n.map === 'valle' && p.fr[n.id].met) { const a = mx + n.x / 16 * k, b = my + n.y / 16 * k; F(a - 2, b - 2, 5, 5, '#2b1b2c'); F(a - 1, b - 1, 3, 3, NPCS[n.id].look.hair); if (inR(a - 3, b - 3, 7, 7)) tip = [NPCS[n.id].name, '', '', '', '']; }
  let a = p.x / 16, b = p.y / 16; if (G.map.id !== 'valle') { const id = G.map.id.startsWith('gm_') ? 'gmuseum' : G.map.frost ? 'g_hielo' : G.map.id, q = v.warps.find(z => z.to === id); if (q) { a = q.x; b = q.y; } else if (id === 'g_gatos') { a = 194; b = 89; } } if ((G.t * 3 | 0) % 3) { F(mx + a * k - 3, my + b * k - 3, 6, 6, '#2b1b2c'); F(mx + a * k - 2, my + b * k - 2, 4, 4, '#ff3a5a'); }
  T(`Secretos: ${eggN()} de ${Object.keys(EGGS).length}   ·   Gnomos: ${Object.keys(p.gn || {}).length} de 12`, x + w / 2, my + mh + 6, UI.ink, { al: 'c' }); if (inR(x, my + mh + 2, w, 14)) tip = ['Secretos hallados', '', Object.keys(EGGS).filter(e => (p.egg || {})[e]).map(e => EGGS[e]).join(' · ') || 'Ninguno todavía. Explora, habla con todos y desconfía de los arbustos. Y de las ranas.', '', ''];
};
const friends0 = M.friends; M.friends = function (x, y, w, h, u) { u = u || G.ui; const all = Object.keys(NPCS), n = Math.ceil(all.length / 8), pg = u.fp || 0, hold = {}; for (const k of all) { hold[k] = NPCS[k]; delete NPCS[k]; } for (const k of all.slice(pg * 8, pg * 8 + 8)) NPCS[k] = hold[k]; try { friends0.call(M, x, y, w); } finally { for (const k of all) delete NPCS[k]; for (const k of all) NPCS[k] = hold[k]; } for (let i = 0; i < n; i++) if (btn(x + w / 2 - n * 11 + i * 22, y + 157, 20, 13, i + 1, { c: pg === i ? '#ffd890' : 0 })) u.fp = i; };
