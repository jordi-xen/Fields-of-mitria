'use strict';
/* ===== Volúmenes: grosor y cara de arriba en lo que quedaba plano, y cada cosa en un sitio con sentido y con paso ===== */
{
  const S = (w, h, f) => { const p = new Pix(w, h); part(p, 0, 0, w, h, f); return p; };
  /* ---- tablas, losas y arcos: canto visible hacia el fondo (sube) y hacia la derecha (en sombra) ---- */
  const CANTO = { parc: 3, vende: 3, arch: 5, estela: 5, tumba: 3, gramola: 6, columpio: 3, signpost: 2, gwindow: 4, biomb: 3, telar: 4, mailbox: 3, birdhouse: 3, espejo: 3, cantor: 4, carte: 3, lectern: 2 }, HECHO = new WeakMap();
  const conCanto = (c, d) => {
    let r = HECHO.get(c); if (r) return r; const w = c.width, h = c.height, src = c.getContext('2d').getImageData(0, 0, w, h).data, W = w + d * 2, H = h + d;
    r = document.createElement('canvas'); r.width = W; r.height = H; const g = r.getContext('2d'), im = g.createImageData(W, H), D = im.data;
    const pon = (x, y, a, b, e) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 4; D[i] = a; D[i + 1] = b; D[i + 2] = e; D[i + 3] = 255; };
    const hay = (x, y) => x >= 0 && y >= 0 && x < w && y < h && src[(y * w + x) * 4 + 3] > 200;
    for (let k = d; k > 0; k--) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (!hay(x, y)) continue; const borde = k === d && (!hay(x + 1, y) || !hay(x, y - 1)), arriba = !hay(x, y - 1), q = Math.min(h - 1, y + 2), p = Math.max(0, x - 2), i = ((arriba && hay(x, q) ? q : y) * w + (!arriba && hay(p, y) ? p : x)) * 4, f = arriba ? 1.22 : .6; if (borde) pon(x + d + Math.ceil(k / 2), y + d - k, 42, 20, 32); else pon(x + d + Math.ceil(k / 2), y + d - k, Math.min(255, src[i] * f + (arriba ? 14 : 0)), Math.min(255, src[i + 1] * f + (arriba ? 14 : 0)), Math.min(255, src[i + 2] * f + (arriba ? 14 : 0))); }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (hay(x, y)) { const i = (y * w + x) * 4; pon(x + d, y + d, src[i], src[i + 1], src[i + 2]); }
    g.putImageData(im, 0, 0); HECHO.set(c, r); return r;
  };
  const objV = objSprite; objSprite = function (o) { const r = objV(o), d = CANTO[o.t]; return r && d && r.c && r.c.getContext ? { ...r, c: conCanto(r.c, d) } : r; };

  // peana del dinosaurio: se ve el tablero por detrás de las patas
  const dinoV = OS.dinos; OS.dinos = o => { const p = dinoV(o), m = '#c08a5c'; for (let j = 0; j < 7; j++) for (let x = 3 + (6 - j); x < 113 - (6 - j); x++) if (!p.get(x, 67 + j)) p.set(x, 67 + j, j === 0 ? OUT : sh(m, j === 1 ? .3 : (x % 18 === 0 ? -.2 : .08))); return p; };

  /* ---- seto recortado: copa plana vista desde arriba y cara delantera solo donde no sigue otro seto ---- */
  const vec = (o, a, b) => { const m = G.map, z = m && m.at && m.at(o.x + a, o.y + b); return z && z.t === 'seto' ? 1 : 0; }, veci = o => [vec(o, -1, 0), vec(o, 1, 0), vec(o, 0, -1), vec(o, 0, 1)];
  OS.seto = o => {
    const [l, r, u, d] = veci(o), g = PALS[G.sea || 0], p = new Pix(18, 28), a = l ? 1 : 2, b = r ? 17 : 16, t0 = u ? 0 : 3, t1 = d ? 28 : 16, copa = C(g.e1), luz = sh(g.e1, .24), osc = sh(g.e2, -.12);
    for (let y = t0; y < 28; y++) for (let x = a; x < b; x++) { const h = hash(x + o.x * 16, y + o.y * 16, 7), arr = y < t1; let c = arr ? (h > .8 ? luz : h < .16 ? sh(g.e1, -.14) : copa) : (h > .82 ? copa : h < .3 ? osc : C(g.e2)); if (!arr && y > 24) c = sh(g.e2, -.3); if (!r && x > b - 3) c = sh(arr ? g.e1 : g.e2, -.24); if (!l && x < a + 1) c = arr ? luz : copa; p.set(x, y, c); }
    if (!u) p.rect(a, t0, b - a, 1, sh(g.e1, .42)); if (!d) { p.rect(a, t1 - 1, b - a, 1, sh(g.e1, .36)); p.rect(a, t1, b - a, 1, osc); p.rect(a, 27, b - a, 1, OUT); }
    if (!l) p.rect(a - 1, t0, 1, 28 - t0, OUT); if (!r) p.rect(b, t0, 1, 28 - t0, OUT); if (!u) p.rect(a, t0 - 1, b - a, 1, OUT); return p;
  };
  DKEY.seto = o => 's' + G.sea + veci(o).join('') + (o.x & 3) + (o.y & 3);

  /* ---- almenas: adarve visto desde arriba y merlones que son bloques ---- */
  OS.almen = o => S(72, 52, q => {
    const v = o.v || 0, c = '#8a829e', bloque = (x, y, w, h, t) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const f = Math.floor(j / 6); q.set(x + i, y + j, j % 6 === 5 || (i + (f & 1) * 6) % 12 === 0 ? sh(c, -.24) : j % 6 === 0 ? sh(c, .14) : hash(f, i >> 3, v + 4) > .8 ? sh(c, -.08) : c); } q.poly([[x + 3, y - t], [x + w + 2, y - t], [x + w - 1, y], [x, y]], sh(c, .38)); q.rect(x, y - 1, w, 1, sh(c, .56)); q.poly([[x + w, y], [x + w + 3, y - t], [x + w + 3, y + h - t], [x + w, y + h]], sh(c, -.36)); };
    bloque(2, 26, 64, 24, 9); const M = v ? [[2, 9], [20, 5], [52, 12]] : [[2, 12], [19, 11], [36, 5], [54, 12]];
    for (const [x, h] of M) bloque(x + 1, 26 - h, 11, h, 5); q.rect(2, 47, 64, 3, sh(c, -.34)); for (let k = 0; k < 24; k++) q.rect(4 + hash(k, v, 3) * 58, 34 + hash(k, v, 4) * 13, 3, 2, ['#4a6a58', '#5c7e66'][k & 1]);
  });
  /* ---- sarcófago: caja con costado y tapa con bisel ---- */
  OS.sarc = o => S(72, 62, q => {
    const c = '#8a82a0', dx = o.on ? 8 : 0; for (let j = 0; j < 24; j++) for (let i = 0; i < 60; i++) q.set(3 + i, 34 + j, j % 8 === 7 || (i + (j >> 3 & 1) * 7) % 15 === 0 ? sh(c, -.22) : c); q.poly([[63, 34], [68, 14], [68, 38], [63, 58]], sh(c, -.4)); q.rect(3, 54, 60, 4, sh(c, -.34));
    q.poly([[8, 12], [68, 12], [63, 34], [3, 34]], '#120d1c'); q.poly([[9 + dx, 8], [66 + dx * .4, 8], [62 + dx * .4, 29], [4 + dx, 29]], '#aaa2be'); q.poly([[13 + dx, 11], [62 + dx * .4, 11], [58 + dx * .4, 26], [9 + dx, 26]], '#c0b8d2'); q.rect(4 + dx, 29, 58 - dx * .6, 5, '#7c749a'); q.rect(4 + dx, 29, 58 - dx * .6, 1, '#e4dcf0');
    q.ell(18 + dx, 18, 6, 5, '#d8d0e6', 1); q.ell(18.6 + dx, 19, 5, 4, '#bcb4cc', 1); q.poly([[12 + dx, 14], [14 + dx, 9], [18 + dx, 12], [22 + dx, 9], [24 + dx, 14]], '#d8b05a'); q.rect(26 + dx, 14, 28, 9, '#a098b6'); q.rect(26 + dx, 14, 28, 2, '#dcd4ea'); q.rect(26 + dx, 22, 28, 1, '#6a6286'); q.rect(39 + dx, 12, 3, 13, '#d8b05a'); q.rect(33 + dx, 17, 15, 2, '#d8b05a');
  });
  /* ---- jergón: colchón con canto, almohada abultada y manta que cae ---- */
  OS.jergon = () => S(36, 36, q => {
    q.rect(2, 26, 31, 7, '#6a5230'); q.rect(2, 26, 31, 4, '#9a8450'); q.poly([[4, 5], [31, 5], [33, 26], [2, 26]], '#c4ac72'); for (let k = 0; k < 44; k++) q.rect(5 + hash(k, 1, 8) * 24, 7 + hash(k, 2, 8) * 22, 3, 1, k & 1 ? '#dccc92' : '#92804e');
    q.ell(17.5, 11, 10, 5, '#7a7290', 1); q.ell(17, 10, 9.4, 4.4, '#b0a8c2', 1); q.ell(15.5, 8.6, 6, 2, '#d4cce0', 1); q.poly([[3, 16], [32, 16], [34, 31], [1, 31]], '#5a5272'); q.rect(3, 16, 30, 3, '#8a82a6'); q.rect(1, 30, 33, 2, '#3e3850'); for (const x of [9, 18, 26]) q.line(x, 20, x + (x > 17 ? 1 : -1), 30, '#4a4262');
  });
  /* ---- invernadero: tejado de cristal a dos aguas con fuga, alero en voladizo y pared en sombra ---- */
  OS.inver = o => S(108, 118, q => {
    const v = '#a4dcf0', w = '#a8683c', nieve = o.sea === 3, y0 = 5, yc = 27, y1 = 72, X = y => y < yc ? 9 - (y - y0) * .16 : 5.5 - (y - yc) * .1;
    for (let y = y0; y < y1; y++) { const a = Math.round(X(y)), b = 107 - a, atr = y < yc; for (let x = a; x < b; x++) { const u = (x - a) / (b - a), n = Math.floor(u * 5), f = u * 5 - n; let c = sh(v, atr ? .34 : .02 - (y - yc) / 45 * .2); if (!atr && y > 34 && (y - 30) % 13 > 4 && f > .16 && f < .9) { const h = hash(x >> 2, y >> 1, 9); c = mix(h > .8 ? ['#ff7a5a', '#ffd45a', '#ff9ac4'][n % 3] : h > .4 ? '#4fa862' : '#78c878', v, .4); } const k = (x + y * (atr ? -1 : 1) + 200) % 42; if (k < 6 || k > 8 && k < 11) c = mix(c, '#ffffff', atr ? .5 : .4); if (u > .97) c = sh(v, -.4); if (nieve && (atr || y < 36)) c = C(y > 33 && x % 5 === 0 ? '#d4e4f6' : '#f4f9ff'); q.set(x, y, c); if (f * (b - a) / 5 < 2.2) q.set(x, y, sh(w, atr ? .24 : f * (b - a) / 5 < 1 ? .3 : -.1)); } }
    for (const y of [y0, 49]) { const a = Math.round(X(y)); q.rect(a, y, 107 - a * 2, 2, w); q.rect(a, y, 107 - a * 2, 1, sh(w, .4)); }
    q.rect(4, yc - 2, 99, 6, w); q.rect(4, yc - 2, 99, 2, sh(w, .5)); q.rect(4, yc + 3, 99, 1, sh(w, -.42)); q.rect(100, yc - 2, 3, 6, sh(w, -.3)); q.rect(0, y1, 107, 5, sh(w, .08)); q.rect(0, y1, 107, 1, sh(w, .5)); q.rect(0, y1 + 4, 107, 1, sh(w, -.45));
    for (let x = 5; x < 102; x++) for (let y = 77; y < 97; y++) { let c = y < 82 ? sh(v, -.56 + (y - 77) * .04) : sh(v, -.24); if (y > 81 && (x + y) % 24 < 4) c = '#d4f4fc'; if (y > 87 && (x - 5) % 13 > 3 && hash(x >> 1, y >> 1, 3) > .35) c = mix('#4fa862', v, .3); if (x > 97) c = sh(v, -.5); q.set(x, y, c); } for (let x = 5; x < 101; x += 13) { q.rect(x, 77, 2, 20, sh(w, -.06)); q.rect(x, 82, 1, 15, sh(w, .3)); }
    q.rect(3, 96, 101, 4, '#e6dcea'); q.rect(3, 99, 101, 1, '#7a6e86'); for (let x = 5; x < 102; x++) for (let y = 100; y < 115; y++) { const j = Math.floor((y - 100) / 5), i = (x + (j & 1) * 6) % 12; q.set(x, y, sh((y - 100) % 5 === 4 || i === 0 ? '#8a7e94' : '#b4a8b8', x > 97 ? -.26 : y > 112 ? -.2 : 0)); }
    q.poly([[42, 74], [66, 74], [70, 83], [38, 83]], '#d8685a'); q.rect(42, 74, 24, 2, '#f08a72'); q.rect(38, 83, 32, 3, '#9a3a3e'); q.rect(41, 86, 26, 28, sh(w, -.1)); q.rect(41, 86, 2, 28, sh(w, .3)); q.rect(44, 89, 20, 23, '#c4ecf8'); q.rect(44, 89, 20, 3, '#7ab0c4'); q.poly([[44, 106], [56, 92], [62, 92], [48, 111], [44, 111]], '#f6feff'); q.rect(53, 89, 2, 23, w); q.rect(44, 101, 20, 2, w); q.rect(57, 104, 2, 3, '#ffd86a'); q.rect(39, 112, 30, 2, '#f4ecf4'); q.rect(39, 114, 30, 3, '#b4a8b8');
    for (const x of [16, 82]) { q.rect(x, 108, 13, 8, '#a85634'); q.rect(x, 108, 2, 8, '#d88458'); q.rect(x - 1, 106, 15, 3, '#e8986a'); q.rect(x + 1, 106, 11, 1, '#5a3424'); for (const [a, b, c] of [[2, 103, '#4aa05a'], [6, 101, '#7ad080'], [10, 103, '#5cb86a']]) q.ell(x + a, b, 3.4, 3, c, 1); q.set(x + 3, 101, '#ff8ab0'); q.set(x + 9, 102, '#ffe07a'); }
  });
  DKEY.inver = o => 'v' + G.sea; { const f = OS.inver; OS.inver = o => f({ ...o, sea: G.sea }); }
}

