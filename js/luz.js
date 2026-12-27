'use strict';
/* ===== Motor de luz (WebGL2). El resto del juego sigue pintando con X como siempre; aquí se captura y se ilumina.
   Cada dibujo va a dos lienzos: A (color) y N (hacia dónde mira cada píxel y a qué altura está). Con eso la tarjeta gráfica
   calcula volumen, sombras de las lámparas, agua con reflejos, viento, niebla y resplandor. El HUD queda en su lienzo, encima.
   Si no hay WebGL2 (o se elige "Clásico" en Ajustes) todo se dibuja como antes.

   Canal azul de N: 0 suelo · 1 hierba · 2-125 altura/2 · 128-252 lo mismo pero con luz propia · 253 tal cual, sin iluminar · 254 lava · 255 agua ===== */
const LUX = { on: false, q: 2, hud: null, cur: null, ms: 0, niebla: 0, rayo: 0, haz: [], extra: [], mojado: 0, aurora: 0, foto: null };
const LUXK = 'mitria_graficos';
const B_AGUA = 255, B_LAVA = 254, B_BRILLA = 128;

/* ---- relieve de un dibujo, a partir de su silueta y sus tonos ---- */
const nmap = [new WeakMap(), new WeakMap(), new WeakMap()];
/* los dibujos recuerdan sus píxeles: leerlos de vuelta desde la gráfica es carísimo. Si alguien pinta encima, se olvidan */
Pix.prototype.cv = function () { const c = mk(this.w, this.h), d = new Uint8ClampedArray(this.d.buffer), gc = c.getContext; c.getContext('2d', this.w === 256 && this.h === 256 ? { willReadFrequently: true } : undefined).putImageData(new ImageData(d, this.w, this.h), 0, 0); c._d = d; c.getContext = function (...r) { c._d = null; delete c.getContext; return gc.apply(c, r); }; return c; };
function leePix(c) { return c._d || c.getContext('2d').getImageData(0, 0, c.width, c.height).data; }
const mascLX = new WeakMap(); tapaA = function (c, x, y) { let d = mascLX.get(c); if (!d) mascLX.set(c, d = leePix(c)); return [22, 12].every(v => { const a = Math.round(x), b = Math.round(y - v); return a >= 0 && b >= 0 && a < c.width && b < c.height && d[(b * c.width + a) * 4 + 3] > 100; }); };
function relieveDe(...p) { const g = relieveDeG(...p); for (; ;) { const r = g.next(); if (r.done) return r.value; } }
function* relieveDeG(c, brilla, apagado) {
  const W = c.width, H = c.height, d = leePix(c), n = W * H, off = apagado && apagado.width === W && apagado.height === H ? leePix(apagado) : null;
  const D = new Float32Array(n), L = new Float32Array(n), Z = new Float32Array(n), casa = W >= 90, Rm = casa ? 3 : clamp(Math.min(W, H) / 3, 2.5, 10); let pie = 0;
  for (let i = 0; i < n; i++) { const a = d[i * 4 + 3] > 90; D[i] = a ? 99 : 0; if (a) pie = i / W | 0; L[i] = (d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11) / 255; }
  yield; for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) if (D[i]) D[i] = Math.min(D[i], (x ? D[i - 1] : 0) + 1, (y ? D[i - W] : 0) + 1, (x && y ? D[i - W - 1] : 0) + 1.41, (x < W - 1 && y ? D[i - W + 1] : 0) + 1.41);
  yield; for (let y = H - 1, i = n - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--, i--) if (D[i]) D[i] = Math.min(D[i], (x < W - 1 ? D[i + 1] : 0) + 1, (y < H - 1 ? D[i + W] : 9) + 1, (x < W - 1 && y < H - 1 ? D[i + W + 1] : 9) + 1.41, (x && y < H - 1 ? D[i + W - 1] : 9) + 1.41);
  yield; for (let i = 0; i < n; i++) { const k = 1 - Math.min(1, D[i] / Rm); Z[i] = Rm * Math.sqrt(1 - k * k) * (casa ? .5 : .95) + (L[i] < .16 ? .3 : L[i]) * (casa ? 2.1 : 1.7); }
  const o = mk(W, H), g = o.getContext('2d'), im = g.createImageData(W, H), q = im.data;
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
    if (!x && y % 32 === 0) yield; if (!D[i]) continue; const l = x && D[i - 1] ? Z[i - 1] : Z[i] - 1.2, r = x < W - 1 && D[i + 1] ? Z[i + 1] : Z[i] - 1.2, u = y && D[i - W] ? Z[i - W] : Z[i] - 1.2, b = y < H - 1 && D[i + W] ? Z[i + W] : Z[i];
    let nx = (l - r) * .55, ny = (u - b) * .5 + .5, nz = 1; const m = Math.hypot(nx, ny, nz), h = clamp((pie - y) >> 1, 2, 125); let lu = 0;
    if (off) lu = Math.abs(d[i * 4] - off[i * 4]) + Math.abs(d[i * 4 + 1] - off[i * 4 + 1]) + Math.abs(d[i * 4 + 2] - off[i * 4 + 2]) > 50 && d[i * 4] > 180; else if (brilla) lu = L[i] > .6 && Math.max(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]) > 215 && Math.max(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]) - Math.min(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]) > 34;
    q[i * 4] = (nx / m * .5 + .5) * 255; q[i * 4 + 1] = (ny / m * .5 + .5) * 255; q[i * 4 + 2] = lu ? Math.min(252, B_BRILLA + h) : h; q[i * 4 + 3] = 255;
  }
  g.putImageData(im, 0, 0); return o;
}
/* el suelo: baches según el tono, y qué píxeles son agua, lava o hierba */
function relieveSuelo(c, S) { const g = c._rs || relieveSueloG(c, S); c._rs = null; for (; ;) { const r = g.next(); if (r.done) return r.value; } }
/* lo mismo, por tandas de filas: el terreno que aún no se ve se prepara sin dar tirones */
function* relieveSueloG(c, S) {
  const W = c.width, H = c.height, d = leePix(c), n = W * H, L = new Float32Array(n), o = mk(W, H), g = o.getContext('2d'), im = g.createImageData(W, H), q = im.data, m = S.m;
  for (let i = 0; i < n; i++) L[i] = (d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11) / 255; yield;
  const K = m ? new Uint8Array(256) : null; if (m) for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) K[j * 16 + i] = m.gt(S.a * 16 + i, S.b * 16 + j);
  for (let y = 0, i = 0; y < H; y++) { if (y && y % 24 === 0) yield; for (let x = 0; x < W; x++, i++) {
    if (d[i * 4 + 3] < 90) continue; const t = m ? K[(y >> 4) * 16 + (x >> 4)] : -1, r = d[i * 4], gr = d[i * 4 + 1], b = d[i * 4 + 2]; let B = 0, k = 1.5, fy = 0;
    if (t === GR.WATER || t === GR.FALL) { if (b > r + 22 && b > gr - 6) B = B_AGUA; else if (r > gr + 8) { fy = .7; k = 2; } } else if (t === GR.LAVA) { if (r > 150) B = B_LAVA; } else if (t === GR.GRASS) { B = 1; k = .9; } else if (t === GR.CLIFF || t === GR.WALL) { fy = .75; k = 2; } else if (t === GR.CW) { fy = .5; k = 2; } else if (t === GR.SAND || t === GR.DIRT) k = 1.1;
    const nx = ((x ? L[i - 1] : L[i]) - (x < W - 1 ? L[i + 1] : L[i])) * k, ny = ((y ? L[i - W] : L[i]) - (y < H - 1 ? L[i + W] : L[i])) * k + fy, e = Math.hypot(nx, ny, 1);
    q[i * 4] = (nx / e * .5 + .5) * 255; q[i * 4 + 1] = (ny / e * .5 + .5) * 255; q[i * 4 + 2] = B; q[i * 4 + 3] = 255;
  } }
  g.putImageData(im, 0, 0); c._d = null; return o;
}
let gasto = 0; // ms gastados en relieves este fotograma: si se pasa, el resto espera al siguiente
function normalDe(c, br, off) {
  if (c.width < 7 || c.height < 6 || c.width > 1400) return null; const M = nmap[br]; let q = M.get(c); if (q) return q; if (gasto > 5 && !c._s) return nmap[0].get(c) || null;
  if (LUX.calma && !c._s && c.width * c.height > 3000) { if (!RUMIA.some(r => r.c === c && r.br === br)) RUMIA.push({ c, br, g: relieveDeG(c, br === 1, off) }); return nmap[0].get(c) || null; }
  const t = performance.now(); q = c._s ? relieveSuelo(c, c._s) : relieveDe(c, br === 1, off); gasto += performance.now() - t; M.set(c, q); return q;
}
const RUMIA = []; LUX.rumia = fin => { while (RUMIA.length && performance.now() < fin) { const q = RUMIA[0], r = q.g.next(); if (r.done) { nmap[q.br].set(q.c, r.value); RUMIA.shift(); } } }; // relieves grandes pendientes: por tandas, sin parar el juego
const chunkLX = GMap.prototype.chunk; GMap.prototype.chunk = function (a, b) {
  const k = a + ',' + b, ya = this.ch[k]; if (ya && ya._s) return ya; const c = chunkLX.call(this, a, b), g = c.getContext('2d'), im = g.getImageData(0, 0, c.width, c.height); if (!this.cave && !this.indoor) orillas(this, a, b, im.data);
  const q = mk(c.width, c.height); q.getContext('2d').putImageData(im, 0, 0); q._d = im.data; q._s = { m: this, a, b }; return this.ch[k] = q;
};
/* el agua corre más baja que el prado: ribera de tierra al fondo, sombra de la orilla de delante y pie oscuro en los acantilados */
const TIERRA = new Set([GR.GRASS, GR.DIRT, GR.COB, GR.TILL, GR.DIG]), RIB = ['#c8925e', '#a8744a', '#8a5a3e', '#6a4434'].map(C);
function orillas(m, a, b, d) {
  const osc = (i, k) => { d[i] *= k; d[i + 1] *= k; d[i + 2] *= k + (1 - k) * .3; }, azul = i => d[i + 2] > d[i] + 22 && d[i + 2] > d[i + 1] - 6;
  for (let ty = 0; ty < 16; ty++) for (let tx = 0; tx < 16; tx++) {
    const x = a * 16 + tx, y = b * 16 + ty, t = m.gt(x, y); if (!m.in(x, y)) continue; const at = (u, v) => ((ty * 16 + v) * 256 + tx * 16 + u) * 4;
    if (t === GR.WATER) {
      const N = TIERRA.has(m.gt(x, y - 1)), S = TIERRA.has(m.gt(x, y + 1)), O = TIERRA.has(m.gt(x - 1, y)), E = TIERRA.has(m.gt(x + 1, y)); if (!N && !S && !O && !E) continue; const z = m.zone ? m.zone[m.i(x, y)] : 0, ck = z && ZCK[z] || RIB;
      for (let u = 0; u < 16; u++) {
        if (S) { let v = 15; while (v > 5 && !azul(at(u, v))) v--; for (let j = 0; j < 5 && v - j >= 0; j++) if (azul(at(u, v - j))) osc(at(u, v - j), j < 3 ? .62 : .80); }
        if (N) { let v = 0; while (v < 10 && !azul(at(u, v))) v++; if (v < 10) { const X = x * 16 + u, alto = 6 + (hash(X >> 2, y, 501) * 2 | 0); for (let j = 0; j < alto + 3 && v + j < 16; j++) { const i = at(u, v + j); if (j >= alto) { osc(i, j === alto ? .60 : .78); continue; } const c = j === 0 ? ck[3] : j === alto - 1 ? ck[3] : hash(X >> 1, y * 9 + j, 502) < .14 ? ck[0] : ck[j < 3 ? 1 : 2]; d[i] = c & 255; d[i + 1] = c >> 8 & 255; d[i + 2] = c >> 16 & 255; } } }
      }
      for (let v = 0; v < 16; v++) { if (O) { let u = 0; while (u < 10 && !azul(at(u, v))) u++; for (let j = 0; j < 3; j++) if (u + j < 16 && azul(at(u + j, v))) osc(at(u + j, v), .66 + j * .1); } if (E) { let u = 15; while (u > 5 && !azul(at(u, v))) u--; for (let j = 0; j < 2; j++) if (azul(at(u - j, v))) osc(at(u - j, v), .78 + j * .1); } }
    } else if (t !== GR.CLIFF && t !== GR.STAIR && t !== GR.FALL && m.gt(x, y - 1) === GR.CLIFF) for (let v = 0; v < 6; v++) for (let u = 0; u < 16; u++) osc(at(u, v), [.58, .66, .74, .82, .89, .95][v]);
  }
}
const roomLX = roomCanvas; roomCanvas = function (m) { const c = roomLX(m); if (!c._s) c._s = { m: null }; return c; };

