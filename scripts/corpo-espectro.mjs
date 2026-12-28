// O ESPECTRO (terceira forma do Kaelen): corpo de sombra magro, rosto que é só uma máscara branca facetada, capuz e manto, saiote rasgado ao vento e o braço esquerdo numa armadura de rocha com fendas acesas.
// Traçado sobre as folhas de quatro vistas (espectro-vistas.webp: vestido; espectro-corpo.webp: só o corpo); a cor de cada parte sai direto delas (scripts/folha-pintura.py, modo `direta`). A armadura está em espectro-armadura.mjs e a roupa em espectro-manto.mjs.
// Coordenadas em pixels da folha com 2000 px de largura: ver kit-folha.mjs. Ele flutua, com os pés em ponta: `SOLA` diz ao esqueleto quanto.
import * as T from 'three';
import { V, alisar, esconder, facetar, pincelar, sombrear, tracar } from './kit-blocos.mjs';
import { criarEsqueleto, criarPinceis, GRAU, lerp, sm, vestir } from './kit-folha.mjs';
import { exportaFaces } from './folha-faces.mjs';
import { criarAro, tabela } from './corpo-kaelen.mjs';
import { armaduraEspectro } from './espectro-armadura.mjs';
import { mantoEspectro, naSaia, SAIA } from './espectro-manto.mjs';

const ESC = 266, PERFIL = 1207, CHAO = 960, CX = 0.01;
/** Matérias do segundo canal da mistura (materiais.js, TRES.espectro): só mudam como a luz do jogo pega em cada uma. */
const M = { pano: 0, ferro: 0.2, sombra: 0.6 };
const EIXO = { Hips: [0, 552, 1207], Spine: [0, 490, 1203], Spine1: [0, 420, 1206], Spine2: [0, 350, 1217], Neck: [0, 290, 1230], Head: [0, 262, 1222], HeadTop_End: [0, 168, 1208] };
const PAR = { Shoulder: [24, 306, 1236], Arm: [74, 324, 1257], ForeArm: [115, 446, 1286], Hand: [148, 555, 1260], UpLeg: [36, 580, 1207], Leg: [39, 728, 1218], Foot: [36, 903, 1258] };
const DEDO = {
  Right: { Index: [[163, 597, 1231], [171, 614, 1229], [168, 632, 1224], [157, 649, 1220]], Middle: [[165, 600, 1243], [169, 619, 1241], [157, 635, 1237], [138, 643, 1232]], Ring: [[163, 599, 1255], [165, 616, 1254], [150, 627, 1249], [131, 633, 1244]], Pinky: [[160, 597, 1266], [160, 612, 1266], [147, 621, 1261], [130, 624, 1255]], Thumb: [[140, 568, 1238], [129, 582, 1227], [126, 597, 1220], [126, 614, 1214]] },
  Left: { Index: [[147, 602, 1238], [149, 617, 1234], [144, 632, 1230], [127, 655, 1226]], Middle: [[151, 605, 1252], [153, 621, 1249], [146, 635, 1245], [126, 653, 1240]], Ring: [[153, 604, 1265], [153, 619, 1262], [144, 632, 1259], [122, 643, 1254]], Pinky: [[152, 601, 1277], [151, 614, 1274], [142, 625, 1270], [122, 631, 1264]], Thumb: [[130, 566, 1240], [119, 579, 1227], [110, 597, 1218], [108, 620, 1213]] } };
const FECHA = { Index: [42, 50, 30], Middle: [44, 52, 30], Ring: [46, 52, 30], Pinky: [48, 50, 30], Thumb: [8, 20, 22] };
const EXTRAS = {
  LeftOmbreira: [PAR.Arm, 'LeftShoulder', 'LeftOmbreira'], RightOmbreira: [[-PAR.Arm[0], ...PAR.Arm.slice(1)], 'RightShoulder', 'RightOmbreira'], AbaD: [[-70, 340, 1250], 'RightOmbreira', 'RightOmbreira'],
  Capuz: [[0, 196, 1236], 'Head'], XaleF: [[0, 318, 1166], 'Spine2'], XaleT: [[0, 306, 1278], 'Spine2'], Losango: [[60, 512, 1170], 'Hips'], Tab1: [[0, 536, 1158], 'Hips'], Tab2: [[0, 618, 1156], 'Tab1'],
  ...Object.fromEntries(Object.entries(SAIA).flatMap(([n, u]) => [532, 634, 726].map((y, i) => [`Saia${n}${i + 1}`, [naSaia(u, y), i ? `Saia${n}${i}` : 'Hips']]))),
};
const ESQ = criarEsqueleto({ ESC, PERFIL, CHAO, CX, EIXO, PAR, PE: -6, SOLA: 38, DEDO, FECHA: { Left: FECHA, Right: FECHA }, extras: EXTRAS, mao: [17, -44, 18], meio: ['Ombreira'], giroMao: 6, giroAnte: 4 });
export const POSE = ESQ.POSE, ajustarOssos = ESQ.ajustarOssos;

