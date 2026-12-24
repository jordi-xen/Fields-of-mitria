'use strict';
/* ===== Orden: menos cosas y mejor colocadas, mercadillo de los jueves, puentes con barandilla ===== */

/* ---- dibujos ---- */
// tienda de campaña: de frente, con la lona que se aleja hacia arriba, y vientos
OS.tent = () => {
  const p = new Pix(62, 52), c = '#ecd2a0', d = '#cfa878', B = '#b5563a';
  part(p, 0, 0, 62, 50, q => {
    q.poly([[30, 1], [31, 14], [5, 47], [5, 33]], sh(c, .1)); q.poly([[31, 1], [31, 14], [57, 47], [57, 33]], d);
    for (let y = 1; y < 48; y++) for (let x = 5; x < 58; x++) if (q.get(x, y) && Math.abs(x - 31) % 9 === 8) q.set(x, y, sh(q.get(x, y), -.18)); // costuras de la lona
    q.poly([[31, 14], [56, 47], [6, 47]], c); q.poly([[31, 14], [56, 47], [47, 47]], sh(c, -.14)); q.poly([[31, 14], [15, 47], [6, 47]], sh(c, .24));
    q.poly([[31, 21], [42, 47], [20, 47]], '#3a2438'); q.poly([[31, 21], [24, 47], [18, 47]], sh(c, -.1)); q.poly([[31, 21], [44, 47], [38, 47]], sh(c, -.26));
    q.line(31, 14, 5, 47, B, 2); q.line(31, 14, 56, 47, sh(B, -.16), 2); q.line(31, 1, 31, 13, sh(B, .3), 2); q.rect(30, 10, 3, 6, HW.l);
  });
  p.rect(25, 44, 13, 4, '#4a86b8'); p.rect(25, 44, 13, 1, '#8ac0e0'); p.rect(25, 48, 13, 1, INK);
  p.line(1, 49, 5, 40, HW.hi); p.line(60, 49, 57, 40, HW.hi); p.rect(0, 48, 3, 3, INK); p.rect(59, 48, 3, 3, INK); return p;
};
// campana del pueblo: tejadillo a dos aguas, postes con tornapuntas y zócalo de piedra
OS.bell = () => {
  const p = new Pix(46, 58);
  part(p, 1, 44, 44, 14, q => { q.rect(2, 1, 39, 5, '#e4d8dc'); q.rect(2, 6, 39, 7, '#b0a2b0'); for (const x of [11, 21, 31]) q.rect(x, 6, 1, 7, '#8a7c92'); q.rect(2, 6, 39, 1, '#cfc2cc'); });
  p.rect(12, 22, 22, 23, AL(INK, 40)); for (const x of [5, 33]) part(p, x, 17, 8, 32, q => { q.rect(1, 1, 5, 30, HW.a); q.rect(1, 1, 1, 30, HW.hi); q.rect(5, 1, 1, 30, HW.c); });
  p.line(11, 29, 16, 23, HW.b, 2); p.line(34, 29, 29, 23, HW.b, 2);
  part(p, 11, 19, 24, 6, q => { q.rect(1, 1, 21, 3, HW.l); q.rect(1, 3, 21, 1, HW.b); });
  part(p, 13, 23, 20, 20, q => { q.rect(8, 0, 3, 3, IRON.a); q.poly([[6, 3], [13, 3], [15, 12], [18, 16], [1, 16], [4, 12]], '#f4b838'); q.poly([[6, 3], [8, 3], [7, 12], [4, 16], [1, 16], [4, 12]], '#ffe68a'); q.poly([[12, 3], [13, 3], [15, 12], [18, 16], [14, 16], [12, 12]], '#c47e1e'); q.rect(1, 15, 18, 1, '#a8641a'); q.ell(9.5, 17, 2, 1.6, '#8a4a1a', 1); });
  p.line(23, 42, 23, 48, '#f0dcb0'); p.rect(22, 48, 3, 2, '#d8485a');
  part(p, 0, 0, 46, 24, q => { pinon(q, 22.5, 20, 9, 21, '#b05c48', HW.l, HW.b, 3); atras(q, 8, C('#b05c48'), shingle, 3); });
  return p;
};
DKEY.tent = () => ''; DKEY.bell = () => '';
{ const c0 = OS.cobert; OS.cobert = o => { const p = new Pix(54, 78).blit(c0(o), 0, 26); part(p, 0, 0, 54, 51, q => faldon(q, 2, 51, 1, 48, C('#4f9672'), shingle, 4)); somb(p, 6, 50, 42, 3); return p; }; }
// la tienda de rarezas también enseña su tejado por arriba
{ const c0 = OS.caseta, E = 40; OS.caseta = o => { const p = new Pix(116, 118 + E), q = new Pix(116, 118 + E); for (let y = 12; y < 72; y++) { const h = (y - 10) * .86 + 2; for (let x = Math.round(57 - h); x <= 57 + h; x++) q.set(x, y + E, '#4f7f78'); } atras(q, E, C('#4f7f78'), shingle, 7); q.outline(INK); p.blit(q, 0, 0); const f = c0(o); for (let y = 0; y < 118; y++) for (let x = 0; x < 116; x++) { const c = f.get(x, y), pez = x > 33 && x < 81 && y < 13; if (c && !(pez || x > 75 && x < 91 && y < 40)) p.set(x, y + E, c); } vigaV(p, 57, 14, 14 + E - 4, HW.b); for (let y = 0; y < 18; y++) for (let x = 34; x < 80; x++) { const c = f.get(x, y); if (c && y < 13) p.set(x, y, c); } return p; }; }

