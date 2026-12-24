'use strict';
/* ===== El mapa del libro: pergamino en blanco que se dibuja al andar. La ciudad y cada isla tienen su propia carta ===== */
const mapaK = () => clamp(Math.min((VW - 100) / AW, (VH - 96) / AH), .86, 1.7);
const mapaW = () => Math.round(AW * mapaK()) + 34, mapaH = () => Math.round(AH * mapaK()) + 72; // tamaño del panel
const PERG = '#ecd9ac', PINK = '#6a4238';

/* ---- lo explorado: casillas de 4×4 que se guardan con la partida ---- */
const VISW = AW / 4, VISH = AH / 4;
function visMapa() { const p = P(); if (typeof p.vis !== 'string' || p.vis.length !== VISW * VISH) p.vis = '0'.repeat(VISW * VISH); if (G.visS !== p.vis) { G.visS = p.vis; G.visA = Uint8Array.from(p.vis, c => +c); } return G.visA; }
const visto = (x, y) => !!visMapa()[clamp(y >> 2, 0, VISH - 1) * VISW + clamp(x >> 2, 0, VISW - 1)];
function explora() {
  const p = P(), a = visMapa(), x = p.x / 16, y = p.y / 16; let n = 0;
  for (let j = Math.max(0, y - 9 >> 2); j <= Math.min(VISH - 1, y + 9 >> 2); j++) for (let i = Math.max(0, x - 14 >> 2); i <= Math.min(VISW - 1, x + 14 >> 2); i++) if (!a[j * VISW + i] && Math.pow((i * 4 + 2 - x) / 14, 2) + Math.pow((j * 4 + 2 - y) / 9.5, 2) < 1.1) { a[j * VISW + i] = 1; n = 1; }
  if (n) p.vis = G.visS = a.join('');
}
const upWorldM = upWorld; upWorld = function (dt) { upWorldM(dt); if ((G.vt = (G.vt || 0) - dt) > 0 || !G.map || G.map.id !== 'valle' || !P() || G.cs) return; G.vt = .25; explora(); };

/* ---- montaña: arista torcida, cara de luz, cara de sombra y nieve; sirve para el mapa y para la sierra ---- */
function montana(p, cx, by, s, h, c, seed, sn) {
  const l = sh(c, .3), d = sh(c, -.2), e = sh(c, -.36), top = by - h, arista = t => cx + (Math.sin(seed * 2.3) * .16 + Math.sin(t * 6 + seed) * .12 + Math.sin(t * 15 + seed * 3) * .05) * s * t;
  for (let j = 0; j <= h; j++) {
    const t = j / h, r = arista(t), g = Math.pow(t, .9), a = r - s * g + (hash(j >> 1, seed, 1) - .5) * s * .1, b = r + s * g + (hash(j >> 1, seed, 2) - .5) * s * .1;
    for (let x = Math.round(a); x <= b; x++) { const L = x < r, q = L ? (r - x) / (r - a + .1) : (x - r) / (b - r + .1), f = Math.sin(q * 5.5 - t * 4 + seed * (L ? 1 : 2)) > .35, z = Math.abs((x + seed * 5) % 7 - 3) / 3, nv = t < sn + z * .13 - q * .06; p.set(x, top + j, nv ? (L ? '#ffffff' : f ? '#b4c6e2' : '#cddaf0') : L ? (f ? C(c) : l) : f ? e : d); }
  }
}
const montanaP = (p, cx, by, s, h, c, seed, sn, ink) => part(p, 0, 0, p.w, p.h, z => montana(z, cx, by, s, h, c, seed, sn), ink);

