// A Balança de Ma'at: coluna de ouro, travessão com as asas abertas, dois pratos presos por correntes, o coração num e a pena no outro.
// A mesma peça serve de contador sobre a cabeça do Anúbis, de colosso na habilidade, na provocação e na finalização: só muda o tamanho. Aqui ela mede 1 de altura.
import * as T from 'three';
import { peca, junta, bloco, chapa, ramo, cel, contorno, estado, V, TAU } from './provocacoes/base.js';

export const OURO = '#b8863f', OURO_CLARO = '#dcb064', OURO_ESCURO = '#7d5526', LAPIS = '#27406e', TURQUESA = '#2fe0d0', AREIA = ['#e2bf78', '#c9994f', '#a87a3a', '#f4dfa6'];
const BRACO = 0.56, FIO = 0.36, EIXO = 0.93; // meio travessão; comprimento das correntes; altura em que o travessão gira

/** Contorno do coração e da pena, em volta da origem. */
const CORACAO = Array.from({ length: 18 }, (_, i) => { const a = i / 18 * TAU; return [0.0072 * 16 * Math.sin(a) ** 3, 0.0076 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))]; }).reverse();
const PENA = [[-0.012, -0.2], [0.014, -0.2], [0.02, -0.12], [0.062, -0.05], [0.082, 0.04], [0.086, 0.12], [0.1, 0.17], [0.078, 0.21], [0.03, 0.222], [-0.026, 0.19], [-0.062, 0.12], [-0.07, 0.03], [-0.052, -0.06], [-0.018, -0.12]];
/** Uma asa aberta sobre o travessão: três fileiras de penas. `s`: lado. */
const asa = (s) => { const l = []; for (let f = 0; f < 2; f++) for (let i = 0; i < 6 - f; i++) { const x = 0.075 + i * 0.066, h = (f ? 0.075 : 0.125) * (1 - 0.075 * i), a = -24 - i * 7; l.push(peca(chapa([[-0.026, 0], [0.026, 0], [0.031, h * 0.72], [0.012, h], [-0.02, h * 0.92], [-0.03, h * 0.6]], 0.016 + f * 0.012, 0.004), f ? OURO_CLARO : i % 2 ? LAPIS : '#2f7f86', { gira: [0, 0, s * a], em: [s * x, 0.018 - i * 0.002, f * 0.012], s: i + f * 9, tom: 0.1 })); } return l; };

