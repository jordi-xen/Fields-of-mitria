'use strict';
/* ===== Repaso: decoración solo dentro de casa, los encargos de la reina en el libro y puesta al día de las partidas ===== */

/* ---- fuera de casa solo se colocan cosas de campo y de granja ---- */
const DE_CAMPO = new Set(['campfire', 'torch', 'bench', 'chest', 'furnace', 'tent', 'raincol', 'lamp', 'slantern', 'scarecrow', 'sprinkler', 'sprinkler2', 'beehive', 'preserves', 'trough', 'fence', 'wfence', 'wall', 'p_stone', 'p_cobble', 'p_dirt']);
const enCasa = m => !!m && (['house', 'house_2'].includes(m.id) || m.id.startsWith('vc_'));
const canPRe = canPlace; canPlace = function (id, x, y) { return !enCasa(G.map) && !DE_CAMPO.has(id) ? false : canPRe(id, x, y); };
const placeRe = place; place = function (id, x, y) { if (!enCasa(G.map) && !DE_CAMPO.has(id)) { msg('La decoración solo se puede poner dentro de tu casa', id); return sfx('no'); } return placeRe.apply(this, arguments); };

/* ---- la reina Aldara: sus encargos son una misión del libro ---- */
const DONDE = { hojad: ['6 hojas doradas', 'en la Arboleda Dorada', 330, 130], datil: ['5 moras de luna', 'en la Marca Sombría', 446, 156], loto: ['5 flores de loto', 'junto al Lago Espejo y en el Pantano Susurro', 212, 248], azufre: ['6 trozos de azufre', 'en la Sierra Ceniza', 424, 246], escar: ['8 cristales de escarcha', 'por las Tierras Blancas', 330, 47] };
QDEF.reina = { id: 'reina', t: 'Los encargos de la reina', quien: 'Aldara', intro: [], r: {}, st: ENC.map(([id, n]) => ({ k: 'reina', id, n, d: `Lleva ${DONDE[id][0]} a la reina Aldara, en su castillo. Los hay ${DONDE[id][1]}`.replace(/(hojas|flores|moras)(.*)Los hay/, '$1$2Las hay') })) }; SIDEQ.push('reina');
const progRe = qProg; qProg = function (id) { const s = qStepOf(id); return s && s.k === 'reina' ? [Math.min(s.n, count(s.id)), s.n] : progRe(id); };
const targRe = qTargets; qTargets = function (id) { const s = qStepOf(id); if (!s || s.k !== 'reina') return targRe(id); if (count(s.id) >= s.n) return [{ map: 'castillo', x: 10 * 16 + 8, y: 6 * 16 + 12 }]; const [, , x, y] = DONDE[s.id]; return [{ map: 'valle', x: x * 16 + 8, y: y * 16 + 12 }]; };
function apuntaReina(calla) { const p = P(), k = p.fl.reina || 0; if (k >= ENC.length || p.qa.reina || p.qd.reina) return; p.qa.reina = { s: k, b: { d: {} }, t: 0, lock: 0 }; if (!p.qt || !p.qa[p.qt]) p.qt = 'reina'; if (!calla) { G.banner = { s: QDEF.reina.t, u: 'Nueva misión secundaria en el libro', t: 3.5 }; sfx('open'); } }
const reinaRe = XACT.reina; XACT.reina = function (o) { apuntaReina(); return reinaRe(o); };
const tickRe = qTick; qTick = function (dt) { const p = P(), a = p.qa.reina, k = p.fl.reina || 0; if (a && !G.ui && !G.dlg && !G.cs && a.s !== k) { if (k >= ENC.length) { a.s = ENC.length - 1; qFinish('reina'); } else { a.s = k; a.b = { d: {} }; } } return tickRe(dt); };

