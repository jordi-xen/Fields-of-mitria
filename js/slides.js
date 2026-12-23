'use strict';
/* ===== Láminas ilustradas: prólogo y finales =====
   Cada escena son capas fijas pintadas píxel a píxel (se guardan hasta que cambia
   el tamaño de la ventana) más unas pocas cosas que se mueven por encima. */
const SL = { w: 0, h: 0, c: {} }, SLT = 20, SLB = 62; // franjas superior e inferior
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
const bay = (x, y) => BAY[(y & 3) * 4 + (x & 3)];
function layer(k, f, ex = 0) { // f(p, w, h) pinta en p; puede devolver otro lienzo
  const w = VW, h = VH - SLT - SLB; if (SL.w !== w || SL.h !== h) { SL.w = w; SL.h = h; SL.c = {}; }
  if (!SL.c[k]) { const p = new Pix(w + ex, h); SL.c[k] = f(p, w + ex, h) || p.cv(); } return SL.c[k];
}
const over = (c, f) => { const g = c.getContext('2d'); g.imageSmoothingEnabled = false; f(g); return c; };

/* ---- pinceles ---- */
const rampAt = (cs, t, x, y) => { const f = clamp(t, 0, .9999) * (cs.length - 1), i = f | 0; return cs[clamp((f - i - .5) * 2.6 + .5, 0, 1) > bay(x, y) ? i + 1 : i]; };
function grad(p, y0, y1, cs) { cs = cs.map(C); for (let y = Math.max(0, y0); y < Math.min(p.h, y1); y++) for (let x = 0; x < p.w; x++) p.d[y * p.w + x] = rampAt(cs, (y - y0) / (y1 - y0), x, y); }
function glow(p, cx, cy, r, col, k, sy = 1) { const n = 7; for (let y = Math.max(0, cy - r | 0); y < Math.min(p.h, cy + r); y++) for (let x = Math.max(0, cx - r | 0); x < Math.min(p.w, cx + r); x++) { const d = Math.hypot(x - cx, (y - cy) / sy) / r, i = y * p.w + x; if (d >= 1 || !p.d[i]) continue; const a = Math.floor(Math.pow(1 - d, 1.4) * n + bay(x, y)) / n; if (a) p.d[i] = mix(p.d[i], col, Math.min(1, a * k)); } }
function disc(p, cx, cy, r, c, base = 1e9) { for (let y = Math.ceil(cy - r); y <= cy + r && y <= base; y++) { const q = Math.sqrt(Math.max(0, r * r - (y - cy) * (y - cy))); for (let x = Math.round(cx - q); x <= cx + q; x++) p.set(x, y, c); } }
// nube o niebla: borde iluminado, cuerpo y sombra
function puffs(p, L, cs, base) { for (const [dx, dy, k, i] of [[0, 0, 1, 0], [1, 2, .97, 1], [2, 6, .88, 2]]) for (const [x, y, r] of L) disc(p, x + dx, y + dy, r * k, cs[i], base); }
function bank(p, y, s, sc, cs, amp = 1, fill = 1) { const L = []; for (let x = -sc, i = 0; x < p.w + sc; x += sc * .75, i++) { const n = noise1(i * .37 + s, s, 5); L.push([x + hash(i, s) * sc * .4, y - n * sc * 1.7 * amp + sc * .5, sc * (.5 + hash(i, s, 1) * .5)]); } puffs(p, L, cs); if (fill) for (let x = 0; x < p.w; x++) { let on = 0; for (let j = 0; j < p.h; j++) if (cs.some(c => p.d[j * p.w + x] === C(c))) on = 1; else if (on || j > y + sc * .3) p.set(x, j, cs[2]); } }
function cloud(p, x, y, s, sc, cs) { const L = [], n = 5 + hash(s, 1) * 3 | 0; for (let i = 0; i < n; i++) { const u = i / (n - 1) * 2 - 1; L.push([x + u * sc * 2.4, y - (1 - u * u) * sc * .7, sc * (.45 + (1 - Math.abs(u)) * .5 + hash(i, s, 3) * .2)]); } puffs(p, L, cs, y + sc * .22); }
function stars(p, y1, n, s = 1) { for (let i = 0; i < n; i++) { const x = hash(i, s) * p.w | 0, y = Math.pow(hash(i, s, 2), 1.3) * y1 | 0, k = hash(i, s, 3); p.set(x, y, mix(p.get(x, y) || C('#223'), '#e8f0ff', .35 + k * .5)); } }
const twinkle = (t, y1, n) => { for (let i = 0; i < n; i++) { const a = Math.sin(t * (1 + hash(i, 8)) + i * 2.4); if (a < .1) continue; const x = hash(i, 5) * VW | 0, y = hash(i, 6) * y1 | 0; F(x, y, 1, 1, '#ffffff'); if (a > .7 && i % 3 === 0) { X.globalAlpha = .5; F(x - 1, y, 3, 1, '#cfe0ff'); F(x, y - 1, 1, 3, '#cfe0ff'); X.globalAlpha = 1; } } };
function moon(p, x, y, r, halo) { glow(p, x, y, r * 5.5, halo, .42); glow(p, x, y, r * 2.3, '#fff0d0', .5); disc(p, x, y, r, '#fff6dc'); for (const [a, b, q] of [[-.3, -.25, .26], [.35, .1, .2], [-.1, .45, .17], [.2, -.5, .12]]) disc(p, x + a * r, y + b * r, r * q, '#f0dcb8'); for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r && Math.hypot(i + r * .3, j + r * .25) > r * 1.02) p.set(x + i, y + j, '#ecd4b4'); }

/* ---- sprites del juego con luz de noche ---- */
const toPix = c => { if (c instanceof Pix) return c; const p = new Pix(c.width, c.height), g = mk(c.width, c.height).getContext('2d', { willReadFrequently: true }); g.drawImage(c, 0, 0); p.d.set(new Uint32Array(g.getImageData(0, 0, c.width, c.height).data.buffer)); return p; };
// m: color por el que se multiplica; rim: borde iluminado por la izquierda (l=-1) o la derecha; fog: [color, cantidad]
const TONES = {
  near: { m: '#4a5a9c', add: 10, rim: '#a8ccf0', rk: .5, l: -1 }, mid: { m: '#40508e', add: 18, rim: '#7ca4d8', rk: .35, l: -1, fog: ['#2a3f78', .28] },
  dark: { lit: 0, m: '#46407c', add: 10, rim: '#b49ae0', rk: .4, l: -1 }, darkmid: { m: '#3c3270', add: 16, rim: '#8a70bc', rk: .3, l: -1, fog: ['#3a2a62', .35] },
  dawn: { m: '#e8b4b8', add: 6, rim: '#ffe8b0', rk: .6, l: 1 }, dawnmid: { m: '#d8a8c0', add: 10, rim: '#ffd8a8', rk: .45, l: 1, fog: ['#e0a0b0', .35] },
  w1: { m: '#3a4480', add: 12, fog: ['#4a5690', .78] }, w2: { m: '#3a4480', add: 10, fog: ['#36427c', .6] }, w3: { m: '#3c4684', add: 8, rim: '#6c84c0', rk: .3, l: 1, fog: ['#243066', .3] },
  road: { lit: 150, m: '#7c74a8', add: 8, rim: '#ffd08a', rk: .45, l: 1 }, lamp: { lit: 0, m: '#d0b0a8', add: 6, rim: '#ffe0a0', rk: .5, l: 1 }, cave: { lit: 0, m: '#a07cb4', add: 6, rim: '#ffb0e0', rk: .5, l: 1 },
};
function tone(src, k, key) {
  return memo(['tn', k, key].join(), () => {
    const o = TONES[k], p = toPix(src), q = new Pix(p.w, p.h), m = C(o.m), out = mix(OUT, o.m, .16);
    for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
      const c = p.get(x, y); if (!c) continue; const r = c & 255, g = c >> 8 & 255, b = c >> 16 & 255; if (r > 225 && g > 195 && b < (o.lit ?? 205) && b < r - 30) { q.set(x, y, c); continue; }
      const f = s => Math.min(255, (c >> s & 255) * (m >> s & 255) / 255 + o.add * (s === 16 ? 1.6 : .7)) | 0; let v = r + g + b < 60 ? out : (0xff000000 | f(16) << 16 | f(8) << 8 | f(0)) >>> 0;
      if (v !== out && o.rim && !p.get(x + o.l * 2, y - 2) && p.get(x + o.l, y)) v = mix(v, o.rim, o.rk); if (o.fog) v = mix(v, o.fog[0], o.fog[1]); q.set(x, y, v);
    } return q.cv();
  });
}
const treeT = (g, k, kind, x, by) => { const s = tone(treeSprite(kind, 0, 3, false), k, kind); g.drawImage(s, Math.round(x - 32), Math.round(by - 77)); };
const objT = (g, k, t, o, x, by) => { const s = tone(OS[t]({ sea: 0, ...o }), k, t + JSON.stringify(o)); g.drawImage(s, Math.round(x - s.width / 2), Math.round(by - s.height)); };

