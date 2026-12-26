'use strict';
/* ===== Ajustes: puentes del mundo grande, piezas con la cámara alta y lo caído se recoge solo ===== */

/* ---- puentes en ángulo recto: tablas a lo ancho del paso, viga, pilotes y barandilla ---- */
const enMundo = (x, y) => x >= 256 || y >= 160;
const puenMu = m => { const S = m.pmu; if (S && S.g === m.g && S.v === m.pmv) return S; const R = new Set(), c = puentes(m), v = m.pmv; for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (m.gt(x, y) === GR.BRIDGE && enMundo(x, y) && !c.some(q => x >= q[0] && x <= q[2] && y >= q[1] && y <= q[3])) R.add(m.i(x, y)); R.g = m.g; R.v = v; return m.pmu = R; };
const moja = (m, x, y) => { const g = m.gt(x, y); return g === GR.WATER || g === GR.LAVA; };
const largoB = (m, S, x, y, a, b) => { let n = 1; for (const s of [-1, 1]) for (let k = 1; k < 12 && m.in(x + a * k * s, y + b * k * s) && S.has(m.i(x + a * k * s, y + b * k * s)); k++) n++; return n; };
const chunkAj = chunkG; chunkG = function* (m, cx, cy) { const cv = yield* chunkAj(m, cx, cy); yield; return cx * 16 > 380 && cy * 16 > 220 ? conPiedra(() => puentesAj(m, cx, cy, cv, 1)) : puentesAj(m, cx, cy, cv, 0); };
const puentesAj = function (m, cx, cy, cv, pie) {
  if (m.id !== 'valle' || m.w <= 256 || !enMundo(cx * 16 + 16, cy * 16 + 16)) return cv; const S = puenMu(m); if (!S.size) return cv;
  const OX = cx * 256, OY = cy * 256, p = new Pix(256, 256), at = (x, y, k) => p.set(x - OX, y - OY, k), L = []; let hay = 0;
  for (let y = cy * 16 - 2; y < cy * 16 + 18; y++) for (let x = cx * 16 - 1; x < cx * 16 + 17; x++) if (m.in(x, y) && S.has(m.i(x, y))) L.push([x, y]); if (!L.length) return cv;
  const es = (x, y) => m.in(x, y) && S.has(m.i(x, y)), sombra = (x, y) => m.gt(x, y) === GR.LAVA ? AL('#5a1c18', 120) : AL('#143c70', 125);
  for (const [tx, ty] of L) { const X0 = tx * 16, Y0 = ty * 16; if (moja(m, tx, ty + 1)) for (let x = 0; x < 16; x++) for (let y = 16; y < 28; y++) at(X0 + x, Y0 + y, sombra(tx, ty + 1)); if (moja(m, tx + 1, ty)) for (let y = 4; y < 20; y++) for (let x = 16; x < 22; x++) at(X0 + x, Y0 + y, sombra(tx + 1, ty)); }
  for (const [tx, ty] of L) {
    const X0 = tx * 16, Y0 = ty * 16, V = largoB(m, S, tx, ty, 0, 1) >= largoB(m, S, tx, ty, 1, 0); hay = 1;
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const X = X0 + x, Y = Y0 + y, u = V ? Y : X, w = V ? X : Y, n = Math.floor(u / 6), k = u - n * 6, h = hash(n, tx >> 3, 45); let c = sh(pie ? (h > .7 ? '#8a7e8c' : h > .3 ? '#9a8e9a' : '#a89ca8') : h > .7 ? '#b87844' : h > .3 ? '#cc8c54' : '#dca066', k === 0 ? .26 : k === 5 ? -.45 : 0); if (k > 0 && k < 5 && hash(w >> 2, u, 47) < .07) c = sh(c, -.15); at(X, Y, c); }
    if (moja(m, tx, ty + 1)) for (let x = 0; x < 16; x++) for (let y = 16; y < 22; y++) at(X0 + x, Y0 + y, y === 16 || y === 21 ? INK : y === 17 ? BAR.l : BAR.d); // canto de delante
    if (moja(m, tx, ty + 1) && tx % 2 === 0) { for (let y = 21; y < 29; y++) for (let x = 5; x < 12; x++) at(X0 + x, Y0 + y, x === 5 || x === 11 ? INK : x === 6 ? BAR.l : BAR.d); for (let x = 3; x < 14; x++) at(X0 + x, Y0 + 29, x & 1 ? '#eafcff' : '#8adcfc'); }
  }
  for (const [tx, ty] of L) { const X0 = tx * 16, Y0 = ty * 16;
    for (const s of [-1, 1]) if (moja(m, tx + s, ty)) { const x = s < 0 ? X0 - 3 : X0 + 13, ini = !es(tx, ty - 1) || !moja(m, tx + s, ty - 1); for (let y = ini ? -8 : 0; y < 16; y++) for (let k = 0; k < 6; k++) at(x + k, Y0 + y - (ini ? 0 : 0), k === 0 || k === 5 ? INK : k === 1 ? HW.hi : k === 2 ? BAR.l : k === 3 ? BAR.a : BAR.d); } // pasamanos visto desde arriba
    if (moja(m, tx, ty - 1)) { travB(at, X0, X0 + 15, Y0 - 9); travB(at, X0, X0 + 15, Y0 - 3); if (tx % 2 === 0) posteB(at, X0 + 4, Y0 - 11, 14); } }
  for (const [tx, ty] of L) for (const s of [-1, 1]) if (moja(m, tx + s, ty) && (ty % 2 === 0 || !es(tx, ty - 1) || !es(tx, ty + 1))) posteB(at, tx * 16 + (s < 0 ? -4 : 13), ty * 16 - 6, 17);
  if (hay) cv.getContext('2d').drawImage(p.cv(), 0, 0); return cv;
};
const barAj = barandas; barandas = function (m) { m.pmu = null; barAj(m); if (m.w <= 256) return; const S = puenMu(m); for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const f = a => m.in(a, y) && S.has(m.i(a, y)) && moja(m, a, y + 1); if (!f(x) || f(x - 1)) continue; let n = 1; while (f(x + n)) n++; if (n > 1 || es1(m, x, y)) m.add({ t: 'barand', x, y, w: n, over: 1, fix: 1, ...(m.zone[m.i(x, y)] === 5 ? { pie: 1 } : {}) }); } };
const es1 = (m, x, y) => moja(m, x - 1, y) || moja(m, x + 1, y);

