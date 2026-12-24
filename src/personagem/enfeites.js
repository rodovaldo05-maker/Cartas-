// Enfeites: as peças soltas de cada lutador (cabeça, costas, ombros, braço), feitas aqui mesmo e presas a um osso.
// Todas são desenhadas a partir das medidas do corpo que as usa, então assentam certo em qualquer um. Não mudam alcance, vida nem dano.
// Para criar outra: uma entrada em ENFEITES[natureza][slot] com `op`, `rotulo` e `faz(k)`. As coordenadas são as da pose T, em metros: +x esquerda do personagem, +y cima, +z frente.
import * as T from 'three';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), PI = Math.PI, Y = V(0, 1, 0), Z = V(0, 0, 1);
const dir = (x, y, z) => V(x, y, z).normalize();

// ---------- formas ----------
/** Sólido de revolução com `n` lados: pontos [raio, altura] de baixo para cima, de `a` no sentido `d`. */
const torno = (a, d, pts, n = 6, giro = 0) => new T.LatheGeometry(pts.map(([r, y]) => new T.Vector2(Math.max(r, 1e-4), y)), n).rotateY(giro).applyQuaternion(new T.Quaternion().setFromUnitVectors(Y, d.clone().normalize())).translate(a.x, a.y, a.z);
const haste = (a, b, r0, r1 = r0, n = 6) => { const d = b.clone().sub(a), L = d.length(); return torno(a, d, [[0, 0], [r0, 0], [r1, L], [0, L]], n); };
const cristal = (a, d, L, r, n = 5) => torno(a, d, [[0, 0], [r * 0.72, 0], [r, L * 0.34], [r * 0.62, L * 0.74], [0, L]], n);
const cone = (a, d, L, r, n = 5) => torno(a, d, [[0, 0], [r, 0], [r * 0.52, L * 0.52], [0, L]], n);
const bola = (p, r, n = 0) => new T.IcosahedronGeometry(r, n).translate(p.x, p.y, p.z);
/** Chapa de contorno `pts` ([u, v]) com espessura e quina chanfrada. `u` e `v`: eixos do desenho; o miolo da chapa passa por `o`. */
const chapa = (o, u, v, pts, esp = 0.03, bisel = 0.008) => {
  const n = u.clone().cross(v).normalize(), g = new T.ExtrudeGeometry(new T.Shape(pts.map(([x, y]) => new T.Vector2(x, y))), { depth: esp, bevelEnabled: bisel > 0, bevelThickness: bisel, bevelSize: bisel, bevelSegments: 1, steps: 1 }).translate(0, 0, -esp / 2);
  return g.applyMatrix4(new T.Matrix4().makeBasis(u.clone().normalize(), v.clone().addScaledVector(u, -v.dot(u) / u.lengthSq()).normalize(), n).setPosition(o));
};
/** Chifre: tubo que afina ao longo de um caminho de pontos. */
const chifre = (pts, raios, n = 5) => {
  const P = [], I = [], N = pts.length; let lado = null;
  pts.forEach((p, i) => { const d = pts[Math.min(N - 1, i + 1)].clone().sub(pts[Math.max(0, i - 1)]).normalize(); lado = (lado || (Math.abs(d.x) > 0.9 ? Y : V(1, 0, 0))).clone().addScaledVector(d, -(lado || (Math.abs(d.x) > 0.9 ? Y : V(1, 0, 0))).dot(d)).normalize(); const w = d.clone().cross(lado); for (let k = 0; k < n; k++) { const a = k / n * PI * 2; P.push(...p.clone().addScaledVector(lado, Math.cos(a) * raios[i]).addScaledVector(w, Math.sin(a) * raios[i])); } });
  for (let i = 1; i < N; i++) for (let k = 0; k < n; k++) { const q = (k + 1) % n, a = (i - 1) * n + k, b = (i - 1) * n + q, c = i * n + q, d = i * n + k; I.push(a, b, c, a, c, d); }
  P.push(...pts[0], ...pts[N - 1]); for (let k = 0; k < n; k++) { const q = (k + 1) % n; I.push(N * n, q, k, N * n + 1, (N - 1) * n + k, (N - 1) * n + q); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); return g;
};
/** Argola de `n` lados com furo ao longo de `d`. */
const argola = (p, d, r, e, n = 6, m = 4) => new T.TorusGeometry(r, e, m, n).rotateZ(PI / n).applyQuaternion(new T.Quaternion().setFromUnitVectors(Z, d.clone().normalize())).translate(p.x, p.y, p.z);
const arco = (n, de, ate, f) => Array.from({ length: n }, (_, i) => f(de + (ate - de) * (n === 1 ? 0.5 : i / (n - 1)), i));
const engrenagem = (o, u, v, r, dentes = 8, esp = 0.03) => chapa(o, u, v, Array.from({ length: dentes * 4 }, (_, i) => { const a = (i + 0.5) / (dentes * 4) * PI * 2, q = i % 4 < 2 ? r : r * 0.78; return [Math.cos(a) * q, Math.sin(a) * q]; }), esp, 0.005);
const LAMINA = (L, l) => [[-l, 0], [l, 0], [l * 1.1, L * 0.72], [0, L], [-l * 0.55, L * 0.8]];
const FOLHA = (L, l) => [[-l * 0.4, 0], [l * 0.4, 0], [l, L * 0.34], [l * 0.7, L * 0.72], [0, L], [-l * 0.7, L * 0.72], [-l, L * 0.34]];

