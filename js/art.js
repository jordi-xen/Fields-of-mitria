'use strict';
/* ===== Arte principal: árboles, plantas, edificios, personajes y mobiliario ===== */

/* ---- copas: filas curvas de hojas, cada una con su sombra ---- */
// rampas [línea, sombra, medio, luz] por estación: primavera, verano, otoño, invierno
const SNOWR = ['#6f8fb8', '#9dbbd8', '#cfe0f0', '#f8fcff'];
const RAMPS = {
  oak: [['#1f5648', '#2b7450', '#3f9c5a', '#54bf6a'], ['#1c4f38', '#2a6c40', '#3d9048', '#58b050'], ['#7a2430', '#a83c34', '#d05c3c', '#ee8048'], SNOWR],
  teal: [['#28646a', '#35817a', '#47a888', '#5dd096'], ['#22585c', '#2e7468', '#3f9674', '#56b87c'], ['#7a4420', '#a8682a', '#d09034', '#f0b848'], SNOWR],
  pine: [['#1d4c40', '#2a6648', '#3c9258', '#52b863'], ['#1a4438', '#265c3c', '#36834a', '#4ca554'], ['#1f4a40', '#2c6248', '#448452', '#64a45c'], SNOWR],
  sakura: [['#b34e74', '#e07c9a', '#f8b2c6', '#ffe0e4'], ['#2c6a3c', '#3f8a44', '#62ac4e', '#8ccc60'], ['#7a1c34', '#a82a3e', '#d0424a', '#ee6a58'], ['#8a86b8', '#b4b4d8', '#dcdcf0', '#fff8ff']],
  cherrytree: [['#94366a', '#c45288', '#ea7aac', '#ffa4c8'], ['#28643c', '#3a8444', '#54a64c', '#76c65c'], ['#7a1c34', '#a83040', '#d44c4c', '#f0745c'], SNOWR],
  appletree: [['#3c7a30', '#58983a', '#84bc48', '#b4dc62'], ['#2c6a34', '#408a3c', '#60ac46', '#88cc56'], ['#8a4a1c', '#b87028', '#dc9a38', '#f6c254'], SNOWR],
  orangetree: [['#4c7a2c', '#6c9a34', '#98be44', '#c8e064'], ['#3a6c30', '#528c38', '#78ae44', '#a4d058'], ['#8a5a1c', '#b88428', '#dcac3c', '#f6d260'], SNOWR],
};
// rows: [y inferior en el centro, media anchura]; o: caída, ancho y alto de hoja, grosor de sombra
function crown(p, cx, top, rows, rp, o = {}) {
  const lw = o.lw || 7, amp = o.amp || 2.8, sd = o.sd || 2, n = rows.length, sharp = o.sharp;
  const edge = (k, x) => { const [yb, w] = rows[k], u = Math.min(1, Math.abs(x) / w), dr = (o.droop || 8) * Math.min(1, w / 22), q = (k & 1 ? lw / 2 : 0), v = ((x + q + lw * 50 + lw / 2) % lw) / lw * 2 - 1; return top + yb - dr * u * u - amp + amp * (sharp ? 1 - Math.abs(v) : Math.sqrt(1 - v * v)); };
  for (let k = n - 1; k >= 0; k--) {
    const w = rows[k][1], rh = k ? rows[k][0] - rows[k - 1][0] : rows[0][0], cr = Math.min(6, w - 1);
    for (let x = -w; x <= w; x++) {
      const e = edge(k, x), ax = Math.abs(x), cap = k === 0 ? top + rows[0][0] * .92 * (1 - Math.sqrt(1 - Math.pow(x / (w + .5), 2))) : 0;
      let y0 = k ? edge(k - 1, clamp(x, -rows[k - 1][1], rows[k - 1][1])) - 3 : cap, y1 = e; const pw = k ? rows[k - 1][1] : 0; if (k && ax > pw - 1) { const s = edge(k - 1, pw) - 3; y0 = s + Math.pow((ax - pw + 1) / Math.max(1, w - pw + 1), 1.5) * Math.max(2, e - s - 4); }
      if (k && ax > w - cr) { const t = (ax - (w - cr)) / (cr + .4), r = (rh * .5 + 3) * Math.sqrt(Math.max(0, 1 - t * t)), m = e - rh * .5 - 1; y0 = Math.max(y0, m - r); y1 = Math.min(e, m + r); }
      const q = (k & 1 ? lw / 2 : 0), v = ((x + q + lw * 50 + lw / 2) % lw) / lw * 2 - 1, uc = (x - v * lw / 2) / w;
      for (let y = Math.ceil(y0); y <= y1; y++) {
        const b = y1 - y; let i = Math.abs(uc + .06) < .58 ? 3 : 2;
        if (i === 3) { if (v > .5 && b < 2.4) i = 2; if (b < 1 && Math.abs(v) > .55) i = 2; } else { if (v > -.6 && v < .3 && b > .8 && b < rh * .62) i = uc > .86 ? 2 : 3; if (v > .5 && b < 3) i = 1; if (uc > .9) i--; }
        if (k === 0 && y - y0 < 1.2 && Math.abs(x) > w * .55) i = 2;
        p.set(cx + x, y, rp[Math.max(1, i)]);
      }
    }
    // sombra que esta fila proyecta sobre la de abajo
    if (k < n - 1) for (let x = -w; x <= w; x++) { const e = Math.floor(edge(k, x)), nw = rows[k + 1][1]; if (Math.abs(x) > nw - 1) continue; const m = sd * (1 - Math.pow(x / w, 2) * .5); for (let d = 1; d <= m + 1; d++) if (p.get(cx + x, e + d)) p.set(cx + x, e + d, d === 1 ? rp[0] : rp[1]); }
  }
}
const ROWS = {
  round: [[12, 16], [21, 23], [30, 27], [39, 29], [47, 29], [55, 27], [62, 21]],
  pine: [[11, 11], [22, 17], [33, 22], [43, 26], [53, 28], [62, 27]],
};
function treeSprite(kind, sea, stage, fruit) {
  return memo(['tree', kind, sea, stage, fruit].join(), () => {
    const rp = (RAMPS[kind] || RAMPS.oak)[sea].map(C);
    if (stage < 2) { const p = new Pix(18, 22), h = stage ? 14 : 8; p.rect(8, 20 - h * .5, 2, h * .5, '#8a5236'); if (stage) crown(p, 9, 3, [[6, 4], [12, 6]], rp, { lw: 4, amp: 1.5, droop: 2, sd: 1 }); else { p.ell(6, 13, 2, 2, rp[3]); p.ell(12, 12, 2, 2, rp[2]); } return p.outline().cv(); }
    const pine = kind === 'pine', W = 64, H = 78, p = new Pix(W, H), cx = 32, by = H - 2, b0 = '#5c3424', b1 = '#7c482c', b2 = '#a0643c';
    // tronco: tocón central con tres raíces y dos nudos
    p.rect(cx - 6, by - 15, 12, 10, b0); for (const s of [-1, 1]) { p.ell(cx + s * 7 - (s < 0 ? 1 : 0), by - 9, 2, 2, b0, 1); p.line(cx + s * 3, by - 7, cx + s * 7, by - 4, b1, 3); p.line(cx + s * 4, by - 7, cx + s * 7, by - 5, b2); }
    p.rect(cx - 2, by - 8, 4, 8, b1); p.rect(cx - 2, by - 7, 2, 6, b2); p.rect(cx - 4, by - 9, 8, 1, b0);
    crown(p, cx, 2, ROWS[pine ? 'pine' : 'round'], rp, pine ? { sharp: 1, amp: 3.2, sd: 4, lw: 5 } : {});
    if (fruit) { const c = { appletree: '#e8344a', cherrytree: '#dc2844', orangetree: '#ff9a2e' }[kind] || '#e33'; for (const [x, y] of [[18, 24], [35, 17], [47, 30], [20, 44], [36, 40], [46, 50]]) { if (kind === 'cherrytree') { p.ell(x - 3, y + 2, 3, 3, OUT, 1); p.ell(x + 3, y + 3, 3, 3, OUT, 1); p.ell(x - 3, y + 2, 2, 2, c); p.ell(x + 3, y + 3, 2, 2, c); p.line(x - 2, y - 1, x + 1, y - 4, '#2c7a3c'); p.line(x + 2, y, x + 1, y - 4, '#2c7a3c'); p.rect(x + 1, y - 5, 3, 2, '#4cb050'); } else { p.ell(x, y, 4, 4, OUT, 1); p.ell(x, y, 3, 3, c); p.set(x - 1, y - 2, '#fff0d0'); p.rect(x, y - 4, 2, 1, '#3c8a3c'); } } }
    return p.outline().cv();
  });
}

