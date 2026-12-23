'use strict';
/* ===== Puerto Áurea por dentro: calles torcidas, plaza, mercado, casas nuevas y casas en venta ===== */

/* ---- casas en venta: ya construidas y amuebladas ---- */
const CASAS = [
  { id: 'atico', b: 'vatic', n: 'El Ático Torcido', p: 12000, w: 10, h: 7, ex: 5, d: ['Pequeña, inclinada y con mucho encanto.', 'La canica rueda siempre hacia la cama.'] },
  { id: 'hiedra', b: 'vhied', n: 'Casa de la Hiedra', p: 22000, w: 13, h: 8, ex: 7, d: ['Junto al mercado. La hiedra va incluida', 'y tiene opiniones propias.'] },
  { id: 'canal', b: 'vcana', n: 'Casa del Canal', p: 32000, w: 14, h: 8, ex: 7, d: ['Con vistas al agua y acuario en el salón.', 'Por las noches se oyen remos.'] },
  { id: 'torre', b: 'vtorr', n: 'Casa del Relojero', p: 48000, w: 13, h: 9, ex: 7, d: ['Torre, telescopio y cuatro relojes.', 'Ninguno marca la misma hora.'] },
  { id: 'mirador', b: 'vmira', n: 'Villa Mirador', p: 85000, w: 19, h: 11, ex: 10, d: ['La mejor casa de la ciudad: gran salón,', 'piano, biblioteca y jardín a la entrada.'] },
];
const casaDe = id => typeof id === 'string' && id.startsWith('vc_') ? CASAS.find(q => 'vc_' + q.id === id) : null;
const miCasa = q => !!q && has('casas', q.id), enMiCasa = () => !!G.map && miCasa(casaDe(G.map.id)), deVisita = () => !!G.map && !!casaDe(G.map.id) && !enMiCasa();

