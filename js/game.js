'use strict';
/* ===== Estado, simulación y dibujo del mundo ===== */
const SAVEK = 'mitria_save_v1';
var G = { mode: 'title', t: 0, sea: 0, night: 0, map: null, fx: [], msgs: [], npcs: [], animals: [], ui: null, dlg: null, shake: 0, cam: { x: 0, y: 0 }, lights: [] };
const P = () => G.p, TOOLS = ['axe', 'pick', 'hoe', 'can', 'sword', 'shovel', 'rod', 'net'];
const lvl = k => Math.min(10, Math.floor(Math.sqrt((G.p.sk[k] || 0) / 30)));
const msg = (s, ic) => { const m = G.msgs.find(q => q.s === s); if (m) { m.t = 4; m.n++; } else G.msgs.push({ s, ic, t: 4, n: 1 }); if (G.msgs.length > 6) G.msgs.shift(); };
const stat = (k, n = 1) => G.p.st[k] = (G.p.st[k] || 0) + n;
function addXp(k, n) { const a = lvl(k); G.p.sk[k] = (G.p.sk[k] || 0) + n; if (lvl(k) > a) { msg(`¡${SKILLS.find(s => s[0] === k)[1]} sube a nivel ${lvl(k)}!`); sfx('level'); burst(P().x, P().y - 20, '#ffe07a', 20); } }
const floatT = (s, x, y, c = '#fff') => G.fx.push({ k: 't', s, x, y, c, l: 1 });
function burst(x, y, c, n = 8, sp = 50) { for (let i = 0; i < n; i++) { const a = R() * TAU, v = R() * sp; G.fx.push({ k: 'p', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, g: 160, c: R() < .5 ? c : '#' + (sh(c, .3) & 0xffffff).toString(16).padStart(6, '0').replace(/(..)(..)(..)/, '$3$2$1'), l: .4 + R() * .4, s: 1 + (R() * 2 | 0) }); } }

/* ---- inventario ---- */
const maxSt = id => ITEMS[id].cat === 'tool' ? 1 : 999;
function give(id, n = 1, quiet) {
  const p = P(); if (id === 'gold') { p.gold += n; return 0; } if (id === 'essence') { p.ess += n; if (!quiet) msg(`+${n} esencia`, 'essence'); return 0; }
  let s = p.inv.find(q => q && q.id === id && ITEMS[id].cat !== 'tool'); if (s) s.n += n; else { const i = p.inv.findIndex(q => !q); if (i < 0) { msg('Mochila llena'); return n; } p.inv[i] = { id, n }; }
  if (!p.seen[id]) p.seen[id] = 1; if (!quiet) msg(`+${n} ${ITEMS[id].name}`, id); return 0;
}
const isId = (s, id) => s && (id === '*fish' ? ITEMS[s.id].cat === 'fish' : s.id === id);
const count = id => id === 'gold' ? P().gold : id === 'essence' ? P().ess : P().inv.reduce((a, s) => a + (isId(s, id) ? s.n : 0), 0);
function take(id, n = 1) { if (id === 'gold') { P().gold -= n; return; } if (id === 'essence') { P().ess -= n; return; } const v = P().inv; for (let i = 0; i < v.length && n > 0; i++) if (isId(v[i], id)) { const k = Math.min(n, v[i].n); v[i].n -= k; n -= k; if (!v[i].n) v[i] = null; } }
const canPay = need => Object.entries(need).every(([k, n]) => count(k) >= n), pay = need => { for (const k in need) take(k, need[k]); };
const hand = () => P().inv[P().row * 10 + P().sel];
function drop(id, n, x, y) { for (let i = 0; i < n; i++) G.map.ents.push({ k: 'drop', id, x, y, vx: (R() - .5) * 70, vy: (R() - .5) * 40, z: 6, vz: 60 + R() * 40, l: 0 }); }
const sellP = id => { const i = ITEMS[id]; return Math.max(1, Math.floor(i.price * (i.cat === 'seed' || i.cat === 'place' ? .4 : i.cat === 'crop' ? 1 + lvl('farm') * .03 : i.cat === 'fish' ? 1 + lvl('fish') * .03 : 1))); };

/* ---- partida ---- */
function newGame(look, name) {
  G.seed = ri(1, 1e9); G.day = 1; G.sea = 0; G.year = 1; G.min = 480; G.weather = 'sun'; G.maps = interiors(); G.maps.valle = genValle(G.seed); G.animals = []; G.ship = []; G.letters = [{ f: 'Olmo', s: `Bienvenid@ al valle, ${name}.\n\nLa casa era de quien encendía el Faro. Desde que se apagó, la Bruma baja de noche y trae sombras.\n\nCome, bebe, enciende un fuego y no camines a oscuras. Todo lo demás se aprende.\n\nTe dejo herramientas viejas y semillas. — Olmo` }];
  G.p = { name, look, x: 29 * 16 + 8, y: 16 * 16, dir: 0, hp: 100, en: 100, food: 90, water: 90, temp: 55, inv: Array(30).fill(null), row: 0, sel: 0, gold: 250, ess: 5, oil: 100, lan: false, canW: 30, tl: Object.fromEntries(TOOLS.map(t => [t, 0])), sk: {}, fr: {}, don: {}, gd: {}, spells: { home: 1 }, st: {}, q: 0, maxCave: 0, seen: {} };
  for (const t of ['hoe', 'can', 'axe', 'pick', 'sword', 'shovel', 'rod', 'net']) give(t, 1, 1); give('s_turnip', 8, 1); give('toast', 3, 1); give('wood', 5, 1); give('torch', 3, 1); give('oil', 2, 1);
  setup(); dailySpawn(true); makeReq(); goMap('valle', 29, 15); G.ui = null; G.mode = 'play'; G.intro = 1;
}
function setup() {
  G.npcs = Object.keys(NPCS).map(id => { const n = NPCS[id]; P().fr[id] = P().fr[id] || { pts: 0 }; const h = sched(id); return { k: 'npc', id, map: h[1], x: h[2] * 16 + 8, y: h[3] * 16 + 12, dir: 0, an: 0 }; });
  G.cat = { k: 'cat', x: 37 * 16, y: 16 * 16, st: 0, tt: 0 }; G.maps.museum.objs.forEach(o => { if (o.t === 'display') o.item = Object.keys(P().don).slice(-12)[o.n]; });
}
function sched(id) { const h = NPCS[id].h, hr = G.min / 60; let r = h[h.length - 1]; for (const s of h) if (hr >= s[0]) r = s; return r; }
function save() {
  const sm = m => ({ g: rle(m.g), wet: rle(m.wet), o: m.objs.map(({ sk, tr, ...o }) => o) });
  try { localStorage.setItem(SAVEK, JSON.stringify({ v: 1, seed: G.seed, day: G.day, sea: G.sea, year: G.year, min: G.min, weather: G.weather, p: G.p, animals: G.animals, ship: G.ship, letters: G.letters, req: G.req, valle: sm(G.maps.valle), house: sm(G.maps.house) })); return true; } catch (e) { msg('No se pudo guardar: ' + e.message); return false; }
}
function rle(a) { const o = []; for (let i = 0; i < a.length;) { let j = i; while (j < a.length && a[j] === a[i]) j++; o.push(a[i], j - i); i = j; } return o; }
function unrle(o, a) { let k = 0; for (let i = 0; i < o.length; i += 2) { a.fill(o[i], k, k + o[i + 1]); k += o[i + 1]; } }
function load() {
  const s = JSON.parse(localStorage.getItem(SAVEK)); if (!s) return false;
  for (const k of ['seed', 'day', 'sea', 'year', 'min', 'weather', 'p', 'animals', 'ship', 'letters', 'req']) G[k] = s[k];
  G.maps = interiors(); G.maps.valle = genValle(G.seed); for (const id of ['valle', 'house']) { const m = G.maps[id]; unrle(s[id].g, m.g); unrle(s[id].wet, m.wet); m.objs = []; m.occ.clear(); s[id].o.forEach(o => m.add(o)); }
  P().fishg = null; P().act = null; P().dead = 0; P().inv0 = 0; setup(); goMap('house', 3, 5); G.ui = null; G.mode = 'play'; return true;
}
function goMap(id, x, y) { if (typeof id === 'string') G.map = G.maps[id]; else G.map = id; const p = P(); p.x = x * 16 + 8; p.y = y * 16 + 12; p.fishg = null; G.map.ents = G.map.ents.filter(e => e.k !== 'mon' || G.map.cave); G.fade = 1; AU.mode = curMusic(); camera(1); }
const curMusic = () => G.map.cave ? (G.map.lv === 24 ? 'boss' : 'cave') : G.night > .6 ? 'night' : (G.map.id !== 'valle' && G.map.id !== 'house') || (P().x > 78 * 16 && P().y < 54 * 16) ? 'town' : 'day';
function enterCave(l) { const m = genCave(l); G.maps.cave = m; goMap('cave', ...m.start); P().maxCave = Math.max(P().maxCave, l); sfx('door'); G.banner = { s: `Nivel ${l}`, u: ['Galerías de raíz', 'Cámaras heladas', 'Venas de magma', 'El nido de la Bruma'][m.biome], t: 3 }; if (!P().lan) msg('Está muy oscuro. Pulsa F para encender el farol.'); }
const isMist = () => G.day % 7 === 0;

