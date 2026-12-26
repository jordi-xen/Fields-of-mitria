'use strict';
/* ===== Vista del valle (V): la cámara se tumba hasta ver el horizonte y se puede sobrevolar el mapa de verdad =====
   Cada fila de la pantalla corresponde a una fila del mundo. Con k=0 es la vista de siempre; con k=1, perspectiva real:
     y = (1-k)·(fila - cam.y) + k·(HY + A·D0/e)      escala = (1-k) + k·S0·D0/e      e = distancia al ojo
   El suelo se copia por filas desde un mosaico de terreno; árboles, casas y gente se plantan de pie encima. */
{
  const D0 = 300, S0 = 1.15, NA = 10, NB = 8, KA = NA * 256, KB = NB * 256; let AT = null, IDX = null, V = null;
  let cal = 1; const lejos = () => Math.min(1150, 2250 * S0 * D0 / VW - D0) * cal, HY = () => Math.round(VH * .13);

  /* ---- mosaico de terreno: se repite en círculo, con tres tamaños para que lo lejano no parpadee. Se conserva entre una vista y otra ---- */
  const abreAt = m => { const c = (n, s) => [1, 2, 4].map(e => { const q = mk(KA / e, KB / e).getContext('2d'); q.imageSmoothingEnabled = s && e > 1; return q; }); if (!AT) AT = { a: c(0, true), n: c(1, false), tmp: mk(256, 256).getContext('2d'), bo: mk(16, 16).getContext('2d'), bn: mk(16, 16).getContext('2d') }; AT.m = m; AT.on = LUX.on; AT.s = {}; AT.z = ''; AT.v = (AT.v || 0) + 1; };
  const pon = (L, src, a, b) => { const u = (a % NA + NA) % NA, v = (b % NB + NB) % NB; L.forEach((g, i) => { const w = 256 / (1 << i); if (src) g.drawImage(src, 0, 0, src.width, src.height, u * w, v * w, w, w); else g.fillRect(u * w, v * w, w, w); }); };
  const orilla = new Map(); // fuera del mapa sigue el bosque: siempre el mismo
  function indice(m) {
    IDX = new Map(); const A1 = m.w + 15 >> 4, B1 = m.h + 15 >> 4; if (!orilla.size) for (let b = -6; b < B1 + 2; b++) for (let a = -6; a < A1 + 6; a++) if (a < 0 || b < 0 || a >= A1 || b >= B1) { const L = []; for (let i = 0; i < 9; i++) L.push({ t: 'tree', k: hash(a * 9 + i, b, 530) < .6 ? 'pine' : 'oak', x: a * 16 + (hash(a * 9 + i, b, 531) * 14 | 0), y: b * 16 + (hash(a * 9 + i, b, 532) * 14 | 0), age: 3, v: i }); orilla.set(a + ',' + b, L); }
    for (const [k, L] of orilla) IDX.set(k, L); for (const o of m.objs) { const k = (o.x >> 4) + ',' + (o.y >> 4); let L = IDX.get(k); if (!L) IDX.set(k, L = []); L.push(o); }
    FIC = new Map();
  }
  // ficha de cada cosa: dónde apoya y qué dibujo lleva; en la vista el tiempo está parado, así que no cambia
  let FIC = new Map(); const fichas = k => { let R = FIC.get(k); if (!R) { R = []; for (const o of IDX.get(k) || []) { if (o.t === 'hole') continue; const [w, h] = footOf(o), by = (o.y + h) * 16, plano = o.t === 'rug' || FLAT.has(o.t); R.push({ o, X: o.x * 16 + w * 8, by, z: plano ? by - 1e5 : by, r: null, n: 0 }); } FIC.set(k, R); } return R; };
  function* sombrasG(a, b, S) { // sombras del sol, ya puestas en el terreno
    const g = AT.tmp; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 256, 256); let nS = 0;
    for (let j = b; j <= b + 1; j++) for (let i = a - 1; i <= a + 1; i++) for (const o of IDX.get(i + ',' + j) || []) { if (NOSH.has(o.t) || SINSOL.has(o.t) || FLAT.has(o.t) || o.over || o.t === 'hole' || o.t === 'cavemouth') continue; if (++nS % 20 === 0) yield; const [w, h] = footOf(o), s = LUX.spr(o); if (s) tumba(g, s.c, o.x * 16 - a * 256 + w * 8 - (s.c.width >> 1) + (s.dx || 0), (o.y + h) * 16 - b * 256 - s.c.height + (s.dy || 0), S.sx, S.sy); }
  }
  // boceto: un color por casilla, para que nunca se vea un hueco mientras llega el detalle
  const TONO = { [GR.DIRT]: '#e8ba82', [GR.TILL]: '#bc8450', [GR.WATER]: '#43acf0', [GR.FALL]: '#8ad8ff', [GR.SAND]: '#f6e0ac', [GR.COB]: '#b9bcc4', [GR.SLAB]: '#d4ccd4', [GR.CLIFF]: '#a87450', [GR.BRIDGE]: '#bd8250', [GR.LAVA]: '#ff6a1e', [GR.STAIR]: '#c2bac6', [GR.DIG]: '#dca86c' };
  function boceto(m, a, b) {
    const im = AT.bo.createImageData(16, 16), d = new Uint32Array(im.data.buffer), in2 = AT.bn.createImageData(16, 16), e = new Uint32Array(in2.data.buffer), PA = {}, TC = {};
    for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const x = clamp(a * 16 + i, 0, m.w - 1), y = clamp(b * 16 + j, 0, m.h - 1), t = m.in(a * 16 + i, b * 16 + j) ? m.gt(x, y) : 0, z = m.zone ? m.zone[m.i(x, y)] : 0, p = PA[z] || (PA[z] = z ? zPal(z) : PALS[G.sea]); let c = TONO[t]; if (t >= 20 && XT[t] && XT[t].c) c = XT[t].c(x * 16 + 8, y * 16 + 8, 8, 8); d[j * 16 + i] = C(c || (m.hi[m.i(x, y)] ? p.hi : p.g)); e[j * 16 + i] = 0xff008080 | (t === GR.WATER || t === GR.FALL ? 255 : t === GR.LAVA ? 254 : 1) << 16; }
    AT.bo.putImageData(im, 0, 0); pon(AT.a, AT.bo.canvas, a, b); if (LUX.on) { AT.bn.putImageData(in2, 0, 0); pon(AT.n, AT.bn.canvas, a, b); }
  }
  const cajaDe = (cx, wf, eT) => { const W2 = Math.max(VW / 2, VW / 2 * eT / (S0 * D0)) + 130; return [cx - W2, cx + W2, wf + D0 - eT, wf + 90]; };
  function carga(m, S, cx, wf, eT, ms, fondo) { // primero lo cercano, sin pasarse nunca de los ms que se le dan
    const fin = performance.now() + ms, [, , y0, y1] = cajaDe(cx, wf, eT), z = G.sea + '|' + Math.round(S.h * 2) + '|' + (S.nubl ? 1 : 0), L = [], mx = cx / 256, my = (wf - 120) / 256; if (!AT || AT.m !== m || AT.on !== LUX.on) { abreAt(m); indice(m); } if (AT.z !== z) { if (AT.z[0] !== z[0]) AT.s = {}; AT.z = z; indice(m); }
    for (let b = Math.floor(y0 / 256); b <= Math.floor(y1 / 256); b++) {
      const W2 = Math.max(VW / 2, VW / 2 * Math.min(eT, wf + D0 - b * 256) / (S0 * D0)) + 150; // el campo de visión se abre con la distancia
      for (let a = Math.floor((cx - W2) / 256); a <= Math.floor((cx + W2) / 256); a++) {
        const u = (a % NA + NA) % NA + (b % NB + NB) % NB * 100, k = a + ',' + b; let q = AT.s[u]; if (!q || q.k !== k) { if (fondo && performance.now() > fin) return; AT.v++; q = AT.s[u] = { k, a, b, f: a < 0 || b < 0 || a * 16 >= m.w || b * 16 >= m.h ? 2 : 0, z }; boceto(m, a, b); }
        if (!q.f || q.f === 1 && q.z !== z) L.push([Math.hypot(a + .5 - mx, (b + .5 - my) * 1.3) + (q.f ? 50 : 0), q]);
      }
    }
    L.sort((p, q) => p[0] - q[0]); AT.falta = L.length; for (const [, q] of L) {
      if (performance.now() > fin || !preparaChunk(m, q.a, q.b, fin)) return; const c = m.chunk(q.a, q.b); let r = LUX.on ? nmap[0].get(c) : 1;
      if (!r) { const g = c._rs = c._rs || relieveSueloG(c, c._s); let n; do { if (performance.now() > fin) return; n = g.next(); } while (!n.done); c._rs = null; if (LUX.adC === c) LUX.adC = null; nmap[0].set(c, r = n.value); }
      const R = fichas(q.k); q.w = q.w || 0; while (q.w < R.length) { if (performance.now() > fin) return; const s = LUX.spr(R[q.w++].o); if (s) { siluX(s.c); if (LUX.on) { LUX.calma = 1; normalDe(s.c, 0); LUX.calma = 0; } } }
      if (AT.due !== q || q.sz !== z) { AT.due = q; q.sz = z; q.sg = sombrasG(q.a, q.b, S); } for (; ;) { if (performance.now() > fin) return; if (q.sg.next().done) break; } AT.due = null; q.f = 1; q.z = z; AT.v++; pon(AT.a, c, q.a, q.b); if (LUX.on) pon(AT.n, r, q.a, q.b); for (const g of AT.a) g.globalAlpha = S.al; pon(AT.a, AT.tmp.canvas, q.a, q.b); for (const g of AT.a) g.globalAlpha = 1;
    }
  }
  const dirtyVs = GMap.prototype.dirty; GMap.prototype.dirty = function (x, y) { dirtyVs.call(this, x, y); if (AT && AT.m === this) for (const u in AT.s) { const q = AT.s[u]; if (q.f === 1 && Math.abs(x - q.a * 16 - 7.5) < 10 && Math.abs(y - q.b * 16 - 7.5) < 10) q.f = 0; } };

  /* ---- la cuenta de la perspectiva, en los dos sentidos ---- */
  const deY = y => { const k = V.k, C0 = k * V.A * D0, B = y - (1 - k) * (V.wf + D0 - V.cy) - k * V.hy, r = Math.sqrt(B * B + 4 * (1 - k) * C0); return B > 0 ? 2 * C0 / (B + r) : (r - B) / (2 * Math.max(1e-4, 1 - k)); };
  const aY = w => { const e = Math.max(40, V.wf - w + D0); return (1 - V.k) * (w - V.cy) + V.k * (V.hy + V.A * D0 / e); }, esc = w => (1 - V.k) + V.k * S0 * D0 / Math.max(40, V.wf - w + D0), aX = (x, s) => VW / 2 + (x - V.cx) * s;

  /* ---- cielo ---- */
  const css = v => `rgb(${v.map(q => Math.round(clamp(q, 0, 1) * 255)).join()})`, nube = v => memo('vi_n' + v, () => { const p = new Pix(110, 34); for (let i = 0; i < 9; i++) { const r = 6 + hash(i, v, 511) * 9; p.ell(18 + i * 9, 24 - r * .7, r, r * .8, '#ffffff', 1); } p.rect(10, 24, 92, 10, 0); for (let y = 17; y < 24; y++) for (let x = 0; x < 110; x++) if (p.get(x, y)) p.set(x, y, y > 20 ? '#c4cfe8' : '#e4eaf8'); return p.cv(); });
  const DIA = [['#8fb0dc', '#80a4d6', '#7a9ed2', '#9ab8e0', '#a8c4e8'], ['#6f9cb8', '#639078', '#5c8a74', '#7aa894', '#8ab8a4']], NOC = [['#4a4c8c', '#3c3f7c', '#363a74', '#4a4880', '#5c5288'], ['#2f3868', '#27305e', '#242c58', '#2f3568', '#3c3c70']];
  const monta1 = j => { const i = j & 1, al = i ? 30 : 50; if (j < 4) LUX.sierra((j < 2 ? 7 : 9) + i, VW + 240, al + 10, al, (j < 2 ? DIA : NOC)[i], i === 0); else if (j < 7) nube(j - 4); else if (j < 9) j < 8 ? tela() : cesta(); }; // se dibujan una vez, de una en una, mientras se juega
  function cielo(yH, E, hz) {
    const a = X.a || X, S = E.S, n = G.night, o = Math.max(S.oro, S.alba * .8), up = rgb(rgb(rgb([.30, .58, .95], [.36, .40, .74], o), [.05, .07, .20], n), [.42, .48, .58], S.nubl * (1 - n) * .8); for (let y = 0; y < yH; y += 3) { a.fillStyle = css(rgb(up, hz, Math.pow(clamp(y / yH, 0, 1), 1.3))); a.fillRect(0, y, VW, 3); }
    if (n > .3 && !S.nubl) { for (let i = 0; i < 150; i++) { a.globalAlpha = (n - .3) * (.5 + .5 * Math.sin(G.t * 2 + i * 1.7)); a.fillStyle = i % 5 ? '#c8d0ff' : '#ffffff'; a.fillRect(hash(i, 1, 512) * VW | 0, yH - 80 + hash(i, 2, 512) * 74 | 0, 1, 1); } a.globalAlpha = 1; }
    const f = n > .5 ? .72 : clamp((S.h - 5.6) / 13.8, 0, 1), sx = VW * (.12 + .76 * f), sy = yH - 14 - Math.sin(f * Math.PI) * 40; if (!S.nubl) { a.fillStyle = n > .5 ? '#fff4d0' : '#fff2b8'; for (const [r, k] of [[22, .10], [15, .18], [9, 1]]) { a.globalAlpha = k; a.beginPath(); a.arc(Math.round(sx), Math.round(sy), r, 0, TAU); a.fill(); } a.globalAlpha = 1; }
    for (let i = 0; i < 7; i++) { const w = VW + 260, z = .6 + hash(i, 4, 513) * .7, x = ((hash(i, 1, 513) * w + G.t * (2 + i % 3) - V.cx * .05 * z) % w + w) % w - 130; a.globalAlpha = (S.nubl ? .75 : .85) * (1 - n * .8); a.drawImage(nube(i % 3), Math.round(x), Math.round(yH - 78 + hash(i, 2, 513) * 44), 110 * z | 0, 34 * z | 0); } a.globalAlpha = 1;
    const W2 = VW + 240;
    for (const [i, al, z] of [[0, 50, .03], [1, 30, .06]]) { const x = -120 - clamp((V.cx - 4096) * z, -118, 118), y = Math.round(yH - al - 6); a.drawImage(LUX.sierra(7 + i, W2, al + 10, al, DIA[i], i === 0), Math.round(x), y); if (n > .02) { a.globalAlpha = n; a.drawImage(LUX.sierra(9 + i, W2, al + 10, al, NOC[i], i === 0), Math.round(x), y); a.globalAlpha = 1; } a.fillStyle = css(hz); for (let j = y; j < yH + 6; j += 2) { a.globalAlpha = .85 * Math.pow((j - y) / (yH + 6 - y), 1.6); a.fillRect(0, j, VW, 2); } a.globalAlpha = 1; }
  }

  /* ---- fotograma ---- */
  const CP = { a: null, n: null, k: '', t: 0, luz: [] }; let nuevo = 0, ultimo = 0;
  LUX.vista = function () {
    const m = G.map, u = G.ui, k = V.k = suaviza(u.q), c = G.cam, p = P(), g0 = G.lights, E = this.ambiente(m), S = E.S; const FAR = V.far = lejos(), eM = D0 + FAR;
    V.hy = HY(); V.A = VH - V.hy; V.cy = c.y; V.cx = c.x + VW / 2 + u.x * k; V.wf = c.y + VH + u.y * k; V.cy += u.y * k; const eT = Math.min(eM, deY(-4)); V.caja = cajaDe(V.cx, V.wf, eT); if (!u.idx) { u.idx = 1; if (AT && AT.m === m) indice(m); } carga(m, S, V.cx, V.wf, eT, u.q < 1 ? 1.5 : Math.abs(u.vx || 0) + Math.abs(u.vy || 0) > 2 ? 3 : 5); this.rumia(performance.now() + 1.5); this.calma = 1;
    { const h = performance.now(), d = h - ultimo; ultimo = h; if (d > 21 && d < 90 && u.q > .5) cal = Math.max(.62, cal - .006); else if (d < 18 && cal < 1) cal = Math.min(1, cal + .0004); } const hz = V.hz = rgb(rgb(rgb([.78, .89, .97], [1, .74, .56], Math.max(S.oro, S.alba * .8)), [.15, .19, .38], G.night), [.62, .68, .76], S.nubl * (1 - G.night)); if (this.on) this.abre(); else { X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; }
    try {
      const a = X.a || X, n = X.n, yH = Math.max(0, Math.ceil(aY(V.wf + D0 - eM))); a.fillStyle = css(hz); a.fillRect(0, 0, VW, VH); if (n) { n.globalAlpha = 1; n.fillStyle = 'rgb(128,128,253)'; n.fillRect(0, 0, VW, VH); } if (yH > 0) cielo(yH, E, hz);
      // suelo y objetos van en una capa aparte: si nada se ha movido, se reutiliza el dibujo anterior
      const lla = [V.cx, V.wf, V.cy, k, yH, AT.v, RUMIA.length, u.gl && u.gl.a ? 1 : 0, G.min | 0, VW, VH].join(), CA = CP; let luz = CP.luz; const ns = G.night > .3; if (!CA.a || CA.a.canvas.width !== VW || CA.a.canvas.height !== VH) { CA.a = mk(VW, VH).getContext('2d'); CA.n = mk(VW, VH).getContext('2d'); CA.a.imageSmoothingEnabled = CA.n.imageSmoothingEnabled = false; CA.k = ''; }
      if (CA.k !== lla || ++CA.t > 14) { CA.k = lla; CA.t = 0; luz = CP.luz = []; const X0 = X; X = n ? new Doble(CA.a, CA.n) : CA.a; try { X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; CA.a.clearRect(0, 0, VW, VH); CA.n.clearRect(0, 0, VW, VH); escena(this, CA.a, n ? CA.n : null); if (nuevo) CA.k = ''; } finally { X = X0; } }
      a.drawImage(CA.a.canvas, 0, 0); if (n) n.drawImage(CA.n.canvas, 0, 0);
      function escena(LX, a, n) {
      for (let y = yH; y < VH; y++) { const e = deY(y + .5), w = V.wf + D0 - e, s = 1 - k + k * S0 * D0 / e, l = s > .72 ? 0 : s > .36 ? 1 : 2, d = 1 << l, an = VW / s, x0 = ((V.cx - an / 2) % KA + KA) % KA, v = Math.floor((w % KB + KB) % KB / d), n1 = Math.min(an, KA - x0), p1 = n1 * s; for (let j = 0; j < 2; j++) { if (j && (!n || y & 1 && y > yH)) break; const g = j ? n : a, I = (j ? AT.n : AT.a)[l].canvas, h = j ? 2 : 1; g.drawImage(I, x0 / d, v, n1 / d, 1, 0, y, p1, h); if (n1 < an) g.drawImage(I, 0, v, (an - n1) / d, 1, p1, y, VW - p1, h); } }
      if (!n && yH < VH) { const q = a.createLinearGradient(0, yH, 0, yH + VH * .3); q.addColorStop(0, css(hz)); q.addColorStop(1, css(hz).replace('rgb', 'rgba').replace(')', ',0)')); a.fillStyle = q; a.fillRect(0, yH, VW, VH * .3); }
      // todo lo que está de pie, de lejos a cerca
      const [x0, x1, w0, w1] = V.caja, L = []; nuevo = 0; LX.nv = (LX.nv || 0) + 1; for (let b = Math.floor(w0 / 256); b <= Math.floor(w1 / 256); b++) for (let i = Math.floor(x0 / 256); i <= Math.floor(x1 / 256); i++) for (const q of fichas(i + ',' + b)) { const by = q.by; if (by < w0 || by > w1) continue; const s = esc(by), x = aX(q.X, s); if (x < -90 * s || x > VW + 90 * s) continue; L.push([q.z, by, x, s, q.o, 0, 0, q]); }
      const gente = (e, s, f) => { if (e.y < w0 || e.y > w1) return; const q = esc(e.y), x = aX(e.x, q); if (x > -30 && x < VW + 30) L.push([e.y, e.y, x, q, null, s, f]); };
      if (!u.gl || !u.gl.a) gente(p, charSprite(p.look, p.dir, 0), 1); for (const e of G.npcs) if (e.map === m.id) gente(e, charSprite(NPCS[e.id].look, e.dir, 0)); for (const e of G.crowd || []) gente(e, charSprite(e.look, e.dir, 0)); for (const e of G.animals) gente(e, beastSprite(e.t, 0, e.fx)); L.sort((q, r) => q[0] - r[0]); const ps = esc(p.y), px = aX(p.x, ps), py = aY(p.y) - 14 * ps;
      for (const [z, by, x, s, o, sp, , q] of L) {
        const y = aY(by); if (o) { const plano = z < -5e4, r = q.r && q.n > LX.nv ? q.r : (() => { if (!q.r && nuevo > 3) return null; const t = performance.now(), d = LX.spr(o); if (!q.r) nuevo += performance.now() - t; q.n = LX.nv + 14 + (o.x + o.y) % 9; return q.r = d; })(); if (!r) continue; const w = r.c.width * s, h = r.c.height * (plano ? Math.max(.12, (aY(by) - aY(by - 16)) / 16) : s); if (h < 2.5 || plano && s < .5 || y - h > VH) continue; const li = ns || LIGHTS[o.t] ? lightOf(o) : null; if (li && ns) luz.push([x, y - (o.t === 'bld' ? 14 : 12) * s, li[0], li[1], s]); const tapa = by > p.y && h > 20 && Math.abs(x - px) < w * .5 + 4 && y > py && y - h < py; X.globalAlpha = (tapa ? .72 : 1) * clamp((by - w0 - 10) / (V.far * .5), .02, 1); LX.cur = { o, s: r.c, luz: li }; const R4 = [Math.round(x - w / 2 + (r.dx || 0) * s), Math.round(y - h + (r.dy || 0) * s), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))]; if (n && X.globalAlpha < .7) { const N = normalDe(r.c, 0); if (N) { X.drawImage(r.c, ...R4); n.drawImage(N, ...R4); } } else X.drawImage(r.c, ...R4); LX.cur = null; X.globalAlpha = 1; }
        else { const w = sp.width * s, h = sp.height * s; X.globalAlpha = .3; X.drawImage(SH(16, 6), Math.round(x - 8 * s), Math.round(y - 4 * s), 16 * s, 6 * s); X.globalAlpha = 1; X.drawImage(sp, Math.round(x - w / 2), Math.round(y - h + s), Math.round(w), Math.round(h)); }
      }
      }
      if (hayFiesta()) for (let i = 0; i < 90; i++) { const z = .25 + Math.pow(hash(i, 1, 520), 1.6) * 1.1, T0 = 50 - z * 14, f = G.t / T0 + hash(i, 2, 520), q = f - Math.floor(f), W3 = VW + 80, x = ((hash(i, Math.floor(f), 521) * W3 - V.cx * z * .5) % W3 + W3) % W3 - 40, y = lerp(yH + z * 110, -30, q); X.globalAlpha = Math.min(1, q * 8, (1 - q) * 5) * k; if (this.on) this.brilla(this.farolS(i % 4), x, y, 11 * z, 13 * z); else X.drawImage(this.farolS(i % 4), x, y, 11 * z, 13 * z); X.globalAlpha = 1; }
      // luces: las de cerca iluminan; las de lejos son puntos cálidos
      if (this.on) {
        const e = this.cE; this.hayR = this.hayO = 0; this.hayE = luz.length > 0; G.lights = []; if (this.hayE) { e.setTransform(1, 0, 0, 1, 0, 0); e.globalAlpha = 1; e.globalCompositeOperation = 'source-over'; e.fillStyle = '#000'; e.fillRect(0, 0, VW, VH); e.globalCompositeOperation = 'lighter'; }
        luz.sort((q, r) => r[4] - q[4]); luz.forEach(([x, y, r, co, s], i) => { if (i < 34) G.lights.push({ x: x + c.x, y: y + c.y - 8, r: r * s, c: co, m: 1 }); else { e.globalAlpha = .5 * G.night; const R0 = r * s * .9; e.drawImage(lightSprite(24, co), x - R0, y - R0 * .7, R0 * 2, R0 * 1.4); } }); if (u.gl && u.gl.a && u.gl.sx) { const g = u.gl; G.lights.push({ x: g.sx + c.x, y: g.sy - 34 + c.y, r: 96, c: '#ffc070', m: 1 }, { x: g.sx + c.x, y: g.gy - 6 + c.y, r: 60, c: '#ffb060' }); } else if (p.lan) { const s = esc(p.y); G.lights.push({ x: aX(p.x, s) + c.x, y: aY(p.y) - 12 * s + c.y, r: 70 * s, c: '#ffd08a' }); }
      } else if (G.night > .02) { X.globalCompositeOperation = 'multiply'; X.globalAlpha = 1; X.fillStyle = css(rgb([1, 1, 1], [.30, .36, .62], G.night)); X.fillRect(0, yH, VW, VH - yH); X.globalCompositeOperation = 'lighter'; for (const [x, y, r, co, s] of luz) X.drawImage(lightSprite(24, co), x - r * s * .6, y - r * s * .5, r * s * 1.2, r * s); X.globalCompositeOperation = 'source-over'; }
    } finally { this.calma = 0; if (this.on && X === this.X2) X = this.hud; }
    if (this.on) this.pinta(c, m, { vis: V, nie: this.niebla * .3, ray: 0, bok: .75 }); G.lights = g0;
  };
  /* ---- globo-farol: se sube con E, se pilota sobre la vista y aterriza en lo ya explorado ---- */
  const OFF = 123, tela = () => memo('vi_globo', () => {
    const p = new Pix(64, 84); for (let y = 1; y < 62; y++) for (let x = 2; x < 62; x++) { const v = (y - 31) / 30, w = 29 * Math.sqrt(Math.max(0, 1 - v * v)) * (v > .3 ? 1 - (v - .3) * .28 : 1), q = (x - 31.5) / Math.max(1, w); if (Math.abs(q) > 1) continue; const g = Math.asin(q) / Math.PI * 7 + 3.5, i = Math.floor(g), f = g - i, l = .5 - q * .42 - v * .1 + Math.exp(-(q * q * 5 + (v - .55) * (v - .55) * 4)) * .75, K = i & 1 ? ['#a83c30', '#d05a34', '#ee7c3c', '#ffa04c', '#ffcf78', '#fff0b0'] : ['#b8682c', '#e08c38', '#f8b04c', '#ffcc68', '#ffe494', '#fff8cc']; p.set(x, y, K[clamp(Math.floor((l - (f < .12 ? .3 : 0)) * 4.4 + ((x + y & 1) ? .22 : -.22)), 0, 5)]); } for (let x = 0; x < 64; x++) { const y = 16 + Math.round(3 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 31.5) / 26, 2)))); if (p.get(x, y)) { p.set(x, y, '#fff0b0'); p.set(x, y + 1, '#a83c30'); } } p.rect(24, 0, 16, 3, '#8a4a34'); p.rect(20, 59, 24, 4, '#8a4a34'); p.rect(20, 59, 24, 1, '#d09a62');
    for (const [a, b] of [[21, 17], [42, 46]]) p.line(a, 63, b, 83, '#6a4030'); p.outline(); return p.cv();
  }), cesta = () => memo('vi_cesta', () => { const p = new Pix(34, 18); p.box(2, 2, 30, 14, '#b87844'); for (let y = 5; y < 15; y += 3) for (let x = 3; x < 31; x++) if ((x + y) % 6 < 3) p.set(x, y, '#8a5636'); p.rect(1, 1, 32, 3, '#d8a068'); p.rect(1, 3, 32, 1, '#8a5636'); p.outline(); return p.cv(); }), aro = v => memo('vi_aro' + v, () => { const p = new Pix(34, 14); for (let i = 0; i < 80; i++) { const t = i / 80 * TAU; if (i % 10 < 7) { p.set(17 + Math.cos(t) * 15, 7 + Math.sin(t) * 5.4, v ? '#ffe07a' : '#ff6a5a'); p.set(17 + Math.cos(t) * 14, 7 + Math.sin(t) * 4.8, v ? '#fff6c8' : '#c84450'); } } return p.cv(); });
  function alcance(m) { // a dónde se podría llegar andando desde aquí, desde la granja o desde un farol guía encendido
    const R = new Uint8Array(m.w * m.h), p = P(), L = [m.i(p.x >> 4, p.y >> 4)]; for (const o of m.objs) if (o.t === 'guia' && p.guia && p.guia[o.gk]) L.push(m.i(o.x, o.y + 1)); for (const k of L) R[k] = 1;
    const va = (x, y) => { if (x < 0 || y < 0 || x >= m.w || y >= m.h) return; const k = y * m.w + x; if (R[k] || SOLIDG.has(m.g[k]) || m.hi[k]) return; const o = m.occ.get(k); if (o && !WALKO.has(o.t) && !(o.t === 'tree' && o.age < 2)) return; R[k] = 1; L.push(k); };
    while (L.length) { const k = L.pop(), x = k % m.w, y = k / m.w | 0; va(x + 1, y); va(x - 1, y); va(x, y + 1); va(x, y - 1); } return R;
  }
  function pista(m, g, x, y) { // la casilla libre más cercana al punto de abajo
    x >>= 4; y >>= 4; if (g.pk === x + ',' + y) return g.pv; g.pk = x + ',' + y; g.pv = null; g.pm = vistoMu(x, y) ? 'Aquí no hay sitio para posarse' : 'Solo puedes aterrizar donde ya hayas estado'; let d0 = 99; for (let j = -3; j < 4; j++) for (let i = -3; i < 4; i++) { const d = Math.hypot(i, j); if (d < d0 && m.in(x + i, y + j) && g.R[m.i(x + i, y + j)] && vistoMu(x + i, y + j) && m.free(x + i, y + j)) { d0 = d; g.pv = [x + i, y + j]; } } return g.pv;
  }
  function globo(u) {
    const g = u.gl, by = V.wf - OFF, s = esc(by), al = suaviza(g.a), q = g.baja || pista(G.map, g, V.cx, by); g.sx = VW / 2; g.gy = aY(by); g.sy = g.gy - al * 64 + Math.sin(G.t * 1.5) * 2 * al; if (!g.a) return;
    X.globalAlpha = .34; X.drawImage(SH(16, 6), Math.round(g.sx - 17 * s), Math.round(g.gy - 6 * s), Math.round(34 * s), Math.round(12 * s)); X.globalAlpha = 1; if (!g.casa) { const w = q ? q[1] * 16 + 10 : by, e = esc(w), k = e * (1 + Math.sin(G.t * 5) * .06), x = q ? aX(q[0] * 16 + 8, e) : g.sx, y = aY(w), I = aro(q ? 1 : 0); X.drawImage(I, Math.round(x - 24 * k), Math.round(y - 10 * k), Math.round(48 * k), Math.round(20 * k)); X.globalAlpha = .75; for (let j = g.sy + 4 + (G.t * 14 | 0) % 6; j < g.gy - 3; j += 6) F(Math.round(lerp(g.sx, x, (j - g.sy) / Math.max(1, g.gy - g.sy))), Math.round(j), 1, 3, q ? '#ffe8a0' : '#ff9a88'); X.globalAlpha = 1; }
    const p = P(), x = Math.round(g.sx), y = Math.round(g.sy), T0 = tela(), c = charSprite(p.look, Math.abs(u.vx || 0) > 40 ? u.vx > 0 ? 2 : 3 : (u.vy || 0) < -40 ? 1 : 0, 0), h = Math.min(c.height, 24), in0 = clamp(g.a * 4, 0, 1), W0 = Math.round(64 * (.5 + in0 * .5)), H0 = Math.round(84 * in0); if (G.night > .2) { X.globalCompositeOperation = 'lighter'; X.globalAlpha = G.night * .55; X.drawImage(lightSprite(24, '#ffb060'), x - 84, y - 132, 168, 168); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over'; } X.drawImage(T0, x - (W0 >> 1), y - 12 - H0, W0, H0);
    X.drawImage(c, 0, 0, c.width, h, x - (c.width >> 1), y - 13 - h, c.width, h); X.drawImage(cesta(), x - 17, y - 17);
  }
  function pilota(u, dt) {
    const g = u.gl, c = G.cam, m = G.map, p = P(), va = (x, y, r) => { const tx = x - c.x - VW / 2, ty = y + OFF - c.y - VH, f = Math.min(1, dt * r); u.x = lerp(u.x, tx, f); u.y = lerp(u.y, ty, f); u.vx = u.vy = 0; return Math.hypot(u.x - tx, u.y - ty) < 3; };
    if (g.casa && !g.baja) g.baja = [p.x >> 4, p.y >> 4]; if (g.baja) { if (!va(g.casa ? p.x : g.baja[0] * 16 + 8, g.casa ? p.y : g.baja[1] * 16 + 12, 4)) return; g.a = Math.max(0, g.a - dt / 1.1); if (g.a > 0) return; const [x, y] = g.baja; u.gl = null; u.sale = 1; sfx('dig'); if (g.casa) return; const cx = c.x + VW / 2 + u.x, wf = c.y + VH + u.y; goMap('valle', x, y); p.dir = 0; G.fade = 0; G.ui = u; u.x = cx - c.x - VW / 2; u.y = wf - c.y - VH; G.min = Math.max(G.min, Math.min(1500, G.min + 20)); return; }
    if (g.a < 1) { delete just.e; if (g.a || va(p.x, p.y, 6)) { if (!g.a) sfx('magic'); g.a = Math.min(1, g.a + dt / 1.3); } return; }
    if (g.pide) { g.pide = 0; const q = pista(m, g, V.cx, V.wf - OFF); if (q) { g.baja = q; sfx('open'); } else { u.av = 2.6; sfx('no'); } }
  }
  const suaviza = q => q * q * (3 - 2 * q);

  /* ---- manejo ---- */
  const libre = () => { const p = P(); return G.mode === 'play' && G.map && G.map.id === 'valle' && !G.ui && !G.dlg && !G.cs && !G.sl && !G.card && !G.sleep && !p.dead && !p.fishg && !G.camT; };
  const hotkeysVs = hotkeys; hotkeys = function () {
    if (G.ui && G.ui.k === 'vista') { const u = G.ui; if (just.Escape || just.v) { if (u.gl) u.gl.casa = u.gl.baja ? u.gl.casa : 1; else u.sale = 1; sfx('close'); } else if (just.e && !u.sale && u.q >= 1) { if (u.gl) u.gl.pide = 1; else u.gl = { a: 0, R: alcance(G.map) }; } delete just.Escape; delete just.v; delete just.e; return; }
    if (just.v && libre()) { delete just.v; G.ghost = null; V = { k: 0 }; G.ui = { k: 'vista', q: 0, x: 0, y: 0, t: 0 }; sfx('open'); return; }
    if (just.v && G.mode === 'play' && G.map && G.map.id !== 'valle' && !G.ui && !G.dlg && !G.cs && !G.sl && !G.card) msg('Desde aquí no se ve el valle: sal al aire libre'); hotkeysVs();
  };
  W.vista = function (u) {
    const ah = performance.now(), dt = clamp((ah - (u.ms || ah)) / 1000, 0, .1), d = (a, b) => (keys[a] || keys[b] ? 1 : 0); u.ms = ah; u.t += dt; u.av = Math.max(0, (u.av || 0) - dt); if (u.gl) pilota(u, dt); if (G.ui !== u) return; u.q = clamp(u.q + (u.sale ? -dt : dt) / 1.5, 0, 1); if (u.sale && u.q <= 0) { G.ui = null; V = null; return; }
    const v = 300 * u.q, fr = Math.min(1, dt * 5), m = G.map, p = P(); if (!u.sale && (!u.gl || u.gl.a >= 1 && !u.gl.baja)) { u.vx = lerp(u.vx || 0, (d('d', 'ArrowRight') - d('a', 'ArrowLeft')) * v, fr); u.vy = lerp(u.vy || 0, (d('s', 'ArrowDown') - d('w', 'ArrowUp')) * v, fr); u.x = clamp(u.x + u.vx * dt, 300 - p.x, m.w * 16 - 300 - p.x); u.y = clamp(u.y + u.vy * dt, 260 - p.y, m.h * 16 - 200 - p.y); }
    if (!V || !V.wf) return; if (u.gl) globo(u); const s = esc(p.y), x = aX(p.x, s), y = aY(p.y) - 36 * s - 9 + Math.sin(G.t * 4) * 1.5, al = clamp((u.q - .6) * 3, 0, 1); if (!al) return; X.globalAlpha = al; if (!(u.gl && u.gl.a) && p.y < V.wf + 60 && x > 0 && x < VW) for (let i = 0; i < 4; i++) { F(x - 5 + i | 0, (y | 0) + i, 10 - i * 2, 2, '#4a2030'); F(x - 4 + i | 0, (y | 0) + i, 8 - i * 2, 1, '#ffd45a'); }
    const r = regAt(clamp(V.cx >> 4, 0, m.w - 1), clamp(V.wf - 150 >> 4, 0, m.h - 1)), n = r && r[1] || 'Valle de Mitria'; T(n, VW / 2, 12, '#fff6d8', { al: 'c', sc: 2, out: '#2a1838' }); const g = u.gl, q = g && g.a >= 1 && !g.baja && pista(m, g, V.cx, V.wf - OFF); T(u.av ? g.pm : !g ? 'WASD sobrevuela · E sube al globo · V vuelve' : g.baja ? 'Bajando…' : g.a < 1 ? 'Subiendo…' : q ? 'WASD pilota · E aterriza (20 minutos) · V regresa' : 'WASD pilota · V regresa', VW / 2, VH - 13, u.av ? '#ffb0a0' : '#ffffff', { al: 'c', out: '#1c1226' }); X.globalAlpha = 1;
  };
  const vistaOn = () => G.mode === 'play' && G.ui && G.ui.k === 'vista' && V;
  const worldVs = drawWorld; drawWorld = function () { if (vistaOn()) return LUX.vista(); worldVs(); if (!pedido) { pedido = 1; if (window.requestIdleCallback) requestIdleCallback(ocio); } };
  /* mientras se juega se va preparando lo que se vería al pulsar V, solo en los ratos libres que avisa el navegador */
  let pedido = 0, hecho = 0, espera = 0; const ocio = d => { pedido = 0; const t = Math.min(5, d.timeRemaining() - 1.5); if (t > 1) previa(t); }; const previa = ms => { if (G.mode !== 'play' || G.map.id !== 'valle' || G.cs || G.sl || G.card || G.dlg || G.camT || G.fade > 0 || G.ui && G.ui.k === 'vista') return; if (hecho < 9 && ++espera % 20 === 0 && ms > 3) return monta1(hecho++); const S = LUX.ambiente(G.map).S; const t = performance.now(); carga(G.map, S, G.cam.x + VW / 2, G.cam.y + VH, D0 + lejos(), ms, 1); LUX.rumia(t + ms); };
  const hudVs = hud; hud = function () { if (vistaOn()) return; hudVs(); };
  const updateVs = update; update = function (dt) { updateVs(dt); if (!P() || !G.map || G.map.id !== 'valle' || P().fl.pvista || !libre() || G.banner) return; if ((G.visT = (G.visT || 0) + dt) > 12) { P().fl.pvista = 1; msg('Pulsa V para levantar la vista y ver el valle entero'); } };
}