/* ---- X doble: pinta el color y, a la vez, el relieve ---- */
class Doble {
  constructor(a, n) { this.a = a; this.n = n; }
  get canvas() { return this.a.canvas; }
  drawImage(c, ...r) {
    const a = this.a; a.drawImage(c, ...r); if (a.globalAlpha < .7 || a.globalCompositeOperation !== 'source-over') return; const o = LUX.cur; let br = 0, off = null;
    if (o && o.s === c) { if (o.o.t === 'bld') { if (G.night > .45) { off = LUX.apagada(o.o, c); br = off ? 2 : 0; } } else if (o.luz) br = 1; } const q = normalDe(c, br, off); if (q) this.n.drawImage(q, ...r);
  }
  fillRect(x, y, w, h) { this.a.fillRect(x, y, w, h); if (w >= VW && this.a.globalAlpha > .9) { this.n.fillStyle = '#808000'; this.n.fillRect(x, y, w, h); } }
  save() { this.a.save(); this.n.save(); } restore() { this.a.restore(); this.n.restore(); }
}
for (const k of ['translate', 'rotate', 'scale', 'transform', 'setTransform']) Doble.prototype[k] = function (...r) { this.a[k](...r); this.n[k](...r); };
for (const k of ['beginPath', 'closePath', 'moveTo', 'lineTo', 'arc', 'arcTo', 'ellipse', 'rect', 'quadraticCurveTo', 'bezierCurveTo', 'fill', 'stroke', 'clip', 'clearRect', 'strokeRect', 'getImageData', 'putImageData', 'createLinearGradient', 'createRadialGradient', 'setLineDash']) Doble.prototype[k] = function (...r) { return this.a[k](...r); };
for (const k of ['globalAlpha', 'fillStyle', 'strokeStyle', 'lineWidth', 'lineCap', 'lineJoin', 'globalCompositeOperation', 'imageSmoothingEnabled']) Object.defineProperty(Doble.prototype, k, { get() { return this.a[k]; }, set(v) { this.a[k] = v; } });
LUX.apagada = (o, c) => { const s = bldSprite(o.b, G.sea, o.b === 'faro' ? false : false); return s === c ? null : s; };

