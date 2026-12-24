'use strict';
/* ===== Centro de Puerto Áurea: la estatua en medio de la plaza, el reloj a la entrada y el terreno del mercadillo libre ===== */
LIGHTS.estatua = [84, '#ffd890'];
function centro(m) { // se puede repetir: solo actúa si aún está la plaza antigua
  if (!m || m.w < AW) return; const f = m.objs.find(o => o.t === 'fuenteg' && !o.pl), v = (t, x, y) => m.objs.find(o => o.t === t && o.x === x && o.y === y && !o.pl);
  if (f) {
    const e = v('estatua', 174, 83), r = v('relojc', 161, 83); m.del(f); if (e) m.del(e); if (r) m.del(r); const b = { fix: 1, cz: CITV, or: ORDV };
    m.add({ ...b, t: 'estatua', x: 167, y: 82 }); m.add({ ...b, t: 'relojc', x: 162, y: 87 });
    for (const [a, b] of [[161, 160], [172, 173]]) { const q = v('macizo', a, 85); if (!q) continue; m.del(q); m.add(m.free(b, 82, 3, 1) ? { ...q, x: b, y: 82 } : q); } // las flores ocupan los huecos del reloj y la estatua
  }
  for (let y = 87; y < 97; y++) for (let x = 158; x < 185; x++) if (m.gt(x, y) === GR.SLAB && Math.hypot((x * 16 + 8 - PLZ.x) / PLZ.rx, (y * 16 + 8 - PLZ.y) / PLZ.ry) >= .97) { m.g[m.i(x, y)] = GR.COB; m.ch = {}; }
}
const genC = genValle; genValle = function (s) { const m = genC(s); centro(m); return m; };
const loadC = load; load = function () { const r = loadC.apply(this, arguments); if (r && G.maps) centro(G.maps.valle); return r; };
/* los siete deseos de la fuente pasan al pie de la estatua */
const placaC = XACT.estatua; XACT.estatua = function (o) {
  ask('', 'Áurea Lucerna', 'Al pie de la estatua hay un montón de monedas. ¿Dejas una?', [['Dejar 1 de oro', () => { const p = P(); if (p.gold < 1) return msg('No llevas monedas'); p.gold--; sfx('coin'); if (stat('fuente') >= 7 && secret('fuente')) giveL('diamond:1'); else msg('Pides un deseo'); }], ['Leer la placa', () => placaC(o)], ['Nada', () => { }]]);
};
MICO.estatua = (q, x, y) => { q.ell(x, y - 1, 7, 4.4, '#c8a888', 1); q.ell(x, y - 1, 6, 3.5, '#f2e2c4', 1); q.rect(x - 2, y - 3, 5, 3, '#d8c8d8'); q.rect(x - 1, y - 8, 3, 5, '#6fa898'); q.rect(x - 2, y - 9, 5, 1, '#4f8878'); q.set(x + 3, y - 7, '#ffd45a'); };