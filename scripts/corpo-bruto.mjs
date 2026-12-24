// Variante BRUTO (Impacto / Rocha): blocos de pedra sobre um corpo de argila, traçados sobre a folha de quatro vistas.
// As peças são desenhadas na pose da folha (braços para baixo) e levadas para a pose T do esqueleto pelo inverso da pose.
// Só o lado esquerdo é descrito. Coordenadas em pixels da folha com 2000 px de largura: [d, y, p], com d e p medidos a partir do eixo do corpo.
import * as T from 'three';
import { V, quadro, ajustarMaos, criarKit, criarPose, esconder, facetar, matrizesPunho, pincelar, sombrear, tracar } from './kit-blocos.mjs';
const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);

const ESC = 287, MEIO = 291, PERFIL = 1318, CHAO = 968, CX = 0.01; // px por metro, eixo do corpo na frente, z = 0 no perfil, solas
const fy = (y) => (CHAO - y) / ESC, pz = (x) => (PERFIL - x) / ESC;
const px = ([x, y, p]) => V((MEIO - x) / ESC, fy(y), pz(p));      // ponto lido na vista de frente: só as mãos ainda usam
const dx = ([d, y, p]) => V(d / ESC, fy(y), p / ESC);             // [d = distância até o eixo do corpo, y, p = quanto avança para a frente no perfil]

// ---------- esqueleto: juntas na pose da folha [d, y, p] ----------
const JUNTAS = {
  Hips: [0, 545, 6], Spine: [0, 505, 4], Spine1: [0, 455, -4], Spine2: [0, 395, -16], Neck: [0, 312, 0], Head: [0, 274, 30], HeadTop_End: [0, 205, 43],
  Shoulder: [36, 328, -4], Arm: [148, 347, -17], ForeArm: [170, 470, -32], Hand: [195, 594, 6],
  UpLeg: [62, 578, 6], Leg: [85, 748, 14], Foot: [100, 905, -18],
};
const S = Object.fromEntries(Object.entries(JUNTAS).map(([n, p]) => [n, dx(p)]));
const GRAU = Math.PI / 180;
/** Giro que leva o eixo do braço (+x na pose T) para `d`, com as costas da mão viradas para fora e `giro` graus para a frente. */
const giroBraco = (d, giro) => { const x = d.clone().normalize(), y = V(Math.cos(giro * GRAU), 0, Math.sin(giro * GRAU)); y.addScaledVector(x, -y.dot(x)).normalize(); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, x.clone().cross(y))); };
/** Giro que leva o eixo da perna (−y na pose T) para `d`, com a ponta do pé `giro` graus para fora. */
const giroPerna = (d, giro) => { const y = d.clone().normalize().negate(), z = V(Math.sin(giro * GRAU), 0, Math.cos(giro * GRAU)); z.addScaledVector(y, -z.dot(y)).normalize(); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(y.clone().cross(z), y, z)); };
const entre = (a, b) => S[b].clone().sub(S[a]);
/** Rotação de cada osso do lado esquerdo na pose da folha, em relação à pose T. */
const GIRO = {
  Arm: giroBraco(entre('Arm', 'ForeArm'), 6), ForeArm: giroBraco(entre('ForeArm', 'Hand'), 14), Hand: giroBraco(V(-0.05, -1, 0.15), 24),
  UpLeg: giroPerna(entre('UpLeg', 'Leg'), 12), Leg: giroPerna(entre('Leg', 'Foot'), 16), Foot: giroPerna(V(0, -1, 0), 25),
};
const L = { braco: entre('Arm', 'ForeArm').length(), ante: entre('ForeArm', 'Hand').length(), coxa: entre('UpLeg', 'Leg').length(), canela: entre('Leg', 'Foot').length() };
const ERGUE = L.coxa + L.canela - (S.UpLeg.y - S.Foot.y); // com as pernas retas o corpo fica um pouco mais alto que na folha
/** Juntas na pose T. */
const TP = Object.fromEntries(Object.entries(S).map(([n, p]) => [n, p.clone().add(V(0, ERGUE, 0))]));
TP.ForeArm = TP.Arm.clone().add(V(L.braco, 0, 0)); TP.Hand = TP.ForeArm.clone().add(V(L.ante, 0, 0));
TP.Leg = TP.UpLeg.clone().add(V(0, -L.coxa, 0)); TP.Foot = TP.Leg.clone().add(V(0, -L.canela, 0));
TP.ToeBase = TP.Foot.clone().add(V(0, -TP.Foot.y + 0.02, 0.24)); TP.Toe_End = TP.ToeBase.clone().add(V(0, 0, 0.16));

