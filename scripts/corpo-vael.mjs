// VAEL, SENHOR DO VAZIO: juba branca até o meio das costas, meia caveira no lado esquerdo do rosto, orelhas longas com brincos de cone, sobretudo preto bordado, colete, gravata com broche de estrela, correntes, anéis e botas de fivela.
// Traçado sobre a folha de quatro vistas (corpo) e o estudo de cabeça em cinco direções (rosto, orelhas e cabelo). A cor de cada parte sai direto das duas folhas (scripts/folha-pintura.py, modo `direta`).
// Coordenadas em pixels da folha do corpo com 2000 px de largura: ver kit-folha.mjs. O rosto está nos pixels do estudo de cabeça (2576 px): ver `cq`.
import * as T from 'three';
import { V, alisar, esconder, facetar, pincelar, sombrear, tracar } from './kit-blocos.mjs';
import { criarEsqueleto, criarPinceis, GRAU, lerp, sm, sorteio, vestir } from './kit-folha.mjs';
import { exportaFaces } from './folha-faces.mjs';
import { cabecaVael, JUBA } from './vael-cabeca.mjs';
import { daCabeca, ladoCareca, naCareca } from './vael-rosto.mjs';

/** Os brincos, na folha da cabeça careca: não são da pele que está atrás deles. */
const aro = (l) => l.map((q) => q.map((x) => x / 0.836)), BRINCO = aro([[1494, 388, 1524, 500]]), BRINCO_D = aro([[810, 382, 840, 500]]), LOBO = aro([[262, 386, 300, 500], [66, 386, 106, 500]]), GOLA = aro([[0, 468, 1672, 941]]), GOLA_F = aro([[0, 464, 118, 941], [118, 473, 135, 941], [135, 483, 150, 941], [150, 493, 164, 941], [252, 464, 340, 941], [237, 473, 252, 941], [223, 483, 237, 941], [209, 493, 223, 941], [0, 512, 340, 941]]);
const PELE_COR = [78, 64, 61]; // a pele dele, medida na testa do estudo de cabeça
/** O tronco como o cabelo o sente: ver o fim de corpoVael. */
export const CASCA = { alto: 190, passo: 10, linhas: 46, voltas: 32, eixo: 1730 };
export const ESC = 400, MEIO = 296, COSTAS = 1250, PERFIL = 1735, CHAO = 1096; const CX = 0.01, KC = 0.3882;
/** Ponto do estudo de cabeça ([d, y, X] em pixels daquela folha; X na vista do lado esquerdo) nas coordenadas da folha do corpo: os olhos e a ponta do nariz caem no mesmo lugar. */
const cq = ([d, y, X]) => [d * KC, 142 + (y - 560) * KC, 1650 + (X - 2072) * KC];
const linha = (l, y) => { let i = 0; while (i < l.length - 2 && y > l[i + 1][0]) i++; const t = T.MathUtils.clamp((y - l[i][0]) / (l[i + 1][0] - l[i][0]), 0, 1); return l[i].slice(1).map((x, k) => lerp(x, l[i + 1][k + 1], t)); };

const EIXO = { Hips: [0, 556, 1728], Spine: [0, 488, 1724], Spine1: [0, 405, 1722], Spine2: [0, 320, 1728], Neck: [0, 236, 1740], Head: [0, 190, 1734], HeadTop_End: [0, 50, 1732] };
const PAR = { Shoulder: [36, 264, 1742], Arm: [126, 290, 1756], ForeArm: [161, 438, 1766], Hand: [181, 575, 1738], UpLeg: [50, 566, 1730], Leg: [73, 772, 1740], Foot: [108, 1022, 1768] };
const DEDO = { Index: [[198, 613, 1704], [203, 635, 1699], [196, 654, 1697], [183, 665, 1698]], Middle: [[201, 615, 1720], [206, 639, 1717], [198, 659, 1715], [184, 668, 1716]], Ring: [[200, 614, 1736], [205, 637, 1734], [198, 656, 1733], [185, 665, 1733]], Pinky: [[196, 611, 1751], [200, 630, 1751], [194, 646, 1750], [184, 655, 1750]], Thumb: [[176, 590, 1708], [165, 607, 1696], [157, 624, 1689], [153, 641, 1688]] };
const FECHA = { Index: [40, 52, 34], Middle: [42, 54, 36], Ring: [44, 54, 36], Pinky: [46, 52, 36], Thumb: [8, 20, 24] };

/** Sobretudo da cintura para baixo, meia volta: cada coluna é [y, d, p] de cima até a barra. 0 e 1: as beiras da faixa bordada da frente; 3: o lado; 5: a costura de trás; 6: a abertura. */
const SAIA = [
  [[440, 44, 1648], [500, 50, 1655], [600, 64, 1659], [700, 88, 1662], [800, 106, 1664], [900, 124, 1665], [960, 134, 1666]],
  [[440, 60, 1662], [520, 79, 1680], [600, 99, 1688], [700, 129, 1702], [800, 156, 1714], [900, 186, 1730], [922, 192, 1734]],
  [[440, 80, 1698], [510, 94, 1712], [600, 115, 1722], [700, 146, 1738], [800, 180, 1752], [905, 213, 1768]],
  [[440, 86, 1735], [510, 98, 1748], [600, 120, 1764], [700, 153, 1780], [800, 193, 1794], [882, 226, 1808]],
  [[440, 72, 1780], [510, 79, 1791], [600, 98, 1810], [700, 126, 1830], [800, 156, 1854], [896, 180, 1886]],
  [[440, 46, 1800], [520, 56, 1808], [600, 69, 1823], [700, 86, 1842], [800, 103, 1866], [898, 119, 1900]],
  [[440, 0, 1804], [617, 0, 1826], [700, 10, 1846], [800, 17, 1872], [926, 24, 1906]]];