/* ---- edificios ---- */
const cz = (w, door, roof, name, city) => ({ w, h: 4, roof, door, win: [1], name, city: { k: 'cz', ...city } });
Object.assign(BLD, {
  cpa: cz(6, [3, '#3f7a6a'], '#4a6a8a', 'Casa Alondra', { fl: 2, rh: 30, rf: 'alero', c: '#f0b49a', g: '#a8604e', gw: 'brick', t: '#fff0dc', dor: [.3], gab: [.7, 26], lean: -3, chim: .2, ivy: 0, s: 1 }),
  cpb: cz(7, [2, '#4a5a9a'], '#b8583e', 'Casa Martinete', { fl: 1, rh: 44, rf: 'alero', c: '#f6dfa0', g: '#b8a8b0', gw: 'piedra', t: '#7a4a34', tim: 1, gab: [.32, 38], dor: [.76], lean: 3, chim: .9, s: 2 }),
  cpc: cz(6, [1, '#a84a5a'], '#3f7a72', 'Casa Vencejo', { fl: 1, rh: 54, rf: 'pico', c: '#a8bce0', g: '#8898c0', gw: 'plank', t: '#f8f4ff', ap: 7, lean: 4, chim: .16, bal: 1, s: 3 }),
  cpd: cz(5, [3, '#e0a83a'], '#8a4a5a', 'Casa Estrecha', { fl: 1, rh: 34, rf: 'alero', c: '#b8dcae', g: '#f0e4cc', t: '#fffaf0', dor: [.5], lean: -4, chim: .15, ivy: 1, s: 4 }),
  calm: cz(7, [4, '#5a5468'], '#5f6a80', 'Almacén del puerto', { fl: 1, rh: 28, rf: 'alero', c: '#b06a52', w: 'brick', g: '#a05a46', gw: 'brick', t: '#e0cdb4', dor: [.25, .75], lean: 2, polea: 1, s: 5 }),
  ccafe: cz(7, [2, '#d8604a'], '#4f7f68', 'Café La Gaviota', { fl: 1, rh: 34, rf: 'alero', c: '#fbe8c8', g: '#c87a5a', gw: 'brick', t: '#8a5236', tim: 1, gab: [.68, 30], dor: [.24], shop: '#e0604a', sign: 'coffee', lean: -2, chim: .1, s: 6 }),
  cbaz: cz(7, [4, '#5a4aa8'], '#8a4f9a', 'Bazar de Zoe', { fl: 1, rh: 38, rf: 'campana', c: '#9fd4c8', g: '#7ab8b0', gw: 'plank', t: '#fff0c8', shop: '#8a5ad0', sign: 'd_cube', lean: 4, dor: [.5], s: 7 }),
  cbib: cz(8, [3, '#4a7a5a'], '#7c4458', 'Biblioteca Municipal', { fl: 2, rh: 46, rf: 'alero', c: '#d08a6a', w: 'brick', g: '#b8a8a8', gw: 'piedra', t: '#f8e8d0', gab: [.42, 42], dor: [.85], tor: [.95, 22], sign: 'd_scroll', lean: 0, chim: .08, ivy: 1, s: 8 }),
  clon: cz(8, [3, '#e8f0f4'], '#3f78a8', 'La Lonja', { fl: 1, rh: 34, rf: 'alero', c: '#eef4f4', w: 'plank', g: '#7ab0cc', gw: 'plank', t: '#4a86a8', gab: [.7, 34], dor: [.25], shop: '#4a90c0', sign: 'f_tuna', lean: 2, s: 9 }),
  cobra: cz(7, [3, '#c8603a'], '#d08a30', 'Ladrillo & Hijas, construcciones', { fl: 1, rh: 40, rf: 'pico', c: '#c8785a', w: 'brick', g: '#c8b8a8', gw: 'piedra', t: '#ffe8c0', shop: '#f0b83a', sign: 'i_bar', ap: -8, lean: -3, chim: .86, s: 10 }),
  cluxe: cz(6, [2, '#d8a83a'], '#56407a', 'Maison Octavio, decoración', { fl: 1, rh: 36, rf: 'campana', c: '#f0def4', g: '#d8c0e4', t: '#fff8ff', shop: '#8a4a9a', sign: 'diamond', dor: [.28, .72], lean: 0, bal: 1, s: 11 }),
  cinmo: cz(6, [2, '#3f8a6a'], '#c85a4a', 'Inmobiliaria Tres Llaves', { fl: 1, rh: 32, rf: 'alero', c: '#fdf0d4', g: '#5aa08a', gw: 'plank', t: '#6a4434', tim: 1, gab: [.3, 28], shop: '#3f9a7a', sign: 'd_key', lean: 3, chim: .85, s: 12 }),
  vatic: cz(5, [3, '#c8543e'], '#6a4a7a', 'El Ático Torcido', { fl: 1, rh: 50, rf: 'pico', c: '#f8dcb8', g: '#b8a8b4', gw: 'piedra', t: '#7a4a3c', tim: 1, ap: -9, lean: 7, chim: .84, s: 13 }),
  vhied: cz(6, [2, '#d8803a'], '#4f8a5a', 'Casa de la Hiedra', { fl: 1, rh: 44, rf: 'alero', c: '#f4e6cc', g: '#b0a0a8', gw: 'piedra', t: '#7a5238', tim: 1, gab: [.7, 42], dor: [.24], lean: -2, chim: .12, ivy: 2, s: 14 }),
  vcana: cz(6, [3, '#f0c04a'], '#2f7f90', 'Casa del Canal', { fl: 2, rh: 40, rf: 'pico', c: '#a8d8e0', w: 'plank', g: '#e8dcd0', gw: 'piedra', t: '#fffaf0', ap: 5, bal: 1, lean: -3, chim: .2, s: 15 }),
  vtorr: cz(5, [1, '#7a4aa0'], '#39497a', 'Casa del Relojero', { fl: 2, rh: 40, rf: 'alero', c: '#e8c890', g: '#a898b0', gw: 'piedra', t: '#6a4434', tim: 1, tor: [.84, 40, 1], dor: [.3], lean: 2, s: 16 }),
  vmira: cz(8, [4, '#a83a4a'], '#b84a4e', 'Villa Mirador', { fl: 2, rh: 40, rf: 'alero', c: '#fff0d8', g: '#d8c4b8', gw: 'piedra', t: '#8a5a44', gab: [.56, 40], dor: [.86], tor: [.1, 34], bal: 1, lean: 0, chim: .74, ivy: 1, s: 17 }),
});
const muroC = (p, x, y, w, h, c, k) => { if (k !== 'piedra') return cwall(p, x, y, w, h, c, k); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const r = Math.floor(j / 7), a = i + (r & 1) * 6 + r * 3, q = Math.floor(a / 12), e = j % 7 === 6 || a % 12 === 11; p.set(x + i, y + j, e ? sh(c, -.34) : sh(c, (hash(q, r, 81) - .5) * .32 + (j % 7 === 0 ? .18 : 0))); } };
/* tejado a dos aguas visto de frente */
function pinon(q, cx, hw, y0, y1, c, wc, t, seed, ap = 0) {
  for (let y = y0; y <= y1; y++) { const v = (y - y0) / (y1 - y0), h = hw * Math.pow(v, 1.13) + 1.5, x1 = cx + ap * (1 - v); for (let x = Math.round(x1 - h); x <= x1 + h; x++) { const e = h - Math.abs(x - x1); q.set(x, y, e < 9 ? e < 1.6 ? sh(c, .4) : shingle(x, y + Math.floor(e / 3), c, seed) : e < 10.5 ? INK : e < 12 ? t : sh(wc, x % 7 === 0 ? -.2 : y < y0 + (y1 - y0) * .5 ? -.1 : 0)); } }
}
function casaB(b, sea, lit) {
  return memo(['cz', b, sea, lit].join(), () => {
    const B = BLD[b], K = B.city, W = B.w * 16 + 36, RH = K.rh, TP = K.tor ? K.tor[1] - 12 : 0, y0 = Math.max(14, TP), H = y0 + RH + K.fl * 26 + 46, x0 = 18, ww = B.w * 16 - 12, WF = W - 12, base = H - 4, gy = base - 38, wy = y0 + RH, rc = sea === 3 ? mix(B.roof, '#ffffff', .12) : B.roof, dx = x0 + B.door[0] * 16;
    let p = new Pix(W, H); const lay = f => { const q = new Pix(W, H); f(q); q.outline(INK); p.blit(q, 0, 0); return q; }, snow = q => { if (sea !== 3) return; for (let x = 0; x < W; x++) for (let y = 0, n = 0; y < wy + 2 && n < 5; y++) if (q.get(x, y)) { q.set(x, y, n > 3 ? '#c4d6ec' : '#f8fcff'); n++; } };
    // chimenea torcida, por detrás
    if (K.chim) lay(q => { const x = Math.round(x0 + ww * K.chim) - 6; muroC(q, x, y0 + 4, 12, RH, '#b8685a', 'brick'); q.rect(x - 2, y0 + 3, 16, 4, '#d8c4bc'); q.rect(x + 1, y0 - 2, 4, 5, '#c87a5a'); q.rect(x + 7, y0 - 1, 4, 4, '#a85a48'); if (sea === 3) q.rect(x - 2, y0 + 3, 16, 2, '#f8fcff'); });
    const tras = p; p = new Pix(W, H); // la chimenea queda detrás
    // paredes: cada planta asoma un poco sobre la de abajo
    lay(q => {
      muroC(q, x0, gy - 5, ww, 43, K.g || K.c, K.gw); q.rect(x0, base - 5, ww, 5, '#94889c'); q.rect(x0, base - 5, ww, 1, '#c4b8c8');
      for (let f = 0; f < K.fl; f++) { const y = wy + f * 26, ov = (K.fl - f) * 2, X0 = x0 - ov, w = ww + ov * 2; muroC(q, X0, y, w, 26, K.c, K.w);
        if (K.tim) { q.rect(X0, y + 11, w, 2, K.t); for (let i = 0; i <= B.w; i++) { const x = X0 + Math.round(i * (w - 3) / B.w); if (i % 2 === 0 || i === B.w) q.rect(x, y, 3, 26, K.t); else if (hash(i, f, K.s) > .45) { q.line(x - 8, y + 24, x - 1, y + 13, K.t, 2); } } }
        else for (let j = y + 2; j < y + 24; j += 8) for (const x of [X0, X0 + w - 5]) { q.rect(x, j, 5, 5, K.t); q.rect(x, j + 4, 5, 1, sh(K.t, -.25)); }
        q.rect(X0 - 1, y + 23, w + 2, 3, K.t); q.rect(X0 - 1, y + 25, w + 2, 1, sh(K.t, -.4)); }
    });
    for (let x = x0 + 5; x < x0 + ww; x += 22) { p.poly([[x, gy + 1], [x + 5, gy + 1], [x, gy + 7]], sh(K.t, -.15)); }
    const sil = new Pix(W, H).blit(p, 0, 0);
    // ventanas, no todas iguales
    const wn = (x, y, w, h, on, bal, k) => { cwin(p, x, y, w, h, K.tim ? '#fff2dc' : K.t, on, bal); if (k) for (const s of [x - 6, x + w + 2]) { p.rect(s, y - 2, 4, h + 3, INK); p.rect(s, y - 1, 3, h + 1, B.door[1]); for (let j = 1; j < h; j += 3) p.rect(s, y + j, 3, 1, sh(B.door[1], -.3)); } };
    for (let f = 0; f < K.fl; f++) { const n = Math.max(2, Math.round(ww / 30)), y = wy + 5 + f * 26, bl = K.bal && f === K.fl - 1; for (let i = 0; i < n; i++) { const r = hash(i, f, K.s * 3), x = Math.round(x0 + ww * (i + .5) / n) - 5 + Math.round((hash(i, f, K.s) - .5) * 5); if (r > .82 && n > 2) { p.ell(x + 5, y + 7, 7, 7, INK, 1); p.ell(x + 5, y + 7, 6, 6, '#fff2dc', 1); p.ell(x + 5, y + 7, 4, 4, lit ? '#ffdc82' : '#6f9cc0', 1); p.rect(x + 5, y + 2, 1, 11, '#fff2dc'); p.rect(x, y + 7, 11, 1, '#fff2dc'); } else wn(x, y + (r > .5 ? 1 : 0), 10, 14, lit && hash(i, f, K.s + 5) > .25, bl ? 0 : r < .5 ? 2 : 0, r < .62 && !K.tim || r < .3); }
      if (bl) { const a = x0 + Math.round(ww * .2), w = Math.round(ww * .6); p.rect(a - 1, y + 9, w + 2, 11, INK); for (let i = 0; i < w; i += 3) p.rect(a + i, y + 11, 2, 7, HW.hi); p.rect(a - 1, y + 9, w + 2, 2, HW.l); p.rect(a - 1, y + 18, w + 2, 2, HW.b); for (let i = 3; i < w - 4; i += 11) { p.ell(a + i + 2, y + 9, 3, 2, '#4aa06a', 1); p.set(a + i + 1, y + 8, '#ff8ab0'); p.set(a + i + 4, y + 8, '#ffe07a'); } } }
    // planta baja: puerta con peldaño, escaparates
    const spots = []; if (K.shop) for (const [a, z] of [[x0 + 2, dx - 5], [dx + 22, x0 + ww - 2]]) { const n = Math.floor((z - a) / 28); for (let i = 0; i < n; i++) spots.push(Math.round(a + (z - a) * (i + .5) / n) - 13); } else for (let x = x0 + 8; x < x0 + ww - 13; x += 23) if (x + 12 < dx - 4 || x > dx + 21) spots.push(x);
    for (const x of spots) if (K.shop) { p.rect(x - 1, base - 26, 28, 20, INK); p.rect(x, base - 25, 26, 18, HW.l); p.rect(x, base - 25, 26, 1, HW.hi); p.rect(x + 2, base - 23, 22, 13, lit ? '#ffe49a' : '#7fb0cc'); p.line(x + 4, base - 12, x + 13, base - 22, lit ? '#fff8d8' : '#c0e0ec', 2); for (let i = 0; i < 4; i++) p.ell(x + 5 + i * 5, base - 11, 2, 2, ['#e0604a', '#f0c04a', '#6ab07a', '#b08ae0'][(i + K.s) % 4]); p.rect(x, base - 9, 26, 2, HW.b); } else wn(x + 1, base - 26, 11, 14, lit && hash(x, 3) > .4, 2, 0);
    part(p, dx - 4, base - 34, 24, 36, q => { q.rect(2, 9, 20, 23, K.t); q.ell(11.5, 10, 9.5, 8, K.t, 1); q.rect(4, 11, 16, 21, B.door[1]); q.ell(11.5, 11, 7.5, 6, B.door[1], 1); for (const x of [8, 12, 16]) q.rect(x, 8, 1, 24, sh(B.door[1], -.24)); q.rect(4, 11, 1, 21, sh(B.door[1], .35)); q.ell(11.5, 13, 3.5, 3.5, INK, 1); q.ell(11.5, 13, 2.5, 2.5, lit ? '#ffe49a' : '#a8d8e8', 1); q.rect(17, 22, 2, 2, '#ffd45a'); q.rect(1, 31, 22, 4, '#b8acb8'); q.rect(1, 31, 22, 1, '#e8dce4'); });
    if (!K.shop) farolP(p, dx + (B.door[0] < B.w - 1 ? 21 : -14), base - 33, lit, IRON.a);
    if (K.shop) { sil.blit(lay(q => { for (let x = x0 - 3; x < x0 + ww + 3; x++) { const s = Math.floor(x / 9) & 1, e = x % 9, sag = Math.round(Math.sin((x - x0) / ww * Math.PI) * 2), c = s ? K.shop : '#fff4e2'; for (let y = 0; y < 12 + (e > 0 && e < 8 ? 2 : 0); y++) q.set(x, gy + y + sag, y < 2 ? sh(c, .3) : y > 9 ? sh(c, -.2) : c); } }), 0, 0); }
    // tejados
    const mark = lay(q => {
      if (K.rf === 'pico') pinon(q, WF / 2, ww / 2 + 9, y0, wy + 3, rc, K.c, K.t, K.s, K.ap || 0);
      else for (let y = y0 + 4; y < wy + 4; y++) { const v = (y - y0 - 4) / RH, o = K.rf === 'campana' ? 2 + Math.pow(1 - v, 2) * 30 : 1 + (1 - v) * 13, sag = x => Math.sin((x - x0) / ww * Math.PI) * 2.4 * (1 - v); for (let x = Math.round(8 + o); x < WF - 8 - o; x++) q.set(x, y + Math.round(sag(x)), v < .05 ? sh(rc, .4) : v > .95 ? sh(rc, -.45) : shingle(x, y, rc, K.s)); }
      snow(q);
    });
    if (K.rf === 'pico') { const cx = Math.round(WF / 2 + (K.ap || 0) * .36), cy = y0 + Math.round(RH * .66); p.ell(cx, cy, 8, 8, INK, 1); p.ell(cx, cy, 7, 7, HW.l, 1); p.ell(cx, cy, 5, 5, lit ? '#ffdc82' : '#6f9cc0', 1); p.rect(cx, cy - 5, 1, 11, HW.d); p.rect(cx - 5, cy, 11, 1, HW.d); }
    somb(p, x0 - 2, wy + 5, ww + 4, 4, -.26); sil.blit(mark, 0, 0); p = extr(p, 16, { y0: K.rf === 'pico' ? y0 : y0 + 5, src: sil, techo: [0, wy + 1, sea === 3 ? mix(rc, '#ffffff', .5) : rc] }); for (let f = 0; f < K.fl; f++) ventL(p, x0 + ww + (K.fl - f) * 2 + 4, wy + 3 + f * 26, 13, K.tim ? '#fff2dc' : K.t, lit && f !== 1); ventL(p, x0 + ww + 4, gy + (K.shop ? 16 : 9), 15, K.tim ? '#fff2dc' : K.t, lit); tras.blit(p, 0, 0); p = tras;
    if (K.rf === 'campana') lay(q => { q.rect(WF / 2 + 5, y0 - 8, 3, 9, '#e8b84a'); q.ell(WF / 2 + 6, y0 - 7, 3, 3, '#ffd870'); });
    for (const d of K.dor || []) { const cx = Math.round(x0 + ww * d), y = wy - 24; lay(q => { for (let i = 0; i < 6; i++) q.rect(cx + 9 + i, y + 7 - (i >> 1), 1, 13 - i * 2, sh(K.c, -.42)); for (let i = 7; i > 0; i--) for (let j = 0; j < 14; j++) q.set(cx + j * .9 + i, y - 6 + j - (i >> 1), sh(rc, j % 4 === 3 ? -.5 : -.34)); tapa(q); q.rect(cx - 8, y + 6, 17, 16, K.c); pinon(q, cx, 12, y - 6, y + 8, sh(rc, .06), K.c, K.t, K.s + 3); snow(q); }); wn(cx - 4, y + 7, 9, 11, lit, 0, 0); }
    if (K.gab) { const cx = Math.round(x0 + ww * K.gab[0]), hw = Math.min(ww * .33, 40), y = wy + 4 - K.gab[1]; lay(q => { const h = wy + 5 - y, ap = (K.lean || 1) > 0 ? 4 : -4; for (let i = 10; i > 0; i--) for (let j = 0; j <= h; j += .5) { const v = j / h; if (i < 12.5 * (1.1 - v)) q.set(cx + ap * (1 - v) + hw * Math.pow(v, 1.13) + i, y + j - (i >> 1), sh(shingle(i, j | 0, rc, K.s), -.36)); } tapa(q); pinon(q, cx, hw, y, wy + 5, sh(rc, .05), K.c, K.t, K.s + 4, (K.lean || 1) > 0 ? 4 : -4); snow(q); }); if (K.gab[1] > 26) { const cy = wy - 8; p.ell(cx, cy, 6, 6, INK, 1); p.ell(cx, cy, 5, 5, '#fff2dc', 1); p.ell(cx, cy, 3.5, 3.5, lit ? '#ffdc82' : '#6f9cc0', 1); p.rect(cx, cy - 4, 1, 9, '#fff2dc'); p.rect(cx - 4, cy, 9, 1, '#fff2dc'); } }
    // torreón con capirote
    if (K.tor) {
      const cx = Math.round(x0 + ww * K.tor[0]), ty = wy - 14; lay(q => { cil(q, cx, gy + 3, gy + 13, 14, 3, 4, () => sh(K.t, -.2)); cil(q, cx, ty, gy + 3, 14, 14, 4, (a, v) => v > ty + 29 && v < ty + 32 || v > gy ? K.t : muroV(a * 14 + 60, v, K.c, K.w || '', K.s)); });
      lay(q => { const a = Math.max(3, ty - K.tor[1]); for (let y = a; y < ty + 4; y++) { const v = (y - a) / (ty + 4 - a), h = 18 * Math.pow(v, 1.25) + 1; for (let x = Math.ceil(cx - h); x <= cx + h; x++) { const u = clamp((x - cx) / h, -1, 1), al = Math.asin(u); for (const e of [0, 1]) q.set(x + (1 - v) * 3, y + e + 5 * v * Math.sqrt(1 - u * u), sh(shingle(Math.round(al * 16) + 50, y, rc, K.s + 8), luzC(al))); } } q.rect(cx + 2, a - 3, 2, 5, '#ffd45a'); snow(q); });
      if (K.tor[2]) { p.ell(cx, ty + 15, 10, 10, INK, 1); p.ell(cx, ty + 15, 9, 9, '#c8903a', 1); p.ell(cx, ty + 15, 7, 7, lit ? '#fff0b0' : '#fff8e8', 1); p.line(cx, ty + 15, cx, ty + 10, INK); p.line(cx, ty + 15, cx + 4, ty + 17, INK); for (const [a, c] of [[0, -6], [6, 0], [0, 6], [-6, 0]]) p.set(cx + a, ty + 15 + c, INK); } else wn(cx - 5, ty + 9, 10, 15, lit, 2, 0);
      wn(cx - 4, ty + 38, 9, 12, lit, 0, 0);
    }
    if (K.polea) { part(p, W / 2 - 4, wy - 26, 30, 30, q => { q.rect(1, 4, 22, 3, HW.a); q.rect(1, 4, 22, 1, HW.hi); q.rect(20, 7, 1, 10, '#e8cc90'); q.rect(16, 17, 10, 9, HW.l); q.rect(16, 21, 10, 1, HW.c); }); }
    // hiedra
    if (K.ivy) { const n = K.ivy * 60, sd = K.tor && K.tor[0] < .5 ? -1 : 1, X0 = sd > 0 ? x0 - 2 : x0 + ww + 2, G0 = [['#2f7a50', '#4aa066', '#8ad880'], ['#2f7a50', '#4aa066', '#8ad880'], ['#a8482e', '#d8703a', '#f8b050'], ['#7a6a5a', '#94806c', '#c8d8e8']][sea || 0]; for (let i = 0; i < n; i++) { const v = hash(i, 1, K.s), y = base - 4 - v * (base - wy + 4), x = X0 + sd * hash(i, 2, K.s) * (K.ivy > 1 ? 34 : 20) * (1 - v * .55); p.ell(x, y, 2.4, 2, G0[0], 1); p.ell(x, y - 1, 1.6, 1.2, G0[1], 1); if (i % 4 === 0) p.set(x, y - 2, G0[2]); if (i % 13 === 0 && sea < 2) p.rect(x, y - 1, 2, 2, '#fff0fa'); } }
    // rótulo colgado de un hierro
    if (K.sign) { const sx = dx - 4; part(p, sx - 1, gy - 19, 26, 24, q => { q.rect(2, 1, 20, 2, IRON.b); q.rect(4, 3, 1, 3, IRON.l); q.rect(19, 3, 1, 3, IRON.l); boards(q, 1, 5, 23, 17, '#f4d8a4', { s: 6, seed: K.s }); }); p.blit(iconPix(K.sign), sx + 4, gy - 13); }
    // todo el edificio se vence un poco
    if (K.lean) { const r = new Pix(W, H); for (let y = 0; y < H; y++) { const k = Math.round(K.lean * Math.pow(Math.max(0, gy + 8 - y) / H, 1.15) * 1.3); for (let x = 0; x < W; x++) { const v = p.get(x, y); if (v) r.set(x + k, y, v); } } p = r; }
    return p.cv();
  });
}
const cityZ = cityB; cityB = function (b, sea, lit) { return BLD[b].city.k === 'cz' ? casaB(b, sea, lit) : cityZ(b, sea, lit); };

