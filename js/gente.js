/* ===== Gente: proporciones adultas, rasgos, pelo por mechones, ropa según el oficio y retratos ===== */
let retrato; // busto de 46×50 para los diálogos
{
  // peto · chaleco · delantal · vestido · abrigo · jersey · túnica
  const OFICIO = { brisa: 'delantal', tobias: 'delantal', lavanda: 'abrigo', nilo: 'jersey', mora: 'vestido', olmo: 'chaleco', vera: 'tunica', pip: 'peto', casilda: 'vestido', bruno: 'delantal', indigo: 'abrigo', zoe: 'chaleco', roque: 'abrigo', nieves: 'jersey', grisu: 'peto', remedios: 'vestido', pia: 'vestido', fermin: 'chaleco', berta: 'peto', octavio: 'abrigo', amadeo: 'chaleco', candela: 'vestido', nuno: 'peto', jacinta: 'vestido', eloy: 'jersey', martina: 'tunica', simon: 'chaleco' };
  for (const k in OFICIO) if (NPCS[k]) NPCS[k].look.fit = OFICIO[k];
  const suma = s => { let n = 7; for (const c of String(s)) n = (n * 31 + c.charCodeAt(0)) >>> 0; return n; }, IRIS = ['#4a2c24', '#2c4a7a', '#2c5a44', '#5a3a1c', '#4a3a6a'];

  retrato = L => memo(['ret', L.hair, L.hs, L.shirt, L.pants, L.skin, L.hat, L.beard, L.kid, L.fit].join(), () => {
    const W = 46, H = 50, F = new Pix(W, H), n = suma(L.hair + L.shirt + L.hs), sk = C(SKIN[L.skin || 0]), s1 = mix(sk, '#a03c4c', .2), s2 = mix(sk, '#7a2c50', .4), sl = sh(sk, .22), hr = C(L.hair), hl = mix(hr, '#fff0d0', .3), hx = mix(hr, '#fff8e0', .5), hd = mix(hr, '#2a1440', .3), hk = mix(hr, '#1a0c28', .55), st = C(L.shirt), sD = mix(st, '#3a2c60', .28), sK = mix(st, '#2a1c48', .5), sL = mix(st, '#fff4dc', .28), lino = C('#f2e8d8'), liD = C('#c4b4b4'), oro = C('#e4b04c'), fit = L.fit || ['chaleco', 'jersey', 'abrigo', 'peto'][n % 4], iris = C(IRIS[n % 5]), kid = L.kid ? 1 : 0, cy = 22 + kid * 2, rx = L.beard ? 11 : 10.2, ry = kid ? 11 : 12.4, LARGO = L.hs === 'long', calvo = L.hat && L.hat !== 'bow' && L.hat !== 'crown', cH = L.hat === 'hood' ? mix(L.shirt, '#28304c', .55) : L.hat === 'cap' ? mix(L.pants, L.shirt, .4) : L.hat === 'witch' ? mix(L.shirt, '#2a1c4a', .35) : C('#d8a850');
    const capa = f => { const q = new Pix(W, H); f(q); q.outline('#20141f'); F.blit(q, 0, 0); }, mecha = (x, y) => { const k = Math.sin(x * 1.7 + y * .12) + Math.sin(x * .8 + 2) * .6; return k > .9 ? hl : k < -.85 ? hd : hr; };
    // melena o recogido por detrás
    capa(q => {
      if (LARGO) for (let y = 12; y < 46; y++) { const w = 14 + Math.min(3, (y - 12) * .14); for (let x = Math.round(23 - w); x <= 23 + w; x++) if (y < 44 || (x * 3) % 7 > 2) q.set(x, y, x > 30 ? hk : sh(mecha(x, y), -.18)); }
      if (L.hs === 'curly') for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, x = 23 + Math.cos(a) * 14, y = 19 + Math.sin(a) * 15; if (calvo && y < 14) continue; q.ell(x, y, 5, 5, x > 26 ? hd : hr); q.ell(x - 1, y - 1, 2, 2, hl); q.set(Math.round(x + 2), Math.round(y + 2), hk); }
      if (L.hs === 'bun' && !calvo) { q.ell(23, 5, 7, 5, hr); q.ell(21, 3.5, 3, 1.5, hl); q.line(18, 7, 27, 8, hk); }
      if (L.hs === 'twin') for (const s of [-1, 1]) for (let y = 20; y < 46; y++) { const w = y > 42 ? 2 : 4, x = 23 + s * (14 + (y - 20) * .08); for (let i = -w; i <= w; i++) q.set(Math.round(x + i), y, y === 41 || y === 40 ? '#c83a4c' : (y + Math.abs(i)) % 6 < 1 ? hk : (y + Math.abs(i)) % 6 < 3 ? hl : s > 0 ? hd : hr); }
      if (L.hat === 'hood') { q.ell(23, 23, 17, 21, cH); q.ell(23, 24, 13, 17, sh(cH, -.45)); }
    });
    // busto y ropa
    capa(q => {
      const an = kid ? 13 : 18; for (let y = 36; y < H; y++) { const w = Math.min(an, 8 + (y - 36) * 2.4); for (let x = Math.round(23 - w); x <= 23 + w; x++) { const u = (x - 23) / w; q.set(x, y, u > .55 ? sD : u < -.6 ? sL : (x + (y >> 2)) % 9 === 0 ? sh(st, -.08) : st); } }
      for (let y = 32; y < 41; y++) { const w = 5 - Math.max(0, y - 37); for (let x = 23 - w; x <= 23 + w; x++) q.set(x, y, y < 37 ? s2 : x > 25 ? s1 : sk); }
      const V = (c, d, k) => { for (let y = 38; y < H; y++) { const w = k === 2 ? 5 : Math.round((y - 36) * .55); for (let x = 23 - w; x <= 23 + w; x++) if (!(y < 41 && Math.abs(x - 23) < 41 - y)) q.set(x, y, x > 24 ? d : c); } };
      if (fit === 'abrigo') { V(lino, liD); for (let y = 37; y < H; y++) { const w = Math.round((y - 36) * .55); q.rect(23 - w - 3, y, 3, 1, sL); q.rect(23 + w + 1, y, 3, 1, sK); } q.rect(23, 42, 1, 8, liD); q.set(24, 44, oro); q.set(24, 48, oro); }
      else if (fit === 'chaleco') { for (let y = 38; y < H; y++) for (let x = 0; x < W; x++) if (q.get(x, y) && y > 37) { const d = Math.abs(x - 23); if (d > 13) q.set(x, y, x > 23 ? liD : lino); else if (d < 3 + (H - y) * .28 && y > 39) q.set(x, y, x > 24 ? liD : lino); } q.poly([[17, 38], [23, 43], [20, 46]], '#fffaf0'); q.poly([[29, 38], [23, 43], [26, 46]], lino); q.rect(22, 43, 3, 3, L.pants); q.rect(22, 46, 2, 4, L.pants); }
      else if (fit === 'delantal' || fit === 'peto') { const c = fit === 'peto' ? C(L.pants) : L.beard ? C('#8a5c40') : lino, d = sh(c, -.24); q.rect(14, 44, 18, 6, c); q.rect(28, 44, 4, 6, d); q.rect(14, 44, 18, 1, sh(c, .25)); q.rect(14, 38, 3, 6, c); q.rect(29, 38, 3, 6, d); if (fit === 'peto') { q.rect(14, 43, 3, 2, oro); q.rect(29, 43, 3, 2, oro); } }
      else if (fit === 'vestido') { q.poly([[13, 38], [22, 41], [18, 46]], lino); q.poly([[33, 38], [24, 41], [28, 46]], liD); q.ell(23, 42, 2, 2, oro); q.set(22, 41, '#fff4c0'); for (let y = 45; y < H; y += 2) q.set(23, y, sK); }
      else if (fit === 'tunica') { for (let y = 37; y < H; y++) { const w = Math.round((y - 34) * .7); q.rect(23 - w - 2, y, 2, 1, oro); q.rect(23 + w + 1, y, 2, 1, sh(oro, -.25)); } q.rect(20, 42, 7, 8, L.pants); q.ell(23, 42, 2, 2, '#8ae0d8'); }
      else { q.rect(15, 36, 17, 4, sL); q.rect(15, 39, 17, 1, sD); q.rect(27, 36, 5, 3, st); for (let x = 16; x < 32; x += 3) q.rect(x, 36, 1, 3, sD); for (let x = 10; x < 38; x += 4) { q.set(x, 45, sL); q.set(x + 1, 46, sL); q.set(x + 2, 45, sL); } }
    });
    // cara
    capa(q => {
      for (const s of [-1, 1]) q.ell(23 + s * (rx + .5), cy + 2, 2, 3, s > 0 ? s2 : s1);
      for (let y = Math.floor(cy - ry); y <= cy + ry; y++) { const v = (y - cy) / ry, w = rx * (v < .1 ? Math.sqrt(1 - Math.min(1, v * v)) : Math.pow(1 - Math.pow(v, L.beard ? 3 : 2.3), .62)); for (let x = Math.ceil(23 - w); x <= 23 + w; x++) { const u = (x - 23) / rx; q.set(x, y, u > .72 || v > .88 ? s2 : u > .48 || v > .74 ? s1 : u < -.55 && v < .4 ? sl : sk); } }
      const ey = cy + 1; for (const s of [0, 1]) {
        const x = s ? 26 : 15, m = kid ? 1 : 0; q.rect(x, ey - 6 + (L.beard ? 1 : 0), 5, 1, hk); q.rect(x + (s ? 0 : 1), ey - 5 + (L.beard ? 1 : 0), 4, 1, L.beard ? hk : hd); q.rect(x, ey - 2, 5, 1, '#2a1824'); q.set(s ? x + 5 : x - 1, ey - 1, '#2a1824'); q.rect(x, ey - 1, 5, 3 + m, '#fdf4ee'); q.rect(x, ey - 1, 5, 1, '#c8b4c0'); q.rect(x + 1, ey - 1, 3, 3 + m, iris); q.rect(x + 2, ey, 1, 2, '#1a1020'); q.set(x + 1, ey - 1, '#ffffff'); q.set(x + 3, ey + 1 + m, sh(iris, .4)); q.rect(x + 1, ey + 2 + m, 3, 1, s1);
        q.rect(x + (s ? 1 : 0), ey + 5, 4, 2, mix(sk, '#f0604c', .22));
      }
      q.rect(22, cy + 4, 1, 2, sl); q.rect(24, cy + 3, 1, 3, s1); q.rect(22, cy + 6, 3, 1, s2); const by = cy + 9; q.rect(20, by, 6, 1, mix(sk, '#7a1c34', .62)); q.set(19, by - 1, s2); q.set(26, by - 1, s2); q.rect(21, by + 1, 4, 1, mix(sk, '#d85a5c', .4)); q.rect(21, by + 3, 4, 1, s1);
      if (L.beard) { for (let y = Math.round(cy + 3); y <= cy + ry + 2; y++) for (let x = 11; x < 36; x++) { const u = Math.abs(x - 23), v = y - cy; if (!(q.get(x, y) || y > cy + ry - 3 && u < 8 - (y - cy - ry + 3))) continue; if (v < 7 ? u > rx - 2.6 : !(u < 3.4 && (v === 9 || v === 10))) q.set(x, y, (x * 3 + y * 5) % 7 < 1 ? hd : x > 28 ? hd : (x + y * 2) % 9 < 1 ? hl : hr); } q.rect(20, by, 6, 1, mix(sk, '#7a1c34', .62)); }
    });
    // flequillo y mechones de delante
    const T0 = Math.round(cy - ry - 3), FL = { short: x => 6 + (x < 18 ? 3 - (x - 12) * .2 : x < 28 ? -((x - 18) * .3) + 2 : (x - 28) * .9), long: x => 4 + Math.abs(x - 23) * .75, bun: x => 3.2 + Math.pow(Math.abs(x - 23) / 5, 2), twin: x => 7.5 + (x % 5 === 0 ? -2 : 0) - (Math.abs(x - 23) < 2 ? 2 : 0) + (Math.abs(x - 23) > 8 ? 3 : 0), spiky: x => 5 + ((x * 3) % 7) * .75, curly: x => 6 + Math.sin(x * 1.3) * 2 + (Math.abs(x - 23) > 8 ? 4 : 0) }[L.hs] || (x => 6);
    capa(q => {
      for (let x = 11; x <= 35; x++) { const u = (x - 23) / 12.6, a = T0 + Math.round((1 - Math.sqrt(1 - u * u)) * 11), b = T0 + 3 + FL(x) + Math.abs(u) * 2; for (let y = a; y <= Math.max(b, a + 2); y++) { const br = y - a; q.set(x, y, y > b - 1 ? hk : x > 31 ? hd : br > 2 && br < 5 && Math.abs(Math.sin(x * .9)) > .35 && x < 29 ? (x < 22 ? hx : hl) : mecha(x, y)); } }
      if (LARGO) for (const s of [-1, 1]) for (let y = T0 + 8; y < 45; y++) { const x0 = 23 + s * (11 + (y > 30 ? 1 : 0)); for (let i = -2; i <= 2 - (y > 41 ? 2 : 0); i++) q.set(x0 + i * s, y, i === -2 ? hk : s > 0 ? (i ? hd : hr) : mecha(x0 + i, y)); }
      else if (L.hs === 'short' || L.hs === 'spiky') for (const s of [-1, 1]) q.rect(s < 0 ? 11 : 33, T0 + 8, 2, 8, s < 0 ? hr : hd);
      if (L.hs === 'spiky' && !calvo) for (const [x, h, z] of [[13, 5, -3], [18, 7, -2], [23, 8, 1], [28, 6, 3], [32, 4, 4]]) q.poly([[x - 3, T0 + 6], [x + z, T0 + 3 - h], [x + 4, T0 + 5]], x > 26 ? hd : x > 20 ? hr : hl);
    });
    // tocado
    if (L.hat) capa(q => {
      const y = T0 + 6, c = cH, d = sh(c, -.26), l = sh(c, .24);
      if (L.hat === 'straw' || L.hat === 'witch') { if (L.hat === 'witch') { q.poly([[11, y], [20, y - 11], [35, y]], c); q.poly([[20, y - 11], [35, y], [28, y]], d); q.poly([[8, y - 9], [21, y - 12], [17, y - 6]], l); } else { q.ell(23, y - 3, 12, 7, c); q.rect(30, y - 6, 5, 7, d); q.ell(20, y - 7, 6, 2, l); for (let i = 12; i < 34; i += 3) q.set(i, y - 5 + (i & 2), d); } q.rect(11, y - 3, 25, 3, L.hat === 'witch' ? '#c89838' : '#3c4c70'); q.ell(23, y + 1, 22, 3, c); q.ell(23, y + 2.4, 20, 1.6, d); q.rect(6, y - 1, 26, 1, l); }
      else if (L.hat === 'cap') { q.ell(23, y - 2, 13, 7, c); q.ell(20, y - 5, 7, 2, l); q.rect(32, y - 5, 4, 6, d); q.ell(23, y + 3, 13, 2.4, d); q.rect(12, y + 1, 22, 1, l); q.rect(22, y - 3, 3, 3, oro); }
      else if (L.hat === 'hood') { for (let x = 7; x < 40; x++) { const u = (x - 23) / 17, a = Math.round(20 - 17 * Math.sqrt(Math.max(0, 1 - u * u))); q.rect(x, a, 1, Math.abs(u) > .66 ? 26 : 5, x > 31 ? d : x < 14 ? l : c); } }
      else if (L.hat === 'bow') { q.poly([[33, y - 4], [27, y - 10], [27, y]], '#c83a4c'); q.poly([[33, y - 4], [41, y - 9], [40, y + 1]], '#a02c44'); q.rect(31, y - 6, 4, 4, '#e86874'); }
      else if (L.hat === 'crown') { q.rect(12, y - 5, 23, 5, '#e8b840'); for (const x of [12, 17, 22, 27, 32]) q.poly([[x - 1, y - 5], [x + 1, y - 10], [x + 3, y - 5]], '#ffd860'); q.rect(12, y - 1, 23, 1, '#a87828'); q.rect(22, y - 4, 3, 3, '#c83a4c'); }
      else if (L.hat === 'frog') { q.ell(23, y - 2, 13, 7, '#58a85c'); q.ell(20, y - 5, 6, 2, '#88cc80'); for (const x of [15, 31]) { q.ell(x, y - 8, 4, 4, '#58a85c'); q.ell(x, y - 8, 2, 2, '#1a1020'); q.set(x - 1, y - 9, '#ffffff'); } }
    });
    return F.cv();
  });

  charSprite = function (L, dir, fr) { // 0 abajo · 1 arriba · 2 derecha · 3 izquierda
    return memo(['ch4', L.hair, L.hs, L.shirt, L.pants, L.skin, L.hat, L.beard, L.kid, L.fit, dir, fr].join(), () => {
      const p = new Pix(26, 34), R = (x, y, w, h, c) => p.rect(x, y, w, h, c), S = (x, y, c) => p.set(x, y, c), lado = dir > 1, esp = dir === 1, k = L.kid ? 4 : 0, hy = 5 + k + (fr & 1), by = hy + 11, n = suma(L.hair + L.shirt + L.hs);
      const sk = C(SKIN[L.skin || 0]), sd = mix(sk, '#a03c4c', .3), sl = sh(sk, .12), hr = C(L.hair), hl = mix(hr, '#fff0d0', .3), hd = mix(hr, '#2a1440', .32), hk = mix(hr, '#1a0c28', .58), st = C(L.shirt), sD = mix(st, '#3a2c60', .3), sL = mix(st, '#fff4dc', .28), pt = C(L.pants), pD = mix(pt, '#1c1438', .35), pL = mix(pt, '#fff0d8', .2), cu = C('#6e4432'), cD = C('#472a28'), cL = C('#9a6644'), oro = '#e4b04c', lino = C('#f2e8d8'), liD = C('#c8b8b4'), iris = IRIS[n % 5], fit = L.fit || ['chaleco', 'jersey', 'abrigo', 'peto'][n % 4], larga = fit === 'vestido' || fit === 'tunica', w4 = [0, 1, 0, -1][fr];
      // piernas
      const pierna = (x, up, os) => { const y = by + 6, f = 28 - up; if (f > y) { R(x, y, 3, f - y, os ? pD : pt); if (!os) R(x, y, 1, f - y, pL); R(x + 2, y, 1, f - y, pD); } R(x, f, 3, 3, os ? cD : cu); if (!os) { R(x, f, 3, 1, cL); S(x, f + 1, cL); } R(x, f + 3, 3, 1, cD); if (lado) S(x + 3, f + 3, cD), S(x + 3, f + 2, os ? cD : cu); };
      if (lado) { const s = [0, 3, 0, -3][fr]; pierna(11 - s, s < 0 ? 1 : 0, 1); pierna(10 + s, s < 0 ? 1 : 0); } else { pierna(9, fr === 1 ? 2 : 0, fr === 1); pierna(14, fr === 3 ? 2 : 0, fr === 3); R(12, by + 6, 2, 1, pD); }
      // melena por detrás del cuerpo
      if (L.hs === 'long' && !esp) { if (lado) { R(6, hy + 4, 5, 12, hd); R(6, hy + 5, 1, 10, hr); R(7, hy + 16, 3, 1, hk); } else R(8, hy + 5, 10, 11, hk); }
      // torso
      const a = lado ? 9 : 9, w = lado ? 7 : 8, fal = (c, d, l, h, ab) => { for (let j = 0; j < h; j++) { const e = Math.min(ab, Math.floor((j + 1) * ab / h + .3)); R(a - e, by + 5 + j, w + e * 2, 1, c); S(a - e, by + 5 + j, l); R(a + w + e - 2, by + 5 + j, 2, 1, d); S(a + 2 - (e >> 1), by + 5 + j, j > 1 ? d : c); S(a + 5, by + 5 + j, j > 0 ? d : c); } R(a - ab, by + 4 + h, w + ab * 2, 1, d); };
      const pecho = (c, d, l) => { R(a, by, w, 6, c); R(a, by, 1, 5, l); R(a + w - 2, by + 1, 2, 5, d); R(a + 1, by, w - 3, 1, l); };
      const cinto = () => { R(a, by + 5, w, 1, cD); if (!esp) S(lado ? 14 : 12, by + 5, oro); if (!esp && !lado) S(13, by + 5, oro); };
      if (fit === 'chaleco') { pecho(lino, liD, C('#fffaf0')); const v = mix(st, '#3a2434', .12), q = sh(v, .2), z = sD; if (esp) { R(a, by, w, 5, v); R(a, by, 1, 5, q); R(12, by + 1, 1, 4, z); } else if (lado) { R(9, by, 5, 5, v); R(9, by, 1, 5, q); R(13, by + 1, 1, 4, z); } else { R(9, by, 2, 5, v); R(9, by, 1, 5, q); R(15, by, 2, 5, z); S(11, by + 1, v); S(14, by + 1, z); S(11, by + 4, v); S(14, by + 4, z); S(12, by + 2, liD); S(12, by + 4, liD); } cinto(); }
      else if (fit === 'peto') { pecho(st, sD, sL); R(a, by + 3, w, 3, pt); R(a, by + 3, 1, 3, pL); R(a + w - 1, by + 3, 1, 3, pD); if (lado) { R(12, by, 1, 3, pD); R(13, by + 2, 3, 2, pt); } else { R(10, by, 1, 3, pt); R(15, by, 1, 3, pD); if (!esp) { R(10, by + 2, 6, 2, pt); R(11, by + 2, 4, 1, pL); R(11, by + 4, 4, 1, pD); S(10, by + 2, oro); S(15, by + 2, oro); } } }
      else if (fit === 'delantal') { pecho(st, sD, sL); const d = L.beard ? C('#8a5c40') : lino, e = L.beard ? C('#5c3a30') : liD; if (esp) { R(a, by + 4, w, 1, e); R(11, by + 5, 1, 3, d); R(14, by + 5, 1, 3, e); S(12, by + 4, d); } else if (lado) { R(12, by + 1, 4, 8, d); R(12, by + 1, 1, 8, e); R(9, by + 4, 4, 1, e); } else { R(10, by + 1, 6, 9, d); R(15, by + 1, 1, 9, e); R(10, by + 4, 6, 1, e); R(11, by + 6, 4, 1, e); S(10, by, e); S(15, by, e); R(10, by + 9, 6, 1, e); } }
      else if (fit === 'vestido') { pecho(st, sD, sL); fal(st, sD, sL, 7, 2); R(a, by + 4, w, 1, pt); if (!esp) { const c = lino; if (lado) { R(13, by, 3, 1, c); } else { R(10, by, 2, 1, c); R(14, by, 2, 1, liD); R(12, by + 1, 1, 3, sD); } } R(a - 2, by + 10, w + 4, 1, mix(st, '#fff4dc', .45)); }
      else if (fit === 'abrigo') { pecho(st, sD, sL); if (esp) { fal(st, sD, sL, 5, 1); R(12, by + 4, 1, 6, sD); R(a, by + 4, w, 1, sD); } else if (lado) { R(8, by + 5, 6, 5, st); R(8, by + 5, 1, 5, sL); R(13, by + 1, 1, 9, sD); R(14, by, 2, 5, lino); } else { R(12, by, 2, 6, lino); S(12, by + 2, liD); S(12, by + 4, liD); R(8, by + 5, 4, 5, st); R(8, by + 5, 1, 5, sL); R(14, by + 5, 4, 5, sD); R(11, by, 1, 10, sL); R(14, by, 1, 10, mix(sD, '#1a1030', .25)); S(10, by + 4, oro); S(15, by + 4, oro); } }
      else if (fit === 'tunica') { pecho(st, sD, sL); fal(st, sD, sL, 10, 2); R(a, by + 4, w, 1, oro); if (!esp && !lado) { R(12, by, 2, 3, pt); S(12, by + 5, oro); S(12, by + 6, oro); } R(a - 2, by + 13, w + 4, 1, pt); }
      else { pecho(st, sD, sL); R(a, by + 5, w, 1, sD); for (let x = a + 1; x < a + w - 1; x += 2) S(x, by + 2, sL); R(a + 1, by, w - 2, 1, sL); if (!esp && !lado) R(11, by, 4, 1, mix(st, '#fff4dc', .5)); }
      // brazos
      const mg = fit === 'chaleco' ? lino : st, mD = fit === 'chaleco' ? liD : sD, mL = fit === 'chaleco' ? C('#fffaf0') : sL, corta = fit === 'delantal' || fit === 'peto';
      if (lado) { const d = w4 * 2, x = 11 + (d >> 1); R(11, by + 1, 3, 2, mg); R(11, by + 1, 1, 2, mL); R(x, by + 3, 3, 2, corta ? sk : mg); S(x + 2, by + 3, corta ? sd : mD); S(x + 2, by + 4, corta ? sd : mD); R(11 + d, by + 5, 2, 2, sk); S(12 + d, by + 6, sd); for (let j = 1; j < 5; j++) S(j < 3 ? 10 : x - 1, by + j, mix(mD, '#1a1030', .35)); }
      else for (const s of [0, 1]) { const u = Math.max(0, s ? -w4 : w4), x = s ? 17 : 7, c = s ? mD : mg; R(x, by, 2, 3, c); if (!s) S(7, by, mL); R(s ? 18 : 6, by + 2, 2, 4 - u, corta ? (s ? sd : sk) : c); if (!s && !corta) R(6, by + 2, 1, 4 - u, mL); R(s ? 18 : 6, by + 6 - u, 2, 2, sk); S(s ? 19 : 7, by + 7 - u, sd); S(s ? 17 : 8, by + 3, mix(mD, '#1a1030', .4)); }
      // cabeza
      const ey = hy + 6; R(11, hy + 10, 4, 2, sd);
      if (!esp) {
        if (lado) {
          R(10, hy + 3, 7, 7, sk); R(12, hy + 10, 4, 1, sd); R(11, hy + 4, 6, 1, sd); S(17, hy + 7, sk); R(14, ey, 2, 1, hk); S(14, ey + 1, '#fff8f0'); S(15, ey + 1, iris); S(15, hy + 9, mix(sk, '#8a2a3a', .5)); R(11, ey, 2, 2, sk); S(11, ey + 1, sd); S(13, hy + 8, mix(sk, '#f0705c', .28));
          if (L.beard) { R(11, hy + 8, 6, 2, hr); R(12, hy + 10, 5, 1, hd); R(13, hy + 11, 3, 1, hk); S(15, hy + 9, sd); S(12, hy + 7, hr); }
        } else {
          R(9, hy + 3, 8, 7, sk); R(10, hy + 10, 6, 1, sd); R(9, hy + 4, 8, 1, sd); R(16, hy + 4, 1, 5, sd); S(9, hy + 9, sd); S(16, hy + 9, sd); S(8, hy + 7, sd); S(17, hy + 7, sd);
          R(10, ey, 2, 1, hk); R(14, ey, 2, 1, hk); S(10, ey + 1, '#fff8f0'); S(11, ey + 1, iris); S(14, ey + 1, iris); S(15, ey + 1, '#e8dce4'); S(13, hy + 8, sd); S(12, hy + 8, sl); R(12, hy + 9, 2, 1, mix(sk, '#8a2a3a', .5)); S(10, hy + 8, mix(sk, '#f0705c', .28)); S(15, hy + 8, mix(sk, '#f0705c', .28));
          if (L.beard) { R(9, hy + 8, 8, 2, hr); R(12, hy + 8, 2, 1, sd); R(10, hy + 10, 6, 1, hd); R(11, hy + 11, 4, 1, hk); R(12, hy + 9, 2, 1, sd); R(9, hy + 7, 1, 1, hr); R(16, hy + 7, 1, 1, hd); S(11, hy + 8, hl); }
        }
      }
      // pelo
      const calvo = L.hat && L.hat !== 'bow' && L.hat !== 'crown', H = L.hs;
      const casco = () => { if (lado) { R(9, hy - 1, 6, 1, hr); R(8, hy, 9, 1, hr); R(7, hy + 1, 11, 3, hr); R(7, hy + 2, 1, 2, hd); } else { R(10, hy - 1, 6, 1, hr); R(9, hy, 8, 1, hr); R(8, hy + 1, 10, 3, hr); R(17, hy + 1, 1, 3, hd); R(15, hy, 2, 1, hd); } const q = lado ? 0 : 0; R(10 + q, hy, 3, 1, hl); R(9 + q, hy + 1, 2, 1, hl); R(12 + q, hy + 1, 1, 1, hl); S(14 + q, hy + 1, hl); for (const [x, y] of [[11, 2], [11, 3], [14, 2], [15, 3], [9, 3]]) S(x, hy + y, hd); };
      casco();
      if (esp) {
        const f = H === 'long' ? 17 : H === 'bun' ? 9 : 10; R(8, hy + 4, 10, f - 4, hr); R(9, hy + f, 8, 1, hd); R(17, hy + 4, 1, f - 4, hd); R(8, hy + 4, 1, f - 5, hl); for (const [x, q] of [[10, 0], [12, 2], [14, 1], [16, 3]]) R(x, hy + 3 + q, 1, f - 4 - q, hd); for (const x of [11, 13]) R(x, hy + 4, 1, 3, hl); if (H !== 'long') { S(8, hy + f - 1, 0); S(17, hy + f - 1, 0); for (const x of [10, 13, 15]) S(x, hy + f, hk); }
      } else if (lado) {
        R(7, hy + 4, 4, 4, hr); R(8, hy + 8, 3, 1, hd); R(7, hy + 4, 1, 3, hl); R(10, hy + 4, 1, 3, hd); R(9, hy + 5, 1, 3, hd); S(11, hy + 4, hr); S(11, hy + 5, hd); if (H !== 'bun') { R(13, hy + 4, 4, 1, hr); S(14, hy + 4, hd); S(16, hy + 5, hr); if (H !== 'short') S(14, hy + 5, hd); } if (H === 'long') { R(6, hy + 5, 4, 10, hr); R(6, hy + 6, 1, 8, hl); R(9, hy + 8, 1, 7, hd); R(8, hy + 6, 1, 8, hd); S(6, hy + 15, hd); R(7, hy + 15, 2, 1, hk); }
      } else {
        const F = { short: [[9, 4, 3], [16, 4, 1], [9, 5, 1]], long: [[9, 4, 2], [15, 4, 2], [9, 5, 1], [16, 5, 1]], bun: [[9, 4, 1], [16, 4, 1]], twin: [[9, 4, 3], [13, 4, 4], [9, 5, 1], [11, 5, 1], [14, 5, 1], [16, 5, 1]], spiky: [[9, 4, 2], [12, 4, 2], [15, 4, 2], [10, 5, 1], [13, 5, 1]], curly: [[9, 4, 3], [13, 4, 4], [9, 5, 1], [16, 5, 1]] }[H] || [[9, 4, 3], [16, 4, 1]]; for (const [x, y, q] of F) R(x, hy + y, q, 1, y === 5 ? hd : hr); R(8, hy + 4, 1, 3, hr); R(17, hy + 4, 1, 3, hd); if (H === 'short') { R(12, hy + 3, 3, 1, hl); S(12, hy + 4, hd); }
        if (H === 'long') for (const s of [0, 1]) { const x = s ? 17 : 7; R(x, hy + 4, 2, 10, s ? hd : hr); R(s ? 18 : 7, hy + 5, 1, 8, s ? hk : hl); S(s ? 17 : 8, hy + 14, hd); S(s ? 16 : 9, hy + 10, hd); S(s ? 16 : 9, hy + 11, hd); }
      }
      const gorro = calvo && L.hat !== 'frog';
      if (H === 'twin') { const tr = (x, cinta) => { for (let j = 0; j < 9; j++) { const y = hy + 6 + j; R(x + (j % 3 === 2 ? 0 : 0), y, j > 6 ? 2 : 3, 1, j % 3 === 2 ? hd : hr); if (j % 3 === 0) S(x, y, hl); } R(x, hy + 13, 2, 1, cinta); R(x, hy + 14, 2, 1, hd); }; if (lado) tr(7, '#c83a4c'); else if (esp) { tr(7, '#c83a4c'); tr(16, '#c83a4c'); } else { tr(6, '#c83a4c'); tr(17, '#c83a4c'); } }
      if (H === 'bun' && !gorro) { const x = lado ? 8 : 12.5; p.ell(x, hy - 2, 3, 2.4, hr, 1); R(Math.round(x) - 2, hy - 4, 2, 1, hl); R(Math.round(x) - 1, hy - 1, 3, 1, hd); S(Math.round(x) + 2, hy - 2, hd); }
      if (H === 'spiky' && !gorro) { R(8, hy, 10, 2, hr); R(9, hy - 1, 8, 1, hr); R(10, hy - 2, 4, 1, hr); R(14, hy - 1, 3, 1, hd); S(12, hy - 3, hr); S(13, hy - 3, hr); S(16, hy - 2, hd); S(17, hy - 1, hd); S(8, hy - 1, hr); S(7, hy + 2, hr); S(18, hy + 3, hd); S(7, hy + 5, hr); R(10, hy - 1, 2, 1, hl); R(9, hy, 2, 1, hl); S(12, hy, hd); S(13, hy + 1, hd); S(15, hy, hr); }
      if (H === 'curly') for (const [x, y] of [[8, 1], [11, -1], [14, -1], [17, 1], [7, 4], [18, 4], [7, 8], [18, 8], [8, 11], [17, 11]]) if ((!lado || x < 12) && !(gorro && y < 2)) { p.ell(x, hy + y, 2, 2, x > 14 ? hd : hr); S(x - 1, hy + y - 1, hl); S(x + 1, hy + y + 1, hk); }
      // tocados
      const ala = (c, y, r = 9) => { p.ell(12.5, hy + y, r, 2, sh(c, -.16), 1); R(13 - r, hy + y - 1, r * 2 - 1, 1, sh(c, .16)); R(9, hy + y + 1, 8, 1, sh(c, -.42)); };
      switch (L.hat) {
        case 'straw': { const c = '#d8a850'; ala(c, 2); R(9, hy - 2, 8, 4, c); R(10, hy - 3, 6, 1, sh(c, .3)); R(15, hy - 2, 2, 4, sh(c, -.2)); for (let x = 9; x < 16; x += 2) S(x, hy - 1 + (x >> 1 & 1), '#a87838'); R(9, hy, 8, 1, '#3c4c70'); break; }
        case 'witch': { const c = mix(L.shirt, '#2a1c4a', .35); ala(c, 2, 10); p.poly([[9, hy + 1], [12, hy - 4], [17, hy + 1]], c); R(8, hy - 4, 5, 2, c); R(7, hy - 3, 2, 2, sh(c, -.2)); R(9, hy - 2, 2, 3, sh(c, .25)); R(9, hy, 8, 1, '#c89838'); R(12, hy, 2, 1, '#ffe08a'); break; }
        case 'bow': { const x = lado ? 7 : 16; R(x - 2, hy - 1, 2, 3, '#c83a4c'); R(x + 1, hy - 1, 2, 3, '#a02c44'); S(x, hy, '#f08a90'); S(x - 2, hy - 1, '#e86874'); break; }
        case 'cap': { const c = mix(L.pants, L.shirt, .4), e = esp; R(9, hy - 1, 8, 1, sh(c, .22)); R(8, hy, 10, 3, c); R(16, hy, 2, 3, sh(c, -.25)); R(8, hy + 2, 10, 1, sh(c, -.3)); if (!e) { R(lado ? 15 : 8, hy + 3, lado ? 6 : 10, 1, sh(c, -.12)); R(lado ? 15 : 9, hy + 4, lado ? 5 : 8, 1, sh(c, -.5)); } S(12, hy, oro); break; }
        case 'frog': R(8, hy - 1, 10, 4, '#58a85c'); R(9, hy - 2, 8, 1, '#88cc80'); R(16, hy, 2, 3, '#3c7c4c'); for (const x of [9, 16]) { p.ell(x, hy - 2, 1.6, 1.6, '#58a85c'); if (!esp) S(x, hy - 2, OUT); } break;
        case 'crown': R(9, hy - 1, 8, 2, '#e8b840'); for (const x of [9, 12, 13, 16]) R(x, hy - 3, 1, 2, '#ffd860'); R(12, hy, 2, 1, '#c83a4c'); R(15, hy - 1, 2, 2, '#b88428'); break;
        case 'hood': { const c = mix(L.shirt, '#28304c', .55), l = sh(c, .22), d = sh(c, -.3); R(10, hy - 2, 6, 1, l); R(8, hy - 1, 10, 3, c); R(9, hy - 1, 4, 1, l); if (esp) { R(7, hy + 1, 12, 11, c); R(7, hy + 2, 1, 9, l); R(17, hy + 1, 2, 11, d); R(12, hy + 2, 1, 9, d); } else if (lado) { R(6, hy + 1, 5, 11, c); R(6, hy + 2, 1, 9, l); R(10, hy + 3, 1, 8, d); R(11, hy + 2, 6, 1, d); } else { R(7, hy + 1, 2, 11, c); R(7, hy + 2, 1, 9, l); R(17, hy + 1, 2, 11, d); R(9, hy + 2, 8, 1, d); R(9, hy + 11, 8, 1, c); } break; }
      }
      p.outline('#20141f'); return (dir === 3 ? p.flip() : p).cv();
    });
  };
}