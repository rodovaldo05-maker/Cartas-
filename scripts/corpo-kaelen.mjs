// KAELEN, PORTADOR DO CÓDIGO (forma base): camiseta preta com o emblema aceso, braço esquerdo de ferro negro, jaqueta amarrada na cintura, calça cargo e tênis.
// Traçado sobre a folha de três vistas; a cor de cada parte do corpo sai direto dela (scripts/folha-pintura.py, modo `direta`). A cabeça tem forma e pintura próprias: kaelen-cabeca.mjs, kaelen-forma.mjs e kaelen-tinta.py.
// Coordenadas em pixels da folha do corpo com 2000 px de largura: ver kit-folha.mjs. A vista de lado mostra o lado esquerdo dele.
import * as T from 'three';
import { V, alisar, esconder, facetar, pincelar, sombrear, tracar } from './kit-blocos.mjs';
import { criarEsqueleto, criarPinceis, GRAU, lerp, sm, vestir } from './kit-folha.mjs';
import { exportaFaces } from './folha-faces.mjs';
import { cabecaKaelen, cartas, daCabeca, MECHAS } from './kaelen-cabeca.mjs';
import { emblemaKaelen, ferroKaelen } from './kaelen-ferro.mjs';
import { tenisKaelen } from './kaelen-tenis.mjs';

export const ESC = 400, MEIO = 424, COSTAS = 1578, PERFIL = 1012, CHAO = 1079; const CX = 0.01;
/** Matérias do segundo canal da mistura (materiais.js, TRES.kaelen): cada uma segue uma cor do visual. O gelo é da forma Zero (corpo-zero.mjs) e não segue nenhuma. */
export const M = { camiseta: 0, cabelo: 0.1, ferro: 0.2, breu: 0.3, jaqueta: 0.4, gelo: 0.5, pele: 0.6, calca: 0.8, tenis: 1 };
export const tabela = (l, y) => { let i = 0; while (i < l.length - 2 && y > l[i + 1][0]) i++; const t = T.MathUtils.clamp((y - l[i][0]) / (l[i + 1][0] - l[i][0]), 0, 1); return l[i].slice(1).map((x, k) => lerp(x, l[i + 1][k + 1], t)); };

const EIXO = { Hips: [0, 556, 1014], Spine: [0, 484, 1006], Spine1: [0, 407, 1008], Spine2: [0, 323, 1017], Neck: [0, 226, 1026], Head: [0, 188, 1016], HeadTop_End: [0, 46, 1008] };
const PAR = { Shoulder: [38, 250, 1036], Arm: [134, 281, 1052], ForeArm: [176, 423, 1060], Hand: [213, 563, 1014], UpLeg: [53, 562, 1014], Leg: [96, 786, 1028], Foot: [128, 1004, 1048] };
export const DEDO = { Index: [[232, 614, 966], [234, 636, 963], [218, 651, 962], [192, 646, 961]], Middle: [[235, 617, 983], [235, 640, 980], [217, 654, 979], [191, 650, 978]], Ring: [[233, 616, 1000], [232, 638, 997], [215, 651, 996], [192, 646, 995]], Pinky: [[229, 612, 1016], [227, 632, 1013], [212, 644, 1012], [192, 640, 1011]], Thumb: [[196, 578, 982], [182, 591, 968], [171, 608, 957], [168, 628, 951]] };
const FECHA = { Index: [40, 52, 34], Middle: [42, 54, 36], Ring: [44, 54, 36], Pinky: [46, 52, 36], Thumb: [8, 20, 24] };
/** Saia da jaqueta, meia volta: cada coluna é [y, d, p] de cima até a barra. 0: a beira da frente; 6: o meio das costas. */
export const SAIA = [
  [[520, 40, 926], [555, 78, 936], [580, 98, 956], [600, 111, 978], [640, 127, 1022], [700, 146, 1042], [783, 163, 1052]],
  [[520, 86, 942], [560, 108, 966], [600, 126, 1000], [640, 144, 1032], [700, 166, 1050], [772, 178, 1062]],
  [[520, 112, 982], [560, 128, 1006], [600, 140, 1032], [640, 156, 1050], [700, 176, 1072], [757, 179, 1080]],
  [[520, 114, 1030], [560, 124, 1048], [600, 134, 1062], [640, 148, 1076], [700, 160, 1096], [745, 158, 1104]],
  [[520, 92, 1068], [560, 98, 1080], [600, 104, 1090], [640, 112, 1100], [700, 118, 1118], [734, 116, 1124]],
  [[520, 48, 1090], [560, 50, 1098], [600, 53, 1104], [640, 56, 1114], [700, 60, 1128], [723, 60, 1132]],
  [[520, 0, 1096], [560, 0, 1102], [600, 0, 1106], [640, 0, 1116], [700, 0, 1131], [717, 0, 1134]]];