// ---------- ferramentas de montagem ----------
/** Fita de pano: `n` pedaços articulados que balançam com o passo. `p`: onde prende; ela cai para trás. */
function fita(k, osso, p, comp, larg, { n = 4, fase = 0, abre = 0, zona = 'principal', ponta = true } = {}) {
  let pai = null; const L = comp / n;
  for (let i = 0; i < n; i++) {
    const l0 = larg * (1 - i * 0.05), l1 = larg * (1 - (i + 1) * 0.05), fim = i === n - 1;
    const g = k.em(osso, { em: i ? V(0, -L, 0) : p, pai, anima: (o, t, b) => { const v = Math.min(1, b.vel / 5.5); o.rotation.set((i ? 0.1 : 0.42) + v * (i ? 0.13 : 0.62) + Math.sin(t * (2.2 + v * 6) + fase - i * 0.9) * (0.05 + v * 0.13), 0, (i ? 0 : abre) + Math.sin(t * 1.7 + fase - i) * 0.05); } });
    g[zona](chapa(V(), V(1, 0, 0), Y, fim && ponta ? [[-l0, 0], [-l1, -L * 1.1], [0, -L * 0.72], [l1, -L * 1.1], [l0, 0]] : [[-l0, 0.01], [-l1, -L], [l1, -L], [l0, 0.01]], 0.012, 0.004)); pai = g;
  }
}
/** Espada: lâmina de `a` na direção `d`, com guarda e cabo do outro lado. */
function espada(g, a, d, face, L, l, zonaLamina = 'metal') {
  const u = d.clone().cross(face).normalize(); g[zonaLamina](chapa(a, u, d, [[-l, 0], [l, 0], [l * 0.9, L * 0.86], [0, L], [-l * 0.9, L * 0.86]], 0.022, 0.012));
  g.principal(chapa(a, u, d, [[-l * 2.4, -0.03], [l * 2.4, -0.03], [l * 1.8, 0.03], [-l * 1.8, 0.03]], 0.05, 0.008)); g.principal(haste(a.clone().addScaledVector(d, -0.03), a.clone().addScaledVector(d, -0.24), 0.022, 0.019)); g.metal(bola(a.clone().addScaledVector(d, -0.27), 0.036));
}
const lados = (f) => { f(1, 'Left'); f(-1, 'Right'); };
/** Bandeira de pano duro presa numa haste nas costas. */
function estandarte(k, { rasgo, simbolo }) {
  const c = k.m.costas, g = k.em('Spine2'), a = V(c.x - 0.12, c.y - 0.2, c.z - 0.07), b = V(c.x - 0.16, c.y + 1.02, c.z - 0.2); g.metal(haste(a, b, 0.022, 0.018)); g.metal(cone(b, Y, 0.13, 0.04)); g.principal(chapa(V(c.x, c.y - 0.12, c.z - 0.035), V(1, 0, 0), Y, [[-0.17, -0.06], [0.12, -0.06], [0.12, 0.06], [-0.17, 0.06]], 0.05)); g.metal(haste(V(c.x - 0.2, c.y + 0.9, c.z - 0.185), V(c.x + 0.32, c.y + 0.9, c.z - 0.185), 0.016));
  const p = k.em('Spine2', { em: V(c.x + 0.08, c.y + 0.89, c.z - 0.185), anima: (o, t, q) => { const v = Math.min(1, q.vel / 5.5); o.rotation.x = 0.05 + v * 0.42 + Math.sin(t * (1.6 + v * 5)) * (0.04 + v * 0.05); } });
  p.pano(chapa(V(), V(1, 0, 0), Y, rasgo ? [[-0.2, 0], [-0.21, -0.5], [-0.14, -0.4], [-0.09, -0.62], [-0.03, -0.44], [0.04, -0.7], [0.1, -0.46], [0.16, -0.54], [0.21, 0]] : [[-0.2, 0], [-0.2, -0.56], [0, -0.7], [0.2, -0.56], [0.2, 0]], 0.014, 0.004));
  for (const l of [1, -1]) p.metal(chapa(V(0, -0.27, 0.014 * l), V(l, 0, 0), Y, simbolo, 0.01, 0.003));
}
const ESTRELA = (r, n = 6, k = 0.5) => Array.from({ length: n * 2 }, (_, i) => { const a = i / n * PI + PI / 2, q = i % 2 ? r * k : r; return [Math.cos(a) * q, Math.sin(a) * q]; });
const HEXA = (r) => Array.from({ length: 6 }, (_, i) => [Math.cos(i / 3 * PI + PI / 6) * r, Math.sin(i / 3 * PI + PI / 6) * r]);