/* ---- programas de la gráfica ---- */
const VS = `#version 300 es
in vec2 p; out vec2 v; void main(){ v = p*.5+.5; gl_Position = vec4(p,0.,1.); }`;
const RUIDO = `
float h1(vec2 p){ p = fract(p*vec2(.1031,.1030)); p += dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*7.13); }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
float fb(vec2 p){ return vn(p)*.55+vn(p*2.03+17.)*.3+vn(p*4.1+41.)*.15; }
float bay(vec2 p){ ivec2 q=ivec2(p)&3; int m[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5); return (float(m[q.y*4+q.x])+.5)/16.; }`;
const FLUZ = `#version 300 es
precision highp float; precision highp int; in vec2 v; out vec4 o;
uniform sampler2D uA,uN,uR,uO,uE; uniform vec2 uRes,uCam; uniform vec4 uVis; uniform vec4 uVisW; uniform vec3 uHaz; uniform float uRefl,uT,uNoche,uFuera,uMoj,uAur,uNub,uViento,uSalF; uniform vec3 uAmb,uSol,uSolD,uCielo; uniform int uNL,uNS; uniform vec4 uL[40]; uniform vec3 uLC[40];
${RUIDO}
float sombra(vec2 g, vec2 l, float j){ vec2 d=l-g; float L=length(d); if(L<20.) return 1.; d/=L; float st=(L-17.)/12., s=0.; for(int i=0;i<12;i++) s+=texture(uO,(g+d*(8.+st*(float(i)+j)))/uRes).r; return 1.-min(s*st*.17,.9); }
vec4 mundo(vec2 q){ float k=uVis.x, C=k*(uRes.y-uVis.y)*uVis.z, B=q.y-(1.-k)*(uVisW.y+uVis.z-uVisW.z)-k*uVis.y, r=sqrt(B*B+4.*(1.-k)*C), e=B>0.?2.*C/(B+r):(r-B)/(2.*max(1e-4,1.-k)), s=(1.-k)+k*uVis.w*uVis.z/e; return vec4(uVisW.x+(q.x-uRes.x*.5)/s,uVisW.y+uVis.z-e,s,e); }
void main(){
  ivec2 ip=ivec2(gl_FragCoord.xy); vec2 px=vec2(ip)+.5, w=px+uCam; vec4 a=texelFetch(uA,ip,0), nn=texelFetch(uN,ip,0); vec3 c=a.rgb; float B=floor(nn.b*255.+.5), by=bay(vec2(ip));
  bool agua=B>254.5, lava=B>253.5&&!agua, plano=B>252.5&&B<253.5, brilla=!agua&&!lava&&!plano&&B>127.5, hierba=B>.5&&B<1.5, suelo=B<1.5; float h=agua||lava||suelo||plano?0.:(brilla?B-128.:B)*2.;
  vec2 g=vec2(px.x,px.y+h), gw=g+uCam; float esc=1.,lej=0.; if(uVis.x>0.){ w=mundo(px).xy; g.y=px.y+h*mundo(px).z; vec4 q=mundo(g); g.y=px.y+h*q.z; q=mundo(g); gw=q.xy; esc=min(1.,q.z); lej=(q.w-uVis.z)/uVisW.w; } vec3 n=vec3(nn.rg*2.-1.,0.); n.z=sqrt(max(.04,1.-dot(n.xy,n.xy))); vec3 em=vec3(0.);
  float charco=0.;
  if(uMoj>.01&&suelo&&uFuera>.5){ float z=fb(w*.034+3.); charco=hierba?0.:smoothstep(.56,.60,z)*uMoj; c*=1.-.22*uMoj*(hierba?.5:1.); }
  if(agua||charco>.01){ // superficie: ondas, reflejo de lo que hay encima, cielo y brillos
    float on=sin(w.y*.55+uT*2.1+sin(w.x*.05+uT)*2.)*1.3+sin(w.y*.23-uT*1.3)*.9; vec2 q=px+vec2(floor(on*(agua?1.:.35)+.5),0.); vec4 rf=texture(uR,q/uRes); float k=agua?1.:charco;
    vec3 sup=agua?c:mix(c,uCielo*.62,.5); if(agua){ float f1=fb(w*vec2(.018,.03)+vec2(uT*.03,0.)); sup=mix(sup*vec3(.66,.80,.94),sup*vec3(1.04,1.07,1.04),smoothstep(.3,.68,floor(f1*5.)/5.)); sup=mix(sup,uCielo,.20*(1.-smoothstep(.75,.95,c.r))); }
    sup=mix(sup,rf.rgb*vec3(.72,.84,.96),rf.a*(agua?uRefl:.6)); if(agua){ float ca=abs(vn(w*vec2(.07,.13)+vec2(uT*.35,uT*.12))-vn(w*vec2(.08,.12)-vec2(uT*.28,-uT*.1)+7.)); sup+=uCielo*.17*(1.-step(.03,ca)); }
    float ch=h1(floor(w/vec2(3.,1.))+floor(uT*2.5)*.37); float cam=vn(vec2(w.x*.02+3.,w.y*.05-uT*.2)); em+=uSalF*uSol*step(.9935-.004*cam,ch)*k*(agua?1.5:.5);
    if(uMoj>.3&&!(uFuera<.5)){ vec2 cel=floor(w/14.); float fa=fract(uT*1.4+h1(cel)*7.), d=length((w-(cel+.3+.4*vec2(h1(cel+3.),h1(cel+8.)))*14.)*vec2(1.,1.7)); sup+=vec3(.20)*smoothstep(1.1,.0,abs(d-fa*6.5))*(1.-fa); }
    c=mix(c,sup,k); if(agua) n=normalize(vec3(cos(w.x*.3+uT*1.7)*.16,sin(w.y*.5+uT*2.)*.2,1.));
  }
  float nub=1.; if(uFuera>.5&&uNub>0.){ float q=fb(gw*vec2(.0042,.006)-vec2(uT*.014,uT*.004)); nub=1.-uNub*step(.545,q); }
  float ao=1.; if(suelo){ for(int i=1;i<4;i++){ float z=floor(texelFetch(uN,clamp(ip-ivec2(0,i),ivec2(0),ivec2(uRes)-1),0).b*255.+.5); if(z>=128.) z-=128.; if(z>1.5&&z<126.&&z*2.<9.) ao=min(ao,.72+float(i)*.07); } }
  float dif=max(dot(normalize(vec3(n.xy*(suelo?.0:.38),n.z)),uSolD),0.); vec3 l=uAmb*ao+uSol*floor(dif*10.+.5)/10.*nub; float rim=pow(1.-n.z,2.)*step(h,900.); if(!suelo&&!agua) l+=uSol*rim*max(dot(n.xy,uSolD.xy),0.)*.22*nub;
  vec3 lp=vec3(0.); for(int i=0;i<uNL;i++){ vec4 L=uL[i]; vec2 dd=(g-L.xy)*vec2(1.,1.18); float r=L.z, d=length(dd); if(d>r) continue; float k=1.-d/r; k=pow(k,1.45); k=floor(k*18.+by)/18.; vec3 ld=normalize(vec3(L.xy-g+vec2(0.,6.),20.-min(h*.35,14.))); float df=.34+.95*max(dot(n,ld),0.); if(i<uNS&&L.w>.5) k*=sombra(g,L.xy,by); lp+=uLC[i]*uLC[i]*k*df*1.5;
    if(agua){ float dx=abs(px.x-L.x+sin(px.y*.7+uT*3.)*2.), dy=px.y-L.y; if(dy>0.&&dy<r) em+=uLC[i]*.55*uNoche*smoothstep(r*.10,0.,dx)*(1.-dy/r)*step(.35,vn(vec2(px.x*.2,px.y*.8-uT*2.))); } }
  lp/=1.+max(lp.r,max(lp.g,lp.b))*.42; if(c.g>max(c.r,c.b)*1.02&&h<18.) c=mix(c,vec3(dot(c,vec3(.36,.52,.12)))*vec3(1.12,1.,.62),.5*min(1.,lp.r)); em+=lp*.035; l=l*(1.-.25*min(1.,lp.r))+lp;
  if(uAur>.01){ float x=w.x*.006+sin(w.y*.006+uT*.1)*1.4, b1=fb(vec2(x*2.+uT*.05,uT*.06)), b2=fb(vec2(x*2.6-uT*.04+20.,uT*.05)); l+=uAur*(vec3(.10,.62,.42)*smoothstep(.42,.72,b1)+vec3(.45,.18,.62)*smoothstep(.46,.75,b2))*(.45+.55*n.z); }
  { vec3 ee=texture(uE,px/uRes).rgb; l+=ee*.95; em+=ee*.13; } c*=l; if(brilla) c=max(c,a.rgb*(1.02+.28*uNoche)); if(lava){ float z=fb(w*.05+vec2(uT*.12,-uT*.07)); c=a.rgb*(.75+.9*smoothstep(.3,.7,z)); } c+=em;
  if(uVis.x>0.) c=mix(c,uHaz,smoothstep(.30,1.,lej)*uVis.x);
  if(plano) c=a.rgb+texture(uE,px/uRes).rgb*.75;
  float m=max(c.r,max(c.g,c.b)); if(m>1.) c*=(1.+(m-1.)*.45)/m; o=vec4(c,brilla||lava?1.:0.);
}`;
const FBRI = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D uT0; uniform float uU; void main(){ vec4 a=texture(uT0,v); float m=max(a.r,max(a.g,a.b)); o=vec4(a.rgb*(smoothstep(uU,uU+.45,m)*.34+a.a*.55),1.); }`;
const FDES = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D uT0; uniform vec2 uD; void main(){ vec3 c=texture(uT0,v).rgb*.227; c+=(texture(uT0,v+uD*1.385).rgb+texture(uT0,v-uD*1.385).rgb)*.316; c+=(texture(uT0,v+uD*3.231).rgb+texture(uT0,v-uD*3.231).rgb)*.0703; o=vec4(c,1.); }`;
const FFIN = `#version 300 es
precision highp float; precision highp int; in vec2 v; out vec4 o; uniform sampler2D uT0,uB1,uB2,uB3; uniform vec2 uRes,uCam; uniform float uT,uNie,uRay,uVin,uBok,uSat,uCal,uFil; uniform vec3 uNieC,uRayC;
${RUIDO}
void main(){
  vec2 u=vec2(v.x,1.-v.y), px=floor(u*uRes); if(uCal>.01){ px.x+=floor(sin(px.y*.35+uT*5.)*uCal*1.5+.5); px=clamp(px,vec2(0.),uRes-1.); } vec3 c=texelFetch(uT0,ivec2(px),0).rgb; vec2 w=px+uCam;
  if(uBok>.01){ float f=smoothstep(.36,.52,abs(u.y-.5))*uBok; c=mix(c,texture(uB3,u).rgb,f); }
  c+=texture(uB1,u).rgb*.62+texture(uB2,u).rgb*.75; float lz=dot(texture(uB2,u).rgb,vec3(.4));
  if(uRay>.01){ float q=w.x*.86+w.y*.52, b=vn(vec2(q*.013,uT*.05))*vn(vec2(q*.041+5.,uT*.08)); b=smoothstep(.22,.62,b); c+=uRayC*b*uRay*(1.15-u.y)*(.8+.2*vn(w*.05-uT*.4)); }
  if(uNie>.01){ float f=fb(w*vec2(.0065,.013)+vec2(uT*.035,uT*.008)), f2=fb(w*vec2(.013,.022)-vec2(uT*.05,0.)+30.); float k=smoothstep(.30,.80,f*.62+f2*.42)*uNie; k=clamp(k-lz*1.1,0.,.92); c=mix(c,uNieC+lz*vec3(.5,.35,.15),k); }
  float g=dot(c,vec3(.3,.59,.11)); c=mix(vec3(g),c,uSat); c=mix(c,c*c*(3.-2.*c),.12*step(max(c.r,max(c.g,c.b)),1.)); vec2 q=u-.5; c*=1.-dot(q,q)*uVin;
  if(uFil>.5){ if(uFil<1.5) c=vec3(g*1.08,g*.92,g*.70)*1.05; else if(uFil<2.5) c=vec3(smoothstep(.02,.95,g)); else if(uFil<3.5) c=mix(c,vec3(g)*vec3(.55,.8,1.35),.45); else c=pow(max(c,0.),vec3(.88,1.,1.12))*vec3(1.1,1.,.86); }
  o=vec4(c,1.);
}`;