/* ---- cambio de día ---- */
function nextDay(faint) {
  const v = G.maps.valle, p = P(), rep = []; let gain = 0; for (const s of G.ship) gain += sellP(s.id) * s.n; if (gain) { p.gold += gain; rep.push(`Caja de envíos: +${gain} de oro`); stat('sold', gain); } G.ship = [];
  const rained = ['rain', 'storm', 'snow'].includes(G.weather); G.day++; let changed = false; if (G.day > 28) { G.day = 1; G.sea = (G.sea + 1) % 4; if (!G.sea) G.year++; changed = true; v.ch = {}; rep.push(`Empieza ${SEASONS[G.sea].toLowerCase()}`); }
  const scare = v.objs.filter(o => o.t === 'scarecrow'); let dead = 0, crow = 0;
  for (const o of v.objs.slice()) {
    if (o.t === 'crop') { const c = CROPS[o.c]; if (!c.seasons.includes(G.sea)) { v.del(o); dead++; continue; } if (v.wet[v.i(o.x, o.y)] || rained) growCrop(o); if (o.age > 1 && R() < .04 && !scare.some(s => dist(s.x, s.y, o.x, o.y) < 9)) { v.del(o); crow++; } }
    if (o.t === 'tree') { if (o.age < 3) { o.gd = (o.gd || 0) + 1; if (o.gd % 3 === 0 && (o.age > 0 || v.free(o.x, o.y) || 1)) o.age++; o.hp = 10; } else if (['appletree', 'cherrytree', 'orangetree'].includes(o.k)) o.fr = G.sea === 3 ? 0 : Math.min(3, (o.fr || 0) + 1); }
    if (o.t === 'stump' && R() < .06) v.del(o);
    if (o.t === 'beehive' && G.sea < 3) { o.d = (o.d || 0) + 1; if (o.d >= 3) o.ready = 1; }
    if (o.t === 'preserves' && o.item) o.d = (o.d || 0) + 1;
  }
  if (dead) rep.push(`${dead} cultivos no resistieron el cambio de estación`); if (crow) rep.push(`Los cuervos se comieron ${crow} cultivo(s)`);
  G.weather = isMist() ? 'mist' : pick([['sun', 'sun', 'sun', 'rain', 'wind'], ['sun', 'sun', 'sun', 'sun', 'storm'], ['sun', 'sun', 'rain', 'wind', 'wind'], ['sun', 'snow', 'snow', 'sun']][G.sea]); if (G.day === 1) G.weather = 'sun';
  v.wet.fill(['rain', 'storm'].includes(G.weather) ? 1 : 0); for (const o of v.objs) if (o.t === 'sprinkler' || o.t === 'sprinkler2') { const r = o.t === 'sprinkler' ? 1 : 2; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (v.gt(o.x + i, o.y + j) === GR.TILL) v.wet[v.i(o.x + i, o.y + j)] = 1; } v.ch = {};
  // animales
  const tr = v.objs.filter(o => o.t === 'trough'); for (const a of G.animals) { let fed = a.fed || (G.sea < 3 && !rained); if (!fed) { const q = tr.find(o => o.n > 0); if (q) { q.n--; fed = 1; } } a.d = (a.d || 0) + 1; if (fed && a.d >= ANIM[a.t][2]) { a.prod = 1; a.d = 0; } a.love = clamp((a.love || 0) + (a.pet ? 6 : -2) + (fed ? 1 : -6), 0, 100); a.pet = a.fed = 0; }
  for (const id in p.fr) { p.fr[id].talk = 0; p.fr[id].gift = 0; }
  dailySpawn(changed); makeReq();
  if (G.day === 3 && G.year === 1 && !G.sea) G.letters.push({ f: 'Vera', s: 'Las sombras temen la luz. Un farol encendido las frena; una hoguera las deshace.\n\nCada séptima noche la Bruma se espesa. Ese día no salgas sin aceite.\n\n— V.' });
  if (G.day === 8 && !G.sea && G.year === 1) G.letters.push({ f: 'Lavanda', s: 'He traducido otra tablilla: «Cuatro la guardaban. Cuatro la olvidaron.»\n\nCreo que habla de las estatuas aladas del valle. ¿Has probado a dejarles algo?' });
  v.objs.find(o => o.t === 'mailbox').mail = G.letters.length;
  p.hp = faint ? 50 : 100; p.en = faint ? 55 : 100; p.food = Math.max(12, p.food - 18); p.water = Math.max(12, p.water - 22); p.temp = 55; G.min = 360; v.ents = v.ents.filter(e => e.k === 'drop');
  G.npcs.forEach(n => { const h = sched(n.id); n.map = h[1]; n.x = h[2] * 16 + 8; n.y = h[3] * 16 + 12; n.D = null; });
  rep.push('Hoy: ' + { sun: 'cielo despejado', rain: 'lluvia', storm: 'tormenta', snow: 'nieve', wind: 'viento', mist: 'NOCHE DE BRUMA. Enciende luces' }[G.weather]); G.report = { l: rep, t: 6 }; save();
}
function growCrop(o) { const c = CROPS[o.c]; if (o.ripe) return; o.age++; if (o.age >= c.days) { o.ripe = 1; o.st = 4; } else o.st = Math.min(3, 1 + Math.floor(o.age / c.days * 3)); }
function dailySpawn(big) {
  const v = G.maps.valle, near = (o, n) => v.objs.reduce((a, q) => a + (q.t === o ? 1 : 0), 0) < n, spot = (t = [0]) => { for (let k = 0; k < 40; k++) { const x = ri(5, 122), y = ri(8, 92); if (t.includes(v.gt(x, y)) && v.free(x, y)) return [x, y]; } return null; };
  v.objs.filter(o => o.t === 'forage' && R() < .4 || o.t === 'dig' || (big && o.t === 'forage')).forEach(o => v.del(o));
  const put = (t, n, max, f, gr) => { for (let i = 0; i < n && near(t, max); i++) { const s = spot(gr); if (s) v.add({ t, x: s[0], y: s[1], ...f() }); } };
  put('forage', 14, 40, () => ({ id: pick(FORAGE[G.sea]) })); for (let i = 0; i < 5; i++) { const x = ri(60, 122), y = ri(80, 90); if (v.gt(x, y) === GR.SAND && v.free(x, y)) v.add({ t: 'forage', id: pick(['shell', 'shell', 'coral', 'nautilus']), x, y }); }
  put('x', 3, 8, () => ({}), [0, 4]); put('branch', 5, 60, () => ({})); put('rock', 3, 70, () => ({ v: ri(0, 3), hp: 3 })); put('weed', 6, 160, () => ({})); put('tree', 1, 420, () => ({ k: pick(['oak', 'pine', 'teal']), age: 0, hp: 10 }));
  for (let i = 0; i < 7; i++) { const x = ri(105, 115), y = ri(61, 66); if (v.free(x, y)) v.add({ t: 'dig', x, y }); }
}
function makeReq() { const pool = ['wood', 'stone', 'clay', 'coal', 'resin', 'c_ore', 'c_bar', 'egg', 'f_carp', 'f_perch', 'f_sardine', 'b_white', 'b_lady', 'slime', 'glowcap', 'quartz', ...FORAGE[G.sea], ...Object.values(CROPS).filter(c => c.seasons.includes(G.sea) && c.id !== 'mistbloom').map(c => c.id)]; G.req = [0, 1, 2].map(() => { const id = pick(pool), it = ITEMS[id], n = it.price > 60 ? 1 : it.price > 15 ? ri(1, 4) : ri(5, 12); return { id, n, npc: pick(Object.keys(NPCS)), gold: Math.floor(it.price * n * 1.7 + 40) }; }); const b = G.maps.valle.objs.find(o => o.t === 'board'); if (b) b.mail = 1; }

/* ---- entorno ---- */
const LIGHTS = { torch: [46, '#ffb060'], campfire: [74, '#ff9a4a'], lamp: [64, '#ffd890'], slantern: [54, '#ffcf80'], crystallamp: [62, '#c79aff'], stove: [84, '#ffa050'], glow: [26, '#50d8ff'], crystal: [22, '#a8c0ff'], furnace: [44, '#ff8a3a'] };
function lightOf(o) { const l = LIGHTS[o.t]; if (l) { if ((o.t === 'lamp' || o.t === 'slantern') && G.night < .3 && !G.map.cave) return null; if (o.t === 'furnace' && G.t > (o.hot || 0)) return null; return l; } if (o.t === 'guardian' && o.awake) return [50, '#b98cff']; if (o.t === 'bld' && G.night > .45 && BLD[o.b].win) return [62, '#ffc878']; return null; }
function lanternR() { return count('glantern') ? 120 : 76; }
function litAt(x, y) { for (const l of G.lights) if (dist(x, y, l.x, l.y) < l.r * .8) return true; return false; }
function calcLights() {
  const L = G.lights = [], c = G.cam, p = P(), m = G.map; for (const o of m.objs) { if (Math.abs(o.x * 16 - c.x - VW / 2) > VW / 2 + 140 || Math.abs(o.y * 16 - c.y - VH / 2) > VH / 2 + 140) continue; const l = lightOf(o); if (l) { const [w, h] = footOf(o); L.push({ x: o.x * 16 + w * 8, y: (o.y + h) * 16 - (o.t === 'bld' ? 14 : 12), r: l[0] + ((G.t * 6 + o.x) | 0) % 2 * (o.t === 'crystal' ? 0 : 1), c: l[1], h: o.t === 'campfire' || o.t === 'stove' }); } }
  if (p.lan && p.oil > 0) L.push({ x: p.x, y: p.y - 10, r: lanternR(), c: '#ffd08a', p: 1 }); else if (m.cave) L.push({ x: p.x, y: p.y - 10, r: 26, c: '#6a6a90' }); if (p.orb > 0) L.push({ x: p.x + Math.cos(G.t * 2) * 14, y: p.y - 26, r: 90, c: '#fff0b0', p: 1 });
  if (m.cave) for (let y = c.y >> 4; y < (c.y + VH >> 4) + 1; y++) for (let x = c.x >> 4; x < (c.x + VW >> 4) + 1; x++) if (m.gt(x, y) === GR.LAVA && (x + y) % 2 === 0) L.push({ x: x * 16 + 8, y: y * 16 + 8, r: 34, c: '#ff6a2a' });
  for (const e of m.ents) if (e.t === 'wisp' || e.k === 'orb') L.push({ x: e.x, y: e.y - 8, r: 30, c: e.k === 'orb' ? '#e070ff' : '#ff8a3a', m: 1 }); else if (e.id === 'b_fire') L.push({ x: e.x, y: e.y, r: 12, c: '#d8ff6a', m: 1 });
}
function survive(dm, dt) { // dm: minutos de juego
  const p = P(), m = G.map, run = 1; p.food = Math.max(0, p.food - dm * .05); p.water = Math.max(0, p.water - dm * .075 * (p.temp > 80 ? 2 : 1));
  let t = m.indoor ? 60 : m.cave ? [48, 12, 98, 45][m.biome] : [58, 78, 47, 16][G.sea] - G.night * (G.sea === 1 ? 12 : 20) - (['rain', 'storm', 'snow'].includes(G.weather) ? 12 : 0);
  if (p.warm > 0) { p.warm -= dt; t += 35; } if (count('coat')) t += t < 45 ? 26 : 0; for (const l of G.lights) if (l.h && dist(l.x, l.y, p.x, p.y) < 60) t = Math.max(t, 64); p.tt = t; p.temp += clamp(t - p.temp, -1, 1) * dm * .16;
  let d = 0; if (p.food <= 0) d += .25; if (p.water <= 0) d += .3; if (p.temp < 22) d += .25; if (p.temp > 92) d += .12; if (d) { p.hp -= d * dm; if (R() < dm * .06) { floatT(p.food <= 0 ? '¡Hambre!' : p.water <= 0 ? '¡Sed!' : p.temp < 22 ? '¡Frío!' : '¡Calor!', p.x, p.y - 30, '#ff8a8a'); sfx('hurt'); } if (p.hp <= 0) die(); } else if (p.food > 50 && p.water > 50) { p.hp = Math.min(100, p.hp + dm * .12); }
  if (!p.mv && p.food > 20 && p.water > 20) p.en = Math.min(100, p.en + dm * .22);
  if (p.lan) { p.oil -= dm * (count('glantern') ? .09 : .18); if (p.oil <= 0) { if (count('oil')) { take('oil'); p.oil = 100; msg('Rellenas el farol', 'oil'); } else { p.oil = 0; p.lan = false; msg('El farol se apaga: sin aceite'); sfx('no'); } } }
}
function hurt(n, x, y) { const p = P(); if (p.iv > 0 || p.dead || G.god) return; p.hp -= n; p.iv = .9; const a = Math.atan2(p.y - y, p.x - x); p.kx = Math.cos(a) * 160; p.ky = Math.sin(a) * 160; sfx('hurt'); G.shake = .2; floatT('-' + n, p.x, p.y - 28, '#ff6a6a'); burst(p.x, p.y - 12, '#ff5a6a', 6); p.fishg = null; if (p.hp <= 0) die(); }
function die() { const p = P(); if (p.dead) return; p.dead = 2.2; p.hp = 0; sfx('die'); }
function revive() { const p = P(), lost = Math.floor(p.gold * .1); p.gold -= lost; p.dead = 0; G.min = Math.max(G.min, 1380); goMap('house', 3, 5); nextDay(true); G.report.l.unshift(`Alguien te encontró y te trajo a casa. Pierdes ${lost} de oro.`); }
function eat(id) { const p = P(), i = ITEMS[id]; if (!(i.food || i.water || i.hp || i.en)) return false; if (id === 'wbottle' && p.water > 97) { msg('No tienes sed'); return true; } take(id); p.food = clamp(p.food + (i.food || 0), 0, 100); p.water = clamp(p.water + (i.water || 0), 0, 100); p.hp = clamp(p.hp + (i.hp || 0), 1, 100); p.en = clamp(p.en + (i.en || 0) + (i.food || 0) * .35, 0, 100); if (i.warm) p.warm = i.warm * 3; sfx('eat'); floatT('¡Ñam!', p.x, p.y - 30, '#ffe07a'); return true; }

