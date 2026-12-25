// GUERREIRO DAS CHAMAS: corpo de rocha vulcânica rachada por dentro, elmo de pedra com a cabeça em fogo, crânio de demônio no ombro esquerdo, antebraços e punhos de magma.
// Traçado sobre a folha de três vistas (frente, lado esquerdo e costas) e o estudo de cabeça. Coordenadas em pixels da folha (2000 px de largura): [d, y, p].
// d = distância até o eixo do corpo na frente (425; negativo = lado direito dele), y = altura, p = coluna na vista de lado (menor = mais à frente; 1010 = eixo do corpo).
// A cabeça usa as medidas do estudo: [x − 240, y, p]. A pintura das folhas é projetada na malha (scripts/folha-chamas.py).
import { writeFileSync } from 'node:fs';
import * as T from 'three';
import { V, porDedos, criarKit, criarPose, esconder, facetar, pincelar, sombrear, tracar } from './kit-blocos.mjs';

export const ESC = 385, MEIO = 425, COSTAS = 1579, PERFIL = 1010, CHAO = 1078; const CX = 0.01; // px por metro, eixo do corpo na frente e nas costas, z = 0 no perfil, solas
const E = 2.48; // o estudo de cabeça é 2,48 vezes maior que a folha do corpo
const fy = (y) => (CHAO - y) / ESC, pz = (p) => (PERFIL - p) / ESC, dq = ([d, y, p]) => V(d / ESC, fy(y), pz(p)), hq = ([x, y, p]) => [x / E, 94 + (y - 390) / E, 945 + (p - 1609) / E];
const sm = (x, a, b) => { const t = T.MathUtils.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, lerp = T.MathUtils.lerp;

// ---------- esqueleto: juntas na pose da folha ----------
const EIXO = { Hips: [0, 512, 1010], Spine: [0, 466, 1010], Spine1: [0, 408, 1012], Spine2: [0, 338, 1018], Neck: [0, 236, 1006], Head: [0, 196, 990], HeadTop_End: [0, 94, 985] };
const PAR = { Shoulder: [44, 262, 1030], Arm: [138, 288, 1045], ForeArm: [184, 448, 1044], Hand: [213, 560, 1012], UpLeg: [54, 528, 1010], Leg: [104, 768, 1006], Foot: [126, 966, 1046] };
const S = Object.fromEntries([...Object.entries(EIXO), ...Object.entries(PAR).flatMap(([n, [d, y, p]]) => [['Left' + n, [d, y, p]], ['Right' + n, [-d, y, p]]])].map(([n, p]) => [n, dq(p)]));
const GRAU = Math.PI / 180, entre = (a, b) => S[b].clone().sub(S[a]);
/** Giro que leva o braço da pose T para a direção `d`, com as costas da mão viradas para fora e `giro` graus para a frente. `l` = 1 esquerdo, −1 direito. */
const giroBraco = (d, giro, l) => { const x = d.clone().normalize().multiplyScalar(l), y = V(l * Math.cos(giro * GRAU), 0, Math.sin(giro * GRAU)); y.addScaledVector(x, -y.dot(x)).normalize(); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, x.clone().cross(y))); };
/** Giro que leva a perna (−y na pose T) para `d`, com a ponta do pé `giro` graus para fora. */
const giroPerna = (d, giro, l) => { const y = d.clone().normalize().negate(), z = V(l * Math.sin(giro * GRAU), 0, Math.cos(giro * GRAU)); z.addScaledVector(y, -z.dot(y)).normalize(); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(y.clone().cross(z), y, z)); };
const PE = 20, GIRO = Object.fromEntries([['Left', 1], ['Right', -1]].flatMap(([s, l]) => Object.entries({
  Arm: giroBraco(entre(s + 'Arm', s + 'ForeArm'), 0, l), ForeArm: giroBraco(entre(s + 'ForeArm', s + 'Hand'), 4, l), Hand: giroBraco(V(l * 17, -72, 14), 4, l),
  UpLeg: giroPerna(entre(s + 'UpLeg', s + 'Leg'), 6, l), Leg: giroPerna(entre(s + 'Leg', s + 'Foot'), 12, l), Foot: giroPerna(V(0, -1, 0), PE, l),
}).map(([n, g]) => [s + n, g])));
/** Peças do ombro: giram metade do que o braço gira (no jogo também: boneco.js). */
for (const s of ['Left', 'Right']) GIRO[s + 'Ombreira'] = new T.Quaternion().slerp(GIRO[s + 'Arm'], 0.5);
const coxa = entre('LeftUpLeg', 'LeftLeg').length(), canela = entre('LeftLeg', 'LeftFoot').length(), ERGUE = coxa + canela - (S.LeftUpLeg.y - S.LeftFoot.y);
/** Juntas na pose T. */
const TP = Object.fromEntries(Object.entries(S).map(([n, p]) => [n, p.clone().add(V(0, ERGUE, 0))]));
for (const [s, l] of [['Left', 1], ['Right', -1]]) {
  TP[s + 'ForeArm'] = TP[s + 'Arm'].clone().add(V(l * entre(s + 'Arm', s + 'ForeArm').length(), 0, 0)); TP[s + 'Hand'] = TP[s + 'ForeArm'].clone().add(V(l * entre(s + 'ForeArm', s + 'Hand').length(), 0, 0));
  TP[s + 'Leg'] = TP[s + 'UpLeg'].clone().add(V(0, -coxa, 0)); TP[s + 'Foot'] = TP[s + 'Leg'].clone().add(V(0, -canela, 0));
  TP[s + 'ToeBase'] = TP[s + 'Foot'].clone().add(V(0, 0.02 - TP[s + 'Foot'].y, 0.24)); TP[s + 'Toe_End'] = TP[s + 'ToeBase'].clone().add(V(0, 0, 0.18));
}

// ---------- mãos: a pose de descanso é a da folha (dedos meio fechados); em luta eles fecham mais o que está em FECHA ----------
const DEDO = { Index: [[228, 628, 962], [208, 649, 961], [186, 648, 963], [182, 628, 966]], Middle: [[230, 630, 981], [209, 652, 981], [186, 650, 982], [181, 630, 984]], Ring: [[228, 629, 998], [208, 650, 998], [187, 648, 999], [183, 630, 1000]], Pinky: [[225, 626, 1014], [207, 645, 1014], [189, 643, 1014], [185, 627, 1014]], Thumb: [[200, 578, 968], [177, 592, 956], [168, 613, 951], [166, 634, 951]] };
const FECHA = { Index: [16, 22, 22], Middle: [16, 22, 22], Ring: [16, 22, 22], Pinky: [18, 22, 22], Thumb: [6, 14, 22] };
const deMao = (s, p) => p.clone().sub(S[s + 'Hand']).applyQuaternion(GIRO[s + 'Hand'].clone().invert()).add(TP[s + 'Hand']);
/** Pose da folha para o jogo: rotação de cada osso em relação ao pai, nos eixos do personagem. */
export const POSE = (() => {
  const p = Object.fromEntries([...Object.keys(EIXO).filter((n) => n !== 'HeadTop_End'), 'LeftShoulder', 'RightShoulder', 'LeftToeBase', 'RightToeBase', ...['Left', 'Right'].flatMap((s) => Object.keys(DEDO).flatMap((n) => [1, 2, 3].map((i) => s + 'Hand' + n + i)))].map((n) => [n, [0, 0, 0, 1]]));
  for (const s of ['Left', 'Right']) for (const [n, pai] of [['Arm'], ['ForeArm', 'Arm'], ['Hand', 'ForeArm'], ['UpLeg'], ['Leg', 'UpLeg'], ['Foot', 'Leg']]) p[s + n] = (pai ? GIRO[s + pai].clone().invert() : new T.Quaternion()).multiply(GIRO[s + n]).toArray();
  return p;
})();

// ---------- ossos a mais. nome: [ponto na folha, osso pai] ----------
const h3 = (x, y, p) => hq([x, y, p]);
const EXTRAS = {
  Fogo: [h3(0, 560, 1730), 'Head'], FogoTopo: [h3(20, 345, 1840), 'Fogo'], FogoFrente: [h3(-5, 395, 1690), 'Fogo'], FogoEsq: [h3(108, 410, 1770), 'Fogo'], FogoDir: [h3(-92, 390, 1760), 'Fogo'], FogoOrelhaEsq: [h3(120, 510, 1770), 'Fogo'], FogoOrelhaDir: [h3(-120, 510, 1770), 'Fogo'], FogoTras: [h3(0, 480, 1885), 'Fogo'],
  LeftOmbreira: [PAR.Arm, 'LeftShoulder'], RightOmbreira: [[-PAR.Arm[0], PAR.Arm[1], PAR.Arm[2]], 'RightShoulder'], Queixo: [[122, 276, 1053], 'LeftOmbreira'],
  PanoF: [[0, 545, 930], 'Hips'], BarraF: [[0, 665, 926], 'PanoF'], PanoT: [[0, 520, 1092], 'Hips'], BarraT: [[0, 640, 1100], 'PanoT'], LeftTasseta: [[108, 535, 1010], 'Hips'], RightTasseta: [[-108, 535, 1010], 'Hips'],
  Bola: [[57, 535, 918], 'Hips'], CorrenteQ: [[96, 520, 1020], 'Hips'], CorrenteC: [[70, 300, 1112], 'Spine2'],
  RightFogoBraco: [[-226, 530, 1012], 'RightForeArm'], LeftFogoMao: [[238, 615, 996], 'LeftHand'],
};