/* ---- arranque ---- */
LUX.inicia = function () {
  const gc = document.createElement('canvas'); gc.id = 'mundo'; gc.style.cssText = 'position:absolute;left:0;top:0;z-index:0;image-rendering:pixelated'; const gl = gc.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' }); if (!gl) return false;
  const pr = (f, us) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, f]]) { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) throw new Error('Sombreador: ' + gl.getShaderInfoLog(q)); gl.attachShader(p, q); } gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('Programa: ' + gl.getProgramInfoLog(p)); const u = {}, k = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < k; i++) { const n = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[n] = gl.getUniformLocation(p, n); } return { p, u }; };
  this.gl = gl; this.gc = gc; try { this.pL = pr(FLUZ); this.pB = pr(FBRI); this.pD = pr(FDES); this.pF = pr(FFIN); } catch (e) { console.error(e); return false; }
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  this.half = !!gl.getExtension('EXT_color_buffer_float') || !!gl.getExtension('EXT_color_buffer_half_float'); const tx = f => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
  this.tA = tx(gl.NEAREST); this.tN = tx(gl.NEAREST); this.tR = tx(gl.NEAREST); this.tO = tx(gl.LINEAR); this.tE = tx(gl.NEAREST); this.fb = {}; for (const k of ['l', 'b1', 'b1x', 'b2', 'b2x', 'b3', 'b3x']) this.fb[k] = { t: tx(k === 'l' ? gl.NEAREST : gl.LINEAR), f: gl.createFramebuffer() };
  gc.addEventListener('webglcontextlost', e => { e.preventDefault(); LUX.modo(0); });
  const cs = cv.style; cs.position = 'absolute'; cs.left = cs.top = '0'; cs.zIndex = 1; document.body.insertBefore(gc, cv); this.listo = true; return true;
};
LUX.mide = function () {
  const gl = this.gl, W = VW, H = VH; const c = () => { const q = mk(W, H).getContext('2d', window.VARI ? { willReadFrequently: true } : undefined); q.imageSmoothingEnabled = false; return q; }; this.cA = c(); this.cN = c(); this.cR = c(); this.cS = c(); this.cE = c(); this.cO = mk(W >> 1, H >> 1).getContext('2d'); this.X2 = new Doble(this.cA, this.cN);
  this.gc.width = VW; this.gc.height = VH; this.gc.style.width = cv.style.width; this.gc.style.height = cv.style.height;
  const s = (k, w, h) => { const q = this.fb[k]; q.w = w; q.h = h; gl.bindTexture(gl.TEXTURE_2D, q.t); if (this.half) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, q.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, q.t, 0); };
  s('l', W, H); for (const k of ['b1', 'b1x', 'b3', 'b3x']) s(k, W >> 1, H >> 1); for (const k of ['b2', 'b2x']) s(k, W >> 3, H >> 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
};
/* 0 clásico · 1 ligero · 2 completo */
LUX.modo = function (q, guarda) { if (q && !this.listo && !this.inicia()) q = 0; this.q = q; this.on = q > 0; if (this.gc) this.gc.style.display = q ? '' : 'none'; if (q) this.mide(); if (guarda) try { localStorage.setItem(LUXK, q); } catch (e) { } return q; };
const resizeLX = resize; resize = function () { resizeLX(); LUX.hud = X; if (LUX.on) LUX.mide(); };
const bootLX = boot; boot = function () { bootLX(); LUX.hud = X; let q = 2; try { const s = localStorage.getItem(LUXK); if (s !== null) q = +s; } catch (e) { } LUX.modo(q); };

/* ---- solo se mira lo que está cerca: el valle tiene casi 13.000 objetos ---- */
const CER = { v: 0 }; for (const k of ['add', 'del']) { const f = GMap.prototype[k]; GMap.prototype[k] = function (o) { CER.v++; if (k === 'del' && CER.T && CER.m === this) { const i = CER.T.indexOf(o); if (i >= 0) CER.T.splice(i, 1); } return f.call(this, o); }; }
function cercanos(m) { // la lista se rehace al cambiar algo o al alejarse 4 casillas; lleva margen de sobra
  const a = G.cam.x >> 4, b = G.cam.y >> 4, T = m.objs; if (CER.L && CER.de === T && CER.ver === CER.v && CER.n === T.length && Math.abs(a - CER.a) < 4 && Math.abs(b - CER.b) < 4 && CER.W === VW) return CER.L;
  const x0 = a - 28, x1 = a + (VW >> 4) + 15, y0 = b - 20, y1 = b + (VH >> 4) + 15, L = []; for (let i = 0; i < T.length; i++) { const o = T[i]; if (o.x >= x0 && o.x <= x1 && o.y >= y0 && o.y <= y1) L.push(o); } Object.assign(CER, { L, de: T, n: T.length, a, b, W: VW, ver: CER.v }); return L;
}
const conCerca = f => { const m = G.map, T = m.objs; if (T.length < 400 || CER.T) return f(); const V = cercanos(m), n = V.length, v = CER.v; m.objs = V; CER.T = T; CER.m = m; try { return f(); } finally { m.objs = T; CER.T = null; if (CER.v !== v) { for (const o of V) if (!T.includes(o)) T.push(o); } } };
const calcLX = calcLights; calcLights = function () { conCerca(calcLX); };