const FILAS = [440, 500, 580, 670, 760, 850];
const noPano = (i, j) => { const c = SAIA[i], fim = c.at(-1)[0], y = j < 5 ? FILAS[j] : j === 5 ? lerp(FILAS[4], fim, 0.55) : fim, [d, p] = linha(c, y); return [d, y, p]; };
const CAPA_Y = [500, 610, 720, 830], naCapa = (l, y) => { const c = SAIA[l === 'Meio' ? 6 : 4], [d, p] = linha(c, y); return [l === 'Meio' ? 0 : l === 'Left' ? d : -d, y, p]; };
const CAB_Y = [212, 256, 300, 338];
const EXTRAS = {
  LeftOmbreira: [PAR.Arm, 'LeftShoulder', 'LeftOmbreira'], RightOmbreira: [[-PAR.Arm[0], PAR.Arm[1], PAR.Arm[2]], 'RightShoulder', 'RightOmbreira'],
  ...Object.fromEntries(CAB_Y.flatMap((y, i) => [['M', 0], ['L', 1], ['R', -1]].map(([l, s]) => { const [a, , , p] = linha(JUBA, y); return [`Cabelo${l}${i + 1}`, [[s * a * 0.72, y, p - 14 - Math.abs(s) * 12], i ? `Cabelo${l}${i}` : 'Head']]; }))),
  ...Object.fromEntries([['Left', 1], ['Right', -1]].flatMap(([l, s]) => [[`${l}Mecha1`, [[s * 53, 183, 1752], 'Head']], [`${l}Mecha2`, [[s * 54, 236, 1704], `${l}Mecha1`]], [`${l}Mecha3`, [[s * 50, 276, 1648], `${l}Mecha2`]], [`${l}Cacho1`, [[s * 56, 183, 1754], 'Head']], [`${l}Cacho2`, [[s * 58, 228, 1712], `${l}Cacho1`]], [`${l}Cacho3`, [[s * 57, 252, 1678], `${l}Cacho2`]], [`${l}Franja1`, [cq([s * 104, 524, 2230]), 'Head']], [`${l}Franja2`, [cq([s * 110, 645, 2248]), `${l}Franja1`]], [`${l}Brinco`, [daCabeca([s * 92, 408, 1504]), 'Head']], [`${l}AbaF1`, [[s * 58, 500, 1662], 'Hips']], [`${l}AbaF2`, [[s * 104, 700, 1680], `${l}AbaF1`]]])),
  Colar: [[0, 292, 1660], 'Spine2'], Corrente1: [[16, 510, 1646], 'Hips'], Corrente2: [[40, 556, 1642], 'Corrente1'], Corrente3: [[65, 574, 1646], 'Corrente2'], Gravata: [[0, 268, 1662], 'Spine2'],
  ...Object.fromEntries(CAPA_Y.flatMap((y, i) => ['Meio', 'Left', 'Right'].map((l) => [`${l}Capa${i + 1}`, [naCapa(l, y), i ? `${l}Capa${i}` : 'Hips']]))),
};
export const ESQ = criarEsqueleto({ ESC, PERFIL, CHAO, CX, EIXO, PAR, PE: 22, DEDO, FECHA, extras: EXTRAS, mao: [12, -66, 0], meio: ['Ombreira'], giroMao: 6, giroAnte: 6 });
export const POSE = ESQ.POSE, ajustarOssos = ESQ.ajustarOssos;

// ---------- onde cada ponto cai nas folhas ----------
const CABECA = /^(face|osso|orbita|pescoco|orelha|juba)/, ESTUDO = 0.7764;
const cabeca = (v, P) => (v === 'E' ? (/X$/.test(P) ? ([, y, p]) => [1500 * ESTUDO - (p - 1650) * 2, 434.8 + (y - 142) * 2] : ([, y, p]) => [2072 * ESTUDO + (p - 1650) * 2, 434.8 + (y - 142) * 2]) : v === 'T' ? ([d, y]) => [1787 * ESTUDO - d * 2, 434.8 + (y - 142) * 2] : ([d, y]) => [291.5 * ESTUDO + d * 2, 434.8 + (y - 142) * 2]);
const doCorpo = (v) => (v === 'E' ? ([, y, p]) => [p, y] : v === 'T' ? ([d, y]) => [COSTAS - d, y] : ([d, y]) => [d + MEIO, y]);
/** O que sai da folha da cabeça careca; do estudo com cabelo sai só a juba. */
const ROSTO = /^(face|osso|orbita|pescoco|orelha)/;
const vistas = (v, P) => (ROSTO.test(P) ? naCareca(v, P) : CABECA.test(P) ? cabeca(v, P) : doCorpo(v));
const SO_F = /^(aba|colete|lapela|gravata|camisa)/, SO_T = /^$/;
const VISTAS = (P) => (/^orbita/.test(P) ? ['F'] : /^osso/.test(P) ? ['F', 'E'] : SO_F.test(P) ? ['F'] : SO_T.test(P) ? ['T'] : ['F', 'T', 'E']).filter((v) => v !== 'E' || !/D$/.test(P));
/** Só o lado de fora do pano leva o bordado; o forro é liso e escuro. */
const deFora = (n, t) => { const m = t.reduce((s, v) => s.add(v.f), V()).divideScalar(3); return n.x * (m.x - CX) + n.z * (m.z - (PERFIL - 1745) / ESC) > 0; };
/** O cabelo que dá para o corpo não aparece na folha: usa a pintura das costas. */
const escolhe = (P, n, t) => (/^juba/.test(P) && t.every((v) => CHAO - v.p.y * ESC > 200) && n.z > 0.2 && Math.min(...t.map((v) => PERFIL - v.p.z * ESC)) > 1760 ? [P, 'T'] : /^bota/.test(P) && n.y < -0.4 ? null : /^(aba|saia|gola)/.test(P) && !deFora(n, t) ? null : SO_F.test(P) ? (n.z > 0.3 ? [P, 'F'] : null) : SO_T.test(P) ? (n.z < 0.1 ? [P, 'T'] : null) : undefined);

/** No rosto, a passagem da vista de frente para a de lado é pelo ângulo em volta da cabeça. */
const naFace = (P, q) => (/^(face|osso)/.test(P) ? ladoCareca(P, q) : undefined);

