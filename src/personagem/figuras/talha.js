// Ferramentas de escultura das figuras gigantes: tudo é maciço e facetado, com um tom por face e contorno a tinta.
import * as T from 'three';
import { ConvexGeometry } from 'three/examples/jsm/geometries/ConvexGeometry.js';
import { V, TAU, RAD, limita, mola, LUZ, proprio, pinta, chapado, casca } from '../palco.js';

/** Paleta a partir da energia do conjunto: do fundo quase preto ao claro quase branco, sempre no mesmo tom. */
export function paleta(energia) {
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

/** Bloco lascado: o menor volume que embrulha os pontos. `em`, `gira` (graus) e `escala` valem antes da pintura, para a luz bater certo. */
export function casco(pts, cor, { op, em = [0, 0, 0], gira = [0, 0, 0], escala = [1, 1, 1] } = {}) { const g = new ConvexGeometry(pts.map((p) => V(...p))); g.scale(...escala); g.rotateX(gira[0] * RAD); g.rotateY(gira[1] * RAD); g.rotateZ(gira[2] * RAD); g.translate(...em); return pintada(g, cor, op); }
/** Acaso repetível: a mesma pedra sai sempre igual. */
export const sorte = (i) => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
/** Pontos de uma caixa de cantos quebrados. [w, h, d]: metade de cada lado; `b`: o bisel; `torto`: quanto cada canto foge do lugar. */
export const quina = ([w, h, d], b = 0.12, torto = 0, s = 1) => { const P = []; let n = s * 31; const j = () => (sorte(n++) - 0.5) * 2 * torto; for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) { const a = j(), c = j(), e = j(); P.push([x * w + a, y * (h - b) + c, z * (d - b) + e], [x * (w - b) + a, y * h + c, z * (d - b) + e], [x * (w - b) + a, y * (h - b) + c, z * d + e]); } return P; };
/** Os mesmos pontos, dos dois lados. */
export const dosLados = (P) => [...P, ...P.map(([x, y, z]) => [-x, y, z])];
/** Tubo facetado por uma curva. `r(t)`: raio de 0 (começo) a 1 (fim); os anéis alternam, e o tubo fica com cara de talhado. */
export function tubo(pts, r, cor, { N = 8, lados = 6, op, achata = 1, gomo = 0.07 } = {}) {
  const c = new T.CatmullRomCurve3(pts.map((q) => V(...q))), P = [], tri = [], u = V(); for (let i = 0; i <= N; i++) { const t = i / N, p = c.getPoint(t), d = c.getTangent(t).normalize(); if (!i) u.copy(Math.abs(d.x) < 0.9 ? V(1, 0, 0) : V(0, 0, 1)); u.addScaledVector(d, -u.dot(d)).normalize(); const w = d.clone().cross(u), x = Math.max(0.002, r(t)) * (1 + (i % 2 ? gomo : -gomo)); P.push(Array.from({ length: lados }, (_, j) => { const a = (j + 0.5 * (i % 2)) / lados * TAU; return p.clone().addScaledVector(u, Math.cos(a) * x).addScaledVector(w, Math.sin(a) * x * achata); })); }
  for (let i = 0; i < N; i++) for (let j = 0; j < lados; j++) { const a = P[i][j], b = P[i][(j + 1) % lados], d = P[i + 1][j], e = P[i + 1][(j + 1) % lados]; tri.push(a, b, d, b, e, d); }
  for (const [anel, vira] of [[P[0], true], [P[N], false]]) for (let j = 1; j < lados - 1; j++) tri.push(anel[0], ...(vira ? [anel[j + 1], anel[j]] : [anel[j], anel[j + 1]])); return pintada(new T.BufferGeometry().setFromPoints(tri), cor, op);
}
/** Chapa recortada: contorno [x, y] com espessura e bisel. */
export function chapa(pts, cor, { fundo = 0.1, bisel = 0.05, op, em = [0, 0, 0], gira = [0, 0, 0] } = {}) { const s = new T.Shape(pts.map((p) => new T.Vector2(...p))), g = new T.ExtrudeGeometry(s, { depth: Math.max(0.001, fundo - bisel * 2), bevelEnabled: bisel > 0, bevelThickness: bisel, bevelSize: bisel, bevelOffset: -bisel, bevelSegments: 1, steps: 1 }); g.translate(0, 0, -fundo / 2 + bisel); g.rotateX(gira[0] * RAD); g.rotateY(gira[1] * RAD); g.rotateZ(gira[2] * RAD); g.translate(...em); return pintada(g, cor, op); }
/** Geometria comum já com normais de contorno, para as peças que se repetem. */
const pronta = (g) => { if (!g.attributes.normal) g.setAttribute('normal', new T.Float32BufferAttribute(macias(g.attributes.position.array), 3)); return g; };

