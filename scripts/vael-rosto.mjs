// O rosto de Vael, esculpido sobre a folha da cabeça careca (vael-careca.webp, 1672 px): a pele é uma malha só, do alto da cabeça ao queixo; no lado da caveira ela afunda, e os ossos, os dentes e a órbita são peças próprias postas por cima, com grossura de verdade.
// Um ponto da cabeça é [d, y, X]: d a partir do meio do rosto, y na vista de frente e X na vista do lado esquerdo, em pixels daquela folha.
import * as T from 'three';
import { V } from './kit-blocos.mjs';
import { GRAU, lerp, sm } from './kit-folha.mjs';

const K = 0.3882 * 1.45, MEIO = 1482; // pixels da folha do corpo por pixel desta; o eixo da cabeça na vista de lado
/** Da folha da cabeça para a do corpo, e a volta. */
export const daCabeca = ([d, y, X]) => [d * K, 142 + (y - 359) * K, 1650 + (X - 1365) * K];
export const paraCabeca = ([d, y, p]) => [d / K, 359 + (y - 142) / K, 1365 + (p - 1650) / K];
const em = (l, y, k = 1) => { let i = 0; while (i < l.length - 2 && y > l[i + 1][0]) i++; const a = l[i], b = l[i + 1]; return lerp(a[k], b[k], T.MathUtils.clamp((y - a[0]) / (b[0] - a[0]), 0, 1)); };
// a mesma altura não cai na mesma linha em todas as vistas: [linha na vista, quanto somar para chegar à de frente]
const LINHA = { E: [[238, 6], [265, 6], [321, 7], [340, 6], [373, 5], [396, 2.5], [410, 3], [425, 4], [437, 6], [470, 2]], D: [[237, 6], [353, 5], [391, 4], [404, 3], [422, 5.5], [467, 8]] };
const paraF = (v, y) => y + em(LINHA[v], y), deF = (v, y) => { let q = y - 5; for (let i = 0; i < 6; i++) q = y - em(LINHA[v], q); return q; };
const frenteX = (d, X) => 188 - 0.0435 * (X - 1363) + d; // na vista de frente a cabeça está virada 2,5 graus
/** Onde um ponto da cabeça cai em cada vista, em pixels da folha levados a 2000 de largura. */
export const naCareca = (v, P) => (q) => { const [d, y, X] = paraCabeca(q), o = /^orelha/.test(P); return (v === 'F' ? [frenteX(d, X), y] : v === 'T' ? [1169.5 - d, y - 2] : /X$/.test(P) ? [2330 - X, o ? y - 9 : deF('D', y)] : [X, o ? y - 8 : deF('E', y)]).map((x) => x / 0.836); };
/** Passagem da vista de frente para a de lado, pelo ângulo em volta da cabeça. */
export const ladoCareca = (P, q) => { const [d, y, X] = paraCabeca(q), roda = P === 'faceX' ? sm(y, 366, 371) : sm(y, 402, 412); return sm(Math.atan2(Math.abs(d), MEIO - X) / GRAU, lerp(36, 19, roda), lerp(50, 27, roda)); }; // a roda da bochecha e a mandíbula saem inteiras da vista de lado

// ---------- a cabeça lisa ----------
const LARGO = [[244.6, 17], [251, 33], [261, 52], [273, 65.5], [285, 75.5], [297, 81.5], [309, 85], [321, 87], [345, 88], [360, 87], [375, 84.5], [390, 81], [405, 76]];
const FRENTE = [[244.6, 1453], [250, 1437], [254, 1433], [266, 1413], [278, 1401], [290, 1392], [302, 1385], [314, 1381], [326, 1378], [337, 1376], [343, 1375.5], [350, 1378], [357, 1382], [370, 1386], [386, 1386], [398, 1382], [408, 1379], [416, 1379], [425, 1381], [434, 1381], [442, 1384], [452, 1385], [462, 1385.5], [470, 1390], [475, 1397]];
const COSTAS = [[244.6, 1507], [252, 1527], [264, 1547], [276, 1560], [288, 1570], [300, 1576], [312, 1581], [324, 1585], [336, 1586], [350, 1585], [360, 1582], [372, 1576], [384, 1569], [396, 1562], [408, 1560], [425, 1561]];
const CURVA = [[250, 2], [275, 1.9], [300, 1.5], [320, 1.36], [410, 1.3]]; // 2 é redondo; menos, a frente é mais em cunha
const MAXILAR = [[0, 0, 475, 1397], [0.2, 16, 474, 1398], [0.35, 27, 465, 1409], [0.47, 37, 457, 1424], [0.59, 46, 450, 1440], [0.71, 56, 443, 1456], [0.83, 66, 435, 1472], [0.91, 71, 425, 1482], [1, 76, 405, 1490]], PORY = MAXILAR.slice(1).reverse().map(([, d, y, X]) => [y, d, X]);
const lisa = (d, y) => {
  const f = em(FRENTE, y), a = em(LARGO, y), p = em(CURVA, y), k = Math.min(1, Math.abs(d) / a), alto = MEIO - (MEIO - f) * (1 - k ** p) ** (1 / p); if (y < 385) return alto;
  const dj = Math.max(16, em(PORY, y)), baixo = f + (em(PORY, y, 2) - f) * (Math.abs(d) / dj) ** 1.6; return lerp(alto, baixo, sm(y, 385, 405));
};
/** Ponto da cabeça lisa no ângulo `g` (0 na frente, 90 na orelha) e na altura `y`; `h`: quanto sai para fora. */
const noAngulo = (g, y) => { const s = Math.sign(g) || 1, r = Math.abs(g) * GRAU; let a = 0, b = 120; for (let i = 0; i < 26; i++) { const m = (a + b) / 2; Math.atan2(m, MEIO - Math.min(lisa(m, y), 1540)) < r ? a = m : b = m; } return [s * a, y, lisa(a, y)]; };
const paraFora = (g, y) => { const v = (q) => V(...q), n = v(noAngulo(g + 2, y)).sub(v(noAngulo(g - 2, y))).cross(v(noAngulo(g, Math.min(470, y + 4))).sub(v(noAngulo(g, y - 4)))).normalize(); return n.dot(V(Math.sin(g * GRAU), 0, -Math.cos(g * GRAU))) < 0 ? n.negate() : n; };
const sobre = (g, y, h = 0) => { const n = paraFora(g, y), q = noAngulo(g, y); return [q[0] + n.x * h, q[1] + n.y * h, q[2] + n.z * h]; };
const angulo = (d, X) => Math.atan2(d, MEIO - X) / GRAU;

