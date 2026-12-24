'use strict';
// ===== Corpo humano articulado =====
const PELE_M = -.02; // marca de pele: o material reconhece e deixa a luz atravessar um pouco
const RC = [.1, .137, .118]; // raio da cabeça
const dirF = (x, y, z = 1) => { const v = v3(x, y, 0); v.z = Math.sqrt(Math.max(.05, 1 - x * x - y * y)) * z; return v.normalize(); };
function naCara(x, y, k = 1) { const d = dirF(x, y); return deforma(d).multiplyScalar(k); }
function deforma(d) {
  const s = clamp((-d.y - .1) / .9), f = clamp(d.z), P = v3(d.x * RC[0] * (1 - .07 * s - .4 * suave(clamp((s - .5) / .5))) * (d.y > .3 ? 1 - .06 * (d.y - .3) : 1), d.y * RC[1] * (d.y > 0 ? .95 : 1), d.z * RC[2] * (d.z > 0 ? .93 : 1.05));
  const g = (x, y, a, b) => Math.exp(-((d.x - x) ** 2) / (a * a) - ((d.y - y) ** 2) / (b * b)) * f;
  P.z += g(0, -.2, .1, .12) * .02 + g(0, -.02, .065, .26) * .012 + g(0, .27, .5, .08) * .009 - g(.55, -.38, .17, .22) * .006 - g(-.55, -.38, .17, .22) * .006 + g(0, -.43, .17, .045) * .004 - (g(.36, .07, .2, .13) + g(-.36, .07, .2, .13)) * .013 + g(0, -.5, .2, .07) * .005 + g(0, -.82, .22, .14) * .01;
  P.x += (g(.62, -.1, .2, .13) - g(-.62, -.1, .2, .13)) * .008;
  return P;
}
function cabeca(M, o) { const tc = TROCA_COR; TROCA_COR = null; cabeca1(M, o); TROCA_COR = tc; }
function cabeca1(M, o) {
  const r = Object.assign({ iris: '#5a3a22', esclera: '#f4f0ea', inc: .2, boca: 'neutra', sobr: '#1c1716' }, o.rosto || {}), pele = o.peleT, gg = new THREE.SphereGeometry(1, 46, 34), P = gg.attributes.position, d = v3();
  const base = [];
  for (let i = 0; i < P.count; i++) { d.fromBufferAttribute(P, i).normalize(); base.push(d.clone()); const q = deforma(d); P.setXYZ(i, q.x, q.y, q.z); } gg.computeVertexNormals();
  const labio = T('#' + C(o.pele).clone().lerp(C('#8a2f33'), .38).convertLinearToSRGB().getHexString(), .5), sombra = T('#' + C(o.pele).clone().lerp(C('#40201c'), .22).convertLinearToSRGB().getHexString(), .7);
  if (!r.oculto) M.add(gg, p => { const x = p.x / RC[0], y = p.y / RC[1]; if (r.marcas) { const t = r.marcas(x, y, p.z); if (t) return t; } if (p.z > .05) { if (Math.abs(x) < .3 - Math.abs(y + .5) && Math.abs(y + .5) < .055) return labio; if (Math.abs(Math.abs(x) - .37) < .2 && Math.abs(y - .1) < .1) return sombra; } return pele; });
  else M.add(gg, r.oculto);
  for (const s of [-1, 1]) {
    if (!r.semOlhos) {
      const e = naCara(s * .37, .07, .955), fechado = r.pisca && s < 0;
      if (!fechado) {
        M.add(esfera(12), r.cheio ? T(r.cheio, .25, 0, r.brilhoOlho || .5) : T(r.esclera, .25), { p: [e.x, e.y, e.z], s: [.0235, .019, .017], r: [0, 0, s * r.inc] });
        if (!r.cheio) { const k = [e.x * .985, e.y, e.z + .0085]; M.add(esfera(12), T(r.iris, .15, 0, r.brilhoOlho || .04), { p: k, s: [.0102, r.fenda ? .014 : .0108, .0095] }); M.add(esfera(8), T(r.pupila || '#050505', .1, 0, r.pupila ? .35 : 0), { p: [k[0], k[1], k[2] + .0045], s: [r.fenda ? .0018 : .0042, r.fenda ? .011 : .0046, .0052] }); M.add(esfera(6), T('#ffffff', .1, 0, .7), { p: [k[0] + .003, k[1] + .004, k[2] + .0088], s: .0014 }); }
      }
      const tp = o.palpebra || pele;
      M.add(esfera(12), tp, { p: [e.x, e.y + (fechado ? .001 : .013), e.z - .001], s: [.0262, fechado ? .017 : .0105, .0185], r: [fechado ? 0 : -.25, 0, s * (r.inc + .1)] });
      M.add(esfera(8), T('#120d0d', .7), { p: [e.x, e.y + (fechado ? -.006 : .0068), e.z + (fechado ? .0165 : .0135)], s: [.0255, .0022, .004], r: [0, 0, s * (r.inc + .06)] });
      M.add(esfera(10), tp, { p: [e.x, e.y - .0165, e.z - .003], s: [.024, .006, .015] });
      if (r.sobr) { const b = naCara(s * .37, .29, 1.02); M.add(caixa(), T(r.sobr, .9), { p: [b.x, b.y - .002, b.z], s: [.042, .0075, .01], r: [0, s * .38, s * (r.inc + .08)] }); }
    }
    if (!r.semOrelha) { M.add(esfera(10), pele, { p: [s * .099, -.004, -.004], s: [.012, .03, .02], r: [0, s * -.3, s * .1] }); }
  }
  const b = naCara(0, -.5, 1);
  if (r.boca === 'sorriso') M.add(esfera(10), T('#3b1212', .5), { p: [.006, b.y, b.z - .0015], s: [.024, .0035, .005], r: [0, 0, .16] });
  if (r.boca === 'neutra') M.add(esfera(10), T('#4a1c1c', .6), { p: [0, b.y, b.z - .0012], s: [.021, .0018, .0045] });
  if (r.boca === 'dentes') { M.add(esfera(14), T('#1a0508', .6), { p: [0, b.y, b.z - .008], s: [.045, .021, .013] }); for (let i = 0; i < 8; i++) for (const k of [-1, 1]) M.add(cone(5), T('#f1ead8', .3), { p: [(i - 3.5) * .0105, b.y + k * (.0165 - Math.abs(i - 3.5) * .0022), b.z + .003 - Math.abs(i - 3.5) * .0016], s: [.0048, .016, .0048], r: [k > 0 ? Math.PI : 0, 0, 0] }); }
  if (r.boca === 'lingua') { M.add(esfera(10), T('#3b0d10', .5), { p: [.004, b.y, b.z - .002], s: [.027, .009, .006], r: [0, 0, .12] }); M.add(esfera(10), T('#c8202c', .35), { p: [.013, b.y - .013, b.z + .003], s: [.0125, .02, .007], r: [-.2, 0, .15] }); }
}
const claro = (h, k_) => { const c = C(h).clone().multiplyScalar(k_ || 1.45).add(new THREE.Color(.006, .006, .006)); c.r = Math.min(1, c.r); c.g = Math.min(1, c.g); c.b = Math.min(1, c.b); return c.convertLinearToSRGB(); };
function cabelo(M, o) {
  const k = Object.assign({ cor: '#191516', n: 120, comp: .085, larg: .019, esp: .5, queda: .5, dir: [.1, .3, -1], var: .35, franja: 0, atras: -.5, lados: -.12, testa: .5 }, o), c1 = T(k.cor, .62), c2 = T('#' + claro(k.cor, k.curto && 1.22).getHexString(), .42), c3 = k.cor2 && T(k.cor2, .5, 0, k.brilho2 || 0);
  if (k.curto) Object.assign(k, { n: k.nC || 1150, comp: k.curto * 1.25, larg: .0068, esp: .02, queda: 0, var: .2, nuca: 1.5, liso: 1, compFr: k.franja ? .05 : 0, franja: 0, compF: d => d.y > .3 ? 1.15 : d.y > 0 ? .9 : .6 });
  let sd = 7; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const corta = d => (d.z > .1 && d.y < k.testa - Math.abs(d.x) * .12) || (Math.abs(d.x) > .55 && d.z > -.25 && d.y < k.lados) || d.y < k.atras;
  const cap = new THREE.SphereGeometry(1, 60, 44).toNonIndexed(), P = cap.attributes.position, out = [], a = v3(), b = v3(), c = v3();
  for (let i = 0; i < P.count; i += 3) { a.fromBufferAttribute(P, i); b.fromBufferAttribute(P, i + 1); c.fromBufferAttribute(P, i + 2); const m = a.clone().add(b).add(c).normalize(); if (corta(m)) continue; for (const q of [a, b, c]) { const z = deforma(q.clone().normalize()).multiplyScalar(k.curto ? 1.075 : 1.045); out.push(z.x, z.y, z.z); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(out, 3)); g.computeVertexNormals(); M.add(g, c1);
  const tinta = d => c3 && (k.onde ? k.onde(d, R) : R() < .3) ? c3 : R() < .3 ? c2 : c1;
  if (k.cachos) { for (let i = 0; i < k.n; i++) { const y = 1 - 2 * (i + .5) / k.n, f = i * 2.39996, r = Math.sqrt(1 - y * y), d = v3(Math.cos(f) * r, y, Math.sin(f) * r); if (corta(d)) continue; const p = deforma(d).multiplyScalar(1.08 + R() * .1 + k.alto * Math.max(0, d.y)); M.add(k.cachos === 'afro' ? esfera(7) : toro(.42, 8), tinta(d), { p: [p.x, p.y, p.z], s: k.larg * (.8 + R() * .5), r: [R() * 6, R() * 6, R() * 6] }); } return; }
  for (let i = 0; i < k.n; i++) {
    const y = 1 - 2 * (i + .5) / k.n, f = i * 2.39996, r = Math.sqrt(1 - y * y), d = v3(Math.cos(f) * r, y, Math.sin(f) * r); if (corta(d)) continue;
    const p = deforma(d), fl = v3(k.dir[0], k.dir[1] - Math.max(0, -d.z) * (k.nuca === undefined ? 1.1 : k.nuca) - Math.max(0, Math.abs(d.x) - .5) * .5, k.dir[2]), D = fl.addScaledVector(d, -fl.dot(d)).normalize().addScaledVector(d, k.esp).add(v3(R() - .5, R() - .5, R() - .5).multiplyScalar(k.curto ? .22 : k.liso ? .1 : .5)), cp = k.comp * (1 - k.var / 2 + R() * k.var) * (k.compF ? k.compF(d) : 1); if (k.curto && Math.abs(d.x) > .8 && d.z > -.1 && d.y < .15) continue;
    if (k.liso) p.multiplyScalar(1.045); if (k.curto && d.y > .05 && i % 5 === 0) M.add(mecha(p.clone().multiplyScalar(1.035), D.clone().multiplyScalar(1.5).addScaledVector(d, .55), (.013 + R() * .007) * (k.pontas || 1), .0058 * (k.pontas ? 2.1 : 1), 0, null, k.pontas ? 4 : 2), tinta(d)); M.add(mecha(p, D, cp, k.larg * 1.35 * (.8 + R() * .5), k.queda, k.liso ? d.clone().multiplyScalar(-(k.abraca || cp * (k.curto ? 12.5 : 9))) : null), tinta(d));
  }
  for (let i = 0; i < k.franja; i++) { const x = lerp(-.75, .75, (i + .5) / k.franja), d = dirF(x, k.testa + .1 - x * x * .1), p = deforma(d).multiplyScalar(1.03), L = k.lado || 0; if (k.franjaDe && !k.franjaDe(x)) continue; M.add(mecha(p, v3(x * .5 + L, .15, .8), (k.compFr || .075) * (.8 + R() * .4), k.larg * 1.05, 1.9), tinta(d)); }
}
// Uma malha só, presa aos ossos, com transição suave nas juntas
const JUNTAS = { aE: 'tronco', aD: 'tronco', bE: 'aE', bD: 'aD', cE: 'quadril', cD: 'quadril', pE: 'cE', pD: 'cD' }, FILHO = { aE: 'bE', aD: 'bD', cE: 'pE', cD: 'pD' };
function vestePele(rig, M, mat) {
  const nomes = Object.keys(M), ossos = nomes.map(k => rig.J[k]), id = {}, off = {}, P = [], N = [], K = [], R = [], I = [], SI = [], SW = [];
  nomes.forEach((k, i) => { id[k] = i; const v = v3(); let o = rig.J[k]; while (o && o !== rig.g) { v.add(o.position); o = o.parent; } off[k] = v; });
  const esc = rig.J.cabeca.scale.x;
  for (const k of nomes) {
    const m = M[k], b = P.length / 3, o = off[k]; for (const i of m.i) I.push(b + i);
    for (let i = 0; i < m.p.length; i += 3) {
      const e = k === 'cabeca' ? esc : 1, y = m.p[i + 1]; P.push(m.p[i] * e + o.x, y * e + o.y, m.p[i + 2] * e + o.z); let w = 0, q = k;
      if (k === 'cabeca') { } else if (k[0] === 'a' || k[0] === 'c') { const c = k[0] === 'c', t = c ? -.42 : -.285; if (y < t + .09) { q = FILHO[k]; w = .5 * suave(clamp((t + .09 - y) / .09)); } else if (y > -.08) { q = JUNTAS[k]; w = .55 * suave(clamp((y + .08) / .1)); } }
      else if (k[0] === 'b' || k[0] === 'p') { if (y > -.08) { q = JUNTAS[k]; w = .5 * suave(clamp((y + .08) / .08)); } else if (k[0] === 'p' && y < -.36) { q = 'f' + k[1]; w = suave(clamp((-.36 - y) / .06)); } }
      else if (k === 'tronco') { if (y < .1) { q = 'quadril'; w = .6 * suave(clamp((.1 - y) / .12)); } else if (y > .48) { q = 'cabeca'; w = .7 * suave(clamp((y - .48) / .09)); } }
      else if (k === 'quadril' && y > -.03) { q = 'tronco'; w = .4 * suave(clamp((y + .03) / .08)); }
      SI.push(id[k], id[q], 0, 0); SW.push(1 - w, w, 0, 0);
    }
    for (const a of m.n) N.push(a); for (const a of m.c) K.push(a); for (const a of m.m) R.push(a);
  }
  const g = new THREE.BufferGeometry(), F = (a, n) => new THREE.Float32BufferAttribute(a, n);
  g.setIndex(I); g.setAttribute('position', F(P, 3)); g.setAttribute('normal', F(N, 3)); g.setAttribute('color', F(K, 3)); g.setAttribute('mat', F(R, 3)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(SI, 4)); g.setAttribute('skinWeight', F(SW, 4));
  g.boundingSphere = new THREE.Sphere(v3(0, .9, 0), 2.2);
  const s = new THREE.SkinnedMesh(g, mat); s.castShadow = s.receiveShadow = true; rig.g.add(s); rig.g.updateMatrixWorld(true);
  const inv = ossos.map((b, i) => new THREE.Matrix4().makeTranslation(off[nomes[i]].x, off[nomes[i]].y, off[nomes[i]].z).multiply(new THREE.Matrix4().makeScale(...(nomes[i] === 'cabeca' ? [esc, esc, esc] : [1, 1, 1]))).invert());
  s.bind(new THREE.Skeleton(ossos, inv), new THREE.Matrix4()); rig.pele = s;
}
const gs = (x, y, a, b, w, h) => Math.exp(-((x - a) ** 2) / (w * w) - ((y - b) ** 2) / (h * h));
function esculpe(g, fn) { const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), d = fn(x, y, z); if (Array.isArray(d)) P.setXYZ(i, x + d[0], y + d[1], z + d[2]); else { const l = Math.hypot(x, z) || 1; P.setXYZ(i, x + x / l * d, y, z + z / l * d); } } g.computeVertexNormals(); return g; }
const torsoM = (L, k, f) => (x, y, z) => { const X = Math.abs(x) / L, F = z > 0 ? 1 : 0; let d = 0;
  if (F) { if (f) d += .024 * gs(X, y, .064, .318, .05, .05); else { d += .02 * gs(X, y, .078, .345, .062, .052) * (y < .3 ? Math.max(0, 1 - (.3 - y) * 14) : 1); d -= .011 * gs(X, y, 0, .34, .013, .07); }
    d += .007 * gs(X, y, .034, .235, .025, .022) + .007 * gs(X, y, .034, .175, .025, .022) + .006 * gs(X, y, .034, .115, .025, .024); d -= .007 * gs(X, y, 0, .17, .009, .11); d -= .006 * gs(X, y, .105, .12, .03, .08); d += .007 * gs(X, y, .09, .438, .06, .01); }
  else { d -= .012 * gs(X, y, 0, .25, .018, .22); d += .012 * gs(X, y, .085, .36, .05, .07); }
  return [0, 0, (F ? 1 : -1) * d * k]; };