/** Põe as juntas do esqueleto Mixamo nas proporções dele e cria os ossos a mais. As rotações da animação não mudam. */
export function ajustarOssos(root, doc, skin) {
  const no = (n) => root.listNodes().find((k) => k.getName() === 'mixamorig:' + n || k.getName() === n), hips = no('Hips').getTranslation();
  const poe = (n) => { const k = no(n); if (k) k.setTranslation(TP[n].clone().add(V(CX, 0, 0)).applyMatrix4(new T.Matrix4().fromArray(k.getParentNode().getWorldMatrix()).invert()).toArray()); };
  Object.keys(EIXO).forEach(poe); for (const s of ['Left', 'Right']) for (const n of ['Shoulder', 'Arm', 'ForeArm', 'Hand', 'UpLeg', 'Leg', 'Foot', 'ToeBase', 'Toe_End']) poe(s + n);
  const novo = no('Hips').getTranslation();
  for (const a of root.listAnimations()) for (const c of a.listChannels()) if (c.getTargetPath() === 'translation' && /Hips/.test(c.getTargetNode().getName())) {
    const o = c.getSampler().getOutput(), v = o.getArray().slice(); for (let i = 0; i < v.length; i++) v[i] += novo[i % 3] - hips[i % 3]; o.setArray(v);
  }
  porDedos(root, Object.fromEntries([['Left', 1], ['Right', -1]].flatMap(([s, l]) => Object.entries(DEDO).map(([n, pts]) => {
    const pontos = pts.map(([d, y, p]) => deMao(s, dq([l * d, y, p])).add(V(CX, 0, 0))), a = pontos[1].clone().sub(pontos[0]), b = pontos[2].clone().sub(pontos[1]), eixo = a.cross(b).normalize(); // cada dedo dobra em volta do eixo em que já está dobrado
    return [`${s}Hand${n}`, { pontos, fecha: FECHA[n], eixo }];
  }))));
  const cria = (n, pai, p) => { const P = no(pai), m = new T.Matrix4().fromArray(P.getWorldMatrix()).invert().multiply(new T.Matrix4().makeTranslation(p.x + CX, p.y, p.z)), t = V(), g = new T.Quaternion(); m.decompose(t, g, V()); const o = doc.createNode(n).setTranslation(t.toArray()).setRotation(g.toArray()); P.addChild(o); skin.addJoint(o); };
  for (const [n, [c, pai]] of Object.entries(EXTRAS)) cria(n, pai, paraT(n, dq(c)));
}
/** De que osso cada osso a mais herda o giro da pose da folha. */
const base = (n) => (/Ombreira$/.test(n) ? n : n === 'Queixo' ? 'LeftOmbreira' : n === 'RightFogoBraco' ? 'RightForeArm' : n === 'LeftFogoMao' ? 'LeftHand' : /^(Left|Right)/.test(n) && !EXTRAS[n] ? (GIRO[n] ? n : /Hand/.test(n) ? /^(Left|Right)/.exec(n)[0] + 'Hand' : /Toe/.test(n) ? /^(Left|Right)/.exec(n)[0] + 'Foot' : null) : null);
const pivo = (k) => (/Ombreira$/.test(k) ? k.replace('Ombreira', 'Arm') : k);
const paraT = (n, p) => { const k = base(n); return k ? p.clone().sub(S[pivo(k)]).applyQuaternion(GIRO[k].clone().invert()).add(TP[pivo(k)]) : p.clone().add(V(0, ERGUE, 0)); };

// ---------- pintura ----------
/** Vistas das folhas: em que coluna cai cada ponto. */
const VISTAS = { F: (x) => x + MEIO, T: (x) => COSTAS - x, E: (x, p) => p }, LADOS = /^(aro|ombro|lamela|braco|antebraco|mao|perna|saia|fogobraco|fogomao)$/;
/** Na folha a câmera olha um pouco de cima: o que está longe dela, perto do chão, aparece mais alto. */
const desvio = (vista, y, p) => sm(y, 930, 1050) * (vista === 'F' ? -(p - 896) * 0.105 : vista === 'T' ? -(1092 - p) * 0.095 : 0);
/** O braço direito é diferente do esquerdo e não aparece de lado: o lado de fora dele repete a pintura da frente, enrolada em volta do braço. */
const ENROLA = { antebracoD: (y) => [-lerp(187, 212, sm(y, 455, 560)), lerp(1044, 1012, sm(y, 455, 560)), 1], ombroD: () => [-155, 1045, 0.72], aroD: () => [-98, 1045, 0.3], fogobracoD: () => [-240, 1010, 1] };
/** Dá a cada vértice o ponto da folha visto de frente (ou de costas) e o visto de lado, com o peso de cada um pela direção da pele. */
function vestirFolha(tris, pose, folha) {
  pose.marca(tris); const [W, H] = folha.tamanho, soma = new Map(), k = (t, v) => `${t.vol}|${Math.round(v.f.x * 4e3)},${Math.round(v.f.y * 4e3)},${Math.round(v.f.z * 4e3)}`;
  for (const t of tris) { t.nF = t[1].f.clone().sub(t[0].f).cross(t[2].f.clone().sub(t[0].f)); for (const v of t) { const c = k(t, v); if (!soma.has(c)) soma.set(c, []); soma.get(c).push(t.nF); } }
  const pele = (t, v) => soma.get(k(t, v)).reduce((s, n) => (n.dot(t.nF) > -0.1 * n.length() * t.nF.length() ? s.add(n) : s), V()).normalize(); // só as faces do mesmo lado: numa lâmina fina, a de trás não puxa a da frente
  for (const t of tris) {
    const P = t.parte, proprio = P && folha.pecas[P]; if (!proprio) { t.forEach((v, i) => { t[i] = { ...v, folha: [0, 0, 0, 0], folhaK: [0, 0] }; }); continue; }
    const irmao = folha.pecas[P.replace(/D$/, 'E')] || proprio, m = t.reduce((s, v) => s.add(pele(t, v)), V()), frente = proprio.T && (m.z < 0 || !proprio.F) ? 'T' : 'F', enrola = ENROLA[P];
    const vai = (pecas, n, X, Y) => { const [x0, y0, e, u0, v0, w, h] = pecas[n]; return [(u0 + T.MathUtils.clamp((X - x0) * e, 1, w - 1)) / W, (v0 + T.MathUtils.clamp((Y - y0) * e, 1, h - 1)) / H]; };
    t.forEach((v, i) => {
      const n = pele(t, v), a = Math.abs(n.x), b = Math.abs(n.z), x = (v.f.x - CX) * ESC, y = CHAO - v.f.y * ESC, p = PERFIL - v.f.z * ESC, f = vai(proprio, frente, VISTAS[frente](x), y + desvio(frente, y, p)); let l = f, q = 0;
      if (enrola) { const [xc, pc, r] = enrola(y); l = vai(proprio, 'F', VISTAS.F(xc + (p - pc) * r), y); q = 1; } else if (irmao.E) { l = vai(irmao, 'E', p, y); q = 1; }
      t[i] = { ...v, folha: [...f, ...l], folhaK: [q * sm(a / (a + b + 1e-6), 0.47, 0.6), 1] };
    });
  }
}

