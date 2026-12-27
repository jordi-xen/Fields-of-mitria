'use strict';
/* ===== De noche: las tiendas cierran, sus dueños se van a casa y las farolas alumbran de verdad. También la noria y la boca de riego ===== */

/* ---- horario: de 8:00 a 20:00 ---- */
const ABRE = 8, CIERRA = 20, NEGOCIO = { shop: 'La tienda de Brisa', smith: 'La herrería', museum: 'El museo', gmuseum: 'El Gran Museo', cbib: 'La biblioteca', ccafe: 'La Gaviota', cbaz: 'El bazar', clon: 'La lonja', cluxe: 'Maison Octavio', cinmo: 'Correos', cobra: 'Ladrillo & Hijas', cayt: 'El ayuntamiento', mayt: 'El ayuntamiento', mdeco: 'El Rincón de Pía' };
const deNoche = () => { const h = G.min / 60; return h < ABRE || h >= CIERRA; };
// una misión en marcha dentro de un local, o contrarreloj con su dueño, mantiene la puerta abierta
const pasoCon = id => Object.keys(P().qa).some(q => { const s = qStepOf(q); return s && s.T && (s.n === id || s.c && s.c[id]); });
const deDia = id => { let r = NPCS[id].h[0]; for (const s of NPCS[id].h) if (s[0] <= 12) r = s; return r; };
function hayMision(to) {
  const p = P(); for (const q in p.qa) { const s = qStepOf(q); if (!s) continue; const L = [...(s.at || []), ...(s.way || [])]; if (s.at && s.at[0] === to || L.some(e => Array.isArray(e) && e[0] === to)) return true; }
  return Object.values(p.ov).some(v => v && v[1] === to) || Object.keys(HOGARN).some(id => deDia(id)[1] === to && pasoCon(id));
}
const cerrado = to => !!NEGOCIO[to] && !!P() && deNoche() && !hayMision(to);
const avisoC = to => `${NEGOCIO[to]}: cerrado. Abre a las ${ABRE}:00`;
const mostrN = XACT.mostr; XACT.mostr = function (o) { const id = G.map.id.startsWith('gm_') ? 'gmuseum' : G.map.id; if (cerrado(id)) { sfx('no'); return msg(avisoC(id)); } return mostrN(o); };
const puestoN = XACT.mstall; XACT.mstall = function (o) { if (G.min >= CIERRA * 60 || G.min < 360) { sfx('no'); return msg('El puesto ya ha recogido. Vuelve el próximo día de mercado'); } return puestoN(o); };

for (const t of ['puesto', 'carrito']) { const f = XACT[t]; XACT[t] = function (o) { if (deNoche()) { sfx('no'); return msg('Ya han recogido. Abren a las 8:00'); } return f(o); }; }
wOn('caseta', () => ({ on: portLit() && !deNoche() })); DKEY.caseta = () => portLit() && !deNoche() ? 1 : 0;

/* ---- las casas de los tenderos ---- */
const BARRIO = [
  { b: 'vb1', x: 217, y: 87, n: 'Casa de Casilda e Índigo', d: '#4a7a5a', v: { RH: 80, k: 'tim', c: '#f4e0e8', t: '#6a4a5a', roof: '#7c4a78', win: [26, 76], box: 1, dor: [36], hx: 74 } },
  { b: 'vb2', x: 224, y: 87, n: 'Casa de Bruno y Zoe', d: '#d8703a', v: { RH: 88, F: 46, k: 'plank', c: '#f8ecd0', rf: 'pico', t: '#8a5a44', roof: '#4a9a8c', win: [24, 78], box: 1, por: 1, viga: 1 } },
  { b: 'vb3', x: 233, y: 87, n: 'Casa de Roque, Berta y Fermín', d: '#3f6a9a', v: { RH: 80, k: 'log', c: '#b8804e', tj: 'paja', roof: '#b89a54', win: [26, 76], box: 1, hx: 74 } },
  { b: 'vb4', x: 240, y: 87, n: 'Casa de Octavio y Amadeo', d: '#a84a5a', v: { RH: 80, k: 'tim', c: '#e4ecf6', t: '#5a5a78', roof: '#4a6aa8', win: [26, 76], box: 1, dor: [76], hx: 22 } },
];
for (const q of BARRIO) { BLD[q.b] = { ...BLD.mcas, door: [2, q.d], roof: q.v.roof, name: q.n, chim: 0 }; VOL[q.b] = q.v; }
const PUERTA = (b, x, y) => [x + BLD[b].door[0], y + BLD[b].h];
const HOGARN = { tobias: [22, ...PUERTA('mcas', 121, 9)], lavanda: [21, ...PUERTA('mcas2', 130, 9)], remedios: [20, ...PUERTA('mcas2', 130, 9)], pia: [20, ...PUERTA('mcas', 139, 9)],
  casilda: [20, 219, 91], indigo: [21, 219, 91], bruno: [20, 226, 91], zoe: [20.5, 226, 91], roque: [20, 235, 91], berta: [20, 235, 91], fermin: [20, 235, 91], octavio: [20, 242, 91], amadeo: [20, 242, 91] };
