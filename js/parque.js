'use strict';
/* ===== Zonas comunes: lo que eran parcelas en venta. Parque, quiosco, huerta de frutales y merendero del Faro ===== */

/* ---- ya no se construyen casas por piezas ---- */
const DE_OBRA = new Set(Object.keys(PIEZAS).filter(id => !['bed', 'stove', 'kitchen'].includes(id)));
for (const id of DE_OBRA) Object.defineProperty(ITEMS, id, { value: ITEMS[id], enumerable: false }); // lo ya levantado se sigue viendo, pero la pieza no sale en ninguna lista
for (const [id, n, pr] of [['shelf', 'Estantería de tienda', 290], ['barrel', 'Barril', 75], ['itable', 'Mesa de cocina', 230]]) if (!ITEMS[id]) mkIt(id, n, pr, 'De Ladrillo & Hijas, en Puerto Áurea.');
XSHOP.obra = { n: 'Ladrillo & Hijas', s: () => [['bed', 500], ['stove', 900], ['kitchen', 1200], ['itable', 230], ['shelf', 290], ['barrel', 75]] };
const pagaObra = (id, n) => { const o = PIEZAS[id][1] * n; withLab('Piezas de obra devueltas', () => { P().gold += o; }); return o; };
// al derribar lo que ya tuvieras construido te devuelven el dinero de la pieza
const dropQ = drop; drop = function (id, n, x, y) { if (!DE_OBRA.has(id)) return dropQ(id, n, x, y); msg(`${ITEMS[id].name}: te devuelven ${pagaObra(id, n)} de oro`); sfx('coin'); };
function devuelve() { // piezas guardadas en la mochila o en cofres
  let t = 0; const L = [P().inv]; for (const k in G.maps) for (const o of G.maps[k].objs) if (o.inv) L.push(o.inv);
  for (const I of L) I.forEach((s, i) => { if (s && DE_OBRA.has(s.id)) { t += pagaObra(s.id, s.n); I[i] = null; } }); return t;
}

/* ---- cada terreno, con su uso ---- */
const COMUN = {
  roble: { g: [[124, 33, 3, 4, 'COB'], [122, 37, 8, 3, 'COB']], a: [['oak', 122, 36], ['oak', 129, 36]], o: [['lamp', 123, 35], ['lamp', 127, 35], ['columpio', 122, 38], ['columpio', 128, 38], ['macizo', 124, 38, { v: 1 }], ['ciervo', 121, 41], ['taseta', 124, 41], ['taseta', 125, 42], ['taseta', 126, 41], ['seat', 128, 41], ['flowerbed', 123, 42], ['flowerbed', 127, 42], ['flowerbed', 130, 42], ['flowerbed', 121, 39], ['flowerbed', 130, 39]] },
  loma: { g: [[131, 33, 2, 8, 'COB'], [131, 40, 14, 2, 'COB']], a: [], o: [['kiosco', 136, 37], ['jard', 133, 38], ['jard', 143, 38], ['lamp', 133, 35], ['lamp', 144, 35], ['seat', 134, 42], ['seat', 138, 42], ['seat', 142, 42], ['flowerbed', 133, 42], ['flowerbed', 136, 42], ['flowerbed', 141, 42], ['flowerbed', 144, 42]] },
  sendero: { g: [[130, 58, 13, 2, 'DIRT']], c: [129, 54, 142, 63, [[142, 58], [142, 59]]], a: [['appletree', 131, 57], ['orangetree', 134, 57], ['cherrytree', 137, 57], ['appletree', 140, 57]], o: [['bancal', 130, 61, { v: 0, de: 'todos' }], ['bancal', 134, 61, { v: 1, de: 'todos' }], ['beehive', 139, 61], ['beehive', 141, 61], ['flowerbed', 140, 61], ['flowerbed', 138, 62], ['barrel', 137, 60, { v: 1 }], ['scarecrow', 133, 60], ['lamp', 141, 60]] },
  faro: { g: [[131, 67, 2, 6, 'DIRT'], [129, 72, 7, 5, 'DIRT']], a: [['sakura', 126, 72], ['sakura', 138, 73]], p: [[124, 70], [139, 70], [124, 79], [139, 79]], o: [['lamp', 130, 69], ['lamp', 133, 69], ['campfire', 132, 74], ['logs', 129, 74], ['logs', 135, 74], ['parasol', 127, 69, { c: '#4a90c0' }], ['parasol', 135, 69, { c: '#e8604a' }], ['tent', 125, 76], ['tent', 136, 76], ['blanket', 129, 78], ['blanket', 133, 78], ['seat', 131, 77], ['basket', 131, 79], ['flowerbed', 125, 74], ['flowerbed', 137, 71], ['birdbath', 128, 71]] },
};
function comunes(m, nuevo) { // nuevo: mapa recién generado, sin nada del jugador
  if (!m || m.w < AW) return; const p = P(); for (const o of m.objs.filter(o => o.t === 'parc' && !o.hu)) m.del(o); let oro = 0;
  const suyo = o => o && (o.pl || o.t === 'crop' || o.t === 'chest');
  for (const q of PARC) {
    if (m.objs.some(o => o.zc === q.id)) continue; const Z = COMUN[q.id];
    // parcela que ya habías comprado: si la usas, sigue siendo tuya tal cual; si está vacía, te devuelven lo que pagaste
    if (!nuevo && has('terr', q.id)) { let uso = m.objs.some(o => suyo(o) && inP(q, o.x, o.y)); for (let y = q.y; y < q.y + q.h; y++) for (let x = q.x; x < q.x + q.w; x++) if (m.gt(x, y) === GR.TILL || FLOORB[m.gt(x, y)]) uso = true; if (uso) continue; delete p.terr[q.id]; withLab(q.n + ' · devolución', () => { p.gold += q.p; }); oro += q.p; }
    for (const [x, y, w, h, t] of Z.g) for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (!SOLIDG.has(m.gt(i, j)) && m.gt(i, j) !== GR.TILL && !suyo(m.at(i, j))) { m.g[m.i(i, j)] = GR[t]; m.hi[m.i(i, j)] = 0; }
    const A = (t, x, y, o = {}) => { const n = { t, x, y, fix: 1, zc: q.id, ...o }, [w, h] = footOf(n); for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) clearNat(m, i, j); if (m.free(x, y, w, h)) m.add(n); };
    if (Z.c) { const [a, b, c, d, H] = Z.c, F = (x, y) => { if (!H.some(k => k[0] === x && k[1] === y)) A('fence', x, y); }; for (let x = a; x <= c; x++) { F(x, b); F(x, d); } for (let y = b + 1; y < d; y++) { F(a, y); F(c, y); } }
    for (const [k, x, y] of Z.a) A('tree', x, y, { k, age: 3, hp: 10, fr: FRUG.has(k) ? 3 : 0, gd: 1 }); for (const [x, y] of Z.p || []) A('palm', x, y); for (const [t, x, y, o] of Z.o) A(t, x, y, o);
  }
  m.ch = {}; return oro;
}
const genQ = genValle; genValle = function (s) { const m = genQ(s); comunes(m, 1); return m; };
const loadQ = load; load = function () { const r = loadQ.apply(this, arguments); if (r && G.maps && G.maps.valle) { const n = (comunes(G.maps.valle) || 0) + devuelve(); if (n) msg(`Parcelas y piezas de obra devueltas: +${n} de oro`); } return r; };
