'use strict';
/* ===== Piezas de calle y de puerto vistas desde arriba: enseñan la tapa, el asiento o el borde, además del frente ===== */
{
  const luz = u => u < -.78 ? -.04 : u < -.3 ? .26 : u < .28 ? 0 : u < .7 ? -.18 : -.36;
  // cilindro: r radio, ry fondo de la tapa, y0 e y1 centros de la tapa y de la base
  const tubo = (q, cx, y0, y1, r, ry, c, f) => { for (let x = -r; x <= r; x++) { const u = x / (r + .3), e = Math.sqrt(1 - u * u) * ry; for (let y = y0; y <= y1 + e; y++) q.set(cx + x, y, sh(f ? f(u, y - e, x) : c, luz(u))); } };
  const disco = (q, cx, cy, r, ry, c) => { q.ell(cx, cy, r, ry, sh(c, .5), 1); q.ell(cx + .4, cy + .5, r - 1, ry - .6, c, 1); };
  // farol con tejadillo a cuatro aguas
  const farol = (q, x, y, on, c) => { for (let j = 0; j < 6; j++) for (let i = 5 - j; i <= 5 + j; i++) q.set(x + i, y + j, sh(c, i < 5 ? .36 - j * .03 : i === 5 ? .1 : -.22)); q.rect(x, y + 6, 11, 1, sh(c, -.45)); q.rect(x + 1, y + 7, 9, 9, on ? '#ffd870' : '#f4dca4'); q.rect(x + 2, y + 8, 3, 7, on ? '#fffbe0' : '#fff6dc'); q.rect(x + 5, y + 10, 2, 5, on ? '#ff9a3a' : '#e8a860'); for (const i of [1, 9]) q.rect(x + i, y + 7, 1, 9, c); q.rect(x, y + 16, 11, 2, c); q.rect(x, y + 16, 11, 1, sh(c, .34)); q.rect(x + 3, y + 18, 5, 1, sh(c, -.3)); };
  const cabo = (x, k) => (x + k + 300) % 3 ? '#e8cc90' : '#a87e4c';

  OS.bolardo = () => {
    const p = new Pix(24, 29), i = '#4f546e';
    tubo(p, 11, 22, 24, 9, 3, sh(i, -.2)); disco(p, 11, 22, 9, 3.4, sh(i, -.05));
    tubo(p, 11, 9, 21, 5, 2.4, i);
    for (let k = 0; k < 3; k++) for (let x = -6; x <= 6; x++) { const y = 13 + k * 3 + Math.sqrt(1 - x * x / 40) * 2.4; p.set(11 + x, y, sh(cabo(x, k), x > 3 ? -.2 : 0)); p.set(11 + x, y + 1, sh(cabo(x, k), -.14)); p.set(11 + x, y + 2, '#7a5236'); }
    tubo(p, 11, 7, 9, 9, 4.4, sh(i, -.08)); disco(p, 11, 6.5, 9, 4.6, sh(i, .2)); p.ell(9, 5.4, 4.5, 1.8, sh(i, .48), 1); p.rect(6, 5, 3, 1, '#e4ecf8');
    p.line(16, 20, 20, 25, '#e8cc90', 2); p.set(20, 26, '#a87e4c'); return p.outline(INK);
  };

  // catalejo de paseo: apunta hacia el mar, que queda abajo
  OS.catal = () => {
    const p = new Pix(34, 45);
    part(p, 5, 31, 23, 14, q => { tubo(q, 11, 5, 8, 9, 3.6, IRON.a); disco(q, 11, 5, 9, 3.8, IRON.l); });
    part(p, 11, 14, 11, 25, q => { tubo(q, 5, 2, 20, 3, 1.6, IRON.a); q.rect(1, 9, 9, 8, '#e8573a'); q.rect(1, 9, 9, 2, '#ffa07c'); q.rect(8, 11, 2, 6, '#a83a34'); q.rect(4, 12, 3, 1, INK); });
    part(p, 0, 0, 34, 31, q => {
      const ax = 6, ay = 6, bx = 24, by = 18, L = Math.hypot(bx - ax, by - ay), dx = (bx - ax) / L, dy = (by - ay) / L;
      for (let y = 0; y < 31; y++) for (let x = 0; x < 34; x++) { const t = (x - ax) * dx + (y - ay) * dy, n = -(x - ax) * dy + (y - ay) * dx, r = t < 7 ? 3.4 : 5; if (t < 0 || t > L || Math.abs(n) > r) continue; const u = n / r, aro = t < 2 || t > 6 && t < 9 || t > L - 3; q.set(x, y, sh(aro ? '#a86a2c' : '#dc9e38', u < -.5 ? .44 : u < 0 ? .16 : u < .5 ? -.12 : -.36)); }
      for (let y = 8; y < 30; y++) for (let x = 14; x < 34; x++) { const t = (x - bx) * dx + (y - by) * dy, n = -(x - bx) * dy + (y - by) * dx, k = t * t / 10 + n * n / 36; if (k <= 1) q.set(x, y, k > .56 ? '#ffe08a' : n < -1 ? '#e8fbff' : '#7accec'); }
    });
    return p;
  };

  OS.pinom = o => {
    const p = new Pix(40, 68), rp = RAMPS.pine[o.sea || 0].map(C);
    part(p, 6, 43, 28, 25, q => {
      tubo(q, 13, 7, 18, 11, 4.6, HW.a, (u, y, x) => { const k = Math.round(y); return k === 5 || k === 6 || k === 14 || k === 15 ? IRON.a : (x + 40) % 5 === 0 ? HW.c : sh(HW.a, (hash((x + 40) / 5 | 0, 3, 8) - .5) * .24); });
      disco(q, 13, 6.5, 11, 4.8, HW.l); q.ell(13, 6.8, 9, 3.4, HW.d, 1); q.ell(13, 7.4, 8.4, 2.8, '#6a4438', 1); for (const [x, y] of [[6, 7], [10, 9], [17, 9], [20, 7]]) q.rect(x, y, 2, 1, '#94644a');
    });
    p.rect(17, 42, 5, 9, '#7c482c'); p.rect(17, 42, 2, 9, '#a8683e');
    crown(p, 19, 2, [[8, 8], [17, 12], [26, 15], [35, 17], [43, 17]], rp, { sharp: 1, amp: 3, sd: 3, lw: 5, droop: 4 }); return p.outline(INK);
  };

  OS.ancla = () => {
    const p = new Pix(54, 76);
    part(p, 0, 42, 54, 34, q => { // pedestal: tapa, canto y frente
      ashlar(q, 4, 17, 45, 14, '#b0a0a6', 4); q.poly([[4, 1], [49, 1], [52, 13], [1, 13]], '#e2d6d2'); q.rect(4, 1, 45, 1, '#fff6ea'); for (const x of [18, 35]) q.line(x, 2, x + (x < 26 ? -1 : 1), 12, '#c6b6b8'); q.rect(1, 13, 52, 4, '#cabbbe'); q.rect(1, 13, 52, 1, '#fbf0e4'); q.rect(4, 17, 45, 1, '#75667a'); q.rect(2, 30, 49, 2, '#8a7a84');
      q.rect(17, 20, 20, 8, '#a87428'); q.rect(18, 20, 18, 7, '#e8b84a'); q.rect(18, 20, 18, 1, '#ffeaa8'); q.rect(21, 23, 12, 1, '#8a5a2a'); q.rect(23, 25, 8, 1, '#8a5a2a');
    });
    p.ell(26.5, 50, 16, 4, '#a898a4', 1);
    part(p, 5, 0, 44, 54, q => {
      const a = IRON.a, l = IRON.hi, d = IRON.b, cx = 21;
      for (let i = 0; i <= 60; i++) { const t = Math.PI * (.04 + i / 60 * .92), x = cx + Math.cos(t) * 16, y = 29 + Math.sin(t) * 17, r = 2.4 + Math.sin(t) * 1.6; q.ell(x, y + 1, r, r, d, 1); } // brazos: canto oscuro, cara y brillo
      for (let i = 0; i <= 60; i++) { const t = Math.PI * (.04 + i / 60 * .92), x = cx + Math.cos(t) * 16, y = 28 + Math.sin(t) * 17, r = 1.8 + Math.sin(t) * 1.5; q.ell(x, y - .5, r, r, a, 1); if (i > 24) q.set(x, y - r, l); }
      q.poly([[cx - 17, 17], [cx - 20, 31], [cx - 9, 29]], IRON.l); q.line(cx - 17, 18, cx - 19, 30, l); q.poly([[cx + 17, 17], [cx + 20, 31], [cx + 9, 29]], a); q.line(cx + 17, 18, cx + 19, 30, d);
      q.rect(cx - 3, 11, 7, 34, a); q.rect(cx - 3, 11, 2, 34, l); q.rect(cx + 2, 11, 2, 34, d);
      q.ell(cx + .5, 6, 5.4, 5.4, a, 1); q.ell(cx, 5, 4.6, 4, IRON.l, 1); q.ell(cx + .5, 6, 2.4, 2.4, 0, 1);
      q.rect(cx - 13, 14, 27, 3, HW.l); q.rect(cx - 13, 14, 27, 1, HW.hi); q.rect(cx - 13, 17, 27, 3, HW.b); q.rect(cx - 13, 19, 27, 1, HW.c); for (const x of [cx - 10, cx + 9]) q.rect(x, 14, 2, 6, IRON.l);
    });
    for (const y of [24, 30, 36]) for (let x = -5; x <= 5; x++) { const Y = y + x * .4; p.rect(26 + x, Y, 1, 2, cabo(x, y)); p.set(26 + x, Y + 2, '#7a5236'); }
    for (let i = 0; i < 40; i++) { const t = i / 40 * TAU; p.rect(26.5 + Math.cos(t) * 10, 49 + Math.sin(t) * 2.6, 2, 1, i % 3 ? '#e8cc90' : '#a87e4c'); }
    for (const [x, y, c] of [[6, 49, '#ff8aa8'], [11, 52, '#ffe07a'], [42, 52, '#ffffff'], [47, 49, '#ff8aa8']]) part(p, x - 5, y - 6, 11, 11, q => { q.ell(5, 7, 4, 2.6, '#3f9a68'); q.ell(5, 4, 2.4, 2.2, c, 1); q.set(5, 4, '#d8703a'); });
    return p;
  };

  // nasa: medio tonel de listones; el lomo se aleja hacia arriba y delante queda la boca de red
  OS.nasas = () => {
    const p = new Pix(54, 52), pot = (x, y, c) => part(p, x, y, 27, 27, q => {
      const alto = u => 11 * Math.sqrt(Math.max(0, 1 - u * u)), F = 9;
      for (let i = 0; i <= 24; i++) { const u = (i - 12) / 12.4, a = 24 - alto(u) - 2; for (let y = a - F; y <= a; y++) { const k = Math.round(y - a + F), list = i % 4 !== 3; q.set(i + 1, y, k < 2 || k > F - 1 ? sh(c, .3 + luz(u) * .6) : list ? sh(c, luz(u) + .08) : HW.d); } for (let y = a; y <= 25; y++) { const aro = y < a + 2 || y > 23; q.set(i + 1, y, aro ? sh(c, aro && y < a + 1 ? .42 : -.1) : (i + Math.round(y)) % 4 === 0 || (i - Math.round(y) + 40) % 4 === 0 ? '#d8b888' : '#4a2a2c'); } }
      q.ell(13, 18, 4.6, 4, '#f0d8a4', 1); q.ell(13, 18.4, 3.2, 2.8, '#2a1420', 1);
    });
    pot(13, 2, HW.a); pot(0, 23, HW.l); pot(26, 24, HW.a);
    part(p, 39, 9, 15, 17, q => { q.rect(6, 1, 2, 4, HW.b); q.ell(6.5, 9, 5.5, 5.5, '#e8573a'); for (let x = 1; x < 13; x++) { const y = 9 + Math.sqrt(Math.max(0, 1 - (x - 6.5) * (x - 6.5) / 36)) * 2; q.rect(x, y, 1, 2, x > 9 ? '#d8c0b0' : '#fff4e0'); } q.rect(4, 5, 2, 1, '#ffd0b8'); });
    return p;
  };

  OS.clamp = o => {
    const p = new Pix(42, 74), i = '#3f5468', l = sh(i, .34), d = sh(i, -.34), cx = 20;
    part(p, 8, 54, 26, 20, q => { tubo(q, 12, 12, 14, 11, 4, sh(i, -.1)); disco(q, 12, 11.5, 11, 4.2, sh(i, .16)); tubo(q, 12, 6, 10, 7, 2.8, i); disco(q, 12, 6, 7, 2.8, sh(i, .24)); });
    part(p, 0, 18, 42, 46, q => {
      for (let y = 8; y < 43; y++) { const r = y > 36 ? 3 + (y - 36) * .3 : 3; for (let x = -Math.round(r); x <= r; x++) q.set(cx + x, y, sh(i, luz(x / r))); } for (const y of [12, 30]) { tubo(q, cx, y, y + 2, 5, 1.6, i); disco(q, cx, y, 5, 1.6, l); }
      q.rect(5, 3, 31, 2, l); q.rect(5, 5, 31, 2, i); q.rect(5, 6, 31, 1, d); for (const s of [-1, 1]) for (let a = 0; a < 12; a++) { const t = a / 11 * Math.PI; q.rect(cx + s * (8 + Math.cos(t) * 4), 7 + Math.sin(t) * 5, 2, 2, s < 0 ? l : i); }
    });
    for (const x of [1, 28]) part(p, x, 1, 13, 22, q => farol(q, 1, 1, o.on, i));
    part(p, cx - 4, 10, 9, 13, q => { tubo(q, 4, 6, 10, 2, 1, i); q.ell(4, 4, 3, 3, '#e8b84a'); q.set(3, 2, '#fff6c8'); });
    part(p, 23, 30, 15, 26, q => { const c = o.pc || '#c8485a'; q.rect(0, 1, 14, 1, HW.hi); q.rect(0, 2, 14, 1, HW.b); q.poly([[1, 3], [12, 3], [12, 23], [6.5, 18], [1, 23]], c); for (let y = 3; y < 24; y++) for (let x = 1; x < 13; x++) if (q.get(x, y)) q.set(x, y, sh(c, x < 3 ? .26 : x > 10 ? -.24 : y < 5 ? -.2 : 0)); stamp(q, 3, 7, MARK.farol, '#ffe8a8'); });
    return p;
  };

  OS.macizo = o => {
    const p = new Pix(54, 44), g = PALS[o.sea || 0], F0 = [['#ff8ab0', '#ffffff', '#ffd45a'], ['#b890f8', '#ffd45a', '#ffffff'], ['#ff7a5a', '#ffd45a', '#ffb0a0']][(o.v || 0) % 3], cx = 26, cy = 23, L = [];
    part(p, 0, 0, 54, 44, q => {
      tubo(q, cx, cy, cy + 7, 25, 12, '#b8a8b8', (u, y, x) => y > cy + 5 ? '#8f7f94' : (x + 60) % 12 === 0 ? '#94849a' : '#b8a8b8');
      q.ell(cx, cy, 25, 12.4, '#fff8f4', 1); q.ell(cx, cy + .8, 24.4, 11.8, '#e0d4dc', 1); for (let k = 0; k < 14; k++) { const t = k / 14 * TAU; q.line(cx + Math.cos(t) * 22, cy + Math.sin(t) * 10.4, cx + Math.cos(t) * 25, cy + Math.sin(t) * 12, '#b8a8b8'); }
      q.ell(cx, cy, 21, 9.6, '#94849a', 1); q.ell(cx, cy + 1, 20.4, 8.8, '#6a4438', 1); for (let k = 0; k < 16; k++) q.rect(cx - 18 + hash(k, 4, 9) * 36, cy + 4 + hash(k, 5, 9) * 4, 2, 1, '#8a5c48');
    });
    // plantas en coronas, de atrás hacia delante
    for (const [n, r] of [[14, 1], [9, .58], [3, .16]]) for (let k = 0; k < n; k++) { const t = (k + (n & 1) * .5) / n * TAU; L.push([cx + Math.cos(t) * r * 17, cy - 1 + Math.sin(t) * r * 7, r > .8 ? 0 : r > .3 ? 1 : 2, k]); }
    L.sort((a, b) => a[1] - b[1]); for (const [x, y, f, k] of L) part(p, Math.round(x) - 5, Math.round(y) - 9 - (f === 2 ? 2 : 0), 11, 13, q => { q.ell(5, 8.5, 3.8, 2.8, k & 1 ? g.e1 : g.tuft, 1); q.rect(3, 7, 2, 1, sh(g.tuft, .3)); if (o.sea === 3) { q.ell(5, 6.5, 3.4, 1.8, '#f4faff', 1); return; } const c = F0[f]; q.ell(5, 4.5, 2.7, 2.4, c, 1); q.rect(3, 6, 5, 1, sh(c, -.24)); q.rect(4, 3, 2, 1, sh(c, .5)); q.set(5, 4, c === '#ffd45a' ? '#c8642e' : '#ffb03a'); }, sh(g.e1, -.5));
    return p;
  };

  // Áurea Lucerna, con su farol en alto
  OS.estatua = () => {
    const p = new Pix(52, 98), c = '#8ab8aa', l = '#cdeadc', d = '#5a8a80', cx = 24;
    part(p, 0, 58, 50, 40, q => { q.rect(5, 20, 39, 16, '#c0b0c0'); q.rect(5, 20, 3, 16, '#dccfdc'); q.rect(40, 20, 4, 16, '#a090a6'); q.poly([[5, 1], [44, 1], [47, 15], [2, 15]], '#ece0e8'); q.rect(5, 1, 39, 1, '#ffffff'); q.rect(2, 15, 46, 4, '#cdbecc'); q.rect(2, 15, 46, 1, '#fff8fc'); q.rect(5, 19, 39, 2, '#8a7a90'); q.rect(2, 35, 46, 3, '#a898ac'); q.rect(2, 35, 46, 1, '#e4d8e4'); q.rect(13, 23, 23, 10, '#a87428'); q.rect(14, 23, 21, 9, '#e8b84a'); q.rect(14, 23, 21, 1, '#ffeaa8'); q.rect(17, 26, 15, 1, '#8a5a28'); q.rect(19, 29, 11, 1, '#8a5a28'); });
    p.ell(cx + 1, 66, 17, 5, '#b8a8ba', 1); part(p, cx - 15, 58, 32, 14, q => { tubo(q, 15, 6, 8, 13, 4, d); disco(q, 15, 6, 13, 4, c); });
    part(p, 0, 0, 52, 72, q => {
      for (let y = 29; y < 68; y++) { const t = (y - 29) / 37, h = 6.5 + Math.pow(t, 1.3) * 5.5; for (let x = Math.round(cx - h); x <= cx + h; x++) { const u = (x - cx) / h; if (y > 63 + Math.sqrt(Math.max(0, 1 - u * u)) * 3) continue; const f = Math.sin(u * 7 + t * 1.2) * (.3 + t * .7), k = f + (u < -.35 ? .6 : u > .45 ? -.8 : 0); q.set(x, y, k > .55 ? l : k < -.6 ? d : c); } } // manto con pliegues
      q.line(cx - 6, 33, cx - 8, 41, c, 4); q.line(cx - 8, 41, cx - 1, 44, c, 4); q.line(cx - 8, 32, cx - 10, 41, l); q.line(cx - 9, 44, cx - 1, 47, d); q.rect(cx - 3, 40, 8, 6, l); q.rect(cx - 3, 45, 8, 1, d); q.rect(cx + 1, 40, 1, 6, d); // libro
      q.line(cx + 6, 33, cx + 15, 25, c, 5); q.line(cx + 5, 30, cx + 14, 23, l, 1); q.line(cx + 8, 35, cx + 16, 28, d, 1); q.rect(cx + 13, 21, 5, 4, l);
      q.poly([[cx - 8, 34], [cx - 5, 27], [cx + 6, 27], [cx + 9, 34], [cx, 38]], c); q.line(cx - 7, 33, cx, 37, l); q.line(cx, 37, cx + 8, 33, d);
      q.ell(cx, 20, 7.6, 8, d, 1); q.rect(cx - 7, 21, 3, 11, d); q.rect(cx + 5, 21, 3, 11, d); q.ell(cx, 21, 5.6, 6, l, 1); q.rect(cx + 3, 18, 2, 6, c); q.rect(cx - 2, 27, 4, 1, d); // melena y cara
      for (const e of [-4, 1]) { q.rect(cx + e, 21, 3, 1, d); q.rect(cx + e, 22, 3, 1, '#2f5a58'); }
      q.ell(cx, 15, 13, 4.8, sh(d, -.25), 1); q.ell(cx, 13.6, 13, 4.8, c, 1); q.ell(cx - 1, 13, 11, 3.6, l, 1); q.ell(cx, 12, 7.4, 3.6, d, 1); q.ell(cx, 8, 6.6, 6, c, 1); q.ell(cx - 1.5, 6, 4, 3.4, l, 1); q.rect(cx + 4, 6, 3, 5, d); // sombrero visto desde arriba
    });
    part(p, 34, 2, 13, 22, q => { farol(q, 1, 1, 1, '#c8902e'); });
    for (const [x, y] of [[17, 53], [29, 50], [22, 59]]) p.rect(x, y, 2, 3, d); return p;
  };

  OS.parasol = o => {
    const p = new Pix(58, 72), c = o.c || '#e8604a', cx = 28;
    for (const s of [0, 1]) { const q0 = new Pix(17, 28); q0.rect(4, 17, 2, 9, HW.c); q0.rect(12, 17, 2, 9, HW.b); q0.rect(4, 9, 11, 7, HW.l); q0.rect(4, 9, 11, 1, HW.hi); q0.rect(4, 12, 11, 1, HW.a); q0.rect(4, 16, 11, 2, HW.b); q0.rect(1, 1, 3, 16, HW.a); q0.rect(1, 1, 3, 2, HW.hi); q0.rect(1, 1, 1, 24, HW.l); q0.rect(3, 4, 1, 13, HW.c); q0.rect(1, 17, 2, 9, HW.b); q0.outline(INK); p.blit(s ? q0.flip() : q0, s ? 37 : 3, 42); } // sillas: asiento visto desde arriba
    part(p, cx - 9, 57, 20, 14, q => { tubo(q, 9, 8, 9, 7, 3, IRON.a); disco(q, 9, 8, 7, 3, IRON.l); q.rect(8, 0, 3, 9, IRON.b); q.rect(8, 0, 1, 9, IRON.hi); });
    part(p, cx - 17, 39, 36, 23, q => { tubo(q, 17, 10, 12, 15, 8, HW.a); disco(q, 17, 10, 15, 8.2, '#fff0dc'); q.ell(17, 10.4, 11.6, 5.8, sh(c, .5), 1); q.ell(17, 10.6, 10.4, 5, '#fff8ec', 1); for (const [x, y] of [[9, 12], [22, 12]]) { q.ell(x + 1.5, y + 1, 3.6, 2, '#c8b0a8', 1); q.rect(x, y - 2, 4, 3, '#ffffff'); q.rect(x, y - 2, 4, 1, '#8a4a2a'); q.set(x + 4, y - 1, '#d8c8c8'); } });
    p.rect(cx - 1, 28, 3, 21, HW.a); p.rect(cx - 1, 28, 1, 21, HW.hi); p.rect(cx + 1, 28, 1, 21, HW.c);
    part(p, 0, 0, 58, 39, q => { // lona: los gajos salen de la punta
      const rx = 26, ry = 14.5, cy = 18, ay = 11; for (let x = -rx; x <= rx; x++) { const e = Math.sqrt(1 - x * x / ((rx + .4) * (rx + .4))) * ry, gajo = y => Math.floor(((Math.atan2((y - ay) / ry, x / rx) / TAU + 1) * 10) % 10) & 1;
        for (let y = Math.ceil(cy - e); y <= cy + e; y++) { const b = gajo(y) ? '#fff4e4' : c, u = x / rx, v = (y - ay) / ry; q.set(cx + x, y, sh(b, v < -.15 ? .22 : u < -.35 && v < .7 ? .14 : u > .5 ? -.18 : v > .85 ? -.08 : 0)); }
        const b = gajo(cy + e) ? '#fff4e4' : c, n = 4 + Math.round(Math.abs(Math.sin((x + 26) * .42)) * 2); for (let k = 1; k <= n; k++) q.set(cx + x, cy + e + k, sh(b, k === 1 ? -.4 : -.22)); }
      tubo(q, cx, 9, 10, 2, 1, '#c8902e'); q.ell(cx, 7.5, 2.4, 2.4, '#ffd45a', 1); q.set(cx - 1, 6, '#fffbe0'); });
    return p;
  };

  OS.seat = () => {
    const p = new Pix(42, 38);
    for (const x of [4, 32]) part(p, x, 22, 6, 16, q => { q.rect(1, 1, 3, 12, IRON.a); q.rect(1, 1, 1, 12, IRON.hi); q.rect(0, 12, 5, 2, IRON.b); });
    part(p, 1, 0, 40, 18, q => { for (const x of [5, 32]) { q.rect(x, 1, 3, 16, IRON.a); q.rect(x, 1, 1, 16, IRON.hi); } boards(q, 1, 2, 38, 5, HW.l, { s: 5, seed: 2 }); boards(q, 1, 9, 38, 5, HW.a, { s: 5, seed: 6 }); q.rect(1, 2, 38, 1, HW.hi); });
    part(p, 0, 15, 42, 17, q => { boards(q, 1, 1, 40, 12, HW.l, { s: 4, seed: 3 }); for (let x = 1; x < 41; x++) q.set(x, 1, HW.c); q.rect(1, 13, 40, 3, HW.b); q.rect(1, 13, 40, 1, HW.hi); q.rect(1, 15, 40, 1, HW.c); });
    for (const x of [0, 36]) part(p, x, 9, 6, 19, q => { q.rect(1, 1, 4, 13, IRON.l); q.rect(1, 1, 1, 13, IRON.hi); q.rect(4, 1, 1, 13, IRON.b); q.rect(1, 14, 4, 4, IRON.a); });
    return p;
  };

  OS.carrito = () => {
    const p = new Pix(62, 76), c = '#e0604a';
    for (const x of [9, 50]) part(p, x - 1, 18, 5, 26, q => { q.rect(1, 1, 3, 24, HW.b); q.rect(1, 1, 1, 24, HW.hi); });
    for (const x of [13, 48]) part(p, x - 9, 53, 20, 22, q => { q.ell(9, 8, 8, 7.5, HW.l, 1); q.ell(9, 12, 8, 8, HW.c, 1); q.ell(9, 12, 6, 6, '#fbdca0', 1); for (let a = 0; a < 4; a++) { const t = a / 4 * Math.PI; q.line(9 - Math.cos(t) * 6, 12 - Math.sin(t) * 6, 9 + Math.cos(t) * 6, 12 + Math.sin(t) * 6, HW.b); } q.ell(9, 12, 2, 2, '#e8b84a', 1); q.set(8, 11, '#fff0b0'); });
    part(p, 3, 34, 56, 32, q => { // mostrador: cajón de hielo visto desde arriba y frente de tablas
      q.poly([[4, 1], [51, 1], [54, 17], [1, 17]], '#4f8f9a'); q.rect(4, 1, 47, 1, '#a8dcd8'); q.poly([[6, 3], [49, 3], [51, 15], [4, 15]], '#c4e6f4'); for (let y = 4; y < 15; y++) for (let x = 5; x < 51; x++) { const h = hash(x >> 1, y >> 1, 12); if (q.get(x, y) && h > .62) q.set(x, y, h > .84 ? '#ffffff' : '#e8f8fe'); }
      for (let i = 0; i < 9; i++) fishy(q, 9 + (i % 5) * 9 + (i > 4 ? 5 : 0), i > 4 ? 11 : 6, SILVER[i % 4], i & 1 ? 1 : -1);
      boards(q, 1, 20, 54, 11, '#4f8f9a', { s: 5, seed: 4 }); q.rect(1, 17, 54, 3, '#8fc8c8'); q.rect(1, 17, 54, 1, '#d0f0ec'); q.rect(1, 20, 54, 1, '#2f5f6c'); });
    part(p, 18, 53, 26, 14, q => { q.rect(1, 1, 24, 12, '#fbeac8'); q.rect(1, 1, 24, 1, '#ffffff'); q.rect(1, 12, 24, 1, '#c8a880'); const w = [...'PEZ'].reduce((a, ch) => a + GLY[ch].w + 1, 0) - 1; ptext(q, 'PEZ', 13 - (w >> 1), 3, '#a83a3a'); });
    part(p, 0, 0, 62, 34, q => { for (let y = 2; y < 25; y++) { const t = (y - 2) / 22, h = 25 + Math.pow(t, .6) * 5; for (let x = Math.round(30.5 - h); x <= 30.5 + h; x++) { const u = (x - 30.5) / h, s = Math.floor((u + 1) * 4.5) & 1, k = s ? '#fff4e0' : c; q.set(x, y, sh(k, t < .1 ? .4 : t < .45 ? .14 : u > .72 ? -.16 : 0)); } } for (let x = 0; x < 61; x++) { const u = (x - 30) / 30.5, k = (u + 1) * 4.5, s = Math.floor(k) & 1, f = k - Math.floor(k), n = f > .12 && f < .88 ? 7 : 5; for (let y = 0; y < n; y++) q.set(x + 1, 25 + y, sh(s ? '#fff4e0' : c, y ? -.2 : -.42)); } });
    return p;
  };

  OS.grua = o => {
    const p = new Pix(136, 140);
    part(p, 32, 104, 70, 36, q => { ashlar(q, 4, 20, 61, 14, '#a89aa4', 6); q.poly([[5, 1], [64, 1], [68, 15], [1, 15]], '#d4c6ca'); q.rect(5, 1, 59, 1, '#f4eae6'); for (let x = 14; x < 64; x += 12) q.line(x, 2, x + (x - 34) * .06, 14, '#b4a4ae'); q.rect(1, 15, 67, 4, '#bfb0b8'); q.rect(1, 15, 67, 1, '#f0e4e2'); q.rect(4, 19, 61, 2, '#75667a'); });
    part(p, 38, 98, 58, 22, q => { tubo(q, 28, 9, 11, 27, 8, IRON.a, (u, y, x) => (x + 60) % 5 < 2 ? IRON.l : IRON.b); disco(q, 28, 9, 27, 8.4, IRON.l); q.ell(28, 9.4, 24, 6.8, IRON.a, 1); });
    // contrapeso, vientos y mástil, que asoman por detrás del tejado
    p.line(44, 66, 22, 72, HW.b, 6); p.line(44, 63, 22, 69, HW.hi, 1); p.line(64, 18, 22, 58, '#b08a54'); p.rect(60, 14, 9, 44, HW.a); p.rect(60, 14, 2, 44, HW.hi); p.rect(66, 14, 3, 44, HW.c); p.rect(59, 20, 11, 3, IRON.l); p.rect(59, 22, 11, 1, IRON.b); p.outline(INK);
    p.blit(crateP(24, 11, 18, HW.b, { st: 'pino', ink: '#f4d8a0' }), 6, 55);
    // cabina: pared baja y tejado grande
    part(p, 42, 78, 50, 33, q => { boards(q, 2, 2, 45, 30, '#c8844a', { v: 1, s: 6, seed: 5 }); q.rect(2, 2, 45, 7, sh('#c8844a', -.45)); q.rect(5, 11, 17, 14, HW.d); q.rect(7, 13, 13, 10, o.on ? '#ffe28a' : '#8ad4e0'); q.rect(7, 13, 13, 3, o.on ? '#fff6c0' : '#d0f4f4'); q.rect(13, 13, 1, 10, HW.d); q.rect(7, 18, 13, 1, HW.d); q.rect(3, 25, 21, 2, HW.hi); q.rect(3, 27, 21, 1, HW.c); q.rect(28, 10, 14, 22, HW.d); q.rect(30, 12, 10, 20, '#4f8f9a'); q.rect(30, 12, 2, 20, '#8fc8c8'); q.rect(37, 21, 2, 2, '#ffe08a'); });
    part(p, 34, 44, 66, 44, q => { techoV(q, 2, 63, 1, 40, C('#b8503c'), 4, { p: .15 }); q.rect(4, 41, 58, 2, sh('#b8503c', -.5)); for (const [x, y] of [[19, 13], [40, 22]]) { q.rect(x, y, 9, 6, HW.l); q.rect(x, y, 9, 1, HW.hi); q.rect(x, y + 5, 9, 1, HW.c); q.set(x + 1, y + 2, HW.d); q.set(x + 7, y + 3, HW.d); } });
    p.line(68, 21, 118, 20, '#b08a54'); p.line(68, 27, 116, 25, '#7a5a4a');
    // pluma articulada delante del mástil
    part(p, 0, 0, 136, 80, q => { const ax = 72, ay = 66, bx = 119, by = 22, L = Math.hypot(bx - ax, by - ay), dx = (bx - ax) / L, dy = (by - ay) / L; for (let y = 10; y < 80; y++) for (let x = 60; x < 130; x++) { const t = (x - ax) * dx + (y - ay) * dy, n = -(x - ax) * dy + (y - ay) * dx; if (t < 0 || t > L || Math.abs(n) > 5) continue; const u = n / 5, z = t / L, fe = Math.abs(z - .28) < .045 || Math.abs(z - .62) < .045 || z < .05; q.set(x, y, sh(fe ? IRON.l : HW.a, u < -.55 ? .42 : u < 0 ? .16 : u < .5 ? -.12 : -.36)); } });
    part(p, 63, 58, 18, 18, q => { q.ell(8, 7, 7, 6.6, IRON.l, 1); q.ell(8, 9, 7, 7, IRON.a, 1); q.ell(8, 9, 3, 3, IRON.hi, 1); q.ell(8, 9, 1.4, 1.4, IRON.c, 1); });
    part(p, 109, 9, 22, 24, q => { q.ell(10, 8, 9, 7.4, IRON.hi, 1); q.ell(10, 12, 9, 9, IRON.a, 1); q.ell(10, 12, 6, 6, HW.l, 1); q.ell(10, 12, 4.6, 4.6, HW.a, 1); q.ell(10, 12, 2, 2, IRON.c, 1); });
    // rueda del torno, con el canto visible por arriba
    part(p, 87, 84, 32, 36, q => { q.ell(15, 12, 13.4, 11, HW.hi, 1); q.ell(15, 14, 13.4, 12, HW.l, 1); q.ell(15, 18, 13.4, 13.4, HW.b, 1); q.ell(15, 18, 10, 10, HW.d, 1); for (let a = 0; a < 4; a++) { const t = a / 4 * Math.PI + .2; q.line(15 - Math.cos(t) * 11, 18 - Math.sin(t) * 11, 15 + Math.cos(t) * 11, 18 + Math.sin(t) * 11, HW.a, 2); } for (let a = 0; a < 60; a++) q.set(15 + Math.cos(a / 60 * TAU) * 12.6, 18 + Math.sin(a / 60 * TAU) * 12.6, a > 28 && a < 50 ? HW.hi : HW.c); q.ell(15, 18, 3.6, 3.6, IRON.l, 1); q.ell(14.4, 17, 1.6, 1.4, IRON.hi, 1); });
    part(p, 60, 0, 26, 17, q => { q.rect(3, 0, 2, 17, HW.b); q.poly([[5, 1], [22, 4], [5, 11]], '#e8b84a'); q.line(5, 2, 18, 4, '#fff0a8'); q.line(6, 10, 16, 6, '#b87a2a'); });
    return p;
  };
  // la carga cuelga del extremo de la pluma
  OVER.grua = (o, sx, sy, t) => { const a = Math.sin(t * .9 + o.x) * .1, L = 34 + Math.sin(t * .35 + o.x) * 7, x = sx + 119, y = sy + 30, ex = x + Math.sin(a) * L, ey = y + Math.cos(a) * L; X.globalAlpha = .3; X.drawImage(SH(28, 10), Math.round(ex - 14), sy + 128); X.globalAlpha = 1; X.fillStyle = INK; for (let i = 0; i <= L; i++) X.fillRect(Math.round(lerp(x, ex, i / L)), Math.round(y + i * Math.cos(a)), 1, 1); X.drawImage(o.x & 1 ? loadS(1) : memo('cargaP', () => { const p = new Pix(34, 42); p.rect(16, 0, 2, 5, IRON.a); for (const e of [5, 28]) p.line(17, 5, e, 16, '#e8cc90'); p.blit(crateP(24, 10, 16, '#c8844a', { st: 'farol' }), 4, 13); return p.outline(INK).cv(); }), Math.round(ex - 17), Math.round(ey)); };

  // fuente de la plaza: tres vasos de agua, cada uno con su borde, y el farol que nunca se apaga
  OS.fuenteg = () => {
    const p = new Pix(96, 112), s = '#dccfd6', w = '#54bce8', cx = 47, cy = 83, vaso = (q, x, y, r, ry, h) => { tubo(q, x, y, y + h, r, ry, s); q.ell(x, y, r, ry, '#fff8fa', 1); q.ell(x, y + .8, r - .6, ry - .7, s, 1); q.ell(x, y, r - 3, ry - 2, '#7a6c88', 1); q.ell(x, y + 1.2, r - 3.6, ry - 2.6, w, 1); };
    p.ell(cx + 4, cy + 9, 43, 17, AL('#173848', 100), 1);
    part(p, 0, 58, 96, 54, q => { const y = 25; tubo(q, cx, y, y + 8, 43, 17, '#cbbcc8', (u, v, x) => v > y + 6 ? '#9c8ca2' : (x + 80) % 14 === 0 ? '#9c8ca2' : '#cbbcc8'); q.ell(cx, y, 43, 17.4, '#fff8fa', 1); q.ell(cx, y + .9, 42.4, 16.7, s, 1); for (let k = 0; k < 20; k++) { const a = k / 20 * TAU; q.line(cx + Math.cos(a) * 38, y + Math.sin(a) * 14, cx + Math.cos(a) * 42.6, y + Math.sin(a) * 16.8, '#b4a4b6'); } q.ell(cx, y, 37.6, 13.6, '#7a6c88', 1); q.ell(cx, y + 1.6, 37, 12.2, w, 1); q.ell(cx, y + 1, 25, 8, '#74d0f2', 1); q.ell(cx, y + .6, 17, 5.4, '#a4e8fa', 1); });
    for (const [x, y] of [[18, 82], [28, 90], [40, 93], [62, 92], [75, 85], [70, 78]]) { p.ell(x, y, 2, 1, '#ffd860', 1); p.set(x - 1, y, '#fff4c0'); }
    part(p, cx - 10, 60, 21, 28, q => { for (let y = 1; y < 26; y++) { const r = 5 + Math.pow(y / 25, 2) * 3; for (let x = -Math.round(r); x <= r; x++) { const u = x / r; if (y < 23 + Math.sqrt(Math.max(0, 1 - u * u)) * 3) q.set(10 + x, y, sh(s, luz(u))); } } });
    part(p, cx - 27, 45, 55, 27, q => vaso(q, 27, 11, 25, 9, 4)); part(p, cx - 6, 36, 13, 18, q => tubo(q, 6, 2, 13, 4, 1.8, s));
    part(p, cx - 17, 26, 35, 19, q => vaso(q, 17, 8, 15, 6, 3));
    part(p, cx - 8, 25, 17, 12, q => { tubo(q, 8, 4, 6, 7, 3, '#c88a30'); disco(q, 8, 4, 7, 3, '#e8b040'); });
    part(p, cx - 10, 0, 21, 31, q => { for (let j = 0; j < 11; j++) { const r = 1 + j * .85; for (let x = -Math.round(r); x <= r; x++) q.set(10 + x, 1 + j, sh('#d8982e', x < -r * .2 ? .42 : x < r * .3 ? .1 : -.3)); } q.rect(1, 12, 19, 2, '#a86c22'); q.rect(1, 12, 19, 1, '#ffd870'); q.rect(3, 14, 15, 14, '#ffd870'); q.rect(4, 14, 5, 14, '#fffbe0'); q.poly([[10.5, 16], [14, 25], [7, 25]], '#ff8a3a'); q.rect(10, 21, 2, 4, '#ffe08a'); for (const x of [3, 17]) q.rect(x, 14, 1, 14, '#8a5a28'); q.rect(2, 27, 17, 2, '#c88a30'); });
    return p;
  };
  OVER.fuenteg = (o, sx, sy, t) => { for (let i = 0; i < 34; i++) { const k = (t * .9 + i / 34 * 3) % 1, e = i & 1 ? 1 : -1, a = i % 3; X.fillStyle = i % 4 ? '#c8f4ff' : '#ffffff'; if (a) X.fillRect(Math.round(sx + 47 + e * (13 + k * 6)), Math.round(sy + 36 + k * k * 20), 2, 3); else X.fillRect(Math.round(sx + 47 + e * (23 + k * 8)), Math.round(sy + 58 + k * k * 25), 2, 4); } };
  NOSH.add('fuenteg');

  OS.relojc = o => {
    const p = new Pix(38, 88), i = '#3f5468', cx = 18, fy = 18;
    part(p, 5, 66, 28, 22, q => { tubo(q, 13, 13, 15, 12, 4.4, sh(i, -.1)); disco(q, 13, 12.5, 12, 4.6, sh(i, .16)); tubo(q, 13, 7, 11, 8, 3, i); disco(q, 13, 7, 8, 3, sh(i, .24)); });
    part(p, cx - 7, 30, 15, 46, q => { for (let y = 1; y < 44; y++) { const r = y > 36 ? 3 + (y - 36) * .3 : 3; for (let x = -Math.round(r); x <= r; x++) q.set(7 + x, y, sh(i, luz(x / r))); } for (const y of [6, 24]) { tubo(q, 7, y, y + 2, 5, 1.6, i); disco(q, 7, y, 5, 1.6, sh(i, .34)); } });
    part(p, 0, 0, 38, 36, q => { q.ell(cx, fy - 3, 15, 13.5, sh(i, .38), 1); q.ell(cx, fy - 1.5, 15.4, 14.4, sh(i, .12), 1); q.ell(cx, fy + 1, 15, 14.6, sh(i, -.12), 1); q.ell(cx, fy + 1, 13, 12.6, '#a87428', 1); q.ell(cx, fy + .4, 12.6, 12.2, '#e8b84a', 1); q.ell(cx, fy + 1, 11, 10.6, o.on ? '#ffe28a' : '#d8ccc4', 1); q.ell(cx, fy + 1.8, 10.8, 9.8, o.on ? '#fff4b8' : '#fffaec', 1); });
    part(p, cx - 4, 0, 9, 8, q => { q.ell(4, 3.4, 3, 2.6, '#e8b84a'); q.set(3, 2, '#fff6c8'); });
    const y0 = fy + 1, h = o.hh || 0; for (let k = 0; k < 12; k++) { const x = cx + Math.sin(k / 12 * TAU) * 8.6, y = y0 - Math.cos(k / 12 * TAU) * 8.2; p.set(Math.round(x), Math.round(y), INK); if (k % 3 === 0) p.set(Math.round(x - Math.sin(k / 12 * TAU)), Math.round(y + Math.cos(k / 12 * TAU)), INK); }
    p.line(cx, y0, cx + Math.sin(h / 12 * TAU) * 5, y0 - Math.cos(h / 12 * TAU) * 5, '#a83a4a', 2); p.line(cx, y0, cx + Math.sin(h * TAU) * 7, y0 - Math.cos(h * TAU) * 7, INK); p.ell(cx, y0, 1, 1, '#e8b84a', 1); return p;
  };

  // buzón de columna, con la tapa abombada
  OS.buzonc = () => {
    const p = new Pix(24, 38), c = '#e0a02e';
    part(p, 2, 26, 20, 12, q => { tubo(q, 9, 5, 7, 8, 3, '#8a5a2a'); disco(q, 9, 5, 8, 3, '#b87a34'); });
    part(p, 3, 7, 18, 27, q => { tubo(q, 8, 3, 21, 7, 3, c); for (let x = -7; x <= 7; x++) { const e = Math.sqrt(1 - x * x / 53) * 3; q.set(8 + x, 20 + e, sh(c, -.4)); } q.rect(3, 9, 11, 3, INK); q.rect(3, 12, 11, 1, sh(c, .5)); q.rect(4, 15, 9, 7, '#fff4dc'); q.rect(4, 21, 9, 1, '#d8bc98'); q.line(4, 15, 8, 18, '#c89a6a'); q.line(12, 15, 8, 18, '#c89a6a'); q.rect(8, 18, 1, 1, '#d8484a'); });
    part(p, 0, 0, 24, 15, q => { tubo(q, 11, 7, 9, 10, 4, sh(c, -.1)); q.ell(11, 7, 10, 4.4, c, 1); q.ell(11, 5.4, 8, 4, sh(c, .22), 1); q.ell(9, 4, 4.6, 1.8, sh(c, .56), 1); });
    return p;
  };

  // arbusto por pisos, como las copas; las flores miran hacia arriba
  OS.bush = o => {
    const p = new Pix(32, 31), rp = RAMPS.oak[o.sea || 0].map(C); crown(p, 15, 2, [[10, 9], [18, 13], [26, 14]], rp, { lw: 6, amp: 2.4, sd: 2, droop: 5 }); p.outline();
    if (o.b) for (const [x, y, g] of [[11, 7, 0], [20, 8, 0], [7, 14, 0], [15, 14, 1], [24, 15, 0], [11, 21, 1], [20, 21, 1]]) {
      if (o.sea === 1) { p.ell(x, y + 1, 2.4, 2.4, rp[0], 1); p.ell(x, y, 2, 2, '#7a48b8'); p.set(x - 1, y - 1, '#d8b8ff'); continue; }
      const r = g ? 3 : 2.3; p.ell(x, y + 1.4, r + .8, r * .8 + .8, rp[0], 1); p.ell(x, y, r + .4, r * .8, '#ffffff', 1); for (const e of [-1, 1]) p.set(x + e * 2, y + (g ? 2 : 1), '#d4dcec'); p.rect(x - 1, y - (g ? 1 : 0), 2, g ? 2 : 1, '#f09838'); if (g) p.set(x - 1, y - 1, '#ffd070');
    }
    return p;
  };

  // casa del árbol: el roble crece detrás y asoma por encima del tejado de musgo; puerta en medio y una ventana a cada lado
  OS.tronco = o => {
    const W = 164, H = 172, p = new Pix(W, H), sea = o.sea || 0, L = rampOf(LEAF.oak[sea]), B = '#94623e', bl = sh(B, .26), bd = sh(B, -.26), bk = sh(B, -.5), cx = 90, base = 162, ale = 126, rf = C(sea === 3 ? '#8aa898' : '#6a8f4a');
    const corteza = (q, f, y0, y1) => { for (let y = y0; y < y1; y++) { const [a, b] = f(y); for (let x = Math.round(a); x <= b; x++) { const u = (x - a) / (b - a), w = x + Math.sin(y * .1 + x * .06) * 2.6 + 40, k = w % 7, nudo = hash(Math.floor(w / 7), y >> 4, 5) < .25 && (y & 15) < 2; q.set(x, y, k < 1 || nudo ? bk : k < 2.3 ? (u > .72 ? B : bl) : k > 5.4 ? bd : u > .8 ? bd : B); } } };
    const copa = (x, y, h, r, e) => part(p, 0, 0, W, H, q => canopy(q, x, y, h, f => r * Math.pow(Math.max(.03, Math.sin((f * .9 + .04) * Math.PI)), e) + 3, L));
    part(p, 0, 0, W, H, q => { corteza(q, y => { const t = Math.max(0, y - 62) * .4; return [75 - t, 105 + t]; }, 40, 84); for (const e of [-1, 1]) { q.line(cx + e * 12, 62, cx + e * 34, 44, e < 0 ? B : bd, 7); q.line(cx + e * 12, 59, cx + e * 33, 41, bl, 2); } });
    copa(52, 16, 38, 22, .55); copa(128, 18, 36, 21, .55); copa(cx, 5, 53, 38, .55); somb(p, 70, 57, 40, 5);
    // pared de corteza con raíces
    part(p, 0, 0, W, H, q => { corteza(q, y => { const t = Math.pow(Math.max(0, (y - 142) / 21), 2); return [42 - t * 8, 138 + t * 8]; }, ale - 6, base + 1); for (const [x, x2] of [[27, 44], [153, 136]]) { q.poly([[x, base + 1], [x2, base - 14], [x2, base + 1]], B); q.line(x, base, x2, base - 13, bl); } });
    somb(p, 38, ale + 3, 104, 5);
    part(p, 0, 0, W, H, q => { techoV(q, 31, 149, 74, ale, rf, 4, { paja: 1, p: .16 }); q.rect(31, ale, 119, 3, sh(rf, -.42)); for (let x = 32; x < 149; x += 3) q.rect(x, ale + 3, 2, 1 + (hash(x, 1) * 2 | 0), sh(rf, -.3)); nieveV(q, sea, 14); }); for (let k = 0; k < 7; k++) { const r = Math.round(30 * Math.sqrt(1 - k * k / 49)); somb(p, cx - r, 75 + k, r * 2, 1, -.2); }
    if (sea !== 3) for (const [x, y, c] of [[62, 92, '#ffffff'], [104, 88, '#ffd45a'], [74, 104, '#ff9ac0'], [116, 101, '#ffffff'], [92, 97, '#ff9ac0']]) { p.rect(x - 1, y, 3, 1, c); p.rect(x, y - 1, 1, 3, c); p.set(x, y, '#e8903a'); p.rect(x - 1, y + 2, 3, 1, sh(rf, -.3)); }
    chimV(p, 122, 66, 30, '#b4a89c', 'ash'); if (sea === 3) p.rect(122, 62, 15, 2, '#f8fcff');
    door2(p, cx - 8, base - 29, '#c0503c', 1); steps2(p, cx - 13, H - 14, 26);
    for (const x of [46, 120]) { win2(p, x, base - 32, o.lit, 0, 0); part(p, x - 4, base - 20, 22, 10, q => { q.rect(1, 3, 19, 5, HW.a); q.rect(1, 3, 19, 1, HW.hi); q.rect(1, 7, 19, 1, HW.c); for (let k = 0; k < 5; k++) { q.rect(2 + k * 3.6, 1, 3, 2, '#4a9a58'); q.set(3 + k * 3.6 | 0, 1, sea === 3 ? '#ffffff' : ['#ff8ab0', '#ffd45a', '#ffffff'][k % 3]); } }); }
    part(p, 105, base - 34, 11, 19, q => { q.rect(1, 1, 6, 2, IRON.a); q.rect(5, 3, 1, 2, IRON.b); q.poly([[5, 4], [9, 8], [1, 8]], IRON.l); q.rect(2, 8, 7, 7, '#ffd870'); q.rect(4, 9, 3, 5, '#fff6c8'); q.rect(1, 15, 9, 2, IRON.a); });
    for (const [x, y, r] of [[34, base - 4, 5], [42, base + 2, 4], [146, base, 4]]) part(p, x - 7, y - 6, 15, 13, q => { q.rect(6, 5, 3, 6, '#f8ecd8'); q.ell(7, 5, r, r * .8, '#e0566a'); q.ell(6, 3.4, r * .5, r * .3, '#ff9aa4', 1); q.set(5, 5, '#fff'); q.set(9, 4, '#fff'); });
    return p;
  };
  OVER.tronco = (o, sx, sy, t) => { if (G.sea === 3 || G.night > .1) smoke(sx + 129, sy + 60, t); };
  // Teatro Lucerna: azotea con antepecho, cúpula redonda vista desde arriba y marquesina con vuelo
  const teatro = (sea, lit) => memo(['teatro', sea, lit].join(), () => {
    const W = 156, H = 156, p = new Pix(W, H), base = 152, cx = 78, B = BLD.cteat, c = B.city.c, tr = B.city.t, rf = sea === 3 ? mix(B.roof, '#ffffff', .2) : B.roof, nv = sea === 3, su = nv ? '#e4eefa' : '#d2a890';
    p.rect(5, 104, 146, base - 103, OUT); cwall(p, 6, 104, 144, base - 104, c); p.rect(6, base - 6, 144, 6, '#a89ca4'); p.rect(6, base - 7, 144, 1, OUT);
    for (const x of [6, 145]) for (let y = 112; y < base - 8; y += 8) { p.rect(x, y, 5, 5, tr); p.rect(x, y + 4, 5, 1, sh(tr, -.25)); }
    for (const x of [15, 36, 110, 131]) cwin(p, x, base - 26, 11, 14, tr, lit && x !== 36, 2);
    for (const [x, k] of [[53, '#4a6ab0'], [92, '#3f8a72']]) part(p, x, base - 28, 14, 20, q => { q.rect(1, 1, 11, 17, '#c8902e'); q.rect(1, 1, 11, 1, '#ffe08a'); q.rect(2, 2, 9, 15, k); q.ell(6, 7, 2.6, 2.6, '#ffe8b0', 1); q.rect(4, 12, 5, 1, '#fff4dc'); q.rect(3, 14, 7, 1, '#fff4dc'); });
    p.rect(68, base - 29, 20, 29, OUT); p.rect(69, base - 28, 18, 28, tr); p.rect(71, base - 26, 14, 26, B.door[1]); p.rect(71, base - 26, 2, 26, sh(B.door[1], .28)); p.rect(78, base - 26, 1, 26, sh(B.door[1], -.4)); for (const x of [73, 80]) p.rect(x, base - 23, 4, 9, lit ? '#ffe49a' : '#6f8cb0'); for (const x of [76, 80]) p.rect(x, base - 11, 1, 3, '#fff0a0');
    somb(p, 6, 109, 144, 4);
    part(p, 0, 0, W, 114, q => {
      q.rect(4, 8, 148, 93, tr); q.rect(4, 8, 148, 1, sh(tr, .5)); q.rect(4, 8, 1, 93, sh(tr, .4)); q.rect(149, 9, 3, 92, sh(tr, -.14)); // antepecho visto desde arriba
      q.rect(10, 13, 136, 84, sh(tr, -.5)); q.rect(11, 14, 134, 6, sh(tr, -.3)); // cara interior del fondo
      for (let y = 20; y < 96; y++) for (let x = 11; x < 145; x++) { const r = (y - 20) / 9 | 0, k = (y - 20) % 9 === 8 || (x + (r & 1) * 8) % 16 === 0; q.set(x, y, sh(su, (k ? -.12 : hash((x + (r & 1) * 8) >> 4, r, 4) * .1 - .03) + (x < 15 || y < 23 ? -.2 : 0))); }
      q.rect(4, 101, 148, 9, sh(tr, -.1)); q.rect(4, 101, 148, 1, sh(tr, .5)); for (let x = 7; x < 150; x += 5) q.rect(x, 105, 3, 3, sh(tr, -.34)); q.rect(4, 109, 148, 1, sh(tr, -.42));
      if (nv) { q.rect(4, 8, 148, 4, '#f8fcff'); q.rect(4, 97, 148, 4, '#f8fcff'); }
    });
    for (const x of [18, 124]) part(p, x, 40, 16, 27, q => { q.rect(1, 1, 13, 19, sh(tr, .1)); q.rect(3, 3, 9, 15, lit ? '#ffe28a' : '#7ab4d0'); q.line(4, 13, 10, 5, lit ? '#fffbe0' : '#d0f0fa', 2); q.rect(3, 10, 9, 1, sh(tr, -.2)); q.rect(1, 20, 13, 4, sh(tr, -.35)); }); // claraboyas
    for (let y = 0; y < 62; y++) for (let x = 0; x < 100; x++) if (((x - 50) / 47) ** 2 + ((y - 31) / 31) ** 2 <= 1 && x + 37 < 145 && y + 36 < 96) { const v = p.get(x + 37, y + 36); if (v) p.set(x + 37, y + 36, sh(v, -.24)); }
    part(p, 0, 0, W, 104, q => {
      const R = 39, cy = 58, co = .67, se = .74;
      tubo(q, cx, cy, cy + 7, 41, 29, sh(tr, -.06), (u, y, x) => (x + 82) % 9 < 4 && y > cy + 1 && y < cy + 6 ? lit ? '#ffc85a' : '#5a7898' : sh(tr, -.06)); q.ell(cx, cy, 41, 29.4, sh(tr, .4), 1); q.ell(cx, cy + 1, 40, 28.6, sh(tr, -.16), 1);
      // media esfera: cada punto lleva su longitud y su latitud, así los nervios se juntan en la punta
      for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) { const u = x / R, v = y / R, z = 1 - u * u - v * v; if (z < 0) continue; const w = Math.sqrt(z), Y = -v * co + w * se, Z = v * se + w * co; if (Y < 0) continue; const lat = Math.asin(Math.min(1, Y)), g = (Math.atan2(u, Z) / TAU + 1) * 12, f = Math.abs(g - Math.round(g)) * Math.cos(lat) * R * TAU / 12, l = -u * .6 + Y * .5 + Z * .35, k = l > .85 ? .3 : l > .62 ? .14 : l > .3 ? 0 : l > .05 ? -.16 : -.32; q.set(cx + x, cy + y, lat < .07 ? sh('#e8b84a', k) : f < .9 && lat < 1.3 ? sh(rf, k + .26) : Math.abs(lat - .62) < .022 ? sh(rf, k - .14) : nv && lat > .8 ? sh('#f4faff', Math.min(0, k)) : sh(rf, k)); }
    });
    part(p, cx - 9, 7, 19, 32, q => { tubo(q, 9, 23, 25, 7, 3, '#c8902e'); disco(q, 9, 23, 7, 3, '#e8b84a'); tubo(q, 9, 14, 22, 4, 2, lit ? '#ffe28a' : '#f4dca4'); for (const x of [5, 9, 13]) q.rect(x, 14, 1, 10, '#a86c22'); for (let j = 0; j < 9; j++) { const r = 1 + j * .7; for (let x = -Math.round(r); x <= r; x++) q.set(9 + x, 6 + j, sh('#d8982e', x < -r * .2 ? .42 : x < r * .3 ? .1 : -.3)); } q.rect(8, 1, 2, 6, '#ffe08a'); });
    for (const [x, y] of [[8, 10], [148, 10], [8, 98], [148, 98]]) part(p, x - 6, y - 9, 13, 15, q => { tubo(q, 6, 9, 11, 4, 2, sh(tr, -.1)); q.ell(6, 5, 3.6, 3.6, '#e8b84a', 1); q.ell(5, 4, 1.6, 1.4, '#fff0b0', 1); });
    part(p, 38, 101, 80, 26, q => { // marquesina
      q.poly([[8, 1], [71, 1], [78, 11], [1, 11]], '#8a3a4c'); q.rect(8, 1, 63, 1, '#c86a78'); for (let x = 16; x < 70; x += 12) q.line(x, 2, x + (x - 39) * .1, 10, '#742c3e'); if (nv) q.poly([[9, 2], [70, 2], [74, 7], [5, 7]], '#f4faff');
      q.rect(1, 11, 78, 13, '#5a2a3a'); q.rect(1, 11, 78, 1, '#e8b84a'); q.rect(1, 23, 78, 1, '#e8b84a'); q.rect(7, 13, 66, 9, lit ? '#fff2c0' : '#fff4dc'); for (let y = 13; y < 22; y += 3) for (const x of [3, 75]) q.rect(x, y, 2, 2, lit ? '#fffbd0' : '#ffd45a');
      const n = [...'TEATRO'].reduce((a, ch) => a + GLY[ch].w + 1, 0) - 1; ptext(q, 'TEATRO', 40 - (n >> 1), 14, '#a83a4a'); });
    somb(p, 40, 127, 76, 4); return p.cv();
  });
  const cityP = cityB; cityB = function (b, sea, lit) { return b === 'cteat' ? teatro(sea, lit) : cityP(b, sea, lit); };

  // casco con la cubierta a la vista: eje(u) es la línea central, b(u) la manga de 0 a 1 y D su medio fondo en pantalla
  const casco = (q, x0, x1, eje, D, b, bot, c, seed) => {
    const trim = '#fbe6bc';
    for (let x = x0; x <= x1; x++) {
      const u = (x - x0) / (x1 - x0), m = eje(u), w = b(u), f = Math.round(m - D * w), n = Math.round(m + D * w), z = Math.round(bot(u));
      for (let y = f; y < n; y++) { const k = Math.round((y - m) / Math.max(.25, w)) + 40, r = k >> 2; q.set(x, y, y === f ? sh(trim, .5) : y === f + 1 ? trim : y < f + 5 ? sh(c, y === f + 2 ? -.5 : -.34) : y > n - 3 ? sh(HW.a, -.3) : k % 4 === 0 || (x + r * 13) % 27 === 0 ? HW.b : sh(HW.l, (hash(r, (x + r * 13) / 27 | 0, 7) - .5) * .16)); }
      for (let y = n - 1; y <= z; y++) { const d = y - n + 1, t = d / Math.max(1, z - n), i = Math.floor((d - 3) / 5), k = (d - 3) % 5; let v; if (d < 3) v = d === 0 ? sh(trim, .5) : d === 1 ? trim : sh(trim, -.42); else { v = sh(c, (hash(i, seed, 6) - .5) * .12 - t * .22 - (u > .8 ? (u - .8) * .9 : 0) + (u < .3 ? .05 : 0)); if (k === 4) v = sh(v, -.3); else if (k === 0) v = sh(v, .16); if (k !== 4 && (x + i * 11) % 23 === 0) v = sh(v, -.26); if (z - y < 3) v = sh('#e8d4b0', z - y === 2 ? 0 : -.3); } q.set(x, y, v); }
    }
  };
  const manga = (a, e) => u => u < e ? a + (1 - a) * Math.sin(u / e * Math.PI / 2) : Math.pow(Math.max(0, 1 - Math.pow((u - e) / (1 - e), 2.4)), .8);
  const rollo = (p, x, y) => part(p, x - 7, y - 5, 15, 11, q => { q.ell(7, 6, 5.6, 3.4, '#a87e4c', 1); q.ell(7, 5, 5.6, 3.2, '#e8cc90', 1); q.ell(7, 5, 3.8, 2, '#a87e4c', 1); q.ell(7, 5, 2.8, 1.3, '#e8cc90', 1); q.ell(7, 5, 1.2, .6, '#6a4438', 1); });

  OS.velero = o => {
    const c = o.c || '#c8485a', p = new Pix(116, 134), mx = 55, em = { '#4a6ab0': 'luna', '#5a9a6a': 'pino' }[c] || 'farol';
    part(p, 0, 0, 116, 124, q => casco(q, 5, 110, u => 89 - Math.pow(Math.max(0, (u - .42) / .58), 2.2) * 7 - Math.pow(Math.max(0, (.3 - u) / .3), 2) * 2, 12, manga(.74, .4), u => u < .08 ? 121 - Math.pow((.08 - u) / .08, 2) * 8 : u > .6 ? 121 - Math.pow((u - .6) / .4, 1.9) * 31 : 121, c, c.charCodeAt(2)));
    for (const x of [24, 40, 56, 72]) { p.ell(x, 111, 4, 4, '#e8b84a', 1); p.ell(x, 111, 2.6, 2.6, o.on ? '#ffe28a' : '#5aa8c8', 1); p.set(x - 1, 110, '#e8fbff'); }
    somb(p, 44, 83, 5, 13); somb(p, 60, 80, 30, 6);
    // camarote: techo visto desde arriba y pared baja con ventanas
    part(p, 11, 71, 34, 28, q => { boards(q, 2, 13, 29, 12, '#e8b878', { v: 1, s: 5 }); for (let y = 1; y < 14; y++) for (let x = 1; x < 32; x++) q.set(x, y, shingle(x, y, sh(c, x < 6 ? .06 : x > 26 ? -.24 : -.08), 3)); q.rect(1, 1, 31, 1, sh(c, .45)); q.rect(1, 13, 31, 1, sh(c, -.5)); q.rect(12, 4, 9, 6, HW.d); q.rect(13, 5, 7, 4, o.on ? '#ffe28a' : '#8ad4e8'); q.rect(13, 5, 7, 1, '#e8fbff'); for (const x of [5, 20]) { q.rect(x - 1, 16, 9, 7, HW.d); q.rect(x, 17, 7, 5, o.on ? '#ffe28a' : '#8ad4e8'); q.rect(x, 17, 7, 1, o.on ? '#fff6c0' : '#c8f0f8'); q.rect(x + 3, 17, 1, 5, HW.d); } });
    part(p, 66, 82, 16, 13, q => { q.rect(1, 1, 13, 8, HW.a); q.rect(1, 1, 13, 1, HW.hi); for (const x of [5, 9]) q.rect(x, 2, 1, 7, HW.c); q.rect(1, 9, 13, 2, HW.c); }); rollo(p, 90, 87);
    // palo, botavara, vela mayor hinchada y foque
    part(p, mx - 6, 84, 13, 9, q => { tubo(q, 6, 3, 4, 5, 2.4, HW.b); disco(q, 6, 3, 5, 2.4, HW.l); });
    part(p, mx - 3, 2, 8, 88, q => { for (let x = 0; x < 5; x++) q.rect(1 + x, 2, 1, 84, x < 1 ? HW.hi : x < 3 ? HW.a : HW.c); q.ell(3, 2, 2.4, 1.6, '#e8b84a', 1); }); p.line(mx + 2, 7, 109, 80, '#7a5a4a'); p.line(mx - 1, 7, 8, 80, '#7a5a4a');
    part(p, 8, 68, 48, 9, q => { q.line(2, 5, 45, 2, HW.b, 3); q.line(2, 4, 45, 1, HW.hi); });
    part(p, 0, 0, 116, 84, q => { for (let i = 0; i < 40; i++) { const u = i / 39, a = 11 + Math.pow(u, 1.5) * 51, z = 62 + Math.sin(u * Math.PI) * 7 + u * 3; for (let y = Math.round(a); y <= z; y++) { const d = z - y; let v = sh('#fff2d8', u < .1 ? -.16 : u < .24 ? 0 : u < .55 ? .3 : u < .78 ? -.06 : -.2); if (Math.round(d) % 13 === 12) v = sh(v, -.2); if (d < 4) v = sh(c, d < 1 ? -.3 : 0); else if (y - a < 1.5) v = sh(v, .4); q.set(mx - 3 - i, y, v); } } });
    part(p, 0, 0, 116, 84, q => { for (let i = 0; i < 46; i++) { const u = i / 45, a = 10 + u * 61, z = 60 + Math.sin(u * Math.PI) * 7 + u * 13; for (let y = Math.round(a); y <= z; y++) { const k = Math.floor((z - y) / 10) & 1 ? '#fff2d8' : c; q.set(mx + 5 + i, y, sh(k, u < .12 ? -.16 : u < .45 ? .16 : u < .7 ? 0 : -.18)); } } });
    MARK[em].forEach((r, j) => [...r].forEach((h, i) => { if (h === '#') p.rect(mx - 25 + i * 2, 44 + j * 2, 2, 2, sh(c, -.08)); }));
    part(p, 93, 64, 13, 22, q => farol(q, 1, 1, o.on, '#c8902e'));
    part(p, 83, 97, 13, 13, q => { q.ell(6, 6, 5, 5, '#fff4e0', 1); q.ell(6, 6, 2, 2, HW.c, 1); for (const [x, y] of [[6, 2], [6, 10], [2, 6], [10, 6]]) q.rect(x - 1, y - 1, 3, 3, '#e8573a'); });
    return mirror(p, 122, 12);
  };

  OS.barca = o => {
    const c = '#2f8f86', p = new Pix(84, 92);
    part(p, 0, 0, 84, 80, q => casco(q, 2, 81, u => 51 - Math.pow(Math.max(0, (u - .42) / .58), 2.2) * 8, 12, manga(.76, .4), u => u < .07 ? 77 - Math.pow((.07 - u) / .07, 2) * 6 : u > .66 ? 77 - Math.pow((u - .66) / .34, 1.9) * 26 : 77, c, 9));
    somb(p, 52, 44, 5, 14); rollo(p, 69, 46);
    part(p, 7, 13, 47, 45, q => { boards(q, 3, 20, 40, 22, '#f4dcae', { v: 1, s: 5, seed: 8 }); q.rect(3, 21, 40, 3, sh('#f4dcae', -.36)); for (let y = 1; y < 21; y++) for (let x = 1; x < 45; x++) q.set(x, y, x < 3 || x > 42 || y < 3 ? sh('#ff9a78', x > 42 ? -.3 : 0) : shingle(x, y, sh('#c8543e', x < 14 ? .1 : x > 34 ? -.16 : 0), 6)); q.rect(1, 1, 44, 1, '#ffc0a0'); q.rect(1, 19, 44, 2, '#8a3430'); for (const x of [6, 19]) { q.rect(x - 1, 25, 12, 11, HW.c); q.rect(x, 26, 10, 9, o.on ? '#ffe28a' : '#7accdc'); q.rect(x, 26, 10, 3, o.on ? '#fff6c0' : '#c0f0f4'); q.rect(x + 5, 26, 1, 9, HW.c); q.line(x + 1, 33, x + 4, 29, '#f0ffff'); } q.rect(33, 25, 9, 17, HW.c); q.rect(34, 26, 7, 16, '#4a7ab0'); q.rect(34, 26, 1, 16, '#8ab4dc'); q.ell(37, 30, 2, 2, o.on ? '#ffe28a' : '#c0f0f4', 1); });
    somb(p, 25, 24, 7, 5); part(p, 11, 1, 17, 30, q => { tubo(q, 8, 6, 24, 5, 2.4, '#e8573a', (u, y) => y > 11 && y < 16 ? '#fff4e0' : '#e8573a'); tubo(q, 8, 5, 8, 6, 3, IRON.b); disco(q, 8, 5, 6, 3, IRON.l); q.ell(8, 5, 4, 1.8, '#1c1426', 1); });
    part(p, 57, 4, 24, 50, q => { q.rect(2, 1, 3, 46, HW.a); q.rect(2, 1, 1, 46, HW.hi); q.rect(4, 1, 1, 46, HW.c); q.poly([[5, 3], [20, 7], [5, 13]], '#e8b84a'); q.line(5, 4, 17, 7, '#fff0a8'); q.rect(8, 6, 4, 3, '#a83a3a'); });
    part(p, 62, 27, 13, 22, q => farol(q, 1, 1, o.on, '#c8902e'));
    for (const x of [14, 32, 50]) { p.line(x, 61, x, 65, '#e8cc90'); part(p, x - 6, 63, 13, 13, q => { q.ell(6, 6, 5, 5, '#4a4256', 1); q.ell(6, 5.4, 4.4, 4, '#6a6078', 1); q.ell(6, 6, 2.2, 2.2, sh(c, -.4), 1); }); }
    part(p, 60, 59, 12, 10, q => stamp(q, 2, 1, MARK.ancla, '#ffe8a8'), sh(c, -.5));
    return mirror(p, 78, 11);
  };
  OVER.barca = (o, sx, sy, t, k) => { foamLine(11, 6, 18)(o, sx, sy, t, k); smoke(sx + 19, sy + 4, t); };

  /* ---- salón visto desde arriba: se ven el asiento, los cojines y el lomo de los brazos ---- */
  const ROLLO = [.3, .52, .4, .24, .08, -.06, -.18, -.3];
  // rollo de tela tumbado (brazo) y de pie (respaldo de lado), con las puntas redondas
  const brazo = (q, x, y, w, h, c) => { for (let j = 0; j < h; j++) { const e = j === 0 || j === h - 1 ? 2 : j === 1 ? 1 : 0; q.rect(x + e, y + j, w - e * 2, 1, sh(c, ROLLO[Math.floor(j / h * 8)])); } };
  const lomo = (q, x, y, w, h, c) => { for (let i = 0; i < w; i++) { const e = i === 0 || i === w - 1 ? 3 : i === 1 || i === w - 2 ? 1 : 0; q.rect(x + i, y + e, 1, h - e, sh(c, ROLLO[Math.floor(i / w * 8)])); } };
  const voluta = (q, x, y, r, c) => { q.ell(x, y, r, r, sh(c, .2), 1); q.ell(x, y, r - 1.4, r - 1.4, sh(c, -.3), 1); q.ell(x - .3, y - .3, r - 2.4, r - 2.4, sh(c, .34), 1); };
  const plaza = (q, x, y, w, h, c) => { q.rect(x, y, w, h, sh(c, .24)); q.rect(x + 1, y + 1, w - 2, 1, sh(c, .5)); q.rect(x + 1, y + 1, 1, h - 2, sh(c, .4)); q.rect(x + w - 1, y, 1, h, sh(c, -.12)); q.rect(x, y + h - 1, w, 1, sh(c, -.12)); for (const [a, b] of [[0, 0], [w - 1, 0], [0, h - 1], [w - 1, h - 1]]) q.set(x + a, y + b, sh(c, -.4)); };
  const cojinP = (p, x, y, k) => part(p, x, y, 14, 13, q => { q.poly([[2, 3], [10, 1], [12, 9], [4, 11]], k); q.line(3, 3, 10, 1, sh(k, .45)); q.line(4, 10, 11, 9, sh(k, -.25)); q.line(5, 5, 9, 8, '#fff0dc'); q.line(9, 4, 6, 9, '#fff0dc'); });
  const patas = (p, L, y) => { for (const x of L) part(p, x, y, 6, 6, q => { q.rect(1, 1, 4, 3, HW.c); q.rect(1, 1, 1, 3, HW.a); }); };
  // asiento de lado, con el respaldo a la izquierda; n plazas
  const deLado = (H, n, c, k) => {
    const p = new Pix(32, H), b = H - 5, y1 = b - 13, d = sh(c, -.2); patas(p, [2, 23], b - 2);
    part(p, 6, 4, 24, 12, q => brazo(q, 1, 1, 21, 9, c));
    part(p, 8, 11, 21, y1 - 8, q => { const h = y1 - 11, u = h / n; for (let i = 0; i < n; i++) plaza(q, 1, 1 + Math.round(i * u), 16, Math.round((i + 1) * u) - Math.round(i * u), c); q.rect(17, 1, 2, h, d); });
    if (k) cojinP(p, 11, 13, k);
    part(p, 0, 0, 13, b + 1, q => { lomo(q, 1, 1, 11, b - 2, c); q.rect(1, b - 11, 11, 10, d); q.rect(1, b - 11, 11, 1, sh(c, .3)); q.rect(1, b - 10, 1, 9, c); voluta(q, 6, b - 6, 3.6, c); for (let y = 9; y < b - 14; y += 8) { q.set(7, y, sh(c, -.55)); q.set(6, y - 1, sh(c, .5)); } });
    part(p, 9, y1 - 3, 22, 17, q => { brazo(q, 1, 1, 20, 7, c); q.rect(1, 7, 20, 8, d); q.rect(1, 7, 20, 1, sh(c, -.42)); q.rect(2, 9, 12, 1, sh(c, -.06)); q.rect(1, 14, 20, 1, sh(c, -.42)); voluta(q, 17, 6, 3.6, c); });
    return p;
  };
  OS.sofal = o => { const p = deLado(54, 2, o.c || '#e8b84c', o.q || '#e8707a'); return o.f ? p.flip() : p; };
  OS.armch = o => { // sillón de una plaza, de lado: respaldo alto, cojín claro que asoma y el brazo de delante más corto
    const c = o.c || '#3f8a7a', d = sh(c, -.22), k = sh(c, .42), p = new Pix(36, 46), b = 41; patas(p, [3, 24], b - 2);
    part(p, 8, 12, 22, 12, q => brazo(q, 1, 1, 18, 8, sh(c, -.06)));
    part(p, 8, 17, 27, 18, q => { q.rect(1, 9, 22, 8, d); for (let y = 1; y < 14; y++) { const e = y < 2 || y > 12 ? 3 : y < 3 || y > 11 ? 1 : 0; q.rect(1, y, 25 - e, 1, y > 9 ? sh(c, .12) : k); } q.rect(3, 2, 18, 1, sh(c, .66)); q.rect(1, 10, 25, 1, sh(c, -.1)); });
    part(p, 0, 0, 14, b + 1, q => { lomo(q, 1, 1, 12, b - 2, c); q.rect(2, 3, 9, 1, sh(c, .6)); q.rect(1, b - 9, 12, 8, d); for (const y of [11, 19]) { q.set(8, y, sh(c, -.55)); q.set(7, y - 1, sh(c, .5)); } });
    part(p, 11, 10, 13, 15, q => { q.poly([[2, 2], [8, 1], [11, 11], [4, 13]], '#f4dcae'); q.line(3, 2, 8, 1, '#fff6dc'); q.line(4, 12, 10, 11, '#c89a5c'); q.line(5, 4, 8, 10, '#e0785a'); });
    part(p, 3, b - 15, 26, 16, q => { brazo(q, 1, 1, 23, 7, c); q.rect(1, 7, 22, 8, d); q.rect(1, 7, 22, 1, sh(c, -.45)); q.rect(3, 9, 14, 4, sh(c, -.12)); q.rect(1, 14, 22, 1, sh(c, -.45)); voluta(q, 20, 6, 4, c); });
    return o.f ? p.flip() : p;
  };

  // de espaldas: el respaldo delante y, al otro lado, los cojines del asiento
  OS.sofab = o => {
    const c = o.c || '#e8b84c', p = new Pix(54, 40), d = sh(c, -.2); patas(p, [3, 45], 33);
    part(p, 5, 1, 44, 19, q => { q.rect(1, 1, 42, 2, d); for (const x of [2, 22]) plaza(q, x, 3, 20, 13, c); }); cojinP(p, 32, 3, o.q || '#e8707a');
    for (const x of [0, 43]) part(p, x, 1, 11, 33, q => { lomo(q, 1, 1, 9, 30, c); });
    part(p, 1, 13, 52, 24, q => {
      for (let x = 1; x < 51; x++) { const u = Math.abs(x - 25.5) / 25, a = Math.round(1 + Math.pow(u, 3) * 4); for (let y = a; y < 22; y++) { const k = y - a; q.set(x, y, k < 6 ? sh(c, [.4, .54, .42, .26, .1, -.04][k]) : sh(c, (x < 3 ? -.02 : x > 47 ? -.3 : -.15) - (y > 18 ? .14 : 0))); } }
      for (const x of [17, 34]) { q.line(x, 8, x, 18, sh(c, -.36)); q.line(x + 1, 8, x + 1, 18, sh(c, .06)); } for (const x of [9, 26, 43]) { q.rect(x - 1, 12, 2, 2, sh(c, -.5)); q.set(x - 1, 11, sh(c, .3)); q.line(x - 3, 15, x - 1, 14, sh(c, -.3)); q.line(x + 2, 15, x, 14, sh(c, -.3)); }
      q.rect(1, 19, 50, 1, sh(c, -.46)); for (let x = 3; x < 50; x += 3) q.set(x, 21, sh(c, .1));
    });
    return p;
  };

  OS.sofag = o => {
    const c = o.c || '#e8b84c', p = new Pix(56, 42), d = sh(c, -.22), k = o.q || '#e8707a'; patas(p, [3, 47], 35);
    part(p, 3, 0, 50, 24, q => { for (let x = 1; x < 49; x++) { const u = Math.abs(x - 24.5) / 24, a = Math.round(1 + Math.pow(u, 3) * 5); for (let y = a; y < 23; y++) { const j = y - a; q.set(x, y, sh(c, j < 5 ? [.34, .54, .44, .3, .14][j] : x > 44 ? -.2 : 0)); } } for (const x of [9, 19, 30, 40]) { q.set(x, 10, INK); q.set(x - 1, 9, sh(c, .5)); q.line(x - 2, 12, x, 11, d); q.line(x + 2, 12, x, 11, d); } });
    part(p, 6, 17, 44, 20, q => { for (const [x, w] of [[1, 14], [15, 14], [29, 14]]) plaza(q, x, 1, w, 11, c); q.rect(1, 12, 42, 6, d); q.rect(1, 12, 42, 1, sh(c, -.45)); for (let x = 3; x < 42; x += 3) q.set(x, 17, c); });
    for (const x of [0, 45]) part(p, x, 9, 11, 28, q => { lomo(q, 1, 1, 9, 16, c); q.rect(1, 16, 9, 11, d); q.rect(1, 16, 1, 11, c); q.rect(3, 20, 1, 5, sh(c, .1)); voluta(q, 5, 15.5, 4, c); });
    cojinP(p, 10, 9, k); cojinP(p, 32, 9, k);
    if (o.k === 'flor') { const r = GR0(); for (let i = 0; i < 10; i++) { const x = 7 + i * 4.5, u = Math.abs(x - 27.5) / 24; part(p, Math.round(x) - 3, Math.round(Math.pow(u, 3) * 5) - 1, 8, 8, q => { q.ell(3, 4, 2.6, 2.2, r[2], 1); if (i % 2) { q.ell(3, 3, 1.8, 1.6, i % 4 === 1 ? '#ff9ab8' : '#fff4e4', 1); q.set(3, 3, '#ffcf5a'); } }); } }
    return p;
  };

  const tazaP = (p, x, y) => part(p, x, y, 13, 11, q => { q.ell(5, 7, 4.6, 2.2, '#e4d8ea', 1); q.rect(2, 3, 6, 4, '#fff8f0'); q.rect(3, 7, 4, 1, '#d8c8dc'); q.ell(4.5, 3, 3, 1.4, '#fff8f0', 1); q.rect(3, 3, 4, 1, '#a8603a'); q.set(8, 4, '#fff8f0'); q.set(9, 5, '#fff8f0'); q.set(8, 6, '#fff8f0'); });
  // mesa redonda: tapa ancha con tapete, canto torneado y pie central
  OS.mredo = o => {
    const M = mdO(o), c = o.c || '#2f7468', l = sh(c, .28), cr = '#f4e2c0', p = new Pix(52, 54), cx = 25, cy = 22;
    part(p, 8, 38, 35, 16, q => { tubo(q, 17, 9, 11, 13, 3.4, M.b); disco(q, 17, 9, 13, 3.6, M.a); tubo(q, 17, 1, 8, 5, 2, M.b); });
    part(p, 0, 4, 52, 42, q => { const y = cy - 4; tubo(q, cx, y, y + 5, 24, 16, M.b, (u, v) => v > y + 3.4 ? M.c : M.b); q.ell(cx, y, 24, 16.4, M.hi, 1); q.ell(cx + .3, y + .8, 23.2, 15.6, M.a, 1); for (let a = 0; a < 90; a++) { const t = a / 90 * TAU; q.set(cx + Math.cos(t) * 21.6, y + .5 + Math.sin(t) * 13.6, sh(M.a, -.2)); } });
    p.ell(cx, cy + 1.4, 18.6, 11.4, M.c, 1); for (let a = 0; a < 120; a++) { const t = a / 120 * TAU, r = 1 + Math.abs(Math.sin(t * 11)) * .06; p.rect(cx + Math.cos(t) * 18 * r, cy + .4 + Math.sin(t) * 11 * r, 1, 1, cr); } p.ell(cx, cy + .4, 17.4, 10.4, cr, 1); p.ell(cx, cy + .4, 16.2, 9.4, c, 1); p.ell(cx - 3, cy - 2, 11, 5, sh(c, .1), 1);
    for (let a = 0; a < 56; a++) if (a % 4 < 2) { const t = a / 56 * TAU; p.set(cx + Math.cos(t) * 13.4, cy + .4 + Math.sin(t) * 7.4, l); }
    if (o.k === 'te') { part(p, cx - 10, cy - 13, 22, 19, q => { q.line(14, 11, 18, 6, '#e8788c', 2); q.line(3, 8, 1, 10, '#c85a72'); q.line(1, 10, 4, 13, '#c85a72'); q.ell(9, 11, 6.2, 5.4, '#e8788c'); q.ell(9, 7, 4, 2, '#ffd0d6', 1); q.ell(9, 6.4, 2.6, 1.2, '#f4a0b0', 1); q.rect(8, 3, 2, 3, '#ffcf5a'); }); tazaP(p, cx - 21, cy - 2); tazaP(p, cx + 10, cy - 1); }
    else if (o.k === 'flor') { const f = o.q || '#ff9ab8', r = GR0(); part(p, cx - 6, cy - 6, 13, 14, q => { tubo(q, 6, 3, 10, 4, 1.8, '#f4e8dc'); q.rect(2, 7, 9, 2, '#6a8fc4'); }); for (const [x, y, k] of [[-7, -9, f], [6, -9, f], [0, -14, '#ffffff'], [0, -7, '#ffcf5a']]) part(p, cx + x - 6, cy + y - 5, 13, 12, q => { q.ell(6, 8, 4.6, 2.6, r[2], 1); q.ell(6, 5, 3.4, 3, k, 1); q.ell(5, 4, 1.6, 1.2, sh(k, .5), 1); q.rect(6, 5, 2, 1, '#e8903a'); }); }
    else { const b = o.q || '#8ac8f0'; part(p, cx - 9, cy - 16, 19, 25, q => { tubo(q, 9, 19, 21, 6, 2.2, '#c8902e'); disco(q, 9, 19, 6, 2.4, '#f0c050'); q.ell(9, 10, 7.6, 7.8, sh(b, -.12), 1); q.ell(8, 9, 6, 6, b, 1); for (let a = 0; a < 16; a++) { const t = .1 + a / 15 * 1.5; q.set(9 + Math.cos(t) * 5.4, 10 + Math.sin(t) * 5.6, sh(b, .4)); } q.ell(6, 6, 2.4, 1.8, '#f8ffff', 1); q.set(12, 6, '#f8ffff'); }); tazaP(p, cx + 9, cy); }
    return p;
  };

  // lámpara de pie: pantalla plisada abierta por arriba y base redonda
  OS.flamp = o => {
    const p = new Pix(28, 52), n = G.night > .3 || G.map && G.map.cave, c = o.c || '#d8a04a', s = n ? '#ffdf8a' : '#f8e6bc', cx = 13;
    part(p, 3, 40, 21, 12, q => { tubo(q, 10, 5, 7, 8, 3, HW.b); disco(q, 10, 5, 8, 3.2, HW.l); q.ell(10, 4, 4, 1.6, HW.a, 1); });
    part(p, cx - 5, 20, 11, 26, q => { q.rect(4, 0, 3, 24, HW.a); q.rect(4, 0, 1, 24, HW.hi); q.rect(6, 0, 1, 24, HW.c); for (const y of [9, 19]) { tubo(q, 5, y, y + 1, 3, 1.2, HW.a); disco(q, 5, y, 3, 1.2, HW.l); } });
    p.line(19, 22, 19, 29, INK); p.rect(18, 29, 3, 3, INK); p.rect(19, 30, 1, 1, c);
    part(p, 0, 0, 28, 28, q => {
      for (let y = 5; y < 26; y++) for (let x = -12; x <= 12; x++) { let r = 0, v = 0; const e = Math.abs(x) <= 12 ? Math.sqrt(Math.max(0, 1 - x * x / 150)) * 3.4 : 0, z = y - e; if (z > 19 + 3) continue; const t = Math.max(0, Math.min(1, (z - 3) / 15)); r = 5.4 + t * 6.6; if (Math.abs(x) > r) continue; v = x / r; if (z < 2) continue; q.set(cx + x, y, z > 19 ? (x + 30) % 3 === 0 ? 0 : sh(c, -.2) : z > 16.6 ? sh(c, luz(v)) : z < 4 ? sh(c, .1 + luz(v)) : sh(s, luz(v) * .7 + (Math.round((v + 1) * 6) % 2 ? -.1 : .06))); }
      q.ell(cx, 5, 5.8, 2.6, sh(c, .3), 1); q.ell(cx, 5.2, 4.2, 1.6, n ? '#ffffff' : '#c8a878', 1); q.rect(cx - 1, 4, 2, 2, n ? '#fff6c0' : '#fff4d8');
    });
    return p;
  };

  // estantería de macetas: dos baldas con su tapa y tiestos redondos
  OS.pshelf = () => {
    const p = new Pix(36, 54), A = GR0(), B = GR1();
    const balda = y => part(p, 0, y, 36, 14, q => { q.poly([[3, 1], [32, 1], [34, 8], [1, 8]], HW.l); q.rect(3, 1, 29, 1, HW.hi); q.line(3, 5, 32, 5, HW.a); q.rect(1, 8, 34, 4, HW.b); q.rect(1, 8, 34, 1, HW.hi); q.rect(1, 11, 34, 1, HW.c); });
    const tiesto = (x, y, c, r, f, k) => {
      part(p, x - 6, y - 9, 13, 13, q => { for (let j = 0; j < 7; j++) { const w = 4 - j * .22; for (let i = -Math.round(w); i <= w; i++) q.set(6 + i, 4 + j + Math.round(Math.sqrt(Math.max(0, 1 - i * i / 20)) * 1), sh(c, luz(i / 4.4))); } disco(q, 6, 4, 5, 2, c); q.ell(6, 4, 3.4, 1, '#5a3a30', 1); });
      part(p, x - 9, y - 19, 19, 17, q => { if (k) for (const [a, b] of [[-5, 4], [-3, 1], [0, -1], [3, 1], [5, 4]]) { q.line(9, 14, 9 + a, 6 + b, r[a < 0 ? 2 : 1], 2); q.set(9 + a, 5 + b, r[3]); } else for (const [a, b, z] of [[5, 11, 1], [13, 11, 1], [9, 12, 1], [6, 7, 2], [12, 7, 2], [9, 5, 2]]) { q.ell(a, b, 3.4, 2.8, r[z], 1); q.rect(a - 2, b - 2, 2, 1, r[3]); } }, sh(r[0], -.4));
      if (f) for (const [a, b] of [[-4, -13], [3, -14], [0, -9]]) { p.ell(x + a, y + b + 1, 2.4, 2, r[0], 1); p.ell(x + a, y + b, 2.2, 1.9, f, 1); p.set(x + a, y + b, f === '#ffcf5a' ? '#d8703a' : '#ffcf5a'); }
    };
    for (const x of [1, 30]) part(p, x, 14, 5, 40, q => { q.rect(1, 1, 3, 37, HW.b); q.rect(1, 1, 1, 37, HW.hi); });
    balda(39); tiesto(11, 44, '#e2a840', B, 0, 1); tiesto(25, 44, '#d8604a', A, '#ffffff');
    balda(17); tiesto(8, 22, '#d8604a', A, 0, 1); tiesto(18, 22, '#f4e8dc', B, '#ff9ab8'); tiesto(27, 22, '#6a8fc4', A, '#ffcf5a'); return p;
  };
  // se arriman o se apartan unos píxeles para no pisar la pared ni al mueble de al lado
  const arrima = o => { const m = G.map; if (!m || !m.indoor || o.x == null) return 0; const v = (x, y) => (m.at(x, y) || {}).t; if (o.t === 'flamp') return v(o.x - 1, o.y) === 'sofab' ? 5 : 0; if (o.t !== 'sofal' && o.t !== 'armch') return 0; if (o.f) return v(o.x - 1, o.y) === 'mredo' ? (o.t === 'armch' ? 8 : 5) : o.x === m.w - 2 ? -6 : 0; return v(o.x + 1, o.y) === 'mredo' ? (o.t === 'armch' ? -8 : -5) : o.x === 1 ? 6 : 0; };
  const objP = objSprite; objSprite = function (o) { const r = objP(o); if (r && (o.t === 'sofal' || o.t === 'armch' || o.t === 'flamp')) r.dx = arrima(o); return r; };

  /* ---- parque: colmena, setas, jardinera y quiosco ---- */
  OS.beehive = o => {
    const p = new Pix(32, 38), A = '#f2bc48', B = '#e0a034';
    for (const x of [4, 22]) part(p, x, 29, 7, 9, q => { q.rect(1, 1, 5, 6, HW.b); q.rect(1, 1, 1, 6, HW.l); });
    part(p, 2, 10, 28, 24, q => {
      for (const [y, h, c] of [[1, 9, A], [11, 11, B]]) { q.rect(2, y, 24, h, c); q.rect(2, y, 24, 1, sh(c, .5)); q.rect(2, y, 2, h, sh(c, .28)); q.rect(23, y, 3, h, sh(c, -.24)); q.rect(2, y + h - 1, 24, 1, sh(c, -.36)); q.rect(11, y + 3, 6, 2, sh(c, -.45)); q.rect(11, y + 5, 6, 1, sh(c, .4)); for (const x of [5, 21]) q.set(x, y + 2, '#8a5a24'); }
      q.rect(2, 10, 24, 1, '#7a4a20'); q.rect(6, 17, 16, 4, sh(B, -.5)); q.rect(7, 18, 14, 3, INK); });
    part(p, 7, 29, 18, 7, q => { q.poly([[3, 1], [14, 1], [16, 5], [1, 5]], HW.l); q.rect(3, 1, 12, 1, HW.hi); q.rect(1, 5, 16, 1, HW.b); });
    part(p, 0, 0, 32, 15, q => { q.poly([[4, 1], [27, 1], [30, 9], [1, 9]], HW.l); for (const [y, k] of [[1, .5], [3, -.12], [6, -.16]]) q.rect(4 - (y >> 1), y, 24 + (y >> 1) * 2, 1, sh(HW.l, k)); q.poly([[24, 1], [27, 1], [30, 9], [26, 9]], HW.a); q.rect(1, 9, 30, 4, HW.b); q.rect(1, 9, 30, 1, HW.hi); q.rect(1, 12, 30, 1, HW.c); });
    if (o.ready) for (const [x, h] of [[8, 5], [12, 8], [20, 4]]) { p.rect(x, 14, 3, h, '#ffae2a'); p.rect(x, 14, 1, h, '#ffe08a'); p.set(x + 1, 14 + h, '#e07a1a'); }
    return p;
  };
  OS.taseta = () => {
    const p = new Pix(28, 30), c = '#e2445c';
    part(p, 4, 12, 20, 18, q => { tubo(q, 9, 3, 13, 5, 2.4, '#f8ead2'); tubo(q, 9, 12, 13, 7, 2.8, '#ead4b6'); });
    part(p, 0, 0, 28, 22, q => {
      q.ell(13.5, 14.5, 10.5, 5, '#e8c4b0', 1); for (let x = 5; x < 23; x += 3) q.line(x, 18 - Math.abs(x - 13.5) * .18, 13 + (x - 13) * .5, 15, '#c89a8c');
      for (let y = 1; y < 17; y++) for (let x = 1; x < 27; x++) { const u = (x - 13.5) / 12.4, v = (y - 9.5) / (y < 9.5 ? 8.2 : 6.6), d = u * u + v * v; if (d > 1) continue; const k = (u + .32) ** 2 + (v + .4) ** 2; q.set(x, y, sh(c, k < .12 ? .34 : k < .5 ? .14 : k < 1.15 ? 0 : k < 1.7 ? -.18 : -.34)); }
      for (const [x, y, a, b] of [[13, 7, 3.4, 2.3], [6, 10, 2.2, 1.9], [20, 9.6, 2.5, 2], [12.6, 13.6, 2.2, 1.3], [8, 4.8, 1.6, 1], [18.6, 4.6, 1.8, 1]]) { q.ell(x, y + .6, a, b, '#e8b8b8', 1); q.ell(x, y, a, b, '#fff8f0', 1); } });
    for (const [x, y] of [[4, 27], [23, 26]]) { p.rect(x, y - 2, 1, 3, '#3f9a5a'); p.rect(x + 1, y - 3, 1, 4, '#66c06a'); p.rect(x + 2, y - 1, 1, 2, '#3f9a5a'); }
    return p;
  };
  OS.jard = o => {
    const p = new Pix(40, 36), g = PALS[o.sea || 0], v = o.v || 0, c = [HW.a, '#7aa49c', '#c8785e', '#9484b0'][v % 4], nv = o.sea === 3, F0 = ['#ff7aa8', '#ffd04a', '#ffffff', '#ac84f0', '#ff7a5a'];
    for (const x of [3, 31]) part(p, x, 29, 7, 7, q => { q.rect(1, 1, 5, 4, sh(c, -.4)); });
    part(p, 0, 8, 40, 25, q => { // cajón: borde, tierra y frente de tablas
      q.poly([[3, 1], [36, 1], [38, 12], [1, 12]], sh(c, .34)); q.rect(3, 1, 34, 1, sh(c, .6)); q.poly([[5, 3], [34, 3], [36, 10], [3, 10]], '#5a3830'); q.rect(5, 3, 30, 1, '#3f2626');
      q.rect(1, 12, 38, 11, c); for (const [y, k] of [[12, .5], [13, .1], [17, -.3], [18, .24], [22, -.36]]) q.rect(1, y, 38, 1, sh(c, k)); for (const x of [1, 35]) { q.rect(x, 12, 4, 11, sh(c, x > 9 ? -.16 : .2)); q.rect(x + 1, 15, 1, 1, INK); q.rect(x + 1, 20, 1, 1, INK); } q.rect(14, 15, 1, 1, sh(c, -.4)); q.rect(26, 20, 1, 1, sh(c, -.4)); });
    part(p, 1, 0, 38, 24, q => { for (const [y, n, r] of [[8, 7, 3.6], [13, 8, 3.7], [17, 7, 3.2]]) for (let i = 0; i < n; i++) { const x = 5 + i * 27 / (n - 1) + (hash(i, y, v) - .5) * 2, Y = y + (hash(i, y, 4) - .5) * 2; q.ell(x, Y + 1, r, r * .8, sh(g.e1, -.2), 1); q.ell(x, Y, r, r * .72, i & 1 ? g.e1 : g.tuft, 1); } });
    for (const [y, n, s] of [[7, 5, 0], [11, 6, 2], [16, 5, 4]]) for (let i = 0; i < n; i++) { const x = Math.round(7 + i * 25 / (n - 1) + (y === 11 ? 0 : hash(i, y, 9) * 2)), Y = Math.round(y + (hash(i, s, 8) - .5) * 2), k = F0[(i * 2 + s + v) % 5]; if (nv && (i + s) % 3) { p.ell(x, Y, 2.4, 1.4, '#f4faff', 1); continue; } p.ell(x, Y + 1, 2.7, 2, sh(k, -.3), 1); p.ell(x, Y, 2.7, 2.1, k, 1); p.rect(x - 1, Y, 2, 1, k === '#ffd04a' ? '#c8662a' : '#ffb03a'); }
    return p;
  };
  // quiosco: el toldo cónico se ve entero desde arriba, con todos sus gajos
  OS.kiosco = o => {
    const p = new Pix(108, 126), cx = 53, L = o.on, st = '#c4b6c4';
    part(p, 0, 70, 108, 56, q => {
      tubo(q, cx, 24, 32, 50, 21, st, (u, y, x) => { const k = Math.round(y), a = Math.floor((Math.asin(clamp(u, -1, 1)) + 2) * 9 + (k > 27 ? .5 : 0)); return k === 27 || k === 24 ? sh(st, k === 24 ? .4 : -.34) : sh(st, (hash(a, k > 27 ? 1 : 0, 6) - .5) * .3); });
      q.ell(cx, 23, 50, 21, '#efe4ea', 1); q.ell(cx, 23.4, 47.4, 19.4, HW.c, 1);
      for (let y = 4; y < 44; y++) for (let x = 5; x < 102; x++) { const u = (x - cx) / 46.6, v = (y - 23.6) / 18.8; if (u * u + v * v > 1) continue; const f = Math.floor(y / 4), t = Math.floor((x + f * 17) / 26); q.set(x, y, y % 4 === 3 || (x + f * 17) % 26 === 0 ? HW.b : sh(HW.l, (hash(t, f, 12) - .5) * .22 + (y % 4 === 0 ? .14 : 0) + (v < -.35 ? -.2 : 0))); }
      for (let i = 0; i < 3; i++) { const w = 26 + i * 4, y = 42 + i * 4; q.rect(cx - w / 2, y, w, 3, '#f4ecf0'); q.rect(cx - w / 2, y, w, 1, '#ffffff'); q.rect(cx - w / 2, y + 3, w, 1, '#9484a0'); } });
    const col = (x, y1, y0) => part(p, x - 4, y0, 9, y1 - y0 + 3, q => { const h = y1 - y0; tubo(q, 4, 1, h - 1, 2, 1, '#fff2de'); q.rect(1, h - 4, 7, 4, '#ead4c4'); q.rect(1, h - 4, 7, 1, '#ffffff'); q.rect(1, 6, 7, 2, '#e8b84a'); });
    const baran = (x0, y0, x1, y1) => { const q = new Pix(108, 126), n = Math.round(Math.abs(x1 - x0) / 4); q.line(x0, y0 - 12, x1, y1 - 12, '#fff2de', 2); q.line(x0, y0 - 3, x1, y1 - 3, '#ead4c4', 1); for (let i = 1; i < n; i++) { const t = i / n; q.rect(Math.round(lerp(x0, x1, t)), Math.round(lerp(y0, y1, t)) - 11, 2, 9, i & 1 ? '#fff2de' : '#ead4c4'); } q.outline(INK); p.blit(q, 0, 0); };
    baran(33, 79, 73, 79); baran(12, 90, 33, 79); baran(73, 79, 94, 90); col(33, 81, 46); col(73, 81, 46);
    part(p, 42, 76, 24, 28, q => { q.ell(11, 24, 6, 2.2, IRON.b, 1); q.rect(10, 11, 3, 13, IRON.a); q.rect(10, 11, 1, 13, IRON.hi); q.poly([[3, 1], [20, 1], [22, 11], [1, 11]], '#fffaf0'); q.rect(11, 1, 1, 10, '#d8c4c8'); for (const y of [3, 5, 7]) { q.rect(5, y, 5, 1, '#8a6a7a'); q.rect(13, y, 6, 1, '#8a6a7a'); } q.rect(1, 11, 22, 2, HW.b); });
    baran(9, 97, 31, 108); baran(75, 108, 97, 97); for (const [x, y] of [[9, 97], [97, 97], [31, 110], [75, 110]]) col(x, y, 50);
    part(p, 0, 0, 108, 72, q => {
      const rx = 52, ry = 25, ay = 17, cy = 36, H = cy - ay, gajo = a => ((a / TAU + 1.5) * 16) % 16;
      for (let x = -rx; x <= rx; x++) { const e = Math.sqrt(Math.max(0, 1 - x * x / ((rx + .4) * (rx + .4)))) * ry, k = Math.floor(gajo(Math.atan2(e / ry, x / rx))) & 1, b = k ? '#fff0da' : '#3f938c', n = 5 + Math.round(Math.abs(Math.sin((x + rx) * .3)) * 4); for (let j = 1; j <= n; j++) q.set(cx + x, cy + e + j, j === 1 ? '#ffdc7a' : j === n ? '#e8b84a' : sh(b, -.2)); }
      for (let y = 8; y < 64; y++) for (let x = -rx; x <= rx; x++) {
        const X2 = x / rx, Y = y - ay, a = ry * ry - H * H, s = (-H * Y + Math.sqrt(H * H * Y * Y + a * (Y * Y + X2 * X2 * ry * ry))) / a; if (s > 1) continue;
        const t = Math.atan2((Y - H * s) / ry, X2), g = gajo(t), f = g % 1, luzT = Math.cos(t + 2.3), c = Math.floor(g) & 1 ? '#fff0da' : '#3f938c'; q.set(cx + x, y, s > .955 ? '#ffdc7a' : s > .9 ? sh(c, -.26) : f * s * 20 < 1 ? sh(c, -.3) : sh(c, luzT * .2 - (Math.abs(s - .5) < .02 ? .12 : 0))); }
      q.ell(cx, 16, 5, 3.4, '#c8902e', 1); q.ell(cx, 14.6, 4.2, 2.8, '#ffd45a', 1); q.rect(cx - 1, 7, 3, 7, '#e8b84a'); q.ell(cx, 5, 4, 4, L ? '#fff0a0' : '#ffcf4a', 1); q.rect(cx - 2, 3, 2, 2, '#fffbe0'); });
    if (L) for (const x of [20, 36, 53, 70, 86]) { const y = 36 + Math.sqrt(1 - ((x - cx) / 52) ** 2) * 25 + 10; p.rect(x - 1, y, 3, 4, '#ffe48a'); p.set(x, y + 1, '#ffffff'); }
    return p;
  };

  /* ---- telescopio de latón sobre trípode, apuntando al cielo ---- */
  OS.telescope = () => {
    const p = new Pix(38, 48), pata = (x0, y0, x1, y1) => { const q = new Pix(38, 48); q.line(x0, y0, x1, y1, HW.b, 3); q.line(x0, y0, x1, y1, HW.l, 1); q.rect(x1 - 1, y1 - 1, 4, 2, IRON.b); q.outline(INK); p.blit(q, 0, 0); };
    pata(17, 25, 29, 37); pata(16, 25, 4, 38); pata(16, 26, 17, 44);
    part(p, 9, 20, 16, 11, q => { tubo(q, 7, 4, 7, 5, 2.4, '#8a7a96'); disco(q, 7, 4, 5, 2.4, '#b8a8c4'); });
    part(p, 0, 0, 38, 32, q => {
      const ax = 4, ay = 26, bx = 29, by = 8, L = Math.hypot(bx - ax, by - ay), dx = (bx - ax) / L, dy = (by - ay) / L;
      for (let y = 0; y < 32; y++) for (let x = 0; x < 38; x++) { const t = (x - ax) * dx + (y - ay) * dy, n = -(x - ax) * dy + (y - ay) * dx, r = t < 4 ? 2.4 : t < 11 ? 3.3 : t < 20 ? 4.6 : 5.8; if (t < 0 || t > L || Math.abs(n) > r) continue; const u = n / r, aro = t < 2 || t > 10 && t < 12.5 || t > 19 && t < 22 || t > L - 3; q.set(x, y, sh(aro ? '#9a5e28' : '#dc9e38', u < -.55 ? .3 : u < -.1 ? .52 : u < .4 ? 0 : u < .75 ? -.2 : -.4)); }
      for (let y = 0; y < 20; y++) for (let x = 20; x < 38; x++) { const t = (x - bx) * dx + (y - by) * dy, n = -(x - bx) * dy + (y - by) * dx, k = t * t / 9 + n * n / 44; if (k <= 1) q.set(x, y, k > .6 ? '#ffe08a' : n < -1.5 ? '#eafcff' : n < 1.5 ? '#8ad4f0' : '#4a86c0'); } });
    p.rect(14, 12, 9, 2, INK); p.rect(14, 11, 8, 2, '#c08434'); p.rect(14, 11, 8, 1, '#ffe08a'); // buscador
    return p;
  };

  /* ---- cueva helada: boca, puerta de las tres luces y cristales ---- */
  const nieveP = (p, L) => part(p, 0, 0, p.w, p.h, q => { for (const [x, y, r, h] of L) q.ell(x, y, r, h, '#a4bce6', 1); for (const [x, y, r, h] of L) q.ell(x - .4, y - h * .3, r - .8, h * .66, '#eef6ff', 1); for (const [x, y, r, h] of L) q.ell(x - r * .25, y - h * .5, r * .4, h * .24, '#ffffff', 1); }, '#3a4a80');
  OS.boca = o => {
    const p = new Pix(64, 62), cx = 31, cy = 28, n = o.lk ? '#0a0e20' : '#0e142e';
    prisma(p, 9, 56, 5, 36, -5, '#6fb0e4'); prisma(p, 54, 56, 5, 39, 5, '#6fb0e4'); prisma(p, 4, 57, 3, 20, -3, '#8ed2f0'); prisma(p, 59, 57, 3, 22, 3, '#8ed2f0');
    part(p, 0, 0, 64, 62, q => { // dovelas de hielo con canto
      for (let y = 5; y < 59; y++) for (let x = 8; x < 55; x++) { const X1 = x - cx, Y = Math.min(0, y - cy), d = Math.hypot(X1, Y * .98); if (d > 22) continue; const k = y < cy ? Math.floor((Math.atan2(Y, X1) + Math.PI) / Math.PI * 7) : (X1 < 0 ? 10 : 20) + Math.floor((y - cy) / 8), f = y < cy ? ((Math.atan2(Y, X1) + Math.PI) / Math.PI * 7) % 1 : ((y - cy) % 8) / 8; let c = sh(ICEC.a, (hash(k, 3, 7) - .5) * .3); if (d > 19.6) c = X1 > 8 ? C(ICEC.b) : C(ICEC.hi); else if (f < .13) c = C(ICEC.c); else if (f < .28) c = sh(c, .4); else if (X1 > 9) c = sh(c, -.2); if (d < 14.6) c = sh(ICEC.c, X1 < 0 ? -.1 : .2); q.set(x, y, c); } }, ICEINK);
    for (let y = 14; y < 60; y++) for (let x = 17; x < 46; x++) { const Y = Math.min(0, y - cy), d = Math.hypot(x - cx, Y); if (d > 13) continue; const f = y - 41; p.set(x, y, d > 12 ? ICEINK : f >= 0 && Math.abs(x - cx) < 8 + f * .26 ? f % 6 === 0 ? sh('#7ab4e4', -.62 + f * .028) : sh('#3f6aa8', -.66 + f * .03) : n); }
    for (const [x, h] of [[20, 7], [24, 11], [28, 6], [32, 9], [36, 13], [41, 8]]) { const t = Math.round(cy - Math.sqrt(Math.max(0, 169 - (x - cx) ** 2))) ; p.poly([[x - 2, t], [x + 2, t], [x, t + h]], ICEC.l); p.line(x - 1, t, x - 1, t + h * .5, ICEC.hi); p.set(x + 1, t + 2, ICEC.b); }
    nieveP(p, [[22, 9, 8, 3.4], [31, 6, 10, 3.8], [40, 9, 8, 3.2]]); nieveP(p, [[7, 57, 6.5, 3.6], [14, 58, 5, 2.8], [49, 58, 5, 2.8], [57, 57, 6, 3.6]]); return p;
  };
  OS.puertah = () => {
    const p = new Pix(38, 52), cx = 18, cy = 21;
    part(p, 0, 0, 38, 52, q => { for (let y = 3; y < 48; y++) for (let x = 2; x < 36; x++) { const X1 = x - cx, Y = Math.min(0, y - cy), d = Math.hypot(X1, Y); if (d > 15.5) continue; const m = X1 < 0 ? -X1 : X1 - 1, borde = d > 13.2 || y > 45; let c = borde ? X1 < -4 ? ICEC.hi : X1 > 6 ? ICEC.b : ICEC.l : m < 1 ? ICEC.d : m < 2 ? ICEC.hi : null; if (!c) { const f = (X1 < 0 ? x : x + 5) + y * .5, z = ((f % 17) + 17) % 17; c = sh(ICEC.a, z < 4 ? .46 : z < 6 ? .22 : y > 36 ? -.24 : X1 > 0 ? -.12 : 0); if (y === 33 || y === 44) c = C(ICEC.c); if (y === 34) c = C(ICEC.hi); } q.set(x, y, c); } q.poly([[2, 47], [34, 47], [36, 50], [0, 50]], ICEC.l); q.rect(1, 50, 35, 1, ICEC.c); }, ICEINK);
    for (const [x, y] of [[10, 26], [18, 14], [26, 26]]) { p.ell(x, y, 4.8, 4.8, ICEINK, 1); p.ell(x, y, 4, 4, '#c8903a', 1); p.ell(x - .4, y - .5, 3.2, 3.2, '#ffd870', 1); p.ell(x, y, 2.4, 2.4, '#ff9a3a', 1); p.rect(x - 1, y - 1, 2, 2, '#fff6c0'); }
    for (const x of [11, 25]) for (const [a, b] of [[0, -3], [0, 3], [-3, 0], [3, 0], [-2, -2], [2, 2], [-2, 2], [2, -2]]) p.line(x, 39, x + a, 39 + b, '#e8fbff');
    for (const x of [15, 20]) { p.rect(x, 34, 2, 5, ICEINK); p.set(x, 35, '#ffe08a'); }
    return p;
  };
  OS.carambano = o => {
    const p = new Pix(38, 52), v = (o.v || 0) % 3, S = [[[30, 3, 15, 4], [7, 4, 25, -4], [26, 4, 28, 3], [17, 6, 42, 1], [12, 3, 12, -2]], [[32, 3, 19, 4], [12, 5, 31, -3], [24, 6, 39, 2], [5, 3, 14, -4], [18, 3, 13, 0]], [[6, 4, 20, -4], [27, 6, 35, 3], [16, 5, 29, -1], [34, 3, 14, 3], [22, 3, 11, 1]]][v];
    S.forEach(([x, w, h, t], i) => prisma(p, x, 47, w, h, t, ['#5f92d6', '#6fa8e4', '#7cc0ee', '#98dcf6', '#c4f0fc'][(i + v) % 5]));
    nieveP(p, [[[6, 47, 5.6, 3.4], [16, 48, 6.6, 3], [27, 47.4, 6, 3.4], [33, 48, 4, 2.6]], [[5, 48, 4.4, 2.6], [13, 47, 6.4, 3.6], [24, 48, 6, 2.8], [32, 47.4, 4.8, 3.2]], [[7, 47.6, 5.8, 3], [18, 48, 5.6, 2.8], [28, 47, 7, 3.6]]][v]);
    const [bx, , bh, bt] = S.reduce((a, b) => b[2] > a[2] ? b : a), X1 = bx + bt - 2, Y = 47 - bh + 9; for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) p.set(X1 + a, Y + b, '#ffffff'); return p;
  };

  /* ---- fuera los carteles de madera: ni en mapas nuevos ni en partidas guardadas ---- */
  let obra = 0; const addP = GMap.prototype.add; GMap.prototype.add = function (o) { return o.t === 'carte' && !obra ? o : addP.call(this, o); };
  // sin cartel, el secreto «Aquí no hay nada» está en la partitura del quiosco, y los cristales cantores dan la pista al desafinar
  const limpia = m => { if (!m) return; for (const o of m.objs.filter(q => q.t === 'carte')) m.del(o); for (const o of m.objs.filter(q => q.nada)) m.del(o); }; // la rana de los huertos ya no está
  const kioP = XACT.kiosco; XACT.kiosco = function (o) { kioP(o); if (P().egg && P().egg.nada) return; const n = stat('nada'); say('Partitura', [n < 3 ? '«Vals para una niebla». La última página está en blanco. Aquí no hay nada.' : 'Miras la última página otra vez. Bueno, vale: algo hay, pegado por detrás. No se lo digas a nadie.'], () => { if (n >= 3 && secret('nada')) giveL('onyx:1,gold:404'); }); };
  const cantaP = XACT.cantor; XACT.cantor = function (o) { const s = G.map.song || 0; cantaP(o); if (!G.map.song && !(s === 3 && o.q === 3)) msg('Primero canta el cielo, luego la hierba y la flor. El sol, siempre el último.'); };
  // lo que ocupa cada pieza en el suelo [ancho, fondo]: se puede pasar por detrás de lo que es alto, y entonces se transparenta
  const PIE = { grua: [66, 28], bolardo: [18, 10], carrito: [54, 22], pinom: [24, 14], catal: [18, 10], ancla: [50, 24], nasas: [50, 24], clamp: [20, 11], macizo: [48, 20], estatua: [44, 26], parasol: [46, 16], seat: [36, 16], relojc: [22, 12], buzonc: [16, 10], bush: [20, 12], sofal: [28, 32], armch: [30, 25], sofab: [50, 18], sofag: [52, 16], mredo: [46, 28], flamp: [14, 8], pshelf: [34, 12], waterwheel: [50, 12], hidra: [18, 9], beehive: [24, 13], taseta: [16, 9], jard: [36, 14], telescope: [24, 12] };
  const PIES = { fuenteg: [[5, 6, 91, 44]], tronco: [[-12, -34, 92, 24]], carambano: [[-8, 0, 24, 16]], boca: [[-17, 14, 33, 30]], puertah: [[-6, -1, 22, 15]] }; // los que necesitan medidas propias, desde la esquina de su casilla
  const cuerpoP = cuerpo; cuerpo = function (o) { if (PIES[o.t]) return PIES[o.t]; if (o.b === 'cteat') return [[0, -30, 144, 64]]; const q = PIE[o.t]; if (!q) return cuerpoP(o); const [w, h] = footOf(o), c = w * 8 + arrima(o); return [[c - q[0] / 2, h * 16 - q[1], c + q[0] / 2, h * 16]]; };
  const cuerposP = cuerpos; cuerpos = function (m) { if (!m.pen || !m.pen.size) return; const g = G.map; G.map = m; try { cuerposP(m); } finally { G.map = g; } }; // los muebles arrimados miran a sus vecinos del mismo mapa
  for (const t of ['carrito', 'ancla', 'parasol', 'pinom']) TALL.add(t);
  // el catalejo quedaba detrás de un noray: se pone en el hueco de al lado, también en partidas guardadas
  const hueco = m => { const o = m && m.objs.find(q => q.t === 'catal' && q.x === 160 && q.y === 104 && !q.pl); if (!o || !m.free(162, 104)) return; m.del(o); m.add({ ...o, x: 162 }); };
  const seta = m => { const o = m && m.objs.find(q => q.t === 'gseta' && q.x === 28 && q.y === 144 && !q.pl), c = m && m.objs.find(q => q.t === 'tronco' && q.x === 22); if (!o || !c) return; m.del(o); if (m.free(29, 144, 2, 1)) m.add({ ...o, x: 29 }); else m.add(o); }; // la seta gigante deja sitio al alero
  const genP = genValle; genValle = function (s) { let m; obra = 1; try { m = genP(s); } finally { obra = 0; } hueco(m); seta(m); limpia(m); return m; };
  const loadP = load; load = function () { const r = loadP.apply(this, arguments); if (r && G.maps) { hueco(G.maps.valle); seta(G.maps.valle); limpia(G.maps.valle); } return r; };

  for (const t of ['clamp', 'grua', 'kiosco']) wOn(t, () => ({ on: portLit() }));
  wOn('relojc', () => ({ on: portLit(), hh: Math.floor(G.min / 30) / 2 % 24 })); wOn('tronco', () => ({ sea: G.sea, lit: G.night > .45 }));
  for (const t of ['macizo', 'pinom', 'jard']) wOn(t, () => ({ sea: G.sea }));
}