/* ---- matas y flores ---- */
const GREENS = [[['#184e3c', '#237048', '#2f9450', '#4cb860'], ['#1c4c5c', '#2a6e74', '#3a948c', '#54baa0']], [['#1c4c30', '#2c6c3a', '#40903e', '#62b24c'], ['#1c5048', '#2c7058', '#409464', '#5cb676']], [['#6a2430', '#963c34', '#c0583a', '#e07e48'], ['#6a3420', '#965426', '#c07c30', '#e0a444']], [['#5a7ca4', '#84a6c6', '#b2cce0', '#e4f0fa'], ['#5a7ca4', '#84a6c6', '#b2cce0', '#e4f0fa']]];
// manojo en forma de cesto: hojas verticales, base redondeada
function bunch(p, cx, by, w, h, rp, tip = 1) {
  const hw = w / 2; for (let x = 0; x < w; x++) {
    const u = (x + .5 - hw) / hw, bl = Math.floor(x / 3), v = x % 3, y1 = by - Math.round(Math.pow(Math.abs(u), 3) * 3), y0 = by - h + Math.round(Math.pow(Math.abs(u), 2) * h * .32 + hash(bl, w, 3) * 2 + (tip ? Math.abs(v - 1) * 1.6 : 0));
    for (let y = y0; y <= y1; y++) { const t = (y - y0) / (y1 - y0 + 1); let i = v === 0 ? 1 : v === 1 ? 3 : 2; if (t > .55) i--; if (t > .82) i--; if (t < .2 && i < 3) i++; const q = Math.round(cx - hw + x + (t < .3 ? u * 1.2 : 0)); p.set(q, y, rp[clamp(i, 0, 3)]); }
  }
}
function daisy(p, x, y, c = '#ffffff', k = '#f09838', big) { if (big) { p.rect(x - 3, y - 1, 7, 3, c); p.rect(x - 1, y - 3, 3, 7, c); p.rect(x - 2, y - 2, 5, 5, c); p.rect(x - 1, y - 1, 3, 3, k); p.set(x, y, sh(k, .4)); } else { p.rect(x - 1, y - 2, 3, 5, c); p.rect(x - 2, y - 1, 5, 3, c); p.rect(x - 1, y - 1, 2, 2, k); } }
function sunny(p, x, y, c = '#f0a83c', k = '#6a3a28') { p.rect(x - 2, y - 3, 5, 7, c); p.rect(x - 3, y - 2, 7, 5, c); for (const [a, b] of [[-3, 0], [3, 0], [0, -3], [0, 3]]) p.set(x + a, y + b, sh(c, -.45)); p.rect(x - 1, y - 1, 3, 3, k); p.set(x - 1, y - 1, sh(k, .3)); p.set(x - 2, y - 2, sh(c, .3)); p.set(x + 2, y - 2, sh(c, .3)); }
function spike(p, x, y, c = '#c45cd8') { p.rect(x, y - 5, 1, 2, c); p.rect(x - 1, y - 3, 2, 3, c); p.rect(x, y, 2, 2, sh(c, -.2)); p.set(x - 1, y - 3, sh(c, .35)); p.rect(x - 1, y + 2, 2, 1, sh(c, .1)); }
function leafBall(p, cx, cy, rx, ry, rp, seed = 1) { p.ell(cx, cy, rx, ry, rp[1], 1); const L = []; for (let j = -ry; j <= ry; j += 3) for (let i = -rx; i <= rx; i += 4) { const x = i + ((j / 3) & 1) * 2 + (hash(i, j, seed) * 2 - 1), y = j + hash(i, j, seed + 1) * 1.5; if (Math.pow(x / rx, 2) + Math.pow(y / ry, 2) < 1) L.push([x, y]); } for (const [x, y] of L) { const t = -y / ry * .8 - Math.abs(x / rx) * .35 + .25, i = t > .35 ? 3 : t > -.25 ? 2 : 1; p.rect(cx + x - 1, cy + y - 1, 3, 2, rp[i]); p.rect(cx + x - 1, cy + y + 1, 3, 1, rp[Math.max(0, i - 1)]); p.set(cx + x, cy + y - 1, rp[Math.min(3, i + 1)]); } }

/* ---- madera ---- */
const WD = { l: '#e2ac6c', a: '#c98c54', b: '#a86c42', c: '#80503a', d: '#5c382c' };
function planks(p, x, y, w, h, s = 6, v) { p.rect(x, y, w, h, WD.a); if (v) for (let i = 0; i < w; i += s) { p.rect(x + i, y, 1, h, WD.b); p.rect(x + i + 1, y, 1, h, WD.l); } else for (let j = 0; j < h; j += s) { p.rect(x, y + j, w, 1, WD.l); p.rect(x, y + j + s - 1, w, 1, WD.b); } p.rect(x + w - 1, y, 1, h, WD.b); }

