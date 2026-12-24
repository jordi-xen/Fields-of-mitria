'use strict';
/* ===== Coger cosas: solo con la tecla E. Nada se recoge al pasar, con el ratón ni con Espacio ===== */
const DELSUELO = new Set(['pebble', 'branch', 'forage']);
const seCoge = o => DELSUELO.has(o.t) || o.t === 'glow' || (o.t === 'crop' || o.t === 'hve') && !!o.ripe || o.t === 'tree' && o.fr > 0 || o.t === 'bush' && !!o.b && !o.pk || o.t === 'beehive' && !!o.ready || o.t === 'preserves' && !!o.item && o.d >= 1;
const idSuelto = o => o.t === 'forage' ? o.id : o.t === 'pebble' ? 'stone' : 'wood';
const enSuelo = () => { const p = P(); return G.map.ents.filter(e => e.k === 'drop' && !e.dead && !e.tira && e.l > -1 && dist(e.x, e.y, p.x, p.y - 4) < 40).sort((a, b) => dist(a.x, a.y, p.x, p.y) - dist(b.x, b.y, p.x, p.y)); };
function sueltoCerca() { // la rama, piedra o planta más próxima
  const p = P(), m = G.map; let r = null, bd = 22; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const o = m.at((p.x >> 4) + i, (p.y - 3 >> 4) + j); if (!o || !DELSUELO.has(o.t)) continue; const d = dist(o.x * 16 + 8, o.y * 16 + 11, p.x, p.y); if (d < bd) { bd = d; r = o; } } return r;
}
const misionCerca = () => qoList().some(o => o.map === G.map.id && !o.lit && dist(o.x, o.y, P().x, P().y) < 28);
const interactE = interact; interact = function (soft) {
  if (!just.e || deVisita() || misionCerca()) return interactE(soft);
  const L = enSuelo(), si = L.filter(e => cabe(e.id)); if (si.length) { for (const e of si) e.tira = 1; return; }
  const o = sueltoCerca(); if (o && cabe(idSuelto(o))) return recoge(o);
  if (L.length || o) { msg('Mochila llena'); sfx('no'); if (o) { const [x, y] = tileT(); if (G.map.at(x, y) === o) return; } } return interactE(soft);
};
TIPS.push('Para coger algo del suelo, acércate y pulsa E.');/* lo que dejes en el suelo del valle sigue ahí al volver a cargar */
const saveCg = save; save = function () { const v = G.maps && G.maps.valle; if (v && P()) P().suelo = v.ents.filter(e => e.k === 'drop' && !e.dead).slice(-300).map(e => [e.id, Math.round(e.x), Math.round(e.y), e.n || 1]); return saveCg.apply(this, arguments); };
const loadCg = load; load = function () { const r = loadCg.apply(this, arguments); if (r && G.maps.valle) for (const [id, x, y, n] of P().suelo || []) if (ITEMS[id]) G.maps.valle.ents.push({ k: 'drop', id, x, y, n, vx: 0, vy: 0, z: 0, vz: 0, l: 0 }); return r; };