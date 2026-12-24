'use strict';
/* ===== Retoque: animales al tamaño del juego, el yeti, la casa del árbol, la sierra y los caminos que tapaban las casas ===== */

/* ---- fauna: mismo trazo y tamaño que los animales de la granja ---- */
Object.assign(FAUZ, { ping: [22, 21], pingu: [15, 15], foca: [26, 15], zorro: [26, 18], liebre: [18, 18], perro: [25, 18], patin: [19, 15], ardilla: [17, 18] });
const patas = (p, xs, y, h, c, f) => xs.forEach((x, i) => p.rect(x, y, 2, h - ((i & 1) === f ? 0 : 1), c));
Object.assign(FAU, {
  ping(p, f, s, c) {
    const a = '#46516e', w = '#fbfdff', n = '#f0a030';
    if (s) { p.rect(1, 15, 2, 1, n); p.ell(9, 15, 6, 3, a); p.ell(9, 17, 6, 1, w, 1); p.ell(16, 12, 3, 3, a); p.ell(17, 13, 1, 1, w, 1); p.set(17, 12, OUT); p.rect(19, 13, 2, 1, n); return; }
    p.rect(7, 18, 3, 1 + f, n); p.rect(11, 18, 3, 2 - f, n); p.ell(10, 12, 4, 6, a); p.ell(11, 13, 2, 5, w, 1); p.ell(10, 5, 4, 4, a); p.ell(12, 5, 1, 2, w, 1); p.set(12, 4, OUT); p.set(12, 5, OUT); p.rect(14, 6, 3, 1, n); p.rect(10, 8, 2, 1, '#f4c860'); p.poly([[6, 9], [4, 15 - f * 2], [7, 14]], '#2f3850');
    if (c) { p.rect(7, 9, 7, 2, c); p.rect(7, 11, 2, 3, sh(c, -.22)); }
  },
  pingu(p, f) { p.rect(4, 12, 2, 1 + f, '#f0a030'); p.rect(8, 12, 2, 2 - f, '#f0a030'); p.ell(6, 9, 4, 3, '#a8b4cc'); p.ell(7, 10, 2, 2, '#f8fbff', 1); p.ell(6, 4, 3, 3, '#56617e'); p.ell(8, 5, 1, 1, '#f8fbff', 1); p.set(8, 4, OUT); p.rect(10, 5, 2, 1, '#f0a030'); },
  foca(p, f) { const c = '#a4b2cc'; p.poly([[4, 10], [1, 6 + f], [1, 12]], '#8494b2'); p.ell(10, 10, 7, 3, c); p.ell(11, 12, 6, 1, '#d4deec', 1); p.ell(19, 6 - f, 4, 4, c); p.ell(21, 8 - f, 2, 1, '#e8eef8', 1); p.set(23, 7 - f, OUT); p.rect(19, 5 - f, 1, 2, OUT); p.poly([[13, 10], [11, 13], [16, 13]], '#8494b2'); for (const [x, y] of [[7, 8], [10, 8], [5, 10]]) p.set(x, y, '#7c8cac'); },
  zorro(p, f) { const w = '#f6f9ff'; patas(p, [8, 11, 15, 17], 12, 5, '#c4d0e6', f); p.ell(4, 8 - f, 3, 3, w); p.ell(2, 6 - f, 1, 1, '#b8c8e4', 1); p.ell(12, 10, 6, 3, w); p.ell(19, 7, 3, 3, w); p.rect(22, 8, 2, 2, w); p.set(23, 8, OUT); p.poly([[16, 5], [16, 1], [19, 4]], w); p.poly([[20, 4], [22, 1], [22, 5]], w); p.set(17, 3, '#f0a8b8'); p.set(20, 7, OUT); },
  liebre(p, f) { const y = -f, w = '#f6f2f6'; p.ell(2, 12 + y, 1, 1, '#ffffff'); p.ell(7, 12 + y, 5, 3, w); p.ell(12, 9 + y, 3, 3, w); p.rect(10, 2 + y, 2, 6, w); p.rect(13, 3 + y, 2, 5, w); p.rect(11, 3 + y, 1, 4, '#f0b0c0'); p.set(13, 8 + y, OUT); p.set(15, 10 + y, '#f090a0'); p.rect(4, 15 + y, 4, 1 + f, '#d8d0dc'); p.rect(11, 15 + y, 3, 1, '#d8d0dc'); },
  perro(p, f, s, c = '#c98c54') { const d = sh(c, -.32); patas(p, [6, 9, 14, 16], 12, 5, sh(c, .12), f); p.line(5, 9, 2, 5 + f, c, 2); p.ell(11, 10, 6, 3, c); p.ell(10, 12, 4, 1, '#fff0dc', 1); p.ell(18, 7, 4, 4, c); p.ell(20, 9, 2, 1, '#fff0dc', 1); p.set(22, 8, OUT); p.set(19, 6, OUT); p.rect(15, 4, 2, 5, d); p.rect(14, 11, 4, 1, '#e0384a'); },
  patin(p, f) { p.rect(7, 12, 1, 1 + f, '#f0a030'); p.rect(10, 12, 1, 2 - f, '#f0a030'); p.poly([[3, 9], [1, 6], [5, 8]], '#e6d4b8'); p.ell(8, 9, 5, 3, '#ecdcc0'); p.ell(7, 8, 3, 1, '#b89878', 1); p.ell(12, 10, 1, 1, '#a06a4a', 1); p.ell(13, 4, 3, 2, '#48a070'); p.rect(12, 7, 3, 1, '#ffffff'); p.set(14, 4, OUT); p.rect(16, 5, 2, 1, '#f0a030'); },
  ardilla(p, f) { const c = '#cc7040'; p.ell(4, 9 - f, 2, 4, c); p.ell(5, 4 - f, 3, 2, c); p.line(4, 6 - f, 4, 11 - f, '#eca068'); p.ell(9, 12, 3, 3, c); p.ell(10, 13, 1, 2, '#fbe4c8', 1); p.ell(11, 7, 3, 3, c); p.rect(9, 3, 1, 2, c); p.rect(12, 3, 1, 2, c); p.set(12, 7, OUT); p.set(14, 8, OUT); p.rect(7, 15, 2, 1 + f, '#9a4a28'); p.rect(11, 15, 2, 2 - f, '#9a4a28'); },
});

