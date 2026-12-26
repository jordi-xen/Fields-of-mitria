'use strict';
/* ===== Mitria crece: ayuntamiento, zonas comunes, decoración y huertos de alquiler ===== */

/* ---- terrenos: PARC eran las parcelas en venta y ahora son zonas comunes (parque.js); HUER se alquilan en Áurea ---- */
const PARC = [
  { id: 'roble', n: 'Parcela del Roble', x: 121, y: 35, w: 10, h: 8, p: 1500, d: 'Junto al camino, al este del pueblo.', s: [125, 34] },
  { id: 'loma', n: 'Parcela de la Loma', x: 133, y: 35, w: 11, h: 8, p: 2200, d: 'Al lado del Roble, con vistas a la loma.', s: [138, 34] },
  { id: 'sendero', n: 'Parcela del Sendero', x: 129, y: 54, w: 14, h: 10, p: 4000, d: 'Al sur, pegada al camino de la ciudad.', s: [143, 58] },
  { id: 'faro', n: 'Gran Parcela del Faro', x: 124, y: 68, w: 16, h: 12, p: 7500, d: 'La más grande, cerca del Faro y del mar.', s: [132, 67] },
];
const HUER = [
  { id: 'h1', n: 'Huerto 1 · La Regadera', x: 217, y: 62, w: 8, h: 6, s: [224, 61] }, { id: 'h2', n: 'Huerto 2 · El Caracol', x: 217, y: 70, w: 8, h: 6, s: [224, 69] },
  { id: 'h3', n: 'Huerto 3 · La Mariquita', x: 229, y: 62, w: 8, h: 6, s: [229, 61] }, { id: 'h4', n: 'Huerto 4 · El Espantajo', x: 229, y: 70, w: 8, h: 6, s: [229, 69] },
];
const RENTA = 15, IMPAGO = 3, cuotaH = e => RENTA * (e && e.g ? 2 : 1); // el grande cuesta el doble
const inP = (q, x, y) => x >= q.x && y >= q.y && x < q.x + q.w && y < q.y + q.h, has = (k, id) => { const p = P(); return !!(p && p[k] && p[k][id]); };
/* ¿se puede cultivar aquí? / ¿se puede construir aquí? */
function mine(x, y) { return PARC.some(q => inP(q, x, y) && has('terr', q.id)) || HUER.some(q => inP(q, x, y) && has('huer', q.id)); }
const bmine = (x, y) => x < 66 && y < 57 || PARC.some(q => inP(q, x, y) && has('terr', q.id));

/* ---- suelos ---- */
const joint = (X, Y, w, h, off) => { const r = Math.floor(Y / h), k = ((X + (r & 1) * off) % w + w) % w; return [r, Math.floor((X + (r & 1) * off) / w), k === 0 || Y % h === 0, k === 1 || Y % h === 1]; };
const flo = (c, w, h, off) => (X, Y) => { const [r, q, e, l] = joint(X, Y, w, h, off), b = sh(c, (hash(r, q, 41) - .5) * .22); return e ? sh(c, -.42) : l ? sh(b, .28) : hash(X, Y, 42) > .95 ? sh(b, -.14) : b; };
XT[GR.F_WOOD] = { b: () => GR.GRASS, sq: 1, c: flo('#c98c54', 32, 5, 13) }; XT[GR.F_TILE] = { b: () => GR.GRASS, sq: 1, c: (X, Y) => { const a = (X >> 3) + (Y >> 3) & 1, e = X % 8 === 0 || Y % 8 === 0; return e ? '#b8a4a8' : a ? '#f4ebe4' : '#dfa8a0'; } }; XT[GR.F_BRICK] = { b: () => GR.GRASS, sq: 1, c: flo('#b8705a', 10, 5, 5) };
const FLOORP = { p_plank: GR.F_WOOD, p_tile: GR.F_TILE, p_brick: GR.F_BRICK }, FLOORB = { [GR.F_WOOD]: 'p_plank', [GR.F_TILE]: 'p_tile', [GR.F_BRICK]: 'p_brick' };
for (const k in FLOORP) { OS[k] = () => { const p = new Pix(18, 18); p.rect(0, 0, 18, 18, INK); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) p.set(x + 1, y + 1, XT[FLOORP[k]].c(x + 32, y + 32)); return p; }; DKEY[k] = () => ''; FLAT.add(k); WALKO.add(k); }

