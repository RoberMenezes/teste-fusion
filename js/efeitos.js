'use strict';
// ===== Partículas, raios, anéis, luzes e marcas no chão =====
const FX = {
  itens: [], cena: null,
  iniciar(cena) {
    this.cena = cena;
    this.brilho = this.sistema(2200, true); this.fumo = this.sistema(700, false);
    this.luzes = []; for (let i = 0; i < 3; i++) { const l = new THREE.PointLight(0xffffff, 0, 16, 2); l.position.y = -50; cena.add(l); this.luzes.push({ l, t: 0, d: 1, i: 0 }); }
  },
  sistema(n, ad) {
    const g = new THREE.BufferGeometry(), P = new Float32Array(n * 3).fill(-999), K = new Float32Array(n * 4), S = new Float32Array(n);
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('cor', new THREE.BufferAttribute(K, 4)); g.setAttribute('tam', new THREE.BufferAttribute(S, 1));
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: ad ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { esc: { value: 600 } },
      vertexShader: 'attribute vec4 cor;attribute float tam;varying vec4 vC;uniform float esc;void main(){vC=cor;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=min(420.,tam*esc/max(.1,-p.z));gl_Position=projectionMatrix*p;}',
      fragmentShader: ad ? 'varying vec4 vC;void main(){float d=length(gl_PointCoord-.5)*2.;float a=pow(max(0.,1.-d),2.2);gl_FragColor=vec4(vC.rgb*a*vC.a*2.2,a*vC.a);}'
        : 'varying vec4 vC;void main(){vec2 q=gl_PointCoord-.5;float d=length(q)*2.;float a=smoothstep(1.,.1,d)*(.75+.25*sin(q.x*17.+vC.r*40.)*sin(q.y*15.));gl_FragColor=vec4(vC.rgb,a*vC.a);}'
    });
    const o = new THREE.Points(g, m); o.frustumCulled = false; this.cena.add(o);
    return { n, g, P, K, S, m, i: 0, d: Array.from({ length: n }, () => ({ t: 0 })) };
  },
  emite(s, p, vx, vy, vz, cor, tam, vida, o = {}) {
    const i = s.i; s.i = (i + 1) % s.n; const d = s.d[i]; d.t = d.v = vida; d.x = p.x; d.y = p.y; d.z = p.z; d.vx = vx; d.vy = vy; d.vz = vz; d.g = o.g || 0; d.ar = o.ar || 1.5; d.cr = o.cresce || 0; d.tm = tam; d.a = o.a === undefined ? 1 : o.a;
    s.K[i * 4] = cor.r; s.K[i * 4 + 1] = cor.g; s.K[i * 4 + 2] = cor.b;
  },
  faiscas(p, cor, n = 12, v = 6, vida = .5, tam = .16, g = 9) { const c = C(cor); for (let i = 0; i < n; i++) { const a = rnd(TAU), y = rnd(-1, 1), r = Math.sqrt(1 - y * y), s = rnd(.3, 1) * v; this.emite(this.brilho, p, Math.cos(a) * r * s, y * s + v * .25, Math.sin(a) * r * s, c, tam * rnd(.5, 1.4), vida * rnd(.5, 1.2), { g }); } },
  aura(p, cor, r = .5, tam = .3, vy = 1.2, vida = .5, a = 1) { this.emite(this.brilho, { x: p.x + rnd(-r, r), y: p.y + rnd(-r, r), z: p.z + rnd(-r, r) }, rnd(-.4, .4), vy, rnd(-.4, .4), C(cor), tam, vida, { a }); },
  fumaca(p, cor = '#3a3a3e', n = 8, tam = 1.2, vida = 1.4, v = 1.6, a = .45) { const c = C(cor); for (let i = 0; i < n; i++) this.emite(this.fumo, { x: p.x + rnd(-.3, .3), y: p.y + rnd(0, .4), z: p.z + rnd(-.3, .3) }, rnd(-v, v), rnd(.2, v), rnd(-v, v), c, tam * rnd(.6, 1.2), vida * rnd(.6, 1.2), { ar: 2, cresce: 1.3, a }); },
  explosao(p, cor, r = 3) { this.faiscas(p, cor, 26 + r * 5 | 0, r * 3.4, .6, .22 + r * .03); this.faiscas(p, '#fff2d8', 8, r * 2, .3, .5); this.fumaca(p, '#2b2a2e', 6 + r | 0, r * .75, 1.5, r * .7); this.anel(p, cor, r * 1.15, .45); this.luz(p, cor, 5, .4); },
  luz(p, cor, i = 4, d = .3) { let k = this.luzes[0]; for (const l of this.luzes) if (l.t < k.t) k = l; k.l.position.set(p.x, p.y + .6, p.z); k.l.color.copy(C(cor)); k.i = i; k.t = k.d = d; },
  mat(cor, k = 2.2, op = 1, ad = true) { const c = C(cor); return new THREE.MeshBasicMaterial({ color: new THREE.Color(c.r * k, c.g * k, c.b * k), transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide, blending: ad ? THREE.AdditiveBlending : THREE.NormalBlending }); },
  item(m, d, fn, fim) { this.cena.add(m); const o = { m, t: 0, d, fn, fim }; this.itens.push(o); if (fn) fn(0, o); return o; },
  anel(p, cor, r = 3, d = .5, y) { const m = new THREE.Mesh(geo('an', () => new THREE.RingGeometry(.78, 1, 48).rotateX(-Math.PI / 2)), this.mat(cor, 2)); m.position.set(p.x, y === undefined ? Math.max(.08, Math.min(p.y, 1)) : y, p.z); this.item(m, d, t => { const s = .1 + r * (1 - Math.pow(1 - t, 3)); m.scale.set(s, 1, s); m.material.opacity = 1 - t; }); },
  feixe(a, b, cor, w = .06, d = .12) { const l = a.distanceTo(b), m = new THREE.Mesh(geo('fx', () => new THREE.CylinderGeometry(1, 1, 1, 8, 1, true).rotateX(Math.PI / 2)), this.mat(cor, 3)); m.position.copy(a).lerp(b, .5); m.lookAt(b); this.item(m, d, t => { const s = w * (1 - t * .8); m.scale.set(s, s, l); m.material.opacity = 1 - t; }); },
  raio(a, b, cor, w = .05, d = .18, z = .5) {
    const L = a.distanceTo(b), n = Math.max(3, Math.min(14, L * 1.1 | 0)), pts = [a.clone()]; for (let i = 1; i < n; i++) pts.push(a.clone().lerp(b, i / n).add(v3(rnd(-z, z), rnd(-z, z), rnd(-z, z)))); pts.push(b.clone());
    const pos = [], idx = []; pts.forEach((p, i) => { const q = pts[Math.min(n, i + 1)].clone().sub(pts[Math.max(0, i - 1)]).normalize(), s = q.clone().cross(Math.abs(q.y) > .9 ? v3(1, 0, 0) : v3(0, 1, 0)).normalize(), t = q.clone().cross(s); for (let j = 0; j < 3; j++) { const g = j / 3 * TAU, k = p.clone().addScaledVector(s, Math.cos(g) * w).addScaledVector(t, Math.sin(g) * w); pos.push(k.x, k.y, k.z); } if (i < n) for (let j = 0; j < 3; j++) { const x = i * 3 + j, y = i * 3 + (j + 1) % 3; idx.push(x, y, x + 3, y, y + 3, x + 3); } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); const m = new THREE.Mesh(g, this.mat(cor, 3.4)); m.frustumCulled = false; this.item(m, d, t => { m.material.opacity = (1 - t) * (Math.random() < .25 ? .3 : 1); }, () => g.dispose());
  },
  esferaLuz(p, cor, r, d = .5, k = 1.6) { const m = new THREE.Mesh(esfera(20), this.mat(cor, k)); m.position.copy(p); this.item(m, d, t => { m.scale.setScalar(r * (1 - Math.pow(1 - t, 3)) + .05); m.material.opacity = (1 - t) * .7; }); },
  corte(u, cor, r = 2, alt = 1.1, inc = .3) { const m = new THREE.Mesh(geo('ct', () => new THREE.RingGeometry(.72, 1, 32, 1, -.2, 2.5).rotateX(-Math.PI / 2)), this.mat(cor, 2.6)); m.position.set(u.pos.x, u.pos.y + alt, u.pos.z); m.rotation.set(0, u.yaw + Math.PI + .1, 0); m.rotateZ(inc); this.item(m, .2, t => { m.scale.setScalar(r * (.7 + .3 * t)); m.rotateY(.12); m.material.opacity = 1 - t; }); },
  marca(p, r, d, cor = '#ff2b3a', linha) { // aviso de ataque no chão: enche até o golpe
    const m = new THREE.Mesh(geo('pl', () => new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, uniforms: { t: { value: 0 }, c: { value: C(cor) }, L: { value: linha ? 1 : 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform float t;uniform vec3 c;uniform float L;void main(){float a;if(L>.5){float b=max(abs(u.x),abs(u.y));float bd=step(.88,abs(u.x))+step(.985,abs(u.y));a=min(1.,bd)*.85+.2+.32*step((u.y+1.)*.5,t);}else{float d=length(u);if(d>1.)discard;a=smoothstep(.93,.96,d)*.9+.16+.34*step(d,t);}gl_FragColor=vec4(c*1.7,a);}' }));
    if (linha) { m.position.set((p.x + linha.x) / 2, .06, (p.z + linha.z) / 2); m.rotation.y = Math.atan2(linha.x - p.x, linha.z - p.z) + Math.PI; m.scale.set(r * 2, 1, distXZ(p, linha)); } else { m.position.set(p.x, .06, p.z); m.scale.set(r * 2, 1, r * 2); }
    return this.item(m, d, t => { m.material.uniforms.t.value = t; }, () => m.material.dispose());
  },
  redemoinho(u, cor, r, h, d) { // funil de vento que gira em volta de alguém
    const g = new THREE.Group(), U = { t: { value: 0 }, a: { value: 0 }, c: { value: C(cor) } };
    for (const [k, v, n] of [[1, 1, 3], [.7, 1.5, 2]]) {
      const m = new THREE.Mesh(geo('rdm', () => new THREE.CylinderGeometry(1, .5, 1, 48, 12, true).translate(0, .5, 0)), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: U.t, a: U.a, c: U.c, v: { value: v }, n: { value: n } },
        vertexShader: 'varying vec2 u;varying float z;uniform float t;void main(){u=uv;vec3 p=position;p.x+=.06*sin(p.y*6.+t*9.);p.z+=.06*cos(p.y*5.+t*8.);vec4 q=modelViewMatrix*vec4(p,1.);z=-q.z;gl_Position=projectionMatrix*q;}',
        fragmentShader: 'varying vec2 u;varying float z;uniform float t,a,v,n;uniform vec3 c;float fita(float x,float w){float d=abs(fract(x)-.5);return smoothstep(w,w*.25,d);}void main(){float g=sign(v),x=u.x*n+u.y*3.4*g-t*v*1.5;float b=fita(x,.13)*(.55+.45*sin(u.x*6.283+t*5.));float f=fita(x*2.+.35,.09)*.45;float e=smoothstep(0.,.06,u.y)*smoothstep(1.,.75,u.y);float l=clamp(b+f,0.,1.);gl_FragColor=vec4(mix(c,vec3(.75,.92,1.),b*b*.55)*1.5,(.05+l*.8)*e*a*smoothstep(1.2,3.6,z));}' }));
      m.scale.set(r * k, h * (k < 1 ? .85 : 1), r * k); m.frustumCulled = false; g.add(m);
    }
    return this.item(g, d, t => { g.position.set(u.pos.x, u.pos.y + .03, u.pos.z); U.t.value = t * d; U.a.value = Math.min(1, t * d * 6, (1 - t) * d * 3); }, () => g.children.forEach(m => m.material.dispose()));
  },
  passo(dt) {
    for (const s of [this.brilho, this.fumo]) {
      for (let i = 0; i < s.n; i++) { const d = s.d[i]; if (d.t <= 0) continue; d.t -= dt; if (d.t <= 0) { s.P[i * 3 + 1] = -999; s.K[i * 4 + 3] = 0; continue; } const k = Math.exp(-d.ar * dt); d.vx *= k; d.vz *= k; d.vy = d.vy * k - d.g * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; if (d.g && d.y < .04) { d.y = .04; d.vy *= -.35; } const q = d.t / d.v; s.P[i * 3] = d.x; s.P[i * 3 + 1] = d.y; s.P[i * 3 + 2] = d.z; s.K[i * 4 + 3] = d.a * (d.cr ? Math.min(1, q * 1.6) * Math.min(1, (1 - q) * 6) : q); s.S[i] = d.tm * (1 + d.cr * (1 - q)); }
      s.g.attributes.position.needsUpdate = s.g.attributes.cor.needsUpdate = s.g.attributes.tam.needsUpdate = true;
    }
    for (const l of this.luzes) { if (l.t > 0) { l.t -= dt; l.l.intensity = l.i * Math.max(0, l.t / l.d); } }
    for (let i = this.itens.length - 1; i >= 0; i--) { const o = this.itens[i]; if (o.pausa) continue; o.t += dt; const t = Math.min(1, o.t / o.d); if (o.fn) o.fn(t, o); if (o.t >= o.d || o.mata) { this.itens.splice(i, 1); this.cena.remove(o.m); if (o.fim) o.fim(); if (o.m.material && o.m.material.isMeshBasicMaterial) o.m.material.dispose(); } }
  },
  limpar() { for (const o of this.itens) { this.cena.remove(o.m); if (o.fim) o.fim(); } this.itens = []; for (const s of [this.brilho, this.fumo]) for (const d of s.d) if (d.t > 0) d.t = .001; }
};