/* ---- dónde va cada edificio: sin filas ni columnas ---- */
const CITS = [
  ['cayt', 150, 66, 'cayt', 8, 10], ['cmus', 161, 68, 'gmuseum', 10, 11], ['cbib', 177, 70, 'cbib', 7, 11], ['vtorr', 186, 66, 'vc_torre'], ['vcana', 192, 67, 'vc_canal'], ['vmira', 205, 69, 'vc_mirador'],
  ['cpb', 143, 74], ['ccafe', 151, 77, 'ccafe', 7, 10], ['cbaz', 181, 78, 'cbaz', 7, 10], ['cluxe', 190, 76, 'cluxe', 6, 10], ['cteat', 205, 81],
  ['vatic', 144, 83, 'vc_atico'], ['vhied', 150, 88, 'vc_hiedra'], ['cinmo', 180, 85, 'cinmo', 6, 10], ['cpd', 189, 85],
  ['cpa', 143, 92], ['cpc', 156, 93], ['clon', 181, 91, 'clon', 6, 9], ['calm', 190, 92], ['cobra', 206, 91, 'cobra', 7, 10],
];
const doorOf = ([b, x, y]) => [x + BLD[b].door[0], y + 3];

/* ---- suelo pintado: calles curvas, plaza de mosaico y mercado ---- */
const PLZ = { x: 168 * 16, y: 82 * 16, rx: 168, ry: 104 };
const CALLES = [
  [[146.6, 62], [146.8, 69], [148.5, 72.6], [155, 73.6], [161, 74.6], [168, 74.4], [176, 75.6], [184, 75.4], [191, 73.4], [200, 75.6]], [[168.5, 71], [168, 77]], [[154.5, 70], [154, 74]], [[180.5, 74], [181, 76]],
  [[203, 75.6], [207, 75.4], [211, 77.5], [217, 79]], [[158, 84], [153, 83.6], [149.6, 83], [149.4, 90], [150, 97]], [[177, 85], [179, 90], [188, 90.4], [196, 90], [200, 87.6]], [[187.5, 90], [187.5, 81], [188.5, 75]], [[203, 87.6], [209, 87.2], [212.6, 88.6]], [[204.6, 87], [204.8, 97]], [[170, 88], [170.5, 98]], [[198, 74], [198, 90]],
].flatMap(L => L.slice(1).map((b, i) => [...L[i], ...b].map(v => v * 16)));
const ALC = [[164.5, 77.5, 17], [173.5, 77.4, 17], [161.5, 86.4, 18], [176.5, 82.6, 18], [213.5, 76.6, 15], [191.5, 73.6, 13]].map(q => q.map((v, i) => i < 2 ? v * 16 : v)); // alcorques redondos
const enMerc = (X, Y) => { const u = (X - 170.5 * 16) / 150, v = (Y - 93 * 16) / 70; return Math.pow(Math.abs(u), 3) + Math.pow(Math.abs(v), 3); };
function pave(X, Y, sea) {
  for (const [cx, cy, r] of ALC) { const d = Math.hypot(X - cx, (Y - cy) * 1.25); if (d < r) { if (d > r - 1.2) return '#6a5e74'; if (d > r - 4) return Math.floor(Math.atan2(Y - cy, X - cx) * 5 + 20) & 1 ? '#e4d8dc' : '#cabcc6'; const g = PALS[sea], n = hash(X >> 1, Y >> 1, 91); return n > .95 ? ['#ff9ac0', '#fff4c8', '#c8a0ff'][X % 3] : n > .7 ? g.tuft : n > .4 ? g.e1 : g.g2; } }
  const dx = X - PLZ.x, dy = Y - PLZ.y, e = Math.hypot(dx / PLZ.rx, dy / PLZ.ry);
  if (e < 1) {
    const r = e * 160, a = Math.atan2(dy / PLZ.ry, dx / PLZ.rx) + Math.PI; if (e > .985) return '#6a5e74'; if (e > .94) return Math.floor(a * 30) & 1 ? '#efe2d2' : '#d4c4c0';
    if (e > .91 || e < .62 && e > .59) { const k = Math.floor(a * (e > .9 ? 26 : 16)); return k % 3 ? '#4f938e' : '#f0c868'; }
    if (e > .62) { const R0 = Math.floor((r - 99) / 11.6), n = 34 + R0 * 6, q = a / TAU * n + (R0 & 1) * .5, f = q - Math.floor(q), k = hash(Math.floor(q) % n, R0, 92); if ((r - 99) % 11.6 < 1.1 || f < .05) return '#a08890'; const c = k > .86 ? '#dba090' : k > .74 ? '#b8a0b8' : '#e6d6c4'; return sh(c, (k * 7 % 1 - .5) * .12 + ((r - 99) % 11.6 < 2.2 ? .14 : 0)); }
    const s = a / TAU * 8, w = Math.abs(s - Math.round(s)) * 2, big = Math.round(s) % 2 === 0, len = big ? .57 : .42, on = w < (1 - e / len) * .95 && e < len; if (on) { const lf = s - Math.round(s) > 0; return w < .03 ? '#8a5a4a' : big ? lf ? '#d8705a' : '#f09a78' : lf ? '#d8a040' : '#f4cc70'; } return Math.abs(e - .47) < .012 ? '#4f938e' : hash(X >> 2, Y >> 2, 93) > .8 ? '#ddccc0' : (X + Y) % 9 === 0 ? '#d4c0b8' : '#ecdecd';
  }
  const m = enMerc(X, Y); if (m < 1 && Y < 97 * 16) { if (m > .93) return '#6a4a4a'; if (m > .84) return (X >> 3) + (Y >> 3) & 1 ? '#f0d0a0' : '#d8a878'; const A = X + Y, D = X - Y + 4096, v = (A >> 3 & 1) ^ (D >> 3 & 1), k = hash(A >> 3, D >> 3, 94); return A % 8 === 0 || D % 8 === 0 ? '#a4685a' : sh(v ? '#d89478' : '#c88068', (k - .5) * .24); }
  if (Y >= 97 * 16) return 0; let d = 1e9; for (const [a, b, c, f] of CALLES) { const ux = c - a, uy = f - b, t = clamp(((X - a) * ux + (Y - b) * uy) / (ux * ux + uy * uy), 0, 1), q = Math.hypot(X - a - ux * t, Y - b - uy * t); if (q < d) d = q; } d += (noise(X / 14, Y / 14, 95) - .5) * 5;
  if (d < 25) { if (d > 23.6) return '#746880'; if (d > 20) return hash((X + Y) >> 3, 1, 96) > .5 ? '#e0d4dc' : '#c8bac8'; const yy = Y + Math.round(Math.sin(X / 9) * 2), r = Math.floor(yy / 6), xx = X + (r & 1) * 5, k = hash(Math.floor(xx / 10), r, 97); return yy % 6 === 0 || xx % 10 === 0 ? '#857890' : sh(k > .85 ? '#c8a8b0' : k > .7 ? '#a8a4c0' : '#b8acbc', (k - .4) * .26 + (yy % 6 === 1 ? .16 : 0)); } return 0;
}
const chunkZ = drawChunk; drawChunk = function (m, cx, cy) {
  const cv = chunkZ(m, cx, cy); if (m.id !== 'valle' || cx * 16 > 214 || cx * 16 + 16 < 142 || cy * 16 > 97 || cy * 16 + 16 < 62) return cv; const g = cv.getContext('2d'), im = g.getImageData(0, 0, 256, 256), d = new Uint32Array(im.data.buffer);
  for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const x = cx * 16 + i, y = cy * 16 + j; if (x < 142 || x > 214 || y < 62 || y > 96 || ![GR.COB, GR.SLAB].includes(m.gt(x, y))) continue; for (let b = 0; b < 16; b++) for (let a = 0; a < 16; a++) { const c = pave(x * 16 + a, y * 16 + b, G.sea); if (c) d[(j * 16 + b) * 256 + i * 16 + a] = C(c); } }
  g.putImageData(im, 0, 0); return cv;
};