/* ---- paredes: se unen solas; bajas por delante cuando estás dentro ---- */
const MURO = { hw_m: { c: '#c08050', t: '#8a5236', k: 'm' }, hw_l: { c: '#c06a54', t: '#e8d4bc', k: 'l' }, hw_p: { c: '#a8a0ac', t: '#7c7488', k: 'p' }, hw_y: { c: '#f6e4c0', t: '#9a5e3c', k: 'y' } };
const isHW = o => !!o && o.t.startsWith('hw_'), hwAt = (x, y) => { const m = G.map, o = m && m.id === 'valle' && m.at(x, y); return isHW(o) ? o : null; };
const matOf = o => { if (MURO[o.t]) return o.t; for (const [a, b] of [[-1, 0], [1, 0], [-2, 0], [2, 0], [0, -1], [0, 1]]) { const q = hwAt(o.x + a, o.y + b); if (q && MURO[q.t]) return q.t; } return 'hw_y'; };
const lowW = o => { const h = G.home; return h && o.y > h.ya && [-1, 0, 1].some(i => h.set.has((o.x + i) + ',' + (o.y - 1))) && !h.set.has(o.x + ',' + (o.y + 1)) && ![-1, 1].some(i => h.set.has((o.x + i) + ',' + o.y)) ? 1 : 0; };
const hwKey = o => { const n = (a, b) => hwAt(o.x + a, o.y + b) ? 1 : 0, p = P(), op = o.t === 'hw_d' && (G.home || p && G.map && dist(p.x, p.y, o.x * 16 + 8, o.y * 16 + 10) < 26) ? 1 : 0; return [matOf(o), n(-1, 0), n(1, 0), n(0, -1), n(0, 1), G.map && G.map.id === 'valle' ? lowW(o) : 0, op, o.t === 'hw_v' && G.night > .4 ? 1 : 0, o.x & 1].join(); };
function muroPix(o) {
  const [mt, L, Rr, U, D, low, op, lit, od] = hwKey(o).split(',').map((v, i) => i ? +v : v), M0 = MURO[mt], p = new Pix(16, 40), c = M0.c, H = low ? 8 : 24, y0 = 40 - H;
  if (o.t === 'hw_d' && U && D && !L && !Rr) { p.rect(1, 25, 14, 14, '#a8584a'); p.rect(2, 26, 12, 12, '#d88a6a'); for (let y = 28; y < 38; y += 3) p.rect(3, y, 10, 1, '#f0b088'); return p; }
  // cara frontal
  for (let y = y0; y < 40; y++) for (let x = 0; x < 16; x++) {
    const X = x + od * 16, v = y - y0; let k = c;
    if (M0.k === 'm') k = v % 6 === 5 ? sh(c, -.42) : v % 6 === 0 ? sh(c, .3) : hash(X >> 2, v / 6 | 0, 44) > .72 ? sh(c, -.12) : c;
    else if (M0.k === 'l') { const [r, q, e] = joint(X, v, 8, 4, 4); k = e ? sh(M0.t, -.12) : sh(c, (hash(r, q, 45) - .45) * .5); }
    else if (M0.k === 'p') { const [r, q, e, l] = joint(X, v, 11, 6, 5); k = e ? sh(c, -.4) : l ? sh(c, .4) : sh(c, (hash(r, q, 46) - .5) * .35); }
    else k = hash(X, v, 47) > .94 ? sh(c, -.1) : c;
    p.set(x, y, v < 2 ? sh(C(k), -.28) : k);
  }
  if (M0.k === 'y' && !low) { p.rect(0, y0, 16, 3, M0.t); p.rect(0, 37, 16, 3, M0.t); p.rect(0, y0, 16, 1, sh(M0.t, .3)); if (!L || od) { p.rect(0, y0, 3, 24, M0.t); p.rect(0, y0, 1, 24, sh(M0.t, .3)); } if (!Rr) p.rect(13, y0, 3, 24, M0.t); }
  p.rect(0, 39, 16, 1, INK); if (!L) { p.rect(0, y0, 1, H, INK); p.rect(1, y0 + 1, 1, H - 2, sh(c, .35)); } if (!Rr) { p.rect(15, y0, 1, H, INK); p.rect(14, y0 + 1, 1, H - 2, sh(c, -.3)); }
  // remate superior
  const ty = y0 - 16, tc = M0.k === 'l' ? '#d8b8a0' : M0.k === 'p' ? '#c8c0cc' : '#a8683f'; p.rect(0, ty, 16, 16, tc); if (!U) { p.rect(0, ty, 16, 1, INK); p.rect(0, ty + 1, 16, 1, sh(tc, .4)); } if (!L) { p.rect(0, ty, 1, 16, INK); p.rect(1, ty + 1, 1, 15, sh(tc, .35)); } if (!Rr) { p.rect(15, ty, 1, 16, INK); p.rect(14, ty + 1, 1, 15, sh(tc, -.25)); } if (!D) p.rect(0, ty + 15, 16, 1, INK); if (L || Rr) p.rect(L ? 0 : 5, ty + 8, L && Rr ? 16 : 11, 1, sh(tc, -.18)); if (U || D) p.rect(8, U ? ty : ty + 8, 1, U && D ? 16 : 8, sh(tc, -.18));
  if (o.t === 'hw_v' && !low) { p.rect(2, y0 + 4, 12, 14, INK); p.rect(3, y0 + 5, 10, 12, '#fff4dc'); p.rect(4, y0 + 6, 8, 10, lit ? '#ffd878' : '#7cc0e0'); if (!lit) { p.line(5, y0 + 12, 9, y0 + 7, '#c8ecf8'); p.line(8, y0 + 14, 11, y0 + 10, '#c8ecf8'); } p.rect(7, y0 + 6, 1, 10, '#fff4dc'); p.rect(4, y0 + 10, 8, 1, '#fff4dc'); p.rect(1, y0 + 17, 14, 4, INK); p.rect(2, y0 + 18, 12, 2, '#a8583a'); for (const [x, k] of [[3, '#ff7a9a'], [6, '#ffd45a'], [9, '#ff7a9a'], [12, '#ffffff']]) { p.rect(x, y0 + 15, 2, 2, k); p.set(x + 1, y0 + 17, '#4aa85a'); } }
  if (o.t === 'hw_d') { if (low) { for (let y = ty; y < 40; y++) for (let x = L ? 0 : 1; x < (Rr ? 16 : 15); x++) p.set(x, y, 0); p.rect(1, 25, 14, 14, '#a8584a'); p.rect(2, 26, 12, 12, '#d88a6a'); for (let y = 28; y < 38; y += 3) p.rect(3, y, 10, 1, '#f0b088'); } else { p.rect(1, y0 + 1, 14, 23, INK); p.rect(2, y0 + 2, 12, 22, op ? '#3a2434' : '#d0583f'); if (op) { p.rect(2, y0 + 2, 3, 22, '#d0583f'); p.rect(2, y0 + 2, 1, 22, '#f09070'); p.rect(5, 37, 9, 2, '#c98c54'); } else { p.rect(2, y0 + 2, 12, 1, '#ffb090'); p.rect(5, y0 + 2, 1, 22, '#963a30'); p.rect(9, y0 + 2, 1, 22, '#963a30'); p.ell(8, y0 + 7, 2, 2, INK, 1); p.rect(7, y0 + 6, 2, 2, lit ? '#ffd878' : '#c8ecf8'); p.rect(12, y0 + 13, 1, 2, '#ffd45a'); } } }
  return p;
}
for (const k of ['hw_m', 'hw_l', 'hw_p', 'hw_y', 'hw_v', 'hw_d']) { OS[k] = muroPix; DKEY[k] = hwKey; NOSH.add(k); } WALKO.add('hw_d');

const iconH = icon; icon = function (id, tier = 0) { // en la mochila, las piezas se ven a lo ancho
  if (!id || !id.startsWith('hw_')) return iconH(id, tier); return memo('ich' + id, () => { const M = id === 'hw_v' || id === 'hw_d' ? 'hw_y' : id, s = muroPix({ t: id, x: -9, y: -9 }), b = muroPix({ t: M, x: -9, y: -9 }), p = new Pix(16, 16), full = id === 'hw_v' || id === 'hw_d'; for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) p.set(x, y, full ? s.get(x, 16 + Math.floor(y * 1.5)) : y < 5 ? b.get(x, y * 3) : b.get(x, 16 + Math.floor((y - 4) * 2))); return p.cv(); });
};

