// ----- níveis de herói e árvore de habilidades -----
// Cada 20.000 de dano ou cura que o herói faz vale um nível. Cada nível novo dá pontos para gastar na árvore.
const XP_NV = 20000, NV_MAX = 75, NV_ARV = 50;
let nvMem = {}; try { nvMem = JSON.parse(localStorage.getItem('testefusion_niveis')) || {}; } catch (e) { }
const gravaNv = () => { try { localStorage.setItem('testefusion_niveis', JSON.stringify(nvMem)); } catch (e) { } };
const nvDo = id => { let d = nvMem[id]; if (!d || typeof d !== 'object') d = nvMem[id] = { xp: 0, a: {} }; if (!(d.xp >= 0)) d.xp = 0; if (!d.a || typeof d.a !== 'object') d.a = {}; return d; };
const nvDe = id => Math.min(NV_MAX, 1 + Math.floor(nvDo(id).xp / XP_NV));
// os pontos são divididos entre os níveis para toda árvore ficar completa exatamente no nível NV_ARV
const ptsNv = (id, n) => Math.floor(arvore(id).reduce((s, q) => s + q.max, 0) * (Math.min(n, NV_ARV) - 1) / (NV_ARV - 1));
// depois da árvore completa, cada nível dá 2% de dano, cura e vida
const extraNv = n => .02 * Math.max(0, n - NV_ARV);
const comArvore = () => [...ORDEM, 'clock', 'reverso', 'lightblade'];
const heroisArv = () => [...ORDEM, ...(clkLivre() ? ['clock'] : []), ...(revLivre() ? ['reverso'] : []), ...(lbLivre() ? ['lightblade'] : [])];