const bracoM = (A, k) => (x, y, z) => k * (.007 * A * gs(z, y, .05, -.13, .05, .06) + .006 * A * gs(z, y, -.05, -.12, .05, .08) + .003 * A * gs(0, y, 0, -.035, 1, .04) - .004 * A * gs(0, y, 0, -.085, 1, .018));
const anteM = A => (x, y, z) => .009 * A * gs(0, y, 0, -.075, 1, .045) - .004 * A * gs(0, y, 0, -.2, 1, .04);
const coxaM = L => (x, y, z) => .012 * L * gs(z, y, .08, -.17, .06, .11) + .01 * L * gs(z, y, -.08, -.2, .06, .09) - .006 * L * gs(0, y, 0, -.36, 1, .03);
const canelaM = L => (x, y, z) => .017 * L * gs(z, y, -.06, -.12, .045, .075) - .007 * L * gs(z, y, .05, -.16, .03, .12) + .007 * L * gs(z, y, .05, .0, .035, .03);
function humano(o) {
  const mat = matCorpo(o.matOp), matPele = matCorpo(Object.assign({ skinning: true }, o.matOp)); matPele.userData.flash = mat.userData.flash; const g = new THREE.Group(), M = {}, J = {}, f = o.fem, L = o.larg || 1, O = (o.ombro || 1) * (f ? .87 : 1);
  for (const k of ['quadril', 'tronco', 'cabeca', 'aE', 'aD', 'bE', 'bD', 'cE', 'cD', 'pE', 'pD', 'fE', 'fD']) { M[k] = new Molde(); J[k] = new THREE.Bone(); }
  const liga = (p, k, x, y, z = 0) => { J[k].position.set(x, y, z); p.add(J[k]); };
  liga(g, 'quadril', 0, .95); liga(J.quadril, 'tronco', 0, .03); liga(J.tronco, 'cabeca', 0, .535, .008);
  for (const [s, l] of [[1, 'E'], [-1, 'D']]) { liga(J.tronco, 'a' + l, s * .178 * O * Math.sqrt(L), .4); liga(J['a' + l], 'b' + l, 0, -.285); liga(J.quadril, 'c' + l, s * .084 * Math.sqrt(L), -.03); liga(J['c' + l], 'p' + l, 0, -.42); liga(J['p' + l], 'f' + l, 0, -.42); }
  const pele = o.peleT = T(o.pele, .55, PELE_M), cam = o.camisa || pele, cal = o.calca || cam, bota = o.bota || T('#1a1a1c', .5), mg = o.manga || cam, luva = o.luva || pele, X = o.pinta || {}, bh = o.botaH === undefined ? .2 : o.botaH, mk = o.musc === undefined ? 1 : o.musc;
  const pt = (k, d) => X[k] ? p => X[k](p) || (typeof d === 'function' ? d(p) : d) : d;
  M.tronco.add(esculpe(loft(f ? [[-.02, .128, .092], [.1, .108, .08], [.22, .128, .094, .006], [.31, .142, .108, .016], [.41, .158 * O / .87, .08, 0], [.46, .108, .064, -.008], [.5, .052, .052, -.002]] : [[-.02, .14 * L, .1 * L], [.1, .128 * L, .092 * L], [.24, .158 * L, .108 * L, .004], [.34, .184 * L * O, .114 * L, .006], [.41, .188 * L * O, .092 * L, -.004], [.452, .15 * L * O, .074, -.012], [.485, .092, .066, -.01], [.515, .06, .06, -.002]], { nu: X.tronco ? 132 : 84, nv: X.tronco ? 112 : 70, pow: 2.5 }), torsoM(L, mk, f)), pt('tronco', cam));
  M.tronco.add(loft([[.46, .062, .06, -.004], [.5, .054, .055], [.58, .052, .056, .008]], { nu: 16, nv: 3 }), pt('pescoco', o.gola || pele));
  M.quadril.add(loft(f ? [[-.14, .06 * L, .06], [-.07, .15 * L, .105 * L], [.0, .143 * L, .1 * L], [.05, .127 * L, .091 * L]] : [[-.14, .06 * L, .06], [-.07, .147 * L, .107 * L], [.0, .144 * L, .103 * L], [.05, .139 * L, .099 * L]], { nu: 48, nv: 16, pow: 2.3 }), pt('quadril', cal));
  if (o.cinto) M.quadril.add(loft([[-.005, .15 * L, .11 * L], [.04, .149 * L, .11 * L]], { nu: 30, nv: 2, aberto: 1 }), o.cinto);
  const A = L * (f ? .82 : 1);
  for (const [s, l] of [[1, 'E'], [-1, 'D']]) {
    const e = p => { const q = p; q.lado = s; return q; };
    M['a' + l].add(esculpe(loft([[-.285, .039 * A, .041 * A], [-.2, .046 * A, .05 * A], [-.1, .05 * A, .055 * A], [-.03, .052 * A, .06 * A], [.005, .052 * A, .06 * A, 0, -.004 * s], [.032, .038 * A, .05 * A, 0, -.012 * s], [.046, .014, .026, 0, -.02 * s]], { nu: 24, nv: 24, tampa: 'cima' }), bracoM(A, mk)), X.braco ? p => X.braco(e(p)) || mg : p => o.mangaCurta && p.y < -.12 ? pele : mg);
    M['b' + l].add(esculpe(loft([[-.265, .025 * A, .028 * A], [-.16, .036 * A, .038 * A], [-.06, .043 * A, .044 * A], [0, .039 * A, .041 * A]], { nu: 24, nv: 22, tampa: 'baixo' }), anteM(A)), X.ante ? p => X.ante(e(p)) || mg : p => o.luva && p.y < -(o.luvaH || .15) ? luva : o.mangaCurta || o.manga34 && p.y < -.1 ? pele : mg);
    const h = M['b' + l], tl = luva; // mão: palma e dedos levemente fechados
    h.add(geo('palma', () => loft([[-.045, .017, .037], [-.01, .021, .04], [.035, .019, .029]], { nu: 16, nv: 6, pow: 4 })), tl, { p: [0, -.297, .003] });
    for (let i = 0; i < 4; i++) { h.add(esfera(7), tl, { p: [s * -.004, -.342 - (i === 1 || i === 2 ? .004 : 0), .024 - i * .016], s: [.0105, .024, .0095], r: [0, 0, s * .18] }); h.add(esfera(7), tl, { p: [s * -.016, -.362, .024 - i * .016], s: [.0095, .017, .0088], r: [0, 0, s * .9] }); }
    h.add(esfera(7), tl, { p: [s * -.018, -.305, .037], s: [.011, .028, .011], r: [-.5, 0, s * .3] });
    M['c' + l].add(esculpe(loft([[-.42, .049 * L, .053 * L], [-.32, .058 * L, .063 * L], [-.14, .07 * L, .078 * L, 0], [-.02, .073 * L, .092 * L, -.002], [.05, .055 * L, .07 * L]], { nu: 28, nv: 30, tampa: 'cima' }), coxaM(L)), pt('coxa', X.coxa ? p => X.coxa(e(p)) || cal : cal));
    M['p' + l].add(esculpe(loft([[-.42, .036, .04], [-.3, .042 * L, .046 * L, -.004], [-.14, .054 * L, .06 * L, -.012], [0, .049 * L, .053 * L]], { nu: 26, nv: 28, tampa: 'baixo' }), canelaM(L)), X.canela ? p => X.canela(e(p)) || (p.y < -.42 + bh ? bota : cal) : p => p.y < -.42 + bh ? bota : o.bermuda ? pele : cal);
    M['p' + l].add(loft([[-.095, .034, .02, 0], [-.06, .042, .036, 0], [.04, .043, .04, .004], [.11, .044, .027, .012], [.165, .02, .012, .018]], { nu: 18, nv: 12 }).rotateX(Math.PI / 2), bota, { p: [0, -.432, 0], }); if (bh > .08) M['p' + l].add(loft([[-.42 + bh - .022, .05 * L + (bh > .2 ? .012 : 0), .055 * L + (bh > .2 ? .012 : 0), -.008], [-.42 + bh + .006, .052 * L + (bh > .2 ? .012 : 0), .057 * L + (bh > .2 ? .012 : 0), -.008]], { nu: 22, nv: 2, pow: 2.6 }), bota);
    M['p' + l].add(loft([[-.1, .036, .011], [.03, .044, .011], [.12, .046, .011], [.17, .022, .01]], { nu: 16, nv: 8 }).rotateX(Math.PI / 2), T('#0e0e10', .8), { p: [0, -.468, 0] });
  }
  if (!o.semCabeca) cabeca(M.cabeca, o);
  for (const k in M.cabeca) if (k === 'p') for (let i = 1; i < M.cabeca.p.length; i += 3) M.cabeca.p[i] += .125;
  const hm = new Molde(); if (o.cabelo) cabelo(hm, o.cabelo); if (o.cabecaExtra) o.cabecaExtra(hm); for (let i = 1; i < hm.p.length; i += 3) hm.p[i] += .125;
  { const b0 = M.cabeca.p.length / 3; for (const i of hm.i) M.cabeca.i.push(b0 + i); }
  for (const q of ['p', 'n', 'c', 'm']) { const A2 = M.cabeca[q], B2 = hm[q]; for (let i = 0; i < B2.length; i++) A2.push(B2[i]); }
  const rig = { g, J, mat, prop: {}, tipo: 'h', pose: {}, esc: o.esc || 1 };
  rig.novoProp = (n, pai, fn, vis = true, op) => { const m = new Molde(); fn(m); const x = m.malha(op ? matCorpo(op) : mat); x.visible = vis; J[pai].add(x); return rig.prop[n] = x; };
  if (o.extra) o.extra(M, rig);
  J.cabeca.scale.setScalar(o.cabS || 1.1); vestePele(rig, M, matPele);
  g.scale.setScalar(rig.esc); return rig;
}
// cauda articulada
function cauda(rig, pai, n, r, comp, tinta, ponta, pos = [0, 0, -.09], inc = -1.9) {
  const S = []; let p = rig.J[pai]; const s = comp / n;
  for (let i = 0; i < n; i++) { const g = new THREE.Group(), m = new Molde(), a = r * Math.pow(1 - i / n, .75) + .008, b = r * Math.pow(1 - (i + 1) / n, .75) + .008; if (i) g.position.y = s; else { g.position.set(...pos); g.rotation.x = inc; } m.add(loft([[-.01, a, a], [s * 1.04, b, b]], { nu: 12, nv: 5 }), tinta); if (i === n - 1 && ponta) ponta(m, s); g.add(m.malha(rig.mat)); p.add(g); p = g; S.push(g); }
  rig.cauda = S; rig.caudaInc = inc; return S;
}
const escama = (a, b, k = 26) => { const A = T(a, .5, .1), B = T(b, .65); return p => (Math.sin(p.y * k * 6 + Math.floor((Math.atan2(p.z, p.x) + 3.2) * 4) * 1.57) > .25 ? A : B); };
function garras(M, l, t, comp = .13, n = 4, larg = .012) { for (let i = 0; i < n; i++) M['b' + l].add(mecha(v3(0, -.36, .032 - i * .021), v3(0, -1, .12), comp, larg, -.0, v3(0, 0, .5)), t); }
const estilo = { tachinha: T('#c9c9cf', .25, 1) };
const zig = (v, a, f) => a * (Math.abs(((v * f) % 1 + 1) % 1 - .5) * 4 - 1);
const PELE = { clara: '#e8bd9d', media: '#d9a17a', palida: '#eedccf', negra: '#6e4329', bege: '#dcae86' };

