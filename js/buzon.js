'use strict';
/* ===== Buzón: las cartas se guardan; a la izquierda, de quién son, y a la derecha, lo que dicen ===== */
const cartaO = name => `${name}:\n\nEste buzón lleva diez años vacío. Estrénalo.\n\nCome, bebe, enciende un fuego y no camines a oscuras. Todo lo demás se aprende.\n\nAbre el libro con J y verás lo que tienes pendiente. Si te pierdes, sigue la flecha. — Olmo`;
const CARTAV = 'Te vi llegar con la Bruma pegada a los talones. No te comió. Interesante.\n\nCada séptima noche se espesa. Ese día no salgas sin aceite.\n\n— V.';
const sinLeer = () => G.letters.filter(l => !l.v).length;
function avisaBuzon() { const o = G.maps.valle.objs.find(q => q.t === 'mailbox'); if (o) o.mail = sinLeer(); }
W.buzon = function (u) {
  const w = 306, h = 200, x = VW - w >> 1, y = (VH - h >> 1) - 6, L = G.letters.slice().reverse(), FI = 12; panel(x, y, w, h, 'Buzón', 'd_scroll'); if (!G.ui) return;
  if (!u.l || !L.includes(u.l)) { u.l = L.find(l => !l.v) || L[0]; u.p = 0; }
  // la misma pulsación que abre el buzón no puede cerrarlo
  if (u.listo && (just.e || just[' '])) return close(); u.listo = 1;
  let i = L.indexOf(u.l), n = i; if (just.w || just.ArrowUp) n--; if (just.s || just.ArrowDown) n++; n = clamp(n, 0, Math.max(0, L.length - 1)); if (n !== i && L.length) { u.l = L[i = n]; u.p = 0; sfx('click'); if (i < u.sc) u.sc = i; if (i >= u.sc + FI) u.sc = i - FI + 1; }
  const lx = x + 8, ly = y + 24, dx = x + 120, dw = w - 128, dh = h - 32, enL = inR(lx, ly, 108, dh), enD = inR(dx, ly, dw, dh); u.sc = clamp((u.sc || 0) + (enL ? mouse.wheel : 0), 0, Math.max(0, L.length - FI));
  L.slice(u.sc, u.sc + FI).forEach((l, k) => { const yy = ly + k * 14, on = u.l === l; rr(lx, yy, 108, 13, on ? '#fff' : UI.slot, on ? '#b0587a' : UI.line); F(lx + 3, yy + 3, 3, 7, l.v ? '#cbb6c6' : '#f0b02e'); T(cutS('Carta de ' + l.f, l.v ? 94 : 82), lx + 9, yy + 3, UI.ink); if (!l.v) T('★', lx + 99, yy + 3, '#e0803a'); if (inR(lx, yy, 108, 13) && mouse.click && !clicked) { clicked = true; u.l = l; u.p = 0; sfx('click'); } });
  rr(dx, ly, dw, dh, '#fff8fb', UI.line); if (!u.l) { wrap('No hay ninguna carta. Vuelve otro día.', dw - 14).forEach((l, k) => T(l, dx + 7, ly + 30 + k * 10, UI.soft)); return; }
  if (!u.l.v) { u.l.v = 1; avisaBuzon(); }
  T('CARTA DE', dx + 7, ly + 7, '#b8781a'); T(u.l.f, dx + 7, ly + 19, UI.ink); const R = wrap(u.l.s, dw - 18), c = Math.floor((dh - 38) / 10), mx = Math.max(0, R.length - c); u.p = clamp((u.p || 0) + (enD ? mouse.wheel : 0), 0, mx); R.slice(u.p, u.p + c).forEach((l, k) => T(l, dx + 7, ly + 34 + k * 10, UI.soft));
  if (mx) { if (btn(dx + dw - 34, ly + 5, 14, 13, '<', { off: !u.p })) u.p = Math.max(0, u.p - c); if (btn(dx + dw - 18, ly + 5, 14, 13, '>', { off: u.p >= mx })) u.p = Math.min(mx, u.p + c); }
};
/* antes las cartas se perdían al abrirlas: quien ya las gastó las recupera sin leer */
const newGameB = newGame; newGame = function () { const r = newGameB.apply(this, arguments); P().bz = 1; avisaBuzon(); return r; };
const loadB = load; load = function () {
  const r = loadB.apply(this, arguments); if (!r) return r; const p = P(); G.letters = G.letters || [];
  if (!p.bz) { p.bz = 1; const hay = f => G.letters.some(l => l.f === f); if (!hay('Vera') && (G.year > 1 || G.sea || G.day >= 3)) G.letters.unshift({ f: 'Vera', s: CARTAV }); if (!hay('Olmo')) G.letters.unshift({ f: 'Olmo', s: cartaO(p.name) }); }
  avisaBuzon(); return r;
};