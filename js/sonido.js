'use strict';
/* ===== Sonido: eco de sala, colchón de acordes, tema de fiesta y ambiente (viento, lluvia, agua, pájaros, grillos, fuego) ===== */
AU.amb = {}; const startSo = AU.start; AU.start = function () { const nuevo = !this.ctx; startSo.call(this); if (nuevo && this.ctx) try { this.sala(); } catch (e) { console.error(e); } };
AU.sala = function () {
  const c = this.ctx, n = c.sampleRate * 2.6 | 0, ir = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); let u = 0; for (let i = 0; i < n; i++) { u += ((R() * 2 - 1) - u) * .45; d[i] = u * Math.pow(1 - i / n, 3.2); } }
  const cv2 = c.createConvolver(); cv2.buffer = ir; const sal = c.createGain(); sal.gain.value = .8; cv2.connect(sal); sal.connect(c.destination); this.ecoM = c.createGain(); this.ecoM.gain.value = .3; this.mus.connect(this.ecoM); this.ecoM.connect(cv2); this.ecoS = c.createGain(); this.ecoS.gain.value = .06; this.sfxg.connect(this.ecoS); this.ecoS.connect(cv2);
  this.bus = c.createGain(); this.bus.connect(c.destination); this.bus.connect(this.ecoS); this.fil = c.createBiquadFilter(); this.fil.type = 'lowpass'; this.fil.frequency.value = 1100; this.fil.connect(this.mus);
  const L = c.sampleRate * 4, b = c.createBuffer(1, L, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < L; i++) d[i] = R() * 2 - 1; for (let i = 0; i < 4000; i++) d[i] = lerp(d[L - 4000 + i], d[i], i / 4000);
  for (const [k, t, f, q] of [['viento', 'bandpass', 420, .7], ['lluvia', 'highpass', 2600, .3], ['agua', 'bandpass', 760, .5], ['fuego', 'lowpass', 300, .6], ['cueva', 'lowpass', 130, 1]]) { const s = c.createBufferSource(), fi = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; s.loop = true; fi.type = t; fi.frequency.value = f; fi.Q.value = q; g.gain.value = 0; s.connect(fi); fi.connect(g); g.connect(this.bus); s.start(0, R() * 3); this.amb[k] = { g: g.gain, f: fi.frequency }; } this.vol();
};
const volSo = AU.vol; AU.vol = function () { volSo.call(this); if (this.bus) this.bus.gain.value = this.sv * .5; };
/* nota larga que entra y se va despacio: dos voces apenas desafinadas */
AU.colchon = function (f, t, d, v) { const c = this.ctx; for (const k of [-4, 4]) { const o = c.createOscillator(), g = c.createGain(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = k; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + d * .35); g.gain.linearRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(this.fil || this.mus); o.start(t); o.stop(t + d + .05); } };
AU.caja = function (t, d, v, fq) { const c = this.ctx; if (!this.nb) return; const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.nb; f.type = 'bandpass'; f.frequency.value = fq; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f); f.connect(g); g.connect(this.mus); s.start(t, R() * .5, d + .02); };
const TEMAS = {
  day: [.21, 60, [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]], [0, 2, 4, 7, 9, 12, 14, 16]], town: [.17, 65, [[0, 4, 7], [5, 9, 12], [2, 5, 9], [7, 11, 14]], [0, 2, 4, 5, 7, 9, 12, 14]], night: [.34, 57, [[0, 3, 7], [8, 12, 15], [3, 7, 10], [10, 14, 17]], [0, 3, 5, 7, 10, 12, 15, 17]],
  cave: [.38, 50, [[0, 3, 7], [1, 5, 8], [0, 3, 7], [-2, 2, 5]], [0, 1, 3, 7, 8, 12, 13, 15]], boss: [.13, 48, [[0, 3, 7], [1, 5, 8], [3, 7, 10], [1, 5, 8]], [0, 1, 3, 6, 7, 12, 13, 15]], fiesta: [.23, 62, [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]], [0, 2, 4, 7, 9, 12, 14, 16]],
};
const MELF = [7, 5, 4, 5, 7, -1, 6, 5, 4, 2, 4, -1, 1, 2, 4, -1, 7, 5, 4, 5, 7, -1, 6, 7, 5, 4, 2, 1, 0, -1, -1, -1]; // tema de los farolillos
AU.tick = function () {
  const c = this.ctx; if (c.currentTime > this.next + 1) this.next = c.currentTime + .05; const modo = G.mode === 'title' || AU.modoF && AU.modoF() ? 'fiesta' : this.mode;
  while (this.next < c.currentTime + .2) {
    const M = TEMAS[modo] || TEMAS.day, s = this.step++, t = this.next, bar = Math.floor(s / 8), ch = M[2][bar % 4], b = s % 8, hz = n => 440 * Math.pow(2, (M[1] + n - 69) / 12), rest = (bar >> 3) % 4 === 3, fi = modo === 'fiesta';
    if (b === 0) { this.tone(hz(ch[0] - 12), t, M[0] * 7, 'triangle', .3, this.mus); if (modo !== 'boss') for (const n of ch) this.colchon(hz(n), t, M[0] * 9.5, modo === 'cave' ? .03 : .022); }
    if (b === 4) this.tone(hz(ch[2] - 12), t, M[0] * 3, 'triangle', .2, this.mus); if (b % 2 === 0 || modo === 'boss') this.tone(hz(ch[(s >> 1) % 3]), t, M[0] * 3, 'sine', .13, this.mus);
    if (fi) { const n = MELF[s % 32]; if (n >= 0 && (bar >> 2) % 3 !== 2) { this.tone(hz(M[3][n] + 12), t, M[0] * 5, 'triangle', .15, this.mus); this.tone(hz(M[3][n] + 24), t + .02, M[0] * 6, 'sine', .06, this.mus); } if (b % 2) this.tone(hz(ch[s % 3] + 24), t, M[0] * 4, 'sine', .035, this.mus); }
    else { const h = hash(b, bar % 4 + ((bar >> 2) % 3) * 7, 77); if (!rest && h < (modo === 'cave' ? .25 : .55)) { const i = Math.floor(hash(b + bar % 8 * 8, 3, 5 + (bar >> 5)) * 8); this.tone(hz(M[3][i] + 12), t, M[0] * 4, 'triangle', .17, this.mus); this.tone(hz(M[3][i] + 24), t, M[0] * 1.5, 'sine', .04, this.mus); } }
    if (modo === 'boss') { if (b % 4 === 0) this.tone(110, t, .16, 'sine', .5, this.mus, 42); if (b % 4 === 2) this.caja(t, .1, .35, 1900); this.caja(t, .03, .1, 6500); } else if (modo === 'town' && b % 4 === 2) this.caja(t, .04, .07, 5200);
    this.next += M[0];
  }
};
/* ---- ambiente según dónde estés ---- */
const updateSo = update; update = function (dt) {
  updateSo(dt); const A = AU.amb; if (!AU.ctx || !A.viento || (G.ambT = (G.ambT || 0) - dt) > 0) return; G.ambT = .3; const c = AU.ctx, t = c.currentTime, m = G.map, p = P(), fuera = !m.cave && !m.indoor, ll = ['rain', 'storm'].includes(G.weather), pon = (k, v, f) => { A[k].g.setTargetAtTime(v, t, .7); if (f) A[k].f.setTargetAtTime(f, t, .9); };
  let ag = 0; if (!m.indoor) for (let j = -6; j <= 6; j += 2) for (let i = -9; i <= 9; i += 3) { const g = m.gt((p.x >> 4) + i, (p.y >> 4) + j); if (g === GR.WATER) ag += 1 / (4 + Math.abs(i) + Math.abs(j)); else if (g === GR.FALL) ag += 1.6 / (2 + Math.abs(i) + Math.abs(j)); }
  let fu = 0; for (const l of G.lights) if (l.h) fu = Math.max(fu, 1 - dist(l.x, l.y, p.x, p.y) / 110); const v = LUX.viento();
  pon('viento', fuera ? .05 * v + (G.vent > 0 ? .25 : 0) : 0, 340 + 160 * Math.sin(G.t * .37) + v * 80); pon('lluvia', ll ? fuera ? .16 : m.indoor ? .035 : 0 : 0, fuera ? 2600 : 900); pon('agua', Math.min(.12, ag * .05), 700 + 180 * Math.sin(G.t * .9)); pon('fuego', Math.max(0, fu) * .16); pon('cueva', m.cave ? .3 : 0); if (AU.ecoS) AU.ecoS.gain.setTargetAtTime(m.cave ? .4 : m.indoor ? .1 : .05, t, .5);
  if (fuera && !ll && !G.ui) { const n = G.night, d = AU.bus; if (n < .3 && G.sea !== 3 && R() < .07) { const f = 2100 + R() * 1500, k = 2 + R() * 4 | 0; for (let i = 0; i < k; i++) AU.tone(f * (1 + R() * .12), t + i * .1, .07, 'sine', .035, d, f * (1.25 - R() * .5)); } if (n > .5 && G.sea < 3 && R() < .28) for (let i = 0; i < 3; i++) AU.tone(4200 + hash(p.x >> 7, 1) * 500, t + i * .055, .035, 'triangle', .016, d); if (n > .7 && R() < .012) { AU.tone(390, t, .28, 'sine', .07, d, 350); AU.tone(385, t + .5, .5, 'sine', .07, d, 330); } }
  if (m.cave && R() < .09) { const f = 900 + R() * 900; AU.tone(f, t, .09, 'sine', .07, AU.bus, f * 1.9); }
};
