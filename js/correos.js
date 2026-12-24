'use strict';
/* ===== Correos de Puerto Áurea, la casa prestada de Candela y los muebles de Maison Octavio vistos desde arriba ===== */
{
  const luz = u => u < -.78 ? -.04 : u < -.3 ? .26 : u < .28 ? 0 : u < .7 ? -.18 : -.36;
  const tubo = (q, cx, y0, y1, r, ry, c, f) => { for (let x = -r; x <= r; x++) { const u = x / (r + .3), e = Math.sqrt(1 - u * u) * ry; for (let y = y0; y <= y1 + e; y++) q.set(cx + x, y, sh(f ? f(u, y - e, x) : c, luz(u))); } };
  const disco = (q, cx, cy, r, ry, c) => { q.ell(cx, cy, r, ry, sh(c, .5), 1); q.ell(cx + .4, cy + .5, r - 1, ry - .6, c, 1); };
  const bola3 = (q, cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) { const u = (x - cx) / (rx + .3), v = (y - cy) / (ry + .3); if (u * u + v * v > 1) continue; const k = u * .5 + v * .95; q.set(x, y, sh(c, k < -.6 ? .4 : k < -.2 ? .16 : k < .35 ? 0 : k < .7 ? -.2 : -.36)); } };
  const MA = '#f0eaf2', ORO = '#e4b040';

  OS.espejo = () => {
    const p = new Pix(24, 44);
    part(p, 0, 0, 24, 44, q => { tubo(q, 11, 38, 39, 9, 3, '#b07a28'); disco(q, 11, 38, 9, 3, ORO); q.rect(10, 34, 3, 5, '#b07a28'); q.ell(12, 20, 10, 16, '#a86c20', 1); q.ell(11, 18, 10, 16, ORO, 1); q.ell(10.6, 17.4, 9, 15, '#f8d878', 1); q.ell(11, 18, 8, 14, '#a86c20', 1); bola3(q, 11, 3, 3, 2, '#e86a86'); });
    for (let y = 5; y < 32; y++) for (let x = 3; x < 20; x++) { const u = (x - 11) / 7.3, v = (y - 18.5) / 13.3; if (u * u + v * v > 1) continue; const k = (x + y * .6) % 40; p.set(x, y, v < -.78 ? '#6a9ab8' : k > 14 && k < 18 || k > 20 && k < 22 ? '#f4ffff' : v > .45 ? '#b8e0ec' : '#94cce0'); }
    return p;
  };
  OS.busto = () => {
    const p = new Pix(24, 42);
    part(p, 0, 0, 24, 42, q => {
      tubo(q, 11, 36, 38, 9, 3, '#b8aec4'); disco(q, 11, 36, 9, 3, '#dcd4e2'); tubo(q, 11, 25, 35, 7, 2.4, MA, (u, y, x) => (x + 20) % 4 === 0 ? '#c8bed2' : MA); tubo(q, 11, 23, 24, 9, 3, '#d4cadc'); disco(q, 11, 23, 9, 3, '#fbf8fc');
      bola3(q, 11, 20, 8, 4.6, MA); q.rect(9, 13, 5, 6, '#cfc4d8'); bola3(q, 11, 9.5, 5.4, 6.2, '#fbf6fa'); for (const [x, y, r] of [[6, 7, 2.5], [8, 4, 3], [12, 3, 3.2], [16, 6, 2.6], [16, 10, 2]]) bola3(q, x, y, r, r * .85, '#dcd2e4');
    });
    for (const x of [8, 12]) p.rect(x, 9, 2, 1, '#8a7e9a'); p.rect(11, 10, 1, 3, '#c4b8d0'); p.rect(10, 14, 3, 1, '#b0a2be'); p.rect(7, 30, 9, 4, '#a86c20'); p.rect(7, 30, 9, 3, ORO); p.rect(8, 31, 7, 1, '#fff0b0'); return p;
  };
  OS.armor = () => {
    const p = new Pix(22, 40), a = '#a4aec4';
    part(p, 0, 0, 22, 40, q => {
      tubo(q, 10, 35, 36, 9, 3, '#7a4a34'); disco(q, 10, 35, 9, 3, '#b87c50'); for (const x of [7, 13]) { tubo(q, x, 26, 33, 2, 1, a); bola3(q, x, 34, 2.8, 1.8, '#7c869e'); }
      tubo(q, 10, 14, 24, 6, 2.4, a); q.ell(10, 14, 6, 2.6, '#d8e0ee', 1); for (const x of [3, 17]) { tubo(q, x, 17, 23, 2, 1, '#8c96ae'); bola3(q, x, 15, 3, 3, '#c0cadc'); bola3(q, x, 25, 2, 2, '#7c869e'); }
      q.rect(5, 22, 12, 2, '#8a5a3a'); q.rect(9, 22, 3, 2, ORO); tubo(q, 10, 6, 11, 5, 2, a); bola3(q, 10, 6, 5.2, 4, '#cdd6e6'); q.poly([[10, 0], [15, 1], [18, 5], [15, 6], [12, 4], [10, 4]], '#d8485a'); q.line(11, 1, 15, 3, '#ff8a94');
    });
    p.rect(6, 9, 9, 2, INK); p.rect(10, 11, 1, 3, INK); p.rect(9, 15, 2, 6, '#e8f0fa'); return p;
  };
  OS.pianc = o => { // tapa abierta: se ven el arpa dorada y las cuerdas
    const c = o.c || '#fbf0e4', d = sh(c, -.2), p = new Pix(68, 60), T0 = [[10, 3], [46, 3], [59, 8], [65, 17], [60, 26], [46, 30], [38, 41], [10, 41]];
    part(p, 0, 0, 68, 60, q => {
      for (const [x, y] of [[12, 49], [33, 49], [57, 34]]) { q.rect(x, y, 4, 8, sh(c, -.4)); q.rect(x, y, 1, 8, sh(c, .1)); q.rect(x, y + 7, 4, 2, ORO); }
      for (let k = 9; k > 0; k--) q.poly(T0.map(([x, y]) => [x, y + k]), k > 7 ? sh(c, -.42) : d); q.poly(T0, sh(c, .28)); q.rect(2, 9, 10, 32, sh(c, .16)); q.rect(2, 41, 10, 9, d); q.rect(2, 9, 10, 1, sh(c, .5));
    });
    const I = new Pix(68, 60); I.poly([[17, 7], [45, 7], [56, 11], [60, 17], [56, 23], [43, 27], [35, 37], [17, 37]], '#fff');
    for (let y = 0; y < 60; y++) for (let x = 0; x < 68; x++) { if (!I.get(x, y)) continue; const b = !I.get(x - 1, y) || !I.get(x, y - 1), e = !I.get(x + 2, y) || !I.get(x, y + 2); p.set(x, y, b ? INK : e ? o.q || '#3f8a72' : x < 21 ? '#8a5a34' : (x - 21) % 11 < 2 && x > 30 ? '#c08a2c' : y % 3 === 0 ? '#fff0b8' : '#d8a03c'); }
    p.rect(3, 12, 8, 27, INK); p.rect(4, 13, 6, 25, '#fffaf2'); for (let y = 15; y < 38; y += 3) { p.rect(4, y, 6, 1, '#cbb8b4'); if ((y / 3 | 0) % 7 !== 3) p.rect(7, y - 1, 3, 2, INK); }
    p.rect(12, 17, 3, 15, INK); p.rect(13, 18, 2, 13, '#fff6e4'); for (const y of [20, 23, 26]) p.rect(13, y, 1, 2, '#8a7a90'); for (const y of [44, 46]) p.rect(15, y, 20, 1, sh(c, .06)); return p;
  };
  OS.gramola = o => {
    const p = new Pix(28, 42), f = o.f || 0, c = '#b03c50', N = ['#ff6a8a', '#ffd45a', '#5ae0d0', '#8a9aff'];
    part(p, 0, 0, 28, 42, q => { q.ell(13, 10, 12, 9, '#e8788a', 1); q.rect(1, 10, 25, 6, '#e8788a'); q.ell(13, 15, 12, 11, c, 1); q.rect(1, 15, 25, 24, c); q.rect(1, 15, 2, 22, sh(c, .3)); q.rect(23, 15, 3, 24, sh(c, -.28)); q.rect(1, 36, 25, 3, '#6a2434'); q.rect(3, 39, 5, 2, INK); q.rect(19, 39, 5, 2, INK); });
    for (let a = 0; a <= 26; a++) { const t = Math.PI + a / 26 * Math.PI, k = N[(a / 4 + f | 0) % 4]; p.rect(13 + Math.cos(t) * 10, 15 + Math.sin(t) * 9, 2, 2, k); } for (let y = 16; y < 35; y++) for (const x of [3, 23]) p.rect(x, y, 2, 1, N[(y / 5 + f + (x > 9 ? 2 : 0) | 0) % 4]);
    p.ell(13.5, 16, 7.6, 6.4, INK, 1); p.ell(13.5, 16, 6.8, 5.6, '#ffe08a', 1); p.ell(13.5, 17, 5.6, 3.4, '#2a1a28', 1); p.ell(13.5, 17, 3.6, 2, '#4a3248', 1); p.ell(13.5, 17, 1.4, .8, '#ff6a7a', 1); p.line(18, 12, 16, 16, '#f4f0ff');
    p.rect(6, 24, 16, 2, INK); for (let i = 0; i < 5; i++) p.rect(7 + i * 3, 24, 2, 1, i === f ? '#fff' : '#ffd45a'); p.rect(6, 27, 16, 9, INK); for (let x = 7; x < 21; x += 2) p.rect(x, 28, 1, 7, '#d8a860'); return p;
  };
  OS.fuentem = o => {
    const p = new Pix(40, 50), f = o.f || 0, w = '#54b8e8';
    part(p, 0, 0, 40, 50, q => { tubo(q, 19, 36, 40, 18, 8, '#cfc4da', (u, y, x) => (x + 40) % 9 === 0 ? '#a89cb8' : '#d8cee2'); disco(q, 19, 36, 18, 8, '#efe8f4'); q.ell(19, 36.5, 15, 6, '#7a6c92', 1); q.ell(19, 37.4, 14.4, 5.2, w, 1); tubo(q, 19, 20, 36, 3, 1.4, MA); tubo(q, 19, 17, 19, 10, 3.4, '#cfc4da'); disco(q, 19, 16.6, 10, 3.6, '#fbf6fc'); q.ell(19, 17, 7.6, 2.2, '#8ad8f4', 1); tubo(q, 19, 8, 15, 2, 1, MA); bola3(q, 19, 5, 3.4, 3.4, ORO); });
    for (const [x, y0, y1, d] of [[9, 19, 36, 0], [29, 19, 36, 2], [13, 21, 39, 3], [25, 21, 39, 1], [19, 22, 40, 4]]) for (let y = y0; y < y1; y++) if ((y + 15 - f * 2 + d) % 5 < 3) { p.set(x, y, '#e8faff'); if (d % 2) p.set(x + 1, y, '#a8e0f4'); }
    for (const [x, y, r] of [[9, 37, 3], [29, 37, 3], [14, 40, 3], [25, 40, 3]]) p.rect(x - r + f, y, r * 2 - f, 1, '#dcf6ff'); return p;
  };
  OS.cisne = () => {
    const p = new Pix(36, 40), g = '#58a65c', hoja = (q, x, y, rx, ry) => { bola3(q, x, y, rx, ry, g); for (let i = 0; i < rx * ry * 1.1; i++) { const a = hash(i, x, 61) * TAU, r = Math.sqrt(hash(i, y, 62)) * .9, X = x + Math.cos(a) * rx * r, Y = y + Math.sin(a) * ry * r; q.set(X, Y, Y < y ? '#96dc88' : '#357a48'); q.set(X + 1, Y, Y < y ? '#7cc874' : '#2c6a40'); } };
    part(p, 0, 0, 36, 40, q => { q.rect(3, 26, 27, 6, '#5c3a2c'); q.rect(2, 25, 29, 2, '#f0a07c'); q.rect(2, 25, 2, 8, '#e08a68'); q.rect(29, 25, 2, 8, '#c87458'); q.rect(2, 32, 29, 2, '#f0a07c'); q.rect(3, 34, 27, 5, '#b85c46'); for (const x of [9, 16, 23]) q.rect(x, 34, 1, 5, '#94442f'); });
    part(p, 0, 0, 36, 40, q => { hoja(q, 14, 23, 11, 7); hoja(q, 5, 18, 4, 4); hoja(q, 13, 19, 7, 4); hoja(q, 25, 18, 3.4, 5); hoja(q, 26, 12, 3, 4); hoja(q, 24, 6, 4.4, 4); q.poly([[28, 4], [34, 7], [28, 9]], '#f0a030'); }); p.rect(25, 5, 2, 2, INK); p.set(25, 5, '#fff'); return p;
  };
  OS.mannequin = o => {
    const p = new Pix(18, 38), c = o.c || '#6a8fc4';
    part(p, 0, 0, 18, 38, q => { tubo(q, 8, 34, 35, 6, 2, '#7a4a34'); disco(q, 8, 34, 6, 2, '#b87c50'); q.rect(7, 29, 3, 5, '#8a5a3c'); for (let y = 12; y < 31; y++) { const r = y < 18 ? 5 - (y - 12) * .25 : 3.6 + (y - 18) * .36, e = y > 28 ? 1 : 0; for (let x = -Math.round(r); x <= r; x++) { if (e && Math.abs(x) > r - (y - 28) * 1.6) continue; const u = x / (r + .3); q.set(8 + x, y, sh(c, luz(u) + (y > 19 && (x + 30) % 3 === 0 ? -.14 : 0))); } } q.ell(8, 12, 5, 2, sh(c, .35), 1); q.rect(7, 8, 3, 4, '#d8b894'); bola3(q, 8, 5, 3.4, 4, '#f4e0c8'); });
    p.rect(4, 18, 9, 2, ORO); p.set(8, 18, '#fff4c0'); p.ell(8, 12, 2.4, 1, '#fff', 1); for (let x = 3; x < 15; x += 2) p.set(x, 28, '#fff'); return p;
  };
  OS.lectern = () => {
    const p = new Pix(20, 34);
    part(p, 0, 0, 20, 34, q => { tubo(q, 9, 29, 30, 7, 2.4, '#7a4a34'); disco(q, 9, 29, 7, 2.4, '#b87c50'); tubo(q, 9, 17, 28, 2, 1, '#a06a44'); q.poly([[2, 3], [16, 3], [18, 17], [0, 17]], '#c08454'); q.rect(0, 17, 19, 3, '#8a5638'); q.rect(0, 17, 19, 1, '#e0a878'); });
    p.poly([[3, 4], [9, 5], [9, 15], [2, 15]], '#fff6e4'); p.poly([[10, 5], [15, 4], [17, 15], [10, 15]], '#f0e2cc'); p.line(9, 5, 9, 15, '#a8907c'); for (const y of [7, 9, 11, 13]) { p.rect(4, y, 4, 1, '#b8a08e'); p.rect(11, y, 4, 1, '#ac9484'); } p.rect(12, 14, 1, 5, '#d8485a'); return p;
  };
  OS.acuario = o => { // se ve el agua por arriba, con su reflejo
    const p = new Pix(36, 38), f = o.f || 0;
    part(p, 0, 0, 36, 38, q => { q.rect(1, 1, 32, 9, '#e4f6fc'); q.rect(3, 3, 28, 6, '#7ad0ec'); q.rect(1, 9, 32, 17, '#3f9ac8'); q.rect(1, 9, 32, 1, '#e4f6fc'); q.rect(1, 9, 1, 17, '#a8e0f4'); q.rect(32, 9, 1, 17, '#2c78a8'); q.rect(1, 26, 32, 10, '#7a4e60'); q.rect(1, 26, 32, 2, '#b07e90'); q.rect(16, 28, 1, 8, '#4a2c3c'); q.rect(1, 35, 32, 1, '#4a2c3c'); });
    for (let x = 2; x < 32; x++) { const h = 22 + Math.round(Math.sin(x * .5) * .8); for (let y = h; y < 26; y++) p.set(x, y, y === h ? '#fff0c4' : '#ecd098'); } p.rect(5 + f, 4, 9, 1, '#d8f6ff'); p.rect(18 - f, 6, 8, 1, '#d8f6ff'); p.line(6, 23, 7, 13, '#4ab87a', 2); p.line(9, 23, 8, 17, '#3a9a64'); p.line(28, 23, 27, 15, '#e8708a', 2); p.line(25, 23, 26, 18, '#ff9aac'); p.rect(14, 30, 1, 2, ORO); p.rect(18, 30, 1, 2, ORO);
    for (const [x, y, c, s] of [[11, 13, '#ffb03a', 1], [20, 16, '#ff6a7a', -1], [14, 19, '#ffe06a', 1]]) { const X0 = x + s * f; p.rect(X0, y, 4, 2, c); p.rect(X0, y, 4, 1, sh(c, .3)); p.rect(X0 - (s > 0 ? 1 : -4), y - 1, 1, 4, c); p.set(X0 + (s > 0 ? 3 : 0), y, INK); } p.set(12, 14 - f, '#fff'); p.set(24, 13 - f, '#fff'); p.line(4, 22, 12, 11, '#6ab8dc'); return p;
  };
  OS.bola = o => {
    const p = new Pix(18, 34), c = o.c || '#7ae0c0';
    part(p, 0, 0, 18, 34, q => { for (const [x, y] of [[3, 30], [8, 32], [14, 30]]) q.line(8, 24, x, y, '#7a4a34', 2); tubo(q, 8, 18, 23, 2, 1, '#a06a44'); tubo(q, 8, 17, 18, 7, 2.6, '#a86c20'); disco(q, 8, 17, 7, 2.6, ORO); q.ell(8, 16.6, 5, 1.8, '#7a3a6a', 1); });
    part(p, 0, 0, 18, 18, q => { bola3(q, 8, 8, 7, 7, c); q.ell(9, 10, 3.6, 2.4, sh(c, .34), 1); q.ell(5, 5, 2, 1.4, '#fff', 1); q.set(12, 12, '#fff'); }); return p;
  };
  OS.candel = () => {
    const p = new Pix(24, 46), g = '#6a6280', f = G.t * 6 & 1;
    part(p, 0, 0, 24, 46, q => { tubo(q, 11, 40, 42, 8, 2.6, '#4a4458'); disco(q, 11, 40, 8, 2.6, '#8a82a2'); tubo(q, 11, 18, 39, 1, 1, g); bola3(q, 11, 30, 2.4, 2, '#8a82a2'); for (let a = 0; a <= 18; a++) { const t = a / 18 * Math.PI; q.rect(11 + Math.cos(t) * 8, 19 + Math.sin(t) * 6, 2, 2, a < 9 ? '#5a5270' : '#9890b0'); } for (const [x, y] of [[3, 17], [11, 14], [19, 17]]) { tubo(q, x, y, y + 1, 3, 1.2, '#5a5270'); disco(q, x, y, 3, 1.2, '#a8a0c0'); } });
    candle(p, 2, 17, 6, f); candle(p, 10, 14, 7, f + 1); candle(p, 18, 17, 6, f); return p;
  };

  /* ---- la oficina de correos ---- */
  const sobre = (q, x, y, c = '#fffaf0') => { q.rect(x, y, 9, 6, c); q.line(x, y, x + 4, y + 3, '#c8a894'); q.line(x + 8, y, x + 4, y + 3, '#c8a894'); q.rect(x + 4, y + 3, 1, 1, '#d8485a'); };
  const caja = (q, x, y, w, h, t, c) => { q.rect(x, y, w, t, sh(c, .24)); q.rect(x, y + t, w, h, c); q.rect(x, y + t + h - 1, w, 1, sh(c, -.3)); q.rect(x + w - 1, y + t, 1, h, sh(c, -.2)); const m = x + (w >> 1) - 1; q.rect(m, y, 3, t + h, '#f0dcb0'); q.rect(x, y + t, w, 1, sh(c, .36)); };
  Object.assign(OS, {
    casill: () => { const p = new Pix(34, 60); part(p, 0, 0, 34, 60, q => { q.rect(1, 1, 32, 10, '#d89c60'); q.rect(1, 1, 32, 1, '#f4c890'); q.rect(1, 11, 32, 46, '#a86c44'); q.rect(1, 11, 32, 2, '#7a4a34'); q.rect(1, 55, 32, 2, '#7a4a34'); }); caja(p, 4, 0, 11, 5, 4, '#c8935c'); caja(p, 19, 2, 9, 4, 3, '#b87a48');
      for (let j = 0; j < 5; j++) for (let i = 0; i < 4; i++) { const x = 3 + i * 7, y = 14 + j * 8, h = hash(i, j, 91); p.rect(x, y, 6, 7, '#4a2c28'); p.rect(x, y + 6, 6, 1, '#d89c60'); if (h > .25) { const n = 1 + (h * 3 | 0); for (let k = 0; k < n; k++) p.rect(x + 1 + k % 2, y + 5 - k, 4, 1, ['#fff6e4', '#f4d8a0', '#cfe4f4', '#ffc4cc'][(i + j + k) & 3]); } } return p; },
    sacoc: () => { const p = new Pix(22, 28); part(p, 0, 0, 22, 28, q => { bola3(q, 10, 18, 9, 8, '#d8c094'); q.rect(3, 9, 15, 9, '#d8c094'); q.rect(3, 9, 3, 9, '#ecd8b0'); q.rect(15, 9, 3, 12, '#b89c70'); q.ell(10, 9, 8, 3.4, '#f0e0bc', 1); q.ell(10, 9.4, 6.4, 2.4, '#6a4a34', 1); sobre(q, 3, 2); sobre(q, 9, 0, '#ffe0b0'); q.rect(5, 7, 11, 3, '#fff6e4'); }); p.rect(6, 16, 9, 6, '#2f5f9a'); p.line(6, 16, 10, 19, '#ffd84a'); p.line(14, 16, 10, 19, '#ffd84a'); return p; },
    paquet: () => { const p = new Pix(36, 38); part(p, 0, 0, 36, 38, q => { caja(q, 1, 16, 18, 13, 7, '#c08a54'); caja(q, 19, 20, 14, 10, 6, '#d8a468'); }); part(p, 0, 0, 36, 38, q => caja(q, 5, 5, 14, 9, 6, '#b0703f')); sobre(p, 21, 28); p.rect(4, 26, 6, 4, '#fff6e4'); p.rect(5, 27, 4, 1, '#8a7a70'); return p; },
    buzcor: o => { const y = '#f4c430', p = new Pix(24, o.mail ? 52 : 40), k = o.mail ? 12 : 0; part(p, 0, k, 24, 40, q => { tubo(q, 11, 33, 36, 8, 2.6, '#3a4a6a'); tubo(q, 11, 12, 32, 7, 2.6, y); tubo(q, 11, 9, 11, 9, 3, '#d8a020'); bola3(q, 11, 8, 9, 5, '#ffd95a'); }); p.rect(6, 17 + k, 11, 3, INK); p.rect(6, 16 + k, 11, 1, '#fff0a8'); p.rect(6, 22 + k, 11, 8, '#2f5f9a'); sobre(p, 7, 23 + k); if (o.mail) { part(p, 3, 0, 17, 13, q => q.rect(1, 1, 14, 10, '#fff')); sobre(p, 7, 3); } return p; },
  });
  Object.assign(FOOT, { casill: [2, 1], paquet: [2, 1] }); Object.assign(DKEY, { casill: () => '', sacoc: () => '', paquet: () => '', buzcor: o => o.mail ? 1 : 0 });
  const mostrC = OS.mostr; OS.mostr = o => { const p = mostrC(o); if (o.sh !== 'correo') return p; sobre(p, 45, 7); sobre(p, 48, 9, '#ffe8c0'); return p; };
  const icoC = iconPix; iconPix = function (id, t) { if (id !== 'carta_') return icoC.apply(this, arguments); const q = new Pix(16, 16); q.rect(1, 3, 14, 11, INK); q.rect(2, 4, 12, 9, '#fff8ea'); q.line(2, 4, 7, 9, '#b89484'); q.line(13, 4, 8, 9, '#b89484'); q.rect(2, 12, 12, 1, '#e0c8b4'); q.ell(7.5, 9, 1.7, 1.7, '#d8485a', 1); return q; };
}