// ---------- o corpo, por alturas ----------
/** Colete, por cima do peito: [y, meia largura, frente, costas]. */
const TRONCO = [[288, 34, 1204, 1256], [298, 54, 1194, 1268], [308, 66, 1184, 1274], [320, 72, 1174, 1278], [336, 75, 1166, 1278], [354, 75, 1161, 1276], [372, 74, 1159, 1272], [390, 70, 1158, 1267], [410, 66, 1158, 1261], [428, 66, 1157, 1257], [443, 68, 1156, 1257], [452, 64, 1158, 1252], [462, 61, 1160, 1248]];
/** Bacia, por baixo do saiote. */
const BACIA = [[480, 54, 1163, 1244], [506, 60, 1160, 1249], [536, 68, 1160, 1255], [566, 72, 1163, 1252], [592, 72, 1167, 1249], [606, 62, 1174, 1244]];
/** Perna: [y, d, p, meia largura, meia espessura]. O pano enruga acima do joelho e estufa na barra, que a faixa da canela prende. */
const PERNA = [[572, 36, 1207, 33, 42], [600, 38, 1206, 34, 43], [632, 38.5, 1206, 32.5, 40], [658, 38, 1208, 28.5, 36], [682, 36, 1210, 25.5, 32], [699, 36, 1213, 26, 32], [707, 36.5, 1213, 27, 33], [716, 37.5, 1215, 25, 31], [724, 38, 1220, 26, 33], [742, 40, 1229, 28, 36], [758, 41, 1236, 32, 36], [768, 41.5, 1240, 33, 36], [777, 42, 1243, 31, 34], [787, 42, 1246, 31, 34], [795, 42, 1248, 28, 31], [800, 42, 1249, 23, 26]];
const CANELA = [[788, 42, 1249, 25, 28], [799, 42, 1250, 27, 30.5], [806, 42.5, 1251, 26.5, 30.5], [820, 42, 1253, 24, 28], [836, 41, 1254, 20.5, 25.5], [852, 39, 1255, 18, 22.5], [870, 37, 1256, 15.5, 20], [888, 35.5, 1258, 14.5, 18.5], [899, 35, 1259, 15, 19.5]];
/** Bota, do cano ao bico: [frente [p, y], trás [p, y], d, meia largura]. */
const PE_ = [[[1243, 899], [1277, 896], 35, 15.5], [[1240, 907], [1283, 903], 35, 18], [[1243, 917], [1281, 912], 34.5, 16], [[1242, 928], [1287, 926], 33.5, 16.5], [[1238, 944], [1293, 942], 32, 17.5], [[1234, 958], [1284, 957], 31, 18.5], [[1229, 971], [1266, 975], 30, 20.5], [[1223, 984], [1250, 990], 29, 21], [[1215, 997], [1236, 1004], 28, 16.5], [[1212, 1005], [1222, 1010], 27.5, 9]];
/** Braço de sombra: [y, d (para fora), p, meia largura, meia espessura]. */
const BRACO = [[300, 58, 1252, 8, 12], [307, 63, 1254, 18, 19], [319, 68, 1257, 23, 27], [334, 74, 1259, 24, 31], [350, 78, 1260, 24, 32.5], [365, 81, 1262, 21.5, 28], [380, 86, 1268, 20.5, 25.5], [400, 89.5, 1272, 23, 25.5], [420, 96, 1277, 20.5, 22.5], [438, 106, 1285, 19.5, 20], [452, 112, 1288, 21, 20.5], [470, 116.5, 1284, 22, 21.5], [486, 120, 1280, 21, 21], [502, 126, 1276, 18.5, 19], [520, 135, 1271, 15.5, 16], [540, 144.5, 1264, 14, 14.5], [554, 148.5, 1260, 13.5, 15]];

