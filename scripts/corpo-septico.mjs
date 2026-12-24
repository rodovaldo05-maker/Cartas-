// Variante SÉPTICO (Bio / Ácido): corpo curvado com carapaça nas costas e o braço direito mutado numa garra comprida.
// Traçado sobre a folha de quatro vistas. As peças são desenhadas na pose da folha e levadas para a pose T do esqueleto.
// Coordenadas em pixels da folha com 2000 px de largura: [x na frente, y, x no perfil esquerdo]. No perfil direito, p = 3000 − x.
// Onde a peça é par, no lugar de x vai d, a distância até o eixo do corpo. Só os braços são diferentes entre si.
import * as T from 'three';
import { V, porDedos, criarKit, criarPose, esconder, facetar, pincelar, sombrear, tracar } from './kit-blocos.mjs';
/** Passagem suave de 0 a 1 quando x vai de a até b; aceita a > b. */
const sm = (x, a, b) => { const t = T.MathUtils.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

const ESC = 290, MEIO = 305, PERFIL = 1290, CHAO = 974, CX = 0.01; // px por metro, eixo do corpo na frente, z = 0 no perfil, solas
const fy = (y) => (CHAO - y) / ESC, pz = (p) => (PERFIL - p) / ESC;
const dq = ([d, y, p]) => V(d / ESC, fy(y), pz(p)), q = ([x, y, p]) => dq([x - MEIO, y, p]);

// ---------- esqueleto: juntas na pose da folha ----------
const EIXO = { Hips: [0, 548, 1285], Spine: [0, 508, 1286], Spine1: [0, 455, 1292], Spine2: [0, 390, 1304], Neck: [0, 312, 1282], Head: [0, 262, 1242], HeadTop_End: [0, 203, 1222] };
const PAR = { Shoulder: [34, 325, 1290], Arm: [124, 343, 1295], UpLeg: [58, 586, 1280], Leg: [87, 744, 1268], Foot: [98, 918, 1304] };
const ESQ = { ForeArm: [156, 472, 1316], Hand: [185, 590, 1262] }, DIR = { ForeArm: [-164, 472, 1312], Hand: [-195, 608, 1240] };
const S = Object.fromEntries([...Object.entries(EIXO), ...Object.entries(PAR).flatMap(([n, [d, y, p]]) => [['Left' + n, [d, y, p]], ['Right' + n, [-d, y, p]]]), ...Object.entries(ESQ).map(([n, p]) => ['Left' + n, p]), ...Object.entries(DIR).map(([n, p]) => ['Right' + n, p])].map(([n, p]) => [n, dq(p)]));
const GRAU = Math.PI / 180, entre = (a, b) => S[b].clone().sub(S[a]);
/** Giro que leva o braço da pose T para a direção `d`, com as costas da mão viradas para fora e `giro` graus para a frente. `l` = 1 esquerdo, −1 direito. */
const giroBraco = (d, giro, l) => { const x = d.clone().normalize().multiplyScalar(l), y = V(l * Math.cos(giro * GRAU), 0, Math.sin(giro * GRAU)); y.addScaledVector(x, -y.dot(x)).normalize(); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, x.clone().cross(y))); };
/** Giro que leva a perna (−y na pose T) para `d`, com a ponta do pé `giro` graus para fora. */
const giroPerna = (d, giro, l) => { const y = d.clone().normalize().negate(), z = V(l * Math.sin(giro * GRAU), 0, Math.cos(giro * GRAU)); z.addScaledVector(y, -z.dot(y)).normalize(); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(y.clone().cross(z), y, z)); };
const RUMO = { Left: V(16, -55, 20), Right: V(-14, -62, 38) }; // do pulso aos nós dos dedos
const GIRO = Object.fromEntries([['Left', 1], ['Right', -1]].flatMap(([s, l]) => Object.entries({
  Arm: giroBraco(entre(s + 'Arm', s + 'ForeArm'), 6, l), ForeArm: giroBraco(entre(s + 'ForeArm', s + 'Hand'), 14, l), Hand: giroBraco(RUMO[s], 18, l),
  UpLeg: giroPerna(entre(s + 'UpLeg', s + 'Leg'), 14, l), Leg: giroPerna(entre(s + 'Leg', s + 'Foot'), 18, l), Foot: giroPerna(V(0, -1, 0), 26, l),
}).map(([n, g]) => [s + n, g])));
const coxa = entre('LeftUpLeg', 'LeftLeg').length(), canela = entre('LeftLeg', 'LeftFoot').length(), ERGUE = coxa + canela - (S.LeftUpLeg.y - S.LeftFoot.y);
/** Juntas na pose T. */
const TP = Object.fromEntries(Object.entries(S).map(([n, p]) => [n, p.clone().add(V(0, ERGUE, 0))]));
for (const [s, l] of [['Left', 1], ['Right', -1]]) {
  TP[s + 'ForeArm'] = TP[s + 'Arm'].clone().add(V(l * entre(s + 'Arm', s + 'ForeArm').length(), 0, 0)); TP[s + 'Hand'] = TP[s + 'ForeArm'].clone().add(V(l * entre(s + 'ForeArm', s + 'Hand').length(), 0, 0));
  TP[s + 'Leg'] = TP[s + 'UpLeg'].clone().add(V(0, -coxa, 0)); TP[s + 'Foot'] = TP[s + 'Leg'].clone().add(V(0, -canela, 0));
  TP[s + 'ToeBase'] = TP[s + 'Foot'].clone().add(V(0, 0.02 - TP[s + 'Foot'].y, 0.24)); TP[s + 'Toe_End'] = TP[s + 'ToeBase'].clone().add(V(0, 0, 0.16));
}

// ---------- mãos: a pose de descanso é a da folha (dedos meio abertos); em luta eles fecham o que está em `fecha` ----------
const DEDOS = {
  LeftHandIndex: [[501, 640, 1218], [499, 664, 1208], [490, 685, 1207], [463, 703, 1211]], LeftHandMiddle: [[505, 645, 1234], [502, 671, 1228], [490, 692, 1230], [459, 705, 1236]],
  LeftHandRing: [[505, 647, 1251], [502, 672, 1250], [489, 689, 1251], [462, 697, 1255]], LeftHandPinky: [[503, 645, 1266], [500, 665, 1267], [488, 678, 1268], [465, 685, 1271]],
  LeftHandThumb: [[474, 600, 1234], [459, 612, 1218], [452, 634, 1208], [452, 663, 1206]],
  RightHandIndex: [[95, 666, 1178], [94, 708, 1156], [108, 778, 1112], [165, 826, 1048]], RightHandMiddle: [[94, 676, 1206], [97, 718, 1200], [122, 750, 1184], [165, 731, 1146]],
  RightHandRing: [[80, 678, 1238], [75, 710, 1240], [79, 736, 1230], [104, 747, 1203]], RightHandPinky: [[80, 678, 1242], [75, 710, 1244], [79, 736, 1234], [104, 747, 1207]],
  RightHandThumb: [[122, 616, 1198], [148, 630, 1162], [165, 648, 1137], [163, 702, 1121]],
};
const FECHA = { Left: [[42, 58, 40], [44, 58, 42], [46, 58, 42], [48, 58, 42]], Right: [[10, 12, 8], [12, 14, 8], [12, 14, 8], [12, 14, 8]] };
const daMao = (s, p) => q(p).sub(S[s + 'Hand']).applyQuaternion(GIRO[s + 'Hand'].clone().invert()).add(TP[s + 'Hand']);

/** Pose da folha para o jogo: rotação de cada osso em relação ao pai, nos eixos do personagem. */
export const POSE = (() => {
  const p = Object.fromEntries([...Object.keys(EIXO).filter((n) => n !== 'HeadTop_End'), 'LeftShoulder', 'RightShoulder', 'LeftToeBase', 'RightToeBase', ...Object.keys(DEDOS).flatMap((n) => [1, 2, 3].map((i) => n + i))].map((n) => [n, [0, 0, 0, 1]]));
  for (const s of ['Left', 'Right']) for (const [n, pai] of [['Arm'], ['ForeArm', 'Arm'], ['Hand', 'ForeArm'], ['UpLeg'], ['Leg', 'UpLeg'], ['Foot', 'Leg']]) p[s + n] = (pai ? GIRO[s + pai].clone().invert() : new T.Quaternion()).multiply(GIRO[s + n]).toArray();
  return p;
})();

/** Põe as juntas do esqueleto Mixamo nas proporções do Séptico. As rotações da animação não mudam. */
export function ajustarOssos(root) {
  const no = (n) => root.listNodes().find((k) => k.getName() === 'mixamorig:' + n), hips = no('Hips').getTranslation();
  const poe = (n) => { const k = no(n); if (k) k.setTranslation(TP[n].clone().add(V(CX, 0, 0)).applyMatrix4(new T.Matrix4().fromArray(k.getParentNode().getWorldMatrix()).invert()).toArray()); };
  Object.keys(EIXO).forEach(poe); for (const s of ['Left', 'Right']) for (const n of ['Shoulder', 'Arm', 'ForeArm', 'Hand', 'UpLeg', 'Leg', 'Foot', 'ToeBase', 'Toe_End']) poe(s + n);
  const novo = no('Hips').getTranslation();
  for (const a of root.listAnimations()) for (const c of a.listChannels()) if (c.getTargetPath() === 'translation' && /Hips/.test(c.getTargetNode().getName())) {
    const o = c.getSampler().getOutput(), v = o.getArray().slice(); for (let i = 0; i < v.length; i++) v[i] += novo[i % 3] - hips[i % 3]; o.setArray(v);
  }
  porDedos(root, Object.fromEntries(Object.entries(DEDOS).map(([n, l]) => {
    const s = n.startsWith('Left') ? 'Left' : 'Right', k = ['Index', 'Middle', 'Ring', 'Pinky'].findIndex((d) => n.endsWith(d));
    return [n, { pontos: l.map((p) => daMao(s, p).add(V(CX, 0, 0))), fecha: k < 0 ? (s === 'Left' ? [12, 26, 24] : [6, 8, 6]) : FECHA[s][k], eixo: k < 0 ? V(0.35, s === 'Left' ? 0.8 : -0.8, s === 'Left' ? -0.5 : 0.5).normalize() : V(0, 0, s === 'Left' ? -1 : 1) }];
  })));
}

