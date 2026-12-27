'use strict';
/* ===== Relieve: la cara de arriba de los muebles altos y piezas de piedra con grosor, a juego con la cámara ===== */
{
  /* ---- muebles de caja: se ve la tapa, más estrecha hacia el fondo ---- */
  const TAPA = { books: 6, libr: 6, shelf: 6, casill: 6, nevera: 7, gclock: 5, vitri: 5, veg: 6, arcad: 7, crate: 5, pecera: 6, acuario: 6, display: 4, prep: 5, piano: 5 }, HECHO = new WeakMap();
  const conTapa = (c, d) => {
    let r = HECHO.get(c); if (r) return r; const w = c.width, h = c.height, src = c.getContext('2d').getImageData(0, 0, w, h).data, at = (x, y) => { const i = (y * w + x) * 4; return src[i + 3] > 200 ? [src[i], src[i + 1], src[i + 2]] : null; };
    let y0 = 0; while (y0 < h - 4 && !at(w >> 1, y0)) y0++; let a = 0, b = w - 1; while (a < b && !at(a, y0 + 1)) a++; while (b > a && !at(b, y0 + 1)) b--; const m = at(w >> 1, y0 + 2) || [150, 110, 80], tono = k => 'rgb(' + m.map(v => Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k))).join() + ')';
    r = document.createElement('canvas'); r.width = w; r.height = h + d; const g = r.getContext('2d'); g.drawImage(c, 0, d);
    for (let j = 0; j <= d; j++) { const e = Math.round((d - j) * .55), x0 = a + e, n = b - e - x0 + 1, y = y0 + j; g.fillStyle = '#2a1420'; g.fillRect(x0, y, n, 1); if (j) { g.fillStyle = tono(j === 1 ? .5 : j === d ? .1 : .32); g.fillRect(x0 + 1, y, n - 2, 1); g.fillStyle = tono(.12); g.fillRect(x0 + n - 3, y, 2, 1); } }
    HECHO.set(c, r); return r;
  };
  const objTapa = objSprite; objSprite = function (o) { const r = objTapa(o), d = TAPA[o.t]; if (!r || !d || !r.c || !r.c.getContext) return r; return { ...r, c: conTapa(r.c, d) }; };

  const S = (w, h, f) => { const p = new Pix(w, h); part(p, 0, 0, w, h, f); return p; };
  const luz = u => u < -.78 ? -.04 : u < -.3 ? .26 : u < .28 ? 0 : u < .7 ? -.18 : -.36;
  const tubo = (q, cx, y0, y1, r, ry, c) => { for (let x = -r; x <= r; x++) { const u = x / (r + .3), e = Math.sqrt(1 - u * u) * ry; for (let y = y0; y <= y1 + e; y++) q.set(cx + x, y, sh(c, luz(u) + (Math.round(y - e) % 9 === 0 ? -.16 : 0))); } };
  const disco = (q, cx, cy, r, ry, c) => { q.ell(cx, cy, r, ry, sh(c, .5), 1); q.ell(cx + .4, cy + .5, r - 1, ry - .6, c, 1); };

  /* ---- lápidas con canto y losa ---- */
  OS.tumba = o => S(24, 32, q => {
    const c = '#a8a4b8', v = o.v % 3, l = '#6a6480'; q.poly([[4, 24], [21, 24], [23, 30], [1, 30]], sh(c, .16)); q.rect(1, 29, 22, 2, sh(c, -.26));
    if (v === 1) { for (const [d, k] of [[2, -.34], [0, 0]]) { q.rect(9 + d, 3 - d / 2, 4, 23, sh(c, k)); q.rect(4 + d, 9 - d / 2, 14, 4, sh(c, k)); } q.rect(9, 3, 4, 1, sh(c, .5)); q.rect(4, 9, 14, 1, sh(c, .5)); q.rect(9, 3, 1, 23, sh(c, .3)); }
    else { q.rect(7, 9, 14, 17, sh(c, -.34)); q.ell(13.5, 9, 6.6, 6, sh(c, -.34), 1); q.rect(4, 10, 14, 17, c); q.ell(10.5, 10, 6.6, 6, sh(c, .4), 1); q.ell(10.5, 11.4, 6.6, 6, c, 1); q.rect(4, 11, 2, 16, sh(c, .3)); q.rect(8, 13, 6, 1, l); q.rect(8, 16, 6, 1, l); if (v) q.line(13, 7, 10, 15, l); }
    q.ell(4, 28, 3, 2, '#5c9a60', 1); q.ell(19, 28, 2, 1.4, '#5c9a60', 1);
  });
  /* ---- columnas rotas, redondas ---- */
  OS.ruina = o => S(24, 48, q => {
    const c = '#cfc8d4', v = (o.v || 0) % 4, h = [30, 13, 21, 8][v]; tubo(q, 11, 39, 42, 9, 3, sh(c, -.1)); disco(q, 11, 39, 9, 3.4, sh(c, .12)); tubo(q, 11, 38 - h, 37, 6, 2, c); q.ell(11, 38 - h, 6, 2.4, sh(c, .42), 1);
    if (v < 3) { q.rect(5, 34 - h, 5, 4, sh(c, .1)); q.rect(5, 34 - h, 5, 1, sh(c, .5)); q.rect(6, 32 - h, 2, 2, sh(c, .2)); } for (let k = 0; k < 12; k++) q.rect(5 + hash(k, v, 5) * 11, 37 - hash(k, v, 6) * h, 2, 2, ['#6aa878', '#4f8a68'][k & 1]);
  });
  /* ---- trono: asiento hondo, brazos con tapa y tarima con escalón ---- */
  OS.trono = () => S(52, 74, q => {
    q.poly([[6, 48], [45, 48], [50, 62], [1, 62]], '#c8587a'); q.rect(1, 62, 50, 4, '#9a3a56'); q.poly([[1, 66], [50, 66], [51, 70], [0, 70]], '#b04868'); q.rect(0, 70, 52, 3, '#7a2a44');
    q.rect(10, 10, 32, 38, '#a86c20'); q.ell(25.5, 11, 16, 9, '#e4b040', 1); q.rect(10, 10, 3, 34, '#f0c860'); q.rect(39, 12, 3, 34, '#7e4e14'); q.rect(14, 13, 24, 26, '#c8485a'); q.ell(25.5, 14, 12, 6, '#c8485a', 1); q.rect(14, 14, 3, 25, '#e8788a'); for (const [x, y] of [[20, 17], [30, 17], [25, 23], [20, 29], [30, 29]]) q.rect(x, y, 2, 2, '#ffd86a');
    q.poly([[13, 38], [38, 38], [40, 50], [11, 50]], '#e8708a'); q.poly([[13, 38], [38, 38], [38, 40], [13, 40]], '#a03850'); q.rect(12, 48, 28, 2, '#ffa8b8'); q.rect(11, 50, 30, 8, '#8a2e44'); q.rect(11, 56, 30, 2, '#d8a03a');
    for (const x of [4, 40]) { q.rect(x, 38, 8, 20, '#b87a28'); q.rect(x, 38, 2, 20, '#e0a848'); q.poly([[x + 1, 30], [x + 7, 30], [x + 7, 38], [x, 38]], '#f8d878'); q.rect(x, 37, 8, 2, '#fff0b0'); q.ell(x + 3.5, 40, 3, 3, '#ffcf6a', 1); }
    q.ell(25.5, 6, 5, 5, '#ffcf6a', 1); q.ell(25.5, 6, 3, 3, '#e05080', 1); q.rect(24, 4, 1, 2, '#ffd0e0');
  });
  /* ---- cuadra: faldón a dos aguas con cumbrera, hastiales y aleros ---- */
  const cuad = OS.cuadra; OS.cuadra = o => {
    const p = new Pix(108, 104), v = cuad(o), nieve = o.sea === 3, r = nieve ? '#dce8f6' : '#b8583e'; for (let y = 52; y < v.h; y++) for (let x = 0; x < v.w; x++) if (v.d[y * v.w + x]) p.d[(y + 12) * p.w + x + 2] = v.d[y * v.w + x];
    part(p, 0, 0, 108, 104, q => {
      for (let y = 4; y < 68; y++) { const b = y < 20 ? 8 - (y - 4) * .1 : 6.4 - (y - 20) * .11, a = Math.max(1, Math.round(b)); for (let x = a; x < 107 - a; x++) { const f = Math.floor(y / 6), k = (x + (f & 1) * 5) % 10; q.set(x, y, sh(r, (y < 20 ? .2 : .02 - (y - 20) * .003) + (y % 6 === 5 ? -.22 : k === 0 ? -.12 : y % 6 === 0 ? .1 : 0) + (x > 107 - a - 4 ? -.2 : x < a + 3 ? .16 : 0))); } }
      q.rect(6, 18, 95, 5, nieve ? '#f6faff' : '#8a4630'); q.rect(6, 18, 95, 1, sh(nieve ? '#ffffff' : '#c87a50', .2)); for (let x = 12; x < 98; x += 14) q.rect(x, 18, 1, 5, '#5a2c20'); q.rect(1, 66, 105, 3, sh(r, -.4));
      for (const x of [30, 70]) { q.poly([[x - 7, 46], [x, 36], [x + 7, 46]], sh(r, .22)); q.rect(x - 6, 46, 13, 12, '#c88c56'); q.rect(x - 4, 48, 9, 10, '#3a2028'); q.rect(x - 4, 55, 9, 3, '#e8c860'); }
      q.rect(52, 6, 5, 13, '#6a4a3a'); q.rect(47, 4, 15, 3, '#4a2c2c'); q.rect(53, 0, 3, 5, '#d8b05a');
    }); return p;
  };
}