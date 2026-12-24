'use strict';
// ===== Menu: os heróis no terraço, com Nova York inteira atrás =====
let MENU3D = null;
const GRUPO_MENU = [ // [herói, x, z, altura do degrau, giro, pose]
  ['megafire', 0, 1.5, 0, -.12, null, ['fogo']], ['fern', 1.12, 1.15, 0, -.3], ['mira', -1.1, 1.2, 0, .1], ['garraveloz', 2.2, .8, 0, -.42], ['lix', -2.1, .75, 0, .22],
  ['felix', -1.62, -.75, .72, .16], ['peter', -.56, -.8, .72, 0], ['max', .56, -.8, .72, -.1], ['glilda', 1.62, -.8, .72, -.22], ['lang', 2.72, -.85, .72, -.36, 'cruza'], ['hyneon', -2.68, -.85, .72, .3],
  ['viraka', -2.1, -2.5, 1.5, .22, 'cruza'], ['shurick', -1, -2.55, 1.5, .08], ['shadow', .1, -2.6, 1.5, -.06], ['cientista', 1.2, -2.55, 1.5, -.2], ['fraslayer', 2.34, -2.5, 1.5, -.32]
];
const CX_G = 2.4, Y_CID = -36, AV = -40; // centro do grupo, chão da cidade e avenida
function cidadeMenu(c) { // a cidade vista de cima: avenida, quarteirões, letreiros e trânsito
  const k = new Cena(9, 0), g = new THREE.Group(), S = k.S, cal = T('#4d4a4a', .9), asf = T('#1a1b20', .55), br = T('#c9c4b6', .7), am = T('#c89a18', .7), lamp = T('#ffc684', .4, 0, 3), CORES = ['#4c4d53', '#5a5550', '#3c4048', '#66615c', '#6b5148', '#4a4f4b', '#59606b', '#74584a'];
  k.mp = matPredio({ ace: '.5', f: '1.15', rx: '.8', cor2: 'vec3(.62,.8,1.)', brilho: '.55+.45*h21(id+1.7)' });
  k.chao(1500, 1500, T('#26262b', .9)); k.cx(AV, .01, -330, 21, .04, 760, asf); for (const s of [-1, 1]) k.cx(AV + s * 13, 0, -330, 5, .22, 760, cal);
  for (let z = -20; z > -640; z -= 9) for (const x of [-5.2, 0, 5.2]) k.cx(AV + x, .06, z, x ? .22 : .3, .02, x ? 4 : 9, x ? br : am);
  const LX = ['#ff4a7a', '#3ab4ff', '#ffb02e', '#a45cff', '#38e08a', '#fff0d0'];
  for (let q = 0; q < 8; q++) { // quarteirões: cada um termina numa rua que cruza a avenida
    const z0 = -34 - q * 74; k.cx(0, .02, z0 - 66, 900, .04, 12, asf); for (let i = -5; i < 6; i++) for (const o of [4, -4]) k.cx(AV + i * 1.8, .08, z0 - 66 + o * 2.1, .9, .02, 2.6, br);
    for (const s of [-1, 1]) for (let f = 0; f < 7; f++) for (let j = 0; j < 3; j++) {
      const w = 23 + rnd(4), d = 18.6, x = AV + s * (15.6 + w / 2 + f * 29), z = z0 - 10 - j * 19.6, longe = clamp(q / 5), h = q === 0 && s > 0 && !f && !j ? 37 : q === 0 ? rnd(24, 40) + (s < 0 ? rnd(0, 16) : 0) : lerp(36, 62, longe) * rnd(.65, 1.5) * (Math.random() < .13 ? 1.7 : 1);
      if (Math.abs(x - 62) < 26 && q === 4 || Math.abs(x + 92) < 26 && q === 5) continue; // lugar das duas torres famosas
      k.predio(x, z, w, h, d, pick(CORES)); if (!f) { k.cx(x - s * (w / 2 + .3), .2, z, .5, 3.6, 16, p => Math.abs((p.z + 900) % 4 - 2) < 1.6 ? T('#ffd9a0', .3, 0, 1.1) : T('#1d1d22', .6)); k.cx(x - s * (w / 2 + .9), 4, z, 1.8, .5, 15, T(pick(LX), .4, 0, 1.7)); }
      if (h > 78) S.add(esfera(8), T('#ff2a20', .4, 0, 5), { p: [x, h + 3.4, z], s: .55 });
    }
  }
  for (let z = -26; z > -520; z -= 13) for (const s of [-1, 1]) { S.add(cil(6), T('#1c1f22', .5, .6), { p: [AV + s * 11.2, 3, z], s: [.1, 6, .1] }); S.add(esfera(8), lamp, { p: [AV + s * 10.4, 6, z], s: [.5, .2, .32] }); }
  for (let z = -30; z > -260; z -= 9.5) for (const s of [-1, 1]) for (let i = 0; i < 5; i++) S.add(folha(), T(pick(['#2f4a26', '#3c5a2b', '#28401f']), .95), { p: [AV + s * 13.6 + rnd(-.9, .9), 3.6 + rnd(1.8), z + rnd(-.9, .9)], s: rnd(.9, 1.5) });
  // Empire State: degraus de pedra, coroa iluminada e mastro
  { const x = 62, z = -400, b = (y, w, h, d) => k.P.add(geo('cxp', () => 0), T('#7a746c', .37, 0, 0), { p: [x, y + h / 2, z], s: [w, h, d] }), li = T('#fff0c8', .4, 0, 2.2); b(0, 48, 28, 40); b(28, 38, 40, 32); b(68, 30, 84, 26); b(152, 23, 14, 20); for (const [y, w, d] of [[152.4, 30.4, 26.4], [166.4, 23.4, 20.4]]) k.cx(x, y, z, w, 1, d, li); for (let i = -3; i < 4; i++) k.cx(x + i * 2.9, 154, z + 10.2, .5, 11, .3, li); S.add(loft([[0, 7, 7], [8, 5.4, 5.4], [13, 3.4, 3.4], [16, 1.2, 1.2]], { nu: 16, nv: 8 }), T('#ffcf8a', .3, .2, 1.3), { p: [x, 167, z] }); k.cx(x, 182, z, 1, 26, 1, T('#c9ced8', .3, .6)); S.add(esfera(8), T('#ff2a20', .4, 0, 6), { p: [x, 209, z], s: 1 }); }
  // Chrysler: arcos de aço acesos, um dentro do outro
  { const x = -92, z = -470; k.P.add(geo('cxp', () => 0), T('#6e6a68', .61, 0, 0), { p: [x, 62, z], s: [34, 124, 34] }); k.P.add(geo('cxp', () => 0), T('#7d7a78', .3, 0, 0), { p: [x, 138, z], s: [25, 30, 25] }); for (let i = 0; i < 6; i++) { const r = 12.4 - i * 1.9, y = 152 + i * 5.4; S.add(loft([[0, r, r], [4, r * .93, r * .93], [6.6, r * .7, r * .7]], { nu: 20, nv: 5, pow: 5 }), T('#aab0ba', .2, .9), { p: [x, y, z] }); for (let a = -1; a < 2; a++) S.add(cone(3), T('#fff2d0', .3, 0, 3), { p: [x + a * r * .55, y + 2.4, z + r + .1], s: [r * .16, 3.6, .3] }); } S.add(cone(8), T('#c9ced8', .2, .9), { p: [x, 200, z], s: [2.2, 34, 2.2] }); }
  const s = S.malha(k.mat), p = k.P.malha(k.mp); g.add(s, p); k.mat.envMapIntensity = .5; k.mp.envMapIntensity = .8; g.position.y = Y_CID;
  // letreiros
  const pl = (tx, x, y, z, w, h, cor, ry = 0, em = 1.5) => { const o = placa(tx, w, h, { cor, fundo: '#0b0a10', luz: em }); o.position.set(x, y, z); o.rotation.y = ry; g.add(o); return o; };
  // trânsito: faróis vindo, lanternas indo
  const N = 150, gm = new THREE.BoxGeometry(1.8, .62, 4.4), im = new THREE.InstancedMesh(gm, new THREE.MeshStandardMaterial({ roughness: .3, metalness: .4 }), N), gl = new THREE.BoxGeometry(1.7, .34, .2), il = new THREE.InstancedMesh(gl, new THREE.MeshBasicMaterial({ color: 0xffffff }), N * 2), V0 = [], M = new THREE.Matrix4(); const cab = new Molde(); { const vd = T('#0c1016', .12, .3), pn = T('#0a0a0b', .8); cab.add(loft([[0, .84, 1.35], [.3, .78, 1.12], [.56, .7, .84], [.6, .5, .7]], { nu: 20, nv: 5, pow: 5 }), vd, { p: [0, .28, -.15] }); for (const x of [-.86, .86]) for (const z of [-1.35, 1.35]) cab.add(cil(14), pn, { p: [x, -.36, z], s: [.36, .24, .36], r: [0, 0, Math.PI / 2] }); }
  const ic = new THREE.InstancedMesh(cab.malha(k.mat).geometry, k.mat, N); im.frustumCulled = il.frustumCulled = ic.frustumCulled = false;
  for (let i = 0; i < N; i++) { const vem = i % 2; V0.push({ x: AV + (vem ? -1 : 1) * (i % 4 < 2 ? 2.6 : 7.7), z: -20 - rnd(600), v: rnd(9, 15) * (vem ? 1 : -1) }); im.setColorAt(i, C(i % 3 ? pick(['#22242a', '#5a5d66', '#8a1c1c', '#c9ccd0', '#1e3154']) : '#e0a413')); il.setColorAt(i * 2, C('#fff0cc').clone().multiplyScalar(4)); il.setColorAt(i * 2 + 1, C('#ff2214').clone().multiplyScalar(3.4)); }
  const anda = dt => { V0.forEach((o, i) => { o.z += o.v * dt; if (o.z > -10) o.z -= 610; if (o.z < -620) o.z += 610; M.makeTranslation(o.x, .85, o.z); im.setMatrixAt(i, M); ic.setMatrixAt(i, M); const f = Math.sign(o.v) * 2.2; M.makeTranslation(o.x, .8, o.z + f); il.setMatrixAt(i * 2, M); M.makeTranslation(o.x, .9, o.z - f); il.setMatrixAt(i * 2 + 1, M); }); im.instanceMatrix.needsUpdate = ic.instanceMatrix.needsUpdate = il.instanceMatrix.needsUpdate = true; }; anda(0);
  // viaduto que passa atrás do terraço, na altura dos olhos
  const via = new THREE.Group(); via.add(im, ic, il); via.rotation.y = Math.PI / 2; via.position.set(315, -Y_CID - .3, -62); g.add(via);
  { const m = new Molde(), y = -Y_CID - .3; m.add(caixa(), asf, { p: [0, y - .4, -22], s: [620, .8, 21] }); for (const z of [-11.6, -32.4]) m.add(caixa(), cal, { p: [0, y + .2, z], s: [620, .6, .3] }); for (let x = -300; x < 300; x += 26) { m.add(caixa(), cal, { p: [x, y / 2 - .4, -22], s: [2.4, y, 3] }); m.add(cil(6), T('#1c1f22', .5, .6), { p: [x, y + 3.2, -32], s: [.1, 6.4, .1] }); m.add(esfera(8), lamp, { p: [x, y + 6.4, -31], s: [.34, .16, .6] }); } g.add(m.malha(k.mat)); } c.anim.push(dt => anda(dt));
  c.anim.push((dt, t) => { k.mat.userData.t.value = k.mp.userData.t.value = t; }); c.g.add(g); return { pl, k };
}
function terraco(c) { // o telhado onde a equipe está
  const cc = T('#6b6763', .88), es = T('#3a3b40', .6, .3), ti = T('#7a4434', .92), fe = T('#22252a', .45, .7), li = T('#ffb45a', .4, 0, 2.6), X = CX_G;
  c.chao(60, 14, T('#3b3b40', .8)); c.cx(0, -.3, 16, 60, .3, 18.02, T('#3b3b40', .8)); c.cx(0, 0, -6.8, 60, .2, .5, cc); for (let i = 0; i < 40; i++) c.cx(-29 + i * 1.5, .2, -6.8, .06, .95, .06, fe); for (const y of [.5, .8, 1.12]) c.cx(0, y, -6.8, 60, .04, .05, fe);
  // degraus: caixa da escada e casa de máquinas
  c.cx(X, 0, -1.05, 7, .7, 1.7, cc); c.cx(X, .62, -.2, 7.1, .12, .12, li); c.cx(X, 0, -3, 6.4, 1.48, 2.1, ti); c.cx(X, 1.4, -1.98, 6.5, .1, .1, li); c.cx(X, 1.42, -3, 6.6, .08, 2.3, cc);
  c.cx(X + .4, 0, -6.2, 4.6, 2.5, 2.6, T('#4a4644', .9)); c.cx(X + .4, 2.5, -6.2, 5, .22, 3, cc); c.cx(X + .4, 2.54, -4.68, 5, .1, .08, T('#a050ff', .4, 0, 3));
  // caixa d'água de madeira
  { const x = -9.6, z = -9.5; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) c.cx(x + a * 1.05, -2, z + b * 1.05, .16, 4.7, .16, fe); for (const y of [.2, 1.5]) { c.cx(x, y, z + 1.05, 2.3, .1, .1, fe); c.cx(x, y, z - 1.05, 2.3, .1, .1, fe); } c.cx(x, 2.6, z, 3, .16, 3, fe); c.S.add(cil(30), p => Math.abs((Math.atan2(p.x - x, p.z - z) * 9 + 90) % 1 - .5) > .42 ? T('#33231a', .95) : T('#6e4b34', .9), { p: [x, 4.1, z], s: [1.55, 2.9, 1.55] }); for (const y of [3, 4, 5]) c.S.add(toro(.03, 30), fe, { p: [x, y, z], s: 1.57, r: [Math.PI / 2, 0, 0] }); c.S.add(cone(30), T('#2b2d33', .6, .4), { p: [x, 6.2, z], s: [1.75, 1.3, 1.75] }); }
  // ar-condicionado, dutos, respiros e antenas
  for (const [x, z, w] of [[-3.3, -4.6, 1.7], [-6.6, -4.4, 2.2], [8.6, -4.4, 2.2]]) { c.cx(x, .12, z, w, 1.05, 1.2, es); for (let i = 0; i < 6; i++) c.cx(x, .3 + i * .13, z + .61, w * .84, .05, .04, fe); c.S.add(toro(.08, 22), fe, { p: [x, 1.2, z], s: .42, r: [Math.PI / 2, 0, 0] }); c.S.add(cil(20), T('#101114', .7), { p: [x, 1.18, z], s: [.4, .05, .4] }); }
  for (const x of [-5.4, -1.6, 7.2]) { c.S.add(cil(14), T('#8b9097', .35, .8), { p: [x, .55, -5.4], s: [.16, 1.1, .16] }); c.S.add(cone(14), T('#8b9097', .35, .8), { p: [x, 1.22, -5.4], s: [.3, .24, .3] }); } c.S.add(cil(10), T('#8b9097', .35, .8), { p: [-6, .2, -3.4], s: [.09, 9, .09], r: [0, 0, Math.PI / 2] });
  c.cx(8.4, 0, -6, .1, 7, .1, fe); for (let i = 0; i < 5; i++) c.cx(8.4, 3.6 + i * .7, -6, 1.7 - i * .24, .05, .05, fe);
  // varal de lâmpadas
  for (const x of [-7.4, 7.6]) c.cx(x, 0, -3.6, .1, 6.6, .1, fe); for (let i = 0; i <= 26; i++) { const t = i / 26, x = lerp(-7.4, 7.6, t), y = 6.55 - Math.sin(t * Math.PI) * .75 - Math.abs(Math.sin(t * Math.PI * 2)) * .0; if (i < 26) c.cx(x + .29, y, -3.6, .6, .018, .018, fe, [0, 0, Math.cos(t * Math.PI) * -.16]); c.S.add(esfera(9), T('#ffd08a', .3, 0, 3.4), { p: [x, y - .12, -3.6], s: [.065, .085, .065] }); }
}
function telaoHerois(g, x, y, z, w, h) { // telão de LED que mostra um herói de cada vez
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 288; const q = cv.getContext('2d'), tx = new THREE.CanvasTexture(cv); tx.encoding = THREE.sRGBEncoding; tx.anisotropy = 4;
  const L = [...ORDEM, 'clock', 'reverso', 'lightblade'].filter(i => J.rostos[i]); let n = -1; const des = () => { n = (n + 1) % L.length; const id = L[n], gr = q.createLinearGradient(0, 0, 512, 288); gr.addColorStop(0, '#12141d'); gr.addColorStop(1, H[id].cor); q.fillStyle = gr; q.fillRect(0, 0, 512, 288); q.drawImage(J.rostos[id], 0, 0, 200, 200, 0, 0, 288, 288); q.fillStyle = gr; q.globalAlpha = .28; q.fillRect(0, 0, 288, 288); q.globalAlpha = 1; q.fillStyle = '#fff'; q.textBaseline = 'middle'; let f = 62; const nm = H[id].nome.toUpperCase().split(' '); q.font = `800 ${f}px "Barlow Condensed", Arial, sans-serif`; while (Math.max(...nm.map(a => q.measureText(a).width)) > 200) q.font = `800 ${--f}px "Barlow Condensed", Arial, sans-serif`; nm.forEach((a, i) => q.fillText(a, 300, 144 + (i - (nm.length - 1) / 2) * f)); q.fillStyle = 'rgba(0,0,0,.2)'; for (let i = 0; i < 288; i += 4) q.fillRect(0, i, 512, 1.4); tx.needsUpdate = true; };
  des(); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tx, color: new THREE.Color(1.25, 1.25, 1.25) })); m.position.set(x, y, z); g.add(m); let t = 0; J.telao = { L, get id() { return L[n]; } }; return dt => { t += dt; if (t >= 5) { t -= 5; des(); } };
}
function montaCidade() {
  const s = new THREE.Scene(); s.userData.menu = 1; cena = s; const c = new Cena(0, .8), { pl, k } = cidadeMenu(c); terraco(c);
  // prédio da esquerda com o telão, e letreiros de néon
  const lx = -12.6, lz = -46, g = c.g; const bx = new Molde(); bx.add(caixa(), T('#0d0d11', .5, .4), { p: [lx, 8.4, lz - .5], s: [12.8, 7.6, .8] }); for (const a of [-5, 0, 5]) bx.add(caixa(), T('#22252a', .5, .6), { p: [lx + a, 3, lz - 1], s: [.4, 5, .4] }); g.add(bx.malha(k.mat)); c.anim.push(telaoHerois(g, lx, 8.4, lz, 12.2, 6.9));
  const luz = (tx, x, y, z, w, h, cor, ry) => { const o = pl(tx, x, y - Y_CID, z, w, h, cor, ry); return o; }; const n1 = luz('HOTEL', 19, 7, -58, 11, 3, '#ff5a8a'), n2 = luz('TEATRO', -25.2, -10, -60, 11, 3, '#ffd04a', -1.1); luz('PIZZA', -54.6, -14, -80, 9, 3, '#5affa0', 1.1); luz('CINEMA', 50, 8, -96, 17, 4.4, '#5ac8ff'); luz('24 HORAS', -54.6, -20, -110, 9, 2.6, '#ff8a3a', 1.1);
  c.anim.push((dt, t) => { n1.material.emissiveIntensity = Math.sin(t * 19) * Math.sin(t * 2.3) > .8 ? .4 : 1.6; });
  c.fim({ ceu: ['#1b3f96', '#c8705c', .1, 0, [-.32, .02, -1]], env: .7 }); s.add(g); s.fog = new THREE.Fog(C('#7a5470'), 90, 820);
  // helicóptero
  { const m = new Molde(), q = T('#1a1c22', .4, .5); m.add(esfera(14), q, { s: [.8, .8, 1.7] }); m.add(caixa(), q, { p: [0, .2, -2.6], s: [.2, .24, 3.4] }); m.add(caixa(), q, { p: [0, .6, -4.2], s: [.08, 1, .6] }); m.add(esfera(8), T('#fff4d8', .3, 0, 5), { p: [0, -.5, 1.4], s: .24 }); const h = m.malha(k.mat), r = new THREE.Mesh(new THREE.BoxGeometry(8, .05, .24), new THREE.MeshBasicMaterial({ color: 0x15161a })), pi = new THREE.Mesh(new THREE.SphereGeometry(.24, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(6, .4, .3) })); r.position.y = 1; pi.position.set(0, -.7, -2); h.add(r, pi); g.add(h); c.anim.push((dt, t) => { const a = t * .07 + 2.4; h.position.set(Math.cos(a) * 62 - 14, 25 + Math.sin(t * .5) * 1.4, -150 + Math.sin(a) * 34); h.rotation.set(.1, Math.atan2(-Math.sin(a) * 62, Math.cos(a) * 34), 0); r.rotation.y += dt * 24; pi.visible = t % 1.2 < .18; }); }
  const e = new THREE.Scene(); e.add(new THREE.Mesh(new THREE.SphereGeometry(30, 24, 14), c.ceuM.material)); for (const [x, y, z, w, h, co, f] of [[7, 6, 7, 5, 5, '#ffe2c0', 5], [-9, 5, 2, 3, 8, '#8fb4ff', 3], [0, 6, -10, 14, 2, '#ff9a5a', 4]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: C(co).clone().multiplyScalar(f), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 1, 0); e.add(m); } s.environment = pmrem.fromScene(e, .03).texture;
  luzes(['#ffe8d2', 1.9, [6, 9, 9]], ['#93a0d8', '#3a2620', .5], 9); sol.target.position.set(CX_G, 0, -1); sol.position.add(sol.target.position); s.add(sol.target);
  for (const [x, y, z, co, f] of [[-3.4, 5.4, -7, '#a878ff', 6], [8, 5, -6.4, '#ff8a3a', 8]]) { const r = new THREE.SpotLight(C(co), f, 20, .8, .6); r.position.set(x, y, z); r.target.position.set(CX_G, 1.4, 0); s.add(r, r.target); }
  const L = GRUPO_MENU.map(a => [...a]); if (revLivre()) L.push(['reverso', 1.85, -5.3, 2.72, -.2, 'cruza']); if (clkLivre()) L.push(['clock', -1.05, -5.3, 2.72, .12]); if (lbLivre()) L.push(['lightblade', 3.2, -5.2, 2.72, -.3]); const d = DET;
  const us = L.map(([id, x, z, y, yaw, pose, a], i) => { DET = i < 5 ? .6 : .42; const u = { pos: v3(CX_G + x, y, z), vel: v3(), yaw, st: {}, rig: MODELO[id](...(a || [])), apoiado: true, poseArma: pose || null }; u.rig.g.position.copy(u.pos); u.rig.g.rotation.y = yaw; s.add(u.rig.g); for (let q = 0; q < 12 + i; q++) anima(u, .06); return u; }); DET = .5;
  { const u = { pos: v3(CX_G + .4, 2.72, -5.6), vel: v3(), yaw: -.05, st: {}, rig: MODELO.void(true), apoiado: true }; u.rig.g.position.copy(u.pos); u.rig.g.rotation.y = u.yaw; s.add(u.rig.g); for (let q = 0; q < 30; q++) anima(u, .03); us.push(u); } DET = d;
  return { s, c, us, sol, hemi, luz: J.luzCam, n: L.length };
}
function abreCidade() { // a cena é guardada: voltar ao menu não monta a cidade de novo
  limpaCena(); const q = GRUPO_MENU.length + (revLivre() ? 1 : 0) + (clkLivre() ? 1 : 0) + (lbLivre() ? 1 : 0); if (MENU3D && MENU3D.n !== q) MENU3D = null;
  if (!MENU3D) MENU3D = montaCidade(); const m = MENU3D; cena = m.s; G.cenaR = cena; G.cena = m.c; sol = m.sol; hemi = m.hemi; J.luzCam = m.luz; G.us = []; palco = { us: [] }; m.fx = [...cena.children]; FX.itens = []; FX.iniciar(cena); for (const l of [...FX.luzes.map(q => q.l), m.luz]) l.visible = false; // apagadas ainda pesariam em cada ponto da tela
  m.fx = cena.children.filter(o => !m.fx.includes(o)); montaComp(); final.uniforms.ex.value = 1; bloom.strength = .42;
}
function guardaMenu() { for (const o of MENU3D.fx) { cena.remove(o); if (o.geometry && !Object.values(GEO).includes(o.geometry)) o.geometry.dispose(); if (o.material) o.material.dispose(); } MENU3D.fx = []; }
function cameraMenu(dt) {
  const m = MENU3D; if (!m) return; m.c.passo(dt); m.f = (m.f || 0) + 1; m.us.forEach((u, i) => { if ((i + m.f) % 2) anima(u, dt * 2); }); R.shadowMap.autoUpdate = false; if (m.f < 4 || m.f % 10 === 0) R.shadowMap.needsUpdate = true; if (Math.random() < dt * 7) FX.emite(FX.fumo, v3(pick([-5.4, -1.6]), 1.3, -5.4), rnd(-.1, .3), rnd(.6, 1), 0, C('#b8a6ac'), .6, 2.2, { ar: .3, cresce: 1.6, a: .16 });
  const w = innerWidth, h = innerHeight, b = Math.sin(J.tm * .15) * .35, L = w > h; if (L) { const f = 34, k = Math.tan(f * Math.PI / 360) * w / h, d = clamp(5.8 / k, 10, 15.5), x = CX_G - d * k * .46; cam.position.set(x + b, 2.9, d); cam.lookAt(x + b * .4, 2.15, 0); fov(f); } else { const f = clamp(2 * Math.atan(3.25 / (9.8 * w / h)) * 180 / Math.PI, 40, 74); cam.position.set(CX_G + b, 2.5, 9.8); cam.lookAt(CX_G + b * .4, .45 - (f - 40) * .03, 0); fov(f); }
}
