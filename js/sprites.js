'use strict';
/* ===== Todo el arte del juego se dibuja aquí por código ===== */
const _sp = {};
const memo = (k, f) => _sp[k] || (_sp[k] = f());

/* ---- iconos por mini-lenguaje ---- */
function dsl(str) {
  const p = new Pix(16, 16);
  for (const cmd of str.split(';')) {
    const a = cmd.trim().split(' '), op = a[0], n = a.slice(1).map(v => v[0] === '#' ? v : +v);
    const paint = (fn, col) => { if (col.length === 5) { const t = new Pix(16, 16); fn(t, '#000'); for (let i = 0; i < 256; i++) if (t.d[i]) p.d[i] = col === '#0000' ? 0 : (p.d[i] ? sh(p.d[i], -.32) : 0); } else fn(p, col); };
    if (op === 'e') paint((q, c) => q.ell(n[0], n[1], n[2], n[3], c), n[4]);
    else if (op === 'r') p.box(n[0], n[1], n[2], n[3], n[4]);
    else if (op === 'f') paint((q, c) => q.rect(n[0], n[1], n[2], n[3], c), n[4]);
    else if (op === 'l') paint((q, c) => { q.line(n[0], n[1], n[2], n[3], c, n[4]); if (n[4] > 1 && q === p) q.line(n[0], n[1] - (n[4] >> 1), n[2], n[3] - (n[4] >> 1), sh(c, .35)); }, n[5]);
    else if (op === 'p') { const pts = []; for (let i = 1; i + 1 < n.length; i += 2) pts.push([n[i], n[i + 1]]); const t = new Pix(16, 16); t.poly(pts, n[0]); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (t.get(x, y)) p.set(x, y, !t.get(x, y - 1) || !t.get(x - 1, y) ? sh(n[0], .4) : !t.get(x, y + 1) ? sh(n[0], -.35) : !t.get(x + 1, y) ? sh(n[0], -.2) : n[0]); }
    else if (op === 'd') for (let i = 1; i + 1 < n.length; i += 2) p.set(n[i], n[i + 1], n[0]);
  }
  return p.outline();
}
function iconPix(id, tier = 0) {
  const it = ITEMS[id]; if (it.place) { const s = objSprite({ t: it.place, x: 0, y: 0 }); return s; }
  let s = it.icon; if (it.cat === 'tool') return dsl(TM[s](TIERC[tier]));
  const m = s.match(/^([a-z]+2?):(.*)$/); if (m && TM[m[1]]) s = TM[m[1]](...m[2].split(':'));
  return dsl(s);
}
function icon(id, tier = 0) {
  return memo('ic_' + id + tier, () => {
    const it = ITEMS[id]; if (!it.place) return iconPix(id, tier).cv();
    const s = iconPix(id).c, c = mk(16, 16), g = c.getContext('2d'); let b = bounds(s); const k = Math.min(1, 16 / Math.max(b.w, b.h));
    g.imageSmoothingEnabled = k < .8; const w = Math.round(b.w * k), h = Math.round(b.h * k); g.drawImage(s, b.x, b.y, b.w, b.h, (16 - w) >> 1, (16 - h) >> 1, w, h);
    const im = g.getImageData(0, 0, 16, 16); for (let i = 3; i < im.data.length; i += 4) im.data[i] = im.data[i] > 110 ? 255 : 0; g.putImageData(im, 0, 0); return c;
  });
}
function bounds(c) { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let a = 1e9, b = 1e9, e = 0, f = 0; for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3]) { a = Math.min(a, x); b = Math.min(b, y); e = Math.max(e, x); f = Math.max(f, y); } return { x: a, y: b, w: e - a + 1, h: f - b + 1 }; }

/* ---- paletas de estación ---- */
const PALS = [
  { g: '#7df2b5', g2: '#70dca7', tuft: '#4cc08c', e1: '#3cac78', e2: '#26805e', fl: '#ffffff', hi: '#62cf9c' },
  { g: '#86e28c', g2: '#78ce80', tuft: '#56b46a', e1: '#48a458', e2: '#2c7848', fl: '#fff6b0', hi: '#74cf7a' },
  { g: '#f2a272', g2: '#e49468', tuft: '#cf7450', e1: '#d85c44', e2: '#9c3a3c', fl: '#ffd27a', hi: '#e08e62' },
  { g: '#e9f1fb', g2: '#e0eaf7', tuft: '#bccfe6', e1: '#9ab8d8', e2: '#6686b0', fl: '#ffffff', hi: '#dbe6f4' }];

/* ---- copas de escamas ---- */
function canopy(p, cx, top, h, half, ramp, o = {}) {
  const st = o.step || 6, r = o.r || 5, n = ramp.length; let k = 0;
  for (let y = top + h - r; y >= top + 1; y -= st, k++) {
    const f = (y - top) / h, hw = half(clamp(f, 0, 1)), off = (k & 1) * 4;
    const xs = [-(hw - r), hw - r]; for (let x = -Math.ceil(hw / 8) * 8 - off; x <= hw; x += 8) if (Math.abs(x) <= hw - r - 1) xs.push(x);
    for (const x of hw <= r ? [0] : xs.map(Math.round)) {
      const t = (1 - f) * .72 + .28 - (x / 60) * .2, i = clamp(Math.round(t * (n - 1)), 1, n - 1);
      for (let j = -r - 1; j <= r; j++) for (let q = -r; q <= r; q++) { const d = Math.hypot(q, j * .95); if (d > r + .2) continue; p.set(cx + x + q, y + j, j > 0 && d > r - 1.1 ? ramp[i - 1] : j < -1 && d > r - 2.2 && q < 1 ? ramp[Math.min(n - 1, i + 1)] : ramp[i]); }
    }
  }
}
const rampOf = c => [sh(c, -.5), sh(c, -.3), sh(c, -.14), C(c), sh(c, .22), sh(c, .42)];
const LEAF = { oak: ['#3fb878', '#46b05a', '#e0603c', '#dfeaf6'], pine: ['#2f9a68', '#2f8a52', '#3f8a5a', '#8fb8b8'], teal: ['#3f9f98', '#3f9488', '#4a8a8a', '#a4cbd8'], sakura: ['#ffb3cd', '#8fd06a', '#e8405a', '#f2e6f2'], appletree: ['#5cc46a', '#4cb04e', '#f08a3a', '#e2ecf6'], cherrytree: ['#ff9cc0', '#58b85c', '#d83a4e', '#eee4f0'], orangetree: ['#8ed05a', '#6cc04a', '#e8a03a', '#e4eef6'] };
function treeSprite(kind, sea, stage, fruit) {
  return memo(['tree', kind, sea, stage, fruit].join(), () => {
    if (stage < 2) { const p = new Pix(16, 20), c = LEAF[kind][sea]; p.line(8, 18, 8, 12 - stage * 4, '#8a5030', 1 + stage); p.ell(5, 11 - stage * 3, 3, 2, c); p.ell(11, 10 - stage * 3, 3, 2, c); if (stage) p.ell(8, 5, 4, 3, c); return p.outline().cv(); }
    const pine = kind === 'pine', W = 58, H = 74, p = new Pix(W, H), cx = 29, br = '#8a5236', ramp = rampOf(LEAF[kind][sea]);
    // tronco con raíces
    p.rect(cx - 4, H - 18, 9, 14, br); p.rect(cx - 4, H - 18, 9, 5, sh(br, -.4)); p.line(cx - 1, H - 14, cx - 1, H - 4, sh(br, -.3)); p.line(cx + 2, H - 12, cx + 3, H - 4, sh(br, -.3)); p.rect(cx - 4, H - 13, 1, 9, sh(br, .3));
    p.line(cx - 4, H - 6, cx - 9, H - 3, br, 2); p.line(cx + 4, H - 6, cx + 9, H - 3, br, 2); p.line(cx, H - 5, cx - 1, H - 2, br, 3);
    if (pine) canopy(p, cx, 2, H - 14, f => { const s = f * 4.2, i = Math.floor(s); return 3 + i * 5.2 + (s - i) * 6; }, ramp, { step: 5 });
    else canopy(p, cx, 3, H - 17, f => 4 + 23 * Math.sqrt(Math.max(0, 1 - Math.pow((f - .5) / .5, 2))), ramp);
    if (sea === 3) for (let x = 0; x < W; x++) for (let y = 0, n = 0; y < H - 16 && n < 4; y++) if (p.get(x, y)) { p.set(x, y, '#ffffff'); n++; }
    if (fruit) for (const [x, y] of [[14, 30], [28, 22], [42, 32], [22, 44], [37, 46]]) { const c = { appletree: '#e8283e', cherrytree: '#d81a3a', orangetree: '#ff9a1e' }[kind] || '#e33'; if (kind === 'cherrytree') { p.ell(x - 3, y + 2, 2, 2, c); p.ell(x + 3, y + 2, 2, 2, c); p.line(x - 3, y, x, y - 4, '#2a6a3a'); p.line(x + 3, y, x, y - 4, '#2a6a3a'); } else { p.ell(x, y, 3, 3, OUT, 1); p.ell(x, y, 2, 2, c); } }
    return p.outline().cv();
  });
}

