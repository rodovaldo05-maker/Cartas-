// Variante VANGUARDA (Defesa / Metal): armadura de aço em camadas com molduras de bronze e um escudo fundido ao antebraço esquerdo.
// Traçado sobre a folha de quatro vistas. As peças são desenhadas na pose da folha e levadas para a pose T do esqueleto.
// Coordenadas em pixels da folha com 2000 px de largura: [d, y, p]. d = distância até o eixo do corpo (lida nas costas), y = altura, p = x no perfil esquerdo (no direito, p = 3072 − x).
// O corpo é simétrico e só o lado esquerdo é descrito; o escudo é a única peça sem par.
import * as T from 'three';
import { V, quadro, ajustarMaos, criarKit, criarPose, esconder, facetar, matrizesPunho, pincelar, sombrear, tracar } from './kit-blocos.mjs';
const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);

const ESC = 306, PERFIL = 1350, CHAO = 1008, CX = 0.01; // px por metro, z = 0 no perfil, solas
const fy = (y) => (CHAO - 500) * 0.985 / ESC + (500 - y) * (y > 500 ? 0.985 : 1) / ESC, pz = (p) => (PERFIL - p) / ESC; // a folha tem um pouco de perspectiva: as pernas saem 1,5% maiores
const dx = ([d, y, p]) => V(d / ESC, fy(y), pz(p));

// ---------- esqueleto: juntas na pose da folha ----------
const JUNTAS = {
  Hips: [0, 548, 1346], Spine: [0, 505, 1348], Spine1: [0, 455, 1352], Spine2: [0, 395, 1360], Neck: [0, 300, 1354], Head: [0, 262, 1346], HeadTop_End: [0, 170, 1346],
  Shoulder: [36, 318, 1362], Arm: [136, 334, 1374], ForeArm: [151, 440, 1398], Hand: [170, 562, 1351],
  UpLeg: [58, 578, 1348], Leg: [85, 741, 1364], Foot: [103, 926, 1388],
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
  Arm: giroBraco(entre('Arm', 'ForeArm'), 6), ForeArm: giroBraco(entre('ForeArm', 'Hand'), 12), Hand: giroBraco(V(0.03, -1, 0.16), 12),
  UpLeg: giroPerna(entre('UpLeg', 'Leg'), 8), Leg: giroPerna(entre('Leg', 'Foot'), 12), Foot: giroPerna(V(0, -1, 0), 20),
};
const L = { braco: entre('Arm', 'ForeArm').length(), ante: entre('ForeArm', 'Hand').length(), coxa: entre('UpLeg', 'Leg').length(), canela: entre('Leg', 'Foot').length() };
const ERGUE = L.coxa + L.canela - (S.UpLeg.y - S.Foot.y); // com as pernas retas o corpo fica um pouco mais alto que na folha
/** Juntas na pose T. */
const TP = Object.fromEntries(Object.entries(S).map(([n, p]) => [n, p.clone().add(V(0, ERGUE, 0))]));
TP.ForeArm = TP.Arm.clone().add(V(L.braco, 0, 0)); TP.Hand = TP.ForeArm.clone().add(V(L.ante, 0, 0));
TP.Leg = TP.UpLeg.clone().add(V(0, -L.coxa, 0)); TP.Foot = TP.Leg.clone().add(V(0, -L.canela, 0));
TP.ToeBase = TP.Foot.clone().add(V(0, 0.02 - TP.Foot.y, 0.22)); TP.Toe_End = TP.ToeBase.clone().add(V(0, 0, 0.17));