/* ---- plaza: fuente, templete, estatua, reloj y macizos ---- */
OS.fuenteg = o => {
  const p = new Pix(108, 112), s = '#dccfd6', w = '#54bce8', L = o.on; part(p, 0, 58, 108, 54, q => { q.ell(53.5, 30, 51, 21, '#a898ac', 1); q.ell(53.5, 26, 51, 20, s, 1); q.ell(53.5, 25, 46, 16.5, '#7a6c88', 1); q.ell(53.5, 27, 45, 15.5, w, 1); q.ell(53.5, 24, 24, 7, '#8ae0f8', 1); for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; if (Math.sin(a) > .1) q.line(53.5 + Math.cos(a) * 50, 28 + Math.sin(a) * 18, 53.5 + Math.cos(a) * 50, 32 + Math.sin(a) * 19, '#8a7c92'); } });
  for (const [x, y] of [[20, 86], [36, 94], [70, 95], [86, 87], [28, 80]]) { p.ell(x, y, 2, 1, '#ffd860', 1); p.set(x - 1, y, '#fff4c0'); }
  part(p, 40, 30, 28, 56, q => { q.poly([[8, 1], [19, 1], [23, 54], [4, 54]], s); q.poly([[8, 1], [12, 1], [9, 54], [4, 54]], '#f8f0f4'); for (const y of [18, 34]) { q.rect(3, y, 21, 4, '#c4b4c4'); q.rect(3, y, 21, 1, '#fff'); } });
  part(p, 20, 46, 68, 18, q => { q.ell(33.5, 8, 31, 7, s, 1); q.ell(33.5, 6, 28, 4.5, w, 1); q.ell(33.5, 5, 14, 2, '#a8ecff', 1); }); part(p, 32, 26, 44, 13, q => { q.ell(21.5, 6, 19, 5, s, 1); q.ell(21.5, 5, 16, 3, w, 1); });
  // el farol que nunca se apaga
  part(p, 40, 0, 28, 32, q => { q.poly([[13.5, 0], [22, 8], [5, 8]], '#b87a2a'); q.poly([[13.5, 0], [13, 8], [5, 8]], '#f0b848'); q.rect(6, 8, 16, 16, '#ffd870'); q.rect(8, 10, 5, 12, '#fffbe0'); q.poly([[14, 11], [18, 20], [10, 20]], '#ff8a3a'); for (const x of [6, 13, 21]) q.rect(x, 8, 1, 16, '#8a5a28'); q.rect(4, 24, 20, 4, '#c88a30'); q.rect(4, 24, 20, 1, '#ffd870'); }); return p;
};
OVER.fuenteg = (o, sx, sy, t) => { for (let i = 0; i < 34; i++) { const k = (t * .9 + i / 34 * 3) % 1, s = i & 1 ? 1 : -1, a = i % 3; X.fillStyle = i % 4 ? '#c8f4ff' : '#ffffff'; if (a) X.fillRect(Math.round(sx + 54 + s * (16 + k * 9)), Math.round(sy + 31 + k * k * 22), 2, 3); else X.fillRect(Math.round(sx + 54 + s * (28 + k * 13)), Math.round(sy + 52 + k * k * 34), 2, 4); } };
OS.kiosco = o => {
  const p = new Pix(108, 124); part(p, 2, 86, 104, 38, q => { q.ell(51.5, 22, 49, 14, '#8a7a90', 1); q.rect(3, 12, 98, 10, '#c4b4c0'); q.ell(51.5, 12, 49, 11, HW.l, 1); for (let x = 8; x < 96; x += 7) q.line(x, 5 + Math.abs(x - 52) * .08, x, 19 - Math.abs(x - 52) * .08, HW.a); for (let i = 0; i < 9; i++) q.rect(9 + i * 10, 25 - Math.abs(i - 4), 7, 5, '#a898ac'); q.rect(38, 24, 28, 6, '#d8ccd4'); q.rect(35, 30, 34, 6, '#c4b4c0'); q.rect(38, 24, 28, 1, '#fff'); q.rect(35, 30, 34, 1, '#fff'); });
  for (const x of [12, 34, 70, 91]) part(p, x, 48, 8, 54, q => { q.rect(1, 1, 5, 51, '#fff4e0'); q.rect(1, 1, 1, 51, '#fff'); q.rect(5, 1, 1, 51, '#d0b8a8'); q.rect(0, 6, 7, 3, '#e8b84a'); });
  for (const [a, b] of [[17, 35], [74, 92]]) { p.rect(a, 84, b - a, 2, HW.b); for (let x = a + 2; x < b; x += 4) p.rect(x, 86, 2, 10, '#fff4e0'); }
  part(p, 0, 0, 108, 58, q => { for (let y = 12; y < 52; y++) { const v = (y - 12) / 40, h = 52 * Math.pow(v, .8) + 1; for (let x = Math.round(53.5 - h); x <= 53.5 + h; x++) { const u = (x - 53.5) / h, k = Math.floor((Math.asin(clamp(u, -1, 1)) / Math.PI + .5) * 9); q.set(x, y, y > 48 ? '#ffe08a' : sh(k & 1 ? '#fff0dc' : '#3f8f8a', u > .45 ? -.22 : u < -.5 ? .1 : 0)); } } for (let x = 3; x < 105; x += 8) q.poly([[x, 52], [x + 6, 52], [x + 3, 57]], (x >> 3) & 1 ? '#e8705a' : '#ffd860'); q.rect(52, 2, 3, 12, '#e8b84a'); q.ell(53.5, 5, 4, 4, o.on ? '#fff0a0' : '#ffd05a'); });
  part(p, 44, 72, 20, 28, q => { q.rect(8, 12, 2, 15, IRON.b); q.rect(3, 25, 13, 2, IRON.b); q.poly([[1, 3], [17, 5], [15, 14], [1, 12]], '#fff8e8'); for (const y of [6, 9]) q.line(3, y, 13, y + 1, '#8a6a7a'); }); return p;
};
OS.estatua = () => { const p = new Pix(44, 84), c = '#8ab0a4', l = '#c8e8d8', d = '#54807a'; part(p, 2, 56, 40, 28, q => { q.rect(2, 6, 35, 20, '#c8bac8'); q.rect(0, 2, 39, 5, '#e8dce4'); q.rect(0, 23, 39, 4, '#a898ac'); q.rect(8, 11, 23, 9, '#e8b84a'); q.rect(11, 13, 17, 1, '#8a5a28'); q.rect(13, 16, 12, 1, '#8a5a28'); }); part(p, 4, 0, 38, 60, q => { q.poly([[11, 26], [25, 26], [30, 58], [7, 58]], c); q.poly([[11, 26], [16, 26], [13, 58], [7, 58]], l); q.poly([[22, 27], [26, 27], [31, 58], [25, 58]], d); q.ell(18, 18, 7, 8, c, 1); q.ell(16, 16, 4, 5, l, 1); q.poly([[8, 13], [28, 13], [23, 9], [22, 2], [13, 3], [12, 9]], d); q.rect(14, 21, 9, 8, l); q.line(25, 30, 32, 22, c, 4); q.ell(32, 15, 4, 6, '#ffd860'); q.rect(28, 8, 9, 2, d); q.line(11, 30, 6, 42, c, 4); q.rect(5, 40, 2, 17, d); }); p.rect(18, 17, 2, 2, INK); p.rect(24, 17, 2, 2, INK); for (const [x, y] of [[10, 50], [14, 40], [28, 46]]) p.rect(x, y, 3, 2, d); return p; };
OS.relojc = o => { const p = new Pix(30, 78), i = '#3f5468'; part(p, 0, 0, 30, 78, q => { q.rect(13, 24, 4, 48, i); q.rect(13, 24, 1, 48, sh(i, .4)); q.poly([[11, 60], [18, 60], [23, 76], [6, 76]], i); q.rect(10, 40, 10, 3, sh(i, .2)); q.ell(14.5, 14, 13, 13, i, 1); q.ell(14.5, 14, 11, 11, '#e8b84a', 1); q.ell(14.5, 14, 9.5, 9.5, o.on ? '#fff0a8' : '#fffaec', 1); q.poly([[14.5, 0], [19, 3], [10, 3]], '#e8b84a'); }); for (let k = 0; k < 12; k++) p.set(14.5 + Math.sin(k / 12 * TAU) * 8, 14 - Math.cos(k / 12 * TAU) * 8, INK); const h = o.hh || 0; p.line(14, 14, 14 + Math.sin(h / 12 * TAU) * 5, 14 - Math.cos(h / 12 * TAU) * 5, '#a83a4a', 2); p.line(14, 14, 14 + Math.sin(h * TAU) * 7, 14 - Math.cos(h * TAU) * 7, INK); return p; };
OS.macizo = o => { const p = new Pix(52, 32), g = PALS[o.sea || 0], F0 = [['#ff8ab0', '#fff', '#ffd45a'], ['#b890f8', '#ffd45a', '#fff'], ['#ff7a5a', '#ffd45a', '#ffb0a0']][(o.v || 0) % 3]; part(p, 0, 0, 52, 32, q => { q.ell(25, 21, 24, 9, '#a898ac', 1); q.ell(25, 18, 24, 8.5, '#e0d4dc', 1); q.ell(25, 17, 21, 6.5, '#6a4438', 1); for (let i = 0; i < 26; i++) { const a = hash(i, 1, 3) * TAU, r = Math.sqrt(hash(i, 2, 3)); q.ell(25 + Math.cos(a) * r * 18, 14 + Math.sin(a) * r * 4, 3.4, 3, i % 2 ? g.e1 : g.tuft, 1); } }); for (let i = 0; i < 24; i++) { const a = hash(i, 5, 3) * TAU, r = Math.sqrt(hash(i, 6, 3)), x = 25 + Math.cos(a) * r * 18, y = 12 + Math.sin(a) * r * 5; if (o.sea === 3 && i % 3) { p.rect(x, y, 3, 2, '#f4faff'); continue; } p.ell(x, y, 1.7, 1.7, F0[i % 3], 1); p.set(x, y, i % 3 === 2 ? '#ffffff' : '#ffb03a'); } return p; };
OS.jard = o => { const p = new Pix(38, 34), g = PALS[o.sea || 0], v = o.v || 0; part(p, 0, 14, 38, 20, q => { boards(q, 2, 6, 32, 11, [HW.l, '#8ab0a8', '#d8907a', '#a898c0'][v % 4], { s: 5, seed: v + 2 }); q.rect(0, 4, 37, 3, HW.b); q.rect(0, 4, 37, 1, HW.hi); q.rect(3, 17, 5, 2, HW.d); q.rect(28, 17, 5, 2, HW.d); }); for (let i = 0; i < 15; i++) { const x = 4 + i * 2.1, y = 15 - hash(i, v, 5) * 6; p.ell(x, y + 2, 2.6, 3, i % 2 ? g.e1 : g.tuft, 1); } for (let i = 0; i < 9; i++) { const x = 5 + i * 3.4, y = 5 + (hash(i, v, 6) * 7 | 0); p.line(x, y, x, 16, g.e1); p.ell(x, y, 2.3, 2.3, ['#ff8ab0', '#ffd45a', '#ffffff', '#b890f8', '#ff7a5a'][(i + v) % 5]); p.set(x, y, i % 2 ? '#fff8d8' : '#e8903a'); } return p.outline(INK); };
OS.parasol = o => { const p = new Pix(48, 62), c = o.c || '#e8604a'; for (const s of [0, 1]) part(p, s ? 35 : 0, 38, 13, 23, q => { q.rect(s ? 9 : 1, 1, 2, 20, HW.a); q.rect(1, 11, 10, 3, HW.l); q.rect(2, 14, 1, 7, HW.b); q.rect(9, 14, 1, 7, HW.b); }); part(p, 7, 36, 34, 25, q => { q.rect(15, 10, 3, 12, IRON.b); q.rect(10, 21, 13, 3, IRON.a); q.ell(16.5, 6, 15, 5, HW.a, 1); q.ell(16.5, 5, 15, 4.5, '#fff0dc', 1); q.ell(16.5, 5, 11, 2.5, sh(c, .5), 1); }); for (const x of [15, 28]) { p.rect(x, 36, 5, 4, INK); p.rect(x + 1, 37, 3, 2, '#fff'); p.set(x + 2, 37, '#8a4a2a'); } p.rect(23, 16, 2, 24, HW.b); p.rect(23, 16, 1, 24, HW.hi); part(p, 0, 0, 48, 24, q => { for (let y = 3; y < 19; y++) { const v = (y - 3) / 15, h = Math.sqrt(1 - Math.pow(1 - v, 2)) * 22 + 1; for (let x = Math.round(23.5 - h); x <= 23.5 + h; x++) { const u = (x - 23.5) / h, k = Math.floor((Math.asin(clamp(u, -1, 1)) / Math.PI + .5) * 7), b = k & 1 ? '#fff4e4' : c; q.set(x, y + Math.round(Math.abs(u) * 1.5), y > 16 ? sh(b, -.22) : u > .5 ? sh(b, -.14) : u < -.3 && u > -.6 ? sh(b, .16) : b); } } q.ell(23.5, 2, 2, 2, '#ffd45a', 1); }); return p; };
OS.globero = o => { const p = new Pix(48, 92), f = o.f || 0, cs = ['#ff6a7a', '#ffd45a', '#5ac8e0', '#8ae07a', '#c890f4', '#ff9a5a', '#ffffff']; [[8, 14], [20, 6], [33, 11], [40, 24], [14, 27], [27, 23], [22, 38]].forEach(([x, y], i) => { const a = x + Math.round(Math.sin(f * 1.57 + i) * 1.2); p.line(a, y + 8, 24, 62, '#c8b0b8'); part(p, a - 7, y - 7, 15, 18, q => { q.ell(7, 7, 6, 6.5, cs[i], 1); q.ell(5, 5, 1.5, 2, '#ffffff', 1); q.rect(6, 14, 2, 2, sh(cs[i], -.2)); }); }); part(p, 4, 58, 40, 34, q => { boards(q, 2, 6, 35, 16, '#e8705a', { s: 8, seed: 2 }); q.rect(1, 3, 37, 4, '#fff0d8'); q.rect(8, 11, 22, 7, '#ffe08a'); for (const x of [9, 29]) { q.ell(x, 26, 6, 6, HW.b, 1); q.ell(x, 26, 4, 4, HW.hi, 1); q.ell(x, 26, 1, 1, INK, 1); } }); return p; };
OS.paloma = o => { const p = new Pix(16, 14), f = o.f || 0, c = ['#a8b0c8', '#d8d4e0', '#c8a89a'][(o.n || 0) % 3]; p.ell(7, 8, 4.5, 3, c, 1); p.poly([[0, 7], [5, 6], [5, 9]], sh(c, -.25)); p.rect(4, 7, 5, 2, sh(c, -.2)); p.ell(11, 5 + f * 3, 2.2, 2, sh(c, -.1), 1); p.rect(9, 6 + f, 3, 2, '#6ab0a0'); p.set(12, 4 + f * 3, INK); p.set(14, 5 + f * 3, '#ffa02e'); p.rect(6, 11, 1, 2, '#e8706a'); p.rect(8, 11, 1, 2, '#e8706a'); return p.outline(INK); };
OS.colada = o => { const w = (o.w || 5) * 16, p = new Pix(w, 40); p.line(0, 4, w >> 1, 9, '#f0dcc0'); p.line(w >> 1, 9, w - 1, 4, '#f0dcc0'); const L = ['#fff4e4', '#e8705a', '#7ab8d8', '#ffd45a', '#b08ad0', '#8ac890']; for (let i = 0, x = 6; x < w - 16; i++, x += 16) { const y = 5 + Math.round((1 - Math.abs(x + 6 - w / 2) / (w / 2)) * 4), c = L[(i + (o.v || 0)) % 6]; part(p, x, y, 15, 22, q => { if (i % 3 === 0) { q.poly([[1, 2], [13, 2], [12, 7], [10, 6], [10, 16], [4, 16], [4, 6], [2, 7]], c); } else if (i % 3 === 1) { q.rect(3, 1, 9, 5, c); q.rect(3, 6, 4, 11, c); q.rect(8, 6, 4, 11, c); } else { q.rect(1, 1, 12, 14, c); q.rect(1, 11, 12, 1, sh(c, -.3)); } q.rect(3, 0, 1, 2, HW.b); q.rect(11, 0, 1, 2, HW.b); }); } return p; };
OS.vende = o => { const p = new Pix(30, 42), w = o.own; part(p, 0, 0, 30, 42, q => { q.rect(4, 4, 3, 37, HW.b); q.rect(4, 4, 1, 37, HW.hi); q.rect(4, 6, 22, 2, HW.a); q.rect(10, 8, 1, 3, IRON.l); q.rect(23, 8, 1, 3, IRON.l); boards(q, 7, 11, 21, 17, w ? '#8ac078' : '#f0c880', { s: 6, seed: 5 }); }); p.poly([[11, 18], [17.5, 12], [24, 18]], '#c8503f'); p.rect(13, 18, 10, 7, '#fff4e0'); p.rect(17, 20, 3, 5, '#7a4a34'); if (!w) { p.rect(8, 28, 20, 6, INK); p.rect(9, 29, 18, 4, '#e0483f'); for (let x = 11; x < 26; x += 3) p.rect(x, 30, 2, 2, '#fff0d8'); } return p; };

