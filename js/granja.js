'use strict';
/* ===== La granja grande: patio, campo y corral ampliados, cinco huertos nuevos, frutales, estanque y seis casas de vecinos ===== */

/* ---- casas: cada una con su tejado, su interior y quien vive en ella ---- */
const CGR = [ // b: edificio, x/y: esquina, i: interior
  { b: 'vga', i: 'cg_a', x: 48, y: 38, n: 'Casa de Candela', d: '#d8703a', v: { RH: 80, k: 'log', c: '#c08a58', tj: 'paja', roof: '#c8a050', win: [26, 76], box: 1, hx: 74 } },
  { b: 'vgb', i: 'cg_b', x: 55, y: 38, n: 'Casa de Nuño', d: '#3f7a8a', v: { RH: 78, k: 'tim', c: '#e6f0d4', t: '#7a5240', roof: '#4f9068', win: [26, 76], box: 1, dor: [36], hx: 74 } },
  { b: 'vgc', i: 'cg_c', x: 62, y: 38, n: 'Casa de Jacinta', d: '#e0a83a', v: { RH: 88, F: 46, k: 'plank', c: '#d4e4f0', rf: 'pico', t: '#fffaf0', roof: '#4a7ab0', win: [24, 78], box: 1, por: 1, viga: 1 } },
  { b: 'vgd', i: 'cg_d', x: 53, y: 50, n: 'Casa de Eloy', d: '#5a4a8a', v: { RH: 80, k: 'tim', c: '#fbe4d0', t: '#8a5644', roof: '#c0566a', win: [26, 76], box: 1, dor: [76], hx: 22 } },
  { b: 'vge', i: 'cg_e', x: 5, y: 38, n: 'Casa de Martina', d: '#4a8a5a', v: { RH: 90, F: 48, k: 'log', c: '#b8804e', rf: 'pico', t: '#f0dcc0', roof: '#85649c', win: [24, 78], box: 1, por: 1, viga: 1 } },
  { b: 'vgf', i: 'cg_f', x: 4, y: 50, n: 'Casa de Simón', d: '#a84a4a', v: { RH: 80, k: 'silla', c: '#c8c0b4', tj: 'paja', roof: '#94824e', win: [26, 76], box: 1, hx: 72 } },
];
for (const q of CGR) { BLD[q.b] = { ...BLD.mcas, door: [2, q.d], roof: q.v.roof, name: q.n, chim: 0 }; VOL[q.b] = q.v; }

const salaG = (c, extra) => [['iwin', 3.5, 1, W1], ['iwin', 9, 1, W1], ['bed', 1, 3, { c }], ['nightstand', 2, 3], ['kitchen', 6, 2], ['rrug', 2, 5, wall({ w: 5, h: 3, c: '#f8ead4', q: c })], ['chairs', 2, 6], ['dtable', 3, 6, { k: 1 }], ['chairs', 5, 6, { f: 1 }], ...extra];
Object.assign(ROOMS, {
  cg_a: { f: '#a8744a', k: 'timber', w: ['#f8e4c0', '#f0d4a8'], z: '#8a5a3a' }, cg_b: { f: '#8a6a4a', k: 'board', w: ['#dcebc8', '#c8dcb0'], z: '#6a7a4a' }, cg_c: { f: '#9a7a5a', k: 'stripe', w: ['#e4f0f8', '#c8dcec'], z: '#5a7a9a' },
  cg_d: { f: '#8a5a4a', k: 'stripe', w: ['#fbe8dc', '#f4d0c4'], z: '#a05a5a' }, cg_e: { f: '#7a5a48', k: 'board', w: ['#e8d8f0', '#d8c4e4'], z: '#6a4a7a' }, cg_f: { f: '#8a6a50', k: 'timber', w: ['#f0e8d4', '#e0d4b8'], z: '#7a6040' },
});
Object.assign(LAY, {
  cg_a: salaG('#d8703a', [['painting', 5, 1, W1], ['cakes', 9, 2], ['sack', 10, 3], ['basket', 10, 5], ['pstand', 1, 8], ['cat', 3, 8, { c: '#e89a4c' }], ['ptree', 10, 8]]),
  cg_b: salaG('#4f9068', [['wreath', 5, 1, W1], ['pshelf', 9, 3], ['ptree', 10, 5], ['barrel', 1, 8], ['crate', 2, 8], ['pstand', 10, 8]]),
  cg_c: salaG('#4a7ab0', [['starmap', 5, 1, W1], ['shipb', 9, 3], ['globe', 10, 3], ['armch', 10, 6, { c: '#5f8fb8', f: 1 }], ['vase', 1, 8], ['pstand', 10, 8]]),
  cg_d: salaG('#c0566a', [['painting', 5, 1, W1], ['mannequin', 9, 3, { c: '#c0566a' }], ['basket', 10, 3], ['flamp', 10, 6], ['basket', 1, 8], ['ptree', 10, 8, { c: '#f8b0c8' }]]),
  cg_e: salaG('#85649c', [['wreath', 5, 1, W1], ['candles', 9, 3], ['cauldron', 10, 4], ['frog', 10, 6], ['pstand', 1, 8], ['vase', 9, 8]]),
  cg_f: salaG('#94824e', [['cal', 5, 1, W1], ['books', 9, 2], ['gclock', 10, 5], ['logs', 1, 8], ['armch', 10, 7, { c: '#8a7a4a', f: 1 }]]),
});
const interG = interiors; interiors = function () {
  const Q = interG(); for (const q of CGR) { const m = room(q.i, 10, 6, GR.WOOD); m.g[m.i(6, 9)] = GR.SLAB; m.warps.push({ x: 6, y: 9, to: 'valle', tx: q.x + 2, ty: q.y + 4 }); dressRoom(m); m.name = q.n.replace('Casa', 'casa'); Q[q.i] = m; } return Q;
};

