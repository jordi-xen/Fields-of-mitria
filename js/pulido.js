'use strict';
/* ===== Pulido: muebles, cuevas, fauna, criaturas y plazas con el mismo trazo que el puerto ===== */

/* ---- luz: degradado suave, sin anillos ---- */
const BAYR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
lightSprite = function (r, col) {
  return memo('lk' + r + col, () => {
    const c = mk(r * 2, r * 2), g = c.getContext('2d'), im = g.createImageData(r * 2, r * 2), v = C(col);
    for (let y = 0; y < r * 2; y++) for (let x = 0; x < r * 2; x++) { const d = Math.hypot(x - r + .5, y - r + .5) / r; if (d >= 1) continue; const a = Math.floor(Math.pow(1 - d, 1.25) * 22 + BAYR[(y & 3) * 4 + (x & 3)] / 16) / 22, i = (y * r * 2 + x) * 4; im.data[i] = v & 255; im.data[i + 1] = v >> 8 & 255; im.data[i + 2] = v >> 16 & 255; im.data[i + 3] = Math.min(255, a * 265); }
    g.putImageData(im, 0, 0); return c;
  });
};

/* ---- piezas de dibujo ---- */
const inkOf = c => mix(INK, C(c), .16);
// cristal de tres caras, con la punta fuera de eje; (x, y) es el centro de la base
function prisma(p, x, y, w, h, t, c) {
  const q = (a, b) => [x + t * a + b, y - h * a], l = sh(c, .42), d = sh(c, -.3);
  part(p, 0, 0, p.w, p.h, z => {
    const bl = [x - w, y], br = [x + w, y], sl = q(.74, -w * .92), sr = q(.74, w * .92), tp = q(1, 0), m0 = [x - w * .25, y], m1 = q(.68, -w * .22), k0 = [x + w * .4, y], k1 = q(.7, w * .42);
    z.poly([bl, sl, tp, sr, br], c); z.poly([bl, sl, tp, m1, m0], l); z.poly([k0, k1, tp, sr, br], d); z.line(m0[0], m0[1] - 2, m1[0], m1[1], sh(c, .7)); z.line(m1[0], m1[1], tp[0], tp[1] + 1, sh(c, .7));
    for (let j = 0; j < 4; j++) for (let i = -w; i <= w; i++) { const e = z.get(Math.floor(x + i), y - j); if (e) z.set(x + i, y - j, sh(e, -.12 - (3 - j) * .07)); }
  }, inkOf(c));
}
const roca = (p, x, y, rx, ry, c = '#7a7090') => part(p, 0, 0, p.w, p.h, q => { q.ell(x, y, rx, ry, c); q.line(x - rx * .3, y - ry * .5, x, y + ry * .3, sh(c, -.3)); });
// pelo: mechones en punta, de abajo arriba
function pelo(p, cx, cy, rx, ry, R4, o = {}) {
  const s = o.s || 5; let k = 0; p.ell(cx, cy, rx, ry, R4[1], 1);
  for (let y = cy + ry - 1; y >= cy - ry; y -= s - 1, k++) for (let x = cx - rx + (k & 1) * (s / 2); x <= cx + rx; x += s) {
    const u = (x - cx) / rx, v = (y - cy) / ry; if (u * u + v * v > 1.02) continue; const t = -u * .45 - v * .75, i = t > .4 ? 3 : t > -.25 ? 2 : 1, c = R4[i];
    p.poly([[x - s * .55, y - s * .8], [x + s * .55, y - s * .8], [x + (u > 0 ? 1 : -1), y + s * .7]], c); p.set(x + (u > 0 ? 1 : -1), y + s * .5, R4[i - 1]); p.line(x - s * .4, y - s * .6, x - s * .4, y - s * .2, R4[Math.min(3, i + 1)]);
  }
}
const FURW = ['#8fa4cc', '#b4c6e4', '#dde8f8', '#ffffff'].map(C);
function copa(p, cx, cy, rx, ry, R4, seed) { part(p, 0, 0, p.w, p.h, q => leafBall(q, cx, cy, rx, ry, R4, seed), mix(INK, R4[0], .3)); }
const florP = (p, x, y, k) => { p.rect(x - 1, y, 3, 1, k); p.rect(x, y - 1, 1, 3, k); p.set(x, y, '#e07a2a'); };

