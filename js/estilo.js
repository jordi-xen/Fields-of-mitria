'use strict';
/* ===== Dirección de arte: paletas, árboles, praderas y propiedades amuebladas ===== */
{
  /* ---- paletas de estación: colores planos y limpios, con las sombras viradas a azul verdoso ---- */
  [
    { g: '#7ce0a0', g2: '#69cc90', tuft: '#46a874', e1: '#2f8f5e', e2: '#1b5c48', fl: '#ffffff', hi: '#58b884' },
    { g: '#86d874', g2: '#72c466', tuft: '#4c9e50', e1: '#378842', e2: '#1f5a3a', fl: '#fff6b0', hi: '#64b45c' },
    { g: '#e4945c', g2: '#d4804c', tuft: '#a85838', e1: '#bc4c38', e2: '#782c38', fl: '#ffe08a', hi: '#c06a44' },
    { g: '#eef6fd', g2: '#d8ebf8', tuft: '#a4cce8', e1: '#7cb0d8', e2: '#3f6ea4', fl: '#ffffff', hi: '#cfe4f4' },
  ].forEach((q, i) => Object.assign(PALS[i], q));

  /* ---- árboles ---- */
  // rampas de seis tonos: línea, hondo, sombra, medio, luz y brillo
  const NIE = ['#3c5c90', '#6c90bc', '#9cc0de', '#cce4f4', '#f0f8ff', '#ffffff'], R6 = {
    oak: [['#143c38', '#1e5a40', '#2f7c44', '#4c9e48', '#7cbe50', '#b4dc68'], ['#123830', '#1a5236', '#2a7238', '#44943c', '#6cb444', '#a4d45c'], ['#5a1c30', '#86302c', '#b45028', '#dc7c2c', '#f4a83c', '#ffd468'], NIE],
    teal: [['#173f54', '#205c68', '#2f7e7c', '#449e8c', '#66be9c', '#a0dcb0'], ['#153a48', '#1d5458', '#2c7466', '#409474', '#60b482', '#98d49c'], ['#5c3420', '#885024', '#b4782c', '#d8a03c', '#f0c454', '#fce488'], NIE],
    pine: [['#122e3c', '#184840', '#246448', '#348250', '#54a058', '#88c06c'], ['#102c34', '#164238', '#205c3e', '#307a46', '#4c984e', '#80b860'], ['#142e38', '#1c463c', '#2c6040', '#447c44', '#6c9c4c', '#a0bc64'], NIE],
    sakura: [['#6c2c54', '#a04c74', '#d07898', '#eca0b8', '#fcc8d4', '#fff0f0'], ['#17482f', '#246a38', '#3c8c40', '#60ac4c', '#8ccc60', '#bce488'], ['#54142c', '#861e34', '#b8343c', '#dc5848', '#f48860', '#fcbc88'], NIE],
    cherrytree: [['#6a2050', '#9c3c70', '#cc6090', '#e888ac', '#f8b0c8', '#ffdce4'], ['#17482f', '#246a38', '#3c8c40', '#5ca848', '#84c458', '#b4dc78'], ['#54142c', '#861e34', '#b8343c', '#dc5848', '#f48860', '#fcbc88'], NIE],
    appletree: [['#1c4c30', '#2c6c34', '#48903c', '#6cb048', '#9ccc5c', '#cce884'], ['#184428', '#26622e', '#408638', '#62a844', '#90c658', '#c0e07c'], ['#64301c', '#905020', '#bc7c2c', '#dca43c', '#f4c858', '#fce890'], NIE],
    orangetree: [['#34501c', '#4c7024', '#70942c', '#98b83c', '#c4d858', '#e8f090'], ['#2c4c20', '#426a26', '#648e30', '#8cb03c', '#b8d054', '#dcec84'], ['#64401c', '#906420', '#bc902c', '#dcb43c', '#f4d458', '#fcf090'], NIE],
  };
  const HOJA = [[[-1, 0], [0, 0], [1, 0], [-2, 1], [-1, 1], [0, 1], [1, 1], [2, 1], [-1, 2], [0, 2], [1, 2], [0, 3]], [[0, -1], [-1, 0], [0, 0], [1, 0], [-1, 1], [0, 1], [1, 1], [-1, 2], [0, 2]], [[-1, 0], [0, 0], [1, 0], [2, 0], [-2, 1], [-1, 1], [0, 1], [1, 1], [-2, 2], [-1, 2]]];
  // racimos de hojas: cada uno es una bola con su luz y deja sombra en el de detrás
  function racimos(p, L, c, G0, forma) {
    L.forEach(([cx, cy, rx, ry], k) => {
      if (k) for (let y = Math.floor(cy - ry); y <= cy + ry + 3; y++) for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) if (Math.pow((x - cx) / (rx + 1), 2) + Math.pow((y - cy - 2.5) / (ry + 1), 2) <= 1 && p.get(x, y)) p.set(x, y, c[1]);
      for (let y = Math.floor(cy - ry + 2); y <= cy + ry - 2; y++) for (let x = Math.floor(cx - rx + 2); x <= cx + rx - 2; x++) if (Math.pow((x - cx) / (rx - 1), 2) + Math.pow((y - cy) / (ry - 1), 2) <= 1) p.set(x, y, c[2]);
      let f = 0; for (let y = cy + ry - 1; y >= cy - ry; y -= 3, f++) for (let x = cx - rx + (f & 1) * 2; x <= cx + rx; x += 4) {
        const h = hash(x | 0, y | 0, 31 + k), X0 = Math.round(x + h * 2 - 1), Y0 = Math.round(y + hash(x | 0, y | 0, 57) * 1.6), u = (X0 - cx) / rx, v = (Y0 - cy) / ry; if (u * u + v * v > 1.04) continue;
        const luz = -v * .62 - u * .36 + (h - .5) * .5 - (Y0 - G0[1]) / G0[2] * .55 - (X0 - G0[0]) / G0[2] * .2, i = clamp(Math.round(2.75 + luz * 1.9), 1, 4), S = HOJA[forma ? forma - 1 : (h * 97 | 0) % 3];
        for (const [a, b] of S) p.set(X0 + a, Y0 + b, c[b >= 2 ? Math.max(1, i - 1) : i]); if (i > 2) p.set(X0 - 1, Y0, c[i + 1]); p.set(X0 + (h > .5 ? 1 : -1), Y0 + 3, c[Math.max(0, i - 2)]);
      }
    });
  }
  function tronco(p, cx, y0, by, w, nv) {
    const B = nv ? ['#2c2038', '#54405c', '#7c6474', '#a48c94'] : ['#38201c', '#6a4028', '#945c34', '#c08848'];
    for (let y = y0; y <= by; y++) { const t = (y - y0) / (by - y0), e = w / 2 + Math.pow(t, 5) * 5 + (t < .2 ? (.2 - t) * 6 : 0); for (let x = Math.round(cx - e); x <= cx + e; x++) { const u = (x - cx) / e, n = hash(x, y >> 2, 71); let i = u < -.55 ? 2 : u < .1 ? 3 : u < .6 ? 2 : 1; if (n > .74) i = Math.max(1, i - 1); p.set(x, y, B[i]); } }
    for (const [d, a] of [[-1, 9], [1, 9], [-1, 5], [1, 4]]) { p.line(cx + d * 3, by - 4, cx + d * a, by, B[2], 2); p.set(cx + d * a, by, B[1]); } p.line(cx + 1, y0 + 9, cx - 1, y0 + 14, B[0]);
  }
  // copa de escamas con volumen: clara arriba a la izquierda, honda abajo a la derecha
  function modela(p, de, c, cx, cy, rx, ry) { const M = new Map(de.map((q, i) => [q, i + 1])); for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const i = M.get(p.get(x, y)); if (i === undefined) continue; const k = (x - cx) / rx * .55 + (y - cy) / ry * .85, d = k < -.52 ? 1 : k < .34 ? 0 : k < .74 ? -1 : -2; p.set(x, y, c[clamp(i + d, 0, 5)]); } }
  const arbolV = treeSprite; treeSprite = function (kind, sea, stage, fruit) {
    if (stage < 2) return arbolV(kind, sea, stage, fruit); const K = R6[kind] ? kind : 'oak';
    return memo(['arbol', K, sea, fruit ? 1 : 0].join(), () => {
      const c = R6[K][sea].map(C), W = 68, H = 88, p = new Pix(W, H), cx = 34, by = H - 3, nv = sea === 3;
      if (K === 'oak') { tronco(p, cx, 46, by, 9, nv); p.line(cx - 2, 56, cx - 12, 46, nv ? '#7c6474' : '#945c34', 3); p.line(cx + 2, 54, cx + 13, 45, nv ? '#54405c' : '#6a4028', 3); racimos(p, [[34, 25, 24, 20], [16, 38, 13, 12], [52, 38, 13, 12], [34, 45, 15, 11], [22, 19, 14, 12], [47, 21, 14, 12], [34, 11, 14, 9], [33, 31, 15, 11]], c, [34, 28, 30]); }
      else if (K === 'orangetree' || K === 'appletree') { tronco(p, cx, 54, by, 7, nv); racimos(p, [[34, 34, 26, 22], [20, 44, 14, 12], [48, 44, 14, 12], [23, 26, 15, 13], [46, 27, 14, 13], [34, 18, 15, 10], [34, 38, 15, 12]], c, [34, 34, 30], K === 'orangetree' ? 1 : 2); }
      else {
        const pine = K === 'pine', rp = [c[1], c[2], c[3], c[4]]; tronco(p, cx, pine ? 62 : 64, by, pine ? 7 : 9, nv); const q = new Pix(W, H);
        if (pine) crown(q, cx, 1, [[10, 8], [20, 13], [31, 18], [42, 22], [53, 26], [65, 29], [75, 28]], rp, { sharp: 1, amp: 4, sd: 4, lw: 5, droop: 9 }); else crown(q, cx, 8, ROWS.round, rp, { lw: 6, amp: 3, sd: 2 });
        modela(q, rp, c, cx, pine ? 44 : 40, 30, pine ? 42 : 33); if (pine && nv) for (let x = 0; x < W; x++) { let e = 0; for (let y = 0; y < H; y++) { const v = q.get(x, y); if (v && ++e < 5 && hash(x, 3, 9) > .3) q.set(x, y, '#ffffff'); } } p.blit(q, 0, 0);
      }
      if (fruit) { const f = { appletree: '#d83848', cherrytree: '#c41e40', orangetree: '#f48a24' }[K] || '#d33'; for (const [x, y] of [[18, 30], [34, 22], [49, 32], [22, 46], [36, 43], [49, 48]]) { const uno = (a, b, r) => { p.ell(a, b, r + 1, r + 1, c[0], 1); p.ell(a, b, r, r, f, 1); p.rect(a - 1, b + r - 1, 3, 1, sh(f, -.35)); p.set(a - 1, b - 1, '#ffe8d8'); }; if (K === 'cherrytree') { p.line(x - 2, y, x + 1, y - 4, c[0]); p.line(x + 3, y, x + 1, y - 4, c[0]); uno(x - 2, y + 2, 2); uno(x + 3, y + 3, 2); } else { uno(x, y, 3); p.line(x, y - 3, x + 2, y - 5, c[1]); p.set(x + 2, y - 4, c[5]); } } }
      return p.outline(mix(c[0], '#0a0814', .62)).cv();
    });
  };

  /* ---- suelo: praderas tejidas con briznas y borde de los caminos en sombra ---- */
  const TRAMA = ['..#...#.', '#.#..##.', '##...#..', '.#.o....', '...#..#o', '.#.##.#.', '.##..##.', '..#o....'];
  const chunkEs = chunkG; chunkG = function* (m, cx, cy) {
    const cv = yield* chunkEs(m, cx, cy); if (m.id !== 'valle') return cv; const zs = new Set(); let hay = 0; for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const x = cx * 16 + i, y = cy * 16 + j; if (m.in(x, y)) { zs.add(m.zone ? m.zone[m.i(x, y)] : 0); const t = m.gt(x, y); if (t === GR.GRASS || t === GR.DIRT) hay = 1; } } if (!hay) return cv;
    const M = new Map(), E = new Set(); for (const z of zs) { const q = z ? zPal(z) : PALS[G.sea], a = C(q.g2), b = C(q.g), t = C(q.tuft); M.set(a, [mix(a, t, .55), mix(a, b, .75)]); E.add(C(q.e1)); E.add(C(q.e2)); } const T = C('#e8ba82'), Ts = C('#cf9a68'), Tl = C('#f0c890'); yield;
    const g = cv.getContext('2d'), im = g.getImageData(0, 0, 256, 256), D = new Uint32Array(im.data.buffer), X0 = cx * 256, Y0 = cy * 256;
    for (let y = 0; y < 256; y++) { if (y % 32 === 0) yield; for (let x = 0; x < 256; x++) { const k = y * 256 + x, v = D[k], q = M.get(v); if (q) { const f = TRAMA[(y + Y0) & 7][(x + X0 + ((y + Y0) >> 3 & 1) * 4) & 7]; if (f !== '.') D[k] = f === '#' ? q[0] : q[1]; } else if (v === T) { let s = 0; for (let j = 1; j < 4 && y >= j; j++) if (E.has(D[k - j * 256])) { s = 1; break; } if (s) D[k] = Ts; else if (hash(x + X0, y + Y0, 811) > .994) D[k] = Tl; } } }
    // lo alto de los riscos es bosque cerrado: una masa de copas con sus bordes de hojas
    const Z = z => z ? zPal(z) : PALS[G.sea], F = (x, y) => noise(x / 64, y / 46, 831) * 3.2 + y / 58, DI = [0, 2, 3, 4, 4, 3, 2, 0];
    for (let ty = 0; ty < 16; ty++) for (let tx = 0; tx < 16; tx++) {
      const a = cx * 16 + tx, b = cy * 16 + ty; if (!m.in(a, b) || !m.hi[m.i(a, b)] || m.gt(a, b) !== GR.GRASS) continue; if (tx % 2 === 0) yield; const P0 = Z(m.zone ? m.zone[m.i(a, b)] : 0), H = C(P0.hi), H2 = mix(P0.hi, P0.g2, .38), L = C(P0.e1), O = C(P0.e2);
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const X = a * 16 + x, Y = b * 16 + y, k = (ty * 16 + y) * 256 + tx * 16 + x; if (D[k] !== H && D[k] !== C(P0.tuft)) continue; const u = X >> 3, X1 = u * 8 + 4, d = DI[X & 7], y1 = Y - d, q = Math.floor(F(X1, y1)), r = Math.floor(F(X1, y1 + 1)), s = Math.floor(F(X1, y1 + 5)), t = Math.floor(F(X1, y1 - 7)), h = hash(X >> 4, Y >> 4, 833), hx = X & 15, hy = Y & 15; let v = H; if (q !== r) v = O; else if (q !== s) v = L; else if (q !== t) v = mix(H, L, .5); else if (h > .8 && hy > 4 && hy < 9 && Math.abs(hx - 7) === hy - 4) v = L; else if (h < .12 && hy > 5 && hy < 8 && hx > 4 && hx < 9) v = H2; D[k] = v; }
    }
    g.putImageData(im, 0, 0); return cv;
  };

  /* ---- matas de hierba alta, con flores, que se mecen y se apartan ---- */
  const MATA = [[0, 6, 0], [2, 9, 1], [3, 7, 2], [5, 11, 1], [6, 8, 0], [8, 10, 2], [9, 7, 1], [11, 11, 0], [12, 8, 2], [14, 9, 1], [15, 6, 0]], FLO = [['#f4a0bc', '#fff0f0'], ['#fff4f8', '#f4c84c'], ['#f0d05c', '#fff8d0'], null];
  LUX.mata = (v, d, k, P0) => memo('mata' + [v, d, k].join(), () => {
    const p = new Pix(24, 18), a = C(P0.e1), b = mix(P0.e1, P0.tuft, .6), c = mix(P0.tuft, P0.g, .45), e = mix(P0.g, '#f8f4a0', .42); for (const [x, h, t] of MATA) { const H = h + (hash(x, v, 821) * 4 | 0); for (let j = 0; j < H; j++) { const X1 = 4 + x + Math.round(d * Math.pow(j / 10, 1.7)); p.set(X1, 16 - j, j < 2 ? a : j < H * .55 ? b : j < H - 2 ? c : e); if (j < H - 3) p.set(X1 + 1, 16 - j, j < H * .4 ? a : b); } }
    p.outline(C(P0.e2)); const f = FLO[v & 3]; if (f) for (const [x, y] of [[2, 6], [7, 9], [11, 4], [16, 7]]) if (hash(x, v, 822) > .3) { const X1 = 3 + x + Math.round(d * .8), Y1 = y + 2; p.rect(X1 - 1, Y1 - 1, 3, 3, f[0]); p.set(X1 + 1, Y1 + 1, sh(f[0], -.25)); p.set(X1, Y1, f[1]); } return p.cv();
  });

  /* ---- las propiedades en venta se enseñan amuebladas ---- */
  for (const id in VACIAS) VACIAS[id].sin = VACIAS[id].con; amuebla(0);
  // detalles que terminan de vestirlas: plantas, lámparas, libros y alfombras de flor, sin cerrar ningún paso
  const DET = [['pstand'], ['flamp'], ['pilal'], ['ptree', '#f0a0b8'], ['basket'], ['pstand'], ['globe'], ['plant'], ['cojin', '#7ed0b4'], ['vase'], ['ptree', '#e8c04c'], ['pilal']], FLOR = ['#fbdfe6', '#e4d8f8', '#fff0b8', '#d4f0e0'];
  const alcanza = m => { const s = m.warps[0], q = [], v = new Set(); for (const w of m.warps) for (const [a, b] of [[0, -1], [0, 1]]) if (!m.solid(w.x + a, w.y + b)) { q.push([w.x + a, w.y + b]); v.add(m.i(w.x + a, w.y + b)); break; } while (q.length) { const [x, y] = q.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = m.i(x + a, y + b); if (y + b > 2 && y + b < m.h - 2 && x + a > 0 && x + a < m.w - 1 && !v.has(k) && !m.solid(x + a, y + b)) { v.add(k); q.push([x + a, y + b]); } } } return v.size; };
  function viste(m, id) {
    const n = [...id].reduce((a, c) => a * 7 + c.charCodeAt(0) & 1023, 3), S = [], libre = (x, y, w = 1, h = 1) => m.free(x, y, w, h) && !m.warps.some(q => Math.abs(q.x - x) < 3 && Math.abs(q.y - y) < 3), alf = (x, y) => m.objs.some(o => { const [w, h] = footOf(o); return FLAT.has(o.t) && x >= o.x && y >= o.y && x < o.x + w && y < o.y + h; });
    for (let y = 3; y < m.h - 2; y++) for (let x = 1; x < m.w - 1; x++) if (x === 1 || x === m.w - 2 || y === m.h - 3 || y === 3) S.push([hash(x, y, n), x, y]); S.sort((a, b) => a[0] - b[0]); let k = 0, tot = alcanza(m); const P0 = [];
    for (const [, x, y] of S) { if (k >= 8) break; if (!libre(x, y) || P0.some(q => Math.abs(q[0] - x) + Math.abs(q[1] - y) < 3)) continue; const [t, c] = DET[(k + n) % DET.length], o = { t, x, y, ...(c ? { c } : {}) }; if (!OS[t] || footOf(o)[0] * footOf(o)[1] > 1) { k++; continue; } m.add(o); const a = alcanza(m); if (a < tot - 1) { m.del(o); continue; } tot = a; P0.push([x, y]); k++; }
    let f = 0; for (let y = 6; y < m.h - 5 && f < 2; y++) for (let x = 2; x < m.w - 4 && f < 2; x++) { let ok = 1; for (let j = 0; j < 3 && ok; j++) for (let i = 0; i < 3 && ok; i++) if (!m.free(x + i, y + j) || alf(x + i, y + j)) ok = 0; if (ok) { m.add({ t: 'frug', x, y, over: 1, w: 3, h: 3, c: FLOR[(n + f) % 4] }); f++; } }
  }
  const hazEs = haz; haz = function (id, sal) { const m = hazEs(id, sal); if (/^vc_/.test(id)) viste(m, id); return m; };
  // casas compradas cuando se entregaban vacías: se amueblan una sola vez, y solo si dentro no hay nada del jugador
  const ESTRUC = new Set(['chest', 'escsu', 'escba', 'tabiq']), marca = () => { const p = P(); if (p) for (const q of CASAS) p.fl['am_' + q.id] = 1; };
  const newEs = newGame; newGame = function (...a) { const r = newEs(...a); marca(); return r; };
  const loadEs = load; load = function () {
    const r = loadEs.apply(this, arguments), p = r && P(); if (!p || !G.maps) return r;
    for (const q of CASAS) { if (!miCasa(q) || p.fl['am_' + q.id]) continue; const ids = ['vc_' + q.id, 'vc_' + q.id + '_2'].filter(i => G.maps[i]); if (ids.some(i => G.maps[i].objs.some(o => !o.over && !ESTRUC.has(o.t)))) continue;
      for (const id of ids) { const v = G.maps[id], n = haz(id, v.warps.find(w => w.to === 'valle')), a = v.objs.filter(o => o.t === 'chest'), b = n.objs.find(o => o.t === 'chest'); suyaE(n); if (a[0] && b) b.inv = a[0].inv; for (const c of a.slice(b ? 1 : 0)) { const h = hueco(n, c.x, c.y); if (h) n.add({ ...c, x: h[0], y: h[1] }); else for (const s of c.inv || []) if (s) give(s.id, s.n || 1); } G.maps[id] = n; if (G.map && G.map.id === id) { G.map = n; if (n.solid(p.x >> 4, p.y >> 4)) { const h = hueco(n, p.x >> 4, p.y >> 4); if (h) { p.x = h[0] * 16 + 8; p.y = h[1] * 16 + 12; } } } } }
    marca(); return r;
  };
}