const ICO = {
  mun: '<path d="M4 21V9c0-3 1-5 2.500-6.500C8 4 9 6 9 9v12zM4 17h5M15 21V9c0-3 1-5 2.500-6.500C19 4 20 6 20 9v12zM15 17h5"/>',
  fis: '<path d="M7 11V7.500a1.500 1.500 0 0 1 3 0V6a1.500 1.500 0 0 1 3 0v1a1.500 1.500 0 0 1 3 0v1.500a1.500 1.500 0 0 1 3 0V14c0 4-2.500 7-6.500 7S5 18.500 5 15v-2.500A1.500 1.500 0 0 1 7 11zM10 7.500V11M13 7v4M16 8.500V11"/>',
  fis2: '<path d="M13 2 4 14h6l-1 8 10-13h-7z"/>', lon: '<circle cx="12" cy="12" r="7.500"/><path d="M12 1.500v6M12 16.500v6M1.500 12h6M16.500 12h6"/>', lon2: '<path d="M3 21 20 4M12 4h8v8M4 14l6 6"/>',
  vel: '<path d="M4 6l6 6-6 6M12 6l6 6-6 6"/>', hab: '<path d="M12 2l2.600 6.700L21.500 11l-6.900 2.300L12 20l-2.600-6.700L2.500 11l6.900-2.300z"/>', rec: '<path d="M20 12a8 8 0 1 1-2.500-5.800M20 2.500v5h-5"/>',
  ult: '<path d="M12 22c-4.500 0-7.500-3-7.500-7 0-5 5-6.500 5.500-13 4.500 2.500 5 6 4.500 8.500 1-.3 1.800-1.200 2-2.500 2 2 3 4.500 3 7 0 4-3 7-7.500 7z"/>', carga: '<path d="M4 8h14v8H4zM21 10.500v3M7 10.500v3M10 10.500v3M13 10.500v3"/>',
  vida: '<path d="M12 21C5 15.500 2.500 12 2.500 8.500a4.700 4.700 0 0 1 9.500-1.200 4.700 4.700 0 0 1 9.500 1.200C21.500 12 19 15.500 12 21z"/>', def: '<path d="M12 2l8 3v6c0 5-3.300 8.700-8 11-4.700-2.300-8-6-8-11V5z"/>', cura: '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>',
  area: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="9.500"/><path d="M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3"/>', eco: '<circle cx="12" cy="12" r="2.500"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="10"/>', stun: '<path d="M3 9h7l-6 7h7M14 5h6l-5 6h6"/>',
  slow: '<path d="M6 2.500h12M6 21.500h12M7 3v4l5 5 5-5V3M7 21v-4l5-5 5 5v4"/>', marca: '<path d="M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6M12 8v8M8 12h8"/>', vamp: '<path d="M12 2.500C16 8 18.500 11 18.500 14.500a6.500 6.500 0 0 1-13 0C5.500 11 8 8 12 2.500zM9 15a3 3 0 0 0 3 3"/>',
  forca: '<path d="M12 3l7 7h-4v5H9v-5H5zM8 20h8"/>', equipe: '<circle cx="8" cy="8" r="3.500"/><circle cx="17" cy="9" r="2.700"/><path d="M1.500 20c0-4 3-6.500 6.500-6.500s6.500 2.500 6.500 6.500M16.500 14c3.500 0 6 2 6 5.500"/>', mais: '<path d="M4 8h11v12H4zM8 8V4h12v12h-5M9.500 11v6M6.500 14h6"/>', dur: '<circle cx="12" cy="12" r="9"/><path d="M12 6.500V12l4 3"/>'
};
// O que cada melhoria faz: k é o valor por ponto, t escreve o efeito com r pontos
const nPct = (k, r) => `${Math.round(k * r * 100)}%`, nDec = v => String(Math.round(v * 10) / 10).replace('.', ',');
const MELH = {
  dano: { k: .1, ic: 'hab', t: (k, r) => `+${nPct(k, r)} de dano` }, area: { k: .08, ic: 'area', t: (k, r) => `+${nPct(k, r)} de alcance` },
  eco: { k: .2, ic: 'eco', t: (k, r) => `solta uma segunda explosão com ${nPct(k, r)} do dano` }, stun: { k: .4, ic: 'stun', t: (k, r) => `atordoa quem é atingido por ${nDec(k * r)} s` },
  slow: { k: 1, ic: 'slow', t: (k, r) => `deixa os atingidos lentos por ${nDec(k * r)} s` }, fogo: { k: 5, ic: 'ult', t: (k, r) => `os atingidos perdem ${k * r} de vida por segundo durante 3 s` },
  marca: { k: .05, ic: 'marca', t: (k, r) => `os atingidos recebem mais ${nPct(k, r)} de dano por 4 s` }, vamp: { k: .06, ic: 'vamp', t: (k, r) => `recupera em vida ${nPct(k, r)} do dano que causar` },
  defesa: { k: .08, ic: 'def', t: (k, r) => `ao usar, recebe menos ${nPct(k, r)} de dano por 5 s` }, rapido: { k: .08, ic: 'vel', t: (k, r) => `ao usar, anda ${nPct(k, r)} mais rápido por 5 s` },
  forca: { k: .08, ic: 'forca', t: (k, r) => `ao usar, causa mais ${nPct(k, r)} de dano por 5 s` }, cura: { k: 20, ic: 'vida', t: (k, r) => `ao usar, recupera ${k * r} de vida` },
  curaeq: { k: 12, ic: 'cura', t: (k, r) => `ao usar, a equipe recupera ${k * r} de vida` }, equipe: { k: .05, ic: 'equipe', t: (k, r) => `ao usar, a equipe causa mais ${nPct(k, r)} de dano por 5 s` },
  time: { k: .06, ic: 'def', t: (k, r) => `ao usar, a equipe recebe menos ${nPct(k, r)} de dano por 5 s` }, curap: { k: .12, ic: 'cura', t: (k, r) => `cura ${nPct(k, r)} mais` },
  carga: { k: .03, ic: 'carga', t: (k, r) => `ao usar, enche ${nPct(k, r)} da ultimate` }, dur: { k: .12, ic: 'dur', t: (k, r) => `dura ${nPct(k, r)} mais` },
  escudo: { k: 100, ic: 'def', t: (k, r) => `aguenta mais ${k * r} de dano` }, mais: { k: 1, ic: 'mais', t: (k, r, o) => `+${k * r} ${k * r > 1 ? o[1] : o[0]}` }
};
// Melhorias próprias de cada poder: [melhoria do poder, nome da segunda, efeito da segunda, quantidade]
const PODER = {
  fern: { e: ['dano', 'Punho radioativo', 'fogo'], q: ['dano area', 'Onda atômica', 'eco'], c: ['dano area', 'Pouso de impacto', 'stun'], x: ['dano area', 'Chuva radioativa', 'fogo'] },
  glilda: { e: ['dano', 'Embalo', 'rapido'], q: ['dano', 'Ritmo de luta', 'vamp'], c: ['dano', 'Quebra-guarda', 'marca'], x: ['dano', 'Intocável', 'defesa'] },
  garraveloz: { e: ['dano', 'Aceleração', 'forca'], q: ['rapido', 'Fôlego', 'cura'], c: ['dano', 'Choque paralisante', 'slow'], x: ['equipe', 'Tempo para respirar', 'curaeq'] },
  lang: { e: ['dano', 'Correntes pesadas', 'marca'], q: ['escudo', 'Proteção do mestre', 'time'], c: ['area', 'Magia devolvida', 'vamp'], x: ['dano', 'Fogo de dragão', 'fogo'] },
  shurick: { e: ['dano', 'Caçada', 'vamp'], q: ['defesa', 'Nanotecido', 'cura'], c: ['dano area', 'Vibração', 'slow'], x: ['dano area', 'Traje recarregado', 'defesa'] },
  felix: { e: ['rapido', 'Pelas costas', 'forca'], q: ['dano', 'Ponto fraco', 'marca'], c: ['mais', 'Energia do além', 'cura', [1, 'alvo', 'alvos']], x: ['dano', 'Aplausos', 'vamp'] },
  max: { e: ['dano area', 'Cartas em brasa', 'fogo'], q: ['dano', 'Passo de dança', 'rapido'], c: ['mais', 'Carta marcada', 'marca', [2, 'carta', 'cartas']], x: ['dano area', 'Sorte grande', 'equipe'] },
  viraka: { e: ['mais', 'Solo animado', 'equipe', [1, 'roqueiro', 'roqueiros']], q: ['dur', 'Gosma que cura', 'curaeq'], c: ['dano', 'Riff pesado', 'slow'], x: ['equipe', 'Bis!', 'curaeq'] },
  cientista: { e: ['curap', 'Drone protetor', 'time'], q: ['dano area', 'Ácido', 'fogo'], c: ['dur', 'Dose para todos', 'curaeq'], x: ['dano', 'Fome de fera', 'vamp'] },
  fraslayer: { e: ['mais', 'Balas quentes', 'fogo', [1, 'bala', 'balas']], q: ['dano', 'Fumaça grossa', 'slow'], c: ['dano area', 'Pólvora extra', 'eco'], x: ['mais', 'Tiro marcado', 'marca', [1, 'tiro', 'tiros']] },
  hyneon: { e: ['curap', 'Nota longa', 'dur'], q: ['dano area', 'Holofote', 'marca'], c: ['mais', 'Chuva de brilho', 'curaeq', [4, 'plasmoide', 'plasmoides']], x: ['dano', 'Coro da plateia', 'curap'] },
  mira: { e: ['rapido', 'Embalo sônico', 'forca'], q: ['dano', 'Impacto mental', 'stun'], c: ['dano', 'Olhar em brasa', 'fogo'], x: ['dano', 'Pele de aço', 'defesa'] },
  shadow: { e: ['dano area', 'Sombra grudenta', 'slow'], q: ['mais', 'Sombras famintas', 'vamp', [1, 'clone', 'clones']], c: ['mais', 'Ossos quebrados', 'marca', [1, 'alvo', 'alvos']], x: ['dano', 'Escamas de drake', 'defesa'] },
  peter: { e: ['mais', 'Gelo grudento', 'slow', [2, 'estaca', 'estacas']], q: ['dano', 'Punho pesado', 'marca'], c: ['dano area', 'Abraço do Slicer', 'vamp'], x: ['dano', 'Casca grossa', 'defesa'] },
  lix: { e: ['dano area', 'Ferida dimensional', 'marca'], q: ['dano', 'Escudo dimensional', 'time'], c: ['mais', 'Pedras pesadas', 'slow', [4, 'pedra', 'pedras']], x: ['mais', 'Meteoros gigantes', 'dano area', [2, 'meteoro', 'meteoros']] },
  clock: { e: ['area', 'Areia infinita', 'dur'], q: ['cura', 'Segunda chance', 'defesa'], c: ['equipe', 'Tempo é dinheiro', 'carga'], x: ['dano', 'Hora extra', 'time'] },
  lightblade: { e: ['mais', 'Penas em brasa', 'fogo', [1, 'mini fênix', 'mini fênix']], q: ['dano', 'Metal derretido', 'marca'], c: ['dano area', 'Manto de fogo', 'defesa'], x: ['dano', 'Chama da vida', 'cura'] },
  megafire: { fogoe: ['dano'], fogoc: ['dano dur'], trovaoe: ['dano area'], trovaoc: ['dano'], solare: ['dano'], solarc: ['dano fogo'], plantae: ['curap dur'], plantac: ['mais', 0, 0, [1, 'lobo', 'lobos']], geloe: ['dano area'], geloc: ['mais', 0, 0, [1, 'flecha', 'flechas']], ventoe: ['dur'], ventoc: ['dano'], terrae: ['dano area'], terrac: ['dano defesa'] },
  reverso: { fogoe: ['time'], fogoc: ['curap dur'], trovaoe: ['dano area'], trovaoc: ['dano equipe'], solare: ['defesa'], solarc: ['dano'], plantae: ['dano curap'], plantac: ['dano'], geloe: ['dano area'], geloc: ['dano fogo'], ventoe: ['curaeq'], ventoc: ['dano'], terrae: ['curaeq'], terrac: ['dano defesa'] }
};
const SO_PERTO = ['glilda', 'felix', 'viraka'], SO_LONGE = ['lang', 'fraslayer', 'hyneon', 'shadow', 'lix', 'cientista'], FILA_EL = ['fogo', 'trovao', 'solar', 'planta', 'gelo', 'vento', 'terra'];
// monta a árvore de um herói: x e y em % do quadro. f é a lista de [chave do bônus, valor por ponto]
const ARV = {}; function arvore(id) {
  if (ARV[id]) return ARV[id]; const h = H[id], P = PODER[id], L = [], frase = s => s[0].toUpperCase() + s.slice(1);
  const no = (id, x, y, n, ic, max, f, tx, pai, min, o) => L.push(Object.assign({ id, x, y, n, ic, max, f, tx, pai: pai || [], min: min || 1 }, o));
  const poder = (id, x, y, n, k, tipos, qt, pai, o) => { const T = tipos.split(' ').map(t => [t, t === 'mais' ? qt[0] : MELH[t].k]); no(id, x, y, n, MELH[T[0][0]].ic, 3, T.map(([t, v]) => [`${k}.${t}`, v]), r => frase(T.map(([t, v]) => MELH[t].t(v, r, qt && qt.slice(1))).join(' e ')), pai, 1, o); };
  const fis = (x, y, o) => no('fis', x, y, 'Força bruta', 'fis', 5, [['fis', .05]], r => `+${r * 5}% de dano físico, nos golpes de perto`, [], 1, o), lon = (x, y, o) => no('lon', x, y, 'Mira firme', 'lon', 5, [['lon', .05]], r => `+${r * 5}% de dano à distância, em tiros e raios`, [], 1, o);
  const vel = (x, y, pai, o) => no('vel', x, y, 'Mãos rápidas', 'vel', 3, [['vel', .05]], r => `Ataca ${r * 5}% mais rápido`, pai, 1, o), vida = (x, y, o) => no('vida', x, y, 'Mais vida', 'vida', 5, [['vida', .06]], r => `+${r * 6}% de vida máxima`, [], 1, o);
  const def = (x, y, pai, o) => no('def', x, y, 'Pele dura', 'def', 3, [['def', .04]], r => `Recebe ${r * 4}% menos dano`, pai, 2, o), cura = (x, y, pai, o) => no('cura', x, y, 'Mãos que curam', 'cura', 4, [['cura', .08]], r => `+${r * 8}% de cura`, pai, 1, o);
  // linha de munição: só para quem gasta munição ao atirar
  const mun = x => { const m = h.mun, um = m && !m.tipos; no('mun', x, h.el ? 25 : 27, 'Mais munição', 'mun', 5, [['mun', .1]], r => `+${r * 10}% de munição${um ? `: ${munArv({ arv: { mun: r * .1 } }, m.max)} ${m.n.toLowerCase()}` : h.el ? ' em todos os elementos que atiram' : ' nos dois tipos de bala'}`, [], 1, h.el ? { solto: 1, topo: 'Munição', cor: '#dfe4ec' } : {});
    no('mrec', x, h.el ? 53 : 55, 'Recarga veloz', 'rec', 3, [['mrec', .1]], r => `Recarrega a munição ${r * 10}% mais rápido`, ['mun']); no('meco', x, 83, 'Tiro econômico', 'mais', 3, [['meco', .08]], r => `${r * 8}% de chance de atirar sem gastar munição`, ['mrec']); };
  if (h.el) {
    const s = { solto: 1 }, X = i => 7 + i * 12.300; mun(X(7)); FILA_EL.forEach((e, i) => { const E = h.el[e]; poder(e + 'e', X(i), 25, E.e.n, e + 'e', P[e + 'e'][0], P[e + 'e'][3], [], { solto: 1, tecla: 'E', topo: E.nome, cor: E.cor }); poder(e + 'c', X(i), 53, E.c.n, e + 'c', P[e + 'c'][0], P[e + 'c'][3], [e + 'e'], { tecla: 'C' }); });
    fis(X(0), 83, s); lon(X(1), 83, s); if (h.papel === 'Suporte') cura(X(2), 83, [], s); else vel(X(2), 83, [], s);
    no('rec', X(3), 83, 'Poderes rápidos', 'rec', 3, [['rec', .06]], r => `E e C de todos os elementos com recarga ${r * 6}% menor`, [], 1, s); no('rel', X(4), 83, 'Relógio rápido', 'dur', 3, [['relogio', .1]], r => `Troca de elemento com recarga ${r * 10}% menor`, [], 1, s); vida(X(5), 83, s); def(X(6), 83, [], s);
  } else {
    const p = !SO_LONGE.includes(id), l = !SO_PERTO.includes(id), m = h.mun ? 1 : 0, X = i => m ? 7.500 + (i && i + 1) * 14.200 : 8.500 + i * 16.600; if (m) mun(21.700); if (p) fis(X(0), 27); if (l) lon(X(0), p ? 55 : 27, p ? { pai: ['fis'] } : {}); vel(X(0), p && l ? 83 : 55, [l ? 'lon' : 'fis']);
    ['e', 'q', 'c', 'x'].forEach((k, i) => { const a = h[k], q = P[k], o = { tecla: k.toUpperCase(), d: `${a.n}:` }; poder(k + '1', X(i + 1), 27, a.n, k, q[0], q[3], [], { tecla: o.tecla }); poder(k + '2', X(i + 1), 55, q[1], k, q[2], q[3], [k + '1'], o);
      if (k === 'x') no('carga', X(4), 83, 'Carga rápida', 'carga', 3, [['carga', .08]], r => `A ultimate carrega ${r * 8}% mais rápido`, ['x2'], 1, { tecla: 'X' }); else if (a.cd >= 3) no('r' + k, X(i + 1), 83, 'Recarga menor', 'rec', 3, [['r' + k, .07]], r => `Recarga ${r * 7}% menor`, [k + '2'], 1, o); });
    vida(X(5), 27); if (h.papel === 'Suporte') { cura(X(5), 55, ['vida']); def(X(5), 83, ['cura']); } else def(X(5), 55, ['vida']);
  }
  return ARV[id] = L;
}
const rankArv = (id, n) => clamp(Math.floor(+nvDo(id).a[n.id] || 0), 0, n.max);
const gastosArv = id => arvore(id).reduce((s, n) => s + rankArv(id, n), 0), pontosArv = id => Math.max(0, ptsNv(id, nvDe(id)) - gastosArv(id));
const abertoArv = (id, n) => !n.pai.length || n.pai.some(p => rankArv(id, arvore(id).find(q => q.id === p)) >= n.min);
function bonusArv(id) { // soma dos pontos gastos; null para quem não tem árvore
  if (!comArvore().includes(id)) return null; const b = { extra: extraNv(nvDe(id)), fis: 0, lon: 0, vel: 0, mun: 0, mrec: 0, meco: 0, carga: 0, relogio: 0, rec: 0, vida: 0, def: 0, cura: 0, re: 0, rq: 0, rc: 0 }; for (const n of arvore(id)) { const r = rankArv(id, n); if (r) for (const [k, v] of n.f) b[k] = (b[k] || 0) + v * r; } return b;
}
const munArv = (u, v) => u.arv && u.arv.mun ? Math.max(v + 1, Math.round(v * (1 + u.arv.mun))) : v, recMun = u => u.arv ? 1 - u.arv.mrec : 1;
const vidaArv = (u, v) => Math.round(v * (u.arv ? (1 + u.arv.vida) * (1 + u.arv.extra) : 1)), recArv = (u, t, cd) => cd * (u.arv ? 1 - (u.arv['r' + t] || 0) - u.arv.rec : 1);
const temArv = (u, k, t) => u && u.arv && u.arv[`${k}.${t}`] || 0, maisArv = (u, k) => Math.round(temArv(u, k, 'mais')), durArv = (u, k) => 1 + temArv(u, k, 'dur'), escArv = u => 600 + temArv(u, 'q', 'escudo'), curaArv = de => (1 + de.arv.cura + (CX && CX.u === de ? temArv(de, CX.k, 'curap') : 0)) * (1 + de.arv.extra);
// de qual poder veio o golpe: e, q, c, x, a (ataque) ou elemento + tecla no Mega Fire
const chavePoder = (u, t) => def(u).el && (t === 'e' || t === 'c') ? u.el + t : t;
function poderDe(de) { if (de.tipo === 'clone') return de.id === 'clone' ? 'q' : 'plantac'; const k = CX && CX.k; return (!k || k === 'a') && (de.forma || de.mira2 || de.semCd) ? 'x' : k; }
const armaEl = u => !u.el ? 'a' : u.golem ? 'terrac' : u.asa > G.t || u.mart > G.t ? 'ventoc' : u.arco5 > 0 ? 'geloc' : u.arg > G.t ? 'fogoe' : u.esp > G.t ? 'solare' : u.tro > G.t ? 'trovaoc' : 'a';
const donoArv = de => { const h = de && (de.tipo === 'heroi' ? de : de.dono); return h && h.arv ? h : null; };
function arvDano(de) { const h = donoArv(de); if (!h) return 1; const p = CX && CX.p; return (p === 'fis' ? 1 + h.arv.fis : p === 'lon' ? 1 + h.arv.lon : 1) * (1 + temArv(h, poderDe(de), 'dano')) * (1 + h.arv.extra); }
{ const f = dano; dano = function (alvo, v, de, o) { // efeitos em quem foi atingido
  const r = f(alvo, v, de, o); if (!(r > 0) || !de || de.time !== 'h') return r; const h = donoArv(de), k = h && poderDe(de); if (!k || k === 'a' || k === 'dot') return r; let n = temArv(h, k, 'vamp'); if (n && !h.caido) h.vida = Math.min(h.max, h.vida + r * n); if (alvo.morto || !(alvo.vida > 0)) return r;
  const M = alvo.arvT || (alvo.arvT = {}); if ((n = temArv(h, k, 'stun')) && !(M.s > G.t)) { M.s = G.t + 6; poe(alvo, 'stun', n); } if (n = temArv(h, k, 'slow')) poe(alvo, 'slow', n); if ((n = temArv(h, k, 'marca')) && !(alvo.st.vuln > 0 && alvo.st.vulnK > n)) poe(alvo, 'vuln', 4, n);
  if ((n = temArv(h, k, 'fogo')) && !(M.f > G.t)) { M.f = G.t + 3; comCX({ k: 'dot', u: h }, () => { for (let i = 1; i < 4; i++) depois(i * .95, () => { if (alvo.morto) return; dano(alvo, n, h, { bruto: 1, fura: 1 }); FX.faiscas(centro(alvo), H[h.id].cor, 4, 2, .4, .14); }); }); }
  return r; }; }
{ const f = area; area = function (p, r, v, de, o) { // alcance maior e segunda explosão
  const h = CX && CX.u, k = CX && CX.k; if (!h || !h.arv || de !== h) return f(p, r, v, de, o); const a = temArv(h, k, 'area'), e = temArv(h, k, 'eco'), T = h.arvE || (h.arvE = {}); if (a) { r *= 1 + a; if (!(T.a > G.t)) { T.a = G.t + .4; FX.anel(v3(p.x, .2, p.z), H[h.id].cor, r, .4); } }
  if (e && !CX.eco && !(T.e > G.t)) { T.e = G.t + 1; const c = v3(p.x, 0, p.z); comCX({ k, u: h, eco: 1 }, () => depois(.5, () => { FX.explosao(v3(c.x, .5, c.z), H[h.id].cor, 2.6); FX.anel(v3(c.x, .2, c.z), H[h.id].cor, r * 1.2, .5); Som.toca('expl', .6); f(c, r * 1.2, v * e, h, { emp: 6, semBarr: 1 }); })); }
  return f(p, r, v, de, o); }; }
{ const f = zona; zona = function (o) { const d = CX && CX.u ? durArv(CX.u, CX.k) : 1; return f(d > 1 ? Object.assign({}, o, { d: o.d * d }) : o); }; }
{ const f = FX.item; FX.item = function (m, d, fn, fim) { const c = CX; return f.call(this, m, d, fn, c && fim ? (...a) => comCX(c, () => fim(...a)) : fim); }; }
{ const f = mod; mod = function (u, n, k, t) { return f(u, n, k, CX && CX.u ? t * durArv(CX.u, CX.k) : t); }; }
function aoUsar(u, k) { // efeitos na hora de usar o poder
  const A = u.arv, T = u.arvU || (u.arvU = {}); if (!A || u.caido || T[k] > G.t) return; T[k] = G.t + 4; const b = t => temArv(u, k, t), n = 'arv' + k; let v; const aura = (h, c) => { FX.anel(h.pos, c, 1.8, .45); FX.aura(centro(h), c, .6, .5, 1, .5); };
  if (v = b('defesa')) { mod(u, n + 'd', { def: 1 - v }, 5); aura(u, '#8fc4ff'); } if (v = b('rapido')) { mod(u, n + 'v', { spd: 1 + v }, 5); aura(u, '#7fe0ff'); } if (v = b('forca')) { mod(u, n + 'f', { dmg: 1 + v }, 5); aura(u, '#ffb04a'); }
  if (v = b('cura')) { cura(u, v, u); aura(u, '#7dff9a'); } if (v = b('carga')) u.cd.x = Math.max(0, u.cd.x - CARGA[u.papel] * v); const E = b('equipe'), D = b('time'), Q = b('curaeq'); if (E || D || Q) for (const h of vivos()) { if (E) mod(h, n + 'e', { dmg: 1 + E }, 5); if (D) mod(h, n + 't', { def: 1 - D }, 5); if (Q) cura(h, Q, u); aura(h, E ? '#ffb04a' : D ? '#8fc4ff' : '#7dff9a'); }
}
// marca a origem de cada golpe dos heróis
{ const f = golpe; golpe = function (u, o) { if (u.time !== 'h') return f(u, o); const a = CX && CX.u === u ? temArv(u, CX.k, 'area') : 0; return comCX(Object.assign({}, CX, { p: 'fis' }), () => f(u, a ? Object.assign({}, o, { r: o.r * (1 + a) }) : o)); }; }
{ const f = raioReto; raioReto = function (u, o) { return u.time === 'h' ? comCX(Object.assign({}, CX, { p: 'lon' }), () => f(u, o)) : f(u, o); }; }
{ const f = usaAtk; usaAtk = function (u) { const m = u.mu, r = comCX({ k: armaEl(u), u }, () => f(u)); if (r && u.mu < m && u.arv && Math.random() < u.arv.meco) u.mu = m; if (r && u.arv) u.cd.a *= 1 - u.arv.vel; return r; }; }
{ const f = usaHab; usaHab = function (u, t) { const k = chavePoder(u, t), r = comCX({ k, u }, () => f(u, t)); if (r && (!u.hold || u.hold.h.seg > 9)) aoUsar(u, k); return r; }; }
{ const f = soltaHab; soltaHab = function (u) { const o = u.hold; if (!o) return f(u); const k = chavePoder(u, o.k); comCX({ k, u }, () => f(u)); if (!(o.h.seg > 9)) aoUsar(u, k); }; }
{ const f = usaUlt; usaUlt = function (u) { const r = comCX({ k: 'x', u }, () => f(u)); if (r) aoUsar(u, 'x'); return r; }; }
{ const f = mordeFera; mordeFera = function (c, a) { return comCX({ k: 'plantac', u: c.dono }, () => f(c, a)); }; }

