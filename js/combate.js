'use strict';
/* ===== Combate con cuerpo: voltereta (X), esquiva perfecta, tercer golpe en remolino, golpes que pesan y avisos antes del ataque ===== */

/* ---- voltereta: 0,3 s sin recibir daño ---- */
const upPlayerCb = upPlayer; upPlayer = function (dt) {
  const p = P(); p.rcd = Math.max(0, (p.rcd || 0) - dt);
  if (just.x && !p.rueda && !p.rcd && !p.mont && !p.fishg && !p.dead) { let dx = (keys.d || keys.ArrowRight ? 1 : 0) - (keys.a || keys.ArrowLeft ? 1 : 0), dy = (keys.s || keys.ArrowDown ? 1 : 0) - (keys.w || keys.ArrowUp ? 1 : 0); if (!dx && !dy) [dx, dy] = DV[p.dir]; const n = Math.hypot(dx, dy); p.rueda = { t: 0, dx: dx / n, dy: dy / n, L: [] }; p.act = null; p.rcd = .55; sfx('swing', .7); for (let i = 0; i < 7; i++) G.fx.push({ k: 'p', x: p.x + (R() - .5) * 8, y: p.y, vx: -dx * 30 + (R() - .5) * 30, vy: -10 - R() * 14, g: 40, c: '#e8dcc8', l: .35, s: 2 }); }
  const r = p.rueda; if (!r) return upPlayerCb(dt); r.t += dt; const v = 250 * (1 - r.t / .3 * .55) * dt, n = Math.ceil(v / 3); for (let i = 0; i < n; i++) moveE(p, r.dx * v / n, r.dy * v / n); r.L.push([p.x, p.y]); if (r.L.length > 6) r.L.shift(); p.mv = false; if (r.t >= .3) p.rueda = null;
};
const hurtCb = hurt; hurt = function (n, x, y) {
  const p = P(); if (p.rueda) { if (!p.rueda.ok && !(p.iv > 0)) { p.rueda.ok = 1; G.lento = .55; p.contra = G.t + 1.6; floatT('¡Esquiva!', p.x, p.y - 34, '#8af0ff'); sfx('magic', 1.3); } return; } const a = p.hp; hurtCb(n, x, y); if (p.hp < a) G.para = .07;
};
/* ---- espada: cada tercer golpe seguido gira en redondo; tras una esquiva perfecta, el siguiente pega el doble ---- */
const useCb = use; use = function (fresh) { const p = P(), a = p.act; useCb(fresh); if (p.act && p.act !== a && p.act.id === 'sword') { p.combo = G.t - (p.comboT || -9) < .62 ? (p.combo || 0) + 1 : 1; p.comboT = G.t; if (p.combo % 3 === 0) { p.act.giro = 1; sfx('swing', .6); } } };
const toolCb = toolHit; toolHit = function (id, tx, ty) {
  const p = P(), act = p.act; if (id !== 'sword' || !act) return toolCb(id, tx, ty); const M = G.map.ents.filter(e => e.k === 'mon' && !e.dead), hp = M.map(e => e.hp); const r = toolCb(id, tx, ty); let hit = 0;
  M.forEach((e, i) => { const d = dist(e.x, e.y - 8, p.x, p.y - 10); if (act.giro && e.hp === hp[i] && !e.dead && d < 42 + (e.r || 6)) hitMon(e, Math.round([6, 10, 16, 24, 36][p.tl.sword] * 1.3 * (1 + lvl('combat') * .08)), Math.atan2(e.y - 8 - p.y + 10, e.x - p.x), 0); if (e.hp < hp[i]) { hit = 1; if (p.contra > G.t && !e.dead) hitMon(e, Math.round(hp[i] - e.hp), Math.atan2(e.y - p.y, e.x - p.x), 1); } });
  if (hit) { G.para = act.giro || p.contra > G.t ? .09 : .045; G.shake = Math.max(G.shake, act.giro ? .14 : .05); if (p.contra > G.t) p.contra = 0; if (act.giro) sfx('hit', .7); } return r;
};
/* el tiempo se detiene un instante al golpear y se estira tras una esquiva perfecta */
const updateCb = update; update = function (dt) { if (G.para > 0) { G.para -= dt; dt *= .06; } else if (G.lento > 0) { G.lento -= dt; dt *= .35; } updateCb(dt); };