/* ---- jugador ---- */
const DV = [[0, 1], [0, -1], [1, 0], [-1, 0]];
function tileT() { // casilla objetivo de la herramienta
  const p = P(), a = Math.floor(p.x / 16), b = Math.floor((p.y - 3) / 16); if (G.kb) { const d = DV[p.dir]; return [a + d[0], b + d[1]]; }
  const mx = Math.floor((mouse.x + G.cam.x) / 16), my = Math.floor((mouse.y + G.cam.y) / 16); if (Math.abs(mx - a) <= 1 && Math.abs(my - b) <= 1) return [mx, my]; const an = Math.atan2(my - b, mx - a), q = Math.round(an / (Math.PI / 4)); return [a + Math.round(Math.cos(q * Math.PI / 4)), b + Math.round(Math.sin(q * Math.PI / 4))];
}
function face(tx, ty) { const p = P(), dx = tx * 16 + 8 - p.x, dy = ty * 16 + 8 - p.y + 3; if (Math.abs(dx) > Math.abs(dy)) p.dir = dx > 0 ? 2 : 3; else if (dy || dx) p.dir = dy > 0 ? 0 : 1; }
const boxS = (m, x, y, w = 5) => m.solid(Math.floor((x - w) / 16), Math.floor((y - 5) / 16)) || m.solid(Math.floor((x + w - 1) / 16), Math.floor((y - 5) / 16)) || m.solid(Math.floor((x - w) / 16), Math.floor((y - 1) / 16)) || m.solid(Math.floor((x + w - 1) / 16), Math.floor((y - 1) / 16));
function moveE(e, dx, dy, w = 5) { const m = G.map; let hit = 0; if (dx) { if (!boxS(m, e.x + dx, e.y, w)) e.x += dx; else hit = 1; } if (dy) { if (!boxS(m, e.x, e.y + dy, w)) e.y += dy; else hit = 1; } return hit; }
function upPlayer(dt) {
  const p = P(), m = G.map; p.iv = Math.max(0, (p.iv || 0) - dt); if (p.orb > 0) p.orb -= dt;
  if (p.kx || p.ky) { moveE(p, p.kx * dt, p.ky * dt); p.kx *= .86; p.ky *= .86; if (Math.abs(p.kx) + Math.abs(p.ky) < 8) p.kx = p.ky = 0; }
  if (p.fishg) { upFish(dt); return; }
  if (p.act) { p.act.t += dt; if (!p.act.done && p.act.t > .14) { p.act.done = 1; p.act.f(); } if (p.act && p.act.t > .3) p.act = null; }
  let dx = 0, dy = 0; if (keys.a || keys.ArrowLeft) dx--; if (keys.d || keys.ArrowRight) dx++; if (keys.w || keys.ArrowUp) dy--; if (keys.s || keys.ArrowDown) dy++; p.mv = !!(dx || dy);
  if (p.mv) {
    const slow = p.act ? .35 : 1, run = keys.Shift && p.en > 2, sp = (run ? 118 : 82) * slow * (p.en <= 0 ? .6 : 1) * ([5, 15].includes(m.gt(p.x >> 4, p.y >> 4)) ? 1.12 : 1); if (run) p.en -= dt * 1.4; const k = dx && dy ? .7071 : 1; if (!p.act) p.dir = dx > 0 ? 2 : dx < 0 ? 3 : dy > 0 ? 0 : 1; const bx = p.x, by = p.y; const h = moveE(p, dx * k * sp * dt, dy * k * sp * dt);
    if (h && !(dx && dy)) { // deslizar en esquinas
      const o = 6; if (dx && !boxS(m, p.x + dx * 3, p.y + o)) moveE(p, 0, 40 * dt); else if (dx && !boxS(m, p.x + dx * 3, p.y - o)) moveE(p, 0, -40 * dt); else if (dy && !boxS(m, p.x + o, p.y + dy * 3)) moveE(p, 40 * dt, 0); else if (dy && !boxS(m, p.x - o, p.y + dy * 3)) moveE(p, -40 * dt, 0);
    } p.an = (p.an || 0) + dt * (run ? 11 : 8); const s = Math.floor(p.an); if (s !== p.ls && s % 2) { sfx('step'); if (run) G.fx.push({ k: 'p', x: p.x, y: p.y, vx: -dx * 10, vy: -8, g: 0, c: '#fff8', l: .3, s: 2 }); } p.ls = s;
    const w = m.warps.find(q => q.x === Math.floor(p.x / 16) && q.y === Math.floor((p.y - 3) / 16)); if (w && !G.fade) { sfx('door'); if (w.to === 'cave') { G.cavePos = 1; if (P().maxCave >= 3) { p.y += 18; G.ui = { k: 'lift' }; } else enterCave(1); } else goMap(w.to, w.tx, w.ty); return; }
  } else p.an = 0;
  const o = m.at(p.x >> 4, p.y - 3 >> 4); if (o && o.t === 'forage' && o.near !== 1) grab(o);
  // barra rápida
  for (let i = 0; i < 10; i++) if (just[String((i + 1) % 10)]) { p.sel = i; sfx('click'); } if (mouse.wheel) p.sel = (p.sel + (mouse.wheel > 0 ? 1 : 9)) % 10; if (just.Tab || just.r) { p.row = (p.row + 1) % 3; sfx('click'); }
  if (just.f) { if (p.oil > 0 || count('oil')) { p.lan = !p.lan; if (p.oil <= 0 && count('oil')) { take('oil'); p.oil = 100; } sfx('click'); } else { msg('Sin aceite de farol'); sfx('no'); } }
  if (hudHit()) return;
  if (just[' ']) G.kb = 1; if (mouse.click) { G.kb = 0; G.held0 = 1; } if (!mouse.down) G.held0 = 0; if ((mouse.click || G.held0 && mouse.down && ITEMS[(hand() || {}).id]?.cat === 'tool' && !['rod'].includes(hand().id) || just[' '] || keys[' ']) && !p.act) use(just[' '] || mouse.click);
  if (just.e || mouse.rclick) { G.kb = just.e ? 1 : 0; interact(); }
}
const TPOW = () => 1 + P().tl[hand().id];
function use(fresh) {
  const p = P(), s = hand(), m = G.map; if (!s) { if (fresh) { G.kb = G.kb; interact(1); } return; } const it = ITEMS[s.id], [tx, ty] = tileT();
  if (it.cat === 'tool') {
    if (s.id === 'rod') { if (fresh) castRod(tx, ty); return; } if (p.en <= 0) { if (fresh) { msg('Sin energía: come o descansa'); sfx('no'); } return; } face(tx, ty); p.act = { t: 0, id: s.id, tx, ty, f: () => toolHit(s.id, tx, ty) }; if (s.id === 'sword' || s.id === 'net') { p.act.a = Math.atan2(mouse.y + G.cam.y - p.y + 10, mouse.x + G.cam.x - p.x); if (G.kb) p.act.a = Math.atan2(DV[p.dir][1], DV[p.dir][0]); sfx('swing'); } return;
  }
  if (!fresh) return;
  if (it.crop) { const o = m.at(tx, ty); if (m.gt(tx, ty) === GR.TILL && !o) { if (!CROPS[it.crop].seasons.includes(G.sea)) { msg('No crece en esta estación'); sfx('no'); return; } m.add({ t: 'crop', c: it.crop, x: tx, y: ty, age: 0, st: 0 }); take(s.id); stat('planted'); sfx('dig'); addXp('farm', 1); } else msg('Necesitas tierra labrada'); return; }
  if (it.tree) { if (m.id === 'valle' && m.gt(tx, ty) === 0 && m.free(tx, ty)) { m.add({ t: 'tree', k: it.tree, x: tx, y: ty, age: 0, hp: 10, fr: 0 }); take(s.id); stat('trees'); sfx('dig'); addXp('wood', 4); } else msg('Planta los brotes sobre hierba'); return; }
  if (it.place) { place(it.place, ...placeT()); return; }
  if (s.id === 'oil') { p.oil = 100; take('oil'); msg('Farol lleno', 'oil'); sfx('water'); return; }
  eat(s.id);
}
function placeT() { if (G.kb) return tileT(); const p = P(), x = Math.floor((mouse.x + G.cam.x) / 16), y = Math.floor((mouse.y + G.cam.y) / 16); return dist(x, y, p.x / 16, p.y / 16) < 6 ? [x, y] : tileT(); }
function canPlace(id, x, y) { const m = G.map, [w, h] = footOf({ t: id }); if (!['valle', 'house', 'cave'].includes(m.id)) return false; if (id.startsWith('p_')) return m.id === 'valle' && m.gt(x, y) === 0 && m.in(x, y) && !m.hi[m.i(x, y)]; if (!m.free(x, y, w, h)) return false; const a = Math.floor(P().x / 16), b = Math.floor((P().y - 3) / 16); return WALKO.has(id) || !(a >= x && a < x + w && b >= y && b < y + h); }
function place(id, x, y) { const m = G.map; if (!canPlace(id, x, y)) { sfx('no'); return; } take(id); sfx('chop'); if (id.startsWith('p_')) { m.set(x, y, { p_stone: GR.SLAB, p_cobble: GR.COB, p_dirt: GR.DIRT }[id]); return; } const o = { t: id, x, y, pl: 1 }; if (id === 'chest') { o.inv = Array(30).fill(null); o.col = 0; } if (id === 'trough') o.n = 0; m.add(o); burst(x * 16 + 8, y * 16 + 12, '#d8c8a8', 6); }
function toolHit(id, tx, ty) {
  const p = P(), m = G.map, o = m.at(tx, ty), pw = 1 + p.tl[id], cx = tx * 16 + 8, cy = ty * 16 + 10, cost = (k, n = 2) => p.en = Math.max(0, p.en - n * (1 - lvl(k) * .05)), g = m.gt(tx, ty);
  const pickUp = () => { if (o && o.pl) { if (o.t === 'chest' && o.inv.some(s => s)) { msg('Vacía el cofre primero'); return true; } m.del(o); drop(o.t, 1, cx, cy); sfx('chop'); return true; } return false; };
  if (id === 'sword') {
    cost('combat', .8); const a = p.act ? p.act.a : 0, dm = [6, 10, 16, 24, 36][p.tl.sword] * (1 + lvl('combat') * .08); let hit = 0;
    for (const e of m.ents) if (e.k === 'mon' || e.k === 'crow') { const d = dist(e.x, e.y - 8, p.x, p.y - 10), q = Math.atan2(e.y - 8 - p.y + 10, e.x - p.x); if (d < 32 + (e.r || 6) && Math.abs(Math.atan2(Math.sin(q - a), Math.cos(q - a))) < 1.25) { hit = 1; if (e.k === 'crow') { e.fly = 1; continue; } const cr = R() < .12, n = Math.round(dm * (cr ? 2 : 1) * (.85 + R() * .3)); hitMon(e, n, q, cr); } } if (hit) { sfx('hit'); return; }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const q = m.at(tx + i, ty + j); if (q && ['weed', 'fern', 'flowers'].includes(q.t) && dist(q.x * 16 + 8, q.y * 16 + 8, p.x, p.y) < 30) cut(q); } if (o && o.t === 'barrel') smash(o); return;
  }
  if (id === 'net') { cost('forage', .5); const a = p.act.a; for (const e of m.ents) if (e.k === 'bug' && dist(e.x, e.y, p.x + Math.cos(a) * 16, p.y - 8 + Math.sin(a) * 16) < 20 + p.tl.net * 4) { e.dead = 1; give(e.id); addXp('forage', 5); stat('bugs'); sfx('pick'); burst(e.x, e.y, '#ffffff', 6); } return; }
  if (id === 'can') { if (g === GR.WATER || (o && ['well', 'raincol'].includes(o.t))) { p.canW = 30 + p.tl.can * 25; sfx('water'); msg('Regadera llena'); return; } if (p.canW <= 0) { msg('Regadera vacía: llénala en agua'); sfx('no'); return; } p.canW--; cost('farm', 1); sfx('water'); const r = p.tl.can > 2 ? 1 : 0; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) wet(tx + i, ty + j); if (p.tl.can > 0 && !r) { const d = DV[p.dir]; for (let i = 1; i <= p.tl.can; i++) wet(tx + d[0] * i, ty + d[1] * i); } for (let i = 0; i < 8; i++) G.fx.push({ k: 'p', x: cx + (R() - .5) * 14, y: cy - 10, vx: 0, vy: 30, g: 60, c: '#8ad8ff', l: .3, s: 1 }); return; }
  if (id === 'hoe') { const till = (x, y) => { if (m.id === 'valle' && [0, 1].includes(m.gt(x, y)) && m.free(x, y) && x < 66) { m.set(x, y, GR.TILL); if (['rain', 'storm'].includes(G.weather)) m.wet[m.i(x, y)] = 1; burst(x * 16 + 8, y * 16 + 8, '#b9784a', 5); return 1; } return 0; }; if (till(tx, ty)) { cost('farm'); sfx('dig'); stat('tilled'); const d = DV[p.dir]; for (let i = 1; i <= p.tl.hoe; i++) till(tx + d[0] * i, ty + d[1] * i); } else if (o && o.t === 'weed') cut(o); return; }
  if (id === 'shovel') {
    if (o && (o.t === 'x' || o.t === 'dig')) { cost('arch'); sfx('dig'); burst(cx, cy, '#c98a4e', 12); m.del(o); const l = lvl('arch'), q = R(); addXp('arch', 8); if (q < (o.t === 'dig' ? .6 : .72) + l * .02) { const beach = g === GR.SAND, pool = ARTS.filter(a => m.cave ? 'dko'.includes(a[0]) : beach ? a[0] === 'n' : o.t === 'dig' ? 'ako'.includes(a[0]) : 'ano'.includes(a[0])).sort((a, b) => ITEMS[a].price - ITEMS[b].price), i = Math.floor(Math.pow(R(), 1.6 - l * .08) * pool.length); drop(pool[i], 1, cx, cy); sfx('pick'); stat('arts'); } else drop(pick(['clay', 'peat', 'coal', 'c_ore', 'quartz']), ri(1, 3), cx, cy); return; }
    if (o && o.t === 'crop') { m.del(o); sfx('dig'); return; } if (g === GR.TILL) { m.set(tx, ty, GR.DIRT); m.wet[m.i(tx, ty)] = 0; sfx('dig'); return; }
    if (!o && [GR.DIG, GR.SAND, GR.CF].includes(g)) { cost('arch', 1.5); sfx('dig'); burst(cx, cy, '#c98a4e', 6); if (R() < .18) drop(pick(g === GR.SAND ? ['shell', 'clay'] : ['clay', 'clay', 'stone', 'peat']), 1, cx, cy); return; }
    if (o && o.t === 'tree' && o.age < 2) { m.del(o); sfx('dig'); if (ITEMS['t_' + o.k]) drop('t_' + o.k, 1, cx, cy); } return;
  }
  if (id === 'axe') {
    if (!o) return; o.sk = .25; if (o.t === 'tree') { cost('wood'); sfx('chop'); burst(cx, cy - 10, '#c98a52', 6); for (let i = 0; i < 4; i++) G.fx.push({ k: 'p', x: cx + (R() - .5) * 44, y: cy - 40 - R() * 20, vx: 0, vy: 10, g: 30, c: LEAF[o.k][G.sea], l: 1, s: 2 }); o.hp -= pw * (o.age < 2 ? 10 : 1.6); if (o.hp <= 0) { m.del(o); if (o.age > 1) { m.add({ t: 'stump', x: tx, y: ty, hp: 4 }); const n = 6 + ri(0, 3) + (R() < lvl('wood') * .08 ? 5 : 0); drop('wood', n, cx, cy - 8); if (R() < .45) drop('resin', 1, cx, cy); if (o.k === 'teal' || R() < .1 + lvl('wood') * .02) drop('hardwood', ri(1, 2), cx, cy); if (o.k === 'pine') drop('pinecone', 1, cx, cy); if (R() < .4 && ITEMS['t_' + o.k]) drop('t_' + o.k, 1, cx, cy); if (o.fr) drop(TREES[o.k][1], o.fr, cx, cy); addXp('wood', 10); stat('trees_cut'); G.shake = .15; burst(cx, cy - 30, LEAF[o.k][G.sea], 24, 90); } } return; }
    if (o.t === 'stump') { cost('wood'); sfx('chop'); o.hp -= pw; if (o.hp <= 0) { m.del(o); drop('wood', 3, cx, cy); addXp('wood', 4); } return; } if (o.t === 'branch') { m.del(o); drop('wood', ri(1, 2), cx, cy); sfx('chop'); addXp('wood', 1); return; } if (o.t === 'bush') { sfx('chop'); m.del(o); drop('fiber', 3, cx, cy); if (o.b) drop(G.sea === 1 ? 'blackberry' : FORAGE[G.sea][0], 1, cx, cy); return; } if (['weed', 'fern', 'flowers'].includes(o.t)) return cut(o); if (o.t === 'barrel') return smash(o); pickUp(); return;
  }
  if (id === 'pick') {
    if (!o) { if (g === GR.TILL) { m.set(tx, ty, GR.DIRT); sfx('dig'); } else if (m.id === 'valle' && tx < 66 && (g === GR.SLAB || g === GR.COB)) { drop(g === GR.SLAB ? 'p_stone' : 'p_cobble', 1, cx, cy); m.set(tx, ty, 0); sfx('mine'); } return; } o.sk = .2;
    if (['rock', 'crock', 'ore', 'crystal'].includes(o.t)) { cost('mine'); sfx('mine', .8 + R() * .4); burst(cx, cy - 4, '#d8d0c8', 7); o.hp -= pw; if (o.hp <= 0) { m.del(o); addXp('mine', o.t === 'ore' ? 8 : 3); const ex = R() < lvl('mine') * .07 ? 2 : 0, lv = m.lv || 0; if (o.t === 'ore') { if (o.m === 'coal') drop('coal', ri(2, 3) + ex, cx, cy); else if (o.m === 'gem') drop(pick(lv < 7 ? ['quartz', 'amethyst', 'topaz'] : lv < 13 ? ['emerald', 'topaz', 'sapphire'] : lv < 19 ? ['ruby', 'emerald', 'diamond'] : ['diamond', 'mistgem', 'sapphire']), 1, cx, cy); else drop(o.m + '_ore', ri(2, 4) + ex, cx, cy); } else if (o.t === 'crystal') drop('quartz', ri(1, 2), cx, cy); else { drop('stone', ri(2, 4) + ex, cx, cy); if (R() < .08) drop('coal', 1, cx, cy); if (R() < .04) drop('o_tri', 1, cx, cy); if (o.t === 'crock' && R() < .05) m.ents.push(mkMon('golem', cx, cy + 4, lv)); } burst(cx, cy, '#b8aca0', 14, 80); } return; }
    if (o.t === 'barrel') return smash(o); if (o.t === 'stump') { o.hp -= pw; if (o.hp <= 0) { m.del(o); drop('wood', 2, cx, cy); } sfx('chop'); return; } pickUp();
  }
}
function wet(x, y) { const m = G.map; if (m.gt(x, y) === GR.TILL && !m.wet[m.i(x, y)]) { m.wet[m.i(x, y)] = 1; m.dirty(x, y); const o = m.at(x, y); if (o) addXp('farm', .5); } }
function cut(o) { G.map.del(o); sfx('swing'); burst(o.x * 16 + 8, o.y * 16 + 8, PALS[G.sea].e1, 7); if (R() < .7) drop('fiber', 1, o.x * 16 + 8, o.y * 16 + 8); if (o.t === 'flowers' && R() < .25) drop(FORAGE[G.sea][ri(0, 1)], 1, o.x * 16 + 8, o.y * 16 + 8); }
function smash(o) { G.map.del(o); sfx('chop'); burst(o.x * 16 + 8, o.y * 16 + 8, '#b5713e', 14); drop(pick(['oil', 'coal', 'toast', 'torch', 'c_ore', 'bandage', 'wbottle']), 1, o.x * 16 + 8, o.y * 16 + 8); if (R() < .5) P().gold += ri(4, 20); }
function grab(o) { G.map.del(o); const n = R() < lvl('forage') * .07 ? 2 : 1; give(o.id, n); sfx('pick'); addXp('forage', 5); stat('forage'); }
function harvest(o) { const c = CROPS[o.c]; if (!o.ripe) return false; const n = 1 + (R() < .1 + lvl('farm') * .06 ? 1 : 0); drop(o.c, n, o.x * 16 + 8, o.y * 16 + 8); sfx('pick'); addXp('farm', 6 + c.days); stat('harvest'); if (c.regrow) { o.ripe = 0; o.age = c.days - c.regrow; o.st = 3; } else G.map.del(o); return true; }