/* ---- la primera casa propia: el correo se muda a la oficina ---- */
const conCasa = () => CASAS.some(q => miCasa(q));
const CARTASC = [
  [0, 'Amadeo', 'Enhorabuena por la casa.\n\nDesde hoy tu correo llega aquí, a la oficina del puerto. El buzón de la granja queda jubilado.\n\nAbrimos de ocho a ocho. Las cartas esperan lo que haga falta. Los paquetes con queso, no tanto.'],
  [0, 'Candela', '¡Ya tienes casa! Sabía que la mía se te quedaría pequeña.\n\nQuédate con la llave de la granja: la tierra la has trabajado tú y la cama sigue hecha, por si te pilla la noche lejos.\n\nVen a por pan cuando quieras. — Candela'],
  [3, 'Mora', 'Me han dicho que ahora desayunas mirando al mar.\n\nEstá bien. Pero nadie te va a poner tanto laurel en el guiso como yo. Tu sitio en la barra sigue libre.'],
  [7, 'Fermín', 'Le informo de que su vivienda consta en el registro, folio 212, entre una panadería y un señor que ya no vive.\n\nSi necesita tierra, los huertos se alquilan en ventanilla.'],
  [12, 'Pip', '¡HOLA! ¡Nunca había mandado una carta! ¡Amadeo dice que no se puede mandar una rana! ¡Te mando un dibujo de una rana!\n\n(El dibujo parece una patata con ojos.)'],
  [20, 'Olmo', 'El bosque pregunta por ti. Bueno, pregunto yo.\n\nEn la ciudad no se oyen los búhos. Ven alguna noche y los escuchas aquí. Trae farol.'],
];
function llegaCorreo(d) { let n = 0; for (const [k, f, s] of CARTASC) if (k === d) { G.letters.push({ f, s }); n++; } return n; }
function mudaCorreo() { const p = P(); if (p.corr !== undefined || !conCasa()) return; p.corr = 0; llegaCorreo(0); avisaBuzon(); }
avisaBuzon = function () { const v = G.maps.valle, n = sinLeer(), c = conCasa(); for (const o of v.objs) if (o.t === 'mailbox') o.mail = c ? 0 : n; else if (o.t === 'buzcor') o.mail = c ? n : 0; };
const oficina = () => { if (conCasa()) { sfx('open'); G.ui = { k: 'buzon', co: 1 }; } else say('Amadeo', ['Aquí se reparte a quien vive en la ciudad. Cuando compres tu primera casa, tu correo llegará a esta oficina.', 'Mientras tanto, lo dejo en el buzón de la granja, en casa de Candela.']); };
const buzonC = W.buzon; W.buzon = function (u) { if (!u.co && conCasa()) { G.ui = null; return msg('Buzón vacío. Tu correo llega ahora a Correos, en el puerto de Áurea.'); } return buzonC(u); };
const mostrO = XACT.mostr; Object.assign(XACT, {
  mostr(o) { if (o.sh === 'correo') oficina(); else mostrO(o); },
  buzcor() { const n = conCasa() ? sinLeer() : 0; msg(n ? `Tienes ${n} ${n > 1 ? 'cartas' : 'carta'} en la oficina. Se recogen en el mostrador.` : 'Buzón de Correos. Huele a tinta y a mar.'); },
  casill() { msg('Un casillero por vecino. El de Octavio está lleno de facturas.'); }, sacoc() { msg('Cartas para la sierra. Salen cuando el cartero encuentra sus botas.'); }, paquet() { msg('«Frágil». «Muy frágil». «Ni lo mires».'); },
});
Object.assign(NPCS.amadeo, { job: 'Correos', say: ['Una carta tarda dos días. Un cotilleo, diez minutos.', 'Cuando tengas casa en la ciudad, tu correo llegará aquí.', 'El sello lo pega la oficina. La lengua la pones tú.', '¿Casas? En el Ayuntamiento, con Fermín. Yo solo reparto lo que pasa dentro.', 'Una vez llegó una carta con diez años de retraso. Era para ti.'] }); TALKX.amadeo = ['Recoger el correo', oficina];
NPCS.candela.say.push('La casa de la granja es mía, pero está para usarse. Quédate hasta que tengas la tuya.', 'Elia me dejó la llave el día que se fue. «Vendrá alguien», me dijo. Y viniste.');
function ponBuzcor(m) { if (!m || m.w < AW || m.objs.some(o => o.t === 'buzcor')) return; for (const [x, y] of [[197, 96], [196, 96], [192, 96], [191, 96]]) if (m.free(x, y) && !m.warps.some(w => w.x === x)) return m.add({ t: 'buzcor', x, y, fix: 1 }); }
const genCo = genValle; genValle = function (s) { const m = genCo(s); ponBuzcor(m); return m; };
const loadCo = load; load = function () { const r = loadCo.apply(this, arguments); if (r && G.maps && G.maps.valle) { ponBuzcor(G.maps.valle); mudaCorreo(); avisaBuzon(); } return r; };
const nextCo = nextDay; nextDay = function () { const r = nextCo.apply(this, arguments), p = P(); if (conCasa()) { if (p.corr === undefined) mudaCorreo(); else if (llegaCorreo(++p.corr)) msg('Tienes carta en la oficina de Correos'); } avisaBuzon(); return r; };