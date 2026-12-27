'use strict';
/* ===== Lunas: el tiempo del valle =====
   Cada estación dura una luna entera: 28 noches. Aquí están el farol que hace de reloj,
   las fases de la luna, el almanaque (tecla K o clic en el reloj) y el que cuelga en las paredes */
const LAEST = ['la primavera', 'el verano', 'el otoño', 'el invierno'];
const LUNAC = ['#5f9a4a', '#dca032', '#b8562e', '#5c9cc4'], LUNAL = [
  'La savia sube y el valle vuelve a oler a tierra.', 'Días largos, piedra caliente y noches cortas.',
  'El bosque se desnuda y los graneros se llenan.', 'Todo calla. Solo el Farol sigue despierto.'];
const EMBL = [
  ['......ggg', 'gg...gggg', 'gggg.ggG.', '.gggGgG..', '..GGG....', '....G....', '....G....', '..ddGdd..', '.ddddddd.'],
  ['....o....', '.o.....o.', '...ooo...', '..oyyyo..', 'o.oywyo.o', '..oyyyo..', '...ooo...', '.o.....o.', '....o....'],
  ['......nn.', '..nnnnnr.', '.nnonnrn.', '.nonnrnn.', 'nnnnrnnn.', 'nnnrnnn..', '.nrnnn...', '.rnn.....', 'r........'],
  ['....b....', '..b.b.b..', '...bcb...', '.b.bcb.b.', 'bbccwccbb', '.b.bcb.b.', '...bcb...', '..b.b.b..', '....b....']
], EMBC = { g: '#6cae50', G: '#3c7038', d: '#7a5034', r: '#d05a2c', o: '#f09a34', y: '#ffd864', w: '#fffbe0', n: '#d07a34', b: '#5c9cc4', c: '#c4e8f8' };
const emblema = s => lienzo('emb' + s, 9, 9, p => EMBL[s].forEach((l, y) => { for (let x = 0; x < 9; x++) if (EMBC[l[x]]) p.set(x, y, EMBC[l[x]]); }));
const faseL = d => d === 28 ? 'Luna oscura' : d < 7 ? 'Luna naciente' : d === 7 ? 'Media luna que crece' : d < 14 ? 'Luna creciente' : d === 14 ? 'Luna llena' : d < 21 ? 'Luna menguante' : d === 21 ? 'Media luna que mengua' : 'Luna vieja';
// disco de la luna con la parte iluminada que le toca esa noche
function lunaP(p, cx, cy, r, d, lu = '#fff2c4', os = '#36405e') {
  const k = Math.cos(Math.PI * (d % 14) / 14 + (d === 14 ? Math.PI : 0));
  for (let y = -r; y <= r; y++) { const w = Math.sqrt((r + .35) ** 2 - y * y); for (let x = -r; x <= r; x++) { if (Math.abs(x) > w) continue; const on = d === 28 ? false : d <= 14 ? x > w * k - .01 : x < w * k + .01; p.set(cx + x, cy + y, on ? (hash(x + 9, y + 9, 611) > .8 && r > 3 ? sh(lu, -.12) : lu) : os); } }
}
const lunaI = (d, r, ap) => lienzo(['lun', d, r, ap ? 1 : 0].join(), r * 2 + 1, r * 2 + 1, p => ap ? lunaP(p, r, r, r, d, '#98927e', '#2c3550') : lunaP(p, r, r, r, d));

