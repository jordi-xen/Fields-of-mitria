'use strict';
/* ===== Arreglos: choques exactos, escaleras, consumo, recogida y caminos despejados ===== */

/* Cada objeto choca con el contorno de su dibujo, en píxeles: ni se atraviesa ni hay huecos «con algo invisible» */
const LLENO = new Set(['fence', 'wfence', 'tabiq', 'mostr', 'counter', 'furnace']);
const cuerpoM = new Map();
/* solo choca lo que se apoya en el suelo: por detrás de lo alto (toldos, armarios, faroles) se pasa. Fondo en píxeles de lo que no coincide con sus casillas */
const FONDO = { mstall: 32, varado: 30 };
/* rectángulos [x0, y0, x1, y1] respecto a la esquina de su casilla */
function cuerpo(o) {
  const [w, h] = footOf(o), todo = [[0, 0, w * 16, h * 16]]; if (o.t === 'tree') return [[2, 7, 14, 16]]; if (LLENO.has(o.t)) return todo;
  let s; try { s = objSprite(o); } catch (e) { s = null; } if (!s || !s.c || !s.c.width) return todo; const W = s.c.width, H = s.c.height, x0 = w * 8 - Math.floor(W / 2) + (s.dx || 0), y0 = h * 16 - H + (s.dy || 0);
  const k = [o.t, o.b, o.v, o.k, o.f ? 1 : 0, o.n, o.m, w, h, W, H, x0, y0].join(); let r = cuerpoM.get(k); if (r) return r;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(s.c, 0, 0); const d = g.getImageData(0, 0, W, H).data, F = [];
  for (let y = 0; y < H; y++) { let a = -1, b = -1; for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 200) { if (a < 0) a = x; b = x + 1; } F.push(a < 0 ? null : [a, b]); }
  let fin = H; while (fin > 0 && !F[fin - 1]) fin--; if (!fin) { cuerpoM.set(k, todo); return todo; } const lim = o.t === 'bld' ? Math.min(fin, h * 16 - y0) : fin;
  const une = (p, q) => { let a = 1e9, b = -1; for (let y = Math.max(0, p); y < q; y++) if (F[y]) { a = Math.min(a, F[y][0]); b = Math.max(b, F[y][1]); } return b < 0 ? null : [a, b]; };
  if (o.t === 'arco') { r = []; let a = -1; for (let x = 0; x <= W; x++) { let n = 0; if (x < W) for (let y = fin - 8; y < fin; y++) if (d[(y * W + x) * 4 + 3] > 200) n++; if (n > 3) { if (a < 0) a = x; } else if (a >= 0) { r.push([a + x0, fin - 7 + y0, x + x0, fin + y0]); a = -1; } } cuerpoM.set(k, r); return r; } // solo los dos postes
  const base = une(lim - 14, lim) || [0, W], poste = lim > 26 && (() => { let n = 0; for (let y = lim - 22; y < lim - 9; y++) if (F[y] && F[y][1] - F[y][0] <= 11) n++; return n > 6; })();
  const D = poste ? 8 : o.t === 'bld' || o.t === 'pico' ? Math.max(8, lim - 22) : Math.max(8, Math.min(FONDO[o.t] || h * 16, lim - 10)), pie = poste ? une(lim - 8, lim) : base; r = [];
  for (let y = lim; y > lim - D; y -= 4) { const u = une(Math.max(y - 4, lim - D), y); if (!u) continue; const a = Math.max(u[0], pie[0] - 1) + 1, b = Math.min(u[1], pie[1] + 1) - 1; if (b - a < 2) continue; const q = [a + x0, Math.max(y - 4, lim - D) + y0, b + x0, y + y0], p = r[r.length - 1]; if (p && Math.abs(p[0] - q[0]) < 2 && Math.abs(p[2] - q[2]) < 2) p[1] = q[1]; else r.push(q); }
  cuerpoM.set(k, r); return r;
}
/* cada mapa guarda los contornos por casillas; se calculan al pisarlo */
const GP = GMap.prototype, addA = GP.add, delA = GP.del;
GP.add = function (o) { if (!this.occ.size || !this.pen) { this.cj = new Map(); this.pen = new Set(this.occ.size ? this.objs : []); } this.pen.add(o); return addA.call(this, o); };
GP.del = function (o) { if (this.pen && !this.pen.delete(o) && o.cu) for (const k of o.cu) { const L = this.cj.get(k); if (L) { const n = L.filter(r => r.o !== o); if (n.length) this.cj.set(k, n); else this.cj.delete(k); } } delete o.cu; return delA.call(this, o); };
const CUV = new WeakMap(); // casillas donde no estorba lo que asoma de al lado: puertas, escaleras y sitios de los vecinos
function libres(m) { let v = CUV.get(m); if (v && v.n === m.warps.length) return v; const s = new Set(), p = new Set(m.warps.map(w => m.i(w.x, w.y))); for (const w of m.warps) for (const d of w.up ? [0, 1] : [-1, 0, 1]) s.add(m.i(w.x, w.y + d)); for (const n of Object.values(NPCS)) for (const q of n.h) if (q[1] === m.id) s.add(m.i(q[2], q[3])); for (const q of sitiosH()) if (q[0] === m.id) s.add(m.i(q[1], q[2])); CUV.set(m, v = { n: m.warps.length, s, p }); return v; }
let SIH = null; const sitiosH = () => { if (SIH) return SIH; SIH = []; const W = a => { if (Array.isArray(a)) { if (typeof a[0] === 'string' && typeof a[1] === 'number' && typeof a[2] === 'number' && a[1] < 256 && a[2] < 256) SIH.push(a); else a.forEach(W); } else if (a && typeof a === 'object') Object.values(a).forEach(W); }; W(QDEF); return SIH; };
function cuerpos(m) {
  if (!m.pen || !m.pen.size) return; const L = [...m.pen], casa = new Set(); m.pen.clear();
  for (const o of L) {
    if ((o.over || WALKO.has(o.t)) && o.t !== 'arco') continue; const [w, h] = footOf(o), K = new Set(), X = o.x * 16, Y = o.y * 16;
    for (const q of cuerpo(o)) { const r = { o, x0: X + q[0], y0: Y + q[1], x1: X + q[2], y1: Y + q[3], fx: o.x, fy: o.y, fw: w, fh: h }; for (let b = r.y0 >> 4; b <= r.y1 - 1 >> 4; b++) for (let a = r.x0 >> 4; a <= r.x1 - 1 >> 4; a++) { if (!m.in(a, b)) continue; const k = m.i(a, b); K.add(k); const z = m.cj.get(k); if (z) z.push(r); else m.cj.set(k, [r]); if (o.t === 'bld') casa.add(k); } }
    Object.defineProperty(o, 'cu', { value: [...K], configurable: true, enumerable: false });
  }
  if (casa.size && m.id === 'valle') for (const o of m.objs.slice()) if (NATU.has(o.t) && !o.pl && !o.fix && casa.has(m.i(o.x, o.y))) m.del(o); // matojos escondidos detrás de un edificio
}
const cubre = (m, a, b) => { if (!m.in(a, b)) return true; const k = m.i(a, b); if (SOLIDG.has(m.g[k]) || m.hi[k]) return true; const o = m.occ.get(k); return !!o && !WALKO.has(o.t); };
function choca(m, x, y, w = 5, suelo) {
  cuerpos(m); const X0 = x - w, X1 = x + w, Y0 = y - 5, Y1 = y, lib = libres(m);
  for (let b = Math.floor(Y0 / 16); b <= Math.floor((Y1 - 1) / 16); b++) for (let a = Math.floor(X0 / 16); a <= Math.floor((X1 - 1) / 16); a++) {
    if (!m.in(a, b)) return true; const k = m.i(a, b); if (lib.p.has(k)) continue; if (SOLIDG.has(m.g[k]) || m.hi[k]) return true; if (suelo) continue; const L = m.cj && m.cj.get(k); if (!L) continue;
    for (const r of L) {
      if (r.o.t === 'tree' && r.o.age < 2) continue; let rx0 = r.x0, rx1 = r.x1, ry0 = r.y0; const dx = a < r.fx ? -1 : a >= r.fx + r.fw ? 1 : 0, up = b < r.fy;
      if (dx || up) { if (lib.s.has(k)) continue; if (up && cubre(m, a, b - 1)) ry0 = Math.max(ry0, b * 16 + 9); if (dx > 0 && cubre(m, a + 1, b)) rx1 = Math.min(rx1, a * 16 + 3); if (dx < 0 && cubre(m, a - 1, b)) rx0 = Math.max(rx0, a * 16 + 13); } // siempre queda paso entre dos cosas
      if (Math.max(X0, rx0, a * 16) < Math.min(X1, rx1, a * 16 + 16) && Math.max(Y0, ry0, b * 16) < Math.min(Y1, r.y1, b * 16 + 16)) return true;
    }
  } return false;
}
boxS = choca;
/* si algo aparece encima de ti, siempre puedes salir */
moveE = function (e, dx, dy, w = 5) { const m = G.map, den = choca(m, e.x, e.y, w); let hit = 0; if (dx) { if (!choca(m, e.x + dx, e.y, w, den)) e.x += dx; else hit = 1; } if (dy) { if (!choca(m, e.x, e.y + dy, w, den)) e.y += dy; else hit = 1; } return hit; };

