/* ===== Fachadas: huecos hundidos en el muro, puertas de tablones, revoco gastado, tejados con años y verde al pie ===== */
{
  const HIERRO = '#3a3440';
  // revoco: manchas suaves y desconchones que dejan ver el ladrillo
  const muroF = muroV; muroV = function (u, v, c, k, s = 1) {
    if (k && k !== 'plaster') return muroF(u, v, c, k, s); const n = noise(u / 11, v / 8, 90 + s), q = noise(u / 5, v / 4, 91 + s) * .3 + n * .7;
    if (q > .74) return muroF(u, v, mix(c, '#a8604a', .62), 'brick', s); if (q > .715) return sh(c, -.26); return sh(c, (n - .5) * -.12 + (hash(u, v, 92) > .97 ? -.09 : 0));
  };
  // ventana: marco, vidrio hundido con la sombra del dintel, visillos, travesaños y alféizar que sale
  function hueco2(p, x, y, w, h, t, on) {
    const tD = sh(t, -.3), tH = sh(t, .22), v = on ? '#f0b050' : '#3a4c6c', v2 = on ? '#ffd98a' : '#587498', vis = on ? '#ffeec0' : '#a8b4c4', mx = x + (w >> 1);
    p.rect(x - 2, y - 3, w + 4, h + 5, OUT); p.rect(x - 1, y - 2, w + 2, h + 3, t); p.rect(x - 1, y - 2, w + 2, 1, tH); p.rect(x + w, y - 1, 1, h + 2, tD);
    p.rect(x, y, w, h, v); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if ((i + j) % 11 < 3 && j > 2) p.set(x + i, y + j, v2);
    p.rect(x, y, w, 2, on ? '#b87434' : '#222c48'); p.rect(x, y, 1, h, on ? '#b87434' : '#222c48');
    for (let j = 2; j < h - 1; j++) { const a = j < h * .5 ? 2 : 1; p.rect(x + 1, y + j, a, 1, vis); p.rect(x + w - a, y + j, a, 1, sh(vis, -.16)); }
    p.rect(mx, y, 1, h, t); p.rect(mx + 1, y + 1, 1, h - 1, sh(v, -.35)); p.rect(x, y + (h * .4 | 0), w, 1, t); p.rect(x, y + (h * .4 | 0) + 1, w, 1, sh(v, -.35));
  }
  const alfeizar = (p, x, y, w, t) => { p.rect(x - 4, y, w + 8, 4, OUT); p.rect(x - 3, y, w + 6, 2, sh(t, .14)); p.rect(x - 3, y + 2, w + 6, 1, sh(t, -.3)); somb(p, x - 2, y + 4, w + 5, 2, -.28); };
  cwin = function (p, x, y, w, h, t, on, bal) {
    somb(p, x + w + 2, y - 1, 2, h + 3, -.2); hueco2(p, x, y, w, h, t, on);
    if (bal === 1) { p.rect(x - 4, y + h - 2, w + 8, 7, OUT); p.rect(x - 3, y + h - 1, w + 6, 1, '#8c94a8'); for (let i = -3; i < w + 3; i += 2) p.rect(x + i, y + h, 1, 4, '#646c84'); p.rect(x - 3, y + h + 4, w + 6, 1, '#4a4c60'); somb(p, x - 3, y + h + 5, w + 8, 3, -.3); }
    else if (bal === 2) { p.rect(x - 3, y + h, w + 6, 6, OUT); p.rect(x - 2, y + h + 2, w + 4, 3, '#8a5438'); p.rect(x - 2, y + h + 2, w + 4, 1, '#b87a4c'); for (let i = -3; i < w + 3; i++) { const q = hash(i, x, 93); p.rect(x + i, y + h - (q > .5 ? 1 : 0), 1, 2 + (q > .5 ? 1 : 0), G.sea === 3 ? '#dce8f4' : q > .75 ? '#5aa468' : '#357a54'); if (q > .3 && q < .5 && G.sea !== 3) p.set(x + i, y + h - 1, ['#f0889c', '#f4e0b0', '#d8607c'][(i + 9) % 3]); } somb(p, x - 2, y + h + 6, w + 6, 2, -.28); }
    else alfeizar(p, x, y + h + 1, w, t);
  };
  win2 = function (p, x, y, lit, shut, box) { hueco2(p, x + 2, y + 3, 10, 9, '#8a5a40', lit); alfeizar(p, x + 2, y + 13, 10, '#a8744c'); if (shut) for (const s of [-6, 14]) { p.rect(x + s, y, 6, 14, OUT); p.rect(x + s + 1, y + 1, 4, 12, shut); p.rect(x + s + 1, y + 1, 1, 12, sh(shut, .25)); for (let j = 3; j < 12; j += 2) p.rect(x + s + 2, y + j, 3, 1, sh(shut, -.3)); } if (box) flowerBox(p, x - 4, y + 14, 22, '#ffffff'); };
  // puerta de tablones: jambas gruesas, hueco en sombra, herrajes, mirilla y tirador
  door2 = function (p, x, y, c, arch) {
    const m = '#8a5c44', mL = '#b07c56', mD = '#5c3a30', C0 = mix(c, '#6a4434', .24), cL = sh(C0, .2), cD = sh(C0, -.26), cS = sh(C0, -.46), dentro = (i, j) => !arch || j > 6 || Math.pow((i - 7.5) / 8, 2) + Math.pow((j - 7) / 7, 2) <= 1;
    if (arch) { p.ell(x + 7.5, y + 3, 13, 11, OUT, 1); p.rect(x - 5, y + 3, 26, 23, OUT); for (let j = -8; j < 26; j++) for (let i = -4; i < 20; i++) { const d = j < 3 ? Math.hypot((i - 7.5) / 12, (j - 3) / 10) : 0; if (d > 1) continue; const g = j < 3 ? Math.floor(Math.atan2(j - 3, i - 7.5) * 3.4) : Math.floor(j / 6); p.set(x + i, y + j, sh('#b0a4a4', (hash(g, i < 8 ? 1 : 2, 94) - .5) * .24 + (i < -2 ? .16 : i > 17 ? -.22 : 0) + (j >= 3 && j % 6 === 5 ? -.35 : 0))); } }
    else { p.rect(x - 4, y - 3, 24, 29, OUT); p.rect(x - 3, y - 2, 22, 28, m); p.rect(x - 3, y - 2, 1, 28, mL); p.rect(x + 17, y - 2, 2, 28, mD); p.rect(x - 6, y - 6, 28, 7, OUT); p.rect(x - 5, y - 5, 26, 5, m); p.rect(x - 5, y - 5, 26, 2, mL); p.rect(x - 5, y - 1, 26, 1, mD); }
    const y0 = arch ? 0 : 2; for (let j = y0 - 1; j < 26; j++) for (let i = -1; i < 17; i++) if (dentro(i, j) || dentro(i, j + 1) || dentro(i + 1, j) || dentro(i - 1, j)) p.set(x + i, y + j, OUT);
    for (let j = y0; j < 26; j++) for (let i = 0; i < 16; i++) { if (!dentro(i, j)) continue; const t = i & 3; let v = t === 3 ? cS : t === 0 ? cL : C0; if (hash(i >> 2, j >> 2, 95) > .8) v = sh(v, -.1); if (i > 12) v = sh(v, -.14); if (i < 2 || j < y0 + 3 || !dentro(i, j - 3)) v = sh(v, -.42); if (j > 23) v = sh(v, -.2); p.set(x + i, y + j, v); }
    for (const j of [9, 20]) { p.rect(x + 1, y + j, 13, 2, HIERRO); p.rect(x + 1, y + j, 13, 1, '#6c6478'); p.set(x + 4, y + j, '#a8a0b4'); p.set(x + 10, y + j, '#a8a0b4'); }
    p.rect(x + 5, y + 12, 6, 6, OUT); p.rect(x + 6, y + 13, 4, 4, '#e8b45c'); p.rect(x + 6, y + 13, 4, 1, '#a8703c'); p.rect(x + 8, y + 13, 1, 4, OUT); p.rect(x + 12, y + 15, 2, 3, '#e8c060'); p.set(x + 13, y + 17, '#8a6028');
  };
  const HOJ = [['#1e5c4c', '#2c7c58', '#48a468', '#84d088'], ['#1e5a3c', '#2f7c42', '#54a44c', '#98cc64'], ['#6c3428', '#a04c2c', '#cc7434', '#ecac54'], ['#7c98bc', '#a8c4dc', '#d8e8f4', '#ffffff']], FLO = [['#f4a0b8', '#fff4e4', '#c890e0'], ['#f8d860', '#f07c70', '#fff4e4'], ['#e8c060', '#c04c3c', '#f0a050'], []];
  const gris = (c, k) => { const v = c >>> 0, r = v & 255, g = v >> 8 & 255, b = v >> 16 & 255, l = r * .3 + g * .59 + b * .11; return ((v & 0xff000000) | (Math.round(lerp(b, l, k)) << 16) | (Math.round(lerp(g, l, k)) << 8) | Math.round(lerp(r, l, k))) >>> 0; };
  const bldF = bldSprite; bldSprite = function (b, sea, lit) {
    return memo(['fach', b, sea, lit].join(), () => {
      const s = bldF(b, sea, lit), W = s.width, H = s.height, p = new Pix(W, H); p.d.set(new Uint32Array(s.getContext('2d').getImageData(0, 0, W, H).data.buffer)); const B = BLD[b], V = VOL[b], n = [...b].reduce((a, c) => a * 5 + c.charCodeAt(0) & 1023, 1);
      const rf = C(V ? V.roof : B.roof), q0 = [rf & 255, rf >> 8 & 255, rf >> 16 & 255], l0 = Math.hypot(...q0), teja = c => { const a = c & 255, b = c >> 8 & 255, d = c >> 16 & 255; return (a * q0[0] + b * q0[1] + d * q0[2]) / (l0 * Math.hypot(a, b, d) || 1) > .985; }; const redondo = b === 'faro' || b === 'tower', base = H - (V || redondo ? 8 : 4), wy = V ? (V.reloj ? 34 : 16) + V.RH : base - 40, neg = C(OUT), neg2 = C(INK); let a = W, z = 0; for (let x = 0; x < W; x++) if (p.get(x, base - 3)) { a = Math.min(a, x); z = Math.max(z, x); }
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        let c = p.d[y * W + x]; if (!c || c === neg || c === neg2) continue; let k = 0; const u = (x - a) / Math.max(1, z - a);
        if (y < wy) { k = lerp(.05, -.07, y / wy); if (!redondo && teja(c)) { const X = Math.floor((x + (Math.floor(y / 5) & 1) * 4) / 8), Y = Math.floor(y / 5), m = hash(X, Y, 96 + n), g = noise(X / 3, Y / 3, 95 + n); if (sea !== 3 && b !== 'cteat' && g > .6 && m > .5 && y > wy * .45) c = mix(c, HOJ[sea][1], .26); else if (m > .9) k -= .1; else if (m < .08) k += .09; } }
        else { if (!redondo && u > .86) k -= .1; const q = base - y; if (q > 0 && q < 9) k -= (9 - q) * .018 + (hash(x >> 1, y, 97) > .7 ? .05 : 0); if (q > 0 && q < 5 && hash(x >> 1, n, 98) > .62) c = mix(c, HOJ[sea][1], .34); }
        p.d[y * W + x] = gris(sh(c, k), .12) >>> 0;
      }
      // hiedra por una esquina y matas al pie, sin tapar puerta, escaparate ni columnas
      const dx = (V ? 16 : redondo ? 48 : 6) + (redondo ? 0 : B.door[0] * 16), rp = HOJ[sea], fl = FLO[sea], limpio = redondo || b === 'cmus' || V && (V.pst || V.rf === 'gran');
      if (!limpio) {
        const q = new Pix(W, H), L = [], mata = (x, r) => { leafBall(q, x, base - r + 2, r + 2, r, rp, x); for (let i = 0; i < 3 && fl.length; i++) L.push([x - r + Math.round(hash(i, x, 99) * r * 2), base - r + Math.round(hash(i, x, 100) * r), fl[(i + x) % 3]]); };
        if (n % 3 !== 0) { const iz = n % 2 && !(V && V.cob), e = iz ? a + 4 : z - 4, al = Math.round((base - wy) * (.6 + hash(n, 1) * .35)); const d = iz ? 1 : -1; for (const [ox, h, f] of [[0, al, 0], [5, al * .62, 2], [10, al * .34, 4]]) for (let y = 0; y < h; y += 2) { const t = y / h, x = Math.round(e + d * (ox * (1 - t * .3) + Math.sin(y * .33 + f) * 1.8)); if (hash(y, f, n) < t * .5) { q.set(x, base - y, '#5c4030'); q.set(x, base - y - 1, '#5c4030'); continue; } const w = hash(y, f, n + 1) > .5 ? 4 : 3, z2 = hash(y, f, n + 2) > .5 ? 1 : -1; q.rect(x - 1 + z2, base - y - 1, w, 2, rp[1]); q.rect(x - 1 + z2, base - y - 1, 2, 1, rp[t > .5 || hash(y, f, 6) > .6 ? 3 : 2]); q.set(x + z2 + w - 2, base - y, rp[0]); } }
        for (let x = a + 5; x < z - 3; x += 9 + Math.floor(hash(x, n, 101) * 9)) if ((x < dx - 13 || x > dx + 30) && !(V && V.cob && x < 40) && !(V && V.esc && V.esc.some(e => x > e - 6 && x < e + 32)) && !(V && V.win2 && V.win2.some(e => x > e - 12 && x < e + 26)) && hash(x, n, 102) > .3) mata(x, 3 + Math.floor(hash(x, 4, n) * 3));
        q.outline(sh(rp[0], -.5)); p.blit(q, 0, 0); for (const [x, y, c] of L) { p.rect(x - 1, y, 3, 1, c); p.rect(x, y - 1, 1, 3, c); p.set(x, y, '#f8d060'); }
      }
      return p.cv();
    });
  };
}