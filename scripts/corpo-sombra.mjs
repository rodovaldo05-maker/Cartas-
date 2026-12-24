// GUERREIRO DAS SOMBRAS: capuz de pano sobre a máscara branca, ombreiras de aro prateado com o losango branco, couraça em V, manoplas de concha, tassetas em lamelas, saiote rasgado e, moldadas de sombra, a espada, o escudo e o machado (armas-sombra.mjs).
// Traçado sobre a folha de três vistas sem armas. Coordenadas em pixels da folha: [d, y, p]. d = distância até o eixo do corpo (frente), y = altura, p = posição na vista de lado (menor = mais à frente; 1015 = eixo do corpo).
// Tudo é desenhado no lado esquerdo e espelhado, menos a aba curta do saiote, o estandarte da frente e as armas.
import * as T from 'three';
import { armasSombra, armas } from './armas-sombra.mjs';
import { COURO, OURO, PANO, PANOC, PELE, PLACA, criarArmadura, fino } from './kit-armadura.mjs';
import { V, ajustarMaos, criarKit, criarPose, esconder, facetar, matrizesPunho, pincelar, sombrear, tracar } from './kit-blocos.mjs';
const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1), FRISO = OURO, OSSO = PELE; // FRISO: a prata das molduras (cor própria do corpo). OSSO: o branco da máscara e do losango
export { armas };

const ESC = 395, PERFIL = 1015, CHAO = 1078, CX = 0.01; // px por metro, z = 0 no perfil, solas
const fy = (y) => (CHAO - y) / ESC, pz = (p) => (PERFIL - p) / ESC, dx = ([d, y, p]) => V(d / ESC, fy(y), pz(p)), sm = T.MathUtils.smoothstep, lerp = T.MathUtils.lerp;

