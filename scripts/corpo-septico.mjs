// Variante SÉPTICO (Bio / Ácido): corpo curvado com carapaça nas costas e o braço direito mutado numa garra comprida.
// Traçado sobre a folha de quatro vistas. As peças são desenhadas na pose da folha e levadas para a pose T do esqueleto.
// Coordenadas em pixels da folha com 2000 px de largura: [x na frente, y, x no perfil esquerdo]. No perfil direito, p = 3000 − x.
// Onde a peça é par, no lugar de x vai d, a distância até o eixo do corpo. Só os braços são diferentes entre si.
import * as T from 'three';
import { V, porDedos, criarKit, criarPose, esconder, facetar, pincelar, sombrear, tracar } from './kit-blocos.mjs';
import { desenrolar, fitas, recortar } from './recortes.mjs';
/** Passagem suave de 0 a 1 quando x vai de a até b; aceita a > b. */
const sm = (x, a, b) => { const t = T.MathUtils.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

const ESC = 290, MEIO = 305, PERFIL = 1290, CHAO = 974, CX = 0.01; // px por metro, eixo do corpo na frente, z = 0 no perfil, solas
const fy = (y) => (CHAO - y) / ESC, pz = (p) => (PERFIL - p) / ESC;
const dq = ([d, y, p]) => V(d / ESC, fy(y), pz(p)), q = ([x, y, p]) => dq([x - MEIO, y, p]);

// ---------- esqueleto: juntas na pose da folha ----------
const EIXO = { Hips: [0, 548, 1285], Spine: [0, 508, 1286], Spine1: [0, 455, 1292], Spine2: [0, 390, 1304], Neck: [0, 312, 1282], Head: [0, 262, 1242], HeadTop_End: [0, 203, 1222] };
const PAR = { Shoulder: [34, 325, 1290], Arm: [124, 343, 1295], UpLeg: [58, 586, 1280], Leg: [87, 744, 1268], Foot: [98, 918, 1304] };
const ESQ = { ForeArm: [156, 472, 1316], Hand: [185, 590, 1262] }, DIR = { ForeArm: [-164, 472, 1312], Hand: [-195, 608, 1240] };
const S = Object.fromEntries([...Object.entries(EIXO), ...Object.entries(PAR).flatMap(([n, [d, y, p]]) => [['Left' + n, [d, y, p]], ['Right' + n, [-d, y, p]]]), ...Object.entries(ESQ).map(([n, p]) => ['Left' + n, p]), ...Object.entries(DIR).map(([n, p]) => ['Right' + n, p])].map(([n, p]) => [n, dq(p)]));
const GRAU = Math.PI / 180, entre = (a, b) => S[b].clone().sub(S[a]);
/** Giro que leva o braço da pose T para a direção `d`, com as costas da mão viradas para fora e `giro` graus para a frente. `l` = 1 esquerdo, −1 direito. */
const giroBraco = (d, giro, l) => { const x = d.clone().normalize().multiplyScalar(l), y = V(l * Math.cos(giro * GRAU), 0, Math.sin(giro * GRAU)); y.addScaledVector(x, -y.dot(x)).normalize(); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, x.clone().cross(y))); };
/** Giro que leva a perna (−y na pose T) para `d`, com a ponta do pé `giro` graus para fora. */
const giroPerna = (d, giro, l) => { const y = d.clone().normalize().negate(), z = V(l * Math.sin(giro * GRAU), 0, Math.cos(giro * GRAU)); z.addScaledVector(y, -z.dot(y)).normalize(); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(y.clone().cross(z), y, z)); };
const RUMO = { Left: V(16, -55, 20), Right: V(-14, -62, 38) }; // do pulso aos nós dos dedos
const GIRO = Object.fromEntries([['Left', 1], ['Right', -1]].flatMap(([s, l]) => Object.entries({
  Arm: giroBraco(entre(s + 'Arm', s + 'ForeArm'), 6, l), ForeArm: giroBraco(entre(s + 'ForeArm', s + 'Hand'), 14, l), Hand: giroBraco(RUMO[s], 18, l),
  UpLeg: giroPerna(entre(s + 'UpLeg', s + 'Leg'), 14, l), Leg: giroPerna(entre(s + 'Leg', s + 'Foot'), 18, l), Foot: giroPerna(V(0, -1, 0), 26, l),
}).map(([n, g]) => [s + n, g])));
const coxa = entre('LeftUpLeg', 'LeftLeg').length(), canela = entre('LeftLeg', 'LeftFoot').length(), ERGUE = coxa + canela - (S.LeftUpLeg.y - S.LeftFoot.y);
/** Juntas na pose T. */
const TP = Object.fromEntries(Object.entries(S).map(([n, p]) => [n, p.clone().add(V(0, ERGUE, 0))]));
for (const [s, l] of [['Left', 1], ['Right', -1]]) {
  TP[s + 'ForeArm'] = TP[s + 'Arm'].clone().add(V(l * entre(s + 'Arm', s + 'ForeArm').length(), 0, 0)); TP[s + 'Hand'] = TP[s + 'ForeArm'].clone().add(V(l * entre(s + 'ForeArm', s + 'Hand').length(), 0, 0));
  TP[s + 'Leg'] = TP[s + 'UpLeg'].clone().add(V(0, -coxa, 0)); TP[s + 'Foot'] = TP[s + 'Leg'].clone().add(V(0, -canela, 0));
  TP[s + 'ToeBase'] = TP[s + 'Foot'].clone().add(V(0, 0.02 - TP[s + 'Foot'].y, 0.24)); TP[s + 'Toe_End'] = TP[s + 'ToeBase'].clone().add(V(0, 0, 0.16));
}

// ---------- mãos: a pose de descanso é a da folha (dedos meio abertos); em luta eles fecham o que está em `fecha` ----------
const DEDOS = {
  LeftHandIndex: [[501, 640, 1218], [499, 664, 1208], [490, 685, 1207], [463, 703, 1211]], LeftHandMiddle: [[505, 645, 1234], [502, 671, 1228], [490, 692, 1230], [459, 705, 1236]],
  LeftHandRing: [[505, 647, 1251], [502, 672, 1250], [489, 689, 1251], [462, 697, 1255]], LeftHandPinky: [[503, 645, 1266], [500, 665, 1267], [488, 678, 1268], [465, 685, 1271]],
  LeftHandThumb: [[474, 600, 1234], [459, 612, 1218], [452, 634, 1208], [452, 663, 1206]],
  RightHandIndex: [[95, 666, 1178], [94, 710, 1152], [107, 772, 1109], [165, 826, 1047]], RightHandMiddle: [[92, 676, 1206], [95, 712, 1200], [122, 740, 1184], [166, 733, 1147]],
  RightHandRing: [[80, 678, 1238], [84, 708, 1235], [108, 738, 1224], [154, 742, 1202]], RightHandPinky: [[80, 678, 1242], [84, 708, 1239], [108, 738, 1228], [154, 742, 1206]],
  RightHandThumb: [[122, 616, 1198], [148, 630, 1162], [165, 648, 1137], [163, 702, 1121]],
};
const FECHA = { Left: [[42, 58, 40], [44, 58, 42], [46, 58, 42], [48, 58, 42]], Right: [[26, 36, 20], [34, 42, 20], [36, 42, 20], [36, 42, 20]] };
/** A garra grande: a linha de cada dedo, por onde a malha é feita (`base` = quanto entra na mão; `troca` = onde a carne vira unha: 1 e 2 são os pontos de DEDOS) … */
const BASE = { Index: -0.85, Middle: -0.6, Ring: -0.6, Pinky: -0.6, Thumb: -0.9 }, TROCA = { Thumb: 1.3 };
const linhaDe = (n) => (/Ring|Pinky/.test(n) ? DEDOS.RightHandRing.map((a, i) => a.map((x, k) => (x + DEDOS.RightHandPinky[i][k]) / 2)) : DEDOS['RightHand' + n]); // o anelar e o mindinho são um dedo só
const curvaDe = (n) => { const P = linhaDe(n).map((k) => q(k)), c = new T.CatmullRomCurve3([P[0].clone().lerp(P[1], BASE[n] - 0.2), ...P], false, 'centripetal'); return (s) => (s < 0 ? P[0].clone().lerp(P[1], s) : c.getPoint((s + 1) / 4)); };
/** … e as juntas dela: o nó, o meio da carne e a raiz da unha. A unha é osso: não dobra. */
const juntasDe = (n) => { const em = curvaDe(n), t = TROCA[n] || 1; return [em(0), em(t * 0.52), em(t * 0.98), em(3)]; };
const daMao = (s, p) => (p.isVector3 ? p.clone() : q(p)).sub(S[s + 'Hand']).applyQuaternion(GIRO[s + 'Hand'].clone().invert()).add(TP[s + 'Hand']);

/** Pose da folha para o jogo: rotação de cada osso em relação ao pai, nos eixos do personagem. */
export const POSE = (() => {
  const p = Object.fromEntries([...Object.keys(EIXO).filter((n) => n !== 'HeadTop_End'), 'LeftShoulder', 'RightShoulder', 'LeftToeBase', 'RightToeBase', ...Object.keys(DEDOS).flatMap((n) => [1, 2, 3].map((i) => n + i))].map((n) => [n, [0, 0, 0, 1]]));
  for (const s of ['Left', 'Right']) for (const [n, pai] of [['Arm'], ['ForeArm', 'Arm'], ['Hand', 'ForeArm'], ['UpLeg'], ['Leg', 'UpLeg'], ['Foot', 'Leg']]) p[s + n] = (pai ? GIRO[s + pai].clone().invert() : new T.Quaternion()).multiply(GIRO[s + n]).toArray();
  return p;
})();

/** Põe as juntas do esqueleto Mixamo nas proporções do Séptico. As rotações da animação não mudam. */
export function ajustarOssos(root) {
  const no = (n) => root.listNodes().find((k) => k.getName() === 'mixamorig:' + n), hips = no('Hips').getTranslation();
  const poe = (n) => { const k = no(n); if (k) k.setTranslation(TP[n].clone().add(V(CX, 0, 0)).applyMatrix4(new T.Matrix4().fromArray(k.getParentNode().getWorldMatrix()).invert()).toArray()); };
  Object.keys(EIXO).forEach(poe); for (const s of ['Left', 'Right']) for (const n of ['Shoulder', 'Arm', 'ForeArm', 'Hand', 'UpLeg', 'Leg', 'Foot', 'ToeBase', 'Toe_End']) poe(s + n);
  const novo = no('Hips').getTranslation();
  for (const a of root.listAnimations()) for (const c of a.listChannels()) if (c.getTargetPath() === 'translation' && /Hips/.test(c.getTargetNode().getName())) {
    const o = c.getSampler().getOutput(), v = o.getArray().slice(); for (let i = 0; i < v.length; i++) v[i] += novo[i % 3] - hips[i % 3]; o.setArray(v);
  }
  porDedos(root, Object.fromEntries(Object.entries(DEDOS).map(([n, l]) => {
    const s = n.startsWith('Left') ? 'Left' : 'Right', k = ['Index', 'Middle', 'Ring', 'Pinky'].findIndex((d) => n.endsWith(d));
    const pontos = (s === 'Left' ? l : juntasDe(n.slice(9))).map((p) => daMao(s, p).add(V(CX, 0, 0)));
    // cada dedo da garra dobra em volta do próprio nó: o eixo é de través para o rumo dele e para a palma
    if (s === 'Right') return [n, { pontos, fecha: k < 0 ? [14, 20, 14] : FECHA[s][k], eixo: k < 0 ? V(0.35, -0.8, 0.5).normalize() : pontos[2].clone().sub(pontos[0]).normalize().cross(V(0, -1, 0)).normalize() }];
    return [n, { pontos, fecha: k < 0 ? [12, 26, 24] : FECHA[s][k], eixo: k < 0 ? V(0.35, 0.8, -0.5).normalize() : V(0, 0, -1) }];
  })));
}