const JAQ_Y = [545, 610, 680], naSaia = (c, y) => { const [d, p] = tabela(SAIA[c], y); return [d, y, p]; };
const MANGA_E = [[26, 522, 902], [45, 562, 908], [53, 622, 912], [59, 694, 910]], MANGA_D = [[-26, 522, 902], [-36, 562, 906], [-45, 642, 910], [-53, 742, 908]];
const EXTRAS = {
  ...Object.fromEntries(Object.entries(MECHAS).map(([n, p]) => [n, [daCabeca(p), 'Head']])),
  LeftOmbreira: [PAR.Arm, 'LeftShoulder', 'LeftOmbreira'], RightOmbreira: [[-PAR.Arm[0], PAR.Arm[1], PAR.Arm[2]], 'RightShoulder', 'RightOmbreira'],
  ...Object.fromEntries([['E', MANGA_E], ['D', MANGA_D]].flatMap(([l, c]) => [0, 1, 2].map((i) => [`Manga${l}${i + 1}`, [c[i], i ? `Manga${l}${i}` : 'Hips']]))),
  ...Object.fromEntries(JAQ_Y.flatMap((y, i) => [['M', 6, 1], ['L', 3, 1], ['R', 3, -1]].map(([l, c, s]) => { const [d, , p] = naSaia(c, y); return [`Jaq${l}${i + 1}`, [[s * d, y, p], i ? `Jaq${l}${i}` : 'Hips']]; }))),
};
export const ESQ = criarEsqueleto({ ESC, PERFIL, CHAO, CX, EIXO, PAR, PE: 20, DEDO, FECHA, extras: EXTRAS, mao: [22, -54, 28], meio: ['Ombreira'], giroMao: 6, giroAnte: 4 });
export const POSE = ESQ.POSE, ajustarOssos = ESQ.ajustarOssos;

// ---------- onde cada ponto cai na folha ----------
const doCorpo = (v) => (v === 'E' ? ([, y, p]) => [p, y] : v === 'T' ? ([d, y]) => [COSTAS - d, y] : ([d, y]) => [d + MEIO, y]);
/** O braço direito só aparece de frente e de costas. A tinta dá a volta nele por ângulo, meio esticada para o lado, e para antes do contorno: assim o músculo não vira risco na lateral. Cada linha: [y, d, p, meia largura, meia espessura]. */
const EIXO_D = [[240, -106, 1044, 34, 38], [262, -126, 1048, 48, 50], [312, -134, 1052, 49, 49], [364, -149, 1055, 46, 46], [400, -162, 1058, 38, 41], [440, -180, 1059, 37, 38], [490, -194, 1044, 33, 37], [535, -207, 1024, 22, 28], [570, -213, 1010, 20, 26]], dentro = ([d, y, p]) => { const [c, q, a, b] = tabela(EIXO_D, y), x = (d - c) / a, z = (p - q) / b, g = Math.atan2(Math.abs(x), Math.abs(z)); return [c + Math.sign(x) * a * Math.min(1, Math.hypot(x, z)) * 0.85 * lerp(Math.sin(g), g / (Math.PI / 2), 0.55), y, p]; };
const vistas = (v, P) => (/^(pele|manga)D$/.test(P) ? (q) => doCorpo(v)(dentro(q)) : P === 'faixa' ? ([d, y, p]) => doCorpo(v)([d * 0.92, y, p]) : P === 'manga' ? ([d, y, p]) => { const [c] = tabela((d > 0 ? MANGA_E : MANGA_D).map(([a, b]) => [b, a]), y); return doCorpo(v)([c + (d - c) * 0.62, y, p]); } : doCorpo(v));
const VISTAS = (P) => (P === 'tinta' ? [] : P === 'manga' ? ['F'] : P === 'faixa' ? ['F', 'T'] : ['F', 'T', 'E']).filter((v) => v !== 'E' || !/D$/.test(P));

