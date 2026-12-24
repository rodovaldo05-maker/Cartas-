// Formas facetadas com que se montam os enfeites. Medidas em metros, na pose T: +x = esquerda do personagem, +y = cima, +z = frente.
// Uma geometria pode dizer como corre o desenho da superfície (veio da madeira, fio da corda, nervura da folha):
// `userData.veio` = { o, d, e }: origem, direção e lado; ou já traz o atributo `_veio` pronto. Sem nada, vale o eixo mais comprido da forma.
import * as T from 'three';

export const PI = Math.PI, X = new T.Vector3(1, 0, 0), Y = new T.Vector3(0, 1, 0), Z = new T.Vector3(0, 0, 1);
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), dir = (x, y, z) => V(x, y, z).normalize(), mais = (p, d, k) => p.clone().addScaledVector(d, k);
export const arco = (n, de, ate, f) => Array.from({ length: n }, (_, i) => f(de + (ate - de) * (n === 1 ? 0.5 : i / (n - 1)), i));
export const lados = (f) => { f(1, 'Left'); f(-1, 'Right'); };
/** Sorteio que dá sempre o mesmo resultado para a mesma semente. */
export const sorte = (s) => { let q = s * 7919 + 13; return () => (q = (q * 16807) % 2147483647) / 2147483647; };
/** Duas direções perpendiculares a `d`. */
export function eixos(d, perto = Math.abs(d.y) > 0.9 ? Z : Y) { const w = d.clone().normalize(), u = perto.clone().addScaledVector(w, -perto.dot(w)).normalize(); return [u, w.clone().cross(u), w]; }
export const veio = (g, o, d, e) => { g.userData.veio = { o, d: d.clone().normalize(), e }; return g; };