// ----- experiência -----
let xpRel = 0;
function somaXp() { // soma o dano e a cura desde a última conta
  if (!G.est) return; const S = G.est.xpS || (G.est.xpS = {}); let mudou = false;
  for (const id of comArvore()) { const v = (G.est[id] || 0) + (G.est['c_' + id] || 0), d = v - (S[id] || 0); if (!(d > 0) || !isFinite(d)) continue; S[id] = v; const a = nvDe(id); nvDo(id).xp += d; mudou = true; const n = nvDe(id); if (n > a) subiuNv(id, n, ptsNv(id, n) - ptsNv(id, a)); }
  if (mudou) { gravaNv(); atualArv(); }
}
function passoXp(dt) { if ((xpRel -= dt) > 0) return; xpRel = 1; somaXp(); }
function subiuNv(id, n, p) {
  const u = G.her.find(h => h.id === id && !h.caido); if (J.modo !== 'luta') return; if (u && u.arv && n > NV_ARV) { const e = extraNv(n), k = (1 + e) / (1 + u.arv.extra); u.arv.extra = e; if (!u.forma && !u.golem) { const m = Math.round(u.max * k); u.vida += Math.max(0, m - u.max); u.max = m; } } G.aviso = { t: 4, x: `${H[id].nome} subiu para o nível ${n}!${p ? ` Ganhou ${p} ${p > 1 ? 'pontos' : 'ponto'} de habilidade.` : ''}${n > NV_ARV ? ` Bônus de mestre: +${Math.round(extraNv(n) * 100)}% de dano, cura e vida.` : ''}${n === NV_ARV ? ' Agora dá para completar a árvore!' : ''}${n >= NV_MAX ? ' É o nível máximo!' : ''}` }; Som.toca('ok'); Som.toca('ultimate', .5);
  if (u && u.rig) { const c = centro(u); FX.anel(u.pos, '#ffd77a', 3, .7); FX.luz(c, '#ffd77a', 4, .6); FX.faiscas(c, '#ffe6a0', 30, 6, .8, .2); numero(c, `Nível ${n}!`, '#ffd77a', 1); }
}
const totalPts = () => heroisArv().reduce((s, id) => s + pontosArv(id), 0);
function atualArv() { const n = totalPts(); for (const b of ['#bArv', '#bArvF']) { const e = $(b), t = n ? `Habilidades (${n})` : 'Habilidades'; if (e.textContent !== t) e.textContent = t; e.classList.toggle('tem', n > 0); } }