/* ---- mercado: cada puesto con su toldo, su género y su tendero ---- */
const MK = [
  { id: 'm_fruta', n: 'Frutas Remigia', c: '#e0566a', a: 0, w: ['apple', 'orange', 'cherry'], s: [['apple', 50], ['cherry', 55], ['orange', 60], ['blackberry', 25], ['strawberry', 100], ['watermelon', 420]], l: { hair: '#d8d0e0', hs: 'bun', shirt: '#e0566a', pants: '#4a3a5a', skin: 1, hat: 'straw' }, q: '¡Manzanas con nombre propio! Esta se llama Ernesta.' },
  { id: 'm_pan', n: 'Pan y Migas', c: '#e0a02e', a: 1, w: ['croiss', 'toast', 'pie'], s: [['toast', 90], ['croiss', 105], ['sandw', 210], ['cakeb', 290], ['pie', 480]], l: { hair: '#6a3a24', hs: 'short', shirt: '#fff4e4', pants: '#a8643e', skin: 2, hat: 'cap' }, q: 'El pan de ayer también vale. Como martillo.' },
  { id: 'm_flor', n: 'La Floristería Andante', c: '#c878c8', a: 2, w: ['tulip', 'sunflower', 'violet'], s: [['tulip', 90], ['sunflower', 165], ['violet', 30], ['hibiscus', 35], ['s_tulip', 30], ['s_sunflower', 50], ['t_sakura', 90]], l: { hair: '#ff9ac0', hs: 'long', shirt: '#8ac890', pants: '#5a4a8a', skin: 0, hat: 'bow' }, q: 'Huele la violeta. ¿Notas cómo te huele ella a ti?' },
  { id: 'm_queso', n: 'Quesos Don Hueco', c: '#f0c040', a: 0, w: ['cheese', 'milk', 'egg'], s: [['cheese', 255], ['milk', 115], ['egg', 65], ['honey', 165], ['jam', 240]], l: { hair: '#c85a3a', hs: 'spiky', shirt: '#4a86b8', pants: '#3a3450', skin: 1, beard: 1 }, q: 'Los agujeros van gratis. Es una promoción permanente.' },
  { id: 'm_pez', n: 'Pescados La Escama', c: '#4a90c0', a: 1, w: ['f_bream', 'f_crab', 'f_sardine'], s: [['f_sardine', 45], ['f_bream', 95], ['f_crab', 115], ['f_tuna', 220], ['fishgrill', 185], ['sushi', 290]], l: { hair: '#3a5ab0', hs: 'short', shirt: '#f0f4f8', pants: '#2a4a6a', skin: 3, hat: 'cap' }, q: 'Fresquísimo. El cangrejo aún opina.' },
  { id: 'm_verd', n: 'Verduras Benito', c: '#5aa86a', a: 0, w: ['pumpkin', 'tomato', 'corn'], s: [['turnip', 55], ['potato', 105], ['tomato', 75], ['corn', 90], ['leek', 135], ['pumpkin', 450]], l: { hair: '#4a3a34', hs: 'short', shirt: '#5aa86a', pants: '#6a4a3a', skin: 2, hat: 'straw' }, q: 'La calabaza grande no se vende. Es de la familia.' },
  { id: 'm_joya', n: 'Piedras y Brillos', c: '#7a5ac0', a: 2, w: ['ruby', 'topaz', 'emerald'], s: [['quartz', 50], ['amethyst', 140], ['topaz', 155], ['emerald', 280], ['opal', 250], ['ruby', 340]], l: { hair: '#2a2438', hs: 'long', shirt: '#7a5ac0', pants: '#2a2438', skin: 3 }, q: 'Todas auténticas. Menos una. Suerte.' },
  { id: 'm_raro', n: 'El puesto que no estaba ayer', c: '#3f5a6a', a: 1, w: ['moonst', 'd_mirror', 'mistbloom'], s: null, l: { hair: '#e8e0f0', hs: 'long', shirt: '#2f3a52', pants: '#1f2438', skin: 0, hat: 'hood' }, q: 'Hoy tengo esto. Mañana no tendré ni puesto. O sí.' },
];
const RARO = ['moonst', 'onyx', 'd_mirror', 'd_flute', 'n_compass', 'o_meteor', 'b_gold', 'mistbloom', 'k_sword', 'f_moon', 'd_duck', 'glowsoup', 'a_feather', 'potionh', 'truffle', 'frog'];
for (const q of MK) { if (q.s) q.s = q.s.filter(i => ITEMS[i[0]]); XSHOP[q.id] = { n: q.n, s: () => q.s || [0, 1, 2, 3].map(i => { const L = RARO.filter(k => ITEMS[k]), id = L[(G.day * 5 + G.sea * 3 + G.year + i * 4) % L.length]; return [id, Math.ceil(ITEMS[id].price * 1.8 / 5) * 5]; }) }; }
OS.mstall = o => {
  const q = MK[o.v || 0], p = new Pix(64, 88), c = q.c, B = 88, s = (o.v & 1 ? 1 : -1); for (const x of [8, 52]) part(p, x, 14, 6, 73, z => { z.rect(1, 1, 3, 71, HW.a); z.rect(1, 1, 1, 71, HW.hi); });
  // mostrador en cuesta, con cajas de género
  part(p, 2, B - 27, 60, 27, z => { boards(z, 3, 10, 53, 15, HW.l, { s: 5, seed: o.v + 3 }); z.rect(1, 6, 57, 5, HW.a); z.rect(1, 6, 57, 1, HW.hi); z.poly([[4, 11], [55, 11], [55, 15], [50, 19], [44, 15], [37, 20], [30, 15], [23, 20], [16, 15], [9, 19], [4, 15]], c); z.poly([[4, 11], [55, 11], [55, 12], [4, 12]], sh(c, .35)); });
  q.w.forEach((id, i) => { const x = 5 + i * 18; part(p, x, B - 34, 18, 14, z => { boards(z, 1, 6, 15, 7, HW.hi, { s: 4, seed: i + 7 }); }); const ic = iconPix(id); for (const [a, b] of [[-3, -8], [3, -8], [0, -5]]) p.blit(ic, x + a + 1, B - 32 + b + 1); part(p, x, B - 25, 18, 7, z => boards(z, 1, 1, 15, 4, HW.hi, { s: 4, seed: i + 9 })); });
  part(p, 45, B - 18, 13, 15, z => { z.rect(1, 1, 10, 12, HW.b); z.rect(2, 2, 8, 9, '#3a4450'); z.rect(3, 4, 5, 1, '#f4f0e0'); z.rect(3, 6, 6, 1, '#ffd45a'); z.rect(3, 8, 4, 1, '#f4f0e0'); });
  part(p, 0, 0, 64, 34, z => {
    if (q.a === 0) for (let x = 2; x < 62; x++) { const k = Math.floor((x - 2) / 7.5) & 1, t = Math.round((x - 32) * .05 * s), f = Math.floor((x - 2) % 7.5), b = k ? '#fff4e2' : c; for (let y = 5; y < 23 + (f > 0 && f < 6 ? 3 : 0); y++) z.set(x, y + t, y < 7 ? sh(b, .3) : y > 19 ? sh(b, -.2) : y === 19 ? sh(b, -.4) : b); }
    else if (q.a === 1) for (let y = 1; y < 25; y++) { const v = (y - 1) / 23, h = 30 * Math.pow(v, .85) + 1, cx = 32 + s * 3 * (1 - v); for (let x = Math.round(cx - h); x < cx + h; x++) { const k = Math.floor((x - cx) / h * 4 + 20) & 1, b = k ? '#fff4e2' : c, f = (x + 40) % 8; if (y > 22 && (f === 0 || f === 7)) continue; z.set(x, y, y > 19 ? sh(b, -.2) : x > cx + h * .5 ? sh(b, -.1) : b); } }
    else for (let y = 2; y < 24; y++) { const v = (y - 2) / 20, h = Math.sqrt(Math.max(0, 1 - Math.pow(1 - Math.min(1, v), 2))) * 30 + 1; for (let x = Math.round(32 - h); x < 32 + h; x++) { const u = (x - 32) / h, k = Math.floor((Math.asin(clamp(u, -1, 1)) / Math.PI + .5) * 8) & 1, b = k ? sh(c, .55) : c; if (y > 21 && (x % 7 === 0)) continue; z.set(x, y, y > 19 ? sh(b, -.22) : u > .5 ? sh(b, -.12) : b); } }
    if (o.v % 3 === 1) z.rect(44, 9, 7, 6, sh(c, .5)); if (q.a) { z.rect(31, 0, 2, 3, '#ffd45a'); }
  });
  for (const x of [14, 49]) { p.rect(x, 25, 1, 4, HW.d); part(p, x - 4, 28, 9, 10, z => { z.ell(4, 4, 3, 3.5, o.on ? '#ffe07a' : ['#e8604a', '#ffd45a', '#8ac890'][(x + o.v) % 3], 1); z.set(3, 3, '#fff'); }); } return p;
};
const drawEntZ = drawEnt; drawEnt = function (e, c, t) { if (e.k !== 'vend') return drawEntZ(e, c, t); const s = charSprite(e.look, 0, 0); X.drawImage(s, Math.round(e.x - c.x - 13), Math.round(e.y - c.y - 32 - (Math.sin(t * 1.7 + e.n) > .82 ? 1 : 0))); const p = P(); if (dist(p.x, p.y, e.x, e.y + 14) < 46 && (t + e.n * 3) % 7 < 3.4 && !G.ui && !G.dlg) { const s2 = e.say, w = textW(s2) + 8, x = clamp(Math.round(e.x - c.x - w / 2), 2, VW - w - 2), y = Math.max(2, Math.round(e.y - c.y - 64)); rr(x, y, w, 13, '#fffaf0', INK); T(s2, x + 4, y + 3, '#4a2434'); } };