/* ---- edificios ---- */
function roofScales(p, x, y, w, h, inset, c, thatch) {
  const rp = rampOf(c);
  for (let j = h - 1; j >= 0; j--) { const f = j / h, a = Math.round(inset * (1 - f)); for (let i = a; i < w - a; i++) { let k = 3; if (thatch) { const b = Math.floor((j + Math.sin((x + i) * .9) * 1.2) / 15), m = (j + Math.round(Math.sin((x + i) * .9) * 1.2) + 60) % 15; k = m === 0 ? 1 : m < 3 ? 2 : 3; if (hash(i, j, 3) < .04) k--; if (b === 1 && i > w * .28 && i < w * .72) k++; } else { const row = Math.floor(j / 6), sx = (i + (row & 1) * 4) % 8, sy = j % 6, d = Math.hypot(sx - 3.5, sy); k = d > 5 ? 1 : d > 4.1 ? 2 : sy === 0 ? 2 : 3; if (hash(Math.floor((i + (row & 1) * 4) / 8), row, 9) < .14) k++; } if (i > w * .8) k = Math.max(1, k - 1); if (j < 2) k = 4; if (j > h - 3) k = 1; p.set(x + i, y + j, rp[k]); } }
  // línea de alero
  for (let i = 0; i < w; i++) p.set(x + i, y + h, i % 4 < 3 ? sh(c, -.55) : 0);
}
function wallTex(p, x, y, w, h, kind, c) {
  p.rect(x, y, w, h, c);
  if (kind === 'stone') { p.rect(x, y, w, h, sh(c, -.42)); for (let j = 0, r = 0; j < h; j += 7, r++) for (let i = -(r & 1) * 6; i < w;) { const bw = 8 + Math.floor(hash(i, r, 4) * 7), cc = sh(c, hash(i, r, 5) * .34 - .16); for (let b = 0; b < 6; b++) for (let a = 0; a < bw - 1; a++) if (i + a >= 0 && i + a < w && j + b < h && !((a === 0 || a === bw - 2) && (b === 0 || b === 5))) p.set(x + i + a, y + j + b, b === 0 ? sh(cc, .3) : b === 5 ? sh(cc, -.2) : cc); i += bw; } }
  if (kind === 'plank') for (let i = 0; i < w; i += 7) { p.rect(x + i, y, 1, h, sh(c, -.3)); p.rect(x + i + 1, y, 1, h, sh(c, .2)); }
  if (kind === 'log') for (let j = 0; j < h; j += 6) { p.rect(x, y + j + 5, w, 1, sh(c, -.45)); p.rect(x, y + j, w, 1, sh(c, .25)); p.rect(x, y + j + 4, w, 1, sh(c, -.2)); }
  if (kind === 'plaster') { p.rect(x, y + h - 6, w, 6, '#a89a98'); for (let i = 0; i < w; i += 9) p.rect(x + i, y + h - 6, 1, 6, '#7a6c70'); p.rect(x, y + h - 7, w, 1, sh(c, -.3)); for (const i of [0, w - 4]) p.box(x + i, y, 4, h, '#9a5a3a'); p.rect(x, y, w, 2, sh(c, -.2)); }
}
function windowP(p, x, y, lit, box) { p.obox(x, y, 14, 13, '#8a5034'); p.rect(x + 3, y + 3, 8, 7, lit ? '#ffe28a' : '#5a4a5c'); p.rect(x + 3, y + 3, 8, 1, lit ? '#fff6c8' : '#7a6a80'); p.rect(x + 6, y + 3, 1, 7, '#8a5034'); p.rect(x + 3, y + 6, 8, 1, '#8a5034'); if (box) { p.obox(x - 4, y + 15, 22, 8, '#c07a42'); for (let i = 0; i < 4; i++) { p.ell(x - 1 + i * 5, y + 13, 2, 2, '#2f9e6a'); p.set(x - 1 + i * 5, y + 11, '#fff'); p.set(x - 2 + i * 5, y + 12, '#fff'); p.set(x + i * 5, y + 12, '#fff'); p.set(x - 1 + i * 5, y + 13, '#fff'); p.set(x - 1 + i * 5, y + 12, '#fc4'); } } }
function doorP(p, x, y, c) { p.obox(x - 3, y - 3, 22, 30, '#8a5034'); p.rect(x, y, 16, 26, OUT); p.box(x + 1, y + 1, 14, 25, c); for (const i of [5, 10]) p.rect(x + i, y + 2, 1, 23, sh(c, -.25)); p.rect(x + 4, y + 4, 8, 6, '#6a3a34'); p.rect(x + 5, y + 5, 6, 4, '#ffe2a0'); p.rect(x + 8, y + 5, 1, 4, '#6a3a34'); p.set(x + 12, y + 14, '#ffd84a'); p.set(x + 12, y + 15, '#a86a1a'); }
const BLD = {
  house: { w: 7, h: 4, roof: '#85776e', thatch: 1, rh: 66, wall: ['stone', '#c4b4a4'], door: [3, '#e0567a'], win: [80], box: 1, chim: 72, shed: 1, name: 'Casa de la granja' },
  shop: { w: 8, h: 4, roof: '#8a3448', rh: 56, wall: ['plaster', '#b9a4dc'], door: [2, '#e67ac0'], win: [70, 98], box: 1, gables: [84, 112], sign: 'tulip', chim: 20, name: 'Tienda de Brisa' },
  smith: { w: 7, h: 4, roof: '#5a5c78', rh: 50, wall: ['stone', '#a8a0a8'], door: [3, '#8a5a3a'], win: [16, 82], sign: 'pick', chim: 84, name: 'Herrería' },
  museum: { w: 9, h: 4, roof: '#3f7f8a', rh: 54, wall: ['stone', '#e0d6c4'], door: [4, '#4a5a9a'], win: [14, 38, 92, 116], sign: 'a_cup', cols: 1, name: 'Museo de Mitria' },
  inn: { w: 8, h: 4, roof: '#b8583a', rh: 58, wall: ['plaster', '#f4dcae'], door: [3, '#7a4a30'], win: [16, 78, 102], box: 1, gables: [30, 98], sign: 'stew', chim: 100, name: 'Posada La Olla' },
  tower: { w: 5, h: 4, roof: '#5a3f96', rh: 74, wall: ['stone', '#a89cc0'], door: [2, '#3a2a6a'], win: [8, 58], sign: 'essence', cone: 1, name: 'Torre de Vera' },
  hut: { w: 5, h: 4, roof: '#5f8a4c', thatch: 1, rh: 46, wall: ['log', '#a86a42'], door: [2, '#4a7a4a'], win: [8, 58], name: 'Cabaña de Olmo' },
  hut2: { w: 5, h: 4, roof: '#4a86b8', rh: 44, wall: ['plank', '#e4d4bc'], door: [2, '#e8f0f4'], win: [8, 58], name: 'Cabaña de Nilo' },
  faro: { w: 5, h: 4, roof: '#c8384a', rh: 120, wall: ['stone', '#fff'], door: [2, '#4a5a9a'], name: 'Faro de Mitria' },
  barn: { w: 7, h: 4, roof: '#7a5a58', rh: 48, wall: ['plank', '#e2567c'], door: [3, '#c98a52'], barn: 1, name: 'Granero' },
};
function bldSprite(b, sea, lit) {
  return memo(['bld', b, sea, lit].join(), () => {
    if (b === 'faro') {
      const p = new Pix(92, 168), cx = 45; for (let y = 44; y < 160; y++) { const h = 15 + (y - 44) * .13; for (let x = Math.round(cx - h); x <= cx + h; x++) { const u = (x - cx) / h, red = Math.floor((y - 44 + u * u * 5) / 20) % 2 === 0; let c = C(red ? '#d8485a' : '#fff4e4'); if (u > .45) c = sh(c, -.2); else if (u < -.6) c = sh(c, .15); if ((y + (x >> 3 & 1) * 4) % 9 === 0) c = sh(c, -.1); p.set(x, y, c); } }
      p.obox(cx - 21, 40, 43, 6, '#7a6a80'); for (let x = cx - 20; x < cx + 21; x += 5) p.rect(x, 33, 1, 7, '#5a4a64'); p.rect(cx - 21, 32, 43, 2, '#7a6a80'); p.obox(cx - 11, 18, 23, 23, lit ? '#ffe28a' : '#4a5674'); if (lit) { p.ell(cx, 29, 7, 7, '#fff6c8'); p.ell(cx, 29, 3, 4, '#ffffff'); } else p.line(cx - 7, 36, cx - 2, 22, '#7a88a8', 2); for (const x of [cx - 6, cx + 5]) p.rect(x, 19, 1, 21, '#5a4a64');
      p.poly([[cx - 15, 18], [cx, 3], [cx + 15, 18]], '#c8384a'); p.poly([[cx + 2, 18], [cx, 3], [cx + 15, 18]], '#a02a40'); p.rect(cx - 1, 0, 2, 5, '#ffd04a'); for (const y of [66, 98]) { p.obox(cx - 5, y, 11, 13, '#8a5034'); p.rect(cx - 3, y + 2, 7, 9, lit ? '#ffe28a' : '#5a4a5c'); }
      doorP(p, 38, 132, '#4a5a9a'); p.obox(33, 160, 26, 8, '#c8bcb4'); if (sea === 3) { p.rect(cx - 12, 14, 24, 3, '#f8fcff'); p.rect(cx - 21, 38, 43, 2, '#f8fcff'); } return p.outline().cv();
    }
    const B = BLD[b], W = B.w * 16 + 12, wh = 38, H = B.rh + wh + 10, p = new Pix(W, H), wx = 8, ww = W - 16, wy = B.rh + 4;
    if (B.chim) { p.obox(B.chim, 0, 14, 22, '#a89c98'); p.rect(B.chim + 1, 5, 12, 1, '#776a70'); p.rect(B.chim + 1, 11, 12, 1, '#776a70'); p.rect(B.chim + 3, 1, 8, 2, '#3a2a34'); }
    p.rect(wx - 1, wy - 8, ww + 2, wh + 9, OUT); wallTex(p, wx, wy - 8, ww, wh + 8, ...B.wall);
    if (B.cols) for (const x of [30, 56, 84, 110]) { p.obox(x, wy - 6, 7, wh + 6, '#f4ece0'); }
    const ins = B.cone ? W / 2 - 8 : B.thatch ? 14 : 10, q = new Pix(W, H); roofScales(q, 1, 5, W - 2, B.rh - 4, ins, sea === 3 ? mix(B.roof, '#ffffff', .15) : B.roof, B.thatch);
    if (sea === 3) for (let x = 0; x < W; x++) { const lim = 10 + Math.round(Math.sin(x * .5) * 3 + Math.sin(x * .17) * 4); for (let y = 0, n = 0; y < H && n < lim; y++) if (q.get(x, y)) { q.set(x, y, n > lim - 3 ? '#c8d8ec' : '#f8fcff'); n++; } }
    q.outline(); p.blit(q, 0, 0);
    for (let x = wx; x < wx + ww; x++) for (let y = wy; y < wy + 3; y++) p.set(x, y, sh(p.get(x, y), -.35));
    const dx = wx + (B.door[0]) * 16 - 2 + (B.w % 2 ? 0 : 0);
    if (B.barn) { p.obox(dx - 9, wy + 4, 34, wh - 4, '#fff0e0'); p.rect(dx - 6, wy + 7, 28, wh - 8, '#b8764a'); for (let i = 0; i < 28; i += 5) p.rect(dx - 6 + i, wy + 7, 1, wh - 8, '#8a5034'); p.line(dx - 6, wy + 7, dx + 7, wy + wh - 2, '#fff0e0', 2); p.line(dx + 21, wy + 7, dx + 8, wy + wh - 2, '#fff0e0', 2); p.obox(dx + 1, B.rh - 26, 14, 14, '#fff0e0'); p.rect(dx + 4, B.rh - 23, 8, 8, '#4a3040'); }
    else doorP(p, dx, wy + wh - 26, B.door[1]);
    for (const x of B.win || []) windowP(p, x, wy + 6, lit, B.box);
    for (const gx of B.gables || []) { const g = new Pix(W, H), yy = B.rh - 30; g.poly([[gx - 1, yy + 18], [gx + 8, yy + 4], [gx + 18, yy + 18], [gx + 18, yy + 28], [gx - 1, yy + 28]], B.wall[1]); for (let i = 0; i < 4; i++) { g.line(gx - 5, yy + 20 - i, gx + 8, yy + 2 - i, sh(B.roof, .1 * i)); g.line(gx + 22, yy + 20 - i, gx + 9, yy + 2 - i, sh(B.roof, -.1 + .05 * i)); } g.outline(); p.blit(g, 0, 0); p.obox(gx + 4, yy + 14, 10, 11, '#8a5034'); p.rect(gx + 6, yy + 16, 6, 7, lit ? '#ffe28a' : '#5a4a5c'); }
    if (B.sign) { const sx = dx - 1, sy = B.rh - 14; p.obox(sx, sy, 20, 18, '#b5713e'); p.blit(iconPix(B.sign, 2), sx + 2, sy + 1); }
    if (B.shed) { const g = new Pix(W, H); g.poly([[0, wy + 16], [12, wy - 26], [12, wy + wh], [0, wy + wh]], '#b5713e'); for (let i = 0; i < 12; i += 4) g.line(i, wy + 16 - i * 3.2, i, wy + 24, '#8a5030'); for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) { g.ell(4 + i * 5, wy + wh - 3 - j * 5, 2, 2, '#e0a868'); g.set(4 + i * 5, wy + wh - 3 - j * 5, '#8a5030'); } g.outline(); p.blit(g, 0, 0); }
    // escalón
    p.obox(dx - 3, H - 8, 22, 8, '#c8bcb4'); p.rect(dx - 2, H - 5, 20, 1, '#8a7c80');
    return p.cv();
  });
}