/* ---- sol, luna y ambiente según la hora, el tiempo y la región ---- */
const rgb = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), rgbC = c => { c = C(c); return [(c & 255) / 255, (c >> 8 & 255) / 255, (c >> 16 & 255) / 255]; };
LUX.sol = function () {
  const h = G.min / 60, f = clamp((h - 5.6) / 13.8, 0, 1), s = (f - .5) * 2, dia = 1 - G.night, sx = Math.sign(s) * Math.pow(Math.abs(s), 1.25) * 1.5 + .12, nubl = ['rain', 'storm', 'snow'].includes(G.weather) ? 1 : G.weather === 'mist' ? .7 : 0;
  return { sx: lerp(sx, .55, G.night), sy: .36, al: lerp(.44 * Math.pow(Math.sin(Math.PI * clamp(f, .04, .96)), .35), .24, G.night) * (1 - nubl * .72), dia, nubl, h, oro: clamp(1 - Math.abs(h - 18.6) / 1.7, 0, 1), alba: clamp(1 - Math.abs(h - 6.4) / 1.5, 0, 1) };
};
LUX.ambiente = function (m) {
  const n = G.night, S = this.sol(), o = Math.max(S.oro, S.alba * .8); let amb, sol, d = [-S.sx * .42, .34, .82], cie = [.62, .86, 1];
  if (m.cave) { amb = rgbC((m.frost ? ['#4c4a68', '#4f66a0', '#4e2830', '#5a4a8c'] : ['#352b42', '#2c3a5e', '#4e2830', '#3a2c5a'])[m.biome] || '#352b42').map(v => v * (m.biome === 1 ? 1.12 : 1.45)); sol = [.06, .06, .09]; d = [-.3, .5, .8]; cie = [.2, .35, .55]; }
  else if (m.indoor) { amb = rgb([.60, .58, .62], [.60, .52, .66], n * .92); sol = rgb([.48, .45, .40], [.18, .16, .20], n); d = [-.35, .5, .8]; }
  else {
    amb = rgb(rgb([.45, .50, .58], [.52, .44, .60], o), [.17, .21, .46], n); sol = rgb(rgb([.64, .58, .49], [.80, .60, .44], o), [.09, .13, .27], n);
    if (S.nubl) { amb = rgb(amb, amb.map((v, i) => v * [1.22, 1.24, 1.24][i]), S.nubl); sol = sol.map((v, i) => v * lerp(1, G.weather === 'snow' ? [.70, .74, .84][i] : [.46, .50, .60][i], S.nubl)); }
    cie = rgb(rgb([.62, .88, 1], [1, .66, .48], o), [.14, .2, .42], n); if (S.nubl) cie = rgb(cie, [.62 * (1 - n * .7), .7 * (1 - n * .7), .78 * (1 - n * .6)], .6 * S.nubl);
  }
  const k = Math.hypot(...d); return { amb, sol, d: d.map(v => v / k), cie, S };
};

/* ---- sombras: la silueta de cada cosa, tumbada según el sol ---- */
const SILX = new WeakMap(); const siluX = c => { let q = SILX.get(c); if (!q) { q = mk(c.width, c.height); const g = q.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#0e1c3a'; g.fillRect(0, 0, q.width, q.height); SILX.set(c, q); } return q; };
const BASEX = new WeakMap(); const baseX = c => { let b = BASEX.get(c); if (b === undefined) { const d = leePix(c); b = 0; for (let y = c.height - 1; y >= 0 && !b; y--) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 90) { b = y + 1; break; } BASEX.set(c, b = b || c.height); } return b; };
const SINSOL = new Set(['stove', 'cavemouth', 'lift', 'ladder', 'painting', 'cal', 'iwin', 'dig', 'x', 'step', 'hole', 'boca', 'hueco', 'tapa', 'rail', 'colada', 'guirn', 'barand', 'pebble']);
function tumba(g, c, x, y, sx, sy) { const b = baseX(c) - 1; g.setTransform(1, 0, -sx, sy, x + b * sx, y + b * (1 - sy)); g.drawImage(siluX(c), 0, 0); } // (x,y): esquina superior izquierda del dibujo
const MS = 72; LUX.fijas = function (c, S, m) {
  const k = [G.visit, m.id, G.sea, G.day, G.weather, Math.floor(G.min / 6), CER.v, VW, VH].join(), u = this.sF; if (u && u.k === k && Math.abs(u.x - c.x) < MS - 4 && Math.abs(u.y - c.y) < MS - 4) return; const W = VW + MS * 2, H = VH + MS * 2, x0 = c.x - MS, y0 = c.y - MS; this.sF = { k, x: c.x, y: c.y };
  if (!this.cB || this.cB.canvas.width !== W || this.cB.canvas.height !== H) this.cB = mk(W, H).getContext('2d'); if (this.cS.canvas.width !== W || this.cS.canvas.height !== H) { this.cS = mk(W, H).getContext('2d'); this.cS.imageSmoothingEnabled = false; }
  const g = this.cS, e = this.cB; for (const q of [g, e]) { q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, W, H); } e.globalAlpha = .26;
  for (const o of m.objs) { const X0 = o.x * 16 - x0, Y0 = o.y * 16 - y0; if (X0 < -150 || X0 > W + 150 || Y0 < -110 || Y0 > H + 130 || NOSH.has(o.t) || SINSOL.has(o.t) || FLAT.has(o.t) || o.t === 'hole' || o.t === 'cavemouth') continue; const [w, h] = footOf(o);
    if (!['forage', 'crop', 'bld', 'wall', 'counter'].includes(o.t)) { const big = o.t === 'tree' && o.age > 1, a = big ? 30 : w * 16 + 2; const A = big ? 50 : a + 2, B = big ? 20 : 9; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(siluX(SH(A, B)), Math.round(X0 + w * 8 - A / 2 + 2), Y0 + h * 16 - (big ? 14 : 7)); }
    if (o.over || o.t === 'tree' && o.age > 1 && Math.abs(S.sx) < .55) continue; const s = objSprite(o); if (!s) continue; tumba(g, s.c, X0 + w * 8 - Math.floor(s.c.width / 2) + (s.dx || 0), Y0 + h * 16 - s.c.height + (s.dy || 0), S.sx, o.t === 'bld' ? S.sy * 1.15 : S.sy); }
};
LUX.sombras = function (L, c) {
  const S = this.S = this.sol(), m = G.map, plano = m.cave || m.indoor;
  if (plano) { X.globalAlpha = .4; for (const q of L) if (q.o && q.y > 0 && !NOSH.has(q.o.t) && !SINSOL.has(q.o.t) && !['forage', 'crop', 'bld', 'wall', 'counter'].includes(q.o.t)) { const big = q.o.t === 'tree' && q.o.age > 1, w = big ? 30 : q.w * 16 + 2; X.drawImage(SH(w, big ? 12 : 7), q.o.x * 16 + q.w * 8 - w / 2 - c.x + 1, (q.o.y + q.h) * 16 - (big ? 11 : 6) - c.y); } else if (q.o && q.o.t === 'bld') sombraB(q, c); X.globalAlpha = 1; }
  if (!plano) {
    this.fijas(c, S, m); const sx0 = this.sF.x - MS - c.x, sy0 = this.sF.y - MS - c.y; this.sox = -sx0; this.soy = -sy0; X.a.drawImage(this.cB.canvas, sx0, sy0); this.brizna(c);
    X.globalAlpha = S.al; X.a.drawImage(this.cS.canvas, sx0, sy0); const a = X.a; a.save(); a.globalAlpha = S.al * .9; const uno = (s, x, y) => { tumba(a, s, Math.round(x - s.width / 2), Math.round(y - s.height + 1), S.sx, S.sy); };
    const p = P(); if (!p.dead && !p.mont) uno(charSprite(p.look, p.dir, p.mv ? Math.floor(p.an) % 4 : 0), p.x - c.x, p.y - c.y); for (const n of G.npcs) if (n.map === m.id && Math.abs(n.x - c.x - VW / 2) < VW && Math.abs(n.y - c.y - VH / 2) < VH) uno(charSprite(NPCS[n.id].look, n.dir, n.mv ? Math.floor(n.an) % 4 : 0), n.x - c.x, n.y - c.y);
    if (m.id === 'valle') for (const n of G.crowd || []) if (Math.abs(n.x - c.x - VW / 2) < VW && Math.abs(n.y - c.y - VH / 2) < VH) uno(charSprite(n.look, n.dir, n.go ? Math.floor(n.an) % 4 : 0), n.x - c.x, n.y - c.y); a.restore(); X.globalAlpha = 1;
  }
  this.reflejos(L, c); this.tapan(L, c);
};
/* la gente también queda a la sombra de lo que tiene al lado */
const cP = mk(26, 34).getContext('2d'); const personLX = person; person = function (L, x, y, dir, fr) {
  personLX(L, x, y, dir, fr); if (!LUX.on || L !== P().look && Math.abs(x - VW / 2) + Math.abs(y - VH / 2) > 60 || X !== LUX.X2 || G.map.indoor || G.map.cave || !LUX.S || x < 0 || y < 0 || x > VW || y > VH) return; const s = charSprite(L, dir, fr); cP.globalCompositeOperation = 'copy'; cP.imageSmoothingEnabled = false; cP.drawImage(LUX.cS.canvas, Math.round(x - 13 + LUX.sox), Math.round(y - 2 + LUX.soy), 26, 2, 0, 0, 26, 34); cP.globalCompositeOperation = 'destination-in'; cP.drawImage(s, 0, 0); const a = X.a, g0 = a.globalAlpha; a.globalAlpha = LUX.S.al * .85 * g0; a.drawImage(cP.canvas, Math.round(x - 13), Math.round(y - 32)); a.globalAlpha = g0;
};

