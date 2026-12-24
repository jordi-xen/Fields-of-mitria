'use strict';
/* ===== Remates: invencible de verdad, nada se pierde, misiones sanas y sitios alcanzables ===== */

/* ---- invencible: ni golpes, ni hambre, ni sed, ni frío, ni calor ---- */
const surviveX = survive; survive = function (dm, dt) {
  const p = P(); if (!G.god) return surviveX(dm, dt);
  p.food = Math.max(p.food, 20); p.water = Math.max(p.water, 20); p.temp = clamp(p.temp, 30, 85); p.hp = 100; surviveX(dm, dt); p.hp = 100; p.cold = 0;
};
const dieX = die; die = function () { if (G.god) { P().hp = 100; return; } return dieX(); };
const newGameX = newGame; newGame = function () { G.god = false; return newGameX.apply(this, arguments); };
const hudX = hud; hud = function () { hudX(); if (G.god && !G.ui) T('INVENCIBLE', 64, 9, '#fff6c8', { al: 'c', out: '#7a2c2c' }); };

/* ---- con la mochila llena, lo que recibes cae a tus pies en vez de perderse ---- */
let cogiendo = 0; const giveX = give; give = function (id, n = 1, quiet) {
  const r = giveX(id, n, quiet); if (!r || cogiendo || !G.map || G.ui && G.ui.k === 'shop' || G.ui && G.ui.k === 'creative') return r;
  const p = P(); G.map.ents.push({ k: 'drop', id, n: r, x: p.x, y: p.y, vx: (R() - .5) * 60, vy: 30, z: 6, vz: 70, l: -2 }); return 0;
};
const upEntsX = upEnts; upEnts = function (dt) {
  cogiendo = 1; try {
    const p = P(); for (const e of G.map.ents) if (e.k === 'drop' && e.n > 1 && e.tira && e.l > .5 && dist(e.x, e.y, p.x, p.y - 4) < 12) { const q = giveX(e.id, e.n); if (!q) { e.dead = 1; sfx('pick'); } else { e.n = q; e.l = -1; e.tira = 0; } }
    G.map.ents = G.map.ents.filter(e => !e.dead); upEntsX(dt);
  } finally { cogiendo = 0; }
};
/* un cofre en una cueva se borraba al salir, con todo dentro */
const canPlaceX = canPlace; canPlace = function (id, x, y) { return id === 'chest' && G.map && (G.map.cave || G.map.id === 'linde') ? false : canPlaceX(id, x, y); };
const placeX = place; place = function (id) { if (id === 'chest' && G.map && (G.map.cave || G.map.id === 'linde')) { msg('Aquí el cofre se perdería. Ponlo en tu granja o en casa.'); sfx('no'); return; } return placeX.apply(this, arguments); };

/* ---- nada nace ni huye a un sitio al que no se llega ---- */
const bfsOkX = bfsOk; bfsOk = function (x, y) { return bfsOkX(x, y) && !choca(G.map, x * 16 + 8, y * 16 + 12); };
const SUELTO = new Set(['forage', 'x', 'dig', 'pebble', 'branch', 'weed', 'rock']);
function bajoTejado(m) { cuerpos(m); for (const o of m.objs.slice()) if (SUELTO.has(o.t) && !o.pl && !o.fix) { const L = m.cj && m.cj.get(m.i(o.x, o.y)); if (L && L.some(r => r.o.t === 'bld')) m.del(o); } }
const spawnX = dailySpawn; dailySpawn = function () { const r = spawnX.apply(this, arguments); bajoTejado(G.maps.valle); return r; };

/* ---- partidas guardadas: una misión a medio empezar ya no rompe el libro ---- */
function sanaMisiones(trabadas) {
  const p = P(); for (const id of Object.keys(p.qa)) { const a = p.qa[id], q = QDEF[id]; if (!q) { delete p.qa[id]; continue; } if (!(a.s >= 0 && a.s < q.st.length)) a.s = 0; const s = q.st[a.s]; if (!a.b || !a.b.d || s.k === 'stat' && !(a.b.v >= 0) || a.s === 0 && trabadas.includes(id)) qEnter(id); } if (p.qt && !p.qa[p.qt]) p.qt = Object.keys(p.qa)[0] || null;
}
const loadX = load; load = function () {
  let t = []; try { const s = JSON.parse(localStorage.getItem(SAVEK)); t = Object.keys(s.p.qa).filter(k => s.p.qa[k].lock); } catch (e) { }
  const r = loadX.apply(this, arguments); if (r) { G.god = !!P().god; G.msgs = []; G.report = G.banner = G.held = null; G.crowd = []; sanaMisiones(t); const v = G.maps.valle, k = v.objs.find(o => o.t === 'tapa' && o.x === 194 && o.y === 89); if (k) { v.del(k); const z = v.at(194, 88); if (z && !z.pl) v.del(z); k.y = 88; v.add(k); v.ch = {}; } bajoTejado(G.maps.valle); } return r;
};

/* ---- una tecla soltada con Mayús pulsado (1 y !) ya no se queda enganchada ---- */
const CODK = {}; addEventListener('keydown', e => { CODK[e.code] = e.key.length === 1 ? e.key.toLowerCase() : e.key; }); addEventListener('keyup', e => { const k = CODK[e.code]; if (k !== undefined) keys[k] = false; });