// ---------- onde cada ponto cai na folha ----------
const SOLTO = { F: ([d, y]) => [271 + d, y], T: ([d, y]) => [768 - d, y], E: ([, y, p]) => [p, y] }, gira = (c) => ([d, y, p]) => [271 + d + c * (p - 1207), y], outroLado = ([, y, p]) => [2966 - p, y];
/** A folha do rosto e do capuz (espectro-cabeca.webp) e as costas do capuz na folha da roupa. */
const KC = 4.04, LC = 2000 / 2172, NO_ROSTO = ([d, y]) => [(225 + d * KC) * LC, (552 + (y - 277) * KC) * LC], NA_ROUPA = ([d, y]) => [776 - d * 1.62, 25 + (y - 158) * 1.62];
/** O saiote, na folha da roupa: ali ele está sozinho, sem braço nem perna na frente. */
const NO_SAIOTE = { F: ([d, y]) => [262 + d * 1.25, 502 + (y - 508) * 1.246], T: ([d, y]) => [777 - d * 1.25, 502 + (y - 508) * 1.246], E: ([, y, p]) => [1120 + (p - 1158) * 1.27, 502 + (y - 508) * 1.246] };
const MAPA = {
  ecapuz: { F: SOLTO.F, T: NA_ROUPA, E: outroLado }, emasc: { F: NO_ROSTO }, egola: { F: gira(0.3), T: ([d, y]) => [766 - d, y], E: outroLado }, eveste: { F: gira(0.28), T: SOLTO.T, E: outroLado }, eaba: { F: ([d, y]) => [276 + d, y], T: SOLTO.T, E: outroLado },
  ecinto: { F: gira(0.32), T: ([d, y]) => [771 - d, y], E: SOLTO.E }, etabF: { F: ([d, y]) => [259 + d, y] }, esaia: NO_SAIOTE, etabT: { T: ([d, y]) => [768 - d, y] },
  ebraco: { F: ([d, y]) => [276 + d, y], T: ([d, y]) => [768 - d, y], E: outroLado }, eperna: { F: ([d, y]) => [265 + d, y], T: ([d, y]) => [767 - d, y], E: SOLTO.E }, ebota: { F: ([d, y]) => [271 + d, y], T: ([d, y]) => [767 - d, y], E: SOLTO.E },
}, ESPELHA = /^e(perna|bota)$/;
const vista = (v, P) => { const f = MAPA[P]?.[v] || SOLTO[v]; return ESPELHA.test(P) ? ([d, y, p]) => f([Math.abs(d), y, p]) : f; };
/** Cores do que é só geometria, do escuro ao claro. */
const CORES = { sombra: [[14, 13, 17], [30, 28, 35], [46, 44, 53], [64, 62, 73], [88, 86, 99], [118, 116, 132]], pano: [[18, 15, 21], [38, 33, 43], [58, 51, 64], [78, 69, 86], [102, 92, 112], [136, 126, 148]], ferro: [[10, 10, 11], [30, 30, 32], [54, 54, 57], [84, 84, 88], [122, 123, 128], [176, 178, 184]], prata: [[40, 38, 46], [84, 82, 92], [126, 124, 136], [164, 163, 175], [204, 204, 214], [236, 236, 243]], breu: [[7, 6, 9], [12, 11, 15], [20, 18, 24]] };