/* ---- escaleras: al llegar miras al frente, y no vuelves a subir hasta soltar la tecla ---- */
const goMapR = goMap; goMap = function (id, x, y) { const de = G.map; goMapR(id, x, y); if (de && G.map !== de && G.map.warps.some(w => w.up && w.to === de.id && w.x === x && w.y === y - 1)) { const p = P(); p.dir = 0; p.y = y * 16 + 14; G.baja = 1; } };
/* ---- comer con Q ---- */
const upPlayerR = upPlayer; upPlayer = function (dt) {
  const p = P(); if (G.baja) { if (!keys.w && !keys.ArrowUp) G.baja = 0; else { const a = keys.w, b = keys.ArrowUp; keys.w = keys.ArrowUp = false; try { upPlayerR(dt); } finally { keys.w = a; keys.ArrowUp = b; } return; } }
  upPlayerR(dt); if (just.q && !p.fishg && hand()) eat(hand().id);
};
const cabe = id => count(id) > 0 || P().inv.some(s => !s);
function recoge(o) { const id = o.t === 'forage' ? o.id : o.t === 'pebble' ? 'stone' : 'wood'; if (!cabe(id)) { if (!(G.lleno > G.t)) { G.lleno = G.t + 3; msg('Mochila llena'); sfx('no'); } return; } if (o.t === 'forage') return grabR(o); G.map.del(o); give(id, G.map.id === 'linde' ? (o.t === 'pebble' ? 2 : 3) : 1); sfx('pick'); }
const grabR = grab; grab = function (o) { return recoge(o); }; // con la mochila llena ya no se pierde
const eatR = eat; eat = function (id) {
  const p = P(), i = ITEMS[id]; if (!i) return false; if (!(i.food || i.water || i.hp || i.en)) { if (i.cat !== 'tool' && just.q) { msg('Eso no se come ni se bebe'); sfx('no'); } return false; }
  const util = i.food && p.food < 99.5 || i.water && p.water < 99.5 || i.hp && p.hp < 100 || i.warm && !(p.warm > 20); if (!util) { msg(i.hp && !i.food ? 'Ya tienes toda la vida' : 'Ahora mismo no lo necesitas'); sfx('no'); return true; } return eatR(id);
};
/* en la barra, otro clic sobre lo que ya llevas en la mano lo consume; la ficha de misión no se traga el clic */
const hudHitR = hudHit; hudHit = function () {
  if (mouse.click && !G.ui && !G.dlg) { const p = P(), x = hbX(), y = hbY(); if (inR(x + 6, y + 4, 210, 20) && clamp(Math.floor((mouse.x - x - 6) / 21), 0, 9) === p.sel && hand()) { const i = ITEMS[hand().id]; if (i.food || i.water || i.hp) { eat(hand().id); return true; } } } return hudHitR.apply(this, arguments);
};