/* ---- hierba alta que se mece y se aparta cuando pasas ---- */
const BRZ = [[[0, 5], [2, 7], [4, 4], [6, 6]], [[1, 6], [3, 4], [5, 7]], [[0, 4], [2, 6], [5, 5], [7, 3]], [[1, 3], [3, 6], [4, 5], [6, 4]]];
const briznaS = (v, d, k, P0) => memo('brz' + [v, d, k].join(), () => { const p = new Pix(16, 9), c = [P0.e2, P0.e1, P0.tuft, P0.g2]; for (const [x, h] of BRZ[v]) for (let j = 0; j < h; j++) p.set(4 + x + Math.round(d * Math.pow(j / 6, 1.6)), 8 - j, c[j < 1 ? 0 : j < h * .45 ? 1 : j < h - 1 ? 2 : 3]); return p.cv(); });
LUX.brizna = function (c) {
  if (this.lento) return; const m = G.map, t = G.t, p = P(), vi = this.viento(), kb = [G.visit, G.sea, CER.v, VW, VH].join(), a0 = c.x >> 4, b0 = c.y >> 4; let Q = this.brz; if (!Q || Q.k !== kb || Q.m !== m || Math.abs(Q.a - a0) > 5 || Math.abs(Q.b - b0) > 5) { Q = this.brz = { k: kb, m, a: a0, b: b0, L: [] }; for (let y = b0 - 6; y <= (c.y + VH + 8 >> 4) + 6; y++) for (let x = a0 - 6; x <= (c.x + VW >> 4) + 6; x++) {
    if (m.gt(x, y) !== GR.GRASS || !m.in(x, y) || m.hi[m.i(x, y)]) continue; const h = hash(x, y, 201); if (m.at(x, y)) continue; const z = m.zone ? m.zone[m.i(x, y)] : 0, P0 = z ? zPal(z) : PALS[G.sea]; if (z !== 5 && z !== 8 && G.sea !== 3 && z !== 2 && noise(x / 5, y / 4, 211) > .60 && [[0, 1], [0, -1], [1, 0], [-1, 0]].every(([a, b]) => m.gt(x + a, y + b) === GR.GRASS && (m.at(x + a, y + b) || {}).t !== 'bld') && !m.warps.some(q => Math.abs(q.x - x) < 3 && Math.abs(q.y - y) < 3)) { for (const b of [0, 1]) Q.L.push([x * 16 + 8 + (hash(x, y + b * 99, 212) * 5 | 0) - 2, y * 16 + 8 + b * 8, hash(x >> 1, y, 213) * 8 | 0, G.sea + ',' + z, P0, 1]); continue; } if (h > .22) continue; if (G.sea === 3 && h > .2) continue; Q.L.push([x * 16 + (hash(x, y, 202) * 7 | 0) + 4, y * 16 + 6 + (hash(x, y, 203) * 9 | 0), h * 40 & 3, G.sea + ',' + z, P0]); } }
  for (const [X0, Y0, v, k, P0, alta] of Q.L) {
    if (X0 < c.x - 8 || X0 > c.x + VW + 8 || Y0 < c.y - 2 || Y0 > c.y + VH + 10) continue; const dx = X0 - p.x, dy = Y0 - p.y, e = Math.hypot(dx, dy * 1.4); let b = Math.sin(t * 1.9 - X0 * .035 + Y0 * .012) * vi + Math.sin(t * 4.3 + X0) * .35 * vi; if (e < 17) b = (dx < 0 ? -1 : 1) * (1 - e / 17) * 5 + b * .3;
    if (alta) { X.a.drawImage(this.mata(v, clamp(Math.round(b * 1.1), -4, 4), k, P0), X0 - 12 - c.x, Y0 - 16 - c.y); continue; }
    X.a.drawImage(briznaS(v, clamp(Math.round(b * 1.2), -4, 4), k, P0), X0 - 8 - c.x, Y0 - 8 - c.y);
  }
};
LUX.viento = () => (G.weather === 'wind' ? 2 : G.weather === 'storm' ? 2.6 : G.weather === 'mist' ? .4 : 1) * (.75 + .25 * Math.sin(G.t * .21));

/* ---- reflejos: lo que hay junto al agua o a un charco, boca abajo ---- */
const JUN = new WeakMap(); LUX.reflejos = function (L, c) {
  this.hayR = 0; const g = this.cR, m = G.map; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, VW, VH); if (m.indoor) return; const moj = this.mojado > .05; if (!moj) { let hay = 0; for (let y = c.y >> 4; y <= (c.y + VH >> 4) + 1 && !hay; y++) for (let x = c.x >> 4; x <= c.x + VW >> 4; x++) if (m.gt(x, y) === GR.WATER) { hay = 1; break; } if (!hay) return; } const w0 = (x, y) => { const q = m.gt(x, y); return q === GR.WATER; }, junto = (x, y, w, h) => { if (moj) return true; const n = Math.min(6, (h >> 4) + 1); for (let j = 0; j <= n; j++) for (let i = 0; i <= w >> 4; i++) if (w0((x >> 4) + i, (y >> 4) + j)) return true; return false; };
  const pon = (s, x, y) => { const b = baseX(s); g.setTransform(1, 0, 0, -1, x, y + b * 2 - 1); g.drawImage(s, 0, 0); }; // la base queda fija y el resto cae hacia abajo
  for (const q of L) { const o = q.o; if (o) { if (q.y <= 0 || FLAT.has(o.t) || SINSOL.has(o.t) && o.t !== 'guirn') continue; if (!moj) { let j = JUN.get(o); if (!j || j[0] !== o.x || j[1] !== o.y) JUN.set(o, j = [o.x, o.y, junto(o.x * 16, (o.y + q.h) * 16 - 1, q.w * 16, 110)]); if (!j[2]) continue; } const s = q.s || objSprite(o); if (s) { this.hayR = 1; pon(s.c, o.x * 16 + q.w * 8 - Math.floor(s.c.width / 2) - c.x + (s.dx || 0), (o.y + q.h) * 16 - s.c.height - c.y + (s.dy || 0)); } } else { const e = q.p ? P() : q.n || q.cw || q.a; if (!e || q.p && e.dead || !junto(e.x - 8, e.y, 16, 40)) continue; const s = q.a ? beastSprite(e.t, e.go || e.mv ? Math.floor(e.an) % 2 + 1 : 0, e.fx) : charSprite(q.n ? NPCS[e.id].look : e.look, e.dir, (q.p ? e.mv : q.cw ? e.go : e.mv) ? Math.floor(e.an) % 4 : 0); this.hayR = 1; pon(s, Math.round(e.x - c.x - s.width / 2), Math.round(e.y - c.y - s.height + 1)); } }
};
/* lo que corta la luz de las lámparas, visto desde arriba */
LUX.tapan = function (L, c) {
  const g = this.cO, m = G.map; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, VW, VH); this.hayO = this.q > 1 && !this.lento && (m.cave || G.night > .2); if (!this.hayO) return; g.setTransform(.5, 0, 0, .5, 0, 0); g.fillStyle = '#fff';
  if (m.cave) for (let y = c.y >> 4; y <= c.y + VH >> 4; y++) { let a = null; for (let x = c.x >> 4; x <= (c.x + VW >> 4) + 1; x++) { const s = m.gt(x, y) === GR.CW && (m.maz || m.gt(x, y + 1) === GR.CW && m.gt(x, y + 2) === GR.CW); if (s && a === null) a = x; if (!s && a !== null) { g.fillRect(a * 16 - c.x, y * 16 - c.y, (x - a) * 16, 16); a = null; } } if (a !== null) g.fillRect(a * 16 - c.x, y * 16 - c.y, VW + 32, 16); }
  g.beginPath(); for (const q of L) { const o = q.o; let x, y, r; if (o) { if (q.y <= 0 || o.over || WALKO.has(o.t) || FLAT.has(o.t) || LIGHTS[o.t] || o.t === 'crop') continue; const arb = o.t === 'tree'; if (arb && o.age < 2) continue; x = o.x * 16 + q.w * 8; y = (o.y + q.h) * 16 - 5; r = arb ? 5 : q.w * 7; if (o.t === 'bld') { g.rect(o.x * 16 - c.x, (o.y + 1) * 16 - c.y, q.w * 16, q.h * 16 - 22); continue; } } else { const e = q.n || q.cw || q.a; if (!e) continue; x = e.x; y = e.y - 3; r = 4.5; } x -= c.x; y -= c.y; g.moveTo(x + r, y); g.ellipse(x, y, r, Math.min(6, r * .7), 0, 0, TAU); } g.fill();
};

