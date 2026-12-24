// Skin LAMINAR LORD DEMÔNIO DAS FLORES: armadura marfim com frisos de laca carmesim, elmo de oni com chifres, lótus acesa no peito, panos vermelhos com barra de ouro e uma katana só, na mão direita.
// Traçado sobre a folha de quatro vistas. Coordenadas em pixels da folha: [d, y, p]. d = distância até o eixo do corpo (frente), y = altura, p = x no perfil esquerdo (menor = mais à frente).
// Tudo é desenhado no lado esquerdo e espelhado, menos a katana.
import * as T from 'three';
import { ACESO, COURO, OURO, OUROF, PANOC, PLACA, PRATA, criarArmadura, fino } from './kit-armadura.mjs';
import { V, ajustarMaos, criarKit, criarPose, esconder, facetar, matrizesPunho, pincelar, sombrear, tracar } from './kit-blocos.mjs';
const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1), LACA = OURO; // nesta armadura a cor do "ouro do corpo" é a laca carmesim

const ESC = 350, PERFIL = 245, CHAO = 1040, CX = 0.01; // px por metro, z = 0 no perfil, solas
const fy = (y) => (CHAO - y) / ESC, pz = (p) => (PERFIL - p) / ESC, dx = ([d, y, p]) => V(d / ESC, fy(y), pz(p)), sm = T.MathUtils.smoothstep, lerp = T.MathUtils.lerp;

// ---------- esqueleto: juntas na pose da folha ----------
const JUNTAS = {
  Hips: [0, 560, 240], Spine: [0, 515, 243], Spine1: [0, 455, 247], Spine2: [0, 395, 250], Neck: [0, 268, 254], Head: [0, 232, 244], HeadTop_End: [0, 132, 226],
  Shoulder: [36, 288, 258], Arm: [106, 322, 266], ForeArm: [146, 446, 283], Hand: [173, 564, 228],
  UpLeg: [60, 590, 240], Leg: [90, 776, 244], Foot: [108, 982, 281],
};
const S = Object.fromEntries(Object.entries(JUNTAS).map(([n, p]) => [n, dx(p)])), GRAU = Math.PI / 180;
const deBase = (x, y) => { const X1 = x.clone().normalize(), Y1 = y.clone().addScaledVector(X1, -y.dot(X1)).normalize(); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(X1, Y1, X1.clone().cross(Y1))); };
/** Giro que leva o eixo do braço (+x na pose T) para `d`, com as costas da mão viradas para fora e `giro` graus para a frente. */
const giroBraco = (d, giro) => deBase(d, V(Math.cos(giro * GRAU), 0, Math.sin(giro * GRAU)));
const giroPerna = (d, giro) => { const y = d.clone().normalize().negate(), z = V(Math.sin(giro * GRAU), 0, Math.cos(giro * GRAU)); z.addScaledVector(y, -z.dot(y)).normalize(); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(y.clone().cross(z), y, z)); };
const entre = (a, b) => S[b].clone().sub(S[a]);
/** Rotação de cada osso do lado esquerdo na pose da folha, em relação à pose T. */
const GIRO = {
  Arm: giroBraco(entre('Arm', 'ForeArm'), -6), ForeArm: giroBraco(entre('ForeArm', 'Hand'), 6), Hand: giroBraco(V(-0.02, -1, 0.02), 10),
  UpLeg: giroPerna(entre('UpLeg', 'Leg'), 8), Leg: giroPerna(entre('Leg', 'Foot'), 14), Foot: giroPerna(V(0, -1, 0), 24),
};
const L = { braco: entre('Arm', 'ForeArm').length(), ante: entre('ForeArm', 'Hand').length(), coxa: entre('UpLeg', 'Leg').length(), canela: entre('Leg', 'Foot').length() };
const ERGUE = L.coxa + L.canela - (S.UpLeg.y - S.Foot.y); // com as pernas retas o corpo fica um pouco mais alto que na folha
/** Juntas na pose T. */
const TP = Object.fromEntries(Object.entries(S).map(([n, p]) => [n, p.clone().add(V(0, ERGUE, 0))]));
TP.ForeArm = TP.Arm.clone().add(V(L.braco, 0, 0)); TP.Hand = TP.ForeArm.clone().add(V(L.ante, 0, 0));
TP.Leg = TP.UpLeg.clone().add(V(0, -L.coxa, 0)); TP.Foot = TP.Leg.clone().add(V(0, -L.canela, 0));
TP.ToeBase = TP.Foot.clone().add(V(0, 0.02 - TP.Foot.y, 0.18)); TP.Toe_End = TP.ToeBase.clone().add(V(0, 0, 0.16));

// ---------- punhos fechados em volta do cabo. Eixos da mão, em pixels: a do pulso para os nós, b para as costas da mão, c para o polegar ----------
const DEDO = [[43, 12], [64, -4], [65, -28], [49, -42]], falange = [0, 1, 2].map((i) => [DEDO[i + 1][0] - DEDO[i][0], DEDO[i][1] - DEDO[i + 1][1]]), rumo = falange.map(([x, y]) => (Math.atan2(y, x) / GRAU + 360) % 360), dobras = rumo.map((a, i) => a - (rumo[i - 1] || 0));
export const MAO = {
  no: DEDO[0][0] / ESC, passo: 14.4 / ESC, falanges: falange.map(([x, y]) => Math.hypot(x, y) / ESC),
  dedos: [['Index', 1.42, 1.0], ['Middle', 0.44, 1.05], ['Ring', -0.54, 1.02], ['Pinky', -1.5, 0.9]].map(([n, k, t]) => [n, k, t, dobras, DEDO[0][1] / ESC]),
  polegar: [[12, 0, 19], [15, -18, 30], [28, -39, 32], [46, -49, 27]].map((q) => q.map((v) => v / ESC)), aberto: [0.62, -0.28, 0.73], giros: {},
};
/** Por onde o cabo passa na mão, a partir do pulso: no oco do punho, no sentido do polegar. */
export const PEGA = V(42, -26, 0).divideScalar(ESC);

// ---------- pose da folha: braços caídos, a katana na mão direita com a ponta para baixo e para a frente. Contas no lado esquerdo, espelhadas no fim ----------
export const POSE = (() => {
  const p = Object.fromEntries(['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'LeftShoulder', 'RightShoulder', 'LeftToeBase', 'RightToeBase'].map((n) => [n, [0, 0, 0, 1]])), rel = (g, pai, n) => (pai ? g[pai].clone().invert() : new T.Quaternion()).multiply(g[n]);
  const fio = V(0.3, -0.76, 0.56).normalize(), gume = V(-0.42, -0.52, -0.74); gume.addScaledVector(fio, -gume.dot(fio)).normalize(); // para onde apontam a lâmina e o corte
  const polegar = V(0.12, -0.36, 0.92).normalize(), nos = V(0.02, -0.92, -0.38); nos.addScaledVector(polegar, -nos.dot(polegar)).normalize(); const mao = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(nos, polegar.clone().cross(nos), polegar));
  const G = { E: GIRO, D: { ...GIRO, Hand: mao, Lanca: new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(gume, fio.clone().cross(gume), fio)) } }, vira = (q) => [q.x, -q.y, -q.z, q.w];
  for (const [k, pai] of [['Arm'], ['ForeArm', 'Arm'], ['Hand', 'ForeArm'], ['UpLeg'], ['Leg', 'UpLeg'], ['Foot', 'Leg']]) { p['Left' + k] = rel(G.E, pai, k).toArray(); p['Right' + k] = vira(rel(G.D, pai, k)); }
  p.Lanca = vira(rel(G.D, 'Hand', 'Lanca')); return p;
})();

// ---------- ossos a mais: os panos de trás em três tiras, o da frente em dois gomos, tassetas, a flor do peito e a katana. nome: [ponto na folha, osso pai] ----------
const TIRA = [[562, 311, 80, 296], [622, 316, 96, 298], [682, 321, 112, 301], [738, 326, 128, 304]]; // [y, p do meio, d dos lados, p dos lados]
const EXTRAS = {
  ...Object.fromEntries(TIRA.flatMap(([y, p, d, q], i) => [['MeioCapa' + (i + 1), [0, y, p], i ? 'MeioCapa' + i : 'Hips'], ['LeftCapa' + (i + 1), [d, y, q], i ? 'LeftCapa' + i : 'Hips'], ['RightCapa' + (i + 1), [-d, y, q], i ? 'RightCapa' + i : 'Hips']].map(([n, c, pai]) => [n, [c, pai]]))),
  PanoF: [[0, 556, 176], 'Hips'], BarraF: [[0, 676, 166], 'PanoF'], LeftTasseta: [[84, 512, 242], 'Hips'], RightTasseta: [[-84, 512, 242], 'Hips'], Lotus: [[0, 356, 158], 'Spine2'],
};
/** Medidas da katana, em pixels a partir da mão: + para a ponta. */
const FIO = { ponta: 448, guarda: 40, fim: -120 };
export const katana = { mao: 'Right', ponta: FIO.ponta / ESC, guarda: FIO.guarda / ESC, fim: FIO.fim / ESC, pega: [-PEGA.x, PEGA.y, PEGA.z], raio: 12 / ESC };

/** Põe as juntas do esqueleto Mixamo nas proporções do Lord e cria os ossos a mais. As rotações da animação não mudam. */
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
  const mao = TP.Hand.clone().add(PEGA); cria('Lanca', 'RightHand', V(-mao.x, mao.y, mao.z)); // o motor chama de Lanca a arma comprida que vai na mão
}

