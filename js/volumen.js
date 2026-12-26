'use strict';
/* ===== Edificios con volumen, vistos de frente y desde arriba: fachada recta, tejado que se aleja hacia arriba, torres redondas, faro y molino ===== */

/* ---- herramientas ---- */
// PERSPECTIVA: todo se mira de frente y un poco desde arriba. Lo que se aleja sube en la pantalla; nunca se va hacia un lado.
// Tejado grande a..b: paño de arriba, lados en sombra que caen rectos y faldón curvo delante. paja: borde ondulado y trazo liso; si no, tejas
function techoV(q, a, b, y0, y1, rc, s, o = {}) {
  const w = b - a, h = y1 - y0, sk = o.sk || Math.round(clamp(h * .27, 9, 26)), p = Math.round(w * (o.p || .17)), rr = Math.min(o.rr || 16, h * .3), yb = y1 - sk, ln = sh(rc, -.66), paja = o.paja;
  const zz = n => [0, 1, 2, 2, 2, 2, 1, 0][(Math.round(n) % 8 + 8) % 8], hebra = (x, y, c) => hash(x, y >> 3, s + 31) < .07 ? sh(c, -.12) : hash(x, y >> 3, s + 32) < .05 ? sh(c, .12) : c;
  for (let y = y0; y <= y1; y++) {
    const t = clamp((y - y0) / rr, 0, 1), out = Math.round((paja ? p * .8 : p * .62) * (1 - Math.sqrt(1 - (1 - t) * (1 - t))) + (y > y1 - 2 ? 1 : 0));
    for (let x = a + out; x <= b - out; x++) {
      const l = x - a, r = b - x, d = Math.min(l, r), borde = d < p ? y1 - sk * Math.pow(d / p, .72) : yb, izq = l < r; let c;
      if (y >= borde) { c = paja ? hebra(x, y, sh(rc, .02)) : shingle(x, y, sh(rc, .02), s); if (y > y1 - 2) c = sh(rc, -.42); else if (!paja && y - borde < 1) c = sh(rc, .4); else if (paja && y > y1 - 5 && hash(x, 3, s) < .22) c = ln; }
      else if (d < p) c = paja ? hebra(x, y, sh(rc, izq ? -.3 : -.48)) : sh(shingle(y, Math.round(d * 1.3), rc, s), izq ? -.26 : -.42);
      else if (paja) { const ex = d - p - zz(y), ey = yb - y - zz(x - a); c = ex < 0 || ey < 0 ? sh(rc, ex < 0 && ey >= 0 ? (izq ? -.3 : -.48) : .02) : ex < 1 || ey < 1 ? ln : d - p < 11 || yb - y < 11 ? hebra(x, y, C(rc)) : hebra(x, y, sh(rc, .24)); }
      else c = d - p < 2 ? sh(rc, izq ? .36 : .1) : shingle(x, y, sh(rc, .14), s);
      if (y - y0 < 2) c = sh(c, .2); q.set(x, y, c);
    }
  }
}
const faldon = (q, a, b, y0, y1, rc, tex, s, o) => techoV(q, Math.round(a), Math.round(b), y0, y1, rc, s, o);
// viga de cumbrera: un tronco que recorre el tejado de atrás hacia delante, con la testa redonda
function vigaV(p, cx, y0, y1, c = HW.b) { part(p, cx - 6, y0 - 4, 13, y1 - y0 + 12, q => { const h = y1 - y0 + 8; for (let y = 1; y < h; y++) for (let x = 2; x < 11; x++) q.set(x, y, sh(c, [.1, .3, .22, .08, 0, -.04, -.12, -.26, -.38][x - 2] - (hash(x, y >> 4, 74) < .12 ? .12 : 0))); q.ell(6, h - 1, 5, 4, sh(c, .34), 1); q.ell(6, h - 1, 3, 2, sh(c, .1), 1); q.set(6, h - 1, sh(c, -.4)); q.rect(3, 1, 7, 1, sh(c, .45)); }); }
// Tejado a dos aguas con el piñón de frente: E es lo que se aleja hacia arriba. enc: buhardilla que se encaja en otro tejado (acaba en punta)
function atras(q, E, rc, tex, s, enc) {
  const T = [], W = q.w; let a = W, b = -1, m = 1e9; for (let x = 0; x < W; x++) { let y = 0; while (y < q.h && !q.get(x, y)) y++; T.push(y); if (y < q.h) { a = Math.min(a, x); b = x; m = Math.min(m, y); } }
  let u = 0, n = 0; for (let x = a; x <= b; x++) if (T[x] <= m + 1) { u += x; n++; } const cx = Math.round(u / n);
  for (let x = a; x <= b; x++) { if (T[x] >= q.h) continue; const d = Math.abs(x - cx), L = enc ? Math.round(E * (1 - d / Math.max(1, x < cx ? cx - a : b - cx))) : E; for (let i = 1; i <= L; i++) q.set(x, T[x] - i, d < 1 ? sh(rc, .4) : !enc && i > E - 2 ? sh(rc, x < cx ? .3 : -.1) : sh(tex(i + (x < cx ? 0 : 63), Math.round(d * 1.15), rc, s), x < cx ? -.06 : -.3)); }
}
const luzC = a => { const k = Math.cos(a + .6); return k > .95 ? .24 : k > .8 ? .08 : k > .52 ? -.06 : k > .2 ? -.22 : -.38; };
// cuerpo redondo: cada hilada sigue la curva; tex(a, v, r) da el color
function cil(p, cx, y0, y1, r0, r1, ky, tex, luz = luzC) {
  for (let v = y0; v <= y1; v += .5) { const r = lerp(r0, r1, (v - y0) / (y1 - y0)), R1 = Math.max(r0, r1); for (let x = Math.ceil(cx - r); x <= cx + r; x++) { const u = clamp((x - cx) / r, -1, 1), a = Math.asin(u), c = tex(a, v, r); if (c) p.set(x, Math.round(v + ky * Math.sqrt(1 - u * u) * r / R1), sh(c, luz(a))); } }
}
// textura de pared en cualquier punto
function muroV(u, v, c, k, s = 1) {
  if (k === 'ash') { const r = Math.floor(v / 6), j = ((v % 6) + 6) % 6 | 0, q = u + hash(r, s, 61) * 11 + 440, n = Math.floor(q / 11), i = Math.floor(q - n * 11); if (j === 5 || i === 10) return sh(c, -.42); const b = sh(c, (hash(n, r, s + 62) - .55) * .42); return j === 0 || i === 0 ? sh(b, .2) : j === 4 ? sh(b, -.14) : b; }
  if (k === 'log') { const j = ((v % 7) + 7) % 7 | 0; return sh(c, [.3, .14, 0, 0, -.12, -.28, -.55][j] - (hash(u >> 3, v / 7 | 0, 63) < .12 ? .12 : 0)); }
  if (k === 'plank') { const i = ((u % 8) + 8) % 8 | 0, n = Math.floor(u / 8); return sh(c, i === 7 ? -.4 : (i === 0 ? .2 : 0) + (hash(n, s, 64) - .5) * .16 - (hash(u, v >> 3, 65) < .06 ? .12 : 0)); }
  if (k === 'brick') { const r = Math.floor(v / 4), q = u + (r & 1) * 5 + 400, i = q % 10 | 0; return (v % 4 | 0) === 3 || i === 9 ? sh(c, -.26) : sh(c, (hash(q / 10 | 0, r, 66) - .5) * .28); }
  return hash(u >> 2, v >> 1, 67) > .95 ? sh(c, -.1) : C(c);
}
const pajaV = (x, y, c, s) => { const z = Math.abs(((x + 400) % 10) - 5) * .7, m = ((y + z) % 11 + 11) % 11; return sh(c, (m < 1 ? -.5 : m < 2.4 ? -.26 : m > 9 ? .2 : 0) + (hash(x, y >> 2, s + 68) < .22 ? -.13 : hash(x, y >> 2, s + 69) > .88 ? .14 : 0)); };
const nieveV = (q, sea, n0 = 9) => { if (sea === 3) for (let x = 0; x < q.w; x++) { const l = n0 + Math.round(Math.sin(x * .5) * 2 + Math.sin(x * .17) * 2); for (let y = 0, n = 0; y < q.h && n < l; y++) if (q.get(x, y)) { q.set(x, y, n > l - 3 ? '#c4d6ec' : '#f8fcff'); n++; } } };
const somb = (p, x, y, w, h, k = -.32) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = p.get(x + i, y + j); if (c) p.set(x + i, y + j, sh(c, k)); } };
// escalones con huella, contrahuella y canto
function escV(p, x, y, w) { part(p, x - 4, y - 1, w + 8, 17, q => { for (let i = 0; i < 3; i++) { const a = 5 - i * 2, W = w - 2 + i * 4, Y = 2 + i * 4; q.rect(a, Y, W, 2, '#f4eae2'); q.rect(a, Y + 2, W, 3, i & 1 ? '#c4b4b0' : '#ccbeb8'); q.rect(a, Y + 4, W, 1, '#a09094'); } }); }
// chimenea de obra: frente, corona y boca vista desde arriba
function chimV(p, x, y, h, c = '#b8aca4', k = 'ash') { somb(p, x, y + h + 1, 15, 3); part(p, x - 3, y - 6, 21, h + 8, q => { for (let j = 0; j < h; j++) for (let i = 0; i < 13; i++) q.set(4 + i, 7 + j, sh(muroV(i + x, j, c, k), i > 10 ? -.22 : i < 1 ? .14 : 0)); q.rect(2, 1, 17, 5, sh(c, .4)); q.rect(5, 2, 11, 3, '#3a2c3c'); q.rect(2, 6, 17, 4, sh(c, .12)); q.rect(2, 9, 17, 1, sh(c, -.3)); q.rect(4, 10, 13, 2, sh(c, -.34)); }); }
// tejadillo que sobresale: sombra en la pared, faldón y postes
function porV(p, x, y, w, c, s, posts, yb) {
  somb(p, x, y + 10, w, 6); if (posts) for (const a of [x + 1, x + w - 5]) part(p, a - 1, y + 8, 6, yb - y - 7, q => { q.rect(1, 0, 4, yb - y - 9, HW.a); q.rect(1, 0, 1, yb - y - 9, HW.hi); q.rect(4, 0, 1, yb - y - 9, HW.d); q.rect(0, yb - y - 10, 6, 2, '#a89ca4'); });
  part(p, x - 4, y - 4, w + 8, 19, q => { faldon(q, 1, w + 6, 1, 13, c, shingle, s, { ins: 7, v0: .7 }); q.rect(1, 14, w + 6, 3, sh(c, -.4)); q.rect(1, 14, w + 6, 1, sh(c, .25)); });
}
// toldo a rayas con faldón curvo y su sombra
function tolV(p, x, y, w, c) { somb(p, x, y + 14, w, 6); part(p, x - 3, y - 2, w + 6, 22, q => { for (let i = 0; i < w + 4; i++) { const z = (i >> 3) & 1 ? c : '#fff4e2', e = i & 7; for (let j = 0; j < 13; j++) { const o = Math.round((12 - j) * .35); if (i >= o && i < w + 4 - o) q.set(1 + i, 2 + j, sh(z, j < 2 ? .25 : j > 9 ? -.08 : 0)); } for (let j = 13; j < 16 + (e > 0 && e < 7 ? 2 : 0); j++) q.set(1 + i, 2 + j, sh(z, -.22)); } }); }
// escaparate con género y alféizar
function escapV(p, x, y, lit, s) { part(p, x - 2, y - 2, 34, 28, q => { q.rect(1, 1, 28, 22, HW.l); q.rect(1, 1, 28, 1, HW.hi); q.rect(3, 3, 24, 14, lit ? '#ffe49a' : '#5f86a8'); q.rect(3, 3, 24, 3, lit ? '#e8b868' : '#48668a'); q.line(6, 15, 15, 5, lit ? '#fff8d8' : '#a8cce0', 2); for (let i = 0; i < 4; i++) { q.ell(6 + i * 6, 15, 2.4, 2.4, ['#e0604a', '#f0c04a', '#6ab07a', '#b08ae0'][(i + s) % 4]); } q.rect(0, 18, 31, 4, HW.a); q.rect(0, 18, 31, 1, HW.hi); q.rect(1, 22, 29, 2, HW.d); }); somb(p, x, y + 24, 28, 2); }
const ventV = (p, x, y, w, h, t, lit, shut, box) => { somb(p, x - 2, y + h + 3, w + 6, 2, -.24); cwin(p, x, y, w, h, t, lit, box ? 2 : 0); if (!lit) { p.rect(x, y, w, 2, '#3c5070'); } if (shut) for (const s of [x - 8, x + w + 2]) { p.rect(s, y - 3, 6, h + 5, INK); p.rect(s + 1, y - 2, 4, h + 3, shut); p.rect(s + 1, y - 2, 1, h + 3, sh(shut, .3)); for (let j = 1; j < h; j += 3) p.rect(s + 2, y + j, 3, 1, sh(shut, -.34)); } };