export function corpoChamas({ J, CX, onde, troca, folha = null }) {
  const { tris, estado, OITO, loft, placa, rocha, malha } = criarKit({ J, CX, troca, COLUNA: [[fy(512), 'Hips'], [fy(470), 'Spine'], [fy(410), 'Spine1'], [fy(345), 'Spine2'], [9, 'Spine2']] });
  const naFolha = criarPose(new Map(Object.entries(J).map(([n, i]) => { const k = base(n), m = (p) => p.clone().add(V(CX, 0, 0)); return [i, k ? new T.Matrix4().makeTranslation(...m(S[pivo(k)]).toArray()).multiply(new T.Matrix4().makeRotationFromQuaternion(GIRO[k])).multiply(new T.Matrix4().makeTranslation(...m(TP[pivo(k)]).negate().toArray())) : new T.Matrix4().makeTranslation(0, -ERGUE, 0)]; })));
  estado.folha = naFolha.abre;
  // cor do que não é pintado pela folha: [calor, couro, tom, quanto esquenta]
  const tinta = (couro = 0, tom = 0.5, calor = 0, brasa = 0) => { estado.mix = () => [calor, couro, tom, brasa]; }; tinta();
  let onde_ = null; const nova = (parte, f) => { onde_ = parte; const n = tris.length; f(); for (let i = n; i < tris.length; i++) { const t = tris[i]; t.parte = LADOS.test(parte) ? parte + (t[0].p.x + t[1].p.x + t[2].p.x > 3 * CX ? 'E' : 'D') : parte; } };
  const px = (p) => [(p.x - CX) * ESC, CHAO - p.y * ESC, PERFIL - p.z * ESC], pesos = (o) => new Map(Object.entries(o).filter(([, x]) => x > 0.004).map(([n, x]) => { if (J[n] === undefined) throw new Error('osso ' + n); return [J[n], x]; }));
  const lado = (x) => (x > 0 ? 'Left' : 'Right');
  /** Pesos que mudam com a altura: [[y, osso], …] de cima para baixo, com passagem de `r` px para cada lado. */
  const porAltura = (...l) => (p) => { const [x, y] = px(p), s = lado(x), o = {}; let resto = 1; for (let i = 0; i < l.length; i++) { const k = i + 1 < l.length ? sm(y, l[i + 1][0] - (l[i + 1][2] || 16), l[i + 1][0] + (l[i + 1][2] || 16)) : 0, n = l[i][1].replace('*', s); o[n] = (o[n] || 0) + resto * (1 - k); resto *= k; } return pesos(o); };
  const BRACO = porAltura([0, '*Arm'], [448, '*ForeArm', 22]), ANTE = porAltura([0, '*Arm'], [446, '*ForeArm', 14], [562, '*Hand', 10]), PERNA = porAltura([0, 'Hips'], [536, '*UpLeg', 26], [768, '*Leg', 24], [962, '*Foot', 12]);
  const par = { par: true }, so = { par: false }, D = (l, w) => l.map((k) => Object.assign(dq(k), typeof w === 'string' || w ? { w } : {}));
  const H = (l) => l.map((k) => hq(k)), esp = ([d, y, p]) => [-d, y, p], esps = (l) => l.flatMap((k) => (k[0] ? [k, esp(k)] : [k]));
  const casco = (peca, tag, l, w, o = so) => rocha(peca, tag, D(l), w, o);
  /** Bloco face a face com a outra metade espelhada na mesma peça: os nomes com d = 0 são do eixo. */
  const dupla = (peca, tag, P, faces, w, o = {}) => {
    if (Object.values(P).every(([d]) => d)) return malha(peca, tag, Object.fromEntries(Object.entries(P).map(([n, k]) => [n, dq(k)])), faces, w, { par: true, ...o }); // nada no eixo: duas peças
    const Q = {}; for (const [n, k] of Object.entries(P)) { Q[n] = dq(k); if (k[0]) Q[n + '~'] = dq(esp(k)); }
    malha(peca, tag, Q, [...faces, ...faces.map((f) => f.split(' ').map((n) => (/^[+@-]/.test(n) || !P[n][0] ? n : n + '~')).join(' ')).filter((f, i) => f !== faces[i])], w, { par: false, ...o });
  };
  const bloco = (peca, tag, P, faces, w, o) => malha(peca, tag, Object.fromEntries(Object.entries(P).map(([n, k]) => [n, dq(k)])), faces, w, { ...so, ...o });
  /** Tronco e cintos: anel fechado a partir da metade esquerda, [d, p] da frente para as costas; `dy` inclina o anel. */
  const anel = (y, l, w, dy = () => 0) => { const m = [...l, ...l.slice().reverse().filter(([d]) => d).map(([d, p]) => [-d, p])]; return [m.map(([d, p]) => dq([d, y + dy(d, p), p])), w]; };
  const oito = (d, y, p, a, b, w, { c = 0.5, dy = () => 0 } = {}) => [OITO(c).map(([u, v]) => dq([d + u * a, y + dy(u, v), p - v * b])), w];
  /** Tubo por uma lista [d, y, p, raio de lado, raio de cima, pesos], com `cima` apontando para as costas do dedo. */
  const SEIS = [[1, -0.42], [0.96, 0.42], [0, 1], [-0.96, 0.42], [-1, -0.42], [0, -0.95]];
  const tubo = (peca, tag, l, cima, o = so, perfil = SEIS) => { const c = l.map((k) => dq(k)); loft(peca, tag, l.map(([, , , ra, rb, w], i) => { const t = c[Math.min(i + 1, c.length - 1)].clone().sub(c[Math.max(i - 1, 0)]).normalize(), U = cima.clone().cross(t).normalize(), W = t.clone().cross(U); return [perfil.map(([a, b]) => c[i].clone().addScaledVector(U, a * ra / ESC).addScaledVector(W, b * rb / ESC)), w]; }), o); };
  /** Pano recortado: contorno [u, y] cortado em faixas de altura, para dobrar; `em(u, y)` dá o ponto [d, y, p]. `furos`: rasgos, cada um dentro de uma faixa. */
  function pano(peca, tag, contorno, faixas, em, w, { furos = [], cols = [], esp: g = 3, o = so, fora = null } = {}) {
    const corta = (l, y0, acima) => { const s = []; l.forEach((a, i) => { const b = l[(i + 1) % l.length], da = acima ? y0 - a[1] : a[1] - y0, db = acima ? y0 - b[1] : b[1] - y0; if (da >= 0) s.push(a); if (da * db < 0) { const t = da / (da - db); s.push([a[0] + (b[0] - a[0]) * t, y0]); } }); return s; };
    const F = [], nome = ([u, y]) => u.toFixed(3) + '_' + y.toFixed(3), pts = new Map(), arestas = new Map(), tri = [];
    const colunas = [-1e3, ...cols, 1e3], vira = (l) => l.map(([a, b]) => [b, a]);
    for (let i = 0; i + 1 < faixas.length; i++) for (let c = 0; c + 1 < colunas.length; c++) {
      let l = corta(corta(contorno, faixas[i + 1], true), faixas[i], false); l = vira(corta(corta(vira(l), colunas[c + 1], true), colunas[c], false)); if (l.length < 3) continue;
      const limpa = l.filter((a, k) => nome(a) !== nome(l[(k + 1) % l.length])), buracos = furos.filter((f) => f.every(([u, y]) => y > faixas[i] && y < faixas[i + 1] && u > colunas[c] && u < colunas[c + 1])), v = (q) => q.map(([u, y]) => new T.Vector2(u, y)), todos = [...limpa, ...buracos.flat()]; if (limpa.length < 3) continue;
      for (const f of T.ShapeUtils.triangulateShape(v(limpa), buracos.map(v))) { const q = f.map((k) => todos[k]); const ar = (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[2][0] - q[0][0]) * (q[1][1] - q[0][1]); if (Math.abs(ar) < 1e-3) continue; tri.push(ar > 0 ? q : [q[0], q[2], q[1]]); }
    }
    for (const t of tri) for (const q of t) pts.set(nome(q), q);
    // vértices que caem no meio de uma aresta da célula vizinha: a aresta é partida ali, para não abrir fresta
    const lista = [...pts.values()], parte = (t) => { for (let k = 0; k < 3; k++) { const a = t[k], b = t[(k + 1) % 3], c = t[(k + 2) % 3], e = Math.abs(a[1] - b[1]) < 1e-6 ? 0 : Math.abs(a[0] - b[0]) < 1e-6 ? 1 : -1; if (e < 0) continue; const m = lista.find((q) => Math.abs(q[1 - e] - a[1 - e]) < 1e-6 && (q[e] - a[e]) * (q[e] - b[e]) < -1e-6); if (m) return [...parte([a, m, c]), ...parte([m, b, c])]; } return [t]; };
    const T2 = tri.flatMap(parte), N = new Map();
    const P3 = (q) => dq(em(q[0], q[1])); for (const t of T2) { const [a, b, c] = t.map(P3), n = b.clone().sub(a).cross(c.clone().sub(a)); for (const q of t) N.set(nome(q), (N.get(nome(q)) || V()).add(n)); }
    let s = 1; { const m = V(); for (const n of N.values()) m.add(n); const f = fora ? V(...fora) : P3(lista[0]).setY(0); if (m.dot(f) < 0) s = -1; }
    const Q = {}, L = []; for (const [n, q] of pts) { const a = P3(q), k = N.get(n).clone().normalize().multiplyScalar(s * g / 2 / ESC); Q['a' + n] = a.clone().add(k); Q['b' + n] = a.clone().sub(k); }
    for (const t of T2) { const k = t.map(nome); L.push(k.map((n) => 'a' + n).join(' '), k.map((n) => 'b' + n).join(' ')); k.forEach((n, i) => { const m = k[(i + 1) % 3], c = n < m ? n + ' ' + m : m + ' ' + n; arestas.set(c, (arestas.get(c) || 0) + 1); }); }
    for (const [c, n] of arestas) if (n === 1) { const [a, b] = c.split(' '); L.push(`a${a} a${b} b${b} b${a}`); }
    malha(peca, tag, Q, L, w, o);
  }
  /** Corrente: elos em sequência por um caminho [d, y, p]; cada elo é um anel achatado, virado em relação ao anterior. */
  function corrente(peca, caminho, passo, w, { la = 6.6, fio = 2.5, comp = 1.62, gira = 0 } = {}) {
    const c = new T.CatmullRomCurve3(caminho.map((k) => dq(k)), false, 'centripetal'), n = Math.max(2, Math.round(c.getLength() * ESC / passo)); let U = null;
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n, o = c.getPointAt(u), t = c.getTangentAt(u); U = U ? U.addScaledVector(t, -U.dot(t)).normalize() : V(0, 1, 0).cross(t).lengthSq() > 0.05 ? V(0, 1, 0).cross(t).normalize() : V(1, 0, 0).addScaledVector(t, -t.x).normalize();
      const a = (i % 2 ? 90 : 0) + gira, A = U.clone().applyAxisAngle(t, (a + 25) * GRAU), B = t.clone().cross(A), L = passo * comp / 2, secoes = [];
      for (let k = 0; k < 8; k++) { const g = (k + 0.5) / 8 * 2 * Math.PI, x = Math.sign(Math.cos(g)) * (L - la) + Math.cos(g) * la, y = Math.sin(g) * la, r = V().addScaledVector(t, Math.cos(g)).addScaledVector(A, Math.sin(g)), m = o.clone().addScaledVector(t, x / ESC).addScaledVector(A, y / ESC); secoes.push([[1, 0], [0, 1], [-1, 0], [0, -1]].map(([e, f]) => m.clone().addScaledVector(r, e * fio / ESC).addScaledVector(B, f * fio / ESC))); }
      moldura_(peca, secoes, w);
    }
  }
  const moldura_ = (peca, secoes, w) => { // anel de seções fechadas, com o lado de fora sempre para fora
    const P = {}, L = [], n = secoes.length; secoes.forEach((s, i) => s.forEach((q, k) => { P[`${i}_${k}`] = q; })); for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) L.push(`${i}_${k} ${i}_${(k + 1) % 4} ${(i + 1) % n}_${(k + 1) % 4} ${(i + 1) % n}_${k}`);
    malha(peca, 'elo', P, L, w, so);
  };

  // ==================== CABEÇA ====================
  const M = Object.fromEntries(Object.entries({
    T: [0, 390, 1609], C1: [0, 470, 1587], SB: [0, 557, 1579], NV: [0, 600, 1588], N1: [0, 675, 1603], N2: [0, 733, 1619],
    S1: [40, 495, 1615], S2: [28, 527, 1595], M1: [68, 478, 1635], MB: [72, 498, 1641], B1: [46, 535, 1614], B2: [20, 562, 1589], E1: [22, 590, 1604],
    H: [116, 446, 1696], H1: [94, 478, 1672], K: [80, 512, 1651], BE: [62, 556, 1629], E0: [90, 545, 1664], H2: [111, 507, 1695],
    L1: [45, 592, 1621], L2: [73, 577, 1646], CK1: [50, 602, 1622], CK2: [82, 590, 1660], CK3: [113, 562, 1701], EA: [113, 535, 1707], EP: [144, 504, 1775], EM: [128, 545, 1735], EL: [123, 588, 1757], EF: [108, 594, 1729],
    J0: [98, 606, 1712], J1: [106, 650, 1744], J2: [104, 622, 1738], JM: [82, 652, 1692], JL: [88, 672, 1712], JB: [35, 725, 1639], CV1: [63, 612, 1643], CV2: [44, 650, 1635],
    MZ1: [28, 600, 1608], MZ2: [25, 645, 1610], FG: [16, 742, 1616], FI: [15, 692, 1615], NS1: [14, 640, 1602], NS2: [11, 720, 1623],
  }).map(([n, k]) => [n, hq(k)]));
  nova('cabeca', () => {
    dupla('cabeca', 'elmo', M, ['T C1 S1', 'C1 SB S2', 'C1 S2 S1', 'S1 M1 MB B1 S2', 'S2 B1 B2 SB', 'SB B2 E1 NV', 'H H1 K H2', 'H1 MB K', 'MB B1 K', 'B1 B2 BE K', 'B2 E1 BE', 'K BE E0', 'K E0 H2', 'E1 BE E0 L2 L1', 'L1 E1 MZ1 CK1', 'L1 L2 CK2 CK1', 'L2 E0 CK3 CK2', 'E0 H2 EA CK3', 'EA EP EM CK3', 'EP EL EM', 'CK3 EM EL EF', 'CK2 CK3 EF J0', 'CK2 J0 JM CV1', 'J0 EF J2 JM', 'J2 J1 JM', 'J1 JL JM', 'JL JB JM', 'JB CV2 JM', 'CV2 CV1 JM', 'CK1 CV1 CK2', 'CK1 MZ1 MZ2 CV2 CV1', 'MZ2 FG JB CV2', 'MZ2 FI FG', 'NV E1 MZ1 NS1', 'MZ1 MZ2 FI NS1', 'NV NS1 N1', 'N1 NS1 NS2 N2', 'NS1 FI NS2'], 'Head', { funda: 0.07 });
  });
  // aro de pedra na nuca, onde o fogo nasce
  nova('nuca', () => dupla('cabeca', 'nuca', Object.fromEntries(Object.entries({ a0: [0, 584, 1858], a1: [54, 588, 1846], a2: [92, 612, 1772], b0: [0, 612, 1872], b1: [58, 618, 1858], b2: [97, 640, 1786], c0: [0, 624, 1858], c1: [54, 630, 1846], c2: [90, 646, 1782], d0: [0, 596, 1800], d1: [40, 600, 1790], d2: [74, 612, 1752], e0: [0, 624, 1800], e1: [40, 630, 1790], e2: [72, 640, 1760] }).map(([n, k]) => [n, hq(k)])), ['a0 a1 b1 b0', 'a1 a2 b2 b1', 'b0 b1 c1 c0', 'b1 b2 c2 c1', 'a0 a1 d1 d0', 'a1 a2 d2 d1', 'c0 c1 e1 e0', 'c1 c2 e2 e1', 'd0 d1 e1 e0', 'd1 d2 e2 e1', 'a2 b2 c2 e2 d2'], 'Head', { funda: 0 }));
  nova('pescoco', () => { const r = (y, l) => { const [, yb] = hq([0, y, 0]); return anel(yb, l.map(([x, p]) => { const k = hq([x, y, p]); return [k[0], k[2]]; }), (p) => { const y = px(p)[1], k = sm(y, 196, 236); return pesos({ Head: 1 - k, Neck: k }); }); }; loft('cabeca', 'pescoco', [r(600, [[0, 1720], [56, 1735], [86, 1780], [60, 1838], [0, 1852]]), r(650, [[0, 1712], [58, 1728], [90, 1785], [62, 1850], [0, 1866]]), r(705, [[0, 1702], [62, 1722], [97, 1790], [70, 1868], [0, 1890]]), r(770, [[0, 1700], [68, 1722], [106, 1796], [80, 1890], [0, 1916]]), r(815, [[0, 1696], [72, 1722], [112, 1800], [84, 1900], [0, 1926]])], so); });

  // ==================== CABELO DE FOGO ====================
  // o tom vem todo da folha; os pesos levam cada língua ao seu osso, e o miolo ao osso `Fogo`
  const FG = (osso, y0, y1) => (p) => { const y = 390 + (px(p)[1] - 94) * E, k = osso ? sm(y, y1, y0) : 0, h = sm(y, 545, 600); return pesos({ [osso || 'Fogo']: osso ? k : 1 - h, ...(osso ? { Fogo: (1 - k) * (1 - h) } : {}), Head: osso ? (1 - k) * h : h }); };
  nova('fogo', () => {
    tinta(0, 0.5, 0.8); const L = (tag, l, w) => casco('crista', tag, H(l), w);
    L('fogo', [...esps([[92, 600, 1745], [60, 585, 1848], [74, 560, 1674], [118, 522, 1722], [88, 520, 1880], [128, 455, 1745], [92, 440, 1884], [86, 470, 1700], [104, 382, 1762], [70, 382, 1888], [68, 400, 1655], [44, 340, 1800]]), [0, 583, 1858], [0, 525, 1892], [0, 445, 1896], [0, 372, 1900], [0, 480, 1622], [0, 405, 1640]], FG());
    L('fogo', [...esps([[100, 420, 1740], [70, 400, 1884], [62, 420, 1660], [58, 345, 1790], [40, 345, 1726], [48, 340, 1880]]), [0, 326, 1790], [0, 318, 1882], [0, 350, 1722], [0, 378, 1664], [0, 400, 1900], [-28, 306, 1838], [30, 285, 1880]], FG());
    const lingua = (tag, osso, y0, y1, ...cascos) => cascos.forEach((l) => L('lingua' + tag, l, FG(osso, y0, y1)));
    lingua('A', 'FogoTopo', 250, 350, [[-44, 338, 1790], [78, 350, 1800], [-36, 345, 1884], [84, 356, 1892], [22, 262, 1902], [74, 264, 1906], [64, 325, 1934], [28, 300, 1932], [-10, 300, 1840]], [[20, 266, 1900], [75, 266, 1904], [66, 292, 1932], [30, 285, 1928], [26, 262, 1912], [72, 262, 1914], [18, 205, 1948]]);
    lingua('B', 'FogoDir', 300, 400, [[-128, 340, 1750], [-84, 340, 1748], [-86, 345, 1788], [-122, 345, 1790], [-126, 405, 1725], [-60, 372, 1722], [-66, 392, 1815], [-120, 415, 1806]], [[-128, 341, 1752], [-85, 341, 1750], [-88, 346, 1786], [-121, 346, 1788], [-82, 283, 1812]]);
    lingua('C', 'FogoFrente', 290, 370, [[-58, 326, 1740], [-28, 306, 1738], [-30, 312, 1778], [-56, 332, 1778], [-74, 368, 1716], [-8, 345, 1716], [-16, 345, 1796], [-74, 368, 1794], [-24, 278, 1775]]);
    lingua('D', 'FogoEsq', 310, 410, [[110, 352, 1752], [147, 360, 1754], [146, 360, 1790], [111, 354, 1790], [80, 376, 1735], [132, 412, 1732], [130, 414, 1812], [80, 384, 1812]], [[110, 353, 1754], [147, 360, 1756], [146, 359, 1788], [111, 355, 1788], [123, 290, 1812]]);
    lingua('F', 'FogoFrente', 340, 400, [[-24, 392, 1646], [42, 392, 1646], [-32, 404, 1702], [48, 404, 1702], [6, 366, 1698], [8, 320, 1707]]);
    lingua('G', 'FogoOrelhaDir', 420, 520, [[-170, 447, 1774], [-130, 430, 1770], [-134, 432, 1812], [-166, 450, 1812], [-120, 400, 1762], [-114, 524, 1742], [-114, 524, 1812], [-120, 420, 1822]], [[-170, 448, 1775], [-131, 430, 1772], [-135, 432, 1810], [-166, 450, 1810], [-159, 384, 1800]]);
    lingua('H', 'FogoOrelhaEsq', 430, 525, [[168, 462, 1774], [140, 442, 1770], [140, 443, 1814], [165, 464, 1812], [126, 420, 1762], [114, 528, 1742], [114, 528, 1812], [126, 440, 1822]], [[168, 462, 1775], [141, 443, 1771], [141, 444, 1812], [165, 464, 1811], [163, 407, 1800]]);
    lingua('I', 'FogoTras', 400, 480, [[-42, 418, 1896], [46, 418, 1896], [-38, 482, 1892], [42, 482, 1892], [-20, 440, 1940], [26, 446, 1940], [0, 415, 1915], [8, 378, 1962]], [[-46, 484, 1880], [42, 484, 1880], [-42, 562, 1864], [38, 562, 1864], [-20, 540, 1900], [22, 540, 1900], [-6, 496, 1933]]); tinta();
  });

  // ==================== TRONCO ====================
  nova('tronco', () => {
    const w = undefined, c = (y, l) => anel(y, l, (p) => coluna_(p));
    loft('tronco', 'tronco', [c(500, [[0, 922], [48, 928], [84, 960], [92, 1005], [82, 1056], [46, 1084], [0, 1088]]), c(462, [[0, 926], [44, 931], [78, 960], [87, 1005], [78, 1052], [44, 1080], [0, 1083]]), c(436, [[0, 926], [42, 931], [74, 958], [82, 1005], [74, 1050], [42, 1078], [0, 1080]]), c(412, [[0, 924], [46, 930], [82, 958], [92, 1005], [82, 1056], [46, 1084], [0, 1085]]),
      c(382, [[0, 920], [52, 925], [94, 950], [107, 1005], [97, 1066], [55, 1098], [0, 1094]]), c(335, [[0, 917], [60, 920], [103, 944], [117, 1008], [108, 1076], [62, 1111], [0, 1104]]), c(292, [[0, 927], [60, 932], [105, 956], [120, 1014], [111, 1080], [64, 1116], [0, 1106]]), c(256, [[0, 938], [55, 948], [98, 974], [116, 1020], [104, 1076], [60, 1108], [0, 1098]]), c(226, [[0, 962], [45, 966], [80, 990], [94, 1022], [82, 1056], [48, 1082], [0, 1080]]), c(196, [[0, 984], [28, 986], [44, 1000], [48, 1022], [42, 1044], [25, 1056], [0, 1058]])], so);
    // peitoral: chapa grande com a quina no meio e a borda de baixo em V
    const chapa = (tag, P, faces, o = {}) => dupla('tronco', tag, P, faces, (p) => coluna_(p), { funda: -0.05, frente: [0, 0, 1], ...o });
    chapa('peito', { A0: [0, 279, 928], A1: [30, 268, 932], A2: [58, 252, 946], A3: [88, 250, 966], B0: [0, 312, 912], B1: [42, 300, 917], B2: [80, 288, 934], B3: [104, 292, 956], C0: [0, 344, 905], C1: [28, 334, 909], C2: [58, 324, 915], C3: [90, 318, 934], C4: [108, 316, 956] }, ['A0 A1 B1 B0', 'A1 A2 B2 B1', 'A2 A3 B3 B2', 'B0 B1 C1 C0', 'B1 B2 C2 C1', 'B2 B3 C4 C3', 'B2 C3 C2']);
    chapa('costela', { A0: [0, 340, 912], A1: [34, 326, 915], A2: [72, 316, 926], A3: [108, 312, 958], B0: [0, 410, 911], B1: [30, 392, 916], B2: [48, 398, 920], B3: [82, 414, 940], B4: [100, 400, 966], C2: [66, 360, 920], C3: [110, 356, 962] }, ['A0 A1 B1 B0', 'A1 A2 C2 B1', 'C2 B2 B1', 'A2 A3 C3 C2', 'C2 C3 B4 B3', 'C2 B3 B2']);
    chapa('ventre', { A0: [0, 398, 916], A1: [34, 382, 920], A2: [60, 392, 930], A3: [78, 408, 950], B0: [0, 453, 915], B1: [22, 436, 920], B2: [40, 424, 924], B3: [56, 430, 932], B4: [68, 420, 944] }, ['A0 A1 B1 B0', 'A1 B2 B1', 'A1 A2 B3 B2', 'A2 A3 B4 B3']);
    chapa('escama', { A0: [0, 440, 919], A1: [30, 420, 923], A2: [60, 418, 936], B0: [0, 476, 918], B1: [26, 462, 922], B2: [50, 456, 932], B3: [66, 446, 946] }, ['A0 A1 B1 B0', 'A1 A2 B2 B1', 'A2 B3 B2']);
    // costas: duas chapas de cada lado da rachadura
    const dorso = (tag, P, faces) => dupla('tronco', tag, P, faces, (p) => coluna_(p), { funda: -0.05, frente: [0, 0, -1] });
    dorso('dorso', { A0: [0, 192, 1066], A1: [42, 196, 1056], A2: [74, 224, 1076], A3: [98, 236, 1072], B0: [0, 254, 1108], B1: [22, 226, 1100], B2: [40, 268, 1118], B3: [100, 262, 1090], B4: [66, 222, 1090] }, ['A0 A1 B4 B1', 'A0 B1 B0', 'B1 B4 B2 B0', 'A1 A2 B4', 'A2 A3 B3 B4', 'B4 B3 B2']);
    dorso('asa', { A0: [50, 276, 1121], A1: [84, 262, 1106], A2: [113, 268, 1080], B0: [42, 296, 1121], B1: [70, 345, 1121], B2: [116, 318, 1078], C0: [46, 330, 1120], C1: [18, 390, 1101], C2: [62, 422, 1088], C3: [100, 392, 1062], C4: [114, 352, 1058], M: [84, 372, 1106] }, ['A0 A1 B1 B0', 'A1 A2 B2 B1', 'B0 B1 C0', 'C0 B1 M C1', 'C1 M C2', 'M C3 C2', 'M B1 B2 C4 C3']);
    dorso('espinha', { A0: [0, 252, 1108], A1: [26, 262, 1115], A2: [36, 272, 1117], B0: [0, 330, 1112], B1: [28, 326, 1117], C0: [0, 386, 1098], C1: [12, 386, 1100] }, ['A0 A1 B1 B0', 'A1 A2 B1', 'B0 B1 C1 C0']);
  });
  // gola de pedra em lascas
  nova('gola', () => {
    const K = [[0, 262, 288, 932, 926], [14, 250, 283, 933, 928], [30, 249, 276, 938, 933], [44, 236, 268, 946, 940], [56, 222, 258, 958, 950], [67, 205, 250, 974, 964], [72, 203, 240, 996, 990], [66, 202, 228, 1020, 1018], [54, 200, 216, 1040, 1044]];
    const P = {}; K.forEach(([d, a, b, pa, pb], i) => { P['a' + i] = [d, a, pa]; P['b' + i] = [d * 1.05, b, pb]; const g = i < 4 ? 9 : 15; P['c' + i] = [Math.max(0, d * 0.96 - g * Math.min(1, d / 40)), a + 1, pa + (d < 50 ? 12 : 4)]; P['d' + i] = [Math.max(0, d - g * Math.min(1, d / 40)), b - 4, pb + (d < 50 ? 14 : 4)]; });
    const L = []; for (let i = 1; i < K.length; i++) { const h = i - 1; L.push(`a${h} a${i} b${i} b${h}`, `a${h} c${h} c${i} a${i}`, `c${h} d${h} d${i} c${i}`, `b${h} b${i} d${i} d${h}`); } L.push('a8 b8 d8 c8'); dupla('tronco', 'gola', P, L, 'Spine2:.8 Neck:.2', { funda: 0 });
  });
  // ==================== OMBROS ====================
  const OE = { par: false }, ESQ = 'LeftOmbreira', DIR = 'RightOmbreira', RE = 'LeftOmbreira:.35 LeftShoulder:.65', RD = 'RightOmbreira:.35 RightShoulder:.65'; const pw = (t) => (p) => pesos(Object.fromEntries(t.split(' ').map((q) => { const [n, x = 1] = q.split(':'); return [n, +x]; })));
  // aro de pedra em volta do ombro: perfil no plano de lado, extrudado para fora
  const aro = (s, w, aneis, topo) => {
    const F = [[1013, 192], [1045, topo], [1082, 194], [1110, 214], [1121, 250], [1131, 280], [1118, 312], [1086, 322], [1045, 328], [1004, 322], [966, 312], [957, 272], [972, 246], [984, 212]];
    loft('ombreiras', 'aro', aneis.map(([d, kt, kb, kp]) => [F.map(([p, y]) => dq([s * d, y < 258 ? 258 - (258 - y) * kt : 258 + (y - 258) * kb, 1045 + (p - 1045) * kp])), w]), so); // [d, quanto do topo, quanto da base, largura]
  };
  nova('aro', () => { aro(1, pw(RE), [[75, 0.3, 0.2, 0.7], [79, 0.5, 0.34, 0.84], [87, 0.87, 0.56, 0.96], [96, 1, 0.84, 1], [112, 0.76, 1, 0.98], [128, 0.5, 0.96, 0.9]], 183); aro(-1, pw(RD), [[84, 0.2, 0.05, 0.72], [88, 0.38, 0.2, 0.86], [99, 0.76, 0.6, 0.96], [111, 1, 0.84, 1], [124, 0.6, 0.9, 0.95], [134, 0.4, 0.84, 0.86]], 195); });
  // ombro direito: pedregulho com três espinhos e aba em ponta
  nova('ombro', () => {
    const w = pw(DIR), O = (tag, l) => casco('ombreiras', tag, l.map(esp), w), ambos = (l) => l.flatMap(([d, y, p]) => (p === 1045 ? [[d, y, p]] : [[d, y, p], [d, y, 2090 - p]]));
    O('ombro', ambos([[108, 226, 1012], [136, 226, 1022], [160, 236, 1022], [186, 256, 1028], [195, 284, 1018], [192, 308, 1012], [106, 252, 974], [148, 262, 968], [140, 278, 962], [170, 286, 976], [108, 306, 974], [152, 312, 976], [130, 226, 1045], [196, 280, 1045]]));
    O('aba', ambos([[112, 308, 984], [150, 312, 974], [190, 306, 1008], [146, 330, 972], [186, 334, 994], [208, 340, 1034], [120, 318, 984], [180, 338, 1004]]));
    O('espinho', [[206, 231, 1045], [174, 252, 1028], [174, 252, 1062], [190, 282, 1028], [190, 282, 1062], [168, 268, 1045]]); O('espinho', [[158, 214, 1045], [164, 242, 1032], [164, 242, 1058], [140, 230, 1030], [140, 230, 1060]]);
  });
  // crânio do ombro esquerdo: lados da frente e de trás iguais em volta de p = 1053
  const tras = (p) => 1053 + (1053 - p) * (1 - 0.0017 * Math.abs(1053 - p)), dois = (l) => l.flatMap(([d, y, p]) => (p === 1053 ? [[d, y, p]] : [[d, y, p], [d, y, tras(p)]])), CR = pw(ESQ), QX = pw('Queixo'), C = (tag, l, w = CR) => casco('ombreiras', tag, l, w), C2 = (tag, l, w = CR) => { C(tag, l, w); C(tag, l.map(([d, y, p]) => [d, y, tras(p)]), w); };
  nova('cranio', () => {
    C('cranio', dois([[96, 224, 992], [104, 206, 1012], [136, 195, 1018], [112, 238, 978], [150, 232, 984], [176, 230, 1000], [150, 200, 1022], [186, 206, 1034], [186, 226, 1016], [196, 232, 1036], [190, 210, 1053], [200, 224, 1053]]));
    C2('sobrancelha', [[104, 206, 992], [146, 226, 978], [168, 214, 996], [140, 204, 1000], [188, 226, 1016], [202, 226, 1044], [205, 216, 1053], [196, 212, 1053], [176, 208, 1012], [196, 223, 1046]]);
    C('nariz', dois([[199, 216, 1053], [212, 228, 1045], [218, 242, 1053], [204, 232, 1041], [206, 240, 1044]]));
    C('maxila', dois([[100, 232, 984], [111, 228, 984], [100, 243, 970], [135, 247, 972], [147, 232, 990], [165, 246, 988], [175, 240, 1004], [197, 238, 1032], [178, 247, 1006], [196, 249, 1024], [208, 247, 1040], [214, 247, 1053], [104, 254, 984], [137, 260, 984], [172, 258, 1006], [192, 258, 1024], [204, 258, 1040], [208, 256, 1053]]));
    for (const [d, y, p, r] of [[173, 271, 1010, 7], [192, 271, 1025, 7], [205, 270, 1038, 6.5]]) C2('dente', [[d + 1, y, p], [d - 9, 250, p - r], [d + 4, 250, p - r + 3], [d + 4, 250, p + r], [d - 9, 250, p + r]]);
    C2('dente', [[137, 263, 985], [128, 250, 976], [146, 250, 978], [146, 250, 994], [128, 250, 994]]); C('dente', dois([[215, 256, 1053], [204, 246, 1045], [214, 244, 1046], [204, 246, 1053]]));
    C2('chifrinho', [[222, 201, 981], [196, 222, 1000], [204, 236, 1000], [178, 226, 994], [184, 240, 990], [190, 224, 984], [156, 232, 1006]]);
    C2('espinho', [[120, 174, 1011], [111, 202, 1006], [137, 197, 1008], [112, 200, 1024], [134, 194, 1024]]);
    C('chifre', [[149, 204, 1026], [187, 214, 1030], [149, 204, 1072], [187, 214, 1070], [160, 168, 1038], [187, 170, 1041], [160, 168, 1063], [187, 170, 1062], [177, 171, 1051], [178, 208, 1051]]); C('chifre', [[160, 169, 1037.5], [187, 170.5, 1040.5], [160, 169, 1063.5], [187, 170.5, 1062.5], [177.5, 172, 1051], [155, 120, 1048]]);
    // brasa dentro da boca
    C('brasa', dois([[104, 244, 984], [104, 296, 984], [150, 250, 992], [150, 290, 992], [178, 250, 1014], [182, 292, 1014], [200, 250, 1036], [204, 294, 1036], [206, 252, 1053], [212, 294, 1053]]));
  });
  nova('queixo', () => {
    C('queixo', dois([[150, 288, 990], [176, 292, 1004], [194, 298, 1022], [208, 300, 1040], [219, 302, 1053], [148, 314, 986], [170, 316, 1000], [180, 332, 1008], [200, 324, 1022], [226, 347, 1053], [150, 300, 1000]]), QX);
    C2('queixo', [[104, 270, 984], [122, 274, 974], [152, 273, 990], [165, 290, 996], [128, 325, 970], [106, 310, 962], [150, 306, 976], [172, 316, 1002], [104, 306, 990], [150, 318, 990]], QX);
    C2('presa', [[188, 279, 1016], [180, 298, 1006], [194, 300, 1018], [190, 306, 1028], [176, 300, 1022], [196, 312, 1016]], QX); C2('presa', [[205, 281, 1033], [198, 299, 1026], [206, 300, 1028], [208, 302, 1041], [196, 299, 1040]], QX);
    C('presa', dois([[233, 280, 1053], [208, 298, 1041], [222, 306, 1044], [219, 314, 1053], [206, 298, 1053]]), QX);
  });
  // lamelas do braço, iguais nos dois
  nova('lamela', () => {
    const w = (p) => { const [x, y] = px(p), s = lado(x), k = 0.25 * (1 - sm(y, 340, 352)); return pesos({ [s + 'Arm']: 1 - k, [s + 'Ombreira']: k }); }, o = { w, par: true, esp: 0.026, bisel: 0.008, oca: true, eixo: pz(1048), centro: 150 / ESC };
    const fila = (l) => l.map((k) => dq(k).toArray());
    placa('ombreiras', 'lamela', [fila([[126, 316, 1000], [150, 312, 990], [172, 318, 1002], [184, 322, 1024], [187, 324, 1051], [184, 322, 1078], [172, 318, 1096], [150, 312, 1102], [130, 316, 1098]]), fila([[146, 350, 986], [168, 353, 986], [190, 358, 1000], [201, 360, 1026], [205, 364, 1052], [201, 360, 1078], [190, 358, 1096], [168, 353, 1104], [148, 350, 1102]])], o);
    placa('ombreiras', 'lamela', [fila([[150, 346, 1002], [168, 344, 994], [182, 350, 1006], [192, 354, 1026], [195, 357, 1052], [192, 354, 1076], [182, 350, 1094], [168, 344, 1100], [152, 346, 1096]]), fila([[160, 376, 994], [178, 378, 994], [196, 382, 1006], [204, 382, 1028], [208, 388, 1053], [204, 382, 1078], [196, 382, 1092], [178, 378, 1100], [162, 376, 1098]])], o);
  });
  nova('braco', () => {
    loft('braco', 'braco', [oito(136, 262, 1046, 34, 38, '~'), oito(142, 300, 1046, 37, 40, '~'), oito(147, 345, 1047, 36, 38, '~'), oito(155, 385, 1048, 36, 38, '~'), oito(162, 415, 1050, 35, 38, '~'), oito(177, 446, 1048, 34, 36, '~'), oito(184, 466, 1044, 30, 32, '~')].map(([l]) => [l, BRACO]), par);
    const faixa = (y, k) => oito(152, y, 1048, 39 * k, 40 * k, BRACO, { dy: (u) => -u * 10 })[0]; loft('braco', 'correia', [[faixa(362, 0.94), BRACO], [faixa(362, 1.05), BRACO], [faixa(384, 1.05), BRACO], [faixa(384, 0.94), BRACO]], { ...par, cinta: true });
  });
  // ==================== ANTEBRAÇOS ====================
  nova('antebraco', () => {
    const OT = (l) => l.map(([d, y, p, a, b]) => oito(d, y, p, a, b, ANTE));
    loft('antebracoD', 'antebraco', OT([[-187, 444, 1044, 34, 38], [-187, 458, 1043, 47, 43], [-190, 482, 1036, 44, 38], [-198, 504, 1028, 37, 34], [-206, 526, 1020, 31, 31], [-211, 548, 1014, 26, 30], [-212, 568, 1010, 24, 29]]), so);
    loft('antebracoE', 'antebraco', OT([[185, 444, 1044, 34, 38], [186, 457, 1042, 45, 43], [191, 480, 1034, 42, 38], [201, 502, 1026, 34, 34], [210, 524, 1018, 29, 31], [214, 546, 1014, 25, 30], [216, 566, 1012, 23, 29]]), so);
    const w = ANTE, A = (l) => casco('antebracoD', 'lasca', l, w), B = (l) => casco('antebracoE', 'lasca', l, w);
    A([[-226, 398, 1044], [-237, 436, 1030], [-238, 436, 1060], [-222, 470, 1026], [-226, 472, 1060], [-208, 432, 1014], [-206, 432, 1066], [-200, 460, 1008]]); A([[-193, 415, 1004], [-208, 424, 1006], [-184, 440, 1000], [-196, 470, 996], [-214, 452, 1006], [-196, 440, 1020]]);
    A([[-140, 452, 1026], [-148, 452, 1064], [-152, 446, 1004], [-168, 462, 996], [-150, 486, 1012], [-168, 492, 1002], [-152, 486, 1060], [-146, 470, 1040]]);
    // esquerdo: manopla de lascas, correia e punho em ponta
    B([[242, 383, 1070], [228, 420, 1044], [240, 430, 1058], [236, 440, 1082], [216, 440, 1050], [222, 470, 1060], [212, 446, 1078]]); B([[212, 403, 1030], [198, 432, 1010], [226, 424, 1030], [232, 446, 1034], [212, 440, 1050], [214, 484, 1010], [226, 480, 1030], [196, 456, 1002]]);
    B([[257, 447, 1054], [230, 452, 1036], [236, 440, 1054], [246, 476, 1052], [234, 474, 1070], [228, 480, 1040]]); B([[224, 422, 1113], [206, 436, 1072], [226, 446, 1078], [214, 462, 1096], [196, 468, 1078], [220, 474, 1084]]);
    B([[142, 455, 1024], [150, 453, 1064], [154, 448, 1006], [176, 458, 996], [152, 488, 1010], [174, 494, 996], [156, 490, 1058], [148, 470, 1040], [190, 452, 996], [192, 482, 994]]);
    const volta = (y, d, p, a, b, dy) => oito(d, y, p, a, b, w, { dy })[0], corr = (u, v) => u * -5 - v * 13;
    loft('antebracoE', 'correia', [[volta(500, 203, 1026, 27, 27, corr), w], [volta(500, 203, 1026, 39, 39, corr), w], [volta(520, 207, 1022, 37, 38, corr), w], [volta(520, 207, 1022, 25, 26, corr), w]], { ...so, cinta: true });
    bloco('antebracoE', 'punho', { a0: [186, 550, 992], a1: [204, 542, 980], a2: [230, 540, 990], a3: [248, 532, 1018], a4: [240, 546, 1040], a5: [214, 548, 1048], a6: [190, 550, 1034], b0: [187, 566, 990], b1: [208, 560, 976], b2: [238, 562, 984], b3: [252, 582, 1002], b4: [246, 574, 1040], b5: [214, 570, 1050], b6: [189, 566, 1036], c0: [194, 566, 996], c1: [209, 562, 984], c2: [230, 562, 992], c3: [238, 574, 1002], c4: [234, 570, 1034], c5: [214, 568, 1042], c6: [195, 566, 1030], d0: [193, 552, 996], d1: [206, 546, 988], d2: [226, 546, 996], d3: [236, 542, 1018], d4: [230, 550, 1034], d5: [213, 550, 1040], d6: [196, 552, 1030] },
      [0, 1, 2, 3, 4, 5, 6].flatMap((i) => { const j = (i + 1) % 7; return [`a${i} a${j} b${j} b${i}`, `b${i} b${j} c${j} c${i}`, `c${i} c${j} d${j} d${i}`, `d${i} d${j} a${j} a${i}`]; }), w, { funda: 0 });
  });
  // línguas de fogo coladas no antebraço direito e na mão esquerda
  nova('fogobraco', () => { tinta(0, 0.5, 0.8); const w = pw('RightFogoBraco'), F = (l) => casco('labaredas', 'labareda', l.flatMap(([d, y, g = 6]) => [[d, y, 1012 - g], [d, y, 1012 + g]]), w); F([[-247, 469, 1], [-240, 494, 7], [-228, 500, 12], [-226, 530, 14], [-238, 524, 8]]); F([[-251, 526, 1], [-252, 548, 6], [-240, 548, 9], [-228, 536, 13], [-228, 575, 14], [-240, 572, 8]]); tinta(); });
  nova('fogomao', () => { tinta(0, 0.5, 0.8); const w = pw('LeftFogoMao'), F = (l) => casco('labaredas', 'labareda', l.flatMap(([d, y, g = 5]) => [[d, y, 996 - g], [d, y, 996 + g]]), w); F([[265.5, 560, 0.5], [269, 586, 4], [256, 592, 5]]); F([[269, 588, 4], [263, 603, 6], [252, 609, 8], [242, 599, 9], [257, 591, 5]]); F([[256, 619, 3], [255, 608, 7], [242, 599, 10], [226, 612, 12], [226, 646, 12], [247, 645, 7]]); tinta(); });
  // ==================== MÃOS ====================
  nova('mao', () => {
    const W = '~', wm = (p) => { const s = lado(px(p)[0]); return pesos({ [s + 'Hand']: 1 }); };
    rocha('mao', 'palma', D([[194, 562, 994], [230, 560, 988], [234, 562, 1030], [198, 564, 1034], [240, 588, 960], [243, 592, 1000], [241, 590, 1034], [240, 626, 954], [242, 630, 986], [238, 624, 1023], [206, 590, 958], [206, 594, 1030], [212, 622, 956], [214, 626, 1020], [200, 574, 976], [228, 638, 966], [228, 640, 990], [226, 634, 1018]]), wm, par);
    const dedo = (n, r, r2 = r) => { const [a, b, c, e] = DEDO[n], w = (i, k = 0) => (p) => { const s = lado(px(p)[0]) + 'Hand'; return pesos(i === 0 ? { [s]: 1 - k, [s + n + 1]: k } : { [s + n + i]: 1 - k, [s + n + (i + 1)]: k }); }, m = (p, q, t) => p.map((x, i) => lerp(x, q[i], t));
      const pol = n === 'Thumb', cima = pol ? V(0.3, 0.2, 1) : V(0.55, -0.83, 0), L = [[...m(a, b, pol ? -0.35 : -0.25), r * 1.02, r2, w(0, 0.25)], [...a, r * 1.05, r2 * 1.05, w(0, 0.6)], [...m(a, b, 0.5), r, r2 * 0.98, w(1, 0)], [...b, r * 1.02, r2 * 1.02, w(1, 0.5)], [...m(b, c, 0.5), r * 0.97, r2 * 0.95, w(2, 0)], [...c, r * 0.98, r2 * 0.95, w(2, 0.5)], [...m(c, e, 0.6), r * 0.88, r2 * 0.85, w(3, 0)], [...e, r * 0.55, r2 * 0.5, w(3, 0)]];
      const cs = L.map((k) => dq(k)); let U = null; // o "lado" do dedo fica sempre ao longo da mão
      loft('mao', 'dedo', L.map(([, , , ra, rb, w], i) => { const t = cs[Math.min(i + 1, cs.length - 1)].clone().sub(cs[Math.max(i - 1, 0)]).normalize(); const e0 = pol ? V(0.75, 0.2, -0.6) : V(0, 0, 1); U = e0.addScaledVector(t, -e0.dot(t)).normalize(); const Wd = t.clone().cross(U); return [SEIS.map(([x, y]) => cs[i].clone().addScaledVector(U, x * ra / ESC).addScaledVector(Wd, -y * rb / ESC)), w]; }), par); };
    dedo('Index', 8.6, 9.5); dedo('Middle', 9, 9.8); dedo('Ring', 8.4, 9.4); dedo('Pinky', 7.6, 8.8); dedo('Thumb', 9.5, 9.5);
  });
  // ==================== CINTURA ====================
  const QUADRIL = pw('Hips');
  nova('cinto', () => {
    const E1 = (k, dp = 0) => [[0, 925 - k], [50, 930 - k], [86, 957 - k * 0.7], [96 + k, 1005], [88, 1062 + k * 0.7], [48, 1092 + k], [0, 1094 + k]], faixa = (tag, peca, k, y0, y1, dy, dy1 = dy, extra = 3) => loft(peca, tag, [anel(y0, E1(k - 15), QUADRIL, dy), anel(y0, E1(k), QUADRIL, dy), anel(y1, E1(k + extra), QUADRIL, dy1), anel(y1, E1(k - 15), QUADRIL, dy1)], { ...so, cinta: true });
    faixa('faixa', 'quadril', 3, 460, 500, (d, p) => (p < 960 ? 6 * (1 - Math.abs(d) / 90) + (d < 0 ? 0 : 8) : -4));
    faixa('cinto', 'cinturao', 8, 475, 506, (d, p) => (p < 960 ? 6 : 0));
    const incl = (d) => T.MathUtils.clamp(0.2 * d, -24, 26); faixa('cinto', 'cinturao', 11, 499, 532, (d, p) => incl(d) + (p < 960 ? (d < 0 ? 6 : 2) : -4), undefined, 4);
    // terceira correia: do meio da frente desce até o quadril direito e volta por trás
    const T3 = [[0, 528, 910], [-46, 534, 914], [-88, 541, 940], [-122, 546, 978], [-130, 548, 1012], [-122, 541, 1050], [-94, 524, 1086], [-60, 507, 1106]]; placa('cinturao', 'correia', [T3.map((k) => dq(k).toArray()), T3.map(([d, y, p], i) => dq([d * 1.03, y + 22 - (i < 2 ? 8 : 0), p]).toArray())], { w: QUADRIL, esp: 0.02, bisel: 0.006, oca: true, par: false, eixo: pz(1010) });
    // fivela e passadores
    const caixa = (tag, a, b, c, d, w = QUADRIL) => casco('cinturao', tag, [a, b, c, d].flatMap(([x, y, p, g = 7]) => [[x, y, p - g], [x, y, p + 4]]), w);
    caixa('fivela', [-61, 487, 915], [-54, 489, 915], [-58, 527, 911], [-66, 525, 911]); caixa('fivela', [-61, 487, 915], [-60, 494, 915], [-28, 502, 911], [-28, 495, 911]); caixa('fivela', [-65, 520, 911], [-66, 526, 911], [-40, 531, 909], [-38, 525, 909]); caixa('fivela', [-62, 504, 913], [-62, 509, 913], [-44, 511, 909], [-44, 506, 909]);
    caixa('passador', [2, 504, 912], [16, 508, 912], [10, 546, 908], [-6, 541, 908]); caixa('passador', [-84, 482, 943], [-70, 484, 931], [-76, 517, 927], [-88, 514, 939]); caixa('passador', [44, 492, 919], [54, 492, 921], [52, 520, 917], [44, 520, 915]); caixa('passador', [100, 505, 957], [112, 512, 975], [106, 534, 969], [96, 530, 953]);
  });
  nova('adaga', () => {
    const w = QUADRIL, C4 = (tag, a, b, u, v, k = 1) => { const A = dq(a), B = dq(b), t = B.clone().sub(A).normalize(), X1 = V(0.7, 0, 0.7).addScaledVector(t, -t.dot(V(0.7, 0, 0.7))).normalize(), Y1 = t.clone().cross(X1), l = []; for (const [c, e] of [[A, 1], [B, k]]) for (const [x, y] of OITO(0.45)) l.push(c.clone().addScaledVector(X1, x * u * e / ESC).addScaledVector(Y1, y * v * e / ESC)); rocha('cinturao', tag, l, w, so); };
    C4('pomo', [57, 431, 932], [62, 446, 938], 9, 9, 1); C4('pomo', [55, 424, 930], [57, 432, 932], 4, 4, 2.2); C4('cabo', [61, 444, 938], [80, 487, 955], 5.6, 5.6, 1.15);
    casco('cinturao', 'guarda', [[64, 505, 928], [66, 513, 928], [70, 500, 924], [106, 482, 976], [110, 491, 978], [104, 488, 968], [72, 508, 940], [112, 486, 984], [78, 498, 930], [88, 505, 958]], w);
    casco('cinturao', 'bainha', [[82, 508, 942], [104, 500, 962], [96, 498, 974], [84, 512, 956], [92, 535, 944], [110, 528, 966], [102, 530, 978]], w); casco('cinturao', 'bainha', [[90, 520, 948], [106, 516, 966], [98, 520, 976], [128, 596, 978], [133, 604, 986], [124, 602, 990], [114, 560, 958], [122, 560, 980]], w);
  });
  nova('bola', () => {
    const w = pw('Bola'), l = []; for (let i = 0; i < 7; i++) { const a = (i / 6 - 0.5) * Math.PI, r = 26.5 * Math.cos(a), n = i % 6 ? 9 : 1; for (let k = 0; k < n; k++) { const g = (k + (i % 2) / 2) / 9 * 2 * Math.PI; l.push([60 + r * Math.sin(g), 591 + 26.5 * Math.sin(a), 922 - r * Math.cos(g)]); } } casco('cinturao', 'bola', l, w);
    const arcoB = (y, r) => Array.from({ length: 12 }, (_, k) => [60 + r * Math.sin(k / 6 * Math.PI), y, 922 - r * Math.cos(k / 6 * Math.PI)]); casco('cinturao', 'cinta', [...arcoB(588, 28.5), ...arcoB(594, 28.5)], w);
    casco('cinturao', 'gancho', [[50, 516, 908], [62, 516, 908], [50, 516, 916], [62, 516, 916], [55, 548, 908], [62, 548, 908], [55, 548, 914], [62, 548, 914]], w);
    const secoes = []; for (let k = 0; k < 10; k++) { const g = k / 10 * 2 * Math.PI, r = V(Math.cos(g), Math.sin(g), 0), m = dq([58, 552, 911]).addScaledVector(r, 11 / ESC); secoes.push([[1, 0], [0, 1], [-1, 0], [0, -1]].map(([a, b]) => m.clone().addScaledVector(r, a * 2.8 / ESC).add(V(0, 0, b * 2.8 / ESC)))); } moldura_('cinturao', secoes, w);
  });
  // ==================== PANOS ====================
  const desce = (a, b, ya, yb) => (p) => { const y = px(p)[1], k = sm(y, ya, ya + 60), q = sm(y, yb - 30, yb + 50); return pesos({ Hips: 1 - k, [a]: k * (1 - q), [b]: k * q }); };
  nova('tabardo', () => pano('tanga', 'tabardo', [[-55, 536], [48, 536], [46, 600], [47, 660], [46, 728], [45, 731], [43, 757], [33, 770], [25, 745], [18, 752], [15, 780], [-2, 811], [-24, 752], [-32, 775], [-44, 745], [-50, 729], [-52, 716], [-51, 640]], [530, 566, 600, 640, 678, 730, 760, 820], (u, y) => { const t = sm(y, 540, 800), v = [-52, -20.5, 0, 22, 47], f = [6, 0, 5, -1, 7]; let i = 0; while (i < 3 && u > v[i + 1]) i++; const k = T.MathUtils.clamp((u - v[i]) / (v[i + 1] - v[i]), 0, 1); return [u, y, lerp(923, 922, t) + Math.abs(u) * 0.16 + lerp(f[i], f[i + 1], k) * sm(y, 560, 640)]; }, desce('PanoF', 'BarraF', 535, 665), { furos: [[[-33, 690], [-30, 700], [-33, 715], [-37, 700]], [[36, 701], [38, 712], [34, 724], [31, 712]]], cols: [-30.5 + 10, 0, 22], fora: [0, 0, 1] }));
  // saiote: painéis em volta do quadril. u = graus a partir da frente (positivo = esquerda dele)
  const roda = (u, y, k = 0) => { const a = u * GRAU, t = (y - 540) / 190, s = Math.sin(a), c = Math.cos(a); return [s * (107 + k + 56 * t * (0.55 + 0.45 * Math.abs(s))), y, 1010 - c * (c > 0 ? 88 + k + 6 * t : 86 + k + 24 * t)]; };
  const LADO = (p) => { const [x, y] = px(p), k = 0.8 * sm(y, 535, 640), s = lado(x); return pesos({ Hips: 1 - k, [s + 'Tasseta']: k }); };
  const painel = (l, k, w, tag, peca = 'placas') => pano(peca, tag, l, [530, 570, 610, 655, 700, 780], (u, y) => roda(u, y, k + (Math.round(Math.abs(u) / 12) % 2 ? 0 : 4) * sm(y, 560, 640)), w, { cols: [-120, -108, -96, -84, -72, -60, -48, 48, 60, 72, 84, 96, 108, 120], esp: 3, fora: [Math.sin(l.reduce((s, q) => s + q[0], 0) / l.length * GRAU), 0, Math.cos(l.reduce((s, q) => s + q[0], 0) / l.length * GRAU)] });
  nova('saia', () => {
    for (const s of [1, -1]) { const g = (l) => (s > 0 ? l : l.map(([u, y]) => [-u, y]));
      painel(g([[34, 536], [128, 536], [128, 690], [122, 684], [117, 706], [110, 706], [102, 732], [93, 712], [88, 705], [81, 688], [76, 704], [70, 678], [62, 729], [57, 700], [54, 712], [50, 682], [44, 701], [38, 640]]), 0, LADO, 'saia'); }
  });
  nova('costas', () => pano('tanga', 'saia', [[-104, 520], [-60, 520], [0, 520], [60, 520], [104, 520], [136, 640], [160, 728], [142, 704], [138, 712], [130, 682], [119, 703], [90, 682], [70, 642], [64, 680], [54, 713], [42, 698], [34, 700], [26, 696], [19, 715], [0, 748], [-20, 715], [-33, 695], [-53, 713], [-66, 642], [-93, 697], [-106, 682], [-124, 696], [-132, 682], [-138, 712], [-160, 728], [-136, 640]], [515, 560, 600, 648, 690, 760], (d, y) => { const t = sm(y, 520, 740), r = Math.min(1, Math.abs(d) / (108 + 54 * t)), v = [0, 26, 48, 70, 96, 130, 170], f = [6, 0, 6, 0, 5, 0, 0]; let i = 0; while (i < 5 && Math.abs(d) > v[i + 1]) i++; const k = T.MathUtils.clamp((Math.abs(d) - v[i]) / (v[i + 1] - v[i]), 0, 1); return [d, y, 1010 + (79 + 17 * t) * Math.sqrt(Math.max(0.02, 1 - r ** 3 * 0.86)) + 4 + lerp(f[i], f[i + 1], k) * t]; }, (p) => { const [x, y] = px(p), k = sm(y, 530, 600), q = sm(y, 620, 700), s = lado(x), l = sm(Math.abs(x), 70, 130); return pesos({ Hips: 1 - k, PanoT: k * (1 - q) * (1 - l), BarraT: k * q * (1 - l), [s + 'Tasseta']: k * l }); }, { cols: [-96, -70, -48, -26, 0, 26, 48, 70, 96], fora: [0, 0, -1] }));
  // chapa de metal por cima do saiote, no quadril direito
  nova('chapa', () => { const l = (y, k, us) => us.map((u) => dq(roda(u, y, k)).toArray()); placa('placas', 'chapa', [l(556, 12, [-62, -80, -100, -122]), [...l(606, 13, [-54, -80, -104]), ...l(596, 13, [-128])], [...l(612, 12, [-54]), ...l(626, 13, [-80, -106]), ...l(604, 12, [-128])]], { w: LADO, esp: 0.026, bisel: 0.008, oca: true, par: false, eixo: pz(1010) }); });

  // ==================== PERNAS ====================
  nova('perna', () => {
    const o8 = (d, y, p, a, b, k) => oito(d, y, p, a, b, PERNA, k);
    loft('coxa', 'coxa', [o8(46, 512, 1010, 40, 56), o8(54, 552, 1008, 45, 55), o8(68, 610, 1006, 46, 53), o8(82, 665, 1006, 46, 50), o8(93, 712, 1008, 41, 45), o8(99, 742, 1014, 37, 39), o8(103, 776, 1018, 34, 36)], par);
    malha('coxa', 'cravo', Object.fromEntries(Object.entries({ a: [84, 646, 952], b: [96, 668, 952], c: [58, 668, 960], m: [80, 662, 944], e: [92, 680, 958], f: [68, 684, 962] }).map(([n, k]) => [n, dq(k)])), ['a b m', 'a c m', 'c f m', 'f e m', 'e b m'], PERNA, { ...par, funda: 0.03, frente: [0, 0, 1] });
    // joelheira em cunha
    malha('coxa', 'joelheira', Object.fromEntries(Object.entries({ T: [103, 710, 953], O1: [134, 729, 976], O2: [141, 747, 998], O3: [133, 784, 1006], B: [116, 811, 980], I3: [73, 787, 1000], I2: [65, 747, 1000], I1: [83, 728, 974], M: [112, 744, 951], N: [117, 773, 950], P: [70, 772, 978], Q: [136, 768, 980] }).map(([n, k]) => [n, dq(k)])), ['T O1 M', 'O1 O2 Q M', 'Q M N', 'O2 O3 Q', 'Q O3 B N', 'T M I1', 'I1 M I2', 'I2 M N P', 'P N B I3', 'I2 P I3'], (p) => { const s = lado(px(p)[0]); return pesos({ [s + 'UpLeg']: 0.55, [s + 'Leg']: 0.45 }); }, { ...par, funda: 0.1, frente: [0, 0, 1] });
    const cinta = (y, k) => o8(102, y, 1015, 40 * k, 40 * k, { dy: (u, v) => v * 3 })[0], wj = (p) => { const s = lado(px(p)[0]); return pesos({ [s + 'UpLeg']: 0.6, [s + 'Leg']: 0.4 }); };
    loft('coxa', 'correia', [[cinta(740, 0.92), wj], [cinta(740, 1.06), wj], [cinta(759, 1.06), wj], [cinta(759, 0.92), wj]], { ...par, cinta: true });
    for (const [d, g] of [[144, 6], [62, -6]]) casco('coxa', 'bloco', [[d, 736, 1006], [d, 734, 1036], [d, 768, 1008], [d, 764, 1038], [d - g, 732, 1002], [d - g, 731, 1040], [d - g, 772, 1004], [d - g, 768, 1042]], wj, par);
    // greva
    loft('canela', 'canela', [o8(103, 772, 1026, 36, 38), o8(103, 790, 1036, 51, 48), o8(102, 828, 1042, 54.5, 54), o8(107, 866, 1044, 47, 48), o8(115, 905, 1043, 34, 40), o8(122, 940, 1043, 32, 36), o8(126, 975, 1045, 31, 35)], par);
    malha('canela', 'greva', Object.fromEntries(Object.entries({ V: [118, 822, 974], O: [146, 780, 994], I: [66, 790, 990], O1: [158, 812, 1006], I1: [50, 800, 1004], B: [126, 868, 990], O2: [151, 842, 998], I2: [66, 838, 990], Vt: [117, 810, 984], Ot: [140, 780, 1012], It: [70, 788, 1008] }).map(([n, k]) => [n, dq(k)])), ['V O O1 O2', 'V O2 B', 'V I I1 I2', 'V I2 B', 'V O Ot Vt', 'V I It Vt'], PERNA, { ...par, funda: 0.05, frente: [0, 0, 1] });
    casco('canela', 'brasa', [[114, 806, 976], [136, 782, 1002], [74, 788, 1000], [114, 816, 984], [136, 792, 1008], [74, 797, 1006]], PERNA, par);
    // tornozeleira
    const TZ = (l, w) => [l.map((k) => dq(k)), w]; loft('canela', 'tornozeleira', [TZ([[136, 954, 1026], [130, 952, 1020], [116, 957, 1022], [106, 958, 1032], [105, 961, 1050], [114, 964, 1062], [132, 964, 1064], [142, 957, 1050]]), TZ([[150, 952, 1012], [139, 946, 1002], [112, 956, 1006], [92, 958, 1024], [90, 962, 1056], [106, 966, 1078], [138, 966, 1082], [158, 956, 1056]]), TZ([[158, 950, 1008], [140, 944, 996], [110, 956, 1000], [88, 956, 1020], [86, 962, 1060], [104, 966, 1084], [142, 966, 1088], [166, 954, 1060]]), TZ([[176, 988, 1010], [150, 976, 986], [118, 990, 990], [98, 1004, 1016], [85, 994, 1058], [104, 998, 1090], [142, 998, 1093], [174, 992, 1062]]), TZ([[168, 990, 1014], [148, 980, 992], [118, 992, 996], [100, 1004, 1020], [90, 994, 1056], [106, 998, 1084], [140, 998, 1086], [166, 992, 1060]])].map(([l]) => [l, porAltura([0, '*Leg'], [958, '*Foot', 30])]), { ...par, cinta: true });
  });
  // pés: desenhados na pose T, apontados para a frente (u para fora, h altura, v para a ponta), em pixels
  nova('perna', () => {
    const era = estado.folha; estado.folha = null; const Fo = onde('Foot'); Fo.x -= CX; const pe = ([u, h, v]) => V(Fo.x + u / ESC, h / ESC, Fo.z + v / ESC), P = (l) => Object.fromEntries(Object.entries(l).map(([n, k]) => [n, pe(k)]));
    const arco = (v, a, h, w, { u = 0, k = 0.55, t = 0.5, sobe = 0 } = {}) => [[[-1, 0], [-1, k], [-t, 1], [t, 1], [1, k], [1, 0]].map(([x, y]) => pe([u + x * a, y * h, v + y * sobe])), w];
    loft('pe', 'pe', [arco(-36, 24, 66, 'Foot', { sobe: 6 }), arco(-16, 32, 92, 'Foot'), arco(16, 34, 96, 'Foot'), arco(44, 34, 70, 'Foot'), arco(70, 36, 52, 'Foot:.6 ToeBase:.4', { u: 1 }), arco(96, 38, 44, 'ToeBase', { u: 2 }), arco(128, 32, 26, 'ToeBase', { u: 2 })]);
    malha('pe', 'biqueira', P({ A: [-40, 0, 86], B: [-39, 34, 88], C: [-16, 55, 90], D: [20, 57, 92], E: [44, 36, 88], F: [45, 0, 86], G: [-30, 0, 142], H: [-24, 28, 136], I: [16, 34, 138], J: [34, 24, 132], K: [36, 0, 140], L: [-8, 0, 166], M: [12, 0, 168] }), ['A B H G', 'B C H', 'C D I H', 'D E J I', 'E F K J', 'G H L', 'H I M L', 'I J K M'], 'ToeBase', { funda: 0 });
    malha('pe', 'escama', P({ A: [-38, 28, 34], B: [-24, 62, 40], C: [2, 78, 42], D: [28, 64, 38], E: [42, 26, 34], A2: [-42, 22, 72], B2: [-26, 52, 74], C2: [2, 66, 78], D2: [30, 54, 74], E2: [46, 20, 70] }), ['A B B2 A2', 'B C C2 B2', 'C D D2 C2', 'D E E2 D2'], 'Foot:.7 ToeBase:.3', { funda: 0.03, frente: [0, 1, 0.2] });
    loft('pe', 'sola', [arco(-41, 24, 26, 'Foot', { k: 0.8, t: 0.8 }), arco(-32, 34, 31, 'Foot', { k: 0.85, t: 0.85 }), arco(-2, 34, 30, 'Foot', { k: 0.85, t: 0.85 })]); loft('pe', 'sola', [arco(30, 36, 17, 'Foot', { k: 0.85, t: 0.85 }), arco(62, 39, 20, 'Foot:.7 ToeBase:.3', { k: 0.85, t: 0.85 }), arco(90, 42, 17, 'ToeBase', { k: 0.85, t: 0.85, u: 2 })]);
    malha('pe', 'calcanhar', P({ A: [-22, 24, -37], B: [22, 24, -37], C: [-16, 70, -31], D: [16, 70, -31], E: [34, 24, -16], F: [31, 54, -10], G: [33, 24, 10], E2: [-34, 24, -16], F2: [-31, 54, -10], G2: [-33, 24, 10] }), ['A B D C', 'B E F D', 'E G F', 'A E2 F2 C', 'E2 G2 F2'], 'Foot', { funda: 0.05, frente: [0, 0, -1] });
    estado.folha = era;
  });

  // ==================== CORRENTES (sem pintura: ferro escuro que esquenta) ====================
  tinta(0.22, 0.4, 0, 1);
  corrente('correntes', [[-106, 303, 946], [-96, 312, 938], [-80, 326, 926], [-56, 343, 911], [-28, 357, 902], [0, 364, 898], [28, 358, 902], [54, 345, 911], [78, 327, 926], [94, 310, 938], [104, 298, 948]], 14.6, (p) => coluna_(p), { gira: 20 });
  corrente('correntes', [[66, 290, 1120], [68, 312, 1122], [72, 338, 1125], [80, 366, 1125], [92, 394, 1124], [112, 422, 1122], [136, 437, 1116], [160, 430, 1106], [178, 410, 1098], [190, 388, 1094]], 15.6, (p) => { const [x, y] = px(p), k = sm(x, 96, 182), q = sm(y, 296, 350) * (1 - k); return pesos({ Spine2: Math.max(0, 1 - k - q), CorrenteC: q, LeftArm: k }); });
  const QC = (a, b) => (p) => { const [x, , q] = px(p), k = 0.75 * sm(Math.hypot(x, q - 1010), a, b); return pesos({ Hips: 1 - k, CorrenteQ: k }); };
  corrente('correntes', [[66, 548, 910], [84, 556, 916], [106, 570, 930], [128, 580, 952], [142, 580, 980], [146, 584, 1010], [143, 594, 1036]], 13.6, QC(98, 140)); corrente('correntes', [[84, 598, 916], [104, 612, 926], [126, 622, 944], [142, 622, 972], [148, 616, 1004], [144, 604, 1036], [132, 590, 1056], [112, 572, 1076], [88, 552, 1092], [62, 526, 1104], [36, 500, 1108]], 14.2, QC(98, 140));
  tinta();

  // ==================== ACABAMENTO ====================
  const inteiros = tris.map((t) => Object.assign([...t], { vol: t.vol, zona: t.zona, peca: t.peca, tag: t.tag, parte: t.parte })); naFolha.marca(inteiros);
  const FOGO = /^(fogo|lingua|labareda)/, ACESO = /^(crista|labaredas)$/, SLOT = /^(ombreiras|cinturao|tanga|placas|correntes)$/;
  if (process.env.FOLHA) writeFileSync(process.env.FOLHA, JSON.stringify({ faces: inteiros.map((t) => [t.parte || '-', ...t.flatMap((v) => px(v.f).map((x) => Math.round(x * 100) / 100))]), MEIO, COSTAS, E })); // para scripts/folha-chamas.py
  // a tinta entre blocos: só onde peças diferentes se encontram; dentro da mesma peça o traço já vem na pintura
  const tracos = process.env.RAPIDO ? [] : tracar(inteiros.filter((t) => t.tag !== 'elo' && !FOGO.test(t.tag)), { junto: (a, b) => a.parte !== b.parte && !(a.peca.at(-1) !== b.peca.at(-1) && /[ED]$/.test(a.peca) && /[ED]$/.test(b.peca)), slot: (t) => (SLOT.test(t.peca) ? t.peca : null), largura: () => 0.5, abreDir: naFolha.abreDir });
  esconder(tris, (q) => !SLOT.test(q.peca) && !ACESO.test(q.peca)); facetar(tris, 15); if (!process.env.RAPIDO) sombrear(tris); else for (const t of tris) t.forEach((v, i) => { t[i] = { ...v, ao: 1 }; }); pincelar(tris, naFolha);
  for (const t of tris) if (ACESO.test(t.peca)) for (let i = 0; i < 3; i++) t[i] = { ...t[i], ao: 1 }; // o fogo não faz sombra em si mesmo
  if (folha) vestirFolha(tris, naFolha, folha); const corpo = tris.filter((t) => !SLOT.test(t.peca) && !ACESO.test(t.peca));
  return { corpo, equipamento: tris.filter((t) => SLOT.test(t.peca)), fogo: tris.filter((t) => ACESO.test(t.peca)), tracos };
  /** Peso do tronco pela altura. */
  function coluna_(p) { const y = CHAO - p.y * ESC; const l = [[512, 'Hips'], [466, 'Spine'], [408, 'Spine1'], [338, 'Spine2']]; for (let i = 0; i < 3; i++) if (y > l[i + 1][0]) { const k = T.MathUtils.clamp((l[i][0] - y) / (l[i][0] - l[i + 1][0]), 0, 1); return pesos({ [l[i][1]]: 1 - k, [l[i + 1][1]]: k }); } return pesos({ Spine2: 1 }); }
}
