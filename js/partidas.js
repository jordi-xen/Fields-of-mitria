'use strict';
/* ===== Cinco partidas guardadas y ajustes desde el título =====
   La partida 1 usa la clave de siempre (mitria_save_v2). Las demás se guardan aparte y, mientras no se juegan,
   van comprimidas: el navegador solo deja unos 5 millones de caracteres por página */
const PAR = (() => {
  const N = 5, BASE = SAVEK, IND = 'mitria_partidas', clave = n => n === 1 ? BASE : BASE + '_' + n, lee = k => localStorage.getItem(k);
  // LZW sobre un alfabeto propio; cada carácter guarda 15 bits
  const aprieta = s => { const A = [...new Set(s.split(''))].map(c => c.charCodeAt(0)), D = new Map(); A.forEach((c, i) => D.set(c, i)); let sig = A.length, out = [], ac = 0, nb = 0; const pon = (v, b) => { for (let i = b - 1; i >= 0; i--) { ac = ac << 1 | v >> i & 1; if (++nb === 15) { out.push(String.fromCharCode(ac + 32)); ac = nb = 0; } } }, T = new Map(); let w = -1, bits = 1; while (1 << bits <= sig) bits++; for (let i = 0; i < s.length; i++) { const c = D.get(s.charCodeAt(i)); if (w < 0) { w = c; continue; } const k = w * 65536 + c, q = T.get(k); if (q !== undefined) { w = q; continue; } pon(w, bits); T.set(k, sig++); while (1 << bits <= sig) bits++; w = c; } if (w >= 0) pon(w, bits); while (nb) pon(0, 1); return JSON.stringify([s.length, A]) + '|' + out.join(''); };
  const afloja = z => { const p = z.indexOf('|'), [largo, A] = JSON.parse(z.slice(0, p)), D = A.map(c => String.fromCharCode(c)), out = []; let pos = p + 1, ac = 0, nb = 0, n = 0, bits = 1, prev = null; const saca = b => { let v = 0; while (b--) { if (!nb) { ac = z.charCodeAt(pos++) - 32; nb = 15; } v = v << 1 | ac >> --nb & 1; } return v; }; let sig = A.length; while (1 << bits <= sig) bits++; while (n < largo) { const c = saca(bits), e = c < D.length ? D[c] : prev + prev[0]; if (prev !== null) D.push(prev + e[0]); out.push(e); n += e.length; prev = e; sig++; while (1 << bits <= sig) bits++; } return out.join(''); };
  let ind = null, L = null; const indice = () => { if (ind) return ind; try { ind = JSON.parse(lee(IND)); } catch (e) { } return ind = ind && ind.m ? ind : { act: 1, m: {} }; }, graba = () => { try { localStorage.setItem(IND, JSON.stringify(ind)); } catch (e) { } };
  const ficha = q => ({ n: q.p.name || 'Alba', d: q.day, s: q.sea, a: q.year || 1, o: Math.floor(q.p.gold || 0), look: q.p.look });
  const par = {
    N, n: 1, aprieta, afloja, clave,
    lista() { if (L) return L; const I = indice(); L = []; let cambia = 0; for (let n = 1; n <= N; n++) { const s = lee(clave(n)), z = s === null && lee(clave(n) + 'z') !== null; if (s === null && !z) { L.push(null); continue; } let f = I.m[n]; if (!f || s !== null && f.l !== s.length) { try { const t = s === null ? afloja(lee(clave(n) + 'z')) : s; f = { ...ficha(JSON.parse(t)), l: t.length, ts: f && f.ts || 0 }; I.m[n] = f; cambia = 1; } catch (e) { f = { mal: 1, n: 'Partida dañada', ts: 0 }; } } L.push(f); } if (cambia) graba(); return L; },
    noches: f => (f.a - 1) * 112 + f.s * 28 + f.d, noche(f) { return `Noche ${this.noches(f)} del Farol`; },
    ultima() { const l = this.lista(), a = indice().act; if (l[a - 1] && !l[a - 1].mal) return a; let b = 0; l.forEach((f, i) => { if (f && !f.mal && (!b || f.ts > l[b - 1].ts)) b = i + 1; }); return b; },
    libre() { return this.lista().indexOf(null) + 1; },
    // comprime las que no se van a jugar; solo borra la original si la copia se lee idéntica
    recoge(n) { for (let i = 2; i <= N; i++) { if (i === n) continue; const s = lee(clave(i)); if (s === null) continue; try { const z = aprieta(s); if (afloja(z) !== s) continue; localStorage.setItem(clave(i) + 'z', z); if (lee(clave(i) + 'z') === z) localStorage.removeItem(clave(i)); } catch (e) { console.warn('partida ' + i + ' sin comprimir', e.message); } } },
    elige(n) { this.recoge(n); this.n = n; SAVEK = clave(n); },
    juega(n) { this.elige(n); if (lee(SAVEK) === null) { const s = afloja(lee(SAVEK + 'z')); localStorage.setItem(SAVEK, s); if (lee(SAVEK) === s) localStorage.removeItem(SAVEK + 'z'); } const r = load(); if (r) { indice().act = n; graba(); } return r; },
    borra(n) { localStorage.removeItem(clave(n)); localStorage.removeItem(clave(n) + 'z'); const I = indice(); delete I.m[n]; graba(); L = null; },
    apunta() { const I = indice(), s = lee(SAVEK); I.act = this.n; I.m[this.n] = { ...ficha({ p: P(), day: G.day, sea: G.sea, year: G.year }), l: s.length, ts: Date.now() }; localStorage.removeItem(SAVEK + 'z'); graba(); L = null; }
  };
  return par;
})();
{ const saveP = save; save = function () { const r = saveP.apply(this, arguments); if (r) PAR.apunta(); return r; }; }
/* el volumen se recuerda entre visitas */
{ const K = 'mitria_sonido', v = AU.vol; try { const q = JSON.parse(localStorage.getItem(K)); if (q) { AU.mv = clamp(+q[0] || 0, 0, 1); AU.sv = clamp(+q[1] || 0, 0, 1); } } catch (e) { } AU.vol = function () { v.call(this); try { localStorage.setItem(K, JSON.stringify([this.mv, this.sv])); } catch (e) { } }; }

