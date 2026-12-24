'use strict';
/* ===== Edificios con volumen: fachada, costado en sombra, porches, torres redondas, faro y molino ===== */

/* ---- herramientas ---- */
// rellena los píxeles sueltos que deja una cara en escorzo
const tapa = q => { const s = q.d.slice(), w = q.w, n = s.length; for (let i = w; i < n - w; i++) if (!s[i]) { if (s[i - 1] && s[i + 1]) q.d[i] = s[i - 1]; else if (s[i - w] && s[i + w]) q.d[i] = s[i - w]; } return q; };
// saca el costado derecho (y el canto de arriba) de una fachada ya dibujada; y0: desde qué fila
function extr(p, D, o = {}) {
  const { y0 = 0, m = 9, pad = 0, up = 0, k = -.34, src = p, techo } = o, r = new Pix(p.w + pad * 2, p.h + up), ink = C(INK), out = C(OUT), F = [], neg = c => !c || c === ink || c === out;
  for (let y = y0; y < p.h; y++) { let x = p.w - 1; while (x >= 0 && !src.get(x, y)) x--; if (x > 0) F.push([x, y]); }
  const top = F.length ? F[0][1] : 0;
  for (const [xe, y] of F.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1])) for (let i = 1; i <= D; i++) {
    if (techo && y < techo[1]) { r.set(xe + i + pad, y - (i >> 1) + up, sh(techo[2], -.3 - (y % 5 === 4 ? .13 : y % 5 === 0 ? -.05 : 0) - (i > D - 2 ? .1 : 0))); continue; }
    let c = src.get(xe - 2 - (i % m), y); if (neg(c)) c = src.get(xe - 3 - (i % m), y); if (neg(c)) c = ink; r.set(xe + i + pad, y - (i >> 1) + up, c === ink ? c : sh(c, k - (i > D - 3 ? .08 : 0)));
  }
  for (let x = 0; x < p.w; x++) if (src.get(x, top)) { let c = techo ? G.sea === 3 ? '#eef4fd' : techo[2] : src.get(x, top + 2); if (neg(c)) c = src.get(x, top + 3) || ink; for (let i = 1; i <= D; i++) r.set(x + i + pad, top - (i >> 1) + up, sh(c, .16)); }
  tapa(r).outline(INK); r.blit(p, pad, up); return r;
}
// ventana del costado, en escorzo
function ventL(p, x, y, h, t, lit) { for (let i = 0; i < 9; i++) { const Y = y - (i >> 1), e = i === 0 || i === 8; p.rect(x + i, Y - 1, 1, h + 2, INK); if (e) continue; const m = i === 1 || i === 7 || i === 4; p.rect(x + i, Y, 1, h, m ? sh(t, -.3) : lit ? '#e8bc68' : i < 4 ? '#566e92' : '#445878'); p.set(x + i, Y, sh(t, -.2)); p.set(x + i, Y + (h * .45 | 0), sh(t, -.3)); p.set(x + i, Y + h - 1, sh(t, -.2)); } }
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
function escV(p, x, y, w) { part(p, x - 4, y - 1, w + 16, 17, q => { for (let i = 0; i < 3; i++) { const a = 5 - i * 2, W = w - 2 + i * 4, Y = 2 + i * 4; for (let d = 0; d < 6; d++) q.rect(a + W + d - 1, Y - (d >> 1), 1, 5, '#8a7c88'); q.rect(a, Y, W, 2, '#f4eae2'); q.rect(a, Y + 2, W, 3, i & 1 ? '#c4b4b0' : '#ccbeb8'); q.rect(a, Y + 4, W, 1, '#a09094'); } }); }
// chimenea de obra: frente, costado, corona y boca
function chimV(p, x, y, h, c = '#b8aca4', k = 'ash') { part(p, x - 3, y - 6, 24, h + 8, q => { for (let j = 0; j < h; j++) { for (let i = 0; i < 11; i++) q.set(3 + i, 7 + j, muroV(i + x, j, c, k)); for (let i = 0; i < 5; i++) q.set(14 + i, 7 + j - (i >> 1), sh(muroV(i, j, c, k), -.36)); } q.poly([[1, 6], [6, 3], [21, 3], [16, 6]], sh(c, .4)); q.rect(1, 6, 15, 4, sh(c, .12)); for (let i = 0; i < 5; i++) q.rect(16 + i, 6 - (i >> 1), 1, 4, sh(c, -.4)); q.rect(6, 4, 8, 2, '#3a2c3c'); }); }
// tejadillo que sobresale: sombra en la pared, faldón y postes
function porV(p, x, y, w, c, s, posts, yb) {
  somb(p, x + 2, y + 10, w + 4, 6); if (posts) for (const a of [x + 1, x + w - 4]) part(p, a - 1, y + 8, 6, yb - y - 7, q => { q.rect(1, 0, 4, yb - y - 9, HW.a); q.rect(1, 0, 1, yb - y - 9, HW.hi); q.rect(4, 0, 1, yb - y - 9, HW.d); q.rect(0, yb - y - 10, 6, 2, '#a89ca4'); });
  part(p, x - 2, y - 3, w + 14, 18, q => { for (let j = 0; j < 11; j++) { const o = Math.round((1 - j / 10) * 5); for (let i = o; i < w + 2 + o * .4; i++) q.set(1 + i, 2 + j, j < 1 ? sh(c, .45) : shingle(i + x, j + y, c, s)); for (let d = 1; d < 6; d++) q.set(w + 2 + o * .4 + d | 0, 2 + j - (d >> 1), sh(c, -.42)); } q.rect(1, 12, w + 1, 3, sh(c, -.4)); q.rect(1, 12, w + 1, 1, sh(c, .25)); });
}
// toldo a rayas con faldón curvo y su sombra
function tolV(p, x, y, w, c) { somb(p, x, y + 14, w, 6); part(p, x - 3, y - 2, w + 14, 22, q => { for (let i = 0; i < w + 4; i++) { const z = (i >> 3) & 1 ? c : '#fff4e2', e = i & 7; for (let j = 0; j < 13; j++) { const o = Math.round((12 - j) * .35); if (i >= o && i < w + 4 - o * .3) q.set(1 + i, 2 + j, sh(z, j < 2 ? .25 : j > 9 ? -.08 : 0)); } for (let j = 13; j < 16 + (e > 0 && e < 7 ? 2 : 0); j++) q.set(1 + i, 2 + j, sh(z, -.22)); } for (let d = 1; d < 5; d++) q.rect(w + 4 + d, 4 - (d >> 1), 1, 13, sh(c, -.45)); }); }
// escaparate con género y alféizar
function escapV(p, x, y, lit, s) { part(p, x - 2, y - 2, 34, 28, q => { q.rect(1, 1, 28, 22, HW.l); q.rect(1, 1, 28, 1, HW.hi); q.rect(3, 3, 24, 14, lit ? '#ffe49a' : '#5f86a8'); q.rect(3, 3, 24, 3, lit ? '#e8b868' : '#48668a'); q.line(6, 15, 15, 5, lit ? '#fff8d8' : '#a8cce0', 2); for (let i = 0; i < 4; i++) { q.ell(6 + i * 6, 15, 2.4, 2.4, ['#e0604a', '#f0c04a', '#6ab07a', '#b08ae0'][(i + s) % 4]); } q.rect(0, 18, 31, 4, HW.a); q.rect(0, 18, 31, 1, HW.hi); q.rect(1, 22, 29, 2, HW.d); }); somb(p, x, y + 24, 28, 2); }
const ventV = (p, x, y, w, h, t, lit, shut, box) => { somb(p, x - 2, y + h + 3, w + 6, 2, -.24); cwin(p, x, y, w, h, t, lit, box ? 2 : 0); if (!lit) { p.rect(x, y, w, 2, '#3c5070'); } if (shut) for (const s of [x - 8, x + w + 2]) { p.rect(s, y - 3, 6, h + 5, INK); p.rect(s + 1, y - 2, 4, h + 3, shut); p.rect(s + 1, y - 2, 1, h + 3, sh(shut, .3)); for (let j = 1; j < h; j += 3) p.rect(s + 2, y + j, 3, 1, sh(shut, -.34)); } };

