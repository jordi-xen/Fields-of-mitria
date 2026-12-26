'use strict';
/* ===== El castillo olvidado de la Marca Sombría: salón, celdas, armería, sala de los signos y cripta ===== */
/* Recorrido: palanca de la armería -> se abren las celdas -> llave -> reja del norte -> sala de los cuatro signos -> cripta */

Object.assign(LOOT, { mzceld: 'potionh:2,aguij:4,gold:500', mzcoc: 'stew:2,oil:4,gold:400', cripta: 'aVida:1,diamond:3,g_bar:6,gold:4000' });
FOOT.mzpar = [1, 1]; const FOOT_REJA = footOf; footOf = function (o) { return o.t === 'reja' ? [o.w, 1] : FOOT_REJA(o); };
const MZN = { mz: 'Castillo Olvidado', mz_cripta: 'Cripta del Rey Hueco' };

/* ---- planos ---- */
function mapaMaz(id, w, h, salas) { const m = new GMap(id, w, h, GR.CW); m.cave = 1; m.maz = 1; m.biome = 3; m.name = MZN[id]; for (const [x0, y0, x1, y1] of salas) m.area(x0, y0, x1 - x0 + 1, y1 - y0 + 1, GR.CF); return m; }
function haceMaz() {
  const m = mapaMaz('mz', 44, 43, [[15, 26, 28, 37], [21, 38, 22, 41], [11, 31, 14, 32], [29, 31, 32, 32], [2, 26, 10, 36], [2, 21, 3, 25], [5, 21, 7, 25], [9, 21, 10, 25], [33, 21, 41, 36], [21, 17, 22, 25], [15, 8, 28, 16], [11, 11, 14, 12], [29, 11, 32, 12], [2, 8, 10, 15], [33, 8, 41, 15]]);
  const A = (t, x, y, o = {}) => m.add({ t, x, y, fix: 1, ...o }), D = (t, x, y, o = {}) => { const w = footOf({ t, ...o })[0]; A(t, x, y, o); A(t, 44 - x - w, y, o); }, muro = { over: 1 };
  // salón: simétrico a los dos lados del pasillo central
  A('rug', 20, 28, { w: 4, h: 9, c: '#7a2f52' }); D('pilar', 17, 28); D('pilar', 17, 32); D('pilar', 17, 36); D('antor', 18, 25, muro); D('estan', 16, 25, muro); D('armor', 15, 27); D('huesos', 18, 34, { v: 1 }); D('ruina', 15, 35, { v: 1 }); D('brasm', 19, 27);
  // celdas
  D('antor', 4, 20 + 5, muro); for (const x of [2, 9]) { A('jergon', x, 21); A('huesos', x, 24); } A('xchest', 6, 21, { k: 'mzllave' }); A('huesos', 5, 23, { v: 1 }); A('barrel', 2, 36, { v: 1 }); A('barrel', 3, 36, { v: 1 }); A('huesos', 6, 31); A('antor', 8, 25, muro); A('crate', 10, 36); A('crate', 10, 35); A('pilar', 4, 30); A('pilar', 8, 30); A('nota', 6, 35);
  // armería: tres franjas de pinchos y la palanca al fondo
  A('palan', 37, 22); for (const x of [35, 39]) A('antor', x, 20, muro); for (const x of [34, 40]) A('estan', x, 20, { over: 1, c: '#3a4a8a' }); for (const y of [23, 26, 29, 32]) for (const x of [33, 41]) if (y !== 32 || x === 41) A('armor', x, y); for (const [y, f] of [[25, 0], [28, 1], [31 + 2, 2]]) for (let x = 34; x < 41; x++) A('pincho', x, y, { f: f + (x % 2) * .5 }); A('huesos', 36, 35); A('barrel', 41, 36, { v: 1 });
  // antesala con la puerta sellada
  A('puerm', 21, 7); D('gargol', 19, 9); D('antor', 18, 7, muro); D('estan', 16, 7, muro); D('pilar', 17, 11); D('pilar', 17, 15); D('brasm', 15, 8); A('rug', 20, 10, { w: 4, h: 5, c: '#4a3f7a' });
  // escribanía: paso a la sala de los signos
  A('puerm', 5, 7, { on: 1, abre: 1 }); D('antor', 3, 7, muro); A('antor', 8, 7, muro); A('books', 2, 9); A('books', 9, 9); A('ruina', 2, 14, { v: 2 }); A('ruina', 10, 14, { v: 1 }); A('huesos', 7, 14); A('pilar', 3, 12); A('pilar', 9, 12);
  // cocina: mesas volcadas y despensa
  A('xchest', 37, 9, { k: 'mzcoc' }); A('antor', 35, 7, muro); A('antor', 40, 7, muro); A('barrel', 33, 8, { v: 1 }); A('barrel', 34, 8, { v: 1 }); A('crate', 41, 8); A('crate', 41, 9); A('table', 36, 13); A('huesos', 39, 14, { v: 1 }); for (let x = 35; x < 40; x++) A('pincho', x, 11, { f: x % 2 }); A('pilar', 34, 12); A('pilar', 40, 12);
  for (const x of [21, 22]) m.warps.push({ x, y: 41, to: 'valle', tx: x + 461, ty: 122 }); for (const x of [5, 6]) m.warps.push({ x, y: 7, to: 'pirami', tx: 8, ty: 13 });
  return m;
}
function haceCripta() {
  const m = mapaMaz('mz_cripta', 26, 26, [[4, 6, 21, 20], [12, 21, 13, 24]]), A = (t, x, y, o = {}) => m.add({ t, x, y, fix: 1, ...o }), D = (t, x, y, o = {}) => { const w = footOf({ t, ...o })[0]; A(t, x, y, o); A(t, 26 - x - w, y, o); };
  A('sarc', 11, 8); D('antor', 7, 5, { over: 1, m: 1 }); D('antor', 11, 5, { over: 1, m: 1 }); D('estan', 9, 5, { over: 1, c: '#4a3f7a' }); D('pilar', 6, 9); D('pilar', 6, 14); D('pilar', 6, 19); D('brasm', 9, 9); D('tumba', 4, 7, { v: 2 }); D('tumba', 4, 11, { v: 0 }); D('tumba', 4, 16, { v: 1 }); D('huesos', 8, 19); D('gargol', 10, 20);
  for (const x of [12, 13]) m.warps.push({ x, y: 24, to: 'mz', tx: x + 9, ty: 9 }); return m;
}
const interMz = interiors; interiors = function () { const Q = interMz(); Q.mz = haceMaz(); Q.mz_cripta = haceCripta(); return Q; };