/* ---- mar ---- */
function glitter(t, mx, hz, h, c1, c2, wd = 1) { for (let y = hz + 2; y < h; y += 2) { const d = (y - hz) / (h - hz), w = (5 + d * 26) * wd; for (let i = 0; i < 3; i++) { const s = Math.sin(t * (1.1 + hash(y, i)) + hash(y, i, 2) * 9); if (s < -.1) continue; const l = Math.max(2, (3 + d * 9) * s * (1.2 - i * .3)), x = mx + (hash(y, i, 4) * 2 - 1) * w; F(x - l / 2, y, l, 1, i ? c2 : c1); } } }
function swell(t, hz, h, c) { for (let i = 0; i < 46; i++) { const d = Math.pow(hash(i, 4), 1.4), y = hz + 3 + d * (h - hz) | 0, w = 4 + d * 16, x = (hash(i, 3) * (VW + 40) + t * (2 + d * 6)) % (VW + 40) - 20; X.globalAlpha = .35 + .35 * Math.sin(t + i); F(x, y, w, 1, c); } X.globalAlpha = 1; }

/* ---- costa del Faro: de noche, apagado y al alba ---- */
const COAST = {
  luz: { sky: ['#0e1238', '#141c52', '#1e2f74', '#2c4a94', '#4672b0', '#7ba0cc'], sea: ['#5684b8', '#33599a', '#213f7c', '#162a5c', '#101e46'], cl: [['#5a7ab4', '#3a5a9a', '#2c4884'], ['#89a8d4', '#5478b0', '#3c5e9c']], land: '#22386e', land2: '#1a2c5c', rock: ['#1c2450', '#2c3868', '#445488', '#6478a8'], grass: ['#143a48', '#1e5058', '#2c6c68', '#4a9484'], tn: 'near', tm: 'mid', wave: '#7ca8dc', path: ['#4a5080', '#6a70a0'] },
  oscuro: { sky: ['#100a26', '#1a1240', '#2a1c5a', '#422c72', '#623f88', '#865a98'], sea: ['#6a4e90', '#44367a', '#2e265e', '#1f1a48', '#151236'], cl: [['#4a3678', '#32245e', '#281c50'], ['#7a5a9e', '#4e3a7c', '#3c2c6a']], land: '#2c2054', land2: '#221844', rock: ['#1c1640', '#2e2654', '#463a70', '#62528e'], grass: ['#1a2c44', '#263e56', '#365668', '#4e7480'], tn: 'dark', tm: 'darkmid', wave: '#8a70b8', path: ['#443c68', '#5e5486'] },
  alba: { sky: ['#5a74c4', '#8c84cc', '#c890c0', '#f4a0a0', '#ffc48c', '#ffe8a8'], sea: ['#ffd8a0', '#e8a8b0', '#a890c8', '#6c80c0', '#4c68ac'], cl: [['#ffe0c0', '#f0a8b0', '#cc8cb4'], ['#fff2d0', '#ffc8a8', '#f0a0a0']], land: '#a878a8', land2: '#8c68a0', rock: ['#6c5080', '#946c90', '#c090a0', '#f0c0a8'], grass: ['#3c7a68', '#56a074', '#84c884', '#c8e898'], tn: 'dawn', tm: 'dawnmid', wave: '#fff0c8', path: ['#d0a088', '#f0c8a0'] },
};
const coastG = () => { const w = VW, h = VH - SLT - SLB, gy = h - 26; return { w, h, hz: h * .6 | 0, lx: Math.round(w * .7), gy, ty: Math.max(5, gy - 163), xe: Math.round(w * .7) - 84 }; };
function coast(k, t) {
  const A = COAST[k], { w, h, hz, lx, gy, ty, xe } = coastG(), mx = Math.round(w * .24), my = Math.round(h * .24);
  X.drawImage(layer('sky' + k, p => {
    grad(p, 0, hz, A.sky); if (k !== 'alba') stars(p, hz * .8, 150); if (k === 'luz') moon(p, mx, my, 15, '#8ab0e8'); if (k === 'alba') { glow(p, w * .34, hz, h * .9, '#fff0b8', .75); disc(p, w * .34 | 0, hz - 4, 17, '#fffbe0', hz); }
    cloud(p, w * .47, h * .2, 4, 9, A.cl[0]); cloud(p, w * .93, h * .31, 9, 11, A.cl[0]); cloud(p, w * .06, h * .4, 2, 12, A.cl[0]); bank(p, hz - 9, k === 'luz' ? 3 : 6, 13, A.cl[1], 1.1);
    grad(p, hz, h, A.sea); p.rect(0, hz, w, 1, A.sea[0]);
    // cabo lejano con el pueblo
    const land = [], L = w * .36; for (let x = 0; x < L; x++) { const q = Math.min(1, (L - x) / 40), a = Math.round((noise(x / 26, 3, 4) * 20 + 7) * Math.sqrt(q)); land[x] = a; for (let j = 0; j < a; j++) p.set(x, hz + 2 - j, j > a - 2 ? sh(A.land, .2) : j > a * .55 ? A.land : A.land2); if (x % 4 === 0) for (let j = 0; j < 5; j++) p.rect(x - (j >> 1), hz + 2 - a - 4 + j, 1 + (j >> 1) * 2, 1, A.land); }
    if (k !== 'alba') for (let i = 0; i < 7; i++) { const x = 10 + i * L / 8 + hash(i, 2) * 6 | 0, y = hz - 3 - (hash(i, 3) * Math.min(8, land[x] || 0) | 0), c = k === 'luz' ? '#ffd87a' : '#5a4680'; for (let j = 0; j < 4; j++) p.rect(x - j, y - 7 + j, 2 + j * 2, 1, sh(A.land2, -.35)); p.rect(x - 2, y - 3, 7, 5, sh(A.land, .16)); p.rect(x - 1, y - 2, 2, 2, c); p.rect(x + 2, y - 2, 2, 2, c); if (k === 'luz') for (let j = 0; j < 4; j++) p.rect(x - 1 + (hash(i, j) * 3 | 0), hz + 5 + j * 3, 4 - j * .6, 1, '#d8a860'); }
  }), 0, 0);
  if (k !== 'alba') twinkle(t, hz * .7, 26);
  if (k !== 'oscuro') beams(t, lx - 1, ty + 28, k === 'alba' ? .35 : 1, 1); swell(t, hz, h, A.wave); if (k === 'luz') glitter(t, mx, hz, h, '#fff4d0', '#a8c8ec'); if (k === 'alba') glitter(t, w * .34, hz, h, '#ffffff', '#ffe8b0', 1.5);
  X.drawImage(layer('cliff' + k, (p) => {
    const top = x => gy + Math.round(Math.pow(Math.max(0, 1 - (x - xe) / 26), 2) * 9 - noise1(x / 21, 1, 3) * 3), R0 = A.rock.map(C), G0 = A.grass.map(C);
    for (let y = gy - 4; y < h; y++) { const e = xe - (y - gy) * .5 - noise1(y / 5, 2, 8) * 7; for (let x = Math.floor(e); x < w; x++) if (x >= 0 && y >= top(Math.max(x, xe))) { const u = x - e, n = noise1((x + y * .4) / 7, y / 5, 6), i = u < 2 ? 3 : n > .66 ? 2 : n < .3 ? 0 : 1; p.set(x, y, R0[u > 30 ? Math.min(i, 1) : i]); } }
    for (let x = xe - 2; x < w; x++) { const y = top(Math.max(xe, x)), d = 6 + [0, 2, 3, 3, 2, 0, 1][x % 7] + Math.pow(Math.max(0, x - xe - 22) / 9, 2); for (let j = 0; j < d; j++) { const n = noise(x / 9, (y + j) / 6, 2); p.set(x, y + j, G0[j < 2 ? 3 : j > d - 2 ? 0 : n > .62 ? 2 : 1]); } if (hash(x, 1) < .3) { p.set(x, y - 1, G0[3]); if (hash(x, 2) < .5) p.set(x, y - 2, G0[2]); } }
    for (let y = gy + 4; y < h; y++) { const u = (y - gy) / 26, x = lx + u * u * 16, r = 11 + u * 7; for (let i = -r | 0; i <= r; i++) p.set(x + i, y, Math.abs(i) > r - 2 ? A.path[0] : hash(x + i | 0, y, 3) < .1 ? A.path[0] : A.path[1]); }
    return over(p.cv(), g => {
      for (const [x, d, kd] of [[92, 2, 'pine'], [128, 6, 'teal'], [62, 0, 'pine'], [162, 12, 'oak']]) if (lx + x < w + 30) treeT(g, A.tm, kd, lx + x, gy + 6 + d);
      for (const x of [-64, 44, 60]) objT(g, A.tn, 'fence', { l: 1, r: 1 }, lx + x, gy + 9); objT(g, A.tn, 'fence', { r: 1 }, lx - 80, gy + 9);
      g.drawImage(tone(bldSprite('faro', 0, k !== 'oscuro' ? 1 : 0), A.tn, 'faro' + k), lx - 45, ty);
      for (const [t2, o, x, d] of [['bush', { b: 1 }, -42, 8], ['flowers', { v: 2 }, 33, 9], ['fern', { v: 1 }, -57, 14], ['flowers', { v: 9 }, 70, 17], ['weed', { v: 1 }, 48, 21], ['rock', { v: 0 }, -30, 19], ['bush', { b: 0 }, 96, 22]]) objT(g, A.tn, t2, o, lx + x, gy + d);
    });
  }), 0, 0);
  for (let i = 0; i < 5; i++) { const s = Math.sin(t * 1.3 + i * 1.7); X.globalAlpha = .55 + .3 * s; F(xe - 22 + i * 3 + s * 2, h - 3 - i * 4, 9 + s * 3, 1, A.wave); } X.globalAlpha = 1;
  if (k !== 'oscuro') { X.globalCompositeOperation = 'lighter'; X.globalAlpha = (k === 'alba' ? .4 : .75) + .08 * Math.sin(t * 3); X.drawImage(lightSprite(46, '#ffb850'), lx - 46, ty - 17); X.globalAlpha = .3; X.drawImage(lightSprite(24, '#ffb850'), lx - 23, ty + 80); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over'; }
}
// dos haces que giran: se acortan y ensanchan cuando miran hacia nosotros
function beams(t, x, y, k = 1, sc = 1) {
  const a = t * .32 + .5, c = Math.cos(a), f = 1 - Math.abs(c); X.globalCompositeOperation = 'lighter';
  for (const s of [-1, 1]) { const L = Math.abs(c) * VW * .95 * sc + 24, dir = Math.sign(c || 1) * s, sp = .1 + f * .34, tl = -.055 * s * Math.sign(c || 1); for (const [q, al] of [[1, .13], [.62, .13], [.3, .16]]) for (let i = 10 * sc, pv = -1; i < L; i += 2) { const v = Math.ceil(Math.pow(1 - i / L, .8) * 12) / 12 * al * k, r = Math.round((i * sp + 3) * q * sc); if (v !== pv) X.fillStyle = `rgba(255,214,128,${pv = v})`; X.fillRect(Math.round(x + dir * i) - (dir < 0 ? 1 : 0), Math.round(y + i * tl - r), 2, r * 2); } }
  X.globalCompositeOperation = 'source-over';
}
// arboleda que enmarca la escena por delante
function grove(k, tn, tm, x1, kinds = ['pine', 'teal', 'oak', 'pine', 'sakura', 'pine', 'oak']) {
  const xp = Math.min(x1, 194); X.drawImage(layer('grove' + k, (p, w, h) => over(p.cv(), g => {
    for (let i = 0; i * 40 < x1 + 10; i++) treeT(g, tm, kinds[(i * 3 + 1) % 7], 14 + i * 40, h + 6 + i * i * 3.4); for (let i = 0; i * 47 < x1 - 20; i++) treeT(g, tn, kinds[i % 7], -6 + i * 47, h + 26 + i * 11);
    for (const [t2, o, x] of [['bush', { b: 1 }, xp * .5], ['flowers', { v: 8 }, xp * .78], ['fern', { v: 0 }, xp * .93]]) objT(g, tn, t2, o, x, h + 5);
  })), 0, 0);
}
const fireflies = (t, n, x0, x1, y0, y1, c = '#ffe88a') => { for (let i = 0; i < n; i++) { const a = Math.sin(t * (1 + hash(i, 1)) + i * 3); if (a < 0) continue; const x = lerp(x0, x1, hash(i, 2)) + Math.sin(t * .5 + i) * 9, y = lerp(y0, y1, hash(i, 3)) + Math.cos(t * .7 + i * 2) * 6; X.globalAlpha = a * .3; F(x - 1, y - 1, 3, 3, c); X.globalAlpha = a; F(x, y, 1, 1, '#fffbe0'); } X.globalAlpha = 1; };

/* ---- niebla y criaturas ---- */
const FOG = { v: ['#b8a0e0', '#8a70c0', '#6a529e'], b: ['#a8b8e4', '#7488c0', '#53649c'], p: ['#ffc8ec', '#c890d0', '#8c5ca8'] };
function fog(k, c, t, y, s, sc, al, sp, amp = 1) { const im = layer('fog' + k, p => { bank(p, y, s, sc, FOG[c].map(C), amp, 0); for (let x = 0; x < p.w; x++) { let j = p.h - 1; const tp = []; for (; j >= 0; j--) if (p.get(x, j)) { tp.push(j); break; } const b = tp.length ? tp[0] : y; for (let q = b + 1; q < p.h; q++) p.set(x, q, FOG[c][2]); } }, 80); X.globalAlpha = al; X.drawImage(im, Math.round(-40 + Math.sin(t * sp + s) * 38), Math.round(Math.sin(t * .6 + s) * 2)); X.globalAlpha = 1; }
// sombra: cabeza redonda, ojos encendidos y bajos que se deshacen en la niebla
const wraith = (v, f) => memo(['wr', v, f].join(), () => {
  const W = 44, H = 62, p = new Pix(W, H), cx = 21, c = ['#1c1238', '#2e1f56', '#46327a', '#7a5cb0'].map(C), r = [14, 12, 16][v], ey = 9 + r;
  for (let y = 4; y < H; y++) { const dn = Math.max(0, y - 4 - r), q = dn ? r + Math.sin(dn * .2 + f * 1.6 + v) * 1.4 * Math.min(1, dn / 8) + dn * .09 : Math.sqrt(Math.max(0, r * r - Math.pow(4 + r - y, 2))), ox = Math.sin(dn * .09 + f * .8) * dn * .06; for (let x = Math.ceil(cx - q); x <= cx + q; x++) { const u = (x - cx) / q; p.set(x + ox, y, c[y < 6 || u < -.8 ? 3 : u < -.42 + Math.sin(y * .3) * .06 ? 2 : u > .5 + Math.sin(y * .24) * .08 ? 0 : 1]); } }
  p.outline(C('#120a26')); for (let y = 24; y < H; y++) for (let x = 0; x < W; x++) if ((y - 24) / (H - 26) + Math.sin(x * .55 + f * 1.6) * .13 > .3 + bay(x, y) * .62) p.set(x, y, 0);
  for (const s of [-1, 1]) { const x = cx + s * r * .42; p.ell(x, ey - 3, 3, 4, '#c8a0f0', 1); p.ell(x, ey - 3, 2, 3, '#fff4ff', 1); p.rect(Math.round(x) + 1, ey - 3, 1, 2, '#3a1f5e'); } return p.cv();
});
function shades(t, L) { for (const [i, x, y, v] of L) { const bx = Math.round(x + Math.sin(t * .5 + i * 2) * 5), by = Math.round(y + Math.sin(t * .9 + i * 1.7) * 3); X.globalCompositeOperation = 'lighter'; X.globalAlpha = .28; X.drawImage(lightSprite(26, '#8a50d0'), bx - 5, by - 6); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over'; X.drawImage(wraith(v, Math.floor(t * 3 + i) & 3), bx, by); } }
// la Bruma, hecha un ovillo de niebla; open: despierta
const brumaPix = open => memo('bruma' + open, () => {
  const p = new Pix(210, 104), cs = ['#f4ecff', '#c4b0ec', '#9278c8'].map(C), dk = C('#5c4698'), b = 98;
  puffs(p, [[22, 84, 10], [34, 88, 12], [50, 90, 13]], cs, b); puffs(p, [[70, 66, 26], [98, 54, 32], [126, 58, 30], [150, 72, 25], [58, 82, 18], [168, 86, 14]], cs, b);
  for (const [x, y] of [[84, 40], [106, 34], [128, 42]]) { p.line(x, y, x + 5, y + 4, dk); p.line(x + 5, y + 4, x + 11, y + 1, dk); }
  p.poly([[128, 62], [122, 38], [140, 52]], cs[1]); p.poly([[168, 58], [184, 40], [180, 64]], cs[1]); p.line(122, 38, 129, 58, cs[0], 2); p.line(184, 40, 171, 56, cs[0], 2);
  puffs(p, [[152, 76, 25], [140, 82, 18], [168, 82, 17]], cs, b); puffs(p, [[178, 94, 8], [160, 96, 9], [118, 95, 10], [104, 96, 8]], cs, b);
  for (const x of [143, 165]) if (open) { p.ell(x, 76, 5, 6, '#ffffff', 1); p.ell(x + 1, 77, 3, 4, '#ff6ac0', 1); p.rect(x, 74, 2, 2, '#ffffff'); } else { p.line(x - 5, 77, x - 2, 80, dk, 2); p.line(x - 2, 80, x + 2, 80, dk, 2); p.line(x + 2, 80, x + 5, 77, dk, 2); }
  p.rect(153, 84, 3, 2, dk); for (const x of [135, 171]) p.rect(x, 85, 5, 2, '#f0a8d8'); return p.cv();
});

const SCN = {
  faro(t) { const { w, h, lx } = coastG(); coast('luz', t); grove('luz', 'near', 'mid', lx - 130); fireflies(t, 14, 0, w, h * .7, h); },
  dormida(t) { // la niebla duerme en el fondo del valle
    const w = VW, h = VH - SLT - SLB, hz = h * .56 | 0, lx = Math.round(w * .8), cx = Math.round(w * .46); X.drawImage(layer('dsky', p => {
      grad(p, 0, h, ['#0e1238', '#16205a', '#22387e', '#35589e', '#5c86bc', '#8cb0d4']); stars(p, hz * .8, 150, 4); moon(p, w * .18 | 0, h * .22 | 0, 13, '#8ab0e8'); cloud(p, w * .4, h * .16, 6, 9, ['#5a7ab4', '#3a5a9a', '#2c4884']); cloud(p, w * .95, h * .36, 3, 10, ['#5a7ab4', '#3a5a9a', '#2c4884']);
      const hills = (y0, a, f, s, c, tr) => { for (let x = 0; x < w; x++) { const y = Math.round(y0 - noise1(x / f, s, 2) * a - Math.pow(Math.abs(x / w - .46) * 2, 2) * a * .9); for (let j = y; j < h; j++) p.set(x, j, j < y + 2 ? sh(c, .18) : c); if (tr && x % tr === 0) { const q = 5 + hash(x, s) * 6 | 0; for (let j = 0; j < q; j++) p.rect(x - (j >> 1), y - q + j + 2, 1 + (j >> 1) * 2, 1, j % 3 ? c : sh(c, .1)); } } };
      hills(hz + 4, 26, 60, 1, C('#3a5c9c'), 0); hills(hz + 16, 30, 42, 5, C('#2a4884'), 5); p.poly([[lx - 3, hz - 48], [lx + 4, hz - 48], [lx + 9, hz + 30], [lx - 8, hz + 30]], '#8894c4'); for (let j = 0; j < 3; j++) p.rect(lx - 4 - (j > 1 ? 1 : 0), hz - 42 + j * 16, 9 + (j > 1 ? 2 : 0), 8, '#7a4a80'); p.rect(lx - 5, hz - 49, 12, 2, '#2a2c5c'); p.rect(lx - 2, hz - 56, 6, 7, '#fff0b0'); p.poly([[lx - 4, hz - 56], [lx + 1, hz - 62], [lx + 6, hz - 56]], '#8a3a5c'); hills(hz + 26, 22, 34, 9, C('#1e3868'), 6);
    }), 0, 0); twinkle(t, hz * .6, 24); beams(t, lx + 1, hz - 53, .9, .55); X.globalCompositeOperation = 'lighter'; X.drawImage(lightSprite(18, '#ffb850'), lx - 17, hz - 71); X.globalCompositeOperation = 'source-over';
    fog('d1', 'b', t, hz + 34, 3, 14, .75, .12); const br = Math.round(Math.sin(t * 1.2) * 1.5), im = brumaPix(0); X.globalCompositeOperation = 'lighter'; X.globalAlpha = .4; X.drawImage(lightSprite(100, '#6a78d8'), cx - 100, h - 164); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over'; X.drawImage(im, cx - 105, h - 116 - br, 210, 104 + br); fog('d2', 'b', t, h - 13, 7, 12, 1, .17, .6);
    X.drawImage(layer('dfront', (p, W2, H2) => over(p.cv(), g => { for (const s of [0, 1]) for (let i = 0; i < 4; i++) treeT(g, i % 2 ? 'mid' : 'near', ['pine', 'teal', 'pine', 'oak'][i], s ? W2 + 8 - i * 27 : -8 + i * 27, H2 + 4 + i * 17); })), 0, 0); fireflies(t, 10, w * .2, w * .8, h * .5, h * .8, '#c8e0ff');
    for (let i = 0; i < 3; i++) { const q = (t * .35 + i / 3) % 1; X.globalAlpha = Math.sin(q * Math.PI) * .9; T('z', cx + 76 + q * 22 + Math.sin(q * 9) * 3, h - 62 - q * 34, '#eef0ff', { sc: i % 2 ? 2 : 1 }); } X.globalAlpha = 1;
  },
  apagon(t) { const { w, h, lx, ty } = coastG(); coast('oscuro', t); for (let i = 0; i < 7; i++) { const q = (t * .16 + i / 7) % 1; X.globalAlpha = (1 - q) * .55; X.fillStyle = '#b8a8d0'; const r = 2 + q * 6 | 0; X.fillRect(lx - r / 2 + Math.sin(q * 6 + i) * 5 + q * 18 | 0, ty + 2 - q * 38 | 0, r, r - 1); } X.globalAlpha = 1; fog('a1', 'v', t, h * .83, 2, 11, .5, .13, .7); grove('osc', 'dark', 'darkmid', lx - 130); fog('a2', 'v', t, h + 2, 5, 13, .7, .2, .7);
    // el farol que se quedó en el camino
    const s = lantern(0); X.drawImage(s, lx + 24, h - 25); X.globalCompositeOperation = 'lighter'; X.globalAlpha = .55 + .2 * Math.sin(t * 7) * Math.sin(t * 3); X.drawImage(lightSprite(24, '#ff9a40'), lx + 9, h - 37); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over'; },
  sombras(t) { const { w, h, lx } = coastG(); coast('oscuro', t); fog('s1', 'v', t, h * .72, 2, 15, .55, .13); shades(t, [[0, w * .3, h * .4, 1], [1, w * .52, h * .47, 1], [2, w * .89, h * .4, 1]]); fog('s2', 'v', t, h * .86, 8, 13, .7, .18); grove('osc', 'dark', 'darkmid', lx - 130); shades(t, [[3, w * .07, h * .5, 2], [4, w * .4, h * .58, 0], [5, w * .77, h * .6, 2]]); fog('s3', 'v', t, h - 5, 5, 13, .85, .22, .8); },
  carta(t) {
    const w = VW, h = VH - SLT - SLB, cx = w >> 1, lx = cx + 104, ly = h * .5 | 0; X.drawImage(layer('carta', p => {
      const wd = ['#4c2a30', '#6a3c36', '#86503c', '#a06846'].map(C); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const r = Math.floor((y + 8) / 27), j = (y + 8) % 27, jx = (x + hash(r, 3) * 170 | 0) % 170, n = noise(x / 34 + r * 9, j / 2.6, r); p.set(x, y, j === 0 || jx === 0 ? wd[0] : j === 1 || jx === 1 ? wd[3] : j === 26 ? wd[1] : n > .66 ? wd[1] : n < .3 ? wd[3] : wd[2]); }
      for (const [x, y] of [[.12, .3], [.36, .86], [.9, .82], [.62, .1]]) { p.ell(x * w, y * h, 5, 3, wd[1], 1); p.ell(x * w, y * h, 3, 1.5, wd[0], 1); }
      const sd = new Pix(w, h), S = f => { const q = new Pix(w, h); f(q); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (q.get(x, y)) { const i = (y + 4) * w + x - 3; if (x > 3 && y + 4 < h) p.d[i] = mix(p.d[i], '#1c0c20', .5); } p.blit(q, 0, 0); }, sk = (q, x, y, W, H, k, f) => { for (let v = -20; v < H + 20; v++) for (let u = -20; u < W + 20; u++) { const j = Math.round(v - u * k), i = Math.round(u + v * k), c = i >= 0 && j >= 0 && i < W && j < H && f(i, j); if (c) q.set(x + u, y + v, c); } };
      const ex = cx - 128, ey = h * .5 | 0; S(q => { sk(q, ex, ey, 92, 58, -.12, (i, j) => { const f = Math.abs(i - 46) * .72, e = i === 0 || j === 0 || i === 91 || j === 57; return e ? '#a87c5c' : j < 36 - f && j < 36 ? Math.abs(j - (35 - f)) < 1.2 ? '#b48c68' : '#ecd0a4' : Math.abs(j - (24 + Math.abs(46 - i) * -.1 + Math.abs(i - 46) * .6)) < .6 ? '#c8a078' : '#dcbc90'; }); q.ell(ex + 50, ey + 28, 7, 7, '#8c2038', 1); q.ell(ex + 49, ey + 27, 6, 6, '#c43850'); q.rect(ex + 48, ey + 23, 2, 8, '#f08890'); q.rect(ex + 45, ey + 26, 8, 2, '#f08890'); });
      const px = cx - 58, py = Math.max(6, (h - 146) / 2 | 0); S(q => sk(q, px, py, 118, 138, .05, (i, j) => { const e = (j === 0 || j === 137) && hash(i >> 1, j) < .3 || (i === 0 || i === 117) && hash(j >> 1, i) < .3; if (e) return 0; const fo = j % 46; let c = fo === 0 && j ? '#dcc098' : fo === 1 && j ? '#fffbee' : j > 92 ? '#f6e4c0' : j > 46 ? '#fcf0d4' : '#f8e8c8'; if (i < 2 || j < 2 || i > 115 || j > 135) c = '#e4c89c'; if (noise(i / 12, j / 12, 5) > .74) c = mix(c, '#dcb888', .3); return c; }));
      const ink = '#5c4468', wr = (x, y, n, s) => { let i = x; while (i < x + n) { const l = 4 + hash(i, s) * 11 | 0; for (let a = 0; a < l && i + a < x + n; a++) { const v = (a + s) % 3; p.set(px + i + a, py + y + (i * .05 | 0) - (v === 1 ? 1 : 0), ink); if (hash(i + a, s, 2) < .2) p.rect(px + i + a, py + y + (i * .05 | 0) - 3, 1, 3, ink); if (hash(i + a, s, 7) < .09) p.rect(px + i + a, py + y + (i * .05 | 0), 1, 3, ink); } i += l + 3; } };
      wr(12, 16, 40, 1); for (let i = 0; i < 9; i++) wr(12 + (i % 4 ? 0 : 6), 29 + i * 9, i === 3 || i === 8 ? 50 : 88 - hash(i, 9) * 14, i + 3); const v2 = lantern(1); wr(18, 122, 26, 21);
      // firma con flor de violeta y un caramelo
      p.line(px + 12, py + 127, px + 46, py + 126, ink); const vio = (x, y) => { for (const [a, b] of [[-3, -1], [3, -1], [-2, 3], [2, 3], [0, -4]]) p.ell(x + a, y + b, 2, 2, '#9a6ae0'); p.rect(x - 1, y, 2, 2, '#ffe06a'); }; p.line(px + 66, py + 142, px + 88, py + 118, '#4a8a5a', 2); p.line(px + 76, py + 131, px + 70, py + 122, '#3c7450', 2); vio(px + 90, py + 114); vio(px + 80, py + 121); vio(px + 98, py + 122); vio(px + 69, py + 118);
      S(q => { const x = cx - 100, y = Math.max(24, h * .24 | 0); disc(q, x, y, 21, '#7c94b8'); disc(q, x, y, 19, '#c4d8ec'); disc(q, x + 1, y + 1, 14, '#94acd0'); disc(q, x, y, 13, '#5c3048'); disc(q, x, y, 12, '#e8eef8'); disc(q, x, y, 10, '#8c4a34'); disc(q, x + 1, y + 2, 8, '#a8603c'); q.rect(x - 5, y - 5, 5, 1, '#e0a070'); q.obox(x + 12, y - 3, 9, 6, '#e8eef8'); });
      for (const [x, y, c] of [[lx - 20, h * .84, '#b478e8'], [lx + 14, h * .9, '#f088b0']]) S(q => { q.poly([[x - 11, y - 4], [x - 4, y], [x - 11, y + 5]], sh(c, .3)); q.poly([[x + 11, y - 4], [x + 4, y], [x + 11, y + 5]], sh(c, .1)); q.ell(x, y, 5, 4, c); q.rect(x - 2, y - 2, 2, 1, '#ffffff'); });
      glow(p, lx, ly, w * .6, '#ffb050', .3); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const d = Math.hypot((x - lx + 50) / w, (y - ly) / h * .55) * 1.7 - .42, i = y * w + x, a = Math.floor(clamp(d, 0, .8) * 8 + bay(x, y)) / 8; if (a > 0) p.d[i] = mix(p.d[i], '#160a26', a); }
      return over(p.cv(), g => { g.fillStyle = 'rgba(20,8,28,.45)'; g.fillRect(lx - 24, ly + 34, 46, 8); g.fillRect(lx - 18, ly + 42, 34, 3); g.drawImage(v2, lx - 24, ly - 46); });
    }), 0, 0);
    const fl = Math.sin(t * 9) * .5 + Math.sin(t * 5.3) * .5; X.globalCompositeOperation = 'lighter'; X.globalAlpha = .42 + fl * .05; X.drawImage(lightSprite(96, '#ff9030'), lx - 96, ly - 92); X.globalAlpha = .3; X.drawImage(lightSprite(28, '#ff8a10'), lx - 28, ly - 24); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over';
    const tp = fl > .2 ? 1 : 0; for (const [c, W2] of [['#ff8a28', [1, 1, 3, 3, 5, 5, 7, 7, 9, 9, 9, 9, 7, 5]], ['#ffd458', [0, 0, 0, 1, 1, 3, 3, 5, 5, 7, 7, 5, 5, 3]], ['#fffbe0', [0, 0, 0, 0, 0, 0, 1, 1, 3, 3, 3, 3, 3, 1]]]) W2.forEach((q, i) => { if (q) F(lx - (q >> 1) + (i < 5 ? tp : 0), ly + i - 1 - (i < 3 ? tp : 0), q, 1, c); }); for (let i = 0; i < 10; i++) { const q = (t * .07 + hash(i, 1)) % 1; X.globalAlpha = Math.sin(q * Math.PI) * .5; F(lx - 90 + hash(i, 2) * 170 + Math.sin(t * .5 + i) * 6, h * (1 - q), 1, 1, '#ffe8b0'); } X.globalAlpha = 1;
  },
  camino(t) {
    const w = VW, h = VH - SLT - SLB, cx = w >> 1, gy = h * .7 | 0; X.drawImage(layer('wsky', p => { grad(p, 0, gy, ['#141a48', '#1e2a62', '#30427e', '#4a5e98', '#6c80b4']); stars(p, h * .3, 60, 7); moon(p, w * .74 | 0, h * .17 | 0, 12, '#a8b8e8'); return over(p.cv(), g => { for (let i = 0; i < w / 34 + 1; i++) treeT(g, 'w1', i % 3 ? 'pine' : 'oak', i * 34 + hash(i, 1) * 10, gy - 20 + hash(i, 2) * 8); }); }), 0, 0);
    fog('c1', 'b', t, gy - 22, 3, 13, .45, .1); X.drawImage(layer('w2', p => over(p.cv(), g => { for (let i = 0; i < w / 44 + 1; i++) treeT(g, 'w2', ['pine', 'teal', 'oak'][i % 3], i * 44 + hash(i, 3) * 12, gy - 6 + hash(i, 4) * 6); })), 0, 0); fog('c2', 'b', t, gy - 8, 9, 11, .5, .15);
    // ojos entre los árboles
    for (const [i, x, y] of [[0, w * .12, gy - 34], [1, w * .71, gy - 26], [2, w * .3, gy - 34]]) if (Math.sin(t * .8 + i * 2) > -.2 && (t * 1.3 + i) % 4 > .15) { F(x, y, 2, 3, '#f0dcff'); F(x + 6, y, 2, 3, '#f0dcff'); }
    X.drawImage(layer('w3', p => { const G0 = ['#12304a', '#1b4458', '#275c66', '#3c7c78'].map(C), D0 = ['#3a345e', '#4a4270', '#5e5486'].map(C), r0 = gy + 13, r1 = Math.min(h - 13, gy + 48); for (let y = gy - 4; y < h; y++) for (let x = 0; x < w; x++) { const e0 = r0 + noise1(x / 13, 1, 1) * 4 + [0, 1, 2, 1][x & 3], e1 = r1 + noise1(x / 15, 4, 1) * 4 - [0, 1, 2, 1][x & 3], n = noise(x / 16, y / 6, 4); if (y < gy - noise1(x / 9, 3, 3) * 4) continue; if (y > e0 && y < e1) { const rut = Math.abs(y - r0 - 13) < 1.5 || Math.abs(y - r1 + 7) < 1.5; p.set(x, y, D0[rut ? 0 : n > .64 ? 2 : y < e0 + 2 ? 0 : 1]); } else p.set(x, y, G0[Math.abs(y - e0) < 1.5 || Math.abs(y - e1) < 1.5 ? 3 : n > .64 ? 2 : n < .34 ? 0 : 1]); }
      return over(p.cv(), g => { for (const [i, x] of [[0, .02], [1, .2], [2, .93], [3, .79]]) treeT(g, 'w3', ['pine', 'oak', 'teal', 'pine'][i], x * w, gy + 8 + (i & 1) * 3); for (const [t2, o, x, d] of [['fern', { v: 0 }, .11, 11], ['flowers', { v: 0 }, .29, 10], ['bush', { b: 1 }, .97, 14], ['weed', { v: 1 }, .86, 13], ['rock', { v: 1 }, .61, 9]]) objT(g, 'near', t2, o, x * w, gy + d); }); }), 0, 0);
    const y = gy + 32, wx = cx - 92; X.globalAlpha = .4; F(wx + 6, y - 3, 92, 5, '#120c26'); F(wx + 104, y - 3, 44, 4, '#120c26'); F(cx + 82, y + 5, 16, 3, '#120c26'); X.globalAlpha = 1; X.drawImage(tone(wagonPix(), 'road', 'wagon'), wx, y - 63); X.drawImage(tone(horsePix(Math.sin(t * 1.4) > .6 ? 1 : 0), 'road', 'horse' + (Math.sin(t * 1.4) > .6 ? 1 : 0)), wx + 98, y - 45);
    const L = P().look, ch = tone(charSprite(L, 2, 0), 'lamp', 'ch' + JSON.stringify(L)); const f = .5 + .05 * Math.sin(t * 8); X.globalCompositeOperation = 'lighter'; X.globalAlpha = f; X.drawImage(lightSprite(62, '#ff9a40'), cx + 40, y - 66); X.globalAlpha = f * .8; X.drawImage(lightSprite(30, '#ffa850'), wx + 54, y - 72); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over'; X.drawImage(ch, cx + 78, y - 26); X.drawImage(lantern(0), cx + 96, y - 12);
    fog('c3', 'b', t, h + 1, 5, 12, .6, .21, .8); X.drawImage(layer('w4', p => over(p.cv(), g => { treeT(g, 'near', 'pine', -4, h + 30); treeT(g, 'near', 'teal', w + 2, h + 34); objT(g, 'near', 'fern', { v: 1 }, 44, h + 5); objT(g, 'near', 'bush', { b: 0 }, w - 50, h + 9); })), 0, 0); fireflies(t, 9, 0, w, gy - 30, h);
  },
  alba(t) { const { w, h, lx } = coastG(); coast('alba', t); if (G.sl.k !== 'corazon') { X.globalAlpha = .8; X.drawImage(layer('albab', p => { puffs(p, [[lx - 50, h - 6, 11], [lx - 36, h - 3, 13], [lx - 18, h - 1, 13], [lx + 2, h - 1, 14], [lx + 24, h - 2, 13], [lx + 42, h - 5, 11]], ['#fff6f0', '#f4d4e8', '#d8b0dc']); }), 0, Math.round(Math.sin(t) * 1.5)); X.globalAlpha = 1; } grove('alba', 'dawn', 'dawnmid', lx - 130, ['sakura', 'oak', 'teal', 'sakura', 'oak', 'pine', 'sakura']); for (let i = 0; i < 16; i++) { const q = (t * .05 + hash(i, 1)) % 1; F(hash(i, 2) * w + q * 90 + Math.sin(t + i) * 5, q * h, 2, 1, i & 1 ? '#ffc8d8' : '#fff0f0'); } },
  corazon(t) {
    const w = VW, h = VH - SLT - SLB, cx = w >> 1, gy = h - 24; X.drawImage(layer('cor', p => { grad(p, 0, h, ['#120a28', '#22123e', '#3a1c58', '#5a2c74', '#7c408c']); glow(p, cx, h * .62, h * .95, '#ff80c8', .45); for (let x = 0; x < w; x++) { const a = 12 + noise1(x / 14, 1, 1) * 26 + Math.pow(Math.abs(x - cx) / cx, 2) * 34 | 0; for (let j = 0; j < a; j++) p.set(x, j, j > a - 2 ? '#4a2a68' : noise(x / 8, j / 6, 3) > .6 ? '#201038' : '#180c2c'); const b = gy - noise1(x / 11, 2, 2) * 3 - Math.pow(Math.max(0, Math.abs(x - cx) / cx - .5), 2) * 120 | 0; for (let j = b; j < h; j++) p.set(x, j, j < b + 2 ? '#a868a8' : noise(x / 8, j / 5, 4) > .6 ? '#4c2a64' : '#3a1e52'); } }), 0, 0);
    // en el final triste la Bruma ya no está
    const viva = G.sl.k !== 'corazon'; if (viva) fog('k1', 'p', t, gy - 8, 4, 12, .4, .12); if (viva) X.drawImage(brumaPix(1), cx - 150, gy - 94 + Math.round(Math.sin(t) * 1.5)); X.drawImage(tone(charSprite(P().look, 2, 0), 'cave', 'k' + JSON.stringify(P().look)), cx + 34, gy - 25); X.drawImage(lantern(0), cx + 62, gy - 6); X.drawImage(tone(charSprite(PEOPLE.elia.look, 3, 0), 'cave', 'elia'), cx + 82, gy - 25); X.globalCompositeOperation = 'lighter'; X.globalAlpha = .6 + .06 * Math.sin(t * 6); X.drawImage(lightSprite(70, '#ff9a60'), cx - 2, gy - 68); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over'; if (viva) fireflies(t, 22, 0, w, h * .2, h * .9, '#ff9ad8');
  },
  final(t) {
    const w = VW, h = VH - SLT - SLB, cx = w >> 1, gy = h * .62 | 0; X.drawImage(layer('fin', p => {
      grad(p, 0, gy, ['#5ab4f0', '#80ccf8', '#acE4fc', '#dcf8f4']); for (const [x, y, s, z] of [[.18, .22, 2, 13], [.56, .15, 5, 10], [.88, .28, 8, 14]]) cloud(p, x * w, y * h, s, z, ['#ffffff', '#e8f4ff', '#c4dcf4']); for (const [y0, a, f, s, c] of [[gy - 4, 26, 50, 1, '#9cd4d4'], [gy, 18, 34, 5, '#74c4a4']]) for (let x = 0; x < w; x++) { const y = y0 - noise1(x / f, s, 2) * a | 0; for (let j = y; j < h; j++) p.set(x, j, j < y + 2 ? sh(c, .3) : c); }
      for (let y = gy; y < h; y++) for (let x = 0; x < w; x++) { const n = noise(x / 22, y / 9, 3); p.set(x, y, y < gy + 2 ? '#a8f8c8' : n > .62 ? '#74dca4' : hash(x, y, 2) < .012 ? '#4cbc8c' : '#80f0b4'); } for (let x = 0; x < w; x++) for (let j = 0; j < 17; j++) { const y = gy + 28 + j + (noise1(x / 12, 1, 6) * 3 | 0); p.set(x, y, j < 1 || j > 15 ? '#4cbc8c' : hash(x >> 1, j, 4) < .05 ? '#c88c68' : '#e8b088'); }
      return over(p.cv(), g => { const D = (s, x, y) => g.drawImage(s, Math.round(x - s.width / 2), Math.round(y - s.height)), hs = bldSprite('house', 0, 1); for (const [k, x] of [['sakura', .05], ['oak', .15], ['teal', .68], ['sakura', .79], ['oak', .91], ['sakura', .99]]) D(treeSprite(k, 0, 3, false), x * w, gy + 14 + (x * 90 % 3 | 0) * 4); D(hs, cx - 60, gy + 24); for (const [t2, o, x, d] of [['flowers', { v: 9 }, .28, 24], ['flowers', { v: 2 }, .55, 22], ['lamp', { on: 1 }, .5, 27], ['well', {}, .6, 22], ['bush', { b: 1 }, .73, 24], ['flowers', { v: 8 }, .2, 58], ['flowers', { v: 10 }, .82, 60], ['fern', { v: 0 }, .07, 60]]) D(OS[t2]({ sea: 0, ...o }).cv(), x * w, gy + d); });
    }), 0, 0);
    const A = Object.values(NPCS), n = A.length; A.forEach((N, i) => { const x = cx - (n * 24 >> 1) + i * 24 + (i >= n / 2 ? 28 : -28), y = gy + 46 + (i & 1) * 5; X.globalAlpha = .22; F(x - 8, y - 3, 16, 4, '#205048'); X.globalAlpha = 1; X.drawImage(charSprite(N.look, i < n / 2 ? 2 : 3, 0), x - 13, y - 33 - (Math.sin(t * 4 + i * 1.9) > .75 ? 2 : 0)); });
    X.globalAlpha = .22; F(cx - 24, gy + 49, 48, 4, '#205048'); X.globalAlpha = 1; X.drawImage(charSprite(P().look, 0, 0), cx - 26, gy + 19); X.drawImage(charSprite(PEOPLE.elia.look, 0, 0), cx, gy + 19); for (let i = 0; i < 18; i++) { const q = (t * .06 + hash(i, 1)) % 1; F(hash(i, 2) * w * 1.2 - q * 70, q * h, 2, 2, i & 1 ? '#ffb0cc' : '#ffe0e8'); }
  },
};

/* ---- farol, carro y caballo ---- */
const lantern = big => memo('lant' + big, () => {
  if (!big) { const p = new Pix(11, 16); p.rect(3, 1, 5, 1, '#8a7060'); p.rect(3, 2, 1, 2, '#8a7060'); p.rect(7, 2, 1, 2, '#8a7060'); p.rect(2, 4, 7, 2, '#a88860'); p.rect(2, 6, 7, 6, '#ffd870'); p.rect(4, 7, 3, 4, '#fff8d0'); p.rect(1, 12, 9, 2, '#7a6050'); return p.outline().cv(); }
  const p = new Pix(48, 86), m = '#8c6a54', l = '#d8a878', d = '#5a3c40'; for (let a = 0; a <= 32; a++) { const u = Math.PI * a / 32; p.rect(23 + Math.cos(u) * 15, 20 - Math.sin(u) * 17, 2, 2, a > 18 ? l : m); }
  p.rect(21, 9, 6, 6, m); p.poly([[24, 13], [36, 25], [12, 25]], m); p.poly([[23, 14], [22, 25], [12, 25]], l); p.obox(9, 25, 30, 6, m); p.rect(12, 31, 24, 36, '#ffbc50'); for (let y = 31; y < 67; y++) for (let x = 12; x < 36; x++) { const q = Math.hypot(x - 23.5, (y - 51) * .75) / 17; p.set(x, y, q < .35 + bay(x, y) * .1 ? '#fff0a8' : q < .68 + bay(x, y) * .15 ? '#ffd46c' : '#f8a040'); }
  for (const x of [10, 23, 36]) { p.rect(x, 31, 2, 36, x === 23 ? m : d); p.rect(x, 31, 1, 36, x === 36 ? m : l); } p.rect(23, 31, 2, 36, '#ffe08a'); p.rect(12, 47, 24, 1, '#c87c40'); p.rect(14, 34, 2, 10, '#fff8dc'); p.rect(17, 34, 1, 5, '#fff8dc'); p.rect(20, 63, 8, 4, d); p.obox(8, 67, 32, 6, m); p.obox(5, 72, 38, 8, sh(m, -.12)); p.rect(7, 73, 20, 1, l); p.rect(17, 75, 1, 3, l); p.rect(17, 75, 3, 1, l); p.rect(25, 75, 1, 3, l); p.rect(27, 75, 1, 3, l); return p.outline().cv();
});
const wagonPix = () => memo('wagonp', () => {
  const p = new Pix(100, 66), cv = ['#a89078', '#d0b898', '#f0dcbc', '#fff4dc'].map(C); p.line(86, 46, 99, 43, WD.c, 2);
  for (let x = 6; x < 82; x++) { const u = (x - 44) / 38, tp = 5 + Math.round(u * u * 5), rib = (x - 6) % 15; for (let y = tp; y < 37; y++) { const v = (y - tp) / (37 - tp); let i = v < .16 ? 3 : v < .55 ? 2 : v < .82 ? 1 : 0; if (rib === 0) i = Math.max(0, i - 2); else if (rib < 4 && i < 3) i++; else if (rib > 11 && i) i--; p.set(x, y, cv[i]); } }
  p.ell(78, 23, 5, 14, '#7c5a50', 1); p.ell(79, 24, 3, 12, '#3a2434', 1); planks(p, 4, 37, 80, 12, 4); p.rect(4, 37, 80, 1, WD.l); p.rect(4, 48, 80, 2, WD.d); for (const x of [4, 30, 56, 81]) { p.rect(x, 36, 3, 14, WD.b); p.rect(x, 36, 1, 14, WD.l); } p.rect(82, 34, 9, 3, WD.a); p.rect(84, 37, 3, 10, WD.c);
  p.rect(84, 12, 1, 6, WD.d); p.rect(80, 11, 6, 1, WD.d); p.rect(82, 18, 5, 7, '#ffe28a'); p.rect(81, 17, 7, 1, WD.d); p.rect(81, 25, 7, 1, WD.d); p.obox(9, 27, 16, 10, '#a87850'); p.rect(16, 27, 2, 10, '#e0b070');
  const wh = (cx, cy, r) => { const q = new Pix(100, 66); for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.hypot(x, y); if (d <= r + .2 && d > r - 3) q.set(cx + x, cy + y, d > r - 1.2 ? WD.d : y < 0 ? WD.l : WD.b); } for (let a = 0; a < 4; a++) { const u = a * Math.PI / 4 + .25; q.line(cx - Math.cos(u) * (r - 2), cy - Math.sin(u) * (r - 2), cx + Math.cos(u) * (r - 2), cy + Math.sin(u) * (r - 2), WD.a); } q.ell(cx, cy, 2, 2, WD.c, 1); q.set(cx, cy, WD.l); q.outline(); p.blit(q, 0, 0); }; wh(21, 52, 12); wh(69, 54, 10); return p.outline();
});
const horsePix = f => memo('horsep' + f, () => {
  const p = new Pix(58, 48), c = '#a8683c', d = '#7c4830', l = '#d09058', mn = '#4a2c30', hy = f ? 5 : 0;
  for (const [x, q, z] of [[13, 1, 0], [33, 1, 0], [8, 0, 1], [38, 0, 1]]) { const a = q ? d : c; p.rect(x, 26, 5, 9, a); p.rect(x + 1 - (x < 20 ? 1 : 0), 34, 3, 8, a); if (z) p.rect(x, 27, 1, 7, l); p.rect(x + (x < 20 ? 0 : 1), 41, 4, 3, '#f0dcc4'); p.rect(x + (x < 20 ? 0 : 1), 44, 5, 2, mn); }
  p.ell(12, 22, 8, 8, c); p.rect(12, 15, 26, 14, c); p.ell(37, 21, 7, 8, c); p.rect(12, 14, 24, 2, l); p.rect(13, 28, 25, 2, d); p.poly([[33, 16], [41, 5 + hy], [48, 9 + hy], [44, 25]], c); p.poly([[45, 5 + hy], [55, 13 + hy], [54, 17 + hy], [49, 17 + hy], [42, 12 + hy]], c); p.rect(51, 13 + hy, 4, 4, '#e8c0a0'); p.set(54, 14 + hy, OUT); p.rect(47, 9 + hy, 2, 2, OUT); p.set(47, 9 + hy, '#fff'); p.poly([[42, 6 + hy], [43, 1 + hy], [46, 6 + hy]], c);
  p.line(41, 4 + hy, 33, 16, mn, 4); p.line(40, 7 + hy, 34, 19, sh(mn, .16), 2); p.line(5, 18, 2, 32, mn, 4); p.line(5, 18, 3, 28, sh(mn, .16)); p.line(50, 10 + hy, 49, 16 + hy, '#c84858'); p.line(43, 11 + hy, 50, 13 + hy, '#c84858'); p.rect(19, 14, 9, 11, '#c84858'); p.rect(19, 14, 9, 1, '#f08890'); p.rect(19, 23, 9, 2, '#ffd070'); p.line(33, 15, 40, 26, WD.d, 2); return p.outline();
});
OS.carro = () => wagonPix(); FOOT.carro = [5, 1];

/* ---- marco: título, texto y paso de lámina ---- */
art = function (k, t) { X.save(); X.translate(0, SLT); (SCN[k] || SCN.faro)(t); X.restore(); };
slideWin = function () {
  const s = G.sl, L = SLIDES[s.k], l = L[s.i]; s.t += 1 / 60; const next = () => { s.i++; s.t = 0; if (s.i >= L.length) { G.sl = null; G.fade = 1.4; L.after && L.after(); } }; if (!l) return next(); art(l[0], G.t);
  const by = VH - SLB, a = 1 - s.t * 2, same = s.i && L[s.i - 1][0] === l[0]; if (a > 0 && !same) F(0, SLT, VW, by - SLT, `rgba(13,8,20,${Math.ceil(a * 6) / 6})`);
  for (const [y, q] of [[0, SLT], [by, SLB]]) F(0, y, VW, q, '#140c22'); for (const [y, d] of [[SLT - 1, -1], [by, 1]]) { F(0, y, VW, 1, '#e0a878'); F(0, y + d, VW, 1, '#7a4860'); F(0, y + d * 2, VW, 1, '#2c1a38'); }
  const txt = l[1].replace(/\{n\}/g, P().name).replace(/\{t\}/g, playTime()), n = Math.floor(s.t * 42), W2 = wrap(txt, Math.min(400, VW - 40)), y0 = by + 10 + Math.max(0, 3 - W2.length) * 5; let k = n; W2.forEach((q, i) => { T(q.slice(0, Math.max(0, k)), VW / 2 - textW(q) / 2, y0 + i * 12, '#fdf0dc', { sh: '#4a2c4c' }); k -= q.length + 1; });
  L.forEach((_, i) => { const x = Math.round(VW / 2 - L.length * 4 + i * 8); F(x, VH - 9, 4, 4, i === s.i ? '#ffd070' : i < s.i ? '#a87068' : '#3c2848'); }); if (n >= txt.length && G.t * 2 % 2 < 1.3) { const x = VW - 22, y = VH - 16; for (let i = 0; i < 4; i++) F(x - 4 + i, y + i, 8 - i * 2, 1, '#ffd070'); }
  if (btn(VW - 50, 2, 46, 14, 'Saltar')) { s.i = L.length; next(); return; } if ((mouse.click && !clicked) || just.e || just[' '] || just.Enter) { if (n < txt.length) s.t = 99; else next(); }
};