/* ---- piezas con la cámara alta ---- */
{
  const luz = u => u < -.78 ? -.04 : u < -.3 ? .26 : u < .28 ? 0 : u < .7 ? -.18 : -.36;
  const tubo = (q, cx, y0, y1, r, ry, c) => { for (let x = -r; x <= r; x++) { const u = x / (r + .3), e = Math.sqrt(1 - u * u) * ry; for (let y = y0; y <= y1 + e; y++) q.set(cx + x, y, sh(c, luz(u))); } };
  const disco = (q, cx, cy, r, ry, c) => { q.ell(cx, cy, r, ry, sh(c, .5), 1); q.ell(cx + .4, cy + .5, r - 1, ry - .6, c, 1); };
  const S = (w, h, f, ink) => { const p = new Pix(w, h); part(p, 0, 0, w, h, f, ink); return p; };

  OS.monol = o => { // piedra tallada: cara de arriba a la vista, dos caras y pie redondo de losas
    const c = '#8c84a8', g = o.on ? '#9af4ff' : '#4c4468', p = S(40, 60, q => {
      tubo(q, 19, 48, 52, 17, 5, '#6f6888'); disco(q, 19, 48, 17, 6, '#a49cbc'); for (const a of [.5, 1.5, 2.6, 3.7, 5]) q.line(19 + Math.cos(a) * 10, 48 + Math.sin(a) * 3.5, 19 + Math.cos(a) * 16, 48 + Math.sin(a) * 5.4, sh('#a49cbc', -.24));
      q.poly([[8, 14], [26, 17], [26, 51], [9, 48]], c); q.poly([[8, 14], [11, 14.5], [11, 48.5], [9, 48]], sh(c, .3)); q.poly([[26, 17], [31, 11], [30, 46], [26, 51]], sh(c, -.32)); q.poly([[8, 14], [13, 5], [27, 4], [31, 11], [26, 17]], sh(c, .42)); q.poly([[12, 13], [15, 8], [25, 7], [27, 11], [24, 14]], sh(c, .26));
      q.line(22, 19, 20, 26, sh(c, -.25)); q.line(12, 40, 15, 46, sh(c, -.2)); for (const [x, y, r] of [[7, 51, 4], [31, 50, 4], [20, 54, 4]]) { q.ell(x, y, r, 2.2, '#3f8a5c', 1); q.ell(x - .5, y - .6, r - 1, 1.4, '#66b87c', 1); } });
    stamp(p, 14, 22, MARK.ojo, g); stamp(p, 15, 31, MARK.luna, g); stamp(p, 14, 39, MARK.pino, g); return p;
  };
  OS.fuentem = o => { const f = o.f || 0, m = '#e4dcec', a = '#58b8e8', p = S(48, 58, q => {
      tubo(q, 23, 42, 47, 22, 9, m); disco(q, 23, 41, 22, 12, m); q.ell(23, 41, 18.5, 9.4, '#8a80a4', 1); q.ell(23, 42, 18, 8.6, a, 1); for (const [x, y, r] of [[13, 41, 4], [33, 43, 5], [22, 48, 5]]) q.ell(x, y, r, 1.2, '#a8e4fa', 1);
      tubo(q, 23, 26, 41, 4, 2, m); q.ell(23, 42, 7, 2.6, sh(a, .3), 1); tubo(q, 23, 22, 25, 11, 4, m); disco(q, 23, 21, 12, 5.4, m); q.ell(23, 21.4, 9.4, 3.8, '#8ad8f4', 1); tubo(q, 23, 10, 20, 2, 1, m); disco(q, 23, 10, 5, 2.4, m); q.ell(23, 10, 3, 1.2, '#8ad8f4', 1); tubo(q, 23, 5, 8, 2, 1, '#e8b040'); q.ell(23, 5, 2.4, 2, '#ffe08a', 1); });
    for (const [x, y0, y1, d] of [[12, 24, 39, 0], [34, 24, 40, 2], [18, 27, 44, 3], [28, 27, 45, 1], [19, 12, 19, 0], [27, 12, 19, 2]]) for (let y = y0; y < y1; y++) if ((y + f * 2 + d) % 5 < 3) p.set(x, y, '#dcf6ff'); return p; };
  OS.arcob = () => { // arco con grosor: se ve el lomo por arriba y el fondo por dentro
    const c = '#ece4de', q = new Pix(72, 74), cx = 35, cy = 36, anillo = (dy, f) => { for (let y = -34; y <= 0; y++) for (let x = -34; x <= 34; x++) { const d = Math.hypot(x, y); if (d >= 19 && d <= 32) f(cx + x, cy + dy + y, d, Math.atan2(y, x)); } };
    part(q, 0, 0, 72, 74, r => {
      for (const x of [3, 54]) { r.rect(x, 22, 13, 40, sh(c, -.34)); } anillo(-9, (x, y, d) => r.set(x, y, d > 29 ? '#fffdf8' : sh(c, .1))); for (let k = 8; k > 0; k--) anillo(-k, (x, y, d) => { if (d > 30.4) r.set(x, y, k === 1 ? sh(c, .1) : '#fbf5ee'); else if (d < 20.6) r.set(x, y, sh(c, -.4)); });
      anillo(0, (x, y, d, a) => { const e = (a + 7) * 5.2, k = Math.floor(e); r.set(x, y, d > 30.6 ? sh(c, .2) : e - k < .12 ? sh(c, -.26) : d < 21 ? sh(c, -.24) : k & 1 ? c : sh(c, -.06)); });
      for (const x of [3, 54]) { for (let y = cy; y < 66; y++) for (let i = 0; i < 13; i++) { const j = Math.floor((y - cy) / 7); r.set(x + i, y, (y - cy) % 7 === 6 || (i + (j & 1) * 5) % 9 === 8 ? sh(c, -.2) : i < 2 ? sh(c, .24) : i > 10 ? sh(c, -.16) : c); } r.rect(x - 2, 62, 17, 5, '#fffdf8'); r.rect(x - 2, 67, 17, 5, sh(c, -.16)); }
      for (const [x, y, w] of [[6, 27, 5], [10, 18, 4], [62, 28, 5], [57, 18, 4], [24, 6, 4]]) { r.ell(x, y + 1, w, w - 1, '#3f9a66', 1); r.ell(x - .6, y, w - 1.4, w - 2, '#74cf92', 1); r.set(x, y - 1, '#ffb0cc'); r.set(x + 2, y + 1, '#fff0f4'); } });
    return q; };
  OS.crate = () => S(24, 28, q => { const a = MW.a; boards(q, 1, 1, 21, 13, MW.hi, { s: 4, seed: 4 }); q.rect(1, 1, 21, 2, MW.l || MW.hi); for (const x of [1, 19]) { q.rect(x, 1, 3, 13, MW.a); q.rect(x, 1, 1, 13, MW.hi); } q.rect(1, 13, 21, 1, MW.d); boards(q, 1, 14, 21, 12, a, { s: 4, seed: 2 }); q.line(3, 16, 19, 24, MW.b, 2); for (const x of [1, 19]) { q.rect(x, 14, 3, 12, MW.b); q.rect(x, 14, 1, 12, MW.a); } q.rect(1, 24, 21, 2, MW.d); for (const [x, y] of [[2, 2], [20, 2], [2, 15], [20, 15], [2, 23], [20, 23]]) q.set(x, y, MW.d); });
  OS.seat = () => { // asiento hondo visto desde arriba, respaldo bajo e inclinado
    const p = new Pix(44, 40); for (const x of [4, 34]) part(p, x, 26, 6, 13, q => { q.rect(1, 1, 3, 9, IRON.a); q.rect(1, 1, 1, 9, IRON.hi); q.rect(0, 9, 5, 2, IRON.b); });
    part(p, 1, 1, 42, 13, q => { q.rect(1, 1, 40, 3, HW.hi); boards(q, 1, 4, 40, 7, HW.a, { s: 7, seed: 6 }); for (const x of [6, 33]) { q.rect(x, 1, 3, 10, IRON.a); q.rect(x, 1, 1, 10, IRON.hi); } });
    part(p, 0, 12, 44, 21, q => { for (let k = 0; k < 4; k++) { boards(q, 1, 1 + k * 4, 42, 3, k & 1 ? HW.l : HW.hi, { s: 3, seed: 3 + k }); q.rect(1, 4 + k * 4, 42, 1, HW.d); } q.rect(1, 16, 42, 3, HW.b); q.rect(1, 16, 42, 1, HW.l); });
    for (const x of [0, 38]) part(p, x, 8, 6, 23, q => { q.rect(1, 1, 4, 16, IRON.l); q.rect(1, 1, 1, 16, IRON.hi); q.rect(4, 1, 1, 16, IRON.b); q.rect(1, 17, 4, 4, IRON.a); }); return p; };
  OS.inver = o => S(104, 118, q => { // cubierta de cristal a dos aguas vista desde arriba, con los bancales debajo, y pared baja
    const v = '#a4dcf0', w = '#a8683c', nieve = o.sea === 3;
    for (let y = 6; y < 82; y++) for (let x = 3; x < 100; x++) { const atr = y < 30, fila = Math.floor((y - 34) / 12), dentro = !atr && y > 36 && y < 76 && (y - 34) % 12 > 3 && x % 24 > 5; let c = sh(v, atr ? .3 : (y - 30) / 52 * -.16 + .06); if (dentro) { const h = hash(x >> 2, y >> 1, 9 + fila); c = mix(h > .78 ? ['#ff7a5a', '#ffd45a', '#ff9ac4', '#f0f4a0'][(fila + 4) % 4] : h > .4 ? '#4fa862' : '#78c878', v, .32); } const k = (x + y * (atr ? -1 : 1) + 200) % 48; if (k < 6 || k > 9 && k < 12) c = mix(c, '#ffffff', .42); if (nieve && (y < 14 || y > 27 && y < 35)) c = C('#f4f9ff'); q.set(x, y, c); }
    for (const x of [2, 26, 50, 74, 98]) { q.rect(x, 5, 3, 78, w); q.rect(x, 5, 1, 78, sh(w, .34)); } for (const y of [5, 54]) { q.rect(2, y, 99, 3, w); q.rect(2, y, 99, 1, sh(w, .34)); } q.rect(1, 28, 101, 6, sh(w, -.06)); q.rect(1, 28, 101, 2, sh(w, .42)); q.rect(1, 33, 101, 1, sh(w, -.4)); q.rect(1, 80, 101, 5, sh(w, .05)); q.rect(1, 80, 101, 1, sh(w, .4)); q.rect(1, 84, 101, 1, sh(w, -.42));
    for (let x = 6; x < 97; x++) for (let y = 85; y < 98; y++) q.set(x, y, y < 88 ? sh(v, -.42) : (x + y) % 22 < 4 ? '#e8fbff' : sh(v, -.12)); for (let x = 6; x < 97; x += 13) q.rect(x, 85, 2, 13, w);
    for (let x = 5; x < 98; x++) for (let y = 98; y < 114; y++) { const j = Math.floor((y - 98) / 5), i = (x + (j & 1) * 6) % 12; q.set(x, y, y === 98 ? '#ded4e2' : (y - 98) % 5 === 4 || i === 0 ? '#8a7e94' : '#b4a8b8'); }
    q.rect(37, 82, 29, 4, sh(w, .3)); q.rect(36, 85, 31, 3, '#c8584a'); q.rect(36, 85, 31, 1, '#f08a72'); q.rect(39, 88, 25, 26, w); q.rect(42, 90, 19, 22, '#d8f4fc'); q.poly([[42, 104], [54, 90], [61, 90], [46, 112], [42, 112]], '#f6feff'); q.rect(50, 90, 2, 22, w); q.rect(42, 101, 19, 2, w); q.rect(54, 104, 2, 3, '#ffd86a'); q.rect(38, 112, 27, 4, '#d8ccd8'); q.rect(38, 112, 27, 1, '#f4ecf4');
    for (const x of [16, 80]) { q.rect(x, 107, 12, 7, '#b8643e'); q.rect(x, 106, 12, 2, '#e08a5a'); for (const [a, b, c] of [[1, 104, '#5cb86a'], [5, 102, '#7ad080'], [9, 104, '#5cb86a']]) q.ell(x + a + 1, b, 3, 2.6, c, 1); q.set(x + 3, 102, '#ff8ab0'); q.set(x + 8, 103, '#ffe07a'); } });
}
const cuerpoAj = cuerpo; cuerpo = function (o) { if (o.t === 'arcob') { const d = o.ax || 0; return [[-2 + d, 5, 13 + d, 16], [50 + d, 5, 65 + d, 16]]; } if (o.t === 'monol') return [[-6, 2, 22, 16]]; if (o.t === 'crate') return [[-2, 2, 18, 16]]; return cuerpoAj(o); };
const objAj = objSprite; objSprite = function (o) { const r = objAj(o); if (r && o.t === 'arcob') r.dx = o.ax || 0; return r; };