// ---------- catálogo ----------
const GELO = '#bfeaff', OURO = '#c9a04e', FERRO = '#5c6068';
export const ENFEITES = {
  original: {
    topo: [
      { op: 'halo', rotulo: 'Halo hexagonal', faz(k) { const c = k.m.cab, g = k.em('Head', { em: V(c.x, c.y + 0.16, c.c - 0.02), anima: (o, t) => { o.rotation.set(-0.12, t * 0.5, 0); o.position.y = c.y + 0.16 + Math.sin(t * 1.9) * 0.014; } }); g.energia(argola(V(), Y, 0.21, 0.017)); for (const [x, z] of HEXA(0.21)) g.metal(bola(V(x, 0, z), 0.026)); } },
      { op: 'crista', rotulo: 'Crista de energia', faz(k) { const c = k.m.cab, g = k.em('Head'); g.principal(chapa(V(c.x, c.y - 0.01, c.c), Z, Y, [[c.f - c.c - 0.03, -0.06], [c.f - c.c - 0.05, 0.02], [0, 0.045], [c.t - c.c + 0.02, 0.02], [c.t - c.c + 0.01, -0.06]], 0.045)); arco(6, 0, 1, (q) => { const z = c.f - 0.07 + (c.t - c.f + 0.1) * q; g.energia(chapa(V(c.x, c.y + 0.02, z), Z, dir(0, 1, -0.3 - q * 0.75), FOLHA(0.13 + Math.sin(q * PI) * 0.09, 0.034), 0.012, 0.004)); }); } },
      { op: 'faixa', rotulo: 'Faixa de lutador', cor: '#b23a48', faz(k) { const c = k.m.cab, g = k.em('Head'), y = c.y0 + (c.y - c.y0) * 0.58, rz = (c.f - c.t) / 2 + 0.018, z = (c.f + c.t) / 2; g.principal(torno(V(), Y, [[0.9, -0.024], [1, -0.024], [1, 0.024], [0.9, 0.024]], 8, PI / 8).scale((c.w + 0.02) * 1.06, 1, rz * 1.06).translate(c.x, y, z)); g.principal(bola(V(c.x, y, c.t - 0.03), 0.04)); fita(k, 'Head', V(c.x + 0.03, y, c.t - 0.035), 0.44, 0.03, { fase: 0, abre: 0.22 }); fita(k, 'Head', V(c.x - 0.03, y, c.t - 0.035), 0.36, 0.028, { fase: 1.7, abre: -0.24 }); } },
    ],
    dorso: [
      { op: 'asas', rotulo: 'Asas de luz', faz(k) { const c = k.m.costas; k.em('Spine2').metal(chapa(V(c.x, c.y, c.z - 0.02), V(1, 0, 0), Y, HEXA(0.11), 0.05)); lados((s) => { const g = k.em('Spine2', { em: V(c.x + s * 0.09, c.y + 0.03, c.z - 0.05), anima: (o, t, b) => { o.rotation.y = s * (0.5 - Math.min(1, b.vel / 6) * 0.5 + Math.sin(t * 1.8) * 0.07 - b.pesoAr * 0.35); } }); [[62, 0.62], [40, 0.56], [18, 0.46], [-6, 0.34]].forEach(([a, L], i) => { const q = a * PI / 180, d = V(s * Math.cos(q), Math.sin(q), 0); g.energia(chapa(d.clone().multiplyScalar(0.05), V(-d.y, d.x, 0), d, FOLHA(L, 0.048 - i * 0.004), 0.01, 0.004)); }); }); } },
      { op: 'montante', rotulo: 'Montante', faz(k) { const c = k.m.costas, g = k.em('Spine2'), d = dir(-0.62, -0.79, 0); espada(g, V(c.x + 0.27, c.y + 0.31, c.z - 0.07), d, Z, 1.12, 0.056); g.energia(chapa(V(c.x + 0.27, c.y + 0.31, c.z - 0.07).addScaledVector(d, 0.1), d.clone().cross(Z), d, [[-0.009, 0], [0.009, 0], [0.009, 0.72], [0, 0.8], [-0.009, 0.72]], 0.054, 0)); g.principal(chapa(V(c.x, c.y - 0.02, c.z - 0.02), dir(1, 0.9, 0), dir(-0.9, 1, 0), [[-0.08, -0.05], [0.08, -0.05], [0.08, 0.05], [-0.08, 0.05]], 0.09)); } },
      { op: 'reator', rotulo: 'Reator', faz(k) { const c = k.m.costas, g = k.em('Spine2'); g.principal(chapa(V(c.x, c.y, c.z - 0.03), V(1, 0, 0), Y, HEXA(0.17), 0.08, 0.014)); g.metal(argola(V(c.x, c.y, c.z - 0.085), Z, 0.1, 0.02)); g.energia(chapa(V(c.x, c.y, c.z - 0.085), V(1, 0, 0), Y, HEXA(0.07), 0.03, 0.01)); lados((s) => { g.principal(chapa(V(c.x + s * 0.15, c.y + 0.05, c.z - 0.05), V(s, 0, 0), Y, [[0, -0.02], [0.07, 0.06], [0.13, 0.33], [0.03, 0.2], [-0.02, 0.06]], 0.035)); g.energia(chapa(V(c.x + s * 0.2, c.y + 0.12, c.z - 0.075), V(s, 0, 0), Y, [[0, 0], [0.015, 0], [0.055, 0.17], [0.04, 0.15]], 0.02, 0)); }); } },
    ],
  },
  bruto: {
    topo: [
      { op: 'coroa', rotulo: 'Coroa de cristais', cor: '#d9803f', faz(k) { const c = k.m.cab, g = k.em('Head'); arco(9, -PI * 0.92, PI * 0.92, (a, i) => { const t = Math.cos(a), L = 0.13 + 0.08 * (i % 2 ? 0 : 1) + 0.05 * Math.max(0, t), p = V(c.x + Math.sin(a) * (c.w - 0.02), c.y - 0.05, c.c + t * ((c.f - c.t) / 2 - 0.05)); (i % 2 ? g.principal : g.energia)(cristal(p, dir(Math.sin(a) * 0.42, 1, t * 0.36), L, i % 2 ? 0.032 : 0.036)); }); } },
      { op: 'carneiro', rotulo: 'Chifres de carneiro', cor: '#b8a27e', faz(k) { const c = k.m.cab, g = k.em('Head'); lados((s) => { const o = V(c.x + s * (c.w - 0.02), c.y - 0.08, c.c - 0.01); g.principal(chifre([0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = PI * 0.62 - i * 0.72, r = 0.15 - i * 0.008; return V(o.x + s * (0.02 + i * 0.022), o.y - 0.05 + Math.sin(a) * r, o.z - 0.05 + Math.cos(a) * r * -1); }), [0.07, 0.068, 0.063, 0.056, 0.047, 0.036, 0.024, 0.004], 6)); }); } },
      { op: 'broto', rotulo: 'Broto teimoso', cor: '#6fa04c', faz(k) { const c = k.m.cab, p = V(c.x + 0.03, c.y - 0.02, c.c), g = k.em('Head', { em: p, anima: (o, t, b) => { o.rotation.set(Math.sin(t * 1.4) * 0.1 - Math.min(1, b.vel / 6) * 0.5, 0, Math.sin(t * 1.1) * 0.12); } }); g.detalhe(chifre([V(), V(0.01, 0.07, 0), V(-0.005, 0.15, 0.01)], [0.014, 0.011, 0.009])); for (const [a, L, i] of [[0.5, 0.17, 0.5], [3.4, 0.15, 0.62], [1.9, 0.11, 1.1]]) { const d = dir(Math.cos(a), i, Math.sin(a)); g.principal(chapa(V(-0.005, 0.14, 0.01), d.clone().cross(Y).normalize(), d, FOLHA(L, 0.046), 0.01, 0.004)); } k.em('Head').detalhe(bola(p.clone().add(V(0, -0.01, 0)), 0.045)); } },
    ],
    dorso: [
      { op: 'geodo', rotulo: 'Geodo', faz(k) { const c = k.m.costas, g = k.em('Spine2'); for (const [x, y, r] of [[-0.2, 0.06, 0.15], [0.2, 0.08, 0.16], [0, -0.16, 0.16], [0.02, 0.24, 0.13]]) g.principal(bola(V(c.x + x, c.y + y, c.z + 0.03), r)); for (const [x, y, dx, dy, L] of [[0, 0.06, 0, 0.35, 0.42], [-0.12, 0.13, -0.55, 0.55, 0.32], [0.12, 0.13, 0.55, 0.6, 0.35], [-0.09, -0.05, -0.6, -0.1, 0.24], [0.1, -0.04, 0.65, -0.05, 0.25], [0.01, 0.2, 0.1, 1, 0.28]]) g.energia(cristal(V(c.x + x, c.y + y, c.z - 0.02), dir(dx, dy, -1), L, L * 0.17)); } },
      { op: 'obeliscos', rotulo: 'Obeliscos', faz(k) { const c = k.m.costas, g = k.em('Spine2'); for (const [x, dx, L, r] of [[-0.24, -0.34, 0.62, 0.085], [0, 0, 0.8, 0.1], [0.24, 0.34, 0.62, 0.085]]) { const a = V(c.x + x, c.y - 0.12, c.z - 0.03), d = dir(dx, 1, -0.38); g.principal(torno(a, d, [[0, 0], [r, 0], [r * 1.1, 0.06], [r * 0.82, L * 0.8], [0, L]], 4, PI / 4)); g.energia(torno(a.clone().addScaledVector(d, L * 0.36), d, [[0, 0], [r * 1.03, 0], [r * 1.0, 0.035], [0, 0.035]], 4, PI / 4)); } } },
      { op: 'estandarte', rotulo: 'Estandarte rasgado', cor: '#5b4636', pano: '#8c3b2c', faz(k) { estandarte(k, { rasgo: true, simbolo: [[-0.09, -0.08], [0, 0.1], [0.09, -0.08], [0, -0.03]] }); } },
    ],
    flanco: [
      { op: 'espigoes', rotulo: 'Espigões', faz(k) { lados((s, l) => { const o = k.m.ombro, g = k.em(l + 'Shoulder'), p = V(k.m.cab.x + s * o.x, o.y, o.z); g.principal(bola(p.clone().add(V(s * 0.0, 0.0, 0)), 0.13)); for (const [x, y, z, L, r] of [[0.25, 1, 0, 0.3, 0.062], [0.95, 0.7, 0.25, 0.23, 0.052], [0.75, 0.8, -0.55, 0.22, 0.05], [-0.3, 1, -0.35, 0.19, 0.045]]) g.principal(cone(p.clone().add(V(s * x * 0.05, 0.05, z * 0.06)), dir(s * x, y, z), L, r)); }); } },
      { op: 'grilhoes', rotulo: 'Grilhões partidos', cor: FERRO, faz(k) { lados((s, l) => { const b = k.m.pulso, x = k.m.cab.x + s * (b.x - 0.13), g = k.em(l + 'ForeArm'); g.principal(argola(V(x, b.y, b.z), V(1, 0, 0), b.r + 0.02, 0.036, 8)); const c = k.em(l + 'ForeArm', { em: V(x, b.y - b.r - 0.04, b.z), anima: (o, t, q) => { o.rotation.set(Math.sin(t * 2.3 + s) * 0.12, 0, s * (0.5 + Math.sin(t * 1.9) * 0.1)); } }); for (let i = 0; i < 4; i++) c.metal(argola(V(0, -i * 0.068, 0), i % 2 ? Z : V(1, 0, 0), 0.036, 0.012, 6)); }); } },
    ],
  },
  septico: {
    topo: [
      { op: 'besouro', rotulo: 'Chifre de besouro', cor: '#2f2a22', faz(k) { const c = k.m.cab, g = k.em('Head'), b = V(c.x, c.y - 0.06, c.f - 0.12), m = V(c.x, c.y + 0.16, c.f + 0.08); g.principal(chifre([b, V(c.x, c.y + 0.05, c.f - 0.05), m], [0.055, 0.045, 0.03])); lados((s) => g.principal(chifre([m, V(c.x + s * 0.06, c.y + 0.25, c.f + 0.11), V(c.x + s * 0.055, c.y + 0.35, c.f + 0.06)], [0.03, 0.024, 0.003]))); } },
      { op: 'barbatana', rotulo: 'Barbatana', pele: 'rosto', faz(k) { const c = k.m.cab, g = k.em('Head'); g.principal(chapa(V(c.x, c.y - 0.05, c.c), Z, Y, [[c.f - c.c - 0.1, 0], [0.04, 0.17], [-0.06, 0.13], [-0.14, 0.22], [-0.19, 0.1], [-0.29, 0.15], [-0.26, -0.03], [-0.2, -0.08]], 0.018, 0.006)); lados((s) => g.principal(chapa(V(c.x + s * c.w * 0.9, c.y0 + 0.13, c.c - 0.04), dir(s * 0.7, 0, -0.75), Y, [[0, -0.05], [0.13, -0.09], [0.11, -0.01], [0.19, 0.02], [0.12, 0.06], [0.13, 0.14], [0, 0.06]], 0.014, 0.005))); } },
      { op: 'olhos', rotulo: 'Olhos de sobra', pele: 'junta', faz(k) { const c = k.m.cab; [[0.07, 0.17, 0], [-0.075, 0.21, 1.3], [0.015, 0.27, 2.6], [-0.02, 0.13, 4]].forEach(([x, L, f], i) => { const g = k.em('Head', { em: V(c.x + x * 0.8, c.y - 0.03, c.c + 0.02 - i * 0.03), anima: (o, t, b) => { o.rotation.set(Math.sin(t * 1.3 + f) * 0.16 - Math.min(1, b.vel / 6) * 0.4, 0, -x * 4 + Math.sin(t * 1.7 + f) * 0.14); } }); g.principal(chifre([V(), V(0.01, L * 0.5, 0.01), V(0, L, 0.02)], [0.022, 0.014, 0.014])); g.principal(bola(V(0, L + 0.02, 0.015), 0.043)); g.energia(bola(V(0, L + 0.022, 0.042), 0.026)); }); } },
    ],
    dorso: [
      { op: 'cogumelos', rotulo: 'Cogumelos', cor: '#8c3f58', faz(k) { const c = k.m.costas, g = k.em('Spine2'); for (const [x, y, dx, dy, L, r] of [[0.02, 0.24, 0.05, 1, 0.24, 0.13], [-0.19, 0.12, -0.5, 0.8, 0.2, 0.105], [0.2, 0.08, 0.55, 0.65, 0.18, 0.095], [-0.05, 0, -0.1, 0.5, 0.15, 0.075], [0.1, -0.12, 0.3, 0.3, 0.13, 0.06]]) { const a = V(c.x + x, c.y + y, c.z + 0.02), d = dir(dx, dy, -0.8), p = a.clone().addScaledVector(d, L); g.pano(haste(a, p, r * 0.3, r * 0.24)); g.principal(torno(p.clone().addScaledVector(d, -r * 0.25), d, [[0, 0], [r * 0.86, 0.004], [r, r * 0.22], [r * 0.7, r * 0.62], [0, r * 0.82]], 7)); g.energia(torno(p.clone().addScaledVector(d, -r * 0.3), d, [[0, 0], [r * 0.6, 0], [r * 0.6, 0.012], [0, 0.012]], 7)); } } },
      { op: 'asas', rotulo: 'Asas de inseto', cor: '#a9b36a', faz(k) { const c = k.m.costas; lados((s) => { [[52, 0.8, 0.2, 0.06], [8, 0.56, 0.15, -0.05]].forEach(([a, L, l, y], i) => { const q = a * PI / 180, d = V(s * Math.cos(q), Math.sin(q), 0), g = k.em('Spine2', { em: V(c.x + s * 0.08, c.y + y, c.z - 0.02), anima: (o, t, b) => { const f = Math.min(1, b.pesoAr + b.vel / 7); o.rotation.y = s * (0.62 - f * 0.4 + Math.sin(t * (2 + f * 52) + i) * (0.04 + f * 0.24)); } }); g.principal(chapa(V(), V(-d.y * s, d.x * s, 0), d, [[-0.01, 0], [0.01, 0], [l, L * 0.55], [l * 0.82, L * 0.86], [l * 0.1, L], [-l * 0.35, L * 0.72]], 0.008, 0.003)); g.metal(chifre([V(), d.clone().multiplyScalar(L * 0.5).add(V(0, 0, 0.012)), d.clone().multiplyScalar(L * 0.97).add(V(0, 0, 0.006))], [0.016, 0.011, 0.004], 4)); }); }); } },
      { op: 'cauda', rotulo: 'Cauda com ferrão', faz(k) { const h = k.m.quadril; let pai = null; const n = 7, L = 0.17; for (let i = 0; i < n; i++) { const g = k.em('Hips', { em: i ? V(0, 0, -L * (1 - i * 0.05)) : V(h.x, h.y + 0.05, h.z + 0.02), pai, anima: (o, t, b) => { o.rotation.set((i ? 0.4 : 0.05) - Math.min(1, b.vel / 6) * (i ? 0.12 : 0.1) + Math.sin(t * 2 - i * 0.6) * 0.04, Math.sin(t * 1.5 - i * 0.55) * 0.13, 0); } }), r = 0.085 - i * 0.009; g.principal(torno(V(), V(0, 0, -1), [[0, 0], [r, 0.01], [r * 1.06, L * 0.4], [r * 0.74, L * 1.02], [0, L * 1.04]], 6)); if (i > 1 && i < n - 1) g.metal(cone(V(0, r * 0.8, -L * 0.4), dir(0, 1, -0.5), 0.07, 0.022, 4)); if (i === n - 1) { g.energia(bola(V(0, 0, -L * 1.1), 0.062)); g.metal(chifre([V(0, 0, -L * 1.2), V(0, -0.05, -L * 1.75), V(0, -0.15, -L * 1.9)], [0.036, 0.022, 0.002])); } pai = g; } } },
    ],
    flanco: [
      { op: 'esporoes', rotulo: 'Esporões', cor: '#a8a06a', faz(k) { lados((s, l) => { const o = k.m.ombro, g = k.em(l + 'Shoulder'), p = V(k.m.cab.x + s * o.x, o.y - 0.03, o.z); for (const [x, y, z, L] of [[0.3, 1, -0.2, 0.32], [0.85, 0.75, -0.1, 0.25], [0.5, 0.8, 0.5, 0.18]]) { const a = p.clone().add(V(s * x * 0.06, 0, z * 0.09)), d = dir(s * x, y, z); g.principal(chifre([a, a.clone().addScaledVector(d, L * 0.55), a.clone().addScaledVector(d, L).add(V(s * 0.03, -0.02, -0.07))], [0.048, 0.034, 0.003])); } }); } },
      { op: 'bolsas', rotulo: 'Bolsas de ácido', pele: 'junta', faz(k) { lados((s, l) => { const o = k.m.ombro; [[0.02, 0.03, 0, 0.1], [0.1, -0.02, 0.07, 0.07], [0.07, 0, -0.09, 0.075]].forEach(([x, y, z, r], i) => { const g = k.em(l + 'Shoulder', { em: V(k.m.cab.x + s * (o.x + x), o.y + y, o.z + z), anima: (b, t) => { b.scale.setScalar(1 + Math.sin(t * 2.4 + i * 1.7 + s) * 0.06); } }); g.principal(torno(V(0, -r, 0), Y, [[0, 0], [r * 0.95, r * 0.4], [r * 0.9, r * 0.9], [0, r]], 7)); g.energia(bola(V(0, r * 0.12, 0), r * 0.78, 1)); }); }); } },
    ],
  },
  vanguarda: {
    topo: [
      { op: 'penacho', rotulo: 'Penacho', cor: '#9c2f38', faz(k) { const c = k.m.cab, g = k.em('Head'), R = (c.f - c.t) / 2, z = (c.f + c.t) / 2; g.metal(chapa(V(c.x, c.y - 0.05, z), Z, Y, arco(7, 0.5, 3.0, (a) => [Math.cos(a) * (R + 0.015), Math.sin(a) * 0.09]).concat(arco(7, 3.0, 0.5, (a) => [Math.cos(a) * (R - 0.03), Math.sin(a) * 0.03])), 0.05)); arco(11, 0.55, 3.35, (a, i) => { const d = dir(0, Math.sin(a) + 0.16, Math.cos(a)), p = V(c.x, c.y - 0.06 + Math.sin(a) * 0.09, z + Math.cos(a) * (R - 0.01)); g.principal(chapa(p, dir(0, -d.z, d.y), d, [[-0.032, 0], [0.032, 0], [0.042, 0.15 + (i % 2) * 0.016], [0, 0.18 + (i % 2) * 0.016], [-0.042, 0.15 + (i % 2) * 0.016]], 0.05, 0.006)); }); } },
      { op: 'alado', rotulo: 'Elmo alado', cor: '#cfd3d8', faz(k) { const c = k.m.cab, g = k.em('Head'); lados((s) => { const p = V(c.x + s * (c.w + 0.005), c.y - 0.13, c.c - 0.01); g.metal(chapa(p, Z, Y, HEXA(0.05), 0.04)); [[1, -0.55, 0.3], [0.75, -0.8, 0.25], [0.42, -1, 0.2]].forEach(([y, z, L]) => { const d = dir(s * 0.34, y, z); g.principal(chapa(p, d.clone().cross(V(s, 0, 0)).normalize(), d, FOLHA(L, 0.038), 0.014, 0.005)); }); }); } },
      { op: 'chifres', rotulo: 'Chifres de guerra', cor: '#b7a98c', faz(k) { const c = k.m.cab, g = k.em('Head'); lados((s) => { const x = c.x + s * (c.w - 0.01), y = c.y - 0.09, z = c.c; g.metal(haste(V(x - s * 0.01, y, z), V(x + s * 0.045, y + 0.01, z), 0.055, 0.05)); g.principal(chifre([V(x + s * 0.03, y, z), V(x + s * 0.13, y + 0.02, z + 0.01), V(x + s * 0.19, y + 0.12, z + 0.03), V(x + s * 0.17, y + 0.25, z + 0.06)], [0.045, 0.04, 0.028, 0.003], 6)); }); } },
    ],
    dorso: [
      { op: 'estandarte', rotulo: 'Estandarte', cor: '#3a4656', pano: '#2f5f8c', metal: OURO, faz(k) { estandarte(k, { simbolo: ESTRELA(0.11, 6, 0.55) }); } },
      { op: 'lancas', rotulo: 'Lanças cruzadas', cor: '#4a3a2e', metal: '#b9bfc6', faz(k) { const c = k.m.costas, g = k.em('Spine2'); lados((s) => { const d = dir(s * 0.5, 0.86, 0), a = V(c.x - s * 0.3, c.y - 0.52, c.z - 0.05 - (s > 0 ? 0.045 : 0)), L = 1.2, p = a.clone().addScaledVector(d, L); g.principal(haste(a, p, 0.02)); g.metal(chapa(p, d.clone().cross(Z), d, [[-0.02, -0.04], [0.02, -0.04], [0.058, 0.07], [0, 0.27], [-0.058, 0.07]], 0.018, 0.01)); g.metal(cone(a, d.clone().negate(), 0.09, 0.028, 4)); }); g.metal(chapa(V(c.x, c.y, c.z - 0.05), V(1, 0, 0), Y, HEXA(0.085), 0.1)); } },
      { op: 'gerador', rotulo: 'Gerador de campo', faz(k) { const c = k.m.costas, g = k.em('Spine2'); g.principal(chapa(V(c.x, c.y - 0.03, c.z - 0.05), V(1, 0, 0), Y, [[-0.2, -0.13], [-0.13, -0.22], [0.13, -0.22], [0.2, -0.13], [0.2, 0.12], [0.13, 0.2], [-0.13, 0.2], [-0.2, 0.12]], 0.12, 0.018)); g.energia(chapa(V(c.x, c.y - 0.02, c.z - 0.12), V(1, 0, 0), Y, HEXA(0.085), 0.03)); g.metal(argola(V(c.x, c.y - 0.02, c.z - 0.125), Z, 0.115, 0.018)); lados((s) => { const a = V(c.x + s * 0.17, c.y + 0.13, c.z - 0.06), b = a.clone().add(V(s * 0.07, 0.4, -0.05)); g.metal(haste(a, b, 0.022, 0.012)); g.energia(bola(b, 0.036)); }); } },
    ],
    flanco: [
      { op: 'cravos', rotulo: 'Cravos de aço', cor: '#8d939b', faz(k) { lados((s, l) => { const o = k.m.ombro, g = k.em(l + 'Shoulder'), x = k.m.cab.x + s * o.x; for (const [dx, dy, z, L] of [[0.15, 1, 0, 0.22], [0.75, 0.75, 0.05, 0.2], [0.35, 0.9, 0.13, 0.15], [0.4, 0.9, -0.13, 0.15]]) g.principal(cone(V(x + s * dx * 0.09, o.y + 0.03 - dx * 0.04, o.z + z), dir(s * dx, dy, z * 2), L, 0.042, 6)); }); } },
      { op: 'asas', rotulo: 'Ombreiras de águia', cor: OURO, faz(k) { lados((s, l) => { const o = k.m.ombro, g = k.em(l + 'Shoulder'), p = V(k.m.cab.x + s * (o.x - 0.02), o.y + 0.03, o.z); [[1, 0.25, 0.34], [0.72, 0.6, 0.31], [0.38, 0.9, 0.27], [0.02, 1, 0.22]].forEach(([y, x, L], i) => { const d = dir(s * x, y, -0.32); g.principal(chapa(p.clone().add(V(0, -i * 0.018, 0.05 - i * 0.03)), dir(0, 0, 1), d, FOLHA(L, 0.05), 0.018, 0.006)); }); }); } },
    ],
    emblema: [
      { op: 'sol', rotulo: 'Sol', cor: OURO, faz(k) { const e = k.m.escudo, g = k.em('LeftForeArm'); g.principal(chapa(e.o, e.v, e.u, ESTRELA(0.23, 8, 0.6), 0.03)); g.metal(chapa(e.p(0, 0, 0.03), e.v, e.u, HEXA(0.09), 0.04, 0.014)); } },
      { op: 'garras', rotulo: 'Três garras', cor: '#a63b36', faz(k) { const e = k.m.escudo, g = k.em('LeftForeArm'); for (const z of [-0.11, 0, 0.11]) g.principal(chapa(e.p(z * 0.5, z, 0), e.v.clone().addScaledVector(e.u, 0.32).normalize(), e.u.clone().addScaledVector(e.v, -0.32).normalize(), [[-0.02, -0.22], [0.022, -0.08], [0.028, 0.12], [-0.006, 0.26], [-0.024, 0.06]], 0.03)); } },
      { op: 'ponta', rotulo: 'Esporão', cor: '#aab0b8', faz(k) { const e = k.m.escudo, g = k.em('LeftForeArm'); g.metal(chapa(e.o, e.v, e.u, HEXA(0.14), 0.04)); g.principal(cone(e.p(0, 0, 0.01), e.n, 0.3, 0.09, 6)); } },
      { op: 'runa', rotulo: 'Runa de energia', faz(k) { const e = k.m.escudo, g = k.em('LeftForeArm'); g.energia(argola(e.o, e.n, 0.17, 0.014)); for (const a of [0, 2.094, 4.189]) g.energia(chapa(e.o, e.u.clone().multiplyScalar(Math.cos(a)).addScaledVector(e.v, Math.sin(a)), e.v.clone().multiplyScalar(Math.cos(a)).addScaledVector(e.u, -Math.sin(a)), [[-0.012, -0.012], [0.16, -0.012], [0.16, 0.012], [-0.012, 0.012]], 0.02, 0.003)); } },
    ],
  },
  automato: {
    topo: [
      { op: 'cartola', rotulo: 'Cartola', cor: '#2e2a2c', metal: OURO, faz(k) { const c = k.m.cab, g = k.em('Head'), p = V(c.x, c.y - 0.055, c.c - 0.01), d = dir(-0.1, 1, -0.08), r = c.w + 0.02; g.principal(torno(p, d, [[0, 0], [r * 1.5, -0.012], [r * 1.56, 0.014], [r, 0.024], [r * 0.92, 0.1], [r * 1.04, 0.29], [r * 0.98, 0.305], [0, 0.3]], 10)); g.metal(torno(p.clone().addScaledVector(d, 0.03), d, [[r * 0.9, 0], [r * 1.035, 0], [r * 0.99, 0.05], [r * 0.9, 0.05]], 10)); g.metal(engrenagem(p.clone().add(V(r * 0.94, 0.1, 0.05)), dir(0.3, 0, -1), Y, 0.058, 8, 0.02)); } },
      { op: 'antena', rotulo: 'Antena de corda', faz(k) { const c = k.m.cab, p = V(c.x, c.y - 0.03, c.c); k.em('Head').principal(torno(p, Y, [[0, 0], [0.07, 0], [0.055, 0.035], [0, 0.04]], 6)); const g = k.em('Head', { em: p.clone().add(V(0, 0.03, 0)), anima: (o, t, b) => { o.rotation.set(Math.sin(t * 5.1) * 0.05 - Math.min(1, b.vel / 6) * 0.35, 0, Math.sin(t * 6.3) * 0.06); } }); g.metal(haste(V(), V(0, 0.27, 0), 0.012, 0.009, 5)); for (const [y, r] of [[0.08, 0.034], [0.14, 0.028], [0.2, 0.022]]) g.metal(argola(V(0, y, 0), Y, r, 0.008, 6, 3)); g.energia(bola(V(0, 0.3, 0), 0.042)); } },
      { op: 'farol', rotulo: 'Farol de mineiro', faz(k) { const c = k.m.cab, g = k.em('Head'), y = c.y0 + (c.y - c.y0) * 0.74, z = (c.f + c.t) / 2, rz = (c.f - c.t) / 2; g.detalhe(torno(V(), Y, [[0.92, -0.02], [1, -0.02], [1, 0.02], [0.92, 0.02]], 8, PI / 8).scale((c.w + 0.015) * 1.07, 1, (rz + 0.012) * 1.07).translate(c.x, y, z)); const p = V(c.x, y + 0.015, c.f); g.principal(torno(p, Z, [[0, -0.02], [0.05, -0.02], [0.07, 0.05], [0.062, 0.07], [0, 0.06]], 8)); g.energia(torno(p, Z, [[0, 0.05], [0.052, 0.062], [0.03, 0.084], [0, 0.09]], 8)); } },
    ],
    dorso: [
      { op: 'corda', rotulo: 'Chave de corda', metal: OURO, faz(k) { const c = k.m.costas, y = c.y - 0.02; k.em('Spine2').principal(torno(V(c.x, y, c.z + 0.02), V(0, 0, -1), [[0, 0], [0.1, 0], [0.085, 0.07], [0, 0.07]], 8)); const g = k.em('Spine2', { em: V(c.x, y, c.z - 0.05), anima: (o, t, b, dt) => { o.userData.a = (o.userData.a || 0) + dt * (0.7 + b.vel * 0.6 + b.pressao * 2.2 + (b.acao && !b.saindo && b.nomeAcao !== 'pose' ? 3 : 0)); o.rotation.z = o.userData.a; } }); g.metal(haste(V(), V(0, 0, -0.16), 0.026)); g.metal(bola(V(0, 0, -0.17), 0.04)); lados((s) => g.metal(argola(V(s * 0.12, 0, -0.17), Z, 0.085, 0.024, 7))); } },
      { op: 'helices', rotulo: 'Hélices', metal: '#b9905a', faz(k) { const c = k.m.costas; lados((s) => { const p = V(c.x + s * 0.24, c.y + 0.3, c.z - 0.12); k.em('Spine2').principal(chifre([V(c.x + s * 0.06, c.y, c.z), V(c.x + s * 0.2, c.y + 0.1, c.z - 0.09), p], [0.045, 0.035, 0.03])); const g = k.em('Spine2', { em: p, anima: (o, t, b, dt) => { o.userData.a = (o.userData.a || 0) + dt * s * (3 + b.vel * 3 + b.pesoAr * 22); o.rotation.set(-0.25, o.userData.a, 0, 'XYZ'); } }); g.principal(torno(V(0, -0.02, 0), Y, [[0, 0], [0.045, 0], [0.03, 0.08], [0, 0.1]], 6)); for (let i = 0; i < 3; i++) { const a = i * 2.094, d = V(Math.cos(a), 0, Math.sin(a)); g.metal(chapa(V(0, 0.035, 0), d.clone().cross(Y).add(V(0, 0.3, 0)).normalize(), d, [[-0.014, 0], [0.014, 0], [0.048, 0.19], [0.03, 0.27], [-0.03, 0.27], [-0.036, 0.19]], 0.008, 0.003)); } }); } },
      { op: 'caldeira', rotulo: 'Caldeira', faz(k) { const c = k.m.costas, g = k.em('Spine2'), a = V(c.x, c.y - 0.24, c.z - 0.1); g.principal(torno(a, Y, [[0, 0], [0.09, 0], [0.145, 0.06], [0.145, 0.34], [0.09, 0.41], [0, 0.42]], 8, PI / 8)); for (const y of [0.09, 0.3]) g.metal(torno(a.clone().add(V(0, y, 0)), Y, [[0.13, 0], [0.16, 0], [0.16, 0.035], [0.13, 0.035]], 8, PI / 8)); g.energia(torno(V(c.x, c.y - 0.03, c.z - 0.23), V(0, 0, -1), [[0, 0], [0.062, 0], [0.05, 0.022], [0, 0.026]], 8)); g.metal(argola(V(c.x, c.y - 0.03, c.z - 0.238), Z, 0.07, 0.014, 8)); g.metal(chifre([V(c.x + 0.05, c.y + 0.12, c.z - 0.1), V(c.x + 0.07, c.y + 0.32, c.z - 0.12), V(c.x + 0.07, c.y + 0.5, c.z - 0.14)], [0.032, 0.03, 0.036], 6)); g.metal(torno(V(c.x + 0.07, c.y + 0.49, c.z - 0.14), Y, [[0, 0], [0.052, 0], [0.052, 0.04], [0, 0.03]], 6)); } },
    ],
    flanco: [
      { op: 'lampioes', rotulo: 'Lampiões', faz(k) { lados((s, l) => { const o = k.m.ombro, p = V(k.m.cab.x + s * (o.x + 0.02), o.y + 0.02, o.z), g = k.em(l + 'Shoulder'); g.principal(torno(p, Y, [[0, 0], [0.075, 0], [0.06, 0.035], [0, 0.035]], 6)); g.energia(torno(p.clone().add(V(0, 0.03, 0)), Y, [[0, 0], [0.042, 0], [0.05, 0.06], [0.036, 0.12], [0, 0.12]], 6)); for (let i = 0; i < 6; i += 2) { const a = i / 3 * PI; g.metal(haste(p.clone().add(V(Math.cos(a) * 0.056, 0.03, Math.sin(a) * 0.056)), p.clone().add(V(Math.cos(a) * 0.05, 0.155, Math.sin(a) * 0.05)), 0.008, 0.008, 4)); } g.principal(torno(p.clone().add(V(0, 0.15, 0)), Y, [[0, 0], [0.07, 0], [0.02, 0.055], [0, 0.06]], 6)); }); } },
      { op: 'valvulas', rotulo: 'Válvulas', cor: '#a63f2e', faz(k) { lados((s, l) => { const o = k.m.ombro, d = dir(s * 0.55, 1, 0), p = V(k.m.cab.x + s * (o.x + 0.02), o.y, o.z); k.em(l + 'Shoulder').metal(haste(p, p.clone().addScaledVector(d, 0.12), 0.03, 0.022)); const q = p.clone().addScaledVector(d, 0.12), g = k.em(l + 'Shoulder', { em: q, anima: (b, t, c, dt) => { b.userData.a = (b.userData.a || 0) + dt * s * (0.4 + c.pressao * 3 + (c.acao && !c.saindo && c.nomeAcao !== 'pose' ? 4 : 0)); b.quaternion.setFromUnitVectors(Y, d); b.rotateY(b.userData.a); } }); g.principal(argola(V(), Y, 0.09, 0.018, 8)); for (let i = 0; i < 3; i++) { const a = i * 1.047; g.principal(haste(V(Math.cos(a) * -0.085, 0, Math.sin(a) * -0.085), V(Math.cos(a) * 0.085, 0, Math.sin(a) * 0.085), 0.012, 0.012, 4)); } g.metal(bola(V(), 0.03)); }); } },
    ],
  },
  laminar: {
    topo: [
      { op: 'oni', rotulo: 'Chifres de oni', cor: '#7c2a30', faz(k) { const c = k.m.cab, g = k.em('Head'); lados((s) => { const p = V(c.x + s * 0.075, c.y - 0.08, c.f - 0.07); g.principal(chifre([p, p.clone().add(V(s * 0.03, 0.09, 0.05)), p.clone().add(V(s * 0.035, 0.19, 0.045)), p.clone().add(V(s * 0.01, 0.28, 0.0))], [0.034, 0.029, 0.019, 0.002], 6)); g.metal(argola(p.clone().add(V(s * 0.008, 0.025, 0.014)), dir(s * 0.3, 1, 0.5), 0.036, 0.009, 6, 3)); }); } },
      { op: 'cauda', rotulo: 'Rabo de cavalo', cor: '#8a2b30', faz(k) { const c = k.m.cab, p = V(c.x, c.y - 0.03, c.t + 0.05); const g = k.em('Head'); g.metal(torno(p, dir(0, 0.8, -1), [[0, 0], [0.05, 0], [0.042, 0.06], [0, 0.06]], 6)); let pai = null; const n = 6, L = 0.13; for (let i = 0; i < n; i++) { const r = [0.045, 0.062, 0.066, 0.056, 0.042, 0.026][i], h = k.em('Head', { em: i ? V(0, -L, 0) : p.clone().add(V(0, 0.045, -0.055)), pai, anima: (o, t, b) => { const v = Math.min(1, b.vel / 5.5); o.rotation.set((i ? (i < 3 ? -0.34 : -0.03) : 1.7) + v * (i ? 0.13 : 0.1) + Math.sin(t * (2 + v * 6) - i * 0.8) * (0.04 + v * 0.1), 0, Math.sin(t * 1.4 - i * 0.7) * 0.07); } }), r1 = [0.062, 0.066, 0.056, 0.042, 0.026, 0.002][i]; h.principal(torno(V(0, -L * 1.03, 0), Y, [[0, 0], [r1, 0], [r, L * 1.03], [0, L * 1.03]], 6)); pai = h; } } },
      { op: 'aureola', rotulo: 'Auréola de lâminas', metal: '#c3c8d0', faz(k) { const c = k.m.cab, g = k.em('Head', { em: V(c.x, c.y - 0.08, c.t - 0.09), anima: (o, t) => { o.rotation.z = t * 0.4; } }); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2, d = V(Math.cos(a), Math.sin(a), 0); (i % 2 ? g.metal : g.energia)(chapa(d.clone().multiplyScalar(0.21), V(-d.y, d.x, 0), d, [[-0.024, 0], [0.024, 0], [0.032, 0.05], [0, i % 2 ? 0.16 : 0.12], [-0.032, 0.05]], 0.012, 0.005)); } } },
    ],
    dorso: [
      { op: 'espadas', rotulo: 'Espadas cruzadas', cor: '#5f2629', metal: '#a9b0ba', faz(k) { const c = k.m.costas, g = k.em('Spine2'); lados((s) => espada(g, V(c.x + s * 0.24, c.y + 0.3, c.z - 0.05 - (s > 0 ? 0.04 : 0)), dir(-s * 0.6, -0.8, 0), Z, 0.86, 0.032)); } },
      { op: 'leque', rotulo: 'Leque de lâminas', metal: '#b3b9c3', faz(k) { const c = k.m.costas; k.em('Spine2').principal(chapa(V(c.x, c.y - 0.04, c.z - 0.03), V(1, 0, 0), Y, HEXA(0.1), 0.07)); arco(7, -78, 78, (a, i) => { const g = k.em('Spine2', { em: V(c.x, c.y - 0.03, c.z - 0.05 - Math.abs(i - 3) * 0.008), anima: (o, t, b) => { const f = b.nomeAcao === 'pose' || !b.acao || b.saindo ? 0 : 0.35, w = 1 - Math.min(0.62, b.vel / 9) + f * 0.4; o.rotation.z = -a * PI / 180 * w + Math.sin(t * 1.6 + i) * 0.012; } }); g.metal(chapa(V(0, 0.09, 0), V(1, 0, 0), Y, LAMINA(0.6 - Math.abs(i - 3) * 0.05, 0.036), 0.012, 0.006)); if (i % 2) g.energia(chapa(V(0, 0.13, 0), V(1, 0, 0), Y, [[-0.006, 0], [0.006, 0], [0.004, 0.26], [-0.004, 0.26]], 0.03, 0)); }); } },
      { op: 'cachecol', rotulo: 'Cachecol', cor: '#a3262f', faz(k) { const c = k.m.cab, g = k.em('Spine2'), y = c.y0 - 0.045, z = k.m.pescoco; g.principal(torno(V(), dir(0, 1, 0.12), [[0.75, -0.05], [1, -0.045], [1.1, 0.01], [0.94, 0.06], [0.7, 0.05]], 8).scale(0.165, 1, 0.165).translate(c.x, y, z)); fita(k, 'Spine2', V(c.x + 0.07, y, z - 0.17), 0.92, 0.058, { n: 6, fase: 0.4, abre: 0.12 }); fita(k, 'Spine2', V(c.x - 0.03, y, z - 0.18), 0.72, 0.052, { n: 5, fase: 2.2, abre: -0.12 }); } },
    ],
    flanco: [
      { op: 'penas', rotulo: 'Penas de aço', cor: '#8b919c', faz(k) { lados((s, l) => { const o = k.m.ombro, g = k.em(l + 'Shoulder'), p = V(k.m.cab.x + s * o.x, o.y + 0.01, o.z); [[0.35, 1, -0.5, 0.36], [0.7, 0.75, -0.5, 0.33], [0.98, 0.4, -0.5, 0.29], [1, 0.02, -0.45, 0.24]].forEach(([x, y, z, L], i) => { const d = dir(s * x, y, z); g.principal(chapa(p.clone().add(V(0, 0, 0.045 - i * 0.028)), d.clone().cross(V(0, 0, 1)).normalize(), d, LAMINA(L, 0.036), 0.012, 0.006)); }); }); } },
      { op: 'cristais', rotulo: 'Estilhaços flutuantes', faz(k) { lados((s, l) => { const o = k.m.ombro; [[0.06, 0.13, 0.04, 0.2], [0.16, 0.05, -0.08, 0.16], [0.13, 0.09, 0.12, 0.13]].forEach(([x, y, z, L], i) => { const e = V(k.m.cab.x + s * (o.x + x), o.y + y, o.z + z), g = k.em(l + 'Shoulder', { em: e, anima: (b, t) => { b.position.y = e.y + Math.sin(t * 1.8 + i * 2 + s) * 0.022; b.rotation.y = t * (0.5 + i * 0.2) * s; } }); g.energia(cristal(V(0, -L / 2, 0), dir(s * 0.3, 1, 0), L, L * 0.17, 4)); }); }); } },
    ],
  },
};
export const NOMES = { topo: 'Cabeça', dorso: 'Costas', flanco: 'Ombros', emblema: 'Brasão' };
export const SLOTS = Object.keys(NOMES);