/* ---- iconos: (x, y) es el pie del dibujo ---- */
const MICO = {
  copa(q, x, y, c) { part(q, x - 5, y - 9, 11, 11, z => { z.rect(4, 7, 2, 2, '#8a5a3c'); z.ell(4.5, 4.5, 3, 3, c); }, sh(c, -.62)); },
  pino(q, x, y, c) { part(q, x - 5, y - 10, 11, 12, z => { z.rect(4, 8, 2, 2, '#7a4a34'); z.poly([[4.5, 1], [8, 8], [1, 8]], c); z.poly([[4.5, 1], [3, 8], [1, 8]], sh(c, .3)); }, sh(c, -.62)); },
  palma(q, x, y) { part(q, x - 6, y - 10, 13, 12, z => { z.line(6, 5, 5, 10, '#b07a48'); for (const [a, b] of [[1, 4], [3, 2], [9, 2], [11, 4], [6, 1]]) z.line(6, 4, a, b, '#4fa868'); }, '#1f4a40'); },
  // casa en tres cuartos: fachada con hastial a la izquierda y costado con tejado a la derecha
  casa(q, x, y, c, w = 8, alt = 0) {
    const f = Math.round(w * .46), h = 4 + alt, r = Math.round(w * .34) + 1, H = h + r + 3; part(q, x - (w >> 1) - 1, y - H + 1, w + 3, H + 1, z => {
      const b = H - 1; z.rect(f + 1, b - h, w - f, h + 1, '#d6b496'); z.poly([[1, b], [1, b - h], [1 + f / 2, b - h - r], [f + 1, b - h], [f + 1, b]], '#fff0d2');
      z.poly([[1 + f / 2, b - h - r], [w - f * .3, b - h - r], [w + 1, b - h], [f + 1, b - h]], c); z.line(1 + f / 2, b - h - r, w - f * .3, b - h - r, sh(c, .45)); z.line(1 + f / 2, b - h - r, 1, b - h, sh(c, -.3)); z.line(1 + f / 2, b - h - r, f + 1, b - h, sh(c, -.3));
      z.rect(1 + (f >> 1), b - 2, 2, 3, '#7a4030'); for (let i = f + 3; i < w; i += 3) for (let j = b - h + 2; j < b; j += 3) z.set(i, j, '#5a4a6a');
    }, PINK);
  },
  cupula(q, x, y, c = '#4f9a90') { part(q, x - 10, y - 19, 21, 21, z => { z.rect(1, 11, 18, 8, '#fff0d2'); z.rect(14, 11, 5, 8, '#d6b496'); for (const i of [3, 7, 12, 16]) z.rect(i, 13, 1, 6, '#c8a88a'); z.rect(1, 10, 18, 1, '#f4dcb0'); z.ell(9.5, 8, 5, 4.6, c); z.rect(3, 9, 13, 2, sh(c, -.3)); z.rect(9, 1, 1, 3, '#f0c04a'); z.rect(8, 15, 3, 4, '#7a4030'); }, PINK); },
  torre(q, x, y, c) { part(q, x - 5, y - 18, 11, 20, z => { z.rect(2, 8, 6, 10, '#fff0d2'); z.rect(6, 8, 2, 10, '#d6b496'); z.poly([[4.5, 0], [9, 8], [1, 8]], c); z.poly([[4.5, 0], [4, 8], [1, 8]], sh(c, .35)); z.set(4, 11, '#5a4a6a'); z.rect(4, 15, 2, 3, '#7a4030'); }, PINK); },
  fuente(q, x, y) { q.ell(x, y - 1, 7, 4.4, '#c8a888', 1); q.ell(x, y - 1, 6, 3.5, '#f2e2c4', 1); q.ell(x, y - 1, 3.2, 2, '#6fbfca', 1); q.rect(x, y - 5, 1, 4, '#fff4e0'); },
  toldo(q, x, y, c) { part(q, x - 5, y - 7, 11, 9, z => { z.rect(1, 4, 8, 4, '#a8663c'); for (let i = 1; i < 9; i++) z.rect(i, 1, 1, 3, (i >> 1) & 1 ? '#fff4e0' : c); }, PINK); },
  grua(q, x, y) { q.line(x, y, x, y - 12, PINK, 2); q.line(x, y - 12, x + 9, y - 14, PINK, 2); q.line(x, y - 7, x + 6, y - 13, PINK); q.line(x + 9, y - 13, x + 9, y - 7, PINK); q.rect(x + 8, y - 7, 3, 3, '#c89048'); },
  faro(q, x, y) { part(q, x - 6, y - 19, 13, 21, z => { z.poly([[2, 19], [4, 7], [8, 7], [10, 19]], '#fff4e0'); z.rect(3, 11, 7, 2, '#d8505a'); z.rect(2, 16, 9, 2, '#d8505a'); z.rect(4, 4, 5, 3, '#ffd860'); z.poly([[6, 0], [10, 4], [2, 4]], '#c8485a'); }, PINK); },
  arbolon(q, x, y) { part(q, x - 9, y - 17, 19, 19, z => { z.rect(6, 9, 6, 8, '#8a5a3c'); z.ell(4.5, 8, 3.6, 3.4, '#4f9a78'); z.ell(13.5, 8, 3.6, 3.4, '#4f9a78'); z.ell(9, 5.5, 5.4, 4.6, '#5cae88'); z.rect(8, 13, 3, 4, '#d8604a'); }, '#1f3a38'); },
  molino(q, x, y) { part(q, x - 7, y - 14, 15, 16, z => { z.poly([[4, 14], [5, 6], [9, 6], [10, 14]], '#fff0d8'); z.poly([[7, 2], [10, 6], [4, 6]], '#a85a4a'); }, PINK); q.line(x - 5, y - 12, x + 5, y - 4, PINK); q.line(x + 5, y - 12, x - 5, y - 4, PINK); },
  barco(q, x, y, c = '#d8505a') { part(q, x - 8, y - 16, 18, 18, z => { z.poly([[1, 12], [16, 12], [13, 16], [4, 16]], '#a8663c'); z.rect(8, 1, 1, 11, '#7a4a34'); z.poly([[7, 2], [7, 10], [2, 10]], '#fff4e0'); z.poly([[10, 2], [10, 10], [15, 10]], c); z.rect(9, 0, 4, 2, c); }, PINK); q.line(x - 8, y + 1, x + 8, y + 1, '#d4f0ee'); },
  sierpe(q, x, y) { const c = '#c8a068', k = '#9a7450'; for (const [d, r] of [[-11, 3], [-3, 4], [6, 4]]) part(q, x + d - 5, y - 8, 12, 9, z => { z.ell(5.5, 7.5, r + .6, r + 2, c); z.ell(5.5, 9, r - 1.6, r - .4, 0, 1); }, k); part(q, x + 9, y - 14, 12, 15, z => { z.poly([[2, 14], [2, 5], [5, 1], [10, 4], [10, 6], [5, 7], [5, 14]], c); z.rect(3, 1, 1, 2, '#a8553c'); }, k); q.set(x + 15, y - 10, '#fff8e0'); q.line(x - 17, y + 1, x + 16, y + 1, k); },
  rosa(q, x, y, r) { q.ell(x, y, r * .74, r * .74, '#8a5a44', 1); q.ell(x, y, r * .74 - 1, r * .74 - 1, '#f4e4ba', 1); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, L = i & 1 ? r * .56 : r, n = r * .2, u = Math.cos(a), v = Math.sin(a), t = [x + u * L, y + v * L]; q.poly([t, [x - v * n, y + u * n], [x, y]], i & 1 ? '#d8a860' : '#c8485a'); q.poly([t, [x + v * n, y - u * n], [x, y]], i & 1 ? '#a87840' : '#7a2c40'); } q.ell(x, y, 1.6, 1.6, '#ffe08a', 1); ptext(q, 'N', x - 2, y - r - 9 | 0, PINK); },
};
const PXC = new WeakMap(), pxDe = c => PXC.get(c) || (PXC.set(c, c.getContext('2d').getImageData(0, 0, c.width, c.height).data), PXC.get(c)); // píxeles de cada dibujo, leídos una vez
// miniatura fiel de un dibujo del juego, promediando sus píxeles
function mini(q, c, x, y, k) {
  const w = Math.max(3, Math.round(c.width * k)), h = Math.max(3, Math.round(c.height * k)), D = pxDe(c), z = new Pix(w + 2, h + 2);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let r = 0, g = 0, b = 0, a = 0, n = 0; for (let v = Math.floor(j / h * c.height); v < (j + 1) / h * c.height; v++) for (let u = Math.floor(i / w * c.width); u < (i + 1) / w * c.width; u++) { const m = (v * c.width + u) * 4, al = D[m + 3]; r += D[m] * al; g += D[m + 1] * al; b += D[m + 2] * al; a += al; n += 255; } if (a / n > .45) z.d[(j + 1) * z.w + i + 1] = (255 << 24 | b / a << 16 | g / a << 8 | r / a) >>> 0; }
  z.outline(PINK); q.blit(z, Math.round(x - w / 2) - 1, Math.round(y - h) - 1);
}

