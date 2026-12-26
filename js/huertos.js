'use strict';
/* ===== Huertos municipales: tierra de labor vallada, dos tamaños y los cuatro en uno ===== */

/* ---- medidas: la esquina que da al cruce no se mueve; el grande crece hacia fuera ---- */
const HTAM = { // [x, y, ancho, alto] pequeño y grande
  h1: [[220, 61, 8, 6], [216, 59, 12, 8]], h2: [[220, 68, 8, 6], [216, 68, 12, 8]],
  h3: [[232, 61, 8, 6], [232, 59, 12, 8]], h4: [[232, 68, 8, 6], [232, 68, 12, 8]],
};
const HTODO = [[220, 61, 20, 13], [216, 59, 28, 17]], HCAJA = [215, 58, 30, 19], HCAL = [229, 230]; // unidos, todo el recinto y la calle del medio
const enR = (r, x, y) => x >= r[0] && y >= r[1] && x < r[0] + r[2] && y < r[1] + r[3], deH = id => { const p = P(); return p && p.huer && p.huer[id]; };
const rectH = id => { const e = deH(id); return HTAM[id][e && e.g ? 1 : 0]; }, unidos = () => { const p = P(); return !!(p && p.huni && HUER.every(q => deH(q.id))); };
const zonasH = () => unidos() ? [HTODO[deH('h1').g ? 1 : 0]] : HUER.map(q => rectH(q.id));
const mineU = mine; mine = function (x, y) { if (enR([215, 56, 30, 21], x, y)) return unidos() ? enR(zonasH()[0], x, y) : HUER.some(q => deH(q.id) && enR(rectH(q.id), x, y)); return PARC.some(q => inP(q, x, y) && has('terr', q.id)); };

/* ---- los que nadie alquila los planta el ayuntamiento: Fermín ---- */
const HMUN = 4; HUER.forEach((q, i) => { HUEV[HMUN + i] = { de: 'Fermín', x: [0, 0], y: [], p: [0] }; });
function plantaH(m, i) {
  const [x0, y0, w] = HTAM[HUER[i].id][0], sea = G.sea || 0;
  [0, 1, 3, 4].forEach((d, f) => { for (let x = x0; x < x0 + w; x++) { const y = y0 + d; if (m.at(x, y) || SOLIDG.has(m.gt(x, y))) continue; const o = { t: 'hve', x, y, h: HMUN + i, f, m: x - x0 > 3 ? 1 : 0, fix: 1 }; o.c = queToca(sea, o); o.age = Math.round([.4, 1, .12, .72, 0, 1, .55][(i * 3 + f * 2 + o.m) % 7] * CROPS[o.c].days); fase(o); m.g[m.i(x, y)] = GR.TILL; m.wet[m.i(x, y)] = f & 1; m.add(o); } });
  if (m.free(x0 + w - 1, y0 + 2)) m.add({ t: 'scarecrow', x: x0 + w - 1, y: y0 + 2, fix: 1, hz: 1, he: HMUN + i });
}