/** Pose da folha para o jogo: rotação de cada osso em relação ao pai, nos eixos do personagem. */
export const POSE = (() => {
  const p = Object.fromEntries(['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'LeftShoulder', 'RightShoulder', 'LeftToeBase', 'RightToeBase'].map((n) => [n, [0, 0, 0, 1]])), rel = (pai, n) => (pai ? GIRO[pai].clone().invert() : new T.Quaternion()).multiply(GIRO[n]);
  for (const [n, pai] of [['Arm'], ['ForeArm', 'Arm'], ['Hand', 'ForeArm'], ['UpLeg'], ['Leg', 'UpLeg'], ['Foot', 'Leg']]) { const q = rel(pai, n); p['Left' + n] = q.toArray(); p['Right' + n] = [q.x, -q.y, -q.z, q.w]; }
  return p;
})();

// ---------- punhos de marreta, desenhados já fechados ----------
/** Ponto da folha [x na frente, y, x no perfil] nos eixos da mão: x do pulso para os nós dos dedos, y para as costas da mão, z para o polegar. */
const naMao = (x, y, p) => px([x, y, p]).sub(S.Hand).applyQuaternion(GIRO.Hand.clone().invert());
/** Eixo do dedo no punho fechado, em pixels [ao longo da mão, para as costas]: nó, primeira dobra, segunda dobra, ponta. */
const DEDO = [[66, 14], [84, -12], [60, -20], [57, -2]], falange = [0, 1, 2].map((i) => [DEDO[i + 1][0] - DEDO[i][0], DEDO[i][1] - DEDO[i + 1][1]]), rumo = falange.map(([x, y]) => (Math.atan2(y, x) / GRAU + 360) % 360), dobras = rumo.map((a, i) => a - (rumo[i - 1] || 0));
export const MAO = {
  no: DEDO[0][0] / ESC, passo: 24 / ESC, falanges: falange.map(([x, y]) => Math.hypot(x, y) / ESC),
  dedos: [['Index', 1.36, 1.02], ['Middle', 0.36, 1.03], ['Ring', -0.64, 0.98], ['Pinky', -1.62, 0.88]].map(([n, k, t]) => [n, k, t, dobras, DEDO[0][1] / ESC]),
  polegar: [[112, 605, 1296], [128, 616, 1268], [144, 634, 1262], [146, 656, 1266]].map((q) => naMao(...q).toArray()), aberto: [0.62, -0.28, 0.73], giros: {},
};

/** Põe as juntas do esqueleto Mixamo nas proporções do Bruto. As rotações da animação não mudam. */
export function ajustarOssos(root) {
  const no = (n) => root.listNodes().find((q) => q.getName() === 'mixamorig:' + n), hips = no('Hips').getTranslation();
  const poe = (n, p, l = 1) => { const q = no(n); if (q) q.setTranslation(V(l * p.x + CX, p.y, p.z).applyMatrix4(new T.Matrix4().fromArray(q.getParentNode().getWorldMatrix()).invert()).toArray()); };
  for (const n of ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'HeadTop_End']) poe(n, TP[n]);
  for (const [lado, l] of [['Left', 1], ['Right', -1]]) for (const n of ['Shoulder', 'Arm', 'ForeArm', 'Hand', 'UpLeg', 'Leg', 'Foot', 'ToeBase', 'Toe_End']) poe(lado + n, TP[n], l);
  const novo = no('Hips').getTranslation();
  for (const a of root.listAnimations()) for (const c of a.listChannels()) if (c.getTargetPath() === 'translation' && /Hips/.test(c.getTargetNode().getName())) {
    const o = c.getSampler().getOutput(), v = o.getArray().slice(); for (let i = 0; i < v.length; i++) v[i] += novo[i % 3] - hips[i % 3]; o.setArray(v);
  }
  ajustarMaos(root, MAO);
}

export function corpoBruto({ J, CX, onde, troca }) {
  const { tris, estado, pesos, coluna, OITO, unico, loft, placa, rocha, malha, pousa } = criarKit({ J, CX, troca, COLUNA: [[fy(532), 'Hips'], [fy(490), 'Spine'], [fy(440), 'Spine1'], [fy(388), 'Spine2'], [9, 'Spine2']] });

  // da pose da folha para a pose T: inverso da mistura das matrizes dos ossos
  const matriz = (n, lado) => {
    const base = n.replace(/^(Left|Right)/, ''), g = GIRO[base] || (/^(Hand|Toe)/.test(base) ? GIRO[/^Hand/.test(base) ? 'Hand' : 'Foot'] : null), pai = GIRO[base] ? base : /^Hand/.test(base) ? 'Hand' : 'Foot';
    if (!g) return new T.Matrix4().makeTranslation(0, -ERGUE, 0);
    const q = lado < 0 ? new T.Quaternion(g.x, -g.y, -g.z, g.w) : g, m = (p) => V(lado * p.x + CX, p.y, p.z), t = m(S[pai]), o = m(TP[pai]);
    return new T.Matrix4().makeTranslation(...t.toArray()).multiply(new T.Matrix4().makeRotationFromQuaternion(q)).multiply(new T.Matrix4().makeTranslation(...o.negate().toArray()));
  };
  const M = Object.fromEntries(Object.entries(J).map(([n, i]) => [i, matriz(n, n.startsWith('Right') ? -1 : 1)]));
  const daFolha = (p, w) => { const m = new Array(16).fill(0); let s = 0; for (const [j, x] of w) { s += x; M[j].elements.forEach((e, i) => { m[i] += e * x; }); } return p.clone().applyMatrix4(new T.Matrix4().fromArray(m.map((e) => e / s)).invert()); };
  // ---------- cores: a mistura de cada ponto é [cor do rosto, argila, tom (0,5 = neutro), poros] ----------
  /** Tom pela direção da face, como nas facetas pintadas da folha: claro para cima e para a frente, escuro para baixo. */
  const facetas = (k, luz = V(-0.1, 0.82, 0.56).normalize()) => (l) => l.map((t) => { const n = t[1].p.clone().sub(t[0].p).cross(t[2].p.clone().sub(t[0].p)).normalize(), x = k * n.dot(luz); return t.map((v) => ({ ...v, mix: [v.mix[0], v.mix[1], T.MathUtils.clamp(v.mix[2] + x, 0.2, 0.72), v.mix[3]] })); });
  const cor = (m, zona = 'principal') => { estado.zona = zona; estado.mix = typeof m === 'function' ? m : () => m; }, pedra = (t = 0.5) => cor([0, 0, t, 0]), rosto = (t = 0.5) => cor([1, 0, t, 0]), argila = (t = 0.5) => cor([0, 1, t, 0], 'junta'), pano = (t = 0.5) => cor([0, 0, t, 0], 'pano'), sombra = () => cor([0, 0, 0.4, 0], 'sombra');
  const comP = (l, w) => l.map((k) => Object.assign(dx(k), { w: k[3] || w })), D = (rows) => rows.map((l) => l.map((k) => dx(k).toArray()));
  /** Pedregulho traçado: casco convexo dos vértices lidos na folha. */
  const bloco = (peca, tag, pts, w) => rocha(peca, tag, comP(pts, w), w);
  /** O mesmo para uma peça central: os pontos fora do eixo entram dos dois lados. */
  const central = (peca, tag, pts, w) => rocha(peca, tag, comP(pts.flatMap((q) => (q[0] ? [q, [-q[0], ...q.slice(1)]] : [q])), w), w, unico);
  /** Bloco traçado face a face com os pontos da folha. */
  const lapidado = (peca, tag, pts, faces, w, op) => malha(peca, tag, Object.fromEntries(Object.entries(pts).map(([n, k]) => [n, Object.assign(dx(k), { w: k[3] })])), faces, w, op);
  const chapa = (peca, rows, op = {}) => placa(peca, op.tag || peca, D(rows), { esp: 0.05, bisel: 0.01, ...op });
  const oct = (d, y, p, a, b, w, c = 0.5) => [OITO(c).map(([u, v]) => dx([d + u * a, y, p + v * b])), w];
  const FR = V(0, 0, 1), LD = V(1, 0, 0), TR = V(0, 0, -1);
  /** Risco fino encostado na superfície já desenhada, como aparece na vista daquele lado. */
  const encosta = (q, N, sobra = 0.1) => { const p = pousa(dx(q), N); if (!p) throw new Error('sem superfície em ' + q); return p.addScaledVector(N, sobra / ESC); };
  const risco = (peca, pts, N, w, r = 0.7) => { const P = pts.map((q) => encosta(q, N)), g = estado.corta; estado.corta = null; cor([0, 0, 0.1, 0]); loft(peca, 'risco', P.map((p, i) => { const t = P[Math.min(i + 1, P.length - 1)].clone().sub(P[Math.max(0, i - 1)]).normalize(), u = t.clone().cross(N).normalize(), v = t.clone().cross(u); return [[[1, 0], [0, 1], [-1, 0], [0, -1]].map(([a, b]) => p.clone().addScaledVector(u, a * r / ESC).addScaledVector(v, b * r / ESC)), w]; })); estado.corta = g; };

  let equipamento; const T2 = 'Spine2', HD = 'Head', sm = T.MathUtils.smoothstep;
  estado.folha = daFolha; estado.corta = facetas(0.2);
  // ---------- argila: corpo contínuo por baixo das pedras ----------
  cor((p) => [0, 1, 0.46 - 0.2 * sm(p.y, fy(330), fy(300)) * sm(p.z, 0.02, 0.14), 0], 'junta'); estado.corta = facetas(0.16);
  const pescoco = (p) => { const k = sm(p.y, fy(322), fy(255)); return new Map([[J.Spine2, Math.max(0, 1 - 2 * k)], [J.Neck, 1 - Math.abs(2 * k - 1)], [J.Head, Math.max(0, 2 * k - 1)]].filter(([, x]) => x > 0.001)); };
  loft('tronco', 'pescoco', [oct(0, 346, 14, 62, 58, pescoco), oct(0, 324, 18, 48, 40, pescoco), oct(0, 304, 18, 40, 36, pescoco), oct(0, 280, 18, 37, 34, pescoco), oct(0, 250, 22, 33, 27, pescoco)], unico);
  argila(0.46);
  const miolo = [[570, 70, 78, -60], [545, 78, 82, -66], [512, 77, 80, -66], [484, 80, 79, -72], [445, 90, 84, -84], [400, 102, 84, -92], [362, 104, 80, -90], [336, 100, 66, -78], [318, 84, 46, -62], [302, 58, 30, -44]];
  loft('tronco', 'tronco', miolo.map(([y, a, f, t]) => [[[1, -0.5], [1, 0.3], [0.45, 0.97], [0, 1], [-0.45, 0.97], [-1, 0.3], [-1, -0.5], [-0.5, -1], [0, -0.94], [0.5, -1]].map(([u, v]) => dx([u * a, y, (f + t) / 2 + v * (f - t) / 2])), coluna]), unico);
  // cordas do pescoço, base da garganta e clavículas
  argila(0.44);
  bloco('tronco', 'corda', [[37, 264, 33], [45, 282, 22], [47, 295, 18], [36, 288, 40], [18, 318, 58], [14, 327, 60], [36, 319, 46], [35, 328, 48], [30, 268, 20], [34, 300, 14], [20, 326, 34]], pescoco);
  bloco('tronco', 'clavicula', [[46, 296, 24], [60, 308, 32], [73, 318, 40], [49, 326, 54], [38, 318, 50], [48, 300, 8], [70, 322, 16], [40, 326, 24]], T2);
  cor((p) => [0, 1, 0.14 + 0.38 * sm(fy(306) - p.y, 0, 0.11), 0], 'junta'); central('tronco', 'garganta', [[0, 312, 56], [16, 320, 60], [15, 330, 66], [0, 344, 74], [6, 340, 72], [0, 312, 30], [16, 334, 34], [0, 346, 40]], T2);
  // ponte do ombro: liga o peito ao braço por baixo da ombreira
  argila(0.46);
  loft('tronco', 'ponte', [[85, 352, -10, 34, 44, T2], [109, 350, -14, 40, 44, `${T2}:.6 Shoulder:.4`], [131, 350, -16, 36, 38, 'Shoulder:.4 Arm:.6']].map(([d, y, p, a, b, w]) => [OITO(0.5).map(([u, v]) => dx([d, y + u * a, p + v * b])), w]));
  sombra(); bloco('tronco', 'axila', [[96, 370, 14], [122, 372, 8], [96, 428, 10], [121, 420, 4], [96, 370, -52], [124, 372, -46], [96, 430, -44], [122, 424, -40], [106, 396, 22], [106, 398, -62]], `${T2}:.7 Shoulder:.3`); argila(0.46);
  // braço e cotovelo
  const cano = (y, l, d, f, t, w) => [[[d, y, -14], [d, y, -36], [d - 22, y, t], [l + 18, y, t], [l, y, t + 22], [l, y, f - 14], [l + 18, y, f], [d - 24, y, f]].map((q) => dx(q)), w];
  loft('braco', 'braco', [cano(372, 118, 178, 0, -66, 'Arm'), cano(405, 118, 186, 2, -68, 'Arm'), cano(432, 120, 190, 2, -70, 'Arm'), cano(462, 126, 193, 2, -72, 'Arm:.75 ForeArm:.25'), cano(486, 134, 194, 4, -66, 'Arm:.4 ForeArm:.6'), cano(515, 142, 190, 6, -56, 'ForeArm')]);
  argila(0.58); bloco('braco', 'cotovelo', [[152, 449, -80], [160, 430, -80], [172, 427, -82], [188, 434, -76], [204, 470, -66], [166, 467, -84], [190, 455, -80], [158, 456, -84], [160, 440, -50], [196, 460, -42], [170, 474, -50], [152, 474, -62]], 'Arm:.6 ForeArm:.4');
  argila(0.5); bloco('braco', 'antecubito', [[170, 412, 2], [181, 404, -30], [186, 428, -8], [181, 442, 4], [196, 440, -24], [193, 456, -14], [178, 470, 6], [172, 492, 14], [152, 482, 16], [156, 498, 20], [138, 474, 12], [140, 486, 12], [160, 440, -30], [150, 490, -20]], 'Arm:.5 ForeArm:.5');
  // pulso
  argila(0.52); loft('antebraco', 'punho', [oct(193, 572, -4, 20, 22, 'ForeArm'), oct(193, 588, 2, 25, 25, 'ForeArm:.7 Hand:.3'), oct(193, 601, 7, 25, 28, 'ForeArm:.3 Hand:.7'), oct(192, 614, 12, 17, 20, 'Hand')]);
  // quadril e coxas por dentro
  argila(0.44); loft('quadril', 'quadril', [oct(0, 545, 8, 82, 68, 'Hips'), oct(0, 575, 6, 82, 64, 'Hips'), oct(0, 605, 4, 58, 52, 'Hips'), oct(0, 632, 4, 26, 34, 'Hips')], unico);
  const groin = 'Hips:.5 UpLeg:.5';
  loft('coxa', 'miolo', [oct(65, 566, 12, 26, 56, groin), oct(69, 592, 16, 28, 52, 'UpLeg:.7 Hips:.3'), oct(74, 640, 16, 33, 48, 'UpLeg'), oct(83, 690, 18, 36, 46, 'UpLeg'), oct(83, 720, 14, 34, 38, 'UpLeg:.85 Leg:.15'), oct(84, 748, 8, 35, 36, 'UpLeg:.5 Leg:.5'), oct(87, 776, 0, 34, 34, 'Leg:.85 UpLeg:.15'), oct(89, 800, -6, 32, 36, 'Leg')]);
  // joelho por trás: hexágono de argila com o topo em trapézio
  argila(0.58); bloco('canela', 'poplite', [[59, 719, -26, 'UpLeg:.8 Leg:.2'], [92, 713, -26, 'UpLeg:.8 Leg:.2'], [103, 742, -24], [94, 760, -26, 'Leg'], [67, 763, -26, 'Leg'], [59, 744, -24], [64, 725, -33], [90, 720, -33], [84, 739, -39], [70, 741, -39], [66, 760, -34, 'Leg'], [98, 742, -33], [70, 726, 0], [90, 726, 0], [80, 760, 0, 'Leg']], 'UpLeg:.5 Leg:.5');

  // ---------- cabeça ----------
  estado.corta = facetas(0.17); rosto(0.42);
  central('cabeca', 'cranio', [[11, 205.5, 46], [11, 206.5, 23], [28, 215, 52], [29, 215.5, 18], [14, 217, 7], [35, 236, 58], [37, 240, 38], [37, 240, 12], [24, 238, -1], [24, 246.5, 0], [30, 251, 12], [36, 262, 30], [36, 262, 44], [33, 256, 60], [27, 232, 68], [12, 222, 79], [22, 226, 72]], HD);
  rosto(0.6); central('cabeca', 'testa', [[13, 223.5, 82], [23.5, 227, 74], [28.5, 245, 68.5], [5.5, 253, 94], [0, 253, 94.5], [28, 246.5, 60], [6, 254.5, 86], [23, 226, 56], [12, 217, 66]], HD);
  for (const l of [[[14.6, 225.5, 0], [12.8, 236, 0], [5.6, 242.4, 0], [5.2, 251.5, 0]]]) risco('cabeca', l, FR, HD, 0.42);
  // face funda e escura por trás da máscara; olhos em sombra sob a sobrancelha
  rosto(0.26); central('cabeca', 'face', [[34, 257, 60], [23, 284, 65], [21.5, 268, 69], [30, 249, 66], [8, 254, 84], [0, 254, 84], [0, 290, 80], [22, 290, 60], [30, 262, 40], [18, 296, 50]], HD);
  estado.corta = null; cor([0, 0, 0.04, 0], 'sombra'); bloco('cabeca', 'olho', [[28, 245, 67.5], [5.6, 253, 86.6], [6, 258, 87.4], [12, 259.6, 83], [27, 251, 67.4], [26, 248, 60], [10, 258, 70]], HD); estado.corta = facetas(0.17);
  rosto(0.7); bloco('cabeca', 'palpebra', [[28.6, 251, 67], [32.6, 257.4, 61.5], [21, 268.5, 73], [12.4, 259.4, 83.4], [29, 256, 58], [20, 264, 60]], HD);
  rosto(0.55); central('cabeca', 'mascara', [[5, 256, 88.4], [5, 270, 90.4], [20, 268, 72.5], [21.5, 282.6, 69], [14.4, 278.8, 80.5], [0, 278.8, 89], [9, 278.8, 87], [20, 268, 54], [20, 282, 54], [4, 258, 64]], HD);
  rosto(0.68); central('cabeca', 'nariz', [[4, 253.4, 91.6], [5, 269.6, 93], [0, 253.4, 92], [0, 269.6, 93.4], [4.6, 271, 86], [3.6, 254, 80]], HD);
  rosto(0.68); central('cabeca', 'labio', [[14, 280.4, 81.5], [8, 280.6, 91], [0, 280.6, 91.6], [23.6, 285.6, 68.5], [13.4, 288, 87], [0, 287.6, 91], [18, 288, 74], [14, 282, 60], [14, 287, 60]], HD);
  rosto(0.54); central('cabeca', 'queixo', [[13.6, 288, 89.5], [16.4, 306, 90], [0, 306.4, 90.4], [0, 288, 90], [15, 309, 84.5], [16, 308, 66], [15, 288, 66]], HD);
  rosto(0.46); bloco('cabeca', 'mandibula', [[25.4, 269, 66], [24, 285.4, 68.5], [15.2, 289.4, 80], [17, 305.5, 76], [36.6, 287, 39], [36.6, 262, 37], [35.4, 262, 56], [33.4, 259, 61], [22, 304, 60], [16, 296, 40], [20, 264, 38]], HD);
  sombra(); central('cabeca', 'papada', [[13, 308.6, 80], [16, 307.4, 66], [35, 288.6, 40], [30, 296, 40], [0, 315, 54], [12, 312, 54], [14, 294, 34]], HD);
  rosto(0.46); bloco('cabeca', 'orelha', [[34, 236.6, 31], [34, 244, 46], [34, 257, 45], [34, 266, 39], [34, 260, 25.5], [34, 249.6, 24], [40.6, 239, 32], [41.4, 246, 43.4], [41, 256, 42.6], [38, 263, 38.4], [40.4, 258, 28], [41, 249, 27]], HD);

  // ---------- trapézio, peitoral, costelas ----------
  estado.corta = facetas(0.27); pedra(0.45);
  bloco('tronco', 'trapezio', [[41, 262, -2], [30, 261, -18], [11, 274, -42], [45, 265, -20], [79, 279, -26], [105, 299, -28], [103, 301, -4], [95, 313, -62], [56, 319.5, -83], [26, 300, -77], [17, 299, -68], [46, 285, -60], [47, 294, 16], [44, 283, 16], [64, 291, 18], [75, 319, 30], [92, 316, 24], [84, 281, -6], [48, 320, -20], [22, 296, -30]], `${T2}:.8 Shoulder:.2`);
  const peito = (p) => { const k = T.MathUtils.clamp((Math.abs(p.x - CX) - 0.26) / 0.12, 0, 1) * 0.3; return k ? new Map([[J.Spine2, 1 - k], [J.LeftShoulder, k]]) : pesos(T2); };
  pedra(0.47); bloco('tronco', 'peito', [[1.4, 344, 80], [1.4, 401, 105], [9.6, 344.5, 88], [9.6, 398, 113.5], [8, 405, 109], [20, 414.5, 106], [71, 404, 91], [72, 424, 78], [105, 379.5, 49], [108.5, 393, 40], [92.5, 350, 57], [88, 327, 46], [66, 323, 57], [60, 332.5, 69], [15, 333, 80], [1.4, 344, 46], [1.4, 401, 56], [88, 328, 18], [107, 388, 10], [72, 422, 36], [60, 325, 30]], peito);
  estado.corta = facetas(0.24); pedra(0.45);
  central('tronco', 'costela', [[0, 404, 104], [24, 412, 101], [19.5, 432, 110], [0, 431, 112.5], [0, 440, 107], [20, 441, 103], [0, 406, 60], [20, 436, 60]], T2);
  bloco('tronco', 'costela', [[25.6, 413, 101], [66, 424, 80], [53.5, 445, 90], [20.6, 432.6, 110], [21, 441, 104], [51, 453, 84], [60, 420, 50], [24, 414, 60], [48, 450, 50]], coluna);
  pedra(0.41); bloco('tronco', 'costela', [[66.6, 424, 80], [87, 416, 58], [88.5, 441, 51], [81, 464, 55], [64, 472, 73], [54.6, 446.6, 89.4], [72, 420, 40], [80, 455, 36], [62, 466, 44]], coluna);
  bloco('tronco', 'serratil', [[87, 416, 60], [84.6, 440, 63], [104, 429, 31], [107, 412, 36], [97, 435, 46], [90, 420, 30], [100, 424, 14]], T2);
  bloco('tronco', 'serratil', [[89, 440, 50], [104, 429.6, 30], [113, 444, 4], [100, 462, -4], [87.6, 479, 26], [80, 466, 54], [85, 478, 4], [92, 436, 10], [82, 468, 20]], coluna);
  // abdômen: três pares de gomos
  estado.corta = facetas(0.2); pedra(0.46);
  bloco('tronco', 'gomo', [[1.6, 443.6, 103], [22, 441.6, 104], [46, 454, 92], [58, 471, 79], [46, 484.4, 86], [1.6, 480, 103], [9, 451, 109], [26, 445.6, 107.6], [47, 461, 95], [41, 476, 97], [5, 471, 110], [4, 450, 60], [50, 470, 56], [6, 478, 60]], coluna);
  bloco('tronco', 'gomo', [[1.6, 482, 101], [8, 481.4, 103], [46, 486.4, 85], [50, 498, 79], [43, 511, 83], [33, 516, 91], [1.6, 512, 101], [9, 486.6, 107], [40, 490, 93], [31, 507, 97], [4, 504, 108], [4, 486, 60], [44, 498, 56], [6, 510, 60]], coluna);
  bloco('tronco', 'gomo', [[1.6, 514, 101], [34, 518, 91], [43, 513, 83], [43.4, 532, 82], [34, 546, 88], [1.6, 548, 99], [6, 518.6, 105], [36, 521.6, 92], [28, 539, 98], [3, 539, 104], [4, 520, 60], [40, 524, 56], [6, 546, 60]], coluna);
  // blocos da cintura, dos lados até as costas
  pedra(0.44); chapa('tronco', [[[62, 497, 65], [84, 488, 32], [86, 487, -10], [80, 489, -44], [60, 495, -66]], [[57, 509, 74], [87, 504, 36], [88.5, 502, -10], [84, 502, -46], [54, 505, -71]], [[52, 529, 79], [87, 518, 38], [89, 516, -10], [86, 516, -46], [46, 518, -72]]], { w: coluna });

  // ---------- costas ----------
  estado.corta = facetas(0.25, V(-0.1, 0.85, -0.52).normalize()); pedra(0.46);
  bloco('tronco', 'costas', [[3.6, 318, -84], [17, 301, -78], [26, 302, -80], [55, 322, -87], [12, 326, -97], [12, 345, -102], [41, 376, -105.5], [10, 390, -107], [3.6, 345, -96], [3.6, 395, -101], [51, 400.6, -91], [20, 442, -89], [8, 436, -91], [3.6, 430, -88], [65, 332, -76], [50, 381, -90], [10, 330, -50], [50, 360, -50], [20, 430, -50]], T2);
  bloco('tronco', 'omoplata', [[68, 337, -83], [106, 351.6, -64], [112, 378, -68], [78, 400, -99], [53, 381, -100], [117.6, 380, -52], [110, 400, -58], [78, 416, -92], [53, 401, -93], [66, 334, -72], [106, 349.6, -52], [70, 350, -44], [104, 390, -34]], T2);
  pedra(0.42); bloco('tronco', 'dorsal', [[54, 407.6, -94.5], [78, 421, -95], [107, 407, -64], [113, 430, -46], [112, 450, -34], [85, 481, -34], [62, 479.4, -68], [20, 445, -91], [89, 437, -82], [42, 438, -96], [66, 462, -82], [98, 464, -48], [100, 420, -20], [84, 472, -14], [40, 440, -50]], coluna);
  pedra(0.44); bloco('tronco', 'lombar', [[8.6, 464, -83], [20, 454, -84], [60, 484, -70], [50, 499, -74], [45, 520, -70], [12, 520, -74], [6.6, 489, -80], [24, 468, -88], [19, 500, -83], [46, 494, -78], [20, 470, -40], [44, 510, -40]], coluna);
  // coluna de argila: colar da nuca, losangos e contas
  argila(0.54); estado.corta = facetas(0.18, V(-0.1, 0.85, -0.52).normalize());
  const gema = (rows, w = coluna) => chapa('tronco', rows, { meio: true, w, bisel: 0.005 });
  gema([[[0, 248, 0], [8, 249, 0], [24, 256, 4]], [[0, 259, -10], [6, 259, -10], [15, 268, -10]], [[0, 263, -13], [8, 263, -13], [14, 270, -13]]], pescoco);
  gema([[[0, 259, -11], [6, 259, -10]], [[0, 268, -22], [14, 268, -18]], [[0, 277, -32], [8, 277, -30]]], pescoco);
  gema([[[0, 278, -35], [8, 278, -33]], [[0, 298, -62], [17, 299, -58]], [[0, 317, -80], [3, 316, -79]]], T2);
  gema([[[0, 318, -82], [3, 318, -81]], [[0, 386, -98], [3, 386, -97]], [[0, 432, -87], [3, 432, -86]]]);
  gema([[[0, 432, -88], [3, 433, -87]], [[0, 447, -95], [19, 447, -88]], [[0, 466, -84], [3, 466, -83]]]);
  gema([[[0, 467, -83], [6, 467, -81]], [[0, 478, -86], [9, 478, -82]], [[0, 491, -79], [5, 491, -78]]]);
  gema([[[0, 492, -80], [5, 492, -78]], [[0, 505, -80], [8, 505, -76]], [[0, 520, -78], [11, 520, -74]]]);

  // ---------- ombreiras, bíceps, tríceps e cotovelo ----------
  estado.corta = facetas(0.27); pedra(0.45);
  bloco('braco', 'ombro', [
    [117, 291, -2], [117, 290.5, -44], [106, 303, 26], [106, 300, -52], [112, 317, 38], [146, 328, 41], [168, 320, 14], [168, 311, -44], [147, 362, 42], [118, 360, 42], [96, 327, 36], [100, 325, -58],
    [184, 349, 19], [192.6, 362, -5], [191, 351, -54], [191, 350, 15], [184, 367, 28], [174, 363, 34], [113, 386, 26], [165, 398, 4], [171, 408, -12], [185, 395, -14], [170, 393, -42], [187, 393, -40],
    [115, 310, -62], [152, 324, -70], [109, 323, -68], [128, 357, -83], [163, 343, -80], [175, 358, -72], [171, 378, -64], [121, 366, -78], [112, 380, -30]], 'Arm:.85 Shoulder:.15');
  pedra(0.44); bloco('braco', 'biceps', [[126, 402, 26], [145, 397.6, 18], [149, 418, 30], [162.5, 448, 28], [134, 460, 29], [122, 432, 28], [111, 412, 16], [110, 440, 14], [126, 470, 14], [150, 482, 11], [174, 463, 8], [172, 425, 14], [170, 409, 2], [118, 399, 0], [178, 452, -4], [150, 478, -8], [116, 446, -8], [170, 408, -8]], 'Arm:.95 ForeArm:.05');
  estado.corta = facetas(0.25, V(0.1, 0.85, -0.5).normalize());
  bloco('braco', 'triceps', [[146, 377, -76], [125, 391, -70], [160, 410, -90], [141, 430, -90], [186, 391, -64], [190, 418, -78], [188, 433, -78], [160, 430, -90], [118, 403, -56], [118, 436, -58], [130, 441, -80], [199, 411, -52], [201, 434, -50], [178, 384, -34], [198, 402, -34], [201, 431, -34], [126, 384, -40], [122, 436, -40], [190, 436, -56]], 'Arm');
  pedra(0.41); bloco('braco', 'triceps', [[143, 429, -89], [161, 429, -89], [151, 444, -86], [130, 440, -81], [151, 476, -78], [136, 459, -74], [118, 435, -58], [122, 452, -54], [140, 474, -56], [146, 440, -50], [152, 470, -56]], 'Arm:.95 ForeArm:.05');
  bloco('braco', 'triceps', [[188, 431, -78], [201, 432, -50], [201, 430, -36], [208, 456, -52], [198, 445, -68], [204, 460, -62], [198, 452, -40], [189, 436, -56]], 'Arm:.8 ForeArm:.2');
  const cot = 'Arm:.35 ForeArm:.65';
  pedra(0.45); bloco('braco', 'olecrano', [[165, 465, -84, 'Arm:.5 ForeArm:.5'], [190, 456, -80, 'Arm:.5 ForeArm:.5'], [175, 487, -96], [201, 480, -90], [208, 482, -72], [206, 512, -80], [183, 519, -84], [164, 498, -82], [168, 468, -62], [204, 500, -60], [170, 500, -62], [190, 460, -58]], cot);
  // antebraços: o losango claro da frente, os painéis de fora, a boca em V para o cotovelo e a aba do pulso
  estado.corta = facetas(0.26); pedra(0.45);
  lapidado('antebraco', 'antebraco', {
    a1: [205, 448, -26], a2: [222, 457, -60], a3: [243, 512, -56], a4: [239, 596, -12], A: [203, 456, -20], B: [217, 487, -8], C: [214, 511, 7], D: [200, 525, 28], E: [182, 501, 20], F: [190, 467, -8],
    G: [216, 582, 26], H: [207, 587, 30], I: [197, 574, 39], K: [168, 580, 38], L: [160, 588, 24], M: [165, 555, 34], N: [157, 534, 24], O: [177, 491, 17], P: [165, 499, 20], Q: [157, 499, 12], R: [135, 486, -12], T1: [131, 530, -14], T2: [133, 530, -34], U: [155, 562, -6],
    b2: [218, 491, -72], b3: [211, 527, -80], b4: [183, 532, -82], b5: [163, 503, -68], b6: [138, 490, -34], b7: [180, 553, -80], b8: [190, 577, -62], b9: [190, 605, -37], b10: [223, 580, -46], b11: [151, 535, -58], b12: [155, 568, -36], b13: [160, 594, -20], e1: [226, 602, -28],
    c1: [211, 451, -50], c2: [210, 497, -62], c3: [204, 514, -71], c4: [186, 519, -73], c5: [167, 498, -60],
    r1: [230, 607, -13], r2: [219, 591, 18], r3: [207, 595, 23], r4: [195, 583, 32], r5: [168, 590, 31], r6: [162, 595, 20], r7: [164, 602, -17], r8: [190, 612, -31], r9: [221, 609, -24],
  }, ['A B C D E F +.13', 'a1 a2 a3 B A -.05', 'a3 a4 G C B -.02', 'C G H I D +.08', 'D I K M E', 'E M N P O -.04', 'F E O -.08', 'a1 A F', 'P N Q +.06', 'Q N T1 R', 'N M U T1 -.05', 'M K L U -.03', 'R T1 T2 b6', 'b6 T2 b11 b5', 'T1 U b12 T2', 'T2 b12 b11', 'U L b13 b12', 'b5 b11 b7 b4', 'b7 b11 b12 b8', 'b8 b12 b13 b9', 'b4 b7 b3', 'b7 b8 b10 b3', 'b8 b9 e1 b10', 'b3 b10 a3 b2', 'b10 e1 a4 a3', 'a2 b2 a3',
    'a2 c1 c2 b2', 'b2 c2 c3 b3', 'b3 c3 c4 b4', 'b4 c4 c5 b5', 'b5 c5 b6', 'a4 G r2 r1', 'G H r3 r2', 'H I r4 r3', 'I K r5 r4', 'K L r6 r5', 'L b13 r7 r6', 'b13 b9 r8 r7', 'b9 e1 r9 r8', 'e1 a4 r1 r9'], 'ForeArm');

  // ---------- coxas, joelhos, canelas ----------
  const COX = 'UpLeg', alto = 'UpLeg:.72 Hips:.28', BX = 'UpLeg:.95 Leg:.05'; estado.corta = facetas(0.25); pedra(0.45);
  lapidado('coxa', 'coxa', {
    t1: [74, 583, 64, alto], t2: [53, 597, 84, alto], t3: [53, 622, 88], t4: [66, 667, 90], t5: [78, 688, 84], t6: [109, 683, 74], t7: [111, 667, 74], t8: [84, 602, 48, alto],
    o1: [89, 605, -26, alto], o2: [126, 663, 34], o3: [128, 683, 28], o4: [119, 722, 24, BX], n2: [121, 660, -28], n3: [126, 682, -24], n4: [118, 726, -13, BX], k1: [69, 710, 70, BX], k2: [87, 707, 64, BX], k3: [113, 707, 55, BX],
    i0: [45, 606, 50, alto], i1: [41, 685, 64], i2: [46, 640, 70], i3: [26, 693, 32], i4: [31, 720, 26, BX], i5: [61, 740, 34, BX], q1: [46, 642, -22], q2: [25, 684, -24], q3: [31, 716, -10, BX], q4: [46, 738, 0, BX],
    p1: [60, 638, -37], p2: [47, 676, -39], p3: [53, 703, -35], p4: [58, 714, -30, BX], s1: [82, 622, -37], s2: [90, 664, -41], s3: [94, 702, -35], s4: [92, 708, -30, BX],
  }, ['t1 t2 t3 t4 t5 t6 t7 t8 +.05', 't8 t7 o2 -.03', 't7 t6 o3 o2', 't8 o2 n2 o1', 'o2 o3 n3 n2', 't6 k3 o4 o3', 'o3 o4 n4 n3', 't5 k1 k2', 't5 k2 k3 t6', 't4 t5 k1 +.12', 't4 k1 i1 +.02', 't3 t4 i1 i2 -.05', 't2 t3 i2 i0 -.06', 'i2 i1 i3', 'i1 k1 i5 i4 i3', 'i0 i2 q1', 'i2 i3 q2 q1', 'i3 i4 q3 q2', 'i4 i5 q4 q3',
    'q1 q2 p2 p1', 'q2 q3 p3 p2', 'q3 q4 p4 p3', 'p1 p2 s2 s1', 'p2 p3 s3 s2', 'p3 p4 s4 s3', 's1 s2 n2 o1', 's2 s3 n3 n2', 's3 s4 n4 n3'], COX);
  const JOE = 'UpLeg:.5 Leg:.5', J0 = 'UpLeg:.62 Leg:.38', J1 = 'UpLeg:.3 Leg:.7';
  pedra(0.46); bloco('canela', 'joelho', [[80, 723, 74, J0], [107, 715.6, 70, J0], [86, 752, 79], [118, 745, 68], [69, 751, 62], [124, 746, 44], [112, 718, 50, J0], [76, 724, 58, J0], [90, 786, 50, J1], [114, 782, 45, J1], [68, 762, 52], [71, 744, 38], [122, 754, 32], [88, 787, 38, J1], [112, 784, 34, J1]], JOE);
  pedra(0.44); lapidado('canela', 'canela', {
    f1: [124, 792, 47], f2: [86, 799, 51], f3: [91, 850, 36], f4: [98, 886, 31], f5: [133, 880, 29], f6: [131, 852, 33], u1: [122, 755, 24], u2: [117, 783, 42], u3: [86, 790, 46], u4: [70, 773, 38], u5: [46, 760, 15],
    n1: [78, 820, 43], n2: [58, 813, 35], n3: [36, 810, 10], n4: [79, 838, 38], n5: [62, 855, 9], n6: [69, 853, 28], n7: [61, 899, 8], n8: [74, 908, 17], o1: [141, 792, 20], o2: [133, 853, 14], o3: [146, 888, 6],
    h0: [122, 751, -24], h1: [143, 793, -36], h2: [133, 856, -36], h3: [147, 897, -40], r0: [103, 746, -32], r1: [117, 803, -63], r2: [112, 845, -54], r3: [112, 895, -63], l0: [68, 764, -32], l1: [80, 806, -65], l2: [74, 846, -53], l3: [78, 896, -62], m0: [51, 756, -24], m1: [38, 811, -37], m2: [62, 856, -36], m3: [61, 904, -38],
    g1: [129, 888, 24], g2: [97, 894, 26], g3: [78, 914, 13], g4: [68, 910, 5], g5: [69, 914, -34], g6: [79, 905, -54], g7: [111, 904, -55], g8: [138, 913, -36], g9: [140, 897, 4],
  }, ['f1 f2 f3 f4 f5 f6 +.03', 'u2 u3 f2 f1', 'u3 u4 n2 n1 f2 -.02', 'u4 u5 n3 n2 -.05', 'f2 n1 n4 f3 -.04', 'n1 n2 n6 n4 -.09', 'n2 n3 n5 n6 -.06', 'n4 n6 n8 f4 f3 -.05', 'n6 n5 n7 n8 -.03', 'u1 u2 f1 o1', 'o1 f1 f6 o2', 'o2 f6 f5 o3', 'u1 o1 h1 h0', 'o1 o2 h2 h1', 'o2 o3 h3 h2', 'h0 h1 r1 r0', 'h1 h2 r2 r1', 'h2 h3 r3 r2', 'r0 r1 l1 l0', 'r1 r2 l2 l1', 'r2 r3 l3 l2', 'l0 l1 m1 m0', 'l1 l2 m2 m1', 'l2 l3 m3 m2', 'm0 m1 n3 u5', 'm1 m2 n5 n3', 'm2 m3 n7 n5',
    'f5 f4 g2 g1', 'f4 n8 g3 g2', 'n8 n7 g4 g3', 'n7 m3 g5 g4', 'm3 l3 g6 g5', 'l3 r3 g7 g6', 'r3 h3 g8 g7', 'h3 o3 g9 g8', 'o3 f5 g1 g9'], 'Leg');

  // ---------- pés, já virados para fora como na folha ----------
  const PE = 'Foot', TO = 'Foot:.3 ToeBase:.7';
  argila(0.46); bloco('pe', 'tornozelo', [[78, 900, 0, 'Leg:.6 Foot:.4'], [134, 900, 0, 'Leg:.6 Foot:.4'], [128, 902, -44, 'Leg:.6 Foot:.4'], [84, 902, -44, 'Leg:.6 Foot:.4'], [82, 948, 24], [92, 962, 20], [146, 962, 12], [149, 938, -2], [134, 960, -40], [84, 958, -40], [140, 938, -26], [74, 938, -22]], PE);
  estado.corta = facetas(0.25); pedra(0.43);
  bloco('pe', 'calcanhar', [[83, 915, -62], [115, 915, -62], [75, 946, -72], [118, 950, -72], [118, 966, -69], [70, 961, -68], [64, 945, -54], [66, 912, -46], [133, 928, -44], [146, 945, -32], [143, 960, -28], [61, 941, -44], [80, 951, -26], [82, 962, -26], [70, 910, -40]], PE);
  bloco('pe', 'peito', [[96, 895, 32], [133, 893, 28], [109, 918, 61], [150, 915, 52], [158, 921, 38], [155, 926, 30], [106, 923, 59], [98, 934, 48], [87, 911, 30], [90, 900, 12], [146, 905, 2], [156, 926, -8], [132, 943, 24], [140, 944, 16], [96, 940, 20]], PE);
  bloco('pe', 'biqueira', [[98, 936, 86, TO], [113, 946, 99, TO], [131, 945, 97, TO], [168, 942, 76, TO], [177, 938, 56, TO], [110, 965, 103, TO], [131, 968, 101, TO], [172, 965, 77, TO], [180, 957, 54, TO], [90, 957, 84, TO], [112, 925, 58], [149, 920, 50], [164, 926, 36], [168, 943, 22], [170, 963, 14], [92, 938, 44], [94, 962, 36]], 'Foot:.6 ToeBase:.4');

  // ---------- equipamento: cinturão, tanga e placas do quadril ----------
  const antes = tris.length, HP = 'Hips'; estado.corta = facetas(0.24); pedra(0.46);
  chapa('cinturao', [
    [[0, 516, -84], [28, 516, -80], [64, 515, -66], [88, 516, -40], [91, 517, 0], [87, 518, 38], [50, 531, 82], [30, 545, 97], [0, 550, 100]].map((q) => q),
    [[0, 520, -88], [30, 520, -84], [66, 520, -70], [92, 521, -42], [95, 522, 0], [91, 523, 40], [54, 536, 87], [33, 549, 101], [0, 554, 103]],
    [[0, 548, -88], [30, 548, -84], [66, 545, -70], [94, 544, -42], [97, 543, 0], [93, 545, 40], [58, 562, 85], [38, 574, 98], [0, 578, 101]],
    [[0, 553, -84], [30, 553, -80], [64, 551, -66], [90, 550, -40], [93, 549, 0], [90, 551, 38], [54, 568, 80], [38, 578, 93], [0, 582, 97]],
  ].map((l) => l.reverse()), { meio: true, w: HP, tag: 'faixa' });
  pedra(0.46); central('cinturao', 'fivela', [[24, 536.6, 100], [36, 557, 97], [33, 574, 97], [15, 595, 102], [22, 543, 110], [31, 557, 110], [28, 572, 111], [13, 590.6, 110], [0, 563, 115], [20, 540, 80], [30, 566, 80], [12, 592, 84]], HP);
  estado.corta = facetas(0.24, V(-0.1, 0.85, -0.52).normalize()); central('cinturao', 'fivela', [[28, 513, -86], [37, 540, -88], [32, 549, -88], [0, 567, -90], [25, 518, -95], [31, 539, -96], [28, 547, -96], [0, 561, -98], [24, 514, -60], [30, 545, -60], [0, 564, -64]], HP);
  // tanga: faixa do meio, abas laterais com barra e, atrás, três camadas em ponta
  estado.corta = facetas(0.1); const BARRA = [0, 0, 0.66, 0];
  const frenteP = (p) => { const k = sm(fy(585) - p.y, 0, 0.12); return new Map([[J.Hips, 1 - k], [J.PanoF, k]].filter(([, x]) => x > 0.001)); };
  const trasP = (p) => { const k = sm(fy(560) - p.y, 0, 0.12); return new Map([[J.Hips, 1 - k], [J.PanoT, k]].filter(([, x]) => x > 0.001)); };
  const manta = (rows, w, op = {}) => chapa('tanga', rows, { meio: true, w, esp: 0.03, bisel: 0.005, tag: 'pano', ...op });
  pano(0.5); manta([[[0, 572, 92], [24, 574, 91], [40, 576, 88]], [[0, 630, 98], [22, 630, 97], [39.6, 630, 92]], [[0, 676, 99], [18, 682, 98], [38.6, 681, 94]], [[0, 690, 99], [15.4, 694, 98], [18, 694, 97]]], frenteP, { borda: BARRA });
  pano(0.44); manta([[[0, 574, 95], [18, 576, 94], [31, 578, 92]], [[0, 630, 101], [17, 630, 100], [32, 630, 96]], [[0, 670, 102], [15, 678, 101], [31, 674, 97]]], frenteP, { esp: 0.012, bisel: 0.002 });
  pano(0.5); manta([[[0, 580, 98], [24, 580, 97]], [[0, 640, 105], [20, 640, 104]], [[0, 702, 107], [16, 702, 106]], [[0, 717, 107], [2, 716, 107]]], frenteP, { esp: 0.02 });
  pano(0.3); manta([[[0, 548, -72], [40, 548, -68], [86, 552, -42]], [[0, 590, -70], [50, 592, -62], [87, 606, -40]], [[0, 646, -58], [48, 644, -54], [66, 622, -46]], [[0, 712, -58], [24, 696, -56], [40, 680, -52]]], trasP);
  pano(0.52); manta([[[0, 550, -80], [36, 550, -77], [59, 550, -72]], [[0, 610, -76], [40, 610, -73], [52, 610, -69]], [[0, 660, -70], [40, 656, -68], [48, 664, -66]], [[0, 692, -69], [24, 680, -68], [47, 667, -65]]], trasP, { borda: BARRA });
  pano(0.44); manta([[[0, 552, -84], [40, 552, -80]], [[0, 610, -80], [43, 610, -75]], [[0, 660, -73], [42.6, 655, -70]], [[0, 680, -72], [22, 668, -71]]], trasP, { esp: 0.012, bisel: 0.002 });
  pano(0.55); manta([[[0, 556, -86], [48, 556, -80]], [[0, 584, -85], [47, 578, -78]], [[0, 612, -84], [46, 590, -78]]], trasP, { borda: BARRA });
  // placas do quadril: duas telhas por lado, com o topo em bisel
  estado.corta = facetas(0.24);
  const LADO = (a) => (p) => { const k = a * sm(fy(560) - p.y, 0, 0.14); return new Map([[J.Hips, 1 - k], [J.LeftUpLeg, k]].filter(([, x]) => x > 0.001)); };
  const telha = (rows, a) => chapa('placas', rows, { w: LADO(a), esp: 0.05 });
  pedra(0.45); telha([[[84, 596, 69], [96, 594, 53], [106, 592, 24], [107, 592, -24], [96, 594, -47], [84, 596, -63]], [[89, 605, 72], [101, 605, 56], [113, 606, 25], [114, 606, -25], [101, 605, -50], [89, 605, -66]], [[101, 636, 71], [112, 642, 56], [128, 652, 24], [129, 652, -24], [113, 642, -50], [102, 636, -65]], [[103, 642, 68], [112, 648, 53], [126, 659, 22], [127, 659, -22], [113, 648, -47], [104, 642, -62]]], 0.75);
  telha([[[80, 576, 74], [95, 557, 57], [103, 554, 26], [104, 553, -26], [94, 557, -48], [77, 574, -66]], [[84, 577, 76], [98, 561, 58], [108, 559, 28], [109, 558, -28], [98, 561, -52], [83, 575, -70]], [[93, 601, 75], [107, 602, 59], [124, 610, 26], [125, 610, -26], [108, 602, -53], [91, 600, -69]], [[89, 606, 72], [104, 607, 56], [122, 615, 24], [123, 615, -24], [105, 607, -50], [88, 605, -66]]], 0.6);
  equipamento = tris.splice(antes); estado.folha = null; estado.corta = null;

  // ---------- mãos: desenhadas com o punho fechado, como na folha; `abre` leva cada ponto para a mão aberta da pose T ----------
  const fechada = matrizesPunho({ J, onde, MAO, CX, troca }), maos = criarPose(fechada), H = onde('Hand'); H.x -= CX; estado.folha = maos.abre;
  /** As mãos são desenhadas nos eixos da pose T: a luz das facetas gira junto. */
  estado.corta = facetas(0.24, V(0.35, 0.5, 0.75).normalize());
  const u = (a, b, c) => V(H.x + a / ESC, H.y + b / ESC, H.z + c / ESC), s = (x, y, p, w) => Object.assign(naMao(x, y, p).add(H), { w });
  /** Anel em torno da mão: contorno [para o polegar, para as costas] na altura a (número ou função do lado). */
  const aro = (a, l, w = 'Hand', k = 1) => [l.map(([c, b]) => u(typeof a === 'function' ? a(c) : a, b * k, c * k)), w];
  argila(0.52);
  const punhoA = [[32, 10], [20, 18], [-24, 18], [-38, 8], [-36, -8], [-22, -16], [18, -16], [32, -8]];
  loft('mao', 'mao', [aro(-14, punhoA, 'Hand:.6 ForeArm:.4', 0.9), aro(2, punhoA), aro(14, punhoA)]);
  const frenteA = [[36, 13], [37.5, 2], [33, -11], [8, -13], [6, 13]];
  loft('mao', 'mao', [aro(0, frenteA, 'Hand', 0.9), aro(8, frenteA), aro(48, frenteA), aro(62, frenteA, 'Hand', 0.9)]);
  pedra(0.46);
  const topo = (c) => 9 - c * 0.12, base = (c) => 59 - c * 0.2, palma = [[10, 14], [10, -13], [-14, -18], [-38, -15], [-46, -2], [-45, 14]];
  loft('mao', 'mao', [aro((c) => topo(c) + 5, palma, 'Hand', 0.92), aro((c) => topo(c) + 10, palma), aro(54, palma), aro(64, palma, 'Hand', 0.88)]);
  // costas da mão: uma chapa só, com a borda da frente virada para o polegar e a de trás para o mindinho
  const costas = [[35, 11], [24, 24], [-6, 27.5], [-39, 25], [-47.5, 12], [-46, -6], [30, -2]];
  loft('mao', 'mao', [aro((c) => topo(c) - 3, costas, 'Hand', 0.93), aro(topo, costas), aro((c) => topo(c) * 0.45 + base(c) * 0.55, costas.map(([c, b], i) => [c, b + [0, 0.5, 2, 1, 0, 0, 0][i]])), aro(base, costas), aro((c) => base(c) + 5, costas, 'Hand', 0.88)]);
  // dedos: cada um é um bloco enrolado; `fora` é o contorno de fora e `dentro` o miolo da espiral
  const fora = [[66, 14], [79, 17], [93, 0], [98, -9], [91, -24], [77, -30], [60, -31], [50, -25], [47, -13], [49, 0]], dentroD = [[58, 2], [61, 3], [68, -7], [71, -10], [71, -12], [68, -13], [64, -13], [62, -12], [60.5, -9], [59, 0]];
  const PESO = ['Hand', 'Hand:.5 A1:.5', 'A1', 'A1:.75 A2:.25', 'A1:.25 A2:.75', 'A2', 'A2:.75 A3:.25', 'A2:.25 A3:.75', 'A3', 'A3'];
  MAO.dedos.forEach(([n, k, t]) => {
    const c = k * 24, e = 12.3, esc = ([a, b]) => [DEDO[0][0] + (a - DEDO[0][0]) * t, DEDO[0][1] + (b - DEDO[0][1]) * t];
    loft('mao', 'dedo', fora.map((q, i) => { const O = esc(q), D = esc(dentroD[i]), at = (x, z) => u(O[0] + (D[0] - O[0]) * x, O[1] + (D[1] - O[1]) * x, c + z * e); return [[at(1, 0.42), at(0.24, 1), at(0, 0.68), at(0, -0.68), at(0.24, -1), at(1, -0.42)], PESO[i].replaceAll('A', `Hand${n}`)]; }));
  });
  // polegar: a base sai do pulso e vira para dentro; a ponta desce ao lado do indicador
  const t1 = 'Hand:.3 HandThumb1:.7', t2 = 'HandThumb2', t3 = 'HandThumb2:.2 HandThumb3:.8';
  rocha('mao', 'polegar', [[107, 602, 1262], [122, 590, 1284], [145, 606, 1284], [126, 615, 1254], [109, 612, 1261], [114, 625, 1264], [123, 621, 1256], [138, 613, 1260], [120, 628, 1290], [143, 624, 1292]].map((q) => s(...q, t1)).concat([[127, 598, 1312], [141, 612, 1308], [113, 609, 1322], [112, 627, 1322], [117, 633, 1314], [129, 633, 1308]].map((q) => s(...q, 'Hand'))));
  rocha('mao', 'polegar', [[126, 617, 1261], [140, 609, 1262], [148, 612, 1262], [130, 627, 1246], [118, 621, 1263], [147, 612, 1286], [126, 625, 1286]].map((q) => s(...q, t2)).concat([[156, 634, 1256], [153, 654, 1262], [142, 660, 1262], [140, 640, 1246], [137, 655, 1256], [156, 634, 1286], [151, 653, 1284], [137, 650, 1284]].map((q) => s(...q, t3))));
  // cravos: três gemas sobre os nós dos dedos
  pedra(0.6);
  const antesC = tris.length, borda = [[-1.08, 0], [-0.5, 0.86], [0.55, 0.9], [1.05, 0.25], [1.05, -0.25], [0.55, -0.9], [-0.5, -0.86]];
  for (const [a, c, r] of [[60, 28, 0.94], [64.5, -1.5, 0.96], [68, -29, 0.92]]) {
    const anel = (h, k, d = 0) => [borda.map(([x, z]) => { const q = (x * k + d) * 13.5 * r; return u(a + 0.57 * h + 0.82 * q, 19.5 + 0.82 * h - 0.57 * q, c + z * k * 12.4 * r); }), 'Hand'];
    loft('cravos', 'cravos', [anel(-10, 0.85), anel(1, 1), anel(5, 0.88), anel(15 * r, 0.1, 0.12)]);
  }
  const cravos = tris.splice(antesC); estado.folha = null; estado.corta = null;

  // o traço usa os blocos inteiros, antes de sumirem as faces escondidas, na pose em que foram desenhados
  const inteiros = [...tris, ...equipamento, ...cravos].map((t) => Object.assign([...t], { vol: t.vol, zona: t.zona, peca: t.peca })), naFolha = criarPose(new Map(Object.entries(M).map(([j, m]) => [+j, fechada.has(+j) ? m.clone().multiply(fechada.get(+j)) : m])));
  naFolha.marca(inteiros); const BRACO = /^(mao|antebraco|cravos)/;
  const tracos = tracar(inteiros, { junto: (a, b) => BRACO.test(a.peca) === BRACO.test(b.peca) || /^braco/.test(a.peca + b.peca) || /^braco/.test(b.peca), slot: (t) => (/^(cinturao|tanga|placas|cravos)$/.test(t.peca) ? t.peca : null), largura: (a, b) => (a.peca === 'cabeca' && b.peca === 'cabeca' ? (/olho|testa|orelha/.test(a.tag + b.tag) ? 0.5 : 0.3) : 1), abreDir: naFolha.abreDir });
  esconder(tris);
  const corpo = tris.length; tris.push(...equipamento, ...cravos); maos.marca(tris, (t) => /^mao/.test(t.peca)); facetar(tris, 11); sombrear(tris);
  pincelar(tris, naFolha);
  for (const t of tris) if (t[0].f) t.forEach((v) => { v.nt = maos.abreDir(t.nf, v.w); });
  return { corpo: tris.slice(0, corpo), equipamento: tris.slice(corpo), tracos };
}
