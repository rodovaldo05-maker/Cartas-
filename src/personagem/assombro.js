// As figuras gigantes das provocações: cada lutador tem a sua, e ela nasce atrás dele, abre e amedronta o rival. A hora de cada coisa e o cenário em volta vêm de ./palco.js.
// Tudo é maciço e facetado, com um tom por face e contorno a tinta. Cada figura devolve { cores, estala, anda } e, se quiser, `marcos`: [segundo, o que acontece].
import * as T from 'three';
import { V, TAU, RAD, limita, mola, LUZ, proprio, pinta, chapado, hex, casca } from './palco.js';

/** Paleta a partir da energia do conjunto: do fundo quase preto ao claro quase branco, sempre no mesmo tom. */
function paleta(energia) {
  const h = {}; new T.Color(energia).getHSL(h, T.SRGBColorSpace); const s = Math.min(0.95, h.s), cor = (dh, ks, l) => new T.Color().setHSL((h.h + dh + 1) % 1, s * ks, l, T.SRGBColorSpace);
  return { sombra: cor(0.01, 0.8, 0.09), fundo: cor(0.01, 0.75, 0.15), meio: cor(0.02, 0.92, 0.5), ponta: cor(0, 1, 0.68), claro: cor(-0.02, 1, 0.86) };
}
/** Escultura simétrica: `pts` { nome: [x ≥ 0, y, z] } e faces 'a b c d +.04' (tom a mais). O outro lado é espelhado. `cor(centro, tom)` pinta cada triângulo. */
export function escultura(pecas, cor) {
  const P = [], C = [], a = V(), b = V(), n = V(), m = V(), c = new T.Color();
  const tri = (p, q, r, dentro, mais, op) => { a.copy(q).sub(p); b.copy(r).sub(p); n.crossVectors(a, b); if (n.lengthSq() < 1e-10) return; n.normalize(); m.copy(p).add(q).add(r).divideScalar(3); let inv = false; if (n.dot(b.copy(m).sub(dentro)) < 0) { n.negate(); inv = true; } const l = n.dot(LUZ), tom = (l > 0.8 ? 1.25 : l > 0.5 ? 0.95 : l > 0.1 ? 0.66 : 0.42) + mais * 2.2; cor(m, tom, c, op, n); for (const v of inv ? [p, r, q] : [p, q, r]) { P.push(v.x, v.y, v.z); C.push(c.r, c.g, c.b); } };
  for (const [pts, faces, dentro, op] of pecas) { const o = V(...dentro); for (const s of [1, -1]) for (const f of faces) { const l = f.split(' '), mais = +(l.find((q) => /^[+-]/.test(q)) || 0), v = l.filter((q) => !/^[+-]/.test(q)).map((q) => V(pts[q][0] * s, pts[q][1], pts[q][2])); for (let i = 1; i < v.length - 1; i++) tri(v[0], v[i], v[i + 1], o, mais, op); } }
  const g = pinta(P, C); g.setAttribute('normal', new T.Float32BufferAttribute(macias(P), 3)); return g;
}
/** Normais médias por canto, para o contorno a tinta não abrir nas quinas. */
function macias(P) { const soma = new Map(), N = new Float32Array(P.length), a = V(), b = V(), c = V(), k = (i) => `${Math.round(P[i] * 500)},${Math.round(P[i + 1] * 500)},${Math.round(P[i + 2] * 500)}`; for (let i = 0; i < P.length; i += 9) { a.fromArray(P, i); b.fromArray(P, i + 3).sub(a); c.fromArray(P, i + 6).sub(a); b.cross(c).normalize(); for (let j = 0; j < 9; j += 3) { const q = k(i + j), s = soma.get(q); if (s) s.add(b); else soma.set(q, b.clone()); } } for (let i = 0; i < P.length; i += 3) { const s = soma.get(k(i)); a.copy(s).normalize(); N[i] = a.x; N[i + 1] = a.y; N[i + 2] = a.z; } return N; }
/** Junta geometrias já coloridas numa só. */
export function emenda(...gs) { const P = [], C = []; for (const g of gs) { P.push(...g.attributes.position.array); C.push(...g.attributes.color.array); g.dispose(); } const g = pinta(P, C); g.setAttribute('normal', new T.Float32BufferAttribute(macias(P), 3)); return g; }
/** Geometria comum do three pintada face a face com `cor(centro, tom, c, op, normal)`. */
export function pintada(geo, cor, op) { const q = geo.index ? geo.toNonIndexed() : geo, p = q.attributes.position, P = [], C = [], a = V(), b = V(), d = V(), n = V(), m = V(), c = new T.Color(); for (let i = 0; i < p.count; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); d.fromBufferAttribute(p, i + 2); n.copy(b).sub(a).cross(m.copy(d).sub(a)); if (n.lengthSq() < 1e-12) continue; n.normalize(); m.copy(a).add(b).add(d).divideScalar(3); const l = n.dot(LUZ); cor(m, l > 0.8 ? 1.25 : l > 0.5 ? 0.95 : l > 0.1 ? 0.66 : 0.42, c, op, n); for (const v of [a, b, d]) { P.push(v.x, v.y, v.z); C.push(c.r, c.g, c.b); } } return pinta(P, C); }