/* ---- estado: rejas, palanca y puerta sellada salen de lo que lleves hecho ---- */
function ponCripta(ya) { const m = G.maps.mz_cripta, s = m && m.objs.find(o => o.t === 'sarc'); if (!s) return; s.on = 1; if (!m.objs.some(o => o.t === 'xchest')) { m.add({ t: 'xchest', x: 12, y: 11, k: 'cripta', fix: 1 }); if (ya) msg('El sarcófago queda abierto. Había algo más dentro.'); } }
function sincMaz() {
  const m = G.maps.mz, f = P().fl; if (!m) return; m.objs.filter(o => o.t === 'reja').forEach(o => m.del(o)); const R1 = (x, y, w, c) => m.add({ t: 'reja', x, y, w, c, fix: 1 });
  if (!f.mzpal) { R1(2, 25, 2, 0); R1(5, 25, 3, 0); R1(9, 25, 2, 0); } if (!f.mzreja) R1(21, 21, 2, 1);
  m.objs.find(o => o.t === 'palan').on = f.mzpal ? 1 : 0; const d = m.objs.find(o => o.t === 'puerm' && !o.abre); d.on = f.faraon ? 1 : 0; m.warps = m.warps.filter(w => w.to !== 'mz_cripta'); if (f.faraon) for (const x of [21, 22]) m.warps.push({ x, y: 7, to: 'mz_cripta', tx: x - 9, ty: 22 });
  if (f.j_hueco) ponCripta();
}
const VIGIA = { mz: [['esquel', 18, 30], ['esquel', 25, 30], ['esquel', 5, 28], ['esquel', 8, 34], ['anima', 37, 27], ['esquel', 38, 34], ['anima', 18, 13], ['anima', 25, 13], ['esquel', 6, 11], ['esquel', 37, 14]], mz_cripta: [] };
const goMz = goMap; goMap = function (id, x, y) {
  const de = G.map && G.map.id; goMz(id, x, y); const m = G.map; if (!m.maz) return; sincMaz(); m.ents = m.ents.filter(e => e.k === 'mon' && !e.jefe); if (m.hoy !== hoyN() || de === 'valle' && !m.ents.length) { m.hoy = hoyN(); m.ents = VIGIA[m.id].map(([t, a, b]) => mkMon(t, a * 16 + 8, b * 16 + 12, 1 + G.year * 2)); }
  G.banner = { s: m.name, u: P().lan ? (m.id === 'mz' ? 'Algo se mueve entre las columnas' : 'Aquí no corre el aire') : 'Pulsa F para encender el farol', t: 3 };
};