/* ---- lo que cae al romper, talar o vencer algo vuelve a venir solo; lo que está en su sitio sigue siendo con E ---- */
const upPlAj = upPlayer; upPlayer = function (dt) { upPlAj(dt); if (P().dead) return; for (const e of enSuelo()) if (e.l > .45 && cabe(e.id)) e.tira = 1; };

/* ---- alrededor del invernadero no se amontona nada ---- */
function despeja(m) {
  const g = m.objs.find(o => o.t === 'inver'); if (!g) return; const alto = o => Math.ceil(objSprite({ ...o }).c.height / 16), tapa = o => { const [w, h] = footOf(o), y1 = o.y + h; return o.x < g.x + 6 && o.x + w > g.x && y1 > g.y - 4 && y1 <= g.y || o.x < g.x + 5 && o.x + w > g.x + 1 && y1 > g.y + 4 && y1 - alto(o) < g.y + 7; };
  const L = m.objs.filter(o => o !== g && !o.pl && !['barand', 'fence', 'crop'].includes(o.t) && !(o.t === 'tree' && o.fr > 0) && Math.abs(o.x - g.x) < 12 && Math.abs(o.y - g.y) < 12 && tapa(o));
  for (const o of L) { m.del(o); if (!o.fix && o.t !== 'beehive') continue; const [w, h] = footOf(o), a = alto(o); let b = null, bd = 1e9;
    for (let j = -16; j <= 16; j++) for (let i = -22; i <= 22; i++) { const x = o.x + i, y = o.y + j, d = i * i + j * j; if (d >= bd || x < 3 || y < 7) continue; let ok = 1; for (let q = h - a; q <= h + 1 && ok; q++) for (let k = 0; k < w; k++) { const z = m.at(x + k, y + q), dentro = q >= 0 && q < h; if (z && (dentro || z.fix || z.t === 'bld' || z.pl) || dentro && (!m.free(x + k, y + q) || m.gt(x + k, y + q) !== 0) || q === h && m.solid(x + k, y + q) || m.warps.some(e => Math.abs(e.x - x - k) < 2 && Math.abs(e.y - y - q) < 3)) { ok = 0; break; } } if (ok && !tapa({ ...o, x, y })) { b = [x, y]; bd = d; } }
    if (b) m.add({ ...o, x: b[0], y: b[1] }); }
}
const genAj = genValle; genValle = function (s) { const m = genAj(s); despeja(m); barandas(m); return m; };
const growAj = growOld; growOld = function (m, s) { growAj(m, s); despeja(m); barandas(m); };
/* partidas que ya tenían el mundo grande: se cambian solo los caminos y puentes torcidos */
const loadAj = load; load = function () {
  const r = loadAj.apply(this, arguments); if (!r) return r; const m = G.maps.valle, p = P();
  if (p.fl.puen !== 1) { const n = genValle(G.seed), lab = (x, y) => x > 259 && x < 296 && y > 169 && y < 206, NATA = new Set(['tree', 'rock', 'bush', 'weed', 'branch', 'fern', 'flowers', 'stump', 'pebble', 'forage', 'glow', 'nenuf', 'arbmu', 'helecho', 'ore', 'cactus']);
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { if (!enMundo(x, y) || lab(x, y)) continue; const i = m.i(x, y); if (m.g[i] === n.g[i] || m.g[i] === GR.TILL) continue; const o = m.at(x, y); if (o && o.pl) continue; if (o && NATA.has(o.t)) m.del(o); m.g[i] = n.g[i]; }
    const suyo = o => (o.t === 'arcob' || o.t === 'monol' && enMundo(o.x, o.y)) && !o.pl; m.objs.filter(suyo).forEach(o => m.del(o)); n.objs.filter(suyo).forEach(o => { const an = footOf(o)[0]; for (let k = 0; k < an; k++) { const z = m.at(o.x + k, o.y); if (z && !z.pl) m.del(z); } if (m.free(o.x, o.y, an, 1)) m.add({ ...o }); }); p.fl.puen = 1; m.ch = {}; }
  despeja(m); barandas(m); return r;
};
const newAj = newGame; newGame = function (...a) { const r = newAj(...a); if (P()) P().fl.puen = 1; return r; };
const barPi = OS.barand; OS.barand = o => o.pie ? conPiedra(() => barPi(o)) : barPi(o); DKEY.barand = o => o.w + (o.pie ? 'p' : '');