/** Pose da folha para o jogo: rotação de cada osso em relação ao pai, nos eixos do personagem. */
export const POSE = (() => {
  const p = Object.fromEntries(['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'LeftShoulder', 'RightShoulder', 'LeftToeBase', 'RightToeBase'].map((n) => [n, [0, 0, 0, 1]])), rel = (pai, n) => (pai ? GIRO[pai].clone().invert() : new T.Quaternion()).multiply(GIRO[n]);
  for (const [n, pai] of [['Arm'], ['ForeArm', 'Arm'], ['Hand', 'ForeArm'], ['UpLeg'], ['Leg', 'UpLeg'], ['Foot', 'Leg']]) { const q = rel(pai, n); p['Left' + n] = q.toArray(); p['Right' + n] = [q.x, -q.y, -q.z, q.w]; }
  return p;
})();

// ---------- punhos de ferro, desenhados já fechados. Eixos da mão, em pixels: a do pulso para os nós, b para as costas da mão, c para o polegar ----------
/** Eixo do dedo no punho fechado, [a, b]: nó, primeira dobra, segunda dobra, ponta. */
const DEDO = [[45, 15], [62, 0], [48, -19], [36, -11]], falange = [0, 1, 2].map((i) => [DEDO[i + 1][0] - DEDO[i][0], DEDO[i][1] - DEDO[i + 1][1]]), rumo = falange.map(([x, y]) => (Math.atan2(y, x) / GRAU + 360) % 360), dobras = rumo.map((a, i) => a - (rumo[i - 1] || 0));
export const MAO = {
  no: DEDO[0][0] / ESC, passo: 15.2 / ESC, falanges: falange.map(([x, y]) => Math.hypot(x, y) / ESC),
  dedos: [['Index', 1.42, 1.0], ['Middle', 0.44, 1.05], ['Ring', -0.54, 1.02], ['Pinky', -1.5, 0.93]].map(([n, k, t]) => [n, k, t, dobras, DEDO[0][1] / ESC]),
  polegar: [[13, 2, 22], [28, -4, 33], [42, -14, 32], [50, -26, 23]].map((q) => q.map((v) => v / ESC)), aberto: [0.62, -0.28, 0.73], giros: {},
};

/** Põe as juntas do esqueleto Mixamo nas proporções da Vanguarda. As rotações da animação não mudam. */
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

// ---------- escudo: contorno lido no perfil esquerdo, em que ele aparece de frente [p, y] ----------
/** Moldura: cada ponto de fora com o ponto de dentro. */
const BORDA = [[[1333, 378], [1336, 399]], [[1345, 380], [1345, 404]], [[1358, 383], [1353, 418]], [[1412, 395], [1402, 432]], [[1426, 399], [1416, 418]], [[1439, 402], [1425, 423]], [[1481, 495], [1459, 496]], [[1458, 570], [1440, 560]], [[1437, 584], [1420, 572]],
  [[1386, 712], [1372, 700]], [[1322, 768], [1313, 751]], [[1309, 777], [1311, 727]], [[1282, 774], [1287, 721]], [[1257, 768], [1276, 739]], [[1221, 668], [1250, 668]], [[1241, 537], [1270, 533]], [[1230, 511], [1260, 512]], [[1245, 437], [1269, 447]]];
/** Losango de bronze no meio, e a que ponto dele cada canto do campo se liga (os vincos do campo). */
const BOSSA = [[1345, 458], [1389, 470], [1406, 507], [1370, 590], [1327, 612], [1301, 570], [1308, 481]], BICO = [1349, 523];
const LIGA = [0, 0, 0, 1, 1, 1, 2, 2.45, 2.45, 3, 4, 4, 4, 5, 5, 5.6, 6, 6];

export function corpoVanguarda({ J, CX, onde, troca }) {
  const { tris, estado, coluna, OITO, unico, loft, volume, placa, moldura, rocha } = criarKit({ J, CX, troca, COLUNA: [[fy(540), 'Hips'], [fy(496), 'Spine'], [fy(448), 'Spine1'], [fy(392), 'Spine2'], [9, 'Spine2']] });

  // da pose da folha para a pose T: inverso da mistura das matrizes dos ossos
  const matriz = (n, lado) => {
    const base = n.replace(/^(Left|Right)/, ''), pai = GIRO[base] ? base : /^Hand/.test(base) ? 'Hand' : /^Toe/.test(base) ? 'Foot' : null; if (!pai) return new T.Matrix4().makeTranslation(0, -ERGUE, 0);
    const g = GIRO[pai], q = lado < 0 ? new T.Quaternion(g.x, -g.y, -g.z, g.w) : g, m = (p) => V(lado * p.x + CX, p.y, p.z);
    return new T.Matrix4().makeTranslation(...m(S[pai]).toArray()).multiply(new T.Matrix4().makeRotationFromQuaternion(q)).multiply(new T.Matrix4().makeTranslation(...m(TP[pai]).negate().toArray()));
  };
  const M = new Map(Object.entries(J).map(([n, i]) => [i, matriz(n, n.startsWith('Right') ? -1 : 1)])), daFolha = criarPose(M).abre;

  // ---------- cores: a mistura de cada ponto é [bronze, ferro, tom (0,5 = neutro), desgaste] ----------
  /** Tom pela direção da face, como nas facetas pintadas da folha: claro para cima e para a frente, escuro para baixo. */
  const facetas = (k, luz = V(-0.2, 0.85, 0.45).normalize()) => (l) => l.map((t) => { const n = t[1].p.clone().sub(t[0].p).cross(t[2].p.clone().sub(t[0].p)).normalize(), x = k * n.dot(luz); return t.map((v) => ({ ...v, mix: v.mix.map((m, i) => (i === 2 ? T.MathUtils.clamp(m + x, 0.1, 0.72) : m)) })); });
  const ACO = (t = 0.5) => [0, 0, t, 0], BRONZE = (t = 0.5) => [1, 0, t, 0], FERRO = (t = 0.5) => [0, 1, t, 0];
  const cor = (m, zona = 'principal') => { estado.zona = zona; estado.mix = () => m; }, aco = (t) => cor(ACO(t)), bronze = (t) => cor(BRONZE(t)), ferro = (t) => cor(FERRO(t)), breu = () => cor(FERRO(0.2), 'junta');
  const FIO = ACO(0.62); // chanfro claro das placas
  const comP = (l, w) => l.map((k) => Object.assign(dx(k), { w: k[3] || w })), D = (rows) => rows.map((l) => l.map((k) => dx(k).toArray()));
  /** Anel oitavado em volta de [d, y, p], com meia largura a e meia profundidade b. */
  const oct = (d, y, p, a, b, w, c = 0.5) => [OITO(c).map(([u, v]) => dx([d + u * a, y, p - v * b])), w];
  /** Anel de um membro a partir de oito cantos: fora-frente, fora-trás, trás-fora, trás-dentro, dentro-trás, dentro-frente, frente-dentro, frente-fora. */
  const canto = (l, w) => [comP(l, w), w];
  const chapa = (peca, rows, op = {}) => placa(peca, op.tag || 'placa', D(rows), { esp: 0.05, bisel: 0.01, borda: FIO, ...op });
  /** Barra de seção retangular ao longo de um caminho. `lado(i)` diz para onde a barra é larga; `alto(i)`, para onde é grossa. */
  const barra = (peca, tag, pts, larg, gros, lado, alto, w, op) => loft(peca, tag, pts.map((k, i) => { const c = dx(k), u = lado(i).clone().normalize(), n = alto(i).clone().normalize(), a = larg / ESC, b = gros / ESC; return [[[-1, 0], [-0.72, 1], [0.72, 1], [1, 0], [1, -1], [-1, -1]].map(([x, y]) => c.clone().addScaledVector(u, x * a).addScaledVector(n, y * b)), k[3] || w]; }), op);
  /** Recuo de um contorno fechado para dentro do próprio plano. */
  const recuar = (P, N, k) => P.map((p, i) => { const n = P.length, a = p.clone().sub(P[(i + n - 1) % n]).normalize(), b = P[(i + 1) % n].clone().sub(p).normalize(), na = N[i].clone().cross(a).normalize(), nb = N[i].clone().cross(b).normalize(), m = na.clone().add(nb).normalize(); return p.clone().addScaledVector(m, k / Math.max(0.5, m.dot(na))); });
  /** Placa de aço com moldura de bronze. `fora`: contorno em volta; `crista`: para cada canto, o ponto do miolo a que ele se liga (repetir pontos cria os vincos). */
  const emoldurada = (peca, fora, crista, w, { larg = 9, esp = 16, alto = 3, fundo = 4, tom = 0.5, tomB = 0.5, miolo = [0, 0, 0], de = dx } = {}) => {
    const P = fora.map(de), C = crista.map(de), c = P.reduce((s, p) => s.add(p), V()).divideScalar(P.length), n = P.length, area = V(); P.forEach((p, i) => area.add(p.clone().sub(c).cross(P[(i + 1) % n].clone().sub(c)))); area.normalize();
    const N = P.map((p, i) => p.clone().sub(P[(i + n - 1) % n]).cross(P[(i + 1) % n].clone().sub(p)).normalize()).map((v) => (v.dot(area) < 0 ? v.negate() : v).multiplyScalar(0.35).add(area).normalize()), s = area.dot(c.clone().sub(dx(miolo)).setY(0)) < 0 ? -1 : 1, F = N.map((v) => v.clone().multiplyScalar(s));
    const Q = recuar(P, N, larg / ESC), at = (l, h, k = 0) => l.map((p, i) => p.clone().addScaledVector(F[i], h / ESC).lerp(c.clone().addScaledVector(area, 0), k)), quinas = [at(P, -esp), at(P, 0), at(P, alto).map((p, i) => p.lerp(at(Q, alto)[i], 0.32)), at(Q, alto * 0.6), at(Q, -esp * 0.8)];
    aco(tom); loft(peca, 'campo', [[at(Q, -esp * 0.9, 0), w], [at(P, -fundo).map((p, i) => p.lerp(at(Q, -fundo)[i], 0.6)), w], [C, w]]);
    bronze(tomB); moldura(peca, 'moldura', P.map((_, i) => quinas.map((q) => q[i])), w);
  };

  estado.folha = daFolha; estado.corta = facetas(0.1);
  // ---------- miolo de ferro: corpo contínuo por baixo das placas ----------
  breu();
  const sm = T.MathUtils.smoothstep, pescoco = (p) => { const k = sm(p.y, fy(312), fy(248)); return new Map([[J.Spine2, Math.max(0, 1 - 2 * k)], [J.Neck, 1 - Math.abs(2 * k - 1)], [J.Head, Math.max(0, 2 * k - 1)]].filter(([, x]) => x > 0.001)); };
  loft('tronco', 'pescoco', [oct(0, 322, 1352, 50, 50, pescoco), oct(0, 300, 1350, 42, 44, pescoco), oct(0, 276, 1347, 34, 38, pescoco), oct(0, 246, 1345, 30, 34, pescoco)], unico);
  const miolo = [[556, 66, 1284, 1410], [520, 66, 1288, 1404], [484, 66, 1290, 1404], [440, 70, 1292, 1408], [400, 82, 1282, 1434], [350, 84, 1276, 1448], [318, 76, 1296, 1440], [300, 56, 1310, 1420]];
  loft('tronco', 'tronco', miolo.map(([y, a, f, t]) => [OITO(0.5).map(([u, v]) => dx([u * a, y, (f + t) / 2 - v * (t - f) / 2])), coluna]), unico);
  // ponte do ombro: liga o peito ao braço por baixo da ombreira
  loft('tronco', 'ponte', [[74, 340, 1366, 34, 40, 'Spine2'], [104, 338, 1370, 36, 40, 'Spine2:.6 Shoulder:.4'], [128, 340, 1374, 32, 36, 'Shoulder:.4 Arm:.6']].map(([d, y, p, a, b, w]) => [OITO(0.5).map(([u, v]) => dx([d, y + u * a, p - v * b])), w]));
  loft('quadril', 'quadril', [oct(0, 540, 1346, 72, 62, 'Hips'), oct(0, 572, 1346, 74, 60, 'Hips'), oct(0, 600, 1346, 52, 48, 'Hips'), oct(0, 626, 1346, 20, 30, 'Hips')], unico);
  const VIR = 'Hips:.5 UpLeg:.5';
  loft('coxa', 'virilha', [oct(56, 566, 1346, 24, 46, VIR), oct(62, 596, 1344, 30, 48, 'UpLeg:.7 Hips:.3'), oct(66, 640, 1344, 34, 50, 'UpLeg')]);
  // cintura: gomos de ferro
  const gomo = (y0, y1, a0, a1, f0, f1, t0, t1, t) => { ferro(t); loft('tronco', 'gomo', [[y0, a0 - 7, f0 + 5, t0 - 5], [y0 + 4, a0, f0, t0], [y1 - 4, a1, f1, t1], [y1, a1 - 7, f1 + 5, t1 - 5]].map(([y, a, f, p]) => [OITO(0.52).map(([u, v]) => dx([u * a, y - 5 * Math.abs(u) + (v > 0.8 ? 6 : 0), (f + p) / 2 - v * (p - f) / 2])), coluna]), unico); };
  gomo(428, 470, 79, 80, 1294, 1292, 1410, 1408, 0.5); gomo(464, 496, 77, 75, 1293, 1292, 1406, 1404, 0.42); gomo(490, 520, 72, 70, 1292, 1290, 1402, 1402, 0.46);

  // ---------- elmo ----------
  const casco = (rows) => rows.map((l) => [[...l, ...l.slice(1, -1).reverse().map(([d, y, p]) => [-d, y, p])].map(dx), 'Head']);
  aco(0.42);
  loft('cabeca', 'elmo', casco([
    [[0, 174, 1335], [10, 174, 1336], [14, 175, 1341], [15, 175, 1347], [15, 175, 1353], [13, 176, 1360], [8, 176, 1363], [0, 176, 1364]],
    [[0, 180, 1317], [12, 181, 1319], [24, 182, 1327], [29, 181, 1340], [30, 181, 1352], [26, 182, 1366], [14, 182, 1376], [0, 182, 1378]],
    [[0, 193, 1308], [18, 193, 1311], [30, 192, 1324], [36.5, 192, 1335], [37.5, 192, 1354], [33, 193, 1374], [20, 194, 1385], [0, 194, 1388]],
    [[0, 210, 1303], [18, 210, 1306], [30, 210, 1322], [38.5, 210, 1336], [39.5, 210, 1355], [37, 212, 1377], [26, 213, 1389], [0, 213, 1392]],
    [[0, 232, 1302], [18, 232, 1305], [29, 231, 1321], [38, 231, 1335], [39, 231, 1355], [38, 230, 1377], [28, 226, 1388], [0, 224, 1391]],
    [[0, 256, 1303], [12, 256, 1305], [20, 252, 1314], [33, 245, 1328], [36.5, 241, 1350], [36.5, 238, 1374], [27, 230, 1385], [0, 227, 1388]],
    [[0, 264, 1302], [10, 263, 1304], [18, 256, 1312], [28, 247, 1328], [31, 243, 1350], [30, 240, 1371], [22, 233, 1380], [0, 230, 1383]],
  ]), unico);
  // calota: faixa de bronze de um lado ao outro da crista, e a crista azul por cima
  const arcoZ = (tag, pts, topo, base, gros) => loft('cabeca', tag, pts.map(([y, p], i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], t = dx([0, b[0], b[1]]).sub(dx([0, a[0], a[1]])).normalize(), n = X.clone().cross(t).normalize(), c = dx([0, y, p]); return [[[-topo, 0], [topo, 0], [base, -gros], [-base, -gros]].map(([x, h]) => c.clone().addScaledVector(X, x / ESC).addScaledVector(n, h / ESC)), 'Head']; }), unico);
  bronze(0.5); arcoZ('faixa', [[187.5, 1311], [184, 1315], [177.5, 1329], [174, 1350], [176.5, 1370], [185, 1385], [197, 1393], [209, 1396]], 20, 28, 12);
  aco(0.58); arcoZ('crista', [[199, 1289], [188, 1298], [176.5, 1313], [170.5, 1332], [169, 1350], [171, 1367], [180, 1385], [189, 1394], [195, 1397]], 13.5, 17, 11);
  // viseira de bronze: testa, miolo chato e lados que fogem até a orelha
  bronze(0.52); chapa('cabeca', [
    [[0, 197, 1296], [18, 188, 1308], [27, 187, 1318]], [[0, 209, 1288], [16.5, 209, 1290], [32.5, 196, 1323]], [[0, 216, 1287], [16, 216, 1289], [31.5, 209, 1318]], [[0, 232, 1286.5], [15, 232, 1288.5], [33, 217, 1323]],
    [[0, 248, 1289], [13.5, 248, 1291], [31, 231, 1319]], [[0, 262, 1292], [12.5, 262, 1294], [20, 243, 1307]], [[0, 270, 1295], [11, 270, 1297], [15.5, 266, 1304]],
  ], { meio: true, w: 'Head', esp: 0.035, bisel: 0.005, borda: BRONZE(0.6) });
  // mandíbula e queixo
  aco(0.44); rocha('cabeca', 'queixo', comP([[37.5, 234, 1344], [37, 243, 1322], [23, 242, 1308.5], [20, 262, 1303], [13, 271, 1299], [11, 279, 1304], [23, 268, 1317], [32, 254, 1333], [35, 243, 1347], [26, 240, 1340], [8, 262, 1312]], 'Head'));
  aco(0.56); rocha('cabeca', 'queixo', comP([[8.5, 267, 1295], [-8.5, 267, 1295], [11.5, 279, 1294], [-11.5, 279, 1294], [12.5, 282, 1298], [-12.5, 282, 1298], [12, 282, 1312], [-12, 282, 1312], [9, 267, 1308], [-9, 267, 1308]], 'Head'), 'Head', unico);
  // discos das orelhas e a haste que vai para a nuca
  aco(0.46); rocha('cabeca', 'haste', comP([[34, 218, 1366], [34, 236, 1370], [28, 211, 1392], [28, 228, 1393.5], [42, 219, 1366], [42, 235, 1370], [35, 211, 1392], [35, 227.5, 1393.5]], 'Head'));
  aco(0.5); volume('cabeca', 'orelha', [[34, 17], [42, 17], [43.5, 14.5], [43.6, 13.2]].map(([d, r]) => [dx([d, 223, 1353]), r / ESC, r / ESC, 'Head']), Z, Y, { perfil: OITO(0.42) });

  // ---------- gola e gorjal ----------
  aco(0.47); chapa('tronco', [
    [[0, 240, 1414], [28, 241.5, 1409], [49, 249, 1394], [58, 251, 1366], [56, 250, 1336], [46, 258, 1312]],
    [[0, 264, 1434], [32, 267, 1428], [61, 271, 1404], [70, 274, 1368], [64, 272, 1332], [50, 278, 1303]],
    [[0, 292, 1450], [32, 290, 1446], [70, 296, 1412], [78, 300, 1370], [68, 302, 1330], [50, 306, 1296]],
  ], { meio: true, w: 'Spine2', esp: 0.034, bisel: 0.01, oca: true, forro: FERRO(0.2), eixo: pz(1356) });
  bronze(0.5); chapa('tronco', [[[0, 303, 1281], [20, 296, 1287], [38, 290, 1299]], [[0, 309, 1276], [21, 303, 1282], [42, 298, 1295]], [[0, 334, 1270], [24, 324, 1277], [49, 313, 1288]]], { meio: true, w: 'Spine2', esp: 0.07, bisel: 0.008, borda: BRONZE(0.64) });
  // alças por cima dos ombros, presas por fivelas de bronze
  const alca = (l) => l.map(([y, p, a, b, h]) => [comP([[a, y + h * 0.3, p], [a + 3, y, p], [b - 3, y + 1, p], [b, y + h * 0.3, p], [b, y + h, p], [a, y + h, p]], 'Spine2:.8 Shoulder:.2'), 'Spine2:.8 Shoulder:.2']);
  aco(0.54); loft('tronco', 'alca', alca([[304, 1287, 54, 73, 18], [280, 1304, 55, 77, 22], [264, 1334, 58, 81, 26], [262, 1362, 60, 84, 28], [266, 1400, 58, 82, 28], [282, 1426, 56, 78, 24], [298, 1440, 55, 76, 14]]));
  bronze(0.52); rocha('tronco', 'fivela', comP([[53, 303, 1283], [72, 304, 1284], [53, 324, 1277], [70, 327, 1278], [54, 329, 1284], [71, 331, 1285], [53, 303, 1296], [73, 304, 1296], [54, 329, 1296], [72, 331, 1296]], 'Spine2'));
  rocha('tronco', 'fivela', comP([[54, 287, 1444], [77, 293, 1437], [54, 295, 1451], [78, 302, 1444], [54, 298, 1447], [78, 305, 1440], [55, 288, 1432], [77, 294, 1426], [55, 299, 1432], [78, 304, 1426]], 'Spine2'));

  // ---------- peitoral em duas placas, com a quina de baixo dobrada para dentro ----------
  const peito = (p) => { const k = T.MathUtils.clamp((Math.abs(p.x - CX) - 0.2) / 0.12, 0, 1) * 0.25; return new Map([[J.Spine2, 1 - k], [J.LeftShoulder, k]].filter(([, x]) => x > 0.001)); };
  aco(0.52); chapa('tronco', [
    [[3, 340, 1273], [9, 337, 1270], [44, 313, 1290], [84, 324, 1312]],
    [[3, 376, 1254], [12, 375, 1249], [52, 384, 1268], [93, 361, 1305]],
    [[3, 390, 1262], [13, 389, 1257], [57, 408, 1277], [99, 386, 1317]],
  ], { w: peito, esp: 0.12, bisel: 0.011 });
  aco(0.4); chapa('tronco', [[[88, 322, 1313], [90, 330, 1342]], [[97, 352, 1312], [98, 352, 1346]], [[100, 384, 1320], [98, 384, 1350]]], { w: peito, esp: 0.09, bisel: 0.006 }); // lado do peitoral
  aco(0.4); chapa('tronco', [[[0, 332, 1280], [6, 332, 1280]], [[0, 384, 1263], [6, 384, 1264]]], { meio: true, w: 'Spine2', esp: 0.05, bisel: 0.004, borda: null });
  bronze(0.5); chapa('tronco', [[[0, 388, 1262], [22, 396, 1266], [41, 405, 1277]], [[0, 394, 1254], [20, 401, 1258], [34, 408, 1270]], [[0, 425, 1254], [16, 425, 1257], [26, 424, 1268]], [[0, 434, 1261], [19, 434, 1264], [29, 432, 1274]]], { meio: true, w: 'Spine2', esp: 0.08, bisel: 0.009, borda: BRONZE(0.42) });
  // costelas: uma placa que dá a volta do peito à coluna
  aco(0.45); chapa('tronco', [
    [[40, 404, 1273], [70, 400, 1284], [96, 388, 1316], [99, 384, 1370], [88, 374, 1424], [38, 394, 1452]],
    [[42, 414, 1274], [80, 416, 1289], [104, 408, 1324], [104, 404, 1374], [98, 404, 1414], [31, 408, 1447]],
    [[51, 430, 1281], [75, 440, 1291], [93, 448, 1324], [92, 448, 1372], [82, 448, 1405], [53, 432, 1431]],
  ], { esp: 0.06, bisel: 0.01, borda: ACO(0.54) });
  bronze(0.5); for (const l of [[[88, 409, 1295], [83, 407, 1290], [66, 432, 1281], [71, 436, 1284]], [[86, 409, 1424], [81, 408, 1429], [64, 434, 1427], [68, 437, 1423]]]) rocha('tronco', 'filete', comP(l.flatMap(([d, y, p]) => [[d, y, p + (p < 1350 ? -0.5 : 1)], [d - 4, y, p + (p < 1350 ? 10 : -10)]]), coluna));
  rocha('tronco', 'filete', comP([[90, 398, 1296], [95, 404, 1300], [89, 411, 1294], [84, 405, 1289], [86, 400, 1312], [88, 408, 1312]], coluna));

  // ---------- abdômen: camadas em V ----------
  aco(0.5); chapa('tronco', [[[26, 434, 1273], [47, 422, 1286]], [[32, 453, 1271], [51, 449, 1287]]], { esp: 0.05, bisel: 0.007 });
  chapa('tronco', [[[0, 440, 1267], [23, 440, 1270], [46, 457, 1292]], [[0, 446, 1262], [21, 446, 1265], [44, 463, 1289]], [[0, 468, 1262], [18, 468, 1265], [38, 482, 1286]], [[0, 473, 1266], [17, 473, 1269], [35, 488, 1287]]], { meio: true, esp: 0.06, bisel: 0.008 });
  aco(0.48); chapa('tronco', [[[0, 475, 1270], [18, 475, 1273], [31, 487, 1287], [41, 492, 1294]], [[0, 481, 1265], [17, 481, 1268], [32, 494, 1284], [41, 498, 1293]], [[0, 504, 1265], [16, 504, 1268], [33, 505, 1282], [40, 507, 1290]], [[0, 510, 1269], [16, 510, 1272], [33, 510, 1284], [39, 511, 1290]]], { meio: true, esp: 0.05, bisel: 0.008 });

  // ---------- costas: hexágono da nuca, coluna, escápulas e a peça de bronze ----------
  aco(0.54); chapa('tronco', [[[0, 265, 1438], [16, 265, 1437], [18, 266, 1436]], [[0, 279, 1449], [14, 279, 1447], [27, 281, 1437]], [[0, 293, 1456], [13, 293, 1455], [15, 292, 1453]]], { meio: true, w: 'Spine2', esp: 0.05, bisel: 0.007 });
  aco(0.45); chapa('tronco', [[[0, 294, 1452], [16, 294, 1451], [31, 284, 1440]], [[0, 306, 1461], [17, 306, 1459], [28, 313, 1452]], [[0, 355, 1464], [17, 355, 1462], [26, 358, 1454]], [[0, 365, 1460], [18, 365, 1458], [25, 363, 1452]]], { meio: true, w: 'Spine2', esp: 0.06, bisel: 0.006 });
  aco(0.56); chapa('tronco', [[[0, 309, 1465], [13, 309, 1464]], [[0, 354, 1468], [12, 354, 1467]]], { meio: true, w: 'Spine2', esp: 0.04, bisel: 0.007 });
  aco(0.52); chapa('tronco', [
    [[44, 302, 1449], [56, 293, 1445], [78, 300, 1426]], [[32, 315, 1457], [54, 322, 1453], [82, 330, 1434]],
    [[29, 361, 1460], [50, 378, 1455], [80, 352, 1434]], [[28, 367, 1456], [50, 395, 1449], [88, 375, 1422]],
  ], { w: peito, esp: 0.1, bisel: 0.01 });
  bronze(0.52); rocha('tronco', 'filete', comP([[64, 304, 1444], [71, 303, 1441], [74, 312, 1444], [67, 314, 1448], [66, 306, 1430], [72, 311, 1430]], 'Spine2'));
  bronze(0.47); chapa('tronco', [[[0, 366, 1458], [15, 366, 1457], [18, 368, 1454]], [[0, 374, 1464], [13, 374, 1463], [28, 379, 1452]], [[0, 394, 1464], [12, 394, 1463], [38, 388, 1444]]], { meio: true, w: coluna, esp: 0.07, bisel: 0.007, borda: BRONZE(0.58) });
  bronze(0.42); chapa('tronco', [[[0, 397, 1461], [13, 397, 1460], [38, 391, 1443]], [[0, 413, 1458], [11, 413, 1457], [29, 407, 1443]], [[0, 420, 1451], [13, 420, 1450], [24, 412, 1443]]], { meio: true, w: coluna, esp: 0.07, bisel: 0.007, borda: BRONZE(0.5) });
  const vertebra = (t, ...l) => { aco(t); chapa('tronco', l, { meio: true, w: coluna, esp: 0.055, bisel: 0.007 }); };
  const escama = (t, ...l) => { aco(t); chapa('tronco', l, { w: coluna, esp: 0.045, bisel: 0.007 }); };
  escama(0.47, [[17, 419, 1443], [37, 412, 1435]], [[24, 436, 1437], [52, 431, 1422]], [[30, 445, 1429], [46, 449, 1418]]);
  escama(0.5, [[25, 448, 1429], [42, 453, 1420]], [[27, 459, 1428], [44, 466, 1415]], [[21, 467, 1428], [31, 482, 1415]]);
  escama(0.47, [[24, 471, 1427], [31, 485, 1417]], [[22, 488, 1426], [38, 490, 1413]], [[22, 502, 1424], [37, 502, 1412]]);
  vertebra(0.52, [[0, 419, 1447], [14, 419, 1446], [15, 420, 1444]], [[0, 435, 1443], [13, 435, 1442], [23, 437, 1437]], [[0, 446, 1437], [12, 446, 1436], [14, 445, 1434]]);
  vertebra(0.52, [[0, 449, 1438], [12, 449, 1437], [14, 450, 1435]], [[0, 460, 1436], [13, 460, 1435], [25, 459, 1429]], [[0, 471, 1431], [12, 471, 1430], [14, 470, 1428]]);
  vertebra(0.52, [[0, 474, 1432], [12, 474, 1431], [14, 475, 1429]], [[0, 487, 1430], [13, 487, 1429], [23, 488, 1424]], [[0, 501, 1427], [14, 501, 1426], [20, 501, 1423]]);

  // ---------- quadril: placas da frente e de trás ----------
  aco(0.5); chapa('quadril', [[[0, 546, 1271], [20, 546, 1273], [33, 554, 1282]], [[0, 568, 1267], [15, 568, 1269], [33, 564, 1282]], [[0, 600, 1276], [13, 600, 1278], [23, 596, 1289]], [[0, 615, 1288], [11, 614, 1290], [14, 609, 1295]]], { meio: true, w: 'Hips', esp: 0.07, bisel: 0.009 });
  aco(0.52); chapa('quadril', [[[0, 531, 1417], [36, 531, 1414], [50, 534, 1404]], [[0, 563, 1428], [22, 563, 1426], [60, 551, 1400]], [[0, 580, 1424], [26, 580, 1421], [48, 577, 1400]], [[0, 599, 1408], [30, 599, 1404], [37, 594, 1398]]], { meio: true, w: 'Hips', esp: 0.09, bisel: 0.011 });
  ferro(0.44); for (const l of [[[34, 548, 1286], [58, 530, 1290], [66, 552, 1296], [40, 566, 1288], [44, 556, 1310], [62, 540, 1310]], [[40, 570, 1288], [66, 556, 1294], [72, 574, 1300], [46, 586, 1292], [48, 580, 1314], [66, 566, 1314]]]) rocha('quadril', 'gomo', comP(l, 'Hips:.7 UpLeg:.3')); // gomos da virilha

  // ---------- braço ----------
  breu();
  loft('braco', 'miolo', [oct(140, 356, 1378, 26, 30, 'Arm'), oct(146, 400, 1390, 26, 30, 'Arm'), oct(150, 430, 1397, 24, 28, 'Arm:.65 ForeArm:.35'), oct(153, 452, 1396, 24, 28, 'Arm:.35 ForeArm:.65'), oct(156, 480, 1388, 26, 28, 'ForeArm')]);
  const dobra = (d, y, p, a, b, h, w, t) => { ferro(t); loft('braco', 'gomo', [[-1, 0.86], [-0.5, 1], [0.5, 1], [1, 0.86]].map(([h1, k]) => [OITO(0.5).map(([u, v]) => dx([d + u * a * k, y + h1 * h + 4 - 7 * Math.abs(u), p - v * b * k])), w])); };
  dobra(146, 430, 1393, 23, 29, 13, 'Arm:.65 ForeArm:.35', 0.46); dobra(150, 453, 1394, 25, 30, 13, 'Arm:.3 ForeArm:.7', 0.42);
  aco(0.48); loft('braco', 'braco', [
    canto([[166, 362, 1362], [166, 362, 1410], [154, 362, 1430], [128, 366, 1430], [116, 370, 1410], [116, 372, 1362], [126, 372, 1346], [154, 370, 1346]], 'Arm'),
    canto([[175, 390, 1362], [176, 390, 1416], [160, 394, 1438], [124, 396, 1438], [111, 400, 1416], [110, 402, 1362], [118, 402, 1346], [156, 396, 1346]], 'Arm'),
    canto([[176, 414, 1362], [174, 421, 1414], [158, 402, 1434], [130, 408, 1434], [121, 434, 1412], [118, 434, 1362], [122, 416, 1347], [154, 410, 1347]], 'Arm'),
    canto([[168, 427, 1368], [166, 433, 1408], [156, 412, 1424], [134, 418, 1424], [130, 449, 1408], [127, 449, 1368], [127, 432, 1359], [149, 426, 1359]], 'Arm'),
  ]);
  ferro(0.52); chapa('braco', [[[173, 380, 1408], [173, 380, 1384]], [[180, 396, 1406], [180, 396, 1388]], [[178, 414, 1420], [178, 414, 1370]], [[176, 430, 1420], [178, 430, 1368]]], { w: 'Arm', esp: 0.03, bisel: 0.005, borda: null, eixo: pz(1390) });
  aco(0.52); rocha('braco', 'cotovelo', [...comP([[131, 436, 1420], [157, 427, 1422], [172, 446, 1420], [142, 440, 1437], [163, 433, 1437], [171, 457, 1440], [151, 464, 1447], [136, 440, 1408], [166, 440, 1408]], 'Arm:.5 ForeArm:.5'), ...comP([[173, 474, 1420], [168, 489, 1418], [148, 491, 1420], [128, 466, 1420], [168, 483, 1432], [150, 485, 1435], [154, 486, 1408], [132, 464, 1408]], 'Arm:.3 ForeArm:.7')]);

  // ---------- antebraço: bloco azul, manga de ferro e punho de bronze ----------
  const AB = 'ForeArm';
  aco(0.5); loft('antebraco', 'antebraco', [
    canto([[178, 466, 1366], [178, 466, 1400], [164, 486, 1414], [130, 474, 1414], [116, 468, 1398], [114, 467, 1360], [127, 466, 1346], [158, 468, 1346]], AB),
    canto([[184, 480, 1362], [184, 480, 1402], [166, 494, 1418], [128, 480, 1418], [111, 478, 1398], [109, 477, 1356], [125, 475, 1340], [160, 476, 1340]], AB),
    canto([[184, 506, 1356], [184, 512, 1392], [168, 516, 1406], [136, 522, 1406], [120, 521, 1390], [117, 519, 1352], [130, 511, 1335], [162, 500, 1335]], AB),
    canto([[178, 508, 1358], [178, 514, 1388], [164, 518, 1398], [140, 524, 1398], [128, 523, 1388], [126, 521, 1356], [135, 513, 1344], [158, 502, 1344]], AB),
  ]);
  ferro(0.5); loft('antebraco', 'manga', [oct(156, 500, 1372, 27, 30, AB), oct(160, 516, 1366, 28, 30, AB), oct(167, 538, 1358, 27, 28, AB), oct(169, 556, 1353, 24, 26, AB)]);
  bronze(0.5); loft('antebraco', 'punho', [oct(169, 547, 1354, 24, 26, AB, 0.45), oct(169, 550, 1354, 27, 29, AB, 0.45), oct(170, 566, 1351, 26, 28, AB, 0.45), oct(170, 570, 1350, 22, 24, 'ForeArm:.8 Hand:.2', 0.45)]);
  breu(); loft('antebraco', 'pulso', [oct(170, 560, 1352, 21, 23, 'ForeArm:.8 Hand:.2'), oct(170, 574, 1348, 21, 23, 'ForeArm:.3 Hand:.7'), oct(171, 584, 1346, 19, 21, 'Hand')]);
  // placa comprida por fora do antebraço
  const FORA = [[193, 439, 1412], [189, 434, 1366], [180, 462, 1338], [181, 505, 1334], [190, 547, 1326], [197, 560, 1331], [204, 573, 1367], [203, 566, 1385], [194, 526, 1401], [188, 508, 1421], [184, 484, 1428]], a1 = [210, 455, 1405], a2 = [208, 448, 1369], a3 = [217, 482, 1358], a4 = [217, 491, 1392], a5 = [215, 541, 1339], a6 = [216, 558, 1369];
  emoldurada('antebraco', FORA, [a1, a2, a3, a3, a5, a5, a6, a6, a4, a4, a1], AB, { larg: 10.5, esp: 17, alto: 2, fundo: 3, tom: 0.56, miolo: [160, 0, 1366] });

  // ---------- ombreiras: cúpula azul em camadas ----------
  const OMB = 'Arm:.7 Shoulder:.3', cupula = (l, w = OMB) => [comP(l, w), w];
  aco(0.42); loft('braco', 'lamela', [
    canto([[178, 344, 1348], [178, 344, 1414], [168, 344, 1432], [126, 348, 1432], [118, 350, 1410], [118, 350, 1352], [126, 350, 1334], [168, 346, 1334]], 'Arm:.85 Shoulder:.15'),
    canto([[184, 366, 1346], [184, 364, 1416], [170, 368, 1434], [134, 372, 1434], [122, 368, 1414], [122, 368, 1350], [132, 374, 1332], [172, 370, 1332]], 'Arm:.85 Shoulder:.15'),
    canto([[182, 383, 1352], [181, 384, 1410], [168, 390, 1424], [152, 392, 1424], [128, 378, 1408], [128, 380, 1354], [146, 394, 1340], [166, 389, 1340]], 'Arm:.85 Shoulder:.15'),
  ]);
  aco(0.51); loft('braco', 'ombro', [
    cupula([[96, 340, 1330], [96, 312, 1326], [98, 280, 1344], [100, 268, 1360], [100, 268, 1396], [98, 280, 1414], [96, 312, 1430], [96, 340, 1430]]),
    cupula([[106, 348, 1319], [106, 312, 1318], [108, 273, 1337], [112, 257, 1356], [112, 257, 1402], [108, 273, 1424], [106, 312, 1439], [106, 348, 1439]]),
    cupula([[146, 366, 1318], [147, 316, 1321], [146, 286, 1337], [146, 272, 1350], [146, 271, 1405], [146, 285, 1420], [147, 315, 1436], [146, 364, 1440]]),
    cupula([[189, 350, 1343], [186, 318, 1344], [181, 298, 1345], [180, 292, 1350], [180, 291, 1410], [181, 296, 1415], [186, 316, 1416], [189, 348, 1418]]),
  ]);
  // disco de aço no meio dos parafusos
  for (const [p, s] of [[1301, 1], [1457, -1]]) volume('braco', 'parafuso', [[14, 15.4], [-1.2, 15.2], [-1.8, 14]].map(([h, r]) => [dx([104, 329, p + s * h]), r / ESC, r / ESC, OMB]), X, Y, { perfil: [[0, 1], [-0.88, 0.5], [-0.88, -0.5], [0, -1], [0.88, -0.5], [0.88, 0.5]] });

  // ---------- coxa: blocos largos, abertos sobre o joelho ----------
  const COX = 'UpLeg', alto = 'UpLeg:.8 Hips:.2';
  aco(0.5); loft('coxa', 'coxa', [
    canto([[98, 584, 1316], [100, 584, 1376], [88, 596, 1400], [44, 612, 1400], [32, 620, 1376], [30, 612, 1316], [38, 588, 1296], [76, 582, 1296]], alto),
    canto([[100, 612, 1316], [102, 612, 1380], [90, 622, 1408], [38, 630, 1408], [14, 640, 1380], [12, 636, 1314], [36, 612, 1289], [80, 606, 1289]], 'UpLeg:.95 Hips:.05'),
    canto([[114, 654, 1312], [116, 654, 1384], [96, 666, 1408], [44, 676, 1408], [21, 672, 1382], [20, 670, 1310], [46, 674, 1282], [90, 664, 1282]], COX),
    canto([[122, 682, 1312], [123, 682, 1384], [98, 694, 1402], [50, 701, 1402], [31, 702, 1378], [31, 702, 1312], [57, 698, 1291], [99, 691, 1291]], COX),
    canto([[117, 722, 1338], [117, 722, 1364], [91, 702, 1396], [54, 706, 1396], [43, 729, 1368], [43, 729, 1336], [62, 701, 1297], [100, 694, 1297]], COX),
    canto([[108, 720, 1340], [108, 720, 1362], [88, 700, 1386], [60, 704, 1386], [52, 727, 1364], [52, 727, 1338], [66, 699, 1308], [96, 693, 1308]], COX),
  ]);
  // ---------- joelho: miolo de ferro, discos dos lados ----------
  breu(); loft('coxa', 'joelho', [oct(82, 684, 1348, 32, 40, 'UpLeg'), oct(82, 716, 1360, 31, 36, 'UpLeg:.85 Leg:.15'), oct(83, 741, 1364, 32, 34, 'UpLeg:.5 Leg:.5'), oct(84, 768, 1364, 31, 36, 'Leg:.85 UpLeg:.15'), oct(86, 796, 1366, 30, 36, 'Leg')]);
  for (const [y, t] of [[722, 0.44], [742, 0.5], [762, 0.44]]) { ferro(t); chapa('canela', [[[66, y - 8, 1400], [98, y - 8, 1400]], [[65, y + 8, 1401], [99, y + 8, 1401]]], { w: `UpLeg:${(0.5 - (y - 742) / 60).toFixed(2)} Leg:${(0.5 + (y - 742) / 60).toFixed(2)}`, esp: 0.05, bisel: 0.006, borda: FERRO(0.62), eixo: pz(1364) }); }
  ferro(0.6); volume('canela', 'disco', [[42, 15], [44, 19.5], [123, 19.5], [126, 15]].map(([d, r]) => [dx([d + 1, 745, 1362]), r / ESC, r / ESC, 'UpLeg:.5 Leg:.5']), Z, Y, { perfil: OITO(0.42) });
  ferro(0.48); volume('canela', 'disco', [[40, 11], [41, 12.5], [127.5, 12.5], [128.5, 11]].map(([d, r]) => [dx([d + 1, 745, 1362]), r / ESC, r / ESC, 'UpLeg:.5 Leg:.5']), Z, Y, { perfil: OITO(0.42) });

  // ---------- canela: boca em V com friso de bronze, panturrilha larga, barra aberta no tornozelo ----------
  const CAN = 'Leg'; aco(0.48);
  loft('canela', 'canela', [
    canto([[116, 772, 1338], [114, 768, 1384], [100, 770, 1398], [66, 778, 1398], [55, 776, 1384], [53, 780, 1338], [70, 808, 1322], [98, 804, 1322]], CAN),
    canto([[124, 764, 1335], [122, 759, 1388], [104, 762, 1409], [62, 773, 1409], [48, 767, 1388], [46, 774, 1336], [69, 801, 1314], [101, 797, 1314]], CAN),
    canto([[129, 770, 1334], [127, 766, 1391], [108, 770, 1415], [59, 780, 1415], [43, 774, 1391], [41, 780, 1335], [69, 807, 1312], [103, 803, 1312]], CAN),
    canto([[137, 808, 1340], [146, 818, 1390], [112, 811, 1430], [55, 815, 1430], [27, 822, 1390], [33, 812, 1340], [70, 818, 1317], [104, 814, 1317]], CAN),
    canto([[131, 836, 1352], [131, 866, 1393], [111, 850, 1415], [68, 853, 1415], [56, 869, 1393], [49, 839, 1352], [74, 843, 1328], [106, 839, 1328]], CAN),
    canto([[128, 868, 1346], [129, 880, 1394], [110, 872, 1411], [75, 874, 1411], [60, 882, 1394], [61, 870, 1346], [80, 868, 1332], [109, 866, 1332]], CAN),
    canto([[130, 896, 1346], [131, 898, 1395], [111, 896, 1413], [77, 898, 1413], [62, 900, 1394], [64, 898, 1348], [82, 890, 1334], [111, 888, 1334]], CAN),
    canto([[141, 922, 1348], [142, 922, 1400], [115, 922, 1424], [75, 924, 1424], [58, 926, 1400], [58, 926, 1350], [79, 917, 1323], [115, 914, 1323]], CAN),
    canto([[137, 928, 1352], [137, 928, 1396], [112, 929, 1416], [78, 930, 1416], [63, 932, 1396], [63, 932, 1354], [82, 924, 1331], [112, 922, 1331]], CAN),
    canto([[130, 924, 1358], [130, 924, 1390], [108, 926, 1406], [82, 927, 1406], [70, 928, 1390], [70, 928, 1360], [86, 921, 1340], [108, 919, 1340]], CAN),
  ]);
  bronze(0.52); chapa('canela', [[[125, 764, 1333], [102, 796, 1309], [69, 800, 1309], [45, 774, 1334]], [[131, 773, 1333], [104, 807, 1310], [69, 811, 1310], [40, 783, 1334]]], { w: CAN, esp: 0.05, bisel: 0.006, borda: BRONZE(0.6), centro: 86 / ESC, eixo: pz(1370) });
  bronze(0.4); chapa('canela', [[[72, 809, 1313], [101, 805, 1313]], [[76, 843, 1326], [104, 838, 1326]]], { w: CAN, esp: 0.04, bisel: 0.004, borda: BRONZE(0.46), centro: 86 / ESC, eixo: pz(1370) });
  cor(FERRO(0.62)); chapa('canela', [[[74, 840, 1421], [101, 839, 1421]], [[74, 849, 1419], [101, 848, 1419]]], { w: CAN, esp: 0.03, bisel: 0.003, borda: FERRO(0.14), centro: 86 / ESC, eixo: pz(1370) });
  // hexágono do tornozelo, dos dois lados
  const HEX = [[-0.5, 1], [0.5, 1], [1, 0], [0.5, -1], [-0.5, -1], [-1, 0]];
  cor([0.75, 0.25, 0.5, 0]); for (const [d0, d1, d] of [[126, 143, 1], [74, 59, -1]]) volume('canela', 'parafuso', [[d0, 18], [d1, 18.5], [d1 + 3 * d, 14.5]].map(([x, r]) => [dx([x, 932, 1387]), r / ESC, r * 1.08 / ESC, 'Leg:.7 Foot:.3']), Z, Y, { perfil: HEX });

  // ---------- equipamento em peças separadas ----------
  const antes = tris.length;
  // frisos das ombreiras: arco de pé junto ao pescoço, barra em V embaixo e os parafusos sextavados
  bronze(0.52); const ARCO = [[85, 340, 1310], [86, 326, 1309], [90, 303, 1309], [95, 281, 1318], [102, 254, 1343], [105, 247.5, 1374], [102, 252, 1403], [95, 278, 1432], [90, 303, 1439], [86, 326, 1444], [85, 340, 1445]].map(([d, y, p]) => [d + 8, y, p]);
  barra('frisos', 'arco', ARCO, 13, 7, () => X, (i) => { const a = dx(ARCO[Math.max(0, i - 1)]), b = dx(ARCO[Math.min(ARCO.length - 1, i + 1)]); return X.clone().cross(b.sub(a).setX(0)); }, OMB);
  const ABA = [[112, 350, 1313], [144, 368, 1308], [178, 356, 1324], [198, 350, 1340], [200, 348, 1420], [180, 353, 1440], [144, 366, 1450], [112, 349, 1446]];
  loft('frisos', 'aba', ABA.map((k, i) => { const a = dx(ABA[Math.max(0, i - 1)]), b = dx(ABA[Math.min(ABA.length - 1, i + 1)]), t = b.sub(a).setY(0).normalize(), n = Y.clone().cross(t).normalize(), c = dx(k), m = dx([142, 0, 1378]).setY(0); if (n.dot(c.clone().setY(0).sub(m)) < 0) n.negate(); return [[[-16, 5], [-4, 7], [3, 3], [2, -5], [-5, -9], [-16, -7]].map(([x, y]) => c.clone().addScaledVector(n, x / ESC).addScaledVector(Y, y / ESC)), OMB]; }));
  for (const [p, s] of [[1301, 1], [1457, -1]]) volume('frisos', 'sextavado', [[20, 21], [2, 21.5], [0, 18.5], [-0.1, 15.8]].map(([h, r]) => [dx([104, 329, p + s * h]), r / ESC, r / ESC, OMB]), X, Y, { perfil: [[0, 1], [-0.88, 0.5], [-0.88, -0.5], [0, -1], [0.88, -0.5], [0.88, 0.5]] });
  // joelheiras
  bronze(0.54); rocha('joelheiras', 'joelheira', [...comP([[72, 713, 1297], [103, 710, 1297], [72, 713, 1313], [103, 710, 1313]], 'UpLeg:.65 Leg:.35'), ...comP([[72, 756, 1291], [108, 750, 1291], [54, 757, 1318], [120, 749, 1318], [58, 752, 1337], [116, 746, 1337]], 'UpLeg:.45 Leg:.55'), ...comP([[79, 791, 1308], [107, 787, 1308], [80, 792, 1324], [106, 788, 1324]], 'UpLeg:.25 Leg:.75')]);
  // cinto de ferro com fivelas de bronze, e os blocos do quadril
  ferro(0.52); const cinto = [[0, 1271, 512, 533], [30, 1273, 512, 533], [50, 1286, 511, 532], [70, 1312, 508, 528], [76, 1346, 505, 524], [70, 1386, 502, 522], [48, 1412, 500, 521], [0, 1417, 500, 521]];
  chapa('cinturao', [cinto.map(([d, p, a]) => [d, a, p]), cinto.map(([d, p, , b]) => [d, b, p])], { meio: true, w: 'Hips', esp: 0.05, bisel: 0.008, borda: null, oca: true });
  bronze(0.52); chapa('cinturao', [[[0, 507, 1264], [21, 507, 1266], [23, 509, 1268]], [[0, 517, 1258], [15, 517, 1259], [30, 516, 1270]], [[0, 540, 1258], [18, 540, 1260], [30, 533, 1270]], [[0, 545, 1264], [18, 545, 1266], [20, 543, 1268]]], { meio: true, w: 'Hips', esp: 0.05, bisel: 0.007, borda: BRONZE(0.42) });
  chapa('cinturao', [[[0, 496, 1426], [25, 496, 1424], [27, 498, 1421]], [[0, 506, 1432], [17, 506, 1431], [33, 506, 1420]], [[0, 528, 1432], [20, 528, 1430], [33, 521, 1420]], [[0, 534, 1426], [22, 534, 1424], [24, 532, 1421]]], { meio: true, w: 'Hips', esp: 0.05, bisel: 0.007, borda: BRONZE(0.42) });
  bronze(0.36); chapa('cinturao', [[[0, 508, 1260], [14, 508, 1261.5]], [[0, 513, 1257], [10, 513, 1258]]], { meio: true, w: 'Hips', esp: 0.02, bisel: 0.002, borda: BRONZE(0.25) }); chapa('cinturao', [[[0, 497, 1430], [16, 497, 1428.5]], [[0, 501, 1433], [12, 501, 1432]]], { meio: true, w: 'Hips', esp: 0.02, bisel: 0.002, borda: BRONZE(0.25) });
  aco(0.47); chapa('placas', [
    [[44, 508, 1281], [54, 495, 1290], [86, 484, 1318], [94, 482, 1350], [88, 483, 1386], [64, 489, 1408], [53, 499, 1414]],
    [[41, 522, 1277], [56, 508, 1286], [95, 499, 1316], [101, 499, 1350], [95, 501, 1388], [66, 505, 1412], [53, 512, 1418]],
    [[44, 537, 1281], [62, 528, 1290], [94, 514, 1318], [99, 512, 1350], [93, 514, 1386], [67, 528, 1410], [57, 525, 1415]],
  ], { w: 'Hips', esp: 0.06, bisel: 0.014, oca: true, forro: ACO(0.3) });
  // tassetas: placas do lado da coxa com moldura de bronze
  const LADO = (p) => { const k = 0.6 * sm(fy(520) - p.y, 0, 0.16); return new Map([[J.Hips, 1 - k], [J.LeftUpLeg, k]].filter(([, x]) => x > 0.001)); };
  const TAS = [[105, 512, 1324], [80, 520, 1297], [63, 539, 1280], [65, 566, 1277], [83, 582, 1282], [104, 629, 1288], [128, 652, 1322], [136, 652, 1378], [113, 631, 1406], [89, 584, 1410], [70, 568, 1414], [66, 540, 1411], [81, 522, 1396], [105, 512, 1368]], t1 = [115, 528, 1326], t3 = [140, 636, 1330], t4 = [141, 636, 1372], t6 = [115, 528, 1366], tq = [92, 540, 1300], tr = [92, 540, 1398];
  emoldurada('placas', TAS, [t1, tq, tq, [103, 568, 1298], [108, 582, 1302], [124, 626, 1307], t3, t4, [128, 628, 1392], [111, 584, 1398], [105, 570, 1400], tr, tr, t6], LADO, { larg: 9, esp: 15, alto: 3, fundo: 3, tom: 0.48, miolo: [40, 0, 1346] });

  // ---------- escudo: fundido ao antebraço esquerdo, numa peça maciça com moldura ----------
  // o plano do escudo foge para fora quanto mais para trás; h é a altura sobre esse plano
  const SN = 0.45, NE = V(1, 0, SN).normalize(), esc = ([p, y], h = 0) => dx([222 + (p - 1355) * SN + (y - 575) * 0.05, y, p]).addScaledVector(NE, h / ESC), E = 'ForeArm', nb = BOSSA.length;
  const naBossa = (k) => { const i = Math.floor(k), f = k - i, a = BOSSA[i % nb], b = BOSSA[(i + 1) % nb]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; }, puxa = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const CAMPO = [0.6, 0.58, 0.57, 0.55, 0.52, 0.5, 0.46, 0.46, 0.45, 0.42, 0.41, 0.41, 0.42, 0.47, 0.49, 0.5, 0.51, 0.6]; estado.corta = (l) => l.map((t) => { const u = Math.min(...t.map((v) => v.u ?? 99)); return u > 90 ? t : t.map((v) => ({ ...v, mix: ACO(CAMPO[Math.floor(u) % 18]) })); });
  aco(0.5); loft('escudo', 'campo', [[BORDA.map(([f, d]) => esc(puxa(d, f, 0.2), -13)), E], [BORDA.map(([f, d]) => esc(puxa(d, f, 0.25), -3)), E], [LIGA.map((k) => esc(naBossa(k), 10)), E]], unico);
  estado.corta = facetas(0.12); bronze(0.5); moldura('escudo', 'moldura', BORDA.map(([f, d]) => [esc(f, -17), esc(f, -2), esc(puxa(f, d, 0.3), 5), esc(d, 3), esc(d, -17)]), E, unico);
  estado.corta = facetas(0.3); bronze(0.5); loft('escudo', 'bossa', [[BOSSA.map((q) => esc(q, 2)), E], [BOSSA.map((q) => esc(q, 13)), E], [BOSSA.map((q) => esc(puxa(q, BICO, 0.05), 17)), E], [BOSSA.map((q) => esc(puxa(q, BICO, 0.97), 38)), E]], unico);
  estado.corta = facetas(0.1);
  // rebites
  bronze(0.5); for (const [p, y, a, r, h] of [[1295, 446, 0.9, 6, 3], [1276, 466, 1.2, 6, 1], [1267, 502, 0.4, 2.8, 0], [1440, 483, -0.2, 6, 1], [1448, 510, -0.7, 6, 1], [1436, 548, -0.5, 3, 0], [1272, 667, -0.4, 5.5, 1], [1369, 694, 1, 6.5, 1]])
    rocha('escudo', 'rebite', [[-1, -0.45], [0.2, -0.7], [1, -0.2], [0.8, 0.55], [-0.6, 0.6]].flatMap(([u, v]) => { const x = (u * Math.cos(a) - v * Math.sin(a)) * r, z = (u * Math.sin(a) + v * Math.cos(a)) * r; return [esc([p + x, y + z], -8), esc([p + x * 0.75, y + z * 0.75], h + 6)]; }), E, unico);
  // por trás: suporte e cinta de ferro que prendem o escudo ao antebraço
  ferro(0.5); rocha('escudo', 'suporte', [[1396, 484], [1424, 482], [1424, 528], [1396, 530]].flatMap((q) => [esc(q, -10), esc(puxa(q, [1410, 506], 0.12), -32)]), E, unico);
  ferro(0.44); const CINTA = [[212, 498, 1408], [196, 500, 1424], [160, 506, 1428], [128, 508, 1420], [112, 506, 1396], [110, 504, 1356], [124, 502, 1334], [160, 500, 1328], [194, 498, 1330], [212, 497, 1340]];
  moldura('escudo', 'cinta', CINTA.map(([d, y, p]) => { const c = [164, 1376], k = 0.86; return [[d, y - 11, p], [d, y + 11, p], [c[0] + (d - c[0]) * k, y + 11, c[1] + (p - c[1]) * k], [c[0] + (d - c[0]) * k, y - 11, c[1] + (p - c[1]) * k]].map(dx); }), E, unico);
  const equipamento = tris.splice(antes); estado.folha = null;

  // ---------- pés: desenhados na pose T, apontados para a frente (u para fora, v para a ponta, h do chão), em pixels ----------
  const Fo = onde('Foot'); Fo.x -= CX; const pe = (u, h, v) => V(Fo.x + u / ESC, h / ESC, Fo.z + v / ESC);
  /** Fatia do pé: seis cantos, do chão ao peito. `sobe` inclina a fatia para a frente ou para trás; `q`: altura do ombro; `t`: largura do topo. */
  const fatia = (v, a, h0, h1, w, { q = 0.6, t = 0.7, sobe = 0, u = 0 } = {}) => [[[-1, 0], [-1, q], [-t, 1], [t, 1], [1, q], [1, 0]].map(([x, y]) => pe(u + x * a, h0 + y * (h1 - h0), v + y * sobe)), w];
  breu(); loft('pe', 'miolo', [fatia(-34, 24, 6, 74, 'Foot'), fatia(-10, 27, 3, 90, 'Foot'), fatia(22, 28, 3, 80, 'Foot'), fatia(46, 28, 4, 56, 'Foot:.8 ToeBase:.2')]);
  loft('pe', 'miolo', [oct(0, 912, PERFIL, 27, 26, 'Leg:.8 Foot:.2'), oct(0, 936, PERFIL, 30, 32, 'Foot:.7 Leg:.3'), oct(0, 956, PERFIL, 30, 34, 'Foot')].map(([l, w]) => [l.map((p) => V(p.x + Fo.x, p.y, p.z + Fo.z)), w]));
  ferro(0.7); loft('pe', 'sola', [fatia(-52, 24, 3, 16, 'Foot', { q: 0.8, t: 0.9 }), fatia(-47, 31, 0, 21, 'Foot', { q: 0.8, t: 0.9 }), fatia(-4, 33, 0, 21, 'Foot', { q: 0.8, t: 0.9 }), fatia(4, 27, 5, 17, 'Foot', { q: 0.8, t: 0.9 })]);
  loft('pe', 'sola', [fatia(22, 34, 3, 17, 'Foot:.8 ToeBase:.2', { q: 0.8, t: 0.92 }), fatia(28, 39, 0, 21, 'Foot:.6 ToeBase:.4', { q: 0.8, t: 0.92 }), fatia(88, 41, 0, 21, 'ToeBase', { q: 0.8, t: 0.92, u: 1 }), fatia(117, 29, 0, 19, 'ToeBase', { q: 0.8, t: 0.92, u: 1 }), fatia(121, 24, 3, 14, 'ToeBase', { q: 0.8, t: 0.92, u: 1 })]);
  aco(0.47); loft('pe', 'calcanhar', [fatia(-49, 20, 14, 50, 'Foot', { t: 0.75 }), fatia(-45, 27, 14, 64, 'Foot', { t: 0.75 }), fatia(-34, 28, 14, 66, 'Foot', { t: 0.75 }), fatia(-14, 29, 14, 42, 'Foot', { t: 0.75 }), fatia(-2, 28, 14, 24, 'Foot', { t: 0.75 })]);
  aco(0.5); loft('pe', 'pe', [fatia(8, 28, 12, 52, 'Foot', { sobe: 2 }), fatia(14, 33, 12, 58, 'Foot', { sobe: 4 }), fatia(44, 34, 12, 56, 'Foot:.7 ToeBase:.3', { sobe: 4 }), fatia(50, 30, 12, 50, 'Foot:.6 ToeBase:.4')]);
  aco(0.55); loft('pe', 'bico', [fatia(40, 30, 14, 48, 'Foot:.5 ToeBase:.5'), fatia(46, 35, 14, 57, 'Foot:.4 ToeBase:.6', { t: 0.6 }), fatia(95, 34, 14, 45, 'ToeBase', { t: 0.58, u: 1 }), fatia(113, 26, 14, 33, 'ToeBase', { t: 0.6, u: 1 }), fatia(117, 23, 14, 25, 'ToeBase', { t: 0.7, u: 1 })]);
  // cinta de bronze sobre o peito do pé, caída para trás dos lados
  bronze(0.54); const cinta = (v, k, h, w) => [[[-37, 34 - h * 0.4, v], [-36, 53 - h * 0.7, v + 13], [-19, 78 - h, v + 34], [19, 78 - h, v + 34], [36, 53 - h * 0.7, v + 13], [37, 34 - h * 0.4, v]].map(([u, y, z]) => pe(u * k, y, z)), w];
  loft('pe', 'cinta', [cinta(8, 0.9, 5, 'Foot'), cinta(12, 1, 0, 'Foot'), cinta(39, 1.03, 16, 'Foot:.7 ToeBase:.3'), cinta(42, 0.94, 23, 'Foot:.7 ToeBase:.3')]);

  // ---------- mãos: desenhadas com o punho fechado, como na folha; `abre` leva cada ponto para a mão aberta da pose T ----------
  const fechada = matrizesPunho({ J, onde, MAO, CX, troca }), maos = criarPose(fechada), H = onde('Hand'); H.x -= CX; estado.folha = maos.abre;
  const u = (a, b, c) => V(H.x + a / ESC, H.y + b / ESC, H.z + c / ESC), aro = (a, l, w = 'Hand', k = 1) => [l.map(([c, b]) => u(typeof a === 'function' ? a(c) : a, b * k, c * k)), w];
  ferro(0.44); const palma = [[27, 14], [24, 24], [-22, 24], [-28, 14], [-27, -8], [-18, -16], [18, -16], [27, -8]];
  loft('mao', 'mao', [aro(0, palma, 'Hand:.8 ForeArm:.2', 0.8), aro(6, palma), aro(42, palma), aro(52, palma, 'Hand', 0.9)]);
  // chapa azul nas costas da mão
  aco(0.55); const chapaM = [[-24, 14], [-28, 22], [-29, 50], [-22, 57], [26, 50], [31, 42], [28, 12], [20, 7]];
  loft('mao', 'mao', [[18, 1], [32, 1], [36, 0.86]].map(([b, k]) => [chapaM.map(([c, a]) => u(31 + (a - 31) * k, b, c * k)), 'Hand']));
  // dedos: cada um é um bloco enrolado; `fora` é o contorno de fora e `dentro` o miolo da espiral
  const fora = [[42, 28], [56, 26], [68, 12], [71, -4], [65, -21], [53, -31], [39, -31], [30, -23], [28, -12], [32, 0]], dentroD = [[40, 10], [44, 10], [51, 3], [52, -4], [50, -11], [47, -14], [44, -14], [42, -12], [41, -9], [41, -3]];
  const PESO = ['Hand', 'Hand:.5 A1:.5', 'A1', 'A1:.75 A2:.25', 'A1:.25 A2:.75', 'A2', 'A2:.75 A3:.25', 'A2:.25 A3:.75', 'A3', 'A3'];
  MAO.dedos.forEach(([n, k, t], i) => {
    const c = k * 15.2, e = 7.7, no = ([a, b]) => [DEDO[0][0] + (a - DEDO[0][0]) * t, DEDO[0][1] + (b - DEDO[0][1]) * t]; ferro([0.56, 0.5, 0.54, 0.48][i]);
    loft('mao', 'dedo', fora.map((q, j) => { const O = no(q), I = no(dentroD[j]), at = (x, z) => u(O[0] + (I[0] - O[0]) * x, O[1] + (I[1] - O[1]) * x, c + z * e); return [[at(1, 0.42), at(0.24, 1), at(0, 0.62), at(0, -0.62), at(0.24, -1), at(1, -0.42)], PESO[j].replaceAll('A', `Hand${n}`)]; }));
  });
  // polegar: sai do pulso pela frente e fecha por cima do indicador
  const p1 = 'Hand:.3 HandThumb1:.7', p2 = 'HandThumb2', p3 = 'HandThumb2:.2 HandThumb3:.8', ps = (l, w) => l.map((q) => Object.assign(u(...q), { w }));
  ferro(0.6); rocha('mao', 'polegar', [...ps([[6, 14, 24], [6, -10, 22], [24, 12, 38], [28, -4, 41], [30, 10, 28], [24, -16, 32]], p1), ...ps([[4, 10, 12], [4, -8, 12], [30, 10, 18], [26, -14, 16]], 'Hand')]);
  ferro(0.52); rocha('mao', 'polegar', [...ps([[24, 8, 38], [28, -6, 42], [22, -12, 34], [32, 8, 30], [26, -12, 24]], p2), ...ps([[48, -8, 38], [44, -22, 38], [55, -20, 30], [50, -31, 28], [48, -10, 26], [44, -26, 24], [56, -24, 24]], p3)]);
  estado.folha = null; estado.corta = null; estado.mix = null;

  // o traço usa os blocos inteiros, antes de sumirem as faces escondidas, na pose em que foram desenhados
  const SLOT = /^(escudo|cinturao|placas|frisos|joelheiras)$/, inteiros = [...tris, ...equipamento].map((t) => Object.assign([...t], { vol: t.vol, zona: t.zona, peca: t.peca, tag: t.tag, lado: t.reduce((s, v) => s + v.p.x, 0) })), naFolha = criarPose(new Map([...M].map(([j, m]) => [j, fechada.has(j) ? m.clone().multiply(fechada.get(j)) : m])));
  naFolha.marca(inteiros); const membro = (t) => (/^(mao|antebraco|escudo)/.test(t.peca) ? 'm' + (t.lado > 0 ? 'E' : 'D') : ''), ombro = (t) => /^(braco|frisos)/.test(t.peca);
  const tracos = tracar(inteiros, { junto: (a, b) => membro(a) === membro(b) || ombro(a) || ombro(b), slot: (t) => (SLOT.test(t.peca) ? t.peca : null), largura: (a, b) => (a.peca === 'cabeca' ? 0.55 : a.tag === 'dedo' && b.tag === 'dedo' || /filete|rebite|gomo|vertebra/.test(a.tag + b.tag) ? 0.6 : /moldura|campo/.test(a.tag) && /moldura|campo/.test(b.tag) ? 0.75 : 1), abreDir: naFolha.abreDir });
  esconder(tris);
  const corpo = tris.length; tris.push(...equipamento); maos.marca(tris, (t) => /^mao/.test(t.peca)); facetar(tris, 12); sombrear(tris); pincelar(tris, naFolha);
  for (const t of tris) if (t[0].f) t.forEach((v) => { v.nt = maos.abreDir(t.nf, v.w); });
  return { corpo: tris.slice(0, corpo), equipamento: tris.slice(corpo), tracos };
}