/* ---- paredes y tejados ---- */
function ashlar(p, x, y, w, h, c, seed = 1) {
  const pal = [sh(c, .22), C(c), sh(c, -.16), sh(c, .08)], occ = new Uint8Array(w * h), mort = sh(c, -.58); p.rect(x, y, w, h, mort);
  const put = (i, j, bw, bh, k) => { for (let b = 0; b < bh - 1; b++) for (let a = 0; a < bw - 1; a++) { if (i + a >= w || j + b >= h) continue; let v = pal[k]; if (b === 0 || a === 0) v = sh(v, .22); if (b === bh - 2 || a === bw - 2) v = sh(v, -.2); if ((a === 0 || a === bw - 2) && (b === 0 || b === bh - 2)) v = sh(v, -.3); p.set(x + i + a, y + j + b, v); } for (let b = 0; b < bh; b++) for (let a = 0; a < bw; a++) if (i + a < w && j + b < h) occ[(j + b) * w + i + a] = 1; };
  for (let j = 0, r = 0; j < h; j += 5, r++) for (let i = 0; i < w;) { if (occ[j * w + i]) { i++; continue; } const q = hash(i + seed * 7, r, 41); let bw = 7 + Math.floor(q * 6), bh = 5; if (q > .78 && j + 10 <= h) { bw = 11; bh = 10; } let m = 0; while (m < bw && i + m < w && !occ[j * w + i + m]) m++; if (w - i - m < 4) m = w - i; put(i, j, m, bh, Math.floor(hash(i, r, seed + 5) * 4)); i += m; }
}
// tejado de paja: faldón delantero, laterales en sombra y panel central festoneado
function thatchRoof(p, x, y, w, h, c) {
  const F0 = C(c), hi = sh(c, .26), L = sh(c, -.32), Rr = sh(c, -.5), ln = sh(c, -.72), cx = x + w / 2, ins = Math.round(w * .2);
  for (let j = 0; j < h; j++) { const t = j / h, a = t < .42 ? Math.round(ins * Math.pow(1 - t / .42, 1.15)) : j > h - 4 ? j - h + 4 : 0; for (let i = a; i < w - a; i++) { const u = (i + .5 - w / 2) / (w / 2), sk = h * (.62 + .36 * Math.pow(Math.abs(u), 2.6)); let v = u < 0 ? L : Rr; if (j > sk) v = F0; if (j < 2) v = hi; p.set(x + i, y + j, v); } }
  const pw = Math.round(w * .3), p1 = Math.round(h * .62), top = 2;
  for (let j = top; j <= p1 + 2; j++) for (let i = -pw - 3; i <= pw + 3; i++) { const zz = [0, 1, 2, 2, 2, 2, 1, 0][(j + 100) % 8], zb = [0, 1, 2, 2, 2, 2, 1, 0][(i + 204) % 8], ex = pw + zz, ey = p1 + zb; if (Math.abs(i) > ex || j > ey) continue; const e = Math.abs(i) === ex || j === ey, inn = Math.abs(i) < pw - 5 && j < p1 - 8 && !(Math.abs(i) > pw - 8 && j > p1 - 11); p.set(cx + i, y + j, e ? ln : inn ? hi : F0); }
  for (let i = 5; i < w - 5; i += 5 + (hash(i, 1, 2) * 3 | 0)) p.rect(x + i, y + h - 2, 1, 2, ln);
}
// tejado de planos con aristas iluminadas
function planeRoof(p, x, y, w, h, c, gab, wall, cone) {
  const hi = sh(c, .3), a = C(c), d = sh(c, -.22), e = sh(c, -.42), ins = cone ? w / 2 - 3 : 9;
  for (let j = 0; j < h; j++) { const q = Math.round(ins * (1 - j / h)); for (let i = q; i < w - q; i++) { const u = (i + .5 - w / 2) / (w / 2 - q); let v = u < -.86 ? hi : u > .8 ? d : a; if (cone) v = u < -.35 ? hi : u > .35 ? d : a; p.set(x + i, y + j, v); } }
  for (let k = 0; k < w * h / 190; k++) { const i = 12 + hash(k, w, 3) * (w - 28) | 0, j = 6 + hash(k, h, 4) * (h - 18) | 0; if (p.get(x + i - 2, y + j) && p.get(x + i + 5, y + j)) { p.rect(x + i, y + j + 1, 3, 1, d); p.set(x + i - 1, y + j, d); p.set(x + i + 3, y + j, d); } }
  if (!cone) p.rect(x + ins, y, w - ins * 2, 2, hi);
  p.rect(x, y + h - 5, w, 5, e); p.rect(x, y + h - 5, w, 1, d);
  for (const [gx, gw] of gab || []) {
    const g = new Pix(p.w, p.h), py = y + h - Math.round(gw * .8) - 3, ey = y + h, top = y + 3;
    g.poly([[gx, top], [gx - gw, ey], [gx, ey]], hi); g.poly([[gx, top], [gx + gw, ey], [gx, ey]], d); g.rect(gx, top, 1, h - 4, sh(c, .5));
    for (let j = py; j < ey + 1; j++) { const q = (j - py) / (ey - py) * gw; for (let i = Math.round(gx - q); i <= gx + q; i++) { const z = q - Math.abs(i - gx); g.set(i, j, z < 1.3 ? OUT : z < 5.5 ? (i < gx ? sh(e, .12) : e) : z < 6.8 ? OUT : wall); } }
    p.blit(g, 0, 0);
  }
}
function beam2(p, x, y, w, h) { p.rect(x, y, w, h, OUT); p.rect(x + 1, y, w - 2, h, '#80503c'); p.rect(x + 1, y, 1, h, '#a06a4c'); p.rect(x + w - 2, y, 1, h, '#5c382e'); }
function win2(p, x, y, lit, shut, box) { const g = lit ? '#ffe28a' : '#38343c', g2 = lit ? '#fff4c0' : '#54505c'; p.obox(x, y, 14, 14, '#80503c'); p.rect(x + 2, y + 2, 10, 10, OUT); for (const [a, b] of [[3, 3], [7, 3], [3, 7], [7, 7]]) { p.rect(x + a, y + b, 4, 4, g); p.rect(x + a, y + b, 2, 1, g2); } p.rect(x + 6, y + 3, 1, 8, '#a06a4c'); p.rect(x + 3, y + 6, 8, 1, '#a06a4c'); if (shut) for (const s of [-5, 13]) { p.obox(x + s, y, 6, 14, shut); p.rect(x + s + 1, y + 4, 4, 1, sh(shut, -.3)); p.rect(x + s + 1, y + 8, 4, 1, sh(shut, -.3)); } if (box) flowerBox(p, x - 4, y + 14, 22, '#ffffff'); }
function flowerBox(p, x, y, w, c = '#ffffff') { p.obox(x, y + 3, w, 9, WD.a); p.rect(x + 1, y + 8, w - 2, 1, WD.b); for (let i = 1; i < w - 3; i += 4) { p.obox(x + i - 1, y + (i >> 2 & 1), 5, 5, '#2f9c78'); p.set(x + i + 1, y + 2, '#7ae0b0'); } for (let i = 4, k = 0; i < w - 2; i += Math.max(6, (w - 8) / 2), k++) { p.rect(x + i - 3, y - 4 + (k & 1) * 2, 7, 7, OUT); daisy(p, x + i, y - 1 + (k & 1) * 2, c); } }
function bigWin(p, x, y, lit) { p.obox(x - 11, y, 22, 6, '#a06a4c'); p.rect(x - 9, y + 4, 18, 14, OUT); const g = lit ? '#ffe28a' : '#38343c'; for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { p.rect(x - 8 + i * 4, y + 5 + j * 4, 3, 3, g); p.set(x - 8 + i * 4, y + 5 + j * 4, lit ? '#fff6cc' : '#6a6470'); } p.obox(x - 13, y + 17, 26, 12, '#94604a'); p.rect(x - 11, y + 16, 22, 9, OUT); for (let i = 0; i < 20; i++) for (let j = 0; j < 7; j++) p.set(x - 10 + i, y + 17 + j, hash(i, j, 3) < .25 ? '#b83a3c' : '#e25a4c'); for (const [a, b] of [[-6, 19], [4, 19], [-1, 21], [7, 22], [-8, 22]]) p.rect(x + a, y + b, 2, 2, '#ffe2b0'); }
function door2(p, x, y, c, arch) { // x,y: hueco de 16×26
  if (arch) { p.ell(x + 7.5, y + 3, 13, 11, OUT, 1); p.ell(x + 7.5, y + 3, 12, 10, '#94604a'); p.rect(x - 5, y + 3, 26, 23, OUT); p.rect(x - 4, y + 3, 24, 23, '#80503c'); p.rect(x - 4, y + 3, 1, 23, '#a87454'); p.ell(x + 7.5, y + 4, 9, 8, OUT, 1); p.rect(x - 1, y + 4, 18, 22, OUT); p.ell(x + 7.5, y + 5, 8, 7, c, 1); p.rect(x, y + 5, 16, 21, c); }
  else { p.rect(x - 4, y - 3, 24, 29, OUT); p.rect(x - 3, y - 2, 22, 28, '#80503c'); p.rect(x - 3, y - 2, 1, 28, '#a87454'); p.obox(x - 5, y - 5, 26, 6, '#a06a4c'); p.rect(x - 1, y + 1, 18, 25, OUT); p.rect(x, y + 2, 16, 24, c); }
  const y0 = y + (arch ? 6 : 2), d = sh(c, -.28); for (const i of [4, 8, 12]) p.rect(x + i, y0 + 8, 1, y + 24 - y0 - 8, d); p.rect(x, y0, 16, 1, sh(c, .3)); p.rect(x, y + 25, 16, 1, d); p.obox(x + 3, y0 + 2, 10, 7, '#94604a'); p.rect(x + 5, y0 + 4, 6, 3, '#2a2028'); p.set(x + 6, y0 + 4, '#c8b0a0'); p.set(x + 9, y0 + 6, '#c8b0a0'); p.rect(x + 11, y + 14, 3, 3, OUT); p.set(x + 12, y + 15, '#ffe8a0'); p.set(x + 12, y + 14, '#e8b04a');
}
function steps2(p, x, y, w) { p.rect(x, y, w, 14, OUT); for (const j of [0, 5, 9]) { p.rect(x + 1, y + j, w - 2, 3, '#d8ccc0'); p.rect(x + 1, y + j, w - 2, 1, '#f0e6dc'); p.rect(x + 1, y + j + 3, w - 2, 1, '#94867c'); } }
Object.assign(BLD.house, { rh: 78, roof: '#83786a', wall: ['ash', '#c2b5a8'], win: [86], shed: 1 });
Object.assign(BLD.shop, { roof: '#963c50', gab: [[46, 33], [95, 19], [122, 15]], arch: 1, win: [13, 65], shut: '#7cc0a4', big: [95, 122], posts: [79, 108], wall: ['plaster', '#b6a4dc'] });
Object.assign(BLD.smith, { roof: '#565e80', gab: [[62, 26]], win: [18, 90], wall: ['ash', '#aca6b0'], chim: 92 });
Object.assign(BLD.museum, { roof: '#3f8690', gab: [[78, 38]], arch: 1, win: [14, 32, 110, 128], wall: ['ash', '#dcd2c4'], cols: 1 });
Object.assign(BLD.inn, { roof: '#c4603c', gab: [[62, 28], [112, 20]], arch: 1, win: [14, 88], shut: '#e8c46a', big: [113], posts: [100], wall: ['plaster', '#f6e0b4'], chim: 24 });
Object.assign(BLD.tower, { roof: '#6048a4', wall: ['ash', '#aca0c8'], win: [12, 66], arch: 1 });
Object.assign(BLD.hut, { roof: '#6c8a50', win: [12, 66] }); Object.assign(BLD.hut2, { roof: '#4c8cc0', win: [12, 66], wall: ['plank', '#ece0cc'] }); Object.assign(BLD.barn, { roof: '#76606a' });
const bldFaro = bldSprite;
bldSprite = function (b, sea, lit) {
  if (b === 'faro') return bldFaro(b, sea, lit);
  return memo(['bld2', b, sea, lit].join(), () => {
    const B = BLD[b], W = B.w * 16 + 12, wh = 38, H = B.rh + wh + 10, p = new Pix(W, H), wx = B.shed ? 14 : 8, ww = W - 8 - wx, wy = B.rh + 2, dx = 8 + B.door[0] * 16 - 2, base = wy + wh;
    p.rect(wx - 1, wy - 8, ww + 2, wh + 9, OUT); const [wk, wc] = B.wall;
    if (wk === 'ash') ashlar(p, wx, wy - 4, ww, wh + 4, wc, b.length); else wallTex(p, wx, wy - 8, ww, wh + 8, wk === 'plaster' ? 'x' : wk, wc);
    if (wk === 'plaster') { ashlar(p, wx, base - 6, ww, 6, '#b8b0ac'); p.rect(wx, base - 7, ww, 1, OUT); for (const x of [wx, wx + ww - 6, ...(B.posts || [])]) beam2(p, x, wy - 6, 6, wh + 6); }
    if (B.cols) for (const x of [6, 48, 100, 142]) { p.obox(x, wy - 4, 8, wh + 4, '#f4ece0'); p.rect(x + 2, wy - 2, 1, wh, '#fffaf0'); p.obox(x - 1, base - 5, 10, 5, '#e0d4c8'); }
    p.rect(wx, wy + 1, ww, 3, 0); for (let x = wx; x < wx + ww; x++) for (let y = wy; y < wy + 4; y++) p.set(x, y, wk === 'ash' ? sh(wc, -.45) : sh(wc, -.3));
    const q = new Pix(W, H), rc = sea === 3 ? mix(B.roof, '#ffffff', .12) : B.roof, ry = 6, rh = B.rh - 3;
    if (B.thatch) thatchRoof(q, wx - 5, ry, ww + 10, rh, rc); else planeRoof(q, 1, ry, W - 2, rh, rc, B.gab, wc, B.cone);
    if (B.barn) for (let i = 8; i < W - 6; i += 7) for (let j = ry + 2; j < ry + rh - 5; j++) if (q.get(i, j)) q.set(i, j, sh(rc, -.3));
    if (sea === 3) for (let x = 0; x < W; x++) { const lim = 13 + Math.round(Math.sin(x * .5) * 3 + Math.sin(x * .17) * 4); for (let y = 0, n = 0; y < H && n < lim; y++) if (q.get(x, y)) { q.set(x, y, n > lim - 3 ? '#c4d6ec' : '#f8fcff'); n++; } }
    q.outline(); p.blit(q, 0, 0);
    if (B.chim) { p.obox(B.chim, 0, 15, 20, '#9c9088'); ashlar(p, B.chim + 1, 5, 13, 14, '#b4a89c'); p.obox(B.chim - 1, 0, 17, 6, '#b4a89c'); p.rect(B.chim + 4, 1, 7, 2, '#2a2028'); }
    if (B.barn) { p.obox(dx - 9, wy + 3, 34, wh - 3, '#fff0e4'); p.rect(dx - 6, wy + 6, 28, wh - 7, OUT); for (const s of [0, 14]) { p.rect(dx - 5 + s, wy + 7, 12, wh - 9, WD.b); for (let i = 0; i < 12; i += 4) p.rect(dx - 5 + s + i, wy + 7, 1, wh - 9, WD.c); p.line(dx - 5 + s, wy + 8, dx + 6 + s, wy + wh - 4, WD.l, 2); p.line(dx + 6 + s, wy + 8, dx - 5 + s, wy + wh - 4, WD.l, 2); } p.obox(dx, B.rh - 28, 16, 15, '#fff0e4'); p.rect(dx + 3, B.rh - 25, 10, 9, '#3a2a34'); p.rect(dx + 7, B.rh - 25, 1, 9, '#fff0e4'); for (const x of [wx, wx + ww - 4]) p.rect(x, wy + 4, 4, wh - 4, '#fff0e4'); p.rect(wx, base - 3, ww, 3, '#fff0e4'); }
    else { door2(p, dx, base - 29, B.door[1], B.arch); steps2(p, dx - 5, H - 14, 26); }
    for (const x of B.win || []) win2(p, x, wy + 8, lit, B.shut, 0); if (b === 'house') flowerBox(p, 82, base - 9, 28);
    for (const x of B.big || []) bigWin(p, x, wy + 6, lit);
    if (B.sign) { const g = B.gab, sx = g ? dx - 2 : dx - 2, sy = g ? B.rh - 15 : B.rh - 22; p.obox(sx, sy, 20, 17, '#94604a'); p.rect(sx + 2, sy + 2, 16, 13, '#b87c54'); p.blit(iconPix(B.sign, 2), sx + 2, sy); }
    if (B.shed) { const g = new Pix(W, H); for (let i = 2; i < 19; i++) for (let j = Math.round(wy - 8 - (i - 2) * 1.5); j < base - 12 - (i - 2) * 1.15; j++) g.set(i, j, WD.a); for (let y = wy - 40; y < base; y += 8) for (let i = 2; i < 18; i++) { const j = Math.round(y + 18 - i); if (g.get(i, j)) g.set(i, j, WD.c); } for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (g.get(x, y) && x > 14) g.set(x, y, WD.b); for (let i = 2; i < 19; i++) g.rect(i, Math.round(base - 14 - (i - 2) * 1.15), 1, 2, WD.l); g.rect(4, base - 11, 3, 11, WD.c); g.rect(7, base - 12, 8, 12, '#3a2430'); for (const [x, y] of [[7, base - 4], [11, base - 4], [9, base - 8], [13, base - 8]]) { g.rect(x, y, 4, 4, OUT); g.rect(x, y, 3, 3, WD.b); g.rect(x + 1, y, 1, 3, WD.l); g.set(x, y + 1, WD.l); g.set(x + 1, y + 1, WD.a); } g.outline(); const cp = p.d.slice(); p.blit(g, 0, 0); for (let y = 0; y < wy; y++) for (let x = 9; x < W; x++) if (q.get(x, y)) p.d[y * W + x] = cp[y * W + x]; }
    return p.cv();
  });
};