/* ---- huellas, claves, luces ---- */
Object.assign(FOOT, { fuenteg: [6, 3], kiosco: [6, 3], estatua: [2, 1], macizo: [3, 1], globero: [2, 1], mstall: [3, 1] });
const footZ = footOf; footOf = function (o) { return o.t === 'colada' ? [o.w || 5, 1] : footZ(o); };
wOn('fuenteg', () => ({ on: portLit() })); wOn('kiosco', () => ({ on: portLit() })); wOn('mstall', () => ({ on: portLit() })); wOn('relojc', () => ({ on: portLit(), hh: Math.floor(G.min / 30) / 2 % 24 })); wOn('macizo', () => ({ sea: G.sea })); wOn('jard', () => ({ sea: G.sea })); wOn('vende', o => ({ own: has('casas', o.cid) }));
Object.assign(DKEY, { fuenteg: () => '', kiosco: litK, estatua: () => '', macizo: o => seaK() + (o.v || 0), globero: () => '', colada: o => (o.w || 5) + ',' + (o.v || 0), paloma: o => (o.n || 0) % 3, mstall: o => (o.v || 0) + ',' + litK(), relojc: () => Math.floor(G.min / 30) + ',' + litK(), vende: o => o.cid + (has('casas', o.cid) ? 1 : 0) });
Object.assign(ANIMR, { globero: () => (G.t * 2 | 0) % 4, paloma: () => (G.t * 3 | 0) % 7 < 2 ? 1 : 0 });
Object.assign(LIGHTS, { fuenteg: [96, '#ffd890'], kiosco: [92, '#ffd8a0'], mstall: [52, '#ffc880'], relojc: [40, '#ffeab0'] });
const lightZ = lightOf; lightOf = function (o) { return ['fuenteg', 'kiosco', 'mstall', 'relojc'].includes(o.t) && !portLit() ? null : lightZ(o); };
WALKO.add('paloma'); NOSH.add('colada'); for (const t of ['kiosco', 'estatua']) TALL.add(t); for (const t of ['mstall', 'kiosco', 'vende', 'estatua', 'globero']) WAYS.add(t);