/* ---- tejados: una lámpara colgada en un cuarto cerrado levanta el tejado entero ---- */
const TEJA = { hr_r: '#c8503f', hr_a: '#3f7aa8', hr_v: '#4a8a5a', hr_o: '#6a4a5a' };
for (const k in TEJA) { OS[k] = () => { const p = new Pix(18, 30); part(p, 0, 0, 18, 30, q => { q.rect(8, 0, 1, 14, IRON.b); q.poly([[8, 12], [2, 21], [15, 21]], TEJA[k]); q.poly([[8, 12], [2, 21], [7, 21]], sh(TEJA[k], .3)); q.ell(8.5, 23, 3, 3, '#ffe08a'); }); return p; }; DKEY[k] = () => ''; NOSH.add(k); DDY[k] = -34; LIGHTS[k] = [78, '#ffd89a']; }
function floodHome(x, y) { // celdas cerradas por paredes; null si está abierto
  const m = G.maps.valle, seen = new Set(), st = [[x, y]], wl = []; while (st.length) { const [a, b] = st.pop(), k = a + ',' + b; if (seen.has(k)) continue; if (!m.in(a, b)) return null; const o = m.at(a, b); if (isHW(o)) { wl.push(o); continue; } if (SOLIDG.has(m.gt(a, b)) || !bmine(a, b)) return null; seen.add(k); if (seen.size > 150) return null; st.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]); }
  if (isHW(m.at(x, y))) return null; const cols = {}; let ya = 1e9, yb = -1, xa = 1e9, xb = -1; const put = (a, b) => { const c = cols[a] = cols[a] || [b, b]; c[0] = Math.min(c[0], b); c[1] = Math.max(c[1], b); ya = Math.min(ya, b); yb = Math.max(yb, b); xa = Math.min(xa, a); xb = Math.max(xb, a); };
  for (const k of seen) { const [a, b] = k.split(',').map(Number); for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (seen.has((a + i) + ',' + (b + j)) || hwAtV(a + i, b + j)) put(a + i, b + j); } const doors = new Set(wl.filter(o => o.t === 'hw_d').map(o => o.x + ',' + o.y));
  return { set: seen, doors, cols, xa, xb, ya, yb };
}
const hwAtV = (x, y) => { const o = G.maps.valle.at(x, y); return isHW(o); };
function homesUp() {
  const m = G.maps.valle; if (!m) return; const L = m.objs.filter(o => TEJA[o.t]); m.ents = m.ents.filter(e => e.k !== 'roof'); G.homes = [];
  for (const o of L) { if (G.homes.some(h => h.set.has(o.x + ',' + o.y))) continue; const h = floodHome(o.x, o.y); if (!h) continue; h.o = o; h.k = o.t + G.sea + Object.entries(h.cols).map(([x, c]) => [x - h.xa, c[0] - h.ya, c[1] - h.ya]).join(';'); G.homes.push(h); m.ents.push({ k: 'roof', x: (h.xa + h.xb + 1) * 8, y: (h.yb + 1) * 16 - .5, home: h, an: 0 }); }
}
const roofCv = h => memo('roof' + h.k, () => {
  const W0 = (h.xb - h.xa + 1) * 16 + 8, Hh = (h.yb - h.ya) * 16 + 40, p = new Pix(W0, Hh), c = TEJA[h.o.t], cols = h.cols, N = h.xb - h.xa + 1;
  for (let x = 1; x < W0 - 1; x++) {
    const tx = clamp(Math.floor((x - 4) / 16), 0, N - 1), q = cols[h.xa + tx]; if (!q) continue; const a = (q[0] - h.ya) * 16 + 3, b = (q[1] - h.ya) * 16 + 36, r = a + Math.round((b - a) * .3);
    for (let y = a; y < b; y++) { const inx = y < a + 9 ? (a + 9 - y) * 1.1 : 0; if (x < 1 + inx || x > W0 - 2 - inx) continue; const back = y < r, v = back ? r - y : y - r, rw = Math.floor(v / 7), k = (x + (rw & 1) * 5) % 10, e = v % 7 === 6 || (v % 7 === 5 && (k === 0 || k === 9)); let col = sh(c, (hash(rw, Math.floor((x + (rw & 1) * 5) / 10), 51) - .5) * .3 + (back ? -.2 : .04)); if (e || k === 0) col = sh(c, back ? -.5 : -.36); else if (v % 7 === 0 && !back) col = sh(c, .26); if (Math.abs(y - r) < 2) col = sh(c, y < r ? .5 : .3); if (y > b - 4) col = y === b - 4 ? '#fff0d4' : '#e0c49a'; if (G.sea === 3 && !e && y < b - 4 && (noise(x / 9, y / 6, 52) > .36 || y < r + 6)) col = back ? '#c4d2e8' : '#f2f8ff'; p.set(x, y, col); }
  }
  for (const s of [0, 1]) { const q = cols[s ? h.xb : h.xa], a = (q[0] - h.ya) * 16 + 3, b = (q[1] - h.ya) * 16 + 36, r = a + Math.round((b - a) * .3); for (let y = r; y < b; y++) { const X0 = s ? W0 - 2 : 1, d = s ? -1 : 1; p.set(X0, y, '#fff0d4'); p.set(X0 + d, y, '#e0c49a'); p.set(X0 + d * 2, y, sh(c, -.45)); } } p.outline(INK); const cx = Math.round(W0 * .74), q = cols[h.xa + clamp(cx - 4 >> 4, 0, N - 1)], ry = (q[0] - h.ya) * 16 + 12; p.rect(cx - 6, ry - 11, 12, 20, INK); for (let y = 0; y < 18; y++) for (let x = 0; x < 10; x++) p.set(cx - 5 + x, ry - 10 + y, y < 3 ? '#c8b8b0' : (y % 4 === 0 || (x + (y >> 2) % 2 * 3) % 6 === 0) ? '#8a4a40' : '#b8685a'); return p.cv();
});
const drawEntH = drawEnt; drawEnt = function (e, c, t) {
  if (e.k !== 'roof') return drawEntH(e, c, t); const h = e.home; if (G.home === h) return; const s = roofCv(h), x = h.xa * 16 - 4 - c.x, y = h.ya * 16 - 36 - c.y, p = P(); if (x > VW || y > VH || x + s.width < 0 || y + s.height < 0) return;
  const beh = p.y < (h.ya + 1) * 16 && p.y > h.ya * 16 - 30 && p.x > h.xa * 16 && p.x < h.xb * 16 + 16; if (beh) X.globalAlpha = .5; X.drawImage(s, x, y); X.globalAlpha = 1; if (G.night > .1 || G.sea === 3) smoke(x + Math.round(s.width * .74), y + 2, t);
};
const lightH = lightOf; lightOf = function (o) { if (TEJA[o.t]) return G.home && G.home.o === o ? LIGHTS[o.t] : null; if (o.t === 'hw_v') return G.night > .4 && !(G.homes || []).some(h => h !== G.home && h.set.has(o.x + ',' + (o.y + 1))) ? [32, '#ffd080'] : null; if (o.t === 'hw_d') return G.night > .4 && !G.home ? [26, '#ffc070'] : null; if (['farolp', 'gramola'].includes(o.t) && G.night < .3 && G.map.id === 'valle') return null; return lightH(o); };
const weatherH = weather; weather = function (c, t) { if (!G.home) weatherH(c, t); };
const surviveH = survive; survive = function (dm, dt) { const m = G.map; if (!G.home || m.id !== 'valle') return surviveH(dm, dt); const a = m.indoor; m.indoor = 1; try { surviveH(dm, dt); } finally { m.indoor = a; } };
const updateH = update; update = function (dt) { updateH(dt); if (!G.map || G.mode !== 'play') return; if ((G.hoT = (G.hoT || 0) - dt) <= 0) { G.hoT = .4; homesUp(); } const p = P(), k = (p.x >> 4) + ',' + (p.y - 3 >> 4); G.home = G.map.id === 'valle' && (G.homes || []).find(h => h.set.has(k) || h.doors.has(k)) || null; };