/* ===== Cada cosa en su sitio ===== */
{
  const NAT = new Set(['tree', 'rock', 'bush', 'weed', 'branch', 'fern', 'flowers', 'stump', 'pebble', 'forage', 'glow', 'nenuf', 'arbmu', 'helecho', 'ore', 'cactus', 'penas', 'crystal']), SUELO = new Set([GR.DIRT, GR.SLAB, GR.COB, GR.BRIDGE, GR.STAIR]);
  const libreNat = o => o && NAT.has(o.t) && !o.fix && !o.pl, LIQ = new Set([GR.WATER, GR.LAVA]);
  const caja = (m, o) => { let s; try { s = objSprite(o); } catch (e) { return null; } if (!s || !s.c) return null; const [w, h] = footOf(o), x = o.x * 16 + w * 8 - (s.c.width >> 1) + (s.dx || 0), y = (o.y + h) * 16 - s.c.height + (s.dy || 0); return [x, y, x + s.c.width, y + s.c.height, (o.y + h) * 16]; };
  const tapa = (a, b, e = 1) => { const w = Math.min(a[2], b[2] - 6 * e) - Math.max(a[0], b[0] + 6 * e), h = Math.min(a[3], b[3] - 14 * e) - Math.max(a[1], b[1] + 3 * e); return (e < 1 ? b[4] >= a[4] : b[4] > a[4]) && w > 0 && h > 0 ? w * h / ((a[2] - a[0]) * (a[3] - a[1])) : 0; };
  /* copas que escondían caminos, puertas y adornos */
  const VER = new Set(['ruina', 'tent', 'cart', 'campfire', 'mnieve', 'trineo', 'gseta', 'flowerbed', 'guardian', 'gnomo', 'hueco', 'beehive', 'iglu', 'cavemouth', 'xchest', 'guia', 'pfarol', 'tumba', 'sign', 'signpost', 'well', 'bell', 'monol', 'bancal', 'seat', 'raincol']);
  function despejaVista(m) {
    let n = 0; const fuera = o => { m.del(o); n++; };
    for (const o of m.objs.slice()) if (o.t === 'tree' && libreNat(o) && !o.fr) { let t = 0; for (let b = 1; b < 3 && !t; b++) for (let a = -1; a < 2; a++) if (SUELO.has(m.gt(o.x + a, o.y - b))) { t = 1; break; } if (t) fuera(o); }
    for (const o of m.objs.slice()) if (libreNat(o) && ['bush', 'rock', 'stump', 'ore'].includes(o.t) && [GR.DIRT, GR.SLAB, GR.STAIR].includes(m.gt(o.x, o.y))) fuera(o); for (const o of m.objs.slice()) if (o.t === 'tree' && o.fix && !o.pl && !o.fr && ['flowerbed', 'gnomo'].includes((m.at(o.x, o.y - 1) || {}).t)) fuera(o);
    const A = m.objs.filter(o => o.t === 'tree' && libreNat(o)), G2 = m.objs.filter(o => (o.t === 'tree' && o.fix || o.t === 'palm') && !o.pl && !o.fr); for (const o of m.objs.slice()) { if (!VER.has(o.t)) continue; const c = caja(m, o); if (c) for (const a of A) if (a.x > o.x - 5 && a.x < o.x + 8 && a.y >= o.y && a.y < o.y + 7 && m.at(a.x, a.y) === a && tapa(c, caja(m, a)) > .1) fuera(a); if (c) for (const a of G2) if (Math.abs(a.x - o.x) < 5 && a.y >= o.y && a.y < o.y + 6 && m.at(a.x, a.y) === a && tapa(c, caja(m, a)) > .5) fuera(a); }
    for (const w of m.warps) for (let b = 0; b < 4; b++) for (let a = -2; a < 3; a++) { const o = m.at(w.x + a, w.y + b); if (libreNat(o)) fuera(o); }
    return n;
  }
  /* trastos en mitad del camino: al césped de al lado */
  function despejaCaminos(m) {
    let n = 0; for (const o of m.objs.slice()) { if (o.pl || !['barrel', 'crate', 'sack', 'flowerbed', 'keg'].includes(o.t) || m.gt(o.x, o.y) !== GR.DIRT) continue; const [w, h] = footOf(o); let b = null, bd = 90;
      for (let j = -7; j < 8; j++) for (let i = -8; i < 9; i++) { const x = o.x + i, y = o.y + j, d = i * i + j * j * 1.5; if (d >= bd) continue; let ok = !m.warps.some(q => Math.abs(q.x - x) < 2 && y >= q.y && y - q.y < 4) && m.free(x, y + h) && m.free(x, y + h + 1) && m.free(x + w - 1, y + h); for (let v = 0; v < h && ok; v++) for (let u = 0; u < w; u++) if (m.gt(x + u, y + v) !== GR.GRASS || !m.free(x + u, y + v)) { ok = false; break; } if (ok) { b = [x, y]; bd = d; } }
      if (b) { m.del(o); o.x = b[0]; o.y = b[1]; m.add(o); n++; } } return n;
  }
  /* rincones a los que no se podía llegar: puente si merecen la pena; si son migas, vuelven a ser agua */
  function abrePasos(m) {
    const W = m.w, H = m.h, F = new Uint8Array(W * H), libre = k => !SOLIDG.has(m.g[k]) && !m.hi[k] && (() => { const o = m.occ.get(k); return !o || WALKO.has(o.t) || !o.fix && !o.pl && ['tree', 'rock', 'bush', 'stump', 'ore', 'weed', 'crystal'].includes(o.t) || ['falso', 'fence'].includes(o.t); })(), R = { p: 0, m: 0 };
    const llena = (k0, v) => { const L = [k0]; F[k0] = v; for (let i = 0; i < L.length; i++) { const k = L[i], x = k % W; for (const q of [x < W - 1 ? k + 1 : -1, x ? k - 1 : -1, k + W, k - W]) if (q >= 0 && q < W * H && !F[q] && libre(q)) { F[q] = v; L.push(q); } } return L; };
    llena(m.i(29, 19), 1);
    for (let k = 0; k < W * H; k++) { if (F[k] || !libre(k)) continue; const L = llena(k, 2), T = new Set(L), x0 = k % W; if (m.warps.some(w => T.has(m.i(w.x, w.y)) || T.has(m.i(w.x, w.y + 1))) || m.objs.some(o => o.t === 'barca' && L.some(q => Math.abs(q % W - o.x) < 5 && Math.abs((q / W | 0) - o.y) < 4))) continue;
      if (L.some(q => { const o = m.occ.get(q); return o && !libreNat(o) && !WALKO.has(o.t); }) && L.length < 12) continue; const junto = L.some(q => LIQ.has(m.g[q + 1]) || LIQ.has(m.g[q - 1]) || LIQ.has(m.g[q + W]) || LIQ.has(m.g[q - W])); if (!junto) continue;
      if (L.length < 12) { const liq = [1, -1, W, -W].flatMap(d => L.map(q => m.g[q + d])).find(g => LIQ.has(g)); for (const q of L) { const o = m.occ.get(q); if (o) m.del(o); m.g[q] = liq; F[q] = 0; } R.m++; continue; }
      let mejor = null; for (const q of L) for (const [d, l] of [[1, W], [-1, W], [W, 1], [-W, 1]]) { let n = 0, p = q + d, ok = 1; while (n < 40 && p > W && p < W * (H - 1) && (LIQ.has(m.g[p]) || LIQ.has(m.g[p + l]))) { if (!LIQ.has(m.g[p]) || !LIQ.has(m.g[p + l])) { if (T.has(p) || T.has(p + l)) { ok = 0; break; } } const a = m.occ.get(p), b = m.occ.get(p + l); if (a && !libreNat(a) || b && !libreNat(b)) { ok = 0; break; } n++; p += d; } if (ok && n > 0 && F[p] === 1 && F[p + l] === 1 && T.has(q + l) && (!mejor || n < mejor.n)) mejor = { n, q, d, l }; }
      if (!mejor) continue; for (let i = -1, p = mejor.q; i <= mejor.n; i++, p += mejor.d) for (const e of [p, p + mejor.l]) { const o = m.occ.get(e); if (libreNat(o)) m.del(o); if (i >= 0 && i < mejor.n) { m.g[e] = GR.BRIDGE; F[e] = 1; } } for (const q of L) F[q] = 1; R.p++; }
    Object.defineProperty(R, 'F', { value: F }); return R;
  }
  /* ventanas y antorchas tapadas por un mueble, y hielo delante de las luces */
  const MUDA = { // [qué, dónde estaba, dónde va]: muebles apilados en la misma columna o tapando vitrinas
    cg_b: [['ptree', 10, 5, 10, 6]], cg_d: [['basket', 10, 3], ['flamp', 10, 6, 10, 5]], cg_f: [['gclock', 10, 5, 10, 4]],
    gmuseum: [['ptree', 1, 11, 4, 12], ['crystals', 18, 10, 17, 11]], museum: [['crystals', 1, 4], ['crystals', 15, 4], ['pstand', 2, 11, 4, 5], ['pstand', 14, 11, 12, 5]] };
  function despejaSala(m) {
    let n = 0; const ant = G.map; G.map = m; try {
      for (const [t, x, y, a, b] of MUDA[m.id] || []) { const o = m.objs.find(q => q.t === t && q.x === x && q.y === y && !q.pl); if (!o) continue; m.del(o); if (a !== undefined) { const [w, h] = footOf(o); if (m.free(a, b, w, h)) { o.x = a; o.y = b; } m.add(o); } n++; }
      if (m.id === 'castillo') { const o = m.objs.find(q => q.t === 'tendero'); if (o) { m.del(o); m.add({ t: 'mostr', x: 17, y: 12, w: 3, sh: o.sh, fix: 1 }); n++; } } // en el salón del trono, mostrador y no puesto de fruta
      for (const o of m.objs.slice()) { if (o.pl || !['iwin', 'antor', 'torch', 'gatoj'].includes(o.t)) continue; const mal = z => { const c = caja(m, z); if (!c) return []; let t = 0; const R = m.objs.filter(q => { if (q === o || q.t === 'x' || Math.abs(q.x - z.x) > 5 || q.y < z.y || q.y > z.y + 6) return 0; const k = tapa(c, caja(m, q) || [0, 0, 0, 0, 0], .2); t += k; return k > .08; }); return t > .45 ? R : []; }, L = mal(o); if (!L.length) continue;
        if (L.some(q => q.t === o.t)) { m.del(o); n++; continue; }
        const hielo = L.filter(q => q.t === 'carambano'); if (hielo.length) { hielo.forEach(q => m.del(q)); n++; continue; }
        for (const d of [1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6, 7, -7, 8, -8]) { const x = o.x + d, z = { ...o, x }; if (!m.in(x, o.y) || m.gt(x, o.y) !== m.gt(o.x, o.y) || m.at(x, o.y) || m.objs.some(q => q !== o && q.y === o.y && Math.abs(q.x - x) < 2) || mal(z).length) continue; m.del(o); o.x = x; m.add(o); n++; mal.ok = 1; break; }
        if (!mal.ok && o.t === 'iwin') { m.del(o); n++; } }
    } finally { G.map = ant; } return n;
  }
  /* las salas se terminan de montar al entrar: se repasan la primera vez que se pisan */
  const SALAS = new WeakSet(), goV = goMap; goMap = function (...a) { const r = goV.apply(this, a), m = G.map; if (m && m.id !== 'valle' && m.objs && !SALAS.has(m)) { SALAS.add(m); despejaSala(m); } return r; };
  window.abreMu = abrePasos; window.repasaSala = despejaSala; window.ordenaTodo = function () {
    const v = G.maps && G.maps.valle, p = P(); if (!v || !p || p.fl.volu === 1) return; const ant = G.map; G.map = v; let r;
    try { r = { copas: despejaVista(v), trastos: despejaCaminos(v), pasos: [abrePasos(v), abrePasos(v)] }; } finally { G.map = ant; }
    barandas(v); v.ch = {}; p.fl.volu = 1; return window._orden = r;
  };
  const newV = newGame; newGame = function (...a) { const r = newV.apply(this, a); ordenaTodo(); return r; };
  const loadV = load; load = function () { const r = loadV.apply(this, arguments); if (r) ordenaTodo(); return r; };
}