// ---------- o que o rosto tem por cima da cabeça lisa ----------
const NARIZ = [[347, 0], [352, 1], [357, 2.5], [367, 13], [384, 24], [393, 28], [398, 25.5], [403, 13], [407, 2], [411, 0]], bolha = (d, y, a, b, ra, rb) => { const r = ((d - a) / ra) ** 2 + ((y - b) / rb) ** 2; return r >= 1 ? 0 : (1 - r) ** 2; };
/** Quanto a pele sai para a frente (positivo) em cada ponto. `pele`: o lado inteiro, com olho e sobrancelha. */
const feicao = (d, y, pele) => {
  const a = Math.abs(d), larg = em([[347, 5], [367, 6], [393, 7.5], [411, 7]], y), base = em([[347, 10], [367, 14], [384, 18], [398, 21], [411, 17]], y); let h = em(NARIZ, y) * T.MathUtils.clamp((base - a) / (base - larg), 0, 1) ** 1.15;
  h += 5 * bolha(a, y, 14.5, 397, 9, 9); const boca = Math.max(0, 1 - (a / 31) ** 2); h += boca * (4.6 * Math.exp(-(((y - 418) / 4.4) ** 2)) - 3 * Math.exp(-(((y - 425.5) / 2.6) ** 2)) + 3.8 * Math.exp(-(((y - 432) / 4) ** 2)) - 2.4 * Math.exp(-(((y - 441) / 4.5) ** 2))) + 2.6 * bolha(a, y, 0, 459, 20, 15);
  if (!pele) return h;
  const olho = Math.min(1, 1.7 * bolha(a, y, 37, 358, 31, 17)); h += -11 * olho + 6.5 * bolha(a, y, 37, 358.5, 19, 9); // a órbita e o globo do olho dentro dela
  h += 4.5 * Math.exp(-(((y - lerp(350, 334, T.MathUtils.clamp((a - 10) / 40, 0, 1))) / 6.5) ** 2)) * sm(a, 4, 14) * (1 - sm(a, 54, 70)); // o osso da sobrancelha
  return h + 4 * bolha(a, y, 57, 384, 24, 17) - 4.5 * bolha(a, y, 47, 420, 22, 22);
};