/* ---- decoración: 12 objetos baratos en Mitria, 15 caros en Áurea; ninguno se repite ---- */
Object.assign(OS, {
  alf_r: o => OS.rrug({ ...o, w: 4, h: 3, c: '#f6e2c0', q: '#5a9a7a' }), alf_a: o => OS.rrug({ ...o, w: 5, h: 3, c: '#7a2a4a', q: '#f0c050' }),
  columpio: () => { const p = new Pix(36, 48); part(p, 0, 0, 36, 48, q => { q.line(4, 46, 8, 4, HW.b, 3); q.line(31, 46, 27, 4, HW.b, 3); boards(q, 4, 3, 28, 4, HW.l, { s: 4, seed: 2 }); q.rect(17, 7, 1, 20, '#e8d0a0'); q.ell(17.5, 32, 7, 7, '#4a4458'); q.ell(16, 30, 4, 2, '#7a7488', 1); }); p.ell(17.5, 32.5, 3, 3, INK, 1); return p; },
  molin: o => { const p = new Pix(26, 40), f = (o.f || 0) * TAU / 16; part(p, 11, 14, 4, 26, q => { q.rect(1, 0, 2, 25, '#f4e4d0'); q.rect(2, 0, 1, 25, '#d0b498'); }); part(p, 0, 0, 26, 27, q => { ['#ff6a7a', '#ffd45a', '#5ac8e0', '#8ae07a'].forEach((c, i) => { const a = f + i * Math.PI / 2, u = a + .7; q.poly([[12, 13], [12 + Math.cos(a) * 11, 13 + Math.sin(a) * 11], [12 + Math.cos(u) * 7, 13 + Math.sin(u) * 7]], c); }); q.ell(12, 13, 1.5, 1.5, '#fff', 1); }); return p; },
  farolp: o => { const p = new Pix(24, 42), l = o.on; part(p, 0, 0, 24, 42, q => { q.rect(3, 3, 2, 38, HW.b); q.rect(3, 3, 14, 2, HW.a); q.rect(14, 5, 1, 4, IRON.b); q.ell(14, 16, 7, 7, l ? '#ffb84a' : '#e8604a'); for (const x of [10, 14, 18]) q.line(x, 10, x, 22, l ? '#ffe08a' : '#f08a6a'); q.rect(11, 8, 7, 2, IRON.b); q.rect(11, 23, 7, 2, IRON.b); q.rect(14, 25, 1, 5, '#ffd45a'); }); return p; },
  ciervo: () => { const p = new Pix(34, 40); part(p, 0, 0, 34, 40, q => { for (const x of [7, 12, 19, 23]) q.rect(x, 26, 2, 13, '#a8683a'); q.ell(15, 23, 11, 6, '#c98a4e'); q.line(23, 20, 25, 13, '#c98a4e', 5); q.ell(26, 11, 5, 4, '#c98a4e'); q.rect(29, 12, 3, 2, '#5a3428'); q.line(24, 8, 21, 1, '#e8d0a0'); q.line(22, 4, 18, 3, '#e8d0a0'); q.line(27, 8, 30, 1, '#e8d0a0'); q.line(29, 4, 32, 4, '#e8d0a0'); for (const [x, y] of [[9, 20], [13, 22], [17, 19]]) q.rect(x, y, 2, 2, '#fff0d0'); q.ell(4, 20, 2, 2, '#fff0d0'); }); p.rect(26, 10, 2, 2, OUT); return p; },
  taseta: () => { const p = new Pix(22, 24); part(p, 0, 0, 22, 24, q => { q.poly([[7, 12], [14, 12], [16, 23], [5, 23]], '#f6e6cc'); q.ell(10.5, 9, 9, 7, '#e8506a'); q.rect(2, 12, 18, 2, '#ffc0c0'); }); for (const [x, y, r] of [[7, 7, 1.4], [13, 5, 1], [15, 10, 1.4]]) p.ell(x, y, r, r, '#fff', 1); return p; },
  piano: () => { const p = new Pix(36, 42); part(p, 0, 0, 36, 42, q => { q.rect(1, 6, 32, 32, '#4a2c3c'); q.rect(1, 6, 32, 3, '#8a5668'); q.rect(1, 9, 3, 29, '#6a4054'); q.rect(0, 22, 34, 4, '#6a4054'); q.rect(2, 26, 30, 4, '#fff8f0'); q.rect(5, 38, 3, 2, IRON.b); q.rect(26, 38, 3, 2, IRON.b); q.rect(12, 12, 10, 8, '#fff4dc'); q.rect(6, 0, 4, 6, '#ffe8b0'); q.rect(7, 0, 2, 2, '#ff9a3a'); }); for (let x = 4; x < 32; x += 2) p.rect(x + 1, 27, 1, x % 6 ? 2 : 4, x % 6 ? '#2a1a28' : '#d8c8c0'); for (let x = 14; x < 22; x += 2) p.rect(x, 14 + x % 3, 1, 3, '#4a2c3c'); return p; },
  fuentem: o => { const p = new Pix(40, 50), f = o.f || 0; part(p, 0, 0, 40, 50, q => { q.ell(19, 39, 18, 9, '#d8d0e0'); q.ell(19, 37, 16, 6, '#58b8e8', 1); q.rect(16, 18, 6, 20, '#e8e0ec'); q.rect(16, 18, 2, 20, '#ffffff'); q.ell(19, 18, 10, 4, '#d8d0e0'); q.ell(19, 17, 8, 2, '#8ad8f4', 1); q.rect(17, 7, 4, 10, '#e8e0ec'); q.ell(19, 6, 3, 3, '#f0c050'); }); for (const [x, d] of [[10, 0], [28, 2], [14, 3], [25, 1]]) for (let y = 19; y < 36; y++) if ((y + f * 2 + d) % 5 < 3) p.set(x, y, '#d8f4ff'); p.rect(11 + f, 38, 5, 1, '#d8f4ff'); p.rect(23 - f, 40, 6, 1, '#d8f4ff'); return p; },
  cisne: () => { const p = new Pix(36, 40), lf = (q, x, y, r) => { q.ell(x, y, r, r, '#5aa85a'); for (let i = 0; i < r * 5; i++) q.set(x + (hash(i, x, 61) - .5) * r * 1.6, y + (hash(i, y, 62) - .5) * r * 1.6, hash(i, 3, 63) > .5 ? '#8ad07a' : '#3a7a4a'); }; part(p, 0, 0, 36, 40, q => { q.rect(6, 30, 23, 9, '#b8604a'); q.rect(6, 30, 23, 2, '#e08a6a'); lf(q, 15, 24, 9); lf(q, 7, 20, 5); lf(q, 25, 18, 4); lf(q, 27, 12, 4); lf(q, 25, 6, 4); q.poly([[28, 5], [34, 7], [28, 9]], '#f0a030'); }); p.rect(25, 4, 2, 2, OUT); return p; },
  gramola: o => { const p = new Pix(28, 42), f = (o.f || 0); part(p, 0, 0, 28, 42, q => { q.ell(13, 13, 12, 12, '#a83a4a'); q.rect(1, 13, 25, 26, '#a83a4a'); q.rect(1, 36, 25, 3, '#6a2434'); q.ell(13, 13, 9, 9, '#ffd878', 1); q.rect(4, 13, 19, 8, '#ffd878'); q.rect(6, 25, 15, 9, '#3a2434'); }); ['#ff6a8a', '#ffd45a', '#5ae0d0', '#8a9aff'].forEach((c, i) => { p.rect(3, 12 + i * 6, 2, 5, ['#ff6a8a', '#ffd45a', '#5ae0d0', '#8a9aff'][(i + f) % 4]); p.rect(22, 12 + i * 6, 2, 5, ['#ff6a8a', '#ffd45a', '#5ae0d0', '#8a9aff'][(i + f + 2) % 4]); }); p.ell(13, 14, 5, 5, '#2a1a28', 1); p.ell(13, 14, 1, 1, '#e85a6a', 1); for (let x = 8; x < 20; x += 3) p.rect(x, 26, 1, 7, '#c89a5a'); return p; },
  acuario: o => { const p = new Pix(36, 38), f = o.f || 0; part(p, 0, 0, 36, 38, q => { q.rect(2, 25, 30, 11, '#6a4a5a'); q.rect(2, 25, 30, 2, '#9a7084'); q.rect(1, 3, 32, 23, '#3f9ac8'); q.rect(1, 3, 32, 2, '#d8f4ff'); q.rect(2, 21, 30, 4, '#f0d8a0'); q.line(6, 21, 7, 11, '#4ab87a', 2); q.line(27, 21, 26, 14, '#e8708a', 2); }); for (const [x, y, c, s] of [[8, 9, '#ffb03a', 1], [20, 14, '#ff6a7a', -1], [14, 18, '#ffe06a', 1]]) { const X0 = x + s * f; p.rect(X0, y, 4, 2, c); p.rect(X0 - (s > 0 ? 1 : -4), y - 1, 1, 4, c); p.set(X0 + (s > 0 ? 3 : 0), y, OUT); } p.set(12, 7 - f + 3, '#fff'); p.set(24, 9 - f + 2, '#fff'); return p; },
  busto: () => { const p = new Pix(24, 42); part(p, 0, 0, 24, 42, q => { q.rect(4, 26, 15, 15, '#c8c0d0'); q.rect(4, 26, 15, 2, '#ffffff'); q.rect(2, 38, 19, 3, '#a8a0b4'); q.poly([[3, 26], [7, 18], [16, 18], [20, 26]], '#f0eaf0'); q.ell(11.5, 11, 6, 7, '#f8f4f8'); q.ell(11.5, 5, 7, 4, '#dcd4e0'); q.rect(8, 15, 8, 5, '#dcd4e0'); }); p.rect(8, 10, 2, 1, '#8a8098'); p.rect(13, 10, 2, 1, '#8a8098'); p.rect(11, 11, 1, 3, '#c0b8c8'); p.rect(6, 31, 11, 5, '#e8b83a'); return p; },
  espejo: () => { const p = new Pix(24, 44); part(p, 0, 0, 24, 44, q => { q.ell(11.5, 19, 10, 18, '#e0a83a'); q.ell(11.5, 19, 8, 16, '#a8d8e8', 1); q.poly([[7, 36], [16, 36], [20, 43], [3, 43]], '#c08a2a'); q.ell(11.5, 2, 3, 2, '#ff7a9a'); }); p.line(7, 22, 14, 9, '#f0ffff', 2); p.line(11, 27, 17, 16, '#d8f4fc'); return p; },
  parc: o => { const p = new Pix(34, 38), w = o.own; part(p, 0, 0, 34, 38, q => { q.rect(6, 16, 3, 21, HW.b); q.rect(24, 16, 3, 21, HW.b); boards(q, 1, 4, 31, 17, w ? '#8ac078' : o.hu ? '#e8c070' : HW.hi, { s: 6, seed: 9 }); q.rect(1, 4, 31, 2, w ? '#c8f0a8' : '#fff0c8'); }); if (o.hu) { p.poly([[13, 12], [20, 12], [17, 20]], '#f08a3a'); p.line(16, 11, 14, 7, '#4a9a4a', 1); p.line(17, 11, 20, 7, '#4a9a4a', 1); } else { p.poly([[10, 12], [17, 6], [24, 12]], w ? '#c8503f' : '#8a5236'); p.rect(12, 12, 10, 7, '#fff0d8'); p.rect(16, 14, 3, 5, '#8a5236'); } if (!w) { p.rect(3, 21, 28, 7, INK); p.rect(4, 22, 26, 5, '#e0483f'); for (let x = 6; x < 28; x += 3) p.rect(x, 23, 2, 3, '#fff0d8'); } return p; },
  cobert: () => { const p = new Pix(54, 52); part(p, 0, 0, 54, 52, q => { boards(q, 6, 20, 40, 31, HW.l, { s: 6, seed: 5, v: 1 }); for (let y = 2; y < 22; y++) for (let x = 2 + (y < 8 ? 8 - y : 0); x < 50 - (y < 8 ? 8 - y : 0); x++) q.set(x, y, y % 6 === 5 ? '#35664f' : (x + (y / 6 | 0) * 4) % 9 === 0 ? '#3d785c' : y % 6 === 0 ? '#7ac098' : '#4f9672'); q.rect(18, 28, 16, 23, HW.d); q.rect(19, 29, 14, 22, '#a8583a'); }); p.line(20, 30, 31, 48, HW.d, 2); p.line(31, 30, 20, 48, HW.d, 2); p.line(39, 48, 43, 28, HW.b, 1); p.rect(41, 24, 5, 5, '#b8c0d0'); return p; },
});
Object.assign(FOOT, { alf_r: [4, 3], alf_a: [5, 3], columpio: [2, 1], ciervo: [2, 1], piano: [2, 1], fuentem: [2, 2], cisne: [2, 1], acuario: [2, 1], parc: [2, 1], cobert: [3, 2] });
Object.assign(ANIMR, { molin: () => (G.t * 5 | 0) % 4, fuentem: () => (G.t * 7 | 0) % 3, gramola: () => (G.t * 3 | 0) % 4, acuario: () => Math.round(Math.sin(G.t * 1.2) * 2 + 2) });
Object.assign(DKEY, { alf_r: () => '', alf_a: () => '', columpio: () => '', ciervo: () => '', taseta: () => '', piano: () => '', cisne: () => '', busto: () => '', espejo: () => '', cobert: () => '', farolp: () => G.night > .3 || G.map && G.map.cave ? 1 : 0, parc: o => (has(o.hu ? 'huer' : 'terr', o.pid) ? 1 : 0) + (o.hu ? 'h' : '') });
wOn('farolp', () => ({ on: G.night > .3 || G.map && G.map.cave })); wOn('parc', o => ({ own: has(o.hu ? 'huer' : 'terr', o.pid) })); Object.assign(LIGHTS, { farolp: [56, '#ffb860'], gramola: [44, '#ff9ac0'] }); for (const k of ['alf_r', 'alf_a']) { FLAT.add(k); WALKO.add(k); NOSH.add(k); }

