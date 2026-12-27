'use strict';
/* ===== Bloc de notas: cada moneda que entra o sale queda apuntada con su motivo ===== */
const LG = { lab: '', ic: '', it: '', pops: [] }, LOGMAX = 240;

/* Dónde está quien juega, dicho en cristiano */
function placeN() {
  const m = G.map, p = P(); if (!m) return 'Mitria'; if (m.id !== 'valle') return m.name || { house: 'casa', cave: `la cueva, nivel ${m.lv}`, linde: 'la Linde' }[m.id] || (Object.values(BLD).find(b => b.in === m.id) || {}).name || 'Mitria';
  const x = p.x >> 4, y = p.y >> 4, r = regAt(x, y); if (r) return r[1]; return x < 66 && y < 57 ? 'la granja' : y > 78 ? 'la playa' : isTown(p.x, p.y) || x > 78 && y < 46 ? 'Mitria' : x < 66 ? 'el bosque' : 'el valle';
}
/* Ejecuta fn y atribuye a «lab» el oro que se mueva mientras tanto */
function withLab(lab, fn, ic = '') { const a = LG.lab, b = LG.ic; LG.lab = lab; LG.ic = ic; try { return fn(); } finally { LG.lab = a; LG.ic = b; } }
function logGold(d) {
  const p = P(); if (!p || !d) return; p.log = p.log || []; p.lt = p.lt || { i: 0, g: 0 };
  const l = (typeof LG.lab === 'function' ? LG.lab(d) : LG.lab) || (d > 0 ? 'Encontrado en ' : 'Gasto en ') + placeN(), s = d > 0 ? 1 : -1, L = p.log;
  p.lt[d > 0 ? 'i' : 'g'] += Math.abs(d);
  const k = L.findIndex((e, i) => i < 14 && e.l === l && e.d === G.day && e.s === G.sea && e.y === G.year && Math.sign(e.n) === s), e = k >= 0 ? L.splice(k, 1)[0] : { l, d: G.day, s: G.sea, y: G.year, n: 0, c: 0 };
  e.n += d; e.c++; if (LG.ic) e.i = LG.ic; L.unshift(e); if (L.length > LOGMAX) L.length = LOGMAX;
  const q = LG.pops[0]; if (q && q.t > 1.5 && Math.sign(q.n) === s) { q.n += d; q.t = 2.2; } else LG.pops.unshift({ n: d, t: 2.2 }); if (LG.pops.length > 4) LG.pops.length = 4;
}
/* El oro pasa a ser una propiedad vigilada; se guarda igual que antes */
function bindGold() {
  const p = P(); if (!p) return; const D = Object.getOwnPropertyDescriptor(p, 'gold'); if (D && D.get) return; let v = Math.round(+p.gold || 0);
  Object.defineProperty(p, 'gold', { enumerable: true, configurable: true, get: () => v, set(n) { n = Math.round(+n || 0); const d = n - v; v = n; if (d && G.p === p) logGold(d); } });
}
const newGameL = newGame; newGame = function (...a) { const r = newGameL(...a); LG.pops = []; bindGold(); return r; };
const loadL = load; load = function () { const r = loadL(); if (r) { LG.pops = []; bindGold(); } return r; };

/* ---- motivos ---- */
const itN = id => (ITEMS[id] || {}).name || '';
const giveLg = give; give = function (id, n, q) { if (id !== 'gold') LG.it = id; return giveLg(id, n, q); };
const wrapW = (k, f) => { const g = W[k]; W[k] = function (u) { return withLab(f(u), () => g.call(W, u)); }; };
const shopNm = u => ({ shop: 'Tienda de Brisa', inn: 'Posada La Olla', nilo: 'Aparejos de Nilo' })[u.shop] || (XSHOP[u.shop] || {}).n || 'Tienda';
wrapW('shop', u => d => d < 0 ? `${itN(LG.it)} · ${shopNm(u)}` : `Venta de ${itN(LG.sold)} · ${shopNm(u)}`);
wrapW('smith', () => 'Mejora de herramienta · Forja'); wrapW('museum', () => 'Premio del museo'); wrapW('board', () => 'Encargo del tablón'); wrapW('animals', () => 'Animales de Olmo'); wrapW('creative', () => 'Modo creativo');
const labF = (f, l) => function (...a) { return withLab(typeof l === 'function' ? l(...a) : l, () => f.apply(this, a)); };
nextDay = labF(nextDay, 'Caja de envíos'); revive = labF(revive, 'Rescate: te trajeron a casa'); hitMon = labF(hitMon, () => 'Botín de criaturas · ' + placeN()); smash = labF(smash, () => 'Barriles rotos · ' + placeN());
csStep = labF(csStep, 'Regalo de la historia'); qFinish = labF(qFinish, id => 'Misión: ' + ((QDEF[id] || {}).t || '')); wingRewards = labF(wingRewards, 'Sala completa · Gran Museo');
for (const [k, l] of [['xchest', () => 'Cofre en ' + placeN()], ['gnomo', 'Los doce gnomos viajeros']]) XACT[k] = labF(XACT[k], l);
const interactL = interact; interact = function (s) { const o = G.map.at(...tileT()); return withLab(o && o.t === 'tchest' ? 'Cofre en ' + placeN() : '', () => interactL(s)); };

