// CERNE · A mata vem buscar o filho dela: raízes saem do túnel e viram uma alameda, cada pegada dele brota, e quando ele para uma árvore maior que o portão cresce às costas dele.
import { V, TAU, vai, sorte, limita, peca, junta, ramo, rocha } from '../provocacoes/base.js';
import { plano, canteiro, local } from './base.js';

const CASCA = (m, n) => (n.y > 0.35 ? '#94633a' : sorte(Math.round(m.x * 5) + Math.round(m.y * 3)) > 0.5 ? '#74492a' : '#5c3a22'), FOLHA = (m, n) => (n.y > 0.35 ? '#b4d04c' : n.y > -0.2 ? '#82a93b' : '#56782d');
/** Uma árvore que cresce do pé à copa entre as idades `de` e `ate`; o tronco se curva `curva` metros para o lado do caminho. */
const arvore = (x, z, h, r, curva, s, de, ate, copa) => {
  const pts = [[x, -0.4, z], [x + curva * 0.1, h * 0.3, z + 0.12], [x + curva * 0.45, h * 0.66, z - 0.08], [x + curva, h, z]], l = [peca(ramo(pts, (t) => r * (1.25 - t) ** 1.3 + 0.05, { N: 8, de, ate }), CASCA, { s })];
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + s, d = i ? copa * 0.72 : 0, c = [x + curva * 1.15 + Math.sin(a) * d, h + copa * (i ? 0.02 + 0.3 * sorte(i + s) : 0.45), z + Math.cos(a) * d * 0.8]; l.push(peca(rocha(copa * (0.62 + 0.2 * sorte(i * 3 + s)), i + s, [1.1, 0.74, 1], 14), FOLHA, { em: c, idade: ate - 0.12 + 0.1 * sorte(i + s * 3), eixo: c, s: i + s })); } return l;
};