/* ---- puentes: tablones, viga, sombra en el agua y barandillas ---- */
const PUEN = new WeakMap(), BAR = { l: '#dd9c5c', a: '#b8743e', d: '#7c4a2c' };
function puentes(m) {
  let R = PUEN.get(m); if (R) return R; R = []; const S = new Set(), B = GR.BRIDGE;
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    if (m.gt(x, y) !== B || S.has(m.i(x, y))) continue; const q = [[x, y]]; S.add(m.i(x, y)); let a = x, b = x, c = y, d = y;
    while (q.length) { const [u, v] = q.pop(); a = Math.min(a, u); b = Math.max(b, u); c = Math.min(c, v); d = Math.max(d, v); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (m.gt(u + i, v + j) === B && !S.has(m.i(u + i, v + j))) { S.add(m.i(u + i, v + j)); q.push([u + i, v + j]); } }
    if (m.gt(a - 1, d) !== GR.WATER && m.gt(b + 1, d) !== GR.WATER && b - a < 14) R.push([a, c, b, d]);
  } PUEN.set(m, R); return R;
}
const posteB = (f, x, y, h) => { for (let j = -3; j < h; j++) for (let i = 0; i < 7; i++) { const cap = j < 1; if (cap && j === -3 && (i < 1 || i > 5)) continue; f(x + i, y + j, i === 0 || i === 6 || j === -3 || j === h - 1 || j === 1 ? INK : cap ? (i < 3 ? HW.hi : BAR.l) : i === 1 ? HW.hi : i === 5 ? BAR.d : BAR.a); } };
const travB = (f, x0, x1, y) => { for (let x = x0; x <= x1; x++) { f(x, y, INK); f(x, y + 1, HW.hi); f(x, y + 2, BAR.l); f(x, y + 3, x % 13 < 2 ? BAR.d : BAR.a); f(x, y + 4, INK); } };
const pasos = w => { const n = Math.max(1, Math.round((w - 7) / 30)); return Array.from({ length: n + 1 }, (_, i) => Math.round((w - 7) * i / n)); };
const chunkO = drawChunk; drawChunk = function (m, cx, cy) {
  const cv = chunkO(m, cx, cy); if (m.indoor || m.cave) return cv; const OX = cx * 256, OY = cy * 256; let p = null;
  for (const [a, c, b, d] of puentes(m)) {
    const x0 = a * 16 - 3, x1 = b * 16 + 18, y0 = c * 16, y1 = d * 16 + 15; if (x1 < OX || x0 > OX + 255 || y1 + 18 < OY || y0 - 16 > OY + 255) continue; p = p || new Pix(256, 256); const at = (x, y, k) => p.set(x - OX, y - OY, k);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { // tablones con curva suave de luz: el centro del puente queda más alto
      const n = Math.floor((x - x0) / 7), k = (x - x0) % 7, h = hash(n, a, 45), e = Math.abs((x - x0) / (x1 - x0) - .5) * 2; let v = sh(h > .7 ? '#b87844' : h > .3 ? '#cc8c54' : '#dca066', .1 - e * e * .2);
      v = k === 0 ? sh(v, .26) : k === 6 ? sh(v, -.5) : hash(x, y >> 2, a + 46) < .07 ? sh(v, -.16) : v; if ((y === y0 + 6 || y === y1 - 5) && k === 3) v = HW.d; if (y < y0 + 4) v = sh(v, -.3); if (x === x0 || x === x1) v = INK; at(x, y, v); }
    for (let x = x0; x <= x1; x++) { for (let y = 1; y <= 6; y++) at(x, y1 + y, y === 1 || y === 6 ? INK : y === 2 ? BAR.l : (x - x0) % 21 === 0 ? HW.d : BAR.d); if (m.gt(x >> 4, d + 1) === GR.WATER) for (let y = 7; y < 15; y++) at(x, y1 + y, AL('#143c70', y < 12 ? 130 : 60)); }
    for (const i of pasos(x1 - x0 + 1).slice(1, -1)) if (m.gt((x0 + i) >> 4, d + 1) === GR.WATER) { for (let y = 6; y < 14; y++) for (let k = 0; k < 7; k++) at(x0 + i + k, y1 + y, k === 0 || k === 6 ? INK : y > 11 ? '#2f7468' : k === 1 ? BAR.l : BAR.d); for (let k = -2; k < 9; k++) at(x0 + i + k, y1 + 14, k & 1 ? '#eafcff' : '#8adcfc'); }
    travB(at, x0, x1, y0 - 10); travB(at, x0, x1, y0 - 3); for (const i of pasos(x1 - x0 + 1)) posteB(at, x0 + i, y0 - 11, 16);
  }
  if (p) cv.getContext('2d').drawImage(p.cv(), 0, 0); return cv;
};
// la barandilla de delante es un objeto: tapa los pies de quien cruza
OS.barand = o => { const w = o.w * 16 + 6, p = new Pix(w, 22), f = (x, y, k) => p.set(x, y, k); travB(f, 0, w - 1, 4); travB(f, 0, w - 1, 11); for (const i of pasos(w)) posteB(f, i, 3, 19); return p; };
DKEY.barand = o => o.w; NOSH.add('barand'); WALKO.add('barand'); DDY.barand = 4;
const footO = footOf; footOf = function (o) { return o.t === 'barand' ? [o.w, 1] : footO(o); };
function barandas(m) { PUEN.delete(m); m.objs.filter(o => o.t === 'barand').forEach(o => m.del(o)); for (const [a, , b, d] of puentes(m)) m.add({ t: 'barand', x: a, y: d, w: b - a + 1, over: 1, fix: 1 }); }