/* ---- las casas del valle ---- */
// k/c: pared, tj: tejado, rf: piñón al frente, F: cuánto se aleja, viga: tronco de cumbrera, gab: [centro, medio ancho, alto], win: x de ventanas, hx: chimenea, cob: leñera
const VOL = {
  house: { RH: 92, k: 'silla', c: '#c8bcae', tj: 'paja', roof: '#83786a', cob: 1, win2: [100], hx: 0 },
  shop: { RH: 86, k: 'tim', c: '#c4b2e4', t: '#7a4a3c', roof: '#a83e58', gab: [[56, 36, 42]], win: [26], esc: [94], tol: '#e0607a', shut: '#5fae92', arch: 1, hx: 112 },
  smith: { RH: 98, F: 50, k: 'silla', c: '#aaa4b2', rf: 'pico', roof: '#5a6488', t: '#6a4a3e', win: [28, 106], por: 1, hx: 102, hk: 'brick', hc: '#b0645a', viga: 1 },
  museum: { RH: 88, k: 'ash', c: '#e2d8ca', roof: '#3f8a94', t: '#fff6e8', win: [27, 139], pst: 1, arch: 1 },
  inn: { RH: 92, k: 'tim', c: '#f8e4ba', t: '#7a4a34', roof: '#c8623e', gab: [[72, 40, 48]], win: [25, 110], dor: [120], shut: '#6a9a6a', box: 1, arch: 1, hx: 22 },
  hut: { RH: 80, k: 'log', c: '#b0744a', tj: 'paja', roof: '#6f8a50', win: [26, 76], hx: 72 },
  hut2: { RH: 92, F: 50, k: 'plank', c: '#efe2cc', rf: 'pico', roof: '#4a86bc', t: '#fffaf0', win: [24, 78], por: 1, viga: 1 },
  mayt: { RH: 62, k: 'ash', c: '#f2e2c6', roof: '#3f7f6c', t: '#fff6e8', win: [27, 139], pst: 1, arch: 1, reloj: 1 },
  mdeco: { RH: 72, k: 'tim', c: '#fdeed4', t: '#8a5644', roof: '#d8688c', gab: [[40, 27, 36]], esc: [70], tol: '#4fa89a', arch: 1, hx: 86 },
  mcas: { RH: 78, k: 'tim', c: '#fae6c6', t: '#7a5240', roof: '#5878ac', win: [26, 76], box: 1, dor: [36], hx: 74 },
  mcas2: { RH: 88, F: 46, k: 'plank', c: '#f6e8d4', rf: 'pico', t: '#8a5a44', roof: '#c8704a', win: [24, 78], box: 1, por: 1, hx: 74, viga: 1 },
  barn: { RH: 112, F: 56, k: 'plank', c: '#e0587e', rf: 'gran', roof: '#7c6474', t: '#fff0e4', viga: 1 },
};
const HUMO = {}; for (const b in VOL) BLD[b].chim = 0;
function casaV(b, sea, lit) {
  return memo(['vol', b, sea, lit].join(), () => {
    const B = BLD[b], K = VOL[b], RH = K.RH, E = K.F || 0, fl = (K.f || 1) - 1, up = K.reloj ? 34 : 16, yg = up + E, W = B.w * 16 + 32, x0 = K.cob ? 34 : 17, x1 = 15 + B.w * 16, ww = x1 - x0, wy = up + RH, H = wy + fl * 28 + 48, base = H - 8, gy = wy + fl * 28, dx = 16 + B.door[0] * 16, t = K.t || HW.l, rc = sea === 3 ? mix(K.roof, '#ffffff', .14) : C(K.roof), s = b.length * 3 + B.w, tk = K.k === 'tim';
    let p = new Pix(W, H); const lay = f => { const q = new Pix(W, H); f(q); q.outline(INK); p.blit(q, 0, 0); }, wall = (q, X0, Y0, w, h, c, k) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) q.set(X0 + x, Y0 + y, sh(muroV(x, y, c, k === 'tim' ? '' : k, s), x < 2 ? .16 : 0)); }, tex = K.tj === 'paja' ? pajaV : shingle;
    // paredes, zócalo y vigas
    lay(q => {
      if (K.k === 'silla') { ashlar(q, x0, gy - 4, ww, base - gy + 4, K.c, s); return; } wall(q, x0, gy - 4, ww, base - gy + 4, K.g || K.c, K.gk || K.k); if (tk && !K.g) { for (const x of [x0, x1 - 4]) { q.rect(x, gy, 4, 40, t); q.rect(x, gy, 1, 40, sh(t, .3)); } q.rect(x0, gy + 7, ww, 2, t); }
      if (fl) { const X = x0 - 3, w = ww + 6; wall(q, X, wy - 4, w, 31, K.c, K.k); for (let i = 0; i <= B.w; i++) q.rect(X + Math.round(i * (w - 3) / B.w), wy, 3, 27, t); q.rect(X - 1, gy - 3, w + 2, 4, t); q.rect(X - 1, gy - 3, w + 2, 1, sh(t, .35)); }
      q.rect(x0 - 2, base - 7, ww + 3, 7, '#a498a4'); q.rect(x0 - 2, base - 7, ww + 3, 2, '#d8ccd0'); for (let x = x0 + 4; x < x1; x += 10) q.rect(x, base - 5, 1, 5, '#7a6c80');
    });
    if (fl) somb(p, x0 - 2, gy + 2, ww + 4, 6);
    if (K.cob) { // leñera: tejadillo de tablas que sale de debajo del alero y baja hacia la izquierda, con los troncos debajo
      part(p, 0, 0, 38, H, q => { q.poly([[17, base - 34], [36, base - 34], [36, base], [17, base]], '#3a2430'); for (const [x, y] of [[20, 4], [26, 4], [32, 4], [23, 9], [29, 9], [34, 9], [26, 14], [32, 14], [30, 19], [34, 22]]) { q.ell(x, base - y, 3, 2.6, HW.d, 1); q.ell(x, base - y, 2, 1.7, HW.l, 1); q.set(x, base - y, HW.b); } q.rect(16, base - 14, 3, 14, HW.c); q.rect(16, base - 14, 1, 14, HW.a);
        for (let x = 13; x < 37; x++) { const k = x - 13, a = Math.round(base - 37 - k * .6), b = Math.round(base - 10 - k * .82); for (let y = a; y < b; y++) { const n = y + k * .9, m = ((n % 9) + 9) % 9; q.set(x, y, y > b - 3 ? sh(HW.b, -.3) : m < 1 ? HW.c : sh(HW.b, (m < 2 ? .22 : 0) + (x > 30 ? -.16 : 0) + (hash(n / 9 | 0, 2, 75) - .5) * .12)); } } nieveV({ w: 37, h: H, get: (x, y) => q.get(x, y), set: (x, y, c) => q.set(x, y, c) }, sea, 6); }); somb(p, x0 - 7, wy + 8, 10, 4); }
    // tejado
    if (K.rf === 'pico') lay(q => { pinon(q, (x0 + x1) / 2, ww / 2 + 8, yg, wy + 4, rc, K.c, t, s, 0, .8); atras(q, E, rc, shingle, s); nieveV(q, sea, Math.round(E * .5)); });
    else if (K.rf === 'gran') lay(q => { const cx = (x0 + x1) / 2, hw = ww / 2 + 6, f = v => v < .42 ? v / .42 * .66 : .66 + (v - .42) / .58 * .34; for (let y = yg; y < wy + 5; y++) { const v = (y - yg) / (RH - E + 4), h = hw * f(v) + 1; for (let x = Math.round(cx - h); x <= cx + h; x++) { const e = Math.min(h - Math.abs(x - cx), (y - yg) * 1.3); q.set(x, y, e < 5 ? e < 1.5 ? sh(rc, .4) : shingle(x, y, rc, s) : e < 6 ? INK : e < 9 ? t : muroV(x - x0, y, sh(K.c, -.06), 'plank', s)); } } atras(q, E, rc, shingle, s); nieveV(q, sea, Math.round(E * .5)); });
    else lay(q => { faldon(q, x0 - 7, x1 + 6, up, wy + 4, rc, tex, s, { paja: K.tj ? 1 : 0 }); q.rect(x0 - 7, wy + 3, ww + 14, 4, sh(rc, -.42)); q.rect(x0 - 7, wy + 3, ww + 14, 1, sh(rc, .2)); if (K.tj) for (let x = x0 - 6; x < x1 + 6; x += 3) q.rect(x, wy + 7, 2, 1 + (hash(x, 1) * 2 | 0), sh(rc, -.3)); nieveV(q, sea, RH * .32 | 0); });
    somb(p, x0, wy + (K.tj ? 9 : 8), ww, 4);
    // chimenea sobre el tejado
    if (K.hx) { const y = up + (K.rf ? 4 : -2), h = K.rf ? 36 : 28; chimV(p, K.hx, y, h, K.hc, K.hk || 'ash'); if (sea === 3) p.rect(K.hx, y - 4, 15, 2, '#f8fcff'); HUMO[b] = [K.hx + 7, y - 4]; }
    if (K.viga) vigaV(p, Math.round((x0 + x1) / 2), up + 1, yg, HW.b);
    // buhardillas y hastiales, con tejado propio que se mete en el faldón
    for (const cx of K.dor || []) { const y = wy - 34; lay(q => { q.rect(cx - 9, y + 6, 19, 18, K.k === 'ash' ? '#e8dccc' : K.c); pinon(q, cx, 13, y - 5, y + 9, rc, K.c, t, s); atras(q, Math.min(18, y - up - 8), rc, tex, s, 1); nieveV(q, sea, 6); }); ventV(p, cx - 4, y + 10, 9, 10, t, lit); }
    for (const [cx, hw, h] of K.gab || []) { const y = wy + 5 - h; lay(q => { pinon(q, cx, hw, y, wy + 5, sh(rc, .06), K.c, t, s + 2); atras(q, Math.min(Math.round(h * .72), y - up - 3), sh(rc, .06), tex, s, 1); nieveV(q, sea, 8); }); somb(p, Math.max(x0, cx - hw + 4), wy + 7, Math.min(hw * 2 - 6, x1 - cx + hw - 4), 4); if (!B.sign || fl) { p.ell(cx, wy - 9, 6, 6, INK, 1); p.ell(cx, wy - 9, 5, 5, t, 1); p.ell(cx, wy - 9, 3.4, 3.4, lit ? '#ffdc82' : '#5f7ca4', 1); p.rect(cx, wy - 13, 1, 9, t); p.rect(cx - 4, wy - 9, 9, 1, t); } }
    if (K.rf === 'pico') { const cx = Math.round((x0 + x1) / 2), y = yg + Math.round((RH - E) * .56); if (b !== 'smith') { p.ell(cx, y, 7, 7, INK, 1); p.ell(cx, y, 6, 6, t, 1); p.ell(cx, y, 4, 4, lit ? '#ffdc82' : '#5f7ca4', 1); p.rect(cx, y - 4, 1, 9, t); p.rect(cx - 4, y, 9, 1, t); } }
    // ventanas
    for (const x of K.win2 || []) { win2(p, x, gy + 7, lit, 0, 0); flowerBox(p, x - 7, base - 7, 28); }
    const wt = tk || K.k === 'ash' ? '#f4e2c4' : '#fffaf0'; for (const x of K.win || []) ventV(p, x, gy + 13, 10, 13, wt, lit, K.shut && !fl ? K.shut : 0, K.box);
    if (fl) for (let i = 0; i < 4; i++) { const x = Math.round(x0 + ww * (i + .5) / 4) - 5; ventV(p, x, wy + 9, 9, 12, wt, lit && i !== 2, 0, 0); }
    if (K.bal) { const a = dx - 12, w = 52, y = gy - 9; somb(p, a, gy + 5, w + 4, 6); part(p, a - 1, y - 3, w + 12, 22, q => { q.poly([[1, 14], [4, 11], [w, 11], [w + 3, 14]], HW.a); q.rect(1, 14, w + 3, 4, HW.b); q.rect(1, 14, w + 3, 1, HW.hi); for (let i = 1; i < w + 3; i += 4) { q.rect(i, 4, 2, 10, HW.l); q.set(i + 1, 5, HW.c); } q.rect(1, 2, w + 3, 3, HW.a); q.rect(1, 2, w + 3, 1, HW.hi); for (let i = 5; i < w; i += 12) { q.ell(i + 2, 2, 4, 2, '#4a9a5e'); q.rect(i, 0, 2, 2, '#ff8ab0'); q.rect(i + 4, 1, 2, 2, '#ffe07a'); } }); }
    // puerta y lo que sobresale
    if (K.rf === 'gran') { p.rect(dx - 12, base - 35, 41, 35, INK); p.rect(dx - 11, base - 34, 39, 34, t); p.rect(dx - 8, base - 31, 33, 31, INK); for (const z of [0, 16]) { for (let i = 0; i < 15; i++) for (let j = 0; j < 30; j++) p.set(dx - 7 + z + i, base - 30 + j, muroV(i, j, '#b87a4c', 'plank', z)); const a = dx - 7 + z; p.rect(a, base - 30, 15, 2, HW.hi); p.line(a + 1, base - 27, a + 13, base - 3, HW.l, 2); p.line(a + 13, base - 27, a + 1, base - 3, HW.l, 2); } p.rect(dx - 8, base - 31, 33, 3, '#4a3448'); const y = yg + 21; part(p, dx - 3, y - 4, 24, 24, q => { q.rect(1, 1, 20, 20, t); q.rect(4, 4, 14, 14, '#3a2a3c'); q.rect(4, 12, 14, 6, '#e8b84a'); for (let i = 4; i < 18; i += 3) q.rect(i, 11 + (i & 1), 2, 2, '#f8d878'); q.rect(1, 1, 20, 1, '#ffffff'); }); part(p, dx + 4, y - 14, 8, 11, q => { q.rect(2, 1, 4, 3, HW.a); q.rect(3, 4, 1, 6, '#e8cc90'); }); somb(p, dx - 12, base - 38, 42, 3); }
    else {
      if (K.pst) { // pórtico: cuatro columnas por delante de la pared
        const a = dx - 34, w = 84, y = gy - 2; somb(p, a - 2, gy, w + 10, 40, -.2); part(p, a - 4, base - 9, w + 18, 18, q => { q.rect(1, 2, w + 4, 3, '#f4eae2'); q.rect(1, 5, w + 4, 7, '#c8bab8'); q.rect(1, 11, w + 4, 1, '#a09098'); }); door2(p, dx, base - 34, B.door[1], K.arch);
        for (const x of [a + 1, a + 21, a + w - 29, a + w - 9]) part(p, x - 3, y, 16, base - y - 4, q => { const h = base - y - 6; for (let i = 0; i < 8; i++) q.rect(3 + i, 3, 1, h - 5, ['#e8dccc', '#fffaf0', '#fffaf0', '#f4e8d8', '#e4d4c4', '#d0beb4', '#b8a4a4', '#a08c94'][i]); q.rect(1, 1, 12, 3, '#fff8ea'); q.rect(1, h - 3, 12, 3, '#e4d8cc'); q.rect(1, h - 1, 12, 1, '#b0a0a4'); });
        lay(q => { const cx = dx + 8, h = 27, Y = y - h; pinon(q, cx, w / 2 + 5, Y, y, rc, '#e8dccc', '#fff8ea', s); q.rect(cx - w / 2 - 6, y, w + 12, 6, '#f6ecdc'); q.rect(cx - w / 2 - 6, y, w + 12, 1, '#ffffff'); q.rect(cx - w / 2 - 6, y + 4, w + 12, 2, '#c8b8b0'); atras(q, 22, rc, shingle, s, 1); nieveV(q, sea, 7); }); somb(p, a, y + 6, w - 1, 3, -.22); part(p, dx - 6, base, 46, 9, q => { q.rect(1, 1, 26, 2, '#f4eae2'); q.rect(1, 3, 26, 4, '#bcaeb0'); });
      } else { door2(p, dx, base - 29, B.door[1], K.arch); escV(p, dx - 5, H - 15, 26); if (K.por) porV(p, dx - 11, base - 45 + (K.arch ? -3 : 0), 38, sh(rc, .04), s, K.por === 1, H - 1); }
      for (const x of K.esc || []) { escapV(p, x, gy + 12, lit, s); tolV(p, x - 3, gy + 1, 36, K.tol); }
    }
    // reloj del ayuntamiento, sobre la cumbrera
    if (K.reloj) { const cx = dx + 8; lay(q => { q.rect(cx - 11, 17, 22, 25, K.c); q.rect(cx - 11, 17, 2, 25, sh(K.c, .3)); q.rect(cx + 7, 17, 4, 25, sh(K.c, -.26)); q.rect(cx - 11, 17, 22, 3, sh(K.c, -.36)); q.poly([[cx + 11, 40], [cx + 18, 47], [cx + 11, 47]], '#00000055'.slice(0, 7)); q.rect(cx - 13, 40, 26, 3, t); }); lay(q => { for (let y = 1; y < 19; y++) { const h = (y - 1) * .78; for (let x = Math.round(cx - h - 1); x <= cx + h + 1; x++) q.set(x, y, sh(shingle(x, y, rc, s), x > cx + h * .45 ? -.34 : x < cx - h * .45 ? -.12 : .08)); } nieveV(q, sea, 4); }); p.ell(cx, 28, 8, 8, INK, 1); p.ell(cx, 28, 7, 7, '#d8a040', 1); p.ell(cx, 28, 5.4, 5.4, lit ? '#fff0b0' : '#fffaf0', 1); p.line(cx, 28, cx, 24, INK); p.line(cx, 28, cx + 3, 29, INK); }
    if (K.le) part(p, x0 - 8, base - 17, 22, 20, q => { for (const [x, y] of [[5, 15], [11, 15], [17, 15], [8, 10], [14, 10], [11, 5]]) { q.ell(x, y, 3.2, 3, HW.d, 1); q.ell(x, y, 2.4, 2.2, HW.l, 1); q.set(x, y, HW.b); } }); // leña
    if (B.sign) { const pc = K.pst || K.rf === 'pico' || K.gab && !fl, sx = K.pst ? dx - 2 : K.rf === 'pico' ? Math.round((x0 + x1) / 2) - 10 : pc ? K.gab[0][0] - 10 : 37, sy = K.pst ? gy - 18 : pc ? wy - 17 : gy + 4; if (K.pst) p.blit(iconPix(B.sign, 2), sx + 2, sy - 1); else { somb(p, sx + 2, sy + 17, 20, 3); part(p, sx - 1, sy - 2, 24, 22, q => boards(q, 1, 2, 21, 17, '#e8bc80', { s: 6, seed: s })); p.blit(iconPix(B.sign, 2), sx + 2, sy); } }
    return p.cv();
  });
}

