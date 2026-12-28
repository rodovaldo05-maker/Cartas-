// A roupa do Espectro, vestida por cima do corpo: capuz de bico, gola alta com o xale dobrado, a aba do ombro direito, fivelas, cinto de voltas com o losango aceso, as duas tiras cruzadas, o pano da frente, o de trás e o saiote rasgado. Chamado por corpo-espectro.mjs.
import * as T from 'three';
import { V } from './kit-blocos.mjs';
import { GRAU, lerp, sm } from './kit-folha.mjs';
import { tabela } from './corpo-kaelen.mjs';

/** Volta do saiote por altura: [y, meia largura, frente, costas]. Embaixo ele abre para os lados e para trás, com o vento. */
const RODA = [[496, 62, 1157, 1251], [512, 67, 1155, 1256], [530, 74, 1154, 1264], [552, 82, 1154, 1277], [580, 90, 1156, 1291], [610, 98, 1158, 1304], [640, 111, 1161, 1323], [665, 126, 1165, 1344], [690, 147, 1170, 1368], [720, 170, 1178, 1394], [760, 183, 1188, 1412], [820, 180, 1200, 1412], [900, 158, 1212, 1390]];
/** Um ponto do saiote: `u` graus a partir da frente (positivo = lado esquerdo dele), `y` a altura, `h` para fora. */
export const naSaia = (u, y, h = 0) => { const [a, f, t] = tabela(RODA, y), c0 = lerp(f, t, 0.45), r = u * GRAU, c = Math.cos(r); return [(a + h) * Math.sin(r), y, c0 - c * ((c > 0 ? c0 - f : t - c0) + h)]; };
/** As quatro cordas de ossos do saiote e o giro em que cada uma fica. */
export const SAIA = { E: 72, F: 138, G: 222, D: 288 };