/* ---- nada tapa lo importante: fuera copas, ramas y matojos de encima ---- */
const NATU = new Set(['branch', 'weed', 'fern', 'flowers', 'pebble', 'rock', 'bush', 'stump']);
const HITO = new Set(['bld', 'well', 'bell', 'lamp', 'tent', 'board', 'signpost', 'fountain', 'windmill', 'waterwheel', 'mailbox', 'bin', 'raincol', 'guardian', 'tronco', 'cart', 'cobert', 'carte', 'parc', 'yeti', 'seat', 'cavemouth', 'scarecrow', 'chest', 'gseta']);
const ALTO = { bld: 5.6, tronco: 8, windmill: 5.5, guardian: 3.2, well: 3, bell: 3.2, tent: 3, cobert: 3.4, lamp: 2.8, gseta: 4 };
const pueblo = (x, y) => x > 5 && x < 148 && y > 7 && y < 48;
function despeja(m, solo) {
  const H = m.objs.filter(o => HITO.has(o.t) && !(o.x > 142 && o.x < 215 && o.y > 60 && o.y < 106)).map(o => { const [w, h] = footOf(o), a = ALTO[o.t] || 2; return [o.x, o.y + h - a, o.x + w, o.y + h, o.t === 'bld' || o.t === 'tronco' ? .07 : .12, o.y]; });
  const cam = (x, y) => [GR.DIRT, GR.COB, GR.BRIDGE].includes(m.gt(x, y)), FRU = new Set(['appletree', 'cherrytree', 'orangetree']);
  for (const o of solo || m.objs.slice()) {
    if (o.pl || o.pz || o.or || o.cz) continue;
    if (o.t === 'tree') {
      if (o.age < 3 || o.gd || FRU.has(o.k) || o.fix && !pueblo(o.x, o.y)) continue; const a = [o.x - 1.4, o.y - 3.7, o.x + 2.4, o.y + .6]; // los que has plantado tú (gd) no se tocan
      let tapa = H.some(([x0, y0, x1, y1, k]) => { if (o.y + 1 < y1) return 0; const w = Math.min(a[2], x1) - Math.max(a[0], x0), h = Math.min(a[3], y1) - Math.max(a[1], y0); return w > 0 && h > 0 && w * h / ((x1 - x0) * (y1 - y0)) > k; });
      if (!tapa && pueblo(o.x, o.y)) { let n = 0; for (let y = o.y - 3; y <= o.y; y++) for (let x = o.x - 1; x <= o.x + 1; x++) if (cam(x, y)) n++; tapa = n > 2; }
      if (!tapa) for (let y = o.y - 4; y <= o.y + 1; y++) for (let x = o.x - 2; x <= o.x + 2; x++) if (m.gt(x, y) === GR.BRIDGE) tapa = 1;
      if (tapa) m.del(o);
    } else if (NATU.has(o.t) && !o.fix) {
      const cerca = H.some(([x0, , x1, y1, , y]) => o.x >= x0 - 1 && o.x <= x1 && o.y >= y - 1 && o.y <= y1); let v = 0, br = 0, ca = 0;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { if (!i && !j) continue; const q = m.at(o.x + i, o.y + j); if (q && NATU.has(q.t)) v++; if (m.gt(o.x + i, o.y + j) === GR.BRIDGE) br = 1; if (cam(o.x + i, o.y + j)) ca = 1; }
      if (cerca || br || v > 2 || pueblo(o.x, o.y) && (v > 1 || ca && o.t !== 'flowers')) m.del(o);
    }
  }
}
const dailyO = dailySpawn; dailySpawn = function (b) { const v = G.maps.valle, S = new Set(v.objs); dailyO(b); despeja(v, v.objs.filter(o => !S.has(o))); };