const VIRA = new T.Quaternion();
/** Sólido de revolução em volta de `d`, a partir de `a`. `pts` = [raio, distância]. */
export function torno(a, d, pts, n = 6, giro = 0) { const w = d.clone().normalize(); return veio(new T.LatheGeometry(pts.map(([r, h]) => new T.Vector2(Math.max(r, 1e-4), h)), n).rotateY(giro).applyQuaternion(VIRA.setFromUnitVectors(Y, w)).translate(a.x, a.y, a.z), a, w); }
/** Vara de `a` até `b`. */
export const haste = (a, b, r0, r1 = r0, n = 6) => { const d = b.clone().sub(a), L = d.length(); return torno(a, d, [[0, 0], [r0, 0], [r1, L], [0, L]], n); };
export const cone = (a, d, L, r, n = 5) => torno(a, d, [[0, 0], [r, 0], [0, L]], n);
export const cristal = (a, d, L, r, n = 5) => torno(a, d, [[0, 0], [r * 0.72, 0], [r, L * 0.62], [r * 0.5, L * 0.86], [0, L]], n);
export const bola = (p, r, n = 0) => new T.IcosahedronGeometry(r, n).translate(p.x, p.y, p.z);
export const caixa = (o, u, v, a, b, c, bisel = 0.008) => chapa(o, u, v, [[-a / 2, -b / 2], [a / 2, -b / 2], [a / 2, b / 2], [-a / 2, b / 2]], c, bisel);
/** Pedregulho: esfera de poucas faces, amassada de um jeito diferente para cada semente. */
export function rocha(p, r, s = 1, achata = 1) {
  const g = new T.IcosahedronGeometry(1, 1), P = g.attributes.position, R = sorte(s), m = new Map();
  for (let i = 0; i < P.count; i++) { const k = [P.getX(i), P.getY(i), P.getZ(i)].map((x) => Math.round(x * 50)).join(); if (!m.has(k)) m.set(k, 0.8 + R() * 0.32); const q = m.get(k) * r; P.setXYZ(i, P.getX(i) * q + p.x, P.getY(i) * q * achata + p.y, P.getZ(i) * q + p.z); }
  return g;
}
/** Chapa de contorno `pts` ([u, v]) com espessura e quina chanfrada. O veio corre em `v`. */
export function chapa(o, u, v, pts, esp = 0.03, bisel = 0.008) {
  const n = u.clone().cross(v).normalize(), U = u.clone().normalize(), W = n.clone().cross(U), h = new T.Shape(pts.map(([x, y]) => new T.Vector2(x, y)));
  const g = new T.ExtrudeGeometry(h, { depth: esp, bevelEnabled: bisel > 0, bevelThickness: bisel, bevelSize: bisel, bevelSegments: 1, steps: 1 }).translate(0, 0, -esp / 2);
  return veio(g.applyMatrix4(new T.Matrix4().makeBasis(U, W, n).setPosition(o)), o, W, U);
}
/** Chapa curva: `f(s, t)` dá o ponto da superfície (s e t de 0 a 1); ela ganha espessura para dentro. */
export function casco(f, ns, nt, esp = 0.02) {
  const P = [], I = [], q = (i, j) => f(i / ns, j / nt), nor = (i, j) => { const a = q(Math.min(ns, i + 1), j).sub(q(Math.max(0, i - 1), j)), b = q(i, Math.min(nt, j + 1)).sub(q(i, Math.max(0, j - 1))); return a.cross(b).normalize(); };
  for (const lado of [0, 1]) for (let j = 0; j <= nt; j++) for (let i = 0; i <= ns; i++) P.push(...q(i, j).addScaledVector(nor(i, j), lado ? -esp : 0));
  const N = (ns + 1) * (nt + 1), a = (i, j, l) => l * N + j * (ns + 1) + i;
  for (let j = 0; j < nt; j++) for (let i = 0; i < ns; i++) { I.push(a(i, j, 0), a(i + 1, j, 0), a(i + 1, j + 1, 0), a(i, j, 0), a(i + 1, j + 1, 0), a(i, j + 1, 0)); I.push(a(i, j, 1), a(i + 1, j + 1, 1), a(i + 1, j, 1), a(i, j, 1), a(i, j + 1, 1), a(i + 1, j + 1, 1)); }
  const borda = (l) => { for (let k = 1; k < l.length; k++) { const [i, j] = l[k - 1], [m, n] = l[k]; I.push(a(m, n, 0), a(i, j, 0), a(i, j, 1), a(m, n, 0), a(i, j, 1), a(m, n, 1)); } };
  borda([...Array(ns + 1).keys()].map((i) => [i, 0])); borda([...Array(nt + 1).keys()].map((j) => [ns, j])); borda([...Array(ns + 1).keys()].map((i) => [ns - i, nt])); borda([...Array(nt + 1).keys()].map((j) => [0, nt - j]));
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); return g;
}
/** Tubo que segue os pontos `pts` e muda de grossura (`raios`: número, lista ou função de 0 a 1). Serve de chifre, galho, raiz, corda e cipó. `fecha`: emenda a ponta no começo. `liso`: passos de curva entre os pontos. */
export function tubo(pts, raios, { n = 5, fecha = false, liso = 0, achata = 1 } = {}) {
  if (liso) { const c = new T.CatmullRomCurve3(pts, fecha), k = (pts.length - (fecha ? 0 : 1)) * liso; pts = Array.from({ length: k + (fecha ? 0 : 1) }, (_, i) => c.getPoint(i / k)); }
  const N = pts.length, R = typeof raios === 'function' ? raios : (t) => { if (!Array.isArray(raios)) return raios; const q = t * (raios.length - 1), i = Math.min(raios.length - 2, Math.floor(q)); return raios[i] + (raios[i + 1] - raios[i]) * (q - i); };
  const A = []; let U = null, corre = 0;
  for (let i = 0; i <= N - (fecha ? 0 : 1); i++) {
    const p = pts[i % N], a = pts[fecha ? (i - 1 + N) % N : Math.max(0, i - 1)], b = pts[fecha ? (i + 1) % N : Math.min(N - 1, i + 1)], d = b.clone().sub(a).normalize(); if (i) corre += p.distanceTo(pts[i - 1]);
    U = (U || eixos(d)[0]).clone().addScaledVector(d, -(U || eixos(d)[0]).dot(d)).normalize(); const W = d.clone().cross(U), r = Math.max(0.0015, R(i / (N - (fecha ? 0 : 1))));
    A.push(Array.from({ length: n }, (_, k) => { const t = k / n * PI * 2, x = Math.cos(t) * r, y = Math.sin(t) * r * achata; return [mais(mais(p, U, x), W, y), [corre, x, y, 0]]; }));
  }
  const P = [], C = [], poe = (...q) => q.forEach(([p, c]) => { P.push(p.x, p.y, p.z); C.push(...c); });
  for (let i = 1; i < A.length; i++) for (let k = 0; k < n; k++) { const a = A[i - 1][k], b = A[i - 1][(k + 1) % n], c = A[i][(k + 1) % n], d = A[i][k]; poe(a, b, c, a, c, d); }
  if (!fecha) for (const [l, vira, p] of [[A[0], true, pts[0]], [A.at(-1), false, pts[N - 1]]]) { const m = [p, [l[0][1][0], 0, 0, 0]]; for (let k = 0; k < n; k++) { const q = (k + 1) % n; if (vira) poe(m, l[q], l[k]); else poe(m, l[k], l[q]); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('_veio', new T.Float32BufferAttribute(C, 4)); return g;
}
/** Malha a partir de uma lista de pontos, três por face. */
export const malhaDe = (P) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); return g; };
/** Argola com furo ao longo de `d`. */
export const argola = (p, d, r, e, n = 6, m = 4) => { const [u, w] = eixos(d); return tubo(Array.from({ length: n }, (_, i) => { const a = (i + 0.5) / n * PI * 2; return mais(mais(p, u, Math.cos(a) * r), w, Math.sin(a) * r); }), e, { n: m, fecha: true }); };
/** Cinta que segue o contorno `pts` (de `k.volta`): `perfil` = [altura, para fora] de baixo para cima, medidos na direção `d`. */
export function cinta(pts, c, d, perfil) {
  const N = pts.length, n = pts.map((p) => p.clone().sub(c).addScaledVector(d, -p.clone().sub(c).dot(d)).normalize()), P = [], M = perfil.length, at = (i, j) => mais(mais(pts[i % N], d, perfil[j][0]), n[i % N], perfil[j][1]);
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const q = (j + 1) % M, a = at(i, j), b = at(i + 1, j), e = at(i + 1, q), f = at(i, q); P.push(...a, ...b, ...e, ...a, ...e, ...f); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); return g;
}
/** Tora cortada: mostra os anéis nas duas pontas. */
export const tora = (a, d, L, r, n = 9) => { const w = d.clone().normalize(), g = torno(a, w, [[0, 0], [r * 0.94, 0], [r, L * 0.06], [r * 0.98, L * 0.94], [r * 0.92, L], [0, L]], n); g.userData.veio.centro = true; return g; };