/** Anel de `n` lados em volta de (d, y, p). `dy(u, v)`: u para fora do corpo, v para a frente. */
export const criarAro = (dq) => (d, y, p, a, b, w, { n = 12, e = 0.9, dy = () => 0 } = {}) => [Array.from({ length: n }, (_, i) => { const g = (i + 0.5) / n * 2 * Math.PI, s = Math.sin(g), c = Math.cos(g), u = Math.sign(s) * Math.abs(s) ** e, v = Math.sign(c) * Math.abs(c) ** e; return dq([d + u * a, y + dy(u, v), p - v * b]); }), w];
/** A mão direita, dedo a dedo: a mesma nas duas formas (corpo-zero.mjs), só muda a matéria. */
export function maoDireita(k, materia) {
  const { loft, casco, dq, tinta, pesos, so, pw, OITO } = k, aro = criarAro(dq), s = -1;
  k.nova(null, () => { tinta(materia, 0.5); const E = (l) => l.map(([d, y, p]) => [s * d, y, p]);
    loft('maoD', 'palma', [[210, 556, 1016, 17, 22], [212, 566, 1012, 18, 24], [215, 578, 1005, 18, 28], [220, 592, 997, 18, 32], [225, 606, 991, 16, 33], [227, 616, 990, 13, 31], [227, 622, 990, 7, 26]].map(([d, y, p, a, b]) => aro(s * d, y, p, a, b, pw('*Hand'), { n: 12, e: 0.85 })), so);
    casco('maoD', 'base', E([[200, 574, 1002], [204, 570, 986], [212, 576, 978], [190, 590, 972], [186, 586, 980], [194, 580, 990], [200, 598, 974], [210, 592, 974], [206, 596, 988]]), pw('*Hand'), so);
    const dedo = (n, r) => { const pts = DEDO[n].map(([d, y, p]) => [s * d, y, p]), S = (s > 0 ? 'Left' : 'Right') + 'Hand', w = (i, k) => () => pesos(i < 0 ? { [S]: 1 - k, [S + n + 1]: k } : { [S + n + (i + 1)]: 1 - k, [S + n + (i + 2)]: k }), m = (a, b, t) => a.map((x, i) => lerp(x, b[i], t)), [a, b, c, e] = pts, L2 = [[m(a, b, -0.5), 0.88, w(-1, 0.1)], [a, 1.06, w(-1, 0.6)], [m(a, b, 0.5), 0.96, w(0, 0)], [b, 1.06, w(0, 0.5)], [m(b, c, 0.5), 0.94, w(1, 0)], [c, 1, w(1, 0.5)], [m(c, e, 0.6), 0.86, w(2, 0)], [e, 0.52, w(2, 0)]], P = L2.map(([q]) => dq(q));
      loft('maoD', 'dedo', L2.map(([, k, x], i) => { const t = P[Math.min(i + 1, P.length - 1)].clone().sub(P[Math.max(i - 1, 0)]).normalize(), U = n === 'Thumb' ? V(0.5 * s, 0.3, 0.8) : V(0, 0, 1); U.addScaledVector(t, -U.dot(t)).normalize(); const W = t.clone().cross(U); return [OITO(0.55).filter((_, j) => j % 4 !== 3).map(([u, v]) => P[i].clone().addScaledVector(U, u * r * k / ESC).addScaledVector(W, v * r * k / ESC)), x]; }), so); };
    dedo('Index', 8.6); dedo('Middle', 8.9); dedo('Ring', 8.6); dedo('Pinky', 7.6); dedo('Thumb', 9); });
}