/* ---- muebles ---- */
Object.assign(OS, {
  ptree: o => {
    const p = new Pix(36, 48), c = o.c || '#f0a0b8', r = [sh(c, -.42), sh(c, -.17), C(c), sh(c, .5)], q = o.q || '#c85a7a';
    copa(p, 25, 13, 8, 6, r, 3); part(p, 0, 0, 36, 48, z => { z.line(17, 34, 15, 27, HW.b, 5); z.line(15, 27, 19, 20, HW.b, 4); z.line(19, 20, 25, 15, HW.b, 2); z.line(15, 26, 9, 20, HW.b, 3); z.line(15, 34, 13, 27, HW.l); z.line(13, 26, 17, 20, HW.l); z.line(17, 31, 18, 33, HW.d); });
    copa(p, 9, 17, 7, 5, r, 7); copa(p, 17, 9, 9, 7, r, 5); for (const [x, y] of [[13, 7], [20, 5], [18, 12], [6, 16], [11, 19], [28, 12], [24, 15]]) { p.set(x, y, '#fff4d8'); p.set(x + 1, y, '#ffd45a'); }
    part(p, 6, 31, 24, 16, z => { z.poly([[3, 4], [20, 4], [17, 14], [6, 14]], q); z.poly([[3, 4], [8, 4], [9, 14], [6, 14]], sh(q, .28)); z.poly([[17, 4], [20, 4], [17, 14], [14, 14]], sh(q, -.28)); z.rect(1, 1, 21, 4, q); z.rect(1, 1, 21, 1, sh(q, .5)); z.rect(1, 4, 21, 1, sh(q, -.32)); for (let x = 5; x < 18; x += 4) z.rect(x, 8, 2, 2, '#fff0dc'); }); p.ell(17.5, 32, 7, 1.2, '#5a3a30', 1); for (const [x, y] of [[4, 45], [31, 44]]) p.rect(x, y, 2, 1, c); return p;
  },
  sofa: o => {
    const p = new Pix(40, 36), c = o.c || '#e8b84c', d = sh(c, -.25), l = sh(c, .35), k = o.q || '#e8707a';
    part(p, 3, 0, 34, 24, q => { q.poly([[2, 22], [2, 7], [5, 3], [11, 1], [22, 1], [28, 3], [31, 7], [31, 22]], c); q.line(5, 4, 11, 2, l, 2); q.line(11, 2, 22, 2, l, 2); q.line(22, 2, 28, 4, l, 1); q.rect(28, 7, 3, 14, d); for (const [x, y] of [[8, 8], [16, 7], [25, 8], [12, 13], [21, 13]]) { q.set(x, y, INK); q.set(x - 1, y - 1, l); q.line(x - 2, y + 2, x, y + 1, d); q.line(x + 2, y + 2, x, y + 1, d); } });
    part(p, 5, 16, 30, 16, q => { for (const x of [1, 15]) { q.rect(x, 2, 14, 6, l); q.rect(x + 1, 1, 12, 1, sh(c, .55)); q.rect(x, 7, 14, 2, c); } q.rect(1, 9, 28, 5, d); q.rect(1, 9, 28, 1, sh(c, -.45)); for (let x = 3; x < 28; x += 3) q.rect(x, 13, 1, 1, c); }); p.rect(19, 18, 1, 7, sh(c, -.5));
    for (const x of [0, 30]) part(p, x, 10, 10, 23, q => { q.rect(2, 5, 6, 16, c); q.rect(2, 6, 2, 14, l); q.rect(7, 6, 1, 14, d); q.ell(4.5, 4.5, 3.6, 3.4, c); q.ell(4.5, 4.5, 1.6, 1.5, d, 1); q.set(4, 4, l); });
    part(p, 8, 9, 15, 14, q => { q.poly([[2, 4], [11, 2], [13, 10], [4, 12]], k); q.line(3, 4, 11, 2, sh(k, .45)); q.line(5, 6, 9, 9, '#fff0dc'); q.line(9, 5, 6, 10, '#fff0dc'); }); for (const x of [3, 31]) part(p, x, 31, 6, 5, q => q.rect(1, 1, 4, 3, HW.c)); return p;
  },
  armch: o => {
    const p = new Pix(28, 34), c = o.c || '#3f8a7a', d = sh(c, -.28), l = sh(c, .35);
    part(p, 0, 0, 28, 34, q => { q.poly([[2, 28], [1, 8], [3, 3], [8, 1], [13, 3], [14, 9], [13, 28]], c); q.line(2, 8, 4, 3, l, 2); q.line(4, 3, 9, 2, l, 2); q.rect(2, 9, 2, 18, l); q.poly([[10, 5], [13, 5], [13, 20], [10, 20]], d); }); for (const [x, y] of [[7, 8], [7, 14]]) { p.set(x, y, INK); p.set(x - 1, y - 1, l); }
    part(p, 7, 17, 20, 9, q => { q.rect(1, 1, 17, 4, l); q.rect(2, 1, 15, 1, sh(c, .55)); q.rect(1, 5, 17, 3, c); }); part(p, 7, 24, 20, 7, q => { q.rect(1, 1, 17, 5, d); q.rect(1, 1, 17, 1, sh(c, -.42)); });
    part(p, 5, 12, 20, 19, q => { q.poly([[2, 7], [2, 17], [14, 17], [14, 7]], c); q.rect(2, 7, 12, 1, sh(c, -.4)); q.rect(3, 10, 1, 6, l); q.rect(2, 2, 13, 5, c); q.rect(2, 2, 13, 2, l); q.ell(15.5, 4.5, 3, 3, c); q.ell(15.5, 4.5, 1.2, 1.2, d, 1); }); for (const x of [3, 20]) part(p, x, 29, 5, 5, q => q.rect(1, 1, 3, 3, HW.c)); return o.f ? p.flip() : p;
  },
  flamp: o => {
    const p = new Pix(24, 46), n = G.night > .3 || G.map && G.map.cave, c = o.c || '#d8a04a', s = n ? '#ffdf8a' : '#f8e6bc';
    part(p, 0, 0, 24, 46, q => { q.rect(11, 17, 2, 24, HW.a); q.rect(11, 17, 1, 24, HW.hi); for (const y of [22, 32]) q.ell(11.5, y, 2.4, 1.8, HW.l); q.ell(11.5, 42, 6.5, 2.6, HW.b); q.ell(11.5, 40, 4, 1.6, HW.l, 1); });
    part(p, 0, 0, 24, 22, q => { q.poly([[8, 2], [15, 2], [21, 15], [2, 15]], s); for (let i = 0; i < 6; i++) q.line(8.5 + i * 1.3, 3, 3 + i * 3.4, 15, i < 2 ? '#fffbe8' : sh(s, -.13 - i * .025)); q.rect(8, 1, 8, 2, c); q.rect(2, 15, 20, 2, c); q.rect(2, 15, 20, 1, sh(c, .4)); for (let x = 3; x < 21; x += 3) q.rect(x, 17, 1, 3, sh(c, x % 2 ? .1 : -.25)); }); p.line(17, 20, 17, 26, INK); p.rect(16, 26, 2, 2, c); return p;
  },
  rtable: o => {
    const p = new Pix(40, 38), c = o.c || '#2f7468', l = sh(c, .28), d = sh(c, -.3), cr = '#f4e2c0';
    part(p, 0, 0, 40, 38, q => { q.rect(17, 24, 5, 9, HW.b); q.rect(17, 24, 2, 9, HW.l); q.ell(19.5, 27, 4, 2, HW.a); q.line(17, 32, 9, 35, HW.b, 3); q.line(22, 32, 30, 35, HW.c, 3); q.rect(17, 32, 5, 4, HW.c); });
    part(p, 0, 0, 40, 34, q => { q.ell(19.5, 17, 18, 10.5, d, 1); for (let x = 2; x < 38; x++) { const u = (x - 19.5) / 18, e = 14 + Math.sqrt(Math.max(0, 1 - u * u)) * 10.5, y2 = e + 3 + Math.abs(Math.sin(x * .52)) * 2.4; for (let y = 14; y <= y2; y++) q.set(x, y, y > y2 - 2 ? cr : Math.sin(x * .52) > .5 ? d : u < -.45 ? l : sh(c, -.12)); } q.ell(19.5, 13, 18, 10.5, c, 1); }); for (let a = 0; a < 64; a++) { const t = a / 64 * TAU; p.set(19.5 + Math.cos(t) * 15.4, 13 + Math.sin(t) * 8.6, a % 4 < 2 ? cr : l); }
    if (o.k === 'te') {
      part(p, 11, 1, 19, 16, q => { q.line(13, 10, 16, 6, '#e8788c', 2); q.ell(8.5, 9, 5.4, 4.6, '#e8788c'); q.ell(8.5, 5, 3, 1.4, '#ffd0d6', 1); q.rect(8, 2, 2, 2, '#ffcf5a'); q.line(3, 7, 1, 9, '#c85a72'); q.line(1, 9, 3, 11, '#c85a72'); }); for (const x of [18, 21]) p.set(x, 10, '#fff0dc'); p.set(19, 11, '#ffcf5a');
      for (const [x, y] of [[5, 12], [27, 13]]) part(p, x - 2, y - 2, 13, 10, q => { q.ell(5, 6, 4.4, 1.8, '#dcd0e4', 1); q.rect(2, 2, 6, 4, '#fff8f0'); q.rect(3, 6, 4, 1, '#d8c8dc'); q.rect(3, 2, 4, 1, '#a8603a'); q.set(8, 3, '#fff8f0'); q.set(9, 4, '#fff8f0'); });
    } else { part(p, 11, 0, 18, 20, q => { q.poly([[4, 17], [13, 17], [11, 13], [6, 13]], '#d89a3a'); q.rect(4, 16, 10, 1, '#ffd87a'); q.ell(8.5, 8, 6.4, 6.4, '#8a78e0'); q.ell(8, 9, 3.6, 2.6, '#c8a8ff', 1); q.ell(6, 5, 1.6, 1.4, '#ffffff', 1); }); p.set(20, 9, '#fff'); p.set(23, 6, '#ffe08a'); } return p;
  },
  basket: () => {
    const p = new Pix(26, 26); part(p, 2, 1, 22, 18, q => { for (const [x, y, c] of [[15, 9, '#6a9ad4'], [6, 9, '#e8606e'], [11, 7, '#ffcf5a']]) part(q, x - 6, y - 6, 12, 12, z => { z.ell(5.5, 5.5, 4.4, 4.4, c); for (let i = 0; i < 3; i++) z.line(2 + i * 2, 3, 5 + i * 2, 8, sh(c, i ? -.2 : .4)); }); }); p.line(18, 1, 11, 11, HW.b); p.line(6, 1, 13, 10, HW.c); p.rect(18, 0, 2, 2, '#c8485a'); p.rect(5, 0, 2, 2, '#c8485a');
    part(p, 1, 11, 24, 14, q => { for (let y = 2; y < 12; y++) { const w = 10 - (y > 9 ? y - 9 : 0) - (y < 4 ? 0 : (y - 4) * .15); for (let x = Math.ceil(11.5 - w); x <= 11.5 + w; x++) { const a = (Math.floor(x / 3) + Math.floor(y / 3)) & 1, v = y % 3, u = x % 3; q.set(x, y, a ? (v === 0 ? '#f0c88c' : v === 2 ? '#a8703c' : '#d49a5c') : (u === 0 ? '#c88a50' : u === 2 ? '#8a5430' : '#b87840')); } } q.rect(1, 1, 22, 3, '#d8a060'); for (let x = 1; x < 23; x += 4) { q.rect(x, 1, 2, 1, '#ffe0a8'); q.rect(x + 2, 3, 2, 1, '#8a5430'); } }); p.line(23, 14, 24, 22, '#e8606e'); return p;
  },
  bed: () => {
    const p = new Pix(30, 52); part(p, 0, 0, 30, 20, q => { q.poly([[3, 18], [3, 7], [8, 3], [14, 1], [15, 1], [21, 3], [26, 7], [26, 18]], HW.a); q.line(4, 6, 9, 3, HW.hi); q.line(9, 3, 14, 1, HW.hi); q.line(15, 1, 20, 3, HW.l); q.line(20, 3, 25, 6, HW.l); for (const x of [9, 14, 20]) q.line(x, 5, x, 18, HW.b); q.rect(1, 5, 3, 14, HW.l); q.rect(26, 5, 3, 14, HW.b); q.ell(2, 4, 2, 2, '#e8b84c'); q.ell(27, 4, 2, 2, '#e8b84c'); }); stamp(p, 12, 5, MARK.luna, '#ffe08a');
    part(p, 1, 12, 28, 38, q => { q.poly([[2, 35], [2, 4], [4, 2], [23, 2], [25, 4], [25, 35]], '#fff4e6'); q.rect(24, 4, 2, 31, '#d8c4cc'); }); part(p, 5, 12, 20, 12, q => { q.poly([[2, 2], [17, 2], [18, 5], [17, 10], [2, 10], [1, 5]], '#ffffff'); q.line(2, 9, 17, 9, '#cfc4dc', 2); q.line(5, 5, 8, 6, '#e4dcec'); q.line(14, 5, 12, 6, '#e4dcec'); });
    const Q = ['#e8707e', '#f8d8b0', '#6fa8a0', '#f0b04a', '#a888cc']; part(p, 0, 23, 30, 26, q => { for (let y = 3; y < 24; y++) for (let x = 1; x < 29; x++) { const a = Math.floor((x - 1) / 7), b = Math.floor((y - 3) / 7), c = Q[(a * 2 + b * 3) % 5], u = (x - 1) % 7, v = (y - 3) % 7; let k = u === 0 || v === 0 ? sh(c, .4) : u === 6 || v === 6 ? sh(c, -.25) : C(c); if (u === 3 && v === 3) k = C('#fff4e0'); if (x > 25) k = sh(k, -.22); q.set(x, y, k); } q.rect(1, 1, 28, 4, '#fffaf0'); q.rect(1, 4, 28, 1, '#e0a8b4'); });
    part(p, 0, 41, 30, 11, q => { q.rect(2, 3, 26, 5, HW.a); q.rect(2, 3, 26, 1, HW.hi); q.rect(2, 7, 26, 1, HW.c); q.rect(1, 1, 4, 9, HW.l); q.rect(25, 1, 4, 9, HW.b); q.rect(1, 1, 4, 1, HW.hi); }); return p;
  },
  nightstand: () => {
    const p = new Pix(22, 40); part(p, 2, 19, 18, 21, q => { boards(q, 2, 4, 14, 13, HW.a, { s: 6, seed: 4 }); q.rect(2, 16, 3, 4, HW.c); q.rect(13, 16, 3, 4, HW.c); q.rect(1, 1, 16, 3, HW.l); q.rect(1, 1, 16, 1, HW.hi); q.rect(1, 4, 16, 1, HW.d); }); p.rect(5, 27, 12, 1, HW.d); p.rect(5, 33, 12, 1, HW.d); for (const y of [29, 35]) { p.rect(10, y, 2, 2, '#ffcf5a'); p.set(11, y + 1, '#c88a2a'); }
    part(p, 0, 0, 22, 22, q => { q.ell(10.5, 16, 3.6, 3.6, '#5f9aa8'); q.rect(8, 19, 6, 1, '#d8a04a'); q.rect(10, 11, 2, 2, '#d8a04a'); q.poly([[7, 1], [14, 1], [18, 11], [3, 11]], '#ffe2a0'); q.poly([[7, 1], [9, 1], [7, 11], [3, 11]], '#fff8dc'); q.poly([[13, 1], [14, 1], [18, 11], [15, 11]], '#e8b86a'); q.rect(3, 10, 16, 2, '#e8707e'); for (let x = 3; x < 19; x += 3) q.set(x, 11, '#fff0dc'); }); return p;
  },
});