/* ---- lo alto se inclina hacia fuera del centro: al andar, copas y tejados se mueven más que el suelo ---- */
LUX.inclina = function (o, s, x, y) {
  this.cur = { o, s, luz: LIGHTS[o.t] ? lightOf(o) : null }; const h = s.height, arb = o.t === 'tree' && o.age > 1; if (h < 34 || G.map.indoor || o.over || FLAT.has(o.t)) return 0; let k = 0; if (arb) k = Math.sin(G.t * 1.5 - o.x * .55 + o.y * .2) * .011 * this.viento() + (o.sk > 0 ? Math.sin(o.sk * 50) * .05 : 0); if (Math.abs(k) < .002) return 0;
  const b = y + baseX(s) - 2; X.transform(1, 0, -k, 1, k * b, 0); return 1;
};
LUX.endereza = function (i) { this.cur = null; if (i) X.setTransform(1, 0, 0, 1, 0, 0); };
/* el dibujo de cada cosa se vuelve a buscar cada pocos fotogramas (los árboles, cada 12), no en todos */
const SPRA = new WeakMap(); let nCuad = 0; LUX.spr = function (o) { if (o.t === 'crop' || o.t === 'chest') return objSprite(o); let q = SPRA.get(o); if (!q || nCuad >= q.n || q.a !== o.age || q.e !== G.sea) { q = { n: nCuad + (o.t === 'tree' ? 12 + (o.x * 7 + o.y * 3) % 6 : 3 + (o.x + o.y) % 2), a: o.age, e: G.sea, s: objSprite(o) }; SPRA.set(o, q); } return q.s; };