/* ---- distribución nueva; una sola vez por partida ---- */
const ORDV = 3, jueves = () => (G.day - 1) % 7 === 3;
function ordenar(m) {
  if (!m || m.w < AW) return; barandas(m); if (m.objs.some(o => o.or === ORDV)) return;
  const borra = f => m.objs.filter(o => !o.pl && f(o)).forEach(o => m.del(o)), no = new Set(['170,96', '171,96', '194,90', '194,91']);
  for (const q of CITS) { const [x, y] = doorOf(q); for (let i = 0; i < (q[0] === 'cmus' ? 2 : 1); i++) for (const d of [1, 2]) no.add((x + i) + ',' + (y + d)); }
  for (const n of Object.values(NPCS)) for (const h of n.h) if (h[1] === 'valle') no.add(h[2] + ',' + h[3]);
  const pon = extra => (t, x, y, o = {}) => { const n = { t, x, y, fix: 1, or: ORDV, ...extra, ...o }, [w, h] = footOf(n); if (n.over) return m.add(n); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (no.has((x + i) + ',' + (y + j))) return; if (m.free(x, y, w, h)) m.add(n); };
  const arb = (A, x, y, k, o = {}) => A('tree', x, y, { k, age: 3, hp: 1e9, fr: 0, ...o });

  // ciudad: se quedan edificios, carteles de venta, tablón, buzones y pozo
  borra(o => o.cz === CITV && !['bld', 'vende', 'board', 'buzonc', 'well'].includes(o.t) || o.t === 'clamp' && o.x > 142 && o.x < 215 && o.y > 61 && o.y < 106);
  { const A = pon({ cz: CITV });
    // plaza, simétrica alrededor de la fuente
    A('fuenteg', 165, 81); arb(A, 161, 77, 'sakura'); arb(A, 174, 77, 'sakura'); A('relojc', 161, 83); A('estatua', 174, 83); A('seat', 164, 79); A('seat', 170, 79); A('seat', 165, 85); A('seat', 169, 85); A('macizo', 161, 85, { v: 1 }); A('macizo', 172, 85, { v: 1 });
    for (const [x, y, n] of [[164, 84, 0], [171, 84, 1], [163, 81, 2], [172, 81, 0]]) A('paloma', x, y, { n });
    // plaza del mercadillo
    A('carte', 161, 95, { s: 'MERCADILLO DE ÁUREA. Todos los JUEVES: fruta, pan, queso, pescado, verdura y un puesto sorpresa. El resto de la semana, palomas.' });
    // farolas: dos en la entrada de la plaza y las demás en los huecos entre fachadas, fuera de la calzada
    for (const [x, y] of [[164, 76], [171, 76], [159, 72], [176, 72], [198, 72], [148, 83], [188, 83], [198, 83], [212, 83]]) A('clamp', x, y);
    // cada cartel de venta, pegado a su casa y a la altura de la fachada
    for (const [id, x, y] of [['atico', 141, 82], ['hiedra', 141, 95], ['canal', 188, 71], ['torre', 150, 95], ['mirador', 213, 71]]) { const o = m.objs.find(q => q.t === 'vende' && q.cid === id); if (!o || o.x === x && o.y === y) continue; m.del(o); m.objs.filter(q => q.x === x && q.y === y && !q.over && !q.pl).forEach(q => m.del(q)); m.add({ ...o, x, y }); }
    for (const o of m.objs.filter(q => q.t === 'buzonc' && q.cz === CITV && q.y === 84)) { m.del(o); if (m.free(o.x, 83)) m.add({ ...o, y: 83 }); }
    for (const [x, y, v] of [[150, 72, 0], [155, 72, 0], [163, 72, 1], [171, 72, 1], [183, 72, 2]]) A('jard', x, y, { v }); arb(A, 143, 67, 'oak');
    A('hidra', 186, 83); }


  borra(o => o.t === 'buzonc' && o.x === 158 && o.y === 97);
  // puerto: cada cosa en su sitio y paseo libre por delante
  borra(o => o.pv === PORTV && o.y < 106 && !['arco', 'caseta', 'bolardo'].includes(o.t) && o.x > 141 && o.x < 216);
  { const A = pon({ pv: PORTV }), k = m.objs.find(o => o.t === 'caseta'); if (k && k.y !== 101) { m.del(k); m.objs.filter(o => o.x + footOf(o)[0] > k.x && o.x < k.x + 4 && o.y > 99 && o.y < 104 && !o.over).forEach(o => { m.del(o); if (o.pl) for (let r = 1; r < 14; r++) if (m.free(k.x - r, 104, ...footOf(o))) { m.add({ ...o, x: k.x - r, y: 104 }); break; } }); m.add({ ...k, y: 101 }); } // la tienda se separa del mercadillo
    // todo en línea junto a las fachadas (y = 98-99) o al borde del agua: el paseo del medio queda libre
    for (const x of [160, 170, 189, 212]) A('clamp', x, 98);
    A('redes', 142, 99); A('nasas', 146, 99); A('cuerda', 146, 104); // pescadores
    A('ancla', 150, 99); A('carrito', 155, 99); // paseo
    A('pinom', 162, 102); A('pinom', 167, 102); A('catal', 160, 104); // tienda de rarezas
    A('grua', 178, 103); A('cajas', 174, 104, { v: 5 }); // carga, al borde del muelle
    A('cajas', 186, 99, { v: 3 }); A('cajas', 191, 99, { v: 0 }); A('cajas', 196, 99, { v: 1 }); // almacén
    A('varado', 206, 104); A('nasas', 204, 99); A('cajas', 210, 99, { v: 5 }); A('cuerda', 183, 104); // astillero
    for (const [x, y] of [[150, 103], [197, 103], [203, 104]]) A('gaviota', x, y); }

  // plaza nueva de Mitria
  borra(o => o.mt === MTV && (o.x > 122 && o.x < 146 && o.y > 21 && o.y < 31 && !['fountain', 'bld'].includes(o.t) || o.t === 'tree' && o.y === 16));
  { const A = pon({ mt: MTV, pz: 1 }); for (const [x, y] of [[125, 23], [135, 23], [125, 29], [135, 29]]) A('lamp', x, y, { fix: 0 }); A('macizo', 125, 26, { v: 1 }); A('macizo', 133, 26, { v: 1 }); A('seat', 127, 29); A('seat', 132, 29);
    for (const [x, y] of [[128, 22], [132, 22], [138, 22], [141, 22]]) A('pot', x, y); arb(A, 141, 26, 'sakura', { hp: 10 }); A('seat', 140, 28); for (const [x, y] of [[123, 22], [144, 22], [123, 29], [144, 29]]) A('flowerbed', x, y);
    A('carte', 134, 22, { s: 'PLAZA NUEVA. Norte: Ayuntamiento. Este: El Rincón de Pía. Sur: parcelas en venta.' }); }
  borra(o => o.t === 'lamp' && o.x === 105 && o.y === 26); // la campana, sola y a la vista

  // aperos de los huertos
  borra(o => o.mt === MTV && o.x > 236 && o.x < 243 && o.y > 63 && o.y < 76); borra(o => o.x > 236 && o.x < 247 && o.y > 59 && o.y < 77 && (NATU.has(o.t) || o.t === 'tree') && !o.gd);
  { const A = pon({ mt: MTV }); A('cobert', 239, 63); A('barrel', 243, 64, { v: 1 }); A('sack', 244, 64); A('scarecrow', 234, 68); A('well', 240, 71); A('seat', 239, 67); }
  borra(o => o.t === 'tree' && !o.gd && !o.fix && Math.abs(o.x - 23.5) < 6 && o.y > 141 && o.y < 151); // casa del árbol
  borra(o => o.t === 'tree' && !o.gd && o.x > 10 && o.x < 22 && o.y > 16 && o.y < 28); // corral del granero
  despeja(m); m.ch = {};
}