// ----- a aba -----
let arvId = 'megafire', arvNo = null, arvVolta = null;
function abreArv() {
  arvVolta = document.activeElement; if (!heroisArv().includes(arvId)) arvId = 'megafire'; const c = heroisArv().filter(id => pontosArv(id)); if (c.length && !pontosArv(arvId)) arvId = c[0]; arvNo = null;
  $('#arv').hidden = false; desenhaArv(); $('#arvL .foco').scrollIntoView({ block: 'nearest', inline: 'center' }); $('#bArvS').focus();
}
function fechaArv() { $('#arv').hidden = true; atualArv(); if (J.modo === 'selecao') ficha(); if (arvVolta && arvVolta.focus) arvVolta.focus(); }
function desenhaArv() {
  $('#arvL').innerHTML = heroisArv().map(id => { const p = pontosArv(id); return `<button data-a="${id}" class="${id === arvId ? 'foco' : ''}" aria-pressed="${id === arvId}" aria-label="${H[id].nome}, nível ${nvDe(id)}${p ? `, ${p} ${p > 1 ? 'pontos' : 'ponto'} para gastar` : ''}"><img src="${J['url_' + id]}" alt=""><span>${H[id].nome}<small>Nível ${nvDe(id)}</small></span>${p ? `<i>${p}</i>` : ''}</button>`; }).join('');
  const id = arvId, L = arvore(id), pts = pontosArv(id), cheio = nvDe(id) >= NV_MAX, xp = cheio ? XP_NV : nvDo(id).xp % XP_NV; if (!L.some(n => n.id === arvNo)) arvNo = L[0].id; const s = L.find(n => n.id === arvNo), r = rankArv(id, s), ab = abertoArv(id, s), pai = s.pai.map(p => L.find(q => q.id === p).n).join(' ou ');
  const liga = L.flatMap(n => n.pai.length ? n.pai.map(p => [L.find(q => q.id === p), n]) : n.solto ? [] : [[{ x: 50, y: 5 }, n]]).map(([a, b]) => { const on = abertoArv(id, b), m = b.pai.length ? (a.y + b.y) / 2 : 11; return `<path class="${on ? 'on' : ''}" d="M${a.x} ${a.y}V${m}H${b.x}V${b.y}"/>`; });
  liga.sort((a, b) => a.includes('"on"') - b.includes('"on"'));
  $('#arvP').innerHTML = `<div class="aT"><div><h3 style="color:${H[id].cor}">${H[id].nome}</h3><p>Nível ${nvDe(id)}</p></div>${nvDe(id) > NV_ARV ? `<p class="aM"><b>+${Math.round(extraNv(nvDe(id)) * 100)}%</b> de dano, cura e vida</p>` : ''}<div class="aX"><div class="pclk"><i style="width:${xp / XP_NV * 100}%"></i></div><p>${cheio ? 'Nível máximo!' : `${nBR(xp)} de ${nBR(XP_NV)} para o nível ${nvDe(id) + 1}`}</p></div><p class="aP${pts ? ' tem' : ''}"><b>${pts}</b>${pts === 1 ? 'ponto disponível' : 'pontos disponíveis'}</p></div>
<div class="aR"><div class="aQ"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${liga.join('')}</svg>${L.filter(n => n.topo).map(n => `<em style="left:${n.x}%;color:${n.cor}">${n.topo}</em>`).join('')}${L.map(n => { const q = rankArv(id, n), a = abertoArv(id, n); return `<button data-n="${n.id}" class="${q ? 'tem' : ''}${q >= n.max ? ' cheio' : ''}${a ? '' : ' tr'}${n === s ? ' foco' : ''}" style="left:${n.x}%;top:${n.y}%" aria-pressed="${n === s}" aria-label="${n.n}, ${q} de ${n.max}${a ? '' : ', bloqueado'}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICO[n.ic]}</svg>${n.tecla ? `<kbd>${n.tecla}</kbd>` : ''}<b>${q}/${n.max}</b><span>${n.n}</span></button>`; }).join('')}</div></div>
<div class="aD" aria-live="polite"><div><h4>${s.n}</h4><p>${s.d ? `${s.d} ` : ''}${s.tx(r || 1)}.${r && r < s.max ? ` <b>Próximo ponto:</b> ${s.tx(r + 1)}.` : ''}</p>${ab ? '' : `<p class="aB">Precisa de ${s.min} ${s.min > 1 ? 'pontos' : 'ponto'} em ${pai}.</p>`}</div><button class="bt pri" id="bMel" ${r >= s.max || !ab || !pts ? 'disabled' : ''}>${r >= s.max ? 'No máximo' : !ab ? 'Bloqueado' : pts ? 'Melhorar (1 ponto)' : 'Sem pontos'}</button><button class="bt" id="bRef" ${gastosArv(id) ? '' : 'disabled'}>Devolver pontos</button></div>`;
  $('#bMel').onclick = () => { if (!pontosArv(id) || !abertoArv(id, s) || rankArv(id, s) >= s.max) return; nvDo(id).a[s.id] = rankArv(id, s) + 1; gravaNv(); Som.toca('ok'); Som.toca('magia', .5); desenhaArv(); const b = $('#bMel'); (b.disabled ? $(`#arvP [data-n="${s.id}"]`) : b).focus(); };
  $('#bRef').onclick = () => { nvDo(id).a = {}; gravaNv(); Som.toca('tele', .6); desenhaArv(); $(`#arvP [data-n="${s.id}"]`).focus(); };
}
$('#arvL').onclick = e => { const b = e.target.closest('[data-a]'); if (!b) return; const y = $('#arvL').scrollTop, x = $('#arvL').scrollLeft; arvId = b.dataset.a; arvNo = null; Som.toca('clique'); desenhaArv(); $('#arvL').scrollTop = y; $('#arvL').scrollLeft = x; $(`#arvL [data-a="${arvId}"]`).focus({ preventScroll: true }); };
$('#arvP').onclick = e => { const b = e.target.closest('[data-n]'); if (!b) return; const r = $('.aR'), x = r.scrollLeft, y = r.scrollTop; arvNo = b.dataset.n; Som.toca('clique'); desenhaArv(); $('.aR').scrollLeft = x; $('.aR').scrollTop = y; $(`#arvP [data-n="${arvNo}"]`).focus({ preventScroll: true }); };
$('#bArvS').onclick = () => { Som.toca('clique'); fechaArv(); };