/* ---- montar la ciudad ---- */
const CITV = 1, inC = o => o.x >= 143 && o.x < 214 && o.y >= 65 && o.y < 97;
function dressCity(m) {
  if (!m || m.w < AW) return;
  // las puertas siempre siguen a los edificios
  const mine0 = new Set(CITS.map(q => q[3]).filter(Boolean)); m.warps = m.warps.filter(w => !(mine0.has(w.to) && w.x > 141 && w.x < 215 && w.y > 60 && w.y < 98));
  for (const q of CITS) if (q[3]) { const [x, y] = doorOf(q), k = CASAS.find(z => 'vc_' + z.id === q[3]), tx = k ? k.ex : q[4], ty = k ? k.h + 2 : q[5]; for (let i = 0; i < (q[0] === 'cmus' ? 2 : 1); i++) m.warps.push({ x: x + i, y, to: q[3], tx, ty }); }
  if (m.objs.some(o => o.cz === CITV)) return;
  const keepT = new Set(['seto', 'bolardo', 'tapa', 'gnomo', 'xchest']), pl = []; for (const o of m.objs.slice()) if (inC(o) && !o.pv && !(keepT.has(o.t) && !o.pl)) { m.del(o); if (o.pl) pl.push(o); }
  // suelo
  for (let y = 65; y < 97; y++) for (let x = 143; x < 214; x++) { const i = m.i(x, y), g = m.g[i]; if (![0, 1, 5, 15].includes(g) || m.hi[i]) continue; const e = Math.hypot((x * 16 + 8 - PLZ.x) / PLZ.rx, (y * 16 + 8 - PLZ.y) / PLZ.ry); m.g[i] = e < 1.03 || enMerc(x * 16 + 8, y * 16 + 8) < 1 ? GR.SLAB : GR.COB; }
  for (const [x, y, w, h] of [[143, 65, 2, 8], [159, 65, 2, 7], [175, 67, 2, 5], [204, 65, 10, 4], [204, 69, 1, 3], [213, 69, 1, 4], [143, 79, 3, 3], [143, 88, 4, 3], [197, 80, 2, 4], [212, 91, 2, 5], [197, 92, 2, 4], [153, 93, 3, 2]]) for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) if ([5, 15].includes(m.gt(x + a, y + b))) m.g[m.i(x + a, y + b)] = 0;
  for (const [b, x, y] of CITS) m.add({ t: 'bld', x, y, b, fix: 1, cz: CITV });
  const no = new Set(['194,90', '194,91', '170,96', '171,96']); for (const q of CITS) { const [x, y] = doorOf(q); for (let i = 0; i < (q[0] === 'cmus' ? 2 : 1); i++) for (const d of [1, 2]) no.add((x + i) + ',' + (y + d)); } for (const n of Object.values(NPCS)) for (const h of n.h) if (h[1] === 'valle') no.add(h[2] + ',' + h[3]);
  const A = (t, x, y, o = {}) => { const n = { t, x, y, fix: 1, cz: CITV, ...o }, [w, h] = footOf(n); if (!n.over) { for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) if (no.has((x + a) + ',' + (y + b))) return; if (!m.free(x, y, w, h)) return; } m.add(n); };
  const tree = (x, y, k) => A('tree', x, y, { k, age: 3, hp: 1e9, fr: 0 });
  // plaza
  A('fuenteg', 165, 81); A('kiosco', 158, 80); A('estatua', 173, 80); A('relojc', 171, 77); A('globero', 172, 85);
  tree(164, 77, 'sakura'); tree(173, 77, 'sakura'); tree(161, 86, 'sakura'); tree(176, 82, 'sakura');
  A('macizo', 166, 87, { v: 0 }); A('macizo', 174, 86, { v: 1 }); A('macizo', 166, 78, { v: 2 }); for (const [x, y] of [[164, 85], [169, 86], [172, 82], [161, 78], [175, 79]]) A('seat', x, y);
  for (const [x, y, n] of [[163, 84, 0], [164, 84, 1], [171, 84, 2], [170, 79, 0], [174, 83, 1], [159, 87, 2], [168, 88, 0], [186, 82, 1], [204, 77, 0], [148, 81, 2]]) A('paloma', x, y, { n });
  // mercado
  [[162, 91, 0], [166, 90, 1], [172, 90, 2], [176, 91, 3], [167, 94, 4], [173, 95, 5], [177, 95, 6], [151, 95, 7]].forEach(([x, y, v]) => A('mstall', x, y, { v })); for (const [x, y, w] of [[162, 88, 8], [171, 88, 8]]) A('guirn', x, y, { w, over: 1 });
  for (const [t, x, y, o] of [['cajas', 165, 92, { v: 0 }], ['barrel', 170, 92, { v: 2 }], ['cajas', 174, 92, { v: 2 }], ['sack', 180, 94], ['basket', 171, 94], ['barrel', 161, 91, { v: 3 }], ['cart', 162, 95], ['crate', 180, 95], ['bucket', 176, 94], ['cat', 175, 96]]) A(t, x, y, o);
  // rincones, terrazas y jardines
  for (const [x, y, c] of [[151, 83, '#e8604a'], [155, 82, '#4a90c0'], [156, 85, '#e0a02e'], [184, 83, '#8a5ad0'], [207, 86, '#d8485a'], [211, 87, '#e0a02e']]) A('parasol', x, y, { c });
  tree(143, 67, 'oak'); tree(144, 71, 'sakura'); tree(159, 69, 'oak'); tree(175, 70, 'teal'); tree(213, 76, 'sakura'); tree(143, 89, 'sakura'); tree(191, 73, 'sakura'); tree(197, 82, 'oak'); tree(212, 93, 'oak'); tree(197, 94, 'teal'); tree(204, 67, 'oak'); tree(213, 70, 'oak');
  for (const [x, y, v] of [[149, 71, 0], [157, 71, 1], [184, 75, 2], [178, 75, 3], [196, 72, 0], [208, 74, 1], [205, 74, 2], [148, 79, 3], [188, 80, 1], [194, 81, 0], [186, 90, 2], [210, 96, 3], [147, 88, 1], [207, 79, 0], [153, 86, 2], [178, 78, 1]]) A('jard', x, y, { v });
  for (const [x, y] of [[149, 74], [158, 75], [177, 77], [160, 88], [180, 83], [188, 75], [197, 73], [204, 73], [212, 80], [188, 84], [197, 88], [204, 90], [148, 86], [156, 91], [179, 88], [164, 96], [175, 73], [145, 65], [148, 65], [205, 86]]) A('clamp', x, y);
  for (const [x, y] of [[159, 73], [187, 77], [204, 80], [150, 81]]) A('hidra', x, y); A('buzonc', 176, 74); A('buzonc', 183, 89); A('board', 151, 74, { mail: 1 }); for (const [x, y, c] of [[161, 73, 1], [173, 73, 2], [194, 82, 1], [210, 79, 2]]) A('seat', x, y);
  A('colada', 149, 92, { w: 7, over: 1, v: 0 }); A('colada', 187, 83, { w: 5, over: 1, v: 2 }); A('colada', 145, 79, { w: 5, over: 1, v: 4 }); A('well', 197, 80); A('sack', 155, 95); A('barrel', 190, 89, { v: 1 }); A('barrel', 197, 91, { v: 0 }); A('crate', 191, 89);
  for (const q of CITS) { const k = CASAS.find(z => 'vc_' + z.id === q[3]); if (!k) continue; const [x, y] = doorOf(q); if (m.free(x + 1, y + 1, 1, 1)) A('vende', x + 1, y + 1, { cid: k.id }); else A('vende', x - 1, y + 1, { cid: k.id }); }
  // lo que habías puesto tú vuelve al mismo sitio o al hueco más cercano
  for (const o of pl) { const [w, h] = footOf(o); let s = null; for (let r = 0; r < 20 && !s; r++) for (let j = -r; j <= r && !s; j++) for (let i = -r; i <= r; i++) if (Math.max(Math.abs(i), Math.abs(j)) === r && !no.has((o.x + i) + ',' + (o.y + j)) && (o.over || m.free(o.x + i, o.y + j, w, h))) { s = [o.x + i, o.y + j]; break; } m.add(s ? { ...o, x: s[0], y: s[1] } : o); }
  m.ch = {};
}
function tenderos(m) { if (!m || m.ents.some(e => e.k === 'vend')) return; for (const o of m.objs) if (o.t === 'mstall') m.ents.push({ k: 'vend', n: o.v, x: o.x * 16 + 24, y: o.y * 16 - 13, look: MK[o.v].l, say: MK[o.v].q }); }
NPCS.bruno.h[1] = [15, 'valle', 153, 84]; NPCS.zoe.h[1] = [18, 'valle', 179, 91];

/* ---- interiores ---- */
Object.assign(ROOMS, {
  cinmo: { f: '#3f7a64', k: 'stripe', w: ['#f0f4e0', '#d4e8d0'], z: '#8a5a3a', tile: ['#d8c8b4', '#e8dcc8', '#b8a48c'], fl: 'diamond' },
  vc_atico: { f: '#8a5236', k: 'timber', w: ['#f8e4c4', '#ecd0a8'], z: '#8a5a3a' }, vc_hiedra: { f: '#4a7a5a', k: 'lattice', w: ['#e8f4dc', '#c4e0b8'], z: '#7a5a3c' }, vc_canal: { f: '#3f7f94', k: 'board', w: ['#e4f2f6', '#c0dce6'], z: '#5a8ca4' },
  vc_torre: { f: '#4a4478', k: 'stripe', w: ['#c8c0e8', '#b0a4d8'], z: '#5a4a7a', tile: ['#8a80b0', '#9c92c0', '#6a6090'], fl: 'octo' }, vc_mirador: { f: '#a8405a', k: 'column', w: ['#fbe4d8', '#f0ccc0'], z: '#b87a50', tile: ['#f8ece4', '#e8d0c8', '#c8a8a0'], fl: 'diamond' },
});
const chs = (c, f) => ({ c, ...(f ? { f: 1 } : {}) });
Object.assign(LAY, {
  cinmo: [['iwin', 2, 1, W1], ['wshelf', 4, 1, W1], ['starmap', 8, 1, W1], ['iwin', 11, 1, W1], ['books', 1, 2], ['mostr', 2, 5, { w: 5, sh: 'casas' }], ['rug', 5, 7, { w: 3, h: 4, c: '#3f8a6a' }], ['armch', 9, 5, chs('#5aa08a')], ['rtable', 10, 5, { k: 'te' }], ['itable', 9, 8], ['stool', 9, 9], ['globe', 8, 3], ['ptree', 12, 3], ['ptree', 1, 10], ['pstand', 12, 10], ['gclock', 7, 3], ['cat', 11, 10, { c: '#4a4456' }]],
  vc_atico: [['iwin', 4, 1, W1], ['wreath', 6.5, 1, W1], ['bed', 1, 3], ['nightstand', 2, 3], ['books', 3, 2], ['stove', 8, 2], ['rrug', 4, 5, wall({ w: 4, h: 3, c: '#f6e2c0', q: '#8a5ab0' })], ['chairs', 4, 6], ['dtable', 5, 6], ['chairs', 7, 6, { f: 1 }], ['ptree', 10, 5], ['candles', 1, 6], ['logs', 9, 9], ['basket', 1, 9]],
  vc_hiedra: [['hplant', 2, 1, W1], ['iwin', 4, 1, W1], ['iwin', 8, 1, W1], ['hplant', 12, 1, W1], ['bed', 1, 3], ['nightstand', 2, 3], ['books', 4, 2], ['kitchen', 7, 2], ['stove', 10, 2], ['rrug', 7, 5, wall({ w: 5, h: 3, c: '#e8f4dc', q: '#5a9a6a' })], ['chairs', 8, 6], ['dtable', 9, 6], ['chairs', 11, 6, { f: 1 }], ['sofa', 2, 7, chs('#5aa07a')], ['rtable', 2, 8, { k: 'te' }], ['armch', 4, 8, chs('#5aa07a', 1)], ['ptree', 1, 10], ['pstand', 13, 5], ['pstand', 13, 10], ['pshelf', 10, 10], ['flamp', 5, 6]],
  vc_canal: [['buoy', 2, 1, W1], ['iwin', 4, 1, W1], ['iwin', 7, 1, W1], ['painting', 10, 1, W1], ['iwin', 12, 1, W1], ['bed', 1, 3], ['nightstand', 2, 3], ['shipb', 3, 3], ['books', 5, 2], ['kitchen', 8, 2], ['stove', 11, 2], ['acuario', 1, 7], ['rug', 4, 6, { w: 5, h: 3, c: '#3f7fa8' }], ['sofa', 5, 6, chs('#4a86b8')], ['rtable', 5, 8, { k: 'te' }], ['armch', 8, 7, chs('#4a86b8', 1)], ['chairs', 10, 6], ['dtable', 11, 6], ['chairs', 13, 6, { f: 1 }], ['telescope', 14, 4], ['ptree', 1, 10], ['ptree', 14, 10], ['flamp', 10, 9], ['cat', 3, 9, { c: '#fbf0e0' }]],
  vc_torre: [['starmap', 2, 1, W1], ['iwin', 5, 1, W1], ['starmap', 8, 1, W1], ['iwin', 11, 1, W1], ['gclock', 1, 3], ['gclock', 4, 3], ['gclock', 7, 3], ['books', 2, 2], ['books', 5, 2], ['stove', 11, 2], ['telescope', 8, 3], ['kitchen', 8, 5], ['bed', 1, 5], ['nightstand', 2, 5], ['rrug', 4, 6, wall({ w: 5, h: 3, c: '#e0d8f4', q: '#6a5aa8' })], ['rtable', 5, 7, { k: 'te' }], ['armch', 4, 7, chs('#6a5aa8')], ['armch', 7, 7, chs('#6a5aa8', 1)], ['globe', 13, 5], ['wbench', 11, 7], ['lectern', 13, 8], ['crystals', 1, 8, { c: '#8a9aff' }], ['chairs', 9, 10], ['dtable', 10, 10], ['chairs', 12, 10, { f: 1 }], ['gclock', 1, 11], ['pstand', 3, 11], ['ptree', 13, 11]],
  vc_mirador: [['banner', 2, 1, wall({ c: '#a8405a' })], ['iwin', 4, 1, W1], ['painting', 7, 1, W1], ['iwin', 10, 1, W1], ['painting', 13, 1, W1], ['iwin', 16, 1, W1], ['banner', 18, 1, wall({ c: '#a8405a' })], ['bed', 1, 3], ['bed', 2, 3], ['nightstand', 3, 3], ['books', 5, 2], ['books', 7, 2], ['gclock', 9, 3], ['espejo', 4, 3], ['kitchen', 12, 2], ['stove', 16, 2], ['piano', 15, 9], ['alf_a', 8, 7, { over: 1 }], ['sofa', 9, 6, chs('#c8505a')], ['rtable', 9, 8, { k: 'te' }], ['armch', 7, 8, chs('#c8505a')], ['armch', 13, 8, chs('#c8505a', 1)], ['alf_r', 14, 5, { over: 1 }], ['chairs', 14, 6], ['dtable', 15, 6], ['chairs', 17, 6, { f: 1 }], ['acuario', 1, 7], ['busto', 6, 5], ['busto', 13, 5], ['armor', 19, 5], ['globe', 4, 7], ['telescope', 1, 9], ['pshelf', 2, 12], ['ptree', 1, 13], ['ptree', 19, 13], ['pstand', 19, 9], ['vase', 7, 12], ['vase', 13, 12], ['flamp', 12, 10], ['gramola', 18, 12], ['cakes', 15, 12], ['cat', 5, 10, { c: '#e89a4c' }]],
});
ROOMN.cinmo = 'Inmobiliaria Tres Llaves'; for (const q of CASAS) ROOMN['vc_' + q.id] = q.n;
const citZ = cityRooms; cityRooms = function () {
  const Q = citZ(), R0 = (id, w, h, fl, ex) => { const m = Q[id] = room(id, w, h, fl); m.g[m.i(ex, h + 3)] = GR.SLAB; m.warps.push({ x: ex, y: h + 3, to: 'valle', tx: 0, ty: 0 }); return m; }; R0('cinmo', 12, 8, GR.TILE, 6); for (const q of CASAS) R0('vc_' + q.id, q.w, q.h, ['torre', 'mirador'].includes(q.id) ? GR.TILE : GR.WOOD, q.ex);
  for (const q of CITS) if (q[3] && Q[q[3]]) { const [x, y] = doorOf(q), w = Q[q[3]].warps.find(z => z.to === 'valle'); if (w) { w.tx = x; w.ty = y + 1; } } return Q;
};
const cofre = m => { const q = casaDe(m.id); for (let y = q.h + 2; y > 3; y--) for (let x = q.w; x > 0; x--) if (Math.abs(x - q.ex) > 1 && m.free(x, y, 1, 1)) return m.add({ t: 'chest', x, y, fix: 1, col: 1, inv: Array(30).fill(null) }); };
const interZ = interiors; interiors = function () { const Q = interZ(); for (const q of CASAS) cofre(Q['vc_' + q.id]); return Q; };