/* ---- vallas, tierra, calle y carteles según lo que tengas alquilado ---- */
const NATH = new Set(['tree', 'rock', 'bush', 'weed', 'branch', 'fern', 'flowers', 'stump', 'pebble', 'forage', 'x']);
function cercar(m, nuevo) {
  if (!m || m.w < AW) return; const uno = !nuevo && unidos(), Z = nuevo ? HUER.map(q => HTAM[q.id][0]) : zonasH(), dentro = (x, y) => Z.some(r => enR(r, x, y)), [cx, cy, cw, ch] = HCAJA;
  for (const o of m.objs.filter(o => o.hz && !o.he)) m.del(o);
  HUER.forEach((q, i) => { if (!nuevo && deH(q.id)) for (const o of m.objs.filter(o => o.t === 'hve' && o.h === HMUN + i || o.he === HMUN + i)) { m.del(o); if (o.t === 'hve') m.g[m.i(o.x, o.y)] = GR.DIRT; } });
  const calle = (x, y) => HCAL.includes(x) || y < 58 && x > 224 && x < 229; // enlaza con el camino que baja de la ciudad
  for (let y = cy - 2; y < cy + ch; y++) for (let x = cx; x < cx + cw; x++) {
    const k = m.i(x, y), g = m.g[k], o = m.at(x, y); if (SOLIDG.has(g)) continue; const d = dentro(x, y), c = calle(x, y);
    if (y < cy && !c) continue; if (o && NATH.has(o.t) && !o.pl && !o.fix && (d || c || dentro(x - 1, y) || dentro(x + 1, y) || dentro(x, y - 1) || dentro(x, y + 1) || dentro(x - 1, y + 2) || dentro(x, y + 2) || dentro(x + 1, y - 1))) m.del(o);
    const libreH = !nuevo && !uno && HUER.some(q => !deH(q.id) && enR(HTAM[q.id][0], x, y)); if (o && o.t === 'crop' && (!d || libreH)) m.del(o);
    if (d) { if (g !== GR.TILL && !FLOORB[g] && g !== GR.SLAB && g !== GR.COB) m.g[k] = GR.DIRT; } else if (c) m.g[k] = GR.DIRT; else if (g === GR.TILL || g === GR.DIRT) m.g[k] = 0; if (m.g[k] !== GR.TILL) m.wet[k] = 0; m.hi[k] = 0;
  }
  const A = (t, x, y, o = {}) => { const n = { t, x, y, fix: 1, hz: 1, ...o }, [w, h] = footOf(n); for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) { const q = m.at(i, j); if (q && NATH.has(q.t) && !q.pl && !q.fix) m.del(q); } if (m.free(x, y, w, h)) m.add(n); };
  // carteles en la valla de fuera; farolas en el cruce o en las cuatro puertas del huerto unido
  HUER.forEach((q, i) => { const r = uno ? Z[0] : Z[i], x = i < 2 ? 226 : 232, y = i & 1 ? r[1] + r[3] : r[1] - 1; A('parc', x, y, { pid: q.id, hu: 1 }); });
  for (const [x, y] of uno ? [[228, Z[0][1] - 1], [231, Z[0][1] - 1], [228, Z[0][1] + Z[0][3]], [231, Z[0][1] + Z[0][3]]] : [[228, 67], [231, 67]]) A('lamp', x, y);
  Z.forEach((r, i) => { const a = r[0] - 1, b = r[1] - 1, c = r[0] + r[2], d = r[1] + r[3], hueco = (x, y) => dentro(x, y) || (uno ? HCAL.includes(x) : (x === 228 || x === 231) && [r[1] + (i & 1 ? 2 : r[3] - 4), r[1] + (i & 1 ? 3 : r[3] - 3)].includes(y)); const F = (x, y) => { if (!hueco(x, y)) A('fence', x, y); }; for (let x = a; x <= c; x++) { F(x, b); F(x, d); } for (let y = b + 1; y < d; y++) { F(a, y); F(c, y); } });
  // rincón de aperos, al norte, despejado para que los árboles no lo tapen
  for (const o of m.objs.filter(o => NATH.has(o.t) && !o.pl && !o.fix && enR(o.t === 'tree' ? [230, 52, 16, 7] : [232, 53, 12, 4], o.x, o.y))) m.del(o);
  for (const [t, x, y, o] of [['cobert', 233, 54], ['barrel', 236, 55, { v: 1 }], ['sack', 237, 55], ['well', 239, 54], ['seat', 242, 55], ['lamp', 231, 56]]) A(t, x, y, o);
  HUER.forEach((q, i) => { if ((nuevo || !deH(q.id)) && !m.objs.some(o => o.t === 'hve' && o.h === HMUN + i)) plantaH(m, i); }); m.ch = {};
}
/* partidas de antes: lo plantado se muda con su huerto y se retiran los aperos viejos */
function mudaH(m) {
  if (!m || m.w < AW || m.objs.some(o => o.hz)) return; const L = [];
  for (const q of HUER) if (deH(q.id)) { const [nx, ny] = HTAM[q.id][0]; for (let j = 0; j < q.h; j++) for (let i = 0; i < q.w; i++) { const k = m.i(q.x + i, q.y + j), o = m.at(q.x + i, q.y + j), mio = o && (o.pl || o.t === 'crop' || o.t === 'chest'); if (mio && (o.x !== q.x + i || o.y !== q.y + j)) continue; if (m.g[k] === GR.TILL || mio) L.push({ x: nx + i, y: ny + j, g: m.g[k], w: m.wet[k], o: mio ? o : null }); } }
  for (const e of L) if (e.o) m.del(e.o);
  for (const o of m.objs.filter(o => !o.pl && o.x > 214 && o.x < 246 && o.y > 55 && o.y < 78 && (['cobert', 'barrel', 'sack', 'well', 'seat', 'scarecrow', 'lamp'].includes(o.t) || o.t === 'parc'))) m.del(o);
  for (const q of HUER) for (let j = 0; j < q.h; j++) for (let i = 0; i < q.w; i++) { const k = m.i(q.x + i, q.y + j); if (m.g[k] === GR.TILL) { m.g[k] = 0; m.wet[k] = 0; } }
  for (const e of L) { const k = m.i(e.x, e.y), q = m.at(e.x, e.y); if (q && NATH.has(q.t) && !q.pl) m.del(q); m.g[k] = e.g === GR.TILL ? GR.TILL : GR.DIRT; m.wet[k] = e.w; if (e.o) { const n = { ...e.o, x: e.x, y: e.y }, [w, h] = footOf(n); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const z = m.at(e.x + i, e.y + j); if (z && NATH.has(z.t) && !z.pl) m.del(z); } m.add(n); } }
  cercar(m);
}
const genUer = genValle; genValle = function (s) { const m = genUer(s); for (const o of m.objs.filter(o => !o.pl && o.x > 214 && o.x < 246 && o.y > 55 && o.y < 78 && ['cobert', 'barrel', 'sack', 'well', 'seat', 'scarecrow', 'lamp', 'parc'].includes(o.t))) m.del(o); cercar(m, 1); return m; };
const loadUer = load; load = function () { const r = loadUer.apply(this, arguments); if (r && G.maps && G.maps.valle) mudaH(G.maps.valle); return r; };
const spawnU = dailySpawn; dailySpawn = function () { const v = G.maps.valle, S = new Set(v.objs), r = spawnU.apply(this, arguments); for (const o of v.objs.slice()) if (!S.has(o) && !o.pl && NATH.has(o.t) && enR([215, 53, 30, 24], o.x, o.y)) v.del(o); return r; };
dropH = function (q) { const p = P(); delete p.huer[q.id]; p.huni = 0; const m = G.maps.valle, r = HTAM[q.id][0]; for (let y = r[1]; y < r[1] + r[3]; y++) for (let x = r[0]; x < r[0] + r[2]; x++) { const o = m.at(x, y); if (o && o.t === 'crop') m.del(o); } cercar(m); };
const toolU = toolHit; toolHit = function (id, tx, ty) { const m = G.map, o = m && m.at(tx, ty); if (o && o.t === 'hve' && o.h >= HMUN && ['hoe', 'shovel', 'axe', 'pick'].includes(id)) return msg('Este huerto lo cuida Fermín hasta que alguien lo alquile.'); return toolU(id, tx, ty); };

