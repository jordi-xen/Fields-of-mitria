'use strict';
/* ===== Vida en la granja: los vecinos siembran, riegan y cosechan los cuatro huertos del sur ===== */

/* ---- lechuga: cultivo nuevo, también para ti ---- */
CROPS.lettuce = { id: 'lettuce', name: 'Lechuga', seasons: [0, 2], days: 5, regrow: 0, form: 'head', c: '#a4e04c', l: '#62bc40' };
ITEMS.lettuce = { id: 'lettuce', name: 'Lechuga', cat: 'crop', price: 65, icon: 'e 8 9 7 5 #4ea03a;e 8 8 6 5 #7ccc44;e 8 7 4 3 #b4ec60;l 8 4 8 12 1 #dcf8a0', food: 14, water: 10 };
ITEMS.s_lettuce = { id: 's_lettuce', name: 'Semillas de lechuga', cat: 'seed', price: 28, icon: 'bag:#a4e04c', crop: 'lettuce', desc: 'Se siembra en Primavera y Otoño. Tarda 5 días.' };
const cropV = cropSprite; cropSprite = function (id, st, ripe) {
  if (id !== 'lettuce' || st < 2) return cropV(id, st, ripe);
  return memo(['lechuga', st, ripe].join(), () => { const p = new Pix(18, 34), k = ripe ? 1 : st > 2 ? .82 : .62, cy = 26; for (const [r, c] of [[7.4, '#3f9438'], [6.2, '#66bc40'], [4.6, '#94dc4c'], [2.8, '#c4f27a']]) for (let y = -8; y <= 8; y++) for (let x = -8; x <= 8; x++) { const a = Math.atan2(y, x), q = r * k * (1 + .14 * Math.sin(a * 7 + r)); if (Math.hypot(x, y * 1.35) <= q) p.set(9 + x, cy + y - Math.round((7.4 - r) * .35), c); } p.set(9, cy - 3, '#f0ffc8'); p.set(8, cy - 2, '#f0ffc8'); return p.outline().cv(); });
};

/* ---- qué planta cada estación y quién cuida cada huerto ---- */
const TEMPV = [['tomato', 'lettuce', 'strawberry', 'potato', 'cabbage', 'turnip'], ['tomato', 'corn', 'lettuce', 'chilli', 'watermelon', 'sunflower'], ['pumpkin', 'lettuce', 'eggplant', 'beet', 'wheat', 'corn'], ['leek', 'snowcabbage', 'icebell']];
const HUEV = [ // x0, x1, hileras sembradas, pasillos por donde trabajan
  { de: 'Nuño', x: [19, 29], y: [35, 36, 38, 39], p: [37, 40] }, { de: 'Candela', x: [34, 42], y: [35, 36, 38, 39], p: [37, 40] },
  { de: 'Martina', x: [23, 29], y: [45, 47, 48], p: [46] }, { de: 'Simón', x: [34, 42], y: [45, 47, 48], p: [46] },
];
const TURNO = { nuno: [[7, 12, 0], [15, 19, 0]], candela: [[8, 12, 1], [15, 18, 1]], martina: [[9, 13, 2], [16, 18, 2]], simon: [[7, 11, 3], [16, 19, 3]], jacinta: [[10, 14, 3]], eloy: [[14, 17, 1]] };
WALKO.add('hve'); NOSH.add('hve');
const fase = o => { const d = CROPS[o.c].days; o.ripe = o.age >= d ? 1 : 0; o.st = o.ripe ? 4 : o.age ? Math.min(3, 1 + Math.floor(o.age / d * 3)) : 0; return o; };
const queToca = (sea, o, n = 0) => { const L = TEMPV[sea]; return L[(o.h * 2 + o.f * 2 + (o.m || 0) + n) % L.length]; };
const objV = objSprite; objSprite = function (o) { return o.t === 'hve' ? { c: cropSprite(o.c, o.st, o.ripe), dy: 2 } : objV(o); };