/* ---- las casas del valle ---- */
// f: plantas, k/c: pared, tj: tejado, gab: [centro, medio ancho, alto], win: x de ventanas, hx: chimenea
const VOL = {
  house: { RH: 56, D: 20, k: 'ash', c: '#c8bab0', tj: 'paja', roof: '#94826a', win: [31, 95], box: 1, dor: [42], hx: 88, por: 1, le: 1 },
  shop: { RH: 48, D: 18, k: 'tim', c: '#c4b2e4', t: '#7a4a3c', roof: '#a83e58', gab: [[56, 34, 46]], win: [26], esc: [84], tol: '#e0607a', shut: '#5fae92', arch: 1, hx: 104 },
  smith: { RH: 58, D: 24, k: 'ash', c: '#aaa4b2', rf: 'pico', roof: '#5a6488', t: '#6a4a3e', win: [30, 93], por: 1, hx: 90, hk: 'brick', hc: '#b0645a' },
  museum: { RH: 46, D: 20, k: 'ash', c: '#e2d8ca', roof: '#3f8a94', t: '#fff6e8', win: [28, 126], pst: 1, arch: 1 },
  inn: { RH: 44, D: 18, f: 2, k: 'tim', c: '#f8e4ba', g: '#b8aca8', gk: 'ash', t: '#7a4a34', roof: '#c8623e', gab: [[42, 26, 40]], win: [25, 100], box: 1, bal: 1, arch: 1, hx: 104 },
  hut: { RH: 46, D: 16, k: 'log', c: '#b0744a', tj: 'paja', roof: '#7a9455', win: [26, 72], por: 2, hx: 66 },
  hut2: { RH: 50, D: 22, k: 'plank', c: '#efe2cc', rf: 'pico', roof: '#4a86bc', t: '#fffaf0', win: [25], por: 1 },
  mayt: { RH: 48, D: 20, k: 'ash', c: '#f2e2c6', roof: '#3f7f6c', t: '#fff6e8', win: [28, 126], pst: 1, arch: 1, reloj: 1 },
  mdeco: { RH: 46, D: 18, k: 'tim', c: '#fdeed4', t: '#8a5644', roof: '#d8688c', gab: [[40, 27, 42]], esc: [64], tol: '#4fa89a', arch: 1, hx: 84 },
  mcas: { RH: 46, D: 16, k: 'tim', c: '#fae6c6', t: '#7a5240', roof: '#5878ac', win: [26, 72], box: 1, dor: [38], por: 2, hx: 64 },
  mcas2: { RH: 52, D: 20, k: 'plank', c: '#f6e8d4', rf: 'pico', t: '#8a5a44', roof: '#c8704a', win: [25], box: 1, por: 1, hx: 60 },
  barn: { RH: 60, D: 26, k: 'plank', c: '#e0587e', rf: 'gran', roof: '#7c6474', t: '#fff0e4' },
};
const HUMO = {}; for (const b in VOL) BLD[b].chim = 0;
function casaV(b, sea, lit) {
  return memo(['vol', b, sea, lit].join(), () => {
    const B = BLD[b], K = VOL[b], RH = K.RH, D = K.D, fl = (K.f || 1) - 1, up = K.reloj ? 34 : 16, W = B.w * 16 + 32, x0 = 18, x1 = 16 + B.w * 16 - D + 6, ww = x1 - x0, wy = up + RH, H = wy + fl * 28 + 48, base = H - 8, gy = wy + fl * 28, dx = 16 + B.door[0] * 16, t = K.t || HW.l, rc = sea === 3 ? mix(K.roof, '#ffffff', .14) : C(K.roof), s = b.length * 3 + B.w, tk = K.k === 'tim';
    let p = new Pix(W, H); const lay = f => { const q = new Pix(W, H); f(q); q.outline(INK); p.blit(q, 0, 0); }, wall = (q, X0, Y0, w, h, c, k) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) q.set(X0 + x, Y0 + y, sh(muroV(x, y, c, k === 'tim' ? '' : k, s), x < 2 ? .16 : 0)); }, tex = K.tj === 'paja' ? pajaV : shingle;
    // paredes, zócalo y vigas
    lay(q => {
      wall(q, x0, gy - 4, ww, base - gy + 4, K.g || K.c, K.gk || K.k); if (tk && !K.g) { for (const x of [x0, x1 - 4]) { q.rect(x, gy, 4, 40, t); q.rect(x, gy, 1, 40, sh(t, .3)); } q.rect(x0, gy + 7, ww, 2, t); }
      if (fl) { const X = x0 - 3, w = ww + 6; wall(q, X, wy - 4, w, 31, K.c, K.k); for (let i = 0; i <= B.w; i++) q.rect(X + Math.round(i * (w - 3) / B.w), wy, 3, 27, t); q.rect(X - 1, gy - 3, w + 2, 4, t); q.rect(X - 1, gy - 3, w + 2, 1, sh(t, .35)); }
      q.rect(x0 - 2, base - 7, ww + 3, 7, '#a498a4'); q.rect(x0 - 2, base - 7, ww + 3, 2, '#d8ccd0'); for (let x = x0 + 4; x < x1; x += 10) q.rect(x, base - 5, 1, 5, '#7a6c80');
    });
    if (fl) somb(p, x0 - 2, gy + 2, ww + 4, 6);
    // tejado
    if (K.rf === 'pico') lay(q => { pinon(q, (x0 + x1) / 2, ww / 2 + 8, up, wy + 4, rc, K.c, t, s); nieveV(q, sea); });
    else if (K.rf === 'gran') lay(q => { const cx = (x0 + x1) / 2, hw = ww / 2 + 6, f = v => v < .42 ? v / .42 * .66 : .66 + (v - .42) / .58 * .34; for (let y = up; y < wy + 5; y++) { const v = (y - up) / (RH + 4), h = hw * f(v) + 1; for (let x = Math.round(cx - h); x <= cx + h; x++) { const e = Math.min(h - Math.abs(x - cx), (y - up) * 1.3); q.set(x, y, e < 5 ? e < 1.5 ? sh(rc, .4) : shingle(x, y, rc, s) : e < 6 ? INK : e < 9 ? t : muroV(x - x0, y, sh(K.c, -.06), 'plank', s)); } } nieveV(q, sea); });
    else lay(q => { for (let y = up; y < wy + 5; y++) { const v = (y - up) / (RH + 4), o = (1 - v) * 10 + (K.tj ? Math.pow(1 - v, 6) * 9 : 0), sag = K.tj ? 0 : Math.round((1 - v) * 1.6 * Math.sin((y & 0) + 1)); for (let x = Math.round(x0 - 7 + o); x <= x1 + 6 - o; x++) q.set(x, y + sag, v < .05 ? sh(rc, .42) : tex(x, y, sh(rc, .1 - v * .16), s)); } q.rect(x0 - 7, wy + 3, ww + 14, 4, sh(rc, -.42)); q.rect(x0 - 7, wy + 3, ww + 14, 1, sh(rc, .2)); if (K.tj) for (let x = x0 - 6; x < x1 + 6; x += 3) q.rect(x, wy + 7, 2, 1 + (hash(x, 1) * 2 | 0), sh(rc, -.3)); nieveV(q, sea); });
    somb(p, x0, wy + (K.tj ? 9 : 8), ww, 4);
    p = extr(p, D, { y0: up, techo: [up, wy + (K.tj ? 3 : 2), sea === 3 ? mix(rc, '#ffffff', .5) : rc] }); if (K.rf === 'gran') { ventL(p, x1 + 9, wy + 16, 13, '#f4e2d4', lit); somb(p, x1 + 1, wy + 1, D, 4, -.25); } else { const wl = K.t && K.t !== HW.l ? '#f4e2c4' : '#f0e2cc'; ventL(p, x1 + (D >> 1) - 4, gy + 11 - (D >> 2), 15, wl, lit); if (fl) ventL(p, x1 + 6, wy + 4, 13, wl, lit); }
    // chimenea sobre el tejado
    if (K.hx) { const y = up - 8 + (K.rf ? 6 : 0), h = K.rf ? 34 : 26; chimV(p, K.hx, y, h, K.hc, K.hk || 'ash'); if (sea === 3) p.rect(K.hx, y - 1, 12, 2, '#f8fcff'); HUMO[b] = [K.hx + 7, y - 3]; }
    // buhardillas y hastiales, con tejado propio que se mete en el faldón
    for (const cx of K.dor || []) { const y = wy - 27; lay(q => { for (let i = 0; i < 7; i++) q.rect(cx + 9 + i, y + 8 - (i >> 1), 1, 15 - i * 2, sh(K.c, -.42)); q.rect(cx - 9, y + 6, 19, 18, K.k === 'ash' ? '#e8dccc' : K.c); for (let i = 9; i > 0; i--) for (let j = 0; j < 13; j++) { const h = j; q.set(cx + h + i, y - 7 + j * 1.2 - (i >> 1), sh(tex(i, j, rc, s), -.3)); } tapa(q); pinon(q, cx, 13, y - 7, y + 9, rc, K.c, t, s); }); ventV(p, cx - 4, y + 10, 9, 10, t, lit); }
    for (const [cx, hw, h] of K.gab || []) { const y = wy + 5 - h, E = 11; lay(q => { for (let i = E; i > 0; i--) for (let j = 0; j <= h; j += .5) { const v = j / h, X = cx + hw * Math.pow(v, 1.13) + i, Y = y + j - (i >> 1); if (i < E * (1.25 - v)) q.set(X, Y, sh(tex(i + 3, j | 0, rc, s), -.34)); } tapa(q); pinon(q, cx, hw, y, wy + 5, sh(rc, .06), K.c, t, s + 2); nieveV(q, sea, 6); }); somb(p, Math.max(x0, cx - hw + 4), wy + 7, Math.min(hw * 2 - 6, x1 - cx + hw - 4), 4); if (!B.sign || fl) { p.ell(cx, wy - 9, 6, 6, INK, 1); p.ell(cx, wy - 9, 5, 5, t, 1); p.ell(cx, wy - 9, 3.4, 3.4, lit ? '#ffdc82' : '#5f7ca4', 1); p.rect(cx, wy - 13, 1, 9, t); p.rect(cx - 4, wy - 9, 9, 1, t); } }
    if (K.rf === 'pico') { const cx = Math.round((x0 + x1) / 2), y = up + Math.round(RH * .6); if (b !== 'smith') { p.ell(cx, y, 7, 7, INK, 1); p.ell(cx, y, 6, 6, t, 1); p.ell(cx, y, 4, 4, lit ? '#ffdc82' : '#5f7ca4', 1); p.rect(cx, y - 4, 1, 9, t); p.rect(cx - 4, y, 9, 1, t); } }
    // ventanas
    const wt = tk || K.k === 'ash' ? '#f4e2c4' : '#fffaf0'; for (const x of K.win || []) ventV(p, x, gy + 13, 10, 13, wt, lit, K.shut && !fl ? K.shut : 0, K.box);
    if (fl) for (let i = 0; i < 4; i++) { const x = Math.round(x0 + ww * (i + .5) / 4) - 5; ventV(p, x, wy + 9, 9, 12, wt, lit && i !== 2, 0, 0); }
    if (K.bal) { const a = dx - 12, w = 52, y = gy - 9; somb(p, a, gy + 5, w + 4, 6); part(p, a - 1, y - 3, w + 12, 22, q => { q.poly([[1, 14], [7, 11], [w + 9, 11], [w + 3, 14]], HW.a); q.rect(1, 14, w + 3, 4, HW.b); q.rect(1, 14, w + 3, 1, HW.hi); for (let i = 1; i < w + 3; i += 4) { q.rect(i, 4, 2, 10, HW.l); q.set(i + 1, 5, HW.c); } q.rect(1, 2, w + 3, 3, HW.a); q.rect(1, 2, w + 3, 1, HW.hi); for (let i = 5; i < w; i += 12) { q.ell(i + 2, 2, 4, 2, '#4a9a5e'); q.rect(i, 0, 2, 2, '#ff8ab0'); q.rect(i + 4, 1, 2, 2, '#ffe07a'); } }); }
    // puerta y lo que sobresale
    if (K.rf === 'gran') { p.rect(dx - 12, base - 35, 41, 35, INK); p.rect(dx - 11, base - 34, 39, 34, t); p.rect(dx - 8, base - 31, 33, 31, INK); for (const z of [0, 16]) { for (let i = 0; i < 15; i++) for (let j = 0; j < 30; j++) p.set(dx - 7 + z + i, base - 30 + j, muroV(i, j, '#b87a4c', 'plank', z)); const a = dx - 7 + z; p.rect(a, base - 30, 15, 2, HW.hi); p.line(a + 1, base - 27, a + 13, base - 3, HW.l, 2); p.line(a + 13, base - 27, a + 1, base - 3, HW.l, 2); } p.rect(dx - 8, base - 31, 33, 3, '#4a3448'); const y = up + 21; part(p, dx - 3, y - 4, 24, 24, q => { q.rect(1, 1, 20, 20, t); q.rect(4, 4, 14, 14, '#3a2a3c'); q.rect(4, 12, 14, 6, '#e8b84a'); for (let i = 4; i < 18; i += 3) q.rect(i, 11 + (i & 1), 2, 2, '#f8d878'); q.rect(1, 1, 20, 1, '#ffffff'); }); part(p, dx + 4, y - 14, 8, 11, q => { q.rect(2, 1, 4, 3, HW.a); q.rect(3, 4, 1, 6, '#e8cc90'); }); somb(p, dx - 12, base - 38, 42, 3); }
    else {
      if (K.pst) { // pórtico: cuatro columnas por delante de la pared
        const a = dx - 34, w = 84, y = gy - 2; somb(p, a - 2, gy, w + 10, 40, -.2); part(p, a - 4, base - 9, w + 18, 18, q => { for (let d = 1; d < 8; d++) q.rect(w + 4 + d, 3 - (d >> 1), 1, 9, '#8a7c8c'); q.rect(1, 2, w + 4, 3, '#f4eae2'); q.rect(1, 5, w + 4, 7, '#c8bab8'); q.rect(1, 11, w + 4, 1, '#a09098'); }); door2(p, dx, base - 34, B.door[1], K.arch);
        for (const x of [a + 1, a + 21, a + w - 29, a + w - 9]) part(p, x - 3, y, 16, base - y - 4, q => { const h = base - y - 6; for (let i = 0; i < 8; i++) q.rect(3 + i, 3, 1, h - 5, ['#e8dccc', '#fffaf0', '#fffaf0', '#f4e8d8', '#e4d4c4', '#d0beb4', '#b8a4a4', '#a08c94'][i]); q.rect(1, 1, 12, 3, '#fff8ea'); q.rect(1, h - 3, 12, 3, '#e4d8cc'); q.rect(1, h - 1, 12, 1, '#b0a0a4'); });
        lay(q => { const cx = dx + 8, h = 27, Y = y - h, E = 14; for (let i = E; i > 0; i--) { for (let j = 0; j <= h; j += .5) q.set(cx + (w / 2 + 6) * j / h + i, Y + j - (i >> 1), sh(shingle(i, j | 0, rc, s), -.32)); q.rect(cx + w / 2 + 5 + i, y - (i >> 1), 1, 6, '#a0909c'); } tapa(q); pinon(q, cx, w / 2 + 5, Y, y, rc, '#e8dccc', '#fff8ea', s); q.rect(cx - w / 2 - 6, y, w + 12, 6, '#f6ecdc'); q.rect(cx - w / 2 - 6, y, w + 12, 1, '#ffffff'); q.rect(cx - w / 2 - 6, y + 4, w + 12, 2, '#c8b8b0'); nieveV(q, sea, 5); }); somb(p, a, y + 6, w - 1, 3, -.22); part(p, dx - 6, base, 46, 9, q => { q.rect(1, 1, 26, 2, '#f4eae2'); q.rect(1, 3, 26, 4, '#bcaeb0'); });
      } else { door2(p, dx, base - 29, B.door[1], K.arch); escV(p, dx - 5, H - 15, 26); if (K.por) porV(p, dx - 11, base - 45 + (K.arch ? -3 : 0), 38, sh(rc, .04), s, K.por === 1, H - 1); }
      for (const x of K.esc || []) { escapV(p, x, gy + 12, lit, s); tolV(p, x - 3, gy + 1, 36, K.tol); }
    }
    // reloj del ayuntamiento, sobre la cumbrera
    if (K.reloj) { const cx = dx + 12; lay(q => { for (let i = 1; i < 9; i++) q.rect(cx + 10 + i, 17 - (i >> 1), 1, 24, sh(K.c, -.4)); q.rect(cx - 11, 17, 22, 25, K.c); q.rect(cx - 11, 17, 2, 25, sh(K.c, .3)); q.rect(cx - 13, 40, 26, 3, t); }); lay(q => { for (let y = 1; y < 19; y++) { const h = (y - 1) * .78; for (let x = Math.round(cx - h - 1); x <= cx + h + 9 - (18 - y) * .2; x++) { if (x > cx + h + 1 && y < 9) continue; q.set(x, y - (x > cx + h + 1 ? 2 : 0), sh(shingle(x, y, rc, s), x > cx + h * .3 ? -.34 : .06)); } } nieveV(q, sea, 4); }); p.ell(cx, 28, 8, 8, INK, 1); p.ell(cx, 28, 7, 7, '#d8a040', 1); p.ell(cx, 28, 5.4, 5.4, lit ? '#fff0b0' : '#fffaf0', 1); p.line(cx, 28, cx, 24, INK); p.line(cx, 28, cx + 3, 29, INK); }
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
    part(p, 40, 36, 34, 32, q => { q.poly([[2, 14], [15, 1], [28, 14]], sh(rc, .12)); q.poly([[28, 14], [15, 1], [21, 0], [32, 11]], sh(rc, -.35)); q.rect(5, 14, 21, 15, '#c8bce0'); for (let i = 0; i < 5; i++) q.rect(26 + i, 13 - (i >> 1), 1, 13 - i, '#7a6c98'); }); p.blit(iconPix('essence', 2), 47, 49);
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
    somb(p, 34, 124, 28, 4); door2(p, 38, 132, '#4a5a9a', 1); part(p, 26, 116, 44, 16, q => { q.poly([[2, 12], [20, 2], [38, 12]], '#e04c5c'); q.poly([[38, 12], [20, 2], [25, 1], [42, 10]], '#9a2c44'); q.rect(2, 12, 37, 2, '#fff0d4'); }); escV(p, 33, H - 16, 26); return p.cv();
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
// sombra proyectada: sale del costado y cae hacia la derecha
sombraB = function (q, c) { const x = (q.o.x + q.w) * 16 - c.x, y = (q.o.y + q.h) * 16 - c.y, x0 = q.o.x * 16 - c.x, red = q.o.b === 'faro' || q.o.b === 'tower'; X.fillStyle = '#173848'; X.beginPath(); if (red) { X.ellipse(x - q.w * 8 + 12, y - 6, q.w * 8 + 8, 13, 0, 0, TAU); } else { X.moveTo(x0 + 2, y); X.lineTo(x0 + 8, y + 5); X.lineTo(x + 4, y + 5); X.lineTo(x + 26, y - 8); X.lineTo(x + 26, y - 34); X.lineTo(x + 4, y - 44); X.lineTo(x - 12, y - 8); } X.fill(); };

/* ---- cartel de misión: nunca encima de tu personaje, y se pliega con un clic ---- */
const hudVol = hud; hud = function () { G.qr = null; return hudVol.apply(this, arguments); };
const hudHitV = hudHit; hudHit = function () { const r = G.qr; if (r && !G.ui && !G.dlg && inR(...r)) { if (mouse.click) { const p = P(); p.qm = p.qm ? 0 : 1; sfx('click'); } return true; } return hudHitV.apply(this, arguments); };
// lado del cartel: a la derecha, salvo que tu personaje esté debajo
ladoMision = function (w, h, y) { const p = P(), px = p.x - G.cam.x, py = p.y - G.cam.y, bajo = m => px > VW - w - 14 - m && py > y - 6 - m && py - 34 < y + h + 8 + m; G.ql = bajo(G.ql ? 26 : 0) ? 1 : 0; return G.ql ? [6, Math.max(y, 84)] : [VW - w - 3, y]; };
