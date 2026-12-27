/* ===== Interfaz: madera tallada, latón y pergamino. Aquí se dibuja el aspecto; las ventanas siguen en ui.js y sus módulos ===== */
Object.assign(UI, { ink: '#3b2419', soft: '#76543a', page: '#f0dcb4', slot: '#e4cb9a', line: '#a27a50', pink: '#dcae62', brown: '#8a5436', cover: '#6a4029' });
TABC.splice(0, TABC.length, '#a8583e', '#8c93a0', '#c99a55', '#b8606a', '#d3b77e', '#7f68a4', '#6f98a0', '#7a5a48', '#6d8a70', '#d09a3a');
const NEG = '#24130e', CREMA = '#fbecc8';
const _tn = new Map(), tono = (c, k) => { const q = c + k; let r = _tn.get(q); if (!r) { const v = sh(c, k); _tn.set(q, r = `rgb(${v & 255},${v >> 8 & 255},${v >> 16 & 255})`); } return r; };
const _lz = new Map(), lienzo = (k, w, h, f) => { let c = _lz.get(k); if (!c) { const p = new Pix(w, h); f(p); if (_lz.size > 90) _lz.clear(); _lz.set(k, c = p.cv()); } return c; };
// veta de la madera en un punto
const veta = (x, y, c, s = 0) => { const q = noise((x + s * 37) / 26, (y + s * 11) / 2.4, 401); return sh(c, (q > .66 ? -.16 : q < .3 ? .09 : 0) + (hash(x >> 3, y, 402 + s) > .93 ? -.1 : 0)); };
// latón en las cuatro esquinas
function cantos(p, x, y, w, h, n = 7) { for (const [a, b, i, j] of [[x, y, 1, 1], [x + w - 1, y, -1, 1], [x, y + h - 1, 1, -1], [x + w - 1, y + h - 1, -1, -1]]) { for (let k = 0; k < n; k++) for (let t = 0; t < 3; t++) { const c = t === 0 ? '#f4d078' : t === 1 ? '#cf9a3c' : '#8a5a20'; if (k >= t) { p.set(a + k * i, b + t * j, c); p.set(a + t * i, b + k * j, c); } } p.set(a, b, 0); p.set(a + n * i, b, NEG); p.set(a + n * i, b + j, NEG); p.set(a, b + n * j, NEG); p.set(a + i, b + n * j, NEG); p.set(a + 3 * i, b + j, '#fff0b8'); } }
// tablero macizo: canto claro arriba, sombra abajo y veta
function tabla(p, x, y, w, h, c, s = 0) { p.rect(x + 1, y, w - 2, h, NEG); p.rect(x, y + 1, w, h - 2, NEG); for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { let v = veta(x + i, y + j, c, s); if (j === 1) v = sh(v, .34); else if (i === 1) v = sh(v, .16); else if (j > h - 4) v = sh(v, -.3); else if (i === w - 2) v = sh(v, -.22); p.set(x + i, y + j, v); } }
function papel(p, x, y, w, h, s = 0) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const d = Math.min(i, j, w - 1 - i, h - 1 - j), n = noise(i / 23 + s, j / 17, 403); let k = (n - .5) * .07 - (d < 9 ? (9 - d) * .016 : 0) + (hash(i, j, 404) > .985 ? -.07 : 0) + (hash(i >> 2, j, 405) > .988 ? .07 : 0); if (j === 0 || i === 0) k -= .2; p.set(x + i, y + j, sh(UI.page, k)); } }

