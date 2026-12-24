// Corpo "em blocos": cada músculo é um volume facetado fechado, preso ao esqueleto Mixamo.
// Medidas em metros na pose T; x é contado a partir do eixo do corpo. Só o lado esquerdo é descrito.
import * as T from 'three';
import { V, quadro, ajustarMaos, criarKit, esconder, fecharMaos, sombrear } from './kit-blocos.mjs';
import { face } from './glb-blocos.mjs';
const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);

/** Altura no corpo original → altura neste corpo (pernas mais longas, tronco e cabeça mais curtos). */
const ALTURAS = [[-9, -9], [0, 0], [0.13, 0.15], [0.17, 0.225], [0.265, 0.325], [0.725, 0.855], [1.333, 1.483], [1.565, 1.715], [1.937, 2.068], [2.13, 2.276], [2.2, 2.345], [2.6, 2.685], [9, 9.085]];
export function altura(y) { let i = 1; while (y > ALTURAS[i][0]) i++; const [a, b] = ALTURAS[i - 1], [c, d] = ALTURAS[i]; return b + (y - a) / (c - a) * (d - b); }

/** Ajusta os comprimentos dos ossos para as proporções deste corpo. As rotações da animação não mudam. */
export function ajustarOssos(root) {
  const alonga = (n, d) => { const t = n.getTranslation(); n.setTranslation(t.map((x) => x * (1 + d / Math.hypot(...t)))); };
  const poeMundo = (n, p) => n.setTranslation(V(...p).applyMatrix4(new T.Matrix4().fromArray(n.getParentNode().getWorldMatrix()).invert()).toArray());
  for (const n of root.listNodes()) {
    const nome = n.getName().replace('mixamorig:', ''), t = n.getTranslation();
    if (nome === 'Hips') n.setTranslation([t[0], t[1] + 0.15, t[2]]);
    else if (/^Spine[12]$/.test(nome)) n.setTranslation(t.map((x) => x * 0.95));
    else if (nome === 'Neck') { n.setTranslation(t.map((x) => x * 0.95)); alonga(n, 0.02); }
    else if (/^(Left|Right)Leg$/.test(nome)) alonga(n, 0.02);
    else if (/^(Left|Right)Foot$/.test(nome)) alonga(n, 0.13);
    else if (/^(Left|Right)Shoulder$/.test(nome)) n.setTranslation([t[0], t[1] - 0.055, t[2]]);
    else if (/^(Left|Right)Arm$/.test(nome)) poeMundo(n, [0.01 + (nome[0] === 'L' ? 1 : -1) * 0.385, 2.1, -0.065]); // ombros largos e um pouco para trás
    else if (/^(Left|Right)Hand$/.test(nome)) alonga(n, -0.045);
  }
  for (const a of root.listAnimations()) for (const c of a.listChannels()) if (c.getTargetPath() === 'translation' && /Hips/.test(c.getTargetNode().getName())) {
    const o = c.getSampler().getOutput(), v = o.getArray().slice(); for (let i = 1; i < v.length; i += 3) v[i] += 0.15; o.setArray(v);
  }
  ajustarMaos(root, MAO);
}

/** Medidas da mão em metros, a partir do pulso: x ao longo do braço, y para as costas da mão, z para o lado do polegar. */
export const MAO = {
  no: 0.158, dorso: 0.06, passo: 0.048, falanges: [0.084, 0.084, 0.064], // ossos na face de cima do dedo: ele dobra como dobradiça
  dedos: [['Index', 1.5, 1, [45, 48, 106], 0.046], ['Middle', 0.5, 1.03, [45, 48, 106], 0.053], ['Ring', -0.5, 1.02, [45, 48, 106], 0.053], ['Pinky', -1.5, 0.98, [45, 48, 106], 0.046]], // nome, posição, tamanho, ângulos do punho, altura nas costas da mão
  polegar: [[0.008, -0.028, 0.05], [0.06, -0.08, 0.08], [0.112, -0.107, 0.085], [0.161, -0.112, 0.078]], aberto: [0.62, -0.28, 0.73],
  giros: {}, // rotação de cada falange (mão esquerda) da mão aberta para o punho fechado
  vao: [0.15, -0.06, 0], // centro do buraco do punho, por onde passa o cabo da arma
};

// ---------- medidas traçadas sobre a folha de três vistas (2000 px de largura, 378 px por metro) ----------
const ESC = 378, fx = (x) => (x - 426) / ESC, fy = (y) => (1070 - y) / ESC; // vista de frente → x (lado esquerdo do corpo) e altura

