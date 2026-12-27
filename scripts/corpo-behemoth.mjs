// BEHEMOTH ANCESTRAL (traje do Bruto): gorila-rinoceronte de basalto com fibras terracota nas juntas, chifre e presas de osso, amonitas nas ombreiras, fileira de placas da cabeça ao cóccix, costelas à mostra e manoplas de osso em três camadas.
// Traçado sobre a folha de quatro vistas; a pintura da folha é projetada na malha (scripts/folha-pintura.py). Coordenadas em pixels da folha: ver kit-folha.mjs.
import * as T from 'three';
import { V, esconder, facetar, pincelar, sombrear, tracar } from './kit-blocos.mjs';
import { criarEsqueleto, criarPinceis, GRAU, lerp, sm, sorteio, vestir } from './kit-folha.mjs';
import { exportaFaces } from './folha-faces.mjs';

export const ESC = 240, MEIO = 310, COSTAS = 877, PERFIL = 1350, CHAO = 713; const CX = 0.01; // px por metro, eixo do corpo na frente e nas costas, z = 0 no perfil, solas

const EIXO = { Hips: [0, 455, 1372], Spine: [0, 415, 1374], Spine1: [0, 350, 1372], Spine2: [0, 270, 1362], Neck: [0, 232, 1296], Head: [0, 226, 1262], HeadTop_End: [0, 150, 1240] };
const PAR = { Shoulder: [60, 225, 1365], Arm: [168, 235, 1365], ForeArm: [202, 380, 1402], Hand: [206, 484, 1366], UpLeg: [66, 470, 1360], Leg: [92, 586, 1336], Foot: [116, 668, 1366] };

/** Eixos do punho: `s` ao longo dos nós (do indicador ao mínimo), `n` para fora do dorso. O dorso olha para fora e um pouco para a frente. */
const GM = 40, NM = [Math.cos(GM * GRAU), -Math.sin(GM * GRAU)], SM = [Math.sin(GM * GRAU), Math.cos(GM * GRAU)], HM = [194, 1350];
const mq = (s, y, n) => [HM[0] + s * SM[0] + n * NM[0], y, HM[1] + s * SM[1] + n * NM[1]];
const NOS = { Index: [-70, 512, 21, 26], Middle: [-25, 530, 28, 25], Ring: [19, 545, 25, 22], Pinky: [56, 552, 14, 17] }; // s, y e n do nó, meia largura do dedo
const DEDO = { ...Object.fromEntries(Object.entries(NOS).map(([n, [s, y, k, r]]) => [n, [mq(s, y, k), mq(s, y + r * 1.9, k + 2), mq(s * 0.96, y + r * 2.7, k - r * 1.7), mq(s * 0.92, y + r * 1.5, k - r * 2.6)]])), Thumb: [mq(-76, 500, -30), mq(-92, 520, -60), mq(-88, 546, -78), mq(-82, 572, -74)] };
const FECHA = { Index: [5, 6, 6], Middle: [5, 6, 6], Ring: [5, 6, 6], Pinky: [5, 6, 6], Thumb: [3, 4, 5] };

/** Placas das costas: [altura e coluna da base de cima, da ponta e da base de baixo, meia largura, altura do alto e do pé no desenho das costas]. */
const ESPINHOS = [
  [[182, 1222], [161, 1234], [178, 1243], 9, 'Head'], [[176, 1242], [154, 1254], [170, 1262], 10, 'Head'], [[170, 1252], [130, 1270], [153, 1290], 20, 'Neck'], [[146, 1286], [94, 1321], [124, 1338], 28, 'Spine2'],
  [[126, 1332], [64, 1393], [112, 1410], 42, 'Spine2', 62, 112], [[118, 1392], [88, 1454], [136, 1448], 70, 'Spine2', 98, 178], [[130, 1440], [140, 1500], [186, 1484], 56, 'Spine2', 163, 238], [[172, 1476], [196, 1530], [240, 1504], 42, 'Spine2', 234, 298],
  [[230, 1498], [260, 1542], [292, 1512], 32, 'Spine1', 290, 342], [[284, 1508], [308, 1536], [338, 1510], 25, 'Spine1', 342, 388], [[332, 1510], [352, 1526], [376, 1504], 20, 'Spine', 388, 420], [[372, 1504], [394, 1514], [418, 1490], 16, 'Spine', 423, 462]];
const EXTRAS = {
  Mandibula: [[0, 246, 1236], 'Head'], LeftOmbreira: [PAR.Arm, 'LeftShoulder', 'LeftOmbreira'], RightOmbreira: [[-PAR.Arm[0], PAR.Arm[1], PAR.Arm[2]], 'RightShoulder', 'RightOmbreira'],
  ...Object.fromEntries(ESPINHOS.slice(3).map(([a, , c, , o], i) => ['Espinho' + (i + 1), [[0, (a[0] + c[0]) / 2, (a[1] + c[1]) / 2 - 6], o]])),
};
export const ESQ = criarEsqueleto({ ESC, PERFIL, CHAO, CX, EIXO, PAR, PE: 14, DEDO, FECHA, extras: EXTRAS, mao: [2, -72, 6], meio: ['Ombreira'], giroMao: GM, giroAnte: 24 });
export const POSE = ESQ.POSE, ajustarOssos = ESQ.ajustarOssos;