/* ---- cuánto lleva una partida: las noches que ha velado el Farol, sin estación ni año ---- */
const FAROLP = ['...kkk...', '..k...k..', '..kkkkk..', '.kddddde.', '.kywwyye.', '.kywwyoe.', '.kyyyooe.', '.kddddde.', '..kkkkk..'], FAROLC = { k: '#4a2c20', d: '#b8792c', e: '#8a5420', y: '#ffd45a', w: '#fff6d0', o: '#f0a03c' };
function nochesP(f, x, y) { FAROLP.forEach((l, b) => { for (let a = 0; a < 9; a++) if (FAROLC[l[a]]) F(x + a, y + b, 1, 1, FAROLC[l[a]]); }); T(PAR.noche(f), x + 13, y + 1, '#8a5420'); }

/* ---- ventanas del título ---- */
const VTIT = { v: null, sel: 0, borrar: 0, abre(v) { this.v = v; this.borrar = this.reemp = 0; this.aviso = ''; this.sel = v === 'nueva' ? Math.max(0, PAR.libre() - 1) : v === 'cargar' ? Math.max(0, PAR.ultima() - 1) : 0; },
  crear(n) { PAR.elige(n); this.v = null; G.ts = 1; G.look = { ...G.p.look }; G.nm = ''; },
  jugar(n) { try { if (PAR.juega(n)) this.v = null; } catch (e) { console.error(e); G.ts = 0; G.mode = 'title'; msg('Esa partida está dañada'); this.aviso = 'No se ha podido abrir esa partida.'; } },
  marcoV(w, h, t) { const x = VW - w >> 1, y = VH - h >> 1; F(0, 0, VW, VH, 'rgba(4,7,20,.45)'); panel(x, y, w, h, t); if (clicked && inR(x + w - 20, y + 1, 20, 18) || just.Escape) { if (this.borrar) this.borrar = 0; else this.v = null; } return [x, y]; },
  // con las cinco ocupadas: aviso antes de reemplazar. La antigua no se toca hasta que la nueva se guarda por primera vez
  pideReemplazo() {
    const n = this.reemp, f = PAR.lista()[n - 1], w = 262, h = 98, x = VW - w >> 1, y = VH - h >> 1; if (!f || just.Escape && !this.recien) { this.reemp = 0; return; } F(0, 0, VW, VH, 'rgba(4,7,20,.55)'); panel(x, y, w, h, 'Reemplazar partida'); if (clicked && inR(x + w - 20, y + 1, 20, 18)) { this.reemp = 0; return; }
    T('¿Estás seguro de que quieres reemplazar', x + w / 2, y + 26, UI.ink, { al: 'c' }); T(f.mal ? 'la partida dañada?' : `la partida de «${f.n}»?`, x + w / 2, y + 37, UI.ink, { al: 'c' }); T('Perderás todo el progreso de esta partida.', x + w / 2, y + 53, '#a03028', { al: 'c' });
    if (just.ArrowLeft || just.ArrowRight || just.a || just.d) { this.op ^= 1; sfx('click'); } const ent = (just.Enter || just[' ']) && !this.recien, bs = [[x + 20, 'Cancelar'], [x + w - 122, 'Reemplazar']]; F(bs[this.op][0] - 1, y + 70, 104, 19, '#f2c878'); const no = btn(bs[0][0], y + 71, 102, 17, 'Cancelar'), si = btn(bs[1][0], y + 71, 102, 17, 'Reemplazar', { c: '#e08070' }); this.recien = 0;
    if (no || ent && !this.op) this.reemp = 0; else if (si || ent && this.op) { this.reemp = 0; this.crear(n); }
  },
  partidas() {
    const pide = this.reemp, rx = mouse.x; if (pide) mouse.x = -999; try { this.lista(pide); } finally { mouse.x = rx; } if (this.reemp) this.pideReemplazo();
  },
  lista(pide) {
    const nueva = this.v === 'nueva', l = PAR.lista(), llena = nueva && !PAR.libre(), w = 300, fh = 29, h = 24 + fh * PAR.N + 17, esc = just.Escape; if (pide) just.Escape = false; const [x, y] = this.marcoV(w, h, llena ? 'Nueva partida: elige cuál reemplazar' : nueva ? 'Nueva partida: elige un hueco' : 'Tus partidas'); if (pide) just.Escape = esc; if (!this.v) return; const d = pide ? 0 : (just.ArrowDown || just.s ? 1 : 0) - (just.ArrowUp || just.w ? 1 : 0); if (d) { this.sel = (this.sel + d + PAR.N) % PAR.N; this.borrar = 0; sfx('click'); } const ent = !pide && (just.Enter || just[' ']);
    l.forEach((f, i) => {
      const n = i + 1, yy = y + 23 + i * fh, on = this.sel === i; if (!pide && inR(x + 7, yy, w - 14, fh - 2) && (mouse.x !== this.mx || mouse.y !== this.my)) this.sel = i; rr(x + 7, yy, w - 14, fh - 2, on ? '#fff3cf' : '#ecdcb6', on ? '#b8792c' : '#8a6a48'); rr(x + 10, yy + 2, 24, fh - 6, f ? '#8fb8a4' : '#d6c49c', '#6a4a34');
      if (f && f.look) { X.save(); X.beginPath(); X.rect(x + 11, yy + 3, 22, fh - 8); X.clip(); X.drawImage(charSprite(f.look, 0, 0), x + 9, yy + 2); X.restore(); } else T(f ? '!' : String(n), x + 22, yy + 10, '#8a6a48', { al: 'c' });
      if (this.borrar === n) { T(`¿Borrar «${f.n}» para siempre?`, x + 40, yy + 10, '#a03028'); if (btn(x + w - 98, yy + 6, 42, 15, 'Sí', { c: '#e08070' })) { PAR.borra(n); this.borrar = 0; } if (btn(x + w - 53, yy + 6, 42, 15, 'No')) this.borrar = 0; return; }
      if (!f) { T('Hueco vacío', x + 40, yy + 10, UI.soft); if (nueva && (btn(x + w - 98, yy + 6, 87, 15, 'Empezar aquí', { c: '#9ae8a8' }) || on && ent)) this.crear(n); return; }
      T(f.n, x + 40, yy + 5, UI.ink); if (f.mal) T('No se puede leer', x + 40, yy + 16, UI.soft); else nochesP(f, x + 40, yy + 15); if (!f.mal && !nueva) { T(f.o + ' oro', x + w - 104, yy + 5, '#a8701a', { al: 'r' }); if (btn(x + w - 98, yy + 6, 42, 15, 'Jugar', { c: '#9ae8a8' }) || on && ent) return this.jugar(n); } if (llena) { if (btn(x + w - 98, yy + 6, 87, 15, 'Reemplazar') || on && ent) { this.reemp = n; this.op = 0; this.recien = 1; } } else if (btn(x + w - 53, yy + 6, 42, 15, 'Borrar')) this.borrar = n;
    }); this.mx = mouse.x; this.my = mouse.y; T(this.aviso || (llena ? 'Las 5 están ocupadas. Elige la que quieras reemplazar.' : 'Cada partida se guarda por separado.'), x + w / 2, y + h - 13, this.aviso ? '#a03028' : UI.soft, { al: 'c' });
  },
  ajustes() {
    const w = 290, h = 162, [x, y] = this.marcoV(w, h, 'Ajustes'); if (!this.v) return; const fila = (n, v, yy, f) => { T(n, x + 36, yy + 4, UI.ink); if (btn(x + 109, yy, 16, 14, '-')) f(clamp(v - .1, 0, 1)); F(x + 131, yy + 4, 80, 6, '#4a2c20'); F(x + 132, yy + 5, Math.round(78 * v), 4, '#c8603c'); if (btn(x + 217, yy, 16, 14, '+')) f(clamp(v + .1, 0, 1)); };
    fila('Música', AU.mv, y + 28, v => { AU.mv = v; AU.vol(); }); fila('Efectos', AU.sv, y + 48, v => { AU.sv = v; AU.vol(); });
    T('Idioma', x + w / 2, y + 68, UI.soft, { al: 'c' }); chipsIdioma(x + 8, y + 80, w - 16); if (btn(x + 65, y + 104, 160, 17, 'Gráficos: ' + NIVELG[LUX.q])) { const n = (LUX.q + 1) % 3, r = LUX.modo(n, 1); if (n && !r) this.sinG = 1; } if (btn(x + 65, y + 125, 160, 17, document.fullscreenElement ? 'Salir de pantalla completa' : 'Pantalla completa')) document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => { }); if (this.sinG) T('Este navegador solo admite el modo clásico', x + w / 2, y + h - 11, UI.soft, { al: 'c' });
  },
  dibuja() { if (this.v === 'ajustes') this.ajustes(); else this.partidas(); }
};