/* ---- la torre de Vera: redonda, con capirote ---- */
function torreV(sea, lit) {
  return memo(['vtor', sea, lit].join(), () => {
    const W = 112, H = 142, p = new Pix(W, H), cx = 56, rc = sea === 3 ? mix('#6448ac', '#ffffff', .14) : C('#6448ac'), st = '#b0a4cc';
    part(p, 0, 0, W, H, q => { cil(q, cx, 118, 125, 35, 36, 8, (a, v) => v < 119.5 ? '#ddd4ea' : '#8c80a4'); cil(q, cx, 66, 118, 30, 33, 8, (a, v) => muroV(a * 34 + 200, v, st, 'ash', 4)); });
    for (let x = 24; x < 89; x++) { const u = (x - cx) / 32; if (Math.abs(u) < 1) somb(p, x, Math.round(76 + 8 * Math.sqrt(1 - u * u)), 1, 6, -.35); }
    // torrecilla lateral con su propio cono
    part(p, 0, 0, W, H, q => { for (let i = 0; i < 12; i++) q.rect(83 + i * .3, 96 + i, 16 - i * 1.3, 1, sh(st, -.4)); cil(q, 91, 70, 93, 9, 9, 3, (a, v) => muroV(a * 9 + 60, v, '#bcb0d8', 'ash', 2)); }); part(p, 0, 0, W, H, q => { cil(q, 91, 44, 71, .6, 13, 4, (a, v) => shingle(Math.round(a * 13) + 40, Math.round(v), rc, 5)); q.rect(90, 40, 2, 5, '#ffd45a'); nieveV(q, sea, 5); }); p.rect(88, 80, 6, 9, INK); p.rect(89, 81, 4, 7, lit ? '#ffdc82' : '#51688a');
    part(p, 0, 0, W, H, q => { for (let v = 8; v <= 74; v += .5) { const f = (v - 8) / 66, r = 43 * Math.pow(f, 1.18) + .8, ox = (1 - f) * (1 - f) * 7; for (let x = Math.ceil(cx - r); x <= cx + r; x++) { const u = clamp((x - cx) / r, -1, 1), a = Math.asin(u); q.set(Math.round(x + ox), Math.round(v + 9 * f * Math.sqrt(1 - u * u)), v > 72 ? sh(rc, -.45) : sh(shingle(Math.round(a * 34) + 90, Math.round(v), rc, 7), luzC(a))); } } nieveV(q, sea); });
    p.rect(61, 3, 3, 7, INK); p.rect(62, 2, 1, 7, '#ffd45a'); p.ell(62, 4, 2, 2, '#ffe890', 1); chimV(p, 30, 38, 20, '#a89cc4');
    part(p, 40, 36, 34, 32, q => { q.poly([[2, 14], [15, 1], [28, 14]], sh(rc, .12)); q.poly([[15, 1], [28, 14], [22, 14], [15, 7]], sh(rc, -.24)); q.rect(5, 14, 21, 15, '#c8bce0'); q.rect(5, 14, 21, 2, '#9486b4'); }); p.blit(iconPix('essence', 2), 47, 49);
    for (const x of [30, 72]) { p.ell(x + 4.5, 98, 6.5, 6.5, INK, 1); p.rect(x - 2, 98, 14, 15, INK); p.ell(x + 4.5, 98, 5.5, 5.5, '#e0d4f0', 1); p.rect(x - 1, 98, 12, 13, '#e0d4f0'); p.ell(x + 4.5, 98, 3.6, 3.6, lit ? '#ffecaa' : '#6f8cb0', 1); p.rect(x + 1, 98, 8, 12, lit ? '#ffdc82' : '#51688a'); p.rect(x + 4, 95, 1, 15, '#e0d4f0'); p.rect(x + 1, 102, 8, 1, '#e0d4f0'); p.rect(x - 3, 111, 16, 3, '#f0e8fa'); p.rect(x - 3, 114, 16, 1, INK); }
    door2(p, 48, 105, '#3a2a6a', 1); escV(p, 43, H - 15, 26); HUMO.tower = [37, 35]; return p.cv();
  });
}

