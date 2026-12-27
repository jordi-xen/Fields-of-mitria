'use strict';
/* ===== Portada: el valle de noche visto desde la orilla. Capas a distintas distancias que se mueven con el ratón, reflejadas en el lago ===== */
{
  const PL = 'rgb(128,128,253)'; // píxeles que ya traen su luz: ni se iluminan ni resplandecen
  const planoDe = c => { const q = mk(c.width, c.height), g = q.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = PL; g.fillRect(0, 0, q.width, q.height); return q; };
  const hexa = v => '#' + [v & 255, v >> 8 & 255, v >> 16 & 255].map(q => q.toString(16).padStart(2, '0')).join('');
  const BA = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], banda = (cols, k, x, y) => { const f = clamp(k, 0, .999) * (cols.length - 1), i = Math.floor(f); return f - i > (BA[(y & 3) * 4 + (x & 3)] + .5) / 16 ? cols[i + 1] : cols[i]; };
  const cielo = (W, H) => memo('po_cielo' + W + ',' + H, () => {
    const p = new Pix(W, H), cols = ['#0c0f2e', '#121642', '#1b2058', '#2c2c70', '#47387f', '#6f4688', '#a45a86', '#d87f80'].map(C); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) p.d[y * W + x] = banda(cols, Math.pow(y / H, 1.15), x, y);
    for (let i = 0; i < W * .55; i++) { const x = hash(i, 1, 301) * W | 0, y = Math.pow(hash(i, 2, 301), 1.5) * H * .8 | 0, h = hash(i, 3, 301); p.set(x, y, h > .8 ? '#ffffff' : h > .5 ? '#b8c4f8' : '#7a80c0'); if (h > .96) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) p.set(x + a, y + b, '#8a98e0'); }
    for (let y = 0; y < H * .8; y++) for (let x = 0; x < W; x++) { const d = Math.abs(y - (H * .62 - x * .32) - Math.sin(x * .02) * 9), n = noise(x / 22, y / 16, 303); if (d < 34 && n * (1 - d / 34) > .36 && BA[(y & 3) * 4 + (x & 3)] < 5) p.set(x, y, n > .7 ? '#5a5cae' : '#3a3f8c'); } // vía láctea
    return p.cv();
  });
  const luna = () => memo('po_luna', () => { const p = new Pix(46, 46); p.ell(22, 22, 20, 20, '#fff4d0', 1); for (let y = 0; y < 46; y++) for (let x = 0; x < 46; x++) if (p.get(x, y)) { const n = noise(x / 7, y / 7, 305), d = Math.hypot(x - 17, y - 17) / 26; p.set(x, y, d > .86 ? '#dcc6b8' : n > .62 ? '#ecd8b4' : n > .5 ? '#f8e8c0' : '#fff6da'); } return p.cv(); });
  /* sierra: perfil quebrado, cara iluminada por la luna y falda que se pierde en la niebla */
  const sierra = (k, W, H, alto, cols, nieve) => memo('po_s' + [k, W, H].join(), () => {
    const p = new Pix(W, H), Y = x => H - alto * (.35 + .65 * (Math.abs(noise1(x / 70, k, 310) * 2 - 1) * .55 + noise1(x / 28, k, 311) * .3 + noise1(x / 9, k, 312) * .15)); for (let x = 0; x < W; x++) { const y0 = Math.floor(Y(x)), m = Y(x + 4) - Y(x - 4); for (let y = y0; y < H; y++) { const d = (y - y0) / alto, l = m > 0 ? 0 : 1, q = noise1(x / 5 + y / 7, y / 11, 313 + k); let c = banda(cols.slice(l, l + 4), clamp(d * 1.25 + (q - .5) * .25, 0, 1), x, y); if (nieve && d < .16 + q * .16 && y0 < H - alto * .55) c = C(l ? '#b8bce8' : '#7c80c0'); p.set(x, y, c); } } return p.cv();
  });
  LUX.sierra = sierra;
  const loma = (k, W, H, f) => memo('po_l' + [k, W, H].join(), () => { const p = new Pix(W, H), g = PALS[0]; for (let x = 0; x < W; x++) { const y0 = Math.round(f(x)); for (let y = y0; y < H; y++) { const h = hash(x, y >> 1, 320 + k), n = noise(x / 13, y / 7, 321 + k); p.set(x, y, y - y0 < 1 ? g.tuft : h > .93 ? g.tuft : n > .56 ? g.e1 : g.g2); } if (hash(x, 5, 322) < .3) for (let j = 1; j < 2 + hash(x, 6, 322) * 3; j++) p.set(x, y0 - j, g.e1); } return p.cv(); });
  const juncos = (n, s) => memo('po_j' + n + s, () => { const p = new Pix(90, 74); for (let i = 0; i < n; i++) { const x = 8 + hash(i, s, 330) * 74, h = 26 + hash(i, s, 331) * 42, q = (hash(i, s, 332) - .5) * 20; for (let j = 0; j < h; j++) { const u = x + q * Math.pow(j / h, 2); p.rect(u, 73 - j, j < h * .6 ? 2 : 1, 1, j > h * .75 ? '#3f7a62' : '#27564c'); } if (i % 3 === 0) p.rect(x + q - 1, 73 - h - 6, 3, 9, '#8a5a3c'); } return p.cv(); });
  const muelle = () => memo('po_m', () => { const p = new Pix(150, 44); for (let i = 0; i < 9; i++) p.obox(i * 16, 6 + (i & 1), 17, 9, i % 3 ? '#a8714a' : '#94603e'); p.rect(0, 15, 148, 4, '#5a3428'); for (const x of [6, 58, 112, 138]) { p.obox(x, 0, 8, 42, '#7a4a34'); p.rect(x + 1, 1, 6, 2, '#c89468'); } return p.cv(); });
  LUX.farolS = (v = 0) => memo('po_f' + v, () => { const [a, b, c] = [['#f89238', '#ffd070', '#d85a30'], ['#f07858', '#ffc090', '#c84450'], ['#ffd45a', '#fff6b8', '#f09a3a'], ['#b8a0ff', '#ecdcff', '#8060d8']][v], p = new Pix(11, 13); p.ell(5, 5, 4, 5, a, 1); p.rect(3, 2, 4, 7, b); p.rect(4, 3, 2, 5, '#fffdf0'); p.rect(2, 10, 7, 1, c); p.rect(1, 4, 1, 3, c); p.rect(9, 4, 1, 3, c); p.set(5, 12, '#ffd070'); return p.cv(); });
  /* dibuja algo con brillo propio en los dos lienzos */
  LUX.brilla = function (s, x, y, w = s.width, h = s.height) { this.cur = { o: { t: '' }, s, luz: 1 }; X.drawImage(s, Math.round(x), Math.round(y), Math.round(w), Math.round(h)); this.cur = null; };
  LUX.punto = function (x, y, w, h, col, z = 3) { X.fillStyle = col; X.fillRect(x | 0, y | 0, w, h); if (X === this.X2) { X.n.globalAlpha = 1; X.n.fillStyle = `rgb(128,128,${128 + z})`; X.n.fillRect(x | 0, y | 0, w, h); } };

  LUX.portada = function () {
    const W = VW, H = VH, t = G.t, g0 = { night: G.night, min: G.min, weather: G.weather, lights: G.lights, sea: G.sea }, y0 = Math.round(H * .675); Object.assign(G, { night: 1, min: 1300, weather: 'sun', lights: [], sea: 0 });
    this.mx = lerp(this.mx || 0, clamp(mouse.x / W - .5, -.5, .5), .05); const mx = this.mx, M = Math.round(W * .15), pl = (c, k, y, x = 0) => { const X0 = Math.round(x - M - mx * k); X.a.drawImage(c, X0, y); X.n.drawImage(memo2P(c), X0, y); };
    this.abre(); try {
      const a = X.a, n = X.n, ex = this.extra; ex.length = 0; a.drawImage(cielo(W, y0), 0, 0); n.globalAlpha = 1; n.fillStyle = PL; n.fillRect(0, 0, W, H);
      for (let i = 0; i < 26; i++) { const x = hash(i, 7, 301) * W | 0, y = hash(i, 8, 301) * y0 * .5 | 0; if (Math.sin(t * 2.2 + i * 1.7) > .55) { a.fillStyle = '#ffffff'; a.fillRect(x, y, 1, 1); a.globalAlpha = .4; a.fillRect(x - 1, y, 3, 1); a.fillRect(x, y - 1, 1, 3); a.globalAlpha = 1; } }
      const lx = W * .075 - mx * 5, ly = 34; a.globalAlpha = .07; a.fillStyle = '#ffe8c0'; for (const r of [62, 46, 34]) { a.beginPath(); a.arc(lx, ly, r, 0, TAU); a.fill(); } a.globalAlpha = 1; a.drawImage(luna(), Math.round(lx - 22), ly - 22);
      a.globalCompositeOperation = 'lighter'; for (let x = 0; x < W; x += 3) for (const [q, c] of [[0, '#2affa0'], [1, '#a85aff']]) { const v = noise1(x / 46 + t * .1 + q * 9, t * .08 + q * 5, 340), h = 26 + v * 46; if (v < .3) continue; const y = y0 * .46 + Math.sin(x * .018 + t * .25 + q * 1.4) * 18 - h * .6 - q * 12; for (let j = 0; j < 4; j++) { a.globalAlpha = (v - .3) * .17 * (1 - j * .2); a.fillStyle = c; a.fillRect(x, Math.round(y + j * h / 4), 3, Math.ceil(h / 4)); } } a.globalCompositeOperation = 'source-over'; a.globalAlpha = 1;
      const f = (t % 11) / 1.1; if (f < 1) { const u = Math.floor(t / 11), x = W * (.25 + hash(u, 1, 341) * .6) + f * 90, y = 14 + hash(u, 2, 341) * 40 + f * 34; for (let i = 0; i < 26; i++) { a.globalAlpha = (1 - i / 26) * Math.sin(f * Math.PI); a.fillStyle = '#ffffff'; a.fillRect(Math.round(x - i * 1.6), Math.round(y - i * .6), 1, 1); } a.globalAlpha = 1; }
      const Wp = W + M * 2; pl(sierra(1, Wp, 110, 96, ['#59589e', '#4a4a90', '#43448a', '#5a4c8c', '#7a588e'], 1), 9, y0 - 110); pl(sierra(2, Wp, 74, 62, ['#38407c', '#2f3870', '#2c376e', '#3a3f78', '#544a80'], 0), 16, y0 - 74);
      a.globalAlpha = .22; a.fillStyle = '#c890b0'; for (let i = 0; i < 5; i++) a.fillRect(0, y0 - 16 - i * 7, W, 4); a.globalAlpha = 1;
      const luz = (x, y, r, c = '#ffc070', k = 1) => ex.push({ x, y: y - 8, r, c, siempre: 1, k, m: 0 }), casa = (b, x, base, e = 1) => { const s = bldSprite(b, 0, true), w = s.width * e, h = s.height * e; this.cur = { o: { t: 'bld', b }, s }; X.drawImage(s, Math.round(x - w / 2), Math.round(base - h), Math.round(w), Math.round(h)); this.cur = null; luz(x, base - 3, 58 * e + 14, '#ffbe70', .95); }, cosa = (o, x, base, e = 1) => { const s = objSprite(o).c; X.drawImage(s, Math.round(x - s.width * e / 2), Math.round(base - s.height * e), Math.round(s.width * e), Math.round(s.height * e)); };
      // la otra orilla: pueblo lejano a media escala; la ribera, con el Faro y casas a tamaño real
      const d1 = -mx * 24, d2 = -mx * 40, L1 = loma(1, Wp, 44, x => 13 + Math.sin(x * .013) * 8 + Math.sin(x * .034) * 3); X.drawImage(L1, Math.round(-M + d1), y0 - 42);
      for (let i = 0; i < 15; i++) cosa({ t: 'tree', k: ['oak', 'pine', 'oak'][i % 3], x: i, y: 1, age: 3, v: i }, W * (.02 + i * .071) + d1, y0 - 22 + (i * 7 % 5), .5);
      casa('inn', W * .31 + d1, y0 - 15, .5); casa('tower', W * .665 + d1, y0 - 14, .5); casa('museum', W * .555 + d1, y0 - 13, .5); casa('shop', W * .43 + d1, y0 - 8, .5);
      const L2 = loma(2, Wp, 40, x => { const u = (x - M) / W; return 34 - 9 * Math.exp(-Math.pow((u - .9) / .17, 2)) - 13 * Math.exp(-Math.pow((u - .02) / .13, 2)); }); X.drawImage(L2, Math.round(-M + d2), y0 - 36);
      const fx = W * .89 + d2, fb = y0 - 5, fs = bldSprite('faro', 0, true); casa('faro', fx, fb); cosa({ t: 'tree', k: 'pine', x: 3, y: 1, age: 3 }, W * .74 + d2, y0 - 4); cosa({ t: 'tree', k: 'oak', x: 5, y: 2, age: 3 }, W * .015 + d2, y0 - 14); cosa({ t: 'tree', k: 'cherry', x: 6, y: 2, age: 3 }, W * .125 + d2, y0 - 6);
      for (const [x, y] of [[.2, -3], [.8, -5]]) { cosa({ t: 'lamp', x: 1, y: 1 }, W * x + d2, y0 + y); luz(W * x + d2, y0 + y - 16, 70, '#ffd08a', 1.1); }
      // farolillos que suben: los grandes están cerca, los pequeños lejos
      const FL = []; for (let i = 0; i < 44; i++) { const z = .35 + Math.pow(hash(i, 1, 350), 1.7) * 1.35, T = 46 - z * 14, k = (t / T + hash(i, 2, 350)) % 1, v = Math.floor(t / T + hash(i, 2, 350)), x = W * (hash(i, 3 + v, 350) * 1.1 - .05) + Math.sin(t * .5 + i) * 7 * z - mx * 60 * z, y = y0 - 4 - k * (y0 + 30) * (.75 + z * .3); FL.push([z, x, y, i % 9 === 0 ? 3 : i % 4 === 1 ? 1 : i % 3 === 0 ? 2 : 0, k]); } FL.sort((p, q) => p[0] - q[0]);
      for (const [z, x, y, v, k] of FL) if (z < 1.05) { X.globalAlpha = Math.min(1, k * 9, (1 - k) * 5); this.brilla(LUX.farolS(v), x - 5 * z, y - 6 * z, 11 * z, 13 * z); X.globalAlpha = 1; if (z > .7) luz(x, y + 6, 26 * z, '#ffb060', .5); }
      // agua y reflejo
      a.fillStyle = '#2f62a8'; a.fillRect(0, y0, W, H - y0); n.fillStyle = 'rgb(128,128,255)'; n.fillRect(0, y0, W, H - y0); const r = this.cR; r.setTransform(1, 0, 0, 1, 0, 0); r.clearRect(0, 0, W, H); r.setTransform(1, 0, 0, -1, 0, y0 * 2); r.drawImage(a.canvas, 0, 0, W, y0, 0, 0, W, y0); this.hayR = 1; this.hayO = 0;
      for (let i = 0; i < 9; i++) { const x = ((hash(i, 1, 351) * (W + 60) + t * (3 + i % 3)) % (W + 60)) - 30 - mx * 60, y = y0 + 9 + hash(i, 2, 351) * (H - y0 - 22), z = .8 + (y - y0) / (H - y0); this.brilla(LUX.farolS(i % 4 === 0 ? 1 : 0), x, y - 8 * z + Math.sin(t * 1.4 + i) * 1.2, 11 * z, 13 * z); luz(x + 5, y, 40 * z, '#ffb060', .85); }
      // primer plano: muelle, quien juega, el gato y juncos; todo al doble de tamaño porque está al lado
      const d3 = -mx * 84, px = Math.round(W * .135 + d3), py = H - 12; X.drawImage(muelle(), Math.round(-50 + d3), py - 12, 225, 66); const lo = G.look && G.ts ? G.look : G.p.look, s = charSprite(lo, 1, 0); X.drawImage(s, px - 26, py - 64, 52, 68); const gs = beastSprite('cat', 0, false); X.drawImage(gs, px + 30, py - 30, gs.width * 2, gs.height * 2); this.brilla(LUX.farolS(0), px - 48, py - 30 + Math.sin(t * 2) * 1, 22, 26); luz(px - 37, py - 8, 110, '#ffc078', 1.15);
      for (const [x, k, q] of [[-.05, 9, 1], [.86, 12, 2], [.96, 10, 3]]) { const j = juncos(k, q), b = Math.sin(t * .9 + q) * .05; X.save(); X.transform(1, 0, b, 1, W * x + d3 * 1.3 - b * (H + 6), 0); X.drawImage(j, 0, H + 6 - 111, 135, 111); X.restore(); }
      for (const [z, x, y, v, k] of FL) if (z >= 1.05) { X.globalAlpha = Math.min(1, k * 9, (1 - k) * 5); this.brilla(LUX.farolS(v), x - 8 * z, y - 9 * z, 16 * z, 19 * z); X.globalAlpha = 1; luz(x, y + 6, 60 * z, '#ffb060', .7); }
      // el haz del Faro barre el cielo
      const e = this.cE; e.setTransform(1, 0, 0, 1, 0, 0); e.globalCompositeOperation = 'source-over'; e.fillStyle = '#000'; e.fillRect(0, 0, W, H); e.globalCompositeOperation = 'lighter'; const by = fb - fs.height + 26, an = t * .45; for (const s2 of [0, Math.PI]) { const cs = Math.cos(an + s2), pr = Math.sin(an + s2), len = Math.abs(cs) * W * 1.2 + 30, dx = Math.sign(cs) * len, ab = 16 + 44 * (1 + pr) * .7, k = .20 + .16 * pr; if (k < .04) continue; for (const w of [1, .5]) { const q = e.createLinearGradient(fx, by, fx + dx, by); q.addColorStop(0, `rgba(255,220,150,${k * 1.3})`); q.addColorStop(1, 'rgba(255,190,120,0)'); e.fillStyle = q; e.beginPath(); e.moveTo(fx, by - 3); e.lineTo(fx + dx, by - 14 - ab * w); e.lineTo(fx + dx, by - 14 + ab * w); e.lineTo(fx, by + 3); e.fill(); } } this.hayE = 1; luz(fx, by, 90, '#ffd890', 1);
    } finally { if (X === this.X2) X = this.hud; }
    this.pinta({ x: Math.round(t * 2), y: 0 }, { id: 'portada', cave: 0, indoor: 0 }, { nie: .20, nieC: [.44, .36, .60], ray: 0, bok: .35, umbral: .72, refl: .78 }); this.extra.length = 0; Object.assign(G, g0);
  };
  const PN = new WeakMap(), memo2P = c => { let q = PN.get(c); if (!q) PN.set(c, q = planoDe(c)); return q; };
  const worldPo = drawWorld; drawWorld = function () { if (G.mode === 'title') return LUX.on ? LUX.portada() : LUX.portada2D(); worldPo(); };

  /* la misma portada sin la gráfica: en modo Clásico o si el navegador no tiene WebGL2, las luces se suman aquí píxel a píxel */
  const halo = c => memo('po_h' + c, () => { const q = mk(64, 64), g = q.getContext('2d'), d = g.createRadialGradient(32, 32, 1, 32, 32, 32), v = C(c), f = a => `rgba(${v & 255},${v >> 8 & 255},${v >> 16 & 255},${a})`; d.addColorStop(0, f(.62)); d.addColorStop(.35, f(.32)); d.addColorStop(.7, f(.09)); d.addColorStop(1, f(0)); g.fillStyle = d; g.fillRect(0, 0, 64, 64); return q; });
  const compone = function () {
    const W = VW, H = VH, l = this.cL, t = G.t; l.globalCompositeOperation = 'source-over'; l.fillStyle = 'rgb(50,56,92)'; l.fillRect(0, 0, W, H); l.globalCompositeOperation = 'lighter'; for (const q of this.extra) { const r = q.r * 1.15; l.globalAlpha = Math.min(1, (q.k || 1) * .5); l.drawImage(halo(q.c), q.x - r, q.y + 6 - r, r * 2, r * 2); } l.globalAlpha = 1;
    const im = this.cA.getImageData(0, 0, W, H), a = im.data, n = this.cN.getImageData(0, 0, W, H).data, z = l.getImageData(0, 0, W, H).data, R = this.cR.getImageData(0, 0, W, H).data, e = this.cE.getImageData(0, 0, W, H).data;
    for (let y = 0, i = 0; y < H; y++) { const on = Math.round(Math.sin(y * .9 + t * 2.1) * 1.4 + Math.sin(y * .31 - t * 1.3) * 1.6), ch = Math.sin(y * 1.7 + t * 1.1); for (let x = 0; x < W; x++, i += 4) {
      const B = n[i + 2]; let r = a[i], g = a[i + 1], b = a[i + 2]; if (B === 255) { const k = (y * W + clamp(x + on, 0, W - 1)) * 4, m = .7 + ch * .06; r = r * .16 + R[k] * m * .8; g = g * .2 + R[k + 1] * m * .84; b = b * .36 + R[k + 2] * m * .9; r += z[i] * .1; g += z[i + 1] * .08; } else if (B < 128) { r *= z[i] / 172; g *= z[i + 1] / 190; b *= z[i + 2] / 180; }
      a[i] = r + e[i] * .8; a[i + 1] = g + e[i + 1] * .8; a[i + 2] = b + e[i + 2] * .8; a[i + 3] = 255;
    } } this.hud.putImageData(im, 0, 0);
    const h = this.hud; h.save(); h.globalCompositeOperation = 'lighter'; for (const q of this.extra) { const r = q.r * .42; h.globalAlpha = .3 * Math.min(1, q.k || 1); h.drawImage(halo(q.c), q.x - r, q.y + 4 - r, r * 2, r * 2); } h.restore();
  };
  LUX.portada2D = function () {
    if (!this.cL || this.cL.canvas.width !== VW || this.cL.canvas.height !== VH || this.cA !== this.cA2) { const c = () => { const q = mk(VW, VH).getContext('2d', { willReadFrequently: true }); q.imageSmoothingEnabled = false; return q; }; this.cA = this.cA2 = c(); this.cN = c(); this.cR = c(); this.cE = c(); this.cL = c(); this.X2 = new Doble(this.cA, this.cN); }
    this.hud = X; const p = this.pinta; this.pinta = compone; try { this.portada(); } finally { this.pinta = p; }
  };
  const refl2D = LUX.modo; LUX.modo = function (q, g) { if (!q) this.cA2 = null; return refl2D.call(this, q, g); };

  /* rótulo con grosor: letras de tres caras, no un texto plano */
  logo = function (s, cx, y, sc) {
    const c = memo('logo' + s + sc, () => {
      const w = textW(s, sc), p = new Pix(w + 16, 12 * sc + 16), run = (dx, dy, f) => { let x = 6 + dx; for (const ch of s) { const g = GLY[ch] || GLY['?']; for (const [a, b] of g.p) for (let j = 0; j < sc; j++) for (let i = 0; i < sc; i++) p.set(x + a * sc + i, 4 + dy + (b + 2) * sc + j, f((b + 2) * sc + j, i, j)); x += (g.w + 1) * sc; } }, gr = ['#fff8d8', '#ffe89a', '#ffc85a', '#ff9a5a', '#f0608a', '#c04a9a'].map(C);
      for (let k = 7; k >= 1; k--) run(0, k, () => k > 5 ? '#2a0f38' : k > 3 ? '#5a1f58' : '#8a3068'); const q = p.d.slice(); p.outline('#160a22'); run(0, 0, (v, i, j) => banda(gr, (v / sc - 2) / 7.5, i, v)); run(0, 0, (v, i, j) => j === 0 && v < 5 * sc ? '#fffdf0' : banda(gr, (v / sc - 2) / 7.5, i, v)); return p.cv();
    }); X.drawImage(c, Math.round(cx - c.width / 2), Math.round(y - 2 * sc)); const b = (G.t * .35 % 1.6) * c.width; if (b < c.width) star(Math.round(cx - c.width / 2 + b), Math.round(y + 2 + Math.sin(b) * 3));
  };
}