/* ---- el yeti, el rey y las cosas del patio ---- */
Object.assign(OS, {
  yeti: o => {
    const p = new Pix(42, 46), w = '#f2f7ff', b = '#a4bce0', l = '#c6d6ee';
    for (const x of [14, 27]) p.ell(x, 42, 5, 2, b);
    for (const [x, h] of [[6, 36], [35, 36]]) { p.ell(x, 28, 3, 9, '#dde8f8'); p.ell(x, h, 3, 2, b); }
    p.ell(20.5, 30, 13, 11, w); p.ell(20.5, 13, 10, 9, w); for (const [x, y] of [[13, 5], [17, 3], [21, 2], [25, 3], [29, 6]]) p.poly([[x - 2, y + 3], [x, y - 1], [x + 3, y + 3]], w);
    for (const [x, d] of [[10, -1], [31, 1]]) { p.line(x, 9, x + d * 3, 6, '#d8b48a', 2); p.line(x + d * 3, 6, x + d * 3, 3, '#f0d4a8', 2); }
    for (const [x, y] of [[12, 31], [17, 35], [24, 33], [29, 30], [20, 39], [27, 37], [13, 37], [6, 24], [35, 25], [6, 30], [35, 31]]) { p.set(x - 1, y - 1, l); p.set(x, y, l); p.set(x + 1, y - 1, l); }
    p.ell(20.5, 14, 7, 5, '#a8c8ea', 1); p.ell(20.5, 16, 4, 2, '#c0daf4', 1);
    if (o.f) for (const x of [15, 24]) p.rect(x, 14, 3, 1, OUT); else for (const x of [15, 24]) { p.rect(x, 12, 3, 4, OUT); p.rect(x, 12, 1, 2, '#ffffff'); }
    p.rect(20, 15, 2, 1, '#4a6a9a'); p.rect(18, 18, 6, 1, OUT); p.set(17, 17, OUT); p.set(24, 17, OUT); p.set(19, 19, '#ffffff'); p.set(22, 19, '#ffffff'); p.set(14, 17, '#f0a8c0'); p.set(27, 17, '#f0a8c0');
    p.rect(10, 21, 22, 4, '#e0566a'); p.rect(10, 21, 22, 1, '#ff8a92'); for (const x of [13, 19, 25]) p.rect(x, 21, 2, 4, '#ffe4c8'); p.rect(26, 25, 5, 8, '#c8445a'); p.rect(26, 28, 5, 2, '#ffe4c8'); for (const x of [26, 28, 30]) p.set(x, 33, '#c8445a'); return p.outline();
  },
  reyp: o => {
    const p = new Pix(34, 42), a = '#46516e', f = o.f || 0; p.poly([[11, 15], [22, 15], [28, 38], [5, 38]], '#c8405a'); p.rect(5, 36, 24, 3, '#fff4ec'); for (const x of [8, 14, 20, 26]) p.set(x, 37, OUT); p.rect(11, 39, 5, 2, '#f0a030'); p.rect(18, 39, 5, 2, '#f0a030');
    p.ell(16.5, 26, 8, 12, a); p.ell(16.5, 28, 5, 9, '#fbfdff', 1); p.ell(16.5, 13, 7, 6, a); p.ell(13.5, 13, 2, 3, '#fbfdff', 1); p.ell(19.5, 13, 2, 3, '#fbfdff', 1); if (f) { p.rect(13, 13, 2, 1, OUT); p.rect(19, 13, 2, 1, OUT); } else { p.rect(13, 12, 2, 3, OUT); p.rect(19, 12, 2, 3, OUT); } p.poly([[14, 15], [20, 15], [17, 18]], '#f0a030');
    p.rect(9, 19, 16, 3, '#fff4ec'); p.set(12, 20, OUT); p.set(17, 20, OUT); p.set(22, 20, OUT); p.poly([[10, 8], [9, 1], [13, 5], [16.5, 0], [20, 5], [24, 1], [23, 8]], '#ffcf4a'); p.rect(10, 7, 14, 2, '#d89a2a'); p.rect(16, 5, 2, 2, '#e8405a'); p.rect(30, 14, 2, 25, '#d89a2a'); p.ell(30.5, 11, 2, 2, '#7ac8ff'); return p.outline();
  },
  // tonel de lluvia: duelas curvas, aros, agua y una hoja flotando
  raincol: () => {
    const p = new Pix(26, 32); part(p, 0, 4, 26, 28, q => { for (let y = 3; y < 26; y++) { const h = 8.6 + Math.sin((y - 3) / 22 * Math.PI) * 2.2; for (let x = Math.round(12.5 - h); x <= 12.5 + h; x++) { const u = (x - 12.5) / h, s = Math.floor((u + 1) * 3.2); q.set(x, y, Math.abs((u + 1) * 3.2 - s) < .16 ? HW.d : u < -.55 ? HW.l : u > .5 ? HW.b : HW.a); } } for (const y of [6, 19]) for (let x = 2; x < 24; x++) if (q.get(x, y)) { q.set(x, y, x < 9 ? IRON.hi : IRON.l); q.set(x, y + 1, IRON.a); q.set(x, y + 2, IRON.b); } });
    part(p, 2, 1, 22, 11, q => { q.ell(10.5, 5, 9, 4, HW.l, 1); q.ell(10.5, 5, 7.4, 2.8, HW.d, 1); q.ell(10.5, 5.6, 6.8, 2.1, '#4aa8e0', 1); q.line(6, 5, 10, 4, '#c4ecff'); q.line(12, 6, 15, 6, '#8ad0f4'); }); p.rect(13, 5, 3, 2, '#6ac86a'); p.set(16, 5, '#3f9a4a');
    part(p, 16, 19, 9, 9, q => { q.rect(1, 2, 5, 2, '#d8a04a'); q.rect(5, 3, 2, 3, '#b87c2e'); q.rect(2, 1, 2, 1, '#ffd070'); }); return p;
  },
  // pozo: anillo de piedra, postes, tejadillo de tablas torcido y cubo
  well: () => {
    const p = new Pix(46, 56); for (const x of [8, 34]) part(p, x - 1, 14, 7, 28, q => { q.rect(1, 1, 4, 26, HW.a); q.rect(1, 1, 1, 26, HW.hi); q.rect(4, 1, 1, 26, HW.c); });
    p.line(12, 19, 34, 19, HW.d, 3); p.line(12, 18, 34, 18, HW.l); p.line(22, 20, 22, 30, '#e8d8b0'); part(p, 16, 26, 13, 11, q => { q.poly([[1, 2], [11, 2], [10, 9], [2, 9]], HW.a); q.rect(1, 2, 10, 1, HW.hi); q.rect(1, 6, 10, 1, IRON.a); });
    part(p, 0, 32, 46, 24, q => { for (let y = 5; y < 22; y++) for (let x = 3; x < 43; x++) { const u = (x - 22.5) / 19, e = Math.sqrt(Math.max(0, 1 - u * u)) * 6, t = y - 5 - e; if (Math.abs(u) > 1 || t < 0 || t > 11.5) continue; const r = t / 4 | 0, s = Math.asin(u) * 6 + (r & 1) * .5 + 20, c = hash(Math.floor(s), r, 7), j = s - Math.floor(s); q.set(x, y, j < .09 || t % 4 < .8 ? '#75687c' : sh('#b4a8b4', (c - .5) * .24 + (u < -.4 ? .14 : u > .45 ? -.18 : 0) + (t % 4 < 1.8 ? .14 : 0))); } });
    part(p, 1, 29, 44, 17, q => { q.ell(21.5, 8, 20, 7, '#c8bcc4', 1); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; q.line(21.5 + Math.cos(a) * 14, 8 + Math.sin(a) * 4.4, 21.5 + Math.cos(a) * 20, 8 + Math.sin(a) * 7, '#8a7c90'); } q.ell(21.5, 8, 14.6, 4.6, '#4a3c58', 1); q.ell(21.5, 9.4, 13, 3.2, '#2f6a98', 1); q.line(14, 9, 20, 8, '#8ad4f8'); q.line(24, 11, 29, 10, '#5ab0e0'); });
    part(p, 16, 28, 13, 11, q => { q.poly([[1, 2], [11, 2], [10, 9], [2, 9]], HW.a); q.rect(1, 2, 10, 1, HW.hi); q.rect(1, 6, 10, 1, IRON.a); });
    part(p, 0, 0, 46, 20, q => { q.poly([[21, 1], [45, 15], [42, 18], [3, 17], [1, 13]], '#3f8a80'); for (let r = 0; r < 4; r++) for (let x = 1; x < 45; x++) { const y = 5 + r * 4 + (((x + r * 3) % 6 < 3) ? 0 : 1); if (q.get(x, y)) q.set(x, y, '#23605c'); if (x < 21 && q.get(x, y + 1)) q.set(x, y + 1, '#74c4b0'); } q.line(21, 1, 2, 13, '#8ad8c0'); q.line(22, 1, 44, 15, '#2a6e68'); }); for (const [x, y] of [[5, 48], [9, 51], [38, 47], [34, 52]]) { p.rect(x, y, 3, 1, '#6ab85a'); p.set(x + 1, y + 1, '#4a9848'); } return p;
  },
  // guardián: lince alado de piedra, sentado, con runa en el pecho
  guardian: o => {
    const p = new Pix(44, 52), s = o.awake ? '#d8ccf4' : '#aca4b6', l = sh(s, .3), d = sh(s, -.24), k = sh(s, -.45), g = o.awake ? '#a05cff' : k, ink = mix(INK, C(s), .12);
    for (const f of [0, 1]) part(p, f ? 24 : 0, 4, 20, 34, z => { const q = new Pix(20, 34); q.poly([[18, 12], [10, 2], [3, 1], [1, 9], [2, 20], [6, 28], [17, 30]], s); q.line(3, 2, 10, 3, l); q.line(10, 3, 18, 12, l); for (const [y, e] of [[11, 24], [17, 27], [23, 30]]) { q.line(2, y, 9, y + 3, k); q.line(9, y + 3, 17, e - 2, k); q.line(3, y + 1, 9, y + 4, l); } for (const x of [6, 10, 14]) q.line(x, 25, x, 28, k); z.blit(f ? q.flip() : q, 0, 0); }, ink);
    part(p, 4, 39, 36, 13, q => { q.rect(4, 1, 28, 5, l); q.rect(4, 3, 28, 3, s); q.rect(1, 6, 34, 6, s); q.rect(1, 6, 34, 1, l); q.rect(1, 11, 34, 1, d); q.line(9, 7, 11, 11, d); q.line(26, 8, 24, 11, d); }, ink);
    part(p, 10, 17, 24, 25, q => { q.ell(11.5, 13, 8.5, 10, s); q.ell(11.5, 10, 5, 6, l, 1); for (const x of [5, 13]) { q.rect(x, 14, 5, 9, s); q.rect(x, 14, 1, 9, l); q.rect(x + 4, 14, 1, 9, d); q.rect(x + 2, 21, 1, 2, k); } }, ink);
    part(p, 10, 0, 24, 22, q => { q.poly([[3, 11], [2, 1], [9, 6]], s); q.poly([[20, 11], [21, 1], [14, 6]], d); q.poly([[4, 8], [4, 4], [7, 7]], k); q.poly([[19, 8], [19, 4], [16, 7]], k); q.ell(11.5, 12, 8, 7, s); q.ell(11.5, 15, 4, 3, l, 1); q.rect(10, 13, 3, 2, k); q.line(11, 15, 11, 17, k); }, ink);
    for (const x of [16, 24]) if (o.awake) { p.rect(x, 10, 4, 3, INK); p.rect(x + 1, 10, 2, 2, '#e8c8ff'); } else { p.line(x, 12, x + 3, 12, INK); p.set(x + (x > 20 ? 4 : -1), 11, INK); }
    p.line(22, 24, 22, 31, g); p.line(22, 24, 25, 27, g); p.line(25, 27, 19, 30, g); if (o.awake) p.set(22, 27, '#ffffff'); for (const [x, y, w] of [[7, 46, 6], [28, 45, 7], [13, 40, 4], [5, 14, 3]]) { p.rect(x, y, w, 1, '#7ac068'); p.rect(x + 1, y + 1, w - 2, 1, '#559a50'); } return p;
  },
  // casa del árbol: planta, tejado y puerta como las demás casas; el roble la atraviesa y asoma por arriba
  tronco: o => {
    const W = 140, H = 146; let p = new Pix(W, H); const L = rampOf(LEAF.oak[o.sea || 0]), B = '#94623e', bl = sh(B, .26), bd = sh(B, -.26), bk = sh(B, -.5), dx = 66, base = 136, lit = o.lit, rf = o.sea === 3 ? '#8aa898' : '#6a8f4a';
    const corteza = (q, f, y0, y1) => { for (let y = y0; y < y1; y++) { const [a, b] = f(y); for (let x = Math.round(a); x <= b; x++) { const u = (x - a) / (b - a), w = x + Math.sin(y * .1 + x * .06) * 2.6 + 40, s = w % 7, nudo = hash(Math.floor(w / 7), y >> 4, 5) < .25 && (y & 15) < 2; q.set(x, y, s < 1 || nudo ? bk : s < 2.3 ? (u > .72 ? B : bl) : s > 5.4 ? bd : u > .8 ? bd : B); } } };
    part(p, 0, 0, W, H, q => { corteza(q, y => [40 - Math.max(0, 40 - y) * .25, 74 + Math.max(0, 40 - y) * .25], 26, 74); q.line(74, 46, 94, 30, B, 6); q.line(75, 44, 92, 30, bl, 2); }); // tronco que sale por el tejado
    part(p, 0, 0, W, H, q => canopy(q, 90, 14, 32, f => 20 * Math.sqrt(Math.max(.05, Math.sin((f * .9 + .06) * Math.PI))) + 3, L)); part(p, 0, 0, W, H, q => canopy(q, 28, 12, 34, f => 21 * Math.sqrt(Math.max(.05, Math.sin((f * .9 + .06) * Math.PI))) + 3, L)); part(p, 0, 0, W, H, q => canopy(q, 57, 1, 46, f => 34 * Math.pow(Math.max(.02, Math.sin((f * .9 + .02) * Math.PI)), .55) + 3, L));
    const tras = p; p = new Pix(W, H); // el árbol queda detrás de la casa
    part(p, 0, 0, W, H, q => { corteza(q, y => { const t = Math.pow(Math.max(0, (y - 116) / 22), 2); return [18 - t * 9, 100 + t * 9]; }, 90, base + 2); for (const [x, y, x2] of [[6, 137, 20], [111, 137, 99]]) { q.poly([[x, y], [x2, y - 13], [x2, y]], B); q.line(x, y - 1, x2, y - 12, bl); } }); // pared de corteza y raíces
    for (let x = 18; x <= 100; x++) for (let y = 94; y < 100; y++) if (p.get(x, y)) p.set(x, y, sh(p.get(x, y), -.42));
    { const q = new Pix(W, H); thatchRoof(q, 7, 52, 105, 44, rf); if (o.sea === 3) for (let x = 0; x < W; x++) { const lim = 14 + Math.round(Math.sin(x * .5) * 3 + Math.sin(x * .17) * 4); for (let y = 0, n = 0; y < H && n < lim; y++) if (q.get(x, y)) { q.set(x, y, n > lim - 3 ? '#c4d6ec' : '#f8fcff'); n++; } } q.outline(); p.blit(q, 0, 0); }
    p = extr(p, 20, { y0: 52, m: 14, techo: [0, 95, C(rf)] }); ventL(p, 105, 101, 14, HW.l, lit); tras.blit(p, 0, 0); p = tras;
    part(p, 0, 0, W, H, q => { corteza(q, y => { const t = Math.max(0, y - 52) * .5; return [44 - t, 70 + t]; }, 30, 63); q.poly([[38, 62], [76, 62], [70, 67], [57, 64], [45, 68]], B); q.line(68, 42, 82, 32, B, 5); q.line(46, 42, 33, 33, B, 5); }); part(p, 0, 0, W, H, q => canopy(q, 57, 1, 46, f => 34 * Math.pow(Math.max(.02, Math.sin((f * .9 + .02) * Math.PI)), .55) + 3, L)); // el tronco atraviesa la cumbrera
    p.obox(88, 38, 15, 26, '#9c9088'); ashlar(p, 89, 44, 13, 19, '#b4a89c'); p.obox(87, 36, 17, 7, '#c4b8ac'); p.rect(91, 37, 9, 2, '#2a2028'); // chimenea
    door2(p, dx - 8, base - 29, '#c0503c', 1); steps2(p, dx - 13, H - 14, 26);
    for (const x of [26, 44]) win2(p, x === 26 ? 28 : 46, 102, lit, 0, 0); part(p, 24, 115, 40, 10, q => { q.rect(3, 3, 33, 5, HW.a); q.rect(3, 3, 33, 1, HW.hi); q.rect(3, 7, 33, 1, HW.c); for (let i = 0; i < 9; i++) { q.rect(4 + i * 3.6, 1, 3, 2, '#4a9a58'); q.set(5 + i * 3.6 | 0, 1, ['#ff8ab0', '#ffd45a', '#ffffff'][i % 3]); } });
    part(p, 86, 98, 14, 20, q => { q.line(1, 2, 8, 2, IRON.a, 2); q.rect(8, 3, 1, 3, IRON.b); q.poly([[8, 5], [12, 9], [4, 9]], IRON.a); q.rect(5, 9, 7, 7, '#ffd870'); q.rect(7, 10, 3, 5, '#fff6c8'); q.rect(4, 16, 9, 2, IRON.a); });
    for (const [x, y, r] of [[14, 130, 5], [21, 135, 4], [101, 134, 4]]) part(p, x - 7, y - 6, 15, 13, q => { q.rect(6, 5, 3, 6, '#f8ecd8'); q.ell(7, 5, r, r * .7, '#e0566a'); q.set(6, 3, '#fff'); q.set(9, 4, '#fff'); }); return new Pix(W + 24, H).blit(p, 24, 0);
  },
  pico: o => { const s = [44, 34, 26][o.v % 3], h = [82, 60, 44][o.v % 3], p = new Pix(s * 2 + 26, h + 8), cx = p.w / 2, c = o.z === 2 ? '#a0acc8' : '#a49aa8', sn = o.z === 2 ? .52 : .3, by = h + 3; montanaP(p, cx + s * .55, by, s * .55, h * .58, sh(c, -.08), o.s + 3, sn, '#3a3048'); montanaP(p, cx - s * .1, by, s * .92, h, c, o.s, sn, '#3a3048'); montanaP(p, cx - s * .68, by, s * .42, h * .4, sh(c, .06), o.s + 6, sn * .7, '#3a3048'); for (let x = 0; x < p.w; x++) { const n = Math.round(Math.sin(x * .45 + o.s) * 1.4 + Math.sin(x * .17) * 1.6) + 2; for (let y = by - n; y < p.h; y++) p.set(x, y, 0); } for (const [x, r] of [[-.7 + (o.s % 3) * .2, 2], [.5 - (o.s % 4) * .15, 3]]) roca(p, cx + x * s, by, r + 2, r, c); return p; }, // pie irregular: se hunde en la ladera
});
DKEY.guardian = o => o.awake ? 1 : 0; DKEY.pico = o => [o.v, o.s, o.z].join(); DKEY.tronco = () => G.sea + (G.night > .45 ? 'n' : ''); wOn('tronco', () => ({ sea: G.sea, lit: G.night > .45 }));
FOOT.pico = [4, 2]; NOSH.add('pico'); NOSH.add('tronco'); OVER.tronco = (o, sx, sy, t) => { if (G.sea === 3 || G.night > .1) smoke(sx + 119, sy + 34, t); };
// el yeti cuida la entrada de la cueva: el primer día te regala algo y siempre te quita el frío
XACT.yeti = function () {
  const p = P(), abrazo = () => { p.cold = 0; p.warm = Math.max(p.warm || 0, 90); sfx('magic'); msg('Abrazo de yeti: no tendrás frío durante un rato'); };
  if (!(p.egg || {}).yeti) return say('Alguien muy grande', ['…', 'Hola. Yo guardo cueva. Tú, cara de frío.', 'Amigo toma piedra bonita. Y abrazo. Vuelve cuando tirites.'], () => { if (secret('yeti')) giveL('opal:1,hotch:2'); abrazo(); });
  say('El yeti de la cueva', [pick(['Dentro, mucho hielo. Hielo, despacio.', 'Emperador pingüino es primo. Lejano.', 'Bufanda la tejió la señora Nieves.']), 'Tú frío. Yo abrazo.'], abrazo);
};