/* ---- marco de ventana: 7 px de madera alrededor de la página ---- */
function marco(x, y, w, h, tit) {
  x = Math.floor(x); y = Math.floor(y); w = Math.floor(w); h = Math.floor(h); F(x - 4, y - 2, w + 12, h + 12, '#0005');
  X.drawImage(lienzo(['mar', w, h, tit ? 1 : 0].join(), w + 14, h + 14, p => {
    tabla(p, 0, 0, w + 14, h + 14, '#7c4c2e', 1); p.rect(5, 5, w + 4, h + 4, NEG); p.rect(6, 6, w + 2, h + 2, '#c08a4c'); papel(p, 7, 7, w, h); cantos(p, 0, 0, w + 14, h + 14, 13);
    if (tit) { p.rect(7, 7, w, 18, NEG); for (let j = 0; j < 16; j++) for (let i = 0; i < w; i++) p.set(7 + i, 7 + j, j === 0 ? sh('#5c3624', .3) : j > 13 ? sh('#5c3624', -.3) : veta(i, j, '#5c3624', 3)); p.rect(7, 24, w, 1, '#d9a24a'); p.rect(7, 25, w, 1, '#c4a066'); for (const a of [w * .25, w * .75]) { p.rect(7 + Math.round(a) - 9, 14, 19, 1, '#b98438'); p.rect(7 + Math.round(a) - 1, 13, 3, 3, '#e8bc5c'); } }
  }), x - 7, y - 7);
}
panel = function (x, y, w, h, title, ic) {
  marco(x, y, w, h, title); if (!title) return; const t = textW(title) + 16, tx = x + w / 2 - t / 2 | 0; if (t > w * .5 - 24) F(tx, y + 1, t, 14, '#5c3624'); T(title, x + w / 2, y + 5, CREMA, { al: 'c', sh: NEG }); if (ic) X.drawImage(icon(ic), x + 5, y); if (btn(x + w - 17, y + 2, 13, 13, '×', { c: '#a8402e' })) close();
};