const DECO_M = [['chairs', 90], ['dtable', 180], ['stool', 45], ['nightstand', 120], ['candles', 60], ['basket', 55], ['logs', 70], ['wbench', 260], ['sack', 40], ['bucket', 35], ['crate', 50], ['alf_r', 190], ['columpio', 320], ['molin', 85], ['farolp', 150], ['ciervo', 280], ['taseta', 95]];
const DECO_C = [['books', 900], ['armor', 2400], ['lectern', 850], ['mannequin', 780], ['cakes', 1100], ['cauldron', 1300], ['keg', 700], ['alf_a', 1600], ['piano', 4800], ['fuentem', 6500], ['cisne', 1900], ['gramola', 3600], ['acuario', 2900], ['busto', 2200], ['espejo', 1250]];
const DNAM = { chairs: 'Silla de madera', dtable: 'Mesa de comedor', stool: 'Taburete', nightstand: 'Mesita de noche', candles: 'Velas', basket: 'Cesta', logs: 'Leña apilada', wbench: 'Banco de trabajo', sack: 'Saco', bucket: 'Cubo', crate: 'Cajón', alf_r: 'Alfombra trenzada', columpio: 'Columpio de rueda', molin: 'Molinillo de viento', farolp: 'Farolillo de papel', ciervo: 'Ciervo de jardín', taseta: 'Taburete seta', books: 'Librería noble', armor: 'Armadura antigua', lectern: 'Atril tallado', mannequin: 'Maniquí de sastre', cakes: 'Vitrina de tartas', cauldron: 'Caldero de cobre', keg: 'Barrica de reserva', alf_a: 'Alfombra persa', piano: 'Piano de pared', fuentem: 'Fuente de mármol', cisne: 'Seto cisne', gramola: 'Gramola', acuario: 'Acuario', busto: 'Busto ilustre', espejo: 'Espejo dorado' };
const PIEZAS = { hw_m: ['Pared de madera', 40], hw_l: ['Pared de ladrillo', 60], hw_p: ['Pared de piedra', 75], hw_y: ['Pared de yeso', 50], hw_v: ['Ventana con flores', 80], hw_d: ['Puerta', 120], p_plank: ['Suelo de tarima', 12], p_tile: ['Suelo de baldosa', 18], p_brick: ['Suelo de ladrillo', 15], hr_r: ['Tejado rojo', 700], hr_a: ['Tejado azul', 700], hr_v: ['Tejado verde', 700], hr_o: ['Tejado oscuro', 700], bed: ['Cama', 500], stove: ['Cocina de leña', 900], kitchen: ['Encimera con pila', 1200] };
const mkIt = (id, name, price, desc) => { PLACE[id] = 1; ITEMS[id] = { id, name, cat: 'place', price, place: id, desc }; };
for (const [L, d] of [[DECO_M, 'De la tienda de Pía, en Mitria.'], [DECO_C, 'De la Maison Octavio, en Puerto Áurea.']]) for (const [id, pr] of L) mkIt(id, DNAM[id], pr, d);
for (const id in PIEZAS) mkIt(id, ...PIEZAS[id], id.startsWith('hw_') ? 'Pieza de construcción. Se une sola a las paredes de al lado.' : id.startsWith('hr_') ? 'Cuélgalo dentro de un cuarto cerrado por paredes y puerta: levanta el tejado entero.' : id.startsWith('p_') ? 'Suelo para tu casa. Se recoge con el pico.' : 'Para tu casa nueva.');
Object.assign(XSHOP, { mdeco: { n: 'El Rincón de Pía', s: () => DECO_M }, cluxe: { n: 'Maison Octavio', s: () => DECO_C } });

/* ---- colocar, recoger ---- */
const HOMEO = id => id.startsWith('hw_') || id.startsWith('hr_') || !!FLOORP[id], overP = (x, y) => G.map.objs.find(o => o.over && o.pl && x >= o.x && y >= o.y && x < o.x + footOf(o)[0] && y < o.y + footOf(o)[1]);
const whyNot = (id, x, y) => { if (PIEZAS[id]) return 'Ya no se construyen casas por piezas'; const m = G.map; if (m.id !== 'valle' || !bmine(x, y)) return 'Solo puedes construir en tu granja o en una parcela tuya'; if (id.startsWith('hr_')) return !floodHome(x, y) ? 'El tejado va dentro de un cuarto cerrado con paredes y puerta' : m.objs.some(o => TEJA[o.t] && floodHome(x, y).set.has(o.x + ',' + o.y)) ? 'Este cuarto ya tiene tejado' : ''; return ''; };
const canPH = canPlace; canPlace = function (id, x, y) {
  const m = G.map; if (FLOORP[id]) { const g = m.gt(x, y); return !whyNot(id, x, y) && m.in(x, y) && !m.hi[m.i(x, y)] && [0, 1, 5, 15, 21, 22, 23].includes(g) && g !== FLOORP[id]; } if (id.startsWith('hr_')) return m.id === 'valle' && !SOLIDG.has(m.gt(x, y)) && !whyNot(id, x, y); if (id.startsWith('hw_') && whyNot(id, x, y)) return false;
  if (id.startsWith('alf_')) { const [w, h] = FOOT[id]; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (!m.in(x + i, y + j) || SOLIDG.has(m.gt(x + i, y + j)) || isHW(m.at(x + i, y + j)) || overP(x + i, y + j)) return false; return ['valle', 'house'].includes(m.id); } return canPH(id, x, y);
};
const placeH = place; place = function (id, x, y) {
  const m = G.map; if (!HOMEO(id) && !id.startsWith('alf_')) return placeH(id, x, y); if (!canPlace(id, x, y)) { const w = HOMEO(id) && whyNot(id, x, y); if (w) msg(w); return sfx('no'); } take(id); sfx('chop'); if (FLOORP[id]) { const g = FLOORB[m.gt(x, y)]; if (g) give(g, 1, 1); return m.set(x, y, FLOORP[id]); }
  m.add({ t: id, x, y, pl: 1, ...(id.startsWith('hw_') ? {} : { over: 1 }) }); burst(x * 16 + 8, y * 16 + 8, '#e8d0a8', 7); if (id.startsWith('hr_')) { homesUp(); sfx('level'); }
};
const toolH = toolHit; toolHit = function (id, tx, ty) {
  if (id === 'pick' || id === 'axe') { const m = G.map, o = m.at(tx, ty), v = !o && overP(tx, ty); if (v) { m.del(v); drop(v.t, 1, tx * 16 + 8, ty * 16 + 8); G.hoT = 0; return sfx('chop'); } if (!o && id === 'pick' && FLOORB[m.gt(tx, ty)] && m.id === 'valle' && bmine(tx, ty)) { drop(FLOORB[m.gt(tx, ty)], 1, tx * 16 + 8, ty * 16 + 8); m.set(tx, ty, 0); return sfx('mine'); } } return toolH(id, tx, ty);
};

