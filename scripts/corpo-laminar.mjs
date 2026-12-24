// Variante LAMINAR (Cortante): armadura esguia de grafite e carmesim sobre malha escura, com uma lâmina longa fundida a cada antebraço.
// Traçado sobre a folha de quatro vistas (frente, costas e os dois lados). As peças são desenhadas na pose da folha e levadas para a pose T do esqueleto.
// Coordenadas em pixels da folha reduzida a 2000 de largura: [d, y, p]. d = distância até o eixo do corpo, y = altura (cresce para baixo), p = profundidade (positiva para a frente).
// O corpo é simétrico: só o lado esquerdo é descrito.
import * as T from 'three';
import { V, quadro, ajustarMaos, criarKit, criarPose, esconder, facetar, matrizesPunho, pincelar, sombrear, tracar } from './kit-blocos.mjs';
const X = V(1, 0, 0), Z = V(0, 0, 1);

const ESC = 340, CHAO = 1010, CX = 0.01; // px por metro, solas
const fy = (y) => (CHAO - y) / ESC, dx = ([d, y, p]) => V(d / ESC, fy(y), p / ESC), px = (v) => [v.x * ESC, CHAO - v.y * ESC, v.z * ESC];

// ---------- esqueleto: juntas na pose da folha ----------
const JUNTAS = {
  Hips: [0, 545, 5], Spine: [0, 500, 8], Spine1: [0, 455, 10], Spine2: [0, 400, 2], Neck: [0, 264, -20], Head: [0, 222, -8], HeadTop_End: [0, 126, 2],
  Shoulder: [38, 290, -30], Arm: [108, 314, -32], ForeArm: [141, 430, -40], Hand: [164, 541, 16],
  UpLeg: [52, 566, 4], Leg: [79, 738, -2], Foot: [112, 950, -30],
};
const S = Object.fromEntries(Object.entries(JUNTAS).map(([n, p]) => [n, dx(p)]));
const GRAU = Math.PI / 180;
/** Giro que leva o eixo do braço (+x na pose T) para `d`, com as costas da mão viradas para fora e `giro` graus para a frente. */
const giroBraco = (d, giro) => { const x = d.clone().normalize(), y = V(Math.cos(giro * GRAU), 0, Math.sin(giro * GRAU)); y.addScaledVector(x, -y.dot(x)).normalize(); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, x.clone().cross(y))); };
/** Giro que leva a perna (−y na pose T) para `d`, com a ponta do pé `giro` graus para fora. */
const giroPerna = (d, giro) => { const y = d.clone().normalize().negate(), z = V(Math.sin(giro * GRAU), 0, Math.cos(giro * GRAU)); z.addScaledVector(y, -z.dot(y)).normalize(); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(y.clone().cross(z), y, z)); };
const entre = (a, b) => S[b].clone().sub(S[a]);
/** Rotação de cada osso do lado esquerdo na pose da folha, em relação à pose T. */
const GIRO = {
  Arm: giroBraco(entre('Arm', 'ForeArm'), 4), ForeArm: giroBraco(entre('ForeArm', 'Hand'), 14), Hand: giroBraco(V(-0.03, -1, 0.42), 10),
  UpLeg: giroPerna(entre('UpLeg', 'Leg'), 8), Leg: giroPerna(entre('Leg', 'Foot'), 14), Foot: giroPerna(V(0, -1, 0), 17),
};
const L = { braco: entre('Arm', 'ForeArm').length(), ante: entre('ForeArm', 'Hand').length(), coxa: entre('UpLeg', 'Leg').length(), canela: entre('Leg', 'Foot').length() };
const ERGUE = L.coxa + L.canela - (S.UpLeg.y - S.Foot.y); // com as pernas retas o corpo fica um pouco mais alto que na folha
/** Juntas na pose T. */
const TP = Object.fromEntries(Object.entries(S).map(([n, p]) => [n, p.clone().add(V(0, ERGUE, 0))]));
TP.ForeArm = TP.Arm.clone().add(V(L.braco, 0, 0)); TP.Hand = TP.ForeArm.clone().add(V(L.ante, 0, 0));
TP.Leg = TP.UpLeg.clone().add(V(0, -L.coxa, 0)); TP.Foot = TP.Leg.clone().add(V(0, -L.canela, 0));
TP.ToeBase = TP.Foot.clone().add(V(0, 0.02 - TP.Foot.y, 58 / ESC)); TP.Toe_End = TP.ToeBase.clone().add(V(0, 0, 52 / ESC));