/* ---- vecinos nuevos ---- */
const LOOKG = (hair, hs, shirt, pants, skin, o = {}) => ({ hair, hs, shirt, pants, skin, ...o });
const VECG = {
  candela: { name: 'Candela', job: 'Panadera de campo', look: LOOKG('#c85a3a', 'bun', '#f0b84a', '#7a4a3a', 1), love: ['pie', 'honey', 'cakeb'], like: ['wheat', 'egg', 'milk'], h: [[8, 'valle', 49, 45], [14, 'valle', 54, 43], [19, 'cg_a', 7, 6]], say: ['¡Vecindad nueva! Si huele a pan, soy yo. Si huele a quemado, también.', 'Tienes huertos a los dos lados del camino. ¡Cuánta tierra!', 'Tráeme trigo y te cuento un secreto de masa madre.', 'Desde mi ventana se ven tus tomates. O los verás tú, cuando los plantes.'] },
  nuno: { name: 'Nuño', job: 'Hortelano', look: LOOKG('#4a3a2a', 'short', '#5aa06a', '#5a4a3a', 2, { hat: 'straw' }), love: ['pumpkin', 'corn', 'salad'], like: ['turnip', 'potato', 'tomato'], h: [[7, 'valle', 32, 43], [17, 'valle', 58, 44], [20, 'cg_b', 7, 6]], say: ['La tierra del sur es buena. La he probado. Literalmente.', 'Deja siempre un pasillo entre surcos. Tus pies te lo agradecerán.', 'El espantapájaros me saluda mejor que mi cuñado.', 'Riega temprano. O tarde. Pero riega.'] },
  jacinta: { name: 'Jacinta', job: 'Barquera jubilada', look: LOOKG('#d8d0dc', 'long', '#4a80b0', '#3a4a6a', 3), love: ['f_carp', 'tea', 'coffee'], like: ['f_perch', 'shell', 'honey'], h: [[9, 'valle', 60, 47], [18, 'cg_c', 7, 6]], say: ['Me hice la casa junto al río para no echarlo de menos.', 'En tu estanque cabe una barca pequeña. Muy pequeña. Un zapato.', 'El río suena distinto cuando va a llover.', 'Cuarenta años remando y sigo sin saber nadar.'] },
  eloy: { name: 'Eloy', job: 'Sastre', look: LOOKG('#3a2a4a', 'curly', '#c0566a', '#4a3a5a', 0), love: ['wool', 'diamond', 'violet'], like: ['fiber', 'daisy', 'tea'], h: [[8, 'valle', 58, 56], [14, 'valle', 62, 31], [19, 'cg_d', 7, 6]], say: ['Ese peto pide a gritos un bolsillo más.', 'Tus ovejas tienen mejor abrigo que medio pueblo.', 'He cosido las cortinas de las seis casas. Todas distintas. Todas torcidas.', 'La moda es barro en las botas. Este año y todos.'] },
  martina: { name: 'Martina', job: 'Herbolaria', look: LOOKG('#e8b04a', 'twin', '#85649c', '#4a4a6a', 1), love: ['mint', 'violet', 'honey'], like: ['daisy', 'dandelion', 'fiddle'], h: [[9, 'valle', 13, 43], [15, 'valle', 21, 31], [19, 'cg_e', 7, 6]], say: ['No arranques todas las malas hierbas. Algunas son solo tímidas.', 'La menta cura casi todo. Lo demás lo cura la siesta.', 'Olmo dice que el bosque empieza en mi puerta. Yo digo que acaba.', 'Tus colmenas están contentas. Lo noto por el zumbido.'] },
  simon: { name: 'Simón', job: 'Leñador retirado', look: LOOKG('#8a9ab0', 'short', '#a84a4a', '#4a4038', 2, { beard: 1 }), love: ['hardwood', 'stew', 'coffee'], like: ['wood', 'resin', 'bolete'], h: [[7, 'valle', 9, 55], [16, 'valle', 13, 52], [20, 'cg_f', 7, 6]], say: ['Yo ya no talo. Ahora los árboles y yo nos miramos con respeto.', 'La leña, siempre bajo techo. Como la tuya, muy bien puesta.', 'Antes esto era todo hierba. Ahora hay vallas. Y conversación.', 'El granero cruje de noche. Es viejo. Como yo.'] },
};
for (const k in VECG) for (const f of ['love', 'like']) VECG[k][f] = VECG[k][f].filter(i => ITEMS[i]);
Object.assign(NPCS, VECG);

