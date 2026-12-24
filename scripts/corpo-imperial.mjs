// Skin VANGUARDA IMPERIAL (Deus da Guerra): armadura preta com frisos de ouro, elmo com penacho, leão num ombro, asa no outro, capa comprida e uma lança no lugar do escudo.
// Traçado sobre a folha de quatro vistas. Coordenadas em pixels da folha: [d, y, p]. d = distância até o eixo do corpo (frente), y = altura, p = x no perfil esquerdo (menor = mais à frente).
// d negativo é o lado direito dele: serve para as peças sem par (o leão). O resto é desenhado no lado esquerdo e espelhado.
import * as T from 'three';
import { V, ajustarMaos, criarKit, criarPose, esconder, facetar, matrizesPunho, pincelar, sombrear, tracar } from './kit-blocos.mjs';
const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);

const ESC = 360, PERFIL = 272, CHAO = 1278, CX = 0.01; // px por metro, z = 0 no perfil, solas
const fy = (y) => (CHAO - y) / ESC, pz = (p) => (PERFIL - p) / ESC, dx = ([d, y, p]) => V(d / ESC, fy(y), pz(p)), sm = T.MathUtils.smoothstep, lerp = T.MathUtils.lerp;

// ---------- esqueleto: juntas na pose da folha ----------
const JUNTAS = {
  Hips: [0, 742, 268], Spine: [0, 690, 270], Spine1: [0, 625, 274], Spine2: [0, 556, 284], Neck: [0, 456, 282], Head: [0, 412, 270], HeadTop_End: [0, 288, 266],
  Shoulder: [42, 474, 290], Arm: [130, 492, 304], ForeArm: [160, 636, 334], Hand: [204, 766, 290],
  UpLeg: [62, 770, 270], Leg: [98, 986, 280], Foot: [108, 1204, 302],
};
const S = Object.fromEntries(Object.entries(JUNTAS).map(([n, p]) => [n, dx(p)])), GRAU = Math.PI / 180;
const deBase = (x, y) => { const X1 = x.clone().normalize(), Y1 = y.clone().addScaledVector(X1, -y.dot(X1)).normalize(); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(X1, Y1, X1.clone().cross(Y1))); };
/** Giro que leva o eixo do braço (+x na pose T) para `d`, com as costas da mão viradas para fora e `giro` graus para a frente. */
const giroBraco = (d, giro) => deBase(d, V(Math.cos(giro * GRAU), 0, Math.sin(giro * GRAU)));
const giroPerna = (d, giro) => { const y = d.clone().normalize().negate(), z = V(Math.sin(giro * GRAU), 0, Math.cos(giro * GRAU)); z.addScaledVector(y, -z.dot(y)).normalize(); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(y.clone().cross(z), y, z)); };
const entre = (a, b) => S[b].clone().sub(S[a]);
/** Rotação de cada osso do lado esquerdo na pose da folha, em relação à pose T. */
const GIRO = {
  Arm: giroBraco(entre('Arm', 'ForeArm'), -10), ForeArm: giroBraco(entre('ForeArm', 'Hand'), 4), Hand: giroBraco(V(0.06, -1, 0.1), 8),
  UpLeg: giroPerna(entre('UpLeg', 'Leg'), 8), Leg: giroPerna(entre('Leg', 'Foot'), 12), Foot: giroPerna(V(0, -1, 0), 22),
};
const L = { braco: entre('Arm', 'ForeArm').length(), ante: entre('ForeArm', 'Hand').length(), coxa: entre('UpLeg', 'Leg').length(), canela: entre('Leg', 'Foot').length() };
const ERGUE = L.coxa + L.canela - (S.UpLeg.y - S.Foot.y); // com as pernas retas o corpo fica um pouco mais alto que na folha
/** Juntas na pose T. */
const TP = Object.fromEntries(Object.entries(S).map(([n, p]) => [n, p.clone().add(V(0, ERGUE, 0))]));
TP.ForeArm = TP.Arm.clone().add(V(L.braco, 0, 0)); TP.Hand = TP.ForeArm.clone().add(V(L.ante, 0, 0));
TP.Leg = TP.UpLeg.clone().add(V(0, -L.coxa, 0)); TP.Foot = TP.Leg.clone().add(V(0, -L.canela, 0));
TP.ToeBase = TP.Foot.clone().add(V(0, 0.02 - TP.Foot.y, 0.17)); TP.Toe_End = TP.ToeBase.clone().add(V(0, 0, 0.15));

// ---------- punhos fechados em volta da haste. Eixos da mão, em pixels: a do pulso para os nós, b para as costas da mão, c para o polegar ----------
const DEDO = [[45, 13], [67, -4], [68, -30], [50, -45]], falange = [0, 1, 2].map((i) => [DEDO[i + 1][0] - DEDO[i][0], DEDO[i][1] - DEDO[i + 1][1]]), rumo = falange.map(([x, y]) => (Math.atan2(y, x) / GRAU + 360) % 360), dobras = rumo.map((a, i) => a - (rumo[i - 1] || 0));
export const MAO = {
  no: DEDO[0][0] / ESC, passo: 15.2 / ESC, falanges: falange.map(([x, y]) => Math.hypot(x, y) / ESC),
  dedos: [['Index', 1.42, 1.0], ['Middle', 0.44, 1.04], ['Ring', -0.54, 1.02], ['Pinky', -1.5, 0.92]].map(([n, k, t]) => [n, k, t, dobras, DEDO[0][1] / ESC]),
  polegar: [[12, 0, 20], [15, -20, 31], [29, -42, 33], [48, -52, 28]].map((q) => q.map((v) => v / ESC)), aberto: [0.62, -0.28, 0.73], giros: {},
};
/** Por onde a haste passa na mão, a partir do pulso: no oco do punho, no sentido do polegar. */
export const PEGA = V(44, -28, 0).divideScalar(ESC);