/* ---- interacción ---- */
function near(e, d = 26) { return dist(e.x, e.y, P().x, P().y) < d; }
function interact(soft) {
  const p = P(), m = G.map, [tx, ty] = tileT(), mx = mouse.x + G.cam.x, my = mouse.y + G.cam.y, hov = e => G.kb || dist(e.x, e.y - 10, mx, my) < 18;
  const n = G.npcs.filter(q => q.map === m.id && near(q, 34) && hov(q)).sort((a, b) => dist(a.x, a.y, p.x, p.y) - dist(b.x, b.y, p.x, p.y))[0]; if (n) return talk(n);
  if (m.id === 'valle') { const a = G.animals.find(q => near(q, 28) && hov(q)); if (a) return petAn(a); if (near(G.cat, 24) && hov(G.cat)) { sfx('talk'); G.cat.love = 2; G.fx.push({ k: 't', s: '♥', x: G.cat.x, y: G.cat.y - 16, c: '#ff5a8a', l: 1.2 }); stat('cat'); return; } }
  let o = m.at(tx, ty); if (!o && G.kb) { const d = DV[p.dir]; o = m.at(tx + d[0], ty + d[1]); if (o && !['counter', 'board', 'well', 'guardian'].includes(o.t)) o = null; } if (!o && !G.kb) { const ax = Math.floor(mx / 16), ay = Math.floor(my / 16); for (const k of [0, 1, 2]) { const q = m.at(ax, ay + k); if (q && !['tree', 'bld', 'crop'].includes(q.t) && dist(ax, ay + k, p.x / 16, p.y / 16) < 3.4) { o = q; break; } } }
  if (o) {
    const u = (k, x = {}) => { sfx('open'); G.ui = { k, o, ...x }; }; o.sk = .1;
    switch (o.t) {
      case 'crop': return harvest(o); case 'forage': return grab(o); case 'chest': return u('chest'); case 'bench': return u('craft', { full: 1 }); case 'furnace': return u('smelt'); case 'campfire': return u('cook', { basic: 1 }); case 'kitchen': case 'stove': return u('cook');
      case 'bin': return u('bin'); case 'board': o.mail = 0; return u('board'); case 'mailbox': if (G.letters.length) { const l = G.letters.shift(); o.mail = G.letters.length; sfx('open'); G.ui = { k: 'letter', l }; } else msg('No hay correo'); return;
      case 'well': case 'raincol': { p.water = clamp(p.water + 35, 0, 100); p.canW = 30 + p.tl.can * 25; sfx('water'); floatT('+agua', p.x, p.y - 30, '#8ad8ff'); if (hand() && hand().id === 'wbottle' || count('wbottle') < 3) give('wbottle', 1); return; }
      case 'birdbath': case 'fountain': p.water = clamp(p.water + 20, 0, 100); sfx('water'); return; case 'guardian': if (o.gid) return u('guard'); return; case 'bed': case 'tent': if (o.t === 'tent' && o.fix) return msg('Es la tienda de Lavanda'); return ask('', 'Descansar', '¿Dormir hasta mañana? La partida se guardará.', [['Dormir', () => { G.sleep = 1.6; sfx('magic'); }], ['Aún no', () => { }]]);
      case 'counter': { const w = Object.keys(NPCS).find(k => ({ shop: 'brisa', smith: 'tobias', museum: 'lavanda', inn: 'mora' })[o.shop] === k), q = G.npcs.find(z => z.id === w); if (q.map === m.id) return u(o.shop === 'smith' ? 'smith' : o.shop === 'museum' ? 'museum' : 'shop', { shop: o.shop }); return msg(`${NPCS[w].name} no está ahora`); }
      case 'display': return o.item && msg(ITEMS[o.item].name, o.item); case 'hole': return m.lv < 24 && enterCave(m.lv + 1); case 'ladder': goMap('valle', 52, 11); return sfx('door'); case 'lift': return u('lift');
      case 'tchest': if (!o.open) { o.open = 1; sfx('level'); const l = m.lv, cx = o.x * 16 + 8, cy = o.y * 16 + 20; p.gold += 40 + l * 15; drop(pick(['potionh', 'potione', 'oil', 'stew']), 2, cx, cy); drop(pick(ARTS.filter(a => 'dk'.includes(a[0]))), 1, cx, cy); drop(['c_bar', 'i_bar', 'g_bar', 'm_bar'][m.biome], 2, cx, cy); give('essence', 3 + (l / 3 | 0)); } return;
      case 'glow': m.del(o); drop('glowcap', 1, o.x * 16 + 8, o.y * 16 + 8); addXp('forage', 6); return sfx('pick'); case 'beehive': if (o.ready) { o.ready = 0; o.d = 0; give('honey'); sfx('pick'); addXp('farm', 10); } else msg('Las abejas siguen trabajando'); return;
      case 'trough': { const n = Math.min(20 - (o.n || 0), count('hay')); if (n > 0) { take('hay', n); o.n = (o.n || 0) + n; sfx('dig'); } msg(`Heno en el comedero: ${o.n || 0}/20`, 'hay'); return; }
      case 'preserves': { if (o.item && o.d >= 1) { give(o.item, 1); o.item = null; o.d = 0; sfx('pick'); return; } if (o.item) return msg('Listo mañana'); const h = hand(), c = h && ITEMS[h.id]; if (c && (h.id === 'milk' || ((c.cat === 'crop' || c.cat === 'forage' || ['apple', 'cherry', 'orange'].includes(h.id)) && c.food))) { o.item = h.id === 'milk' ? 'cheese' : 'jam'; o.d = 0; take(h.id); sfx('craft'); } else msg('Sostén fruta, un cultivo o leche'); return; }
      case 'tree': if (o.fr > 0) { drop(TREES[o.k][1], o.fr, o.x * 16 + 8, o.y * 16 + 14); o.fr = 0; sfx('pick'); addXp('farm', 6); } return; case 'bush': if (o.b && !o.pk) { drop(G.sea === 1 ? 'blackberry' : FORAGE[G.sea][0], 1, o.x * 16 + 8, o.y * 16 + 14); o.b = 0; sfx('pick'); } return;
      case 'branch': m.del(o); give('wood'); return sfx('pick'); case 'bell': return sfx('level'); case 'signpost': return msg('← Granja · Pueblo → · Excavación y playa ↓'); case 'books': return msg(pick(TIPS)); case 'seat': case 'stool': p.en = Math.min(100, p.en + 2); return msg('Descansas un momento');
      case 'bld': return msg(BLD[o.b].name);
    }
  }
  const g = m.gt(tx, ty); if (g === GR.WATER) { if (m.id === 'valle' && ty > 84 && tx > 58) return msg('Agua salada: no se puede beber'); p.water = clamp(p.water + 20, 0, 100); sfx('water'); floatT('+agua', p.x, p.y - 30, '#8ad8ff'); return; }
  const h = hand(); if (!soft && h && ITEMS[h.id].cat !== 'tool' && !ITEMS[h.id].crop && !ITEMS[h.id].place) eat(h.id);
}
function ask(id, name, text, ch) { delete just.e; delete just[' ']; mouse.click = false; G.dlg = { id, name, text, ch, t: 0 }; }
function talk(n) {
  const p = P(), N = NPCS[n.id], f = p.fr[n.id], h = Math.floor(f.pts / 25); n.dir = Math.abs(p.x - n.x) > Math.abs(p.y - n.y) ? (p.x > n.x ? 2 : 3) : p.y > n.y ? 0 : 1; if (!f.met) f.met = 1; if (!f.talk) { f.talk = 1; f.pts = Math.min(250, f.pts + 5); }
  const lines = N.say.slice(0, 1 + Math.min(3, Math.floor(h / 2) + 1)), extra = G.weather === 'rain' ? ['La lluvia riega por ti. Aprovecha.'] : isMist() ? ['Hoy la Bruma baja. Vuelve pronto a casa.'] : [], text = pick(lines.concat(extra)), it = hand(), ch = [];
  if (it && ITEMS[it.id].cat !== 'tool' && !f.gift) ch.push([`Regalar ${ITEMS[it.id].name}`, () => gift(n.id, it.id)]); if (n.id === 'olmo') ch.push(['Comprar animales', () => G.ui = { k: 'animals' }]); if (n.id === 'vera') ch.push(['Trueque de esencia', () => G.ui = { k: 'shop', shop: 'vera' }]); if (n.id === 'nilo') ch.push(['Ver aparejos', () => G.ui = { k: 'shop', shop: 'nilo' }]);
  const S = { brisa: ['shop', 'shop'], mora: ['inn', 'shop'], tobias: ['smith', 'smith'], lavanda: ['museum', 'museum'] }[n.id]; if (S && n.map === S[0]) ch.push([{ smith: 'Forjar', museum: 'Donar piezas' }[S[0]] || 'Comprar', () => G.ui = { k: S[1], shop: S[0] }]); ch.push(['Adiós', () => { }]); ask(n.id, N.name, text, ch);
}
function gift(id, it) { const f = P().fr[id], N = NPCS[id], k = N.love.includes(it) ? 2 : N.like.includes(it) ? 1 : 0; take(it); f.gift = 1; f.pts = Math.min(250, f.pts + [3, 14, 30][k]); (f.kn = f.kn || {})[it] = k; stat('gifts'); sfx(k ? 'level' : 'talk'); const n = G.npcs.find(q => q.id === id); G.fx.push({ k: 't', s: k ? '♥♥'.slice(0, k) : '…', x: n.x, y: n.y - 34, c: '#ff5a8a', l: 1.6 }); ask(id, N.name, BADG[k], [['De nada', () => { }]]); }
function petAn(a) { if (a.prod) { a.prod = 0; give(ANIM[a.t][1], a.love > 60 && R() < .4 ? 2 : 1); sfx('pick'); addXp('farm', 8); return; } if (!a.pet) { a.pet = 1; G.fx.push({ k: 't', s: '♥', x: a.x, y: a.y - 22, c: '#ff5a8a', l: 1.2 }); sfx('talk'); } else msg(`${a.name}: cariño ${a.love || 0}/100`); }
function cast(id) { const p = P(), s = SPELLS.find(q => q[0] === id), m = G.map; if (p.ess < s[2]) { msg('Falta esencia'); sfx('no'); return; } if (id === 'home' && m.id === 'house') return; p.ess -= s[2]; sfx('magic'); G.ui = null; for (let i = 0; i < 30; i++) { const a = i / 30 * TAU; G.fx.push({ k: 'p', x: p.x, y: p.y - 8, vx: Math.cos(a) * 90, vy: Math.sin(a) * 60, g: 0, c: s[4], l: .7, s: 2 }); } const a = p.x >> 4, b = p.y >> 4; if (id === 'heal') p.hp = Math.min(100, p.hp + 50); if (id === 'orb') p.orb = 60; if (id === 'home') goMap('valle', 29, 15); if (id === 'rain' || id === 'grow') for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { if (id === 'rain') wet(a + i, b + j); else { const o = m.at(a + i, b + j); if (o && o.t === 'crop') growCrop(o); } } }