// ---------- onde cada ponto cai na folha ----------
/** A perna desenhada de lado é a que está à frente; no jogo as duas ficam embaixo do corpo. */
const pernaE = (y) => lerp(24, 80, sm(y, 450, 575));
/** Ombreira: casca em volta do ombro. `ang`: graus em volta do eixo do ombro (0 = frente, 90 = lado); a folha de lado a mostra inteira, de frente para a amonita. */
const OMB = { d: 142, p: 1372, r: 97 }, naOmb = (a, y, r = OMB.r) => { const k = perfilOmb(y); r = r * k; return [OMB.d + r * Math.sin(a * GRAU), y, OMB.p - r * Math.cos(a * GRAU)]; }, perfilOmb = (y) => { const l = [[128, 0.46], [150, 0.7], [180, 0.92], [215, 1.04], [262, 1.06], [306, 0.98]]; let i = 0; while (i < l.length - 2 && y > l[i + 1][0]) i++; return lerp(l[i][1], l[i + 1][1], T.MathUtils.clamp((y - l[i][0]) / (l[i + 1][0] - l[i][0]), 0, 1)); }, angOmb = ([d, , p]) => Math.atan2(Math.abs(d) - OMB.d, OMB.p - p) / GRAU;
const LADO_OMB = (a) => 1352 + (a - 34) * 1.26; // ângulo → coluna na vista de lado
const vistas = (v, P) => {
  const parte = P.replace(/[ED]$/, '');
  if (v === 'E') return /^(coxa|coxaplaca|joelho|canela|pe)$/.test(parte) ? ([, y, p]) => [p - pernaE(y), y] : parte === 'garra' ? ([, y, p]) => [p - 40, y] : parte === 'ombreira' ? (q) => [LADO_OMB(angOmb(q)), q[1]]
    : /^(rosto|queixo|chifre|nuca|presa|sobrolho)$/.test(parte) ? ([, y, p]) => [p, 221 + (y - 215) * (y > 215 ? 1.12 : 0.9)] : ([, y, p]) => [p, y];
  if (v === 'T') { const e = /^espinho(\d+)$/.exec(P); if (e) { const [, b, , , , y0] = ESPINHOS[e[1]]; return ([d, y]) => [COSTAS + 4 - d, y + y0 - b[0]]; } return ([d, y]) => [COSTAS + 4 - d, y - (y > 420 ? 6 : 0)]; }
  return ([d, y]) => [d + MEIO, y];
};
const VISTAS = (P) => (P === 'ombreira' ? ['E'] : /^espinho[0-3]$/.test(P) ? ['E'] : /^espinho/.test(P) ? ['T'] : /^garra/.test(P) ? ['F', 'E'] : /^(calcanhar|antebraco)/.test(P) ? ['T'] : /^braco/.test(P) ? ['F', 'T'] : /^(presa|sobrolho|chifre|rosto|queixo)/.test(P) ? ['F', 'E'] : ['F', 'T', 'E']).filter((v) => v !== 'E' || !/D$/.test(P));
const escolhe = (P, n) => { if (P === 'ombreira') return [P, 'E']; if (/^espinho[0-3]$/.test(P)) return [P, 'E']; if (/^espinho/.test(P)) return [P, 'T']; if (/^calcanhar/.test(P)) return n.z < 0.35 ? [P, 'T'] : null; return undefined; };

