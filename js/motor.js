'use strict';
// ===== Motor de combate =====
const G = { t: 0, us: [], her: [], sold: [], vil: null, proj: [], zonas: [], barr: [], fila: [], avisos: [], nums: [], portais: [], ctrl: null, cena: null, escI: 1, lentoT: 0, parado: null, ativo: false, tremor: 0, cont: 0, est: { dano: 0 } };
const inimigos = u => u.time === 'h' ? [G.vil, ...G.sold].filter(e => vivoE(e) && e.time === 'e') : G.her.filter(h => !h.caido && !h.fora);
const vivoE = e => e && !e.morto && !e.some;
const vivos = () => G.her.filter(h => !h.caido && !h.fora);
const aliados = u => G.her.filter(h => !h.caido && !h.fora);
const centro = u => v3(u.pos.x, u.pos.y + u.alt * .58, u.pos.z);
const frente = (u, d = 1) => v3(Math.sin(u.yaw) * d, 0, Math.cos(u.yaw) * d);
// CX diz de onde vem o golpe (ataque, habilidade ou ultimate; físico ou à distância). A árvore de habilidades usa isso no dano.
let CX = null; const comCX = (c, fn) => { const a = CX; CX = c; try { return fn(); } finally { CX = a; } };
const depois = (t, fn, dono) => { const c = CX; G.fila.push({ t, fn: c ? () => comCX(c, fn) : fn, dono, v: G.quem }); };
// Neal (velocista) e Espectro Prime (máquina) não sentem câmera lenta nem tempo parado.
// G.quem marca o que é do vilão (golpes na fila e zonas), para isso continuar andando sozinho.
const comoVil = fn => { const a = G.quem; G.quem = 1; try { fn(); } finally { G.quem = a; } };
const semTempo = () => !!(G.vil && !G.vil.morto && !G.vil.some && G.ativo && V[G.vil.id].semTempo);
const avisaImune = () => { if (!semTempo()) return; numero(centro(G.vil), 'IMUNE', '#ffd21f', 1); FX.anel(centro(G.vil), '#ffd21f', 2, .4, centro(G.vil).y); Falas.uma(G.vil.id, G.vil.id === 'neal' ? 'Câmera lenta? Para mim isso é velocidade normal!' : 'Meu relógio é interno. O seu truque falhou.'); };
const treme = k => { G.tremor = Math.max(G.tremor, k); };
function mao(u, l = 'D') { const J = u.rig.J, b = J['b' + l] || J.mand; if (!b) return centro(u); b.updateWorldMatrix(true, false); return v3(0, J.mand === b ? 0 : -.38, J.mand === b ? .5 : 0).applyMatrix4(b.matrixWorld); }
function dirMira(u, de) { const d = (u.mira || centro(u).add(frente(u, 8))).clone().sub(de || centro(u)); return d.lengthSq() < .3 ? frente(u) : d.normalize(); }
function anda(u, k, d = .32) { // golpes seguidos viram uma sequência, em vez de repetir o mesmo gesto
  if (d < .7) { const seg = G.t - (u.tGo || -9) < 1.1; if (k === 'socoD' || k === 'socoE') { u.nGo = seg ? (u.nGo || 0) + 1 : 0; const m = u.nGo % 6; if (m === 2) k = k === 'socoD' ? 'gancho' : 'upperE'; if (m === 5) k = k === 'socoE' ? 'upperE' : 'upper'; } else if (k === 'corteD') { u.nGo = seg ? (u.nGo || 0) + 1 : 0; if (u.nGo % 2) k = 'corteS'; } else if (k === 'magia') u.mgL = !u.mgL; u.tGo = G.t; }
  u.an = { k, t: 0, d };
}
function coice(u, k) { if (u && u.rig && u.rig.tipo === 'h') u.rcV = Math.max(u.rcV || 0, 55 * k); }
function tranco(u, dx, dz, k) { const c = Math.cos(u.yaw || 0), s = Math.sin(u.yaw || 0), v = 24 * k; u.tzV = clamp((u.tzV || 0) + (dx * s + dz * c) * v, -26, 26); u.txV = clamp((u.txV || 0) + (dx * c - dz * s) * v, -26, 26); } // o corpo cede para o lado do golpe
// dificuldade escolhida no menu: vida e dano dos inimigos
const NIVEIS = [['Fácil', .75, .6, 'Os inimigos batem mais fraco e caem mais rápido.'], ['Normal', 1, 1, 'O desafio original.'], ['Difícil', 1.25, 1.4, 'Os inimigos têm mais vida e batem mais forte.'], ['Impossível', 1.5, 1.9, 'Cada golpe conta, e os chefes ficam mais fortes conforme o nível da sua equipe.']];
let nivel = 1; try { const n = parseInt(localStorage.getItem('testefusion_dificuldade'), 10); if (NIVEIS[n]) nivel = n; } catch (e) { }
// No Impossível, os chefes crescem com o nível médio da equipe: 0 no nível 1, 1 no 50 e 2 no 75 (devagar no começo)
const CHEFE = { vida: .75, dano: .75 };
function forcaChefe(id) { if (nivel !== 3 || id === 'imperador' || !J.eq || !J.eq.length) return 0; return J.eq.reduce((s, h) => { const n = nvDe(h); return s + (n > NV_ARV ? 1 + (n - NV_ARV) / (NV_MAX - NV_ARV) : ((n - 1) / (NV_ARV - 1)) ** 2); }, 0) / J.eq.length; } // o Imperador fica de fora: já é duro até para o nível 75
function novoU(o) {
  if (o.time === 'e' && o.max && (o.tipo === 'vilao' || o.tipo === 'soldado')) { o.vida *= NIVEIS[nivel][1]; o.max *= NIVEIS[nivel][1]; if (o.tipo === 'vilao') { const k = forcaChefe(o.id); o.vida *= 1 + CHEFE.vida * k; o.max *= 1 + CHEFE.vida * k; o.forte = 1 + CHEFE.dano * k; } }
  const u = Object.assign({ pos: v3(), vel: v3(), yaw: 0, pitch: 0, r: .42, alt: 1.8, st: {}, mods: [], cd: { a: 0, e: 0, q: 0, c: 0, x: 0 }, mira: null, imp: v3(), semDano: 9, velB: 6.6, vida: 100, max: 100, ia: {} }, o); G.us.push(u); return u;
}
function poeRig(u, rig) { if (u.rig) { G.cenaR.remove(u.rig.g); solta(u.rig); } u.rig = rig; G.cenaR.add(rig.g); rig.g.position.copy(u.pos); rig.g.rotation.y = u.yaw; u.alt = (rig.tipo === 'drake' ? 2.1 : 1.8) * rig.esc; if (rig.prop.prancha) u.prancha = true; else u.prancha = false; }
function solta(rig) { if (rig.reserva) { (RESERVA[rig.reserva] = RESERVA[rig.reserva] || []).push(rig); return; } rig.g.traverse(o => { if (o.geometry && o.geometry.attributes.mat) o.geometry.dispose(); if (o.skeleton && o.skeleton.boneTexture) o.skeleton.boneTexture.dispose(); }); if (rig.mat) rig.mat.dispose(); if (rig.pele) rig.pele.material.dispose(); }
function mod(u, n, k, t) { u.mods = u.mods.filter(m => m.n !== n); u.mods.push(Object.assign({ n, t }, k)); }
const val = (u, k) => u.mods.reduce((a, m) => a * (m[k] === undefined ? 1 : m[k]), 1);
function poe(u, s, t, k) { // efeitos: stun, root, slow, blind, inv, mark, vuln
  if (u.morto || u.caido || u.firme > G.t && (s === 'stun' || s === 'root')) return; if (u.st.inv > 0 && s !== 'inv') return;
  if (u.tipo === 'vilao' && (s === 'stun' || s === 'root')) { if (s === 'stun') { if (G.t < (u.resist || 0)) return; t = Math.min(t, 2.2); u.resist = G.t + t + 5; } }
  u.st[s] = Math.max(u.st[s] || 0, t); if (k !== undefined) u.st[s + 'K'] = k;
}
const seg = (ax, az, bx, bz, cx, cz, dx, dz) => { const r = (bx - ax) * (dz - cz) - (bz - az) * (dx - cx); if (Math.abs(r) < 1e-6) return -1; const t = ((cx - ax) * (dz - cz) - (cz - az) * (dx - cx)) / r, u = ((cx - ax) * (bz - az) - (cz - az) * (bx - ax)) / r; return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? t : -1; };
function barreira(a, b, time) { // parede ou escudo entre dois pontos
  for (const w of G.barr) { if (w.time === time || w.off) continue; const c = Math.cos(w.yaw), s = Math.sin(w.yaw), hx = c * w.w / 2, hz = -s * w.w / 2, t = seg(a.x, a.z, b.x, b.z, w.x - hx, w.z - hz, w.x + hx, w.z + hz); if (t >= 0 && lerp(a.y, b.y, t) < (w.y || 0) + w.h) return w; }
}
function bateBarr(w, v, p) { if (w.dano) w.dano(v); FX.faiscas(p, w.cor, 5, 3, .3, .12); Som.toca('escudo', .5); }
function noObst(x, y, z, r = 0) { if (G.cena.raio && y < 9 && Math.hypot(x, z) > G.cena.raio + .9 - r) return G.cena; for (const o of G.cena.obst) { if (y > o.h) continue; const dx = x - o.x, dz = z - o.z; if (dx * dx + dz * dz > (o.R + r) * (o.R + r)) continue; if (o.r) return o; const lx = dx * o.c - dz * o.s, lz = dx * o.s + dz * o.c; if (Math.abs(lx) < o.hx + r && Math.abs(lz) < o.hz + r) return o; } }
function linhaLivre(a, b) { const d = b.clone().sub(a), n = Math.ceil(d.length() / .6); for (let i = 1; i < n; i++) { const t = i / n; if (noObst(a.x + d.x * t, a.y + d.y * t, a.z + d.z * t)) return false; } return true; }
// A ultimate carrega com dano e cura; cd.x guarda quantos pontos ainda faltam
const CARGA = { DPS: 5000, Vanguarda: 5000, Suporte: 5000 };
function cargaUlt(de, q) { const h = de && (de.tipo === 'heroi' ? de : de.dono); if (!h || h.tipo !== 'heroi' || h.el || h.tempF) return; h.cd.x = Math.max(0, h.cd.x - q * val(h, 'ult') * (h.arv ? 1 + h.arv.carga : 1)); }
function dano(alvo, v, de, o = {}) {
  if (!alvo || alvo.morto || alvo.caido || alvo.fora || alvo.some || alvo.st.inv > 0 || !G.ativo) return 0;
  const time = de ? de.time : 'e'; if (time === alvo.time) return 0; const cp = centro(alvo), op = o.o || (de && centro(de));
  if (alvo.time === 'h' && op && !o.fura) { const w = barreira(op, cp, 'e'); if (w) { bateBarr(w, v, cp); return 0; } }
  if (alvo.time === 'h' && de && de.pos && !o.fura) { const w = G.her.find(h => h.sugaT > G.t && !h.caido && distXZ(h.pos, alvo.pos) < 3 && distXZ(de.pos, h.pos) - (de.r || 0) < 4.5); if (w) { w.sugou(); FX.raio(centro(de), centro(w), '#a24bff', .05, .2, .3); FX.faiscas(cp, '#a24bff', 6, 3, .3, .14); Som.toca('tele', .4); return 0; } } // Devolução da Lix: o portal suga o golpe de perto
  if (de) { v *= val(de, 'dmg') * (de.time === 'h' ? arvDano(de) : 1); if (de.time === 'h' && de !== G.ctrl && de.tipo === 'heroi' && !o.bruto) v *= de.bot ? .42 : .62; if (de.time === 'e') v *= (G.dif || 1) * NIVEIS[nivel][2] * (de.forte || 1); }
  if (alvo.bloq && time === 'h' && op && alvo.bloq(v, op)) return 0; // escudo dos cavaleiros
  if (alvo.st.vib > 0) v *= 1.6; // marca de vibranium da Shurick
  if (alvo.st.vuln > 0) v *= 1 + (alvo.st.vulnK || .05); v *= val(alvo, 'def') * (alvo.arv ? 1 - alvo.arv.def : 1);
  if (alvo.reflete > 0 && de && de.time === 'h') { FX.anel(cp, '#b06cff', 1.6, .3, cp.y); if (de.tipo === 'heroi' && G.t > (de.refT || 0)) { de.refT = G.t + .5; FX.raio(cp, centro(de), '#b06cff', .05, .2, .3); alvo.reflete2 = 1; dano(de, Math.min(26, v * .35 + 5), alvo, { fura: true }); } return 0; }
  if (alvo.escudoV > 0) { const a = Math.min(alvo.escudoV, v); alvo.escudoV -= a; v -= a; FX.faiscas(cp, '#b06cff', 3, 3, .3, .1); if (alvo.escudoV <= 0) { FX.explosao(cp, '#9a45ee', 1.6); Som.toca('escudo'); } if (v <= 0) return 0; }
  if (alvo.tropa && de) v *= noMeio(de); // na multidão, o golpe em área perde força depois dos primeiros atingidos
  v = Math.max(1, v); if (alvo.piso) { v = Math.min(v, alvo.vida - alvo.piso); if (v <= 0) { if (de === G.ctrl && !(alvo.tPiso > G.t)) { alvo.tPiso = G.t + 1.2; numero(cp, 'Protegido', '#ffd77a', 1); } return 0; } } if (time === 'h') { const q = Math.min(v, alvo.vida); cargaUlt(de, alvo.tropa ? q * .3 : q); if (de && de.tipo === 'heroi' && H[de.id].guarda && !o.semGuarda) de.guarda = Math.min(H[de.id].guarda, (de.guarda || 0) + q); } alvo.vida -= v; alvo.semDano = 0; alvo.pisca = 1; if (op && alvo.rig && !alvo.rig.leve) { const dx = cp.x - op.x, dz = cp.z - op.z, dl = Math.hypot(dx, dz) || 1; tranco(alvo, dx / dl, dz / dl, clamp(v / (alvo.tipo === 'vilao' ? 70 : 34), .12, 1)); } if (alvo.aoDano) alvo.aoDano(v, de);
  if (time === 'h') { G.est.dano += v; if (de && de.id) { G.est[de.id] = (G.est[de.id] || 0) + v; } } else if (alvo === G.ctrl) { G.levou = Math.min(1, (G.levou || 0) + v / 110); treme(Math.min(.35, v / 160)); Som.toca('dano', .6); if (op) G.dirDano = { p: op.clone(), t: 1 }; }
  if (o.emp && alvo.tipo !== 'vilao' && !(alvo.st.root > 0)) { const d = alvo.pos.clone().sub(o.eo || op || alvo.pos).setY(0); if (d.lengthSq() > .001) alvo.imp.addScaledVector(d.normalize(), o.emp * (alvo.time === 'h' ? .8 : 1)); }
  if (time === 'h' && de === G.ctrl || (time === 'h' && Math.random() < .35)) numero(cp, v, o.crit ? '#ffe14a' : de === G.ctrl ? '#ffffff' : '#b9c2cf', o.crit); if (de === G.ctrl && de) G.acerto = .14;
  if (alvo.vida <= 0) { alvo.vida = 0; morre(alvo, de); } return v;
}
function numero(p, v, cor, g) { if (G.nums.length < 50) G.nums.push({ p: p.clone().add(v3(rnd(-.4, .4), rnd(.3, .8), rnd(-.4, .4))), v: typeof v === 'number' ? Math.round(v) : v, cor, t: .8, g }); }
function cura(alvo, v, de) { if (!alvo || alvo.caido || alvo.fora) return; if (de && de.arv) v *= curaArv(de); const a = Math.min(alvo.max - alvo.vida, v); alvo.vida += a; if (a > 1) { FX.aura(centro(alvo), '#6dffb0', .5, .22, 1.6, .6); if ((de === G.ctrl || alvo === G.ctrl) && a > 5) numero(centro(alvo), '+' + Math.round(a), '#6dffb0'); if (de && de.id) { G.est['c_' + de.id] = (G.est['c_' + de.id] || 0) + a; cargaUlt(de, a); } } return a; }
function morre(u, de) {
  if (u.tipo === 'heroi') { u.caido = true; u.lev = 0; u.st = {}; u.dash = null; if (u.voltar) u.voltar(true); FX.fumaca(u.pos, '#4a4a50', 5, 1, 1); if (G.aoCair) G.aoCair(u); return; }
  u.morto = true;
  if (u.tipo === 'soldado') { if (!u.amigo && G.ativo && de && de.tipo === 'heroi' && !de.caido) cura(de, 16); const c = centro(u), cM = u.corM || '#a24bff'; if (u.aoMorrer && !u.amigo) u.aoMorrer(); for (let i = 0; i < 14; i++) FX.aura({ x: c.x, y: c.y, z: c.z }, u.amigo ? '#ff4030' : cM, .55, .26, rnd(.4, 2.4), rnd(.5, 1.1)); FX.luz(c, cM, 2.5, .3); Som.toca('magia', .5); G.cenaR.remove(u.rig.g); solta(u.rig); G.sold = G.sold.filter(s => s !== u); G.us = G.us.filter(s => s !== u); G.mortes = (G.mortes || 0) + 1; }
  if (u === G.vil && G.aoVencer) G.aoVencer();
}
function area(p, r, v, de, o = {}) { const L = []; for (const e of inimigos(de)) { const d = distXZ(p, e.pos); if (d < r + e.r && Math.abs((p.y || 0) - e.pos.y) < Math.max(3.4, r)) { const q = dano(e, v * (o.cai ? 1 - .5 * clamp(d / r) : 1), de, Object.assign({ eo: p, o: o.semBarr ? null : v3(p.x, 1, p.z) }, o)); if (o.fn) o.fn(e); L.push(e); } } return L; }
function golpe(u, o) { // corpo a corpo em leque
  const L = [], f = frente(u); let n = 0; const es = inimigos(u).map(e => ({ e, d: distXZ(u.pos, e.pos) - e.r })).filter(x => x.d < o.r && Math.abs(u.pos.y - x.e.pos.y) < 2.6).sort((a, b) => a.d - b.d);
  for (const { e, d } of es) { const v = e.pos.clone().sub(u.pos).setY(0).normalize(); if (d > .5 && v.dot(f) < (o.ang === undefined ? .35 : o.ang)) continue; if (o.max && n >= o.max) break; n++; let k = o.dmg; const costas = frente(e).dot(v) > .4; if (o.costas && costas) k *= o.costas; dano(e, k, u, { emp: o.emp, crit: o.costas && costas }); if (o.fn) o.fn(e, k); FX.faiscas(centro(e).lerp(centro(u), .2), o.cor || '#ffffff', o.fa || 7, 5, .28, .13); L.push(e); }
  if (n && u === G.ctrl) { const k = clamp(o.dmg / 60, .5, 1.4); u.hs = .05 * k; for (const e of L) e.hs = .07 * k; treme(.07 * k); } // no impacto tudo segura por um instante
  if (n) Som.toca(o.som || (o.dmg >= 48 ? 'pesado' : 'soco')); else Som.toca('corte', .4); return L;
}
// projéteis
const MATP = {}; const matP = (c, k = 2.4) => MATP[c + k] || (MATP[c + k] = new THREE.MeshBasicMaterial({ color: C(c).clone().multiplyScalar(k) })), matS = c => MATP['s' + c] || (MATP['s' + c] = new THREE.MeshStandardMaterial({ color: C(c), roughness: .5, metalness: .3 }));
const FORMA = {
  bola: () => esfera(12), flecha: () => geo('pf', () => { const m = new Molde(); m.add(cil(6), T('#fff'), { r: [Math.PI / 2, 0, 0], s: [.16, 5, .16] }); m.add(cone(5), T('#fff'), { p: [0, 0, 3], r: [Math.PI / 2, 0, 0], s: [.5, 1.6, .5] }); return m.geo(); }),
  carta: () => geo('pc', () => new THREE.BoxGeometry(1.1, .1, 1.7)), lamina: () => geo('pl2', () => new THREE.RingGeometry(1.4, 2.4, 20, 1, .5, 2.14).rotateX(-Math.PI / 2)), estaca: () => geo('pe', () => new THREE.ConeGeometry(.55, 5, 5).rotateX(Math.PI / 2)), pedra: () => geo('pd', () => new THREE.DodecahedronGeometry(1, 0)),
  missil: () => geo('pm', () => { const m = new Molde(); m.add(cil(8), T('#fff'), { r: [Math.PI / 2, 0, 0], s: [.6, 3, .6] }); m.add(cone(8), T('#fff'), { p: [0, 0, 2.1], r: [Math.PI / 2, 0, 0], s: [.6, 1.2, .6] }); return m.geo(); }), lanca: () => geo('plc', () => { const m = new Molde(); m.add(cil(6), T('#fff'), { r: [Math.PI / 2, 0, 0], s: [.18, 7, .18] }); m.add(loft([[0, .3, .1], [.8, .7, .15], [2.4, .02, .02]], { nu: 6, nv: 6 }).rotateX(Math.PI / 2).applyMatrix4(new THREE.Matrix4().makeScale(1, 1, 1)), T('#fff'), { p: [0, 0, 3.4] }); return m.geo(); })
};
function tiro(u, o) {
  const p = (o.de || mao(u, o.mao)).clone(), d = (o.dir || dirMira(u, p)).clone().normalize(), kc = clamp((o.dmg || o.explD || 20) / 38, .4, 1.5); if (!o.semCoice) { coice(u, kc); if (!o.de || p.distanceTo(u.pos) < 3) FX.disparo(p, d, o.cor, kc, u); } if (o.esp) d.add(v3(rnd(-o.esp, o.esp), rnd(-o.esp, o.esp) * .6, rnd(-o.esp, o.esp))).normalize();
  const m = new THREE.Mesh(FORMA[o.forma || 'bola'](), o.solido ? matS(o.cor) : matP(o.cor, o.k)); m.scale.setScalar(o.tam || .13); m.position.copy(p); m.lookAt(p.clone().add(d)); G.cenaR.add(m);
  const b = Object.assign({ m, pos: p, vel: d.multiplyScalar(o.v || 30), r: .18, vida: 2.2, time: u.time, dono: u, hit: new Set(), rastro: .02, rt: 0 }, o); b.de = u; b.cor = o.cor; if (u.time === 'h') b.cx = Object.assign({}, CX, { p: 'lon' }); G.proj.push(b); return b;
}
function fimP(b, p, alvo) { b.fim = true; if (b.explR) { FX.explosao(p, b.cor, b.explR); Som.toca('expl', .5); area(p, b.explR, b.explD || b.dmg, b.de, { emp: b.emp, cai: true, fn: b.fn, o: b.oIni }); if (b.time === 'h' || distXZ(p, G.ctrl ? G.ctrl.pos : p) < 12) treme(.12); } else FX.faiscas(p, b.cor, 5, 3.5, .25, .1); if (b.aoFim) b.aoFim(p, alvo); }
function passoProj(dt, dtE, dtV = dtE) {
  for (const b of G.proj) { CX = b.cx || null;
    const t = b.time === 'e' ? b.de === G.vil ? dtV : dtE : dt; if (t <= 0 || G.congT > 0 && b.time === 'e' && b.de && b.de.tipo === 'soldado') continue; b.vida -= t; if (b.atraso > 0) { b.atraso -= t; continue; }
    if (b.busca && b.alvo && !b.alvo.morto && !b.alvo.caido) { const d = centro(b.alvo).sub(b.pos).normalize(), s = b.vel.length(); b.vel.normalize().lerp(d, 1 - Math.exp(-b.busca * t)).normalize().multiplyScalar(s); }
    if (b.g) b.vel.y -= b.g * t; const n = Math.max(1, Math.ceil(b.vel.length() * t / .5)); 
    for (let i = 0; i < n && !b.fim; i++) {
      const a = b.pos.clone(); b.pos.addScaledVector(b.vel, t / n);
      if (b.time === 'e' && !b.fura) { const w = barreira(a, b.pos, 'e'); if (w) { bateBarr(w, b.dmg || b.explD || 10, b.pos); b.fim = true; if (b.explR) FX.explosao(b.pos, b.cor, b.explR * .6); break; } }
      for (const e of b.cura ? [...inimigos(b.de), ...aliados(b.de).filter(h => h !== b.de && h.vida < h.max)] : inimigos(b.de)) {
        if (b.hit.has(e)) continue; const y = clamp(b.pos.y, e.pos.y + .25, e.pos.y + e.alt), dx = b.pos.x - e.pos.x, dz = b.pos.z - e.pos.z, dy = b.pos.y - y; if (dx * dx + dz * dz + dy * dy > (b.r + e.r) * (b.r + e.r)) continue;
        b.hit.add(e); if (e.time === b.time) { cura(e, b.cura, b.de); FX.anel(centro(e), '#6dffb0', .9, .3, centro(e).y); b.fim = true; break; }
        const cab = b.pos.y > e.pos.y + e.alt * .82; if (!b.explR) { dano(e, b.dmg * (cab && b.cabeca ? b.cabeca : 1), b.de, { emp: b.emp, crit: cab && b.cabeca, o: a }); if (b.fn) b.fn(e, b); Som.toca(b.som || 'soco', .35); } if (!b.atravessa || b.explR) { fimP(b, b.pos, e); break; } FX.faiscas(b.pos, b.cor, 6, 4, .3, .12);
      }
      if (b.fim) break; if (b.pos.y < .06 && !semPiso(b.pos.x, b.pos.z) || (!b.fantasma && noObst(b.pos.x, b.pos.y, b.pos.z)) || (G.cena.teto && b.pos.y > G.cena.teto + .5)) { if (b.pos.y < .06 && !semPiso(b.pos.x, b.pos.z)) b.pos.y = .1; fimP(b, b.pos); }
    }
    b.m.position.copy(b.pos); if (b.gira) b.m.rotateY(b.gira * t); else if (b.vel.lengthSq() > .1) b.m.lookAt(b.pos.clone().add(b.vel)); b.rt -= t; if (b.rt <= 0 && b.rastro) { b.rt = b.rastro; FX.aura(b.pos, b.cor, .04, (b.tam || .13) * 2.4, 0, .22, .7); if (b.fumo) FX.fumaca(b.pos, '#77757c', 1, .35, .6, .2, .3); } if (b.passo) b.passo(b, t); if (b.vida <= 0 && !b.fim) { if (b.explR) fimP(b, b.pos); else b.fim = true; }
  }
  CX = null; G.proj = G.proj.filter(b => { if (b.fim) G.cenaR.remove(b.m); return !b.fim; });
}
function raioReto(u, o) { // acerto instantâneo
  const a = o.de || mao(u, o.mao), d = dirMira(u, a); { const kc = clamp((o.dmg || 20) / 38, .4, 1.8); coice(u, kc); FX.disparo(a, d, o.cor || '#ffffff', kc, u); } let L = o.alc || 40; for (let s = .5; s < L; s += .4) { const x = a.x + d.x * s, y = a.y + d.y * s, z = a.z + d.z * s; if (y < 0 && !semPiso(x, z) || noObst(x, y, z)) { L = s; break; } }
  const es = []; for (const e of inimigos(u)) { const c = centro(e), t = c.clone().sub(a).dot(d); if (t < 0 || t > L + 1) continue; const q = a.clone().addScaledVector(d, t), y = clamp(q.y, e.pos.y + .1, e.pos.y + e.alt), D = Math.hypot(q.x - e.pos.x, q.z - e.pos.z, q.y - y); if (D < e.r + (o.larg || .15)) es.push({ e, t, cab: q.y > e.pos.y + e.alt * .82 }); } es.sort((x, y) => x.t - y.t);
  for (const h of o.fura ? es : es.slice(0, 1)) { dano(h.e, o.dmg * (h.cab && o.cabeca ? o.cabeca : 1), u, { crit: h.cab && o.cabeca, emp: o.emp }); if (o.fn) o.fn(h.e); } if (!o.fura && es[0]) L = Math.min(L, es[0].t);
  const b = a.clone().addScaledVector(d, L); if (o.vis !== 0) (o.vis || ((x, y) => FX.feixe(x, y, o.cor, o.w || .04, .12)))(a, b); FX.faiscas(b, o.cor || '#fff', 5, 3, .25, .1); return { a, b, es };
}
function zona(o) { const z = Object.assign({ t: 0, tk: 0, iv: .5, v: G.quem, cx: CX }, o); if (z.vis) { z.m = z.vis; G.cenaR.add(z.m); } G.zonas.push(z); return z; }
function passoZonas(dt, soVil) { for (const z of G.zonas) { if (soVil && !z.v) continue; CX = z.cx; z.t += dt; z.tk -= dt; if (z.segue) z.pos.copy(z.segue.pos); if (z.anda) z.anda(z, dt); if (z.tk <= 0) { z.tk = z.iv; z.fn(z); } if (z.m) { z.m.position.set(z.pos.x, z.m.position.y, z.pos.z); if (z.gira) z.m.rotation.y += z.gira * dt; if (z.m.material && z.m.material.transparent && z.op) z.m.material.opacity = z.op * Math.min(1, (z.d - z.t) * 2, z.t * 5); } if (z.t >= z.d || z.mata) { z.mata = true; if (z.m) G.cenaR.remove(z.m); if (z.fim) z.fim(z); } } CX = null; G.zonas = G.zonas.filter(z => !z.mata); }
const disco = (r, cor, op = .4, k = 1.2) => { const m = new THREE.Mesh(geo('dsc', () => new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2)), FX.mat(cor, k, op)); m.scale.set(r, 1, r); m.position.y = .07; return m; };
function runa(r, cor) { const g = new THREE.Group(), m = FX.mat(cor, 2.2, .9); for (const [a, b] of [[.96, 1], [.74, .77], [.44, .46]]) g.add(new THREE.Mesh(new THREE.RingGeometry(a, b, 56), m)); for (let i = 0; i < 2; i++) { const q = new THREE.Mesh(new THREE.RingGeometry(.74, .77, 3 + i), m); q.rotation.z = i * .8; g.add(q); } for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, q = new THREE.Mesh(new THREE.PlaneGeometry(.05, .13), m); q.position.set(Math.cos(a) * .86, Math.sin(a) * .86, 0); q.rotation.z = a + i; g.add(q); } g.scale.setScalar(r); g.userData.m = m; return g; }
// aviso no chão + golpe do inimigo
function aviso(u, p, r, d, fn, linha, cor) { const a = { p: v3(p.x, 0, p.z), r, linha: linha && v3(linha.x, 0, linha.z), t: d }; a.fx = FX.marca(p, r, d, cor, linha); a.fn = fn; a.u = u; G.avisos.push(a); return a; }
const noAviso = (q, a, k = .6) => { if (!a.linha) return distXZ(q, a.p) < a.r + k; const dx = a.linha.x - a.p.x, dz = a.linha.z - a.p.z, L = dx * dx + dz * dz, t = clamp(((q.x - a.p.x) * dx + (q.z - a.p.z) * dz) / L); return Math.hypot(q.x - a.p.x - dx * t, q.z - a.p.z - dz * t) < a.r + k; };
function passoAvisos(dtE, dtV = dtE) { for (const a of G.avisos) { const dt = a.u === G.vil ? dtV : dtE; a.fx.pausa = dt <= 0; a.t -= dt; if (a.t <= 0) { a.fim = true; a.fx.mata = true; if (a.u && a.u.morto) continue; a.u === G.vil ? comoVil(() => a.fn(a)) : a.fn(a); } } G.avisos = G.avisos.filter(a => !a.fim); }
const noArea = (a, v, u, o = {}) => { for (const h of vivos()) if (noAviso(h.pos, a, h.r * .7) && (!o.alto || h.pos.y < o.alto)) { dano(h, v, u, o); if (o.fn) o.fn(h); } };
// movimento
function empurraObst(u) {
  const L = G.cena.lim; for (const o of G.cena.obst) { if (u.pos.y > o.h - .3) continue; const dx = u.pos.x - o.x, dz = u.pos.z - o.z; if (dx * dx + dz * dz > (o.R + u.r) * (o.R + u.r)) continue; if (o.r) { const d = Math.hypot(dx, dz) || .01, k = o.r + u.r - d; if (k > 0) { u.pos.x += dx / d * k; u.pos.z += dz / d * k; u.enc = 1; } } else { const lx = dx * o.c - dz * o.s, lz = dx * o.s + dz * o.c, px = o.hx + u.r - Math.abs(lx), pz = o.hz + u.r - Math.abs(lz); if (px > 0 && pz > 0) { let ax = 0, az = 0; if (px < pz) ax = px * Math.sign(lx || 1); else az = pz * Math.sign(lz || 1); u.pos.x += ax * o.c + az * o.s; u.pos.z += -ax * o.s + az * o.c; u.enc = 1; } } }
  u.pos.x = clamp(u.pos.x, -L[0], L[0]); u.pos.z = clamp(u.pos.z, -L[1], L[1]);
}
// Na DLC existe o vazio: G.cena.piso(x, z) diz se há chão. Fora dele, quem está a pé cai.
const semPiso = (x, z) => !!(G.cena.piso && !G.cena.piso(x, z));
function chaoEm(u) { let y = G.cena.piso && (u.pos.y < -.6 || semPiso(u.pos.x, u.pos.z)) ? -60 : 0; for (const o of G.cena.obst) if (o.h < 3.2 && u.pos.y >= o.h - .35) { const dx = u.pos.x - o.x, dz = u.pos.z - o.z; if (dx * dx + dz * dz > (o.R + .2) * (o.R + .2)) continue; if (o.r ? Math.hypot(dx, dz) < o.r : Math.abs(dx * o.c - dz * o.s) < o.hx + .15 && Math.abs(dx * o.s + dz * o.c) < o.hz + .15) y = Math.max(y, o.h); } return y; }
function move(u, dir, dt) { // dir: desejo de movimento (0..1)
  if (G.cena.desvia) dir = G.cena.desvia(u, dir);
  const s = u.st, preso = s.stun > 0 || s.root > 0 || u.caido || (u.trava > 0 && !(u.andaUlt > G.t)); let v = u.velB * val(u, 'spd') * (s.slow > 0 ? 1 - (s.slowK || .4) : 1); if (u.trava > 0) u.trava -= dt;
  if (u.dash) { const d = u.dash; d.t -= dt; u.vel.x = d.v.x; u.vel.z = d.v.z; if (d.v.y) u.vel.y = d.v.y, d.v.y = 0; if (d.passo) d.passo(dt); if (d.t <= 0) { u.dash = null; u.vel.multiplyScalar(.3); if (d.fim) d.fim(); } }
  else { const k = u.pos.y > .3 && !u.prancha && !u.voa ? 4 : 11, tx = preso ? 0 : dir.x * v, tz = preso ? 0 : dir.z * v; u.vel.x = damp(u.vel.x, tx, k, dt); u.vel.z = damp(u.vel.z, tz, k, dt); }
  u.pos.x += (u.vel.x + u.imp.x) * dt; u.pos.z += (u.vel.z + u.imp.z) * dt; const e = Math.exp(-6 * dt); u.imp.multiplyScalar(e);
  const ch = chaoEm(u);
  if ((u.prancha || u.voa) && !u.caido) { const alvo = clamp(u.altV === undefined ? 1.2 : u.altV, .5, Math.min(7, (G.cena.teto || 20) - 2.4)); u.vel.y = 0; u.pos.y = damp(u.pos.y, Math.max(alvo, ch + .4), 5, dt); u.apoiado = false; }
  else { u.vel.y -= 21 * dt; u.pos.y += u.vel.y * dt; if (u.pos.y <= ch) { u.pos.y = ch; if (u.vel.y < -9 && u.aoCairChao) u.aoCairChao(); u.vel.y = Math.max(0, u.vel.y); u.chao = true; } else u.chao = u.pos.y - ch < .05; u.apoiado = u.pos.y - ch < .2; if (G.cena.teto && u.pos.y > G.cena.teto - 2) { u.pos.y = G.cena.teto - 2; u.vel.y = Math.min(0, u.vel.y); } }
  u.enc = 0; empurraObst(u); const f = frente(u); u.frente = Math.hypot(u.vel.x, u.vel.z) > .5 && f.x * u.vel.x + f.z * u.vel.z < -.5 ? -1 : 1;
}
function separa() { const L = G.us.filter(u => !u.morto && !u.fora && !u.some), n = L.length; let rm = 0; for (const u of L) if (u.r > rm) rm = u.r; if (n > 40) L.sort((p, q) => p.pos.x - q.pos.x); /* em fila por x, só os vizinhos se comparam */ for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const a = L[i], b = L[j]; if (n > 40 && b.pos.x - a.pos.x > a.r + rm + .3) break; if (a.dash || b.dash || Math.abs(a.pos.y - b.pos.y) > 1.6) continue; const dx = b.pos.x - a.pos.x, dz = b.pos.z - a.pos.z, d = Math.hypot(dx, dz) || .01, k = (a.r + b.r) * .95 - d; if (k > 0) { const wa = a.tipo === 'vilao' ? .1 : .5, wb = b.tipo === 'vilao' ? .1 : .5; a.pos.x -= dx / d * k * wa; a.pos.z -= dz / d * k * wa; b.pos.x += dx / d * k * wb; b.pos.z += dz / d * k * wb; } } }
function tempos(u, dt) {
  for (const k in u.st) if (k.slice(-1) !== 'K' && u.st[k] > 0) u.st[k] -= dt; u.mods = u.mods.filter(m => (m.t -= dt) > 0); u.semDano += dt;
  const at = val(u, 'atk') * (u.pvel || 1); for (const k in u.cd) if (u.cd[k] > 0 && (k !== 'x' || u.el)) u.cd[k] = Math.max(0, u.cd[k] - dt * (k === 'a' ? at : 1));
  if (u.reflete > 0) u.reflete -= dt; if (u.tempF) { u.tempF.t -= dt; if (u.tempF.t <= 0) { const f = u.tempF.fim; u.tempF = null; f(); } }
  if (u.tipo === 'heroi' && !u.caido && u.semDano > 5) u.vida = Math.min(u.max, u.vida + 13 * dt);
}
function visual(u, dt) {
  const r = u.rig; if (!r) return; r.g.position.copy(u.pos); u.yawV = u.yawV === undefined ? u.yaw : u.yawV + angDif(u.yawV, u.yaw) * (1 - Math.exp(-16 * dt)); r.g.rotation.y = u.yawV; if (r.leve) { u.pisca = Math.max(0, (u.pisca || 0) - dt * 7); return; } u.combate = G.ativo && !u.caido; if (u.hs > 0) { u.hs -= dt; anima(u, dt * .06); } else anima(u, dt); if (u.tipo === 'heroi' || u.tipo === 'vilao') passosSom(u);
  u.pisca = Math.max(0, (u.pisca || 0) - dt * 7); const f = r.mat.userData.flash.value; const s = u.st;
  if (u.pisca > 0) u.id === 'gelc' || u.id === 'gelcrex' ? f.set(.75, .95, 1, u.pisca * .3) : f.set(1, .55, .5, u.pisca * .45); else if (u.reflete > 0) f.set(.6, .2, 1, .5 + .3 * Math.sin(G.t * 14)); else if (s.root > 0) f.set(1, .45, .1, .25); else if (s.vib > 0) f.set(.6, .25, 1, .26 + .1 * Math.sin(G.t * 9)); else if (s.vuln > 0) f.set(.3, .7, 1, .14); else if (u.brilho) f.set(...u.brilho); else if (u.mods && u.mods.some(m => m.n === 'soro')) f.set(.35, 1, .2, .16 + .07 * Math.sin(G.t * 10)); else f.w = 0;
}
