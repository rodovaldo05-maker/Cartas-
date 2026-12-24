// Variante LOBISOMEM ESPECTRAL (Fera / Éter): lobo de pé, digitígrado, com pelo em mechas facetadas, marcas acesas, máscara, coleira com corrente, algemas, cinto e tornozeleiras.
// Traçado sobre a folha de quatro vistas. As peças são desenhadas na pose da folha e levadas para a pose T do esqueleto.
// Coordenadas em pixels da folha com 2576 de largura: [d, y, p]. d = distância até o eixo do corpo (positiva para a esquerda dele), y = altura (cresce para baixo), p = x no perfil esquerdo (menor = mais à frente).
// Pernas de lobo: a coxa e a canela dobram como numa pessoa; o osso do pé é o metatarso, do jarrete (calcanhar, sempre no alto) até a bola do pé; só os dedos pisam.
import * as T from 'three';
import { V, porDedos, criarKit, criarPose, esconder, facetar, pincelar, sombrear, tracar } from './kit-blocos.mjs';

const ESC = 475, MEIO = 497, COSTAS = 2077, PERFIL = 1497, CHAO = 1368, CX = 0.01; // px por metro, eixo do corpo na frente e nas costas, z = 0 no perfil, solas
const fy = (y) => (CHAO - y) / ESC, pz = (p) => (PERFIL - p) / ESC, dq = ([d, y, p]) => V(d / ESC, fy(y), pz(p));
const sm = (x, a, b) => { const t = T.MathUtils.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, lerp = T.MathUtils.lerp, GRAU = Math.PI / 180;

// ---------- esqueleto: juntas na pose da folha ----------
const RUMO_PE = 32; // ponta do pé, graus para fora
const EIXO = { Hips: [0, 655, 1500], Spine: [0, 598, 1498], Spine1: [0, 525, 1502], Spine2: [0, 440, 1514], Neck: [0, 325, 1500], Head: [0, 256, 1458], HeadTop_End: [0, 130, 1440] };
const PAR = { Shoulder: [48, 345, 1535], Arm: [160, 372, 1548], ForeArm: [204, 556, 1552], Hand: [250, 738, 1508], UpLeg: [76, 692, 1500], Leg: [112, 957, 1480], Foot: [128, 1130, 1568] };
const S = Object.fromEntries([...Object.entries(EIXO), ...Object.entries(PAR).flatMap(([n, [d, y, p]]) => [['Left' + n, [d, y, p]], ['Right' + n, [-d, y, p]]])].map(([n, p]) => [n, dq(p)]));
const entre = (a, b) => S[b].clone().sub(S[a]);
/** Giro que leva o braço da pose T para a direção `d`, com as costas da mão viradas para fora e `giro` graus para a frente. `l` = 1 esquerdo, −1 direito. */
const giroBraco = (d, giro, l) => { const x = d.clone().normalize().multiplyScalar(l), y = V(l * Math.cos(giro * GRAU), 0, Math.sin(giro * GRAU)); y.addScaledVector(x, -y.dot(x)).normalize(); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, x.clone().cross(y))); };
/** Giro que leva a perna (−y na pose T) para `d`, com a ponta do pé `giro` graus para fora. */
const giroPerna = (d, giro, l) => { const y = d.clone().normalize().negate(), z = V(l * Math.sin(giro * GRAU), 0, Math.cos(giro * GRAU)); z.addScaledVector(y, -z.dot(y)).normalize(); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(y.clone().cross(z), y, z)); };
const GIRO = Object.fromEntries([['Left', 1], ['Right', -1]].flatMap(([s, l]) => Object.entries({
  Arm: giroBraco(entre(s + 'Arm', s + 'ForeArm'), 4, l), ForeArm: giroBraco(entre(s + 'ForeArm', s + 'Hand'), 8, l), Hand: giroBraco(V(l * 14, -72, 24), 6, l),
  UpLeg: giroPerna(entre(s + 'UpLeg', s + 'Leg'), 12, l), Leg: giroPerna(entre(s + 'Leg', s + 'Foot'), 16, l), Foot: giroPerna(V(0, -1, 0), RUMO_PE, l),
}).map(([n, g]) => [s + n, g])));
const coxa = entre('LeftUpLeg', 'LeftLeg').length(), canela = entre('LeftLeg', 'LeftFoot').length(), ERGUE = coxa + canela - (S.LeftUpLeg.y - S.LeftFoot.y);
/** Juntas na pose T: pernas retas, com o metatarso ainda em pé debaixo do jarrete. */
const TP = Object.fromEntries(Object.entries(S).map(([n, p]) => [n, p.clone().add(V(0, ERGUE, 0))]));
for (const [s, l] of [['Left', 1], ['Right', -1]]) {
  TP[s + 'ForeArm'] = TP[s + 'Arm'].clone().add(V(l * entre(s + 'Arm', s + 'ForeArm').length(), 0, 0)); TP[s + 'Hand'] = TP[s + 'ForeArm'].clone().add(V(l * entre(s + 'ForeArm', s + 'Hand').length(), 0, 0));
  TP[s + 'Leg'] = TP[s + 'UpLeg'].clone().add(V(0, -coxa, 0)); TP[s + 'Foot'] = TP[s + 'Leg'].clone().add(V(0, -canela, 0));
  TP[s + 'ToeBase'] = TP[s + 'Foot'].clone().add(V(0, fy(1348) - TP[s + 'Foot'].y, 78 / ESC)); TP[s + 'Toe_End'] = TP[s + 'ToeBase'].clone().add(V(0, -0.02, 0.16));
}

// ---------- mãos: a pose de descanso é a da folha (garras meio abertas); em luta eles fecham o que está em `FECHA` ----------
/** Dedo em garra: sai do nó `o`, com os comprimentos `l` dos três gomos e a dobra de cada um em graus. Todos dobram para a palma no mesmo plano, abertos em leque por `leque` graus. */
const DEDOS = (() => {
  const eixo = V(0.18, 0.93, -0.2).normalize(), palma = V(-1, 0, 0).addScaledVector(eixo, eixo.x).normalize(), lado = V(0, 0, 1).addScaledVector(eixo, -eixo.z).normalize();
  const dedo = (o, l, dobra, leque) => { const u = eixo.clone().multiplyScalar(Math.cos(leque * GRAU)).addScaledVector(lado, Math.sin(leque * GRAU)), pts = [o]; let p = V(...o); l.forEach((c, i) => { p = p.clone().addScaledVector(u, c * Math.cos(dobra[i] * GRAU)).addScaledVector(palma, c * Math.sin(dobra[i] * GRAU)); pts.push(p.toArray()); }); return pts; };
  return {
    Index: dedo([262, 803, 1454], [39, 31, 47], [8, 32, 50], -9), Middle: dedo([267, 810, 1475], [43, 34, 49], [9, 34, 52], -2),
    Ring: dedo([267, 808, 1497], [40, 32, 47], [11, 37, 55], 5), Pinky: dedo([261, 801, 1517], [32, 26, 42], [13, 40, 58], 12),
    Thumb: [[240, 760, 1478], [225, 787, 1449], [212, 815, 1434], [202, 853, 1428]],
  };
})();
const FECHA = [[38, 48, 30], [40, 48, 32], [40, 50, 34], [42, 50, 36]];
const noLado = ([d, y, p], l) => dq([d * l, y, p]), daMao = (s, l, p) => noLado(p, l).sub(S[s + 'Hand']).applyQuaternion(GIRO[s + 'Hand'].clone().invert()).add(TP[s + 'Hand']);

/** Pose da folha para o jogo: rotação de cada osso em relação ao pai, nos eixos do personagem. */
export const POSE = (() => {
  const p = Object.fromEntries([...Object.keys(EIXO).filter((n) => n !== 'HeadTop_End'), 'LeftShoulder', 'RightShoulder', 'LeftToeBase', 'RightToeBase', ...['Left', 'Right'].flatMap((s) => Object.keys(DEDOS).flatMap((n) => [1, 2, 3].map((i) => `${s}Hand${n}${i}`)))].map((n) => [n, [0, 0, 0, 1]]));
  for (const s of ['Left', 'Right']) for (const [n, pai] of [['Arm'], ['ForeArm', 'Arm'], ['Hand', 'ForeArm'], ['UpLeg'], ['Leg', 'UpLeg'], ['Foot', 'Leg']]) p[s + n] = (pai ? GIRO[s + pai].clone().invert() : new T.Quaternion()).multiply(GIRO[s + n]).toArray();
  return p;
})();

// ---------- ossos a mais: mandíbula, orelhas, juba, coleira com a corrente e a cauda. nome: [ponto na folha, osso pai] ----------
const CAUDA = [[0, 672, 1578], [0, 772, 1630], [-18, 884, 1684], [-88, 966, 1762], [-172, 986, 1836]];
const EXTRAS = {
  Mandibula: [[0, 271, 1424], 'Head'], LeftOrelha: [[84, 176, 1486], 'Head'], RightOrelha: [[-84, 176, 1486], 'Head'], Juba: [[0, 262, 1585], 'Spine2'],
  Coleira: [[0, 280, 1494], 'Spine2'], Corrente1: [[0, 374, 1374], 'Coleira'], Corrente2: [[0, 414, 1373], 'Corrente1'], Corrente3: [[0, 450, 1373], 'Corrente2'],
  ...Object.fromEntries(CAUDA.map((p, i) => ['Cauda' + (i + 1), [p, i ? 'Cauda' + i : 'Hips']])),
};

/** Põe as juntas do esqueleto Mixamo nas proporções do Lobisomem e cria os ossos a mais. As rotações da animação não mudam. */
export function ajustarOssos(root, doc, skin) {
  const no = (n) => root.listNodes().find((k) => k.getName() === 'mixamorig:' + n || k.getName() === n), hips = no('Hips').getTranslation(), local = (p, pai) => new T.Matrix4().fromArray(pai.getWorldMatrix()).invert().multiply(new T.Matrix4().makeTranslation(p.x + CX, p.y, p.z));
  const poe = (n) => { const k = no(n); if (k) k.setTranslation(TP[n].clone().add(V(CX, 0, 0)).applyMatrix4(new T.Matrix4().fromArray(k.getParentNode().getWorldMatrix()).invert()).toArray()); };
  Object.keys(EIXO).forEach(poe); for (const s of ['Left', 'Right']) for (const n of ['Shoulder', 'Arm', 'ForeArm', 'Hand', 'UpLeg', 'Leg', 'Foot', 'ToeBase', 'Toe_End']) poe(s + n);
  const novo = no('Hips').getTranslation();
  for (const a of root.listAnimations()) for (const c of a.listChannels()) if (c.getTargetPath() === 'translation' && /Hips/.test(c.getTargetNode().getName())) {
    const o = c.getSampler().getOutput(), v = o.getArray().slice(); for (let i = 0; i < v.length; i++) v[i] += novo[i % 3] - hips[i % 3]; o.setArray(v);
  }
  porDedos(root, Object.fromEntries([['Left', 1], ['Right', -1]].flatMap(([s, l]) => Object.entries(DEDOS).map(([n, pts], k) => [`${s}Hand${n}`, { pontos: pts.map((p) => daMao(s, l, p).add(V(CX, 0, 0))), fecha: n === 'Thumb' ? [10, 18, 18] : FECHA[k], eixo: n === 'Thumb' ? V(0.35, l * 0.8, -l * 0.5).normalize() : V(0, 0, -l) }]))));
  for (const [n, [c, pai]] of Object.entries(EXTRAS)) { const P = no(pai), m = local(dq(c).add(V(0, ERGUE, 0)), P), t = V(), g = new T.Quaternion(); m.decompose(t, g, V()); const o = doc.createNode(n).setTranslation(t.toArray()).setRotation(g.toArray()); P.addChild(o); skin.addJoint(o); }
}

// ---------- matérias: a mistura de cada ponto é [marca, ventre, tom (0,5 = neutro), matéria] ----------
// marca: 0,3 = garra violeta (com luz e sombra); de 0,6 a 1 = marca acesa, do violeta ao magenta. matéria: 0 pelo, 0,25 pedra lisa, 0,5 metal, 0,75 carne (o ventre escolhe: 0 forro da orelha, 0,33 língua, 0,66 nariz e gengiva, 1 dente), 1 aceso na própria cor.
const PELO = (t = 0.5) => [0, 0, t, 0], VENTRE = (t = 0.5) => [0, 1, t, 0], GARRA = (t = 0.5) => [0.3, 0, t, 0], OURO = (t = 0.5) => [0, 0, t, 0.5], JADE = (t = 0.5) => [0, 0, t, 0.25], FORRO = (t = 0.5) => [0, 0, t, 0.75], ACESO = (t = 0.5) => [0, 0, t, 1];