// ---------- contornos de chapa ----------
export const LAMINA = (L, l) => [[-l, 0], [l, 0], [l * 1.1, L * 0.72], [0, L], [-l * 0.55, L * 0.8]];
export const FOLHA = (L, l) => [[-l * 0.18, 0], [l * 0.18, 0], [l * 0.9, L * 0.26], [l, L * 0.48], [l * 0.62, L * 0.78], [0, L], [-l * 0.62, L * 0.78], [-l, L * 0.48], [-l * 0.9, L * 0.26]];
export const PENA = (L, l) => [[-l * 0.4, 0], [l * 0.4, 0], [l, L * 0.34], [l * 0.7, L * 0.72], [0, L], [-l * 0.7, L * 0.72], [-l, L * 0.34]];
export const ESTRELA = (r, n = 6, k = 0.5) => Array.from({ length: n * 2 }, (_, i) => { const a = i / n * PI + PI / 2, q = i % 2 ? r * k : r; return [Math.cos(a) * q, Math.sin(a) * q]; });
export const HEXA = (r, n = 6) => Array.from({ length: n }, (_, i) => [Math.cos(i / n * 2 * PI + PI / 6) * r, Math.sin(i / n * 2 * PI + PI / 6) * r]);
export const engrenagem = (o, u, v, r, dentes = 8, esp = 0.03) => chapa(o, u, v, Array.from({ length: dentes * 4 }, (_, i) => { const a = (i + 0.5) / (dentes * 4) * PI * 2, q = i % 4 < 2 ? r : r * 0.78; return [Math.cos(a) * q, Math.sin(a) * q]; }), esp, 0.005);