/* ---- cuevas: cristales, hielo e iglús ---- */
Object.assign(OS, {
  crystals: o => { const p = new Pix(42, 52), c = o.c || '#f098c0', c2 = mix(C(c), C('#8ab8ff'), .28); prisma(p, 14, 44, 4, 27, -7, c2); prisma(p, 28, 44, 4, 24, 7, c2); prisma(p, 21, 45, 6, 42, 1, c); prisma(p, 10, 47, 3, 15, -5, c); prisma(p, 32, 47, 4, 17, 5, c); prisma(p, 17, 48, 3, 13, -2, sh(c, .16)); prisma(p, 26, 48, 3, 10, 3, sh(c, .16)); roca(p, 8, 47, 5, 3); roca(p, 34, 48, 5, 2.6); roca(p, 21, 48.5, 5, 2.4, '#8a80a0'); return p; },
  crystal: o => { const c = ['#8ac8ff', '#c08aff', '#ff9ad8', '#8affd8'][o.v % 4], p = new Pix(24, 28); prisma(p, 7, 23, 3, 13, -3, sh(c, -.08)); prisma(p, 17, 23, 3, 15, 3, sh(c, -.08)); prisma(p, 12, 24, 4, 22, 0, c); roca(p, 7, 24, 4, 2); roca(p, 17, 24.5, 4, 2); return p; },
  crystallamp: () => { const p = new Pix(22, 40); prisma(p, 7, 27, 3, 13, -3, '#d0a8ff'); prisma(p, 15, 27, 3, 12, 3, '#9a7af0'); prisma(p, 11, 28, 4, 25, 0, '#b48aff'); part(p, 0, 23, 22, 17, q => { q.poly([[4, 14], [6, 5], [15, 5], [17, 14]], '#8a80a0'); q.poly([[4, 14], [6, 5], [9, 5], [8, 14]], '#b0a8c0'); q.rect(3, 2, 16, 4, '#9a90b0'); q.rect(3, 2, 16, 1, '#d0c8dc'); q.rect(2, 13, 18, 3, '#6e6488'); q.rect(2, 13, 18, 1, '#a89cc0'); }); stamp(p, 9, 30, ['.#.', '###', '.#.'], '#ffe08a'); return p; },
  carambano: o => { const p = new Pix(34, 46), S = [[[8, 4, 21, -3], [26, 4, 17, 3], [17, 6, 38, 1]], [[30, 3, 12, 2], [12, 5, 27, -2], [23, 5, 34, 2]], [[7, 4, 15, -3], [26, 5, 30, 3], [17, 6, 25, 0]]][(o.v || 0) % 3]; S.forEach(([x, w, h, t], i) => prisma(p, x, 43, w, h, t, ['#6c9cd8', '#7ab4e4', '#8ed2f0'][i])); part(p, 0, 36, 34, 10, q => { for (const [x, r] of [[5, 4], [12, 4.4], [20, 5], [28, 4.4]]) q.ell(x, 6, r, 2.8, '#e4eefa'); }, '#3a4a80'); return p; },
  iglu: o => {
    const p = new Pix(76, 58), cx = 32, fl = o.c || '#e0566a';
    part(p, 0, 0, 76, 58, q => { for (let y = 8; y < 53; y++) for (let x = 2; x < 64; x++) { const v = (52 - y) / 43, hw = 29 * Math.sqrt(Math.max(0, 1 - v * v)), u = (x - cx) / (hw + .01); if (v > 1 || Math.abs(u) > 1) continue; const an = Math.asin(v) / (Math.PI / 2) * 6.2, r = Math.floor(an), f = an % 1, n = Math.max(2, 7 - r), g = Math.asin(u) / Math.PI * n + (r & 1) * .5 + 9, fr = g % 1, h = hash(Math.floor(g), r, 91); let c = u > .62 ? '#a9bfe0' : u > .25 ? '#cbdaf0' : u < -.35 && v > .3 ? '#ffffff' : '#e8f1fc'; c = sh(c, (h - .5) * .12); if (f < .13 || fr < .07) c = u > .4 ? C('#7f97c4') : C('#a4b8dc'); else if (f > .82) c = sh(c, .35); q.set(x, y, c); } }, ICEINK);
    part(p, 34, 24, 42, 34, q => { for (let y = 2; y < 31; y++) for (let x = 2; x < 38; x++) { const dx = x - 19, dy = Math.min(0, y - 18), d = Math.hypot(dx, dy); if (d > 16.4) continue; const b = y >= 18 ? 7 + Math.floor((y - 18) / 6) : Math.floor((Math.atan2(dy, dx) + Math.PI) / Math.PI * 7); let c = b % 2 ? '#dbe7f7' : '#f4f9ff'; if (dx > 8) c = sh(c, -.18); if (d > 14.6) c = sh(c, .3); q.set(x, y, c); } }, ICEINK);
    p.ell(53, 43, 11, 11.5, ICEINK, 1); p.rect(42, 43, 23, 11, ICEINK); p.ell(53, 43.6, 9.6, 10, '#e88a3a', 1); p.rect(43.5, 43, 20, 11, '#e88a3a'); p.ell(53, 46, 7, 8, '#ffb858', 1); p.ell(53, 49, 4.5, 5.5, '#ffe49a', 1); p.rect(44, 52, 19, 2, '#a85a3a'); part(p, 42, 31, 24, 14, q => { q.poly([[2, 12], [2, 5], [7, 2], [16, 2], [21, 5], [21, 12], [17, 7], [6, 7]], fl); q.line(3, 9, 7, 5, sh(fl, .4)); for (const x of [4, 9, 14, 19]) q.rect(x, 5, 1, 2, '#fff0dc'); }, ICEINK);
    part(p, 0, 48, 76, 10, q => { for (const [x, y, r] of [[6, 5, 6], [16, 6, 6], [27, 6, 7], [37, 6, 5], [70, 6, 5]]) q.ell(x, y, r, 3, '#f4f9ff'); }, '#8fa6d0'); part(p, 17, 0, 24, 18, q => { q.rect(6, 1, 2, 16, HW.a); q.rect(6, 1, 1, 16, HW.hi); q.poly([[8, 2], [15, 3], [20, 1], [19, 6], [20, 10], [14, 9], [8, 10]], fl); q.line(8, 2, 14, 3, sh(fl, .4)); q.ell(13, 6, 1.6, 1.6, '#fff4dc', 1); }); return p;
  },
  reyp: o => {
    const p = new Pix(46, 58), f = o.f || 0; part(p, 2, 24, 42, 33, q => { q.poly([[12, 2], [29, 2], [38, 30], [3, 30]], '#c0405a'); q.poly([[12, 2], [16, 2], [10, 30], [3, 30]], '#e8707e'); q.rect(3, 28, 36, 4, '#fff4e4'); for (let x = 5; x < 38; x += 5) q.rect(x, 29, 2, 2, INK); }); for (const x of [13, 24]) part(p, x, 52, 10, 6, q => q.ell(4.5, 2.5, 3.6, 2, '#f8a83a'));
    part(p, 7, 12, 32, 44, q => { q.ell(15.5, 26, 12, 15, PEP.a); q.ell(15.5, 28, 9, 12.4, '#fdfaf4', 1); q.ell(18, 32, 5, 8, '#e8e2ec', 1); }); part(p, 9, 6, 28, 24, q => { q.ell(13.5, 12, 11, 9.4, PEP.a); q.ell(9, 13, 4.6, 5, '#fdfaf4', 1); q.ell(18, 13, 4.6, 5, '#fdfaf4', 1); q.rect(3, 14, 2, 4, '#ffc24a'); q.rect(23, 14, 2, 4, '#ffc24a'); }); for (const x of [18, 26]) { if (f) p.rect(x - 1, 19, 4, 1, INK); else { p.rect(x, 17, 2, 4, INK); p.set(x, 17, '#fff'); } } part(p, 18, 20, 11, 8, q => { q.poly([[1, 1], [9, 1], [5, 6]], '#f8a83a'); q.line(2, 3, 8, 3, '#c86a2a'); }); p.rect(15, 22, 2, 1, '#ffb0b8'); p.rect(30, 22, 2, 1, '#ffb0b8');
    part(p, 10, 0, 27, 14, q => { q.poly([[3, 11], [1, 2], [7, 6], [12.5, 1], [18, 6], [24, 2], [22, 11]], '#f4bc3a'); q.rect(3, 9, 20, 3, '#d8922a'); q.rect(3, 9, 20, 1, '#ffe08a'); q.rect(12, 9, 2, 2, '#e0384a'); q.rect(6, 10, 2, 1, '#6ac8e8'); q.rect(18, 10, 2, 1, '#6ac8e8'); }); part(p, 8, 28, 30, 7, q => { q.poly([[2, 1], [27, 1], [24, 5], [5, 5]], '#fff4e4'); for (const x of [6, 12, 18, 23]) q.rect(x, 3, 1, 2, INK); }); part(p, 36, 18, 8, 38, q => { q.rect(3, 6, 2, 30, '#d8a03a'); q.rect(3, 6, 1, 30, '#ffe08a'); q.ell(3.5, 4, 2.6, 2.6, '#6ac8e8'); }); return p;
  },
  mnieve: () => {
    const p = new Pix(34, 46); part(p, 0, 0, 34, 46, q => { q.line(8, 28, 2, 22, HW.b); q.line(4, 24, 1, 25, HW.b); q.line(25, 28, 31, 21, HW.b); q.line(29, 23, 32, 24, HW.b); }); part(p, 5, 24, 24, 21, q => { q.ell(11.5, 10, 10, 9, '#f2f7ff'); q.ell(11, 17, 9, 2, '#a9bfe0', 1); }, ICEINK); part(p, 7, 10, 20, 19, q => q.ell(9.5, 9, 7.6, 7.4, '#fbfdff'), ICEINK);
    part(p, 7, 0, 20, 14, q => { q.rect(1, 9, 18, 3, '#4a3c58'); q.rect(1, 9, 18, 1, '#7a6a8c'); q.poly([[5, 9], [4, 2], [15, 1], [15, 9]], '#4a3c58'); q.rect(5, 3, 2, 5, '#7a6a8c'); q.rect(5, 7, 10, 2, '#e8606e'); q.rect(12, 4, 2, 4, '#ffcf5a'); }); p.rect(13, 17, 2, 2, INK); p.rect(19, 17, 2, 2, INK); p.set(13, 17, '#fff'); p.set(19, 17, '#fff'); part(p, 14, 18, 14, 6, q => { q.poly([[2, 1], [2, 4], [11, 3]], '#ff8f3a'); q.set(3, 2, '#ffc88a'); }); for (const [x, y] of [[12, 23], [14, 24], [18, 24]]) p.set(x, y, INK);
    part(p, 7, 23, 21, 16, q => { q.rect(1, 2, 18, 4, '#e8606e'); q.rect(1, 2, 18, 1, '#ff9a9a'); q.rect(12, 5, 5, 9, '#d04a5c'); for (const x of [4, 9, 14]) q.rect(x, 2, 2, 4, '#ffe4c0'); q.rect(12, 9, 5, 2, '#ffe4c0'); }); for (const y of [33, 38]) p.rect(15, y, 2, 2, INK); return p;
  },
  farolh: () => { const p = new Pix(26, 50); part(p, 0, 0, 26, 50, q => { q.poly([[5, 47], [6, 8], [9, 4], [11, 8], [12, 47]], '#9cc4e8'); q.poly([[5, 47], [6, 8], [9, 4], [8, 47]], '#e4f4ff'); for (const y of [16, 28, 38]) q.line(6, y, 11, y + 2, '#6c94c8'); q.line(10, 11, 19, 9, HW.b, 2); q.ell(8.5, 47, 7, 2, '#f4f9ff'); }, ICEINK); part(p, 13, 9, 13, 20, q => { q.rect(6, 1, 1, 3, IRON.b); q.poly([[6, 3], [11, 7], [2, 7]], '#c8485a'); q.rect(3, 8, 7, 7, '#ffd070'); q.rect(5, 9, 3, 5, '#fff6c8'); q.rect(2, 15, 9, 2, '#c8485a'); q.rect(6, 17, 1, 2, '#ffcf5a'); }); return p; },
});
DKEY.farolh = () => ''; LIGHTS.farolh = [58, '#ffcf90']; LIGHTS.iglu = [42, '#e89a58']; GROTS.g_ping.ob.forEach(q => { if (q[0] === 'clamp') q[0] = 'farolh'; });