export function corpoBlocos({ J, CX, onde, troca }) {
  const { tris, pesos, coluna, OITO, DEZ, QUATRO, unico, loft, volume, vert, bloco, placa, filete, osso } = criarKit({ J, CX, troca, COLUNA: [[1.6, 'Hips'], [1.72, 'Spine'], [1.87, 'Spine1'], [2.01, 'Spine2'], [9, 'Spine2']] });

  // ---------- cabeça: crânio fundo, rosto plano que desce até o queixo e orelhas em bloco ----------
  const cabeca = (y, l, f, t) => [[[l, -0.42], [l, 0.62], [l * 0.6, 1], [0, 1.02], [-l * 0.6, 1], [-l, 0.62], [-l, -0.42], [-l * 0.55, -1], [0, -1.02], [l * 0.55, -1]].map(([x, z]) => V(x, y, (f + t) / 2 + z * (f - t) / 2)), 'Head'];
  loft('cabeca', 'cabeca', [cabeca(fy(159), 0.098, 0.15, -0.108), cabeca(fy(151), 0.12, 0.17, -0.13), cabeca(fy(116), 0.131, 0.186, -0.14), cabeca(fy(88), 0.131, 0.185, -0.134), cabeca(fy(72), 0.112, 0.143, -0.098), cabeca(fy(63), 0.074, 0.08, -0.056)], unico);
  const rosto = (yf, ym, yt, l, f, t) => [[[l, yt, t], [l, ym, f - 0.05], [l * 0.6, yf, f], [0, yf - 0.004, f + 0.003], [-l * 0.6, yf, f], [-l, ym, f - 0.05], [-l, yt, t]].map(([x, y, z]) => V(x, y, z)), 'Head'];
  loft('cabeca', 'cabeca', [rosto(fy(71), fy(74), fy(76), 0.108, 0.152, 0.03), rosto(fy(86), fy(86), fy(86), 0.128, 0.193, 0.03), rosto(fy(119), fy(119), fy(119), 0.1335, 0.2, 0.03), rosto(fy(159), fy(159), fy(159), 0.124, 0.194, 0.036), rosto(fy(188), fy(184), fy(178), 0.112, 0.185, 0.046), rosto(fy(198), fy(190), fy(183), 0.096, 0.17, 0.056)], unico);
  bloco('cabeca', 'orelha', V(0.112, fy(135), 0.01), V(0.16, fy(135), 0.008), Z, Y, [0.06, 0.066], [0.055, 0.06], 'Head', { perfil: OITO(0.8) });

  // ---------- pescoço, com os dois tendões em V ----------
  const pescoco = (p) => { const k = T.MathUtils.smoothstep(p.y, fy(232), fy(160)); return new Map([[J.Spine2, Math.max(0, 1 - 2 * k)], [J.Neck, 1 - Math.abs(2 * k - 1)], [J.Head, Math.max(0, 2 * k - 1)]].filter(([, x]) => x > 0.001)); };
  vert('tronco', 'pescoco', [[fy(262), 0, -0.05, 0.16, 0.13, pescoco], [fy(228), 0, -0.035, 0.122, 0.112, pescoco], [fy(200), 0, -0.02, 0.1, 0.1, pescoco], [fy(165), 0, -0.02, 0.094, 0.088, pescoco], [fy(146), 0, -0.022, 0.09, 0.08, pescoco]], { perfil: DEZ(0.5), par: false });
  volume('tronco', 'pescoco', [[V(0.086, fy(178), 0.012), 0.026, 0.034, pescoco], [V(0.074, fy(203), 0.05), 0.027, 0.034, pescoco], [V(0.045, fy(230), 0.088), 0.024, 0.03, pescoco], [V(0.026, fy(247), 0.102), 0.018, 0.022, pescoco]], X, Z, { perfil: OITO(0.45) });

  // ---------- tronco: miolo ----------
  const miolo = [[fy(512), 0.165, 0.17, -0.12], [fy(470), 0.184, 0.18, -0.138], [fy(430), 0.188, 0.18, -0.134], [fy(396), 0.2, 0.188, -0.15], [fy(368), 0.25, 0.196, -0.178], [fy(335), 0.284, 0.19, -0.2], [fy(295), 0.29, 0.17, -0.205], [fy(258), 0.262, 0.1, -0.186], [fy(236), 0.2, 0.05, -0.15]];
  vert('tronco', 'tronco', miolo.map(([y, a, f, t]) => [y, 0, (f + t) / 2, a, (f - t) / 2.03, coluna]), { perfil: [[1, -0.5], [1, 0.25], [0.4, 0.97], [0, 1], [-0.4, 0.97], [-1, 0.25], [-1, -0.5], [-0.52, -1], [0, -1.03], [0.52, -1]], par: false });
  /** Profundidade das costas em cada altura (tirada da vista de lado): [y, z na coluna, meia largura]. */
  const DORSO = [[184, -0.108, 0.13], [200, -0.128, 0.17], [220, -0.166, 0.24], [240, -0.192, 0.3], [260, -0.212, 0.33], [300, -0.23, 0.335], [350, -0.218, 0.32], [385, -0.182, 0.29], [415, -0.152, 0.25]];
  const dorso = (x, y, alto = 0) => { let i = 1; while (i < DORSO.length - 1 && y > DORSO[i][0]) i++; const [a, za, la] = DORSO[i - 1], [b, zb, lb] = DORSO[i], k = T.MathUtils.clamp((y - a) / (b - a), 0, 1), z = za + (zb - za) * k, l = la + (lb - la) * k; return [x, fy(y), -0.03 + (z + 0.03) * Math.max(0.12, 1 - (x / l) ** 2.4) ** 0.5 - alto]; };
  const chapa = (linhas, alto, op) => placa('tronco', 'tronco', linhas.map((l) => l.map(([x, y, a = 0]) => dorso(x, y, alto + a))), op);
  // trapézio: do pescoço ao ombro numa peça só, com crista em cima, frente até a clavícula e costas até a escápula
  const trapezio = (l, w) => [l.map((q) => V(q[0], fy(q[1]), q[2])), w];
  loft('tronco', 'tronco', [
    trapezio([[0.1, 176, -0.034], [0.03, 192, -0.13], [0.05, 224, -0.184], [0.04, 240, -0.05], [0.05, 238, 0.08], [0.092, 206, 0.045]], pescoco),
    trapezio([[0.158, 202, -0.05], [0.115, 217, -0.162], [0.12, 254, -0.215], [0.11, 265, -0.05], [0.13, 241, 0.09], [0.146, 218, 0.03]], 'Spine2:.9 Neck:.1'),
    trapezio([[0.226, 221, -0.062], [0.2, 233, -0.165], [0.2, 253, -0.205], [0.2, 275, -0.05], [0.21, 242, 0.06], [0.216, 227, 0.006]], 'Spine2:.8 Shoulder:.2'),
    trapezio([[0.3, 239, -0.068], [0.288, 247, -0.13], [0.284, 258, -0.158], [0.28, 285, -0.06], [0.3, 252, 0.02], [0.3, 243, -0.02]], 'Spine2:.45 Shoulder:.55'),
  ]);
  // clavícula: filete entre o trapézio e o peitoral
  volume('tronco', 'tronco', [[V(0.02, fy(250), 0.092), 0.022, 0.024, 'Spine2'], [V(0.12, fy(244), 0.08), 0.027, 0.028, 'Spine2'], [V(0.25, fy(246), 0.026), 0.026, 0.026, 'Spine2:.7 Shoulder:.3']], Z, Y, { perfil: OITO(0.5) });
  // peitoral
  const peito = (p) => { const k = T.MathUtils.clamp((Math.abs(p.x - CX) - 0.2) / 0.1, 0, 1) * 0.35; return k ? new Map([[J.Spine2, 1 - k], [J.LeftShoulder, k]]) : pesos('Spine2'); };
  placa('tronco', 'tronco', [
    [[0.014, fy(249), 0.118], [0.1, fy(247), 0.128], [0.185, fy(249), 0.106], [0.246, fy(259), 0.05]],
    [[0.007, fy(273), 0.2], [0.1, fy(272), 0.22], [0.192, fy(273), 0.188], [0.272, fy(277), 0.074]],
    [[0.007, fy(313), 0.244], [0.1, fy(314), 0.27], [0.195, fy(314), 0.232], [0.283, fy(311), 0.084]],
    [[0.02, fy(336), 0.2], [0.09, fy(341), 0.216], [0.19, fy(341), 0.184], [0.258, fy(328), 0.068]],
  ], { w: peito, esp: 0.1, bisel: 0.012 });
  // abdômen: arco com abas e três gomos
  placa('tronco', 'tronco', [[[0, fy(330), 0.215], [fx(446), fy(337), 0.222], [fx(476), fy(341), 0.2]], [[0, fy(343), 0.25], [fx(448), fy(344), 0.248], [fx(476), fy(347), 0.21]], [[0, fy(373), 0.248], [fx(446), fy(373), 0.244], [fx(465), fy(374), 0.222]]], { meio: true, esp: 0.06 });
  placa('tronco', 'tronco', [[[fx(467), fy(340), 0.214], [fx(488), fy(351), 0.194], [fx(504), fy(366), 0.152]], [[fx(471), fy(358), 0.23], [fx(484), fy(370), 0.208], [fx(497), fy(382), 0.166]], [[fx(467), fy(375), 0.222], [fx(477), fy(386), 0.206], [fx(488), fy(398), 0.172]]], { esp: 0.075 });
  placa('tronco', 'tronco', [[[fx(496), fy(341), 0.156], [fx(513), fy(345), 0.12], [fx(529), fy(350), 0.05]], [[fx(508), fy(363), 0.152], [fx(519), fy(368), 0.116], [fx(529), fy(372), 0.05]], [[fx(500), fy(386), 0.142], [fx(508), fy(396), 0.108], [fx(516), fy(397), 0.05]]], { esp: 0.06 });
  const gomo = (y0, y1, a0, a1, z0, z1) => placa('tronco', 'tronco', [[[0, fy(y0), z0], [a0 * 0.55, fy(y0), z0 - 0.002], [a0, fy(y0), z0 - 0.02]], [[0, fy(y1), z1], [a1 * 0.55, fy(y1), z1 - 0.002], [a1, fy(y1), z1 - 0.02]]], { meio: true, esp: 0.05, bisel: 0.01 });
  gomo(379, 414, 0.104, 0.09, 0.232, 0.236); gomo(421, 453, 0.09, 0.08, 0.224, 0.228); gomo(460, 492, 0.079, 0.07, 0.216, 0.218);
  // costas: placas centrais até a cintura, losango da nuca, escápulas em pentágono, dorsais em ponta e lombar lisa
  const sulco = -0.014;
  chapa([[[0, 247, sulco], [0.05, 233, -0.006], [0.116, 257]], [[0, 285, sulco], [0.06, 285, 0.004], [0.126, 286]], [[0, 317, sulco], [0.058, 317, 0.004], [0.122, 318]], [[0, 350, sulco], [0.034, 350], [0.07, 350]], [[0, 386, sulco], [0.011, 386, -0.004], [0.026, 385, -0.004]]], 0.012, { meio: true, esp: 0.05, bisel: 0.008 });
  placa('tronco', 'pescoco', [[[0, fy(177), -0.112], [0.006, fy(177), -0.112]], [[0, fy(217), -0.184], [0.056, fy(220), -0.182]], [[0, fy(248), -0.214], [0.006, fy(248), -0.214]]], { meio: true, w: pescoco, esp: 0.05, bisel: 0.007 });
  chapa([[[0.13, 262], [0.2, 258], [0.268, 252]], [[0.139, 286], [0.212, 286, 0.006], [0.302, 280]], [[0.135, 312], [0.212, 312, 0.006], [0.306, 299]], [[0.165, 325], [0.2, 331], [0.262, 315]]], 0.024, { esp: 0.06, bisel: 0.01 });
  chapa([[[0.122, 328], [0.19, 341], [0.258, 324], [0.316, 306]], [[0.088, 352], [0.17, 360, 0.006], [0.25, 352, 0.004], [0.316, 340]], [[0.042, 386], [0.13, 390, 0.004], [0.212, 384, 0.004], [0.284, 372]], [[0.09, 399], [0.158, 416], [0.196, 404], [0.232, 394]]], 0.01, { esp: 0.05, bisel: 0.009 });

  // ---------- quadril ----------
  vert('quadril', 'quadril', [[fy(590), 0, 0.02, 0.05, 0.07, 'Hips'], [fy(565), 0, 0.02, 0.12, 0.115, 'Hips'], [fy(530), 0, 0.02, 0.18, 0.15, 'Hips'], [fy(495), 0, 0.022, 0.196, 0.165, 'Hips'], [fy(462), 0, 0.022, 0.19, 0.165, 'Hips']], { perfil: DEZ(0.52), par: false });
  // faixa: dá a volta por trás e desce na frente até a placa
  const faixa = [[0, -0.186, 455, 498], [0.115, -0.18, 455, 498], [0.2, -0.108, 455, 498], [0.236, 0.01, 455, 499], [0.224, 0.108, 455, 503], [0.156, 0.192, 456, 512], [0.082, 0.226, 487, 526]];
  placa('quadril', 'faixa', [faixa.map(([x, z, a]) => [x, fy(a), z]), faixa.map(([x, z, a, b]) => [x * 1.012, fy((a + b) / 2), z * 1.012]), faixa.map(([x, z, , b]) => [x, fy(b), z])], { meio: true, w: 'Hips', esp: 0.045, bisel: 0.01 });
  placa('quadril', 'faixa', [[[0, fy(487), 0.248], [0.042, fy(487), 0.247], [0.083, fy(487), 0.232]], [[0, fy(528), 0.252], [0.043, fy(528), 0.25], [0.086, fy(527), 0.23]], [[0, fy(562), 0.226], [0.03, fy(562), 0.224], [0.056, fy(561), 0.206]], [[0, fy(585), 0.176], [0.02, fy(585), 0.174], [0.036, fy(583), 0.162]]], { meio: true, w: 'Hips', esp: 0.09, bisel: 0.011 });
  const gluteo = (p) => { const k = 0.45 * T.MathUtils.clamp((fy(520) - p.y) / 0.16, 0, 1) * T.MathUtils.clamp(Math.abs(p.x - CX) / 0.08, 0, 1); return k ? new Map([[J.Hips, 1 - k], [J[p.x < CX ? 'RightUpLeg' : 'LeftUpLeg'], k]]) : pesos('Hips'); };
  placa('quadril', 'quadril', [
    [[0, fy(484), -0.126], [0.07, fy(484), -0.132], [0.15, fy(484), -0.092]],
    [[0, fy(526), -0.164], [0.082, fy(526), -0.198], [0.186, fy(524), -0.148]],
    [[0, fy(556), -0.156], [0.084, fy(560), -0.194], [0.188, fy(556), -0.14]],
    [[0, fy(576), -0.112], [0.074, fy(587), -0.128], [0.125, fy(578), -0.104]]], { meio: true, w: gluteo, esp: 0.09, bisel: 0.012 });

  // ---------- pernas (medidas a partir das juntas) ----------
  const Q = onde('UpLeg'), Jo = onde('Leg'), To = onde('Foot'); for (const p of [Q, Jo, To]) p.x -= CX;
  const cx = osso(Q, Jo), ca = osso(Jo, To);
  volume('coxa', 'coxa', [[cx(-0.01, -0.01, 0.016), 0.07, 0.09, 'Hips:.5 UpLeg:.5'], [cx(0.06, -0.008, 0.024), 0.098, 0.116, 'UpLeg:.6 Hips:.4'], [cx(0.16, -0.01, 0.03), 0.116, 0.132, 'UpLeg:.85 Hips:.15'], [cx(0.24, -0.012, 0.032), 0.108, 0.126, 'UpLeg']], X, Z, { perfil: DEZ(0.44) });
  volume('coxa', 'coxa', [[cx(0.12, -0.01, 0.032), 0.104, 0.12, 'UpLeg:.8 Hips:.2'], [cx(0.15, -0.012, 0.032), 0.126, 0.142, 'UpLeg:.85 Hips:.15'], [cx(0.32, -0.018, 0.034), 0.143, 0.158, 'UpLeg'], [cx(0.48, -0.022, 0.036), 0.149, 0.164, 'UpLeg'], [cx(0.65, -0.014, 0.034), 0.136, 0.152, 'UpLeg'], [cx(0.84, -0.004, 0.014), 0.104, 0.114, 'UpLeg'], [cx(0.95, 0, 0), 0.08, 0.082, 'UpLeg:.7 Leg:.3']], X, Z, { perfil: DEZ(0.44), D: Y, corte: (x, y, i) => (i === 5 ? -Math.abs(x) * 0.03 + 0.02 : i < 2 ? (x < 0 ? x * 0.06 : x * 0.02) : 0) });
  const kn = (y, x, z) => V(Jo.x + x, y, Jo.z + z), joe = 'UpLeg:.5 Leg:.5';
  volume('canela', 'joelho', [[kn(fy(704), 0, 0.086), 0.05, 0.042, 'UpLeg:.6 Leg:.4'], [kn(fy(722), 0, 0.094), 0.073, 0.062, joe], [kn(fy(750), 0, 0.1), 0.074, 0.066, joe], [kn(fy(798), 0, 0.066), 0.046, 0.042, 'UpLeg:.3 Leg:.7']], X, Z, { perfil: OITO(0.55) });
  volume('canela', 'joelho', [[kn(fy(752), -0.09, -0.008), 0.054, 0.038, joe], [kn(fy(752), -0.08, -0.008), 0.066, 0.05, joe], [kn(fy(752), 0.08, -0.008), 0.066, 0.05, joe], [kn(fy(752), 0.09, -0.008), 0.054, 0.038, joe]], Z, Y, { perfil: OITO(0.62) });
  volume('canela', 'joelho', [[kn(fy(690), 0, -0.076), 0.05, 0.034, 'UpLeg'], [kn(fy(704), 0, -0.078), 0.06, 0.038, 'UpLeg:.8 Leg:.2'], [kn(fy(738), 0, -0.078), 0.056, 0.038, joe], [kn(fy(772), 0, -0.09), 0.04, 0.036, 'Leg:.8 UpLeg:.2']], X, Z, { perfil: OITO(0.6) });
  volume('canela', 'canela', [[ca(0, 0, -0.01), 0.07, 0.07, joe], [ca(0.3, 0, -0.02), 0.09, 0.09, 'Leg'], [ca(0.52, 0, -0.024), 0.088, 0.09, 'Leg'], [ca(0.67, 0, -0.018), 0.08, 0.083, 'Leg'], [ca(0.86, 0, -0.006), 0.075, 0.079, 'Leg'], [ca(1.02, 0, 0), 0.068, 0.072, 'Leg:.6 Foot:.4']], X, Z, { perfil: DEZ(0.46) });
  volume('canela', 'canela', [[ca(0.005, 0, -0.006), 0.078, 0.07, 'Leg:.7 UpLeg:.3'], [ca(0.13, 0, -0.034), 0.12, 0.112, 'Leg'], [ca(0.26, 0, -0.044), 0.145, 0.138, 'Leg'], [ca(0.35, -0.002, -0.046), 0.143, 0.138, 'Leg'], [ca(0.5, -0.002, -0.034), 0.101, 0.108, 'Leg']], X, Z, { perfil: DEZ(0.46), D: Y, corte: (x, y, i) => (i === 4 && y < -0.9 && Math.abs(x) < 0.1 ? 0.028 : i === 3 && x < 0 ? -0.018 : i === 2 && x < 0 ? -0.012 : 0) }); // panturrilha termina em degrau, com o V atrás
  // botas: tornozeleira inclinada, calcanhar, peito do pé, biqueira e sola grossa em duas partes
  const pe = (z, x, y, a, b, w) => [V(To.x + x, y, To.z + z), a, b, w], B = OITO(0.62), SO = OITO(0.78), fr = (tag, l, p) => volume('pe', tag, l, X, Y, { perfil: p });
  volume('pe', 'pe', [[V(To.x, 0.196, To.z + 0.004), 0.09, 0.096, 'Leg:.6 Foot:.4'], [V(To.x, 0.212, To.z + 0.004), 0.11, 0.12, 'Leg:.7 Foot:.3'], [V(To.x - 0.002, 0.302, To.z + 0.002), 0.095, 0.1, 'Leg:.9 Foot:.1'], [V(To.x - 0.002, 0.317, To.z + 0.002), 0.08, 0.084, 'Leg']], X, Z, { perfil: OITO(0.55), D: Y, corte: (x, y, i) => (i < 2 ? y * 0.02 : y * 0.016) });
  fr('pe', [pe(-0.122, 0, 0.118, 0.08, 0.075, 'Foot'), pe(-0.104, 0, 0.122, 0.096, 0.096, 'Foot'), pe(0.0, 0.002, 0.13, 0.1, 0.105, 'Foot'), pe(0.09, 0.004, 0.126, 0.102, 0.098, 'Foot'), pe(0.2, 0.008, 0.095, 0.1, 0.062, 'Foot:.6 ToeBase:.4')], B);
  fr('pe', [pe(0.06, 0.004, 0.142, 0.092, 0.084, 'Foot'), pe(0.075, 0.004, 0.142, 0.11, 0.099, 'Foot'), pe(0.17, 0.007, 0.116, 0.114, 0.08, 'Foot'), pe(0.184, 0.008, 0.108, 0.1, 0.068, 'Foot')], B);
  fr('pe', [pe(0.14, 0.007, 0.11, 0.092, 0.064, 'Foot'), pe(0.165, 0.008, 0.112, 0.11, 0.076, 'Foot'), pe(0.235, 0.012, 0.103, 0.115, 0.066, 'Foot:.4 ToeBase:.6'), pe(0.32, 0.014, 0.088, 0.1, 0.05, 'ToeBase'), pe(0.35, 0.014, 0.074, 0.076, 0.034, 'ToeBase')], B);
  fr('pe', [pe(0.09, 0.006, 0.048, 0.108, 0.036, 'Foot'), pe(0.105, 0.007, 0.048, 0.127, 0.048, 'Foot'), pe(0.225, 0.012, 0.048, 0.136, 0.048, 'Foot:.4 ToeBase:.6'), pe(0.335, 0.015, 0.048, 0.118, 0.048, 'ToeBase'), pe(0.382, 0.015, 0.046, 0.08, 0.038, 'ToeBase')], SO);
  fr('pe', [pe(-0.152, 0, 0.046, 0.08, 0.038, 'Foot'), pe(-0.128, 0, 0.048, 0.108, 0.048, 'Foot'), pe(0.065, 0.004, 0.048, 0.114, 0.048, 'Foot'), pe(0.085, 0.005, 0.046, 0.096, 0.036, 'Foot')], SO);

  // ---------- braços (medidas a partir das juntas, na pose T) ----------
  const O = onde('Arm'), C = onde('ForeArm'), H = onde('Hand'); for (const p of [O, C, H]) p.x -= CX;
  const br = osso(O, C), an = osso(C, H), up = C.x - O.x, ant = H.x - C.x, braco = (peca, tag, f, comp, l, op) => volume(peca, tag, l.map(([x, y, z, a, b, w]) => [f(x / comp, 0, z).add(V(0, y, 0)), a, b, w]), Z, Y, op);
  braco('braco', 'ombro', br, up, [[-0.15, -0.034, 0, 0.074, 0.062, 'Shoulder:.5 Arm:.5'], [-0.108, -0.016, 0, 0.126, 0.112, 'Arm:.6 Shoulder:.4'], [-0.025, -0.002, 0, 0.154, 0.138, 'Arm:.8 Shoulder:.2'], [0.05, -0.004, -0.002, 0.154, 0.136, 'Arm'], [0.108, -0.012, -0.004, 0.132, 0.118, 'Arm'], [0.136, -0.018, -0.004, 0.096, 0.084, 'Arm']], { perfil: OITO(0.46), D: X, corte: (x, y, i) => (i > 2 ? y * 0.026 : 0) });
  braco('braco', 'braco', br, up, [[0.05, -0.016, 0, 0.08, 0.07, 'Arm'], [0.13, -0.012, -0.004, 0.118, 0.092, 'Arm'], [0.21, -0.012, -0.004, 0.128, 0.1, 'Arm'], [0.285, -0.018, 0, 0.114, 0.094, 'Arm'], [0.345, -0.024, 0.008, 0.086, 0.072, 'Arm:.8 ForeArm:.2'], [0.385, -0.02, 0.006, 0.058, 0.052, 'Arm:.5 ForeArm:.5']], { perfil: OITO(0.46) });
  volume('braco', 'braco', [[br(0.83, 0.016, -0.09), 0.032, 0.022, 'Arm:.8 ForeArm:.2'], [br(0.88, 0.018, -0.098), 0.043, 0.032, 'Arm:.6 ForeArm:.4'], [an(0.045, 0.022, -0.106), 0.043, 0.032, 'Arm:.4 ForeArm:.6'], [an(0.09, 0.024, -0.102), 0.03, 0.022, 'Arm:.2 ForeArm:.8']].map(([p, ...l]) => [p.add(V(0, 0.018, 0)), ...l]), Y, Z, { perfil: OITO(0.72) }); // cotovelo
  braco('antebraco', 'antebraco', an, ant, [[-0.075, 0.0, 0, 0.05, 0.05, 'Arm:.4 ForeArm:.6'], [-0.02, 0.022, 0, 0.088, 0.094, 'ForeArm'], [0.04, 0.034, 0, 0.106, 0.122, 'ForeArm'], [0.14, 0.03, 0, 0.112, 0.12, 'ForeArm'], [0.225, 0.016, 0, 0.09, 0.09, 'ForeArm'], [0.3, 0.004, 0, 0.071, 0.054, 'ForeArm'], [ant - 0.02, 0, 0, 0.064, 0.05, 'ForeArm:.7 Hand:.3'], [ant + 0.02, 0, 0, 0.056, 0.046, 'ForeArm:.4 Hand:.6']], { perfil: OITO(0.46) });
  const pu = (t) => an(t / ant, 0, 0); bloco('antebraco', 'punho', pu(ant - 0.104), pu(ant - 0.014), Z, Y, [0.084, 0.076], [0.09, 0.081], 'ForeArm:.3 Hand:.7', { perfil: OITO(0.6) });
  // mão: palma e cinco dedos, com um anel em cada junta. Nos quatro dedos o osso passa pela face de cima, então o punho fecha com quinas vivas
  const m = (x, y, z) => V(H.x + x, H.y + y, H.z + z), Do = MAO.dorso, no = MAO.no;
  volume('mao', 'mao', [[m(-0.045, 0.002, 0), 0.066, 0.052, 'Hand:.6 ForeArm:.4'], [m(0, 0.004, 0), 0.074, 0.053, 'Hand'], [m(0.09, 0.008, 0), 0.085, 0.054, 'Hand'], [m(no + 0.004, Do - 0.045, 0), 0.097, 0.046, 'Hand']], Z, Y, { perfil: [[1, -0.9], [1, 0.45], [0.8, 1], [-0.8, 1], [-1, 0.45], [-1, -0.9], [-0.9, -1], [0.9, -1]], D: X, corte: (x, y, i) => (i === 3 ? (y - 1) * 0.013 : 0) });
  // base do polegar: fecha o espaço entre a palma e o polegar, e deixa só o vão do indicador
  volume('mao', 'mao', [[m(0.04, -0.04, -0.01), 0.04, 0.02, 'Hand'], [m(0.042, -0.05, 0.04), 0.046, 0.034, 'Hand'], [m(0.044, -0.056, 0.078), 0.042, 0.03, 'Hand']], X, Y, { perfil: [[-1, 0.8], [0.95, 0.8], [0.8, -0.25], [0.25, -1], [-0.45, -0.8]] });
  for (const [n] of MAO.dedos) {
    const t = [0.066, 0.066, 0.06, 0.052], j = (i) => { const p = onde(`Hand${n}${i + 1}`); return V(p.x - CX, p.y - t[i] / 2, p.z); };
    const aneis = t.map((e, i) => [j(i), 0.0214 - (i === 3 ? 0.002 : 0), e / 2, i ? (i < 3 ? `Hand${n}${i}:.5 Hand${n}${i + 1}:.5` : `Hand${n}3`) : `Hand:.5 Hand${n}1:.5`]);
    aneis.unshift([aneis[0][0].clone().add(V(-0.04, -0.006, 0)), 0.016, 0.022, 'Hand']); // raiz dentro da palma: sem fresta quando o dedo dobra
    volume('mao', 'dedo', aneis, Z, Y, { perfil: QUATRO() });
  }
  const D = V(...MAO.aberto).normalize(), M = quadro(D), U = V().setFromMatrixColumn(M, 2), W = V().setFromMatrixColumn(M, 1);
  volume('mao', 'dedo', [[0.036, 0.042], [0.037, 0.041], [0.035, 0.038], [0.029, 0.03]].map(([a, b], i) => { const p = onde(`HandThumb${i + 1}`); p.x -= CX; return [p, a, b, ['Hand:.5 HandThumb1:.5', 'HandThumb1:.5 HandThumb2:.5', 'HandThumb2:.5 HandThumb3:.5', 'HandThumb3'][i]]; }), U, W, { perfil: OITO(0.74) });
  // ---------- cavilhas: pinos de madeira escura que prendem as juntas, com os anéis à mostra ----------
  const pino = (peca, p, d, r, w, o) => { const U = Math.abs(d.y) > 0.9 ? X : Y, W = d.clone().cross(U).normalize(), at = (t) => p.clone().addScaledVector(d, t); volume(peca, 'cavilha', [[at(-0.05), r, r, w], [at(0.004), r, r, w], [at(0.011), r * 0.8, r * 0.8, w]], U, W, { perfil: OITO(0.7), ...o }); };
  pino('braco', V(O.x - 0.004, O.y + 0.137, O.z), Y, 0.034, 'Arm:.8 Shoulder:.2');
  for (const l of [1, -1]) pino('braco', V(C.x, C.y + 0.004 + l * 0.088, C.z), V(0, l, 0), 0.03, 'Arm:.5 ForeArm:.5');
  for (const l of [1, -1]) pino('canela', kn(fy(746), l * 0.106, -0.006), V(l, 0, 0), 0.034, joe);
  pino('coxa', V(Q.x + 0.112, Q.y - 0.07, Q.z + 0.012), X, 0.036, 'UpLeg:.7 Hips:.3');
  esconder(tris);
  lenhar(tris, { J, CX, onde });
  fecharMaos(tris, { J, onde, MAO });
  sombrear(tris);

  // ---------- fendas de energia: filetes que brilham na coluna, cotovelos, antebraços e joelhos ----------
  const n0 = tris.length;
  const tras = V(0, 0, -1), nas = (x, y, alto) => V(...dorso(x, y, alto));
  filete([[nas(0, 256, 0.004), 0.001], [nas(0, 280, 0.004), 0.0045], [nas(0, 330, 0.004), 0.005], [nas(0, 372, 0.004), 0.005], [nas(0, 384, 0.006), 0.009], [V(0, fy(393), -0.176), 0.017], [V(0, fy(402), -0.166), 0.009], [V(0, fy(420), -0.148), 0.005], [V(0, fy(452), -0.146), 0.001]], coluna, tras, { par: false });
  filete([[V(0.006, fy(394), -0.17), 0.005], [V(0.05, fy(404), -0.163), 0.004], [V(0.1, fy(418), -0.151), 0.001]], coluna, tras);
  const cot = (t, y) => br(0.9 + t, 0, -0.098).add(V(0, 0.018 + y, 0)), hexa = [[-0.2, 0], [-0.1, 0.056], [0.2, 0.056], [0.33, 0], [0.2, -0.056], [-0.1, -0.056], [-0.2, 0]];
  filete(hexa.map(([t, y]) => [cot(t, y), 0.0045]), 'Arm:.5 ForeArm:.5', tras, { fecha: true, alt: 0.016 });
  filete([[an(0.5, 0, -0.092).add(V(0, 0.03, 0)), 0.002], [an(0.6, 0, -0.082).add(V(0, 0.028, 0)), 0.007], [an(0.72, 0, -0.072).add(V(0, 0.024, 0)), 0.002]], 'ForeArm', tras, { alt: 0.012 });
  for (const l of [1, -1]) filete([[kn(fy(694), l * 0.062, -0.094), 0.003], [kn(fy(735), l * 0.064, -0.094), 0.005], [kn(fy(770), l * 0.046, -0.112), 0.003]], joe, tras, { alt: 0.012 });
  filete([[kn(fy(716), 0.079, 0.082), 0.003], [kn(fy(742), 0.08, 0.052), 0.007], [kn(fy(774), 0.07, 0.036), 0.003]], joe, V(1, 0, 0), { alt: 0.01 }); // lado de fora do joelho
  filete([[V(0, fy(262), 0.13), 0.002], [V(0, fy(290), 0.176), 0.006], [V(0, fy(318), 0.192), 0.002]], 'Spine2', V(0, 0, 1), { par: false, alt: 0.02 }); // entre os peitorais
  tris.fendas = tris.splice(n0);
  return tris;
}