export function corpoVael({ J, CX, troca, folha = null }) {
  const naFolha = ESQ.poseFolha(J), k_ = criarPinceis({ J, CX, troca, ESC, PERFIL, CHAO, pose: naFolha, COLUNA: [[556, 'Hips'], [488, 'Spine'], [405, 'Spine1'], [320, 'Spine2']] });
  const { tris, loft, px, dq, tinta, nova, pesos, lado, so, par, pw, porAltura, coluna, casco, anel, oito, malha } = k_;
  const LADOS = { lados: true }, CLARO = 0.5, SOLTO = 0.3, PELE = 1, CABE = pw('Head'), PEITO = pw('Spine2'), QUADRIL = pw('Hips'), prata = (t = 0.44, solta = false) => tinta(solta ? SOLTO : CLARO, t);
  const BRACO = porAltura([0, '*Arm'], [438, '*ForeArm', 22]), ANTE = porAltura([0, '*Arm'], [434, '*ForeArm', 14], [576, '*Hand', 8]), PERNA = porAltura([0, 'Hips'], [574, '*UpLeg', 30], [772, '*Leg', 22], [1020, '*Foot', 10]);
  const elipse = (y, a, f, t, w, n = 16, dy) => anel(y, Array.from({ length: n / 2 + 1 }, (_, i) => { const g = i / (n / 2) * Math.PI, m = lerp(f, t, 0.48), s = Math.sin(g), c = Math.cos(g); return [i === 0 || i === n / 2 ? 0 : a * s ** 0.8, m - c * (c > 0 ? m - f : t - m)]; }), w, dy);
  const soma = (a, b, k) => a.map((x, i) => x + b[i] * k), unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((x) => x / l); }, vet = (a, b) => b.map((x, i) => x - a[i]), vezes = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  /** Pano por uma grade: `em(i, j)` dá o ponto. `w`: pesos por ponto, ou por casa da grade com `porGrade`. */
  const lencol = (peca, tag, nu, nv, em, w, { esp = 3, o = so, porGrade = false, fora = null, tons = null } = {}) => {
    const G = Array.from({ length: nu + 1 }, (_, i) => Array.from({ length: nv + 1 }, (_, j) => em(i, j))), P = {}, f = [], N = (i, j) => { const u = vet(G[Math.max(0, i - 1)][j], G[Math.min(nu, i + 1)][j]), v = vet(G[i][Math.max(0, j - 1)], G[i][Math.min(nv, j + 1)]), n = vezes(u, v); return Math.hypot(...n) < 1e-4 ? null : unit(n); };
    let s = 1; if (fora) { let t = 0; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const n = N(i, j); if (n) t += n[0] * fora[0] + n[1] * fora[1] + n[2] * fora[2]; } s = Math.sign(t) || 1; }
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const n = N(i, j) || N(i, Math.max(0, j - 1)) || [0, 0, -1]; for (const [l, k] of [['a', 0.5], ['b', -0.5]]) { P[`${l}${i}_${j}`] = dq(soma(G[i][j], n, k * esp * s)); if (porGrade) { const m = w(i, j); P[`${l}${i}_${j}`].w = () => m; } } }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) for (const l of 'ab') { const c = (a, b) => `${l}${a}_${b}`, t = tons && l === 'a' ? ' ' + tons(i, j) : ''; if ((i + j) % 2) f.push(`${c(i, j)} ${c(i + 1, j)} ${c(i + 1, j + 1)}${t}`, `${c(i, j)} ${c(i + 1, j + 1)} ${c(i, j + 1)}${t}`); else f.push(`${c(i, j)} ${c(i + 1, j)} ${c(i, j + 1)}${t}`, `${c(i + 1, j)} ${c(i + 1, j + 1)} ${c(i, j + 1)}${t}`); }
    const B = [...Array.from({ length: nu + 1 }, (_, i) => [i, 0]), ...Array.from({ length: nv }, (_, j) => [nu, j + 1]), ...Array.from({ length: nu }, (_, i) => [nu - 1 - i, nv]), ...Array.from({ length: nv - 1 }, (_, j) => [0, nv - 1 - j])]; B.forEach(([i, j], k) => { const [q, r] = B[(k + 1) % B.length]; f.push(`a${i}_${j} a${q}_${r} b${q}_${r} b${i}_${j}`); });
    malha(peca, tag, P, f, porGrade ? QUADRIL : w, { ...o, funda: 0 });
  };
  /** Chapa de contorno livre, [d, y, p] em volta, recortada em triângulos vistos de frente. `miolo`: pontos soltos por dentro, para ela dobrar. */
  const chapa = (peca, tag, l, w, { esp = 4, o = so } = {}) => { const P = {}, f = [], v = l.map(([d, y]) => new T.Vector2(d, y)); l.forEach((q, i) => { P['a' + i] = dq([q[0], q[1], q[2] - esp / 2]); P['b' + i] = dq([q[0], q[1], q[2] + esp / 2]); }); for (const t of T.ShapeUtils.triangulateShape(v, [])) f.push(t.map((i) => 'a' + i).join(' '), t.map((i) => 'b' + i).join(' ')); l.forEach((_, i) => { const j = (i + 1) % l.length; f.push(`a${i} a${j} b${j} b${i}`); }); malha(peca, tag, P, f, w, { ...o, funda: 0 }); };
  /** Elo de corrente: anel achatado com o eixo maior em `t` e a face virada para `n`. */
  const elo = (peca, c, t, n, r, g, w, o = so) => { const C = dq(c), A = dq(soma(c, t, 1)).sub(C).normalize(), N = dq(soma(c, n, 1)).sub(C), k = 6; N.addScaledVector(A, -N.dot(A)).normalize(); const U = A.clone().cross(N), P = {}, f = []; for (let i = 0; i < k; i++) { const a = (i + 0.5) / k * 2 * Math.PI, dir = A.clone().multiplyScalar(Math.cos(a) * 1.45).addScaledVector(U, Math.sin(a)); [[r + g, 0], [r, g], [r - g, 0], [r, -g]].forEach(([x, z], j) => { P[`${i}_${j}`] = C.clone().addScaledVector(dir, x / ESC).addScaledVector(N, z / ESC); }); } for (let i = 0; i < k; i++) for (let j = 0; j < 4; j++) f.push(`${i}_${j} ${(i + 1) % k}_${j} ${(i + 1) % k}_${(j + 1) % 4} ${i}_${(j + 1) % 4}`); malha(peca, 'elo', P, f, w, { ...o, funda: 0 }); };
  const corrente = (peca, l, w, { r = 3.6, g = 1.15, o = so, frente = [0, 0, -1] } = {}) => { const c = new T.CatmullRomCurve3(l.map((q) => V(...q)), false, 'centripetal'), n = Math.max(2, Math.round(c.getLength() / (r * 2.15))), P = c.getSpacedPoints(n); for (let i = 0; i <= n; i++) { const t = P[Math.min(n, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize().toArray(), F = i % 2 ? vezes(t, frente) : frente; elo(peca, P[i].toArray(), t, F, r, g, w, o); } };
  const botao = (peca, [d, y, p], r, w, o = so, n = [0, 0, -1]) => { const N = V(...n).normalize(), U = V(0, 1, 0).cross(N).normalize(), W = N.clone().cross(U), q = (a, b, k) => [d + U.x * a + W.x * b + N.x * k, y + U.y * a + W.y * b + N.y * k, p + U.z * a + W.z * b + N.z * k]; casco(peca, 'botao', [...[0, 60, 120, 180, 240, 300].map((g) => q(r * Math.cos(g * GRAU), r * Math.sin(g * GRAU), 0)), ...[30, 150, 270].map((g) => q(r * 0.55 * Math.cos(g * GRAU), r * 0.55 * Math.sin(g * GRAU), r * 0.75)), q(0, 0, -3)], w, o); };
  /** Fivela: moldura quadrada com o pino, no plano de `n` (para fora) e `u` (ao longo da correia). */
  const fivela = (peca, c, n, u, l, h, w, o) => { const q = (x, y, z) => dq(soma(soma(soma(c, u, x), [0, 1, 0], y), n, z)), C = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; prata(0.4); k_.moldura(peca, 'fivela', C.map(([a, b]) => [q(a * l, b * h, -1), q(a * l, b * h, 4), q(a * l * 0.62, b * h * 0.62, 4), q(a * l * 0.62, b * h * 0.62, -1)]), w, o); };

  // ==================== TRONCO, COLETE E GRAVATA ====================
  const TRONCO = [[238, 54, 1690, 1776], [250, 90, 1680, 1792], [264, 120, 1668, 1802], [300, 123, 1651, 1808], [350, 112, 1642, 1808], [400, 97, 1641, 1803], [450, 85, 1643, 1798], [500, 88, 1646, 1800], [530, 88, 1654, 1800]];
  const frenteP = (d, y) => { const [a, f, t] = linha(TRONCO, y), m = lerp(f, t, 0.48), s = Math.min(1, (Math.abs(d) / a) ** 1.25); return m - Math.sqrt(1 - s * s) * (m - f); };
  nova('tronco', () => { tinta(0, 0.5); loft('tronco', 'tronco', TRONCO.map(([y, a, f, t]) => elipse(y, a, f, t, (p) => (y < 290 ? PEITO(p) : coluna(p)))), so); });
  nova('colete', () => { tinta(0, 0.5); const p = (d) => 1637 + 9 * (d / 46) ** 2; for (const s of [1, -1]) chapa('tronco', 'colete', [[2 * s, 382], [43 * s, 300], [48 * s, 400], [47 * s, 506], [21 * s, 519], [2 * s, 492]].map(([d, y]) => [d + (s < 0 ? -1 : 1), y, p(d) + (y < 330 ? 7 : 0)]), coluna, { esp: 6 }); });
  nova(null, () => { prata(); for (const y of [396, 425, 455]) botao('tronco', [5, y, 1633], 4.6, coluna); });
  nova('camisa', () => { tinta(0, 0.5); chapa('tronco', 'camisa', [[44, 222, 1712], [27, 281, 1662], [3, 246, 1678], [14, 222, 1696]], PEITO, { esp: 4, o: par }); });
  nova('gravata', () => { tinta(0, 0.5); casco('tronco', 'no', [[-10, 250, 1672], [10, 250, 1672], [-7, 270, 1665], [7, 270, 1665], [0, 256, 1662], [-6, 262, 1684], [6, 262, 1684]], PEITO); casco('tronco', 'gravata', [[-6, 268, 1666], [6, 268, 1666], [-13, 318, 1650], [13, 318, 1650], [-11, 366, 1645], [12, 366, 1645], [0, 384, 1644], [0, 310, 1644], [0, 300, 1668], [0, 380, 1656]], pw('Spine2:.6 Gravata:.4')); });
  // broche: estrela de oito pontas com o pingente
  nova(null, () => { const estrela = (c, R, k, z, w) => { const n = 16, P = { m: dq([c[0], c[1], c[2] - z]), n: dq([c[0], c[1], c[2] + 2]) }, f = []; for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI, r = i % 4 === 0 ? R * (i % 8 === 0 ? 1.12 : 1) : i % 4 === 2 ? R * k : R * 0.34; P['p' + i] = dq([c[0] + Math.sin(a) * r, c[1] - Math.cos(a) * r, c[2]]); } for (let i = 0; i < n; i++) f.push(`p${i} p${(i + 1) % n} m ${i % 2 ? '+.07' : '-.09'}`, `p${i} p${(i + 1) % n} n`); malha('broche', 'estrela', P, f, w, { ...so, funda: 0 }); }; prata(0.48, true); estrela([0, 260, 1655], 17, 0.68, 6, PEITO); estrela([0, 288, 1650], 9, 0.36, 3, pw('Gravata')); });
  nova(null, () => { prata(0.46, true); const w = (p) => { const y = px(p)[1], k = sm(y, 288, 308); return pesos({ Spine2: 1 - k, Colar: k }); }; corrente('colar', [[39, 288, 1650], [34, 306, 1640], [22, 326, 1634], [4, 338, 1632], [-14, 332, 1633], [-30, 312, 1638], [-38, 290, 1650]], w, { r: 3.3 }); });

  // ==================== CASACO: LAPELAS E GOLA ====================
  nova('lapela', () => { tinta(0, 0.5); chapa('tronco', 'lapela', [[55, 270, 1669], [119, 296, 1706], [94, 350, 1676], [62, 430, 1650], [46, 458, 1644], [42, 430, 1637], [42, 317, 1640], [45, 284, 1654]], (p) => (px(p)[1] < 330 ? PEITO(p) : coluna(p)), { esp: 7, o: par }); }, LADOS);
  nova('gola', () => { tinta(0, 0.42); const G = [[[50, 268, 1674], [58, 285, 1668]], [[58, 246, 1704], [80, 262, 1692]], [[58, 232, 1740], [86, 250, 1740]], [[44, 226, 1776], [66, 246, 1790]], [[0, 224, 1790], [0, 246, 1808]]]; for (const s of [1, -1]) lencol('tronco', 'gola', 4, 2, (i, j) => { const [a, b] = G[i], t = j / 2, q = a.map((x, k) => lerp(x, b[k], t)); q[1] -= j === 1 ? 7 : 0; return [q[0] * s, q[1], q[2]]; }, PEITO, { esp: 5, fora: [s, -1.4, 0] }); }, LADOS);

  // ==================== SOBRETUDO ====================
  /** A frente acompanha um pouco a perna do seu lado e tem molas próprias (AbaF); de trás, é uma capa de três tiras. */
  const SPESO = (p) => { const [x, y, q] = px(p), s = lado(x), o = {}, S = (n, k) => { if (k > 0) o[n] = (o[n] || 0) + k; }, tras = sm(q, 1745, 1822), desce = sm(y, 450, 600), f = (1 - tras) * desce, k2 = sm(y, 610, 790);
    S('Hips', (1 - tras) * (1 - desce)); S(s + 'UpLeg', f * 0.4 * (1 - k2 * 0.55)); S(s + 'Leg', f * 0.4 * k2 * 0.55); S(s + 'AbaF1', f * 0.6 * (1 - k2)); S(s + 'AbaF2', f * 0.6 * k2);
    let i = -1; while (i < 3 && y > CAPA_Y[i + 1]) i++; const k = i < 3 ? sm(y, i < 0 ? 445 : CAPA_Y[i], CAPA_Y[i + 1]) : 0, meio = 1 - sm(Math.abs(x), 26, 130); for (const [n, m] of [['Meio', meio], [s, 1 - meio]]) { const de = (j) => (j < 0 ? 'Hips' : n + 'Capa' + (j + 1)); S(de(i), tras * m * (1 - k)); if (k > 0) S(de(i + 1), tras * m * k); } return pesos(o); };
  for (const s of [1, -1]) { const E = (i, j) => { const [d, y, p] = noPano(i, j); return [d * s, y, p]; };
    nova('aba', () => { tinta(0, 0.3); lencol('casaco', 'aba', 1, 6, (i, j) => { const q = E(i, j); if (!i) q[2] -= 1; return q; }, SPESO, { esp: 6, fora: [0, 0, -1] }); }, LADOS);
    nova('saia', () => { tinta(0, 0.3); lencol('casaco', 'saia', 5, 6, (i, j) => { const q = E(i + 1, j); if (i > 0 && i < 5 && j) { const k = i % 2 ? 2.5 : -2.5; q[0] += s * k; q[2] += i > 2 ? k : 0; } return q; }, SPESO, { esp: 5, fora: [s, 0, 0.4] }); }, LADOS); }
  // o miolo do casaco fecha a cintura e as costas até a abertura
  nova(null, () => { prata(); for (const [d, y] of [[58, 457], [64, 484], [69, 511]]) { const [, p] = linha(SAIA[0], y); botao('casaco', [d, y, p + 3], 5, pw('Hips:.6 Spine:.4'), par, [0.45, 0, -1]); } });
  nova(null, () => { tinta(0, 0.42); casco('casaco', 'bolso', [[78, 470, 1690], [106, 488, 1752], [76, 482, 1690], [104, 504, 1752], [84, 470, 1692], [109, 490, 1750], [84, 480, 1690], [109, 502, 1750]], pw('Hips:.6 Spine:.4'), par); }, LADOS);

  // ==================== BRAÇOS ====================
  nova('manga', () => { tinta(0, 0.5); const w = (p) => { const y = px(p)[1], k = sm(y, 330, 262) * 0.45; const m = BRACO(p); if (k > 0) { const s = lado(px(p)[0]); for (const [j, x] of m) m.set(j, x * (1 - k)); m.set(J[s + 'Ombreira'], (m.get(J[s + 'Ombreira']) || 0) + k); } return m; };
    loft('braco', 'manga', [[116, 252, 1754, 24, 32], [127, 260, 1757, 37, 45], [134, 290, 1760, 41, 54], [133, 320, 1764, 36, 53], [131, 346, 1767, 33, 48], [135, 374, 1768, 34, 48], [147, 410, 1770, 28, 38], [158, 436, 1768, 34, 38], [166, 470, 1764, 34, 37], [172, 510, 1758, 27, 33], [176, 540, 1752, 23, 29]].map(([d, y, p, a, b]) => oito(d, y, p, a, b, w, { c: 0.46 })), par); }, LADOS);
  nova('punho', () => { tinta(0, 0.5); const w = ANTE, dy = (u, v) => -22 * u + (u < 0 ? -6 : 0) - 3 * v; loft('antebraco', 'punho', [oito(174, 526, 1757, 27, 32, w, { dy }), oito(174, 521, 1757, 32, 38, w, { dy }), oito(178, 548, 1752, 34, 39, w, { dy: (u) => -8 * u }), oito(182, 574, 1746, 36, 39, w, { dy: (u, v) => 3 * u + 4 * v }), oito(182, 577, 1746, 31, 34, w, { dy: (u, v) => 3 * u + 4 * v })], par); }, LADOS);
  nova(null, () => { tinta(0, 0.34); loft('antebraco', 'camisa', [oito(180, 564, 1746, 27, 30, ANTE), oito(182, 584, 1742, 28, 31, ANTE), oito(182, 590, 1741, 25, 28, ANTE)], par); });

  // ==================== MÃOS E ANÉIS ====================
  nova('mao', () => { tinta(PELE, 0.5); casco('mao', 'palma', [[170, 578, 1718], [192, 578, 1720], [192, 580, 1756], [170, 580, 1756], [164, 592, 1712], [203, 602, 1706], [206, 604, 1726], [204, 602, 1748], [203, 620, 1700], [206, 622, 1720], [205, 621, 1738], [200, 617, 1756], [184, 620, 1702], [186, 624, 1722], [185, 623, 1740], [184, 618, 1754], [172, 600, 1704], [170, 602, 1744], [160, 600, 1716]], pw('*Hand'), par);
    const dedo = (n, r) => { const pts = DEDO[n], w = (i, k) => (p) => { const s = lado(px(p)[0]) + 'Hand'; return pesos(i < 0 ? { [s]: 1 - k, [s + n + 1]: k } : { [s + n + (i + 1)]: 1 - k, [s + n + (i + 2)]: k }); }, m = (a, b, t) => a.map((x, i) => lerp(x, b[i], t)), [a, b, c, e] = pts, L = [[m(a, b, -0.5), 0.88, w(-1, 0.1)], [a, 1.06, w(-1, 0.6)], [m(a, b, 0.5), 0.96, w(0, 0)], [b, 1.06, w(0, 0.5)], [m(b, c, 0.5), 0.94, w(1, 0)], [c, 1, w(1, 0.5)], [m(c, e, 0.6), 0.86, w(2, 0)], [e, 0.52, w(2, 0)]], P = L.map(([q]) => dq(q));
      loft('mao', 'dedo', L.map(([, k, x], i) => { const t = P[Math.min(i + 1, P.length - 1)].clone().sub(P[Math.max(i - 1, 0)]).normalize(), U = n === 'Thumb' ? V(0.5, 0.3, 0.8) : V(0, 0, 1); U.addScaledVector(t, -U.dot(t)).normalize(); const W = t.clone().cross(U); return [k_.OITO(0.55).filter((_, j) => j % 4 !== 3).map(([u, v]) => P[i].clone().addScaledVector(U, u * r * k / ESC).addScaledVector(W, v * r * 0.96 * k / ESC)), x]; }), par); };
    dedo('Index', 8.2); dedo('Middle', 8.4); dedo('Ring', 8.1); dedo('Pinky', 7.2); dedo('Thumb', 8.6); }, LADOS);
  nova(null, () => { prata(0.46, true); const anelD = (n, i, t, r, o) => { const [a, b] = [DEDO[n][i], DEDO[n][i + 1]], w = (p) => pesos({ [lado(px(p)[0]) + 'Hand' + n + (i + 1)]: 1 }), T0 = dq(b).sub(dq(a)).normalize(), U = n === 'Thumb' ? V(0.5, 0.3, 0.8) : V(0, 0, 1); U.addScaledVector(T0, -U.dot(T0)).normalize(); const W = T0.clone().cross(U), c = a.map((x, k) => lerp(x, b[k], t)); loft('aneis', 'anel', [[-3.4, r - 1.6], [-3, r], [3, r], [3.4, r - 1.6]].map(([k, x]) => [Array.from({ length: 8 }, (_, q) => { const g = q / 8 * 2 * Math.PI; return dq(c).addScaledVector(T0, k / ESC).addScaledVector(U, Math.cos(g) * x / ESC).addScaledVector(W, Math.sin(g) * x / ESC); }), w]), o); }; anelD('Index', 0, 0.68, 10.2, par); anelD('Middle', 0, 0.62, 10.4, par); anelD('Thumb', 1, 0.3, 10, par); });

  // ==================== CALÇA E BOTAS ====================
  nova('quadril', () => { tinta(0, 0.5); loft('quadril', 'quadril', [elipse(496, 80, 1652, 1794, QUADRIL), elipse(520, 83, 1650, 1796, QUADRIL), elipse(560, 88, 1652, 1798, QUADRIL), elipse(600, 84, 1660, 1794, QUADRIL), elipse(632, 52, 1680, 1778, QUADRIL), elipse(652, 18, 1700, 1758, QUADRIL)], so); });
  const pe = (l) => l.map(([d, y, p, a, b]) => oito(d, y, p, a, b, PERNA, { c: 0.5 }));
  nova('coxa', () => { tinta(0, 0.5); loft('coxa', 'coxa', pe([[48, 560, 1728, 45, 62], [55, 620, 1728, 50, 64], [62, 690, 1732, 45, 55], [68, 735, 1736, 38, 47], [72, 770, 1738, 38, 47], [74, 800, 1742, 33, 41]]), par); }, LADOS);
  nova('canela', () => { tinta(0, 0.5); loft('canela', 'canela', pe([[73, 776, 1741, 34, 42], [80, 822, 1749, 37, 46], [88, 870, 1756, 33, 41], [95, 905, 1760, 30, 37], [99, 926, 1763, 36, 42], [103, 942, 1765, 33, 39], [105, 956, 1766, 28, 34]]), par); casco('coxa', 'joelho', [[44, 734, 1702], [96, 734, 1702], [70, 720, 1696], [70, 784, 1694], [48, 768, 1698], [92, 768, 1698], [70, 750, 1684], [40, 752, 1730], [102, 752, 1730]], pw('*UpLeg:.35 *Leg:.65'), par); }, LADOS);
  const G22 = 22 * GRAU, noPe = ([u, y, v]) => [108 + u * Math.cos(G22) + v * Math.sin(G22), y, 1768 - v * Math.cos(G22) + u * Math.sin(G22)], qp = (l) => l.map(noPe), TF = (p) => { const z = px(p)[2], k = sm(z, 1708, 1676), s = lado(px(p)[0]); return pesos({ [s + 'Foot']: 1 - k, [s + 'ToeBase']: k }); };
  nova('bota', () => { tinta(0, 0.5); const w = porAltura([0, '*Leg'], [1018, '*Foot', 12]), an = (y, a, f, t) => [k_.OITO(0.5).map(([u, v]) => dq(noPe([u * a, y, v > 0 ? v * f : v * t]))), w];
    loft('pe', 'cano', [an(948, 27, 30, 32), an(950, 32, 35, 37), an(975, 32, 36, 38), an(1006, 31, 36, 40), an(1024, 32, 42, 43), an(1050, 33, 54, 46)], par);
    casco('pe', 'dorso', qp([[-31, 1026, -40], [31, 1026, -40], [-29, 1012, 28], [29, 1012, 28], [-33, 1074, -46], [33, 1074, -46], [-34, 1074, 66], [36, 1074, 66], [-31, 1036, 68], [33, 1036, 68], [0, 1008, 34], [0, 1030, 74]]), TF, par);
    casco('pe', 'bico', qp([[-32, 1034, 62], [34, 1034, 62], [0, 1026, 64], [-35, 1074, 62], [38, 1074, 62], [-29, 1044, 104], [31, 1044, 104], [-28, 1074, 122], [30, 1074, 123], [0, 1042, 116], [0, 1074, 133]]), TF, par);
    tinta(0, 0.36); casco('pe', 'sola', qp([[-35, 1072, -48], [35, 1072, -48], [-36, 1073, 44], [40, 1073, 44], [-31, 1074, 112], [33, 1074, 114], [0, 1074, 138], [-36, 1095, -48], [36, 1095, -48], [-36, 1095, 44], [40, 1095, 44], [-31, 1095, 114], [33, 1095, 116], [0, 1095, 139]]), TF, par); }, LADOS);
  nova(null, () => { tinta(0, 0.4); const w = porAltura([0, '*Leg'], [1018, '*Foot', 12]), an = (y, a, f, t, dy = 0) => [k_.OITO(0.5).map(([u, v]) => dq(noPe([u * a, y + v * dy, v > 0 ? v * f : v * t]))), w], cinta = (y, h, k, f, t, dy) => loft('pe', 'correia', [an(y - h, k - 4, f - 4, t - 4, dy), an(y - h, k, f, t, dy), an(y + h, k, f + 1, t + 1, dy), an(y + h, k - 4, f - 3, t - 3, dy)], par); cinta(966, 7, 36, 40, 42, 0); cinta(990, 7, 36, 41, 43, 0); cinta(1022, 7, 37, 50, 47, 7); });
  nova(null, () => { const w = pw('*Leg:.6 *Foot:.4'), a = (g) => [Math.cos(G22) * Math.cos(g) + Math.sin(G22) * Math.sin(g), 0, -Math.cos(G22) * Math.sin(g) + Math.sin(G22) * Math.cos(g)], F = (u, y, v, g, l = 9, h = 9.5, ww = w) => { const n = a(g * GRAU), t = [-n[2], 0, n[0]]; fivela('pe', noPe([u, y, v]), n, t, l, h, ww, par); }; F(36, 966, 0, 0); F(36, 990, 4, 0); F(2, 990, 41, 90); F(4, 1029, 50, 90, 10, 9.5, pw('*Foot')); F(38, 1026, 16, 12, 10, 9.5, pw('*Foot')); });
  // corrente da calça, do passante até o pingente
  nova(null, () => { prata(0.46, true); const w = (p) => { const [d, y] = px(p); return y > 574 && d > 58 ? pesos({ Corrente3: 1 }) : pesos({ Hips: 1 - sm(d, 14, 34), Corrente1: sm(d, 14, 34) * (1 - sm(d, 34, 58)), Corrente2: sm(d, 34, 58) }); }; corrente('corrente', [[15, 508, 1645], [22, 530, 1641], [38, 556, 1639], [58, 572, 1642], [66, 574, 1645]], w, { r: 4.4, g: 1.4 }); corrente('corrente', [[66, 582, 1645], [66, 600, 1645], [66, 618, 1645]], pw('Corrente3'), { r: 3.2 }); loft('corrente', 'ponta', [[620, 1.6], [624, 4], [630, 4.4], [650, 0.5]].map(([y, r]) => [Array.from({ length: 6 }, (_, i) => { const g = i / 6 * 2 * Math.PI; return dq([66 + Math.cos(g) * r, y, 1645 + Math.sin(g) * r]); }), pw('Corrente3')]), so); });

  cabecaVael({ k: k_, cq, KC, ESC, CX, J, CAB_Y, linha, elo, prata, SOLTO, CLARO, PELE });

  // O contorno do tronco vestido, na pose T: em cada altura, a distância do eixo até a roupa em volta. É nele que o cabelo assenta (src/personagem/cabeleira.js)
  if (!process.env.FOLHA) { const serve = tris.filter((t) => /^(tronco|colete|gravata|camisa|lapela|gola|saia|aba|quadril|pescoco)/.test(t.parte || '')), z0 = (PERFIL - CASCA.eixo) / ESC, raio = new T.Ray(), hit = V(); CASCA.x = CX; CASCA.z = z0; CASCA.R = [];
    for (let i = 0; i < CASCA.linhas; i++) { const y = (CHAO - CASCA.alto - i * CASCA.passo) / ESC, perto = serve.filter((t) => Math.min(...t.map((v) => v.p.y)) <= y && Math.max(...t.map((v) => v.p.y)) >= y); CASCA.R.push(Array.from({ length: CASCA.voltas }, (_, k) => { const a = k / CASCA.voltas * 2 * Math.PI; raio.set(V(CX, y, z0), V(Math.sin(a), 0, Math.cos(a))); let m = 0; for (const t of perto) if (raio.intersectTriangle(t[0].p, t[1].p, t[2].p, false, hit)) m = Math.max(m, Math.hypot(hit.x - CX, hit.z - z0)); return Math.round(m * 1e3) / 1e3; })); }
    CASCA.y = (CHAO - CASCA.alto) / ESC; CASCA.dy = CASCA.passo / ESC; }

  // ==================== ACABAMENTO ====================
  const SLOT = /^(cabelo|brincos|broche|colar|casaco|corrente|aneis)$/, semLado = (p) => p.replace(/[ED]$/, ''); for (const t of tris) if (SLOT.test(semLado(t.peca))) t.peca = semLado(t.peca);
  const inteiros = tris.map((t) => Object.assign([...t], { vol: t.vol, zona: t.zona, peca: t.peca, tag: t.tag, parte: t.parte })); naFolha.marca(inteiros);
  if (process.env.FOLHA) return exportaFaces(process.env.FOLHA, inteiros, px, {
    folhas: [{ nome: 'vael-vistas.webp', vistas: (P) => (CABECA.test(P) ? [] : VISTAS(P)), mapa: (v) => doCorpo(v) }, ...[false, true].map((direito) => ({ nome: 'vael-cabeca.webp', direito, vistas: (P) => (/^juba/.test(P) ? VISTAS(P).filter((v) => (/X$/.test(P) && v === 'E') === direito) : []), mapa: (v, P) => (P === '-' ? (q) => (q[1] < 214 ? cabeca(v, P)(q) : [-9e3, -9e3]) : CABECA.test(P) && !/^pescoco/.test(P) ? cabeca(v, P) : () => [-9e3, -9e3]) })),
      ...[false, true].map((direito) => ({ nome: 'vael-careca.webp', direito, vistas: (P) => (ROSTO.test(P) ? VISTAS(P).filter((v) => (/X$/.test(P) && v === 'E') === direito) : []), mapa: (v, P) => (ROSTO.test(P) ? naCareca(v, P) : () => [-9e3, -9e3]) }))],
    direta: true, toda: ['ossoS', 'orbitaS', 'orelhaS', 'orelhaX'], irmas: { faceX: 'faceS', pescocoX: 'pescocoS' }, paleta: [[40, 38, 40], [222, 214, 200], [92, 66, 56]], energia: [255, 30, 24], acende: { partes: ['orbitaS', 'faceX'] }, base: 1, calmo: 0.6, fundo: 0.965, tira: { tronco: [0.4, 0], gola: [0.4, 0], lapela: [0.74, 0], manga: [0.36, 0], bota: [0.42, 0], saia: [0.66, 0], quadril: [0.34, 0], coxa: [0.34, 0], canela: [0.45, 0], mao: [0.55, 0], camisa: [0.4, 0], gravata: [0.4, 0], colete: [0.62, 0], jubaS: [0.96, 0.42], jubaX: [0.96, 0.42] }, come: { jubaS: 2, jubaX: 2 }, gama: { jubaS: [1.6, 0.56], jubaX: [1.6, 0.56] }, resto: { faceS: PELE_COR, faceX: PELE_COR }, fora: { faceS: { E: BRINCO }, faceX: { E: BRINCO_D }, pescocoS: { E: [...BRINCO, ...GOLA], F: GOLA_F, T: GOLA }, pescocoX: { E: [...BRINCO_D, ...GOLA], F: GOLA_F, T: GOLA }, orelhaS: { E: BRINCO, F: LOBO }, orelhaX: { E: BRINCO_D, F: LOBO }, saia: { E: [[1676, 486, 1790, 706]] } }, largura: 1600, qualidade: 84,
    escala: { faceS: 1.35, faceX: 1.5, ossoS: 1.9, orbitaS: 1.6, orelhaS: 1.1, orelhaX: 1.1, pescocoS: 1, pescocoX: 1, aba: 1.29, lapela: 1.29, colete: 1.2, punho: 1.2, jubaS: 0.8, jubaX: 0.8, saia: 0.8, coxa: 0.6, canela: 0.6, quadril: 0.7, manga: 0.75, bota: 0.8, tronco: 0.8, mao: 1 },
  }) || { corpo: [], equipamento: [], tracos: [] };
  const MIUDO = /^(elo|dedo|anel|botao|estrela|fivela|no|olho|sobrancelha|cone|ponta)$/;
  const tracos = process.env.RAPIDO ? [] : tracar(inteiros, { junto: (a, b) => !(CABECA.test(a.parte) && CABECA.test(b.parte)) && !(a.peca === 'cabelo' || b.peca === 'cabelo') && !(a.peca === 'tronco' && b.peca === 'tronco') && (a.parte !== b.parte || a.tag !== b.tag) && !MIUDO.test(a.tag) && !MIUDO.test(b.tag) && !(a.tag === 'mecha' && b.tag === 'mecha') && !(/^(mecha|juba)$/.test(a.tag) && /^(mecha|juba)$/.test(b.tag)), slot: (t) => (SLOT.test(t.peca) ? t.peca : null), largura: () => 0.6, abreDir: naFolha.abreDir });
  esconder(tris, (q) => !SLOT.test(q.peca));
  facetar(tris, 14); alisar(tris, (t) => (/^face/.test(t.parte) ? 'face' : /^(osso|orbita)/.test(t.parte) ? t.tag : /^(mecha|juba)$/.test(t.tag) && t.tag), 44); for (const t of tris) if (/^(face|osso|orbita)/.test(t.parte) || t.peca === 'cabelo') t.forEach((v, i) => { t[i] = { ...v, uv: [0.5, 0.5] }; }); // sem risco nas quinas do rosto e do cabelo: a folha já traz o desenho
  if (!process.env.RAPIDO) sombrear(tris); else for (const t of tris) t.forEach((v, i) => { t[i] = { ...v, ao: 1 }; }); pincelar(tris, naFolha); for (const t of tris) if (/^(face|osso|orbita)/.test(t.parte)) t.forEach((v, i) => { t[i] = { ...v, ao: lerp(v.ao, 1, /^face/.test(t.parte) ? 0.6 : 0.25) }; }); else if (/^(coxa|canela|joelho|quadril|manga|juba)/.test(t.parte) || t.tag === 'mecha') t.forEach((v, i) => { t[i] = { ...v, ao: lerp(v.ao, 1, 0.5) }; });
  if (folha) vestir(tris, { pose: naFolha, folha, vistas, ESC, PERFIL, CHAO, CX, escolhe, limiar: () => [0.5, 0.6], lados: naFace });
  return { corpo: tris.filter((t) => !SLOT.test(t.peca)), equipamento: tris.filter((t) => SLOT.test(t.peca)), tracos };
}