/* ---- bancal: huertecito elevado de cada casa, con lo que toca en la estación ---- */
FOOT.bancal = [3, 2];
OS.bancal = o => {
  const p = new Pix(50, 48), L = [['turnip', 'cabbage', 'potato', 'strawberry'], ['tomato', 'corn', 'chilli', 'melon'], ['pumpkin', 'leek', 'beet', 'wheat'], []][o.sea || 0].filter(i => CROPS[i]);
  part(p, 0, 12, 50, 36, q => { q.rect(1, 1, 47, 26, HW.b); q.rect(1, 1, 47, 1, HW.hi); q.rect(1, 1, 2, 26, HW.a); q.rect(4, 4, 41, 20, o.sea === 3 ? '#e8f0fa' : '#6a4434'); for (let y = 6; y < 23; y += 6) q.rect(5, y, 39, 2, o.sea === 3 ? '#c8d8ec' : '#835640'); q.rect(1, 25, 47, 8, HW.b); q.rect(1, 25, 47, 1, HW.hi); q.rect(1, 29, 47, 1, HW.c); q.rect(1, 32, 47, 1, HW.d); for (const x of [1, 44]) { q.rect(x, 23, 4, 10, HW.a); q.rect(x, 23, 4, 1, HW.hi); } });
  if (L.length) for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) { const id = L[(j + (o.v || 0)) % L.length], c = cropSprite(id, 4, true), t = document.createElement('canvas'); t.width = c.width; t.height = c.height; const g = t.getContext('2d'); g.drawImage(c, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data; for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 200) p.set(i * 10 + x + 2, j * 10 - 5 + y, '#' + [0, 1, 2].map(k => d[(y * c.width + x) * 4 + k].toString(16).padStart(2, '0')).join('')); }
  return p;
};
wOn('bancal', () => ({ sea: G.sea })); DKEY.bancal = o => (G.sea || 0) + ',' + (o.v || 0);
XACT.bancal = o => msg(o.de ? `El bancal de ${o.de}. Mejor no tocar.` : 'Un bancal bien cuidado.');

