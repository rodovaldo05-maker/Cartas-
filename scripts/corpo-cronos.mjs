// DON CRONOS, o Agente do Tempo (traje do Autômato): corpo esguio do Cerne de terno, colete e gravata, sobretudo aberto, fedora, cabeça de robô e, nos ombros, os braços colossais do Bruto, ligados por eixos, pistões e cabos de cobre.
// Traçado sobre a folha de frente em pose T (2000 px de largura, eixo em x = 1000), o estudo de cabeça em cinco direções e o traje no manequim. Coordenadas em pixels da folha: [d, y, f]. d = distância até o eixo do corpo, y = altura, f = quanto avança para a frente.
// Como a folha já está em pose T, só os punhos são desenhados fechados e abertos depois. Tudo é feito do lado esquerdo e espelhado, menos o fecho do colete, a gravata, os broches, os botões e o charuto.
import * as T from 'three';
import { criarArmadura } from './kit-armadura.mjs';
import { V, ajustarMaos, alisar, criarKit, criarPose, esconder, facetar, matrizesPunho, pincelar, sombrear, tracar } from './kit-blocos.mjs';
const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);

const ESC = 465, CHAO = 1455, CX = 0.01; // px por metro, solas
const fy = (y) => (CHAO - y) / ESC, pz = (f) => f / ESC, dx = ([d, y, f]) => V(d / ESC, fy(y), pz(f)), sm = T.MathUtils.smoothstep, lerp = T.MathUtils.lerp, GRAU = Math.PI / 180;

// ---------- matérias (materiais.js, `TERNO`): a mistura é [força, relevo, tom (0,5 = neutro), matéria]. Força: na pedra e no pano marmoreado, quanto dos veios aparece; no pano liso, o quanto escurece; no aceso, o quanto brilha ----------
const METAL = (t = 0.5) => [0, 0, t, 0], COBRE = (t = 0.5) => [0, 0, t, 0.1], PEDRA = (t = 0.5, x = 1) => [x, 0, t, 0.2], CABO = (t = 0.5) => [0, 0, t, 0.3], CAMISA = (t = 0.5) => [0, 0, t, 0.4], PANOP = (t = 0.5, k = 0) => [k, 0, t, 0.5], MARMO = (t = 0.5, x = 1) => [x, 0, t, 0.6], TERNO = (t = 0.5, k = 0) => [k, 0, t, 0.7], FITA = (t = 0.5) => [0, 0, t, 0.8], SAPATO = (t = 0.5) => [0, 0, t, 0.9], ACESO = (k = 0.9) => [k, 0, 0.5, 1];

/** A mesma matéria com menos contorno a tinta: `k` de 0 (inteiro) a 1 (nenhum). */
const fio = (m, k = 1) => [m[0], k, m[2], m[3]];

// ---------- esqueleto na pose T ----------
const JUNTAS = {
  Hips: [0, 735, 0], Spine: [0, 665, -2], Spine1: [0, 580, -6], Spine2: [0, 490, -10], Neck: [0, 334, -12], Head: [0, 292, -10], HeadTop_End: [0, 150, 0],
  Shoulder: [52, 400, -8], Arm: [195, 458, 0], ForeArm: [377, 458, 0], Hand: [724, 458, 0],
  UpLeg: [60, 770, 0], Leg: [57, 1080, 3], Foot: [57, 1378, -8], ToeBase: [57, 1446, 62], Toe_End: [57, 1446, 116],
};
const TP = Object.fromEntries(Object.entries(JUNTAS).map(([n, p]) => [n, dx(p)]));

// ---------- punhos: a do pulso para os nós, b para as costas da mão, c para o polegar, em pixels ----------
const DEDO = [[176, 12], [194, -86], [126, -100], [112, -52]], PASSO = 42, falange = [0, 1, 2].map((i) => [DEDO[i + 1][0] - DEDO[i][0], DEDO[i][1] - DEDO[i + 1][1]]), rumo = falange.map(([x, y]) => (Math.atan2(y, x) / GRAU + 360) % 360), dobras = rumo.map((a, i) => a - (rumo[i - 1] || 0));
export const MAO = {
  no: DEDO[0][0] / ESC, passo: PASSO / ESC, falanges: falange.map(([x, y]) => Math.hypot(x, y) / ESC),
  dedos: [['Index', 1.5, 1.0], ['Middle', 0.5, 1.04], ['Ring', -0.5, 1.0], ['Pinky', -1.5, 0.92]].map(([n, k, t]) => [n, k, t, dobras, DEDO[0][1] / ESC]),
  polegar: [[26, -14, 62], [48, -66, 98], [92, -116, 98], [138, -132, 74]].map((q) => q.map((v) => v / ESC)), aberto: [0.62, -0.3, 0.72], giros: {},
};