// ---------- os ossos à mostra ----------
// cada marca: [coluna e linha na vista de frente, coluna e linha na de lado, altura]; 0 quando só uma das vistas a mostra
const FRONTAL = [[226, 271, 1409, 268], [230, 272, 1418, 265.5], [240, 281, 1423, 279], [250, 295, 1428, 289], [254, 306, 1424, 302], [253, 320, 1424, 316], [254, 334, 1427, 331], [259, 343, 1434, 337.5], [0, 0, 1442, 342.5], [258, 354, 1440, 351], [257.5, 362, 1442, 358], [0, 0, 1447, 364], [0, 0, 1455, 365], [0, 0, 1463, 363.5, 2], [0, 0, 1471.5, 359, 0.6], [0, 0, 1468, 374, 0.8], [0, 0, 1461, 376.5, 2], [0, 0, 1455, 376.5], [0, 0, 1445, 383], [0, 0, 1436, 390], [248, 398, 1429, 396], [243, 395, 1421, 392], [237, 392, 1413, 389.5], [231, 400, 1408, 395], [229, 411, 1404, 409], [222, 412, 1395, 409.5], [215, 412, 1388, 409.5], [210.5, 413, 1384, 410], [207.5, 406, 1384, 404], [213, 400, 1390, 399], [211.5, 391, 1391, 391], [208, 385, 1389, 383], [205, 381, 1385, 377.5], [200, 376, 1381, 374], [197.5, 372, 1379.5, 369], [200.5, 363.5, 1374, 363], [205, 358, 1382, 355], [204, 354, 1381, 349], [202, 351, 1380.5, 343], [204, 344, 1381, 337.5], [214, 340, 1387, 332], [217.5, 334, 1389, 327], [213.5, 328, 1388, 321], [221, 325.5, 1393, 320], [224.5, 321, 1395.5, 316], [224.5, 314.5, 1395.5, 310], [219.5, 308, 1393.5, 303.5], [227, 306, 1399, 302], [230.5, 300, 1404, 295], [230.5, 296, 1404, 293], [227, 292, 1402, 290], [232.5, 290, 1408, 286.5], [232.5, 284, 1409.5, 280], [229.5, 277, 1409, 273]];
const ORBITA = [[207, 357, 1391, 350], [215, 352, 1396, 343], [224, 349, 1401, 340.5], [232, 347, 1407, 340], [241, 346, 1414, 341], [248, 348, 1421, 345], [251.5, 353, 1426, 350], [251, 361, 1427.5, 357], [249, 368, 1424.5, 365], [244, 374, 1418, 371], [236, 378, 1411, 373], [227, 377, 1404, 371], [219, 374, 1399, 368], [211, 370.5, 1394, 365], [206, 363, 1391, 357]];
const FRONTAL_ALTO = [[210, 347, 1387, 341, 7], [224, 343, 1399, 334, 9], [240, 339, 1412, 332, 10], [252, 341, 1428, 340, 9], [0, 0, 1434, 347, 8], [233, 312, 1405, 306, 6], [240, 300, 1414, 295, 7], [245, 322, 1416, 318, 7], [228, 331, 1396, 324, 6], [237, 284, 1415, 279, 6], [0, 0, 1434, 366, 9.5], [0, 0, 1422, 380, 10.5], [0, 0, 1409, 381, 8], [0, 0, 1442, 371, 9.5], [0, 0, 1454, 370, 6.5], [0, 0, 1464, 367, 3.6], [214, 378, 1393, 373, 6], [226, 383, 1400, 378, 4], [236, 384, 1410, 377, 8], [222, 392, 1398, 388, 4], [218, 403, 1393, 401, 5], [226, 403, 1400, 401, 4], [206, 371, 1384, 366, 6]];
const FUNDO_MAXILA = [[0, 0, 1406, 393], [0, 0, 1413, 388], [0, 0, 1424, 392], [0, 0, 1429, 398], [0, 0, 1427, 409], [0, 0, 1418, 407.5], [0, 0, 1410, 410], [0, 0, 1402, 409]], FUNDO_ALTO = [[0, 0, 1412, 399, -7], [0, 0, 1421, 400, -5]];
const MANDIBULA = [[0, 0, 1448, 389], [0, 0, 1452, 395], [0, 0, 1458, 398], [0, 0, 1463, 395], [0, 0, 1467, 389], [0, 0, 1474, 383, 1], [0, 0, 1473, 400, 1.6], [0, 0, 1472, 413, 2], [0, 0, 1474.5, 426], [0, 0, 1462, 440], [0, 0, 1446, 447.5], [0, 0, 1430, 455], [224, 453, 1414, 463.5], [218, 461, 1405, 467], [204, 472, 1397, 470], [204.5, 463, 1391.5, 462], [209, 458, 1391, 456], [210, 451, 1395, 453], [208, 446, 1394, 445], [211.5, 444, 1392, 438], [218, 441, 1400, 437.5], [223, 438, 1407, 436.5], [228, 433, 1416, 434], [0, 0, 1425, 431], [0, 0, 1430, 427], [0, 0, 1436, 428.5], [0, 0, 1441, 426], [0, 0, 1446, 420], [0, 0, 1448, 411], [0, 0, 1447, 403], [0, 0, 1443, 395]];
const MANDIBULA_ALTO = [[213, 456, 1399, 456, 7], [215, 448, 1401, 445, 5], [0, 0, 1415, 447, 8], [0, 0, 1422, 440, 7], [0, 0, 1434, 440, 8], [0, 0, 1448, 433, 8], [0, 0, 1460, 418, 6], [0, 0, 1458, 405, 3], [0, 0, 1467, 426, 7], [0, 0, 1454, 418, 7]];
/** Dentes: [centro, meia largura e meia altura na vista de frente; o mesmo na de lado]. */
const DENTES = [[214, 421, 3.1, 8, 1388.4, 417.8, 3.2, 7.8], [221.2, 420.5, 2.9, 7.6, 1396, 417.8, 3.5, 7.8], [227, 419, 2.3, 6.8, 1404.5, 417.4, 3.8, 7.4], [231.6, 418.5, 1.5, 5.6, 1413, 416, 3.8, 6.4], [0, 0, 0, 0, 1423, 412.8, 4.3, 5.8], [213, 437.5, 3, 8, 1391.2, 431.8, 3.4, 5.6], [219.6, 435, 2.6, 6, 1398.4, 432.2, 3.7, 6], [225.2, 432.6, 2.3, 5.4, 1407, 430.8, 4, 5.4], [229.4, 430, 1.7, 5, 1415.4, 428.4, 4.3, 5.6], [0, 0, 0, 0, 1424.6, 425.6, 4.6, 5.6]];
/** Onde a carne falta entre os ossos, e quanto o fundo recua na frente (dentes) e no vão atrás da maçã do rosto. */
const VAO = [[209, 408, 1383, 405], [0, 0, 1404, 392], [0, 0, 1431, 393], [0, 0, 1449, 380], [0, 0, 1464, 377], [0, 0, 1470, 384], [0, 0, 1466, 394], [0, 0, 1452, 400], [0, 0, 1451, 418], [0, 0, 1441, 431], [0, 0, 1428, 435], [0, 0, 1408, 440], [209, 445, 1391, 441]];