/* ---- mercadillo: solo los jueves ---- */

function mercadillo(m) {
  if (!m || m.w < AW) return; m.objs.filter(o => o.t === 'mstall' || o.mk).forEach(o => m.del(o)); m.ents = m.ents.filter(e => e.k !== 'vend'); const A = (t, x, y, o = {}) => m.free(x, y, ...footOf({ t, ...o })) && m.add({ t, x, y, fix: 1, mk: 1, cz: CITV, ...o });
  if (!jueves()) { A('macizo', 170, 92, { v: 0 }); A('seat', 167, 92); A('seat', 174, 92); A('parasol', 163, 92, { c: '#e8604a' }); A('parasol', 177, 92, { c: '#e8604a' }); return; }
  const sem = Math.floor((G.day - 1) / 7) + G.sea * 4, id = k => MK.findIndex(q => q.id === k), sor = ['m_flor', 'm_joya', 'm_raro'][sem % 3];
  [['m_fruta', 162, 90], ['m_pan', 167, 90], ['m_queso', 172, 90], ['m_verd', 177, 90], ['m_pez', 167, 95], [sor, 172, 95]].forEach(([k, x, y]) => A('mstall', x, y, { v: id(k) }));
  A('globero', 177, 84); tenderos(m);
}
const nextO = nextDay; nextDay = function (f) { nextO(f); mercadillo(G.maps.valle); const d = (G.day - 1) % 7; if (d === 3) msg('Hoy es jueves: hay mercadillo en Puerto Áurea'); else if (d === 2) msg('Mañana, jueves, hay mercadillo en Puerto Áurea'); };