/* ---- criaturas y rarezas ---- */
Object.assign(OS, {
  yeti: o => {
    const p = new Pix(62, 64); for (const x of [19, 42]) part(p, x - 11, 51, 22, 13, q => { q.ell(10, 6, 9, 5, '#8fa4cc'); for (const i of [4, 9, 14]) q.rect(i, 8, 3, 3, '#5f7cb0'); }, ICEINK); part(p, 0, 22, 62, 38, q => { pelo(q, 8, 15, 7, 14, FURW); pelo(q, 53, 15, 7, 14, FURW); q.ell(7, 30, 5, 4, '#7d98cc'); q.ell(54, 30, 5, 4, '#7d98cc'); }, ICEINK);
    part(p, 0, 0, 62, 64, q => { pelo(q, 30.5, 39, 20, 18, FURW, { s: 6 }); }, ICEINK); part(p, 0, 0, 62, 40, q => { for (const f of [-1, 1]) { q.poly([[30.5 + f * 11, 9], [30.5 + f * 19, 5], [30.5 + f * 20, 0], [30.5 + f * 23, 7], [30.5 + f * 15, 15]], '#d8b890'); q.line(30.5 + f * 13, 9, 30.5 + f * 19, 6, '#f8e4c0'); } }); part(p, 0, 0, 62, 40, q => { pelo(q, 30.5, 17, 15, 14, FURW); for (const x of [26, 30, 34]) q.poly([[x - 3, 6], [x + 3, 6], [x + 1, 0]], '#ffffff'); }, ICEINK);
    part(p, 18, 10, 26, 19, q => { q.ell(12.5, 9, 10.5, 7.5, '#8db4e0'); }, '#5a78b0'); for (const [x, f] of [[24, 1], [36, -1]]) { if (o.f) p.rect(x - 1, 18, 5, 1, INK); else { p.ell(x + 1, 17.5, 2.6, 3, '#ffffff', 1); p.rect(x + 1, 17, 2, 3, INK); p.set(x + 1, 17, '#ffffff'); } p.line(x - 1, 13 - (f > 0 ? 0 : 1), x + 3, 12 + (f > 0 ? 0 : 1), '#dde8f8', 2); } p.ell(30.5, 20, 2, 1.3, '#4a5e98', 1); p.line(26, 24, 35, 24, ICEINK); p.set(25, 23, ICEINK); p.set(36, 23, ICEINK); p.rect(27, 25, 2, 2, '#ffffff'); p.rect(33, 25, 2, 2, '#ffffff'); p.rect(21, 22, 3, 2, '#e8a0b8'); p.rect(38, 22, 3, 2, '#e8a0b8');
    part(p, 12, 28, 38, 22, q => { q.poly([[2, 2], [10, 4], [27, 4], [35, 2], [35, 7], [27, 10], [10, 10], [2, 7]], '#e0566a'); q.line(3, 3, 11, 5, '#ff929a'); q.line(11, 5, 27, 5, '#ff929a'); q.poly([[24, 8], [31, 7], [32, 19], [25, 20]], '#d04a60'); for (const x of [6, 13, 20]) q.rect(x, 4, 3, 6, '#ffe4c0'); q.rect(25, 13, 7, 3, '#ffe4c0'); for (const x of [25, 28, 31]) q.rect(x, 19, 1, 2, '#e0566a'); }); return p;
  },
  skullr: () => {
    const p = new Pix(86, 78), c = '#e2d2bc', l = '#f8ecd6', d = '#b49c98', e = '#8c7484';
    part(p, 0, 0, 86, 78, q => { q.poly([[17, 44], [25, 74], [63, 74], [69, 44]], d); q.ell(43, 31, 38, 28, c); for (let y = 2; y < 62; y++) for (let x = 3; x < 84; x++) if (q.get(x, y)) { const u = (x - 43) / 38, v = (y - 31) / 28, k = u * .7 + v * .7 + (noise(x / 7, y / 7, 12) - .5) * .25; q.set(x, y, k < -.55 ? l : k > .62 ? e : k > .3 ? d : c); } q.ell(14, 47, 9, 7, c); q.ell(72, 47, 9, 7, d); q.rect(22, 50, 42, 18, c); q.rect(58, 50, 6, 18, d); });
    for (const [x, y, rx, ry] of [[25, 35, 12, 12], [60, 35, 11.5, 11.5]]) { p.ell(x, y - 1, rx + 2.4, ry + 2, e, 1); p.ell(x, y + 1, rx + 1.4, ry + 1, l, 1); p.ell(x, y, rx, ry, '#2a1830', 1); p.ell(x + 1, y + 3, rx - 4, ry - 5, '#402450', 1); } for (const [x, y] of [[26, 36], [60, 36]]) { p.rect(x, y, 3, 3, '#7af0c8'); p.set(x + 1, y + 1, '#f0fff8'); }
    part(p, 34, 41, 18, 16, q => { q.poly([[8, 1], [2, 11], [5, 14], [8, 11], [12, 14], [15, 11], [9, 1]], '#2a1830'); }, e);
    p.poly([[42, 77], [42, 66], [46, 61], [55, 61], [60, 66], [60, 77]], '#1c0f24'); p.poly([[45, 77], [46, 68], [51, 64], [56, 68], [57, 77]], '#402450');
    for (const [x, h] of [[20, 12], [27, 14], [34, 13], [60, 12]]) part(p, x, 60, 9, 18, q => { q.rect(1, 1, 7, h, l); q.rect(6, 2, 2, h - 1, d); q.rect(2, h, 5, 2, d); q.rect(2, 2, 2, 4, '#fffaf0'); }); part(p, 44, 58, 16, 9, q => { q.rect(1, 1, 6, 6, l); q.rect(9, 1, 6, 4, l); q.rect(5, 2, 2, 5, d); });
    for (const L of [[[50, 5], [47, 11], [51, 15], [48, 21], [50, 25]], [[51, 15], [57, 18]], [[13, 23], [17, 26], [14, 29]]]) for (let i = 1; i < L.length; i++) p.line(...L[i - 1], ...L[i], e);
    part(p, 0, 0, 86, 60, q => { for (let i = 0; i < 26; i++) { const x = 14 + hash(i, 1, 5) * 34, y = 4 + Math.pow(Math.abs(x - 36) / 26, 2) * 14 + hash(i, 2, 5) * 6; q.ell(x, y, 3.6, 2.4, i % 3 ? '#4f9a68' : '#6cb878', 1); } for (const [x, n] of [[17, 12], [22, 7], [44, 6]]) for (let j = 0; j < n; j += 2) q.rect(x + (j & 2 ? 1 : 0), 14 + j, 2, 2, '#4f9a68'); }, '#1f4a40'); for (const [x, y, k] of [[27, 6, '#ff9ab8'], [35, 4, '#ffe08a'], [20, 11, '#ffffff']]) florP(p, x, y, k); return p;
  },
  tronco: o => {
    const p = new Pix(116, 132), L = rampOf(LEAF.oak[o.sea || 0]), B = '#8a5a3c', bl = sh(B, .3), bd = sh(B, -.3), bk = sh(B, -.5), cx = 58, dx = 66;
    part(p, 0, 0, 116, 132, q => {
      for (let y = 50; y < 128; y++) { const t = (y - 50) / 78, h = 25 + Math.pow(t, 5) * 17 - Math.sin(t * 3) * 2; for (let x = Math.round(cx - h); x <= cx + h; x++) { const u = (x - cx) / h, w = x + Math.sin(y * .09 + x * .05) * 3.4, s = ((w % 8) + 8) % 8, i = Math.floor(w / 8), g = hash(i, y >> 4, 5) < .3 && (y & 15) < 2; q.set(x, y, s < 1 || g ? bk : s < 2.4 ? (u > .45 ? B : bl) : s > 6 ? bd : u > .55 ? bd : u < -.6 ? sh(B, .12) : B); } }
      for (const [x, y, x2, r] of [[20, 124, 32, 7], [96, 124, 84, 7], [40, 127, 46, 5]]) { q.poly([[x - r, 128], [x, y - 3], [x2, y - 12], [x2, 128]], B); q.line(x, y - 2, x2, y - 11, bl); q.line(x + 2, y + 1, x2, y - 6, bd); }
    });
    for (const [x, y, w, h] of [[31, 52, 40, 30], [86, 54, 42, 30]]) part(p, 0, 0, 116, 132, q => canopy(q, x, y - h, h + 8, f => w / 2 * Math.sqrt(Math.max(.2, Math.sin((f * .86 + .14) * Math.PI))) + 5, L)); part(p, 0, 0, 116, 132, q => canopy(q, cx, 6, 53, f => 36 * Math.pow(Math.max(.02, Math.sin((f * .9 + .005) * Math.PI)), .55) + 4, L));
    // la puerta queda justo donde se entra
    part(p, dx - 15, 88, 30, 42, q => { q.ell(14.5, 14, 13, 13, '#a89cac'); q.rect(1, 14, 28, 26, '#a89cac'); for (let y = 14; y < 40; y += 6) { q.rect(1, y, 4, 1, '#6e6480'); q.rect(25, y + 2, 4, 1, '#6e6480'); } for (let a = 0; a < 7; a++) { const u = Math.cos(-a / 6 * Math.PI), v = Math.sin(-a / 6 * Math.PI); q.line(14.5 + u * 10, 14 + v * 10, 14.5 + u * 13, 14 + v * 13, '#6e6480'); } q.ell(14.5, 14, 9.6, 9.6, INK, 1); q.rect(5, 14, 20, 26, INK); });
    for (let y = 94; y < 128; y++) for (let x = dx - 8; x <= dx + 8; x++) { const v = y - 102; if (v < 0 && Math.hypot(x - dx, v) > 8.4) continue; const s = (x - dx + 8) % 4; p.set(x, y, s === 0 ? '#7a3428' : s === 1 ? '#d8684a' : '#b84c3a'); } for (const y of [104, 118]) { p.rect(dx - 8, y, 11, 2, IRON.b); p.set(dx + 1, y, IRON.hi); } p.ell(dx, 100, 3, 3, INK, 1); p.ell(dx, 100, 2, 2, '#ffe08a', 1); p.rect(dx + 5, 112, 2, 2, '#ffcf5a'); part(p, dx - 12, 126, 25, 6, q => { q.rect(1, 1, 22, 4, '#c8bcc8'); q.rect(1, 1, 22, 1, '#ece2ea'); });
    part(p, 33, 74, 18, 18, q => { q.ell(8.5, 8.5, 7.5, 7.5, HW.l); }); p.ell(41.5, 82.5, 5.6, 5.6, INK, 1); p.ell(41.5, 82.5, 4.8, 4.8, '#ffd870', 1); p.ell(40, 81, 2, 2, '#fff6c8', 1); p.rect(41, 77, 1, 11, HW.c); p.rect(36, 82, 11, 1, HW.c); part(p, 34, 90, 17, 7, q => { q.rect(1, 3, 15, 3, HW.a); for (let i = 0; i < 5; i++) q.rect(2 + i * 3, 1, 2, 2, ['#ff8ab0', '#ffd45a'][i & 1]); });
    part(p, 82, 92, 14, 22, q => { q.line(1, 3, 8, 2, IRON.a, 2); q.rect(8, 3, 1, 4, IRON.b); q.poly([[8, 6], [12, 10], [4, 10]], IRON.a); q.rect(5, 10, 7, 7, '#ffd870'); q.rect(7, 11, 3, 5, '#fff6c8'); q.rect(4, 17, 9, 2, IRON.a); }); for (const [x, y, r] of [[26, 116, 5], [21, 121, 4], [30, 122, 3]]) part(p, x - 7, y - 6, 15, 13, q => { q.rect(6, 5, 3, 6, '#f8ecd8'); q.ell(7, 5, r, r * .7, '#e0566a'); q.set(6, 3, '#fff'); q.set(9, 4, '#fff'); }); return p;
  },
  gseta: o => {
    const p = new Pix(54, 62), c = o.c || '#d85a7a'; part(p, 0, 0, 54, 62, q => { q.poly([[19, 58], [21, 30], [32, 30], [35, 58]], '#f6e8d0'); q.poly([[19, 58], [21, 30], [24, 30], [23, 58]], '#fffaf0'); q.poly([[30, 30], [32, 30], [35, 58], [31, 58]], '#cdb49c'); q.ell(27, 57, 9, 3, '#e4d0b8'); q.line(26, 44, 25, 52, '#d8c4ac'); });
    part(p, 0, 0, 54, 46, q => { q.ell(26.5, 32, 21, 5, '#c89a90', 1); for (let i = -9; i < 10; i++) q.line(26.5 + i * 2.2, 30, 26.5 + i * 1.1, 36, i & 1 ? '#f0d4c0' : '#a8786e'); for (let y = 3; y < 33; y++) for (let x = 1; x < 53; x++) { const v = (31 - y) / 28, hw = 25 * Math.pow(Math.max(0, 1 - v * v), .42), u = (x - 26.5) / (hw + .01); if (Math.abs(u) > 1) continue; const k = u * .7 - v * .55; q.set(x, y, k > .5 ? sh(c, -.32) : k > .2 ? sh(c, -.14) : k < -.55 ? sh(c, .32) : c); } }); for (const [x, y, r] of [[17, 13, 4.6], [33, 10, 3.4], [42, 22, 4], [27, 22, 3], [9, 24, 3], [35, 27, 2]]) { p.ell(x, y + 1, r, r * .8, sh(c, -.4), 1); p.ell(x, y, r, r * .78, '#fff4e0', 1); } part(p, 20, 34, 15, 6, q => q.poly([[1, 1], [13, 1], [11, 4], [7, 3], [3, 4]], '#fff4e0'), '#a8786e'); return p;
  },
  monol: o => { const p = new Pix(30, 58), c = '#8c84a8', g = o.on ? '#9af4ff' : '#4c4468'; part(p, 0, 0, 30, 58, q => { q.poly([[6, 54], [4, 16], [10, 3], [20, 7], [25, 18], [24, 54]], c); q.poly([[6, 54], [4, 16], [10, 3], [12, 18], [12, 54]], sh(c, .28)); q.poly([[20, 7], [25, 18], [24, 54], [19, 54], [20, 20]], sh(c, -.3)); q.line(17, 7, 14, 14, sh(c, -.4)); q.line(8, 40, 11, 46, sh(c, -.25)); for (const [x, y] of [[6, 52], [13, 54], [22, 53]]) q.ell(x, y, 5, 2.4, '#4f9a68'); }); stamp(p, 12, 17, MARK.ojo, g); stamp(p, 13, 27, MARK.luna, g); stamp(p, 12, 36, MARK.pino, g); return p; },
  gnomo: o => { const p = new Pix(22, 32), c = ['#e0485a', '#4a80d8', '#e0a02e', '#8a5ad0', '#3fa86a'][(o.n || 0) % 5]; part(p, 3, 18, 16, 14, q => { q.ell(7.5, 6, 6, 5, '#5a7aa8'); q.rect(2, 7, 12, 2, HW.c); q.rect(7, 7, 2, 2, '#ffcf5a'); q.rect(3, 10, 4, 3, HW.d); q.rect(9, 10, 4, 3, HW.d); }); part(p, 2, 10, 18, 17, q => { q.ell(8.5, 6, 5.4, 4.6, '#ffd2a8'); q.poly([[2, 6], [14, 6], [13, 11], [8, 16], [3, 11]], '#fff8ee'); q.line(5, 9, 7, 13, '#d8c8d4'); q.line(11, 9, 10, 12, '#d8c8d4'); }); p.rect(8, 15, 2, 2, INK); p.rect(13, 15, 2, 2, INK); p.ell(11, 18, 1.8, 1.5, '#f09a88', 1); part(p, 1, 0, 20, 16, q => { q.poly([[2, 13], [6, 6], [13, 1], [14, 3], [13, 6], [17, 13]], c); q.poly([[2, 13], [6, 6], [13, 1], [8, 13]], sh(c, .28)); q.rect(1, 12, 17, 2, sh(c, -.3)); }); return p; },
});
TALL.add('tronco'); LIGHTS.tronco = [70, '#ffc870']; LIGHTS.fountain = [72, '#ffd890'];