/* ---- el Faro ---- */
function faroV(sea, lit) {
  return memo(['vfaro', sea, lit].join(), () => {
    const W = 92, H = 168, p = new Pix(W, H), cx = 45.5, IR = '#6a6484';
    part(p, 0, 0, W, H, q => { cil(q, cx, 148, 155, 34, 35, 8, (a, v) => v < 149.5 ? '#e4d8dc' : muroV(a * 36 + 90, v, '#a89cb0', 'ash')); cil(q, cx, 46, 148, 16, 30, 7, (a, v, r) => { const red = Math.floor((v - 46) / 20.5) % 2 === 0, e = (v - 46) % 20.5, j = v % 7 | 0, n = Math.floor((a * 30 + 100 + (v / 7 | 0) * 5) / 10), c = red ? '#e04c5c' : '#fff6e8'; return e < 1 && v > 48 ? sh(c, -.3) : j === 6 || Math.abs((a * 30 + 100 + (v / 7 | 0) * 5) % 10) < .7 ? sh(c, -.12) : hash(n, v / 7 | 0, 71) > .8 ? sh(c, -.07) : c; }); });
    for (let x = 28; x < 64; x++) { const u = (x - cx) / 17; if (Math.abs(u) < 1) somb(p, x, Math.round(49 + 7 * Math.sqrt(1 - u * u)), 1, 7, -.34); }
    // galería: ménsula, suelo, sala de la luz y barandilla por delante
    part(p, 0, 0, W, H, q => { cil(q, cx, 40, 47, 24, 16, 6, () => '#8a7ea0'); cil(q, cx, 37, 40, 24.5, 24.5, 6, (a, v) => v < 38 ? '#dcd0e4' : '#a498b8'); q.ell(cx, 37, 24, 6, '#c4b8cc', 1); q.ell(cx + 4, 37, 17, 4, '#8a7ea0', 1); });
    part(p, 0, 0, W, H, q => { cil(q, cx, 18, 35, 12, 12, 3, (a, v) => { const k = Math.abs((a * 3.4 + 9.5) % 1 - .5); return v > 32.5 || v < 19 || k > .43 ? IR : lit ? (Math.abs(a) < .55 ? '#fffbe0' : '#ffd868') : a < -.5 ? '#a8c4dc' : '#5c7698'; }, lit ? () => 0 : luzC); if (!lit) q.line(39, 33, 44, 22, '#c8e0ee', 2); });
    part(p, 0, 0, W, H, q => { cil(q, cx, 3, 17, 1, 17, 4, (a, v) => v > 15.8 ? '#8a2438' : Math.abs((a * 3 + 9) % 1) < .09 ? '#a83048' : '#d84458'); q.rect(44, 0, 3, 5, '#ffd45a'); if (sea === 3) nieveV(q, 3, 4); });
    for (let x = 23; x <= 68; x++) { const u = (x - cx) / 24.5, y = Math.round(37 + 6 * Math.sqrt(Math.max(0, 1 - u * u))); p.set(x, y - 9, INK); p.set(x, y - 8, u < .3 ? '#d8d0e8' : '#8a80a4'); p.set(x, y - 7, INK); if ((x - 23) % 6 === 0) p.rect(x, y - 7, 1, 7, u < .3 ? '#b8b0cc' : IR); }
    for (const [y, x] of [[70, 40], [104, 43]]) { p.ell(x + 4, y, 6, 6, INK, 1); p.rect(x - 2, y, 13, 13, INK); p.ell(x + 4, y, 5, 5, '#fff0d4', 1); p.rect(x - 1, y, 11, 11, '#fff0d4'); p.ell(x + 4, y, 3, 3, lit ? '#ffecaa' : '#6f8cb0', 1); p.rect(x + 1, y, 7, 9, lit ? '#ffdc82' : '#51688a'); p.rect(x + 4, y - 3, 1, 12, '#fff0d4'); p.rect(x - 3, y + 11, 15, 3, '#d8c8c4'); p.rect(x - 3, y + 14, 15, 1, INK); }
    somb(p, 34, 124, 28, 4); door2(p, 38, 132, '#4a5a9a', 1); part(p, 26, 116, 44, 16, q => { q.poly([[2, 12], [20, 2], [38, 12]], '#e04c5c'); q.poly([[20, 2], [38, 12], [30, 12], [20, 6]], '#b83a4c'); q.rect(2, 12, 37, 2, '#fff0d4'); }); escV(p, 33, H - 16, 26); return p.cv();
  });
}