/* ---- cajas, botones y casillas ---- */
const CLARO = { '#fff': '#f8e9c6', '#ffffff': '#f8e9c6', '#fff8fb': '#f8e9c6', '#fff6ee': '#f8e9c6', '#fff8ea': '#f8e9c6', '#fff6e4': '#f8e9c6', '#fdf4e4': '#e4cb9a', '#d8f0c4': '#d4dc9c', '#fffaf0': '#f8e9c6', '#fff4dc': '#f8e9c6', '#fff6e0': '#f8e6bc', '#e8d4de': '#cda873', '#f4ecd8': '#ecd6a8', '#bfe8d8': '#9dbfa8', '#bfeed8': '#9dbfa8', '#8af0b8': '#9dbfa8', '#d8f8c8': '#d4dc9c', '#ffd8d0': '#ecb890', '#bfe4ff': '#b4cdd4', '#ffd0a8': '#e8a868', '#eefaff': '#dce6dc', '#ff9a9a': '#d87860' };
rr = function (x, y, w, h, c, o = NEG) {
  c = CLARO[c] || c; if (o === '#0d0912' || o === '#5a2c34' || o === '#7a4048' || o === '#2c1420') o = NEG; else if (o === '#b88a9a' || o === '#8a6a7a') o = UI.line; else if (o === '#b0587a') o = '#94402c';
  F(x + 1, y, w - 2, h, o); F(x, y + 1, w, h - 2, o); F(x + 1, y + 1, w - 2, h - 2, c); if (w > 18 && h > 11 && c[0] === '#' && c.length === 7) { F(x + 1, y + 1, w - 2, 1, tono(c, .3)); F(x + 1, y + h - 2, w - 2, 1, tono(c, -.2)); F(x + w - 2, y + 2, 1, h - 4, tono(c, -.1)); }
};
const BOT = { '#ffd890': '#e0a53e', '#ffe0a8': '#c08a44', '#9ae8a8': '#5b8648', '#fff': '#ead2a0', '#d8ccd4': '#a88660', '#ffe8a8': '#e0a53e', '#ffe08a': '#e0a53e', '#b8e8f4': '#6f98a0', '#f4e4d8': '#d9b880', '#ffffff': '#ead2a0' };
btn = function (x, y, w, h, s, o = {}) {
  x = Math.floor(x); y = Math.floor(y); w = Math.floor(w); h = Math.floor(h); const hv = inR(x, y, w, h) && !o.off, c = o.off ? '#bfa27a' : BOT[o.c] || o.c || '#8f5b36', v = C(c), luz = ((v & 255) * .3 + (v >> 8 & 255) * .59 + (v >> 16 & 255) * .11) > 140;
  X.drawImage(lienzo(['bot', w, h, c, hv ? 1 : 0, o.off ? 1 : 0].join(), w, h, p => { p.rect(1, 0, w - 2, h, o.off ? '#8a6c4c' : NEG); p.rect(0, 1, w, h - 2, o.off ? '#8a6c4c' : NEG); for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { let q = o.off ? C(c) : veta(i, j, hv ? sh(c, .16) : c, w); if (!o.off) { if (j === 1) q = sh(q, .36); else if (j > h - 4) q = sh(q, -.3); else if (i === 1) q = sh(q, .15); } p.set(i, j, q); } if (!o.off && w > 56 && h > 12) for (const i of [4, w - 6]) { p.rect(i, (h >> 1) - 1, 2, 2, '#e8bc5c'); p.set(i + 1, h >> 1, '#7a4c1c'); } }), x, y);
  if (o.ic) X.drawImage(icon(o.ic), x + 3, y + (h - 16 >> 1)); if (s !== undefined && s !== null && s !== '') T(s, x + w / 2 + (o.ic ? 8 : 0), y + (h - 7 >> 1), o.off ? '#80623f' : luz ? UI.ink : CREMA, { al: 'c', sh: o.off || luz ? 0 : tono(c, -.5) });
  if (hv && mouse.click && !clicked) { clicked = true; sfx('click'); return true; } return false;
};
const hueco3 = (w, h, c) => lienzo(['hue', w, h, c].join(), w, h, p => { p.rect(0, 0, w, h, '#7c5636'); p.rect(1, 1, w - 2, h - 2, c); p.rect(1, 1, w - 2, 1, sh(c, -.3)); p.rect(1, 2, 1, h - 3, sh(c, -.2)); p.rect(2, 2, w - 4, 1, sh(c, -.12)); p.rect(1, h - 2, w - 2, 1, sh(c, .3)); });
const agua = (s, x, y) => { F(x + 2, y + 16, 16, 3, NEG); F(x + 3, y + 17, 14 * P().canW / (30 + P().tl.can * 25), 1, '#5ab4e0'); };
slot = function (x, y, s, o = {}) {
  const hv = inR(x, y, 20, 20); X.drawImage(hueco3(20, 20, o.sel ? '#f8e9c0' : hv ? '#f2dfb4' : UI.slot), x, y); if (o.sel) { for (const [a, b, w, h] of [[0, 0, 20, 1], [0, 19, 20, 1], [0, 0, 1, 20], [19, 0, 1, 20]]) F(x + a, y + b, w, h, '#d8902a'); }
  if (s) { X.drawImage(icon(s.id, ITEMS[s.id].cat === 'tool' ? P().tl[s.id] : 0), x + 2, y + 2); if (s.n > 1) num(s.n, x + 19, y + 12); if (hv && !G.held) itemTip(s.id); if (s.id === 'can') agua(s, x, y); } return hv;
};
hbSlot = function (x, y, s, on) {
  const n = Math.round((x - hbX() - 6) / 21);
  if (on) { F(x - 2, y - 3, 24, 26, NEG); F(x - 1, y - 2, 22, 24, '#d8942e'); F(x - 1, y - 2, 22, 1, '#ffe69a'); F(x - 1, y - 2, 1, 23, '#f4c45c'); F(x, y - 1, 20, 22, '#7a4a1c'); F(x + 1, y, 18, 20, '#fbefcc'); F(x + 1, y, 18, 1, '#dcc490'); } else X.drawImage(hueco3(20, 20, '#d6b982'), x, y);
  if (s) { X.drawImage(icon(s.id, ITEMS[s.id].cat === 'tool' ? P().tl[s.id] : 0), x + 2, y + 2 - (on ? 1 : 0)); if (s.n > 1) TB(s.n, x + 20, y + 13, { al: 'r' }); if (s.id === 'can') agua(s, x, y); if (inR(x, y, 20, 20) && !G.held) itemTip(s.id); } T((n + 1) % 10, x + 2, y + (on ? 0 : 1), on ? '#a86414' : '#8c683e');
};
keycap = function (k, x, y) { const w = Math.max(12, textW(k) + 8); x -= w >> 1; F(x, y + 1, w, 13, NEG); F(x + 1, y, w - 2, 15, NEG); F(x + 1, y + 1, w - 2, 12, '#b08a58'); F(x + 1, y + 1, w - 2, 10, CREMA); F(x + 1, y + 1, w - 2, 1, '#ffffff'); T(k, x + w / 2 + .5, y + 3, UI.ink, { al: 'c' }); return w; };
// tintas legibles sobre pergamino; los textos con contorno no se tocan
const TINTA = { '#b0587a': '#94402c', '#a8701a': '#875010', '#b8781a': '#875010', '#a8501a': '#8a3c14', '#e0384a': '#b0282c', '#c83a3a': '#a82c2c', '#c0303a': '#a82c2c', '#2f8a5a': '#2c6a3a', '#2f8a4a': '#2c6a3a', '#7ab090': '#5a8458', '#8a5ab0': '#66398c', '#2a88b0': '#1f5c7c', '#e0ccd8': '#cbac78', '#d4bccb': '#c4a470', '#bfa4b4': '#a88656', '#a08898': '#80623f', '#ff4a7a': '#d03848', '#1c121c': '#3b2419' };
const T_ = T; T = function (s, x, y, col = UI.ink, o) { return T_(s, x, y, o && o.out ? col : TINTA[col] || col, o); };

