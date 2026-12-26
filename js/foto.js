'use strict';
/* ===== Modo foto (P) y ajustes de gráficos ===== */
const FILTROS = ['Natural', 'Postal antigua', 'Blanco y negro', 'Noche azul', 'Verano'];
W.foto = function (u) {
  const v = 150 / 60; u.x += ((keys.d || keys.ArrowRight ? 1 : 0) - (keys.a || keys.ArrowLeft ? 1 : 0)) * v; u.y += ((keys.s || keys.ArrowDown ? 1 : 0) - (keys.w || keys.ArrowUp ? 1 : 0)) * v; const p = P(); u.x = clamp(u.x, p.x - 260, p.x + 260); u.y = clamp(u.y, p.y - 190, p.y + 190); G.camT = { x: u.x, y: u.y };
  const n = mouse.wheel > 0 || just.e ? 1 : mouse.wheel < 0 || just.q ? 4 : 0; if (n && LUX.on) { LUX.foto.f = (LUX.foto.f + n) % 5; sfx('click'); }
  if (just[' '] || just.Enter || mouse.click) { disparo(); u.fl = 1; sfx('swing', 2); sfx('click', 1.6); return; } // se guarda antes de pintar los letreros
  if (u.fl > 0) { u.fl -= .06; X.globalAlpha = Math.max(0, u.fl); F(0, 0, VW, VH, '#ffffff'); X.globalAlpha = 1; }
  for (const [x, y, a, b] of [[14, 14, 1, 1], [VW - 14, 14, -1, 1], [14, VH - 14, 1, -1], [VW - 14, VH - 14, -1, -1]]) { F(a > 0 ? x : x - 18, y, 18, 1, '#ffffff'); F(x, b > 0 ? y : y - 18, 1, 18, '#ffffff'); }
  T((LUX.on ? FILTROS[LUX.foto.f] + ' · Q y E cambian el filtro · ' : '') + 'WASD encuadra · clic guarda la foto · Esc sale', VW / 2, VH - 13, '#ffffff', { al: 'c', out: '#1c1226' });
};
function disparo() {
  const e = Math.max(2, Math.ceil(1440 / VW)), c = mk(VW * e, VH * e), g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(LUX.on ? LUX.gc : cv, 0, 0, c.width, c.height); LUX.ultima = c;
  c.toBlob(b => { if (!b || LUX.sinDescarga) return; const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `mitria-dia${G.day}-${SEASONS[G.sea].toLowerCase()}-${Date.now() % 1e6}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); });
}
const finFoto = () => { LUX.foto = null; G.camT = null; camera(1); };
const hotkeysFo = hotkeys; hotkeys = function () {
  if (G.ui && G.ui.k === 'foto') { if (just.Escape || just.p) { G.ui = null; finFoto(); delete just.Escape; delete just.p; sfx('click'); } return; }
  if (just.p && !G.ui && !G.dlg && !G.cs && !G.sl && !G.card && !G.sleep && !P().dead && !P().fishg && !G.camT) { const p = P(); G.ui = { k: 'foto', x: p.x, y: p.y, fl: 0 }; LUX.foto = { f: 0 }; G.ghost = null; sfx('open'); return; } hotkeysFo();
};
const hudFo = hud; hud = function () { if (G.ui && G.ui.k === 'foto') return; hudFo(); };

/* ---- si el equipo va justo (menos de 34 fps durante 6 s), se quita lo más caro; vuelve al subir la calidad a mano ---- */
let fpsU = 0, fpsL = 0; const cuadroFo = cuadro; cuadro = function (ts) { const d = ts - fpsU; fpsU = ts; if (LUX.on && LUX.q > 1 && !LUX.lento && G.mode === 'play' && !G.ui && d > 0 && d < 250) { fpsL = Math.max(0, fpsL + (d > 29 ? d : -d * 1.5)); if (fpsL > 6000) { LUX.lento = 1; msg('Gráficos aligerados para que vaya fluido'); } } cuadroFo(ts); };

/* ---- Ajustes: calidad ---- */
const NIVELG = ['Clásico', 'Ligero', 'Completo'];
const optsFo = M.opts; M.opts = function (x, y, w) { optsFo.call(this, x, y, w); const b = y + 136; if (btn(x + 50, b, 142, 17, 'Gráficos: ' + NIVELG[LUX.q])) { LUX.lento = 0; fpsL = 0; const n = (LUX.q + 1) % 3, r = LUX.modo(n, 1); if (n && !r) msg('Este navegador no tiene WebGL2: sigue el modo clásico'); sfx('click'); } };