// ===== Heróis =====
const CORES_EL = { trovao: '#ff2a2a', fogo: '#ff7a1a', solar: '#ffb52e', planta: '#4fce3a', gelo: '#7fdcff', vento: '#8fb8ff', terra: '#b5793a' };
const MODELO = {
  reverso() { // Mega Fire Reverso: roupa verde, V branco em zigue-zague na gola e cabelo branco arrepiado
    const v = T('#1f7a3a', .7), v2 = T('#17592b', .75), b = T('#f1efe9', .6);
    return humano({
      esc: .93, pele: PELE.clara, larg: .92, camisa: v, calca: v2, bota: b, luva: b,
      pinta: { tronco: p => { const y = p.y - .27 - Math.abs(p.x) * 1.25 - zig(p.x, .028, 13); return p.z > 0 && y > 0 && y < .045 ? b : null; } },
      rosto: { esclera: '#08080a', iris: '#ffffff', pupila: '#ffffff', brilhoOlho: .35, inc: .34, sobr: '#e9e7e2' },
      cabelo: { cor: '#f3f1ec', curto: .06, pontas: 3.2, n: 170, comp: .125, larg: .022, esp: .6, dir: [0.25, .4, -.4], queda: .12, franja: 9, lado: .3, compFr: .095 }
    });
  },
  megafire(el = 'fogo', muda) { // muda: a Light e o Reverso usam o mesmo corpo com outras cores e outro cabelo
    const preto = T('#131316', .55), W = { trovao: ['#a80f14', '#131316'], fogo: ['#1d1a1b', '#d9541c'], solar: ['#ece9e2', '#1b1b1f'], planta: ['#1d5c28', '#121a13'], gelo: ['#d8ecf5', '#2f7fb0'], vento: ['#1b2f63', '#e6ebf2'], terra: ['#5b3a22', '#1c1613'] }[el], A = T(W[0], .75), B = T(W[1], .65), cl = T(CORES_EL[el], .45, .1, .45);
    const pinta = {
      trovao: { tronco: p => { const a = Math.abs(p.x); if (p.y > .41 - a * .5 && p.y > .36 + zig(p.x, .02, 14)) return preto; if (Math.abs(p.y - .24 - zig(p.x, .025, 9)) < .014 && p.z > 0) return preto; if (p.y < .07 && a > .06 + p.y * 1.2) return preto; }, ante: p => Math.abs(p.y + .1 + zig(p.x + p.z, .015, 20)) < .012 ? preto : null },
      fogo: { tronco: p => { if (p.z > .04 && Math.abs(p.x) < .045 + (p.y - .1) * .09) return T('#dfd8cf', .85); if (p.z > 0 && Math.abs(Math.abs(p.x) - .095) < .009 && p.y > .15) return T('#e01e1e', .4, 0, .5); const y = p.y - zig(p.x + p.z * .7, .04, 11); if (y < .1) return T('#c42313', .7); }, coxa: p => p.y > -.05 + zig(p.x * p.lado + p.z, .03, 12) ? T('#c42313', .7) : T('#dd6a1c', .75), canela: p => p.y < -.16 + zig(p.x + p.z, .03, 14) ? T('#f0bc22', .5) : T('#dd6a1c', .75), quadril: p => T('#c42313', .7) },
      solar: { tronco: p => { const lim = .24 + zig(p.x, .05, 13) + Math.abs(p.x) * .4; if (p.z > -.02 && p.y > lim) return T('#ef7a1a', .55, 0, .12); if (p.z > -.02 && p.y > lim - .035) return preto; }, braco: p => p.y < -.14 && p.y > -.19 ? T('#ef7a1a', .5, 0, .4) : null, coxa: p => p.y > -.34 ? T('#202024', .7) : null, canela: p => p.y < -.36 ? T('#ef7a1a', .5) : null },
      planta: { tronco: p => p.y > .37 + zig(Math.atan2(p.x, p.z), .035, 1.6) ? preto : Math.abs(p.x) < .02 ? preto : null, ante: p => Math.sin(p.y * 70 + Math.atan2(p.x, p.z) * 1) > .75 ? T('#7ad04a', .6, 0, .2) : null },
      gelo: { tronco: p => p.y < .16 + zig(p.x, .04, 8) ? T('#2f7fb0', .6) : Math.abs(p.x) < .012 ? T('#7fdcff', .3, 0, .8) : null },
      vento: { tronco: p => Math.abs(p.y - .2 - Math.sin(p.x * 14) * .04) < .025 ? T('#e6ebf2', .7) : null, braco: p => p.y < -.2 ? T('#e6ebf2', .7) : null },
      terra: { tronco: p => p.y > .33 + zig(p.x, .02, 7) || Math.abs(p.x) > .13 ? T('#2a1e17', .8) : Math.abs(p.x) < .03 && p.y < .3 ? T('#2a1e17', .8) : null }
    }[el];
    const r = humano((muda || (o => o))({
      esc: .93, pele: PELE.clara, larg: el === 'terra' ? 1.12 : .92, camisa: A, calca: { trovao: T('#17171a', .7), fogo: T('#dd6a1c', .75), solar: T('#e9e6df', .8), planta: B, gelo: T('#e4eff5', .75), vento: T('#15224a', .8), terra: T('#2a201a', .85) }[el], bota: { trovao: T('#2c2c30', .5), fogo: T('#f0bc22', .5), solar: T('#e9e6df', .6), planta: T('#26401f', .7), gelo: T('#2f7fb0', .4), vento: T('#e6ebf2', .5), terra: T('#3a281b', .8) }[el],
      luva: el === 'solar' ? null : T(el === 'gelo' ? '#bfe6f5' : el === 'planta' ? '#1a2b18' : '#101012', .55), pinta, cinto: el === 'trovao' || el === 'terra' ? preto : null,
      rosto: { iris: '#3b2618', inc: .26, sobr: '#141112', marcas: el === 'trovao' ? (x, y) => Math.abs(x - .37 - zig(y, .05, 3)) < .055 && y > -.35 && y < .52 ? T('#d3131b', .5, 0, .5) : null : null },
      cabelo: { cor: '#171516', curto: .06, pontas: 3.2, n: 170, comp: .1, larg: .02, esp: .6, dir: [0.2, .4, -.4], queda: .35, franja: 9, lado: .3, compFr: .085 },
      cabecaExtra: el === 'solar' ? M => { M.add(new THREE.SphereGeometry(1, 28, 14, 0, TAU, 0, Math.PI * .46), T('#eeebe4', .7), { p: [0, .03, -.01], s: [.119, .125, .14], r: [-.12, 0, 0] }); M.add(cil(24), T('#eeebe4', .7), { p: [0, .058, .115], s: [.088, .01, .085], r: [.12, 0, 0] }); for (const x of [-.045, 0, .045]) M.add(caixa(), T('#ef7a1a', .4, 0, .8), { p: [x, .066, .135], s: [.012, .006, .08], r: [.12, x * 4, 0] }); M.add(caixa(), T('#ef7a1a', .4, 0, .8), { p: [0, .072, .108], s: [.13, .006, .012] }); } : el === 'gelo' ? M => { M.add(loft([[-.16, .13, .13, -.03], [0, .14, .145, -.03], [.1, .125, .14, -.03], [.165, .06, .08, -.05]], { a0: 2.35, a1: 7.07, aberto: 1, nu: 30 }), T('#cfe4ef', .85)); } : null,
      extra: (M, rig) => {
        M.bE.add(cil(18), T('#e8761a', .35, .3), { p: [0, -.225, 0], s: [.043, .045, .045] }); M.bE.add(cil(18), T('#2a2a2e', .3, .7), { p: [.042, -.225, 0], s: [.026, .016, .026], r: [0, 0, Math.PI / 2] }); M.bE.add(cil(18), cl, { p: [.051, -.225, 0], s: [.019, .006, .019], r: [0, 0, Math.PI / 2] });
        M.tronco.add(loft([[.45, .085, .078], [.5, .082, .076, -.006]], { nu: 26, nv: 2, aberto: 1 }), el === 'solar' ? T('#ef7a1a', .6) : B);
        if (el === 'trovao') { M.tronco.add(mecha(v3(.1, -.35, -.17), v3(-.12, 1, -.02), 1.35, .045, 0, v3(-.35, 0, 0), 9), T('#c41016', .25, .3, .7)); }
        if (el === 'fogo') rig.novoProp('argolas', 'tronco', () => { }, false);
        for (const l of ['E', 'D']) {
          if (el === 'fogo') { rig.novoProp('argola' + l, 'b' + l, m => { m.add(toro(.13, 30), T('#ff7a1a', .5, 0, 3.4), { p: [0, -.34, 0], s: .3, r: [0, Math.PI / 2, 0] }); m.add(toro(.05, 30), T('#ffe07a', .5, 0, 4), { p: [0, -.34, 0], s: .3, r: [0, Math.PI / 2, 0] }); }, false); }
          if (el === 'terra') { for (const [y, s] of [[-.13, .075], [-.22, .1], [-.33, .115]]) M['b' + l].add(geo('ro', () => new THREE.DodecahedronGeometry(1, 1)), p => Math.abs(Math.sin(p.y * 40 + p.x * 60)) < .16 ? T('#ffb14a', .5, 0, .9) : T('#6f6258', .95), { p: [0, y, 0], s, r: [y * 9, 1, 0] }); const s = l === 'E' ? 1 : -1; M['a' + l].add(geo('ro', () => 0), T('#6f6258', .95), { p: [s * .03, .02, 0], s: [.095, .075, .09] }); }
          if (el === 'gelo') { const s = l === 'E' ? 1 : -1; for (let i = 0; i < 5; i++) M['a' + l].add(cone(5), T('#bdf0ff', .08, .1, .35), { p: [s * (.02 + i * .008), .05, -.04 + i * .022], s: [.017, .1 + (i % 2) * .06, .017], r: [0, 0, -s * (.4 + i * .12)] }); }
          if (el === 'planta') for (let i = 0; i < 4; i++) M['b' + l].add(mecha(v3(0, -.05 - i * .05, 0), v3((i % 2 ? 1 : -1), .3, .3), .07, .016), T('#4e9e34', .7));
        }
        if (el === 'planta') for (let i = 0; i < 9; i++) { const a = lerp(-2.4, 2.4, i / 8) + Math.PI / 2; M.tronco.add(mecha(v3(Math.cos(a) * .08, .46, Math.sin(a) * .075), v3(Math.cos(a), .55, Math.sin(a)), .12, .026, .5), T('#58b03a', .65)); }
        if (el === 'solar') { rig.novoProp('esfera', 'bD', m => { m.add(esfera(18), T('#ff9a2e', .4, 0, 4), { p: [0, -.45, .06], s: .055 }); }); rig.novoProp('espada', 'bD', m => { m.add(loft([[0, .022, .01], [.9, .03, .008], [1.15, .002, .002]], { nu: 10, nv: 8, pow: 1.4 }).rotateX(Math.PI / 2), T('#ffc04a', .3, 0, 3.6), { p: [0, -.32, .05] }); m.add(caixa(), T('#e8a020', .3, .9), { p: [0, -.32, .03], s: [.16, .03, .03] }); }, false); }
        if (el === 'trovao') rig.novoProp('espadaT', 'bD', m => { // lâmina em forma de raio
          const lam = (k, e) => { const s = new THREE.Shape(); [[-.03, 0], [-.075, .42], [-.005, .4], [-.06, .8], [.01, .78], [.02, 1.32], [.085, .66], [.02, .68], [.085, .28], [.03, .3], [.035, 0]].forEach(([x, y], i) => i ? s.lineTo(x * k, y) : s.moveTo(x * k, y)); return new THREE.ExtrudeGeometry(s, { depth: e, bevelEnabled: false }).translate(0, 0, -e / 2).rotateX(Math.PI / 2); };
          m.add(lam(1.5, .018), T('#ff2222', .3, 0, 3), { p: [0, -.32, .08] }); m.add(lam(.75, .03), T('#ffc8b8', .3, 0, 3.4), { p: [0, -.32, .1] });
          m.add(caixa(), T('#2c2c30', .35, .8), { p: [0, -.32, .06], s: [.2, .045, .045] }); m.add(cil(12), T('#17171a', .6), { p: [0, -.32, -.04], s: [.018, .2, .018], r: [Math.PI / 2, 0, 0] }); m.add(esfera(12), T('#ff2222', .3, 0, 3), { p: [0, -.32, -.15], s: .028 });
        }, false);
        if (el === 'gelo') rig.novoProp('arcoS', 'bE', m => { // arco especial: maior, com cristais e corda de luz (plano da corda para a frente)
          const w = 1.05, R = .92, pt = a => v3(0, -.38 + (1 - Math.cos(a)) * R * .7, Math.sin(a) * R);
          for (let i = 0; i < 14; i++) { const a = pt(lerp(-w, w, i / 14)), b = pt(lerp(-w, w, (i + 1) / 14)), d = b.clone().sub(a), e = .042 - Math.abs(i - 6.5) * .0035; m.add(cil(8), T(i % 3 ? '#8fe4ff' : '#e8fbff', .1, .2, 1.3), { p: a.clone().add(b).multiplyScalar(.5).toArray(), s: [e, d.length() * 1.08, e], q: new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), d.normalize()) }); }
          for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const a = pt(s * (.3 + i * .22)); m.add(cone(5), T('#c8f4ff', .08, .1, .9), { p: [a.x, a.y - .07, a.z], s: [.03, .2 - i * .015, .03], r: [Math.PI + s * .35, 0, 0] }); }
          const a = pt(-w), b = pt(w); m.add(cil(6), T('#ffffff', .3, 0, 3), { p: [0, (a.y + b.y) / 2, 0], s: [.007, a.distanceTo(b), .007], r: [Math.PI / 2, 0, 0] });
        }, false);
        if (el === 'gelo') rig.novoProp('arco', 'bE', m => { m.add(toro(.03, 22, 2.5), T('#bdf0ff', .1, .2, .9), { p: [0, -.02, 0], s: [.55, .55, .8], r: [Math.PI / 2, 0, 0], q: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -Math.PI / 2, 0)).multiply(new THREE.Quaternion().setFromAxisAngle(v3(0, 0, 1), -Math.PI / 2 - 1.25)) }); });
        if (el === 'vento') { const mt = rig.novoProp('martelo', 'bD', m => { // cabo longo e as duas metades da prancha abertas como asas, com uma turbina em cada
          const Y = 0, Z = 1.16, br = T('#e4e9f4', .35, .25), cz = T('#aab4cc', .35, .5), az = T('#2f62c4', .35, .3, .25), es = T('#1b2c66', .5, .3), lz = T('#5cc4ff', .3, 0, 1.7), R90 = [Math.PI / 2, 0, 0];
          m.add(cil(14), br, { p: [0, Y, .56], s: [.026, 1.1, .026], r: R90 }); m.add(cil(14), es, { p: [0, Y, -.1], s: [.042, .5, .042], r: R90 }); m.add(cil(14), lz, { p: [0, Y, .165], s: [.044, .03, .044], r: R90 }); m.add(cone(12), lz, { p: [0, Y, -.42], s: [.042, .15, .042], r: [-Math.PI / 2, 0, 0] });
          m.add(cil(14), es, { p: [0, Y, Z - .04], s: [.065, .2, .065], r: R90 }); m.add(cil(14), lz, { p: [0, Y, Z + .07], s: [.045, .03, .045], r: R90 });
          const fora = [[.15, -.1], [.27, -.15], [.36, -.36], [.45, -.34], [.8, -.4], [.95, -.25], [.9, -.02], [1, .22], [.93, .32], [.5, .36], [.38, .4], [.27, .15], [.15, .1]], dentro = [[.31, -.1], [.42, -.26], [.77, -.32], [.86, -.21], [.82, 0], [.89, .2], [.84, .25], [.46, .28], [.31, .1]];
          const placa = (P, s, e, k = 1) => { const f = new THREE.Shape(); P.forEach(([o, w], i) => { const y = s * (.6 + (o - .6) * k), x = w * k; i ? f.lineTo(x, y) : f.moveTo(x, y); }); return new THREE.ExtrudeGeometry(f, { depth: e, bevelEnabled: false }).translate(0, 0, -e / 2).rotateY(-Math.PI / 2); };
          for (const s of [-1, 1]) {
            m.add(placa(fora, s, .05), br, { p: [0, Y, Z] }); m.add(placa(dentro, s, .062, 1.05), lz, { p: [0, Y, Z] }); m.add(placa(dentro, s, .076, .95), az, { p: [0, Y, Z] });
            for (const w of [-1, 1]) { m.add(caixa(), br, { p: [0, Y + s * .15, Z + w * .075], s: [.075, .17, .04], r: [w * s * .3, 0, 0] }); m.add(caixa(), cz, { p: [0, Y + s * .27, Z + w * .1], s: [.09, .07, .06] }); }
            for (const x of [-1, 1]) { const q = [x * .042, Y + s * .61, Z - .03]; m.add(cil(24), cz, { p: q, s: [.17, .022, .17], r: [0, 0, Math.PI / 2] }); for (const [r, t, k] of [[.172, .1, lz], [.115, .1, br], [.06, .16, es]]) m.add(toro(t, 28), k, { p: [q[0] + x * .012, q[1], q[2]], s: r, r: [0, Math.PI / 2, 0] }); m.add(esfera(10), lz, { p: [q[0] + x * .01, q[1], q[2]], s: [.015, .03, .03] }); }
          }
        }, false); mt.position.y = -.34; mt.rotation.z = Math.PI / 2; }
        if (el === 'vento') { M.tronco.add(toro(.35, 22), T('#e6ebf2', .9), { p: [0, .48, 0], s: [.085, .08, .1], r: [Math.PI / 2, 0, 0] }); rig.novoProp('cachecol', 'tronco', m => m.add(mecha(v3(.03, .47, -.08), v3(.2, .1, -1), .65, .055, .5, null, 8), T('#e6ebf2', .9))); const b = new Molde(); b.add(loft([[-.62, .05, .02], [-.4, .17, .03], [.4, .17, .03], [.72, .04, .02, .06]], { nu: 26, nv: 18 }).rotateX(Math.PI / 2), p => Math.abs(p.x) < .02 || Math.abs(p.x) > .14 ? T('#7fb0ff', .3, .2, 1.2) : T('#1a2c5e', .3, .6)); for (const x of [-.12, .12]) { b.add(cil(14, .7), T('#c7ccd6', .3, .9), { p: [x, -.03, -.5], s: [.05, .16, .05], r: [Math.PI / 2, 0, 0] }); b.add(esfera(10), T('#9fd0ff', .4, 0, 4), { p: [x, -.03, -.6], s: .035 }); } const mm = b.malha(rig.mat); mm.position.y = -.03; rig.g.add(mm); rig.prop.prancha = mm; }
      }
    }));
    return r;
  },
  fern(muda) {
    const az = T('#1f4fa0', .7), ve = T('#a8141c', .45), am = T('#f2bd1d', .35, .35, .15);
    return humano((muda || (o => o))({
      esc: 1.05, pele: PELE.clara, larg: 1.2, ombro: 1.08, camisa: az, luva: ve, luvaH: .06, bota: ve, botaH: .27, gola: az,
      pinta: { tronco: p => { const a = Math.abs(p.x); if (p.z > -.03 && p.y > .3) { const k = a - (p.y - .3) * .85 - .02; if (Math.abs(k) < .016) return am; if (Math.abs(k - .032) < .016) return ve; } if (p.y < .09 && a > .07 + p.y * .9) return ve; } },
      rosto: { iris: '#4b2f1c', sobr: '#171314', inc: .16 }, cabelo: { cor: '#161314', curto: .06, pontas: 3.2, n: 190, comp: .055, larg: .014, esp: .9, dir: [0.1, .4, -.4], queda: 0, testa: .56 },
      extra: M => { for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, L = i % 2 ? .055 : .098; M.tronco.add(mecha(v3(Math.sin(a) * .01, .3 + Math.cos(a) * .01, .148), v3(Math.sin(a), Math.cos(a), .12), L, .021), am); } M.tronco.add(esfera(12), am, { p: [0, .3, .146], s: [.034, .034, .016] }); for (const l of ['E', 'D']) M['b' + l].add(esfera(12), ve, { p: [0, -.31, .004], s: [.042, .056, .05] }); }
    }));
  },
  glilda() {
    const li = T('#a98bc4', .92), alg = T('#f4efe8', 1), mar = T('#7b5236', .85), esc = T('#2b211c', .85);
    return humano({
      musc: 0, esc: .96, fem: 1, pele: PELE.clara, larg: 1.02, camisa: li, calca: mar, bota: T('#4a2716', .5), botaH: .3, gola: T('#18161a', .8),
      pinta: { coxa: p => p.z > .01 && Math.abs(p.x) < .035 + p.y * .03 && p.y > -.36 ? esc : null, tronco: p => p.z > .03 && p.y > .4 - Math.abs(p.x) * 1.6 && p.y > .3 ? T('#18161a', .8) : p.z > .05 && Math.abs(p.y - .06) < .06 && Math.abs(Math.abs(p.x) - .078) < .006 ? T('#e8b81f', .5) : null },
      rosto: { iris: '#3a8fd0', sobr: '#b58a35', inc: .14, boca: 'sorriso' }, cabelo: { cor: '#e3b83e', curto: .066, n: 200, comp: .115, larg: .017, esp: .12, dir: [.15, -.5, -.6], queda: .9, franja: 9, lado: .5, compFr: .085, atras: -.65, lados: -.4 },
      extra: M => {
        M.tronco.add(loft([[-.07, .152, .118], [0, .15, .116], [.12, .134, .106], [.26, .15, .118, .01], [.36, .158, .112, .008]], { nu: 36, nv: 16, aberto: 1, pow: 2.4 }), p => p.z > .06 && p.y > -.04 && p.y < .1 && Math.abs(p.x) < .085 ? (Math.abs(Math.abs(p.x) - .078) < .008 ? T('#e8b81f', .5) : T('#9779b3', .92)) : li);
        M.tronco.add(toro(.4, 20), li, { p: [0, .455, -.035], s: [.085, .075, .085], r: [Math.PI / 2 + .5, 0, 0] });
        for (const l of ['E', 'D']) { for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; M['b' + l].add(esfera(7), alg, { p: [Math.cos(a) * .036, -.24 + (i % 3) * .008, Math.sin(a) * .038], s: .021 }); M['p' + l].add(esfera(7), alg, { p: [Math.cos(a) * .056, -.12 + (i % 3) * .01, Math.sin(a) * .06 - .01], s: .025 }); } for (let i = 0; i < 6; i++) M['p' + l].add(caixa(), T('#d9c7a5', .8), { p: [0, -.17 - i * .035, .043 - i * .001], s: [.036, .005, .012], r: [0, 0, i % 2 ? .4 : -.4] }); }
      }
    });
  },
  garraveloz() {
    const az = T('#1566b0', .6), pr = T('#191a1f', .6), li = T('#2a6cff', .3, 0, 1.3);
    return humano({
      esc: .89, pele: PELE.clara, larg: .88, camisa: az, manga: pr, calca: pr, luva: T('#0f1013', .5), bota: T('#101116', .4), botaH: .24, gola: pr,
      pinta: { tronco: p => { const a = Math.abs(p.x), z = zig(p.y, .018, 12); if (a + z > .13) return pr; if (Math.abs(p.y - .23 - zig(p.x, .03, 9)) < .011 && p.z > 0) return pr; if (Math.abs(a + z - .126) < .006) return li; if (p.y > .41 - a * .7) return pr; }, coxa: p => p.y > -.07 + zig(p.x + p.z, .045, 10) ? az : Math.abs(p.x * p.lado - .06) < .006 ? li : null, canela: p => Math.abs(p.z) < .008 && p.x * p.lado > 0 ? li : null, ante: p => Math.abs(p.z) < .006 ? li : null },
      rosto: { iris: '#2d8fe0', sobr: '#1c5f9c', inc: .24, boca: 'sorriso' }, cabelo: { cor: '#1f7fcb', curto: .06, pontas: 3.2, n: 180, comp: .115, larg: .021, esp: .75, dir: [-0.2, .4, -.4], queda: .15, franja: 6, lado: -.4 },
      extra: (M, r) => { M.tronco.add(loft([[.44, .088, .08], [.51, .1, .086, -.01]], { nu: 26, nv: 2, aberto: 1 }), pr); for (const l of ['E', 'D']) r.novoProp('garra' + l, 'b' + l, m => { for (let i = 0; i < 4; i++) m.add(mecha(v3(0, -.35, .035 - i * .022), v3(0, -1, .1), .2, .011, 0, v3(0, 0, .5)), T('#2f6bff', .2, 0, 3)); }, false); }
    });
  },
  shurick(mascara = true) {
    const pr = T('#0d0d10', .38, .35), ro = T('#8a4dff', .3, .1, 1.5), pt = T('#2b2b31', .3, .7);
    const lin = p => Math.abs(p.y - .34 + Math.abs(p.x) * .7) < .0045 || Math.abs(p.y - .24 + Math.abs(p.x) * .9) < .0045 || (Math.abs(Math.abs(p.x) - .1) < .0045 && p.y < .16);
    return humano({
      esc: .97, fem: 1, pele: PELE.negra, larg: 1.08, camisa: pr, luva: T('#0b0b0d', .3, .4), bota: T('#0b0b0d', .3, .4), gola: pr,
      pinta: { tronco: p => p.z > 0 && lin(p) ? ro : p.y > .42 ? pt : null, braco: p => Math.abs(p.y + .08 + Math.abs(p.z) * .9) < .004 ? ro : null, ante: p => Math.abs(p.y + .1 + Math.abs(p.z) * .9) < .004 || Math.abs(p.y + .16 + Math.abs(p.z) * .9) < .004 ? ro : null, coxa: p => Math.abs(p.x * p.lado - .05 - p.y * .03) < .004 && p.z > 0 ? ro : null, canela: p => Math.abs(p.y + .1 + Math.abs(p.x) * 1.2) < .004 && p.z > 0 ? ro : null },
      rosto: mascara ? { oculto: p => Math.abs(p.x) < .003 && p.y > .02 && p.z > 0 ? ro : p.z > .03 && p.y < -.05 && Math.abs(p.y + .06 + Math.abs(p.x) * .5) < .004 ? ro : pr, semOrelha: 1, cheio: '#d9c8ff', brilhoOlho: 1.6, sobr: null, inc: .34, boca: '' } : { iris: '#2a1710', sobr: '#120c0a', inc: .1 }, palpebra: mascara ? pr : null,
      cabelo: mascara ? null : { cor: '#120d0c', cachos: 'afro', n: 420, larg: .021, alto: .55, testa: .5, atras: -.35, lados: -.02 },
      cabecaExtra: mascara ? M => { for (const s of [-1, 1]) M.add(mecha(v3(s * .058, .098, -.01), v3(s * .32, 1, -.05), .075, .032), pr); M.add(esfera(10), pt, { p: [0, -.035, .125], s: [.014, .009, .01] }); } : null,
      extra: M => { for (const l of ['E', 'D']) garras(M, l, T('#c9cdd8', .15, 1), .055, 4, .007); for (let i = 0; i < 13; i++) { const a = lerp(-2.6, 2.6, i / 12) + Math.PI / 2; M.tronco.add(mecha(v3(Math.cos(a) * .1, .455, Math.sin(a) * .085), v3(Math.cos(a) * .7, -1, Math.sin(a) * .8), .045, .009), T('#b9bdc9', .2, 1)); } }
    });
  },
  felix() {
    const ol = T('#5d6233', .85), ma = T('#5a3524', .8), pr = T('#121113', .4), aco = T('#d6dbe3', .14, 1), our = T('#b98a34', .3, .9);
    const sabre = (m, x, y, z, q) => { m.add(mecha(v3(x, y, z + .06), v3(0, .08, 1), .85, .021, -.25, null, 9), aco); m.add(toro(.16, 16, 3.3), our, { p: [x, y, z + .02], s: [.05, .055, .05], r: [0, Math.PI / 2, 0] }); m.add(cil(8), T('#2a1a12', .7), { p: [x, y, z - .02], s: [.012, .13, .012], r: [Math.PI / 2, 0, 0] }); };
    return humano({
      esc: .98, pele: PELE.clara, larg: .94, camisa: ol, manga: ma, luva: pr, luvaH: .1, calca: T('#3b3e26', .85), bota: pr, botaH: .28, cinto: T('#33211a', .6), gola: ol,
      pinta: { tronco: p => p.z > 0 && Math.abs(p.x) < .008 ? T('#2e311b', .8) : null },
      rosto: { iris: '#3a2a1e', sobr: '#b34f7c', inc: .05, boca: 'neutra' },
      cabelo: { cor: '#e578a8', curto: .06, pontas: 3.2, n: 230, comp: .105, larg: .021, esp: .75, dir: [0.15, .4, -.4], queda: .7, franja: 10, compFr: .07, atras: -.6, lados: -.35, var: .6 },
      extra: (M, r) => { for (const l of ['E', 'D']) r.novoProp('sabre' + l, 'b' + l, m => sabre(m, 0, -.32, 0)); cauda(r, 'quadril', 9, .024, 1.15, T('#1f5fd6', .5), (m, s) => { m.add(cone(4), T('#123f9e', .45), { p: [0, s + .05, 0], s: [.055, .12, .02] }); m.add(mecha(v3(.0, s * .3, .03), v3(0, .25, 1), .6, .017, -.2, null, 8), aco); m.add(toro(.16, 14, 3.3), our, { p: [0, s * .3, .02], s: .045, r: [0, Math.PI / 2, 0] }); }); }
    });
  },
  max() {
    const ci = T('#3a3c42', .8), ro = T('#e23b8c', .5, 0, .25), br = T('#e9e5de', .9), pr = T('#141416', .5);
    return humano({
      musc: 0, esc: .99, pele: PELE.clara, camisa: br, manga: ci, calca: T('#1d1d21', .8), bota: pr, botaH: .3, luva: pr, luvaH: .22, cinto: T('#2c2320', .5),
      rosto: { iris: '#5a3a20', sobr: '#141112', inc: .14, boca: 'sorriso' }, cabelo: { cor: '#151314', curto: .06, pontas: 3.2, n: 190, comp: .11, larg: .018, esp: .4, dir: [-0.1, .4, -.4], queda: .05, testa: .54 },
      extra: (M, r) => {
        M.tronco.add(loft([[-.04, .17, .125], [.12, .16, .12], [.28, .19, .135], [.4, .19, .12], [.47, .12, .095]], { nu: 34, nv: 16, a0: 2.05, a1: 7.37, aberto: 1, pow: 2.4 }), p => p.z > .07 && Math.abs(p.x) < .095 ? ro : ci);
        M.tronco.add(loft([[.43, .1, .085], [.53, .125, .1, -.02]], { nu: 26, nv: 3, a0: 2.2, a1: 7.2, aberto: 1 }), ci);
        const q = r.novoProp('casaco', 'quadril', m => { m.add(loft([[-.78, .3, .24, -.05], [-.4, .22, .18, -.02], [.05, .17, .125]], { nu: 34, nv: 14, a0: 2.25, a1: 7.17, aberto: 1 }), p => Math.abs(p.x) < .16 && p.z > .06 ? ro : ci); }); r.saia = q;
        const bs = m => { m.add(cil(10), T('#c3c7d0', .2, 1), { s: [.014, 1.5, .014] }); for (const s of [-1, 1]) m.add(cil(10), T('#ff4fa3', .3, .2, 1.8), { p: [0, s * .68, 0], s: [.019, .16, .019] }); };
        const c = r.novoProp('bastao', 'tronco', bs); c.position.set(0, .2, -.17); c.rotation.z = .7; const d = r.novoProp('bastaoMao', 'bD', bs, false); d.position.y = -.32; d.rotation.x = Math.PI / 2;
        r.novoProp('carta', 'bD', m => { for (let i = 0; i < 3; i++) m.add(caixa(), T('#ff8cc6', .4, 0, 1.6), { p: [.012 * i, -.4, .03 + i * .012], s: [.004, .09, .06], r: [.25 * i, 0, 0] }); });
      }
    });
  },
  viraka() {
    const mr = T('#5e3420', .5), pr = T('#121113', .7), pra = T('#c8ccd4', .15, 1);
    return humano({
      musc: 0, esc: 1.04, pele: PELE.bege, larg: 1.12, camisa: pr, manga: mr, calca: T('#1a1a1e', .6), bota: T('#141313', .4), botaH: .28, cinto: T('#26201e', .4, .2),
      rosto: { cheio: '#c81218', brilhoOlho: .9, sobr: '#0f0d0e', inc: .26, boca: 'sorriso' }, cabelo: { cor: '#121011', curto: .06, pontas: 3.2, n: 230, comp: .135, larg: .02, esp: .4, dir: [0.2, .4, -.4], queda: .8, franja: 8, lado: .45, atras: -.7, lados: -.4, var: .6 },
      cabecaExtra: M => { for (const s of [-1, 1]) for (const y of [-.045, -.095]) M.add(toro(.12, 20), pra, { p: [s * .112, y, -.004], s: .023 + (y < -.06 ? .006 : 0), r: [0, Math.PI / 2, 0] }); },
      extra: (M, r) => {
        M.tronco.add(loft([[-.03, .178, .132], [.12, .172, .128], [.28, .208, .142], [.4, .205, .125], [.47, .13, .1]], { nu: 36, nv: 18, a0: 2.1, a1: 7.32, aberto: 1, pow: 2.4 }), mr);
        for (const s of [-1, 1]) { for (let i = 0; i < 9; i++) M.tronco.add(esfera(6), pra, { p: [s * (.092 - i * .001), .02 + i * .043, .128 + Math.sin(i * .35) * .012], s: .0085 }); M.tronco.add(mecha(v3(s * .1, .43, .02), v3(s * .8, 1, .1), .2, .06, 0), mr); M.tronco.add(mecha(v3(s * .08, .44, -.06), v3(s * .5, 1, -.35), .19, .06, 0), mr); }
        const gt = m => { const v = T('#a80e14', .15, .3), k = T('#141214', .25, .3); m.add(loft([[-.3, .06, .03], [-.2, .16, .032], [-.05, .1, .032], [.05, .12, .032], [.1, .03, .03]], { nu: 26, nv: 16 }), p => Math.abs(p.x) < .035 ? k : v); m.add(mecha(v3(.1, -.05, 0), v3(1, .9, 0), .17, .035), v); m.add(mecha(v3(-.1, -.05, 0), v3(-1, .7, 0), .15, .035), v); m.add(caixa(), T('#3b2216', .5), { p: [0, .38, .02], s: [.036, .62, .026] }); m.add(caixa(), k, { p: [.01, .74, .02], s: [.07, .14, .022], r: [0, 0, -.12] }); for (let i = -1; i < 2; i++) m.add(caixa(), pra, { p: [i * .009, .25, .037], s: [.0018, .95, .0018] }); };
        const c = r.novoProp('guitarra', 'tronco', gt); c.position.set(-.02, .14, -.18); c.rotation.set(0, Math.PI, -.75); const d = r.novoProp('guitarraMao', 'tronco', gt, false); d.position.set(.03, .06, .22); d.rotation.set(0, 0, -1.15);
        for (const l of ['E', 'D']) r.novoProp('gosma' + l, 'b' + l, m => { const go = p => Math.sin(p.y * 60 + p.x * 90) > .86 ? T('#ff1a20', .3, 0, 1.8) : T('#060607', .08, .2); m.add(loft([[-.36, .03, .04], [-.25, .048, .055], [-.1, .055, .058], [.0, .04, .04]], { nu: 18, nv: 12 }), go); for (let i = 0; i < 4; i++) m.add(mecha(v3(0, -.35, .035 - i * .023), v3(0, -1, .1), .24, .015, 0, v3(0, 0, .45)), T('#0a0a0c', .06, .4)); }, false);
      }
    });
  },
  cientista(fera) {
    const br = T('#f1f0ec', .85), ve = T('#54e05a', .15, 0, 1.2), rv = '#b8451a';
    if (fera) return humano({
      esc: 1.6, pele: '#8d7a5b', larg: 1.38, ombro: 1.2, camisa: T('#7a4a2c', .95), calca: T('#24252a', .85), bota: T('#6b4227', .9), botaH: .1,
      pinta: { tronco: p => p.y > .3 + zig(p.x, .04, 7) || Math.abs(p.x) > .17 && p.y > .1 ? T('#dcdbd4', .9) : null, braco: p => p.y > -.1 + zig(p.x + p.z, .03, 15) ? T('#dcdbd4', .9) : null },
      rosto: { cheio: '#5dff5a', brilhoOlho: 2, sobr: rv, inc: .4, boca: 'dentes' }, cabelo: { cor: rv, n: 300, comp: .24, larg: .026, esp: .7, dir: [0, .2, -.9], queda: .5, franja: 5, atras: -.85, lados: -.7, var: .5 },
      extra: M => { for (const l of ['E', 'D']) { garras(M, l, T('#d8ffd2', .15, .2, .7), .34, 4, .017); M['b' + l].add(esfera(12), T('#7a4a2c', .95), { p: [0, -.29, 0], s: [.055, .075, .06] }); } for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; M.tronco.add(mecha(v3(Math.cos(a) * .15, .43, Math.sin(a) * .1), v3(Math.cos(a), .1, Math.sin(a)), .15, .025, 1), T(rv, .6)); } }
    });
    return humano({
      musc: 0, esc: .97, pele: PELE.clara, larg: .93, camisa: T('#2a2c33', .8), manga: br, calca: T('#2c2f38', .85), bota: T('#3a2c22', .6), luva: T('#1f5a3a', .4), luvaH: .2, cinto: T('#3a2a1e', .5),
      rosto: { iris: '#4b8a4a', sobr: rv, inc: .02, boca: 'sorriso', marcas: (x, y, z) => z > .05 && Math.abs(y + .18) < .09 && Math.abs(x) < .6 && Math.sin(x * 47) * Math.sin(y * 61) > .75 ? T('#c98a62', .6) : null }, cabelo: { cor: '#c4501d', curto: .056, n: 230, comp: .095, larg: .02, esp: .8, dir: [.5, .4, -.5], queda: .5, franja: 8, lado: .2, var: .8 },
      cabecaExtra: M => { M.add(toro(.13, 26), T('#26262a', .5), { p: [0, .062, -.004], s: [.112, .128, .1], r: [Math.PI / 2 - .15, 0, 0] }); for (const s of [-1, 1]) { M.add(cil(16), T('#6b4a2a', .4, .6), { p: [s * .042, .078, .112], s: [.036, .03, .036], r: [Math.PI / 2 - .35, 0, 0] }); M.add(cil(16), T('#7dffb0', .05, .2, .5), { p: [s * .042, .083, .127], s: [.029, .008, .029], r: [Math.PI / 2 - .35, 0, 0] }); } },
      extra: (M, r) => {
        M.tronco.add(loft([[-.04, .168, .125], [.12, .16, .12], [.28, .188, .134], [.4, .19, .118], [.47, .115, .09]], { nu: 34, nv: 16, a0: 2, a1: 7.42, aberto: 1, pow: 2.4 }), br); M.tronco.add(caixa(), T('#d8d7d2', .9), { p: [.1, .3, .128], s: [.06, .06, .012], r: [0, .3, 0] }); M.tronco.add(cil(8), T('#2a6ac8', .4), { p: [.1, .34, .134], s: [.005, .05, .005] });
        r.saia = r.novoProp('jaleco', 'quadril', m => m.add(loft([[-.58, .24, .2, -.02], [-.3, .2, .16], [.05, .167, .124]], { nu: 34, nv: 12, a0: 2.1, a1: 7.32, aberto: 1 }), br));
        for (let i = 0; i < 4; i++) { const a = -.5 + i * .34 + Math.PI / 2; M.quadril.add(cil(8), ve, { p: [Math.cos(a) * .165, -.02, Math.sin(a) * .13], s: [.015, .07, .015] }); }
        r.novoProp('frasco', 'bD', m => { m.add(esfera(12), ve, { p: [0, -.39, .03], s: .035 }); m.add(cil(8), T('#cfe8df', .05, .1), { p: [0, -.345, .03], s: [.012, .04, .012] }); });
      }
    });
  },
  fraslayer() {
    const az = T('#23559c', .8), cz = T('#77747c', .5, .3), pr = T('#101012', .35, .5), ac = T('#c5c9cf', .2, 1), mr = T('#6b3f22', .6);
    return humano({
      esc: .98, pele: PELE.clara, camisa: az, calca: T('#3c3f49', .85), luva: T('#1c1b1d', .6), luvaH: .22, bota: T('#2b211c', .6), botaH: .25, cinto: mr, manga34: 1, gola: az,
      pinta: { tronco: p => Math.abs(p.x * .8 + p.y - .24) < .024 ? mr : null },
      rosto: { iris: '#3c5a34', sobr: '#a8501a', inc: .3, boca: 'sorriso' }, cabelo: { cor: '#d9691c', cachos: 'mola', n: 420, larg: .02, alto: .08, atras: -.5, lados: -.15 },
      extra: (M, r) => {
        for (const [x, c] of [[.12, '#8f949c'], [-.12, '#ff7a1a'], [.07, '#8f949c'], [-.07, '#ff7a1a']]) M.quadril.add(cil(14), T(c, .3, .7, c === '#ff7a1a' ? .3 : 0), { p: [x, .0, .115 - Math.abs(x) * .3], s: [.024, .05, .024], r: [Math.PI / 2, 0, 0] });
        r.novoProp('pistola', 'bD', m => { m.add(caixa(), pr, { p: [0, -.42, .05], s: [.026, .2, .036] }); m.add(caixa(), ac, { p: [0, -.43, .07], s: [.022, .17, .012] }); m.add(caixa(), T('#4a2d1c', .6), { p: [0, -.33, .01], s: [.024, .036, .09], r: [.2, 0, 0] }); });
        const sn = m => { m.add(loft([[-.5, .03, .062], [-.15, .032, .05, .01], [.1, .036, .05], [.55, .034, .046], [.72, .022, .024]], { nu: 16, nv: 14, pow: 4 }), p => p.y < -.12 ? (Math.sin(p.y * 90) > .5 ? T('#4d4a52', .6) : cz) : p.z > .036 ? T('#1573b8', .3, .4, .2) : pr); m.add(cil(12), ac, { p: [0, .95, 0], s: [.014, .5, .014] }); m.add(cil(12), ac, { p: [0, 1.2, 0], s: [.022, .07, .022] }); m.add(cil(14), pr, { p: [0, .1, .095], s: [.027, .34, .027] }); m.add(cil(14), T('#5fc0ff', .05, .2, .8), { p: [0, -.075, .095], s: [.022, .01, .022] }); };
        const c = r.novoProp('sniperCostas', 'tronco', sn); c.position.set(.05, .12, -.17); c.rotation.set(0, Math.PI, .7); const d = r.novoProp('sniper', 'bD', sn, false); d.position.set(0, -.34, .03); d.rotation.x = Math.PI;
        d.rotation.set(0, 0, Math.PI);
      }
    });
  },
  hyneon() {
    const br = T('#f3f1f3', .6), ro = T('#ff5fae', .4, 0, .7), pr = T('#17151a', .6);
    return humano({
      musc: 0, esc: .92, fem: 1, pele: PELE.clara, larg: .96, camisa: pr, manga: br, calca: pr, bota: T('#f5f3f5', .4), botaH: .14, bermuda: 1, gola: PELE && T(PELE.clara, .55),
      pinta: { coxa: p => p.y < -.16 ? T(PELE.clara, .55) : null, braco: p => Math.abs(p.y + .06) < .01 ? ro : null, ante: p => p.y < -.2 ? ro : null, canela: p => p.y < -.22 && p.y > -.25 ? ro : p.y < -.24 ? T('#f5f3f5', .5) : null },
      rosto: { iris: '#4a2c1a', sobr: '#231a1a', inc: .16, boca: 'sorriso', marcas: (x, y, z) => z > .04 && Math.hypot(x - .6, y + .2) < .05 ? ro : null }, cabelo: { cor: '#1a1518', cor2: '#ff5fae', brilho2: .25, n: 170, comp: .06, larg: .018, esp: .06, dir: [0, .3, -1], queda: .5, franja: 13, compFr: .075, atras: -.5, lados: -.25, onde: (d, R) => R() < .1 },
      cabecaExtra: M => { for (const s of [-1, 1]) { for (let i = 0; i < 46; i++) { const y = 1 - 2 * (i + .5) / 46, f = i * 2.4, r = Math.sqrt(1 - y * y), d = v3(Math.cos(f) * r, y, Math.sin(f) * r); M.add(mecha(v3(s * .1, .098, -.03).addScaledVector(d, .03), v3(-d.z, .1, d.x).multiplyScalar(s).addScaledVector(d, .35), .055, .014, .2), T(i % 6 === 0 ? '#ff5fae' : '#1a1518', .45, 0, i % 6 === 0 ? .3 : 0)); } M.add(toro(.2, 18), ro, { p: [s * .078, .075, -.024], s: .03, r: [Math.PI / 2, s * -.8, 0] }); } M.add(mecha(v3(.1, -.02, .02), v3(-.2, -.6, 1), .1, .005, -.2), T('#dddddd', .3, .6)); M.add(esfera(8), ro, { p: [.062, -.077, .105], s: .011 }); },
      extra: (M, r) => { M.tronco.add(loft([[.16, .142, .108], [.28, .152, .12, .01], [.36, .162, .116, .006], [.45, .105, .085]], { nu: 32, nv: 12, a0: 1.95, a1: 7.47, aberto: 1, pow: 2.4 }), p => p.y < .185 || (p.z > .09 && Math.abs(p.x) < .072) ? ro : br); r.saia = r.novoProp('saia', 'quadril', m => m.add(loft([[-.22, .25, .225], [-.1, .19, .16], [.06, .128, .098]], { nu: 72, nv: 12, aberto: 1 }).applyMatrix4(new THREE.Matrix4()), p => p.y < -.185 || (Math.abs(p.y + .13) < .008) ? ro : (Math.sin(Math.atan2(p.x, p.z) * 18) > .4 ? T('#d8d4da', .7) : br))); for (const l of ['E', 'D']) M['p' + l].add(caixa(), T('#ff5fae', .4, 0, .9), { p: [0, -.455, .03], s: [.09, .012, .25] }); }
    });
  },
  mira() {
    const vd = T('#1f5130', .95), v2 = T('#183f26', .95);
    return humano({
      musc: 0, esc: .95, fem: 1, pele: PELE.clara, larg: 1.0, camisa: vd, calca: T('#17171a', .8), bota: T('#efece6', .5), botaH: .1,
      rosto: { iris: '#5a3a22', sobr: '#7c1a16', inc: .12 }, cabelo: { cor: '#b3181c', n: 330, comp: .185, larg: .017, esp: .04, dir: [0, -1, 0], queda: .7, liso: 1, abraca: 1.1, var: .06, franja: 15, compFr: .056, atras: -.35, lados: -.1, compF: d => d.z > .1 && Math.abs(d.x) < .62 ? .36 : .75 + Math.max(0, d.y) * .5 },
      extra: M => { M.tronco.add(loft([[-.1, .165, .13], [-.06, .172, .138], [.12, .155, .125], [.27, .168, .13, .008], [.38, .172, .115, .004], [.45, .105, .085]], { nu: 36, nv: 18, aberto: 1, pow: 2.4 }), p => p.y < -.06 || (p.z > .08 && p.y < .1 && p.y > -.02 && Math.abs(p.x) < .09 - Math.max(0, p.y) * .3) ? v2 : vd); M.tronco.add(toro(.45, 22), vd, { p: [0, .455, -.045], s: [.095, .09, .1], r: [Math.PI / 2 + .45, 0, 0] }); for (const s of [-1, 1]) M.tronco.add(cil(6), T('#e6e3da', .8), { p: [s * .032, .36, .122], s: [.004, .13, .004] }); for (const l of ['E', 'D']) { M['a' + l].add(loft([[-.3, .05, .052], [-.12, .058, .06], [.03, .055, .055]], { nu: 18, nv: 8, aberto: 1 }), vd); M['b' + l].add(loft([[-.265, .034, .038], [-.24, .046, .049], [-.1, .052, .054], [.02, .05, .052]], { nu: 18, nv: 8, aberto: 1 }), p => p.y < -.235 ? v2 : vd); } }
    });
  },
  shadow() {
    const pr = T('#0c0c10', .75), os = T('#e9edf0', .4), az = T('#79dcff', .3, 0, 2);
    return humano({
      esc: .92, pele: PELE.clara, larg: .93, camisa: pr, luva: T('#08080a', .5), bota: T('#0a0a0d', .5), gola: pr, cinto: T('#1b1d24', .4, .3),
      pinta: { tronco: p => p.z > 0 && Math.abs(p.y - .2 - Math.abs(p.x) * .8) < .004 ? az : p.y > .38 + zig(p.x, .02, 9) ? T('#17181f', .6) : null },
      rosto: { semOlhos: 1, semOrelha: 0, boca: '' }, cabelo: { cor: '#131316', curto: .06, pontas: 3.2, n: 210, comp: .12, larg: .022, esp: .65, dir: [-0.15, .4, -.4], queda: .6, atras: -.65, lados: -.35, var: .6 },
      cabecaExtra: M => {
        const g = new THREE.SphereGeometry(1, 60, 50, 0, TAU).toNonIndexed(), P = g.attributes.position, a = v3(), out = [], tri = [];
        for (let i = 0; i < P.count; i += 3) { const v = [0, 1, 2].map(k => a.clone().fromBufferAttribute(P, i + k).normalize()), m = v[0].clone().add(v[1]).add(v[2]).normalize(); if (m.z < .12 || m.y > .72 || m.y < -.9) continue; if (m.y < -.42 && Math.abs(m.x) < .36 && m.y < -.5 + zig(m.x, .06, 4.2)) continue; for (const q of v) { const z = deforma(q).multiplyScalar(1.12); z.z += .006; out.push(z.x, z.y, z.z); } }
        const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(out, 3)); q.computeVertexNormals();
        M.add(q, p => { const x = p.x / RC[0] / 1.12, y = p.y / RC[1] / 1.12, ax = Math.abs(x); if (Math.hypot((ax - .4) / .25, (y - .1) / .27) < 1 && y > -.09) return T('#040405', .9); if (y < -.12 && y > -.3 && ax < (y + .3) * .45) return T('#040405', .9); if (Math.abs(x - .5 - zig(y, .05, 4)) < .025 && y > .36 || Math.abs(x + .55 - zig(y, .05, 5)) < .02 && y < -.16) return az; return os; });
        M.add(esfera(12), T('#040405', .9), { p: [0, -.075, .098], s: [.036, .034, .02] });
        for (const s of [-1, 1]) { M.add(esfera(10), T('#8fe6ff', .2, 0, 3), { p: [s * .041, .008, .117], s: [.0105, .012, .007] }); M.add(mecha(v3(s * .058, .085, .06), v3(s * .4, 1, .15), .19, .027, -.0, v3(0, 0, -1.3), 7), os); M.add(mecha(v3(s * .058, -.08, .092), v3(-s * .1, -1, .05), .085, .017), os); }
      },
      extra: (M, r) => { r.novoProp('garra', 'bD', m => { for (let i = 0; i < 5; i++) m.add(mecha(v3(0, -.33, .05 - i * .025), v3(0, -1, (i - 2) * -.3), .3, .03, 0, v3(0, 0, (i - 2) * .5)), T('#0a0a10', .5, 0, .1)); }, false); r.saia = r.novoProp('manto', 'quadril', m => m.add(loft([[-.5, .2, .19, -.04], [-.25, .17, .15, -.01], [.05, .15, .11]], { nu: 40, nv: 12, a0: 2.4, a1: 7.02, aberto: 1 }), p => pr)); }
    });
  },
  lang() {
    const la = T('#c8601a', .85), l2 = T('#8d3d10', .85), ou = T('#e0b04a', .3, .8, .1);
    return humano({
      musc: 0, esc: 1.03, pele: PELE.media, larg: 1.05, camisa: la, calca: T('#2c211b', .85), bota: T('#2a1b14', .7), botaH: .27, cinto: T('#4a2210', .7), gola: l2,
      pinta: { tronco: p => p.z > 0 && Math.abs(p.x * .9 + p.y - .27) < .014 ? ou : null, ante: p => p.y < -.18 ? T('#4a2210', .7) : null },
      rosto: { iris: '#2f1d12', sobr: '#161213', inc: .1 }, cabelo: { cor: '#141214', curto: .06, pontas: 3.2, n: 190, comp: .058, larg: .014, esp: .9, dir: [0.1, .4, -.4], queda: 0, testa: .56 },
      extra: (M, r) => {
        M.tronco.add(loft([[-.03, .168, .125], [.12, .158, .12], [.28, .188, .132], [.4, .188, .116], [.47, .115, .088]], { nu: 34, nv: 16, aberto: 1, pow: 2.4 }), p => p.z > 0 && Math.abs(p.x * .9 + p.y - .27) < .018 ? ou : p.z > 0 && p.x * .9 + p.y > .27 ? la : p.z > 0 ? T('#b5551a', .85) : la);
        M.tronco.add(loft([[.43, .1, .088], [.52, .078, .074, -.005]], { nu: 26, nv: 3, aberto: 1 }), l2);
        r.saia = r.novoProp('tunica', 'quadril', m => m.add(loft([[-.72, .29, .24], [-.35, .21, .18], [.05, .165, .122]], { nu: 40, nv: 14, a0: 1.75, a1: 7.67, aberto: 1 }), p => p.y < -.68 || (p.z > .1 && Math.abs(p.x) < .06) ? ou : la));
        for (const l of ['E', 'D']) M['b' + l].add(loft([[-.24, .085, .09], [-.12, .062, .066], [.02, .052, .054]], { nu: 20, nv: 8, aberto: 1 }), p => p.y < -.22 ? ou : la);
        for (let i = 0; i < 9; i++) { const a = lerp(-1.9, 1.9, i / 8) + Math.PI / 2; M.tronco.add(esfera(8), T('#3a1c0e', .35), { p: [Math.cos(a) * .115, .42 - Math.cos(a - Math.PI / 2) * .13, Math.sin(a) * .1 + .04], s: .018 }); }
      }
    });
  },
  peter(slicer) {
    const az = T('#5fa9d6', .85), pe = T(PELE.clara, .55), gos = p => { const v = Math.sin(p.x * 19 + Math.sin(p.y * 17) * 1.7) + Math.sin(p.y * 23 + p.z * 21); return Math.abs(v) < .13 ? T('#ffcf1f', .3, 0, 2.2) : T('#26272b', .16, .25); };
    if (slicer) return humano({
      esc: 1.75, pele: '#26272b', larg: 1.55, ombro: 1.25, camisa: T('#26272b', .16, .25), luva: T('#26272b', .16, .25), bota: T('#26272b', .16, .25), pinta: { tronco: gos, quadril: gos, braco: gos, ante: gos, coxa: gos, canela: gos },
      cabS: 1.5, rosto: { oculto: gos, cheio: '#ffd21f', brilhoOlho: 2.6, sobr: null, inc: .5, boca: 'dentes', semOrelha: 1 }, palpebra: T('#26272b', .16, .25),
      extra: M => { M.bD.add(esfera(16), gos, { p: [0, -.33, 0], s: [.125, .15, .135] }); for (let i = 0; i < 4; i++) M.bD.add(esfera(8), gos, { p: [0, -.45, .075 - i * .05], s: [.06, .05, .028] }); garras(M, 'E', T('#17181b', .1, .5), .3, 4, .024); M.bE.add(esfera(12), gos, { p: [0, -.3, 0], s: [.06, .09, .075] }); }
    });
    return humano({
      esc: 1, pele: PELE.clara, larg: .98, camisa: az, calca: az, bota: T('#111113', .4), botaH: .06, mangaCurta: 1, gola: pe,
      pinta: { braco: p => p.y < -.1 + zig(Math.atan2(p.x, p.z), .035, .95) ? pe : az, coxa: p => p.y < -.2 + zig(Math.atan2(p.x, p.z), .05, .95) ? pe : az, canela: p => p.y < -.36 ? null : p.y < -.2 ? T('#f2f0ea', .9) : pe },
      rosto: { iris: '#3a2618', sobr: '#1a1615', inc: .12, boca: 'sorriso' }, cabelo: { cor: '#1b1817', curto: .06, pontas: 3.2, n: 210, comp: .085, larg: .02, esp: .6, dir: [0.25, .4, -.4], queda: .5, franja: 7, lado: .3, var: .7 },
      extra: (M, r) => { r.novoProp('punho', 'bD', m => { m.add(loft([[-.32, .06, .07], [-.15, .062, .066], [.02, .045, .045]], { nu: 20, nv: 10 }), gos); m.add(esfera(16), gos, { p: [0, -.4, 0], s: [.15, .17, .16] }); for (let i = 0; i < 4; i++) m.add(esfera(8), gos, { p: [0, -.53, .09 - i * .06], s: [.07, .055, .033] }); }, false); }
    });
  },
  lix() {
    const ro = T('#5d2a86', .6), pr = T('#111013', .7), cz = T('#4a4852', .6);
    return humano({
      esc: .95, fem: 1, pele: PELE.palida, larg: 1, camisa: pr, manga: ro, calca: T('#1b1820', .7), bota: T('#46206a', .45), botaH: .32, luva: T('#1b1820', .5), cinto: ro,
      pinta: { tronco: p => p.y > .33 - Math.abs(p.x) * .5 && p.y > .25 || Math.abs(p.x) > .1 ? ro : null },
      rosto: { iris: '#6a4a8c', sobr: '#4a444c', inc: .22 }, cabelo: { cor: '#1b181d', n: 250, comp: .15, larg: .018, esp: .04, dir: [0, -1, -.1], queda: .7, liso: 1, abraca: 1, var: .15, atras: -.4, lados: -.15, compF: d => d.z > .1 && Math.abs(d.x) < .62 ? .42 : 1 },
      cabecaExtra: M => { for (let i = 0; i < 6; i++) M.add(mecha(v3(.015 + i * .013, .1 - i * .006, .085 - i * .006), v3(.9, .2, .5), .13 + i * .006, .016, 1.5), T('#8d3fd0', .45, 0, .35)); for (let i = 0; i < 5; i++) M.add(mecha(v3(-.01 - i * .015, .1 - i * .007, .085 - i * .007), v3(-1, .2, .45), .13, .017, 1.5), T('#1b181d', .5)); },
      extra: M => { M.bD.add(loft([[-.24, .17, .14], [-.2, .175, .15], [.02, .06, .06], [.06, .05, .05]], { nu: 6, nv: 10, aberto: 1, pow: 2 }), p => p.y < -.2 ? T('#9a4fe0', .4, 0, .7) : cz); M.bE.add(loft([[-.24, .1, .1], [-.2, .105, .105], [.02, .055, .055]], { nu: 6, nv: 8, aberto: 1, pow: 2 }), p => p.y < -.2 ? T('#9a4fe0', .4, 0, .7) : cz); M.tronco.add(loft([[.42, .12, .1], [.52, .135, .105, -.02]], { nu: 26, nv: 3, a0: 2.1, a1: 7.3, aberto: 1 }), ro); }
    });
  },
  clock() {
    const pr = T('#101012', .55), vd = T('#1c8a35', .5), br = T('#38e05c', .3, 0, 1.6), v2 = T('#156b29', .6), cap = T('#0d0d10', .38, .35);
    return humano({
      esc: 1.05, pele: '#156b29', larg: 1.12, camisa: pr, luva: v2, bota: T('#0e0e10', .4), botaH: .26,
      pinta: { tronco: p => { const a = Math.abs(p.x); if (p.z > 0 && Math.abs(a - .105 + (p.y - .2) * .1) < .017 && p.y < .33) return vd; if (p.y > .37 && Math.abs(a - .09) < .035) return vd; }, braco: p => p.y < -.13 + zig(p.x + p.z, .04, 14) ? v2 : null, ante: p => v2, coxa: p => p.y > -.1 + zig(p.x + p.z, .06, 9) ? pr : Math.abs(p.x * p.lado - .06) < .012 ? vd : T('#17181a', .6) },
      // capacete de pantera, no mesmo formato do da Shurick, em preto e verde
      rosto: { oculto: p => Math.abs(p.x) < .003 && p.y > .02 && p.z > 0 ? br : p.z > .03 && p.y < -.05 && Math.abs(p.y + .06 + Math.abs(p.x) * .5) < .004 ? br : cap, semOrelha: 1, cheio: '#3dff66', brilhoOlho: 1.8, sobr: null, inc: .34, boca: '' }, palpebra: cap,
      cabecaExtra: M => { for (const s of [-1, 1]) M.add(mecha(v3(s * .058, .098, -.01), v3(s * .32, 1, -.05), .075, .032), cap); M.add(esfera(10), T('#2b2b31', .3, .7), { p: [0, -.035, .125], s: [.014, .009, .01] }); },
      extra: M => { for (const l of ['E', 'D']) garras(M, l, T('#1fae44', .25, .2, .5), .13, 4, .014); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; M.quadril.add(mecha(v3(Math.cos(a) * .15, .02, Math.sin(a) * .11), v3(Math.cos(a) * .3, -1, Math.sin(a) * .3), .17 + (i % 3) * .05, .04), i % 4 ? pr : vd); } }
    });
  },
  // ===== Vilões =====
  neal() {
    const br = T('#e6e2e8', .6), rx = T('#6a1fb0', .5, .1, .25), rb = T('#8a2be2', .4, 0, 1.2);
    return humano({
      esc: 1.18, pele: PELE.palida, larg: 1.0, camisa: br, luva: rx, luvaH: .08, bota: rx, botaH: .14, gola: br,
      pinta: { tronco: p => { const a = Math.abs(p.x), r = Math.hypot(a - .2, p.y - .28); return p.z > -.04 && r > .1 && r < .14 && p.y > .1 ? rx : null; }, coxa: p => p.z > 0 && Math.abs(p.x) / .045 + Math.abs(p.y + .3) / .11 < 1 ? rx : null, canela: p => p.z > 0 && p.y > -.03 && Math.abs(p.x) < .03 ? rx : null },
      rosto: { iris: '#a53dff', brilhoOlho: 1.2, sobr: '#54208a', inc: .3 }, cabelo: { cor: '#6c22b5', cor2: '#9a45ee', brilho2: .5, curto: .04, n: 220, comp: .042, larg: .013, esp: .6, dir: [0, .2, -.8], queda: .3, atras: -.55 }
    });
  },
  zuckie() {
    const la = p => (Math.sin(p.y * 130) * Math.sin(Math.atan2(p.x, p.z) * 11) > .3 ? T('#b85a12', .55) : T('#d9751d', .7)), g = T('#1d1a18', .2, .2), es = escama('#8d8c8a', '#4d4c4c');
    return humano({
      esc: 1.32, pele: '#e9e4dc', larg: 1.28, ombro: 1.15, camisa: T('#d9751d', .7), luva: T('#c96817', .6), bota: T('#b85a12', .6), botaH: 0,
      pinta: { tronco: la, quadril: la, braco: la, ante: la, coxa: la, canela: la },
      rosto: { iris: '#a030ff', fenda: 1, brilhoOlho: 1.4, sobr: null, inc: .5, boca: 'dentes' }, cabelo: { cor: '#7426bd', cor2: '#a050f0', brilho2: .5, curto: .066, n: 230, comp: .17, larg: .027, esp: .75, dir: [0, .4, -.9], queda: .1, atras: -.6, lados: -.25, testa: .52 },
      cabecaExtra: M => { const t = T('#8a35cf', .3, 0, .15); M.add(loft([[-.12, .008, .004], [0, .014, .006]], { nu: 10, nv: 5 }), t, { p: [0, -.075, .118], r: [-.35, 0, 0] }); for (const s of [-1, 1]) M.add(mecha(v3(s * .003, -.185, .158), v3(s * .5, -1, .1), .055, .006), t); },
      extra: (M, r) => { for (const l of ['E', 'D']) { garras(M, l, g, .2, 4, .02); for (let i = -1; i < 2; i++) M['p' + l].add(mecha(v3(i * .032, -.44, .15), v3(i * .25, .15, 1), .15, .02, .9), g); } for (let i = 0; i < 6; i++) M.tronco.add(cone(4), T('#8d8c8a', .5), { p: [0, .02 + i * .075, -.13 - Math.sin(i * .6) * .02], s: [.018, .08, .035], r: [-1.2, 0, 0] }); cauda(r, 'quadril', 11, .1, 1.75, es, null, [0, -.02, -.08], -2.05); }
    });
  },
  arauto() {
    const cz = T('#4d4f55', .5, .35), ce = T('#26272b', .55, .3), ma = T('#5c3320', .55), ou = T('#e0a92a', .25, 1), pr = T('#121214', .35, .7), rx = T('#7d35bd', .5, 0, .35);
    const arma = (m, L) => { m.add(caixa(), pr, { p: [0, -.36 - L / 2, .05], s: [.04, L, .055] }); m.add(caixa(), T('#6b3a20', .5), { p: [0, -.36 - L * .35, .02], s: [.044, L * .5, .035] }); m.add(cil(10), T('#8b8f98', .25, 1), { p: [0, -.36 - L, .06], s: [.016, .14, .016] }); m.add(caixa(), T('#6b3a20', .5), { p: [0, -.33, -.02], s: [.034, .05, .13], r: [.3, 0, 0] }); };
    return humano({
      esc: 1.28, pele: PELE.media, larg: 1.32, ombro: 1.12, camisa: cz, manga: ce, calca: ce, luva: rx, luvaH: .17, bota: T('#17171a', .4, .2), botaH: .28, cinto: T('#1c1c1f', .4, .4),
      pinta: { tronco: p => p.z > -.06 && Math.abs(p.x * .85 - p.y + .22) < .036 ? (Math.abs(p.x * .85 - p.y + .22) < .008 ? T('#7a4a2c', .5) : ma) : Math.abs(p.x) < .006 && p.z > 0 ? ce : null },
      rosto: { iris: '#a53dff', brilhoOlho: 1.3, sobr: '#161214', inc: .32, boca: 'sorriso', marcas: (x, y, z) => z > .03 && Math.abs(y - .1) < .13 ? T('#2b2024', .6) : null }, cabelo: { cor: '#17131a', cor2: '#7b2bd0', brilho2: .7, curto: .06, n: 230, comp: .1, larg: .021, esp: .55, dir: [-.3, .3, -.7], queda: .5, franja: 8, lado: -.2, var: .7, onde: (d, R) => R() < .28 },
      extra: (M, r) => {
        for (let i = 0; i < 7; i++) { const a = lerp(-1.1, 1.1, i / 6) + Math.PI / 2; M.quadril.add(loft([[-.05, .017, .017], [.02, .017, .017], [.05, .004, .004]], { nu: 10, nv: 6 }), ou, { p: [Math.cos(a) * .2, .02, Math.sin(a) * .155] }); }
        for (const s of [-1, 1]) { M.tronco.add(caixa(), T('#3c3e44', .45, .7), { p: [s * .3, .57, -.05], s: [.21, .2, .3] }); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) M.tronco.add(cil(10), (i + j) % 3 ? T('#0c0c0e', .6) : T('#9a45ee', .3, 0, 1.4), { p: [s * .3 + (i - 1.5) * .048, .57 + (j - 1.5) * .046, .102], s: [.019, .014, .019], r: [Math.PI / 2, 0, 0] }); M.tronco.add(caixa(), pr, { p: [s * .2, .47, -.04], s: [.1, .05, .1] }); }
        M.tronco.add(caixa(), T('#6b3a20', .5), { p: [-.12, .5, -.2], s: [.05, .8, .06], r: [0, 0, .5] }); M.tronco.add(cil(10), pr, { p: [-.3, .85, -.2], s: [.018, .4, .018], r: [0, 0, .5] });
        r.novoProp('armaD', 'bD', m => arma(m, .42)); r.novoProp('armaE', 'bE', m => arma(m, .24));
      }
    });
  },
  espectro() {
    const pr = T('#121217', .3, .45), rx = T('#7a2fd0', .3, .2, 1.1), pt = T('#27272f', .25, .7);
    const raio = (p, x0, y0, h) => { const y = (p.y - y0) / h; return y > 0 && y < 1 && Math.abs(Math.abs(p.x) - x0 - zig(y, .014, 1.6)) < .013 * (1.15 - y); };
    return humano({
      esc: 1.26, pele: PELE.clara, larg: 1.06, camisa: pr, luva: pr, bota: T('#5b22a0', .35, .3, .4), botaH: .15, gola: pr,
      pinta: { tronco: p => p.z > 0 && (raio(p, .075, .24, .2) || raio(p, .105, .0, .13)) ? rx : null, quadril: p => p.z > 0 && Math.abs(Math.abs(p.x) - .08 - p.y) < .012 ? rx : null, coxa: p => p.y > -.4 && p.y < -.3 && p.z > 0 ? T('#5b22a0', .35, .3, .4) : null },
      rosto: { iris: '#a53dff', brilhoOlho: 1.4, sobr: '#4c1d80', inc: .34 }, cabelo: { cor: '#5f24a6', cor2: '#9a4df0', brilho2: .5, curto: .06, n: 220, comp: .115, larg: .022, esp: .65, dir: [.3, .3, -.9], queda: .3, franja: 10, lado: .35, compFr: .08 },
      extra: M => { for (const l of ['E', 'D']) M['b' + l].add(loft([[-.72, .004, .004], [-.62, .03, .05], [-.34, .05, .19], [-.12, .045, .16], [.05, .03, .05]], { nu: 4, nv: 26, pow: 2 }), p => p.y < -.56 || Math.abs(p.z) > .15 || (p.y > -.02) ? rx : Math.abs(p.z) < .012 ? T('#a765ff', .3, 0, 1.6) : pt); }
    });
  },
  void(fase2) {
    const pr = T('#17161c', .5, .25), ce = T('#2e2d36', .45, .4), rx = T('#8b2df5', .3, .1, fase2 ? 2.6 : 1.4);
    const raio = (p, x0, y0, h) => { const y = (p.y - y0) / h; return y > 0 && y < 1 && Math.abs(Math.abs(p.x) - x0 - zig(y, .016, 1.6)) < .012 * (1.2 - y); };
    return humano({
      esc: 1.3, pele: PELE.palida, larg: 1.14, ombro: 1.1, camisa: pr, manga: ce, luva: T('#5a1c9e', .4, .2, .5), luvaH: .16, bota: T('#1c1a22', .35, .4), botaH: .3, cinto: T('#5a1c9e', .4, .4, .4), gola: ce,
      pinta: { tronco: p => p.z > 0 && (raio(p, .08, .22, .22) || raio(p, .1, .0, .16)) ? rx : Math.abs(p.x) > .15 ? ce : null, coxa: p => p.z > 0 && Math.abs(p.x - zig(p.y, .015, 8)) < .009 ? rx : null, ante: p => Math.abs(p.z - zig(p.y, .012, 10)) < .007 ? rx : null },
      rosto: { cheio: '#a838ff', brilhoOlho: fase2 ? 4 : 2.2, sobr: '#4c1d80', inc: .42 }, cabelo: { cor: '#7a25c9', cor2: '#a94dff', brilho2: fase2 ? 1.4 : .6, curto: .074, n: 270, comp: .17, larg: .026, esp: .75, dir: [-.2, .2, -.8], queda: .35, franja: 9, lado: .55, compFr: .12, atras: -.75, lados: -.4, compF: d => d.x > .3 && d.y < .3 ? 1.35 : 1 },
      extra: (M, r) => { for (const s of [-1, 1]) { M.tronco.add(loft([[-.06, .1, .1], [.03, .085, .1], [.07, .02, .03]], { nu: 20, nv: 8 }), p => Math.abs(p.z) < .01 ? rx : ce, { p: [s * .235, .43, 0], r: [0, 0, s * -.25] }); M.tronco.add(mecha(v3(s * .1, .44, -.05), v3(s * .5, 1, -.2), .17, .05), ce); } r.saia = r.novoProp('manto', 'tronco', m => m.add(loft([[-.85, .36, .16, -.2], [-.4, .26, .13, -.12], [.1, .22, .11, -.07], [.42, .19, .1, -.03]], { nu: 40, nv: 20, a0: Math.PI, a1: TAU, aberto: 1 }), p => p.y < -.81 + zig(p.x, .025, 9) ? rx : T('#1a1722', .8))); }
    });
  },
  golem() { // Mega Fire Terra coberto de pedra: o triplo da altura dele
    const lava = T('#ffa03a', .5, 0, 2.2), tons = ['#6f6258', '#5c5049', '#83766a', '#4b413b'].map(c => T(c, .95)), pd = (i = 0) => { const a = tons[i % 4], b = tons[(i + 1) % 4]; return p => Math.abs(Math.sin(p.x * 31 + Math.sin(p.y * 23) * 1.4) * Math.sin(p.y * 27 + p.z * 29)) < .035 ? lava : Math.sin(p.x * 47 + p.y * 39 + p.z * 53) > .3 ? b : a; };
    const ro = geo('gol', () => { const g = new THREE.DodecahedronGeometry(1, 0); return g; }), musgo = T('#5d7a35', .95);
    return humano({
      esc: .93 * 3, pele: '#6f6258', larg: 1.5, ombro: 1.22, camisa: tons[0], calca: tons[1], luva: tons[3], bota: tons[3], botaH: .16, semCabeca: true, pinta: { tronco: pd(0), quadril: pd(1), braco: pd(2), ante: pd(1), coxa: pd(0), canela: pd(3), pescoco: () => tons[3] },
      cabecaExtra: m => { m.add(ro, pd(2), { p: [0, .02, 0], s: [.125, .13, .125], r: [.3, .4, 0] }); m.add(ro, pd(0), { p: [0, -.075, .035], s: [.11, .06, .095], r: [0, .3, 0] }); m.add(caixa(), tons[3], { p: [0, .062, .098], s: [.2, .042, .06], r: [.25, 0, 0] }); for (const s of [-1, 1]) m.add(esfera(8), T('#ffc04a', .3, 0, 5), { p: [s * .045, .022, .112], s: [.022, .013, .016] }); m.add(ro, musgo, { p: [.03, .13, -.03], s: [.08, .025, .07] }); for (let i = 0; i < 3; i++) m.add(cone(5), tons[i], { p: [(i - 1) * .06, .14, -.02], s: [.03, .09, .03], r: [-.3, 0, -(i - 1) * .35] }); },
      extra: M => {
        for (const [x, y, z, s, i] of [[0, .3, .11, .13, 0], [.1, .34, .08, .11, 2], [-.1, .33, .08, .115, 1], [.06, .14, .1, .09, 3], [-.07, .15, .1, .095, 0], [0, .36, -.1, .16, 1], [.12, .24, -.08, .11, 0], [-.12, .22, -.08, .115, 2], [0, .1, -.1, .1, 3]]) M.tronco.add(ro, pd(i), { p: [x, y, z], s: [s * 1.1, s, s * .75], r: [i, s * 20, x * 5] });
        for (let i = 0; i < 6; i++) M.tronco.add(cone(5), tons[i % 4], { p: [(i % 2 ? 1 : -1) * .07, .2 + i * .045, -.18], s: [.045, .16, .045], r: [-1.1, 0, (i % 2 ? -1 : 1) * .4] }); M.tronco.add(esfera(12), T('#ffb03a', .3, 0, 4), { p: [0, .29, .2], s: [.035, .045, .025] });
        for (const [x, z, i] of [[.09, .06, 1], [-.09, .05, 2], [0, -.08, 0]]) M.quadril.add(ro, pd(i), { p: [x, -.02, z], s: [.1, .085, .085], r: [i, x * 9, 0] });
        for (const [s, l] of [[1, 'E'], [-1, 'D']]) {
          M['a' + l].add(ro, pd(1), { p: [s * .035, .03, 0], s: [.135, .11, .13], r: [.4, s, 0] }); M['a' + l].add(cone(5), tons[2], { p: [s * .09, .13, 0], s: [.045, .15, .045], r: [0, 0, -s * .5] }); M['a' + l].add(ro, musgo, { p: [s * .03, .125, -.03], s: [.08, .025, .07] }); M['a' + l].add(ro, pd(3), { p: [s * .01, -.14, 0], s: [.082, .1, .085], r: [s, 0, .3] });
          M['b' + l].add(ro, pd(0), { p: [0, -.07, 0], s: [.09, .1, .092], r: [0, s, .2] }); M['b' + l].add(ro, pd(2), { p: [0, -.2, 0], s: [.105, .1, .105], r: [.5, 0, s] }); M['b' + l].add(ro, pd(1), { p: [0, -.34, .01], s: [.12, .105, .12], r: [.2, s * .5, 0] }); for (let i = 0; i < 4; i++) M['b' + l].add(ro, tons[(i + 1) % 4], { p: [s * -.02, -.41, .075 - i * .05], s: [.05, .042, .032] });
          M['c' + l].add(ro, pd(2), { p: [0, -.12, .01], s: [.105, .13, .11], r: [0, s, 0] }); M['c' + l].add(ro, pd(0), { p: [0, -.3, .01], s: [.09, .11, .095], r: [.6, 0, 0] }); M['p' + l].add(ro, pd(3), { p: [0, .0, .035], s: [.075, .07, .07] }); M['p' + l].add(ro, pd(1), { p: [0, -.17, 0], s: [.095, .13, .1], r: [0, s * .7, .2] }); M['p' + l].add(ro, pd(0), { p: [0, -.35, .01], s: [.11, .1, .12], r: [.2, 0, 0] }); M['p' + l].add(ro, pd(3), { p: [0, -.435, .05], s: [.1, .045, .15] });
        }
      }
    });
  },
  lobo() { // lobo feito de folhas, cipós e galhos
    const mat = matCorpo(), g = new THREE.Group(), J = {}, fo = ['#3f8f2c', '#56b03a', '#2f7424'].map(c => T(c, .75)), ga = T('#5a4028', .9), br = T('#8dff5a', .4, 0, 2), pel = p => Math.abs(Math.sin(p.z * 17 + Math.sin(Math.atan2(p.x, p.y) * 3) * 1.6)) < .1 ? br : Math.sin(p.z * 31 + p.y * 40) > .5 ? fo[1] : fo[2];
    const grp = (n, p, x, y, z) => { const a = J[n] = new THREE.Group(); a.position.set(x, y, z); p.add(a); return a; }, mk = (n, fn) => { const m = new Molde(); fn(m); J[n].add(m.malha(mat)); }, lz = (s, o) => loft(s, o).rotateX(Math.PI / 2);
    grp('corpo', g, 0, .64, 0); mk('corpo', m => { m.add(lz([[-.5, .08, .1], [-.36, .14, .16], [-.05, .13, .14], [.25, .17, .2], [.45, .12, .15]], { nu: 18, nv: 16 }), pel); for (let i = 0; i < 9; i++) for (const s of [-1, 0, 1]) m.add(mecha(v3(s * .07, .13, -.38 + i * .1), v3(s * .7, .55, -1), .2, .04, .3, null, 4), fo[(i + s + 3) % 3]);
      for (let i = 0; i < 7; i++) m.add(mecha(v3((i - 3) * .012, .03, -.46), v3((i - 3) * .12, .35 + (i % 3) * .14, -1), .52 - Math.abs(i - 3) * .05, .055, -.3, null, 6), fo[i % 3]); });
    grp('pesc', J.corpo, 0, .06, .38); mk('pesc', m => { m.add(lz([[0, .12, .14], [.16, .1, .12], [.3, .085, .095]], { nu: 14, nv: 8 }), pel); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; m.add(mecha(v3(Math.cos(a) * .1, Math.sin(a) * .11, .12), v3(Math.cos(a), Math.sin(a), -.9), .2, .05, .2, null, 4), fo[i % 3]); } });
    grp('cab', J.pesc, 0, .02, .28); mk('cab', m => { m.add(lz([[-.08, .09, .08], [.04, .115, .1], [.14, .075, .065], [.3, .045, .035], [.33, .02, .015]], { nu: 16, nv: 14 }), pel); m.add(esfera(8), ga, { p: [0, .02, .33], s: .022 });
      for (const s of [-1, 1]) { m.add(cone(5), fo[1], { p: [s * .07, .15, -.02], s: [.04, .16, .025], r: [-.15, 0, -s * .2] }); m.add(esfera(8), T('#e8ff5a', .3, 0, 4), { p: [s * .062, .045, .11], s: [.018, .015, .022] }); for (let i = 0; i < 3; i++) m.add(cone(4), T('#f3ecd2', .4), { p: [s * .032, -.045, .17 + i * .045], s: [.009, .045, .009], r: [Math.PI, 0, 0] }); } });
    grp('mand', J.cab, 0, -.05, .03); mk('mand', m => { m.add(lz([[0, .06, .025], [.14, .045, .02], [.25, .025, .014]], { nu: 12, nv: 8 }), pel); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) m.add(cone(4), T('#f3ecd2', .4), { p: [s * .028, .03, .12 + i * .045], s: [.008, .035, .008] }); });
    for (const [n, x, z] of [['FE', .11, .3], ['FD', -.11, .3], ['TE', .1, -.34], ['TD', -.1, -.34]]) { grp(n, J.corpo, x, -.04, z); mk(n, m => m.add(loft([[-.3, .035, .04], [-.12, .055, .075], [.06, .06, .09]], { nu: 12, nv: 8 }), pel)); grp(n + '2', J[n], 0, -.28, 0); mk(n + '2', m => { m.add(loft([[-.3, .034, .04], [-.15, .026, .03], [.03, .036, .042]], { nu: 10, nv: 8 }), ga); m.add(esfera(8), fo[2], { p: [0, -.295, .03], s: [.045, .03, .07] }); }); }
    J.quadril = J.corpo; return { g, J, mat, prop: {}, tipo: 'lobo', alto: .64, esc: 1, pose: {} };
  },
  drake() { // dragão de quatro patas, sem asas
    const mat = matCorpo(), g = new THREE.Group(), az = T('#7fe3ff', .3, 0, 2.6), os = T('#e3e8ec', .4), pel = p => { const v = Math.sin(p.z * 44) * Math.sin(Math.atan2(p.x, p.y) * 9); return v > .92 ? az : v > .1 ? T('#1c1d24', .35, .3) : T('#0d0e13', .5, .2); }, J = {}, grp = (n, p, x, y, z) => { const a = J[n] = new THREE.Group(); a.position.set(x, y, z); p.add(a); return a; }, mk = (n, fn) => { const m = new Molde(); fn(m); J[n].add(m.malha(mat)); };
    const lz = (s, o) => loft(s, o).rotateX(Math.PI / 2);
    grp('corpo', g, 0, 1.15, 0); mk('corpo', m => { m.add(lz([[-1, .2, .2], [-.6, .38, .36], [0, .42, .42], [.6, .46, .5], [1, .3, .34]], { nu: 26, nv: 26 }), pel); for (let i = 0; i < 10; i++) m.add(cone(4), os, { p: [0, .42 + Math.sin(i * .35) * .06, -.9 + i * .19], s: [.05, .26, .1], r: [-.5, 0, 0] }); });
    grp('pesc', J.corpo, 0, .15, .85); J.pesc.rotation.x = -.6; mk('pesc', m => m.add(lz([[0, .3, .32], [.4, .22, .24], [.85, .17, .19]], { nu: 20, nv: 12 }), pel));
    grp('cab', J.pesc, 0, 0, .85); J.cab.rotation.x = .65; mk('cab', m => { m.add(lz([[-.12, .16, .15], [.1, .22, .19], [.35, .15, .12], [.68, .1, .07], [.72, .05, .04]], { nu: 22, nv: 18 }), p => p.y > .02 ? (Math.abs(p.x - .06 - zig(p.z, .02, 5)) < .01 ? az : os) : pel(p)); for (const s of [-1, 1]) { m.add(mecha(v3(s * .12, .13, -.02), v3(s * .4, .8, -.6), .5, .06, 0, v3(0, 0, -1), 8), os); m.add(esfera(10), T('#9beaff', .2, 0, 4), { p: [s * .145, .07, .2], s: [.035, .035, .055] }); for (let i = 0; i < 6; i++) m.add(cone(5), os, { p: [s * (.12 - i * .008), -.1, .3 + i * .07], s: [.016, .09, .016], r: [Math.PI, 0, 0] }); } });
    grp('mand', J.cab, 0, -.08, .05); mk('mand', m => { m.add(lz([[0, .13, .06], [.3, .11, .05], [.6, .06, .035]], { nu: 16, nv: 10 }), pel); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) m.add(cone(5), os, { p: [s * (.09 - i * .008), .06, .28 + i * .07], s: [.014, .08, .014] }); });
    for (const [n, x, z] of [['FE', .36, .6], ['FD', -.36, .6], ['TE', .34, -.6], ['TD', -.34, -.6]]) { grp(n, J.corpo, x, -.1, z); mk(n, m => { m.add(loft([[-.55, .1, .12], [-.25, .15, .19], [.1, .17, .22]], { nu: 16, nv: 10 }), pel); }); grp(n + '2', J[n], 0, -.52, 0); mk(n + '2', m => { m.add(loft([[-.5, .09, .1], [-.2, .08, .09], [.05, .1, .11]], { nu: 14, nv: 8 }), pel); for (let i = -1; i < 2; i++) m.add(mecha(v3(i * .06, -.47, .07), v3(i * .3, 0, 1), .19, .035, .8), os); }); }
    const r = { g, J, mat, prop: {}, tipo: 'drake', esc: 1, pose: {} }; J.quadril = J.corpo; cauda(r, 'corpo', 10, .19, 1.9, pel, null, [0, 0, -.95], -1.75); return r;
  },
  soldado(tipo = 'rapido', amigo) {
    const c = amigo ? '#ff2a24' : '#7a22d6', e = T(amigo ? '#d5140f' : '#5a14ab', .35, .1, .55), v = T(c, .3, 0, 1.3), pint = p => Math.sin(p.y * 38 + p.x * 50 + Math.sin(p.z * 60)) > .7 ? v : e;
    return humano({
      esc: tipo === 'escudo' ? .95 : .82, matOp: { transparent: true, opacity: .8 }, pele: amigo ? '#d5140f' : '#5a14ab', larg: tipo === 'escudo' ? 1.2 : 1, camisa: e, luva: v, bota: v, pinta: { tronco: pint, braco: pint, ante: pint, coxa: pint, canela: pint },
      rosto: { oculto: e, cheio: amigo ? '#ffe0a0' : '#f0d0ff', brilhoOlho: 2.4, inc: .4, sobr: null, semOrelha: 1, boca: '' }, palpebra: e,
      cabecaExtra: M => { if (amigo) { for (let i = 0; i < 9; i++) M.add(mecha(v3(0, .09 + Math.sin(i / 8 * Math.PI) * .04, .085 - i * .024), v3(0, 1, .2 - i * .08), .15, .02), T('#ffb21a', .4, 0, 1)); for (const s of [-1, 1]) M.add(caixa(), T('#050506', .1, .5), { p: [s * .037, .01, .105], s: [.062, .034, .016] }); M.add(caixa(), T('#050506', .1, .5), { p: [0, .022, .108], s: [.13, .008, .012] }); } },
      extra: (M, r) => {
        if (amigo) M.tronco.add(loft([[-.2, .05, .03], [-.12, .1, .03], [0, .07, .03], [.05, .08, .03]], { nu: 14, nv: 8 }), T('#ffb21a', .3, .3, .6), { p: [.02, .1, .17], r: [0, 0, -1.1] }), M.tronco.add(caixa(), T('#2a1a10', .5), { p: [.22, .21, .18], s: [.36, .025, .02], r: [0, 0, .46] });
        else if (tipo === 'garra' || tipo === 'rapido') for (const l of ['E', 'D']) garras(M, l, T('#d79bff', .2, 0, 1.5), tipo === 'garra' ? .24 : .13, 3, .016);
        else if (tipo === 'atirador') M.bD.add(caixa(), T('#d79bff', .2, .2, 1), { p: [0, -.55, .04], s: [.04, .5, .06] });
        else if (tipo === 'escudo') M.bE.add(cil(6), p => Math.hypot(p.z, p.y + .15) > .3 ? v : T('#3c1078', .2, .4, .6), { p: [.08, -.15, 0], s: [.4, .03, .4], r: [0, 0, Math.PI / 2] });
      }
    });
  }
};

