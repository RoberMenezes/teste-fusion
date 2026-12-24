'use strict';
// ===== DLC 2 "Ameaça Criogênica": as três fases, as cenas e o menu =====
// ----- progresso -----
const salvoG = () => { try { return JSON.parse(localStorage.getItem('testefusion_dlc2')) || {}; } catch (e) { return {}; } };
const vezesG = () => Math.max(0, Math.floor(+salvoG().z || 0)), geloLivre = () => TODAS || vezesDlc() >= 1 || vezesG() >= 1 || !!salvoG().f, lbLivre = () => vezesG() >= 1;
const gravaG = (f, z = vezesG()) => { try { localStorage.setItem('testefusion_dlc2', JSON.stringify({ e: J.eq, f, z })); } catch (e) { } };
const GUARD_P = 100, GUARD_T = 200, TRICE_N = 300, AZG = '#7fdcff';
const herG = id => G.her.find(h => h.id === id), falaG = (L, ch) => Falas.seq(L.filter(([id]) => id === 'gelc' || id === 'gelcrex' || emPe(id)), ch);
const outroG = (...f) => (G.her.find(h => !h.caido && h !== G.ctrl && !f.includes(h.id)) || G.her[0]).id;
// ----- montagem -----
function montaGelo(c, sombra, tipos, comLuz) {
  zeraG(); limpaCena(); cena = new THREE.Scene(); G.cenaR = cena; G.fase = 4; G.cena = c; cena.add(c.g); const e = new THREE.Scene(); e.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 20), c.ceuM.material)); const ch = new THREE.Mesh(new THREE.CircleGeometry(40, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: C('#5d8296') })); ch.position.y = -4; e.add(ch); cena.environment = pmrem.fromScene(e, .03).texture; cena.fog = new THREE.Fog(C(c.nevoa[0]), c.nevoa[1], c.nevoa[2]); luzes(c.sol, c.amb, sombra); cena.add(sol.target); FX.iniciar(cena); G.vil = fantasma(); G.nSold = 0; montaComp(); bloom.strength = .32; final.uniforms.ex.value = 1; document.body.classList.add('dlc', 'gelo');
  const eq = J.eq.filter(i => i !== 'lightblade'); for (const id of [...eq, ...(comLuz ? ['lightblade'] : [])]) G.her.push(novoHeroi(id, v3(), Math.PI));
  for (const [k, q] of tipos) { const L = []; for (let i = q - (RESERVA[k] || []).length; i > 0; i--) L.push(rigInv(k)); L.forEach(solta); }
  G.aoVencer = () => { }; G.aoMetade = null; G.aoCair = u => { Som.toca('aviso'); if (u && u.hold) { const h = u.hold; if (h.k === 'q' && u.escB) h.h.usa(u, 0); u.hold = null; } if (!vivos().length) depois(1.2, perdeuGelo); };
}
function perdeuGelo() {
  if (J.modo !== 'luta' || vivos().length || !G.dlc) return; guardaClk(); const D = G.dlc, v = D.vl ? D.vl.vida / D.vl.max : 0; G.ativo = false;
  telaFim('A equipe caiu', D.f === 1 ? `Vocês voltam em: ${TPARTES[D.i].nome}. Levante quem cair e saia das marcas no chão.` : 'Vocês voltam para o salão do trono com o progresso guardado. Levante quem cair e saia das marcas no chão.', `<div><b>${D.f === 3 ? 'Mini tricerátops derrotados' : 'Guardiões derrotados'}</b><span>${D.mortos} de ${D.total}</span></div>${D.vl ? `<div><b>Vida do Gelc</b><span>${Math.ceil(v * 100)}% restante</span></div>` : ''}`,
    [['Tentar de novo', () => espera(() => { Falas.limpa(true); const o = { mortos: D.mortos, vida: Math.ceil(v * 4) / 4 }; if (D.f === 1) { montaG1(D.i); comecaG1(D.i); } else if (D.f === 2) { montaG2(); comecaG2(o); } else { montaG3(); comecaG3(o); } })], ['Voltar ao menu', menu]]);
}
// ===== Fase 1: o templo, cinco hordas de 100 =====
const aquece = () => { camera(.1); comp.render(); }; // prepara os materiais enquanto a tela de carregar está visível
function montaG1(i = 0) { montaGelo(cenaTemplo(), 19, [['guardiao0', 9], ['guardiao1', 6]], false); poeTropa(G.cena, ['guardiao0', 'guardiao1']); const c = G.cena; focaSol(0, 76); arrumaG1(i); for (let k = 0; k < i; k++) abrePorta(k, false); const l = c.preso = novoU({ id: 'lightblade', tipo: 'ator2', time: 'n', pos: JAULA.clone().setY(.3), yaw: 0, yawV: 0, fixo: true }); poeRig(l, MODELO.lightblade()); l.poseArma = 'joelho'; visual(l, .05); aquece(); }
function arrumaG1(i) { const p = TPARTES[i]; G.her.forEach((h, k) => { const m = (G.her.length - 1) / 2; h.pos.set((k - m) * 1.8, h.prancha ? .4 : 0, p.z0 - 4.2 + Math.abs(k - m) * .5); h.yaw = h.yawV = Math.PI; }); }
function formaGuard(i) { // cem guardiões em formação
  const p = TPARTES[i], ob = G.cena.obst, S = [], w = Math.min(p.w - 1.7, 9.6), n = Math.floor(w / 1.24), livre = (x, z) => !ob.some(o => o.h > .5 && (o.r ? Math.hypot(x - o.x, z - o.z) - o.r : Math.hypot(Math.max(0, Math.abs(x - o.x) - o.hx), Math.max(0, Math.abs(z - o.z) - o.hz))) < .75); let q = 0;
  for (let z = p.z0 - 14.5; S.length < GUARD_P && z > p.z1 + 1.4; z -= 1.24, q++) for (let k = -n; k <= n && S.length < GUARD_P; k++) { const x = k * 1.24; if (livre(x, z)) S.push(novoGuard(v3(x + rnd(-.1, .1), 0, z + rnd(-.1, .1)), q % 3 === 2)); }
  while (S.length < GUARD_P) S.push(novoGuard(v3(rnd(-w, w), 0, rnd(p.z1 + 2, p.z0 - 14)), Math.random() < .3)); for (const s of S) { s.espera = 1; s.time = 'n'; s.passoP = () => { }; }
}
function novoGuard(q, arco) { const s = novoTropa(q, arco ? 'guardiao1' : 'guardiao0'); s.aoMorrer = quebraG(s); return s; }
const FALAS_G = [
  () => falaG([[outroG('shadow'), 'Cem guardiões na porta. Isso é que é recepção!']], 'g0'),
  () => falaG([[outroG(), 'Cuidado com os arqueiros lá do fundo!']], 'g1'),
  () => falaG([[outroG(), 'Essas estátuas... são todas de dinossauros.']], 'g2'),
  () => falaG([['shadow', 'As celas! Ele tem que estar perto.'], [emPe('shadow') ? '' : outroG(), 'Celas de gelo. O Light Blade deve estar perto!']], 'g3'),
  () => Falas.seq([['lightblade', 'Aqui! Eu estou aqui!'], [emPe('shadow') ? 'shadow' : outroG(), 'Aguenta firme, Light Blade!']], 'g4')
];
function comecaG1(i = 0) { G.dlc = { n: 2, f: 1, i, est: 'luta' }; G.passoX = passoG1; Som.musica('luta'); arrumaG1(i); entraLuta(J.eq[J.eq.length - 1]); comecaHorda(i); }
function comecaHorda(i) {
  const D = G.dlc, c = G.cena, p = TPARTES[i]; if (i) abrePorta(i - 1, false); if (!G.sold.some(s => s.espera && !s.morto)) formaGuard(i); for (const s of G.sold) if (s.espera) { s.espera = 0; s.time = 'e'; s.passoP = passoInv; }
  Object.assign(D, { i, est: 'luta', mortos: 0, total: GUARD_P, txt: '', vz: 0, dup: rnd(14, 20) }); G.dif = [.42, .42, .44, .44, .47][i] * [1, 1, .8, .62][nivel]; focaSol(0, (p.z0 + p.z1) / 2); const m = (p.z0 + p.z1) / 2; c.l1.position.z = m + 8; c.l2.position.z = m - 9;
  G.her.forEach((h, k) => { if (h.pos.z > p.z0 - 1.1) { h.pos.set(((k % 5) - 2) * 1.1, h.prancha ? .4 : 0, p.z0 - 2 - (k % 3) * .9); h.vel.set(0, 0, 0); h.dash = null; if (h !== G.ctrl) neve(centro(h), .6, 16); } });
  G.vil.nome = `Horda ${i + 1} de 5`; G.vil.max = D.total; $('#vNome').textContent = G.vil.nome; G.aviso = { t: 3, x: `${p.nome}: ${GUARD_P} guardiões de uma vez!` }; Som.toca('aviso'); depois(1.4, FALAS_G[i]);
}
function passoG1(dt) {
  const D = G.dlc; if (!D || D.f !== 1) return; const p = TPARTES[D.i], mn = D.est === 'porta' ? (TPARTES[D.i + 1] || p).z1 : p.z1; for (const u of G.us) if (!u.morto && u.tipo !== 'ator2') u.pos.z = clamp(u.pos.z, mn + .9, p.z0 - .5);
  if (!G.ativo) return; const v = contaE(); D.mortos = D.total - v; const al = alvoPerto(); if (al) G.vil.pos.copy(al.pos); else G.vil.pos.set(0, 0, p.z1);
  if (D.est === 'luta') { if ((D.vz -= dt) <= 0) { D.vz = .4; daVez(); } G.vil.vida = v; const tx = `${p.nome}: ${D.mortos} de ${D.total}`; if (tx !== D.txt) { D.txt = tx; $('#vTit').textContent = tx; } if (!v) livreHorda(); }
  else if (D.est === 'porta') { G.vil.vida = 0; if (Math.random() < dt * 12) neve(v3(rnd(-2.2, 2.2), rnd(.2, 5), p.z1), .1, 1); if (G.ctrl && !G.ctrl.caido && G.ctrl.pos.z < p.z1 - 1.8) comecaHorda(D.i + 1); }
  else if (D.est === 'fim' && (D.esp -= dt) <= 0) { D.est = 'cine'; fimG1(); }
}
function livreHorda() { const D = G.dlc; levantaTodos(.6); if (D.i === 4) { D.est = 'fim'; D.esp = 2; G.camLenta = 1.2; Som.musica(null); return; } D.est = 'porta'; formaGuard(D.i + 1); abrePorta(D.i, true); G.aviso = { t: 4, x: 'O portão abriu! Siga em frente.' }; $('#vTit').textContent = 'Passe pelo portão'; }
// ----- trocar de lugar no meio da cena: o porto, Nova York, o planeta -----
const MG = { base: null, L: [] };
function vaiMundo(m) { const p = comp.passes[0]; if (!MG.base) MG.base = { c: G.cena, s: p.scene }; p.scene = m ? m.s : MG.base.s; G.cena = m ? m.c || { passo() { }, obst: [], lim: [50, 50] } : MG.base.c; if (!m) MG.base = null; final.uniforms.ex.value = 1; }
function novoMundo(f) { const m = f(); MG.L.push(m); m.s.updateMatrixWorld(true); R.compile(m.s, cam); return m; }
function largaMundos() { if (MG.base) vaiMundo(null); for (const m of MG.L) { m.s.traverse(o => { if (o.geometry && !Object.values(GEO).includes(o.geometry)) o.geometry.dispose(); }); if (m.s.environment) m.s.environment.dispose(); } MG.L = []; }
const segt = (t, a, b) => suave(clamp((t - a) / (b - a)));
// a onda de gelo (ou o degelo, com volta = 1) passando pelos três lugares
function planosMundo(L, volta) {
  const po = novoMundo(mundoPorto), ru = novoMundo(mundoRua), te = novoMundo(mundoTerra), k = t => volta ? 1 - t : t, som = () => { Som.toca('gelo', volta ? 1 : 2.4); if (!volta) Som.toca('trovao', .8); };
  const ons = [{ d: 5, fov: 46, ini() { vaiMundo(po); GZ.o.value.set(-60, 0, 150); som(); }, cam(t) { GZ.r.value = segt(k(t), .06, .96) * 300; po.passo(); const q = suave(t); olha(v3(lerp(34, 26, q), lerp(5, 9, q), lerp(118, 104, q)), v3(0, lerp(16, 25, q), 0)); } },
    { d: 3.4, fov: 50, ini() { vaiMundo(po); GZ.o.value.set(-60, -6, 90); som(); }, cam(t) { GZ.r.value = segt(k(t), .02, .95) * 150; po.passo(); olha(v3(lerp(-18, 2, t), 5.2, lerp(92, 88, t)), v3(lerp(-2, 14, t), 2, 60)); } },
    { d: 4.6, fov: 54, ini() { vaiMundo(ru); GZ.o.value.set(0, 0, -62); som(); }, cam(t) { GZ.r.value = segt(k(t), .05, .95) * 118; ru.passo(); olha(v3(lerp(2.4, .8, t), lerp(2, 3.4, t), lerp(26, 20, t)), v3(0, 9, -30)); } },
    { d: 5.4, fov: 40, ini() { vaiMundo(te); }, cam(t) { te.k.value = segt(k(t), .08, .92); te.passo(); olha(v3(lerp(-7, 4, t), 3, lerp(31, 35, t)), v3(0, 0, 0)); }, sai() { vaiMundo(null); } }];
  if (volta) ons.reverse(); const fim = ons[3]; if (volta) { delete ons[0].sai; fim.sai = () => vaiMundo(null); } L.push(...ons);
}
// ----- abertura: 66 milhões de anos atrás -----
function abreG1(depoisDe) {
  const m = novoMundo(mundoPassado), u = m.u, L = [], eq = G.her, sh = herG('shadow'), c = G.cena; G.ctrl = null; GZ.r.value = 0; u.rig.g.traverse(o => { if (o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach(gela); }); let vivo = 1; m.c.anim.push(dt => { if (vivo) anima(u, dt); }); m.met.position.set(-140, 150, -330);
  const cabR = v3(), acha = () => { u.rig.g.updateMatrixWorld(true); return u.rig.J.cab.getWorldPosition(cabR); };
  L.push({ d: 5, fov: 44, ini() { vaiMundo(m); Som.toca('pesado', .6); }, cam(t) { u.vel.set(0, 0, t < .7 ? 2 : 0); if (t < .7) u.pos.z = -10 + t * 9; u.rig.g.position.copy(u.pos); olha(v3(lerp(7.5, 6, t), lerp(1.2, 2.2, t), lerp(7, 5.4, t)), v3(0, 3, u.pos.z)); } });
  L.push({ d: 3.8, fov: 52, ini() { u.vel.set(0, 0, 0); u.an = null; Som.toca('trovao', 1.2); }, cam(t) { m.met.position.set(lerp(-150, 40, t), lerp(170, 26, t * t), -300); m.met.rotation.z = -.9; if (t > .3 && !this.k) { this.k = 1; anda(u, 'ruge', 2.4); Som.toca('ruge', 1.2); } olha(v3(4, 1.6, 6.4), v3(lerp(-6, 2, t), lerp(17, 7, t), -30)); }, sai() { m.met.visible = false; G.clarao = { c: '#ffffff', t: 2 }; Som.toca('expl', 2); Som.toca('trovao', 1.6); treme(1); } });
  L.push({ d: 4.4, fov: 42, ini() { GZ.o.value.set(-46, 0, -46); Som.toca('gelo', 2.4); u.pos.set(0, 0, -4); u.rig.g.position.copy(u.pos); anda(u, 'ruge', 3.4); }, cam(t) { GZ.r.value = segt(t, .02, .7) * 95; if (t > .62) vivo = 0; olha(v3(lerp(10.4, 9.2, t), lerp(1.6, 2.6, t), lerp(9.4, 8, t)), v3(0, 4.3, -4)); } });
  let ho = 0; const hoje = { d: 2.6, cam(t) { if (!ho) { ho = 1; const e = $('#preta'); e.textContent = 'Hoje'; e.style.opacity = ''; e.style.transition = ''; e.hidden = false; e.classList.remove('tx'); void e.offsetWidth; e.classList.add('tx'); } }, sai() { const e = $('#preta'); e.hidden = true; e.textContent = ''; e.classList.remove('tx'); } }; L.push(hoje);
  L.push({ d: 5, fov: 30, ini() { G.clarao = { c: '#8a4cff', t: 1.6 }; Som.toca('trovao', .5); GZ.o.value.copy(acha()).y += 60; }, cam(t) { const h = acha(); GZ.r.value = lerp(140, 40, segt(t, .3, .95)); if (t > .45 && !this.k) { this.k = 1; vivo = 1; u.an = null; Som.toca('gelo', 2); treme(.3); } if (t > .72 && !this.r) { this.r = 1; anda(u, 'ruge', 2.6); Som.toca('ruge', 1.8); treme(.6); } const f = v3(Math.sin(.5), 0, Math.cos(.5)), s = v3(f.z, 0, -f.x), a = h.clone().addScaledVector(f, lerp(2, 4.6, segt(t, .5, 1))).addScaledVector(s, lerp(2.2, 2.6, t)); a.y += .3; olha(a, h.clone().addScaledVector(f, .7)); }, sai() { vaiMundo(null); GZ.r.value = 0; } });
  L.push({ d: 4.6, fov: 52, ini() { G.clarao = null; arrumaG1(0); eq.forEach((h, i) => { h.pos.z += 3; }); formaGuard(0); G.sold.forEach(s => { s.oculto = 1; if (s.rig) s.rig.g.visible = false; }); }, cam(t) { const k = suave(t); eq.forEach(h => { h.vel.set(0, 0, -2); h.pos.z -= .018; }); olha(v3(lerp(-6, -2, k), lerp(8, 2.6, k), lerp(103, 97.5, k)), v3(0, lerp(9, 5, k), 60)); }, sai() { eq.forEach(h => h.vel.set(0, 0, 0)); } });
  const a0 = sh || eq[0], a1 = eq.find(h => h !== a0); L.push(fala(a0, a0.id, sh ? 'O Light Blade é meu amigo. E ele está preso aí dentro.' : 'O Shadow Blade avisou: o Light Blade está preso aí dentro.')); L.push(fala(a1, a1.id, 'Então vamos buscar ele. Mas que frio!'));
  L.push({ d: 4, fov: 50, ini() { G.sold.forEach(s => { s.oculto = 0; if (s.rig) s.rig.g.visible = true; }); Som.toca('gelo', 1.6); Som.toca('ultimate', .6); }, cam(t) { passoTropa(.016); if (Math.random() < .5) neve(v3(rnd(-8, 8), .3, rnd(62, 78)), 1, 4, 2); olha(v3(lerp(5, 2.5, t), lerp(1.2, 2.4, t), lerp(86, 84, t)), v3(0, 1.6, 72)); } });
  cine(L, () => { $('#preta').hidden = true; $('#preta').classList.remove('tx'); largaMundos(); GZ.r.value = 0; G.sold.forEach(s => { s.oculto = 0; if (s.rig) s.rig.g.visible = true; }); depoisDe(); });
}
function iniciaG1() { espera(() => { $('#menu').hidden = $('#selecao').hidden = true; Falas.limpa(true); Conv.usadas.clear(); Conv.t = 14; montaG1(0); Som.musica(null); if (J.semCine) return comecaG1(0); abreG1(() => comecaG1(0)); }); }
function fimG1() { // a jaula quebra
  J.vitoria = true; const est = linhasD(); limpaLuta(); gravaG(1); const c = G.cena, lb = c.preso, sh = herG('shadow'), eq = G.her, L = []; G.ctrl = null; eq.forEach((h, k) => { const m = (eq.length - 1) / 2; h.pos.set((k - m) * 1.7, h.prancha ? .4 : 0, JAULA.z + 6 + Math.abs(k - m) * .5); h.yaw = h.yawV = Math.PI; });
  const q = sh || eq[0]; q.pos.set(0, 0, JAULA.z + 5); eq.filter(h => h !== q).forEach((h, k) => { h.pos.x = (k - 1) * 2.4 || .01; if (Math.abs(h.pos.x) < 1) h.pos.set(3.6, h.pos.y, JAULA.z + 7.4); }); const solta1 = () => { if (!c.jaula.visible) return; c.jaula.visible = false; const i = c.obst.indexOf(c.jaulaO); if (i >= 0) c.obst.splice(i, 1); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; estilhaca(v3(JAULA.x + Math.sin(a) * 2.2, 1 + i % 3, JAULA.z + Math.cos(a) * 2.2), 9, 1.8); } Som.toca('expl', 1.2); Som.toca('gelo', 2.4); treme(.6); };
  L.push({ d: 3.6, fov: 46, ini() { anda(q, 'corteD', .8); Som.toca('corte', 2); }, cam(t) { if (t > .3) solta1(); if (t > .3 && !this.k) { this.k = 1; G.clarao = { c: '#dff6ff', t: .4 }; chamas(v3(0, .4, JAULA.z), .8, 40, 5, 1); } olha(v3(lerp(4.6, 3.6, t), 1.8, JAULA.z + lerp(6.8, 5.8, t)), v3(0, 1.5, JAULA.z + 1)); }, sai: solta1 });
  L.push({ d: 2.6, fov: 38, ini() { solta1(); lb.poseArma = null; lb.fixo = true; Som.toca('fogo', 1.2); }, cam(t) { chamas(v3(lb.pos.x, .4, lb.pos.z), .4, 1, 2, .4); olha(v3(lerp(1.4, .9, t), lerp(1.1, 1.9, t), JAULA.z + 3), v3(0, 1.75, JAULA.z)); } });
  if (sh) { L.push(fala(sh, 'shadow', 'Você demorou para acordar.')); L.push(fala(lb, 'lightblade', 'E você demorou para chegar.')); } else { L.push(fala(q, q.id, 'Light Blade! O Shadow Blade mandou a gente.')); L.push(fala(lb, 'lightblade', 'Ele sempre manda. Valeu, pessoal.')); }
  L.push(fala(lb, 'lightblade', 'O nome dele é Gelc. Um tiranossauro que vira gente. E ele está com raiva de vocês.')); const b = eq.find(h => h !== q); L.push(fala(b, b.id, 'De nós? O que a gente fez?')); L.push(fala(lb, 'lightblade', 'Ele está no trono. Eu vou com vocês.'));
  if (J.semCine) L.length = 0; cine(L, () => telaFim('Fase 1 vencida', 'O Light Blade está livre e entrou na equipe! Próxima parada: Fase 2, o salão do trono.', est, [['Continuar', iniciaG2], ['Voltar ao menu', menu]]));
}
// ===== Fase 2: Gelc humano e 200 guardiões =====
let LUG_G = {}; function lugarG(n, d, r0) { // lugares em volta do Gelc, longe do trono e das colunas
  const k = n + '_' + d; if (LUG_G[k]) return LUG_G[k]; const L = [], ob = G.cena.obst; for (let z = -20; z < 9; z += d) for (let x = -24; x <= 24; x += d) { const px = x + rnd(-.1, .1), pz = z + rnd(-.1, .1); if (Math.hypot(px, pz) > RAIO_A - 1.4 || Math.hypot(px, pz + 7) < r0 || (z > -2 && Math.abs(x) < 9 + z * .9) || ob.some(o => o.r && Math.hypot(px - o.x, pz - o.z) < o.r + .8)) continue; L.push(v3(px, 0, pz)); }
  L.sort((a, b) => Math.hypot(a.x, a.z + 7) - Math.hypot(b.x, b.z + 7)); return LUG_G[k] = L.slice(0, n);
}
function formaG(n, tipo, total, d, r0) { let L = G.sold.filter(s => s.tropa && !s.morto); const P = lugarG(total, d, r0); while (L.length < n) L.push(tipo === 'trice' ? (s => (s.aoMorrer = quebraG(s), s))(novoTropa(v3(), 'trice')) : novoGuard(v3(), L.length % 3 === 2)); L.forEach((s, i) => { s.pos.copy(P[i % P.length]); s.vel.set(0, 0, 0); s.yaw = s.yawV = Math.atan2(-s.pos.x, 13 - s.pos.z); }); return L; }
function arrumaG2() { const m = (G.her.length - 1) / 2; G.her.forEach((h, k) => { h.pos.set((k - m) * 1.9, h.prancha ? .4 : 0, 14 + Math.abs(k - m) * .5); h.yaw = h.yawV = Math.PI; }); }
function montaG2() { montaGelo(cenaTrono(false), 30, [['guardiao0', 9], ['guardiao1', 6]], true); poeTropa(G.cena, ['guardiao0', 'guardiao1']); focaSol(0, 0); const g = G.gelc = novoVilao('gelc', TRONO_G, 0); Object.assign(g, { trono: 1, fixo: true, invoc: [], poseArma: 'sentado' }); lamG(g, false); arrumaG2(); aquece(); }
const naVez = (D, dt) => { if ((D.vz -= dt) <= 0) { D.vz = .4; daVez(); } };
function comecaVil(g, o, d) { Object.assign(g, { trono: 0, some: false, fixo: false, poseArma: null, an: null, yaw: 0, yawV: 0, morto: false, vida: g.max * (o.vida || 1), piso: d ? g.max * .08 : 0, st: {} }); g.pos.set(0, 0, -7); g.vel.set(0, 0, 0); g.rig.g.visible = true; g.rig.g.rotation.set(0, 0, 0); G.vil = g; }
function comecaG2(o = {}) {
  const g = G.gelc, n = GUARD_T - (o.mortos || 0); G.dlc = { n: 2, f: 2, i: 0, est: 'luta', mortos: o.mortos || 0, total: GUARD_T, txt: '', vl: g, vz: 0, dup: rnd(12, 18), meio: (o.mortos || 0) >= 100 }; G.passoX = passoG2; G.dif = (n > 0 ? .56 : .95) * [1, 1, .8, .62][nivel]; Som.musica('final'); arrumaG2(); formaG(n, 'guard', GUARD_T, 1.2, 3); comecaVil(g, o, n); lamG(g, true);
  G.aoVencer = venceG2; G.aoMetade = () => { Falas.uma('gelc', 'Vocês são mais quentes do que eu pensava.'); levantaTodos(.3); }; entraLuta('lightblade'); poe(g, 'inv', 1); G.aviso = { t: 3.6, x: J.tq ? 'Gelc e 200 guardiões! Toque nos cartões para trocar de herói.' : 'Gelc e 200 guardiões! Teclas 1 a 5 trocam de herói.' };
}
function duplaBlade() { // Shadow Blade e Light Blade atacam juntos
  const a = herG('shadow'), b = herG('lightblade'), E = G.sold.filter(s => s.time === 'e' && !s.morto), v = G.vil; if (!a || !b || a.caido || b.caido || a.tempF || b.tempF || distXZ(a.pos, b.pos) > 16) return false; const al = v && !v.morto && !v.some && v.vida > (v.piso || 0) + 1 ? v : pick(E); if (!al) return false; const p = al.pos.clone().setY(0);
  Falas.seq([['shadow', 'Junto comigo?'], ['lightblade', 'Sempre!']], 'dupla' + (G.t | 0)); for (const u of [a, b]) { u.yaw = Math.atan2(p.x - u.pos.x, p.z - u.pos.z); anda(u, 'magia', 1); poe(u, 'inv', 1); } FX.marca(p, 4.5, .8, '#ffb04a');
  depois(.8, () => { for (const [u, c1, w] of [[a, '#3a6cff', .16], [b, '#ff7a1e', .16]]) { const o = mao(u); FX.feixe(o, v3(p.x, 1.2, p.z), c1, w, .6); FX.feixe(o, v3(p.x, 1.2, p.z), '#ffffff', w * .35, .6); } FX.explosao(v3(p.x, 1, p.z), '#ff7a1e', 5); FX.explosao(v3(p.x, 1.6, p.z), '#3a6cff', 4); FX.anel(p, '#ffc04a', 7, .6); chamas(p, 3, 40, 6, 1.2); treme(.6); Som.toca('expl', 1.6); Som.toca('fogo', 2); b.semMeio = G.t + .1; area(p, 5, 260, b, { semBarr: 1, emp: 12 }); }); return true;
}
function passoG2(dt) {
  const D = G.dlc; if (!D || D.f !== 2) return; prendeArena(); if (!G.ativo || D.est !== 'luta') return; const g = D.vl, v = contaE(); D.mortos = GUARD_T - v; naVez(D, dt); if ((D.dup -= dt) <= 0) D.dup = duplaBlade() ? rnd(26, 34) : 3;
  const tx = v ? `Guardiões: ${D.mortos} de ${GUARD_T}` : V.gelc.titulo; if (tx !== D.txt) { D.txt = tx; $('#vTit').textContent = tx; }
  if (v && g.vida <= g.piso + 1 && !D.prot) { D.prot = 1; G.aviso = { t: 4, x: 'O gelo dos guardiões protege o Gelc! Derrote todos eles.' }; Falas.uma('gelc', 'Enquanto houver gelo, eu fico de pé.'); }
  if (D.mortos >= 100 && !D.meio) { D.meio = 1; levantaTodos(.4); falaG([['lightblade', 'Metade já derreteu! Continuem!']], 'gm2'); }
  if (!v && g.piso) { g.piso = 0; G.dif = .95 * [1, 1, .8, .62][nivel]; levantaTodos(.4); Falas.uma('gelc', 'Meus guardiões viraram poça. Então eu mesmo congelo vocês.'); G.aviso = { t: 3.4, x: 'Todos os guardiões caíram! Agora é só o Gelc.' }; }
}
function abreG2(depoisDe) { // o Gelc congela o mundo inteiro
  const g = G.gelc, lb = herG('lightblade'), eq = G.her, a = herG('megafire') || eq.find(h => h !== lb), L = []; G.ctrl = null; GZ.r.value = 0; const fg = (t, de, para, o) => falaMao(g, 'gelc', t, de, para || v3(0, 2.95, -23.3), Object.assign({ fov: 36 }, o));
  L.push({ d: 5, fov: 52, ini() { eq.forEach(h => { h.pos.z += 6; }); Som.toca('trovao', .4); }, cam(t) { eq.forEach(h => { h.vel.set(0, 0, t < .8 ? -2.6 : 0); if (t < .8) h.pos.z = Math.max(12.5, h.pos.z - .03); }); const k = suave(t); olha(v3(lerp(5, 2, k), lerp(7, 3.2, k), lerp(23, 19.5, k)), v3(0, lerp(3, 3.4, k), -23)); }, sai() { arrumaG2(); eq.forEach(h => h.vel.set(0, 0, 0)); } });
  L.push(fg('Quem deixou você sair da jaula?', k => v3(-1.5 + k * .3, 2.9, -20.2))); L.push(fala(lb, 'lightblade', 'Os meus amigos. Você devia arrumar alguns.'));
  L.push(fg('Eu dormia em paz. Vocês me acordaram num mundo onde não sobrou ninguém.', k => v3(1.4 - k * .4, 3, -20.6))); L.push(fala(a, a.id, 'A gente nunca encostou em você!'));
  L.push(fg('Vocês espantaram o Void. A radiação dele derreteu o meu gelo.', k => v3(.6, 2.7, -20.4 - k * .4)));
  const desce = () => { g.fixo = false; g.poseArma = null; g.pos.set(0, 0, -15); g.vel.set(0, 0, 0); g.yaw = g.yawV = 0; }; L.push(falaMao(g, 'gelc', 'Então vão assistir.', k => v3(-1.1 + k * .3, 1.75, -12.6), v3(0, 1.7, -15), { fov: 34, ini: desce }));
  L.push({ d: 3.6, fov: 50, ini() { desce(); anda(g, 'ceu', 3.2); Som.toca('gelo', 2.4); Som.toca('trovao'); }, cam(t) { if (t > .15) { if (Math.random() < .6) { const q = rnd(TAU), r = 2 + t * 12; espinhos(v3(Math.sin(q) * r, 0, -15 + Math.cos(q) * r * .9), 1, 4, 2.6, 2.4); } neve(v3(0, 1, -15), 2 + t * 6, 6, 5); treme(.12); } if (t > .84 && !this.k) { this.k = 1; G.clarao = { c: '#e8f8ff', t: 1.6 }; Som.toca('expl', 1.4); } olha(v3(lerp(3.4, 5.4, t), lerp(1.2, 4, t), lerp(-9, -3, t)), v3(0, lerp(1.8, 3, t), -15)); } });
  planosMundo(L, 0);
  L.push(falaMao(g, 'gelc', 'Agora só faltam vocês.', k => v3(1.2 - k * .4, 1.7, -12.4), v3(0, 1.7, -15), { fov: 34, ini() { desce(); G.clarao = { c: '#e8f8ff', t: .7 }; lamG(g, true); } }));
  L.push({ d: 3.8, fov: 54, ini() { desce(); formaG(GUARD_T, 'guard', GUARD_T, 1.2, 3); g.pos.set(0, 0, -7); Som.toca('gelo', 2.4); Som.toca('ultimate'); for (let i = 0; i < 16; i++) espinhos(pick(G.sold).pos, 1, 3, 2, 1); }, cam(t) { passoTropa(.016); if (Math.random() < .4) neve(pick(G.sold).pos.clone().setY(.4), .8, 6, 3); olha(v3(lerp(-9, -5, t), lerp(7, 3.2, t), lerp(12, 9, t)), v3(0, 1.4, -8)); } });
  cine(L, () => { largaMundos(); GZ.r.value = 0; depoisDe(); });
}
function iniciaG2() { espera(() => { $('#menu').hidden = $('#selecao').hidden = true; Falas.limpa(true); Conv.usadas.clear(); Conv.t = 14; montaG2(); Som.musica(null); if (J.semCine) return comecaG2(); abreG2(() => comecaG2()); }); }
const vitG = (D, fn) => { if (D.fimI) return; D.fimI = 1; const v = G.vil; J.vitoria = true; v.morto = false; v.vida = 1; v.st = {}; v.an = null; v.poseArma = null; v.dash = null; D.est = 'acabou'; G.passoX = null; G.linhasG = linhasD(); G.ativo = false; FX.explosao(centro(v), v.cor, 5); treme(.8); Som.toca('trovao'); Som.musica(null); setTimeout(() => { if (J.modo === 'luta' && G.dlc === D) fn(); }, J.auto ? 0 : 1400); };
const venceG2 = () => vitG(G.dlc, fimG2);
function fimG2() { // ele perde como humano e mostra o corpo de verdade
  limpaLuta(); gravaG(2); const g = G.gelc, lb = herG('lightblade'), L = []; G.ctrl = null; G.vil = fantasma(); g.fixo = false; g.pos.set(0, 0, -7); g.yaw = g.yawV = 0; g.vel.set(0, 0, 0); g.imp.set(0, 0, 0); g.poseArma = 'joelho'; lamG(g, false); arrumaG2(); G.her.forEach(h => { h.pos.z -= 9; });
  L.push(falaMao(g, 'gelc', 'Vocês lutaram contra o meu disfarce.', k => v3(1.1, 1.2, -4.6 - k * .2), v3(0, 1.1, -7), { fov: 36 })); L.push(fala(lb, 'lightblade', 'Todo mundo para trás. Agora!'));
  L.push({ d: 4.2, fov: 48, ini() { g.poseArma = null; anda(g, 'ceu', 4); Som.toca('ruge', .8); Som.toca('gelo', 2); }, cam(t) { treme(.1 + t * .2); neve(v3(0, 1, -7), 1 + t * 3, 8, 4 + t * 5); if (Math.random() < .3 + t) espinhos(v3(rnd(-1, 1) * (1 + t * 4), 0, -7 + rnd(-1, 1) * (1 + t * 4)), 1, 4, 2 + t * 5, 3); if (t > .86 && !this.k) { this.k = 1; G.clarao = { c: '#ffffff', t: 2 }; Som.toca('expl', 2); } olha(v3(lerp(2.6, 6, t), lerp(1.2, 2.2, t), lerp(-3, 5, t)), v3(0, lerp(1.6, 5, t), -7)); } });
  if (J.semCine) L.length = 0; cine(L, () => iniciaG3());
}
// ===== Fase 3: Gelc tiranossauro e 300 mini tricerátops =====
function montaG3() { montaGelo(cenaTrono(true), 30, [], true); poeTropa(G.cena, ['trice']); focaSol(0, 0); const g = G.gelc = novoVilao('gelcrex', v3(0, 0, -7), 0); Object.assign(g, { trono: 1, invoc: [] }); arrumaG2(); aquece(); }
function comecaG3(o = {}) {
  const g = G.gelc, n = TRICE_N - (o.mortos || 0); G.dlc = { n: 2, f: 3, i: 0, est: 'luta', mortos: o.mortos || 0, total: TRICE_N, txt: '', vl: g, vz: 0, dup: rnd(12, 18), meio: (o.mortos || 0) >= 150 }; G.passoX = passoG3; G.dif = (n > 0 ? .68 : 1.45) * [1, 1, .8, .62][nivel]; Som.musica('final'); arrumaG2(); formaG(n, 'trice', TRICE_N, .98, 4.6); comecaVil(g, o, n);
  G.aoVencer = () => vitG(G.dlc, finalG); G.aoMetade = () => { Falas.uma('gelcrex', 'Eu sobrevivi a um meteoro!'); levantaTodos(.4); }; entraLuta('lightblade'); poe(g, 'inv', 1); G.aviso = { t: 4, x: 'Gelc tiranossauro e 300 mini tricerátops!' }; depois(6, () => { if (G.ativo) G.aviso = { t: 5, x: 'Quando ele soprar gelo, use os raios do Light Blade (Q) para vencer o sopro!' }; });
}
function choqueG(D, g, lb) { // raio de fogo contra sopro de gelo
  D.chq = G.t + 6; const a = bocaR(g), b = centro(lb).add(v3(0, .3, 0)), m = a.clone().lerp(b, .5); FX.feixe(b, m, '#ff7a1e', .4, .8); FX.feixe(b, m, '#fff0c0', .14, .8); FX.feixe(a, m, '#7fdcff', .5, .8); FX.feixe(a, m, '#ffffff', .18, .8); FX.esferaLuz(m, '#ffffff', 3.4, .7); poe(lb, 'inv', 1.6); Som.toca('fogo', 2); Som.toca('gelo', 2); treme(.5);
  depois(.7, () => { if (g.morto) return; FX.explosao(m, '#ff7a1e', 6); FX.explosao(m, '#7fdcff', 5); estilhaca(m, 26, 2); Som.toca('expl', 2); treme(1); poe(g, 'stun', 3); g.varre = 0; g.ocup = 3; dano(g, 1600, lb, { crit: 1 }); G.aviso = { t: 3, x: 'O fogo venceu o gelo! O Gelc ficou tonto: ataquem!' }; Falas.uma('lightblade', 'Fogo derrete gelo. Simples assim.'); });
}
function passoG3(dt) {
  const D = G.dlc; if (!D || D.f !== 3) return; prendeArena(); if (!G.ativo || D.est !== 'luta') return; const g = D.vl, v = contaE(), lb = herG('lightblade'); D.mortos = TRICE_N - v; naVez(D, dt); if ((D.dup -= dt) <= 0) D.dup = duplaBlade() ? rnd(26, 34) : 3;
  if (lb && !lb.caido && lb.raiosT > G.t && g.an && g.an.k === 'sopro' && !(D.chq > G.t) && Math.abs(angDif(lb.yaw, Math.atan2(g.pos.x - lb.pos.x, g.pos.z - lb.pos.z))) < .7) choqueG(D, g, lb);
  const tx = v ? `Mini tricerátops: ${D.mortos} de ${TRICE_N}` : V.gelcrex.titulo; if (tx !== D.txt) { D.txt = tx; $('#vTit').textContent = tx; }
  if (v && g.vida <= g.piso + 1 && !D.prot) { D.prot = 1; G.aviso = { t: 4, x: 'Os mini tricerátops dão força ao Gelc! Derrote todos eles.' }; }
  if (D.mortos >= 150 && !D.meio) { D.meio = 1; levantaTodos(.4); falaG([[outroG('lightblade'), 'Eles são fofos, mas são muitos!'], ['lightblade', 'Metade já foi!']], 'gm3'); }
  if (!v && g.piso) { g.piso = 0; G.dif = 1.45 * [1, 1, .8, .62][nivel]; levantaTodos(.4); Falas.uma('gelcrex', 'Eu não preciso de ninguém!'); G.aviso = { t: 3.4, x: 'Agora é só o Gelc!' }; }
}
function ovos(n) { // ovos de gelo que racham e soltam os tricerátops
  const g = geo('ovoG', () => { const e = new THREE.SphereGeometry(.42, 14, 12), P = e.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i); P.setXYZ(i, P.getX(i) * (y > 0 ? 1 - y * .5 : 1), y * 1.3 + .46, P.getZ(i) * (y > 0 ? 1 - y * .5 : 1)); } e.computeVertexNormals(); return e; }), im = new THREE.InstancedMesh(g, matGelo(), n), M = new THREE.Matrix4(); im.frustumCulled = false; G.cenaR.add(im); return { im, poe(L, k) { L.forEach((s, i) => { const f = k(i); M.makeRotationY(i).setPosition(s.pos.x + (f > 0 && f < 1 ? rnd(-.03, .03) : 0), 0, s.pos.z); if (f >= 1) M.scale(v3(0, 0, 0)); im.setMatrixAt(i, M); }); im.instanceMatrix.needsUpdate = true; }, tira() { if (im.parent) im.parent.remove(im); } };
}
function abreG3(depoisDe) {
  const g = G.gelc, a = G.her.find(h => h.id !== 'lightblade'), lb = herG('lightblade'), L = [], S = formaG(TRICE_N, 'trice', TRICE_N, .98, 4.6), ov = ovos(TRICE_N), at = S.map(() => rnd(.12, .85)); S.forEach(s => { s.oculto = 1; }); ov.poe(S, () => 0); G.ctrl = null; g.trono = 1; G.clarao = { c: '#ffffff', t: 1.4 };
  L.push({ d: 4.6, fov: 54, ini() { anda(g, 'ruge', 4); Som.toca('ruge', 2.4); Som.toca('expl', 1.4); for (let i = 0; i < 14; i++) estilhaca(v3(rnd(-9, 9), rnd(8, 13), rnd(-14, 2)), 8, 3); }, cam(t) { treme(.35 * (1 - t)); neve(v3(0, 2, -7), 4, 6, 6); olha(v3(lerp(7, 5, t), lerp(1, 1.8, t), lerp(6, 7.5, t)), v3(0, lerp(3.4, 4.4, t), -7)); } });
  L.push(fala(a, a.id, 'Isso não é um disfarce. Isso é um tiranossauro!'));
  L.push({ d: 5, fov: 48, ini() { Som.toca('gelo', 2); }, cam(t) { ov.poe(S, i => clamp((t - at[i] + .1) / .1)); S.forEach((s, i) => { if (s.oculto && t > at[i]) { s.oculto = 0; if (i % 6 === 0) { estilhaca(v3(s.pos.x, .5, s.pos.z), 5); Som.toca('gelo', .3); } } }); passoTropa(.016); const k = suave(t); olha(v3(lerp(-3, -8, k), lerp(1, 4.4, k), lerp(5, 11, k)), v3(lerp(-7, 0, k), lerp(.4, 1.6, k), lerp(-3, -7, k))); }, sai() { S.forEach(s => { s.oculto = 0; }); ov.tira(); } });
  L.push(fala(lb, 'lightblade', 'Trezentos bichinhos e um bichão. Fiquem perto de mim!'));
  cine(L, () => { S.forEach(s => { s.oculto = 0; }); ov.tira(); depoisDe(); });
}
function iniciaG3() { espera(() => { $('#menu').hidden = $('#selecao').hidden = true; Falas.limpa(true); Conv.usadas.clear(); Conv.t = 14; montaG3(); Som.musica(null); if (J.semCine) return comecaG3(); abreG3(() => comecaG3()); }); }
// ----- final: a magia dos dois Blades congela o Gelc de novo e o mundo descongela -----
function finalG() {
  limpaLuta(); const z = vezesG() + 1, nova = z === 1; gravaG(0, z); const g = G.gelc, lb = herG('lightblade'), c = G.cena, L = []; let sh = herG('shadow'); G.ctrl = null; G.vil = fantasma(); g.pos.set(0, 0, -8); g.yaw = g.yawV = 0; g.vel.set(0, 0, 0); g.imp.set(0, 0, 0); g.trono = 1; g.fixo = false; g.varre = 0; g.an = null;
  const novo = !sh; if (novo) { sh = novoHeroi('shadow', v3(-3, 0, 4), Math.PI); sh.fixo = true; sh.rig.g.visible = false; } const res = G.her.filter(h => h !== sh && h !== lb), poe1 = () => { sh.fixo = false; sh.rig.g.visible = true; sh.pos.set(-2, 0, 3); lb.pos.set(2, 0, 3); for (const h of [sh, lb]) { h.yaw = h.yawV = Math.PI; h.vel.set(0, 0, 0); h.pos.y = 0; } }; res.forEach((h, i) => { h.pos.set((i - (res.length - 1) / 2) * 2.2, h.prancha ? .4 : 0, 8.4); h.yaw = h.yawV = Math.PI; }); lb.pos.set(2, 0, 3); lb.yaw = lb.yawV = Math.PI; if (!novo) poe1();
  let gel = 0; const mats = new Set(); g.rig.g.traverse(o => { if (o.isMesh && !o.material.isShaderMaterial) mats.add(o.material); }); const prepara = () => { if (gel) return; gel = 1; mats.forEach(gela); GZ.o.value.set(0, -1, -5); GZ.r.value = 0; }, duro = () => { prepara(); GZ.r.value = 60; if (G.us.includes(g)) { G.us = G.us.filter(x => x !== g); g.rig.g.position.copy(g.pos); } };
  L.push({ d: 3.4, fov: 50, ini() { anda(g, 'ruge', 3); Som.toca('ruge', 1.2); }, cam(t) { treme(.12); olha(v3(5, 1.4, 4.4), v3(0, lerp(4.4, 3.8, t), -8)); } });
  if (novo) L.push({ d: 2.6, fov: 44, ini() { poe1(); FX.explosao(v3(-2, 1, 3), '#3a4cff', 2.6); FX.fumaca(v3(-2, .4, 3), '#14121e', 14, 1.2, 1.4, 1.6, .7); Som.toca('tele', 2); }, cam(t) { olha(v3(-3.4, 1.7, -.4 - t * .3), v3(-1.6, 1.4, 3)); } });
  L.push(fala(sh, 'shadow', novo ? 'Achou que eu ia perder essa? Junto comigo?' : 'Uma magia só não basta. Junto comigo?')); L.push(fala(lb, 'lightblade', 'Sempre.'));
  L.push({ d: 5.4, fov: 52, ini() { poe1(); prepara(); for (const h of [sh, lb]) h.poseArma = 'duas'; Som.toca('magia', 2); Som.toca('gelo', 2.4); Som.toca('ultimate'); }, cam(t) { const al = v3(0, 3, -6.6); if (t < .8) for (const [h, a, b] of [[sh, '#3a5cff', '#bcd0ff'], [lb, '#ff8a2a', '#ffe6b0']]) for (const l of ['D', 'E']) { FX.feixe(mao(h, l), al, a, .15, .09); FX.feixe(mao(h, l), al, b, .05, .09); } if (t < .8) { neve(al, 2, 6, 5); FX.esferaLuz(al, '#dff4ff', 1.6, .12); } GZ.r.value = segt(t, .12, .84) * 24; if (t > .6 && !this.k) { this.k = 1; } if (t > .8 && !this.f) { this.f = 1; G.clarao = { c: '#e8f8ff', t: .8 }; Som.toca('expl'); espinhos(v3(0, 0, -8), 5, 22, 4, 6); } olha(v3(lerp(-6.4, -5, t), lerp(2.2, 3, t), lerp(9, 8, t)), v3(0, 2.7, -4)); }, sai() { duro(); sh.poseArma = lb.poseArma = null; } });
  L.push(falaMao(g, 'gelcrex', 'De novo... não...', k => v3(5 - k * .6, 3.2, 1.4), v3(0, 4, -6.8), { fov: 46, ini: duro })); L.push(falaMao(lb, 'lightblade', 'Dorme em paz, Gelc. Dessa vez a gente toma conta do seu gelo.', k => v3(1 + k * .2, 1.6, .7), v3(2, 1.6, 3), { fov: 36, ini() { duro(); } }));
  const teto = L.length; planosMundo(L, 1); const i0 = L[teto].ini; L[teto].ini = () => { duro(); i0(); }; const ult = L[L.length - 1], s0 = ult.sai; ult.sai = () => { s0(); GZ.o.value.set(0, -1, -5); GZ.r.value = 60; };
  const m0 = res.find(h => h.id === 'megafire') || res[0]; L.push(fala(m0, m0.id, 'O mundo voltou ao normal. Bom trabalho, equipe!')); L.push(fala(sh, 'shadow', 'Da próxima vez, avisa antes de ser preso.')); L.push(fala(lb, 'lightblade', 'Combinado. Agora alguém tem um casaco?'));
  L.push({ d: 4.4, fov: 50, ini() { const T1 = [lb, sh, ...res]; T1.forEach((h, i) => { h.pos.set([0, -1.5, 1.5, -3, 3, 4.4][i], h.prancha ? .4 : 0, 5 + (i > 2 ? .7 : 0)); h.yaw = h.yawV = 0; h.an = null; h.poseArma = null; }); anda(lb, 'ceu', 1.4); chamas(lb.pos, .8, 40, 6, 1); Som.toca('ave', 1); Som.toca('fogo'); }, cam(t) { olha(v3(lerp(-1.4, .6, t), 1.7, lerp(10.4, 11.4, t)), v3(0, 2, 4)); if (t > .8 && !this.k) { this.k = 1; escuro(1, .8); } } });
  Som.musica('festa'); if (J.semCine) L.length = 0; const est = G.linhasG || ''; cine(L, () => { largaMundos(); GZ.r.value = 0; $('#preta').style.opacity = ''; $('#preta').style.transition = ''; $('#preta').hidden = true; const f = () => { Som.musica('menu'); telaFim('Ameaça Criogênica zerada', 'O mundo descongelou! O Light Blade já aparece na escolha da equipe, na história principal e nas DLCs.', est, [['Voltar ao menu', menu]]); }; if (nova) { Som.toca('ultimate'); preta('Light Blade desbloqueado!', J.auto ? .2 : 4, f); } else f(); });
}
// ===== Menu: a placa de gelo =====
const PlacaG = { pronta: 0 };
function mostraPlacaG() { const b = $('#bDlc2'), ok = geloLivre(); b.hidden = false; b.classList.toggle('tranc', !ok); b.setAttribute('aria-label', ok ? 'Ameaça Criogênica' : 'Ameaça Criogênica, bloqueada: zere a DLC do Imperador para desbloquear'); if (!PlacaG.pronta) { PlacaG.pronta = 1; desenhaPlacaG(); } }
function desenhaPlacaG() { // gelo azul rachado com um olho de dinossauro brilhando por dentro
  const cv = $('#plG'), x = cv.getContext('2d'), W = cv.width, H = cv.height, w = W / 2, h = H / 2, a = document.createElement('canvas'); a.width = w; a.height = h; const g = a.getContext('2d'), I = g.createImageData(w, h), D = I.data, P = []; let s0 = 7; const al = () => (s0 = (s0 * 16807) % 2147483647) / 2147483647;
  for (let j = 0; j < 5; j++) for (let i = 0; i < 15; i++) P.push([(i + al()) * w / 15, (j + al()) * h / 5, al()]); const ox = w * .5, oy = h * .6;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    let a1 = 1e9, b1 = 1e9, q = 0; const di = i + (fb3(i * .03, j * .03, 1, 2) - .5) * 16, dj = j + (fb3(i * .03, j * .03, 9, 2) - .5) * 16; for (const p of P) { const d = (p[0] - di) ** 2 + (p[1] - dj) ** 2; if (d < a1) { b1 = a1; a1 = d; q = p[2]; } else if (d < b1) b1 = d; } const e = Math.sqrt(b1) - Math.sqrt(a1), r = clamp(1 - e / 2.6), r2 = clamp(1 - e / 12), n = fb3(i * .02, j * .035, 3, 4), f = fb3(i * .12, j * .1, 5, 2);
    let R1 = 14 + n * 46 + q * 20, G1 = 62 + n * 96 + q * 34, B1 = 104 + n * 118 + q * 36; const v = 1 - ((i / w - .5) ** 2 * 1.5 + (j / h - .5) ** 2 * 1.3); R1 *= v; G1 *= v; B1 *= v;
    const X = (i - ox) / 82, Y = (j - oy) / 33, lid = Math.abs(Y) - Math.max(0, 1 - X * X) * (Y < 0 ? .86 : .8), den = lid < 0 ? 1 : 0, gl = Math.exp(-Math.max(0, lid) * 2.4) * Math.exp(-X * X * .22); R1 = lerp(R1, 6, gl * .5); G1 += gl * 36; B1 += gl * 60;
    if (den) { const ix = (i - ox) / 31, iy = (j - oy) / 31, d = Math.hypot(ix, iy), an = Math.atan2(iy, ix), fi = .5 + .5 * Math.sin(an * 34 + fb3(Math.cos(an) * 5, Math.sin(an) * 5, d * 3, 2) * 12), pu = Math.abs(ix) * 5.4 + Math.pow(Math.abs(iy), 1.6) * 1.05; if (d < 1) { const k = 1 - d * .55; R1 = (70 + fi * 110) * k; G1 = (190 + fi * 65) * k + 30; B1 = 255 * k + 30; if (d > .86) { R1 *= .4; G1 *= .45; B1 *= .55; } } else { R1 = 26 + n * 40; G1 = 86 + n * 60; B1 = 120 + n * 60; } if (pu < 1) { R1 = 2; G1 = 6; B1 = 12; } const sb = clamp(-lid * 5); R1 *= .3 + sb * .7; G1 *= .3 + sb * .7; B1 *= .3 + sb * .7; } else if (lid < .22) { R1 *= .45; G1 *= .5; B1 *= .56; }
    const br = r * (den ? .5 : .95); R1 += (226 - R1) * br + r2 * r2 * 26 + (f > .62 ? 14 : 0); G1 += (248 - G1) * br + r2 * r2 * 34 + (f > .62 ? 16 : 0); B1 += (255 - B1) * br + r2 * r2 * 34 + (f > .62 ? 16 : 0); const k = (j * w + i) * 4; D[k] = R1; D[k + 1] = G1; D[k + 2] = B1; D[k + 3] = 255; }
  g.putImageData(I, 0, 0); x.imageSmoothingQuality = 'high'; x.drawImage(a, 0, 0, W, H); x.globalCompositeOperation = 'lighter'; const q = x.createRadialGradient(ox * 2, oy * 2, 6, ox * 2, oy * 2, 230); q.addColorStop(0, 'rgba(90,210,255,.4)'); q.addColorStop(1, 'rgba(60,160,255,0)'); x.fillStyle = q; x.fillRect(0, 0, W, H); x.fillStyle = 'rgba(255,255,255,.95)'; x.beginPath(); x.ellipse(ox * 2 - 24, oy * 2 - 24, 10, 7, -.5, 0, TAU); x.fill(); x.globalCompositeOperation = 'source-over';
  const t = x.createLinearGradient(0, 0, 0, H * .42); t.addColorStop(0, 'rgba(4,24,40,.8)'); t.addColorStop(1, 'rgba(4,24,40,0)'); x.fillStyle = t; x.fillRect(0, 0, W, H * .42); const m = (e, l, c1, c2) => { const z = x.createLinearGradient(0, 0, 0, H); z.addColorStop(0, c1); z.addColorStop(1, c2); x.strokeStyle = z; x.lineWidth = l; x.strokeRect(e, e, W - e * 2, H - e * 2); }; m(7, 14, '#0b2a40', '#051625'); m(18, 6, '#f2fcff', '#4a9cc8'); m(23, 2, '#0a2536', '#8fd8f4');
}
const salvaG = () => { const s = salvoG(); return Array.isArray(s.e) && s.e.length === 4 && s.e.every(i => H[i]) && s.f >= 1 && s.f <= 2 ? s : null; };
$('#bDlc2').onclick = () => {
  Som.ligar(); const b = $('#bDlc2'); if (!geloLivre()) { Som.toca('aviso'); b.classList.remove('nega'); void b.offsetWidth; b.classList.add('nega'); return; } Som.toca('gelo', 2); Som.toca('ok'); const s = salvaG(); if (!s) return selecao(2);
  $('#menu').hidden = true; telaFim('Ameaça Criogênica', `Você parou na Fase ${s.f + 1}, com ${s.e.map(i => H[i].nome).join(', ')}.`, '', [[`Continuar na Fase ${s.f + 1}`, () => { J.eq = [...s.e]; (s.f === 1 ? iniciaG2 : iniciaG3)(); }], ['Começar de novo', () => selecao(2)]]);
};