function siembra(m) {
  if (!m || m.w < AW || m.objs.some(o => o.t === 'hve' || o.hv)) return; const sea = G.sea || 0, no = new Set(sitiosH().filter(q => q[0] === 'valle').map(q => q[1] + ',' + q[2]));
  HUEV.forEach((H, h) => H.y.forEach((y, f) => { const mit = (H.x[0] + H.x[1]) >> 1; for (let x = H.x[0]; x <= H.x[1]; x++) {
    const g = m.gt(x, y), q = m.at(x, y); if (no.has(x + ',' + y) || q && !(SUELG.has(q.t) && q.t !== 'tree' && !q.pl) || ![GR.DIRT, 0].includes(g)) continue; if (q) m.del(q); // lo que ya labraste o plantaste no se toca
    const o = { t: 'hve', x, y, h, f, m: x > mit ? 1 : 0, fix: 1 }; o.c = queToca(sea, o); o.age = Math.round([.12, 1, .4, .72, 0, 1, .55][(h * 3 + f * 2 + o.m) % 7] * CROPS[o.c].days); fase(o); m.g[m.i(x, y)] = GR.TILL; m.wet[m.i(x, y)] = f & 1; m.add(o);
  } }));
  for (const [t, x, y, v] of [['crate', 21, 42], ['sack', 20, 42], ['crate', 42, 43], ['barrel', 43, 43, 1], ['sack', 32, 50], ['crate', 27, 43]]) if (m.free(x, y)) m.add({ t, x, y, v, fix: 1, hv: 1 });
  m.ch = {};
}
const genV = genValle; genValle = function (s) { const m = genV(s); siembra(m); return m; };
const loadV = load; load = function () { const r = loadV.apply(this, arguments); if (r && G.maps && G.maps.valle) siembra(G.maps.valle); return r; };

/* ---- cada noche crece; lo maduro se recoge a los dos días y se vuelve a sembrar ---- */
const nextV = nextDay; nextDay = function (f) {
  const ult = G.day >= 28, sea = ult ? (G.sea + 1) % 4 : G.sea;
  for (const o of G.maps.valle.objs) if (o.t === 'hve') {
    if (ult && !TEMPV[sea].includes(o.c)) { o.c = queToca(sea, o); o.age = Math.round([0, .3, .6, .15][(o.h + o.f + o.m) % 4] * CROPS[o.c].days); }
    else if (o.age >= CROPS[o.c].days + 2) { o.n = (o.n || 0) + 1; o.c = queToca(sea, o, o.n); o.age = 0; } else o.age++;
    fase(o);
  }
  return nextV(f);
};

/* ---- coger, preguntar o quedarse con el hueco ---- */
const CUPO = 3;
XACT.hve = function (o) {
  const p = P(), H = HUEV[o.h], c = CROPS[o.c], hoy = G.year * 112 + G.sea * 28 + G.day; if (!o.ripe) { const n = c.days - o.age; return msg(`${c.name}, de ${H.de}. ${o.age ? '' : 'Recién sembrado. '}Le ${n === 1 ? 'falta 1 día' : `faltan ${n} días`}.`, o.c); }
  if (!p.hvd || p.hvd[0] !== hoy) p.hvd = [hoy, 0]; if (p.hvd[1] >= CUPO) return msg(`Por hoy ya has cogido ${CUPO}. Deja algo para ${H.de}.`); if (!cabe(o.c)) { msg('Mochila llena'); return sfx('no'); }
  p.hvd[1]++; give(o.c, 1, 1); sfx('pick'); o.age = 0; fase(o); const q = CUPO - p.hvd[1]; msg(`${H.de} te lo regala. ${q ? `Hoy puedes coger ${q} más.` : 'Mañana, más.'}`, o.c);
};
const toolV = toolHit; toolHit = function (id, tx, ty) {
  const m = G.map, o = m && m.at(tx, ty); if (!o || o.t !== 'hve' || !['hoe', 'shovel', 'axe', 'pick'].includes(id)) return toolV(id, tx, ty);
  if (id !== 'shovel') return msg(`Es de ${HUEV[o.h].de}. Con la pala puedes quedarte el hueco.`); m.del(o); m.dirty(tx, ty); sfx('dig'); msg('Hueco libre: aquí ya puedes sembrar tú.');
};