/* ---- personajes ---- */
charSprite = function (L, dir, fr) { // dir 0 abajo 1 arriba 2 derecha 3 izquierda
  return memo(['ch2', L.hair, L.hs, L.shirt, L.pants, L.skin, L.hat, L.beard, L.kid, dir, fr].join(), () => {
    const p = new Pix(26, 34), side = dir > 1, back = dir === 1, sk = C(SKIN[L.skin || 0]), skd = mix(sk, '#d8604a', .3), hr = C(L.hair), hl = sh(hr, .3), hd = mix(hr, '#2a1440', .32), hk = mix(hr, '#1a0c28', .6), st = C(L.shirt), std = mix(st, '#5a5078', .28), pt = C(L.pants), ptd = mix(pt, '#1c1438', .3), ptl = sh(pt, .2), k = L.kid ? 3 : 0, bob = fr & 1, hy = 7 + k + bob, by = hy + 12, bt = '#a05c34', btd = '#703c28', wh = C('#ffffff');
    // piernas y botas
    const leg = (x, up, w = 3) => { p.rect(x, by + 6, w, 28 - by - 6 - up, ptd); p.rect(x, 28 - up, w, 1, '#c07a48'); p.rect(x, 29 - up, w, 2, bt); p.rect(x, 31 - up, w, 1, btd); };
    if (side) { const s = [0, 2, 0, -2][fr]; leg(11 - s, fr === 1 ? 1 : 0); p.rect(11 + s, by + 6, 3, 22 - by, pt); leg(12 + s, fr === 3 ? 1 : 0); } else { leg(9, fr === 1 ? 2 : 0); leg(14, fr === 3 ? 2 : 0); }
    const long = L.hs === 'long';
    if (long && !back) { if (side) { p.rect(5, hy + 4, 7, 13, hd); p.rect(5, hy + 5, 2, 11, hr); p.rect(8, hy + 7, 1, 10, hk); } else p.rect(7, hy + 4, 12, 12, hk); }
    // cuerpo
    if (side) { p.rect(10, by, 6, 2, st); p.rect(9, by + 2, 7, 5, pt); p.rect(9, by + 6, 7, 1, ptd); p.rect(13, by + 1, 2, 2, pt); p.rect(9, by + 2, 1, 4, ptl); }
    else { p.rect(9, by, 8, 2, st); p.rect(9, by + 1, 8, 6, back ? pt : pt); p.rect(9, by + 1, 1, 2, st); p.rect(16, by + 1, 1, 2, st); if (!back) { p.rect(12, by - 1, 2, 2, skd); p.rect(11, by + 1, 4, 1, st); p.rect(12, by, 2, 1, sk); p.rect(10, by + 3, 5, 1, ptl); } p.rect(9, by + 6, 8, 1, ptd); p.rect(16, by + 3, 1, 3, ptd); }
    // brazos
    const sw = [0, 1, 0, -1][fr];
    if (side) { const a = sw * 2; p.line(12, by + 1, 12 + a, by + 4, std, 2); p.rect(11 + a, by + 5, 2, 2, sk); }
    else { p.rect(7, by + 1, 2, 2, st); p.rect(6, by + 3, 2, 1, std); p.rect(5, by + 4 - Math.max(0, sw), 2, 2, sk); p.set(6, by + 5 - Math.max(0, sw), skd); p.rect(17, by + 1, 2, 2, std); p.rect(18, by + 3, 2, 1, std); p.rect(19, by + 4 - Math.max(0, -sw), 2, 2, sk); p.set(19, by + 5 - Math.max(0, -sw), skd); }
    // cabeza
    const ey = hy + 7;
    if (!back) {
      if (side) { p.rect(10, hy + 4, 9, 7, sk); p.rect(11, hy + 11, 6, 1, sk); p.rect(17, ey, 1, 1, hk); p.rect(16, ey, 1, 3, wh); p.rect(17, ey, 1, 3, OUT); p.set(16, ey, '#c8bccc'); p.rect(15, ey + 3, 2, 1, mix(sk, '#ff7a50', .5)); p.set(18, ey + 2, sk); p.set(18, hy + 10, 0); }
      else { p.rect(8, hy + 4, 10, 7, sk); p.rect(10, hy + 11, 6, 1, skd); p.rect(9, hy + 10, 8, 1, sk); for (const [w, b] of [[9, 10], [16, 15]]) { p.rect(w, ey, 1, 3, wh); p.set(w, ey, '#c8bccc'); p.rect(b, ey, 1, 3, OUT); } p.rect(9, ey + 3, 2, 1, mix(sk, '#ff7a50', .5)); p.rect(15, ey + 3, 2, 1, mix(sk, '#ff7a50', .5)); }
      if (L.beard) { if (side) { p.rect(12, ey + 3, 7, 3, hr); p.rect(13, ey + 6, 5, 2, hd); } else { p.rect(8, ey + 3, 10, 3, hr); p.rect(9, ey + 6, 8, 2, hd); p.rect(12, ey + 3, 2, 1, skd); } }
    }
    // pelo
    const dome = () => { p.rect(10, hy - 1, 6, 1, hl); p.rect(8, hy, 10, 1, hr); p.rect(7, hy + 1, 12, 4, hr); p.rect(9, hy, 5, 1, hl); p.rect(8, hy + 2, 4, 1, hl); p.rect(14, hy + 2, 3, 1, hl); };
    dome();
    if (back) { p.rect(7, hy + 4, 12, 7, hr); p.rect(8, hy + 11, 10, 1, hd); for (const x of [9, 12, 15]) p.rect(x, hy + 5, 1, 6, hd); if (long) { p.rect(7, hy + 5, 12, 12, hr); p.rect(8, hy + 17, 10, 1, hd); for (const x of [9, 12, 16]) p.rect(x, hy + 6, 1, 11, hd); p.rect(7, hy + 5, 1, 11, hl); } }
    else if (side) { p.rect(7, hy + 4, 5, 6, hr); p.rect(7, hy + 5, 1, 5, hl); p.rect(11, hy + 5, 1, 5, hd); p.rect(12, hy + 5, 3, 1, hd); p.rect(17, hy + 4, 2, 2, hr); p.set(14, hy + 5, hk); if (long) { p.rect(6, hy + 5, 4, 12, hr); p.rect(6, hy + 6, 1, 10, hl); p.rect(9, hy + 9, 1, 8, hd); } }
    else { p.rect(8, hy + 5, 10, 1, hd); p.rect(10, hy + 5, 1, 1, hk); p.set(12, hy + 4, hd); p.set(14, hy + 3, hd); p.set(11, hy + 3, hd); p.rect(12, hy + 5, 2, 1, sk); p.rect(8, hy + 6, 2, 1, hk); p.rect(16, hy + 6, 2, 1, hk); const l = long ? 12 : 5; p.rect(7, hy + 5, 1, l, hl); p.rect(8, hy + 5, 1, l, long ? hr : hd); p.rect(17, hy + 5, 1, l, hr); p.rect(18, hy + 5, 1, l, hd); if (long) { p.set(8, hy + 16, hd); p.set(17, hy + 16, hd); } }
    if (L.hs === 'twin') { if (side) { p.ell(6, hy + 9, 3, 6, hr); p.rect(6, hy + 3, 3, 2, '#e8384a'); } else for (const [x, q] of [[4, 6], [21, 18]]) { p.ell(x, hy + 9, 2, 6, hr); p.rect(x, hy + 6, 1, 7, hl); p.rect(q - 1, hy + 2, 3, 3, '#e8384a'); p.set(q, hy + 2, '#ff9aa0'); } }
    if (L.hs === 'bun') { p.ell(side ? 9 : 12.5, hy - 3, 4, 3, hr); p.rect(side ? 7 : 10, hy - 5, 3, 1, hl); }
    if (L.hs === 'spiky') for (const x of [6, 9, 12, 15]) p.poly([[x, hy + 2], [x + 2, hy - 4], [x + 4, hy + 2]], x > 11 ? hd : hr);
    if (L.hs === 'curly') for (const [x, y] of [[8, 1], [11, -1], [15, -1], [18, 1], [6, 5], [19, 5], [6, 9], [19, 9]]) if (!side || x < 14) { p.ell(x, hy + y, 3, 3, hr); p.set(x - 1, hy + y - 2, hl); }
    const hat = (c, ry = 1) => { p.ell(12.5, hy + ry, 10, 2, sh(c, -.12), 1); p.rect(4, hy + ry - 1, 17, 1, sh(c, .2)); };
    switch (L.hat) {
      case 'straw': hat('#e4b45c', 2); p.rect(8, hy - 3, 10, 5, '#e4b45c'); p.rect(9, hy - 4, 8, 1, '#f8d88c'); for (let i = 8; i < 18; i += 2) p.set(i, hy - 2 + (i >> 1 & 1), '#c08c40'); p.rect(8, hy, 10, 2, '#3c5c80'); break;
      case 'witch': hat('#5a3f8a', 2); p.poly([[8, hy + 1], [15, hy - 8], [18, hy + 1]], '#5a3f8a'); p.line(9, hy - 1, 14, hy - 7, '#8a68c0'); p.rect(8, hy, 10, 2, '#ffd04a'); break;
      case 'bow': for (const s of [-1, 1]) { p.poly([[12.5, hy - 1], [12.5 + s * 6, hy - 5], [12.5 + s * 6, hy + 2]], '#e8384a'); } p.rect(11, hy - 2, 3, 3, '#ff8a90'); break;
      case 'cap': p.rect(8, hy - 2, 10, 2, '#4a7ad0'); p.rect(7, hy, 12, 3, '#4a7ad0'); p.rect(9, hy - 2, 5, 1, '#8ab0f0'); if (!back) p.rect(side ? 16 : 8, hy + 3, side ? 7 : 10, 2, '#345498'); break;
      case 'frog': p.rect(7, hy - 1, 12, 5, '#5cc86a'); p.rect(8, hy - 2, 10, 1, '#94ec8c'); for (const x of [8, 17]) { p.ell(x, hy - 3, 2, 2, '#5cc86a'); if (!back) p.rect(x, hy - 3, 1, 2, OUT); } break;
      case 'crown': p.box(8, hy - 2, 10, 4, '#ffcf3a'); for (const x of [8, 12, 13, 17]) p.rect(x, hy - 4, 1, 2, '#ffcf3a'); p.rect(12, hy - 1, 2, 2, '#e8384a'); break;
      case 'hood': { const c = C('#46587c'), l = sh(c, .25), d = sh(c, -.3); p.rect(9, hy - 2, 8, 1, l); p.rect(7, hy - 1, 12, 3, c); p.rect(6, hy + 1, 3, 11, c); p.rect(6, hy + 1, 1, 10, l); if (back) p.rect(7, hy + 1, 12, 12, c); else if (!side) p.rect(17, hy + 1, 3, 11, d); else p.rect(6, hy + 1, 6, 11, c); break; }
    }
    p.outline(); return (dir === 3 ? p.flip() : p).cv();
  });
};