/* ---- ventanas: constructora, parcelas y huertos ---- */
const ayM = 'Ayuntamiento de Mitria', ayA = 'Ayuntamiento de Áurea';
function payTo(n, lab, fn) { const p = P(); if (p.gold < n) { msg('No te llega el oro'); return sfx('no'); } if (fn() === false) return; withLab(lab, () => { p.gold -= n; }); sfx('coin'); }
Object.assign(W, {
  // la ventana de los huertos está en huertos.js
});
function dropH(q) { const p = P(), m = G.maps.valle; delete p.huer[q.id]; for (let j = 0; j < q.h; j++) for (let i = 0; i < q.w; i++) { const x = q.x + i, y = q.y + j, o = m.at(x, y); if (o && o.t === 'crop') m.del(o); if (m.gt(x, y) === GR.TILL && !m.at(x, y)) { m.g[m.i(x, y)] = 1; m.wet[m.i(x, y)] = 0; } } m.ch = {}; }
const nextH = nextDay; nextDay = function (f) {
  nextH(f); const p = P(), H = p.huer || {}; let ch = 0; for (const q of HUER) { const e = H[q.id]; if (!e) continue; ch = 1; const due = cuotaH(e) * ((e.debt || 0) + 1), nm = q.n.split(' ·')[0]; delete e.sure; if (p.gold >= due) { withLab(`Alquiler ${nm} · ${ayA}`, () => { p.gold -= due; }); e.debt = 0; G.report.l.push(`Alquiler del ${nm}: -${due} de oro`); } else { e.debt = (e.debt || 0) + 1; if (e.debt >= IMPAGO) { dropH(q); G.report.l.push(`${ayA} recupera el ${nm} por impago`); } else G.report.l.push(`${nm}: alquiler sin pagar (${e.debt} de ${IMPAGO} días)`); } } if (ch) save();
};