/* ---- Villa Mirador: salón despejado ---- */
const VMV = LAY.vc_mirador; LAY.vc_mirador = [['iwin', 4, 1, W1], ['painting', 7, 1, W1], ['iwin', 10, 1, W1], ['painting', 13, 1, W1], ['iwin', 16, 1, W1],
  ['bed', 1, 3], ['bed', 2, 3], ['nightstand', 3, 3], ['books', 6, 2], ['books', 8, 2], ['kitchen', 12, 2], ['stove', 16, 2],
  ['alf_a', 8, 7, { over: 1 }], ['sofa', 9, 6, chs('#c8505a')], ['rtable', 9, 8, { k: 'te' }], ['armch', 7, 8, chs('#c8505a')], ['armch', 13, 8, chs('#c8505a', 1)],
  ['alf_r', 14, 5, { over: 1 }], ['chairs', 14, 6], ['dtable', 15, 6], ['chairs', 17, 6, { f: 1 }],
  ['acuario', 1, 8], ['piano', 17, 11], ['ptree', 1, 13], ['ptree', 19, 13], ['flamp', 4, 3], ['cat', 5, 11, { c: '#e89a4c' }]];
// si ya la habías comprado con los muebles antiguos: se recoloca y lo que sobra va a tu cofre
function mirador() {
  const m = G.maps.vc_mirador, q = CASAS.find(z => z.id === 'mirador'); if (!m || !miCasa(q)) return; const es = e => m.objs.find(o => o.t === e[0] && o.x === e[1] && o.y === e[2]); if (!['busto', 'armor', 'gramola'].every(t => VMV.some(e => e[0] === t && es(e)))) return;
  const sobra = {}; for (const e of VMV) { const o = es(e); if (o) { m.del(o); (sobra[o.t] = sobra[o.t] || []).push(o); } }
  for (const [t, x, y, o] of LAY.vc_mirador) { const v = sobra[t] && sobra[t].pop(); if (!v) continue; delete v.f; const n = { ...v, x, y, ...o }, [w, h] = footOf(n); let ok = 1; if (!n.over) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (m.at(x + i, y + j)) ok = 0; if (ok) m.add(n); else sobra[t].push(v); } // junto a la pared no vale m.free
  const c = m.objs.find(o => o.t === 'chest'); for (const t in sobra) for (const o of sobra[t]) { if (!ITEMS[t]) continue; const k = c ? c.inv.findIndex(s => !s || s.id === t) : -1; if (k < 0) { for (let y = 4, ok = 0; y < 13 && !ok; y++) for (let x = 1; x < 19; x++) if (m.free(x, y, ...footOf(o))) { m.add({ ...o, x, y }); ok = 1; break; } } else if (c.inv[k]) c.inv[k].n++; else c.inv[k] = { id: t, n: 1 }; }
}

const genO = genValle; genValle = function (s) { const m = genO(s); ordenar(m); mercadillo(m); return m; };
const newO = newGame; newGame = function (a, b) { newO(a, b); mercadillo(G.maps.valle); };
const loadO = load; load = function () { const r = loadO.apply(this, arguments); if (r && G.maps && G.maps.valle) { ordenar(G.maps.valle); mercadillo(G.maps.valle); mirador(); G.maps.valle.ch = {}; } return r; };