/* ---- cultivos ---- */
const cropBase = cropSprite;
cropSprite = function (id, st, ripe) {
  const c = CROPS[id]; if (st < 2 || !['root', 'leafroot', 'tulip', 'head', 'berry', 'stalk'].includes(c.form)) return cropBase(id, st, ripe);
  return memo(['crop2', id, st, ripe].join(), () => {
    const p = new Pix(18, 34), b = 30, x = 9, rp = [mix(c.l, '#0c3038', .62), mix(c.l, '#14444a', .38), C(c.l), sh(c.l, .3)];
    if (c.form === 'root') { const y = ripe ? b - 5 : b, h = 4 + st; for (const [d, w] of [[-4, 2], [4, 2], [0, 3]]) { p.line(x, y, x + d, y - h + Math.abs(d) * .5, rp[1], 3); p.line(x, y, x + d, y - h + Math.abs(d) * .5, rp[2], w - 1); p.set(x + d, y - h + Math.abs(d) * .5, rp[3]); } if (ripe) { p.ell(x, b - 2, 5, 4, c.c); for (let j = 0; j < 3; j++) for (let i = -5; i <= 5; i++) if (p.get(x + i, b + j) ) p.set(x + i, b + j, j < 1 ? sh(c.c, .45) : '#f4f0ff'); p.rect(x - 3, b - 4, 2, 1, sh(c.c, .5)); } }
    if (c.form === 'leafroot') { leafBall(p, x, b - 4 - (st > 2 ? 1 : 0), 4 + (st > 2 ? 2 : 0), 4 + (st > 2 ? 1 : 0), rp, 3); if (ripe) for (const [a, d] of [[-3, -7], [2, -9], [3, -4], [-2, -3]]) { p.rect(x + a - 1, b + d, 3, 1, '#fff'); p.rect(x + a, b + d - 1, 1, 3, '#fff'); p.set(x + a, b + d, '#ffd060'); } }
    if (c.form === 'head') { for (const s of [-1, 1]) { p.ell(x + s * 5, b - 3, 3, 4, rp[1], 1); p.ell(x + s * 5, b - 4, 2, 3, rp[2], 1); } p.ell(x, b - 4, 5, 5, ripe ? c.c : rp[2]); const q = ripe ? sh(c.c, -.28) : rp[1]; p.line(x, b - 8, x, b, q); p.line(x, b - 3, x - 4, b - 7, q); p.line(x, b - 3, x + 4, b - 7, q); p.rect(x - 2, b - 8, 2, 1, sh(ripe ? c.c : c.l, .5)); }
    if (c.form === 'berry') { leafBall(p, x, b - 5, 6, 5 + (st > 2 ? 1 : 0), rp, 5); if (ripe) for (const [a, d] of [[-4, -4], [3, -3], [0, -7], [-3, -9], [4, -8]]) { p.rect(x + a - 1, b + d - 1, 3, 3, sh(c.c, -.3)); p.rect(x + a - 1, b + d - 1, 2, 2, c.c); p.set(x + a - 1, b + d - 1, '#ffe0dc'); } }
    if (c.form === 'tulip') { const h = 5 + st * 2; p.rect(x, b - h, 1, h, rp[2]); for (const s of [-1, 1]) { p.line(x, b, x + s * 4, b - 6, rp[1], 2); p.line(x, b - 1, x + s * 4, b - 7, rp[3]); } if (st > 2) { const y = b - h - 2, q = ripe ? C(c.c) : rp[2]; p.rect(x - 3, y - 2, 7, 5, q); p.rect(x - 2, y + 3, 5, 1, sh(q, -.3)); p.rect(x + 2, y - 1, 2, 4, sh(q, -.18)); p.rect(x - 3, y - 3, 2, 1, q); p.rect(x + 2, y - 3, 2, 1, q); p.rect(x, y - 4, 1, 2, q); p.rect(x - 2, y - 2, 1, 3, sh(q, .5)); } }
    if (c.form === 'stalk') { const h = 6 + st * 5; p.rect(x, b - h, 2, h, rp[1]); for (let y = 3; y < h; y += 5) { p.line(x, b - y, x - 6, b - y - 3, rp[2], 2); p.line(x, b - y - 1, x - 5, b - y - 4, rp[3]); p.line(x + 1, b - y - 2, x + 7, b - y - 5, rp[1], 2); p.line(x + 1, b - y - 3, x + 6, b - y - 6, rp[2]); } if (ripe) { for (const [a, d, r] of [[4, -11, 4], [-3, -16, 3]]) { p.ell(x + a, b + d, 2, r, c.c); p.rect(x + a - 1, b + d + 1, 3, r, rp[2]); } p.line(x, b - h, x, b - h - 3, '#f0d088', 2); } }
    return p.outline().cv();
  });
};