/* ---- edificios ---- */
Object.assign(BLD, {
  mayt: { w: 9, h: 4, rh: 62, roof: '#3f7a6a', gab: [[78, 40]], arch: 1, win: [14, 32, 110, 128], wall: ['ash', '#f4e4c8'], cols: 1, door: [4, '#a83a4a'], sign: 'a_cup', name: 'Ayuntamiento de Mitria' },
  mdeco: { w: 6, h: 4, rh: 54, roof: '#d86a8a', gab: [[62, 28]], arch: 1, win: [54, 74], shut: '#5ab0a0', big: [60], wall: ['plaster', '#fdf0d8'], door: [1, '#5a9ab0'], sign: 'b_mon', chim: 20, name: 'El Rincón de Pía' },
  mcas: { w: 5, h: 4, rh: 50, roof: '#5a78a8', gab: [[40, 26]], win: [10, 58], shut: '#e0806a', wall: ['plaster', '#f8e4c4'], door: [2, '#a8583a'], chim: 14, name: 'Casa de vecinos' },
  mcas2: { w: 5, h: 4, rh: 50, roof: '#c4704a', gab: [[40, 26]], win: [10, 58], shut: '#5aa08a', wall: ['plaster', '#f4e8d8'], door: [2, '#3f7a8a'], chim: 60, name: 'Casa de vecinos' },
  cobra: { w: 7, h: 4, roof: '#d8953a', door: [3, '#c8603a'], win: [1], name: 'Ladrillo & Hijas, camas y cocinas', city: { fl: 1, c: '#c87a5a', t: '#ffe8c0', w: 'brick', rf: 'gable', rh: 38, shop: '#f0b83a', sign: 'i_bar' } },
  cluxe: { w: 6, h: 4, roof: '#5a3f7a', door: [2, '#d8a83a'], win: [1], name: 'Maison Octavio, decoración', city: { fl: 2, c: '#efdcf0', t: '#fff8ff', rf: 'mans', rh: 34, shop: '#8a4a9a', sign: 'diamond' } },
});
Object.assign(ROOMS, {
  mayt: { f: '#3f6a5a', k: 'column', w: ['#cfe0cc', '#bcd2ba'], z: '#6a4a3a', tile: ['#f0e4d4', '#e0cdb8', '#c4ac98'], fl: 'octo' }, mdeco: { f: '#b85a78', k: 'stripe', w: ['#fdeee0', '#fbd4d4'], z: '#b87a5a' },
  cayt: { f: '#3f5478', k: 'column', w: ['#c8d4ec', '#b4c4e0'], z: '#4a5a80', tile: ['#f0ecf4', '#d8d4e8', '#b0a8c8'], fl: 'diamond' }, cobra: { f: '#a8644a', k: 'timber', w: ['#f0d8b0', '#e4c898'], z: '#8a5a3a', tile: ['#c8b8a8', '#d8c8b8', '#a89888'], fl: 'flag' }, cluxe: { f: '#4a2f6a', k: 'stripe', w: ['#d8b8e8', '#c4a0d8'], z: '#d8a83a', tile: ['#4a3a5a', '#f4ecf8', '#8a78a0'], fl: 'diamond' },
});
Object.assign(LAY, {
  mayt: [['banner', 2, 1, wall({ c: '#3f8a6a' })], ['painting', 4.5, 1, W1], ['banner', 7, 1, wall({ c: '#c8a03a' })], ['painting', 9.5, 1, W1], ['banner', 12, 1, wall({ c: '#3f8a6a' })], ['books', 1, 2], ['gclock', 6, 3], ['books', 9, 2], ['books', 11, 2], ['mostr', 2, 5, { w: 5, sh: 'terr' }], ['rug', 6, 7, { w: 3, h: 4, c: '#3f7a5a' }], ['globe', 9, 5], ['itable', 11, 5], ['stool', 11, 6], ['statue', 13, 4], ['seat', 2, 8], ['seat', 11, 8], ['pstand', 1, 10], ['pstand', 13, 10], ['ptree', 1, 6], ['cat', 4, 9, { c: '#e89a4c' }]],
  mdeco: [['wshelf', 2, 1, W1], ['iwin', 5, 1, W1], ['wreath', 8, 1, W1], ['iwin', 10, 1, W1], ['shelf', 1, 2], ['mostr', 2, 5, { w: 5, sh: 'mdeco' }], ['molin', 9, 3], ['farolp', 10, 3], ['taseta', 11, 4], ['alf_r', 8, 6, { over: 1 }], ['chairs', 8, 7], ['dtable', 9, 7], ['ciervo', 2, 8], ['columpio', 4, 9], ['basket', 1, 9], ['candles', 12, 6], ['logs', 12, 9], ['pstand', 7, 10], ['cat', 10, 9, { c: '#fbf0e0' }]],
  cayt: [['banner', 2, 1, wall({ c: '#3f6ab0' })], ['painting', 5, 1, W1], ['banner', 8, 1, wall({ c: '#c8485a' })], ['painting', 11, 1, W1], ['banner', 14, 1, wall({ c: '#3f6ab0' })], ['books', 1, 2], ['gclock', 7, 3], ['books', 10, 2], ['books', 13, 2], ['mostr', 2, 5, { w: 5, sh: 'huer' }], ['armor', 9, 3], ['busto', 12, 4], ['rug', 7, 7, { w: 3, h: 4, c: '#3f5a9a' }], ['itable', 12, 7], ['stool', 12, 8], ['seat', 2, 8], ['ptree', 1, 10], ['ptree', 14, 10], ['pstand', 10, 5], ['globe', 14, 6], ['sofa', 3, 10, { c: '#4a7ab0' }]],
  cobra: [['rack', 3, 1, W1], ['iwin', 6, 1, W1], ['wshelf', 9, 1, W1], ['shelf', 1, 2], ['mostr', 2, 5, { w: 5, sh: 'obra' }], ['wbench', 9, 4], ['logs', 12, 4], ['cajas', 8, 7, { v: 5 }], ['cajas', 11, 7, { v: 0 }], ['sack', 1, 8], ['sack', 2, 8], ['crate', 1, 9], ['bucket', 4, 9], ['barrel', 12, 9], ['crate', 13, 5], ['stool', 9, 5], ['cat', 5, 8, { c: '#8a8494' }]],
  cluxe: [['starmap', 3, 1, W1], ['painting', 6, 1, W1], ['iwin', 9, 1, W1], ['mostr', 2, 5, { w: 5, sh: 'cluxe' }], ['espejo', 8, 3], ['armor', 9, 3], ['busto', 11, 3], ['alf_a', 7, 7, { over: 1 }], ['piano', 9, 7], ['gramola', 12, 5], ['acuario', 1, 8], ['cisne', 1, 10], ['mannequin', 5, 8, { c: '#8a5ad0' }], ['fuentem', 11, 9], ['lectern', 4, 10], ['crystals', 7, 3, { c: '#c890f4' }]],
});
const ROOMN = { mayt: ayM, mdeco: 'El Rincón de Pía', cayt: ayA, cobra: 'Ladrillo & Hijas', cluxe: 'Maison Octavio', ccafe: 'Café La Gaviota', cbib: 'la biblioteca de Áurea', cbaz: 'el Bazar de Zoe', clon: 'La Lonja', gmuseum: 'el Gran Museo', museum: 'el museo de Mitria', inn: 'la Posada La Olla', shop: 'la Tienda de Brisa', smith: 'la Forja', house: 'casa' };
const citH = cityRooms; cityRooms = function () {
  const Q = citH(), mk3 = (id, w, h, fl, ex, tx, ty) => { const m = Q[id] = room(id, w, h, fl); m.g[m.i(ex, h + 3)] = GR.SLAB; m.warps.push({ x: ex, y: h + 3, to: 'valle', tx, ty }); }; mk3('mayt', 13, 8, GR.TILE, 7, 130, 22); mk3('mdeco', 12, 8, GR.WOOD, 6, 139, 22); mk3('cayt', 14, 8, GR.TILE, 8, 154, 72); mk3('cobra', 13, 8, GR.TILE, 7, 208, 96); mk3('cluxe', 12, 8, GR.TILE, 6, 191, 84); return Q;
};
const interH = interiors; interiors = function () { const Q = interH(); for (const k in ROOMN) if (Q[k]) Q[k].name = ROOMN[k]; return Q; };
const mostrH = XACT.mostr; Object.assign(XACT, {
  mostr(o) { if (o.sh === 'huer') { sfx('open'); G.ui = { k: o.sh, o }; } else mostrH(o); },
  parc(o) { const q = (o.hu ? HUER : PARC).find(z => z.id === o.pid), own = has(o.hu ? 'huer' : 'terr', o.pid); say(q.n, [own ? 'Tu huerto. Usa la azada para labrar y planta lo que quieras.' : `Se alquila por ${RENTA} de oro al día en el Ayuntamiento de Puerto Áurea.`]); },
  columpio() { msg('¡Más alto! Te despeinas un poco.'); }, piano() { [1, 1.25, 1.5, 2].forEach((f, i) => setTimeout(() => sfx('magic', f), i * 170)); msg('Suena una canción que casi recuerdas.'); }, gramola() { sfx('level'); msg('Canción número 7: «El farol y la bruma», en directo.'); }, espejo() { msg('Tu reflejo tarda un segundo de más en saludar.'); }, fuentem() { const p = P(); p.water = clamp(p.water + 20, 0, 100); sfx('water'); }, acuario() { msg('Un pez te mira. Le caes bien.'); }, busto() { msg('Placa: «Alguien importante». No dice quién.'); }, ciervo() { msg('Es de madera. Pestañea solo cuando no miras.'); }, cobert() { msg('Aperos comunitarios. La carretilla tiene nombre: Rocinante.'); }, taseta() { msg('Blandito, para ser una seta.'); },
});

/* ---- vecinos ---- */
Object.assign(NPCS, {
  remedios: { name: 'Remedios', job: 'Alcaldía', look: { hair: '#c8c0d0', hs: 'bun', shirt: '#3f8a6a', pants: '#4a3a5a', skin: 1 }, love: ['tea', 'cakeb', 'violet'], like: ['jam', 'honey', 'daisy'], h: [[0, 'mayt', 4, 4]], say: ['Mitria crece. Yo firmo, sello y vuelvo a firmar.', 'Las cuatro parcelas ya son de todos: parque, quiosco, huerta y merendero.', 'Para el papeleo de las casas, el Ayuntamiento de Puerto Áurea.', 'En la huerta común se puede coger fruta. En la plaza no hay. Insisto: no.'] },
  pia: { name: 'Pía', job: 'Decoración', look: { hair: '#f0a0b0', hs: 'twin', shirt: '#5ab0a0', pants: '#8a4a6a', skin: 2, hat: 'bow' }, love: ['wool', 'honey', 'b_mon'], like: ['clay', 'resin', 'pinecone'], h: [[0, 'mdeco', 4, 4]], say: ['Todo lo hago yo. El ciervo también. Me quedó un ojo raro.', 'Octavio, el de la ciudad, vende lo mismo. ¡Mentira! Lo suyo es más caro.', 'Un farolillo de papel y una silla: ya es un hogar.', 'El molinillo gira aunque no haya viento. Mejor no preguntar.'] },
  fermin: { name: 'Fermín', job: 'Concejalía de Huertos', look: { hair: '#4a3a34', hs: 'short', shirt: '#3f5a9a', pants: '#3a3450', skin: 3, beard: 1 }, love: ['cheese', 'coffee', 'pie'], like: ['wheat', 'egg', 'toast'], h: [[0, 'cayt', 4, 4]], say: ['Quince monedas al día. Ni catorce ni dieciséis.', 'Los huertos están apartados, al este. Aquí las gaviotas lo picotean todo.', 'Tres días sin pagar y vuelve a ser del ayuntamiento. No es personal.', 'Tengo un impreso para pedir impresos.'] },
  berta: { name: 'Berta', job: 'Muebles y cocinas', look: { hair: '#c85a3a', hs: 'spiky', shirt: '#f0b83a', pants: '#4a5a7a', skin: 1, hat: 'cap' }, love: ['i_bar', 'stew', 'hardwood'], like: ['stone', 'wood', 'coffee'], h: [[0, 'cobra', 4, 4]], say: ['Dejé los tejados. Ahora hago camas: también se duerme debajo de algo.', '¿Casa nueva y vacía? Empieza por la cama. Luego, la cocina.', 'Esa encimera aguanta un caballo. No preguntes cómo lo sé.', 'Mis hijas llevan las cuentas. Yo llevo las encimeras.'] },
  octavio: { name: 'Octavio', job: 'Anticuario', look: { hair: '#2a2438', hs: 'long', shirt: '#8a4a9a', pants: '#2a2438', skin: 0 }, love: ['diamond', 'a_cup', 'n_pearl'], like: ['ruby', 'gold', 'opal'], h: [[0, 'cluxe', 4, 4]], say: ['Si tiene que preguntar el precio… se lo digo: es alto.', 'La fuente es de mármol auténtico. El agua también.', 'En Mitria hay una tienda con sillas. Qué pintoresco.', 'El espejo saluda tarde. Por eso cuesta más.'] },
});
Object.assign(TALKX, { remedios: ['Ver casas en venta', () => G.ui = { k: 'casas', i: 0 }], pia: ['Comprar', () => G.ui = { k: 'shop', shop: 'mdeco' }], fermin: ['Huertos de alquiler', () => G.ui = { k: 'huer' }], berta: ['Comprar', () => G.ui = { k: 'shop', shop: 'obra' }], octavio: ['Comprar', () => G.ui = { k: 'shop', shop: 'cluxe' }] });
for (const k of ['remedios', 'pia', 'fermin', 'berta', 'octavio', 'grisu']) for (const f of ['love', 'like']) NPCS[k][f] = NPCS[k][f].filter(i => ITEMS[i]);

