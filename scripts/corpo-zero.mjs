// KAELEN, FORMA ZERO (criogenia): cabeça de gelo facetada, colete preto de gola alta, braço direito de gelo com cristais, o mesmo braço esquerdo de ferro, cinto de bolsas, calça cargo com joelheiras e botas de tiras.
// Usa o esqueleto e as coordenadas da forma base (corpo-kaelen.mjs): pixels daquela folha. `vista` leva cada ponto para a folha própria, zero-vistas.webp, que tem a frente, as costas e os dois lados.
import * as T from 'three';
import { V, alisar, esconder, facetar, pincelar, sombrear, tracar } from './kit-blocos.mjs';
import { criarPinceis, GRAU, lerp, sm, vestir } from './kit-folha.mjs';
import { exportaFaces } from './folha-faces.mjs';
import { CHAO, criarAro, DEDO, ESC, ESQ, M, maoDireita, PERFIL, tabela } from './corpo-kaelen.mjs';
import { ferroKaelen, risco } from './kaelen-ferro.mjs';
import { cabecaZero, vistaCabeca } from './zero-cabeca.mjs';

// ---------- a folha: 1672 px de largura, 1,409 px do corpo por pixel ----------
const L = 2000 / 1672, KF = 1.409, linha = (y) => (y + 132.7) / KF * L;
/** Braço de gelo: [y, d, p, meia largura, meia espessura]. Ombro redondo, bíceps e tríceps, a cintura do cotovelo e o antebraço cheio, como no desenho. */
const BRACO = [[230, -92, 1042, 10, 18], [240, -106, 1045, 29, 34], [258, -121, 1048, 43, 47], [288, -131, 1051, 48, 53], [314, -133, 1054, 42, 47], [344, -142, 1053, 45, 49], [376, -153, 1056, 40, 45], [406, -166, 1059, 33, 38], [434, -179, 1061, 41, 44], [462, -188, 1054, 41, 43], [496, -197, 1042, 33, 37], [530, -206, 1026, 25, 30], [556, -211, 1015, 21, 27], [570, -213, 1010, 20, 26]];
/** Onde a perna esquerda cai na folha: [y, meio, meia largura]; a direita é o espelho. As peças seguem o esqueleto; a pintura, o contorno do desenho. */
const PERNA = [[556, 268, 48], [600, 270, 47], [650, 274, 44], [700, 278, 41], [735, 284, 34], [765, 286, 33], [795, 290, 38], [832, 291, 33], [850, 292, 29], [882, 287, 21], [915, 290, 23]], PERNA_E = [[556, 1055, 45], [600, 1060, 43], [650, 1062, 40], [700, 1062, 40], [735, 1062, 41], [765, 1065, 38], [795, 1077, 35], [832, 1076, 31], [850, 1075, 28], [882, 1072, 22], [915, 1072, 22]];
const COXA = [[556, 52, 1012, 52, 78], [600, 62, 1012, 61, 76], [650, 72, 1014, 64, 71], [700, 82, 1017, 61, 63], [735, 91, 1021, 54, 56], [765, 98, 1025, 51, 53], [795, 103, 1032, 58, 58], [815, 105, 1037, 61, 61], [836, 107, 1041, 52, 54], [856, 111, 1044, 54, 54], [876, 114, 1046, 41, 44], [894, 117, 1047, 36, 39], [915, 119, 1047, 35, 37]];
const TRONCO = [[208, 56, 990, 1066], [222, 86, 978, 1082], [240, 104, 962, 1096], [262, 113, 943, 1104], [285, 117, 930, 1107], [310, 116, 921, 1106], [335, 111, 920, 1102], [360, 104, 922, 1096], [385, 97, 925, 1090], [420, 89, 928, 1085], [450, 88, 929, 1083]];
const COLETE = { F: [[208, 34], [240, 50], [262, 57], [285, 62], [310, 64], [335, 62], [360, 59], [385, 56], [420, 53], [450, 53]], T: [[208, 34], [240, 56], [262, 62], [285, 67], [310, 69], [335, 67], [360, 62], [385, 56], [420, 52], [450, 52]] };
const lado = (x, c, a, k = 0.93) => T.MathUtils.clamp((x - c) / a, -1, 1) * k;
/** Onde um ponto da parte `P` cai na folha, na vista F, T ou E. */
const vista = (v, P) => (P === 'zcabeca' ? vistaCabeca(v) : ([d, y, p]) => {
if (P === 'zcolete' && v !== 'E') { const [a] = tabela(TRONCO, y), [l] = tabela(COLETE[v], y); return [(v === 'F' ? 214 + l * lado(d, 0, a) : 626 - l * lado(d, 0, a)) * L, linha(y)]; }
  if (/^zperna/.test(P)) { const s = d < 0 ? -1 : 1, [c, q, a, b] = tabela(COXA, y), [m, l] = tabela(v === 'E' ? PERNA_E : PERNA, y); return [(v === 'E' ? m + l * lado(p, q, b) : (v === 'F' ? 214 : 626) + (v === 'F' ? s : -s) * (m - 214 + l * lado(Math.abs(d), c, a))) * L, linha(y)]; }
  return [(v === 'E' ? 977 + (p - 920) / KF : v === 'T' ? 626 - d / KF : 214 + d / KF) * L, linha(y)];
});
/** Cores do que é só geometria, do escuro ao claro. */
const CORES = { gelo: [[18, 62, 112], [44, 112, 168], [86, 164, 214], [138, 206, 242], [186, 229, 251], [240, 250, 255]], grafite: [[9, 9, 11], [24, 24, 27], [44, 44, 49], [72, 73, 79], [118, 120, 127], [206, 210, 216]], laranja: [250, 138, 20] };