// ---------- pose de descanso: braços soltos e abertos, como na arte em que ele caminha ----------
const deBase = (x, y) => { const X1 = x.clone().normalize(), Y1 = y.clone().addScaledVector(X1, -y.dot(X1)).normalize(); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(X1, Y1, X1.clone().cross(Y1))); };
const giroBraco = (d, g) => deBase(d, V(Math.cos(g * GRAU), 0, Math.sin(g * GRAU))), giroPerna = (d, g) => { const y = d.clone().normalize().negate(), z = V(Math.sin(g * GRAU), 0, Math.cos(g * GRAU)); z.addScaledVector(y, -z.dot(y)).normalize(); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(y.clone().cross(z), y, z)); };
const GIRO = { Arm: giroBraco(V(0.62, -0.78, 0.04), 30), ForeArm: giroBraco(V(0.02, -1, 0.16), 46), Hand: giroBraco(V(-0.04, -1, 0.1), 52), UpLeg: giroPerna(V(0.03, -1, 0.02), 12), Leg: giroPerna(V(0.02, -1, -0.03), 16), Foot: giroPerna(V(0, -1, 0), 24) };
export const POSE = (() => {
  const p = Object.fromEntries(['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'LeftShoulder', 'RightShoulder', 'LeftToeBase', 'RightToeBase'].map((n) => [n, [0, 0, 0, 1]])), rel = (pai, n) => (pai ? GIRO[pai].clone().invert() : new T.Quaternion()).multiply(GIRO[n]);
  for (const [k, pai] of [['Arm'], ['ForeArm', 'Arm'], ['Hand', 'ForeArm'], ['UpLeg'], ['Leg', 'UpLeg'], ['Foot', 'Leg']]) { const q = rel(pai, k); p['Left' + k] = q.toArray(); p['Right' + k] = [q.x, -q.y, -q.z, q.w]; }
  return p;
})();

// ---------- ossos a mais ----------
/** Do estudo de cabeça para a folha: [u = distância até o meio, v = altura, q = posição no perfil]. */
const HD = 0.525, cab = ([u, v, q]) => [u * HD, 128 + (v - 314) * HD, (q - 1735) * HD];
/** O sobretudo em três tiras de quatro ossos: [y, f do meio das costas, d dos lados, f dos lados]. */
const TIRA = [[700, -94, 150, -6], [800, -114, 186, -8], [905, -134, 226, -10], [1010, -148, 258, -12]];
/** Discos que giram: { centro, osso pai, velocidade }. O eixo é o da frente para trás. */
const RODAS = { Ombro: { c: [195, 458, 0], pai: 'Shoulder', v: 0.7 }, Cotovelo: { c: [388, 540, 0], pai: 'ForeArm', v: -1.1 } };
/** Charuto na pose T, entre o indicador e o médio da mão direita aberta. */
const CHARUTO = [-(724 + 176 + 74), 458 - 12, PASSO];
const EXTRAS = {
  ...Object.fromEntries(TIRA.flatMap(([y, p, d, q], i) => [['MeioCapa' + (i + 1), [0, y, p], i ? 'MeioCapa' + i : 'Hips'], ['LeftCapa' + (i + 1), [d, y, q], i ? 'LeftCapa' + i : 'Hips'], ['RightCapa' + (i + 1), [-d, y, q], i ? 'RightCapa' + i : 'Hips']].map(([n, c, pai]) => [n, [c, pai]]))),
  Chapeu: [cab([0, 462, 1766]), 'Head'], Gravata: [[0, 356, 84], 'Spine2'], LeftPistao: [[262, 458, 0], 'LeftArm'], RightPistao: [[-262, 458, 0], 'RightArm'],
  Charuto: [CHARUTO, 'RightHandIndex1'],
};

/** Põe as juntas do esqueleto Mixamo nas proporções dele e cria os ossos a mais. As rotações da animação não mudam. Devolve as rodas: { osso: [eixo, velocidade] }. */
export function ajustarOssos(root, doc, skin) {
  const no = (n) => root.listNodes().find((q) => q.getName() === 'mixamorig:' + n || q.getName() === n), hips = no('Hips').getTranslation();
  const poe = (n, p, l = 1) => { const q = no(n); if (q) q.setTranslation(V(l * p.x + CX, p.y, p.z).applyMatrix4(new T.Matrix4().fromArray(q.getParentNode().getWorldMatrix()).invert()).toArray()); };
  for (const n of ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'HeadTop_End']) poe(n, TP[n]);
  for (const [lado, l] of [['Left', 1], ['Right', -1]]) for (const n of ['Shoulder', 'Arm', 'ForeArm', 'Hand', 'UpLeg', 'Leg', 'Foot', 'ToeBase', 'Toe_End']) poe(lado + n, TP[n], l);
  const novo = no('Hips').getTranslation();
  for (const a of root.listAnimations()) for (const c of a.listChannels()) if (c.getTargetPath() === 'translation' && /Hips/.test(c.getTargetNode().getName())) {
    const o = c.getSampler().getOutput(), v = o.getArray().slice(); for (let i = 0; i < v.length; i++) v[i] += novo[i % 3] - hips[i % 3]; o.setArray(v);
  }
  ajustarMaos(root, MAO);
  const cria = (n, pai, p) => { const P = no(pai), m = new T.Matrix4().fromArray(P.getWorldMatrix()).invert().multiply(new T.Matrix4().makeTranslation(p.x + CX, p.y, p.z)), t = V(), q = new T.Quaternion(); m.decompose(t, q, V()); const o = doc.createNode(n).setTranslation(t.toArray()).setRotation(q.toArray()); P.addChild(o); skin.addJoint(o); };
  for (const [n, [c, pai]] of Object.entries(EXTRAS)) cria(n, pai, dx(c));
  const rodas = {}; for (const [nome, r] of Object.entries(RODAS)) for (const [lado, l] of [['Left', 1], ['Right', -1]]) { cria(lado + 'Roda' + nome, lado + r.pai, dx([l * r.c[0], r.c[1], r.c[2]])); rodas[lado + 'Roda' + nome] = [0, 0, 1, r.v * l]; }
  return rodas;
}
/** Por onde sai a fumaça, na pose T: [x, y, z, direção, osso]. Sob a aba do chapéu e na gola. */
export const BOCAS = { osso: 'Head', canos: [[...cab([58, 566, 1838]), 0.25, 0.5, 0.8], [...cab([-58, 566, 1838]), -0.25, 0.5, 0.8]].map(([d, y, f, ...n]) => { const p = dx([d, y, f]); return [p.x + CX, p.y, p.z, ...n].map((v) => +v.toFixed(4)); }) };
/** Pontas do charuto a partir do osso dele, na pose T, em metros: brasa e boquilha. */
export const PONTAS = { brasa: [0, 74 / ESC, 0], boca: [0, -66 / ESC, 0] };

const LISO = /disco|eixo|cabo|haste|orelha|botao|broche|charuto|cobre|capsula|tendao|cinta|brasa/;
export function corpoCronos({ J, CX, onde, troca }) {
  const kit = criarKit({ J, CX, troca, COLUNA: [[fy(730), 'Hips'], [fy(655), 'Spine'], [fy(570), 'Spine1'], [fy(488), 'Spine2'], [9, 'Spine2']] }), { tris, estado, coluna, OITO, unico, loft, volume, bloco, moldura, rocha, malha, pousa } = kit;
  const { par, meia, facetas, cor, px, chapa, pts, fita, cravo, FIO } = criarArmadura(kit, { ESC, PERFIL: 0, dx, fy, pz }); void FIO;
  const FRENTE = [0, 0, 1], TRAS = [0, 0.05, -1], deY = (p) => CHAO - p.y * ESC, deD = (p) => (p.x - CX) * ESC, deF = (p) => p.z * ESC, ladoDe = (p) => (p.x < CX ? 'Right' : 'Left');
  const pesos = (l) => new Map(l.filter(([, x]) => x > 0.001).map(([n, x]) => [J[n], x])), soma = (l) => { const m = new Map(); for (const [n, x] of l) m.set(n, (m.get(n) || 0) + x); return pesos([...m]); };
  let semente = 7; const R = () => (semente = (semente * 16807) % 2147483647) / 2147483647, treme = (k) => (R() - 0.5) * 2 * k;
  const em = (tab, y) => { let i = 1; while (i < tab.length - 1 && y > tab[i][0]) i++; const a = tab[i - 1], b = tab[i], k = T.MathUtils.clamp((y - a[0]) / (b[0] - a[0]), 0, 1); return a.slice(1).map((v, j) => lerp(v, b[j + 1], k)); };
  /** Ponto em volta de um corpo de tabela [y, meia largura, frente, trás, meio em f, meio em d]. `u` em graus: 0 na frente, 90 para o lado esquerdo dele. */
  const pot = (x, m) => Math.sign(x) * Math.abs(x) ** m, elip = (tab, m = 0.84) => (u, y, k = 1, e = 0) => { const [a, bf, bt, cf = 0, cd = 0] = em(tab, y), g = u * GRAU, s = Math.sin(g), c = Math.cos(g), sx = pot(s, m), cx = pot(c, m); return [cd + sx * (a * k + e), y, cf + cx * ((c > 0 ? bf : bt) * k + e)]; };
  /** Ponto na frente (ou atrás, `s` = -1) de um corpo de tabela, a `d` pixels do meio e `e` para fora. */
  const face = (tab, m = 0.84, s = 1) => (d, y, e = 0) => { const [a, bf, bt, cf = 0] = em(tab, y), q = Math.min(0.999, Math.abs(d) / a) ** (1 / m), c = Math.sqrt(1 - q * q) ** m; return [d, y, cf + s * ((s > 0 ? bf : bt) * c + e)]; };
  const cada = (o, f, e = 0) => Object.fromEntries(Object.entries(o).map(([n, [d, y, x = 0]]) => [n, f(d, y, e + x)]));
  const RODA = (n) => Array.from({ length: n }, (_, i) => i * 360 / n), anel = (g, us, y, k, w, e = 0) => [us.map((u) => dx(g(u, y, k, e))), w];
  const CIRC = (n, f = 0.5) => Array.from({ length: n }, (_, i) => { const a = (i + f) / n * Math.PI * 2; return [Math.cos(a), Math.sin(a)]; });
  const base = (N) => { const n = N.clone().normalize(), u = (Math.abs(n.y) > 0.9 ? Z : Y).clone(); u.addScaledVector(n, -u.dot(n)).normalize(); return [n, u, n.clone().cross(u)]; };
  /** Disco escalonado: anéis [altura no eixo, raio] em volta de `c`, com o eixo `N` para fora. */
  const disco = (peca, tag, c, N, aneis, w, { n = 14, par = true } = {}) => { const [e, u, v] = base(N), o = c.isVector3 ? c : dx(c); volume(peca, tag, aneis.map(([h, r]) => [o.clone().addScaledVector(e, px(h)), px(r), px(r), w]), u, v, { perfil: CIRC(n), par }); };
  /** Aro torneado: perfil fechado de pontos [altura no eixo, raio]. */
  const aro = (peca, tag, c, N, perfil, w, { n = 18, par = true } = {}) => { const [e, u, v] = base(N), o = c.isVector3 ? c : dx(c); moldura(peca, tag, CIRC(n).map(([a, b]) => perfil.map(([h, r]) => o.clone().addScaledVector(e, px(h)).addScaledVector(u, a * px(r)).addScaledVector(v, b * px(r)))), w, { par }); };
  const tubo = (peca, tag, l, raios, w, { n = 7, par = true } = {}) => { const P = l.map((q) => (q.isVector3 ? q : dx(q))); let u = null; loft(peca, tag, P.map((p, i) => { const t = P[Math.min(i + 1, P.length - 1)].clone().sub(P[Math.max(0, i - 1)]).normalize(), u0 = u || (Math.abs(t.z) > 0.9 ? X : Z); u = u0.clone().addScaledVector(t, -u0.dot(t)).normalize(); const v = t.clone().cross(u), r = px(Array.isArray(raios) ? raios[i] : raios); return [CIRC(n).map(([a, b]) => p.clone().addScaledVector(u, a * r).addScaledVector(v, b * r)), Array.isArray(w) ? w[i] : w]; }), { par }); };
  estado.corta = facetas(0.1); estado.folha = null;

  // ====================================================== TRONCO ======================================================
  const PEI = (p) => { const k = 0.3 * sm(Math.abs(deD(p)), 100, 175) * (1 - sm(deY(p), 440, 540)), m = new Map([...coluna(p)].map(([j, x]) => [j, x * (1 - k)])); if (k > 0.001) m.set(J[ladoDe(p) + 'Shoulder'], k); return m; };
  const PESC = (p) => { const k = sm(deY(p), 350, 268); return pesos([['Spine2', Math.max(0, 1 - 2 * k)], ['Neck', 1 - Math.abs(2 * k - 1)], ['Head', Math.max(0, 2 * k - 1)]]); };
  // ---------- pescoço de robô: miolo preto, tendões e placas da nuca ----------
  const PES = [[248, 36, 12, 34, -12], [276, 39, 14, 34, -12], [304, 41, 32, 38, -10], [330, 45, 46, 42, -8], [362, 50, 54, 48, -6]], vPes = elip(PES, 0.95);
  cor(METAL(0.12)); loft('tronco', 'pescoco', PES.map(([y]) => anel(vPes, RODA(12), y, 1, PESC)), unico);
  cor(METAL(0.4)); tubo('tronco', 'tendao', [[33, 262, 4], [30, 292, 24], [19, 326, 44], [14, 346, 52]], [5, 5.4, 5, 4.4], PESC); cor(METAL(0.3)); tubo('tronco', 'tendao', [[41, 262, -14], [43, 296, -10], [45, 330, -2]], [4.6, 5, 5], PESC);
  cor(METAL(0.34)); for (const y of [270, 288, 306]) meia('tronco', 'nuca', { a: [0, y, -53], b: [15, y, -51], c: [24, y + 1, -45], d: [21, y + 15, -48], e: [13, y + 15, -54], f: [0, y + 15, -56] }, ['a b e f +.05', 'b c d e -.05'], PESC, TRAS, 0.016);
  cor(COBRE(0.3)); meia('tronco', 'garganta', { a: [0, 308, 28], b: [11, 306, 26], c: [9, 336, 47], d: [0, 338, 49] }, ['a b c d'], PESC, FRENTE, 0.014);

  // ---------- colete: tronco inteiro, com a camisa no V, a barra clara e o fecho transpassado ----------
  const TR = [[322, 78, 46, 70], [345, 112, 62, 80], [380, 128, 78, 88], [430, 130, 88, 92], [490, 123, 90, 90], [560, 108, 82, 82], [620, 99, 76, 75], [670, 98, 76, 75], [706, 101, 78, 78]], vT = elip(TR), fT = face(TR);
  cor((v) => TERNO(0.44 + 0.04 * Math.cos(deD(v) / 16))); loft('tronco', 'colete', TR.slice(0, 8).map(([y]) => anel(vT, RODA(18), y, 1, PEI)), unico);
  // camisa social: peito branco com pregas, colarinho de duas pontas
  cor(CAMISA(0.52)); meia('tronco', 'camisa', cada({ a: [0, 330, -6], b: [26, 322, -4], c: [50, 340], d: [58, 384], e: [48, 420], v: [0, 496], m: [0, 410, 2], n: [27, 396, 2] }, fT, 3), ['a b n m +.04', 'b c n', 'c d n -.04', 'd e n -.06', 'm n e v'], PEI, FRENTE, 0.04);
  for (const [d, y0, y1] of [[14, 384, 474], [24, 372, 458], [35, 384, 440]]) { cor(fio(CAMISA(0.3))); par('tronco', 'prega', cada({ a: [d - 0.9, y0], b: [d + 0.9, y0], c: [d + 0.5, y1], e: [d - 0.5, y1] }, fT, 5.5), ['a b c e'], PEI, FRENTE, 0.006); }
  { // colarinho: o pé em volta do pescoço e as duas folhas dobradas
    const COL = [[298, 50, 36, 47, -8], [322, 55, 50, 54, -7], [346, 60, 62, 62, -6]], vC = elip(COL, 0.92); cor(CAMISA(0.42)); chapa('tronco', [300, 320, 344].map((y, i) => [48, 72, 100, 128, 154, 180].map((u, k) => vC(u, y + (5 - k) * [2.6, 1, 0][i], 1))), { meio: true, par: false, w: PESC, esp: 0.008, bisel: 0.003, borda: CAMISA(0.56), tag: 'colarinho', oca: true, forro: CAMISA(0.3) });
    cor(CAMISA(0.56)); par('tronco', 'colarinho', { a: [47, 308, 35], b: [27, 326, 57], c: [7, 347, 72], d: [24, 372, 84], e: [43, 391, 89], f: [57, 356, 74], g: [55, 322, 48], m: [33, 354, 78] }, ['a b m g', 'b c m +.04', 'c d m -.02', 'd e m +.02', 'e f m -.06', 'f g m -.03'], 'Spine2:.8 Neck:.2', [0.2, 0.2, 1], 0.014, { avesso: CAMISA(0.3) }); }
  // xale do colete e barra clara; o lado esquerdo dele passa por cima
  const F3 = V(0, 0, 1), faixa = (l, larg, e, m, tag) => { cor(m); fita('tronco', tag, l.map(([d, y]) => fT(d, y, e)), larg, 3.4, PEI, { n: F3, par: false }); };
  faixa([[-60, 392], [-46, 424], [-24, 460], [2, 490]], 8, 6, TERNO(0.52), 'xale'); faixa([[-71, 412], [-57, 442], [-34, 474], [-8, 500]], 5.4, 7, FITA(0.5), 'barra');
  cor(TERNO(0.47)); par('tronco', 'frente', cada({ a: [-6, 497], c: [-70, 416], c2: [-96, 470], d: [-97, 600], e: [-95, 682], f: [-29, 708, 3], g: [2, 662], h: [-22, 600, 3] }, fT, 4), ['a c c2 d h +.02', 'd e f h -.04', 'h f g +.02', 'a h g'], PEI, FRENTE, 0.03, { par: false });
  cor(TERNO(0.5)); par('tronco', 'frente', cada({ a: [-28, 519], b: [8, 489], c: [70, 416], c2: [96, 470], d: [97, 600], e: [95, 682], f: [31, 708, 3], g: [-3, 660], h: [-25, 628], m: [-28, 572], n: [30, 580, 3] }, fT, 8), ['a b n m +.03', 'b c c2 d n', 'd e f n -.05', 'n f g +.02', 'm n g h -.02'], PEI, FRENTE, 0.03, { par: false });
  faixa([[60, 392], [46, 424], [25, 462], [4, 488]], 8, 11, TERNO(0.55), 'xale'); faixa([[72, 412], [58, 442], [30, 476], [-4, 503], [-27, 517]], 5.4, 12.5, FITA(0.54), 'barra');
  for (const y of [527, 596]) { const q = fT(-7 + (y > 560 ? 2 : 0), y, 11); cor(COBRE(0.62)); disco('tronco', 'botao', q, F3, [[-2, 8.6], [2.4, 8.6], [4, 6.6], [2.8, 5.4], [4.2, 3.2], [4.4, 1.2]], PEI, { par: false }); }
  for (const s of [1, -1]) { cor(TERNO(0.32)); par('tronco', 'bolso', cada({ a: [s * 46, 632], b: [s * 80, 626], c: [s * 80, 631], d: [s * 46, 637] }, fT, 11), ['a b c d'], coluna, FRENTE, 0.01, { par: false }); }
  // costas do colete, que só aparecem sem o sobretudo: meio e martingale
  cor(TERNO(0.3)); meia('tronco', 'martingale', cada({ a: [0, 612], b: [40, 614], c: [66, 608], d: [66, 620], e: [40, 627], f: [0, 625] }, face(TR, 0.84, -1), 4), ['a b e f +.04', 'b c d e -.04'], coluna, TRAS, 0.014);

  // ---------- eixo do ombro: por onde o braço de Bruto se prende ao corpo de Cerne ----------
  cor(METAL(0.2)); loft('tronco', 'ponte', [[104, 446, 40, 46, 'Spine2'], [140, 450, 40, 44, 'Spine2:.6 Shoulder:.4'], [186, 457, 34, 38, 'Shoulder:.5 Arm:.5']].map(([d, y, a, b, w]) => [OITO(0.5).map(([u, v]) => dx([d, y + u * a, v * b])), w]));
  cor(METAL(0.26)); disco('braco', 'eixo', [195, 458, -66], Z, [[0, 28], [2, 33], [130, 33], [132, 28]], 'Shoulder:.4 Arm:.6', { n: 16 });
  for (const s of [1, -1]) { cor(METAL(0.42)); aro('braco', 'disco', [195, 458, s * 64], V(0, 0, s), [[-6, 38], [5, 38], [9, 34], [9, 29], [4, 27], [-6, 27]], 'Shoulder:.5 Arm:.5', { n: 20 }); const w = 'RodaOmbro', c = [195, 458, s * 66]; cor(METAL(0.24)); disco('braco', 'disco', c, V(0, 0, s), [[-4, 26], [3, 26], [5, 23], [2, 17], [2, 0.5]], w, { n: 18 }); cor(COBRE(0.42)); aro('braco', 'disco', c, V(0, 0, s), [[0, 17], [6, 17], [7, 15], [6, 12.5], [0, 12.5]], w, { n: 16 });
    for (let i = 0; i < 6; i++) { const a = i * 60 * GRAU; cor(METAL(0.6)); disco('braco', 'disco', [195 + 21.4 * Math.cos(a), 458 + 21.4 * Math.sin(a), s * 69], V(0, 0, s), [[0, 2.4], [2.6, 2.2]], w, { n: 6 }); } }

  // ====================================================== CABEÇA ======================================================
  const CAB = 'Head', H = (o) => Object.fromEntries(Object.entries(o).map(([n, q]) => [n, cab(q)]));
  const CR = [[388, 62, 60, 58, 1752], [408, 86, 90, 88, 1752], [440, 97, 106, 107, 1752], [480, 101, 110, 117, 1752], [512, 101, 104, 118, 1752], [538, 97, 92, 113, 1752], [558, 89, 78, 101, 1752], [570, 80, 64, 90, 1752]].map(([v, a, bf, bt, q]) => [128 + (v - 314) * HD, a * HD, bf * HD, bt * HD, (q - 1735) * HD]), vCr = elip(CR, 0.9), tCr = face(CR, 0.9, -1), alt = (v) => 128 + (v - 314) * HD;
  cor((p) => METAL(0.4 - 0.38 * sm(deF(p), 18, 38))); loft('cabeca', 'cranio', CR.map(([y]) => anel(vCr, RODA(20), y, 1, CAB)), unico);
  cor(METAL(0.03)); loft('cabeca', 'miolo', [[552, 60, 1826, 1700], [600, 56, 1822, 1716], [634, 46, 1826, 1740], [664, 30, 1836, 1790]].map(([v, a, f, t]) => [OITO(0.5).map(([x, z]) => dx(cab([x * a, v, (f + t) / 2 + z * (f - t) / 2]))), CAB]), unico);
  // placa do rosto: nariz em quina, bochechas em cunha, queixo reto, sem boca
  estado.corta = facetas(0.13);
  cor(METAL(0.42)); meia('cabeca', 'rosto', H({ a: [0, 533, 1884], b: [13, 541, 1880], c: [36, 561, 1862], d: [57, 558, 1842], e: [67, 578, 1816], f: [59, 597, 1820], g: [48, 628, 1826], h: [40, 657, 1830], i: [22, 677, 1845], j: [0, 678, 1850], k: [0, 587, 1902], l: [12, 590, 1888], m: [0, 603, 1884], n: [0, 661, 1865], o: [24, 655, 1857], p: [30, 592, 1871] }), ['a b l k +.16', 'k l m -.3', 'b c p l +.03', 'c d p +.09', 'd e f p -.05', 'l p m +.02', 'm p o n +.04', 'p f g o -.06', 'g h i o -.1', 'o i j n -.06'], CAB, FRENTE, 0.03, { avesso: METAL(0.06) });
  cor(METAL(0.46)); par('cabeca', 'maca', H({ a: [58, 557, 1846], b: [93, 519, 1802], c: [103, 536, 1764], d: [96, 563, 1778], e: [68, 578, 1814], m: [84, 548, 1822] }), ['a b m +.1', 'b c m +.02', 'c d m -.06', 'd e m -.12', 'e a m +.04'], CAB, [0.6, 0, 0.8], 0.02, { avesso: METAL(0.06) });
  cor(METAL(0.37)); par('cabeca', 'mandibula', H({ a: [98, 556, 1744], b: [93, 563, 1780], c: [82, 606, 1791], d: [57, 630, 1823], e: [42, 659, 1829], f: [62, 648, 1788], g: [80, 621, 1748], h: [92, 590, 1738] }), ['a b c h +.05', 'h c g -.02', 'c d f g -.06', 'd e f -.1'], CAB, [0.8, 0, 0.5], 0.02, { avesso: METAL(0.06) });
  cor(METAL(0.26)); par('cabeca', 'grade', H({ a: [80, 578, 1797], b: [72, 588, 1806], c: [58, 616, 1816], d: [70, 612, 1803] }), ['a b c d'], CAB, [0.7, 0, 0.7], 0.008);
  // pálpebra de aço por baixo do olho, têmpora com rebite, placa da nuca e o disco da orelha
  cor(METAL(0.36)); par('cabeca', 'tempora', H({ a: [106, 464, 1664], b: [106, 464, 1772], c: [104, 494, 1787], d: [106, 515, 1762], e: [108, 498, 1722], f: [108, 498, 1688], g: [106, 520, 1652] }), ['a b c d e f g'], CAB, [1, 0, 0], 0.014); cor(METAL(0.6)); cravo('cabeca', cab([106, 486, 1767]), X, 3, CAB, { lados: 8 });
  cor(METAL(0.44)); meia('cabeca', 'nuca', { a: tCr(0, alt(466), 4), b: tCr(36, alt(470), 3), c: tCr(32, alt(500), 4), d: tCr(20, alt(526), 4), e: tCr(0, alt(523), 5) }, ['a b c d e'], CAB, TRAS, 0.014); cor(METAL(0.4)); meia('cabeca', 'nuca', { a: tCr(0, alt(530), 4), b: tCr(22, alt(533), 3), c: tCr(38, alt(505), 3), d: tCr(48, alt(512), 2), e: tCr(38, alt(570), 1), f: tCr(18, alt(560), 3), g: tCr(0, alt(556), 4) }, ['a b f g +.04', 'b c d e f -.04'], CAB, TRAS, 0.014);
  { const O = cab([100, 526, 1719]); cor(METAL(0.46)); aro('cabeca', 'orelha', O, X, [[-6, 19.6], [7, 19.6], [9.4, 17.6], [9.4, 15.2], [6.4, 14.4], [-6, 14.4]], CAB, { n: 22 }); cor(METAL(0.36)); disco('cabeca', 'orelha', O, X, [[-6, 14.6], [6.6, 14.6], [7.6, 12.6], [7.6, 1]], CAB, { n: 20 }); cor(COBRE(0.34)); aro('cabeca', 'orelha', O, X, [[6, 13.4], [8.4, 13.2], [8.8, 12.2], [6, 11.4]], CAB, { n: 20 }); cor(METAL(0.2)); disco('cabeca', 'orelha', cab([116, 522, 1708]), X, [[-1, 1.8], [1, 1.8]], CAB, { n: 6 }); }

  // ====================================================== PERNAS ======================================================
  const QU = [[664, 96, 74, 74], [700, 101, 78, 80], [738, 105, 80, 87], [764, 92, 79, 82], [796, 66, 74, 70], [826, 36, 62, 54]], vQ = elip(QU), fQ = face(QU), CALCA = (t) => TERNO(t, 0.12);
  cor((p) => fio(CALCA(0.47), sm(deY(p), 722, 738) * (1 - sm(Math.abs(deD(p)), 90, 104)))); loft('quadril', 'calca', [[664, 0.97], [667, 1], [700, 1], [738, 1], [764, 1], [796, 1], [826, 1]].map(([y, k]) => anel(vQ, RODA(16), y, k, 'Hips')), unico);
  cor(CALCA(0.54)); loft('quadril', 'cos', [[688, 1.0], [689, 1.035], [704, 1.035], [705, 1.0]].map(([y, k]) => anel(vQ, RODA(16), y, k, 'Hips')), unico);
  cor(fio(CALCA(0.3))); par('quadril', 'braguilha', cada({ a: [9, 706], b: [11, 706], c: [11, 764], d: [2, 788], e: [0.4, 786], f: [9, 762] }, fQ, 1.4), ['a b c f', 'f c d e'], 'Hips', FRENTE, 0.006, { par: false });
  for (const [a, b] of [[[14, 792], [58, 778]], [[16, 800], [44, 812]]]) { cor(fio(CALCA(0.33))); const P = cada({ a, b: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 1.4], c: b, d: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 1.4] }, (d, y, e) => [d, y, Math.max(fQ(d, Math.min(y, 744), e)[2] * (y > 780 ? 0.9 : 0.97), 58)], 2); par('quadril', 'ruga', P, ['a b c d'], 'Hips:.6 UpLeg:.4', FRENTE, 0.006); }
  // calças de alfaiataria: vinco na frente e atrás, barra com quebra sobre o sapato
  const JOELHO = 1090, CO = [[728, 48, 74, 80, 0, 53], [752, 53, 78, 86, 0, 56], [800, 58, 70, 78, 0, 60], [860, 58, 62, 66, 2, 61], [930, 52, 56, 58, 3, 59], [1000, 46, 50, 51, 4, 57], [1072, 41, 46, 46, 4, 57], [1130, 38, 43, 46, 1, 57], [1210, 36, 40, 44, -3, 57], [1290, 33, 38, 41, -6, 57], [1332, 33, 40, 40, -6, 57], [1352, 36, 45, 41, -5, 57], [1370, 37, 46, 42, -5, 57]], vP = elip(CO, 0.9);
  const VINCO = [0, 28, 58, 90, 122, 152, 180, 208, 238, 270, 302, 332], perna = (y, k = 1) => VINCO.map((u) => vP(u, y, k * (u === 0 || u === 180 ? 1.07 : 1)));
  const PP = (p) => { const y = deY(p), k = sm(y, 1034, 1126), h = 1 - sm(y, 752, 850), s = ladoDe(p); return pesos([[s + 'UpLeg', (1 - k) * (1 - 0.6 * h)], [s + 'Leg', k], ['Hips', 0.6 * h * (1 - k)]]); };
  cor((p) => fio(CALCA(0.45 + 0.05 * sm(Math.abs(Math.abs(deD(p)) - 57), 24, 4)), (1 - sm(deY(p), 800, 880)) * (1 - sm(Math.abs(deD(p)), 92, 108)))); loft('coxa', 'calca', [728, 752, 800, 860, 930, 1000, 1040, 1072, 1104, 1140, 1210, 1290, 1318, 1334, 1352, 1372, 1373].map((y, i) => { const k = { 0: 0.92, 12: 1.02, 13: 0.98, 14: 1.03, 16: 0.9 }[i] || 1; return [perna(y, k).map((q, j) => dx([q[0], q[1] + (y > 1360 ? (j === 0 ? -7 : j === 6 ? 6 : Math.abs(j - 6) > 4 ? -4 : 2) : 0), q[2]])), (p) => { const y2 = deY(p); if (y2 < 1200) return PP(p); const k2 = sm(y2, 1330, 1390) * 0.45, s = ladoDe(p); return pesos([[s + 'Leg', 1 - k2], [s + 'Foot', k2]]); }]; }));
  // uma perna só, da bacia à barra: depois do traço, o que passa do joelho vira a canela
  for (const [y, u0, u1, dy] of [[1064, 30, 86, 10], [1090, 330, 278, 12], [1326, 30, 84, 8], [1342, 332, 280, 9]]) { cor(fio(CALCA(0.3))); const g = (u, q) => vP(u, q, 1, 1.8); par(y > 1200 ? 'canela' : 'coxa', 'ruga', { a: g(u0, y), b: g((u0 + u1) / 2, y + dy * 0.5 - 1.5), c: g(u1, y + dy), d: g((u0 + u1) / 2, y + dy * 0.5 + 1.8) }, ['a b c d'], y > 1200 ? 'Leg' : PP, [0, 0, 1], 0.004); }

  // ---------- sapatos oxford: sola com salto, biqueira lisa, gáspea e cadarço. Na pose T, apontados para a frente (u para fora, h do chão, v para a ponta) ----------
  const FO = TP.Foot, pe = (u, h, v) => V(FO.x + px(u), px(h), FO.z + px(v)), BICO = 0.55, PF = (v) => (v > 78 ? 'ToeBase' : v > 52 ? 'Foot:.5 ToeBase:.5' : 'Foot');
  const fatia = (v, a, h0, h1, w = PF(v), t = 0.62, m = 0.62) => [[[-0.96, 0], [-1, m * 0.6], [-t, 0.9], [0, 1], [t, 0.9], [1, m * 0.6], [0.96, 0]].map(([x, y]) => pe(x * a + (v > 60 ? (v - 60) * 0.05 : 0), h0 + y * (h1 - h0), v)), w];
  cor(SAPATO(0.22)); loft('pe', 'sola', [[-46, 15], [-38, 24], [-10, 25], [24, 26], [58, 31], [84, 31], [106, 25], [122, 13]].map(([v, a]) => [[[-1, 7], [-1, 13], [1, 13], [1, 7]].map(([x, h]) => pe(x * a + (v > 60 ? (v - 60) * 0.05 : 0), h + (v > 90 ? (v - 90) * 0.12 : 0) - (v > 20 ? 6 : 0) * sm(v, 10, 50), v)), PF(v)])); cor(SAPATO(0.16)); loft('pe', 'salto', [[0, 0.96], [9, 1]].map(([h, k]) => [[[22, -4], [24, -26], [15, -45], [-15, -45], [-24, -26], [-22, -4]].map(([u, v]) => pe(u * k, h, v * k)), 'Foot']));
  cor(SAPATO(0.5)); loft('pe', 'cabedal', [fatia(-44, 13, 11, 40), fatia(-36, 21, 11, 66), fatia(-14, 23, 11, 84, 'Foot:.75 Leg:.25'), fatia(12, 24, 11, 82, 'Foot:.75 Leg:.25'), fatia(30, 25, 10, 66), fatia(50, 27, 8, 50), fatia(72, 28, 6, 40), fatia(76, 27, 6, 38)]);
  cor(SAPATO(0.56)); loft('pe', 'biqueira', [fatia(66, 27, 6, 36), fatia(70, 29.4, 5, 41.5), fatia(88, 28, 5, 36), fatia(104, 22.5, 6, 28), fatia(116, 13, 7, 20)]); void BICO;
  cor(SAPATO(0.42)); par('pe', 'gaspea', Object.fromEntries(Object.entries({ a: [15, 84, 8], b: [5, 80, 22], c: [6, 58, 46], d: [20, 46, 56], e: [27, 24, 40], f: [25.5, 30, 0], g: [21, 72, -4] }).map(([n, q]) => [n, pe(...q)])), ['a b c d e f g'], 'Foot', [0.8, 0.6, 0.1], 0.006); par('pe', 'gaspea', Object.fromEntries(Object.entries({ a: [-15, 84, 8], b: [-5, 80, 22], c: [-6, 58, 46], d: [-20, 46, 56], e: [-27, 24, 40], f: [-25.5, 30, 0], g: [-21, 72, -4] }).map(([n, q]) => [n, pe(...q)])), ['a b c d e f g'], 'Foot', [-0.8, 0.6, 0.1], 0.006);
  for (const [v, h] of [[20, 82], [27, 76], [34, 69.5], [41, 63]]) { cor(SAPATO(0.24)); rocha('pe', 'cadarco', [[-8.5, h - 3, v], [8.5, h - 3, v], [-8.5, h, v + 2.6], [8.5, h, v + 2.6], [0, h + 2.6, v + 1], [0, h - 4, v + 1]].map((q) => pe(...q)), 'Foot'); }

  // ====================================================== BRAÇOS ======================================================
  /** Ponto do braço: `a` ao longo dele, a partir do ombro, `h` para cima e `z` para a frente. */
  const A = (a, h, z) => [195 + a, 458 - h, z], AB = 'ForeArm', BR = 'Arm', eixoA = (l, n = 10, w = BR, f = 0.5) => l.map(([a, rh, rz = rh, h = 0, z = 0]) => [CIRC(n, f).map(([y, x]) => dx(A(a, h + y * rh, z + x * rz))), typeof w === 'function' ? w(a) : w]);
  const PC = (a) => { const k = sm(a, 120, 196); return `Arm:${(1 - k).toFixed(3)} ForeArm:${k.toFixed(3)}`; };
  // cápsula do pistão, com as cintas, e a haste que só aparece quando o braço se estica
  cor(METAL(0.42)); loft('braco', 'capsula', eixoA([[38, 34], [48, 42], [62, 45], [66, 50], [104, 52], [138, 49], [152, 44], [160, 34]], 12)); cor(METAL(0.2)); for (const a of [52, 124]) loft('braco', 'cinta', eixoA([[a - 6, 47], [a - 5, 54], [a + 5, 54], [a + 6, 47]], 16));
  cor(COBRE(0.5)); disco('braco', 'haste', dx(A(48, 0, 0)), X, [[0, 25], [2, 27], [112, 27], [114, 24]], 'Pistao', { n: 14 }); for (const [h, z] of [[36, 22], [36, -22], [-36, 0]]) { cor(METAL(0.6)); disco('braco', 'haste', dx(A(40, h, z)), X, [[0, 7], [122, 7]], 'Pistao', { n: 8 }); }
  cor(METAL(0.3)); disco('antebraco', 'eixo', dx(A(182, 0, -56)), Z, [[0, 26], [3, 34], [109, 34], [112, 26]], 'Arm:.5 ForeArm:.5', { n: 16 }); for (const s of [1, -1]) { cor(COBRE(0.4)); aro('antebraco', 'disco', dx(A(182, 0, s * 54)), V(0, 0, s), [[-4, 22], [4, 22], [6, 19], [4, 15], [-4, 15]], AB, { n: 16 }); }
  // cabos em arco por cima e a chapa curva de baixo
  for (const [z, h, r, m] of [[30, 84, 8, METAL(0.34)], [10, 92, 8.5, METAL(0.42)], [-14, 90, 8, METAL(0.3)], [-34, 80, 8, METAL(0.36)], [42, 66, 5, COBRE(0.46)], [-46, 62, 5, COBRE(0.42)]]) { cor(m); tubo('braco', 'cabo', [[36, h * 0.5], [66, h * 0.8], [106, h * 0.97], [148, h], [186, h * 0.86]].map(([a, y]) => dx(A(a, y, z))), r, [36, 66, 106, 148, 186].map(PC), { n: 7 }); }
  for (const [z, h, r] of [[34, -56, 7], [0, -62, 7.5], [-34, -56, 7]]) { cor(METAL(0.3)); tubo('braco', 'cabo', [[30, h * 0.6], [70, h], [120, h * 1.12], [168, h]].map(([a, y]) => dx(A(a, y, z))), r, [30, 70, 120, 168].map(PC), { n: 7 }); }
  cor((v) => TERNO(0.62 - 0.1 * sm(deD(v), 200, 380))); chapa('braco', [[20, -40, 46], [58, -62, 50], [104, -80, 52], [146, -74, 48], [176, -56, 40]].map(([a, h, b]) => [[b, 14], [b * 0.86, -4], [b * 0.4, -14], [-b * 0.4, -14], [-b * 0.86, -4], [-b, 14]].map(([z, y]) => A(a, h + y, z))), { w: (p) => { const k = sm(Math.abs(deD(p)), 310, 384), s = ladoDe(p); return pesos([[s + 'Arm', 1 - k], [s + 'ForeArm', k]]); }, esp: 0.012, bisel: 0.004, borda: METAL(0.5), tag: 'calha', oca: true, forro: METAL(0.1), centro: 0.6, eixo: 0 });
  // gola do cotovelo, com a fenda acesa antes da pedra
  cor(METAL(0.36)); loft('antebraco', 'gola', eixoA([[186, 52], [190, 74], [198, 84], [212, 88], [216, 78], [218, 60]], 14, AB)); cor(METAL(0.24)); for (const u of [18, 62, 118, 162, 206, 252, 298, 342]) { const c = Math.cos(u * GRAU), s = Math.sin(u * GRAU), q = (a, r, t) => dx(A(a, c * r - s * t, s * r + c * t)); rocha('antebraco', 'gomo', [188, 208].flatMap((a) => [[84, 12], [84, -12], [93, 9], [93, -9]].map(([r, t]) => q(a, a > 200 ? r + 3 : r - 6, t))), AB); }
  cor(ACESO(1)); loft('antebraco', 'brasa', eixoA([[214, 70], [215, 84], [226, 86], [227, 70]], 20, AB));
  // rolete do cotovelo, atravessado, com o anel aceso
  { const c = RODAS.Cotovelo.c, w = 'RodaCotovelo'; cor(METAL(0.4)); disco('antebraco', 'disco', [c[0], c[1], -70], Z, [[0, 24], [3, 29], [137, 29], [140, 24]], AB, { n: 18 }); for (const s of [1, -1]) { cor(METAL(0.3)); disco('antebraco', 'disco', [c[0], c[1], s * 68], V(0, 0, s), [[0, 25], [5, 25], [7, 21], [4, 17], [4, 0.5]], w, { n: 16 }); cor(ACESO(0.95)); aro('antebraco', 'brasa', [c[0], c[1], s * 70], V(0, 0, s), [[2, 21], [5.4, 20.4], [5.4, 17], [2, 16.4]], w, { n: 16 }); for (let i = 0; i < 4; i++) { const a = i * 90 * GRAU; cor(METAL(0.55)); disco('antebraco', 'disco', [c[0] + 9 * Math.cos(a), c[1] + 9 * Math.sin(a), s * 71], V(0, 0, s), [[0, 2.6], [3, 2.2]], w, { n: 6 }); } } }

  // ---------- antebraço de Bruto: manga de pedra marmoreada, oca na boca, com lajes por cima e a barra de pano por baixo ----------
  const FA = [[222, 74, -82, 78], [232, 100, -114, 100], [262, 124, -129, 116], [300, 132, -128, 121], [345, 124, -126, 119], [400, 112, -118, 111], [460, 102, -106, 101], [520, 95, -95, 94], [556, 94, -88, 92]], fa = (a) => em(FA, a), N14 = 14;
  /** Ponto da manga: `u` em graus a partir de cima, para a frente. */
  const man = (a, u, k = 1, e = 0) => { const [t, b, z] = fa(a), c = Math.cos(u * GRAU), s = Math.sin(u * GRAU); return A(a, (t + b) / 2 + pot(c, 0.82) * ((t - b) / 2 * k + e), pot(s, 0.82) * (z * k + e)); };
  { const tr = FA.map((_, i) => Array.from({ length: N14 }, () => (i && i < FA.length - 1 ? treme(4.2) : 0))), sec = (a, k, i) => [Array.from({ length: N14 }, (_, j) => dx(man(a, (j + 0.5) * 360 / N14, k, tr[i]?.[j] || 0))), AB];
    cor((v) => PEDRA(0.47 + 0.14 * sm(v.y, fy(430), fy(345)), 1)); loft('antebraco', 'manga', [sec(222, 0.72), ...FA.map(([a], i) => sec(a, 1, i)), sec(557, 0.86), sec(548, 0.82), sec(500, 0.8)], { cinta: true }); }
  cor(METAL(0.05)); loft('antebraco', 'fundo', [[498, 0.84], [500, 0.84]].map(([a, k]) => [Array.from({ length: N14 }, (_, j) => dx(man(a, (j + 0.5) * 360 / N14, k))), AB])); cor(METAL(0.24)); loft('antebraco', 'boca', [[546, 0.97, 2], [548, 1.0, 5], [558, 1.0, 5], [562, 0.98, 2], [562, 0.84, 0], [546, 0.82, 0]].map(([a, k, e]) => [Array.from({ length: 20 }, (_, j) => dx(man(a, j * 18, k, e))), AB]), { cinta: true });
  // lajes de pedra soltas, sobrepostas à manga, com lascas acesas entre elas
  for (const [a, u, la, lu, t] of [[262, -24, 30, 26, 0.6], [310, 8, 34, 26, 0.66], [352, -34, 30, 24, 0.58], [276, 40, 26, 24, 0.6], [330, 58, 30, 22, 0.54], [396, 10, 26, 24, 0.6], [290, 150, 32, 24, 0.44], [350, 205, 34, 26, 0.42], [420, 160, 28, 22, 0.42], [400, -70, 28, 22, 0.52], [300, -86, 30, 24, 0.5], [452, 44, 24, 20, 0.54]]) { const Q = [[-1, -0.5], [-0.5, -1], [0.5, -0.9], [1, -0.1], [0.7, 0.8], [-0.2, 1], [-0.9, 0.6]].map((q) => q.map((v) => v * 0.84)), o = {}; Q.forEach(([x, y], i) => { o['p' + i] = man(a + x * la + treme(4), u + y * lu + treme(4), 1, 5 + treme(1.4)); }); o.m = man(a + treme(5), u + treme(4), 1, 11); cor(fio(PEDRA(t, 0.9), 0.5)); const n = man(a, u, 1, 40), c = man(a, u, 1, 0); par('antebraco', 'laje', o, Q.map((_, i) => `p${i} p${(i + 1) % 7} m ${['+.06', '-.04', '+.02', '-.08', '-.02', '+.04', '+.08'][i]}`), AB, [n[0] - c[0], c[1] - n[1], n[2] - c[2]], 0.03); }
  cor((v) => TERNO(0.6 - 0.12 * sm(Math.abs(deF(v)), 20, 90))); chapa('antebraco', [[236, 9], [262, 11], [300, 12], [345, 12], [400, 12], [460, 12], [520, 12], [560, 13]].map(([a, e], i) => [118, 138, 160, 180, 200, 222, 242].map((u, k) => man(a, u + (k === 0 ? [6, 0, 4, -3, 3, -2, 2, 0][i] : k === 6 ? [-6, 0, -4, 3, -3, 2, -2, 0][i] : 0), 1, e))), { w: AB, esp: 0.02, bisel: 0.005, borda: TERNO(0.72), tag: 'barra', centro: 0.86, eixo: 0 });

  // ---------- fragmentos âmbar cravados na pedra ----------
  const lasca = (peca, P, N, r, w, g = 0) => { const [e, u, v] = base(N), c = dx(P), a = u.clone().multiplyScalar(Math.cos(g)).addScaledVector(v, Math.sin(g)), b = e.clone().cross(a); cor(ACESO(1)); rocha(peca, 'brasa', [1, -1].flatMap((s) => [[1, 0.86], [-1, 1], [-0.9, -1], [1, -0.9]].map(([x, y]) => c.clone().addScaledVector(a, px(x * r)).addScaledVector(b, px(y * r * 0.9)).addScaledVector(e, px(s * 2.4)))), w); };
  const fora = (a, u) => { const n = man(a, u, 1, 40), c = man(a, u, 1, 0); return V(n[0] - c[0], c[1] - n[1], n[2] - c[2]); };
  for (const [a, u, r, g] of [[238, -10, 11, 0.2], [330, -14, 9, 0.5], [286, 74, 6, 1], [470, 62, 7, 0.3], [372, 100, 5, 0.8], [256, 100, 6, 0.4], [430, -26, 5, 0.1], [300, 196, 7, 0.6], [440, 250, 6, 0.9]]) lasca('antebraco', man(a, u, 1, 7), fora(a, u), r, AB, g);

  // ====================================================== OMBREIRAS ======================================================
  const OM = 'Arm:.5 Shoulder:.5', IN = (p) => { const k = sm(Math.abs(deD(p)), 90, 170) * 0.62, s = ladoDe(p); return pesos([['Spine2', 1 - k], [s + 'Shoulder', k]]); };
  /** Pedra em anéis ao longo do braço: [d, topo, fundo, meia espessura], com as quinas gastas. */
  const pedra = (tag, L, w, n, tom, k = 4.5) => { cor((v) => PEDRA(tom + 0.13 * sm(v.y, fy(380), fy(285)), 1)); loft('ombreiras', tag, L.map(([d, t, b, z], i) => [Array.from({ length: n }, (_, j) => { const g = (j + 0.5 + (i % 2) * 0.24) * 360 / n * GRAU, q = i && i < L.length - 1 ? treme(k) : 0; return dx([d + treme(q ? 3 : 0), (t + b) / 2 - pot(Math.cos(g), 0.8) * ((b - t) / 2 + q), pot(Math.sin(g), 0.8) * (z + q)]); }), w])); };
  const LI = [[70, 306, 346, 36], [80, 288, 378, 64], [106, 277, 412, 88], [142, 281, 448, 100], [168, 292, 452, 100], [186, 318, 424, 82]], LE = [[172, 308, 408, 80], [186, 276, 430, 98], [222, 262, 436, 106], [262, 278, 426, 102], [298, 306, 404, 86], [322, 336, 374, 54]]; pedra('interna', LI, IN, 11, 0.5);
  pedra('externa', LE, OM, 11, 0.49);
  cor(METAL(0.16)); loft('ombreiras', 'vao', [[156, 66], [160, 82], [184, 84], [188, 66]].map(([d, r]) => [CIRC(16).map(([y, x]) => dx([d, 362 - y * r, x * r * 1.04])), OM]));
  // lajes assentadas na pedra: [ombreira, d, ângulo a partir de cima, meia largura, meia abertura, tom]
  const ombro = (L, d, u, e = 0) => { const [t, b, z] = em(L, d), g = u * GRAU; return [d, (t + b) / 2 - pot(Math.cos(g), 0.8) * ((b - t) / 2 + e), pot(Math.sin(g), 0.8) * (z + e)]; };
  for (const [L, w, d, u, la, lu, t] of [[LI, IN, 150, 62, 30, 34, 0.6], [LI, IN, 120, 8, 28, 26, 0.64], [LI, IN, 150, -62, 30, 34, 0.56], [LI, IN, 160, 118, 26, 24, 0.5], [LE, OM, 236, 12, 38, 26, 0.66], [LE, OM, 262, 56, 32, 24, 0.6], [LE, OM, 214, 84, 28, 24, 0.52], [LE, OM, 240, -46, 34, 28, 0.58], [LE, OM, 282, -88, 24, 26, 0.5]]) { const Q = [[-1, -0.5], [-0.5, -1], [0.5, -0.9], [1, -0.1], [0.7, 0.8], [-0.2, 1], [-0.9, 0.6]].map((q) => q.map((v) => v * 0.84)), o = {}; Q.forEach(([x, y], i) => { o['p' + i] = ombro(L, d + x * la + treme(3), u + y * lu + treme(3), 7 + treme(1.2)); }); o.m = ombro(L, d + treme(5), u + treme(4), 13); cor(fio(PEDRA(t, 0.8), 0.5)); const n = ombro(L, d, u, 40), c = ombro(L, d, u, 0); par('ombreiras', 'laje', o, Q.map((_, i) => `p${i} p${(i + 1) % 7} m ${['+.06', '-.04', '+.02', '-.08', '-.02', '+.04', '+.08'][i]}`), w, [n[0] - c[0], c[1] - n[1], n[2] - c[2]], 0.03); }
  for (const [d, y, f, n, r, g] of [[205, 285, 82, [0, 0.5, 1], 9, 0.5], [246, 346, 103, [0, 0, 1], 4, 0.2], [146, 372, 108, [0, 0, 1], 5, 0.9], [300, 402, 58, [0.6, -0.5, 0.6], 9, 0.7], [232, 300, -98, [0, 0.4, -1], 7, 0.3], [128, 340, -96, [0, 0, -1], 6, 0.6]]) lasca('ombreiras', [d, y, f], V(...n), r, d < 180 ? IN : OM, g);
  cor(ACESO(1)); par('ombreiras', 'brasa', { a: [314, 374, 40], b: [298, 392, 62], c: [268, 414, 78], d: [262, 420, 72], e: [292, 404, 52] }, ['a b e', 'b c d e'], OM, [0.4, -0.8, 0.5], 0.02);

  // ====================================================== SOBRETUDO ======================================================
  const SB = [[312, 72, 44, 72], [324, 114, 58, 84], [342, 150, 74, 92], [375, 168, 92, 100], [430, 170, 104, 104], [490, 163, 108, 105], [560, 151, 102, 98], [630, 141, 96, 90], [690, 148, 96, 92], [760, 174, 98, 108], [840, 206, 98, 124], [930, 238, 96, 138], [1010, 262, 92, 148], [1090, 282, 86, 156], [1175, 298, 80, 162]], vS = elip(SB, 0.86), fS = face(SB, 0.86), tS = face(SB, 0.86, -1);
  const BEIRA = [[312, 50], [342, 57], [400, 62], [540, 61], [630, 78], [690, 90], [760, 108], [840, 130], [930, 158], [1010, 183], [1090, 206], [1175, 226]], COLS = [0, 0.1, 0.22, 0.35, 0.48, 0.61, 0.74, 0.87, 1];
  const barra = (t) => 1078 + 90 * Math.exp(-((t / 0.1) ** 2)) + 18 * Math.exp(-(((t - 0.3) / 0.16) ** 2)), pan = (y, t, k = 0) => { const [a] = em(SB, y), [d0] = em(BEIRA, y), u0 = Math.asin(Math.min(1, d0 / a) ** (1 / 0.86)) / GRAU, q = vS(u0 + t * (180 - u0), y, 1, k); return t === 1 ? [y > 806 ? (y - 806) * 0.045 : 0, q[1], q[2]] : q; };
  const CAP = (l) => [[690, 'Hips'], [748, l + 'Capa1'], [852, l + 'Capa2'], [956, l + 'Capa3'], [1062, l + 'Capa4']], mistura = (l, y, k0 = 1) => { let i = 0; while (i < l.length - 1 && y > l[i + 1][0]) i++; const k = i < l.length - 1 ? sm(y, l[i][0], l[i + 1][0]) : 0; return [[l[i][1], (1 - k) * k0], ...(k > 0 ? [[l[i + 1][1], k * k0]] : [])]; };
  const PSO = (p) => { const y = deY(p); if (y < 690) return PEI(p); const l = ladoDe(p), d = Math.abs(deD(p)), f = deF(p), m = 0.72 * sm(-f, 40, 120) * (1 - sm(d, 70, 210)), c = 0.42 * sm(f, 10, 80) * sm(y, 750, 850) * (1 - 0.7 * sm(y, 920, 1080)); return soma([...mistura(CAP('Meio'), y, m * (1 - c)), ...mistura(CAP(l), y, (1 - m) * (1 - c)), [l + 'UpLeg', c]]); };
  /** Quanto dos veios aparece no pano: forte nas laterais do peito, some na lapela, no meio das costas e na barra. */
  const veios = (p) => { const y = deY(p), d = Math.abs(deD(p)), f = deF(p); return sm(d, f > 0 ? 70 : 40, f > 0 ? 112 : 120) * sm(y, 330, 400) * (1 - 0.92 * sm(y, 700, 1000)); };
  { const alto = [312, 324, 342, 375, 420, 475, 535, 600, 660, 690], L = alto.map((y) => COLS.map((t) => pan(y, t))); for (let j = 1; j <= 7; j++) { const s = j / 7; L.push(COLS.map((t, i) => pan(690 + (barra(t) - 690) * s, t, (i % 2 ? 7 : -4) * s * (i && i < 8 ? 1 : 0.3)))); }
    cor((p) => fio(MARMO(0.5 - 0.06 * sm(deY(p), 900, 700) + 0.1 * sm(deY(p), 860, 1080), veios(p)), deF(p) < 0 && Math.abs(deD(p)) < 5 && deY(p) < 812 ? 1 : 0)); chapa('sobretudo', L, { w: PSO, esp: 0.018, bisel: 0.006, borda: (p) => fio(PANOP(0.6), deF(p) < 0 && Math.abs(deD(p)) < 5 && deY(p) < 812 ? 1 : 0), tag: 'pano', oca: true, forro: PANOP(0.1, 0.6) }); }
  // costuras das costas e o topo da fenda
  for (const [P, k] of [[[[118, 470], [102, 560], [92, 640], [100, 720], [112, 800]], 0.24]]) { cor(PANOP(k)); fita('sobretudo', 'costura', P.map(([d, y]) => tS(d, y, 1.4)), 1.1, 1.6, PSO, { n: V(0, 0, -1) }); }
  // gola: sobe na nuca, dobra e cai sobre os ombros; na frente vira as duas pontas da gola
  { const GO = [[286, 54, 24, 57, -8], [298, 62, 34, 68, -7], [330, 92, 56, 92, -4], [344, 112, 66, 100, -2]], vG = elip(GO, 0.92), US = [52, 74, 98, 124, 152, 180], PG = (p) => { const k = 0.5 * sm(deY(p), 336, 296); return pesos([['Spine2', 1 - k], ['Neck', k]]); };
    const alt0 = [[312, 1], [306, 1], [298, 1], [291, 1], [287, 1], [286, 1]]; cor(PANOP(0.5)); chapa('sobretudo', [US.map((u, i) => vG(u, alt0[i][0] + 26, 0.86)), US.map((u, i) => vG(u, alt0[i][0], 0.99)), US.map((u, i) => vG(u, alt0[i][0] + 3, 1.1)), US.map((u, i) => vG(u, alt0[i][0] + [16, 22, 27, 29, 30, 31][i], 1.09)), US.map((u, i) => vG(u, alt0[i][0] + [22, 34, 44, 47, 49, 50][i], 1.07))], { meio: true, par: false, w: PG, esp: 0.012, bisel: 0.004, borda: PANOP(0.64), tag: 'gola', oca: true, forro: PANOP(0.2) }); }
  estado.corta = facetas(0.08);
  { const G = (o, e) => cada(o, fS, e), LP = 'Spine2:.86 Shoulder:.14';
    cor(PANOP(0.56)); par('sobretudo', 'gola', G({ a: [52, 314, 3], b: [68, 322, 2], c: [84, 346, 0], d: [101, 378, 0], e: [90, 398, 1], f: [64, 376, 2], m: [76, 356, 4] }, 5), ['a b m f', 'b c m +.04', 'c d m +.02', 'd e m -.06', 'e f m -.02'], LP, FRENTE, 0.02);
    cor(PANOP(0.6)); par('sobretudo', 'lapela', G({ a: [62, 380, 2], b: [90, 401, 0], c: [105, 409, 0], d: [99, 450, 0], e: [90, 520, 0], f: [80, 588, 0], g: [77, 624, -2], h: [62, 540, 1], i: [60, 460, 2], m: [80, 440, 4], n: [74, 540, 3] }, 6), ['a b m +.03', 'b c d m', 'd e n m -.03', 'e f n -.05', 'f g n -.06', 'g h n +.02', 'h i m n +.05', 'i a m +.06'], (p) => (deY(p) > 470 ? coluna(p) : pesos([['Spine2', 1]])), FRENTE, 0.024); }
  // botões à direita dele, casas do outro lado, bolso do peito e abas dos bolsos
  for (const [y, k] of [[508, 16], [600, 14], [668, 14], [740, 14]]) { const [d0] = em(BEIRA, y), q = fS(-(d0 + k), y, 5), n = V(-0.25, 0, 1); cor(COBRE(0.58)); disco('sobretudo', 'botao', q, n, [[-3, 8], [2, 8], [3.6, 6], [2.4, 4.8], [3.4, 2.6], [3.6, 1]], PSO, { par: false }); cor(PANOP(0.22)); par('sobretudo', 'casa', cada({ a: [d0 + k - 8, y - 1.4], b: [d0 + k + 8, y - 2.4], c: [d0 + k + 8, y + 0.6], d: [d0 + k - 8, y + 1.6] }, fS, 2.4), ['a b c d'], PSO, FRENTE, 0.006, { par: false }); }
  cor(PANOP(0.62)); par('sobretudo', 'bolso', cada({ a: [112, 474], b: [136, 466], c: [138, 478], d: [114, 487] }, fS, 5), ['a b c d'], PEI, [0.4, 0, 1], 0.012, { par: false });
  { const B = (u, y, e = 6) => vS(u, y, 1, e); for (const s of [1, -1]) { cor(PANOP(0.56)); par('sobretudo', 'bolso', Object.fromEntries(Object.entries({ a: B(50, 716, 3), b: B(80, 706, 3), c: B(80, 734, 5), d: B(65, 744, 6), e: B(50, 744, 5) }).map(([n, q]) => [n, [q[0] * s, q[1], q[2]]])), ['a b c d e'], PSO, [0.7 * s, 0, 0.7], 0.014, { par: false }); } }
  // broche de escudo na lapela esquerda dele
  { const E = (d, y, e = 0) => fS(d, y, 11 + e); cor(COBRE(0.6)); par('sobretudo', 'broche', { a: E(74, 420), b: E(83, 416), c: E(92, 420), d: E(91, 432), e: E(83, 440), f: E(75, 432), m: E(83, 427, 4) }, ['a b m +.1', 'b c m', 'c d m -.06', 'd e m -.1', 'e f m', 'f a m +.12'], 'Spine2', FRENTE, 0.01, { par: false }); }

  // ====================================================== GRAVATA ======================================================
  estado.corta = facetas(0.12); const GR = (p) => { const k = sm(deY(p), 366, 384); return pesos([['Spine2', 1 - k], ['Gravata', k]]); };
  cor(PANOP(0.5)); meia('gravata', 'no', cada({ a: [0, 342], b: [15, 343, -2], c: [12, 364, 0], d: [9, 376, 1], e: [0, 378, 5], m: [0, 360, 7] }, fT, 9), ['a b m +.04', 'b c m -.04', 'c d e m -.02'], GR, FRENTE, 0.03);
  cor(PANOP(0.47)); meia('gravata', 'lamina', cada({ a: [0, 376, 2], b: [8, 374], c: [20, 440], d: [23, 472], e: [0, 504, 3], m: [0, 440, 5] }, fT, 9), ['a b c m +.02', 'm c d e -.03'], GR, FRENTE, 0.022); cor(PANOP(0.3)); par('gravata', 'vinco', cada({ a: [2, 386], b: [3.4, 386], c: [2, 420] }, fT, 16), ['a b c'], GR, FRENTE, 0.004, { par: false });
  cor(COBRE(0.62)); { const c = [36, 346, 80]; disco('gravata', 'broche', c, V(0.35, 0.25, 1), [[-3, 7], [1.6, 7], [3, 5.4], [1.8, 4.4], [2.8, 2]], 'Spine2:.8 Neck:.2', { par: false, n: 14 }); }

  // ====================================================== CHAPÉU ======================================================
  const CH = 'Chapeu', NCH = 28, fi = Array.from({ length: NCH }, (_, i) => i / NCH * Math.PI * 2), ca = (u, v, q) => dx(cab([u, v, q]));
  /** Anel do chapéu: meia largura, meia profundidade e meio em q; `v(c, s)`: altura em cada ângulo; `amassa(graus)`: quanto entra. */
  const roda = (a, b, q0, v, amassa = () => 1) => fi.map((g) => { const s = Math.sin(g), c = Math.cos(g), k = amassa(Math.abs(((g / GRAU + 180) % 360) - 180)); return ca(a * s * k, v(c, s), q0 + b * c * (0.35 + 0.65 * k)); });
  const vIn = (c) => 457 + 17 * c, vFi = (c) => 419 + (c > 0 ? 19 : 9) * c, vFora = (c) => 459 + (c > 0 ? 53 * c ** 1.5 : 18 * c), belisca = (k) => (g) => 1 - k * Math.exp(-(((g - 52) / 21) ** 2));
  cor((p) => fio(PANOP(0.5), 0.45)); loft('chapeu', 'copa', [[roda(98, 118, 1766, (c) => vIn(c) + 4)], [roda(99, 119, 1765, (c) => vFi(c))], [roda(97, 114, 1764, (c) => 383 + 8 * c, belisca(0.1))], [roda(89, 104, 1764, (c) => 349 + 4 * c, belisca(0.22))], [roda(74, 97, 1765, (c) => 327 + 10 * Math.abs(c) ** 1.4, belisca(0.24))], [roda(57, 90, 1766, (c) => 316 + 18 * Math.abs(c) ** 1.5, belisca(0.2))], [roda(30, 74, 1766, (c) => 332 + 9 * Math.abs(c))], [roda(12, 52, 1764, () => 345)]].map(([P]) => [P, CH]), unico);
  cor(FITA(0.5)); loft('chapeu', 'fita', [[100, 120, (c) => vFi(c) - 1], [103.5, 123.5, (c) => vFi(c) + 0.5], [105.5, 125.5, (c) => vIn(c) + 1], [101, 121, (c) => vIn(c) + 5]].map(([a, b, v]) => [roda(a, b, 1766, v), CH]), unico);
  { const L = (g, v, e) => { const s = Math.sin(g * GRAU), c = Math.cos(g * GRAU); return ca((105 + e) * s, v, 1766 + (125 + e) * c); }; cor(FITA(0.42)); rocha('chapeu', 'laco', [66, 84].flatMap((g) => [vFi(0.2) - 1, vIn(0.2) - 2].flatMap((v) => [L(g, v, -2), L(g, v, 4.6)])), CH, unico); cor(FITA(0.58)); rocha('chapeu', 'laco', [72, 78].flatMap((g) => [vFi(0.2) - 2, vIn(0.2) - 1].flatMap((v) => [L(g, v, 0), L(g, v, 7)])), CH, unico); }
  cor(fio(PANOP(0.46), 0.5)); moldura('chapeu', 'aba', fi.map((g) => { const s = Math.sin(g), c = Math.cos(g), P = (t, dv) => { const a = lerp(98, 174, t), b = lerp(118, 193, t), q0 = lerp(1766, 1768, t), v = lerp(vIn(c), vFora(c), t) + 7 * Math.sin(t * Math.PI) * (1 - 0.5 * Math.max(0, c)) - (c > 0 ? 4 * c * Math.sin(t * Math.PI) : 0); return ca(a * s, v + dv, q0 + b * c); }; return [P(0, -3), P(0.5, -3), P(0.94, -3.2), P(1, 0), P(0.94, 3.4), P(0.5, 4), P(0, 4)]; }), CH, unico);

  // ====================================================== MÃOS ======================================================
  const fechada = matrizesPunho({ J, onde, MAO, CX, troca }), maos = criarPose(fechada), HM = onde('Hand'); HM.x -= CX; estado.folha = maos.abre; estado.corta = facetas(0.12);
  const m3 = (a, b, c) => V(HM.x + px(a), HM.y + px(b), HM.z + px(c));
  // pulso: eixo escuro que entra na manga e o arco aceso
  cor(METAL(0.16)); loft('mao', 'pulso', [[-96, 48, 'ForeArm'], [-40, 52, 'ForeArm:.8 Hand:.2'], [-6, 56, 'ForeArm:.4 Hand:.6'], [26, 58, 'Hand']].map(([a, r, w]) => [CIRC(14).map(([y, z]) => m3(a, y * r, z * r)), w])); cor(COBRE(0.42)); for (const a of [-26, -8]) loft('mao', 'cobre', [[a - 6, 52], [a - 4, 58], [a + 4, 58], [a + 6, 52]].map(([q, r]) => [CIRC(16).map(([y, z]) => m3(q, y * r, z * r)), 'ForeArm:.5 Hand:.5'])); cor(ACESO(1)); loft('mao', 'brasa', [[6, 50], [7, 63], [12, 63], [13, 50]].map(([q, r]) => [CIRC(18).map(([y, z]) => m3(q, y * r, z * r * 1.1)), 'Hand']));
  // costas da mão: bloco de aço com chanfro largo, respiro aceso, nervuras de cobre e a palma escura
  cor(METAL(0.5)); loft('mao', 'mao', [[12, 50, -28, 76, 0.86], [20, 58, -34, 82, 1], [96, 56, -38, 86, 1], [166, 48, -34, 86, 1], [180, 40, -26, 82, 0.96]].map(([a, t, b, z, k]) => [[[1, 0.2], [0.82, 0.86], [0.6, 1], [-0.6, 1], [-0.82, 0.86], [-1, 0.2], [-0.94, -1], [0.94, -1]].map(([x, y]) => m3(a, (y > 0 ? y * t : -y * b) * k, x * z * k)), 'Hand']));
  cor(METAL(0.26)); loft('mao', 'palma', [[26, 62], [36, 70], [132, 72], [148, 66]].map(([a, z]) => [[[z, -30], [z * 0.86, -50], [-z * 0.86, -50], [-z, -30]].map(([c, b]) => m3(a, b, c)), 'Hand']));
  cor(METAL(0.58)); par('mao', 'dorso', { a: m3(24, 60, 50), b: m3(24, 60, -50), c: m3(150, 55, -56), d: m3(150, 55, 56), e: m3(90, 63, 0) }, ['a b e +.06', 'b c e -.04', 'c d e', 'd a e +.04'], 'Hand', [0, 1, 0], 0.014);
  cor(METAL(0.34)); rocha('mao', 'respiro', [[30, 58, 24], [30, 58, -24], [40, 74, 20], [40, 74, -20], [84, 73, 22], [84, 73, -22], [94, 60, 26], [94, 60, -26]].map((q) => m3(...q)), 'Hand'); cor(ACESO(1)); rocha('mao', 'brasa', [[50, 72, 13], [50, 72, -13], [52, 76.5, 12], [52, 76.5, -12], [76, 76, 12], [76, 76, -12], [78, 72, 13], [78, 72, -13]].map((q) => m3(...q)), 'Hand');
  for (const z of [-44, -15, 15, 44]) { cor(COBRE(0.46)); rocha('mao', 'cobre', [[98, 57, z - 2.4], [98, 57, z + 2.4], [102, 64, z - 1.8], [102, 64, z + 1.8], [168, 58, z - 3], [168, 58, z + 3], [170, 50, z - 3], [170, 50, z + 3]].map((q) => m3(...q)), 'Hand'); } cor(ACESO(0.9)); for (const s of [1, -1]) disco('mao', 'brasa', m3(72, 16, s * 84), V(0, 0, s), [[-3, 5], [2.4, 5], [3.4, 3]], 'Hand', { n: 8 });
  // dedos: nó de cobre em gomos, chapa comprida e dobra de cobre, como na folha
  const gomos = (tag, c, r, l, w) => { cor(COBRE(0.44)); const K = [[-1, 0.8], [-0.94, 0.97], [-0.42, 1], [-0.36, 0.9], [-0.3, 1], [0.3, 1], [0.36, 0.9], [0.42, 1], [0.94, 0.97], [1, 0.8]]; loft('mao', tag, K.map(([z, k]) => [CIRC(10).map(([x, y]) => c.clone().add(V(px(x * r * k), px(y * r * k), px(z * l)))), w])); };
  MAO.dedos.forEach(([n, k, t]) => { const c = k * PASSO, no = ([a, b]) => [DEDO[0][0] + (a - DEDO[0][0]) * t, DEDO[0][1] + (b - DEDO[0][1]) * t], g = n === 'Pinky' ? 0.93 : 1;
    gomos('cobre', m3(DEDO[0][0] + 2, DEDO[0][1], c), 34 * g, 18.6, `Hand${n}1:.6 Hand:.4`);
    for (let f = 0; f < 3; f++) { const P = no(DEDO[f]), Q = no(DEDO[f + 1]), D = [Q[0] - P[0], Q[1] - P[1]], q = Math.hypot(...D), u = [D[0] / q, D[1] / q], nf = [-u[1], u[0]], w = `Hand${n}${f + 1}`, at = (s, h, z) => m3(P[0] + u[0] * s + nf[0] * h, P[1] + u[1] * s + nf[1] * h, c + z), E = [22, 19, 16][f] * g, L = [18.6, 17.6, 16.4][f], sec = (s, k2) => [[[-0.8, -1], [0.62, -1], [1, -0.62], [1, 0.62], [0.62, 1], [-0.8, 1]].map(([h, z]) => at(s, h * E * k2, z * L * k2)), w];
      cor(METAL([0.5, 0.46, 0.42][f])); loft('mao', 'dedo', [sec(f ? 9 : 14, 0.86), sec(f ? 13 : 19, 1), sec(q - (f < 2 ? 16 : 2), 1), sec(q - (f < 2 ? 12 : -5), 0.8)]);
      if (f < 2) gomos('cobre', at(q, 0, 0), [20, 17][f] * g, L * 0.98, `Hand${n}${f + 2}:.5 Hand${n}${f + 1}:.5`); } });
  { const P = MAO.polegar.map((q) => q.map((v) => v * ESC)); cor(METAL(0.3)); rocha('mao', 'polegar', [[6, 8, 60], [6, -28, 58], [54, 4, 78], [58, -30, 70], [16, -4, 86], [14, -30, 84], [40, -16, 96], [42, -38, 92]].map((q) => m3(...q)), 'Hand:.7 HandThumb1:.3');
    for (let f = 0; f < 3; f++) { const a = m3(...P[f]), b = m3(...P[f + 1]), d = b.clone().sub(a), q = d.length() * ESC; d.normalize(); const U = Z.clone().addScaledVector(d, -d.z).normalize(), W = d.clone().cross(U), r = [[26, 24], [23, 21], [20, 18]][f], sec = (s, k) => [[[-0.7, -1], [0.7, -1], [1, -0.7], [1, 0.7], [0.7, 1], [-0.7, 1], [-1, 0.7], [-1, -0.7]].map(([x, y]) => a.clone().addScaledVector(d, px(s)).addScaledVector(U, px(x * r[0] * k)).addScaledVector(W, px(y * r[1] * k))), `HandThumb${f + 1}`];
      if (f) { cor(COBRE(0.5)); const K = [[-1, 0.8], [-0.4, 1], [-0.3, 0.9], [0.3, 0.9], [0.4, 1], [1, 0.8]], [e, u, v] = base(W); loft('mao', 'cobre', K.map(([z, k]) => [CIRC(10).map(([x, y]) => a.clone().addScaledVector(e, px(z * r[1] * 0.98)).addScaledVector(u, px(x * (r[0] - 2) * k)).addScaledVector(v, px(y * (r[0] - 2) * k))), `HandThumb${f}:.5 HandThumb${f + 1}:.5`])); }
      cor(METAL([0.5, 0.48, 0.44][f])); loft('mao', 'dedo', [sec(f ? 12 : -4, 0.84), sec(f ? 16 : 2, 1), sec(q - (f < 2 ? 14 : 0), 1), sec(q - (f < 2 ? 10 : -6), 0.78)]); } }
  estado.folha = null;

  // ====================================================== CHARUTO ======================================================
  { const c = dx(CHARUTO), w = 'Charuto', S = { par: false, n: 10 }, r = 9; cor(COBRE(0.26)); disco('charuto', 'charuto', c, Y, [[-66, 5.6], [-60, 7.6], [-30, r], [62, r], [63, r - 1]], w, S); cor(FITA(0.6)); disco('charuto', 'charuto', c, Y, [[-30, r - 1], [-29, r + 0.9], [-17, r + 0.9], [-16, r - 1]], w, S); cor(COBRE(0.7)); disco('charuto', 'charuto', c, Y, [[-25.4, r], [-25, r + 1.5], [-21, r + 1.5], [-20.6, r]], w, S); cor(CABO(0.7)); disco('charuto', 'cinza', c, Y, [[61, r - 0.6], [62, r + 0.2], [70, r - 0.4], [71, r - 2]], w, S); cor(ACESO(1)); disco('charuto', 'brasa', c, Y, [[69, r - 2], [70, r - 1.2], [74, r - 3], [75.5, 1]], w, S); }

  // ---------- luzes: os dois olhos em amêndoa, numa peça à parte ----------
  estado.corta = null; estado.mix = null; const n0 = tris.length; estado.zona = 'olho';
  par('cabeca', 'olho', H({ a: [78, 519, 1826], b: [50, 526, 1855], c: [33, 533, 1869], d: [25, 541, 1874], e: [38, 545, 1869], f: [53, 546, 1857], g: [65, 535, 1842], m: [48, 536, 1866] }), ['a b m', 'b c m', 'c d e m', 'e f m', 'f g a m'], CAB, [0.3, 0, 1], 0.012); for (const t of tris.slice(n0)) for (let i = 0; i < 3; i++) t[i] = { ...t[i], borda: true };
  const luzes = tris.splice(n0);

  // o traço usa os blocos inteiros, antes de sumirem as faces escondidas, com os punhos fechados
  const SLOT = /^(chapeu|sobretudo|gravata|ombreiras|charuto)$/, semLado = (p) => p.replace(/[ED]$/, ''); for (const t of tris) if (SLOT.test(semLado(t.peca))) t.peca = semLado(t.peca);
  const equipamento = tris.filter((t) => SLOT.test(t.peca)), dele = tris.filter((t) => !SLOT.test(t.peca)); tris.length = 0; tris.push(...dele);
  const naFolha = criarPose(fechada), inteiros = [...tris, ...equipamento].filter((t) => !/prega|ruga|casa|costura|vinco|cadarco|braguilha|grade/.test(t.tag) && t.peca !== 'charuto').map((t) => Object.assign([...t], { vol: t.vol, zona: t.zona, peca: t.peca, tag: t.tag, m: /^(mao|antebraco)/.test(t.peca) ? (t[0].p.x > CX ? 1 : 2) : /^(chapeu|cabeca)$/.test(t.peca) ? 3 : 0, o: /^(braco|ombreiras)/.test(t.peca) }));
  naFolha.marca(inteiros);
  const FINO = /cobre|dedo|disco|orelha|botao|broche|brasa|cabo|haste|barra|xale|bolso|colarinho|nuca|gomo|grade|laco|fivela|respiro|dorso|gaspea|biqueira|sola/;
  const tracos = tracar(inteiros, { junto: (a, b) => (a.m === b.m || a.o || b.o) && !(a.tag === b.tag && /^(cabo|calca)$/.test(a.tag)) && !(a.m === 3 && b.m !== 3), slot: (t) => (SLOT.test(t.peca) ? t.peca : null), largura: (a, b) => (/^(cabeca|chapeu)$/.test(a.peca) ? 0.5 : FINO.test(a.tag) || FINO.test(b.tag) ? 0.55 : 0.9), abreDir: naFolha.abreDir });
  for (const t of tris) if (/^coxa/.test(t.peca) && deY(t[0].p) + deY(t[1].p) + deY(t[2].p) > JOELHO * 3) t.peca = t.peca.replace('coxa', 'canela');
  esconder(tris, (bloco) => !SLOT.test(bloco.peca));
  const corpo = tris.length; tris.push(...equipamento); maos.marca(tris, (t) => /^mao/.test(t.peca)); facetar(tris, 13); alisar(tris, (t) => LISO.test(t.tag) && 'liso'); sombrear(tris); for (const t of tris) t.forEach((v) => { v.ao ??= 1; });
  pincelar(tris, naFolha); for (const t of tris) if (t[0].f && !LISO.test(t.tag)) t.forEach((v) => { v.nt = maos.abreDir(t.nf, v.w); });
  // desenho de mármore: dá a volta no braço (em volta de x) ou no corpo (em volta de y) sem emenda. A unidade é uma repetição do desenho, não o metro
  const marmora = (t) => { const s = t[0].p.x < CX ? -1 : 1, pano = t[0].mix[3] > 0.5, om = t.peca === 'ombreiras', voltas = pano ? 3 : 2, cy = fy(om ? 356 : 462), n = t.nf; let a0 = null;
    if (!pano && Math.abs(n.x) > 0.8) return t.forEach((v, i) => { t[i] = { ...v, tinta: [v.p.z * 1.5 + s * 0.3, v.p.y * 1.5] }; });
    t.forEach((v, i) => { let a = pano ? Math.atan2(v.p.x - CX, v.p.z) : Math.atan2(s * v.p.z, v.p.y - cy); if (a0 === null) a0 = a; if (a - a0 > Math.PI) a -= 2 * Math.PI; if (a - a0 < -Math.PI) a += 2 * Math.PI; const g = a / (2 * Math.PI) * voltas; t[i] = { ...v, tinta: pano ? [g, v.p.y * 1.45] : [s * (v.p.x - CX) * 1.5 + (s < 0 ? 0.37 : 0), g + (s < 0 ? 0.21 : 0)] }; }); };
  for (const t of tris) { const m = t[0].mix?.[3]; if (m !== undefined && (Math.abs(m - 0.2) < 0.02 || Math.abs(m - 0.6) < 0.02)) marmora(t); }
  facetar(luzes, 12); for (const t of luzes) for (let i = 0; i < 3; i++) t[i] = { ...t[i], uv: [0.5, 0.5], ao: 1 };
  if (process.env.CONTA) { const c = {}; for (const t of [...tris, ...tracos]) { const k = t.zona === 'tinta' ? 'TRAÇO' : `${t.peca.replace(/[ED]$/, '')}.${t.tag}`; c[k] = (c[k] || 0) + 1; } console.log(Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 44).map((q) => q.join(' ')).join(', ')); }
  void bloco; void malha; void pousa; void pts;
  return { corpo: tris.slice(0, corpo), equipamento: tris.slice(corpo), tracos, luzes };
}