export function corpoKaelen({ J, CX, troca, folha = null, faces = process.env.FOLHA }) {
  const naFolha = ESQ.poseFolha(J), k_ = criarPinceis({ J, CX, troca, ESC, PERFIL, CHAO, pose: naFolha, COLUNA: [[556, 'Hips'], [484, 'Spine'], [407, 'Spine1'], [323, 'Spine2']] });
  const { tris, loft, px, dq, tinta, nova, pesos, lado, so, par, pw, porAltura, coluna, casco, anel, oito, malha } = k_;
  const LADOS = { lados: true }, CABE = pw('Head'), PEITO = pw('Spine2'), QUADRIL = pw('Hips');
  const BRACO = porAltura([0, '*Arm'], [423, '*ForeArm', 22]), ANTE = porAltura([0, '*ForeArm'], [563, '*Hand', 9]), PERNA = porAltura([0, 'Hips'], [574, '*UpLeg', 30], [788, '*Leg', 24], [1004, '*Foot', 10]);
  const elipse = (y, a, f, t, w, n = 16, dy, e = 0.8) => anel(y, Array.from({ length: n / 2 + 1 }, (_, i) => { const g = i / (n / 2) * Math.PI, m = lerp(f, t, 0.48), s = Math.sin(g), c = Math.cos(g); return [i === 0 || i === n / 2 ? 0 : a * s ** e, m - c * (c > 0 ? m - f : t - m)]; }), w, dy);

  const aro = criarAro(dq);
  const esculpida = cabecaKaelen({ k: k_, CX, M, pose: naFolha });

  // ==================== CAMISETA ====================
  const TRONCO = [[208, 52, 990, 1066], [222, 92, 980, 1082], [240, 116, 966, 1098], [262, 122, 946, 1107], [285, 124, 931, 1110], [310, 123, 921, 1109], [335, 120, 920, 1106], [360, 115, 922, 1100], [385, 109, 924, 1094], [420, 92, 926, 1086], [450, 90, 925, 1084], [480, 93, 924, 1086], [505, 95, 926, 1090]];
  nova('tronco', () => { tinta(M.camiseta, 0.5); loft('tronco', 'tronco', TRONCO.map(([y, a, f, t]) => elipse(y, a, f, t, (p) => (y < 260 ? PEITO(p) : coluna(p)))), so); });
  nova('mangaD', () => { tinta(M.camiseta, 0.5); loft('bracoD', 'manga', [[-96, 233, 1042, 16, 24, 0], [-106, 238, 1044, 34, 38, 0], [-117, 247, 1046, 44, 46, 0], [-126, 262, 1048, 48, 50, 0], [-131, 285, 1050, 49, 51, 0], [-134, 312, 1052, 49, 49, 0.25], [-141, 338, 1054, 48, 47, 0.7], [-149, 364, 1055, 46, 46, 1], [-149, 367, 1055, 45, 45, 1], [-149, 367, 1055, 39, 39, 1]].map(([d, y, p, a, b, k]) => aro(d, y, p, a, b, BRACO, { n: 14, dy: (u) => 14 * u * k })), so); });

  // ==================== BRAÇO DIREITO ====================
  nova('peleD', () => { tinta(M.pele, 0.5); loft('bracoD', 'braco', [[-143, 345, 1054, 38, 40], [-152, 380, 1056, 39, 41], [-162, 400, 1058, 38, 41], [-174, 422, 1060, 37, 38], [-180, 440, 1059, 37, 38], [-185, 462, 1055, 39, 41], [-194, 490, 1044, 33, 37], [-202, 512, 1034, 27, 32], [-207, 535, 1024, 22, 28], [-211, 560, 1015, 21, 26], [-213, 570, 1010, 20, 26]].map(([d, y, p, a, b]) => aro(d, y, p, a, b, y0(BRACO, ANTE), { n: 14 })), so); });
  function y0(a, b) { return (p) => (px(p)[1] < 480 ? a(p) : b(p)); }

  // ==================== EMBLEMA E BRAÇO DE FERRO ====================
  const peito = (d, y) => { const [a, f, r] = tabela(TRONCO, y), m = lerp(f, r, 0.48), s = Math.min(1, Math.abs(d) / a) ** 1.25; return m - Math.sqrt(1 - s * s) * (m - f); };
  emblemaKaelen({ k: k_, MEIO, CX, peito }); ferroKaelen({ k: k_, M, CX, ESC, DEDO });

  // ==================== MÃOS ====================
  maoDireita(k_, M.pele);

  // ==================== CALÇA ====================
  nova('quadril', () => { tinta(M.calca, 0.5); loft('quadril', 'quadril', [elipse(490, 92, 930, 1088, QUADRIL), elipse(520, 98, 930, 1090, QUADRIL), elipse(560, 104, 934, 1094, QUADRIL), elipse(600, 98, 944, 1090, QUADRIL), elipse(630, 60, 966, 1070, QUADRIL), elipse(648, 18, 990, 1040, QUADRIL)], so); });
  nova('perna', () => { tinta(M.calca, 0.5);
    const BARRA = (p) => { const w = PERNA(p), [x, y, q] = px(p), f = sm(y, 955, 985) * sm(q, 1030, 985), s = lado(x), L = J[s + 'Leg'], F = J[s + 'Foot'], v = (w.get(L) || 0) * f; if (v > 0.004) { w.set(L, w.get(L) - v); w.set(F, (w.get(F) || 0) + v); } return w; }; // a frente da barra pousa no tênis e vai com ele
    loft('coxa', 'perna', [[52, 556, 1012, 50, 76], [60, 600, 1012, 59, 74], [69, 650, 1012, 62, 68], [79, 700, 1016, 61, 60], [88, 735, 1021, 53, 54], [94, 765, 1026, 49, 50], [97, 790, 1031, 47, 47], [100, 818, 1038, 48, 48], [107, 850, 1045, 53, 51], [110, 885, 1047, 51, 46], [118, 918, 1046, 47, 45], [123, 938, 1046, 50, 47], [121, 954, 1046, 48, 51], [127, 973, 1042, 51, 59], [127, 988, 1037, 51, 68, 0.5], [128, 1009, 1036, 48, 69, 1], [128, 1013, 1036, 46, 67, 1], [128, 1008, 1036, 41, 61, 1]].map(([d, y, p, a, b, q = 0]) => aro(d, y, p, a, b, BARRA, { n: 14, dy: (u, v) => -24 * q * Math.max(0, v) })), par);
    // bolso cargo: um volume baixo por fora da coxa; a aba e as costuras são da pintura
    casco('coxa', 'bolso', [[128, 644, 984], [128, 644, 1040], [133, 654, 986], [136, 738, 990], [133, 654, 1038], [136, 738, 1042], [120, 640, 974], [120, 640, 1050], [128, 750, 980], [128, 750, 1052], [110, 700, 990], [110, 700, 1040]], PERNA, par); }, LADOS);

  // ==================== TÊNIS ====================
  tenisKaelen({ k: k_, M, CX, ESC, folha });

  // ==================== JAQUETA ====================
  const SPESO = (p) => { const [x, y, q] = px(p), s = lado(x), l = s === 'Left' ? 'L' : 'R', o = {}, S = (n, k) => { if (k > 0) o[n] = (o[n] || 0) + k; }, meio = 1 - sm(Math.abs(x), 20, 118), solta = sm(y, 505, 560), frente = 1 - sm(q, 960, 1020);
    S('Hips', 1 - solta); let i = -1; while (i < 2 && y > JAQ_Y[i + 1]) i++; const k = i < 2 ? sm(y, i < 0 ? 505 : JAQ_Y[i], JAQ_Y[i + 1]) : 0; S(s + 'UpLeg', solta * frente * 0.5); for (const [n, m] of [['M', meio * solta], [l, (1 - meio) * solta * (1 - frente * 0.5)]]) { const de = (j) => (j < 0 ? 'Hips' : 'Jaq' + n + (j + 1)); S(de(i), m * (1 - k)); if (k > 0) S(de(i + 1), m * k); } return pesos(o); };
  k_.SPESO = SPESO;
  nova('saia', () => { tinta(M.jaqueta, 0.5); const nu = 6, nv = 6, P = {}, f = [], C = [...SAIA.map((c, i) => [i, 1]), ...SAIA.slice(0, 6).map((_, i) => [5 - i, -1])];
    C.forEach(([c, s], i) => { for (let j = 0; j <= nv; j++) { const l = SAIA[c], y = lerp(l[0][0], l.at(-1)[0], j / nv), [d, p] = tabela(l, y); P[`a${i}_${j}`] = dq([s * d, y, p]); const k = Math.hypot(d, p - 1012) || 1; P[`b${i}_${j}`] = dq([s * (d - 4 * d / k), y, p - 4 * (p - 1012) / k]); } });
    for (let i = 0; i + 1 < C.length; i++) for (let j = 0; j < nv; j++) for (const l of 'ab') f.push(`${l}${i}_${j} ${l}${i + 1}_${j} ${l}${i + 1}_${j + 1} ${l}${i}_${j + 1}`);
    const B = [...C.map((_, i) => [i, 0]), ...Array.from({ length: nv }, (_, j) => [C.length - 1, j + 1]), ...C.slice(1).map((_, i) => [C.length - 2 - i, nv]), ...Array.from({ length: nv - 1 }, (_, j) => [0, nv - 1 - j])]; B.forEach(([i, j], k) => { const [q, r] = B[(k + 1) % B.length]; f.push(`a${i}_${j} a${q}_${r} b${q}_${r} b${i}_${j}`); }); void nu;
    const n0 = tris.length; malha('jaqueta', 'saia', P, f, SPESO, { ...so, funda: 0 });
    for (const t of tris.slice(n0)) { const n = t[1].p.clone().sub(t[0].p).cross(t[2].p.clone().sub(t[0].p)), c = t[0].p.clone().add(t[1].p).add(t[2].p).divideScalar(3); if (n.x * (c.x - CX) + n.z * c.z > 0) t.forEach((v, i) => { t[i] = { ...v, mix: [0, M.jaqueta, 0.5, sm(px(v.p)[2], 1015, 1060)] }; }); } }); // o último canal: quanto o lado de fora passa na frente da coxa (materiais.js, TRES.kaelen.vert)
  nova('faixa', () => { tinta(M.jaqueta, 0.5); loft('jaqueta', 'faixa', [elipse(480, 96, 918, 1090, QUADRIL), elipse(484, 110, 908, 1098, QUADRIL), elipse(515, 114, 908, 1100, QUADRIL), elipse(550, 122, 916, 1104, QUADRIL), elipse(552, 108, 926, 1096, QUADRIL)], so); casco('jaqueta', 'no', [[-22, 505, 904], [22, 505, 904], [-26, 530, 900], [26, 530, 900], [0, 548, 902], [0, 500, 902], [0, 522, 892], [-20, 520, 922], [20, 520, 922]], QUADRIL); });
  nova('manga', () => { tinta(M.jaqueta, 0.5); for (const [l, C, W] of [['E', MANGA_E, [13, 17, 22, 23]], ['D', MANGA_D, [13, 16, 21, 25]]]) { const w = (p) => { const y = px(p)[1], a = sm(y, 520, 552), b = sm(y, C[1][1], C[2][1]), c = sm(y, C[2][1], C[3][1]); return pesos({ Hips: 1 - a, [`Manga${l}1`]: a * (1 - b), [`Manga${l}2`]: a * b * (1 - c), [`Manga${l}3`]: a * b * c }); }; loft('jaqueta', 'manga', C.map(([d, y, p], i) => aro(d, y, p + 3, W[i], [12, 17, 20, 21][i], w)), so); } });

  // ==================== ACABAMENTO ====================
  const SLOT = /^(cabelo|jaqueta)$/, SEMTRACO = /^(faisca|dedo|emblema|bolso|k_.*|kc_.*)$/, CHAPA = /^k_/; // `k_`: as chapas do braço e do tênis, que já trazem o vão escuro em volta
  const inteiros = tris.map((t) => Object.assign([...t], { vol: t.vol, zona: t.zona, peca: t.peca, tag: t.tag, parte: t.parte })); naFolha.marca(inteiros);
  if (faces) cartas(faces + '.cabeca.json');
  if (faces) return exportaFaces(faces, inteiros.filter((t) => t.tag !== 'kc_pescoco'), px, { folhas: [{ nome: 'kaelen-vistas.webp', vistas: VISTAS, mapa: vistas }], direta: true, cola: ['kaelen-tinta.py', 'tinta'], cores: { creme: [226, 217, 198] }, paleta: [[40, 38, 40], [222, 214, 200], [92, 66, 56]], energia: [255, 154, 42], acende: { partes: ['tronco'], laranja: true }, base: 1, calmo: 0.6, fundo: 0.965, largura: 1600, qualidade: 84, fora: { tronco: { E: [[890, 255, 990, 400]], T: [[1420, 474, 1740, 520]], F: [[300, 478, 550, 520], [506, 230, 572, 350]] }, perna: { F: [[180, 982, 340, 1030], [510, 982, 670, 1030]], E: [[880, 984, 1010, 1030]] } }, fria: ['perna', 'quadril'], morna: ['saia', 'faixa', 'manga'], come: { peleD: 2, mangaD: 6, saia: 2, faixa: 2 }, 
    escala: { tronco: 0.8, manga: 0.8, mangaD: 0.6, saia: 0.7, faixa: 0.8, perna: 0.62, quadril: 0.6, peleD: 0.8 } }) || { corpo: [], equipamento: [], tracos: [] };
  const tracos = process.env.RAPIDO ? [] : tracar(inteiros, { junto: (a, b) => !((/^(palma|dedo|base)$/.test(a.tag) || /^(palma|dedo|base)$/.test(b.tag)) && a[0].p.x < 0) && !(/^(saia|faixa)$/.test(a.tag) && /^(saia|faixa)$/.test(b.tag) && a.tag !== b.tag) && !SEMTRACO.test(a.tag) && !SEMTRACO.test(b.tag), slot: (t) => (SLOT.test(t.peca) ? t.peca : null), largura: () => 0.6, abreDir: naFolha.abreDir });
  esconder(tris, (q) => !SLOT.test(q.peca) && !q.casca && !/^kc_/.test(q.tag)); facetar(tris, 14); alisar(tris, (t) => CHAPA.test(t.tag) && t.tag + (t.faixa || ''), 34); alisar(tris, (t) => (/^(tronco|manga|braco|perna|saia|faixa)$/.test(t.tag) ? t.tag : /^mao/.test(t.peca) && /^(palma|base|dedo)$/.test(t.tag) && t.parte === null && t[0].p.x < 0 && t.tag), 44); esculpida();
  if (!process.env.RAPIDO) sombrear(tris); else for (const t of tris) t.forEach((v, i) => { t[i] = { ...v, ao: 1 }; }); pincelar(tris, naFolha);
  if (folha) vestir(tris, { pose: naFolha, folha, vistas, ESC, PERFIL, CHAO, CX, escolhe: (P, n, t) => (t[0].fita ? [P, t[0].fita] : undefined), limiar: (P) => (P === 'tronco' ? [0.62, 0.74] : [0.5, 0.6]) });
  for (const t of tris) if (CHAPA.test(t.tag)) t.forEach((v, i) => { t[i] = { ...v, uv: [0.5, 0.5], ao: Math.round(v.ao * 40) / 40 }; }); // as chapas já trazem a beira clara e o vão escuro na forma: sem linha de aresta os cantos se juntam e o arquivo encolhe um quarto
  return { corpo: tris.filter((t) => !SLOT.test(t.peca)), equipamento: tris.filter((t) => SLOT.test(t.peca)), tracos };
}