/* ---- comprar, visitar y vivir ---- */
const TASA = 'Inmobiliaria Tres Llaves';
function comprar(q) { const p = P(); payTo(q.p, `${q.n} · ${TASA}`, () => { (p.casas = p.casas || {})[q.id] = {}; suya(G.maps['vc_' + q.id]); G.banner = { s: q.n, u: '¡Es tuya! Las llaves están en tu bolsillo', t: 5 }; G.ui = null; sfx('level'); stat('casa'); }); if (miCasa(q)) save(); }
function suya(m) { for (const o of m.objs) if (o.fix && (ITEMS[o.t] && ITEMS[o.t].place || o.t === 'chest')) { delete o.fix; o.pl = 1; } }
function visitar(q) { G.ui = null; G.tour = 1; goMap('vc_' + q.id, q.ex, q.h + 2); G.tour = 0; sfx('door'); msg('Estás de visita. Mirar es gratis.'); }
const goMapZ = goMap; goMap = function (id, x, y) {
  const q = casaDe(id); if (q && !miCasa(q) && !G.tour) { P().y += 9; G.ui = { k: 'casas', i: CASAS.indexOf(q) }; return sfx('no'); }
  if (id === 'house' && G.sleep && enMiCasa()) return; goMapZ(id, x, y); if (G.map.id === 'valle') tenderos(G.map);
};
const canPZ = canPlace; canPlace = function (id, x, y) {
  const m = G.map; if (!casaDe(m.id)) return canPZ(id, x, y); if (!enMiCasa() || HOMEO(id) || id.startsWith('p_') || y < 3) return false; const [w, h] = footOf({ t: id }), q = casaDe(m.id);
  if (id.startsWith('alf_')) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (!m.in(x + i, y + j) || SOLIDG.has(m.gt(x + i, y + j)) || overP(x + i, y + j)) return false; return true; }
  if (!m.free(x, y, w, h)) return false; const a = P().x >> 4, b = P().y - 3 >> 4; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (!WALKO.has(id) && (x + i === a && y + j === b || x + i === q.ex && y + j >= q.h + 2)) return false; return true;
};
const toolZ = toolHit; toolHit = function (id, tx, ty) { if (deVisita()) return msg('Todavía no es tu casa'); return toolZ(id, tx, ty); };
const interaZ = interact; interact = function (...a) { if (deVisita()) return msg('Todavía no es tu casa: se compra en el cartel de la entrada'); return interaZ(...a); };
const nextZ = nextDay; nextDay = function (f) { const p = P(); if (enMiCasa() && !f) p.duerme = G.map.id; else delete p.duerme; nextZ(f); };
const saveZ = save; save = function () { const p = P(); for (const q of CASAS) if (miCasa(q) && G.maps['vc_' + q.id]) p.casas[q.id].o = G.maps['vc_' + q.id].objs.map(({ sk, tr, ...o }) => o); return saveZ(); };
const newZ = newGame; newGame = function (a, b) { newZ(a, b); tenderos(G.maps.valle); };
const genZ = genValle; genValle = function (s) { const m = genZ(s); dressCity(m); return m; };
const loadZ = load; load = function () {
  const r = loadZ(); if (!r) return r; dressCity(G.maps.valle); tenderos(G.maps.valle); const p = P(); for (const q of CASAS) { const c = p.casas && p.casas[q.id], m = G.maps['vc_' + q.id]; if (!c) continue; if (c.o) { m.objs = []; m.occ.clear(); c.o.forEach(o => m.add({ ...o })); } else suya(m); }
  if (p.duerme && miCasa(casaDe(p.duerme))) { const q = casaDe(p.duerme); goMap(p.duerme, q.ex, q.h + 1); } return r;
};
/* las malas hierbas no brotan en la ciudad */
const dailyZ = dailySpawn; dailySpawn = function (b) { const v = G.maps.valle, S = new Set(v.objs); dailyZ(b); for (const o of v.objs.slice()) if (!S.has(o) && !o.pl && !o.fix && o.x > 142 && o.x < 215 && o.y > 64 && o.y < 97) v.del(o); };

W.casas = function (u) {
  const w = 320, h = 206, x = VW - w >> 1, y = (VH - h >> 1) - 6, p = P(), i = u.i = clamp(u.i || 0, 0, CASAS.length - 1), q = CASAS[i], own = miCasa(q), s = bldSprite(q.b, G.sea, 0); panel(x, y, w, h, TASA, 'coin2');
  rr(x + 7, y + 22, 164, 176, '#bfe6ee', '#8a6a7a'); F(x + 8, y + 172, 162, 25, '#a8d890'); F(x + 8, y + 172, 162, 1, '#7ab070'); F(x + 8, y + 184, 162, 6, '#d8ccd4'); X.drawImage(s, x + 89 - (s.width >> 1), y + 186 - s.height);
  const a = x + 180; T(q.n, a, y + 26, UI.ink); F(a, y + 37, w - 188, 1, '#d8b0c0'); q.d.join(' ').split(' ').reduce((L, t) => { const k = L[L.length - 1]; if (textW(k + ' ' + t) > w - 192) L.push(t); else L[L.length - 1] = k ? k + ' ' + t : t; return L; }, ['']).forEach((t, j) => T(t, a, y + 42 + j * 10, UI.soft)); T(`Interior de ${q.w}×${q.h}`, a, y + 90, '#8a6a4a'); T('Amueblada, con cama,', a, y + 101, UI.soft); T('cocina y cofre', a, y + 111, UI.soft);
  if (own) { T('Es tuya', a, y + 128, '#2f8a4a'); T('Entra cuando quieras', a, y + 139, UI.soft); } else { T(`${q.p} de oro`, a, y + 125, '#a8701a'); if (btn(a, y + 136, w - 188, 17, 'Comprar', { off: p.gold < q.p, c: '#ffe08a' })) comprar(q); if (btn(a, y + 156, w - 188, 15, 'Ver por dentro')) visitar(q); }
  if (btn(a, y + 178, 20, 17, '<')) { u.i = (i + CASAS.length - 1) % CASAS.length; sfx('click'); } T(`${i + 1}/${CASAS.length}`, a + (w - 188 >> 1), y + 183, UI.soft, { al: 'c' }); if (btn(x + w - 28, y + 178, 20, 17, '>')) { u.i = (i + 1) % CASAS.length; sfx('click'); }
};
const mostrZ = XACT.mostr; Object.assign(XACT, {
  mostr(o) { if (o.sh === 'casas') { sfx('open'); G.ui = { k: 'casas', i: 0 }; } else mostrZ(o); },
  mstall(o) { sfx('open'); G.ui = { k: 'shop', shop: MK[o.v || 0].id, o }; }, vende(o) { sfx('open'); G.ui = { k: 'casas', i: CASAS.findIndex(q => q.id === o.cid) }; },
  kiosco() { [1, 1.25, 1.5, 1.25, 2].forEach((f, i) => setTimeout(() => sfx('magic', f), i * 150)); msg('La partitura dice: «Vals para una niebla». Falta la última página.'); },
  estatua() { say('Placa', ['«A Áurea Lucerna, que encendió el primer farol del puerto y nunca explicó con qué».']); },
  relojc() { msg(`Marca las ${Math.floor(G.min / 60) % 24}. Más o menos.`); }, globero() { msg('Un cartel: «Vuelvo enseguida». El globo blanco tira hacia la sierra.'); },
  macizo() { msg('No pisar. Las flores toman nota.'); }, paloma() { msg('Te mira como si le debieras pan.'); },
});
Object.assign(NPCS, { amadeo: { name: 'Amadeo', job: 'Inmobiliaria', look: { hair: '#c8903a', hs: 'short', shirt: '#3f8a6a', pants: '#4a3a34', skin: 1, hat: 'cap' }, love: ['d_key', 'coffee', 'a_cup'], like: ['croiss', 'tea', 'gold'], h: [[0, 'cinmo', 4, 4]], say: ['Cinco casas, cinco joyas. Una está torcida. Lo llamamos carácter.', 'Todas vienen amuebladas. Si cambias algo de sitio, no pienso enterarme.', 'Si duermes en tu casa de la ciudad, despiertas en la ciudad. Revolucionario.', 'Tres llaves: una abre, otra cierra y la tercera no sabemos.'] } });
for (const f of ['love', 'like']) NPCS.amadeo[f] = NPCS.amadeo[f].filter(i => ITEMS[i]); TALKX.amadeo = ['Ver casas en venta', () => G.ui = { k: 'casas', i: 0 }];