/* ---- las cartas: el valle entero y las que tienen lámina propia ---- */
const ISLAS = ['bostezo', 'calavera', 'pato'];
const CARTAS = [['valle', 'Valle', [0, 0, AW, AH]], ['ciudad', 'Áurea', [138, 60, 80, 60]], ['bostezo', 'Bostezo', [76, 111, 42, 32]], ['calavera', 'Calavera', [156, 125, 42, 30]], ['pato', 'Cuac', [220, 124, 26, 22]]];
const enIsla = (x, y) => { const r = regAt(x, y); return !!r && ISLAS.includes(r[0]); };

// lámina sin niebla: suelo, mar e iconos
function pintaMapa(v, id, R, k) {
  const [x0, y0, w0, h0] = R, W = Math.round(w0 * k), H = Math.round(h0 * k), q = new Pix(W, H), N = W * H, wat = new Uint8Array(N), typ = new Uint8Array(N), zoom = id !== 'valle', jw = zoom ? k * 1.1 : 1.5;
  const isW = g => g === GR.WATER || g === GR.FALL, tile = (i, j) => [clamp(Math.floor(x0 + (i + (noise(i / 5, j / 5, 201) - .5) * jw) / k), 0, AW - 1), clamp(Math.floor(y0 + (j + (noise(i / 5, j / 5, 202) - .5) * jw) / k), 0, AH - 1)];
  const zc = [0, 1, 2, 3].map(z => mix(zPal(z).g, '#e8cf94', z === 2 ? .12 : .4)), SUE = { 1: '#d8a666', 2: '#b98a58', 4: '#f2dca8', 5: '#e2ccaa', 14: '#a86e42', 15: '#f0e0c2', 16: '#cf9c60', 19: '#e4d6cc', 20: '#c4ecf4' };
  const TX = new Uint8Array(N), TY = new Uint8Array(N); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const [x, y] = tile(i, j), n = j * W + i; let g = v.g[v.i(x, y)]; if (!zoom && enIsla(x, y)) g = GR.WATER; TX[n] = x; TY[n] = y; typ[n] = g; wat[n] = isW(g) ? 1 : 0; }
  const D = new Float32Array(N).fill(99); for (let n = 0; n < N; n++) if (!wat[n]) D[n] = 0; // distancia a la orilla
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const n = j * W + i; if (i) D[n] = Math.min(D[n], D[n - 1] + 1); if (j) D[n] = Math.min(D[n], D[n - W] + 1, i ? D[n - W - 1] + 1.4 : 99); }
  for (let j = H - 1; j >= 0; j--) for (let i = W - 1; i >= 0; i--) { const n = j * W + i; if (i < W - 1) D[n] = Math.min(D[n], D[n + 1] + 1); if (j < H - 1) D[n] = Math.min(D[n], D[n + W] + 1, i < W - 1 ? D[n + W + 1] + 1.4 : 99); }
  const vec = (n, i, j, f) => i && f(n - 1) || i < W - 1 && f(n + 1) || j && f(n - W) || j < H - 1 && f(n + W), piedra = g => g === GR.COB || g === GR.SLAB;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const n = j * W + i, m = v.i(TX[n], TY[n]), g = typ[n], z = v.zone[m], d = D[n]; let c;
    if (wat[n]) { c = d < 1.5 ? C('#c4ece8') : d < 3 ? C('#8fd2d6') : d < 8 ? C('#6fbfca') : C('#5caabc'); if (d > 4.6 && d < 5.6 || d > 8.4 && d < 9.4 && (i + j) % 5 < 3) c = C('#9ad8da'); const a = Math.floor(i / 19), b = Math.floor(j / 11), u = i - a * 19 - 3 - (hash(a, b, 207) * 8 | 0), w = j - b * 11 - 5; if (d > 12 && hash(a, b, 208) > .45 && u >= 0 && u < 7 && w === [0, -1, -1, 0, 0, -1, -1][u]) c = C('#a8dede'); }
    else {
      c = g === GR.CLIFF ? sh(zc[z], -.16) : SUE[g] ? C(SUE[g]) : v.hi[m] ? sh(zc[z], z ? .06 : -.06) : zc[z]; if (g === 0 || g === GR.CLIFF) { const t = noise(i / 12, j / 9, 209); if (t > .62) c = sh(c, -.07); else if (t < .34) c = sh(c, .14); }
      if (g === 1 && vec(n, i, j, a => typ[a] === 0)) c = C('#b98550'); if (piedra(g)) { if (vec(n, i, j, a => !piedra(typ[a]) && !wat[a])) c = C('#b08a68'); else if (g === GR.COB && vec(n, i, j, a => typ[a] === GR.SLAB)) c = C('#c8aa84'); else if (hash(i >> 1, j, 216) > .93) c = sh(c, -.08); }
      if (d === 0 && vec(n, i, j, a => wat[a])) c = C(PINK);
    }
    if (noise(i / 2.6, j / 2.6, 210) > .74) c = sh(c, -.05); q.d[n] = c;
  }
  const L = [], add = (y, f) => L.push([y, f]), at = (x, y) => [Math.round((x - x0) * k), Math.round((y - y0) * k)], dentro = o => o.x > x0 - 4 && o.y > y0 - 2 && o.x < x0 + w0 && o.y < y0 + h0 + 3;
  if (zoom) { // de cerca: miniaturas de los dibujos de verdad
    const SI = new Set(['tree', 'palm', 'bld', 'skullr', 'pato', 'fuentz', 'fuenteg', 'fountain', 'templete', 'puesto', 'mstall', 'grua', 'velero', 'bote', 'barca', 'ancla', 'macizo', 'seto', 'parasol', 'tronco', 'cavemouth']); SI.delete('cavemouth');
    for (const o of v.objs) if (dentro(o) && SI.has(o.t) && (o.t !== 'tree' || o.age > 1)) { const s = objSprite(o); if (!s) continue; const f = footOf(o), [i, j] = at(o.x + f[0] / 2, o.y + f[1]); add(j, () => mini(q, s.c, i, j + 1, k / 16 * 1.12)); }
  } else {
    const casas = [], libre = (i, j, r) => !casas.some(h => Math.abs(h[0] - i) < r + h[2] && j > h[1] - 15 && j < h[1] + r + 4), hito = (t, x, y, w = 5, ...a) => { const [i, j] = at(x, y); casas.push([i, j, w]); add(j, () => MICO[t](q, i, j, ...a)); };
    hito('molino', 109.5, 40); hito('arbolon', 24, 147, 8); const Bs = v.objs.filter(o => o.t === 'bld'), peso = o => o.b === 'cayt' || o.b === 'mayt' ? 0 : BLD[o.b].cone || /tor|cat|mus|teat/.test(o.b) ? 1 : BLD[o.b].name ? 2 : 3;
    hito('estatua', 168, 84, 9); for (const [x, y, c] of [[161, 92, '#d8505a'], [168, 93, '#4a88b0'], [175, 92, '#e0a030']]) hito('toldo', x, y, 5, c); hito('grua', 193, 106, 4);
    for (const o of Bs.sort((a, b) => peso(a) - peso(b) || a.y - b.y)) { const B = BLD[o.b], [i, j] = at(o.x + B.w / 2, o.y + 4), w = clamp(Math.round(B.w * k * 1.05), 9, 14), big = peso(o); if (inCity(o.x, o.y) && casas.some(h => Math.abs(h[0] - i) < 11 && Math.abs(h[1] - j) < 11)) continue; casas.push([i, j, w / 2 + 1]); const c = B.roof && B.roof !== '#fff' ? mix(B.roof, '#e88a5a', .18) : ['#c8604a', '#5a7ab0', '#4f9a80', '#9a5a92'][(o.x * 3 + o.y) & 3]; add(j, () => o.b === 'faro' ? MICO.faro(q, i, j) : big === 0 ? MICO.cupula(q, i, j) : big === 1 ? MICO.torre(q, i, j, c) : MICO.casa(q, i, j, c, w, inCity(o.x, o.y) ? 2 + (o.x & 1) : 0)); }
    const camino = (i, j, r) => { for (let b = -r; b <= 1; b++) for (let a = -r; a <= r; a++) { const x = i + a, y = j + b; if (x >= 0 && y >= 0 && x < W && y < H) { const n = y * W + x; if (wat[n] || [1, 5, 14, 15].includes(typ[n])) return true; } } return false; };
    // sierra: montañas grandes sobre las paredes de roca, de atrás adelante
    const montes = []; for (let b = 0; b * 7 < H; b++) for (let a = 0; a * 13 < W; a++) {
      const i = Math.round(a * 13 + 6 + (b & 1) * 6 + (hash(a, b, 213) - .5) * 5), j = b * 7 + 10, x = Math.floor(i / k), y = Math.floor(j / k); if (x < 129 || x > 254 || y > 58) continue; let cl = 0; for (let t = -5; t < 2; t++) if (v.gt(x, y + t) === GR.CLIFF || v.in(x, y + t) && v.hi[v.i(x, y + t)]) cl = 1; if (!cl || !v.zone[v.i(x, y)]) continue;
      const borde = y < 9 || x > 231, s = (borde ? 9 : 6) + hash(a, b, 214) * 3, h = s * (borde ? 1.75 : 1.4); if (!borde && camino(i, j, 5) || !libre(i, j, 5) || montes.some(m => Math.hypot((m[0] - i), (m[1] - j) * 1.6) < s * .95)) continue; montes.push([i, j, s, h, y < 24, a * 7 + b]);
    }
    for (const [i, j, s, h, nv, sd] of montes) add(j, () => montanaP(q, i, j, s, h, nv ? '#a4b0ca' : '#b09c98', sd, nv ? .5 : .24, '#4a3c58'));
    const cel = 7, T1 = new Map(); for (const o of v.objs) if ((o.t === 'tree' || o.t === 'palm') && !enIsla(o.x, o.y)) { const a = Math.floor(o.x * k / cel), b = Math.floor(o.y * k / cel), e = T1.get(a + b * 999) || { a, b, n: 0, o }; e.n++; T1.set(a + b * 999, e); }
    for (const e of T1.values()) { if (e.o.t === 'tree' ? e.n < 2 && !inCity(e.o.x, e.o.y) : hash(e.a, e.b, 215) > .4) continue; const i = Math.round((e.a + .5 + (hash(e.a, e.b, 211) - .5) * .7) * cel), j = Math.round((e.b + 1 + (hash(e.a, e.b, 212) - .5) * .5) * cel); if (i < 5 || i > W - 6 || j < 9 || !libre(i, j, 3) || !inCity(e.o.x, e.o.y) && camino(i, j, 2) || montes.some(m => Math.abs(m[0] - i) < m[2] && j > m[1] - m[3] && j < m[1] + 3)) continue; const z = v.zone[v.i(e.o.x, e.o.y)]; add(j, () => e.o.t === 'palm' ? MICO.palma(q, i, j) : MICO[e.o.k === 'pine' || z === 2 ? 'pino' : 'copa'](q, i, j, mix(LEAF[e.o.k][z === 2 ? 3 : G.sea], z === 3 ? '#3f7a80' : '#c8b070', .25))); }
    hito('barco', 149, 114); hito('barco', 178, 114, 5, '#4a7ab0');
  }
  L.sort((a, b) => a[0] - b[0]).forEach(e => e[1]()); return q.cv();
}
// pergamino sin dibujar, con el borde irregular de lo que ya conoces
function pintaNiebla(id, R, k) {
  const [x0, y0, w0, h0] = R, W = Math.round(w0 * k), H = Math.round(h0 * k), q = new Pix(W, H), F1 = new Uint8Array(W * H), A = visMapa(), mar = id === 'valle', cel = (i, j) => A[clamp(j, 0, VISH - 1) * VISW + clamp(i, 0, VISW - 1)];
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = x0 + i / k, y = y0 + j / k; if (mar && x > 62 + noise(y / 7, 3, 218) * 6 && y > 113 + noise(x / 9, 7, 219) * 9) { F1[j * W + i] = 1; continue; } const fx = x / 4 - .5, fy = y / 4 - .5, a = Math.floor(fx), b = Math.floor(fy), u = fx - a, w = fy - b, s = (cel(a, b) * (1 - u) + cel(a + 1, b) * u) * (1 - w) + (cel(a, b + 1) * (1 - u) + cel(a + 1, b + 1) * u) * w; if (s + (noise(i / 7, j / 7, 217) - .5) * .7 < .5) F1[j * W + i] = 1; }
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const n = j * W + i; if (!F1[n]) continue; const e = d => i >= d && !F1[n - d] || i < W - d && !F1[n + d] || j >= d && !F1[n - W * d] || j < H - d && !F1[n + W * d], s = noise(i / 34, j / 17, 205) * 4 % 1; q.d[n] = e(1) ? C('#8a6444') : e(2) ? C('#c8ab74') : s < .06 ? C('#dcc690') : s < .13 ? C('#f6eac8') : noise(i / 2.6, j / 2.6, 210) > .74 ? sh(PERG, -.05) : C(PERG); }
  if (mar) { const at = (x, y) => [Math.round(x * k), Math.round(y * k)]; MICO.rosa(q, ...at(158, 141), Math.round(10 * k)); MICO.sierpe(q, ...at(222, 146)); for (const [x, y] of [[82, 128], [100, 150], [190, 130], [240, 130], [120, 134], [188, 152]]) { const [i, j] = at(x, y); q.line(i, j, i + 3, j - 2, '#b8945c'); q.line(i + 3, j - 2, i + 6, j, '#b8945c'); q.line(i + 6, j, i + 9, j - 2, '#b8945c'); } }
  return q.cv();
}
const marcoMapa = (W, H) => memo('marcom' + W + ',' + H, () => { const M0 = new Pix(W + 10, H + 10), B = M0.w - 1, E = M0.h - 1; M0.rect(0, 0, M0.w, M0.h, INK); M0.rect(1, 1, M0.w - 2, M0.h - 2, '#f4e4ba'); for (let i = 1; i < B; i++) if ((i / 12 | 0) & 1) { M0.rect(i, 2, 1, 2, '#a8553c'); M0.rect(i, E - 3, 1, 2, '#a8553c'); } for (let j = 1; j < E; j++) if ((j / 12 | 0) & 1) { M0.rect(2, j, 2, 1, '#a8553c'); M0.rect(B - 3, j, 2, 1, '#a8553c'); } M0.rect(4, 4, W + 2, H + 2, INK); for (const [i, j] of [[0, 0], [B - 6, 0], [0, E - 6], [B - 6, E - 6]]) { M0.rect(i, j, 7, 7, INK); M0.rect(i + 1, j + 1, 5, 5, '#e8b84c'); M0.rect(i + 2, j + 2, 3, 3, '#c8485a'); } return M0.cv(); });
const MCACHE = {}; // láminas ya pintadas: el suelo cambia de día en día, la niebla al andar
const lamina = (t, id, key, f) => { const c = MCACHE[t + id]; return c && c.key === key ? c.cv : (MCACHE[t + id] = { key, cv: f() }).cv; };

