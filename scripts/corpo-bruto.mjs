// Variante BRUTO (Impacto / Rocha): blocos de pedra sobre um corpo de argila, traçados sobre a folha de quatro vistas.
// As peças são desenhadas na pose da folha (braços para baixo) e levadas para a pose T do esqueleto pelo inverso da pose.
// Só o lado esquerdo é descrito. Coordenadas em pixels da folha com 2000 px de largura: [x na frente, y, x no perfil esquerdo].
import * as T from 'three';
import { V, quadro, ajustarMaos, criarKit, criarPose, esconder, facetar, matrizesPunho, pincelar, sombrear, tracar } from './kit-blocos.mjs';
const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);

const ESC = 287, MEIO = 291, PERFIL = 1318, CHAO = 968, CX = 0.01; // px por metro, eixo do corpo na frente, z = 0 no perfil, solas
const fy = (y) => (CHAO - y) / ESC, pz = (x) => (PERFIL - x) / ESC;
const px = ([x, y, p]) => V((MEIO - x) / ESC, fy(y), pz(p));      // ponto lido na vista de frente
const dx = ([d, y, p]) => V(d / ESC, fy(y), pz(p));               // ponto lido nas costas: d = distância até a coluna

// ---------- esqueleto: juntas na pose da folha [distância do eixo, y, x no perfil] ----------
const JUNTAS = {
  Hips: [0, 545, 1312], Spine: [0, 505, 1314], Spine1: [0, 455, 1322], Spine2: [0, 395, 1334], Neck: [0, 312, 1318], Head: [0, 274, 1288], HeadTop_End: [0, 205, 1275],
  Shoulder: [36, 328, 1322], Arm: [148, 347, 1335], ForeArm: [170, 470, 1350], Hand: [195, 594, 1312],
  UpLeg: [62, 578, 1312], Leg: [85, 748, 1304], Foot: [100, 905, 1336],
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
  const { tris, estado, pesos, coluna, OITO, QUATRO, unico, loft, volume, vert, bloco, placa, rocha } = criarKit({ J, CX, troca, COLUNA: [[fy(532), 'Hips'], [fy(490), 'Spine'], [fy(440), 'Spine1'], [fy(388), 'Spine2'], [9, 'Spine2']] });

  // da pose da folha para a pose T: inverso da mistura das matrizes dos ossos
  const matriz = (n, lado) => {
    const base = n.replace(/^(Left|Right)/, ''), g = GIRO[base] || (/^(Hand|Toe)/.test(base) ? GIRO[/^Hand/.test(base) ? 'Hand' : 'Foot'] : null), pai = GIRO[base] ? base : /^Hand/.test(base) ? 'Hand' : 'Foot';
    if (!g) return new T.Matrix4().makeTranslation(0, -ERGUE, 0);
    const q = lado < 0 ? new T.Quaternion(g.x, -g.y, -g.z, g.w) : g, m = (p) => V(lado * p.x + CX, p.y, p.z), t = m(S[pai]), o = m(TP[pai]);
    return new T.Matrix4().makeTranslation(...t.toArray()).multiply(new T.Matrix4().makeRotationFromQuaternion(q)).multiply(new T.Matrix4().makeTranslation(...o.negate().toArray()));
  };
  const M = Object.fromEntries(Object.entries(J).map(([n, i]) => [i, matriz(n, n.startsWith('Right') ? -1 : 1)]));
  const daFolha = (p, w) => { const m = new Array(16).fill(0); let s = 0; for (const [j, x] of w) { s += x; M[j].elements.forEach((e, i) => { m[i] += e * x; }); } return p.clone().applyMatrix4(new T.Matrix4().fromArray(m.map((e) => e / s)).invert()); };
  const folha = (f) => { estado.folha = daFolha; f(); estado.folha = null; }, pedra = () => { estado.zona = 'principal'; }, argila = () => { estado.zona = 'junta'; }, pano = () => { estado.zona = 'pano'; }, sombra = () => { estado.zona = 'sombra'; };
  const pontos = (l) => l.map(([x, y, p, w]) => Object.assign(px([x, y, p]), { w }));
  const P = (rows) => rows.map((l) => l.map((q) => px(q).toArray())), D = (rows) => rows.map((l) => l.map((q) => dx(q).toArray()));
  const anel = (l, w) => [l.map(px), w], anelD = (l, w) => [l.map(dx), w];
  /** Anel oitavado: centro, meia largura e meia profundidade em pixels. */
  const oct = (cx, y, cz, a, b, w, c = 0.5) => anel(OITO(c).map(([u, v]) => [cx - u * a, y, cz - v * b]), w);

  let equipamento;
  folha(() => {
    // ---------- argila: corpo contínuo por baixo das pedras ----------
    argila();
    const pescoco = (p) => { const k = T.MathUtils.smoothstep(p.y, fy(322), fy(255)); return new Map([[J.Spine2, Math.max(0, 1 - 2 * k)], [J.Neck, 1 - Math.abs(2 * k - 1)], [J.Head, Math.max(0, 2 * k - 1)]].filter(([, x]) => x > 0.001)); };
    loft('tronco', 'pescoco', [oct(MEIO, 342, 1306, 70, 60, pescoco), oct(MEIO, 320, 1302, 62, 50, pescoco), oct(MEIO, 298, 1300, 48, 40, pescoco), oct(MEIO, 272, 1294, 38, 32, pescoco), oct(MEIO, 248, 1290, 33, 28, pescoco)], unico);
    volume('tronco', 'pescoco', [[250, 262, 1290, 6, 9], [252, 285, 1272, 7, 10], [266, 312, 1254, 8, 10], [282, 338, 1244, 6, 7]].map(([x, y, z, a, b]) => [px([x, y, z]), a / ESC, b / ESC, pescoco]), X, Z, { perfil: OITO(0.45) });
    const miolo = [[570, 70, 1240, 1378], [545, 78, 1234, 1384], [510, 77, 1238, 1382], [480, 81, 1236, 1390], [445, 92, 1232, 1402], [400, 106, 1232, 1412], [362, 108, 1236, 1410], [334, 106, 1246, 1398], [316, 96, 1262, 1384], [302, 60, 1278, 1368]];
    loft('tronco', 'tronco', miolo.map(([y, a, f, t]) => anel([[1, -0.5], [1, 0.3], [0.45, 0.97], [0, 1], [-0.45, 0.97], [-1, 0.3], [-1, -0.5], [-0.5, -1], [0, -0.94], [0.5, -1]].map(([u, v]) => [MEIO - u * a, y, (f + t) / 2 + v * (f - t) / 2]), coluna)), unico);
    // ponte do ombro: liga o peito ao braço por baixo da ombreira
    loft('tronco', 'tronco', [oct(206, 352, 1328, 14, 42, 'Spine2'), oct(182, 350, 1332, 14, 44, 'Spine2:.6 Shoulder:.4'), oct(160, 350, 1334, 14, 40, 'Shoulder:.4 Arm:.6')].map(([v, w], i) => { const c = [206, 182, 160][i]; return [OITO(0.5).map(([u, t]) => px([c, 352 - u * [34, 40, 36][i], [1330, 1332, 1334][i] - t * [44, 44, 38][i]])), w]; }));
    // braço e cotovelo
    const cano = (y, l, d, f, t, w) => anel([[d, y, f + 14], [d - 10, y, f], [l + 20, y, f], [l, y, f + 16], [l, y, t - 20], [l + 16, y, t], [d - 14, y, t], [d, y, t - 18]], w);
    loft('braco', 'braco', [cano(372, 104, 174, 1318, 1388, 'Arm'), cano(410, 96, 176, 1320, 1396, 'Arm'), cano(445, 94, 172, 1318, 1396, 'Arm'), cano(468, 93, 166, 1310, 1394, 'Arm:.7 ForeArm:.3'), cano(488, 94, 160, 1308, 1386, 'Arm:.35 ForeArm:.65'), cano(515, 96, 148, 1308, 1372, 'ForeArm')]);
    // pulso
    loft('antebraco', 'punho', [oct(98, 560, 1318, 28, 28, 'ForeArm'), oct(98, 584, 1314, 27, 29, 'ForeArm:.7 Hand:.3'), oct(98, 600, 1311, 25, 29, 'ForeArm:.3 Hand:.7'), oct(99, 614, 1306, 17, 20, 'Hand')]);
    // quadril e coxas por dentro
    loft('quadril', 'quadril', [oct(MEIO, 545, 1310, 82, 68, 'Hips'), oct(MEIO, 575, 1312, 82, 64, 'Hips'), oct(MEIO, 605, 1314, 58, 52, 'Hips'), oct(MEIO, 632, 1314, 26, 34, 'Hips')], unico);
    const groin = 'Hips:.5 UpLeg:.5';
    loft('coxa', 'coxa', [oct(226, 566, 1310, 24, 46, groin), oct(219, 592, 1306, 32, 52, 'UpLeg:.7 Hips:.3'), oct(212, 640, 1300, 38, 52, 'UpLeg'), oct(208, 690, 1300, 36, 46, 'UpLeg'), oct(208, 720, 1304, 35, 38, 'UpLeg:.85 Leg:.15'), oct(207, 748, 1310, 35, 36, 'UpLeg:.5 Leg:.5'), oct(204, 776, 1318, 34, 34, 'Leg:.85 UpLeg:.15'), oct(202, 800, 1324, 32, 36, 'Leg')]);
    // rótula de trás: pentágono de argila
    volume('canela', 'joelho', [[213, 712, 1336, 14, 8, 'UpLeg:.8 Leg:.2'], [213, 726, 1340, 22, 12, 'UpLeg:.6 Leg:.4'], [213, 742, 1342, 24, 13, 'UpLeg:.4 Leg:.6'], [213, 764, 1342, 14, 10, 'Leg']].map(([x, y, z, a, b, w]) => [px([x, y, z]), a / ESC, b / ESC, w]), X, Z, { perfil: OITO(0.6) });

    // ---------- cabeça ----------
    pedra();
    const cab = (y, l, f, t, q = 0.62) => anel([[l, -0.45], [l, 0.45], [l * q, 1], [0, 1.02], [-l * q, 1], [-l, 0.45], [-l, -0.45], [-l * 0.55, -1], [0, -1.02], [l * 0.55, -1]].map(([u, v]) => [MEIO - u, y, (f + t) / 2 + v * (f - t) / 2]), 'Head');
    loft('cabeca', 'cabeca', [cab(205, 15, 1262, 1295), cab(213, 30, 1241, 1306), cab(226, 34, 1235, 1313), cab(240, 36, 1233, 1317), cab(250, 36.5, 1236, 1312), cab(262, 36, 1236, 1290), cab(286, 34.5, 1236, 1280), cab(300, 22, 1236, 1262)], unico);
    // testa: chapa com quina no meio e sobrancelha em V que faz sombra nos olhos
    placa('cabeca', 'cabeca', P([[[291, 216, 1234], [273, 218, 1233], [264, 223, 1240]], [[291, 234, 1227], [276, 231, 1228], [261, 235, 1239]], [[291, 251, 1222], [284, 249, 1222], [260, 243, 1234]], [[291, 254, 1225], [285, 253, 1226], [261, 247, 1236]]]), { meio: true, w: 'Head', esp: 0.05, bisel: 0.004 });
    sombra();
    placa('cabeca', 'cabeca', P([[[287, 252, 1227], [275, 249, 1229], [261, 245, 1236]], [[286, 258, 1229], [273, 259, 1231], [260, 252, 1240]]]), { w: 'Head', esp: 0.02, bisel: 0.001 });
    placa('cabeca', 'cabeca', P([[[291, 275, 1228], [277, 275, 1230], [268, 279, 1238]], [[291, 282, 1228], [276, 282, 1230], [268, 285, 1238]]]), { meio: true, w: 'Head', esp: 0.02, bisel: 0.001 });
    pedra();
    // nariz, maçãs do rosto, lábio de cima, lábio de baixo e queixo
    placa('cabeca', 'cabeca', P([[[291, 253, 1226], [287, 253, 1227]], [[291, 266, 1221], [286.5, 267, 1223]], [[291, 270, 1224], [285, 270, 1226]]]), { meio: true, w: 'Head', esp: 0.04, bisel: 0.003 });
    placa('cabeca', 'cabeca', P([[[283, 257, 1233], [272, 257, 1234], [261, 250, 1242]], [[284, 262, 1230], [271, 267, 1230], [258, 257, 1246]], [[285, 270, 1227], [272, 275, 1230], [262, 268, 1246]]]), { w: 'Head', esp: 0.05, bisel: 0.004 });
    placa('cabeca', 'cabeca', P([[[291, 268, 1227], [283, 269, 1228], [272, 273, 1231]], [[291, 277, 1225], [277, 277, 1227], [270, 280, 1234]]]), { meio: true, w: 'Head', esp: 0.05, bisel: 0.003 });
    placa('cabeca', 'cabeca', P([[[291, 280, 1226], [276, 280, 1228], [269, 283, 1235]], [[291, 285, 1227], [279, 285, 1228], [272, 287, 1236]]]), { meio: true, w: 'Head', esp: 0.05, bisel: 0.003 });
    placa('cabeca', 'cabeca', P([[[291, 286, 1227], [279, 286, 1227]], [[291, 298, 1227], [277, 298, 1228]], [[291, 306, 1232], [276, 306, 1234]]]), { meio: true, w: 'Head', esp: 0.08, bisel: 0.004 });
    // lado do queixo: do canto da boca até a orelha
    placa('cabeca', 'cabeca', P([[[270, 273, 1236], [259, 262, 1250], [256, 262, 1272]], [[268, 290, 1236], [257, 284, 1252], [256, 280, 1278]], [[274, 306, 1238], [263, 296, 1254], [262, 290, 1276]]]), { w: 'Head', esp: 0.05, bisel: 0.004 });
    volume('cabeca', 'orelha', [[257, 11, 14, 1283], [252.5, 11, 14, 1282], [250, 7, 10, 1282]].map(([x, a, b, z]) => [px([x, 250, z]), a / ESC, b / ESC, 'Head']), Z, Y, { perfil: [[-0.6, -1], [0.55, -0.85], [1, 0.2], [0.7, 0.85], [-0.1, 1], [-1, 0.55]] });

    // ---------- trapézio: do pescoço à ombreira, com aba nas costas ----------
    const trap = (l, w) => anelD(l, w);
    loft('tronco', 'tronco', [
      trap([[47, 292, 1294], [47, 277, 1300], [41, 263, 1322], [13, 273, 1350], [21, 300, 1386], [28, 306, 1330]], 'Spine2:.8 Neck:.2'),
      trap([[69, 317, 1282], [65, 289, 1294], [85, 279, 1332], [56, 283, 1364], [61, 320, 1404], [62, 326, 1335]], 'Spine2:.9 Shoulder:.1'),
      trap([[92, 316, 1292], [93, 301, 1300], [106, 299, 1335], [104, 302, 1366], [98, 316, 1390], [92, 326, 1335]], 'Spine2:.6 Shoulder:.4'),
    ]);

    // ---------- peitoral ----------
    const peito = (p) => { const k = T.MathUtils.clamp((Math.abs(p.x - CX) - 0.26) / 0.12, 0, 1) * 0.3; return k ? new Map([[J.Spine2, 1 - k], [J.LeftShoulder, k]]) : pesos('Spine2'); };
    placa('tronco', 'tronco', P([
      [[287, 347, 1238], [274, 333, 1236], [234, 326, 1242], [200, 337, 1266]],
      [[287, 368, 1218], [256, 362, 1214], [222, 355, 1224], [192, 364, 1266]],
      [[287, 396, 1207], [252, 400, 1203], [219, 403, 1212], [183, 384, 1264]],
      [[286, 401, 1212], [262, 414, 1211], [218, 424, 1227], [184, 403, 1270]],
    ]), { w: peito, esp: 0.13, bisel: 0.012 });
    // arco das costelas, serráteis e dorsais vistos de frente
    placa('tronco', 'tronco', P([[[291, 400, 1214], [268, 415, 1212]], [[291, 418, 1209], [269, 423, 1208]], [[291, 432, 1207], [273, 432, 1208]], [[291, 439, 1212], [272, 439, 1213]]]), { meio: true, esp: 0.08, bisel: 0.006 });
    placa('tronco', 'tronco', P([[[266, 417, 1212], [247, 422, 1216], [229, 426, 1224]], [[271, 432, 1208], [255, 438, 1211], [239, 447, 1219]], [[270, 440, 1213], [254, 446, 1217], [244, 456, 1226]]]), { esp: 0.08, bisel: 0.006 });
    placa('tronco', 'tronco', P([[[227, 425, 1225], [208, 416, 1246]], [[236, 446, 1221], [205, 432, 1246]], [[245, 456, 1226], [210, 452, 1246]], [[227, 471, 1242], [212, 466, 1252]]]), { esp: 0.08, bisel: 0.007 });
    placa('tronco', 'tronco', P([[[206, 416, 1252], [186, 404, 1290], [180, 402, 1318]], [[204, 436, 1250], [180, 444, 1288], [178, 446, 1318]], [[211, 466, 1256], [199, 479, 1286], [200, 478, 1312]]]), { esp: 0.08, bisel: 0.008 });
    // abdômen: três pares de gomos
    const gomo = (cima, meio, baixo) => placa('tronco', 'tronco', P([cima, meio, baixo]), { esp: 0.06, bisel: 0.01 });
    gomo([[289, 443, 1213], [264, 443, 1216], [243, 458, 1230]], [[289, 460, 1207], [256, 462, 1209], [234, 468, 1228]], [[289, 480, 1213], [264, 483, 1214], [246, 484, 1228]]);
    gomo([[289, 485, 1212], [268, 486, 1213], [249, 487, 1226]], [[289, 500, 1210], [262, 501, 1211], [243, 501, 1226]], [[289, 511, 1216], [264, 514, 1216], [252, 514, 1227]]);
    gomo([[289, 516, 1216], [268, 517, 1216], [252, 518, 1228]], [[289, 530, 1215], [264, 531, 1216], [249, 528, 1230]], [[289, 548, 1220], [268, 548, 1220], [257, 548, 1230]]);
    // bloco da cintura, dos lados
    placa('tronco', 'tronco', P([[[228, 497, 1246], [209, 488, 1272], [206, 488, 1318], [214, 490, 1362], [226, 491, 1376]], [[236, 512, 1240], [207, 505, 1272], [203, 503, 1318], [212, 503, 1364], [232, 503, 1382]], [[242, 532, 1238], [208, 526, 1272], [205, 522, 1318], [212, 520, 1364], [244, 520, 1384]]]), { w: coluna, esp: 0.05, bisel: 0.008 });

    // ---------- costas ----------
    const costas = (rows, op) => placa('tronco', 'tronco', D(rows), { esp: 0.07, bisel: 0.01, ...op });
    costas([[[4, 318, 1396], [26, 301, 1392], [55, 322, 1402]], [[4, 350, 1412], [28, 346, 1420], [49, 352, 1418]], [[4, 386, 1416], [28, 378, 1426], [42, 377, 1424]], [[4, 420, 1406], [24, 412, 1416], [49, 402, 1412]], [[7, 434, 1402], [15, 441, 1404], [20, 438, 1405]]]);
    costas([[[64, 333, 1406], [86, 342, 1402], [105, 351, 1384]], [[54, 358, 1416], [84, 366, 1412], [115, 370, 1386]], [[49, 382, 1420], [80, 401, 1414], [114, 386, 1386]], [[56, 393, 1416], [79, 416, 1408], [110, 402, 1386]]]);
    costas([[[52, 405, 1410], [80, 422, 1404], [109, 408, 1382]], [[36, 424, 1410], [70, 438, 1404], [114, 430, 1378]], [[20, 442, 1404], [62, 460, 1396], [113, 450, 1372]], [[28, 457, 1398], [64, 474, 1390], [104, 468, 1368]], [[54, 481, 1390], [70, 482, 1384], [88, 480, 1366]]]);
    costas([[[14, 456, 1398], [20, 454, 1398], [28, 461, 1398]], [[8, 474, 1396], [28, 474, 1398], [51, 480, 1390]], [[9, 494, 1390], [28, 494, 1392], [49, 494, 1386]], [[11, 520, 1386], [28, 520, 1388], [45, 520, 1384]]], { w: coluna });
    // coluna de argila: colar da nuca, losangos e contas
    argila();
    const gema = (rows, w = coluna) => placa('tronco', 'tronco', D(rows), { meio: true, w, esp: 0.05, bisel: 0.005 });
    gema([[[0, 250, 1318], [18, 252, 1316]], [[0, 258, 1327], [11, 258, 1325]], [[0, 268, 1340], [14, 268, 1336]], [[0, 276, 1349], [8, 276, 1347]]], pescoco);
    gema([[[0, 278, 1352], [8, 278, 1350]], [[0, 298, 1378], [16, 298, 1374]], [[0, 317, 1395], [3, 316, 1394]]], 'Spine2');
    gema([[[0, 318, 1399], [3, 318, 1398]], [[0, 386, 1419], [3, 386, 1418]], [[0, 432, 1404], [3, 432, 1403]]]);
    gema([[[0, 432, 1406], [3, 433, 1405]], [[0, 447, 1408], [18, 447, 1402]], [[0, 466, 1400], [3, 466, 1399]]]);
    gema([[[0, 469, 1398], [7, 469, 1396]], [[0, 484, 1396], [9, 482, 1393]], [[0, 492, 1391], [6, 492, 1390]]]);
    pedra();

    // ---------- ombreiras: um pedregulho facetado em cada ombro ----------
    const OMB = 'Arm:.85 Shoulder:.15';
    rocha('braco', 'ombro', pontos([
      [172, 291, 1320], [172, 292, 1362], [150, 299, 1300], [123, 310, 1318], [122, 309, 1364],                           // tampo
      [186, 312, 1296], [142, 326, 1280], [112, 322, 1302], [108, 320, 1372], [140, 320, 1392], [184, 312, 1388],         // quina de cima
      [194, 332, 1318], [194, 330, 1368], [188, 342, 1280], [137, 349, 1272], [101, 349, 1300], [97, 351, 1371], [97, 362, 1323], [126, 352, 1401], [176, 346, 1402], [190, 344, 1390], // meio
      [186, 364, 1300], [174, 368, 1276], [150, 368, 1273], [118, 366, 1277], [102, 390, 1323], [102, 388, 1360], [112, 374, 1396], [168, 368, 1398], [188, 362, 1366], // quina de baixo
      [174, 386, 1306], [152, 395, 1296], [122, 408, 1312], [120, 407, 1340], [150, 394, 1372], [172, 384, 1362],         // fundo
    ]), OMB);
    // bíceps na frente, tríceps atrás com recorte em V sobre o cotovelo
    rocha('braco', 'braco', pontos([[120, 404, 1302], [140, 394, 1292], [172, 396, 1296], [178, 402, 1320], [150, 392, 1334], [116, 402, 1328], [106, 424, 1306], [108, 420, 1330], [126, 446, 1287], [140, 408, 1286], [170, 412, 1288], [181, 412, 1310], [181, 414, 1334], [178, 450, 1306], [178, 448, 1334], [160, 456, 1290], [106, 455, 1312], [106, 452, 1330], [116, 470, 1308], [116, 470, 1328], [137, 482, 1306], [140, 482, 1328], [165, 470, 1304], [164, 470, 1330]]), 'Arm:.95 ForeArm:.05');
    const tri = (y, l, d, f, t, w) => anel([[d, y[0], (f + t) / 2 - 8], [d, y[0], f], [l, y[1], f], [l, y[1], (f + t) / 2 + 2], [l + 14, y[1], t], [(l + d) / 2, y[2], t + 3], [d - 14, y[0], t], [d, y[0], t - 12]], w);
    loft('braco', 'braco', [tri([372, 374, 368], 108, 164, 1348, 1390, 'Arm'), tri([398, 396, 396], 94, 175, 1346, 1405, 'Arm'), tri([426, 428, 424], 90, 177, 1348, 1409, 'Arm'), tri([458, 448, 430], 90, 174, 1360, 1403, 'Arm'), tri([476, 456, 434], 94, 164, 1368, 1392, 'Arm:.9 ForeArm:.1')]);
    // cotovelo
    const cot = (w, ...l) => l.map((q) => [...q, w]);
    rocha('braco', 'cotovelo', pontos([...cot('Arm:.55 ForeArm:.45', [103, 455, 1382], [126, 463, 1380], [100, 456, 1372], [126, 464, 1366]), ...cot('Arm:.45 ForeArm:.55', [90, 482, 1398], [113, 488, 1410], [128, 484, 1396], [80, 480, 1382], [130, 486, 1370]), ...cot('Arm:.3 ForeArm:.7', [83, 510, 1392], [106, 521, 1398], [128, 498, 1390], [82, 510, 1374], [106, 522, 1376], [130, 500, 1370])]));
    // ---------- antebraços: blocos maciços que alargam no meio, boca aberta no cotovelo e aba no pulso ----------
    const AB = 'ForeArm';
    loft('antebraco', 'antebraco', [
      anel([[82, 460, 1344], [92, 456, 1328], [108, 480, 1318], [140, 500, 1320], [148, 490, 1350], [126, 514, 1376], [98, 526, 1384], [82, 460, 1372]], AB),
      anel([[70, 455, 1345], [87, 447, 1322], [106, 474, 1308], [142, 496, 1312], [154, 484, 1350], [128, 508, 1386], [96, 524, 1396], [70, 454, 1378]], AB),
      anel([[56, 478, 1338], [73, 482, 1303], [108, 500, 1296], [150, 506, 1306], [160, 494, 1346], [130, 526, 1398], [88, 530, 1400], [54, 482, 1384]], AB),
      anel([[47, 510, 1328], [88, 523, 1288], [93, 524, 1288], [140, 530, 1300], [161, 528, 1340], [128, 546, 1396], [82, 546, 1396], [47, 512, 1378]], AB),
      anel([[52, 588, 1312], [78, 575, 1278], [94, 571, 1276], [134, 582, 1294], [138, 562, 1334], [112, 600, 1358], [76, 602, 1360], [54, 594, 1342]], AB),
      anel([[58, 596, 1312], [80, 583, 1286], [94, 578, 1284], [129, 588, 1298], [132, 574, 1332], [110, 606, 1350], [78, 608, 1352], [60, 600, 1338]], AB),
    ]);

    // ---------- coxas, joelhos, canelas ----------
    const COX = 'UpLeg', alto = 'UpLeg:.7 Hips:.3';
    loft('coxa', 'coxa', [
      anel([[214, 582, 1257], [236, 594, 1258], [244, 606, 1288], [244, 606, 1330], [232, 600, 1346], [206, 596, 1346], [188, 592, 1330], [188, 588, 1282]], alto),
      anel([[198, 622, 1243], [233, 612, 1246], [247, 630, 1274], [247, 632, 1326], [230, 630, 1352], [192, 628, 1352], [172, 624, 1328], [172, 620, 1268]], 'UpLeg:.9 Hips:.1'),
      anel([[182, 664, 1232], [226, 666, 1232], [250, 672, 1262], [250, 672, 1326], [234, 672, 1355], [186, 672, 1355], [163, 668, 1326], [163, 664, 1262]], COX),
      anel([[182, 688, 1235], [212, 690, 1235], [256, 700, 1268], [256, 700, 1326], [234, 704, 1351], [190, 704, 1351], [164, 694, 1326], [164, 692, 1264]], COX),
      anel([[184, 703, 1246], [212, 706, 1246], [238, 738, 1288], [247, 726, 1318], [226, 712, 1342], [196, 712, 1342], [171, 724, 1316], [170, 722, 1284]], 'UpLeg:.95 Leg:.05'),
      anel([[188, 700, 1258], [212, 702, 1258], [230, 726, 1292], [232, 724, 1314], [222, 706, 1330], [198, 706, 1330], [178, 716, 1312], [178, 714, 1286]], COX),
    ]);
    const JOE = 'UpLeg:.5 Leg:.5';
    const joe = (w, ...l) => l.map((q) => [...q, w]);
    rocha('canela', 'joelho', pontos([...joe('UpLeg:.6 Leg:.4', [184, 712, 1252], [212, 717, 1252], [214, 720, 1266], [184, 716, 1268]), ...joe('UpLeg:.5 Leg:.5', [168, 742, 1246], [203, 751, 1241], [208, 730, 1246], [222, 750, 1270], [212, 748, 1290], [178, 744, 1290], [166, 740, 1268]), ...joe('UpLeg:.3 Leg:.7', [174, 781, 1262], [202, 787, 1262], [208, 782, 1276], [204, 784, 1284], [178, 780, 1284])]));
    loft('canela', 'canela', [
      anel([[182, 796, 1282], [206, 802, 1284], [234, 768, 1306], [236, 764, 1340], [222, 770, 1358], [196, 768, 1358], [174, 754, 1342], [170, 758, 1314]], 'Leg'),
      anel([[174, 786, 1270], [205, 796, 1272], [241, 759, 1302], [244, 757, 1344], [225, 761, 1368], [195, 758, 1368], [168, 746, 1348], [164, 750, 1310]], 'Leg'),
      anel([[171, 800, 1270], [206, 804, 1272], [250, 800, 1304], [255, 811, 1350], [213, 803, 1384], [174, 811, 1383], [149, 790, 1354], [149, 790, 1304]], 'Leg'),
      anel([[163, 846, 1283], [210, 838, 1285], [231, 854, 1308], [231, 856, 1352], [204, 834, 1378], [172, 846, 1374], [154, 850, 1352], [154, 850, 1308]], 'Leg'),
      anel([[156, 885, 1285], [195, 887, 1285], [231, 896, 1312], [231, 899, 1356], [218, 896, 1382], [172, 896, 1382], [142, 890, 1354], [142, 887, 1310]], 'Leg'),
      anel([[160, 892, 1292], [193, 894, 1292], [214, 913, 1318], [216, 914, 1354], [208, 902, 1374], [180, 902, 1374], [155, 912, 1350], [150, 898, 1314]], 'Leg'),
    ]);

    // ---------- equipamento: cinturão, tanga e placas do quadril ----------
    const antes = tris.length;
    const cinto = [[291, 1396, 514, 548], [246, 1394, 514, 548], [210, 1374, 515, 548], [194, 1336, 516, 548], [196, 1288, 518, 554], [222, 1246, 527, 566], [256, 1220, 546, 582]];
    placa('cinturao', 'faixa', P([cinto.map(([x, z, a]) => [x, a, z]), cinto.map(([x, z, a, b]) => [MEIO + (x - MEIO) * 1.02, (a + b) / 2, PERFIL + (z - PERFIL) * 1.02]), cinto.map(([x, z, , b]) => [x, b, z])]), { meio: true, w: 'Hips', esp: 0.05, bisel: 0.012 });
    placa('cinturao', 'faixa', P([[[291, 538, 1212], [265, 538, 1214]], [[291, 546, 1204], [262, 546, 1206]], [[291, 562, 1204], [255, 558, 1210]], [[291, 580, 1206], [266, 580, 1209]], [[291, 595, 1212], [276, 595, 1214]]]), { meio: true, w: 'Hips', esp: 0.1, bisel: 0.012 });
    placa('cinturao', 'faixa', D([[[0, 514, 1406], [27, 514, 1402]], [[0, 540, 1412], [37, 540, 1404]], [[0, 554, 1411], [30, 552, 1405]], [[0, 568, 1406], [4, 567, 1405]]]), { meio: true, w: 'Hips', esp: 0.08, bisel: 0.012 });
    pano();
    const frenteP = (p) => { const k = T.MathUtils.smoothstep(fy(585) - p.y, 0, 0.12); return new Map([[J.Hips, 1 - k], [J.PanoF, k]].filter(([, x]) => x > 0.001)); };
    const trasP = (p) => { const k = T.MathUtils.smoothstep(fy(560) - p.y, 0, 0.12); return new Map([[J.Hips, 1 - k], [J.PanoT, k]].filter(([, x]) => x > 0.001)); };
    placa('tanga', 'pano', P([[[291, 572, 1226], [270, 572, 1227], [251, 572, 1230]], [[291, 630, 1220], [270, 630, 1221], [252, 630, 1226]], [[291, 684, 1218], [273, 684, 1219], [254, 684, 1224]], [[291, 700, 1218], [273, 697, 1219], [262, 690, 1222]]]), { meio: true, w: frenteP, esp: 0.03, bisel: 0.006 });
    placa('tanga', 'pano', P([[[291, 580, 1220], [268, 580, 1221]], [[291, 640, 1213], [272, 640, 1214]], [[291, 703, 1211], [275, 703, 1212]], [[291, 713, 1211], [288, 712, 1211]]]), { meio: true, w: frenteP, esp: 0.02, bisel: 0.005 });
    placa('tanga', 'pano', D([[[0, 548, 1390], [40, 548, 1386], [84, 552, 1360]], [[0, 590, 1386], [48, 592, 1380], [86, 600, 1358]], [[0, 640, 1376], [48, 640, 1370], [62, 630, 1362]], [[0, 706, 1376], [24, 692, 1374], [40, 676, 1370]]]), { meio: true, w: trasP, esp: 0.03, bisel: 0.006 });
    placa('tanga', 'pano', D([[[0, 550, 1398], [36, 550, 1395], [47, 550, 1391]], [[0, 610, 1394], [38, 610, 1391], [48, 610, 1387]], [[0, 660, 1388], [38, 656, 1386], [48, 662, 1383]], [[0, 689, 1388], [20, 680, 1387], [30, 674, 1386]]]), { meio: true, w: trasP, esp: 0.03, bisel: 0.007 });
    placa('tanga', 'pano', D([[[0, 556, 1404], [45, 556, 1398]], [[0, 584, 1402], [46, 580, 1396]], [[0, 612, 1402], [45, 588, 1397]]]), { meio: true, w: trasP, esp: 0.03, bisel: 0.006 });
    pedra();
    const LADO = (a) => (p) => { const k = a * T.MathUtils.smoothstep(fy(560) - p.y, 0, 0.14); return new Map([[J.Hips, 1 - k], [J.LeftUpLeg, k]].filter(([, x]) => x > 0.001)); };
    placa('placas', 'placas', P([[[202, 598, 1250], [176, 600, 1268], [170, 602, 1315], [176, 602, 1348], [204, 602, 1366]], [[196, 622, 1248], [166, 632, 1268], [160, 632, 1315], [166, 632, 1348], [198, 624, 1366]], [[187, 641, 1250], [162, 657, 1270], [156, 656, 1315], [162, 658, 1346], [190, 643, 1364]]]), { w: LADO(0.75), esp: 0.05, bisel: 0.01, eixo: pz(1310) });
    placa('placas', 'placas', P([[[211, 571, 1246], [190, 556, 1266], [184, 554, 1315], [190, 555, 1350], [214, 572, 1370]], [[209, 590, 1242], [178, 582, 1264], [172, 582, 1315], [178, 582, 1352], [211, 590, 1374]], [[205, 607, 1244], [168, 612, 1266], [161, 613, 1315], [168, 613, 1350], [208, 608, 1372]]]), { w: LADO(0.6), esp: 0.05, bisel: 0.01, eixo: pz(1310) });
    equipamento = tris.splice(antes);
  });


  // ---------- pés: desenhados na pose T, apontados para a frente (u para fora, v para a ponta, altura do chão), em pixels ----------
  const F = onde('Foot'); F.x -= CX; const pe = (u, h, v) => V(F.x + u / ESC, h / ESC, F.z + v / ESC);
  const anelPe = (v, a, h0, h1, w, { u = 0, q = 0.62, sobe = 0 } = {}) => [[[-1, 0], [-1, q], [-0.72, 1], [0.72, 1], [1, q], [1, 0]].map(([x, y]) => pe(u + x * a, h0 + y * (h1 - h0), v + y * sobe)), w];
  argila();
  loft('pe', 'pe', [[-30, 26, 4, 56], [-10, 31, 3, 74], [20, 32, 3, 74], [48, 30, 4, 46]].map(([v, a, b, c]) => anelPe(v, a, b, c, v > 30 ? 'Foot:.7 ToeBase:.3' : 'Foot')));
  loft('pe', 'pe', [oct(MEIO, CHAO - 90, PERFIL, 28, 28, 'Leg:.8 Foot:.2'), oct(MEIO, CHAO - 66, PERFIL, 31, 32, 'Foot:.7 Leg:.3'), oct(MEIO, CHAO - 46, PERFIL, 30, 32, 'Foot')].map(([l, w]) => [l.map((p) => V(p.x + F.x, p.y, p.z + F.z)), w]));
  pedra();
  loft('pe', 'pe', [anelPe(-52, 29, 6, 46, 'Foot', { sobe: 4 }), anelPe(-46, 36, 1, 56, 'Foot', { sobe: 6 }), anelPe(-22, 38, 0, 58, 'Foot', { sobe: 4 }), anelPe(-12, 34, 3, 50, 'Foot', { sobe: -4 })]); // calcanhar
  loft('pe', 'pe', [anelPe(14, 30, 28, 74, 'Foot', { q: 0.5, sobe: 4 }), anelPe(22, 36, 25, 78, 'Foot', { q: 0.5, sobe: 6 }), anelPe(52, 38, 24, 58, 'Foot', { q: 0.5, sobe: 4 }), anelPe(60, 34, 24, 48, 'Foot:.8 ToeBase:.2', { q: 0.5 })]); // peito do pé
  loft('pe', 'pe', [anelPe(46, 36, 3, 40, 'Foot:.4 ToeBase:.6'), anelPe(54, 43, 0, 47, 'Foot:.3 ToeBase:.7'), anelPe(86, 43, 0, 40, 'ToeBase'), anelPe(108, 39, 0, 29, 'ToeBase', { q: 0.8 }), anelPe(114, 33, 3, 21, 'ToeBase', { q: 0.8 })]); // biqueira

  // ---------- mãos: desenhadas com o punho fechado, como na folha; `abre` leva cada ponto para a mão aberta da pose T ----------
  const fechada = matrizesPunho({ J, onde, MAO, CX, troca }), maos = criarPose(fechada), H = onde('Hand'); H.x -= CX; estado.folha = maos.abre;
  const u = (a, b, c) => V(H.x + a / ESC, H.y + b / ESC, H.z + c / ESC), s = (x, y, p, w) => Object.assign(naMao(x, y, p).add(H), { w });
  /** Anel em torno da mão: contorno [para o polegar, para as costas] na altura a (número ou função do lado). */
  const aro = (a, l, w = 'Hand', k = 1) => [l.map(([c, b]) => u(typeof a === 'function' ? a(c) : a, b * k, c * k)), w];
  argila();
  const punhoA = [[32, 10], [20, 18], [-24, 18], [-38, 8], [-36, -8], [-22, -16], [18, -16], [32, -8]];
  loft('mao', 'mao', [aro(-14, punhoA, 'Hand:.6 ForeArm:.4', 0.9), aro(2, punhoA), aro(14, punhoA)]);
  const frenteA = [[36, 13], [37.5, 2], [33, -11], [8, -13], [6, 13]];
  loft('mao', 'mao', [aro(0, frenteA, 'Hand', 0.9), aro(8, frenteA), aro(48, frenteA), aro(62, frenteA, 'Hand', 0.9)]);
  pedra();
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
  const antesC = tris.length, borda = [[-1.08, 0], [-0.5, 0.86], [0.55, 0.9], [1.05, 0.25], [1.05, -0.25], [0.55, -0.9], [-0.5, -0.86]];
  for (const [a, c, r] of [[60, 28, 0.94], [64.5, -1.5, 0.96], [68, -29, 0.92]]) {
    const anel = (h, k, d = 0) => [borda.map(([x, z]) => { const q = (x * k + d) * 13.5 * r; return u(a + 0.57 * h + 0.82 * q, 19.5 + 0.82 * h - 0.57 * q, c + z * k * 12.4 * r); }), 'Hand'];
    loft('cravos', 'cravos', [anel(-10, 0.85), anel(1, 1), anel(5, 0.88), anel(15 * r, 0.1, 0.12)]);
  }
  const cravos = tris.splice(antesC); estado.folha = null;

  // o traço usa os blocos inteiros, antes de sumirem as faces escondidas, na pose em que foram desenhados
  const inteiros = [...tris, ...equipamento, ...cravos].map((t) => Object.assign([...t], { vol: t.vol, zona: t.zona, peca: t.peca })), naFolha = criarPose(new Map(Object.entries(M).map(([j, m]) => [+j, fechada.has(+j) ? m.clone().multiply(fechada.get(+j)) : m])));
  naFolha.marca(inteiros); const BRACO = /^(mao|antebraco|cravos)/;
  const tracos = tracar(inteiros, { junto: (a, b) => BRACO.test(a.peca) === BRACO.test(b.peca) || /^braco/.test(a.peca + b.peca) || /^braco/.test(b.peca), slot: (t) => (/^(cinturao|tanga|placas|cravos)$/.test(t.peca) ? t.peca : null), largura: (a) => (a.peca === 'cabeca' ? 0.55 : 1), abreDir: naFolha.abreDir });
  esconder(tris);
  const corpo = tris.length; tris.push(...equipamento, ...cravos); maos.marca(tris, (t) => /^mao/.test(t.peca)); facetar(tris, 19); sombrear(tris);
  pincelar(tris, naFolha);
  for (const t of tris) if (t[0].f) t.forEach((v) => { v.nt = maos.abreDir(t.nf, v.w); });
  return { corpo: tris.slice(0, corpo), equipamento: tris.slice(corpo), tracos };
}