/** Medidas do corpo na pose T, tiradas da malha: onde cada enfeite apoia. `sk`: Esqueleto. */
export function medir(malha, esqueleto, sk) {
  const G = malha.geometry, P = G.attributes.position, J = G.attributes.skinIndex, W = G.attributes.skinWeight, nomes = esqueleto.bones.map((b) => b.name.replace(/^mixamorig:?/, '')), cx = sk.cx, r = sk.r, B = {};
  const soma = (n, x, y, z) => { const b = B[n] ??= [9, -9, 9, -9, 9, -9]; b[0] = Math.min(b[0], x); b[1] = Math.max(b[1], x); b[2] = Math.min(b[2], y); b[3] = Math.max(b[3], y); b[4] = Math.min(b[4], z); b[5] = Math.max(b[5], z); };
  for (let i = 0; i < P.count; i++) {
    let k = 0, m = 0; for (let j = 0; j < 4; j++) { const w = W.getComponent(i, j); if (w > m) { m = w; k = J.getComponent(i, j); } } const n = nomes[k], x = P.getX(i) - cx, y = P.getY(i), z = P.getZ(i);
    if (n === 'Head' && y > r.Head.y + 0.05) soma('cab', x, y, z); if (n === 'Spine2' && Math.abs(x) < 0.1 && y < r.Neck.y - 0.02) soma('costas', x, y, z); if (n === 'Hips' && Math.abs(x) < 0.12) soma('quadril', x, y, z);
    if (/^Left(Arm|Shoulder)$/.test(n) && Math.abs(x - (r.LeftArm.x - cx)) < 0.07) soma('ombro', x, y, z); if (n === 'LeftForeArm' && x > r.LeftHand.x - cx - 0.2) soma('pulso', x, y, z);
  }
  const c = B.cab, d = B.costas, o = B.ombro || [0, 0, 0, r.LeftArm.y + 0.13, 0, 0], p = B.pulso || [0, 0, r.LeftHand.y - 0.08, r.LeftHand.y + 0.08, r.LeftHand.z - 0.08, r.LeftHand.z + 0.08];
  return {
    cab: { x: cx, y: c[3], y0: r.Head.y, f: c[5], t: c[4], c: (c[4] + c[5]) / 2, w: Math.max(0.1, (c[1] - c[0]) / 2) }, costas: { x: cx, y: (r.Spine2.y + r.Neck.y) / 2, z: d[4] }, quadril: { x: cx, y: r.Hips.y, z: B.quadril?.[4] ?? -0.2 }, pescoco: r.Neck.z,
    ombro: { x: r.LeftArm.x - cx + 0.02, y: Math.min(o[3], r.LeftArm.y + 0.17) - 0.02, z: r.LeftArm.z }, pulso: { x: r.LeftHand.x - cx, y: (p[2] + p[3]) / 2, z: (p[4] + p[5]) / 2, r: Math.max(0.07, Math.min(Math.max(p[3] - p[2], p[5] - p[4]) / 2, 0.26)) },
    escudo: sk.escudoFace ? face(sk.escudoFace) : null,
  };
}