/* ---- fauna: cada animal con su silueta y sus piezas perfiladas ---- */
Object.assign(FAUZ, { zorro: [40, 30], liebre: [30, 30], ping: [28, 32], pingu: [24, 26], foca: [40, 26], perro: [38, 30], patin: [32, 28], ardilla: [32, 30] });
const ojoP = (p, x, y) => { p.rect(x, y, 2, 3, INK); p.set(x, y, '#ffffff'); };
const PEP = { hi: '#6a7aa0', a: '#3c4766', b: '#262e48' };
Object.assign(FAU, {
  ping(p, f, s, c) {
    if (s) { part(p, 0, 12, 28, 18, q => { q.poly([[1, 7], [6, 4], [6, 12], [1, 12]], '#f0a030'); q.ell(13, 9, 10, 6, PEP.a); q.ell(13, 12, 9, 3.4, '#fdfaf4', 1); q.ell(21, 7, 4.6, 4.6, PEP.a); q.rect(24, 7, 3, 2, '#f8a83a'); }); part(p, 6, 16, 12, 8, q => q.poly([[2, 1], [10, 3], [3, 6]], PEP.b)); p.rect(21, 17, 2, 2, '#fff'); p.set(22, 17, INK); return; }
    for (const [x, i] of [[8, 0], [15, 1]]) part(p, x - 1, 26 - (i === f ? 1 : 0), 7, 5, q => q.rect(1, 1, 5, 3, '#f8a83a')); part(p, 0, 9 - f, 28, 22, q => { q.poly([[6, 5], [2, 12 - f * 2], [4, 14], [8, 11]], PEP.b); }); part(p, 0, 0, 28, 32, q => { q.ell(13.5, 18, 8, 10, PEP.a); q.ell(15, 20, 5.6, 7.6, '#fdfaf4', 1); q.ell(17, 22, 3, 5, '#e4e0ec', 1); q.ell(14, 9, 7, 6.4, PEP.a); q.line(9, 5, 13, 3, PEP.hi, 2); q.ell(17.5, 10, 4, 4, '#fdfaf4', 1); q.rect(11, 12, 3, 3, '#ffc24a'); }); part(p, 18, 9, 9, 6, q => { q.poly([[1, 1], [7, 2], [1, 4]], '#f8a83a'); }); ojoP(p, 16, 8); part(p, 5, 14 - (f ? 1 : 0), 8, 13, q => q.poly([[2, 1], [6, 2], [4, 11], [1, 8]], PEP.b));
    if (c) part(p, 5, 13, 19, 12, q => { q.rect(1, 1, 16, 3, c); q.rect(1, 1, 16, 1, sh(c, .4)); q.rect(4, 4, 4, 6, sh(c, -.18)); q.rect(4, 7, 4, 1, '#fff0dc'); });
  },
  pingu(p, f) { for (const [x, i] of [[7, 0], [13, 1]]) part(p, x - 1, 21 - (i === f ? 1 : 0), 6, 4, q => q.rect(1, 1, 4, 2, '#f8a83a')); part(p, 0, 0, 24, 26, q => { q.ell(11.5, 16, 7.4, 6.6, '#b8c4dc'); q.ell(13, 17, 4.8, 4.8, '#f8f8ff', 1); q.ell(11.5, 7.5, 6.4, 5.8, '#525e80'); q.ell(14.5, 8.5, 3.8, 3.8, '#fdfaf4', 1); }); part(p, 15, 8, 8, 5, q => q.poly([[1, 1], [6, 2], [1, 3]], '#f8a83a')); ojoP(p, 13, 6); p.rect(12, 10, 2, 1, '#ffb0b8'); part(p, 4, 13 - f, 7, 9, q => q.poly([[2, 1], [5, 2], [3, 7], [1, 5]], '#8a9abc')); },
  foca(p, f) {
    const c = '#a4b2cc'; part(p, 0, 12, 14, 13, q => { q.poly([[10, 7], [2, 1 + f], [1, 6], [5, 8], [1, 11], [10, 10]], '#7f90b0'); }); part(p, 0, 0, 40, 26, q => { q.ell(17, 17, 13, 6.6, c); q.ell(18, 21, 12, 2.8, '#dfe6f2', 1); q.ell(27, 13, 7, 7, c); q.ell(28, 18, 5.4, 4, '#dfe6f2', 1); q.ell(30, 9 - f, 7.2, 6.6, c); q.ell(33, 12 - f, 4.4, 3, '#eef2fa', 1); }); for (const [x, y] of [[10, 14], [14, 12], [18, 15], [13, 17], [22, 12], [26, 5]]) p.rect(x, y, 2, 1, '#7484a4');
    p.rect(29, 7 - f, 3, 4, INK); p.set(29, 7 - f, '#fff'); p.set(30, 9 - f, '#8aa0d0'); p.rect(34, 10 - f, 3, 2, INK); p.line(33, 14 - f, 35, 13 - f, '#6a7898'); p.set(32, 13 - f, '#6a7898'); p.rect(28, 12 - f, 2, 1, '#ffb0b8'); part(p, 18, 17, 13, 9, q => q.poly([[2, 1], [7, 1], [11 - f * 2, 6], [3, 7]], '#7f90b0'));
  },
  zorro(p, f) {
    const w = '#f6f9ff', s = '#c6d3ec', d = '#7d8db4'; part(p, 0, 2 - f, 17, 24, q => { q.poly([[14, 19], [6, 17], [1, 10], [3, 3], [7, 1], [11, 6], [14, 13]], w); q.poly([[14, 19], [6, 17], [3, 12], [9, 13], [14, 15]], s); q.poly([[1, 9], [3, 3], [7, 1], [9, 4], [6, 6], [5, 9], [3, 8]], '#93a8d4'); }); for (const [x, i] of [[14, 1], [25, 0]]) part(p, x - 1, 20, 6, 10, q => { q.rect(1, 1, 3, 7 - (i === f ? 1 : 0), s); q.rect(1, 5, 3, 3 - (i === f ? 1 : 0), d); });
    part(p, 7, 10, 26, 16, q => { q.ell(6, 7, 5, 5, w); q.ell(13, 7, 10, 4.6, w); q.ell(13, 10, 9, 2, s, 1); q.poly([[17, 3], [24, 4], [23, 13], [20, 10], [18, 13], [16, 8]], '#ffffff'); }); for (const [x, i] of [[11, 0], [28, 1]]) part(p, x - 1, 19, 6, 11, q => { q.rect(1, 1, 3, 8 - (i === f ? 1 : 0), w); q.rect(1, 6, 3, 3 - (i === f ? 1 : 0), d); });
    part(p, 18, 0, 22, 20, q => { q.poly([[3, 9], [3, 1], [9, 6]], w); q.poly([[4, 7], [4, 3], [7, 6]], '#e8a0b0'); q.poly([[10, 6], [14, 0], [15, 8]], w); q.poly([[12, 6], [14, 2], [14, 7]], '#e8a0b0'); q.ell(9, 10, 6.6, 5, w); q.poly([[11, 8], [20, 12], [18, 14], [9, 15]], w); q.poly([[2, 10], [0, 14], [6, 15]], w); q.poly([[4, 13], [17, 14], [10, 16]], s); }); ojoP(p, 28, 8); p.rect(37, 11, 2, 2, INK); p.rect(27, 12, 2, 1, '#ffb8c0');
  },
  liebre(p, f) {
    const y = -f * 2 + 2, w = '#f4f2f8', s = '#c8c6dc'; part(p, 0, 13 + y, 10, 10, q => q.ell(4.5, 4.5, 3.4, 3.4, '#ffffff')); part(p, 0, y, 30, 26, q => { q.poly([[17, 11], [13, 6], [13, 2], [16, 1], [19, 5], [20, 11]], s); q.line(15, 4, 18, 10, '#e8a0b4'); }); part(p, 3, 9 + y, 23, 18, q => { q.ell(9, 9, 7.6, 7, w); q.ell(14, 10, 6, 5.4, w); q.ell(11, 14, 7, 2, s, 1); q.rect(15, 13, 4, 3, w); }); part(p, 0, y, 30, 24, q => { q.poly([[20, 10], [19, 4], [21, 1], [24, 2], [24, 10]], w); q.line(22, 4, 22, 9, '#f0a8b8', 1); q.rect(20, 1, 4, 2, '#6a6484'); q.ell(21.5, 13, 6.2, 5.2, w); q.ell(23, 16, 4, 2, '#ffffff', 1); }); ojoP(p, 22, 11 + y); p.rect(27, 13 + y, 2, 1, '#f08aa0'); p.rect(20, 15 + y, 2, 1, '#ffb8c0');
    p.line(7, 16 + y, 11, 14 + y, s); p.line(11, 14 + y, 15, 17 + y, s); p.line(15, 17 + y, 14, 21 + y, s); part(p, 7, 21 + y + f, 12, 6, q => { q.ell(5, 2.6, 4, 1.8, '#ffffff'); });
  },
  perro(p, f, s, c = '#c98c54') {
    const d = sh(c, -.3), cr = '#fff2dc'; part(p, 0, 3, 12, 16, q => { q.line(9, 13, 4, 8, c, 3); q.line(4, 8, 3 + f * 2, 3, c, 3); q.rect(2 + f * 2, 1, 2, 3, cr); }); for (const [x, i] of [[12, 1], [25, 0]]) part(p, x - 1, 19, 6, 11, q => { q.rect(1, 1, 3, 8 - (i === f ? 1 : 0), d); }); part(p, 6, 10, 26, 15, q => { q.ell(6, 7, 5, 5, c); q.ell(13, 7, 10, 5, c); q.ell(14, 11, 7, 1.8, cr, 1); q.ell(9, 5, 4, 2, d, 1); }); for (const [x, i] of [[9, 0], [28, 1]]) part(p, x - 1, 18, 6, 12, q => { q.rect(1, 1, 3, 9 - (i === f ? 1 : 0), c); q.rect(1, 7, 3, 3 - (i === f ? 1 : 0), cr); });
    part(p, 18, 0, 20, 20, q => { q.ell(8, 8, 6.6, 6, c); q.ell(13, 11, 5, 3.6, cr); q.poly([[8, 2], [11, 2], [12, 8], [9, 9]], cr); }); part(p, 17, 2, 9, 15, q => q.poly([[4, 1], [7, 3], [6, 12], [3, 13], [1, 9]], d)); ojoP(p, 28, 6); p.rect(34, 8, 3, 2, INK); p.line(31, 13, 34, 12, INK); p.rect(31, 14, 3, 2, '#f07a8a'); part(p, 20, 14, 12, 7, q => { q.rect(1, 1, 9, 3, '#d8485a'); q.rect(6, 3, 3, 3, '#ffcf5a'); });
  },
  patin(p, f) {
    for (const [x, i] of [[12, 0], [17, 1]]) part(p, x - 1, 21 - (i === f ? 1 : 0), 7, 6, q => { q.rect(2, 1, 1, 3, '#e08a2a'); q.rect(1, 3, 5, 2, '#f8a83a'); }); part(p, 0, 9, 26, 15, q => { q.poly([[7, 6], [1, 2], [2, 8], [6, 11]], '#5a4a44'); q.ell(12, 7, 9.6, 5.8, '#d8c4a4'); q.ell(19, 8, 4.6, 4.8, '#8a5038'); q.ell(12, 11, 7, 1.8, '#f4e8d4', 1); }); part(p, 5, 11, 15, 9, q => { q.poly([[1, 3], [7, 1], [13, 3], [9, 7], [3, 6]], '#a88c70'); q.rect(4, 5, 5, 2, '#4a7ad0'); q.line(3, 3, 9, 2, '#d8c4a4'); }); part(p, 14, 0, 18, 16, q => { q.rect(4, 8, 6, 6, '#3a9468'); q.rect(4, 11, 6, 2, '#ffffff'); q.ell(8, 6, 5, 4.6, '#3a9468'); q.line(5, 4, 8, 2, '#7ad8a0'); q.poly([[12, 5], [16, 7], [16, 9], [12, 9]], '#f8b83a'); }); ojoP(p, 23, 4);
  },
  ardilla(p, f) {
    const c = '#cc6c3a', l = '#f0a060', d = '#94442a'; part(p, 0, 0, 20, 28, q => { q.poly([[14, 26], [6, 24], [2, 16], [2, 7 - f], [6, 2 - f], [12, 1 - f], [15, 5], [13, 9], [10, 8], [9, 13], [14, 18]], c); q.poly([[4, 16], [4, 8 - f], [7, 4 - f], [11, 3 - f], [7, 8], [7, 15], [11, 22]], l); q.line(12, 25, 5, 22, d); }); part(p, 10, 13, 15, 16, q => { q.ell(6.5, 8, 5.4, 6, c); q.ell(8.5, 9, 2.8, 4, '#fff0d8', 1); }); part(p, 9, 25, 14, 5, q => q.ell(6, 2, 5, 1.6, d)); part(p, 13, 3, 18, 16, q => { q.poly([[4, 6], [4, 1], [8, 5]], c); q.poly([[9, 5], [12, 1], [13, 7]], c); q.ell(8.5, 9, 6, 4.8, c); q.ell(12, 11, 3.6, 2.2, '#fff0d8', 1); }); ojoP(p, 21, 10); p.rect(27, 12, 2, 2, INK); part(p, 19, 17, 11, 9, q => { q.ell(6, 4.5, 2.6, 3, '#b8783a'); q.rect(3, 1, 7, 2, '#6a4028'); }); p.line(19, 20, 22, 21, d, 2);
  },
});