/* ---- el molino ---- */
OS.windmill = () => {
  const p = new Pix(72, 100), cx = 36;
  part(p, 0, 0, 72, 100, q => { cil(q, cx, 84, 89, 24, 25, 7, (a, v) => v < 85.5 ? '#e4d8dc' : '#9c90a4'); cil(q, cx, 36, 84, 15, 23, 6, (a, v) => { const n = hash(Math.floor((a * 22 + 80) / 9), v / 6 | 0, 72); return n > .8 ? muroV(a * 22 + 80, v, '#c8b4a8', 'ash') : v > 60 && v < 62.5 ? '#8a5a44' : '#fbf0de'; }); });
  part(p, 0, 0, 72, 100, q => { cil(q, cx, 14, 37, 3, 19, 6, (a, v) => v > 35.5 ? '#6a3a34' : shingle(Math.round(a * 19) + 50, Math.round(v), '#a85a48', 3)); }); p.rect(35, 7, 2, 8, INK); p.poly([[37, 7], [46, 10], [37, 12]], '#e8605a');
  for (let x = 20; x < 53; x++) { const u = (x - cx) / 16; if (Math.abs(u) < 1) somb(p, x, Math.round(38 + 6 * Math.sqrt(1 - u * u)), 1, 5, -.3); }
  part(p, 28, 42, 18, 20, q => { q.ell(8, 7, 6, 6, HW.l, 1); q.rect(2, 7, 13, 9, HW.l); q.ell(8, 7, 4, 4, '#51688a', 1); q.rect(4, 7, 9, 7, '#51688a'); q.rect(8, 3, 1, 11, HW.l); q.rect(1, 15, 15, 2, HW.hi); });
  part(p, 25, 68, 23, 24, q => { q.ell(11, 7, 8, 6, '#94604a', 1); q.rect(3, 7, 17, 16, '#94604a'); q.ell(11, 8, 6, 5, '#c07a42', 1); q.rect(5, 8, 13, 15, '#c07a42'); for (const x of [8, 11, 14]) q.rect(x, 5, 1, 18, '#8a5034'); q.rect(5, 8, 1, 15, '#e2ac6c'); q.rect(15, 14, 2, 2, '#ffd45a'); }); part(p, 22, 88, 34, 12, q => { q.rect(2, 1, 27, 3, '#f0e6e0'); q.rect(2, 4, 27, 3, '#b8aab0'); q.rect(1, 7, 29, 3, '#d8ccca'); }); return p;
};
const aspa = memo('aspasV', () => { const q = new Pix(16, 44); q.rect(3, 2, 3, 40, HW.b); q.rect(3, 2, 1, 40, HW.hi); q.rect(5, 2, 1, 40, HW.d); for (let j = 10; j < 40; j++) for (let i = 6; i < 13; i++) q.set(i, j, i === 12 ? HW.a : (j - 10) % 6 === 0 ? HW.a : i > 9 ? '#e4d0b0' : (j - 10) % 6 === 1 ? '#fffaf0' : '#fbeccc'); return q.outline(INK).cv(); });
blades = function (x, y, t) { // el eje sale hacia delante; las aspas dejan sombra en la torre
  const a = Math.floor(t * 8) / 8 * .8, one = (X0, Y0, f) => { X.save(); X.translate(X0, Y0); X.rotate(a); for (let i = 0; i < 4; i++) { X.rotate(Math.PI / 2); f(); } X.restore(); }; x += 13; y += 5;
  X.save(); X.beginPath(); X.moveTo(x - 14, y + 8); X.lineTo(x + 14, y + 8); X.lineTo(x + 22, y + 60); X.lineTo(x - 22, y + 60); X.clip(); X.globalAlpha = .22; X.fillStyle = '#3a2848'; one(x + 5, y + 7, () => X.fillRect(-1, 4, 10, 36)); X.restore();
  one(x, y, () => X.drawImage(aspa, -5, 0)); X.fillStyle = INK; X.fillRect(x - 5, y - 5, 10, 10); X.fillStyle = HW.l; X.fillRect(x - 4, y - 4, 8, 8); X.fillStyle = HW.b; X.fillRect(x - 2, y - 2, 6, 6); X.fillStyle = '#ffd45a'; X.fillRect(x - 1, y - 1, 3, 3);
};
TALL.add('windmill');
// rueda del molino de agua, en escorzo
OS.waterwheel = () => { const p = new Pix(36, 52), aro = (q, cx, c) => { for (let a = 0; a < TAU; a += .02) for (let r = 0; r < 4; r++) q.set(Math.round(cx + Math.cos(a) * (11 - r * .55)), Math.round(26 + Math.sin(a) * (23 - r)), r === 0 ? sh(c, .3) : r === 3 ? sh(c, -.3) : c); }; part(p, 0, 0, 36, 52, q => aro(q, 22, HW.d)); part(p, 0, 0, 36, 52, q => { for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, x = 13 + Math.cos(a) * 10, y = 26 + Math.sin(a) * 21.5; q.line(x, y, x + 9, y - 1, i % 2 ? HW.b : HW.a, 3); } }); part(p, 0, 0, 36, 52, q => { aro(q, 13, HW.a); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .26; q.line(13, 26, 13 + Math.cos(a) * 9, 26 + Math.sin(a) * 20, HW.b, 2); } q.ell(13, 26, 4, 5, HW.c); q.ell(13, 26, 2, 2.4, '#ffd45a', 1); }); return p; };