/* ---- vecinos trabajando: cambian de sitio cada rato, riegan y cavan ---- */
const tajo = id => { const T = TURNO[id], h = G.min / 60, t = T && T.find(q => h >= q[0] && h < q[1]); return t ? HUEV[t[2]] : null; };
const schedV = sched; sched = function (id) {
  const H = P().ov[id] ? null : tajo(id); if (!H) return schedV(id); const k = id.charCodeAt(0) + id.length, s = Math.floor((G.min + k * 7) / 25), n = H.x[1] - H.x[0] - 1; return [0, 'valle', H.x[0] + 1 + (s * 4 + k) % n, H.p[(s + k) % H.p.length]];
};
const upNpcV = upNpc; upNpc = function (n, dt) {
  upNpcV(n, dt); n.lab = 0; const m = G.map; if (!m || m.id !== 'valle' || n.map !== 'valle' || n.mv || !tajo(n.id) || G.dlg && G.dlg.id === n.id) return; const h = sched(n.id), x = n.x >> 4, y = n.y >> 4; if (x !== h[2] || y !== h[3]) return;
  const mir = [[1, -1], [0, 1]].filter(q => (m.at(x, y + q[1]) || {}).t === 'hve'); if (!mir.length) return; const q = mir[Math.floor(G.min / 9) % mir.length], seco = [-1, 0, 1].some(i => m.gt(x + i, y + q[1]) === GR.TILL && !m.wet[m.i(x + i, y + q[1])]);
  n.dir = q[0]; if (seco) n.riega = G.t + 3; n.lab = n.riega > G.t ? 'can' : 'hoe'; n.lt = (n.lt || 0) + dt; if (n.lt < (n.lab === 'can' ? .12 : 1.1)) return; n.lt = 0; const Y = (y + q[1]) * 16 + 10;
  if (n.lab === 'can') { G.fx.push({ k: 'p', x: n.x + 8 + R() * 6 - 3, y: n.y - 8, vx: R() * 14 - 7, vy: q[1] * 18, g: 60, c: '#8ad8ff', l: .45, s: 1 }); if (seco && R() < .16) { const L = [-1, 0, 1].filter(i => m.gt(x + i, y + q[1]) === GR.TILL && !m.wet[m.i(x + i, y + q[1])]), a = x + pick(L); m.wet[m.i(a, y + q[1])] = 1; m.dirty(a, y + q[1]); } } else burst(n.x + 8, Y - 4, '#b9784a', 3);
};
// la herramienta se dibuja como una cosa más, junto a quien la lleva
const upEntsV = upEnts; upEnts = function (dt) {
  upEntsV(dt); const m = G.map; if (m.id !== 'valle') return; m.ents = m.ents.filter(e => e.k !== 'apero'); for (const n of G.npcs) if (n.lab && n.map === 'valle') m.ents.push({ k: 'apero', x: n.x, y: n.y + 1, h: n.lab, s: n.x });
};
const drawEntV = drawEnt; drawEnt = function (e, c, t) {
  if (e.k !== 'apero') return drawEntV(e, c, t); const a = e.h === 'can' ? .45 + Math.sin(t * 3 + e.s) * .08 : -.7 + Math.max(0, Math.sin(t * 5.7 + e.s)) * 1.3;
  X.save(); X.translate(Math.round(e.x - c.x + 7), Math.round(e.y - c.y - 11)); X.rotate(a); X.drawImage(icon(e.h), -7, -9); X.restore();
};
/* animales sueltos entre los huertos y las casas */
WILD.push({ r: [4, 30, 66, 58], n: 5, L: ['perro', 'patin', 'patin', 'ardilla', 'liebre'] });
for (const [k, s] of [['nuno', ['Riego por la mañana y cavo por la tarde. Las lechugas mandan.', 'Si ves algo maduro, cógelo. Tres al día, que nos conocemos.']], ['candela', ['Estos tomates van para una empanada. Alguno, para ti.']], ['martina', ['Les hablo a los brotes. Los recién nacidos escuchan mejor.']], ['simon', ['Cavar relaja más que talar. Y la lechuga no cae encima.']], ['jacinta', ['Regar es como remar, pero al revés.']], ['eloy', ['He venido a ayudar. Me he manchado. Me voy a poner otro.']]]) NPCS[k].say.push(...s);