/** Uma marca posta na cabeça lisa: ângulo e altura (a média das duas vistas) e o ponto da pintura em cada uma. */
const marca = ([fx, fy, ex, ey, h]) => {
  const y = fx && ex ? (fy + paraF('E', ey)) / 2 : fx ? fy : paraF('E', ey), g = [];
  if (fx) { let d = fx - 188; for (let i = 0; i < 4; i++) d = fx - 188 + 0.0435 * (lisa(d, y) - 1363); g.push(angulo(d, lisa(d, y))); }
  if (ex) { let a = 0, b = 110; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; lisa(m, y) < ex ? a = m : b = m; } g.push(angulo(a, Math.max(ex, lisa(0, y)))); }
  const G = g.reduce((s, x) => s + x, 0) / g.length, q = noAngulo(G, y); return { g: G, y, h, F: fx ? [fx - 188 + 0.0435 * (q[2] - 1363), fy, q[2]] : q, E: ex ? [q[0], paraF('E', ey), ex] : q };
};
const PX = 1.5, plano = (m) => [m.g * PX, m.y]; // graus e linhas na mesma medida, para cortar e medir
const dentroDe = (l, [x, y]) => { let k = false; l.forEach(([x0, y0], i) => { const [x1, y1] = l[(i + 1) % l.length]; if (y0 > y !== y1 > y && x < (x1 - x0) * (y - y0) / (y1 - y0) + x0) k = !k; }); return k; };
/** Distância até a beira de um contorno: positiva por dentro. */
const ateBeira = (l, p) => { let m = 1e9; l.forEach((a, i) => { const b = l[(i + 1) % l.length], ux = b[0] - a[0], uy = b[1] - a[1], t = T.MathUtils.clamp(((p[0] - a[0]) * ux + (p[1] - a[1]) * uy) / (ux * ux + uy * uy), 0, 1); m = Math.min(m, Math.hypot(p[0] - a[0] - ux * t, p[1] - a[1] - uy * t)); }); return dentroDe(l, p) ? m : -m; };
/** Triangulação de Delaunay (Bowyer e Watson) de pontos [x, y]. */
function delaunay(P) {
  const n = P.length, Q = [...P, [-1e4, -1e4], [1e4, -1e4], [0, 2e4]]; let L = [[n, n + 1, n + 2]];
  const circ = ([a, b, c]) => { const [ax, ay] = Q[a], [bx, by] = Q[b], [cx, cy] = Q[c], d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by)), A = ax * ax + ay * ay, B = bx * bx + by * by, C = cx * cx + cy * cy, x = (A * (by - cy) + B * (cy - ay) + C * (ay - by)) / d, y = (A * (cx - bx) + B * (ax - cx) + C * (bx - ax)) / d; return [x, y, (ax - x) ** 2 + (ay - y) ** 2]; };
  L = L.map((t) => ({ t, c: circ(t) }));
  P.forEach(([x, y], i) => { const fora = L.filter((q) => (x - q.c[0]) ** 2 + (y - q.c[1]) ** 2 < q.c[2]), ar = new Map(); for (const { t } of fora) for (let k = 0; k < 3; k++) { const a = t[k], b = t[(k + 1) % 3], c = Math.min(a, b) + '_' + Math.max(a, b); ar.set(c, ar.has(c) ? null : [a, b]); } L = L.filter((q) => !fora.includes(q)); for (const e of ar.values()) if (e) L.push({ t: [e[0], e[1], i], c: circ([e[0], e[1], i]) }); });
  return L.map((q) => q.t).filter((t) => t.every((i) => i < n));
}
const entre = (a, b) => { const m = (p, q) => p.map((x, i) => (x + q[i]) / 2); return { g: (a.g + b.g) / 2, y: (a.y + b.y) / 2, h: a.h === undefined ? undefined : (a.h + b.h) / 2, F: m(a.F, b.F), E: m(a.E, b.E) }; };