/* ---- el paisaje de dentro del farol y del almanaque: cielo según la hora y colinas según la luna ---- */
const CIELO = [[0, '#0c1230', '#26305c'], [300, '#141a40', '#4a4478'], [375, '#4c5a94', '#f0a070'], [480, '#6cb0dc', '#cfe8e4'], [1020, '#64a8d8', '#d8e8d0'], [1140, '#5a5a9c', '#f49a5c'], [1230, '#1c2250', '#7a4a78'], [1320, '#0c1230', '#26305c'], [1440, '#0c1230', '#26305c']];
const COLIN = [['#86bc68', '#4e8a4c'], ['#c8b44c', '#6a8c3c'], ['#cc7a3c', '#8a4830'], ['#e4f0f8', '#9cbcd4']];
function paisaje(p, x0, y0, w, h, min, sea, dia, tiempo) {
  min = (min % 1440 + 1440) % 1440; let i = 0; while (i < CIELO.length - 2 && min >= CIELO[i + 1][0]) i++; const a = CIELO[i], b = CIELO[i + 1], t = (min - a[0]) / (b[0] - a[0]), gris = { rain: .5, storm: .65, snow: .3, mist: .4 }[tiempo] || 0, gc = tiempo === 'mist' ? '#8a78b0' : '#5c6478', noc = min < 340 || min > 1200;
  const c1 = mix(mix(a[1], b[1], t), gc, gris), c2 = mix(mix(a[2], b[2], t), gc, gris * .8); for (let y = 0; y < h; y++) p.rect(x0, y0 + y, w, 1, mix(c1, c2, Math.min(1, Math.round(y / h * 7) / 6)));
  if (noc && gris < .5) for (let k = 0; k < w * h / 34; k++) p.set(x0 + (hash(k, 3, 613) * w | 0), y0 + (hash(k, 7, 613) * h * .62 | 0), k % 3 ? '#8c98c8' : '#f4f0d8');
  // sol de 6 a 20 h y luna de 19 a 6: los dos cruzan el cielo de izquierda a derecha
  const arco = (q, f) => { if (q < 0 || q > 1) return; f(x0 + Math.round(4 + q * (w - 9)), y0 + Math.round(h * .62 - Math.sin(q * Math.PI) * h * .42)); };
  if (gris < .6) { arco((min - 350) / 850, (x, y) => { p.ell(x, y, 4, 4, mix(c2, '#ffe89a', .4)); p.ell(x, y, 3, 3, '#ffd24a'); p.ell(x - .5, y - .5, 1.6, 1.6, '#fff4c0'); }); arco(((min < 720 ? min + 1440 : min) - 1150) / 650, (x, y) => lunaP(p, x, y, 3, dia)); }
  const [q1, q2] = COLIN[sea], osc = noc ? .62 : min > 1110 || min < 390 ? .3 : 0, m1 = mix(mix(q1, '#141a3c', osc), gc, gris * .4), m2 = mix(mix(q2, '#0e1430', osc), gc, gris * .3); let fx = Math.round(w * .74);
  for (let x = 0; x < w; x++) { const y1 = Math.round(h * .74 - Math.sin(x / w * 5 + 1) * h * .06), y2 = Math.round(h * .85 - Math.sin(x / w * 4 + 4) * h * .06); for (let y = y1; y < h; y++) p.set(x0 + x, y0 + y, y >= y2 ? (y === y2 ? sh(m2, .16) : m2) : y === y1 ? sh(m1, .16) : m1); }
  const fy = y0 + Math.round(h * .74); p.rect(x0 + fx, fy - 7, 3, 8, noc ? '#b8a8b8' : '#f4ece0'); p.rect(x0 + fx, fy - 5, 3, 2, noc ? '#803848' : '#c84a44'); p.rect(x0 + fx, fy - 9, 3, 2, noc || osc ? '#ffe070' : '#5a4a5a'); p.set(x0 + fx + 1, fy - 10, '#5a3040');
}