// cinta de pergamino con el nombre del lugar
function cinta(s, x, y, x0, x1) { const w = textW(s) + 9, a = clamp(Math.round(x - w / 2), x0 + 5, x1 - w - 5); x = a + w / 2; for (const [i, d] of [[a - 4, 0], [a + w - 2, 1]]) { F(i, y + 3, 6, 9, PINK); F(i + (d ? 0 : 1), y + 4, 5, 7, '#c89c64'); F(d ? i + 4 : i, y + 6, 2, 3, PINK); } F(a, y, w, 11, PINK); F(a + 1, y + 1, w - 2, 9, '#f8eac4'); F(a + 1, y + 9, w - 2, 1, '#dcc08c'); T(s, x + .5, y + 2, '#5a2c34', { al: 'c' }); }

const LUG = [['Granja', 30, 25], ['Mitria', 103, 46], ['Faro', 116, 73], ['Bosque', 30, 62], ['Playa', 88, 84], ['Oculto', 245, 28], ['Cumbre', 178, 17], ['Sierra', 196, 45], ['Áurea', 178, 66], ['Prado', 141, 51], ['Campos', 234, 98], ['Hueco', 34, 122]];
M.map = function (x, y, w, h, u) {
  const v = G.maps.valle, p = P(), k0 = mapaK(), mw = Math.round(AW * k0), mh = Math.round(AH * k0), my0 = y + 3; p.reg = p.reg || {}; if (G.map === v) explora(); else visMapa();
  let a = p.x / 16, b = p.y / 16, bajo = 0; if (G.map !== v) { if (G.map.cave || G.map.grot || G.map.frost) bajo = 1; else { const id = G.map.id.startsWith('gm_') ? 'gmuseum' : G.map.id.replace(/_2$/, ''), q = v.warps.find(z => z.to === id); if (q) { a = q.x; b = q.y; } else bajo = 1; } }
  const aqui = regAt(Math.floor(a), Math.floor(b)); if (!bajo && aqui && ISLAS.includes(aqui[0])) p.reg[aqui[0]] = 1; const L = CARTAS.filter(c => c[0] === 'valle' || p.reg[c[0]]);
  if (!u.ch || !L.some(c => c[0] === u.ch)) u.ch = !bajo && aqui && ISLAS.includes(aqui[0]) ? aqui[0] : 'valle';
  const [id, , R] = CARTAS.find(c => c[0] === u.ch), [x0, y0, w0, h0] = R, k = id === 'valle' ? k0 : Math.min(mw / w0, mh / h0), W1 = Math.round(w0 * k), H1 = Math.round(h0 * k), mx = Math.round(x + (w - W1) / 2), my = my0 + (mh - H1 >> 1), at = (i, j) => [Math.round(mx + (i - x0) * k), Math.round(my + (j - y0) * k)], en = (i, j) => i >= x0 && j >= y0 && i < x0 + w0 && j < y0 + h0 && !(id === 'valle' && enIsla(Math.floor(i), Math.floor(j))), isla = ISLAS.includes(id), ve = (i, j) => en(i, j) && (isla || visto(i, j));
  X.drawImage(marcoMapa(W1, H1), mx - 5, my - 5); X.drawImage(lamina('m', id, [k, G.day, G.sea, G.seed].join(), () => pintaMapa(v, id, R, k)), mx, my); if (!isla) X.drawImage(lamina('n', id, k + p.vis, () => pintaNiebla(id, R, k)), mx, my);
  if (inR(mx, my, W1, H1)) { const i = x0 + (mouse.x - mx) / k, j = y0 + (mouse.y - my) / k, r = regAt(Math.floor(i), Math.floor(j)); if (!ve(i, j)) tip = ['Sin explorar', '', 'El pergamino está en blanco. Se dibuja solo cuando pasas por allí.', '', '']; else { const o = id !== 'valle' && v.objs.find(q => q.t === 'bld' && BLD[q.b].name && i >= q.x && i < q.x + BLD[q.b].w && j >= q.y - 2 && j < q.y + 4); if (o) tip = [BLD[o.b].name, '', '', '', '']; else if (r) tip = [r[1], '', r[2], '', '']; } }
  const nombre = (s, i, j) => { const [e, f] = at(i, j); cinta(s, e, f, mx, mx + W1); };
  for (const o of v.objs) if (o.gid && ve(o.x, o.y)) { const [i, j] = at(o.x + 1, o.y); const s = memo('minig' + (o.awake ? 1 : 0), () => { const q = new Pix(15, 17); mini(q, objSprite(o).c, 7, 15, .28); return q.cv(); }); X.drawImage(s, i - 7, j - 12); if (inR(i - 3, j - 4, 7, 8)) tip = [o.awake ? 'Guardián despierto' : 'Guardián dormido', '', '', '', '']; }
  if (id === 'valle') { for (const [s, i, j] of LUG) if (visto(i, j)) nombre(s, i, j); } else if (id === 'ciudad') { for (const [s, i, j] of [['Plaza', 168, 86], ['Puerto', 170, 103]]) if (visto(i, j)) nombre(s, i, j); }
  for (const n of G.npcs) if (n.map === 'valle' && p.fr[n.id].met && ve(n.x / 16, n.y / 16)) { const [i, j] = at(n.x / 16, n.y / 16), l = NPCS[n.id].look; F(i - 2, j - 3, 5, 7, INK); F(i - 3, j - 2, 7, 5, INK); F(i - 2, j - 2, 5, 5, '#ffd8b4'); F(i - 2, j - 2, 5, 2, l.hair); F(i - 1, j + 1, 1, 1, INK); F(i + 1, j + 1, 1, 1, INK); if (inR(i - 3, j - 3, 7, 7)) tip = [NPCS[n.id].name, '', '', '', '']; }
  const bb = (G.t * 3 | 0) % 2, pin = (i, j, c) => { rr(i - 6, j - 17 - bb, 13, 14, c, INK); F(i - 1, j - 4 - bb, 3, 3, INK); F(i, j - 1 - bb, 1, 1, INK); };
  for (const q in p.qa) { const c = QDEF[q].main ? '#ffd84a' : '#7ae0ff'; for (const t of qTargets(q)) { if (!t) continue; let i = t.x / 16, j = t.y / 16; if (t.map !== 'valle') { const d = G.maps[t.map]; if (/^g_|cave/.test(t.map) || d && (d.cave || d.grot || d.frost)) continue; const z = v.warps.find(e => e.to === t.map); if (!z) continue; i = z.x; j = z.y; } if (!en(i, j)) continue; const [e, f] = at(i, j); pin(e, f, c); T('!', e + 1, f - 13 - bb, UI.ink, { al: 'c' }); if (inR(e - 6, f - 17, 13, 16)) tip = [QDEF[q].t, QDEF[q].main ? 'Principal' : 'Secundaria', qStepOf(q).d, '', '']; } }
  if (!bajo && en(a, b)) { const [i, j] = at(a, b), s = charSprite(p.look, 0, 0); F(i - 2, j - 1, 5, 2, '#0005'); rr(i - 9, j - 22 - bb, 19, 18, '#fff4dc', '#c8283c'); X.drawImage(s, 5, 6, 16, 15, i - 7, j - 20 - bb, 16, 15); F(i - 2, j - 4 - bb, 5, 1, '#c8283c'); F(i - 1, j - 3 - bb, 3, 1, '#c8283c'); F(i, j - 2 - bb, 1, 1, '#c8283c'); if (inR(i - 9, j - 22, 19, 20)) tip = ['Estás aquí', '', '', '', '']; }
  // cartas que ya tienes
  const by = my0 + mh + 8; if (L.length > 1) { let bx = Math.round(x + w / 2 - L.reduce((n, c) => n + textW(c[1]) + 14, 0) / 2); for (const c of L) { const bw = textW(c[1]) + 11; if (btn(bx, by, bw, 14, c[1], { c: c[0] === id ? '#ffd890' : '#f4e4d8' })) { u.ch = c[0]; sfx('click'); } bx += bw + 3; } } else T('Camina para dibujar el mapa', x + w / 2, by + 3, UI.soft, { al: 'c' });
  T(bajo ? 'Estás bajo tierra: aquí no llega el mapa' : `Secretos: ${eggN()} de ${Object.keys(EGGS).length}   ·   Gnomos: ${Object.keys(p.gn || {}).length} de 12`, x + w / 2, by + 18, UI.ink, { al: 'c' }); if (inR(x, by + 15, w, 13)) tip = ['Secretos hallados', '', Object.keys(EGGS).filter(e => (p.egg || {})[e]).map(e => EGGS[e]).join(' · ') || 'Ninguno todavía. Explora, habla con todos y desconfía de los arbustos. Y de las ranas.', '', ''];
};