// ---------- conjuntos de formas ----------
/** Folha solta: chapa fina com a ponta caída. */
export const folha = (p, d, n, L, l, esp = 0.008) => { const w = d.clone().normalize(), u = w.clone().cross(n).normalize(); return chapa(p, u, w, FOLHA(L, l * 1.06), esp + 0.005, 0); };
/** Galho com ramos: devolve a lista de tubos e chama `naPonta(p, d)` em cada ponta. */
export function galho(p, d, L, r, { ramos = 2, abre = 0.7, s = 1, naPonta = null, curva = 0.18, n = 5 } = {}) {
  const R = sorte(s), saida = [], cresce = (a, w, c, g, k) => {
    const [u, q] = eixos(w), m = mais(mais(mais(a, w, c * 0.5), u, (R() - 0.5) * c * curva), q, (R() - 0.5) * c * curva), b = mais(mais(mais(a, w, c), u, (R() - 0.5) * c * curva * 1.6), q, (R() - 0.5) * c * curva * 1.6), f = b.clone().sub(m).normalize();
    saida.push(tubo([a, m, b], [g, g * 0.8, k ? g * 0.52 : g * 0.3], { n })); if (!k) { naPonta?.(b, f); return; }
    const t0 = R() * 6; for (let i = 0; i < 2; i++) { const t = t0 + i * PI + (R() - 0.5), e = f.clone().addScaledVector(u, Math.cos(t) * abre).addScaledVector(q, Math.sin(t) * abre).normalize(); cresce(i ? m : b, e, c * (0.62 + R() * 0.2), g * (i ? 0.55 : 0.55), k - 1); }
  };
  cresce(p, d.clone().normalize(), L, r, ramos); return saida;
}
/** Elos de corrente de `a` até `b`, com barriga `cai`. */
export function corrente(a, b, elos, r, e, cai = 0) {
  const at = (t) => mais(a.clone().lerp(b, t), Y, -cai * 4 * t * (1 - t)), l = [];
  for (let i = 0; i < elos; i++) { const p = at((i + 0.5) / elos), d = at((i + 1) / elos).sub(at(i / elos)), c = d.length(), [u, w, q] = eixos(d), s = i % 2 ? u : w; l.push(tubo([[-0.62, 0], [-0.4, 0.5], [0.4, 0.5], [0.62, 0], [0.4, -0.5], [-0.4, -0.5]].map(([x, y]) => mais(mais(p, q, x * c * 1.15), s, y * r * 2)), e, { n: 4, fecha: true })); }
  return l;
}
/** Corda torcida que passa pelos pontos. */
export const corda = (pts, r, o = {}) => tubo(pts, r, { n: 6, liso: 3, ...o });
/** Corrente que passa por `pts`: um elo a cada `passo` metros, deitados e em pé alternados. `fora(p)`: para onde aponta a face do elo deitado. */
export function elos(pts, passo, r, e, { fecha = false, fora = null } = {}) {
  const c = new T.CatmullRomCurve3(pts, fecha), n = Math.max(2, Math.round(c.getLength() / passo)), l = [];
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, p = c.getPointAt(t), q = c.getTangentAt(t).normalize(), f = fora ? fora(p) : eixos(q)[0], u = f.clone().addScaledVector(q, -f.dot(q)).normalize(), w = q.clone().cross(u), s = i % 2 ? u : w;
    l.push(tubo([[-0.66, 0], [-0.42, 0.5], [0.42, 0.5], [0.66, 0], [0.42, -0.5], [-0.42, -0.5]].map(([x, y]) => mais(mais(p, q, x * passo * 1.12), s, y * r * 2)), e, { n: 4, fecha: true }));
  }
  return l;
}
/** Laje lascada: retângulo de `l` por `a` com os cantos quebrados, diferente para cada semente. */
export function laje(o, u, v, l, a, esp = 0.05, s = 1, bisel = 0.014) {
  const R = sorte(s), q = () => 0.1 + R() * 0.24, L = l / 2, A = a / 2, k = Math.min(l, a), pts = [];
  for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const c = q() * k, d = q() * k, h = [x * L, y * (A - d)], w = [x * (L - c), y * A]; pts.push(...(x * y > 0 ? [w, h].reverse() : [w, h])); }
  return chapa(o, u, v, pts.map(([x, y]) => [x, y]).sort((p, q2) => Math.atan2(p[1] / A, p[0] / L) - Math.atan2(q2[1] / A, q2[0] / L)), esp, bisel);
}
const RUNAS = [[[0, -1, 0, 1], [0, 1, 0.7, 0.4], [0, 0.35, 0.7, -0.25]], [[-0.45, -1, -0.45, 1], [0.45, -1, 0.45, 1], [-0.45, 0.35, 0.45, -0.35]], [[0, -1, 0, 1], [0, 0.1, 0.65, 0.95], [0, 0.1, -0.65, 0.95]], [[0, -1, 0, 0.1], [0, 0.1, 0.55, 0.55], [0.55, 0.55, 0, 1], [0, 1, -0.55, 0.55], [-0.55, 0.55, 0, 0.1]], [[-0.4, -1, -0.4, 1], [-0.4, 0, 0.5, 0.9], [-0.4, 0, 0.5, -0.9]]];
/** Letra gravada, feita de riscos: devolve a lista de chapas. */
export const runa = (o, u, v, tam, qual = 0, grosso = 0.12, esp = 0.012) => RUNAS[qual % RUNAS.length].map(([a, b, c, d]) => { const p = mais(mais(o, u, (a + c) / 2 * tam), v, (b + d) / 2 * tam), w = V().addScaledVector(u, c - a).addScaledVector(v, d - b), L = w.length() * tam / 2 + grosso * tam * 0.5; w.normalize(); return chapa(p, w.clone().cross(u.clone().cross(v)).normalize(), w, [[-grosso * tam, -L], [grosso * tam, -L], [grosso * tam, L], [-grosso * tam, L]], esp, 0); });