// Soldados são muitos: malha leve, e o corpo de quem some volta para a reserva e é usado de novo
const RESERVA = {};
{ const f = MODELO.soldado; MODELO.soldado = (t = 'rapido', am) => { const k = t + (am ? '+' : ''), v = RESERVA[k]; if (v && v.length) { const r = v.pop(); r.g.visible = true; r.mat.userData.flash.value.set(0, 0, 0, 0); return r; } const d = DET; DET = .3; const r = f(t, am); DET = d; r.reserva = k; return r; }; }
// ===== Animação: poses suaves para todos os corpos =====
const EIXOS = ['x', 'y', 'z'];
function anima(u, dt) {
  const r = u.rig, J = r.J; if (!J) return; const vel = Math.hypot(u.vel.x, u.vel.z), at = u.an, t = at ? clamp(at.t / at.d) : 0, sw = at ? Math.sin(Math.pow(t, .6) * Math.PI) : 0, P = {};
  const s = (j, x, y = 0, z = 0) => { P[j] = [x, y, z]; };
  const hum = r.tipo === 'h', yv = u.yawV === undefined ? u.yaw || 0 : u.yawV, cy = Math.cos(yv), sy = Math.sin(yv), lx = u.vel.x * cy - u.vel.z * sy, lz = u.vel.x * sy + u.vel.z * cy;
  if (u.sLx === undefined) { u.sLx = lx; u.sLz = lz; u.sV = vel; u.sYa = yv; u.sGi = 0; u.sQ = 0; u.sAt = 0; u.sHq = 0; u.sRe = 1; u.sSd = rnd(TAU); }
  u.sLx = damp(u.sLx, lx, 7, dt); u.sLz = damp(u.sLz, lz, 7, dt); u.sV = damp(u.sV, vel, 11, dt); u.sGi = damp(u.sGi, clamp(angDif(u.sYa, yv) / Math.max(dt, .001), -9, 9), 9, dt); u.sYa = yv;
  u.fas = (u.fas === undefined ? rnd(6) : u.fas) + dt * (vel > .4 ? hum ? 4.7 + vel / r.esc * .92 : 2.1 + vel * .92 : 1.6); const f = u.fas, S = Math.sin(f), Cc = Math.cos(f), L = clamp(vel / 6), fr = u.frente === undefined ? 1 : u.frente;
  if (r.tipo === 'drake' || r.tipo === 'lobo') {
    const k = L * .6; for (const [n, q] of [['FE', 0], ['TD', 0], ['FD', Math.PI], ['TE', Math.PI]]) { s(n, Math.sin(f * .8 + q) * k); s(n + '2', Math.max(0, Math.cos(f * .8 + q)) * k * 1.2); } s('corpo', Math.sin(f * 1.6) * .03 * L); s('pesc', -.6 - sw * .15 + Math.sin(f * .5) * .04); s('cab', .65 - (u.pitch || 0) * .5); s('mand', at ? .55 : .06);
    J.corpo.position.y = (r.alto || 1.15) + Math.abs(Math.sin(f * .8)) * .06 * L;
  } else {
    let pz = 0, omE = 0, omD = 0, hy = .95, gira = 0, passo = 0, hq = 0, px = 0, apoia = 1; const noAr = u.pos.y > .25 && !u.apoiado;
    if (noAr) u.sQ = u.vel.y; else if (u.sQ) { if (u.sQ < -2) u.sAt = clamp(-u.sQ / 11, .15, 1); u.sQ = 0; } u.sAt = damp(u.sAt, 0, 6.5, dt);
    const st = u.st || {};
    if (u.caido) { s('quadril', -1.45, 0, 0); hy = .2; apoia = 0; s('fE', .55); s('fD', .45); s('tronco', .05); s('cabeca', .1, .5); s('aE', .2, 0, .9); s('aD', -.4, 0, -.7); s('bE', -.3); s('bD', -.7); s('cE', -.25); s('cD', -.5); s('pE', .3); s('pD', .9); }
    else {
      if (u.voa || u.prancha) { apoia = 0; if (!u.prancha) { s('fE', .6); s('fD', .55); } const w = Math.sin(f * .7) * .05; if (u.prancha) { s('quadril', .1, .7); s('tronco', .12, -.5); s('cE', -.45, 0, .22); s('cD', -.35, 0, -.25); s('pE', .75); s('pD', .7); hy = .86; } else { s('quadril', .18 + L * .5); s('tronco', -.1); s('cE', .12 + w, 0, .06); s('cD', .35 - w, 0, -.05); s('pE', .25); s('pD', .75); } s('aE', .25, 0, .55 + w); s('aD', .25, 0, -.55 - w); s('bE', -.4); s('bD', -.4); s('cabeca', -.15); }
      else if (noAr) { // salto: sobe com um joelho, cai com as pernas procurando o chão
        const k = suave(clamp(.5 - u.vel.y / 9)); apoia = 0; s('quadril', lerp(.16, .02, k), u.sLx * .02); s('tronco', lerp(-.02, .16, k), 0); s('cE', lerp(-1.15, -.5, k), 0, lerp(.1, .24, k)); s('pE', lerp(1.35, .62, k)); s('cD', lerp(.32, -.16, k), 0, -lerp(.1, .24, k)); s('pD', lerp(.75, .42, k)); s('fE', lerp(.5, .12, k)); s('fD', lerp(.65, .2, k));
        s('aE', lerp(-.9, -.45, k), 0, lerp(.3, .75, k)); s('aD', lerp(.35, -.45, k), 0, lerp(-.3, -.75, k)); s('bE', lerp(-1.1, -.8, k)); s('bD', lerp(-.9, -.8, k)); s('cabeca', lerp(-.08, .12, k));
      }
      else if (u.sV > .45) { // andar e correr: o pé pisa, empurra o chão e volta pelo ar
        const V = u.sV / r.esc, R = suave(clamp((V - 1.8) / 3)), B = lerp(.6, .36, R), T = TAU / (4.7 + V * .92), S0 = Math.min(V * T * B, lerp(.66, .98, R)), re = lz < -Math.abs(lx) * .35 - .2 ? -1 : 1; u.sRe = damp(u.sRe, re, 12, dt); passo = 1;
        u.sTh = damp(u.sTh || 0, Math.atan2(lx * re, Math.max(.001, Math.abs(lz))), 9, dt); u.sHq = damp(u.sHq, u.sTh * .5, 12, dt); hq = u.sHq; const de = u.sTh - hq, lat = Math.abs(Math.sin(u.sTh)), pique = suave(clamp((V - 6.8) / 2.4)); // de lado e na diagonal: metade o quadril vira, metade as pernas abrem
        const fE = ((f / TAU) % 1 + 1) % 1, on = (q, k = 1) => Math.cos(TAU * k * (fE - q)), ac = clamp(lz - u.sLz, -5, 5), al = clamp(lx - u.sLx, -5, 5), inc = .03 + (.13 * R + .13 * pique) * u.sRe + ac * .035, qx = inc * .45;
        hy = lerp(.93, .905, R) + lerp(.016, -.034, R) * on(B / 2, 2) - u.sAt * .12; px = lerp(.03, .014, R) * on(B / 2);
        const perna = (l, q, sg) => { const g = u.sRe < 0 ? (1 - q) % 1 : q; let z, y = 0, pe = 0; if (g < B) { const k = g / B; z = S0 * (.5 - k) + .04 * R; const e = suave(clamp((k - .58) / .42)); y = .085 * e; pe = .62 * e - .3 * (1 - suave(clamp(k / .16))) * (1 - R * .7); } else { const k = (g - B) / (1 - B), m = suave(k); z = lerp(-S0 / 2, S0 / 2, m) + .04 * R; y = lerp(.085, 0, k) + lerp(.07, .4, R) * Math.sin(Math.PI * Math.pow(k, .78)) * (1 - k * .25); pe = lerp(.62, -.3 * (1 - R * .7), suave(clamp(k * 1.5))); }
          const dy = hy - .11 - y, la = z * Math.sin(de) + sg * (.03 + .06 * lat), zz = z * Math.cos(de), D = clamp(Math.hypot(zz, dy, la), .34, .834), jo = 2 * Math.acos(D / .84), co = -Math.atan2(zz, dy) - jo / 2 - qx; s('c' + l, co, 0, Math.atan2(la, Math.hypot(dy, zz)) - px * .6); s('p' + l, jo); s('f' + l, clamp(pe - (qx + co + jo), -.75, .85)); }; perna('E', fE, 1); perna('D', (fE + .5) % 1, -1);
        const gi = on(0), ga = on(.06), am = lerp(.34, .8, R) * clamp(V / 1.4); s('quadril', qx, -.13 * gi * lerp(.7, 1, R), lerp(.035, .05, R) * on(B / 2) - al * .02); s('tronco', inc * .6 + .02 * on(B / 2, 2), .27 * ga * lerp(.5, 1, R), -lerp(.04, .055, R) * on(B / 2) - al * .03 - clamp(u.sGi * V * .0055, -.2, .2));
        const ab = lerp(.13, .24, R) + .26 * lat + .06 * pique, dg = lerp(.05, .2, R); s('aE', ga * am * (1 + .15 * pique) - .08 * R, 0, ab + dg * ga + clamp(-al * .07, 0, .35)); s('aD', -ga * am * (1 + .15 * pique) - .08 * R, 0, -ab + dg * ga - clamp(al * .07, 0, .35)); // o braço vai para a frente fechando e volta abrindo, na diagonal
        const co = on(.1); s('bE', -lerp(.3, 1.42, R) - lerp(.14, .34, R) * -co, 0, -.12 * R); s('bD', -lerp(.3, 1.42, R) - lerp(.14, .34, R) * co, 0, .12 * R); s('cabeca', -inc * .75, -.14 * ga * lerp(.5, 1, R), .02 * on(B / 2));
      }
      else { // parado: respira, troca o peso de perna e olha em volta
        const w = Math.sin(f), re = Math.sin(f - .5), g = f * .27 + u.sSd, pe = Math.sin(g + Math.sin(g * .6) * .8), ol = u.combate ? 0 : Math.sin(f * .19 + u.sSd * 2) * Math.sin(f * .43 + u.sSd); u.sHq = damp(u.sHq, 0, 8, dt); px = pe * .028;
        s('quadril', 0, .1 + pe * .05, pe * .045); s('tronco', .015 + w * .016, -.08 - pe * .04, -pe * .06); s('cabeca', -.02 - w * .01, .02 + ol * .32, pe * .02); s('aE', .05 + re * .03, 0, .15 + w * .014 - pe * .03); s('aD', .02 + re * .03, 0, -.15 - w * .014 - pe * .03); s('bE', -.27 - re * .04); s('bD', -.31 - re * .04); s('cE', -.05 - Math.max(0, -pe) * .1, .12, .1 - pe * .045 - px); s('cD', .03 - Math.max(0, pe) * .1, -.12, -.11 - pe * .045 - px); s('pE', .08 + Math.max(0, -pe) * .2); s('pD', .08 + Math.max(0, pe) * .2);
        if (u.combate) { const q = Math.sin(f * 2.3 + u.sSd), n = Math.sin(f * 2.3 + u.sSd - .7); px = pe * .035; s('quadril', .05, .35, pe * .03); s('tronco', .07 + w * .015, -.25 + n * .03, -pe * .035); s('aE', -.55 + n * .05, 0, .36 + q * .02); s('aD', -.4 - n * .05, 0, -.36 - q * .02); s('bE', -1.35 + q * .06); s('bD', -1.45 - q * .06); for (const [l, z, y, sg] of [['E', .17, 0, 1], ['D', -.21, .03, -1]]) { const dy = .77 + q * .012 - y, D = clamp(Math.hypot(z, dy), .34, .834), jo = 2 * Math.acos(D / .84), co = -Math.atan2(z, dy) - jo / 2 - .05; s('c' + l, co, 0, sg * .2 - px); s('p' + l, jo); s('f' + l, y * 9 - (.05 + co + jo)); } s('cabeca', -.03, -.08); }
        const vi = clamp(Math.abs(u.sGi) / 3 - .25); if (vi > 0) { const q = Math.sin(G.t * 13), a = Math.max(0, q) * vi, b = Math.max(0, -q) * vi; P.cE[0] -= a * .38; P.pE[0] += a * .75; P.cD[0] -= b * .38; P.pD[0] += b * .75; } // gira no lugar dando passinhos
        if (u.sAt > .01) { const a = u.sAt; P.cE[0] -= a * .85; P.pE[0] += a * 1.5; P.cD[0] -= a * .75; P.pD[0] += a * 1.4; P.tronco[0] += a * .38; P.aE[2] += a * .3; P.aD[2] -= a * .3; } // o joelho amortece o pouso
      }
      const mira = -(u.pitch || 0), alvo = -Math.PI / 2 - mira * -1 * 0 + -(u.pitch || 0);
      const pa = u.poseArma || (at && at.k), pg = passo && ['cE', 'cD', 'pE', 'pD', 'fE', 'fD'].map(k => [k, P[k]]);
      if (pa === 'pistola') { s('aD', alvo, 0, .1); s('bD', -.06); s('aE', alvo + .2, -.75, 0); s('bE', -.35); s('tronco', 0, -.12); }
      if (pa === 'arco') { s('aE', -1.5, .35, .12); s('bE', -.08); s('aD', -1.25, .55, -.75); s('bD', -1.95, 0, .35); s('tronco', .02, -.62); s('cabeca', -.03, .58); }
      if (pa === 'rifle') { s('aD', alvo + .25, .1, .05); s('bD', -.25); s('aE', alvo + .15, -.65, 0); s('bE', -.45); s('tronco', 0, -.25); s('cabeca', 0, .2); }
      if (pa === 'duas') { s('aD', alvo + .05, .12, 0); s('bD', -.1); s('aE', alvo + .05, -.12, 0); s('bE', -.1); }
      if (pa === 'escudo') { s('aE', alvo + .1, -.35, .1); s('aD', alvo + .1, .35, -.1); s('bE', -.35); s('bD', -.35); s('cE', -.45); s('cD', .35); s('pE', .6); s('pD', .4); hy -= .04; }
      if (pa === 'guarda') { s('aE', -.5, 0, .2); s('bE', -1.05, 0, -1.4); s('aD', -.35, 0, -.35); s('bD', -1.25); s('tronco', .1, -.12); s('cabeca', .05); }
      if (pa === 'agarra') { apoia = 0; s('fE', .5); s('fD', .6); s('aE', -3.02, 0, .1); s('aD', -3.02, 0, -.1); s('bE', -.05); s('bD', -.05); s('cabeca', -.75); s('tronco', -.08); s('cE', .12, 0, .1); s('cD', -.1, 0, -.1); s('pE', .3); s('pD', .5); }
      if (pa === 'puxa') { s('quadril', -.2); s('tronco', .06); s('aE', alvo + .12, -.16, 0); s('aD', alvo + .12, .16, 0); s('bE', -.1); s('bD', -.1); s('cE', -.62, 0, .12); s('cD', -.12, 0, -.14); s('pE', .42); s('pD', .5); hy = .88; }
      if (pa === 'relo') { s('aE', -1.05, 0, -.12); s('bE', -1.25, 0, -.75); s('aD', -.2, 0, -.15); s('bD', -.5); s('cabeca', .34, .16); }
      if (pa === 'ceu') { s('aD', -2.6, 0, -.5); s('aE', -2.6, 0, .5); }
      if (pa === 'carga') { s('aD', .7, 0, -.35); s('bD', -1.9); s('aE', -1, 0, .3); s('bE', -.9); s('tronco', .15, -.75); s('cE', -.6); s('cD', .45); s('pE', .8); s('pD', .4); hy -= .08; }
      if (pa === 'guitarra') { const w = Math.sin(u.fas * 5); s('aD', -.55 + w * .25, 0, -.25); s('bD', -1.5); s('aE', -.95, 0, .75); s('bE', -1.05); s('tronco', -.1 + w * .05, 0); s('cabeca', w * .16); }
      if (pa === 'danca') { // cinco passos de dança, todos na mesma batida
        const q = f * 3.927, B = Math.sin(q), M = Math.sin(q / 2), A = Math.abs(B), d = (u.passoD || 0) % 5, pr = !u.prancha;
        if (pr) { s('quadril', .02, .1 + M * .14, M * .07); s('cE', -.2 - A * .16, 0, .1 - M * .07); s('cD', -.2 - A * .16, 0, -.1 - M * .07); s('pE', .34 + A * .3); s('pD', .34 + A * .3); hy = .925 - A * .045; }
        if (d === 0) { s('aE', -2.5 + B * .3, 0, .45); s('aD', -2.5 + B * .3, 0, -.45); s('bE', -.6 - A * .4); s('bD', -.6 - A * .4); s('tronco', .02, M * .2, -M * .07); }
        if (d === 1) { const e = clamp(M * 2.4, -1, 1); s('aD', lerp(-.5, -2.65, e * .5 + .5), 0, -.4); s('bD', -.35); s('aE', lerp(-2.65, -.5, e * .5 + .5), 0, .4); s('bE', -.35); s('tronco', 0, e * .3, 0); }
        if (d === 2) { s('aE', -.5 + M * .55, 0, .3); s('aD', -.5 - M * .55, 0, -.3); s('bE', -1.7); s('bD', -1.7); s('tronco', .12, M * .38); if (pr) { s('cE', -.25 - Math.max(0, M) * .75, 0, .1); s('pE', .4 + Math.max(0, M) * 1.05); s('cD', -.25 - Math.max(0, -M) * .75, 0, -.1); s('pD', .4 + Math.max(0, -M) * 1.05); } }
        if (d === 3) { s('aE', -.15, 0, 1.2 + M * .3); s('aD', -.15, 0, -1.2 + M * .3); s('bE', -.55 - Math.max(0, M) * .9); s('bD', -.55 - Math.max(0, -M) * .9); s('tronco', 0, 0, -M * .13); }
        if (d === 4) { s('aE', -1.35, -.5, .1); s('aD', -1.35, .5, -.1); s('bE', -.75 + A * .45); s('bD', -.75 + A * .45); s('tronco', .05, M * .12, 0); }
        s('cabeca', -.04 + A * .15, 0, M * .1);
      }
      if (pa === 'brinde') { const M = Math.sin(f * 1.96), e = suave(clamp(Math.sin(f * .45 + (u.passoD || 0)) * 3)); s('aD', lerp(-.55, -2.1, e), 0, -.18); s('bD', lerp(-1.55, -.5, e)); s('aE', -.1, 0, .2); s('bE', -.5); s('tronco', -.03, M * .06, M * .03); s('cabeca', -.05 - e * .1, 0, M * .05); }
      if (pa === 'dj') { const B = Math.sin(f * 3.927), M = Math.sin(f * 1.96); s('aD', -.75 + M * .12, .2, -.1); s('bD', -.85); s('aE', -2.5 + B * .22, 0, .3); s('bE', -.4 - Math.abs(B) * .3); s('tronco', .14, M * .1); s('cabeca', .1 + Math.abs(B) * .2); hy -= Math.abs(B) * .03; }
      if (pa === 'fala') { const w = Math.sin(f * 1.3); s('aD', -.5 + w * .12, 0, -.2); s('bD', -1.15 + w * .2); }
      if (pa === 'braco') { s('aE', -2.7, 0, .25); s('bE', -.35); s('tronco', -.1); s('cabeca', -.25); }
      if (pa === 'tentaculos') { gira = u.girA || 0; s('quadril', .04); s('tronco', .04); s('aE', 0, 0, 1.45); s('aD', 0, 0, -1.45); s('bE', 0); s('bD', 0); s('cabeca', 0); }
      if (pa === 'laser') { s('aD', .35, 0, -.4); s('aE', .35, 0, .4); s('bD', -.5); s('bE', -.5); s('tronco', .1); }
      if (pa === 'sentado') { apoia = 0; passo = 0; hy = .56; s('quadril', -.06); s('tronco', -.06, 0); s('cE', -1.42, 0, .16); s('cD', -1.42, 0, -.16); s('pE', 1.42); s('pD', 1.42); s('fE', .06); s('fD', .06); s('aE', -.5, 0, .3); s('aD', -.5, 0, -.3); s('bE', -.95); s('bD', -.95); s('cabeca', .06, Math.sin(f * .22) * .1); }
      if (pa === 'cajado') { s('aD', -.42, 0, -.24); s('bD', -1.22); s('aE', .04, 0, .2); s('bE', -.35); }
      if (pa === 'cruza') { s('aE', -.65, 0, -.42); s('aD', -.6, 0, .42); s('bE', -1.75, 0, -.3); s('bD', -1.75, 0, .3); }
      if (pa === 'joelho') { s('quadril', .1); s('tronco', .34 + Math.sin(f) * .03); s('cabeca', -.2 + Math.sin(f) * .02); s('cE', -1.5, 0, .1); s('pE', 1.45); s('cD', .12); s('pD', 1.62); s('aE', -.55, 0, .1); s('bE', -.7); s('aD', .1, 0, -.15); s('bD', -.2); hy = .54; apoia = 0; s('fE', -.05); s('fD', .75); }
      if (pg && (pa === 'escudo' || pa === 'carga' || pa === 'danca')) for (const [k, q] of pg) P[k] = q; // andando, as pernas continuam andando
      // golpes físicos: a força sai do pé, passa pelo quadril e pelo tronco e só então chega no punho; o outro braço fica em guarda
      const solo = !passo && !noAr && !u.voa && !u.prancha, volta = suave(clamp((t - .52) / .48)), gx = t < .13 ? -.34 * suave(t / .13) : t < .34 ? lerp(-.34, 1.08, Math.pow((t - .13) / .21, 1.35)) : t < .5 ? lerp(1.08, .96, suave((t - .34) / .16)) : lerp(.96, 0, suave((t - .5) / .5)); // recua, dispara, passa um pouco do ponto e volta
      const ombro = (l, k) => { if (l === 'E') omE = k; else omD = k; };
      const guarda = l => { const e = l === 'E' ? 1 : -1; s('a' + l, e > 0 ? -.62 : -.5, 0, e * .3); s('b' + l, e > 0 ? -1.6 : -1.7, 0, -e * .12); };
      const base = (zE, zD, dy0, yE = 0, yD = .03, ab = .2) => { if (!solo) return; const q = P.quadril[0]; for (const [l, z0, y, e] of [['E', zE, yE, 1], ['D', zD, yD, -1]]) { const z = z0 - pz, dy = dy0 - y, D = clamp(Math.hypot(z, dy), .34, .834), jo = 2 * Math.acos(D / .84), co = -Math.atan2(z, dy) - jo / 2 - q; s('c' + l, co, 0, e * ab); s('p' + l, jo); s('f' + l, clamp(y * 8 - (q + co + jo), -.75, .85)); } };
      const corpo = (qy, ty, tx = .08) => { const q = P.quadril || [0, 0, 0], T0 = P.tronco || [0, 0, 0]; if (solo) s('quadril', .05, qy, 0); else s('quadril', q[0], q[1] + (qy - .2) * .5, q[2]); s('tronco', passo ? T0[0] * .6 + tx : tx, ty, 0); s('cabeca', -tx * .7, -(P.quadril[1] + ty) * .85, 0); return P.quadril[1] + ty; };
      const soco = (l, e) => { pz = .1 * gx; ombro(l, .05 * gx); ombro(l === 'E' ? 'D' : 'E', -.03 * gx); const y = e < 0 ? corpo(lerp(.15, .5, gx), lerp(-.3, .4, gx), .06 + .08 * gx) : corpo(lerp(.35, -.02, gx), lerp(.12, -.5, gx), .06 + .08 * gx); guarda(e < 0 ? 'E' : 'D'); const G0 = e < 0 ? [-.5, -1.7] : [-.62, -1.6]; s('a' + l, lerp(G0[0], alvo - .1, gx), 0, lerp(e * .2, clamp(-y - e * .12, -.75, .75), gx)); s('b' + l, Math.min(-.04, lerp(G0[1], -.1, gx)), 0, 0); P.tronco[2] += e * .07 * gx; base(lerp(.17, .3, gx), lerp(-.21, -.32, gx), lerp(.77, .735, gx), 0, e < 0 ? lerp(.03, .075, gx) : .03); };
      const corte = (l, e) => { const k = suave(clamp((t - .06) / .4)); pz = .08 * k * (1 - volta); ombro(l, .045 * k * (1 - volta)); const y = e < 0 ? corpo(lerp(.05, .45, k), lerp(-.5, .4, k), .1 + .08 * k) : corpo(lerp(.45, 0, k), lerp(.4, -.5, k), .1 + .08 * k), v = volta; guarda(e < 0 ? 'E' : 'D'); const G0 = e < 0 ? [-.5, -1.7] : [-.62, -1.6]; s('a' + l, lerp(lerp(-2.15, -.75, k), G0[0], v), 0, lerp(lerp(e * .85, -e * .55, k), e * .2, v)); s('b' + l, lerp(lerp(-1.25, -.2, Math.min(1, k * 1.7)), G0[1], v)); base(lerp(.17, .27, k), lerp(-.21, -.3, k), lerp(.77, .735, k), 0, e < 0 ? .06 : .03); };
      if (at) switch (at.k === 'chute' && (u.dash || noAr) ? 'voadora' : at.k) {
        case 'socoD': soco('D', -1); break;
        case 'socoE': soco('E', 1); break;
        case 'upper': case 'upperE': { // de baixo para cima: abaixa, dobra o joelho e sobe com o corpo todo
          const E_ = at.k === 'upperE', l = E_ ? 'E' : 'D', e = E_ ? 1 : -1, k = suave(clamp((t - .12) / .26)), ab = suave(clamp(t / .14)) * (1 - k), v = volta; pz = .09 * k * (1 - v); ombro(l, .05 * k * (1 - v)); corpo(lerp(e < 0 ? .0 : .5, e < 0 ? .5 : -.05, k) * (1 - v) + .2 * v, lerp(e < 0 ? -.45 : .3, e < 0 ? .45 : -.5, k) * (1 - v), lerp(.12 + .22 * ab, -.12, k * (1 - v))); guarda(E_ ? 'D' : 'E'); s('a' + l, lerp(lerp(.35, -1.95, k), -.5, v), 0, lerp(e * .28, -e * .18, k)); s('b' + l, lerp(lerp(-1.5, -1.25, k), -1.65, v)); base(.22, -.26, lerp(.77 - .1 * ab, .8, k), 0, lerp(.03, .09, k)); break; }
        case 'corteS': { // corte que sobe na diagonal, continuando o anterior
          const k = suave(clamp((t - .05) / .4)), v = volta; pz = .08 * k * (1 - v); ombro('D', .04 * k * (1 - v)); corpo(lerp(.5, .05, k), lerp(.42, -.42, k) * (1 - v), lerp(.24, .02, k)); guarda('E'); s('aD', lerp(lerp(-.45, -2.2, k), -.5, v), 0, lerp(lerp(.6, -.75, k), -.2, v)); s('bD', lerp(lerp(-1.0, -.2, Math.min(1, k * 1.6)), -1.7, v)); base(lerp(.24, .2, k), lerp(-.28, -.22, k), lerp(.71, .78, k), 0, .05); break; }
        case 'gancho': { // soco largo: o braço abre para o lado e vem na diagonal, com o corpo inteiro girando
          const k = suave(clamp((t - .1) / .3)), v = volta; pz = .1 * k * (1 - v); ombro('D', .05 * k * (1 - v)); corpo(lerp(lerp(-.1, .6, k), .35, v), lerp(lerp(-.65, .5, k), -.25, v), .08 + .1 * k * (1 - v)); guarda('E');  s('aD', lerp(lerp(-1.05, -1.5, k), -.5, v), 0, lerp(lerp(-1.25, .15, k), -.3, v)); s('bD', lerp(lerp(-1.25, -.75, k), -1.7, v)); s('aE', -.5, 0, .3 + .25 * k * (1 - v)); base(lerp(.17, .34, k), lerp(-.21, -.36, k), lerp(.77, .71, k), 0, lerp(.03, .085, k), .24); break; }
        case 'corteD': corte('D', -1); break;
        case 'corteE': corte('E', 1); break;
        case 'chute': { // recolhe o joelho, estica, recolhe de novo e só então pisa
          const jo = suave(clamp(t / .16)) * (1 - suave(clamp((t - .68) / .32))), es = suave(clamp((t - .12) / .2)) * (1 - suave(clamp((t - .46) / .2))); s('quadril', -.22 * jo, .1 + .5 * es, 0); s('tronco', -.12 * jo + .05, -.1 - .35 * es, 0); s('cabeca', .1 * jo, -.15 * es, 0); guarda('E'); guarda('D'); P.aD[0] = lerp(-.5, .35, es); P.aD[2] = -.35; P.bD[0] = lerp(-1.7, -.9, es);
          if (solo) { s('cE', -.12 + .2 * jo, 0, .05); s('pE', .3); } s('cD', lerp(.05, lerp(-1.45, -1.75, es), jo), 0, lerp(-.1, lerp(-.6, .12, es), jo)); s('pD', lerp(.2, lerp(1.9, .08, es), jo)); s('fD', lerp(.1, .3, es)); break; }
        case 'voadora': { apoia = 0; passo = 0; s('fD', -.3); s('fE', .5); const e = suave(clamp((1 - t) * 6)); s('quadril', -.75 * e, .35 * e); s('tronco', -.1 * e, -.2 * e); s('cabeca', .45 * e, -.2 * e); s('cD', -1.05 * e); s('pD', .04); s('cE', -1.1 * e); s('pE', 1.9 * e); s('aD', .5 * e, 0, -.7 * e); s('bD', -.6 * e); s('aE', -.5 * e, 0, .75 * e); s('bE', -1.1 * e); break; }
        case 'lancaD': case 'lancaE': { // arremesso: arma o braço para trás, o ombro puxa e o cotovelo estica por último
          const l = at.k === 'lancaE' ? 'E' : 'D', o = l === 'E' ? 'D' : 'E', e = l === 'E' ? 1 : -1, k = suave(clamp((t - .05) / .36)), ck = suave(clamp((t - .16) / .3)), v = suave(clamp((t - .58) / .42)), y = (1 - v); pz = lerp(-.05, .11, k) * y; ombro(l, lerp(-.04, .06, k) * y);
          corpo(lerp(e < 0 ? -.05 : .45, e < 0 ? .5 : -.05, k), lerp(-e * -.55, -e * .5, k) * y, lerp(-.14, .24, k) * y + .06 * v); s('a' + l, lerp(lerp(-2.75, -1.05, k), -.5, v), 0, lerp(lerp(e * .55, -e * .4, k), e * .22, v)); s('b' + l, lerp(lerp(-1.95, -.08, ck), -1.5, v)); s('a' + o, lerp(lerp(-1.25, .35, k), -.55, v), 0, -e * lerp(.25, .4, k)); s('b' + o, lerp(lerp(-.45, -1.1, k), -1.55, v)); base(lerp(.14, .32, k), lerp(-.24, -.34, k), lerp(.78, .73, k), 0, lerp(.02, .09, k)); break; }
        case 'magia': { // junta a energia no peito e empurra: uma mão vai na frente, a outra acompanha
          const e = u.mgL ? 1 : -1, l = e > 0 ? 'E' : 'D', o = e > 0 ? 'D' : 'E', junta = at.d > .42 ? 1 - suave(clamp((at.t - .06) / .13)) : 1 - suave(clamp(at.t / .05)), v = suave(clamp((at.t - Math.max(.16, at.d * .62)) / (at.d * .38))), k = (1 - junta) * (1 - v), w = Math.sin(at.t * 16) * .025; pz = lerp(-.04, .07, k); ombro(l, .055 * k);
          corpo(lerp(.2, e < 0 ? .4 : 0, k), -e * lerp(-.3, .36, k), lerp(-.03, .1, k)); s('a' + l, lerp(-.75, alvo + .02, k) + w, 0, lerp(e * .1, e * .02 - clamp(P.quadril[1] + P.tronco[1], -.6, .6) * .8, k)); s('b' + l, lerp(-1.85, -.1, k), 0, -e * .25 * junta); s('a' + o, lerp(-.7, alvo + .62, k) - w, 0, lerp(-e * .1, e * .42, k)); s('b' + o, lerp(-1.9, -.85, k)); base(lerp(.15, .26, k), lerp(-.2, -.28, k), lerp(.77, .74, k)); break; }
        case 'sopro': s('cabeca', -(u.pitch || 0) - .05); s('tronco', .12); s('aE', .4, 0, .4); s('aD', .4, 0, -.4); break;
        case 'chao': { const k = suave(clamp(t * 1.8)), v = suave(clamp((t - .72) / .28)); for (const [l, e] of [['E', 1], ['D', -1]]) { s('a' + l, lerp(lerp(-2.75, -.7, k), -.55, v), 0, e * lerp(.12, -.08, k)); s('b' + l, lerp(lerp(-1.25, -.12, k), -1.5, v)); } s('tronco', lerp(lerp(-.2, .78, k), .1, v)); s('cabeca', lerp(.1, -.35, k) * (1 - v)); const a = lerp(.3, 1, k) * (1 - v); s('cE', -1.15 * a - .1, 0, .12); s('pE', 1.5 * a + .15); s('cD', -.35 * a, 0, -.12); s('pD', 1.35 * a + .15); break; }
        case 'ceu': s('aD', -2.85, 0, -.25); s('aE', -2.85, 0, .25); s('bD', -.2); s('bE', -.2); s('tronco', -.18); s('cabeca', -.3); break;
        case 'giro': gira = suave(t) * TAU; corpo(.2, .35, .14); s('aD', -1.3, 0, -.75); s('bD', -.3); s('aE', -.85, 0, .45); s('bE', -1.3, 0, -.3); base(.2, -.24, .72, 0, .06, .2); break;
        case 'mergulho': { const k = suave(clamp(t * 2.2)); guarda('E'); s('aE', -1.15, 0, .3); s('bE', -.75); s('aD', lerp(-.6, -2.5, k), 0, -.3); s('bD', -1.75); s('tronco', -.12, -.45 * k); s('cabeca', .15, .35 * k); s('cE', -1.25, 0, .08); s('pE', 1.6); s('cD', .1, 0, -.08); s('pD', 1.15); break; } // no ar, com o punho armado
        case 'troca': s('aE', -2.7, 0, .2); s('bE', -.45); s('tronco', -.12); s('cabeca', -.2); break;
      }
      if (r.moto && !u.caido) { // montado: senta, pés nas pedaleiras e mãos no guidão
        apoia = 0; passo = 0; hy = .86; px = 0; const inc = clamp(u.sGi * Math.min(1, u.sV / 5) * .09, -.35, .35), g = at ? .5 : 1; s('quadril', .16, 0, inc); s('tronco', .3, 0, inc * .3); s('cE', -1.18, 0, .42); s('cD', -1.18, 0, -.42); s('pE', 1.32); s('pD', 1.32); s('fE', .05); s('fD', .05); if (!at && pa !== 'fala' && pa !== 'duas') { s('aE', -1.22, 0, .22); s('aD', -1.22, 0, -.22); s('bE', -.42); s('bD', -.42); } s('cabeca', -.42 - (u.pitch || 0) * .4); if (u.dash) u.dash.moto = 1; r.moto.rotation.z = damp(r.moto.rotation.z, inc, 9, dt); r.moto.rotation.x = damp(r.moto.rotation.x, u.empina > G.t ? -.55 : 0, 9, dt); for (const q of r.moto.userData.rodas) q.rotation.x += u.sV * dt / .36;
      }
      if (u.dash && !u.dash.moto && !(at && at.k === 'voadora')) { passo = passo && 1; if (at) P.quadril[0] += .2; else { s('quadril', .42); s('tronco', .15); s('aE', .7, 0, .22); s('aD', .7, 0, -.22); s('bE', -.5); s('bD', -.5); s('cabeca', -.35); } }
      if (st.stun > 0) { const w = Math.sin(f * .9); s('tronco', .3 + w * .03, w * .06, w * .05); s('cabeca', .34, w * .08, w * .07); s('aE', -.15, 0, .16); s('bE', -.35); s('aD', -1.15, 0, .22); s('bD', -2.05); } // tonto: curvado, com a mão na cabeça
      if (!P.cabeca || !u.caido && !st.stun && !(at && at.k === 'sopro')) { const c = P.cabeca || [0, 0, 0]; P.cabeca = [c[0] - (u.pitch || 0) * .45, c[1], c[2]]; }
    }
    // a cabeça vira antes do corpo; o tronco continua mirando para a frente mesmo andando de lado
    if (hum && !u.caido && P.cabeca) { P.cabeca[1] += clamp(angDif(yv, u.yaw || yv) * .55, -.6, .6); if (hq && P.quadril && P.tronco) { P.quadril[1] += hq; P.tronco[1] -= hq * .92; } }
    if (hum && apoia && P.cE && P.pE && P.cD && P.pD) { const q = P.quadril ? P.quadril[0] : 0, alt = l => .42 * Math.cos(q + P['c' + l][0]) + .42 * Math.cos(q + P['c' + l][0] + P['p' + l][0]); if (!passo) { hy = .11 + Math.max(alt('E'), alt('D')); } for (const l of ['E', 'D']) if (!P['f' + l]) { const so = q + P['c' + l][0] + P['p' + l][0]; s('f' + l, clamp(-so, -.7, .8)); } }
    // camadas por cima de qualquer pose: coice do tiro e o tranco de quem levou um golpe
    if (hum && !u.caido) {
      const m = (n, k, c) => { const V = n + 'V', d = Math.min(dt, .05), N = Math.ceil(d / .01) || 1, h = d / N; let x = u[n] || 0, vv = u[V] || 0; if (Math.abs(x) + Math.abs(vv) < .002) { u[n] = u[V] = 0; return 0; } for (let i = 0; i < N; i++) { vv += (-x * k - vv * c) * h; x += vv * h; } u[V] = vv; return u[n] = x; };
      const c = m('rc', 420, 25), fz = m('tz', 210, 17), fx = m('tx', 210, 17), so = (j, i, v) => { if (!P[j]) P[j] = [0, 0, 0]; P[j][i] += v; };
      if (c) { so('tronco', 0, -.11 * c); so('tronco', 1, -.07 * c); so('cabeca', 0, .05 * c); for (const l of ['E', 'D']) if (P['a' + l] && P['a' + l][0] < -.9) { so('a' + l, 0, -.2 * c); so('b' + l, 0, -.32 * c); } omE -= .035 * c; omD -= .045 * c; pz -= .035 * c; }
      if (fz || fx) { so('tronco', 0, .34 * fz); so('tronco', 2, -.3 * fx); so('tronco', 1, .22 * fx); so('cabeca', 0, -.3 * fz); so('cabeca', 2, .28 * fx); so('aE', 2, .22 * Math.abs(fz)); so('aD', 2, -.22 * Math.abs(fz)); so('aE', 0, -.25 * fz); so('aD', 0, -.25 * fz); pz += .06 * fz; px += .04 * fx; }
      J.quadril.position.z = damp(J.quadril.position.z, pz, 26, dt); J.aE.position.z = damp(J.aE.position.z, omE, 30, dt); J.aD.position.z = damp(J.aD.position.z, omD, 30, dt);
    }
    J.quadril.position.y = damp(J.quadril.position.y, hy, passo ? 32 : 15, dt); J.quadril.position.x = damp(J.quadril.position.x, px, 9, dt); if (!gira && J.quadril._g) { const o = ((J.quadril._g % TAU) + TAU) % TAU + dt * 17; gira = o >= TAU || o < dt * 17 + .02 ? 0 : o; } J.quadril._g = gira; // golpe trocado no meio do giro: termina a volta
    u.sPa = damp(u.sPa || 0, passo, 9, dt);
  }
  // cada junta segue o alvo como uma mola: braços e cabeça chegam um pouco depois do corpo, com peso
  const dm = Math.min(dt, .05), N = Math.max(1, Math.ceil(dm / .009)), h = dm / N; // passos curtos: com o jogo lento a mola nunca dispara
  for (const j in P) {
    const g = J[j]; if (!g) continue; if (!g._p) { g._p = [g.rotation.x, 0, 0]; g._v = [0, 0, 0]; } const p = g._p, v = g._v, A = P[j], pe = j[0] === 'c' && j !== 'cabeca' || j[0] === 'p' || j[0] === 'f';
    if (hum && pe) { const K = lerp(at ? 24 : 15, 48, u.sPa || 0); for (let i = 0; i < 3; i++) { p[i] = damp(p[i], A[i], K, dt); v[i] = 0; } }
    else { const w = !hum ? at ? 34 : 20 : at ? at.d < .2 ? 58 : 40 : j === 'cabeca' ? 17 : j[0] === 'b' ? 21 : j[0] === 'a' ? 23 : 25, z = at ? j[0] === 'a' || j[0] === 'b' ? .8 : .92 : j[0] === 'b' ? .68 : j[0] === 'a' ? .76 : .9; for (let n = 0; n < N; n++) for (let i = 0; i < 3; i++) { v[i] += ((A[i] - p[i]) * w * w - 2 * z * w * v[i]) * h; p[i] += v[i] * h; } }
    g.rotation.set(p[0], p[1] + (g._g || 0), p[2]);
  }
  if (r.cauda) r.cauda.forEach((c, i) => { const w = Math.sin(f * .7 - i * .55) * (.09 + .05 * L); c.rotation.z = w + (u.rabada ? .22 : 0); c.rotation.x = i ? (i < 3 ? .1 : -.13 - (r.tipo === 'drake' ? 0 : .04)) + Math.cos(f * .5 - i * .4) * .03 : r.caudaInc; });
  if (r.vivo) r.vivo(f);
  if (r.saia) r.saia.rotation.x = damp(r.saia.rotation.x, .05 + L * .22 * Math.max(0, fr) + Math.sin(f * 2) * .03 * L, 6, dt);
  if (r.prop.cachecol) r.prop.cachecol.rotation.y = Math.sin(f * .8) * .3;
  if (at) { at.t += dt; if (at.t >= at.d) u.an = null; }
}