/* ---- cultivos ---- */
function cropSprite(id, st, ripe) {
  return memo(['crop', id, st, ripe].join(), () => {
    const c = CROPS[id], p = new Pix(18, 34), b = 30, L = c.l, x = 9;
    if (st === 0) { p.set(6, b - 2, '#f4e0b0'); p.set(10, b - 1, '#f4e0b0'); p.set(12, b - 3, '#f4e0b0'); p.set(8, b - 4, '#f4e0b0'); return p.cv(); }
    if (st === 1) { p.line(x, b, x, b - 4, L); p.ell(x - 3, b - 5, 2, 1, L); p.ell(x + 3, b - 5, 2, 1, L); return p.outline().cv(); }
    const g = st / 4, leaf = (X, Y, r) => p.ell(X, Y, r, Math.max(1, r - 1), L);
    switch (c.form) {
      case 'root': if (ripe) p.ell(x, b - 2, 5, 4, c.c); for (const d of [-5, -2, 2, 5]) p.line(x, b - 5, x + d, b - 8 - st * 2 + Math.abs(d), L, 2); leaf(x - 4, b - 7 - st, 2); leaf(x + 4, b - 7 - st, 2); leaf(x, b - 9 - st, 2); break;
      case 'leafroot': for (const [a, d] of [[-4, -3], [4, -3], [0, -5], [-2, -8], [3, -8]]) leaf(x + a, b + d - st, 3); if (ripe) for (const [a, d] of [[-4, -8], [3, -11], [0, -6]]) { p.set(x + a, b + d, '#fff'); p.set(x + a + 1, b + d, '#fff'); p.set(x + a, b + d + 1, '#fd6'); } break;
      case 'head': leaf(x - 4, b - 3, 4); leaf(x + 4, b - 3, 4); leaf(x, b - 6, 4); if (ripe) { p.ell(x, b - 6, 5, 5, c.c); p.line(x, b - 10, x, b - 2, sh(c.c, -.25)); p.line(x, b - 5, x - 3, b - 8, sh(c.c, -.25)); p.line(x, b - 5, x + 3, b - 8, sh(c.c, -.25)); } break;
      case 'berry': leaf(x - 4, b - 3, 3); leaf(x + 4, b - 3, 3); leaf(x, b - 6, 4); leaf(x - 2, b - 9, 3); leaf(x + 3, b - 8, 3); if (ripe) for (const [a, d] of [[-5, -3], [4, -2], [0, -5], [-3, -8], [4, -8]]) { p.ell(x + a, b + d, 1, 1, c.c); p.set(x + a, b + d - 1, '#ffd0d0'); } break;
      case 'tulip': p.line(x, b, x, b - 6 - st * 2, L, 1); p.line(x, b - 1, x - 4, b - 7, L, 2); p.line(x, b - 1, x + 4, b - 7, L, 2); if (st > 2) { const y = b - 9 - st * 2; p.ell(x, y, 3, 3, ripe ? c.c : L); if (ripe) { p.set(x - 3, y - 3, c.c); p.set(x, y - 4, c.c); p.set(x + 3, y - 3, c.c); p.line(x, y - 2, x, y + 2, sh(c.c, -.2)); } } break;
      case 'vine': { const h = 6 + st * 4; p.line(x + 1, b, x + 1, b - h - 2, '#b5713e'); for (let y = 2; y < h; y += 4) { leaf(x - 3, b - y, 3); leaf(x + 4, b - y - 2, 3); } leaf(x, b - h, 3); if (ripe) for (const [a, d] of [[-4, -4], [4, -8], [-3, -12], [3, -16]]) p.ell(x + a, b + d, 2, id === 'tomato' ? 2 : 3, c.c); break; }
      case 'stalk': { const h = 6 + st * 5; p.line(x, b, x, b - h, sh(L, -.2), 2); for (let y = 3; y < h; y += 5) { p.line(x, b - y, x - 6, b - y - 4, L, 2); p.line(x, b - y - 2, x + 6, b - y - 6, L, 2); } if (ripe) { p.ell(x + 3, b - 11, 2, 4, c.c); p.ell(x - 3, b - 16, 2, 3, c.c); p.line(x, b - h, x, b - h - 3, '#e8c878', 2); } break; }
      case 'stalkroot': for (const a of [-3, 0, 3]) { p.line(x + a, b, x + a, b - 6, c.c, 2); p.line(x + a, b - 6, x + a * 2, b - 10 - st * 2, L, 2); } break;
      case 'melon': p.line(2, b - 2, 15, b - 3, L, 1); leaf(x - 5, b - 5, 3); leaf(x + 5, b - 6, 3); leaf(x, b - 8, 3); if (ripe) { p.ell(x, b - 5, 7, 6, c.c); for (const a of [-4, 0, 4]) p.line(x + a, b - 9 + Math.abs(a) / 2, x + a, b - 1 - Math.abs(a) / 2, sh(c.c, -.3)); p.line(x, b - 11, x + 1, b - 13, '#4a8a3a', 2); } break;
      case 'sun': { const h = 6 + st * 4; p.line(x, b, x, b - h, L, 2); leaf(x - 4, b - 6, 3); leaf(x + 4, b - 9, 3); if (ripe) { p.ell(x, b - h - 2, 6, 6, c.c); for (let i = 0; i < 8; i++) p.set(x + Math.cos(i * TAU / 8) * 7, b - h - 2 + Math.sin(i * TAU / 8) * 7, c.c); p.ell(x, b - h - 2, 3, 3, '#7a4a30'); } else leaf(x, b - h, 2); break; }
      case 'wheat': for (const a of [-5, -2, 1, 4]) { p.line(x + a, b, x + a * 1.2, b - 6 - st * 3, ripe ? c.c : L, 1); if (st > 2) p.ell(x + a * 1.2, b - 8 - st * 3, 1, 3, ripe ? c.c : L); } break;
    }
    return p.outline().cv();
  });
}