/* ---- objetos ---- */
const stone3 = (p, x, y, rx, ry, c) => { p.ell(x, y, rx, ry, sh(c, -.32), 1); p.ell(x - .5, y - 1.2, rx - .4, ry - 1, c, 1); p.ell(x - rx * .25, y - ry * .42, rx * .55, ry * .38, sh(c, .28), 1); };
chestP = function (c) { const p = new Pix(24, 21), m = '#f0dcc0', d = sh(c, -.4); p.rect(3, 1, 18, 1, sh(c, .3)); p.rect(2, 2, 20, 8, c); p.rect(2, 3, 20, 1, sh(c, .22)); p.rect(2, 6, 20, 1, sh(c, -.16)); p.rect(2, 9, 20, 2, sh(c, -.28)); p.rect(1, 6, 1, 5, m); p.rect(22, 6, 1, 5, m); p.rect(2, 11, 20, 1, OUT); p.rect(2, 12, 20, 7, d); p.rect(2, 12, 20, 1, sh(c, -.2)); p.rect(2, 18, 20, 1, sh(c, -.55)); for (const x of [5, 16]) { p.rect(x, 1, 1, 10, OUT); p.rect(x + 1, 1, 2, 10, m); p.rect(x + 2, 2, 1, 9, '#c8ac90'); p.rect(x + 3, 1, 1, 10, OUT); } p.rect(9, 9, 6, 6, OUT); p.rect(10, 10, 4, 4, m); p.rect(10, 13, 4, 1, '#c8a880'); p.rect(11, 11, 2, 2, '#6a4a40'); return p.outline(); };
Object.assign(OS, {
  weed: o => { const p = new Pix(18, 18), rp = GREENS[o.sea][o.v & 1].map(C); if (o.v & 2) { bunch(p, 9, 16, 11, 9, rp); } else { bunch(p, 9, 16, 14, 12, rp); p.rect(8, 3, 1, 3, rp[3]); } return p.outline(); },
  fern: o => { const p = new Pix(20, 17), rp = GREENS[o.sea][o.v & 1].map(C); for (const [a, b, w] of [[2, 9, 3], [17, 9, 3], [4, 3, 3], [15, 3, 3], [4, 14, 3], [15, 14, 3], [9.5, 1, 3]]) { p.line(9.5, 9, a, b, rp[1], w); } for (const [a, b] of [[2, 8], [17, 8], [4, 2], [15, 2], [4, 13], [15, 13], [9.5, 1]]) { p.line(9.5, 8, a, b, rp[2], 2); p.line(9, 7, a, b, rp[3]); } p.rect(8, 7, 3, 3, rp[1]); return p.outline(); },
  flowers: o => {
    const v = o.v % 4, dbl = o.v & 8, p = new Pix(dbl ? 26 : 20, 24), rp = GREENS[o.sea][(o.v >> 2) & 1].map(C), rq = GREENS[o.sea][1 - ((o.v >> 2) & 1)].map(C), w = o.sea === 3 ? '#ffffff' : null;
    const one = (cx, by, vv, r) => { bunch(p, cx, by, 13, 12, r); const y = by - 12; if (vv === 0) { spike(p, cx - 4, y + 3, w || '#c05cd8'); spike(p, cx, y, w || '#c868dc'); spike(p, cx + 4, y + 3, w || '#b04ccc'); } else if (vv === 1) { sunny(p, cx - 3, y + 1, w || '#f0a83c'); sunny(p, cx + 3, y + 4, w || '#f0a83c'); } else { const c = w || (vv === 2 ? '#ffffff' : '#ffb0cc'); daisy(p, cx - 4, y + 3, c); daisy(p, cx + 1, y, c); daisy(p, cx + 4, y + 5, c); } };
    if (dbl) { one(17, 17, v === 1 ? 2 : 1, rq); one(8, 22, v, rp); } else one(10, 22, v, rp); return p.outline();
  },
  bush: o => { const p = new Pix(28, 26), rp = RAMPS[o.sea === 0 ? 'oak' : 'oak'][o.sea].map(C); leafBall(p, 14, 13, 11, 10, rp, 7); if (o.b) for (const [x, y] of [[7, 9], [20, 9], [14, 12], [9, 18], [18, 18]]) { p.rect(x - 2, y - 3, 5, 7, OUT); p.rect(x - 3, y - 2, 7, 5, OUT); if (o.sea === 1) p.ell(x, y, 2, 2, '#7a48b8'); else daisy(p, x, y); } return p.outline(); },
  rock: o => { const p = new Pix(20, 16); if (o.v % 2) stone3(p, 10, 8.5, 7.5, 5.5, '#b8ac9c'); else { stone3(p, 6.5, 6, 4.5, 4, '#a89c90'); stone3(p, 12, 9, 6, 5, '#beb2a2'); } return p.outline(); },
  pebble: () => { const p = new Pix(14, 11); stone3(p, 5, 7, 3, 2.5, '#b8ac9c'); stone3(p, 9, 6, 3, 3, '#ccc0b0'); return p.outline(); },
  branch: () => { const p = new Pix(20, 15); p.line(3, 4, 14, 10, '#7c4a34', 4); p.line(3, 3, 13, 8, '#a8744c', 2); p.line(6, 5, 7, 1, '#8a5438', 2); p.ell(16, 11, 2, 2, '#e8b878'); p.set(16, 11, '#b87c4c'); return p.outline(); },
  stump: () => { const p = new Pix(20, 17); for (const s of [-1, 1]) p.line(10 + s * 3, 12, 10 + s * 7, 14, '#8a5236', 3); p.rect(5, 5, 10, 9, '#8a5236'); p.rect(5, 6, 3, 7, '#a86c44'); p.rect(12, 6, 3, 8, '#6a3c2a'); p.ell(9.5, 5, 5, 3, '#e8b878', 1); p.ell(9.5, 5, 3, 1.5, '#c89058', 1); p.set(9, 5, '#e8b878'); return p.outline(); },
  chest: o => { const p = new Pix(24, 39), top = o.inv && o.inv.find(s => s); p.blit(chestP(CHC[o.col || 0]), 0, 18); if (top && ITEMS[top.id]) { p.obox(9, 0, 6, 20, WD.a); p.obox(2, 2, 20, 16, WD.a); p.rect(3, 3, 18, 1, WD.l); p.rect(3, 15, 18, 2, WD.b); if (!ITEMS[top.id].place) p.blit(iconPix(top.id), 4, 2); } return p; },
  lamp: o => { const p = new Pix(15, 28), t = '#3c5c60', l = '#64888a', d = '#26403f'; p.rect(6, 1, 3, 3, t); p.poly([[7, 3], [12, 9], [2, 9]], t); p.line(6, 4, 3, 8, l); p.rect(2, 9, 11, 3, t); p.rect(2, 9, 11, 1, l); p.rect(3, 12, 9, 7, d); const g = o.on ? '#ffe48a' : '#d8e4f0'; p.rect(4, 13, 3, 5, g); p.rect(8, 13, 3, 5, g); p.set(4, 13, '#fff'); p.set(8, 13, '#fff'); p.rect(4, 19, 7, 2, t); p.ell(7, 23, 4, 3, t); p.rect(4, 22, 3, 1, l); return p.outline(); },
  fence: o => {
    const p = new Pix(16, 24), rail = (x, w) => { p.rect(x, 7, w, 8, OUT); p.rect(x, 8, w, 3, WD.b); p.rect(x, 11, w, 3, WD.c); };
    if (o.l) rail(0, 5); if (o.r) rail(11, 5); if (o.u) { p.rect(5, 0, 6, 4, OUT); p.rect(6, 0, 4, 4, WD.b); p.rect(6, 0, 1, 4, WD.c); }
    p.rect(4, 3, 8, 16, OUT); p.rect(5, 1, 6, 19, OUT); p.rect(5, 3, 6, 16, WD.a); p.rect(6, 2, 4, 1, WD.l); p.rect(9, 7, 2, 12, WD.b); p.rect(5, 7, 1, 11, WD.l); p.rect(5, 3, 6, 4, WD.l); p.set(5, 18, OUT); p.set(10, 18, OUT); p.rect(6, 4, 4, 2, WD.b); p.rect(7, 4, 2, 1, WD.l);
    if (o.d) { p.rect(5, 14, 6, 10, OUT); p.rect(6, 13, 4, 11, WD.b); p.rect(6, 13, 1, 11, WD.c); p.rect(5, 12, 6, 1, WD.c); } return p;
  },
  wfence: o => { const p = new Pix(16, 24), w = '#fff8f0', s = '#cdbccb'; if (o.r || o.l) { const x = o.l ? 0 : 6, q = o.l && o.r ? 16 : 10; p.rect(x, 9, q, 7, OUT); p.rect(x, 10, q, 3, w); p.rect(x, 13, q, 2, s); } if (o.u) { p.rect(5, 0, 6, 5, OUT); p.rect(6, 0, 4, 5, w); } for (const x of o.l || o.r ? [1, 9] : [5]) { p.rect(x, 4, 6, 17, OUT); p.rect(x + 1, 3, 4, 18, OUT); p.rect(x + 1, 5, 4, 15, w); p.rect(x + 2, 4, 2, 1, w); p.rect(x + 4, 6, 1, 14, s); } return p; },
  wall: o => { const p = new Pix(16, 28); p.rect(0, 1, 16, 27, OUT); const a = o.l ? 0 : 1, w = 16 - a - (o.r ? 0 : 1); p.rect(a, 2, w, 11, '#cbc4cc'); p.rect(a, 2, w, 1, '#ece6ea'); p.set(a + 4, 6, '#b4acb8'); p.set(a + 10, 9, '#b4acb8'); if (!o.r) p.rect(14, 2, 1, 11, '#aaa2b0'); if (!o.d) { p.rect(a, 13, w, 1, OUT); ashlar(p, a, 14, w, 13, '#a8a2a8', o.l + o.r * 2 + 1); } else p.rect(a, 13, w, 15, '#cbc4cc'); return p; },
  p_stone: () => { const p = new Pix(16, 16); p.rect(0, 0, 16, 16, '#948c9c'); p.rect(0, 0, 15, 15, '#d2cad2'); p.rect(0, 0, 15, 1, '#e8e2e8'); p.rect(0, 14, 15, 1, '#b4acba'); p.rect(14, 1, 1, 14, '#b4acba'); p.set(4, 5, '#bcb4c0'); p.set(10, 10, '#bcb4c0'); return p; },
  step: o => { const p = new Pix(16, 16), c = ['#a5c9b2', '#a4c49c', '#d0a088', '#c4d0e0'][o.sea], d = sh(c, -.16); p.ell(7.5, 8, 6.5, 4.5, d, 1); p.ell(7.5, 7.2, 6.5, 4, c, 1); p.rect(4, 4, 7, 1, sh(c, .2)); return p; },
  scarecrow: () => { const p = new Pix(26, 38), h = '#d09c5c'; p.rect(12, 28, 3, 9, WD.b); p.rect(12, 28, 1, 9, WD.a); for (const s of [0, 1]) { const x = s ? 18 : 4; p.rect(x, 20, 5, 3, '#fff4ec'); p.rect(s ? 22 : 2, 21, 3, 3, '#f0b838'); } p.rect(8, 18, 11, 10, '#3c5c7c'); p.rect(8, 18, 2, 9, '#54789a'); p.rect(12, 18, 3, 3, '#fff4ec'); for (const y of [22, 25]) p.set(13, y, '#fff'); for (let i = 7; i < 20; i += 2) p.rect(i, 28, 2, 2 + (i >> 1 & 1), '#f0c048'); p.rect(9, 11, 9, 7, '#a06c44'); p.rect(9, 11, 9, 1, '#6a4030'); p.rect(11, 13, 1, 3, OUT); p.rect(15, 13, 1, 3, OUT); p.ell(13, 10, 11, 2, h, 1); p.rect(3, 9, 20, 1, sh(h, .3)); p.rect(8, 4, 11, 5, h); p.rect(9, 3, 9, 1, sh(h, .4)); for (let i = 8; i < 19; i += 2) p.set(i, 5 + (i >> 1 & 1), sh(h, -.25)); p.rect(8, 7, 11, 2, '#3c5c7c'); return p.outline(); },
  pot: o => { const p = new Pix(20, 28), rp = GREENS[0][0].map(C); for (const s of [-1, 1]) { p.line(10, 16, 10 + s * 7, 11, rp[1], 3); p.line(10, 15, 10 + s * 7, 10, rp[3]); } leafBall(p, 10, 10, 6, 7, rp, 3); for (const [x, y] of [[6, 6], [12, 4], [14, 9], [8, 11], [11, 8]]) { p.rect(x - 1, y - 1, 3, 3, '#f8c848'); p.set(x, y, '#fff2c0'); } const c = '#e0704c'; p.rect(4, 17, 12, 3, c); p.rect(4, 17, 12, 1, '#ffa080'); p.rect(5, 20, 10, 3, sh(c, -.12)); p.rect(6, 23, 8, 3, sh(c, -.22)); p.rect(6, 20, 2, 5, '#f08c68'); return p.outline(); },
  mailbox: o => { const p = new Pix(16, 36), c = '#dc4468'; p.rect(7, 26, 3, 9, WD.b); p.rect(4, 15, 9, 11, c); p.rect(5, 14, 7, 1, c); p.rect(6, 13, 5, 1, sh(c, .3)); p.rect(4, 16, 2, 9, sh(c, .28)); p.rect(11, 15, 2, 11, sh(c, -.25)); p.rect(5, 18, 7, 1, sh(c, -.45)); p.rect(6, 21, 5, 2, '#7a2040'); p.rect(4, 25, 9, 1, sh(c, -.4)); if (o.mail) { p.rect(2, 0, 12, 10, '#fff'); p.rect(1, 1, 14, 8, '#fff'); p.rect(7, 10, 3, 2, '#fff'); p.rect(4, 2, 8, 6, '#8e98a8'); p.rect(5, 3, 6, 4, '#fff'); p.line(5, 3, 8, 5, '#8e98a8'); p.line(10, 3, 8, 5, '#8e98a8'); } return p.outline(); },
  bin: () => { const p = new Pix(32, 28); planks(p, 1, 3, 30, 11, 4); p.rect(1, 13, 30, 2, WD.b); p.rect(1, 15, 30, 1, OUT); planks(p, 2, 16, 28, 10, 7, 1); p.rect(2, 16, 28, 2, WD.c); p.rect(2, 25, 28, 1, WD.c); p.rect(13, 7, 6, 3, OUT); p.rect(14, 8, 4, 1, '#b8c0cc'); return p.outline(); },
  birdhouse: () => { const p = new Pix(18, 34); p.rect(8, 20, 3, 13, WD.b); p.rect(8, 20, 1, 13, WD.a); p.rect(2, 19, 14, 2, WD.a); p.rect(4, 9, 10, 10, '#d8c8bc'); p.rect(11, 9, 3, 10, '#b4a498'); p.poly([[9, 0], [17, 10], [17, 13], [9, 5], [1, 13], [1, 10]], '#e0484a'); p.line(8, 1, 1, 10, '#ff8a80', 2); p.ell(9, 13, 2, 2, OUT, 1); return p.outline(); },
  well: () => { const p = new Pix(34, 46); for (const x of [5, 26]) { p.rect(x, 12, 4, 20, WD.b); p.rect(x, 12, 1, 20, WD.l); } p.poly([[17, 0], [33, 15], [1, 15]], '#2f7a74'); for (let i = 3; i < 33; i += 5) p.line(17, 1, i, 15, '#1f5a5a'); p.poly([[17, 0], [10, 7], [4, 13], [1, 15], [8, 15]], '#4aa494'); p.rect(1, 14, 32, 2, '#1f5a5a'); p.rect(16, 16, 2, 9, '#e8d8b8'); p.rect(14, 23, 6, 5, WD.a); ashlar(p, 4, 32, 26, 12, '#aca2a4', 3); p.ell(17, 31, 13, 4, '#cfc6ca'); p.ell(17, 31, 10, 2.5, '#2a3a58', 1); p.rect(11, 31, 7, 1, '#5ab0e0'); return p.outline(); },
  board: o => { const p = new Pix(54, 52); p.rect(3, 18, 48, 28, WD.c); p.rect(4, 19, 46, 2, WD.a); planks(p, 7, 21, 40, 21, 7); p.rect(4, 42, 46, 3, WD.b); p.rect(4, 42, 46, 1, WD.l); for (const [x, y, w, h] of [[9, 22, 8, 10], [19, 21, 6, 6], [27, 23, 9, 9], [38, 21, 7, 9], [12, 34, 9, 6], [24, 34, 6, 7], [33, 33, 10, 7]]) { p.rect(x - 1, y - 1, w + 2, h + 2, '#a8683e'); p.rect(x, y, w, h, '#fbeef0'); for (let j = 2; j < h - 1; j += 2) p.rect(x + 1, y + j, w - 2 - (j & 2), 1, '#c8aab8'); p.set(x + (w >> 1), y, '#e0384a'); } p.rect(7, 45, 5, 5, WD.b); p.rect(42, 45, 5, 5, WD.b); for (let x = 1; x < 53; x++) { const q = x % 6; p.rect(x, 5, 1, 13, q === 0 ? '#5c8c90' : q < 3 ? '#bfe4dc' : '#94c4c0'); } p.rect(1, 5, 52, 1, '#e4f8f0'); p.rect(1, 16, 52, 2, '#5c8c90'); if (o.mail) { p.obox(20, 0, 15, 14, '#fff'); p.rect(26, 14, 3, 3, OUT); p.rect(26, 13, 3, 2, '#fff'); p.rect(26, 2, 3, 6, OUT); p.rect(26, 10, 3, 2, OUT); } return p.outline(); },
  shelf: o => {
    const p = new Pix(32, 46), r = RNG(o.x * 31 + o.y * 7 + 3), wl = o.y < 4; p.rect(0, 12, 32, 32, WD.b); p.rect(0, 12, 32, 8, WD.a); p.rect(0, 12, 32, 1, WD.l); p.rect(0, 20, 32, 1, WD.d); p.rect(3, 43, 5, 3, WD.c); p.rect(24, 43, 5, 3, WD.c); if (wl) { p.rect(0, 0, 32, 14, WD.b); p.rect(0, 0, 32, 2, WD.l); }
    for (const y of wl ? [3, 22, 33] : [22, 33]) { p.rect(1, y, 30, 9, OUT); p.rect(2, y, 28, 8, '#3c2430'); const kind = r() * 4 | 0, c = pick(['#e0504a', '#4c98a8', '#8c3c80', '#c84878', '#e0a83c', '#5a9a5c'], r); for (let i = 0; i < 4; i++) { const x = 3 + i * 7; if (kind === 0) { p.ell(x + 2.5, y + 4, 2.5, 3, c); p.set(x + 1, y + 2, '#fff'); } else if (kind === 1) { p.box(x, y + 2, 6, 6, c); p.rect(x + 2, y + 4, 2, 1, sh(c, -.4)); } else if (kind === 2) { p.box(x, y + 1, 5, 7, '#9cc0c4'); p.rect(x, y + 3, 5, 3, c); } else { p.box(x, y + 3, 6, 5, WD.a); p.rect(x + 1, y + 5, 4, 1, WD.c); } } for (const x of [7, 21]) { p.rect(x - 1, y - 1, 6, 4, OUT); p.rect(x, y - 1, 4, 3, '#ffd05c'); } p.rect(1, y + 9, 30, 1, WD.l); }
    if (!wl) { if (o.x & 1) for (const [x, y] of [[4, 9], [11, 9], [18, 9], [25, 9], [8, 4], [15, 4], [22, 4]]) { p.rect(x - 3, y - 4, 7, 9, OUT); p.rect(x - 2, y - 3, 5, 7, '#8cacb0'); p.rect(x - 2, y - 1, 5, 2, '#d85848'); p.rect(x - 2, y - 4, 5, 1, '#cfe4e4'); } else for (const x of [2, 17]) { p.obox(x, 3, 13, 13, WD.l); p.rect(x + 1, 7, 11, 1, WD.b); p.rect(x + 1, 11, 11, 1, WD.b); p.rect(x + 4, 12, 5, 2, WD.d); } } return p.outline();
  },
  counter: o => { const w = o.w * 16, p = new Pix(w, 30); p.rect(0, 3, w, 13, WD.b); p.rect(0, 3, w, 1, WD.l); p.rect(2, 5, w - 4, 9, WD.a); p.rect(0, 16, w, 1, OUT); p.rect(0, 17, w, 10, WD.c); p.rect(0, 17, w, 2, WD.b); p.rect(0, 26, w, 1, WD.d); for (const x of [3, w - 9]) p.rect(x, 27, 6, 3, WD.d); p.obox(4, 0, 13, 13, '#f0b030'); p.rect(6, 2, 9, 3, '#ffe08a'); p.rect(6, 7, 9, 1, '#a86c18'); if (w > 50) { p.obox(w - 22, 5, 15, 9, '#fff4e0'); p.rect(w - 19, 7, 8, 1, '#b0a090'); p.rect(w - 19, 9, 6, 1, '#b0a090'); } return p.outline(); },
  barrel: () => { const p = new Pix(18, 22); p.rect(3, 4, 12, 16, WD.b); p.rect(2, 7, 14, 10, WD.b); p.rect(4, 4, 3, 16, WD.a); p.rect(13, 5, 2, 14, WD.c); for (const x of [7, 11]) p.rect(x, 5, 1, 15, WD.c); for (const y of [7, 15]) { p.rect(2, y, 14, 2, '#5c6474'); p.rect(3, y, 5, 1, '#94a0b0'); } p.ell(8.5, 4, 6, 2.5, WD.c, 1); p.ell(8.5, 4, 5, 1.6, WD.l, 1); return p.outline(); },
  signpost: () => { const p = new Pix(24, 32); p.rect(10, 4, 4, 27, WD.b); p.rect(10, 4, 1, 27, WD.l); p.poly([[2, 9], [5, 5], [20, 5], [20, 12], [5, 12]], WD.a); p.rect(6, 5, 14, 1, WD.l); p.rect(7, 8, 9, 1, WD.d); p.poly([[21, 18], [18, 14], [4, 14], [4, 21], [18, 21]], WD.a); p.rect(4, 14, 14, 1, WD.l); p.rect(7, 17, 9, 1, WD.d); return p.outline(); },
});