/* ---- enganche con el juego ---- */
const bldVol = bldSprite; bldSprite = function (b, sea, lit) { return b === 'faro' ? faroV(sea, lit) : b === 'tower' ? torreV(sea, lit) : VOL[b] ? casaV(b, sea, lit) : bldVol(b, sea, lit); };
BLD.tower.chim = 0; const overV = OVER.bld; OVER.bld = function (o, sx, sy, t, c) { if (overV) overV(o, sx, sy, t, c); const h = HUMO[o.b]; if (h && (G.sea === 3 || G.night > .1 || o.b === 'smith')) smoke(sx + h[0], sy + h[1], t); };
// sombra: una franja a la derecha de la fachada y otra al pie
sombraB = function (q, c) { const x0 = q.o.x * 16 - c.x, w = q.w * 16, y = (q.o.y + q.h) * 16 - c.y, red = q.o.b === 'faro' || q.o.b === 'tower', b = VOL[q.o.b] ? 2 : 4; X.fillStyle = '#173848'; X.beginPath(); if (red) X.ellipse(x0 + w / 2 + 5, y - 4, w / 2 + 7, 11, 0, 0, TAU); else { X.moveTo(x0 + 1, y - 8); X.lineTo(x0 + 1, y + b); X.lineTo(x0 + w + 9, y + b); X.lineTo(x0 + w + 13, y + b - 5); X.lineTo(x0 + w + 13, y - 74); X.lineTo(x0 + w - 2, y - 74); X.lineTo(x0 + w - 2, y - 8); } X.fill(); };

/* ---- cartel de misión: nunca encima de tu personaje, y se pliega con un clic ---- */
const hudVol = hud; hud = function () { G.qr = null; return hudVol.apply(this, arguments); };
const hudHitV = hudHit; hudHit = function () { const r = G.qr; if (r && !G.ui && !G.dlg && inR(...r)) { if (mouse.click) { const p = P(); p.qm = p.qm ? 0 : 1; sfx('click'); } return true; } return hudHitV.apply(this, arguments); };
// lado del cartel: a la derecha, salvo que tu personaje esté debajo
ladoMision = function (w, h, y) { const p = P(), px = p.x - G.cam.x, py = p.y - G.cam.y, bajo = m => px > VW - w - 14 - m && py > y - 6 - m && py - 34 < y + h + 8 + m; G.ql = bajo(G.ql ? 26 : 0) ? 1 : 0; return G.ql ? [6, Math.max(y, 84)] : [VW - w - 3, y]; };