for (const id in HOGARN) { // el último tramo del día es irse a casa; por la mañana salen con tiempo de llegar
  const [t, x, y] = HOGARN[id], h = NPCS[id].h.filter(s => s[0] < t).map(s => [...s]); h[0][0] = id === 'roque' ? 6 : y > 60 ? 7.2 : 7.6; h.push([t, 'valle', x, y, 1]); NPCS[id].h = h;
}
NPCS.brisa.h = NPCS.brisa.h.map(s => s[0] === 20 ? [20, 'shop_2', 7, 8] : s); // Brisa vive encima de su tienda
NPCS.mora.h = [...NPCS.mora.h, [23, 'inn_2', 9, 8]]; // y Mora, en la posada, que no cierra
const schedN = sched; sched = function (id) { const r = schedN(id); return HOGARN[id] && !P().ov[id] && deNoche() && pasoCon(id) ? deDia(id) : r; };
const DENTRO = '_casa', upNpcN = upNpc; upNpc = function (n, dt) {
  if (!HOGARN[n.id]) return upNpcN(n, dt); const s = sched(n.id), casa = s[4] && !P().fol.some(f => f.n === n.id), [, x, y] = HOGARN[n.id];
  if (casa) { if (n.map === DENTRO) { n.mv = 0; return; } if (n.map === 'valle' && (n.x >> 4) === x && (n.y >> 4) === y && !(G.dlg && G.dlg.id === n.id) || G.map.id !== 'valle' && n.map !== G.map.id) { if (G.map.id === 'valle' && dist(n.x, n.y, P().x, P().y) < 170) sfx('door'); n.map = DENTRO; n.mv = 0; n.D = null; return; } }
  else if (n.map === DENTRO) { n.map = 'valle'; n.x = x * 16 + 8; n.y = y * 16 + 12; n.D = null; }
  upNpcN(n, dt);
};
const targN = qTargets; qTargets = function (id) { return targN(id).map(t => { if (!t || t.map !== DENTRO) return t; const s = qStepOf(id), n = G.npcs.find(q => q.map === DENTRO && q.x === t.x && q.y === t.y && (q.id === s.n || s.c && s.c[q.id])); const [, x, y] = HOGARN[n ? n.id : 'tobias']; return { map: 'valle', x: x * 16 + 8, y: y * 16 + 12 }; }); };