export function corpoLobisomem({ J, CX, troca }) {
  const { tris, estado, OITO, unico, loft, placa, moldura, rocha, malha, guarda, pousa } = criarKit({ J, CX, troca, COLUNA: [[fy(650), 'Hips'], [fy(590), 'Spine'], [fy(515), 'Spine1'], [fy(430), 'Spine2'], [9, 'Spine2']] });

  // da pose da folha para a pose T: inverso da mistura das matrizes dos ossos
  const matriz = (n) => {
    const s = /^(Left|Right)/.exec(n)?.[0], k = !s ? null : GIRO[n] ? n : /Hand/.test(n) ? s + 'Hand' : /Toe/.test(n) ? s + 'Foot' : null; if (!k) return new T.Matrix4().makeTranslation(0, -ERGUE, 0);
    const m = (p) => p.clone().add(V(CX, 0, 0)); return new T.Matrix4().makeTranslation(...m(S[k]).toArray()).multiply(new T.Matrix4().makeRotationFromQuaternion(GIRO[k])).multiply(new T.Matrix4().makeTranslation(...m(TP[k]).negate().toArray()));
  };
  const naFolha = criarPose(new Map(Object.entries(J).map(([n, i]) => [i, matriz(n)]))); estado.folha = naFolha.abre;

  // ---------- ferramentas ----------
  const cor = (m, zona = 'principal') => { estado.zona = zona; estado.mix = typeof m === 'function' ? (v) => m((v.x - CX) * ESC, CHAO - v.y * ESC, PERFIL - v.z * ESC) : () => m; };
  /** Tom pela direção da face, como nas facetas pintadas da folha: claro para cima e para a frente, escuro para baixo. */
  const facetas = (k, L = V(-0.1, 0.72, 0.62).normalize()) => (l) => l.map((t) => { const n = t[1].p.clone().sub(t[0].p).cross(t[2].p.clone().sub(t[0].p)).normalize(), x = k * n.dot(L); return t.map((v) => ({ ...v, mix: v.mix.map((m, i) => (i === 2 ? T.MathUtils.clamp(m + x, 0.08, 0.86) : m)) })); });
  const comP = (l, w) => l.map((k) => Object.assign(dq(k), { w: k[3] || w })), D = (rows) => rows.map((l) => l.map((k) => dq(k).toArray()));
  const pedra = (peca, tag, l, w, op) => rocha(peca, tag, comP(l, w), w, op), pts = (o) => Object.fromEntries(Object.entries(o).map(([n, k]) => [n, Object.assign(dq(k), k[3] ? { w: k[3] } : {})]));
  const musculo = (peca, tag, o, faces, w, op) => malha(peca, tag, pts(o), faces, w, op);
  /** Peça central: descreve só o lado esquerdo (d ≥ 0) e completa o direito na mesma malha. */
  const central = (peca, tag, o, faces, w, op = {}) => { const P = {}, eixo = new Set(); for (const [n, [d, y, p, q]] of Object.entries(o)) { P[n] = [d, y, p, q]; if (d) P[n + "'"] = [-d, y, p, q]; else eixo.add(n); } const outro = (f) => f.split(' ').map((n) => (/^[+@-]/.test(n) || eixo.has(n) ? n : n + "'")).join(' '); return musculo(peca, tag, P, faces.flatMap((f) => (f.includes("'") ? [f] : [f, outro(f)])), w, { ...op, par: false, raiz: true }); };
  const oct = (d, y, p, a, b, w, { c = 0.5, incl = 0 } = {}) => [OITO(c).map(([u, v]) => dq([d + u * a, y + v * incl, p - v * b])), w]; // `incl`: a frente do anel desce
  const SEIS = [[1, -0.35], [0.9, 0.45], [0, 1], [-0.9, 0.45], [-1, -0.35], [0, -0.9]], MECHA = [[1, 0], [0.12, 1], [-1, 0], [0, -0.55]];
  /** Tubo ou mecha por uma lista [d, y, p, raio de lado, raio de cima, pesos]. `cima` aponta para o lado de fora. */
  const tubo = (peca, tag, l, cima, { par = true, perfil = SEIS } = {}) => { const c = l.map((k) => dq(k)), N = V(...cima); loft(peca, tag, l.map(([, , , ra, rb, w], i) => { const t = c[Math.min(i + 1, c.length - 1)].clone().sub(c[Math.max(i - 1, 0)]).normalize(), U = N.clone().cross(t).normalize(), W = t.clone().cross(U); return [perfil.map(([a, b]) => c[i].clone().addScaledVector(U, a * ra / ESC).addScaledVector(W, b * rb / ESC)), w]; }), { par }); };
  /** Mecha de pelo: lâmina com quina no meio que nasce larga e termina em ponta. Pontos [d, y, p, meia largura]. */
  const mecha = (peca, l, cima, w, { par = true, t = 0.5, tag = 'mecha', grosso = 0.42, ponta = null, ventre = 0 } = {}) => { const W = Array.isArray(w) ? w : l.map(() => w), n = l.length; cor(ponta ? (d, y, p) => { const a = l[0], b = l.at(-1), k = ((Math.abs(d) - Math.abs(a[0])) * (Math.abs(b[0]) - Math.abs(a[0])) + (y - a[1]) * (b[1] - a[1]) + (p - a[2]) * (b[2] - a[2])) / ((Math.abs(b[0]) - Math.abs(a[0])) ** 2 + (b[1] - a[1]) ** 2 + (b[2] - a[2]) ** 2); return [ponta * sm(k, 0.25, 0.7), 0, t, 0]; } : [0, ventre, t, 0]); estado.corta = facetas(0.16); tubo(peca, tag, l.map(([d, y, p, r = 0.5], i) => [d, y, p, i === n - 1 ? 0.5 : r, i === n - 1 ? 0.4 : r * grosso, W[i]]), cima, { par, perfil: MECHA }); };

  const EMPX = { F: (s) => [(s.x - CX) * ESC, CHAO - s.y * ESC], T: (s) => [(s.x - CX) * ESC, CHAO - s.y * ESC], O: (s) => [PERFIL - s.z * ESC, CHAO - s.y * ESC] }, OLHA = { F: V(0, 0, 1), T: V(0, 0, -1), O: V(1, 0, 0) };
  /** Mancha de borda dura: o contorno visto em uma vista da folha (F frente, T costas: [x, y]; O lado: [p, y]) é recortado da pele que aparece ali e fica um fio de cabelo por cima dela. */
  const mancha = (vista, contorno, mix, { serve = () => true, alto = 0.9, par = true, peca = null } = {}) => {
    const olha = OLHA[vista], em = EMPX[vista], poli = contorno.map(([a, y]) => new T.Vector2(vista === 'F' ? Math.abs(a - MEIO) : vista === 'T' ? (par ? Math.abs(a - COSTAS) : COSTAS - a) : a, y)); if (T.ShapeUtils.isClockWise(poli)) poli.reverse();
    const cai = T.ShapeUtils.triangulateShape(poli, []).map((f) => f.map((i) => poli[i])), pele = tris.filter((t) => t.vol > 0 && t[0].s && t.tag !== 'mancha'), normal = (t) => t[1].s.clone().sub(t[0].s).cross(t[2].s.clone().sub(t[0].s)).normalize(), raio = new T.Ray(), hit = V(), porPeca = {};
    const cobre = pele.map((t) => { const q = t.map((v) => em(v.s)); return { t, q, x0: Math.min(...q.map((k) => k[0])), x1: Math.max(...q.map((k) => k[0])), y0: Math.min(...q.map((k) => k[1])), y1: Math.max(...q.map((k) => k[1])) }; }), bx = [Math.min(...poli.map((q) => q.x)), Math.max(...poli.map((q) => q.x)), Math.min(...poli.map((q) => q.y)), Math.max(...poli.map((q) => q.y))], perto = cobre.filter((c) => c.x1 >= bx[0] && c.x0 <= bx[1] && c.y1 >= bx[2] && c.y0 <= bx[3]);
    for (const { t, q } of perto) {
      if (!serve(t)) continue; const n = normal(t); if (n.dot(olha) < 0.04) continue;
      for (const f of cai) {
        let P = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((b, i) => ({ b, x: q[i][0], y: q[i][1] }));
        for (let e = 0; e < 3 && P.length; e++) { const a = f[e], c = f[(e + 1) % 3], lado = (k) => (c.x - a.x) * (k.y - a.y) - (c.y - a.y) * (k.x - a.x), N = []; for (let i = 0; i < P.length; i++) { const A = P[i], B = P[(i + 1) % P.length], sa = lado(A), sb = lado(B); if (sa >= 0) N.push(A); if (sa * sb < 0) { const k = sa / (sa - sb); N.push({ b: A.b.map((v, j) => v + (B.b[j] - v) * k), x: A.x + (B.x - A.x) * k, y: A.y + (B.y - A.y) * k }); } } P = N; }
        if (P.length < 3) continue; const ponto = ({ b }) => { const p = V(), w = new Map(); b.forEach((k, i) => { p.addScaledVector(t[i].s, k); if (k > 0) for (const [j, x] of t[i].w) w.set(j, (w.get(j) || 0) + x * k); }); return { p, w }; }, vs = P.map(ponto);
        for (let i = 2; i < vs.length; i++) {
          const g = [vs[0], vs[i - 1], vs[i]], c = g.reduce((s, v) => s.add(v.p), V()).divideScalar(3); if (g[1].p.clone().sub(g[0].p).cross(g[2].p.clone().sub(g[0].p)).lengthSq() < 4e-12) continue;
          raio.set(c.clone().addScaledVector(olha, 0.004), olha); const [cx, cy] = em(c); if (!/^(coxa|canela|braco|antebraco)/.test(t.peca) && perto.some((o) => o.t !== t && cx >= o.x0 && cx <= o.x1 && cy >= o.y0 && cy <= o.y1 && raio.intersectTriangle(o.t[0].p === undefined ? V() : o.t[0].s, o.t[1].s, o.t[2].s, false, hit))) continue; // coberta por outro bloco
          const novo = g.map((v) => ({ p: v.p.clone().addScaledVector(n, alto / ESC), w: v.w, uv: [0.5, 0.5], mix: (typeof mix === 'function' ? mix((v.p.x - CX) * ESC, CHAO - v.p.y * ESC, PERFIL - v.p.z * ESC) : mix) })); (porPeca[peca || t.peca.replace(/E$/, '')] ??= []).push(novo);
        }
      }
    }
    const zona = estado.zona, corta = estado.corta; estado.corta = null; estado.zona = 'principal'; for (const [p, l] of Object.entries(porPeca)) guarda(p, 'mancha', l, par); estado.zona = zona; estado.corta = corta; if (!Object.keys(porPeca).length) throw new Error('mancha fora da pele: ' + JSON.stringify(contorno[0]));
  };
  /** Marca acesa: magenta perto de `quente`, violeta nas pontas. */
  const marca = (vista, contorno, quente, r = 60, op) => { const [a, y0] = quente || contorno.reduce((s, q) => [s[0] + q[0] / contorno.length, s[1] + q[1] / contorno.length], [0, 0]), eixo = vista === 'O' ? 2 : 0, c = vista === 'F' ? Math.abs(a - MEIO) : vista === 'T' ? Math.abs(a - COSTAS) : a; mancha(vista, contorno, (...k) => [1 - 0.4 * sm(Math.hypot(Math.abs(k[eixo]) - c, k[1] - y0), r * 0.25, r), 0, 0.5, 0], op); };

  // ---------- tronco: volume de baixo, em V ----------
  const coluna = (p) => { const n = [['Hips', 655], ['Spine', 598], ['Spine1', 520], ['Spine2', 440], ['Spine2', -999]], y = CHAO - p.y * ESC; let i = 0; while (i < 4 && y < n[i][1]) i++; if (!i) return new Map([[J.Hips, 1]]); const [a, ya] = n[i - 1], [b, yb] = n[i]; if (a === b) return new Map([[J[a], 1]]); const k = (ya - y) / (ya - yb); return new Map([[J[a], 1 - k], [J[b], k]].filter(([, x]) => x > 0.001)); };
  const pescoco = (p) => { const k = sm(CHAO - p.y * ESC, 335, 240); return new Map([[J.Spine2, Math.max(0, 1 - 2 * k)], [J.Neck, 1 - Math.abs(2 * k - 1)], [J.Head, Math.max(0, 2 * k - 1)]].filter(([, x]) => x > 0.001)); };
  estado.corta = facetas(0.1); cor(PELO(0.42));
  loft('tronco', 'tronco', [[690, 70, 1432, 1574], [655, 90, 1424, 1578], [620, 88, 1423, 1570], [585, 84, 1422, 1562], [555, 83, 1420, 1564], [528, 92, 1417, 1574], [500, 110, 1413, 1590], [465, 122, 1410, 1604], [425, 124, 1408, 1616], [385, 116, 1410, 1622], [350, 94, 1424, 1618], [320, 70, 1444, 1604], [295, 50, 1458, 1586]]
    .map(([y, a, f, t]) => [[[1, -0.5], [1, 0.3], [0.45, 0.97], [0, 1], [-0.45, 0.97], [-1, 0.3], [-1, -0.5], [-0.5, -1], [0, -0.94], [0.5, -1]].map(([u, v]) => dq([u * a, y, (f + t) / 2 - v * (t - f) / 2])), coluna]), unico);
  cor(PELO(0.36)); loft('tronco', 'pescoco', [oct(0, 340, 1500, 66, 62, pescoco), oct(0, 305, 1486, 60, 54, pescoco), oct(0, 272, 1470, 54, 48, pescoco), oct(0, 240, 1458, 48, 44, pescoco)], unico);
  // trapézio e clavícula
  cor(PELO(0.5)); const ALTO = 'Spine2:.7 Shoulder:.3';
  loft('tronco', 'trapezio', [
    [[[34, 262, 1500], [40, 300, 1462], [40, 330, 1450], [38, 330, 1588], [34, 288, 1600], [30, 256, 1560]].map(dq), 'Spine2:.8 Neck:.2'],
    [[[78, 300, 1510], [80, 322, 1464], [82, 350, 1446], [82, 348, 1598], [78, 312, 1606], [76, 296, 1560]].map(dq), ALTO],
    [[[124, 312, 1518], [126, 330, 1484], [128, 360, 1470], [128, 360, 1598], [126, 326, 1602], [124, 310, 1560]].map(dq), 'Spine2:.45 Shoulder:.55'],
  ]);
  // peitoral
  const peito = (p) => { const k = T.MathUtils.clamp((Math.abs(p.x - CX) - 0.18) / 0.1, 0, 1) * 0.3; return k ? new Map([[J.Spine2, 1 - k], [J.LeftShoulder, k]]) : new Map([[J.Spine2, 1]]); };
  cor(PELO(0.5)); musculo('tronco', 'peito', {
    a: [3, 372, 1414], b: [40, 366, 1412], c: [84, 362, 1430], d: [122, 372, 1466], e: [3, 408, 1408], f: [38, 402, 1398], g: [80, 402, 1404], h: [116, 408, 1436], i: [130, 418, 1476], j: [3, 446, 1412], k: [32, 451, 1405], l: [70, 465, 1405], m: [104, 455, 1424], n: [124, 444, 1466], o: [6, 462, 1420], q: [70, 477, 1418], r: [108, 468, 1444],
  }, ['a b f e', 'b c g f', 'c d h g', 'd i h', 'e f k j', 'f g l k', 'g h m l', 'h i n m', 'j k o -.06', 'k l q o -.12', 'l m r q -.12', 'm n r -.1'], peito, { funda: -0.07 });
  // costelas (arcos claros), serrátil e gomos do abdômen
  /** Almofada: contorno com o meio erguido `alto` px para a frente. */
  const almofada = (tag, l, alto, w = coluna, { k = 0.62, sai = [0, 0, -1] } = {}) => { const c = l.reduce((s, q) => s.map((v, i) => v + q[i] / l.length), [0, 0, 0]), o = {}; l.forEach((q, i) => { o['a' + i] = q; o['b' + i] = q.map((v, j) => c[j] + (v - c[j]) * k + sai[j] * alto); }); const n = l.length; musculo('tronco', tag, o, [...l.map((_, i) => `a${i} a${(i + 1) % n} b${(i + 1) % n} b${i}`), l.map((_, i) => 'b' + i).join(' ')], w, { funda: -0.05 }); };
  estado.corta = facetas(0.16); cor(VENTRE(0.58));
  almofada('gomo', [[4, 462, 1417], [66, 474, 1423], [72, 482, 1428], [60, 503, 1428], [50, 506, 1424], [28, 495, 1417], [4, 493, 1414]], 5);
  almofada('gomo', [[2, 500, 1417], [30, 500, 1418], [52, 512, 1425], [60, 525, 1430], [46, 542, 1426], [38, 549, 1423], [2, 543, 1419]], 6);
  almofada('gomo', [[2, 547, 1422], [36, 553, 1425], [48, 556, 1429], [47, 578, 1431], [31, 591, 1427], [2, 588, 1423]], 5);
  almofada('gomo', [[2, 592, 1424], [32, 594, 1428], [31, 618, 1430], [22, 650, 1430], [2, 650, 1427]], 4);
  cor(VENTRE(0.5)); almofada('gomo', [[63, 526, 1434], [66, 545, 1440], [58, 585, 1441], [56, 618, 1442], [44, 648, 1438], [34, 648, 1434], [35, 596, 1432], [51, 578, 1434], [52, 556, 1432], [50, 542, 1431]], 3);
  estado.corta = facetas(0.12); cor(PELO(0.44));
  almofada('serratil', [[74, 474, 1430], [112, 470, 1450], [118, 484, 1470], [98, 500, 1456], [68, 512, 1434]], 5, coluna, { sai: [0.5, 0, -0.8] });
  almofada('serratil', [[66, 514, 1435], [98, 502, 1458], [106, 512, 1476], [86, 532, 1462], [66, 545, 1441]], 5, coluna, { sai: [0.5, 0, -0.8] });
  almofada('serratil', [[67, 548, 1444], [82, 536, 1462], [86, 560, 1482], [84, 600, 1480], [62, 625, 1448]], 4, coluna, { sai: [0.6, 0, -0.7] });
  // costas: dorsais, escápulas e lombar
  cor(PELO(0.5)); musculo('tronco', 'dorsal', {
    a: [30, 380, 1634], b: [78, 366, 1636], c: [122, 384, 1614], d: [34, 420, 1636], e: [84, 432, 1640], f: [130, 410, 1604], g: [30, 470, 1624], h: [86, 442, 1634], i: [128, 456, 1596], j: [60, 512, 1602], k: [112, 502, 1580], l: [26, 504, 1604], m: [92, 536, 1570],
  }, ['a b e d', 'b c f e +.04', 'd e h -.05', 'e f i h -.03', 'd h g', 'g h j l -.06', 'h i k j -.04', 'j k m -.08'], (p) => { const k = T.MathUtils.clamp((Math.abs(p.x - CX) - 0.18) / 0.1, 0, 1) * 0.3 * sm(CHAO - p.y * ESC, 470, 420), c = coluna(p); if (!k) return c; const w = new Map([...c].map(([j, x]) => [j, x * (1 - k)])); w.set(J.LeftShoulder, k); return w; }, { funda: -0.07 });
  cor(PELO(0.46)); musculo('tronco', 'lombar', { a: [3, 480, 1612], b: [28, 500, 1610], c: [56, 520, 1600], d: [3, 540, 1586], e: [40, 545, 1584], f: [70, 556, 1570], g: [3, 604, 1580], h: [40, 604, 1578], i: [68, 604, 1566] }, ['a b d', 'b e d', 'b c e', 'c f e', 'd e h g', 'e f i h'], coluna, { funda: -0.06 });

  // ---------- quadril e glúteos ----------
  cor(PELO(0.4)); loft('quadril', 'quadril', [oct(0, 636, 1500, 88, 76, 'Hips'), oct(0, 672, 1502, 98, 80, 'Hips'), oct(0, 712, 1502, 84, 76, 'Hips'), oct(0, 748, 1500, 46, 54, 'Hips'), oct(0, 768, 1496, 16, 30, 'Hips')], unico);
  const GL = 'Hips:.6 UpLeg:.4'; cor(PELO(0.5)); pedra('quadril', 'gluteo', [[24, 662, 1580], [60, 650, 1586], [98, 660, 1562], [116, 690, 1530], [118, 720, 1532], [104, 728, 1566], [66, 716, 1594], [32, 712, 1588], [100, 758, 1546], [70, 766, 1572], [36, 752, 1574], [60, 700, 1530], [90, 748, 1512]], GL);

  // ---------- cabeça de lobo, traçada no estudo de cabeça (vistas com e sem máscara) ----------
  // Coordenadas do estudo, com 2576 px de largura: [x a partir do meio do rosto, y da fila de cima, x do perfil]. `E` leva para os pixels da folha: o painel, o queixo e as orelhas caem no mesmo lugar.
  const HD = 'Head', MB = 'Mandibula', E = ([x, y, p, w]) => [x * 0.7, 270 + (y - 540) * 0.7, 1285 + (1886 - p) * 0.7, w], eo = (o) => Object.fromEntries(Object.entries(o).map(([n, k]) => [n, E(k)])), E1 = (l) => l.map(([x, y, p, r]) => { const k = E([x, y, p]); return r ? [k[0], k[1], k[2], r * 0.7] : k.slice(0, 3); }), CARNE = (t = 0.5) => [0, 0.33, t, 0.75], NEGRO = (t = 0.5) => [0, 0.66, t, 0.75], MARFIM = (t = 0.5) => [0, 1, t, 0.75];
  estado.corta = facetas(0.12);
  /** Fatia do crânio: do redondo (`f` = 0) ao focinho, estreito em cima e cheio no beiço (`f` = 1). */
  const fatia = ([p, a, y0, ym, y1, f], w = HD) => { const A = [[0.5, 0.05], [0.84, 0.24], [1, 0.5], [0.88, 0.8], [0.5, 1]], B = [[0.42, 0.06], [0.74, 0.34], [0.96, 0.66], [1, 0.9], [0.66, 1]], L = A.map(([u, v], i) => { const k = lerp(v, B[i][1], f); return [lerp(u, B[i][0], f) * a, k < 0.5 ? lerp(y0, ym, k * 2) : lerp(ym, y1, k * 2 - 1)]; }); return [[[0, y0], ...L, ...L.slice().reverse().map(([u, y]) => [-u, y])].map(([u, y]) => dq(E([u, y, p]))), w]; };
  cor(PELO(0.5)); loft('cabeca', 'cranio', [[1590, 80, 352, 440, 548, 0], [1640, 97, 340, 446, 566, 0], [1690, 90, 350, 462, 570, 0], [1722, 72, 372, 476, 566, 0.1], [1748, 57, 392, 486, 560, 0.25], [1772, 45, 416, 496, 554, 0.5], [1790, 38, 440, 508, 550, 0.8]].map((l) => fatia(l)), unico); loft('cara', 'tromba', [[1764, 47, 408, 494, 556, 0.42], [1796, 43, 440, 510, 554, 0.8], [1814, 41, 470, 520, 554, 1], [1838, 37, 490, 526, 554, 1], [1860, 26, 506, 530, 551, 1], [1876, 15, 516, 530, 546, 1], [1886, 7, 523, 532, 542, 1]].map((l) => fatia(l)), unico);
  // dorso do focinho, beiço claro, nariz e bochecha
  cor(PELO(0.46)); central('cara', 'focinho', eo({ a: [0, 432, 1800], b: [17, 440, 1800], c: [0, 468, 1822], d: [16, 474, 1822], e: [27, 486, 1814], f: [0, 494, 1852], g: [15, 499, 1850], h: [0, 508, 1874], i: [13, 511, 1872] }), ['a b d c +.03', 'b e d', 'c d g f +.02', 'd e g -.03', 'f g i h'], HD, { funda: -0.03 });
  cor(VENTRE(0.56)); musculo('cara', 'beico', eo({ a: [38, 494, 1802], b: [31, 502, 1828], c: [25, 513, 1854], d: [17, 524, 1874], e: [45, 526, 1794], f: [42, 532, 1824], g: [35, 537, 1854], h: [20, 541, 1880], i: [40, 557, 1788], j: [39, 560, 1822], k: [32, 560, 1854], l: [12, 556, 1880] }), ['a b f e +.05', 'b c g f +.03', 'c d h g', 'e f j i -.03', 'f g k j -.05', 'g h l k -.08'], HD, { funda: -0.03 });
  cor(NEGRO(0.5)); central('cara', 'nariz', eo({ a: [0, 506, 1872], b: [17, 508, 1868], c: [0, 517, 1897], d: [18, 520, 1889], e: [25, 528, 1872], f: [0, 541, 1893], g: [13, 545, 1884] }), ['a b d c +.16', 'b e d +.06', 'c d g f', 'd e g -.1'], HD, { funda: -0.02 });
  cor(VENTRE(0.5)); musculo('cara', 'bochecha', eo({ a: [90, 452, 1702], b: [66, 470, 1744], c: [52, 490, 1772], d: [102, 486, 1676], e: [84, 502, 1712], f: [62, 516, 1752], g: [47, 524, 1782], h: [97, 532, 1672], i: [78, 542, 1712], j: [56, 552, 1754], k: [43, 556, 1782] }), ['a b e d', 'b c f e +.03', 'c g f', 'd e i h -.02', 'e f j i +.02', 'f g k j'], HD, { funda: -0.035 });
  for (const [l, t] of [[[[72, 486, 1732, 13], [104, 470, 1694, 15], [141, 456, 1640]], 0.55], [[[70, 508, 1734, 15], [106, 500, 1692, 17], [146, 492, 1636]], 0.5], [[[62, 538, 1744, 14], [94, 542, 1700, 16], [128, 546, 1648]], 0.45]]) { const [a, b, c] = l; mecha('cara', E1([a, b, [lerp(b[0], c[0], 0.5), lerp(b[1], c[1], 0.5) + 2, lerp(b[2], c[2], 0.5), 9], c]), [0.75, 0.25, 0.6], HD, { t, ventre: 0.94, tag: 'suica', grosso: 0.5 }); }
  // sobrancelha clara, pesada, caindo para o nariz
  cor(VENTRE(0.58)); musculo('cara', 'sobrancelha', eo({ a: [12, 452, 1811], b: [18, 464, 1808], c: [24, 434, 1803], d: [40, 450, 1793], e: [50, 414, 1783], f: [64, 430, 1769], g: [70, 398, 1762], h: [84, 418, 1746], t1: [92, 388, 1734], u: [94, 407, 1731], t2: [111, 396, 1708], i: [100, 422, 1722] }), ['a b d c +.03', 'c d f e', 'e f h g -.02', 'g h u t1 +.04', 'u h i t2 -.05'], HD, { funda: -0.035 });
  // olho rasgado e aceso, no fundo da órbita escura
  /** Encosta um ponto do estudo na pele, vindo da frente e do lado, e o levanta `alto` px. */
  const N0 = V(0.55, 0.05, 0.83).normalize(), pele = (x, y, p, alto) => { const q = pousa(dq(E([x, y, p])), N0, (t) => /^(cabeca|cara)$/.test(t.peca) && !/olho|orbita/.test(t.tag)); if (!q) throw new Error('olho fora da pele'); return q.addScaledVector(N0, alto / ESC); };
  const olhar = (tag, l, alto, funda) => malha('cara', tag, Object.fromEntries(l.map((k, i) => ['a' + i, pele(k[0], k[1], 1760, alto)])), [l.map((_, i) => 'a' + i).join(' ')], HD, { funda });
  estado.corta = null; cor(NEGRO(0.6)); olhar('orbita', [[28, 472], [42, 450], [64, 435], [88, 430], [82, 452], [64, 471], [44, 478]], 1.2, -0.012);
  cor(ACESO(0.94), 'nucleo'); olhar('olho', [[36, 469], [47, 452], [64, 440], [76, 440], [74, 454], [62, 467], [48, 473]], 2.6, -0.01); cor(NEGRO(0.3)); olhar('olho', [[57, 445], [59, 455], [56, 467], [54, 456]], 3.4, -0.004);
  // boca: céu escuro, língua, gengivas e os dentes de cima e de baixo
  const faixa = (tag, l, w) => loft('cabeca', tag, l.map(([p, a, y0, y1, k]) => [[[a, y0], [a * 0.9, y1], [-a * 0.9, y1], [-a, y0]].map(([u, y]) => dq(E([u, y, p]))), k || w]), unico), MEIA = 'Head:.5 Mandibula:.5';
  cor(NEGRO(0.7)); faixa('boca', [[1706, 62, 546, 570], [1738, 50, 550, 574], [1770, 38, 553, 580], [1794, 28, 555, 584]], MEIA); faixa('gengiva', [[1716, 58, 548, 556], [1770, 40, 552, 562], [1822, 34, 554, 564], [1856, 24, 554, 563], [1874, 9, 553, 560]], HD);
  cor(NEGRO(0.7)); faixa('gengiva', [[1714, 56, 552, 566, 'Mandibula:.7 Head:.3'], [1744, 45, 560, 576], [1780, 34, 572, 588], [1816, 29, 582, 596], [1842, 22, 588, 602], [1850, 14, 592, 602]], MB);
  cor(CARNE(0.56)); faixa('lingua', [[1720, 26, 548, 562, 'Mandibula:.7 Head:.3'], [1756, 23, 558, 572], [1794, 19, 571, 586], [1822, 15, 580, 592], [1834, 8, 585, 593]], MB);
  // queixada
  const ossoJ = ([p, a, y0, y1], w = MB) => [[[0.84, y0], [1, lerp(y0, y1, 0.45)], [0.56, y1], [-0.56, y1], [-1, lerp(y0, y1, 0.45)], [-0.84, y0]].map(([u, y]) => dq(E([u * a, y, p]))), w];
  cor(VENTRE(0.46)); estado.corta = facetas(0.14); loft('cabeca', 'queixo', [ossoJ([1690, 74, 544, 592], 'Head:.6 Mandibula:.4'), ossoJ([1720, 60, 556, 602]), ossoJ([1756, 46, 568, 614]), ossoJ([1792, 37, 580, 626]), ossoJ([1824, 30, 589, 632]), ossoJ([1844, 21, 594, 630]), ossoJ([1854, 11, 598, 620])], unico);
  mecha('cara', E1([[0, 612, 1834, 17], [0, 636, 1826, 13], [0, 656, 1814]]), [0, 0, 1], MB, { par: false, t: 0.5, ventre: 1 }); mecha('cara', E1([[22, 604, 1812, 13], [25, 628, 1802, 10], [22, 646, 1790]]), [0.7, 0, 0.7], MB, { t: 0.46, ventre: 1 });
  const dente = (d, y0, y1, p, r, w, vai = 0) => { cor(MARFIM(0.5)); const k = Math.sign(y1 - y0); pedra('cabeca', 'dente', [[d - r, y0 - k * 2, p], [d + r, y0 - k * 2, p], [d, y0 - k * 2, p + r], [d, y0 - k * 2, p - r * 1.3], [d - r * 0.5, lerp(y0, y1, 0.55), p + r * 0.3 + vai * 0.6], [d + r * 0.5, lerp(y0, y1, 0.55), p + vai * 0.6], [d - 0.5, y1, p + vai]].map(E), w); };
  dente(27, 554, 604, 1830, 8, HD, -9); for (const q of [[5, 557, 573, 1872, 4.5], [13, 557, 574, 1864, 5], [35, 558, 575, 1800, 6.5], [39, 558, 574, 1778, 6.5], [46, 556, 570, 1754, 6]]) dente(...q, HD, 2);
  dente(20, 596, 557, 1838, 6.5, MB, 5); for (const q of [[5, 598, 584, 1848, 4], [12, 597, 583, 1845, 4.2], [27, 586, 570, 1810, 5.5], [32, 577, 561, 1784, 5.5], [41, 568, 553, 1756, 5.5]]) dente(...q, MB, 1);
  // orelhas: concha de pelo aberta para a frente e para fora, com forro rosado e tufo claro no pé
  const OR = 'Orelha:.92 Head:.08', OM2 = 'Orelha:.7 Head:.3', BO = 'Orelha:.3 Head:.7', PM = 'pelame'; cor(PELO(0.5)); estado.corta = facetas(0.12);
  musculo(PM, 'orelha', eo({ t: [150, 240, 1573], o1: [156, 292, 1566], o2: [157, 346, 1568, OM2], o3: [140, 402, 1592, BO], i1: [127, 296, 1600], i2: [106, 350, 1630, OM2], i3: [112, 404, 1636, BO], n1: [112, 284, 1604], n2: [80, 314, 1640, BO], n3: [64, 352, 1664, HD], b1: [134, 290, 1552], b2: [116, 340, 1552, OM2], b3: [100, 396, 1580, HD] }), ['t n1 i1 +.06', 'n1 n2 i2 i1 +.03', 'n2 n3 i3 i2', 't b1 n1', 'b1 b2 n2 n1', 'b2 b3 n3 n2', 't o1 b1 -.03', 'o1 o2 b2 b1 -.04', 'o2 o3 b3 b2 -.05'], OR, { funda: 0.05 });
  cor(FORRO(0.5)); estado.corta = facetas(0.16); musculo(PM, 'forro', eo({ t: [149.5, 256, 1577], o1: [153, 294, 1570.5], o2: [153.5, 346, 1573, OM2], o3: [137, 400, 1597, BO], i1: [129, 298, 1601], i2: [108.5, 351, 1631, OM2], i3: [113.5, 402, 1637, BO], f1: [139, 300, 1577], f2: [130, 350, 1588, OM2], f3: [124, 398, 1610, BO] }), ['t i1 f1 -.02', 'i1 i2 f2 f1 -.05', 'i2 i3 f3 f2 -.08', 't f1 o1 -.2', 'f1 f2 o2 o1 -.22', 'f2 f3 o3 o2 -.22'], OR, { funda: 0.004 });
  cor(VENTRE(0.48)); estado.corta = facetas(0.16); musculo(PM, 'tufo', eo({ b0: [98, 410, 1662], b1: [114, 422, 1656], b2: [132, 414, 1634], b3: [146, 400, 1604], p1: [102, 350, 1646], v1: [112, 384, 1645], p2: [121, 326, 1620], v2: [126, 376, 1627], p3: [140, 338, 1594], v3: [141, 382, 1608] }), ['b0 p1 v1 b1 +.02', 'b1 v1 p2 v2 +.05', 'b1 v2 b2 -.02', 'b2 v2 p3 v3 +.03', 'b2 v3 b3 -.05'], BO, { funda: 0.012, frente: [0.55, 0.1, 0.83] });
  mecha(PM, E1([[148, 398, 1590, 14], [160, 372, 1566, 11], [164, 340, 1552]]), [1, 0, -0.2], BO, { t: 0.44 }); mecha(PM, E1([[140, 412, 1596, 14], [158, 396, 1572, 11], [168, 370, 1550]]), [1, 0.2, -0.2], BO, { t: 0.46 });

  // ---------- juba ----------
  /** Mecha em curva: três pontos do estudo viram um arco que engorda no meio e vira a ponta para cima (`vira` px). */
  const cabelo = ([a, b, c], cima, { vira = 9, ...op } = {}) => { const n = 5, l = Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t, m = [0, 1, 2].map((k) => 2 * b[k] - (a[k] + c[k]) / 2), q = [0, 1, 2].map((k) => u * u * a[k] + 2 * u * t * m[k] + t * t * c[k]); q[1] += vira * Math.sin(Math.PI * t) * (0.4 + 0.6 * t); return i === n ? q : [...q, lerp(a[3], b[3], Math.min(1, t * 2)) * [0.42, 0.98, 1.14, 0.94, 0.54][i]]; }); mecha(op.peca || 'cabeca', E1(l), cima, 'Head', { tag: 'juba', grosso: 0.62, ...op }); };
  cor(PELO(0.46)); estado.corta = facetas(0.12); loft('cabeca', 'nuca', [oct(0, 178, 1476, 62, 34, HD, { incl: -14 }), oct(0, 202, 1498, 76, 48, HD, { incl: -14 }), oct(0, 234, 1508, 78, 54, 'Head:.6 Neck:.4', { incl: -14 }), oct(0, 266, 1516, 70, 54, 'Neck', { incl: -12 }), oct(0, 292, 1526, 58, 52, 'Neck:.4 Spine2:.6')], unico);
  // topete: nasce em V no meio da testa e sobe; a máscara encosta nele
  const TP2 = { peca: PM, vira: 4 }; cabelo([[0, 392, 1722, 13], [0, 332, 1682, 34], [4, 250, 1630]], [0, 1, 0.5], { ...TP2, par: false, t: 0.58, grosso: 0.7 });
  cabelo([[20, 388, 1716, 15], [36, 338, 1674, 25], [46, 276, 1626]], [0.4, 1, 0.4], { ...TP2, t: 0.53 }); cabelo([[44, 386, 1700, 16], [62, 346, 1662, 23], [78, 300, 1614]], [0.6, 1, 0.3], { ...TP2, t: 0.48 });
  // alto e nuca, varridos para trás (peça `crista`: o elmo fechado cobre)
  const CT = { peca: 'crista' };   cabelo([[0, 352, 1676, 46], [0, 324, 1572, 50], [0, 268, 1478]], [0, 1, 0], { ...CT, par: false, t: 0.55, grosso: 0.8 }); cabelo([[0, 392, 1606, 60], [0, 366, 1496, 56], [0, 314, 1396]], [0, 1, -0.2], { ...CT, par: false, t: 0.5, grosso: 0.85 });
  cabelo([[44, 352, 1656, 32], [66, 328, 1564, 35], [86, 286, 1482]], [0.5, 1, 0], { ...CT, t: 0.52, grosso: 0.8 }); cabelo([[54, 396, 1606, 42], [86, 376, 1506, 40], [116, 334, 1424]], [0.7, 0.8, -0.2], { ...CT, t: 0.48, grosso: 0.8 }); cabelo([[64, 434, 1590, 44], [102, 420, 1490, 40], [138, 380, 1404]], [0.8, 0.6, -0.2], { ...CT, t: 0.45, grosso: 0.8 });
  // lados: três pontas largas que saem por cima da coleira, como na vista de frente
  const LD = { grosso: 0.85, vira: 14 }; cabelo([[84, 412, 1640, 30], [142, 410, 1572, 31], [202, 392, 1500]], [0.45, 1, 0.3], { ...LD, ...CT, t: 0.54 }); cabelo([[84, 458, 1640, 40], [158, 472, 1566, 42], [236, 454, 1484]], [0.5, 0.9, 0.4], { ...LD, ...CT, t: 0.5 }); cabelo([[80, 506, 1634, 38], [150, 526, 1570, 36], [216, 522, 1502]], [0.6, 0.7, 0.4], { ...LD, t: 0.44 });
  // bochechas: pontas mais curtas, à frente das outras
  const BC = { grosso: 0.7, vira: 6 }; cabelo([[98, 430, 1652, 18], [130, 430, 1606, 18], [162, 418, 1552]], [0.6, 0.8, 0.4], { ...BC, ...CT, t: 0.58 }); cabelo([[88, 474, 1668, 30], [122, 480, 1616, 30], [160, 468, 1548]], [0.7, 0.6, 0.5], { ...BC, ...CT, t: 0.57 }); cabelo([[84, 512, 1680, 28], [122, 522, 1632, 27], [166, 514, 1576]], [0.75, 0.5, 0.5], { ...BC, t: 0.52 }); cabelo([[74, 544, 1684, 25], [104, 560, 1644, 23], [134, 562, 1594]], [0.8, 0.2, 0.5], { ...BC, t: 0.46 });
  // garganta clara
  cabelo([[34, 588, 1692, 28], [40, 626, 1684, 24], [34, 672, 1660]], [0.4, 0, 1], { t: 0.42, vira: 0 }); cabelo([[0, 594, 1712, 28], [0, 640, 1700, 25], [0, 690, 1674]], [0, 0, 1], { par: false, t: 0.46, ventre: 1, vira: 0 }); cabelo([[66, 578, 1660, 30], [80, 612, 1650, 26], [78, 654, 1632]], [0.8, 0, 0.6], { t: 0.4, vira: 0 });
  const JB = ['Juba:.35 Spine2:.65', 'Juba:.8 Spine2:.2', 'Juba'], costas = (l, cima, op) => mecha('tronco', l, cima, l.length === 4 ? ['Spine2', ...JB] : JB, { tag: 'juba', ...op });
  costas([[0, 244, 1574, 46], [0, 262, 1618, 40], [0, 240, 1667]], [0, 1, -0.3], { par: false, t: 0.54, grosso: 0.6 });
  costas([[0, 270, 1580, 54], [0, 300, 1630, 52], [0, 334, 1702]], [0, 0.8, -1], { par: false, t: 0.52, grosso: 0.62 });
  costas([[0, 284, 1596, 54], [0, 330, 1630, 62], [0, 386, 1646, 48], [0, 450, 1664]], [0, 0.25, -1], { par: false, t: 0.54, grosso: 0.5 });
  costas([[14, 330, 1618, 34], [20, 390, 1634, 30], [16, 484, 1638]], [0.2, 0.1, -1], { t: 0.44, grosso: 0.45 });
  costas([[30, 262, 1584, 34], [44, 300, 1618, 36], [50, 342, 1634, 27], [50, 396, 1646]], [0.4, 0.3, -1], { t: 0.55, grosso: 0.55 });
  costas([[56, 264, 1566, 32], [74, 300, 1596, 30], [94, 350, 1642]], [0.7, 0.4, -0.8], { t: 0.5, grosso: 0.6 });
  costas([[36, 250, 1576, 32], [52, 266, 1614, 28], [57, 268, 1662]], [0.4, 0.9, -0.4], { t: 0.48, grosso: 0.6 });
  costas([[68, 312, 1586, 26], [86, 342, 1602, 22], [99, 378, 1628]], [0.7, 0.2, -0.8], { t: 0.44, grosso: 0.55 });

  // ---------- ombros e braços ----------
  const OM = 'Arm:.85 Shoulder:.15'; estado.corta = facetas(0.12); cor(PELO(0.5));
  pedra('braco', 'ombro', [
    [138, 318, 1518], [150, 312, 1548], [142, 318, 1584], [178, 322, 1530], [182, 322, 1572], [122, 330, 1494], [118, 340, 1604], [152, 334, 1492],
    [122, 372, 1482], [156, 366, 1478], [196, 352, 1506], [206, 350, 1552], [194, 350, 1600], [152, 338, 1618], [122, 380, 1612],
    [126, 410, 1492], [160, 412, 1484], [200, 398, 1500], [214, 392, 1552], [202, 398, 1606], [160, 398, 1628], [130, 420, 1600],
    [150, 446, 1510], [190, 440, 1512], [208, 432, 1552], [194, 442, 1596], [156, 450, 1600], [140, 440, 1552],
  ], OM);
  // capa de pelo: três dentes maciços, um embaixo do outro, com a ponta para fora
  estado.corta = facetas(0.2); for (const [t, tom] of [[[[128, 322, 1514], [128, 322, 1586], [158, 314, 1518], [158, 314, 1584], [170, 338, 1512], [170, 338, 1590], [138, 350, 1510], [138, 350, 1590], [191, 311, 1550]], 0.56], [[[160, 324, 1508], [160, 324, 1594], [190, 332, 1514], [190, 332, 1588], [198, 366, 1508], [198, 366, 1594], [164, 376, 1508], [164, 376, 1594], [223, 345, 1551]], 0.52], [[[176, 346, 1506], [176, 346, 1598], [206, 358, 1512], [206, 358, 1592], [211, 398, 1512], [211, 398, 1590], [182, 408, 1510], [182, 408, 1594], [231, 406, 1551]], 0.48]]) { cor(PELO(tom)); pedra('braco', 'mecha', t, OM); }
  estado.corta = facetas(0.12); cor(PELO(0.4)); loft('braco', 'braco', [oct(168, 400, 1552, 42, 48, 'Arm'), oct(175, 440, 1555, 45, 50, 'Arm'), oct(181, 480, 1556, 43, 50, 'Arm'), oct(188, 520, 1554, 38, 45, 'Arm:.85 ForeArm:.15'), oct(200, 552, 1551, 36, 40, 'Arm:.5 ForeArm:.5'), oct(208, 578, 1549, 38, 40, 'Arm:.12 ForeArm:.88')]);
  cor(PELO(0.5)); pedra('braco', 'biceps', [[138, 446, 1528], [152, 440, 1502], [186, 440, 1498], [212, 450, 1516], [134, 484, 1528], [148, 486, 1500], [188, 484, 1494], [218, 484, 1516], [146, 526, 1526], [160, 536, 1512], [192, 536, 1508], [214, 524, 1522], [168, 556, 1530], [198, 558, 1528], [160, 480, 1560], [200, 480, 1560], [224, 486, 1540]], 'Arm');
  pedra('braco', 'triceps', [[140, 440, 1590], [166, 436, 1610], [200, 440, 1606], [220, 450, 1580], [136, 480, 1586], [158, 482, 1614], [196, 482, 1612], [224, 484, 1580], [150, 520, 1584], [172, 530, 1604], [204, 524, 1600], [220, 520, 1574], [180, 552, 1592], [170, 480, 1552], [206, 480, 1552], [226, 484, 1556]], 'Arm');
  cor(PELO(0.56)); pedra('braco', 'cotovelo', [[184, 520, 1598, 'Arm:.6 ForeArm:.4'], [214, 524, 1594, 'Arm:.6 ForeArm:.4'], [180, 556, 1600], [212, 562, 1598], [190, 584, 1590], [214, 580, 1586], [196, 550, 1560]], 'ForeArm:.7 Arm:.3');

  // ---------- antebraços ----------
  const AB = 'ForeArm'; estado.corta = facetas(0.12); cor(PELO(0.48));
  loft('antebraco', 'antebraco', [oct(206, 556, 1548, 36, 38, 'ForeArm:.75 Arm:.25'), oct(214, 584, 1546, 48, 42, AB), oct(221, 612, 1542, 50, 42, AB), oct(229, 640, 1536, 42, 38, AB), oct(238, 670, 1528, 32, 31, AB), oct(245, 702, 1518, 27, 27, AB), oct(249, 728, 1511, 26, 26, 'ForeArm:.8 Hand:.2'), oct(251, 746, 1507, 25, 25, 'ForeArm:.3 Hand:.7')]);
  cor(PELO(0.55)); pedra('antebraco', 'supinador', [[172, 562, 1530], [182, 548, 1512], [206, 552, 1504], [168, 598, 1530], [178, 604, 1508], [204, 600, 1500], [188, 644, 1518], [206, 652, 1506], [214, 610, 1520], [196, 640, 1544], [180, 600, 1560]], AB);
  // três mechas no cotovelo; a do meio acende na ponta
  mecha('antebraco', [[228, 634, 1556, 24], [240, 580, 1582, 28], [252, 542, 1608, 20], [259, 498, 1637]], [0.9, 0, 0.25], AB, { t: 0.52, grosso: 0.5 });
  mecha('antebraco', [[238, 664, 1548, 22], [258, 622, 1578, 24], [274, 594, 1610, 17], [290, 558, 1650]], [0.8, 0.5, 0.2], AB, { t: 0.52, grosso: 0.5, ponta: 0.32 });
  mecha('antebraco', [[240, 680, 1542, 18], [260, 656, 1566, 18], [274, 642, 1590, 13], [287, 626, 1620]], [0.8, 0.6, 0.2], AB, { t: 0.48, grosso: 0.5 });
  mecha('antebraco', [[208, 640, 1566, 20], [214, 596, 1588, 20], [218, 556, 1612]], [-0.4, 0, -1], AB, { t: 0.46, grosso: 0.5 });

  // ---------- mãos: palma, dedos compridos e garras violeta ----------
  const LM = 'Hand', FORA = [0.95, 0, 0.15]; estado.corta = facetas(0.14); cor(PELO(0.46));
  loft('mao', 'mao', [
    [[[228, 738, 1500], [230, 738, 1520], [246, 738, 1532], [264, 738, 1528], [274, 738, 1510], [268, 738, 1492], [252, 738, 1484], [236, 738, 1488]].map(dq), 'Hand:.7 ForeArm:.3'],
    [[[232, 764, 1474], [234, 764, 1518], [248, 766, 1532], [266, 766, 1528], [277, 766, 1502], [272, 764, 1466], [260, 762, 1452], [242, 762, 1456]].map(dq), LM],
    [[[244, 792, 1456], [246, 792, 1512], [256, 794, 1530], [270, 796, 1527], [281, 798, 1494], [276, 794, 1452], [266, 790, 1440], [252, 790, 1444]].map(dq), LM],
    [[[250, 812, 1452], [250, 814, 1512], [257, 814, 1526], [266, 812, 1524], [276, 812, 1494], [272, 808, 1450], [266, 806, 1441], [256, 808, 1443]].map(dq), LM],
  ]);
  const NOS = [[1, -0.4], [0.86, 0.5], [0, 1], [-0.86, 0.5], [-1, -0.4], [0, -0.85]], UNHA = [[1, -0.1], [0.3, 0.95], [-0.3, 0.95], [-1, -0.1], [-0.45, -0.8], [0.45, -0.8]];
  for (const [n, l] of Object.entries(DEDOS)) {
    const b = (i) => 'Hand' + n + i, P = n === 'Thumb', r = { Pinky: 0.84, Thumb: 1.12, Ring: 0.94 }[n] || 1, c = P ? [-0.2, 0.35, 0.92] : FORA, m = (i, j, t) => l[i].map((x, k) => x + (l[j][k] - x) * t);
    cor((d, y) => PELO(0.5 - 0.08 * sm(y, 840, 870))); tubo('mao', 'dedo', [[...m(0, 1, P ? -0.6 : -0.3), 10 * r, 10 * r, P ? LM : `Hand:.8 ${b(1)}:.2`], [...m(0, 1, 0.08), 11.6 * r, 11.4 * r, `Hand:.45 ${b(1)}:.55`], [...m(0, 1, 0.5), 9.6 * r, 9.4 * r, b(1)], [...m(0, 1, 0.94), 10.8 * r, 10.6 * r, `${b(1)}:.55 ${b(2)}:.45`], [...m(1, 2, 0.45), 9 * r, 8.8 * r, b(2)], [...m(1, 2, 0.96), 9.4 * r, 9.2 * r, `${b(2)}:.5 ${b(3)}:.5`], [...m(2, 3, 0.2), 7.6 * r, 7.6 * r, b(3)]], c, { perfil: NOS });
    cor((d, y, p) => GARRA(0.5)); estado.corta = facetas(0.26); const a = m(2, 3, 0.1), e = l[3], meio = m(2, 3, 0.56), arco = [P ? 3 : 1, P ? 2 : 5, P ? -4 : 0]; tubo('mao', 'unha', [[...a, 7.6 * r, 8.6 * r, b(3)], [...m(2, 3, 0.32), 7.4 * r, 8 * r, b(3)], [...meio.map((x, i) => x + arco[i]), 4.6 * r, 5.4 * r, b(3)], [...e, 0.4, 0.4, b(3)]], c, { perfil: UNHA }); estado.corta = facetas(0.14);
  }

  // ---------- pernas ----------
  /** Anel da perna: [frente, frente-fora, fora, costas-fora, costas, costas-dentro, dentro, frente-dentro], cada ponto [d, p]; `incl`: o quanto a frente desce em relação às costas. */
  const nivel = (w, y, incl, ...l) => { const c = l.reduce((s, q) => s + q[1] / 8, 0), b = Math.max(...l.map((q) => Math.abs(q[1] - c))); return [l.map(([d, p]) => dq([d, y + incl * (c - p) / b, p])), w]; };
  estado.corta = facetas(0.1); cor(PELO(0.48));
  loft('coxa', 'coxa', [
    nivel('UpLeg:.45 Hips:.55', 668, 0, [72, 1444], [100, 1456], [112, 1505], [98, 1556], [70, 1574], [40, 1564], [28, 1505], [44, 1454]),
    nivel('UpLeg:.85 Hips:.15', 716, 0, [80, 1429], [119, 1446], [132, 1501], [114, 1556], [74, 1577], [36, 1566], [20, 1500], [44, 1438]),
    nivel('UpLeg', 770, 0, [88, 1419], [130, 1438], [148, 1496], [124, 1549], [80, 1566], [38, 1554], [18, 1494], [48, 1430]),
    nivel('UpLeg', 832, 0, [94, 1418], [138, 1437], [156, 1489], [131, 1540], [86, 1555], [44, 1543], [26, 1487], [55, 1431]),
    nivel('UpLeg', 884, 0, [100, 1424], [139, 1440], [154, 1485], [133, 1531], [94, 1544], [56, 1532], [40, 1485], [65, 1436]),
    nivel('UpLeg:.85 Leg:.15', 926, 0, [107, 1433], [138, 1446], [149, 1486], [133, 1527], [101, 1537], [69, 1527], [54, 1487], [76, 1446]),
    nivel('UpLeg:.5 Leg:.5', 960, 6, [112, 1440], [140, 1454], [150, 1490], [135, 1532], [107, 1544], [80, 1534], [66, 1492], [84, 1454]),
    nivel('UpLeg:.12 Leg:.88', 992, 12, [114, 1452], [142, 1466], [155, 1502], [140, 1546], [110, 1562], [80, 1550], [66, 1506], [86, 1466]),
  ]);
  cor(PELO(0.54)); pedra('coxa', 'quadriceps', [[96, 752, 1424], [130, 760, 1438], [92, 830, 1412], [132, 836, 1430], [104, 888, 1420], [134, 884, 1436], [118, 906, 1434], [62, 800, 1426], [70, 860, 1428], [100, 820, 1460]], 'UpLeg');
  const JO = 'UpLeg:.45 Leg:.55'; cor(PELO(0.6)); pedra('canela', 'joelho', [[112, 906, 1436], [92, 934, 1434], [138, 930, 1440], [97, 976, 1436], [142, 972, 1444], [118, 950, 1424], [116, 978, 1430], [100, 1014, 1462], [138, 1016, 1466], [120, 1022, 1470], [118, 940, 1470]], JO);
  // canela: desce para trás até o jarrete
  cor(PELO(0.44)); loft('canela', 'canela', [
    nivel('Leg:.85 UpLeg:.15', 976, 14, [114, 1450], [142, 1464], [154, 1500], [140, 1542], [110, 1558], [82, 1546], [68, 1504], [88, 1464]),
    nivel('Leg', 1008, 18, [116, 1462], [148, 1478], [164, 1520], [146, 1562], [114, 1580], [82, 1566], [66, 1522], [86, 1478]),
    nivel('Leg', 1044, 20, [118, 1484], [150, 1498], [166, 1534], [148, 1570], [116, 1586], [84, 1572], [66, 1536], [88, 1498]),
    nivel('Leg', 1080, 19, [122, 1508], [146, 1518], [157, 1546], [146, 1578], [122, 1592], [98, 1580], [84, 1548], [100, 1518]),
    nivel('Leg:.8 Foot:.2', 1110, 15, [127, 1524], [147, 1532], [157, 1560], [147, 1594], [127, 1608], [106, 1594], [94, 1562], [106, 1532]),
    nivel('Leg:.35 Foot:.65', 1138, 6, [131, 1532], [152, 1540], [161, 1566], [151, 1596], [131, 1606], [109, 1596], [97, 1566], [110, 1540]),
    nivel('Foot', 1168, 0, [137, 1532], [157, 1540], [166, 1564], [156, 1590], [137, 1598], [117, 1590], [106, 1564], [117, 1540]),
  ]);
  cor(PELO(0.52)); pedra('canela', 'gemeo', [[90, 990, 1556], [130, 988, 1560], [150, 1012, 1560], [76, 1016, 1562], [112, 1020, 1590], [140, 1052, 1578], [86, 1056, 1580], [114, 1062, 1596], [124, 1086, 1592], [112, 1010, 1530]], 'Leg');
  estado.corta = facetas(0.18); for (const [l, w, t] of [[[[112, 1090, 1572], [144, 1090, 1574], [112, 1114, 1588], [146, 1114, 1590], [128, 1082, 1592], [128, 1068, 1615]], 'Leg:.6 Foot:.4', 0.54], [[[110, 1112, 1578], [148, 1112, 1580], [112, 1142, 1594], [150, 1142, 1596], [130, 1101, 1606], [131, 1094, 1633]], 'Foot:.8 Leg:.2', 0.5], [[[112, 1138, 1580], [152, 1138, 1582], [116, 1168, 1590], [154, 1168, 1592], [133, 1129, 1610], [133, 1127, 1636]], 'Foot', 0.46]]) { cor(PELO(t)); pedra('canela', 'mecha', l, w); }

  // ---------- pés: metatarso em pé e pata de quatro dedos. (u para fora, v para a ponta, h do chão), em pixels ----------
  const [sR, cR] = [Math.sin(RUMO_PE * GRAU), Math.cos(RUMO_PE * GRAU)], BOLA = [170, 1503], pe = (u, v, h) => [BOLA[0] + v * sR + u * cR, CHAO - h, BOLA[1] - v * cR + u * sR];
  estado.corta = facetas(0.12); cor((d, y) => PELO(0.46 + 0.04 * sm(y, 1200, 1300)));
  loft('pe', 'metatarso', [oct(136, 1160, 1565, 30, 32, 'Foot'), oct(142, 1200, 1557, 30, 31, 'Foot'), oct(149, 1240, 1545, 31, 32, 'Foot'), oct(156, 1275, 1533, 34, 37, 'Foot'), oct(162, 1306, 1522, 40, 45, 'Foot'), oct(168, 1332, 1513, 46, 53, 'Foot:.85 ToeBase:.15'), oct(168, 1356, 1512, 45, 50, 'Foot:.7 ToeBase:.3'), oct(168, 1367, 1512, 38, 42, 'Foot:.7 ToeBase:.3')]);
  const sola = (v, a, h, w, u0 = 0) => [[[-1, 0], [-1, 0.45], [-0.55, 0.9], [0, 1], [0.55, 0.9], [1, 0.45], [1, 0]].map(([x, y]) => dq(pe(u0 + x * a, v, y * h))), w];
  cor(PELO(0.46)); loft('pe', 'pe', [sola(-46, 30, 34, 'Foot'), sola(-30, 42, 62, 'Foot'), sola(-4, 50, 74, 'Foot:.6 ToeBase:.4'), sola(18, 52, 56, 'Foot:.25 ToeBase:.75', 2), sola(34, 46, 38, 'ToeBase', 3), sola(42, 38, 20, 'ToeBase', 3)]);
  for (const [k, l, r, w = 1] of [['fora', [[34, -14, 62], [40, 10, 54], [45, 30, 44], [47, 44, 34], [52, 80]], 1], ['meio', [[8, -12, 78], [9, 22, 64], [11, 46, 52], [12, 62, 38], [15, 104]], 1.06], ['dentro', [[-20, -14, 70], [-24, 14, 58], [-28, 38, 46], [-30, 52, 35], [-34, 90]], 1.02]]) {
    const [A, B, C, E, P] = l, anel = ([u, v, h], a, h0, t) => [[[-1, 0], [-0.95, 0.6], [-0.45, 0.97], [0.45, 0.97], [0.95, 0.6], [1, 0]].map(([x, y]) => dq(pe(u + x * a * r, v, h0 + y * (h - h0)))), t];
    cor((d, y) => PELO(0.54 - 0.06 * sm(y, 1310, 1350))); estado.corta = facetas(0.14); loft('pe', 'dedo', [anel(A, 11, 24, 'Foot:.7 ToeBase:.3'), anel(B, 15, 6, 'Foot:.3 ToeBase:.7'), anel(C, 17, 0, 'ToeBase'), anel(E, 14.5, 0, 'ToeBase')]);
    const at = (t, h, b, h0) => anel([E[0] + (P[0] - E[0]) * t, E[1] + (P[1] - E[1]) * t, h], b, h0, 'ToeBase'); cor(GARRA(0.52)); estado.corta = facetas(0.26); loft('pe', 'unha', [at(-0.14, 33, 9, 7), at(0.12, 33, 9, 4), at(0.45, 25, 6.8, 1), at(0.75, 11, 3.8, -2), at(1, -1, 0.4, -2)]);
  }
  estado.corta = facetas(0.12); cor(PELO(0.42)); pedra('pe', 'polegar', [pe(-42, -20, 40), pe(-50, 0, 30), pe(-50, 14, 14), pe(-44, 18, 0), pe(-30, 10, 44), pe(-44, -22, 2), pe(-28, 16, 2)].map((q) => [...q]), 'ToeBase:.6 Foot:.4');

  // ---------- cauda: sai do cóccix, desce e vira para a direita dele, com a ponta erguida ----------
  const FIO = [[0, 660, 1566, 18], [0, 700, 1594, 32], [0, 748, 1618, 44], [-2, 806, 1645, 54], [-8, 862, 1674, 63], [-28, 914, 1708, 69], [-70, 954, 1748, 68], [-124, 978, 1796, 59], [-184, 980, 1844, 45], [-232, 964, 1884, 26], [-276, 938, 1920, 0.5]];
  const curva = new T.CatmullRomCurve3(FIO.map((q) => dq(q))), TOT = curva.getLength(), arcoDe = (() => { const A = CAUDA.map((q) => { const p = dq(q); let m = 9, t = 0; for (let i = 0; i <= 200; i++) { const e = curva.getPointAt(i / 200).distanceTo(p); if (e < m) { m = e; t = i / 200; } } return t; }); return A; })();
  const pesoCauda = (t) => { const w = new Map(); let i = 0; while (i < 4 && t > arcoDe[i + 1]) i++; const a = arcoDe[i], b = arcoDe[i + 1] ?? 1.3, k = sm(t, lerp(a, b, 0.55), b + (b - a) * 0.2), antes = i ? sm(t, a - (a - arcoDe[i - 1]) * 0.45, a + (b - a) * 0.2) : 1; let x = i < 4 ? k : 0; w.set(J['Cauda' + (i + 1)], (1 - x) * antes); if (x > 0.001) w.set(J['Cauda' + (i + 2)], x); if (antes < 0.999) w.set(J['Cauda' + i], (1 - x) * (1 - antes)); return w; };
  const raioCauda = (t) => { let i = 1; const us = FIO.map((_, k) => k / (FIO.length - 1)); const u = curva.getUtoTmapping(t); while (i < us.length - 1 && us[i] < u) i++; return lerp(FIO[i - 1][3], FIO[i][3], (u - us[i - 1]) / (us[i] - us[i - 1])); };
  const quadroCauda = (t) => { const c = curva.getPointAt(t), d = curva.getTangentAt(t), u = V(0, 1, -0.55).normalize(); u.addScaledVector(d, -u.dot(d)).normalize(); return { c, d, u, l: d.clone().cross(u) }; }; // u: por cima; l: para o lado
  const violeta = (t) => 0.3 * sm(t, 0.62, 0.86), corCauda = (tom) => { estado.zona = 'principal'; estado.mix = (v) => { const q = V(v.x - CX, v.y, v.z); let m = 9, t = 0; for (let i = 0; i <= 60; i++) { const e = curva.getPointAt(i / 60).distanceTo(q); if (e < m) { m = e; t = i / 60; } } return [violeta(t), 0, tom, 0]; }; };
  corCauda(0.48); estado.corta = facetas(0.15);
  const NOVE = [[1, 0.1], [0.72, 0.72], [0.12, 1], [-0.6, 0.78], [-1, 0.16], [-0.78, -0.62], [-0.1, -0.98], [0.62, -0.74]]; loft('cauda', 'cauda', [0.005, 0.07, 0.15, 0.25, 0.35, 0.45, 0.55, 0.65, 0.75, 0.86, 0.94, 0.998].map((t, i) => { const { c, u, l } = quadroCauda(t), r = Math.max(0.6, raioCauda(t)) / ESC, z = i % 2 ? 1.05 : 0.95; return [NOVE.map(([a, b], k) => c.clone().addScaledVector(l, a * r * (k % 2 ? z : 2 - z)).addScaledVector(u, b * r * 1.02)), pesoCauda(t)].map((x, k) => (k ? () => x : x)); }), unico);
  /** Tufo da cauda: nasce em `t`, no ângulo `a` em volta do fio (0 = por cima, 90 = lado de fora do corpo), e aponta para a ponta. `L`: comprimento, `r`: meia largura, `abre`: o quanto se afasta. */
  const tufo = (t, a, L, r, abre = 0.5, tom = 0.5) => { const { c, d, u, l } = quadroCauda(t), n = u.clone().multiplyScalar(Math.cos(a * GRAU)).addScaledVector(l, Math.sin(a * GRAU)), R = raioCauda(t) / ESC, k = L / ESC, w = pesoCauda(Math.min(1, t + 0.04)), P = [c.clone().addScaledVector(n, R * 0.6).addScaledVector(d, -k * 0.25), c.clone().addScaledVector(n, R * 0.98).addScaledVector(d, k * 0.3), c.clone().addScaledVector(n, R + k * abre * 0.45).addScaledVector(d, k * 0.95)]; corCauda(tom); estado.corta = facetas(0.17);
    loft('cauda', 'mecha', P.map((p, i) => { const s = P[Math.min(2, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize(), U = n.clone().cross(s).normalize(), W = s.clone().cross(U), q = [r, r * 0.86, 0.5][i] / ESC; return [MECHA.map(([x, y]) => p.clone().addScaledVector(U, x * q).addScaledVector(W, y * q * 0.5)), () => w]; }), unico); };
  for (const q of [[0.05, 0, 120, 34, 0.12, 0.58], [0.07, 70, 104, 28, 0.16, 0.52], [0.07, -70, 104, 28, 0.16, 0.52], [0.1, 180, 96, 30, 0.2, 0.42], [0.22, 32, 128, 36, 0.22, 0.56], [0.22, -34, 128, 36, 0.22, 0.54], [0.26, 105, 124, 34, 0.2, 0.47], [0.26, -105, 124, 34, 0.2, 0.46], [0.3, 180, 150, 38, 0.3, 0.42], [0.42, 0, 130, 38, 0.26, 0.56], [0.44, 65, 132, 36, 0.22, 0.52], [0.44, -65, 132, 36, 0.22, 0.5], [0.47, 135, 138, 36, 0.32, 0.45], [0.47, -135, 138, 36, 0.32, 0.43], [0.6, 180, 134, 36, 0.4, 0.42], [0.62, 28, 122, 34, 0.3, 0.55], [0.62, -40, 122, 34, 0.3, 0.53], [0.66, 100, 116, 32, 0.32, 0.48], [0.66, -110, 116, 32, 0.32, 0.46], [0.74, 172, 112, 28, 0.45, 0.44], [0.78, 0, 96, 26, 0.42, 0.54]]) tufo(...q);

  // ---------- manchas claras e marcas acesas ----------
  estado.corta = null; const doCorpo = (t) => !/^(cauda|mao)/.test(t.peca), doBraco = (t) => /^(braco|antebraco)/.test(t.peca), tronco = (t) => t.peca === 'tronco' && t.tag !== 'juba', perna = (t) => /^(coxa|canela|quadril|pe)/.test(t.peca);
  mancha('F', [[496, 452], [440, 462], [430, 480], [436, 508], [436, 530], [430, 548], [438, 590], [441, 640], [452, 656], [496, 656]], VENTRE(0.42), { serve: (t) => t.tag === 'tronco' });
  // peito claro no meio, com o recorte da folha
  mancha('F', [[496, 368], [450, 372], [428, 382], [404, 400], [408, 412], [396, 420], [420, 440], [432, 452], [478, 446], [496, 442]], VENTRE(0.58), { serve: (t) => t.tag === 'peito' }); mancha('F', [[430, 400], [448, 404], [464, 440], [440, 446], [424, 430], [408, 406]], VENTRE(0.7), { serve: (t) => t.tag === 'peito', alto: 1.5 });
  marca('F', [[372, 366], [394, 366], [412, 388], [452, 399], [464, 441], [440, 410], [416, 404], [406, 416], [402, 400], [398, 390], [384, 382]], [430, 396], 70, { serve: tronco, alto: 2.2 }); marca('F', [[389, 408], [410, 418], [428, 429], [433, 462], [422, 436], [404, 426]], [426, 432], 46, { serve: tronco, alto: 2.2 });
  // rosto: focinho e bochechas claros, dois raios na testa e um risco debaixo de cada olho (só aparecem sem a máscara)
  const ROSTO = { serve: (t) => /^(cabeca|cara)$/.test(t.peca) && !/juba|dente|nariz|olho|orbita|sobrancelha|gengiva|lingua|boca/.test(t.tag), alto: 1.2, peca: 'cara' }, mf = (l) => l.map(([x, y]) => [MEIO - x * 0.7, 270 + (y - 540) * 0.7]), mo = (l) => l.map(([p, y]) => [1285 + (1886 - p) * 0.7, 270 + (y - 540) * 0.7]);
  mancha('O', mo([[1806, 482], [1782, 482], [1750, 478], [1716, 474], [1690, 458], [1662, 456], [1684, 470], [1640, 478], [1668, 490], [1650, 508], [1680, 512], [1660, 532], [1690, 536], [1684, 560], [1720, 570], [1800, 566], [1810, 520]]), VENTRE(0.52), ROSTO);
  marca('F', mf([[53, 356], [42, 364], [38, 377], [43, 391], [26, 401], [18, 424], [30, 414], [54, 395], [48, 377]]), null, 200, { ...ROSTO, alto: 1.8 }); marca('O', mo([[1700, 436], [1712, 442], [1720, 460], [1736, 472], [1758, 476], [1740, 480], [1718, 474], [1706, 456], [1694, 448]]), null, 200, { ...ROSTO, alto: 1.8 });
  // costelas
  marca('F', [[384, 464], [398, 470], [412, 488], [436, 508], [418, 503], [402, 490], [396, 478]], [424, 502], 60, { serve: tronco, alto: 1.8 }); marca('F', [[402, 505], [414, 514], [430, 530], [437, 552], [424, 536], [410, 526]], [402, 505], 200, { serve: tronco, alto: 1.8 });
  marca('O', [[1484, 462], [1468, 466], [1454, 484], [1438, 504], [1456, 492], [1474, 478]], [1440, 500], 60, { serve: tronco, alto: 1.8 }); marca('O', [[1500, 484], [1476, 496], [1454, 522], [1452, 544], [1466, 524], [1484, 508]], [1500, 484], 160, { serve: tronco, alto: 1.8 });
  // escápulas
  marca('T', [[1962, 326], [1974, 340], [1992, 356], [2000, 364], [2004, 392], [2010, 430], [2022, 470], [2008, 440], [1994, 412], [1974, 398], [1960, 380], [1978, 388], [1999, 400], [1996, 376], [1978, 358], [1968, 346]], [1994, 368], 90, { serve: tronco, alto: 1.6 });
  // coração no ombro e as marcas do braço
  marca('O', [[1538, 318], [1503, 327], [1496, 350], [1487, 376], [1500, 393], [1512, 402], [1518, 436], [1527, 438], [1522, 404], [1536, 409], [1548, 440], [1552, 436], [1546, 404], [1521, 394], [1502, 376], [1510, 346], [1519, 344], [1524, 331]], [1508, 340], 90, { serve: doBraco, alto: 1.6 });
  marca('O', [[1517, 338], [1526, 346], [1541, 352], [1563, 332], [1586, 344], [1594, 378], [1592, 387], [1612, 360], [1607, 378], [1588, 398], [1581, 426], [1577, 422], [1579, 401], [1565, 412], [1551, 437], [1559, 405], [1582, 385], [1580, 364], [1572, 351], [1563, 346], [1541, 367], [1517, 350]], [1562, 340], 80, { serve: doBraco, alto: 1.6 });
  marca('O', [[1561, 306], [1576, 311], [1599, 331], [1584, 326], [1567, 316]], null, 90, { serve: doBraco, alto: 1.6 });
  marca('O', [[1502, 484], [1508, 444], [1521, 446], [1534, 452], [1542, 471], [1530, 463], [1516, 461], [1507, 482]], [1516, 450], 50, { serve: doBraco, alto: 1.6 }); marca('O', [[1543, 510], [1548, 470], [1560, 453], [1597, 445], [1604, 430], [1612, 454], [1601, 460], [1571, 467], [1558, 482]], [1556, 466], 60, { serve: doBraco, alto: 1.6 });
  marca('T', [[1852, 478], [1862, 464], [1896, 462], [1906, 450], [1926, 439], [1902, 446], [1868, 456], [1858, 460]], [1880, 460], 60, { serve: doBraco, alto: 1.6 });
  marca('O', [[1577, 520], [1554, 548], [1519, 576], [1516, 622], [1500, 672], [1508, 672], [1524, 632], [1531, 592], [1554, 579], [1570, 560]], [1545, 570], 90, { serve: doBraco, alto: 1.6 }); marca('F', [[262, 528], [250, 556], [252, 568], [266, 592], [260, 630], [258, 668], [263, 666], [268, 630], [279, 590], [262, 562]], [266, 590], 90, { serve: (t) => t.tag === 'antebraco' || t.tag === 'cotovelo', alto: 1.6 });
  // dorso da mão: um raio para cada dedo
  for (const l of [[[1479, 746], [1484, 748], [1462, 804], [1451, 800]], [[1495, 744], [1500, 746], [1484, 812], [1474, 811]], [[1509, 752], [1514, 754], [1506, 814], [1495, 812]], [[1522, 760], [1525, 762], [1525, 810], [1516, 811]]]) marca('O', l, [1500, 720], 110, { serve: (t) => t.tag === 'mao', alto: 1.2 });
  // coxas e canelas
  mancha('F', [[414, 690], [432, 728], [438, 760], [430, 805], [410, 830], [394, 780], [398, 740]], PELO(0.62), { serve: perna }); mancha('F', [[440, 716], [456, 750], [462, 770], [450, 830], [446, 890], [436, 850], [434, 780], [432, 740]], VENTRE(0.42), { serve: perna });
  marca('F', [[390, 676], [376, 714], [390, 752], [379, 800], [378, 834], [398, 790], [404, 753], [392, 720], [394, 692]], [396, 760], 80, { serve: perna, alto: 1.6 }); marca('F', [[349, 760], [344, 800], [344, 836], [354, 858], [362, 892], [360, 860], [351, 834], [352, 800]], [346, 830], 240, { serve: perna, alto: 1.6 });
  marca('O', [[1456, 712], [1436, 738], [1430, 774], [1437, 772], [1444, 744], [1462, 724]], [1436, 750], 60, { serve: perna, alto: 1.6 });
  marca('T', [[1967, 758], [1948, 778], [1943, 797], [1955, 783]], null, 200, { serve: perna, alto: 1.6 }); marca('T', [[1957, 790], [1950, 812], [1934, 826], [1923, 868], [1931, 850], [1949, 826]], null, 200, { serve: perna, alto: 1.6 });
  marca('O', [[1569, 1096], [1562, 1114], [1536, 1152], [1551, 1142], [1566, 1124]], [1550, 1130], 160, { serve: perna, alto: 1.6 }); marca('O', [[1563, 1148], [1541, 1166], [1531, 1194], [1546, 1180]], [1540, 1176], 160, { serve: perna, alto: 1.6 });
  // cauda
  const RABO = { serve: (t) => /^cauda/.test(t.peca), par: false, alto: 1.8 };
  for (const [v, l, c] of [['T', [[2072, 826], [2078, 868], [2092, 925], [2102, 966], [2090, 940], [2074, 890]], [2094, 930]], ['T', [[2116, 862], [2124, 902], [2150, 958], [2132, 950], [2094, 900], [2122, 926]], [2130, 940]], ['T', [[2120, 868], [2154, 904], [2136, 896], [2128, 900]], [2130, 890]], ['T', [[2158, 962], [2180, 984], [2232, 992], [2200, 1000], [2170, 992]], [2190, 990]], ['T', [[2120, 990], [2164, 1006], [2214, 1022], [2170, 1024], [2140, 1010]], [2180, 1016]]]) marca(v, l, c, 90, RABO);
  for (const [l, c] of [[[[1663, 818], [1680, 874], [1698, 930], [1682, 904], [1670, 862]], [1690, 900]], [[[1690, 896], [1714, 914], [1770, 948], [1734, 942], [1706, 922]], [1730, 930]], [[[1722, 880], [1742, 908], [1756, 940], [1734, 916]], [1740, 910]], [[[1722, 964], [1762, 990], [1800, 1000], [1756, 1000]], [1770, 990]]]) mancha('O', l, (...k) => [1 - 0.4 * sm(Math.hypot(k[2] - c[0], k[1] - c[1]), 20, 90), 0, 0.5, 0], { ...RABO });

  // ---------- equipamento ----------
  const antes = tris.length;
  // ---------- outras máscaras ----------
  // Uma casca inteira, do alto da testa ao beiço, com o buraco dos olhos: cada modelo puxa os pontos para um lado e veste os detalhes por cima. Mesma folga da Máscara do Núcleo.
  const KM = ([x, y, p, w]) => E([x * 1.05, y, p + 4, w]), km = (o) => Object.fromEntries(Object.entries(o).map(([n, k]) => [n, KM(k)])), FR = { frente: [0, 0.25, 1] }, FL = { frente: [0.55, 0.1, 0.83] };
  const CASCA = {
    c: [0, 330, 1712], e1: [46, 362, 1708], e2: [76, 394, 1702], e3: [94, 432, 1702], m1: [0, 376, 1746], m2: [36, 398, 1738], m3: [64, 426, 1736], b1: [0, 440, 1808], b2: [28, 444, 1801], b3: [62, 438, 1770], b4: [96, 452, 1706],
    n1: [0, 500, 1844], n2: [29, 488, 1807], t: [0, 536, 1898], s: [32, 530, 1863], e6: [46, 526, 1798], l1: [46, 560, 1804], l2: [25, 584, 1857], l3: [0, 574, 1873],
    o1: [40, 472, 1786], o2: [52, 455, 1779], o3: [74, 448, 1755], o4: [95, 462, 1709], o5: [80, 476, 1733], o6: [58, 484, 1767], k1: [116, 472, 1664], k2: [126, 522, 1640], k3: [104, 554, 1668], k4: [80, 556, 1721], k5: [54, 552, 1778],
  }, FACES = ['c e1 m2 m1 +.05', 'e1 e2 m3 m2 +.02', 'e2 e3 b4 m3 -.03', 'm1 m2 b2 b1 +.04', 'm2 m3 b3 b2', 'm3 b4 b3 -.04', 'b1 b2 n2 n1 +.06', 'n1 n2 s t +.03', 'n2 e6 s -.02', 's e6 l1 l2 -.1', 't s l2 l3 -.14', 'b2 b3 o3 o2 -.05', 'b3 b4 o4 o3 -.03', 'b2 o2 o1 n2 +.02', 'n2 o1 o6 e6 -.02', 'e6 o6 k5', 'e6 k5 l1 -.05', 'b4 k1 o4 +.04', 'o4 k1 k2 o5', 'o5 k2 k3 k4 -.04', 'o5 k4 k5 o6 -.02'];
  /** Casca inteira com o fundo escuro atrás dos olhos e a brasa: `br` = losango aceso, [x, y] do estudo. */
  function rostoMascara(M, pts, mix, br) {
    const Q = { ...CASCA, ...pts }; estado.corta = facetas(0.2); cor(mix); central(M, 'casca', km(Q), FACES, HD, { funda: 0.05, furo: 0.02, ...FR });
    const o = [Q.o1, Q.o2, Q.o3, Q.o4, Q.o5, Q.o6]; estado.corta = null; cor(NEGRO(0.5)); musculo(M, 'fresta', km(Object.fromEntries(o.map(([x, y, p], i) => ['a' + i, [x, y, p - 3]]))), ['a0 a1 a2 a3 a4 a5'], HD, { funda: 0.01, ...FL });
    const plano = new T.Plane().setFromCoplanarPoints(...[Q.o1, Q.o3, Q.o5].map((k) => dq(KM(k)))), F = V(...FL.frente).normalize(); cor(ACESO(0.72), 'nucleo');
    malha(M, 'olho', Object.fromEntries(br.map(([x, y], i) => { const q = dq(KM([x, y, 1760])), n = plano.normal; return ['a' + i, q.addScaledVector(F, -(q.dot(n) + plano.constant) / F.dot(n) + 0.002)]; })), [br.map((_, i) => 'a' + i).join(' ')], HD, { funda: 0.006, ...FL });
  }
  /** Desenho deitado na máscara: contorno [x, y] do estudo, visto de `N`. `l` maior que 4 pontos vira tira de quadros (ida e volta). */
  const deita = (M, tag, l, N, alto = 1.6, { par = true, p = 1800 } = {}) => { const n = V(...N).normalize(), q = l.map(([x, y]) => { const c = pousa(dq(KM([x, y, p])), n, (t) => t.peca.startsWith(M) && !/olho|fresta|risco/.test(t.tag)); if (!c) throw new Error(`${M}: ${tag} fora da máscara (${x}, ${y})`); return c.addScaledVector(n, alto / ESC); }), m = q.length / 2, f = m > 2 ? Array.from({ length: m - 1 }, (_, i) => `a${i} a${i + 1} a${2 * m - 2 - i} a${2 * m - 1 - i}`) : ['a0 a1 a2 a3'.slice(0, q.length * 3 - 1)]; malha(M, 'risco' + tag, Object.fromEntries(q.map((c, i) => ['a' + i, c])), f, HD, { funda: 0.004, frente: N, par }); };
  /** Risco que nasce fino, engorda e afina: linha [x, y] com a meia largura de cada ponto. */
  const risca = (M, l, N, alto, op) => { const a = [], b = []; l.forEach(([x, y, w], i) => { const [x0, y0] = l[Math.max(0, i - 1)], [x1, y1] = l[Math.min(l.length - 1, i + 1)], d = Math.hypot(x1 - x0, y1 - y0) || 1, u = -(y1 - y0) / d * w, v = (x1 - x0) / d * w; a.push([x + u, y + v]); b.unshift([x - u, y - v]); }); deita(M, '', [...a, ...b], N, alto, op); };
  const queixada = (M, mix, { proa = 664, larga = 1 } = {}) => { estado.corta = facetas(0.2); cor(mix); central(M, 'queixo', km({ c: [0, 587, 1868], b: [20 * larga, 588, 1855], a: [38 * larga, 590, 1812], h: [50, 574, 1770], j: [61, 562, 1744], d: [0, 626, 1860], e: [20 * larga, 630, 1846], f: [37 * larga, 624, 1806], i: [50, 602, 1766], g: [0, 644, 1806], t: [0, proa, 1842] }), ['c b e d +.07', 'b a f e -.03', 'a h i f -.05', 'h j i -.08', 'd e t +.04', 'e g t -.1', 'e f g -.12'], MB, { funda: 0.012 }); };
  const garfo = (M, w, l, mix = MARFIM(0.52)) => { cor(mix); estado.corta = null; for (const [x, y0, y1, p, q, v = 0] of l) pedra(M, 'presa', [[x - q, y0, p], [x + q, y0, p - 3], [x, y0, p + q], [x, y0, p - q], [x - q * 0.55 + v * 0.3, lerp(y0, y1, 0.52), p + 2], [x + q * 0.55 + v * 0.3, lerp(y0, y1, 0.52), p - 1], [x + v, y1, p - 2]].map(KM), w); };
  /** Chifre ou espinho em curva: pontos [x, y, p, raio]. */
  const chifre = (M, l, cima = [0, 0, 1], tag = 'chifre') => { estado.corta = facetas(0.2); tubo(M, tag, l.map((k) => [...KM(k).slice(0, 3), k[3] * 0.7, k[3] * 0.7, HD]), cima); };

  mascara('mascara'); mascara('elmo'); mascaraCranio('mcranio'); mascaraLua('mlua'); mascaraRubra('mrubra'); coleira(); algemas(); cinto(); tornozeleiras();
  const equipamento = tris.splice(antes);

  function mascara(M) {
    // Placa da testa com o cristal, bico, asa da têmpora, bochecha com o olho rasgado e dois chifres de ouro à frente das orelhas. Um pouco mais larga que no estudo, para o focinho caber dentro.
    const K = ([x, y, p, w]) => E([x * 1.05, y, p + 4, w]), ko = (o) => Object.fromEntries(Object.entries(o).map(([n, k]) => [n, K(k)])), mc = (tag, o, f, w, op) => central(M, tag, ko(o), f, w, op), mm = (tag, o, f, w, op) => musculo(M, tag, ko(o), f, w, op);
    estado.corta = facetas(0.2); cor(OURO(0.5));
    mc('moldura', {
      c: [0, 328, 1714], e1: [46, 360, 1710], e2: [74, 392, 1703], e3: [88, 440, 1707], e4: [66, 456, 1746], e5: [48, 490, 1777], e6: [45, 526, 1797], a: [0, 350, 1734], b: [30, 370, 1729], k: [57, 392, 1724], d: [58, 418, 1739], e: [35, 442, 1778], f: [28, 480, 1799], g: [0, 507, 1835],
      s: [32, 531, 1862], t: [0, 541, 1899], l1: [46, 560, 1804], l2: [25, 584, 1856], l3: [0, 574, 1872],
    }, ['c e1 b a +.08', 'e1 e2 k b +.03', 'e2 e3 d k', 'e3 e4 e d -.03', 'e4 e5 f e +.06', 'e5 e6 s f +.01', 'f s g +.04', 'g s t +.1', 's e6 l1 l2 -.1', 't s l2 l3 -.15'], HD, { funda: -0.06, furo: 0.04 });
    // cristal: abaulado, com um losango mais claro no alto
    cor(ACESO(0.5), 'nucleo'); estado.corta = null; mc('nucleo', {
      a: [0, 352, 1735], b: [29.4, 371.6, 1730], c: [55.8, 393, 1725], d: [56.8, 417.4, 1740], e: [34.2, 441, 1779], f: [27.4, 479, 1800], g: [0, 505.4, 1835], m1: [0, 380, 1764], m2: [33, 405, 1752], m3: [0, 441, 1806], m4: [0, 476, 1825], m5: [19, 446, 1795],
    }, ['a b m1 +.18', 'b c m2 m1 +.06', 'c d m2 -.06', 'd e m5 m2 -.14', 'm1 m2 m5 m3 +.24', 'e f m5 -.2', 'f m4 m5 -.05', 'f g m4 -.16', 'm5 m4 m3 +.08'], HD, { funda: -0.02 });
    // canal aceso entre a placa e a asa: nasce na têmpora, passa pelo canto do olho e morre na boca
    const ca = { a: [83, 444, 1712], b: [79, 446, 1722], c: [65, 470, 1744], d: [55, 476, 1764], e: [56, 496, 1764], f: [48, 498, 1780], g: [52, 522, 1774], h: [46, 526, 1790], i: [48, 548, 1788], j: [43, 552, 1800], k: [44, 566, 1798], l: [41, 566, 1804] }, cf = ['a b d c', 'c d f e', 'e f h g', 'g h j i', 'i j l k'];
    cor(NEGRO(0.5)); mm('fenda', Object.fromEntries(Object.entries(ca).map(([n, [x, y, p]], i) => [n, [x + (i % 2 ? -4 : 3), y - (i < 2 ? 3 : 0), p - 1]])), cf, HD, { funda: -0.02 }); cor(ACESO(0.56), 'nucleo'); mm('canal', Object.fromEntries(Object.entries(ca).map(([n, [x, y, p]]) => [n, [x, y, p + 0.8]])), cf, HD, { funda: -0.01 });
    // asa da têmpora: sobe em ponta atrás do chifre e desce como pálpebra até o canal
    estado.corta = facetas(0.2); cor(OURO(0.52)); mm('asa', { w0: [131, 360, 1622], w1: [139, 444, 1617], w2: [121, 441, 1654], w3: [99, 474, 1698], w4: [77, 500, 1733], w5: [55, 516, 1767], u1: [115, 418, 1652], u2: [97, 432, 1696], u3: [78, 452, 1726], u4: [60, 484, 1758] }, ['w0 w1 w2 u1 +.02', 'u1 w2 w3 u2 +.07', 'u2 w3 w4 u3 +.03', 'u3 w4 w5 u4 -.03'], HD, { funda: -0.028 });
    cor(OURO(0.55)); const fe = M === 'elmo' ? 16 : 0; musculo(M, 'espinho', ko({ a: [108 + fe, 452, 1650], b: [94 + fe, 456, 1682], c: [92 + fe, 484, 1684], d: [106 + fe, 490, 1652], t: [153 + fe * 1.4, 471, 1602] }), ['a b t +.06', 'b c t', 'c d t -.08', 'd a t -.04'], HD, { funda: 0.01 });
    // bochecha, com a fresta do olho aberta no meio
    cor(OURO(0.5)); mm('bochecha', { k0: [123, 533, 1636], k1: [103, 490, 1690], k2: [85, 487, 1713], k3: [66, 500, 1749], k4: [57, 524, 1766], k5: [53, 549, 1776], k6: [67, 562, 1752], k7: [83, 554, 1720], k8: [102, 554, 1664], h1: [94, 516, 1695], h2: [81, 500, 1717], h3: [66, 508, 1746], h4: [61, 526, 1759], h5: [77, 532, 1730], h6: [92, 527, 1700] },
      ['k0 k1 h1 +.05', 'k1 k2 h2 h1 +.07', 'k2 k3 h3 h2 +.03', 'k3 k4 h4 h3', 'k4 k5 h4 -.03', 'k5 k6 h5 h4 -.04', 'k6 k7 h5 -.02', 'k7 k8 h6 h5 -.06', 'k8 k0 h6 -.08', 'k0 h1 h6 -.02'], HD, { funda: 0.028, furo: 0.02, frente: [0.6, 0, 0.8] });
    const RO = { funda: 0.01, frente: [0.6, 0, 0.8] }; cor(NEGRO(0.5)); estado.corta = null; mm('fresta', { a: [94, 516, 1693], b: [81, 500, 1715], c: [66, 508, 1744], d: [61, 526, 1757], e: [77, 532, 1728], f: [92, 527, 1698] }, ['a b c d e f'], HD, RO);
    cor(OURO(0.58)); mm('palpebra', { a: [93, 514, 1697], b: [81, 501, 1719], c: [66, 509, 1748], d: [71, 516, 1741], e: [82, 512, 1722] }, ['a b e +.06', 'b c d e -.04'], HD, RO); cor(ACESO(0.6), 'nucleo'); mm('canal', { a: [88, 522, 1704], b: [77, 517, 1731], c: [58, 517, 1767], d: [53, 530, 1774], e: [75, 526, 1735] }, ['a b e', 'b c d e'], HD, RO);
    estado.corta = facetas(0.2); cor(OURO(0.52)); musculo(M, 'espinho', ko({ a: [73, 557, 1738], b: [62, 557, 1756], c: [63, 567, 1748], t: [66, 582, 1722] }), ['a b t +.05', 'b c t -.06', 'c a t -.04'], HD, { funda: 0.008 });
    // chifres: nascem na têmpora, abrem para fora e curvam para cima e para a frente, ocos na face da frente. [fora, borda, fundo, fundo, borda, dentro, costas]
    const CH = [[[104, 424, 1688], [99, 425, 1692], [97, 424, 1690], [94, 422, 1692], [91, 421, 1698], [86, 414, 1698], [96, 416, 1674]], [[135, 372, 1648], [114, 376, 1685], [108, 374, 1676], [77, 373, 1696], [73, 376, 1709], [61, 370, 1704], [94, 360, 1640]], [[121, 318, 1669], [105, 322, 1701], [100, 320, 1694], [83, 320, 1709], [80, 323, 1720], [71, 319, 1716], [94, 310, 1668]], [[103, 272, 1709], [94, 275, 1730], [91, 272, 1726], [84, 272, 1734], [82, 275, 1745], [75, 268, 1746], [87, 262, 1712]], [[95, 236, 1733], [87, 240, 1747], [85, 239, 1746], [82, 239, 1747], [80, 240, 1752], [75, 237, 1753], [82, 230, 1737]], [[90, 196, 1750], [89.5, 196, 1751], [89, 196, 1751], [88.6, 196, 1751], [88.2, 196, 1751.4], [88, 196, 1751.4], [89, 195.5, 1750]]];
    cor(OURO(0.54)); loft(M, 'chifre', CH.map((l) => [l.map((k) => dq(K(k))), HD]));
    cor(JADE(0.46), 'detalhe'); const jd = (i, k, x) => { const a = CH[i][1], b = CH[i][4]; return a.map((v, n) => v + (b[n] - v) * k + (n === 2 ? x : 0)); }; mm('vao', { a: [94, 414, 1692], b: jd(1, 0.1, -5), c: jd(1, 0.9, -5), d: jd(2, 0.1, -4), e: jd(2, 0.9, -4), f: jd(3, 0.1, -2.4), g: jd(3, 0.9, -2.4), t: [86, 252, 1742], m: jd(1, 0.55, -9), n: jd(2, 0.5, -7) }, ['a b m -.06', 'a m c +.04', 'b d n m -.1', 'm n e c +.08', 'd f g e n', 'f t g -.04'], HD, { funda: -0.004 });
    // presas de fora: descem por baixo do bico, à frente da queixeira
    cor(MARFIM(0.52)); for (const [x, y0, y1, p, q] of [[28, 573, 620, 1851, 8.5], [12, 575, 599, 1864, 5]]) pedra(M, 'presa', [[x - q, y0, p], [x + q, y0, p - 4], [x, y0, p + q], [x, y0, p - q], [x - q * 0.55, (y0 + y1) / 2 + 3, p + 2], [x + q * 0.55, (y0 + y1) / 2 + 3, p - 1], [x - 2, y1, p - 3]].map(K), HD);
    if (M === 'elmo') { // o elmo fechado do primeiro estudo: cúpula e gola em placas sobrepostas, com o friso no meio
      cor(OURO(0.5)); mc('cupula', { a0: [0, 324, 1704], a1: [44, 350, 1698], a2: [84, 376, 1684], a3: [108, 396, 1660], a4: [118, 446, 1646], b0: [0, 318, 1650], b1: [50, 332, 1646], b2: [94, 360, 1632], b3: [122, 402, 1612], c0: [0, 342, 1572], c1: [50, 354, 1574], c2: [94, 380, 1582], c3: [126, 420, 1590], d0: [0, 432, 1500], d1: [46, 398, 1514], d2: [94, 410, 1540], d3: [128, 440, 1586] },
        ['a0 a1 b1 b0 +.05', 'a1 a2 b2 b1 +.02', 'a2 a3 b3 b2', 'a3 a4 b3 -.04', 'b0 b1 c1 c0 +.03', 'b1 b2 c2 c1', 'b2 b3 c3 c2 -.03', 'b3 a4 d3 c3 -.05', 'c0 c1 d1 d0 +.02', 'c1 c2 d2 d1 -.02', 'c2 c3 d3 d2 -.06'], HD, { funda: 0 });
      cor(OURO(0.46)); mc('gola', { e0: [0, 416, 1514], e1: [46, 388, 1528], e2: [92, 400, 1552], e3: [124, 430, 1594], e4: [116, 440, 1650], f0: [0, 466, 1488], f1: [54, 464, 1496], f2: [103, 472, 1526], f3: [131, 492, 1580], f4: [124, 528, 1636], f5: [112, 512, 1668] },
        ['e0 e1 f1 f0 +.05', 'e1 e2 f2 f1 +.02', 'e2 e3 f3 f2 -.02', 'e3 e4 f4 f3 -.05', 'e4 f5 f4 -.03'], HD, { funda: 0 });
      cor(OURO(0.56)); mc('friso', { a: [0, 312, 1696], b: [32, 324, 1690], c: [37, 320, 1642], d: [54, 350, 1566], e: [0, 402, 1514], f: [0, 306, 1642], g: [0, 330, 1564] }, ['a b c f +.05', 'f c d g', 'g d e -.05'], HD, { funda: 0 });
    }
    // queixeira com a proa no meio e as pontas dos lados
    cor(OURO(0.5)); mc('queixo', { c: [0, 587, 1868], b: [20, 588, 1855], a: [38, 590, 1812], h: [49, 574, 1770], j: [60, 562, 1744], d: [0, 626, 1860], e: [20, 630, 1846], f: [37, 624, 1806], i: [50, 602, 1766], g: [0, 644, 1806], t: [0, 664, 1842] }, ['c b e d +.07', 'b a f e -.03', 'a h i f -.05', 'h j i -.08', 'd e t +.04', 'e g t -.1', 'e f g -.12'], MB, { funda: 0.012 });
    cor(OURO(0.54)); musculo(M, 'espinho', ko({ a: [34, 612, 1826], b: [40, 612, 1808], c: [34, 626, 1816], t: [43, 646, 1802] }), ['a b t +.04', 'b c t -.06', 'c a t'], MB, { funda: 0.008 }); musculo(M, 'espinho', ko({ a: [50, 584, 1786], b: [56, 584, 1770], c: [49, 596, 1776], t: [60, 612, 1764] }), ['a b t +.04', 'b c t -.06', 'c a t'], MB, { funda: 0.008 });
  }

  function mascaraCranio(M) { // crânio de um lobo antigo: órbitas fundas, nariz oco, arcos do rosto e dentes à mostra
    const O = (t) => PELO(t);
    rostoMascara(M, { b1: [0, 432, 1800], b2: [27, 430, 1804], b3: [64, 414, 1776], b4: [104, 436, 1704], e3: [98, 424, 1698], m3: [64, 408, 1738], n1: [0, 496, 1838], n2: [27, 490, 1810], o1: [36, 470, 1790], o2: [46, 440, 1788], o3: [74, 432, 1762], o4: [98, 454, 1709], o5: [84, 490, 1728], o6: [56, 496, 1768], k1: [120, 464, 1660], k4: [82, 548, 1721], k3: [106, 540, 1668], k5: [55, 546, 1778], t: [0, 532, 1892], l1: [47, 556, 1804] }, O(0.56), [[54, 464], [66, 452], [78, 466], [66, 480]]);
    cor(NEGRO(0.4)); estado.corta = null; deita(M, 'nariz', [[2, 506], [15, 500], [26, 521], [3, 536]], [0.1, 0.35, 0.93], 1.8); deita(M, 'tempora', [[78, 398], [88, 408], [92, 424], [80, 416]], [0.7, 0.3, 0.6], 1.2);
    cor(O(0.2)); risca(M, [[0, 338, 0.6], [1.5, 372, 1.8], [-1, 404, 1.6], [0, 428, 0.5]], [0, 0.55, 0.83], 1.2, { par: false }); risca(M, [[-22, 352, 0.4], [-30, 372, 1.8], [-22, 388, 1.6], [-34, 410, 1.2], [-30, 424, 0.4]], [-0.2, 0.55, 0.8], 1.2, { par: false }); risca(M, [[44, 372, 0.4], [54, 384, 1.5], [50, 398, 0.4]], [0.4, 0.5, 0.75], 1.2, { par: false }); risca(M, [[14, 446, 0.5], [16, 466, 1.4], [12, 486, 0.5]], [0.25, 0.55, 0.8], 1.2);
    // arco do rosto: do canto do olho até a orelha
    cor(O(0.6)); estado.corta = facetas(0.2); musculo(M, 'arco', km({ a: [100, 462, 1706], b: [92, 494, 1716], c: [122, 468, 1660], d: [122, 494, 1656], e: [150, 452, 1612], f: [146, 474, 1606], g: [104, 480, 1714] }), ['a c d g +.05', 'g d b -.05', 'c e f d'], HD, { funda: 0.012, frente: [0.85, 0, 0.5] });
    // crista do alto
    cor(O(0.62)); central(M, 'quilha', km({ a: [0, 322, 1706], b: [0, 334, 1742], c: [0, 400, 1784], d: [9, 344, 1716], e: [10, 386, 1752] }), ['a b d +.04', 'b c e d'], HD, { funda: 0.01 });
    garfo(M, HD, [[29, 568, 624, 1852, 9, -2], [6, 570, 590, 1870, 4.6], [17, 574, 594, 1864, 5], [41, 556, 582, 1820, 6.5], [48, 552, 574, 1794, 6], [55, 548, 570, 1770, 6], [64, 546, 564, 1748, 6]], O(0.74));
    queixada(M, O(0.52), { proa: 650, larga: 1.04 }); garfo(M, MB, [[23, 594, 562, 1858, 7, 1], [8, 594, 578, 1868, 4.4], [36, 594, 576, 1828, 5.5], [44, 584, 566, 1800, 5.5]], O(0.72));
    cor(O(0.2)); estado.corta = null; risca(M, [[0, 592, 1.2], [0, 612, 1.8], [0, 634, 0.6]], [0, 0, 1], 1.2, { par: false });
  }

  function mascaraLua(M) { // prata lisa de sacerdote: a lua minguante sobre a testa, as fases descendo pelo focinho e aletas varridas para trás
    rostoMascara(M, { m1: [0, 370, 1744], b1: [0, 444, 1812], o1: [36, 476, 1790], o2: [50, 464, 1781], o3: [74, 452, 1755], o4: [98, 450, 1708], o5: [82, 470, 1731], o6: [58, 482, 1767] }, OURO(0.54), [[46, 474], [62, 463], [84, 458], [64, 474]]);
    // crescente: um só arco de prata, ponta a ponta, com o fio aceso por dentro
    const arcoL = (r, cy, a0, n, f) => Array.from({ length: n + 1 }, (_, i) => { const a = lerp(-a0, a0, i / n), k = 1 - Math.abs(i / n * 2 - 1); return f(Math.sin(a) * r, cy + Math.cos(a) * r, k); }), alto = (y) => 1716 + Math.max(0, y - 300) * 0.52 + (y < 300 ? (300 - y) * 0.12 : 0);
    estado.corta = facetas(0.2); cor(OURO(0.62)); tubo(M, 'crescente', arcoL(84, 296, 2.3, 14, (x, y, k) => [...KM([x, y, alto(y) + 8]).slice(0, 3), 0.6 + 11.5 * k ** 0.7, 0.5 + 7 * k ** 0.7, HD]), [0, 0, 1], { par: false }); cor(ACESO(0.7), 'nucleo'); estado.corta = null; tubo(M, 'crescenteluz', arcoL(72, 292, 2.05, 12, (x, y, k) => [...KM([x, y, alto(y) + 10]).slice(0, 3), 0.4 + 3.4 * k, 0.4 + 4 * k, HD]), [0, 0, 1], { par: false });
    for (const [y, a] of [[428, 9], [456, 8], [482, 7], [504, 5.5]]) deita(M, 'fase', [[-a * 0.62, y], [0, y - a * 1.2], [a * 0.62, y], [0, y + a * 1.2]], [0, 0.6, 0.8], 1.8, { par: false });
    cor(OURO(0.12)); for (const q of [0, 11, 22]) risca(M, [[70 - q * 0.3, 498 + q, 0.4], [92, 502 + q, 2], [112 - q * 0.6, 494 + q, 0.4]], [0.8, 0, 0.6], 1.4); risca(M, [[24, 392, 0.4], [38, 412, 2], [58, 424, 2], [84, 432, 0.4]], [0.35, 0.5, 0.8], 1.4);
    cor(OURO(0.58)); for (const [l] of [[[[92, 420, 1700, 13], [128, 372, 1648, 11], [146, 306, 1624, 6.5], [140, 246, 1636, 0.6]]], [[[104, 446, 1692, 12], [140, 424, 1634, 9], [170, 386, 1588, 5], [182, 340, 1566, 0.6]]], [[[110, 484, 1676, 11], [142, 478, 1620, 8], [170, 460, 1572, 4], [184, 436, 1540, 0.6]]]]) chifre(M, l, [0.4, 0, 1], 'aleta');
    garfo(M, HD, [[28, 573, 612, 1851, 7.5]]); queixada(M, OURO(0.52)); cor(ACESO(0.6), 'nucleo'); estado.corta = null; deita(M, 'fase', [[-5, 606], [0, 596], [5, 606], [0, 618]], [0, 0, 1], 1.8, { par: false });
  }

  function mascaraRubra(M) { // laca vermelha de guerreiro: sobrancelhas em chama, chifres, bigodes e contorno de ouro
    const L = (t) => JADE(t), G = (t) => OURO(t);
    rostoMascara(M, { b1: [0, 436, 1812], b2: [28, 440, 1812], b3: [64, 428, 1784], b4: [100, 440, 1710], n1: [0, 496, 1850], o1: [38, 474, 1789], o2: [50, 460, 1783], o3: [76, 446, 1757], o4: [99, 448, 1708], o5: [84, 474, 1729], o6: [58, 486, 1767], k2: [134, 516, 1636], k3: [112, 556, 1664], k4: [84, 562, 1722] }, L(0.5), [[46, 474], [62, 460], [86, 456], [64, 477]]);
    cor(G(0.56), 'detalhe'); estado.corta = facetas(0.2); musculo(M, 'sobrancelha', km({ a: [8, 446, 1822], b: [18, 460, 1818], c: [26, 424, 1816], d: [44, 446, 1804], e: [54, 404, 1794], f: [70, 432, 1784], g: [82, 378, 1762], h: [90, 418, 1752], i: [122, 372, 1702], j: [104, 432, 1720], k: [138, 412, 1668] }), ['a b d c +.03', 'c d f e', 'e f h g -.02', 'g h i +.04', 'h j k i -.05'], HD, { funda: 0.02, ...FL });
    // chama da testa e contorno do beiço
    estado.corta = null; for (const [q, h, w] of [[0, 338, 11], [17, 362, 8]]) deita(M, 'chama', [[q - w * 0.5, 410], [q - w, 392], [q, h], [q + w, 392], [q + w * 0.4, 410], [q, 420]], [0, 0.6, 0.8], 2, { par: q > 0 }); cor(ACESO(0.7), 'nucleo'); deita(M, 'brasa', [[-5, 398], [0, 372], [5, 398], [0, 412]], [0, 0.6, 0.8], 3.4, { par: false });
    cor(G(0.54), 'detalhe'); for (const q of [0, 13, 26]) risca(M, [[66 - q * 0.2, 508 + q * 0.9, 0.5], [92, 508 + q, 2.6], [122 - q * 0.4, 490 + q * 0.9, 0.5]], [0.8, 0, 0.6], 1.8); risca(M, [[10, 452, 0.5], [13, 474, 2.4], [11, 492, 0.5]], [0.1, 0.6, 0.8], 1.8);
    estado.corta = facetas(0.2); musculo(M, 'beico', km({ a: [0, 566, 1884], b: [26, 574, 1866], c: [48, 550, 1810], d: [56, 544, 1784], e: [0, 580, 1880], f: [25, 588, 1862], g: [48, 564, 1808], h: [57, 556, 1782] }), ['a b f e +.05', 'b c g f', 'c d h g -.04'], HD, { funda: 0.012, frente: [0.6, 0, 0.8] });
    chifre(M, [[62, 392, 1716, 19], [84, 350, 1712, 17], [100, 300, 1700, 13], [98, 250, 1700, 8], [84, 206, 1716, 0.6]]); chifre(M, [[56, 404, 1716, 23], [68, 380, 1716, 24], [72, 370, 1715, 20]], [0, 0, 1], 'anel');
    garfo(M, HD, [[29, 572, 624, 1853, 9, -1], [11, 574, 596, 1868, 5]]); queixada(M, L(0.48), { proa: 668, larga: 1.08 }); garfo(M, MB, [[34, 596, 556, 1840, 7.5, 5]]);
    cor(G(0.56), 'detalhe'); estado.corta = facetas(0.2); central(M, 'proa', km({ a: [0, 604, 1870], b: [13, 620, 1864], c: [0, 672, 1850], d: [0, 636, 1872] }), ['a b d +.05', 'b c d -.05'], MB, { funda: 0.008 });
  }

  function coleira() {
    const K = 'coleira', CL = 'Coleira', C = dq([0, 280, 1494]), e = V(0, 0.643, -0.766), n = V(0, 0.766, 0.643), x = V(1, 0, 0), at = (a, k, h) => C.clone().addScaledVector(x, Math.sin(a) * 124 * k / ESC).addScaledVector(e, Math.cos(a) * 139 * k / ESC).addScaledVector(n, h / ESC), N = 20;
    cor(OURO(0.5)); estado.corta = facetas(0.2); moldura(K, 'aro', Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2; return [[1, -24], [1.015, 0], [1, 22], [0.965, 28], [0.86, 28], [0.83, 22], [0.83, -22], [0.86, -28], [0.965, -28]].map(([k, h]) => at(a, k, h)); }), CL, unico);
    // emendas entre os gomos e sete espinhos
    cor(OURO(0.2)); for (const a of [22, 68, 112, 158, 202, 248, 292, 338]) { const g = a * GRAU, d = 1.1 * GRAU; loft(K, 'emenda', [[1.021, -23], [1.034, 0], [1.021, 22], [0.98, 29]].map(([k, h]) => [[at(g - d, k, h), at(g, k + 0.004, h), at(g + d, k, h), at(g, k - 0.05, h)], CL]), unico); }
    cor(OURO(0.52)); for (const [a, L, r] of [[0, 56, 17], [46, 52, 17], [92, 48, 17], [135, 46, 18]]) { const g = a * GRAU, f = at(g, 1, 0).sub(C).normalize(), t = f.clone().cross(n).normalize(), b = at(g, 0.99, 0), P = [0, 60, 120, 180, 240, 300].map((q) => b.clone().addScaledVector(t, Math.cos(q * GRAU) * r / ESC).addScaledVector(n, Math.sin(q * GRAU) * r * 1.05 / ESC)); rocha(K, 'espinho', [...P, b.clone().addScaledVector(f, L / ESC).addScaledVector(n, a ? 0 : 0.012), b.clone().addScaledVector(f, -6 / ESC)], CL, a ? undefined : unico); }
    cor(OURO(0.53)); estado.corta = facetas(0.2); loft(K, 'fecho', [[-13, 1.0, 26], [-11, 1.05, 28], [11, 1.05, 28], [13, 1.0, 26]].map(([a, k, h]) => { const g = (180 + a) * GRAU; return [[at(g, k, -h + 2), at(g, k, h - 2), at(g, 0.94, h + 2), at(g, 0.94, -h - 2)], CL]; }), unico);
    // corrente partida: o gancho na coleira e três elos, cada um no próprio osso
    /** Elo retangular de cantos cortados. `lado`: de frente (falso) ou de perfil. */
    const elo = (y0, y1, p, a, g, w, lado, tom) => { const c = [0, (y0 + y1) / 2, p], h = (y1 - y0) / 2, ch = a * 0.5, F = [[a, -h + ch], [a, h - ch], [a - ch, h], [-a + ch, h], [-a, h - ch], [-a, -h + ch], [-a + ch, -h], [a - ch, -h]], q = (u, v, s) => dq(lado ? [s, c[1] + v, p + u] : [u, c[1] + v, p + s]); cor(OURO(tom)); estado.corta = facetas(0.2);
      moldura(K, 'elo', F.map(([u, v]) => { const m = Math.hypot(u, v), k = 1 - g / Math.min(a, h) * 1.02, iu = Math.abs(u) > a - 0.1 ? Math.sign(u) * (a - g) : u * (a - g) / a, iv = Math.abs(v) > h - 0.1 ? Math.sign(v) * (h - g) : v * (h - g) / h; return [q(u, v, -g * 0.36), q(u, v, g * 0.36), q((u + iu) / 2, (v + iv) / 2, g * 0.55), q(iu, iv, g * 0.36), q(iu, iv, -g * 0.36), q((u + iu) / 2, (v + iv) / 2, -g * 0.55)]; }), w, unico); };
    cor(OURO(0.52)); elo(351, 391, 1379, 13, 8, CL, true, 0.54); elo(371, 429, 1374, 21.5, 11, 'Corrente1', false, 0.46); elo(408, 468, 1373, 15, 9.5, 'Corrente2', true, 0.48); elo(445, 506, 1373, 21.5, 11, 'Corrente3', false, 0.42);
  }

  function algemas() {
    const K = 'algemas', A = dq([204, 556, 1552]), B = dq([250, 738, 1508]), a = B.clone().sub(A).normalize(), f = V(1, 0, 0).addScaledVector(a, -a.x).normalize(), g = a.clone().cross(f).normalize(), C = dq([244, 711, 1515]), at = (q, r, h) => C.clone().addScaledVector(f, Math.cos(q * GRAU) * r / ESC).addScaledVector(g, Math.sin(q * GRAU) * r / ESC).addScaledVector(a, h / ESC);
    cor(JADE(0.5)); estado.corta = facetas(0.2);
    const R = (q) => 55 / Math.cos((((q + 22.5) % 45 + 45) % 45 - 22.5) * GRAU); // oito faces
    moldura(K, 'aro', Array.from({ length: 16 }, (_, i) => { const q = i * 22.5, r = R(q) * (i % 2 ? 1 : 1); return [[r, -20], [r, 20], [r - 5, 27], [34, 27], [31, 22], [31, -22], [34, -27], [r - 5, -27]].map(([k, h]) => at(q, k, h)); }), AB);
    // fecho em relevo, do lado de fora
    const caixa = (q, larg, r0, r1, h, chan) => { const u = at(q + 90, 1, 0).sub(C).normalize(), v = at(q, 1, 0).sub(C).normalize(), P = (r, l, z) => C.clone().addScaledVector(v, r / ESC).addScaledVector(u, l / ESC).addScaledVector(a, z / ESC); loft(K, 'fecho', [[r0, larg, h], [r1 - chan, larg, h], [r1, larg - chan, h - chan]].map(([r, l, z]) => [[P(r, l, z), P(r, -l, z), P(r, -l, -z), P(r, l, -z)], AB])); };
    caixa(0, 11, 44, 64, 30, 4); caixa(180, 10, 44, 60, 28, 4);
    // grega gravada nas quatro faces largas: uma espiral de traços fundos
    cor(JADE(0.24)); estado.corta = null; for (const q of [45, 90, 135, -45, -90, -135]) { const v = at(q, 1, 0).sub(C).normalize(), u = at(q + 90, 1, 0).sub(C).normalize(), P = (l, z, r) => C.clone().addScaledVector(v, r / ESC).addScaledVector(u, l / ESC).addScaledVector(a, z / ESC), L = [[-15, -15], [15, -15], [15, 15], [-9, 15], [-9, -8], [8, -8], [8, 7], [-2, 7], [-2, 0]];
      for (let i = 1; i < L.length; i++) { const [x0, y0] = L[i - 1], [x1, y1] = L[i], h = Math.abs(x1 - x0) > 0.1, e = 1.7, X0 = Math.min(x0, x1) - e, X1 = Math.max(x0, x1) + e, Y0 = Math.min(y0, y1) - e, Y1 = Math.max(y0, y1) + e; guarda(K, 'mancha', [[[X0, Y0], [X1, Y0], [X1, Y1]], [[X0, Y0], [X1, Y1], [X0, Y1]]].map((t) => t.map(([l, z]) => { const p = P(l, z, 55.6); p.x += CX; return { p, w: new Map([[J.LeftForeArm, 1]]), uv: [0.5, 0.5] }; })).map((t) => (t[1].p.clone().sub(t[0].p).cross(t[2].p.clone().sub(t[0].p)).dot(v) < 0 ? t.reverse() : t)), true); } }
  }

  function cinto() {
    const K = 'cinto', H = 'Hips', chapa = (rows, op) => placa(K, 'placa', D(rows), { w: H, esp: 0.03, bisel: 0.012, borda: OURO(0.66), eixo: pz(1500), ...op }); estado.corta = facetas(0.2); cor(OURO(0.46));
    // cinta: do meio das costas até a ponta da frente
    chapa([[[0, 603, 1588], [48, 603, 1585], [90, 600, 1560], [105, 600, 1505], [98, 604, 1464], [74, 621, 1434], [60, 619, 1424]], [[0, 624, 1593], [50, 624, 1590], [96, 626, 1563], [113, 636, 1505], [105, 640, 1459], [80, 650, 1431], [59, 652, 1420]], [[0, 646, 1589], [49, 647, 1586], [94, 651, 1560], [108, 656, 1505], [100, 662, 1462], [76, 684, 1434], [56, 715, 1424]]], { meio: true });
    cor(OURO(0.56)); pedra(K, 'losango', [[50, 594, 1588], [66, 630, 1588], [36, 630, 1592], [50, 669, 1586], [50, 630, 1602], [50, 630, 1576]], H);
    // tanga: asas, copa e o losango da frente
    cor(OURO(0.42)); central(K, 'copa', { a: [36, 692, 1418], b: [27, 697, 1408], c: [0, 716, 1386], d: [28, 740, 1414], e: [0, 742, 1399], f: [22, 762, 1424], g: [0, 779, 1424] }, ['b c e d +.02', 'a b d -.03', 'd e g f -.05'], H, { funda: -0.025 });
    cor(OURO(0.52)); central(K, 'asa', { a: [27, 645, 1410], b: [51, 645, 1424], c: [49, 662, 1424], d: [28, 697, 1405], e: [0, 717, 1379], f: [0, 699, 1386], g: [38, 664, 1413] }, ['a b g +.04', 'b c g -.02', 'c d g -.05', 'a g d e f +.03'], H, { funda: -0.02 });
    cor(OURO(0.54)); central(K, 'losango', { a: [0, 616, 1408], b: [28, 645, 1407], c: [0, 701, 1378], d: [0, 648, 1393], e: [26, 652, 1407] }, ['a b d', 'b e c d -.04'], H, { funda: -0.02 });
  }

  function tornozeleiras() {
    const K = 'tornozeleiras', F = 'Foot', C = dq([148, 1229, 1548]), a = V(-0.22, 1, -0.33).normalize(), f = V(1, 0, 0).addScaledVector(a, -a.x).normalize(), g = a.clone().cross(f).normalize(), at = (q, r, h) => C.clone().addScaledVector(f, Math.cos(q * GRAU) * r / ESC).addScaledVector(g, Math.sin(q * GRAU) * r / ESC).addScaledVector(a, h / ESC), N = 12;
    const aro = (h0, h1, r, c, ri = 34) => { const m = (h1 - h0) * 0.2; moldura(K, 'aro', Array.from({ length: N }, (_, i) => { const q = i / N * 360 + 15; return [[r - c, h0], [r, h0 + m], [r, h1 - m], [r - c, h1], [ri, h1], [ri, h0]].map(([k, h]) => at(q, k, h)); }), F); };
    cor(OURO(0.46)); estado.corta = facetas(0.18); aro(10, 39, 65, 5); aro(-41, -12, 65, 5); cor(JADE(0.5), 'detalhe'); aro(-14, 12, 56, 1); cor(JADE(0.22), 'detalhe'); estado.corta = null;
    for (let i = 0; i < N; i++) { const q = i / N * 360 + 15; loft(K, 'emenda', [[-12, 57], [10, 57]].map(([h, r]) => [[at(q - 1.6, r - 0.6, h), at(q, r + 0.6, h), at(q + 1.6, r - 0.6, h), at(q, r - 3, h)], F])); }
  }

  // ---------- traço, sombra e pinceladas ----------
  estado.folha = null; estado.mix = null; estado.corta = null;
  const SLOT = /^(mascara|elmo|mcranio|mlua|mrubra|coleira|algemas|cinto|tornozeleiras)$/, inteiros = [...tris, ...equipamento].filter((t) => t.tag !== 'mancha').map((t) => Object.assign([...t], { vol: t.vol, zona: t.zona, peca: t.peca, tag: t.tag })); naFolha.marca(inteiros);
  const grupo = (t) => (/^(mao|antebraco|algemas)/.test(t.peca) ? 'm' + (t.vol > 0) : /^cauda/.test(t.peca) ? 'rabo' : ''), braco = (t) => /^braco/.test(t.peca), LISA = /^(cranio|tromba|focinho|beico|bochecha|suica|queixo|mancha|nuca)$/, MASC = ['mascara', 'elmo', 'mcranio', 'mlua', 'mrubra'], fino = /risco|dente|presa|labio|olho|orbita|gengiva|lingua|boca|forro|fenda|fio|emenda|elo/;
  const linhas = { junto: (a, b) => (grupo(a) === grupo(b) || braco(a) || braco(b)) && !/fio|emenda|nucleo|risco|forroforro|(forro|orelha)(forro|orelha)/.test(a.tag + b.tag) && !(a.tag === 'cauda' && b.peca === 'quadril') && !/gengiva|lingua|boca/.test(a.tag + b.tag) && !(LISA.test(a.tag) && LISA.test(b.tag)), slot: (t, o) => (SLOT.test(t.peca) || (/^(cara|pelame|crista)$/.test(t.peca) && !SLOT.test(o.peca) && !(t.peca !== 'cara' && /^(cara|pelame|crista)$/.test(o.peca) && o.peca < t.peca)) ? t.peca : null), largura: (a, b) => { const q = a.tag + b.tag; return SLOT.test(a.peca) || SLOT.test(b.peca) ? (fino.test(q) ? 0.2 : MASC.includes(a.peca) ? 0.26 : 0.4) : /gomo/.test(q) ? 0.16 : /dente|presa|labio|olho|orbita|gengiva|lingua|boca|forro/.test(q) ? 0.25 : /unha|dedo|serratil|peito/.test(q) ? 0.32 : /mecha|juba/.test(q) ? 0.3 : /^(cabeca|cara|pelame)$/.test(a.peca) ? 0.34 : 0.36; }, abreDir: naFolha.abreDir }, solto = /^(cara|pelame|crista)$/;
  // a cara, a máscara e o elmo nunca aparecem juntos: cada um tem o seu traço e a sua sombra, sem contar com os outros
  const sem = (l, fica) => l.filter((t) => fica === 'cara' ? !MASC.includes(t.peca) : t.peca !== 'cara' && (!MASC.includes(t.peca) || t.peca === fica) && !(fica === 'elmo' && /^(pelame|crista)$/.test(t.peca)));
  const tracos = [...tracar(sem(inteiros, 'mascara'), linhas), ...['cara', ...MASC.slice(1)].flatMap((id) => tracar(sem(inteiros, id).filter((t) => t.peca === id || solto.test(t.peca) || /^(cabeca|coleira)$/.test(t.peca)), linhas).filter((f) => f.peca === id))];
  const presas = tris.filter((t) => t.tag === 'mancha'); esconder(tris, (q, t) => !solto.test(q.peca) || t.peca === q.peca); if (process.env.VERBOSE) console.log('manchas', presas.length);
  const corpo = tris.length; tris.push(...equipamento); facetar(tris, 13); for (const id of ['mascara', 'cara', ...MASC.slice(1)]) sombrear(sem(tris, id), id === 'mascara' ? undefined : tris.filter((t) => t.peca === id)); pincelar(tris, naFolha); for (const t of tris) if (t.tag === 'mancha') for (let i = 0; i < 3; i++) t[i] = { ...t[i], uv: [0.5, 0.5] };
  if (process.env.CONTA) { const c = {}; for (const t of [...tris, ...tracos]) { const k = t.zona === 'tinta' ? 'TRAÇO' : `${t.peca.replace(/[ED]$/, '')}.${t.tag}`; c[k] = (c[k] || 0) + 1; } console.log(Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 40).map((q) => q.join(' ')).join(', ')); }
  return { corpo: tris.slice(0, corpo), equipamento: tris.slice(corpo), tracos };
}