/** A bancada onde uma figura é montada: o grupo que sobe do chão, as peças com contorno, os olhos e o que toda figura faz ao nascer e ao sumir. */
export function bancada(fx, raiz, k, { escala = 1, tinta = '#07040f' } = {}) {
  const corpo = new T.Group(), fig = new T.Group(), telas = []; fig.scale.setScalar(escala); corpo.add(fig); raiz.add(corpo);
  const veste = (m) => { proprio(m); m.castShadow = true; m.frustumCulled = false; telas.push(m); return m; };
  return { corpo, fig,
    peca(g, larg = 0.03, onde = fig) { pronta(g); const m = veste(new T.Mesh(g, chapado())); if (larg) m.add(casca(g, larg, tinta)); onde.add(m); return m; },
    /** Muitas cópias da mesma peça, cada uma com o seu contorno. `poe(i, matriz)`. */
    fileira(g, n, larg = 0.025, onde = fig) { pronta(g); const m = veste(new T.InstancedMesh(g, chapado(), n)), c = new T.InstancedMesh(g, casca(g, larg, tinta).material, n); c.instanceMatrix = m.instanceMatrix; c.frustumCulled = false; m.add(c); onde.add(m); return m; },
    aceso(g, cor, onde = fig, op = {}) { const m = proprio(new T.Mesh(g, new T.MeshBasicMaterial({ color: cor, fog: false, side: T.DoubleSide, ...op }))); m.frustumCulled = false; onde.add(m); return m; },
    brilho(onde, em, cor = k.meio, lados = 4) { const g = proprio(new T.Mesh(new T.CircleGeometry(1, lados), fx.luz({ color: cor, opacity: 0 }))); g.position.set(...em); g.renderOrder = 6; onde.add(g); return g; },
    mundo(o, v = V()) { o.updateWorldMatrix(true, false); return v.applyMatrix4(o.matrixWorld); },
    /** No escuro até abrir; no fim, apaga. */
    acende(q, nasce, some, piso = 0.2) { const c = (piso + (1 - piso) * limita(q + 0.12 * nasce)) * (0.45 + 0.55 * some); for (const m of telas) m.material.color.setScalar(c); },
    /** Sobe do chão curvada, estala ao abrir e afunda ao sumir. */
    sobe({ nasce, murcha, relogio, treme }, q, { alto, funda = 1.7, curva = 0.12, frente = 0.32, forte = 0, cai = 1.4, abaixo = 0.72 }) { const T_ = treme + forte * 2; corpo.position.set(Math.sin(relogio * 57) * 0.02 * T_, -funda + (alto + funda) * (0.8 * nasce + 0.2 * q) + 0.05 * Math.sin(relogio * 1.8) - murcha * cai, -0.2 + frente * q); corpo.rotation.set(curva * (1 - q) + 0.02 * Math.sin(relogio * 1.3), 0, Math.sin(relogio * 43) * 0.01 * T_); corpo.scale.setScalar(Math.max(1e-4, (abaixo + (1 - abaixo) * q) * limita(nasce * 3) * (1 - 0.5 * murcha))); },
  };
}
/** Tinta de um material: clareia para cima, e o que olha para baixo pega a cor da energia que vem do chão. */
export const materia = (escuro, claro, k, { de = -1.6, ate = 1.4, piso = 0.25, luz = 0.5 } = {}) => { const a = new T.Color(escuro), b = new T.Color(claro); return (m, tom, c, op = 1, n) => { const t = limita((m.y - de) / (ate - de)); c.copy(a).lerp(b, piso + (1 - piso) * t).multiplyScalar(tom * op); c.lerp(k.meio, limita(-n.y * 0.6 - 0.1) * luz * (1.05 - t)); }; };
export const passa = (a, b, k) => a + (b - a) * k;

/** Gomos escuros que rodam em volta do pé da figura. Devolve a função que os move. */
export function bruma(raiz, k, aco, noite, NN = 44, larg = 1, luz = 0.16) {
  const gomo = pintada((() => { const g = new T.IcosahedronGeometry(1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), q = 1 + 0.16 * Math.sin(x * 7.1 + y * 3.3) * Math.cos(z * 6.3 - y * 4.1); p.setXYZ(i, x * q, y * q, z * q); } return g; })(), (m, tom, c, op, n) => { c.copy(noite).lerp(aco, 0.04 + 0.3 * limita(n.y * 0.7 + 0.35)).multiplyScalar(0.55 + 0.5 * tom); c.lerp(k.meio, luz * limita(-n.y * 1.5 + 0.2)); });
  const nuvem = proprio(new T.InstancedMesh(gomo, chapado(), NN)), gomos = Array.from({ length: NN }, (_, i) => ({ a: i / NN * TAU * 3, r: (0.7 + 1.35 * Math.random()) * larg, y: Math.random() * 0.62, s: 0.2 + Math.random() * 0.27, w: 0.5 + Math.random() * 0.5, g: Math.random() * 6 })), O = new T.Object3D(); nuvem.frustumCulled = false; raiz.add(nuvem);
  return (relogio, nasce, q, some) => { gomos.forEach((c, i) => { const s = c.s * limita(nasce * 2 - i / NN * 0.7) * some * (1 + 0.08 * Math.sin(relogio * 2 + c.g)), a = c.a + relogio * c.w; O.position.set(Math.cos(a) * c.r * (1 + 0.25 * q), 0.35 + c.y * (0.6 + 0.5 * q), Math.sin(a) * c.r * 0.7 - 0.45); O.rotation.set(c.g, relogio * 0.5 + c.g, 0); O.scale.set(s * 1.6, s * 0.85, s * 1.3); O.updateMatrix(); nuvem.setMatrixAt(i, O.matrix); }); nuvem.instanceMatrix.needsUpdate = true; };
}
