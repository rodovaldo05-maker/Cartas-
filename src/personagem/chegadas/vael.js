// VAEL · Silêncio. No túnel só existe um olho vermelho. Três portais de prata esperam por ele, entre correntes que descem do céu; ele passa por baixo de cada um sem olhar, e cada um se tranca nas costas dele.
// Parado, ajeita a gravata. Quando baixa o queixo, o olho pisca e tudo o que havia em volta deixa de existir: portais, correntes, cadeados. Fica só ele.
import * as T from 'three';
import { V, TAU, limita, suave, vai, mola, sorte, peca, junta, bloco, poe } from '../provocacoes/base.js';
import { ELO, CADEADO } from '../vazio.js';
import { plano } from './base.js';

const BREU = (m, n) => (n.z > 0.6 || n.y > 0.5 ? '#302e40' : '#1b1a26'), PRATA = (m, n) => (n.z > 0.6 || n.y > 0.4 ? '#c6cfdb' : '#6d7689');
/** Um portal de salão: dois pilares, a verga e a estrela dele no alto. Vão de 2,9 m. */
const portal = () => junta([-1, 1].flatMap((s) => [peca(bloco(0.42, 3.7, 0.42, 0.06, 3), BREU, { em: [s * 1.68, 1.85, 0] }), peca(bloco(0.6, 0.34, 0.6, 0.06, 5), PRATA, { em: [s * 1.68, 0.17, 0] }), peca(bloco(0.58, 0.24, 0.58, 0.05, 7), PRATA, { em: [s * 1.68, 3.62, 0] }), ...[0.9, 1.7, 2.5].map((y) => peca(new T.OctahedronGeometry(0.12), PRATA, { em: [s * 1.68, y, 0.22], escala: [0.7, 1.5, 0.5] })), peca(bloco(0.05, 2.5, 0.05, 0.01, 2), PRATA, { em: [s * 1.5, 1.8, 0.22] }), peca(bloco(0.05, 2.5, 0.05, 0.01, 2), PRATA, { em: [s * 1.86, 1.8, 0.22] })]), peca(bloco(4.1, 0.4, 0.5, 0.08, 9), BREU, { em: [0, 3.94, 0] }), peca(bloco(4.3, 0.12, 0.6, 0.03, 11), PRATA, { em: [0, 4.2, 0] }), peca(bloco(3, 0.07, 0.56, 0.02, 11), PRATA, { em: [0, 3.76, 0] }),
  Array.from({ length: 8 }, (_, i) => { const l = i % 2 ? 0.34 : 0.62; return peca(new T.ConeGeometry(0.085, l, 4), PRATA, { gira: [0, 0, -i * 45], em: [Math.sin(i / 8 * TAU) * l / 2, 4.62 + Math.cos(i / 8 * TAU) * l / 2, 0.05], aceso: 0.3 }); }));
