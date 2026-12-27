/* ===== Idiomas =====
   El juego sigue escrito en español. Al dibujar, cada frase se busca en TEXTOS (textos.js) y sale en el idioma elegido:
   por eso el cambio es inmediato y las partidas guardadas no dependen del idioma. */
const IDIOMAS = [['es', 'Español'], ['en', 'English'], ['fr', 'Français'], ['de', 'Deutsch'], ['pt', 'Português']];
const LENG = (() => {
  /* ---- letras que faltaban en la fuente ---- */
  const pone = (o, b, ex) => { const p = (typeof b === 'string' ? GLY[b].p : b).concat(ex), a = Math.min(...p.map(q => q[0])), z = Math.max(...p.map(q => q[0])); GLY[o] = { p: p.map(q => [q[0] - a, q[1]]), w: z - a + 1 }; };
  const col = h => { const p = []; for (let c = 0; c * 2 < h.length; c++) { const b = parseInt(h.substr(c * 2, 2), 16); for (let r = 0; r < 8; r++) if (b >> r & 1) p.push([c, r]); } return p; };
  const TIL = { g: [[-1, 0], [0, 1]], c: [[-1, 1], [0, 0], [1, 1]], d: [[-1, 0], [1, 0]], t: [[-2, 1], [-1, 0], [0, 1], [1, 0]] }, sinP = GLY.i.p.filter(p => p[1] > 1);
  for (const [t, L] of [['g', 'aàeèiìoòuù'], ['c', 'aâeêiîoôuû'], ['d', 'aäeëiïoöuü'], ['t', 'aãoõ']]) for (let i = 0; i < L.length; i += 2) for (const M of [0, 1]) { const b = M ? L[i].toUpperCase() : L[i], o = M ? L[i + 1].toUpperCase() : L[i + 1], m = GLY[b].w >> 1; pone(o, b === 'i' ? sinP : b, TIL[t].map(p => [p[0] + m, M ? (t === 'd' ? -2 : p[1] - 2) : p[1]])); }
  for (const b of 'cC') { const m = GLY[b].w >> 1; pone(b === 'c' ? 'ç' : 'Ç', b, [[m, 7], [m - 1, 7]]); }
  for (const [o, h] of [['ß', '7e01014936'], ['œ', '3844443854545c'], ['Œ', '3e41417f494941'], ['’', '0403'], ['–', '08080808']]) pone(o, col(h), []);
  const d4 = [[0, 6], [1, 5], [2, 4], [3, 3], [4, 2], [1, 2], [2, 2], [3, 2], [4, 3], [4, 4], [4, 5]]; pone('↗', d4, []); pone('↖', d4.map(p => [4 - p[0], p[1]]), []); pone('↘', d4.map(p => [p[0], 8 - p[1]]), []); pone('↙', d4.map(p => [4 - p[0], 8 - p[1]]), []);

  /* ---- traductor ---- */
  let n = 0, EX = new Map(), PL = [], INI = [], FIN = [], CA = new Map(); const HE = new Set(), esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const letras = s => /[A-Za-zÀ-ÖØ-öø-ÿ]{2}|\d o$/.test(s), may = c => c !== c.toLowerCase();
  function prepara() {
    EX = new Map(); PL = []; INI = []; FIN = []; CA.clear(); HE.clear(); if (!n) return;
    for (const f of TEXTOS) {
      const k = f[0], v = f[n];
      if (/\{\w+\}/.test(k)) { EX.set(k, v); const tro = k.split(/\{\w+\}/), hue = [...k.matchAll(/\{(\w+)\}/g)].map(m => m[1]), peso = tro.join('').replace(/[^A-Za-zÀ-ÿ]/g, '').length; PL.push({ re: new RegExp('^' + tro.map(esc).join('([^]+?)') + '$'), hue, v, peso, lit: tro.reduce((a, b) => b.length > a.length ? b : a) }); continue; }
      EX.set(k, v); if (/( (de|del|en|a|al|con|la|las|el|los|cada|por|para)|[:·(])$/.test(k)) INI.push([k, v]); if (/^[·,a-záéíóú(]/.test(k) && k.length > 3) FIN.push([k, v]);
    }
    PL.sort((a, b) => b.peso - a.peso); INI.sort((a, b) => b[0].length - a[0].length); FIN.sort((a, b) => b[0].length - a[0].length);
  }
  // devuelve la traducción, o null si no la hay
  function busca(s, h) {
    if (!s) return null;
    let q = EX.get(s); if (q !== undefined) return q; if (h > 4) return null;
    const t = s.trim(); if (!t) return null; if (t !== s) { const z = busca(t, h + 1); return z === null ? null : s.slice(0, s.indexOf(t)) + z + s.slice(s.indexOf(t) + t.length); }
    if (n !== 3 && s.length && !may(s[0])) { q = EX.get(s[0].toUpperCase() + s.slice(1)); if (q !== undefined) return q[0].toLowerCase() + q.slice(1); } else if (n === 3) { q = EX.get(s[0].toUpperCase() + s.slice(1)); if (q !== undefined) return q; }
    if (may(s[0])) { q = EX.get(s[0].toLowerCase() + s.slice(1)); if (q !== undefined) return q[0].toUpperCase() + q.slice(1); }
    if (s.includes('\n')) { let hay = 0; const r = s.split('\n').map(p => { const z = letras(p) ? busca(p, h + 1) : null; if (z !== null) hay = 1; return z === null ? p : z; }); return hay ? r.join('\n') : null; }
    for (const p of PL) {
      if (!s.includes(p.lit)) continue; if (p.peso < 7 && s.length > 45) break; const m = p.re.exec(s); if (!m) continue; const A = {}; let ok = 1;
      p.hue.forEach((c, i) => { const a = m[i + 1]; if (!letras(a)) { A[c] = a; return; } const z = busca(a, h + 1); if (z === null && p.peso < 7) ok = 0; A[c] = z === null ? a : z; }); if (!ok) continue;
      const o = p.v.replace(/\{(\w+)\}/g, (_, c) => A[c]); return may(s[0]) && o ? o[0].toUpperCase() + o.slice(1) : o;
    }
    for (const [k, v] of INI) if (s.startsWith(k) && (s[k.length] === ' ' || /[:·(]$/.test(k))) { const r = s.slice(k.length), z = letras(r) ? busca(r, h + 1) : null; return v + (z === null ? r : z); }
    for (const [k, v] of FIN) if (s.endsWith(' ' + k)) { const r = s.slice(0, -k.length), z = letras(r) ? busca(r, h + 1) : null; return (z === null ? r : z) + v; }
    for (const sep of [' · ', ': ', ', ', '. ', ' + ', ' (', ' / ']) if (s.includes(sep)) { let hay = 0; const r = s.split(sep).map(p => { const z = letras(p) ? busca(p, h + 1) : null; if (z !== null) hay = 1; else if (L.faltan && letras(p)) L.faltan.add('~ ' + p); return z === null ? p : z; }); if (hay) return r.join(n === 2 && sep === ': ' ? ' : ' : sep); }
    { const m = /^([^A-Za-zÀ-ÿ¡¿«]+)([^]+)$/.exec(s); if (m) { const z = busca(m[2], h + 1); if (z !== null) return m[1] + z; } }
    return null;
  }
  const L = {
    get n() { return n; }, get id() { return IDIOMAS[n][0]; }, HE, faltan: null,
    tr(s) { if (!n) return s; s = String(s); if (HE.has(s)) return s; let r = CA.get(s); if (r !== undefined) return r; r = letras(s) ? busca(s, 0) : s; if (r === null) { if (L.faltan) L.faltan.add(s); r = s; } if (CA.size > 6000) CA.clear(); CA.set(s, r); return r; },
    // frase completa ya lista: rellena nombre y tiempo, y no se vuelve a traducir
    frase(s) { s = String(s); if (HE.has(s)) return s; const r = L.tr(s).replace(/\{n\}/g, () => P().name).replace(/\{t\}/g, () => playTime()); if (n) L.hecho(r); return r; },
    hecho(s) { if (HE.size > 5000) HE.clear(); HE.add(s); },
    pon(id) { n = Math.max(0, IDIOMAS.findIndex(q => q[0] === id)); prepara(); document.documentElement.lang = IDIOMAS[n][0]; try { localStorage.setItem('mitria_idioma', IDIOMAS[n][0]); } catch (e) { } }
  };
  let g = null; try { g = localStorage.getItem('mitria_idioma'); } catch (e) { } if (g) L.pon(g); return L;
})();
const tr = s => LENG.tr(s);

/* ---- todo lo que se escribe pasa por aquí ---- */
let crudoId = 0, topeId = 0, marcoId = null;
const T_id = T, TB_id = TB, textW_id = textW, wrap_id = wrap, cutS_id = cutS, btn_id = btn, marco_id = marco, drawTip_id = drawTip;
const enCrudo = f => { crudoId++; try { return f(); } finally { crudoId--; } };
textW = function (s, sc) { return textW_id(crudoId ? s : LENG.tr(s), sc); };
T = function (s, x, y, col, o = {}) {
  if (crudoId) return T_id(s, x, y, col, o); const t = LENG.n ? LENG.tr(s) : s;
  if (!LENG.n && !topeId) return T_id(t, x, y, col, o); const tope = o.max || topeId;
  return enCrudo(() => {
    const sc = o.sc || 1, w = textW_id(t, sc), x0 = o.al === 'c' ? x - w / 2 : o.al === 'r' ? x - w : x; let k = 1, px = x0;
    if (tope) { if (w > tope) { k = Math.max(.55, tope / w); px = o.al === 'c' ? x - w * k / 2 : x0; } }
    else if (marcoId && t !== s) { const [a, b, c, d] = marcoId, w0 = textW_id(s, sc), e0 = o.al === 'c' ? x - w0 / 2 : o.al === 'r' ? x - w0 : x; if (y > b && y < d && e0 >= a && e0 + w0 <= c && (x0 < a + 2 || x0 + w > c - 2)) { const m = o.al === 'c' ? 2 * Math.min(x - a, c - x) - 6 : o.al === 'r' ? x - a - 4 : c - x - 4; k = Math.max(.55, Math.min(1, m / w)); px = o.al === 'c' ? x - w * k / 2 : o.al === 'r' ? x - w * k : x; } }
    if (k >= 1) return T_id(t, x, y, col, o); X.save(); X.translate(px, 0); X.scale(k, 1); T_id(t, 0, y, col, { ...o, al: 0 }); X.restore();
  });
};
// texto a medio escribir: ya viene traducido
const TC = (...a) => enCrudo(() => T(...a));
TB = function (s, x, y, o) { return TB_id(LENG.tr(s), x, y, o); };
wrap = function (s, w) { if (!LENG.n) return wrap_id(s, w); const r = LENG.tr(s), q = enCrudo(() => wrap_id(r, w)); for (const l of q) LENG.hecho(l); return q; };
cutS = function (s, w) { if (!LENG.n) return cutS_id(s, w); const r = enCrudo(() => cutS_id(LENG.tr(s), w)); LENG.hecho(r); return r; };
btn = function (x, y, w, h, s, o = {}) { const a = topeId; topeId = w - (w > 56 ? 14 : w > 50 ? 6 : 2) - (o.ic ? 16 : 0); try { return btn_id(x, y, w, h, s, o); } finally { topeId = a; } };
marco = function (x, y, w, h, t) { marcoId = [x + 2, y, x + w - 2, y + h]; return marco_id(x, y, w, h, t); };
drawTip = function () { marcoId = null; return drawTip_id(); };

/* ---- selector ---- */
function chipsIdioma(x, y, w) {
  const g = 2, a = Math.floor((w - g * 4) / 5), t0 = T; IDIOMAS.forEach((q, i) => { LENG.hecho(q[1]); if (btn(x + i * (a + g), y, a, 15, q[1], { c: i === LENG.n ? '#e0a53e' : '#d9b880' }) && i !== LENG.n) { LENG.pon(q[0]); sfx('level'); } if (i === LENG.n) F(x + i * (a + g) + 4, y + 16, a - 8, 1, '#a86414'); });
}