/* ---- reloj: el farol colgado y la tablilla con la hora ---- */
const relX = () => VW - 114, sobreReloj = () => inR(relX(), 0, 114, 40) || inR(relX(), 0, 43, 70);
hudReloj = function (p) {
  const x = relX(), y = 2, m10 = Math.floor(G.min / 10) * 10, hh = Math.floor(G.min / 60) % 24, noc = G.night > .4, hv = !G.ui && sobreReloj();
  X.drawImage(lienzo('tablilla', 114, 68, q => {
    for (const a of [66, 102]) { q.rect(a, 36, 3, 8, NEG); q.rect(a + 1, 36, 1, 8, '#d8a24a'); } tabla(q, 50, 41, 64, 25, '#6c4028', 8); q.rect(53, 44, 58, 19, NEG); papel(q, 54, 45, 56, 17, 4);
    tabla(q, 36, 0, 78, 38, '#7c4c2e', 6); q.rect(43, 4, 67, 30, NEG); papel(q, 44, 5, 65, 28, 2); q.rect(47, 23, 59, 1, '#c4a066'); cantos(q, 36, 0, 78, 38, 6);
  }), x - 2, y);
  // cristal: cambia cada diez minutos de juego
  X.drawImage(lienzo(['cris', m10 % 1440, G.sea, G.day, G.weather].join(), 26, 36, q => { paisaje(q, 0, 0, 26, 36, m10, G.sea, G.day, G.weather); q.rect(0, 0, 26, 1, '#0004'); }), x + 7, y + 15);
  const W = G.weather, n = W === 'storm' ? 9 : W === 'rain' ? 6 : W === 'snow' ? 7 : 0; for (let i = 0; i < n; i++) { const k = (G.t * (W === 'snow' ? .35 : 1.7) + i * .37) % 1; F(x + 8 + (i * 7 + (W === 'snow' ? Math.sin(G.t + i) * 2 : 0) + 24 | 0) % 24, y + 16 + (k * 31 | 0), 1, W === 'snow' ? 1 : 3, W === 'snow' ? '#ffffff' : '#b8dcf4'); }
  if (W === 'mist') for (let i = 0; i < 3; i++) { X.globalAlpha = .4; F(x + 7, y + 28 + i * 6, 26, 2, '#c8b8e8'); X.globalAlpha = 1; }
  if (W === 'wind') for (let i = 0; i < 2; i++) { const k = (G.t * .8 + i * .5) % 1; F(x + 7 + (k * 20 | 0), y + 24 + i * 7, 6, 1, '#ffffffb0'); }
  // armazón de latón; el tejadillo lleva el color de la luna
  X.drawImage(lienzo('farol' + G.sea + (noc ? 1 : 0) + (hv ? 1 : 0), 40, 68, q => {
    const L = hv ? '#e8b858' : '#c8923c', O = '#7a4e1e', H = '#ffe09a', c = LUNAC[G.sea]; q.ell(19.5, 2, 3, 2.4, L); q.set(19, 2, 0); q.set(20, 2, 0); q.rect(18, 4, 4, 2, O);
    for (let j = 0; j < 7; j++) { const a = 7 + Math.round(Math.pow(j / 6, .8) * 10); q.rect(20 - a, 6 + j, a * 2, 1, j === 0 ? sh(c, .3) : sh(c, .12 - j * .05)); q.rect(20 - a, 6 + j, 3, 1, sh(c, .34)); q.rect(20 + a - 4, 6 + j, 4, 1, sh(c, -.28)); }
    q.rect(2, 13, 36, 2, L); q.rect(2, 13, 36, 1, H); for (const a of [4, 33]) { q.rect(a, 15, 3, 36, L); q.rect(a, 15, 1, 36, H); q.rect(a + 2, 15, 1, 36, O); }
    q.rect(3, 51, 34, 2, L); q.rect(3, 51, 34, 1, H); q.rect(6, 53, 28, 8, '#4c2c20'); q.rect(6, 53, 28, 1, O); q.rect(6, 60, 28, 1, sh('#4c2c20', -.3)); q.rect(3, 61, 34, 3, L); q.rect(3, 61, 34, 1, H); q.rect(3, 63, 34, 1, O); q.outline(NEG);
    q.blit(new Pix(1, 1), 0, 0); for (let j = 0; j < 7; j++) q.set(9 + j, 18 + (6 - j), '#ffffff');
  }), x, y);
  // la llama se enciende al caer la noche
  const lz = noc ? .5 + Math.sin(G.t * 7) * .1 : 0; if (lz) { X.save(); X.globalCompositeOperation = 'lighter'; const g = X.createRadialGradient(x + 20, y + 36, 2, x + 20, y + 36, 26); g.addColorStop(0, `rgba(255,170,60,${lz * .5})`); g.addColorStop(1, 'rgba(255,150,40,0)'); X.fillStyle = g; X.fillRect(x - 6, y + 10, 52, 52); X.restore(); }
  X.drawImage(emblema(G.sea), x + 15, y + 52); // emblema en la base
  T(SEASONS[G.sea], x + 75, y + 5, UI.ink, { al: 'c' }); TB(`${String(hh).padStart(2, '0')}:${String(Math.floor(G.min % 60 / 10) * 10).padStart(2, '0')}`, x + 74, y + 14, { al: 'c', c: UI.ink, out: 0 });
  const nt = 'noche ' + G.day, nw = textW(nt) + 10; X.drawImage(lunaI(G.day, 3), x + 75 - (nw >> 1), y + 25); T(nt, x + 85 - (nw >> 1), y + 25, UI.soft);
  T(p.gold, VW - 21, y + 46, UI.ink, { al: 'r' }); X.drawImage(icon('coin2'), VW - 18, y + 44, 10, 10); T(p.ess, VW - 21, y + 54, '#5a3480', { al: 'r' }); X.drawImage(icon('essence'), VW - 18, y + 53, 10, 10);
  if (hv && !G.dlg) tip = ['Almanaque', `${faseL(G.day)} · K o clic`, '', '', ''];
};