/** Pose da folha para o jogo: rotação de cada osso em relação ao pai, nos eixos do personagem. */
export const POSE = (() => {
  const p = Object.fromEntries(['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'LeftShoulder', 'RightShoulder', 'LeftToeBase', 'RightToeBase'].map((n) => [n, [0, 0, 0, 1]]));
  for (const [n, pai] of [['Arm'], ['ForeArm', 'Arm'], ['Hand', 'ForeArm'], ['UpLeg'], ['Leg', 'UpLeg'], ['Foot', 'Leg']]) { const q = (pai ? GIRO[pai].clone().invert() : new T.Quaternion()).multiply(GIRO[n]); p['Left' + n] = q.toArray(); p['Right' + n] = [q.x, -q.y, -q.z, q.w]; }
  return p;
})();

// ---------- punhos, desenhados já fechados. Eixos da mão, em pixels: a do pulso para os nós, b para as costas da mão, c para o polegar ----------
const PUNHO = 0.84; // tamanho da mão
const DEDO = [[45, 15], [62, 0], [48, -19], [36, -11]].map((q) => q.map((v) => v * PUNHO)), falange = [0, 1, 2].map((i) => [DEDO[i + 1][0] - DEDO[i][0], DEDO[i][1] - DEDO[i + 1][1]]), rumo = falange.map(([x, y]) => (Math.atan2(y, x) / GRAU + 360) % 360), dobras = rumo.map((a, i) => a - (rumo[i - 1] || 0));
export const MAO = {
  no: DEDO[0][0] / ESC, passo: 14 * PUNHO / ESC, falanges: falange.map(([x, y]) => Math.hypot(x, y) / ESC),
  dedos: [['Index', 1.42, 1.0], ['Middle', 0.44, 1.05], ['Ring', -0.54, 1.02], ['Pinky', -1.5, 0.93]].map(([n, k, t]) => [n, k, t, dobras, DEDO[0][1] / ESC]),
  polegar: [[13, 2, 20], [28, -4, 31], [42, -14, 31], [50, -26, 22]].map((q) => q.map((v) => v * PUNHO / ESC)), aberto: [0.62, -0.28, 0.73], giros: {},
};

// ---------- ossos a mais: cada lâmina gira na própria base e cada tasseta balança na cintura ----------
/** nome: [ponto na folha, osso pai] */
const EXTRAS = { Lamina: [[190, 552, 20], 'ForeArm'], Tasseta: [[80, 496, 0], 'Hips'] };

/** Põe as juntas do esqueleto Mixamo nas proporções do Laminar e cria os ossos a mais. As rotações da animação não mudam. */
export function ajustarOssos(root, doc, skin) {
  const no = (n) => root.listNodes().find((q) => q.getName() === 'mixamorig:' + n), hips = no('Hips').getTranslation();
  const poe = (n, p, l = 1) => { const q = no(n); if (q) q.setTranslation(V(l * p.x + CX, p.y, p.z).applyMatrix4(new T.Matrix4().fromArray(q.getParentNode().getWorldMatrix()).invert()).toArray()); };
  for (const n of ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'HeadTop_End']) poe(n, TP[n]);
  for (const [lado, l] of [['Left', 1], ['Right', -1]]) for (const n of ['Shoulder', 'Arm', 'ForeArm', 'Hand', 'UpLeg', 'Leg', 'Foot', 'ToeBase', 'Toe_End']) poe(lado + n, TP[n], l);
  const novo = no('Hips').getTranslation();
  for (const a of root.listAnimations()) for (const c of a.listChannels()) if (c.getTargetPath() === 'translation' && /Hips/.test(c.getTargetNode().getName())) {
    const o = c.getSampler().getOutput(), v = o.getArray().slice(); for (let i = 0; i < v.length; i++) v[i] += novo[i % 3] - hips[i % 3]; o.setArray(v);
  }
  ajustarMaos(root, MAO);
  const fio = {};
  for (const [nome, [c, pai]] of Object.entries(EXTRAS)) for (const [lado, l] of [['Left', 1], ['Right', -1]]) {
    const p = naT(c, pai), q = no((GIRO[pai] ? lado : '') + pai), m = new T.Matrix4().fromArray(q.getWorldMatrix()).invert().multiply(new T.Matrix4().makeTranslation(l * p.x + CX, p.y, p.z)), t = V(), g = new T.Quaternion(); m.decompose(t, g, V());
    const o = doc.createNode(lado + nome).setTranslation(t.toArray()).setRotation(g.toArray()); q.addChild(o); skin.addJoint(o);
    if (nome === 'Lamina') fio[lado] = LAMINA_FIO.map((k) => { const w = naT(k, pai); return [l * w.x + CX, w.y, w.z].map((v) => +v.toFixed(4)); });
  }
  return fio;
}
/** Ponto da folha levado para a pose T por um osso só. */
const naT = (c, pai) => (GIRO[pai] ? dx(c).sub(S[pai]).applyQuaternion(GIRO[pai].clone().invert()).add(TP[pai]) : dx(c).add(V(0, ERGUE, 0)));
/** Fio de cada lâmina, da base à ponta: usado no rastro dos cortes e no clarão da passiva. */
const LAMINA_FIO = [[185, 560, 36], [183, 640, 72], [182, 722, 109]];

export function corpoLaminar({ J, CX, onde, troca }) {
  const { tris, estado, coluna, OITO, unico, loft, placa, rocha, volume, pousa } = criarKit({ J, CX, troca, COLUNA: [[fy(535), 'Hips'], [fy(492), 'Spine'], [fy(450), 'Spine1'], [fy(400), 'Spine2'], [9, 'Spine2']] });

  // da pose da folha para a pose T: inverso da mistura das matrizes dos ossos
  const PAI = { Lamina: 'ForeArm', Tasseta: 'Hips' };
  const matriz = (n, lado) => {
    const b = n.replace(/^(Left|Right)/, ''), c = PAI[b] || b, pai = GIRO[c] ? c : /^Hand/.test(c) ? 'Hand' : /^Toe/.test(c) ? 'Foot' : null; if (!pai) return new T.Matrix4().makeTranslation(0, -ERGUE, 0);
    const g = GIRO[pai], q = lado < 0 ? new T.Quaternion(g.x, -g.y, -g.z, g.w) : g, m = (p) => V(lado * p.x + CX, p.y, p.z);
    return new T.Matrix4().makeTranslation(...m(S[pai]).toArray()).multiply(new T.Matrix4().makeRotationFromQuaternion(q)).multiply(new T.Matrix4().makeTranslation(...m(TP[pai]).negate().toArray()));
  };
  const M = new Map(Object.entries(J).map(([n, i]) => [i, matriz(n, n.startsWith('Right') ? -1 : 1)])), daFolha = criarPose(M).abre;

  // ---------- cores: a mistura de cada ponto é [carmesim, malha, tom (0,5 = neutro), prata] ----------
  /** Tom pela direção da face, como nas facetas pintadas da folha: claro e prateado para cima e para a frente, escuro para baixo. */
  const facetas = (k, luz = V(-0.1, 0.8, 0.6).normalize(), prata = 0.22) => (l) => l.map((t) => { const n = t[1].p.clone().sub(t[0].p).cross(t[2].p.clone().sub(t[0].p)).normalize(), c = n.dot(luz), x = k * c; return t.map((v) => { const [a, b, z, w] = v.mix; return { ...v, mix: [a, b, T.MathUtils.clamp(z + x, 0.06, 0.74), a + b > 0.3 ? 0 : T.MathUtils.clamp(w + prata * Math.max(0, c - 0.3), 0, 0.9)] }; }); });
  const ACO = (t = 0.5, w = 0) => [0, 0, t, w], RUBRO = (t = 0.5) => [1, 0, t, 0], MALHA = (t = 0.5, r = 0) => [r, 1 - r, t, 0];
  const cor = (m, zona = 'principal') => { estado.zona = zona; estado.mix = () => m; }, aco = (t, w) => cor(ACO(t, w)), rubro = (t) => cor(RUBRO(t)), malha = (t, r) => cor(MALHA(t, r)), breu = (t = 0.4) => cor(MALHA(t), 'junta');
  const FIO = ACO(0.68, 0.26), FIOR = RUBRO(0.66); // chanfros claros
  const comP = (l, w) => l.map((k) => Object.assign(dx(k), { w: k[3] || w })), D = (rows) => rows.map((l) => l.map((k) => dx(k).toArray()));
  /** Anel oitavado em volta de [d, y, p], com meia largura a e meia profundidade b. Cantos: fora-trás, fora-frente, frente-fora, frente-dentro, dentro-frente, dentro-trás, trás-dentro, trás-fora. */
  const oct = (d, y, p, a, b, w, c = 0.5) => [OITO(c).map(([u, v]) => dx([d + u * a, y, p + v * b])), w];
  const anel = (l, w) => [comP(l, w), w];
  const chapa = (peca, rows, op = {}) => placa(peca, op.tag || 'placa', D(rows), { esp: 0.03, bisel: 0.006, borda: FIO, ...op });
  const rubra = (peca, rows, op = {}) => { rubro(op.t ?? 0.5); chapa(peca, rows, { borda: FIOR, ...op }); };
  /** Casco convexo de uma peça central: os pontos fora do eixo entram dos dois lados. */
  const central = (peca, tag, pts, w) => rocha(peca, tag, comP(pts.flatMap((q) => (q[0] ? [q, [-q[0], ...q.slice(1)]] : [q])), w), w, unico);
  const pedra = (peca, tag, pts, w) => rocha(peca, tag, comP(pts, w), w);
  const FR = V(0, 0, 1), TR = V(0, 0, -1), LD = V(1, 0, 0);
  /** Risco fino encostado na superfície já desenhada, como aparece na vista daquele lado. */
  const encosta = (q, N, sobra = 0.1) => { const p = pousa(dx(q), N); if (!p) throw new Error('sem superfície em ' + q); return p.addScaledVector(N, sobra / ESC); };
  const risco = (peca, pts, N, w, r = 0.7) => { const P = pts.map((q) => encosta(q, N)); loft(peca, 'risco', P.map((p, i) => { const t = P[Math.min(i + 1, P.length - 1)].clone().sub(P[Math.max(0, i - 1)]).normalize(), u = t.clone().cross(N).normalize(), v = t.clone().cross(u); return [[[1, 0], [0, 1], [-1, 0], [0, -1]].map(([a, b]) => p.clone().addScaledVector(u, a * r / ESC).addScaledVector(v, b * r / ESC)), w]; })); };
  const TRACO = () => cor(MALHA(0.16));

  estado.folha = daFolha; estado.corta = facetas(0.16);
  // ---------- malha escura: corpo contínuo por baixo das placas ----------
  const T2 = 'Spine2', sm = T.MathUtils.smoothstep, pescoco = (p) => { const k = sm(p.y, fy(268), fy(216)); return new Map([[J.Spine2, Math.max(0, 1 - 2 * k)], [J.Neck, 1 - Math.abs(2 * k - 1)], [J.Head, Math.max(0, 2 * k - 1)]].filter(([, x]) => x > 0.001)); };
  const barril = (peca, tag, l, w, op = unico) => loft(peca, tag, l.map(([y, a, f, t]) => [OITO(0.5).map(([u, v]) => dx([u * a, y, (f + t) / 2 + v * (f - t) / 2])), w]), op);
  breu(0.44); barril('tronco', 'miolo', [[545, 60, 46, -44], [500, 62, 50, -46], [470, 62, 50, -46], [440, 64, 50, -47], [410, 70, 49, -51], [375, 77, 48, -60], [335, 76, 48, -72], [300, 68, 36, -66], [274, 48, 18, -54]], coluna);
  loft('tronco', 'ponte', [[66, 318, -28, 40, 36, T2], [86, 316, -30, 36, 34, `${T2}:.6 Shoulder:.4`], [106, 318, -32, 28, 30, 'Shoulder:.4 Arm:.6']].map(([d, y, p, a, b, w]) => [OITO(0.5).map(([u, v]) => dx([d, y + u * a, p + v * b])), w]));
  loft('quadril', 'quadril', [oct(0, 520, 6, 58, 46, 'Hips'), oct(0, 548, 5, 62, 48, 'Hips'), oct(0, 575, 3, 46, 46, 'Hips'), oct(0, 592, 0, 14, 26, 'Hips')], unico);
  breu(0.52); loft('coxa', 'malha', [oct(40, 528, 3, 24, 44, 'Hips'), oct(48, 556, 2, 34, 48, 'Hips:.5 UpLeg:.5'), oct(53, 584, 0, 45, 47, 'UpLeg:.75 Hips:.25'), oct(56, 612, 0, 42, 43, 'UpLeg'), oct(60, 645, 0, 38, 40, 'UpLeg'), oct(66, 676, 0, 35.5, 37, 'UpLeg'), oct(74, 705, -4, 28, 31, 'UpLeg')]);
  loft('canela', 'joelho', [oct(76, 692, -6, 27, 30, 'UpLeg'), oct(79, 722, -9, 30, 28, 'UpLeg:.65 Leg:.35'), oct(80, 742, -12, 30, 27, 'Leg:.55 UpLeg:.45'), oct(81, 764, -20, 29, 28, 'Leg:.85 UpLeg:.15'), oct(83, 795, -26, 28, 28, 'Leg')]);
  TRACO(); for (const [y, h] of [[727, 5], [741, 3], [752, -5]]) risco('canela', [[62, y + h, 0], [70, y + 1, 0], [84, y, 0], [97, y + h * 0.6, 0]], TR, y < 740 ? 'UpLeg:.6 Leg:.4' : 'Leg:.7 UpLeg:.3', 1.1);
  // pescoço com três cintas em V atrás
  breu(0.46); loft('tronco', 'pescoco', [oct(0, 200, -10, 25, 22, pescoco), oct(0, 218, -13, 28, 25, pescoco), oct(0, 240, -14, 34, 31, pescoco), oct(0, 262, -14, 40, 36, pescoco), oct(0, 288, -12, 46, 42, pescoco)], unico);
  cor(MALHA(0.5, 0.45)); chapa('tronco', [[[0, 203, -36], [14, 205, -35], [27, 210, -15]], [[0, 214, -41], [16, 221, -39.5], [32, 230, -17]]], { meio: true, w: pescoco, esp: 0.02, bisel: 0.004, borda: null });
  cor(MALHA(0.56, 0.6)); chapa('tronco', [[[0, 216, -43], [16, 223, -41], [33, 231, -17]], [[0, 228, -47], [18, 236, -45], [38.5, 246, -20]]], { meio: true, w: pescoco, esp: 0.02, bisel: 0.004, borda: null });
  cor(MALHA(0.62, 0.12)); chapa('tronco', [[[0, 230, -49.5], [18, 238, -47], [38.5, 247, -24]], [[0, 252, -58], [14, 256, -56], [36, 262, -42]]], { meio: true, w: pescoco, esp: 0.02, bisel: 0.004, borda: null });
  TRACO(); risco('tronco', [[14, 243, 0], [22, 262, 0], [26, 276, 0]], FR, pescoco, 0.8);

  // ---------- elmo ----------
  const HD = 'Head', volta = (l, w) => [comP([...l, ...l.slice(1, -1).reverse().map(([d, y, p]) => [-d, y, p])], w), w];
  const casco = (y, f, b, a, dy = 0) => volta([[0, y - dy, f], [a * 0.5, y, f - (f - b) * 0.07], [a * 0.86, y, f - (f - b) * 0.24], [a, y, (f + b) / 2 - 2], [a * 0.8, y, b + (f - b) * 0.16], [a * 0.42, y, b + (f - b) * 0.03], [0, y, b]], HD);
  aco(0.4); loft('cabeca', 'cranio', [casco(128, 12, -12, 9), casco(132, 24, -22, 20), casco(143, 36, -31, 31), casco(159, 42, -36, 36), casco(178, 43, -38, 38), casco(200, 40, -32, 36), casco(212, 34, -22, 32)], unico);
  // nuca: três cascas sobrepostas, cada uma com um lábio
  const nuca = (rows, t) => { aco(t); chapa('cabeca', rows, { meio: true, w: HD, esp: 0.022, bisel: 0.005 }); };
  nuca([[[0, 171, -43], [15, 173, -41], [31, 186, -27], [41.5, 194, -8]], [[0, 188, -45.5], [16, 190, -42], [33, 201, -24], [40.5, 207, -6]], [[0, 201, -39.5], [20, 204, -34], [33.5, 212, -15], [38, 219, 2]]], 0.37);
  nuca([[[0, 145, -40], [21, 150, -35], [36, 162, -21], [43, 172, -6]], [[0, 160, -47], [18, 163, -43], [35, 176, -25], [43.5, 184, -7]], [[0, 174, -48.5], [15.5, 176.5, -46.5], [32.5, 189, -30], [42.5, 197, -9]]], 0.42);
  nuca([[[0, 126.2, -10], [21, 131, -14], [33.5, 143.5, -17.5], [41.5, 152, -16]], [[0, 131, -27], [22.5, 137, -25], [36, 150, -19], [43, 162, -11]], [[0, 145.5, -46], [22, 151, -40], [36.5, 164, -25], [44, 174, -8]]], 0.45);
  aco(0.62); central('cabeca', 'friso', [[13, 190.5, -44], [13, 197.5, -42], [12, 191, -46.6], [12, 197, -44.6]], HD);
  // faixa do alto e painéis vermelhos dos lados
  aco(0.5); chapa('cabeca', [[[0, 124.8, -7], [10, 126, -7], [19.5, 129, -7]], [[0, 126, 16], [10, 127.6, 15.5], [19.5, 131.6, 14]], [[0, 132.5, 34], [10, 136.5, 32], [18.6, 143.5, 28.5]], [[0, 139, 46.5], [9, 146.5, 44], [17.2, 154, 41]]], { meio: true, w: HD, esp: 0.022, bisel: 0.004 });
  rubra('cabeca', [[[20.5, 157.5, 42], [21.8, 147.5, 30], [22.6, 134, 14], [23, 131.2, -2], [24.5, 133.8, -13]], [[25, 161, 40.5], [29.5, 152, 28], [32, 143, 12], [33, 140, -3], [33, 141.5, -13]], [[28, 164.5, 38], [36.4, 159, 24], [40, 151.5, 8], [40.5, 147.5, -6], [39, 146.5, -13]]], { w: HD, esp: 0.022, bisel: 0.004, t: 0.52 });
  // fenda do visor
  cor(MALHA(0.1), 'junta'); central('cabeca', 'visor', [[0, 200, 63], [0, 222, 58], [14, 196, 53.5], [20, 206, 46], [31, 186, 37], [38.5, 178, 25.5], [35, 198, 27], [30, 196, 5], [30, 210, 10], [0, 222, 20]], HD);
  // testeira em losango, com vinco no meio e quina de lado a lado
  estado.corta = facetas(0.36, undefined, 0.42); aco(0.47); chapa('cabeca', [[[0, 139.5, 47], [9.5, 147.5, 45], [19, 157.5, 42.5], [28, 166.5, 38.5]], [[0, 164, 62], [9, 167, 58.5], [18, 170.5, 52], [25.5, 172, 43.5]], [[0, 188, 69], [8, 184, 64.5], [16, 179.5, 57], [23.7, 175.8, 46]], [[0, 207.5, 67.5], [7.5, 202.5, 64], [14.5, 197.8, 57.5], [20.6, 193.4, 49.5]]], { meio: true, w: HD, esp: 0.024, bisel: 0.004, borda: ACO(0.5) });
  // têmpora clara e chifre
  estado.corta = facetas(0.26);
  aco(0.56); pedra('cabeca', 'tempora', [[28.5, 167, 39], [24.5, 175.5, 45.5], [21, 193, 49.5], [38.4, 181.3, 28.5], [40.5, 168, 21], [33, 164.5, 32], [24, 180, 36], [33, 182, 18], [32, 166, 18]], HD);
  aco(0.52, 0.12); loft('cabeca', 'chifre', [[[31, 168.5, 34], [39, 172, 24], [38.2, 179.8, 26.5], [30, 175, 26]], [[38.6, 158, 17.5], [43.8, 165.5, 9], [45.2, 180, 6], [34, 170, 6]], [[41.6, 146.5, -7], [47.6, 154, -9.5], [47.2, 172, -9], [39, 160, -11]], [[47.2, 133.5, -26], [51.8, 138.5, -27.5], [51.6, 145.5, -28.5], [46, 141, -29.5]], [[55, 121.6, -46.5], [55.8, 122.2, -47], [55.6, 123, -47.2], [54.8, 122.4, -47.2]]].map((l) => anel(l, HD)));
  // lado do elmo, máscara, tira vermelha e aba da mandíbula
  aco(0.44); pedra('cabeca', 'lado', [[39, 181, 27], [33.5, 195, 32], [40.5, 200, 11], [46, 178, 2], [46, 173, -6], [44, 192, -6], [30, 180, 20], [30, 197, 5], [37.4, 206.5, 20], [39.8, 208, 5], [30, 206, 8]], HD);
  aco(0.5); central('cabeca', 'mascara', [[0, 218, 62], [0, 237, 54], [0, 256.5, 50.5], [20, 203.5, 49.5], [33, 195, 32.5], [23, 216.5, 41], [16, 243, 41.5], [0, 218, 20], [28, 205, 14], [12, 244, 24]], HD);
  rubro(0.44); pedra('cabeca', 'tira', [[23.6, 215.5, 41], [33.8, 206, 24.5], [16.4, 243, 42.4], [24.6, 238, 31.5], [30, 212.5, 34], [4, 254.5, 48], [18, 210, 24], [12, 240, 26]], HD);
  aco(0.46); pedra('cabeca', 'mandibula', [[39.6, 199.5, 12.5], [34.6, 205, 21.5], [40, 208, 0.5], [38.6, 227, 3], [25.4, 239, 29], [30.5, 237.5, 26], [36.5, 214, 18.5], [22, 210, 6], [20, 230, 10]], HD);
  // orelha: disco facetado
  aco(0.58, 0.12); volume('cabeca', 'orelha', [[37, 15.4], [46, 15.4], [48.6, 12.4]].map(([d, r]) => [dx([d, 190.3, -3.6]), 16.2 * r / 15.4 / ESC, 14.8 * r / 15.4 / ESC, HD]), V(0, 1, 0), Z);

  // ---------- gola alta aberta na frente e atrás, e tiras dos ombros ----------
  const GO = `${T2}:.85 Neck:.15`; aco(0.5); chapa('tronco', [[[42.5, 260, 15], [43.5, 274, 22], [44.5, 288, 30]], [[47, 246, -1], [53, 258, 5], [56, 272, 12]], [[51, 235.5, -20], [59.5, 246, -17], [65, 259, -12]], [[50, 227.5, -46], [59.5, 239, -48], [68, 254, -46]], [[37.5, 243, -54], [47, 254, -62], [56, 268, -66]], [[24, 257, -60], [36, 264, -67], [48, 273, -71]]], { w: GO, esp: 0.022, bisel: 0.005, oca: true, forro: MALHA(0.2), tag: 'gola', centro: 20 / ESC, eixo: -20 / ESC });
  rubro(0.5); pedra('tronco', 'alca', [[61, 252.5, -14], [84, 260, -18], [50, 285, 26], [68, 293, 24], [51, 271, -68], [76, 281, -66], [62, 254, -46], [85, 262, -46], [60, 290, -20]], `${T2}:.6 Shoulder:.4`);

  // ---------- peito ----------
  rubra('tronco', [[[0, 287, 50], [11, 282.5, 44], [22, 278, 35]], [[0, 317, 61], [18, 304, 53], [37, 291, 39]]], { meio: true, w: T2, esp: 0.05, bisel: 0.006, t: 0.52 });
  estado.corta = facetas(0.38, undefined, 0.26); aco(0.43); chapa('tronco', [[[0, 317.5, 63], [18, 304, 54], [35.5, 291.5, 42], [49, 286.5, 35], [69.5, 296.5, 28]], [[0, 334, 73], [14, 325, 69], [39, 316, 60], [60, 313, 47], [75, 315, 29]], [[0, 350, 80], [12, 357, 79], [32, 354, 69.5], [54, 350, 57], [81.5, 332.5, 32]], [[0, 352, 74], [19, 362, 69], [33, 369, 61], [53.5, 374.5, 50], [86.5, 344, 20]]], { meio: true, w: T2, esp: 0.09, bisel: 0.006 });
  estado.corta = facetas(0.18); TRACO(); risco('tronco', [[12, 354, 0], [18, 346, 0], [27, 336, 0], [46, 319.5, 0], [70, 305.5, 0]], FR, T2, 0.45); risco('tronco', [[52.5, 291.5, 0], [47.5, 308, 0], [43, 296, 0], [49.5, 294, 0]], FR, T2, 0.38); risco('tronco', [[49.5, 294, 0], [45.6, 299, 0]], FR, T2, 0.32); risco('tronco', [[55, 353, 0], [54.5, 370, 0]], FR, T2, 0.4);
  aco(0.47); central('tronco', 'esterno', [[0, 352, 75], [0, 376, 78], [0, 398, 75], [31.5, 369.5, 62], [0, 352, 50], [0, 396, 50], [28, 370, 46]], coluna);

  // ---------- abdômen: três placas em V, com losangos vermelhos e placas dos flancos ----------
  estado.corta = facetas(0.18);
  const vira = (a, t) => { aco(t); chapa('tronco', a, { meio: true, w: coluna, esp: 0.05, bisel: 0.005 }); };
  vira([[[0, 466.5, 71], [13, 457, 67], [27.5, 446, 59]], [[0, 480, 72], [17, 470, 65], [37, 461, 49.5]], [[0, 498, 71], [12, 492, 67], [23, 486, 59]]], 0.42);
  vira([[[0, 431.5, 72], [15, 421, 68], [30.5, 409.5, 59]], [[0, 447, 73], [19, 436, 66], [41, 426, 47.5]], [[0, 464, 71.5], [14, 455, 67], [28, 446, 57]]], 0.43);
  vira([[[0, 400, 74.5], [15, 389, 71], [31.5, 376.5, 63]], [[0, 414, 76], [20, 403, 69], [46.5, 394, 50.5]], [[0, 429, 73.5], [15, 419, 69], [30, 408, 59.5]]], 0.45);
  const flanco = (rows, t = 0.48, op = {}) => rubra('tronco', rows, { w: coluna, esp: 0.035, bisel: 0.005, t, ...op });
  flanco([[[31, 372, 61], [53.5, 376, 51], [64, 366, 38]], [[43, 383, 53], [54, 385, 48], [68, 372, 33]], [[56.5, 397, 42.5], [62, 392, 38], [71, 380.5, 27.5]]], 0.54);
  aco(0.5); chapa('tronco', [[[64.5, 364.5, 37], [82, 351, 19]], [[71.5, 379, 27], [80.5, 365.5, 15]]], { w: coluna, esp: 0.035, bisel: 0.005 });
  flanco([[[81.5, 364, 15], [88.5, 361, -6], [86, 355, -24]], [[77, 373, 22], [92, 379, -6], [90, 377, -26]], [[72, 380.5, 27], [83.5, 397.5, 2], [84, 398, -20]]], 0.36);
  aco(0.45); chapa('tronco', [[[86, 356, -23], [80, 351, -40], [55.5, 364.5, -65]], [[84, 398, -19], [83, 392, -40], [68.5, 384.5, -54]]], { w: coluna, esp: 0.035, bisel: 0.005 });
  aco(0.45); chapa('tronco', [[[57.5, 398, 42.5], [71, 382.5, 28], [83.5, 398.5, 4], [84.5, 399, -20], [68.5, 386, -53], [53, 404, -60]], [[60, 402, 40], [76, 400, 24], [80, 408, 3], [80.5, 409, -20], [75, 402, -48], [58, 407, -58]], [[64, 409, 32], [71.5, 420, 19], [74.5, 421, 2], [75, 421, -18], [71, 419.5, -42], [62, 411, -54]]], { w: coluna, esp: 0.035, bisel: 0.005 });
  flanco([[[33.5, 411.5, 56], [46.5, 397.5, 47.5]], [[43, 427, 46.5], [59, 410, 35]]], 0.44); flanco([[[30.5, 443.5, 57], [42, 429.5, 46.5]], [[33, 451, 53], [39, 455, 49]]], 0.36);
  flanco([[[44, 427.5, 47], [58.5, 411.5, 36], [70, 420, 9], [69, 421, -16], [60, 413, -46], [36, 422, -54]], [[44.5, 440, 48.5], [58, 427, 39], [70, 429, 9], [69.5, 429, -17], [58, 424, -46], [35, 438, -52]], [[41.5, 453, 50], [55.5, 440, 40.5], [67.5, 436.5, 8], [67, 436, -17], [55, 440, -44], [32, 456, -52]]], 0.47);
  flanco([[[40, 456, 50], [55, 442, 41], [67.5, 438.5, 7], [67, 438, -18], [54, 442, -44], [31, 458, -52]], [[34, 472, 53], [50, 459, 45], [67.5, 448, 7], [67, 448, -19], [50, 459, -47], [28, 471, -53]], [[27.5, 490, 57], [45, 478, 49], [66.5, 461, 6], [66, 461, -20], [46, 473, -50], [25, 483, -55]]], 0.45);

  // ---------- costas: losango grande, omoplatas, coluna em V ----------
  estado.corta = facetas(0.4, V(-0.1, 0.85, -0.5).normalize(), 0.3); aco(0.46); central('tronco', 'losango', [[0, 248, -63], [0, 283, -92], [0, 332, -91], [42.5, 277, -73], [20, 262, -72], [0, 255, -45], [36, 277, -52], [0, 325, -66]], T2);
  aco(0.44); chapa('tronco', [[[30, 299, -72], [43, 284, -68], [56, 276.5, -61], [71.5, 283, -47]], [[27.5, 318, -83], [43, 309, -89], [59, 304, -85], [73, 304, -58]], [[25.5, 335, -85], [40, 341, -93], [60, 331.5, -86], [79.5, 323, -54]], [[24, 338, -78], [46, 371, -71], [64, 359, -66], [83, 344, -43]]], { w: T2, esp: 0.06, bisel: 0.006, tag: 'omoplata' });
  estado.corta = facetas(0.18); aco(0.52); central('tronco', 'espinha', [[0, 330, -90], [25, 313, -80], [20, 345, -79], [0, 367, -83], [0, 330, -60], [18, 330, -60], [0, 360, -60]], coluna);
  aco(0.41); central('tronco', 'espinha', [[0, 366, -79], [21, 346, -75], [38.5, 366, -67], [22.5, 385, -66], [0, 402, -71], [0, 370, -50], [28, 366, -50], [0, 396, -50]], coluna);
  const vertebra = (y, a, b, p) => { aco(0.42); chapa('tronco', [[[0, y, p], [a * 0.5, y - 9, p + 1.5], [a, y - 18, p + 6]], [[0, y + 13, p - 1], [b * 0.5, y + 4, p + 1.5], [b, y - 6, p + 9]], [[0, y + 26, p + 0.5], [a * 0.42, y + 18, p + 3], [a * 0.84, y + 10, p + 7]]], { meio: true, w: coluna, esp: 0.04, bisel: 0.005 }); };
  vertebra(458, 20, 28.5, -62); vertebra(430, 21, 32, -64); vertebra(403, 24.5, 36.5, -67);
  flanco([[[25, 381, -66], [40, 364, -69], [55, 364.5, -65]], [[38, 392, -62], [47, 382, -64], [62, 374, -59]], [[52, 403.5, -59], [59, 396, -57], [68, 385, -54]]], 0.52);
  flanco([[[24, 416.5, -61], [38.5, 402.5, -61]], [[33, 430.5, -58], [50, 411.5, -57]]], 0.42);

  // ---------- cintura e quadril ----------
  const HP = 'Hips'; aco(0.5); chapa('quadril', [[[41, 485, 57], [57, 471.5, 40], [71.5, 459, 13], [74, 457.5, -12], [66, 463, -38], [35, 480, -57]], [[36, 503, 60.5], [56, 488, 45], [77, 471, 15], [79, 470, -13], [70, 476, -41], [33, 492, -60.5]], [[31, 521, 62], [54, 504.5, 48], [80, 484, 15], [82.5, 482, -13], [73, 488, -42], [41.5, 504, -59]]], { w: HP, esp: 0.05, bisel: 0.006, tag: 'cinto' });
  rubro(0.42); chapa('quadril', [[[30, 492, 56], [36, 490, 54]], [[24, 518, 58], [30, 520, 57]]], { w: HP, esp: 0.05, bisel: 0.004, borda: FIOR });
  aco(0.56); central('quadril', 'fivela', [[0, 499, 74], [0, 507, 79], [0, 538, 75.5], [23, 486, 66], [31.5, 495, 61], [22.5, 521.5, 64], [0, 500, 50], [24, 495, 46], [0, 532, 50]], HP);
  aco(0.54); central('quadril', 'fivela', [[0, 478.5, -57], [0, 487, -66], [0, 518, -64], [20, 474, -59], [30.5, 483, -57], [28, 499, -59], [0, 484, -42], [22, 486, -42], [0, 512, -42]], HP);
  aco(0.42); central('quadril', 'pubis', [[0, 536, 70], [0, 566, 62], [0, 596, 37], [22.5, 520, 60], [45, 514, 50], [31, 548, 47], [14, 595, 35], [0, 530, 30], [30, 520, 26], [0, 584, 14]], HP);
  aco(0.46); central('quadril', 'gluteo', [[0, 518, -61], [0, 547, -72], [0, 584, -58], [22, 501, -60], [48, 512, -48], [38, 530, -61], [32, 565, -57], [14, 582, -57], [0, 520, -35], [36, 515, -30], [0, 575, -35]], HP);

  // ---------- coxa: placa de aço que abre por dentro, com o vão escuro do joelho ----------
  const CO = 'UpLeg'; aco(0.44); loft('coxa', 'coxa', [
    [[61, 556, 48], [80, 575, 42], [97, 585, 20], [102, 586, -4], [95, 587, -26], [71, 594, -44], [54, 604, -49], [38, 614, -44], [30, 655, -28], [26, 673, 0], [37, 658, 33], [50, 575, 47]],
    [[67, 610, 51], [90, 625, 41], [108, 640, 18], [112, 645, -5], [106, 640, -28], [84, 640, -46], [60, 645, -51], [41, 655, -44], [30, 670, -28], [24.5, 676, 0], [36, 670, 34], [50, 628, 49]],
    [[74, 684, 47], [93, 690, 38], [110, 688, 16], [111, 690, -6], [107, 690, -27], [84, 688, -45], [54, 694, -46], [42, 702, -37], [35, 704, -22], [33, 702, 0], [41, 703, 30], [57, 690, 43]],
    [[80, 690, 43], [98, 700, 34], [107, 716, 10], [104, 726, -7], [104, 719, -23], [82, 701, -39], [58, 704, -39], [51, 729, -27], [44, 725, -14], [39, 719, 0], [50, 727, 24], [61, 712, 38]],
  ].map((l) => anel(l, CO)));
  aco(0.24); pedra('coxa', 'vao', [[66, 698, 40], [78, 690, 42], [91, 691, 40.5], [101, 703, 30], [106, 722, 18], [104, 738, 8], [59, 712, 36], [54, 730, 27], [57, 745, 16], [84, 742, 26], [84, 700, 0], [66, 730, 0], [100, 726, 0]], 'UpLeg:.75 Leg:.25');
  estado.corta = facetas(0.36, V(-0.25, 0.75, 0.6).normalize(), 0.55); aco(0.42, 0.06); pedra('canela', 'joelheira', [[84, 701, 43.5], [61, 747, 17], [111.5, 740, 11], [92, 753, 45], [95, 792, 16], [84, 745, -4], [80, 712, 24], [92, 780, 2]], 'Leg:.55 UpLeg:.45');

  // ---------- canela: greva com ponta em V, painéis vermelhos e panturrilha facetada ----------
  estado.corta = facetas(0.18); const CA = 'Leg', rubraC = (y, k) => y < 868 && ((k >= 2 && k <= 3) || (k >= 6 && k <= 8));
  const tom = estado.corta; estado.corta = (l) => tom(l.map((t) => { const u = Math.floor(Math.min(...t.map((v) => v.u ?? 99)) + 1e-6), y = px(t[0].p.clone().add(t[1].p).add(t[2].p).divideScalar(3))[1]; return t.map((v) => ({ ...v, mix: rubraC(y, u) ? RUBRO(0.42) : v.mix })); }));
  aco(0.4); loft('canela', 'canela', [
    [[97, 805, 8], [109, 772, -12], [117, 772, -24], [109, 757, -44], [97, 773, -58], [80, 776, -62], [62, 778, -58], [54, 767, -40], [52, 768, -15], [66, 780, 6]],
    [[97, 814, 8], [111, 808, -11], [117.5, 811, -25], [122.5, 808, -48], [109, 812, -70], [85, 817, -75], [59, 823, -70], [47, 820, -46], [48, 817, -18], [64, 818, 7]],
    [[102, 862, -5], [112, 850, -14], [119, 862, -27], [119.5, 872, -42], [105, 857, -58], [91, 858, -62], [77, 859, -58], [73, 868, -42], [74, 863, -20], [80, 850, -4]],
    [[107, 898, -9], [115, 898, -17], [121, 900, -29], [122, 905, -42], [109, 914, -54], [100, 915, -57], [90, 917, -54], [80, 905, -42], [81, 900, -24], [90, 898, -9]],
    [[112, 930, -4], [127, 939, -17], [132.5, 953, -34], [131, 960, -40], [111, 940, -63], [101, 941, -66], [90, 942, -63], [82, 960, -40], [79, 947, -26], [90, 948, -8]],
  ].map((l) => anel(l, CA)));
  estado.corta = tom; aco(0.5); chapa('canela', [[[66, 779, 9], [82, 790, 15], [98, 804, 18], [106, 783, 6], [114.5, 763.5, -12]], [[63, 819, 7], [81, 822, 16], [99.5, 826, 16], [111, 822, 5], [119.5, 812, -24]], [[77.5, 850, -1], [92, 857, 5], [105, 865, 3.5], [114, 852, -4], [120.5, 842, -26]], [[86, 890, -8], [98, 893, -1.5], [109.5, 893, 1], [119, 892, -8], [124, 890, -29]], [[89, 947, -8], [102, 934, 0.5], [114, 922.5, 6], [126, 930, -5], [134.5, 945, -29]]], { w: CA, esp: 0.03, bisel: 0.006, tag: 'greva', centro: 98 / ESC, eixo: -30 / ESC });
  TRACO(); risco('canela', [[80, 849, 0], [92, 857, 0], [104, 866, 0]], FR, CA, 0.7); risco('canela', [[106, 866, 0], [111, 851, 0], [116, 838, 0]], FR, CA, 0.7);
  aco(0.55); chapa('canela', [[[62, 778.5, -60], [80, 776, -65], [97, 773.5, -60]], [[59.5, 822, -72], [84, 817, -78], [108.5, 812, -72]]], { w: CA, esp: 0.03, bisel: 0.005, tag: 'panturrilha', centro: 85 / ESC, eixo: -30 / ESC });
  aco(0.38); chapa('canela', [[[59.5, 824.5, -72], [84, 819.5, -78], [108.5, 814.5, -72]], [[77, 858, -60.5], [91, 857, -64.5], [105, 856, -60.5]]], { w: CA, esp: 0.03, bisel: 0.005, tag: 'panturrilha', centro: 85 / ESC, eixo: -30 / ESC });

  // ---------- braço: malha, luva de aço em escamas e cotoveleira em ponta ----------
  const BR = 'Arm'; breu(0.5); loft('braco', 'malha', [oct(108, 320, -32, 22, 27, 'Arm:.8 Shoulder:.2'), oct(116, 348, -32, 20, 24, BR), oct(131, 396, -36, 19.5, 23, BR), oct(139, 420, -39, 20, 24, 'Arm:.75 ForeArm:.25')]); loft('antebraco', 'malha', [oct(138, 414, -39, 19, 23, 'Arm:.6 ForeArm:.4'), oct(141, 432, -39, 20.5, 24, 'ForeArm:.65 Arm:.35'), oct(142, 450, -32, 17, 20, 'ForeArm'), oct(157, 500, -3, 11, 14, 'ForeArm'), oct(165, 545, 16, 13, 14.5, 'ForeArm:.5 Hand:.5')]);
  { // eixo e raios do braço em cada altura; cada cinta sai de dentro da cinta de cima e termina em V
    const eixoB = (y) => { const k = (y - 340) / 70, q = k * (1 - k); return [113 + 26 * k, -32 - 6 * k * k, 27.5 + 8 * q - 6 * k, 33 + 8 * q - 7 * k]; };
    const LADOS = [[-1, 0], [-0.62, 0.8], [-0.05, 1], [0.55, 0.82], [0.98, 0.35], [1, -0.4], [0.5, -0.92], [-0.35, -0.95]], ponto = (y, k, [u, v]) => { const [d, p, a, b] = eixoB(y); return [d + u * a * k, y, p + v * b * k]; };
    aco(0.36); loft('braco', 'luva', [338, 362, 388, 408].map((y) => { const [d, p, a, b] = eixoB(y); return oct(d, y, p, a * 0.92, b * 0.92, BR); }));
    const cinta = (t, y0, y1, V0) => { aco(t); chapa('braco', [LADOS.map((l, i) => ponto(y0 + V0[i] * 0.4, 0.95, l)), LADOS.map((l, i) => ponto(y1 + V0[i], 1.1, l))], { w: BR, esp: 0.03, bisel: 0.005, tag: 'escama', centro: 124 / ESC, eixo: -34 / ESC }); };
    cinta(0.4, 381, 408, [-4, 2, 8, 3, -9, -6, -8, -4]); cinta(0.45, 356, 386, [-3, 3, 8, 1, 6, -4, 5, -3]); cinta(0.5, 338, 361, [-3, 3, 8, 1, 7, -4, 5, -3]);
  }
  estado.corta = facetas(0.18); aco(0.48); pedra('antebraco', 'cotoveleira', [[130, 409, -83], [146.5, 404, -85.5], [152, 422, -80], [138, 428, -79], [125, 422, -58], [126, 438, -58], [159, 416, -58], [158, 436, -56], [143, 457, -58], [142, 444, -75], [131, 404, -58], [148, 402, -58]], 'ForeArm:.75 Arm:.25');

  // ---------- antebraço: manga vermelha em dois gomos, bracelete e o suporte da lâmina ----------
  estado.corta = facetas(0.19); const AB = 'ForeArm'; rubro(0.46);
  loft('antebraco', 'manga', [
    [[158, 440, -50], [158, 440, -18], [150, 441, -3], [137, 448, 0], [122, 438, -12], [122, 438, -46], [132, 442, -60], [150, 440, -60]],
    [[164, 465, -38], [164, 465, -8], [156, 466, 6], [141, 468, 9], [124, 470, -2], [124, 470, -34], [136, 470, -48], [156, 466, -48]],
    [[165, 474, -34], [165, 474, -4], [158, 471, 10], [143, 479, 13], [135, 487, 3], [135, 487, -27], [146, 484, -40], [158, 474, -42]],
  ].map((l) => anel(l, AB)));
  rubro(0.42); loft('antebraco', 'manga', [
    [[164, 470, -34], [164, 470, -4], [157, 468, 8], [143, 476, 11], [134, 484, 1], [134, 484, -26], [146, 481, -38], [157, 471, -40]],
    [[172, 496, -20], [172, 496, 6], [166, 497, 19], [154, 500, 20], [143, 504, 10], [143, 504, -14], [154, 502, -25], [166, 498, -25]],
    [[177, 520, -8], [177, 520, 15], [172, 521, 26], [160, 523, 27], [149, 526, 18], [149, 526, -3], [160, 525, -12], [171, 522, -12]],
  ].map((l) => anel(l, AB)));
  aco(0.52); loft('antebraco', 'bracelete', [
    [[178, 516, -9], [178, 516, 16], [172, 516, 28], [159, 521, 30], [147, 527, 20], [147, 527, -5], [159, 523, -15], [171, 518, -15]],
    [[181, 530, -5], [181, 530, 21], [174, 531, 33], [161, 535, 34], [149, 540, 25], [149, 540, 0], [161, 537, -10], [173, 532, -11]],
    [[180, 536, -2], [180, 536, 22], [173, 537, 33], [161, 541, 33], [151, 545, 25], [151, 545, 3], [161, 543, -7], [172, 538, -8]],
  ].map((l) => anel(l, AB)));
  // suporte: chapa vermelha por baixo, aço por cima, o losango claro do alto e a ponta vermelha
  rubra('antebraco', [[[161, 416, -14], [170, 407, -31], [175, 428, -58]], [[156, 450, 11], [174, 455, -20], [180, 446, -63]], [[165, 480, 14], [181, 482, -12], [183, 478, -62]], [[170, 505, 24], [186, 508, 2], [185, 492, -52]], [[174, 531, 35], [188, 532, 14], [186, 516, -28]], [[177, 538, 34], [187, 540, 15], [186, 538, -8]]], { w: AB, esp: 0.03, bisel: 0.004, t: 0.44, tag: 'suporte', centro: 150 / ESC, eixo: -10 / ESC });
  aco(0.47); chapa('antebraco', [[[159.5, 425, -6], [171, 420, -30], [180, 436, -52]], [[156.5, 452, 8], [176.5, 464, 0], [185, 452, -54]], [[166, 480, 11], [185, 484, -8], [187, 479, -53]], [[171, 506, 20], [189, 508, 2], [189, 499, -36]], [[175, 531, 30.5], [190.5, 533, 13], [189, 536, -8]]], { w: AB, esp: 0.03, bisel: 0.004, tag: 'suporte', centro: 150 / ESC, eixo: -10 / ESC });
  { const facetado = estado.corta; estado.corta = (l) => facetado(l).map((t) => { const n = t[1].p.clone().sub(t[0].p).cross(t[2].p.clone().sub(t[0].p)).normalize(), y = Math.max(...t.map((v) => px(v.p)[1])); return n.y > 0.12 && n.x > 0.3 && y < 452 ? t.map((v) => ({ ...v, mix: RUBRO(0.56) })) : t; }); aco(0.5, 0.05);
    pedra('antebraco', 'losango', [[157, 424, -4], [153.5, 451, 13], [166, 470, 12], [183, 462, -2], [184, 438, -20], [173, 405.5, -29], [170, 440, 9], [160, 440, -22], [172, 450, -30]], AB); estado.corta = facetado; }

  // ---------- ombreira: ponta de aço, arco vermelho em cima e aba vermelha embaixo ----------
  const antes = tris.length, OM = 'Arm:.55 Shoulder:.45', tras = (p) => -62 - p;
  const aneis = (l) => l.map(([a, b, c, d, e]) => anel([a, b, c, d, e, [d[0], d[1], tras(d[2])], [c[0], c[1], tras(c[2])], [b[0], b[1], tras(b[2])]], OM));
  estado.corta = facetas(0.36); aco(0.42); loft('ombreiras', 'ombreira', aneis([
    [[95, 260, -31], [93, 276, 4], [89, 299, 25], [97, 323, 19], [100, 318, -31]],
    [[111, 258.5, -31], [112, 272, 0], [111, 299.5, 15], [105, 323, 14], [118, 322, -31]],
    [[129, 262.5, -31], [133, 273, -13], [136, 290.5, -8], [130, 327.5, -4], [138, 324, -31]],
    [[153, 258, -31], [154, 266, -22], [155, 280, -19], [148.5, 326.5, -27], [149, 326.5, -31]],
    [[181.5, 252.6, -31], [182, 253, -30.4], [182, 253.6, -30.4], [181.6, 254.4, -30.6], [181.4, 254.4, -31]],
  ]));
  aco(0.44); for (const l of [1, -1]) pedra('ombreiras', 'aba', [[79.5, 304.5, 28], [91, 297, 25], [111, 300, 16.5], [102, 322.5, 19], [91, 328, 24.5], [82, 305, 14], [100, 318, 6], [106, 302, 6]].map(([d, y, p]) => [d, y, l > 0 ? p : tras(p)]), OM);
  TRACO(); for (const N of [FR, TR]) { risco('ombreiras', [[88, 317, 0], [97, 311, 0], [109, 302.5, 0]], N, OM, 0.42); risco('ombreiras', [[97, 311.5, 0], [98.5, 317, 0], [101.5, 312.5, 0]], N, OM, 0.5); }
  rubro(0.54); { // arco: cada seção é [dentro, crista, fora, base]
    const arco = [[[78, 301, 23], [80, 304.5, 31], [92, 298.5, 27], [86, 304, 20]], [[80, 276, 13], [87, 273, 21], [101, 280.5, 14], [90, 284, 8]], [[83, 257, -5], [91, 253.5, 1], [107.5, 267, -4], [94, 271, -8]], [[85, 250, -31], [93.5, 243.5, -31], [111, 257.5, -31], [96, 266, -31]]];
    const todos = [...arco, ...arco.slice(0, 3).reverse().map((s) => s.map(([d, y, p]) => [d, y, tras(p)]))]; loft('ombreiras', 'arco', todos.map((s) => anel(s, OM)));
  }
  rubra('ombreiras', [[[102, 322.5, 16], [130, 327.5, 0], [149.5, 327, -31], [130, 327, -62], [105, 321, -78]], [[111, 335, 13], [137, 342.5, 0], [158.5, 352, -32], [138, 341.5, -64], [112, 334, -76]]], { w: OM, esp: 0.03, bisel: 0.004, t: 0.52, tag: 'saia', centro: 90 / ESC, eixo: -31 / ESC });

  // ---------- tassetas: duas placas por lado, cada uma sobre outra vermelha que aparece na borda ----------
  estado.corta = facetas(0.18); const T1 = 'Tasseta:.75 UpLeg:.25', TB = 'Tasseta:.45 UpLeg:.55', TS = { centro: 50 / ESC, eixo: -4 / ESC, esp: 0.03, bisel: 0.004 };
  rubra('placas', [[[60, 549, 57], [86, 552, 35], [104, 566, -5], [88, 552, -42], [62, 547, -54]], [[69, 586, 58], [94, 588, 36], [111, 602, -5], [97, 588, -43], [72, 585, -54]], [[80, 623, 52], [106, 645, 22], [129, 670, -6], [107, 645, -33], [82, 622, -54]]], { ...TS, w: TB, t: 0.5 });
  aco(0.45); chapa('placas', [[[72, 553, 52], [94, 556, 34], [112, 572, -5], [95, 558, -41], [74, 552, -49]], [[81.5, 584, 52], [103, 590, 34], [119, 604, -5], [105, 590, -42], [83.5, 583, -49]], [[91, 607, 46], [111, 623, 23], [125, 645, -6], [112, 624, -33], [92.5, 606, -47]]], { ...TS, w: TB });
  rubra('placas', [[[46, 514, 59], [67, 491, 38], [80, 486, -4], [69, 491, -41], [48, 511, -54]], [[48.5, 532, 62], [79, 526, 44], [95, 523, -4], [82, 526, -48], [51, 531, -58]], [[55, 553, 59], [86, 561, 32], [109, 573, -6], [89, 561, -41], [57, 552, -57]]], { ...TS, w: T1, t: 0.52 });
  aco(0.49); chapa('placas', [[[57.5, 518.5, 57], [78, 501, 39], [88.5, 493, -5], [80, 501, -41], [58.5, 516, -52]], [[60, 531, 59.5], [86.5, 528, 45], [104, 527, -5], [90, 528, -48], [61.5, 530, -56]], [[65, 545, 56], [93, 563, 30], [115, 581, -6], [96, 562, -39], [66.5, 544, -55]]], { ...TS, w: T1 });

  // ---------- aletas das grevas ----------
  estado.corta = facetas(0.19); aco(0.52, 0.15); pedra('aletas', 'aleta', [[130.5, 741, -64.5], [135, 799, -58], [121, 803, -20.5], [120, 838, -19], [118, 776, -42], [116, 822, -44], [116, 800, -30]], CA);
  rubro(0.42); pedra('aletas', 'aleta', [[134.6, 801, -57.5], [120.5, 839, -18.5], [123, 877.5, -38.5], [116, 806, -42], [115, 850, -34], [119, 870, -46]], CA);

  // ---------- lâminas: folha do alto, guarda e a lâmina longa ----------
  estado.corta = facetas(0.24, V(0.3, 0.55, 0.75).normalize(), 0.36); aco(0.5, 0.14); pedra('laminas', 'folha', [[185, 382, -56.5], [183, 446, -13], [199.5, 441, -50], [189, 498, -7.5], [200, 449, -28], [180, 446, -34], [183, 470, -24]], 'Lamina:.3 ForeArm:.7');
  const LM = 'Lamina'; aco(0.52, 0.26); loft('laminas', 'lamina', [ // [fio da frente, crista de fora, costas da lâmina, crista de dentro]
    [[184, 541, 26], [198, 540, 14], [207, 519, -3], [188, 545, 8]], [[182.5, 572, 47], [200, 577, 33], [207.5, 590, 13], [190, 582, 28]], [[182, 640, 77], [198.5, 632, 60], [206.5, 640, 42], [189, 637, 58]], [[182, 690, 97], [196, 676, 80], [205, 674, 60], [190, 676, 78]], [[181.6, 721.6, 109], [183, 716, 104], [184, 713, 100], [181.8, 717, 104]],
  ].map((l) => anel(l, LM)));
  rubro(0.46); pedra('laminas', 'guarda', [[181.5, 541, 37], [196, 579, 37], [200.5, 556, -1], [186, 560, 22], [189, 548, 6], [184, 548, 26]], 'Lamina:.5 ForeArm:.5');
  aco(0.48, 0.12); pedra('laminas', 'guarda', [[183.5, 529, 33], [198.5, 503.5, -0.5], [199.5, 548, -3], [200, 573, 34], [206, 538, 13], [184, 540, 35.5], [187, 525, 10], [190, 552, 10]], 'Lamina:.5 ForeArm:.5');
  const equipamento = tris.splice(antes); estado.folha = null;

  // ---------- pés: desenhados na pose T, apontados para a frente (u para fora, h do chão, v para a ponta), em pixels ----------
  const Fo = onde('Foot'); Fo.x -= CX; const pe = (u, h, v) => V(Fo.x + u / ESC, h / ESC, Fo.z + v / ESC);
  /** Fatia do pé com o alto em quilha: [v, meia largura, chão, altura do ombro, altura da quilha]. `vq`: a quilha fica mais à frente. */
  const fatia = ([v, a, h0, h1, h2, vq = 0, t = 0.62], w) => [[pe(-a, h0, v), pe(-a, h1, v + vq * 0.35), pe(-a * t, (h1 + h2) / 2 + 2, v + vq * 0.8), pe(0, h2, v + vq), pe(a * t, (h1 + h2) / 2 + 2, v + vq * 0.8), pe(a, h1, v + vq * 0.35), pe(a, h0, v)], w];
  estado.corta = facetas(0.18); const BO = MALHA(0.5, 0.42); cor(BO);
  loft('pe', 'bota', [fatia([-31, 19, 2, 30, 46], 'Foot'), fatia([-10, 22, 2, 34, 58], 'Foot'), fatia([14, 23, 2, 28, 52], 'Foot'), fatia([44, 24, 2, 20, 38], 'Foot:.7 ToeBase:.3'), fatia([62, 23, 2, 13, 27], 'Foot:.2 ToeBase:.8')]);
  loft('pe', 'cano', [oct(0, 924, 2, 17, 19, 'Leg:.9 Foot:.1'), oct(0, 948, 1, 21, 24, 'Foot:.5 Leg:.5'), oct(0, 974, 0, 22, 27, 'Foot')].map(([l, w]) => [l.map((p) => V(p.x + Fo.x, p.y, p.z + Fo.z)), w]));
  // calcanhar com sola, cinta do peito do pé e biqueira em ponta
  aco(0.4); loft('pe', 'sola', [fatia([-37, 20, 0, 14, 15], 'Foot'), fatia([-34, 24.5, 0, 15, 16], 'Foot'), fatia([-4, 26, 0, 15, 16], 'Foot'), fatia([1, 24, 0, 13, 14], 'Foot')]);
  aco(0.46); loft('pe', 'calcanhar', [[-36, 20, 13, 40, 44], [-32, 23, 13, 47, 53], [-20, 24.5, 13, 42, 46], [-6, 25, 13, 30, 32], [0, 24, 13, 18, 20]].map((q) => fatia([...q, 0, 0.55], 'Foot')));
  { const cinta = (k, h, v) => [[[-25, 32, 4], [-24, 39, 8], [-13, 52, 20], [0, 61, 29], [13, 52, 20], [24, 39, 8], [25, 32, 4]].map(([u, y, z]) => pe(u * k, y + h, z + v)), 'Foot'], frente = (k, h, v) => [[[-26.5, 18, 26], [-25.5, 22, 31], [-14, 34, 43], [0, 43, 52], [14, 34, 43], [25.5, 22, 31], [26.5, 18, 26]].map(([u, y, z]) => pe(u * k, y + h, z + v)), 'Foot:.8 ToeBase:.2']; aco(0.53); loft('pe', 'cinta', [cinta(0.92, -5, -2), cinta(1, 0, 0), frente(1, 0, 0), frente(0.93, -7, -1)]); }
  aco(0.52); loft('pe', 'bico', [[[50, 24, 0, 13, 30, 15], 'Foot:.4 ToeBase:.6'], [[54, 27, 0, 14, 33.5, 16], 'Foot:.25 ToeBase:.75'], [[80, 25, 0, 12, 21, 8, 0.45], 'ToeBase'], [[100, 13, 0, 9, 13, 3, 0.45], 'ToeBase'], [[112, 3.5, 0, 4, 5, 1, 0.45], 'ToeBase']].map(([q, w]) => fatia(q, w)));

  // ---------- mãos: desenhadas com o punho fechado, como na folha; `abre` leva cada ponto para a mão aberta da pose T ----------
  const fechada = matrizesPunho({ J, onde, MAO, CX, troca }), maos = criarPose(fechada), H = onde('Hand'); H.x -= CX; estado.folha = maos.abre;
  const u = (a, b, c) => V(H.x + a * PUNHO / ESC, H.y + b * PUNHO / ESC, H.z + c * PUNHO / ESC), aro = (a, l, w = 'Hand', k = 1) => [l.map(([c, b]) => u(a, b * k, c * k)), w];
  cor(MALHA(0.5, 0.12)); const palma = [[26, 13], [22, 21], [-21, 21], [-27, 13], [-26, -8], [-18, -15], [18, -15], [26, -8]];
  loft('mao', 'mao', [aro(0, palma, 'Hand:.8 ForeArm:.2', 0.8), aro(6, palma), aro(42, palma), aro(52, palma, 'Hand', 0.9)]);
  // chapa das costas da mão e nós de aço
  cor(MALHA(0.58, 0.2)); const chapaM = [[-22, 12], [-26, 22], [-27, 40], [24, 38], [28, 30], [26, 12], [18, 7]]; loft('mao', 'costas', [[17, 1], [25, 1], [28, 0.86]].map(([b, k]) => [chapaM.map(([c, a]) => u(26 + (a - 26) * k, b, c * k)), 'Hand']));
  aco(0.46); volume('mao', 'nos', [[13, 1], [24.5, 1], [27.5, 0.7]].map(([b, k]) => [u(50, b, 0), 8 * k * PUNHO / ESC, 27 * k * PUNHO / ESC, 'Hand']), X, Z);
  // dedos: cada um é um bloco enrolado; `fora` é o contorno de fora e `dentro` o miolo da espiral
  const fora = [[42, 26], [56, 25], [68, 12], [71, -4], [65, -21], [53, -31], [39, -31], [30, -23], [28, -12], [32, 0]].map((q) => q.map((v) => v * PUNHO)), dentroD = [[40, 10], [44, 10], [51, 3], [52, -4], [50, -11], [47, -14], [44, -14], [42, -12], [41, -9], [41, -3]].map((q) => q.map((v) => v * PUNHO));
  const PESO = ['Hand', 'Hand:.5 A1:.5', 'A1', 'A1:.75 A2:.25', 'A1:.25 A2:.75', 'A2', 'A2:.75 A3:.25', 'A2:.25 A3:.75', 'A3', 'A3'];
  MAO.dedos.forEach(([n, k, t], i) => {
    const c = k * 14, e = 7.1, no = ([a, b]) => [DEDO[0][0] + (a - DEDO[0][0]) * t, DEDO[0][1] + (b - DEDO[0][1]) * t]; cor(MALHA([0.52, 0.46, 0.5, 0.44][i], 0.62));
    loft('mao', 'dedo', fora.map((q, j) => { const O = no(q), I = no(dentroD[j]), at = (x, z) => u((O[0] + (I[0] - O[0]) * x) / PUNHO, (O[1] + (I[1] - O[1]) * x) / PUNHO, c + z * e); return [[at(1, 0.42), at(0.24, 1), at(0, 0.62), at(0, -0.62), at(0.24, -1), at(1, -0.42)], PESO[j].replaceAll('A', `Hand${n}`)]; }));
  });
  // polegar: sai do pulso pela frente e fecha por cima do indicador
  const p1 = 'Hand:.3 HandThumb1:.7', p2 = 'HandThumb2', p3 = 'HandThumb2:.2 HandThumb3:.8', ps = (l, w) => l.map((q) => Object.assign(u(...q), { w }));
  cor(MALHA(0.56, 0.25)); rocha('mao', 'polegar', [...ps([[6, 13, 23], [6, -10, 21], [24, 11, 36], [28, -4, 39], [30, 9, 27], [24, -16, 31]], p1), ...ps([[4, 10, 12], [4, -8, 12], [30, 10, 18], [26, -14, 16]], 'Hand')]);
  cor(MALHA(0.5, 0.62)); rocha('mao', 'polegar', [...ps([[24, 8, 36], [28, -6, 40], [22, -12, 33], [32, 8, 29], [26, -12, 24]], p2), ...ps([[48, -8, 37], [44, -22, 37], [55, -20, 29], [50, -31, 27], [48, -10, 25], [44, -26, 23], [56, -24, 23]], p3)]);
  estado.folha = null; estado.corta = null; estado.mix = null;

  // o traço usa os blocos inteiros, antes de sumirem as faces escondidas, na pose em que foram desenhados
  const SLOT = /^(laminas|ombreiras|placas|aletas)$/, inteiros = [...tris, ...equipamento].filter((t) => t.tag !== 'risco').map((t) => Object.assign([...t], { vol: t.vol, zona: t.zona, peca: t.peca, tag: t.tag, lado: t.reduce((s, v) => s + v.p.x, 0) })), naFolha = criarPose(new Map([...M].map(([j, m]) => [j, fechada.has(j) ? m.clone().multiply(fechada.get(j)) : m])));
  naFolha.marca(inteiros); const membro = (t) => (/^(mao|antebraco|laminas)/.test(t.peca) ? 'm' + (t.lado > 0 ? 'E' : 'D') : ''), ombro = (t) => /^braco/.test(t.peca), lamina = (t) => t.tag === 'lamina';
  const tracos = tracar(inteiros, { junto: (a, b) => (membro(a) === membro(b) || ombro(a) || ombro(b)) && !((lamina(a) || lamina(b)) && /^mao/.test(a.peca + b.peca)), slot: (t) => (SLOT.test(t.peca) ? t.peca : null), largura: (a, b) => (a.peca === 'cabeca' ? 0.6 : /dedo|polegar|nos|costas/.test(a.tag) && /dedo|polegar|nos|costas/.test(b.tag) ? 0.6 : 0.95), abreDir: naFolha.abreDir });
  esconder(tris);
  const corpo = tris.length; tris.push(...equipamento); maos.marca(tris, (t) => /^mao/.test(t.peca)); facetar(tris, 13); sombrear(tris); pincelar(tris, naFolha);
  for (const t of tris) if (t[0].f) t.forEach((v) => { v.nt = maos.abreDir(t.nf, v.w); });
  if (process.env.CONTA) { const c = {}; for (const t of [...tris, ...tracos]) { const k = t.zona === 'tinta' ? 'TRAÇO' : `${t.peca.replace(/[ED]$/, '')}.${t.tag}`; c[k] = (c[k] || 0) + 1; } console.log(Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 40).map((q) => q.join(' ')).join(', ')); }
  return { corpo: tris.slice(0, corpo), equipamento: tris.slice(corpo), tracos };
}