/* ---- objetos: devuelve {c, dy} ---- */
const CHC = ['#b5713e', '#a83a4a', '#ff8ab8', '#7a4a7a', '#fff0e0', '#4a7ad0', '#3aa87a', '#e8b83a'];
function chestP(c) { const p = new Pix(22, 20), m = '#e8c878'; p.box(1, 3, 20, 7, sh(c, .12)); p.rect(1, 9, 20, 1, OUT); p.box(1, 10, 20, 9, c); p.rect(2, 5, 18, 1, sh(c, -.2)); p.rect(2, 14, 18, 1, sh(c, -.22)); for (const x of [4, 15]) { p.box(x, 3, 3, 16, sh(c, -.32)); p.set(x + 1, 5, m); p.set(x + 1, 16, m); } p.obox(8, 8, 6, 5, m); return p.outline(); }
function plankTable(w, h, c, legs = 5) { const p = new Pix(w, h); p.box(1, 1, w - 2, h - legs - 5, c); for (let x = 8; x < w - 4; x += 9) p.rect(x, 2, 1, h - legs - 7, sh(c, -.2)); p.box(1, h - legs - 5, w - 2, 4, sh(c, -.25)); p.rect(3, h - legs - 1, 3, legs, sh(c, -.35)); p.rect(w - 6, h - legs - 1, 3, legs, sh(c, -.35)); return p; }
function flowerDots(p, pts, cols) { pts.forEach(([x, y], i) => { const c = cols[i % cols.length]; p.rect(x - 1, y - 1, 3, 3, sh(c, -.12)); p.set(x - 2, y, c); p.set(x + 2, y, c); p.set(x, y - 2, c); p.set(x, y + 2, c); p.set(x - 1, y, c); p.set(x + 1, y, c); p.set(x, y - 1, c); p.set(x, y + 1, c); p.set(x, y, c === '#ffffff' ? '#ffc83a' : '#7a4030'); }); }
function tuftP(w, h, c, n = 5) { const p = new Pix(w, h); p.ell(w / 2, h - 5, w * .36, 3, sh(c, -.22), 1); for (let i = 0; i < n; i++) { const x = 3 + i * (w - 6) / (n - 1), l = h * .5 + hash(i, n, 2) * h * .35, d = (x - w / 2) * .35, cc = sh(c, hash(i, 3, 8) * .4 - .2); p.line(w / 2 + (x - w / 2) * .7, h - 3, x + d, h - 2 - l, cc, 2); p.line(w / 2 + (x - w / 2) * .7 - 1, h - 3, x + d - 1, h - 2 - l, sh(cc, .3)); } return p; }
const wood = '#b5713e', woodD = '#8a5034', stoneC = '#b0a6ae';
const OS = {
  stump: () => { const p = new Pix(18, 14); p.box(4, 4, 10, 8, woodD); p.line(4, 11, 1, 12, woodD, 2); p.line(13, 11, 16, 12, woodD, 2); p.ell(9, 4, 5, 2, '#e8b878'); p.ell(9, 4, 2, 1, '#b5713e', 1); return p.outline(); },
  rock: o => { const p = new Pix(18, 15); if (o.v % 2) { p.ell(9, 8, 7, 5, '#b8aca0'); p.line(6, 9, 9, 11, '#8a7c78'); } else { p.ell(6, 9, 5, 4, '#a89c94'); p.ell(12, 8, 4, 5, '#bcb0a4'); } return p.outline(); },
  pebble: () => { const p = new Pix(14, 11); p.ell(5, 7, 3, 2, '#b8aca0'); p.ell(9, 6, 3, 3, '#cbbfb4'); return p.outline(); },
  branch: o => { const p = new Pix(18, 14); p.line(2, 11, 14, 4, '#a8683e', 3); p.line(8, 8, 9, 3, '#a8683e', 2); p.set(2, 11, '#e8b878'); return p.outline(); },
  weed: o => tuftP(18, 16, o.sea === 2 ? '#c05a3a' : o.sea === 3 ? '#8ab0c0' : '#3aa870', 5).outline(),
  fern: o => { const c = ['#3cb090', '#3a9a5a', '#b04a3a', '#8ab4c8'][o.sea], p = new Pix(18, 14); for (const [a, b] of [[1, 8], [4, 3], [9, 2], [14, 3], [17, 8]]) { p.line(9, 12, a, b, c, 2); p.line(9, 11, a, b - 1, sh(c, .3)); } return p.outline(); },
  flowers: o => { const v = o.v % 4, p = tuftP(20, 22, ['#3aa87c', '#3aa05a', '#a86a3a', '#8ab4c4'][o.sea], 5), W = '#ffffff', cs = [['#a47ae8', '#8a5ad0'], ['#f7b13c', '#f09a2e'], [W, W], ['#ff8ab0', '#ffb0c8']][v].map(q => o.sea === 3 ? '#eaf4ff' : q); if (v === 0) for (const x of [4, 9, 14]) for (let y = 0; y < 8; y++) { const q = 2 + y + x % 4; p.rect(x - 1, q, 3, 1, y & 1 ? cs[1] : cs[0]); p.set(x - 1 + (y & 1), q, sh(cs[0], .35)); } else flowerDots(p, [[4, 8], [10, 4], [15, 9], [8, 13]], cs); return p.outline(); },
  bush: o => { const c = LEAF.oak[o.sea], p = new Pix(24, 22); canopy(p, 12, 1, 20, f => 3 + 8 * Math.sqrt(Math.max(0, 1 - Math.pow((f - .55) / .55, 2))), rampOf(o.sea === 0 ? '#3fae7a' : c), { r: 4, step: 5 }); if (o.b) flowerDots(p, [[6, 8], [12, 5], [17, 9], [9, 14], [16, 15]], o.sea === 1 ? ['#5a2f8a'] : ['#ffffff']); return p.outline(); },
  x: () => { const p = new Pix(16, 12); p.line(4, 3, 11, 9, '#a8683a', 2); p.line(11, 3, 4, 9, '#a8683a', 2); return p; },
  dig: () => { const p = new Pix(16, 14); p.ell(8, 9, 6, 3, '#c98a4e'); p.ell(8, 8, 3, 1, '#a06a3a', 1); p.set(6, 6, '#fff'); p.set(11, 7, '#f0e0c0'); p.set(9, 5, '#d8c0a0'); return p; },
  chest: o => { const p = new Pix(22, 38); p.blit(chestP(CHC[o.col || 0]), 0, 18); const top = o.inv && o.inv.find(s => s); if (top && ITEMS[top.id]) { p.obox(9, 0, 4, 20, '#c98a52'); p.obox(1, 2, 20, 16, '#c98a52'); if (!ITEMS[top.id].place) p.blit(iconPix(top.id), 3, 2); } return p; },
  bench: () => { const p = plankTable(32, 26, '#c07a42'); p.blit(iconPix('sword', 0), 2, 0); p.box(19, 5, 9, 3, '#b0a6ae'); p.rect(22, 3, 2, 6, woodD); return p.outline(); },
  furnace: o => { const p = new Pix(20, 30); wallTex(p, 2, 6, 16, 23, 'stone', stoneC); p.obox(5, 1, 10, 7, '#8a7c80'); p.ell(10, 21, 5, 6, '#2a1a24', 1); if (o.on) { p.ell(10, 23, 4, 3, '#ff7a1e'); p.ell(10, 24, 2, 2, '#ffe04a'); } else p.ell(10, 25, 3, 1, '#6a3a34'); return p.outline(); },
  campfire: o => { const f = o.f || 0, p = new Pix(20, 26); for (const [x, y] of [[4, 21], [8, 23], [12, 23], [16, 21]]) p.ell(x, y, 2, 2, stoneC); p.line(4, 21, 15, 17, '#8a5034', 3); p.line(16, 21, 5, 17, '#a8683e', 3); const h = 3 + f; p.ell(10, 14, 4, 5, '#ff6a1e'); p.poly([[6, 13], [9 + f % 2, 4 + h % 3], [14, 13]], '#ff6a1e'); p.ell(10, 16, 3, 3, '#ffb52e'); p.ell(10, 17, 1, 2, '#fff2a0'); return p.outline(); },
  torch: o => { const f = o.f || 0, p = new Pix(10, 24); p.box(4, 10, 3, 13, '#a8683e'); p.box(3, 9, 5, 3, '#6a5a64'); p.ell(5, 6, 2, 3, '#ff7a1e'); p.set(5 + (f & 1) - (f & 2 ? 1 : 0), 2, '#ff7a1e'); p.ell(5, 7, 1, 1, '#ffe86a'); return p.outline(); },
  lamp: o => { const p = new Pix(14, 34); p.box(6, 14, 3, 17, '#4a6468'); p.box(4, 29, 7, 4, '#4a6468'); p.box(3, 5, 9, 10, o.on ? '#ffe68a' : '#cfe0d8'); p.rect(3, 5, 1, 10, '#3a5458'); p.rect(11, 5, 1, 10, '#3a5458'); p.rect(7, 5, 1, 10, '#3a5458'); p.box(2, 3, 11, 3, '#4a6468'); p.box(5, 1, 5, 2, '#4a6468'); return p.outline(); },
  slantern: o => { const p = new Pix(16, 26); p.box(5, 16, 6, 9, stoneC); p.box(2, 22, 12, 3, stoneC); p.box(4, 9, 8, 7, o.on ? '#ffd87a' : '#5a5060'); p.box(2, 5, 12, 4, stoneC); p.box(6, 2, 4, 3, stoneC); return p.outline(); },
  crystallamp: () => { const p = new Pix(16, 26); p.box(3, 20, 10, 5, stoneC); p.poly([[8, 2], [12, 9], [11, 20], [5, 20], [4, 9]], '#c08aff'); p.line(7, 5, 6, 18, '#f0dcff'); p.line(10, 8, 10, 19, '#8a5ad8'); return p.outline(); },
  scarecrow: () => { const p = new Pix(24, 36); p.rect(11, 28, 3, 7, woodD); p.rect(3, 19, 19, 3, '#e8c06a'); p.box(7, 17, 11, 9, '#4a7ab0'); p.rect(10, 18, 5, 4, '#fff'); p.poly([[6, 26], [19, 26], [21, 31], [4, 31]], '#f0c850'); p.ell(12, 12, 5, 5, '#e0a868'); p.set(10, 12, OUT); p.set(14, 12, OUT); p.set(10, 13, OUT); p.set(14, 13, OUT); p.rect(4, 8, 17, 2, '#e8c06a'); p.box(7, 3, 11, 6, '#e8c06a'); p.rect(7, 7, 11, 1, '#b5563a'); return p.outline(); },
  sprinkler: () => { const p = new Pix(14, 16); p.box(3, 11, 8, 4, '#a8683e'); p.box(6, 5, 3, 7, '#c8d2e2'); p.box(2, 4, 11, 3, '#e8824a'); return p.outline(); },
  sprinkler2: () => { const p = new Pix(14, 18); p.box(3, 13, 8, 4, '#c8a03a'); p.box(6, 6, 3, 8, '#ffd04a'); p.ell(7, 5, 5, 3, '#a874ff'); return p.outline(); },
  beehive: o => { const p = new Pix(20, 26); p.box(3, 6, 14, 6, '#ffd86a'); p.box(3, 12, 14, 6, '#f0b840'); p.box(2, 3, 16, 4, wood); p.rect(8, 14, 4, 3, OUT); p.rect(4, 18, 3, 6, woodD); p.rect(13, 18, 3, 6, woodD); if (o.ready) p.ell(10, 10, 3, 2, '#ff9a1e'); return p.outline(); },
  preserves: o => { const p = new Pix(20, 26); p.box(3, 16, 14, 9, wood); p.box(4, 5, 12, 12, o.item ? '#d8506a' : '#bfe4e8'); p.line(6, 7, 6, 14, '#fff'); p.box(3, 2, 14, 4, '#c98a52'); return p.outline(); },
  trough: o => { const p = new Pix(30, 18); p.box(1, 6, 28, 8, wood); p.rect(3, 13, 3, 4, woodD); p.rect(24, 13, 3, 4, woodD); if (o.n) for (let i = 0; i < 12; i++) p.line(3 + i * 2, 6, 4 + i * 2, 3 + i % 3, '#f0c850', 1); else p.rect(3, 7, 24, 2, sh(wood, -.4)); return p.outline(); },
  raincol: () => { const p = new Pix(20, 24); p.box(3, 5, 14, 18, wood); p.rect(3, 9, 14, 2, '#6a6070'); p.rect(3, 18, 14, 2, '#6a6070'); p.ell(10, 5, 7, 3, woodD); p.ell(10, 5, 5, 2, '#5ab8f0'); return p.outline(); },
  tent: () => { const p = new Pix(50, 44); p.poly([[25, 3], [48, 38], [2, 38]], '#e8d0a0'); p.poly([[25, 3], [48, 38], [36, 38]], '#c8a878'); p.poly([[25, 12], [34, 38], [16, 38]], '#4a3040'); p.line(25, 3, 2, 38, '#a8683e', 2); p.line(25, 3, 48, 38, '#a8683e', 2); p.rect(18, 36, 14, 3, '#b5563a'); return p.outline(); },
  fence: o => { const p = new Pix(16, 22); if (o.r) { p.rect(11, 8, 5, 4, '#c98a52'); p.rect(11, 8, 5, 1, '#e8b478'); p.rect(11, 11, 5, 1, '#8a5034'); p.rect(11, 7, 5, 1, OUT); p.rect(11, 12, 5, 1, OUT); } if (o.l) { p.rect(0, 8, 5, 4, '#c98a52'); p.rect(0, 8, 5, 1, '#e8b478'); p.rect(0, 11, 5, 1, '#8a5034'); p.rect(0, 7, 5, 1, OUT); p.rect(0, 12, 5, 1, OUT); } if (o.u) { p.rect(6, 0, 4, 5, '#8a5034'); p.rect(5, 0, 1, 5, OUT); p.rect(10, 0, 1, 5, OUT); } p.obox(4, 4, 8, 17, '#b5713e'); p.ell(8, 5, 3, 2, '#f0c080'); p.rect(5, 12, 6, 1, '#8a5034'); return p; },
  wfence: o => { const p = new Pix(16, 22), w = '#fff8f0'; if (o.r || o.l) for (const y of [9, 14]) { p.rect(o.l ? 0 : 6, y, o.l && o.r ? 16 : 10, 2, w); p.rect(o.l ? 0 : 6, y + 2, o.l && o.r ? 16 : 10, 1, '#b8a8b8'); } for (const x of [1, 9]) { p.obox(x, 5, 6, 16, w); p.rect(x + 1, 4, 4, 1, w); p.set(x + 1, 4, 0); p.rect(x + 2, 3, 2, 1, OUT); } return p; },
  wall: o => { const p = new Pix(16, 26); p.rect(0, 2, 16, 24, OUT); const a = o.l ? 0 : 1, w = 16 - a - (o.r ? 0 : 1); p.rect(a, 3, w, 11, '#cfc8d0'); p.rect(a, 3, w, 1, '#ece6ec'); if (!o.d) wallTex(p, a, 14, w, 11, 'stone', '#a8a0ac'); else p.rect(a, 14, w, 12, '#cfc8d0'); return p; },
  p_stone: () => { const p = new Pix(16, 16); p.rect(0, 0, 16, 16, '#a8a0b0'); p.box(0, 0, 15, 15, '#d4ccd4'); p.set(4, 5, '#b8b0bc'); p.set(11, 10, '#b8b0bc'); return p; },
  p_cobble: o => { const p = new Pix(16, 16), v = (o.x * 7 + o.y * 3) & 1; for (const [x, y, w, h] of v ? [[1, 1, 8, 6], [10, 2, 5, 5], [2, 9, 6, 5], [9, 8, 6, 7]] : [[1, 2, 6, 6], [8, 1, 7, 6], [1, 9, 7, 6], [9, 8, 6, 6]]) { p.rect(x, y, w, h, '#8f9ea8'); p.rect(x + 1, y, w - 2, h - 1, '#c2ccd0'); } return p; },
  step: o => { const p = new Pix(16, 16), c = ['#a4e4c0', '#a8dca8', '#d8a890', '#c8d4e4'][o.sea]; p.ell(6, 4, 5, 2, c); p.ell(10, 11, 5, 2, c); return p.outline(sh(PALS[o.sea].tuft, -.12)); },
  p_dirt: () => { const p = new Pix(16, 16); p.rect(0, 0, 16, 16, '#e4b276'); p.set(4, 4, '#cf9659'); p.set(11, 9, '#cf9659'); return p; },
  pot: () => { const p = new Pix(18, 24); for (const [x, y] of [[5, 10], [9, 6], [13, 10], [9, 11]]) p.ell(x, y, 4, 3, '#2fa070'); flowerDots(p, [[5, 8], [10, 4], [13, 9], [8, 11]], ['#ffd24a', '#ff8ab0']); p.box(4, 14, 10, 3, '#e0784a'); p.box(5, 17, 8, 6, '#d0683e'); return p.outline(); },
  flowerbox: () => { const p = new Pix(18, 20); p.box(1, 11, 16, 8, wood); for (let i = 0; i < 4; i++) p.ell(3 + i * 4, 9, 2, 3, '#2fa070'); flowerDots(p, [[4, 6], [9, 5], [14, 7], [6, 9], [12, 10]], ['#ffffff']); return p.outline(); },
  seat: () => { const p = new Pix(32, 20); p.box(2, 3, 28, 4, '#d09058'); p.box(1, 9, 30, 5, wood); p.rect(4, 14, 3, 5, woodD); p.rect(25, 14, 3, 5, woodD); p.rect(5, 6, 2, 4, woodD); p.rect(25, 6, 2, 4, woodD); return p.outline(); },
  table: () => { const p = plankTable(32, 28, '#b5683e', 7); p.ell(16, 8, 5, 3, '#fff'); p.ell(16, 7, 3, 2, '#e8a03a'); return p.outline(); },
  blanket: () => { const p = new Pix(32, 32); for (let y = 1; y < 31; y++) for (let x = 1; x < 31; x++) { const a = (x >> 2 & 1) + (y >> 2 & 1); p.set(x, y, ['#fff4f8', '#ffa8c8', '#f0608a'][a]); } p.ell(10, 11, 4, 3, '#b5713e'); p.ell(10, 9, 3, 2, '#e8384a'); p.ell(22, 20, 4, 3, '#fff'); p.ell(22, 19, 2, 2, '#ffd24a'); return p.outline('#c84a78'); },
  arch: () => { const p = new Pix(32, 46); p.rect(2, 14, 4, 31, '#fff0e0'); p.rect(26, 14, 4, 31, '#fff0e0'); for (let a = 0; a <= 20; a++) { const t = Math.PI + a / 20 * Math.PI; p.ell(16 + Math.cos(t) * 12, 15 + Math.sin(t) * 11, 3, 3, a % 2 ? '#2f9e6a' : '#44b880'); } for (let y = 16; y < 44; y += 4) { p.ell(3 + y % 3, y, 2, 2, '#2f9e6a'); p.ell(28 - y % 3, y + 2, 2, 2, '#44b880'); } flowerDots(p, [[8, 7], [16, 4], [24, 7], [3, 22], [29, 28], [4, 36]], ['#ffffff']); return p.outline(); },
  birdbath: () => { const p = new Pix(20, 26); p.box(7, 11, 6, 12, stoneC); p.box(4, 21, 12, 4, stoneC); p.ell(10, 9, 8, 4, stoneC); p.ell(10, 8, 6, 2, '#5ab8f0'); p.ell(5, 4, 2, 2, '#e8384a'); p.set(3, 4, '#fc4'); p.set(7, 5, '#a82a3a'); return p.outline(); },
  birdhouse: () => { const p = new Pix(16, 30); p.rect(7, 16, 3, 13, woodD); p.box(3, 8, 10, 10, '#f4dcc0'); p.poly([[8, 1], [15, 9], [1, 9]], '#e0484a'); p.ell(8, 12, 2, 2, OUT, 1); p.rect(7, 16, 3, 1, '#a63'); return p.outline(); },
  guardian: o => { const p = new Pix(28, 42), s = o.awake ? '#e8dcff' : '#aaa2b0'; p.box(4, 33, 20, 8, s); p.poly([[8, 14], [1, 7], [2, 26], [8, 28]], sh(s, -.1)); p.poly([[20, 14], [27, 7], [26, 26], [20, 28]], sh(s, -.2)); for (const y of [14, 19, 24]) { p.line(2, y, 7, y + 3, sh(s, -.4)); p.line(26, y, 21, y + 3, sh(s, -.4)); } p.ell(14, 23, 6, 10, s); p.ell(14, 10, 5, 5, s); p.poly([[9, 8], [8, 1], [12, 6]], s); p.poly([[19, 8], [20, 1], [16, 6]], s); p.set(12, 10, o.awake ? '#a05cff' : OUT); p.set(16, 10, o.awake ? '#a05cff' : OUT); p.ell(14, 14, 2, 1, sh(s, .3)); p.ell(11, 31, 2, 1, sh(s, .3)); p.ell(17, 31, 2, 1, sh(s, .3)); if (o.awake) p.ell(14, 22, 2, 2, '#c07aff'); return p.outline(); },
  bell: () => { const p = new Pix(30, 38); p.rect(4, 12, 4, 25, woodD); p.rect(22, 12, 4, 25, woodD); p.poly([[15, 1], [29, 13], [1, 13]], '#6a4a48'); p.line(15, 1, 1, 12, '#8a6a64', 2); p.rect(14, 13, 2, 4, OUT); p.poly([[12, 16], [18, 16], [21, 26], [9, 26]], '#ffc23a'); p.rect(9, 25, 13, 2, '#e09a1e'); p.line(12, 18, 11, 24, '#fff0a0'); p.ell(15, 28, 1, 1, '#a86a1a'); return p.outline(); },
  cart: () => { const p = new Pix(34, 26); p.box(3, 9, 24, 9, wood); p.line(26, 12, 32, 8, woodD, 2); for (let i = 0; i < 6; i++) p.ell(5 + i * 4, 7, 2, 3, '#2fa070'); flowerDots(p, [[5, 4], [10, 5], [15, 3], [20, 5], [24, 4]], ['#a47ae8', '#ff8ab0', '#ffffff']); p.ell(9, 20, 4, 4, woodD); p.ell(9, 20, 2, 2, '#d0a070'); p.rect(22, 18, 3, 6, woodD); return p.outline(); },
  gnome: () => { const p = new Pix(16, 24); p.box(4, 15, 8, 7, '#3a7ad0'); p.ell(8, 13, 4, 3, '#ffd8b8'); p.ell(8, 16, 4, 3, '#fff'); p.poly([[8, 1], [13, 11], [3, 11]], '#e8384a'); p.set(6, 12, OUT); p.set(10, 12, OUT); p.rect(4, 21, 3, 2, woodD); p.rect(9, 21, 3, 2, woodD); return p.outline(); },
  gwindow: () => { const p = new Pix(24, 34); p.box(2, 12, 20, 21, '#fff0e0'); p.poly([[12, 1], [22, 12], [2, 12]], '#fff0e0'); p.rect(4, 14, 16, 9, '#a8dcf0'); p.poly([[12, 4], [18, 11], [6, 11]], '#a8dcf0'); p.rect(11, 3, 2, 21, '#fff0e0'); p.line(5, 21, 10, 15, '#fff'); p.rect(4, 25, 16, 6, wood); flowerDots(p, [[7, 27], [12, 28], [17, 27]], ['#ff6a7a']); return p.outline(); },
  /* estructuras fijas */
  well: () => { const p = new Pix(32, 44); p.rect(5, 12, 3, 18, woodD); p.rect(24, 12, 3, 18, woodD); p.poly([[16, 1], [31, 15], [1, 15]], '#b5713e'); for (let i = 4; i < 30; i += 5) p.line(16, 1, i, 14, '#8a5034'); p.rect(15, 15, 1, 8, '#e8d8b8'); wallTex(p, 3, 28, 26, 14, 'stone', stoneC); p.ell(16, 28, 13, 4, '#cfc6ce'); p.ell(16, 28, 9, 2, '#3a7ab8'); return p.outline(); },
  mailbox: o => { const p = new Pix(14, 34); p.rect(6, 22, 3, 11, woodD); p.box(3, 12, 9, 12, '#e8486a'); p.rect(4, 14, 7, 1, '#fff'); p.rect(5, 18, 5, 2, '#8a2a4a'); if (o.mail) { p.obox(1, 0, 12, 9, '#fff'); p.line(2, 1, 7, 5, '#a8a0b8'); p.line(11, 1, 7, 5, '#a8a0b8'); } return p.outline(); },
  bin: () => { const p = new Pix(32, 26); p.box(1, 3, 30, 9, '#c98a52'); p.box(1, 12, 30, 12, wood); p.rect(1, 11, 30, 1, OUT); p.rect(13, 6, 6, 2, '#4a5060'); for (const x of [11, 21]) p.rect(x, 13, 1, 10, '#8a5034'); return p.outline(); },
  board: o => { const p = new Pix(52, 48); p.box(3, 16, 46, 26, wood); p.rect(6, 19, 40, 20, '#e0a068'); p.rect(6, 28, 40, 1, '#c08048'); for (const [x, y, w, h] of [[8, 21, 8, 9], [18, 20, 6, 6], [26, 22, 8, 8], [37, 20, 7, 8], [12, 32, 8, 6], [24, 32, 6, 6], [33, 31, 9, 6]]) { p.box(x, y, w, h, '#fff4e4'); p.rect(x + 2, y + 2, w - 4, 1, '#b8a8b0'); p.set(x + (w >> 1), y, '#e0384a'); } p.rect(6, 42, 5, 5, woodD); p.rect(41, 42, 5, 5, woodD); for (let x = 1; x < 51; x++) p.rect(x, 5, 1, 12, x % 6 < 3 ? '#a8d8d0' : '#78b0ac'); p.rect(1, 16, 50, 2, '#4a7a7c'); if (o.mail) { p.obox(19, 0, 14, 15, '#fff'); p.rect(25, 3, 2, 6, OUT); p.rect(25, 10, 2, 2, OUT); } return p.outline(); },
  fountain: () => { const p = new Pix(50, 46); p.ell(25, 34, 23, 10, stoneC); p.ell(25, 32, 19, 7, '#4ab0f0'); p.box(22, 14, 7, 18, '#c8bec8'); p.ell(25, 16, 11, 4, '#c8bec8'); p.ell(25, 15, 8, 2, '#6ac8ff'); p.ell(25, 8, 3, 4, '#d8d0d8'); for (const x of [15, 35]) p.line(x, 18, x, 30, '#c8f0ff', 2); return p.outline(); },
  windmill: () => { const p = new Pix(46, 72); p.poly([[14, 22], [32, 22], [38, 70], [8, 70]], '#f0e4d4'); for (let y = 30; y < 70; y += 9) for (let x = 10 + y % 7; x < 36; x += 10) p.rect(x, y, 5, 3, '#d0c0b4'); p.poly([[23, 6], [36, 23], [10, 23]], '#8a5a4a'); p.obox(17, 52, 13, 18, wood); p.obox(19, 34, 8, 9, '#5a4a5c'); return p.outline(); },
  waterwheel: () => { const p = new Pix(24, 46); p.box(3, 2, 14, 42, '#8a5a3e'); for (let y = 4; y < 44; y += 5) { p.rect(3, y, 14, 1, '#4a2c2a'); p.rect(4, y + 1, 12, 1, '#c08a5a'); } p.box(17, 19, 6, 8, woodD); p.rect(6, 3, 2, 40, '#6a4030'); p.rect(12, 3, 2, 40, '#6a4030'); return p.outline(); },
  signpost: () => { const p = new Pix(20, 28); p.rect(9, 6, 3, 21, woodD); p.box(2, 5, 15, 6, '#d09058'); p.box(5, 13, 14, 6, '#d09058'); p.rect(4, 7, 9, 1, '#6a4030'); p.rect(8, 15, 8, 1, '#6a4030'); return p.outline(); },
  cavemouth: () => { const p = new Pix(36, 36); for (let i = 0; i < 9; i++) { const a = Math.PI + i / 8 * Math.PI; p.ell(18 + Math.cos(a) * 14, 18 + Math.sin(a) * 14, 4, 4, sh('#a89c98', i % 2 ? .1 : -.1)); } p.rect(1, 18, 7, 18, '#a89c98'); p.rect(28, 18, 7, 18, '#988c8c'); p.ell(18, 18, 11, 12, '#1a1020', 1); p.rect(7, 18, 23, 18, '#1a1020'); p.rect(7, 28, 23, 1, '#2c1c34'); p.rect(7, 32, 23, 1, '#3a2840'); return p.outline(); },
  /* cueva */
  crystal: o => { const c = ['#8ac8ff', '#c08aff', '#ff9ad8', '#8affd8'][o.v % 4], p = new Pix(18, 22); p.poly([[9, 1], [13, 7], [12, 19], [6, 19], [5, 7]], c); p.poly([[4, 9], [7, 13], [6, 20], [1, 19]], sh(c, -.15)); p.poly([[14, 8], [17, 14], [16, 20], [11, 20]], sh(c, -.25)); p.line(8, 4, 7, 17, '#fff'); return p.outline(); },
  barrel: () => { const p = new Pix(16, 20); p.box(2, 3, 12, 16, wood); p.rect(2, 6, 12, 2, '#6a6070'); p.rect(2, 14, 12, 2, '#6a6070'); p.ell(8, 3, 6, 2, '#d09a62'); return p.outline(); },
  ore: o => { const p = OS.rock({ v: 1 }), c = { c: '#ff9a4a', i: '#f0f4ff', g: '#ffdc3a', m: '#c07aff', coal: '#2a2434', gem: '#4affc8', core: '#4ff', f: '#8ae4ff', o: '#5a3a7a' }[o.m] || '#fff'; for (const [x, y] of [[5, 6], [10, 5], [13, 8], [8, 10]]) { p.rect(x, y, 2, 2, c); p.set(x, y, sh(c, .5)); } return p; },
  crock: o => { const c = ['#a08478', '#9ab4cc', '#7a4a4a', '#8a78a8'][o.b || 0], p = new Pix(18, 16); if (o.v % 2) p.ell(9, 9, 7, 5, c); else { p.ell(6, 10, 5, 4, c); p.ell(12, 9, 4, 5, sh(c, .1)); } return p.outline(); },
  hole: () => { const p = new Pix(18, 16); p.ell(9, 8, 8, 7, '#6a5058'); p.ell(9, 8, 6, 5, '#120a18', 1); p.rect(6, 3, 1, 11, wood); p.rect(11, 3, 1, 11, wood); for (const y of [4, 7, 10]) p.rect(6, y, 6, 1, '#d09a62'); return p.outline(); },
  ladder: () => { const p = new Pix(16, 34); p.rect(3, 1, 2, 32, wood); p.rect(11, 1, 2, 32, wood); for (let y = 4; y < 32; y += 5) p.rect(3, y, 10, 2, '#d09a62'); return p.outline(); },
  lift: () => { const p = new Pix(22, 32); p.box(1, 2, 20, 29, '#6a6474'); p.rect(4, 6, 14, 22, '#241a2c'); for (let x = 5; x < 18; x += 3) p.rect(x, 6, 1, 22, '#9a94a4'); p.ell(11, 3, 2, 1, '#ffd04a'); return p.outline(); },
  tchest: o => chestP(o.open ? '#6a5a5a' : '#e0a030'),
  glow: o => { const p = new Pix(16, 16); for (const [x, y, r] of [[5, 7, 4], [11, 9, 3]]) { p.rect(x - 1, y, 2, 14 - y, '#dff'); p.ell(x, y, r, r - 1, '#4ad8f0'); p.set(x - 1, y - 1, '#fff'); p.set(x + 1, y, '#fff'); } return p.outline(); },
  /* interiores */
  counter: o => { const w = o.w * 16, p = new Pix(w, 26); p.box(0, 2, w, 11, '#c98a52'); p.box(0, 13, w, 12, '#8a5034'); for (let x = 10; x < w; x += 12) p.rect(x, 14, 1, 10, '#6a3a2a'); if (o.k) { p.blit(iconPix('coin2'), 0, 0); } return p.outline(); },
  shelf: o => { const p = new Pix(32, 44), r = RNG(o.x * 31 + o.y), its = o.its || ['tomato', 'cabbage', 'jam', 'honey', 'milk', 'bread', 'apple', 'corn']; p.box(0, 1, 32, 42, wood); for (let j = 0; j < 3; j++) { p.rect(2, 4 + j * 13, 28, 10, '#4a2c34'); for (let i = 0; i < 4; i++) { const c = pick(['#e0484a', '#4ab8a8', '#f0b83a', '#a070d8', '#f4e8d8', '#5a8ad0', '#6cc05a', '#ff8ab0'], r); p.box(3 + i * 7, 7 + j * 13, 5, 7, c); if (r() < .4) p.rect(4 + i * 7, 9 + j * 13, 3, 2, '#fff8e8'); } p.rect(2, 14 + j * 13, 28, 1, '#e0a868'); } return p.outline(); },
  books: o => { const p = new Pix(32, 44), r = RNG(o.x * 17 + 5); p.box(0, 1, 32, 42, '#9a5a3a'); for (let j = 0; j < 3; j++) { p.rect(2, 4 + j * 13, 28, 10, '#3a2430'); for (let x = 3; x < 28; x += 3) if (r() < .85) p.box(x, 5 + j * 13 + (r() * 2 | 0), 3, 9, pick(['#c8485a', '#4a7ab0', '#5aa86a', '#e0b04a', '#8a5ab0'], r)); } return p.outline(); },
  bed: () => { const p = new Pix(24, 42); p.box(1, 1, 22, 9, '#a8603a'); p.box(1, 8, 22, 31, '#fff4ec'); p.box(4, 9, 16, 8, '#fff'); p.box(1, 19, 22, 20, '#e0567a'); for (let y = 22; y < 38; y += 5) for (let x = 4; x < 21; x += 5) p.rect(x, y, 2, 2, '#ffb0c8'); p.box(1, 18, 22, 3, '#fff0f4'); p.rect(1, 38, 22, 3, '#8a4a30'); return p.outline(); },
  stove: o => { const p = new Pix(48, 48), f = o.f || 0; p.rect(0, 12, 48, 34, '#5a5060'); wallTex(p, 1, 13, 46, 32, 'stone', '#6a6070'); for (let i = 0; i < 9; i++) { const a = Math.PI + i / 8 * Math.PI; p.ell(24 + Math.cos(a) * 17, 32 + Math.sin(a) * 17, 4, 4, sh('#a89ca4', i % 2 ? .1 : -.1)); } p.ell(24, 32, 14, 15, '#1c1018', 1); p.rect(10, 32, 28, 13, '#1c1018'); p.ell(24, 40, 9, 4, '#ff5a1e'); p.ell(24 + f % 2, 39, 6, 4, '#ffb02e'); p.ell(24, 40, 3, 2, '#fff2a0'); p.line(13, 43, 34, 41, '#8a5034', 3); p.ell(24, 32, 9, 4, '#4a4452'); p.ell(24, 30, 7, 2, '#f0a83a'); p.box(2, 44, 44, 4, '#b8acb4'); return p.outline(); },
  kitchen: () => { const p = new Pix(48, 34); p.box(0, 8, 16, 24, wood); p.box(0, 8, 16, 9, '#d09a62'); p.box(4, 10, 8, 5, '#f0c890'); p.rect(3, 22, 10, 1, '#6a3a2a'); wallTex(p, 16, 17, 16, 15, 'stone', '#c8c0b8'); p.box(16, 8, 16, 9, '#e4dcd4'); p.ell(24, 12, 6, 3, '#4ab0f0'); p.box(32, 8, 16, 24, wood); p.box(32, 8, 16, 9, '#d09a62'); p.ell(37, 11, 2, 2, '#fff'); p.ell(42, 12, 2, 2, '#f4e0b8'); p.line(45, 9, 45, 14, '#c8d2e2'); return p.outline(); },
  plant: () => { const p = new Pix(18, 30); for (const [a, b] of [[2, 8], [5, 3], [9, 1], [13, 3], [16, 8]]) p.line(9, 18, a, b, '#2f9e6a', 3); for (const [a, b] of [[5, 3], [9, 1], [13, 3]]) p.line(9, 18, a, b, '#5ac890'); p.box(4, 18, 10, 10, '#e05a4a'); p.box(3, 17, 12, 3, '#e8705a'); return p.outline(); },
  rug: o => { const w = o.w * 16, h = o.h * 16, p = new Pix(w, h), c = o.c || '#c8485a'; p.box(1, 1, w - 2, h - 2, c); p.rect(3, 3, w - 6, h - 6, '#ffe0c0'); p.rect(4, 4, w - 8, h - 8, c); for (let x = 9; x < w - 6; x += 10) for (let y = 9; y < h - 6; y += 10) { p.set(x, y, '#ffd89a'); p.set(x - 1, y, '#ffd89a'); p.set(x + 1, y, '#ffd89a'); p.set(x, y - 1, '#ffd89a'); p.set(x, y + 1, '#ffd89a'); } return p; },
  itable: () => plankTable(32, 26, '#b5683e', 6).outline(), stool: () => { const p = new Pix(14, 14); p.ell(7, 4, 5, 3, '#d09058'); p.rect(3, 6, 2, 7, woodD); p.rect(9, 6, 2, 7, woodD); return p.outline(); },
  anvil: () => { const p = new Pix(22, 20); p.box(6, 11, 10, 8, woodD); p.box(3, 4, 16, 5, '#6a6878'); p.rect(1, 5, 3, 2, '#6a6878'); p.rect(8, 9, 6, 2, '#4a4858'); return p.outline(); },
  display: o => { const p = new Pix(18, 30); p.box(1, 17, 16, 12, '#8a6ab0'); p.box(0, 14, 18, 4, '#e8c878'); if (o.item) p.blit(iconPix(o.item), 1, 0); else p.rect(6, 12, 6, 2, '#6a4a90'); return p.outline(); },
  cal: () => { const p = new Pix(18, 20); p.box(1, 3, 16, 16, '#fff4e4'); p.rect(1, 3, 16, 4, '#e0484a'); for (let y = 9; y < 18; y += 3) for (let x = 3; x < 15; x += 3) p.set(x, y, '#a89ca4'); p.line(8, 11, 10, 13, '#e0384a'); p.line(10, 11, 8, 13, '#e0384a'); return p.outline(); },
  iwin: () => { const p = new Pix(24, 22); p.box(1, 1, 22, 20, '#a8603a'); p.rect(4, 4, 16, 13, '#a8e0f8'); p.line(5, 15, 12, 5, '#e8fbff', 2); p.rect(11, 4, 2, 13, '#a8603a'); return p.outline(); },
  painting: o => { const p = new Pix(20, 16); p.box(1, 1, 18, 14, '#e0b04a'); p.rect(3, 3, 14, 10, '#8ad0f0'); p.rect(3, 9, 14, 4, '#5ab86a'); p.ell(12, 6, 2, 2, '#fff0a0'); return p.outline(); },
};
ITEMS.coin2 = { id: 'coin2', name: '', cat: 'x', icon: 'coin:#ffc83a' }; ITEMS.bread = ITEMS.toast;
function objSprite(o) {
  const sea = G.sea || 0;
  if (o.t === 'tree') return { c: treeSprite(o.k, sea, o.age, o.fr > 0) };
  if (o.t === 'crop') return { c: cropSprite(o.c, o.st, o.ripe), dy: 2 };
  if (o.t === 'bld') return { c: bldSprite(o.b, sea, o.b === 'faro' ? !!(G.p && G.p.fl.faro) : G.night > .45), dy: 4 };
  if (o.t === 'forage') return { c: icon(o.id), dy: -1 };
  const f = OS[o.t]; if (!f) return null;
  let k = 'o_' + o.t, q = o;
  switch (o.t) {
    case 'weed': case 'fern': { const v = hash(o.x, o.y, 8) * 4 | 0; k += sea + ',' + v; q = { sea, v }; break; } case 'step': k += sea; q = { sea }; break;
    case 'flowers': { const v = o.v % 4 + (hash(o.x, o.y, 8) * 4 | 0) * 4; k += sea + ',' + v; q = { sea, v }; break; }
    case 'bush': k += sea + ',' + (o.b ? 1 : 0); q = { sea, b: o.b }; break;
    case 'rock': case 'crystal': k += o.v % 4; break; case 'crock': k += o.v % 2 + ',' + o.b; break;
    case 'campfire': case 'torch': case 'stove': { const fr = (G.t * 7 | 0) % 3; k += fr; q = { f: fr }; break; }
    case 'chest': { const top = o.inv && o.inv.find(s => s); k += (o.col || 0) + (top ? top.id : ''); break; }
    case 'lamp': case 'slantern': q = { on: G.night > .3 && lampOn(o) }; k += q.on; break;
    case 'furnace': q = { on: G.t < (o.hot || 0) }; k += q.on; break;
    case 'fence': case 'wfence': case 'wall': { const m = G.map, n = (a, b) => { const z = m && m.at && m.at(o.x + a, o.y + b); return z && z.t === o.t ? 1 : 0; }; q = m && m.at ? { l: n(-1, 0), r: n(1, 0), u: n(0, -1), d: n(0, 1) } : { l: 0, r: 0 }; k += [q.l, q.r, q.u, q.d]; break; }
    case 'p_cobble': k += (o.x * 7 + o.y * 3) & 1; break;
    case 'ore': k += o.m; break; case 'guardian': k += o.awake ? 1 : 0; break; case 'mailbox': case 'board': k += o.mail ? 1 : 0; break;
    case 'beehive': k += o.ready ? 1 : 0; break; case 'preserves': k += o.item ? 1 : 0; break; case 'trough': k += o.n > 0 ? 1 : 0; q = { n: o.n }; break; case 'tchest': k += o.open ? 1 : 0; break;
    case 'counter': k += o.w; break; case 'shelf': case 'books': k += o.x + ',' + o.y; break; case 'rug': k += o.w + ',' + o.h + o.c; break; case 'display': k += o.item || ''; break;
  }
  return { c: memo(k, () => f(q).cv()) };
}