/* ---- trampas: los pinchos suben y bajan por franjas ---- */
const PINT = 2.6, pinchoUp = o => ((G.t / PINT + (o.f || 0) * .5) % 1 + 1) % 1 < .4;
const updMz = update; update = function (dt) {
  updMz(dt); const m = G.map, p = P(); if (G.mode !== 'play' || !m || !m.maz || !p || p.dead) return; const x = p.x >> 4, y = p.y - 3 >> 4;
  for (const o of m.objs) if (o.t === 'pincho') { const u = pinchoUp(o) ? 1 : 0; if (u !== o.up) { o.up = u; if (u && Math.abs(o.x - x) < 6 && Math.abs(o.y - y) < 5 && o.x % 3 === 0) sfx('swing', .4); } if (u && o.x === x && o.y === y && !G.ui && !G.dlg && !G.cs) hurt(9, p.x + (R() - .5) * 4, p.y - 4); }
};

/* ---- lo que se toca ---- */
XACT.reja = o => { const p = P(); if (!o.c) return say('Reja', ['No hay cerradura. Una cadena sube por la pared y se pierde hacia el ala este.']); if (!p.fl.mzllave) return say('Reja del norte', ['Está cerrada con un candado enorme. Alguien tendrá la llave… o la tuvo.']); p.fl.mzreja = 1; sincMaz(); sfx('door'); G.shake = .3; msg('La llave gira. La reja del norte se abre'); };
XACT.palan = () => { const p = P(); if (p.fl.mzpal) return msg('La palanca ya está bajada.'); p.fl.mzpal = 1; sincMaz(); sfx('thunder', .5); G.shake = .5; msg('Suenan cadenas al otro lado del castillo: las celdas se han abierto'); };
XACT.puerm = o => { if (o.on) return msg('La puerta está abierta.'); say('Puerta de los cuatro signos', ['Cuatro piedras de color, apagadas. No hay cerradura.', 'En la sala del oeste alguien dejó escrito el orden.']); };
XACT.nota = () => say('Apunte del carcelero', ['«La palanca está en la armería, detrás de los pinchos. Cruza cuando bajen, no antes. Pregúntale a Gómez. Bueno, ya no.»']);
OS.nota = () => { const p = new Pix(14, 12); p.poly([[1, 3], [10, 1], [12, 9], [3, 11]], '#f4e8c8'); p.line(4, 4, 9, 3, '#8a6a4a'); p.line(4, 7, 10, 6, '#8a6a4a'); return p.outline(); }; FOOT.nota = [1, 1]; DKEY.nota = () => ''; FLAT.add('nota'); NOSH.add('nota');
XACT.sarc = o => { const p = P(), v = p.fl.j_hueco || 0; if (G.map.ents.some(e => e.jefe)) return; if (v > hoyN() - 1) return msg('El sarcófago está vacío. Prueba otro día.'); ask('sarc', 'Sarcófago del Rey Hueco', v ? 'La tapa vuelve a estar cerrada, y tiembla. ¿Otra vez?' : '«Aquí descansa quien gobernó sin escuchar. No llames.» La tapa pesa, pero cede.', [['Llamar', () => { o.on = 1; llamaJefe('reyhue', 13 * 16, 13 * 16); }], ['Dejarlo en paz', () => { }]]); };
const xchMz = XACT.xchest; XACT.xchest = function (o) { const f = P().fl; if (o.k !== 'mzllave') return xchMz(o); if (f.mzllave) return msg('Vacío. La llave ya la llevas tú.'); f.mzllave = 1; f.x_mzllave = 1; giveL(LOOT.mzceld); sfx('level'); P().show = { id: 'd_key', t: 2 }; msg('Tienes la llave de la reja del norte', 'd_key'); };

