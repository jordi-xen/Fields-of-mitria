'use strict';
/* ===== Vida del mundo: huellas, bandadas, luciérnagas, peces que saltan y la Noche de los Farolillos ===== */

/* ---- huellas en arena y nieve ---- */
G.pasos = []; const upPlayerVi = upPlayer; upPlayer = function (dt) {
  const p = P(), x = p.x, y = p.y; upPlayerVi(dt); const L = G.pasos, m = G.map; if (G.pasosV !== G.visit) { G.pasosV = G.visit; L.length = 0; } if (dist(x, y, p.x, p.y) > 20) return; const u = L[L.length - 1]; if (u && dist(u.x, u.y, p.x, p.y) < 8 || !p.mv) return;
  const g = m.gt(p.x >> 4, p.y - 2 >> 4), nieve = g === GR.SNOW || g === GR.GRASS && (G.sea === 3 || m.id === 'valle' && ['nieve', 'blancas'].includes(regK(p.x >> 4, p.y >> 4))); if (g !== GR.SAND && !nieve) return; const s = (G.pasoN = (G.pasoN || 0) + 1) & 1 ? 2 : -2, v = p.dir < 2; L.push({ x: p.x + (v ? s : 0), y: p.y - 1 + (v ? 0 : s * .6), v, t: G.t, c: nieve ? '#5a78b8' : '#7a5430' }); if (L.length > 90) L.shift();
};
const pintaPasos = c => { for (const q of G.pasos) { const a = 1 - (G.t - q.t) / 16; if (a <= 0) continue; X.globalAlpha = a * .5; X.fillStyle = q.c; X.fillRect(Math.round(q.x - c.x - 1), Math.round(q.y - c.y - 1), q.v ? 2 : 3, q.v ? 3 : 2); } X.globalAlpha = 1; };
const sombrasVi = LUX.sombras; LUX.sombras = function (L, c) { pintaPasos(c); sombrasVi.call(this, L, c); };