/* ---- la libreta ---- */
TABS.push(['notas', 'Bloc de notas', 'coin2']); TABC.push('#ffe9a0');
const stamps = e => `${e.d} ${SEASONS[e.s].slice(0, 3).toLowerCase()}`;
const money = n => (n > 0 ? '+' : '-') + Math.abs(n);
M.notas = function (x, y, w, h, u) {
  const p = P(), L = p.log || [], f = u.nf || 0, V = L.filter(e => !f || (f === 1 ? e.n > 0 : e.n < 0)), N = 9, pn = Math.max(1, Math.ceil(V.length / N)), pg = u.np = clamp(u.np || 0, 0, pn - 1);
  const T0 = L.filter(e => e.d === G.day && e.s === G.sea && e.y === G.year), a = T0.reduce((s, e) => s + Math.max(0, e.n), 0), b = T0.reduce((s, e) => s + Math.min(0, e.n), 0);
  // papel: hoja rayada, margen y espiral
  F(x + 3, y + 3, w - 2, h - 2, '#0003'); rr(x, y, w, h, '#fffbea', '#6a4a3a'); F(x + 1, y + 1, 12, h - 2, '#f4e6c4'); F(x + 45, y + 24, 1, h - 42, '#f0a0a0');
  for (let i = 0; i < 12; i++) { const yy = y + 8 + i * 13; F(x + 5, yy, 5, 5, '#6a4a3a'); F(x - 3, yy + 1, 11, 3, '#8a94a8'); F(x - 3, yy + 1, 11, 1, '#e0e8f0'); }
  ['Todo', 'Ingresos', 'Gastos'].forEach((s, i) => { if (btn(x + 18 + i * 52, y + 5, 50, 14, s, { c: f === i ? ['#ffe08a', '#b8ecb0', '#ffc0b0'][i] : 0 })) { u.nf = i; u.np = 0; } });
  X.drawImage(icon('coin2'), x + w - 17, y + 4); T(p.gold, x + w - 19, y + 8, '#a8701a', { al: 'r' });
  for (let i = 0; i < N; i++) {
    const yy = y + 25 + i * 13, e = V[pg * N + i]; F(x + 14, yy + 11, w - 18, 1, '#cfe0ee'); if (!e) continue; const pos = e.n > 0, nw = V[pg * N + i - 1], same = nw && nw.d === e.d && nw.s === e.s && nw.y === e.y;
    if (!same) T(stamps(e), x + 17, yy + 2, UI.soft); F(x + 49, yy + 3, 5, 5, pos ? '#4fae5a' : '#e0584a'); F(x + 50, yy + 5, 3, 1, '#fff'); if (pos) F(x + 51, yy + 4, 1, 3, '#fff');
    const st = e.l + (e.c > 1 ? ` ×${e.c}` : ''); T(cutS(st, w - 106), x + 58, yy + 2, UI.ink); T(money(e.n), x + w - 6, yy + 2, pos ? '#2f8a4a' : '#c83a3a', { al: 'r' }); if (inR(x + 14, yy, w - 18, 12)) tip = [e.l, `${e.d} de ${SEASONS[e.s].toLowerCase()} · Noche ${PAR.noches({ d: e.d, s: e.s, a: e.y || 1 })}`, e.c > 1 ? `${e.c} movimientos` : '', '', ''];
  }
  if (!V.length) T('Aún no hay nada apuntado.', x + w / 2 + 6, y + 70, UI.soft, { al: 'c' });
  F(x + 14, y + h - 18, w - 18, 1, '#d8b890'); T('Hoy', x + 17, y + h - 13, UI.ink, { max: 21 }); T('+' + a, x + 40, y + h - 13, '#2f8a4a'); T(b ? money(b) : '-0', x + 78, y + h - 13, '#c83a3a'); T(`= ${a + b >= 0 ? '+' : '-'}${Math.abs(a + b)}`, x + 114, y + h - 13, UI.ink);
  if (btn(x + w - 66, y + h - 16, 15, 13, '<', { off: !pg })) u.np = pg - 1; T(`${pg + 1}/${pn}`, x + w - 34, y + h - 13, UI.soft, { al: 'c' }); if (btn(x + w - 18, y + h - 16, 15, 13, '>', { off: pg + 1 >= pn })) u.np = pg + 1;
};
/* avisos junto al contador de monedas */
const hudL = hud; hud = function () {
  hudL(); LG.pops.forEach((q, i) => { X.globalAlpha = Math.min(1, q.t); const s = money(q.n), w = textW(s) + 10, x = VW - 118 - w, y = 44 + i * 13 - Math.max(0, q.t - 2) * 20; rr(x, y, w, 12, q.n > 0 ? '#d8f8c8' : '#ffd8d0', '#0d0912'); T(s, x + w / 2, y + 3, q.n > 0 ? '#2f7a3a' : '#c0303a', { al: 'c' }); X.globalAlpha = 1; });
};
const updateL = update; update = function (dt) { for (const q of LG.pops) q.t -= dt; LG.pops = LG.pops.filter(q => q.t > 0); return updateL(dt); };