/* ---- calle y plaza de Mitria ---- */
Object.assign(OS, {
  lamp: o => { const p = new Pix(22, 46), g = o.on ? '#ffd870' : '#bcd8dc'; part(p, 0, 0, 22, 46, q => { q.poly([[5, 44], [7, 37], [14, 37], [16, 44]], '#a094a8'); q.rect(6, 37, 9, 1, '#d8ccd8'); q.rect(5, 43, 12, 2, '#7a6e88'); q.rect(9, 18, 4, 20, HW.a); q.rect(9, 18, 1, 20, HW.hi); q.rect(12, 18, 1, 20, HW.c); q.rect(8, 27, 6, 2, IRON.a); q.line(6, 20, 9, 23, IRON.a); q.line(15, 20, 12, 23, IRON.a); }); part(p, 1, 0, 20, 22, q => { q.rect(9, 1, 2, 2, '#ffcf5a'); q.poly([[9, 2], [17, 8], [2, 8]], '#4a7470'); q.poly([[9, 2], [2, 8], [7, 8]], '#7aa8a0'); q.rect(4, 9, 11, 9, g); q.rect(6, 10, 4, 7, o.on ? '#fff8d0' : '#e8f6f4'); q.rect(9, 9, 1, 9, IRON.b); q.rect(3, 9, 1, 9, IRON.b); q.rect(15, 9, 1, 9, IRON.b); q.rect(3, 18, 13, 2, '#4a7470'); q.rect(3, 18, 13, 1, '#7aa8a0'); }); return p; },
  seat: () => { const p = new Pix(38, 30); for (const x of [2, 29]) part(p, x, 2, 8, 28, q => { q.line(3, 2, 3, 26, IRON.a, 2); q.line(3, 20, 6, 26, IRON.a, 2); q.rect(1, 25, 6, 2, IRON.b); q.ell(3, 3, 2, 2, IRON.l); }); part(p, 1, 3, 36, 14, q => { boards(q, 2, 2, 32, 5, HW.l, { s: 5, seed: 2 }); boards(q, 1, 8, 34, 5, HW.a, { s: 5, seed: 6 }); }); part(p, 0, 17, 38, 9, q => { boards(q, 1, 1, 36, 4, HW.l, { s: 4, seed: 3 }); q.rect(1, 5, 36, 2, HW.c); }); return p; },
  pot: () => { const p = new Pix(28, 36), rp = GREENS[0][0].map(C), c = '#4f8f9a'; copa(p, 7, 15, 5, 5, rp, 4); copa(p, 20, 15, 5, 5, rp, 6); copa(p, 13.5, 9, 7, 7, rp, 3); for (const [x, y, k] of [[8, 7, '#ff8ab0'], [14, 4, '#ffd45a'], [18, 9, '#ff8ab0'], [12, 12, '#ffffff'], [5, 15, '#ffd45a'], [22, 15, '#ffffff']]) florP(p, x, y, k); part(p, 4, 18, 20, 17, q => { q.poly([[3, 4], [16, 4], [14, 15], [5, 15]], c); q.poly([[3, 4], [7, 4], [8, 15], [5, 15]], sh(c, .28)); q.poly([[14, 4], [16, 4], [14, 15], [12, 15]], sh(c, -.3)); q.rect(1, 1, 18, 4, sh(c, .1)); q.rect(1, 1, 18, 1, sh(c, .5)); q.rect(1, 4, 18, 1, sh(c, -.35)); for (let x = 5; x < 15; x += 3) { q.set(x, 9, '#fff0dc'); q.set(x + 1, 8, '#fff0dc'); q.set(x + 1, 10, '#fff0dc'); } }); return p; },
  carte: () => { const p = new Pix(30, 34); part(p, 0, 0, 30, 34, q => { boards(q, 13, 6, 4, 26, HW.b, { v: 1, s: 4 }); q.ell(15, 31, 6, 2, '#5aa86a'); }); part(p, 0, 2, 30, 18, q => { q.poly([[2, 3], [27, 1], [28, 15], [3, 16]], HW.l); q.line(2, 3, 27, 1, HW.hi); q.line(3, 9, 27, 8, HW.b); q.line(3, 15, 28, 14, HW.c, 1); q.poly([[24, 1], [27, 1], [28, 15], [26, 15]], HW.a); }); for (const [a, b, w] of [[6, 7, 12], [7, 10, 9], [6, 14, 14]]) p.line(a, b + 1, a + w, b, HW.d); p.rect(21, 6, 3, 1, '#c8485a'); p.rect(22, 5, 1, 3, '#c8485a'); for (const [x, y] of [[4, 7], [26, 5], [5, 16], [26, 15]]) p.set(x, y, INK); return p; },
  fountain: o => {
    const p = new Pix(66, 66), S = '#c4b8c8', sl = '#efe6ec', sd = '#8e80a0', f = o.f || 0, W = '#58b8ee', wl = '#b8ecff', seg = x => Math.floor((Math.asin(clamp((x - 32.5) / 31, -1, 1)) + 2) * 5);
    part(p, 0, 0, 66, 66, q => { q.ell(32.5, 51, 31, 13, sd, 1); q.ell(32.5, 47, 31, 13, S, 1); }); for (let x = 2; x < 64; x++) { const u = (x - 32.5) / 31, e = 47 + 13 * Math.sqrt(Math.max(0, 1 - u * u)), k = seg(x); for (let j = 1; j < 5; j++) if (p.get(x, Math.floor(e + j))) p.set(x, e + j, seg(x - 1) !== k ? '#5e5278' : sh(S, u > .4 ? -.3 : -.12 + (hash(k, 1, 4) - .5) * .16)); } for (let a = 0; a < 90; a++) { const t = a / 90 * TAU; p.set(32.5 + Math.cos(t) * 29.6, 47 + Math.sin(t) * 11.9, sl); }
    p.ell(32.5, 47, 27.5, 10.6, '#5e5278', 1); p.ell(32.5, 48, 26.6, 9.6, W, 1); p.ell(32.5, 50, 20, 6, '#7accf6', 1); for (let i = 0; i < 9; i++) { const a = i * 2.4 + f * .5; p.rect(32 + Math.cos(a) * 20, 48.5 + Math.sin(a) * 6.4, 4, 1, wl); }
    part(p, 0, 0, 66, 66, q => { q.poly([[27, 51], [29, 26], [36, 26], [38, 51]], S); q.poly([[27, 51], [29, 26], [31, 26], [30, 51]], sl); q.poly([[35, 26], [36, 26], [38, 51], [35, 51]], sd); q.rect(28, 38, 9, 2, sl); }); part(p, 0, 0, 66, 40, q => { q.ell(32.5, 27, 15, 5, sd, 1); q.ell(32.5, 25, 15, 5, S, 1); }); p.ell(32.5, 25, 13, 3.8, W, 1); p.ell(30, 24, 6, 1.4, wl, 1);
    part(p, 22, 0, 22, 27, q => { q.rect(8, 19, 6, 6, S); q.rect(8, 19, 2, 6, sl); q.rect(5, 17, 12, 3, sl); q.rect(6, 7, 10, 10, '#ffd870'); q.rect(8, 8, 3, 8, '#fff6c8'); q.rect(5, 7, 2, 10, HW.b); q.rect(15, 7, 2, 10, HW.b); q.rect(11, 7, 1, 10, HW.b); q.poly([[10.5, 1], [19, 7], [2, 7]], '#4a7470'); q.poly([[10.5, 1], [2, 7], [8, 7]], '#7aa8a0'); });
    for (const [x, d] of [[20, -1], [28, 0], [37, 0], [45, 1]]) for (let j = 0; j < 20; j++) { const X0 = x + d * Math.min(3, j * .4), y = 27 + j + (d ? 0 : 3); p.rect(X0, y, 2, 1, (j + 10 - f * 2) % 6 < 2 ? '#ffffff' : wl); if (j === 19) { p.rect(X0 - 2, y + 1, 6, 1, '#ffffff'); p.rect(X0 - 3 + f, y + 2, 2, 1, wl); } } return p;
  },
  flowerbed: o => { const p = new Pix(20, 20), g = PALS[o.sea || 0]; part(p, 0, 4, 20, 16, q => { q.ell(9.5, 10, 8, 4.4, '#c4b8c8'); q.ell(9.5, 9, 6.6, 3, '#6a4438', 1); for (const [x, y] of [[5, 7], [9, 5], [14, 7], [10, 9]]) q.ell(x, y, 3.2, 2.8, g.e1, 1); }); for (const [x, y, k] of [[4, 9, '#ff8ab0'], [9, 6, '#ffd45a'], [14, 9, '#ffffff'], [10, 12, '#ff8ab0']]) florP(p, x, y, k); return p; },
});
wOn('flowerbed', () => ({ sea: G.sea })); DKEY.flowerbed = seaK; ANIMR.fountain = () => (G.t * 6 | 0) % 3;