/* ---- pesca ---- */
function castRod(tx, ty) { const p = P(), m = G.map; face(tx, ty); const d = DV[p.dir]; let w = null; for (let i = 4; i >= 1; i--) { const x = (p.x >> 4) + d[0] * i, y = (p.y - 3 >> 4) + d[1] * i, g = m.gt(x, y); if (g === GR.WATER || g === GR.LAVA) { w = [x, y, g]; break; } } if (!w) { msg('Lanza la caña mirando al agua'); sfx('no'); return; } if (p.en < 3) return msg('Sin energía'); p.en -= 3; sfx('swing'); const b = count('bait'); if (b) take('bait'); p.fishg = { s: 'wait', x: w[0] * 16 + 8, y: w[1] * 16 + 8, lava: w[2] === GR.LAVA, t: (1.5 + R() * 5) * (b ? .5 : 1) * (['rain', 'storm'].includes(G.weather) ? .7 : 1) }; setTimeout(() => sfx('water', .7), 250); }
function upFish(dt) {
  const p = P(), f = p.fishg, act = mouse.click || just[' '] || just.e, hold = mouse.down || keys[' ']; f.t -= dt; if (just.Escape || mouse.rclick) { p.fishg = null; delete just.Escape; return; }
  if (f.s === 'wait') { if (act) { p.fishg = null; return; } if (f.t <= 0) { f.s = 'bite'; f.t = .9; sfx('bite'); } }
  else if (f.s === 'bite') { if (act) { const m = G.map, sea = m.id === 'valle' && f.y > 84 * 16; let pool = f.lava ? FISHES.lava : m.cave ? FISHES.cave : sea ? FISHES.sea : FISHES.river; let id = pool[Math.min(pool.length - 1, Math.floor(Math.pow(R(), 1.5 - lvl('fish') * .07) * pool.length))]; if (isMist() && G.night > .5 && R() < .3) id = 'f_moon'; else if (R() < .07) id = pick(['boot', 'n_glass', 'n_bottle', 'fiber']); f.id = id; f.d = FDIFF[id] || .7; f.s = 'reel'; f.pos = .3; f.v = 0; f.fish = .3; f.ft = .5; f.pr = .35; f.bar = .24 + lvl('fish') * .015 + p.tl.rod * .035; } else if (f.t <= 0) { p.fishg = null; msg('Se escapó…'); sfx('no'); } }
  else if (f.s === 'reel') { f.v += (hold ? 2.6 : -2.4) * dt; f.v *= .97; f.pos += f.v * dt; if (f.pos < 0) { f.pos = 0; f.v = Math.abs(f.v) * .3; } if (f.pos > 1 - f.bar) { f.pos = 1 - f.bar; f.v = 0; } if (f.ft <= 0 || R() < dt * f.d * .5) { f.goal = R() * .9; f.ft = 1; } f.ft -= dt; f.fish = clamp(f.fish + clamp((f.goal || .5) - f.fish, -1, 1) * dt * (.9 + f.d * .7), 0, .94); const ok = f.fish + .03 > f.pos && f.fish + .03 < f.pos + f.bar; f.ok = ok; f.pr += (ok ? .3 : -.2 - f.d * .03) * dt; if (f.pr >= 1) { p.fishg = null; give(f.id); addXp('fish', 8 + f.d * 5); stat('fish'); sfx('level'); p.show = { id: f.id, t: 1.4 }; } else if (f.pr <= 0) { p.fishg = null; msg('El pez rompió el sedal'); sfx('no'); } }
}