// ---------- Trovão Negro: a caveira da ombreira, do tamanho de uma casa ----------
// Pontos em pixels da folha dele, os mesmos do modelo (scripts/corpo-trovao.mjs): [para a frente, para baixo, para o lado].
const K = 0.0142, cav = ([u, y, c]) => [c * K * 1.16, (252 - y) * K, (u - 160) * K], CAVEIRA = {
  cranio: [{ t0: [124, 188, 0], t1: [126, 196, 36], t2: [128, 220, 60], a0: [164, 184, 0], a1: [162, 193, 32], a2: [156, 214, 57], f0: [196, 204, 0], f1: [197, 206, 20], f2: [190, 210, 44], f3: [180, 218, 58], b0: [209, 221, 0], b1: [212, 227, 10], b2: [207, 208, 43], b3: [190, 215, 57], n0: [214, 231, 0], n1: [212, 235, 7], h1: [217, 250, 11], h2: [217, 250, 0], e1: [205, 231, 14], e2: [200, 214, 43], e3: [186, 226, 52], e4: [192, 243, 42], e5: [203, 243, 21], z1: [204, 249, 33], z2: [180, 240, 65], z3: [146, 246, 76], z4: [172, 256, 60], z5: [196, 262, 40], m0: [221, 262, 0], m1: [219, 262, 18], m2: [206, 264, 33], o: [176, 232, 32] },
    ['t0 t1 a1 a0 +.06', 't1 t2 a2 a1 -.04', 'a0 a1 f1 f0 +.12', 'a1 a2 f3 f2 f1 +.04', 'f0 f1 b1 b0 +.02', 'f1 f2 b2 b1 +.06', 'f2 f3 b3 b2 +.02', 'b0 b1 n1 n0 +.12', 'b1 e1 e5 n1 +.02', 'n1 e5 z1 h1 +.04', 'e5 e4 z1 +.08', 'e4 e3 z2 z1 +.08', 'e3 b3 z2 +.02', 'b3 f3 a2 z2 -.02', 'a2 t2 z3 z2 -.06', 'z2 z3 z4 +.02', 'z1 z2 z4 z5 -.12', 'h1 z1 m2 m1 -.02', 'z1 z5 m2 -.1', 'h2 h1 m1 m0 +.06']],
  orbita: [['b1 b2 e1', 'b2 e2 e1', 'b2 b3 e2', 'b3 e3 e2', 'e1 e2 o', 'e2 e3 o', 'e3 e4 o', 'e4 e5 o', 'e5 e1 o']],
  mandibula: [{ r0: [150, 258, 64], r1: [172, 258, 60], r2: [178, 284, 54], r3: [194, 298, 46], r4: [216, 304, 28], r5: [230, 303, 0], q0: [150, 300, 66], q1: [172, 316, 60], q2: [204, 318, 42], q3: [234, 320, 12], q4: [247, 342, 0], m: [234, 312, 0], n: [212, 312, 32], a: [138, 296, 66], b: [168, 316, 60], c: [200, 322, 42], d: [222, 332, 0], e: [148, 330, 62], f: [184, 336, 46], g: [216, 353, 0] },
    ['r0 r1 r2 q0 +.02', 'r2 r3 q1 q0 -.06', 'r3 r4 n +.12', 'r3 n q2 q1 -.02', 'r4 r5 m n +.14', 'n m q3 q2 -.02', 'm q4 q3 -.06', 'a b e +.0', 'b c f e -.04', 'c d g f -.08', 'q4 q3 d -.1', 'q3 q2 c d -.1']],
};
function caveira(fx, lut, A, raiz, k) {
  const aco = new T.Color('#74839e'), noite = new T.Color('#0d1428'), corpo = new T.Group(), fig = new T.Group(), ALTO = 2.95, ESC = 1.16, cores = [hex(k.meio), hex(k.ponta)];
  // o aço escurece para baixo; quem olha para a energia do chão fica azul
  const metal = (m, tom, c, op, n) => { const t = limita((m.y + 1.5) / 2.9); c.copy(noite).lerp(aco, 0.25 + 0.75 * t).multiplyScalar(tom * (op || 1)); c.lerp(k.meio, limita(-n.y * 0.6 - 0.1) * 0.5 * (1.05 - t)); }, breu = (m, tom, c) => c.copy(noite).multiplyScalar(0.35 + 0.5 * tom), osso = (m, tom, c) => c.copy(aco).lerp(k.claro, 0.55).multiplyScalar(0.42 + 0.6 * tom);
  const conv = (o) => Object.fromEntries(Object.entries(o).map(([n, q]) => [n, cav(q)])), dentro = cav([150, 236, 0]), C = conv(CAVEIRA.cranio[0]), M = conv(CAVEIRA.mandibula[0]);
  const chifre = (l, r, lados = 5) => { const c = new T.CatmullRomCurve3(l.map((q) => V(...cav(q)))), N = 6, P = [], tri = []; for (let i = 0; i <= N; i++) { const t = i / N, p = c.getPoint(t), d = c.getTangent(t), u = V(1, 0, 0).addScaledVector(d, -d.x).normalize(), w = d.clone().cross(u), x = r * K * (1 - t) ** 0.75 * (i % 2 ? 1.08 : 0.94); P.push(Array.from({ length: lados }, (_, j) => { const a = (j + 0.5 * (i % 2)) / lados * TAU; return p.clone().addScaledVector(u, Math.cos(a) * x).addScaledVector(w, Math.sin(a) * x); })); } for (let i = 0; i < N; i++) for (let j = 0; j < lados; j++) { const a = P[i][j], b = P[i][(j + 1) % lados], d = P[i + 1][j], e = P[i + 1][(j + 1) % lados]; tri.push(a, b, d, b, e, d); } return pintada(new T.BufferGeometry().setFromPoints(tri), (m, tom, q, op, n) => { metal(m, tom, q, 1.15, n); q.lerp(k.ponta, limita((m.y - 1.1) / 1.3) * 0.35); }); };
  const PONTAS = [[164, 118, 0], [128, 130, 60], [128, 130, -60]].map((q) => V(...cav(q)));
  const dente = ([u, y, c, l, r, sobe = 1]) => [1, -1].map((s) => { const g = new T.ConeGeometry(r * K * 1.15, l * K, 4, 1); if (sobe > 0) g.rotateX(Math.PI); g.translate(0, -sobe * l * K * 0.5, 0); const p = cav([u, y, c * s]); g.translate(...p); return pintada(g, osso); });
  const bola = (x, y, z, onde) => { const g = new T.IcosahedronGeometry(1, 1); g.scale(x * K * 1.16, y * K, z * K); g.translate(...cav(onde)); return g; };
  const cima = emenda(escultura([[C, CAVEIRA.cranio[1], dentro]], metal), escultura([[C, CAVEIRA.orbita[0], dentro]], breu), pintada(bola(68, 37, 46, [138, 222, 0]), metal, 0.7), pintada(bola(52, 40, 34, [146, 278, 0]), breu), chifre([[184, 212, 0], [198, 186, 0], [194, 158, 0], [164, 118, 0]], 19), chifre([[146, 226, 44], [152, 198, 60], [150, 168, 68], [128, 130, 60]], 18), chifre([[146, 226, -44], [152, 198, -60], [150, 168, -68], [128, 130, -60]], 18), ...[[217, 256, 20, 26, 6], [219, 258, 10.5, 15, 4.5], [220, 258, 3.6, 16, 4], [206, 260, 31, 14, 5]].flatMap(dente));
  const EIXO = cav([152, 262, 0]), baixo = emenda(escultura([[M, CAVEIRA.mandibula[1], cav([150, 306, 0])]], metal), ...[[226, 304, 4, 15, 4.4, -1], [224, 304, 13, 16, 4.6, -1], [218, 304, 23, 24, 6, -1], [202, 302, 36, 20, 6, -1]].flatMap(dente)); baixo.translate(0, -EIXO[1], -EIXO[2]);
  const mat = () => chapado(), peca = (g, larg = 0.03) => { const m = proprio(new T.Mesh(g, mat())); m.castShadow = true; m.frustumCulled = false; m.add(casca(g, larg, '#04060f')); return m; }, topo = peca(cima), queixo = peca(baixo); queixo.position.set(0, EIXO[1], EIXO[2]); fig.add(topo, queixo);
  // olhos: brasa facetada no fundo da órbita, com um clarão em cruz; garganta acesa por dentro
  const brasa = new T.MeshBasicMaterial({ color: k.claro, fog: false }), olhos = [1, -1].map((s) => { const o = proprio(new T.Mesh(new T.OctahedronGeometry(0.1, 0), brasa)), [x, y, z] = cav([188, 229, 31 * s]); o.position.set(x, y, z); o.scale.set(1.35, 0.8, 0.8); const g = proprio(new T.Mesh(new T.CircleGeometry(1, 4), fx.luz({ color: k.meio, opacity: 0.8 }))); g.position.set(x, y, z + 0.34); g.renderOrder = 6; fig.add(o, g); return { o, g }; });
  const garganta = proprio(new T.Mesh(new T.IcosahedronGeometry(0.42, 0), fx.luz({ color: k.meio, opacity: 0 }))); garganta.position.set(...cav([186, 284, 0])); garganta.renderOrder = 5; fig.add(garganta);
  fig.scale.setScalar(ESC); corpo.add(fig); raiz.add(corpo);
  // a nuvem de tempestade de onde ela sai: gomos escuros que rodam em volta do pescoço
  const NN = 44, gomo = pintada((() => { const g = new T.IcosahedronGeometry(1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), q = 1 + 0.16 * Math.sin(x * 7.1 + y * 3.3) * Math.cos(z * 6.3 - y * 4.1); p.setXYZ(i, x * q, y * q, z * q); } return g; })(), (m, tom, c, op, n) => { c.copy(noite).lerp(aco, 0.04 + 0.3 * limita(n.y * 0.7 + 0.35)).multiplyScalar(0.55 + 0.5 * tom); c.lerp(k.meio, 0.16 * limita(-n.y * 1.5 + 0.2)); }), nuvem = proprio(new T.InstancedMesh(gomo, mat(), NN)), gomos = Array.from({ length: NN }, (_, i) => ({ a: i / NN * TAU * 3, r: 0.7 + 1.35 * Math.random(), y: Math.random() * 0.62, s: 0.2 + Math.random() * 0.27, w: 0.5 + Math.random() * 0.5, g: Math.random() * 6 })), O = new T.Object3D(); nuvem.frustumCulled = false; raiz.add(nuvem);
  const mundo = (v) => { fig.updateWorldMatrix(true, false); return v.clone().applyMatrix4(fig.matrixWorld); }, chao = () => { const a = Math.random() * TAU, r = 1.3 + Math.random() * 1.9; return V(raiz.position.x + Math.cos(a) * r, 0.05, raiz.position.z + Math.sin(a) * r); }; let raio = 0, coroa = 0, rugiu = 0;
  return { corpo, cores: [hex(k.meio), hex(k.ponta), hex(k.claro), '#2a3656'], halo: { R: 2.35, fundo: -0.75 },
    // o céu responde ao punho erguido e o raio liga a caveira
    marcos: [[1.3, () => { const m = lut.b.osso('RightHand', V()); fx.raioDoCeu(m, cores); fx.som('trovao'); }]],
    estala() { rugiu = 1; for (const p of PONTAS) { const m = mundo(p); fx.raio(V(m.x + (Math.random() - 0.5) * 3, m.y + 7, m.z), m, { cores, larg: 0.17, dur: 0.4, ramos: 3, torto: 0.24 }); fx.clarao(m, cores[0], 1.1); } fx.escurece(0.45, 0.24); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, r = 3.2 + Math.random() * 1.4; fx.raio(V(lut.p.x, 0.06, lut.p.z), V(lut.p.x + Math.cos(a) * r, 0.06, lut.p.z + Math.sin(a) * r), { cores, larg: 0.12, dur: 0.5, ramos: 2, chao: true }); } },
    anda({ t, dt, relogio, nasce, aberto, x, murcha, treme, vivo }) {
      const q = aberto ? limita(mola(x)) : 0, some = 1 - murcha; rugiu = Math.max(0, rugiu - dt * 0.9);
      // sobe da nuvem no escuro, só com os olhos acesos; abre a boca, ruge e fica respirando raio; no fim morde e se desfaz
      corpo.position.set(Math.sin(relogio * 57) * 0.02 * (treme + rugiu * 2), -1.7 + (ALTO + 1.7) * (0.8 * nasce + 0.2 * q) + 0.06 * Math.sin(relogio * 1.8) - murcha * 1.4, -0.2 + 0.32 * q); corpo.rotation.set(0.12 * (1 - q) - 0.1 * rugiu + 0.03 * Math.sin(relogio * 1.3), 0.12 * Math.sin(relogio * 0.8), Math.sin(relogio * 43) * 0.012 * (treme + rugiu * 2)); corpo.scale.setScalar(Math.max(1e-4, (0.72 + 0.28 * q) * limita(nasce * 3) * (1 - 0.55 * murcha)));
      const boca = (aberto ? 27 * q + 3 * Math.sin(relogio * 24) * rugiu + 2.5 * Math.sin(relogio * 2.1) : 2) * (1 - limita(murcha * 5)); queixo.rotation.x = boca * RAD; const luzes = (0.4 * nasce + 0.6 * q) * some; for (const m of [topo, queixo]) m.material.color.setScalar(0.2 + 0.8 * limita(q + 0.12 * nasce)).multiplyScalar(0.5 + 0.5 * some);
      for (const { o, g } of olhos) { const f = 0.85 + 0.15 * Math.sin(relogio * 31); o.scale.set(1.35, 0.8, 0.8).multiplyScalar(Math.max(1e-4, luzes * (1 + 0.4 * rugiu))); g.scale.set(0.42, 0.2, 1).multiplyScalar(Math.max(1e-4, luzes * f * (1 + rugiu))); g.material.opacity = 0.75 * luzes; } garganta.material.opacity = 0.5 * q * some * (0.8 + 0.2 * Math.sin(relogio * 19)); garganta.rotation.y = relogio * 2;
      gomos.forEach((c, i) => { const s = c.s * limita(nasce * 2 - i / NN * 0.7) * some * (1 + 0.08 * Math.sin(relogio * 2 + c.g)), a = c.a + relogio * c.w; O.position.set(Math.cos(a) * c.r * (1 + 0.25 * q), 0.35 + c.y * (0.6 + 0.5 * q), Math.sin(a) * c.r * 0.7); O.rotation.set(c.g, relogio * 0.5 + c.g, 0); O.scale.set(s * 1.6, s * 0.85, s * 1.3); O.updateMatrix(); nuvem.setMatrixAt(i, O.matrix); }); nuvem.instanceMatrix.needsUpdate = true;
      if (!vivo || t < A.cresce * 0.8) return;
      if ((raio -= dt) < 0) { raio = aberto ? 0.12 : 0.17; const a = mundo(aberto ? PONTAS[Math.floor(Math.random() * 3)] : V((Math.random() - 0.5) * 1.6, -0.9, 0.4)); fx.raio(a, chao(), { cores, larg: 0.07, dur: 0.18, ramos: 1, torto: 0.28 }); }
      if (aberto && (coroa -= dt) < 0) { coroa = 0.07; const i = Math.floor(Math.random() * 2) + 1; fx.raio(mundo(PONTAS[0]), mundo(PONTAS[i]), { cores, larg: 0.06, dur: 0.12, torto: 0.34 }); }
    } };
}