/* ---- el terreno ---- */
const MTV = 1, SITES = [[126, 18, 9, 4, 'mayt'], [138, 18, 6, 4, 'mdeco'], [121, 9, 5, 4, 'mcas'], [130, 9, 5, 4, 'mcas2'], [139, 9, 5, 4, 'mcas']];
function dressMitria(m) {
  if (!m || m.w < AW) return; for (const [x, y, to, tx, ty] of [[130, 21, 'mayt', 7, 10], [139, 21, 'mdeco', 6, 10], [154, 71, 'cayt', 8, 10], [208, 95, 'cobra', 7, 10], [191, 83, 'cluxe', 6, 10]]) if (!m.warps.some(w => w.to === to)) m.warps.push({ x, y, to, tx, ty });
  if (m.objs.some(o => o.mt === MTV)) return; for (const o of m.objs) if (o.t === 'bld' && o.x === 205 && o.y === 92) o.b = 'cobra'; else if (o.t === 'bld' && o.x === 189 && o.y === 80) o.b = 'cluxe';
  const near1 = (x, y) => { for (let r = 1; r < 14; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (!inS(x + i, y + j) && m.free(x + i, y + j)) return [x + i, y + j]; }; const S = [[121, 13, 25, 18], ...SITES, ...PARC.map(q => [q.x - 1, q.y - 1, q.w + 2, q.h + 4]), [237, 64, 7, 11], ...HUER.map(q => [q.x - 1, q.y - 1, q.w + 2, q.h + 2]), [221, 78, 9, 4]], inS = (x, y) => S.some(([a, b, w, h]) => x >= a && y >= b && x < a + w && y < b + h);
  for (const o of m.objs.slice()) { const [w, h] = footOf(o); let hit = 0; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (inS(o.x + i, o.y + j)) hit = 1; if (!hit || o.t === 'bld' || o.pv) continue; m.del(o); if (o.pl || o.t === 'gnomo' || o.t === 'xchest') { const q = near1(o.x, o.y); if (q) m.add({ ...o, x: q[0], y: q[1] }); } }
  const A = (t, x, y, o = {}) => { const n = { t, x, y, fix: 1, mt: MTV, ...o }, [w, h] = footOf(n); if (n.over || m.free(x, y, w, h)) m.add(n); }, ar = (x, y, w, h, t) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (m.in(x + i, y + j) && !SOLIDG.has(m.gt(x + i, y + j))) { m.g[m.i(x + i, y + j)] = t; m.hi[m.i(x + i, y + j)] = 0; } };
  for (const q of PARC) ar(q.x, q.y, q.w, q.h, 0); for (const q of HUER) ar(q.x, q.y, q.w, q.h, 0);
  ar(121, 13, 25, 2, GR.DIRT); ar(145, 13, 2, 18, GR.DIRT); ar(121, 13, 2, 18, GR.DIRT); ar(123, 22, 22, 8, GR.COB); ar(124, 66, 21, 1, GR.DIRT); ar(226, 62, 1, 15, GR.DIRT); ar(143, 57, 3, 2, GR.DIRT);
  for (const [x, y, w, h, b] of SITES) { ar(x, y, w, h, 0); m.add({ t: 'bld', x, y, b, fix: 1, mt: MTV }); }
  A('fountain', 129, 26); for (const [x, y] of [[125, 23], [135, 23], [125, 28], [135, 28], [143, 23], [143, 28], [128, 14], [137, 14], [121, 32], [131, 33]]) m.free(x, y) && m.add({ t: 'lamp', x, y, mt: MTV }); for (const [x, y] of [[126, 26], [133, 26], [138, 27], [141, 27]]) A('seat', x, y); for (const [x, y] of [[127, 23], [133, 23], [137, 22], [142, 22], [124, 25], [136, 25]]) A('pot', x, y); for (const [x, y] of [[126, 29], [134, 29], [140, 25], [141, 25]]) A('flowerbed', x, y);
  for (const [x, y, k] of [[124, 16, 'sakura'], [136, 16, 'sakura'], [137, 11, 'oak'], [128, 10, 'cherrytree'], [131, 45, 'sakura']]) if (m.free(x, y)) m.add({ t: 'tree', k, x, y, age: 3, hp: 10, fr: 0, fix: 1, mt: MTV });
  A('carte', 128, 24, { s: 'PLAZA NUEVA. Norte: Ayuntamiento. Este: El Rincón de Pía. Sur: el parque.' });
  for (const q of HUER) A('parc', q.s[0] - (q.x < 225 ? 1 : 0), q.s[1], { pid: q.id, hu: 1 });
  A('carte', 224, 78, { s: 'HUERTOS MUNICIPALES. Se alquilan en el Ayuntamiento de Áurea: 15 de oro al día.' }); A('cobert', 238, 66); A('scarecrow', 238, 71); A('well', 238, 73); for (const [x, y] of [[227, 61], [227, 69], [227, 76]]) m.free(x, y) && m.add({ t: 'lamp', x, y, mt: MTV }); A('barrel', 238, 69, { v: 1 }); A('sack', 240, 69); m.ch = {};
}
const genH = genValle; genValle = function (s) { const m = genH(s); dressMitria(m); return m; };
const loadH = load; load = function () { const r = loadH(); if (r) { dressMitria(G.maps.valle); homesUp(); } return r; };
/* lo que brota solo respeta plazas y parcelas */
const dailyH = dailySpawn; dailySpawn = function (b) { const v = G.maps.valle, S = new Set(v.objs); dailyH(b); for (const o of v.objs.slice()) if (!S.has(o) && !o.pl && (o.x > 120 && o.x < 147 && o.y > 8 && o.y < 33 || [...PARC, ...HUER].some(q => inP(q, o.x, o.y)))) v.del(o); };
/* lindes pintadas en el suelo */
const chunkH = chunkG; chunkG = function* (m, cx, cy) {
  const cv = yield* chunkH(m, cx, cy); if (m.id !== 'valle') return cv; const g = cv.getContext('2d'); for (const [L, k] of [[PARC, 'terr']]) for (const q of L) {
    const x0 = q.x * 16 - cx * 256, y0 = q.y * 16 - cy * 256, w = q.w * 16, h = q.h * 16; if (x0 > 256 || y0 > 256 || x0 + w < 0 || y0 + h < 0) continue; const own = has(k, q.id); if (k === 'terr' && !own) continue; g.fillStyle = own ? '#ffe08a' : '#ffffff'; for (let i = 0; i < w; i += 10) { g.fillRect(x0 + i, y0, 5, 1); g.fillRect(x0 + i, y0 + h - 1, 5, 1); } for (let i = 0; i < h; i += 10) { g.fillRect(x0, y0 + i, 1, 5); g.fillRect(x0 + w - 1, y0 + i, 1, 5); }
    for (const [a, b] of [[0, 0], [w - 4, 0], [0, h - 4], [w - 4, h - 4]]) { g.fillStyle = '#2c1420'; g.fillRect(x0 + a - 1, y0 + b - 1, 6, 6); g.fillStyle = own ? '#ffc84a' : '#ff6a5a'; g.fillRect(x0 + a, y0 + b, 4, 4); }
  } return cv;
};
