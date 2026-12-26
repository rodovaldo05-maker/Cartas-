// ANÚBIS, O JULGADOR DAS ALMAS: chacal negro de olhos acesos, nemes listrado de roxo e ouro, colar wesekh, armadura de ouro só no braço direito, faixas de múmia no esquerdo, saiote de linho com o ankh e o bastão-lança.
// Traçado sobre a folha de três vistas (frente, lado esquerdo e costas). Coordenadas em pixels da folha: [d, y, p]. d = distância até o eixo do corpo (frente), y = altura, p = posição na vista de lado (menor = mais à frente; 1300 = eixo do corpo).
// O corpo é desenhado no lado esquerdo e espelhado; a armadura do braço direito e as faixas do esquerdo têm um lado só.
import * as T from 'three';
import { COURO, GEMA, OLHO, OURO, PANO, PANOC, PELE, PLACA, PRATA, criarArmadura, fino } from './kit-armadura.mjs';
import { V, ajustarMaos, criarKit, criarPose, esconder, facetar, matrizesPunho, pincelar, sombrear, tracar } from './kit-blocos.mjs';
const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);

const ESC = 480, PERFIL = 1300, CHAO = 1388, CX = 0.01; // px por metro, z = 0 no perfil, solas
const fy = (y) => (CHAO - y) / ESC, pz = (p) => (PERFIL - p) / ESC, dx = ([d, y, p]) => V(d / ESC, fy(y), pz(p)), sm = T.MathUtils.smoothstep, lerp = T.MathUtils.lerp;

// ---------- esqueleto: juntas na pose da folha ----------
const JUNTAS = {
  Hips: [0, 705, 1300], Spine: [0, 620, 1302], Spine1: [0, 530, 1310], Spine2: [0, 440, 1318], Neck: [0, 318, 1318], Head: [0, 240, 1296], HeadTop_End: [0, 130, 1280],
  Shoulder: [56, 340, 1336], Arm: [172, 372, 1341], ForeArm: [230, 560, 1365], Hand: [275, 735, 1303],
  UpLeg: [75, 735, 1292], Leg: [131, 980, 1288], Foot: [163, 1288, 1348],
};
const S = Object.fromEntries(Object.entries(JUNTAS).map(([n, p]) => [n, dx(p)])), GRAU = Math.PI / 180;
const deBase = (x, y) => { const X1 = x.clone().normalize(), Y1 = y.clone().addScaledVector(X1, -y.dot(X1)).normalize(); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(X1, Y1, X1.clone().cross(Y1))); };
/** Giro que leva o eixo do braço (+x na pose T) para `d`, com as costas da mão viradas para fora e `giro` graus para a frente. */
const giroBraco = (d, giro) => deBase(d, V(Math.cos(giro * GRAU), 0, Math.sin(giro * GRAU)));
const giroPerna = (d, giro) => { const y = d.clone().normalize().negate(), z = V(Math.sin(giro * GRAU), 0, Math.cos(giro * GRAU)); z.addScaledVector(y, -z.dot(y)).normalize(); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(y.clone().cross(z), y, z)); };
const entre = (a, b) => S[b].clone().sub(S[a]);
/** Rotação de cada osso do lado esquerdo na pose da folha, em relação à pose T. */
const GIRO = {
  Arm: giroBraco(entre('Arm', 'ForeArm'), 0), ForeArm: giroBraco(entre('ForeArm', 'Hand'), 4), Hand: giroBraco(V(0.06, -1, 0.06), 6),
  UpLeg: giroPerna(entre('UpLeg', 'Leg'), 8), Leg: giroPerna(entre('Leg', 'Foot'), 18), Foot: giroPerna(V(0, -1, 0), 28),
};
const L = { braco: entre('Arm', 'ForeArm').length(), ante: entre('ForeArm', 'Hand').length(), coxa: entre('UpLeg', 'Leg').length(), canela: entre('Leg', 'Foot').length() };
const ERGUE = L.coxa + L.canela - (S.UpLeg.y - S.Foot.y); // com as pernas retas o corpo fica um pouco mais alto que na folha
/** Juntas na pose T. */
const TP = Object.fromEntries(Object.entries(S).map(([n, p]) => [n, p.clone().add(V(0, ERGUE, 0))]));
TP.ForeArm = TP.Arm.clone().add(V(L.braco, 0, 0)); TP.Hand = TP.ForeArm.clone().add(V(L.ante, 0, 0));
TP.Leg = TP.UpLeg.clone().add(V(0, -L.coxa, 0)); TP.Foot = TP.Leg.clone().add(V(0, -L.canela, 0));
TP.ToeBase = TP.Foot.clone().add(V(0, 0.03 - TP.Foot.y, 0.2)); TP.Toe_End = TP.ToeBase.clone().add(V(0, 0, 0.2));

// ---------- mãos de garras fechadas em volta do bastão. Eixos da mão, em pixels: a do pulso para os nós, b para as costas da mão, c para o polegar ----------
const DEDO = [[60, 16], [91, -5], [93, -37], [67, -53]], PASSO = 20, falange = [0, 1, 2].map((i) => [DEDO[i + 1][0] - DEDO[i][0], DEDO[i][1] - DEDO[i + 1][1]]), rumo = falange.map(([x, y]) => (Math.atan2(y, x) / GRAU + 360) % 360), dobras = rumo.map((a, i) => a - (rumo[i - 1] || 0));
export const MAO = {
  no: DEDO[0][0] / ESC, passo: PASSO / ESC, falanges: falange.map(([x, y]) => Math.hypot(x, y) / ESC),
  dedos: [['Index', 1.44, 1.0], ['Middle', 0.46, 1.05], ['Ring', -0.52, 1.02], ['Pinky', -1.48, 0.92]].map(([n, k, t]) => [n, k, t, dobras, DEDO[0][1] / ESC]),
  polegar: [[14, 0, 28], [22, -24, 43], [40, -48, 45], [64, -60, 37]].map((q) => q.map((v) => v / ESC)), aberto: [0.62, -0.28, 0.73], giros: {},
};
/** Por onde a haste passa na mão, a partir do pulso: no oco do punho, no sentido do polegar. */
export const PEGA = V(65, -29, 0).divideScalar(ESC);

// ---------- pose da folha: o bastão desce em diagonal por trás das costas, do ombro direito até a lâmina, à frente da perna esquerda; a mão esquerda o segura e a direita pende ----------
const RUMO = V(0.5, -0.8, 0.33).normalize(), NAHASTE = dx([236, 800, 1322]), INCLINA = 36 * GRAU; // `INCLINA`: a haste cruza a palma em diagonal, como numa pegada de verdade
export const POSE = (() => {
  const p = Object.fromEntries(['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'LeftShoulder', 'RightShoulder', 'LeftToeBase', 'RightToeBase'].map((n) => [n, [0, 0, 0, 1]])), rel = (g, pai, n) => (pai ? g[pai].clone().invert() : new T.Quaternion()).multiply(g[n]);
  const O = S.Arm, W = S.Hand.clone(), E = V(), f = V(); let mao, u;
  for (let i = 0; i < 12; i++) {
    const d = W.clone().sub(O), n = Math.min(d.length(), (L.braco + L.ante) * 0.985), co = (L.braco ** 2 + n * n - L.ante ** 2) / (2 * L.braco * n); d.normalize(); const polo = V(0.75, -0.3, -0.75); polo.addScaledVector(d, -polo.dot(d)).normalize();
    E.copy(O).addScaledVector(d, co * L.braco).addScaledVector(polo, Math.sqrt(1 - co * co) * L.braco); f.copy(W).sub(E).normalize(); u = E.clone().sub(O).normalize();
    const c = f.clone().addScaledVector(RUMO, -f.dot(RUMO)).normalize(), a = c.multiplyScalar(Math.cos(INCLINA)).addScaledVector(RUMO, Math.sin(INCLINA)).normalize(), t = RUMO.clone().addScaledVector(a, -RUMO.dot(a)).normalize(); // `t`: o polegar aponta para a lâmina
    mao = deBase(a, t.clone().cross(a)); W.lerp(NAHASTE.clone().sub(PEGA.clone().applyQuaternion(mao)), 0.6);
  }
  const alto = V(0, 1, 0).applyQuaternion(mao), G = { E: { ...GIRO, Arm: deBase(u, V(1, 0.3, 0)), ForeArm: deBase(f, alto.lerp(V(1, 0, 0), 0.4)), Hand: mao }, D: GIRO };
  for (const [k, pai] of [['Arm'], ['ForeArm', 'Arm'], ['Hand', 'ForeArm'], ['UpLeg'], ['Leg', 'UpLeg'], ['Foot', 'Leg']]) { p['Left' + k] = rel(G.E, pai, k).toArray(); const q = rel(G.D, pai, k); p['Right' + k] = [q.x, -q.y, -q.z, q.w]; }
  const face = V(0.86, 0.5, 0.1).addScaledVector(RUMO, -V(0.86, 0.5, 0.1).dot(RUMO)).normalize(), lanca = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(face, RUMO.clone().cross(face), RUMO)); // a face larga das lâminas virada para a frente, como na folha
  p.Lanca = mao.clone().invert().multiply(lanca).toArray(); return p;
})();

// ---------- ossos a mais: mandíbula, orelhas, brincos, abas e nuca do nemes, pano central em dois gomos, saiote dos lados e de trás. nome: [ponto na folha, osso pai] ----------
const EXTRAS = {
  Mandibula: [[0, 246, 1262], 'Head'], LeftOrelha: [[54, 165, 1297], 'Head'], RightOrelha: [[-54, 165, 1297], 'Head'], LeftBrinco: [[64, 216, 1297], 'Head'], RightBrinco: [[-64, 216, 1297], 'Head'],
  LeftAba: [[70, 322, 1266], 'Spine2'], RightAba: [[-70, 322, 1266], 'Spine2'], Nuca: [[0, 238, 1372], 'Head'],
  PanoF: [[0, 735, 1192], 'Hips'], BarraF: [[0, 905, 1187], 'PanoF'], PanoT: [[0, 700, 1400], 'Hips'], LeftTasseta: [[104, 700, 1296], 'Hips'], RightTasseta: [[-104, 700, 1296], 'Hips'],
};
/** Medidas do bastão, em pixels a partir da mão da folha: + para a lâmina. */
const BASTAO = { ponta: 450, guarda: 118, fim: -846, cruz: -772, gema: 255 };
export const lanca = { ponta: BASTAO.ponta / ESC, guarda: BASTAO.guarda / ESC, fim: BASTAO.fim / ESC, pega: PEGA.toArray(), rumo: RUMO.toArray(), raio: 11 / ESC };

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
  cria('Lanca', 'LeftHand', TP.Hand.clone().add(PEGA));
}

