// PUNHO DO TROVÃO NEGRO: elmo de visor fendido com crista azul, caveira de dentes à mostra só no ombro esquerdo, couraça em V, manoplas de folhas de aço com os nós dos dedos azuis, tabardo cobalto e capa rasgada nas costas.
// Traçado sobre a folha de três vistas (frente, lado esquerdo e costas). Coordenadas em pixels da folha: [d, y, p]. d = distância até o eixo do corpo (frente), y = altura, p = posição na vista de lado (menor = mais à frente; 1015 = eixo do corpo).
// Tudo é desenhado no lado esquerdo e espelhado, menos a caveira e a capa.
import * as T from 'three';
import { ACESO, COURO, OURO, OUROF, PANO, PANOC, PELE, PLACA, criarArmadura, fino } from './kit-armadura.mjs';
import { V, ajustarMaos, criarKit, criarPose, esconder, facetar, matrizesPunho, pincelar, sombrear, tracar } from './kit-blocos.mjs';
const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1), ACO = OURO; // o "ouro do corpo" aqui é o aço esverdeado do elmo e das molduras

const ESC = 395, PERFIL = 1015, CHAO = 1072, CX = 0.01; // px por metro, z = 0 no perfil, solas
const fy = (y) => (CHAO - y) / ESC, pz = (p) => (PERFIL - p) / ESC, dx = ([d, y, p]) => V(d / ESC, fy(y), pz(p)), sm = T.MathUtils.smoothstep, lerp = T.MathUtils.lerp;

// ---------- esqueleto: juntas na pose da folha ----------
const JUNTAS = {
  Hips: [0, 542, 1010], Spine: [0, 486, 1008], Spine1: [0, 420, 1008], Spine2: [0, 348, 1014], Neck: [0, 214, 1030], Head: [0, 178, 1016], HeadTop_End: [0, 63, 985],
  Shoulder: [46, 250, 1040], Arm: [138, 276, 1045], ForeArm: [177, 426, 1055], Hand: [217, 564, 1028],
  UpLeg: [66, 560, 1010], Leg: [108, 774, 1016], Foot: [125, 1000, 1047],
};
const S = Object.fromEntries(Object.entries(JUNTAS).map(([n, p]) => [n, dx(p)])), GRAU = Math.PI / 180;
const deBase = (x, y) => { const X1 = x.clone().normalize(), Y1 = y.clone().addScaledVector(X1, -y.dot(X1)).normalize(); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(X1, Y1, X1.clone().cross(Y1))); };
/** Giro que leva o eixo do braço (+x na pose T) para `d`, com as costas da mão viradas para fora e `giro` graus para a frente. */
const giroBraco = (d, giro) => deBase(d, V(Math.cos(giro * GRAU), 0, Math.sin(giro * GRAU)));
const giroPerna = (d, giro) => { const y = d.clone().normalize().negate(), z = V(Math.sin(giro * GRAU), 0, Math.cos(giro * GRAU)); z.addScaledVector(y, -z.dot(y)).normalize(); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(y.clone().cross(z), y, z)); };
const entre = (a, b) => S[b].clone().sub(S[a]);
/** Rotação de cada osso do lado esquerdo na pose da folha, em relação à pose T. */
const GIRO = {
  Arm: giroBraco(entre('Arm', 'ForeArm'), 0), ForeArm: giroBraco(entre('ForeArm', 'Hand'), 4), Hand: giroBraco(V(0.02, -1, 0.2), 4),
  UpLeg: giroPerna(entre('UpLeg', 'Leg'), 8), Leg: giroPerna(entre('Leg', 'Foot'), 18), Foot: giroPerna(V(0, -1, 0), 28),
};
const L = { braco: entre('Arm', 'ForeArm').length(), ante: entre('ForeArm', 'Hand').length(), coxa: entre('UpLeg', 'Leg').length(), canela: entre('Leg', 'Foot').length() };
const ERGUE = L.coxa + L.canela - (S.UpLeg.y - S.Foot.y); // com as pernas retas o corpo fica um pouco mais alto que na folha
/** Juntas na pose T. */
const TP = Object.fromEntries(Object.entries(S).map(([n, p]) => [n, p.clone().add(V(0, ERGUE, 0))]));
TP.ForeArm = TP.Arm.clone().add(V(L.braco, 0, 0)); TP.Hand = TP.ForeArm.clone().add(V(L.ante, 0, 0));
TP.Leg = TP.UpLeg.clone().add(V(0, -L.coxa, 0)); TP.Foot = TP.Leg.clone().add(V(0, -L.canela, 0));
TP.ToeBase = TP.Foot.clone().add(V(0, 0.02 - TP.Foot.y, 0.225)); TP.Toe_End = TP.ToeBase.clone().add(V(0, 0, 0.2));

// ---------- punhos fechados. Eixos da mão, em pixels: a do pulso para os nós, b para as costas da mão, c para o polegar ----------
const DEDO = [[54, 17], [86, -4], [87, -33], [62, -46]], PASSO = 19, falange = [0, 1, 2].map((i) => [DEDO[i + 1][0] - DEDO[i][0], DEDO[i][1] - DEDO[i + 1][1]]), rumo = falange.map(([x, y]) => (Math.atan2(y, x) / GRAU + 360) % 360), dobras = rumo.map((a, i) => a - (rumo[i - 1] || 0));
export const MAO = {
  no: DEDO[0][0] / ESC, passo: PASSO / ESC, falanges: falange.map(([x, y]) => Math.hypot(x, y) / ESC),
  dedos: [['Index', 1.44, 1.0], ['Middle', 0.46, 1.05], ['Ring', -0.52, 1.02], ['Pinky', -1.48, 0.92]].map(([n, k, t]) => [n, k, t, dobras, DEDO[0][1] / ESC]),
  polegar: [[14, 0, 28], [22, -22, 44], [40, -46, 46], [64, -56, 36]].map((q) => q.map((v) => v / ESC)), aberto: [0.62, -0.28, 0.73], giros: {},
};

