'use strict';
/* ===== Suelos: la lava se funde con la ceniza y los escalones son de piedra con pretil ===== */
ZCL[2] = ['#c0cce2', '#aebcd6', '#93a4c6', '#7f90b4', '#a2b2ce', '#b4c2da', '#8a9bbe', '#7485aa'].map(C);
ZCL[5] = ['#66565f', '#5a4c55', '#4a3d47', '#3e323c', '#54464f', '#5f505a', '#453943', '#382d36'].map(C);
ZCL[8] = ['#837d98', '#756f8a', '#625c78', '#524c66', '#6b6580', '#7b7590', '#5a5470', '#4a455e'].map(C);
ZCL[6] = ['#8a8a68', '#7c7c5e', '#686c50', '#565a44', '#74765a', '#828462', '#5e624a', '#4c503e'].map(C);

/* piedra para los puentes que cruzan lava: se cambia la madera mientras se pinta */
const PIED = { l: '#b4a8b4', a: '#8c808e', d: '#5e5462', hi: '#d8ccd6' };
const conPiedra = f => { const b = { ...BAR }, h = HW.hi; BAR.l = PIED.l; BAR.a = PIED.a; BAR.d = PIED.d; HW.hi = PIED.hi; try { return f(); } finally { Object.assign(BAR, b); HW.hi = h; } };

const chunkSu = chunkG; chunkG = function* (m, cx, cy) {
  const cv = yield* chunkSu(m, cx, cy); if (m.id !== 'valle') return cv; const { LAVA, BRIDGE, STAIR, GRASS, DIRT } = GR, X0 = cx * 16, Y0 = cy * 16; let lava = 0, esc = 0;
  for (let y = Y0 - 2; y < Y0 + 18; y++) for (let x = X0 - 2; x < X0 + 18; x++) { const g = m.gt(x, y); if (g === LAVA) lava = 1; else if (g === STAIR) esc = 1; } if (!lava && !esc) return cv;
  const p = new Pix(256, 256);
  if (lava) {
    const es = new Map(), L = (x, y) => { const k = y * 1024 + x; let v = es.get(k); if (v === undefined) { const g = m.gt(x, y); v = g === LAVA ? 1 : g === BRIDGE && [[1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2]].some(([a, b]) => m.gt(x + a, y + b) === LAVA) ? 1 : 0; es.set(k, v); } return v; };
    const cz = zPal(5), cen = cz.g, cen2 = sh(cz.g, -.2), cen3 = sh(cz.g, -.42), cos = C('#2a1016'), T0 = ['#d83a1a', '#f0561c', '#ff7a22', '#ff9c2c', '#ffbe3e'].map(C), bor = C('#ffd85a'), cla = C('#fff0a0'), bra = C('#a83420');
    for (let ty = Y0; ty < Y0 + 16; ty++) for (let tx = X0; tx < X0 + 16; tx++) {
      let n = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) n += L(tx + i, ty + j); if (!n) continue; if (tx % 2 === 0) yield; const g = m.gt(tx, ty), hi = m.hi[m.i(tx, ty)]; if (hi || ![LAVA, BRIDGE, GRASS, DIRT].includes(g)) continue; const era = g === LAVA || g === BRIDGE;
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
        const X = tx * 16 + x, Y = ty * 16 + y, u = (X - 7.5) / 16, v = (Y - 7.5) / 16, a = Math.floor(u), b = Math.floor(v), q = u - a, w = v - b, f = (L(a, b) * (1 - q) + L(a + 1, b) * q) * (1 - w) + (L(a, b + 1) * (1 - q) + L(a + 1, b + 1) * q) * w + (noise(X / 8, Y / 8, 91) - .5) * .5 + (noise(X / 3, Y / 3, 92) - .5) * .12; let c;
        if (f > .44) { // cauce: más claro hacia el centro, con vetas que siguen la corriente
          if (f < .5) c = bor; else { const e = noise(X / 19 + noise(X / 9, Y / 9, 93) * 1.2, Y / 8, 94), k = clamp((f - .5) * 2.2 + (e - .5) * 4.4 + 1.2, 0, 4); c = T0[Math.floor(k)]; if (f < .56) c = T0[Math.min(4, Math.floor(k) + 1)]; if (e > .74 && hash(X >> 1, Y, 95) > .6) c = cla; }
        } else if (f > .37) c = hash(X >> 1, Y >> 1, 96) > .86 ? bra : cos; else if (f > .27) c = (X + Y) & 1 || f > .32 ? cen3 : cen2; else if (f > .17) c = (X + Y) & 1 ? cen2 : era ? cen : 0; else c = era ? cen : 0;
        if (c) p.set(X - X0 * 16, Y - Y0 * 16, c);
      }
    }
  }
  if (esc) for (let ty = Y0 - 1; ty < Y0 + 16; ty++) for (let tx = X0; tx < X0 + 16; tx++) {
    if (m.gt(tx, ty) !== STAIR) continue; const S = (a, b) => m.gt(tx + a, ty + b) === STAIR, l = !S(-1, 0), r = !S(1, 0), u = !S(0, -1), d = !S(0, 1), z = m.zone[m.i(tx, ty)], K = z === 5 ? ['#8c7e88', '#75676f', '#5c5058', '#40363e'] : z === 2 ? ['#f4f8ff', '#ccd8ea', '#a4b4d0', '#6c7c9e'] : ['#efe6e0', '#cfc4c4', '#aa9ea4', '#756a78'], at = (x, y, c) => p.set((tx - X0) * 16 + x, (ty - Y0) * 16 + y, c);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const X = tx * 16 + x, q = y & 7, n = hash(X / 9 | 0, ty * 2 + (y >> 3), 97); let c = q === 0 ? K[0] : q < 5 ? K[1] : q === 5 ? K[2] : K[3]; if (q > 0 && q < 5 && (X + (y >> 3) * 5) % 13 === 0) c = K[2]; else if (q > 0 && q < 5 && n > .8) c = sh(K[1], -.07);
      if (z === 2 && q < 3 && hash(X >> 1, ty * 16 + y >> 1, 98) > .74) c = '#ffffff'; const e = l && x < 5 ? x : r && x > 10 ? 15 - x : -1; if (e >= 0) c = e === 0 || e === 4 ? INK : e === 1 ? K[0] : (ty * 16 + y) % 8 === 7 ? K[3] : K[1]; if (e < 0 && u && y < 2) c = K[0]; at(x, y, c); }
    if (d) for (let y = 16; y < 20; y++) for (let x = 0; x < 16; x++) at(x, y, y === 16 ? INK : AL('#2a2038', y < 18 ? 90 : 45));
  }
  cv.getContext('2d').drawImage(p.cv(), 0, 0); return cv;
};