const MITP = [[130.5, 27], [98.5, 29]]; // centro de cada plaza: la fuente
function vestirMitria(m) {
  if (m.w < AW || m.objs.some(o => o.pz)) return; const inP = o => o.x > 122 && o.x < 146 && o.y > 21 && o.y < 31;
  m.objs.filter(o => o.mt === MTV && inP(o) && ['lamp', 'seat', 'pot', 'flowerbed'].includes(o.t)).forEach(o => m.del(o));
  for (const [x, y] of [[123, 22], [123, 23], [124, 22], [144, 22], [144, 23], [143, 22], [123, 29], [123, 28], [124, 29], [144, 29], [144, 28], [143, 29]]) if (m.gt(x, y) === GR.COB) m.g[m.i(x, y)] = GR.GRASS;
  const A = (t, x, y, o = {}) => { const n = { t, x, y, fix: 1, mt: MTV, pz: 1, ...o }, [w, h] = footOf(n); if (m.free(x, y, w, h)) m.add(n); };
  for (const [x, y] of [[125, 23], [136, 23], [125, 28], [135, 28], [143, 24]]) A('lamp', x, y, { fix: 0 }); A('tree', 140, 26, { k: 'sakura', age: 3, hp: 10, fr: 0 }); A('macizo', 139, 27, { v: 0 }); A('macizo', 124, 26, { v: 1 });
  for (const [x, y] of [[126, 24], [133, 24], [137, 28], [142, 27], [127, 29], [132, 29]]) A('seat', x, y); for (const [x, y] of [[128, 22], [132, 22], [137, 22], [142, 22]]) A('pot', x, y); for (const [x, y] of [[123, 23], [124, 22], [144, 28], [143, 29], [123, 28], [124, 29], [143, 22]]) A('flowerbed', x, y);
}
const genU = genValle; genValle = function (s) { const m = genU(s); vestirMitria(m); return m; };
const loadU = load; load = function () { const r = loadU.apply(this, arguments); if (G.maps && G.maps.valle) { vestirMitria(G.maps.valle); G.maps.valle.ch = {}; } return r; };