/* ---- fotograma ---- */
LUX.abre = function () { gasto = 0; nCuad++; const h = this.hud = X; h.setTransform(1, 0, 0, 1, 0, 0); h.globalAlpha = 1; h.globalCompositeOperation = 'source-over'; h.clearRect(0, 0, VW, VH); this.cA.setTransform(1, 0, 0, 1, 0, 0); this.cN.setTransform(1, 0, 0, 1, 0, 0); this.cA.globalAlpha = 1; X = this.X2; };
LUX.cierra = function (c, m) { if (X !== this.X2) return; X = this.hud; this.ventanas(c, m); this.pendiente = 1; };
const lightingLX = lighting; lighting = function (c, m) { if (!LUX.on || X !== LUX.X2) return lightingLX(c, m); LUX.cierra(c, m); };
const worldLX = drawWorld; drawWorld = function () { if (!LUX.on) return conCerca(worldLX); LUX.abre(); try { conCerca(worldLX); } finally { if (X === LUX.X2) X = LUX.hud; } LUX.pinta(G.cam, G.map); LUX.adelanta(); };
/* rayos que entran por las ventanas, haz del Faro y luces sueltas: suman luz, no pintan encima */
LUX.ventanas = function (c, m) {
  const g = this.cE, S = this.sol(); this.hayE = m.indoor ? S.dia > .3 && !S.nubl : m.id === 'valle' && P().fl.faro && G.night > .25; if (!this.hayE) return; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, VW, VH); g.globalCompositeOperation = 'lighter'; if (m.indoor && S.dia > .3 && !S.nubl) { const co = rgb([255, 236, 190], [255, 160, 90], S.oro), k = .85 * S.dia, dx = clamp(-S.sx * 30, -44, 44); for (const o of m.objs) if (o.t === 'iwin' || o.t === 'ventl' || o.t === 'cortn') { const x = o.x * 16 - c.x + (o.t === 'iwin' ? 0 : 8), y = 46 - c.y; for (const [a, w] of [[1, 6], [9, 6]]) { const q = g.createLinearGradient(0, y, 0, y + 112); q.addColorStop(0, `rgba(${co.map(Math.round)},${k})`); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(x + a, y); g.lineTo(x + a + w, y); g.lineTo(x + a + w + dx + 12, y + 112); g.lineTo(x + a + dx - 6, y + 112); g.fill(); } } }
  if (m.id === 'valle' && P().fl.faro && G.night > .25) { const x = 118 * 16 + 8 - c.x, y = 75 * 16 - 138 - c.y; for (const s of [0, Math.PI]) { const a = G.t * .35 + s; for (const [e, k] of [[.17, .06], [.14, .07], [.11, .08], [.08, .09], [.05, .10]]) { const q = g.createRadialGradient(x, y, 0, x, y, 900); q.addColorStop(0, `rgba(255,214,140,${k * G.night * 1.6})`); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a - e) * 1000, y + Math.sin(a - e) * 480); g.lineTo(x + Math.cos(a + e) * 1000, y + Math.sin(a + e) * 480); g.fill(); } } }
};
const suave = (k, v, s) => LUX[k] = LUX[k] + (v - LUX[k]) * s;
LUX.pinta = function (c, m, o) {
  const gl = this.gl, f = this.fb, E = this.ambiente(m), W = VW, H = VH, fuera = !m.cave && !m.indoor, reg = fuera && m.id === 'valle' ? regK(P().x >> 4, P().y >> 4) : '', ll = ['rain', 'storm'].includes(G.weather) && fuera && reg !== 'nieve' && reg !== 'blancas';
  if (this.mv !== G.visit) { this.mv = G.visit; this.mojado = ll ? 1 : 0; this.niebla = -1; } suave('mojado', ll ? 1 : 0, ll ? .01 : .0015);
  const nie = m.cave ? .10 : !fuera ? 0 : G.weather === 'mist' ? .34 + G.night * .3 : m.id === 'linde' ? .42 : reg === 'pantano' ? .36 : reg === 'ambar' ? .30 : E.S.alba * .22 + (ll ? .10 : 0) + (G.vent > 0 ? .3 : 0); if (this.niebla < 0) this.niebla = nie; suave('niebla', nie, .02);
  suave('aurora', fuera && G.night > .6 && (G.sea === 3 && !E.S.nubl || reg === 'blancas' || reg === 'nieve') ? 1 : 0, .01);
  const sube = (u, t, cv2) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv2); }, liga = (u, t) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); };
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); sube(0, this.tA, this.cA.canvas); sube(1, this.tN, this.cN.canvas); const vacio = this.vacio = this.vacio || mk(1, 1); for (const [i, t, n, hay] of [[2, this.tR, 'cR', this.hayR && (fuera || m.cave)], [3, this.tO, 'cO', this.hayO], [4, this.tE, 'cE', this.hayE]]) { if (hay || this['u' + n] !== 0) sube(i, t, hay ? this[n].canvas : vacio); else liga(i, t); this['u' + n] = hay ? 1 : 0; }
  // luces: primero las que tapan y proyectan, de la más cercana a la más lejana
  const LL = G.lights.concat(this.extra), cx = c.x + W / 2, cy = c.y + H / 2, k0 = m.cave ? 1 : clamp(G.night * 1.15, 0, 1), V = []; for (const l of LL) { const a = (l.siempre ? 1 : k0) * (l.k || 1); if (a < .03 || l.x + l.r < c.x || l.x - l.r > c.x + W || l.y + l.r < c.y || l.y - l.r > c.y + H) continue; V.push([l, a, dist(l.x, l.y, cx, cy) - (l.p ? 1e4 : 0)]); } V.sort((a, b) => a[2] - b[2]); if (V.length > 40) V.length = 40;
  const LU = this.LU = this.LU || new Float32Array(160), LC2 = this.LC2 = this.LC2 || new Float32Array(120); V.forEach(([l, a], i) => { const q = rgbC(l.c), fl = l.h || l.p ? 1 + Math.sin(G.t * 11 + l.x) * .02 + Math.sin(G.t * 7.3) * .025 : 1; LU.set([l.x - c.x, l.y - c.y + (l.m ? 4 : 8), l.r * (l.p ? m.cave ? 1.75 : 1.4 : 1.15) * fl, l.m || l.r < 30 ? 0 : 1], i * 4); LC2.set([q[0] * a, q[1] * a, q[2] * a], i * 3); });
  gl.disable(gl.BLEND); let u = this.pL.u; gl.useProgram(this.pL.p); gl.bindFramebuffer(gl.FRAMEBUFFER, f.l.f); gl.viewport(0, 0, W, H); for (const [k, i] of [['uA', 0], ['uN', 1], ['uR', 2], ['uO', 3], ['uE', 4]]) gl.uniform1i(u[k], i);
  const v = o && o.vis; gl.uniform4f(u.uVis, v ? v.k : 0, v ? v.hy : 0, 300, 1.15); if (v) { gl.uniform4f(u.uVisW, v.cx, v.wf, v.cy, v.far); gl.uniform3fv(u.uHaz, v.hz); }
  gl.uniform2f(u.uRes, W, H); gl.uniform2f(u.uCam, c.x, c.y); gl.uniform1f(u.uRefl, o && o.refl || .46); gl.uniform1f(u.uT, G.t % 3600); gl.uniform1f(u.uNoche, m.cave ? 1 : G.night); gl.uniform1f(u.uFuera, fuera ? 1 : 0); gl.uniform1f(u.uMoj, this.mojado); gl.uniform1f(u.uAur, this.aurora * .55); gl.uniform1f(u.uNub, fuera && E.S.dia > .1 ? (E.S.nubl ? .06 : .17) * E.S.dia : 0); gl.uniform1f(u.uViento, this.viento()); gl.uniform1f(u.uSalF, m.cave ? .4 : E.S.nubl ? .15 : 1);
  gl.uniform3fv(u.uAmb, E.amb); gl.uniform3fv(u.uSol, E.sol); gl.uniform3fv(u.uSolD, E.d); gl.uniform3fv(u.uCielo, E.cie); gl.uniform1i(u.uNL, V.length); gl.uniform1i(u.uNS, this.hayO ? 7 : 0); gl.uniform4fv(u.uL, LU); gl.uniform3fv(u.uLC, LC2); gl.drawArrays(gl.TRIANGLES, 0, 3); this.resto(c, m, E, fuera, o);
};
/* resplandor y pase final, que también usa la portada */
LUX.resto = function (c, m, E, fuera, o = {}) {
  const gl = this.gl, f = this.fb, W = VW, H = VH, liga = (u, t) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); }; const pasa = (pr, de, a, fn) => { gl.useProgram(pr.p); gl.bindFramebuffer(gl.FRAMEBUFFER, a.f); gl.viewport(0, 0, a.w, a.h); liga(0, de.t); gl.uniform1i(pr.u.uT0, 0); fn(pr.u); gl.drawArrays(gl.TRIANGLES, 0, 3); }, des = (k, n) => { const a = f[k], b = f[k + 'x']; for (let i = 0; i < n; i++) { pasa(this.pD, a, b, u => gl.uniform2f(u.uD, 1 / a.w, 0)); pasa(this.pD, b, a, u => gl.uniform2f(u.uD, 0, 1 / a.h)); } };
  pasa(this.pB, f.l, f.b1, u => gl.uniform1f(u.uU, o.umbral || lerp(1.0, .62, m && m.cave ? 1 : G.night))); des('b1', 1); pasa(this.pD, f.b1, f.b2, u => gl.uniform2f(u.uD, 1 / W, 1 / H)); des('b2', 2); const bok = o.bok !== undefined ? o.bok : this.foto ? .75 : 0; if (bok) { pasa(this.pD, f.l, f.b3, u => gl.uniform2f(u.uD, .5 / W, .5 / H)); des('b3', 1); }
  gl.useProgram(this.pF.p); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, this.gc.width, this.gc.height); liga(0, f.l.t); liga(1, f.b1.t); liga(2, f.b2.t); liga(3, f.b3.t); const u = this.pF.u; for (const [k, i] of [['uT0', 0], ['uB1', 1], ['uB2', 2], ['uB3', 3]]) gl.uniform1i(u[k], i); const S = E.S, n = G.night, reg = m && m.id === 'valle' ? regK(P().x >> 4, P().y >> 4) : '';
  gl.uniform2f(u.uRes, W, H); gl.uniform2f(u.uCam, c.x, c.y); gl.uniform1f(u.uT, G.t % 3600); gl.uniform1f(u.uNie, o.nie !== undefined ? o.nie : this.niebla); gl.uniform1f(u.uRay, o.ray !== undefined ? o.ray : fuera && !S.nubl && this.q > 1 ? Math.max(S.alba, S.oro) * .26 * (1 - n * .8) : 0); gl.uniform1f(u.uVin, m && m.cave ? .6 : .10); gl.uniform1f(u.uBok, this.foto ? 1 : bok); gl.uniform1f(u.uSat, reg === 'ambar' ? .86 : 1.03); gl.uniform1f(u.uCal, reg === 'ceniza' || m && m.cave && m.biome === 2 ? .5 : 0); gl.uniform1f(u.uFil, this.foto ? this.foto.f : 0);
  gl.uniform3fv(u.uNieC, o.nieC || (m && m.cave ? [.12, .10, .18] : rgb(rgb([.86, .87, .92], [.98, .74, .64], Math.max(S.oro, S.alba) * .6), m && m.id === 'linde' || G.weather === 'mist' ? [.40, .34, .60] : [.22, .26, .44], n))); gl.uniform3fv(u.uRayC, rgb([1, .92, .72], [1, .66, .36], S.oro)); gl.drawArrays(gl.TRIANGLES, 0, 3);
};

/* ---- terreno por adelantado: el trozo que vas a pisar se prepara antes de llegar, de uno en uno ---- */
LUX.adelanta = function () {
  const m = G.map; if (natCueva(m)) return this.cavando(m); if (m.id !== 'valle') return; if (this.adC) { const q = this.adC, t = performance.now(); let r; do r = q._rs ? q._rs.next() : { done: 1 }; while (!r.done && performance.now() - t < 1.6); if (r.done) { if (r.value) nmap[0].set(q, r.value); q._rs = null; this.adC = null; } return; } const c = G.cam, p = P(), dx = p.mv ? DV[p.dir][0] : 0, dy = p.mv ? DV[p.dir][1] : 0, x0 = (c.x + dx * 150 - 40) >> 8, x1 = (c.x + dx * 150 + VW + 40) >> 8, y0 = (c.y + dy * 150 - 40) >> 8, y1 = (c.y + dy * 150 + VH + 40) >> 8;
  for (let b = Math.max(0, y0); b <= Math.min(m.h - 1 >> 4, y1); b++) for (let a = Math.max(0, x0); a <= Math.min(m.w - 1 >> 4, x1); a++) { if (!m.ch[a + ',' + b]) { if (preparaChunk(m, a, b, performance.now() + 1.6)) m.chunk(a, b); return; } const q = m.chunk(a, b); if (!nmap[0].get(q)) { q._rs = relieveSueloG(q, q._s); this.adC = q; return; } }
};