let feito; export const pecasDaBalanca = () => {
  if (feito) return feito; const cil = (a, b, h, n = 8) => new T.CylinderGeometry(a, b, h, n), aro = (r, y, h = 0.026, cor = OURO_CLARO) => peca(cil(r, r, h), cor, { em: [0, y, 0] });
  const coluna = junta(
    peca(bloco(0.52, 0.06, 0.4, 0.014), '#a58a5e', { em: [0, 0.03, 0] }), peca(bloco(0.4, 0.06, 0.3, 0.014), OURO, { em: [0, 0.09, 0] }), peca(bloco(0.27, 0.06, 0.21, 0.014), OURO_ESCURO, { em: [0, 0.15, 0] }),
    [-1, 1].map((s) => peca(bloco(0.05, 0.03, 0.02, 0.005), TURQUESA, { em: [s * 0.12, 0.09, 0.155], aceso: 1, tom: 0.05 })), peca(new T.OctahedronGeometry(0.03), TURQUESA, { escala: [1, 0.8, 0.5], em: [0, 0.092, 0.156], aceso: 1, tom: 0.05 }),
    peca(cil(0.036, 0.052, 0.62), (m) => (Math.floor((m.y + 2) * 19) % 3 ? OURO : OURO_ESCURO), { em: [0, 0.48, 0] }), aro(0.066, 0.2), aro(0.056, 0.36, 0.05, LAPIS), aro(0.06, 0.4), aro(0.06, 0.32), aro(0.054, 0.62), aro(0.052, 0.75),
    [0, 1, 2, 3, 4, 5, 6, 7].map((i) => peca(chapa([[-0.022, 0], [0.022, 0], [0.034, 0.075], [0, 0.125], [-0.034, 0.075]], 0.014, 0.004), i % 2 ? LAPIS : OURO_CLARO, { matriz: new T.Matrix4().makeRotationY(i * TAU / 8).multiply(new T.Matrix4().makeTranslation(0, 0.76, 0.045)).multiply(new T.Matrix4().makeRotationX(0.42)) })), // o capitel em flor de lótus
    peca(cil(0.024, 0.024, 0.09), OURO, { em: [0, 0.89, 0] }),
  );
  const trave = junta(
    [-1, 1].map((s) => peca(ramo([[0, 0, 0], [s * 0.2, 0.004, 0], [s * 0.42, -0.006, 0], [s * BRACO, 0.022, 0], [s * (BRACO + 0.05), 0.07, 0]], (t) => 0.03 - 0.014 * t, { N: 7, lados: 6 }), OURO)), [-1, 1].map((s) => peca(new T.OctahedronGeometry(0.026), TURQUESA, { em: [s * (BRACO + 0.052), 0.084, 0], aceso: 1, tom: 0.05 })), asa(1), asa(-1),
    peca(cil(0.088, 0.088, 0.05, 12), OURO_CLARO, { gira: [90, 0, 0], em: [0, 0.03, 0.004] }), peca(cil(0.06, 0.06, 0.064, 10), OURO_ESCURO, { gira: [90, 0, 0], em: [0, 0.03, 0.004] }), peca(new T.OctahedronGeometry(0.046), TURQUESA, { escala: [1, 1, 0.8], em: [0, 0.03, 0.018], aceso: 1, tom: 0.05 }), peca(bloco(0.02, 0.13, 0.02, 0.004), OURO_CLARO, { em: [0, 0.15, 0] }), peca(new T.OctahedronGeometry(0.026), OURO_CLARO, { em: [0, 0.225, 0] }),
  );
  const prato = junta([0, 1, 2].map((i) => { const a = i * TAU / 3 + 0.5; return peca(ramo([[0, 0, 0], [Math.cos(a) * 0.1, -FIO * 0.52, Math.sin(a) * 0.1], [Math.cos(a) * 0.185, -FIO, Math.sin(a) * 0.185]], () => 0.0075, { N: 6, lados: 4, gomo: 0.4 }), OURO_CLARO); }), peca(cil(0.205, 0.2, 0.022, 12), OURO_CLARO, { em: [0, -FIO, 0] }), peca(cil(0.19, 0.075, 0.06, 12), OURO, { em: [0, -FIO - 0.04, 0] }), peca(new T.OctahedronGeometry(0.024), TURQUESA, { em: [0, -FIO - 0.085, 0], aceso: 1, tom: 0.05 }));
  const coracao = junta(peca(chapa(CORACAO, 0.13, 0.045), (m, q) => (q.y > 0.35 ? '#f0606a' : q.y < -0.35 ? '#7e1626' : '#c62b3a'), { aceso: 0.35, tom: 0.1 }), peca(ramo([[0.012, 0.075, 0], [0.02, 0.11, 0], [0.05, 0.135, 0.01]], (t) => 0.022 - 0.006 * t, { N: 3, lados: 5 }), '#8c1b2a'), peca(ramo([[-0.018, 0.075, 0], [-0.026, 0.12, 0.006]], (t) => 0.018 - 0.006 * t, { N: 2, lados: 5 }), '#e0808a')).translate(0, -FIO + 0.135, 0);
  const pena = junta(peca(chapa(PENA, 0.026, 0.009), (m) => (m.y > 0.12 ? '#ffffff' : m.y < -0.13 ? '#b9e9e2' : '#dcfbf4'), { aceso: 0.55, tom: 0.08 }), peca(ramo([[0, -0.235, 0], [0.004, -0.05, 0.014], [0.02, 0.1, 0.014], [0.045, 0.19, 0.01]], (t) => 0.0095 * (1 - 0.6 * t), { N: 6, lados: 4 }), TURQUESA, { aceso: 1, tom: 0.05 }), [-1, 1].map((s) => peca(chapa([[0, 0], [0.05, 0.028], [0.045, 0.04], [0, 0.018]], 0.034, 0.002), '#8fd9cf', { gira: [0, s < 0 ? 180 : 0, 0], em: [s * 0.012, 0.02 + s * 0.03, 0], aceso: 0.6 }))).translate(0, -FIO + 0.24, 0);
  return (feito = { coluna, trave, prato, coracao, pena });
};
/** Monta a balança inteira. `malha(geo, op)`: quem veste a peça (P.malha nas cenas). `pende(k)`: de −1 (a pena pesa) a 1 (o coração pesa). `solto`: o quanto cada prato ainda balança. */
export function montaBalanca(malha, { coluna = true, larg = 0.006, ...op } = {}) {
  const G = pecasDaBalanca(), g = new T.Group(), trave = new T.Group(), pE = new T.Group(), pD = new T.Group(), faz = (geo, pai) => { const m = malha(geo, { larg, ...op }); pai.add(m); return m; }; g.add(trave, pE, pD); trave.position.y = EIXO; if (coluna) faz(G.coluna, g); faz(G.trave, trave); faz(G.prato, pE); faz(G.prato, pD);
  const coracao = faz(G.coracao, pE), pena = faz(G.pena, pD);
  const o = { g, trave, pE, pD, coracao, pena, k: 0, /** `t`: relógio, para os pratos nunca pararem de todo. */ pende(k, t = 0, vai = 0.012) { o.k = k; const a = k * 0.4 + Math.sin(t * 1.7) * vai; trave.rotation.z = a; for (const [p, s] of [[pE, -1], [pD, 1]]) { p.position.set(s * BRACO * Math.cos(a), EIXO + s * BRACO * Math.sin(a) + 0.02, 0); p.rotation.set(Math.sin(t * 1.3 + s) * vai * 2, t * 0.12 * s, Math.sin(t * 1.9 + s * 2) * vai * 2.4); } } };
  o.pende(0); return o;
}
/** Selo do chão: dois aros e doze sinais (ankh, olho, água e pena), chato, de raio 1. */
let selo; export const seloDeMaat = () => {
  if (selo) return selo; const P = [], tri = (...l) => { for (const [x, y] of l) P.push(x, 0, -y); }, quad = (a, b, c, d) => tri(a, b, c, a, c, d), aro = (r0, r1, n = 36) => { for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU, p = (r, t) => [Math.cos(t) * r, Math.sin(t) * r]; quad(p(r0, a), p(r1, a), p(r1, b), p(r0, b)); } }; aro(0.96, 1); aro(0.7, 0.72); aro(0.3, 0.325, 24);
  const risco = (R, x0, y0, x1, y1, l = 0.016) => { const L = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / L * l, ny = (x1 - x0) / L * l; quad(R(x0 + nx, y0 + ny), R(x0 - nx, y0 - ny), R(x1 - nx, y1 - ny), R(x1 + nx, y1 + ny)); };
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, R = (x, y) => [Math.cos(a) * (0.84 + y) + Math.sin(a) * x, Math.sin(a) * (0.84 + y) - Math.cos(a) * x]; if (i % 4 === 0) { risco(R, 0, -0.09, 0, 0.01); risco(R, -0.05, 0.005, 0.05, 0.005); for (let j = 0; j < 6; j++) { const t = j / 6 * TAU, u = (j + 1) / 6 * TAU; risco(R, Math.sin(t) * 0.032, 0.052 - Math.cos(t) * 0.042, Math.sin(u) * 0.032, 0.052 - Math.cos(u) * 0.042, 0.01); } } else if (i % 4 === 1) { for (const y of [-0.05, 0, 0.05]) for (let j = 0; j < 4; j++) risco(R, -0.07 + j * 0.035, y + (j % 2 ? 0.016 : -0.016), -0.035 + j * 0.035, y + (j % 2 ? -0.016 : 0.016), 0.009); } else if (i % 4 === 2) { risco(R, -0.07, 0, 0, 0.045, 0.011); risco(R, 0, 0.045, 0.07, 0, 0.011); risco(R, -0.07, 0, 0, -0.04, 0.011); risco(R, 0, -0.04, 0.07, 0, 0.011); quad(R(-0.018, 0), R(0, 0.02), R(0.018, 0), R(0, -0.018)); risco(R, 0.01, -0.04, 0.03, -0.085, 0.01); } else { risco(R, 0, -0.09, 0, 0.085, 0.01); risco(R, 0, 0.085, 0.045, 0.05, 0.01); risco(R, 0.045, 0.05, 0.03, -0.03, 0.01); risco(R, 0.03, -0.03, 0, -0.05, 0.01); } }
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, p = (r, t) => [Math.cos(t) * r, Math.sin(t) * r]; tri(p(0.36, a - 0.12), p(0.62, a), p(0.36, a + 0.12)); }
  return (selo = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(P, 3)));
};
export { estado, cel, contorno, V, TAU };