/* ---- paredes de libros: ventanas, cuadros y baños llevan su paño de pared liso ---- */
let PANO = null; const muroL = WALLS.libros; WALLS.libros = function (x, y, w) { if (PANO) for (const [a, b] of PANO) if (x >= a && x < b) { const e = Math.min(x - a, b - 1 - x); return e < 1 || e === 4 ? OUT : e < 4 ? sh(w[0], e === 1 ? .3 : 0) : y < 11 ? sh('#f2e2c8', -.18) : (x - a) % 8 === 0 ? '#e2cda8' : '#f2e2c8'; } return muroL(x, y, w); };
const roomR = roomCanvas; roomCanvas = function (m) {
  if (m.ch.room || (ROOMS[m.id] || {}).k !== 'libros') return roomR(m); const L = [];
  for (const o of m.objs) { if (!['cortn', 'iwin', 'cuadg', 'painting', 'vitral', 'lavab', 'tapiz', 'relcu', 'cal', 'escba'].includes(o.t)) continue; if (o.over ? o.y > 3 : o.y !== 3) continue; const s = objSprite(o); if (!s || !s.c) continue; const w = footOf(o)[0], c = o.x * 16 + w * 8 + (s.dx || 0), r = s.c.width / 2 + 6; L.push([Math.round(c - r), Math.round(c + r)]); }
  for (const z of ROOMS[m.id].zones || []) if (z[1] === 3 && z[4] === 'baldo') L.push([z[0] * 16, (z[0] + z[2]) * 16]);
  L.sort((a, b) => a[0] - b[0]); const U = []; for (const q of L) { const u = U[U.length - 1]; if (u && q[0] < u[1] + 40) u[1] = Math.max(u[1], q[1]); else U.push(q); } for (const u of U) for (const e of [0, 1]) { const v = ((u[e] + 30) % 80 + 80) % 80; if (v < 14) u[e] += e ? 14 - v : -v; else if (v > 77) u[e] += e ? 94 - v : 0; } PANO = U; try { return roomR(m); } finally { PANO = null; }
};