export function corpoLord({ J, CX, onde, troca }) {
  const kit = criarKit({ J, CX, troca, COLUNA: [[fy(552), 'Hips'], [fy(506), 'Spine'], [fy(452), 'Spine1'], [fy(396), 'Spine2'], [9, 'Spine2']] }), { tris, estado, coluna, OITO, unico, loft, volume, placa, moldura, rocha, malha, pousa } = kit;
  // da pose da folha para a pose T: inverso da mistura das matrizes dos ossos
  const matriz = (n, lado) => {
    const base = n.replace(/^(Left|Right)/, ''), pai = GIRO[base] ? base : /^Hand/.test(base) ? 'Hand' : /^Toe/.test(base) ? 'Foot' : null; if (!pai) return new T.Matrix4().makeTranslation(0, -ERGUE, 0);
    const g = GIRO[pai], q = lado < 0 ? new T.Quaternion(g.x, -g.y, -g.z, g.w) : g, m = (p) => V(lado * p.x + CX, p.y, p.z);
    return new T.Matrix4().makeTranslation(...m(S[pai]).toArray()).multiply(new T.Matrix4().makeRotationFromQuaternion(q)).multiply(new T.Matrix4().makeTranslation(...m(TP[pai]).negate().toArray()));
  };
  const M = new Map(Object.entries(J).map(([n, i]) => [i, matriz(n, n.startsWith('Right') ? -1 : 1)])), daFolha = criarPose(M).abre;
  const { facetas, cor, breu, comP, px, oct, chapa, pts, fita, risca, cravo, mecha, quadro } = criarArmadura(kit, { ESC, PERFIL, dx, fy, pz });
  /** Chapa facetada traçada ponto a ponto. `meia`: simétrica, no eixo do corpo. `par`: uma de cada lado. */
  const ilhas = (faces) => { const nomes = faces.map((f) => f.replace(/ [+@-][\d.]+/g, '').split(' ')), lados = nomes.map((l) => new Set(l.map((a, k) => { const b = l[(k + 1) % l.length]; return a < b ? a + ' ' + b : b + ' ' + a; }))), dono = faces.map((_, k) => k), raiz = (k) => (dono[k] === k ? k : raiz(dono[k])); for (let a = 0; a < faces.length; a++) for (let b = 0; b < a; b++) if ([...lados[a]].some((q) => lados[b].has(q))) dono[raiz(a)] = raiz(b); const g = new Map(); faces.forEach((f, k) => { const r = raiz(k); if (!g.has(r)) g.set(r, []); g.get(r).push(f); }); return [...g.values()]; }; // facetas que não se tocam por uma aresta viram chapas separadas
  const chapas = (peca, tag, P, faces, w, op) => { for (const f of ilhas(faces)) { const usa = new Set(f.flatMap((q) => q.split(' '))); malha(peca, tag, Object.fromEntries(Object.entries(P).filter(([n]) => usa.has(n))), f, w, op); } };
  const par = (peca, tag, o, faces, w, frente, funda = 0.03, op = {}) => chapas(peca, tag, pts(o), faces, w, { frente, funda, ...op });
  const meia = (peca, tag, o, faces, w, frente, funda = 0.03, op = {}) => { const P = {}, eixo = new Set(); for (const [n, k] of Object.entries(o)) { P[n] = dx(k); if (k[0]) P[n + "'"] = dx([-k[0], ...k.slice(1)]); else eixo.add(n); } const outro = (f) => f.split(' ').map((n) => (/^[+@-]/.test(n) || eixo.has(n) ? n : n + "'")).join(' '); chapas(peca, tag, P, faces.flatMap((f) => [f, outro(f)]), w, { frente, funda, ...op, raiz: true, par: false }); };
  const lacre = (peca, l, larg, w, op = {}) => { const { t = 0.52, alto = 3.4, ...o } = op; cor(LACA(t)); fita(peca, 'friso', l, larg * 0.56, alto, w, o); }; // borda de laca
  const fenda = (l, larg, w, op = {}) => { const { k = 1, alto = 2.4, ...o } = op; cor(ACESO(k)); fita('fendas', 'fenda', l, (Array.isArray(larg) ? larg : l.map(() => larg)).map((v) => v * 0.6), alto, w, { n: Z, ...o }); };
  const PEI = (p) => { const k = T.MathUtils.clamp((Math.abs(p.x - CX) - 0.17) / 0.12, 0, 1) * 0.25; return new Map([[J.Spine2, 1 - k], [p.x < CX ? J.RightShoulder : J.LeftShoulder, k]].filter(([, x]) => x > 0.001)); };

  estado.folha = daFolha; estado.corta = facetas(0.13);
  // ---------- miolo escuro: corpo contínuo por baixo das chapas ----------
  cor(COURO(0.3));
  const pescoco = (p) => { const k = sm(p.y, fy(276), fy(222)); return new Map([[J.Spine2, Math.max(0, 1 - 2 * k)], [J.Neck, 1 - Math.abs(2 * k - 1)], [J.Head, Math.max(0, 2 * k - 1)]].filter(([, x]) => x > 0.001)); };
  loft('tronco', 'pescoco', [oct(0, 290, 256, 52, 48, pescoco), oct(0, 266, 255, 40, 42, pescoco), oct(0, 240, 250, 35, 38, pescoco), oct(0, 206, 244, 32, 36, pescoco)], unico);
  breu(); loft('tronco', 'tronco', [[560, 62, 190, 292], [500, 62, 184, 288], [450, 62, 180, 290], [410, 74, 176, 298], [370, 84, 178, 306], [330, 84, 186, 308], [300, 66, 200, 302], [276, 44, 216, 290]].map(([y, a, f, t]) => [OITO(0.5).map(([u, v]) => dx([u * a, y, (f + t) / 2 - v * (t - f) / 2])), coluna]), unico);
  cor(COURO(0.24)); loft('tronco', 'ponte', [[72, 326, 262, 34, 42, 'Spine2'], [90, 326, 264, 36, 42, 'Spine2:.6 Shoulder:.4'], [106, 326, 266, 33, 38, 'Shoulder:.4 Arm:.6']].map(([d, y, p, a, b, w]) => [OITO(0.5).map(([u, v]) => dx([d, y + u * a, p - v * b])), w]));
  loft('quadril', 'quadril', [oct(0, 530, 240, 72, 56, 'Hips'), oct(0, 572, 240, 74, 56, 'Hips'), oct(0, 606, 240, 50, 46, 'Hips'), oct(0, 630, 240, 20, 30, 'Hips')], unico);
  const VIR = 'Hips:.5 UpLeg:.5'; loft('coxa', 'virilha', [oct(52, 562, 238, 26, 44, VIR), oct(60, 600, 236, 32, 46, 'UpLeg:.7 Hips:.3'), oct(66, 648, 234, 33, 47, 'UpLeg')]);
  // gola de laca em gomos, atrás do pescoço
  for (const [y0, y1, a0, a1, p0, p1, t] of [[210, 238, 37, 40, 291, 298, 0.44], [230, 262, 40, 46, 298, 305, 0.52]]) { cor(LACA(t)); meia('tronco', 'gola', { t: [0, y0, p0], a: [a0 * 0.62, y0 + 6, p0 - 5], b: [a0, y0 + 12, p0 - 30], v: [0, y1 - 6, p1 + 2], c: [a1 * 0.62, y1 + 2, p1 - 5], e: [a1, y1 + 6, p1 - 32] }, ['t a c v +.05', 'a b e c -.06'], pescoco, [0, 0.2, -1], 0.03); }
  cor(LACA(0.32)); par('tronco', 'gola', { a: [22, 262, 214], b: [36, 256, 224], c: [42, 288, 206], d: [28, 288, 196] }, ['a b c +.04', 'a c d'], PEI, [0.3, 0.2, 1], 0.03);

  // ---------- elmo ----------
  const casco = (rows) => rows.map((l) => [[...l, ...l.slice(1, -1).reverse().map(([d, y, p]) => [-d, y, p])].map(dx), 'Head']);
  cor(PLACA(0.38)); loft('cabeca', 'elmo', casco([
    [[0, 130, 224], [5, 131, 223], [8, 132, 226], [8, 133, 232], [4, 132, 238], [0, 131, 240]],
    [[0, 143, 200], [14, 144, 202], [27, 145, 212], [30, 146, 230], [20, 145, 252], [0, 143, 260]],
    [[0, 160, 184], [18, 162, 188], [37, 163, 202], [42, 164, 230], [30, 162, 262], [0, 160, 273]],
    [[0, 182, 178], [20, 182, 183], [42, 182, 200], [46, 182, 230], [35, 182, 266], [0, 182, 280]],
    [[0, 206, 180], [20, 206, 186], [40, 206, 204], [44, 206, 232], [34, 206, 266], [0, 206, 279]],
    [[0, 224, 192], [18, 224, 196], [36, 224, 210], [40, 224, 234], [30, 222, 262], [0, 220, 274]],
  ]), unico);
  // calota: três chapas em V que se sobrepõem na nuca
  cor(PLACA(0.56)); meia('cabeca', 'calota', { a: [0, 128, 224], b: [14, 134, 236], c: [27, 141, 236], d: [26, 152, 262], v: [0, 176, 283], m: [0, 150, 270], f: [16, 142, 208], g: [0, 136, 200] }, ['a b m', 'b c d m +.05', 'm d v -.05', 'a g f b', 'b f c'], 'Head', [0, 0.6, -0.8], 0.025);
  cor(PLACA(0.5)); meia('cabeca', 'calota', { a: [0, 176, 283], b: [25, 152, 265], c: [34, 150, 246], d: [42, 170, 240], e: [36, 172, 264], v: [0, 195, 284] }, ['a b e v +.04', 'b c d e -.06'], 'Head', [0, 0.1, -1], 0.022);
  cor(PLACA(0.5)); meia('cabeca', 'calota', { a: [0, 195, 284], b: [36, 172, 265], c: [47, 172, 238], d: [45, 200, 238], e: [38, 194, 262], f: [20, 190, 278], v: [0, 190.5, 285] }, ['a b e f +.05', 'b c d e -.05'], 'Head', [0, 0, -1], 0.022);
  cor(PLACA(0.52)); chapa('cabeca', [[[0, 190, 282], [22, 189, 277], [39, 194, 262], [46, 199, 240]], [[0, 203, 283], [23, 203, 279], [41, 207, 262], [47, 211, 238]], [[0, 214, 291], [25, 216, 285], [44, 222, 264], [47, 228, 236]]], { meio: true, w: 'Head', esp: 0.022, bisel: 0.005, borda: PLACA(0.74), oca: true, forro: PLACA(0.14) }); // protetor da nuca, aberto para fora
  cor(LACA(0.6)); risca('cabeca', [[24, 181], [14, 185], [2, 194]], 1.6, 'Head', { alto: 1.4 });
  // máscara de oni
  const FACE = [0, 0, 1]; cor(PLACA(0.18)); rocha('cabeca', 'fundo', comP([[0, 188, 176], [44, 184, 210], [42, 214, 212], [0, 224, 178], [44, 200, 234], ...[[44, 184, 210], [42, 214, 212], [44, 200, 234]].map(([d, y, p]) => [-d, y, p]), [0, 200, 236]], 'Head'), 'Head', unico);
  cor(PLACA(0.64)); meia('cabeca', 'mascara', { a: [0, 221, 170], b: [7, 219, 173], c: [0, 247, 177], d: [8, 246, 182], e: [0, 274, 179], f: [7, 264, 184] }, ['a b d c +.06', 'c d f e -.04'], 'Head', FACE, 0.02);
  cor(PLACA(0.48)); meia('cabeca', 'mascara', { b: [8, 219, 175], g: [21, 214, 184], h: [19, 236, 189], i: [16, 263, 191], j: [12, 268, 188], k: [9, 250, 185] }, ['b g h k', 'k h i j -.05'], 'Head', FACE, 0.02);
  cor(PLACA(0.44)); par('cabeca', 'mascara', { g: [21, 213, 185], a: [32, 207, 196], b: [46, 193, 212], c: [51, 183, 226], d: [46, 208, 230], e: [48, 235, 237], f: [30, 249, 212], h: [18, 260, 194], i: [24, 232, 194], m: [38, 224, 212] }, ['g a m i +.05', 'a b d m +.1', 'b c d -.02', 'm d e -.1', 'm e f -.04', 'i m f h -.02'], 'Head', FACE, 0.024);
  cor(PLACA(0.64)); meia('cabeca', 'mascara', { a: [0, 196, 162], b: [12, 180, 170], c: [21, 152, 188], d: [26, 180, 190], e: [51, 178, 228], f: [40, 190, 211], g: [22, 202, 187], h: [6, 212, 171], i: [0, 218, 165], j: [14, 190, 178] }, ['a b j h i +.04', 'b c d j +.1', 'd e f g j -.02', 'j g h -.12'], 'Head', FACE, 0.024);
  cor(PLACA(0.3)); par('cabeca', 'mascara', { a: [26, 178, 191], b: [51, 178, 228], c: [46, 170, 226], d: [30, 166, 200] }, ['a b c d'], 'Head', FACE, 0.02);
  cor(LACA(0.46)); meia('cabeca', 'joia', { a: [0, 146, 188], b: [11, 177, 173], c: [0, 200, 164], m: [0, 176, 162], n: [5, 163, 176] }, ['a n m +.12', 'n b m +.02', 'b c m -.12'], 'Head', FACE, 0.024);
  cor(LACA(0.66)); meia('cabeca', 'joia', { a: [0, 160, 171], b: [6, 177, 165], c: [0, 188, 162], m: [0, 176, 160] }, ['a b m +.1', 'b c m -.08'], 'Head', FACE, 0.01);
  for (const s of [1]) { cor(LACA(0.5)); fita('cabeca', 'friso', [[20, 219, 185], [16, 228, 187], [14.5, 242, 188], [13, 262, 188]], 2.6, 1.6, 'Head', { n: V(0.3, 0, 1) }); fita('cabeca', 'friso', [[32, 219, 203], [27, 229, 202], [25, 242, 204]], [1.6, 3.4, 1], 1.8, 'Head', { n: V(0.6, 0, 1) }); fita('cabeca', 'friso', [[30, 192, 199], [22, 190, 187], [17, 180, 180]], 1.8, 1.4, 'Head', { n: V(0.5, 0.2, 1) }); void s; }
  const olho = (l, k, op) => { cor(ACESO(k)); rocha('fendas', 'fenda', comP(l, 'Head'), 'Head', op); };
  olho([[6, 216, 165], [38, 193, 201], [38, 205, 200], [28, 213, 190], [9, 221, 169], [20, 206, 192]], 0.42); olho([[11, 213, 169], [33, 199, 192], [30, 206, 189], [13, 217, 170], [22, 207, 186]], 1);
  cor(PLACA(0.54)); rocha('cabeca', 'orelha', comP([[62, 176, 263], [44, 193, 224], [47, 182, 236], [46, 212, 233], [54, 200, 251], [53, 192, 238]], 'Head')); cor(PLACA(0.4)); rocha('cabeca', 'orelha', comP([[45, 206, 230], [48, 214, 236], [51, 204, 254], [46, 208, 262], [44, 196, 246]], 'Head'));
  // chifres: anéis que se encaixam, osso na frente e laca atrás
  { const C = [[33, 175, 211, 13.5], [47, 158, 222, 14.5], [59, 141, 239, 12.8], [59, 126, 257, 10], [51, 112, 275, 7.4], [47, 97, 287, 4.6], [52, 77, 297, 0.5]], P = C.map(dx), n = P.length, anel = (q, t, r, giro = 0) => { const U = X.clone().addScaledVector(t, -X.dot(t)).normalize(), W = t.clone().cross(U); return Array.from({ length: 7 }, (_, i) => { const g = (i + giro) / 7 * Math.PI * 2; return q.clone().addScaledVector(U, px(Math.cos(g) * r)).addScaledVector(W, px(Math.sin(g) * r)); }); };
    const curva = new T.CatmullRomCurve3(P), raio = (t) => { const x = t * (n - 1), i = Math.min(n - 2, Math.floor(x)); return lerp(C[i][3], C[i + 1][3], x - i); }, A = [], N = 9;
    for (let i = 0; i < N; i++) { const a = i / N, b = (i + 1) / N; for (const [t, k] of [[a, 0.93], [b, 1.05]]) A.push([anel(curva.getPoint(t), curva.getTangent(t), Math.max(0.4, raio(t) * (i === N - 1 && t === b ? 1 : k))), 'Head']); }
    estado.corta = (l) => l.map((t) => { const v = t[1].p.clone().sub(t[0].p).cross(t[2].p.clone().sub(t[0].p)).normalize(), tras = v.z < -0.22, k = T.MathUtils.clamp((tras ? 0.36 : 0.5) + 0.2 * v.y + 0.12 * v.z, 0.14, 0.8); return t.map((q) => ({ ...q, mix: tras ? LACA(k) : PLACA(k) })); }); cor(PLACA()); loft('chifres', 'chifre', A); estado.corta = facetas(0.13); }

  // ---------- peito ----------
  cor(PLACA(0.56)); par('tronco', 'peito', { A: [12, 314, 173], B: [46, 299, 194], C: [64, 303, 206], D: [74, 320, 206], E: [88, 342, 207], F: [87, 358, 220], G: [54, 386, 184], H: [33, 369, 167], I: [10, 368, 160], J: [8, 336, 162], m: [42, 328, 163], n: [59, 366, 173], q: [71, 334, 187] }, ['A B m J +.04', 'B C D q m +.08', 'q D E -.02', 'm q E n +.03', 'J m n H I', 'H n G -.12', 'n E F G -.2'], PEI, [0.1, 0.1, 1], 0.07);
  cor(PLACA(0.5)); meia('tronco', 'peito', { a: [0, 314, 170], b: [14, 314, 173], c: [10, 336, 163], d: [12, 370, 160], e: [0, 372, 158] }, ['a b c d e'], PEI, [0, 0, 1], 0.05);
  cor(PLACA(0.56)); meia('tronco', 'gola', { a: [0, 297, 182], b: [24, 286, 190], c: [40, 302, 198], d: [18, 315, 173], e: [0, 322, 168], m: [0, 306, 173] }, ['a b m +.04', 'b c d m +.1', 'd e m -.08'], PEI, [0, 0.2, 1], 0.04);
  { const NE = (t) => t.tag === 'peito'; cor(LACA(0.66)); for (const [l, g] of [[[[24, 323], [38, 317], [51, 311], [58, 303]], 2.6], [[[40, 316], [46, 326]], 2], [[[52, 311], [59, 318], [63, 316]], 1.8], [[[35, 341], [50, 332], [64, 329], [73, 318]], 3.2], [[[49, 349], [54, 337], [62, 330]], 2.2], [[[37, 363], [52, 356], [58, 350], [70, 348], [82, 343]], 2.4], [[[64, 339], [71, 349]], 1.8]]) risca('tronco', l, g * 0.7, PEI, { alto: 1.2, serve: NE, tag: 'arabesco' }); }
  // alças do ombro: a de marfim junto ao pescoço e a de laca por fora
  const alca = (t, m, l) => { const P = l.map((q) => dx(q)), n = P.length; cor(m(t)); loft('tronco', 'alca', P.map((p, i) => { const d = P[Math.min(n - 1, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize(), N = X.clone().cross(d).normalize(); if (N.y < 0 && Math.abs(N.y) > 0.3 || (Math.abs(N.y) <= 0.3 && N.z * (i < n / 2 ? 1 : -1) < 0)) N.negate(); const w = l[i][3]; return [[[-1, -0.5], [-1, 0.5], [-0.7, 1], [0.7, 1], [1, 0.5], [1, -0.5]].map(([x, y]) => p.clone().add(V(px(x * w), px(-x * 4), 0)).addScaledVector(N, px(y * 6))), PEI]; })); };
  alca(0.36, LACA, [[70, 303, 204, 8], [74, 282, 208, 9], [75, 270, 228, 10], [74, 268, 268, 10], [67, 280, 296, 9], [60, 294, 304, 8]]);
  alca(0.54, PLACA, [[42, 304, 197, 5], [50, 276, 202, 9], [57, 247, 217, 6], [58, 250, 262, 7], [52, 266, 291, 10], [42, 286, 303, 10]]);

  // ---------- barriga: chapas em V, com as fendas acesas entre elas ----------
  const chapaV = (o, faces, t) => { cor(PLACA(t)); meia('tronco', 'barriga', o, faces, coluna, [0, 0, 1], 0.034); };
  chapaV({ t: [0, 482, 166], j: [29, 460, 173], k: [38, 480, 184], u: [24, 500, 172], v: [0, 512, 162] }, ['t j u v +.05', 'j k u -.12'], 0.5);
  chapaV({ t: [0, 446, 165], j: [31, 425, 173], k: [42, 443, 184], u: [24, 467, 170], v: [0, 481, 159] }, ['t j u v +.05', 'j k u -.12'], 0.52);
  chapaV({ n: [0, 426, 164], i: [11, 408, 164], j: [33, 396, 173], k: [48, 409, 186], u: [25, 431, 169], v: [0, 446, 157] }, ['n i j u v +.05', 'j k u -.12'], 0.54);
  chapaV({ t: [0, 368, 158], a: [32, 368, 168], b: [37, 383, 174], v: [0, 409, 155], m: [0, 386, 152] }, ['t a m', 'a b v m -.04'], 0.5);
  fenda([[42, 389, 180], [30, 396, 174], [13, 404, 167], [5, 414, 164], [0, 428, 163]], [4, 7, 6.5, 6, 1.4], coluna, { alto: 3 }); fenda([[44, 442, 187], [26, 447, 172], [0, 449, 164]], 2.4, coluna, { k: 0.7 });
  fenda([[36, 389, 180], [48, 407, 188], [38, 425, 182], [45, 442, 188], [36, 460, 180], [44, 480, 187]], 4, coluna, { n: V(0.5, 0, 1) });
  // costelas em xadrez, cintura de laca em gomos e o losango
  { const T0 = { T0: [46, 390, 181], T1: [67, 376, 192], T2: [87, 360, 212], T3: [96, 358, 246], T4: [88, 362, 284], T5: [71, 374, 305], T6: [44, 386, 316], M0: [52, 403, 185], M1: [74, 395, 198], M2: [91, 388, 217], M3: [96, 392, 248], M4: [90, 390, 281], M5: [74, 396, 301], M6: [50, 402, 313], B0: [60, 415, 190], B1: [76, 432, 206], B2: [82, 428, 224], B3: [84, 430, 249], B4: [81, 430, 276], B5: [73, 434, 296], B6: [56, 418, 307] }, usa = (f) => Object.fromEntries(Object.entries(T0).filter(([n]) => f.join(' ').split(' ').includes(n)));
    const xad = (m, f) => { cor(m); par('tronco', 'costela', usa(f), f, coluna, [1, 0, 0]); };
    xad(LACA(0.5), ['T0 T1 M1 M0 +.08']); xad(LACA(0.36), ['M1 M2 B2 B1']); xad(LACA(0.46), ['T5 T6 M6 M5 +.05', 'M5 M6 B6 B5']); xad(PLACA(0.42), ['T1 T2 M2 M1 +.05', 'T2 T3 M3 M2 -.05', 'T3 T4 M4 M3 -.05', 'T4 T5 M5 M4']); xad(PLACA(0.46), ['M0 M1 B1 B0 +.06', 'M2 M3 B3 B2', 'M3 M4 B4 B3 -.05', 'M4 M5 B5 B4']); }
  for (const [y0, y1, a0, a1, t] of [[424, 455, 72, 70, 0.34], [451, 482, 71, 70, 0.4], [478, 512, 71, 73, 0.36]]) { cor(LACA(t)); loft('tronco', 'cintura', [[y0, a0 - 5], [y0 + 4, a0], [y1 - 4, a1], [y1, a1 - 4]].map(([y, a]) => [OITO(0.5).map(([u, v]) => dx([u * a, y - Math.abs(u) * 2 + (v > 0.9 ? 4 : 0), 240 - v * (a - (v < 0 ? 15 : 11))])), coluna]), unico); }
  cor(LACA(0.48)); par('tronco', 'losango', { a: [45, 406, 184], b: [60, 423, 194], c: [45, 441, 190], d: [36, 424, 178], m: [47, 423, 182] }, ['a b m +.1', 'b c m -.08', 'c d m', 'd a m +.04'], coluna, [0.3, 0, 1], 0.03);
  cor(LACA(0.4)); par('tronco', 'losango', { a: [40, 410, 303], b: [54, 423, 298], c: [36, 442, 298], d: [28, 430, 302], m: [41, 426, 306] }, ['a b m +.06', 'b c m -.08', 'c d m', 'd a m'], coluna, [0.2, 0, -1], 0.03);

  // ---------- costas: espinha de chapas em V e as duas omoplatas ----------
  const espinha = (o, faces, t) => { cor(PLACA(t)); meia('tronco', 'espinha', o, faces, coluna, [0, 0.1, -1], 0.04); };
  espinha({ t: [0, 472, 303], j: [26, 455, 300], k: [37, 470, 290], u: [26, 488, 298], v: [0, 506, 305] }, ['t j u v +.04', 'j k u -.1'], 0.46);
  espinha({ t: [0, 440, 306], j: [28, 422, 303], k: [39, 438, 293], u: [27, 456, 301], v: [0, 476, 308] }, ['t j u v +.04', 'j k u -.1'], 0.48);
  espinha({ t: [0, 412, 309], j: [29, 392, 306], k: [42, 408, 296], u: [28, 426, 304], v: [0, 446, 311] }, ['t j u v +.04', 'j k u -.1'], 0.5);
  espinha({ t: [0, 384, 314], j: [29, 360, 309], k: [44, 376, 303], u: [29, 398, 308], v: [0, 419, 315] }, ['t j u v +.04', 'j k u -.1'], 0.5);
  espinha({ t: [0, 350, 319], j: [29, 324, 313], k: [32, 350, 310], u: [14, 366, 315], v: [0, 378, 321] }, ['t j u v +.02', 'j k u -.08'], 0.5);
  cor(PLACA(0.58)); meia('tronco', 'espinha', { t: [0, 255, 292], a: [22, 268, 296], b: [34, 277, 300], c: [44, 288, 301], e: [31, 313, 316], v: [0, 338, 326], m: [0, 290, 312], q: [22, 296, 312] }, ['t a q m +.06', 'a b c q', 'q c e -.05', 'm q e v -.08'], PEI, [0, 0.2, -1], 0.045);
  fenda([[33, 315, 318], [16, 329, 324], [0, 344, 327]], [3, 5.5, 7], PEI, { n: Z.clone().negate() }); fenda([[32, 352, 313], [15, 367, 319], [0, 381, 322]], [3, 5.5, 7], coluna, { n: Z.clone().negate() });
  fenda([[29, 398, 307], [42, 411, 299], [29, 429, 304], [39, 442, 296], [28, 460, 301], [37, 472, 293]], 2.6, coluna, { n: V(0.4, 0, -1) }); fenda([[56, 378, 312], [48, 390, 316], [41, 402, 314]], 3.4, coluna, { n: V(0.3, 0, -1) });
  cor(PLACA(0.54)); par('tronco', 'omoplata', { A: [58, 283, 305], B: [30, 307, 317], C: [24, 344, 322], D: [46, 381, 314], E: [84, 356, 306], F: [85, 326, 303], G: [72, 292, 301], m: [50, 312, 328], n: [44, 346, 331], q: [70, 330, 320] }, ['A B m +.1', 'B C n m +.06', 'C D n -.14', 'n D E q -.12', 'q E F -.06', 'F G q -.02', 'G A m q +.05', 'm n q'], PEI, [0, 0.1, -1], 0.06);
  { const e = (d, y) => pousa(V(px(d), fy(y), 0), Z.clone().negate(), (t) => t.tag === 'omoplata' || t.tag === 'espinha') || dx([d, y, 326]); for (const [l, g] of [[[[43, 332], [54, 323], [63, 319], [69, 313]], [1.4, 4, 4, 1.4]], [[[63, 319], [62, 337], [52, 351], [47, 366]], [4, 4.4, 3.6, 0.8]], [[[62, 337], [71, 338]], [3, 0.8]]]) fenda(l.map(([d, y]) => e(d, y)), g, PEI, { n: Z.clone().negate(), alto: 1.6 }); cor(LACA(0.7)); for (const [l, g] of [[[[33, 279], [21, 287], [20, 296]], [1, 2.6, 1]], [[[21, 287], [15, 299]], [2.4, 0.6]], [[[14, 304], [8, 318], [0, 332]], [0.6, 3, 1.6]]]) fita('tronco', 'friso', l.map(([d, y]) => e(d, y)), g, 1.4, PEI, { n: Z.clone().negate() }); }

  // ---------- lótus do peito, em osso próprio para pulsar ----------
  { const LT = 'Lotus'; estado.corta = (l) => l.map((t) => { const n = t[1].p.clone().sub(t[0].p).cross(t[2].p.clone().sub(t[0].p)).normalize(), x = 0.24 * n.dot(V(0.35, 0.7, 0.6)); return t.map((v) => ({ ...v, mix: v.mix[3] === 1 ? ACESO(T.MathUtils.clamp(v.mix[0] + x, 0.12, 1)) : v.mix })); });
    for (const [l, r, k] of [[[[0, 356, 160], [0, 332, 152], [0, 308, 161]], [8, 11, 0.4], 0.26], [[[5, 358, 158], [13, 338, 151], [19, 320, 160]], [6, 8.5, 0.4], 0.18], [[[6, 361, 156], [21, 342, 150], [32, 323, 163]], [6, 9, 0.4], 0.26], [[[6, 365, 154], [27, 352, 148], [46, 341, 165]], [6, 9.5, 0.4], 0.3], [[[4, 368, 154], [20, 369, 150], [36, 376, 166]], [5, 7, 0.4], 0.2], [[[0, 362, 152], [0, 375, 149], [0, 391, 158]], [9, 9.5, 0.4], 0.28], [[[3, 367, 147], [12, 353, 142], [21, 338, 150]], [4.4, 7, 0.4], 0.44], [[[0, 369, 147], [0, 351, 139], [0, 329, 149]], [6, 10, 0.4], 0.62]]) { cor(ACESO(k)); mecha('flor', 'petala', l, r, Z, LT, { grosso: 0.55, par: l[1][0] > 0 }); }
    cor(ACESO(1)); rocha('fendas', 'fenda', comP([[0, 341, 137.5], [5, 352, 137], [-5, 352, 137], [0, 361, 139], [0, 351, 132]], LT), LT, unico); estado.corta = facetas(0.13); }

  // ---------- cinto e as chapas da bacia ----------
  const QUA = 'Hips'; cor(COURO(0.26)); loft('cinturao', 'faixa', [[488, 72, 178, 296], [494, 76, 176, 299], [522, 76, 174, 301], [530, 72, 177, 298]].map(([y, a, f, t]) => [OITO(0.5).map(([u, v]) => dx([u * a, y, (f + t) / 2 - v * (t - f) / 2])), QUA]), unico);
  cor(PLACA(0.52)); par('cinturao', 'cinto', { a: [45, 499, 172], b: [62, 485, 180], c: [80, 470, 206], d: [85, 495, 208], e: [58, 520, 183], f: [37, 533, 170], g: [90, 474, 242], h: [89, 498, 242], i: [80, 470, 278], j: [85, 495, 280], k: [58, 484, 302], l: [33, 498, 307], m: [32, 513, 308], n: [43, 520, 306] }, ['a b e f +.08', 'b c d e -.02', 'c g h d -.06', 'g i j h -.06', 'i k n j -.02', 'k l m n +.08'], QUA, [1, 0, 0], 0.024);
  lacre('cinturao', [[37, 532, 170], [58, 519, 182.5], [85, 494, 207.5], [89, 497, 242], [85, 494, 280.5], [43, 519, 306.5], [32, 512, 308]], 2.6, QUA, { t: 0.6, c: [0, 242], alto: 3 });
  for (const [k, n] of [[[54, 503, 177], V(0.35, 0, 1)], [[44, 502, 305], V(0.2, 0, -1)]]) { cor(OUROF(0.32)); cravo('cinturao', k, n, 7.4, QUA, { alto: 0.4, lados: 8 }); cor(OUROF(0.62)); cravo('cinturao', dx(k).addScaledVector(n.clone().normalize(), px(2.4)), n, 5, QUA, { alto: 0.8, lados: 8 }); }
  // atrás: três chapas em V com borda de laca, e as lamelas dos lados
  const TRAS = [0, 0.05, -1]; for (const [y0, y1, a, yb, p, t] of [[558, 606, 31, 572, 313, 0.5], [518, 574, 35, 549, 317, 0.52], [494, 532, 36, 512, 320, 0.58]]) { cor(PLACA(t)); meia('cinturao', 'cauda', { t: [0, y0 + 6, p - 2], a: [a * 0.68, y0 - 3, p - 5], b: [a, y0 + 6, p - 8], c: [a, yb, p - 7], v: [0, y1, p + 2], m: [0, (y0 + y1) / 2, p + 2] }, ['t a c v +.05', 'a b c -.06'], QUA, TRAS, 0.022); lacre('cinturao', [[a, y0 + 8, p - 8], [a, yb, p - 7], [0, y1, p + 2]], 5.4, QUA, { n: V(0, 0, -1), alto: 4 }); }
  cor(PLACA(0.42)); par('cinturao', 'lamela', { a: [37, 519, 309], b: [58, 516, 303], c: [52, 551, 305], d: [36, 541, 310], e: [35, 545, 308], f: [51, 552, 304], g: [42, 585, 309], h: [27, 560, 312] }, ['a b c d +.05', 'e f g h -.03'], QUA, TRAS, 0.02);
  // frente: a ponta de marfim por baixo do rosto
  cor(PLACA(0.56)); meia('cinturao', 'pingente', { t: [0, 548, 166], a: [22, 552, 168], b: [21, 570, 166], c: [28, 580, 168], v: [0, 612, 160], m: [0, 574, 160] }, ['t a b m +.05', 'b c v m -.05'], QUA, [0, 0, 1], 0.024); lacre('cinturao', [[23, 552, 168], [22, 570, 166], [29, 581, 168], [0, 614, 160]], 5, QUA, { n: Z, alto: 3.4 });
  // o rosto do demônio: laca, chifres e presas de bronze, olhos acesos
  cor(LACA(0.46)); meia('cinturao', 'oni', { t: [0, 480, 156], a: [9, 497, 157], b: [22, 507, 164], c: [36, 506, 176], d: [31, 524, 172], e: [21, 512, 160], f: [6, 526, 149], g: [23, 531, 163], h: [21, 548, 166], i: [12, 552, 158], j: [0, 573, 154], n: [0, 519, 142], m: [0, 500, 147], q: [0, 546, 147], r: [10, 538, 153] }, ['t a m +.1', 'a b e m +.04', 'm e f n +.1', 'b c d e -.06', 'e d g f -.3', 'n f r q +.06', 'f g r -.06', 'g h i r -.1', 'r i j q'], QUA, [0, 0, 1], 0.04);
  for (const [l, r, t] of [[[[0, 500, 150], [0, 490, 151], [0, 477, 156]], [6, 6, 0.4], 0.56], [[[27, 508, 166], [30, 496, 166], [27, 482, 170]], [6, 5, 0.4], 0.5], [[[22, 530, 163], [32, 538, 163], [25, 564, 164]], [3, 5.4, 0.4], 0.46]]) { cor(OUROF(t)); mecha('cinturao', 'presa', l, r, Z, QUA, { grosso: 0.7, par: l[0][0] > 0 }); } cor(LACA(0.62)); mecha('cinturao', 'presa', [[8, 508, 150], [20, 505, 157], [36, 498, 170]], [2.6, 4.6, 0.6], V(0.2, 0.5, 1), QUA, { grosso: 0.7 });
  fenda([[8, 525, 149], [14, 519, 153], [21, 514, 158]], [2.4, 5, 1.6], QUA, { alto: 2.6 }); cor(LACA(0.6)); for (const [y, a] of [[533, 9], [541, 10], [550, 8]]) fita('cinturao', 'friso', [[a, y - 6, 154], [0, y, 145.5]], 1.5, 1.6, QUA, { n: Z });

  // ---------- tassetas: três chapas que abraçam o quadril, presas ao osso que sobe com a coxa ----------
  const TS = (p) => { const s = p.x < CX ? 'Right' : 'Left', k = sm(fy(508) - p.y, 0, 0.09); return new Map([[J.Hips, 1 - k], [J[s + 'Tasseta'], k]].filter(([, x]) => x > 0.001)); }, CT = [44, 242];
  const tasseta = (cima, baixo, t, larg) => { cor(PLACA(t)); const mid = cima.map((q, i) => q.map((v, j) => lerp(v, baixo[i][j], 0.5) + (j === 0 && i > 0 && i < 4 ? 2.5 : 0))); chapa('placas', [cima, mid, baixo], { w: TS, esp: 0.018, bisel: 0.004, borda: PLACA(0.3), tag: 'tasseta', oca: true, forro: PLACA(0.16) }); lacre('placas', baixo, larg, TS, { c: CT, alto: 3.6 }); lacre('placas', [cima[0], mid[0], baixo[0]], larg, TS, { n: V(0.35, 0, 1), alto: 3.6 }); lacre('placas', [cima[4], mid[4], baixo[4]], larg, TS, { n: V(0.35, 0, -1), alto: 3.6 }); };
  tasseta([[72, 586, 190], [88, 590, 198], [112, 600, 242], [88, 590, 286], [72, 586, 294]], [[93, 641, 195], [108, 654, 208], [132, 678, 242], [108, 654, 278], [92, 640, 290]], 0.46, 8);
  tasseta([[64, 556, 184], [84, 556, 194], [108, 560, 242], [84, 556, 290], [64, 556, 298]], [[82, 603, 190], [102, 609, 204], [125, 631, 242], [102, 609, 282], [81, 603, 294]], 0.5, 7);
  tasseta([[53, 530, 180], [73, 514, 194], [93, 502, 242], [73, 514, 290], [53, 530, 300]], [[62, 566, 182], [86, 571, 198], [118, 596, 242], [86, 571, 288], [62, 566, 300]], 0.56, 7.5);
  cor(PLACA(0.52)); chapa('placas', [[[74, 526, 191], [96, 512, 242], [74, 526, 293]], [[88, 543, 196], [113, 558, 242], [88, 543, 288]]], { w: TS, esp: 0.012, bisel: 0.004, borda: PLACA(0.34), tag: 'tasseta' });
  lacre('placas', [[52, 530, 179], [72, 513, 193], [94, 494, 242], [72, 513, 291], [52, 530, 301]], 9, TS, { c: CT, alto: 5, cai: -0.3 }); cor(LACA(0.6)); risca('placas', [[73, 533], [82, 542], [86, 547], [84, 552]], 2.6, TS, { alto: 2, serve: (t) => t.tag === 'tasseta' });

  // ---------- panos: o da frente em dois gomos, o do meio e os dois lados atrás, em tiras com ossos ----------
  const mistura = (l, y) => { let i = 0; while (i < l.length - 1 && y > l[i + 1][0]) i++; const k = i < l.length - 1 ? sm(y, l[i][0], l[i + 1][0]) : 0; return new Map([[J[l[i][1]], 1 - k], ...(k > 0 ? [[J[l[i + 1][1]], k]] : [])].filter(([, x]) => x > 0.001)); }, deY = (p) => CHAO - p.y * ESC;
  const PF = (p) => mistura([[552, 'Hips'], [590, 'PanoF'], [690, 'BarraF']], deY(p)), PM = (p) => mistura([[552, 'Hips'], [592, 'MeioCapa1'], [652, 'MeioCapa2'], [710, 'MeioCapa3'], [764, 'MeioCapa4']], deY(p)), PL = (p) => { const s = p.x < CX ? 'Right' : 'Left'; return mistura([[552, 'Hips'], [592, s + 'Capa1'], [652, s + 'Capa2'], [710, s + 'Capa3'], [764, s + 'Capa4']], deY(p)); };
  const pano = (rows, w, t, op = {}) => { cor((v) => PANOC(t - 0.12 * sm(deY(v), 600, 790) + 0.05 * Math.cos((v.x * ESC) / 7))); chapa('saiote', rows, { w, esp: 0.012, bisel: 0.002, borda: null, oca: true, forro: PANOC(0.2), tag: 'pano', ...op }); };
  const barra = (l, w, n, larg = 2.7) => { cor(OUROF(0.5)); fita('saiote', 'barra', l, larg, 2, w, { n }); }, borda = (l, w, n, larg = 1.3) => { cor(OUROF(0.48)); const N = Z.clone().multiplyScalar(n); for (const q of l) { const P = q.map(([d, y]) => pousa(V(px(d), fy(y), 0), N, (t) => t.tag === 'pano' && t[0].p.z * n > 0)); if (P.every(Boolean)) fita('saiote', 'bordado', P, larg, 1.2, w, { n: N }); } };
  pano([[[0, 548, 171], [15, 548, 171], [31, 550, 173], [46, 554, 179]], [[0, 600, 167], [15, 600, 167.5], [30, 601, 170], [45, 602, 175]], [[0, 650, 164], [14, 650, 165], [29, 650, 168], [43, 650, 173]], [[0, 700, 163], [14, 698, 164], [28, 696, 167], [41, 694, 172]], [[0, 756, 163], [13, 750, 164], [26, 743, 167], [39, 736, 171]], [[0, 789, 164], [2, 787, 164], [4, 785, 164.5], [6, 782, 165]]], PF, 0.5, { meio: true });
  barra([[45, 556, 179], [44, 602, 174.5], [42.5, 650, 172.5], [40.5, 694, 171.5], [38, 735, 170.5], [0, 789, 163.5]], PF, Z);
  pano([[[0, 546, 309], [18, 546, 308], [36, 547, 305], [54, 549, 298]], [[0, 610, 314], [18, 610, 313], [36, 609, 310], [53, 608, 303]], [[0, 670, 319], [18, 668, 318], [35, 666, 315], [52, 664, 308]], [[0, 740, 325], [17, 734, 324], [34, 727, 321], [51, 719, 314]], [[0, 787, 330], [2, 785, 330], [4, 783, 329.5], [6, 781, 329]]], PM, 0.5, { meio: true });
  barra([[53, 551, 298], [52, 608, 303], [51, 664, 308], [50, 719, 314], [0, 787, 330.5]], PM, Z.clone().negate());
  pano([[[42, 556, 301], [52, 556, 299], [62, 558, 293], [70, 562, 284]], [[56, 640, 306], [70, 642, 303], [84, 646, 296], [96, 650, 286]], [[69, 696, 309], [86, 700, 306], [104, 706, 299], [120, 712, 289]], [[82, 737, 311], [100, 746, 311], [122, 757, 306], [142, 762, 297]], [[140, 778, 311], [146, 783, 310], [151, 788, 308], [156, 793, 305]]], PL, 0.46);
  barra([[42, 557, 301.5], [56, 640, 306.5], [69, 696, 309.5], [82, 737, 311.5], [140, 778, 311.5], [156, 793, 305]], PL, Z.clone().negate());
  cor(PANOC(0.24)); for (const [l, w] of [[[[20, 742, 318], [55, 764, 312], [56, 778, 313], [20, 809, 320]], PM], [[[98, 742, 304], [152, 786, 297], [146, 834, 303], [122, 778, 306]], PL]]) par('saiote', 'forro', Object.fromEntries(l.map((q, i) => ['p' + i, q])), ['p0 p1 p2 p3'], w, [0, 0, -1], 0.01);
  borda([[[20, 688], [17, 712], [28, 722], [22, 736], [16, 728]], [[17, 728], [18, 748], [15, 768]], [[17, 748], [24, 738]]], PF, 1);
  borda([[[0, 706], [6, 728], [15, 742], [10, 752], [0, 762]], [[33, 688], [25, 700], [29, 715], [38, 712], [38, 700], [31, 704]], [[29, 715], [21, 740], [12, 758]], [[24, 722], [15, 736]]], PM, -1); borda([[[88, 684], [94, 698], [92, 714], [103, 722], [108, 712], [98, 706]], [[92, 714], [102, 734]], [[117, 730], [124, 744], [134, 748], [140, 760], [128, 738]]], PL, -1);
  for (const [l, g] of [[[[24, 628], [28, 642], [18, 654], [30, 666]], [0.6, 3, 3.4, 3]], [[[30, 666], [19, 675], [27, 681], [22, 692]], [3, 3, 3, 0.6]], [[[27, 657], [21, 672]], [2.4, 2.4]]]) fenda(l.map(([d, y]) => (pousa(V(px(d), fy(y), 0), Z, (t) => t.tag === 'pano') || dx([d, y, 165])).add(V(0, 0, px(1)))), g, PF, { alto: 1.6 });
  for (const [l, g] of [[[[33, 616], [28, 636], [40, 651], [30, 664], [38, 674], [30, 692]], [0.6, 3, 3.6, 3.4, 3, 0.6]], [[[41, 637], [30, 641]], [0.6, 3]], [[[40, 651], [43, 664], [36, 674]], [2, 2.6, 2]]]) fenda(l.map(([d, y]) => (pousa(V(px(d), fy(y), 0), Z.clone().negate(), (t) => t.tag === 'pano') || dx([d, y, 318])).add(V(0, 0, -px(1)))), g, PM, { n: Z.clone().negate(), alto: 1.6 });
  cor(ACESO(1)); for (const [a, b] of [[[0, 700], [6, 713]], [[6, 713], [-2, 722]], [[-2, 722], [2, 736]], [[0, 700], [-4, 712]], [[-4, 712], [2, 720]]]) fita('fendas', 'fenda', [a, b].map(([d, y]) => dx([d, y, 161.5])), 2.6, 1.6, PF, { n: Z, par: false });

  // ---------- coxa: chapas em V que sobem na frente ----------
  const COX = 'UpLeg', NOVE = [[0, 1.06], [0.56, 0.86], [1, 0.26], [1, -0.4], [0.5, -1], [-0.5, -1], [-1, -0.4], [-1, 0.26], [-0.56, 0.86]], sobe = [1, 0.35, -0.5, -0.35, 0, 0, -0.35, -0.5, 0.35], aro9 = (d, y, p, a, b, ap, w) => [NOVE.map(([u, v], i) => dx([d + u * a, y - sobe[i] * ap, p - v * b])), w];
  cor(PLACA(0.5)); loft('coxa', 'coxa', [aro9(66, 622, 234, 27, 42, 20, 'UpLeg:.8 Hips:.2'), aro9(67, 628, 234, 31, 46, 20, 'UpLeg:.85 Hips:.15'), aro9(72, 690, 233, 35, 47, 18, COX)]);
  cor(PLACA(0.54)); loft('coxa', 'coxa', [aro9(71, 648, 233, 32, 46, 18, COX), aro9(71, 652, 233, 36, 49.5, 18, COX), aro9(76, 716, 233, 36, 46, 14, COX)]);
  cor(PLACA(0.58)); loft('coxa', 'coxa', [aro9(74, 680, 233, 33, 45, 19, COX), aro9(74, 684, 233, 37.5, 49, 19, COX), aro9(77, 712, 233, 36.5, 45, 12, COX), aro9(78, 738, 235, 33, 38, 22, COX), aro9(78, 741, 235, 28, 32, 22, COX)]);
  cor(COURO(0.36)); loft('coxa', 'joelho', [oct(78, 716, 236, 28, 36, 'UpLeg'), oct(84, 746, 240, 29, 34, 'UpLeg:.85 Leg:.15'), oct(88, 772, 246, 29, 33, 'UpLeg:.5 Leg:.5'), oct(88, 798, 254, 29, 34, 'Leg:.8 UpLeg:.2'), oct(90, 826, 262, 30, 36, 'Leg')]);
  for (const [y, k, p] of [[752, 0.2, 241], [770, 0.45, 246], [788, 0.72, 251]]) { cor(COURO(0.44)); loft('canela', 'dobra', [[-7, 0.93], [-3, 1], [3, 1], [7, 0.93]].map(([h, q]) => oct(87, y + h, p, 30.5 * q, 36 * q, `UpLeg:${1 - k} Leg:${k}`))); }

  // ---------- joelheira ----------
  const JOE = 'UpLeg:.42 Leg:.58', JF = [0.12, 0, 1];
  cor(LACA(0.44)); par('joelheiras', 'aba', { t: [86, 721, 189], a: [113, 752, 226], b: [122, 745, 250], c: [117, 777, 241], d: [109, 792, 226], v: [98, 820, 220], e: [62, 799, 230], f: [51, 781, 236], g: [44, 760, 240], h: [62, 767, 216], i: [70, 748, 202], k: [94, 772, 196] }, ['t a k i +.08', 'a b c +.04', 'a c d k', 'k d v -.1', 'k v e h -.06', 'e f g h +.02', 'h i k'], JOE, JF, 0.05);
  cor(PLACA(0.58)); par('joelheiras', 'joelho', { t: [87, 731, 183], a: [114, 760, 216], b: [113, 784, 219], v: [97, 818, 211], e: [63, 773, 208], k: [95, 774, 178], f: [71, 748, 195] }, ['t a k +.04', 'f t k +.12', 'e f k +.06', 'a b k -.12', 'k b v -.2', 'k v e -.16'], JOE, JF, 0.04);
  lacre('joelheiras', [[60, 768, 211], [71, 746, 195], [87, 728, 182.5], [102, 745, 199], [116, 760, 219]], 6, JOE, { n: V(0.1, 0.1, 1), t: 0.6, alto: 5 });

  // ---------- greva ----------
  const CAN = 'Leg', gr = (y, d0, d1, f, t, w = CAN) => [NOVE.map(([u, v]) => dx([(d0 + d1) / 2 + u * (d1 - d0) / 2, y, (f + t) / 2 - v * (t - f) / 2])), w];
  cor(PLACA(0.52)); loft('canela', 'canela', [gr(796, 58, 120, 236, 290), gr(803, 54, 124, 233, 295), gr(836, 49, 131, 226, 311), gr(866, 60, 128, 231, 303), gr(896, 72, 125, 238, 296), gr(930, 78, 128, 241, 293), gr(954, 80, 135, 239, 297), gr(970, 80, 140, 238, 302), gr(974, 86, 134, 244, 296)]);
  cor(LACA(0.34)); par('canela', 'lado', { a: [51, 842, 270], b: [62, 846, 244], c: [80, 878, 250], d: [74, 892, 266] }, ['a b c d'], CAN, [-0.8, 0, 0.6], 0.02); cor(LACA(0.42)); par('canela', 'gola', { a: [66, 800, 238], b: [82, 812, 229], c: [103, 824, 222], d: [122, 786, 256], e: [127, 806, 262], f: [105, 866, 230], g: [80, 842, 232], h: [66, 828, 240], i: [104, 832, 219] }, ['a b g h +.05', 'b c i f g', 'c d e i +.1', 'i e f -.06'], CAN, [0.2, 0, 1], 0.035); lacre('canela', [[65, 800, 238], [82, 811, 228], [103, 825, 220], [114, 804, 238], [123, 785, 257]], 5.4, CAN, { n: V(0.2, 0.1, 1), t: 0.62, alto: 4 });
  // friso do lado: nasce no alto, abre e desce até a boca do pé
  lacre('canela', [[121, 786, 262], [130, 812, 274], [132, 840, 284], [128, 866, 268], [125, 900, 261], [128, 934, 262], [135, 958, 268], [141, 984, 275]], 5, CAN, { c: [100, 268], alto: 3.4, t: 0.5 }); lacre('canela', [[70, 846, 240], [80, 872, 243], [87, 910, 246], [84, 946, 246], [81, 968, 252]], 2.6, CAN, { c: [102, 268], alto: 2.6, t: 0.56 });
  lacre('canela', [[110, 953, 238], [128, 962, 245], [141, 984, 274], [134, 972, 298], [108, 966, 305], [84, 972, 297], [80, 980, 268], [92, 976, 246]], 6, 'Leg:.9 Foot:.1', { c: [109, 270], fecha: true, alto: 5 });

  // ---------- ombreiras: o telhado de duas águas que sobe em ponta, a chapa funda com arabescos e as lamelas ----------
  const OMB = 'Arm:.5 Shoulder:.5', EIX = 268, CO = [104, EIX], vira = ([d, y, p, w]) => [d, y, 2 * EIX + 1 - p, w]; cor(COURO(0.22)); loft('braco', 'ombro', [oct(100, 298, 267, 26, 28, OMB), oct(110, 316, 267, 31, 34, OMB), oct(116, 346, 268, 26, 27, 'Arm:.8 Shoulder:.2'), oct(119, 364, 270, 24, 27, 'Arm')]);
  for (const [f, m] of [[1, (q) => q], [-1, vira]]) {
    const F = [0.35, 0.4, f], ps = (o) => Object.fromEntries(Object.entries(o).map(([n, q]) => [n, m(q)])), fi = (l) => l.map(m);
    cor(PLACA(0.6)); par('ombreiras', 'telhado', ps({ a: [77, 300, 207], b: [95, 327, 213], c: [107, 313, 224], d: [134, 298, 242], e: [164, 288, 255], t: [186, 266, EIX], g: [146, 270, EIX], h: [110, 257, EIX], i: [92, 266, 248], j: [96, 290, 222] }), ['i h j +.05', 'i j a +.02', 'a j b -.06', 'j c b -.03', 'h g d c j +.06', 'g t e d'], OMB, F, 0.03);
    cor(LACA(0.5)); par('ombreiras', 'gola', ps({ s: [91, 231, EIX], k: [106, 262, EIX], a: [73, 262, 232], f: [64, 303, 200], b: [95, 341, 206], i: [93, 264, 248], n: [78, 300, 206], c: [95, 326, 212], q: [80, 262, 236] }), ['s q i k +.08', 's a q -.12', 'a f n i q +.05', 'f b c n -.02'], OMB, F, 0.028);
    cor(LACA(0.54)); par('ombreiras', 'arco', ps({ a: [92, 332, 208], b: [110, 311, 222], c: [134, 296, 239], d: [163, 285, 253], t: [191, 260, EIX], e: [168, 298, 258], u: [178, 288, EIX], f: [136, 305, 243], g: [112, 320, 226], h: [98, 341, 212] }), ['a b g h', 'b c f g +.05', 'c d e f +.04', 'd t u e -.08'], OMB, F, 0.026);
    cor(PLACA(0.54)); par('ombreiras', 'funda', ps({ a: [100, 322, 212], b: [130, 306, 232], c: [160, 302, EIX], d: [178, 336, EIX], t: [186, 355, EIX], e: [164, 345, 244], f: [130, 344, 225], g: [106, 332, 214], m: [140, 322, 232] }), ['a b m g', 'b c m +.04', 'c d e m +.02', 'd t e -.06', 'g m f -.04', 'm e f -.02'], OMB, F, 0.026);
    lacre('ombreiras', fi([[95, 339, 207], [107, 332, 213], [118, 338, 218], [130, 347, 223], [163, 348, 243], [188, 358, EIX]]), 6, OMB, { c: CO, alto: 4 });
    // arabescos: pousados na chapa, vistos de frente (ou de trás)
    const n = V(0, 0, f), p3 = (d, y, tag) => { const q = pousa(V(px(d), fy(y), 0), n, (t) => t.tag === tag && (t[0].p.z - pz(EIX)) * f > -0.02); return q && q.add(V(0, 0, f * px(0.6))); }, arab = (l, g, tag) => { const P = l.map(([d, y]) => p3(d, y, tag)); if (P.every(Boolean)) { cor(LACA(0.6)); fita('ombreiras', 'arabesco', P, g, 1.6, OMB, { n }); } };
    arab([[142, 277], [134, 278], [122, 273], [109, 272], [104, 277], [106, 285], [112, 290], [119, 289]], [0.8, 2.6, 3, 3, 3.2, 3, 2.4, 0.8], 'telhado'); arab([[114, 285], [117, 281], [126, 280], [132, 286], [134, 292]], [0.8, 2.4, 3, 3.4, 3.4], 'telhado'); arab([[102, 304], [100, 311], [93, 313], [87, 309], [87, 302], [93, 299], [100, 302], [104, 308]], [2.6, 3, 3, 3, 3, 3, 2.6, 0.8], 'telhado');
    arab([[131, 312], [139, 316], [144, 324], [146, 332], [152, 338]], [0.8, 2.6, 3.2, 3.2, 1.6], 'funda'); arab([[150, 322], [154, 319], [158, 324], [158, 332], [153, 338]], [0.8, 2.4, 3, 3, 1.6], 'funda'); }
  // de lado: as volutas da chapa funda, junto da quina
  { const lado = (p, y) => pousa(V(0, fy(y), pz(p)), X, (t) => t.tag === 'funda'); for (const [m, g] of [[(p) => p, 1], [(p) => 2 * EIX + 1 - p, -1]]) { const P = [[251, 318], [256, 316], [260, 322], [257, 331], [250, 334], [245, 328]].map(([p, y]) => lado(m(p), y)); if (P.every(Boolean)) { cor(LACA(0.6)); fita('ombreiras', 'arabesco', P, [0.8, 2.4, 3, 3, 2.6, 0.8], 1.6, OMB, { n: X }); } void g; } }
  const LM = 'Arm:.78 Shoulder:.22'; for (const [y, d, a, b, t] of [[392, 128, 44, 31, 0.44], [371, 124, 46, 34, 0.46], [349, 119, 49, 37, 0.5]]) { const an = (h, k) => [[-0.2, -1.02, 0], [0.45, -0.9, 0.35], [0.88, -0.42, 0.7], [1.04, 0, 1], [0.88, 0.42, 0.7], [0.45, 0.9, 0.35], [-0.2, 1.02, 0]].map(([u, v, q]) => [d + u * a * k, y + h + q * 13 * (h > 0 ? 1 : 0.5), 271 + v * b * k]); cor(PLACA(t)); chapa('braco', [an(-8, 0.86), an(4, 0.95), an(14, 1)], { w: LM, esp: 0.016, bisel: 0.003, borda: PLACA(0.3), tag: 'lamela', oca: true, forro: PLACA(0.14) }); lacre('braco', an(13.5, 1.005), 5, LM, { c: [d, 271], alto: 3.4 }); lacre('braco', [an(-7, 0.87)[0], an(13, 1)[0]], 4.4, LM, { n: V(0.1, 0, 1), alto: 3 }); }

  // ---------- braço ----------
  cor(COURO(0.34)); loft('braco', 'miolo', [oct(117, 350, 270, 25, 31, 'Arm'), oct(131, 400, 276, 25, 30, 'Arm'), oct(141, 430, 280, 24, 29, 'Arm:.75 ForeArm:.25'), oct(147, 448, 281, 24, 29, 'Arm:.45 ForeArm:.55'), oct(150, 470, 276, 23, 27, 'Arm:.1 ForeArm:.9'), oct(154, 496, 264, 22, 25, 'ForeArm')]);
  for (const [y, d, p, a, b, t] of [[354, 116, 270, 26, 32, 0.24], [370, 120, 271, 27.5, 33.5, 0.3], [387, 125, 273, 28, 34, 0.34], [403, 130, 275, 28, 33.5, 0.38], [418, 135, 277, 27, 32, 0.34]]) { cor(PLACA(t)); loft('braco', 'gomo', [[-11, 0.9], [-8, 0.98], [6, 1.02], [10, 0.93]].map(([h, k]) => aro9(d + h * 0.3, y + h, p, a * k, b * k, 4, 'Arm'))); }
  cor(PLACA(0.6)); par('braco', 'cotovelo', { a: [135, 419, 305], b: [151, 414, 303], c: [167, 434, 300], d: [161, 468, 299], e: [146, 465, 303], f: [132, 442, 303], g: [141, 422, 312], h: [153, 419, 311], i: [159, 440, 310], j: [147, 444, 313] }, ['a b h g +.06', 'b c i h -.04', 'g h i j +.1', 'f a g j -.02', 'j i c d -.12', 'e f j -.08', 'd e j -.14'], 'Arm:.5 ForeArm:.5', [0, 0, -1], 0.05);
  const AB = 'ForeArm'; for (const [y, d, p, a, b, t] of [[464, 148, 276, 25.5, 28, 0.36], [484, 151, 268, 26.5, 28.5, 0.44], [504, 156, 258, 25, 27, 0.4], [523, 161, 248, 22.5, 25, 0.44], [538, 165, 240, 20, 23, 0.38]]) { cor(LACA(t)); loft('antebraco', 'gomo', [[-11, 0.92], [-8, 1], [8, 0.99], [11, 0.9]].map(([h, k]) => oct(d + h * 0.22, y + h, p - h * 0.5, a * k, b * k, AB, { incl: 3 }))); }
  cor(PLACA(0.58)); loft('antebraco', 'pulseira', [oct(168, 537, 239, 21, 24, AB), oct(168.5, 539, 238, 24.5, 27, AB), oct(172, 554, 231, 23.5, 25, AB), oct(172, 557, 230, 19, 21, AB)]);
  cor(COURO(0.3)); loft('antebraco', 'pulso', [oct(170, 548, 234, 18, 20, 'ForeArm:.8 Hand:.2'), oct(172.5, 564, 228, 17, 19, 'ForeArm:.4 Hand:.6'), oct(173, 580, 227, 17, 19, 'Hand')]);
  // braçal: chapa comprida por fora do antebraço, com duas pontas no cotovelo
  quadro('antebraco', [[163, 440, 254], [156, 471, 229], [170, 495, 220], [176, 526, 208], [178, 552, 200], [199, 572, 219], [192, 560, 243], [188, 530, 272], [184, 490, 298], [182, 451, 297], [176, 420, 282]], AB, { crista: [[180, 448, 262], [178, 472, 240], [185, 494, 230], [190, 520, 218], [194, 542, 212], [197, 556, 220], [198, 546, 234], [198, 522, 256], [197, 492, 276], [193, 460, 284], [186, 442, 276]], larg: 4.6, esp: 13, alto: 3, fundo: 2, tom: 0.56, tomO: 0.52, miolo: [152, 0, 262], ouro: LACA });
  cor(LACA(0.44)); par('antebraco', 'ponta', { a: [188, 406, 304], b: [180, 446, 282], c: [186, 476, 272], d: [197, 452, 298], e: [194, 500, 276], m: [193, 452, 284] }, ['a b m +.1', 'b c m', 'c e m -.06', 'e d m -.04', 'd a m +.02'], AB, [1, 0, 0.2], 0.03);
  cor(PLACA(0.5)); rocha('antebraco', 'espora', comP([[170, 420, 327], [160, 442, 299], [182, 440, 298], [180, 480, 298], [162, 476, 298], [172, 456, 316], [176, 446, 312]], AB)); cor(LACA(0.62)); for (const l of [[[241, 462], [236, 470], [242, 478], [237, 484]], [[272, 490], [268, 506]]]) risca('antebraco', l, 2.4, AB, { lado: 1, alto: 1.4, serve: (t) => t.tag === 'campo' });
  cor(PLACA(0.58)); rocha('antebraco', 'punho', comP([[188, 551, 199], [196, 538, 232], [188, 577, 240], [190, 578, 212], [203, 558, 222], [178, 556, 204], [180, 560, 238], [180, 574, 226]], 'ForeArm:.6 Hand:.4'));

  // ---------- pés: desenhados na pose T, apontados para a frente (u para fora, v para a ponta, h do chão), em pixels ----------
  estado.folha = null; const Fo = onde('Foot'); Fo.x -= CX; const pe = (u, h, v) => V(Fo.x + px(u), px(h), Fo.z + px(v));
  const fatia = (v, a, h0, h1, w, { q = 0.6, t = 0.7, sobe = 0, u = 0 } = {}) => [[[-1, 0], [-1, q], [-t, 1], [t, 1], [1, q], [1, 0]].map(([x, y]) => pe(u + x * a, h0 + y * (h1 - h0), v + y * sobe)), w];
  cor(LACA(0.32)); loft('pe', 'miolo', [fatia(-20, 21, 3, 56, 'Foot'), fatia(0, 23, 3, 64, 'Foot'), fatia(30, 25, 3, 50, 'Foot'), fatia(56, 27, 3, 37, 'Foot:.6 ToeBase:.4'), fatia(70, 26, 3, 32, 'ToeBase')]); cor(LACA(0.38)); loft('pe', 'miolo', [[84, 25, 'Leg:.8 Foot:.2'], [66, 27, 'Foot:.7 Leg:.3'], [44, 27, 'Foot']].map(([h, r, w]) => [OITO(0.5).map(([a, b]) => pe(a * r, h, b * r * 1.05)), w]));
  cor(PLACA(0.46)); loft('pe', 'calcanhar', [fatia(-34, 20, 0, 16, 'Foot', { t: 0.9 }), fatia(-30, 26, 0, 20, 'Foot', { t: 0.9 }), fatia(2, 28, 0, 18, 'Foot', { t: 0.9 }), fatia(6, 25, 0, 14, 'Foot', { t: 0.9 })]); cor(PLACA(0.56)); loft('pe', 'calcanhar', [fatia(-32, 18, 17, 52, 'Foot', { t: 0.7, sobe: 6 }), fatia(-27, 24, 17, 58, 'Foot', { t: 0.62, sobe: 6 }), fatia(-10, 26, 17, 48, 'Foot', { t: 0.7 }), fatia(-2, 24, 17, 36, 'Foot', { t: 0.7 })]);
  for (const [v, h, a, t] of [[14, 74, 27, 0.5], [34, 62, 28.5, 0.58]]) { cor(PLACA(t)); loft('pe', 'tira', [[-12, 0.92, 4], [-9, 1, 2], [7, 1.02, -6], [10, 0.94, -10]].map(([k, q, s]) => [[[-1, 14], [-1, 30], [-0.62, h - 14], [0, h], [0.62, h - 14], [1, 30], [1, 14]].map(([x, y]) => pe(x * a * q, y * (x ? 1 : 1) + s, v + k + (y / h) * 6)), 'Foot'])); }
  cor(PLACA(0.6)); loft('pe', 'bico', [[56, 30, 36, 0.94], [60, 32.5, 41, 1], [88, 31, 33, 1], [112, 21, 20, 1], [130, 10, 9, 1], [142, 1.5, 2.5, 1]].map(([v, a, h, k]) => [[[-1, 0], [-1, 0.42], [-0.45, 0.8], [0, 1.06], [0.5, 0.8], [1, 0.42], [1, 0]].map(([x, y]) => pe(x * a * k - (v > 100 ? (v - 100) * 0.05 : 0), y * h * k, v)), v < 70 ? 'Foot:.35 ToeBase:.65' : 'ToeBase'])); cor(PLACA(0.5)); rocha('pe', 'garra', [pe(31, 2, 74), pe(31, 20, 76), pe(22, 2, 96), pe(24, 16, 96), pe(37, 3, 104), pe(27, 2, 112)], 'ToeBase'); rocha('pe', 'garra', [pe(-29, 2, 80), pe(-28, 16, 82), pe(-18, 2, 104), pe(-20, 12, 100), pe(-30, 2, 110)], 'ToeBase');

  // ---------- mãos: luvas escuras de dedos carmesins com garras; `abre` leva cada ponto para a mão aberta da pose T ----------
  const fechada = matrizesPunho({ J, onde, MAO, CX, troca }), maos = criarPose(fechada), H = onde('Hand'); H.x -= CX; estado.folha = maos.abre;
  const m3 = (a, b, c) => V(H.x + px(a), H.y + px(b), H.z + px(c)), aro = (a, l, w = 'Hand', k = 1) => [l.map(([c, b]) => m3(a, b * k, c * k)), w];
  cor(COURO(0.4)); const palma = [[25, 11], [22, 20], [-20, 20], [-26, 11], [-25, -7], [-17, -14], [17, -14], [25, -7]]; loft('mao', 'mao', [aro(0, palma, 'Hand:.8 ForeArm:.2', 0.82), aro(6, palma), aro(40, palma), aro(50, palma, 'Hand', 0.88)]);
  cor(PLACA(0.58)); malha('mao', 'dorso', pts({ a: m3(8, 21, 20), b: m3(8, 21, -20), c: m3(26, 25, -26), d: m3(26, 25, 27), e: m3(40, 23, -26), f: m3(40, 23, 27), m: m3(12, 27, 0), n: m3(38, 28, 0) }), ['a b m +.05', 'a m n f d', 'b c e n m -.06'], 'Hand', { frente: [0, 1, 0], funda: 0.02 });
  for (const [c, t] of [[21.5, 13], [7, 15], [-7.5, 15], [-22, 13]]) { cor(PLACA(0.66)); rocha('mao', 'presa', [m3(36, 22, c - 7), m3(36, 22, c + 7), m3(36, 29, c), m3(38, 16, c), m3(40 + t, 17, c - 1)], 'Hand'); }
  MAO.dedos.forEach(([n, k, t], i) => { const c = k * 14.4, no = ([a, b]) => [DEDO[0][0] + (a - DEDO[0][0]) * t, DEDO[0][1] + (b - DEDO[0][1]) * t]; for (let f = 0; f < 3; f++) { const A = no(DEDO[f]), B = no(DEDO[f + 1]), dir = [B[0] - A[0], B[1] - A[1]], q = Math.hypot(...dir), u = [dir[0] / q, dir[1] / q], nf = [-u[1], u[0]], e = [8.8, 8, 7][f], r = [7.2, 6.9, 6.2][f], at = (s, h, z) => m3(A[0] + u[0] * s + nf[0] * h, A[1] + u[1] * s + nf[1] * h, c + z), sec = (s, g) => [[-0.55, -1], [0.3, -1], [1, -0.55], [1, 0.55], [0.3, 1], [-0.55, 1]].map(([h, z]) => at(s, h * e * g, z * r * g)); cor(f ? LACA([0, 0.44, 0.38][f] + (i % 2) * 0.05) : COURO(0.42 + (i % 2) * 0.04)); loft('mao', 'dedo', [[sec(f ? -4 : -7, 0.72), `Hand${n}${f + 1}`], [sec(f ? -1.5 : -3, 1), `Hand${n}${f + 1}`], [sec(q - 3, 1), `Hand${n}${f + 1}`], [sec(q + (f === 2 ? 3 : 1), 0.74), `Hand${n}${f + 1}`]]); if (f === 2) { cor(LACA(0.28)); rocha('mao', 'garra', [at(q - 4, e * 0.9, -4), at(q - 4, e * 0.9, 4), at(q - 2, -1, 0), at(q + 16, e * 0.1, 0), at(q + 4, e * 0.8, 0)], `Hand${n}3`); } } });
  { const P = MAO.polegar.map((q) => q.map((v) => v * ESC)); for (let f = 0; f < 3; f++) { const a = m3(...P[f]), b = m3(...P[f + 1]), d = b.clone().sub(a), q = d.length(); d.normalize(); const U = Z.clone().addScaledVector(d, -d.z).normalize(), W = d.clone().cross(U), r = [9.6, 8.6, 7.4][f], sec = (s, g) => OITO(0.5).map(([x, y]) => a.clone().addScaledVector(d, s).addScaledVector(U, px(x * r * g)).addScaledVector(W, px(y * r * g))), w = f ? `HandThumb${f + 1}` : 'Hand:.3 HandThumb1:.7'; cor(f ? LACA(0.4 + f * 0.04) : COURO(0.44)); loft('mao', 'polegar', [[sec(-px(3), 0.75), w], [sec(0, 1), w], [sec(q - px(2), 1), w], [sec(q + px(2), 0.72), w]]); if (f === 2) { cor(LACA(0.28)); rocha('mao', 'garra', [a.clone().addScaledVector(d, q - px(3)).addScaledVector(U, px(5)), a.clone().addScaledVector(d, q - px(3)).addScaledVector(U, -px(5)), a.clone().addScaledVector(d, q - px(3)).addScaledVector(W, px(5)), a.clone().addScaledVector(d, q - px(3)).addScaledVector(W, -px(5)), a.clone().addScaledVector(d, q + px(16))], w); } } }
  estado.folha = null;

  // ---------- katana, na pose T: atravessada no punho direito, com a ponta para a frente. (g para o lado do corte, h de grossura, s ao longo dela, em px a partir da mão) ----------
  const corpo = tris.splice(0), HK = H.clone().add(PEGA); HK.x *= -1; const hz = (g, h, s) => HK.clone().add(V(-px(g), px(h), px(s))), KW = 'Lanca', so = { par: false }, roda = (s, a, b, n = 8, giro = 0) => [Array.from({ length: n }, (_, i) => { const t = (i + giro) / n * Math.PI * 2; return hz(Math.cos(t) * a, Math.sin(t) * b, s); }), KW];
  cor(COURO(0.3)); loft('katana', 'cabo', [roda(-92, 9.4, 7.4), roda(-60, 10, 8), roda(0, 10.2, 8.2), roda(26, 10.6, 8.4)], so);
  for (const f of [1, -1]) for (let i = 0; i < 9; i++) { const s = -84 + i * 12.4; cor(i % 2 ? COURO(0.46) : OUROF(0.44)); rocha('katana', 'tranca', [hz(-6, f * 5.6, s), hz(0, f * 9.6, s - 5), hz(6, f * 5.6, s), hz(0, f * 9.6, s + 5), hz(0, f * 5, s)], KW, so); }
  cor(OUROF(0.5)); loft('katana', 'pomo', [roda(-90, 11, 9, 4, 0.5), roda(-96, 14, 12, 4, 0.5), roda(-102, 14, 12, 4, 0.5), roda(-122, 0.8, 0.8, 4, 0.5)], so);
  // guarda: duas garras de laca que se curvam para a lâmina
  cor(LACA(0.4)); loft('katana', 'guarda', [roda(24, 14, 11, 6), roda(30, 21, 13, 6), roda(42, 22, 13, 6), roda(52, 15, 9, 6)], so);
  for (const l of [1, -1]) { cor(LACA(0.46)); mecha('katana', 'garra', [hz(l * 12, 0, 34), hz(l * 30, 0, 30), hz(l * 42, 0, 44), hz(l * 40, 0, 76)], [9, 9.5, 8, 0.5], Y, KW, { par: false, grosso: 0.8 }); cor(LACA(0.36)); mecha('katana', 'garra', [hz(l * 24, 0, 30), hz(l * 33, 0, 22), hz(l * 37, 0, 12)], [5, 4.6, 0.5], Y, KW, { par: false, grosso: 0.8 }); }
  { // lâmina: fio claro em chanfro, miolo de aço escuro com o veio aceso e os dentes junto da guarda
    const FIOL = [[0, 448], [18, 420], [30, 386], [35, 352], [39, 330], [33, 322], [31, 300], [34, 276], [36, 240], [35, 180], [34, 128], [36, 112], [29, 104], [33, 92], [26, 82], [22, 56]].map(([g, s]) => [g - 17, s]), COSTA = [[-17, 448], [-17, 400], [-17, 350], [-17, 300], [-17, 240], [-17, 180], [-17, 128], [-19, 116], [-13, 108], [-20, 94], [-13, 80], [-14, 56]];
    // miolo: de costa a costa, mais alto no meio
    const cont = [...FIOL, ...COSTA.slice(1).reverse()], den = cont.map(([g, s], i) => { const fio = i < FIOL.length; return [fio ? Math.max(-15, g - (s > 400 ? 9 : 10)) : g + 4, s > 440 ? 428 : s]; });
    for (const f of [1, -1]) { const P = {}, FA = []; cont.forEach(([g, s], i) => { P['f' + i] = hz(g, 0, s); P['d' + i] = hz(den[i][0], f * 5, den[i][1]); }); for (let i = 0; i < cont.length; i++) { const j = (i + 1) % cont.length; if (i === FIOL.length - 1) continue; FA.push(`f${i} f${j} d${j} d${i} ${(i < FIOL.length ? '+' : '-') + (0.06 + (i % 3) * 0.02).toFixed(2)}`); } cor(PRATA(0.66)); malha('katana', 'gume', P, FA, KW, { par: false, frente: [0, f, 0], funda: px(5) }); }
    cor([0.55, 0, 0.56, 0.8]); loft('katana', 'miolo', [-6, -4.6, 4.6, 6].map((h, i) => [den.map(([g, s]) => hz(g * (i % 3 ? 1 : 0.8) - (i % 3 ? 0 : 1), h, i % 3 ? s : lerp(240, s, 0.985))), KW]), so);
    for (const f of [1, -1]) {
      cor(LACA(0.46)); malha('katana', 'veio', Object.fromEntries([[-9, 52], [9, 52], [12, 82], [6, 104], [9, 122], [1, 160], [-7, 122], [-4, 104], [-11, 82], [0, 86]].map(([g, s], i) => ['p' + i, hz(g, f * (i === 9 ? 10 : 7), s)])), ['p0 p1 p9 +.06', 'p1 p2 p9', 'p2 p3 p9 -.06', 'p3 p4 p5 p6 p7 p9', 'p7 p8 p9 +.06', 'p8 p0 p9 +.1'], KW, { par: false, frente: [0, f, 0], funda: px(3) });
      cor(ACESO(1)); rocha('fendas', 'fenda', [hz(0, f * 9, 54), hz(6, f * 9, 72), hz(-6, f * 9, 72), hz(0, f * 9, 96), hz(0, f * 12.5, 72)], KW, so);
      const zz = [[0, 150], [4, 164], [-3, 176], [3, 192], [-4, 206], [2, 220], [-2, 236], [4, 250], [-2, 266], [3, 282], [-1, 300], [3, 316], [0, 340]]; cor(ACESO(1)); loft('fendas', 'fenda', zz.map(([g, s], i) => { const r = i && i < zz.length - 1 ? 2.6 + (i % 3) * 0.7 : 0.4; return [[[-r, 5.4], [0, 7.6], [r, 5.4], [0, 5]].map(([a, h]) => hz(g + a, f * h, s)), KW]; }), so); } }
  const arma = tris.splice(0); tris.push(...corpo); estado.corta = null; estado.mix = null;

  // o traço usa os blocos inteiros, antes de sumirem as faces escondidas, na pose em que foram desenhados
  const SLOT = /^(chifres|flor|ombreiras|cinturao|placas|saiote|joelheiras|katana|fendas)$/, semLado = (p) => p.replace(/[ED]$/, ''); for (const t of [...tris, ...arma]) if (SLOT.test(semLado(t.peca))) t.peca = semLado(t.peca);
  const dele = tris.filter((t) => !SLOT.test(t.peca)), equipamento = [...tris.filter((t) => SLOT.test(t.peca)), ...arma]; tris.length = 0; tris.push(...dele);
  const inteiros = [...tris, ...equipamento].map((t) => Object.assign([...t], { vol: t.vol, zona: t.zona, peca: t.peca, tag: t.tag, lado: t.reduce((s, v) => s + v.p.x, 0) })), naFolha = criarPose(new Map([...M].map(([j, m]) => [j, fechada.has(j) ? m.clone().multiply(fechada.get(j)) : m])));
  naFolha.marca(inteiros); const mem = (t) => (/^(mao|antebraco)/.test(t.peca) ? 'm' + (t.lado > 0 ? 'E' : 'D') : t.peca === 'katana' ? 'k' : t.peca === 'saiote' ? 's' : ''), ombro = (t) => /^(braco|ombreiras)/.test(t.peca), FINO = /friso|cravo|presa|barra|dedo|garra|petala|mascara|tranca|joia|orelha/;
  const tracos = tracar(inteiros.filter((t) => !/fendas/.test(t.peca) && !/arabesco|bordado|cravo/.test(t.tag)), { junto: (a, b) => mem(a) === mem(b) || ombro(a) || ombro(b), slot: (t) => (SLOT.test(t.peca) ? t.peca : null), largura: (a, b) => (a.peca === 'cabeca' || a.peca === 'flor' ? 0.5 : FINO.test(a.tag) || FINO.test(b.tag) ? 0.5 : /moldura|campo/.test(a.tag) && /moldura|campo/.test(b.tag) ? 0.7 : 0.9), abreDir: naFolha.abreDir });
  esconder(tris);
  const n0 = tris.length; tris.push(...equipamento); maos.marca(tris, (t) => /^mao/.test(t.peca)); facetar(tris, 12); sombrear(tris.filter((t) => t.peca !== 'katana' && t.peca !== 'fendas')); sombrear(tris.filter((t) => t.peca === 'katana')); for (const t of tris) t.forEach((v) => { v.ao ??= 1; }); pincelar(tris, naFolha);
  for (const t of tris) if (t[0].f) t.forEach((v) => { v.nt = maos.abreDir(t.nf, v.w); });
  return { corpo: tris.slice(0, n0), equipamento: tris.slice(n0), tracos };
}
