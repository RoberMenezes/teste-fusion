'use strict';
// ===== A tropa do Imperador: 200 soldados ao mesmo tempo =====
// Todos existem de verdade (vida, golpes, movimento). Os mais perto da câmera usam o boneco completo;
// os outros são desenhados juntos, com um corpo leve já "congelado" em cada pose do movimento.
const TROPA_N = 200, PERTO_N = 10;
const TROPAS = {}, ASSA = { imperio: { forja: () => FORJA.cavaleiro(2), cheio: 'imperio' } }; // um "molde" por tipo de tropa
function enxuga(g, cel) { // junta vértices vizinhos: o mesmo corpo com poucos triângulos
  const A = g.attributes, ix = g.index, n = ix ? ix.count : A.position.count, de = new Map(), V = [], re = new Int32Array(A.position.count).fill(-1);
  for (let i = 0; i < A.position.count; i++) {
    const x = A.position.getX(i), y = A.position.getY(i), z = A.position.getZ(i); let b = 0; if (A.skinIndex) { let m = -1; for (let k = 0; k < 4; k++) if (A.skinWeight.array[i * 4 + k] > m) { m = A.skinWeight.array[i * 4 + k]; b = A.skinIndex.array[i * 4 + k]; } }
    const c = A.skinIndex && b === 2 ? cel * .62 : cel, k = `${Math.round(x / c)},${Math.round(y / c)},${Math.round(z / c)},${b}`; let q = de.get(k); if (q === undefined) { q = V.length; de.set(k, q); V.push({ n: 0, p: [0, 0, 0], o: [0, 0, 0], c: [0, 0, 0], m: [0, 0, 0], i }); } re[i] = q; const v = V[q]; v.n++;
    for (const [d, a] of [['p', A.position], ['o', A.normal], ['c', A.color], ['m', A.mat]]) for (let j = 0; j < 3; j++) v[d][j] += a.array[i * a.itemSize + j];
  }
  for (const v of V) for (const d of ['p', 'c', 'm']) for (let j = 0; j < 3; j++) v[d][j] /= v.n; const I = [], ja = new Set();
  for (let i = 0; i < n; i += 3) { const [a, b, c] = [0, 1, 2].map(k => re[ix ? ix.getX(i + k) : i + k]); if (a === b || b === c || a === c) continue; const k = [a, b, c].sort((x, y) => x - y).join(); if (ja.has(k)) continue; ja.add(k); I.push(a, b, c); }
  return { V, I };
}
function assaTropa(tp = 'imperio') { // prepara as poses uma única vez
  if (TROPAS[tp]) return TROPAS[tp]; const K = ASSA[tp], N = K.n || TROPA_N; if (K.bicho) return TROPAS[tp] = K.bicho(N); const d = DET; DET = .3; const r = K.forja(); DET = d; r.g.position.set(0, 0, 0); r.g.rotation.set(0, 0, 0);
  const pe = r.pele, A = pe.geometry.attributes, corpo = enxuga(pe.geometry, .07), esc = r.prop.escudo, es = esc ? enxuga(esc.geometry, .09) : null, mat = matCorpo(), P = [];
  const fixa = (S, mt) => { const g = new THREE.BufferGeometry(), n = S.V.length, p = new Float32Array(n * 3), o = new Float32Array(n * 3), c = new Float32Array(n * 3), m = new Float32Array(n * 3), v = v3(), w = v3(); S.V.forEach((q, i) => { mt(q, v, w); v.toArray(p, i * 3); w.normalize().toArray(o, i * 3); c.set(q.c, i * 3); m.set(q.m, i * 3); }); for (const [k, a] of [['position', p], ['normal', o], ['color', c], ['mat', m]]) g.setAttribute(k, new THREE.BufferAttribute(a, 3)); g.setIndex(S.I); return g; };
  const instala = g => { const im = new THREE.InstancedMesh(g, mat, N); im.frustumCulled = false; im.receiveShadow = true; im.setColorAt(0, new THREE.Color(1, 1, 1)); im.count = 0; return im; };
  const pose = (vel, fas, an, arma) => { const u = { pos: v3(), vel: v3(0, 0, vel), yaw: 0, yawV: 0, st: {}, rig: r, apoiado: true, combate: true, poseArma: arma }; for (let i = 0; i < 34; i++) { u.fas = fas; u.an = an ? { k: an[0], t: an[1] * .48, d: .48 } : null; anima(u, .03); }
    r.g.updateMatrixWorld(true); const B = pe.skeleton.bones.map((b, i) => new THREE.Matrix4().multiplyMatrices(b.matrixWorld, pe.skeleton.boneInverses[i]).multiply(pe.bindMatrix)), t = v3(), sI = A.skinIndex.array, sW = A.skinWeight.array;
    const g1 = fixa(corpo, (q, v, w) => { v.set(0, 0, 0); w.set(0, 0, 0); for (let k = 0; k < 4; k++) { const f = sW[q.i * 4 + k]; if (!f) continue; const M = B[sI[q.i * 4 + k]]; v.addScaledVector(t.fromArray(q.p).applyMatrix4(M), f); w.addScaledVector(t.fromArray(q.o).transformDirection(M), f); } }), g2 = es && fixa(es, (q, v, w) => { v.fromArray(q.p).applyMatrix4(esc.matrixWorld); w.fromArray(q.o).transformDirection(esc.matrixWorld); });
    P.push(g2 ? [instala(g1), instala(g2)] : [instala(g1)]); };
  for (let i = 0; i < 8; i++) pose(5, (i + .5) / 8 * TAU, null, 'guarda'); for (const f of [1.5, 4.7]) pose(0, f, null, 'guarda'); for (const k of ['corteD', 'lancaD']) for (const t of [.2, .5, .8]) K.mira ? pose(0, 1, null, K.mira) : pose(0, 1, [k, t], null);
  const sg = new THREE.CircleGeometry(.52, 14).rotateX(-Math.PI / 2), sombra = new THREE.InstancedMesh(sg, new THREE.MeshBasicMaterial({ color: 0x1a0e06, transparent: true, opacity: .42, depthWrite: false }), N); sombra.frustumCulled = false; sombra.count = 0;
  const g = new THREE.Group(); for (const p of P) g.add(...p); g.add(sombra); return TROPAS[tp] = { g, P, sombra, mat, tp, tri: [corpo.I.length / 3, es ? es.I.length / 3 : 0] };
}
function rigLeve() { const v = RESERVA._leve; if (v && v.length) { const r = v.pop(); r.prop.escudo.visible = true; return r; } return { g: new THREE.Group(), J: {}, prop: { escudo: { visible: true } }, mat: { userData: { flash: { value: new THREE.Vector4() } } }, esc: 1.06, tipo: 'h', leve: 1, reserva: '_leve' }; }
const trocaCorpo = (s, r) => { poeRig(s, r); if (r.prop.escudo) r.prop.escudo.visible = s.escF > 0; if (!r.leve) visual(s, .016); };
let LUGARES = null;
function lugares() { // a formação: fileiras atrás do Imperador
  if (LUGARES) return LUGARES; const L = []; for (let z = -8.5; L.length < TROPA_N; z -= 1.22) for (let i = 0; i < 27 && L.length < TROPA_N; i++) { const x = (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 1.22; if (Math.hypot(x, z) > RAIO_A - 1.2 || Math.hypot(Math.abs(x) - 17, z + 12) < 1.7) continue; L.push(v3(x + rnd(-.12, .12), 0, z + rnd(-.12, .12))); } return LUGARES = L;
}
function novoTropa(q, tp = 'imperio') { const s = criaInv(tp, q, 0, rigLeve()); if (tp !== 'imperio') { s.tropa = 1; s.vez = 0; s.anel = rnd(3.4, 10); s.fas = rnd(TAU); s.yaw = s.yawV = 0; if (ASSA[tp].alt) s.alt = ASSA[tp].alt; s.poseArma = s.escF > 0 ? 'guarda' : null; return s; } s.tropa = 1; s.vez = 0; s.anel = rnd(3.4, 9); s.fas = rnd(TAU); s.lanc = Math.random() < .3; if (s.lanc) { s.escF = 0; s.rig.prop.escudo.visible = false; } s.yaw = s.yawV = 0; s.poseArma = s.escF > 0 ? 'guarda' : null; return s; }
function formaParte(i) { // fase 2: soldados em formação e os minichefes na frente; esperam até a equipe passar pelo portão
  const p = PARTES[i], ob = G.cena.obst, S = [], livre = (x, z) => !ob.some(o => o.h > .5 && (o.r ? Math.hypot(x - o.x, z - o.z) - o.r : Math.hypot(Math.max(0, Math.abs(x - o.x) - o.hx), Math.max(0, Math.abs(z - o.z) - o.hz))) < .8); let n = SOLD_P;
  if (i === 2) for (let k = 0; k < 20; k++, n--) S.push(novoTropa(v3((k % 2 ? 1 : -1) * (8 + (k >> 1) % 2 * 1.5), 3.1, -18 - (k >> 2) * 2.6)));
  for (let z = p.z0 - 17; n > 0 && z > p.z1 + 1.5; z -= 1.3) for (let k = 0; k < 9 && n > 0; k++) { const x = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 1.27; if (livre(x, z)) { S.push(novoTropa(v3(x + rnd(-.1, .1), 0, z + rnd(-.1, .1)))); n--; } }
  for (let k = 0; k < CHEFES_P; k++) { const s = criaInv('elite', v3((k - 1) * 3.4, 0, p.z0 - 14.4), 0); s.elite = 1; s.nome = 'Minichefe'; s.tp = 2 + k * 1.3; S.push(s); }
  for (const s of S) { s.espera = 1; s.time = 'n'; s.passoP = () => { }; }
}
function formaTropa(n) { // cria (ou arruma) os soldados que ainda faltam vencer
  let L = G.sold.filter(s => s.tropa && !s.morto); const P = lugares();
  while (L.length < n) L.push(novoTropa(v3()));
  L.forEach((s, i) => { s.pos.copy(P[i]); s.vel.set(0, 0, 0); s.yaw = s.yawV = 0; s.lug = P[i]; s.poseArma = s.escF > 0 ? 'guarda' : null; }); return L;
}
const _tM = new THREE.Matrix4(), _tQ = new THREE.Quaternion(), _tE = new THREE.Vector3(1, 1, 1), _tY = new THREE.Vector3(0, 1, 0), _tC = new THREE.Color(), _tP = new THREE.Vector3();
let tTropa = 0;
function passoTropa(dt) {
  const A = Object.values(TROPAS); if (!A.length) return; const L = G.sold.filter(s => s.tropa && !s.morto && !s.amigo);
  if ((tTropa -= dt) <= 0) { // quem está perto da câmera ganha o corpo completo
    tTropa = .2; const d = cam.getWorldDirection(new THREE.Vector3()), c = cam.position, no = s => { const x = s.pos.x - c.x, z = s.pos.z - c.z, k = Math.hypot(x, z); return k + (x * d.x + z * d.z < -.5 ? 12 : 0) - (s.rig.leve ? 0 : 1.6); }, O = L.filter(s => ASSA[s.sub].cheio && !s.oculto).map(s => [no(s), s]).sort((a, b) => a[0] - b[0]);
    O.forEach(([, s], i) => { if (i >= PERTO_N && !s.rig.leve) trocaCorpo(s, rigLeve()); }); O.forEach(([, s], i) => { if (i < PERTO_N && s.rig.leve) trocaCorpo(s, rigInv(ASSA[s.sub].cheio)); });
  }
  for (const R0 of A) { for (const p of R0.P) for (const m of p) m.count = 0; R0.q = 0; }
  for (const s of L) if (s.rig.leve && !s.oculto) {
    const R0 = TROPAS[s.sub]; if (!R0) continue; const v = Math.hypot(s.vel.x, s.vel.z); s.fas = (s.fas || 0) + dt * (4.7 + v * (R0.passada || .87)); if (s.an && (s.an.t += dt) >= s.an.d) s.an = null;
    const k = s.an ? (s.an.k === 'lancaD' ? 13 : 10) + Math.min(2, s.an.t / s.an.d * 3 | 0) : s.poseArma === 'arco' ? 11 : v > .6 ? (s.fas / TAU % 1) * 8 | 0 : Math.sin(s.fas * .4) > 0 ? 8 : 9, P = R0.P[k];
    _tM.compose(s.pos, _tQ.setFromAxisAngle(_tY, s.yawV === undefined ? s.yaw : s.yawV), _tE); const f = s.pisca || 0; _tC.setRGB(1 + f * 2.2, 1 + f * .5, 1 + f * .4); const i = P[0].count++; P[0].setMatrixAt(i, _tM); P[0].setColorAt(i, _tC); if (s.escF > 0 && P[1]) { const j = P[1].count++; P[1].setMatrixAt(j, _tM); P[1].setColorAt(j, _tC); }
    _tM.makeTranslation(s.pos.x, s.pos.y > 1 && s.apoiado ? s.pos.y + .04 : .055, s.pos.z); R0.sombra.setMatrixAt(R0.q++, _tM);
  }
  for (const R0 of A) { R0.sombra.count = R0.q; R0.sombra.visible = R0.q > 0; R0.sombra.instanceMatrix.needsUpdate = true; for (const p of R0.P) for (const m of p) { m.visible = m.count > 0; if (m.visible) m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; } }
}
function poeTropa(c, tipos = ['imperio']) { for (const k in TROPAS) if (!tipos.includes(k) && TROPAS[k].g.parent) TROPAS[k].g.parent.remove(TROPAS[k].g); for (const k of tipos) { const t = assaTropa(k); for (const p of t.P) for (const m of p) m.count = 0; t.sombra.count = 0; c.g.add(t.g); } c.anim.push(dt => passoTropa(dt)); }
// quem não está na vez cerca os heróis e espera; no máximo VEZ_N atacam juntos
const VEZ_N = [12, 12, 11, 9]; // por dificuldade
function daVez() { const L = G.sold.filter(s => s.tropa && s.time === 'e' && !s.morto).map(s => [s.alvo ? distXZ(s.pos, s.alvo.pos) : 99, s]).sort((a, b) => a[0] - b[0]); L.forEach(([, s], i) => { s.vez = i < VEZ_N[nivel] ? 1 : 0; }); }
function esperaVez(s, L, v, out) { s.poseArma = s.escF > 0 ? 'guarda' : null; if (L > s.anel + .8) out.copy(v); else if (L < s.anel - 1.6) out.copy(v).multiplyScalar(-.45); else if (Math.sin(G.t * .6 + s.z) > .1) out.set(v.z, 0, -v.x).multiplyScalar(s.lado * .3); }
function marchaTropa(L, t, dur) { // entram correndo pelos portões e param em formação
  for (const s of L) { if (!s.de) { const S = G.cena.sai.filter(o => o[0].z < 6).sort((a, b) => a[0].distanceTo(s.lug) - b[0].distanceTo(s.lug)); s.de = S[0][0].clone().add(v3(rnd(-1.2, 1.2), 0, rnd(-1.2, 1.2))); s.atr = rnd(0, .32); } const k = clamp((t - s.atr) / .62), d = _tP.copy(s.lug).sub(s.de), l = d.length(); s.pos.copy(s.de).addScaledVector(d, k); const an = k > 0 && k < 1; s.vel.copy(d).multiplyScalar(an ? 1 / (.62 * dur) : 0); s.yaw = an && l > .5 ? Math.atan2(d.x, d.z) : 0; }
}
const TROPA_AJ = { cheio: 5, resto: .22, bot: .12 }; // quantos soldados um golpe acerta com força total, quanto sobra para os outros e a força dos aliados
function noMeio(de) { if (de.semMeio > G.t) return 1; if (de.tpT !== G.t) { de.tpT = G.t; de.tpN = 0; } return (++de.tpN > TROPA_AJ.cheio ? TROPA_AJ.resto : 1) * (de === G.ctrl || de.dono === G.ctrl ? 1 : TROPA_AJ.bot); }