export function corpoSeptico({ J, CX, onde, troca }) {
  const { tris, estado, OITO, unico, loft, placa, rocha } = criarKit({ J, CX, troca, COLUNA: [[fy(545), 'Hips'], [fy(500), 'Spine'], [fy(450), 'Spine1'], [fy(395), 'Spine2'], [9, 'Spine2']] });

  // da pose da folha para a pose T: inverso da mistura das matrizes dos ossos
  const matriz = (n) => {
    const s = /^(Left|Right)/.exec(n)?.[0], k = !s ? null : GIRO[n] ? n : /Hand/.test(n) ? s + 'Hand' : /Toe/.test(n) ? s + 'Foot' : null; if (!k) return new T.Matrix4().makeTranslation(0, -ERGUE, 0);
    const m = (p) => p.clone().add(V(CX, 0, 0)); return new T.Matrix4().makeTranslation(...m(S[k]).toArray()).multiply(new T.Matrix4().makeRotationFromQuaternion(GIRO[k])).multiply(new T.Matrix4().makeTranslation(...m(TP[k]).negate().toArray()));
  };
  const naFolha = criarPose(new Map(Object.entries(J).map(([n, i]) => [i, matriz(n)]))); estado.folha = naFolha.abre;

  // ---------- cores: cada zona dá a mistura [ácido, carne, tom, poros] do ponto, com d, y, p em pixels da folha ----------
  const pinta = (f, zona = 'principal') => { estado.zona = zona; estado.mix = (v) => { const x = (v.x - CX) * ESC; return f(Math.abs(x), CHAO - v.y * ESC, PERFIL - v.z * ESC, x).map((k) => T.MathUtils.clamp(k, 0, 1)); }; };
  const couro = (t = 0.5, a = 0, c = 0) => pinta(() => [a, c, t, 0]), carne = (t = 0.5, w = 0) => pinta(() => [0, 1, t, w], 'junta'), acido = (t = 0.5, a = 1) => pinta(() => [a, 0, t, 0]), sombra = (t = 0.1) => pinta(() => [0, 0.7, t, 0], 'sombra');
  const comP = (l, w) => l.map((k) => Object.assign(dq(k), { w: k[3] || w })), comX = (l, w) => l.map((k) => Object.assign(q(k), { w: k[3] || w }));
  const D = (rows) => rows.map((l) => l.map((k) => dq(k).toArray())), F = (rows) => rows.map((l) => l.map((k) => q(k).toArray()));
  /** Anel oitavado em volta de [d, y, p], com meia largura a e meia profundidade b. `f` = q quando a primeira coordenada é o x da frente. */
  const oct = (d, y, p, a, b, w, { c = 0.5, f = dq } = {}) => [OITO(c).map(([u, v]) => f([d + u * a, y, p - v * b])), w], octX = (x, y, p, a, b, w, c) => oct(x, y, p, a, b, w, { c, f: q });
  /** Gema: base de pontos cravada na pele e um bico. */
  const gema = (base, bico, w, { par = false, f = q, peca = 'cravos', fundo = 0.45 } = {}) => { const b = base.map(f), m = b.reduce((s, k) => s.add(k), V()).divideScalar(b.length), t = f(bico), n = t.clone().sub(m); rocha(peca, 'gema', [...b, t, m.clone().addScaledVector(n, -fundo)].map((k) => Object.assign(k, { w })), w, { par }); };
  /** Dedo ou tendão: tubo de seis lados por uma lista [x, y, p, raio de lado, raio de cima, pesos]. `cima` aponta para as costas do dedo. */
  const SEIS = [[1, -0.45], [0.95, 0.4], [0, 1], [-0.95, 0.4], [-1, -0.45], [0, -0.95]], QUATRO = [[0.92, 0.1], [0, 1], [-0.92, 0.1], [0, -1]];
  const tubo = (peca, tag, l, cima, { f = q, par = false, perfil = SEIS } = {}) => { const c = l.map((k) => f(k)); loft(peca, tag, l.map(([, , , ra, rb, w], i) => { const t = c[Math.min(i + 1, c.length - 1)].clone().sub(c[Math.max(i - 1, 0)]).normalize(), U = cima.clone().cross(t).normalize(), W = t.clone().cross(U); return [perfil.map(([a, b]) => c[i].clone().addScaledVector(U, a * ra / ESC).addScaledVector(W, b * rb / ESC)), w]; }), { par }); };

  // ---------- tronco: carne por baixo, músculos por cima ----------
  const pescoco = (p) => { const k = sm(p.y, fy(322), fy(258)); return new Map([[J.Spine2, Math.max(0, 1 - 2 * k)], [J.Neck, 1 - Math.abs(2 * k - 1)], [J.Head, Math.max(0, 2 * k - 1)]].filter(([, x]) => x > 0.001)); };
  pinta((d, y, p) => [0, T.MathUtils.lerp(0.35, 1, Math.max(sm(y, 356, 336) * sm(p, 1290, 1262), 0)), 0.38, 0]);
  const coluna = (p) => { const n = [['Hips', 545], ['Spine', 500], ['Spine1', 450], ['Spine2', 395], ['Spine2', -999]], y = CHAO - p.y * ESC; let i = 0; while (i < 4 && y < n[i][1]) i++; if (!i) return new Map([[J.Hips, 1]]); const [a, ya] = n[i - 1], [b, yb] = n[i]; if (a === b) return new Map([[J[a], 1]]); const k = (ya - y) / (ya - yb); return new Map([[J[a], 1 - k], [J[b], k]].filter(([, x]) => x > 0.001)); };
  const TRONCO = [[600, 40, 1238, 1322], [580, 58, 1234, 1336], [550, 65, 1227, 1342], [510, 64, 1229, 1340], [475, 65, 1229, 1340], [445, 80, 1224, 1344], [408, 92, 1216, 1352], [368, 98, 1222, 1354], [336, 94, 1230, 1348], [312, 80, 1246, 1338], [288, 52, 1262, 1326], [268, 30, 1272, 1304]];
  loft('tronco', 'tronco', TRONCO.map(([y, a, f, t]) => [[[1, -0.5], [1, 0.3], [0.45, 0.97], [0, 1], [-0.45, 0.97], [-1, 0.3], [-1, -0.5], [-0.5, -1], [0, -0.94], [0.5, -1]].map(([u, v]) => dq([u * a, y, (f + t) / 2 - v * (t - f) / 2])), coluna]), unico);
  carne(0.42); loft('tronco', 'pescoco', [oct(0, 344, 1264, 54, 40, pescoco), oct(0, 322, 1258, 48, 36, pescoco), oct(0, 300, 1252, 41, 30, pescoco), oct(0, 275, 1243, 34, 25, pescoco), oct(0, 252, 1238, 29, 22, pescoco)], unico);
  // tendões do pescoço
  const CIMA = V(0.5, 0, 0.86);
  pinta((d, y) => [0, 0.35, 0.5 - 0.1 * sm(y, 300, 345), 0]); tubo('tronco', 'pescoco', [[33, 266, 1235, 6, 5, pescoco], [31, 290, 1230, 7, 7, pescoco], [21, 318, 1226, 7, 7, pescoco], [9, 346, 1221, 6, 6, pescoco]], CIMA, { f: dq, par: true });
  carne(0.58); tubo('tronco', 'pescoco', [[39, 266, 1250, 7, 6, pescoco], [41, 290, 1246, 9, 8, pescoco], [35, 318, 1238, 10, 8, pescoco], [25, 342, 1228, 9, 6, pescoco]], CIMA, { f: dq, par: true });
  carne(0.5); tubo('tronco', 'pescoco', [[46, 276, 1262, 8, 7, pescoco], [55, 298, 1256, 11, 9, pescoco], [58, 320, 1250, 10, 8, 'Spine2'], [52, 338, 1238, 8, 6, 'Spine2']], CIMA, { f: dq, par: true });

  // trapézio
  const ALTO = 'Spine2:.75 Shoulder:.25';
  pinta((d, y) => [0.2 * sm(d, 60, 80), 0.2 * sm(y, 285, 315), 0.43, 0]);
  loft('tronco', 'trapezio', [
    [[[37, 263, 1258], [40, 284, 1250], [42, 296, 1262], [40, 290, 1318], [37, 262, 1320], [36, 250, 1296]].map(dq), 'Spine2:.7 Neck:.3'],
    [[[60, 274, 1256], [62, 304, 1245], [64, 318, 1262], [64, 312, 1330], [60, 280, 1334], [58, 262, 1300]].map(dq), ALTO],
    [[[90, 293, 1264], [92, 308, 1256], [92, 318, 1272], [92, 314, 1326], [92, 296, 1326], [91, 288, 1300]].map(dq), 'Spine2:.55 Shoulder:.45'],
  ]);
  // clavícula: faixa ácida do ombro ao esterno
  pinta((d) => [1 - 0.75 * sm(d, 26, 74), 0, 0.5, 0]);
  placa('tronco', 'clavicula', D([[[0, 353, 1213], [11, 341, 1215], [44, 333, 1222], [70, 323, 1240], [90, 313, 1262]], [[0, 366, 1209], [16, 353, 1208], [46, 344, 1215], [72, 337, 1233], [86, 332, 1254]]]), { meio: true, w: ALTO, esp: 0.05, bisel: 0.008 });
  // ombro por baixo do deltoide
  couro(0.36, 0, 0.45); loft('tronco', 'tronco', [oct(82, 350, 1290, 14, 42, 'Spine2'), oct(100, 350, 1292, 14, 40, 'Spine2:.5 Shoulder:.5'), oct(122, 350, 1294, 14, 36, 'Shoulder:.4 Arm:.6')].map(([, w], i) => [OITO(0.5).map(([u, v]) => dq([[82, 100, 122][i], 352 - u * [36, 38, 32][i], 1291 - v * [44, 42, 36][i]])), w]));

  // peitoral: ácido no meio, couro para fora
  const peito = (p) => { const k = T.MathUtils.clamp((Math.abs(p.x - CX) - 0.22) / 0.12, 0, 1) * 0.3; return k ? new Map([[J.Spine2, 1 - k], [J.LeftShoulder, k]]) : new Map([[J.Spine2, 1]]); };
  pinta((d, y) => [1.02 - 0.95 * sm(d + 0.35 * Math.max(0, y - 392), 26, 74), 0, 0.5 - 0.12 * sm(y, 396, 416), 0]);
  placa('tronco', 'peito', D([
    [[7, 361, 1208], [22, 352, 1208], [46, 347, 1214], [72, 352, 1236]],
    [[8, 376, 1202], [28, 373, 1199], [58, 371, 1205], [95, 374, 1250]],
    [[8, 396, 1202], [30, 400, 1197], [57, 399, 1205], [86, 391, 1246]],
    [[10, 409, 1208], [30, 414, 1206], [55, 419, 1216], [76, 403, 1246]],
  ]), { w: peito, esp: 0.12, bisel: 0.011 });
  // peitoral de cima, junto do ombro: carne e couro
  pinta((d) => [0, 0.75, 0.55, 0]); placa('tronco', 'peito', D([[[50, 341, 1218], [70, 334, 1236], [84, 330, 1256]], [[54, 352, 1217], [76, 352, 1238], [92, 368, 1260]]]), { w: peito, esp: 0.06, bisel: 0.006 });
  // esterno
  acido(0.52); placa('tronco', 'esterno', D([[[0, 356, 1208], [5, 362, 1209]], [[0, 398, 1206], [5, 398, 1207]], [[0, 412, 1201], [15, 412, 1206]], [[0, 429, 1204], [3, 426, 1205]]]), { meio: true, esp: 0.05, bisel: 0.005 });
  // costelas
  acido(0.5); placa('tronco', 'costela', D([[[7, 426, 1207], [16, 416, 1206], [38, 420, 1211], [57, 424, 1224]], [[13, 432, 1209], [26, 431, 1209], [38, 435, 1213], [45, 440, 1220]]]), { esp: 0.07, bisel: 0.006 });
  pinta((d) => [0.95 - 0.8 * sm(d, 52, 78), 0, 0.5, 0]); placa('tronco', 'costela', D([[[48, 443, 1220], [62, 432, 1229], [80, 428, 1250]], [[45, 453, 1224], [58, 448, 1230], [77, 442, 1252]]]), { esp: 0.07, bisel: 0.006 });
  // dorsais vistos de frente e flancos
  couro(0.4); placa('tronco', 'flanco', D([[[60, 420, 1234], [84, 398, 1256], [97, 388, 1290], [96, 386, 1322]], [[70, 432, 1240], [92, 424, 1260], [99, 420, 1292], [97, 418, 1326]], [[62, 452, 1238], [82, 450, 1258], [87, 448, 1292], [86, 446, 1326]], [[54, 470, 1240], [66, 470, 1258], [69, 470, 1292], [68, 468, 1320]]]), { esp: 0.07, bisel: 0.009 });
  pinta((d, y, p) => [0, 0.65 - 0.55 * sm(d, 46, 62) * sm(p, 1320, 1290), 0.44, 0]); placa('tronco', 'flanco', D([[[42, 474, 1230], [60, 472, 1244], [68, 474, 1284], [66, 474, 1322]], [[42, 498, 1232], [58, 502, 1246], [67, 504, 1284], [65, 504, 1322]], [[44, 520, 1232], [58, 528, 1246], [67, 530, 1284], [65, 530, 1322]]]), { esp: 0.05, bisel: 0.007 });
  // abdômen
  const gomo = (t, rows) => { pinta((d) => [1 - 0.45 * sm(d, 30, 48), 0, t, 0]); placa('tronco', 'gomo', D(rows), { esp: 0.06, bisel: 0.008 }); };
  gomo(0.44, [[[2, 437, 1210], [17, 434, 1210], [33, 442, 1217], [45, 458, 1230]], [[2, 452, 1209], [19, 453, 1209], [35, 457, 1216], [43, 464, 1229]], [[2, 467, 1220], [17, 468, 1220], [33, 466, 1225], [39, 468, 1231]]]);
  gomo(0.54, [[[2, 470, 1220], [17, 471, 1220], [38, 468, 1231]], [[2, 484, 1217], [19, 486, 1217], [39, 486, 1230]], [[2, 499, 1225], [17, 498, 1224], [37, 498, 1231]]]);
  gomo(0.5, [[[2, 501, 1224], [18, 500, 1223], [36, 500, 1231]], [[2, 516, 1219], [19, 517, 1219], [36, 516, 1231]], [[2, 536, 1220], [18, 540, 1222], [30, 530, 1229]]]);

  // ---------- costas curvadas: carapaça de placas grandes ----------
  const costas = (rows, op) => placa('tronco', 'carapaca', D(rows), { esp: 0.09, bisel: 0.012, ...op });
  pinta((d, y) => [0.3 * sm(y, 300, 262), 0, 0.52, 0]);
  costas([[[3, 246, 1268], [22, 250, 1264], [40, 262, 1276]], [[3, 251, 1300], [26, 256, 1302], [52, 268, 1306]], [[3, 262, 1334], [30, 272, 1336], [62, 283, 1328]], [[3, 284, 1358], [30, 286, 1356], [84, 300, 1330]], [[3, 296, 1362], [28, 294, 1360], [86, 320, 1332]]], { esp: 0.12 });
  // escápulas e dorsais
  pinta((d, y) => [0, 0.85, 0.5, 0]); costas([[[60, 332, 1354], [82, 326, 1346], [98, 345, 1336]], [[56, 352, 1360], [84, 356, 1356], [105, 368, 1336]], [[52, 380, 1356], [72, 392, 1352], [94, 386, 1338]]], { esp: 0.07 });
  pinta((d, y) => [0.55 * sm(y, 412, 394) * sm(d, 95, 60), 0, 0.46, 0]); costas([[[48, 392, 1358], [64, 398, 1352], [94, 406, 1334]], [[34, 412, 1358], [62, 420, 1354], [101, 424, 1330]], [[24, 436, 1352], [58, 446, 1346], [88, 442, 1328]], [[42, 460, 1344], [58, 466, 1341], [70, 467, 1328]]], { esp: 0.07 });
  pinta((d) => [0.1, 0.05, 0.46, 0]); costas([[[4, 440, 1350], [22, 437, 1351], [40, 459, 1345]], [[4, 474, 1346], [24, 474, 1346], [36, 474, 1343]], [[4, 520, 1346], [24, 520, 1346], [34, 514, 1343]]], { esp: 0.05 });
  // placas de lado, em pirâmide baixa
  const escama = (l, bico, t = 0.5, a = 0.2, w = 'Spine2') => { pinta((d, y, p) => [a, 0, t, 0]); gema(l, bico, w, { par: true, f: dq, peca: 'tronco', fundo: 1.6 }); };
  escama([[35, 285, 1352], [21, 292, 1358], [33, 318, 1366], [54, 330, 1360], [84, 324, 1338], [62, 293, 1342]], [57, 298, 1366], 0.52, 0.3);
  escama([[73, 330, 1350], [40, 324, 1364], [21, 338, 1370], [28, 368, 1371], [45, 377, 1364], [73, 351, 1350]], [49, 358, 1380], 0.52, 0.22);
  escama([[49, 379, 1360], [32, 370, 1368], [19, 380, 1370], [23, 407, 1364], [34, 414, 1358], [48, 397, 1354]], [32, 380, 1376], 0.5, 0.3);
  // coluna: pipas ácidas em cima, vértebras em escama embaixo
  const pipa = (t, l, y0, yb, y1, p0, pb, p1, a, w = coluna, q = 16) => { pinta((d) => [a - (a > 0.9 ? 0.1 : 0.55) * sm(d, 3, 14), 0, t, 0]); rocha('tronco', 'coluna', [[0, y0, p0], [l, yb, pb - q], [-l, yb, pb - q], [0, y1, p1], [0, yb, pb], [0, y0 + 4, p0 - 30], [l * 0.7, yb, pb - 44], [-l * 0.7, yb, pb - 44], [0, y1 - 6, p1 - 26]].map((k) => Object.assign(dq(k), { w })), 'Spine2', unico); };
  pipa(0.5, 22, 238, 256, 264, 1288, 1302, 1306, 1, 'Spine2:.6 Neck:.4'); pipa(0.5, 28, 252, 280, 293, 1318, 1374, 1362, 1, 'Spine2'); pipa(0.5, 30, 289, 320, 344, 1356, 1398, 1374, 1, 'Spine2'); pipa(0.48, 30, 340, 368, 391, 1370, 1390, 1392, 0.95, 'Spine2');
  for (const [l, y, y1, p, a] of [[27, 407, 427, 1374, 0.95], [25, 436, 456, 1366, 0.9], [22, 466, 483, 1361, 0.85], [21, 491, 504, 1358, 0.85], [20, 511, 523, 1357, 0.85]]) pipa(0.46, l, y - (y1 - y) - 9, y, y1, p - 9, p - 1, p + 3, a, coluna, p > 1370 ? 14 : 8);

  // ---------- cabeça: caveira com máscara ácida ----------
  const mascara = (d, y, p) => (1 - sm(p, 1196, 1222)) * (1 - 0.85 * sm(d, 18, 34));
  pinta((d, y, p) => [mascara(d, y, p), 0.55 * sm(p, 1190, 1200) * sm(p, 1222, 1212) * sm(y, 238, 226), 0.5 - 0.06 * sm(p, 1215, 1240), 0]);
  const cab = (y, l, f, t, k = 0.6) => [[[l, 0.45], [l, -0.3], [l * k, -0.92], [0, -1.02], [-l * k, -0.92], [-l, -0.3], [-l, 0.45], [-l * 0.55, 1], [0, 1.02], [l * 0.55, 1]].map(([u, v]) => dq([u, y, (f + t) / 2 + v * (t - f) / 2])), 'Head'];
  loft('cabeca', 'cranio', [cab(205, 9, 1209, 1233), cab(210, 20, 1197, 1244), cab(219, 29, 1186, 1253), cab(232, 34, 1177, 1259), cab(245, 35.5, 1174, 1258), cab(256, 35, 1176, 1242), cab(264, 31, 1183, 1226)], unico);
  // têmpora: faixa de carne e o recuo escuro embaixo dela
  pinta((d, y) => [0.1, 0.75 * sm(y, 240, 226), 0.56 - 0.14 * sm(y, 230, 244), 0]); placa('cabeca', 'tempora', D([[[31, 226, 1197], [32, 218, 1222], [32, 224, 1243]], [[36, 240, 1196], [37, 230, 1222], [36.5, 236, 1250]], [[37, 252, 1202], [38, 250, 1224], [37, 250, 1248]]]), { w: 'Head', esp: 0.03, bisel: 0.003, eixo: pz(1220) });
  // boca e vão da bochecha, escuros
  sombra(0.08); loft('cabeca', 'boca', [cab(262, 27, 1184, 1222), cab(284, 25, 1180, 1218), cab(300, 18, 1186, 1210), cab(306, 9, 1190, 1204)], unico);
  pinta(() => [0.3, 0.2, 0.09, 0], 'sombra'); placa('cabeca', 'orbita', D([[[6, 257, 1169], [16, 252, 1172], [30, 246, 1184]], [[8, 263, 1170], [19, 266, 1174], [31, 262, 1187]]]), { w: 'Head', esp: 0.02, bisel: 0.002 });
  // sobrancelha em V, nariz e maçãs do rosto
  pinta((d) => [1 - 0.55 * sm(d, 20, 34), 0, 0.52, 0]);
  placa('cabeca', 'testa', D([[[0, 206, 1197], [8, 206, 1196], [17, 211, 1191]], [[0, 222, 1178], [14, 223, 1179], [25, 228, 1184]], [[0, 239, 1168], [15, 238, 1169], [31, 240, 1181]], [[0, 253, 1165], [13, 246, 1166], [32, 243, 1184]], [[0, 260, 1165], [8, 258, 1166], [32, 247, 1186]]]), { meio: true, w: 'Head', esp: 0.05, bisel: 0.004 });
  acido(0.5); placa('cabeca', 'nariz', D([[[0, 257, 1165], [4, 258, 1167]], [[0, 264, 1168], [6, 265, 1170]], [[0, 274, 1166], [7, 275, 1168]], [[0, 285, 1171], [10, 286, 1172]]]), { meio: true, w: 'Head', esp: 0.05, bisel: 0.003 });
  pinta((d) => [1 - 0.7 * sm(d, 20, 38), 0, 0.5, 0]); placa('cabeca', 'maca', D([[[8, 264, 1170], [21, 267, 1174], [40, 256, 1196]], [[9, 275, 1169], [22, 273, 1176], [36, 266, 1198]], [[10, 286, 1172], [17, 286, 1176], [27, 274, 1186]]]), { w: 'Head', esp: 0.04, bisel: 0.004 });
  sombra(0.2); placa('cabeca', 'narina', D([[[8, 267, 1168], [11, 266, 1169]], [[3.5, 277, 1165], [5.5, 278, 1166]]]), { w: 'Head', esp: 0.012, bisel: 0.001 });
  // queixo e lados da mandíbula
  const queixo = (d) => [1 - 0.75 * sm(d, 14, 28), 0, 0.5, 0];
  pinta(queixo); rocha('cabeca', 'queixo', [[13, 298, 1181], [-13, 298, 1181], [0, 300, 1178], [12, 316, 1183], [-12, 316, 1183], [0, 312, 1178], [18, 300, 1190], [-18, 300, 1190], [16, 313, 1194], [-16, 313, 1194], [0, 319, 1190], [0, 300, 1196]].map(dq), 'Head', unico);
  placa('cabeca', 'mandibula', D([[[13, 299, 1181], [24, 291, 1194], [33, 270, 1216]], [[15, 309, 1182], [27, 300, 1196], [33, 281, 1221]], [[14, 316, 1188], [25, 305, 1202], [31, 292, 1222]]]), { w: 'Head', esp: 0.035, bisel: 0.004 });
  // dentes
  const dente = (d, y0, y1, p, r, t = 0.86) => { pinta(() => [0.8, 0, t, 0]); const s = Math.sign(y1 - y0); rocha('cabeca', 'dente', [[d - r, y0, p + 1], [d + r, y0, p + 1.5], [d, y0, p - 2.5], [d, y0, p + 4], [d, y0 + s * (Math.abs(y1 - y0)), p + 0.5]].map(dq), 'Head'); };
  dente(3.2, 283, 292, 1171, 3); dente(9.4, 284, 294, 1173, 3); dente(15.4, 284, 295, 1177, 2.9); dente(20.5, 282, 293, 1182, 2.4);
  dente(7, 302, 295, 1179, 2.6, 0.8); dente(14.5, 302, 289, 1182, 3.4, 0.8);

  // ---------- ombros ----------
  pinta((d, y, p) => [0.18 * sm(y, 340, 312) + 0.12 * sm(p, 1300, 1330), 0.28 * sm(y, 372, 398), 0.5, 0]);
  rocha('braco', 'ombro', comP([
    [96, 305, 1276], [114, 302, 1300], [97, 304, 1308], [126, 308, 1322], [128, 309, 1272], [104, 312, 1326],
    [82, 326, 1264], [81, 336, 1292], [87, 330, 1328], [143, 328, 1284], [141, 330, 1324], [120, 320, 1253], [94, 322, 1257],
    [154, 351, 1284], [152, 352, 1318], [131, 344, 1248], [100, 350, 1249], [83, 350, 1284], [90, 352, 1336], [124, 350, 1345], [146, 344, 1334],
    [84, 322, 1246], [86, 342, 1236], [94, 362, 1238], [108, 382, 1248], [120, 356, 1240],
    [156, 370, 1290], [152, 372, 1314], [134, 372, 1254], [104, 374, 1256], [94, 374, 1300], [100, 370, 1330], [130, 370, 1338],
    [151, 390, 1284], [148, 403, 1296], [130, 390, 1270], [124, 392, 1308], [110, 384, 1290],
  ], 'Arm:.85 Shoulder:.15'), 'Arm:.85 Shoulder:.15');

  // ---------- braço esquerdo ----------
  carne(0.5); loft('bracoE', 'braco', [octX(430, 385, 1302, 22, 28, 'Arm'), octX(436, 420, 1305, 25, 30, 'Arm'), octX(444, 446, 1309, 24, 29, 'Arm:.9 ForeArm:.1'), octX(458, 470, 1315, 26, 27, 'Arm:.5 ForeArm:.5'), octX(464, 492, 1311, 27, 28, 'ForeArm')], unico);
  pinta((d, y) => [0.3 * sm(y, 420, 392), 0.35 * sm(y, 440, 462), 0.52, 0]);
  rocha('bracoE', 'biceps', comX([[405, 392, 1285], [420, 386, 1271], [442, 390, 1266], [452, 400, 1284], [406, 418, 1285], [421, 420, 1265], [446, 420, 1264], [457, 425, 1284], [417, 444, 1286], [430, 446, 1271], [451, 448, 1271], [457, 452, 1288], [433, 463, 1287], [449, 465, 1287], [425, 400, 1306], [436, 440, 1306], [464, 392, 1297], [468, 416, 1284], [470, 436, 1286], [463, 458, 1292]], 'Arm'), 'Arm', unico);
  pinta((d, y) => [0.45 * sm(y, 410, 385), 0.2 * sm(y, 415, 432), 0.5, 0]);
  rocha('bracoE', 'triceps', comX([[410, 385, 1318], [426, 378, 1336], [448, 384, 1343], [461, 396, 1324], [407, 410, 1322], [424, 407, 1347], [456, 409, 1347], [469, 412, 1322], [418, 432, 1326], [436, 440, 1341], [460, 430, 1340], [470, 432, 1320], [440, 400, 1306], [448, 432, 1306], [466, 390, 1301], [472, 414, 1310], [471, 436, 1310], [465, 450, 1318]], 'Arm'), 'Arm', unico);
  pinta(() => [0.35, 0.5, 0.62, 0]); placa('bracoE', 'tendao', F([[[439, 420, 1346], [456, 418, 1344]], [[448, 446, 1343], [464, 444, 1340]], [[455, 460, 1342], [470, 456, 1338]]]), { par: false, centro: (445 - MEIO) / ESC, eixo: pz(1305), w: 'Arm:.8 ForeArm:.2', esp: 0.05, bisel: 0.006 });
  pinta((d, y) => [1 - 0.75 * sm(y, 468, 482), 0, 0.5, 0]);
  rocha('bracoE', 'cotovelo', comX([[466, 450, 1338, 'Arm:.55 ForeArm:.45'], [456, 455, 1337, 'Arm:.55 ForeArm:.45'], [483, 468, 1337], [480, 474, 1346], [459, 476, 1350], [457, 484, 1338], [482, 508, 1326], [485, 490, 1330], [470, 498, 1338], [466, 470, 1318], [476, 490, 1314]], 'ForeArm:.8 Arm:.2'), 'ForeArm', unico);
  pinta((d, y) => [0, 0.55 * sm(y, 480, 446), 0.5, 0]);
  rocha('bracoE', 'supinador', comX([[455, 440, 1286, 'Arm'], [468, 442, 1292, 'Arm'], [462, 446, 1304, 'Arm'], [447, 462, 1284, 'Arm:.4 ForeArm:.6'], [479, 466, 1294, 'Arm:.4 ForeArm:.6'], [482, 470, 1310, 'Arm:.4 ForeArm:.6'], [462, 468, 1276, 'Arm:.4 ForeArm:.6'], [450, 498, 1280], [464, 502, 1266], [484, 500, 1276], [474, 528, 1266], [486, 520, 1288], [456, 480, 1310]], 'ForeArm'), 'ForeArm', unico);
  // antebraço: o ácido toma conta em direção à mão
  const DES = (y) => sm(y, 486, 572);
  pinta((d, y, p, x) => [DES(y) * (0.92 + 0.2 * sm(p, 1300, 1262)), 0.2 * sm(y, 486, 470), 0.5, 0]);
  loft('antebracoE', 'antebraco', [octX(468, 470, 1310, 24, 30, 'ForeArm:.75 Arm:.25'), octX(476, 492, 1303, 27, 34, 'ForeArm'), octX(479, 515, 1297, 26, 33, 'ForeArm'), octX(483, 540, 1289, 23, 28, 'ForeArm'), octX(488, 562, 1277, 19, 25, 'ForeArm'), octX(491, 580, 1267, 20, 23, 'ForeArm'), octX(491, 590, 1262, 19, 21, 'ForeArm:.6 LeftHand:.4'), octX(491, 598, 1257, 17, 19, 'LeftHand')], unico);
  pinta((d, y) => [0.75 * DES(y + 6) + 0.1, 0.12, 0.42, 0]); loft('antebracoE', 'antebraco', [octX(447, 478, 1311, 11, 22, 'ForeArm:.85 Arm:.15'), octX(449, 498, 1305, 13, 28, 'ForeArm'), octX(454, 520, 1299, 13, 26, 'ForeArm'), octX(464, 540, 1290, 11, 19, 'ForeArm'), octX(471, 562, 1278, 7, 12, 'ForeArm')], unico);

  // mão esquerda
  const LM = 'LeftHand';
  pinta((d, y) => [0.95, 0, 0.5 - 0.05 * sm(y, 620, 645), 0]);
  loft('maoE', 'mao', [
    [[[474, 588, 1250], [476, 588, 1273], [490, 589, 1281], [506, 589, 1277], [511, 588, 1262], [508, 587, 1247], [494, 588, 1241], [481, 588, 1242]].map(q), 'LeftHand:.7 LeftForeArm:.3'],
    [[[476, 606, 1238], [478, 606, 1272], [492, 607, 1280], [506, 608, 1277], [511, 607, 1256], [509, 606, 1232], [500, 606, 1223], [486, 606, 1225]].map(q), LM],
    [[[484, 630, 1224], [484, 630, 1266], [496, 632, 1274], [508, 634, 1271], [515, 636, 1246], [511, 634, 1221], [504, 632, 1213], [493, 630, 1215]].map(q), LM],
    [[[490, 645, 1220], [489, 646, 1264], [498, 648, 1271], [506, 648, 1267], [510, 648, 1246], [507, 646, 1222], [502, 645, 1214], [495, 644, 1215]].map(q), LM],
  ], unico);
  const FORA = V(0.95, 0, 0.2);
  for (const n of ['Index', 'Middle', 'Ring', 'Pinky', 'Thumb']) {
    const l = DEDOS['LeftHand' + n], b = (i) => 'LeftHand' + n + i, r = { Pinky: 0.84, Thumb: 1 }[n] || 0.95, P = n === 'Thumb', c = P ? V(-0.3, 0.2, 0.93) : FORA, m = (i, j, t) => l[i].map((x, k) => x + (l[j][k] - x) * t), e = l[2], E = m(2, 3, 0.18);
    acido(0.5, 0.85);
    tubo('maoE', 'dedo', [[...m(0, 1, P ? -0.35 : -0.25), 8 * r, 9 * r, P ? LM : 'LeftHand:.8 ' + b(1) + ':.2'], [...m(0, 1, 0.12), 8.4 * r, 9.4 * r, `LeftHand:.4 ${b(1)}:.6`], [...m(0, 1, 0.55), 7 * r, 7.4 * r, b(1)], [...m(0, 1, 0.92), 7.8 * r, 8.4 * r, `${b(1)}:.6 ${b(2)}:.4`], [...m(1, 2, 0.35), 6.8 * r, 7.2 * r, b(2)], [...e, 7 * r, 7.4 * r, `${b(2)}:.5 ${b(3)}:.5`], [...E, 5.5 * r, 5.8 * r, b(3)]], c);
    acido(0.4, 0.8); tubo('maoE', 'unha', [[...m(2, 3, -0.02), 6.4 * r, 7 * r, b(3)], [...m(2, 3, 0.4), 4.6 * r, 5.2 * r, b(3)], [...l[3], 0.4, 0.4, b(3)]], c, { perfil: QUATRO });
  }

  // ---------- braço direito mutado: carne porosa, faixa de couro e cristais ----------
  const PORO = 1, mutada = (t) => pinta(() => [0, 1, t, PORO], 'junta'), RF = 'RightForeArm';
  mutada(0.52); loft('bracoD', 'braco', [octX(176, 384, 1301, 22, 28, 'RightArm'), octX(168, 418, 1304, 28, 32, 'RightArm'), octX(155, 446, 1309, 29, 31, 'RightArm:.9 RightForeArm:.1'), octX(143, 470, 1311, 30, 31, 'RightArm:.5 RightForeArm:.5'), octX(137, 492, 1302, 32, 33, RF)], unico);
  pinta((d, y) => [0.3 * sm(y, 420, 392), 0.45 * sm(y, 436, 462), 0.52, 0]);
  rocha('bracoD', 'biceps', comX([[205, 392, 1285], [190, 386, 1270], [168, 390, 1264], [152, 400, 1284], [205, 418, 1285], [189, 420, 1263], [163, 420, 1262], [147, 425, 1284], [194, 445, 1286], [178, 447, 1270], [157, 449, 1270], [151, 455, 1288], [177, 463, 1287], [160, 468, 1287], [185, 400, 1306], [175, 440, 1306], [143, 392, 1297], [134, 416, 1284], [133, 436, 1286], [138, 456, 1292]], 'RightArm'), 'RightArm', unico);
  pinta((d, y) => [0.4 * sm(y, 410, 385), 0.25 * sm(y, 415, 432), 0.5, 0]);
  rocha('bracoD', 'triceps', comX([[200, 385, 1318], [184, 378, 1337], [160, 384, 1345], [146, 396, 1324], [203, 410, 1322], [186, 407, 1348], [152, 409, 1349], [131, 412, 1324], [192, 432, 1326], [174, 440, 1342], [148, 430, 1342], [130, 432, 1322], [170, 400, 1306], [162, 432, 1306], [141, 390, 1301], [131, 414, 1310], [128, 434, 1310], [130, 446, 1318]], 'RightArm'), 'RightArm', unico);
  pinta(() => [0.3, 0.6, 0.6, 0.6]); placa('bracoD', 'tendao', F([[[171, 420, 1347], [153, 418, 1346]], [[162, 446, 1345], [144, 444, 1342]], [[150, 460, 1344], [136, 456, 1340]]]), { par: false, centro: (165 - MEIO) / ESC, eixo: pz(1305), w: 'RightArm:.8 RightForeArm:.2', esp: 0.05, bisel: 0.006 });
  pinta((d, y) => [1 - 0.7 * sm(y, 468, 484), 0, 0.5, 0]);
  rocha('bracoD', 'cotovelo', comX([[133, 451, 1340, 'RightArm:.55 RightForeArm:.45'], [144, 453, 1340, 'RightArm:.55 RightForeArm:.45'], [117, 469, 1338], [120, 476, 1348], [136, 478, 1353], [146, 472, 1342], [119, 490, 1332], [125, 512, 1326], [144, 487, 1334], [130, 498, 1340], [134, 470, 1316], [128, 492, 1312]], 'RightForeArm:.8 RightArm:.2'), RF, unico);
  pinta((d, y) => [0, 0.95 - 0.5 * sm(y, 456, 490), 0.52, 0.8]);
  rocha('bracoD', 'supinador', comX([[154, 440, 1286, 'RightArm'], [140, 442, 1290, 'RightArm'], [146, 446, 1304, 'RightArm'], [160, 464, 1282, 'RightArm:.4 RightForeArm:.6'], [122, 462, 1292, 'RightArm:.4 RightForeArm:.6'], [118, 468, 1310, 'RightArm:.4 RightForeArm:.6'], [142, 468, 1272, 'RightArm:.4 RightForeArm:.6'], [152, 498, 1266], [136, 500, 1256], [116, 496, 1266], [130, 520, 1254], [150, 480, 1310]], RF), RF, unico);
  // antebraço: a carne aparece na frente e por dentro; o couro toma as costas
  pinta((d, y, p, x) => { const k = sm(p + 1.1 * Math.max(0, 108 - MEIO - x), 1262, 1306) * sm(y, 640, 600); return [0.25 * k * sm(y, 520, 590), 1 - 0.85 * k, 0.5, PORO * (1 - 0.6 * k)]; }, 'junta');
  const ANTE = [[140, 466, 1309, 27, 29, 'RightForeArm:.75 RightArm:.25'], [134, 488, 1294, 35, 32, RF], [128, 514, 1288, 41, 35, RF], [119, 540, 1283, 36, 38, RF], [113, 562, 1270, 31, 37, RF], [110, 584, 1254, 28, 42, RF], [111, 603, 1245, 28, 42, 'RightForeArm:.6 RightHand:.4'], [112, 618, 1238, 27, 40, 'RightHand']];
  loft('antebracoD', 'antebraco', ANTE.map(([x, y, p, a, b, w]) => octX(x, y, p, a, b, w)), unico);
  const tira = (rows, op = {}) => placa('antebracoD', op.tag || 'faixa', F(rows), { par: false, w: RF, esp: 0.055, bisel: 0.009, centro: (122 - MEIO) / ESC, eixo: pz(1280), ...op });
  pinta((d, y) => [0.22 + 0.5 * sm(y, 530, 590), 0, 0.55, 0.35]);
  tira([[[122, 462, 1282], [108, 459, 1290], [98, 466, 1308]], [[128, 486, 1259], [110, 487, 1256], [93, 486, 1271]], [[128, 510, 1249], [109, 511, 1243], [88, 515, 1259]], [[118, 535, 1238], [104, 537, 1236], [86, 542, 1250]], [[116, 562, 1224], [103, 563, 1223], [86, 568, 1238]], [[121, 584, 1204], [104, 588, 1202], [86, 592, 1219]], [[134, 593, 1204], [113, 604, 1198], [97, 610, 1208]]]);
  pinta((d, y) => [0.3 * sm(y, 525, 505), 0.1, 0.44, 0.2]);
  rocha('antebracoD', 'faixa', comX([[162, 488, 1276], [150, 488, 1262], [171, 492, 1294], [174, 506, 1296], [173, 524, 1290], [164, 506, 1262], [150, 508, 1250], [161, 530, 1258], [148, 534, 1246], [156, 550, 1268], [146, 556, 1248], [142, 578, 1236], [146, 540, 1300], [140, 500, 1290]], RF), RF, unico);
  acido(0.46); tira([[[152, 500, 1247], [156, 502, 1250]], [[148, 520, 1245], [158, 518, 1250]], [[150, 526, 1246], [153, 525, 1248]]], { tag: 'mancha', esp: 0.012, bisel: 0.001 });
  pinta((d, y) => [0.2 * sm(y, 500, 560), 0.05, 0.48, 0.25]);
  tira([[[166, 488, 1316], [146, 500, 1326], [124, 512, 1326], [100, 494, 1318]], [[168, 524, 1312], [147, 530, 1324], [120, 535, 1326], [92, 522, 1316]], [[149, 552, 1306], [130, 556, 1320], [110, 562, 1318], [86, 556, 1304]], [[124, 580, 1300], [112, 590, 1304], [98, 596, 1300], [84, 588, 1286]]]);

  // cristais do braço direito
  const cristal = (l, bico, w = RF, op) => { pinta(() => [0, 0, 0.5, 0]); gema(l, bico, w, op); };
  const espigao = (l, bico) => { pinta(() => [0, 0, 0.5, 0]); rocha('cravos', 'gema', comX([...l, bico], RF), RF, unico); };
  espigao([[103, 462, 1318], [94, 482, 1312], [80, 507, 1318], [78, 516, 1326], [73, 470, 1362], [76, 500, 1352], [92, 455, 1346], [98, 490, 1324], [104, 480, 1330]], [95, 419, 1384]);
  espigao([[73, 521, 1318], [80, 540, 1310], [72, 562, 1300], [74, 574, 1294], [59, 541, 1348], [66, 560, 1326], [84, 530, 1322], [86, 556, 1300]], [59, 510, 1368]);
  cristal([[93, 478, 1284], [109, 496, 1255], [101, 515, 1248], [89, 506, 1268]], [95, 496, 1243]);
  cristal([[81, 508, 1290], [93, 544, 1246], [84, 546, 1262], [74, 534, 1284]], [77, 528, 1255]);
  cristal([[80, 564, 1272], [87, 601, 1222], [77, 628, 1226], [68, 607, 1254]], [70, 602, 1229]);
  cristal([[72, 566, 1290], [70, 600, 1262], [66, 634, 1256], [68, 626, 1282]], [59, 612, 1276], 'RightForeArm:.7 RightHand:.3');
  cristal([[98, 505, 1318], [90, 526, 1318], [100, 548, 1316], [110, 528, 1322]], [99, 524, 1332]);
  cristal([[96, 580, 1302], [80, 605, 1290], [88, 630, 1280], [106, 606, 1300]], [90, 602, 1312], 'RightForeArm:.7 RightHand:.3');

  // garra: a mão, três dedos e o polegar
  const RM = 'RightHand';
  mutada(0.55);
  loft('maoD', 'mao', [
    [[[142, 606, 1212], [142, 612, 1268], [122, 614, 1286], [96, 612, 1284], [82, 610, 1262], [82, 606, 1220], [98, 600, 1200], [124, 598, 1196]].map(q), 'RightHand:.6 RightForeArm:.4'],
    [[[130, 634, 1190], [128, 640, 1256], [112, 642, 1270], [86, 640, 1268], [73, 636, 1244], [74, 630, 1196], [92, 624, 1176], [118, 624, 1176]].map(q), RM],
    [[[116, 664, 1178], [116, 666, 1244], [102, 668, 1256], [80, 668, 1254], [68, 666, 1236], [70, 660, 1188], [86, 656, 1168], [106, 656, 1167]].map(q), RM],
    [[[110, 682, 1176], [109, 684, 1240], [98, 686, 1248], [82, 686, 1247], [71, 684, 1234], [73, 680, 1186], [86, 676, 1172], [102, 676, 1170]].map(q), RM],
  ], unico);
  // costas da garra: couro com cristais nos nós
  pinta((d, y) => [0.35, 0.1, 0.5, 0.35]); placa('maoD', 'dorso', F([[[84, 602, 1212], [76, 606, 1238], [74, 608, 1265], [82, 610, 1291]], [[69, 632, 1200], [65, 634, 1222], [64, 636, 1248], [72, 640, 1275]], [[66, 656, 1190], [62, 662, 1212], [60, 664, 1236], [66, 668, 1259]]]), { par: false, w: RM, esp: 0.05, bisel: 0.01, centro: (112 - MEIO) / ESC, eixo: pz(1230) });
  cristal([[90, 630, 1178], [101, 652, 1167], [90, 678, 1169], [75, 656, 1190]], [86, 652, 1156], RM);
  cristal([[80, 640, 1228], [84, 662, 1206], [77, 684, 1208], [66, 672, 1234]], [66, 660, 1206], RM);
  cristal([[70, 640, 1254], [68, 664, 1238], [66, 684, 1238], [62, 676, 1258]], [55, 667, 1246], RM);
  const DF = V(-0.95, 0.1, 0.3);
  /** Dedo de carne que vira garra. `g`: raios da garra na base, no meio e o quanto ela engrossa. */
  const garra = (nomes, l, [r0, r1, r2, g1, g2], c, base) => {
    const w = (i, k = 1) => nomes.map((n) => `RightHand${n}${i}:${k / nomes.length}`).join(' '), m = (i, j, t) => l[i].map((x, k) => x + (l[j][k] - x) * t);
    pinta((d, y, p) => [0, 0.9, 0.62, 0.5], 'junta'); tubo('maoD', 'dedo', [[...m(0, 1, base), r0, r0 * 1.1, RM], [...m(0, 1, 0.1), r0 * 1.05, r0 * 1.15, `RightHand:.4 ${w(1, 0.6)}`], [...m(0, 1, 0.6), r1, r1 * 1.05, w(1)], [...m(0, 1, 1.0), r2, r2 * 1.05, `${w(1, 0.5)} ${w(2, 0.5)}`], [...m(1, 2, 0.3), r2 * 0.8, r2 * 0.8, w(2)]], c);
    acido(0.5); tubo('maoD', 'unha', [[...m(0, 1, 0.86), g1 * 0.9, g1, `${w(1, 0.4)} ${w(2, 0.6)}`], [...m(1, 2, 0.12), g1, g1 * 1.12, w(2)], [...m(1, 2, 0.92), g2, g2 * 1.15, `${w(2, 0.5)} ${w(3, 0.5)}`], [...m(2, 3, 0.45), g2 * 0.66, g2 * 0.75, w(3)], [...l[3], 0.5, 0.5, w(3)]], c, { perfil: QUATRO });
  };
  garra(['Index'], DEDOS.RightHandIndex, [18, 16, 17, 21, 19], DF, -0.35);
  garra(['Middle'], DEDOS.RightHandMiddle, [15, 13, 13, 17, 16], DF, -0.35);
  garra(['Ring', 'Pinky'], DEDOS.RightHandRing.map((a, i) => a.map((x, k) => (x + DEDOS.RightHandPinky[i][k]) / 2)), [15, 12, 12, 14, 12], DF, -0.35);
  garra(['Thumb'], DEDOS.RightHandThumb, [15, 12, 12, 13, 12], V(-0.2, 0.75, 0.6), -0.4);

  // ---------- cristais do tronco e dos ombros: o lado direito é mais tomado ----------
  cristal([[260, 257, 1322], [239, 285, 1340], [211, 282, 1328], [220, 270, 1294], [250, 258, 1296]], [217, 238, 1336], 'Spine2:.8 RightShoulder:.2', { fundo: 0.3 });
  cristal([[210, 276, 1338], [207, 300, 1344], [176, 309, 1330], [182, 297, 1298], [207, 280, 1298]], [176, 273, 1337], 'Spine2:.5 RightShoulder:.5', { fundo: 0.3 });
  cristal([[357, 268, 1334], [374, 288, 1342], [391, 295, 1328], [381, 285, 1296], [358, 271, 1298]], [385, 264, 1336], 'Spine2:.6 LeftShoulder:.4', { fundo: 0.3 });
  const OD = 'RightArm:.85 RightShoulder:.15', OE = 'LeftArm:.85 LeftShoulder:.15';
  cristal([[176, 322, 1266], [164, 308, 1284], [150, 318, 1312], [146, 338, 1306], [151, 346, 1286], [167, 336, 1270]], [143, 309, 1290], OD, { fundo: 0.6 });
  cristal([[194, 336, 1236], [174, 340, 1241], [166, 361, 1243], [187, 358, 1237]], [180, 349, 1227], OD);
  cristal([[150, 350, 1274], [146, 358, 1280], [150, 364, 1276], [154, 357, 1270]], [146, 357, 1271], OD);
  cristal([[146, 340, 1328], [150, 352, 1336], [148, 368, 1326], [146, 354, 1316]], [129, 353, 1328], OD, { fundo: 0.6 });
  cristal([[182, 324, 1340], [176, 333, 1344], [182, 340, 1345], [190, 334, 1343]], [181, 333, 1351], OD);
  cristal([[414, 305, 1288], [424, 316, 1276], [444, 328, 1292], [436, 318, 1318], [420, 306, 1314]], [435, 302, 1300], OE, { fundo: 0.6 });
  cristal([[447, 326, 1286], [451, 336, 1300], [457, 354, 1292], [452, 340, 1278]], [463, 334, 1290], OE, { fundo: 0.6 });
  cristal([[411, 329, 1240], [420, 334, 1242], [421, 345, 1242], [412, 340, 1240]], [417, 337, 1230], OE);
  // antebraço esquerdo
  const AE = 'ForeArm';
  cristal([[498, 482, 1300], [503, 500, 1298], [500, 511, 1284], [493, 496, 1282]], [506, 496, 1288], AE); cristal([[492, 462, 1322], [500, 484, 1322], [506, 500, 1304], [494, 481, 1300]], [507, 480, 1312], AE);
  cristal([[501, 508, 1316], [505, 526, 1312], [502, 541, 1294], [498, 527, 1292]], [509, 526, 1303], AE); rocha('cravos', 'gema', comX([[488, 474, 1326], [500, 480, 1324], [494, 508, 1326], [502, 492, 1342], [486, 494, 1336], [499, 460, 1358]], AE), AE, unico);

  // ---------- pernas ----------
  const groin = 'Hips:.5 UpLeg:.5';
  pinta((d, y, p) => (p > 1285 && y < 626 ? [0, 0, 0.18, 0] : [0, 1, 0.42, 0]), 'junta');
  loft('quadril', 'quadril', [oct(0, 548, 1284, 70, 54, 'Hips'), oct(0, 575, 1284, 74, 54, 'Hips'), oct(0, 602, 1284, 56, 48, 'Hips'), oct(0, 626, 1284, 28, 34, 'Hips')], unico);
  loft('coxa', 'coxa', [oct(56, 575, 1282, 30, 44, groin), oct(60, 612, 1276, 35, 46, 'UpLeg:.75 Hips:.25'), oct(66, 655, 1272, 33, 42, 'UpLeg'), oct(71, 696, 1268, 32, 35, 'UpLeg'), oct(76, 726, 1270, 29, 28, 'UpLeg:.75 Leg:.25'), oct(80, 752, 1278, 26, 27, 'UpLeg:.4 Leg:.6'), oct(84, 780, 1288, 28, 29, 'Leg')]);
  const COX = 'UpLeg', anel = (y, l, w) => [l.map(([d, p, dy = 0]) => dq([d, y + dy, p])), w];
  pinta((d, y, p) => [0.12 * sm(y, 660, 600) * sm(p, 1300, 1260), 0.22 * sm(y, 700, 734), 0.5, 0]);
  loft('coxa', 'vasto', [ // a massa de couro cobre a frente, o lado e as costas da coxa; por dentro fica a carne
    anel(566, [[48, 1242], [70, 1240], [86, 1252], [94, 1282], [88, 1312], [72, 1328], [48, 1324]], 'UpLeg:.6 Hips:.4'),
    anel(614, [[43, 1230], [70, 1223], [97, 1236], [106, 1276], [101, 1312], [74, 1326], [47, 1322]], 'UpLeg:.9 Hips:.1'),
    anel(655, [[38, 1232], [66, 1221], [98, 1233], [109, 1272], [104, 1306], [78, 1318], [49, 1312]], COX),
    anel(690, [[41, 1236], [72, 1223], [101, 1234], [109, 1268], [104, 1296], [82, 1306], [57, 1302]], COX),
    anel(714, [[50, 1246], [76, 1229], [101, 1238], [106, 1266], [101, 1290], [84, 1297, -6], [68, 1294]], 'UpLeg:.95 Leg:.05'),
    anel(742, [[62, 1262], [84, 1240], [102, 1250], [103, 1268], [97, 1280], [89, 1282, -8], [84, 1272]], 'UpLeg:.8 Leg:.2'),
  ]);
  pinta((d, y) => [0.2 * sm(y, 680, 620), 0.1, 0.54, 0]);
  loft('coxa', 'reto', [ // músculo da frente, em gota
    anel(588, [[72, 1232], [76, 1230], [81, 1233], [76, 1248], [70, 1244]], 'UpLeg:.7 Hips:.3'),
    anel(610, [[62, 1224], [75, 1217], [90, 1228], [75, 1250], [58, 1244]], 'UpLeg:.9 Hips:.1'),
    anel(650, [[54, 1223], [69, 1214], [87, 1225], [70, 1248], [50, 1244]], COX),
    anel(684, [[56, 1228], [67, 1219], [79, 1227], [67, 1246], [53, 1244]], COX),
    anel(712, [[66, 1238], [68, 1235], [71, 1237], [68, 1246], [65, 1246]], COX),
  ]);
  loft('coxa', 'posterior', [
    anel(596, [[60, 1328], [72, 1332], [92, 1318], [76, 1304], [58, 1306]], 'UpLeg:.8 Hips:.2'),
    anel(646, [[62, 1318], [76, 1325], [97, 1312], [80, 1296], [60, 1298]], COX),
    anel(686, [[68, 1305], [80, 1312], [97, 1302], [84, 1288], [66, 1290]], COX),
    anel(712, [[76, 1298], [84, 1300], [93, 1295], [84, 1284], [76, 1286]], COX),
  ]);
  // manchas ácidas
  acido(0.42, 0.85); for (const [d, y, p, r, h] of [[88, 646, 1224, 3, 9], [64, 684, 1222, 3, 10]]) placa('coxa', 'mancha', D([[[d - 1, y - h, p + 1], [d + 1, y - h, p + 1]], [[d - r, y, p - 1], [d + r, y, p - 1]], [[d - 1, y + h, p + 1], [d + 1, y + h, p + 1]]]), { w: COX, esp: 0.012, bisel: 0.001, centro: 70 / ESC, eixo: pz(1270) });
  // joelho
  pinta((d, y) => [0.62 - 0.35 * sm(y, 740, 752), 0, 0.5, 0]);
  rocha('canela', 'joelho', comP([[95, 712, 1238, 'UpLeg:.6 Leg:.4'], [81, 713, 1238, 'UpLeg:.6 Leg:.4'], [103, 722, 1250, 'UpLeg:.6 Leg:.4'], [75, 728, 1250, 'UpLeg:.6 Leg:.4'], [112, 740, 1254], [66, 742, 1254], [103, 743, 1227], [81, 748, 1225], [111, 754, 1252], [74, 766, 1250], [106, 770, 1248], [93, 784, 1252], [90, 725, 1264, 'UpLeg:.6 Leg:.4'], [92, 768, 1268]], 'UpLeg:.4 Leg:.6'), 'UpLeg:.4 Leg:.6');
  // canela: um bloco só, com a barriga da perna por cima, atrás
  pinta((d, y, p) => [0.06, 0.45 * sm(y, 818, 850) * sm(y, 915, 896) * Math.max(sm(p, 1286, 1300) * sm(p, 1326, 1312), sm(p, 1290, 1276) * sm(d, 108, 100)), 0.47, 0]);
  const pern = (y, d0, d1, f, t, w = 'Leg') => { const a = (d0 + d1) / 2, r = (d1 - d0) / 2, p = (f + t) / 2, b = (t - f) / 2; return [[[1, 0.45], [1, -0.35], [0.5, -0.86], [0.05, -1.04], [-0.5, -0.84], [-1, -0.3], [-1, 0.45], [-0.45, 1], [0.45, 1]].map(([u, v]) => dq([a + u * r, y, p + v * b])), w]; };
  loft('canela', 'canela', [pern(762, 62, 108, 1258, 1306), pern(796, 54, 125, 1259, 1326), pern(818, 59, 123, 1264, 1326), pern(845, 73, 119, 1271, 1323), pern(880, 79, 120, 1277, 1326), pern(898, 78, 122, 1277, 1329), pern(912, 74, 128, 1272, 1335), pern(921, 78, 124, 1277, 1330)]);
  pinta((d, y) => [0.38 * sm(y, 806, 792) + 0.05, 0, 0.53, 0]);
  placa('canela', 'panturrilha', D([[[84, 764, 1316], [98, 750, 1310], [112, 744, 1296]], [[84, 784, 1331], [105, 780, 1331], [121, 782, 1308]], [[84, 803, 1336], [111, 806, 1333], [127, 797, 1312]], [[86, 822, 1332], [106, 836, 1328], [121, 828, 1308]]]), { w: 'Leg', esp: 0.06, bisel: 0.008, centro: 90 / ESC, eixo: pz(1290) });
  placa('canela', 'panturrilha', D([[[81, 765, 1316], [70, 752, 1310], [60, 748, 1296]], [[81, 784, 1331], [66, 782, 1328], [53, 786, 1306]], [[81, 803, 1335], [64, 808, 1331], [51, 805, 1310]], [[83, 822, 1332], [72, 836, 1327], [62, 832, 1308]]]), { w: 'Leg', esp: 0.05, bisel: 0.008, centro: 90 / ESC, eixo: pz(1290) });

  acido(0.42, 0.9); placa('canela', 'mancha', D([[[125, 808, 1288], [125, 808, 1292]], [[125.5, 820, 1288], [125.5, 818, 1297]], [[122, 844, 1303], [122, 843, 1306]]]), { w: 'Leg', esp: 0.012, bisel: 0.001, centro: 90 / ESC, eixo: pz(1290) });

  // ---------- armadura escura: cinto, tasseta e saiote em camadas, com friso claro na borda ----------
  const antes = tris.length, FRISO = [0.2, 0.35, 0.7, 0];
  const metal = (t = 0.5) => pinta((d) => [0, 0, t, 0]), arm = (slot, rows, op) => placa(slot, 'placa', D(rows), { w: 'Hips', esp: 0.035, bisel: 0.013, borda: FRISO, ...op });
  metal(0.46);
  const cinto = [[36, 1217, 536, 556], [50, 1223, 515, 547], [67, 1240, 498, 531], [82, 1268, 497, 526], [83, 1296, 497, 526], [72, 1330, 499, 531], [52, 1350, 507, 538], [36, 1356, 513, 535]];
  arm('cinturao', [cinto.map(([d, p, a]) => [d, a, p]), cinto.map(([d, p, , b]) => [d * 1.015, b, p])], { esp: 0.05 });
  metal(0.54); arm('cinturao', [[[0, 522, 1216], [3, 524, 1216]], [[0, 538, 1206], [22, 538, 1215]], [[0, 555, 1206], [3, 553, 1207]]], { meio: true, bisel: 0.006 });
  arm('cinturao', [[[0, 519, 1357], [24, 508, 1356], [36, 514, 1350]], [[0, 534, 1362], [22, 526, 1360], [34, 531, 1353]], [[0, 550, 1359], [16, 541, 1358], [30, 534, 1354]]], { meio: true });
  metal(0.48); arm('cinturao', [[[0, 556, 1204], [21, 541, 1208], [39, 531, 1218]], [[0, 576, 1202], [20, 562, 1206], [38, 549, 1217]], [[0, 597, 1206], [18, 583, 1209], [35, 567, 1218]]], { meio: true, bisel: 0.016 });
  arm('cinturao', [[[0, 551, 1358], [33, 532, 1356], [51, 541, 1348]], [[0, 572, 1362], [30, 556, 1359], [50, 555, 1349]], [[0, 593, 1361], [26, 580, 1358], [48, 566, 1350]]], { meio: true, bisel: 0.016 });
  const pano = (n, y0) => (p) => { const k = sm(fy(y0) - p.y, 0, 0.12); return new Map([[J.Hips, 1 - k], [J[n], k]].filter(([, x]) => x > 0.001)); };
  metal(0.44); arm('tanga', [[[0, 584, 1213], [18, 574, 1214], [34, 560, 1220]], [[0, 616, 1211], [18, 604, 1213], [31, 594, 1219]], [[0, 640, 1211], [15, 628, 1213], [27, 616, 1218]]], { meio: true, w: pano('PanoF', 580), bisel: 0.016 });
  arm('tanga', [[[0, 628, 1217], [25, 610, 1221]], [[0, 662, 1215], [25, 640, 1220]], [[0, 696, 1216], [24, 667, 1220]]], { meio: true, w: pano('PanoF', 580), bisel: 0.016 });
  metal(0.5); arm('tanga', [[[0, 582, 1352], [24, 572, 1351], [45, 564, 1344]], [[0, 616, 1354], [22, 604, 1352], [41, 594, 1345]], [[0, 648, 1353], [20, 632, 1351], [38, 617, 1345]]], { meio: true, w: pano('PanoT', 575), bisel: 0.016 });
  metal(0.36); arm('tanga', [[[0, 610, 1344], [23, 606, 1342]], [[0, 645, 1344], [23, 640, 1342]], [[0, 696, 1342], [23, 673, 1341]]], { meio: true, w: pano('PanoT', 575), bisel: 0.006, borda: null });
  const LADO = (a) => (p) => { const k = a * sm(fy(560) - p.y, 0, 0.14); return new Map([[J.Hips, 1 - k], [J.LeftUpLeg, k]].filter(([, x]) => x > 0.001)); };
  const camada = (rows, a, t) => { metal(t); placa('placas', 'placa', D(rows), { w: LADO(a), esp: 0.04, bisel: 0.015, borda: FRISO, eixo: pz(1286) }); };
  camada([[[86, 604, 1238], [106, 606, 1250], [114, 612, 1288], [108, 606, 1326], [88, 604, 1336]], [[94, 639, 1240], [112, 646, 1252], [123, 661, 1286], [114, 646, 1324], [96, 640, 1334]]], 0.72, 0.4);
  camada([[[74, 576, 1234], [100, 576, 1246], [108, 582, 1288], [102, 576, 1330], [76, 574, 1340]], [[82, 608, 1234], [109, 614, 1246], [119, 622, 1288], [111, 614, 1330], [84, 609, 1340]]], 0.62, 0.44);
  camada([[[57, 549, 1232], [78, 531, 1244], [88, 525, 1288], [78, 528, 1334], [57, 545, 1346]], [[64, 565, 1230], [92, 556, 1242], [101, 554, 1288], [92, 554, 1336], [64, 562, 1348]], [[71, 580, 1232], [103, 582, 1242], [113, 586, 1288], [105, 583, 1336], [72, 578, 1347]]], 0.5, 0.47);
  const equipamento = tris.splice(antes); estado.folha = null;

  // ---------- pés: desenhados na pose T, apontados para a frente (u para fora, h altura, v para a ponta), em pixels ----------
  const Fo = onde('Foot'); Fo.x -= CX; const pe = ([u, h, v]) => V(Fo.x + u / ESC, h / ESC, Fo.z + v / ESC);
  const semPose = (f) => { estado.mix = () => f; };
  estado.zona = 'principal'; semPose([0.05, 0, 0.46, 0]);
  const arco = (v, a, h0, h1, w, { u = 0, k = 0.6, sobe = 0 } = {}) => [[[-1, 0], [-1, k * 0.8], [-0.6, 1], [0.5, 0.94], [1, k * 0.7], [1, 0]].map(([x, y]) => pe([u + x * a, h0 + y * (h1 - h0), v + y * sobe])), w];
  loft('pe', 'pe', [arco(-36, 11, 4, 34, 'Foot', { u: 2 }), arco(-29, 15, 0, 48, 'Foot', { sobe: 4, u: 2 }), arco(-6, 17, 0, 62, 'Foot', { u: 2 }), arco(18, 18, 0, 57, 'Foot', { sobe: -4, u: 2 }), arco(44, 21, 0, 43, 'Foot:.75 ToeBase:.25', { u: 1 }), arco(68, 23, 0, 30, 'Foot:.3 ToeBase:.7', { u: 0 }), arco(82, 19, 2, 22, 'ToeBase', { u: 2 })]);
  estado.zona = 'junta'; semPose([0, 1, 0.42, 0]); loft('pe', 'pe', [[40, 18, 21], [54, 20, 24], [70, 20, 23]].map(([h, a, b], i) => [OITO(0.5).map(([x, y]) => pe([x * a, h, y * b])), ['Foot', 'Foot:.8 Leg:.2', 'Foot:.4 Leg:.6'][i]]));
  for (const [u, v, a, r] of [[-19, 52, -4, 0.92], [-3, 76, 1, 0.88], [13, 88, 8, 0.82]]) {
    const s = Math.sin(a * GRAU), c = Math.cos(a * GRAU), at = (t, h, lado) => pe([u + s * t + c * lado, h, v + c * t - s * lado]), anel = (t, l, h0, h1, w) => [[[-1, 0], [-0.9, 0.7], [0, 1], [0.9, 0.7], [1, 0]].map(([x, y]) => at(t, h0 + y * (h1 - h0), x * l * r)), w];
    estado.zona = 'principal'; semPose([0.16, 0, 0.5, 0]); loft('pe', 'dedo', [anel(-26, 11, 2, 30, 'Foot:.3 ToeBase:.7'), anel(0, 12, 1, 28, 'ToeBase'), anel(16, 12, 0, 25, 'ToeBase'), anel(24, 9, 1, 20, 'ToeBase')]);
    semPose([0.95, 0, 0.5, 0]); loft('pe', 'unha', [anel(17, 9.5, 2, 21, 'ToeBase'), anel(28, 7.5, 1, 18, 'ToeBase'), anel(40, 4.5, -1, 9, 'ToeBase'), anel(50, 0.5, -3, -2, 'ToeBase')]);
  }
  // o que é equipamento e saiu desenhado antes da armadura: os cristais
  const cravos = tris.filter((t) => t.peca === 'cravos'); tris.splice(0, tris.length, ...tris.filter((t) => t.peca !== 'cravos'));

  // olhos acesos, numa peça à parte
  estado.folha = naFolha.abre; estado.mix = null; estado.zona = 'olho'; const n0 = tris.length;
  rocha('cabeca', 'olho', [[11, 264, 1169.5], [24, 254, 1174.5], [26, 258, 1177], [21, 264, 1173.5], [14, 265.5, 1170.5], [18, 260, 1177]].map(dq), 'Head'); const olhos = tris.splice(n0); estado.folha = null;

  // traço nos encontros de blocos, com os blocos inteiros e na pose da folha
  const inteiros = [...tris, ...equipamento, ...cravos].map((t) => Object.assign([...t], { vol: t.vol, zona: t.zona, peca: t.peca, tag: t.tag, lado: t.reduce((s, v) => s + v.p.x, 0) })); naFolha.marca(inteiros);
  const membro = (t) => (/^(mao|antebraco)/.test(t.peca) ? 'm' + t.peca.at(-1) : t.peca === 'cravos' && Math.abs(t.lado / 3) > 0.62 ? 'm' + (t.lado > 0 ? 'E' : 'D') : ''), braco = (t) => /^braco/.test(t.peca);
  const tracos = tracar(inteiros, { junto: (a, b) => a.tag !== 'mancha' && b.tag !== 'mancha' && (membro(a) === membro(b) || braco(a) || braco(b)), slot: (t) => (/^(cinturao|tanga|placas|cravos)$/.test(t.peca) ? t.peca : null), largura: (a, b) => (a.tag === 'dente' || b.tag === 'dente' ? 0.3 : a.peca === 'cabeca' ? 0.55 : /pescoco|gomo/.test(a.tag + b.tag) ? 0.7 : 1), abreDir: naFolha.abreDir });
  esconder(tris);
  const corpo = tris.length; tris.push(...equipamento, ...cravos); facetar(tris, 15); sombrear(tris); pincelar(tris, naFolha);
  facetar(olhos, 15);
  return { corpo: tris.slice(0, corpo), equipamento: tris.slice(corpo), tracos, olhos };
}