/* el barrio, al este de la ciudad; se añade una sola vez, también a las partidas guardadas */
function barrio(m) {
  if (!m || m.w < AW || m.objs.some(o => o.br)) return; const suyo = o => o && (o.pl || o.t === 'crop' || o.t === 'chest'), cel = (x, y, w, h, f) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) f(i, j); };
  const limpia = (x, y, w, h) => cel(x, y, w, h, (i, j) => { const o = m.at(i, j); if (o && !suyo(o) && !o.fix && SUELG.has(o.t)) m.del(o); }), A = (t, x, y, o = {}) => { const n = { t, x, y, fix: 1, br: 1, ...o }, [w, h] = footOf(n); limpia(x, y, w, h); if (m.free(x, y, w, h)) m.add(n); };
  const senda = (x, y, w, h) => { limpia(x, y, w, h); cel(x, y, w, h, (i, j) => { const k = m.i(i, j); if ([GR.GRASS || 0, 0].includes(m.g[k]) && !suyo(m.at(i, j))) { m.g[k] = GR.DIRT; m.hi[k] = 0; } }); };
  limpia(216, 84, 30, 10); limpia(216, 94, 30, 3); senda(215, 91, 30, 2); senda(230, 79, 2, 12); for (const q of BARRIO) A('bld', q.x, q.y, { b: q.b });
  for (const x of [217, 224, 233, 240]) { A('flowerbed', x, 91); A('flowerbed', x + 4, 91); } for (const x of [222, 229, 238]) A('lamp', x, 93); A('seat', 225, 93); A('seat', 234, 93); m.ch = {};
}
const genNo = genValle; genValle = function (s) { const m = genNo(s); barrio(m); return m; };
const loadNo = load; load = function () { const r = loadNo.apply(this, arguments); if (r && G.maps) barrio(G.maps.valle); return r; };

/* ---- fachada cerrada: escaparates apagados y cartel en la puerta ---- */
const localDe = o => o.b === 'cmus' ? 'gmuseum' : o.b;
const cartelC = () => memo('cartelC', () => { const p = new Pix(19, 17); p.line(9, 1, 4, 5, '#6a4a3a'); p.line(9, 1, 14, 5, '#6a4a3a'); part(p, 0, 4, 19, 13, q => { q.rect(1, 1, 16, 10, '#c8485a'); q.rect(1, 1, 16, 1, '#f08a90'); q.rect(1, 10, 16, 1, '#8a2a40'); q.ell(8.5, 5.5, 3.6, 3.6, '#fff0c0', 1); q.ell(10.4, 4.6, 3, 3, '#c8485a', 1); q.set(4, 4, '#fff0c0'); q.set(14, 8, '#fff0c0'); }); return p.cv(); });
const objSprN = objSprite; objSprite = function (o) {
  const r = objSprN(o); if (o.t !== 'bld' || !r || !cerrado(localDe(o))) return r; const B = BLD[o.b];
  return { ...r, c: memo('cerr' + o.b + G.sea, () => { const s = bldSprite(o.b, G.sea, false), c = mk(s.width, s.height), g = c.getContext('2d'), k = cartelC(); g.drawImage(s, 0, 0); g.drawImage(k, Math.round((s.width - B.w * 16) / 2 + B.door[0] * 16 + (o.b === 'cmus' ? 16 : 8) - 9), s.height - 34); return c; }) };
};

/* ---- farolas: cada farol brilla y hay un charco de luz ancho en el suelo ---- */
Object.assign(LIGHTS, { clamp: [112, '#ffdc98'], lamp: [98, '#ffd890'], pfarol: [96, '#ffd08a'], slantern: [72, '#ffcf80'], farolp: [70, '#ffb860'] });
const FOCOS = { clamp: [[-13, 60], [14, 60]], lamp: [[0, 32]], pfarol: [[0, 46]], arco: [[-29, 66], [29, 66]], slantern: [[0, 12]], farolp: [[0, 24]] };
const lampOnN = lampOn; lampOn = function (o) { return o.t === 'lamp' && o.fix && !QDEF.m5.st[0].at.some(q => dist(q[1], q[2], o.x, o.y) < 2) ? true : lampOnN(o); }; // solo las seis del pueblo esperan a su misión
const lightN = lightOf; lightOf = function (o) { return o.t === 'bld' && cerrado(localDe(o)) || o.t === 'caseta' && deNoche() ? null : lightN(o); };
const calcN = calcLights; calcLights = function () {
  calcN(); const c = G.cam, F = G.focos = []; if (G.map.id !== 'valle' || G.night < .3) return;
  for (const o of G.map.objs) { const f = FOCOS[o.t]; if (!f || Math.abs(o.x * 16 - c.x - VW / 2) > VW / 2 + 60 || Math.abs(o.y * 16 - c.y - VH / 2) > VH / 2 + 90 || !lightOf(o)) continue; const [w, h] = footOf(o); for (const [a, b] of f) F.push({ x: o.x * 16 + w * 8 + a, y: (o.y + h) * 16 - b, r: o.t === 'clamp' ? 22 : 26, c: '#fff0c8', m: 1 }); }
  G.lights.push(...F);
};
const lightingN = lighting; lighting = function (c, m) {
  lightingN(c, m); if (m.id !== 'valle' || !G.focos || !G.focos.length) return; X.globalCompositeOperation = 'lighter'; X.globalAlpha = .5 * clamp((G.night - .3) / .4, 0, 1);
  for (const f of G.focos) X.drawImage(lightSprite(17, '#ffb850'), Math.round(f.x - c.x - 17), Math.round(f.y - c.y - 17)); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over';
};