/* ---- la sierra: roca en columnas y una cordillera al fondo ---- */
const ROCAS = new Map(), ZKR = ZCK.map(k => k || ['#dcb078', '#cc9860', '#ac7650', '#94604a'].map(C)); ZKR.forEach((k, z) => k.forEach(c => ROCAS.set(c, z)));
function penasco(X, h, z) { // h: altura dentro de la pared, de 0 a 31
  const K = ZKR[z], q = X + (noise(X / 19, h / 13, 81) - .5) * 9 + 4000, a = Math.floor(q / 17), r = hash(a, z, 82), br = 8 + r * 12, b = h < br ? 0 : 1, g = q + (b ? r * 11 : 0), u = (g - Math.floor(g / 17) * 17) / 17;
  if (h > 29) return sh(K[3], -.25); if (Math.abs(h - br) < .8) return K[3]; let i = u < .07 ? 3 : u < .4 ? 0 : u < .74 ? 1 : 2; if (h - br > 0 && h - br < 2.2 && i < 2) return sh(K[0], .3); if (b && i < 3) i++; if (u >= .07 && u < .13 && !b) return sh(K[0], .35); return K[i];
}
const chunkR = drawChunk; drawChunk = function (m, cx, cy) {
  const cv = chunkR(m, cx, cy); if (m.id !== 'valle' && m !== (G.maps || {}).valle) return cv; let n = 0; for (let y = cy * 16; y < cy * 16 + 16; y++) for (let x = cx * 16; x < cx * 16 + 16; x++) if (m.gt(x, y) === GR.CLIFF) n = 1; if (!n) return cv;
  const g = cv.getContext('2d'), im = g.getImageData(0, 0, 256, 256), D = new Uint32Array(im.data.buffer);
  for (let ty = cy * 16; ty < cy * 16 + 16; ty++) for (let tx = cx * 16; tx < cx * 16 + 16; tx++) { if (m.gt(tx, ty) !== GR.CLIFF) continue; const up = m.gt(tx, ty - 1) === GR.CLIFF ? 16 : 0; for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const k = ((ty - cy * 16) * 16 + y) * 256 + (tx - cx * 16) * 16 + x, z = ROCAS.get(D[k]); if (z !== undefined) D[k] = penasco(tx * 16 + x, up + y, z); } }
  g.putImageData(im, 0, 0); return cv;
};