/* ---- criaturas ---- */
const beastMz = beastSprite, FMZ = {
  esquel: [24, 34, (q, b) => { const c = '#efe6d4', s = sh(c, -.24); q.rect(7, 24, 3, 8 - b, s); q.rect(13, 24, 3, 7 + b, s); q.rect(6, 31 - b, 5, 2, c); q.rect(12, 30 + b, 5, 2, c); q.rect(7, 22, 9, 3, c); q.rect(11, 13, 2, 10, s); for (const y of [14, 17, 20]) { q.rect(6, y, 11, 2, c); q.rect(6, y + 1, 11, 1, s); } q.line(6, 14, 2, 21 + b, c, 2); q.line(17, 14, 20, 20 - b, c, 2); q.line(20, 21 - b, 22, 6 - b, '#a8a2b8', 2); q.line(21, 20 - b, 23, 6 - b, '#f4f0ff', 1); q.rect(18, 19 - b, 5, 2, '#c89a4a'); q.ell(11.5, 7, 7, 6, c, 1); q.rect(7, 10, 9, 4, c); q.rect(5, 4, 3, 4, '#fffaf0'); q.rect(7, 6, 3, 4, '#2a2238'); q.rect(13, 6, 3, 4, '#2a2238'); q.set(8, 8, '#b48cf0'); q.set(14, 8, '#b48cf0'); for (const x of [8, 11, 14]) q.rect(x, 12, 1, 2, '#2a2238'); }],
  anima: [28, 34, (q, b) => { q.poly([[4, 14], [23, 14], [22, 28 - b], [18, 24], [14, 32 + b], [9, 25], [5, 30 - b]], '#5a4a8a'); q.ell(13.5, 12, 10, 10, '#6e5ca4', 1); q.ell(13.5, 13, 7, 7, '#1c1528', 1); q.rect(9, 12, 3, 4, '#c8a8ff'); q.rect(16, 12, 3, 4, '#c8a8ff'); q.rect(10, 13, 1, 2, '#ffffff'); q.rect(17, 13, 1, 2, '#ffffff'); q.line(6, 6, 4, 20, '#8a78c4', 2); q.rect(1, 18 + b, 5, 3, '#efe6d4'); q.rect(22, 18 - b, 5, 3, '#efe6d4'); }],
  reyhue: [64, 72, (q, b) => { const a = '#5e5874', o = '#d8b05a'; q.poly([[14, 28], [6, 66], [16, 60], [24, 68], [32, 62], [40, 68], [48, 60], [58, 66], [50, 28]], '#6a2848'); q.poly([[14, 28], [6, 66], [16, 60], [20, 28]], '#8a3a5c'); q.rect(20, 52, 9, 15 - b, sh(a, -.2)); q.rect(35, 52, 9, 14 + b, sh(a, -.2)); q.rect(18, 65 - b, 12, 4, '#3e3850'); q.rect(34, 64 + b, 12, 4, '#3e3850'); q.ell(32, 40, 16, 15, a, 1); q.ell(27, 34, 8, 6, sh(a, .3), 1); q.rect(18, 46, 28, 4, o); q.rect(30, 32, 4, 14, o); q.ell(14, 31, 8, 7, sh(a, .14), 1); q.ell(50, 31, 8, 7, sh(a, -.14), 1); q.rect(8, 34, 7, 16 + b, a); q.rect(49, 34, 7, 14 - b, sh(a, -.1)); q.line(53, 50 - b, 60, 8 - b, '#a8a2b8', 5); q.line(52, 50 - b, 59, 8 - b, '#f4f0ff', 2); q.rect(46, 47 - b, 13, 3, o); q.ell(32, 17 - b, 11, 10, sh(a, .08), 1); q.ell(32, 19 - b, 8, 7, '#120d1c', 1); q.rect(27, 17 - b, 4, 4, '#ff6a8a'); q.rect(34, 17 - b, 4, 4, '#ff6a8a'); q.rect(28, 18 - b, 1, 2, '#fff'); q.rect(35, 18 - b, 1, 2, '#fff'); q.poly([[20, 11 - b], [18, 0], [25, 6 - b], [32, 0], [39, 6 - b], [46, 0], [44, 11 - b]], o); q.rect(20, 9 - b, 25, 3, '#ffe08a'); for (const x of [24, 32, 40]) q.rect(x - 1, 9 - b, 3, 3, '#c8485a'); }],
}; beastSprite = function (t, fr, fl) { const F0 = FMZ[t]; return F0 ? memo('mz' + [t, fr & 1, fl ? 1 : 0].join(), () => { const p = new Pix(F0[0], F0[1]); F0[2](p, fr & 1); p.outline(); return (fl ? p.flip() : p).cv(); }) : beastMz(t, fr, fl); };