export const FIGURAS = { caveira };

/** Recebe os efeitos já prontos e devolve a função que ergue a figura de `A.figura` atrás de um lutador. */
export function criarAssombro(fx, { ritual, atras, palco }) {
  return function assombro(lut, A) {
    const k = paleta(lut.b.cor.energia.value), raiz = atras(lut, A.longe), p0 = lut.p.clone().setY(0), F = FIGURAS[A.figura](fx, lut, A, raiz, k), cenario = palco(raiz, F.corpo, k, F.halo), pend = [...(F.marcos || [])]; let pulso = 0, gota = 0;
    return ritual(lut, A, raiz, { estala() {
      fx.clarao(lut.b.osso('Head', V()), hex(k.claro), 1.1); fx.clarao(V(0, 2.5, 0.2).applyMatrix4(raiz.matrixWorld), hex(k.ponta), 4.2); for (const [r, q, f] of [[3.4, 0.5, false], [6.5, 0.75, true], [9.2, 1, false]]) fx.anel(p0, hex(k.meio), 0.5, r, q, { chao: true, fino: f }); fx.racha(p0, 2.4, hex(k.meio)); fx.estilhaca(V(p0.x, 0.2, p0.z), 26, F.cores, { f: 9, cima: 1.6, t: 0.2, d: 0.6, g: 8, raio: 0.8, alonga: 0.8 }); F.estala?.();
    }, anda(e) {
      const { t, dt, vivo, aberto } = e; while (vivo && pend.length && t >= pend[0][0]) pend.shift()[1](); F.anda(e); cenario(e);
      if (!vivo || t < A.cresce * 0.8) return; // energia sobe do chão; a cada meio segundo um anel corre para dentro dele
      gota -= dt; while (gota < 0) { gota += 0.03; const a = Math.random() * TAU, r = 0.7 + Math.random() * 2; fx.estilhaca(V(p0.x + Math.cos(a) * r, 0.08, p0.z + Math.sin(a) * r), 1, F.cores, { f: 0.7, g: -3.2, cima: 2, d: 0.9, t: 0.08, raio: 0.05, alonga: 1.5 }); }
      if (t - pulso > 0.5) { pulso = t; fx.anel(p0, hex(k.meio), aberto ? 0.6 : 3.4, aberto ? 4.6 : 0.4, 0.55, { chao: true, fino: !aberto }); }
    } });
  };
}