/* ---- trazado ---- */
const SUELG = new Set(['tree', 'stump', 'rock', 'bush', 'weed', 'branch', 'fern', 'flowers', 'pebble', 'forage', 'dig']), FRUG = new Set(['appletree', 'cherrytree', 'orangetree']);
// cercas [x0, y0, x1, y1, huecos], y la tierra que llevan dentro
const CERCAS = [
  { c: [22, 18, 44, 29], h: [[28, 18], [29, 18], [28, 29], [29, 29], [44, 23], [44, 24], [22, 23], [22, 24]], s: [23, 20, 20, 8] },
  { c: [3, 18, 19, 28], h: [[13, 18], [12, 18], [19, 23], [19, 24], [13, 28], [14, 28]] },
  { c: [18, 34, 30, 41], h: [[24, 41], [25, 41], [30, 37], [30, 38]], s: [19, 35, 11, 6] },
  { c: [33, 34, 43, 41], h: [[38, 41], [39, 41], [33, 37], [33, 38]], s: [34, 35, 9, 6] },
  { c: [22, 44, 30, 49], h: [[25, 44], [26, 44], [30, 46], [30, 47]], s: [23, 45, 7, 4] },
  { c: [33, 44, 43, 49], h: [[38, 44], [39, 44], [33, 46], [33, 47]], s: [34, 45, 9, 4] },
  { c: [54, 21, 66, 29], h: [[54, 23], [54, 24], [60, 29], [61, 29], [60, 21], [61, 21]], s: [55, 22, 11, 7] },
];
function puertasG(m) { for (const q of CGR) { const hay = m.objs.some(o => o.b === q.b), w = m.warps.find(z => z.to === q.i); if (hay && !w) m.warps.push({ x: q.x + 2, y: q.y + 3, to: q.i, tx: 6, ty: 8 }); else if (!hay && w) m.warps.splice(m.warps.indexOf(w), 1); } }
function dressGranja(m) {
  if (!m || m.w < AW) return; if (m.objs.some(o => o.gj)) return puertasG(m); m.warps = m.warps.filter(w => !CGR.some(q => q.i === w.to)); // las puertas se ponen al final, con su casa
  const suyo = o => o && (o.pl || o.t === 'crop' || o.t === 'chest' || o.t === 'tree' && FRUG.has(o.k)), cel = (x, y, w, h, f) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (m.in(i, j)) f(i, j); };
  const limpia = (x, y, w, h) => cel(x, y, w, h, (i, j) => { const o = m.at(i, j); if (o && !suyo(o) && !o.fix && SUELG.has(o.t)) m.del(o); });
  const pinta = (x, y, w, h, t) => cel(x, y, w, h, (i, j) => { const k = m.i(i, j); if (m.g[k] !== GR.TILL && !SOLIDG.has(m.g[k]) && !(m.at(i, j) && m.at(i, j).t === 'crop')) { m.g[k] = t; m.hi[k] = 0; } });
  const libre = (x, y, w, h) => { let r = true; cel(x, y, w, h, (i, j) => { if (suyo(m.at(i, j)) || m.gt(i, j) === GR.TILL) r = false; }); return r; };
  const A = (t, x, y, o = {}) => { const n = { t, x, y, fix: 1, gj: 1, ...o }, [w, h] = footOf(n); limpia(x, y, w, h); if (libre(x, y, w, h) && m.free(x, y, w, h)) m.add(n); };

  // fuera las cercas viejas (las que pusiste tú se quedan)
  for (const o of m.objs.slice()) if (o.t === 'fence' && !o.pl && o.x > 2 && o.x < 46 && o.y > 16 && o.y < 31) m.del(o);
  // caminos: patio, calle de los huertos, calle de los vecinos y casas del oeste
  const tierra = [[28, 18, 2, 2], [28, 28, 2, 3], [43, 23, 9, 2], [20, 23, 3, 2], [31, 33, 2, 24], [17, 42, 28, 2], [47, 43, 18, 2], [59, 45, 2, 12], [47, 55, 12, 2], [7, 43, 8, 2], [6, 55, 6, 2], [10, 51, 2, 5], [10, 51, 6, 2], [60, 30, 2, 1], [54, 23, 1, 2]];
  for (const r of tierra) { limpia(...r); pinta(...r, GR.DIRT); }
  limpia(20, 14, 26, 4); for (const o of m.objs.slice()) if (o.t === 'step' && !o.pl && o.x === 29 && o.y < 30) m.del(o); pinta(26, 14, 6, 4, GR.COB);
  // cercas y tierra de labor
  for (const { c: [a, b, c, d], h, s } of CERCAS) { limpia(a, b, c - a + 1, d - b + 1); if (s) { pinta(...s, GR.DIRT); for (const [x, y] of h) pinta(x, y, 1, 1, GR.DIRT); } const F = (x, y) => { if (!h.some(q => q[0] === x && q[1] === y) && m.gt(x, y) !== GR.TILL && m.free(x, y)) m.add({ t: 'fence', x, y, gj: 1 }); }; for (let x = a; x <= c; x++) { F(x, b); F(x, d); } for (let y = b + 1; y < d; y++) { F(a, y); F(c, y); } }
  // los árboles silvestres dejan a la vista huertos, casas y estanque; los frutales y lo que plantaste se quedan
  for (const [x, y, w, h] of [[17, 33, 28, 24], [47, 33, 21, 26], [3, 33, 12, 24], [45, 16, 7, 11], [55, 11, 12, 18]]) cel(x, y, w, h, (i, j) => { const o = m.at(i, j); if (o && o.t === 'tree' && !o.pl && !o.gd && !o.fix && !FRUG.has(o.k)) m.del(o); });
  // casas de vecinos: si ahí tienes algo tuyo, esa casa no se levanta
  for (const q of CGR) { if (!libre(q.x - 1, q.y - 5, 7, 11)) continue; limpia(q.x - 1, q.y - 5, 7, 10); pinta(q.x, q.y, 5, 4, 0); if (!m.free(q.x, q.y, 5, 4)) continue; m.add({ t: 'bld', x: q.x, y: q.y, b: q.b, fix: 1, gj: 1 }); pinta(q.x + 2, q.y + 4, 1, 2, GR.DIRT); for (const x of [0, 4]) A('flowerbed', q.x + x, q.y + 4); }
  puertasG(m);
  // estanque
  if (libre(57, 12, 8, 6)) for (let y = 13; y < 18; y++) for (let x = 57; x < 65; x++) if (y > 13 && y < 17 || x > 57 && x < 64) { limpia(x, y, 1, 1); if (m.free(x, y)) m.g[m.i(x, y)] = GR.WATER; }
  A('seat', 60, 18); A('flowerbed', 57, 17); A('flowerbed', 65, 16);
  // patio
  for (const [t, x, y, o] of [['flowerbed', 25, 17], ['flowerbed', 32, 17], ['seat', 38, 16], ['macizo', 40, 15, { v: 1 }], ['jard', 20, 16], ['arch', 28, 18], ['lamp', 46, 22, { fix: 0 }]]) A(t, x, y, o);
  // rincón de aperos y colmenas
  for (const [t, x, y, o] of [['cobert', 47, 19], ['barrel', 50, 20, { v: 1 }], ['sack', 46, 20], ['cart', 48, 26], ['beehive', 46, 11], ['beehive', 48, 11], ['beehive', 50, 11], ['flowerbed', 47, 12], ['flowerbed', 49, 12]]) A(t, x, y, o);
  // huertos: agua, espantapájaros, luz y asiento
  for (const [t, x, y, o] of [['well', 28, 51], ['scarecrow', 29, 35], ['scarecrow', 42, 35], ['scarecrow', 42, 45], ['scarecrow', 65, 22], ['trough', 15, 20, { n: 10 }], ['seat', 34, 51], ['barrel', 30, 42, { v: 1 }]]) A(t, x, y, t === 'scarecrow' ? { fix: 0 } : o);
  for (const [x, y] of [[33, 33], [30, 50], [33, 50], [44, 42], [17, 41], [54, 42], [61, 42], [58, 48], [61, 54], [48, 54], [14, 42], [14, 50]]) A('lamp', x, y, { fix: 0 });
  // frutales
  for (const [x, y, k] of [[24, 55, 'appletree'], [27, 55, 'cherrytree'], [37, 55, 'orangetree'], [43, 55, 'appletree'], [57, 11, 'appletree'], [65, 11, 'sakura'], [65, 52, 'sakura'], [2, 45, 'sakura']]) { limpia(x - 1, y - 2, 3, 3); if (libre(x - 1, y - 1, 3, 2) && m.free(x, y)) m.add({ t: 'tree', x, y, k, age: 3, hp: 10, fr: k === 'sakura' ? 0 : 3, gd: 1, gj: 1 }); }
  // jardines de las casas
  for (const [x, y, v, de] of [[49, 46, 0, 'Candela'], [61, 46, 1, 'Jacinta'], [62, 56, 2, 'Eloy'], [11, 39, 1, 'Martina'], [11, 47, 2, 'Simón']]) A('bancal', x, y, { v, de });
  for (const [t, x, y, o] of [['seat', 62, 50], ['birdbath', 63, 52], ['well', 48, 50], ['logs', 9, 52], ['beehive', 3, 41]]) A(t, x, y, o);
  m.ch = {};
}
const genG = genValle; genValle = function (s) { const m = genG(s); dressGranja(m); return m; };
const loadG = load; load = function () { const r = loadG.apply(this, arguments); if (r && G.maps && G.maps.valle) { dressGranja(G.maps.valle); G.maps.valle.ch = {}; } return r; };

/* ---- ni árboles ni piedras nuevas en patio, huertos y calles ---- */
const ZONG = [[22, 14, 24, 17], [17, 33, 28, 24], [47, 33, 19, 25], [3, 34, 13, 23], [54, 20, 12, 10]];
const spawnG = dailySpawn; dailySpawn = function () { const v = G.maps.valle, S = new Set(v.objs), r = spawnG.apply(this, arguments); for (const o of v.objs.slice()) if (!S.has(o) && !o.pl && ['tree', 'rock', 'weed'].includes(o.t) && ZONG.some(([x, y, w, h]) => o.x >= x && o.y >= y && o.x < x + w && o.y < y + h)) v.del(o); return r; };
LUG.push(['Vecinos', 57, 47]);