export function corpoAnubis({ J, CX, onde, troca }) {
  const kit = criarKit({ J, CX, troca, COLUNA: [[fy(705), 'Hips'], [fy(625), 'Spine'], [fy(540), 'Spine1'], [fy(455), 'Spine2'], [9, 'Spine2']] }), { tris, estado, coluna, OITO, unico, loft, moldura, malha } = kit;
  // da pose da folha para a pose T: inverso da mistura das matrizes dos ossos
  const matriz = (n, lado) => {
    const base = n.replace(/^(Left|Right)/, ''), pai = GIRO[base] ? base : /^Hand/.test(base) ? 'Hand' : /^Toe/.test(base) ? 'Foot' : null; if (!pai) return new T.Matrix4().makeTranslation(0, -ERGUE, 0);
    const g = GIRO[pai], q = lado < 0 ? new T.Quaternion(g.x, -g.y, -g.z, g.w) : g, m = (p) => V(lado * p.x + CX, p.y, p.z);
    return new T.Matrix4().makeTranslation(...m(S[pai]).toArray()).multiply(new T.Matrix4().makeRotationFromQuaternion(q)).multiply(new T.Matrix4().makeTranslation(...m(TP[pai]).negate().toArray()));
  };
  const M = new Map(Object.entries(J).map(([n, i]) => [i, matriz(n, n.startsWith('Right') ? -1 : 1)])), daFolha = criarPose(M).abre;
  const { par, meia, facetas, cor, px, oct, pts, fita, quadro } = criarArmadura(kit, { ESC, PERFIL, dx, fy, pz });
  const FRENTE = [0, 0, 1], TRAS = [0, 0.1, -1], so = { par: false }, deY = (p) => CHAO - p.y * ESC, deD = (p) => (p.x - CX) * ESC, deP = (p) => PERFIL - p.z * ESC, ladoDe = (p) => (p.x < CX ? 'Right' : 'Left'), sinal = (t) => (t < 0 ? '' + t.toFixed(3) : '+' + t.toFixed(3));
  const pesos = (l) => { const m = new Map(); for (const [n, x] of l) if (x > 0.001) m.set(J[n], (m.get(J[n]) || 0) + x); return m; };
  const PEI = (p) => { const k = T.MathUtils.clamp((Math.abs(p.x - CX) - 0.17) / 0.12, 0, 1) * 0.25; return pesos([['Spine2', 1 - k], [p.x < CX ? 'RightShoulder' : 'LeftShoulder', k]]); };
  /** Medidas na altura `y`: tabela [y, a, b, …]. */
  const em = (tab, y) => { let i = 1; while (i < tab.length - 1 && y > tab[i][0]) i++; const a = tab[i - 1], b = tab[i], k = T.MathUtils.clamp((y - a[0]) / (b[0] - a[0]), 0, 1); return a.slice(1).map((v, j) => lerp(v, b[j + 1], k)); };
  /** Ponto em volta de um membro de tabela [y, d, p, meia largura, meia espessura]. `u` em graus: 0 na frente, 90 para fora; `giro`: para onde a frente dele aponta. */
  const volta = (tab, giro = 0) => (u, y, k = 1) => { const [d, p, a, b] = em(tab, y), g = u * GRAU, t = giro * GRAU, x = Math.sin(g) * a * k, z = Math.cos(g) * b * k; return [d + x * Math.cos(t) + z * Math.sin(t), y, p - (z * Math.cos(t) - x * Math.sin(t))]; };
  const NOVE = [0, 34, 74, 112, 154, 206, 248, 286, 326]; // cantos de um anel, em graus
  const anel = (g, y, ys, k, w, cantos = NOVE) => [cantos.map((u, i) => dx(g(u, y + (typeof ys === 'function' ? ys(u) : ys ? ys[i] : 0), Array.isArray(k) ? k[i] : k))), w];
  /** Leque: contorno e um ponto alto no meio, com o tom de cada faceta. */
  const leque = (peca, tag, P, m, tons, w, frente, funda = 0.03, op = {}, faz = par) => { const o = Object.fromEntries(P.map((q, i) => ['p' + i, q])); o.m = m; faz(peca, tag, o, P.map((_, i) => `p${i} p${(i + 1) % P.length} m ${sinal(tons[i % tons.length])}`), w, frente, funda, op); };
  /** Matéria por faceta: nas malhas, `@.011` pinta a faceta de roxo, `@.012` de ouro, `@.013` de couro, `@.014` de linho e `@.015` de pele. `varia`: tons soltos, faceta por faceta, como no linho da folha. */
  const COD = { 0.011: 0.7, 0.012: 0.2, 0.013: 0.4, 0.014: 0.6, 0.015: 0.33 }, tintas = (k, varia = 0) => { const f = facetas(k); return (l) => f(l.map((t, i) => t.map((v) => { const q = COD[v.mix[0]], z = varia * [0.4, -0.7, 0.1, 0.9, -0.3, -1, 0.6, -0.1, 1, -0.5][(i >> 1) % 10]; return { ...v, mix: [q === undefined ? v.mix[0] : 0, v.mix[1], v.mix[2] + z, q ?? v.mix[3]] }; }))); };
  const FORMA = {
    oval: Array.from({ length: 10 }, (_, i) => [Math.sin(i * 0.6283), Math.cos(i * 0.6283)]),
    amendoa: [[0, 1], [0.6, 0.66], [0.95, 0.22], [0.95, -0.22], [0.6, -0.66], [0, -1], [-0.6, -0.66], [-0.95, -0.22], [-0.95, 0.22], [-0.6, 0.66]],
    losango: [[0, 1], [0.5, 0.5], [1, 0], [0.5, -0.5], [0, -1], [-0.5, -0.5], [-1, 0], [-0.5, 0.5]],
    gota: [[0, 0.8], [0.7, 0.72], [1, 0.3], [0.62, -0.3], [0, -1], [-0.62, -0.3], [-1, 0.3], [-0.7, 0.72]],
  };
  /** Pedra lapidada no aro de ouro. `o`: centro da base; `U` e `W`: para o lado e para cima da pedra; [a, b, h]: meias medidas e altura, em px. */
  const joia = (peca, o, U, W, [a, b, h], w, { forma = 'oval', aro = 4, alto = 4, fundo = 5, par: duas = true, tom = 0.6, ouro = OURO } = {}) => {
    const c = o.isVector3 ? o : dx(o), u = U.clone().normalize(), v = W.clone().addScaledVector(u, -W.dot(u)).normalize(), n = u.clone().cross(v), P = FORMA[forma], at = ([x, y], k, z) => c.clone().addScaledVector(u, px(x * (a + k))).addScaledVector(v, px(y * (b + k))).addScaledVector(n, px(z)), antes = estado.corta;
    if (aro) { cor(ouro(tom)); estado.corta = facetas(0.14); moldura(peca, 'aro', P.map((q) => [at(q, aro, -fundo), at(q, aro, alto * 0.5), at(q, aro * 0.45, alto), at(q, -0.5, alto * 0.7), at(q, -0.5, -fundo)]), w, { par: duas }); }
    cor(GEMA(0.5)); estado.corta = facetas(0.34, V(-0.35, 0.8, 0.5).normalize()); const esc = (k, z) => [P.map((q) => { const e = at(q, 0, z); return at([0, 0], 0, z).lerp(e, k); }), w]; loft(peca, 'gema', [esc(1, -fundo), esc(1, alto * 0.5), esc(0.76, h * 0.72), esc(0.4, h)], { par: duas }); estado.corta = antes;
  };

  estado.folha = daFolha; const PEL = tintas(0.24), MET = tintas(0.13); estado.corta = PEL;
  // ---------- pescoço e miolo do tronco ----------
  const pescoco = (p) => { const k = sm(deY(p), 330, 235); return pesos([['Spine2', Math.max(0, 1 - 2 * k)], ['Neck', 1 - Math.abs(2 * k - 1)], ['Head', Math.max(0, 2 * k - 1)]]); };
  const COL = (y, a, f, t) => [[[0, 1], [0.42, 0.9], [0.86, 0.42], [1, -0.2], [0.7, -0.9], [-0.7, -0.9], [-1, -0.2], [-0.86, 0.42], [-0.42, 0.9]].map(([u, v]) => dx([u * a, y, (f + t) / 2 - v * (t - f) / 2])), pescoco];
  cor(PELE(0.26)); loft('tronco', 'pescoco', [COL(352, 74, 1252, 1392), COL(330, 60, 1254, 1386), COL(305, 52, 1252, 1378), COL(285, 49, 1246, 1370), COL(266, 48, 1238, 1362), COL(245, 46, 1240, 1352), COL(215, 42, 1258, 1346)], unico);
  cor(PELE(0.34)); par('tronco', 'tendao', { a: [38, 272, 1244], b: [22, 276, 1238], c: [5, 332, 1251], d: [14, 336, 1250], m: [24, 306, 1241] }, ['a b m +.06', 'b c m -.04', 'c d m', 'd a m +.02'], pescoco, FRENTE, 0.03);
  const TRO = [[300, 62, 1268, 1396], [325, 98, 1258, 1410], [360, 122, 1230, 1424], [400, 137, 1206, 1427], [440, 138, 1199, 1423], [480, 128, 1199, 1412], [520, 105, 1201, 1399], [560, 94, 1203, 1390], [600, 94, 1203, 1387], [650, 96, 1205, 1390], [700, 92, 1210, 1392]];
  cor(PELE(0.42)); loft('tronco', 'tronco', TRO.slice().reverse().map(([y, a, f, t]) => [[[1, -0.5], [1, 0.3], [0.52, 0.94], [0, 1], [-0.52, 0.94], [-1, 0.3], [-1, -0.5], [-0.5, -0.98], [0, -0.92], [0.5, -0.98]].map(([u, v]) => dx([u * a, y, (f + t) / 2 - v * (t - f) / 2])), y < 370 ? PEI : coluna]), unico);
  loft('tronco', 'ponte', [[104, 380, 1338, 44, 66, 'Spine2:.8 Shoulder:.2'], [134, 374, 1340, 46, 62, 'Spine2:.45 Shoulder:.55'], [168, 372, 1342, 40, 54, 'Shoulder:.4 Arm:.6']].map(([d, y, p, a, b, w]) => [OITO(0.5).map(([u, v]) => dx([d, y + u * a, p - v * b])), w]));
  cor(PELE(0.34)); loft('quadril', 'quadril', [oct(0, 660, 1300, 98, 86, 'Hips'), oct(0, 710, 1300, 104, 88, 'Hips'), oct(0, 760, 1300, 82, 78, 'Hips'), oct(0, 800, 1300, 34, 50, 'Hips')], unico);
  /** Ponto na frente do tronco, visto de frente. `e`: quanto salta para fora. */
  const fr = (d, y, e = 6) => { const [a, f] = em([[380, 146, 1200], [440, 148, 1197], [480, 140, 1198], [520, 116, 1201], [560, 102, 1204], [600, 100, 1204], [650, 106, 1204]], y); return [d, y, 1300 - (1300 - f) * (1 - Math.min(1, Math.abs(d) / a) ** 2.8) ** (1 / 2.8) - e]; }, F = (o, e) => Object.fromEntries(Object.entries(o).map(([n, [d, y, k]]) => [n, fr(d, y, k ?? e)]));

  // ---------- peito, costelas e gomos ----------
  cor(PELE(0.5)); par('tronco', 'peito', { a: [2, 404, 1208], b: [58, 392, 1207], c: [116, 354, 1268], d: [147, 380, 1272], e: [143, 416, 1240], f: [95, 443, 1189], g: [55, 440, 1183], h: [20, 437, 1187], i: [12, 414, 1198], n: [145, 432, 1246], j: [95, 469, 1202], k: [50, 463, 1200], l: [14, 447, 1202], q: [84, 412, 1199] }, ['i a b +.02', 'i b q g h +.05', 'b c q +.12', 'c d e +.02', 'c e q +.08', 'q e f -.03', 'q f g +.02', 'h g k l -.14', 'g f j k -.17', 'f e n j -.2'], PEI, FRENTE, 0.07);
  cor(PELE(0.46)); meia('tronco', 'esterno', F({ t: [0, 436, 1], a: [17, 460, 8], v: [0, 482, 6], m: [0, 459, 12] }), ['t a m +.1', 'a v m -.06'], coluna, FRENTE, 0.03);
  par('tronco', 'costela', F({ a: [17, 461, 8], b: [54, 470, 11], c: [44, 488, 10], d: [6, 486, 6] }), ['a b c d +.1'], coluna, FRENTE, 0.03);
  par('tronco', 'costela', F({ a: [54, 470, 11], b: [92, 473, 8], c: [99, 489, 7], d: [64, 512, 8], e: [46, 489, 10] }), ['a b c d e +.03'], coluna, FRENTE, 0.03);
  for (const [P, m, t] of [[[[3, 491, 7], [35, 493, 8], [58, 508, 8], [52, 529, 8], [22, 532, 9], [3, 531, 8]], [30, 511, 15], [0.12, 0.08, -0.1, -0.16, -0.12, 0.06]], [[[3, 542, 7], [44, 545, 8], [54, 561, 8], [42, 578, 7], [3, 579, 7]], [26, 560, 14], [0.12, 0.02, -0.12, -0.14, 0.06]], [[[3, 589, 7], [40, 592, 7], [47, 614, 7], [36, 650, 5], [3, 652, 5]], [22, 606, 12], [0.12, 0, -0.08, -0.14, 0.04]]]) { cor(PELE(0.45)); leque('tronco', 'gomo', P.map((q) => fr(...q)), fr(...m), t, coluna, FRENTE, 0.03); }
  cor(PELE(0.44)); for (const [P, t] of [[[[92, 473, 8], [130, 456, 8], [126, 488, 8], [100, 502, 8]], 0.02], [[[98, 506, 8], [122, 494, 8], [108, 524, 8], [84, 534, 8]], -0.03], [[[64, 538, 8], [90, 530, 8], [86, 566, 8], [62, 588, 7]], 0.05], [[[92, 544, 7], [99, 560, 6], [97, 596, 6], [68, 604, 7], [66, 592, 8], [90, 566, 8]], 0]]) par('tronco', 'obliquo', Object.fromEntries(P.map((q, i) => ['p' + i, fr(...q)])), [P.map((_, i) => 'p' + i).join(' ') + ' ' + sinal(t)], coluna, [0.5, 0, 1], 0.03);
  // costas: trapézio, omoplatas, grande dorsal e lombar, com a cova da coluna no meio
  cor(PELE(0.5)); par('tronco', 'trapezio', { a: [4, 360, 1433], b: [60, 340, 1430], c: [70, 372, 1440], d: [30, 432, 1440], e: [4, 470, 1428] }, ['a b c +.1', 'a c d +.02', 'a d e -.04'], PEI, TRAS, 0.03);
  par('tronco', 'omoplata', { a: [72, 352, 1428], b: [118, 350, 1420], c: [143, 384, 1402], d: [144, 420, 1398], e: [104, 448, 1428], f: [36, 434, 1440], g: [68, 380, 1444], m: [104, 398, 1440] }, ['a b g +.12', 'b c m g +.04', 'c d m -.06', 'd e m -.12', 'e f m -.08', 'f g m +.04'], PEI, TRAS, 0.05);
  cor(PELE(0.46)); par('tronco', 'dorsal', { a: [6, 474, 1424], b: [38, 438, 1436], c: [104, 452, 1424], d: [145, 426, 1392], e: [138, 480, 1384], f: [106, 540, 1376], g: [54, 566, 1396], h: [6, 530, 1404], m: [84, 492, 1420] }, ['a b m +.04', 'b c m +.08', 'c d e m -.02', 'e f m -.1', 'f g m -.12', 'g h a m -.05'], coluna, TRAS, 0.05);
  par('tronco', 'lombar', { a: [6, 534, 1404], b: [50, 570, 1400], c: [98, 556, 1366], d: [96, 586, 1368], e: [52, 588, 1396], f: [6, 588, 1398] }, ['a b e f +.03', 'b c d e -.05'], coluna, TRAS, 0.03);

  // ---------- cabeça de chacal ----------
  const HD = 'Head', MB = 'Mandibula', BREU = PELE(0.06), CRU = PLACA(0.62); // `CRU`: dentes, na cor do linho
  cor(PELE(0.16)); loft('cabeca', 'miolo', [[1366, 34, 190, 262], [1340, 44, 152, 268], [1306, 49, 143, 262], [1276, 47, 146, 246], [1246, 36, 166, 238], [1222, 22, 190, 236]].map(([p, a, y0, y1]) => [OITO(0.5).map(([u, v]) => dx([u * a, (y0 + y1) / 2 - v * (y1 - y0) / 2, p])), HD]), unico);
  estado.corta = tintas(0.28); cor(PELE(0.52));
  const CAB = {
    T1: [0, 149, 1240], T2: [0, 168, 1219], T3: [0, 183, 1206], T4: [0, 192, 1203], N0: [0, 230, 1160], N1: [14, 230, 1162], B1: [11, 191, 1204], B2: [12, 214, 1184], U0: [0, 251, 1154], U1: [14, 254, 1158], U2: [23, 251, 1174], U3: [26, 247, 1197], U4: [30, 243, 1222], U5: [33, 240, 1248],
    S1: [17, 238, 1159], S2: [22, 233, 1177], S3: [27, 230, 1200], S4: [32, 216, 1220], M1: [25, 206, 1209], C1: [47, 234, 1252], C2: [52, 210, 1246], C3: [57, 200, 1274], C4: [57, 171, 1280], J1: [48, 250, 1276], J2: [40, 263, 1260],
    E0: [10, 182, 1207], R1: [36, 172, 1229], R2: [51, 181, 1252], O1: [17, 199, 1207], O2: [35, 199, 1226], O3: [47, 190, 1242], O: [31, 190, 1238], F1: [22, 160, 1238], F2: [41, 160, 1258], F3: [54, 160, 1280], F4: [30, 145, 1264],
  };
  meia('cabeca', 'cara', CAB, ['T1 F4 F1 T2 +.08', 'T2 F1 E0 T3 +.02', 'F1 R1 E0 +.1', 'F1 F2 R1 +.04', 'F4 F2 F1 +.1', 'F4 F3 F2 +.04', 'F2 F3 R2 R1 -.02', 'F3 C4 R2 -.05', 'T3 E0 B1 T4 -.24', 'T4 B1 B2 N1 N0 +.08', 'E0 R1 O -.34', 'R1 R2 O -.34', 'R2 O3 O -.34', 'O3 O2 O -.3', 'O2 O1 O -.3', 'O1 E0 O -.34', 'B1 E0 O1 -.1', 'B1 O1 M1 B2 +.04', 'B2 M1 S3 S2 -.02', 'B2 S2 N1 +.02', 'O1 O2 M1 +.06', 'O2 C2 S4 M1 +.02', 'O2 O3 C2 +.08', 'R2 C4 C3 O3 +.02', 'O3 C3 C2 -.02', 'S4 C2 C1 -.26', 'C2 C3 J1 C1 -.08', 'M1 S4 S3 -.04', 'S3 S4 U5 U4 -.12', 'S4 C1 U5 -.06', 'S3 U4 U3 -.16', 'S2 S3 U3 U2 -.1', 'S1 S2 U2 U1 -.16', 'N1 S2 S1 -.06', 'N0 N1 S1 U1 U0 -.24', 'C1 J1 J2 U5 -.12'], HD, [0, -0.1, 1], 0.05, { avesso: BREU });
  // olhos: laranja da folha, que viram turquesa com o Peso do Coração
  cor(OLHO(0.5)); estado.corta = null; par('cabeca', 'olho', { a: [16.5, 199.5, 1210], b: [24, 187.5, 1217], c: [34, 183.5, 1227], d: [41, 186.5, 1235], e: [36, 195.5, 1231], f: [26, 200, 1219], m: [27.5, 192.5, 1216.5] }, ['a b m +.14', 'b c m +.04', 'c d m -.2', 'd e m -.24', 'e f m +.1', 'f a m +.24'], HD, [0.5, 0, 1], 0.012); estado.corta = tintas(0.2);
  cor(PELE(0.22)); meia('cabeca', 'nariz', { a: [0, 228, 1159], b: [15, 229.5, 1161], c: [0, 234, 1141], d: [13, 236, 1147], e: [17, 242, 1157], f: [0, 246, 1146], g: [8, 247.5, 1150] }, ['a b d c +.12', 'b e d +.02', 'c d g f -.04', 'd e g -.1'], HD, [0, 0.2, 1], 0.03);
  // boca: céu escuro, língua e dentes
  cor(PELE(0.05)); loft('cabeca', 'boca', [[1168, 13, 249, 258], [1196, 21, 245, 257], [1226, 27, 240, 254], [1254, 31, 234, 252]].map(([p, a, y0, y1], i) => [OITO(0.7).map(([u, v]) => dx([u * a, (y0 + y1) / 2 - v * (y1 - y0) / 2, p])), i > 2 ? 'Head:.7 Mandibula:.3' : HD]), unico);
  cor(PANOC(0.36)); loft('cabeca', 'lingua', [[1176, 5, 263, 268], [1186, 11, 259, 267], [1212, 13, 254, 264], [1240, 14, 246, 258]].map(([p, a, y0, y1], i) => [OITO(0.6).map(([u, v]) => dx([u * a, (y0 + y1) / 2 - v * (y1 - y0) / 2, p])), i > 2 ? 'Mandibula:.5 Head:.5' : MB]), unico);
  cor(PELE(0.4)); meia('cabeca', 'queixo', { j0: [0, 262, 1165], j1: [13, 261, 1169], j2: [20, 259, 1188], j3: [25, 253, 1216], j4: [31, 245, 1248, 'Head:.5 Mandibula:.5'], k0: [0, 278, 1180], k1: [12, 276, 1184], k2: [19, 268, 1213], k3: [31, 271, 1248, 'Head:.6 Mandibula:.4'], k4: [0, 270, 1215], k5: [0, 268, 1250, 'Head:.6 Mandibula:.4'] }, ['j0 j1 k1 k0 -.04', 'j1 j2 k1 +.02', 'j2 k2 k1 -.06', 'j2 j3 k2 +.03', 'j3 j4 k3 k2 -.03', 'k0 k1 k2 k4 -.14', 'k4 k2 k3 k5 -.16'], MB, [0, -0.6, 1], 0.012, { avesso: BREU });
  { const dente = (d, y0, y1, p, r, w, vai = 0) => { cor(CRU); const k = Math.sign(y1 - y0); kit.rocha('cabeca', 'dente', [[d - r, y0 - k * 2, p], [d + r, y0 - k * 2, p], [d, y0 - k * 2, p + r], [d, y0 - k * 2, p - r * 1.2], [d - r * 0.5, lerp(y0, y1, 0.55), p + r * 0.3 + vai * 0.6], [d + r * 0.5, lerp(y0, y1, 0.55), p + vai * 0.6], [d, y1, p + vai]].map(dx), w); };
    dente(17.5, 252, 263.5, 1163, 2.9, HD, -1); for (const q of [[3.4, 252, 257, 1155, 1.9], [9, 253.5, 258, 1156, 1.9], [24, 249, 254.5, 1190, 2.1], [28.5, 244, 249, 1214, 2.1]]) dente(...q, HD);
    dente(12.8, 262, 253.5, 1170, 2.3, MB, -1); for (const q of [[21, 258, 252.5, 1196, 2.1]]) dente(...q, MB); }
  // orelhas compridas, abertas para a frente e para fora, com forro dourado em gomos
  { const OR = 'Orelha', BO = 'Orelha:.5 Head:.5', P = { t: [50, 37, 1278], a: [26, 141, 1268, BO], c: [38, 152, 1270, HD], g: [46, 141, 1287, BO], o: [75, 142, 1306, BO], b: [62, 173, 1297, HD], tl: [52, 55, 1281], ol: [68.5, 141, 1302, BO], bl: [57.5, 166, 1295, HD], k: [50, 118, 1322], k2: [46, 146, 1326, BO], bb: [50, 176, 1318, HD] };
    Object.assign(P, { n: [57, 113, 1304], m: [56, 143, 1312, BO], f1: [61.5, 112, 1294], f2: [48, 112, 1286] }); cor(PELE(0.48)); estado.corta = tintas(0.18); par('cabeca', 'orelha', P, ['t a c g f2 +.06', 't f2 tl -.16', 't tl f1 +.1', 't f1 ol o +.04', 'o ol bl b +.02', 'g c b bl -.14', 'tl n f1 +.02 @.012', 'tl f2 n -.12 @.012', 'f1 n m ol +.06 @.012', 'n f2 g m -.08 @.012', 'ol m bl +.1 @.012', 'm g bl -.02 @.012', 't o k -.06', 't k a -.1', 'o b bb k2 -.12', 'o k2 k -.1', 'k k2 a -.14', 'a k2 bb c -.16'], OR, null, 0.02); }

  // ---------- nemes: pano listrado de roxo e ouro ----------
  const NEM = (p) => { const y = deY(p), t = deP(p), k = sm(y, 236, 300) * sm(t, 1326, 1352); return pesos([['Head', 1 - k], ['Nuca', k]]); };
  { const Yb = [131, 140, 155, 174, 197, 220, 241, 268, 293, 331], Ys = [133, 145, 163, 182, 205, 223, 243, 262, 279, 291], Yf = [138, 156, 173, 192, 211, 231, 250, 269, 286, 299], W = [27, 42, 55, 68, 78, 86, 94, 102, 109, 111], PB = [1308, 1328, 1350, 1366, 1380, 1391, 1400, 1410, 1419, 1428], P1 = [1300, 1318, 1328, 1331, 1332, 1333, 1334, 1334, 1332, 1331], D0 = [30, 46, 55, 60, 63, 66, 68, 70, 72, 76], P0 = [1292, 1308, 1313, 1312, 1311, 1310, 1309, 1307, 1300, 1294], o = {}, faces = [];
    Yb.forEach((yb, k) => { [[D0[k], Yf[k], P0[k]], [W[k], Ys[k], P1[k]], [W[k] * 0.86, lerp(Ys[k], yb, 0.22), lerp(P1[k], PB[k], 0.5)], [W[k] * 0.5, lerp(Ys[k], yb, 0.64), lerp(P1[k], PB[k], 0.86)], [0, yb, PB[k]]].forEach((q, c) => { o[`n${k}_${c}`] = q; }); if (k) for (let c = 0; c < 4; c++) faces.push(`n${k - 1}_${c} n${k - 1}_${c + 1} n${k}_${c + 1} n${k}_${c} ${sinal([0.02, -0.06, 0.05, 0][c] + (k % 2 ? 0 : 0.03))} @${k > 1 && k % 2 ? '.011' : '.012'}`); });
    cor(OURO(0.54)); estado.corta = tintas(0.22); meia('nemes', 'pano', o, faces, NEM, [0, 0.4, -1], 0.03, { avesso: PANOC(0.2) });
    // barra de baixo, roxa e grossa, na nuca
    cor(PANOC(0.4)); fita('nemes', 'barra', [[1, 332, 1430], [55, 317, 1419], [96, 300, 1384], [111, 291, 1334]], 5.5, 5, NEM, { c: [0, 1330] }); }
  const ABA = (p) => { const y = deY(p), a = sm(y, 276, 318), b = sm(y, 322, 356), l = ladoDe(p); return pesos([['Head', (1 - a) * 0.6], ['Neck', (1 - a) * 0.4], ['Spine2', a * (1 - 0.75 * b)], [l + 'Aba', a * 0.75 * b]]); };
  { // abas da frente: descem do lado do pescoço até o peito, em diagonal na ponta
    const Yi = [262, 286, 301, 315, 333, 350, 368, 384, 412], pi = [1290, 1274, 1257, 1241, 1225, 1210, 1196, 1187, 1176], Df = [76, 105, 104, 92, 87, 86, 86, 86, 86], pf = [1312, 1304, 1294, 1277, 1258, 1238, 1220, 1208, 1195], Yo = [276, 288, 301, 314, 331, 348, 366, 383, 404], o = {}, faces = [];
    Yi.forEach((y, k) => { const d1 = 49, d2 = Df[k], b = 5; [[d1, y, pi[k]], [d1 + b, y, pi[k] + 0.5], [d2 - b, Yo[k], pf[k] - 1], [d2, Yo[k], pf[k]]].forEach((q, c) => { o[`a${k}_${c}`] = [q[0], q[1], q[2] - 3]; }); if (k) for (let c = 0; c < 3; c++) { if (k === 8 && c === 1) continue; faces.push(`a${k - 1}_${c} a${k - 1}_${c + 1} a${k}_${c + 1} a${k}_${c} ${sinal(c === 1 ? 0 : 0.06)} @${c === 1 && k % 2 === 0 ? '.011' : '.012'}`); } });
    Object.assign(o, { r1: [54, 410, 1173.5], r2: [81, 397, 1194], v: [50, 427, 1171], v2: [87, 408, 1191] }); faces.push('a7_1 a7_2 r2 r1 @.011', 'a8_1 r1 v +.06 @.012', 'a8_0 a8_1 v +.06 @.012', 'r1 r2 v2 v +.06 @.012', 'a8_2 a8_3 v2 r2 +.06 @.012', 'a7_1 r1 a8_1 +.06 @.012', 'a7_2 a8_2 r2 +.06 @.012');
    cor(OURO(0.54)); estado.corta = tintas(0.14); par('nemes', 'aba', o, faces, ABA, [0.2, 0.2, 1], 0.018, { avesso: OURO(0.4) }); }
  // tiara com a gota verde
  cor(OURO(0.6)); estado.corta = MET; meia('nemes', 'tiara', { t0: [0, 126, 1270], t1: [26, 129, 1270], s: [28, 149, 1254], v: [0, 170, 1214], i0: [0, 130, 1265], i1: [19, 132, 1264], i2: [20, 146, 1250], i3: [0, 161, 1221] }, ['t0 t1 i1 i0 +.04', 't1 s i2 i1 +.02', 's v i3 i2 +.12'], HD, [0, 0.7, 1], 0.03); cor(PANOC(0.44)); meia('nemes', 'tiara', { a: [0, 130, 1265], b: [19, 132, 1264], c: [20, 146, 1250], v: [0, 161, 1221], m: [0, 145, 1241] }, ['a b m', 'b c m +.06', 'c v m +.1'], HD, [0, 0.7, 1], 0.02);
  { const n = V(0, 0.72, 0.7).normalize(); joia('nemes', [0, 141, 1245], X, V(0, 0.7, -0.72), [10, 11, 6], HD, { forma: 'gota', aro: 0, par: false }); void n; }
  // discos das orelhas e os pingentes
  { const n = V(0.89, 0.02, 0.45).normalize(), u = V(0.45, 0, -0.89).normalize(); joia('nemes', [62, 195, 1296], u, Y, [13, 13, 9], HD, { aro: 7.5, alto: 6, fundo: 10 });
    quadro('nemes', [[67, 214, 1289], [71, 214, 1306], [76, 264, 1313], [67, 281, 1297], [57, 266, 1280]], 'Brinco', { larg: 4.5, esp: 5, alto: 2, fundo: 1.5, dobra: 1, campo: OURO, tom: 0.62, tomO: 0.54, miolo: [0, 240, 1330] }); }

  // ---------- colar wesekh ----------
  { const I = [[0, 337, 1226], [26, 334, 1229], [48, 327, 1245], [57, 318, 1285], [59, 308, 1318], [59, 300, 1345], [56, 296, 1372], [46, 299, 1394], [26, 306, 1406], [0, 308, 1410]], O = [[0, 409, 1188], [50, 399, 1191], [93, 376, 1222], [122, 350, 1264], [141, 322, 1304], [146, 305, 1345], [141, 310, 1380], [116, 336, 1416], [64, 363, 1441], [0, 374, 1448]], N = 19, o = {}, faces = [];
    const cur = (l) => new T.CatmullRomCurve3(l.map((q) => V(...q))), ci = cur(I), co = cur(O), T_ = [0, 0.15, 0.28, 0.87, 1];
    for (let i = 0; i <= N; i++) { const a = ci.getPointAt(i / N), b = co.getPointAt(i / N); if (i === 0 || i === N) a.x = b.x = 0; T_.forEach((t, k) => { const q = a.clone().lerp(b, t); q.z -= Math.sin(t * Math.PI) * 5 * Math.cos(i / N * Math.PI); q.y -= Math.sin(t * Math.PI) * 5; o[`c${i}_${k}`] = [q.x, q.y, q.z]; }); if (i) for (let k = 0; k < 4; k++) faces.push(`c${i - 1}_${k} c${i}_${k} c${i}_${k + 1} c${i - 1}_${k + 1} ${sinal([0, 0.06, i % 2 ? 0.04 : 0.02, 0.04][k])} @${k === 0 ? '.013' : k === 2 && i % 2 === 0 ? '.011' : '.012'}`); }
    cor(OURO(0.52)); estado.corta = tintas(0.12); meia('colar', 'gomos', o, faces, PEI, [0, 1, 0.1], 0.03, { avesso: OURO(0.3) });
    const orla = (c, k, l, g) => { const P = []; for (let i = 0; i <= 2 * N; i++) { const j = i <= N ? i : 2 * N - i, a = ci.getPointAt(j / N), b = co.getPointAt(j / N), q = a.lerp(b, k); q.y -= Math.sin(k * Math.PI) * 5; q.z -= Math.sin(k * Math.PI) * 5 * Math.cos(j / N * Math.PI); if (i === 0 || i === N) q.x = 0; P.push([i <= N ? q.x : -q.x, q.y, q.z]); } P.pop(); fita('colar', 'orla', P, l, g, PEI, { n: V(0, 0.9, 0.35), fecha: true, par: false }); };
    cor(OURO(0.58)); estado.corta = MET; orla(co, 0.965, 5.5, 5); orla(co, 0.225, 3.6, 3.6); orla(ci, 0.02, 3, 3.4);
    joia('colar', [0, 378, 1200], X, V(0, 0.88, -0.48), [9.5, 17, 11], 'Spine2', { forma: 'amendoa', aro: 4.5, alto: 5, par: false }); }

  // ---------- braços ----------
  const BR = [[392, 176, 1342, 34, 50], [440, 184, 1347, 40, 58], [480, 193, 1353, 42, 60], [520, 209, 1358, 42, 56], [552, 229, 1366, 42, 48], [582, 238, 1360, 45, 48], [620, 244, 1346, 48, 48], [660, 260, 1332, 37, 42], [695, 272, 1316, 28, 34], [738, 277, 1303, 28, 34]], bra = volta(BR), DEL = [[318, 164, 1340, 14, 24], [329, 172, 1340, 36, 50], [360, 178, 1342, 46, 66], [400, 180, 1343, 48, 72], [430, 182, 1343, 42, 62], [456, 186, 1343, 24, 36]], del = volta(DEL), DZ = [18, 58, 96, 134, 172, 212, 256, 300, 338];
  const PB = (p) => { const y = deY(p), k = sm(y, 524, 588), h = 1 - sm(y, 325, 400), s = ladoDe(p); return pesos([[s + 'Arm', (1 - k) * (1 - 0.4 * h)], [s + 'ForeArm', k], [s + 'Shoulder', 0.4 * h]]); }, AM = (p) => { const k = sm(deY(p), 700, 742), s = ladoDe(p); return pesos([[s + 'ForeArm', 1 - k], [s + 'Hand', k]]); };
  cor(PELE(0.46)); estado.corta = tintas(0.34); loft('braco', 'braco', [[392, 1], [430, [1.02, 1, 0.96, 0.98, 1.02, 1.04, 0.96, 0.98, 1.02]], [458, [1.12, 1.03, 0.93, 1.03, 1.12, 1.08, 0.94, 0.98, 1.08]], [492, [1.17, 1.05, 0.92, 1.05, 1.15, 1.1, 0.94, 1, 1.12]], [524, [1.08, 1.02, 0.95, 1.01, 1.07, 1.05, 0.94, 0.96, 1.04]], [548, [0.98, 1.04, 1.06, 1.02, 1.14, 1.08, 0.95, 0.92, 0.94]], [574, [0.98, 1.1, 1.12, 1.04, 1.1, 1.02, 0.98, 0.95, 0.94]], [600, [1, 1.08, 1.1, 1.03, 1, 1, 1.02, 1.02, 0.98]]].map(([y, k]) => anel(bra, y, y > 440 && y < 560 ? [4, 0, -4, -2, 5, 3, -2, 0, 4] : null, k, PB)));
  cor(PELE(0.54)); loft('braco', 'ombro', [[318, 1], [330, 1], [362, 1], [402, 1], [430, 1], [446, 0.72]].map(([y, k], i) => anel(del, y, i === 3 ? [6, -2, -6, -2, 6, 4, 0, -2, 4] : i === 4 ? [-8, 2, 12, 2, -8, -4, 0, 0, -6] : i === 2 ? [4, -2, -6, -2, 4, 0, 0, 2, 4] : i === 5 ? [-8, 0, 8, 0, -8, -6, -4, -4, -6] : null, k, PB)));
  cor(PELE(0.46)); loft('antebraco', 'antebraco', [[574, 1], [600, [1, 1.08, 1.1, 1.03, 1, 1, 1.02, 1.02, 0.98]], [628, [1, 1.06, 1.08, 1.02, 0.98, 1, 1.05, 1.04, 0.98]], [662, 1], [695, 0.98], [736, 0.96]].map(([y, k]) => anel(bra, y, null, k, y > 690 ? AM : 'ForeArm')));

  // ---------- pernas ----------
  const COX = [[690, 74, 1300, 50, 74], [760, 90, 1298, 60, 74], [820, 101, 1292, 61, 71], [872, 107, 1289, 58, 66], [912, 113, 1290, 50, 58], [945, 122, 1290, 43, 53], [976, 131, 1292, 35, 48], [1004, 133, 1302, 34, 47]], cox = volta(COX, 4);
  const PC = (p) => { const y = deY(p), k = sm(y, 944, 1012), h = 1 - sm(y, 700, 780), s = ladoDe(p); return pesos([[s + 'UpLeg', (1 - k) * (1 - 0.55 * h)], [s + 'Leg', k], ['Hips', 0.55 * h * (1 - k)]]); };
  estado.corta = tintas(0.34); cor(PELE(0.45)); loft('coxa', 'coxa', [[690, 1], [760, 1], [812, [1.04, 1.02, 1, 1.02, 1.04, 1.04, 0.98, 0.96, 1]], [858, [1.08, 1.05, 1, 1.05, 1.08, 1.06, 0.98, 0.95, 1.04]], [902, [1.08, 1.06, 0.98, 1.02, 1.06, 1.04, 0.97, 0.97, 1.06]], [938, [1, 1.02, 0.98, 0.98, 1, 1, 0.98, 1, 1.02]], [972, 1], [1004, 1]].map(([y, k]) => anel(cox, y, y > 800 && y < 950 ? [5, 0, -6, 0, 5, 2, -4, 0, 4] : null, k, PC)));
  // joelheira em bloco, da própria pele
  const JOE = 'Leg:.55 UpLeg:.45'; cor(PELE(0.52)); par('canela', 'joelho', { a: [111, 932, 1244], b: [141, 924, 1250], c: [155, 938, 1252], d: [109, 948, 1233], e: [150, 952, 1236], f: [111, 988, 1229], g: [158, 984, 1239], h: [122, 1028, 1250], i: [156, 1022, 1258] }, ['a b c e d +.16', 'd e g f +.04', 'f g i h -.16', 'c g e +.02'], JOE, [0.25, 0, 1], 0.05);
  const CANT = [[956, 128, 1300, 30, 38], [984, 131, 1306, 37, 50], [1010, 133, 1320, 47, 58], [1036, 134, 1334, 56, 63], [1064, 136, 1343, 60, 65], [1100, 140, 1343, 53, 57], [1130, 147, 1342, 44, 50], [1170, 155, 1341, 38, 46], [1210, 161, 1343, 36, 44], [1250, 163, 1345, 35, 43], [1290, 164, 1348, 34, 42]], can = volta(CANT, 18);
  const PCA = (p) => { const k = sm(deY(p), 1232, 1292), h = 1 - sm(deY(p), 950, 1024), s = ladoDe(p); return pesos([[s + 'Leg', (1 - k) * (1 - 0.6 * h)], [s + 'Foot', k], [s + 'UpLeg', 0.6 * h]]); };
  estado.corta = tintas(0.34); cor(PELE(0.47)); loft('canela', 'canela', CANT.map(([y], i) => anel(can, y, i > 2 && i < 6 ? [6, 0, -6, 0, 6, 0, -6, 0, 4] : null, i > 2 && i < 6 ? [0.94, 0.98, 1.06, 1, 1.05, 1, 1.06, 1, 0.94] : 1, PCA)));

  // ---------- armadura do braço direito: ombreira em leque com a gema grande ----------
  estado.corta = MET;
  { const E = 1342, OMB = 'RightArm:.55 RightShoulder:.45', OMA = 'RightArm:.85 RightShoulder:.15';
    /** Peça simétrica em volta do plano do braço direito: [d, y, c], c = para a frente. */
    const dupla = (peca, tag, o, faces, w, frente, funda = 0.03, eixo = () => E, op = {}) => { const P = {}, meio = new Set(); for (const [n, [d, y, c, k]] of Object.entries(o)) { P[n] = Object.assign(dx([d, y, eixo(y) - c]), k ? { w: k } : {}); if (c) P[n + "'"] = Object.assign(dx([d, y, eixo(y) + c]), k ? { w: k } : {}); else meio.add(n); } const outro = (f) => f.split(' ').map((n) => (/^[+@-]/.test(n) || meio.has(n) ? n : n + "'")).join(' '); malha(peca, tag, P, faces.flatMap((f) => [f, outro(f)]), w, { par: false, frente, funda, raiz: true, ...op }); };
    // leque que se abre para o pescoço: moldura e cinco gomos de cada lado
    const G = [[0, [-156, 258, 0], [-184, 290, 0]], [1, [-150, 272, 42], [-186, 297, 36]], [2, [-140, 303, 74], [-186, 316, 64]], [3, [-134, 338, 90], [-184, 344, 80]], [4, [-133, 374, 94], [-184, 374, 85]], [5, [-141, 402, 88], [-186, 402, 82]], [6, [-162, 432, 76], [-192, 426, 72]]], o = {}, fa = [];
    for (const [i, f, d] of G) { const q = [0.17].map((t) => f.map((v, k) => lerp(v, d[k], t)))[0]; o['f' + i] = f; o['q' + i] = q; o['d' + i] = d; if (i) { fa.push(`f${i - 1} f${i} q${i} q${i - 1} +.1`, `q${i - 1} q${i} d${i} d${i - 1} ${sinal([0.02, -0.03, 0.05, 0, 0.04, -0.06][i - 1])}`); } }
    cor(OURO(0.5)); dupla('ombreira', 'leque', o, fa, OMB, [-0.4, 1, 0], 0.024, undefined, { avesso: OURO(0.24) });
    for (const s of [1, -1]) { const v = ([d, y, c]) => dx([d, y, E - c * s]); cor(COURO(0.2)); for (let i = 1; i < 6; i++) { const a = G[i][1].map((x, k) => lerp(x, G[i][2][k], 0.18)), b = G[i][2]; fita('ombreira', 'sulco', [v(a), v(b)], 1.3, 1.4, OMB, { n: V(0.75, 0.55, 0.5 * s), par: false }); }
      cor(OURO(0.58)); fita('ombreira', 'friso', G.map((g) => v(g[1])), 5, 5, OMB, { n: V(0.4, 0.5, 0.8 * s), par: false }); }
    // chapa-escudo do ombro
    cor(OURO(0.46)); dupla('ombreira', 'escudo', { a: [-190, 291, 0], b: [-186, 300, 50], c: [-181, 324, 84], d: [-180, 366, 97], e: [-187, 420, 88], f: [-228, 447, 58], g: [-268, 463, 0], h: [-216, 322, 0], i: [-214, 337, 32], j: [-228, 370, 46], k: [-249, 404, 33], l: [-256, 418, 0] }, ['a b i h +.14', 'b c i +.08', 'c d j i +.02', 'd e j -.02', 'e k j -.08', 'e f k -.12', 'f g l k -.06'], OMA, [-1, 0.3, 0], 0.03, undefined, { avesso: OURO(0.2) });
    for (const s of [1, -1]) { const v = ([d, y, c]) => dx([d, y, E - c * s]); cor(OURO(0.6)); fita('ombreira', 'friso', [[-187, 291, 0], [-183, 299, 52], [-178, 323, 87], [-177, 366, 100], [-185, 420, 91]].map(v), 5, 5.5, OMA, { n: V(-0.3, 0.2, 0.9 * s), par: false }); fita('ombreira', 'friso', [[-185, 419, 91], [-229, 448, 61], [-273, 465, 0]].map(v), 5, 5.5, OMA, { n: V(-0.6, 0.1, 0.8 * s), par: false }); }
    { const U = V(0, 0, 1), W = dx([-214, 330, E]).sub(dx([-250, 408, E])); joia('ombreira', [-232, 370, E], U, W, [30, 42, 26], OMA, { aro: 7, alto: 7, fundo: 14, par: false }); }
    // lamela de baixo e a faixa do bíceps
    cor(OURO(0.42)); dupla('ombreira', 'lamela', { a: [-186, 424, 80], b: [-206, 476, 74], c: [-272, 503, 0], d: [-254, 456, 0], e: [-230, 445, 52], f: [-240, 491, 46] }, ['a b f e +.02', 'e f c d -.05'], OMA, [-0.8, 0, 0.1], 0.03, undefined, { avesso: OURO(0.18) });
    for (const s of [1, -1]) { const v = ([d, y, c]) => dx([d, y, E - c * s]); cor(OURO(0.58)); fita('ombreira', 'friso', [[-187, 426, 83], [-207, 476, 77], [-241, 492, 49], [-276, 505, 0]].map(v), 4.6, 5, OMA, { n: V(-0.6, 0.1, 0.8 * s), par: false }); cor(COURO(0.2)); fita('ombreira', 'sulco', [v([-216, 444, 67]), v([-226, 479, 61])], 1.3, 1.6, OMA, { n: V(-0.5, 0, 0.9 * s), par: false }); }
    const ma = (g) => (u, y, k) => { const q = g(u, y, k); return [-q[0], q[1], q[2]]; }, brd = ma(bra), tilt = (u) => -15 * Math.sin(u * GRAU); // a faixa desce para dentro do braço
    const BF = [1.17, 1.06, 0.97, 1.07, 1.16, 1.12, 0.98, 1.02, 1.13], bf = (k) => BF.map((v) => v * k); cor(OURO(0.34)); loft('ombreira', 'faixa', [[-16, 1.0], [-15, 1.07], [15, 1.08], [16, 1.0]].map(([q, k]) => anel(brd, 480 + q, tilt, bf(k), 'RightArm')), so); cor(OURO(0.52)); for (const q of [-15, 15]) loft('ombreira', 'friso', [[-4, 1.03], [-3, 1.12], [3, 1.13], [4, 1.03]].map(([e, k]) => anel(brd, 480 + q + e, tilt, bf(k), 'RightArm')), so);

    // guarda-antebraço: folha comprida por fora, com a gema oval, e a lamela sobre a mão
    const ex = (y) => em([[500, 1356], [560, 1364], [620, 1346], [700, 1314], [800, 1300]], y)[0], AB = 'RightForeArm', PM = 'RightForeArm:.45 RightHand:.55';
    cor(OURO(0.48)); dupla('bracal', 'escudo', { t: [-289, 515, 0], a: [-246, 576, 64], b: [-245, 620, 66], c: [-273, 662, 58], d: [-279, 722, 54], e: [-304, 742, 40], f: [-331, 758, 0], g: [-306, 572, 0], h: [-298, 594, 26], i: [-301, 634, 28], j: [-320, 668, 0], k: [-326, 714, 0], n: [-268, 546, 34] }, ['t n g +.14', 'n a h g +.08', 'a b i h +.02', 'b c i -.04', 'c j i -.08', 'c d k j -.02', 'd e f k -.1'], AB, [-1, 0.1, 0], 0.03, ex, { avesso: OURO(0.2) });
    for (const s of [1, -1]) { const v = ([d, y, c]) => dx([d, y, ex(y) - c * s]); cor(OURO(0.6)); fita('bracal', 'friso', [[-292, 512, 0], [-267, 544, 37], [-243, 577, 67], [-242, 621, 69], [-271, 662, 61], [-277, 722, 57], [-305, 744, 42], [-334, 760, 0]].map(v), 4.8, 5, AB, { n: V(-0.4, 0.1, 0.9 * s), par: false }); }
    { const y0 = dx([-302, 582, ex(582)]), y1 = dx([-318, 656, ex(656)]); joia('bracal', y0.clone().lerp(y1, 0.5), V(0, 0, 1), y0.clone().sub(y1), [21, 38, 17], AB, { aro: 6, alto: 6, fundo: 12, par: false }); }
    cor(OURO(0.4)); dupla('bracal', 'lamela', { a: [-280, 720, 42], b: [-280, 780, 40], c: [-322, 807, 0], d: [-318, 742, 0], e: [-302, 732, 27], f: [-304, 795, 25] }, ['a b f e +.02', 'e f c d -.05'], PM, [-1, 0, 0], 0.02, ex, { avesso: OURO(0.2) }); for (const s of [1, -1]) { const v = ([d, y, c]) => dx([d, y, ex(y) - c * s]); cor(OURO(0.56)); fita('bracal', 'friso', [[-279, 724, 45], [-279, 782, 43], [-305, 797, 28], [-325, 809, 0]].map(v), 4, 4.4, PM, { n: V(-0.7, 0, 0.7 * s), par: false }); }
    const ti2 = (u) => -14 * Math.sin(u * GRAU); cor(OURO(0.4)); loft('bracal', 'faixa', [[-19, 1.02], [-17, 1.1], [17, 1.12], [19, 1.02]].map(([q, k]) => anel(brd, 612 + q, ti2, k, AB)), so); cor(OURO(0.54)); for (const q of [-17, 17]) loft('bracal', 'friso', [[-3.4, 1.06], [-2.6, 1.15], [2.6, 1.15], [3.4, 1.06]].map(([e, k]) => anel(brd, 612 + q + e, ti2, k, AB)), so);
    // pulseiras: larga na esquerda, mais estreita na direita
    const tp = (u) => 6 * Math.cos(u * GRAU) - 3 * Math.sin(u * GRAU), pul = (g, y, h, w, f = 1) => { cor(OURO(0.52)); loft('bracal', 'pulseira', [[-h, 1.05], [-h + 2, 1.24], [h - 2, 1.3], [h, 1.08]].map(([q, k]) => anel(g, y + q, tp, NOVE.map((_, i) => k * (f === 1 ? 1 : f[i])), w)), so); cor(OURO(0.62)); for (const q of [-h + 1, h - 1]) loft('bracal', 'friso', [[-3.4, 1.18], [-2.4, 1.33], [2.4, 1.33], [3.4, 1.18]].map(([e, k]) => anel(g, y + q + e, tp, NOVE.map((_, i) => k * (f === 1 ? 1 : f[i])), w)), so); };
    pul(bra, 717, 22, 'LeftForeArm:.75 LeftHand:.25'); pul(brd, 716, 17, 'RightForeArm:.75 RightHand:.25', [1, 0.9, 0.72, 0.72, 0.9, 1, 1, 1, 1]); }

  // ---------- faixas de múmia no antebraço esquerdo ----------
  { cor(COURO(0.34)); estado.corta = facetas(0.1); loft('faixas', 'forro', [578, 600, 628, 662, 694, 702].map((y, i) => anel(bra, y, null, i % 5 ? 1.05 : 1, (p) => (deY(p) < 590 ? PB(p) : AM(p)))), so);
    let i = 0; for (const [y, h, a, b] of [[584, 13, 7, 3], [603, 13, -5, 6], [622, 13, 8, -4], [641, 12.5, -6, -5], [659, 12, 7, 4], [676, 12, -4, 6], [692, 11, 6, -3]]) { const til = (u) => a * Math.sin(u * GRAU) + b * Math.cos(u * GRAU) + 1.2 * Math.sin(u * 0.09 + i), g = 1.05 + 0.025 * (i % 2); cor(COURO([0.56, 0.48, 0.6, 0.5, 0.54, 0.46, 0.58][i])); estado.corta = facetas(0.12); loft('faixas', 'faixa', [[-h, g - 0.03], [-h + 1.5, g + 0.035], [h - 2, g + 0.075], [h, g - 0.01]].map(([q, k]) => anel(bra, y + q, til, k, (p) => (deY(p) < 590 ? PB(p) : AM(p)))), so); i++; }
    estado.corta = MET; }

  // ---------- cinturão: faixa em V, fivela de losango com a gema, lâminas dos lados e o leque ----------
  const QUA = 'Hips';
  { const A = [[0, 652, 1194], [44, 637, 1197], [82, 617, 1216], [109, 601, 1258], [116, 594, 1300], [111, 590, 1346], [76, 590, 1388], [0, 590, 1402]], B = [[0, 712, 1190], [54, 690, 1193], [96, 666, 1214], [118, 646, 1258], [123, 640, 1300], [118, 640, 1348], [82, 640, 1394], [0, 640, 1410]], todo = (l) => [...l, ...l.slice(1, -1).reverse().map(([d, y, p]) => [-d, y, p])], dentro = (l, k) => l.map(([d, y, p]) => [d * k, y, 1300 + (p - 1300) * k]);
    cor(OURO(0.36)); loft('cinturao', 'faixa', [dentro(A, 0.9), A, B, dentro(B, 0.9)].map((l) => [todo(l).map(dx), QUA]), unico);
    cor(OURO(0.56)); fita('cinturao', 'friso', todo(A), 5.5, 6.5, QUA, { fecha: true, par: false }); fita('cinturao', 'friso', todo(B), 5.5, 6.5, QUA, { fecha: true, par: false });
    cor(OURO(0.58)); meia('cinturao', 'fivela', { t: [0, 610, 1190], a: [33, 667, 1185], v: [0, 741, 1183], i: [0, 636, 1174], j: [22, 667, 1173], k: [0, 712, 1171] }, ['t a j i +.1', 'a v k j -.1', 'i j k'], QUA, FRENTE, 0.045);
    joia('cinturao', [0, 674, 1174], X, Y, [18.5, 32, 13], QUA, { forma: 'amendoa', aro: 3, alto: 3, par: false });
    cor(OURO(0.54)); par('cinturao', 'lamina', { t: [33, 613, 1194], o: [57, 661, 1196], b: [29, 717, 1190], i: [37, 667, 1186], m: [44, 662, 1181], n: [27, 640, 1192] }, ['t o m +.1', 'o b m -.06', 'b i m -.12', 'i n t m +.02'], QUA, [0.2, 0, 1], 0.03);
    // leque de ripas sob a fivela
    const Q = [[77, 711, 1196], [67, 728, 1191], [56, 747, 1186], [43, 768, 1181], [25, 793, 1177]], R = [[56, 676, 1190], [47, 680, 1186], [38, 684, 1183], [28, 688, 1181], [17, 692, 1179]];
    for (let i = 1; i < 5; i++) { cor(OURO([0.46, 0.54, 0.44, 0.52][i - 1])); par('cinturao', 'ripa', { a: R[i - 1], b: Q[i - 1], c: Q[i], d: R[i] }, ['a b c d'], QUA, FRENTE, 0.02); } cor(OURO(0.52)); meia('cinturao', 'ripa', { a: [0, 700, 1174], b: R[4], c: Q[4], v: [0, 821, 1172] }, ['a b c v +.03'], QUA, FRENTE, 0.024);
    // chapa das costas
    cor(OURO(0.54)); meia('cinturao', 'costas', { a: [0, 643, 1424], b: [74, 641, 1414], c: [70, 680, 1424], v: [0, 720, 1440], m: [0, 666, 1442], n: [38, 662, 1436] }, ['a b n m +.1', 'b c n', 'n c v -.06', 'm n v -.02'], QUA, TRAS, 0.03); }

  // ---------- saiote: pala de pregas entre dois frisos e a saia de linho com barra de ouro ----------
  const SAI = (p) => { const y = deY(p), t = deP(p), d = deD(p), k = sm(y, 700, 800), a = sm(t, 1330, 1392), l = ladoDe(p); return pesos([['Hips', 1 - k + k * 0.1], [l + 'UpLeg', k * lerp(0.42, 0.24, a)], [l + 'Tasseta', k * 0.48 * (1 - a)], ['PanoT', k * 0.66 * a]]); void d; };
  { const pano = (peca, rows, op) => kit.placa(peca, op.tag, rows.map((l) => l.map((k) => dx(k).toArray())), { w: SAI, esp: 0.012, bisel: 0.003, borda: null, oca: true, meio: true, ...op });
    // pala: do cinto ao primeiro friso em ouro escuro, depois as pregas brancas
    const A = [[0, 636, 1412], [72, 640, 1402], [112, 640, 1372], [123, 642, 1330], [123, 645, 1292], [116, 652, 1254], [96, 664, 1218], [70, 676, 1202]], B = [[0, 652, 1418], [84, 664, 1407], [128, 690, 1378], [144, 706, 1336], [146, 707, 1294], [134, 698, 1252], [110, 684, 1222], [80, 671, 1206]], C = [[0, 676, 1422], [82, 690, 1414], [136, 722, 1384], [156, 746, 1340], [158, 749, 1296], [144, 738, 1250], [114, 718, 1218], [58, 692, 1200]];
    cor(OURO(0.36)); estado.corta = MET; pano('saiote', [A, B], { tag: 'pala' });
    const fino2 = (l, n) => { const c = new T.CatmullRomCurve3(l.map((q) => V(...q)), false, 'catmullrom', 0.3); return Array.from({ length: n + 1 }, (_, i) => c.getPointAt(i / n).toArray()); }, b2 = fino2(B, 14), c2 = fino2(C, 14); b2[0][0] = c2[0][0] = 0;
    cor(PANO(0.5)); estado.corta = tintas(0.08, 0.04); pano('saiote', [b2, c2.map(([d, y, p]) => [d * 1.0, y, p])], { tag: 'prega', forro: PANO(0.3) });
    cor(COURO(0.24)); for (let i = 1; i < 14; i++) { const n = V(b2[i][0], 0, 1300 - b2[i][2]).normalize(); fita('saiote', 'sulco', [b2[i], c2[i]], 1.1, 1.6, SAI, { n }); }
    cor(OURO(0.56)); estado.corta = MET; const vai = (l) => [...l.slice(1).reverse(), ...l.slice(0, 1), ...l.slice(1).map(([d, y, p]) => [-d, y, p])]; fita('saiote', 'friso', vai(B), 5.5, 6, SAI, { par: false }); fita('saiote', 'friso', vai(C), 5.5, 6, SAI, { par: false });
    // saia: da abertura da frente (coluna de fora da lista) até o meio das costas
    const w = [[0, 660, 1410], [60, 664, 1402], [104, 676, 1376], [120, 690, 1340], [122, 690, 1300], [114, 690, 1254], [94, 690, 1218], [72, 690, 1201], [54, 700, 1194]], h = [[0, 931, 1408], [92, 903, 1396], [150, 874, 1368], [174, 855, 1336], [180, 847, 1298], [170, 839, 1250], [136, 822, 1212], [97, 801, 1195], [52, 744, 1189]], fio = (k, inch = 0) => w.map((q, i) => { const m = q.map((v, j) => lerp(v, h[i][j], k)), b = Math.sin(k * Math.PI) * 9, r = Math.hypot(m[0], 1300 - m[2]) || 1, o = (i % 2 ? 3 : -3) * k + inch; return [m[0] + (m[0] / r) * (b + o) * (i ? 1 : 0), m[1], m[2] - ((1300 - m[2]) / r) * (b + o)]; });
    cor(PANO(0.52)); estado.corta = tintas(0.2, 0.09); pano('saiote', [fio(0), fio(0.3), fio(0.62), fio(0.99)], { tag: 'saia', forro: PANO(0.26, 0.2) });
    cor(OURO(0.52)); estado.corta = MET; { const b = fio(1, 4.5), a = b.map(([d, y, p], i) => { const u = fio(0.62, 4.5)[i], n = Math.hypot(u[0] - d, u[1] - y, u[2] - p), k = 19 / n; return [lerp(d, u[0], k), lerp(y, u[1], k), lerp(p, u[2], k)]; }); a[8] = [66, 742, 1189]; b[8] = [50, 746, 1187]; pano('saiote', [a, b], { tag: 'barra', esp: 0.018, bisel: 0.004, forro: OURO(0.3) }); }
    // panos de baixo, dos dois lados do ankh
    cor(PANO(0.44)); estado.corta = tintas(0.1); par('saiote', 'fundo', { a: [44, 735, 1196], b: [70, 762, 1200], c: [94, 806, 1204], d: [46, 866, 1197] }, ['a b d +.04', 'b c d -.04'], 'Hips:.35 UpLeg:.4 Tasseta:.25', FRENTE, 0.012); cor(OURO(0.5)); estado.corta = MET; fita('saiote', 'friso', [[95, 803, 1200], [72, 834, 1197], [45, 869, 1193]], 7, 4, 'Hips:.35 UpLeg:.4 Tasseta:.25', { n: Z }); }

  // ---------- pano central com o ankh ----------
  { const PF = (p) => { const y = deY(p), a = sm(y, 730, 790), b = sm(y, 880, 960); return pesos([['Hips', 1 - a], ['PanoF', a * (1 - b)], ['BarraF', a * b]]); }, pf = (y, d = 0) => em([[720, 1192], [820, 1187], [905, 1185], [1000, 1183], [1112, 1184]], y)[0] + Math.abs(d) * 0.07;
    const G = (o, e = 0) => Object.fromEntries(Object.entries(o).map(([n, [d, y, k = 0]]) => [n, [d, y, pf(y, d) - e - k]]));
    cor(PANO(0.55)); estado.corta = tintas(0.06, 0.04); meia('tabardo', 'pano', G({ a: [0, 724], b: [50, 724], c: [0, 830], d: [50, 820], e: [0, 905], f: [50, 905], g: [53, 942], h: [70, 990], i: [0, 990], j: [28, 1056], k: [0, 1062], m: [22, 780] }), ['a b m +.02', 'b d m -.02', 'd c m +.03', 'c a m -.03', 'c d f e +.01', 'e f g i -.03', 'g h i +.02', 'h j k i -.02'], PF, FRENTE, 0.014, { avesso: PANO(0.3) });
    cor(OURO(0.52)); estado.corta = MET; par('tabardo', 'moldura', G({ a: [40, 742], b: [52, 742], c: [52, 905], d: [40, 905], e: [53, 942], f: [70, 990], g: [50, 985], h: [31, 928], i: [28, 1056], j: [23, 1024], m: [47, 940, 3], n: [60, 987, 3] }, 4), ['a b c d +.02', 'd c m h +.08', 'c e m -.02', 'h m n g +.1', 'm e f n -.04', 'g n i j +.04', 'n f i -.1'], PF, FRENTE, 0.02); par('tabardo', 'verso', G({ c: [53, 880], d: [40, 880], e: [53, 942], f: [70, 990], g: [50, 985], h: [32, 928], i: [28, 1056], j: [23, 1024] }, -7), ['d c e h', 'h e f g', 'g f i j'], PF, TRAS, 0.004);
    cor(OURO(0.56)); meia('tabardo', 'ankh', G({ T: [0, 906], a: [13, 916], b: [20, 936], c: [15, 954], d: [9, 966], e: [22, 973], f: [31, 963], g: [36.5, 966], h: [33.5, 981], i: [36.5, 997], j: [31, 999], k: [22, 989], l: [9, 992], n: [10, 1042], o: [16, 1062], q: [28, 1080], tip: [0, 1113], c1: [0, 938, 6], c2: [0, 966, 6], c3: [0, 981, 7], c4: [0, 994, 6], c5: [0, 1050, 5], c6: [0, 1080, 6], r: [30, 981, 4] }, 8), ['T a c1 +.12', 'a b c1 +.02', 'b c c1 -.06', 'c d c2 c1 -.08', 'd e r c3 c2 +.08', 'e f g h r +.02', 'r h i j k -.08', 'c3 r k l c4 -.1', 'c4 l n c5 -.02', 'n o c5 -.02', 'o q c6 c5 +.04', 'q tip c6 -.1'], PF, FRENTE, 0.012);
    joia('tabardo', [0, 939, pf(939) - 13], X, Y, [9.5, 20, 6], PF, { forma: 'losango', aro: 2.5, alto: 2.5, fundo: 3, par: false }); }

  // ---------- caneleiras e tornozeleiras ----------
  { const C = (u, y, k = 1) => can(u, y, k), CAN = 'Leg', dg = V(0.3, 0, 1).normalize();
    cor(OURO(0.4)); loft('grevas', 'correia', [[-23, 1.0], [-21, 1.1], [21, 1.13], [23, 1.02]].map(([q, k]) => anel(can, 1122 + q, (u) => -4 * Math.cos(u * GRAU), k, CAN))); cor(OURO(0.54)); for (const q of [-20, 20]) loft('grevas', 'friso', [[-3.4, 1.05], [-2.6, 1.15], [2.6, 1.16], [3.4, 1.05]].map(([e, k]) => anel(can, 1122 + q + e, (u) => -4 * Math.cos(u * GRAU), k, CAN)));
    quadro('grevas', [[152, 1055, 1276], [192, 1106, 1288], [184, 1158, 1291], [148, 1160, 1290], [117, 1116, 1286]], CAN, { larg: 9, esp: 10, alto: 3, fundo: 3, dobra: 1, campo: OURO, tom: 0.4, tomO: 0.58, miolo: [146, 1110, 1343] });
    joia('grevas', [160, 1113, 1280], V(1, 0, -0.28), V(-0.05, 1, 0.08), [20, 34, 11], CAN, { forma: 'losango', aro: 0, alto: 4, fundo: 9 });
    cor(OURO(0.5)); par('grevas', 'tira', { a: [149, 1156, 1290], b: [184, 1156, 1293], c: [180, 1190, 1295], d: [188, 1228, 1296], e: [146, 1228, 1294], f: [153, 1190, 1291], m: [166, 1192, 1284] }, ['a b m +.06', 'b c d m -.08', 'd e m -.04', 'e f a m +.06'], 'Leg', [0.3, 0, 1], 0.03);
    const TO = [[1210, 163, 1343, 43, 51], [1250, 166, 1345, 46, 53], [1306, 170, 1347, 50, 59]], tor = volta(TO, 24), PT = 'Leg:.65 Foot:.35', ab = (u) => 5 * Math.cos(u * GRAU) - 4 * Math.sin(u * GRAU);
    cor(OURO(0.5)); loft('grevas', 'tornozeleira', [[1234, 0.88], [1236, 0.98], [1256, 1.02], [1293, 1.1], [1295, 0.92]].map(([y, k]) => anel(tor, y, ab, k, PT))); cor(OURO(0.62)); for (const [y, f] of [[1239, 0.96], [1291, 1.05]]) loft('grevas', 'friso', [[-4.5, 1.0], [-3, 1.1], [3, 1.11], [4.5, 1.0]].map(([e, k]) => anel(tor, y + e, ab, k * f, PT)));
    void C; void dg; }

  // ---------- pés: desenhados na pose T, apontados para a frente (u para fora, v para a ponta, h do chão), em pixels ----------
  estado.folha = null; estado.corta = tintas(0.18); const Fo = onde('Foot'); Fo.x -= CX; const pe = (u, h, v) => V(Fo.x + px(u), px(h), Fo.z + px(v));
  const sola = (v, a, h, w, u0 = 0) => [[[-1, 0], [-1, 0.42], [-0.62, 0.86], [0, 1], [0.62, 0.86], [1, 0.42], [1, 0]].map(([x, y]) => pe(u0 + x * a, y * h, v)), w], MEIO = 'Foot:.5 ToeBase:.5';
  cor(PELE(0.46)); loft('pe', 'pe', [sola(-58, 22, 40, 'Foot'), sola(-46, 32, 72, 'Foot'), sola(-18, 37, 108, 'Foot'), sola(18, 40, 112, 'Foot'), sola(52, 47, 88, 'Foot', 1), sola(84, 55, 68, MEIO, 3), sola(108, 57, 54, 'ToeBase', 4), sola(122, 52, 40, 'ToeBase', 4)]);
  loft('pe', 'tornozelo', [[126, 33, 'Leg:.65 Foot:.35'], [104, 35, 'Foot:.6 Leg:.4'], [70, 36, 'Foot']].map(([h, r, w]) => [OITO(0.5).map(([a, b]) => pe(a * r, h, b * r * 1.18)), w]));
  cor(PELE(0.52)); leque('pe', 'peito', [[-24, 100, 22], [24, 102, 22], [34, 84, 60], [22, 66, 98], [-20, 66, 98], [-32, 80, 60]].map(([u, h, v]) => pe(u, h, v)), pe(-2, 92, 58), [0.1, -0.02, -0.08, 0.06, 0.04, 0.12], MEIO, [0, 1, 0.4], 0.03, {}, (p, t, o, f, w, fr2, fu, op) => malha(p, t, o, f, w, { frente: fr2, funda: fu, ...op }));
  for (const [u0, v0, u1, v1, r, k] of [[-41, 92, -47, 146, 14.5, 1], [-13, 98, -15, 162, 15.5, 1.05], [17, 96, 20, 158, 15, 1.02], [45, 88, 53, 142, 13.5, 0.95]]) {
    const at = (t, x = 0) => [lerp(u0, u1, t) + x, lerp(v0, v1, t)], sec = (t, a, h0, h1, w) => { const [u, v] = at(t); return [[[-1, 0], [-0.95, 0.6], [-0.5, 0.97], [0.5, 0.97], [0.95, 0.6], [1, 0]].map(([x, y]) => pe(u + x * a, lerp(h0, h1, y), v)), w]; };
    cor(PELE(0.5)); estado.corta = tintas(0.2); loft('pe', 'dedo', [sec(-0.3, r * 0.8, 20, 58, MEIO), sec(0.1, r, 4, 60, 'ToeBase'), sec(0.52, r * 1.06, 0, 55 * k, 'ToeBase'), sec(0.86, r, 0, 40 * k, 'ToeBase'), sec(1.02, r * 0.78, 4, 28 * k, 'ToeBase')]);
    cor(COURO(0.76)); estado.corta = facetas(0.2); loft('pe', 'garra', [sec(0.84, r * 0.52, 14, 36 * k, 'ToeBase'), sec(1.04, r * 0.55, 9, 35 * k, 'ToeBase'), sec(1.3, r * 0.42, 3, 27 * k, 'ToeBase'), sec(1.55, r * 0.24, -1, 13, 'ToeBase'), sec(1.76, 0.5, -3, -1.5, 'ToeBase')]); }

  // ---------- mãos: palma, dorso em facetas e dedos com garras; `abre` leva cada ponto para a mão aberta da pose T ----------
  const fechada = matrizesPunho({ J, onde, MAO, CX, troca }), maos = criarPose(fechada), H = onde('Hand'); H.x -= CX; estado.folha = maos.abre;
  const m3 = (a, b, c) => V(H.x + px(a), H.y + px(b), H.z + px(c)), aro = (a, l, w = 'Hand', k = 1) => [l.map(([c, b]) => m3(a, b * k, c * k)), w];
  estado.corta = tintas(0.18); cor(PELE(0.42)); const palma = [[36, 12], [31, 24], [-30, 24], [-37, 12], [-36, -8], [-25, -17], [25, -17], [36, -8]]; loft('mao', 'mao', [aro(-14, palma, 'Hand:.5 ForeArm:.5', 0.78), aro(8, palma, 'Hand', 0.94), aro(50, palma), aro(64, palma, 'Hand', 0.88)]);
  cor(PELE(0.52)); malha('mao', 'dorso', pts({ a: m3(-4, 20, -20), b: m3(-4, 20, 20), c: m3(26, 27, 33), d: m3(60, 25, 40), e: m3(64, 25, -39), f: m3(26, 27, -32), m: m3(24, 32, 2), n: m3(58, 32, 2) }), ['a b c m +.08', 'c d n m +.02', 'd e n -.06', 'e f m n -.08', 'f a m -.02'], 'Hand', { frente: [0, 1, 0], funda: 0.02 });
  MAO.dedos.forEach(([n, k, t], i) => { const c = k * PASSO, no = ([a, b]) => [DEDO[0][0] + (a - DEDO[0][0]) * t, DEDO[0][1] + (b - DEDO[0][1]) * t]; for (let f = 0; f < 3; f++) {
    const A = no(DEDO[f]), B = no(DEDO[f + 1]), dir = [B[0] - A[0], B[1] - A[1]], q = Math.hypot(...dir), u = [dir[0] / q, dir[1] / q], nf = [-u[1], u[0]], e = [11, 10, 9][f], r = [9.6, 9, 8.2][f], at = (s, h, z) => m3(A[0] + u[0] * s + nf[0] * h, A[1] + u[1] * s + nf[1] * h, c + z), sec = (s, g, gz = g) => [[-0.55, -1], [0.3, -1], [1, -0.55], [1, 0.55], [0.3, 1], [-0.55, 1]].map(([h, z]) => at(s, h * e * g, z * r * gz)), w = `Hand${n}${f + 1}`;
    estado.corta = tintas(0.18); cor(PELE([0.46, 0.5, 0.46][f] + (i % 2) * 0.03)); loft('mao', 'dedo', [[sec(f ? -5 : -9, 0.72), w], [sec(f ? -2 : -4, 1.05), w], [sec(q - 5, 0.94), w], [sec(q + (f === 2 ? 0 : 1), 0.74), w]]);
    if (f === 2) { cor(COURO(0.7)); estado.corta = facetas(0.2); const g = (s, h, x, y) => [[[-0.6, -0.8], [0.5, -0.9], [1, 0], [0.5, 0.9], [-0.6, 0.8]].map(([a, b]) => at(s, h + a * x, b * y)), w]; loft('mao', 'garra', [g(q - 8, 2, 6, 6), g(q + 3, 2.5, 6, 5.6), g(q + 14, 0, 4.4, 4), g(q + 26, -5, 0.5, 0.5)]); } } });
  { const P = MAO.polegar.map((q) => q.map((v) => v * ESC)); for (let f = 0; f < 3; f++) { const a = m3(...P[f]), b = m3(...P[f + 1]), d = b.clone().sub(a), q = d.length(); d.normalize(); const U = Z.clone().addScaledVector(d, -d.z).normalize(), W = d.clone().cross(U), r = [13, 12, 10][f], sec = (s, g, desce = 0) => OITO(0.5).map(([x, y]) => a.clone().addScaledVector(d, s).addScaledVector(U, px(x * r * g)).addScaledVector(W, px(y * r * g + desce))), w = f ? `HandThumb${f + 1}` : 'Hand:.3 HandThumb1:.7'; estado.corta = tintas(0.18); cor(PELE(0.44 + f * 0.03)); loft('mao', 'polegar', [[sec(-px(4), 0.75), w], [sec(0, 1), w], [sec(q - px(2), 0.96), w], [sec(q + px(2), 0.72), w]]); if (f === 2) { cor(COURO(0.7)); estado.corta = facetas(0.2); loft('mao', 'garra', [[sec(q - px(8), 0.62), w], [sec(q + px(5), 0.6), w], [sec(q + px(17), 0.42, 2), w], [sec(q + px(29), 0.05, 6), w]]); } } }
  estado.folha = null;

  // ---------- bastão-lança, na pose T: atravessado no punho esquerdo, com a lâmina para a frente. (a para o lado, h de grossura, s ao longo da haste, em px a partir da mão) ----------
  const antesL = tris.length, HL = H.clone().add(PEGA), hz = (a, h, s) => HL.clone().add(V(px(a), px(h), px(s))), LW = 'Lanca', roda = (s, r, n = 8, g = 0) => [Array.from({ length: n }, (_, i) => { const t = (i + g) / n * Math.PI * 2; return hz(Math.cos(t) * r, Math.sin(t) * r, s); }), LW], { gema: GE, cruz: CR } = BASTAO;
  estado.corta = facetas(0.12); cor(COURO(0.42)); loft('lanca', 'haste', [roda(CR + 40, 10.5, 6), roda(-560, 11, 6), roda(-330, 11.4, 6), roda(-100, 11.6, 6), roda(GE - 122, 11.6, 6)], so);
  estado.corta = MET; cor(OURO(0.56)); for (const l of [[[CR + 28, 12], [CR + 31, 17], [CR + 42, 17], [CR + 45, 12]], [[GE - 138, 12], [GE - 135, 16.5], [GE - 124, 16.5], [GE - 121, 13]]]) loft('lanca', 'anel', l.map(([s, r]) => roda(s, r)), so);
  { let r = 12.4; cor(PRATA(0.34)); for (let i = 0; i < 4; i++) { const s = GE - 121 + i * 15.5; loft('lanca', 'virola', [roda(s, r - 1.6), roda(s + 2, r + 0.8), roda(s + 13, r + 2), roda(s + 16, r)], so); r += 1.4; } }
  // ankh do pé: laço, braços e o pescoço
  { const FO = [[0, 7], [-20, 19], [-40, 28], [-60, 24], [-75, 9]], DE = [[-15, 3], [-32, 14], [-46, 16], [-57, 11], [-62, 3]], volta2 = (l) => [...l, ...l.slice().reverse().map(([s, a]) => [s, -a])], fo = volta2(FO), de = volta2(DE); cor(OURO(0.54));
    moldura('lanca', 'laco', fo.map(([s, a], i) => { const [s2, a2] = de[i], m = [(s + s2) / 2, (a + a2) / 2]; return [hz(a, 0, CR + s), hz(m[1], 8, CR + m[0]), hz(a2, 0, CR + s2), hz(m[1], -8, CR + m[0])]; }), LW, so);
    for (const x of [1, -1]) loft('lanca', 'braco', [[2, 6, 8], [14, 6, 8], [34, 10, 7.5], [47, 15, 6]].map(([a, l, h]) => [[[1, 0], [0.5, 1], [-0.5, 1], [-1, 0], [-0.5, -1], [0.5, -1]].map(([y, z]) => hz(x * a, z * h, CR + 1 + y * l)), LW]), so); loft('lanca', 'pescoco', [roda(CR - 12, 7, 6), roda(CR, 10, 6), roda(CR + 32, 9, 6)], so); }
  // disco oval com gomos roxos e a gema dos dois lados
  { const ov = (k, h) => [FORMA.oval.map(([x, y]) => hz(x * 38 * k, h, GE + y * 56 * k)), LW]; cor(OURO(0.46)); loft('lanca', 'disco', [ov(0.94, -6), ov(1, -3.5), ov(1, 3.5), ov(0.94, 6)], so);
    for (const f of [1, -1]) { cor(OURO(0.58)); moldura('lanca', 'aro', FORMA.oval.map(([x, y]) => [[1.02, 2], [1, 9], [0.88, 9], [0.86, 2]].map(([k, h]) => hz(x * 38 * k, f * h, GE + y * 56 * k))), LW, so); const n = 18; for (let i = 0; i < n; i++) { const a = (i + 0.12) / n * 6.2832, b = (i + 0.88) / n * 6.2832, q = (t, k) => hz(Math.sin(t) * 38 * k, f * 6.6, GE + Math.cos(t) * 56 * k), z = (t, k) => q(t, k).setY(HL.y + px(f * 4)); cor(PANOC(0.52 + 0.08 * (i % 2))); malha('lanca', 'gomo', { a: q(a, 0.87), b: q(b, 0.87), c: q(b, 0.62), d: q(a, 0.62) }, ['a b c d'], LW, { par: false, frente: [0, f, 0], funda: px(3) }); void z; }
      joia('lanca', hz(0, f * 6, GE), V(f, 0, 0).multiplyScalar(-1), Z, [20, 33, 14], LW, { aro: 4, alto: 4, fundo: 3, par: false }); } 
    // cauda roxa que entra entre as lâminas
    cor(OURO(0.54)); loft('lanca', 'cauda', [[46, 13], [70, 13], [92, 12.4], [96, 11]].map(([s, a]) => [[[1, 0], [0.8, 1], [-0.8, 1], [-1, 0], [-0.8, -1], [0.8, -1]].map(([x, h]) => hz(x * a, h * 6.5, GE + s)), LW]), so); for (const f of [1, -1]) { cor(PANOC(0.5)); for (const [s0, s1] of [[52, 64], [67, 79], [82, 91]]) malha('lanca', 'gomo', { a: hz(-9.5, f * 8, GE + s0), b: hz(9.5, f * 8, GE + s0), c: hz(9.5, f * 8, GE + s1), d: hz(-9.5, f * 8, GE + s1) }, ['a b c d'], LW, { par: false, frente: [0, f, 0], funda: px(3) }); } }
  // lâminas: duas de fora, em foice, e duas de dentro que se fecham na ponta. Cada corte: [borda de fora, crista, borda de dentro, grossura], em [a, s]
  { const lamina = (x, l, t) => { cor(OURO(t)); loft('lanca', 'lamina', l.map(([f, c, d, h]) => [[hz(x * f[0], 0, GE + f[1]), hz(x * c[0], h, GE + c[1]), hz(x * d[0], 0, GE + d[1]), hz(x * c[0], -h, GE + c[1])], LW]), so); };
    for (const x of [1, -1]) {
      lamina(x, [[[62, -138], [61, -136], [60, -136], 0.4], [[53, -119], [44, -116], [32, -114], 5], [[52, -81], [44, -77], [34, -72], 7], [[63, -45], [50, -40], [36, -33], 8.5], [[92, -11], [72, -6], [41, -5], 9.5], [[95, 21], [80, 25], [57, 19], 9], [[85, 66], [77, 62], [66, 66], 6], [[64, 105], [63, 104], [62, 104], 0.4]], 0.5);
      lamina(x, [[[55, 32], [54, 33], [53, 34], 0.4], [[56, 48], [46, 48], [30, 46], 6], [[53, 88], [36, 88], [14, 84], 8.5], [[36, 142], [25, 138], [12.5, 130], 7.5], [[11, 197], [10.5, 195], [10, 193], 0.4]], 0.56); }
    // cubo que prende as lâminas de fora no disco
    cor(OURO(0.42)); for (const x of [1, -1]) loft('lanca', 'encaixe', [[30, 14, 5], [44, 16, 5], [58, 12, 4]].map(([a, l, h]) => [[[1, 0], [0.6, 1], [-0.6, 1], [-1, 0], [-0.6, -1], [0.6, -1]].map(([s, z]) => hz(x * a, z * h, GE - 8 + s * l)), LW]), so); }
  const bastao = tris.splice(antesL); estado.corta = null; estado.mix = null;

  // o traço usa os blocos inteiros, antes de sumirem as faces escondidas, na pose em que foram desenhados
  const SLOT = /^(nemes|colar|ombreira|bracal|faixas|cinturao|saiote|tabardo|grevas|lanca)$/, semLado = (p) => p.replace(/[ED]$/, ''); for (const t of tris) if (SLOT.test(semLado(t.peca))) t.peca = semLado(t.peca);
  const equipamento = [...tris.filter((t) => SLOT.test(t.peca)), ...bastao], dele = tris.filter((t) => !SLOT.test(t.peca)); tris.length = 0; tris.push(...dele);
  const inteiros = [...tris, ...equipamento].map((t) => Object.assign([...t], { vol: t.vol, zona: t.zona, peca: t.peca, tag: t.tag, lado: t.reduce((s, v) => s + v.p.x, 0) })), naFolha = criarPose(new Map([...M].map(([j, m]) => [j, fechada.has(j) ? m.clone().multiply(fechada.get(j)) : m])));
  naFolha.marca(inteiros); const mem = (t) => (/^(mao|antebraco|bracal|faixas)/.test(t.peca) ? 'm' + (t.lado > 0 ? 'E' : 'D') : /^lanca/.test(t.peca) ? 'l' : ''), ombro = (t) => /^(braco|ombreira)/.test(t.peca), FINO = /friso|dedo|garra|aro|gema|orla|barra|faixa|ripa|biceps|triceps|lateral|supinador|flexor|gomo|costela|obliquo|quadriceps|femoral|adutor|gemeo|peito|dente|olho|virola|anel|laco|cotovelo|trapezio|omoplata|dorsal|lombar|esterno/;
  const dobra = /^(coxa|canela|braco|antebraco)$/; // joelho e cotovelo: um membro só, sem risco na emenda
  const tracos = tracar(inteiros.filter((t) => !/^(sulco|olho|dente|lingua|boca|miolo|tendao|ponte|tiara|gomo_|peito_)$/.test(t.tag)), { junto: (a, b) => (mem(a) === mem(b) || ombro(a) || ombro(b)) && !(dobra.test(a.tag) && dobra.test(b.tag)), slot: (t) => (SLOT.test(t.peca) ? t.peca : null), largura: (a, b) => (a.peca === 'cabeca' ? 0.45 : a.peca === 'lanca' ? 0.5 : FINO.test(a.tag) || FINO.test(b.tag) ? 0.5 : 0.85), abreDir: naFolha.abreDir });
  esconder(tris);
  const n0 = tris.length; tris.push(...equipamento); maos.marca(tris, (t) => /^mao/.test(t.peca)); facetar(tris, 12); sombrear(tris.filter((t) => t.peca !== 'lanca')); sombrear(tris.filter((t) => t.peca === 'lanca')); for (const t of tris) t.forEach((v) => { v.ao ??= 1; }); pincelar(tris, naFolha);
  for (const t of tris) if (t[0].f) t.forEach((v) => { v.nt = maos.abreDir(t.nf, v.w); });
  return { corpo: tris.slice(0, n0), equipamento: tris.slice(n0), tracos };
}