/* los tenderos del jueves recogen al caer la noche */
const quedaPuesto = () => G.min < 360 ? 0 : clamp(1 - (G.min - CIERRA * 60) / 8, 0, 1);
const upEntsN = upEnts; upEnts = function (dt) {
  upEntsN(dt); const m = G.map; if (m.id === 'valle' && quedaPuesto() <= 0) m.ents = m.ents.filter(e => e.k !== 'vend');
  const id = m.id.startsWith('gm_') ? 'gmuseum' : m.id, c = cerrado(id); if (c && G.abierto === id) msg('Es hora de cerrar. Mañana abren a las 8:00'); G.abierto = c ? '' : id;
};
const drawEntN = drawEnt; drawEnt = function (e, c, t) { if (e.k !== 'vend' || quedaPuesto() >= 1) return drawEntN(e, c, t); X.globalAlpha = quedaPuesto(); drawEntN(e, c, t); X.globalAlpha = 1; };

/* ---- noria: de frente, con grosor, sobre su caballete, y girando ---- */
const NOR = 6; OS.waterwheel = o => {
  const W = 72, H = 78, p = new Pix(W, H), cx = 36, cy = 40, R0 = 27, D = 9, ro = (o.fr || 0) / NOR * Math.PI / 4, pt = (a, r) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  const aro = (q, dy, r0, r1, c, l, d) => { for (let y = -r1; y <= r1; y++) for (let x = -r1; x <= r1; x++) { const r = Math.hypot(x, y); if (r > r1 + .3 || r < r0) continue; q.set(cx + x, cy + y - dy, r > r1 - .8 ? l : r < r0 + 1 ? d : sh(c, (-x - y) / r1 * .12)); } };
  part(p, 0, 0, W, H, q => aro(q, D, R0 - 5, R0, HW.c, HW.b, HW.d)); // aro del fondo
  part(p, 0, 0, W, H, q => { for (let i = 0; i < 8; i++) { const [x, y] = pt(i * Math.PI / 4 + ro, R0 - 6); q.line(cx, cy - D, x, y - D, HW.d, 2); } });
  const palas = []; for (let i = 0; i < 16; i++) palas.push(i * Math.PI / 8 + ro); palas.sort((a, b) => Math.sin(a) - Math.sin(b));
  part(p, 0, 0, W, H, q => { for (const a of palas) { const [x0, y0] = pt(a, R0 - 4), [x1, y1] = pt(a, R0 + 3), u = Math.sin(a) < 0; for (let k = D; k >= 0; k--) q.line(x0, y0 - k, x1, y1 - k, k === D ? HW.d : u ? k > D - 3 ? HW.hi : HW.l : k < 2 ? HW.a : HW.c, 2); } });
  part(p, 0, 0, W, H, q => aro(q, 0, R0 - 5, R0, HW.a, HW.hi, HW.c));
  part(p, 0, 0, W, H, q => { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + ro, [x, y] = pt(a, R0 - 5); q.line(cx, cy, x, y, HW.b, 3); q.line(cx - 1, cy - 1, x - 1, y - 1, HW.l, 1); } });
  for (let i = 0; i < 8; i++) { const [x, y] = pt(i * Math.PI / 4 + ro, R0 - 2.5); p.rect(Math.round(x), Math.round(y), 2, 2, '#5a5068'); }
  // caballete delantero y zapatas de piedra
  for (const s of [-1, 1]) { part(p, 0, 0, W, H, q => { q.line(cx + s * 2, cy, cx + s * 17, H - 8, HW.b, 5); q.line(cx + s * 2 - 1, cy, cx + s * 17 - 1, H - 8, HW.l, 1); }); part(p, cx + s * 18 - 8, H - 13, 17, 13, q => { q.rect(1, 1, 14, 5, '#d0c4d0'); q.rect(1, 1, 14, 1, '#f0e8f0'); q.rect(1, 6, 14, 5, '#968a9c'); q.rect(7, 6, 1, 5, '#6e6478'); }); }
  part(p, cx - 13, H - 24, 28, 7, q => { q.rect(1, 1, 25, 4, HW.a); q.rect(1, 1, 25, 1, HW.hi); q.rect(1, 4, 25, 1, HW.c); });
  part(p, cx - 7, cy - 7, 15, 15, q => { q.ell(7, 7, 6, 6, '#a87428', 1); q.ell(6.6, 6.4, 4.8, 4.8, '#e8b84a', 1); q.ell(6, 5.6, 2, 2, '#fff0b0', 1); });
  return p;
};
DKEY.waterwheel = () => (G.t * 5 | 0) % NOR; wOn('waterwheel', () => ({ fr: (G.t * 5 | 0) % NOR }));

