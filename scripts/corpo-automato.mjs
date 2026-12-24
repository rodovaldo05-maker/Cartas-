// Variante AUTÔMATO DE VAPOR (Vapor / Agilidade e Alcance): corpo de latão com azinhavre, engrenagens nas juntas, dois escapamentos nas costas e dedos em garra.
// Traçado sobre a folha oficial de quatro vistas (frente, costas e os dois lados). As peças são desenhadas na pose da folha e levadas para a pose T do esqueleto.
// Coordenadas em pixels da folha reduzida a 2000 de largura: [d, y, p]. d = distância até o eixo do corpo, y = altura (cresce para baixo), p = profundidade (positiva para a frente).
// O corpo é simétrico: só o lado esquerdo é descrito.
import * as T from 'three';
import { V, quadro, ajustarMaos, alisar, criarKit, criarPose, esconder, facetar, pincelar, sombrear, tracar } from './kit-blocos.mjs';
const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);

const ESC = 343, CHAO = 1045, CX = 0.01; // px por metro, solas
const fy = (y) => (CHAO - y) / ESC, dx = ([d, y, p]) => V(d / ESC, fy(y), p / ESC), px = (v) => [v.x * ESC, CHAO - v.y * ESC, v.z * ESC];

// ---------- esqueleto: juntas na pose da folha ----------
const JUNTAS = {
  Hips: [0, 560, 8], Spine: [0, 520, 6], Spine1: [0, 474, 4], Spine2: [0, 420, 0], Neck: [0, 268, -2], Head: [0, 226, 6], HeadTop_End: [0, 124, 20],
  Shoulder: [40, 292, -20], Arm: [127, 312, -22], ForeArm: [157, 453, -38], Hand: [181, 588, 5],
  UpLeg: [58, 586, 12], Leg: [79, 768, -2], Foot: [93, 978, -26],
};
const S = Object.fromEntries(Object.entries(JUNTAS).map(([n, p]) => [n, dx(p)]));
const GRAU = Math.PI / 180;
const giroBraco = (d, giro) => { const x = d.clone().normalize(), y = V(Math.cos(giro * GRAU), 0, Math.sin(giro * GRAU)); y.addScaledVector(x, -y.dot(x)).normalize(); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, x.clone().cross(y))); };
const giroPerna = (d, giro) => { const y = d.clone().normalize().negate(), z = V(Math.sin(giro * GRAU), 0, Math.cos(giro * GRAU)); z.addScaledVector(y, -z.dot(y)).normalize(); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(y.clone().cross(z), y, z)); };
const entre = (a, b) => S[b].clone().sub(S[a]);
/** Rotação de cada osso do lado esquerdo na pose da folha, em relação à pose T. */
const GIRO = {
  Arm: giroBraco(entre('Arm', 'ForeArm'), 4), ForeArm: giroBraco(entre('ForeArm', 'Hand'), 8), Hand: giroBraco(V(0.02, -1, 0.27), 14),
  UpLeg: giroPerna(entre('UpLeg', 'Leg'), 4), Leg: giroPerna(entre('Leg', 'Foot'), 8), Foot: giroPerna(V(0, -1, 0), 13),
};
const L = { braco: entre('Arm', 'ForeArm').length(), ante: entre('ForeArm', 'Hand').length(), coxa: entre('UpLeg', 'Leg').length(), canela: entre('Leg', 'Foot').length() };
const ERGUE = L.coxa + L.canela - (S.UpLeg.y - S.Foot.y);
/** Juntas na pose T. */
const TP = Object.fromEntries(Object.entries(S).map(([n, p]) => [n, p.clone().add(V(0, ERGUE, 0))]));
TP.ForeArm = TP.Arm.clone().add(V(L.braco, 0, 0)); TP.Hand = TP.ForeArm.clone().add(V(L.ante, 0, 0));
TP.Leg = TP.UpLeg.clone().add(V(0, -L.coxa, 0)); TP.Foot = TP.Leg.clone().add(V(0, -L.canela, 0));
TP.ToeBase = TP.Foot.clone().add(V(0, 0.03 - TP.Foot.y, 62 / ESC)); TP.Toe_End = TP.ToeBase.clone().add(V(0, 0, 66 / ESC));