/* ---- criaturas ---- */
const MON = { slime0: [16, 6, 34, 'slime'], slime1: [30, 9, 40, 'slime'], slime2: [46, 13, 46, 'slime'], slime3: [64, 16, 52, 'slime'], bat: [14, 7, 62, 'wing'], shroom: [24, 8, 30, 'spore'], golem: [60, 14, 22, 'core'], shade: [26, 10, 38, 'shade'], wisp: [36, 13, 48, 'coal'], boss: [620, 20, 34, null] };
function mkMon(t, x, y, lv = 1) { const M = MON[t], k = 1 + (lv - 1) * .03; return { k: 'mon', t, x, y, hp: M[0] * k, mh: M[0] * k, dmg: Math.round(M[1] * k), sp: M[2], r: t === 'boss' ? 26 : 7, tt: R() * 2, an: R() * 9, vx: 0, vy: 0 }; }
function hitMon(e, n, a, cr) { e.hp -= n; e.fl = .15; if (e.t !== 'boss') { e.kx = Math.cos(a) * 170; e.ky = Math.sin(a) * 170; } e.agg = 1; floatT((cr ? '¡' : '') + n + (cr ? '!' : ''), e.x, e.y - 24, cr ? '#ffd84a' : '#fff'); burst(e.x, e.y - 8, '#fff', 4); if (e.hp <= 0 && !e.dead) { if (e.t === 'boss') return bossEnd(e); e.dead = 1; sfx('die'); burst(e.x, e.y - 8, e.t === 'shade' ? '#7a4fc0' : '#8aff9a', 16, 80); stat('kills'); addXp('combat', 6 + e.mh / 6); const M = MON[e.t]; if (R() < .75) drop(M[3], ri(1, 2), e.x, e.y); if (R() < .3 || e.t === 'shade') P().ess += e.t === 'shade' ? 1 + (isMist() ? 1 : 0) : 1; P().gold += ri(1, 6); if (R() < .06) drop('potionh', 1, e.x, e.y); } }
function bossEnd(e) { e.hp = 1; e.calm = 1; e.tt = 1e9; G.map.ents = G.map.ents.filter(q => q === e || q.k === 'drop'); AU.mode = 'night'; const fin = f => () => { e.dead = 1; stat('boss'); stat('kills'); sfx('level'); burst(e.x, e.y - 30, '#ff8ae0', 80, 200); f(); G.map.add({ t: 'tchest', x: 15, y: 14, fix: 1 }); G.banner = { s: 'La Bruma se aquieta', u: 'El valle vuelve a respirar', t: 5 }; }; ask('', 'La Bruma', 'La criatura baja la cabeza. No ruge: tiembla. En el pecho le late una luz rosa, pequeña y sola. Alzas el farol y ves que nadie se le había acercado tanto en siglos.', [['Compartir la luz del farol', fin(() => { P().st.peace = 1; give('essence', 60); give('mistgem', 3); msg('Las sombras ya no te atacarán'); })], ['Arrancarle el corazón', fin(() => give('heart'))]]); }
function upEnts(dt) {
  const p = P(), m = G.map, peace = p.st.peace;
  for (const e of m.ents) {
    e.an = (e.an || 0) + dt * 6;
    if (e.k === 'drop') { e.l += dt; if (e.z > 0 || e.vz > 0) { e.z += e.vz * dt; e.vz -= 260 * dt; if (e.z < 0) { e.z = 0; e.vz = 0; } e.x += e.vx * dt; e.y += e.vy * dt; } else if (e.l > .5) { const d = dist(e.x, e.y, p.x, p.y - 4); if (d < 44) { const v = 140 * dt / Math.max(d, 1); e.x += (p.x - e.x) * v; e.y += (p.y - 4 - e.y) * v; } if (d < 9) { if (!give(e.id, 1)) { e.dead = 1; sfx('pick'); } else e.l = -3; } } }
    else if (e.k === 'orb') { e.x += e.vx * dt; e.y += e.vy * dt; e.l -= dt; if (e.l < 0) e.dead = 1; if (dist(e.x, e.y, p.x, p.y - 8) < 11) { hurt(e.dmg, e.x, e.y); e.dead = 1; } }
    else if (e.k === 'bug') { e.tt -= dt; if (e.tt < 0) { e.tt = .4 + R(); e.a = R() * TAU; if (dist(e.x, e.y, p.x, p.y) < 34 && p.mv && !keys.Control) e.a = Math.atan2(e.y - p.y, e.x - p.x); } e.x += Math.cos(e.a) * 18 * dt; e.y += (Math.sin(e.a) * 14 + Math.sin(e.an * 1.4) * 14) * dt; e.l -= dt; if (e.l < 0) e.dead = 1; }
    else if (e.k === 'crow') { if (near(e, 46)) e.fly = 1; if (e.fly) { e.x += 90 * dt; e.y -= 60 * dt; e.l -= dt * 4; if (e.l < 0) e.dead = 1; } else { e.l -= dt; if (e.l < 0) { const o = m.at(e.x >> 4, e.y - 2 >> 4); if (o && o.t === 'crop') { m.del(o); msg('¡Un cuervo se comió un cultivo!'); } e.fly = 1; e.l = 6; } } }
    else if (e.k === 'mon') upMon(e, dt, peace);
  }
  m.ents = m.ents.filter(e => !e.dead);
}
function upMon(e, dt, peace) {
  const p = P(), d = dist(e.x, e.y, p.x, p.y), a = Math.atan2(p.y - e.y, p.x - e.x); e.fl = Math.max(0, (e.fl || 0) - dt); e.tt -= dt; if (e.kx) { moveE(e, e.kx * dt, e.ky * dt); e.kx *= .85; e.ky *= .85; if (Math.abs(e.kx) + Math.abs(e.ky) < 10) e.kx = e.ky = 0; return; } if (e.calm) return; let sp = e.sp, vx = 0, vy = 0; if (d < (e.t === 'boss' ? 400 : 110)) e.agg = 1; else if (d > 190) e.agg = 0;
  const T0 = e.t.startsWith('slime') ? 'slime' : e.t; if (T0 === 'shade' && peace) e.agg = 0;
  if (T0 === 'slime' || T0 === 'shroom') { if (e.tt < 0) { e.tt = e.hop ? .5 + R() * .4 : .45; e.hop = !e.hop; e.a = e.agg ? a + (R() - .5) * .5 : R() * TAU; } if (e.hop) { vx = Math.cos(e.a) * sp * 2; vy = Math.sin(e.a) * sp * 2; e.z = Math.sin(e.tt / .45 * Math.PI) * 6; } else e.z = 0; }
  else if (T0 === 'bat') { if (e.agg) { const b = a + Math.sin(e.an * .7) * 1.1; vx = Math.cos(b) * sp; vy = Math.sin(b) * sp; } else { vx = Math.cos(e.an * .3) * 20; vy = Math.sin(e.an * .4) * 20; } e.z = 8 + Math.sin(e.an) * 3; }
  else if (T0 === 'shade') { const lit = litAt(e.x, e.y); e.z = 2 + Math.sin(e.an * .5) * 2; if (lit) { const l = G.lights.filter(q => !q.m).sort((x, y) => dist(x.x, x.y, e.x, e.y) - dist(y.x, y.y, e.x, e.y))[0]; if (l && !l.p) { const b = Math.atan2(e.y - l.y, e.x - l.x); vx = Math.cos(b) * sp; vy = Math.sin(b) * sp; if (R() < dt * 2) { e.hp -= 2; burst(e.x, e.y - 12, '#c79aff', 3); if (e.hp <= 0) e.dead = 1; } } else { vx = Math.cos(a) * sp * .45; vy = Math.sin(a) * sp * .45; } } else if (e.agg) { vx = Math.cos(a) * sp * 1.25; vy = Math.sin(a) * sp * 1.25; } else { vx = Math.cos(e.an * .1) * 14; vy = Math.sin(e.an * .13) * 14; } }
  else if (T0 === 'golem') { if (e.agg) { vx = Math.cos(a) * sp; vy = Math.sin(a) * sp; if (e.tt < 0 && d < 90) { e.tt = 2.4; e.dash = .4; e.a = a; } if (e.dash > 0) { e.dash -= dt; vx = Math.cos(e.a) * 130; vy = Math.sin(e.a) * 130; } } }
  else if (T0 === 'wisp') { if (e.agg) { const b = a + Math.PI / 2, k = d > 70 ? 1 : -.4; vx = Math.cos(a) * sp * k + Math.cos(b) * 20; vy = Math.sin(a) * sp * k + Math.sin(b) * 20; if (e.tt < 0) { e.tt = 2; shoot(e, a, 85); } } e.z = 4 + Math.sin(e.an * .6) * 3; }
  else if (T0 === 'boss') { const ph = e.hp < e.mh * .5; vx = Math.cos(a) * sp * (ph ? 1.4 : 1); vy = Math.sin(a) * sp * (ph ? 1.4 : 1); if (d < 34) vx = vy = 0; if (e.tt < 0) { e.tt = ph ? 1.7 : 2.6; e.n = (e.n || 0) + 1; sfx('magic', .5); if (e.n % 3 === 0) { for (const q of [-1, 1]) if (G.map.ents.filter(z => z.t === 'shade').length < 4) G.map.ents.push(mkMon('shade', e.x + q * 50, e.y + 20, 18)); } else if (e.n % 3 === 1) for (let i = 0; i < (ph ? 16 : 11); i++) shoot(e, i / (ph ? 16 : 11) * TAU + e.n, 70); else for (let i = -2; i <= 2; i++) shoot(e, a + i * .22, 115); } }
  if (['bat', 'shade', 'wisp', 'boss'].includes(T0)) { e.x = clamp(e.x + vx * dt, 20, G.map.w * 16 - 20); e.y = clamp(e.y + vy * dt, 30, G.map.h * 16 - 20); } else moveE(e, vx * dt, vy * dt); e.fx = vx < 0;
  if (d < e.r + 6 && !(T0 === 'shade' && peace)) hurt(e.dmg, e.x, e.y);
}
const shoot = (e, a, v) => G.map.ents.push({ k: 'orb', x: e.x, y: e.y - (e.t === 'boss' ? 26 : 8), vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 4, dmg: Math.round(e.dmg * .7) });
function spawns(dt) {
  const m = G.map, p = P(), v = m.id === 'valle'; if (!v) { if (m.cave && R() < dt * .02 && m.ents.filter(e => e.k === 'bug').length < 2) m.ents.push({ k: 'bug', id: 'b_cave', x: p.x + (R() - .5) * 200, y: p.y + (R() - .5) * 140, tt: 0, a: 0, l: 40 }); return; }
  const at = (d0, d1) => { const a = R() * TAU, d = d0 + R() * (d1 - d0); return [p.x + Math.cos(a) * d, p.y + Math.sin(a) * d]; }; const mon = m.ents.filter(e => e.k === 'mon'), town = p.x > 78 * 16 && p.y < 54 * 16;
  if (G.night > .75 && !(town && !isMist()) && mon.length < (isMist() ? 10 : 5) && R() < dt * (isMist() ? .5 : .16)) { const [x, y] = at(150, 240); if (!m.solid(x >> 4, y >> 4) && !litAt(x, y)) m.ents.push(mkMon(R() < .7 ? 'shade' : 'slime0', x, y, 1 + G.year * 2 + G.sea)); }
  if (G.night < .2) for (const e of mon) { if (e.t === 'shade' && R() < dt) { e.dead = 1; burst(e.x, e.y - 10, '#c79aff', 10); } }
  if (m.ents.filter(e => e.k === 'bug').length < 6 && R() < dt * .35 && !['rain', 'storm', 'snow'].includes(G.weather)) { const [x, y] = at(80, 260), n = G.night > .5, ids = G.sea === 3 ? ['b_snow'] : n ? ['b_fire', 'b_fire', 'b_moth'] : [['b_white', 'b_lady', 'b_blue'], ['b_mon', 'b_beetle', 'b_dragon'], ['b_mon', 'b_lady', 'b_beetle']][G.sea]; if (m.in(x >> 4, y >> 4)) m.ents.push({ k: 'bug', id: pick(ids), x, y, tt: 0, a: 0, l: 40 }); }
  if (G.night < .1 && R() < dt * .02) { const sc = m.objs.filter(o => o.t === 'scarecrow'), c = m.objs.filter(o => o.t === 'crop' && o.age > 1 && !sc.some(s => dist(s.x, s.y, o.x, o.y) < 9)); if (c.length) { const o = pick(c); m.ents.push({ k: 'crow', x: o.x * 16 + 8, y: o.y * 16 + 10, l: 14 }); } }
}
function upNpc(n, dt) {
  const h = sched(n.id), vis = n.map === G.map.id, m = G.map; n.mv = 0; if (G.dlg && G.dlg.id === n.id) return; let [, tm, tx, ty] = h; const there = n.map === tm && (n.x >> 4) === tx && (n.y >> 4) === ty; if (there) { if (vis && R() < dt * .3 && !n.D0) n.dir = pick([0, 0, 2, 3]); return; }
  if (!vis) { n.wait = (n.wait || 0) + dt; if (n.wait > 6 || tm !== G.map.id) { n.wait = 0; n.map = tm; n.x = tx * 16 + 8; n.y = ty * 16 + 12; n.D = null; } else if (tm === G.map.id) { const w = m.id === 'valle' ? m.warps.find(q => q.to === n.map) : m.warps[0]; if (w) { n.x = w.x * 16 + 8; n.y = (w.y + (m.id === 'valle' ? 1 : 0)) * 16 + 12; } else { n.x = tx * 16 + 8; n.y = ty * 16 + 12; } n.map = tm; n.D = null; } return; }
  if (n.map !== tm) { const w = m.warps.find(q => q.to === (m.id === 'valle' ? tm : 'valle')); if (!w) { n.map = tm; return; } tx = w.x; ty = w.y; if ((n.x >> 4) === tx && (n.y >> 4) === ty) { n.map = m.id === 'valle' ? tm : 'valle'; n.x = w.tx * 16 + 8; n.y = w.ty * 16 + 12; n.D = null; return; } }
  const key = m.id + tx + ',' + ty; if (n.D !== key) { n.D = key; n.F = bfs(m, tx, ty, 1); } const cx = n.x >> 4, cy = n.y >> 4, c = n.F[m.i(cx, cy)]; if (c < 0) { n.x = tx * 16 + 8; n.y = ty * 16 + 12; return; } let best = null; for (let k = 0; k < 4; k++) { const [a, b] = DV[k]; if (m.in(cx + a, cy + b)) { const v = n.F[m.i(cx + a, cy + b)]; if (v >= 0 && v < c) { best = [cx + a, cy + b, k]; if (k === n.dir) break; } } } if (!best) return;
  const gx = best[0] * 16 + 8, gy = best[1] * 16 + 12, dx = gx - n.x, dy = gy - n.y, d = Math.hypot(dx, dy) || 1; if (dist(n.x, n.y, P().x, P().y) < 14) return; n.x += dx / d * 42 * dt; n.y += dy / d * 42 * dt; n.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 2 : 3) : dy > 0 ? 0 : 1; n.an += dt * 7; n.mv = 1;
}
function upAnimals(dt) { for (const a of G.animals) { a.tt = (a.tt || 0) - dt; if (a.tt < 0) { a.tt = 1 + R() * 3; a.go = R() < .5; a.a = R() * TAU; } a.an = (a.an || 0) + dt * 6; if (a.go) { const x = a.x + Math.cos(a.a) * 14 * dt, y = a.y + Math.sin(a.a) * 14 * dt; a.fx = Math.cos(a.a) < 0; if (x > 8 * 16 + 8 && x < 19 * 16 - 8 && y > 19 * 16 + 12 && y < 27 * 16 - 2) { a.x = x; a.y = y; } else a.a += 2; } } const c = G.cat, p = P(), d = dist(c.x, c.y, p.x, p.y); c.an = (c.an || 0) + dt * 7; c.mv = 0; if (d > 40 && d < 260) { const v = 60 * dt / d; const x = c.x + (p.x - c.x) * v, y = c.y + (p.y - c.y) * v; if (!G.map.solid(x >> 4, y - 2 >> 4) || G.map.solid(c.x >> 4, c.y - 2 >> 4)) { c.x = x; c.y = y; c.mv = 1; } c.fx = p.x < c.x; } }

/* ---- actualización ---- */
function camera(snap) { const m = G.map, p = P(), mw = m.w * 16, mh = m.h * 16, tx = mw < VW ? (mw - VW) / 2 : clamp(p.x - VW / 2, 0, mw - VW), ty = mh < VH ? (mh - VH) / 2 : clamp(p.y - 12 - VH / 2, 0, mh - VH), c = G.cam; if (snap) { c.fx = tx; c.fy = ty; } c.fx = lerp(c.fx, tx, .16); c.fy = lerp(c.fy, ty, .16); if (Math.abs(c.fx - tx) < .6) c.fx = tx; if (Math.abs(c.fy - ty) < .6) c.fy = ty; c.x = Math.round(c.fx + (G.shake > 0 ? (R() - .5) * 5 : 0)); c.y = Math.round(c.fy + (G.shake > 0 ? (R() - .5) * 5 : 0)); }
function update(dt) {
  const p = P(); G.t += dt; G.shake = Math.max(0, G.shake - dt); G.fade = Math.max(0, (G.fade || 0) - dt * 3); for (const m of G.msgs) m.t -= dt; G.msgs = G.msgs.filter(m => m.t > 0); if (G.banner && (G.banner.t -= dt) < 0) G.banner = null; if (G.report && (G.report.t -= dt) < 0) G.report = null; if (p.show && (p.show.t -= dt) < 0) p.show = null;
  for (const f of G.fx) { f.l -= dt; if (f.k === 't') f.y -= 18 * dt; else { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += (f.g || 0) * dt; } } G.fx = G.fx.filter(f => f.l > 0);
  const h = G.min / 60; G.night = h < 7 ? (7 - h) * .35 : h < 18 ? 0 : clamp((h - 18) / 2.7, 0, 1); calcLights();
  if (G.sleep) { G.sleep -= dt; if (G.sleep <= .7 && !G.slept) { G.slept = 1; if (G.map.id !== 'valle') goMap('house', 3, 5); nextDay(); } if (G.sleep <= 0) { G.sleep = 0; G.slept = 0; } return; }
  if (p.dead) { p.dead -= dt; if (p.dead <= 0) revive(); return; } if (G.ui || G.dlg) { G.held0 = 0; camera(); return; }
  const dm = dt / .7; G.min += dm; if (G.min >= 1560) { msg('Te desplomas de sueño…'); goMap('house', 3, 5); nextDay(true); return; }
  survive(dm, dt); if (p.dead) return; upPlayer(dt); if (G.ui || G.dlg) return; upEnts(dt); for (const n of G.npcs) upNpc(n, dt); if (G.map.id === 'valle') upAnimals(dt); spawns(dt); for (const o of G.map.objs) if (o.sk > 0) o.sk -= dt;
  if ((G.mt = (G.mt || 0) - dt) < 0) { G.mt = 2; AU.mode = curMusic(); const q = QUESTS[p.q]; if (q) { const [a, b] = q.f(p); if (a >= b) { p.q++; for (const k in q.r) give(k, q.r[k]); G.banner = { s: '¡Misión completada!', u: q.t, t: 4 }; sfx('level'); } } }
  if (G.weather === 'storm' && G.map.id === 'valle' && R() < dt * .06) { G.flash = .3; sfx('thunder'); } G.flash = Math.max(0, (G.flash || 0) - dt); camera();
}