export const original = {
  dur: 14.4, anda: [2.5, 8.7, 8.4], nome: 11,
  planos: [plano(0, 'portao'), plano(2.7, 'vulto', { dura: 1.8 }), plano(4.4, 'pes', { dura: 1.7 }), plano(6, 'costas', { dura: 1.6, de: [0.85, 0.95, -3.2], ate: [1, 0.8, -2.8] }), plano(7.5, 'frente', { dura: 1.9 }), plano(9.4, 'rosto', { dura: 1.2 }), plano(10.6, 'gigante', { ate: [0.6, 0.27, 3.9], para: [0, 2.3, -1] })],
  cena(P) {
    const { fx, lut, p0 } = P, cor = '#a6e04a', u = P.estado(cor, { topo: 8 }), ug = P.estado(cor, { topo: 10 }), r = Math.random; u.uBanho.value = 0.12; ug.uBanho.value = 0.16; u.uCresce.value = ug.uCresce.value = 0;
    // a alameda: raízes rente ao chão dos dois lados e um par de árvores a cada metro e meio, que se inclinam por cima do caminho
    const L = []; for (const s of [1, -1]) { for (let k = 0; k < 2; k++) L.push(peca(ramo(Array.from({ length: 7 }, (_, i) => [s * (2.1 + k * 0.45 + 0.24 * Math.sin(i * 1.9 + k * 2 + s)), i % 2 ? 0.16 : 0.02, -9 + i * 1.62]), (t) => 0.17 * (1 - 0.7 * t), { N: 14, lados: 5, de: 0, ate: 0.95 }), CASCA, { s: k })); for (let i = 0; i < 4; i++) L.push(arvore(s * (2.5 + 0.2 * (i % 2)), -5.4 + i * 1.75, 2.9 + 0.35 * sorte(i + s), 0.17, -s * 0.75, i * 3 + s + 2, 0.36 + i * 0.16, 0.72 + i * 0.16, 0.95)); }
    P.malha(junta(L), { u, cresce: true, larg: 0.022 });
    // a árvore dele
    const G = [peca(ramo([[0, -0.6, -4], [0.25, 1.6, -4.1], [-0.2, 3.6, -3.9], [0.1, 5.8, -4]], (t) => 0.86 * (1.1 - t) ** 0.8 + 0.12, { N: 10, lados: 8, de: 0, ate: 0.5 }), CASCA)];
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + 0.3, x = Math.sin(a), z = Math.cos(a); G.push(peca(ramo([[x * 0.4, 0.7, -4 + z * 0.4], [x * 1.3, 0.35, -4 + z], [x * 2.5, 0.1, -4 + z * 1.6], [x * 3.4, -0.2, -4 + z * 2]], (t) => 0.3 * (1.1 - t), { N: 7, lados: 5, de: 0.02, ate: 0.4 }), CASCA, { s: i })); }
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, x = Math.sin(a), z = Math.cos(a) * 0.55, y = 4 + 1.5 * sorte(i); G.push(peca(ramo([[0, y, -4], [x * 1.6, y + 1, -4 + z * 1.4], [x * 3.3, y + 1.5 + sorte(i + 3), -4 + z * 2.4]], (t) => 0.27 * (1.1 - t), { N: 6, lados: 5, de: 0.42, ate: 0.78 }), CASCA, { s: i })); for (let j = 0; j < 2; j++) { const c = [x * (3.2 - j * 1.4), y + 1.9 + sorte(i + 3) + j * 0.9, -4 + z * (2.4 - j)]; G.push(peca(rocha(1.45 - j * 0.1, i * 2 + j + 5, [1.15, 0.72, 1], 18), FOLHA, { em: c, idade: 0.7 + 0.2 * sorte(i * 2 + j), eixo: c, s: i })); } }
    P.malha(junta(G), { u: ug, cresce: true, larg: 0.034 });
    // o que brota onde ele pisa
    const folha = (a, h, c) => peca(ramo([[0, 0, 0], [Math.sin(a) * h * 0.3, h * 0.6, Math.cos(a) * h * 0.3], [Math.sin(a) * h * 0.75, h * 0.85, Math.cos(a) * h * 0.75]], (t) => 0.035 * Math.sin(Math.PI * Math.min(1, t + 0.12)) + 0.004, { N: 4, lados: 3 }), c), broto = canteiro(P.malha(junta([0, 1.3, 2.5, 3.8, 5].map((a, i) => folha(a, 0.3 + 0.07 * (i % 3), i % 2 ? '#8fbf3e' : '#6b9a33')), peca(rocha(0.055, 4), '#f6e27a', { em: [0.02, 0.34, 0], aceso: 0.6 })), { n: 60, u, larg: 0.007 }), 60, { dura: 0.5 });
    let cai = 0; const planta = (x, z, t, n, a = 0.32) => { for (let i = 0; i < n; i++) { const g = r() * TAU, d = 0.1 + r() * a; broto.solta(x + Math.sin(g) * d, z + Math.cos(g) * d, t + i * 0.05); } };
    return { clima: { ceu: '#d6d58c', nevoa: '#8c9a68', luz: '#fff0b8', sol: 0.95, hemi: '#a9c08c', claro: 1 }, quando: [0.3, 2.4], resto: 1,
      pisa(p, pe, n) { const [x, z] = local(P, p); planta(x, z, this.t, 4); fx.poeira(p, 4, 1.4); fx.anel(p, cor, 0.1, 0.7, 0.45, { chao: true, fino: true }); if (n % 2) P.som('raiz'); },
      marcos: [[0.3, () => { P.som('raiz'); P.treme(0.035); }], [1.1, () => P.som('madeira')], [2.2, () => P.som('raiz')], [9.6, () => { P.som('def_raizes'); P.som('terremoto'); P.treme(0.12); fx.racha(P.mundo(0, 0, -2.6), 2.4, cor); fx.poeira(P.mundo(0, 0, -3), 22, 5); }], [10.4, () => { P.som('madeira'); P.treme(0.14); }],
        [11, () => { P.som('def_raizes'); P.som('florada'); lut.b.acender(cor, 1.3, true); fx.anel(p0, cor, 0.5, 6, 0.9, { chao: true, fino: true }); fx.clarao(P.osso('Spine2'), cor, 1.8); planta(0, 0.4, 11, 14, 1.5); }]],
      anda({ t, dt, fim }) {
        this.t = t; u.uSome.value = ug.uSome.value = vai(fim, 0, 1); u.uCresce.value = 0.55 * vai(t, 0.2, 2.6) + 0.75 * limita((t - 2.4) / 5.4); ug.uCresce.value = 1.15 * vai(t, 9.5, 12); broto.cresce(t, 1 - vai(fim, 0, 0.8));
        cai -= dt; if (t > 10.6 && cai < 0 && !fim) { cai = 0.05; fx.estilhaca(P.mundo((r() - 0.5) * 7, 5 + r() * 2, -3.4 + r() * 4), 1, ['#b4d04c', '#82a93b', '#e8d85a'], { f: 0.6, g: 0.9, t: 0.13, d: 2.4, cima: 0, alonga: 1.6 }); }
      } };
  },
};