/* ---- tierra de labor: parda, con surcos y terrones ---- */
const tierraP = v => { const p = new Pix(16, 16); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const s = y % 8, n = hash(x + v * 16, y, 71); p.set(x, y, s === 7 ? '#7d4c30' : s === 6 ? '#8f5a38' : s === 0 ? '#bd8257' : n > .93 ? '#c99368' : n < .07 ? '#8f5a38' : s < 3 ? '#b0754c' : '#a56b44'); } return p; }, tierraH = v => memo('tierraH' + v, () => tierraP(v).cv());
// cavada: caballones oscuros con borde; regada, más oscura todavía. b: lados sin cavar (arriba, derecha, abajo, izquierda)
const cavadaH = (v, w, b) => memo(['cavadaH', v, w, b].join(), () => {
  const p = new Pix(16, 16), [l, a, d, k] = w ? ['#6e4a40', '#573630', '#462a28', '#321c1e'] : ['#a0683f', '#855031', '#6c3f29', '#4e2b20']; p.blit(tierraP(v), 0, 0);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const e = [b & 1 ? y : 9, b & 2 ? 15 - x : 9, b & 4 ? 15 - y : 9, b & 8 ? x : 9], m = Math.min(...e), esq = [[0, 3], [0, 1], [2, 3], [2, 1]].some(([i, j]) => e[i] + e[j] < 4); if (m < 1 || esq) continue;
    const s = y % 8, n = hash(x + v * 16, y, 73); p.set(x, y, m < 2 ? k : s === 7 || s === 0 ? k : s === 6 ? d : s === 2 ? l : n > .92 ? l : n < .08 ? d : a);
  } return p.cv();
});
const chunkUer = chunkG; chunkG = function* (m, cx, cy) {
  const cv = yield* chunkUer(m, cx, cy); if (m.id !== 'valle') return cv; const x0 = cx * 16, y0 = cy * 16; if (x0 > 246 || x0 + 16 < 215 || y0 > 78 || y0 + 16 < 57) return cv; const g = cv.getContext('2d'), Z = zonasH();
  for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) {
    const x = x0 + i, y = y0 + j, c = m.in(x, y) && m.gt(x, y), v = x * 3 + y * 5 & 3; if (c !== GR.DIRT && c !== GR.TILL || !Z.some(r => enR(r, x, y))) continue;
    const no = (a, b) => m.gt(a, b) !== GR.TILL; g.drawImage(c === GR.DIRT ? tierraH(v) : cavadaH(v, m.wet[m.i(x, y)] ? 1 : 0, (no(x, y - 1) ? 1 : 0) | (no(x + 1, y) ? 2 : 0) | (no(x, y + 1) ? 4 : 0) | (no(x - 1, y) ? 8 : 0)), i * 16, j * 16);
  } return cv;
};