/* ---- personajes ---- */
const SKIN = ['#ffe0c4', '#f0b98c', '#c98558', '#8a5638'];
const HATS = ['none', 'straw', 'witch', 'bow', 'cap', 'frog', 'crown', 'hood'];
function charSprite(L, dir, fr) { // dir 0 abajo 1 arriba 2 derecha 3 izquierda
  return memo(['ch', L.hair, L.hs, L.shirt, L.pants, L.skin, L.hat, L.beard, L.kid, dir, fr].join(), () => {
    const p = new Pix(26, 34), side = dir > 1, back = dir === 1, sk = C(SKIN[L.skin || 0]), hr = C(L.hair), hl = sh(hr, .28), hd = sh(hr, -.25), st = C(L.shirt), pt = C(L.pants), k = L.kid ? 3 : 0, bob = fr & 1, by = 17 + k + bob, hy = 6 + k + bob;
    // piernas
    const leg = (x, up) => { p.rect(x, by + 7, 3, 24 - 17 - bob - up + 1 - 1, sh(pt, -.1)); p.rect(x, 31 - up - 1, 3, 2, '#6a4034'); };
    if (side) { const s = [0, 2, 0, -2][fr]; p.rect(11 + s, by + 6, 3, 7 - bob, sh(pt, -.2)); p.rect(11 + s, 30, 4, 2, '#5a3430'); p.rect(12 - s, by + 6, 3, 7 - bob - (fr & 1), pt); p.rect(12 - s, 30 - (fr & 1), 4, 2, '#6a4034'); }
    else { leg(9, fr === 1 ? 2 : 0); leg(14, fr === 3 ? 2 : 0); }
    // pelo trasero
    if (L.hs === 'long' && !back) p.box(side ? 6 : 6, hy + 4, side ? 7 : 14, 14, hd);
    // cuerpo
    const bx = side ? 10 : 8, bw = side ? 7 : 10; p.box(bx, by, bw, 8, st); p.rect(bx, by + 5, bw, 3, pt); p.rect(bx, by + 7, bw, 1, sh(pt, -.25));
    if (!side && !back) { p.rect(11, by, 4, 1, sk); p.rect(10, by + 2, 1, 3, pt); p.rect(15, by + 2, 1, 3, pt); }
    // brazos
    const sw = [0, 1, 0, -1][fr];
    if (side) { p.rect(12 + sw, by + 1, 3, 4, sh(st, -.12)); p.rect(12 + sw * 2, by + 5, 3, 2, sk); } else { p.rect(6, by + 1, 2, 4, sh(st, .1)); p.rect(6, by + 5 - (sw > 0 ? 1 : 0), 2, 2, sk); p.rect(18, by + 1, 2, 4, sh(st, -.15)); p.rect(18, by + 5 - (sw < 0 ? 1 : 0), 2, 2, sk); }
    // cabeza
    p.rect(7, hy + 1, 12, 11, sk); p.set(7, hy + 11, 0); p.set(18, hy + 11, 0); p.rect(8, hy + 11, 10, 1, sh(sk, -.12));
    if (!back) {
      const ey = hy + 6, eye = '#33223c';
      if (side) { p.rect(16, ey, 1, 3, eye); p.set(17, ey + 3, '#ff9a90'); p.set(16, ey, '#6a5a80'); } else { p.rect(9, ey, 2, 3, eye); p.rect(15, ey, 2, 3, eye); p.set(9, ey + 2, '#6a4a78'); p.set(15, ey + 2, '#6a4a78'); p.set(8, ey + 3, '#ff9a90'); p.set(17, ey + 3, '#ff9a90'); p.rect(12, ey + 4, 2, 1, sh(sk, -.3)); }
      if (L.beard) { const b = L.hair; if (side) p.box(12, ey + 3, 7, 4, b); else { p.box(8, ey + 3, 10, 4, b); p.rect(11, ey + 4, 4, 1, sh(sk, -.3)); } }
    }
    // pelo
    const top = () => { p.rect(8, hy - 1, 10, 1, hl); p.rect(7, hy, 12, 4, hr); p.rect(9, hy, 5, 1, hl); };
    if (back) { p.box(7, hy, 12, 10, hr); p.rect(8, hy - 1, 10, 1, hl); p.rect(9, hy + 2, 6, 1, hl); if (L.hs === 'long') { p.box(6, hy + 5, 14, 13, hr); p.rect(8, hy + 8, 1, 9, hd); p.rect(12, hy + 8, 1, 9, hd); p.rect(16, hy + 8, 1, 9, hd); } }
    else if (side) { top(); p.rect(7, hy + 3, 6, 6, hr); p.rect(8, hy + 4, 1, 4, hl); p.rect(17, hy + 3, 2, 2, hr); if (L.hs === 'long') { p.box(5, hy + 5, 7, 12, hr); p.rect(7, hy + 7, 1, 9, hd); } }
    else { top(); p.rect(6, hy + 2, 3, 6, hr); p.rect(17, hy + 2, 3, 6, hr); p.rect(9, hy + 4, 1, 1, hr); p.rect(12, hy + 4, 2, 1, hr); p.rect(16, hy + 4, 1, 1, hr); if (L.hs === 'long') { p.rect(6, hy + 6, 2, 11, hr); p.rect(18, hy + 6, 2, 11, hd); } }
    if (L.hs === 'twin') { if (side) p.ell(6, hy + 9, 3, 6, hr); else { p.ell(4, hy + 9, 2, 6, hr); p.ell(21, hy + 9, 2, 6, hr); p.rect(5, hy + 3, 2, 2, '#e8384a'); p.rect(19, hy + 3, 2, 2, '#e8384a'); } }
    if (L.hs === 'bun') p.ell(side ? 9 : 12.5, hy - 3, 4, 3, hr);
    if (L.hs === 'spiky') for (const x of [7, 10, 13, 16]) p.poly([[x, hy + 1], [x + 2, hy - 4], [x + 4, hy + 1]], hr);
    if (L.hs === 'curly') for (const [x, y] of [[7, 1], [10, -1], [14, -1], [18, 1], [6, 5], [19, 5]]) p.ell(x, hy + y, 3, 3, hr);
    // sombreros
    switch (L.hat) {
      case 'straw': p.ell(12.5, hy + 1, 11, 2, '#f0cc70'); p.box(8, hy - 4, 10, 5, '#f0cc70'); p.rect(8, hy - 1, 10, 1, '#c8503a'); break;
      case 'witch': p.ell(12.5, hy + 1, 11, 2, '#5a3f8a'); p.poly([[8, hy], [14, hy - 7], [18, hy]], '#5a3f8a'); p.rect(8, hy - 1, 10, 1, '#ffd04a'); break;
      case 'bow': p.poly([[12, hy - 1], [6, hy - 5], [6, hy + 2]], '#e8384a'); p.poly([[13, hy - 1], [19, hy - 5], [19, hy + 2]], '#e8384a'); p.rect(12, hy - 2, 2, 2, '#ff8a90'); break;
      case 'cap': p.box(7, hy - 2, 12, 5, '#4a7ad0'); if (!back) p.rect(side ? 17 : 8, hy + 2, side ? 6 : 10, 2, '#3a5aa8'); break;
      case 'frog': p.box(6, hy - 2, 14, 6, '#5cc86a'); for (const x of [8, 17]) { p.ell(x, hy - 3, 2, 2, '#5cc86a'); if (!back) p.set(x, hy - 3, OUT); } break;
      case 'crown': p.box(8, hy - 2, 10, 3, '#ffcf3a'); for (const x of [8, 12, 17]) p.rect(x, hy - 4, 1, 2, '#ffcf3a'); p.set(12, hy - 1, '#e8384a'); break;
      case 'hood': p.rect(6, hy - 1, 14, 4, '#4a5a8a'); p.rect(5, hy + 1, 3, 11, '#4a5a8a'); p.rect(back ? 7 : 18, hy + 1, back ? 13 : 3, 11, '#3a4a78'); p.rect(8, hy - 2, 10, 1, '#6a7ab0'); break;
    }
    p.outline(); return (dir === 3 ? p.flip() : p).cv();
  });
}