/* ---- caminos despejados: lo que estorba en la tierra pasa al borde ---- */
const ESTORBA = new Set(['lamp', 'logs', 'pot', 'scarecrow', 'carte', 'crate', 'barrel', 'sack', 'cart', 'bench', 'seat']);
function caminos(m) {
  if (!m || m.w < AW) return;
  for (let y = 46; y < 52; y++) for (let x = 110; x < 142; x++) { const k = m.i(x, y); if (m.hi[k] || m.g[k] === GR.CLIFF) { m.hi[k] = 0; m.g[k] = 0; } } // la loma del sur de Mitria parecía césped y era un muro
  for (let y = 77; y < 82; y++) for (let x = 107; x < 114; x++) if (m.gt(x, y) === 0) { const o = m.at(x, y); if (o && NATU.has(o.t)) m.del(o); m.g[m.i(x, y)] = GR.DIRT; } // sitio para rodear la estatua del Faro
  m.objs.filter(o => o.t === 'tree' && !o.gd && o.x > 104 && o.x < 114 && o.y > 77 && o.y < 83).forEach(o => m.del(o));
  for (const o of m.objs.filter(o => o.t === 'gseta' && !o.pl)) { // setas gigantes en mitad del sendero: a la orilla, quitando el árbol que haya
    const [w, h] = footOf(o), cas = (X, Y) => { const L = []; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) L.push([X + i, Y + j]); return L; }, tierra = (X, Y) => cas(X, Y).some(([a, b]) => m.gt(a, b) === GR.DIRT); if (!tierra(o.x, o.y)) continue; m.del(o); let r = null, bd = 99;
    for (let y = -4; y <= 4; y++) for (let x = -5; x <= 5; x++) { const X = o.x + x, Y = o.y + y, d = Math.hypot(x, y); if (d >= bd || !cas(X, Y).every(([a, b]) => { if (!m.in(a, b) || m.gt(a, b) !== 0 || m.hi[m.i(a, b)] || m.warps.some(q => q.x === a && Math.abs(q.y - b) < 3)) return false; const q = m.at(a, b); return !q || q.t === 'tree' && !q.gd || NATU.has(q.t); })) continue; bd = d; r = [X, Y]; }
    if (r) { for (const [a, b] of cas(...r)) { const q = m.at(a, b); if (q) m.del(q); } [o.x, o.y] = r; } m.add(o);
  }
  if (!m.objs.some(o => o.cr)) for (let y = 7; y < m.h; y++) for (let x = 140; x < m.w - 1; x++) { // las crestas de la sierra llevan pinos: se ve que por ahí no se pasa
    const h = (a, b) => m.in(a, b) && m.hi[m.i(a, b)]; if (!h(x, y) || !h(x, y - 6) && y > 12 && !h(x - 1, y) && !h(x + 1, y)) continue; if (y < 12 && h(x - 5, y) && h(x + 5, y)) continue; let bor = 0; for (let i = 1; i < 6; i++) if (!h(x - i, y) || !h(x + i, y) || !h(x, y - i) && y - i > 0) bor = 1; if (!bor || (x * 2 + (y >> 1) * 3) % 5 || y & 1) continue; m.add({ t: 'tree', x, y, k: 'pine', age: 3, hp: 1e9, fr: 0, fix: 1, cr: 1 }); }
  const via = (x, y) => [GR.DIRT, GR.BRIDGE].includes(m.gt(x, y)), puerta = new Set(m.warps.flatMap(w => [0, 1, 2].map(d => w.x + ',' + (w.y + d))));
  m.objs.filter(o => o.t === 'tree' && !o.gd && [[120, 10], [126, 9], [126, 11]].some(q => q[0] === o.x && q[1] === o.y)).forEach(o => m.del(o)); // tapaban una casa de Mitria
  for (const o of m.objs.slice()) {
    if (o.pl || o.over || o.hz || o.x > 214 && o.x < 246 && o.y > 56 && o.y < 78 || !(ESTORBA.has(o.t) || o.t === 'tree' && !o.gd) || !via(o.x, o.y)) continue; const [w, h] = footOf(o); let r = null, bd = 99; m.del(o);
    for (let y = -4; y <= 4; y++) for (let x = -5; x <= 5; x++) { const d = Math.hypot(x, y), X = o.x + x, Y = o.y + y; if (d >= bd || !m.free(X, Y, w, h)) continue; let ok = 1; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (via(X + i, Y + j) || puerta.has((X + i) + ',' + (Y + j)) || m.gt(X + i, Y + j) !== 0) ok = 0; if (ok) { bd = d; r = [X, Y]; } }
    if (r) { o.x = r[0]; o.y = r[1]; m.add(o); } else if (o.t !== 'tree' && o.t !== 'logs') m.add(o);
  }
  for (const o of m.objs.filter(o => o.t === 'lamp' && !o.pl && o.y < 50)) if (m.objs.some(q => q.t === 'tree' && q.age > 1 && Math.abs(q.x - o.x) < 3 && q.y >= o.y && q.y - o.y < 4)) m.del(o); // farolas metidas en una copa
  const c = m.objs.find(o => o.t === 'carte' && o.x === 134 && o.y === 22); if (c && m.free(124, 25)) { m.del(c); c.x = 124; c.y = 25; m.add(c); }
}
const genA = genValle; genValle = function (s) { const m = genA(s); caminos(m); return m; };
const loadA = load; load = function () { const r = loadA.apply(this, arguments); if (r && G.maps && G.maps.valle) { const c = G.maps.house, a = c.objs.find(o => o.t === 'ptree' && o.x === 3 && o.y === 9 && !o.pl); if (a && c.free(11, 16)) { c.del(a); a.x = 11; a.y = 16; c.add(a); } // cerezo en la salida del dormitorio
    caminos(G.maps.valle); G.maps.valle.ch = {}; } return r; };