/* ---- bandadas: vuelan más cerca de la cámara que el suelo, y su sombra corre por debajo ---- */
const paj = f => memo('paj' + f, () => { const p = new Pix(15, 11), c = '#2c2840', h = [1, 5, 8][f]; p.line(7, 5, 1, h, c, 2); p.line(7, 5, 13, h, c, 2); p.rect(6, 4, 3, 4, c); p.set(7, 8, '#f0a840'); p.set(1, h, '#5a5478'); p.set(13, h, '#5a5478'); return p.cv(); });
function bandada(c) {
  const k = Math.floor(G.t / 34), B = G.banda; if (!B || B.k !== k || B.v !== G.visit) { const d = hash(k, 1, 401) < .5 ? 1 : -1; G.banda = { k, v: G.visit, d, x: c.x + VW / 2 - d * (VW / 2 + 90), y: c.y + VH * (.15 + hash(k, 2, 401) * .5), t: G.t, n: 5 + hash(k, 3, 401) * 6 | 0 }; return; }
  if (G.night > .45 || !['sun', 'wind', 'mist'].includes(G.weather)) return; const u = (G.t - B.t) * 62; if (u > VW * 2) return; const S = LUX.S || { sx: .6 };
  for (let i = 0; i < B.n; i++) { const j = i + 1 >> 1, s = i & 1 ? 1 : -1, x = B.x + B.d * (u - j * 13), y = B.y + s * j * 9 + Math.sin(G.t * 1.6 + i) * 3, a = x - c.x, b = y - c.y, sx = a + (a - VW / 2) * .16, sy = b + (b - VH / 2) * .16, f = [0, 1, 2, 1][Math.floor(G.t * 7 + i * .7) % 4], z = (G.t * .4 + i * .13) % 1 < .3 ? 1 : f; X.globalAlpha = .22; X.drawImage(SH(12, 5), Math.round(a - 6 + S.sx * 46), Math.round(b + 64)); X.globalAlpha = 1; X.drawImage(paj(z), Math.round(sx - 7), Math.round(sy - 5)); }
}
/* ---- peces que saltan ---- */
function saltos(c, dt) {
  const m = G.map, L = G.saltos = G.saltos || []; if (R() < .012 && L.length < 3) for (let i = 0; i < 12; i++) { const x = (c.x + R() * VW) >> 4, y = (c.y + R() * VH) >> 4; if ([[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [2, 0]].every(([a, b]) => m.gt(x + a, y + b) === GR.WATER)) { L.push({ x: x * 16 + 8, y: y * 16 + 8, t: G.t, d: R() < .5 ? 1 : -1, c: pick(['#ff9a5a', '#b8d4e8', '#8ad0c0']) }); break; } }
  for (const q of L) { const k = (G.t - q.t) / .8, x = q.x - c.x, y = q.y - c.y, u = x + q.d * (k - .5) * 26; if (k < 1) { const z = Math.sin(k * Math.PI) * 17; X.fillStyle = '#14305a'; X.fillRect(Math.round(u) - 4, Math.round(y - z) - 2, 9, 5); X.fillStyle = q.c; X.fillRect(Math.round(u) - 3, Math.round(y - z) - 1, 7, 3); X.fillStyle = '#ffffff'; X.fillRect(Math.round(u) - 2, Math.round(y - z), 4, 1); X.fillStyle = q.c; X.fillRect(Math.round(u - q.d * 5) - 1, Math.round(y - z) + (k < .5 ? 1 : -2), 2, 3); }
    for (const [t0, w] of [[0, -.5], [.95, .5]]) { const r = (k - t0) * 1.3; if (r > 0 && r < 1) { X.globalAlpha = (1 - r) * .9; X.strokeStyle = '#e4faff'; X.lineWidth = 1; X.beginPath(); X.ellipse(Math.round(x + q.d * w * 26) + .5, Math.round(y) + .5, 3 + r * 11, 1.5 + r * 5, 0, 0, TAU); X.stroke(); X.fillStyle = '#ffffff'; for (let i = 0; i < 5; i++) X.fillRect(Math.round(x + q.d * w * 26 + (i - 2) * 4 * r), Math.round(y - Math.sin(r * Math.PI) * (7 + i % 2 * 4)), 1, 2); X.globalAlpha = 1; } } }
  G.saltos = L.filter(q => G.t - q.t < 1.7);
}
/* ---- luciérnagas ---- */
const LUCI = []; function luciernagas(c) {
  LUCI.length = 0; const m = G.map; if (G.night < .5 || G.sea === 3 || ['rain', 'storm', 'snow'].includes(G.weather)) return; const S = 58;
  for (let j = Math.floor(c.y / S) - 1; j <= (c.y + VH) / S; j++) for (let i = Math.floor(c.x / S) - 1; i <= (c.x + VW) / S; i++) { const h = hash(i, j, 410); if (h > .5) continue; const x = (i + .5) * S + Math.sin(G.t * .5 + h * 60) * 24, y = (j + .5) * S + Math.cos(G.t * .37 + h * 90) * 18, k = Math.sin(G.t * 1.3 + h * 200); if (m.gt(x >> 4, y >> 4) !== GR.GRASS || k < 0) continue; LUCI.push([x, y, k]); }
}

/* ---- la Noche de los Farolillos: cada séptimo día, y también la segunda noche en el valle ---- */
const diaFiesta = () => G.day % 7 === 0 || G.year < 2 && !G.sea && G.day === 2, FIN = 1170;
const hayFiesta = () => !!(G.map && G.map.id === 'valle' && G.mode === 'play' && diaFiesta() && G.min >= FIN && !['rain', 'storm'].includes(G.weather)), claveF = () => [G.year, G.sea, G.day].join('-');
const nextVi = nextDay; nextDay = function () { const r = nextVi.apply(this, arguments); if (diaFiesta()) { if (['rain', 'storm'].includes(G.weather)) G.weather = 'sun'; msg('Esta noche es la Noche de los Farolillos'); } return r; };
const curVi = AU.modoF = () => hayFiesta() ? 'fiesta' : null;
const updateVi = update; update = function (dt) {
  updateVi(dt); if (!hayFiesta()) { G.fiestaV = 0; return; } const p = P(); if (G.ui || G.dlg || G.cs || G.sl || G.card || G.sleep || p.dead) return;
  if (!G.fiestaV) { G.fiestaV = 1; if (p.fest !== claveF() && !G.banner) { G.banner = { s: 'Noche de los Farolillos', u: 'Pulsa Z para soltar el tuyo y pedir un deseo', t: 6 }; } }
  if (just.z) suelta();
};
const spawnsVi = spawns; spawns = function (dt) { if (!hayFiesta()) return spawnsVi(dt); const n = G.night; G.night = Math.min(n, .7); try { spawnsVi(dt); } finally { G.night = n; } }; // la luz de todos aleja a las sombras
function suelta() {
  const p = P(), L = G.sueltos = G.sueltos || []; if (G.t - (G.sueltoT || -9) < .8) return; G.sueltoT = G.t; L.push({ x: p.x + [6, -6, 9, -9][p.dir], y: p.y, t: G.t, v: L.length % 4, mio: 1 }); if (L.length > 24) L.shift(); sfx('magic', .7); burst(p.x, p.y - 22, '#ffd070', 14, 40);
  if (p.fest === claveF()) return; const ya = f => () => { p.fest = claveF(); stat('deseos'); f(); sfx('level'); G.shake = 0; burst(p.x, p.y - 26, '#ffe8a0', 40, 100); };
  ask('', 'El farolillo sube despacio', 'Elia decía que un deseo pesa menos que el aire si se pide en voz baja. ¿Qué pides?', [
    ['Buena cosecha', ya(() => { let n = 0; for (const o of G.maps.valle.objs) if (o.t === 'crop' && !o.ripe) { growCrop(o); n++; } if (!n) { p.gold += 200; msg('No tenías nada creciendo: +200 de oro', 'coin2'); } else msg('Tus cultivos crecen un día de golpe'); })],
    ['Buena suerte', ya(() => { p.gold += 350; p.ess += 5; msg('Aparece una bolsa entre la hierba: +350 de oro y +5 de esencia', 'coin2'); })],
    ['Buena compañía', ya(() => { for (const k in p.fr) p.fr[k].pts = Math.min(250, p.fr[k].pts + 12); msg('Todo el valle te guarda un poco más de cariño', 'heart'); })],
  ]);
}
const farolAt = (x, y, z, v, a = 1) => { const c = G.cam, sx = x - c.x, sy = y - c.y - z, e = 1 + z * .0032, u = sx + (sx - VW / 2) * z * .0013; if (u < -30 || u > VW + 30 || sy < -30) return; X.globalAlpha = a; LUX.brilla(LUX.farolS(v), u - 5.5 * e, sy - 13 * e, 11 * e, 13 * e); X.globalAlpha = 1; };
const FIE = { cie: [], agua: [] };
function calculaFiesta(c) { // luz en el suelo: fuerte al soltarlo, más tenue y ancha según sube
  FIE.cie.length = FIE.agua.length = 0; const ex = LUX.extra, m = G.map; for (const q of G.sueltos || []) { const z = Math.pow((G.t - q.t) * 5, 1.12); if (z < 260) { FIE.cie.push([q.x + Math.sin((G.t - q.t) * .8) * z * .06, q.y, z + 16, q.v, Math.min(1, (260 - z) / 60)]); ex.push({ x: q.x, y: q.y - 10, r: 52 + z * .25, c: '#ffb868', k: Math.max(.1, 1.1 - z / 240), m: 1 }); } } if (!hayFiesta()) return;
  const k0 = clamp((G.min - FIN) / 40, 0, 1), AW = 800, AH = 600; for (let i = 0; i < 72; i++) { if (hash(i, 9, 420) > k0) continue; const T = 30 + hash(i, 1, 420) * 16, f = G.t / T + hash(i, 2, 420), n = Math.floor(f), k = f - n, bx = hash(i, n, 421) * AW, by = hash(i, n, 422) * AH, x = c.x + (((bx - c.x) % AW + AW) % AW) - (AW - VW) / 2 - Math.max(0, VW + 60 - AW) / 2, y = c.y + (((by - c.y) % AH + AH) % AH) - 160, z = 10 + k * 250; FIE.cie.push([x + Math.sin(G.t * .6 + i) * (4 + z * .05), y, z, i % 9 === 0 ? 3 : i % 4 === 1 ? 1 : i % 3 === 0 ? 2 : 0, Math.min(1, k * 12, (1 - k) * 5)]); if (x > c.x - 40 && x < c.x + VW + 40 && y > c.y - 30 && y < c.y + VH + 40) ex.push({ x, y: y - 8, r: 44 + z * .22, c: '#ffb060', k: .85 * (1 - k) * Math.min(1, k * 10), m: 1 }); }
  let n = 0; for (let y = c.y >> 4; y <= c.y + VH >> 4; y++) for (let x = c.x >> 4; x <= c.x + VW >> 4; x++) if (hash(x, y, 423) < .17 && m.gt(x, y) === GR.WATER && m.gt(x, y - 1) === GR.WATER && !m.at(x, y) && n < 14) { n++; const u = x * 16 + 8 + Math.sin(G.t * .4 + x) * 5, v = y * 16 + 11 + Math.sin(G.t * 1.3 + x * 2) * 1.2; FIE.agua.push([u, v, (x + y) % 5 ? 0 : 1]); ex.push({ x: u, y: v - 8, r: 40, c: '#ffb868', k: .9 * k0 }); }
}

/* ---- enganche: las luces de adorno se calculan aparte para que no espanten criaturas ni calienten ---- */
const calcVi = calcLights; calcLights = function () {
  calcVi(); LUX.extra.length = 0; if (!G.map || G.map.id !== 'valle' || G.mode !== 'play') return; const c = G.cam; luciernagas(c); for (const [x, y, k] of LUCI) LUX.extra.push({ x, y: y - 6, r: 15, c: '#e0f090', k: k * .42, m: 1 }); calculaFiesta(c);
};
const weatherVi = weather; weather = function (c, t) {
  weatherVi(c, t); if (G.map.id !== 'valle') return; saltos(c); for (const [x, y, k] of LUCI) if (k > .15) { X.globalAlpha = k > .5 ? 1 : .72; LUX.punto(Math.round(x - c.x), Math.round(y - c.y - 6), 2, 2, k > .6 ? '#f8ffc0' : '#b8f060'); X.globalAlpha = 1; } bandada(c);
  for (const [x, y, v] of FIE.agua) { X.globalAlpha = .5; X.fillStyle = '#0e2a50'; X.fillRect(Math.round(x - c.x - 6), Math.round(y - c.y), 12, 2); X.globalAlpha = 1; farolAt(x, y, 0, v); } FIE.cie.sort((a, b) => a[2] - b[2]); for (const [x, y, z, v, a] of FIE.cie) farolAt(x, y, z, v, Math.max(0, a));
};