/* ---- boca de riego ---- */
const luzN = u => u < -.78 ? -.04 : u < -.3 ? .26 : u < .28 ? 0 : u < .7 ? -.18 : -.36;
const tuboN = (q, cx, y0, y1, r, ry, c) => { for (let x = -r; x <= r; x++) { const u = x / (r + .3), e = Math.sqrt(1 - u * u) * ry; for (let y = y0; y <= y1 + e; y++) q.set(cx + x, y, sh(c, luzN(u))); } }, discoN = (q, cx, cy, r, ry, c) => { q.ell(cx, cy, r, ry, sh(c, .5), 1); q.ell(cx + .4, cy + .5, r - 1, ry - .6, c, 1); };
OS.hidra = () => {
  const p = new Pix(28, 34), c = '#d8485a', l = sh(c, .3), d = sh(c, -.3), cx = 13;
  part(p, 3, 22, 22, 12, q => { tuboN(q, 10, 5, 7, 9, 3.4, d); discoN(q, 10, 5, 9, 3.4, sh(c, -.08)); for (const x of [3, 9, 15]) q.set(x, 6, '#ffd0c0'); });
  for (const s of [0, 1]) part(p, s ? 17 : 1, 13, 9, 10, q => { q.rect(1, 1, 7, 7, c); q.rect(1, 1, 7, 2, l); q.rect(1, 6, 7, 2, d); q.rect(s ? 5 : 1, 1, 3, 7, '#e8b84a'); q.rect(s ? 5 : 1, 1, 3, 2, '#fff0b0'); q.rect(s ? 5 : 1, 6, 3, 2, '#a87428'); });
  part(p, 4, 6, 20, 22, q => { tuboN(q, 9, 5, 18, 5, 2, c); discoN(q, 9, 5, 7, 2.6, l); });
  part(p, 4, 1, 20, 12, q => { tuboN(q, 9, 6, 7, 7, 2.6, sh(c, -.1)); q.ell(9, 6, 6, 4.4, c, 1); q.ell(8, 5, 4, 2.6, l, 1); q.ell(7, 4, 1.6, 1, '#ffd8d0', 1); q.rect(7, 1, 4, 2, '#e8b84a'); q.rect(7, 1, 4, 1, '#fff0b0'); });
  part(p, 8, 15, 11, 11, q => { q.ell(5, 5, 4, 4, '#a87428', 1); q.ell(4.7, 4.5, 3, 3, '#e8b84a', 1); q.rect(4, 4, 2, 2, '#fff0b0'); });
  return p;
};
XACT.hidra = () => msg('Una boca de riego recién pintada. Los perros la conocen bien.');