/* ---- la ventanilla: pequeño, grande, ampliar, dejar y unir ---- */
const casH = r => `${r[2]}×${r[3]}`;
W.huer = function (u) {
  const w = 330, h = 204, x = VW - w >> 1, y = (VH - h >> 1) - 6, p = P(), v = G.maps.valle; panel(x, y, w, h, 'Huertos de alquiler · ' + ayA, 'coin2'); if (!G.ui) return; p.huer = p.huer || {}; const uno = unidos(), seguro = (k, t, fn) => { sfx('click'); if (u.seg === k) { u.seg = 0; fn(); } else { u.seg = k; msg(t); } };
  T(`Pequeño: ${RENTA} de oro al día · Grande: ${RENTA * 2} de oro al día`, x + w / 2, y + 23, UI.ink, { al: 'c' });
  HUER.forEach((q, i) => {
    const yy = y + 35 + i * 25, H = p.huer[q.id], nm = q.n.split(' ·')[0], bx = x + w - 10; rr(x + 6, yy, w - 12, 22, H ? '#d8f0c4' : '#fff6e4', '#b88a9a'); T(q.n, x + 12, yy + 3, UI.ink);
    T(H ? H.debt ? `Debes ${H.debt * cuotaH(H)} de oro` : `Tuyo · ${H.g ? 'grande' : 'pequeño'} · ${casH(rectH(q.id))}` : 'Libre', x + 12, yy + 12, H && H.debt ? '#c83a3a' : UI.soft);
    const alq = g => payTo(RENTA * (g ? 2 : 1), `Alquiler ${nm} · ${ayA}`, () => { p.huer[q.id] = { debt: 0, g }; cercar(v); msg('Huerto limpio y listo: cava con la azada, siembra y riega cada día. Hay un pozo al norte.'); });
    if (!H) { if (btn(bx - 154, yy + 4, 75, 14, `${casH(HTAM[q.id][0])} · ${RENTA} o`, { off: p.gold < RENTA })) alq(0); if (btn(bx - 76, yy + 4, 75, 14, `${casH(HTAM[q.id][1])} · ${RENTA * 2} o`, { off: p.gold < RENTA * 2, c: '#ffe08a' })) alq(1); return; }
    if (!H.g && !uno && btn(bx - 154, yy + 4, 75, 14, `Ampliar · ${RENTA} o`, { off: p.gold < RENTA, c: '#ffe08a' })) payTo(RENTA, `Ampliación ${nm} · ${ayA}`, () => { H.g = 1; cercar(v); msg('Ampliado. Desde mañana, 30 de oro al día.'); });
    if (btn(bx - 76, yy + 4, 75, 14, u.seg === q.id ? '¿Seguro?' : 'Dejarlo')) seguro(q.id, 'Perderás lo plantado. Pulsa otra vez para confirmar.', () => dropH(q));
  });
  const n = HUER.filter(q => p.huer[q.id]), igual = n.length === 4 && n.every(q => !p.huer[q.id].g === !p.huer.h1.g), by = y + 138;
  rr(x + 6, by, w - 12, 25, uno ? '#d8f0c4' : '#fff6e4', '#b88a9a'); T(uno ? 'Los cuatro están unidos' : 'Unir los cuatro en uno', x + 12, by + 4, UI.ink); T(uno ? `Un solo huerto de ${casH(zonasH()[0])}` : n.length < 4 ? `Alquila los cuatro. Llevas ${n.length}.` : igual ? `Quedará de ${casH(HTODO[p.huer.h1.g ? 1 : 0])}, sin pagar más` : 'Tienen que ser del mismo tamaño', x + 12, by + 14, UI.soft);
  if (uno) { if (btn(x + w - 86, by + 5, 75, 15, u.seg === 'uno' ? '¿Seguro?' : 'Separar')) seguro('uno', 'Perderás lo plantado en la calle y entre los huertos. Pulsa otra vez.', () => { p.huni = 0; cercar(v); }); }
  else if (btn(x + w - 86, by + 5, 75, 15, 'Unir', { off: !igual, c: '#9ae8a8' })) { p.huni = 1; cercar(v); sfx('level'); msg('Fuera vallas: ahora es un solo huerto.'); }
  T(`Están al este de la ciudad. Tras ${IMPAGO} días sin pagar, se pierden.`, x + w / 2, y + h - 34, UI.soft, { al: 'c' }); T(`Tienes ${p.gold} de oro`, x + w / 2, y + h - 21, '#a8701a', { al: 'c' });
};
const parcU = XACT.parc; XACT.parc = function (o) { if (!o.hu) return parcU(o); const q = HUER.find(z => z.id === o.pid), H = deH(o.pid); say(q.n, [H ? unidos() ? 'Los cuatro huertos son uno, y es tuyo.' : `Tu huerto, de ${casH(rectH(o.pid))}. Usa la azada para labrar y planta lo que quieras.` : `Se alquila en el Ayuntamiento de Puerto Áurea: ${RENTA} de oro al día el pequeño y ${RENTA * 2} el grande.`]); };
NPCS.fermin.say = NPCS.fermin.say.map(s => s.startsWith('Quince monedas') ? 'Quince monedas el pequeño, treinta el grande. Ni una más ni una menos.' : s); NPCS.fermin.say.push('Si alquilas los cuatro, quito las vallas y te queda uno enorme.');