/* ---- marcador: salud, hambre y sed ---- */
function barraV(x, y, w, h, v, c) { F(x, y, w, h, NEG); F(x + 1, y + 1, w - 2, h - 2, '#4c2c20'); const q = Math.round((w - 2) * clamp(v, 0, 100) / 100); F(x + 1, y + 1, q, h - 2, c); F(x + 1, y + 1, q, 1, tono(c, .42)); F(x + 1, y + h - 2, q, 1, tono(c, -.34)); if (h > 8) for (const k of [.25, .5, .75]) F(x + 1 + Math.round((w - 2) * k), y + h - 4, 1, 3, '#24130e88'); }
function hudVida(p) {
  X.drawImage(lienzo('vida', 120, 34, q => { tabla(q, 0, 0, 120, 34, '#7c4c2e', 5); cantos(q, 0, 0, 120, 34, 6); }), 2, 2); const mal = v => v < 22 && (G.t * 3 | 0) % 2;
  X.drawImage(faceI(mal(p.hp) ? '#ffb0a0' : '#d8443c', 'h'), 6, 6); barraV(21, 6, 97, 12, p.hp, p.hp < 30 ? '#e8402c' : '#c4423a');
  X.drawImage(pip('f', mal(p.food) ? 0 : 1), 8, 21); barraV(19, 23, 40, 7, p.food, '#d88a34'); X.drawImage(pip('w', mal(p.water) ? 0 : 1), 64, 21); barraV(75, 23, 43, 7, p.water, '#4590c4');
}
/* ---- fecha, hora, tiempo y bolsa ---- */
function hudReloj(p) {
  const x = VW - 114, y = 2, h12 = Math.floor(G.min / 60) % 24, mm = Math.floor(G.min % 60 / 10) * 10, dom = G.day % 7 === 0;
  X.drawImage(lienzo('reloj', 112, 66, q => { for (const a of [64, 100]) { q.rect(a, 36, 3, 8, NEG); q.rect(a + 1, 36, 1, 8, '#d8a24a'); } tabla(q, 48, 41, 64, 25, '#6c4028', 8); q.rect(51, 44, 58, 19, NEG); papel(q, 52, 45, 56, 17, 4); tabla(q, 0, 0, 112, 38, '#7c4c2e', 6); q.rect(4, 4, 76, 30, NEG); papel(q, 5, 5, 74, 28, 2); q.rect(5, 18, 74, 1, '#c4a066'); q.rect(83, 4, 25, 30, NEG); papel(q, 84, 5, 23, 28, 3); q.rect(84, 5, 23, 9, '#a8402e'); q.rect(84, 5, 23, 1, '#d87858'); q.rect(84, 13, 23, 1, '#702418'); cantos(q, 0, 0, 112, 38, 6); }), x, y);
  const wi = { sun: ['#ffc93a', 'sun'], wind: ['#a8d8b8', 'wind'], rain: ['#5ab0f0', 'rain'], storm: ['#7a6ac0', 'rain'], snow: ['#a8d8ff', 'snow'], mist: ['#b98cff', 'mist'] }[G.weather];
  X.drawImage(memo('wi' + G.weather, () => { const q = new Pix(13, 13), c = wi[0]; if (wi[1] === 'sun') { q.ell(6, 6, 3, 3, c); for (let i = 0; i < 8; i++) q.set(6 + Math.round(Math.cos(i * TAU / 8) * 5), 6 + Math.round(Math.sin(i * TAU / 8) * 5), c); } else if (wi[1] === 'snow') { q.line(6, 1, 6, 11, c); q.line(1, 6, 11, 6, c); q.line(3, 3, 9, 9, c); q.line(9, 3, 3, 9, c); } else { q.ell(4, 5, 3, 2, '#fff'); q.ell(8, 4, 3, 3, '#fff'); for (const a of [3, 6, 9]) q.line(a, 9, a - 1, 11, c); } return q.outline().cv(); }), x + 7, y + 5);
  T(SEASONS[G.sea], x + 49, y + 8, UI.ink, { al: 'c' }); TB(`${String(h12).padStart(2, '0')}:${String(mm).padStart(2, '0')}`, x + 42, y + 21, { al: 'c', sc: 1.2, c: UI.ink, out: 0 });
  T(DAYS[(G.day - 1) % 7], x + 96, y + 6, dom ? '#ffe08a' : CREMA, { al: 'c' }); TB(G.day, x + 95, y + 17, { al: 'c', c: UI.ink, out: 0, sc: G.day > 9 ? 1 : 1.4 });
  T(p.gold, VW - 21, y + 46, UI.ink, { al: 'r' }); X.drawImage(icon('coin2'), VW - 18, y + 44, 10, 10); T(p.ess, VW - 21, y + 54, '#5a3480', { al: 'r' }); X.drawImage(icon('essence'), VW - 18, y + 53, 10, 10);
}
/* ---- barra de objetos y accesos ---- */
function hudBarra(p) {
  const bx = hbX(), by = hbY();
  for (let i = 0; i < 3; i++) { const on = i === p.row, a = bx + 12 + i * 22, b = by - (on ? 16 : 13); F(a, b + 1, 21, 14, NEG); F(a + 1, b, 19, 14, NEG); F(a + 1, b + 1, 19, 12, on ? '#e0a53e' : '#6c4028'); F(a + 1, b + 1, 19, 1, on ? '#ffe08a' : '#a06c44'); T('ABC'[i], a + 11, b + 2, on ? UI.ink : '#d0a878', { al: 'c' }); }
  X.drawImage(lienzo('barra', 232, 34, q => { tabla(q, 0, 0, 232, 34, '#7c4c2e', 7); q.rect(6, 5, 219, 24, NEG); q.rect(7, 6, 217, 22, '#4c2c20'); q.rect(7, 27, 217, 1, '#6c4028'); cantos(q, 0, 0, 232, 34, 8); }), bx - 5, by - 3);
  for (let i = 0; i < 10; i++) if (i !== p.sel) hbSlot(bx + 6 + i * 21, by + 4, p.inv[p.row * 10 + i], false); hbSlot(bx + 6 + p.sel * 21, by + 4, p.inv[p.row * 10 + p.sel], true);
  BTNS.forEach((b, i) => { const a = VW - 88 + i * 22, c = VH - 24, hv = inR(a, c, 20, 20); X.drawImage(lienzo('acc' + (hv ? 1 : 0), 20, 21, q => { tabla(q, 0, 0, 20, 21, hv ? '#b07a48' : '#7c4c2e', 9); q.rect(2, 3, 16, 14, NEG); q.rect(3, 4, 14, 12, hv ? '#f8e9c0' : '#d6b982'); q.rect(3, 4, 14, 1, '#a88654'); }), a, c); X.drawImage(icon(b[1]), a + 2, c + 1); T(b[0].toUpperCase(), a + 20, c + 14, '#fff', { al: 'r', out: NEG }); });
}