/* ---- muros con cara de ladrillo, remate por arriba y losas gastadas ---- */
const chunkMz = chunkG; chunkG = function* (m, cx, cy) {
  if (!m.maz) return yield* chunkMz(m, cx, cy); const p = new Pix(256, 256), W1 = (x, y) => m.gt(x, y) === GR.CW || m.gt(x, y) === GR.VOID, cr = m.id === 'mz_cripta', LO = (cr ? ['#5a5478', '#635d82', '#4e4869', '#3c3754'] : ['#6e6880', '#787289', '#625c74', '#4a455c']).map(C), LA = (cr ? '#6e66a0' : '#8a82a0'), TO = C('#2c2540'), TO2 = C('#352d4c'), CA = C('#a8a0bc'), CB = C('#7a7290');
  for (let ty = cy * 16; ty < cy * 16 + 16; ty++) for (let tx = cx * 16; tx < cx * 16 + 16; tx++) {
    const w = W1(tx, ty), f = !w ? -1 : !W1(tx, ty + 1) ? 1 : !W1(tx, ty + 2) ? 0 : -1, cara = (x, y) => W1(x, y) && (!W1(x, y + 1) || !W1(x, y + 2)), l = !w && W1(tx - 1, ty), r = !w && W1(tx + 1, ty), u = !w && W1(tx, ty - 1), abi = (x, y) => !W1(x, y) || cara(x, y);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const X = tx * 16 + x, Y = ty * 16 + y; let c;
      if (f >= 0) { const h = f * 16 + y, q = Math.floor(h / 8), k = (X + (q & 1) * 8) % 16, b = hash(Math.floor((X + (q & 1) * 8) / 16), ty * 2 + q, 7); c = h < 2 ? CA : h < 4 ? CB : h > 29 ? C('#3a3450') : h % 8 === 7 || k === 15 ? sh(LA, -.36) : h % 8 === 0 || k === 0 ? sh(LA, .16 - h * .008) : sh(LA, (b > .82 ? .08 : b < .2 ? -.12 : 0) - h * .011); if (b > .9 && h > 14 && h < 29 && noise(X / 4, Y / 4, 5) > .6) c = C('#5c7e66'); }
      else if (w) { const n = noise(X / 11, Y / 9, 12); c = n > .62 ? TO2 : TO; const bo = Math.min(abi(tx - 1, ty) ? x : 99, abi(tx + 1, ty) ? 15 - x : 99, abi(tx, ty - 1) ? y : 99, abi(tx, ty + 1) ? 15 - y : 99); if (bo < 1) c = C('#1a1426'); else if (bo < 4) c = bo < 2 ? CA : CB; }
      else { const a = Math.floor(X / 24 + (Math.floor(Y / 16) & 1) * .5), b = Math.floor(Y / 16), kx = X - (a - (b & 1) * .5) * 24, ky = Y - b * 16, n = hash(a, b, 21); c = ky === 15 || kx > 22.5 ? LO[3] : ky === 0 || kx < 1 ? LO[1] : n > .7 ? LO[2] : n < .2 ? LO[1] : LO[0]; if (n > .86 && Math.abs(kx - 12 + (ky - 8) * .7 + Math.sin(ky) * 1.4) < .8) c = LO[3]; const s = Math.max(u ? 1 - y / 9 : 0, l ? .7 - x / 7 : 0, r ? .5 - (15 - x) / 7 : 0); if (s > 0) c = mix(c, '#1a1426', s * .62); }
      p.set(X - cx * 256, Y - cy * 256, c);
    }
  }
  return p.cv();
};