// ---------- esqueleto: juntas na pose da folha ----------
const JUNTAS = {
  Hips: [0, 546, 1010], Spine: [0, 490, 1006], Spine1: [0, 424, 1006], Spine2: [0, 352, 1012], Neck: [0, 222, 1026], Head: [0, 184, 1014], HeadTop_End: [0, 57, 1010],
  Shoulder: [46, 254, 1038], Arm: [136, 278, 1048], ForeArm: [172, 428, 1058], Hand: [206, 566, 1012],
  UpLeg: [66, 562, 1008], Leg: [107, 778, 992], Foot: [122, 1006, 1046],
};
const S = Object.fromEntries(Object.entries(JUNTAS).map(([n, p]) => [n, dx(p)])), GRAU = Math.PI / 180;
const deBase = (x, y) => { const X1 = x.clone().normalize(), Y1 = y.clone().addScaledVector(X1, -y.dot(X1)).normalize(); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(X1, Y1, X1.clone().cross(Y1))); };
/** Giro que leva o eixo do braço (+x na pose T) para `d`, com as costas da mão viradas para fora e `giro` graus para a frente. */
const giroBraco = (d, giro) => deBase(d, V(Math.cos(giro * GRAU), 0, Math.sin(giro * GRAU)));
const giroPerna = (d, giro) => { const y = d.clone().normalize().negate(), z = V(Math.sin(giro * GRAU), 0, Math.cos(giro * GRAU)); z.addScaledVector(y, -z.dot(y)).normalize(); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(y.clone().cross(z), y, z)); };
const entre = (a, b) => S[b].clone().sub(S[a]);
/** Rotação de cada osso do lado esquerdo na pose da folha, em relação à pose T. */
const GIRO = {
  Arm: giroBraco(entre('Arm', 'ForeArm'), 0), ForeArm: giroBraco(entre('ForeArm', 'Hand'), 4), Hand: giroBraco(V(0.02, -1, 0.16), 4),
  UpLeg: giroPerna(entre('UpLeg', 'Leg'), 8), Leg: giroPerna(entre('Leg', 'Foot'), 18), Foot: giroPerna(V(0, -1, 0), 30),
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
/** Centro do cabo dentro do punho fechado, a partir da junta da mão. */
const PEGA = V(58, -20, 0).divideScalar(ESC);

// ---------- pose da folha: de pé, de frente, punhos caídos ----------
export const POSE = (() => {
  const p = Object.fromEntries(['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'LeftShoulder', 'RightShoulder', 'LeftToeBase', 'RightToeBase'].map((n) => [n, [0, 0, 0, 1]])), rel = (pai, n) => (pai ? GIRO[pai].clone().invert() : new T.Quaternion()).multiply(GIRO[n]), vira = (q) => [q.x, -q.y, -q.z, q.w];
  for (const [k, pai] of [['Arm'], ['ForeArm', 'Arm'], ['Hand', 'ForeArm'], ['UpLeg'], ['Leg', 'UpLeg'], ['Foot', 'Leg']]) { p['Left' + k] = rel(pai, k).toArray(); p['Right' + k] = vira(rel(pai, k)); }
  return p;
})();

// ---------- ossos a mais: o saiote em três tiras, o pano da frente em dois gomos, as tassetas, a aba do capuz, a arma da mão direita e o escudo. nome: [ponto na folha, osso pai] ----------
const TIRA = [[500, 1090, 100, 1040], [622, 1106, 134, 1056], [748, 1134, 190, 1070], [872, 1176, 230, 1090]]; // [y, p do meio, d dos lados, p dos lados]
const EXTRAS = {
  ...Object.fromEntries(TIRA.flatMap(([y, p, d, q], i) => [['MeioCapa' + (i + 1), [0, y, p], i ? 'MeioCapa' + i : 'Hips'], ['LeftCapa' + (i + 1), [d, y, q], i ? 'LeftCapa' + i : 'Hips'], ['RightCapa' + (i + 1), [-d, y, q], i ? 'RightCapa' + i : 'Hips']].map(([n, c, pai]) => [n, [c, pai]]))),
  PanoF: [[0, 540, 930], 'Hips'], BarraF: [[0, 660, 924], 'PanoF'], LeftTasseta: [[84, 476, 1000], 'Hips'], RightTasseta: [[-84, 476, 1000], 'Hips'],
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
  cria('Lanca', 'RightHand', V(-TP.Hand.x - PEGA.x, TP.Hand.y + PEGA.y, TP.Hand.z)); cria('Escudo', 'LeftForeArm', TP.ForeArm.clone().add(V(0.2, 0, 0))); // a espada e o machado usam o mesmo osso: só um dos dois existe de cada vez
}

export function corpoSombra({ J, CX, onde, troca }) {
  const kit = criarKit({ J, CX, troca, COLUNA: [[fy(544), 'Hips'], [fy(482), 'Spine'], [fy(420), 'Spine1'], [fy(354), 'Spine2'], [9, 'Spine2']] }), { tris, estado, coluna, OITO, unico, loft, rocha, malha, moldura, pousa } = kit;
  // da pose da folha para a pose T: inverso da mistura das matrizes dos ossos
  const matriz = (n, lado) => {
    const base = n.replace(/^(Left|Right)/, ''), pai = GIRO[base] ? base : /^Hand/.test(base) || base === 'Lanca' ? 'Hand' : base === 'Escudo' ? 'ForeArm' : /^Toe/.test(base) ? 'Foot' : null; if (!pai) return new T.Matrix4().makeTranslation(0, -ERGUE, 0);
    const g = GIRO[pai], q = lado < 0 ? new T.Quaternion(g.x, -g.y, -g.z, g.w) : g, m = (p) => V(lado * p.x + CX, p.y, p.z);
    return new T.Matrix4().makeTranslation(...m(S[pai]).toArray()).multiply(new T.Matrix4().makeRotationFromQuaternion(q)).multiply(new T.Matrix4().makeTranslation(...m(TP[pai]).negate().toArray()));
  };
  const M = new Map(Object.entries(J).map(([n, i]) => [i, matriz(n, n.startsWith('Right') || n === 'Lanca' ? -1 : 1)])), daFolha = criarPose(M).abre;
  const { par, meia, facetas, cor, px, oct, chapa, pts, fita, risca, cravo, mecha, pano } = criarArmadura(kit, { ESC, PERFIL, dx, fy, pz });
  const PEI = (p) => { const k = T.MathUtils.clamp((Math.abs(p.x - CX) - 0.17) / 0.12, 0, 1) * 0.25; return new Map([[J.Spine2, 1 - k], [p.x < CX ? J.RightShoulder : J.LeftShoulder, k]].filter(([, x]) => x > 0.001)); };
  const FRENTE = [0, 0, 1], TRAS = [0, 0.1, -1], deY = (p) => CHAO - p.y * ESC, deD = (p) => (p.x - CX) * ESC, ladoDe = (p) => (p.x < CX ? 'Right' : 'Left');
  const pesos = (l) => new Map(l.filter(([, x]) => x > 0.001).map(([n, x]) => [J[n], x]));
  /** Medidas na altura `y`: tabela [y, a, b, …]. */
  const em = (tab, y) => { let i = 1; while (i < tab.length - 1 && y > tab[i][0]) i++; const a = tab[i - 1], b = tab[i], k = T.MathUtils.clamp((y - a[0]) / (b[0] - a[0]), 0, 1); return a.slice(1).map((v, j) => lerp(v, b[j + 1], k)); };
  /** Ponto em volta de um membro de tabela [y, d, p, meia largura, meia espessura]. `u` em graus: 0 na frente, 90 para fora; `giro`: para onde a frente dele aponta. */
  const volta = (tab, giro = 0) => (u, y, k = 1) => { const [d, p, a, b] = em(tab, y), g = u * GRAU, t = giro * GRAU, x = Math.sin(g) * a * k, z = Math.cos(g) * b * k; return [d + x * Math.cos(t) + z * Math.sin(t), y, p - (z * Math.cos(t) - x * Math.sin(t))]; };
  const NOVE = [0, 34, 74, 112, 154, 206, 248, 286, 326]; // cantos de um anel, em graus
  const anel = (g, y, ys, k, w) => [NOVE.map((u, i) => dx(g(u, y + (ys ? ys[i] : 0), Array.isArray(k) ? k[i] : k))), w];
  /** Leque: contorno e um ponto alto no meio, com o tom de cada faceta. */
  const leque = (peca, tag, P, m, tons, w, frente, funda = 0.03, op = {}, faz = par) => { const o = Object.fromEntries(P.map((q, i) => ['p' + i, q])); o.m = m; faz(peca, tag, o, P.map((_, i) => `p${i} p${(i + 1) % P.length} m ${(tons[i % tons.length] < 0 ? '' : '+') + tons[i % tons.length]}`), w, frente, funda, op); };
  /** Moldura de prata que segue uma quina: `O` é a borda de fora, `I` a de dentro, ponto a ponto; `c`: miolo [d, y, p] que diz para que lado fica o lado de fora. */
  const aro = (peca, tag, O, I, w, { c = [0, 0, PERFIL], alto = 3, esp = 7, fecha = false, par: p2 = true, chanfro = 0.24 } = {}) => {
    const A = O.map(dx), B = I.map(dx), n = A.length, C = dx(c), sec = A.map((a, i) => { const i0 = fecha ? (i + n - 1) % n : Math.max(0, i - 1), i1 = fecha ? (i + 1) % n : Math.min(n - 1, i + 1), t = A[i1].clone().add(B[i1]).sub(A[i0]).sub(B[i0]), N = t.cross(B[i].clone().sub(a)).normalize(), fora = a.clone().sub(C); if (c[1] === 0) fora.setY(0); if (N.dot(fora) < 0) N.negate(); const m = (k, h) => a.clone().lerp(B[i], k).addScaledVector(N, px(h)); return [m(0, -esp), m(0, 0), m(chanfro, alto), m(1 - chanfro * 0.4, alto), m(1, 0), m(1, -esp)]; });
    if (fecha) moldura(peca, tag, sec, w, { par: p2 }); else loft(peca, tag, sec.map((s, i) => [s, Array.isArray(w) ? w[i] : w]), { par: p2 });
  };

  estado.folha = daFolha; estado.corta = facetas(0.12);
  // ---------- miolo escuro: corpo contínuo por baixo das chapas ----------
  const pescoco = (p) => { const k = sm(p.y, fy(228), fy(172)); return pesos([['Spine2', Math.max(0, 1 - 2 * k)], ['Neck', 1 - Math.abs(2 * k - 1)], ['Head', Math.max(0, 2 * k - 1)]]); };
  cor(COURO(0.12)); loft('tronco', 'pescoco', [oct(0, 252, 1030, 64, 58, pescoco), oct(0, 218, 1030, 44, 47, pescoco), oct(0, 192, 1026, 39, 46, pescoco), oct(0, 164, 1020, 38, 44, pescoco), oct(0, 142, 1012, 34, 40, pescoco)], unico);
  const TRO = [[234, 0, 1028, 66, 66], [262, 0, 1016, 98, 88], [300, 0, 1008, 107, 98], [345, 0, 1006, 106, 98], [392, 0, 1006, 92, 88], [432, 0, 1006, 83, 82], [470, 0, 1006, 78, 77], [548, 0, 1008, 75, 72]], vo = volta(TRO);
  cor(PLACA(0.16)); loft('tronco', 'tronco', TRO.slice().reverse().map(([y, , p, a, b]) => [OITO(0.5).map(([u, v]) => dx([u * a * 0.9, y, p - v * b * 0.9])), coluna]), unico);
  /** Ponto na frente do tronco, visto de frente; `tz`: nas costas, visto por trás. `e`: quanto salta para fora. */
  const curva = (d, a) => (1 - Math.min(1, Math.abs(d) / a) ** 2.6) ** (1 / 2.6);
  const fr = (d, y, e = 6) => { const [a, f] = em([[244, 96, 942], [262, 104, 928], [290, 110, 908], [326, 113, 900], [348, 111, 904], [384, 98, 914], [432, 85, 922], [470, 79, 924], [510, 78, 926]], y); return [d, y, 1010 - (1010 - f) * curva(d, a) - e]; };
  const tz = (d, y, e = 5) => { const [a, t] = em([[215, 104, 1086], [240, 108, 1098], [268, 113, 1108], [310, 114, 1112], [350, 108, 1106], [390, 96, 1096], [425, 86, 1088], [500, 80, 1082]], y); return [d, y, 1008 + (t - 1008) * curva(d, a) + e]; };
  const F = (o, e) => Object.fromEntries(Object.entries(o).map(([n, [d, y, x]]) => [n, fr(d, y, x ?? e)])), Tz = (o, e) => Object.fromEntries(Object.entries(o).map(([n, [d, y, x]]) => [n, tz(d, y, x ?? e)]));
  loft('tronco', 'ponte', [[88, 278, 1040, 38, 48, 'Spine2'], [112, 276, 1044, 40, 47, 'Spine2:.6 Shoulder:.4'], [132, 276, 1046, 36, 42, 'Shoulder:.4 Arm:.6']].map(([d, y, p, a, b, w]) => [OITO(0.5).map(([u, v]) => dx([d, y + u * a, p - v * b])), w]));
  cor(COURO(0.24)); loft('quadril', 'quadril', [oct(0, 498, 1006, 80, 70, 'Hips'), oct(0, 548, 1008, 88, 72, 'Hips'), oct(0, 590, 1006, 66, 62, 'Hips'), oct(0, 620, 1004, 26, 38, 'Hips')], unico);

  // ---------- cabeça: miolo escuro e a máscara branca, com a testa preta em losango e dois riscos de olho que descem em V ----------
  cor(COURO(0.08)); loft('cabeca', 'miolo', [[80, 1000, 22, 26], [94, 1002, 32, 40], [120, 1004, 38, 42], [150, 1006, 40, 42], [180, 1006, 35, 38], [206, 1004, 24, 34]].map(([y, p, a, b]) => oct(0, y, p, a, b, 'Head')), unico);
  /** Ponto na frente da máscara: a quina do meio é a mais avançada e as faces caem para os lados. */
  const mk = (d, y, e = 0) => { const [c, k] = em([[98, 925, 16], [112, 930, 18], [134, 934, 21], [166, 935, 23], [183, 937.5, 26], [200, 943, 27], [216, 950, 27]], y); return [d, y, c + k * (Math.abs(d) / 42) ** 1.25 - e]; }, K = (o, e = 0) => Object.fromEntries(Object.entries(o).map(([n, [d, y, x]]) => [n, mk(d, y, (x ?? 0) + e)]));
  const CAB = 'Head', PRETO = COURO(0.05); estado.corta = facetas(0.07);
  cor(OSSO(0.5)); meia('cabeca', 'mascara', K({ t: [0, 128], a: [25, 109], b: [43, 136], c: [44, 151], d: [30, 182], e: [16, 196], f: [11, 207], g: [0, 217], n: [0, 160, 1.4], q: [17, 130, 1], r: [25, 165, 2], s: [14, 172, 1], h: [0, 190, 1.6] }), ['t a q +.02', 'a b q -.08', 't q n +.12', 'q b r -.04', 'q r s n +.02', 'b c r -.1', 'c d r -.2', 's r d e -.06', 'n s h +.04', 's e f h +.02', 'h f g +.06'], CAB, FRENTE, 0.05, { avesso: PRETO });
  cor(PRETO); meia('cabeca', 'olho', K({ t: [0, 97], a: [27, 109], v: [0, 134, 1], m: [0, 116, 3] }, 2), ['t a m +.06', 'a v m +.22'], CAB, FRENTE, 0.012);
  meia('cabeca', 'olho', K({ a: [0, 164.5], b: [0, 174], c: [11, 157], d: [16, 150], e: [30, 143.5], p: [41, 135], g: [14, 145], h: [7, 153.5] }, 3.8), ['a b c h', 'h c d g', 'g d e', 'g e p'], CAB, FRENTE, 0.008);
  meia('cabeca', 'olho', K({ a: [0, 177.5], b: [0, 182.5], c: [13, 160.5], d: [24, 155], p: [32, 144], h: [12, 157], g: [22, 152] }, 3.8), ['a b c h', 'h c d g', 'g d p'], CAB, FRENTE, 0.008);
  cor(COURO(0.2)); par('cabeca', 'queixo', { a: [44, 152, 962], b: [31, 182, 955], c: [17, 197, 949], d: [12, 208, 953], e: [30, 204, 966], f: [45, 176, 978] }, ['a b f +.04', 'b c e f', 'c d e -.04'], CAB, [0.4, 0, 1], 0.03);
  estado.corta = facetas(0.12);

  // ---------- capuz: pano em facetas grandes, com o bico sobre a testa e a ponta para trás; a boca é funda e escura ----------
  const CAPUZ = (p) => { const k = sm(p.y, fy(196), fy(166)); return pesos([['Head', 0.5 + 0.5 * k], ['Neck', 0.5 - 0.5 * k]]); }, tecido = (v) => PANOC(0.52 + 0.05 * sm(deY(v), 150, 60) - 0.05 * sm(deY(v), 150, 200));
  cor(tecido); meia('capuz', 'capuz', {
    r0: [0, 98, 921], r1: [27, 110, 932], r2: [42, 134, 947], r3: [47, 152, 957], r4: [57, 180, 968], r5: [66, 199, 974], c1: [0, 77, 953], c2: [0, 59, 990], c3: [0, 59, 1030], c4: [0, 79, 1074], c5: [0, 102, 1067], c6: [0, 125, 1077], c7: [0, 152, 1082], c8: [0, 186, 1104],
    a: [33, 89, 958], b: [33, 70, 999], c: [32, 72, 1030], d: [29, 81, 1056], e: [53, 104, 1015], f: [45, 103, 1047], g: [30, 117, 1066], h: [56, 122, 977], i: [59, 142, 1042], j: [42, 148, 1070], k: [66, 155, 997], q: [79, 187, 1006], r: [73, 184, 1056], s: [42, 184, 1092],
  }, ['r0 r1 a c1 +.02', 'c1 a b c2 +.08', 'c2 b c c3 +.12', 'c3 c d c4 +.06', 'r1 r2 h a -.04', 'a h e', 'a e b +.08', 'b e c +.1', 'e f c +.04', 'c f d +.02', 'd f g -.04', 'c4 d g c5 -.12', 'r2 r3 k h -.06', 'h k i +.04', 'h i e -.02', 'e i f -.08', 'f i j g -.14', 'g j c7 c6 +.04', 'c5 g c6 -.06', 'r3 r4 k -.02', 'r4 r5 q k +.02', 'k q r i +.06', 'i r j -.02', 'j r s +.04', 'j s c8 c7 +.08'], CAPUZ, null, 0.2, { avesso: PANOC(0.12, 0.7) });
  // barra do capuz: vira para dentro atrás, por cima da gola
  cor(PANOC(0.3)); par('capuz', 'barra', { a: [78.5, 187, 1006], b: [73, 184, 1056], c: [42, 184, 1092], d: [1, 186, 1104], e: [1, 200, 1100], f: [42, 197, 1088], g: [72, 197, 1054], h: [76, 200, 1008], i: [65, 199.5, 975] }, ['a b g h -.04', 'b c f g', 'c d e f +.06', 'a h i -.1'], CAPUZ, [0.6, 0, -1], 0.014);
  // gola do manto: um anel de pano que desce em V na frente e em ponta nas costas
  const GOLA = (p) => { const k = sm(p.y, fy(232), fy(196)) * 0.6; return pesos([['Spine2', 1 - k], ['Neck', k]]); };
  cor((v) => PANOC(0.4 + 0.08 * sm(deY(v), 240, 200))); meia('tronco', 'gola', { i0: [0, 258, 924], i1: [14, 234, 936], i2: [38, 223, 946], i3: [57, 211, 962], i4: [67, 198, 985], i5: [72, 194, 1022], i6: [60, 192, 1066], i7: [32, 196, 1094], i8: [0, 200, 1104], o0: [0, 270, 921], o1: [22, 258, 929], o2: [50, 246, 938], o3: [76, 232, 958], o4: [92, 214, 996], o5: [96, 208, 1034], o6: [88, 212, 1076], o7: [48, 226, 1104], o8: [0, 240, 1118] }, [0, 1, 2, 3, 4, 5, 6, 7].map((i) => `i${i} i${i + 1} o${i + 1} o${i} ${['-.1', '-.02', '-.08', '+.02', '+.06', '+.02', '+.08', '+.02'][i]}`), GOLA, null, 0.03, { avesso: PANOC(0.1, 0.8), furo: 0.05 });
  cor(PANOC(0.5)); fita('tronco', 'debrum', [[0, 257, 922.5], [14, 233, 934.5], [38, 222, 944.5], [57, 210, 960.5], [67, 197.5, 984]].flatMap((q, i, l) => (i ? [q] : [q])), [2.4, 2.4, 2.2, 2, 1.6], 2, GOLA, { n: V(0.2, 0.5, 0.9) });
  for (const [P, t] of [[{ a: [2, 250, 938], b: [20, 222, 950], c: [50, 196, 976], d: [56, 206, 972], e: [30, 224, 950], f: [2, 258, 932] }, 0.26], [{ a: [2, 236, 952], b: [18, 212, 962], c: [38, 196, 982], d: [50, 197, 976], e: [20, 222, 951], f: [2, 249, 939] }, 0.18]]) { cor(PANOC(t, 0.3)); par('tronco', 'lenco', P, ['a b e f +.06', 'b c d e -.02'], GOLA, [0, 0.4, 1], 0.02); }

  // ---------- peito: chapa de cima, o V de prata, peitorais em quina e o W de prata embaixo ----------
  cor(PLACA(0.46)); meia('tronco', 'colo', F({ a: [0, 262, 3], b: [24, 257, 2], c: [52, 244, 2], d: [70, 256, 3], e: [66, 266, 5], v: [0, 300, 8], m: [34, 266, 7] }), ['a b m v +.06', 'b c m -.06', 'c d e m +.02', 'm e v +.02'], PEI, FRENTE, 0.03);
  cor(FRISO(0.52)); meia('tronco', 'vê', F({ a: [66, 260, 8], b: [39, 277, 11], v: [0, 296, 12], w: [0, 324, 13], c: [28, 299, 13], d: [70, 272, 9], m: [32, 287, 14], n: [0, 309, 16] }), ['a b m d +.04', 'b v n m +.12', 'm n w c -.06', 'm c d -.1'], PEI, FRENTE, 0.045);
  cor(PLACA(0.42)); par('tronco', 'peitoral', F({ a: [66, 275, 4], b: [40, 297, 5], c: [15, 318, 5], d: [72, 327, 17], e: [23, 349, 6], g: [74, 360, 8], h: [94, 270, 3], i: [109, 309, 6], j: [104, 350, 5], k: [98, 292, 9] }), ['a b d +.04', 'b c d +.2', 'c e d -.12', 'e g d -.2', 'a d k +.02', 'a k h +.08', 'h k i', 'k d i -.06', 'd g j i -.16'], PEI, FRENTE, 0.08);
  cor(PLACA(0.3)); meia('tronco', 'esterno', F({ a: [0, 322, 6], b: [14, 320, 5], c: [23, 349, 6], d: [12, 346, 7], v: [0, 358, 8] }), ['a b c d v +.04'], PEI, FRENTE, 0.03);
  cor(PLACA(0.28)); par('tronco', 'costela', F({ a: [24, 350, 5], b: [73, 361, 7], c: [61, 379, 7], d: [22, 358, 6] }), ['a b c d -.04'], PEI, FRENTE, 0.03);
  cor(FRISO(0.54)); meia('tronco', 'dáblio', F({ a: [0, 357, 12], b: [13, 346.5, 11], c: [25, 354, 10], v: [0, 379, 13], n: [0, 366, 16], m: [13, 356, 14] }), ['a b m n +.12', 'b c m -.02', 'm c v n -.06'], PEI, FRENTE, 0.04);
  cor(FRISO(0.48)); par('tronco', 'dáblio', F({ a: [24, 356, 9], b: [61, 377, 11], c: [77, 365, 9], d: [84, 376, 8], e: [61, 395, 11], f: [19, 368, 9], m: [61, 385, 14], n: [22, 361, 12], o: [80, 370, 11] }), ['a b m n +.12', 'b c o m +.02', 'm o d e -.1', 'n m e f -.04'], coluna, FRENTE, 0.05);
  { const p = (u, y, k) => vo(u, y, k); cor(FRISO(0.46)); par('tronco', 'dáblio', { a: fr(79, 361, 9), b: p(58, 352, 1.1), c: p(84, 332, 1.08), d: p(88, 344, 1.09), e: p(60, 366, 1.11), f: fr(86, 374, 8) }, ['a b e f +.04', 'b c d e -.04'], coluna, [0.8, 0, 0.8], 0.03); }

  // ---------- barriga em V, com vinco no meio; tiras estreitas e faixas nos flancos ----------
  cor(PLACA(0.34)); meia('tronco', 'fileira', F({ a: [0, 377, 6], b: [18, 366, 5], c: [59, 393, 6], n: [0, 404, 11], m: [36, 384, 10], d: [50, 407, 6], v: [0, 435, 9], o: [30, 418, 8] }), ['a b m n +.12', 'b c m +.04', 'm c d o -.06', 'n m o v +.02'], coluna, FRENTE, 0.06);
  cor(PLACA(0.32)); meia('tronco', 'fileira', F({ n: [0, 437, 6], o: [30, 420, 5], d: [50, 410, 4], e: [46, 440, 5], f: [24, 455, 7], v: [0, 470, 8] }), ['n o f v +.06', 'o d e f -.06'], coluna, FRENTE, 0.05);
  cor(PLACA(0.28)); meia('tronco', 'fileira', F({ n: [0, 472, 5], o: [24, 457, 5], d: [47, 442, 4], e: [44, 470, 4], v: [0, 500, 6], f: [22, 486, 6] }), ['n o f v +.06', 'o d e f -.06'], coluna, FRENTE, 0.04);
  cor(PLACA(0.24)); par('tronco', 'flanco', F({ a: [62, 396, 4], b: [84, 388, 5], c: [82, 430, 5], d: [54, 436, 4], e: [52, 409, 4] }), ['a b c d e'], coluna, [0.4, 0, 1], 0.03); par('tronco', 'flanco', F({ a: [54, 438, 4], b: [80, 432, 5], c: [78, 474, 4], d: [49, 474, 3] }), ['a b c d +.05'], coluna, [0.4, 0, 1], 0.03);
  cor(FRISO(0.4)); for (const [a, b] of [[[60, 400], [55, 418]], [[55, 437], [50, 456]]]) par('tronco', 'tira', F({ a: [a[0] + 2, a[1], 8], b: [a[0] - 2.4, a[1], 8], c: [b[0] - 2.4, b[1], 8], d: [b[0] + 2, b[1], 8] }), ['a b c d'], coluna, FRENTE, 0.016);
  for (const [y, t] of [[384, 0.3], [412, 0.26], [442, 0.32], [468, 0.26]]) { const o = {}, U = [52, 74, 100, 126, 150]; U.forEach((u, i) => { const s = [-14, -4, 6, 10, 10][i]; o['a' + i] = vo(u, y + s - 15, 1.05); o['b' + i] = vo(u, y + s + 14, 1.1); }); cor(PLACA(t)); par('tronco', 'faixa', o, [0, 1, 2, 3].map((i) => `a${i} a${i + 1} b${i + 1} b${i} ${['+.04', '-.02', '+.04', '-.04'][i]}`), coluna, [1, 0, 0], 0.026); }

  // ---------- costas: blocos facetados, com as chapas claras junto da gola e a ponta em V na cintura ----------
  cor(PLACA(0.5)); par('tronco', 'dorso', Tz({ a: [59, 236, 9], b: [46, 229, 9], c: [1, 251, 12], d: [39, 266, 15] }), ['a b d +.18', 'b c d +.24'], PEI, TRAS, 0.03);
  cor(PLACA(0.36)); par('tronco', 'dorso', Tz({ c: [1, 252, 10], d: [39, 267, 13], e: [39, 317, 12], f: [1, 328, 8] }), ['c d e +.06', 'c e f -.08'], PEI, TRAS, 0.03);
  par('tronco', 'dorso', Tz({ a: [60, 236, 7], g: [78, 214, 4], h: [99, 218, 3], i: [101, 243, 5], j: [98, 246, 7], d: [41, 266, 12] }), ['a g h i +.02', 'a i j d +.08'], PEI, TRAS, 0.03);
  cor(PLACA(0.42)); par('tronco', 'omoplata', Tz({ a: [99, 248, 8], b: [52, 269, 13], c: [97, 281, 16], d: [51, 316, 13], e: [99, 299, 14], f: [118, 311, 8], g: [72, 333, 11] }), ['a b c +.18', 'c b d e +.06', 'e d g f -.08'], PEI, TRAS, 0.04);
  cor(PLACA(0.26)); par('tronco', 'lombo', Tz({ a: [108, 328, 6], b: [72, 335, 8], c: [47, 322, 7], n: [102, 366, 6], m: [68, 352, 11], o: [92, 366, 9], h: [60, 398, 9], i: [18, 390, 7], j: [33, 421, 8], k: [37, 366, 10] }), ['a b m o -.02', 'a o n', 'b c k m +.04', 'm k h o +.02', 'k i j h +.08', 'o h n -.06'], coluna, TRAS, 0.04);
  cor(PLACA(0.3)); meia('tronco', 'lombo', Tz({ a: [0, 330, 7], b: [38, 320, 8], c: [44, 324, 8], d: [18, 388, 9], v: [0, 386, 11] }), ['a b d v -.02', 'b c d -.08'], coluna, TRAS, 0.03);
  cor(PLACA(0.2)); meia('tronco', 'cintura', Tz({ a: [0, 392, 4], b: [18, 392, 5], c: [34, 423, 6], d: [30, 460, 5], v: [0, 460, 5] }), ['a b c d v +.02'], coluna, TRAS, 0.03); par('tronco', 'cintura', Tz({ a: [36, 423, 5], b: [62, 400, 5], c: [74, 428, 4], d: [72, 460, 4], e: [32, 460, 5] }), ['a b c d e +.06'], coluna, TRAS, 0.03);

  // ---------- correias dos ombros, com a fivela em bloco ----------
  cor(PLACA(0.4)); fita('tronco', 'correia', [[80, 256, 926], [83, 238, 937], [80, 214, 962], [82, 203, 1006], [84, 206, 1052], [84, 224, 1086]], 17, 6, PEI, { n: V(0.18, 0.6, 0.2) });
  cor(FRISO(0.52)); fita('tronco', 'correia', [[63, 240, 933], [71, 218, 952], [79, 198, 976]], 3.2, 8, PEI, { n: V(-0.1, 0.5, 0.9) });
  par('tronco', 'fivela', F({ a: [102, 243, 11], b: [65, 236, 14], c: [65, 243, 16], d: [99, 251, 13] }), ['a b c d +.12'], PEI, FRENTE, 0.03);
  cor(PLACA(0.42)); leque('tronco', 'fivela', [fr(97, 251, 9), fr(66, 243, 12), fr(63, 262, 12), fr(77, 277, 12), fr(94, 271, 10)], fr(82, 256, 21), [0.02, 0.22, 0.1, -0.06, -0.02], PEI, FRENTE, 0.04);
  cor(FRISO(0.5)); aro('tronco', 'grampo', [fr(90, 278, 8), fr(78, 295, 8), fr(65, 293, 8), fr(70, 279, 8)], [fr(85, 278, 8), fr(76.5, 290, 8), fr(70.5, 289, 8), fr(74, 279, 8)], PEI, { alto: 2, esp: 3 });

  // ---------- cinto: faixa de trás e a chapa em V da frente entre dois frisos ----------
  const QUA = 'Hips', ci = (d, y, e = 0) => [d, y, 907 + 38 * (Math.abs(d) / 63) ** 1.3 - e];
  cor(PANO(0.42)); loft('cinturao', 'faixa', [[456, 78, 936, 1094], [459, 82, 934, 1100], [486, 84, 934, 1104], [490, 80, 936, 1096]].map(([y, a, f, t]) => [OITO(0.5).map(([u, v]) => dx([u * a, y + v * 3, (f + t) / 2 - v * (t - f) / 2])), QUA]), unico);
  cor(PLACA(0.4)); meia('cinturao', 'chapa', { a: ci(66, 462, 2), b: ci(32, 480, 2), v: ci(0, 498, 2), n: ci(0, 522, 5), w: ci(0, 545, 2), c: ci(30, 524, 2), d: ci(62, 502, 2), m: ci(32, 500, 5) }, ['a b m d +.02', 'b v n m +.1', 'm n w c -.08', 'd m c -.1'], QUA, FRENTE, 0.05);
  cor(FRISO(0.5)); for (const [y0, y1, h] of [[457, 489, 14], [500, 540, 14]]) meia('cinturao', 'friso', { a: ci(y0 === 457 ? 64 : 62, y0, 5), v: ci(0, y1, 5), n: ci(0, y1 + h * 0.4, 9), w: ci(0, y1 + h, 5), b: ci(y0 === 457 ? 63 : 60, y0 + h * 0.74, 5), m: ci(y0 === 457 ? 63.5 : 61, y0 + h * 0.3, 7) }, ['a v n m +.14', 'm n w b -.06'], QUA, FRENTE, 0.05);

  // ---------- tassetas: moldura de prata em L na frente e atrás, três lamelas por fora, cravo em losango e o pingente ----------
  const TS = (p) => { const k = sm(deY(p), 462, 512); return pesos([['Hips', 1 - k], [ladoDe(p) + 'Tasseta', k]]); };
  for (const [y0, y1, L0, L1, t] of [[532, 594, [[92, 944], [122, 962], [131, 1012], [124, 1062], [92, 1086]], [[104, 950], [140, 974], [152, 1022], [144, 1060], [106, 1086]], 0.28], [492, 540, [[74, 938], [106, 958], [117, 1010], [110, 1062], [76, 1088]], [[92, 940], [124, 962], [134, 1012], [126, 1064], [94, 1090]], 0.34], [454, 498, [[78, 952], [96, 966], [103, 1010], [98, 1056], [80, 1080]], [[74, 938], [108, 956], [115, 1010], [110, 1064], [76, 1090]], 0.38]]) {
    cor(PLACA(t)); chapa('placas', [L0.map(([d, p]) => [d, y0, p]), L0.map(([d, p], i) => [lerp(d, L1[i][0], 0.5) + 2, (y0 + y1) / 2 + [0, -2, 3, -2, 0][i], lerp(p, L1[i][1], 0.5)]), L1.map(([d, p], i) => [d, y1 + [-6, -2, 2, -2, -6][i], p])], { w: TS, esp: 0.016, bisel: 0.004, borda: PLACA(0.46), tag: 'lamela', oca: true, forro: COURO(0.1) });
  }
  { const O = [[104, 446, 986], [78, 454, 950], [64, 501, 932], [90, 549, 940], [126, 579, 962], [153, 600, 1002], [159, 604, 1026]], I = [[106, 460, 984], [86, 466, 954], [77, 500, 939], [102, 540, 946], [133, 566, 968], [150, 584, 1002], [157, 588, 1024]], atras = (l) => l.map(([d, y, p]) => [d, y, 2052 - p]);
    cor(FRISO(0.48)); aro('placas', 'moldura', O, I, TS, { c: [20, 0, 1012], alto: 9, esp: 5 }); aro('placas', 'moldura', atras(O), atras(I), TS, { c: [20, 0, 1040], alto: 9, esp: 5 });
    cor(PLACA(0.5)); leque('placas', 'losango', [[90, 485, 941], [80, 494, 936], [89, 508, 936], [99, 498, 944]], [89, 497, 929], [0.2, 0.02, -0.14, 0.04], TS, [0.4, 0, 1], 0.03);
    cor(FRISO(0.5)); leque('placas', 'pingente', [[82, 545, 936], [69, 567, 930], [75, 591, 928], [91, 560, 936]], [79, 566, 925], [0.2, -0.04, -0.14, 0.06], TS, [0.3, 0, 1], 0.018); cor(PLACA(0.3)); leque('placas', 'pingente', [[82, 552, 929], [74, 566, 925], [79, 577, 924], [87, 560, 929]], [80, 563, 922], [0.1, -0.02, -0.04, 0.04], TS, [0.3, 0, 1], 0.01); }

  // ---------- panos da frente: o do meio rasgado, uma tira curta à direita dele e o estandarte comprido à esquerda ----------
  const mistura = (l, y, k0 = 1) => { let i = 0; while (i < l.length - 1 && y > l[i + 1][0]) i++; const k = i < l.length - 1 ? sm(y, l[i][0], l[i + 1][0]) : 0; return [[l[i][1], (1 - k) * k0], ...(k > 0 ? [[l[i + 1][1], k * k0]] : [])]; }, soma = (l) => { const m = new Map(); for (const [n, x] of l) m.set(n, (m.get(n) || 0) + x); return pesos([...m]); };
  const PF = (p) => soma(mistura([[522, 'Hips'], [584, 'PanoF'], [680, 'BarraF']], deY(p)));
  cor((v) => PANO(0.36 + 0.05 * Math.cos(deD(v) / 9))); pano('tabardo', 'pano', { a: [-46, 514, 928], b: [-24, 520, 920], c: [0, 526, 915], d: [24, 520, 920], e: [46, 514, 928], f: [-46, 566, 928], g: [-23, 580, 920], h: [0, 590, 916], i: [23, 580, 920], j: [46, 566, 928], k: [-45, 608, 928], l: [-36, 640, 924], m: [-26, 612, 922], n: [-22, 656, 919], o: [0, 688, 917], q: [23, 652, 919], r: [27, 612, 922], s: [35, 642, 924], t: [45, 606, 928] },
    ['a b g f +.04', 'b c h g -.02', 'c d i h +.06', 'd e j i -.04', 'f g m k +.02', 'k m l -.04', 'g h o n +.02', 'g n m -.06', 'h i q o +.08', 'i r q +.02', 'i j t r -.04', 'r t s +.02'], PF, 5, ' -.2 @.4');
  { cor(PANO(0.3)); pano('tabardo', 'pano', { a: [-44, 520, 934], b: [-66, 512, 942], c: [-62, 560, 938], d: [-48, 632, 932], e: [-40, 560, 931] }, ['a b c e +.02', 'e c d -.04'], PF, 4, ' -.2 @.4');
    cor(FRISO(0.48)); aro('tabardo', 'moldura', [[-31, 522, 924], [-36, 568, 926], [-49, 634, 928]], [[-38, 522, 927], [-42, 568, 928], [-49.5, 612, 929]], PF, { c: [0, 0, 1000], alto: 2.6, esp: 3, par: false }); aro('tabardo', 'moldura', [[-58, 516, 932], [-39, 552, 926]], [[-53, 514, 931], [-36, 546, 925]], PF, { c: [0, 0, 1000], alto: 2.6, esp: 3, par: false });
    // estandarte comprido: pano com moldura de prata, em ponta
    cor((v) => PANO(0.34 + 0.05 * Math.sin(deD(v) / 11))); pano('tabardo', 'pano', { a: [38, 518, 930], b: [62, 512, 934], c: [76, 520, 940], d: [46, 600, 923], e: [68, 600, 927], f: [92, 600, 938], g: [50, 680, 920], h: [74, 680, 925], i: [101, 688, 940], v: [55, 752, 917] }, ['a b e d +.04', 'b c f e -.04', 'd e h g +.02', 'e f i h -.02', 'g h v +.04', 'h i v -.06'], PF, 4, ' -.2 @.4');
    cor(FRISO(0.5)); aro('tabardo', 'moldura', [[36, 520, 927], [44, 600, 920], [49, 680, 917], [54, 764, 914], [104, 694, 937], [94, 640, 936]], [[43, 520, 927], [51, 600, 920], [57, 680, 918], [60, 741, 916], [97, 690, 933], [89, 642, 933]], PF, { c: [40, 0, 1000], alto: 2.6, esp: 4, par: false }); aro('tabardo', 'moldura', [[61, 514, 930], [44, 552, 922]], [[56, 511, 930], [41, 545, 922]], PF, { c: [0, 0, 1000], alto: 2.6, esp: 3, par: false }); }

  // ---------- saiote de sombra: um pano largo atrás e um de cada lado, com fendas entre eles; a barra é rasgada em caudas ----------
  const CAP = (l) => [[506, 'Hips'], [560, l + 'Capa1'], [676, l + 'Capa2'], [796, l + 'Capa3'], [896, l + 'Capa4']];
  const PMEIO = (p) => { const y = deY(p), d = deD(p), k = 0.4 * (1 - sm(y, 620, 760)), e = sm(d, 40, 90) * k, r = sm(-d, 40, 90) * k; return soma([...mistura(CAP('Left'), y, e), ...mistura(CAP('Right'), y, r), ...mistura(CAP('Meio'), y, 1 - e - r)]); };
  /** Pano do lado: segue a tira do lado, e a beirada da frente acompanha a perna. */
  const PLADO = (p) => { const y = deY(p), l = ladoDe(p), z = PERFIL - p.z * ESC, m = 0.45 * (1 - sm(y, 600, 740)) * sm(z, 1060, 1092), f = 0.5 * (1 - sm(z, 958, 1030)) * sm(y, 540, 640) * (1 - 0.5 * sm(y, 840, 980)), j = sm(y, 740, 840); return soma([...mistura(CAP('Meio'), y, m * (1 - f)), ...mistura(CAP(l), y, (1 - m) * (1 - f)), [l + 'UpLeg', f * (1 - j)], [l + 'Leg', f * j]]); };
  const trama = (v) => { const y = deY(v); return PANO(0.42 + 0.07 * sm(y, 520, 800)); }, AVE = ' -.24 @.55';
  { const LIN = [[484, 1092, [-76, -40, 0, 40, 76]], [556, 1102, [-78, -42, 0, 42, 78]], [630, 1110, [-82, -46, 0, 46, 82]], [704, 1124, [-86, -50, 0, 50, 86]], [784, 1146, [-85, -52, 0, 52, 85]], [862, 1172, [-84, -48, 0, 48, 84]]], P = {}, faces = [], ond = [-10, 4, -3, 5, -10];
    LIN.forEach(([y, p, D], j) => D.forEach((d, i) => { P[`l${j}_${i}`] = [d, y + (i === 2 ? 14 : i % 2 ? 4 : 0) * (j && j < 5 ? 1 : 0), p + ond[i] * sm(y, 480, 620) + (j ? (i + j) % 2 ? 3 : -3 : 0)]; if (j && i) { const a = `l${j - 1}_${i - 1}`, b = `l${j - 1}_${i}`, k = `l${j}_${i}`, m = `l${j}_${i - 1}`, t = [0.05, -0.04, 0.07, -0.06][(i * 3 + j) % 4]; faces.push(...((i + j) % 2 ? [`${a} ${b} ${m} ${t < 0 ? '' : '+'}${t}`, `${b} ${k} ${m} ${-t < 0 ? '' : '+'}${-t}`] : [`${a} ${b} ${k} ${t < 0 ? '' : '+'}${t}`, `${a} ${k} ${m} ${-t < 0 ? '' : '+'}${-t}`])); } }));
    Object.assign(P, { t1: [-74, 918, 1186], t2: [-46, 944, 1194], t3: [-46, 892, 1184], v1: [-22, 918, 1196], v2: [-20, 938, 1200], v0: [0, 962, 1206], v3: [20, 934, 1200], v4: [22, 912, 1194], t4: [44, 884, 1180], t5: [46, 936, 1192], t6: [72, 912, 1184] });
    faces.push('l5_0 l5_1 t3 t1 +.04', 't1 t3 t2 -.04', 'l5_1 l5_2 v1 t3 +.02', 'v1 l5_2 v0 v2 +.06', 'l5_2 v4 v3 v0 -.04', 'l5_2 l5_3 t4 v4 +.04', 'l5_3 l5_4 t6 t4 -.02', 't4 t6 t5 +.04'); cor(trama); pano('saiote', 'pano', P, faces, PMEIO, 5, AVE); }
  for (const s of [1, -1]) {
    const GR = [[482, [[92, 948], [112, 1000], [108, 1048], [94, 1076], [70, 1090]]], [558, [[94, 946], [130, 1000], [128, 1056], [108, 1086], [74, 1099]]], [630, [[114, 956], [153, 1004], [154, 1068], [126, 1098], [80, 1107]]], [702, [[143, 970], [181, 1012], [184, 1082], [146, 1112], [87, 1118]]], [788, [[165, 1000], [217, 1032], [222, 1100], [178, 1130], [118, 1137]]], [852, [[194, 1016], [243, 1048], [246, 1112], [202, 1142], [142, 1150]]]], P = {}, faces = [];
    GR.forEach(([y, L0], j) => L0.forEach(([d, p], i) => { P[`l${j}_${i}`] = [s * d, y + (j && j < 5 && i % 2 ? 8 : 0), p + (j ? ((i + j) % 2 ? 3 : -3) : 0)]; if (j && i) { const a = `l${j - 1}_${i - 1}`, b = `l${j - 1}_${i}`, k = `l${j}_${i}`, m = `l${j}_${i - 1}`, t = [0.06, -0.05, 0.04, -0.07, 0.03][(i * 2 + j * 3) % 5]; faces.push(...((i + j) % 2 ? [`${a} ${b} ${m} ${t < 0 ? '' : '+'}${t}`, `${b} ${k} ${m} ${-t < 0 ? '' : '+'}${-t}`] : [`${a} ${b} ${k} ${t < 0 ? '' : '+'}${t}`, `${a} ${k} ${m} ${-t < 0 ? '' : '+'}${-t}`])); } }));
    for (const [n, q] of Object.entries({ f1: [205, 902, 1022], f2: [226, 996, 1034], f3: [238, 942, 1054], f4: [244, 896, 1078], g1: [262, 914, 1104], g2: [263, 958, 1128], g3: [226, 908, 1146], g4: [200, 886, 1152], h1: [193, 932, 1168], h2: [168, 902, 1160], h3: [158, 864, 1154], h4: [147, 892, 1156] })) P[n] = [s * q[0], q[1], q[2]];
    faces.push('l5_0 l5_1 f4 f1 +.03', 'f1 f4 f3 f2 -.04', 'l5_1 l5_2 g1 f4 +.05', 'l5_2 g3 g1 -.02', 'g1 g3 g2 +.04', 'l5_2 l5_3 g4 g3 +.02', 'l5_3 h3 h2 g4 -.04', 'g4 h2 h1 +.05', 'l5_3 l5_4 h3 +.02', 'l5_4 h4 h3 -.04'); cor(trama); pano('saiote', 'pano', P, faces, PLADO, s * 0 + 5, AVE);
  }
  { // aba curta por cima, só do lado esquerdo dele, com duas pontas
    const P = {}, faces = [], GR = [[494, [[106, 1000], [113, 1046], [98, 1080]]], [560, [[136, 1002], [136, 1060], [104, 1094]]], [624, [[162, 1008], [164, 1072], [126, 1106]]], [682, [[182, 1030], [190, 1088], [170, 1118]]], [716, [[196, 1062], [212, 1112], [204, 1134]]]];
    GR.forEach(([y, L0], j) => L0.forEach(([d, p], i) => { P[`l${j}_${i}`] = [d, y + [0, 0, j === 3 ? 10 : 0][i], p]; if (j && i) { const a = `l${j - 1}_${i - 1}`, b = `l${j - 1}_${i}`, k = `l${j}_${i}`, m = `l${j}_${i - 1}`, t = [0.06, -0.04, 0.03][(i + j) % 3]; faces.push(`${a} ${b} ${k} ${t < 0 ? '' : '+'}${t}`, `${a} ${k} ${m} ${-t < 0 ? '' : '+'}${-t}`); } }));
    Object.assign(P, { u1: [209, 752, 1118], u2: [214, 726, 1122], u3: [238, 762, 1160] }); faces.push('l4_0 l4_1 u2 u1 +.04', 'l4_1 l4_2 u3 u2 -.04'); cor((v) => PANO(0.5 + 0.05 * sm(deY(v), 560, 720))); pano('saiote', 'pano', P, faces, PLADO, 5, AVE); }

  // ---------- ombreiras: casco facetado, aro de prata que sobe em espigão junto do pescoço e cai em ponta por fora, lamela em V por baixo e o losango branco ----------
  { const OM = 'Arm:.5 Shoulder:.5', c = [120, 262, 1048], at = (l) => l.map(([d, y, p]) => [d, y, 2098 - p]);
    const O = [[120, 164, 1049], [115, 187, 991], [109, 233, 956], [110, 294, 954], [156, 324, 972], [187, 323, 992], [200, 342, 1010], [226, 360, 1049]], I = [[137, 190, 1049], [131, 203, 996], [129, 240, 967], [130, 281, 967], [160, 305, 981], [189, 304, 998], [202, 325, 1016], [220, 336, 1049]];
    const volta2 = (l) => [...l, ...at(l.slice(1, -1).reverse())]; cor(FRISO(0.5)); aro('ombreiras', 'aro', volta2(O), volta2(I), OM, { c, alto: 5, esp: 12, fecha: true, chanfro: 0.3 });
    // degrau escuro entre o aro e o casco
    const D = [[140, 193, 1049], [135, 206, 999], [133, 242, 970], [133, 280, 970]], E2 = [[154, 200, 1049], [150, 213, 1001], [140, 250, 974], [133, 282, 971]]; cor(PLACA(0.3)); for (const s of [0, 1]) aro('ombreiras', 'degrau', s ? at(D) : D, s ? at(E2) : E2, OM, { c, alto: 3, esp: 10 });
    const H = { t0: [152, 203, 1049], t1: [208, 219, 1051], tf: [147, 217, 1000], u: [195, 230, 1009], f: [177, 258, 985], fi: [131, 283, 970], g: [202, 279, 1003], lf: [160, 306, 982], l2: [189, 306, 998], l3: [202, 328, 1016], o: [233, 292, 1051], lo: [219, 338, 1051] }, P = { ...H }; for (const [n, q] of Object.entries(H)) if (Math.abs(q[2] - 1050) > 2) P[n + 'b'] = [q[0], q[1], 2098 - q[2]];
    const face = ['t0 t1 u tf +.14', 'tf u f +.06', 'tf f fi +.08', 'u g f -.04', 'f g lf -.06', 'f lf fi -.02', 'g l2 lf -.1', 'g l3 l2 -.08', 'u t1 o g +.02', 'g o lo l3 -.12']; cor(PLACA(0.44)); malha('ombreiras', 'casco', pts(P), [...face, ...face.map((f) => f.split(' ').map((n) => (P[n + 'b'] ? n + 'b' : n)).join(' '))], OM, { funda: 0.12 });
    // losango de quatro quadrados, em branco de osso
    cor(OSSO(0.6)); { const C0 = [1051, 253], sup = (p, y, e = 0) => [208 + (y - 219) * 0.3425 - (0.4 + 0.15 * (y - 230) / 49) * Math.abs(p - 1051) + e, y, p], q = (a, b, e) => sup(C0[0] + a, C0[1] + b, e), R = 30; // cada quadrado é um anel de quatro lados, dobrado na quina do casco
      for (const [a, b] of [[0, -R / 2], [0, R / 2], [R / 2, 0], [-R / 2, 0]]) { const G = R / 2 - 0.9, I = G - 4.6, o = {}; [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(([x, y], i) => { o['a' + i] = q(a + x * G, b + y * G, 4); o['b' + i] = q(a + x * I, b + y * I, 4); }); for (const L of [[0, 1], [2, 3]]) malha('ombreiras', 'losango', pts(Object.fromEntries(Object.entries(o).filter(([n]) => L.some((i) => +n[1] === i || +n[1] === (i + 1) % 4)))), L.map((i) => `a${i} a${(i + 1) % 4} b${(i + 1) % 4} b${i}`), OM, { frente: [1, 0.2, 0], funda: px(5) }); } }
    // lamela em V sob o aro
    cor(PLACA(0.34)); chapa('ombreiras', [[[178, 326, 1004], [196, 340, 1026], [207, 352, 1049], [196, 340, 1072], [178, 326, 1094]], [[176, 350, 1006], [193, 362, 1026], [203, 377, 1049], [193, 362, 1072], [176, 350, 1092]]], { w: 'Arm:.8 Shoulder:.2', esp: 0.024, bisel: 0.005, borda: FRISO(0.4), tag: 'lamela', oca: true, forro: COURO(0.1) });
  }

  // ---------- braços: placas escuras em facetas e o bloco claro no cotovelo ----------
  const BR = [[238, 126, 1044, 20, 26], [262, 136, 1046, 34, 48], [300, 143, 1048, 36, 50], [335, 149, 1051, 34, 51], [365, 153, 1054, 35, 51], [402, 160, 1057, 33, 48], [430, 171, 1059, 32, 44], [462, 184, 1055, 33, 42]], bra = volta(BR);
  const PB = (p) => { const y = deY(p), k = sm(y, 406, 448), h = 1 - sm(y, 240, 300), s = ladoDe(p); return pesos([[s + 'Arm', (1 - k) * (1 - 0.4 * h)], [s + 'ForeArm', k], [s + 'Shoulder', 0.4 * h]]); };
  cor(PLACA(0.26)); loft('braco', 'braco', BR.map(([y]) => anel(bra, y, null, 0.97, PB)));
  for (const [u, y, a, h, t, k] of [[14, 362, 33, 34, 0.36, 1.12], [80, 372, 32, 34, 0.32, 1.12], [146, 360, 32, 36, 0.36, 1.12], [-60, 360, 34, 34, 0.26, 1.1], [212, 368, 28, 34, 0.3, 1.1]]) { cor(PLACA(t)); leque('braco', 'musculo', [bra(u - a, y - h * 0.5, 1.02), bra(u - a * 0.2, y - h, 1.03), bra(u + a, y - h * 0.6, 1.02), bra(u + a * 0.9, y + h * 0.7, 1.02), bra(u + a * 0.1, y + h, 1.02), bra(u - a * 0.9, y + h * 0.5, 1.02)], bra(u, y - 4, k), [0.08, 0.04, -0.08, -0.12, -0.04, 0.06], PB, [Math.sin(u * GRAU), 0, Math.cos(u * GRAU)], 0.02); }
  cor(PLACA(0.18)); loft('braco', 'dobra', [[-13, 0.98], [-11, 1.06], [10, 1.07], [12, 0.98]].map(([q, k]) => anel(bra, 422 + q, [-6, -4, 0, 4, 8, 8, 4, 0, -4], k, PB)));
  { const CO = 'Arm:.45 ForeArm:.55'; cor(PLACA(0.32)); const P = { a: [192, 399, 1106], b: [163, 407, 1108], c: [174, 437, 1117], d: [201, 428, 1115], e: [208, 456, 1106], f: [181, 463, 1108], a2: [196, 402, 1076], b2: [156, 410, 1078], f2: [172, 466, 1078], e2: [212, 458, 1074], d2: [207, 430, 1076], c2: [160, 440, 1078] }; par('braco', 'cotovelo', P, ['a b c d +.3', 'd c f e -.06', 'a d d2 a2 +.04', 'd e e2 d2 -.04', 'b c c2 b2 -.02', 'c f f2 c2 -.1'], CO, [0, 0, -1], 0.03);
    cor(FRISO(0.34)); mecha('braco', 'ponta', [[214, 432, 1056], [217, 412, 1062], [213, 395, 1068]], [9, 8, 0.4], X, 'ForeArm:.6 Arm:.4', { grosso: 0.6, fina: true }); }

  // ---------- manoplas: canhão escuro, concha clara em pirâmide que sobe em dois espigões, moldura de prata que desce em zigue-zague e o anel do pulso ----------
  const AB = 'ForeArm', AN = [[418, 173, 1058, 32, 42], [452, 184, 1055, 42, 46], [490, 187, 1046, 41, 46], [520, 198, 1034, 31, 39], [545, 203, 1024, 24, 33], [580, 206, 1012, 24, 33]], ant = volta(AN), AM = (p) => { const k = sm(deY(p), 550, 586), s = ladoDe(p); return pesos([[s + 'ForeArm', 1 - k], [s + 'Hand', k]]); };
  cor(PLACA(0.26)); loft('antebraco', 'canhao', [[440, 0.92, 1], [443, 1.04, 1], [470, 1.03], [495, 1.02], [522, 1.0], [546, 1.0], [578, 0.96]].map(([y, k, a]) => anel(ant, y, a ? [6, 4, -6, 0, 12, 18, 4, 0, 4] : null, k, y > 540 ? AM : AB)));
  cor(FRISO(0.36)); { const U = [-20, -50, -84, -118, -150, -178, -206]; aro('antebraco', 'debrum', U.map((u, i) => ant(u, [446, 445, 441, 440, 448, 458, 452][i], 1.1)), U.map((u, i) => ant(u, [453, 452, 449, 448, 456, 466, 460][i], 1.09)), AB, { c: [184, 0, 1054], alto: 2, esp: 5 }); }
  { // moldura e o campo escuro de fora
    const c = [184, 0, 1040], O = [[182, 470, 989], [211, 514, 998], [230, 526, 992], [234, 558, 986], [262, 586, 1001], [258, 582, 1046], [226, 536, 1060], [207, 496, 1096], [226, 452, 1096]], I = [[194, 462, 999], [221, 508, 1008], [240, 520, 1002], [243, 552, 996], [258, 570, 1006], [253, 566, 1036], [234, 528, 1050], [222, 490, 1084], [236, 452, 1084]];
    cor(PLACA(0.32)); par('antebraco', 'campo', { b: I[0], c: I[1], d: I[2], e: I[3], f: I[4], g: I[5], h: I[6], i: I[7], j: I[8], a: [222, 446, 1015], k: [249, 490, 1036], l: [252, 560, 1016] }, ['a b k -.02', 'b c k +.04', 'c d l k +.06', 'd e l', 'e f l -.02', 'f g l -.1', 'g h l -.06', 'h k l -.04', 'h i k -.08', 'i j k -.02'], AB, [0.95, 0, 0.3], 0.03);
    cor(FRISO(0.5)); aro('antebraco', 'moldura', O, I, AB, { c, alto: 4, esp: 8 });
    // concha: pirâmide clara com a ponta para cima e, atrás dela, a chapa escura do espigão maior
    cor(PLACA(0.36)); par('antebraco', 'espigao', { s: [237, 385, 1074], a: [214, 422, 1012], b: [197, 437, 1000], c: [180, 452, 993], d: [184, 466, 992], e: [222, 440, 1014], f: [242, 430, 1066], g: [229, 442, 1098], h: [218, 456, 1104] }, ['s a e f +.06', 'a b c d e +.1', 's f g -.1', 'g f h -.12'], AB, [0.9, 0.3, 0.4], 0.03);
    cor(FRISO(0.56)); par('antebraco', 'concha', { t: [249, 409, 1064], l: [229, 434, 1012], m: [265, 452, 1050], b: [261, 497, 1036], r: [238, 458, 1094], n: [226, 448, 1005], u: [186, 466, 988], v: [190, 477, 990], w: [234, 466, 1006] }, ['t l m +.2', 't m r +.04', 'l n w m +.02', 'm w b -.06', 'm b r -.16', 'l u n +.12', 'n u v w -.04'], AB, [1, 0.2, 0.2], 0.04);
  }
  cor(FRISO(0.38)); loft('antebraco', 'anel', [[-11, 1.04], [-10, 1.18], [10, 1.2], [11, 1.05]].map(([q, k]) => anel(ant, 551 + q, [0, 0, 6, 8, 6, 2, 2, 0, 0], k, AM)));

  // ---------- coxas: placa escura e duas faixas de prata em chevron ----------
  const COX = [[528, 60, 1004, 46, 62], [560, 66, 1002, 54, 66], [612, 78, 998, 57, 64], [664, 88, 994, 54, 60], [702, 95, 991, 49, 54], [736, 101, 992, 42, 45], [772, 106, 998, 36, 38], [806, 108, 1010, 34, 36]], cox = volta(COX, 6);
  const PC = (p) => { const y = deY(p), k = sm(y, 744, 806), h = 1 - sm(y, 530, 600), s = ladoDe(p); return pesos([[s + 'UpLeg', (1 - k) * (1 - 0.55 * h)], [s + 'Leg', k], ['Hips', 0.55 * h * (1 - k)]]); };
  cor(PLACA(0.24)); loft('coxa', 'coxa', COX.map(([y], i) => anel(cox, y, null, i === 7 ? 0.94 : 1, PC)));
  for (const [y, t] of [[646, 0.32], [704, 0.3]]) { cor(PLACA(t)); for (const s of [1, -1]) par('coxa', 'placa', { a: cox(0, y - 26, 1.08), b: cox(s * 40, y - 4, 1.05), c: cox(s * 76, y + 12, 1.03), d: cox(s * 74, y + 46, 1.03), e: cox(s * 38, y + 34, 1.05), f: cox(0, y + 16, 1.08) }, ['a b e f +.04', 'b c d e -.06'], PC, [s * 0.7, 0, 1], 0.02); }
  for (const [y, h] of [[620, 21], [679, 10]]) { cor(FRISO(0.46)); for (const [s, U, dY] of [[1, [0, 30, 62], [0, 12, 26]], [-1, [0, 34, 70, 100], [0, 20, 44, 62]]]) aro('coxa', 'chevron', U.map((u, i) => cox(s * u, y + dY[i] + h * 0.18 * i, 1.1)), U.map((u, i) => cox(s * u, y + dY[i] + Math.max(8, h * (1 - 0.22 * i)), 1.11)), PC, { c: [90, 0, 994], alto: 3, esp: 7 }); }

  const CAN = 'Leg', JOE = 'Leg:.6 UpLeg:.4';
  // ---------- greva escura, com o vinco claro atrás do joelho ----------
  const CANT = [[772, 107, 1002, 34, 36], [804, 106, 1018, 41, 37], [842, 106, 1034, 46, 41], [882, 113, 1046, 42, 40], [922, 120, 1048, 35, 37], [952, 125, 1047, 32, 36], [986, 126, 1047, 31, 37], [1006, 126, 1048, 29, 35]], can = volta(CANT, 20);
  const PCA = (p) => { const k = sm(deY(p), 968, 1008), h = 1 - sm(deY(p), 772, 804), s = ladoDe(p); return pesos([[s + 'Leg', (1 - k) * (1 - 0.3 * h)], [s + 'Foot', k], [s + 'UpLeg', 0.3 * h]]); };
  cor(PLACA(0.28)); loft('canela', 'canela', CANT.map(([y], i) => anel(can, y, i === 3 ? [6, 0, -8, 0, 8, -6, 0, -6, 0] : null, i ? 0.98 : 0.9, PCA)));
  // ---------- joelheira em bloco com três espigões e moldura, e as duas chapas em V da canela ----------
  /** Empurra um ponto para a frente até sair da perna. `e`: quanto ele salta a mais. */
  const salta = (e) => ([d, y, p]) => { const dentro = (tab, giro, q) => { const [d0, p0, a, b] = em(tab, y), t = giro * GRAU, x = d - d0, z = p0 - q; return ((x * Math.cos(t) - z * Math.sin(t)) / a) ** 2 + ((x * Math.sin(t) + z * Math.cos(t)) / b) ** 2 < 1; }; let q = p + 24; while (q > p - 60 && (dentro(COX, 6, q) || dentro(CANT, 20, q) || q > 1016)) q -= 1; return [d, y, Math.min(p, q - e)]; }, fora = (e, o) => (Array.isArray(o) ? o.map(salta(e)) : Object.fromEntries(Object.entries(o).map(([n, q]) => [n, salta(e)(q)])));
  cor(PLACA(0.42)); par('joelheiras', 'bloco', fora(5, { a: [116, 745, 945], b: [94, 745, 947], c: [128, 740, 960], o1: [146, 760, 978], o2: [139, 786, 984], o3: [140, 799, 984], v: [123, 819, 969], r: [121, 780, 934], i1: [74, 773, 966], i2: [94, 796, 962], i3: [96, 807, 965] }), ['a b i1 r +.06', 'c o1 r a -.02', 'b i1 r', 'i1 i2 r -.04', 'o1 o2 r -.08', 'o2 o3 v r -.12', 'r i2 i3 v -.06'].filter((f) => f !== 'b i1 r'), JOE, [0.3, 0, 1], 0.07);
  cor(FRISO(0.54)); par('joelheiras', 'bico', fora(8, { t: [108, 718, 954], a: [116, 746, 943], b: [94, 746, 945], c: [128, 740, 958], d: [86, 742, 958] }), ['t a b +.2', 't c a -.02', 't b d +.04'], JOE, [0.2, 0, 1], 0.03); mecha('joelheiras', 'espigao', [[126, 748, 960], [131, 735, 970], [129, 720, 976]], [7, 6, 0.4], V(0.4, 0, 1), JOE, { grosso: 0.7, fina: true });
  { const c = [108, 0, 996]; cor(FRISO(0.5)); aro('joelheiras', 'moldura', fora(3, [[82, 733, 964], [62, 771, 980], [85, 797, 976], [86, 818, 982], [125, 839, 976], [145, 806, 994], [146, 786, 994], [152, 758, 988]]), fora(6, [[93, 746, 947], [74, 773, 966], [94, 796, 962], [96, 807, 965], [123, 819, 969], [140, 800, 984], [140, 786, 985], [146, 760, 979]]), JOE, { c, alto: 4, esp: 8, chanfro: 0.2 });
    cor(PLACA(0.34)); par('joelheiras', 'caneleira', fora(4, { t: [126, 834, 978], a: [148, 822, 998], b: [142, 858, 1008], v: [130, 885, 994], c: [104, 868, 1002], d: [97, 850, 1000], e: [78, 832, 998], f: [80, 806, 992] }), ['t a b v -.08', 't v c d +.06', 't d e f +.02'], CAN, [0.3, 0, 1], 0.05); cor(FRISO(0.48)); aro('joelheiras', 'moldura', fora(4, [[73, 800, 988], [67, 836, 1000], [92, 853, 1002], [101, 872, 1004], [130, 891, 993], [146, 863, 1008], [152, 820, 1000]]), fora(6, [[80, 804, 985], [78, 831, 994], [99, 849, 997], [105, 865, 999], [130, 883, 988], [141, 858, 1004], [147, 822, 996]]), CAN, { c, alto: 3.4, esp: 7 });
    cor(PLACA(0.3)); par('joelheiras', 'caneleira', fora(3, { t: [130, 890, 996], a: [142, 874, 1010], b: [141, 889, 1013], v: [134, 909, 1000], c: [107, 893, 1012], d: [107, 876, 1010] }), ['t a b v -.06', 't v c d +.04'], CAN, [0.3, 0, 1], 0.03); aro('joelheiras', 'moldura', fora(3, [[103, 874, 1010], [102, 895, 1014], [134, 916, 1000], [145, 890, 1014], [145, 872, 1014]]), fora(5, [[108, 874, 1007], [107, 891, 1010], [134, 907, 997], [141, 887, 1011], [141, 872, 1011]]), CAN, { c, alto: 3, esp: 6 }); }

  { const C = (u, y, k = 1.05) => can(u, y, k); cor(PLACA(0.32)); leque('canela', 'panturrilha', [C(44, 800), C(88, 790), C(122, 806), C(126, 868), C(96, 900), C(52, 884)], C(84, 844, 1.15), [0.1, 0.04, -0.08, -0.12, -0.06, 0.06], CAN, [1, 0, 0], 0.024); leque('canela', 'panturrilha', [C(-120, 806), C(-84, 792), C(-46, 806), C(-50, 880), C(-88, 902), C(-124, 868)], C(-84, 846, 1.13), [0.06, 0.08, -0.02, -0.12, -0.08, -0.02], CAN, [-1, 0, 0], 0.024);
    par('canela', 'panturrilha', { a: C(140, 842, 1.03), b: C(212, 846, 1.03), c: C(226, 884, 1.05), d: C(178, 872, 1.12), e: C(134, 884, 1.05), f: C(150, 912, 1.05), g: C(208, 914, 1.05), h: C(180, 908, 1.1) }, ['a b c d +.02', 'a d e -.02', 'e d h f -.04', 'd c g h +.04'], CAN, [0, 0, -1], 0.024); cor(PLACA(0.46)); par('canela', 'poplitea', { a: C(160, 800, 1.04), b: C(202, 802, 1.04), c: C(208, 842, 1.06), d: C(150, 838, 1.06) }, ['a b c +.12', 'a c d +.2'], CAN, [0, 0, -1], 0.02); }

  // ---------- tornozelo: anel largo que sobe em ponta na frente ----------
  const TOR = 'Leg:.6 Foot:.4', torn = volta([[930, 125, 1045, 43, 49], [1020, 125, 1044, 48, 54]], 30); cor(FRISO(0.42)); loft('canela', 'tornozelo', [[-16, 0.92], [-14, 1.02], [15, 1.1], [17, 0.96]].map(([q, k]) => anel(torn, 982 + q, [-26, -10, 14, 12, 0, 0, 12, 12, -8], k, TOR)));

  // ---------- pés: desenhados na pose T, apontados para a frente (u para fora, v para a ponta, h do chão), em pixels ----------
  estado.folha = null; const Fo = onde('Foot'); Fo.x -= CX; const pe = (u, h, v) => V(Fo.x + px(u), px(h), Fo.z + px(v)), sola = (o) => Object.fromEntries(Object.entries(o).map(([n, q]) => [n, pe(...q)]));
  const fatia = (v, a, h0, h1, w, t = 0.6) => [[[-1, 0], [-1, 0.55], [-t, 1], [t, 1], [1, 0.55], [1, 0]].map(([x, y]) => pe(x * a, h0 + y * (h1 - h0), v)), w];
  cor(PLACA(0.2)); loft('pe', 'miolo', [fatia(-44, 24, 2, 40, 'Foot'), fatia(-20, 28, 2, 74, 'Foot'), fatia(10, 30, 2, 82, 'Foot'), fatia(40, 31, 2, 68, 'Foot'), fatia(70, 32, 2, 50, 'Foot:.6 ToeBase:.4'), fatia(100, 30, 2, 40, 'ToeBase'), fatia(126, 24, 2, 28, 'ToeBase')]);
  loft('pe', 'miolo', [[98, 27, 'Leg:.7 Foot:.3'], [74, 30, 'Foot:.7 Leg:.3'], [50, 30, 'Foot']].map(([h, r, w]) => [OITO(0.5).map(([a, b]) => pe(a * r, h, b * r * 1.1 - 2)), w]));
  // salto em bloco e o contraforte de trás
  cor(PLACA(0.38)); loft('pe', 'salto', [[0, 1], [1, 1.04], [28, 1.03], [31, 0.95]].map(([h, k]) => [[[36, 4], [38, -22], [30, -46], [14, -59], [-14, -59], [-30, -46], [-38, -22], [-36, 4]].map(([u, v]) => pe(u * k, h, v * k)), 'Foot']));
  cor(PLACA(0.32)); par('pe', 'contraforte', sola({ a: [35, 30, 0], b: [36, 31, -26], c: [27, 31, -46], d: [12, 32, -56], e: [-12, 32, -56], f: [-27, 31, -46], g: [-36, 31, -26], h: [-35, 30, 0], a1: [30, 58, -10], b1: [30, 66, -26], c1: [22, 72, -40], d1: [10, 74, -47], e1: [-10, 74, -47], f1: [-22, 72, -40], g1: [-30, 66, -26], h1: [-30, 58, -10] }), ['a b b1 a1 +.02', 'b c c1 b1 -.04', 'c d d1 c1', 'd e e1 d1 +.1', 'e f f1 e1', 'f g g1 f1 +.04', 'g h h1 g1 +.02'], 'Foot', [0, 0.1, -1], 0.02);
  // sola do meio, gáspea e a lamela clara em V sobre o peito do pé
  cor(PLACA(0.3)); loft('pe', 'sola', [fatia(6, 34, 0, 22, 'Foot', 0.94), fatia(9, 36, 0, 24, 'Foot', 0.94), fatia(52, 38, 0, 26, 'Foot:.7 ToeBase:.3', 0.94), fatia(56, 36, 0, 24, 'Foot:.7 ToeBase:.3', 0.94)]);
  const tira = (v, h, vs, hs, a, w = 'Foot') => [[[-0.8, hs - 5, vs - 2], [-1, hs, vs], [-0.62, lerp(hs, h, 0.66), lerp(vs, v, 0.62)], [0, h, v], [0.62, lerp(hs, h, 0.66), lerp(vs, v, 0.62)], [1, hs, vs], [0.8, hs - 5, vs - 2]].map(([x, y, z]) => pe(x * a, y, z)), w];
  cor(PLACA(0.34)); loft('pe', 'lamela', [tira(78, 74, 44, 26, 33), tira(80, 74, 46, 25, 35), tira(108, 56, 66, 10, 38), tira(110, 53, 67, 9, 35)]);
  cor(FRISO(0.42)); loft('pe', 'lamela', [tira(44, 92, 8, 48, 36), tira(46, 95, 10, 48, 39), tira(90, 74, 44, 28, 41), tira(92, 70, 45, 26, 38)]);
  // biqueira em ponta, em duas chapas
  cor(PLACA(0.36)); par('pe', 'bico', sola({ a: [0, 58, 100], b: [24, 48, 92], c: [38, 28, 82], d: [40, 0, 78], b2: [-24, 48, 92], c2: [-38, 28, 82], d2: [-40, 0, 78], e: [0, 49, 132], f: [23, 38, 126], g: [35, 21, 118], h: [38, 0, 114], f2: [-23, 38, 126], g2: [-35, 21, 118], h2: [-38, 0, 114] }), ['a b f e +.02', 'b c g f -.04', 'c d h g -.1', 'a e f2 b2 +.08', 'b2 f2 g2 c2 +.04', 'c2 g2 h2 d2 -.06'], 'ToeBase', [0, 1, 0.1], 0.012);
  cor(PLACA(0.4)); par('pe', 'bico', sola({ e: [0, 53, 120], f: [23, 42, 114], g: [36, 23, 106], h: [38, 0, 102], f2: [-23, 42, 114], g2: [-36, 23, 106], h2: [-38, 0, 102], i: [0, 36, 156], j: [18, 20, 148], k: [24, 0, 148], j2: [-18, 20, 148], k2: [-24, 0, 148], v: [0, 0, 190] }), ['e f j i +.04', 'f g j -.02', 'g h k j -.1', 'e i j2 f2 +.14', 'f2 j2 g2 +.06', 'g2 j2 k2 h2 -.06', 'i j v +.1', 'j k v -.12', 'i v j2 +.16', 'j2 v k2 -.08'], 'ToeBase', [0, 1, 0.2], 0.012);

  // ---------- mãos: luva escura, chapa nas costas com beira clara e a barra de prata sobre os nós; `abre` leva cada ponto para a mão aberta da pose T ----------
  const fechada = matrizesPunho({ J, onde, MAO, CX, troca }), maos = criarPose(fechada), H = onde('Hand'); H.x -= CX; estado.folha = maos.abre;
  const m3 = (a, b, c) => V(H.x + px(a), H.y + px(b), H.z + px(c)), arco = (a, l, w = 'Hand', k = 1) => [l.map(([c, b]) => m3(a, b * k, c * k)), w];
  cor(PLACA(0.22)); const palma = [[36, 12], [31, 24], [-30, 24], [-37, 12], [-36, -10], [-25, -20], [25, -20], [36, -10]]; loft('mao', 'mao', [arco(-6, palma, 'Hand:.7 ForeArm:.3', 0.8), arco(8, palma, 'Hand', 0.96), arco(46, palma), arco(58, palma, 'Hand', 0.88)]);
  cor(PLACA(0.34)); malha('mao', 'dorso', pts({ a: m3(0, 25, 26), b: m3(0, 27, 2), c: m3(0, 25, -26), d: m3(40, 30, 32), e: m3(38, 34, 8), f: m3(38, 34, -14), g: m3(40, 29, -36) }), ['a b e d +.06', 'b c g f', 'b f e +.1'], 'Hand', { frente: [0, 1, 0], funda: 0.02 });
  cor(PLACA(0.44)); malha('mao', 'nos', pts({ a: m3(39, 31, 34), b: m3(37, 36, 9), c: m3(37, 36, -14), d: m3(39, 30, -38), e: m3(58, 25, 38), f: m3(60, 31, 11), g: m3(60, 31, -13), h: m3(58, 25, -40), i: m3(66, 16, 37), j: m3(68, 19, 10), k: m3(68, 19, -13), l: m3(66, 16, -39) }), ['a b f e +.16', 'b c g f +.04', 'c d h g -.02', 'e f j i -.04', 'f g k j -.1', 'g h l k -.12'], 'Hand', { frente: [0.4, 1, 0], funda: 0.02 });
  malha('mao', 'beira', pts({ a: m3(-2, 26, 30), b: m3(-2, 18, 38), c: m3(40, 21, 43), d: m3(40, 31, 35), e: m3(58, 25, 40), f: m3(56, 13, 42) }), ['a b c d +.12', 'd c f e +.04'], 'Hand', { frente: [0, 0.6, 1], funda: 0.012 });
  MAO.dedos.forEach(([n, k, t], i) => { const c = k * PASSO, no = ([a, b]) => [DEDO[0][0] + (a - DEDO[0][0]) * t, DEDO[0][1] + (b - DEDO[0][1]) * t]; for (let f = 0; f < 3; f++) { const A = no(DEDO[f]), B = no(DEDO[f + 1]), dir = [B[0] - A[0], B[1] - A[1]], q = Math.hypot(...dir), u = [dir[0] / q, dir[1] / q], nf = [-u[1], u[0]], e = [11, 10, 9][f], r = [9.2, 8.8, 8][f], at = (s, h, z) => m3(A[0] + u[0] * s + nf[0] * h, A[1] + u[1] * s + nf[1] * h, c + z), sec = (s, g) => [[-0.55, -1], [0.3, -1], [1, -0.55], [1, 0.55], [0.3, 1], [-0.55, 1]].map(([h, z]) => at(s, h * e * g, z * r * g)), w = `Hand${n}${f + 1}`;
    cor(PLACA([0.28, 0.34, 0.26][f])); loft('mao', 'dedo', [[sec(f ? -5 : -8, 0.72), w], [sec(f ? -2 : -4, 1), w], [sec(q - 4, 1), w], [sec(q + (f === 2 ? 4 : 1), 0.74), w]]); void i;
    if (f < 2) { cor(PLACA(0.42 + 0.03 * (i % 2))); malha('mao', 'falange', pts({ a: at(f ? 3 : 15, e, -r * 0.8), b: at(f ? 3 : 15, e, r * 0.8), c: at(q - 3, e + 1, r * 0.86), d: at(q - 3, e + 1, -r * 0.86), m: at(q * 0.6, e + 4, 0) }), ['a b m +.08', 'b c m -.02', 'c d m -.1', 'd a m +.02'], w, { frente: [0.6, 1, 0], funda: 0.014 }); } } });
  { const P = MAO.polegar.map((q) => q.map((v) => v * ESC)); for (let f = 0; f < 3; f++) { const a = m3(...P[f]), b = m3(...P[f + 1]), d = b.clone().sub(a), q = d.length(); d.normalize(); const U = Z.clone().addScaledVector(d, -d.z).normalize(), W = d.clone().cross(U), r = [13, 12, 10.5][f], sec = (s, g) => OITO(0.5).map(([x, y]) => a.clone().addScaledVector(d, s).addScaledVector(U, px(x * r * g)).addScaledVector(W, px(y * r * g))), w = f ? `HandThumb${f + 1}` : 'Hand:.3 HandThumb1:.7'; cor(PLACA([0.42, 0.38, 0.26][f])); loft('mao', 'polegar', [[sec(-px(4), 0.75), w], [sec(0, 1), w], [sec(q - px(2), 1), w], [sec(q + px(3), 0.72), w]]); } }
  estado.folha = null;

  // ---------- armas moldadas de sombra, na pose T: espada e machado no punho direito, escudo no antebraço esquerdo ----------
  const corpo = tris.splice(0); armasSombra(kit, { px, cor, mecha, onde, PEGA, CX, noAntebraco: (() => { const O = dx([188, 500, 1040]), inv = GIRO.ForeArm.clone().invert(), LONGE = 116; return (a, h, v, n, u) => O.clone().addScaledVector(n, px(LONGE + h)).addScaledVector(u, px(a)).addScaledVector(Y, -px(v + 40)).sub(S.ForeArm).applyQuaternion(inv).add(TP.ForeArm); })() }); const arma = tris.splice(0); tris.push(...corpo); estado.corta = null; estado.mix = null;

  // o traço usa os blocos inteiros, antes de sumirem as faces escondidas, na pose em que foram desenhados
  const ARMA = /^(espada|escudo|machado)$/, SLOT = /^(capuz|ombreiras|cinturao|placas|tabardo|saiote|joelheiras|espada|escudo|machado)$/, semLado = (p) => p.replace(/[ED]$/, ''); for (const t of [...tris, ...arma]) if (SLOT.test(semLado(t.peca))) t.peca = semLado(t.peca);
  const equipamento = [...tris.filter((t) => SLOT.test(t.peca)), ...arma], dele = tris.filter((t) => !SLOT.test(t.peca)); tris.length = 0; tris.push(...dele);
  const inteiros = [...tris, ...equipamento].map((t) => Object.assign([...t], { vol: t.vol, zona: t.zona, peca: t.peca, tag: t.tag, lado: t.reduce((s, v) => s + v.p.x, 0) })), naFolha = criarPose(new Map([...M].map(([j, m]) => [j, fechada.has(j) ? m.clone().multiply(fechada.get(j)) : m])));
  naFolha.marca(inteiros); const mem = (t) => (ARMA.test(t.peca) ? t.peca : /^(mao|antebraco)/.test(t.peca) ? 'm' + (t.lado > 0 ? 'E' : 'D') : /^(saiote|tabardo)$/.test(t.peca) ? t.peca : ''), ombro = (t) => /^(braco|ombreiras)/.test(t.peca), FINO = /friso|cravo|dedo|moldura|mascara|olho|queixo|falange|dorso|fileira|faixa|tira|musculo|losango|pingente|debrum|grampo|chevron|fio|veio|ornato|anel/;
  const tracos = tracar(inteiros.filter((t) => !/cravo$|musculo|friso|ponte|veio|olho|grampo|degrau/.test(t.tag)), { junto: (a, b) => (mem(a) === mem(b) || ((ombro(a) || ombro(b)) && !ARMA.test(a.peca) && !ARMA.test(b.peca))) && !(a.peca === 'saiote' && b.peca === 'saiote'), slot: (t) => (SLOT.test(t.peca) ? t.peca : null), largura: (a, b) => (a.peca === 'cabeca' ? 0.5 : FINO.test(a.tag) || FINO.test(b.tag) ? 0.55 : 0.9), abreDir: naFolha.abreDir });
  esconder(tris);
  const n0 = tris.length; tris.push(...equipamento); maos.marca(tris, (t) => /^mao/.test(t.peca)); facetar(tris, 12); sombrear(tris.filter((t) => !ARMA.test(t.peca))); for (const a of ['espada', 'escudo', 'machado']) sombrear(tris.filter((t) => t.peca === a)); for (const t of tris) t.forEach((v) => { v.ao ??= 1; }); pincelar(tris, naFolha);
  for (const t of tris) if (t[0].f) t.forEach((v) => { v.nt = maos.abreDir(t.nf, v.w); });
  return { corpo: tris.slice(0, n0), equipamento: tris.slice(n0), tracos };
}