/* ---- caminos que pasaban por debajo de las casas, y la cordillera; se aplica una vez a cada partida ---- */
function vestirValle(m) {
  if (m.w < AW || m.objs.some(o => o.t === 'pico')) return;
  const quita = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (m.gt(x, y) === GR.DIRT) m.g[m.i(x, y)] = GR.GRASS; };
  const tala = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const o = m.at(x, y); if (o && o.t === 'tree' && !o.fix && !o.pl) m.del(o); } }; // copas que taparían el paso
  const senda = pts => { for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let k = 0; k <= n; k++) for (let b = -2; b <= 1; b++) for (let a = -2; a <= 1; a++) clearNat(m, Math.round(lerp(x0, x1, k / n)) + a, Math.round(lerp(y0, y1, k / n)) + b); m.path(x0, y0, x1, y1, 2); } };
  quita(12, 53, 19, 60); senda([[16, 52], [21, 52], [21, 62], [16, 62]]); tala(14, 61, 23, 66); tala(18, 52, 24, 62); // cabaña de Olmo: el camino la rodea por el este
  quita(20, 137, 28, 146); quita(26, 134, 28, 136); senda([[30, 134], [31, 138], [31, 148], [25, 149]]); tala(18, 145, 33, 153); tala(28, 136, 34, 150); // casa del árbol
  quita(114, 17, 119, 25); senda([[113, 19], [113, 27], [117, 27]]); // torre de Vera
  let s = 1; const cima = (x, y, v, z) => { s++; m.add({ t: 'pico', x, y, v, s, z, fix: 1 }); };
  for (let x = 129, i = 0; x < 252; x += 5, i++) { const w = m.warps.some(q => q.y < 12 && Math.abs(q.x - x - 2) < 5) || Math.abs(x + 2 - 201) < 5; if (w) continue; cima(x, 1, i & 1 ? 0 : 1, x > 152 ? 2 : 1); cima(x + (i & 1), 3, i & 1 ? 2 : 1, x > 152 ? 2 : 1); }
  for (let y = 8, i = 0; y < 44; y += 4, i++) cima(233 + (i & 1 ? 1 : 0), y, i & 1 ? 2 : 1, y < 20 ? 2 : 1); for (let y = 6, i = 0; y < 46; y += 4, i++) cima(252, y, 2, y < 20 ? 2 : 1);
}
const genR = genValle; genValle = function (s) { const m = genR(s); vestirValle(m); return m; };
const loadR = load; load = function () { const r = loadR.apply(this, arguments); if (G.maps && G.maps.valle) { vestirValle(G.maps.valle); G.maps.valle.ch = {}; } return r; };