// ---------- pose da folha: de pé, de frente, punhos caídos ----------
export const POSE = (() => {
  const p = Object.fromEntries(['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'LeftShoulder', 'RightShoulder', 'LeftToeBase', 'RightToeBase'].map((n) => [n, [0, 0, 0, 1]])), rel = (pai, n) => (pai ? GIRO[pai].clone().invert() : new T.Quaternion()).multiply(GIRO[n]), vira = (q) => [q.x, -q.y, -q.z, q.w];
  for (const [k, pai] of [['Arm'], ['ForeArm', 'Arm'], ['Hand', 'ForeArm'], ['UpLeg'], ['Leg', 'UpLeg'], ['Foot', 'Leg']]) { p['Left' + k] = rel(pai, k).toArray(); p['Right' + k] = vira(rel(pai, k)); }
  return p;
})();

// ---------- ossos a mais: a capa em três tiras presas nas costas, o tabardo em dois gomos, as tassetas e a crista. nome: [ponto na folha, osso pai] ----------
const TIRA = [[344, 1112, 70, 1106], [476, 1124, 88, 1118], [610, 1134, 116, 1134], [744, 1150, 148, 1160]]; // [y, p do meio, d dos lados, p dos lados]
const EXTRAS = {
  ...Object.fromEntries(TIRA.flatMap(([y, p, d, q], i) => [['MeioCapa' + (i + 1), [0, y, p], i ? 'MeioCapa' + i : 'Spine2'], ['LeftCapa' + (i + 1), [d, y, q], i ? 'LeftCapa' + i : 'Spine2'], ['RightCapa' + (i + 1), [-d, y, q], i ? 'RightCapa' + i : 'Spine2']].map(([n, c, pai]) => [n, [c, pai]]))),
  PanoF: [[0, 540, 936], 'Hips'], BarraF: [[0, 680, 930], 'PanoF'], LeftTasseta: [[76, 488, 985], 'Hips'], RightTasseta: [[-76, 488, 985], 'Hips'],
  Penacho1: [[0, 92, 1012], 'Head'], Penacho2: [[0, 82, 1052], 'Penacho1'], Penacho3: [[0, 88, 1092], 'Penacho2'],
};

/** Põe as juntas do esqueleto Mixamo nas proporções dele e cria os ossos a mais. As rotações da animação não mudam. */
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
  for (const [n, [c, pai]] of Object.entries(EXTRAS)) cria(n, pai, dx(c).add(V(0, ERGUE, 0)));
}

export function corpoTrovao({ J, CX, onde, troca }) {
  const kit = criarKit({ J, CX, troca, COLUNA: [[fy(540), 'Hips'], [fy(478), 'Spine'], [fy(418), 'Spine1'], [fy(352), 'Spine2'], [9, 'Spine2']] }), { tris, estado, coluna, OITO, unico, loft, rocha, malha, pousa } = kit;
  // da pose da folha para a pose T: inverso da mistura das matrizes dos ossos
  const matriz = (n, lado) => {
    const base = n.replace(/^(Left|Right)/, ''), pai = GIRO[base] ? base : /^Hand/.test(base) ? 'Hand' : /^Toe/.test(base) ? 'Foot' : null; if (!pai) return new T.Matrix4().makeTranslation(0, -ERGUE, 0);
    const g = GIRO[pai], q = lado < 0 ? new T.Quaternion(g.x, -g.y, -g.z, g.w) : g, m = (p) => V(lado * p.x + CX, p.y, p.z);
    return new T.Matrix4().makeTranslation(...m(S[pai]).toArray()).multiply(new T.Matrix4().makeRotationFromQuaternion(q)).multiply(new T.Matrix4().makeTranslation(...m(TP[pai]).negate().toArray()));
  };
  const M = new Map(Object.entries(J).map(([n, i]) => [i, matriz(n, n.startsWith('Right') ? -1 : 1)])), daFolha = criarPose(M).abre;
  const { par, meia, facetas, cor, breu, px, oct, chapa, pts, fita, risca, cravo, mecha, pano } = criarArmadura(kit, { ESC, PERFIL, dx, fy, pz });
  const PEI = (p) => { const k = T.MathUtils.clamp((Math.abs(p.x - CX) - 0.17) / 0.12, 0, 1) * 0.25; return new Map([[J.Spine2, 1 - k], [p.x < CX ? J.RightShoulder : J.LeftShoulder, k]].filter(([, x]) => x > 0.001)); };
  const FRENTE = [0, 0, 1], TRAS = [0, 0.1, -1], tras = Z.clone().negate(), deY = (p) => CHAO - p.y * ESC, deD = (p) => (p.x - CX) * ESC, ladoDe = (p) => (p.x < CX ? 'Right' : 'Left');
  const pesos = (l) => new Map(l.filter(([, x]) => x > 0.001).map(([n, x]) => [J[n], x]));
  /** Medidas na altura `y`: tabela [y, a, b, …]. */
  const em = (tab, y) => { let i = 1; while (i < tab.length - 1 && y > tab[i][0]) i++; const a = tab[i - 1], b = tab[i], k = T.MathUtils.clamp((y - a[0]) / (b[0] - a[0]), 0, 1); return a.slice(1).map((v, j) => lerp(v, b[j + 1], k)); };
  /** Ponto em volta de um membro de tabela [y, d, p, meia largura, meia espessura]. `u` em graus: 0 na frente, 90 para fora; `giro`: para onde a frente dele aponta. */
  const volta = (tab, giro = 0) => (u, y, k = 1) => { const [d, p, a, b] = em(tab, y), g = u * GRAU, t = giro * GRAU, x = Math.sin(g) * a * k, z = Math.cos(g) * b * k; return [d + x * Math.cos(t) + z * Math.sin(t), y, p - (z * Math.cos(t) - x * Math.sin(t))]; };
  const NOVE = [0, 34, 74, 112, 154, 206, 248, 286, 326]; // cantos de um anel, em graus
  const anel = (g, y, ys, k, w) => [NOVE.map((u, i) => dx(g(u, y + (ys ? ys[i] : 0), Array.isArray(k) ? k[i] : k))), w];
  /** Leque: contorno e um ponto alto no meio, com o tom de cada faceta. */
  const leque = (peca, tag, P, m, tons, w, frente, funda = 0.03, op = {}, faz = par) => { const o = Object.fromEntries(P.map((q, i) => ['p' + i, q])); o.m = m; faz(peca, tag, o, P.map((_, i) => `p${i} p${(i + 1) % P.length} m ${(tons[i % tons.length] < 0 ? '' : '+') + tons[i % tons.length]}`), w, frente, funda, op); };

  estado.folha = daFolha; estado.corta = facetas(0.12);
  // ---------- miolo escuro: corpo contínuo por baixo das chapas ----------
  const pescoco = (p) => { const k = sm(p.y, fy(226), fy(168)); return pesos([['Spine2', Math.max(0, 1 - 2 * k)], ['Neck', 1 - Math.abs(2 * k - 1)], ['Head', Math.max(0, 2 * k - 1)]]); };
  cor(PANOC(0.34, 0.8)); loft('tronco', 'pescoco', [oct(0, 246, 1034, 64, 56, pescoco), oct(0, 214, 1032, 43, 47, pescoco), oct(0, 188, 1028, 39, 47, pescoco), oct(0, 162, 1022, 38, 44, pescoco), oct(0, 140, 1014, 36, 40, pescoco)], unico);
  const TRO = [[232, 0, 1028, 66, 66], [262, 0, 1020, 96, 86], [300, 0, 1012, 103, 90], [345, 0, 1009, 103, 90], [392, 0, 1007, 91, 85], [432, 0, 1005, 83, 80], [470, 0, 1005, 77, 75], [545, 0, 1008, 74, 70]], vo = volta(TRO);
  cor(ACO(0.17)); loft('tronco', 'tronco', TRO.slice().reverse().map(([y, , p, a, b]) => [OITO(0.5).map(([u, v]) => dx([u * a * 0.9, y, p - v * b * 0.9])), coluna]), unico);
  /** Ponto na frente do tronco, visto de frente. `e`: quanto salta para fora. */
  const fr = (d, y, e = 6) => { const [a, f] = em([[250, 104, 930], [300, 111, 922], [330, 113, 918], [360, 109, 915], [400, 100, 918], [430, 94, 923], [485, 88, 929]], y); return [d, y, 1010 - (1010 - f) * (1 - Math.min(1, Math.abs(d) / a) ** 2.6) ** (1 / 2.6) - e]; };
  loft('tronco', 'ponte', [[88, 276, 1040, 38, 48, 'Spine2'], [112, 274, 1042, 40, 47, 'Spine2:.6 Shoulder:.4'], [132, 274, 1044, 36, 42, 'Shoulder:.4 Arm:.6']].map(([d, y, p, a, b, w]) => [OITO(0.5).map(([u, v]) => dx([d, y + u * a, p - v * b])), w]));
  cor(COURO(0.42)); loft('quadril', 'quadril', [oct(0, 496, 1006, 80, 68, 'Hips'), oct(0, 545, 1008, 88, 70, 'Hips'), oct(0, 586, 1008, 66, 60, 'Hips'), oct(0, 616, 1008, 26, 38, 'Hips')], unico);

  // ---------- elmo: calota em quilha, viseira fendida em V e queixeira, como na folha ----------
  const casco = (rows) => rows.map((l) => [[...l, ...l.slice(1, -1).reverse().map(([d, y, p]) => [-d, y, p])].map(dx), 'Head']);
  cor(COURO(0.06)); loft('cabeca', 'miolo', casco([
    [[0, 78, 976], [20, 80, 984], [28, 82, 1004], [18, 84, 1026], [0, 84, 1032]],
    [[0, 102, 954], [28, 102, 968], [42, 104, 1000], [36, 106, 1040], [0, 108, 1058]],
    [[0, 136, 944], [30, 136, 960], [44, 136, 1000], [40, 140, 1044], [0, 142, 1064]],
    [[0, 168, 950], [24, 168, 966], [41, 166, 1000], [38, 164, 1040], [0, 164, 1060]],
    [[0, 194, 962], [12, 190, 967], [30, 184, 986], [34, 172, 1030], [0, 170, 1050]],
  ]), unico);
  cor(PLACA(0.34)); for (const [y0, y1, k0, k1] of [[112, 144, 0.98, 1], [142, 170, 1.05, 1.08]]) loft('cabeca', 'nuca', [[y0, k0 - 0.06], [y0 + 1, k0], [y1 - 2, k1], [y1, k1 - 0.07]].map(([y, k]) => [[[0, 60], [26, 54], [43, 30], [46, -6], [34, -30], [-34, -30], [-46, -6], [-43, 30], [-26, 54]].map(([d, z]) => dx([d * k, y + z * 0.06, 1004 + z * k])), 'Head']), unico);
  const EL = 'Head', BREU = COURO(0.04);
  // calota
  cor(ACO(0.56)); meia('cabeca', 'calota', { t: [0, 65, 964], a: [15, 73, 967], b: [27, 76, 971], c: [40, 89, 982], e: [35, 117, 955], v: [0, 132, 924], r: [0, 99, 934], m: [24, 88, 956], n: [21, 112, 939] }, ['t a m r +.1', 'a b c m +.02', 'm c e n -.02', 'r m n +.06', 'r n v +.02', 'n e v -.06'], EL, FRENTE, 0.06, { avesso: BREU });
  cor(ACO(0.66)); par('cabeca', 'aba', { a: [25, 75, 973], b: [34, 79, 984], c: [45, 93, 990], d: [41, 97, 980], m: [38, 86, 979] }, ['a b m +.04', 'b c m -.02', 'c d m -.08', 'd a m +.06'], EL, [0.5, 0.5, 1], 0.02);
  // viseira de cima e protetor do nariz, numa peça só
  cor(ACO(0.52)); meia('cabeca', 'viseira', { c: [0, 136, 922.5], n: [0, 166, 927], f: [0, 218, 942], i: [12, 127.5, 929], j: [36, 118.5, 954], k: [43, 98, 983], o: [50, 104, 990], a: [46, 129.5, 969], b: [28, 137, 949], d: [16, 143, 938], e: [9, 153, 933], g: [5, 171, 934], h: [2, 194, 939] }, ['c i d e +.04', 'c e g n +.02', 'n g h f -.02', 'i j b d +.06', 'j k o a +.1', 'j a b -.04'], EL, FRENTE, 0.07, { avesso: BREU });
  // moldura da queixeira: desce rente ao nariz e sobe até a orelha
  cor(ACO(0.6)); par('cabeca', 'moldura', { a: [46.5, 137, 973], b: [31, 145, 954], c: [18.5, 153.5, 943], d: [13, 170, 942.5], e: [8, 192, 942.5], f: [1.8, 217.5, 944], g: [18, 207, 955], h: [23.5, 179, 957], i: [30, 163, 959], j: [46, 151.5, 975], k: [50, 110, 989], l: [52.5, 118, 1002], m: [51, 140, 997] }, ['a k l m +.08', 'a m j -.06', 'a j i b +.04', 'b i c +.02', 'c i h d', 'd h g e -.05', 'e g f -.1'], EL, [0.5, 0, 1], 0.06, { avesso: BREU });
  cor(ACO(0.4)); par('cabeca', 'queixeira', { a: [47, 151, 978], b: [29, 163, 963], c: [23.5, 179, 961], d: [18.5, 205, 960], e: [36, 192, 973], f: [47, 182, 985], g: [49.5, 146, 996], m: [37, 172, 968] }, ['a b m +.06', 'b c m -.02', 'c d e m -.08', 'e f m -.04', 'f g a m +.04'], EL, [0.5, 0, 1], 0.04, { avesso: BREU });
  cor(ACO(0.28)); par('cabeca', 'queixeira', { a: [49, 140, 997], b: [47, 184, 986], c: [44, 172, 1012], d: [47, 146, 1014] }, ['a b c d'], EL, [1, 0, 0.2], 0.012);
  // disco da orelha
  cor(ACO(0.52)); loft('cabeca', 'disco', [[44, 19.5], [56, 19.5], [61, 13.5]].map(([d, r]) => [[22, 67, 112, 157, 202, 247, 292, 337].map((g) => dx([d, 133 + Math.sin(g * GRAU) * r, 1013 + Math.cos(g * GRAU) * r])), 'Head']));

  // ---------- crista: lâminas azuis em leque que nascem atrás da calota e varrem para trás ----------
  const CRI = (p) => { const z = PERFIL - p.z * ESC, k = sm(z, 984, 1022), q = sm(z, 1022, 1066), r = sm(z, 1066, 1112); return pesos([['Head', 1 - k], ['Penacho1', k * (1 - q)], ['Penacho2', q * (1 - r)], ['Penacho3', q * r]]); };
  estado.corta = facetas(0.16);
  for (const [l, r, t, k] of [
    [[[0, 74, 978], [0, 52, 1036], [0, 36, 1096]], [14, 17.5, 0.3], 0.52, 0], [[[0, 88, 996], [0, 70, 1066], [0, 77, 1135]], [15, 16, 0.3], 0.5, 0.06], [[[0, 108, 1026], [0, 98, 1084], [0, 126, 1140]], [14, 16, 0.3], 0.5, 0.04], [[[0, 126, 1040], [0, 128, 1082], [0, 166, 1122]], [12, 14, 0.3], 0.46, 0.1],
    [[[20, 80, 972], [30, 58, 1002], [38, 41, 1032]], [10, 11.5, 0.3], 0.52, 0], [[[32, 88, 976], [47, 76, 1030], [60, 65, 1074]], [13, 12, 0.3], 0.5, 0.05], [[[40, 106, 986], [53, 101, 1036], [66, 98, 1080]], [12, 11, 0.3], 0.46, 0.08],
    [[[20, 94, 1008], [27, 84, 1060], [34, 98, 1114]], [12, 13, 0.3], 0.46, 0.08], [[[38, 112, 1022], [45, 114, 1056], [52, 138, 1090]], [10, 11, 0.3], 0.44, 0.1], [[[20, 122, 1040], [24, 130, 1072], [26, 166, 1100]], [10, 10, 0.3], 0.42, 0.14],
  ]) { cor(PANO(t, k)); mecha('crina', 'lamina', l, r, Y, CRI, { grosso: 0.62, par: l[0][0] > 0, fina: true }); }
  estado.corta = facetas(0.12);

  // ---------- gola: duas lapelas de aço que sobem em ponta, e o manto de chapa das costas ----------
  cor(ACO(0.46)); par('tronco', 'lapela', { t: [63, 186, 986], a: [71, 190, 992], b: [90, 219, 1000], c: [80, 244, 968], d: [54, 261, 944], e: [43, 246, 941], f: [52, 218, 950], g: [62, 207, 968], n: [48, 248, 940], o: [57, 219, 950], q: [67, 206, 970], m: [73, 222, 962] }, ['t a q +.16', 't q g +.2', 'g q o f +.22', 'f o n e +.2', 'e n d +.08', 'a b m q +.02', 'b c m -.08', 'c d n m -.1', 'm n o +.02', 'm o q +.08'], PEI, [0.4, 0.2, 1], 0.05);
  par('tronco', 'lapela', { a: [71, 190, 992], b: [63, 186, 986], c: [52, 206, 1066], d: [66, 206, 1078], e: [90, 219, 1000], f: [88, 222, 1060] }, ['a b c d +.1', 'a d f e -.02'], PEI, [0.4, 1, 0], 0.02);
  cor(ACO(0.5)); meia('tronco', 'colarinho', { a: [0, 178, 1084], b: [38, 183, 1078], c: [52, 200, 1070], d: [58, 216, 1084], e: [0, 216, 1100], m: [22, 198, 1090] }, ['a b m +.08', 'b c d m', 'a m e +.1', 'm d e +.02'], PEI, TRAS, 0.02);
  cor(ACO(0.56)); meia('tronco', 'manto', { a: [0, 211, 1104], b: [30, 209, 1099], c: [68, 200, 1080], d: [90, 216, 1064], e: [88, 227, 1070], f: [48, 243, 1101], v: [0, 272, 1119], m: [27, 226, 1113] }, ['a b m +.1', 'b c d m +.04', 'm d e f -.04', 'a m v +.02', 'm f v -.08'], PEI, TRAS, 0.08);
  cor(ACO(0.46)); meia('tronco', 'dorso', { a: [0, 262, 1110], b: [48, 236, 1096], c: [60, 262, 1098], d: [46, 300, 1108], e: [54, 326, 1102], v: [0, 362, 1114], n: [0, 312, 1124], m: [28, 276, 1112] }, ['a b m +.02', 'b c d m -.02', 'a m n +.1', 'm d n +.02', 'n d e v -.1'], PEI, TRAS, 0.08);
  cor(ACO(0.56)); leque('tronco', 'omoplata', [[47, 252, 1108], [70, 248, 1108], [103, 261, 1088], [110, 304, 1080], [57, 333, 1108], [31, 301, 1120]], [66, 282, 1131], [0.12, 0.08, -0.04, -0.14, -0.08, 0.06], PEI, TRAS, 0.03);
  cor(ACO(0.3)); par('tronco', 'lasca', { a: [40, 328, 1108], b: [54, 332, 1102], c: [30, 354, 1108], d: [26, 344, 1110] }, ['a b c d'], PEI, TRAS, 0.02);
  // tira de couro sobre os ombros
  cor(PANOC(0.4, 0.9)); fita('tronco', 'tira', [[90, 272, 950], [94, 240, 962], [97, 218, 992], [99, 212, 1030], [99, 222, 1066], [96, 262, 1086]], [12, 13, 13, 13, 13, 12], 7, PEI, { n: V(0.25, 0.9, 0) });

  // ---------- peito ----------
  cor(ACO(0.44)); meia('tronco', 'fundo', { a: [0, 244, 930], b: [30, 240, 930], c: [62, 240, 940], d: [81, 256, 934], e: [64, 290, 913], f: [30, 316, 907], v: [0, 318, 906], m: [42, 268, 919] }, ['a b m', 'b c m', 'c d m', 'd e m', 'e f m', 'f v a m'], PEI, FRENTE, 0.02);
  cor(ACO(0.52)); meia('tronco', 'medalhao', { t: [0, 229, 927], a: [33, 252, 926], b: [28, 283, 918], v: [0, 311, 909], m: [0, 264, 903] }, ['t a m +.18', 'a b m -.02', 'b v m -.12'], PEI, FRENTE, 0.03);
  cor(ACO(0.36)); par('tronco', 'medalhao', { a: [36, 238, 934], b: [60, 260, 930], c: [37, 287, 917], d: [26, 258, 922], m: [42, 262, 919] }, ['a b m +.08', 'b c m -.06', 'c d m -.1', 'd a m +.04'], PEI, FRENTE, 0.024);
  const F = (o, e) => Object.fromEntries(Object.entries(o).map(([n, [d, y, x]]) => [n, fr(d, y, x ?? e)]));
  cor(ACO(0.58)); par('tronco', 'friso', F({ a: [70, 245], b: [83, 257], c: [66, 268], d: [62, 290], e: [36, 304], f: [21, 320], g: [18, 293], h: [34, 285], i: [55, 262] }, 6), ['a b c i +.06', 'c d h i -.04', 'd e h +.1', 'e f g h +.12'], PEI, FRENTE, 0.12, { avesso: ACO(0.2) });
  cor(ACO(0.54)); par('tronco', 'peitoral', F({ a: [85, 257, 4], b: [67, 269, 3], c: [63, 291, 3], d: [36, 306, 3], e: [21, 322, 3], f: [25, 332, 11], g: [73, 325, 16], h: [73, 304, 14], i: [101, 264, 4], j: [108, 310, 7], k: [73, 354, 5], l: [26, 345, 5], n: [108, 338, 4] }), ['a b c h +.04', 'a h j i -.04', 'c d g h +.16', 'd e f g +.1', 'h g j -.06', 'f l k g -.16', 'g k n j -.22'], PEI, FRENTE, 0.12);
  cor(ACO(0.5)); meia('tronco', 'esterno', { a: [18, 291, 912], b: [0, 311, 906], c: [26, 331, 908], d: [0, 348, 895], e: [26, 345, 913], v: [0, 372, 906] }, ['b a c d +.16', 'd c e v -.12'], PEI, FRENTE, 0.03);
  // ---------- barriga: fileiras em V que se encaixam ----------
  cor(ACO(0.32)); meia('tronco', 'fileira', F({ a: [27, 347, 4], b: [52, 353, 6], c: [74, 357, 5], d: [81, 372, 6], e: [57, 393, 9], f: [32, 371, 9], g: [0, 398, 9], h: [0, 372, 5], n: [40, 372, 9] }), ['h a f g +.04', 'a b f +.1', 'b n f +.04', 'b c n -.02', 'c d e n -.06'], coluna, FRENTE, 0.1);
  cor(ACO(0.34)); par('tronco', 'fileira', F({ a: [108, 338, 7], b: [106, 364, 8], c: [84, 376, 8], d: [73, 358, 8], m: [92, 356, 11] }), ['a b m -.04', 'b c m -.08', 'c d m', 'd a m +.08'], coluna, [0.6, 0, 1], 0.03);
  cor(ACO(0.3)); par('tronco', 'fileira', F({ a: [80, 374, 5], b: [98, 379, 6], c: [93, 411, 6], d: [82, 398, 6] }), ['a b c d +.02'], coluna, [0.6, 0, 1], 0.026);
  cor(ACO(0.27)); meia('tronco', 'fileira', F({ a: [30, 374, 3], b: [46, 384, 4], c: [28, 411, 5], v: [0, 430, 6], h: [0, 399, 3] }), ['h a c v +.04', 'a b c -.02'], coluna, FRENTE, 0.026);
  cor(ACO(0.22)); meia('tronco', 'fileira', F({ a: [26, 413, 2], b: [32, 434, 3], v: [0, 456, 3], h: [0, 432, 2] }), ['h a b v'], coluna, FRENTE, 0.02); meia('tronco', 'fileira', F({ a: [32, 440, 1], b: [32, 474, 2], v: [0, 486, 2], h: [0, 460, 1] }), ['h a b v -.02'], coluna, FRENTE, 0.02);
  cor(ACO(0.5)); par('tronco', 'barra', F({ a: [38, 398, 13], b: [51, 418, 10], c: [48, 446, 9], d: [47, 484, 8], e: [35, 482, 8], f: [37, 444, 9], g: [37, 427, 9], h: [27, 414, 9], m: [40, 415, 15] }), ['a b m +.06', 'b c f g m -.04', 'g h m -.08', 'h a m +.16', 'c d e f -.02'], coluna, FRENTE, 0.08);
  // flancos: faixas largas em diagonal, da barriga para as costas
  for (const [y, t] of [[396, 0.26], [420, 0.3], [444, 0.27], [468, 0.31]]) { const o = {}, U = [40, 62, 88, 116, 146]; U.forEach((u, i) => { const s = [16, 6, -8, -16, -20][i]; o['a' + i] = vo(u, y + s - 14, 1.03); o['b' + i] = vo(u, y + s + 13, 1.08); }); cor(ACO(t)); par('tronco', 'faixa', o, [0, 1, 2, 3].map((i) => `a${i} a${i + 1} b${i + 1} b${i} ${['+.04', '-.02', '+.02', '-.04'][i]}`), coluna, [1, 0, 0], 0.026); }
  cor(ACO(0.36)); par('tronco', 'faixa', F({ a: [84, 424, 6], b: [62, 446, 7], c: [52, 459, 6], d: [48, 484, 6], e: [83, 484, 6], m: [70, 460, 9] }), ['a b m +.08', 'b c d m +.02', 'd e m -.06', 'e a m -.04'], coluna, [0.4, 0, 1], 0.026);
  // escamas do lado, sob o braço
  for (const [y, h, u0, t] of [[340, 24, 62, 0.4], [340, 24, 94, 0.34], [340, 24, 126, 0.36], [378, 21, 78, 0.32], [378, 21, 110, 0.36], [378, 21, 142, 0.3]]) { cor(ACO(t)); leque('tronco', 'escama', [vo(u0 - 17, y - h * 0.6, 1.06), vo(u0 + 4, y - h, 1.06), vo(u0 + 19, y - h * 0.4, 1.07), vo(u0 + 15, y + h * 0.6, 1.1), vo(u0 - 4, y + h, 1.1), vo(u0 - 19, y + h * 0.3, 1.09)], vo(u0, y, 1.14), [0.1, 0.02, -0.06, -0.1, -0.04, 0.04], coluna, [Math.sin(u0 * GRAU), 0, Math.cos(u0 * GRAU)], 0.024); }
  for (const [y, t] of [[404, 0.3], [440, 0.34], [474, 0.3]]) { cor(ACO(t)); meia('tronco', 'espinha', { a: [0, y - 16, 1096], b: [28, y - 24, 1090], c: [34, y + 2, 1090], v: [0, y + 20, 1098], m: [0, y - 2, 1102] }, ['a b c m +.04', 'm c v -.06'], coluna, TRAS, 0.03); }

  // ---------- cinto, fivela em garra, pingente em adaga ----------
  const QUA = 'Hips'; cor(COURO(0.74)); loft('cinturao', 'faixa', [[476, 77, 928, 1082], [480, 82, 924, 1086], [502, 84, 922, 1088], [507, 80, 926, 1084]].map(([y, a, f, t]) => [OITO(0.5).map(([u, v]) => dx([u * a, y + v * 4, (f + t) / 2 - v * (t - f) / 2])), QUA]), unico);
  cor(ACO(0.46)); leque('cinturao', 'cinto', [[49, 484, 926], [60, 488, 934], [63, 504, 938], [52, 516, 930], [40, 501, 921]], [53, 500, 920], [0.1, -0.04, -0.12, -0.04, 0.08], QUA, [0.3, 0, 1], 0.02); cor(ACO(0.7)); cravo('cinturao', [53.5, 499, 920], V(0.25, 0, 1), 5, QUA, { alto: 0.9, lados: 6 });
  cor(ACO(0.6)); meia('cinturao', 'fivela', { t: [0, 441, 916], a: [21, 470, 922], b: [14, 482, 918], v: [0, 464, 910] }, ['t a b v +.08'], QUA, FRENTE, 0.024);
  cor(ACO(0.56)); meia('cinturao', 'fivela', { t: [0, 463, 908], a: [15, 482, 912], b: [30, 461, 920], c: [28, 484, 916], d: [36, 494, 924], e: [18, 510, 912], v: [0, 530, 903], n: [0, 501, 895], f: [16, 488, 906] }, ['t a f n +.14', 'a b c f +.06', 'f c d n -.04', 'n d e v -.1'], QUA, FRENTE, 0.07);
  cor(ACO(0.5)); meia('cinturao', 'garra', { a: [26, 508, 922], b: [37, 515, 928], c: [18, 526, 920], v: [0, 551, 907], t: [0, 530, 912], m: [15, 516, 914] }, ['a b m +.08', 'b c m -.08', 'm c v t -.02', 'a m t +.1'], QUA, FRENTE, 0.05);
  cor(ACO(0.52)); meia('cinturao', 'pingente', { a: [18, 532, 918], b: [25, 538, 922], c: [11, 556, 918], d: [11, 574, 918], v: [0, 582, 908], t: [0, 550, 908], m: [8, 546, 912] }, ['a b m +.1', 'b c m -.02', 'm c d v t -.02', 'a m t +.08'], QUA, FRENTE, 0.04);
  cor(ACO(0.56)); meia('cinturao', 'pingente', { a: [0, 574, 904], b: [18, 577, 922], v: [0, 628, 916], m: [0, 582, 905] }, ['a b m +.12', 'b v m -.06'], QUA, FRENTE, 0.018);

  // ---------- tassetas: chapa larga que abraça o quadril, com aba levantada, tira de aço na borda e um segundo gomo ----------
  const TS = (p) => { const k = sm(deY(p), 474, 516); return pesos([['Hips', 1 - k], [ladoDe(p) + 'Tasseta', k]]); };
  cor(ACO(0.4)); chapa('placas', [[[74, 502, 936], [102, 494, 948], [122, 492, 996], [118, 494, 1042], [100, 498, 1070]], [[84, 526, 937], [110, 520, 948], [130, 518, 996], [126, 520, 1043], [106, 524, 1073]], [[95, 552, 940], [120, 546, 950], [141, 550, 996], [135, 550, 1044], [113, 550, 1072]], [[110, 580, 948], [130, 572, 958], [152, 602, 998], [144, 592, 1044], [122, 582, 1070]]], { w: TS, esp: 0.02, bisel: 0.004, borda: ACO(0.3), tag: 'tasseta', oca: true, forro: COURO(0.14) });
  cor(ACO(0.34)); chapa('placas', [[[104, 582, 954], [126, 576, 962], [144, 594, 998], [138, 590, 1036]], [[113, 600, 956], [134, 600, 964], [152, 628, 1000], [146, 620, 1034]], [[121, 616, 960], [142, 624, 970], [160, 658, 1000], [152, 644, 1030]]], { w: TS, esp: 0.018, bisel: 0.004, borda: ACO(0.46), tag: 'tasseta', oca: true, forro: COURO(0.14) });
  // aba do alto, com a tira clara na borda
  cor(ACO(0.33)); chapa('placas', [[[76, 472, 941], [108, 455, 969], [112, 452, 1010], [106, 456, 1046]], [[70, 502, 935], [100, 492, 950], [115, 494, 1004], [110, 496, 1046]]], { w: TS, esp: 0.018, bisel: 0.004, borda: ACO(0.3), tag: 'tasseta', oca: true, forro: COURO(0.14) });
  cor(ACO(0.56)); fita('placas', 'tira', [[65, 503, 930], [74, 473, 936], [107, 453, 964], [113, 450, 1008], [107, 454, 1046]], [5.5, 6, 6, 6, 5], 6, TS, { c: [40, 1005] });
  cor(ACO(0.52)); leque('placas', 'dobradica', [[64, 502, 930], [79, 500, 932], [86, 516, 936], [77, 529, 936], [62, 516, 931]], [74, 513, 926], [0.1, 0.02, -0.12, -0.06, 0.1], TS, [0.4, 0, 1], 0.022); cor(ACO(0.72)); cravo('placas', [76.5, 512.5, 926], V(0.35, 0, 1), 5, TS, { alto: 0.9, lados: 6 });
  cor(ACO(0.58)); fita('placas', 'tira', [[74, 524, 934], [92, 556, 938], [108, 584, 946]], [8, 8, 8], 5, TS, { n: V(0.45, 0.1, 0.9), vinco: 0.3 }); fita('placas', 'tira', [[106, 580, 952], [114, 598, 955], [122, 616, 959]], [6, 6, 6.5], 5, TS, { n: V(0.45, 0.1, 0.9), vinco: 0.3 });
  cor(ACO(0.5)); mecha('placas', 'espinho', [[112, 516, 954], [122, 502, 960], [124, 482, 966]], [12, 9, 0.4], V(0.8, 0, 0.6), TS, { grosso: 0.6, fina: true }); mecha('placas', 'espinho', [[122, 508, 1000], [132, 494, 1002], [136, 474, 1002]], [13, 9, 0.5], X, TS, { grosso: 0.5, fina: true });

  // ---------- calça larga de couro com dobras duras, faixa azul no quadril e no joelho ----------
  const COX = [[528, 60, 1006, 46, 64], [560, 70, 1004, 52, 65], [612, 85, 1004, 56, 62], [664, 93, 1006, 54, 58], [702, 97, 1010, 49, 54], [736, 104, 1015, 42, 44], [764, 108, 1020, 38, 39], [796, 108, 1030, 38, 40]], cox = volta(COX, 4);
  const PC = (p) => { const y = deY(p), k = sm(y, 742, 806), h = 1 - sm(y, 530, 600), s = ladoDe(p); return pesos([[s + 'UpLeg', (1 - k) * (1 - 0.55 * h)], [s + 'Leg', k], ['Hips', 0.55 * h * (1 - k)]]); };
  cor(COURO(0.5)); loft('coxa', 'calca', [[532, 0.92, null], [566, 1, [0, 5, 9, 6, 0, -4, -6, -4, 0]], [614, 1.02, [8, 0, -9, -4, 6, 4, -6, -2, 6]], [660, 0.98, [-8, 5, 10, 0, -8, 4, 8, -2, -10]], [698, 1.03, [6, -5, -8, 6, 8, -4, -8, 4, 8]], [728, 1, [0, 6, 6, -4, 0, 4, 4, -4, 0]], [748, 0.98, null], [796, 0.94, null]].map(([y, k, ys]) => anel(cox, y, ys, k, PC)));
  for (const [P, t] of [[[[-34, 606], [10, 590], [44, 618], [24, 676], [-20, 700], [-40, 656]], 0.46], [[[28, 616], [80, 592], [106, 632], [78, 688], [42, 706], [22, 670]], 0.54], [[[-14, 684], [28, 676], [48, 716], [12, 734], [-26, 724]], 0.4], [[[98, 606], [150, 598], [162, 668], [122, 706], [88, 684]], 0.42], [[[-150, 608], [-104, 598], [-92, 668], [-120, 712], [-156, 696]], 0.4], [[[60, 700], [104, 694], [118, 730], [70, 738]], 0.46]]) { cor(fino(COURO(t))); const c = P.reduce((s, q) => [s[0] + q[0] / P.length, s[1] + q[1] / P.length], [0, 0]); leque('coxa', 'dobra', P.map(([u, y]) => cox(u, y, 1.03)), cox(c[0], c[1], 1.12), [0.08, -0.02, -0.06, -0.04, 0.04, 0.06], PC, [Math.sin(c[0] * GRAU), 0, Math.cos(c[0] * GRAU)], 0.02); }
  cor(PANOC(0.42)); fita('coxa', 'faixa', [[-50, 540], [-18, 552], [18, 572], [54, 592], [92, 598], [134, 588], [178, 566]].map(([u, y]) => cox(u, y, 1.05)), [10, 12, 12, 11, 11, 11, 10], 4, PC, { c: [78, 1005] });
  cor(PANOC(0.36)); loft('coxa', 'faixa', [[744, 1.0], [747, 1.1], [766, 1.12], [769, 1.0]].map(([y, k]) => anel(cox, y, [6, 2, 0, -2, -4, -4, -2, 0, 4], k, PC)));

  const CAN = 'Leg';
  // ---------- joelheira em cunha, com asas dos lados e a segunda chapa ----------
  const JOE = 'Leg:.62 UpLeg:.38', JF = [0.2, 0, 1]; cor(ACO(0.54)); par('joelheiras', 'cunha', { T: [114, 697, 940], a: [139, 748, 966], b: [152, 734, 1000], c: [155, 768, 1012], d: [146, 800, 994], B: [126, 824, 975], i: [84, 757, 962], j: [60, 755, 990], k: [66, 783, 994], l: [92, 799, 978], p: [110, 731, 947], o: [139, 760, 965], q: [88, 768, 962], f: [126, 812, 968] }, ['T a o p +.06', 'T p q i +.14', 'a b c o +.08', 'o c d f -.08', 'd B f -.12', 'i q k j +.04', 'q f l k -.1', 'l f B -.12'], JOE, JF, 0.08);
  cor(ACO(0.5)); par('joelheiras', 'cunha', { p: [110, 733, 947], o: [138, 760, 964], f: [126, 811, 967], q: [89, 768, 961], m: [124, 777, 938] }, ['p o m +.02', 'o f m -.14', 'f q m -.16', 'q p m +.12'], JOE, JF, 0.03);
  cor(ACO(0.44)); par('joelheiras', 'chapa', { a: [147, 790, 1006], b: [157, 804, 1024], c: [151, 846, 1004], v: [129, 860, 986], g: [126, 822, 972], e: [71, 822, 1004], f: [80, 797, 994] }, ['a b c g +.04', 'c v g -.04', 'g v e f +.06'], CAN, JF, 0.08); cor(ACO(0.72)); cravo('joelheiras', [152, 814, 1008], V(0.9, 0, 0.5), 6, CAN, { alto: 0.7, lados: 4 }); cravo('joelheiras', [88, 816, 984], V(-0.35, 0, 1), 6, CAN, { alto: 0.7, lados: 4 });

  // ---------- greva: panturrilha facetada em cima, tubo liso embaixo ----------
  const CANT = [[776, 108, 1026, 36, 38], [800, 106, 1040, 47, 45], [836, 107, 1049, 51, 48], [870, 112, 1045, 45, 44], [902, 118, 1043, 35, 37], [940, 124, 1043, 30, 33], [972, 126, 1046, 30, 34], [1004, 126, 1048, 28, 33]], can = volta(CANT, 22);
  const PCA = (p) => { const k = sm(deY(p), 966, 1006), h = 1 - sm(deY(p), 770, 800), s = ladoDe(p); return pesos([[s + 'Leg', (1 - k) * (1 - 0.3 * h)], [s + 'Foot', k], [s + 'UpLeg', 0.3 * h]]); };
  cor(ACO(0.36)); loft('canela', 'canela', [776, 800, 836, 870, 902, 940, 972, 1002].map((y) => anel(can, y, null, y < 780 ? 0.9 : 0.97, PCA)));
  cor(ACO(0.44)); { const C = (u, y, k = 1.05) => can(u, y, k); leque('canela', 'panturrilha', [C(38, 796), C(66, 788), C(104, 790), C(126, 834, 1.07), C(112, 872), C(88, 900), C(46, 880), C(30, 838)], C(78, 832, 1.16), [0.14, 0.12, -0.02, -0.12, -0.14, -0.08, -0.02, 0.08], CAN, [1, 0, 0], 0.024); leque('canela', 'panturrilha', [C(150, 790), C(210, 790), C(228, 836, 1.07), C(206, 884), C(160, 890), C(134, 836, 1.07)], C(180, 832, 1.16), [0.12, 0.02, -0.08, -0.12, -0.06, 0.06], CAN, [0, 0, -1], 0.024); leque('canela', 'panturrilha', [C(-120, 796), C(-60, 800), C(-38, 838), C(-56, 884), C(-104, 890), C(-126, 838, 1.07)], C(-84, 834, 1.14), [0.12, 0.04, -0.04, -0.12, -0.08, 0.04], CAN, [-1, 0, 0], 0.024);
    cor(ACO(0.4)); par('canela', 'tibia', { t: C(0, 846, 1.1), a: C(28, 842, 1.06), b: C(34, 896, 1.06), c: C(30, 962, 1.06), v: C(0, 966, 1.12), d: C(-30, 962, 1.06), e: C(-34, 896, 1.06), f: C(-28, 842, 1.06), m: C(0, 900, 1.14) }, ['t a b m +.06', 'b c v m -.04', 'v d e m +.02', 'e f t m +.1'], CAN, [0.35, 0, 1], 0.02); }

  // ---------- tornozelo: anel que desce dos lados, com um espinho de cada lado ----------
  const TOR = 'Leg:.6 Foot:.4', torn = volta([[930, 126, 1045, 43, 50], [1020, 126, 1044, 47, 53]], 26); cor(ACO(0.44)); loft('canela', 'tornozelo', [[-19, 0.92], [-17, 1], [16, 1.04], [18, 0.92]].map(([q, k]) => anel(torn, 988 + q, [-20, -6, 6, 4, -2, -2, 4, 6, -6], k, TOR)));
  cor(ACO(0.42)); leque('canela', 'tornozelo', [torn(-34, 966, 1.05), torn(0, 950, 1.07), torn(34, 964, 1.05), torn(36, 1000, 1.08), torn(0, 984, 1.12), torn(-36, 1000, 1.08)], torn(0, 966, 1.12), [0.12, 0.02, -0.04, -0.08, -0.02, 0.08], TOR, [0.45, 0.2, 1], 0.02);
  cor(ACO(0.46)); mecha('canela', 'espinho', [torn(82, 996, 1.02), torn(84, 964, 1.12), torn(90, 908, 1.24)], [12, 8, 0.2], X, TOR, { grosso: 0.7, fina: true }); mecha('canela', 'espinho', [torn(-84, 996, 1.02), torn(-84, 970, 1.14), torn(-90, 932, 1.42)], [11, 7.5, 0.2], X.clone().negate(), TOR, { grosso: 0.7, fina: true }); cor(ACO(0.72)); cravo('canela', torn(-48, 992, 1.06), V(-0.4, 0, 0.9), 6, TOR, { alto: 0.7 });

  // ---------- braços nus: ombro em bloco, bíceps, e duas faixas pretas ----------
  const BR = [[238, 124, 1042, 20, 26], [262, 134, 1043, 34, 46], [300, 143, 1045, 34, 47], [335, 145, 1048, 31, 45], [365, 149, 1051, 33, 46], [402, 159, 1054, 34, 44], [430, 174, 1055, 34, 41], [460, 188, 1054, 34, 41]], bra = volta(BR), DEL = [[236, 128, 1042, 16, 20], [247, 134, 1043, 35, 41], [276, 141, 1044, 38, 51], [308, 145, 1045, 38, 51], [330, 147, 1046, 36, 48], [349, 151, 1047, 24, 36]], del = volta(DEL);
  const PB = (p) => { const y = deY(p), k = sm(y, 404, 446), h = 1 - sm(y, 240, 300), s = ladoDe(p); return pesos([[s + 'Arm', (1 - k) * (1 - 0.4 * h)], [s + 'ForeArm', k], [s + 'Shoulder', 0.4 * h]]); };
  cor(PELE(0.48)); loft('braco', 'braco', BR.map(([y]) => anel(bra, y, y === 402 ? [4, 0, -4, 0, 6, 4, 0, 0, 2] : null, 1, PB)));
  cor(PELE(0.52)); loft('braco', 'ombro', DEL.map(([y], i) => anel(del, y, i === 3 ? [-6, 2, 4, 2, -6, 0, 0, 0, -2] : null, 1, PB)));
  cor(fino(PELE(0.54))); leque('braco', 'musculo', [bra(158, 400, 1.02), bra(196, 402, 1.02), bra(200, 436, 1.02), bra(156, 438, 1.02)], bra(178, 420, 1.14), [0.08, 0.02, -0.08, 0], PB, [0, 0, -1], 0.016);
  for (const [y, h, tilt, t, k0] of [[357, 9.5, 9, 0.24, 1.08], [390, 10, 12, 0.27, 1.08]]) { cor(COURO(t)); const ys = NOVE.map((u) => -tilt * Math.sin(u * GRAU)); loft('braco', 'atadura', [[-h, k0 - 0.09], [-h + 1.5, k0], [h - 1.5, k0 + 0.01], [h, k0 - 0.09]].map(([q, k]) => anel(bra, y + q, ys, k, PB))); }

  // ---------- manoplas: couro por dentro e três folhas de aço que sobem em ponta por fora ----------
  const AB = 'ForeArm', AN = [[418, 176, 1055, 35, 43], [454, 189, 1051, 41, 46], [484, 196, 1046, 41, 45], [514, 203, 1039, 34, 40], [544, 212, 1031, 28, 35], [576, 219, 1025, 30, 37]], ant = volta(AN), AM = (p) => { const k = sm(deY(p), 548, 584), s = ladoDe(p); return pesos([[s + 'ForeArm', 1 - k], [s + 'Hand', k]]); };
  cor(COURO(0.4)); loft('antebraco', 'couro', [[446, 0.9, 1], [449, 1.02, 1], [482, 1.02], [512, 1.0], [542, 1.0], [574, 0.96]].map(([y, k, a]) => anel(ant, y, a ? [2, -4, -10, -4, 4, 8, 8, 2, 6] : null, k, y > 540 ? AM : AB))); cor(COURO(0.3)); for (const y of [472, 498, 520]) loft('antebraco', 'couro', [[-7, 1.0], [-6, 1.06], [6, 1.07], [7, 1.0]].map(([q, k]) => anel(ant, y + q, [4, 0, -4, 0, 4, 6, 4, 0, 2], k, AB)));
  { /** Folha: placa em ponta com quina no meio. `u`: direção em graus; `l`: meia largura. */
    const folha = (u, l, yp, y0, y1, t, { kp = 1.4, k = 1.1, up = u, w = AB, corte = 0.5, qu = 1.24 } = {}) => { const g = u * GRAU, m = lerp(y0, y1, 0.3); cor(ACO(t)); par('antebraco', 'folha', { t: ant(up, yp, kp), a: ant(u - l, y0, k), b: ant(u - l * 0.96, lerp(y0, y1, 0.62), k), c: ant(u - l * 0.1, y1, k + 0.03), d: ant(u + l * 0.9, lerp(y0, y1, 0.7), k), e: ant(u + l, y0 + (y1 - y0) * 0.06, k), m: ant(u, m, qu) }, ['t a m +.16', 'a b m +.06', 'b c m -.08', 'c d m -.14', 'd e m -.04', 'e t m +.02'], w, [Math.sin(g), 0, Math.cos(g)], 0.024); void corte; };
    // de baixo para cima: cada fileira cobre a raiz da outra
    folha(8, 36, 414, 446, 506, 0.34, { kp: 1.12, up: 14, k: 1.05, qu: 1.12 }); folha(-50, 28, 446, 462, 508, 0.28, { kp: 1.1, k: 1.04, qu: 1.1 }); folha(146, 32, 444, 462, 520, 0.38, { kp: 1.2, up: 150, k: 1.05, qu: 1.14 });
    folha(52, 32, 421, 448, 512, 0.44, { kp: 1.26, up: 46, k: 1.1, qu: 1.2 }); folha(100, 36, 390, 434, 516, 0.5, { kp: 1.56, up: 98, k: 1.13, qu: 1.3 });
    folha(22, 32, 460, 488, 544, 0.4, { kp: 1.26, up: 30, k: 1.17, qu: 1.27 }); folha(128, 32, 506, 512, 554, 0.38, { kp: 1.34, up: 132, k: 1.17, qu: 1.27 }); folha(80, 38, 476, 500, 558, 0.5, { kp: 1.46, up: 84, k: 1.23, qu: 1.42 });
    // espinhos que saltam para fora, como na silhueta
    for (const [u, y0, y1, k, r, t] of [[104, 494, 450, 1.86, 13, 0.42], [100, 534, 502, 1.98, 11, 0.4], [96, 566, 540, 1.62, 9, 0.4]]) { cor(ACO(t)); mecha('antebraco', 'ponta', [ant(u, y0, 1.0), ant(u, lerp(y0, y1, 0.5), lerp(1, k, 0.62)), ant(u, y1, k)], [r, r * 0.72, 0.4], X, AB, { grosso: 0.6, fina: true }); }
    cor(ACO(0.4)); loft('antebraco', 'punho', [[548, 1.06], [550, 1.18], [578, 1.24], [581, 1.1]].map(([y, k]) => anel(ant, y, [2, 0, -5, 0, 2, 4, 4, 2, 4], k, AM)));
    folha(72, 38, 526, 552, 592, 0.52, { kp: 1.5, k: 1.31, w: AM, qu: 1.5 }); folha(14, 24, 532, 552, 586, 0.42, { kp: 1.36, k: 1.28, w: AM, qu: 1.36 });
  }

  // ---------- caveira: só no ombro esquerdo, de frente para fora ----------
  { const OM = 'Arm:.5 Shoulder:.5', so = { par: false }, EIX = 1057, cav = ([u, y, c]) => [u, y, EIX - c];
    /** Peça simétrica em volta do plano da caveira: descreve a metade da frente (c > 0). */
    const dupla = (tag, o, faces, frente, funda = 0.03, op = {}) => { const P = {}, eixo = new Set(); for (const [n, q] of Object.entries(o)) { P[n] = dx(cav(q)); if (q[2]) P[n + "'"] = dx(cav([q[0], q[1], -q[2]])); else eixo.add(n); } const outro = (f) => f.split(' ').map((n) => (/^[+@-]/.test(n) || eixo.has(n) ? n : n + "'")).join(' '); malha('ombreira', tag, P, faces.flatMap((f) => [f, outro(f)]), OM, { par: false, frente, funda, raiz: true, ...op }); };
    const dois = (f) => { for (const s of [1, -1]) f(s); };
    // miolo escuro: ombro, fundo da boca e das órbitas
    cor(COURO(0.05)); loft('ombreira', 'miolo', [[92, 238, 34, 50], [112, 236, 46, 60], [150, 236, 46, 58], [180, 242, 34, 44], [197, 246, 20, 22]].map(([u, y, a, b]) => [OITO(0.5).map(([q, v]) => dx(cav([u, y + q * a, v * b]))), OM]), so); rocha('ombreira', 'miolo', [[150, 256, 48], [150, 256, -48], [206, 262, 26], [206, 262, -26], [214, 300, 14], [214, 300, -14], [152, 306, 50], [152, 306, -50]].map((q) => dx(cav(q))), OM, so);
    // crista de chapas junto ao pescoço, em arco da frente para trás
    for (const [L, t] of [[[[104, 262, 88], [96, 236, 92], [98, 212, 82], [103, 170, 40], [101, 196, 14]], 0.42], [[[121, 262, 84], [113, 240, 86], [118, 214, 74], [124, 196, 44], [122, 186, 14]], 0.5]]) dois((s) => { const P = {}; L.forEach(([u, y, c], i) => { P['a' + i] = cav([u, y, c * s]); P['b' + i] = cav([u + 20, y + 12, c * 0.86 * s]); }); cor(ACO(t)); par('ombreira', 'crista', P, L.slice(1).map((_, i) => `a${i} a${i + 1} b${i + 1} b${i} ${['+.04', '-.04', '+.08', '+.02'][i]}`), OM, [-0.2, 1, 0.3 * s], 0.03, so); });
    cor(ACO(0.48)); rocha('ombreira', 'crista', [[100, 196, 16], [100, 196, -16], [122, 184, 16], [122, 184, -16], [142, 188, 18], [142, 188, -18], [128, 210, 20], [128, 210, -20]].map((q) => dx(cav(q))), OM, so);
    // crânio
    cor(ACO(0.52)); dupla('cranio', { t0: [124, 188, 0], t1: [126, 196, 36], t2: [128, 220, 60], a0: [164, 184, 0], a1: [162, 193, 32], a2: [156, 214, 57], f0: [196, 204, 0], f1: [197, 206, 20], f2: [190, 210, 44], f3: [180, 218, 58], b0: [209, 221, 0], b1: [212, 227, 10], b2: [207, 208, 43], b3: [190, 215, 57], n0: [214, 231, 0], n1: [212, 235, 7], h1: [217, 250, 11], h2: [217, 250, 0], e1: [205, 231, 14], e2: [200, 214, 43], e3: [186, 226, 52], e4: [192, 243, 42], e5: [203, 243, 21], z1: [204, 249, 33], z2: [180, 240, 65], z3: [146, 246, 76], z4: [172, 256, 60], z5: [196, 262, 40], m0: [221, 262, 0], m1: [219, 262, 18], m2: [206, 264, 33] },
      ['t0 t1 a1 a0 +.06', 't1 t2 a2 a1 -.04', 'a0 a1 f1 f0 +.12', 'a1 a2 f3 f2 f1 +.04', 'f0 f1 b1 b0 +.02', 'f1 f2 b2 b1 +.06', 'f2 f3 b3 b2 +.02', 'b1 b2 e2 e1 -.14', 'b2 b3 e3 e2 -.1', 'b0 b1 n1 n0 +.12', 'b1 e1 e5 n1 +.02', 'n1 e5 z1 h1 +.04', 'e5 e4 z1 +.08', 'e4 e3 z2 z1 +.08', 'e3 b3 z2 +.02', 'b3 f3 a2 z2 -.02', 'a2 t2 z3 z2 -.06', 'z2 z3 z4 +.02', 'z1 z2 z4 z5 -.12', 'h1 z1 m2 m1 -.02', 'z1 z5 m2 -.1', 'h2 h1 m1 m0 +.06'], [1, 0.2, 0], 0.03, { avesso: COURO(0.04) });
    // dentes
    cor(ACO(0.7)); dois((s) => { const dente = (u, y, c, l, r, sobe = 1) => rocha('ombreira', 'dente', [[u, y, c - r], [u, y, c + r], [u + r * 0.9, y, c], [u - r, y, c], [u + r * 0.5, y + sobe * l * 0.45, c - r * 0.9], [u + r * 0.5, y + sobe * l * 0.45, c + r * 0.9], [u + r * 0.2, y + sobe * l, c]].map(([a, q, b]) => dx(cav([a, q, b * s]))), OM, so);
      dente(217, 256, 20, 26, 6); dente(219, 258, 10.5, 15, 4.5); dente(220, 258, 3.6, 16, 4); dente(206, 260, 31, 14, 5);
      dente(226, 304, 4, 15, 4.4, -1); dente(224, 304, 13, 16, 4.6, -1); dente(218, 304, 23, 24, 6, -1); dente(202, 302, 36, 20, 6, -1); });
    // mandíbula: sobe até a têmpora e fecha num queixo em ponta
    cor(ACO(0.5)); dupla('mandibula', { r0: [150, 258, 64], r1: [172, 258, 60], r2: [178, 284, 54], r3: [194, 298, 46], r4: [216, 304, 28], r5: [230, 303, 0], q0: [150, 300, 66], q1: [172, 316, 60], q2: [204, 318, 42], q3: [234, 320, 12], q4: [247, 342, 0], m: [234, 312, 0], n: [212, 312, 32] }, ['r0 r1 r2 q0 +.02', 'r2 r3 q1 q0 -.06', 'r3 r4 n +.12', 'r3 n q2 q1 -.02', 'r4 r5 m n +.14', 'n m q3 q2 -.02', 'm q4 q3 -.06'], [1, 0, 0.3], 0.034);
    cor(ACO(0.38)); dupla('mandibula', { a: [138, 296, 66], b: [168, 316, 60], c: [200, 322, 42], d: [222, 332, 0], e: [148, 330, 62], f: [184, 336, 46], g: [216, 353, 0] }, ['a b e +.04', 'b c f e', 'c d g f -.04'], [1, 0, 0.3], 0.03);
    // abas em estrela, na frente e atrás do ombro
    dois((s) => { cor(ACO(0.5)); const P = [[150, 246, 70], [118, 240, 84], [84, 264, 104], [104, 288, 100], [129, 312, 82], [134, 290, 80], [150, 276, 72]]; leque('ombreira', 'aba', P.map(([u, y, c]) => cav([u, y, c * s])), cav([116, 274, 104 * s]), s > 0 ? [0.12, 0.08, -0.02, -0.14, -0.1, -0.04, 0.02] : [0.1, 0.06, -0.02, -0.14, -0.1, -0.04, 0.02], OM, [0, 0, s], 0.034, so); });
    // chifres: um no meio e um de cada lado
    cor(ACO(0.5)); const chifre = (l, r) => loft('ombreira', 'chifre', l.map(([u, y, c], i) => { const a = l[Math.max(0, i - 1)], b = l[Math.min(l.length - 1, i + 1)], t = dx(cav(b)).sub(dx(cav(a))).normalize(), U = V(0, 0, 1).addScaledVector(t, -t.z).normalize(), W = t.clone().cross(U), q = dx(cav([u, y, c])); return [[[1, 0], [0.3, 0.9], [-0.7, 0.7], [-0.7, -0.7], [0.3, -0.9]].map(([x, z]) => q.clone().addScaledVector(W, px(x * r[i])).addScaledVector(U, px(z * r[i]))), OM]; }), so);
    chifre([[184, 208, 0], [196, 184, 0], [194, 160, 0], [164, 126, 0]], [18, 16, 12, 0.3]); dois((s) => chifre([[146, 222, 42 * s], [152, 198, 56 * s], [150, 174, 62 * s], [130, 142, 56 * s]], [17, 15, 11, 0.3]));
    // brasa azul no fundo das órbitas
    cor(ACESO(1)); dois((s) => rocha('fendas', 'fenda', [[199, 230, 22], [194, 229, 40], [197, 224, 31], [196, 235, 31], [201, 230, 30]].map(([u, y, c]) => dx(cav([u, y, c * s]))), OM, so)); }

  // ---------- panos ----------
  const mistura = (l, y, k0 = 1) => { let i = 0; while (i < l.length - 1 && y > l[i + 1][0]) i++; const k = i < l.length - 1 ? sm(y, l[i][0], l[i + 1][0]) : 0; return [[l[i][1], (1 - k) * k0], ...(k > 0 ? [[l[i + 1][1], k * k0]] : [])]; }, soma = (l) => { const m = new Map(); for (const [n, x] of l) m.set(n, (m.get(n) || 0) + x); return pesos([...m]); };
  const PF = (p) => soma(mistura([[520, 'Hips'], [590, 'PanoF'], [700, 'BarraF']], deY(p))), CAP = (l) => [[348, 'Spine2'], [410, l + 'Capa1'], [530, l + 'Capa2'], [670, l + 'Capa3'], [800, l + 'Capa4']];
  const PCP = (p) => { const y = deY(p), d = deD(p), e = sm(d, 12, 78), r = sm(-d, 12, 78); return soma([...mistura(CAP('Left'), y, e), ...mistura(CAP('Right'), y, r), ...mistura(CAP('Meio'), y, 1 - e - r)]); };
  // tabardo cobalto, com barra de aço em ponta e o desenho de chamas
  cor((v) => PANO(0.5 + 0.05 * Math.cos(deD(v) / 7) - 0.06 * sm(deY(v), 600, 790))); chapa('tabardo', [[[0, 512, 934], [22, 512, 935], [43, 514, 938]], [[0, 580, 931], [23, 580, 932], [46, 580, 936]], [[0, 660, 927], [23, 660, 928], [45, 660, 932]], [[0, 720, 925], [24, 718, 926], [47, 714, 930]], [[0, 772, 924], [24, 764, 925], [47, 754, 929]], [[0, 836, 924], [16, 814, 925], [40, 780, 927]]], { w: PF, esp: 0.014, bisel: 0.003, borda: null, oca: true, forro: PANO(0.24), tag: 'pano', meio: true });
  cor(ACO(0.58)); meia('tabardo', 'moldura', { a: [50, 750, 925], b: [53, 790, 925], c: [0, 853, 919], d: [0, 836, 917], e: [12, 818, 918], f: [40, 782, 920], g: [42, 763, 921] }, ['a b f g +.1', 'b c d e f +.02'], PF, FRENTE, 0.02); meia('tabardo', 'moldura', { t: [0, 796, 918], a: [15, 823, 918], v: [0, 852, 915], m: [0, 823, 911] }, ['t a m +.12', 'a v m -.06'], PF, FRENTE, 0.014);
  { const chama = (l, g) => { const P = l.map(([d, y]) => pousa(V(px(d), fy(y), 0), Z, (t) => t.tag === 'pano' && t[0].p.z > 0)); if (P.every(Boolean)) fita('tabardo', 'bordado', P, g, 1.2, PF, { n: Z }); }; cor(fino(OUROF(0.13)));
    chama([[5, 634], [8, 650], [14, 666], [9, 688], [5, 706], [9, 726], [18, 742], [22, 758], [21, 774], [18, 790]], [0.4, 1.4, 1.8, 1.6, 2, 2.2, 2, 1.8, 1.2, 0.3]); chama([[17, 634], [22, 650], [30, 664], [22, 676], [30, 696]], [0.4, 1.5, 2, 1.8, 0.3]); chama([[14, 666], [22, 676], [26, 690]], [1.2, 1.4, 0.3]); chama([[29, 712], [35, 726], [31, 742], [22, 756]], [0.3, 1.6, 1.8, 0.8]); chama([[18, 742], [14, 734], [13, 722]], [1.2, 1.2, 0.3]); }

  // capa rasgada: uma folha só, presa sob as omoplatas, com cinco caudas de tamanhos diferentes que o vento leva para a esquerda dele
  const escuro = (t, v) => { const y = deY(v); return PANOC(t + 0.04 * sm(y, 380, 760), 0.76 + 0.04 * sm(y, 700, 860)); };
  { const LIN = [[332, 1104, 1100, 1100, [-106, -76, -42, 0, 42, 76, 94, 106]], [392, 1112, 1121, 1112, [-105, -74, -40, 0, 42, 78, 98, 112]], [456, 1112, 1127, 1118, [-106, -74, -38, 2, 44, 84, 106, 122]], [530, 1110, 1134, 1126, [-107, -75, -38, 2, 46, 92, 116, 136]], [610, 1108, 1140, 1138, [-109, -78, -40, 2, 50, 104, 132, 158]], [690, 1108, 1148, 1158, [-112, -82, -42, 0, 56, 118, 160, 198]]], ond = [0, 12, -9, 9, -11, 10, -4, 2], P = {}, faces = [];
    // fundo da capa: dobras em V no alto, ondas embaixo
    LIN.forEach(([y, r, c, e, D], j) => D.forEach((d, i) => { const s = T.MathUtils.clamp(d / 110, -1, 1.4), q = s < 0 ? lerp(c, r, s * s) : lerp(c, e, Math.min(1, s * s)); P[`l${j}_${i}`] = [d, y + (j && j < 4 ? Math.max(0, 1 - Math.abs(s)) * [0, 26, 34, 24][j] : 0), q + ond[i] * sm(y, 330, 500) + (j % 2 ? 2 : -2) * (i % 2 ? 1 : -1) * (j ? 1 : 0)]; if (j && i) { const a = `l${j - 1}_${i - 1}`, b = `l${j - 1}_${i}`, k = `l${j}_${i}`, m = `l${j}_${i - 1}`, t = [0.07, -0.05, 0.03, -0.08, 0.05, -0.03, 0.06][(i * 3 + j * 2) % 7]; faces.push(...((i + j) % 2 ? [`${a} ${b} ${m} ${t < 0 ? '' : '+'}${t}`, `${b} ${k} ${m} ${-t < 0 ? '' : '+'}${-t}`] : [`${a} ${b} ${k} ${t < 0 ? '' : '+'}${t}`, `${a} ${k} ${m} ${-t < 0 ? '' : '+'}${-t}`])); } }));
    Object.assign(P, { a1: [-70, 742, 1122], a2: [-89, 834, 1124], a3: [-103, 758, 1112], b1: [-6, 790, 1156], b2: [-25, 826, 1154], b3: [-37, 854, 1150], b4: [-61, 772, 1136], c1: [68, 716, 1156], c2: [54, 796, 1166], c3: [31, 834, 1166], c4: [29, 876, 1160], c5: [5, 934, 1148], c6: [-2, 880, 1158], d1: [170, 746, 1178], d2: [176, 796, 1190], d3: [183, 828, 1192], d4: [184, 858, 1192], d5: [157, 822, 1184], d6: [134, 802, 1176], d7: [100, 786, 1168], d8: [84, 728, 1160], e1: [207, 722, 1172], e2: [226, 734, 1174], e3: [226, 768, 1194], e4: [241, 798, 1210], e5: [257, 866, 1226], e6: [242, 920, 1240], e7: [225, 836, 1218], e8: [205, 811, 1204] });
    const l = (i) => 'l5_' + i; faces.push(`${l(0)} ${l(1)} a1 a3 +.04`, 'a3 a1 a2 -.04', `${l(1)} ${l(2)} b4 a1 +.02`, `${l(2)} ${l(3)} b1 b4 -.04`, 'b4 b1 b2 +.04', 'b4 b2 b3 -.04', `${l(3)} ${l(4)} c2 b1 +.03`, `${l(4)} c1 c2 -.04`, 'b1 c2 c3 c6 -.02', 'c3 c4 c6 +.04', 'c6 c4 c5 -.05', `${l(4)} ${l(5)} d8 c1 +.02`, `${l(5)} ${l(6)} d6 d7 d8 -.03`, `${l(6)} d1 d2 d6 +.04`, 'd6 d2 d3 d5 -.02', 'd5 d3 d4 -.05', `${l(6)} ${l(7)} e1 d1 +.04`, 'e1 e2 e3 +.02', 'e1 e3 d2 d1 -.03', 'd2 e3 e4 e8 +.03', 'e8 e4 e5 e7 -.03', 'e7 e5 e6 -.05');
    cor((v) => escuro(0.66 + 0.05 * Math.cos(deD(v) / 11), v)); pano('capa', 'pano', P, faces, PCP, 5, ' -.28 @.8'); }

  // ---------- pés: desenhados na pose T, apontados para a frente (u para fora, v para a ponta, h do chão), em pixels ----------
  estado.folha = null; const Fo = onde('Foot'); Fo.x -= CX; const pe = (u, h, v) => V(Fo.x + px(u), px(h), Fo.z + px(v)), sola = (o) => Object.fromEntries(Object.entries(o).map(([n, q]) => [n, pe(...q)]));
  const fatia = (v, a, h0, h1, w, t = 0.6) => [[[-1, 0], [-1, 0.55], [-t, 1], [t, 1], [1, 0.55], [1, 0]].map(([x, y]) => pe(x * a, h0 + y * (h1 - h0), v)), w];
  cor(COURO(0.42)); loft('pe', 'miolo', [fatia(-44, 24, 2, 40, 'Foot'), fatia(-20, 28, 2, 72, 'Foot'), fatia(10, 30, 2, 80, 'Foot'), fatia(40, 31, 2, 68, 'Foot'), fatia(70, 32, 2, 50, 'Foot:.6 ToeBase:.4'), fatia(100, 30, 2, 36, 'ToeBase'), fatia(124, 24, 2, 24, 'ToeBase')]);
  loft('pe', 'miolo', [[96, 27, 'Leg:.7 Foot:.3'], [74, 30, 'Foot:.7 Leg:.3'], [50, 30, 'Foot']].map(([h, r, w]) => [OITO(0.5).map(([a, b]) => pe(a * r, h, b * r * 1.1 - 2)), w]));
  // calcanhar: ferradura baixa e a chapa de trás
  cor(ACO(0.42)); par('pe', 'calcanhar', sola({ a: [35, 0, 4], b: [35, 27, 0], c: [33, 30, -34], d: [18, 31, -56], e: [-18, 31, -56], f: [-33, 30, -34], g: [-35, 27, 0], h: [-35, 0, 4], c0: [34, 0, -36], d0: [19, 0, -58], e0: [-19, 0, -58], f0: [-34, 0, -36] }), ['a b c c0 +.04', 'c d d0 c0 -.02', 'd e e0 d0 +.06', 'e f f0 e0 -.02', 'f g h f0 +.04'], 'Foot', [0, 0, -1], 0.02);
  cor(ACO(0.36)); par('pe', 'calcanhar', sola({ a: [31, 28, -10], b: [30, 50, -14], c: [16, 66, -44], d: [-16, 66, -44], e: [-30, 50, -14], f: [-31, 28, -10], g: [-18, 30, -52], h: [18, 30, -52] }), ['a b c h +.04', 'c d g h +.08', 'd e f g'], 'Foot', [0, 0.1, -1], 0.02);
  // peito do pé: a faixa em V com cravo e a lamela por baixo
  const tira = (v, h, vs, hs, a, w = 'Foot') => [[[-0.8, hs - 5, vs - 2], [-1, hs, vs], [-0.62, lerp(hs, h, 0.66), lerp(vs, v, 0.62)], [0, h, v], [0.62, lerp(hs, h, 0.66), lerp(vs, v, 0.62)], [1, hs, vs], [0.8, hs - 5, vs - 2]].map(([x, y, z]) => pe(x * a, y, z)), w];
  cor(ACO(0.36)); loft('pe', 'lamela', [tira(74, 62, 40, 26, 31), tira(76, 60, 41, 24, 33), tira(112, 47, 82, 14, 34), tira(113, 43, 83, 12, 31)]); loft('pe', 'lamela', [[36, 24, 34], [38, 25, 36], [92, 24, 36], [94, 22, 33]].map(([v, h, a]) => [[[-1, 0], [-1, 0.9], [-0.8, 1], [0.8, 1], [1, 0.9], [1, 0]].map(([x, y]) => pe(x * a, y * h, v)), 'Foot:.7 ToeBase:.3']));
  cor(ACO(0.46)); loft('pe', 'faixa', [tira(44, 84, 4, 42, 34), tira(46, 87, 6, 42, 37), tira(86, 69, 46, 26, 38), tira(88, 65, 47, 24, 35)]); for (const s of [1, -1]) { cor(ACO(0.7)); cravo('pe', pe(s * 37, 44, 32), V(s, 0.5, 0.3), 6, 'Foot', { alto: 0.7 }); }
  // biqueira em bloco facetado
  { const B = { a: [0, 48, 108], b: [23, 40, 100], c: [35, 24, 94], d: [37, 0, 90], e: [0, 30, 156], f: [26, 20, 136], g: [30, 0, 140], h: [0, 0, 180], b2: [-23, 40, 100], c2: [-35, 24, 94], d2: [-37, 0, 90], f2: [-26, 20, 136], g2: [-30, 0, 140] };
    cor(ACO(0.46)); par('pe', 'bico', sola(B), ['a b f e +.04', 'b c f -.02', 'c d g f -.1', 'e f h -.02', 'f g h -.12', 'a e f2 b2 +.12', 'b2 f2 c2 +.06', 'c2 f2 g2 d2 -.06', 'e h f2 +.06', 'f2 h g2 -.08'], 'ToeBase', [0, 1, 0.2], 0.012); }

  // ---------- mãos: luva de couro, chapas nas costas e nas falanges, cravos azuis sobre os nós e as pontas dos dedos azuis; `abre` leva cada ponto para a mão aberta da pose T ----------
  const fechada = matrizesPunho({ J, onde, MAO, CX, troca }), maos = criarPose(fechada), H = onde('Hand'); H.x -= CX; estado.folha = maos.abre;
  const m3 = (a, b, c) => V(H.x + px(a), H.y + px(b), H.z + px(c)), aro = (a, l, w = 'Hand', k = 1) => [l.map(([c, b]) => m3(a, b * k, c * k)), w];
  cor(COURO(0.42)); const palma = [[36, 12], [31, 24], [-30, 24], [-37, 12], [-36, -10], [-25, -20], [25, -20], [36, -10]]; loft('mao', 'mao', [aro(-6, palma, 'Hand:.7 ForeArm:.3', 0.8), aro(8, palma, 'Hand', 0.96), aro(46, palma), aro(58, palma, 'Hand', 0.88)]);
  MAO.dedos.forEach(([, k], i) => { const c = k * PASSO, e = i === 3 ? -1 : 1; cor(ACO([0.46, 0.5, 0.46, 0.4][i])); malha('mao', 'dorso', pts({ a: m3(2, 24, c * 0.86 - 7), b: m3(2, 24, c * 0.86 + 7), c: m3(47, 27, c + 9), d: m3(47, 27, c - 9), m: m3(26, 32, c * 0.94 + e) }), ['a b m +.12', 'b c m +.02', 'c d m -.1', 'd a m -.02'], 'Hand', { frente: [0, 1, 0], funda: 0.02 }); });
  cor(ACO(0.42)); malha('mao', 'dorso', pts({ a: m3(6, 12, -38), b: m3(6, -12, -37), c: m3(52, -12, -40), d: m3(52, 12, -41), m: m3(30, 0, -45) }), ['a b m', 'b c m -.06', 'c d m -.08', 'd a m +.08'], 'Hand', { frente: [0, 0, -1], funda: 0.016 });
  const DEDOS = (k) => (l) => l.map((t) => { const n = t[1].p.clone().sub(t[0].p).cross(t[2].p.clone().sub(t[0].p)).normalize(), x = 0.16 * n.dot(V(0.6, 0.6, 0.4)); return t.map((v) => ({ ...v, mix: ACESO(T.MathUtils.clamp(k + x, 0.05, 0.9)) })); }); // o azul é "aceso" baixo: o shader sobe o brilho com as cargas
  MAO.dedos.forEach(([n, k, t], i) => { const c = k * PASSO, no = ([a, b]) => [DEDO[0][0] + (a - DEDO[0][0]) * t, DEDO[0][1] + (b - DEDO[0][1]) * t]; for (let f = 0; f < 3; f++) { const A = no(DEDO[f]), B = no(DEDO[f + 1]), dir = [B[0] - A[0], B[1] - A[1]], q = Math.hypot(...dir), u = [dir[0] / q, dir[1] / q], nf = [-u[1], u[0]], e = [11, 10, 9][f], r = [9.2, 8.8, 8][f], at = (s, h, z) => m3(A[0] + u[0] * s + nf[0] * h, A[1] + u[1] * s + nf[1] * h, c + z), sec = (s, g) => [[-0.55, -1], [0.3, -1], [1, -0.55], [1, 0.55], [0.3, 1], [-0.55, 1]].map(([h, z]) => at(s, h * e * g, z * r * g)), w = `Hand${n}${f + 1}`;
    estado.corta = f === 2 ? DEDOS(0.42) : facetas(0.12); cor(f === 2 ? ACESO(0.4) : f ? ACO(0.4) : ACO(0.36)); loft('mao', 'dedo', [[sec(f ? -5 : -8, 0.72), w], [sec(f ? -2 : -4, 1), w], [sec(q - 4, 1), w], [sec(q + (f === 2 ? 4 : 1), 0.74), w]]); estado.corta = facetas(0.12);
    if (!f) { const N1 = `Hand${n}1`; estado.corta = DEDOS(0.44 - (i % 2) * 0.04); cor(ACESO(0.4)); malha('mao', 'cravo_azul', pts({ a: at(-13, e - 1, -r * 0.95), b: at(-13, e - 1, r * 0.95), c: at(7, e, r * 1.06), d: at(7, e, -r * 1.06), v: at(20, e - 2, 0), m: at(-1, e + 13, 0) }), ['a b m', 'b c m', 'c v m', 'v d m', 'd a m'], N1, { frente: [0.3, 1, 0], funda: 0.016 }); estado.corta = facetas(0.12);
      cor(ACO(0.5)); malha('mao', 'falange', pts({ a: at(18, e, -r), b: at(18, e, r), c: at(q - 1, e + 1, r * 1.05), d: at(q - 1, e + 1, -r * 1.05), m: at(q * 0.62, e + 5, 0) }), ['a b m +.08', 'b c m -.02', 'c d m -.1', 'd a m +.02'], N1, { frente: [0.6, 1, 0], funda: 0.014 }); } } });
  { const P = MAO.polegar.map((q) => q.map((v) => v * ESC)); for (let f = 0; f < 3; f++) { const a = m3(...P[f]), b = m3(...P[f + 1]), d = b.clone().sub(a), q = d.length(); d.normalize(); const U = Z.clone().addScaledVector(d, -d.z).normalize(), W = d.clone().cross(U), r = [13, 12, 10.5][f], sec = (s, g) => OITO(0.5).map(([x, y]) => a.clone().addScaledVector(d, s).addScaledVector(U, px(x * r * g)).addScaledVector(W, px(y * r * g))), w = f ? `HandThumb${f + 1}` : 'Hand:.3 HandThumb1:.7'; estado.corta = f === 2 ? DEDOS(0.42) : facetas(0.12); cor(f === 2 ? ACESO(0.4) : ACO(0.4 + f * 0.1)); loft('mao', 'polegar', [[sec(-px(4), 0.75), w], [sec(0, 1), w], [sec(q - px(2), 1), w], [sec(q + px(3), 0.72), w]]); estado.corta = facetas(0.12); } }
  estado.folha = null; estado.corta = null; estado.mix = null;

  // o traço usa os blocos inteiros, antes de sumirem as faces escondidas, na pose em que foram desenhados
  const SLOT = /^(crina|ombreira|cinturao|placas|tabardo|capa|joelheiras|fendas)$/, semLado = (p) => p.replace(/[ED]$/, ''); for (const t of tris) if (SLOT.test(semLado(t.peca))) t.peca = semLado(t.peca);
  const equipamento = tris.filter((t) => SLOT.test(t.peca)), dele = tris.filter((t) => !SLOT.test(t.peca)); tris.length = 0; tris.push(...dele);
  const inteiros = [...tris, ...equipamento].map((t) => Object.assign([...t], { vol: t.vol, zona: t.zona, peca: t.peca, tag: t.tag, lado: t.reduce((s, v) => s + v.p.x, 0) })), naFolha = criarPose(new Map([...M].map(([j, m]) => [j, fechada.has(j) ? m.clone().multiply(fechada.get(j)) : m])));
  naFolha.marca(inteiros); const mem = (t) => (/^(mao|antebraco)/.test(t.peca) ? 'm' + (t.lado > 0 ? 'E' : 'D') : /^(capa|tabardo)$/.test(t.peca) ? t.peca : ''), ombro = (t) => /^(braco|ombreira)/.test(t.peca), FINO = /friso|cravo|dente|dedo|garra|escama|moldura|viseira|calota|queixeira|aba|dobra|atadura|couro|fivela|pingente|falange|dorso|fileira|faixa|tira|musculo/;
  const tracos = tracar(inteiros.filter((t) => !/fendas/.test(t.peca) && !/bordado|cravo$|lasca|dobra|musculo|friso|folha|ponte|fundo|medalhao/.test(t.tag)), { junto: (a, b) => (mem(a) === mem(b) || ombro(a) || ombro(b)) && !(a.peca === 'capa' && b.peca === 'capa'), slot: (t) => (SLOT.test(t.peca) ? t.peca : null), largura: (a, b) => (a.peca === 'cabeca' ? 0.5 : a.tag === 'escama' && b.tag === 'escama' && a.peca === 'tronco' ? 0.4 : FINO.test(a.tag) || FINO.test(b.tag) ? 0.55 : 0.9), abreDir: naFolha.abreDir });
  esconder(tris);
  const n0 = tris.length; tris.push(...equipamento); maos.marca(tris, (t) => /^mao/.test(t.peca)); facetar(tris, 12); sombrear(tris.filter((t) => t.peca !== 'fendas')); for (const t of tris) t.forEach((v) => { v.ao ??= 1; }); pincelar(tris, naFolha);
  for (const t of tris) if (t[0].f) t.forEach((v) => { v.nt = maos.abreDir(t.nf, v.w); });
  return { corpo: tris.slice(0, n0), equipamento: tris.slice(n0), tracos };
}