/* ---- suelos: adoquín, roca, hielo y nieve ---- */
const COBK = new Map(); for (const c of ['#d9ab78', '#d6dfdc', '#98a4a8', '#c3cdcc', '#b6c2c2', '#adb8bc']) { COBK.set(C(c), 0); COBK.set(sh(c, .3), 2); COBK.set(sh(c, -.2), 1); }
const ADO = ['#d4c4bc', '#c6b6b8', '#dccdbf', '#bdafb8', '#cfbdb0'].map(C), TEJO = ['#d08a6a', '#c47a60', '#da9a74'].map(C), AZUL = ['#8fb0b4', '#7fa2aa', '#a0bcba'].map(C), JUNTA = C('#a08c8c');
function adoquin(X, Y) {
  for (const [a, b] of MITP) { // anillos alrededor de la fuente
    const dx = X - a * 16, dy = (Y - b * 16) * 1.25, d = Math.hypot(dx, dy); if (d > 74) continue; const r = Math.floor(d / 9), v = d - r * 9; if (v < 1) return JUNTA; const n = Math.max(6, Math.round((r + .5) * 9 * TAU / 13)), g = (Math.atan2(dy, dx) / TAU + .5) * n + (r & 1) * .5, i = Math.floor(g), u = (g - i) * 13; if (u < 1) return JUNTA; const L = r === 7 || r === 4 ? TEJO : r === 6 && i % 3 === 0 ? AZUL : ADO, c = L[hash(i % n, r, 51) * L.length | 0]; return v > 7.6 && dy < 0 || v < 2.2 && dy > 0 ? sh(c, .28) : v < 2.2 || v > 7.6 ? sh(c, -.14) : c;
  }
  const r = Math.floor(Y / 9), v = Y - r * 9, q = X + (hash(0, r, 52) * 30 | 0) + 3000, cell = Math.floor(q / 26), z = q - cell * 26, cut = 10 + (hash(cell, r, 53) * 7 | 0), b = z < cut ? 0 : 1, u = b ? z - cut : z, w = b ? 26 - cut : cut, id = cell * 2 + b, h = hash(id, r, 54);
  if (u === 0 || v === 0 || (u === 1 || u === w - 1) && (v === 1 || v === 8)) return hash(X >> 1, Y >> 1, 55) < .06 ? C('#86a878') : JUNTA; const c = h > .94 ? TEJO[0] : ADO[h * 5 | 0]; return v === 1 ? sh(c, .3) : v === 8 ? sh(c, -.18) : hash(X, Y, 56) < .015 ? sh(c, -.14) : c;
}
// pertenencia suave a un tipo de casilla: 1 en el centro, 0 fuera
function campo(m, X, Y, t) { const fx = X / 16 - .47, fy = Y / 16 - .47, x = Math.floor(fx), y = Math.floor(fy), a = fx - x, b = fy - y, g = (i, j) => m.gt(x + i, y + j) === t ? 1 : 0; return (g(0, 0) * (1 - a) + g(1, 0) * a) * (1 - b) + (g(0, 1) * (1 - a) + g(1, 1) * a) * b; }
function hielo(X, Y) {
  const s = ((X + Y * 2 + noise(X / 30, Y / 30, 71) * 26) % 74 + 74) % 74, c = s < 9 ? '#d4f3fd' : s > 13 && s < 16 ? '#c4ecfa' : noise(X / 26, Y / 20, 72) > .55 ? '#97d6ee' : '#aae2f5';
  const i = Math.floor(X / 52), j = Math.floor(Y / 44); if (hash(i, j, 75) > .45) { const x0 = (i + .3 + hash(i, j, 76) * .4) * 52, y0 = (j + .3 + hash(i, j, 77) * .4) * 44, dx = X - x0, dy = Y - y0, d = Math.hypot(dx, dy), a = d < 19 ? Math.atan2(dy, dx) + Math.sin(d * .5) * .16 : 0; if (d < 19) for (let k = 0; k < 4; k++) { const e = hash(i, j, 78 + k) * TAU, q = Math.abs(Math.atan2(Math.sin(a - e), Math.cos(a - e))) * d; if (d < 7 + k * 4 && q < .8) return C('#e6faff'); if (d < 7 + k * 4 && q < 1.7) return C('#74b8dc'); } } return hash(X, Y, 79) > .997 ? C('#ffffff') : C(c);
}
const nieveC = (X, Y) => { const n = noise(X / 13, Y / 7, 73); return hash(X, Y, 74) > .992 ? C('#ffffff') : n > .66 ? C('#cfdcf0') : n > .58 ? C('#dce7f6') : C('#ebf2fc'); };
function rocaSuelo(B, X, Y) {
  const n = noise(X / 22, Y / 16, 3) * .7 + noise(X / 7, Y / 6, 5) * .3; let c = n > .62 ? sh(B.f, .07) : n > .4 ? C(B.f) : n > .3 ? C(B.f2) : sh(B.f2, -.08);
  const i = Math.floor(X / 14), j = Math.floor(Y / 12), h = hash(i, j, 61); if (h > .8) { const x = i * 14 + 4 + hash(i, j, 62) * 6, y = j * 12 + 4 + hash(i, j, 63) * 4, r = 1.2 + hash(i, j, 64) * 1.6, u = (X - x) / (r + .6), v = (Y - y) / r, d = u * u + v * v; if (d < 1) c = v < -.1 ? sh(B.f, .28) : sh(B.f, .06); else if (d < 2.4 && v > 0) c = sh(B.f, -.26); } else if (h < .05) { const k = Math.abs(Y - j * 12 - 6 - Math.sin(X * .7) * 2); if (k < .7) c = sh(B.f, -.24); } return c;
}
function rocaFrente(B, X, y, ty) { // pared vista de frente: columnas de roca
  const q = X + 4000, cell = Math.floor(q / 20), z = q - cell * 20, cut = 8 + (hash(cell, ty, 65) * 5 | 0), b = z < cut ? 0 : 1, u = b ? z - cut : z, w = b ? 20 - cut : cut, h = hash(cell * 2 + b, ty, 66), top = 1 + (h * 3 | 0), led = 7 + (h * 5 | 0);
  if (y > 14) return sh(B.t, -.35); if (y < top) return sh(B.w, .5); let c = sh(B.w, (h - .5) * .2); if (u === 0) return sh(B.w, -.5); if (u < 3) c = sh(c, .3); else if (u > w - 3) c = sh(c, -.25); if (y === led) c = sh(c, .35); else if (y === led + 1) c = sh(c, -.35); if (y > 11) c = sh(c, -.22); return c;
}
const chunkU = chunkG; chunkG = function* (m, cx, cy) {
  const cv = yield* chunkU(m, cx, cy), CF = GR.CF, CW = GR.CW, IC = GR.ICE, SN = GR.SNOW, cave = !!m.cave, B = CAVEB[m.biome || 0]; let ice = 0, sno = 0, cob = 0, agu = 0;
  for (let y = cy * 16 - 1; y < cy * 16 + 17; y++) for (let x = cx * 16 - 1; x < cx * 16 + 17; x++) { const t = m.gt(x, y); if (t === IC) ice = 1; else if (t === SN) sno = 1; else if (cave && t === GR.WATER) agu = 1; else if (t === GR.COB && m.id === 'valle' && !inCity(x, y)) cob = 1; } if (!cave && !ice && !sno && !cob) return cv;
  const g = cv.getContext('2d'), im = g.getImageData(0, 0, 256, 256), D = new Uint32Array(im.data.buffer), soil = t => t === CF || t === IC || t === SN, wall = (a, b) => m.gt(a, b) === CW || m.gt(a, b) === GR.VOID;
  for (let ty = cy * 16; ty < cy * 16 + 16; ty++) for (let tx = cx * 16; tx < cx * 16 + 16; tx++) {
    if (tx % 4 === 0) yield; const t = m.gt(tx, ty), ox = (tx - cx * 16) * 16, oy = (ty - cy * 16) * 16, isF = soil(t), front = t === CW && !wall(tx, ty + 1), wl = wall(tx - 1, ty), wr = wall(tx + 1, ty), wu = wall(tx, ty - 1), wd = wall(tx, ty + 1), ag = agu && (isF || t === GR.WATER), near = (ice || sno) && (cave ? isF || ag : isF || t === GR.GRASS), fw = m.gt(tx, ty + 1) === CW && !wall(tx, ty + 2);
    const E = cave && t === CW && !front ? [!wl, !wr, !wu, !wall(tx - 1, ty - 1), !wall(tx + 1, ty - 1), !wall(tx - 1, ty + 1), !wall(tx + 1, ty + 1)] : null;
    let lleno = ice && t === IC; for (let j = -1; j < 2 && lleno; j++) for (let i = -1; i < 2; i++) if (m.gt(tx + i, ty + j) !== IC) { lleno = false; break; } // hielo por los cuatro costados: sin orilla que calcular
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const X = tx * 16 + x, Y = ty * 16 + y, k = (oy + y) * 256 + ox + x; let v = 0; if (lleno) { D[k] = hielo(X, Y); continue; }
      if (cave) {
        const j = noise(X / 5, Y / 5, 67) * 3.4;
        if (isF || t === GR.WATER) { v = rocaSuelo(B, X, Y); const e = Math.min(wl ? x : 99, wr ? 15 - x : 99, wd ? 15 - y : 99); if (wu && y < 6) v = sh(v, -.42 + y * .06); if (e < j - .6) v = sh(B.t, -.35); else if (e < j + 1.6) v = sh(v, -.22); }
        else if (front) v = rocaFrente(B, X, y, ty);
        else if (E) {
          let e = Math.min(E[0] ? x : 99, E[1] ? 15 - x : 99, E[2] ? y : 99); if (E[3]) e = Math.min(e, Math.hypot(x, y)); if (E[4]) e = Math.min(e, Math.hypot(15 - x, y)); if (E[5]) e = Math.min(e, Math.hypot(x, 15 - y)); if (E[6]) e = Math.min(e, Math.hypot(15 - x, 15 - y)); e -= j * .8; if (fw) e = Math.min(e, 17 - y - j * .5);
          const n = noise(X / 12, Y / 8, 68); v = e < .6 ? sh(B.t, -.35) : e < 2.2 ? sh(B.w, .34) : e < 5 ? C(B.w) : e < 8 ? mix(C(B.w), C(B.t), .55) : n > .6 && n < .635 ? sh(B.t, .16) : n >= .635 ? sh(B.t, .06) : C(B.t);
        }
      }
      const nz = near || ag ? noise(X / 6, Y / 6, 69) : 0;
      if (near) {
        const w = (nz - .5) * .36, wa = ag ? campo(m, X, Y, GR.WATER) : 0, a0 = ice ? campo(m, X, Y, IC) : 0, s0 = sno ? campo(m, X, Y, SN) : 0, a = a0 ? a0 + wa : 0, s = s0 && !a0 ? s0 + wa : s0, blk = cave && (wl && x < 2 || wr && x > 13 || wd && y > 13); let q = 0;
        if (!blk) { if (a && a + w > .46) q = a + w < .53 ? C('#f2fdff') : a + w < .6 ? C('#7cc0e0') : hielo(X, Y); else if (s && a + s + w > .46) q = a + s + w < .54 ? C('#b4c6e4') : a + s + w < .62 ? C('#ffffff') : nieveC(X, Y); if (q) v = wu && cave && y < 5 ? sh(q, -.3 + y * .05) : q; }
      } else if (cob && t === GR.COB) { const q = COBK.get(D[k]); if (q !== undefined) { v = adoquin(X, Y); if (q === 1) v = sh(v, -.2); } }
      if (ag) { const e = campo(m, X, Y, GR.WATER) + (nz - .5) * .24; if (e > .44) v = e < .52 ? sh(B.f, -.5) : e < .6 ? C('#c4f0fb') : e < .68 ? C('#6cc0ea') : noise(X / 20 + G.sea, Y / 9, 6) > .62 ? C('#5ab4ea') : C('#3f94d6'); }
      if (v) D[k] = v;
    }
  }
  g.putImageData(im, 0, 0); return cv;
};