/* ---- estela luminosa y cuerpo rodando ---- */
const estelaCb = (x, y, a0, a1, r0, r1, k, col) => { X.fillStyle = col; X.globalAlpha = k; X.beginPath(); const n = 14; for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); X[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r1, y + Math.sin(a) * r1 * .86); } for (let i = n; i >= 0; i--) { const a = lerp(a0, a1, i / n), r = lerp(r1, r0, i / n); X.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * .86); } X.fill(); X.globalAlpha = 1; };
const drawPlayerCb = drawPlayer; drawPlayer = function (c, t) {
  const p = P(), r = p.rueda, a = p.act, x = p.x - c.x, y = p.y - c.y; if (r && !p.dead) {
    const s = charSprite(p.look, p.dir, 1); r.L.forEach(([u, v], i) => { X.globalAlpha = .06 + i * .05; X.drawImage(s, Math.round(u - c.x - 13), Math.round(v - c.y - 30)); }); X.globalAlpha = 1; const k = r.t / .3; shadow(x, y, 16); X.save(); X.translate(Math.round(x), Math.round(y - 12 - Math.sin(k * Math.PI) * 7)); X.rotate((r.dx < 0 || !r.dx && r.dy < 0 ? -1 : 1) * Math.floor(k * 8) / 8 * TAU); X.drawImage(s, 0, 0, 26, 34, -11, -14, 22, 28); X.restore(); return;
  }
  drawPlayerCb(c, t); if (!a || a.a === undefined || p.dead) return; const k = clamp(a.t / .22, 0, 1), f = 1 - k * k, w = a.giro ? TAU * .96 : 2.7, a1 = a.a - w / 2 + w * Math.min(1, k * 1.25), a0 = a1 - Math.min(w, 2.1 + (a.giro ? 3.4 : 0)) * Math.min(1, k * 1.5), R1 = a.giro ? 42 : 31, C1 = p.contra > G.t ? ['#8af0ff', '#e8ffff'] : a.giro ? ['#ffb84a', '#fff4c8'] : ['#bcd8ff', '#ffffff']; estelaCb(x, y - 12, a0, a1, R1 - 6, R1 + 2, f * .8, C1[0]); estelaCb(x, y - 12, lerp(a0, a1, .35), a1, R1 - 19, R1 - 1, Math.min(1, f * 1.15), C1[1]); if (a.giro) LUX.extra.push({ x: p.x, y: p.y - 12, r: 78 * f + 10, c: '#ffc060', k: f, siempre: G.night > .3 || G.map.cave ? 1 : 0, m: 1 });
};
/* ---- avisos: un aro se cierra en el suelo justo antes de embestir o disparar ---- */
const AVISA = { golem: 90, wisp: 190, boss: 400 }; const drawEntCb = drawEnt; drawEnt = function (e, c, t) {
  if (e.k === 'mon' && e.agg && !e.calm) { const T0 = typeof MODO !== 'undefined' && MODO[e.t] || e.t, d = AVISA[T0]; if (d && e.tt < .5 && e.tt > -.1 && dist(e.x, e.y, P().x, P().y) < d) { const k = 1 - Math.max(0, e.tt) / .5, x = Math.round(e.x - c.x) + .5, y = Math.round(e.y - c.y) + .5, r = (e.r || 8) + 26 * (1 - k); X.strokeStyle = '#ff5a4a'; X.lineWidth = 2; X.globalAlpha = .3 + k * .65; X.beginPath(); X.ellipse(x, y, r + 5, (r + 5) * .5, 0, 0, TAU); X.stroke(); X.globalAlpha = 1; } }
  if (e.k === 'orb' && LUX.on) { const x = e.x - c.x, y = e.y - c.y; for (let i = 3; i > 0; i--) { X.globalAlpha = .5 - i * .12; LUX.punto(Math.round(x - e.vx * .03 * i) - 2, Math.round(y - e.vy * .03 * i) - 2, 4, 4, '#d060ff'); } X.globalAlpha = 1; }
  drawEntCb(e, c, t);
};