/* ---- qué trae cada noche ---- */
const sucesos = (s, d) => { const L = []; if (d % 7 === 0 || s === 0 && d === 2 && G.year < 2) L.push(['f', 'Noche de los Farolillos', '19:30, si no llueve']); if ((d - 1) % 7 === 3) L.push(['m', 'Mercadillo de Áurea', `En la plaza, hasta las ${CIERRA}`]); if (d === 28) L.push(['l', `Se acaba ${LAEST[s]}`, 'Recoge la cosecha']); if (d === 1) L.push(['l', `Empieza ${LAEST[s]}`, 'Cambian las semillas']); return L; };

/* ---- almanaque: las 28 noches en círculo alrededor del valle ---- */
W.luna = function (u) {
  const w = 336, h = 212, x = VW - w >> 1, y = VH - h >> 1; if (u.s === undefined) { u.s = G.sea; u.d = G.day; } panel(x, y, w, h, 'Almanaque de las lunas'); if (!G.ui) return; const s = u.s, hoy = s === G.sea, cx = x + 98, cy = y + 116, R0 = 77;
  X.drawImage(lienzo('esfera' + s, 188, 188, p => {
    p.ell(93.5, 93.5, 92, 92, NEG); p.ell(93.5, 93.5, 91, 91, '#c8923c'); p.ell(93.5, 92.5, 90, 90, '#f0c468'); p.ell(93.5, 93.5, 89, 89, '#8a5a20'); for (let j = 0; j < 188; j++) for (let i = 0; i < 188; i++) { const r = Math.hypot(i - 93.5, j - 93.5); if (r < 87.5) p.set(i, j, mix('#1a2148', '#0e1430', Math.round(r / 87 * 6 + (i + j & 1) * .4) / 6)); }
    for (let k = 0; k < 90; k++) { const a = hash(k, 1, 621) * TAU, r = 52 + hash(k, 2, 621) * 34; p.set(Math.round(93.5 + Math.cos(a) * r), Math.round(93.5 + Math.sin(a) * r), k % 4 ? '#4a5690' : '#b8c0e0'); }
    p.ell(93.5, 93.5, 54, 54, '#8a5a20'); p.ell(93.5, 93.5, 53, 53, '#e8b858'); p.ell(93.5, 93.5, 51.5, 51.5, NEG); const q = new Pix(104, 104); paisaje(q, 0, 0, 104, 104, [560, 720, 1135, 1290][s], s, 14, 'sun'); const c = q.cv(), d = c.getContext('2d').getImageData(0, 0, 104, 104).data; for (let j = 0; j < 104; j++) for (let i = 0; i < 104; i++) if (Math.hypot(i - 51.5, j - 51.5) < 50.6) { const k = (j * 104 + i) * 4; p.set(42 + i, 42 + j, '#' + [d[k], d[k + 1], d[k + 2]].map(v => v.toString(16).padStart(2, '0')).join('')); }
  }), cx - 94, cy - 94);
  T(SEASONS[s], cx, cy - 6, '#ffffff', { al: 'c', sc: textW(SEASONS[s]) * 2 < 88 ? 2 : 1, out: NEG }); X.drawImage(emblema(s), cx - 9, cy - 32, 18, 18);
  let sob = 0; for (let d = 1; d <= 28; d++) {
    const a = -Math.PI / 2 + (d - 1) / 28 * TAU, r = 71, mx = Math.round(cx + Math.cos(a) * r), my = Math.round(cy + Math.sin(a) * r), es = hoy && d === G.day, on = Math.hypot(mouse.x - mx, mouse.y - my) < 8; if (on) { sob = d; if (mouse.click && !clicked) { u.d = d; clicked = true; sfx('click'); } }
    if (es || d === u.d || on) { const c = es ? '#ffb83c' : on ? '#ffffff' : '#c8d0f0'; X.drawImage(lienzo('aro' + c, 17, 17, p => { p.ell(8, 8, 8, 8, c); p.ell(8, 8, 6.6, 6.6, '#141a3c'); }), mx - 8, my - 8); }
    X.drawImage(lunaI(d, 5, hoy && d < G.day), mx - 5, my - 5); const e = sucesos(s, d), z = [Math.round(cx + Math.cos(a) * 82), Math.round(cy + Math.sin(a) * 82)]; if (e.some(q => q[0] === 'f')) { F(z[0] - 1, z[1] - 2, 3, 4, '#ff9c34'); F(z[0], z[1] - 1, 1, 2, '#fff0a0'); } else if (e.some(q => q[0] === 'm')) { F(z[0] - 2, z[1] - 2, 5, 2, '#e0584c'); F(z[0], z[1] - 2, 1, 2, '#fff4e0'); F(z[0] - 1, z[1], 3, 2, '#d8a868'); }
  }
  // lado derecho: la noche elegida y qué sembrar
  if (just.ArrowRight || just.d) { u.d = u.d % 28 + 1; sfx('click'); } if (just.ArrowLeft || just.a) { u.d = (u.d + 26) % 28 + 1; sfx('click'); }
  const d = sob || u.d, px = x + 198, pw = w - 208, es = hoy && d === G.day; X.drawImage(lunaI(d, 9), px, y + 24); T(es ? `Noche ${d} · hoy` : `Noche ${d}`, px + 25, y + 25, UI.ink); T(faseL(d), px + 25, y + 36, UI.soft); F(px, y + 48, pw, 1, UI.line);
  const E = sucesos(s, d); let ey = y + 53; if (!E.length) { T('Una noche tranquila.', px, ey, UI.soft); } for (const [k, a, b] of E.slice(0, 2)) { F(px, ey + 1, 3, 17, k === 'f' ? '#e88a2c' : k === 'm' ? '#c8483c' : '#5a6aa8'); T(a, px + 7, ey, UI.ink); T(b, px + 7, ey + 10, UI.soft); ey += 24; }
  T('Se siembra en ' + SEASONS[s].toLowerCase(), px, y + 104, UI.ink); Object.values(CROPS).filter(c => c.seasons.includes(s)).forEach((c, i) => { const a = px + i % 6 * 21, b = y + 115 + Math.floor(i / 6) * 21; slot(a, b, { id: c.id, n: 1 }); });
  const falta = 28 - G.day + 1; T(falta === 1 ? `Mañana empieza ${LAEST[(G.sea + 1) % 4]}` : `${SEASONS[(G.sea + 1) % 4]}, en ${falta} noches`, px, y + 160, UI.soft);
  SEASONS.forEach((n, i) => { const a = px + i * 32, b = y + 173, on = i === s, hv = inR(a, b, 30, 30); rr(a, b, 30, 30, on ? '#fff3cf' : hv ? '#f4e2b8' : '#dcc392', on ? '#b8792c' : UI.line); X.drawImage(emblema(i), a + 6, b + 6, 18, 18); if (i === G.sea) F(a + 13, b + 26, 4, 2, '#e88a2c'); if (hv) { tip = [n, LUNAL[i], '', '', '']; if (mouse.click && !clicked) { clicked = true; u.s = i; u.d = i === G.sea ? G.day : 1; sfx('click'); } } });
};
{
  const hit = hudHit; hudHit = function () { if (!G.ui && sobreReloj()) { if (mouse.click) { G.ui = { k: 'luna' }; sfx('open'); mouse.click = false; } return true; } return hit(); };
  const hot = hotkeys; hotkeys = function () { if (just.k && !G.cs && !G.sl && !G.card && !G.dlg && !G.sleep && !P().dead && !P().fishg && (!G.ui || G.ui.k === 'luna')) { delete just.k; if (G.ui) close(); else { G.ui = { k: 'luna' }; sfx('open'); } return; } hot(); };
}
// el que cuelga en las paredes: esfera de lunas sobre paño azul
OS.cal = () => { const p = new Pix(20, 23); p.rect(9, 0, 2, 3, '#c8923c'); p.rect(1, 3, 18, 1, '#8a5a34'); p.rect(2, 4, 16, 17, '#2a3364'); p.rect(2, 4, 1, 17, '#46529a'); p.rect(17, 4, 1, 17, '#1a2148'); for (let i = 2; i < 18; i += 3) p.rect(i, 21, 2, 1, '#d8a24a'); for (let i = 0; i < 12; i++) p.set(Math.round(9.5 + Math.cos(i / 12 * TAU) * 6.4), Math.round(12 + Math.sin(i / 12 * TAU) * 6.4), i % 3 ? '#9aa6d8' : '#ffd878'); lunaP(p, 9, 12, 3, 10); return p.outline(); };