/* ---- partidas ya empezadas: terreno nuevo en las regiones de fuera; lo que puso el jugador se queda ---- */
function repasa(m, p) {
  if (m.w < MUW) return; const n = genValle(G.seed), mio = o => o.pl || o.t === 'crop' || o.t === 'tree' && o.pl, fuera = o => enMundo(o.x, o.y), tuyos = m.objs.filter(o => fuera(o) && mio(o)); m.objs.filter(fuera).forEach(o => m.del(o));
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (enMundo(x, y)) { const i = m.i(x, y), lab = m.g[i] === GR.TILL && tuyos.some(o => o.x === x && o.y === y); m.zone[i] = n.zone[i]; m.hi[i] = n.hi[i]; if (!lab) m.g[i] = n.g[i]; else m.hi[i] = 0; }
  for (const o of tuyos) { const [w, h] = footOf(o); for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) if (m.in(o.x + a, o.y + b)) { const i = m.i(o.x + a, o.y + b); if (SOLIDG.has(m.g[i]) || m.hi[i]) { m.g[i] = 0; m.hi[i] = 0; } } m.add(o); }
  for (const o of n.objs) if (fuera(o) && !mio(o)) { const [w, h] = footOf(o); let ok = 1; for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) if (m.in(o.x + a, o.y + b) && m.at(o.x + a, o.y + b)) ok = 0; if (ok || o.over) m.add({ ...o }); }
  m.warps = m.warps.filter(q => !enMundo(q.x, q.y)).concat(n.warps.filter(q => enMundo(q.x, q.y))); m.ch = {}; m.fg = null; barandas(m);
}
/* lo que cambia en el valle de siempre: caminos torcidos, muelles despejados y el parque de la Loma */
/* farolas, bolardos y leña que quedaban escondidos detrás de un edificio */
const TAPADOS = [['lamp', 18, 60], ['lamp', 128, 15], ['lamp', 137, 15], ['lamp', 58, 48], ['logs', 9, 52], ['lamp', 141, 60], ['bolardo', 144, 105], ['bolardo', 148, 105], ['cuerda', 146, 104], ...[66, 77, 80, 90, 95].map(y => ['bolardo', 203, y])];
function destapa(m) { for (const [t, x, y] of TAPADOS) { const o = m.objs.find(q => q.t === t && q.x === x && q.y === y && !q.pl); if (o) m.del(o); } return m; }
const valleTap = genValle; genValle = function (...a) { const m = valleTap(...a); if (m.w >= AW) { caminos(m); plazaM(m); } return destapa(m); }; // la partida nueva sale igual de ordenada que una cargada
// plaza de Mitria: las farolas de la derecha (las pide la misión de las luces), un banco a cada lado y ninguna copa encima
function plazaM(m) {
  m.objs.filter(o => o.t === 'tree' && !o.pl && !o.gd && o.x > 90 && o.x < 108 && o.y > 33 && o.y < 41).forEach(o => m.del(o));
  const A = (t, x, y) => { if (m.objs.some(o => o.t === t && o.x === x && o.y === y)) return; const o = m.at(x, y); if (o && !o.pl && !o.fix) m.del(o); if (m.free(x, y, ...footOf({ t }))) m.add({ t, x, y, fix: 1 }); };
  QDEF.m5.st[0].at[1][2] = 26; m.objs.filter(o => o.t === 'tree' && !o.pl && o.x === 131 && o.y === 45).forEach(o => m.del(o)); A('lamp', 105, 25); A('lamp', 105, 36); A('seat', 94, 27);
}
function repasaValle(m) {
  destapa(m);
  const n = genValle(G.seed), NATV = new Set(['tree', 'rock', 'bush', 'weed', 'branch', 'fern', 'flowers', 'stump', 'pebble', 'forage', 'glow', 'palm']);
  for (const [x0, y0, x1, y1] of [[0, 96, 62, 159], [44, 57, 100, 82], [6, 57, 24, 72]]) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = m.i(x, y), a = m.g[i], b = n.g[i], o = m.at(x, y); if (a === b || a > 1 || b > 1 || o && (o.pl || !NATV.has(o.t))) continue; if (o && b === 1) m.del(o); m.g[i] = b; }
  const mov = t => { const a = m.objs.find(o => o.t === t && !enMundo(o.x, o.y)), b = n.objs.find(o => o.t === t && !enMundo(o.x, o.y)); if (a && b && (a.x !== b.x || a.y !== b.y)) { const [w, h] = footOf(b); m.del(a); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const z = m.at(b.x + i, b.y + j); if (z && !z.pl) m.del(z); } m.add({ ...a, x: b.x, y: b.y }); } }; mov('skullr');
  for (const o of m.objs.filter(o => o.t === 'palm' && !o.pl && !enMundo(o.x, o.y))) { let k = 0; for (let j = -5; j < 3; j++) for (let i = -3; i < 4; i++) if (m.gt(o.x + i, o.y + j) === GR.BRIDGE) k = 1; if (k) m.del(o); }
  if (m.objs.some(o => o.zc === 'loma')) { m.objs.filter(o => o.zc === 'loma').forEach(o => m.del(o)); comunes(m); } m.ch = {};
}
const loadRe = load; load = function () {
  const r = loadRe.apply(this, arguments); if (!r) return r; const p = P(), m = G.maps.valle; if (p.fl.repaso !== 2) { repasa(m, p); repasaValle(m); p.fl.repaso = 2; } plazaM(m);
  if (p.fl.reina > 0) apuntaReina(1);
  if (G.map === m && m.solid(p.x >> 4, p.y - 3 >> 4)) for (let d = 1, ok = 0; d < 30 && !ok; d++) for (let j = -d; j <= d && !ok; j++) for (let i = -d; i <= d && !ok; i++) if (!m.solid((p.x >> 4) + i, (p.y - 3 >> 4) + j)) { p.x = ((p.x >> 4) + i) * 16 + 8; p.y = ((p.y - 3 >> 4) + j) * 16 + 12; ok = 1; }
  return r;
};
const newRe = newGame; newGame = function (...a) { const r = newRe(...a); if (P()) P().fl.repaso = 2; return r; };