/** Pose da folha para o jogo: rotação de cada osso em relação ao pai, nos eixos do personagem. */
export const POSE = (() => {
  const p = Object.fromEntries(['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'LeftShoulder', 'RightShoulder', 'LeftToeBase', 'RightToeBase'].map((n) => [n, [0, 0, 0, 1]]));
  for (const [n, pai] of [['Arm'], ['ForeArm', 'Arm'], ['Hand', 'ForeArm'], ['UpLeg'], ['Leg', 'UpLeg'], ['Foot', 'Leg']]) { const q = (pai ? GIRO[pai].clone().invert() : new T.Quaternion()).multiply(GIRO[n]); p['Left' + n] = q.toArray(); p['Right' + n] = [q.x, -q.y, -q.z, q.w]; }
  return p;
})();

// ---------- mãos: desenhadas abertas, na pose T. Eixos em pixels: a do pulso para os dedos, b para as costas da mão, c para o polegar ----------
const FALANGE = [23, 18, 25], NO_ = 48, PASSO = 15;
export const MAO = {
  no: NO_ / ESC, passo: PASSO / ESC, falanges: FALANGE.map((v) => v / ESC),
  dedos: [['Index', 1.45, 1.0], ['Middle', 0.48, 1.06], ['Ring', -0.5, 0.96], ['Pinky', -1.45, 0.78]].map(([n, k, t]) => [n, k, t, [80, 86, 34], 1 / ESC]),
  polegar: [[10, -4, 26], [28, -17, 38], [44, -30, 30], [56, -33, 7]].map((q) => q.map((v) => v / ESC)), aberto: [0.86, -0.4, 0.32], giros: {},
};

// ---------- ossos a mais: uma engrenagem que gira por osso, a agulha do manômetro e os dois escapamentos, que inclinam ----------
/** nome: { centro na folha, eixo (para fora), osso pai, raio, dentes, espessura, velocidade }. Descritas do lado esquerdo. */
export const RODAS = {
  Ombro: { c: [166, 284.5, -22], eixo: V(0.8, 0.6, 0), pai: 'Arm', R: 31, n: 8, e: 5, v: 1 },
  Cotovelo: { c: [184, 446, -38], eixo: V(0.97, 0.24, 0), pai: 'ForeArm', R: 23.5, n: 10, e: 5, v: -1.4 },
  Ante: { c: [204, 510, -18], eixo: V(0.98, 0.05, 0.2), pai: 'ForeArm', R: 29, n: 10, e: 5, v: 1.3 },
  Quadril: { c: [98, 568, 21], eixo: V(1, 0, 0.06), pai: 'Hips', R: 33, n: 10, e: 5.5, v: 0.9 },
};
const base = (N) => { const n = N.clone().normalize(), u = (Math.abs(n.y) > 0.9 ? Z : Y).clone().addScaledVector(n, 0); u.addScaledVector(n, -u.dot(n)).normalize(); return [n, u, n.clone().cross(u)]; };
const AGULHA = [0, 345, 100], EIXO_MANOMETRO = V(0, 0.16, 1), PE_CANO = [54, 350, -92];

/** Põe as juntas do esqueleto Mixamo nas proporções do Autômato e cria os ossos a mais. As rotações da animação não mudam. */
export function ajustarOssos(root, doc, skin) {
  const no = (n) => root.listNodes().find((q) => q.getName() === 'mixamorig:' + n), hips = no('Hips').getTranslation();
  const poe = (n, p, l = 1) => { const q = no(n); if (q) q.setTranslation(V(l * p.x + CX, p.y, p.z).applyMatrix4(new T.Matrix4().fromArray(q.getParentNode().getWorldMatrix()).invert()).toArray()); };
  for (const n of ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'HeadTop_End']) poe(n, TP[n]);
  for (const [lado, l] of [['Left', 1], ['Right', -1]]) for (const n of ['Shoulder', 'Arm', 'ForeArm', 'Hand', 'UpLeg', 'Leg', 'Foot', 'ToeBase', 'Toe_End']) poe(lado + n, TP[n], l);
  const novo = no('Hips').getTranslation();
  for (const a of root.listAnimations()) for (const c of a.listChannels()) if (c.getTargetPath() === 'translation' && /Hips/.test(c.getTargetNode().getName())) {
    const o = c.getSampler().getOutput(), v = o.getArray().slice(); for (let i = 0; i < v.length; i++) v[i] += novo[i % 3] - hips[i % 3]; o.setArray(v);
  }
  ajustarMaos(root, MAO);
  /** Osso novo com os eixos do personagem, para o jogo poder girar em qualquer direção. */
  const cria = (nome, pai, p) => { const m = new T.Matrix4().fromArray(pai.getWorldMatrix()).invert().multiply(new T.Matrix4().makeTranslation(p.x + CX, p.y, p.z)), t = V(), q = new T.Quaternion(); m.decompose(t, q, V()); const o = doc.createNode(nome).setTranslation(t.toArray()).setRotation(q.toArray()); pai.addChild(o); skin.addJoint(o); };
  const rodas = {};
  for (const [nome, r] of Object.entries(RODAS)) for (const [lado, l] of [['Left', 1], ['Right', -1]]) {
    const g = GIRO[r.pai], inv = g ? g.clone().invert() : new T.Quaternion(), p = g ? dx(r.c).sub(S[r.pai]).applyQuaternion(inv).add(TP[r.pai]) : dx(r.c).add(V(0, ERGUE, 0)), e = r.eixo.clone().normalize().applyQuaternion(inv);
    cria(lado + 'Roda' + nome, no((g ? lado : '') + r.pai), V(l * p.x, p.y, p.z)); rodas[lado + 'Roda' + nome] = [l * e.x, e.y, e.z, r.v * l].map((v) => +v.toFixed(4));
  }
  const noPeito = (q, l = 1) => { const p = dx(q); return V(l * p.x, p.y + ERGUE, p.z); };
  cria('Ponteiro', no('Spine2'), noPeito(AGULHA)); cria('LeftCano', no('Spine2'), noPeito(PE_CANO)); cria('RightCano', no('Spine2'), noPeito(PE_CANO, -1));
  return rodas;
}

// ---------- escapamentos: eixo de cada trecho. Servem ao desenho e ao vapor do jogo ----------
const CANO = { pe: PE_CANO, flange: [61, 270, -96], luva: [67, 243, -95], dobra: [70, 205, -95], boca: [85, 187, -112] };
/** Bocas na pose T, presas aos ossos dos canos: [x, y, z, direção, osso]. */
export const BOCAS = { canos: [1, -1].map((s) => { const a = dx(CANO.dobra), b = dx(CANO.boca), d = b.clone().sub(a).normalize(); return [s * b.x + CX, b.y + ERGUE, b.z, s * d.x, d.y, d.z].map((v) => +v.toFixed(4)); }) };

/** Peças torneadas, de superfície lisa; o resto é chapa facetada. */
const LISO = /cranio|crista|ombro|couraca|cano|cotovelo|luva|cinta|gola|boca$|registro|mangueira|orelha|mostra$|aro|medalha|disco|tornozelo|bujao|manometro|mostrador|bocal|parafuso|arco|punho|tendao|feixe|gomo|cubo|eixo|rebite|colar|^no$/;
export function corpoAutomato({ J, CX, onde, troca }) {
  const { tris, estado, coluna, OITO, unico, loft, volume, placa, moldura, rocha, pousa } = criarKit({ J, CX, troca, COLUNA: [[fy(548), 'Hips'], [fy(512), 'Spine'], [fy(470), 'Spine1'], [fy(428), 'Spine2'], [9, 'Spine2']] });

  // da pose da folha para a pose T: inverso da mistura das matrizes dos ossos
  const PAI = { Cano: 'Spine2', Ponteiro: 'Spine2', ...Object.fromEntries(Object.entries(RODAS).map(([n, r]) => ['Roda' + n, r.pai])) };
  const matriz = (n, lado) => {
    const b = n.replace(/^(Left|Right)/, ''), c = PAI[b] || b, pai = GIRO[c] ? c : /^Hand/.test(c) ? 'Hand' : /^Toe/.test(c) ? 'Foot' : null; if (!pai) return new T.Matrix4().makeTranslation(0, -ERGUE, 0);
    const g = GIRO[pai], q = lado < 0 ? new T.Quaternion(g.x, -g.y, -g.z, g.w) : g, m = (p) => V(lado * p.x + CX, p.y, p.z);
    return new T.Matrix4().makeTranslation(...m(S[pai]).toArray()).multiply(new T.Matrix4().makeRotationFromQuaternion(q)).multiply(new T.Matrix4().makeTranslation(...m(TP[pai]).negate().toArray()));
  };
  const M = new Map(Object.entries(J).map(([n, i]) => [i, matriz(n, n.startsWith('Right') ? -1 : 1)])), daFolha = criarPose(M).abre;

  // ---------- cores: a mistura de cada ponto é [azinhavre, ferro, tom (0,5 = neutro; 1 = mostrador), cobre] ----------
  const facetas = (k, luz = V(-0.2, 0.85, 0.45).normalize()) => (l, tag, peca) => l.map((t) => { const n = t[1].p.clone().sub(t[0].p).cross(t[2].p.clone().sub(t[0].p)).normalize(), x = LISO.test(tag) && !/^pe/.test(peca) ? 0 : k * n.dot(luz); return t.map((v) => ({ ...v, mix: v.mix.map((m, i) => (i === 2 && m < 0.76 ? T.MathUtils.clamp(m + x, 0.1, 0.74) : m)) })); });
  const LATAO = (t = 0.5, az = 0, cb = 0.12) => [az, 0, t, cb], FERRO = (t = 0.5) => [0, 1, t, 0];
  const cor = (m, zona = 'principal') => { estado.zona = zona; estado.mix = () => m; }, latao = (t, az, cb) => cor(LATAO(t, az, cb)), ferro = (t) => cor(FERRO(t)), breu = (t = 0.26) => cor(FERRO(t), 'junta');
  const FIO = LATAO(0.66); // chanfro claro das placas
  const comP = (l, w) => l.map((k) => Object.assign(dx(k), { w: k[3] || w })), D = (rows) => rows.map((l) => l.map((k) => dx(k).toArray()));
  const CIRC = (n, f = 0.5) => Array.from({ length: n }, (_, i) => { const a = (i + f) / n * Math.PI * 2; return [Math.cos(a), Math.sin(a)]; });
  /** Anel oitavado em volta de [d, y, p], com meia largura a e meia profundidade b. */
  const oct = (d, y, p, a, b, w, c = 0.5) => [OITO(c).map(([u, v]) => dx([d + u * a, y, p + v * b])), w];
  /** Anel de um membro a partir de oito cantos: fora-frente, fora-trás, trás-fora, trás-dentro, dentro-trás, dentro-frente, frente-dentro, frente-fora. */
  const canto = (l, w) => [comP(l, w), w];
  const chapa = (peca, rows, op = {}) => placa(peca, op.tag || 'placa', D(rows), { esp: 0.04, bisel: 0.008, borda: FIO, ...op });
  /** Anel do tronco ou da cabeça a partir de meia volta, do meio da frente ao meio das costas. */
  const volta = (l, w) => [[...l, ...l.slice(1, -1).reverse().map(([d, y, p, q]) => [-d, y, p, q])].map((k) => Object.assign(dx(k), k[3] ? { w: k[3] } : {})), w];
  /** Disco escalonado: anéis [altura no eixo, raio] em volta de `c`, com o eixo `N` para fora. */
  const disco = (peca, tag, c, N, aneis, w, { n = 12, par = true } = {}) => { const [e, u, v] = base(N), o = dx(c); volume(peca, tag, aneis.map(([h, r]) => [o.clone().addScaledVector(e, h / ESC), r / ESC, r / ESC, w]), u, v, { perfil: CIRC(n), par }); };
  /** Aro torneado em volta de `c`: perfil fechado de pontos [altura no eixo, raio]. */
  const anel = (peca, tag, c, N, perfil, w, { n = 14, par = true } = {}) => { const [e, u, v] = base(N), o = dx(c); moldura(peca, tag, CIRC(n).map(([a, b]) => perfil.map(([h, r]) => o.clone().addScaledVector(e, h / ESC).addScaledVector(u, a * r / ESC).addScaledVector(v, b * r / ESC))), w, { par }); };
  /** Tubo ao longo de um caminho [d, y, p], com um raio por ponto. */
  const tubo = (peca, tag, pts, raios, w, { n = 8, par = true, mix = null, f = 0.5 } = {}) => {
    const P = pts.map(dx); let u = null; loft(peca, tag, P.map((p, i) => { const t = P[Math.min(i + 1, P.length - 1)].clone().sub(P[Math.max(0, i - 1)]).normalize(); u = (u || (Math.abs(t.z) > 0.9 ? X : Z).clone()).addScaledVector(t, -(u || (Math.abs(t.z) > 0.9 ? X : Z)).dot(t)).normalize(); const v = t.clone().cross(u); return [CIRC(n, f).map(([a, b]) => Object.assign(p.clone().addScaledVector(u, a * raios[i] / ESC).addScaledVector(v, b * raios[i] / ESC), mix ? { mix: mix(i) } : {})), w]; }), { par });
  };
  /** Friso: barra que acompanha uma linha fechada de pontos. `fora(i)` é a direção em que ela salta; `ao` é a largura, ao longo do corpo. */
  const friso = (peca, tag, pts, w, { larg = 6, alto = 5, fundo = 6, par = false, cima = () => Y, centro = [0, 0, 0] } = {}) => { const P = pts.map(dx), n = P.length; moldura(peca, tag, P.map((p, i) => { const t = P[(i + 1) % n].clone().sub(P[(i + n - 1) % n]).normalize(), c = cima(i).clone(); c.addScaledVector(t, -c.dot(t)).normalize(); const f = t.clone().cross(c).normalize(); if (f.dot(p.clone().sub(dx(centro)).setY(0)) < 0) f.negate(); return [[-1, 1], [-0.8, 1.55], [0.8, 1.55], [1, 1], [1, -1], [-1, -1]].map(([a, b]) => Object.assign(p.clone().addScaledVector(c, a * larg / ESC).addScaledVector(f, (b > 0 ? b * alto / 1.55 : -fundo) / ESC), pts[i][3] ? { w: pts[i][3] } : {})); }), w, { par }); };
  const rebite = (peca, c, N, r = 4.2, w = 'Spine2', par = true) => disco(peca, 'rebite', c, N, [[-2.5, r], [0.8, r], [2.6, r * 0.6]], w, { n: 6, par });

  /** Engrenagem: coroa dentada com furo e um cubo no meio, presa ao osso dela. */
  const roda = (nome) => {
    const { c, eixo, R, n, e } = RODAS[nome], [N, U, W] = base(eixo), o = dx(c), w = 'Roda' + nome, par = true, at = (r, a, h) => o.clone().addScaledVector(U, Math.cos(a) * r / ESC).addScaledVector(W, Math.sin(a) * r / ESC).addScaledVector(N, h / ESC), secs = [];
    for (let i = 0; i < n; i++) for (const [f, r] of [[-0.31, 0.8], [-0.2, 1], [0.2, 1], [0.31, 0.8]]) { const a = (i + f) / n * Math.PI * 2; secs.push([at(R * r, a, e), at(R * 0.5, a, e), at(R * 0.46, a, -e * 0.4), at(R * 0.5, a, -e), at(R * r, a, -e)]); }
    latao(0.56, 0, 0.2); moldura('engrenagens', 'roda', secs, w, { par }); ferro(0.36); disco('engrenagens', 'eixo', c, eixo, [[-e - 5, R * 0.52], [-e * 0.2, R * 0.52]], w, { n: 10, par });
    latao(0.5, 0, 0.35); disco('engrenagens', 'cubo', c, eixo, [[-e, R * 0.3], [e * 0.7, R * 0.3], [e * 1.2, R * 0.18]], w, { n: 8, par });
  };
  /** Rebite, bujão ou risco encostado na superfície que já foi desenhada: o ponto fica onde aparece na vista daquele lado. */
  const encosta = (q, N, sobra = 0, serve) => { const l = [N.x, N.y, N.z].map(Math.abs), i = l.indexOf(Math.max(...l)), p = pousa(dx(q), V(...[0, 1, 2].map((k) => (k === i ? Math.sign([N.x, N.y, N.z][k]) : 0))), serve); if (!p) throw new Error('sem superfície em ' + q); return px(p.addScaledVector(N.clone().normalize(), sobra / ESC)); };
  const risco = (peca, pts, N, w, r = 0.9, par = true) => { const P = pts.map((q) => encosta(q, N, 0.1)); tubo(peca, 'risco', P, P.map(() => r), w, { n: 4, par }); };
  const rebita = (peca, lista, N, w, r = 3.4, par = true) => { for (const q of lista) rebite(peca, encosta(q, N), N, r, w, par); };

  estado.folha = daFolha; estado.corta = facetas(0.13);
  // ---------- miolo escuro: corpo contínuo por baixo das placas ----------
  const sm = T.MathUtils.smoothstep, pescoco = (p) => { const k = sm(p.y, fy(272), fy(220)); return new Map([[J.Spine2, Math.max(0, 1 - 2 * k)], [J.Neck, 1 - Math.abs(2 * k - 1)], [J.Head, Math.max(0, 2 * k - 1)]].filter(([, x]) => x > 0.001)); };
  const barril = (peca, tag, l, w, op = unico) => loft(peca, tag, l.map(([y, a, f, t]) => [OITO(0.5).map(([u, v]) => dx([u * a, y, (f + t) / 2 + v * (f - t) / 2])), w]), op);
  breu(); barril('tronco', 'miolo', [[552, 62, 56, -44], [512, 58, 56, -46], [470, 58, 56, -48], [420, 64, 60, -52], [385, 78, 66, -66]], coluna);
  loft('tronco', 'ponte', [[76, 318, -22, 48, 50, 'Spine2'], [98, 316, -22, 44, 46, 'Spine2:.6 Shoulder:.4'], [128, 318, -22, 34, 36, 'Shoulder:.4 Arm:.6']].map(([d, y, p, a, b, w]) => [OITO(0.5).map(([u, v]) => dx([d, y + u * a, p + v * b])), w]));
  loft('quadril', 'quadril', [oct(0, 520, 8, 66, 50, 'Hips'), oct(0, 556, 10, 74, 54, 'Hips'), oct(0, 588, 10, 50, 46, 'Hips'), oct(0, 612, 12, 14, 26, 'Hips')], unico);
  loft('coxa', 'virilha', [oct(54, 552, 10, 30, 44, 'Hips:.5 UpLeg:.5'), oct(56, 586, 12, 36, 46, 'UpLeg:.7 Hips:.3'), oct(60, 640, 13, 34, 38, 'UpLeg')]);
  // pescoço: fole de borracha largo e os dois tendões da frente
  for (let i = 0; i < 6; i++) { const y = 212 + i * 12, k = [30, 32, 34, 37, 41, 46][i], f = [28, 31, 34, 38, 43, 49][i], t = -29 - i * 1.8; ferro(i % 2 ? 0.2 : 0.25); barril('tronco', 'gomo', [[y - 1, k - 3, f - 3, t + 3], [y + 2, k, f, t], [y + 9, k + 1, f + 1, t - 1], [y + 12.5, k - 2, f - 2, t + 2]], pescoco); }
  ferro(0.3); tubo('tronco', 'tendao', [[33, 240, 20], [28, 258, 35], [17, 284, 48]], [4.6, 5, 4.6], pescoco, { n: 6 });

  // ---------- cabeça: elmo liso com crista, óculos de vigia, orelhas de relógio e máscara com frestas ----------
  /** Seção do elmo: frente, trás e meia largura. */
  const elmo = (y, f, b, a, inc = 0) => { const c = (f + b) / 2, h = (f - b) / 2; return volta([[0, 1], [0.3, 0.98], [0.58, 0.86], [0.82, 0.62], [0.97, 0.26], [1, -0.08], [0.93, -0.42], [0.76, -0.71], [0.52, -0.89], [0.26, -0.98], [0, -1]].map(([u, v]) => [u * a, y + inc * (1 - v) / 2, c + v * h]), 'Head'); };
  latao(0.53, 0.02, 0.14); loft('cabeca', 'cranio', [elmo(125.8, 30, 8, 11), elmo(128.5, 39, -2, 21), elmo(134, 49, -14, 30), elmo(144, 60, -26, 38.5), elmo(158, 69, -35, 44.5), elmo(177, 74, -40, 47), elmo(195, 75, -39.5, 46.5), elmo(212, 73, -33, 42, -2), elmo(214, 66, -28, 38, -2)], unico);
  ferro(0.2); barril('cabeca', 'forro', [[204, 36, 60, -24], [216, 32, 54, -22]], 'Head');
  // chapa da crista, da testa até a nuca
  const crista = (tag, pts, sai) => loft('cabeca', tag, pts.map(([y, p, l], i) => { const k = y < 150 ? 1.6 : 1; const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], t = dx([0, b[0], b[1]]).sub(dx([0, a[0], a[1]])).normalize(), n = X.clone().cross(t).normalize(), c = dx([0, y, p]); return [[[-l * 0.93, -0.4], [-l * 0.5, 0.9 * k], [0, 1.4 * k], [l * 0.5, 0.9 * k], [l * 0.93, -0.4], [l, -2], [l, -sai], [-l, -sai], [-l, -2]].map(([x, h]) => c.clone().addScaledVector(X, x / ESC).addScaledVector(n, h / ESC)), 'Head']; }), unico);
  latao(0.6, 0, 0.08); crista('crista', [[158, 71.5, 13.5], [152, 69.2, 16], [143, 62.5, 17.5], [133.5, 50, 19.5], [127, 36, 21], [124.2, 18, 22.5], [126.6, 0, 24], [135.6, -17.5, 25], [152, -34.5, 25], [174, -42.6, 23.5], [188, -42.8, 21.5], [193, -41.5, 17]], 8);
  const FR = V(0, 0, 1), TR = V(0, 0, -1), LD = V(1, 0, 0);
  ferro(0.2); risco('cabeca', [[17.5, 158, 0], [18.5, 168, 0], [18.8, 180, 0]], FR, 'Head', 0.8);
  risco('cabeca', [[0, 160, -26], [0, 151, -18], [0, 146, -4], [0, 145.5, 10], [0, 150, 28], [0, 161, 43], [0, 178, 50]], LD, 'Head', 0.8);
  latao(0.62, 0, 0.05); rebita('cabeca', [[33, 151, 0], [30, 162, 0]], FR, 'Head', 1.9); rebita('cabeca', [[14, 157, 0], [14, 186, 0]], V(0, 0.25, -1), 'Head', 2.4); rebita('cabeca', [[33, 207, 0]], TR, 'Head', 2); rebita('cabeca', [[0, 162, -16], [0, 151, 10], [0, 155, 29]], LD, 'Head', 1.9);
  // orelhas: aro grosso, mostrador de relógio com riscos e dois ponteiros
  const ORE = [43, 192.6, 9], relogio = (r, a, h) => { const [e, u, v] = base(LD); return dx(ORE).addScaledVector(u, Math.cos(a) * r / ESC).addScaledVector(v, Math.sin(a) * r / ESC).addScaledVector(e, h / ESC); };
  latao(0.56, 0, 0.16); anel('cabeca', 'orelha', ORE, LD, [[-3, 20.5], [5.5, 20.5], [8.6, 17.8], [8.6, 15.4], [4, 14.6], [-3, 14.6]], 'Head', { n: 18 }); latao(0.46, 0, 0.2); disco('cabeca', 'mostra', ORE, LD, [[0, 15], [5.6, 15]], 'Head', { n: 16 });
  ferro(0.18); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; rocha('cabeca', 'ponteiro', [11.2, 14].flatMap((r) => [-0.05, 0.05].flatMap((s) => [relogio(r, a + s, 5.2), relogio(r, a + s, 6.5)])), 'Head'); }
  for (const [a, r, g] of [[0.75, 10, 0.9], [1.95, 6.5, 1.1]]) rocha('cabeca', 'ponteiro', [relogio(r, a, 6.8), relogio(g, a + 1.57, 6.8), relogio(g, a - 1.57, 6.8), relogio(2.5, a + 3.14, 6.8), relogio(r, a, 5.4), relogio(g, a + 1.57, 5.4), relogio(g, a - 1.57, 5.4)], 'Head');
  // rosto: placa que desce entre os óculos e faz ponta no canto da máscara; por trás, o maxilar em L com o vão escuro
  latao(0.56, 0, 0.12); rocha('cabeca', 'rosto', comP([[0, 184, 78], [0, 215.5, 83], [14, 184, 74], [19.5, 230, 68.5], [22.5, 237, 56], [34, 215, 49], [42.5, 205, 33], [44, 190, 34], [30, 186, 60], [0, 206, 60], [15, 227, 58], [34, 198, 34]], 'Head'));
  breu(0.1); rocha('cabeca', 'vao', comP([[37, 206, 26], [30, 210, 46], [29, 238, 44], [18, 240, 56], [14, 208, 48], [31, 238, 26], [10, 210, 14], [10, 244, 24]], 'Head'));
  latao(0.5, 0, 0.24); rocha('cabeca', 'maxilar', comP([[43.5, 204, 16], [43.5, 206, 34], [42, 231, 38], [39, 238, 20], [37, 204, 16], [37, 206, 34], [35, 231, 37], [33, 238, 19], [38, 246, 30]], 'Head'));
  rocha('cabeca', 'maxilar', comP([[42, 231, 37], [39, 238, 20], [38, 246, 30], [33.5, 252, 38], [22.5, 239, 60], [21.5, 257, 61], [35, 232, 34], [30, 240, 22], [15, 256, 50], [15, 241, 54]], 'Head'));
  latao(0.58, 0.02, 0.1); chapa('cabeca', [[[0, 217, 83.5], [9.5, 223, 77], [20, 230, 68]], [[0, 239, 80], [11, 241, 73], [22, 243, 62]], [[0, 264, 71.5], [11.5, 258.5, 67.5], [21.5, 253, 60]]], { meio: true, w: 'Head', esp: 0.05, bisel: 0.006 });
  breu(0.08); for (const [d, a, b] of [[4.9, 226.5, 252.5], [13.4, 231, 250.5]]) rocha('cabeca', 'fresta', comP([a, 240, b].flatMap((y) => { const p = encosta([d, y, 0], V(0.45, 0, 1), 0)[2]; return [[d - 1.8, y, p + 1.3], [d + 1.8, y, p + 0.2], [d - 1.8, y, p - 5], [d + 1.8, y, p - 6]]; }), 'Head'), 'Head');
  latao(0.66, 0, 0.05); rebite('cabeca', encosta([0, 258, 0], FR), FR, 2.2, 'Head', false);
  // óculos: aro grosso em degraus; a lente acesa é uma peça à parte
  const OLHO = [22, 192.6, 58], NO = V(0.3, 0.01, 1); latao(0.52, 0, 0.16); disco('cabeca', 'aro', OLHO, NO, [[-12, 16.6], [10.5, 16.6], [13.5, 15]], 'Head', { n: 16 }); latao(0.64, 0, 0.04); anel('cabeca', 'aro', OLHO, NO, [[8, 14], [15, 13.8], [16.2, 12.6], [14, 11.2], [8, 11.2]], 'Head', { n: 18 });

  // ---------- couraça: um barril fundo de latão com quina embaixo do peito ----------
  const T2 = 'Spine2', COU = [
    [[0, 291, 60], [26, 288, 55], [46, 276, 38], [53, 262, 8], [50, 253, -20], [36, 247, -38], [17, 245, -46], [0, 245, -48]],
    [[0, 304, 72], [34, 302, 67], [68, 290, 46], [86, 276, 8], [84, 268, -24], [62, 262, -52], [30, 258, -66], [0, 257, -69]],
    [[0, 332, 86], [40, 332, 81], [80, 330, 52], [96, 324, 4], [94, 318, -36], [70, 312, -70], [34, 308, -84], [0, 307, -87]],
    [[0, 371, 98], [29, 369, 96], [59, 377, 83], [98, 361, 10], [97, 360, -42], [74, 358, -78], [36, 356, -94], [0, 355, -97]],
    [[0, 392, 93], [38, 400, 87], [70, 414, 66], [103, 408, 5], [102, 404, -42], [77, 402, -74], [38, 400, -86], [0, 399, -89]],
    [[0, 398, 92], [36, 406, 87], [64, 429, 66], [86, 440, 0], [84, 440, -38], [66, 435, -60], [34, 422, -73], [0, 418, -76]],
  ];
  latao(0.53, 0.42, 0.2); { const i0 = tris.length; loft('tronco', 'couraca', COU.map((l) => volta(l, T2)), unico); for (const t of tris.slice(i0)) { const c = px(t[0].s.clone().add(t[1].s).add(t[2].s).divideScalar(3)); if (c[2] > -10 && c[1] > 378 - Math.max(0, Math.abs(c[0]) - 55) * 0.4) { t.baixo = true; for (let i = 0; i < 3; i++) t[i] = { ...t[i], mix: t[i].mix.map((m, k) => (k === 2 ? m * 0.8 : m)) }; } } }
  latao(0.6, 0, 0.08); const aro = (l) => volta(l, T2)[0].map(px);
  friso('tronco', 'gola', aro([[0, 292, 64], [27, 289, 59], [48, 276.5, 41], [55, 261, 8], [52, 251, -20], [37, 245, -39], [18, 243, -48], [0, 243, -50]]), T2, { larg: 5.4, alto: 4.5, fundo: 7 });
  friso('tronco', 'barra', aro([[0, 397, 97], [36, 406, 92], [64, 428, 70], [86, 439, 1], [84, 438, -39], [66, 433, -62], [34, 420, -76], [0, 416, -79]]), T2, { larg: 5, alto: 4, fundo: 8 });
  friso('tronco', 'cava', CIRC(14, 0).map(([a, b]) => [96 - Math.max(0, a) * 9 - Math.max(0, -a) * 5, 322 - b * (b > 0 ? 56 : 60), -20 + a * 62]), T2, { larg: 4.5, alto: 3.5, fundo: 7, par: true, cima: () => X, centro: [96, 0, -20] });
  // tiras do meio, linhas de emenda e rebites da barra
  latao(0.57, 0.05, 0.14); { const tira = (l, a, s, serve) => { const N = V(0, 0, s); chapa('tronco', l.map((y) => { const q = encosta([0, y, 0], N, 1.6, serve); return [[0, y, q[2]], [a, y, q[2] - s * 0.6]]; }), { meio: true, w: T2, esp: 0.02, bisel: 0.003 }); }; const casca = (t) => t.tag === 'couraca'; tira([296, 305, 316], 3, 1, casca); tira([376, 383, 392], 5.5, 1, casca); tira([250, 262, 277], 8.3, -1, casca); tira([382, 392, 409], 8.3, -1, casca); }
  ferro(0.2); risco('tronco', [[56, 379, 0], [54, 390, 0], [49, 404, 0]], FR, T2); risco('tronco', [[0, 404, 40], [0, 409, 22], [0, 411, 4], [0, 410, -20]], LD, T2);
  latao(0.62); rebite('tronco', encosta([0, 395.5, 0], FR), FR, 2.7, T2, false); rebite('tronco', encosta([0, 294, 0], V(0, 0.4, 1)), V(0, 0.4, 1), 2.7, T2, false); rebita('tronco', [[45, 411, 0]], FR, T2, 2.4);
  const BUJ = [76, 402, 57], NB = V(0.78, -0.08, 0.62); latao(0.56, 0, 0.14); anel('tronco', 'bujao', BUJ, NB, [[-8, 10.6], [3.4, 10.6], [5, 9.4], [5, 7.4], [2.6, 6.8], [-8, 6.8]], T2, { n: 14 }); latao(0.42, 0, 0.26); disco('tronco', 'bujao', BUJ, NB, [[-2, 7], [2.8, 7]], T2, { n: 12 }); latao(0.62, 0, 0.06); disco('tronco', 'bujao', BUJ, NB, [[0, 4.6], [5, 4.4], [7, 2.4]], T2, { n: 10 });

  // ---------- manômetros: aro em degraus, mostrador claro, riscos e ponteiro ----------
  const manometro = (c, N, R, { par = true, riscos = 12, ponteiro = 0.6, w = T2, agulha = w, fundo = 10 } = {}) => {
    const [e, u, v] = base(N), o = dx(c), at = (a, r, h) => o.clone().addScaledVector(u, Math.cos(a) * r * R / ESC).addScaledVector(v, Math.sin(a) * r * R / ESC).addScaledVector(e, h / ESC), k = R / 36, op = { n: R > 20 ? 20 : 14, par };
    latao(0.52, 0, 0.18); anel('tronco', 'manometro', c, N, [[-fundo, R], [9 * k, R], [13 * k, R * 0.93], [13 * k, R * 0.8], [9 * k, R * 0.73], [-fundo, R * 0.73]], w, op);
    cor([0, 0, 1, 0]); disco('tronco', 'mostrador', c, N, [[6 * k, R * 0.76], [10 * k, R * 0.76]], w, op);
    ferro(0.24); for (let i = 0; i < riscos; i++) { const a = i / riscos * Math.PI * 2, g = 0.018 * (i % 3 ? 1 : 1.6); rocha('tronco', 'ponteiro', [0.56, 0.7].flatMap((r) => [-g, g].flatMap((s) => [at(a + s / r * 0.6, r, 9.6 * k), at(a + s / r * 0.6, r, 11.4 * k)])), w, { par }); }
    const a = -ponteiro, f = Math.PI / 2; rocha('tronco', 'ponteiro', [[a, 0.62], [a + f, 0.06], [a - f, 0.06], [a + Math.PI, 0.16]].flatMap(([q, r]) => [at(q, r, 11 * k), at(q, r, 13 * k)]), agulha, { par }); ferro(0.4); disco('tronco', 'ponteiro', c, N, [[9 * k, R * 0.13], [15 * k, R * 0.11]], agulha, { n: 8, par });
  };
  { const [e, u, v] = base(EIXO_MANOMETRO); latao(0.64); for (const a of [0.4, 1.57, 2.74, 3.54, 4.71, 5.88]) rebite('tronco', px(dx([0, 345, 93]).addScaledVector(u, Math.cos(a) * 30 / ESC).addScaledVector(v, Math.sin(a) * 30 / ESC).addScaledVector(e, 12.4 / ESC)), e, 1.9, T2, false); } manometro([0, 345, 93], EIXO_MANOMETRO, 35, { par: false, agulha: 'Ponteiro', fundo: 16 }); manometro([58, 318.6, 62], V(0.42, 0.24, 0.88), 14, { riscos: 8, ponteiro: 2.4 });

  // ---------- abdômen: três chapas rebitadas sobre o miolo de borracha em degraus ----------
  for (const [y0, y1, a, k] of [[424, 446, 68, 0.2], [446, 468, 66, 0.25], [468, 490, 66, 0.2], [490, 514, 68, 0.25]]) { ferro(k); barril('tronco', 'gomo', [[y0, a - 5, 54, -46], [y0 + 4, a, 58, -50], [y1 - 4, a, 58, -50], [y1, a - 5, 54, -46]], coluna); }
  ferro(0.3); chapa('tronco', [[[38, 478, 61], [52, 476, 55], [62, 482, 42]], [[36, 500, 61], [50, 506, 55], [60, 514, 42]]], { w: 'Spine:.6 Spine1:.4', esp: 0.03, bisel: 0.005, borda: FERRO(0.4) });
  latao(0.55, 0.3, 0.16); chapa('tronco', [[[0, 402, 85], [18, 404, 83], [43, 412, 64]], [[0, 426, 90], [18, 427, 88], [47, 431, 64]], [[0, 445, 86], [17.6, 445, 84], [37, 453, 66]]], { meio: true, w: 'Spine2:.6 Spine1:.4', esp: 0.05, bisel: 0.008 });
  latao(0.54, 0.05, 0.18); chapa('tronco', [[[0, 444, 84], [17.6, 444, 82], [36, 450, 66]], [[0, 464, 88], [17.6, 464, 86], [37.5, 465, 66]], [[0, 483.5, 84], [17, 483.5, 82], [29, 490, 67]]], { meio: true, w: 'Spine1', esp: 0.05, bisel: 0.008 });
  latao(0.54, 0.03, 0.18); chapa('tronco', [[[0, 482, 82], [17, 482, 80], [31, 487, 65]], [[0, 502, 85.5], [17, 502, 83.5], [33, 498, 65]], [[0, 525, 82], [16.5, 525, 80], [27, 520, 66]]], { meio: true, w: 'Spine', esp: 0.05, bisel: 0.008 });
  latao(0.62); { const N = V(0.45, 0, 1); rebita('tronco', [[34.6, 435, 0]], N, 'Spine2:.6 Spine1:.4', 3.2); rebita('tronco', [[28.5, 477, 0]], N, 'Spine1', 3.2); rebita('tronco', [[26, 508, 0]], N, 'Spine', 3.2); }
  // costas: coluna de placas escuras, com quadradinhos e abas dos lados
  for (const [i, w] of [[0, 'Spine1:.6 Spine2:.4'], [1, 'Spine1'], [2, 'Spine']]) { const y = 425 + i * 27, t = [0.3, 0.26, 0.3][i], op = { w, esp: 0.03, bisel: 0.005, borda: FERRO(0.4) };
    ferro(t); chapa('tronco', [[[0, y, -53], [22, y, -52], [25, y + 3, -50]], [[0, y + 13, -56], [22, y + 14, -55], [25, y + 13, -50]], [[0, y + 25, -53], [16, y + 25, -52], [20, y + 20, -50]]], { ...op, meio: true }); chapa('tronco', [[[28, y + 6, -51], [39, y + 4, -50]], [[25, y + 25, -51], [38, y + 26, -50]]], op); chapa('tronco', [[[42, y + 5, -49], [54, y + 4, -44], [66, y + 14, -22]], [[42, y + 28, -49], [54, y + 26, -44], [66, y + 34, -22]]], op); }
  // mangueiras: saem das costas, dão a volta por fora da cintura e entram ao lado do abdômen
  const bocal = (c, N, r) => { latao(0.52, 0, 0.2); disco('tronco', 'bocal', c, N, [[-9, r], [2, r], [4, r * 0.84]], coluna, { n: 14 }); latao(0.6, 0, 0.1); disco('tronco', 'bocal', c, N, [[2, r * 0.76], [8, r * 0.74], [9, r * 0.6]], coluna, { n: 12 }); };
  bocal([48, 456, 58], V(0.82, -0.02, 0.55), 13.5); bocal([57, 402, -80], V(0.3, 0.1, -0.95), 14);
  { const curva = new T.CatmullRomCurve3([[56, 456, 63], [66, 463, 56], [77, 470, 36], [87, 470, 6], [90, 464, -24], [88, 450, -58], [82, 430, -84], [70, 410, -97], [57, 402, -88]].map((q) => V(...q))), n = 40, pts = Array.from({ length: n }, (_, i) => curva.getPoint(i / (n - 1)).toArray()); ferro(0.5); tubo('tronco', 'mangueira', pts, pts.map((_, i) => (i % 3 === 2 ? 7.6 : 8.9)), coluna, { n: 8, mix: (i) => FERRO(i % 3 === 2 ? 0.12 : 0.52) }); }

  // ---------- costas: chapa rebitada do meio ----------
  latao(0.58, 0, 0.14); { const casca = (t) => t.tag === 'couraca', z = (d, y) => encosta([d, y, 0], TR, 4.5, casca)[2]; chapa('tronco', [[276.5, 15], [284, 22], [306, 22], [330, 22], [355, 22], [376, 22], [383.5, 15]].map(([y, a]) => [[0, y, z(0, y)], [a - 5, y, z(a - 5, y)], [a, y, z(a - 5, y) + 1.5]]), { meio: true, w: T2, esp: 0.03, bisel: 0.007 }); }
  latao(0.64); rebita('tronco', [[14, 286.5, 0], [14, 326, 0], [14, 373, 0]], TR, T2, 3);

  // ---------- escapamentos: cotovelo na couraça, cilindro grosso, luva, tubo fino e boca virada para fora; cada um tem o próprio osso ----------
  { const CN = 'Cano', { pe, flange, luva, dobra, boca } = CANO, m = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), op = { n: 14 };
    latao(0.52, 0.06, 0.2); tubo('canos', 'cotovelo', [[46, 372, -60], [49, 371, -76], [51.5, 363, -88], [54, 350, -92]], [17, 20, 21.5, 22], CN, op); latao(0.54, 0, 0.2); disco('canos', 'gola', [47, 366, -72], V(0.12, -0.45, -0.75), [[-5, 25], [2, 25], [4, 22]], T2, { n: 14 });
    latao(0.55, 0.06, 0.16); tubo('canos', 'cano', [m(pe, flange, -0.02), m(pe, flange, 0.5), flange], [21.5, 22, 22], CN, op);
    latao(0.6, 0, 0.08); tubo('canos', 'cinta', [m(pe, flange, 0.12), m(pe, flange, 0.135), m(pe, flange, 0.25), m(pe, flange, 0.265)], [22, 23.6, 23.6, 22], CN, op); tubo('canos', 'cinta', [m(pe, flange, 0.93), m(pe, flange, 0.95), m(flange, luva, 0.2), m(flange, luva, 0.25)], [22.5, 25, 25, 21], CN, op);
    latao(0.55, 0.03, 0.16); tubo('canos', 'luva', [flange, m(flange, luva, 0.85), m(flange, luva, 1.02)], [17.6, 17.6, 14.2], CN, op); tubo('canos', 'cano', [luva, m(luva, dobra, 0.98)], [12.8, 13], CN, op);
    latao(0.62, 0, 0.06); tubo('canos', 'cinta', [m(luva, dobra, 0.9), m(luva, dobra, 1.0), m(dobra, boca, 0.06)], [14, 14.2, 13.8], CN, op); latao(0.56, 0.02, 0.14); tubo('canos', 'cano', [m(luva, dobra, 0.97), m(dobra, boca, 0.12), m(dobra, boca, 0.8)], [13, 13.4, 13.6], CN, op);
    latao(0.6, 0, 0.08); { const a = m(dobra, boca, 0.78), b = m(dobra, boca, 1), d = dx(boca).sub(dx(dobra)).normalize(), [, u, v] = base(d); moldura('canos', 'boca', CIRC(14).map(([p, q]) => [[a, 13.4], [m(a, b, 0.2), 15.4], [b, 15.4], [b, 11.4], [a, 10.6]].map(([c, r]) => dx(c).addScaledVector(u, p * r / ESC).addScaledVector(v, q * r / ESC))), CN); } breu(0.08); tubo('canos', 'fundo', [m(dobra, boca, 0.5), m(dobra, boca, 0.82)], [11.5, 11.6], CN, op);
    latao(0.64); const N = V(0.15, 0, -1); for (const [d, y] of [[52, 268], [70, 268], [47, 336]]) rebite('canos', encosta([d, y, 0], N, 0, (t) => t.peca === 'canos'), N, 2.4, CN); latao(0.54, 0, 0.2); disco('canos', 'registro', [38, 285, -84], V(-0.5, 0, -0.85), [[-10, 11], [2, 11], [4, 9]], T2, { n: 12 }); latao(0.62); disco('canos', 'registro', [38, 285, -84], V(-0.5, 0, -0.85), [[2, 4], [6, 4]], T2, { n: 8 }); }

  // ---------- cinturão, chapa da frente e chapa de trás ----------
  const cinto = [[26, 530, 80], [44, 517, 76], [70, 497, 60], [84, 498, 18], [86, 498, -16], [72, 498, -44], [42, 505, -58], [0, 508, -62]], cintoB = [[36, 554, 80], [52, 542, 76], [75, 527, 60], [87, 525, 18], [89, 527, -16], [75, 530, -46], [48, 536, -60], [0, 540, -64]];
  latao(0.55, 0.04, 0.16); chapa('quadril', [cinto, cintoB.map((q, i) => q.map((v, k) => (v + cinto[i][k]) / 2 + (k === 0 && v ? 1.5 : 0))), cintoB], { w: 'Hips', esp: 0.035, bisel: 0.009, oca: true, eixo: 8 / ESC });
  latao(0.54, 0.03, 0.18); chapa('quadril', [[[0, 530, 85], [17, 530, 84], [27, 531, 79]], [[0, 553, 88], [17, 553, 87], [36, 556, 76]], [[0, 576.5, 88], [15, 576.5, 87], [30, 575, 70]], [[0, 600, 74], [15, 600, 73], [21.5, 598, 58]], [[0, 615, 58], [14, 615, 57], [16.5, 612, 47]]], { meio: true, w: 'Hips', esp: 0.07, bisel: 0.009 });
  latao(0.54, 0.06, 0.2); chapa('quadril', [[[0, 511, -62], [30, 512, -60], [56, 516, -50]], [[0, 536, -67], [30, 537, -65], [58, 539, -50]], [[0, 562, -68], [32, 562, -66], [46, 562, -50]], [[0, 581, -65], [33, 581, -62], [37, 580, -50]], [[0, 603, -48], [20, 603, -45], [24, 600, -36]], [[0, 615, -34], [15, 615, -32], [17, 612, -26]]], { meio: true, w: 'Hips', esp: 0.07, bisel: 0.009 });
  latao(0.58, 0, 0.12); chapa('quadril', [[[0, 509, -68], [26, 509, -66.5], [30, 511, -65]], [[0, 522, -71], [27, 522, -69.5], [30, 522, -67]], [[0, 534, -71], [18, 534, -70], [20, 532, -68]]], { meio: true, w: 'Hips', esp: 0.025, bisel: 0.005 });
  latao(0.63); rebita('quadril', [[46.6, 526, 0]], V(0.25, 0, 1), 'Hips', 4.6); rebita('quadril', [[24.6, 541, 0]], V(0.2, 0, 1), 'Hips', 3); rebita('quadril', [[22, 516, 0], [39, 516, 0]], TR, 'Hips', 3);
  // feixes de borracha do quadril até a coxa, na frente e atrás
  const anca = (p) => { const k = sm(p.y, fy(610), fy(545)); return new Map([[J.LeftUpLeg, 1 - k * 0.7], [J.Hips, k * 0.7]]); };
  for (const [i, [a, b, c]] of [[[42, 545, 62], [40, 590, 62], [34, 636, 34]], [[56, 536, 58], [55, 588, 62], [52, 622, 46]], [[70, 530, 46], [71, 580, 52], [70, 612, 40]], [[82, 528, 28], [84, 574, 34], [86, 604, 26]], [[44, 536, -44], [42, 590, -42], [34, 640, -18]], [[58, 532, -40], [58, 586, -44], [52, 634, -24]], [[72, 530, -32], [74, 580, -38], [72, 620, -22]], [[83, 528, -16], [87, 574, -18], [88, 612, -8]]].entries()) { ferro(i % 2 ? 0.24 : 0.36); tubo('coxa', 'feixe', [a, a.map((v, k) => (v + b[k]) / 2), b, b.map((v, k) => (v + c[k]) / 2), c], [7.5, 8.6, 9, 9, 8.5], anca, { n: 6 }); }

  // ---------- braço ----------
  breu(); loft('braco', 'miolo', [oct(128, 316, -22, 30, 32, 'Arm:.8 Shoulder:.2'), oct(135, 352, -26, 28, 30, 'Arm'), oct(144, 396, -30, 26, 28, 'Arm'), oct(151, 426, -34, 18, 18, 'Arm:.8 ForeArm:.2'), oct(158, 456, -36, 14, 14, 'Arm:.3 ForeArm:.7'), oct(163, 486, -28, 22, 24, 'ForeArm')]);
  ferro(0.22); for (const [d, p] of [[112, 4], [126, 8], [140, 4], [114, -48], [130, -52], [144, -46]]) tubo('braco', 'feixe', [[d - 2, 334, p], [d + 1, 352, p], [d + 5, 372, p * 0.9 - 2]], [6.5, 7.5, 6.5], 'Arm', { n: 6 });
  latao(0.55, 0.04, 0.16); loft('braco', 'manga', [
    canto([[150, 358, -2], [150, 358, -48], [142, 358, -56], [122, 360, -56], [112, 362, -46], [112, 362, -4], [122, 360, 3], [142, 358, 3]], 'Arm'),
    canto([[161, 362, 1], [161, 362, -53], [148, 362, -63], [122, 364, -63], [108, 367, -51], [108, 367, -2], [121, 365, 8], [148, 362, 8]], 'Arm'),
    canto([[171, 394, 1], [171, 394, -54], [156, 394, -64], [126, 396, -64], [109, 400, -52], [109, 400, -3], [123, 398, 9], [156, 394, 9]], 'Arm'),
    canto([[175, 429, -13], [175, 423, -46], [160, 410, -63], [137, 410, -63], [122, 440, -50], [121, 444, -6], [131, 424, 8], [157, 419, 8]], 'Arm'),
    canto([[166, 422, -16], [166, 418, -42], [156, 408, -54], [140, 408, -54], [130, 430, -46], [130, 432, -10], [136, 420, -1], [154, 416, -1]], 'Arm'),
  ]);
  latao(0.61, 0, 0.08); friso('braco', 'barra', [[176, 429, -13], [176, 418, -34], [175, 424, -48], [161, 409, -64], [136, 409, -64], [121, 440, -51], [120, 444, -6], [126, 443, 6], [131, 424, 9], [156, 419, 9], [165, 431, 6]], 'Arm', { larg: 4.6, alto: 3, fundo: 5, par: true, centro: [147, 0, -28] });
  latao(0.56, 0, 0.14); chapa('braco', [[[165, 365, -15], [165, 365, -47]], [[176, 402, -15], [176, 402, -47]]], { w: 'Arm', esp: 0.03, bisel: 0.007, eixo: -30 / ESC, centro: 130 / ESC });
  { const N = V(1, 0.28, 0), c = encosta([0, 383, -31], LD), [e, u, v] = base(N); latao(0.5, 0, 0.24); disco('braco', 'parafuso', c, N, [[-3, 11.4], [2.2, 11.4], [3.4, 10]], 'Arm', { n: 14 }); ferro(0.3); disco('braco', 'parafuso', c, N, [[0, 9], [3.8, 9]], 'Arm', { n: 12 }); latao(0.62); for (const s of [1, -1]) rocha('braco', 'parafuso', [[-7.6, 1.2], [7.6, 1.2], [-5, 6.6], [5, 6.6]].flatMap(([a, b]) => [2, 5.4].map((h) => { const t = 0.5, x = a * Math.cos(t) - s * b * Math.sin(t), y = a * Math.sin(t) + s * b * Math.cos(t); return dx(c).addScaledVector(v, x / ESC).addScaledVector(u, y / ESC).addScaledVector(e, h / ESC); })), 'Arm'); }
  // cotovelo: tambor escuro com gomos, disco por dentro e a ponta sextavada atrás
  const COT = 'Arm:.45 ForeArm:.55', EC = V(0.965, 0.26, 0); cor(FERRO(0.32), 'junta'); disco('braco', 'gomo', [157, 454, -38], EC, [[-23, 20], [-21, 23.5], [-10, 24], [-8.5, 21], [-7, 21], [-5.5, 25.5], [6, 25.5], [7.5, 21], [9, 21], [10.5, 24], [21, 23.5], [23, 20]], COT, { n: 14 });
  latao(0.54, 0, 0.18); disco('braco', 'disco', [132, 461, -38], V(-0.965, -0.26, 0), [[-3, 18], [4, 18], [6.5, 15]], COT, { n: 14 }); ferro(0.34); disco('braco', 'disco', [132, 461, -38], V(-0.965, -0.26, 0), [[4, 9], [7.4, 9]], COT, { n: 12 });
  latao(0.57, 0, 0.14); rocha('braco', 'cotoveleira', comP([[169, 439, -56], [148, 439, -56], [168, 446, -77], [149, 446, -77], [181, 460, -58], [137, 458, -58], [172, 470, -80], [146, 470, -80], [177, 487, -60], [151, 488, -60], [170, 480, -76], [152, 480, -76], [172, 448, -46], [146, 448, -46], [172, 480, -46], [150, 480, -46]], COT));

  // ---------- antebraço: manopla que abre para o cotovelo, com argola no punho ----------
  const AB = 'ForeArm'; latao(0.53, 0.16, 0.16); loft('antebraco', 'manopla', [
    canto([[180, 468, -8], [180, 470, -34], [170, 486, -52], [152, 490, -52], [138, 484, -42], [138, 482, -14], [146, 482, 0], [162, 482, 0]], AB),
    canto([[188, 461, -8], [190, 464, -36], [178, 483, -63], [149, 490, -63], [128, 483, -45], [128, 477, -9], [138, 478, 9], [163, 478, 9]], AB),
    canto([[199, 484, -2], [199, 487, -44], [184, 497, -66], [148, 498, -66], [126, 491, -46], [126, 490, -3], [140, 492, 17], [181, 490, 17]], AB),
    canto([[203, 514, 6], [203, 516, -38], [188, 517, -58], [154, 518, -56], [135, 515, -38], [135, 514, 0], [147, 514, 19], [186, 512, 19]], AB),
    canto([[205, 540, 11], [205, 542, -25], [192, 543, -41], [164, 543, -41], [148, 543, -25], [148, 541, 6], [160, 540, 23], [194, 539, 23]], AB),
    canto([[207, 562, 16], [207, 568, -14], [195, 570, -28], [168, 570, -28], [154, 568, -14], [154, 562, 14], [166, 558, 27], [196, 558, 27]], AB),
  ]);
  latao(0.59, 0, 0.08); chapa('antebraco', [[[163, 478.5, 9], [138, 478.5, 9], [127.5, 477.5, -9], [127.5, 483.5, -45], [149, 490.5, -63], [170, 486, -64]], [[163, 494, 19.5], [140, 494, 19.5], [123.5, 491, -4], [123.5, 492, -47], [147, 499, -68.5], [172, 498, -68.5]], [[164, 505, 21], [143, 508, 20.5], [129, 509, -2], [129, 510, -42], [150, 513, -61.5], [170, 508, -64]]], { w: AB, esp: 0.05, bisel: 0.007, eixo: -20 / ESC, centro: 166 / ESC });
  ferro(0.2); risco('antebraco', [[164, 508, 0], [170, 517, 0], [171, 535, 0], [172, 556, 0]], FR, AB); risco('antebraco', [[170, 512, 0], [175, 522, 0], [176, 545, 0], [177, 565, 0]], TR, AB); latao(0.62); rebita('antebraco', [[173, 480, 0]], V(0.1, 0.3, 1), AB, 3); rebita('antebraco', [[176, 494, 0]], TR, AB, 3);
  latao(0.59, 0.02, 0.1); loft('antebraco', 'punho', [[560, 26, 27], [562.5, 29, 31], [582.5, 29, 31], [585, 26, 28]].map(([y, a, b]) => [CIRC(14).map(([u, v]) => dx([181 + u * a, y - v * 6, 4 + v * b])), AB]));
  breu(0.2); loft('antebraco', 'pulso', [oct(181, 574, 3, 20, 22, AB), oct(182, 588, 5, 19, 21, 'ForeArm:.4 Hand:.6'), oct(182, 600, 9, 17, 19, 'Hand')]);

  // ---------- ombreira: cúpula, arco junto ao pescoço, aba em V e discos na frente e atrás ----------
  const OMB = 'Arm:.5 Shoulder:.5'; latao(0.53, 0.52, 0.28); loft('braco', 'ombro', [
    canto([[98, 332, 32], [98, 300, 34], [99, 270, 20], [100, 254, -2], [100, 254, -42], [99, 270, -64], [98, 300, -78], [98, 332, -76]], OMB),
    canto([[122, 342, 38], [122, 304, 41], [122, 270, 24], [122, 254, -2], [122, 254, -42], [122, 270, -68], [122, 304, -85], [122, 342, -82]], 'Arm:.8 Shoulder:.2'),
    canto([[150, 350, 33], [151, 312, 35], [148, 284, 20], [144, 268, -2], [144, 268, -42], [148, 284, -64], [151, 312, -79], [150, 350, -77]], 'Arm'),
    canto([[172, 345, 19], [170, 318, 20], [164, 297, 10], [159, 284, -6], [159, 284, -38], [164, 297, -54], [170, 318, -64], [172, 345, -63]], 'Arm'),
    canto([[182, 340, 2], [178, 322, 2], [172, 307, -4], [168, 299, -13], [168, 299, -31], [172, 307, -40], [178, 322, -46], [182, 340, -46]], 'Arm'),
  ]);
  const barraArco = (peca, tag, l, cx, cy, cz, perfil, w) => loft(peca, tag, l.map((k, i) => { const a = dx(l[Math.max(0, i - 1)]), b = dx(l[Math.min(l.length - 1, i + 1)]), n = X.clone().cross(b.sub(a).setX(0)).normalize(), c = dx(k); if (n.dot(c.clone().sub(dx([cx, cy, cz])).setX(0)) < 0) n.negate(); return [perfil.map(([x, y]) => c.clone().addScaledVector(X, x / ESC).addScaledVector(n, y / ESC)), w]; }));
  latao(0.6, 0.02, 0.08); barraArco('braco', 'arco', [[101, 316, 45], [101, 296, 44], [101, 273, 33], [101, 254, 11], [101, 245.5, -22], [101, 254, -55], [101, 273, -77], [101, 296, -88], [101, 316, -89]], 101, 312, -22, [[-9, -8], [-9, 1], [-7.5, 2.6], [7.5, 2.6], [9, 1], [9, -8]], OMB);
  latao(0.64); for (const y of [282, 262]) for (const N of [V(0, 0.55, 1), V(0, 0.55, -1)]) rebita('braco', [[101, y, 0]], N, OMB, 2.6);
  latao(0.58, 0.02, 0.12); const ABA = [[122, 346, 44], [144, 362, 40], [170, 353, 27], [188, 344, 6], [192, 341, -22], [188, 344, -50], [170, 353, -71], [144, 362, -84], [122, 346, -88]];
  loft('braco', 'aba', ABA.map((k, i) => { const a = dx(ABA[Math.max(0, i - 1)]), b = dx(ABA[Math.min(ABA.length - 1, i + 1)]), t = b.sub(a).setY(0).normalize(), n = Y.clone().cross(t).normalize(), c = dx(k), m = dx([128, 0, -22]).setY(0); if (n.dot(c.clone().setY(0).sub(m)) < 0) n.negate(); return [[[-9, 7.5], [-3.5, 8.5], [1.8, 6], [3.5, -6], [1.5, -8], [-9, -6.5]].map(([x, y]) => c.clone().addScaledVector(n, x / ESC).addScaledVector(Y, y / ESC)), 'Arm']; }));
  latao(0.64); rebita('braco', [[166, 354, 0]], V(0.35, 0, 1), 'Arm', 2.8); rebita('braco', [[166, 354, 0]], V(0.35, 0, -1), 'Arm', 2.8); rebita('braco', [[0, 342, -22], [0, 345, 14], [0, 345, -58]], LD, 'Arm', 2.8);
  for (const [z, s] of [[44, 1], [-88, -1]]) { const c = [114, 328, z], N = V(0.12, 0, s); latao(0.56, 0, 0.16); anel('braco', 'medalha', c, N, [[-9, 19.5], [3, 19.5], [6, 16.8], [6, 12.8], [2, 11.4], [-9, 11.4]], 'Arm:.7 Shoulder:.3', { n: 16 }); ferro(0.32); disco('braco', 'medalha', c, N, [[-2, 11.8], [3, 11.8]], 'Arm:.7 Shoulder:.3', { n: 12 }); latao(0.62, 0, 0.08); disco('braco', 'medalha', c, N, [[0, 7.4], [5.4, 7], [8, 3.4]], 'Arm:.7 Shoulder:.3', { n: 8 }); ferro(0.24); for (let i = 0; i < 6; i++) { const a = (i + 0.5) / 6 * Math.PI * 2, [e, u, v] = base(N), at = (r, g, h) => dx(c).addScaledVector(u, Math.cos(a + g) * r / ESC).addScaledVector(v, Math.sin(a + g) * r / ESC).addScaledVector(e, h / ESC); rocha('braco', 'ponteiro', [16.4, 20.2].flatMap((r) => [-0.08, 0.08].flatMap((g) => [at(r, g, 1.5), at(r, g, r > 18 ? 4 : 6.8)])), 'Arm:.7 Shoulder:.3'); } }

  // ---------- coxa: blindagem alta por fora, recortada na virilha, com barra em V sobre o joelho ----------
  const COX = 'UpLeg'; latao(0.52, 0.24, 0.2); loft('coxa', 'coxa', [
    canto([[96, 594, 34], [96, 604, -8], [80, 606, -30], [42, 632, -32], [22, 640, -8], [22, 642, 34], [36, 622, 48], [52, 602, 58], [82, 588, 54], [92, 590, 46]], COX),
    canto([[104, 588, 40], [104, 602, -10], [85, 600, -37], [40, 624, -40], [13, 634, -10], [13, 635, 38], [30, 613, 57], [49, 594, 67], [86, 580, 62], [98, 583, 53]], COX),
    canto([[110, 640, 37], [110, 642, -11], [89, 642, -41], [40, 646, -42], [16, 650, -13], [16, 650, 40], [29, 646, 57], [49, 642, 69], [89, 638, 67], [102, 638, 54]], COX),
    canto([[110, 692, 33], [110, 694, -11], [91, 692, -39], [47, 694, -39], [25, 696, -14], [25, 696, 36], [37, 694, 55], [56, 692, 65], [93, 690, 63], [104, 691, 51]], COX),
    canto([[107, 730, 27], [107, 726, -14], [87, 712, -34], [47, 714, -34], [31, 730, -13], [36, 738, 34], [46, 738, 50], [60, 713, 59], [95, 711, 58], [103, 725, 47]], COX),
    canto([[96, 724, 20], [96, 722, -8], [82, 708, -24], [54, 710, -24], [42, 724, -8], [44, 728, 24], [53, 726, 38], [64, 710, 46], [90, 708, 46], [94, 716, 36]], COX),
  ]);
  latao(0.6, 0, 0.08); friso('coxa', 'barra', [[104, 741, 24], [106, 730, -14], [87, 712, -36], [46, 714, -36], [31, 734, -14], [35, 741, 34], [45, 741, 51], [59, 716, 61], [95, 714, 60], [103, 729, 48]], COX, { larg: 5.4, alto: 3, fundo: 6, par: true, centro: [70, 0, 12] });
  friso('coxa', 'boca', [[104, 589, 40], [104, 603, -10], [85, 601, -38], [40, 625, -41], [13, 635, -10], [13, 636, 38], [30, 614, 58], [49, 595, 68], [86, 581, 63], [98, 584, 54]], COX, { larg: 3.4, alto: 1.8, fundo: 6, par: true, centro: [60, 0, 14] });
  latao(0.63); rebita('coxa', [[80, 594, 0], [65, 600, 0]], FR, COX, 3); rebita('coxa', [[86, 605, 0]], TR, COX, 3); rebita('coxa', [[0, 630, 42], [0, 632, -12]], LD, COX, 3);
  ferro(0.2); for (const [s, l] of [[FR, [[30, 640, 0], [30, 668, 0], [27, 680, 0]]], [TR, [[30, 642, 0], [30, 672, 0], [27, 683, 0]]]]) risco('coxa', l, s, COX);

  // ---------- joelho: tambor escuro com escada de borracha atrás, joelheira sextavada e discos dos dois lados ----------
  const JOE = 'UpLeg:.5 Leg:.5'; breu(0.2); loft('coxa', 'joelho', [oct(72, 706, 10, 30, 34, 'UpLeg'), oct(76, 738, 6, 29, 33, 'UpLeg:.85 Leg:.15'), oct(79, 766, 2, 28, 31, JOE), oct(81, 792, -2, 28, 32, 'Leg:.85 UpLeg:.15'), oct(82, 824, -6, 29, 34, 'Leg')]);
  for (let i = 0; i < 6; i++) { const y = 722 + i * 14, k = T.MathUtils.clamp(0.5 + (y + 6 - 766) / 70, 0, 1), w = `UpLeg:${(1.001 - k).toFixed(3)} Leg:${(k + 0.001).toFixed(3)}`, z = -24 - i * 1.5; ferro(i % 2 ? 0.26 : 0.33); chapa('canela', [[[69, y, z + 1], [87, y, z + 1]], [[69, y + 6, z - 3], [87, y + 6, z - 3]], [[69, y + 12.5, z + 1], [87, y + 12.5, z + 1]]], { w, esp: 0.03, bisel: 0.004, borda: FERRO(0.38), eixo: 6 / ESC, centro: 78 / ESC }); }
  const joelho = (p) => { const k = sm(p.y, fy(800), fy(732)); return new Map([[J.LeftUpLeg, k], [J.LeftLeg, 1 - k]]); }; ferro(0.3); for (const d of [62, 95]) tubo('canela', 'feixe', [[d, 716, -20], [d + 1, 740, -27], [d + 1, 766, -30], [d + 1, 792, -32], [d + 1, 808, -31]], [6, 7, 7.4, 7, 6], joelho, { n: 6 });
  latao(0.57, 0, 0.14); rocha('canela', 'joelheira', [...comP([[66, 737, 52], [97, 737, 52], [67, 737, 40], [96, 737, 40]], 'UpLeg:.6 Leg:.4'), ...comP([[71, 771, 63], [100, 771, 63], [53, 772, 40], [107.5, 772, 40], [54, 776, 25], [106, 776, 25]], 'UpLeg:.45 Leg:.55'), ...comP([[73, 802, 50], [98, 802, 50], [75, 806, 37], [96, 806, 37]], 'UpLeg:.25 Leg:.75')]);
  latao(0.63); rebita('canela', [[71, 744, 0], [92.5, 744, 0]], V(0, 0.2, 1), 'UpLeg:.6 Leg:.4', 2.8); rebita('canela', [[62, 777, 0]], V(-0.4, 0, 1), 'UpLeg:.45 Leg:.55', 3); rebita('canela', [[85, 795, 0]], V(0, -0.2, 1), 'UpLeg:.25 Leg:.75', 1.8);
  { const c = [106, 766, -4], [e, u, v] = base(LD), at = (r, a, h) => dx(c).addScaledVector(u, Math.cos(a) * r / ESC).addScaledVector(v, Math.sin(a) * r / ESC).addScaledVector(e, h / ESC); latao(0.56, 0, 0.18); anel('canela', 'disco', c, LD, [[-12, 23], [5.5, 23], [8.5, 20.4], [8.5, 14.8], [4, 13.6], [-12, 13.6]], JOE, { n: 18 }); ferro(0.3); disco('canela', 'disco', c, LD, [[-2, 14], [5.6, 14]], JOE, { n: 14 }); latao(0.62, 0, 0.06); disco('canela', 'disco', c, LD, [[2, 8.8], [7.6, 8.4], [10, 4.6]], JOE, { n: 12 }); ferro(0.22); for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * Math.PI * 2; rocha('canela', 'ponteiro', [20, 23.6].flatMap((r) => [-0.07, 0.07].flatMap((g) => [at(r, a + g, 4), at(r, a + g, r > 21 ? 6.4 : 9.2)])), JOE); } }
  latao(0.54, 0, 0.2); disco('canela', 'disco', [45, 769, -4], V(-1, 0, 0), [[-6, 20], [6, 20], [9, 17]], JOE, { n: 16 }); ferro(0.36); disco('canela', 'disco', [45, 769, -4], V(-1, 0, 0), [[7, 11], [9.6, 11]], JOE, { n: 12 }); latao(0.5); disco('canela', 'disco', [45, 769, -4], V(-1, 0, 0), [[7, 7.6], [10.6, 7.6]], JOE, { n: 10 });

  // ---------- canela: boca em V, panturrilha facetada, tornozelo fino ----------
  const CAN = 'Leg'; latao(0.52, 0.22, 0.2); loft('canela', 'canela', [
    canto([[102, 797, 8], [103, 797, -22], [90, 808, -38], [58, 808, -38], [48, 800, -22], [49, 800, 8], [58, 808, 18], [73, 820, 24], [98, 818, 24], [101, 805, 18]], CAN),
    canto([[110, 791, 11], [112, 790, -22], [93, 801, -45], [55, 801, -45], [42, 793, -26], [41, 794, 11], [56, 806, 25], [71, 820, 34], [102, 818, 34], [108, 802, 24]], CAN),
    canto([[118, 838, 13], [123, 848, -15], [99, 842, -63], [61, 844, -63], [36, 850, -22], [37, 846, 10], [51, 846, 24], [71, 846, 32], [104, 843, 32], [113, 841, 25]], CAN),
    canto([[112, 896, 8], [113, 897, -16], [98, 882, -51], [71, 883, -51], [57, 896, -20], [57, 895, 6], [66, 895, 16], [77, 894, 22], [106, 893, 22], [110, 895, 16]], CAN),
    canto([[114, 926, 6], [115, 927, -18], [99, 926, -47], [73, 926, -47], [59, 926, -22], [60, 926, 6], [69, 926, 15], [82, 926, 21], [108, 925, 21], [112, 925, 15]], CAN),
    canto([[118, 954, 10], [119, 957, -20], [98, 964, -54], [71, 965, -54], [61, 958, -22], [62, 954, 8], [72, 950, 20], [85, 946, 28], [110, 946, 28], [115, 948, 21]], CAN),
    canto([[108, 954, 4], [108, 955, -20], [95, 960, -42], [75, 960, -42], [70, 956, -20], [70, 954, 4], [78, 950, 11], [87, 946, 16], [104, 946, 16], [107, 950, 11]], CAN),
  ]);
  latao(0.61, 0, 0.08); friso('canela', 'boca', [[111, 790, 11], [113, 789, -22], [93, 800, -46], [55, 800, -46], [41, 792, -26], [40, 793, 11], [56, 806, 26], [71, 820, 35], [102, 818, 35], [108, 802, 24]], CAN, { larg: 4.8, alto: 2.4, fundo: 7, par: true, centro: [78, 0, -8] });
  ferro(0.2); risco('canela', [[103, 895, 0], [93, 877, 0], [67, 877, 0], [59, 895, 0]], TR, CAN); risco('canela', [[0, 858, -15], [0, 897, -16], [0, 930, -18], [0, 950, -19]], LD, CAN); risco('canela', [[0, 880, -46], [0, 889, -30], [0, 897, -16]], LD, CAN);
  latao(0.63); rebita('canela', [[0, 813, -16]], V(1, 0.1, 0), CAN, 4.2); rebita('canela', [[46, 809, 0]], FR, CAN, 2.4);
  latao(0.59, 0, 0.1); chapa('canela', [[[124, 964, -6], [111, 945, 24], [84.5, 945, 24], [66, 957, -6]], [[126, 973, -1], [112.5, 955, 31], [84, 955, 31], [65, 966, 0]], [[122, 982, 3], [111.5, 964, 31], [85.5, 964, 31], [71, 975, 4]]], { w: 'Leg:.85 Foot:.15', esp: 0.05, bisel: 0.007, eixo: -14 / ESC, centro: 95 / ESC });
  for (const [d, s] of [[115, 1], [70, -1]]) { const c = [d, 978.5, -26], N = V(s, 0, 0); latao(0.56, 0, 0.16); disco('canela', 'tornozelo', c, N, [[-8, 18.6], [6, 18.6], [8.6, 16.4]], 'Leg:.6 Foot:.4', { n: 16 }); ferro(0.3); disco('canela', 'tornozelo', c, N, [[6, 10.4], [9.1, 10.4]], 'Leg:.6 Foot:.4', { n: 14 }); latao(0.58, 0, 0.12); disco('canela', 'tornozelo', c, N, [[6, 9], [9.8, 9]], 'Leg:.6 Foot:.4', { n: 12 }); }

  // ---------- alças de couro com fivela ----------
  const antes = tris.length;
  cor([0, 0, 0.5, 0.2]); const alca = (l, larg, alt) => loft('alcas', 'couro', l.map((k, i) => { const a = dx(l[Math.max(0, i - 1)]), b = dx(l[Math.min(l.length - 1, i + 1)]), t = b.sub(a).normalize(), u = X.clone().addScaledVector(t, -t.x).normalize(), n = t.clone().cross(u).normalize(), c = dx(k); if (n.y + n.z < 0) n.negate(); return [[[-1, 0], [-0.8, 1], [0.8, 1], [1, 0], [1, -1.4], [-1, -1.4]].map(([x, y]) => c.clone().addScaledVector(u, x * larg / ESC).addScaledVector(n, y * alt / ESC)), T2]; }));
  alca([[68, 262, -74], [71, 256, -52], [72, 253, -20], [71, 257, 8], [69, 267, 32], [66, 280, 50], [64, 296, 62]], 10.6, 4.4); alca([[69.4, 262.5, 30], [67.6, 270, 43], [66.8, 276, 50]], 7.6, 8); alca([[66, 280, 54], [65, 287, 60], [64.4, 291, 63]], 7.6, 8);
  const couro = tris.length; latao(0.59, 0, 0.1); { const [e, u, v] = base(V(0.3, 0.45, 0.84)), o = dx([63.5, 299, 68]); moldura('alcas', 'fivela', [[-9, -8], [9, -8], [9, 8], [-9, 8]].map(([a, b]) => [[1, 2.4], [0.6, 2.4], [0.6, -2], [1, -2]].map(([k, h]) => o.clone().addScaledVector(v, a * k / ESC).addScaledVector(u, b * k / ESC).addScaledVector(e, h / ESC))), T2); }
  for (const t of tris.slice(couro)) t.zona = 'metal';
  for (const n of Object.keys(RODAS)) roda(n);
  const equipamento = tris.splice(antes); estado.folha = null;

  // ---------- pés: desenhados na pose T, apontados para a frente (u para fora, h do chão, v para a ponta), em pixels ----------
  const Fo = onde('Foot'); Fo.x -= CX; const pe = (u, h, v) => V(Fo.x + u / ESC, h / ESC, Fo.z + v / ESC);
  const fatia = (v, a, h0, h1, w, { q = 0.6, t = 0.7, sobe = 0, u = 0 } = {}) => [[[-1, 0], [-1, q], [-t, 1], [t, 1], [1, q], [1, 0]].map(([x, y]) => pe(u + x * a, h0 + y * (h1 - h0), v + y * sobe)), w];
  breu(0.2); loft('pe', 'miolo', [fatia(-26, 20, 6, 56, 'Foot'), fatia(-6, 21, 7, 74, 'Foot'), fatia(26, 21, 7, 62, 'Foot'), fatia(56, 21, 8, 38, 'Foot:.6 ToeBase:.4')]);
  loft('pe', 'miolo', [oct(0, 948, 0, 17, 14, 'Leg:.8 Foot:.2'), oct(0, 976, 0, 21, 21, 'Foot:.6 Leg:.4'), oct(0, 1000, 0, 22, 25, 'Foot')].map(([l, w]) => [l.map((p) => V(p.x + Fo.x, p.y, p.z + Fo.z)), w])); ferro(0.3); for (const u of [-9, 0, 9]) loft('pe', 'feixe', [[60, -19], [72, -21], [86, -20]].map(([h, v]) => [OITO(0.5).map(([a, b]) => pe(u + a * 4.6, h, v + b * 5)), h > 80 ? 'Foot:.5 Leg:.5' : 'Foot']));
  // salto e calcanhar
  latao(0.52, 0, 0.22); loft('pe', 'sola', [fatia(-41, 24, 2, 17, 'Foot', { q: 0.85, t: 0.92 }), fatia(-37, 28.5, 0, 19, 'Foot', { q: 0.85, t: 0.92 }), fatia(3, 28.5, 0, 19, 'Foot', { q: 0.85, t: 0.92 }), fatia(6, 25, 3, 16, 'Foot', { q: 0.85, t: 0.92 })]);
  latao(0.55, 0.02, 0.18); loft('pe', 'calcanhar', [[-38, 24, 15, 46], [-36, 26, 15, 55], [-19, 26.5, 15, 50], [-6, 26.5, 15, 39], [2, 26.5, 15, 22]].map(([v, a, h0, h1]) => fatia(v, a, h0, h1, 'Foot', { t: 0.72, q: 0.7, sobe: v < -35 ? 6 : 0 })));
  latao(0.52, 0, 0.22); loft('pe', 'reforco', [[-12, 24, 16, 47], [-6, 25.5, 16, 47], [8, 25.5, 14, 36], [14, 24, 14, 26]].map(([v, a, h0, h1]) => fatia(v, a, h0, h1, 'Foot', { t: 0.75 })));
  // ponte, sola da frente e biqueira de topo chato
  latao(0.5, 0, 0.24); loft('pe', 'peito', [fatia(17, 25, 11, 26, 'Foot'), fatia(40, 27, 10, 42, 'Foot:.8 ToeBase:.2'), fatia(64, 27, 6, 41, 'Foot:.4 ToeBase:.6'), fatia(74, 27, 6, 40, 'Foot:.2 ToeBase:.8')]);
  latao(0.52, 0, 0.22); loft('pe', 'sola', [fatia(39, 27, 2, 14, 'Foot:.7 ToeBase:.3', { q: 0.85, t: 0.93 }), fatia(43, 30, 0, 17, 'Foot:.6 ToeBase:.4', { q: 0.85, t: 0.93 }), fatia(106, 32, 0, 17, 'ToeBase', { q: 0.85, t: 0.93 }), fatia(128, 23, 0, 16, 'ToeBase', { q: 0.85, t: 0.93 }), fatia(131, 19, 3, 13, 'ToeBase', { q: 0.85, t: 0.93 })]);
  latao(0.57, 0.02, 0.14); loft('pe', 'bico', [fatia(67, 27, 13, 38, 'Foot:.3 ToeBase:.7', { t: 0.66 }), fatia(71, 29.5, 13, 45, 'Foot:.2 ToeBase:.8', { t: 0.6 }), fatia(107, 28.5, 13, 36, 'ToeBase', { t: 0.62 }), fatia(122, 22, 13, 24, 'ToeBase', { t: 0.68 }), fatia(126, 19, 13, 17, 'ToeBase', { t: 0.72 })]);
  // cinta do peito do pé: chapa dobrada que cai dos dois lados
  latao(0.59, 0, 0.1); { const f = (k, h, v) => [[[-31, 40, 18], [-28, 52, 32], [-15, 70, 48], [15, 70, 48], [28, 52, 32], [31, 40, 18]].map(([u, y, z]) => pe(u * k, y + h, z + v)), 'Foot'], g = (k, h, v) => [[[-31, 23, 46], [-29, 34, 58], [-15, 52, 74], [15, 52, 74], [29, 34, 58], [31, 23, 46]].map(([u, y, z]) => pe(u * k, y + h, z + v)), 'Foot:.8 ToeBase:.2']; loft('pe', 'cinta', [f(0.92, -5, -1), f(1, 0, 0), g(1, 0, 0), g(0.92, -6, -1)]); }

  // ---------- mãos: abertas na pose T; o jogo fecha os dedos pelo esqueleto ----------
  const H = onde('Hand'); H.x -= CX; const u = (a, b, c) => V(H.x + a / ESC, H.y + b / ESC, H.z + c / ESC), fat = (a, l, w = 'Hand') => [l.map(([c, b]) => u(a, b, c)), w];
  const palma = (k, e) => [[27 * k, 7 * e], [20 * k, 11 * e], [-20 * k, 11 * e], [-28 * k, 7 * e], [-28 * k, -6 * e], [-20 * k, -11 * e], [20 * k, -11 * e], [27 * k, -6 * e]];
  breu(0.22); loft('mao', 'mao', [fat(2, palma(0.72, 0.9), 'Hand:.8 ForeArm:.2'), fat(9, palma(0.88, 1)), fat(43, palma(1, 0.9)), fat(48, palma(0.93, 0.7))]);
  latao(0.56, 0.2, 0.16); loft('mao', 'costas', [[4, 0.97], [11.5, 1.02], [14.5, 0.95]].map(([b, k]) => [[[3, 25], [5, 27], [43, 31.5], [46, 29.5], [46, -30], [43, -32], [5, -26.5], [3, -24]].map(([a, c]) => u(25 + (a - 25) * k, b, c * k)), 'Hand']));
  latao(0.63); for (const c of [20, -19]) volume('mao', 'rebite', [[12, 3], [16.4, 3], [17.6, 1.7]].map(([b, r]) => [u(12, b, c), r / ESC, r / ESC, 'Hand']), X, Z, { perfil: CIRC(6) });
  // dedos: nó redondo, falanges em luva e a garra pontuda, cada uma presa a um osso só
  const segmento = (peca, tag, A, d, U, W, comp, g0, g1, w, ponta) => { const at = (t) => A.clone().addScaledVector(d, t / ESC); volume(peca, tag, (ponta ? [[0.5, g0 * 0.8], [2, g0], [comp * 0.5, g0 * 0.82], [comp - 4, g0 * 0.42], [comp, 0.8]] : [[0.5, g0 * 0.8], [2, g0], [comp - 2.4, g1 * 1.03], [comp - 0.6, g1 * 0.84]]).map(([t, r]) => [at(t), r / ESC, r / ESC, w]), U, W, { perfil: OITO(0.42) }); };
  const junta = (A, U, r, w) => { ferro(0.3); volume('mao', 'junta', [-r * 0.9, r * 0.9].map((h) => [A.clone().addScaledVector(U, h / ESC), r * 0.78 / ESC, r * 0.78 / ESC, w]), X, U.clone().cross(X).normalize(), { perfil: CIRC(6) }); };
  for (const [n, k, t] of MAO.dedos) {
    let a = NO_; const c = k * PASSO, g = 6.5 * (n === 'Pinky' ? 0.9 : 1), f = FALANGE.map((v) => v * t);
    latao(0.6, 0, 0.1); volume('mao', 'no', [[2, 6.2], [15.4, 6.4], [17.4, 5]].map(([b, r]) => [u(a - 4, b, c), r / ESC, r / ESC, `Hand${n}1:.4 Hand:.6`]), X, Z, { perfil: CIRC(8) });
    for (let i = 0; i < 3; i++) { const w = `Hand${n}${i + 1}`; if (i) junta(u(a, 1, c), Z, g * 0.9, w); latao([0.57, 0.53, 0.55][i], 0, [0.14, 0.18, 0.24][i]); segmento('mao', 'dedo', u(a, 1, c), X, Z, Y, f[i], g * [1, 0.94, 0.9][i], g * [0.98, 0.92, 0][i], w, i === 2); a += f[i]; }
  }
  { const P = MAO.polegar.map((q) => V(...q)), d = V(...MAO.aberto).normalize(), q = quadro(d), U = V(), W = V(), E = V(); q.extractBasis(E, U, W); let A = V(H.x, H.y, H.z).add(P[0]); breu(0.2); rocha('mao', 'base', [u(4, 5, 16), u(4, -8, 16), u(24, 5, 24), u(24, -9, 20), u(12, 3, 32), u(12, -10, 31), u(22, -2, 34), u(22, -12, 32)], 'Hand:.6 HandThumb1:.4');
    for (let i = 0; i < 3; i++) { const c = P[i + 1].clone().sub(P[i]).length() * ESC, w = `HandThumb${i + 1}`; if (i) junta(A, W, 6.2, w); latao([0.57, 0.53, 0.55][i], 0, [0.14, 0.18, 0.24][i]); segmento('mao', 'dedo', A, d, W, U, i === 2 ? c + 3 : c, [8.6, 7.4, 6.8][i], [8.4, 7.2, 0][i], w, i === 2); A = A.clone().addScaledVector(d, c / ESC); } }
  estado.corta = null; estado.mix = null;

  // ---------- luzes: lentes dos olhos, numa peça à parte ----------
  const n0 = tris.length; estado.folha = daFolha; estado.zona = 'olho';
  disco('cabeca', 'olho', OLHO, NO, [[10, 11.8], [14.4, 11.8], [15.4, 7]], 'Head', { n: 16 }); for (const t of tris.slice(n0)) for (let i = 0; i < 3; i++) t[i] = { ...t[i], borda: true };
  const luzes = tris.splice(n0); estado.folha = null;

  // o traço usa os blocos inteiros, antes de sumirem as faces escondidas, na pose em que foram desenhados
  const SLOT = /^(engrenagens|canos|alcas)$/, naFolha = criarPose(M), daCostas = tris.filter((t) => t.peca === 'canos'), resto = tris.filter((t) => t.peca !== 'canos'); equipamento.push(...daCostas); tris.splice(0, tris.length, ...resto);
  const inteiros = [...tris, ...equipamento].filter((t) => !/ponteiro|risco/.test(t.tag) && !(t.tag === 'feixe' && /^pe/.test(t.peca))).map((t) => Object.assign([...t], { vol: t.vol, zona: t.zona, peca: t.peca, tag: t.tag, gira: t.peca === 'engrenagens', ombro: /^braco/.test(t.peca), membro: /^(mao|antebraco)/.test(t.peca) ? (t[0].p.x > CX ? 1 : 2) : 0 }));
  naFolha.marca(inteiros);
  const tracos = tracar(inteiros, { junto: (a, b) => a.gira === b.gira && (a.membro === b.membro || a.ombro || b.ombro), slot: (t) => (SLOT.test(t.peca) ? t.peca : null), largura: (a, b) => (a.peca === 'cabeca' || /mostrador|rebite|dedo|junta|manometro|parafuso/.test(a.tag + b.tag) ? 0.5 : /gomo|feixe|cubo|eixo|friso|cinta|tornozelo|disco|medalha/.test(a.tag + b.tag) ? 0.65 : 0.95), abreDir: naFolha.abreDir });
  esconder(tris);
  const corpo = tris.length; tris.push(...equipamento); facetar(tris, 17); alisar(tris, (t) => LISO.test(t.tag) && !/^pe[ED]/.test(t.peca) && (t.baixo ? 'baixo' : 'liso')); sombrear(tris); pincelar(tris, naFolha, (t) => /cranio|ombro|couraca|manga|manopla|coxa$|canela$|cano|cotovelo/.test(t.tag));
  facetar(luzes, 12); for (const t of luzes) for (let i = 0; i < 3; i++) t[i] = { ...t[i], uv: [0.5, 0.5], ao: 1 };
  if (process.env.CONTA) { const c = {}; for (const t of [...tris, ...tracos]) { const k = t.zona === 'tinta' ? 'TRAÇO' : `${t.peca.replace(/[ED]$/, '')}.${t.tag}`; c[k] = (c[k] || 0) + 1; } console.log(Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 40).map((q) => q.join(' ')).join(', ')); }
  return { corpo: tris.slice(0, corpo), equipamento: tris.slice(corpo), tracos, luzes };
}