// ---------- pose da folha: a mão direita pende, a esquerda segura a lança em pé ----------
const RUMO = V(0.047, 1, 0.05).normalize(); // a lança em pé, com a ponta um pouco para fora e para a frente
export const POSE = (() => {
  const p = Object.fromEntries(['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'LeftShoulder', 'RightShoulder', 'LeftToeBase', 'RightToeBase'].map((n) => [n, [0, 0, 0, 1]])), rel = (g, pai, n) => (pai ? g[pai].clone().invert() : new T.Quaternion()).multiply(g[n]);
  const O = S.Arm, M = dx([236, 640, 128]), d = M.clone().sub(O), n = Math.min(d.length(), (L.braco + L.ante) * 0.97), co = (L.braco ** 2 + n * n - L.ante ** 2) / (2 * L.braco * n); d.normalize(); const polo = V(0.5, -0.8, -0.5); polo.addScaledVector(d, -polo.dot(d)).normalize();
  const E = O.clone().addScaledVector(d, co * L.braco).addScaledVector(polo, Math.sqrt(1 - co * co) * L.braco), f = M.sub(E).normalize(), a = f.clone().addScaledVector(RUMO, -f.dot(RUMO)).normalize(), mao = deBase(a, RUMO.clone().cross(a)), alto = V(0, 1, 0).applyQuaternion(mao), u = E.sub(O).normalize();
  const G = { E: { ...GIRO, Arm: deBase(u, V(1, 0.4, 0.2)), ForeArm: deBase(f, alto), Hand: mao }, D: GIRO };
  for (const [k, pai] of [['Arm'], ['ForeArm', 'Arm'], ['Hand', 'ForeArm'], ['UpLeg'], ['Leg', 'UpLeg'], ['Foot', 'Leg']]) { p['Left' + k] = rel(G.E, pai, k).toArray(); const q = rel(G.D, pai, k); p['Right' + k] = [q.x, -q.y, -q.z, q.w]; }
  const face = V(1, 0, 0), alto2 = V(0, 1, 0).applyQuaternion(mao); p.Lanca = new T.Quaternion().setFromAxisAngle(V(0, 0, 1), Math.atan2(face.dot(alto2), face.dot(a))).toArray(); // a face larga da lâmina virada para a frente, como na folha
  return p;
})();

// ---------- ossos a mais: capa em três colunas, penacho, saiote, tassetas, lança e a corrente dela. nome: [ponto na folha, osso pai] ----------
const CAPA = [[540, 404, 96, 380], [680, 416, 112, 378], [820, 436, 132, 378], [960, 464, 152, 378]]; // [y, p do meio, d dos lados, p dos lados]
const EXTRAS = {
  ...Object.fromEntries(CAPA.flatMap(([y, p, d, q], i) => [['MeioCapa' + (i + 1), [0, y, p], i ? 'MeioCapa' + i : 'Spine2'], ['LeftCapa' + (i + 1), [d, y, q], i ? 'LeftCapa' + i : 'Spine2'], ['RightCapa' + (i + 1), [-d, y, q], i ? 'RightCapa' + i : 'Spine2']].map(([n, c, pai]) => [n, [c, pai]]))),
  Penacho1: [[0, 316, 346], 'Head'], Penacho2: [[0, 348, 380], 'Penacho1'], Penacho3: [[0, 384, 402], 'Penacho2'],
  PanoF: [[0, 748, 196], 'Hips'], PanoT: [[0, 736, 336], 'Hips'], LeftTasseta: [[98, 716, 268], 'Hips'], RightTasseta: [[-98, 716, 268], 'Hips'],
};
/** Medidas da lança, em pixels a partir da mão da folha: + para a ponta. */
const LANCA = { ponta: 595, guarda: 236, fim: -645 }, ELO = [[33, 183], [33, 142], [33, 102]]; // corrente: [para o lado, ao longo da haste]
export const lanca = { ponta: LANCA.ponta / ESC, guarda: LANCA.guarda / ESC, fim: LANCA.fim / ESC, pega: PEGA.toArray(), rumo: RUMO.toArray(), raio: 14 / ESC };

/** Põe as juntas do esqueleto Mixamo nas proporções do Imperial e cria os ossos a mais. As rotações da animação não mudam. */
export function ajustarOssos(root, doc, skin) {
  const no = (n) => root.listNodes().find((q) => q.getName() === 'mixamorig:' + n || q.getName() === n), hips = no('Hips').getTranslation();
  const poe = (n, p, l = 1) => { const q = no(n); if (q) q.setTranslation(V(l * p.x + CX, p.y, p.z).applyMatrix4(new T.Matrix4().fromArray(q.getParentNode().getWorldMatrix()).invert()).toArray()); };
  for (const n of ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'HeadTop_End']) poe(n, TP[n]);
  for (const [lado, l] of [['Left', 1], ['Right', -1]]) for (const n of ['Shoulder', 'Arm', 'ForeArm', 'Hand', 'UpLeg', 'Leg', 'Foot', 'ToeBase', 'Toe_End']) poe(lado + n, TP[n], l);
  const novo = no('Hips').getTranslation();
  for (const a of root.listAnimations()) for (const c of a.listChannels()) if (c.getTargetPath() === 'translation' && /Hips/.test(c.getTargetNode().getName())) {
    const o = c.getSampler().getOutput(), v = o.getArray().slice(); for (let i = 0; i < v.length; i++) v[i] += novo[i % 3] - hips[i % 3]; o.setArray(v);
  }
  ajustarMaos(root, MAO);
  const cria = (n, pai, p) => { const P = no(pai), m = new T.Matrix4().fromArray(P.getWorldMatrix()).invert().multiply(new T.Matrix4().makeTranslation(p.x + CX, p.y, p.z)), t = V(), q = new T.Quaternion(); m.decompose(t, q, V()); const o = doc.createNode(n).setTranslation(t.toArray()).setRotation(q.toArray()); P.addChild(o); skin.addJoint(o); };
  for (const [n, [c, pai]] of Object.entries(EXTRAS)) cria(n, pai, dx(c).add(V(0, ERGUE, 0)));
  const mao = TP.Hand.clone().add(PEGA); cria('Lanca', 'LeftHand', mao); ELO.forEach(([a, s], i) => cria('Corrente' + (i + 1), i ? 'Corrente' + i : 'Lanca', mao.clone().add(V(a, 0, s).divideScalar(ESC))));
}

// ---------- matérias: a mistura de cada ponto é [força, relevo, tom (0,5 = neutro), matéria] ----------
// matéria: 0 placa (cor da peça), 0,1 ouro na cor da peça, 0,2 ouro do corpo, 0,4 couro do corpo, 0,5 couro na cor da peça, 0,6 pano na cor da peça, 0,7 pano da capa, 0,8 prata, 1 aceso. força: no pano e na prata, o quanto escurece; no aceso, o quanto brilha. relevo: 1 = detalhe miúdo, com contorno fino.
const PLACA = (t = 0.5) => [0, 0, t, 0], OURO = (t = 0.5) => [0, 0, t, 0.2], OUROP = (t = 0.5) => [0, 0, t, 0.1], COURO = (t = 0.5) => [0, 0, t, 0.4], COUROP = (t = 0.5) => [0, 0, t, 0.5], PANO = (t = 0.5, k = 0) => [k, 0, t, 0.6], PANOC = (t = 0.5, k = 0) => [k, 0, t, 0.7], PRATA = (t = 0.5) => [0, 0, t, 0.8], ACESO = (k = 0.5) => [k, 0, 0.5, 1], fino = (m) => [m[0], 1, m[2], m[3]];

export function corpoImperial({ J, CX, onde, troca }) {
  const { tris, estado, coluna, OITO, unico, loft, volume, placa, moldura, rocha, malha, pousa } = criarKit({ J, CX, troca, COLUNA: [[fy(735), 'Hips'], [fy(680), 'Spine'], [fy(612), 'Spine1'], [fy(545), 'Spine2'], [9, 'Spine2']] });
  // da pose da folha para a pose T: inverso da mistura das matrizes dos ossos
  const matriz = (n, lado) => {
    const base = n.replace(/^(Left|Right)/, ''), pai = GIRO[base] ? base : /^Hand/.test(base) ? 'Hand' : /^Toe/.test(base) ? 'Foot' : null; if (!pai) return new T.Matrix4().makeTranslation(0, -ERGUE, 0);
    const g = GIRO[pai], q = lado < 0 ? new T.Quaternion(g.x, -g.y, -g.z, g.w) : g, m = (p) => V(lado * p.x + CX, p.y, p.z);
    return new T.Matrix4().makeTranslation(...m(S[pai]).toArray()).multiply(new T.Matrix4().makeRotationFromQuaternion(q)).multiply(new T.Matrix4().makeTranslation(...m(TP[pai]).negate().toArray()));
  };
  const M = new Map(Object.entries(J).map(([n, i]) => [i, matriz(n, n.startsWith('Right') ? -1 : 1)])), daFolha = criarPose(M).abre;

  // ---------- ferramentas ----------
  /** Tom pela direção da face, como nas facetas pintadas da folha: claro para cima e para a frente, escuro para baixo. */
  const facetas = (k, luz = V(-0.2, 0.85, 0.45).normalize()) => (l) => l.map((t) => { const n = t[1].p.clone().sub(t[0].p).cross(t[2].p.clone().sub(t[0].p)).normalize(), x = k * n.dot(luz); return t.map((v) => ({ ...v, mix: v.mix.map((m, i) => (i === 2 && v.mix[3] < 0.95 ? T.MathUtils.clamp(m + x, 0.08, 0.86) : m)) })); });
  const cor = (m, zona = 'principal') => { estado.zona = zona; estado.mix = typeof m === 'function' ? m : () => m; }, breu = () => cor(PLACA(0.2));
  const FIO = PLACA(0.68), comP = (l, w) => l.map((k) => Object.assign(dx(k), { w: k[3] || w })), D = (rows) => rows.map((l) => l.map((k) => dx(k).toArray())), px = (v) => v / ESC;
  const oct = (d, y, p, a, b, w, { c = 0.5, incl = 0 } = {}) => [OITO(c).map(([u, v]) => dx([d + u * a, y + v * incl, p - v * b])), w]; // `incl`: a frente do anel desce
  const chapa = (peca, rows, op = {}) => placa(peca, op.tag || 'placa', D(rows), { esp: 0.05, bisel: 0.008, borda: FIO, ...op });
  const pts = (o) => Object.fromEntries(Object.entries(o).map(([n, k]) => [n, Object.assign(k.isVector3 ? k.clone() : dx(k), k[3] ? { w: k[3] } : {})]));
  /** Peça simétrica numa malha só: descreve uma metade (primeira coordenada ≥ 0) e completa a outra. `em` leva [u, v, h] para o espaço da folha. */
  const central = (peca, tag, o, faces, w, em, op = {}) => { const P = {}, eixo = new Set(); for (const [n, k] of Object.entries(o)) { P[n] = em(k); if (k[0]) P[n + "'"] = em([-k[0], ...k.slice(1)]); else eixo.add(n); } const outro = (f) => f.split(' ').map((n) => (/^[+@-]/.test(n) || eixo.has(n) ? n : n + "'")).join(' '); malha(peca, tag, P, faces.flatMap((f) => (f.includes("'") ? [f] : [f, outro(f)])), w, { ...op, raiz: true }); };
  /** Fita chata que acompanha o corpo: `larg` ao longo da superfície, `gros` para fora. `c`: [d, p] do miolo do membro; ou `n`: o lado de fora, fixo. */
  const fita = (peca, tag, l, larg, gros, w, { c = [0, 272], n = null, fecha = false, par = true, vinco = 0, cai = 0, mixes = null } = {}) => {
    const P = l.map((k) => (k.isVector3 ? k : dx(k))), N = P.length, m = dx([c[0], 0, c[1]]).setY(0), F = P.map((q) => (n ? n.clone() : q.clone().setY(0).sub(m)).normalize());
    const anel = P.map((q, i) => { const a = P[fecha ? (i + N - 1) % N : Math.max(0, i - 1)], b = P[fecha ? (i + 1) % N : Math.min(N - 1, i + 1)], t = b.clone().sub(a).normalize(), f = F[i].clone().addScaledVector(t, -F[i].dot(t)).normalize(), u = t.clone().cross(f).normalize(), L1 = px(Array.isArray(larg) ? larg[i] : larg), G = px(gros); if (cai) f.addScaledVector(Y, -cai).normalize(); return [[-1, -0.4], [-1, 0.5], [-0.5, 1], [vinco ? 0 : 0.5, 1 + vinco], [1, 0.5], [1, -0.4]].map(([x, y]) => q.clone().addScaledVector(u, x * L1).addScaledVector(f, y * G)); });
    if (fecha) moldura(peca, tag, anel, w, { par }); else loft(peca, tag, anel.map((s, i) => [s, Array.isArray(w) ? w[i] : l[i][3] || w]), { par });
  };
  /** Friso fino pousado sobre o que já foi desenhado: pontos [d, y] vistos de frente (ou [p, y] de lado, com `lado`). */
  const risca = (peca, l, larg, w, { lado = 0, par = true, alto = 2.4, serve = () => true, tag = 'friso' } = {}) => { const n = lado ? V(lado, 0, 0) : Z, P = l.map(([a, y]) => { const q = lado ? V(0, fy(y), pz(a)) : V(px(a), fy(y), 0); return pousa(q, n, (t) => serve(t) && !/friso|cravo/.test(t.tag)); }); if (P.every(Boolean)) fita(peca, tag, P, larg, alto, w, { n, par }); };
  const cravo = (peca, k, n, r, w, { par = true, alto = 0.7, lados = 6 } = {}) => { const o = k.isVector3 ? k : dx(k), N = n.clone().normalize(), U = (Math.abs(N.y) > 0.9 ? X : Y).clone().cross(N).normalize(), W = N.clone().cross(U), perfil = Array.from({ length: lados }, (_, i) => [Math.cos(i / lados * 6.2832), Math.sin(i / lados * 6.2832)]); volume(peca, 'cravo', [[-0.6, 1], [0.12, 1], [alto, 0.45]].map(([h, q]) => [o.clone().addScaledVector(N, px(h * r)), px(r * q), px(r * q), w]), U, W, { perfil, par }); };
  /** Mecha: lâmina com quina no meio que nasce larga e termina em ponta. `l`: pontos (Vector3 ou [d, y, p]); `r`: meia largura em cada um; `cima`: o lado de fora. */
  const mecha = (peca, tag, l, r, cima, w, { par = true, grosso = 0.42, ponta = 0.04 } = {}) => { const P = l.map((k) => (k.isVector3 ? k : dx(k))), n = P.length; loft(peca, tag, P.map((q, i) => { const t = P[Math.min(n - 1, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize(), N = (typeof cima === 'function' ? cima(i) : cima).clone(); N.addScaledVector(t, -N.dot(t)).normalize(); const U = N.clone().cross(t), k = px(Math.max(ponta, r[i])); return [[[1, 0], [0.15, grosso], [-1, 0], [0, -grosso * 0.8]].map(([x, y]) => q.clone().addScaledVector(U, x * k).addScaledVector(N, y * k)), Array.isArray(w) ? w[i] : w]; }), { par }); };
  const recuar = (P, N, k) => P.map((p, i) => { const n = P.length, a = p.clone().sub(P[(i + n - 1) % n]).normalize(), b = P[(i + 1) % n].clone().sub(p).normalize(), na = N[i].clone().cross(a).normalize(), nb = N[i].clone().cross(b).normalize(), m = na.clone().add(nb).normalize(); return p.clone().addScaledVector(m, k / Math.max(0.5, m.dot(na))); });
  /** Placa preta com moldura de ouro. `fora`: contorno em volta; `crista`: um ponto do miolo para cada canto (sem ela, o miolo sobe `dobra` px). `miolo`: por onde passa o membro, para saber o lado de fora. */
  const quadro = (peca, fora, w, { crista = null, dobra = 6, larg = 8, esp = 12, alto = 3, fundo = 3, tom = 0.5, tomO = 0.5, miolo = [0, 0, 272], ouro = OURO, campo = PLACA, par = true } = {}) => {
    const P = fora.map(dx), n = P.length, c = P.reduce((s, p) => s.add(p), V()).divideScalar(n), area = V(); P.forEach((p, i) => area.add(p.clone().sub(c).cross(P[(i + 1) % n].clone().sub(c)))); area.normalize();
    const N = P.map((p, i) => p.clone().sub(P[(i + n - 1) % n]).cross(P[(i + 1) % n].clone().sub(p)).normalize()).map((v) => (v.dot(area) < 0 ? v.negate() : v).multiplyScalar(0.35).add(area).normalize()), s = area.dot(c.clone().sub(dx(miolo)).setY(0)) < 0 ? -1 : 1, F = N.map((v) => v.clone().multiplyScalar(s));
    const Q = recuar(P, N, px(larg)), at = (l, h) => l.map((p, i) => p.clone().addScaledVector(F[i], px(h))), C = crista ? crista.map(dx) : P.map((p) => p.clone().lerp(c, 0.55).addScaledVector(area, s * px(dobra))), quinas = [at(P, -esp), at(P, 0), at(P, alto).map((p, i) => p.lerp(at(Q, alto)[i], 0.32)), at(Q, alto * 0.6), at(Q, -esp * 0.8)];
    if (campo) { const pt = {}, B = at(Q, -fundo), z = [0]; P.forEach((p, i) => { pt['p' + i] = at(P, -fundo)[i].lerp(B[i], 0.6); pt['c' + i] = C[i]; }); for (let a = 1, b = n - 1; a <= b; a++, b--) { z.push(a); if (a !== b) z.push(b); } // o miolo é fechado em tiras, de um lado ao outro, e não em leque
      cor(campo(tom)); malha(peca, 'campo', pt, [...P.map((_, i) => `p${i} p${(i + 1) % n} c${(i + 1) % n} c${i}`), ...z.slice(2).map((q, i) => `c${z[i]} c${z[i + 1]} c${q}`)], w, { par, frente: area.clone().multiplyScalar(s).toArray(), funda: px(esp) }); }
    cor(ouro(tomO)); moldura(peca, 'moldura', P.map((_, i) => quinas.map((q) => q[i])), w, { par });
  };
  /** Cara de leão em relevo, de boca fechada. o = centro, u = para o lado, v = para cima, n = para fora; (a, b, h) = meia largura, meia altura e relevo, em px. */
  const leao = (peca, o, u, v, n, [a, b, h], w, { ouro = OUROP, par = true, juba = true } = {}) => {
    const em = ([x, y, z]) => o.clone().addScaledVector(u, px(x * a)).addScaledVector(v, px(y * b)).addScaledVector(n, px(z * h)); cor(fino(ouro(0.52))); const F = 0.86;
    central(peca, 'leao', Object.fromEntries(Object.entries({ t: [0, 0.8, 0.34], f: [0, 0.5, 0.66], q: [0, 0.2, 0.8], z: [0, -0.1, 1.05], y: [0, -0.24, 1.0], l: [0, -0.34, 0.86], c: [0, -0.44, 0.78], g: [0, -0.74, 0.44], b1: [0.2, 0.4, 0.74], b2: [0.54, 0.44, 0.5], b3: [0.3, 0.7, 0.42], e1: [0.16, 0.2, 0.56], e2: [0.5, 0.3, 0.4], e3: [0.34, 0.12, 0.52], n1: [0.16, -0.08, 0.9], n2: [0.15, -0.2, 0.86], m1: [0.36, -0.22, 0.74], m2: [0.3, -0.42, 0.68], k1: [0.6, 0.04, 0.4], k2: [0.5, -0.46, 0.38], g1: [0.22, -0.6, 0.54], x1: [0.64, 0.5, 0.2], x2: [0.7, 0, 0.12], x3: [0.5, -0.7, 0.12], x4: [0.3, 0.86, 0.16] }).map(([n, [x, y, z]]) => [n, [x * F, y, z]])),
      ['t f b1 b3 +.06', 't b3 x4', 'b3 b1 b2 +.05', 'b3 b2 x1 x4', 'f q e1 b1 +.08', 'q z n1 e1 +.16', 'z y n2 n1 -.24', 'b1 e1 e3 e2 b2 -.4', 'e1 n1 m1 e3 +.02', 'e3 m1 k1 e2 +.05', 'y l m2 m1 n2 +.08', 'l c g1 m2 -.34', 'c g g1 +.04', 'm1 m2 k2 k1 -.03', 'm2 g1 k2 -.1', 'g x3 k2 g1 -.12', 'b2 e2 k1 x2 x1 -.06', 'k1 k2 x3 x2 -.1'], w, em, { par, funda: 0.012 });
    if (juba) for (const [l, r, t] of [ // mechas que nascem da risca do meio, abrem para os lados e caem em volta da cara; as de trás primeiro
      [[[0.6, 0.62], [0.84, 0.5], [1, 0.18]], 0.13, 0.4], [[[0.7, 0.2], [0.94, 0.06], [1.02, -0.3]], 0.13, 0.46], [[[0.66, -0.12], [0.86, -0.34], [0.84, -0.68]], 0.13, 0.4], [[[0.5, -0.44], [0.6, -0.7], [0.46, -0.98]], 0.12, 0.45], [[[0.24, 0.84], [0.5, 0.94], [0.76, 0.76]], 0.12, 0.44],
      [[[0.02, 0.74], [0.2, 0.96], [0.46, 0.92]], 0.12, 0.58], [[[0.2, 0.66], [0.44, 0.78], [0.72, 0.6]], 0.13, 0.52], [[[0.4, 0.52], [0.66, 0.54], [0.86, 0.26]], 0.13, 0.6], [[[0.5, 0.26], [0.74, 0.18], [0.84, -0.14]], 0.12, 0.5], [[[0.5, 0.02], [0.66, -0.16], [0.7, -0.5]], 0.12, 0.58], [[[0.46, -0.22], [0.54, -0.46], [0.48, -0.78]], 0.12, 0.5], [[[0.32, -0.5], [0.34, -0.74], [0.2, -1]], 0.11, 0.57], [[[0, 0.5], [0, 0.78], [0, 1.04]], 0.09, 0.64]])
      for (const sg of l[1][0] ? [1, -1] : [1]) { cor(fino(ouro(t))); mecha(peca, 'juba', l.map(([x, y], i) => em([sg * x, y, [0.44, 0.52, 0.16][i]])), [r * a * 0.75, r * a, 0.6], n, w, { par, grosso: 0.7 }); }
  };
  const PEI = (p) => { const k = T.MathUtils.clamp((Math.abs(p.x - CX) - 0.2) / 0.12, 0, 1) * 0.25; return new Map([[J.Spine2, 1 - k], [p.x < CX ? J.RightShoulder : J.LeftShoulder, k]].filter(([, x]) => x > 0.001)); };

  estado.folha = daFolha; estado.corta = facetas(0.1);
  // ---------- miolo preto: corpo contínuo por baixo das placas ----------
  breu();
  const pescoco = (p) => { const k = sm(p.y, fy(462), fy(396)); return new Map([[J.Spine2, Math.max(0, 1 - 2 * k)], [J.Neck, 1 - Math.abs(2 * k - 1)], [J.Head, Math.max(0, 2 * k - 1)]].filter(([, x]) => x > 0.001)); };
  loft('tronco', 'pescoco', [oct(0, 484, 284, 56, 54, pescoco), oct(0, 456, 280, 46, 48, pescoco), oct(0, 428, 274, 38, 44, pescoco), oct(0, 392, 270, 34, 40, pescoco)], unico);
  loft('tronco', 'tronco', [[770, 74, 210, 332], [728, 80, 204, 336], [684, 80, 198, 336], [640, 80, 192, 340], [594, 92, 188, 350], [540, 102, 184, 362], [500, 98, 194, 360], [470, 64, 214, 346]].map(([y, a, f, t]) => [OITO(0.5).map(([u, v]) => dx([u * a, y, (f + t) / 2 - v * (t - f) / 2])), coluna]), unico);
  loft('tronco', 'ponte', [[76, 494, 300, 36, 46, 'Spine2'], [104, 494, 302, 38, 46, 'Spine2:.6 Shoulder:.4'], [128, 496, 304, 34, 42, 'Shoulder:.4 Arm:.6']].map(([d, y, p, a, b, w]) => [OITO(0.5).map(([u, v]) => dx([d, y + u * a, p - v * b])), w]));
  loft('quadril', 'quadril', [oct(0, 716, 270, 84, 66, 'Hips'), oct(0, 756, 270, 82, 64, 'Hips'), oct(0, 792, 270, 56, 52, 'Hips'), oct(0, 820, 270, 22, 34, 'Hips')], unico);
  const VIR = 'Hips:.5 UpLeg:.5'; loft('coxa', 'virilha', [oct(60, 748, 270, 28, 50, VIR), oct(66, 788, 270, 34, 52, 'UpLeg:.7 Hips:.3'), oct(74, 840, 271, 38, 54, 'UpLeg')]);

  // ---------- elmo coríntio ----------
  const casco = (rows) => rows.map((l) => [[...l, ...l.slice(1, -1).reverse().map(([d, y, p]) => [-d, y, p])].map(dx), 'Head']);
  cor(PLACA(0.5)); loft('cabeca', 'elmo', casco([
    [[0, 288, 244], [8, 288, 246], [12, 288, 254], [13, 288, 266], [12, 288, 278], [9, 288, 286], [5, 288, 290], [0, 288, 292]],
    [[0, 298, 222], [15, 298, 227], [26, 299, 242], [31, 299, 262], [29, 299, 286], [21, 299, 302], [10, 299, 309], [0, 299, 311]],
    [[0, 318, 207], [20, 318, 213], [38, 318, 232], [46, 318, 260], [44, 318, 290], [32, 318, 312], [14, 318, 321], [0, 318, 323]],
    [[0, 344, 206], [22, 344, 212], [41, 344, 230], [50, 344, 260], [48, 344, 292], [36, 344, 316], [16, 344, 325], [0, 344, 327]],
    [[0, 364, 216], [20, 364, 220], [40, 364, 234], [50, 364, 260], [49, 364, 292], [37, 364, 317], [16, 364, 326], [0, 364, 328]],
    [[0, 398, 222], [18, 398, 225], [36, 398, 236], [46, 396, 258], [46, 392, 290], [36, 390, 314], [16, 390, 324], [0, 390, 326]],
  ]), unico);
  // protetor da nuca, aberto para fora
  cor(PLACA(0.46)); chapa('cabeca', [[[0, 362, 329], [24, 362, 326], [44, 362, 308], [51, 362, 282]], [[0, 378, 335], [26, 378, 331], [48, 379, 312], [55, 381, 280]], [[0, 390, 348], [28, 391, 342], [54, 395, 318], [60, 398, 282]]], { meio: true, w: 'Head', esp: 0.022, bisel: 0.006, borda: OURO(0.52), oca: true, forro: PLACA(0.2) });
  cor(PLACA(0.42)); chapa('cabeca', [[[51, 352, 262], [52, 352, 286]], [[53, 380, 258], [55, 382, 284]], [[45, 410, 246], [54, 400, 280]]], { w: 'Head', esp: 0.03, bisel: 0.004, borda: null });
  // fendas da viseira em T: fundo de brasa, com os olhos e a linha do nariz acesos por cima
  cor(ACESO(0.34)); rocha('cabeca', 'brasa', comP([[0, 352, 200], [20, 350, 206], [44, 350, 226], [40, 366, 226], [18, 380, 208], [14, 430, 212], [0, 432, 204], [0, 380, 198], [40, 352, 240], [16, 430, 226], [0, 430, 226], ...[[20, 350, 206], [44, 350, 226], [40, 366, 226], [18, 380, 208], [14, 430, 212], [40, 352, 240], [16, 430, 226]].map(([d, y, p]) => [-d, y, p])], 'Head'), 'Head', unico);
  const fenda = (l, w, op, k = 1) => { cor(ACESO(k)); rocha('fendas', 'fenda', comP(l, w), w, op); };
  fenda([[6, 366, 198.5], [36, 353, 216], [40, 357, 219], [12, 371, 201], [6, 368, 206], [38, 355, 225]], 'Head'); fenda([[-5, 363, 198], [5, 363, 198], [-4.5, 376, 196.5], [4.5, 376, 196.5], [0, 408, 200.4], [0, 372, 194], [-5, 362, 205], [5, 362, 205], [0, 404, 209]], 'Head', unico, 0.66);
  // faceiras
  quadro('cabeca', [[41, 361, 219], [15.5, 377, 203], [12.5, 439, 206], [47, 413, 236], [54, 390, 258], [53, 352, 256]], 'Head', { larg: 5, esp: 9, alto: 2, fundo: 1.6, dobra: 2.4, tom: 0.5, tomO: 0.56, miolo: [0, 0, 270] });
  cor(OURO(0.5)); risca('cabeca', [[47, 374], [36, 388], [34, 414]], 1.6, 'Head', { alto: 1.8 });
  // testeira de ouro, com a águia em relevo
  const TESTA = [[[0, 294, 203], [22, 311, 212], [44, 326, 236], [55, 327, 268]], [[0, 322, 194], [22, 326, 204], [46, 334, 232], [57, 335, 268]], [[0, 348, 191], [22, 342, 204], [46, 341, 232], [57, 341, 268]], [[0, 364, 195], [20, 354, 206], [43, 347, 232], [55, 346, 268]]];
  cor(OURO(0.46)); chapa('cabeca', TESTA, { tag: 'testa', meio: true, w: 'Head', esp: 0.024, bisel: 0.004, borda: OURO(0.62) });
  cor(OURO(0.6)); fita('cabeca', 'friso', [[0, 295, 202], [22, 312, 211], [44, 327, 235], [56, 328, 266]], 2.6, 3.4, 'Head'); fita('cabeca', 'friso', [[0, 362, 194], [20, 352.5, 205], [43, 345.5, 231], [56, 344.5, 266]], 2.6, 3.4, 'Head');
  cor(OURO(0.58)); rocha('cabeca', 'aguia', comP([[0, 304, 199], [4, 316, 196], [-4, 316, 196], [6, 330, 192], [-6, 330, 192], [0, 340, 185], [0, 354, 189], [3, 350, 191], [-3, 350, 191], [0, 326, 187]], 'Head'), 'Head', unico);
  for (const [d0, y0, d1, y1, t] of [[7, 324, 24, 316, 0.56], [8, 331, 34, 326, 0.5], [8, 338, 38, 334, 0.56], [7, 345, 30, 341, 0.48]]) { cor(OURO(t)); const e = (d, y) => pousa(V(px(d), fy(y), 0), Z).add(V(0, 0, px(1))); mecha('cabeca', 'pena', [e(d0, y0), e(lerp(d0, d1, 0.5), lerp(y0, y1, 0.5)), e(d1, y1)], [2.6, 3.8, 0.4], Z, 'Head', { grosso: 0.6 }); }
  // medalhões das têmporas e o friso da calota
  cor(OURO(0.5)); for (const [r, a, b] of [[12.5, 52, 59], [8, 58, 61.5], [4.6, 60, 65]]) volume('cabeca', 'disco', [[a, r], [b - 1.4, r], [b, r * 0.8]].map(([d, q]) => [dx([d, 347, 274]), px(q), px(q), 'Head']), Z, Y, { perfil: OITO(0.42) });
  cor(OURO(0.56)); fita('cabeca', 'friso', [[27, 317, 218], [28, 304, 234], [30.5, 298.5, 258], [29, 299, 284], [22, 305, 306]], 1.8, 2.4, 'Head', { n: V(0.35, 1, 0) });

  // ---------- crista de ouro canelada e penacho ----------
  const antes0 = tris.length;
  const ARCOF = [[209, 263], [220, 258], [234, 254], [249, 251.5], [264, 251], [279, 253], [293, 257.5], [306, 264.5], [318, 274], [328, 286], [336, 299], [342, 313], [346, 327], [349, 339]], ARCOD = [[232, 292], [236, 288], [245, 284], [254, 281.5], [264, 281], [275, 282.5], [286, 286], [296, 292], [305, 299], [313, 308], [319, 317], [323, 326], [325, 332], [331, 334]], meioA = (i, k) => [lerp(ARCOD[i][0], ARCOF[i][0], k), lerp(ARCOD[i][1], ARCOF[i][1], k)];
  estado.corta = (l) => l.map((t) => { const u = Math.max(...t.map((v) => v.uv[1])), i = l.indexOf(t); return t.map((v) => ({ ...v, mix: OURO([0.6, 0.42][((i / 16) | 0) % 2] + (u ? 0.02 : 0)) })); });
  cor(OURO()); loft('penacho', 'crista', ARCOF.map((_, i) => { const w = 'Head'; const [a, b] = [meioA(i, 0), meioA(i, 0.86)], e = i % 2 ? 7.2 : 8.8; return [[[e + 1.6, ...a], [e, ...meioA(i, 0.2)], [e, ...meioA(i, 0.7)], [e + 1.6, ...b], [-e - 1.6, ...b], [-e, ...meioA(i, 0.7)], [-e, ...meioA(i, 0.2)], [-e - 1.6, ...a]].map(([d, p, y]) => dx([d, y, p])), w]; }), unico);
  estado.corta = facetas(0.14); cor(OURO(0.56)); loft('penacho', 'aba', ARCOF.map((_, i) => { const a = meioA(i, 0.82), b = meioA(i, 1.06), c = meioA(i, 1.0); return [[[14.5, ...a], [14.5, ...c], [12, ...b], [-12, ...b], [-14.5, ...c], [-14.5, ...a]].map(([d, p, y]) => dx([d, y, p])), 'Head']; }), unico);
  // leque: tufos chatos que nascem da aba e abrem para cima; os de trás viram a cauda, presa a ossos próprios
  const PLUMA = [ // [raiz, meio, ponta] em [p, y], largura na raiz e na ponta, meia grossura na raiz e no alto, tom
    [[212, 259], [186, 237], [150, 225], 8, 1, 9, 13, 0.4], [[220, 256], [196, 224], [166, 208], 10, 5, 11, 20, 0.5], [[232, 253], [213, 216], [192, 198], 12, 12, 12, 25, 0.56], [[247, 250], [238, 212], [228, 189], 13, 13, 13, 28, 0.48], [[263, 249], [262, 210], [260, 187], 13, 17, 13, 29, 0.58], [[279, 251], [285, 212], [289, 190], 13, 13, 13, 28, 0.5], [[295, 256], [309, 219], [320, 199], 12, 13, 13, 26, 0.56], [[309, 264], [334, 232], [352, 221], 12, 10, 12, 23, 0.47],
    [[321, 275], [352, 250], [374, 251], 12, 7, 12, 20, 0.55], [[331, 288], [364, 272], [386, 281], 12, 7, 11, 17, 0.46]];
  estado.corta = facetas(0.08); for (const [a, b, c, r0, r1, g0, g1, t] of PLUMA) { const n = [c[0] - a[0], c[1] - a[1]], m = Math.hypot(...n), T2 = [-n[1] / m, n[0] / m], fat = (q, r, g, s = 0) => [[r, 0.3], [r, -0.3], [r * 0.4, -1], [-r * 0.4, -1], [-r, -0.3], [-r, 0.3], [-r * 0.4, 1], [r * 0.4, 1]].map(([x, y]) => dx([y * g, q[1] + T2[1] * x + s * Math.abs(x) * n[1] / m * -0.3, q[0] + T2[0] * x + s * Math.abs(x) * n[0] / m * -0.3])); cor((v) => PANO(t - 0.17 * (1 - sm(Math.hypot(PERFIL - v.z * ESC - a[0], CHAO - v.y * ESC - a[1]), 0, m * 0.6)))); loft('penacho', 'pluma', [[fat(a, r0, g0), 'Head'], [fat(b, (r0 + r1) / 2 + 3, (g0 + g1) / 2 + 2), 'Head'], [fat(c, r1, g1, 1), 'Head']], unico); }
  const RABO = [['Head'], ['Penacho1'], ['Penacho1:.4 Penacho2:.6'], ['Penacho2:.3 Penacho3:.7'], ['Penacho3']].flat();
  for (const [l, r, g, d, t] of [[[[334, 292], [366, 296], [388, 330], [400, 352], [408, 366]], [12, 14, 11, 6, 0.6], [11, 15, 11, 7, 1], 0, 0.54], [[[338, 302], [366, 318], [387, 358], [404, 394], [430, 418]], [13, 17, 14, 9, 0.6], [11, 13, 10, 7, 1], 0, 0.46], [[[343, 316], [358, 334], [366, 360], [372, 378], [377, 395]], [10, 11, 8, 5, 0.6], [10, 11, 8, 5, 1], 0, 0.4], [[[338, 300], [370, 304], [394, 340], [398, 366], [402, 384]], [8, 9, 8, 5, 0.6], [9, 8, 6, 4, 1], 11, 0.58], [[[338, 300], [370, 304], [394, 340], [398, 366], [402, 384]], [8, 9, 8, 5, 0.6], [9, 8, 6, 4, 1], -11, 0.58]]) { cor(PANO(t)); loft('penacho', 'pluma', l.map(([p, y], i) => { const a = l[Math.max(0, i - 1)], b = l[Math.min(4, i + 1)], m = Math.hypot(b[0] - a[0], b[1] - a[1]), T2 = [-(b[1] - a[1]) / m, (b[0] - a[0]) / m]; return [[[1, 0.3], [1, -0.3], [0.2, -1], [-1, -0.4], [-1, 0.4], [0.2, 1]].map(([x, z]) => dx([d + z * g[i], y + T2[1] * x * r[i], p + T2[0] * x * r[i]])), RABO[i]]; }), unico); }
  const penacho = tris.splice(antes0); estado.corta = facetas(0.1);

  // ---------- gorjal ----------
  cor(PLACA(0.5)); chapa('tronco', [[[0, 453, 203], [30, 441, 210], [52, 420, 232], [58, 411, 268], [52, 410, 304], [30, 411, 326], [0, 411, 333]], [[0, 488, 198], [32, 477, 204], [64, 460, 228], [74, 452, 270], [66, 448, 312], [38, 446, 340], [0, 446, 350]]], { meio: true, w: 'Spine2', esp: 0.03, bisel: 0.008, borda: OURO(0.56), oca: true, forro: PLACA(0.16) });
  cor(OURO(0.58)); fita('tronco', 'friso', [[0, 455, 201], [30, 443, 208], [52, 422, 230], [59, 413, 268]], 3.6, 4, 'Spine2'); fita('tronco', 'friso', [[51, 418, 231], [56, 438, 230], [68, 462, 228]], 3.4, 4.6, 'Spine2'); risca('tronco', [[34, 452], [32, 463], [42, 465]], 1.4, 'Spine2');

  // ---------- peitoral ----------
  cor(PLACA(0.5)); chapa('tronco', [[[2, 476, 200], [40, 472, 204], [80, 478, 222], [110, 490, 252]], [[2, 522, 172], [36, 522, 169], [84, 522, 186], [120, 524, 238]], [[2, 548, 167], [42, 556, 165], [88, 552, 186], [116, 544, 240]], [[2, 556, 178], [44, 570, 181], [86, 565, 202], [110, 556, 246]]], { w: PEI, esp: 0.12, bisel: 0.009 });
  cor(PLACA(0.38)); chapa('tronco', [[[114, 494, 250], [112, 500, 290]], [[120, 526, 246], [116, 530, 294]], [[112, 556, 248], [112, 560, 296]]], { w: PEI, esp: 0.09, bisel: 0.005 });
  cor(PLACA(0.42)); chapa('tronco', [[[0, 552, 176], [34, 562, 180], [70, 574, 190], [104, 566, 236], [112, 560, 292], [102, 558, 340]], [[0, 580, 170], [28, 572, 172], [66, 597, 188], [90, 612, 218], [108, 616, 262], [104, 610, 330]]], { meio: true, w: coluna, esp: 0.05, bisel: 0.006, borda: null });
  cor(OURO(0.52)); fita('tronco', 'banda', [[-26, 564, 167], [0, 578, 160], [26, 564, 167]], [7.5, 11, 7.5], 7, 'Spine2', { par: false }); fita('tronco', 'banda', [[24, 563, 168], [64, 588, 183], [88, 607, 212], [108, 613, 256], [110, 610, 300], [98, 604, 340], [64, 600, 360]], 7.5, 6, coluna);
  cor(OURO(0.42)); fita('tronco', 'banda', [[108, 520, 222], [114, 548, 238], [112, 574, 256]], 3.6, 4, coluna);
  // emblema alado
  const EMB = [[[0, 484, 196], [22, 478, 198], [46, 468, 205], [66, 464, 215]], [[0, 500, 182], [22, 496, 183], [44, 490, 192], [76, 484, 214]], [[0, 520, 171], [16, 516, 173], [34, 509, 181], [62, 505, 197]], [[0, 540, 164], [10, 534, 166], [20, 528, 169], [32, 517, 177]], [[0, 566, 160], [2, 562, 161], [4, 558, 162], [8, 548, 164]]];
  { const topo = (d, y) => { const q = pousa(V(px(d), fy(y), 0), Z), r = pousa(V(px(d + 3), fy(y), 0), Z); return PERFIL - Math.max(q?.z ?? -1, r?.z ?? -1) * ESC; }; for (const l of EMB) for (const q of l) q[2] = Math.min(q[2], topo(q[0], q[1]) - 3.4); }
  cor(OURO(0.5)); chapa('tronco', EMB, { tag: 'emblema', meio: true, w: 'Spine2', esp: 0.04, bisel: 0.005, borda: OURO(0.62) });
  cor(OURO(0.6)); const noP = (d, y, h = 1.5) => pousa(V(px(d), fy(y), 0), Z).add(V(0, 0, px(h)));
  for (const [d0, y0, d1, y1, r, t] of [[14, 492, 64, 474, 4, 0.62], [16, 502, 66, 490, 4.4, 0.54], [14, 512, 52, 502, 4, 0.6], [10, 523, 32, 514, 3.4, 0.52]]) { cor(OURO(t)); mecha('tronco', 'pena', [noP(d0, y0), noP(lerp(d0, d1, 0.55), lerp(y0, y1, 0.42)), noP(d1, y1)], [r * 0.7, r, 0.4], Z, 'Spine2', { grosso: 0.6 }); }
  cor(OURO(0.6)); rocha('tronco', 'aguia', [noP(0, 488, 5), noP(5, 496, 3), noP(-5, 496, 3), noP(7, 508, 2), noP(-7, 508, 2), noP(0, 508, 8), noP(4, 530, 2), noP(-4, 530, 2), noP(0, 552, 3), noP(0, 528, 6)], 'Spine2', unico);
  cor(OURO(0.52)); risca('tronco', [[38, 549], [58, 533], [74, 522]], 1.5, PEI); risca('tronco', [[58, 533], [53, 525]], 1.3, PEI);

  // ---------- abdômen ----------
  cor(PLACA(0.44)); chapa('tronco', [[[0, 590, 180], [26, 582, 182], [52, 600, 190]], [[0, 612, 174], [28, 608, 176], [50, 618, 185]], [[0, 624, 178], [28, 624, 180], [48, 628, 188]]], { meio: true, esp: 0.05, bisel: 0.006 });
  chapa('tronco', [[[0, 628, 179], [26, 628, 181], [46, 632, 189]], [[0, 646, 175], [28, 646, 177], [46, 650, 186]], [[0, 676, 180], [28, 676, 182], [44, 676, 190]]], { meio: true, esp: 0.05, bisel: 0.006 });
  cor(PLACA(0.36)); chapa('tronco', [[[58, 604, 192], [84, 618, 218], [98, 622, 262], [98, 618, 308], [84, 612, 340]], [[54, 636, 192], [80, 642, 214], [92, 644, 262], [92, 642, 308], [78, 640, 336]]], { esp: 0.05, bisel: 0.006 });
  cor(PLACA(0.4)); chapa('tronco', [[[53, 641, 193], [80, 646, 214], [92, 648, 262], [92, 646, 308], [78, 644, 336]], [[50, 676, 194], [82, 672, 216], [94, 670, 262], [94, 668, 308], [80, 668, 338]]], { esp: 0.05, bisel: 0.006 });
  // fendas acesas entre o abdômen e os lados, com a borda de ouro
  const RACHA = [[66, 576], [54, 604], [52, 628], [45, 650], [43, 676]], naF = (d, y, h) => pousa(V(px(d), fy(y), 0), Z, (t) => t.tag !== 'banda' && t.peca !== 'fendas').add(V(0, 0, px(h)));
  { const P = RACHA.map(([d, y]) => naF(d, y, 2)); cor(OURO(0.46)); fita('tronco', 'friso', P, [2.6, 4.6, 4, 4.4, 3.4], 3, coluna, { n: Z }); cor(ACESO(1)); fita('fendas', 'fenda', RACHA.map(([d, y]) => naF(d, y, 4.4)), [0.8, 1.9, 1.5, 1.9, 1.3], 1.4, coluna, { n: Z });
    for (const [a, b] of [[[54, 606], [70, 612]], [[46, 652], [33, 660]]]) { cor(OURO(0.52)); mecha('tronco', 'friso', [naF(...a, 3), naF(lerp(a[0], b[0], 0.5), lerp(a[1], b[1], 0.5), 3), naF(...b, 2)], [4, 3, 0.4], Z, coluna, { grosso: 0.7 }); } }

  // ---------- costas: placas sob a capa ----------
  cor(PLACA(0.46)); chapa('tronco', [[[0, 474, 362], [40, 472, 360], [84, 486, 346]], [[0, 530, 376], [50, 530, 372], [106, 530, 344]], [[0, 590, 368], [46, 590, 364], [98, 592, 338]]], { meio: true, w: 'Spine2', esp: 0.08, bisel: 0.008 });
  for (const [y0, y1, p] of [[596, 626, 360], [630, 658, 354], [662, 688, 350]]) { cor(PLACA(0.42)); chapa('tronco', [[[0, y0, p], [30, y0, p - 3], [70, y0 + 2, p - 16]], [[0, y1, p - 4], [30, y1, p - 7], [68, y1 - 2, p - 18]]], { meio: true, w: coluna, esp: 0.05, bisel: 0.006 }); }

  // ---------- braço ----------
  breu(); loft('braco', 'miolo', [oct(136, 520, 306, 30, 34, 'Arm'), oct(148, 580, 318, 32, 36, 'Arm'), oct(155, 616, 328, 30, 35, 'Arm:.75 ForeArm:.25'), oct(161, 640, 332, 29, 34, 'Arm:.45 ForeArm:.55'), oct(170, 668, 324, 29, 33, 'Arm:.1 ForeArm:.9'), oct(180, 700, 312, 27, 30, 'ForeArm')]);
  cor(PLACA(0.34)); loft('braco', 'braco', [oct(141, 540, 310, 32, 37, 'Arm'), oct(147, 566, 315, 37, 41, 'Arm'), oct(152, 594, 321, 36, 40, 'Arm'), oct(155, 610, 326, 31, 36, 'Arm')]);
  cor(COURO(0.52)); loft('braco', 'correia', [oct(143, 566, 315, 36, 41, 'Arm', { incl: 3 }), oct(144, 569, 315, 40, 44, 'Arm', { incl: 3 }), oct(148, 587, 319, 40, 44, 'Arm', { incl: 3 }), oct(149, 590, 319, 35, 40, 'Arm', { incl: 3 })]);
  cor(PLACA(0.3)); for (const [d, y, p, a, w] of [[156, 622, 327, 32, 'Arm:.7 ForeArm:.3'], [161, 638, 331, 32, 'Arm:.45 ForeArm:.55'], [167, 654, 328, 31, 'Arm:.2 ForeArm:.8']]) loft('braco', 'gomo', [[-8, 0.88], [-4, 1], [4, 1], [8, 0.88]].map(([h, k]) => oct(d, y + h, p, a * k, (a + 5) * k, w)));
  quadro('braco', [[156, 598, 372], [186, 604, 356], [192, 634, 358], [182, 660, 352], [150, 662, 360], [140, 632, 372]], 'Arm:.5 ForeArm:.5', { crista: [[162, 618, 378], [176, 620, 372], [172, 638, 380], [170, 640, 380], [162, 640, 382], [158, 632, 383]], larg: 5, esp: 12, alto: 2.4, fundo: 1, miolo: [160, 0, 326], tom: 0.46 });
  // antebraço
  const AB = 'ForeArm'; cor(PLACA(0.42)); loft('antebraco', 'antebraco', [oct(171, 664, 324, 29, 32, AB), oct(174, 674, 322, 34, 36, AB), oct(186, 712, 308, 32, 33, AB), oct(196, 744, 298, 26, 27, AB), oct(200, 756, 294, 23, 25, AB)]);
  const cinta = (m, y, d, p, a, b, h, w, g = 3) => { cor(m); loft('antebraco', 'cinta', [oct(d - 0.5, y - h, p + 1, a - g, b - g, w), oct(d - 0.5, y - h + 1.5, p + 1, a, b, w), oct(d + 0.5, y + h - 1.5, p - 1, a, b, w), oct(d + 0.5, y + h, p - 1, a - g, b - g, w)]); };
  cinta(OURO(0.52), 664, 171, 325, 37, 39, 7, AB); cinta(COURO(0.5), 681, 176, 320, 36.5, 38, 9, AB); cinta(COURO(0.44), 732, 192, 302, 31, 32, 6, AB); cinta(OURO(0.52), 749, 197, 296, 29, 30, 7, AB);
  breu(); loft('antebraco', 'pulso', [oct(200, 752, 294, 22, 24, 'ForeArm:.8 Hand:.2'), oct(203, 766, 290, 21, 23, 'ForeArm:.4 Hand:.6'), oct(205, 780, 287, 20, 22, 'Hand')]);
  /** Braçal: chapa comprida por fora do antebraço, com o brasão de ouro no alto. `k` = comprimento: a do braço direito é a maior. */
  const bracal = (s, k, w) => { const PC = s > 0 ? 'antebracoE' : 'antebracoD';
    const g = (l) => l.map(([d, y, p]) => [s * lerp(196, d, 0.8 + 0.2 * k), lerp(690, y, k), lerp(306, p, k)]);
    quadro(PC, g([[222, 608, 330], [198, 640, 352], [190, 672, 362], [206, 706, 340], [214, 734, 326], [220, 766, 318], [240, 774, 284], [222, 742, 250], [208, 712, 264], [194, 682, 272], [198, 644, 270]]), w, { crista: g([[238, 626, 324], [236, 646, 330], [236, 672, 328], [240, 700, 312], [243, 728, 304], [246, 750, 298], [247, 756, 292], [243, 728, 292], [240, 702, 300], [236, 676, 312], [236, 648, 316]]), larg: 8.5, esp: 15, alto: 3, fundo: 3, tom: 0.5, tomO: 0.54, miolo: [s * 180, 0, 312], par: false });
    cor(OURO(0.5)); const G = g([[238, 620, 325], [230, 648, 346], [228, 664, 344], [236, 676, 330], [242, 708, 308], [236, 686, 300], [226, 676, 284], [226, 660, 282], [232, 642, 296]]), I = g([[247, 652, 320]]);
    malha(PC, 'brasao', pts(Object.fromEntries([...G, ...I].map((q, i) => ['p' + i, q]))), ['p0 p1 p9 +.1', 'p1 p2 p9 -.08', 'p2 p3 p9 +.04', 'p3 p4 p9 -.1', 'p4 p5 p9 +.14', 'p5 p6 p9 -.02', 'p6 p7 p9 +.08', 'p7 p8 p9 -.06', 'p8 p0 p9 +.16'], w, { par: false, frente: [s, 0, 0], funda: 0.03 });
    cor(OURO(0.46)); for (const l of [[[268, 706], [262, 738]], [[330, 712], [312, 732], [304, 756]]]) risca(PC, g(l.map(([p, y]) => [220, y, p])).map(([, y, p]) => [p, y]), 1.5, w, { lado: s, par: false, serve: (t) => t.peca === PC && t.tag === 'campo' });
  };
  bracal(-1, 1, 'RightForeArm'); bracal(1, 0.8, 'LeftForeArm');

  // ---------- ombro: cúpula preta, lamelas com friso ----------
  const OMB = 'Arm:.5 Shoulder:.5', cup = (l) => [comP(l, OMB), OMB];
  cor(PLACA(0.5)); loft('bracoE', 'ombro', [cup([[96, 508, 244], [96, 456, 252], [96, 430, 276], [96, 420, 300], [96, 420, 326], [96, 432, 352], [96, 458, 374], [96, 508, 384]]), cup([[142, 512, 240], [142, 456, 248], [142, 428, 273], [142, 417, 301], [142, 417, 328], [142, 430, 354], [142, 460, 378], [142, 514, 388]]), cup([[182, 506, 254], [181, 466, 262], [179, 446, 283], [177, 438, 304], [177, 438, 326], [179, 448, 348], [181, 470, 368], [182, 508, 374]]), cup([[208, 496, 284], [206, 484, 288], [203, 472, 298], [201, 466, 308], [201, 466, 322], [203, 474, 334], [206, 486, 343], [208, 496, 348]])], unico);
  loft('bracoD', 'ombro', [cup([[96, 508, 246], [96, 456, 254], [96, 432, 277], [96, 424, 300], [96, 424, 326], [96, 434, 351], [96, 458, 372], [96, 508, 382]]), cup([[138, 510, 248], [138, 460, 256], [137, 438, 279], [137, 430, 302], [137, 430, 326], [137, 440, 349], [138, 464, 368], [138, 512, 378]]), cup([[162, 504, 268], [161, 474, 274], [160, 458, 290], [160, 452, 306], [160, 452, 322], [160, 460, 338], [161, 476, 352], [162, 504, 358]])].map(([l]) => [l.map((q) => Object.assign(V(-q.x, q.y, q.z), { w: 'RightArm:.5 RightShoulder:.5' })), 'RightArm:.5 RightShoulder:.5']), unico);
  const LM = 'Arm:.76 Shoulder:.24', lamela = (y0, y1, a, b, d) => { const an = (y, k, c) => OITO(0.5).map(([u, v]) => [d + (u > 0 ? u * a : u * 26) * k, y + (u > 0.9 ? c : u < 0 ? -8 : 0), 314 - v * b * k]); cor(PLACA(0.44)); loft('braco', 'lamela', [[an(y0, 0.86, 0).map(dx), LM], [an(y0 + 6, 0.96, 1).map(dx), LM], [an(y1, 1, 4).map(dx), LM]]); cor(OURO(0.54)); fita('braco', 'friso', an(y1 - 2, 1, 5), 4.6, 4.4, LM, { c: [d, 314], fecha: true }); };
  lamela(516, 548, 62, 53, 146); lamela(546, 575, 54, 47, 150);
  cor(OURO(0.52)); for (const [p, y, d] of [[268, 504, 176], [322, 494, 202], [372, 503, 174]]) rocha('bracoE', 'friso', comP([[d, y - 24, p], [d + 11, y + 4, p - 8], [d + 11, y + 4, p + 8], [d - 6, y, p]], OMB), OMB, unico);
  // enfeite alado no alto da cúpula esquerda
  cor(OURO(0.58)); rocha('bracoE', 'friso', comP([[170, 422, 316], [188, 441, 316], [192, 460, 316], [181, 443, 298], [181, 443, 334], [170, 446, 316]], OMB), OMB, unico); for (const q of [-1, 1]) { cor(OURO(0.52)); mecha('bracoE', 'pena', [[184, 444, 316 + q * 14], [181, 438, 316 + q * 32], [168, 436, 316 + q * 52]], [6, 6, 0.6], V(1, 0.6, 0).normalize(), OMB, { par: false, grosso: 0.7 }); }

  // ---------- coxa ----------
  const COX = 'UpLeg', ALTO = 'UpLeg:.8 Hips:.2'; cor(PLACA(0.42)); loft('coxa', 'coxa', [oct(72, 782, 270, 42, 60, ALTO, { incl: 6 }), oct(80, 818, 270, 47, 64, 'UpLeg:.95 Hips:.05'), oct(88, 872, 272, 46, 62, COX), oct(94, 918, 273, 42, 58, COX), oct(97, 944, 276, 38, 53, COX, { incl: 8 }), oct(97, 950, 277, 33, 47, COX, { incl: 8 })]);
  breu(); loft('coxa', 'joelho', [oct(96, 920, 276, 34, 46, 'UpLeg'), oct(97, 960, 282, 33, 42, 'UpLeg:.8 Leg:.2'), oct(98, 986, 284, 33, 40, 'UpLeg:.5 Leg:.5'), oct(99, 1014, 286, 32, 42, 'Leg:.8 UpLeg:.2'), oct(100, 1048, 288, 34, 46, 'Leg')]);
  for (const [y, k, t] of [[958, 0.15, 0.4], [980, 0.42, 0.5], [1002, 0.75, 0.4]]) { cor(COURO(t)); loft('canela', 'correia', [[-10, 0.9], [-7, 1], [7, 1], [10, 0.9]].map(([h, q]) => oct(98, y + h, 286, 37 * q, 48 * q, `UpLeg:${1 - k} Leg:${k}`))); }

  // ---------- greva ----------
  const CAN = 'Leg', gr = (y, d0, d1, f, t, c = 0.5) => [OITO(c).map(([u, v]) => dx([(d0 + d1) / 2 + u * (d1 - d0) / 2, y, (f + t) / 2 - v * (t - f) / 2])), CAN]; cor(PLACA(0.48));
  loft('canela', 'canela', [gr(1022, 66, 136, 248, 334), gr(1034, 58, 144, 244, 342), gr(1072, 56, 150, 250, 354), gr(1100, 70, 149, 259, 351), gr(1130, 82, 146, 267, 346), gr(1160, 86, 148, 268, 344), gr(1186, 84, 156, 262, 350), gr(1206, 78, 162, 256, 355), gr(1212, 90, 150, 268, 344)]);
  cor(OURO(0.54)); fita('canela', 'banda', [[124, 1160, 258], [150, 1184, 270], [168, 1212, 304], [158, 1202, 342], [118, 1194, 360], [84, 1200, 344], [72, 1212, 306], [94, 1188, 266]], 7.5, 7, 'Leg:.9 Foot:.1', { c: [119, 306], fecha: true, vinco: 0.25 });
  // boca da greva: gola de ouro que desce em ponta pela canela, e a tira do lado
  malha('canela', 'gola', pts({ a: [52, 1022, 270], b: [56, 1044, 250], c: [92, 1062, 246], d: [118, 1116, 257], e: [140, 1058, 256], f: [152, 1030, 284], g: [156, 1010, 304], h: [142, 1012, 272], i: [112, 1040, 236], j: [64, 1008, 256], k: [115, 1066, 240] }), ['a b j', 'b c i j +.04', 'c d k -.08', 'c k i +.02', 'd e k +.1', 'e i k +.12', 'e f h i +.04', 'f g h'], CAN, { frente: [0.1, 0, 1], funda: 0.04 });
  cor(OURO(0.5)); rocha('canela', 'gola', comP([[72, 1050, 250], [84, 1068, 246], [66, 1070, 250], [78, 1064, 260]], CAN)); rocha('canela', 'gola', comP([[144, 1050, 262], [138, 1070, 256], [150, 1072, 268], [140, 1064, 272]], CAN));
  cor(OURO(0.52)); fita('canela', 'banda', [[148, 1016, 304], [154, 1040, 318], [156, 1076, 327], [153, 1120, 320], [151, 1160, 316], [162, 1206, 312]], 4.4, 4.6, CAN, { c: [104, 292] }); cor(OURO(0.44)); risca('canela', [[320, 1078], [302, 1094], [296, 1120], [298, 1144]], 1.5, CAN, { lado: 1, serve: (t) => t.tag === 'canela' }); risca('canela', [[70, 1078], [82, 1100], [88, 1140]], 1.5, CAN, { serve: (t) => t.tag === 'canela' });
  for (const [y, t, m] of [[1030, 0.5, OURO], [1062, 0.46, COURO], [1158, 0.46, COURO]]) { cor(m(t)); fita('canela', 'correia', y > 1100 ? [[150, y, 308], [142, y + 2, 336], [120, y + 2, 347], [98, y + 2, 344], [86, y, 330], [84, y, 308]] : [[150, y, 312], [142, y + 2, 340], [118, y + 2, 354], [84, y + 2, 354], [62, y, 338], [58, y, 312]], 6, 5, CAN, { c: [104, 292] }); }

  // ---------- equipamento em peças separadas ----------
  const antes = tris.length;
  // golas de ouro dos ombros: o arco alto entre o pescoço e o ombro
  const ARCO = [[84, 502, 232], [84, 462, 236], [88, 426, 254], [93, 398, 282], [95, 388, 312], [94, 400, 346], [90, 430, 372], [86, 466, 388], [84, 504, 392]]; cor(OUROP(0.52));
  loft('ombreiras', 'arco', ARCO.map(([d, y, p], i) => { const a = dx(ARCO[Math.max(0, i - 1)]), b = dx(ARCO[Math.min(8, i + 1)]), n = X.clone().cross(b.sub(a).setX(0)).normalize(), c = dx([d, y, p]); if (n.dot(c.clone().sub(dx([0, 500, 312])).setX(0)) < 0) n.negate(); return [[[-8, -10], [-9, 9], [-3, 15], [5, 11], [21, -9], [18, -18]].map(([x, h]) => c.clone().addScaledVector(X, px(x)).addScaledVector(n, px(h))), 'Shoulder:.65 Spine2:.35']; }));
  // aba do ombro esquerdo, em V com a ponta para fora; no direito ela é a gola do leão
  const aba = (l, w, s) => fita('ombreiras', 'aba', l, 9.5, 7, w, { c: [s * 116, 312], par: false, vinco: 0.35 }); cor(OUROP(0.55));
  aba([[108, 508, 226], [150, 522, 238], [190, 510, 268], [222, 495, 314], [190, 512, 362], [150, 522, 390], [108, 506, 398]], 'LeftArm:.5 LeftShoulder:.5', 1); aba([[-104, 508, 222], [-140, 538, 230], [-190, 544, 260], [-226, 566, 312], [-190, 544, 364], [-140, 538, 392], [-104, 506, 400]], 'RightArm:.5 RightShoulder:.5', -1);
  // medalhões: dois na frente, dois nas costas
  const medalha = (o, n, r, w) => { const N = n.clone().normalize(), U = Y.clone().cross(N).normalize(), W = N.clone().cross(U), c = dx(o), at = (h) => c.clone().addScaledVector(N, px(h)), an = Array.from({ length: 12 }, (_, i) => [Math.cos(i / 6 * Math.PI), Math.sin(i / 6 * Math.PI)]); cor(OUROP(0.5)); volume('ombreiras', 'medalhao', [[-8, 0.98], [1, 0.98], [2, 0.9]].map(([h, k]) => [at(h), px(r * k), px(r * k), w]), U, W, { perfil: an }); cor(OUROP(0.56)); moldura('ombreiras', 'medalhao', an.map(([x, y]) => [[1, -3], [1.01, 3], [0.93, 5.4], [0.8, 4.4], [0.78, 0]].map(([k, h]) => at(h).addScaledVector(U, px(r * k * x)).addScaledVector(W, px(r * k * y)))), w); leao('ombreiras', at(2), U, W, N, [r * 0.6, r * 0.62, 7], w); for (const g of [0.4, 1.2, 1.94, 2.74, 3.54, 4.34, 5.08, 5.88]) mecha('ombreiras', 'juba', [0.5, 0.64, 0.76].map((k) => at(3).addScaledVector(U, px(Math.cos(g) * r * k)).addScaledVector(W, px(Math.sin(g) * r * k))), [1.6, 2, 0.3], N, w, { grosso: 0.6 }); };
  medalha([93, 498, 200], V(0.42, 0.06, 1), 27, 'Shoulder:.4 Spine2:.6'); medalha([92, 500, 398], V(0.3, 0.04, -1), 26, 'Shoulder:.4 Spine2:.6');

  // asas do ombro esquerdo, uma na frente e outra atrás, saindo dos medalhões: seis penas largas em leque e a fileira curta que cobre a raiz delas
  for (const lado of [1, -1]) { const w = 'LeftArm:.5 LeftShoulder:.5', N = V(0.68, 0.12, 0.72 * lado).normalize(), nz = ([d, y, p]) => [d, y, lado > 0 ? p : 404 - (p - 214) * 0.62], pena = (a, m, b, r, t) => { cor(OUROP(t)); mecha('ombreiras', 'asa', [a, m, [lerp(m[0], b[0], 0.55), lerp(m[1], b[1], 0.45), lerp(m[2], b[2], 0.55)], b].map(nz), [r * 0.7, r, r * 0.86, 0.5], N, w, { par: false, grosso: 0.3 }); };
    for (const [a, m, b, r, t] of [[[120, 482, 216], [136, 482, 226], [154, 480, 246], 8, 0.46], [[122, 474, 217], [144, 470, 230], [170, 463, 256], 9.4, 0.55], [[122, 464, 219], [152, 456, 235], [186, 443, 268], 11, 0.47], [[120, 454, 222], [154, 441, 240], [194, 416, 282], 12.4, 0.57], [[118, 444, 225], [152, 425, 243], [197, 390, 290], 13, 0.49], [[116, 434, 228], [146, 410, 246], [182, 364, 296], 13, 0.6]]) pena(a, m, b, r, t);
    for (const [a, m, b, r, t] of [[[112, 482, 211], [120, 478, 216], [136, 474, 226], 6.4, 0.6], [[112, 470, 211], [124, 464, 218], [144, 456, 232], 8, 0.52], [[112, 456, 212], [126, 448, 221], [150, 436, 237], 9, 0.62], [[111, 442, 215], [126, 433, 225], [152, 414, 243], 9.4, 0.54]]) pena(a, m, b, r, t);
    cor(OUROP(0.62)); mecha('ombreiras', 'asa', [[104, 490, 208], [109, 468, 209], [112, 446, 213], [118, 424, 222]].map(nz), [3, 7, 7, 0.6], N, w, { par: false, grosso: 0.6 }); }

  // leão do ombro direito: cabeça inteira, de boca aberta, virada para fora. [u para a frente, y, d]
  { const w = 'RightArm:.5 RightShoulder:.5', em = ([u, y, d]) => dx([-d, y, 312 - u * (d > 160 ? 0.9 : 1)]), R = (l) => l.flatMap(([u, y, d]) => (u ? [em([u, y, d]), em([-u, y, d])] : [em([0, y, d])])), so = { par: false }, op = { par: false, funda: 0.05 };
    cor(OUROP(0.55)); central('ombreiras', 'leao', { a: [0, 384, 150], b: [0, 397, 180], c: [0, 412, 204], d: [0, 430, 220], e: [0, 446, 240], f: [0, 452, 248], g: [0, 464, 249], h: [0, 478, 243], b1: [24, 396, 172], c1: [16, 410, 202], c2: [38, 412, 188], c3: [52, 420, 164], d1: [11, 430, 218], d2: [13, 438, 214], e1: [38, 428, 196], e2: [40, 437, 192], e3: [26, 445, 206], f1: [14, 451, 243], f2: [11, 461, 246], g1: [18, 466, 243], g2: [32, 472, 226], g3: [30, 483, 220], h1: [15, 481, 239], k1: [54, 448, 172], k2: [46, 468, 194], k3: [38, 492, 192], k4: [54, 482, 160], z: [0, 486, 196], z1: [22, 488, 200] },
      ['a b b1 +.06', 'b c c1 b1 +.08', 'b1 c1 c2 +.02', 'b1 c2 c3 -.04', 'c d d1 c1 +.06', 'c1 d1 e1 c2 +.1', 'd e f1 d1 +.14', 'd1 f1 d2 +.02', 'e f f1 +.1', 'd1 d2 e3 e2 e1 -.34', 'c2 e1 c3 -.02', 'e1 e2 k1 c3 -.05', 'd2 f1 g2 e3 +.04', 'e3 g2 k2 e2 +.02', 'e2 k2 k1 -.02', 'f g f2 f1 -.24', 'g h h1 g1 f2 +.06', 'f1 f2 g1 g2 +.08', 'g1 h1 g3 g2 +.02', 'g2 g3 k3 k2 -.1', 'k1 k2 k3 k4 -.04', 'h z z1 h1 -.36', 'h1 z1 g3 -.36', 'z1 k3 g3 -.38'], w, em, op);
    cor([0, 0, 0.17, 0.4]); rocha('ombreiras', 'boca', R([[26, 484, 204], [26, 514, 200], [30, 486, 178], [30, 520, 176]]), w, so); cor([0, 0, 0.8, 0.4]); rocha('ombreiras', 'lingua', R([[13, 506, 220], [15, 508, 196], [10, 513, 222], [12, 516, 198], [0, 503, 216]]), w, so);
    cor(OUROP(0.5)); central('ombreiras', 'queixo', { a: [0, 511, 231], a1: [17, 510, 226], b1: [27, 505, 198], c1: [32, 500, 178], d: [0, 526, 233], d1: [14, 527, 226], e: [0, 549, 222], e1: [10, 541, 218], f1: [26, 526, 194], g1: [32, 524, 172], h: [0, 540, 186], z: [0, 514, 200] }, ['a a1 d1 d +.1', 'a1 b1 f1 d1 +.02', 'b1 c1 g1 f1 -.06', 'd d1 e1 e -.02', 'd1 f1 e1 -.1', 'e e1 f1 h -.16', 'h f1 g1 -.2', 'a a1 b1 z -.3', "z b1 c1 c1' b1' -.3"], w, em, op);
    cor([0, 0, 0.86, 0.8]); for (const [u, y0, y1, d, r] of [[18, 479, 501, 237, 5], [16, 513, 496, 223, 4.4], [6, 480, 487, 242, 2.6], [6, 511, 505, 228, 2.4]]) for (const s of [1, -1]) rocha('ombreiras', 'presa', [[-1, -0.7], [1, -0.7], [0, 1]].map(([a, b]) => em([s * u + a * r, y0, d + b * r])).concat([em([s * (u - 1), y1, d + 1])]), w, so);
    cor([0, 0, 0.84, 0.8]); for (const s of [1, -1]) rocha('ombreiras', 'olho', [[16, 440, 214], [32, 437, 202], [33, 440, 200], [24, 445, 209], [25, 440, 203]].map(([u, y, d]) => em([s * u, y, d])), w, so);
    // sobrancelhas, focinho em dois gomos e o nariz: é o que faz a cara ser de leão
    for (const s of [1, -1]) { cor(OUROP(0.6)); mecha('ombreiras', 'cara', [[9, 436, 221], [22, 428, 214], [40, 424, 197], [50, 432, 180]].map(([u, y, d]) => em([s * u, y, d])), [4, 6.4, 6, 0.8], V(-0.8, 0.5, 0), w, { par: false, grosso: 0.8 }); cor(OUROP(0.55)); rocha('ombreiras', 'cara', [[3, 462, 251], [5, 456, 247], [18, 458, 243], [26, 467, 232], [22, 480, 230], [10, 484, 238], [2, 478, 246], [12, 466, 249], [16, 474, 243]].map(([u, y, d]) => em([s * u, y, d])), w, so); }
    cor(OUROP(0.24)); rocha('ombreiras', 'cara', [[-11, 447, 249], [11, 447, 249], [0, 445, 252], [0, 459, 254], [-7, 455, 251], [7, 455, 251], [0, 452, 240]].map(em), w, so);
    for (const s of [1, -1]) { cor(OUROP(0.54)); rocha('ombreiras', 'orelha', [[44, 420, 172], [62, 404, 166], [70, 414, 158], [64, 436, 156], [50, 434, 166], [56, 420, 150]].map(([u, y, d]) => em([s * u, y, d])), w, so); cor(OUROP(0.2)); rocha('ombreiras', 'forro', [[49, 421, 173], [61, 409, 169], [65, 416, 163], [60, 430, 161], [52, 430, 169]].map(([u, y, d]) => em([s * u, y, d])), w, so); }
    // juba: três voltas de mechas, da cara para o ombro
    const juba = (l, r, t, abre) => { for (const s of [1, -1]) { cor(OUROP(t)); mecha('ombreiras', 'juba', l.map(([u, y, d]) => em([s * u, y, d])), r, (i) => { const [u, y] = l[i]; return V(-0.8, (455 - y) / 130 + 0.15, s * u / 80).normalize(); }, w, { par: false, grosso: 0.55 }); if (!l[0][0] && !l[2][0]) break; } };
    for (const [l, t] of [[[[0, 412, 196], [0, 390, 184], [0, 376, 158], [0, 370, 124]], 0.64], [[[18, 410, 188], [22, 388, 172], [26, 378, 146], [28, 380, 112]], 0.52], [[[34, 414, 180], [44, 396, 162], [50, 388, 136], [54, 396, 106]], 0.6], [[[50, 440, 170], [66, 440, 158], [76, 436, 134], [80, 440, 104]], 0.56], [[[50, 452, 176], [66, 462, 164], [78, 468, 140], [84, 474, 108]], 0.48], [[[46, 468, 184], [62, 484, 170], [74, 498, 148], [80, 512, 118]], 0.58], [[[40, 484, 188], [54, 506, 176], [64, 524, 158], [68, 540, 134]], 0.5], [[[34, 500, 188], [44, 520, 180], [48, 536, 168], [48, 552, 150]], 0.6], [[[24, 520, 190], [32, 536, 182], [32, 548, 172], [30, 558, 158]], 0.48]]) juba(l, [8, 12, 11, 1], t);
    for (const [l, t] of [[[[56, 408, 144], [68, 400, 128], [76, 408, 108], [80, 424, 92]], 0.46], [[[62, 422, 152], [78, 424, 136], [86, 438, 114], [88, 456, 92]], 0.54], [[[66, 474, 148], [80, 490, 130], [86, 502, 112], [88, 516, 98]], 0.46], [[[10, 396, 184], [14, 380, 166], [14, 372, 140], [10, 372, 108]], 0.44], [[[30, 398, 172], [38, 384, 152], [42, 380, 126], [44, 388, 100]], 0.45]]) juba(l, [7, 11, 10, 1], t);
    cor(OUROP(0.36)); loft('ombreiras', 'base', [[92, 0.86], [112, 1], [146, 0.92], [168, 0.6]].map(([d, k]) => [Array.from({ length: 10 }, (_, i) => em([Math.cos(i / 5 * Math.PI) * 80 * k, 464 - Math.sin(i / 5 * Math.PI) * (Math.sin(i / 5 * Math.PI) < 0 ? 86 : 78) * k, d])), w]), so); }

  // cinto de couro com frisos, rebites e a fivela de leão
  const CIN = [[0, 702, 186], [46, 700, 190], [86, 686, 208], [104, 678, 240], [106, 676, 272], [102, 676, 306], [80, 678, 334], [40, 680, 346], [0, 680, 348]], faixaC = (h) => CIN.map(([d, y, p]) => [d, y + h, p]);
  cor(COUROP(0.5)); chapa('cinturao', [faixaC(-19), faixaC(0).map(([d, y, p]) => [d * 1.02, y, p + (p < 272 ? -2 : 2)]), faixaC(20)], { meio: true, w: 'Hips:.8 Spine:.2', esp: 0.03, bisel: 0.004, borda: null, oca: true, tag: 'cinto' });
  cor(OURO(0.52)); for (const h of [-20, 21]) fita('cinturao', 'friso', [...faixaC(h), ...faixaC(h).slice(1, -1).reverse().map(([d, y, p]) => [-d, y, p])], 4, 5, 'Hips:.8 Spine:.2', { fecha: true, par: false });
  cor(OURO(0.58)); for (const [d, y, p, n] of [[67, 692, 195, V(0.4, 0, 1)], [92, 683, 219, V(0.9, 0, 0.8)], [107, 677, 256, V(1, 0, 0.1)], [107, 676, 290, V(1, 0, -0.1)], [92, 677, 322, V(0.8, 0, -0.8)], [58, 679, 344, V(0.3, 0, -1)], [20, 680, 350, V(0, 0, -1)]]) cravo('cinturao', [d, y, p], n, 5, 'Hips:.8 Spine:.2');
  { const F = [[0, 654, 178], [30, 668, 176], [46, 682, 178], [45, 712, 178], [38, 736, 178], [0, 762, 176]], P = [...F, ...F.slice(1, -1).reverse().map(([d, y, p]) => [-d, y, p])]; quadro('cinturao', P, 'Hips:.8 Spine:.2', { crista: P.map(([d, y, p]) => [d * 0.7, lerp(706, y, 0.7), p - 3]), larg: 6, esp: 16, alto: 5, fundo: 1, tom: 0.4, tomO: 0.56, campo: OURO, par: false }); leao('cinturao', dx([0, 706, 176]), X, Y, V(0, 0.05, 1).normalize(), [34, 43, 17], 'Hips:.8 Spine:.2', { ouro: OURO, par: false }); }

  // saiote: a aba preta em V, as tiras de couro com ponta de ouro e o pano por baixo
  const DESCE = (n, y0, y1) => (p) => { const k = sm(fy(y0) - p.y, 0, px(y1 - y0)); return new Map([[J.Hips, 1 - k], [J[n], k]].filter(([, x]) => x > 0.001)); }, PF = DESCE('PanoF', 745, 790), PT = DESCE('PanoT', 725, 770);
  { const F = [[36, 728, 184], [38, 779, 176], [0, 804, 170]], P = [...F, ...F.slice(0, -1).reverse().map(([d, y, p]) => [-d, y, p])]; quadro('saiote', P, PF, { crista: [[20, 742, 178], [16, 772, 171], [0, 784, 166], [-16, 772, 171], [-20, 742, 178]], larg: 5.5, esp: 9, alto: 2.6, fundo: 1.6, tom: 0.5, campo: () => [0.93, 0, 0.56, 0.8], par: false }); cor(OURO(0.6)); cravo('saiote', [23, 772, 171], Z, 3.4, PF); }
  /** Tira de couro: do cinto à ponta. */
  const tira = (d0, y0, p0, d1, y1, p1, r, w, n, par, t) => {
    const a = V(px(d0), fy(y0), pz(p0)), b = V(px(d1), fy(y1), pz(p1)), N = n.clone().normalize(), at = (k) => a.clone().lerp(b, k), u = b.clone().sub(a).normalize().cross(N).normalize(), sec = (q, r1, e) => [[-1, -0.5], [-1, 0.5], [-0.8, 1], [0.8, 1], [1, 0.5], [1, -0.5]].map(([x, z]) => q.clone().addScaledVector(u, px(x * r1)).addScaledVector(N, px(z * e))), C = y1 - y0;
    cor(COUROP(t)); loft('saiote', 'tira', [0, 0.25, 0.5, 0.75, 1].map((k) => [sec(at(k), r * (0.92 + 0.08 * k), 3), w]), { par }); cor(OURO(0.44)); for (const s of [1, -1]) loft('saiote', 'friso', [0, 0.25, 0.5, 0.75, 1].map((k) => [[[-1, -0.9], [-1, 1.5], [1, 1.5], [1, -0.9]].map(([x, z]) => at(k).addScaledVector(u, px(s * r * (0.92 + 0.08 * k) + x * 1.1)).addScaledVector(N, px(z * 3))), w]), { par });
    const dn = b.clone().sub(a).normalize(), e = (x, y, z) => b.clone().addScaledVector(u, px(x)).addScaledVector(dn, px(y)).addScaledVector(N, px(z)); cor(OURO(0.56)); const pt = { a: e(-r - 3, -9, 1), b: e(-r - 1, 4, 1), c: e(0, 24, 1), d: e(r + 1, 4, 1), f: e(r + 3, -9, 1), g: e(0, 3, 4.5), h: e(-r * 0.5, -3, 4), i: e(r * 0.5, -3, 4) }; malha('saiote', 'ponta', pt, ['a b h -.04', 'b c g h +.1', 'c d i g -.06', 'd f i +.06'], w, { par, frente: N.toArray(), funda: 0.018 });
    cor(OURO(0.62)); for (const k of C > 170 ? [0.24, 0.5, 0.74, 0.93] : C > 100 ? [0.28, 0.62, 0.92] : [0.4, 0.88]) cravo('saiote', at(k).addScaledVector(N, px(3)), N, 3, w, { par });
  };
  tira(0, 786, 174, 0, 955, 168, 11.5, PF, V(0, 0.04, 1), false, 0.5); tira(26, 772, 180, 30, 926, 175, 11, PF, V(0.18, 0.04, 1), true, 0.46); tira(50, 752, 190, 58, 892, 186, 10.5, PF, V(0.36, 0.04, 1), true, 0.52);
  tira(0, 716, 350, 0, 900, 358, 13, PT, V(0, 0, -1), false, 0.48); tira(32, 714, 348, 36, 888, 356, 12, PT, V(0.2, 0, -1), true, 0.52); tira(62, 712, 340, 72, 868, 350, 12, PT, V(0.5, 0, -1), true, 0.46);
  const PL = (p) => { const k = sm(fy(760) - p.y, 0, 0.12); return new Map([[J.Hips, 1 - k], [J.PanoF, k * 0.55], [p.x < CX ? J.RightUpLeg : J.LeftUpLeg, k * 0.45]].filter(([, x]) => x > 0.001)); };
  cor(PANOC(0.5)); chapa('saiote', [[[48, 740, 200], [66, 742, 202], [92, 742, 214]], [[54, 800, 196], [74, 802, 198], [100, 804, 210]], [[60, 860, 194], [80, 868, 195], [106, 874, 206]]], { w: PL, esp: 0.016, bisel: 0.003, borda: null, oca: true, tag: 'pano' }); cor(OURO(0.44)); for (const l of [[[60, 858], [80, 866], [104, 872]], [[66, 846], [72, 836], [80, 850], [88, 840], [96, 854]]]) risca('saiote', l, 1.6, PL, { serve: (t) => t.tag === 'pano' });

  // tassetas: duas chapas de cada lado, presas ao osso que sobe com a coxa
  const TS = (p) => { const s = p.x < CX ? 'Right' : 'Left', k = sm(fy(712) - p.y, 0, 0.1); return new Map([[J.Hips, 1 - k], [J[s + 'Tasseta'], k]].filter(([, x]) => x > 0.001)); };
  quadro('placas', [[94, 792, 208], [104, 856, 216], [132, 882, 246], [152, 902, 284], [142, 868, 332], [138, 800, 338], [146, 784, 284], [126, 786, 236]], TS, { crista: [[116, 806, 222], [120, 846, 226], [140, 862, 252], [158, 872, 284], [152, 846, 318], [150, 808, 322], [156, 806, 284], [136, 806, 244]], larg: 7.5, esp: 10, alto: 3, fundo: 2.4, tom: 0.44, miolo: [50, 0, 272] });
  quadro('placas', [[60, 730, 188], [80, 766, 192], [96, 802, 200], [130, 820, 232], [154, 826, 284], [142, 812, 334], [132, 762, 336], [112, 712, 328], [114, 702, 284], [108, 702, 240], [90, 710, 208]], TS, { crista: [[86, 740, 198], [96, 768, 202], [110, 788, 212], [136, 798, 238], [156, 796, 282], [146, 786, 318], [138, 756, 320], [124, 726, 312], [126, 720, 282], [120, 720, 246], [104, 728, 218]], larg: 8, esp: 12, alto: 3.4, fundo: 3, tom: 0.5, miolo: [40, 0, 272] });
  cor(OURO(0.56)); for (const [d, y, p, n] of [[108, 782, 206, V(0.6, 0, 1)], [118, 842, 222, V(0.6, 0, 1)], [150, 790, 322, V(1, 0, -0.5)], [152, 846, 320, V(1, 0, -0.5)]]) cravo('placas', pousa(V(px(d), fy(y), pz(p)), n.clone().normalize(), (t) => t.peca === 'placas' || t.peca === 'placasE') || [d, y, p], n, 4.4, TS);
  cor(OURO(0.52)); { const e = (d, y) => pousa(V(px(d), fy(y), 0), Z, (t) => /placas/.test(t.peca)).add(V(0, 0, px(1.5))); mecha('placas', 'friso', [e(84, 764), e(90, 750), e(87, 738)], [2.6, 4, 2.6], V(0.4, 0, 1), TS, { grosso: 0.7 }); mecha('placas', 'friso', [e(78, 742), e(87, 737), e(99, 743)], [0.4, 4, 0.4], V(0.4, 0, 1), TS, { grosso: 0.7 }); }

  // joelheiras: escudo de ouro com a cara do leão
  const JOE = 'UpLeg:.42 Leg:.58', KN = V(0.36, -0.12, 1).normalize(), KU = Y.clone().cross(KN).normalize(), KV = KN.clone().cross(KU);
  quadro('joelheiras', [[100, 918, 225], [142, 950, 254], [150, 984, 274], [147, 1014, 278], [112, 1050, 246], [62, 1014, 247], [53, 968, 239]], JOE, { crista: [[102, 944, 219], [130, 962, 238], [136, 984, 250], [134, 1004, 254], [111, 1028, 236], [74, 1004, 235], [68, 974, 226]], larg: 7, esp: 20, alto: 5, fundo: 1, tom: 0.36, tomO: 0.55, ouro: OUROP, campo: OUROP, miolo: [98, 0, 300] });
  leao('joelheiras', dx([103, 985, 234]), KU, KV, KN, [29, 37, 20], JOE);

  // ---------- capa: grade larga com dobras, barra bordada e o fundo que escurece ----------
  const fileiras = [508, 548, 590, 640, 700, 765, 830, 895, 955, 1010, 1056, 1070, 1090, 1097], larguraC = (y) => 122 + (y - 520) * 0.165, fundoC = (y) => 402 - 22 * (1 - sm(y, 508, 580)) + 98 * (Math.max(0, y - 508) / 580) ** 1.3, frenteC = () => 372;
  const COLS = [-1, -0.965, -0.875, -0.845, -0.7, -0.55, -0.36, -0.2, 0, 0.15, 0.32, 0.52, 0.67, 0.845, 0.875, 0.965, 1], dobra = [0, 0, 0, 0, -0.9, 0.9, -1.2, 0.5, 1, 0.2, -1.1, 1, -0.8, 0, 0, 0, 0];
  const capaP = (y, i) => { const u = COLS[i], a = Math.abs(u), W = larguraC(y), k = sm(y, 520, 900); return [W * Math.sin(u * 1.32) / Math.sin(1.32), y + (y > 1040 ? (a > 0.8 ? 26 * (a - 0.8) / 0.2 : 0) + 16 * Math.cos(u * Math.PI) * 0.5 : 0), lerp(fundoC(y), frenteC(y), 1 - Math.cos(u * 1.3)) / 1 + dobra[i] * lerp(3, 13, k)]; };
  const pesoCapa = (p) => { const y = CHAO - p.y * ESC, d = (p.x - CX) * ESC, j = CAPA.findIndex(([Y1]) => y < Y1), w = new Map(), soma = (n, x) => x > 0.001 && w.set(J[n], (w.get(J[n]) || 0) + x), lado = d < 0 ? 'Right' : 'Left', h = Math.min(1, Math.abs(d) / (lerp(96, 152, sm(y, 540, 960)) * 1)), osso = (i, x) => { if (i < 1) return soma('Spine2', x); soma('MeioCapa' + i, x * (1 - h)); soma(lado + 'Capa' + i, x * h); };
    if (j === 0) soma('Spine2', 1); else { const i = j < 0 ? 4 : j, y0 = CAPA[i - 1][0], y1 = i < 4 ? CAPA[i][0] : 1100, k = T.MathUtils.clamp((y - y0) / (y1 - y0), 0, 1) - 0.5; if (k < 0) { osso(i - 1, -k); osso(i, 1 + k); } else { osso(i, 1 - k); osso(Math.min(4, i + 1), k); } } return w; };
  { const n = COLS.length, R = fileiras.length, ehOuro = (i, k) => (k === 0 || k === n - 2 || k === 2 || k === n - 4 || i === R - 2 || i === R - 4) && !(k < 1 && 0), barra = (i, k) => k < 3 || k > n - 5 || i > R - 5, G = fileiras.map((y) => COLS.map((_, i) => capaP(y, i)));
    const em = (q, h = 0) => { const v = dx(q); if (h) { const a = q[0] / 150; v.addScaledVector(V(Math.sin(a * 1.1), 0, -Math.cos(a * 1.1)), px(h)); } return v; };
    // o preto sobe em pontas pelos lados e o rubro desce numa ponta no meio e volta em duas línguas junto à barra
    const ALTO = [1200, 1200, 1200, 850, 768, 728, 772, 836, 890, 838, 764, 736, 776, 850, 1200, 1200, 1200], LINGUA = [0, 0, 0, 0.6, 0.35, 0, 1, 0, 0, 0, 1, 0, 0.35, 0.6, 0, 0, 0], preto = (d, y) => { const u = Math.asin(T.MathUtils.clamp(d / larguraC(y) * Math.sin(1.32), -1, 1)) / 1.32, k = COLS.reduce((m, c, i) => (Math.abs(c - u) < Math.abs(COLS[m] - u) ? i : m), 0); return Math.max(0.12 * sm(y, 520, 700) * (1 - Math.abs(u)), sm(y, ALTO[k] - 40, ALTO[k] + 60) * (1 - LINGUA[k] * sm(y, 965, 1050))); };
    estado.corta = null; const novos = [], vt = (q, h, m) => { const p = em(q, h); p.x += CX; return { p, w: pesoCapa(p), mix: m }; }, poe = (a, b, c, uv) => novos.push([{ ...a, uv: uv[0] }, { ...b, uv: uv[1] }, { ...c, uv: uv[2] }]), quad = (a, b, c, d) => { poe(a, b, c, [[0, 0], [1, 0], [1, 1]]); poe(a, c, d, [[0, 0], [1, 1], [0, 1]]); };
    for (let i = 0; i < R - 1; i++) for (let k = 0; k < n - 1; k++) { const o = ehOuro(i, k), b = barra(i, k), claro = 0.5 + 0.09 * (dobra[k + 1] - dobra[k]) * -0.5 + ((i * 3 + k * 5) % 4 - 1.5) * 0.018, m = (q) => (o ? OURO(0.52 + (k % 2) * 0.04) : PANO(b ? 0.46 : claro, b ? 0 : preto(q[0], q[1]))), h = o ? 2.4 : b ? 1 : 0, q = [G[i][k], G[i][k + 1], G[i + 1][k + 1], G[i + 1][k]]; quad(...q.map((x) => vt(x, h, m(x)))); const f = (x) => PANO(0.3, preto(x[0], x[1]) * 0.6), l = [G[i][k], G[i + 1][k], G[i + 1][k + 1], G[i][k + 1]]; quad(...l.map((x) => vt(x, -2.4, f(x)))); }
    const orla = []; for (let k = 0; k < n; k++) orla.push([0, k]); for (let i = 1; i < R; i++) orla.push([i, n - 1]); for (let k = n - 2; k >= 0; k--) orla.push([R - 1, k]); for (let i = R - 2; i > 0; i--) orla.push([i, 0]); orla.forEach(([i, k], j) => { const [a, b] = orla[(j + 1) % orla.length], A = G[i][k], B = G[a][b], m = OURO(0.6); quad(vt(B, 2.4, m), vt(A, 2.4, m), vt(A, -2.4, m), vt(B, -2.4, m)); });
    const frenteQ = novos[0], nn = frenteQ[1].p.clone().sub(frenteQ[0].p).cross(frenteQ[2].p.clone().sub(frenteQ[0].p)), vira = nn.z > 0; for (const t of novos) if (vira) t.reverse(); novos.forEach((t) => t.forEach((v) => { v.s = v.p; v.p = daFolha(v.p, v.w); })); const vol = 90001; for (const t of novos) Object.assign(t, { vol, osso: J.MeioCapa1, peca: 'capa', tag: 'capa', zona: 'principal' }); tris.push(...novos);
    // bordado: ziguezague com losangos na barra dos lados e de baixo, e o quadrado grego dos cantos
    estado.corta = facetas(0.05); const fio = (l, r = 1.7) => { cor(OURO(0.56)); fita('capa', 'bordado', l.map((q) => em(q, 2.4)), r, 1.2, pesoCapa, { par: false, n: V(0, 0, -1) }); }, lado = (y, k) => { const a = capaP(y, 2), b = capaP(y, 1); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)]; };
    for (const s of [1, -1]) { const e = (q) => [s > 0 ? -q[0] : q[0], q[1], q[2]]; for (let y = 530; y < 1030; y += 62) fio([0, 1, 2, 3, 4].map((i) => e(lado(y + i * 14, i % 2 ? 0.86 : 0.14)))); }
    const base = (u, k) => { const y0 = lerp(1056, 1070, 1), y1 = 1090, i = COLS.findIndex((x) => x >= u), t = (u - COLS[i - 1]) / (COLS[i] - COLS[i - 1]), a = capaP(y0, i - 1), b = capaP(y0, i), c = capaP(y1, i - 1), d = capaP(y1, i); return [0, 1, 2].map((j) => lerp(lerp(a[j], b[j], t), lerp(c[j], d[j], t), k)); };
    // fios soltos de ouro nas pregas e o quadrado grego dos cantos
    const naCapa = (u, y) => { const i = Math.max(1, COLS.findIndex((x) => x >= u)), t = (u - COLS[i - 1]) / (COLS[i] - COLS[i - 1]), a = capaP(y, i - 1), b = capaP(y, i); return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; };
    for (const [u0, y0, u1, y1] of [[-0.31, 672, -0.02, 890], [0.31, 676, 0.24, 742], [0.26, 862, 0.24, 1006], [-0.25, 918, -0.2, 992]]) { const l = []; for (let i = 0; i < 7; i++) l.push(naCapa(lerp(u0, u1, i / 6), lerp(y0, y1, i / 6))); fio(l, 1.3); }
    for (const e of [1, -1]) fio([[0.7, 1052], [0.7, 1018], [0.845, 1018], [0.845, 1046], [0.755, 1046], [0.755, 1030], [0.8, 1030]].map(([u, y]) => naCapa(e * u, y)), 2);
    for (let u = -0.8; u < 0.79; u += 0.16) fio([0, 1, 2, 3, 4].map((i) => base(Math.min(0.83, u + i * 0.034), i % 2 ? 0.84 : 0.16)), 1.6); }
  // manto drapeado em V sobre as costas, com a barra bordada, e as duas pontas que passam pelos ombros
  estado.corta = facetas(0.07); // pregas em U: cada par de linhas é uma dobra, com a crista para fora
  const PREGA = [[448, 430, 356, 334, 0], [462, 436, 370, 344, 9], [476, 444, 372, 348, -3], [492, 454, 386, 356, 9], [506, 463, 386, 360, -3], [524, 474, 399, 368, 9], [540, 483, 398, 370, -2], [558, 491, 409, 376, 3]], MANTO = PREGA.map(([yc, ys, pc, ps, h]) => [0, 26, 52, 76, 98].map((d) => { const u = d / 98; return [d, lerp(yc, ys, u ** 1.5), lerp(pc, ps, u ** 1.8) + h * (1 - u * u * 0.6)]; }));
  estado.corta = facetas(0.2, V(0, 0.9, -0.45).normalize()); cor(PANO(0.48)); chapa('capa', MANTO, { tag: 'manto', meio: true, w: 'Spine2', esp: 0.02, bisel: 0.004, borda: null, oca: true, forro: PANO(0.26) }); estado.corta = facetas(0.07);
  const V0 = [[0, 556, 412], [26, 548, 410], [52, 530, 403], [76, 509, 393], [98, 489, 379]], V1 = [[0, 590, 417], [26, 573, 415], [52, 553, 409], [76, 530, 399], [98, 508, 385]], naV = (d, k) => { const i = Math.min(3, V0.findIndex((q, j) => j === 4 || Math.abs(d) <= V0[j + 1][0])), t = (Math.abs(d) - V0[i][0]) / (V0[i + 1][0] - V0[i][0]), a = [0, 1, 2].map((j) => lerp(lerp(V0[i][j], V0[i + 1][j], t), lerp(V1[i][j], V1[i + 1][j], t), k)); return [d, a[1], a[2] + 2]; };
  cor(PANO(0.44)); chapa('capa', [V0, V1], { tag: 'manto', meio: true, w: 'Spine2', esp: 0.018, bisel: 0.003, borda: null, oca: true }); cor(OURO(0.54)); for (const l of [V0, V1]) fita('capa', 'friso', [...l.slice(1).reverse().map(([d, y, p]) => [-d, y, p + 2]), ...l.map(([d, y, p]) => [d, y, p + 2])], 2.8, 3, 'Spine2', { par: false });
  cor(OURO(0.56)); fita('capa', 'bordado', [[2, 0.94], [8, 0.3], [16, 0.72], [26, 0.26], [36, 0.76], [46, 0.26], [56, 0.74], [66, 0.26], [76, 0.72], [88, 0.3]].map(([d, k]) => naV(d, k)), 1.7, 1.4, 'Spine2');
  cor(PANO(0.46)); loft('capa', 'manto', [[[62, 482, 216], [80, 486, 220], [78, 488, 236], [64, 484, 232]], [[60, 450, 226], [80, 446, 232], [80, 448, 250], [62, 452, 246]], [[58, 424, 256], [80, 410, 266], [82, 414, 290], [60, 426, 280]], [[56, 422, 310], [80, 412, 318], [84, 424, 338], [56, 430, 336]]].map((l) => [comP(l, 'Spine2'), 'Spine2'])); cor(OURO(0.58)); cravo('capa', [70, 468, 217], V(0.1, 0.2, 1), 4, 'Spine2');
  // borlas
  cor(OURO(0.5)); loft('capa', 'cordao', [[528, 406], [580, 414], [622, 420]].map(([y, p]) => [OITO(0.5).map(([a, b]) => dx([84 + a * 2.6, y, p + b * 2.6])), pesoCapa])); cor(OURO(0.56)); loft('capa', 'borla', [[616, 4, 419], [622, 8, 420], [630, 5.5, 421], [636, 6, 422], [654, 10, 424], [670, 2, 426]].map(([y, r, p]) => [OITO(0.5).map(([a, b]) => dx([84 + a * r, y, p + b * r])), pesoCapa]));
  const equipamento = [...penacho, ...tris.splice(antes)]; estado.folha = null; estado.corta = facetas(0.1);

  // ---------- pés: desenhados na pose T, apontados para a frente (u para fora, v para a ponta, h do chão), em pixels ----------
  const Fo = onde('Foot'); Fo.x -= CX; const pe = (u, h, v) => V(Fo.x + px(u), px(h), Fo.z + px(v));
  const fatia = (v, a, h0, h1, w, { q = 0.6, t = 0.7, sobe = 0, u = 0 } = {}) => [[[-1, 0], [-1, q], [-t, 1], [t, 1], [1, q], [1, 0]].map(([x, y]) => pe(u + x * a, h0 + y * (h1 - h0), v + y * sobe)), w];
  breu(); loft('pe', 'miolo', [fatia(-30, 24, 6, 66, 'Foot'), fatia(-8, 28, 4, 84, 'Foot'), fatia(24, 28, 4, 70, 'Foot'), fatia(50, 28, 4, 50, 'Foot:.8 ToeBase:.2')]); loft('pe', 'miolo', [[92, 30, 'Leg:.8 Foot:.2'], [74, 32, 'Foot:.7 Leg:.3'], [50, 31, 'Foot']].map(([h, r, w]) => [OITO(0.5).map(([a, b]) => pe(a * r, h, b * r * 1.05)), w]));
  cor(PLACA(0.24)); loft('pe', 'sola', [fatia(-48, 24, 0, 13, 'Foot', { q: 0.8, t: 0.92 }), fatia(-42, 31, 0, 15, 'Foot', { q: 0.8, t: 0.92 }), fatia(8, 33, 0, 14, 'Foot', { q: 0.8, t: 0.92 }), fatia(44, 37, 0, 13, 'Foot:.5 ToeBase:.5', { q: 0.8, t: 0.92 }), fatia(88, 35, 0, 12, 'ToeBase', { q: 0.8, t: 0.92 }), fatia(120, 19, 0, 10, 'ToeBase', { q: 0.8, t: 0.92 })]);
  cor(PLACA(0.42)); loft('pe', 'calcanhar', [fatia(-46, 21, 12, 56, 'Foot', { t: 0.75 }), fatia(-40, 28, 12, 78, 'Foot', { t: 0.75 }), fatia(-22, 31, 12, 74, 'Foot', { t: 0.8 }), fatia(-6, 31, 12, 46, 'Foot', { t: 0.8 })]);
  cor(COURO(0.42)); loft('pe', 'couro', [fatia(-14, 30, 12, 70, 'Foot', { t: 0.75 }), fatia(12, 32, 12, 72, 'Foot', { t: 0.7 }), fatia(30, 33, 12, 62, 'Foot:.85 ToeBase:.15', { t: 0.66 })]);
  cor(PLACA(0.5)); loft('pe', 'bico', [fatia(28, 32, 11, 52, 'Foot:.6 ToeBase:.4'), fatia(32, 36.5, 11, 62, 'Foot:.6 ToeBase:.4', { t: 0.5 }), fatia(56, 36, 11, 52, 'Foot:.3 ToeBase:.7', { t: 0.5 }), fatia(60, 32, 11, 46, 'Foot:.3 ToeBase:.7', { t: 0.5 })]);
  cor(PLACA(0.54)); loft('pe', 'bico', [fatia(54, 33, 11, 46, 'ToeBase', { t: 0.5 }), fatia(58, 36.5, 11, 54, 'ToeBase', { t: 0.42 }), fatia(94, 31, 11, 38, 'ToeBase', { t: 0.4 }), fatia(120, 17, 10, 20, 'ToeBase', { t: 0.5 }), fatia(126, 9, 9, 14, 'ToeBase', { t: 0.6 })]);
  // chapa do peito do pé, com friso
  { const P = [[-30, 58, 2], [-22, 92, 14], [22, 92, 14], [30, 58, 2], [30, 44, 34], [0, 50, 56], [-30, 44, 34]].map(([u, h, v]) => pe(u, h, v)), c = pe(0, 86, 30), n = P.length; cor(PLACA(0.5)); rocha('pe', 'peito', [...P, c, pe(0, 60, 0), pe(-24, 40, 8), pe(24, 40, 8), pe(0, 78, 44)], 'Foot'); cor(OURO(0.55)); fita('pe', 'friso', [P[0], P[6], P[5], P[4], P[3]].map((q) => q.clone().add(V(0, px(4), px(1)))), 4.6, 4.4, 'Foot', { n: V(0, 0.75, 0.66) }); void n; }

  // ---------- mãos: manoplas pretas fechadas em volta da haste; `abre` leva cada ponto para a mão aberta da pose T ----------
  const fechada = matrizesPunho({ J, onde, MAO, CX, troca }), maos = criarPose(fechada), H = onde('Hand'); H.x -= CX; estado.folha = maos.abre;
  const m3 = (a, b, c) => V(H.x + px(a), H.y + px(b), H.z + px(c)), aro = (a, l, w = 'Hand', k = 1) => [l.map(([c, b]) => m3(a, b * k, c * k)), w];
  cor(PLACA(0.34)); const palma = [[27, 12], [24, 22], [-22, 22], [-28, 12], [-27, -8], [-18, -15], [18, -15], [27, -8]]; loft('mao', 'mao', [aro(0, palma, 'Hand:.8 ForeArm:.2', 0.82), aro(6, palma), aro(42, palma), aro(52, palma, 'Hand', 0.88)]);
  cor(PLACA(0.5)); const chapaM = [[-24, 10], [-28, 20], [-29, 46], [-22, 54], [26, 48], [31, 40], [28, 8], [20, 3]]; loft('mao', 'mao', [[16, 1], [28, 1], [32, 0.84]].map(([b, k]) => [chapaM.map(([c, a]) => m3(29 + (a - 29) * k, b, c * k)), 'Hand']));
  MAO.dedos.forEach(([n, k, t], i) => { const c = k * 15.2, no = ([a, b]) => [DEDO[0][0] + (a - DEDO[0][0]) * t, DEDO[0][1] + (b - DEDO[0][1]) * t]; for (let f = 0; f < 3; f++) { const A = no(DEDO[f]), B = no(DEDO[f + 1]), dir = [B[0] - A[0], B[1] - A[1]], q = Math.hypot(...dir), u = [dir[0] / q, dir[1] / q], nf = [-u[1], u[0]], e = [9.4, 8.6, 7.8][f], r = [7.6, 7.3, 6.8][f], at = (s, h, z) => m3(A[0] + u[0] * s + nf[0] * h, A[1] + u[1] * s + nf[1] * h, c + z), sec = (s, g) => [[-0.55, -1], [0.3, -1], [1, -0.55], [1, 0.55], [0.3, 1], [-0.55, 1]].map(([h, z]) => at(s, h * e * g, z * r * g)); cor(PLACA([0.42, 0.5, 0.44][f] + (i % 2) * 0.03)); loft('mao', 'dedo', [[sec(f ? -4 : -7, 0.72), `Hand${n}${f + 1}`], [sec(f ? -1.5 : -3, 1), `Hand${n}${f + 1}`], [sec(q - 3, 1), `Hand${n}${f + 1}`], [sec(q + (f === 2 ? 3 : 1), 0.74), `Hand${n}${f + 1}`]]); } });
  { const P = MAO.polegar.map((q) => q.map((v) => v * ESC)); for (let f = 0; f < 3; f++) { const a = m3(...P[f]), b = m3(...P[f + 1]), d = b.clone().sub(a), q = d.length(); d.normalize(); const U = Z.clone().addScaledVector(d, -d.z).normalize(), W = d.clone().cross(U), r = [10, 9, 8][f], sec = (s, g) => OITO(0.5).map(([x, y]) => a.clone().addScaledVector(d, s).addScaledVector(U, px(x * r * g)).addScaledVector(W, px(y * r * g))); const w = f ? `HandThumb${f + 1}` : 'Hand:.3 HandThumb1:.7'; cor(PLACA(0.44 + f * 0.03)); loft('mao', 'polegar', [[sec(-px(3), 0.75), w], [sec(0, 1), w], [sec(q - px(2), 1), w], [sec(q + px(2), 0.72), w]]); } }
  // aba do braçal sobre as costas da mão direita
  { const e = (a, b, c) => [a, b, c], A = [[-14, 26, 25], [-14, 26, -25], [30, 33, -30], [44, 34, 0], [30, 33, 30]].map((q) => m3(...e(...q))).map((q) => V(-q.x, q.y, q.z)), B = A.map((q) => q.clone().add(V(0, px(9), 0))), c = B.reduce((s, q) => s.add(q), V()).divideScalar(5); cor(PLACA(0.5)); loft('maoD', 'aba', [[A, 'RightHand'], [B.map((q) => q.clone().lerp(c, 0.12)), 'RightHand'], [B.map((q) => q.clone().lerp(c, 0.5).add(V(0, px(4), 0))), 'RightHand']], unico); cor(OURO(0.55)); fita('maoD', 'friso', [B[0], B[4], B[3], B[2], B[1]], 4.4, 4, 'RightHand', { n: Y, par: false }); }
  estado.folha = null;

  // ---------- lança, na pose T: atravessada no punho esquerdo, com a ponta para a frente. (a para o lado, h de grossura, s ao longo da haste, em px a partir da mão) ----------
  const antesL = tris.length, HL = H.clone().add(PEGA), hz = (a, h, s) => HL.clone().add(V(px(a), px(h), px(s))), LW = 'Lanca', so = { par: false }, roda = (s, r, n = 8, g = 0) => [Array.from({ length: n }, (_, i) => { const t = (i + g) / n * Math.PI * 2; return hz(Math.cos(t) * r, Math.sin(t) * r, s); }), LW];
  { // cabo de couro trançado: cada volta torce um pouco e muda de tom
    estado.corta = (l) => l.map((t, i) => t.map((v) => ({ ...v, mix: COURO(0.36 + 0.16 * (((i / 16) | 0) % 2 ? (i % 4 < 2 ? 1 : 0) : i % 4 < 2 ? 0 : 1) + 0.03 * ((i * 7) % 3)) }))); cor(COURO()); loft('lanca', 'cabo', Array.from({ length: 15 }, (_, i) => roda(-140 + i * 283 / 14, i % 2 ? 14.6 : 13.6, 8, i * 0.5)), so); estado.corta = facetas(0.1);
    cor([0, 0, 0.3, 0]); loft('lanca', 'haste', [roda(-542, 11), roda(-440, 12), roda(-300, 12.4), roda(-150, 12.6)], so);
    // arabesco: dois fios de ouro que sobem em espiral e soltam volutas
    for (const [g, sen] of [[0, 1], [Math.PI, 1]]) { cor(OURO(0.52)); loft('lanca', 'arabesco', Array.from({ length: 34 }, (_, i) => { const s = -532 + i * 11.4, a = g + sen * (i * 0.36 + 0.7 * Math.sin(i * 0.55)), n = V(Math.cos(a), Math.sin(a), 0), c = hz(n.x * 12, n.y * 12, s), u = V(-n.y, n.x, 0).multiplyScalar(0.7).add(Z.clone().multiplyScalar(-0.5)).normalize(), r = 1.6 + 0.9 * Math.abs(Math.sin(i * 0.9)); return [[[1, 0], [0, 1.6], [-1, 0], [0, -1]].map(([x, y]) => c.clone().addScaledVector(u, px(x * r)).addScaledVector(n, px(y * 1.3))), LW]; }), so); }
    cor(OURO(0.54)); for (const l of [[[-152, 13], [-150, 18], [-144, 19], [-140, 17], [-137, 13]], [[143, 14], [144, 20], [150, 22], [156, 19], [158, 15]], [[-556, 12], [-554, 18], [-546, 19], [-540, 17], [-538, 12]]]) loft('lanca', 'anel', l.map(([s, r]) => roda(s, r)), so);
    // ponteira de quatro bicos
    cor(OURO(0.5)); loft('lanca', 'ponteira', [roda(-552, 13, 4), roda(-572, 20, 4), roda(-592, 18, 4), roda(-645, 0.8, 4)], so); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4, n = V(Math.cos(a), Math.sin(a), 0), u = V(-n.y, n.x, 0), e = (k, x, s) => hz(n.x * k + u.x * x, n.y * k + u.y * x, s); cor(OURO(0.56)); rocha('lanca', 'bico', [e(40, 0, -578), e(8, 9, -578), e(8, -9, -578), e(8, 0, -562), e(8, 0, -596)], LW, so); }
    // guarda: bojo, losango aceso, asas e os ganchos
    cor(OURO(0.5)); loft('lanca', 'guarda', [[156, 15, 13], [176, 18, 14], [200, 17, 12], [224, 24, 13], [240, 16, 10], [256, 9, 8]].map(([s, a, h]) => [[[1, 0], [0.6, 0.8], [-0.6, 0.8], [-1, 0], [-0.6, -0.8], [0.6, -0.8]].map(([x, y]) => hz(x * a, y * h, s)), LW]), so);
    for (const f of [1, -1]) { const los = (s, a, b, h0, h1, m, k = 1) => { cor(m); rocha('lanca', 'losango', [hz(a, f * h0, s), hz(-a, f * h0, s), hz(0, f * h0, s + b), hz(0, f * h0, s - b * k), hz(0, f * h1, s)], LW, so); }; los(222, 21, 40, 9, 17, OURO(0.58)); los(290, 16, 44, 7, 12, OURO(0.56)); los(288, 7, 20, 10, 14, OURO(0.4)); cor(ACESO(1)); rocha('fendas', 'fenda', [hz(9, f * 14, 221), hz(-9, f * 14, 221), hz(0, f * 13, 239), hz(0, f * 13, 203), hz(0, f * 20, 221)], LW, so); }
    for (const x of [1, -1]) { for (const [a0, s0, a1, s1, a2, s2, r, t] of [[14, 222, 44, 236, 86, 270, 8, 0.6], [16, 214, 46, 222, 80, 242, 7.4, 0.5], [17, 207, 42, 210, 66, 220, 6.6, 0.58], [16, 200, 34, 200, 52, 206, 5.6, 0.48]]) { cor(OURO(t)); mecha('lanca', 'asa', [hz(x * a0, 0, s0), hz(x * a1, 0, s1), hz(x * lerp(a1, a2, 0.6), 0, lerp(s1, s2, 0.6)), hz(x * a2, 0, s2)], [r, r * 1.1, r * 0.8, 0.5], Y, LW, { par: false, grosso: 0.7 }); } }
    cor(OURO(0.52)); mecha('lanca', 'gancho', [hz(-14, 0, 194), hz(-34, 0, 192), hz(-44, 0, 166)], [7, 6, 0.5], Y, LW, { par: false, grosso: 0.7 }); mecha('lanca', 'gancho', [hz(14, 0, 194), hz(28, 0, 188), hz(35, 0, 182)], [7, 5.5, 4], Y, LW, { par: false, grosso: 0.8 });
    // corrente e pingente
    const elo = (s0, s1, a, r, w, deita, t) => { cor(OURO(t)); const n = 8; moldura('lanca', 'elo', Array.from({ length: n }, (_, i) => { const g = i / n * Math.PI * 2, c = V(Math.cos(g) * r, 0, Math.sin(g) * (s1 - s0) / 2), o = V(Math.cos(g), 0, Math.sin(g)); return [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([x, y]) => { const q = c.clone().addScaledVector(o, x * 2.2).add(V(0, y * 2.2, 0)); return deita ? hz(a + q.y, q.x, (s0 + s1) / 2 + q.z) : hz(a + q.x, q.y, (s0 + s1) / 2 + q.z); }); }), w, so); };
    elo(168, 188, 33, 6.4, 'Corrente1', false, 0.56); elo(150, 173, 33, 5.4, 'Corrente1', true, 0.48); elo(133, 155, 33, 6.4, 'Corrente1:.4 Corrente2:.6', false, 0.56); elo(116, 138, 33, 5.4, 'Corrente2', true, 0.48); elo(99, 121, 33, 6.4, 'Corrente2:.3 Corrente3:.7', false, 0.54);
    cor(OURO(0.52)); rocha('lanca', 'pingente', [hz(33, 0, 104), hz(46, 0, 92), hz(20, 0, 92), hz(47, 0, 80), hz(19, 0, 80), hz(33, 0, 55), hz(33, 6, 80), hz(33, -6, 80)], 'Corrente3', so); }
  { // lâmina: gume de prata em dois chanfros e o miolo escuro com as runas
    const FIOS = [[0, 595], [13, 560], [25, 512], [33, 470], [38, 440], [29, 432], [27, 410], [30, 385], [45, 352], [34, 362], [31, 340], [34, 318], [48, 285], [36, 264], [24, 230]], DEN = [[0, 530], [5, 512], [12, 480], [17, 450], [19, 436], [18, 424], [18, 402], [20, 380], [23, 366], [22, 354], [22, 336], [23, 318], [26, 290], [20, 264], [13, 230]];
    const faceL = (f) => { const P = {}; FIOS.forEach(([a, s], i) => { P['f' + i] = hz(a, 0, s); P['d' + i] = hz(DEN[i][0], f * 6.4, DEN[i][1]); if (a) P["f'" + i] = hz(-a, 0, s); if (DEN[i][0]) P["d'" + i] = hz(-DEN[i][0], f * 6.4, DEN[i][1]); }); P.m0 = hz(0, f * 9.6, 512); P.m1 = hz(0, f * 9.6, 420); P.m2 = hz(0, f * 9.6, 330); P.m3 = hz(0, f * 9.6, 230); return P; };
    const FA = [], q = (i, l) => (i || l === '' ? l : ''); for (const l of ['', "'"]) for (let i = 0; i < FIOS.length - 1; i++) { const a = `f${q(i, l)}${i}`, b = `f${l}${i + 1}`, c = `d${l}${i + 1}`, d = `d${q(i, l)}${i}`, t = ((l ? -0.1 : 0.12) + [0, 0.04, -0.03][i % 3]).toFixed(2); FA.push(`${a} ${b} ${c} ${d} ${t > 0 ? '+' + t : t}`); }
    for (const f of [1, -1]) { const P = faceL(f); cor(PRATA(0.6)); const usados = Object.fromEntries(Object.entries(P).filter(([n]) => n[0] !== 'm')); malha('lanca', 'gume', usados, FA, LW, { par: false, frente: [0, f, 0], funda: 0.0 + px(6), raiz: false }); }
    cor([0, 0, 0.34, 0]); const orla = [...DEN.map(([a, s]) => [a, s]), ...DEN.slice(1).reverse().map(([a, s]) => [-a, s])]; loft('lanca', 'miolo', [-8.4, -6, 6, 8.4].map((h, i) => [orla.map(([a, s]) => hz(a * (i % 3 ? 1.02 : 0.84), h, i % 3 ? s : lerp(380, s, 0.96))), LW]), so);
    // runas: traços retos, nas duas faces
    const RUNAS = [[[[-6, 470], [3, 482]], [[3, 482], [1, 462]]], [[[-6, 456], [0, 444]], [[8, 460], [0, 444]], [[0, 444], [0, 428]]], [[[-8, 424], [0, 430]], [[0, 430], [8, 424]], [[8, 424], [7, 414]], [[7, 414], [0, 410]], [[0, 410], [-7, 414]], [[-7, 414], [-8, 424]], [[0, 430], [0, 410]]], [[[-7, 402], [7, 384]], [[7, 402], [-7, 384]]], [[[-8, 376], [8, 376]], [[-8, 376], [0, 358]], [[8, 376], [0, 358]], [[0, 358], [-7, 350]], [[0, 358], [7, 350]]], [[[-7, 326], [0, 344]], [[0, 344], [7, 326]], [[-5, 334], [5, 334]]]];
    for (const f of [1, -1]) for (const g of RUNAS) for (const [a, b] of g) { cor(ACESO(1)); const A = hz(f * a[0], f * 9.4, a[1]), B = hz(f * b[0], f * 9.4, b[1]), d = B.clone().sub(A).normalize(), u = Y.clone().cross(d).normalize(); loft('fendas', 'fenda', [A.clone().addScaledVector(d, -px(1.2)), B.clone().addScaledVector(d, px(1.2))].map((p) => [[[1, -1], [1, 1], [-1, 1], [-1, -1]].map(([x, y]) => p.clone().addScaledVector(u, px(x * 1.5)).add(V(0, px(y * 1.1), 0))), LW]), so); } }
  const lancaT = tris.splice(antesL); equipamento.push(...lancaT); estado.corta = null; estado.mix = null;

  // o traço usa os blocos inteiros, antes de sumirem as faces escondidas, na pose em que foram desenhados
  const SLOT = /^(ombreiras|cinturao|placas|saiote|joelheiras|capa|penacho|lanca|fendas)$/, tira2 = (p) => p.replace(/[ED]$/, ''); for (const t of [...tris, ...equipamento]) if (SLOT.test(tira2(t.peca))) t.peca = tira2(t.peca);
  const inteiros = [...tris, ...equipamento].map((t) => Object.assign([...t], { vol: t.vol, zona: t.zona, peca: t.peca, tag: t.tag, lado: t.reduce((s, v) => s + v.p.x, 0) })), naFolha = criarPose(new Map([...M].map(([j, m]) => [j, fechada.has(j) ? m.clone().multiply(fechada.get(j)) : m])));
  naFolha.marca(inteiros); const mem = (t) => (/^(mao|antebraco)/.test(t.peca) ? 'm' + (t.lado > 0 ? 'E' : 'D') : /^lanca/.test(t.peca) ? 'l' : ''), ombro = (t) => /^(braco|ombreiras)/.test(t.peca), FINO = /friso|cravo|bordado|pena|pluma|dedo|asa|arabesco|elo|aguia|brasao|presa|tira|cara/, relevo = (t) => t[0].mix?.[1] > 0.5;
  const tracos = tracar(inteiros.filter((t) => !/fendas/.test(t.peca) && !/arabesco|bordado|cravo|olho|lingua/.test(t.tag)), { junto: (a, b) => (mem(a) === mem(b) || ombro(a) || ombro(b)) && !(a.tag === 'capa' && b.tag === 'capa'), slot: (t) => (SLOT.test(t.peca) ? t.peca : null), largura: (a, b) => (relevo(a) && relevo(b) ? 0.32 : relevo(a) || relevo(b) ? 0.5 : /juba|leao/.test(a.tag + b.tag) ? 0.5 : a.peca === 'cabeca' ? 0.5 : FINO.test(a.tag) || FINO.test(b.tag) ? 0.5 : /moldura|campo/.test(a.tag) && /moldura|campo/.test(b.tag) ? 0.7 : 0.9), abreDir: naFolha.abreDir });
  esconder(tris);
  const corpo = tris.length; tris.push(...equipamento); maos.marca(tris, (t) => /^mao/.test(t.peca)); facetar(tris, 12); sombrear(tris.filter((t) => t.peca !== 'lanca' && t.peca !== 'fendas')); sombrear(tris.filter((t) => t.peca === 'lanca')); for (const t of tris) t.forEach((v) => { v.ao ??= 1; }); pincelar(tris, naFolha);
  for (const t of tris) if (t[0].f) t.forEach((v) => { v.nt = maos.abreDir(t.nf, v.w); });
  return { corpo: tris.slice(0, corpo), equipamento: tris.slice(corpo), tracos };
}