/* ---- animales y monstruos ---- */
const ANIM = { chicken: ['Gallina', 'egg', 1, 300], sheep: ['Oveja', 'wool', 3, 900], cow: ['Vaca', 'milk', 1, 1200], pig: ['Cerdita', 'truffle', 2, 1500], alpaca: ['Alpaca', 'wool', 2, 1400] };
function beastSprite(t, fr, fl) {
  return memo(['be', t, fr, fl].join(), () => {
    let p; const a = fr & 1, b = a ? 1 : 0;
    const legs = (xs, y, h, c) => xs.forEach((x, i) => p.rect(x, y, 2, h - ((i & 1) === a && fr ? 1 : 0), c));
    if (t === 'chicken') { p = new Pix(18, 18); p.rect(7, 13, 1, 4, '#f0a030'); p.rect(10, 13, 1, 4 - b, '#f0a030'); p.ell(8, 10, 5, 4, '#fff8ec'); p.ell(3, 7, 2, 3, '#f0e4d4'); p.ell(12, 6, 3, 4, '#fff8ec'); p.rect(11, 1, 3, 2, '#e8384a'); p.rect(15, 6, 2, 2, '#f0a030'); p.set(13, 5, OUT); p.rect(14, 9, 1, 2, '#e8384a'); p.line(6, 10, 9, 11, '#d8c8c0'); }
    if (t === 'cow') { p = new Pix(32, 24); legs([6, 11, 18, 22], 17, 6, '#fff'); p.ell(14, 12, 10, 6, '#fff'); p.ell(9, 10, 4, 3, '#4a4458'); p.ell(17, 14, 3, 2, '#4a4458'); p.ell(25, 9, 5, 5, '#fff'); p.ell(27, 12, 3, 2, '#ffb0b8'); p.set(26, 8, OUT); p.set(28, 12, '#c06070'); p.rect(21, 3, 2, 3, '#e8d8b8'); p.rect(28, 3, 2, 3, '#e8d8b8'); p.line(3, 8, 2, 14, '#fff'); p.rect(12, 17, 4, 2, '#ffb0b8'); }
    if (t === 'pig') { p = new Pix(24, 18); legs([5, 9, 14, 17], 13, 4, '#ff9ab8'); p.ell(10, 9, 8, 5, '#ffb4cc'); p.ell(18, 8, 4, 4, '#ffb4cc'); p.rect(20, 8, 3, 3, '#ff8aac'); p.set(18, 6, OUT); p.poly([[15, 4], [15, 1], [18, 4]], '#ff8aac'); p.set(1, 7, '#ff8aac'); p.set(1, 6, '#ff8aac'); }
    if (t === 'sheep') { p = new Pix(26, 22); legs([6, 10, 15, 18], 16, 5, '#5a4a54'); for (const [x, y] of [[6, 11], [10, 8], [15, 8], [18, 11], [14, 14], [8, 14]]) p.ell(x, y, 4, 4, '#fff8f4'); p.ell(12, 11, 7, 4, '#fff8f4'); p.ell(21, 9, 3, 4, '#5a4a54'); p.ell(20, 5, 3, 2, '#fff8f4'); p.set(22, 8, '#fff'); }
    if (t === 'alpaca') { p = new Pix(26, 32); legs([6, 10, 15, 18], 25, 6, '#e8c8a0'); for (const [x, y] of [[7, 20], [12, 18], [17, 20], [12, 23]]) p.ell(x, y, 5, 4, '#fbe8cc'); p.box(16, 8, 6, 12, '#fbe8cc'); p.ell(19, 7, 4, 4, '#fff4e0'); p.rect(21, 8, 3, 3, '#e8c8a0'); p.set(20, 7, OUT); p.rect(16, 1, 2, 4, '#e8c8a0'); }
    if (t === 'cat') { p = new Pix(20, 18); legs([5, 8, 12, 14], 13, 4, '#8a8078'); p.ell(9, 11, 6, 3, '#a89c90'); p.ell(14, 7, 4, 4, '#a89c90'); p.poly([[11, 4], [11, 0], [14, 4]], '#a89c90'); p.poly([[15, 4], [18, 0], [18, 5]], '#a89c90'); p.set(14, 7, OUT); p.set(17, 7, OUT); p.line(3, 11, 1, 4 + b, '#8a8078', 2); p.line(7, 9, 7, 11, '#7a7068'); p.line(10, 8, 10, 10, '#7a7068'); p.rect(12, 11, 4, 1, '#e8384a'); }
    if (t === 'crow') { p = new Pix(16, 14); p.ell(7, 8, 4, 3, '#3a3448'); p.ell(11, 5, 2, 2, '#3a3448'); p.rect(13, 5, 2, 1, '#f0a030'); p.set(11, 4, '#fff'); if (a) p.poly([[3, 7], [8, 0], [9, 7]], '#4a4460'); else p.line(2, 9, 6, 10, '#2a2438', 2); }
    // monstruos
    if (t.startsWith('slime')) { const c = ['#6fe06a', '#7ac8ff', '#ff7a4a', '#c07aff'][+t[5]]; p = new Pix(22, 20); p.ell(11, 13 + b, 8 + b, 6 - b, c); p.ell(11, 9 + b * 2, 5, 4, c); p.set(8, 8 + b * 2, '#fff'); p.set(9, 7 + b * 2, '#fff'); p.rect(8, 12 + b, 2, 3, OUT); p.rect(13, 12 + b, 2, 3, OUT); p.rect(10, 15, 3, 1, OUT); p.set(6, 15, '#ff9ab0'); p.set(16, 15, '#ff9ab0'); if (t[5] === '0') { p.line(11, 5, 11, 2, '#3a9a4a'); p.ell(13, 2, 2, 1, '#4ab85a'); } }
    if (t === 'bat') { p = new Pix(26, 18); const w = '#7a5a9a'; p.poly(a ? [[9, 9], [1, 2], [2, 11]] : [[9, 8], [1, 14], [5, 6]], w); p.poly(a ? [[17, 9], [25, 2], [24, 11]] : [[17, 8], [25, 14], [21, 6]], w); p.ell(13, 9, 4, 5, '#5a3f7a'); p.poly([[10, 5], [9, 1], [12, 4]], '#5a3f7a'); p.poly([[14, 4], [17, 1], [16, 5]], '#5a3f7a'); p.set(11, 8, '#ff5a6a'); p.set(15, 8, '#ff5a6a'); p.set(12, 12, '#fff'); p.set(14, 12, '#fff'); }
    if (t === 'shade') { p = new Pix(22, 28); const c = '#4a2f7a'; p.ell(11, 10, 7, 8, c); p.poly([[4, 10], [18, 10], [17, 22], [14, 18 + b * 2], [11, 25 - b], [8, 18 + b * 2], [5, 23]], c); p.ell(8, 10, 2, 2, '#f0dcff', 1); p.ell(14, 10, 2, 2, '#f0dcff', 1); p.set(8, 11, OUT); p.set(14, 11, OUT); p.ell(11, 15, 1, 1, '#1c0c30', 1); p.line(7, 4, 9, 2, '#8a6ac8'); }
    if (t === 'shroom') { p = new Pix(22, 22); p.box(7, 11, 8, 8, '#f4e4cc'); p.ell(11, 8, 9, 6, '#e8486a'); p.rect(2, 11, 19, 1, '#f8b0b8'); p.ell(7, 6, 1, 1, '#fff'); p.ell(14, 5, 2, 1, '#fff'); p.rect(8, 13, 2, 2, OUT); p.rect(13, 13, 2, 2, OUT); p.rect(6 + b, 19, 4, 2, woodD); p.rect(12 - b, 19, 4, 2, woodD); }
    if (t === 'golem') { p = new Pix(28, 30); const c = '#8a8494'; p.ell(14, 15, 9, 8, c); p.ell(14, 7, 6, 5, sh(c, .1)); p.ell(4, 16 + b, 3, 5, c); p.ell(24, 16 - b, 3, 5, c); p.box(7, 22, 5, 7 - b, c); p.box(16, 22, 5, 6 + b, c); p.rect(11, 7, 2, 2, '#4affff'); p.rect(16, 7, 2, 2, '#4affff'); p.ell(14, 15, 2, 2, '#4affff'); p.line(9, 11, 12, 13, sh(c, -.4)); p.ell(9, 3, 3, 1, '#5ab86a'); }
    if (t === 'wisp') { p = new Pix(18, 22); p.ell(9, 13, 6, 6, '#ff6a1e'); p.poly([[4, 11], [8 + b, 1], [14, 11]], '#ff6a1e'); p.ell(9, 14, 4, 4, '#ffb52e'); p.rect(7, 13, 1, 3, OUT); p.rect(11, 13, 1, 3, OUT); }
    if (t === 'boss') { p = new Pix(74, 70); const c = '#6a4aa8'; for (const s of [-1, 1]) { p.poly([[37 + s * 10, 28], [37 + s * 35, 6 + b * 4], [37 + s * 34, 40], [37 + s * 24, 34], [37 + s * 12, 46]], sh(c, -.25)); for (const q of [22, 29]) p.line(37 + s * 12, 30, 37 + s * q, 14 + b * 3, sh(c, .2)); } p.ell(37, 46, 18, 18, c); p.ell(37, 50, 11, 13, '#c8a8f0'); for (let y = 42; y < 62; y += 5) p.line(29, y, 45, y, '#a888d8'); p.ell(37, 24, 14, 12, sh(c, .08)); p.poly([[26, 17], [20, 1], [32, 12]], '#ffe0a0'); p.poly([[48, 17], [54, 1], [42, 12]], '#ffe0a0'); p.ell(31, 24, 3, 4, '#fff'); p.ell(43, 24, 3, 4, '#fff'); p.rect(31, 23, 2, 4, '#ff4ab0'); p.rect(42, 23, 2, 4, '#ff4ab0'); p.ell(37, 31, 5, 2, '#4a2f7a'); p.set(34, 32, '#fff'); p.set(40, 32, '#fff'); p.ell(24, 64, 7, 4, c); p.ell(50, 64, 7, 4, c); p.ell(37, 44, 3, 3, '#ff5cc0'); }
    p.outline(); return (fl ? p.flip() : p).cv();
  });
}
/* ---- luz por bandas (aspecto pixel) ---- */
function lightSprite(r, col) { return memo('li' + r + col, () => { const c = mk(r * 2, r * 2), g = c.getContext('2d'), im = g.createImageData(r * 2, r * 2), v = C(col); for (let y = 0; y < r * 2; y++) for (let x = 0; x < r * 2; x++) { const d = Math.hypot(x - r + .5, y - r + .5) / r; if (d >= 1) continue; const a = Math.floor((1 - d) * 7 + ((x + y) & 1) * .5) / 7, i = (y * r * 2 + x) * 4; im.data[i] = v & 255; im.data[i + 1] = v >> 8 & 255; im.data[i + 2] = v >> 16 & 255; im.data[i + 3] = Math.min(255, a * 290); } g.putImageData(im, 0, 0); return c; }); }