/** Eixos da face do escudo: `u` ao longo do braço, `v` de lado, `n` para fora. `p(a, b, c)`: ponto nesses eixos. */
function face({ o, n }) { const u = V(1, 0, 0).addScaledVector(n, -n.x).normalize(), v = u.clone().cross(n), c = o.clone().addScaledVector(n, 0.05); return { o: c, n, u, v, p: (a, b, d) => c.clone().addScaledVector(u, a).addScaledVector(v, b).addScaledVector(n, d) }; }

/** Monta um enfeite. `osso(nome)`: { o (Object3D), inversa (pose T → osso) }. `malha(zona, geometria)`: devolve o Object3D já com material e contorno. Devolve { nos, vivos }. */
export function montar(def, m, osso, malha) {
  const nos = [], vivos = [];
  const em = (nome, { em: onde = null, pai = null, anima = null } = {}) => {
    let g; if (pai) { g = new T.Group(); pai.grupo.add(g); } else { const { o, inversa } = osso(nome), base = new T.Group(); base.matrixAutoUpdate = false; base.matrix.copy(inversa); o.add(base); nos.push(base); g = new T.Group(); base.add(g); }
    if (onde) g.position.copy(onde); if (anima) vivos.push({ o: g, f: anima });
    const partes = {}, api = { grupo: g, partes }; for (const z of ['principal', 'metal', 'energia', 'pano', 'detalhe']) api[z] = (geo) => { (partes[z] ??= []).push(geo); };
    lista.push(api); return api;
  };
  const lista = []; def.faz({ em, m });
  for (const a of lista) for (const [zona, gs] of Object.entries(a.partes)) a.grupo.add(malha(zona, junta(gs)));
  return { nos, vivos };
}
/** Junta as formas de uma zona numa malha facetada só, sempre com as faces para fora. */
function junta(gs) {
  const P = [], a = V(), b = V(), c = V();
  for (let g of gs) {
    if (g.index) g = g.toNonIndexed(); const p = g.attributes.position; let vol = 0; for (let i = 0; i < p.count; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2); vol += a.dot(b.cross(c)); }
    for (let i = 0; i < p.count; i += 3) { const t = vol < 0 ? [i, i + 2, i + 1] : [i, i + 1, i + 2]; a.fromBufferAttribute(p, t[0]); b.fromBufferAttribute(p, t[1]).sub(a); c.fromBufferAttribute(p, t[2]).sub(a); if (b.cross(c).lengthSq() < 1e-13) continue; for (const k of t) P.push(p.getX(k), p.getY(k), p.getZ(k)); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g;
}
export const CORES = { principal: '#6a7391', metal: '#9aa2ad', energia: GELO, pano: '#7a5a48', detalhe: '#4d6a38' };