export function corpoEspectro({ J, CX, troca, folha = null, faces = process.env.FOLHA }) {
  const naFolha = ESQ.poseFolha(J), k = criarPinceis({ J, CX, troca, ESC, PERFIL, CHAO, pose: naFolha, COLUNA: [[552, 'Hips'], [490, 'Spine'], [420, 'Spine1'], [350, 'Spine2']] });
  const { tris, loft, px, dq, tinta, nova, pesos, so, par, pw, porAltura, coluna, malha, OITO, anel } = k, aro = criarAro(dq), PEITO = pw('Spine2');
  /** O que `f` desenhar leva a escala `nome` em vez da pintura da folha. `t(normal, vértice em pixels)`: de 0 (escuro) a 1 (claro). */
  const escala = (nome, f, t, materia = M.pano, calor = 0) => nova(null, () => { tinta(materia, 0.5, calor); const n0 = tris.length; f(); for (let i = n0; i < tris.length; i++) { const q = tris[i], n = q[1].s.clone().sub(q[0].s).cross(q[2].s.clone().sub(q[0].s)).normalize(); q.forEach((v, j) => { q[j] = { ...v, ladrilho: [nome, 0.5, T.MathUtils.clamp(t(n, px(v.s)), 0.02, 0.98)] }; }); } });
  const luz = (n) => 0.5 * n.y + 0.28 * n.z + 0.14 * Math.abs(n.x);
  /** Volta em torno do corpo: [y, meia largura, frente, costas], com `n` pontos. */
  const volta = (y, a, f, t, w, { n = 20, e = 0.82, m = 0.48, dy, rel = null } = {}) => anel(y, Array.from({ length: n / 2 + 1 }, (_, i) => { const g = i / (n / 2) * Math.PI, c0 = lerp(f, t, m), s = Math.sin(g), c = Math.cos(g), d = i === 0 || i === n / 2 ? 0 : a * s ** e, h = rel ? rel(d, y, c) : 0; return [d + h * s * 0.5, c0 - c * ((c > 0 ? c0 - f : t - c0) + h)]; }), w, dy);

  // ==================== CABEÇA ====================
  const CABE = pw('Head'), rosto = [[185, 1181, 13, 1183], [196, 1168, 26, 1182], [210, 1162, 32.5, 1186], [225, 1160, 34, 1190], [242, 1161, 30, 1190], [258, 1165, 21.5, 1187], [270, 1170, 13, 1184], [277.5, 1175, 7.5, 1181]];
  // a máscara: um miolo liso, dois planos que viram para o lado e uma quina na beira, como no estudo da cabeça
  nova('emasc', () => { tinta(M.pano, 0.45); const P = {}, f = []; rosto.forEach(([y, p, a, pb], i) => { for (const [n, u, q] of [['a', 0, 0], ['b', 0.3, 0.05], ['c', 0.68, 0.34], ['d', 1, 1]]) for (const s of n === 'a' ? [0] : [1, -1]) P[n + (s < 0 ? '~' : '') + i] = dq([s * a * u, y - (n === 'd' ? 0 : i === 0 ? 3 * (1 - u) : 0), lerp(p, pb, q)]); if (i) for (const s of ['', '~']) for (const [m, n] of [['a', 'b'], ['b', 'c'], ['c', 'd']]) { const A = m === 'a' ? m : m + s, B = n + s; f.push(`${A}${i - 1} ${B}${i - 1} ${B}${i} ${A}${i}`); } }); malha('cabeca', 'mascara', P, f, CABE, { ...so, funda: -0.03 }); });
  escala('breu', () => { // a touca, no escuro do capuz, e o pescoço
    loft('cabeca', 'touca', [[178, 20, 1184, 1226], [190, 31, 1184, 1244], [212, 35, 1188, 1252], [240, 33, 1190, 1250], [262, 26, 1184, 1244], [276, 20, 1180, 1246]].map(([y, a, f, t]) => volta(y, a, f, t, CABE, { n: 12 })), { ...so, cinta: true });
    loft('cabeca', 'pescoco', [[258, 23, 1196, 1246, 1], [280, 23, 1196, 1252, 0.5], [306, 27, 1192, 1262, 0]].map(([y, a, f, t, h]) => volta(y, a, f, t, pw(`Head:${h} Neck:${1 - h}`), { n: 12 })), { ...so, cinta: true }); }, (n) => 0.3 + 0.4 * luz(n));

  // ==================== TRONCO ====================
  const g_ = (u, s) => Math.exp(-((u / s) ** 2)), PEITORAL = [[34, 344, 36, 34, 0.1, 7], [20, 398, 22, 16, 0, 3.5], [20, 424, 22, 14, 0, 3], [50, 408, 18, 30, 0.2, 3]], DORSO = [[32, 336, 30, 30, 0.1, 5], [44, 380, 26, 40, -0.12, 6], [12, 410, 12, 48, 0, 4]];
  const relevo = (d, y, c) => { let h = 0; for (const [a, b, rx, ry, g, q] of c > 0 ? PEITORAL : DORSO) { const u = Math.abs(d) - a, v = y - b, m = ((u * Math.cos(g) + v * Math.sin(g)) / rx) ** 2 + ((v * Math.cos(g) - u * Math.sin(g)) / ry) ** 2; if (m < 1) h = Math.max(h, q * (1 - m) ** 0.75); } return (h - 3 * g_(d, 5) * sm(y, 320, 345)) * Math.min(1, Math.abs(c) * 1.6) * (1 - sm(y, 436, 450)); };
  nova('eveste', () => { tinta(M.pano, 0.5); loft('tronco', 'colete', [...TRONCO.slice(0, 5), [345, 75, 1163, 1277], [354, 75, 1161, 1276], [363, 75, 1159.5, 1274], [372, 74, 1159, 1272], [381, 72, 1158.5, 1270], ...TRONCO.slice(7)].map(([y, a, f, t]) => volta(y, a, f, t, y < 312 ? PEITO : coluna, { n: 28, e: 0.9, rel: relevo })), so); });
  escala('sombra', () => loft('quadril', 'bacia', BACIA.map(([y, a, f, t]) => volta(y, a, f, t, coluna, { n: 14 })), so), (n) => 0.2 + 0.3 * luz(n), M.sombra);

  // ==================== PERNAS ====================
  const COXA = (p) => { const [x, y] = px(p), s = x > 0 ? 'Left' : 'Right', h = 0.55 * (1 - sm(y, 560, 610)), c = sm(y, 704, 756); return pesos({ Hips: h, [s + 'UpLeg']: (1 - h) * (1 - c), [s + 'Leg']: (1 - h) * c }); };
  const PERNA_ = porAltura([0, '*Leg'], [899, '*Foot', 10]), DO_PE = (p) => { const [x, y] = px(p), s = x > 0 ? 'Left' : 'Right', c = 1 - sm(y, 894, 914), t = sm(y, 966, 992); return pesos({ [s + 'Leg']: c, [s + 'Foot']: (1 - c) * (1 - t), [s + 'ToeBase']: (1 - c) * t }); };
  nova('eperna', () => { tinta(M.pano, 0.5);
    loft('coxa', 'calca', PERNA.map(([y, d, p, a, b]) => aro(d, y, p, a, b, COXA, { n: 14, e: 0.92, dy: (u, v) => (y > 690 && y < 800 ? 5 * Math.cos(y * 0.21) * v + (y > 740 ? 7 * v : 0) + (y > 705 && y < 740 ? 3 * Math.sin(u * 2 + y) : 0) : 0) })), par); });
  nova('ebota', () => { tinta(M.pano, 0.5);
    // a canela, com quatro voltas de faixa: cada uma pisa um pouco em cima da de baixo
    const F = [[788, -1], [799, 1.6], [811, 2.2], [818, 0.3], [819, 1.7], [833, 1.7], [838, -0.3], [839, 1.3], [850, 1.1], [854, -0.4], [872, 0], [888, 0], [898, 0]]; loft('canela', 'cano', F.map(([y, g]) => { const [d, p, a, b] = tabela(CANELA, y); return aro(d, y, p, a + g, b + g, PERNA_, { n: 12, e: 0.9, dy: (u, v) => (y < 860 ? 5 * v * v - 5 : 0) + (y < 860 ? 6 * v : 0) * -1 }); }), par);
    loft('pe', 'bota', PE_.map(([f, t, d, a]) => { const F_ = dq([d, f[1], f[0]]), T_ = dq([d, t[1], t[0]]), m = F_.clone().lerp(T_, 0.5), W = F_.clone().sub(m), n = 12; return [Array.from({ length: n }, (_, i) => { const g = i / n * 2 * Math.PI, c = Math.cos(g), s = Math.sin(g); return m.clone().addScaledVector(W, Math.sign(c) * Math.abs(c) ** 0.8).add(V(Math.sign(s) * Math.abs(s) ** 0.8 * a / ESC, 0, 0)); }), DO_PE]; }), par); });
  escala('sombra', () => { // a sola e o salto
    const S = [[[1291, 946], 12], [[1283, 955], 17], [[1268, 976], 18], [[1251, 991], 20], [[1236, 1005], 16.5], [[1221, 1012], 8]], n = V(0, -0.78, -0.62), t = V(0, -0.62, 0.78);
    loft('pe', 'sola', S.map(([[p, y], a], i) => { const o = dq([lerp(32, 27.5, i / 5), y, p]); return [[[-1, -1.5], [1, -1.5], [1, 2.4], [-1, 2.4]].map(([u, h]) => o.clone().add(V(u * a / ESC, 0, 0)).addScaledVector(n, h / ESC)), DO_PE]; }), par);
    loft('pe', 'salto', [[0, 1], [7, 0.88]].map(([h, e]) => { const o = dq([31.5, 954, 1284]); return [[[-14, -9], [14, -9], [15, 7], [-15, 7]].map(([u, q]) => o.clone().add(V(u * e / ESC, 0, 0)).addScaledVector(t, q * e / ESC).addScaledVector(n, h / ESC)), DO_PE]; }), par); }, (n) => 0.18 + 0.3 * luz(n), M.sombra);

  // ==================== BRAÇO DE SOMBRA (direito) ====================
  const CIMA = porAltura([0, '*Arm'], [446, '*ForeArm', 20]), OMBRO = (p) => { const y = px(p)[1], w = CIMA(p), v = (w.get(J.RightArm) || 0) * 0.45 * (1 - sm(y, 300, 350)); if (v > 0.004) { w.set(J.RightArm, w.get(J.RightArm) - v); w.set(J.RightOmbreira, v); } return w; }, ANTE = porAltura([0, '*ForeArm'], [555, '*Hand', 10]);
  /** Músculos secos: [ângulo (0 = de fora, 90 = de trás, −90 = da frente, 180 = junto ao corpo), altura, abertura, meia altura, quanto salta]. */
  const MUSC = [[-40, 338, 46, 38, 4], [34, 338, 46, 38, 4], [0, 352, 40, 34, 3.4], [-86, 398, 46, 34, 5], [64, 394, 46, 38, 4.5], [0, 404, 26, 30, 2.5], [-30, 470, 34, 34, 4], [30, 478, 34, 36, 3.5], [100, 476, 44, 38, 3], [160, 470, 44, 40, 3.5]], incha = (g, y) => { let h = 0; for (const [g0, y0, a, b, q] of MUSC) { const u = ((g - g0) % 360 + 540) % 360 - 180, m = (u / a) ** 2 + ((y - y0) / b) ** 2; if (m < 1) h = Math.max(h, q * (1 - m) ** 0.7); } return h - 2.4 * sm(y, 316, 330) * (1 - sm(y, 500, 530)); };
  const noBraco = (g, y, h = 0) => { const [d, p, a, b] = tabela(BRACO, y), r = g * GRAU, m = incha(g, y) + h; return [-d - Math.cos(r) * (a + m), y, p + Math.sin(r) * (b + m)]; };
  nova('ebraco', () => { tinta(M.sombra, 0.5);
    loft('bracoD', 'braco', [300, 307, 318, 330, 342, 354, 364, 372, 381, 392, 404, 416, 428, 438, 448, 458, 468, 480].map((y) => [Array.from({ length: 16 }, (_, i) => dq(noBraco(i * 22.5 - 180, y, y > 470 ? -2 : 0))), OMBRO]), so);
    // a faixa do pulso: voltas atravessadas, que descem para fora
    const l = [[470, -2]]; [472, 487, 502, 517, 531, 544].forEach((y, i, L) => l.push([y, 2.4, i], [(L[i + 1] ?? 556) - 1.5, 1.2, i])); l.push([557, -3, 5]); loft('antebracoD', 'faixa', l.map(([y, h, i = 0]) => [Array.from({ length: 14 }, (_, j) => { const g = j / 14 * 360 - 180, q = noBraco(g, y, h), c = Math.cos(g * GRAU), s = Math.sin(g * GRAU); q[1] += (y > 548 ? 0.4 : 1) * (6 * c * (i % 2 ? -0.5 : 1) - 3 * s * (i % 2 ? -1 : 1)); return dq(q); }), ANTE]), so); });

  // ==================== MÃOS ====================
  /** Os dedos de uma mão, osso a osso, terminados em garra. `s`: 1 esquerda, −1 direita. `seg`: em segmentos soltos, com junta (a manopla). */
  const dedos = (s, peca, R, seg, ponta) => { const S = (s > 0 ? 'Left' : 'Right') + 'Hand', D = DEDO[s > 0 ? 'Left' : 'Right'], m = (a, b, t) => a.map((x, i) => lerp(x, b[i], t));
    for (const [n, r] of Object.entries(R)) { const pts = D[n].map(([d, y, p]) => [s * d, y, p]), w = (i, x) => () => pesos(i < 0 ? { [S]: 1 - x, [S + n + 1]: x } : { [S + n + (i + 1)]: 1 - x, [S + n + (i + 2)]: x }), [a, b, c, e] = pts;
      const anelDe = (P, i, q, x, lados = OITO(0.55)) => { const t = P[Math.min(i + 1, P.length - 1)].clone().sub(P[Math.max(i - 1, 0)]).normalize(), U = n === 'Thumb' ? V(0.5 * s, 0.3, 0.8) : V(0, 0, 1); U.addScaledVector(t, -U.dot(t)).normalize(); const W = t.clone().cross(U); return [lados.map(([u, v]) => P[i].clone().addScaledVector(U, u * r * q / ESC).addScaledVector(W, v * r * q / ESC)), x]; }, SEIS = [[1, 0], [0.5, 0.87], [-0.5, 0.87], [-1, 0], [-0.5, -0.87], [0.5, -0.87]];
      if (!seg) { const L2 = [[m(a, b, -0.5), 0.95, w(-1, 0.1)], [a, 1.08, w(-1, 0.6)], [m(a, b, 0.55), 0.86, w(0, 0)], [b, 1.02, w(0, 0.5)], [m(b, c, 0.55), 0.8, w(1, 0)], [c, 0.88, w(1, 0.5)], [m(c, e, 0.45), 0.6, w(2, 0)], [m(c, e, 1.08), 0.06, w(2, 0)]], P = L2.map(([q]) => dq(q)); loft(peca, 'dedo', L2.map(([, q, x], i) => anelDe(P, i, q, x, SEIS)), so); continue; }
      [[m(a, b, -0.35), b], [b, c]].forEach(([p0, p1], q) => { const P = [0.02, 0.14, 0.82, 1.02].map((t) => dq(m(p0, p1, t))); loft(peca, 'dedoF', P.map((_, i) => anelDe(P, i, [0.74, 1.06, 0.98, 0.74][i], pw(S + n + (q + 1)), SEIS)), so); }); const P = [-0.06, 0.1, 0.5, 1.05].map((t) => dq(m(c, e, t))); loft(peca, 'garra', P.map((_, i) => anelDe(P, i, [0.8, 1.06, 0.72, 0.05][i] * ponta, pw(S + n + 3), SEIS)), so); } };
  escala('sombra', () => { const MD = pw('RightHand');
    loft('maoD', 'palma', [[548, -147, 1261, 12, 14], [560, -150, 1258, 13, 17], [576, -154, 1254, 14.5, 21], [592, -159, 1250, 13, 23], [604, -162, 1248, 9, 21]].map(([y, d, p, a, b]) => aro(d, y, p, a, b, MD, { n: 10, e: 0.85, dy: (u, v) => 3 * v })), so);
    loft('maoD', 'base', [[[-146, 560, 1246], 9], [[-140, 570, 1238], 9], [[-134, 578, 1231], 7]].map(([q, r]) => aro(...q, r, r * 0.9, MD, { n: 8 })), so); dedos(-1, 'maoD', { Index: 5.8, Middle: 6, Ring: 5.6, Pinky: 5, Thumb: 6 }, false); }, (n, [, y]) => 0.42 + 0.44 * luz(n) - 0.16 * sm(y, 605, 645), M.sombra);

  // ==================== ARMADURA E ROUPA ====================
  const kit = { k, CX, J, M, ESC, escala, luz, volta, aro, dedos, tabela, TRONCO, dq };
  armaduraEspectro(kit); if (!process.env.NU) mantoEspectro(kit);

  // ==================== ACABAMENTO ====================
  const inteiros = tris.map((t) => Object.assign([...t], { vol: t.vol, zona: t.zona, peca: t.peca, tag: t.tag, parte: t.parte })); naFolha.marca(inteiros);
  if (faces) { const PES = /^e(perna|bota)$/, folhaDe = (nome, V_, P0, direito) => ({ nome, vistas: (P) => [...(V_[P] || '')], mapa: (v, P) => (P0 ? (P0.test(P) ? vista(v, P) : () => [0, 0]) : PES.test(P) || /^(-|emasc|ecapuz)$/.test(P) ? SOLTO[v] : vista(v, P)), direito }); // `P0`: só as partes dela tapam umas às outras
    return exportaFaces(faces, inteiros, px, { largura: 1280, base: 0.8, direta: true, toda: ['emasc', 'ejoia'], calmo: 0.9, desfaz: 9, paleta: [[60, 56, 66], [90, 90, 95], [240, 240, 245]], energia: [255, 150, 30], acende: { partes: ['eombro', 'ebiceps', 'eante', 'emao', 'ejoia'], laranja: true }, cores: CORES,
      folhas: [
        folhaDe('espectro-vistas.webp', { egola: 'FT', eveste: 'FT', ecapuz: 'F', eaba: 'FT', ecinto: 'FTE', etabF: 'F', etabT: 'T', ejoia: 'F', ebraco: 'FT', eombro: 'FTE', ebiceps: 'FTE', eante: 'FTE', emao: 'FTE' }),
        folhaDe('espectro-vistas.webp', { egola: 'E', eveste: 'E', ecapuz: 'E', ebraco: 'E', eaba: 'E' }, /^e(gola|veste|capuz|braco|aba)$/, true),
        folhaDe('espectro-corpo.webp', { eperna: 'FTE', ebota: 'FTE' }, /^e(perna|bota)$/), folhaDe('espectro-roupa.webp', { ecapuz: 'T' }, /^ecapuz$/), folhaDe('espectro-roupa.webp', { esaia: 'FTE' }, /^esaia$/), folhaDe('espectro-cabeca.webp', { emasc: 'F' }, /^emasc$/)],
      // o que é desenhado por cima de cada parte e, no modelo, é outra peça
      fora: { esaia: { F: [[190, 490, 336, 560], [130, 556, 210, 600], [320, 556, 400, 600], [205, 556, 316, 860]], T: [[640, 490, 910, 598], [688, 598, 850, 900]], E: [[1100, 490, 1330, 575], [1180, 575, 1330, 640], [1100, 575, 1150, 830]] }, eveste: { F: [[190, 300, 214, 452], [200, 335, 240, 378], [280, 335, 356, 380], [318, 380, 356, 450]], T: [[690, 300, 716, 460]], E: [[1752, 334, 1792, 376], [1700, 330, 1752, 415]] }, ecinto: { F: [[222, 458, 278, 508], [298, 505, 340, 580], [316, 450, 350, 580]], T: [[680, 440, 716, 580]], E: [[1150, 455, 1174, 512], [1184, 500, 1226, 582], [1236, 440, 1270, 580]] }, ecapuz: { F: [[236, 184, 306, 290]], E: [[1770, 188, 1812, 290]] }, egola: { F: [[306, 260, 360, 380], [232, 250, 306, 292]], T: [[660, 230, 722, 380]], E: [[1762, 230, 1800, 284]] }, eaba: { F: [[196, 300, 230, 420]] } },
      tira: { esaia: [0.55, 0] }, resto: { eombro: [46, 45, 48], ebiceps: [44, 43, 46], eante: [46, 45, 48], emao: [44, 44, 48] },
      escala: { emasc: 0.5, eombro: 1.15, eante: 1.15, ebiceps: 1.05, emao: 1.15, ejoia: 1.4, ecinto: 0.95, esaia: 0.6, eperna: 0.62, ebota: 0.72, ebraco: 0.8, etabT: 0.7, etabF: 0.8 }, come: { eperna: 2, ebota: 2, ebraco: 2, esaia: 2, egola: 1, eveste: 2 } }); }
  const LISO = /^(colete|bacia|calca|cano|bota|braco|faixa|palma|base|dedo|capuz|gola|xale|saia|forro|tab.*|aba.*|cinto|cinta|touca|pescoco|cabos|biceps)$/, SEM = /^(dedo.*|garra|palma|base|faixa|cano|sola|salto|touca|pescoco|capuz|gola|xale|saia|forro|tab.*|aba.*|cinto|cinta|joia.*|fivela.*|bacia|biceps|cabos|pino|espinho|mascara)$/;
  const tracos = process.env.RAPIDO ? [] : tracar(inteiros, { junto: (a, b) => !SEM.test(a.tag) && !SEM.test(b.tag), largura: () => 0.7, abreDir: naFolha.abreDir });
  esconder(tris, (q) => !/^(saia|forro|tab.*|aba.*|joia.*|xale)$/.test(q.tag)); facetar(tris, 10); alisar(tris, (t) => LISO.test(t.tag) && t.tag, 42);
  if (!process.env.RAPIDO) sombrear(tris); else for (const t of tris) t.forEach((v, i) => { t[i] = { ...v, ao: 1 }; }); pincelar(tris, naFolha);
  if (folha) vestir(tris, { pose: naFolha, folha, vistas: vista, ESC, PERFIL, CHAO, CX, escolhe: (P, n, t) => (t.vista ? [P, t.vista] : P === 'emasc' ? [P, 'F'] : P === 'etabF' ? [P, 'F'] : P === 'etabT' ? [P, 'T'] : P === 'ejoia' ? [P, 'F'] : undefined), limiar: (P) => ({ esaia: [0.62, 0.78], egola: [0.6, 0.76], ecapuz: [0.45, 0.62], eombro: [0.42, 0.56], eante: [0.4, 0.54], emao: [0.4, 0.56] }[P] || [0.5, 0.64]) });
  for (const t of tris) if (t[0].ladrilho || LISO.test(t.tag)) t.forEach((v, i) => { t[i] = { ...v, uv: [0.5, 0.5], ao: Math.round(v.ao * 40) / 40 }; });
  return { corpo: tris, equipamento: [], tracos };
}