/** Faz do corpo um boneco de madeira. Cada bloco é uma tora própria: `veio` = [ao longo do veio, dois eixos a partir do miolo, sorteio], em metros; `mix` = [casca, cerne, tom, 0].
 *  A cabeça é uma tora deitada: o rosto é o topo cortado, com os anéis à mostra, e a casca ficou em volta. */
function lenhar(tris, { J, CX, onde }) {
  const nomes = Object.fromEntries(Object.entries(J).map(([n, i]) => [i, n])), blocos = new Map(), sm = T.MathUtils.smoothstep; let s = 97; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const O = onde('Arm'), C = onde('ForeArm'), H = onde('Hand'), Q = onde('UpLeg'), Jo = onde('Leg'), To = onde('Foot'); for (const p of [O, C, H, Q, Jo, To]) p.x -= CX;
  for (const t of tris) { if (!blocos.has(t.vol)) blocos.set(t.vol, { t: [], b: new T.Box3() }); const q = blocos.get(t.vol); q.t.push(t); for (const v of t) q.b.expandByPoint(v.p); }
  for (const { t: L, b } of blocos.values()) {
    const osso = nomes[L[0].osso].replace(/^(Left|Right)/, ''), tag = L[0].tag, meio = b.getCenter(V()), l = meio.x < CX - 1e-4 ? -1 : 1, lado = (p) => V(p.x * l + CX, p.y, p.z), limpo = (p) => V((p.x - CX) * l, p.y, p.z), semente = R(), torto = (R() - 0.5) * 0.24, torto2 = (R() - 0.5) * 0.24;
    let d, o; // direção e miolo da tora
    if (tag === 'cavilha') { d = /braco/.test(L[0].peca) ? Y.clone() : X.clone(); o = meio.clone(); }
    else if (osso === 'Head') { d = Z.clone(); o = V(CX + 0.008, fy(124), 0); }
    else if (/Shoulder|Arm|Hand/.test(osso) && Math.abs(meio.x - CX) > 0.3) { const [a, e] = osso === 'ForeArm' ? [C, H] : osso === 'Arm' || osso === 'Shoulder' ? [O, C] : [H, H.clone().add(X)]; d = lado(e).sub(lado(a)); o = lado(a).add(V(0, 0.03 + R() * 0.05, -0.02)); }
    else if (/^(UpLeg|Leg)$/.test(osso)) { const [a, e] = osso === 'Leg' ? [Jo, To] : [Q, Jo]; d = lado(e).sub(lado(a)); o = lado(a).add(V((R() - 0.5) * 0.08, 0, -0.03 - R() * 0.04)); }
    else if (/Foot|Toe/.test(osso)) { d = Z.clone(); o = V(meio.x, 0.02, meio.z); }
    else { d = Y.clone(); o = V(CX + (R() - 0.5) * 0.12, meio.y, meio.z > 0 ? -0.02 - R() * 0.05 : 0.06 + R() * 0.05); }
    d.normalize(); const u0 = (Math.abs(d.y) > 0.9 ? Z : Y).clone().addScaledVector(d, -(Math.abs(d.y) > 0.9 ? d.z : d.y)).normalize(), w0 = d.clone().cross(u0); if (tag !== 'cavilha' && osso !== 'Head') d.addScaledVector(u0, torto).addScaledVector(w0, torto2).normalize(); const u = u0.addScaledVector(d, -u0.dot(d)).normalize(), w = d.clone().cross(u);
    for (const t of L) {
      const n = face(t).normalize(), nx = n.x * l;
      for (let i = 0; i < 3; i++) { const v = t[i], q = v.p.clone().sub(o), [c, j, z] = tinge(tag, limpo(v.p), nx, n); t[i] = { ...v, veio: [q.dot(d), q.dot(u), q.dot(w), semente], mix: [c, j, z, 0].map((x) => T.MathUtils.clamp(x, 0, 1)) }; }
    }
  }
  /** Quanto de casca sobrou, quanto é cerne escuro e o tom, em cada ponto. `p`: ponto no lado esquerdo; `nx`: a face olha para fora (1) ou para dentro (−1). */
  function tinge(tag, p, nx, n) {
    const costa = sm(-p.z, 0.02, 0.16);
    if (tag === 'cavilha') return [0, 1, 0.42]; if (tag === 'orelha') return [0, 0.75, 0.46];
    if (tag === 'cabeca') { const topo = sm(p.y, fy(90), fy(72)); return [n.z > 0.55 && topo < 0.9 ? 0 : 0.96 - 0.5 * sm(p.z, 0.08, 0.16), 0, n.z > 0.55 ? 0.54 : 0.5]; }
    if (tag === 'pescoco') return [0.1, 0.55, 0.44];
    if (tag === 'ombro') return [0.3 + 0.62 * sm(p.y, O.y - 0.02, O.y + 0.1) + 0.2 * costa - 0.25 * sm(n.z, 0.3, 0.8), 0, 0.5];
    if (tag === 'braco') return [0.2 * costa, 0, 0.5];
    if (tag === 'antebraco') return [0.12 + 0.62 * sm(n.y, -0.1, 0.6) + 0.25 * costa * 3 - 0.2 * sm(n.z, 0.4, 0.9), 0, 0.5];
    if (tag === 'punho') return [0, 0.7, 0.47]; if (tag === 'mao' || tag === 'dedo') return [0, 0, 0.51];
    if (tag === 'faixa') return [0, 0.8, 0.48]; if (tag === 'joelho') return [0, 0.62, 0.48];
    if (tag === 'coxa') return [0.08 + 0.72 * sm(nx, 0.2, 0.8) + 0.2 * costa, 0, 0.5];
    if (tag === 'canela') return [0.06 + 0.6 * sm(nx, 0.1, 0.7) + 0.35 * sm(-n.z, 0.2, 0.8), 0, 0.5];
    if (tag === 'pe') return [0.72 - 0.5 * sm(n.y, 0.4, 0.9), 0.15, 0.47];
    if (tag === 'tronco') return [n.z < 0 || costa > 0.5 ? 0.16 + 0.62 * sm(Math.abs(p.x), 0.1, 0.24) * costa : 0.05, 0, 0.5];
    return [0.1 + 0.3 * costa, 0, 0.5];
  }
}