export const vael = {
  dur: 14.4, anda: [2.8, 9, 8.2], nome: 11.6,
  planos: [plano(0, 'vulto', { de: [0.9, 0.5, -0.6], ate: [0.5, 0.45, -3.1], dura: 4.2, f: [34, 36] }), plano(4.2, 'pes', { de: [1.4, 0.32, 2], ate: [1.25, 0.3, 1.6], dura: 1.6 }), plano(5.8, 'alto', { dura: 1.8, de: [2.5, 5, 3.4], ate: [2.1, 4.3, 3.8], olha: [0, 1.3, -3], para: [0, 1.4, -2], f: 46 }), plano(7.6, 'frente', { dura: 1.8, de: [0.9, 0.42, 4.4], ate: [0.6, 0.4, 3.6] }), plano(9.4, 'rosto', { dura: 2.2, de: [0.3, -0.16, 1.95], ate: [-0.12, -0.18, 1.5] }), plano(11.6, 'gigante', { dura: 2.8 })],
  cena(P, c) {
    const { fx, p0, b } = P, u = P.estado('#c6cfdb', { topo: 5 }), uo = P.estado('#ffc65a', { topo: 5 }), m1 = V(); u.uBanho.value = 0.12; uo.uBanho.value = 0.2; c.porta?.luz(0.06);
    const PZ = [-5.1, -3.2, -1.3], portais = P.malha(portal(), { n: 3, u, larg: 0.022 }), NX = 11, SX = 0.33, xis = P.malha(ELO(), { n: 3 * 2 * NX, u, larg: 0.045 }), trancas = P.malha(CADEADO(), { n: 3, u: uo, larg: 0.03 }), foi = [-1, -1, -1], q = new T.Quaternion(), q2 = new T.Quaternion(), Y = V(0, 1, 0), d = V();
    // as correntes que descem do céu, dos dois lados do caminho
    const C = Array.from({ length: 10 }, (_, i) => ({ x: (i % 2 ? 1 : -1) * (2.5 + 1.7 * sorte(i + 2)), z: -6 + i * 0.72, y: 1.3 + 1.5 * sorte(i + 8), f: sorte(i) * TAU })), NE = 17, SE = 0.4, pendem = P.malha(ELO(), { n: C.length * NE, u, larg: 0.045 }), pesos = P.malha(CADEADO(), { n: C.length, u: uo, larg: 0.03 });
    const breu = P.veu(new T.CircleGeometry(5.2, 40).rotateX(-Math.PI / 2), '#07060d', { soma: false, op: 0, ordem: 1 }), fio = P.veu(new T.RingGeometry(0.985, 1, 64).rotateX(-Math.PI / 2), '#c6cfdb', { op: 0, ordem: 2 }); breu.position.set(0, 0.02, -1.4); fio.position.set(0, 0.03, 0); let nega = 0, pisca = 0;
    return { clima: { ceu: '#363a4e', nevoa: '#262937', luz: '#c3d0ea', sol: 0.66, hemi: '#7c839b', claro: 0.88 }, quando: [0.1, 1.2], resto: 0.7,
      pisa(p, pe) { P.som(pe ? 'pisao' : 'pedra'); P.treme(0.05); fx.anel(p, '#c6cfdb', 0.1, 0.8, 0.45, { chao: true, lados: 40, fino: true }); },
      marcos: [[0.5, () => P.som('subgrave')], [1.1, () => P.som('trevas')], [1.8, () => { P.som('correnteDesce'); }], [10.6, () => P.som('tecido_1')], [11.05, () => P.som('tecido_2')], [12.4, () => P.som('subgrave')],
        [13.6, () => { nega = 1; P.som('olho'); P.som('negacao'); P.som('elosPartem'); P.treme(0.16); fx.olhoDoVazio(b, 1.7, 0.3); b.acender(b.visual.energia, 1); fx.anel(p0, '#c6cfdb', 7, 0.3, 0.55, { chao: true, lados: 40, fino: true }); }]],
      anda({ t, dt, relogio, fim }) {
        const apaga = nega ? vai(t, 13.62, 13.98) : 0, some = Math.max(suave(fim), apaga), chega = vai(t, 1.2, 2.6); u.uSome.value = Math.max(some, 1 - chega); uo.uSome.value = some;
        if (c.z < -3.4 && dt) { if ((pisca -= dt) < 0) { pisca = 0.62; fx.olhoDoVazio(b, 0.8, 0.44); } }
        PZ.forEach((z, i) => {
          poe(portais, i, [0, 0, z], null, 1); if (foi[i] < 0 && t > 2.8 && c.z > z + 0.55) { foi[i] = t; P.som('correnteDesce'); } const s = foi[i] < 0 ? 0 : t - foi[i], k = suave(s / 0.22); if (foi[i] > 0 && s - dt < 0.24 && s >= 0.24) { P.som('cadeado'); P.treme(0.1); P.mundo(0, 1.95, z, m1); fx.clarao(m1, '#ffc65a', 0.9); fx.estilhaca(m1, 10, ['#ffc65a', '#c6cfdb'], { f: 3.4, g: 8, t: 0.08, d: 0.6 }); }
          const bate = 1 + 0.35 * Math.max(0, 1 - Math.abs(s - 0.26) / 0.1); poe(trancas, i, [0, 1.95, z + 0.06], [0, Math.PI, 0.02 * Math.sin(relogio * 2 + i)], s > 0.16 ? 0.62 * bate : 0);
          for (const [j, l] of [[0, 1], [1, -1]]) { d.set(-l * 2.9, -3.3, 0).normalize(); q.setFromUnitVectors(Y, d); for (let n = 0; n < NX; n++) { const f = n / (NX - 1); poe(xis, (i * 2 + j) * NX + n, [l * 1.45 * (1 - 2 * f), 3.6 - 3.3 * f, z], null, f <= k + 0.01 && k > 0 && Math.abs(f - 0.5) > 0.12 ? SX * 1.35 : 0, q2.setFromAxisAngle(Y, n % 2 ? Math.PI / 2 : 0).premultiply(q)); } }
        });
        C.forEach((o, i) => { const desce = 6 * (1 - mola(vai(t, 1.7 + i * 0.12, 2.6 + i * 0.12), 0.7)), a = 0.05 * Math.sin(relogio * 1.1 + o.f); poe(pesos, i, [o.x + a * -2, o.y + desce, o.z], [0, relogio * 0.4 + o.f, a], 0.4); for (let n = 0; n < NE; n++) poe(pendem, i * NE + n, [o.x + a * -2 * (1 - n / NE), o.y + 0.36 + desce + n * SE * 0.76, o.z], [0, relogio * 0.4 + o.f + (n % 2 ? Math.PI / 2 : 0), a], SE); });
        breu.material.opacity = 0.5 * chega * (1 - suave(fim)); fio.material.opacity = 0.8 * vai(t, 9, 9.6) * (1 - some); fio.scale.setScalar(0.4 + 3.4 * limita((t - 9) / 4));
      } };
  },
};