const DE_OSSO = ['costela', 'lateral', 'presa', 'sobrolho', 'chifre', 'ombreira', 'omcosta', 'punhoa', 'punhob', 'punhoc', 'unha', 'garra', 'calcanhar', ...ESPINHOS.map((_, i) => 'espinho' + i)];
export function corpoBehemoth({ J, CX, onde, troca, folha = null }) {
  const naFolha = ESQ.poseFolha(J), k_ = criarPinceis({ J, CX, troca, ESC, PERFIL, CHAO, pose: naFolha, COLUNA: [[455, 'Hips'], [415, 'Spine'], [350, 'Spine1'], [270, 'Spine2']] });
  const { tris, loft, rocha, px, dq, D, tinta, nova, pesos, lado, so, par, pw, porAltura, coluna, casco, bloco, dupla, anel, oito, tubo } = k_;
  const LADOS = { lados: true }, OSSO = 0.5, FIBRA = 1, CABE = pw('Head'), PEITO = pw('Spine2'), QUADRIL = pw('Hips');
  const BRACO = porAltura([0, '*Arm'], [382, '*ForeArm', 22]), ANTE = porAltura([0, '*Arm'], [376, '*ForeArm', 12], [482, '*Hand', 14]), PERNA = porAltura([0, 'Hips'], [474, '*UpLeg', 22], [586, '*Leg', 16], [668, '*Foot', 10]);
  /** Tronco com o ombro: perto da axila a pele vai um pouco com o braço. */
  const TRONCO = (p) => { const [x, y] = px(p), w = coluna(p), k = 0.35 * sm(Math.abs(x), 92, 130) * sm(y, 330, 290) ; return y < 215 ? PEITO(p) : w; };
  const PESC = (p) => { const k = sm(px(p)[2], 1330, 1268); return pesos({ Spine2: Math.max(0, 1 - 2 * k), Neck: 1 - Math.abs(2 * k - 1), Head: Math.max(0, 2 * k - 1) }); };

  // ==================== TRONCO ====================
  const RT = [
    [120, [[0, 1330], [36, 1338], [58, 1370], [40, 1406], [0, 1420]]], [134, [[0, 1306], [58, 1312], [96, 1368], [66, 1424], [0, 1444]]], [160, [[0, 1284], [72, 1296], [122, 1360], [92, 1440], [0, 1470]]], [205, [[0, 1272], [80, 1286], [134, 1362], [106, 1462], [0, 1494]]],
    [250, [[0, 1262], [78, 1276], [138, 1366], [112, 1476], [0, 1508]]], [290, [[0, 1246], [70, 1266], [128, 1368], [106, 1480], [0, 1514]]], [330, [[0, 1230], [70, 1246], [122, 1366], [96, 1478], [0, 1514]]], [362, [[0, 1234], [58, 1250], [116, 1366], [88, 1470], [0, 1508]]],
    [392, [[0, 1252], [48, 1268], [96, 1368], [72, 1462], [0, 1498]]], [420, [[0, 1274], [36, 1292], [70, 1370], [56, 1448], [0, 1484]]], [452, [[0, 1290], [32, 1304], [66, 1372], [56, 1440], [0, 1470]]]];
  const seis = (l) => { const [a, b, c, d, e] = l; return [a, b, [lerp(b[0], c[0], 0.72), lerp(b[1], c[1], 0.45)], c, [lerp(c[0], d[0], 0.3), lerp(c[1], d[1], 0.58)], d, [d[0] * 0.5, lerp(d[1], e[1], 0.7)], e]; };
  nova('tronco', () => { tinta(0, 0.42); loft('tronco', 'tronco', RT.map(([y, l]) => anel(y, seis(l), TRONCO)), so); });
  for (const t of tris) if (t.parte === 'tronco' && t.reduce((m, v) => m + px(v.s || v.p)[1], 0) / 3 < 222) t.parte = 'cupula'; // a corcova é só basalto
  /** Coluna da frente (ou das costas) do tronco em (d, y). */
  const naPele = (d, y, tras = false) => { let i = 0; while (i < RT.length - 2 && y > RT[i + 1][0]) i++; const t = T.MathUtils.clamp((y - RT[i][0]) / (RT[i + 1][0] - RT[i][0]), 0, 1), em = (l) => { const q = seis(l), m = 3, L = tras ? q.slice(m) : q.slice(0, m + 1); for (let k = 0; k + 1 < L.length; k++) { const [a, b] = [L[k], L[k + 1]]; if ((d - a[0]) * (d - b[0]) <= 0) return lerp(a[1], b[1], (d - a[0]) / (b[0] - a[0] || 1)); } return l[2][1]; }; return lerp(em(RT[i][1]), em(RT[i + 1][1]), t); };
  // peitorais: dois blocos de seis quinas
  nova('peito', () => { tinta(0, 0.5); casco('tronco', 'peito', [[12, 304, 1228], [13, 334, 1204], [16, 348, 1210], [40, 280, 1244], [72, 267, 1258], [97, 268, 1272], [122, 296, 1290], [110, 322, 1262], [84, 338, 1236], [58, 355, 1224], [30, 318, 1208], [70, 300, 1232], [12, 300, 1300], [100, 272, 1330], [118, 300, 1336], [60, 350, 1290], [14, 346, 1280]], PEITO, par); });
  // blocos do trapézio e das costas
  nova('trapezio', () => { tinta(0, 0.48); casco('tronco', 'trapezio', [[34, 128, 1322], [70, 134, 1326], [100, 150, 1330], [108, 178, 1310], [88, 204, 1284], [58, 196, 1272], [38, 160, 1284], [70, 150, 1300], [80, 176, 1290], [60, 160, 1390], [110, 170, 1380], [70, 200, 1350]], PEITO, par);
    casco('tronco', 'dorso', [[60, 176, 1470], [86, 164, 1462], [126, 184, 1430], [134, 214, 1436], [92, 232, 1486], [62, 248, 1504], [54, 214, 1496], [92, 196, 1486], [60, 180, 1400], [130, 210, 1390], [64, 246, 1430]], PEITO, par); casco('tronco', 'dorso', [[88, 124, 1410], [60, 128, 1430], [110, 140, 1404], [104, 162, 1436], [72, 158, 1458], [80, 130, 1380], [104, 160, 1390]], PEITO, par); });
  // costelas de osso: saem dos lados e abraçam o corpo
  const costela = (l, r, tras) => { const pts = l.map(([d, y]) => [d, y, naPele(d, y, tras) + (tras ? r * 0.55 : -r * 0.55)]), m = [[l[0][0] + 3, l[0][1] - 6, 1366], ...pts]; const RA = [0.9, 1, 1.02, 0.92, 0.72, 0.4, 0.12]; tubo('tronco', 'costela', m.map((q, i) => [...q, r * RA[i], r * 0.9 * RA[i], coluna]), V(0, 1, 0), par); };
  nova('costela', () => { tinta(OSSO, 0.56); costela([[120, 330], [106, 346], [82, 360], [58, 370], [42, 380], [34, 390]], 11, false); costela([[111, 364], [98, 378], [76, 392], [56, 400], [43, 407], [36, 415]], 10, false); costela([[122, 304], [110, 317], [88, 325], [66, 330], [52, 338], [42, 348]], 10.5, true); costela([[116, 342], [104, 355], [82, 363], [62, 368], [50, 377], [40, 389]], 10, true); });
  // placas das costas
  ESPINHOS.forEach(([a, b, c, l, , y0, y1], i) => nova('espinho' + i, () => { tinta(OSSO, 0.58); const w = i > 2 ? pw('Espinho' + (i - 2)) : i < 2 ? CABE : PESC, h = (y1 ?? c[0]) - (y0 ?? b[0]), t0 = b[0], pele = (d, y) => (i < 4 ? lerp(a[1], c[1], T.MathUtils.clamp((y - a[0]) / (c[0] - a[0] || 1), 0, 1)) + (i < 3 ? 2 : 0) : naPele(d, y, true) + 3);
    const L = y0 ? [l, t0 + h * 0.66, pele(l, t0 + h * 0.66) + 5] : [l, lerp(a[0], c[0], 0.62), lerp(a[1], c[1], 0.55)], M = y0 ? [l * 0.6, t0 + h * 0.96, pele(l * 0.6, t0 + h * 0.96) + 3] : [l * 0.55, c[0] + 1, c[1] - 1], C = y0 ? [0, t0 + h * 0.8, pele(0, t0 + h * 0.8) + 4] : [0, ...c], N = [l * 0.42, lerp(a[0], L[0 + 1], 0.35), lerp(a[1], L[2], 0.35)];
    dupla('tronco', 'espinho', { A: [0, ...a], B: [0, ...b], C, L, M, N, Q: [l * 0.5, lerp(b[0], L[1], 0.55), lerp(b[1], L[2], 0.55) + 2], Z: [0, (a[0] + C[1]) / 2, Math.min(a[1], C[2]) - 14] }, ['A N B', 'N L Q', 'N Q B', 'B Q M C', 'Q L M', 'A Z N', 'N Z L', 'L Z M', 'M Z C'], w, { funda: 0.01 }); }));
  // duas placas pequenas de cada lado da crista
  nova('lateral', () => { tinta(OSSO, 0.56); casco('tronco', 'lateral', [[57, 100, 1372], [42, 118, 1352], [44, 126, 1376], [64, 132, 1350], [88, 131, 1366], [80, 112, 1384], [60, 122, 1400], [66, 136, 1380]], PEITO, par); casco('tronco', 'lateral', [[84, 116, 1380], [104, 124, 1376], [118, 138, 1392], [92, 138, 1370], [90, 130, 1410], [110, 142, 1412]], PEITO, par); });

  // ==================== CABEÇA ====================
  nova('nuca', () => { tinta(0, 0.4); loft('cabeca', 'pescoco', [[1246, 168, 262, 44], [1282, 160, 268, 62], [1330, 150, 280, 86]].map(([p, y0, y1, a]) => [[[-0.5, y0], [0.5, y0], [1, lerp(y0, y1, 0.3)], [1, lerp(y0, y1, 0.7)], [0.55, y1], [-0.55, y1], [-1, lerp(y0, y1, 0.7)], [-1, lerp(y0, y1, 0.3)]].map(([x, y]) => dq([x * a, y, p + (y > 220 ? -6 : 8)])), PESC]), so); });
  const F = { T0: [0, 150, 1226], T1: [24, 152, 1230], T2: [40, 164, 1238], T3: [0, 160, 1262], T4: [34, 166, 1266], B0: [0, 188, 1192], B1: [26, 186, 1200], B2: [48, 186, 1222], O1: [18, 206, 1190], O2: [38, 206, 1204], O3: [50, 202, 1222], E1: [21, 216, 1192], E2: [38, 220, 1204], E3: [50, 212, 1222],
    N0: [0, 220, 1176], N1: [17, 222, 1180], N2: [20, 232, 1180], N3: [0, 238, 1171], M0: [0, 249, 1170], M1: [22, 249, 1174], M2: [32, 236, 1190], M3: [34, 250, 1196], S1: [56, 224, 1238], S2: [58, 238, 1240], S3: [50, 252, 1234], R1: [46, 176, 1262], R2: [56, 200, 1266], R3: [57, 236, 1264], R4: [48, 254, 1262] };
  nova('rosto', () => { tinta(0, 0.46); dupla('cabeca', 'rosto', Object.fromEntries(Object.entries(F).map(([n, k]) => [n, k])), ['T0 T1 T4 T3', 'T1 T2 T4', 'T0 T1 B1 B0', 'T1 T2 B2 B1', 'B0 B1 O1 N0', 'B1 B2 O3 O2 O1', 'O1 O2 E2 E1', 'O2 O3 E3 E2', 'N0 O1 E1 N1', 'N0 N1 N2 N3', 'N1 E1 E2 M2 N2', 'N3 N2 M1 M0', 'N2 M2 M3 M1', 'E2 E3 S1 M2', 'M2 S1 S2 M3', 'M3 S2 S3', 'B2 T2 T4 R1', 'B2 R1 R2 O3', 'O3 R2 S1 E3', 'S1 R2 R3 S2', 'S2 R3 R4 S3'], CABE, { funda: 0.02 }); });
  const JAW = pw('Mandibula');
  nova('queixo', () => { tinta(0, 0.44); dupla('cabeca', 'queixo', { A0: [0, 252, 1166], A1: [22, 252, 1168], A2: [33, 251, 1186], A3: [46, 252, 1226], A4: [42, 254, 1256], C0: [0, 270, 1166], C1: [21, 270, 1169], C2: [34, 270, 1186], C3: [46, 268, 1226], D0: [0, 285, 1174], D1: [22, 284, 1177], D2: [32, 281, 1194], D3: [40, 278, 1226], D4: [36, 274, 1256], X0: [0, 284, 1222], X1: [0, 278, 1256] }, ['A0 A1 C1 C0', 'A1 A2 C2 C1', 'A2 A3 C3 C2', 'C0 C1 D1 D0', 'C1 C2 D2 D1', 'C2 C3 D3 D2', 'A3 A4 D4 C3', 'C3 D4 D3', 'D0 D1 D2 D3 X0', 'X0 D3 D4 X1'], JAW, { funda: -0.004 }); });
  nova(null, () => { tinta(0, 0.12); casco('cabeca', 'gengiva', [[-26, 251, 1174], [26, 251, 1174], [-36, 251, 1230], [36, 251, 1230], [-24, 246, 1178], [24, 246, 1178], [-34, 246, 1230], [34, 246, 1230]], CABE); });
  nova('presa', () => { tinta(OSSO, 0.6); tubo('cabeca', 'presa', [[33, 270, 1190, 3, 3], [36, 268, 1194, 8.5, 8], [39, 256, 1196, 9, 8.5], [38, 246, 1193, 6.4, 6.4], [35, 238, 1188, 3, 3.2], [33, 232, 1184, 0.6, 0.6]], V(0, 0, -1), { ...par, w: JAW }); });
  nova('sobrolho', () => { tinta(OSSO, 0.56); casco('cabeca', 'sobrolho', [[20, 196, 1184], [22, 208, 1188], [30, 193, 1190], [42, 186, 1204], [52, 191, 1222], [50, 200, 1226], [44, 204, 1212], [32, 206, 1194], [24, 212, 1194], [34, 196, 1220], [48, 192, 1234]], CABE, par); });
  nova('chifre', () => { tinta(OSSO, 0.6); const S8 = [[0, 1.08], [0.72, 0.74], [1, 0], [0.7, -0.72], [0, -1], [-0.7, -0.72], [-1, 0], [-0.72, 0.74]]; tubo('cabeca', 'chifre', [[0, 212, 1204, 23, 20], [0, 209, 1180, 25, 20], [0, 190, 1166, 21, 16.5], [0, 168, 1161, 15.5, 12.5], [0, 146, 1163, 11, 9.5], [0, 122, 1171, 6, 6], [0, 104, 1180, 1.4, 1.6]], V(1, 0, 0), { ...so, w: CABE }, S8.map(([x, y]) => [y, x])); });
  nova('orelha', () => { tinta(0, 0.42); casco('cabeca', 'orelha', [[54, 188, 1254], [59, 190, 1262], [61, 203, 1264], [57, 216, 1256], [52, 214, 1248], [53, 192, 1246], [50, 200, 1268], [52, 212, 1264], [50, 190, 1262]], CABE, par); });
  // olhos de âmbar: geometria acesa
  nova(null, () => { tinta(0.4, 0.5, 0.62); casco('cabeca', 'olho', [[24, 212, 1191], [30, 213, 1195], [36.5, 211.5, 1202], [33, 217, 1199.5], [26, 216, 1193], [30, 214, 1210]], CABE, par); tinta(0, 0.08); casco('cabeca', 'orbita', [[18, 207, 1190.5], [40, 207, 1205], [43, 213, 1209], [36, 222, 1203], [24, 220, 1194], [30, 212, 1216]], CABE, par); });

  // ==================== OMBREIRAS ====================
  const OMBRO = pw('*Ombreira'), CONTORNO = [[1403, 130], [1424, 150], [1436, 153], [1448, 177], [1466, 226], [1438, 232], [1417, 260], [1397, 252], [1376, 268], [1366, 276], [1346, 303], [1330, 286], [1318, 292], [1296, 283], [1288, 262], [1289, 220], [1300, 182], [1322, 170], [1334, 150], [1364, 140]];
  nova('ombreira', () => { tinta(OSSO, 0.56); const an = (p) => 34 + (p - 1352) / 1.26, C = [1352, 214], n = CONTORNO.length, P = {}, f = []; // a casca: três anéis do contorno ao miolo, cada vez mais para fora
    const em = ([p, y], r) => dq(naOmb(an(p), y, r)), mis = (q, t) => [lerp(C[0], q[0], t), lerp(C[1], q[1], t)];
    CONTORNO.forEach((q, i) => { P['z' + i] = em(q, 80); P['a' + i] = em(q, 92); P['b' + i] = em(mis(q, 0.84), 103); P['c' + i] = em(C.map((c, k) => c + (q[k] - c) / Math.hypot(q[0] - C[0], q[1] - C[1]) * 53), 107); P['e' + i] = em(C.map((c, k) => c + (q[k] - c) / Math.hypot(q[0] - C[0], q[1] - C[1]) * 47), 101); });
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; f.push(`z${i} z${j} a${j} a${i}`, `a${i} a${j} b${j} b${i}`, `b${i} b${j} c${j} c${i}`, `c${i} c${j} e${j} e${i}`); }
    P.m = em([1348, 216], 116); for (let i = 0; i < n; i++) { const j = (i + 1) % n; P['g' + i] = em(C.map((c, k) => c + (CONTORNO[i][k] - c) / Math.hypot(CONTORNO[i][0] - C[0], CONTORNO[i][1] - C[1]) * 26), 113); }
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; f.push(`e${i} e${j} g${j} g${i}`, `g${i} g${j} m`); } k_.malha('ombreira', 'ombreira', P, f, OMBRO, { ...par, funda: -0.02 }); });
  // as duas camadas de trás, que sobem em ponta por cima do ombro
  nova('omcosta', () => { tinta(OSSO, 0.54);
    casco('ombreira', 'camada', [[131, 104, 1388], [106, 124, 1380], [116, 140, 1398], [178, 142, 1370], [184, 150, 1400], [222, 178, 1372], [240, 192, 1398], [258, 258, 1382], [248, 270, 1396], [232, 262, 1412], [214, 212, 1428], [150, 132, 1410], [130, 128, 1360], [200, 176, 1348], [236, 240, 1360]], OMBRO, par);
    casco('ombreira', 'camada', [[120, 146, 1420], [108, 154, 1412], [142, 196, 1444], [152, 214, 1438], [178, 158, 1424], [206, 194, 1430], [198, 206, 1440], [176, 212, 1442], [150, 176, 1444], [128, 160, 1390], [198, 200, 1400], [150, 210, 1400]], OMBRO, par); });

  // ==================== BRAÇOS ====================
  nova('ombro', () => { tinta(0, 0.42); casco('braco', 'ombro', [[128, 232, 1400], [150, 222, 1440], [186, 236, 1450], [180, 268, 1452], [140, 262, 1446], [214, 248, 1420], [234, 290, 1408], [230, 322, 1400], [220, 262, 1362], [234, 284, 1378], [232, 316, 1382], [150, 210, 1350], [140, 270, 1370], [206, 316, 1438], [200, 326, 1410]], pw('*Arm'), par); }, LADOS);
  nova('braco', () => { tinta(FIBRA, 0.5); const w = pw('*Arm'); loft('braco', 'braco', [oito(166, 236, 1366, 40, 44, w), oito(170, 270, 1374, 46, 58, w), oito(178, 312, 1386, 52, 66, BRACO), oito(186, 346, 1396, 48, 62, BRACO), oito(196, 384, 1402, 44, 54, BRACO), oito(200, 410, 1400, 38, 46, BRACO)], par); }, LADOS);
  nova('cotovelo', () => { tinta(0, 0.44); casco('antebraco', 'cotovelo', [[216, 334, 1392], [190, 344, 1352], [176, 346, 1440], [154, 372, 1348], [140, 400, 1372], [236, 352, 1386], [146, 390, 1430], [212, 346, 1448], [200, 404, 1334], [160, 404, 1336], [246, 392, 1400], [200, 408, 1466], [150, 410, 1448], [238, 392, 1354]], ANTE, par); }, LADOS);
  nova('antebraco', () => { tinta(FIBRA, 0.44); loft('antebraco', 'antebraco', [oito(196, 396, 1402, 56, 70, ANTE), oito(196, 430, 1396, 62, 74, ANTE), oito(198, 462, 1382, 56, 66, ANTE), oito(202, 492, 1368, 46, 56, ANTE), oito(204, 512, 1360, 40, 46, ANTE)], par); }, LADOS);
  // punho de cima: aro inclinado, alto por fora e baixo por dentro
  nova('punhoa', () => { tinta(OSSO, 0.56); const n = 14, w = pw('*ForeArm'), sec = []; const ALTO = [[0, 380, 408], [50, 352, 396], [80, 335, 392], [105, 326, 390], [140, 346, 400], [180, 380, 424], [230, 398, 440], [280, 404, 446], [320, 398, 440], [360, 380, 408]], em = (a, k) => { let i = 0; while (a > ALTO[i + 1][0]) i++; return lerp(ALTO[i][k], ALTO[i + 1][k], (a - ALTO[i][0]) / (ALTO[i + 1][0] - ALTO[i][0])); };
    for (let i = 0; i < n; i++) { const a = i / n * 360, g = a * GRAU, r = i % 2 ? 1.02 : 0.97, y0 = em(a, 1) + (i % 2 ? 6 : -3), y1 = em(a, 2), q = (k, y) => dq([194 + 76 * k * r * Math.sin(g), y, 1412 - 96 * k * r * Math.cos(g)]); sec.push([q(0.8, y0 + 4), q(0.94, y0), q(1.05, lerp(y0, y1, 0.42)), q(1, y1 - 3), q(0.84, y1)]); }
    k_.moldura('bracal', 'punho', sec, w, par); }, LADOS);
  // camada do meio, com cravos, e a placa do dorso da mão: casca em volta do braço. [ângulo (0 = frente, 90 = lado de fora), altura]
  const chapa = (l, [d, p, A, B], g, w) => { const P = {}, f = [], n = l.length, C = l.reduce((a, q) => [a[0] + q[0] / n, a[1] + q[1] / n], [0, 0]), em = (a, y, k) => dq([d + (A + k) * Math.sin(a * GRAU), y, p - (B + k) * Math.cos(a * GRAU)]);
    l.forEach(([a, y], i) => { P['z' + i] = em(a, y, -g); P['a' + i] = em(a, y, 0); P['b' + i] = em(lerp(C[0], a, 0.78), lerp(C[1], y, 0.74), g * 0.42); }); for (let i = 0; i < n; i++) { const j = (i + 1) % n; f.push(`z${i} z${j} a${j} a${i}`, `a${i} a${j} b${j} b${i}`); }
    // o miolo segue a curva do braço: uma costela de pontos no meio
    const o = l.map((q, i) => [lerp(C[0], q[0], 0.78), i]); const K = 4, a0 = Math.min(...o.map((q) => q[0])), a1 = Math.max(...o.map((q) => q[0])), esp = Array.from({ length: K }, (_, i) => lerp(a0, a1, (i + 1) / (K + 1))); esp.forEach((a, i) => { P['m' + i] = em(a, C[1] + (a - C[0]) * inclina(l), g * 0.55); });
    const perto = (a) => esp.reduce((m, x, i) => (Math.abs(x - a) < Math.abs(esp[m] - a) ? i : m), 0); for (let i = 0; i < n; i++) { const j = (i + 1) % n, x = perto(o[i][0]), y = perto(o[j][0]); f.push(`b${i} b${j} m${x}`); const s = Math.sign(y - x); for (let k = x; k !== y; k += s) f.push(`b${j} m${k + s} m${k}`); }
    k_.malha('bracal', 'punho', P, f, w, { ...par, funda: -0.01 }); };
  const inclina = (l) => { const n = l.length, m = l.reduce((a, q) => [a[0] + q[0] / n, a[1] + q[1] / n], [0, 0]); let a = 0, b = 0; for (const [x, y] of l) { a += (x - m[0]) * (y - m[1]); b += (x - m[0]) ** 2; } return a / b; };
  const cravo = (a, y, [d, p, A, B], L, h, w, [ta, ty] = [0, 0]) => { const em = (x, z, k) => { const g = (a + x / A / GRAU) * GRAU; return [d + (A + k) * Math.sin(g), y + z, p - (B + k) * Math.cos(g)]; }; casco('bracal', 'cravo', [...[[-1, -0.5], [-0.2, -1], [0.9, -0.6], [1, 0.5], [0.1, 1], [-0.9, 0.6]].map(([x, z]) => em(x * L, z * L, 0)), em(-0.12 * L + ta, -0.15 * L + ty, h), em(0.22 * L + ta, 0.05 * L + ty, h * 0.82)], w, par); };
  const MEIO_ = [200, 1400, 82, 98], DORSO = [200, 1378, 76, 72];
  nova('punhob', () => { tinta(OSSO, 0.56); const w = pw('*ForeArm:.75 *Hand:.25'); chapa([[-22, 460], [6, 452], [34, 428], [66, 412], [92, 400], [108, 416], [140, 432], [152, 452], [176, 474], [150, 496], [126, 524], [104, 506], [82, 484], [50, 474], [14, 474]], MEIO_, 15, w); cravo(84, 436, MEIO_, 17, 17, w); cravo(130, 448, MEIO_, 27, 32, w, [6, -8]); cravo(158, 480, MEIO_, 20, 28, w, [10, -10]); }, LADOS);
  nova('punhoc', () => { tinta(OSSO, 0.56); const w = pw('*Hand'); chapa([[2, 512], [4, 482], [28, 470], [56, 467], [76, 474], [108, 492], [130, 498], [140, 528], [152, 545], [136, 576], [104, 566], [72, 540], [34, 520]], DORSO, 14, w); cravo(64, 498, DORSO, 14, 13, w); cravo(116, 516, DORSO, 23, 22, w, [4, -4]); }, LADOS);

  // ==================== PUNHO ====================
  nova('mao', () => { tinta(0, 0.42); const wm = pw('*Hand'), tira = (l) => l.map(([s, y, n]) => mq(s, y, n));
    casco('mao', 'palma', tira([[-74, 492, 22], [-66, 478, -8], [-58, 484, -44], [66, 496, 24], [60, 486, -34], [70, 540, 18], [64, 548, -36], [-80, 520, 20], [-72, 536, -34], [-60, 560, -30], [50, 580, -30], [-20, 476, 34], [30, 484, 34], [0, 560, -44]]), wm, par);
    const dedo = (n, r) => { const pts = DEDO[n], w = (i, k) => (p) => { const s = lado(px(p)[0]) + 'Hand'; return pesos(i < 0 ? { [s]: 1 - k, [s + n + 1]: k } : { [s + n + (i + 1)]: 1 - k, [s + n + (i + 2)]: k }); }, m = (a, b, t) => a.map((x, i) => lerp(x, b[i], t)), [a, b, c, e] = pts, R = [[m(a, b, -0.45), 0.86, w(-1, 0.1)], [a, 1.02, w(-1, 0.6)], [m(a, b, 0.55), 1.03, w(0, 0)], [b, 1.02, w(0, 0.5)], [m(b, c, 0.55), 1, w(1, 0)], [c, 0.98, w(1, 0.5)], [m(c, e, 0.6), 0.92, w(2, 0)], [e, 0.62, w(2, 0)]].map(([q, k, x]) => [dq(q), k, x].slice(0, 3));
      const S = V(SM[0], 0, -SM[1]).normalize(); loft('mao', 'dedo', R.map(([c0, k, x], i) => { const t = R[Math.min(i + 1, R.length - 1)][0].clone().sub(R[Math.max(i - 1, 0)][0]).normalize(), U = (n === 'Thumb' ? V(SM[0], 0.3, -SM[1]) : S.clone()); U.addScaledVector(t, -U.dot(t)).normalize(); const W = t.clone().cross(U); return [k_.OITO(0.55).map(([u, v]) => c0.clone().addScaledVector(U, u * r * k / ESC).addScaledVector(W, v * r * 0.94 * k / ESC)), x]; }), par); };
    dedo('Index', 24); dedo('Middle', 23.5); dedo('Ring', 21); dedo('Pinky', 17); dedo('Thumb', 20); }, LADOS);
  // blocos de osso nos nós dos dedos
  nova('unha', () => { tinta(OSSO, 0.6); const w = (n) => (p) => { const s = lado(px(p)[0]) + 'Hand' + n; return pesos({ [s + 1]: 0.45, [s + 2]: 0.55 }); };
    for (const [n, [s, y, k, r]] of Object.entries(NOS)) { const c = y + r * 1.75, L = r * 0.92, H = r * 1.04; casco('mao', 'unha', [[-1, -0.55, 0], [-0.55, -1, 0], [0.55, -1, 0], [1, -0.55, 0], [1, 0.6, 0], [0.6, 1.05, -0.25], [-0.6, 1.05, -0.25], [-1, 0.6, 0]].flatMap(([a, b, e]) => [mq(s + a * L, c + b * H, k + r * (0.72 + e)), mq(s + a * L * 0.74, c + b * H * 0.74, k + r * (1.24 + e * 0.6)), mq(s + a * L, c + b * H, k + r * 0.2)]), w(n), par); }
    { const [d, , p] = DEDO.Thumb[2]; casco('mao', 'unha', [[-9, 526, -13], [9, 526, -13], [-13, 538, -14], [13, 538, -14], [-12, 560, -14], [12, 560, -14], [-7, 568, -12], [7, 568, -12], [-7, 533, -25], [7, 533, -25], [-7, 556, -25], [7, 556, -25], [-12, 545, 0], [12, 545, 0]].map(([x, y, z]) => [d + x, y, p + z]), (p) => { const s = lado(px(p)[0]) + 'HandThumb'; return pesos({ [s + 2]: 0.5, [s + 3]: 0.5 }); }, par); } }, LADOS);

  // ==================== QUADRIL E PERNAS ====================
  nova('quadril', () => { tinta(0, 0.44); loft('quadril', 'quadril', [anel(418, [[0, 1284], [30, 1296], [56, 1330], [64, 1378], [66, 1430], [34, 1474], [0, 1482]], QUADRIL), anel(430, [[0, 1284], [34, 1296], [62, 1330], [78, 1378], [82, 1430], [42, 1478], [0, 1488]], QUADRIL), anel(448, [[0, 1286], [36, 1298], [66, 1332], [82, 1378], [84, 1430], [42, 1474], [0, 1484]], QUADRIL), anel(478, [[0, 1294], [28, 1306], [52, 1336], [60, 1376], [52, 1424], [28, 1456], [0, 1464]], QUADRIL), anel(512, [[0, 1318], [14, 1324], [24, 1346], [27, 1374], [24, 1402], [14, 1424], [0, 1430]], QUADRIL)], so);
    casco('quadril', 'pubis', [[0, 456, 1278], [34, 446, 1294], [-34, 446, 1294], [22, 484, 1290], [-22, 484, 1290], [0, 498, 1294], [30, 460, 1340], [-30, 460, 1340], [0, 502, 1340]], QUADRIL); });
  nova('coxa', () => { tinta(FIBRA, 0.46); loft('coxa', 'coxa', [oito(56, 456, 1366, 40, 60, PERNA), oito(70, 492, 1360, 50, 62, PERNA), oito(82, 530, 1350, 46, 54, PERNA), oito(90, 566, 1338, 38, 46, PERNA), oito(94, 592, 1336, 34, 42, PERNA)], par); }, LADOS);
  nova('coxaplaca', () => { tinta(0, 0.5); casco('coxa', 'placa', [[72, 444, 1306], [58, 462, 1298], [52, 500, 1294], [56, 536, 1300], [74, 551, 1304], [100, 528, 1304], [120, 500, 1322], [116, 476, 1330], [98, 452, 1326], [84, 486, 1284], [80, 522, 1284], [124, 498, 1370], [112, 466, 1380], [100, 540, 1370], [70, 450, 1380]], PERNA, par); casco('coxa', 'placa', [[48, 452, 1428], [78, 442, 1424], [106, 462, 1408], [122, 494, 1396], [112, 508, 1408], [72, 496, 1436], [44, 474, 1440], [70, 466, 1444], [100, 482, 1430], [118, 496, 1360], [60, 456, 1370]], PERNA, par); }, LADOS);
  nova('joelho', () => { tinta(0, 0.46); const w = pw('*UpLeg:.3 *Leg:.7'); casco('canela', 'joelho', [[36, 580, 1310], [30, 600, 1330], [44, 560, 1318], [60, 558, 1296], [82, 594, 1276], [84, 562, 1300], [112, 556, 1306], [128, 574, 1318], [46, 632, 1312], [70, 634, 1296], [108, 630, 1300], [120, 610, 1290], [58, 592, 1284], [106, 590, 1284], [152, 590, 1350], [146, 620, 1356], [140, 566, 1360], [30, 604, 1366], [36, 566, 1366], [52, 634, 1380], [98, 548, 1402], [58, 562, 1404], [128, 562, 1400], [42, 602, 1406], [150, 604, 1396], [98, 586, 1424], [64, 598, 1420], [128, 600, 1418], [124, 632, 1396], [70, 634, 1398]], w, par); }, LADOS);
  nova('canela', () => { tinta(FIBRA, 0.46); loft('canela', 'canela', [oito(94, 606, 1344, 42, 46, PERNA), oito(100, 632, 1352, 42, 44, PERNA), oito(108, 660, 1360, 44, 44, PERNA)], par); }, LADOS);
  nova('pe', () => { tinta(0, 0.46); const w = porAltura([0, '*Leg'], [646, '*Foot', 10]), TF = (p) => { const [x, y, q] = px(p), k = sm(q, 1300, 1268); return y < 645 ? w(p) : pesos({ [lado(x) + 'Foot']: 1 - k, [lado(x) + 'ToeBase']: k }); };
    casco('pe', 'peito', [[92, 617, 1310], [136, 620, 1312], [70, 636, 1300], [150, 640, 1306], [62, 660, 1276], [172, 660, 1284], [54, 690, 1262], [196, 690, 1290], [34, 712, 1290], [204, 712, 1300], [60, 712, 1254], [186, 712, 1262], [44, 660, 1330], [184, 660, 1340], [80, 634, 1290], [140, 636, 1292], [120, 652, 1262], [36, 712, 1372], [202, 712, 1372], [50, 664, 1364], [184, 664, 1364], [116, 634, 1366]], TF, par);
    casco('pe', 'calcanhar', [[70, 634, 1400], [116, 624, 1404], [150, 638, 1396], [40, 656, 1396], [178, 660, 1388], [38, 684, 1410], [186, 690, 1396], [34, 712, 1412], [194, 712, 1390], [70, 712, 1436], [156, 712, 1432], [116, 650, 1424], [36, 660, 1340], [192, 666, 1340], [34, 712, 1330], [200, 712, 1330], [80, 630, 1330], [146, 632, 1330]], pw('*Foot'), par); }, LADOS);
  nova('garra', () => { tinta(OSSO, 0.6); const TB = pw('*ToeBase'); const g = (d, a, y0, p0, p1, giro = 0) => casco('pe', 'garra', [[-1, 712, 0.12], [1, 712, 0.12], [-1, 712, 1], [1, 712, 1], [-0.92, lerp(y0, 712, 0.5), 0.14], [0.92, lerp(y0, 712, 0.5), 0.14], [-0.46, y0 + 6, 0.42], [0.46, y0 + 6, 0.42], [0, y0, 0.6], [-0.5, 712, 0], [0.5, 712, 0], [-0.42, lerp(y0, 712, 0.42), 0.03], [0.42, lerp(y0, 712, 0.42), 0.03], [-0.8, y0 + 14, 1], [0.8, y0 + 14, 1]].map(([x, y, z]) => { const u = x * a, v = lerp(p0, p1, z), c = Math.cos(giro), s = Math.sin(giro), q = v - 1300; return [d + u * c - q * s * 0.4, y, v + u * s]; }), TB, par);
    g(90, 23, 668, 1236, 1290, -0.1); g(146, 29, 657, 1228, 1290); g(190, 19, 666, 1240, 1300, 0.5); }, LADOS);
  nova('calcanhar', () => { tinta(OSSO, 0.58); casco('pe', 'garra', [[-32, 712, 1444], [32, 712, 1444], [-30, 690, 1442], [30, 690, 1442], [-18, 674, 1436], [18, 674, 1436], [0, 671, 1430], [-32, 712, 1410], [32, 712, 1410], [0, 690, 1450], [-22, 712, 1450], [22, 712, 1450], [-24, 680, 1410], [24, 680, 1410]].map(([x, y, p]) => [114 + x, y, p]), pw('*Foot'), par); }, LADOS);

  // ==================== ACABAMENTO ====================
  const SLOT = /^(ombreira|bracal)$/, semLado = (p) => p.replace(/[ED]$/, ''); for (const t of tris) if (SLOT.test(semLado(t.peca))) t.peca = semLado(t.peca);
  const inteiros = tris.map((t) => Object.assign([...t], { vol: t.vol, zona: t.zona, peca: t.peca, tag: t.tag, parte: t.parte })); naFolha.marca(inteiros);
  if (process.env.FOLHA) exportaFaces(process.env.FOLHA, inteiros, px, { folhas: [{ nome: 'behemoth-vistas.webp', vistas: VISTAS, mapa: vistas }], paleta: [[66, 60, 64], [224, 184, 134], [150, 58, 32]], energia: [255, 180, 40], escala: { rosto: 2.6, queixo: 2.6, chifre: 1.6, presa: 2, sobrolho: 2.2, ombreira: 1.5 }, base: 1.2, // quais matérias cada parte pode ter: basalto, osso, fibra
    so: { tronco: [1, 0, 1], ...Object.fromEntries(['braco', 'antebraco', 'coxa', 'canela'].map((p) => [p, [0, 0, 1]])), ...Object.fromEntries(['cupula', 'quadril', 'peito', 'trapezio', 'nuca', 'rosto', 'queixo', 'orelha', 'ombro', 'cotovelo', 'mao', 'coxaplaca', 'joelho', 'pe'].map((p) => [p, [1, 0, 0]])), ...Object.fromEntries(DE_OSSO.map((p) => [p, [0, 1, 1]])) }, macia: Object.fromEntries(DE_OSSO.map((p) => [p, 0.4])), toda: ['ombreira'] });
  const tracos = process.env.RAPIDO ? [] : tracar(inteiros, { junto: (a, b) => a.parte !== b.parte || (a.tag !== b.tag && a.tag !== 'cravo' && b.tag !== 'cravo'), slot: (t) => (SLOT.test(t.peca) ? t.peca : null), largura: () => 0.8, abreDir: naFolha.abreDir });
  esconder(tris, (q) => !SLOT.test(q.peca) && !/^(queixo|gengiva)$/.test(q.tag));
  facetar(tris, 14); if (!process.env.RAPIDO) sombrear(tris); else for (const t of tris) t.forEach((v, i) => { t[i] = { ...v, ao: 1 }; }); pincelar(tris, naFolha);
  if (folha) vestir(tris, { pose: naFolha, folha, vistas, ESC, PERFIL, CHAO, CX, escolhe, limiar: (P) => (/^(rosto|queixo|chifre)/.test(P) ? [0.6, 0.7] : /^(garra)/.test(P) ? [0.72, 0.8] : [0.5, 0.58]) });
  return { corpo: tris.filter((t) => !SLOT.test(t.peca)), equipamento: tris.filter((t) => SLOT.test(t.peca)), tracos };
}