export function rostoVael({ k, CX, PELE }) {
  const { tris, loft, dq, tinta, nova, so, pw, malha } = k, CABE = pw('Head'), P3 = (q) => dq(daCabeca(q));
  const orb = ORBITA.map(marca), vao = VAO.map(marca), planoO = orb.map(plano), planoV = vao.map(plano);
  /** Desenha uma malha e guarda em cada vértice de onde sai a cor dele: `Q` = { nome: { p, F, E } }. `some`: as faces só com esses pontos (o avesso, que fecha a peça) saem depois. */
  const peca = (tag, Q, f, some = null) => { const n = tris.length, fim = new Set(), r = (p) => [p.x, p.y, p.z].map((x) => Math.round(x * 2e4)).join(), de = new Map(), P = {}; for (const [m, q] of Object.entries(Q)) { P[m] = P3(q.p); if (some?.test(m)) fim.add(r(P[m].clone().add(V(CX, 0, 0)))); if (q.F) de.set(r(P[m].clone().add(V(CX, 0, 0))), { F: P3(q.F).add(V(CX, 0, 0)), E: P3(q.E).add(V(CX, 0, 0)), T: P3(q.F).add(V(CX, 0, 0)) }); } malha('cabeca', tag, P, f, CABE, { ...so, funda: 0 }); for (let i = n; i < tris.length; i++) tris[i].forEach((v) => { const q = de.get(r(v.s || v.p)); if (q) v.pinta = q; }); if (some) for (let i = tris.length - 1; i >= n; i--) if (tris[i].every((v) => fim.has(r(v.s || v.p)))) tris.splice(i, 1); };

  // ==================== PELE ====================
  const COL = [0, 0.06, 0.125, 0.19, 0.265, 0.345, 0.425, 0.505, 0.585, 0.665, 0.745, 0.825, 0.91, 1], ATRAS = [16, 36, 56, 74, 90], ALTURAS = [244.8, 251, 264, 276, 289, 302, 314, 325, 334, 342, 348.5, 354, 358.5, 363.5, 370, 377, 384.5, 392, 398.5, 405], BAIXO = [0.17, 0.27, 0.37, 0.5, 0.65, 0.82, 1];
  const noRosto = (c, j) => { const alto = j < ALTURAS.length, y0 = alto ? ALTURAS[j] : 405, s = alto ? 0 : BAIXO[j - ALTURAS.length], v = Math.abs(c), i = COL.length - 1, lad = Math.sign(c) || 1;
    if (v <= i) { const k = COL[v]; let d = em(LARGO, y0) * k, y = y0, X; if (!alto) { const mx = (n) => em(MAXILAR, k, n); d = lerp(d, mx(1), s); y = lerp(405, mx(2), s); X = s === 1 ? mx(3) : lisa(d, y); } else X = v === i ? lerp(MEIO, 1490, sm(y, 385, 405)) : lisa(d, y); return [lad * d, y, X]; }
    const g = ATRAS[v - i - 1] * GRAU, y = lerp(y0, [410, 416, 422, 425, 425][v - i - 1], s), a = y > 405 ? lerp(76, 67, (y - 405) / 20) : em(LARGO, y); return [lad * a * Math.cos(g) ** 0.9 * (v === i + 5 ? 0 : 1), y, MEIO + (em(COSTAS, y) - MEIO) * Math.sin(g)]; };
  const N = COL.length + ATRAS.length - 1, cols = Array.from({ length: 2 * N }, (_, i) => i - N + 1), linhas = ALTURAS.length + BAIXO.length, Q = { topo: { p: [0, 243.4, MEIO], F: [0, 264, MEIO], E: [0, 264, MEIO] } }, nome = (c, j) => `${c === -N || c >= 0 ? '' : 'n'}${Math.abs(c)}_${j}`;
  for (const c of cols) for (let j = 0; j < linhas; j++) { const q = noRosto(c, j), pele = c < 0, frente = Math.abs(c) < COL.length, g = angulo(q[0], q[2]); let h = 0, p = q;
    if (frente) { p = [q[0], q[1], q[2] - feicao(q[0], q[1], pele) * (j === linhas - 1 ? 0 : 1)]; if (c > 0) { const m = [g * PX, q[1]], o = ateBeira(planoO, m), v = ateBeira(planoV, m); h = Math.max(27 * T.MathUtils.clamp((o + 4) / 3, 0, 1), lerp(9, 18, sm(g, 24, 46)) * T.MathUtils.clamp((v + 2) / 5, 0, 1)); if (h) { const n = paraFora(g, q[1]); p = [p[0] - n.x * h, p[1] - n.y * h * 0.3, p[2] - n.z * h]; } } }
    const cor = q[1] > 264 ? q : [q[0] * 0.55, 264, T.MathUtils.clamp(q[2], 1450, 1520)]; Q[nome(c, j)] = { p, F: cor, E: cor }; } // no alto a folha só mostra a beira: a cor vem de um pouco abaixo
  const f = []; for (const c of cols) { const a = c - 1; f.push(`topo ${nome(a, 0)} ${nome(c, 0)}`); for (let j = 0; j + 1 < linhas; j++) { const [A, B, C, D] = [nome(a, j), nome(c, j), nome(c, j + 1), nome(a, j + 1)], t = (x, y) => V(...Q[x].p).distanceTo(V(...Q[y].p)); if (t(A, C) < t(B, D)) f.push(`${A} ${B} ${C}`, `${A} ${C} ${D}`); else f.push(`${A} ${B} ${D}`, `${B} ${C} ${D}`); } }
  nova('face', () => { tinta(PELE, 0.5); peca('face', Q, f);
    // por baixo do queixo, até o pescoço
    const R = {}, l = [], q = Array.from({ length: 2 * COL.length - 1 }, (_, i) => i - COL.length + 1).filter((c) => Math.abs(c) < COL.length - 1); q.forEach((c, i) => { const [d, y, X] = noRosto(c, linhas - 1), t = Math.abs(d) / 76; R['a' + i] = { p: [d, y, X] }; R['b' + i] = { p: [d * 0.86, Math.min(y - 1, 469), X + lerp(38, 12, t)] }; if (i) l.push(`a${i - 1} a${i} b${i} b${i - 1}`); }); tinta(PELE, 0.2); peca('papo', R, l); });
  // a sobrancelha branca, em relevo no lado inteiro
  nova('face', () => { const cima = [[124, 337], [137, 329], [157, 337.2], [175.5, 344.5]], baixo = [[125, 339], [139, 335.5], [157, 344], [176, 352.5]], S = {}, l = [], q = ([x, y], z) => { let d = x - 188; for (let i = 0; i < 4; i++) d = x - 188 + 0.0435 * (lisa(d, y) - 1363); const X = lisa(d, y); return { p: [d, y, X - feicao(d, y, true) - z], F: [d, y, X], E: [d, y, X] }; }; tinta(PELE, 0.5);
    cima.forEach((c, i) => { S['a' + i] = q(c, i ? 3 : 0.5); S['b' + i] = q(baixo[i], i ? 3.6 : 0.8); S['c' + i] = q(c, -4); S['d' + i] = q(baixo[i], -4); if (i) l.push(`a${i - 1} a${i} b${i} b${i - 1}`, `c${i - 1} c${i} a${i} a${i - 1}`, `b${i - 1} b${i} d${i} d${i - 1}`, `d${i - 1} d${i} c${i} c${i - 1}`); }); l.push('a0 b0 d0 c0', 'a3 b3 d3 c3'); peca('sobrancelha', S, l, /^[cd]/); });
  for (const t of tris) if (t.parte === 'face') t.parte = t.tag === 'papo' ? null : t[0].p.x + t[1].p.x + t[2].p.x > 3 * CX ? 'faceS' : 'faceX';

  // ==================== OSSOS ====================
  /** Placa de osso: `fora` é o contorno, `furo` o buraco e `alto` as marcas do miolo, com a altura de cada uma. `h`: a altura da beira; `grosso`: até onde a parede desce. A parede leva a cor do osso logo ao lado dela. */
  const osso = (tag, fora, alto, { furo = null, h = 3.4, grosso = 11, hFuro = 4.5, fundoFuro = 9 } = {}) => {
    let L = [fora.map(marca), ...(furo ? [furo.map(marca)] : [])]; const M = alto.map(marca); let T0, P;
    for (let vez = 0; vez < 6; vez++) { P = [...L.flat(), ...M]; T0 = delaunay(P.map(plano)); const ar = new Set(T0.flatMap((t) => [0, 1, 2].map((i) => [t[i], t[(i + 1) % 3]].sort((a, b) => a - b).join('_')))); let i0 = 0, falta = false; L = L.map((l) => { const s = []; l.forEach((q, i) => { const a = i0 + i, b = i0 + (i + 1) % l.length; s.push(q); if (!ar.has([a, b].sort((x, y) => x - y).join('_'))) { s.push(entre(q, l[(i + 1) % l.length])); falta = true; } }); i0 += l.length; return s; }); if (!falta) break; }
    P = [...L.flat(), ...M]; const cont = L.map((l) => l.map(plano)), S = {}, l = [], n0 = L[0].length, nB = L.flat().length;
    P.forEach((q, i) => { S['t' + i] = { p: sobre(q.g, q.y, q.h ?? (i < n0 ? h : hFuro)), F: q.F, E: q.E }; });
    for (const t of T0) { const c = [0, 1].map((n) => t.reduce((s, i) => s + plano(P[i])[n] / 3, 0)); if (dentroDe(cont[0], c) && !(cont[1] && dentroDe(cont[1], c))) l.push(t.map((i) => 't' + i).join(' ')); }
    // paredes: do contorno para dentro da cabeça; a pintura delas é a faixa do osso junto da beira
    let i0 = 0; L.forEach((a, n) => { const s = a.reduce((x, q, i) => { const r = a[(i + 1) % a.length]; return x + plano(q)[0] * r.y - plano(r)[0] * q.y; }, 0) > 0 ? 1 : -1, dir = (n ? -1 : 1) * s; a.forEach((q, i) => { const [x0, y0] = plano(a[(i + a.length - 1) % a.length]), [x1, y1] = plano(a[(i + 1) % a.length]), m = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / m * dir, ny = (x1 - x0) / m * dir, d = marcaEm(q, nx * 3.6, ny * 3.6); S['p' + (i0 + i)] = { p: sobre(q.g, q.y, n ? -fundoFuro : h - grosso), F: d.F, E: d.E }; const j = (i + 1) % a.length; l.push(`t${i0 + i} t${i0 + j} p${i0 + j} p${i0 + i}`); }); i0 += a.length; });
    // o avesso fecha a peça, para ela ter dentro e fora
    for (const t of T0) { const c = [0, 1].map((n) => t.reduce((s, i) => s + plano(P[i])[n] / 3, 0)); if (dentroDe(cont[0], c) && !(cont[1] && dentroDe(cont[1], c))) l.push(t.map((i) => (i < nB ? 'p' : 'm') + i).join(' ')); }
    M.forEach((q, i) => { S['m' + (nB + i)] = { p: sobre(q.g, q.y, h - grosso), F: q.F, E: q.E }; }); peca(tag, S, l, /^[pm]/);
  };
  const marcaEm = (q, x, y) => ({ F: [q.F[0] + x / PX * 1.1, q.F[1] + y, q.F[2]], E: [q.E[0], q.E[1] + y, q.E[2] + x] });
  nova('ossoS', () => { tinta(PELE, 0.5);
    osso('frontal', FRONTAL, FRONTAL_ALTO, { furo: ORBITA }); osso('maxila', FUNDO_MAXILA, FUNDO_ALTO, { h: -4, grosso: 8 }); osso('mandibula', MANDIBULA, MANDIBULA_ALTO, { grosso: 13 });
    // dentes: um a um, com a gengiva funda e escura entre eles
    const O = [[-0.45, -1], [0.45, -1], [1, -0.45], [0.95, 0.5], [0.45, 1], [-0.45, 1], [-0.95, 0.5], [-1, -0.45]];
    for (const [fx, fy, fa, fb, ex, ey, ea, eb] of DENTES) { const S = {}, l = [], q = (a, b, s) => marca([fx ? fx + a * fa * s : 0, fy + b * fb * s, ex + a * ea * s, ey + b * eb * s]); O.forEach(([a, b], i) => { const j = (i + 1) % 8, A = q(a, b, 1), B = q(a, b, 0.6), D = q(a, b, 0.8); S['a' + i] = { p: sobre(A.g, A.y, -1), F: D.F, E: D.E }; S['b' + i] = { p: sobre(B.g, B.y, 2.6), F: B.F, E: B.E }; S['c' + i] = { p: sobre(A.g, A.y, -9), F: D.F, E: D.E }; l.push(`a${i} a${j} b${j} b${i}`, `c${i} c${j} a${j} a${i}`); }); l.push('b0 b1 b2 b3 b4 b5 b6 b7', 'c7 c6 c5 c4 c3 c2 c1 c0'); peca('dente', S, l, /^c/); } });
  // a órbita: um poço com o olho aceso no fundo
  nova('orbitaS', () => { tinta(PELE, 0.2); const c = marca([227.5, 361, 1408, 355]), S = {}, l = [], n = orb.length, anel = (q, s) => { const m = (a, b) => a.map((x, i) => lerp(b[i], x, s)); return { g: lerp(c.g, q.g, s), y: lerp(c.y, q.y, s), F: m(q.F, c.F), E: m(q.E, c.E) }; }, A = [[1.1, -1], [0.97, -10], [0.72, -19], [0.4, -23]]; orb.forEach((q, i) => { const j = (i + 1) % n; A.forEach(([s, h], r) => { const m = anel(q, s), z = anel(q, [0.94, 0.9, 0.84, 0.84][r]); S[`r${r}_${i}`] = { p: sobre(m.g, m.y, h), F: z.F, E: z.E }; if (r) l.push(`r${r - 1}_${i} r${r - 1}_${j} r${r}_${j} r${r}_${i}`); }); S['z' + i] = { p: sobre(anel(q, 1.1).g, anel(q, 1.1).y, -30), F: c.F, E: c.E }; l.push(`r3_${i} r3_${j} fim`, `r0_${i} r0_${j} z${j} z${i}`); }); S.fim = { p: sobre(c.g, c.y, -23), F: anel(orb[0], 0.7).F, E: c.E }; l.push(orb.map((_, i) => 'z' + i).join(' ')); const n0 = tris.length; peca('orbita', S, l, /^z/); const f0 = P3(S.fim.p).x + CX; for (const t of tris.slice(n0)) if (t.some((v) => Math.abs((v.s || v.p).x - f0) < 1e-6)) { const q = t.find((v) => Math.abs((v.s || v.p).x - f0) > 1e-6).pinta; t.forEach((v) => { v.pinta = q; }); } // o fundo do poço é escuro: a pintura do olho fica só no olho
    const e = marca([226.6, 360, 1407, 354.5]), G = {}, u = []; Array.from({ length: 10 }, (_, i) => { const a = i / 10 * 2 * Math.PI, x = Math.cos(a), y = Math.sin(a), j = (i + 1) % 10, F = (s) => [e.F[0] + x * 13 * s, e.F[1] + y * 8.5 * s, e.F[2]], g = (s) => e.g + 8 + x * 10 * s; G['a' + i] = { p: sobre(g(1), e.y + y * 9.5, -16), F: F(1), E: F(1) }; G['b' + i] = { p: sobre(g(0.62), e.y + y * 6, -9.5), F: F(0.66), E: F(0.66) }; u.push(`a${i} a${j} b${j} b${i}`, `b${i} b${j} o`); }); G.o = { p: sobre(e.g + 8, e.y, -7), F: e.F, E: e.F }; u.push(Array.from({ length: 10 }, (_, i) => 'a' + i).join(' ')); peca('olho', G, u, /^a/); });

  // ==================== PESCOÇO E ORELHAS ====================
  nova('pescoco', () => { tinta(PELE, 0.5); const E = (y, a, f, b, w) => [Array.from({ length: 16 }, (_, i) => { const g = i / 16 * 2 * Math.PI, m = 1503, c = Math.cos(g), s = Math.sin(g); return P3([a * Math.sign(s) * Math.abs(s) ** 0.9, y, c > 0 ? m - c * (m - f) : m - c * (b - m)]); }), pw(w)]; loft('cabeca', 'pescoco', [E(404, 60, 1452, 1554, 'Head'), E(424, 65, 1444, 1560, 'Head'), E(452, 66, 1440, 1565, 'Neck:.5 Head:.5'), E(480, 67, 1438, 1571, 'Neck'), E(530, 74, 1434, 1590, 'Neck:.4 Spine2:.6'), E(572, 76, 1430, 1600, 'Spine2')], so); });
  for (const t of tris) if (t.parte === 'pescoco') t.parte = t[0].p.x + t[1].p.x + t[2].p.x > 3 * CX ? 'pescocoS' : 'pescocoX';
  for (const s of [1, -1]) nova(s > 0 ? 'orelhaS' : 'orelhaX', () => { tinta(PELE, 0.5); // beira de fora, concha funda e as costas da orelha
    const F = { A: [84, 361, 1484], M: [92, 350, 1500], N: [114, 341, 1532], P: [149, 328, 1572], B: [137, 346, 1561], C: [121, 370, 1546], D: [108, 391, 1530], E: [98, 402, 1515], G: [89, 407, 1501], H: [83, 400, 1487], I: [83, 380, 1486] }, D = { a: [88, 368, 1494, 3], m: [97, 358, 1506, 8], n: [117, 349, 1536, 7], p: [139, 336, 1563, 2], c: [121, 361, 1546, 6], d: [109, 378, 1531, 8], e: [97, 389, 1513, 4], h: [88, 387, 1496, 3], o: [98, 372, 1514, 8] }, G = V(-0.6, 0, 0.8), Q = {}, q = ([d, y, X, r = 0], z = 0) => { const k = r + z; const m = [114, 369, 1524], c = z || !r ? [d, y, X].map((x, i) => lerp(m[i], x, 0.93)) : [d, y, X]; return { p: [s * (d + G.x * k), y, X + G.z * k], F: [s * c[0], c[1], c[2]], E: [s * c[0], c[1], c[2]] }; }; // a beira tira a cor um pouco para dentro, longe do contorno a tinta
    for (const [n, l] of Object.entries(F)) { Q[n] = q(l); Q[n + '2'] = q(l, n === 'P' ? 2 : 13); } for (const [n, l] of Object.entries(D)) Q[n] = q(l);
    const V_ = 'AMNPBCDEGHI', f = ['A M m a', 'M N n m', 'N P p n', 'P B p', 'B C c p', 'C D d c', 'D E e d', 'E G e', 'G H h e', 'H I h', 'I A a h', 'a m o', 'm n o', 'n c o', 'n p c', 'c d o', 'd e o', 'e h o', 'h a o', 'A2 M2 I2', 'M2 N2 C2 D2', 'N2 P2 B2 C2', 'M2 D2 E2 I2', 'E2 G2 H2 I2']; [...V_].forEach((n, i) => { const m = V_[(i + 1) % V_.length]; f.push(`${n} ${m} ${m}2 ${n}2`); }); peca('orelha', Q, f); });
}
