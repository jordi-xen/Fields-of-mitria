'use strict';
/* ===== Buzón: las cartas se guardan; a la izquierda, de quién son, y a la derecha, lo que dicen ===== */
const cartaO = name => `${name}:\n\nEste buzón lleva diez años vacío. Estrénalo.\n\nCome, bebe, enciende un fuego y no camines a oscuras. Todo lo demás se aprende.\n\nAbre el libro con J y verás lo que tienes pendiente. Si te pierdes, sigue la flecha. — Olmo`;
const CARTAV = 'Te vi llegar con la Bruma pegada a los talones. No te comió. Interesante.\n\nCada séptima noche se espesa. Ese día no salgas sin aceite.\n\n— V.';
const sinLeer = () => G.letters.filter(l => !l.v).length;
function avisaBuzon() { const o = G.maps.valle.objs.find(q => q.t === 'mailbox'); if (o) o.mail = sinLeer(); }
// una carta es nueva, y sale en dorado, hasta que se pulsa «Leída»; entonces pasa a la otra pestaña
W.buzon = function (u) {
  const w = 306, h = 200, x = VW - w >> 1, y = (VH - h >> 1) - 6, FI = 11; panel(x, y, w, h, u.co ? 'Correos' : 'Buzón', 'd_scroll'); if (!G.ui) return;
  // la misma pulsación que abre el buzón no puede cerrarlo
  if (u.listo && (just.e || just[' '])) return close(); u.listo = 1;
  const lx = x + 8, ly = y + 24, dx = x + 120, dw = w - 128, dh = h - 32, nn = sinLeer(), pon = v => { u.vis = v; u.l = null; u.sc = 0; };
  [[`Nuevas ${nn}`, lx], [`Leídas ${G.letters.length - nn}`, lx + 55]].forEach(([s, X0], v) => { const on = v === (u.vis || 0); rr(X0, ly, 53, 14, on ? '#fff8fb' : UI.slot, on ? '#b0587a' : UI.line); if (on) F(X0 + 2, ly + 11, 49, 2, v ? '#b0587a' : '#f0b02e'); T(s, X0 + 26, ly + 2, on ? UI.ink : UI.soft, { al: 'c' }); if (inR(X0, ly, 53, 14) && mouse.click && !clicked) { clicked = true; if (!on) { pon(v); sfx('click'); } } });
  if (just.a || just.ArrowLeft) { pon(0); sfx('click'); } if (just.d || just.ArrowRight) { pon(1); sfx('click'); }
  const L = G.letters.filter(l => !!l.v === !!u.vis).reverse(); if (!u.l || !L.includes(u.l)) { u.l = L[0]; u.p = 0; }
  let i = L.indexOf(u.l), n = i; if (just.w || just.ArrowUp) n--; if (just.s || just.ArrowDown) n++; n = clamp(n, 0, Math.max(0, L.length - 1)); if (n !== i && L.length) { u.l = L[i = n]; u.p = 0; sfx('click'); if (i < u.sc) u.sc = i; if (i >= u.sc + FI) u.sc = i - FI + 1; }
  const l0 = ly + 17, enL = inR(lx, l0, 108, dh - 17), enD = inR(dx, ly, dw, dh); u.sc = clamp((u.sc || 0) + (enL ? mouse.wheel : 0), 0, Math.max(0, L.length - FI));
  L.slice(u.sc, u.sc + FI).forEach((l, k) => {
    const yy = l0 + k * 14, on = u.l === l; rr(lx, yy, 108, 13, l.v ? on ? '#fff' : UI.slot : on ? '#ffe9a6' : '#fff4cf', on ? '#b0587a' : l.v ? UI.line : '#e0a83a');
    if (l.v) F(lx + 3, yy + 3, 3, 7, '#cbb6c6'); else { F(lx + 2, yy + 2, 5, 9, '#a86c18'); F(lx + 3, yy + 3, 3, 7, '#f0b02e'); F(lx + 3, yy + 3, 1, 4, '#fff0a8'); }
    T(cutS('Carta de ' + l.f, 94), lx + 10, yy + 3, UI.ink); if (inR(lx, yy, 108, 13) && mouse.click && !clicked) { clicked = true; u.l = l; u.p = 0; sfx('click'); }
  });
  rr(dx, ly, dw, dh, '#fff8fb', UI.line); if (!u.l) { wrap(u.vis ? 'Aún no has leído ninguna carta.' : nn < G.letters.length ? 'No hay cartas nuevas. Las que ya has leído están en «Leídas».' : 'No hay ninguna carta. Vuelve otro día.', dw - 14).forEach((l, k) => T(l, dx + 7, ly + 30 + k * 10, UI.soft)); return; }
  T('CARTA DE', dx + 7, ly + 7, '#b8781a'); T(u.l.f, dx + 7, ly + 19, UI.ink); const pie = u.l.v ? 0 : 18, R = wrap(u.l.s, dw - 18), c = Math.floor((dh - 38 - pie) / 10), mx = Math.max(0, R.length - c); u.p = clamp((u.p || 0) + (enD ? mouse.wheel : 0), 0, mx); R.slice(u.p, u.p + c).forEach((l, k) => T(l, dx + 7, ly + 34 + k * 10, UI.soft));
  if (mx) { if (btn(dx + dw - 34, ly + 5, 14, 13, '<', { off: !u.p })) u.p = Math.max(0, u.p - c); if (btn(dx + dw - 18, ly + 5, 14, 13, '>', { off: u.p >= mx })) u.p = Math.min(mx, u.p + c); }
  if (pie && btn(dx + dw - 52, ly + dh - 19, 47, 15, 'Leída')) { u.l.v = 1; u.l = null; avisaBuzon(); }
};
/* antes las cartas se perdían al abrirlas: quien ya las gastó las recupera sin leer */
const newGameB = newGame; newGame = function () { const r = newGameB.apply(this, arguments); P().bz = 1; avisaBuzon(); return r; };
const loadB = load; load = function () {
  const r = loadB.apply(this, arguments); if (!r) return r; const p = P(); G.letters = G.letters || [];
  if (!p.bz) { p.bz = 1; const hay = f => G.letters.some(l => l.f === f); if (!hay('Vera') && (G.year > 1 || G.sea || G.day >= 3)) G.letters.unshift({ f: 'Vera', s: CARTAV }); if (!hay('Olmo')) G.letters.unshift({ f: 'Olmo', s: cartaO(p.name) }); }
  avisaBuzon(); return r;
};