// ---------- folhagem e movimentos que vários enfeites usam ----------
/** Ramalhete de folhas em volta de `p`, abertas no sentido `d`. */
export const ramo = (g, p, d, n, L, l, s, zona = 'folha') => { const R = sorte(s), [u, w] = eixos(d); for (let i = 0; i < n; i++) { const a = i / n * PI * 2 + R(), e = d.clone().multiplyScalar(0.55 + R() * 0.5).addScaledVector(u, Math.cos(a)).addScaledVector(w, Math.sin(a)).normalize(), k = 0.8 + R() * 0.4; g[zona](folha(p, e, d.clone().addScaledVector(e, -0.6), L * k, l * k)); } };
/** Vento: balanço leve que aumenta com o passo. */
export const vento = (f, k = 1, x0 = 0) => (o, t, b) => { const v = Math.min(1, b.vel / 5.5); o.rotation.set(x0 - v * 0.3 * k + Math.sin(t * (1.6 + v * 5) + f) * (0.045 + v * 0.05) * k, 0, Math.sin(t * 1.25 + f * 1.7) * 0.05 * k); };
/** Peça pendurada na bacia: a coxa que sobe empurra, e o passo joga para trás. */
export const pendura = (frente, f = 0) => (o, t, b) => { const v = Math.min(1, b.vel / 5.5), s = b.pano; o.rotation.x = (frente > 0.5 ? -s.f : frente < -0.5 ? s.t : 0) * PI / 180 + Math.sin(t * (2 + v * 6) + f) * (0.03 + v * 0.05); };