/* ---- dibujo del mundo ---- */
const SH = (w, h) => memo('shd' + w + ',' + h, () => { const p = new Pix(w, h); p.ell(w / 2 - .5, h / 2 - .5, w / 2 - 1, h / 2 - 1, '#1d4a58', 1); return p.cv(); });
const cloudS = () => memo('cloud', () => { const p = new Pix(256, 160); for (let y = 0; y < 160; y++) for (let x = 0; x < 256; x++) if (noise(x / 38, y / 26, 4) + noise(x / 14, y / 12, 9) * .25 > .74 && Math.pow((x - 128) / 125, 2) + Math.pow((y - 80) / 78, 2) < 1) p.set(x, y, '#1d4a58'); return p.cv(); });
let LC = null;
function drawWorld() {
  const c = G.cam, m = G.map, p = P(), t = G.t, val = m.id === 'valle'; X.fillStyle = m.cave ? '#' + CAVEB[m.biome].t.slice(1) : '#140c18'; X.fillRect(0, 0, VW, VH);
  const x0 = c.x >> 4, y0 = c.y >> 4, x1 = c.x + VW >> 4, y1 = c.y + VH >> 4; for (let b = Math.max(0, y0 >> 4); b <= Math.min(m.h - 1 >> 4, y1 >> 4); b++) for (let a = Math.max(0, x0 >> 4); a <= Math.min(m.w - 1 >> 4, x1 >> 4); a++) { const lx = Math.min(256, m.w * 16 - a * 256), ly = Math.min(256, m.h * 16 - b * 256); X.drawImage(m.chunk(a, b), 0, 0, lx, ly, a * 256 - c.x, b * 256 - c.y, lx, ly); }
  // agua viva
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const g = m.gt(x, y); if (g === GR.WATER && !(G.sea === 3 && val && y < 84 && false)) { const h = hash(x, y, 1), k = (t * .5 + h * 4) % 4; if (h < .3 && k < 2 && m.gt(x, y - 1) === GR.WATER) { X.fillStyle = k < 1 ? '#a8e6ff' : '#7ad0fa'; const w = 5 + (h * 20 | 0); X.fillRect(x * 16 - c.x + (k * 3 | 0), y * 16 - c.y + 6 + (h * 16 | 0), w, 1); X.fillRect(x * 16 - c.x + 3 + (k * 3 | 0), y * 16 - c.y + 8 + (h * 16 | 0), w - 3, 1); } if (h > .985) { X.fillStyle = '#2a78c0'; const fx = x * 16 - c.x + Math.sin(t * .6 + h * 90) * 14, fy = y * 16 - c.y + 8; X.fillRect(fx | 0, fy | 0, 7, 3); X.fillRect((fx - 2) | 0, (fy + 1) | 0, 2, 1); } if (m.gt(x, y - 1) === GR.FALL) { X.fillStyle = '#eaffff'; for (let i = 0; i < 6; i++) X.fillRect(x * 16 - c.x + i * 3, y * 16 - c.y + (Math.sin(t * 9 + i * 2 + x) * 2 | 0), 3, 3); } } else if (g === GR.FALL) { for (let i = 0; i < 4; i++) { X.fillStyle = i & 1 ? '#eaffff' : '#9ee0ff'; const q = (hash(x, i, 5) * 32 + t * 70) % 20; X.fillRect(x * 16 - c.x + i * 4 + 1, y * 16 - c.y + (q | 0) - 4, 1 + (i & 1), 6); } } else if (g === GR.LAVA && hash(x, y, (t * .7 | 0)) < .12) { X.fillStyle = '#ffe88a'; X.fillRect(x * 16 - c.x + 6, y * 16 - c.y + 6, 3, 2); } }
  // objetivo
  const h = hand(); if (!G.ui && !G.dlg && !p.fishg && h) { const it = ITEMS[h.id]; if (it.place) { const [tx, ty] = placeT(), ok = canPlace(it.place, tx, ty), [w, hh] = footOf({ t: it.place }); G.ghost = { tx, ty, ok, w, h: hh, id: it.place }; } else { G.ghost = null; const [tx, ty] = tileT(); if (it.cat === 'tool' && !['sword', 'net', 'rod'].includes(h.id) || it.crop || it.tree) tileBox(tx, ty, '#fff'); } } else G.ghost = null;
  // lista ordenada
  const L = []; for (const o of m.objs) { const [w, hh] = footOf(o); if (o.x > x1 + 3 || o.x + w < x0 - 3 || o.y + hh < y0 - 1 || o.y > y1 + 6) continue; L.push({ y: o.t === 'rug' || FLAT.has(o.t) || o.t === 'hole' ? -1e5 + o.y : o.t === 'cavemouth' ? o.y * 16 : (o.y + hh) * 16 - (o.t === 'crop' ? 5 : 1), o, w, h: hh }); }
  for (const e of m.ents) L.push({ y: e.k === 'bug' ? e.y + 20 : e.y, e }); for (const n of G.npcs) if (n.map === m.id) L.push({ y: n.y, n }); if (val) { for (const a of G.animals) L.push({ y: a.y, a }); L.push({ y: G.cat.y, a: Object.assign(G.cat, { t: 'cat' }) }); } L.push({ y: p.y, p: 1 }); L.sort((a, b) => a.y - b.y);
  X.globalAlpha = .26; for (const q of L) if (q.o && q.y > 0 && !['weed', 'fern', 'flowers', 'forage', 'dig', 'crop', 'stove', 'bld', 'cavemouth', 'lift', 'ladder', 'painting', 'cal', 'iwin', 'wall', 'counter'].includes(q.o.t)) { const big = q.o.t === 'tree' && q.o.age > 1, w = big ? 50 : q.w * 16 + 4, s = SH(w, big ? 20 : 8); X.drawImage(s, q.o.x * 16 + q.w * 8 - w / 2 - c.x + 3, (q.o.y + q.h) * 16 - (big ? 13 : 5) - c.y); } else if (q.o && q.o.t === 'bld') { X.fillStyle = '#1d4a58'; X.fillRect((q.o.x + q.w) * 16 - c.x + 1, q.o.y * 16 - c.y + 14, 11, q.h * 16 - 12); X.fillRect(q.o.x * 16 - c.x + 4, (q.o.y + q.h) * 16 - c.y + 1, q.w * 16 + 8, 4); } X.globalAlpha = 1;
  const pr = { x: p.x, y: p.y };
  for (const q of L) {
    if (q.o) { const o = q.o, s = objSprite(o); if (!s) continue; const w = s.c.width, hh = s.c.height, sx = o.x * 16 + q.w * 8 - Math.floor(w / 2) - c.x + (o.sk > 0 ? Math.round(Math.sin(o.sk * 60) * 1.5) : 0), sy = (o.y + q.h) * 16 - hh - c.y + (s.dy || 0); const hide = q.y > pr.y && (o.t === 'tree' && o.age > 1 || o.t === 'bld') && pr.x > o.x * 16 + q.w * 8 - w / 2 && pr.x < o.x * 16 + q.w * 8 + w / 2 && pr.y > (o.y + q.h) * 16 - hh + 8; if (hide) X.globalAlpha = .5; X.drawImage(s.c, sx, sy); X.globalAlpha = 1; if (o.t === 'windmill') blades(sx + 23, sy + 26, t); if (o.t === 'dig' && ((t * 2 + o.x) | 0) % 5 === 0) star(sx + 11, sy + 2); if (o.t === 'forage' && ((t * 2 + o.x * 3) | 0) % 7 === 0) star(sx + 12, sy + 2); if (o.t === 'bld' && BLD[o.b].chim && (G.sea === 3 || G.night > .1 || o.b === 'smith')) smoke(sx + BLD[o.b].chim + 7, sy, t); if (o.t === 'campfire' && R() < .08) G.fx.push({ k: 'p', x: o.x * 16 + 8 + R() * 6 - 3, y: o.y * 16, vx: R() * 6 - 3, vy: -22, g: 0, c: '#ffb04a', l: .8, s: 1 }); if (o.t === 'preserves' && o.item && o.d >= 1 || o.t === 'beehive' && o.ready) bubble(sx + w / 2, sy - 2 + Math.sin(t * 4), o.item || 'honey'); }
    else if (q.p) drawPlayer(c, t); else if (q.n) { const n = q.n, N = NPCS[n.id]; person(N.look, n.x - c.x, n.y - c.y, n.dir, n.mv ? Math.floor(n.an) % 4 : 0); const f = p.fr[n.id]; if (!f.talk && near(n, 60)) bubbleT(n.x - c.x, n.y - c.y - 38, f.met ? '…' : '!'); }
    else if (q.a) { const a = q.a, s = beastSprite(a.t, a.go || a.mv ? Math.floor(a.an) % 2 + 1 : 0, a.fx); shadow(a.x - c.x, a.y - c.y, s.width - 6); X.drawImage(s, Math.round(a.x - c.x - s.width / 2), Math.round(a.y - c.y - s.height + 1)); if (a.prod) bubble(a.x - c.x, a.y - c.y - s.height - 2, ANIM[a.t][1]); }
    else drawEnt(q.e, c, t);
  }
  if (p.fishg) drawLine(c, t); if (G.ghost) { const g = G.ghost, s = objSprite({ t: g.id, x: g.tx, y: g.ty }); X.globalAlpha = .65; X.drawImage(s.c, g.tx * 16 + g.w * 8 - (s.c.width >> 1) - c.x, (g.ty + g.h) * 16 - s.c.height - c.y); X.globalAlpha = 1; for (let j = 0; j < g.h; j++) for (let i = 0; i < g.w; i++) tileBox(g.tx + i, g.ty + j, g.ok ? '#9dff9a' : '#ff7a7a'); }
  for (const f of G.fx) if (f.k === 'p') { X.fillStyle = f.c; X.fillRect(Math.round(f.x - c.x), Math.round(f.y - c.y), f.s, f.s); }
  if (val) weather(c, t); lighting(c, m); for (const f of G.fx) if (f.k === 't') T(f.s, f.x - c.x, f.y - c.y, f.c, { al: 'c', out: '#3a2030' });
  if (G.flash > 0) { X.fillStyle = `rgba(255,255,255,${G.flash * 1.6})`; X.fillRect(0, 0, VW, VH); }
}
function tileBox(tx, ty, col) { const x = tx * 16 - G.cam.x, y = ty * 16 - G.cam.y; X.globalAlpha = .22; X.fillStyle = col; X.fillRect(x + 1, y + 1, 14, 14); X.globalAlpha = .95; for (const [a, b, w, h] of [[1, 0, 5, 1], [10, 0, 5, 1], [1, 15, 5, 1], [10, 15, 5, 1], [0, 1, 1, 5], [0, 10, 1, 5], [15, 1, 1, 5], [15, 10, 1, 5]]) X.fillRect(x + a, y + b, w, h); X.globalAlpha = 1; }
const star = (x, y) => { X.fillStyle = '#fff'; X.fillRect(x, y - 2, 1, 5); X.fillRect(x - 2, y, 5, 1); };
const shadow = (x, y, w) => { X.globalAlpha = .28; X.drawImage(SH(w, 6), Math.round(x - w / 2), Math.round(y - 4)); X.globalAlpha = 1; };
function smoke(x, y, t) { for (let i = 0; i < 4; i++) { const k = (t * .35 + i / 4) % 1; X.globalAlpha = (1 - k) * .6; X.fillStyle = '#f4f0f8'; const s = 3 + k * 6 | 0; X.fillRect(x + Math.sin(k * 6 + i) * 4 - s / 2 | 0, y - k * 34 | 0, s, s); } X.globalAlpha = 1; }
function blades(x, y, t) { X.save(); X.translate(x, y); X.rotate(Math.floor(t * 8) / 8 * .8); for (let i = 0; i < 4; i++) { X.rotate(Math.PI / 2); X.fillStyle = '#2b1b2c'; X.fillRect(-2, 0, 4, 32); X.fillRect(1, 7, 10, 25); X.fillStyle = '#b5713e'; X.fillRect(-1, 0, 2, 31); X.fillStyle = '#ffe8c0'; X.fillRect(2, 8, 8, 23); X.fillStyle = '#c98a52'; for (let j = 12; j < 30; j += 5) X.fillRect(2, j, 8, 1); X.fillRect(5, 8, 1, 23); } X.fillStyle = '#6a4030'; X.fillRect(-3, -3, 6, 6); X.restore(); }
function bubble(x, y, id) { x = Math.round(x) - 9; y = Math.round(y) - 20; X.drawImage(memo('bub', () => { const p = new Pix(20, 22); p.ell(9.5, 9, 9, 8, '#fff', 1); p.poly([[8, 16], [12, 16], [10, 20]], '#fff'); return p.outline().cv(); }), x, y); X.drawImage(icon(id), x + 5, y + 4, 11, 11); }
function bubbleT(x, y, s) { x = Math.round(x) - 9; y = Math.round(y + Math.sin(G.t * 4)) - 14; X.drawImage(memo('bub', () => { const p = new Pix(20, 22); p.ell(9.5, 9, 9, 8, '#fff', 1); p.poly([[8, 16], [12, 16], [10, 20]], '#fff'); return p.outline().cv(); }), x, y); T(s, x + 10, y + 6, '#4a2c3a', { al: 'c' }); }
function person(L, x, y, dir, fr) { shadow(x, y, 16); const s = charSprite(L, dir, fr); X.drawImage(s, Math.round(x - 13), Math.round(y - 32)); }
function drawPlayer(c, t) {
  const p = P(), x = p.x - c.x, y = p.y - c.y; if (p.dead) { X.save(); X.translate(Math.round(x), Math.round(y)); X.rotate(-Math.PI / 2); X.drawImage(charSprite(p.look, 0, 0), -13, -20); X.restore(); return; } if (p.iv > 0 && (t * 14 | 0) % 2) return; const a = p.act;
  const tool = () => { if (!a) return; const s = icon(a.id, p.tl[a.id]), k = clamp(a.t / .2, 0, 1); X.save(); X.translate(Math.round(x), Math.round(y - 12)); if (a.a !== undefined) { const an = a.a - 1.3 + k * 2.6; X.rotate(an + Math.PI / 4); X.drawImage(s, 5, -21, 18, 18); X.restore(); X.save(); X.globalAlpha = .5 * (1 - k * .6); X.strokeStyle = '#fff'; X.lineWidth = 3; X.beginPath(); X.arc(x, y - 12, 24, a.a - 1.3, a.a - 1.3 + k * 2.6); X.stroke(); } else if (a.id === 'can') { const d = DV[p.dir]; X.drawImage(p.dir === 3 ? memo('canf' + p.tl.can, () => dsl(TM.can(TIERC[p.tl.can])).flip().cv()) : s, d[0] * 13 - 8, d[1] * 6 - 6); } else { const f = p.dir === 3 ? -1 : 1; X.scale(f, 1); X.rotate(p.dir < 2 ? (p.dir ? -.9 + k * .5 : 1 + k * 1.4) : -1.1 + k * 2); X.drawImage(s, 1, -19, 18, 18); } X.restore(); };
  if (p.dir === 1) tool(); person(p.look, x, y, p.dir, p.mv ? Math.floor(p.an) % 4 : 0); if (p.lan) { const lx = Math.round(x + [8, -9, 7, -8][p.dir]), ly = Math.round(y - 10 + (p.mv ? Math.floor(p.an) % 2 : 0)); X.fillStyle = '#2b1b2c'; X.fillRect(lx - 3, ly - 2, 7, 9); X.fillStyle = '#7a6a50'; X.fillRect(lx - 2, ly - 1, 5, 7); X.fillStyle = '#ffe88a'; X.fillRect(lx - 1, ly, 3, 4); } if (p.dir !== 1) tool();
  if (p.orb > 0) { X.fillStyle = '#fffbd0'; const ox = x + Math.cos(t * 2) * 14 | 0, oy = y - 30 + Math.sin(t * 3) * 3 | 0; X.fillRect(ox - 2, oy - 3, 4, 6); X.fillRect(ox - 3, oy - 2, 6, 4); } if (p.show) { X.drawImage(icon(p.show.id), Math.round(x - 8), Math.round(y - 52)); star(x + 9, y - 50); }
}
function drawEnt(e, c, t) {
  const x = e.x - c.x, y = e.y - c.y; if (x < -60 || y < -60 || x > VW + 60 || y > VH + 90) return;
  if (e.k === 'drop') { shadow(x, y + 2, 10); X.drawImage(icon(e.id), Math.round(x - 6), Math.round(y - 11 - e.z + Math.sin(t * 4 + e.x) * 1), 12, 12); } else if (e.k === 'bug') { const w = Math.abs(Math.sin(e.an * 1.6)) * 5 + 5; X.drawImage(icon(e.id), Math.round(x - w / 2), Math.round(y - 5), Math.round(w), 10); } else if (e.k === 'orb') { X.fillStyle = '#7a2aa8'; X.fillRect(x - 4 | 0, y - 4 | 0, 8, 8); X.fillStyle = '#ff9af0'; X.fillRect(x - 3 | 0, y - 3 | 0, 6, 6); X.fillStyle = '#fff'; X.fillRect(x - 1 | 0, y - 2 | 0, 2, 2); } else if (e.k === 'crow') X.drawImage(beastSprite('crow', e.fly ? 1 : (t * 2 | 0) % 2 * 2, false), Math.round(x - 8), Math.round(y - 14));
  else { const s = beastSprite(e.t, Math.floor(e.an * .6) % 2, e.fx); shadow(x, y, s.width - 6); if (e.t === 'shade') X.globalAlpha = .85; const dy = Math.round(y - s.height + 2 - (e.z || 0)); X.drawImage(s, Math.round(x - s.width / 2), dy); if (e.fl > 0) { X.globalCompositeOperation = 'lighter'; X.drawImage(s, Math.round(x - s.width / 2), dy); X.drawImage(s, Math.round(x - s.width / 2), dy); X.globalCompositeOperation = 'source-over'; } X.globalAlpha = 1; if (e.hp < e.mh && e.t !== 'boss') { X.fillStyle = '#2b1b2c'; X.fillRect(x - 10 | 0, dy - 5, 20, 4); X.fillStyle = '#ff5a6a'; X.fillRect((x - 9) | 0, dy - 4, Math.max(0, 18 * e.hp / e.mh) | 0, 2); } if (e.t === 'boss') G.bossE = e; }
}
function drawLine(c, t) { const p = P(), f = p.fishg, x = p.x - c.x, y = p.y - c.y, d = DV[p.dir], hx = x + d[0] * 16 + (p.dir < 2 ? 6 : 0), hy = y - 26 + d[1] * 6, bx = f.x - c.x, by = f.y - c.y + (f.s === 'bite' ? 3 + Math.sin(t * 30) * 2 : Math.sin(t * 3)); X.strokeStyle = '#8a5030'; X.lineWidth = 2; X.beginPath(); X.moveTo(x + d[0] * 5, y - 10); X.lineTo(hx, hy); X.stroke(); X.strokeStyle = '#fffc'; X.lineWidth = 1; X.beginPath(); X.moveTo(hx, hy); X.quadraticCurveTo((hx + bx) / 2, Math.max(hy, by) + 4, bx, by); X.stroke(); X.fillStyle = '#fff'; X.fillRect(bx - 2 | 0, by - 3 | 0, 4, 5); X.fillStyle = '#e8384a'; X.fillRect(bx - 2 | 0, by - 3 | 0, 4, 2); if (f.s === 'bite') bubbleT(x, y - 38, '!'); }
function weather(c, t) {
  const w = G.weather, wr = (i, sx, sy, a, b) => { const x = ((hash(i, 1) * (VW + 40) + t * sx - c.x * a) % (VW + 40) + VW + 40) % (VW + 40) - 20, y = ((hash(i, 2) * (VH + 40) + t * sy - c.y * b) % (VH + 40) + VH + 40) % (VH + 40) - 20; return [x | 0, y | 0]; };
  if (w === 'sun' || w === 'wind') { X.globalAlpha = .1; const s = cloudS(); for (let i = 0; i < 5; i++) { const x = ((hash(i, 6) * 2300 + t * 7 - c.x) % 2300 + 2300) % 2300 - 300, y = hash(i, 7) * 1500 - c.y; X.drawImage(s, x | 0, y | 0, 512, 320); } X.globalAlpha = 1; }
  if (w === 'rain' || w === 'storm') { X.fillStyle = '#bfe8ff'; X.globalAlpha = .55; for (let i = 0; i < 160; i++) { const [x, y] = wr(i, -90, 420, 1, 1); X.fillRect(x, y, 1, 6); X.fillRect(x - 1, y + 6, 1, 2); if (i % 5 === 0) X.fillRect(x + 7, (y * 7 + i * 31) % VH, 3, 1); } X.globalAlpha = 1; }
  else if (w === 'snow') { X.fillStyle = '#fff'; for (let i = 0; i < 130; i++) { const [x, y] = wr(i, 12 + i % 5 * 5, 34 + i % 7 * 5, 1, 1), s = 1 + (i % 3 === 0); X.fillRect(x + (Math.sin(t + i) * 4 | 0), y, s, s); } }
  else { const n = w === 'wind' ? 46 : 16, cols = [['#ffb3cd', '#ff8ab0', '#ffd8e6'], ['#a8e88a', '#fff6b0', '#ffffff'], ['#e8603a', '#f0a83a', '#c8384a'], ['#ffffff', '#dfeeff', '#ffffff']][G.sea]; for (let i = 0; i < n; i++) { const [x, y] = wr(i, w === 'wind' ? 90 : 22, 16 + i % 4 * 6, 1, 1), k = (t * 3 + i | 0) % 3; X.fillStyle = cols[i % 3]; if (k === 0) X.fillRect(x, y, 4, 2); else if (k === 1) { X.fillRect(x, y, 3, 3); } else { X.fillRect(x, y, 2, 4); } } }
  if (w === 'mist' && G.night > .1) { X.globalAlpha = .17 * G.night; const s = memo('mist', () => { const p = new Pix(256, 128); for (let y = 0; y < 128; y++) for (let x = 0; x < 256; x++) { const v = noise(x / 40, y / 18, 7) + noise(x / 13, y / 8, 2) * .3; if (v > .62 && Math.pow((x - 128) / 126, 2) + Math.pow((y - 64) / 62, 2) < 1) p.set(x, y, '#e8d0ff'); } return p.cv(); }); for (let i = 0; i < 9; i++) { const [x, y] = wr(i, 14 + i * 2, 0, 1, 1); X.drawImage(s, x - 200, y - 90, 512, 220); } X.globalAlpha = 1; }
}
function lighting(c, m) {
  let am; const n = G.night, h = G.min / 60; if (m.cave) am = ['#352b42', '#2c3a5e', '#4e2830', '#3a2c5a'][m.biome]; else if (m.indoor) am = mix('#ffffff', '#8a7aa8', n * .7); else { const dusk = clamp(1 - Math.abs(h - 18.9) / 1.3, 0, 1), base = mix(['rain', 'storm'].includes(G.weather) ? '#a8b8d0' : G.weather === 'mist' ? '#e0d4f0' : '#ffffff', '#33407c', n); am = mix(base, '#ff9a78', dusk * .42); }
  if (am === '#ffffff' || (!m.cave && am === C('#ffffff'))) return; if (!LC || LC.width !== VW || LC.height !== VH) LC = mk(VW, VH); const g = LC.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.fillStyle = typeof am === 'string' ? am : `rgb(${am & 255},${am >> 8 & 255},${am >> 16 & 255})`; g.fillRect(0, 0, VW, VH); g.globalCompositeOperation = 'lighter'; const k = m.cave ? 1 : clamp(n * 1.1 + (m.indoor ? 0 : 0), 0, 1); g.globalAlpha = k * .92; for (const l of G.lights) { const s = lightSprite(Math.round(l.r), l.c); g.drawImage(s, Math.round(l.x - c.x - l.r), Math.round(l.y - c.y - l.r)); } g.globalAlpha = 1; X.globalCompositeOperation = 'multiply'; X.drawImage(LC, 0, 0); X.globalCompositeOperation = 'source-over';
}