export function corpoZero({ J, CX, troca, folha = null, faces = null }) {
  const naFolha = ESQ.poseFolha(J), k = criarPinceis({ J, CX, troca, ESC, PERFIL, CHAO, pose: naFolha, COLUNA: [[556, 'Hips'], [484, 'Spine'], [407, 'Spine1'], [323, 'Spine2']] });
  const { tris, loft, px, dq, tinta, nova, pesos, lado: esq, so, par, pw, porAltura, coluna, casco, anel, malha } = k, aro = criarAro(dq), LADOS = { lados: true }, PEITO = pw('Spine2'), QUADRIL = pw('Hips'), MIOLO = V();
  /** O que `f` desenhar leva a escala `nome` em vez da pintura da folha. `t(normal, vértice em pixels, i)`: de 0 (escuro) a 1 (claro). */
  const escala = (nome, f, t, materia) => nova(null, () => { tinta(materia, 0.5); const n0 = tris.length; f(); for (let i = n0; i < tris.length; i++) { const q = tris[i], n = q[1].s.clone().sub(q[0].s).cross(q[2].s.clone().sub(q[0].s)).normalize(); q.forEach((v, j) => { q[j] = { ...v, ladrilho: [nome, 0.5, T.MathUtils.clamp(t(n, px(v.s), i - n0), 0.02, 0.98)] }; }); } });
  /** Luz de desenho: de cima e da frente. */
  const luz = (n) => 0.5 * n.y + 0.28 * n.z + 0.14 * Math.abs(n.x), grafite = (f, base = 0.3, k_ = 0.22) => escala('grafite', f, (n) => base + k_ * luz(n), M.camiseta);
  const elipse = (y, a, f, t, w, { n = 16, dy, e = 0.8 } = {}) => anel(y, Array.from({ length: n / 2 + 1 }, (_, i) => { const g = i / (n / 2) * Math.PI, m = lerp(f, t, 0.48), s = Math.sin(g), c = Math.cos(g); return [i === 0 || i === n / 2 ? 0 : a * s ** e, m - c * (c > 0 ? m - f : t - m)]; }), w, dy);
  const feita = cabecaZero({ k, CX, M, pose: naFolha });

  // ==================== COLETE ====================
  nova('zcolete', () => { tinta(M.camiseta, 0.5); loft('tronco', 'tronco', TRONCO.map(([y, a, f, t]) => elipse(y, a, f, t, (p) => (y < 260 ? PEITO(p) : coluna(p)))), so); });
  // gola alta, aberta em volta do pescoço e mais baixa na frente
  const GOLA = (p) => { const y = px(p)[1], c = 1 - sm(y, 178, 226); return pesos({ Spine2: 1 - 0.55 * c, Neck: 0.55 * c }); }, baixa = (d, p) => (1030 - p) * 0.5;
  grafite(() => loft('tronco', 'gola', [[238, 78, 962, 1088], [222, 62, 964, 1080], [206, 52, 968, 1074], [182, 50, 970, 1070], [179, 48, 973, 1067], [181, 45, 977, 1064], [206, 44, 980, 1062]].map(([y, a, f, t]) => elipse(y, a, f, t, GOLA, { dy: baixa, e: 0.9 })), { ...so, cinta: true }), 0.27, 0.2);
  const peito = (d, y) => { const [a, f, r] = tabela(TRONCO, y), m = lerp(f, r, 0.48), s = Math.min(1, Math.abs(d) / a) ** 1.25; return m - Math.sqrt(1 - s * s) * (m - f); };
  /** Tira pousada no peito: `l` é a linha do meio [d, y, largura]. */
  const tira = (tag, l, h, w = coluna) => { const c = risco(l), n = c.length / 2, P = {}, f = []; c.forEach(([d, y], i) => { P['a' + i] = dq([d, y, peito(d, y) - h]); P['b' + i] = dq([d, y, peito(d, y) + 5]); }); for (let i = 0; i + 1 < n; i++) { const j = 2 * n - 1 - i; f.push(`a${i} a${i + 1} a${j - 1} a${j}`, `a${i} a${i + 1} b${i + 1} b${i}`, `a${j} a${j - 1} b${j - 1} b${j}`); } f.push(`a0 a${2 * n - 1} b${2 * n - 1} b0`, `a${n - 1} a${n} b${n} b${n - 1}`); malha('tronco', tag, P, f, w, { ...so, funda: 0 }); };
  escala('laranja', () => { for (const s of [-1, 1]) tira('faixaV', Array.from({ length: 8 }, (_, i) => { const t = i / 7; return [s * lerp(6, 99, t), lerp(314, 276, t), 14]; }), 2.2); }, () => 0.5, M.camiseta);
  escala('grafite', () => tira('ziper', Array.from({ length: 12 }, (_, i) => [0, lerp(214, 446, i / 11), 5]), 2.6), (n, q, i) => (Math.floor(i / 2) % 2 ? 0.92 : 0.74), M.camiseta);
  grafite(() => { casco('tronco', 'puxador', [[-4, 224, peito(0, 224) - 3], [4, 224, peito(0, 224) - 3], [-5, 232, peito(0, 232) - 6], [5, 232, peito(0, 232) - 6], [-3, 250, peito(0, 250) - 6], [3, 250, peito(0, 250) - 6], [0, 236, peito(0, 236) + 2]], PEITO); }, 0.72, 0.3);
  // o emblema do peito: triângulo de prata com o topo chanfrado
  { const O = [[42, 250], [80, 250], [61, 273]], m = [61, 257.6], P = {}, no = (n, [d, y], h) => { P[n] = dq([d, y, peito(d, y) - h]); }; O.forEach((q, i) => { no('a' + i, q, -2); no('b' + i, q, 3); no('c' + i, q.map((x, j) => lerp(x, m[j], 0.34)), 5.5); }); const f = [0, 1, 2].flatMap((i) => { const j = (i + 1) % 3; return [`a${i} a${j} b${j} b${i}`, `b${i} b${j} c${j} c${i}`]; }); escala('grafite', () => malha('tronco', 'emblema', P, [...f, 'c0 c1 c2'], PEITO, { ...so, funda: 0 }), (n, q, i) => (i >= 12 ? 0.94 : 0.62 + 0.3 * n.y + 0.1 * n.x), M.camiseta); }

  // ==================== BRAÇO DE FERRO: o mesmo da base ====================
  ferroKaelen({ k, M, CX, ESC, DEDO });

  // ==================== BRAÇO DE GELO ====================
  const CIMA = porAltura([0, '*Arm'], [423, '*ForeArm', 22]), ANTE = porAltura([0, '*ForeArm'], [563, '*Hand', 9]), W = (p) => (px(p)[1] < 480 ? CIMA(p) : ANTE(p));
  /** Tom de um plano de gelo: a luz do desenho e uma variação de um plano para o outro, como lascas. */
  const lasca = (n) => Math.abs(Math.sin(n.x * 9 + n.y * 14 + n.z * 5));
  // cada anel sai um pouco torto do anterior: os planos se cruzam em diagonal. O vértice de baixo de cada plano é mais claro
  escala('gelo', () => loft('bracoD', 'gelo', BRACO.map(([y, d, p, a, b], i) => aro(d, y, p, a, b, W, { n: 9, e: 1, dy: (u, v) => (i > 1 && i < 12 ? 7 : 2) * Math.sin(3 * u + 2 * v + i * 1.9) })), so), (n, [, y]) => 0.42 + 0.26 * luz(n) + 0.24 * lasca(n) + 0.1 * Math.sin(y * 0.07) + 0.16 * sm(y, 470, 560), M.gelo);
  { const n0 = tris.length; escala('gelo', () => maoDireita(k, M.gelo), (n, [, y, p]) => 0.56 + 0.3 * luz(n) + 0.14 * lasca(n) + 0.1 * Math.sin(p * 0.37), M.gelo); for (let i = n0; i < tris.length; i++) tris[i].parte = null; }
  /** Cristal de seis lados da raiz `a` à ponta `b`, com a cintura larga perto da raiz. */
  const cristal = (a, b, r, w, giro = 0) => { const A = dq(a), B = dq(b), t = B.clone().sub(A).normalize(), U = V(0, 0, 1).cross(t).normalize(), S = t.clone().cross(U), roda = (x, f) => Array.from({ length: 6 }, (_, i) => { const g = (i + giro) / 6 * 2 * Math.PI, q = f * (i % 2 ? 1 : 0.86); return A.clone().lerp(B, x + (i % 3 - 1) * 0.045).addScaledVector(U, Math.cos(g) * q * r / ESC).addScaledVector(S, Math.sin(g) * q * r * 0.8 / ESC); });
    const n0 = tris.length; loft('bracoD', 'cristal', [[roda(0, 0.72), w], [roda(0.34, 1), w], [roda(0.6, 0.66), w], [Array.from({ length: 6 }, () => B.clone()), w]], so);
    for (let i = n0; i < tris.length; i++) { const q = tris[i], n = q[1].s.clone().sub(q[0].s).cross(q[2].s.clone().sub(q[0].s)).normalize(), c = 0.32 + 0.3 * n.y + 0.12 * n.z + 0.34 * lasca(n); q.forEach((v, j) => { const x = v.s.clone().sub(A).add(MIOLO.set(-CX, 0, 0)).dot(t) / A.distanceTo(B); q[j] = { ...v, ladrilho: ['gelo', 0.5, T.MathUtils.clamp(c + 0.34 * x - 0.08, 0.1, 0.97)] }; }); } };
  nova(null, () => { tinta(M.gelo, 0.5); const O = pw('RightOmbreira'), A = pw('RightForeArm');
    cristal([-134, 258, 1066], [-182, 156, 1110], 25, O); cristal([-140, 270, 1078], [-204, 236, 1134], 20, O, 0.4); cristal([-134, 292, 1076], [-186, 289, 1122], 14, O, 0.7); cristal([-116, 244, 1054], [-120, 188, 1060], 14, O, 0.2); cristal([-106, 242, 1036], [-96, 204, 1032], 10, O, 0.5); cristal([-124, 252, 1030], [-150, 214, 1022], 11, O, 0.1); cristal([-138, 312, 1072], [-172, 330, 1100], 9, O, 0.3);
    cristal([-187, 448, 1080], [-218, 362, 1126], 20, A); cristal([-206, 486, 1066], [-252, 428, 1112], 18, A, 0.4); cristal([-210, 526, 1046], [-246, 494, 1080], 13, A, 0.8); cristal([-180, 440, 1084], [-190, 398, 1102], 10, A, 0.3); cristal([-198, 500, 1068], [-214, 468, 1098], 10, A, 0.6); cristal([-213, 508, 1036], [-240, 476, 1044], 9, A, 0.2); });

  // ==================== CALÇA ====================
  const PESO = porAltura([0, 'Hips'], [574, '*UpLeg', 30], [788, '*Leg', 24], [1004, '*Foot', 10]);
  nova('zquadril', () => { tinta(M.camiseta, 0.5); loft('quadril', 'quadril', [elipse(478, 92, 928, 1088, QUADRIL), elipse(520, 99, 930, 1092, QUADRIL), elipse(560, 105, 934, 1095, QUADRIL), elipse(600, 98, 944, 1090, QUADRIL), elipse(630, 60, 966, 1070, QUADRIL), elipse(648, 18, 990, 1040, QUADRIL)], so); });
  nova('zperna', () => { tinta(M.camiseta, 0.5);
    loft('coxa', 'perna', COXA.map(([y, d, p, a, b], i) => aro(d, y, p, a, b, PESO, { n: 14, dy: (u, v) => (i > 5 ? 5 * Math.sin(2.4 * u + i * 2.1) + 4 * Math.sin(3 * v + i) : 0) })), par);
    casco('coxa', 'bolso', [[126, 590, 984], [126, 590, 1046], [138, 600, 988], [141, 664, 990], [138, 600, 1042], [141, 664, 1044], [118, 586, 974], [118, 586, 1056], [129, 674, 980], [129, 674, 1054], [108, 640, 986], [108, 640, 1046]], PESO, par);
    casco('coxa', 'aba', [[122, 552, 976], [122, 552, 1052], [137, 558, 980], [144, 588, 980], [137, 558, 1048], [144, 588, 1050], [134, 594, 976], [134, 594, 1054], [106, 574, 984], [106, 574, 1046]], PESO, par); }, LADOS);
  // joelheira: placa de oito cantos, com a testa chanfrada e quatro rebites
  { const [d0, p0, a0, b0] = tabela(COXA, 750), giro = 9 * GRAU, W2 = pw('*Leg:.55 *UpLeg:.45'), em = (u, y, h) => { const g = u / 56 + giro; return [d0 + 4 + (a0 + h) * Math.sin(g), y, p0 - (b0 + h) * Math.cos(g)]; }, O = [[-22, 706], [22, 706], [36, 722], [39, 752], [24, 790], [-24, 790], [-39, 752], [-36, 722]], P = {}, f = [], enc = (l, e) => l.map(([u, y]) => [u * e, 748 + (y - 748) * e]);
    [[O, -4, 'a'], [O, 7, 'b'], [enc(O, 0.86), 11, 'c'], [enc(O, 0.6), 14, 'd']].forEach(([l, h, n]) => l.forEach(([u, y], i) => { P[n + i] = dq(em(u, y, h)); })); for (let i = 0; i < 8; i++) { const j = (i + 1) % 8; for (const [x, z] of ['ab', 'bc', 'cd']) f.push(`${x}${i} ${x}${j} ${z}${j} ${z}${i}`); } f.push('d0 d1 d2 d7', 'd7 d2 d3 d6', 'd6 d3 d4 d5');
    escala('grafite', () => malha('coxa', 'joelheira', P, f, W2, { ...par, funda: 0 }), (n) => 0.55 + 0.42 * luz(n), M.camiseta);
    grafite(() => { for (const [u, y] of [[-21, 716], [21, 716], [-19, 780], [19, 780]]) casco('coxa', 'rebite', Array.from({ length: 6 }, (_, i) => { const g = i / 6 * 2 * Math.PI; return [em(u + 4 * Math.cos(g), y + 4 * Math.sin(g), 9), em(u + 2.6 * Math.cos(g), y + 2.6 * Math.sin(g), 14)]; }).flat(), W2, par); }, 0.6, 0.3); }

  // ==================== CINTO ====================
  grafite(() => loft('quadril', 'cinto', [[450, 0], [453, 6], [494, 7], [497, 0]].map(([y, h]) => elipse(y, 93 + h, 924 - h, 1090 + h, QUADRIL)), so), 0.22, 0.2);
  // bolsas em volta do cinto: corpo, aba e botão. `g`: ângulo a partir da frente
  for (const [g, w] of [[43, 25], [80, 25], [118, 25], [152, 25]]) { const a = g * GRAU, n = [Math.sin(a), -Math.cos(a)], c = [100 * Math.sin(a) ** 0.8, 1008 - 90 * Math.cos(a)], t = [n[1], -n[0]], em = (u, y, h) => [c[0] + t[0] * u + n[0] * h, y, c[1] + t[1] * u + n[1] * h], cx = (y0, y1, l, h, q = 3) => [-1, 1].flatMap((s) => [em(s * l, y0, 0), em(s * l, y1, 0), em(s * (l - q), y0 + q, h), em(s * (l - q), y1 - q, h), em(s * l, y0 + q, h - q), em(s * l, y1 - q, h - q)]);
    grafite(() => casco('quadril', 'bolsa', cx(452, 505, w / 2 + 3, 19), QUADRIL, par), 0.36, 0.3); grafite(() => casco('quadril', 'aba', cx(444, 474, w / 2 + 5, 23), QUADRIL, par), 0.42, 0.32); grafite(() => casco('quadril', 'botao', [0, 1, 2, 3, 4, 5].flatMap((i) => { const e = i / 6 * 2 * Math.PI; return [em(3.4 * Math.cos(e), 465 + 3.4 * Math.sin(e), 22), em(2 * Math.cos(e), 465 + 2 * Math.sin(e), 25.5)]; }), QUADRIL, par), 0.7, 0.3); }
  // fivela: moldura de prata, fundo escuro e o X
  { const F = 912, q = (d, y, h) => [d, y, F - h], B = (x0, x1, y0, y1, h0, h1, c = 2) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].flatMap(([x, y]) => [q(x, y, h0), q(x, y, h1 - c), q(x + (x === x0 ? c : -c), y + (y === y0 ? c : -c), h1)]), peca = (l, b, f = 0.3) => grafite(() => casco('quadril', 'fivela', l, QUADRIL), b, f);
    peca(B(-23, 23, 448, 499, -8, 6), 0.2); for (const [x0, x1, y0, y1] of [[-28, 28, 443, 451], [-28, 28, 496, 504], [-28, -20, 445, 502], [20, 28, 445, 502]]) peca(B(x0, x1, y0, y1, -8, 13, 3), 0.74, 0.32);
    for (const s of [1, -1]) { const a = [-15 * s, 457], b = [15 * s, 490], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l * 3.4, (b[0] - a[0]) / l * 3.4]; peca([a, b].flatMap(([x, y]) => [-1, 1].flatMap((m) => [q(x + m * n[0], y + m * n[1], 4), q(x + m * n[0] * 0.5, y + m * n[1] * 0.5, 10.5 + (s > 0 ? 0.8 : 0))])), 0.6, 0.3); } }

  // ==================== BOTAS ====================
  // o pé se desenha em [u, y, v]: u para fora, v do tornozelo para a ponta, como no tênis da base
  const G = 20 * GRAU, noPe = ([u, y, v]) => dq([128 + u * Math.cos(G) + v * Math.sin(G), y, 1048 - v * Math.cos(G) + u * Math.sin(G)]), PE = (p) => { const [x, y, z] = px(p), alto = 0.6 * Math.max(0, 1036 - y), t = sm(z, 988 - alto, 948 - alto), c = 1 - sm(y, 978, 1014), s = esq(x); return pesos({ [s + 'Foot']: (1 - t) * (1 - c), [s + 'Leg']: (1 - t) * c, [s + 'ToeBase']: t }); };
  const CANO = [[1046, -55, 134, 44], [1034, -56, 137, 45], [1022, -55, 134, 44], [1012, -54, 122, 42], [1003, -52, 102, 40], [992, -50, 80, 38.5], [978, -47, 60, 38], [960, -46, 50, 38], [935, -47, 46, 39], [912, -49, 45, 41], [904, -49, 44, 41]];
  const PASSOS = [...CANO].reverse(), volta = (y, g = 0, dy = () => 0, n = 16) => Array.from({ length: n }, (_, i) => { const a = i / n * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), [h, f, w] = tabela(PASSOS, y), m = (h + f) / 2, l = (f - h) / 2 + g, v = m + l * Math.sign(c) * Math.abs(c) ** 0.86; return noPe([(w + g) * Math.sign(s) * Math.abs(s) ** 0.8, y + dy(s, c), v]); });
  grafite(() => loft('pe', 'cano', [...CANO.map(([y]) => [volta(y), PE]), [volta(903, -5), PE], [volta(916, -9), PE]], { ...par, cinta: true }), 0.32, 0.34);
  // tiras do cano, cada uma com a passadeira do lado de fora
  const cinta = (y0, y1, h, base, dy) => grafite(() => loft('pe', 'tira', [[y0, 0.5], [y0 + 2.5, h], [y1 - 2.5, h], [y1, 0.5]].map(([y, g]) => [volta(y, g, dy), PE]), { ...par, cinta: true }), base, 0.34);
  cinta(901, 929, 6.5, 0.44); cinta(938, 958, 5, 0.42); cinta(967, 987, 5, 0.41);
  for (const [y0, y1, a] of [[904, 926, 38], [940, 956, 42], [969, 985, 40]]) grafite(() => { const [h, f, w] = tabela(PASSOS, (y0 + y1) / 2), g = a * GRAU, c = [Math.sin(g) * (w + 6), (h + f) / 2 + Math.cos(g) * ((f - h) / 2 + 6)], n = [Math.sin(g), Math.cos(g)], t = [n[1], -n[0]]; const em = (u, y, q) => [c[0] + t[0] * u + n[0] * q, y, c[1] + t[1] * u + n[1] * q]; k.rocha('pe', 'passador', [[-9, y0 - 1.5], [9, y0 - 1.5], [9, y1 + 1.5], [-9, y1 + 1.5]].flatMap(([u, y]) => [em(u, y, -5), em(u * 0.84, lerp(y, (y0 + y1) / 2, 0.14), 5)].map(noPe)), PE, par); }, 0.6, 0.34);
  // a tira do peito do pé, atravessada, e a biqueira
  const PEITO_PE = (v0, v1, h, base) => grafite(() => { const at = (v, a, g) => { const s = Math.sin(a), y = (() => { let i = 0; const l = CANO; while (i < l.length - 2 && l[i + 1][2] > v || i < 1) i++; const x = T.MathUtils.clamp((v - l[i][2]) / (l[i + 1][2] - l[i][2]), 0, 1); return lerp(l[i][0], l[i + 1][0], x); })(), w = tabela(PASSOS, y)[2]; return noPe([(w + g) * Math.sign(s) * Math.abs(s) ** 0.7, lerp(1040, y - g, Math.cos(a) ** 0.55), v - 10 * Math.abs(s)]); }, R = [[v0, 0], [v0 + 3, h], [v1 - 3, h], [v1, 0]], P = {}, f = [], n = 8; R.forEach(([v, g], j) => { for (let i = 0; i <= n; i++) P[`p${j}_${i}`] = at(v, (i / n - 0.5) * 0.98 * Math.PI, g); }); for (let j = 0; j < 3; j++) for (let i = 0; i < n; i++) f.push(`p${j}_${i} p${j}_${i + 1} p${j + 1}_${i + 1} p${j + 1}_${i}`); malha('pe', 'peitope', P, f, PE, { ...par, funda: 0 }); }, base, 0.3);
  PEITO_PE(58, 82, 4, 0.44); PEITO_PE(94, 100, 2.4, 0.54);
  // sola grossa: a entressola e os dentes, com os vãos entre eles
  const PLANTA = [[0, -64], [22, -62], [37, -51], [43, -28], [43, 0], [45, 32], [48, 66], [49, 96], [45, 120], [34, 137], [17, 146], [0, 149], [-17, 146], [-34, 137], [-45, 120], [-49, 96], [-48, 66], [-45, 32], [-43, 0], [-43, -28], [-37, -51], [-22, -62]], sola = (y, g) => [PLANTA.map(([u, v]) => { const n = Math.hypot(u / 46, (v - 42) / 106) || 1; return noPe([u + g * u / 46 / n, y, v + g * (v - 42) / 106 / n]); }), PE];
  grafite(() => loft('pe', 'sola', [sola(1036, -1), sola(1039, 2.5), sola(1064, 3.5), sola(1067, 1)], par), 0.32, 0.3); grafite(() => loft('pe', 'solado', [sola(1066, -5), sola(1078.6, -6)], par), 0.08, 0.1);
  grafite(() => { for (let i = 0; i < PLANTA.length; i++) { const a = PLANTA[i], b = PLANTA[(i + 1) % PLANTA.length], m = (x) => [lerp(a[0], b[0], x), lerp(a[1], b[1], x)], c = [m(0.12), m(0.88)]; k.rocha('pe', 'dente', c.flatMap(([u, v]) => [[1, 1065], [1, 1079], [0.72, 1065], [0.72, 1079]].map(([f, y]) => noPe([u * f + Math.sign(u) * (f === 1 ? 2 : 0), y, 42 + (v - 42) * (f === 1 ? 1.02 : 0.8)]))), PE, par); } }, 0.28, 0.26);

  // ==================== ACABAMENTO ====================
  const inteiros = tris.map((t) => Object.assign([...t], { vol: t.vol, zona: t.zona, peca: t.peca, tag: t.tag, parte: t.parte })); naFolha.marca(inteiros);
  if (faces) return exportaFaces(faces, inteiros.filter((t) => t.tag !== 'cristal'), px, { cores: CORES, folhas: [
    { nome: 'zero-vistas.webp', vistas: (P) => (/^(zcolete|zquadril)$/.test(P) ? ['F', 'T'] : /^zperna/.test(P) ? ['F', 'T', 'E'] : []), mapa: vista }, { nome: 'zero-cabeca.webp', vistas: (P) => (P === 'zcabeca' ? ['F', 'T', 'E'] : []), mapa: (v, P) => (P === 'zcabeca' ? vista(v, P) : () => [0, 0]), direito: true }],
    fora: { zcolete: { F: [[250, 300, 262, 520], [282, 322, 314, 350], [190, 480, 330, 560]], T: [[640, 485, 860, 560]] }, zquadril: { F: [[170, 480, 360, 548], [244, 596, 268, 660]], T: [[650, 480, 850, 546], [736, 596, 762, 660]] }, zperna: { F: [[164, 706, 226, 792], [308, 706, 400, 792], [120, 800, 184, 885], [350, 800, 420, 885], [384, 575, 430, 680], [90, 575, 128, 680]], T: [[570, 800, 662, 885], [838, 800, 940, 885], [590, 575, 636, 680], [858, 575, 910, 680]], E: [[1210, 706, 1284, 798], [1268, 806, 1360, 890], [1210, 560, 1330, 680]] } },
    escala: { zcabeca: 1, zcolete: 0.75, zquadril: 0.6, zperna: 0.62 }, come: { zcolete: 3, zpernaE: 4, zpernaD: 4, zquadril: 4 } });
  const SEM = /^(dedo|emblema|bolso|aba|bolsa|botao|fivela|rebite|joelheira|faixaV|ziper|puxador|tira|passador|peitope|sola|solado|dente|k_.*|zc_.*)$/, CHAPA = /^k_/;
  const tracos = process.env.RAPIDO ? [] : tracar(inteiros, { junto: (a, b) => !SEM.test(a.tag) && !SEM.test(b.tag), largura: () => 0.6, abreDir: naFolha.abreDir });
  esconder(tris, (q) => !q.casca && !/^zc_/.test(q.tag)); facetar(tris, 10); alisar(tris, (t) => CHAPA.test(t.tag) && t.tag + (t.faixa || ''), 34); alisar(tris, (t) => (/^(tronco|perna|quadril|gola|cinto|cano|tira)$/.test(t.tag) ? t.tag : t.peca === 'maoD' && t.tag), 40); feita();
  if (!process.env.RAPIDO) sombrear(tris); else for (const t of tris) t.forEach((v, i) => { t[i] = { ...v, ao: 1 }; }); pincelar(tris, naFolha);
  if (folha) vestir(tris, { pose: naFolha, folha, vistas: vista, ESC, PERFIL, CHAO, CX, escolhe: (P, n, t) => (t.vista ? [P, t.vista] : undefined), limiar: (P) => (P === 'zcolete' ? [0.9, 0.99] : [0.5, 0.6]) });
  for (const t of tris) if (CHAPA.test(t.tag) || t[0].ladrilho) t.forEach((v, i) => { t[i] = { ...v, uv: /^(cristal|gelo|joelheira|bolsa|aba|dente|sola)$/.test(t.tag) ? v.uv : [0.5, 0.5], ao: Math.round(v.ao * 40) / 40 }; });
  return { corpo: tris, equipamento: [], tracos };
}