export function corpoSeptico({ J, CX, onde, troca }) {
  const { tris, estado, OITO, unico, loft, placa, rocha, malha } = criarKit({ J, CX, troca, COLUNA: [[fy(545), 'Hips'], [fy(500), 'Spine'], [fy(450), 'Spine1'], [fy(395), 'Spine2'], [9, 'Spine2']] });

  // da pose da folha para a pose T: inverso da mistura das matrizes dos ossos
  const matriz = (n) => {
    const s = /^(Left|Right)/.exec(n)?.[0], k = !s ? null : GIRO[n] ? n : /Hand/.test(n) ? s + 'Hand' : /Toe/.test(n) ? s + 'Foot' : null; if (!k) return new T.Matrix4().makeTranslation(0, -ERGUE, 0);
    const m = (p) => p.clone().add(V(CX, 0, 0)); return new T.Matrix4().makeTranslation(...m(S[k]).toArray()).multiply(new T.Matrix4().makeRotationFromQuaternion(GIRO[k])).multiply(new T.Matrix4().makeTranslation(...m(TP[k]).negate().toArray()));
  };
  const naFolha = criarPose(new Map(Object.entries(J).map(([n, i]) => [i, matriz(n)]))); estado.folha = naFolha.abre;

  // ---------- cores: cada zona dá a mistura [ácido, carne, tom, poros] do ponto, com d, y, p em pixels da folha ----------
  const pinta = (f, zona = 'principal') => { estado.zona = zona; estado.mix = (v) => { const x = (v.x - CX) * ESC; return f(Math.abs(x), CHAO - v.y * ESC, PERFIL - v.z * ESC, x).map((k) => T.MathUtils.clamp(k, 0, 1)); }; };
  const couro = (t = 0.5, a = 0, c = 0) => pinta(() => [a, c, t, 0]), carne = (t = 0.5, w = 0) => pinta(() => [0, 1, t, w], 'junta'), acido = (t = 0.5, a = 1) => pinta(() => [a, 0, t, 0]), sombra = (t = 0.1) => pinta(() => [0, 0.7, t, 0], 'sombra');
  const comP = (l, w) => l.map((k) => Object.assign(dq(k), { w: k[3] || w })), comX = (l, w) => l.map((k) => Object.assign(q(k), { w: k[3] || w }));
  const D = (rows) => rows.map((l) => l.map((k) => dq(k).toArray())), F = (rows) => rows.map((l) => l.map((k) => q(k).toArray()));
  /** Anel oitavado em volta de [d, y, p], com meia largura a e meia profundidade b. `f` = q quando a primeira coordenada é o x da frente. */
  const oct = (d, y, p, a, b, w, { c = 0.5, f = dq } = {}) => [OITO(c).map(([u, v]) => f([d + u * a, y, p - v * b])), w], octX = (x, y, p, a, b, w, c) => oct(x, y, p, a, b, w, { c, f: q });
  /** Gema: base de pontos cravada na pele e um bico. */
  const gema = (base, bico, w, { par = false, f = q, peca = 'cravos', fundo = 0.45 } = {}) => { const b = base.map(f), m = b.reduce((s, k) => s.add(k), V()).divideScalar(b.length), t = f(bico), n = t.clone().sub(m); rocha(peca, 'gema', [...b, t, m.clone().addScaledVector(n, -fundo)].map((k) => Object.assign(k, { w })), w, { par }); };
  /** Dedo ou tendão: tubo de seis lados por uma lista [x, y, p, raio de lado, raio de cima, pesos]. `cima` aponta para as costas do dedo. */
  const SEIS = [[1, -0.45], [0.95, 0.4], [0, 1], [-0.95, 0.4], [-1, -0.45], [0, -0.95]], QUATRO = [[0.92, 0.1], [0, 1], [-0.92, 0.1], [0, -1]];
  const tubo = (peca, tag, l, cima, { f = q, par = false, perfil = SEIS } = {}) => { const c = l.map((k) => f(k)); loft(peca, tag, l.map(([, , , ra, rb, w], i) => { const t = c[Math.min(i + 1, c.length - 1)].clone().sub(c[Math.max(i - 1, 0)]).normalize(), U = cima.clone().cross(t).normalize(), W = t.clone().cross(U); return [perfil.map(([a, b]) => c[i].clone().addScaledVector(U, a * ra / ESC).addScaledVector(W, b * rb / ESC)), w]; }), { par }); };

  // ---------- manchas e riscos desenhados na superfície ----------
  const emPx = (v) => { const x = (v.p.x - CX) * ESC; return [Math.abs(x), CHAO - v.p.y * ESC, PERFIL - v.p.z * ESC, x + MEIO]; }, riscos = [];
  /** Tom pela direção da face, como as facetas pintadas da folha: claro para cima e para a frente, escuro para baixo. */
  const facetas = (k, L = V(-0.25, 0.8, 0.5).normalize()) => (tris) => tris.map((t) => { const n = t[1].p.clone().sub(t[0].p).cross(t[2].p.clone().sub(t[0].p)).normalize(), x = k * n.dot(L); return t.map((v) => ({ ...v, mix: v.mix.map((m, i) => (i === 2 ? T.MathUtils.clamp(m + x, 0.12, 0.72) : m)) })); });
  /** Bloco entre anéis (px da folha) com manchas e riscos. `manchas`: [polígono, mistura ou função, traço do contorno]; `linhas`: [caminho, largura]. Devolve as faces, para apoiar cristais nelas. */
  const desenhado = (peca, tag, aneis, { par = true, manchas = [], linhas = [], k = 0 } = {}) => {
    const mapa = desenrolar(aneis.map(([l]) => l), !par); let pele;
    estado.corta = (tris) => { const s = recortar(tris, { mapa, px: emPx, ESC, manchas: manchas.map(([l, m, fio = 0]) => ({ g: mapa.poli(l), mix: typeof m === 'function' ? m : () => m, fio })), linhas: linhas.map(([pts, larg, cheia]) => ({ pts, larg, cheia })) }); riscos.push(...fitas(s.riscos, { abre: naFolha.abre, abreDir: naFolha.abreDir, par, CX, troca })); pele = s.tris; return k ? facetas(k)(s.tris) : s.tris; };
    loft(peca, tag, aneis.map(([l, w]) => [l.map(par ? dq : q), w]), { par }); estado.corta = null; return pele;
  };
  /** Cristal apoiado na pele: contorno e bico vistos em uma vista da folha (F, T: [x, y]; O: [p, y]); `alto` é o quanto ele sai da pele. */
  const cristalEm = (pele, vista, l, bico, alto, w) => {
    const D = { O: V(1, 0, 0), T: V(0, 0, 1), F: V(0, 0, -1) }[vista], raio = new T.Ray(), hit = V();
    const pousa = ([c, y], sai) => { const o = vista === 'O' ? q([MEIO, y, c]) : q([c, y, PERFIL]); o.x += CX; o.addScaledVector(D, -5 - o.dot(D)); raio.set(o, D); let m = null; for (const t of pele) if (raio.intersectTriangle(t[0].p, t[1].p, t[2].p, false, hit) && (!m || hit.distanceTo(o) < m.distanceTo(o))) m = hit.clone(); return m && m.addScaledVector(D, -sai / ESC).sub(V(CX, 0, 0)); };
    const volta = l.flatMap((c, i) => { const e = l[(i + 1) % l.length]; return [c, [(c[0] + e[0]) / 2, (c[1] + e[1]) / 2]]; }); // o meio de cada lado também apoia: a base não afunda na curva
    const base = volta.flatMap((c) => [pousa(c, 2.2), pousa(c, -4)]).filter(Boolean), topo = pousa(bico, alto); if (!topo || base.length < 3) throw new Error('cristal fora da pele: ' + bico);
    pinta(() => [0, 0, 0.5, 0]); estado.corta = facetas(0.17); rocha('cravos', 'gema', [...base, topo], w, unico); estado.corta = null;
  };

  // ---------- tronco: carne por baixo, músculos por cima ----------
  const pescoco = (p) => { const k = sm(p.y, fy(322), fy(258)); return new Map([[J.Spine2, Math.max(0, 1 - 2 * k)], [J.Neck, 1 - Math.abs(2 * k - 1)], [J.Head, Math.max(0, 2 * k - 1)]].filter(([, x]) => x > 0.001)); };
  pinta((d, y, p) => [0, T.MathUtils.lerp(0.35, 1, Math.max(sm(y, 356, 336) * sm(p, 1290, 1262), 0)), 0.38, 0]);
  const coluna = (p) => { const n = [['Hips', 545], ['Spine', 500], ['Spine1', 450], ['Spine2', 395], ['Spine2', -999]], y = CHAO - p.y * ESC; let i = 0; while (i < 4 && y < n[i][1]) i++; if (!i) return new Map([[J.Hips, 1]]); const [a, ya] = n[i - 1], [b, yb] = n[i]; if (a === b) return new Map([[J[a], 1]]); const k = (ya - y) / (ya - yb); return new Map([[J[a], 1 - k], [J[b], k]].filter(([, x]) => x > 0.001)); };
  const TRONCO = [[600, 40, 1238, 1322], [580, 58, 1234, 1336], [550, 65, 1227, 1342], [510, 64, 1229, 1340], [475, 65, 1229, 1340], [445, 80, 1224, 1344], [408, 92, 1216, 1352], [368, 98, 1222, 1354], [336, 94, 1230, 1348], [312, 80, 1246, 1338], [288, 52, 1262, 1326], [268, 30, 1272, 1304]];
  loft('tronco', 'tronco', TRONCO.map(([y, a, f, t]) => [[[1, -0.5], [1, 0.3], [0.45, 0.97], [0, 1], [-0.45, 0.97], [-1, 0.3], [-1, -0.5], [-0.5, -1], [0, -0.94], [0.5, -1]].map(([u, v]) => dq([u * a, y, (f + t) / 2 - v * (t - f) / 2])), coluna]), unico);
  carne(0.42); loft('tronco', 'pescoco', [oct(0, 344, 1264, 54, 40, pescoco), oct(0, 322, 1258, 48, 36, pescoco), oct(0, 300, 1252, 41, 30, pescoco), oct(0, 275, 1243, 34, 25, pescoco), oct(0, 252, 1238, 29, 22, pescoco)], unico);
  // tendões do pescoço
  const CIMA = V(0.5, 0, 0.86);
  pinta((d, y) => [0, 0.35, 0.5 - 0.1 * sm(y, 300, 345), 0]); tubo('tronco', 'pescoco', [[33, 266, 1235, 6, 5, pescoco], [31, 290, 1230, 7, 7, pescoco], [21, 318, 1226, 7, 7, pescoco], [9, 346, 1221, 6, 6, pescoco]], CIMA, { f: dq, par: true });
  carne(0.58); tubo('tronco', 'pescoco', [[39, 266, 1250, 7, 6, pescoco], [41, 290, 1246, 9, 8, pescoco], [35, 318, 1238, 10, 8, pescoco], [25, 342, 1228, 9, 6, pescoco]], CIMA, { f: dq, par: true });
  carne(0.5); tubo('tronco', 'pescoco', [[46, 276, 1262, 8, 7, pescoco], [55, 298, 1256, 11, 9, pescoco], [58, 320, 1250, 10, 8, 'Spine2'], [52, 338, 1238, 8, 6, 'Spine2']], CIMA, { f: dq, par: true });

  // trapézio
  const ALTO = 'Spine2:.75 Shoulder:.25';
  pinta((d, y) => [0.2 * sm(d, 60, 80), 0.2 * sm(y, 285, 315), 0.43, 0]);
  loft('tronco', 'trapezio', [
    [[[37, 263, 1258], [40, 284, 1250], [42, 296, 1262], [40, 290, 1318], [37, 262, 1320], [36, 250, 1296]].map(dq), 'Spine2:.7 Neck:.3'],
    [[[60, 274, 1256], [62, 304, 1245], [64, 318, 1262], [64, 312, 1330], [60, 280, 1334], [58, 262, 1300]].map(dq), ALTO],
    [[[90, 293, 1264], [92, 308, 1256], [92, 318, 1272], [92, 314, 1326], [92, 296, 1326], [91, 288, 1300]].map(dq), 'Spine2:.55 Shoulder:.45'],
  ]);
  /** Músculo traçado face a face, com a cor de cada faceta como na folha. */
  const musculo = (tag, pts, faces, w, op) => malha('tronco', tag, Object.fromEntries(Object.entries(pts).map(([n, k]) => [n, dq(k)])), faces, w, op);
  // clavícula: faixa ácida do ombro ao esterno
  pinta((d) => [0.95, 0, 0.5, 0]);
  musculo('clavicula', {
    a: [0, 353, 1213], b: [13, 342, 1215], c: [45, 333, 1222], d: [70, 324, 1240], e: [90, 314, 1262], f: [0, 360, 1206], g: [17, 349, 1208], h: [46, 341, 1215], i: [73, 334, 1233], j: [88, 326, 1256], k: [0, 366, 1210], l: [18, 354, 1212], m: [47, 347, 1217], n: [73, 341, 1236], o: [87, 333, 1258],
  }, ['a b g f @1 +.1', 'b c h g @.85 +.08', 'c d i h @.4 +.06', 'd e j i @.1 +.03', 'f g l k @.9', 'g h m l @.7 -.03', 'h i n m @.3 -.04', 'i j o n @.05 -.05'], ALTO, { funda: -0.05 });
  // ombro por baixo do deltoide
  couro(0.36, 0, 0.45); loft('tronco', 'tronco', [oct(82, 350, 1290, 14, 42, 'Spine2'), oct(100, 350, 1292, 14, 40, 'Spine2:.5 Shoulder:.5'), oct(122, 350, 1294, 14, 36, 'Shoulder:.4 Arm:.6')].map(([, w], i) => [OITO(0.5).map(([u, v]) => dq([[82, 100, 122][i], 352 - u * [36, 38, 32][i], 1291 - v * [44, 42, 36][i]])), w]));

  // peitoral: ácido no meio, rasgado em pontas para o couro de fora
  const peito = (p) => { const k = T.MathUtils.clamp((Math.abs(p.x - CX) - 0.22) / 0.12, 0, 1) * 0.3; return k ? new Map([[J.Spine2, 1 - k], [J.LeftShoulder, k]]) : new Map([[J.Spine2, 1]]); };
  pinta(() => [0.5, 0, 0.5, 0]);
  musculo('peito', {
    a: [5, 358, 1209], b: [5, 371, 1203], c: [5, 400, 1203], d: [14, 409, 1207], e: [32, 345, 1212], f: [58, 349, 1218], g: [77, 366, 1228], h: [98, 376, 1254], i: [80, 400, 1242], j: [58, 414, 1220], k: [45, 418, 1214], l: [30, 415, 1207],
    m: [25, 360, 1200], n: [52, 361, 1206], o: [49, 377, 1199], q: [68, 373, 1215], r: [27, 380, 1195], s: [62, 384, 1208], t: [22, 398, 1196], u: [44, 399, 1201], v: [67, 399, 1222], w: [82, 383, 1238], x: [37, 391, 1196],
  }, ['a e m @1 +.1', 'e f n m @.9 +.05', 'a m b @1 +.02', 'f g n @.45 +.03', 'n g q @.12', 'n q o @.75 -.1', 'm n o r @1 +.08', 'b m r @1 +.03', 'b r t c @1', 'r o x t @1 -.02', 'o q s @.7 +.04', 'o s x @.95 +.02', 'x s u @.85 -.04', 'x u t @.95 -.05', 'g h w q @.05 +.05', 'q w s @.2 +.02', 's w v @.1 -.02', 'h i v w @0 -.04', 's v u @.35 -.03', 'c t d @.85 -.06', 't l d @.75 -.1', 't u k l @.55 -.1', 'u v j k @.15 -.1', 'v i j @0 -.12'], peito, { funda: -0.12 });
  // peitoral de cima, junto do ombro: carne e couro
  pinta(() => [0, 0.75, 0.55, 0]); placa('tronco', 'peito', D([[[50, 341, 1220], [70, 336, 1238], [84, 332, 1258]], [[56, 352, 1221], [78, 354, 1240], [95, 370, 1262]]]), { w: peito, esp: 0.06, bisel: 0.006 });
  // esterno: filete que abre num losango sobre a boca do estômago
  acido(0.56); placa('tronco', 'esterno', D([[[0, 354, 1206], [5, 360, 1209]], [[0, 398, 1202], [5, 398, 1206]], [[0, 411, 1198], [15, 410, 1206]], [[0, 429, 1204], [3, 426, 1206]]]), { meio: true, esp: 0.05, bisel: 0.003 });
  // costelas: leque ácido com as pontas entrando no flanco
  pinta(() => [0.9, 0, 0.5, 0]);
  musculo('costela', {
    a: [7, 426, 1207], b: [16, 415, 1206], c: [38, 421, 1212], d: [58, 424, 1225], e: [13, 433, 1209], f: [27, 429, 1206], g: [41, 433, 1212], h: [52, 445, 1224], i: [40, 441, 1217], j: [27, 439, 1211], k: [74, 430, 1245], l: [62, 436, 1229], m: [66, 446, 1234], n: [46, 452, 1223], o: [56, 456, 1230],
  }, ['a b f e @1 +.05', 'b c g f @1 +.08', 'c d l g @.85 +.06', 'e f j @.9 -.06', 'f g i j @.8 -.08', 'g l h i @.95 -.02', 'd k l @.4 +.02', 'l k m @.35 -.02', 'l m h @.75 +.03', 'h m o n @.6 -.02', 'i h n @.7 -.09'], coluna, { funda: -0.07 });
  // dorsais vistos de frente e flancos
  couro(0.4); placa('tronco', 'flanco', D([[[60, 420, 1234], [84, 398, 1256], [97, 388, 1290], [96, 386, 1322]], [[70, 432, 1240], [92, 424, 1260], [99, 420, 1292], [97, 418, 1326]], [[62, 452, 1238], [82, 450, 1258], [87, 448, 1292], [86, 446, 1326]], [[54, 470, 1240], [66, 470, 1258], [69, 470, 1292], [68, 468, 1320]]]), { esp: 0.07, bisel: 0.009 });
  pinta((d, y, p) => [0, 0.65 - 0.55 * sm(d, 46, 62) * sm(p, 1320, 1290), 0.44, 0]); placa('tronco', 'flanco', D([[[42, 474, 1230], [60, 472, 1244], [68, 474, 1284], [66, 474, 1322]], [[42, 498, 1232], [58, 502, 1246], [67, 504, 1284], [65, 504, 1322]], [[44, 520, 1232], [58, 528, 1246], [67, 530, 1284], [65, 530, 1322]]]), { esp: 0.05, bisel: 0.007 });
  // abdômen: gomos em leque, claros por cima e fechando para os lados
  const gomo = (pts, faces) => { pinta(() => [0.9, 0, 0.5, 0]); musculo('gomo', pts, faces, coluna, { funda: -0.06 }); };
  gomo({ a: [2, 436, 1211], b: [16, 433, 1211], c: [31, 440, 1217], d: [43, 453, 1229], e: [3, 443, 1207], f: [17, 443, 1206], g: [32, 451, 1212], h: [47, 463, 1233], i: [3, 461, 1209], j: [20, 463, 1210], k: [35, 465, 1217], l: [38, 469, 1229], m: [2, 467, 1218], n: [18, 469, 1219] },
    ['a b f e @.95 +.06', 'b c g f @.85 +.04', 'c d g @.6 +.02', 'd h g @.35 -.02', 'e f j i @.95 -.03', 'f g k j @.85 -.05', 'g h k @.5 -.05', 'h l k @.3 -.08', 'i j n m @.8 -.12', 'j k l n @.6 -.13']);
  gomo({ a: [2, 470, 1220], b: [17, 471, 1219], c: [39, 470, 1231], d: [9, 476, 1213], e: [31, 477, 1218], f: [42, 482, 1234], g: [8, 488, 1213], h: [29, 488, 1218], i: [38, 493, 1231], j: [3, 499, 1224], k: [18, 499, 1223], l: [33, 497, 1229] },
    ['a b d @1 +.12', 'b c e d @1 +.1', 'c f e @.55 +.02', 'd e h g @1 +.01', 'e f i h @.55 -.05', 'a d g j @.9 -.02', 'g h l k @.85 -.1', 'g k j @.9 -.09', 'h i l @.5 -.12']);
  gomo({ a: [2, 502, 1223], b: [18, 501, 1222], c: [37, 499, 1231], d: [8, 507, 1215], e: [28, 507, 1219], f: [36, 517, 1232], g: [7, 526, 1215], h: [21, 527, 1218], i: [2, 536, 1221], j: [18, 540, 1223], k: [31, 530, 1230] },
    ['a b d @1 +.1', 'b c e d @.95 +.07', 'c f e @.5', 'd e h g @1', 'e f k h @.55 -.06', 'a d g i @.9 -.02', 'g h j i @.9 -.08', 'h k j @.6 -.1']);

  // ---------- costas curvadas: carapaça de placas grandes ----------
  const costas = (rows, op) => placa('tronco', 'carapaca', D(rows), { esp: 0.09, bisel: 0.012, ...op });
  pinta((d, y) => [0.3 * sm(y, 300, 262), 0, 0.52, 0]);
  costas([[[3, 246, 1268], [22, 250, 1264], [40, 262, 1276]], [[3, 251, 1300], [26, 256, 1302], [52, 268, 1306]], [[3, 262, 1334], [30, 272, 1336], [62, 283, 1328]], [[3, 284, 1358], [30, 286, 1356], [84, 300, 1330]], [[3, 296, 1362], [28, 294, 1360], [86, 320, 1332]]], { esp: 0.12 });
  // escápulas e dorsais
  pinta((d, y) => [0, 0.85, 0.5, 0]); costas([[[60, 332, 1354], [82, 326, 1346], [98, 345, 1336]], [[56, 352, 1360], [84, 356, 1356], [105, 368, 1336]], [[52, 380, 1356], [72, 392, 1352], [94, 386, 1338]]], { esp: 0.07 });
  pinta((d, y) => [0.55 * sm(y, 412, 394) * sm(d, 95, 60), 0, 0.46, 0]); costas([[[48, 392, 1358], [64, 398, 1352], [94, 406, 1334]], [[34, 412, 1358], [62, 420, 1354], [101, 424, 1330]], [[24, 436, 1352], [58, 446, 1346], [88, 442, 1328]], [[42, 460, 1344], [58, 466, 1341], [70, 467, 1328]]], { esp: 0.07 });
  pinta((d) => [0.1, 0.05, 0.46, 0]); costas([[[4, 440, 1350], [22, 437, 1351], [40, 459, 1345]], [[4, 474, 1346], [24, 474, 1346], [36, 474, 1343]], [[4, 520, 1346], [24, 520, 1346], [34, 514, 1343]]], { esp: 0.05 });
  // placas de lado, em pirâmide baixa
  const escama = (l, bico, t = 0.5, a = 0.2, w = 'Spine2') => { pinta((d, y, p) => [a, 0, t, 0]); gema(l, bico, w, { par: true, f: dq, peca: 'tronco', fundo: 1.6 }); };
  escama([[35, 285, 1352], [21, 292, 1358], [33, 318, 1366], [54, 330, 1360], [84, 324, 1338], [62, 293, 1342]], [57, 298, 1366], 0.52, 0.3);
  escama([[73, 330, 1350], [40, 324, 1364], [21, 338, 1370], [28, 368, 1371], [45, 377, 1364], [73, 351, 1350]], [49, 358, 1380], 0.52, 0.22);
  escama([[49, 379, 1360], [32, 370, 1368], [19, 380, 1370], [23, 407, 1364], [34, 414, 1358], [48, 397, 1354]], [32, 380, 1376], 0.5, 0.3);
  // coluna: pipas ácidas em cima, vértebras em escama embaixo
  const pipa = (t, l, y0, yb, y1, p0, pb, p1, a, w = coluna, q = 16) => { pinta((d) => [a - (a > 0.9 ? 0.1 : 0.55) * sm(d, 3, 14), 0, t, 0]); rocha('tronco', 'coluna', [[0, y0, p0], [l, yb, pb - q], [-l, yb, pb - q], [0, y1, p1], [0, yb, pb], [0, y0 + 4, p0 - 30], [l * 0.7, yb, pb - 44], [-l * 0.7, yb, pb - 44], [0, y1 - 6, p1 - 26]].map((k) => Object.assign(dq(k), { w })), 'Spine2', unico); };
  pipa(0.5, 22, 238, 256, 264, 1288, 1302, 1306, 1, 'Spine2:.6 Neck:.4'); pipa(0.5, 28, 252, 280, 293, 1318, 1374, 1362, 1, 'Spine2'); pipa(0.5, 30, 289, 320, 344, 1356, 1398, 1374, 1, 'Spine2'); pipa(0.48, 30, 340, 368, 391, 1370, 1390, 1392, 0.95, 'Spine2');
  for (const [l, y, y1, p, a] of [[27, 407, 427, 1374, 0.95], [25, 436, 456, 1366, 0.9], [22, 466, 483, 1361, 0.85], [21, 491, 504, 1358, 0.85], [20, 511, 523, 1357, 0.85]]) pipa(0.46, l, y - (y1 - y) - 9, y, y1, p - 9, p - 1, p + 3, a, coluna, p > 1370 ? 14 : 8);

  // ---------- cabeça: caveira com máscara ácida ----------
  const mascara = (d, y, p) => (1 - sm(p, 1196, 1222)) * (1 - 0.85 * sm(d, 18, 34));
  pinta((d, y, p) => [mascara(d, y, p), 0.55 * sm(p, 1190, 1200) * sm(p, 1222, 1212) * sm(y, 238, 226), 0.5 - 0.06 * sm(p, 1215, 1240), 0]);
  const cab = (y, l, f, t, k = 0.6) => [[[l, 0.45], [l, -0.3], [l * k, -0.92], [0, -1.02], [-l * k, -0.92], [-l, -0.3], [-l, 0.45], [-l * 0.55, 1], [0, 1.02], [l * 0.55, 1]].map(([u, v]) => dq([u, y, (f + t) / 2 + v * (t - f) / 2])), 'Head'];
  loft('cabeca', 'cranio', [cab(205, 9, 1209, 1233), cab(210, 20, 1197, 1244), cab(219, 29, 1186, 1253), cab(232, 34, 1177, 1259), cab(245, 35.5, 1174, 1258), cab(256, 35, 1176, 1242), cab(264, 31, 1183, 1226)], unico);
  // têmpora: faixa de carne e o recuo escuro embaixo dela
  pinta((d, y) => [0.1, 0.75 * sm(y, 240, 226), 0.56 - 0.14 * sm(y, 230, 244), 0]); placa('cabeca', 'tempora', D([[[31, 226, 1197], [32, 218, 1222], [32, 224, 1243]], [[36, 240, 1196], [37, 230, 1222], [36.5, 236, 1250]], [[37, 252, 1202], [38, 250, 1224], [37, 250, 1248]]]), { w: 'Head', esp: 0.03, bisel: 0.003, eixo: pz(1220) });
  // boca e vão da bochecha, escuros
  sombra(0.08); loft('cabeca', 'boca', [cab(262, 27, 1184, 1222), cab(284, 25, 1180, 1218), cab(300, 18, 1186, 1210), cab(306, 9, 1190, 1204)], unico);
  pinta(() => [0.3, 0.2, 0.09, 0], 'sombra'); placa('cabeca', 'orbita', D([[[6, 257, 1169], [16, 252, 1172], [30, 246, 1184]], [[8, 263, 1170], [19, 266, 1174], [31, 262, 1187]]]), { w: 'Head', esp: 0.02, bisel: 0.002 });
  // sobrancelha em V, nariz e maçãs do rosto
  pinta((d) => [1 - 0.55 * sm(d, 20, 34), 0, 0.52, 0]);
  placa('cabeca', 'testa', D([[[0, 206, 1197], [8, 206, 1196], [17, 211, 1191]], [[0, 222, 1178], [14, 223, 1179], [25, 228, 1184]], [[0, 239, 1168], [15, 238, 1169], [31, 240, 1181]], [[0, 253, 1165], [13, 246, 1166], [32, 243, 1184]], [[0, 260, 1165], [8, 258, 1166], [32, 247, 1186]]]), { meio: true, w: 'Head', esp: 0.05, bisel: 0.004 });
  acido(0.5); placa('cabeca', 'nariz', D([[[0, 257, 1165], [4, 258, 1167]], [[0, 264, 1168], [6, 265, 1170]], [[0, 274, 1166], [7, 275, 1168]], [[0, 285, 1171], [10, 286, 1172]]]), { meio: true, w: 'Head', esp: 0.05, bisel: 0.003 });
  pinta((d) => [1 - 0.7 * sm(d, 20, 38), 0, 0.5, 0]); placa('cabeca', 'maca', D([[[8, 264, 1170], [21, 267, 1174], [40, 256, 1196]], [[9, 275, 1169], [22, 273, 1176], [36, 266, 1198]], [[10, 286, 1172], [17, 286, 1176], [27, 274, 1186]]]), { w: 'Head', esp: 0.04, bisel: 0.004 });
  sombra(0.2); placa('cabeca', 'narina', D([[[8, 267, 1168], [11, 266, 1169]], [[3.5, 277, 1165], [5.5, 278, 1166]]]), { w: 'Head', esp: 0.012, bisel: 0.001 });
  // queixo e lados da mandíbula
  const queixo = (d) => [1 - 0.75 * sm(d, 14, 28), 0, 0.5, 0];
  pinta(queixo); rocha('cabeca', 'queixo', [[13, 298, 1181], [-13, 298, 1181], [0, 300, 1178], [12, 316, 1183], [-12, 316, 1183], [0, 312, 1178], [18, 300, 1190], [-18, 300, 1190], [16, 313, 1194], [-16, 313, 1194], [0, 319, 1190], [0, 300, 1196]].map(dq), 'Head', unico);
  placa('cabeca', 'mandibula', D([[[13, 299, 1181], [24, 291, 1194], [33, 270, 1216]], [[15, 309, 1182], [27, 300, 1196], [33, 281, 1221]], [[14, 316, 1188], [25, 305, 1202], [31, 292, 1222]]]), { w: 'Head', esp: 0.035, bisel: 0.004 });
  // dentes
  const dente = (d, y0, y1, p, r, t = 0.86) => { pinta(() => [0.8, 0, t, 0]); const s = Math.sign(y1 - y0); rocha('cabeca', 'dente', [[d - r, y0, p + 1], [d + r, y0, p + 1.5], [d, y0, p - 2.5], [d, y0, p + 4], [d, y0 + s * (Math.abs(y1 - y0)), p + 0.5]].map(dq), 'Head'); };
  dente(3.2, 283, 292, 1171, 3); dente(9.4, 284, 294, 1173, 3); dente(15.4, 284, 295, 1177, 2.9); dente(20.5, 282, 293, 1182, 2.4);
  dente(7, 302, 295, 1179, 2.6, 0.8); dente(14.5, 302, 289, 1182, 3.4, 0.8);

  // ---------- ombros ----------
  pinta((d, y, p) => [0.18 * sm(y, 340, 312) + 0.12 * sm(p, 1300, 1330), 0.28 * sm(y, 372, 398), 0.5, 0]);
  rocha('braco', 'ombro', comP([
    [96, 305, 1276], [114, 302, 1300], [97, 304, 1308], [126, 308, 1322], [128, 309, 1272], [104, 312, 1326],
    [82, 326, 1264], [81, 336, 1292], [87, 330, 1328], [143, 328, 1284], [141, 330, 1324], [120, 320, 1253], [94, 322, 1257],
    [154, 351, 1284], [152, 352, 1318], [131, 344, 1248], [100, 350, 1249], [83, 350, 1284], [90, 352, 1336], [124, 350, 1345], [146, 344, 1334],
    [84, 322, 1246], [86, 342, 1236], [94, 362, 1238], [108, 382, 1248], [120, 356, 1240],
    [156, 370, 1290], [152, 372, 1314], [134, 372, 1254], [104, 374, 1256], [94, 374, 1300], [100, 370, 1330], [130, 370, 1338],
    [151, 390, 1284], [148, 403, 1296], [130, 390, 1270], [124, 392, 1308], [110, 384, 1290],
  ], 'Arm:.85 Shoulder:.15'), 'Arm:.85 Shoulder:.15');

  // ---------- braço esquerdo ----------
  carne(0.5); loft('bracoE', 'braco', [octX(430, 385, 1302, 22, 28, 'Arm'), octX(436, 420, 1305, 25, 30, 'Arm'), octX(444, 446, 1309, 24, 29, 'Arm:.9 ForeArm:.1'), octX(458, 470, 1315, 26, 27, 'Arm:.5 ForeArm:.5'), octX(464, 492, 1311, 27, 28, 'ForeArm')], unico);
  pinta((d, y) => [0.3 * sm(y, 420, 392), 0.35 * sm(y, 440, 462), 0.52, 0]);
  rocha('bracoE', 'biceps', comX([[405, 392, 1285], [420, 386, 1271], [442, 390, 1266], [452, 400, 1284], [406, 418, 1285], [421, 420, 1265], [446, 420, 1264], [457, 425, 1284], [417, 444, 1286], [430, 446, 1271], [451, 448, 1271], [457, 452, 1288], [433, 463, 1287], [449, 465, 1287], [425, 400, 1306], [436, 440, 1306], [464, 392, 1297], [468, 416, 1284], [470, 436, 1286], [463, 458, 1292]], 'Arm'), 'Arm', unico);
  pinta((d, y) => [0.45 * sm(y, 410, 385), 0.2 * sm(y, 415, 432), 0.5, 0]);
  rocha('bracoE', 'triceps', comX([[410, 385, 1318], [426, 378, 1336], [448, 384, 1343], [461, 396, 1324], [407, 410, 1322], [424, 407, 1347], [456, 409, 1347], [469, 412, 1322], [418, 432, 1326], [436, 440, 1341], [460, 430, 1340], [470, 432, 1320], [440, 400, 1306], [448, 432, 1306], [466, 390, 1301], [472, 414, 1310], [471, 436, 1310], [465, 450, 1318]], 'Arm'), 'Arm', unico);
  pinta(() => [0.35, 0.5, 0.62, 0]); placa('bracoE', 'tendao', F([[[439, 420, 1346], [456, 418, 1344]], [[448, 446, 1343], [464, 444, 1340]], [[455, 460, 1342], [470, 456, 1338]]]), { par: false, centro: (445 - MEIO) / ESC, eixo: pz(1305), w: 'Arm:.8 ForeArm:.2', esp: 0.05, bisel: 0.006 });
  pinta((d, y) => [1 - 0.75 * sm(y, 468, 482), 0, 0.5, 0]);
  rocha('bracoE', 'cotovelo', comX([[466, 450, 1338, 'Arm:.55 ForeArm:.45'], [456, 455, 1337, 'Arm:.55 ForeArm:.45'], [483, 468, 1337], [480, 474, 1346], [459, 476, 1350], [457, 484, 1338], [482, 508, 1326], [485, 490, 1330], [470, 498, 1338], [466, 470, 1318], [476, 490, 1314]], 'ForeArm:.8 Arm:.2'), 'ForeArm', unico);
  pinta((d, y) => [0, 0.55 * sm(y, 480, 446), 0.5, 0]);
  rocha('bracoE', 'supinador', comX([[455, 440, 1286, 'Arm'], [468, 442, 1292, 'Arm'], [462, 446, 1304, 'Arm'], [447, 462, 1284, 'Arm:.4 ForeArm:.6'], [479, 466, 1294, 'Arm:.4 ForeArm:.6'], [482, 470, 1310, 'Arm:.4 ForeArm:.6'], [462, 468, 1276, 'Arm:.4 ForeArm:.6'], [450, 498, 1280], [464, 502, 1266], [484, 500, 1276], [474, 528, 1266], [486, 520, 1288], [456, 480, 1310]], 'ForeArm'), 'ForeArm', unico);
  // antebraço: o ácido toma conta em direção à mão
  const DES = (y) => sm(y, 486, 572);
  pinta((d, y, p, x) => [DES(y) * (0.92 + 0.2 * sm(p, 1300, 1262)), 0.2 * sm(y, 486, 470), 0.5, 0]);
  loft('antebracoE', 'antebraco', [octX(468, 470, 1310, 24, 30, 'ForeArm:.75 Arm:.25'), octX(476, 492, 1303, 27, 34, 'ForeArm'), octX(479, 515, 1297, 26, 33, 'ForeArm'), octX(483, 540, 1289, 23, 28, 'ForeArm'), octX(488, 562, 1277, 19, 25, 'ForeArm'), octX(491, 580, 1267, 20, 23, 'ForeArm'), octX(491, 590, 1262, 19, 21, 'ForeArm:.6 LeftHand:.4'), octX(491, 598, 1257, 17, 19, 'LeftHand')], unico);
  pinta((d, y) => [0.75 * DES(y + 6) + 0.1, 0.12, 0.42, 0]); loft('antebracoE', 'antebraco', [octX(447, 478, 1311, 11, 22, 'ForeArm:.85 Arm:.15'), octX(449, 498, 1305, 13, 28, 'ForeArm'), octX(454, 520, 1299, 13, 26, 'ForeArm'), octX(464, 540, 1290, 11, 19, 'ForeArm'), octX(471, 562, 1278, 7, 12, 'ForeArm')], unico);

  // mão esquerda
  const LM = 'LeftHand';
  pinta((d, y) => [0.95, 0, 0.5 - 0.05 * sm(y, 620, 645), 0]);
  loft('maoE', 'mao', [
    [[[474, 588, 1250], [476, 588, 1273], [490, 589, 1281], [506, 589, 1277], [511, 588, 1262], [508, 587, 1247], [494, 588, 1241], [481, 588, 1242]].map(q), 'LeftHand:.7 LeftForeArm:.3'],
    [[[476, 606, 1238], [478, 606, 1272], [492, 607, 1280], [506, 608, 1277], [511, 607, 1256], [509, 606, 1232], [500, 606, 1223], [486, 606, 1225]].map(q), LM],
    [[[484, 630, 1224], [484, 630, 1266], [496, 632, 1274], [508, 634, 1271], [515, 636, 1246], [511, 634, 1221], [504, 632, 1213], [493, 630, 1215]].map(q), LM],
    [[[490, 645, 1220], [489, 646, 1264], [498, 648, 1271], [506, 648, 1267], [510, 648, 1246], [507, 646, 1222], [502, 645, 1214], [495, 644, 1215]].map(q), LM],
  ], unico);
  const FORA = V(0.95, 0, 0.2);
  for (const n of ['Index', 'Middle', 'Ring', 'Pinky', 'Thumb']) {
    const l = DEDOS['LeftHand' + n], b = (i) => 'LeftHand' + n + i, r = { Pinky: 0.84, Thumb: 1 }[n] || 0.95, P = n === 'Thumb', c = P ? V(-0.3, 0.2, 0.93) : FORA, m = (i, j, t) => l[i].map((x, k) => x + (l[j][k] - x) * t), e = l[2], E = m(2, 3, 0.18);
    acido(0.5, 0.85);
    tubo('maoE', 'dedo', [[...m(0, 1, P ? -0.35 : -0.25), 8 * r, 9 * r, P ? LM : 'LeftHand:.8 ' + b(1) + ':.2'], [...m(0, 1, 0.12), 8.4 * r, 9.4 * r, `LeftHand:.4 ${b(1)}:.6`], [...m(0, 1, 0.55), 7 * r, 7.4 * r, b(1)], [...m(0, 1, 0.92), 7.8 * r, 8.4 * r, `${b(1)}:.6 ${b(2)}:.4`], [...m(1, 2, 0.35), 6.8 * r, 7.2 * r, b(2)], [...e, 7 * r, 7.4 * r, `${b(2)}:.5 ${b(3)}:.5`], [...E, 5.5 * r, 5.8 * r, b(3)]], c);
    acido(0.4, 0.8); tubo('maoE', 'unha', [[...m(2, 3, -0.02), 6.4 * r, 7 * r, b(3)], [...m(2, 3, 0.4), 4.6 * r, 5.2 * r, b(3)], [...l[3], 0.4, 0.4, b(3)]], c, { perfil: QUATRO });
  }

  // ---------- braço direito mutado: carne porosa, faixa de couro e cristais ----------
  const PORO = 1, mutada = (t) => pinta(() => [0, 1, t, PORO], 'junta'), RF = 'RightForeArm';
  mutada(0.52); loft('bracoD', 'braco', [octX(176, 384, 1301, 22, 28, 'RightArm'), octX(168, 418, 1304, 28, 32, 'RightArm'), octX(155, 446, 1309, 29, 31, 'RightArm:.9 RightForeArm:.1'), octX(143, 470, 1311, 30, 31, 'RightArm:.5 RightForeArm:.5'), octX(137, 492, 1302, 32, 33, RF)], unico);
  pinta((d, y) => [0.3 * sm(y, 420, 392), 0.45 * sm(y, 436, 462), 0.52, 0]);
  rocha('bracoD', 'biceps', comX([[205, 392, 1285], [190, 386, 1270], [168, 390, 1264], [152, 400, 1284], [205, 418, 1285], [189, 420, 1263], [163, 420, 1262], [147, 425, 1284], [194, 445, 1286], [178, 447, 1270], [157, 449, 1270], [151, 455, 1288], [177, 463, 1287], [160, 468, 1287], [185, 400, 1306], [175, 440, 1306], [143, 392, 1297], [134, 416, 1284], [133, 436, 1286], [138, 456, 1292]], 'RightArm'), 'RightArm', unico);
  pinta((d, y) => [0.4 * sm(y, 410, 385), 0.25 * sm(y, 415, 432), 0.5, 0]);
  rocha('bracoD', 'triceps', comX([[200, 385, 1318], [184, 378, 1337], [160, 384, 1345], [146, 396, 1324], [203, 410, 1322], [186, 407, 1348], [152, 409, 1349], [131, 412, 1324], [192, 432, 1326], [174, 440, 1342], [148, 430, 1342], [130, 432, 1322], [170, 400, 1306], [162, 432, 1306], [141, 390, 1301], [131, 414, 1310], [128, 434, 1310], [130, 446, 1318]], 'RightArm'), 'RightArm', unico);
  pinta(() => [0.3, 0.6, 0.6, 0.6]); placa('bracoD', 'tendao', F([[[171, 420, 1347], [153, 418, 1346]], [[162, 446, 1345], [144, 444, 1342]], [[150, 460, 1344], [136, 456, 1340]]]), { par: false, centro: (165 - MEIO) / ESC, eixo: pz(1305), w: 'RightArm:.8 RightForeArm:.2', esp: 0.05, bisel: 0.006 });
  pinta((d, y) => [1 - 0.7 * sm(y, 468, 484), 0, 0.5, 0]);
  rocha('bracoD', 'cotovelo', comX([[133, 451, 1340, 'RightArm:.55 RightForeArm:.45'], [144, 453, 1340, 'RightArm:.55 RightForeArm:.45'], [117, 469, 1338], [120, 476, 1348], [136, 478, 1353], [146, 472, 1342], [119, 490, 1332], [125, 512, 1326], [144, 487, 1334], [130, 498, 1340], [134, 470, 1316], [128, 492, 1312]], 'RightForeArm:.8 RightArm:.2'), RF, unico);
  pinta((d, y) => [0, 0.95 - 0.5 * sm(y, 456, 490), 0.52, 0.8]);
  rocha('bracoD', 'supinador', comX([[154, 440, 1286, 'RightArm'], [140, 442, 1290, 'RightArm'], [146, 446, 1304, 'RightArm'], [160, 464, 1282, 'RightArm:.4 RightForeArm:.6'], [122, 462, 1292, 'RightArm:.4 RightForeArm:.6'], [118, 468, 1310, 'RightArm:.4 RightForeArm:.6'], [142, 468, 1272, 'RightArm:.4 RightForeArm:.6'], [152, 498, 1266], [136, 500, 1256], [116, 496, 1266], [130, 520, 1254], [150, 480, 1310]], RF), RF, unico);
  // antebraço: uma peça só de carne, com o couro recortado por cima nas mesmas formas da folha
  const DEZ = [[0.05, -1, 0], [-0.6, -0.86, 5], [-1, -0.32, -4], [-0.98, 0.36, 4], [-0.55, 0.92, -5], [0.12, 1, 4], [0.66, 0.8, -5], [1, 0.25, 4], [0.95, -0.36, -3], [0.55, -0.88, 5]]; // a terceira medida desencontra as alturas: facetas em diagonal
  const ANTE = [[458, 112, 166, 1290, 1330, 0, 'RightForeArm:.7 RightArm:.3'], [480, 92, 169, 1270, 1330, 1, RF], [503, 80, 171, 1256, 1324, -1, RF], [527, 75, 170, 1249, 1320, 1, RF], [552, 72, 151, 1238, 1312, -1, RF], [574, 70, 141, 1219, 1300, 0.6, RF], [587, 68, 139, 1204, 1293, 0, 'RightForeArm:.85 RightHand:.15'], [596, 68, 139, 1212, 1289, 0, 'RightForeArm:.7 RightHand:.3'], [610, 70, 137, 1212, 1284, 0, 'RightForeArm:.3 RightHand:.7']]
    .map(([y, a, b, f, t, z, w]) => [DEZ.map(([u, v, d]) => [(a + b) / 2 + u * (b - a) / 2, y + d * z + (y > 580 && y < 600 && v < -0.2 ? 15 * sm(u, 0.75, -0.5) : 0), (f + t) / 2 + v * (t - f) / 2]), w]);
  pinta((d, y) => [0, 1, 0.5 - 0.12 * sm(y, 480, 458), PORO * 0.6], 'junta');
  const peleA = desenhado('antebracoD', 'antebraco', ANTE, { par: false, k: 0.05, manchas: [
    // o couro de trás dá a volta por dentro e aparece na frente
    [[['T', 176, 482], ['T', 144, 499], ['T', 123, 513], ['T', 113, 500], ['T', 102, 474], ['T', 98, 440], ['U', 3.6, 440], ['U', 3.6, 540], ['O', 1305, 563], ['O', 1291, 566], ['O', 1272, 591], ['O', 1262, 625], ['T', 72, 625], ['T', 100, 625], ['T', 104, 605], ['T', 102, 577], ['T', 121, 546], ['T', 128, 563], ['T', 137, 569], ['T', 144, 559], ['I', 1290, 532], ['F', 150, 549], ['F', 136, 557], ['F', 131, 532], ['F', 132, 515], ['F', 148, 495], ['F', 165, 485]], (d, y, p, x) => [0.1 + 0.45 * sm(y, 560, 610) * sm(x, 112, 98), 0, 0.42, 0.08], 0.55],
    // a faixa da frente sai do cotovelo, afina no pulso e abre em pontas ácidas
    [[['F', 119, 440], ['F', 120, 476], ['F', 128, 507], ['F', 114, 535], ['F', 110, 558], ['F', 117, 580], ['F', 138, 588], ['F', 124, 598], ['F', 108, 606], ['F', 96, 612], ['U', 1.1, 612], ['U', 1.12, 580], ['U', 1.3, 555], ['U', 1.7, 537], ['U', 2.5, 522], ['U', 2.9, 512], ['U', 2.9, 486], ['O', 1316, 459], ['U', 2.5, 440]], (d, y) => [0.16 + 0.74 * sm(y, 550, 594), 0, 0.49, 0.08], 0.55],
    [[['F', 146, 499], ['F', 151, 516], ['F', 138, 524]], [0.95, 0, 0.54, 0]],
  ], linhas: [[[['T', 128, 563], ['T', 121, 585], ['T', 112, 606]], 0.5], [[['F', 128, 507], ['F', 130, 535], ['F', 126, 575]], 0.5], [[['F', 119, 500], ['F', 108, 530], ['F', 104, 575]], 0.35]] });

  // cristais do braço direito
  const cristal = (l, bico, w = RF, op) => { pinta(() => [0, 0, 0.5, 0]); estado.corta = facetas(0.17); gema(l, bico, w, op); estado.corta = null; };
  const lasca = (l, w = RF) => { pinta(() => [0, 0, 0.5, 0]); estado.corta = facetas(0.17); rocha('cravos', 'gema', comX(l, w), w, unico); estado.corta = null; };
  lasca([[95, 417, 1386], [73, 470, 1364], [75, 492, 1367], [70, 484, 1346], [99, 466, 1328], [104, 480, 1330], [90, 498, 1318], [80, 506, 1318], [79, 540, 1322], [90, 520, 1334], [98, 480, 1352]]);
  lasca([[60, 507, 1370], [59, 540, 1344], [64, 556, 1344], [74, 521, 1330], [84, 534, 1320], [72, 562, 1306], [67, 556, 1310], [76, 556, 1300], [86, 566, 1312], [74, 584, 1298]]);
  const PU = 'RightForeArm:.55 RightHand:.45';

  // garra: a mão, três dedos e o polegar
  const RM = 'RightHand', NOVE = [[0.55, -0.88], [-0.15, -1], [-0.76, -0.76], [-1, -0.2], [-1, 0.5], [-0.7, 0.98], [0.35, 1], [0.92, 0.6], [1, -0.3]];
  // [y, fora, dentro, frente, costas, queda para a palma]: o anel desce do lado do mindinho
  const MAO = [[592, 76, 131, 1222, 1284, 3, 'RightHand:.45 RightForeArm:.55'], [612, 69, 139, 1204, 1284, 6, 'RightHand:.7 RightForeArm:.3'], [630, 67, 134, 1186, 1276, 12, RM], [652, 65, 122, 1175, 1265, 15, RM], [671, 66, 115, 1172, 1257, 15, RM], [687, 72, 110, 1178, 1250, 13, RM]]
    .map(([y, a, b, f, t, dy, w]) => [NOVE.map(([u, v]) => [(a + b) / 2 + u * (b - a) / 2, y + v * dy, (f + t) / 2 + v * (t - f) / 2]), w]);
  pinta((d, y, p, x) => [0, 1, 0.55 - 0.1 * sm(x, 108, 128), 0.45], 'junta');
  const peleM = desenhado('maoD', 'mao', MAO, { par: false, k: 0.1, manchas: [
    [[['O', 1230, 590], ['O', 1206, 596], ['F', 101, 606], ['F', 97, 633], ['F', 88, 640], ['O', 1204, 636], ['O', 1226, 636], ['O', 1240, 622]], [0.32, 0.25, 0.48, 0.2], 0.45],
    [[['O', 1247, 623], ['O', 1226, 634], ['O', 1212, 648], ['O', 1203, 666], ['O', 1207, 690], ['O', 1222, 680], ['O', 1234, 677], ['O', 1235, 648]], [0.22, 0.1, 0.45, 0.15], 0.55],
    [[['O', 1282, 590], ['O', 1262, 600], ['O', 1259, 636], ['O', 1244, 657], ['O', 1234, 677], ['O', 1238, 692], ['O', 1259, 700], ['T', 80, 700], ['T', 72, 640], ['T', 78, 590]], [0.3, 0.05, 0.44, 0.15], 0.55],
  ], linhas: [[[['T', 121, 616], ['T', 115, 640], ['T', 102, 662], ['T', 99, 684]], 0.6], [[['T', 137, 632], ['T', 128, 647], ['T', 116, 646]], 0.5], [[['F', 100, 640], ['F', 112, 636], ['F', 128, 640]], 0.45], [[['O', 1204, 602], ['O', 1194, 624], ['O', 1186, 640]], 0.45]] });
  const pele = [...peleA, ...peleM];
  for (const [vista, l, bico, alto, w] of [
    ['O', [[1301, 484], [1276, 497], [1272, 518], [1298, 510]], [1286, 500], 10, RF], ['O', [[1302, 516], [1283, 529], [1268, 543], [1269, 556], [1293, 551]], [1283, 539], 10, RF],
    ['O', [[1274, 566], [1249, 580], [1226, 601], [1227, 631], [1255, 619], [1261, 592]], [1241, 604], 13, PU], ['O', [[1290, 588], [1270, 611], [1257, 637], [1275, 633], [1284, 612]], [1271, 624], 11, PU],
    ['O', [[1208, 626], [1179, 645], [1179, 661], [1201, 659]], [1191, 648], 12, RM], ['O', [[1234, 641], [1219, 656], [1211, 672], [1223, 678], [1232, 672]], [1221, 667], 11, RM], ['O', [[1260, 657], [1244, 676], [1246, 684], [1259, 682]], [1249, 675], 10, RM],
    ['T', [[98, 502], [88, 529], [97, 555], [111, 528]], [97, 524], 9, RF], ['T', [[89, 588], [76, 608], [87, 632], [105, 607]], [88, 611], 10, PU],
  ]) cristalEm(pele, vista, l, bico, alto, w);
  const DF = V(-0.95, 0.1, 0.3);
  const CARNE = [[1, -0.35], [0.8, 0.62], [-0.1, 1], [-0.9, 0.5], [-0.95, -0.45], [0, -1]], LAMINA = [[1, 0.3], [0.22, 0.95], [-0.5, 0.86], [-0.95, 0.1], [-0.4, -0.82], [0.5, -0.85]]; // seção da carne e seção da unha, com quina viva
  /** Dedo de carne que vira garra, numa peça só. `s` anda pelas juntas: 0 = nó, 1 e 2 = juntas, 3 = ponta. `r`: raios da carne; `g`: raios da unha em 1, 2 e 2,5; `bico`: quanto a carne entra em V na unha. */
  const garra = (nomes, r, g, c, { bico = 7, manchas = [] } = {}) => {
    const base = BASE[nomes[0]], tr = TROCA[nomes[0]] || 1, em = curvaDe(nomes[0]);
    const pesoEm = (s) => { const k = [sm(s, -0.35, 0.22 * tr), sm(s, 0.3 * tr, 0.7 * tr), sm(s, 0.74 * tr, 0.96 * tr)], t = [['', 1 - k[0]], ['1', k[0] - k[1]], ['2', k[1] - k[2]], ['3', k[2]]].filter(([, x]) => x > 0.02); return t.map(([n, x]) => (n ? nomes.map((m) => `RightHand${m}${n}:${(x / nomes.length).toFixed(3)}`).join(' ') : `${RM}:${x.toFixed(3)}`)).join(' '); };
    const anel = (s, a, b, mix, corte, seca = CARNE) => { const o = em(s), t = em(Math.min(3, s + 0.06)).sub(em(s - 0.06)).normalize(), U = c.clone().cross(t).normalize(), W = t.clone().cross(U); return [seca.map(([x, y], i) => Object.assign(o.clone().addScaledVector(U, x * a / ESC).addScaledVector(W, y * b / ESC).addScaledVector(t, corte * [1.35, 1, -1, -0.8, -0.4, -0.7][i] / ESC), { mix: Array.isArray(mix[0]) ? mix[i] : mix })), pesoEm(s)]; };
    const F = (t, a = 0, w = 0.5) => [a, 0.92 - a, t, w], U = (t, a = 1) => [a, 0, t - 0.03, 0];
    const aneis = [
      anel(base, r[0] * 0.8, r[0] * 0.85, F(0.44), 0), anel(0.08, r[0] * 1.02, r[0] * 1.12, F(0.52), 0), anel(tr * 0.5, r[1], r[1] * 1.04, F(0.55), 0), anel(tr - 0.14, r[2], r[2], F(0.6, 0.2, 0.2), bico * 0.6), anel(tr - 0.03, r[2] * 1.02, r[2] * 1.02, F(0.62, 0.42, 0), bico),
      anel(tr - 0.015, g[0] * 1.06, g[0] * 1.06, U(0.56), bico, LAMINA), anel(tr + 0.35, g[0] * 1.02, g[0], U(0.54), 0, LAMINA), anel(tr * 0.4 + 1.35, g[1] * 1.06, g[1] * 1.06, U(0.53), 0, LAMINA), anel(2.1, g[1] * 0.92, g[1] * 0.94, U(0.52), 0, LAMINA), anel(2.5, g[2], g[2], U(0.54), 0, LAMINA), anel(2.8, g[2] * 0.48, g[2] * 0.48, U(0.56), 0, LAMINA), anel(3, 0.4, 0.4, U(0.58), 0, LAMINA),
    ]; let pele; const mapa = desenrolar(aneis.slice(0, 5).map(([l]) => l.map((p) => [p.x * ESC + MEIO, CHAO - p.y * ESC, PERFIL - p.z * ESC])));
    pinta(() => F(0.45), 'junta'); estado.corta = (tris) => { const s = recortar(tris, { mapa, px: emPx, ESC, manchas: manchas.map(([l, m, fio]) => ({ g: mapa.poli(l), mix: () => m, fio })) }); riscos.push(...fitas(s.riscos, { abre: naFolha.abre, abreDir: naFolha.abreDir, par: false, CX, troca })); pele = s.tris; return facetas(0.2)(s.tris); };
    loft('maoD', 'garra', aneis, unico); estado.corta = null; return pele;
  };
  garra(['Index'], [19, 16.5, 17], [20, 17.5, 10.5], DF, { bico: 10 });
  garra(['Middle'], [15, 12.5, 12.5], [15.5, 12.5, 7.5], DF);
  garra(['Ring', 'Pinky'], [14.5, 12, 12], [14.5, 11.5, 7], DF);
  garra(['Thumb'], [19, 16, 13.5], [14.5, 11.5, 8], V(-0.2, 0.75, 0.6), { manchas: [[[['F', 112, 611], ['F', 139, 621], ['F', 136, 632], ['F', 118, 628]], [0.3, 0.05, 0.55, 0], 0.4], [[['F', 140, 624], ['F', 152, 614], ['F', 166, 626], ['F', 150, 645]], [0.92, 0, 0.55, 0], 0.4]] });

  // ---------- cristais do tronco e dos ombros: o lado direito é mais tomado ----------
  cristal([[260, 257, 1322], [239, 285, 1340], [211, 282, 1328], [220, 270, 1294], [250, 258, 1296]], [217, 238, 1336], 'Spine2:.8 RightShoulder:.2', { fundo: 0.3 });
  cristal([[210, 276, 1338], [207, 300, 1344], [176, 309, 1330], [182, 297, 1298], [207, 280, 1298]], [176, 273, 1337], 'Spine2:.5 RightShoulder:.5', { fundo: 0.3 });
  cristal([[357, 268, 1334], [374, 288, 1342], [391, 295, 1328], [381, 285, 1296], [358, 271, 1298]], [385, 264, 1336], 'Spine2:.6 LeftShoulder:.4', { fundo: 0.3 });
  const OD = 'RightArm:.85 RightShoulder:.15', OE = 'LeftArm:.85 LeftShoulder:.15';
  cristal([[176, 322, 1266], [164, 308, 1284], [150, 318, 1312], [146, 338, 1306], [151, 346, 1286], [167, 336, 1270]], [143, 309, 1290], OD, { fundo: 0.6 });
  cristal([[194, 336, 1236], [174, 340, 1241], [166, 361, 1243], [187, 358, 1237]], [180, 349, 1227], OD);
  cristal([[150, 350, 1274], [146, 358, 1280], [150, 364, 1276], [154, 357, 1270]], [146, 357, 1271], OD);
  cristal([[146, 340, 1328], [150, 352, 1336], [148, 368, 1326], [146, 354, 1316]], [129, 353, 1328], OD, { fundo: 0.6 });
  cristal([[182, 324, 1340], [176, 333, 1344], [182, 340, 1345], [190, 334, 1343]], [181, 333, 1351], OD);
  cristal([[414, 305, 1288], [424, 316, 1276], [444, 328, 1292], [436, 318, 1318], [420, 306, 1314]], [435, 302, 1300], OE, { fundo: 0.6 });
  cristal([[447, 326, 1286], [451, 336, 1300], [457, 354, 1292], [452, 340, 1278]], [463, 334, 1290], OE, { fundo: 0.6 });
  cristal([[411, 329, 1240], [420, 334, 1242], [421, 345, 1242], [412, 340, 1240]], [417, 337, 1230], OE);
  // antebraço esquerdo
  const AE = 'ForeArm';
  cristal([[498, 482, 1300], [503, 500, 1298], [500, 511, 1284], [493, 496, 1282]], [506, 496, 1288], AE); cristal([[492, 462, 1322], [500, 484, 1322], [506, 500, 1304], [494, 481, 1300]], [507, 480, 1312], AE);
  cristal([[501, 508, 1316], [505, 526, 1312], [502, 541, 1294], [498, 527, 1292]], [509, 526, 1303], AE); rocha('cravos', 'gema', comX([[488, 474, 1326], [500, 480, 1324], [494, 508, 1326], [502, 492, 1342], [486, 494, 1336], [499, 460, 1358]], AE), AE, unico);

  // ---------- pernas ----------
  const groin = 'Hips:.5 UpLeg:.5';
  pinta((d, y, p) => (p > 1285 && y < 626 ? [0, 0, 0.18, 0] : [0, 1, 0.42, 0]), 'junta');
  loft('quadril', 'quadril', [oct(0, 548, 1284, 70, 54, 'Hips'), oct(0, 575, 1284, 74, 54, 'Hips'), oct(0, 602, 1284, 56, 48, 'Hips'), oct(0, 626, 1284, 28, 34, 'Hips')], unico);
  // cada anel da perna: [frente, frente-fora, fora, costas-fora, costas, costas-dentro, dentro, frente-dentro], cada ponto [d, p, y]
  const perna = (l) => l.map(([w, ...pts]) => [pts.map(([d, p, y]) => [d, y, p]), w]), ZIG = [4, -6, 5, -5, 5, -6, 4, -5], nivel = (w, y, z, ...pts) => [w, ...pts.map(([d, p], i) => [d, p, y + ZIG[i] * z])];
  // coxa: couro na frente, por fora e atrás, terminando em V; a carne aparece por dentro, no joelho e na dobra de trás
  pinta(() => [0, 1, 0.42, 0]);
  desenhado('coxa', 'coxa', perna([
    nivel('UpLeg:.55 Hips:.45', 566, 0, [66, 1240], [86, 1250], [93, 1282], [86, 1314], [66, 1328], [40, 1322], [26, 1284], [42, 1246]),
    nivel('UpLeg:.85 Hips:.15', 612, 1, [70, 1222], [95, 1235], [105, 1276], [98, 1312], [72, 1328], [42, 1322], [24, 1280], [44, 1231]),
    nivel('UpLeg', 650, -1, [70, 1217], [98, 1231], [110, 1272], [102, 1307], [76, 1320], [46, 1311], [26, 1276], [43, 1231]),
    nivel('UpLeg', 684, 1, [71, 1220], [101, 1232], [113, 1268], [103, 1298], [78, 1311], [52, 1302], [33, 1272], [47, 1234]),
    nivel('UpLeg:.95 Leg:.05', 712, -0.8, [73, 1229], [100, 1236], [109, 1264], [100, 1290], [80, 1302], [60, 1296], [42, 1272], [55, 1242]),
    nivel('UpLeg:.75 Leg:.25', 736, 0, [75, 1241], [98, 1246], [105, 1264], [98, 1285], [81, 1297], [65, 1291], [52, 1273], [62, 1251]),
    nivel('UpLeg:.4 Leg:.6', 758, 0, [84, 1256], [99, 1258], [107, 1271], [100, 1290], [82, 1300], [67, 1293], [59, 1277], [68, 1262]),
    nivel('Leg', 786, 0, [88, 1272], [98, 1273], [102, 1284], [97, 1298], [84, 1304], [72, 1299], [68, 1287], [74, 1276]),
  ]), { k: 0.06, manchas: [
    [[['F', 50, 540], ['F', 51, 590], ['F', 47, 640], ['F', 43, 684], ['F', 45, 704], ['F', 57, 722], ['F', 71, 740], ['F', 80, 713], ['F', 82, 698], ['F', 101, 713], ['O', 1241, 718], ['O', 1259, 737], ['O', 1288, 737], ['T', 97, 733], ['T', 76, 709], ['T', 64, 721], ['T', 58, 710], ['T', 46, 681], ['T', 51, 652], ['T', 58, 625], ['T', 60, 540]], (d, y, p) => [0.18 * sm(p, 1280, 1235), 0, 0.5 - 0.1 * sm(y, 690, 725) - 0.07 * sm(d, 100, 110), 0], 0.8],
    [[['F', 74, 608], ['F', 82, 618], ['F', 88, 635], ['F', 76, 631]], [0.8, 0, 0.5, 0]], [[['F', 85, 640], ['F', 89, 654], ['F', 81, 657], ['F', 80, 651]], [0.8, 0, 0.5, 0]], [[['F', 61, 682], ['F', 67, 694], ['F', 63, 705], ['F', 57, 693]], [0.6, 0, 0.5, 0]],
  ], linhas: [[[['F', 60, 610], ['F', 66, 642], ['F', 78, 668], ['F', 90, 690]], 0.5], [[['F', 91, 640], ['F', 92, 660], ['F', 86, 686]], 0.4], [[['T', 61, 636], ['T', 68, 670], ['T', 73, 705]], 0.7], [[['O', 1286, 676], ['O', 1281, 706], ['O', 1263, 727]], 0.6], [[['T', 97, 733], ['T', 91, 745], ['T', 81, 762], ['T', 71, 748], ['T', 64, 721]], 0.7]] });
  // joelho: escudo de cinco lados com uma quina no meio, claro em cima e escuro embaixo
  const JO = 'UpLeg:.45 Leg:.55';
  pinta((d, y) => [0.72 - 0.3 * sm(y, 742, 750), 0, 0.55 - 0.12 * sm(y, 742, 750), 0]); estado.corta = facetas(0.09);
  rocha('canela', 'joelho', comP([[83, 712, 1240], [97, 710, 1239], [79, 726, 1235], [106, 722, 1242], [71, 742, 1250], [86, 747, 1226], [104, 741, 1228], [112, 736, 1248], [110, 754, 1252], [97, 784, 1252], [91, 780, 1254], [74, 750, 1258], [106, 750, 1260], [96, 774, 1264], [90, 720, 1258]], JO), JO); estado.corta = null;
  // canela e panturrilha numa peça só: a barriga da perna faz a quina de trás, a barra de baixo desce em ponta dos lados e sobe no peito do pé
  pinta((d, y) => [0.05, 0, 0.385 + 0.05 * sm(y, 850, 900), 0]);
  desenhado('canela', 'canela', perna([
    ['Leg:.85 UpLeg:.15', [90, 1262, 786], [107, 1265, 770], [114, 1285, 751], [106, 1309, 755], [81, 1317, 768], [66, 1308, 757], [57, 1288, 753], [68, 1266, 768]],
    ['Leg', [92, 1257, 798], [114, 1265, 798], [125, 1286, 793], [113, 1322, 806], [82, 1337, 803], [60, 1322, 812], [50, 1290, 806], [66, 1264, 804]],
    ['Leg', [94, 1265, 838], [111, 1272, 832], [119, 1293, 838], [108, 1323, 846], [87, 1332, 830], [75, 1323, 844], [70, 1298, 846], [79, 1273, 836]],
    ['Leg', [97, 1273, 866], [111, 1279, 872], [117, 1300, 864], [110, 1322, 872], [96, 1328, 864], [82, 1321, 872], [77, 1300, 864], [84, 1280, 872]],
    ['Leg', [99, 1277, 890], [114, 1282, 890], [121, 1301, 891], [113, 1321, 893], [98, 1327, 894], [84, 1320, 893], [78, 1302, 892], [86, 1283, 890]],
    ['Leg', [103, 1270, 899], [119, 1276, 903], [128, 1302, 909], [119, 1326, 911], [100, 1334, 911], [82, 1326, 912], [73, 1302, 911], [86, 1277, 906]],
    ['Leg:.9 Foot:.1', [104, 1274, 905], [118, 1281, 913], [125, 1310, 934], [116, 1326, 926], [100, 1331, 918], [84, 1324, 928], [79, 1307, 927], [89, 1283, 919]],
    ['Leg:.8 Foot:.2', [102, 1284, 899], [111, 1288, 902], [114, 1304, 912], [109, 1314, 910], [100, 1317, 905], [91, 1314, 908], [87, 1303, 908], [93, 1289, 902]],
  ]), { k: 0.06, manchas: [
    [[['O', 1285, 750], ['O', 1280, 766], ['O', 1281, 784], ['O', 1319, 807], ['T', 82, 803], ['T', 61, 812], ['T', 54, 795], ['T', 60, 756], ['T', 81, 768], ['T', 105, 752]], (d, y, p) => [0.16, 0, 0.55, 0], 0.3],
    [[['O', 1296, 838], ['O', 1313, 858], ['O', 1312, 900], ['O', 1308, 960], ['O', 1297, 918], ['O', 1294, 880]], [0, 0.85, 0.4, 0]],
    [[['F', 82, 834], ['F', 90, 828], ['F', 93, 870], ['F', 91, 912], ['F', 81, 925], ['F', 80, 868]], [0, 0.7, 0.36, 0]],
    [[['F', 97, 812], ['F', 107, 826], ['F', 109, 868], ['F', 108, 898], ['F', 99, 896], ['F', 98, 850]], [0.08, 0, 0.5, 0]],
    [[['O', 1288, 811], ['O', 1297, 808], ['O', 1296, 826], ['O', 1306, 852], ['O', 1293, 832]], [0.95, 0, 0.54, 0], 0.3],
  ], linhas: [[[['F', 60, 757], ['F', 74, 780], ['F', 86, 802], ['F', 84, 822], ['F', 74, 844]], 0.7], [[['O', 1282, 757], ['O', 1281, 794], ['O', 1290, 830], ['O', 1314, 859]], 0.7], [[['T', 81, 767], ['T', 81, 803], ['T', 87, 828]], 0.55], [[['T', 74, 843], ['T', 87, 828], ['T', 106, 845]], 0.6], [[...[905, 913, 934, 926, 918, 928, 927, 919, 905].map((y, k) => ['U', k, y - 0.4])], 1, true]] });

  // ---------- armadura escura: cinto, tasseta e saiote em camadas, com friso claro na borda ----------
  const antes = tris.length, FRISO = [0.2, 0.35, 0.7, 0];
  const metal = (t = 0.5) => pinta((d) => [0, 0, t, 0]), arm = (slot, rows, op) => placa(slot, 'placa', D(rows), { w: 'Hips', esp: 0.035, bisel: 0.013, borda: FRISO, ...op });
  metal(0.46);
  const cinto = [[36, 1217, 536, 556], [50, 1223, 515, 547], [67, 1240, 498, 531], [82, 1268, 497, 526], [83, 1296, 497, 526], [72, 1330, 499, 531], [52, 1350, 507, 538], [36, 1356, 513, 535]];
  arm('cinturao', [cinto.map(([d, p, a]) => [d, a, p]), cinto.map(([d, p, , b]) => [d * 1.015, b, p])], { esp: 0.05 });
  metal(0.54); arm('cinturao', [[[0, 522, 1216], [3, 524, 1216]], [[0, 538, 1206], [22, 538, 1215]], [[0, 555, 1206], [3, 553, 1207]]], { meio: true, bisel: 0.006 });
  arm('cinturao', [[[0, 519, 1357], [24, 508, 1356], [36, 514, 1350]], [[0, 534, 1362], [22, 526, 1360], [34, 531, 1353]], [[0, 550, 1359], [16, 541, 1358], [30, 534, 1354]]], { meio: true });
  metal(0.48); arm('cinturao', [[[0, 556, 1204], [21, 541, 1208], [39, 531, 1218]], [[0, 576, 1202], [20, 562, 1206], [38, 549, 1217]], [[0, 597, 1206], [18, 583, 1209], [35, 567, 1218]]], { meio: true, bisel: 0.016 });
  arm('cinturao', [[[0, 551, 1358], [33, 532, 1356], [51, 541, 1348]], [[0, 572, 1362], [30, 556, 1359], [50, 555, 1349]], [[0, 593, 1361], [26, 580, 1358], [48, 566, 1350]]], { meio: true, bisel: 0.016 });
  const pano = (n, y0) => (p) => { const k = sm(fy(y0) - p.y, 0, 0.12); return new Map([[J.Hips, 1 - k], [J[n], k]].filter(([, x]) => x > 0.001)); };
  metal(0.44); arm('tanga', [[[0, 584, 1213], [18, 574, 1214], [34, 560, 1220]], [[0, 616, 1211], [18, 604, 1213], [31, 594, 1219]], [[0, 640, 1211], [15, 628, 1213], [27, 616, 1218]]], { meio: true, w: pano('PanoF', 580), bisel: 0.016 });
  arm('tanga', [[[0, 628, 1217], [25, 610, 1221]], [[0, 662, 1215], [25, 640, 1220]], [[0, 696, 1216], [24, 667, 1220]]], { meio: true, w: pano('PanoF', 580), bisel: 0.016 });
  metal(0.5); arm('tanga', [[[0, 582, 1352], [24, 572, 1351], [45, 564, 1344]], [[0, 616, 1354], [22, 604, 1352], [41, 594, 1345]], [[0, 648, 1353], [20, 632, 1351], [38, 617, 1345]]], { meio: true, w: pano('PanoT', 575), bisel: 0.016 });
  metal(0.36); arm('tanga', [[[0, 610, 1344], [23, 606, 1342]], [[0, 645, 1344], [23, 640, 1342]], [[0, 696, 1342], [23, 673, 1341]]], { meio: true, w: pano('PanoT', 575), bisel: 0.006, borda: null });
  const LADO = (a) => (p) => { const k = a * sm(fy(560) - p.y, 0, 0.14); return new Map([[J.Hips, 1 - k], [J.LeftUpLeg, k]].filter(([, x]) => x > 0.001)); };
  const camada = (rows, a, t) => { metal(t); placa('placas', 'placa', D(rows), { w: LADO(a), esp: 0.04, bisel: 0.015, borda: FRISO, eixo: pz(1286) }); };
  camada([[[86, 604, 1238], [106, 606, 1250], [114, 612, 1288], [108, 606, 1326], [88, 604, 1336]], [[94, 639, 1240], [112, 646, 1252], [123, 661, 1286], [114, 646, 1324], [96, 640, 1334]]], 0.72, 0.4);
  camada([[[74, 576, 1234], [100, 576, 1246], [108, 582, 1288], [102, 576, 1330], [76, 574, 1340]], [[82, 608, 1234], [109, 614, 1246], [119, 622, 1288], [111, 614, 1330], [84, 609, 1340]]], 0.62, 0.44);
  camada([[[57, 549, 1232], [78, 531, 1244], [88, 525, 1288], [78, 528, 1334], [57, 545, 1346]], [[64, 565, 1230], [92, 556, 1242], [101, 554, 1288], [92, 554, 1336], [64, 562, 1348]], [[71, 580, 1232], [103, 582, 1242], [113, 586, 1288], [105, 583, 1336], [72, 578, 1347]]], 0.5, 0.47);
  const equipamento = tris.splice(antes); estado.folha = null;

  // ---------- pés: desenhados na pose T, apontados para a frente (u para fora, h altura, v para a ponta), em pixels ----------
  const Fo = onde('Foot'); Fo.x -= CX; const pe = ([u, h, v]) => V(Fo.x + u / ESC, h / ESC, Fo.z + v / ESC);
  const semPose = (f) => { estado.mix = () => f; };
  estado.zona = 'principal'; estado.corta = facetas(0.06); estado.mix = (v) => { const h = v.y * ESC; return [0.06, 0.85 * sm(h, 48, 62), 0.46 - 0.08 * sm(h, 46, 60), 0]; };
  const arco = (v, a, h0, h1, w, { u = 0, k = 0.6, sobe = 0 } = {}) => [[[-1, 0], [-1.04, k * 0.72], [-0.62, 0.9], [0.1, 1.04], [0.66, 0.82], [1.04, k * 0.62], [1, 0]].map(([x, y]) => pe([u + x * a, h0 + y * (h1 - h0), v + y * sobe])), w];
  loft('pe', 'pe', [arco(-40, 8, 5, 20, 'Foot', { u: 2 }), arco(-35, 13, 0, 38, 'Foot', { sobe: 3, u: 2 }), arco(-16, 15, 0, 64, 'Foot', { u: 2 }), arco(8, 15, 0, 76, 'Foot', { sobe: -4, u: 1 }), arco(26, 16, 0, 60, 'Foot', { u: 1 }), arco(42, 20, 0, 43, 'Foot:.7 ToeBase:.3', { u: 2 }), arco(60, 25, 0, 32, 'Foot:.3 ToeBase:.7', { u: 3 }), arco(76, 27, 0, 22, 'ToeBase', { u: 5 }), arco(85, 22, 2, 12, 'ToeBase', { u: 6 })]);
  // cada dedo nasce no peito do pé como um tendão, engrossa no nó e termina numa unha curva: [u, h do alto, v, meia largura]
  for (const [l, r] of [[[[-8, 53, 24], [-14, 41, 46], [-18, 34, 64], [-20, 28, 80], [-21, 21, 92], [-22, 116]], 1], [[[2, 57, 26], [2, 43, 48], [3, 36, 68], [4, 30, 86], [6, 22, 98], [9, 123]], 0.98], [[[10, 50, 22], [16, 38, 42], [22, 32, 58], [27, 27, 73], [31, 20, 84], [38, 107]], 0.9]]) {
    const [T0, T1, T2, T3, T4, P] = l, rumo = (a, b) => { const x = b[0] - a[0], z = b[2] - a[2], n = Math.hypot(x, z); return [x / n, z / n]; }, W = ['Foot', 'Foot:.8 ToeBase:.2', 'Foot:.35 ToeBase:.65', 'ToeBase', 'ToeBase'];
    const anel = ([u, h, v], a, h0, w, [s, c]) => [[[-1, 0], [-0.92, 0.62], [-0.3, 1], [0.38, 0.97], [0.94, 0.56], [1, 0]].map(([x, y]) => pe([u + c * x * a * r, h0 + y * (h - h0), v - s * x * a * r])), w], R = [T0, T1, T2, T3].map((q, i) => rumo(q, l[i + 1])); R.push(R[3]);
    estado.mix = (v) => { const h = v.y * ESC; return [0.12, 0.85 * sm(h, 44, 56), 0.52 - 0.1 * sm(h, 44, 56), 0]; };
    loft('pe', 'dedo', [anel(T0, 6, 30, W[0], R[0]), anel(T1, 7, 12, W[1], R[1]), anel(T2, 9.5, 2, W[2], R[2]), anel(T3, 11, 0, W[3], R[3]), anel(T4, 9, 1, W[4], R[4])]);
    const [s, c] = R[3], k = (t, h) => [T3[0] + (P[0] - T3[0]) * t, h, T3[2] + (P[1] - T3[2]) * t]; semPose([0.95, 0, 0.53, 0]); estado.corta = facetas(0.14);
    loft('pe', 'unha', [anel(k(0.16, 24), 9.6, 2, 'ToeBase', [s, c]), anel(k(0.38, 23), 9, 2, 'ToeBase', [s, c]), anel(k(0.64, 16), 6.6, 0, 'ToeBase', [s, c]), anel(k(0.85, 6.5), 3.6, -2, 'ToeBase', [s, c]), anel(k(1, -2.5), 0.4, -3.4, 'ToeBase', [s, c])]); estado.corta = facetas(0.06);
  }
  estado.corta = null;
  // o que é equipamento e saiu desenhado antes da armadura: os cristais
  const cravos = tris.filter((t) => t.peca === 'cravos'); tris.splice(0, tris.length, ...tris.filter((t) => t.peca !== 'cravos'));

  // olhos acesos, numa peça à parte
  estado.folha = naFolha.abre; estado.mix = null; estado.zona = 'olho'; const n0 = tris.length;
  rocha('cabeca', 'olho', [[11, 264, 1169.5], [24, 254, 1174.5], [26, 258, 1177], [21, 264, 1173.5], [14, 265.5, 1170.5], [18, 260, 1177]].map(dq), 'Head'); const olhos = tris.splice(n0); estado.folha = null;

  // traço nos encontros de blocos, com os blocos inteiros e na pose da folha
  const inteiros = [...tris, ...equipamento, ...cravos].map((t) => Object.assign([...t], { vol: t.vol, zona: t.zona, peca: t.peca, tag: t.tag, lado: t.reduce((s, v) => s + v.p.x, 0) })); naFolha.marca(inteiros);
  const membro = (t) => (/^(mao|antebraco)/.test(t.peca) ? 'm' + t.peca.at(-1) : t.peca === 'cravos' && Math.abs(t.lado / 3) > 0.62 ? 'm' + (t.lado > 0 ? 'E' : 'D') : ''), braco = (t) => /^braco/.test(t.peca);
  const tracos = tracar(inteiros, { junto: (a, b) => a.tag !== 'mancha' && b.tag !== 'mancha' && (membro(a) === membro(b) || braco(a) || braco(b)), slot: (t) => (/^(cinturao|tanga|placas|cravos)$/.test(t.peca) ? t.peca : null), largura: (a, b) => (a.tag === 'dedo' && b.tag === 'pe' || a.tag === 'pe' && b.tag === 'dedo' ? 0.4 : a.tag === 'dente' || b.tag === 'dente' ? 0.3 : a.peca === 'cabeca' ? 0.45 : /clavicula|esterno/.test(a.tag + b.tag) ? 0.3 : /pescoco|gomo|costela|peito|flanco/.test(a.tag + b.tag) && !/trapezio|ombro/.test(a.tag + b.tag) ? 0.5 : 0.85), abreDir: naFolha.abreDir });
  esconder(tris);
  const corpo = tris.length; tris.push(...equipamento, ...cravos); facetar(tris, 15); sombrear(tris); pincelar(tris, naFolha); tracos.push(...riscos);
  facetar(olhos, 15);
  return { corpo: tris.slice(0, corpo), equipamento: tris.slice(corpo), tracos, olhos };
}