export function mantoEspectro({ k, CX, J, M, ESC, escala, luz, volta, TRONCO, dq }) {
  const { tris, loft, px, tinta, nova, pesos, so, pw, coluna, pano } = k, PEITO = pw('Spine2'), QUADRIL = pw('Hips');
  const giroDe = (p) => { const [d, y, q] = px(p), [a, f, t] = tabela(RODA, y), c0 = lerp(f, t, 0.45); return (Math.atan2(d / a, (c0 - q) / (q < c0 ? c0 - f : t - c0)) / GRAU + 360) % 360; };
  /** Peso no saiote: pelas cordas vizinhas no giro e pelos três ossos na altura. */
  const SAIOTE = (p) => { const y = px(p)[1], u = giroDe(p), L = Object.entries(SAIA), o = {}, i = L.findIndex(([, g]) => g > u), A = L[i < 0 ? 3 : (i + 3) % 4], B = L[i < 0 ? 0 : i], vao = (B[1] - A[1] + 360) % 360 || 360, x = sm(((u - A[1] + 360) % 360) / vao, 0.15, 0.85), q = sm(y, 520, 575), a = sm(y, 610, 668), b = sm(y, 700, 760); o.Hips = 1 - q;
    for (const [n, w] of [[A[0], 1 - x], [B[0], x]]) for (const [j, v] of [[1, 1 - a], [2, a * (1 - b)], [3, a * b]]) o[`Saia${n}${j}`] = (o[`Saia${n}${j}`] || 0) + w * v * q; const l = Object.entries(o).sort((m, n) => n[1] - m[1]).slice(0, 4), s = l.reduce((t, [, w]) => t + w, 0); return pesos(Object.fromEntries(l.map(([n, w]) => [n, w / s]))); };

  // ==================== CAPUZ ====================
  const CAP = (p) => { const q = sm(px(p)[2], 1196, 1250) * (1 - sm(px(p)[1], 240, 280)) * 0.75, n = 0.7 * sm(px(p)[1], 262, 292); return pesos({ Head: (1 - q) * (1 - n), Capuz: q * (1 - n), Neck: n }); };
  /** Do alto da testa até debaixo do queixo, só a metade; cada volta fica atrás da outra. */
  const VOLTAS = [[[0, 189, 1168], [13, 194, 1173], [25, 207, 1184], [32, 223, 1197], [34, 241, 1203], [32, 259, 1205], [27, 275, 1203], [17, 290, 1195], [0, 298, 1191]],
    [[0, 184, 1160], [15, 190, 1166], [29, 204, 1179], [36, 222, 1193], [38, 241, 1200], [36, 260, 1202], [30, 277, 1200], [19, 292, 1192], [0, 300, 1187]], [[0, 180, 1163], [17, 186, 1168], [33, 201, 1181], [42, 221, 1195], [44, 242, 1202], [41, 262, 1204], [34, 279, 1202], [21, 294, 1194], [0, 302, 1189]],
    [[0, 166, 1184], [20, 174, 1187], [35, 188, 1194], [45, 218, 1205], [45, 243, 1212], [42, 264, 1214], [35, 281, 1212], [21, 295, 1206], [0, 302, 1202]], [[0, 158, 1210], [21, 167, 1211], [36, 181, 1214], [46, 220, 1221], [45, 244, 1226], [41, 265, 1228], [34, 282, 1227], [20, 295, 1222], [0, 301, 1219]],
    [[0, 162, 1236], [18, 170, 1237], [32, 186, 1240], [41, 218, 1244], [39, 243, 1244], [37, 264, 1246], [30, 281, 1244], [18, 293, 1240], [0, 298, 1237]], [[0, 170, 1257], [13, 178, 1258], [22, 194, 1262], [28, 214, 1262], [26, 238, 1259], [26, 260, 1262], [21, 279, 1260], [12, 290, 1256], [0, 294, 1253]]];
  nova('ecapuz', () => { tinta(M.pano, 0.5); loft('cabeca', 'capuz', VOLTAS.map((l) => [[...l, ...l.slice(1, -1).reverse().map(([d, y, p]) => [-d, y, p])].map(dq), CAP]), { ...so, cinta: true }); });

  // ==================== GOLA E XALE ====================
  const XALE = (p) => { const [d, y, q] = px(p), f = 0.8 * sm(y, 330, 372) * (1 - sm(Math.abs(d), 24, 52)), n = 0.45 * (1 - sm(y, 262, 300)); return pesos({ Neck: n, Spine2: (1 - n) * (1 - f), [q < 1220 ? 'XaleF' : 'XaleT']: (1 - n) * f }); };
  nova('egola', () => { tinta(M.pano, 0.5); // [y atrás, y do lado, y na frente, meia largura, frente, costas, quão aguda é a ponta]
    const G = [[288, 292, 314, 38, 1184, 1256, 1.3], [264, 274, 305, 45, 1172, 1267, 1.3], [236, 258, 298, 52, 1162, 1276, 1.4], [240, 261, 301, 55, 1159, 1279, 1.4], [262, 276, 311, 54, 1160, 1275, 1.4], [270, 284, 317, 55, 1160, 1273, 1.4], [276, 288, 323, 63, 1155, 1280, 1.5], [288, 295, 332, 64, 1157, 1279, 1.6], [295, 299, 340, 71, 1152, 1285, 1.7], [310, 306, 348, 70, 1156, 1283, 1.8], [320, 311, 356, 75, 1153, 1288, 2], [350, 317, 366, 76, 1155, 1288, 2.4], [381, 323, 373, 75, 1158, 1287, 3], [376, 320, 367, 70, 1166, 1281, 3]];
    loft('tronco', 'gola', G.map(([t, l, f, a, pf, pt, e], i) => { const n = 26, c0 = lerp(pf, pt, 0.5); return [Array.from({ length: n }, (_, j) => { const g = j / n * 2 * Math.PI, c = Math.cos(g), s = Math.sin(g), torto = i > 4 && i < 12 ? 2.2 * Math.sin(g * 3 + i * 1.3) : 0; return dq([a * Math.sign(s) * Math.abs(s) ** 0.85, l + (c > 0 ? f - l : t - l) * Math.abs(c) ** e + torto, c0 - c * (c > 0 ? c0 - pf : pt - c0)]); }), XALE]; }), { ...so, cinta: true }); });

  // a aba do ombro direito (no esquerdo está a ombreira) e a tira que cai dela
  const noOmbro = (g, a, b, y) => [-(72 + Math.cos(g * GRAU) * a), y, 1257 - Math.sin(g * GRAU) * b], ABA = pw('RightOmbreira:.8 Spine2:.2'), ABA2 = pw('AbaD');
  nova('eaba', () => { tinta(M.pano, 0.5);
    pano('ombro', 'aba', [[-118, 0], [118, 0], [104, 0.92], [70, 1.04], [34, 0.94], [8, 1.18], [-14, 0.98], [-46, 1.08], [-80, 0.94], [-104, 1]], [0, 0.45, 1.25], (g, v) => noOmbro(g, lerp(4, 27, v ** 0.8), lerp(10, 38, v ** 0.8), 299 + 17 * v ** 1.7 + 8 * v * (1 - Math.cos(g * GRAU))), ABA, { cols: [-84, -56, -28, 0, 28, 56, 84], esp: 3, fora: [-0.6, 0.8, 0] });
    pano('ombro', 'aba', [[-112, 0], [112, 0], [100, 1], [52, 0.94], [20, 1], [4, 1.42], [-18, 1.02], [-60, 0.96], [-100, 1]], [0, 1, 1.5], (g, v) => { const c = Math.max(0, Math.cos(g * GRAU)); return noOmbro(g, 33 + 5 * v * c, 39 + 2 * v, 328 + 26 * c + (22 + 8 * c) * v); }, ABA2, { cols: [-84, -56, -28, 0, 28, 56, 84], esp: 3, fora: [-1, 0, 0] }); });

  // ==================== JOIAS ====================
  /** Placa facetada: `forma` em volta do meio, `degraus` [escala, altura], pintada pelo pedaço da folha de frente com o meio em (X, Y). */
  const joia = (peca, tag, c, n, forma, degraus, [X, Y, sx = 1, sy = 1], w) => { const N = V(...n).normalize(), U = V(N.z, 0, -N.x).normalize(), W = N.clone().cross(U), O = dq(c), n0 = tris.length; // U para a esquerda dele, W para cima
    nova('ejoia', () => { tinta(M.ferro, 0.5); loft(peca, tag, degraus.map(([e, h]) => [forma.map(([u, v]) => O.clone().addScaledVector(U, u * e / ESC).addScaledVector(W, -v * e / ESC).addScaledVector(N, h / ESC)), w]), { ...so, cinta: true }); });
    for (let i = n0; i < tris.length; i++) tris[i].forEach((v, j) => { const r = v.s.clone().sub(O).sub(V(CX, 0, 0)); tris[i][j] = { ...v, pinta: { F: dq([X - 271 + r.dot(U) * ESC * sx, Y - r.dot(W) * ESC * sy, 0]).add(V(CX, 0, 0)) } }; }); };
  const noPeito = (d, y, h) => { const [a, f, t] = tabela(TRONCO, y), c0 = lerp(f, t, 0.48), s = (Math.abs(d) / a) ** (1 / 0.9), c = Math.sqrt(1 - s * s); return [[d, y, c0 - c * (c0 - f + 6) - h], [Math.sign(d) * s * 0.75, 0.12, c]]; };
  for (const [d, y, F, X, Y] of [[45, 354, [[-16, -4], [5, -16], [18, 3], [-3, 17]], 304, 356], [-43, 358, [[-12, -7], [1, -13], [13, 4], [2, 15]], 220, 359]]) { const [c, n] = noPeito(d, y, 3); joia('tronco', 'fivela', c, n, F, [[1.02, -4], [1.02, 2], [0.86, 4.4], [0.5, 4.4], [0.44, 2]], [X, Y], PEITO); }
  joia('quadril', 'joia', [0, 484, 1151], [0, 0, 1], [[0, -22], [24, 0], [0, 22], [-24, 0]], [[1, -4], [1, 2], [0.86, 4.6], [0.5, 5], [0.42, 3.4], [0.1, 6.5]], [250, 484], QUADRIL);
  joia('quadril', 'joia', [61, 545, 1172], [0.72, 0.06, 0.7], [[-21, -36], [2, -22], [17, -4], [13, 13], [3, 34], [-15, 6]], [[1, 0], [1, 4], [0.82, 6.4], [0.42, 6.8], [0.34, 5], [0.08, 8]], [320, 543, 0.95, 1], pw('Losango'));

  // ==================== CINTO ====================
  const CINTO = [[448, 60], [451, 65], [462, 64], [465, 61.5], [467, 65], [482, 66], [485, 63.5], [487, 66.5], [498, 68.5], [503, 69], [511, 64]].map(([y, a]) => [y, a, 1157 - (a - 62) * 0.6, 1250 + (a - 60)]);
  nova('ecinto', () => { tinta(M.pano, 0.5); loft('quadril', 'cinto', CINTO.map(([y, a, f, t]) => volta(y, a, f, t, coluna, { n: 22, e: 0.88 })), { ...so, cinta: true });
    for (const s of [1, -1]) { const n = 26, faixa = s > 0 ? 5.5 : 3; loft('quadril', 'cinta', Array.from({ length: n + 1 }, (_, i) => { const u = i / n * 360, y = 527 + s * 26 * Math.sin(u * GRAU) - 9 * Math.max(0, -Math.cos(u * GRAU)); return [[[-10.5, -2], [-9.5, faixa], [9.5, faixa], [10.5, -2]].map(([v, h]) => dq(naSaia(u, y + v, h))), QUADRIL]; }), { ...so, cinta: true }); } });

  // ==================== PANOS ====================
  const TAB = (p) => { const y = px(p)[1], q = sm(y, 528, 556), a = sm(y, 594, 642); return pesos({ Hips: 1 - q, Tab1: q * (1 - a), Tab2: q * a }); };
  nova('etabF', () => { tinta(M.pano, 0.5); pano('quadril', 'tabF', [[-30, 505], [30, 505], [31, 600], [32, 662], [20, 683], [18, 675], [10, 700], [1, 720], [-10, 692], [-19, 672], [-21, 677], [-33, 660], [-31, 600]], [505, 545, 585, 625, 665, 725], (d, y) => [d, y, lerp(1152, 1150, sm(y, 540, 700)) + 0.0085 * d * d], TAB, { cols: [-20, 0, 20], esp: 3, fora: [0, 0, 1] }); });
  const RASGO = [[26, 505], [24, 545], [31, 590], [38, 644], [37, 634], [44, 680], [49, 730], [53, 697], [60, 712], [66, 766], [69, 716], [74, 703], [80, 718], [86, 748], [94, 768], [103, 806], [100, 752], [102, 716], [108, 694], [111, 742], [114, 785], [120, 815], [122, 850], [133, 896], [130, 848], [134, 815], [132, 778], [138, 742], [143, 776], [151, 838], [150, 780], [148, 745], [156, 708], [162, 750], [171, 822], [170, 770], [169, 730], [178, 704],
    [184, 742], [191, 800], [193, 742], [199, 710], [205, 752], [210, 830], [213, 780], [217, 742], [225, 795], [227, 845], [236, 892], [236, 842], [242, 806], [243, 760], [248, 702], [255, 728], [259, 758], [255, 808], [265, 764], [272, 738], [277, 712], [284, 704], [291, 726], [295, 772], [299, 716], [308, 736], [314, 766], [317, 705], [322, 660], [329, 600], [336, 548], [334, 505]];
  const LINHAS = [505, 530, 555, 585, 615, 645, 680, 720, 755, 790, 825, 860, 900], cada = (a, b, n) => Array.from({ length: n - 1 }, (_, i) => lerp(a, b, (i + 1) / n));
  /** O lado de dentro do pano é escuro: a folha só mostra o de fora. */
  const avessa = (n0, tom) => { for (let i = n0; i < tris.length; i++) { const t = tris[i], n = t[1].s.clone().sub(t[0].s).cross(t[2].s.clone().sub(t[0].s)), [d, y, p] = px(t[0].s.clone().add(t[1].s).add(t[2].s).divideScalar(3)), [, f, q] = tabela(RODA, y); if (n.x * d - n.z * (p - lerp(f, q, 0.45)) < 0) { t.parte = null; t.forEach((v, j) => { t[j] = { ...v, ladrilho: ['pano', 0.5, tom + 0.1 * sm(y, 600, 800)] }; }); } } };
  { const n0 = tris.length; nova('esaia', () => { tinta(M.pano, 0.5); pano('quadril', 'saia', RASGO, LINHAS, (u, y) => naSaia(u, y, 1.6 * Math.cos(u * GRAU * 14) * sm(y, 540, 660)), SAIOTE, { cols: cada(26, 334, 22), esp: 2.6, fora: [0, 0, -1], furos: [[[113, 698], [117, 686], [120, 700], [116, 716]], [[240, 700], [244, 686], [247, 703], [243, 717]]] }); }); avessa(n0, 0.16); }
  // o forro: mais curto e mais claro, aparece por entre as pernas
  escala('pano', () => pano('quadril', 'forro', [[62, 540], [66, 640], [74, 700], [84, 752], [92, 738], [101, 790], [106, 748], [118, 742], [128, 808], [133, 758], [146, 740], [158, 792], [163, 748], [178, 730], [192, 786], [198, 742], [212, 748], [226, 806], [231, 750], [244, 740], [255, 792], [262, 736], [272, 754], [282, 700], [292, 640], [298, 540]], [540, 600, 660, 720, 760, 810], (u, y) => { const [d, , p] = naSaia(u, y); return [d * 0.8, y, lerp(1212, p, 0.8)]; }, SAIOTE, { cols: cada(62, 298, 13), esp: 2, fora: [0, 0, -1], furos: [[[122, 690], [126, 676], [130, 692], [126, 708]], [[230, 690], [233, 676], [237, 694], [233, 710]]] }), (n, [, y]) => 0.3 + 0.24 * sm(y, 620, 760) + 0.16 * luz(n));
  const noFundo = (d, y, h) => { const [a, f, t] = tabela(RODA, y), c0 = lerp(f, t, 0.45), s = Math.min(0.96, Math.abs(d) / a); return [d, y, c0 + Math.sqrt(1 - s * s) * (t - c0) + h]; };
  { const n0 = tris.length; nova('etabT', () => { tinta(M.pano, 0.5); pano('quadril', 'tabT', [[-41, 505], [53, 505], [53, 560], [66, 610], [80, 645], [112, 698], [120, 752], [101, 713], [90, 716], [84, 717], [72, 696], [80, 716], [76, 768], [58, 748], [23, 741], [18, 712], [10, 703], [5, 720], [3, 762], [-12, 742], [-22, 700], [-30, 645], [-41, 570]], [505, 540, 575, 610, 645, 680, 720, 770], (d, y) => noFundo(d, y, 5), SAIOTE, { cols: [-20, 10, 40, 70], esp: 2.6, fora: [0, 0, -1] }); }); avessa(n0, 0.2); }
}
