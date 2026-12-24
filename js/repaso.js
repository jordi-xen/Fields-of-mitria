'use strict';
/* ===== Repaso: decoración solo dentro de casa, los encargos de la reina en el libro y puesta al día de las partidas ===== */

/* ---- fuera de casa solo se colocan cosas de campo y de granja ---- */
const DE_CAMPO = new Set(['campfire', 'torch', 'bench', 'chest', 'furnace', 'tent', 'raincol', 'lamp', 'slantern', 'scarecrow', 'sprinkler', 'sprinkler2', 'beehive', 'preserves', 'trough', 'fence', 'wfence', 'wall', 'p_stone', 'p_cobble', 'p_dirt']);
const enCasa = m => !!m && (['house', 'house_2'].includes(m.id) || m.id.startsWith('vc_'));
const canPRe = canPlace; canPlace = function (id, x, y) { return !enCasa(G.map) && !DE_CAMPO.has(id) ? false : canPRe(id, x, y); };
const placeRe = place; place = function (id, x, y) { if (!enCasa(G.map) && !DE_CAMPO.has(id)) { msg('La decoración solo se puede poner dentro de tu casa', id); return sfx('no'); } return placeRe.apply(this, arguments); };

/* ---- la reina Aldara: sus encargos son una misión del libro ---- */
const DONDE = { hojad: ['6 hojas doradas', 'en la Arboleda Dorada', 330, 130], datil: ['5 dátiles', 'en el Desierto de Ámbar', 446, 156], loto: ['5 flores de loto', 'junto al Lago Espejo y en el Pantano Susurro', 212, 248], azufre: ['6 trozos de azufre', 'en la Sierra Ceniza', 424, 246], escar: ['8 cristales de escarcha', 'por las Tierras Blancas', 330, 47] };
QDEF.reina = { id: 'reina', t: 'Los encargos de la reina', quien: 'Aldara', intro: [], r: {}, st: ENC.map(([id, n]) => ({ k: 'reina', id, n, d: `Lleva ${DONDE[id][0]} a la reina Aldara, en su castillo. Los hay ${DONDE[id][1]}`.replace(/(hojas|flores)(.*)Los hay/, '$1$2Las hay') })) }; SIDEQ.push('reina');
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
const loadRe = load; load = function () {
  const r = loadRe.apply(this, arguments); if (!r) return r; const p = P(), m = G.maps.valle; if (p.fl.repaso !== 1) { repasa(m, p); p.fl.repaso = 1; }
  if (p.fl.reina > 0) apuntaReina(1);
  if (G.map === m && m.solid(p.x >> 4, p.y - 3 >> 4)) for (let d = 1, ok = 0; d < 30 && !ok; d++) for (let j = -d; j <= d && !ok; j++) for (let i = -d; i <= d && !ok; i++) if (!m.solid((p.x >> 4) + i, (p.y - 3 >> 4) + j)) { p.x = ((p.x >> 4) + i) * 16 + 8; p.y = ((p.y - 3 >> 4) + j) * 16 + 12; ok = 1; }
  return r;
};
const newRe = newGame; newGame = function (...a) { const r = newRe(...a); if (P()) P().fl.repaso = 1; return r; };
