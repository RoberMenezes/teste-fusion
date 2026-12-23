'use strict';
// ===== Utilidades, material dos personagens, moldes 3D, som e voz =====
const V3 = THREE.Vector3, TAU = Math.PI * 2;
const v3 = (x = 0, y = 0, z = 0) => new V3(x, y, z);
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const suave = t => t * t * (3 - 2 * t);
const angDif = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const distXZ = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const corCache = {};
const C = h => corCache[h] || (corCache[h] = new THREE.Color(h).convertSRGBToLinear());

// tinta: cor, aspereza, metal, brilho
const tintas = {};
let TROCA_COR = null; // quando ligada, muda as cores de quem está sendo modelado (Reverso, golem azul, fera vermelha)
function T(c, r = .8, m = 0, e = 0) { if (TROCA_COR) c = TROCA_COR(c, e); const k = c + '|' + r + '|' + m + '|' + e; return tintas[k] || (tintas[k] = { c: C(c), r, m, e }); }

function matCorpo(o = {}) {
  const m = new THREE.MeshStandardMaterial(Object.assign({ vertexColors: true, side: THREE.DoubleSide, roughness: 1, metalness: 1 }, o));
  m.userData.flash = { value: new THREE.Vector4(0, 0, 0, 0) };
  m.onBeforeCompile = s => {
    s.uniforms.uFlash = m.userData.flash;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 mat; varying vec3 vMt; varying vec3 vOp;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvMt=mat; vOp=position;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
varying vec3 vMt; varying vec3 vOp; uniform vec4 uFlash;
float h31(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
float nA=ns(vOp*22.), nB=ns(vOp*vec3(190.,120.,190.));
diffuseColor.rgb*=.84+.2*nA+.1*nB*vMt.x;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(vMt.x+(nA-.5)*.18,.05,1.);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vMt.y;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
normal=normalize(normal+(vec3(nB,ns(vOp*170.+9.),nA)-.5)*.2*vMt.x);
{float pn=smoothstep(.56,.72,vMt.x);vec3 q=vOp*vec3(17.,26.,17.)+vec3(vOp.y*9.,vOp.x*14.,0.);normal=normalize(normal+(vec3(ns(q),ns(q+7.3),ns(q+3.1))-.5)*.62*pn);}`)
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=vColor*vMt.z+uFlash.rgb*uFlash.a;');
  };
  return m;
}

// Molde: junta várias formas em uma malha só (com cor, aspereza, metal e brilho por vértice)
class Molde {
  constructor() { this.p = []; this.n = []; this.c = []; this.m = []; this.i = []; }
  add(geo, tinta, t = {}) {
    const M = new THREE.Matrix4().compose(
      new V3(...(t.p || [0, 0, 0])), t.q || new THREE.Quaternion().setFromEuler(new THREE.Euler(...(t.r || [0, 0, 0]))),
      typeof t.s === 'number' ? new V3(t.s, t.s, t.s) : new V3(...(t.s || [1, 1, 1])));
    const N = new THREE.Matrix3().getNormalMatrix(M), P = geo.attributes.position, Q = geo.attributes.normal, I = geo.index;
    const a = new V3(), b = new V3(), fn = typeof tinta === 'function';
    const n = P.count, b0 = this.p.length / 3; if (I) for (let k = 0; k < I.count; k++) this.i.push(b0 + I.getX(k)); else for (let k = 0; k < n; k++) this.i.push(b0 + k);
    for (let i = 0; i < n; i++) {
      a.fromBufferAttribute(P, i).applyMatrix4(M); b.fromBufferAttribute(Q, i).applyMatrix3(N).normalize();
      const tt = fn ? tinta(a) : tinta;
      this.p.push(a.x, a.y, a.z); this.n.push(b.x, b.y, b.z); this.c.push(tt.c.r, tt.c.g, tt.c.b); this.m.push(tt.r, tt.m, tt.e);
    }
    return this;
  }
  geo() {
    const g = new THREE.BufferGeometry(); g.setIndex(this.i);
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute('mat', new THREE.Float32BufferAttribute(this.m, 3));
    return g;
  }
  malha(mat) { const x = new THREE.Mesh(this.geo(), mat); x.castShadow = x.receiveShadow = true; return x; }
}

// Superfície suave entre seções [y, largura, profundidade, z, x]
let DET = 1; // detalhe das malhas (soldados usam menos)
function loft(sec, o = {}) {
  const nu = Math.max(7, Math.round((o.nu || 26) * DET)), nv = Math.max(2, Math.round((o.nv || 20) * DET)), a0 = o.a0 || 0, a1 = o.a1 === undefined ? TAU : o.a1, e = 2 / (o.pow || 2.2);
  const S = sec.map(s => [s[0], s[1], s[2], s[3] || 0, s[4] || 0]), pos = [], idx = [], fechado = o.a1 === undefined;
  const linhas = [];
  const at = t => {
    const f = t * (S.length - 1), i = Math.min(S.length - 2, f | 0), u = f - i, A = S[Math.max(0, i - 1)], B = S[i], D = S[i + 1], E = S[Math.min(S.length - 1, i + 2)];
    return B.map((b, k) => { const p0 = A[k], p2 = D[k], p3 = E[k]; const r = .5 * (2 * b + (p2 - p0) * u + (2 * p0 - 5 * b + 4 * p2 - p3) * u * u + (3 * b - p0 - 3 * p2 + p3) * u * u * u); return k === 1 || k === 2 ? Math.max(.0005, r) : r; });
  };
  if (!o.aberto && o.tampa !== 'cima') linhas.push([S[0][0], .0005, .0005, S[0][3], S[0][4]]);
  for (let i = 0; i <= nv; i++) linhas.push(at(i / nv));
  const u = S[S.length - 1]; if (!o.aberto && o.tampa !== 'baixo') linhas.push([u[0], .0005, .0005, u[3], u[4]]);
  for (const l of linhas) for (let j = 0; j <= nu; j++) {
    const a = lerp(a0, a1, j / nu), c = Math.cos(a), s = Math.sin(a);
    pos.push(l[4] + Math.sign(c) * Math.pow(Math.abs(c), e) * l[1], l[0], l[3] + Math.sign(s) * Math.pow(Math.abs(s), e) * l[2]);
  }
  const w = nu + 1;
  for (let i = 0; i < linhas.length - 1; i++) for (let j = 0; j < nu; j++) { const k = i * w + j; idx.push(k, k + w, k + 1, k + 1, k + w, k + w + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  if (fechado) { const N = g.attributes.normal; for (let i = 0; i < linhas.length; i++) { const a = i * w, b = a + nu, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); } }
  return g;
}
const GEO = {};
const geo = (k, f) => GEO[k] || (GEO[k] = f());
const esfera = (d0 = 14, d = Math.max(7, Math.round(d0 * DET))) => geo('e' + d, () => new THREE.SphereGeometry(1, d, Math.max(6, d * .7 | 0)));
const caixa = () => geo('cx', () => new THREE.BoxGeometry(1, 1, 1));
const cone = (n = 10) => geo('co' + n, () => new THREE.ConeGeometry(1, 1, n));
const cil = (n = 14, k = 1) => geo('ci' + n + '_' + k, () => new THREE.CylinderGeometry(k, 1, 1, n));
const toro = (t = .2, n = 24, a = TAU) => geo('to' + t + n + a, () => new THREE.TorusGeometry(1, t, 8, n, a));
// Mecha: tufo curvo e afinado (cabelo, garras, chifres)
function mecha(raiz, dir, comp, larg, queda = 0, lado = null, n = 5) {
  const pts = [], P = raiz.clone(), D = dir.clone().normalize(), s = comp / n;
  for (let i = 0; i <= n; i++) { pts.push(P.clone()); P.addScaledVector(D, s); D.y -= queda / n; if (lado) D.addScaledVector(lado, 1 / n); D.normalize(); }
  const pos = [], idx = [], K = 5; const up = Math.abs(dir.y) > .9 ? v3(1, 0, 0) : v3(0, 1, 0);
  for (let i = 0; i <= n; i++) {
    const d = (pts[Math.min(n, i + 1)].clone().sub(pts[Math.max(0, i - 1)])).normalize(), a = up.clone().cross(d).normalize(), b = d.clone().cross(a), t = i / n, w = larg * (i === 0 ? .8 : Math.pow(1 - t, .7) + .02);
    for (let j = 0; j < K; j++) { const g = j / K * TAU; const q = pts[i].clone().addScaledVector(a, Math.cos(g) * w).addScaledVector(b, Math.sin(g) * w * .55); pos.push(q.x, q.y, q.z); }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < K; j++) { const a = i * K + j, b = i * K + (j + 1) % K; idx.push(a, b, a + K, b, b + K, a + K); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

// ===== Som (sintetizado) =====
const Som = {
  ctx: null, vol: .5, mudo: false, voz: true,
  ligar() { if (!this.ctx) { try { const A = window.AudioContext || window.webkitAudioContext; this.ctx = new A(); this.out = this.ctx.createGain(); this.out.gain.value = this.mudo ? 0 : this.vol; const c = this.ctx.createDynamicsCompressor(); this.out.connect(c); c.connect(this.ctx.destination); const b = this.ctx.createBuffer(1, this.ctx.sampleRate, this.ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.ruido = b; } catch (e) { } } if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); },
  alternar() { this.mudo = !this.mudo; if (this.out) this.out.gain.value = this.mudo ? 0 : this.vol; if (this.mudo && window.speechSynthesis) speechSynthesis.cancel(); return this.mudo; },
  tom(f0, f1, d, v = .2, tipo = 'sine', at = 0) { if (!this.ctx) return; const t = this.ctx.currentTime + at, o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.type = tipo; o.frequency.setValueAtTime(Math.max(20, f0), t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(this.out); o.start(t); o.stop(t + d + .02); },
  chiado(f0, f1, d, v = .2, q = 1, tipo = 'lowpass', at = 0) { if (!this.ctx) return; const t = this.ctx.currentTime + at, s = this.ctx.createBufferSource(), g = this.ctx.createGain(), f = this.ctx.createBiquadFilter(); s.buffer = this.ruido; s.loop = true; f.type = tipo; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(f); f.connect(g); g.connect(this.out); s.start(t, Math.random()); s.stop(t + d + .02); },
  ult: {},
  toca(n, v = 1) {
    if (!this.ctx || this.mudo) return; const a = this.ctx.currentTime; if (this.ult[n] && a - this.ult[n] < .05) return; this.ult[n] = a;
    const S = this;
    ({
      tiro() { S.chiado(3200, 300, .12, .22 * v); S.tom(320, 80, .09, .14 * v, 'square'); },
      sniper() { S.chiado(5000, 120, .7, .5 * v); S.tom(200, 40, .4, .4 * v, 'triangle'); },
      raio() { S.chiado(6000, 500, .25, .22 * v, 2, 'bandpass'); S.tom(900, 120, .18, .1 * v, 'sawtooth'); },
      trovao() { S.chiado(2400, 60, 1.1, .5 * v); S.tom(120, 35, .8, .4 * v); },
      fogo() { S.chiado(900, 300, .22, .12 * v); },
      gelo() { S.tom(2200, 900, .12, .07 * v, 'triangle'); S.chiado(7000, 3000, .1, .08 * v, 1, 'highpass'); },
      soco() { S.tom(170, 50, .13, .34 * v); S.chiado(1400, 200, .09, .18 * v); },
      corte() { S.chiado(1500, 6000, .13, .13 * v, 3, 'bandpass'); },
      expl() { S.chiado(1600, 50, .8, .5 * v); S.tom(110, 28, .7, .5 * v); },
      magia() { S.tom(300, 900, .25, .1 * v, 'triangle'); S.tom(450, 1350, .25, .06 * v, 'sine', .04); },
      cura() { [660, 880, 1100].forEach((f, i) => S.tom(f, f * 1.01, .25, .06 * v, 'sine', i * .05)); },
      tele() { S.chiado(400, 4000, .2, .18 * v, 2, 'bandpass'); S.tom(140, 500, .18, .15 * v); },
      escudo() { S.tom(500, 260, .3, .14 * v, 'triangle'); },
      guitarra() { [110, 165, 220].forEach(f => S.tom(f, f * .985, .9, .1 * v, 'sawtooth')); },
      ultimate() { S.tom(80, 420, .5, .3 * v, 'sawtooth'); S.tom(220, 880, .6, .14 * v, 'triangle', .1); S.chiado(300, 3000, .6, .2 * v, 1, 'bandpass'); },
      dano() { S.tom(140, 60, .12, .25 * v, 'square'); },
      clique() { S.tom(700, 900, .06, .08 * v, 'triangle'); },
      ok() { S.tom(520, 530, .1, .1 * v, 'triangle'); S.tom(780, 790, .2, .1 * v, 'triangle', .09); },
      aviso() { S.tom(420, 380, .16, .12 * v, 'square'); }
    }[n] || (() => { }))();
  },
  mus: null,
  musica(tipo) { // laço simples de graves e percussão
    clearInterval(this.mus); this.mus = null; if (!tipo) return; let p = 0; const N = { menu: [55, 55, 65.4, 49], luta: [55, 55, 65.4, 73.4], final: [49, 58.3, 46.2, 55], festa: [65.4, 98, 110, 87.3] }[tipo] || [55], bpm = tipo === 'menu' ? 84 : tipo === 'final' ? 138 : tipo === 'festa' ? 120 : 126;
    this.mus = setInterval(() => {
      if (!this.ctx || this.mudo || document.hidden) return; const n = N[(p / 16 | 0) % N.length], b = p % 16;
      if (tipo === 'menu') { if (b === 0) { this.tom(n, n, 2.6, .09, 'triangle'); this.tom(n * 3, n * 3, 2.4, .025); } if (b === 8) this.tom(n * 4, n * 4, 1.4, .02); }
      else if (tipo === 'festa') { const k = (p / 16 | 0) % 4 === 2 ? 1.189 : 1.26; if (b % 4 === 0) this.tom(125, 42, .17, .22); if (b % 8 === 4) this.chiado(2600, 900, .13, .1); if (b % 4 === 2) this.chiado(9000, 7000, .05, .04, 1, 'highpass'), this.tom(n, n, .2, .1, 'sawtooth'); if (b % 8 === 0 || b % 8 === 3 || b % 8 === 6) for (const q of [4, 4 * k, 6]) this.tom(n * q, n * q, .16, .024, 'square'); const m = [8, 0, 12, 10.08, 8, 0, 12, 0, 16, 0, 12, 0, 8 * k, 12, 0, 0][b]; if (m) this.tom(n * m, n * m, .14, .03, 'triangle'); }
      else { if (b % 4 === 0) this.tom(120, 40, .16, .2); if (b % 8 === 4) this.chiado(2500, 900, .12, .09); if (b % 2 === 0) this.tom(n * (b % 8 === 6 ? 1.5 : 1), n, .17, .09, 'sawtooth'); if (b % 4 === 2) this.chiado(9000, 7000, .04, .035, 1, 'highpass'); if (b === 0) this.tom(n * 4, n * 4, 1.2, .025, 'triangle'); }
      p++;
    }, 60000 / bpm / 4);
  }
};

// ===== Voz do computador (ou gravação, quando existir em GRAVACOES) =====
const Voz = {
  lista: [], pronta() { try { const v = speechSynthesis.getVoices(); this.lista = v.filter(x => /^pt[-_]BR/i.test(x.lang)); if (!this.lista.length) this.lista = v.filter(x => /^pt/i.test(x.lang)); } catch (e) { } },
  fala(id, texto, chave) {
    if (!Som.voz || Som.mudo) return;
    const arq = window.GRAVACOES && GRAVACOES[id + '-' + (chave || 'ultimate')];
    if (arq) { try { const a = new Audio(arq); a.play().catch(() => { }); return; } catch (e) { } }
    if (!window.speechSynthesis) return;
    if (!this.lista.length) this.pronta();
    let t = texto; for (const k in PRONUNCIA) t = t.split(k).join(PRONUNCIA[k]);
    try {
      speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t), p = VOZES[id] || [1, 1.05, 0]; u.lang = 'pt-BR'; u.pitch = p[0]; u.rate = p[1]; u.volume = 1;
      if (this.lista.length) { const f = this.lista.filter(v => /maria|francisca|luciana|female|feminin|thalita|leticia/i.test(v.name)), h = this.lista.filter(v => /daniel|antonio|felipe|male|masculin|julio/i.test(v.name) && !f.includes(v)); u.voice = (p[2] ? f[0] : h[0]) || this.lista[0]; }
      speechSynthesis.speak(u);
    } catch (e) { }
  }
};
if (window.speechSynthesis) { Voz.pronta(); try { speechSynthesis.onvoiceschanged = () => Voz.pronta(); } catch (e) { } }
