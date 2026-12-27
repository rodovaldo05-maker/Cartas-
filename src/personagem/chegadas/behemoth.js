// BEHEMOTH ANCESTRAL · Ele volta de onde estava enterrado. A cada passo o piso cede e sai do chão mais um par de costelas de um bicho maior que ele, até o caminho virar o lado de dentro de um fóssil.
// Parado, apoia os punhos, espera a poeira assentar e urra: o âmbar acende por baixo de tudo.
import { V, TAU, vai, mola, sorte, peca, junta, rocha, ramo, casco, poe } from '../provocacoes/base.js';
import { amonita, OSSO, BASALTO, rasgo } from '../provocacoes/era.js';
import { plano, esfarela } from './base.js';

const costela = (s) => junta(peca(ramo([[s * 1.75, -0.6, 0], [s * 2.55, 0.9, -0.12], [s * 2.45, 2.7, -0.2], [s * 1.45, 4.05, -0.1], [s * 0.16, 4.45, 0.1]], (t) => 0.27 * (1 - t) ** 0.6 + 0.05, { N: 15, lados: 6, gomo: 0.06, achata: 0.8 }), OSSO, { s: s + 2 }), [0, 1, 2].map((i) => peca(casco([[-0.12, 0, 0.12], [0.12, 0, 0.12], [-0.12, 0, -0.12], [0.12, 0, -0.12], [s * 0.42, 0.22, 0]]), OSSO, { em: [s * (2.5 - 0.04 * i), 0.8 + i * 0.85, -0.15], gira: [0, 0, s * (10 - 24 * i)] })), peca(rocha(0.42, 6 + s, [1.2, 0.7, 1.1], 13), BASALTO, { em: [s * 1.95, 0.05, 0] }), peca(rocha(0.3, 9 + s, [1.1, 0.8, 1], 12), BASALTO, { em: [s * 2.3, 0.02, 0.45] }));
export const behemoth = {
  dur: 14.6, anda: [2.8, 9, 8.4], auge: 11.7,
  planos: [plano(0, 'portao', { ate: [1.9, 0.5, 0.6], para: [0, 2.2, -7], dura: 2.8 }), plano(2.8, 'vulto', { dura: 1.9 }), plano(4.6, 'pes', { dura: 1.6, de: [2, 0.36, 2.3], ate: [1.8, 0.32, 1.9] }), plano(6.2, 'frente', { dura: 2.6, de: [1.6, 0.42, 5.4], ate: [1.1, 0.4, 4.4] }), plano(8.5, 'flanco', { dura: 2.4 }), plano(11, 'gigante', { de: [1.7, 0.24, 3.1], ate: [0.5, 0.25, 4] })],
  cena(P, c) {
    const { fx, b, p0 } = P, cor = P.lume, A2 = '#ffe08a', PO = ['#8f7a5e', '#6e5c48', '#b39a74', '#423c40'], u = P.estado(cor, { topo: 5 }), N = 6, Z = Array.from({ length: N }, (_, i) => -5.7 + i * 0.98), T0 = Z.map(() => 0), M = [1, -1].map((s) => P.malha(costela(s), { n: N, u, larg: 0.03 })), R = rasgo(P, u, { x: 0, z: -2, rx: 3, rz: 1.2, n: 18 }), a = V(), r = Math.random; let fio = 0, arde = 0; u.uGrao.value = 7;
    const con = P.malha(junta(peca(amonita(), OSSO), peca(rocha(0.5, 6, [1, 0.5, 0.8], 13), BASALTO, { em: [0, -0.75, -0.05] })), { n: 4, u, larg: 0.024 }), CON = [[-3.6, -2.6, 0.75, 0.6], [3.7, -3.4, 0.9, -0.5], [-3.4, 0.4, 0.5, 0.9], [3.5, 0.1, 0.6, -0.8]];
    const sai = (i) => { T0[i] = c.t; P.som('pedra'); for (const s of [1, -1]) { const p = P.mundo(s * 1.95, 0, Z[i]); fx.pedras(p, 6, ['#423c40', '#625a60', '#c49a62'], { f: 4, cima: 2.4, t: 0.13, d: 0.8, g: 11, raio: 0.4 }); fx.poeira(p, 5, 3); } };
    return { clima: { ceu: '#7e4d34', nevoa: '#5e4034', luz: '#ffdca6', sol: 0.68, hemi: '#a98f7c', claro: 0.86 }, quando: [0.1, 1.8], resto: 0.9,
      pisa(p, pe, n) { P.som(n % 2 ? 'galope' : 'pisao'); P.som('subgrave'); P.treme(0.16); fx.racha(p, 1.1, cor); fx.anel(p, cor, 0.2, 1.5, 0.35, { chao: true, fino: true }); fx.poeira(p, 6, 2.6); fx.pedras(p, 4, ['#423c40', '#625a60'], { f: 2.6, cima: 2, t: 0.09, d: 0.6, g: 11 }); arde = 1; },
      marcos: [[0.35, () => { P.som('rugeEra'); P.treme(0.1); esfarela(P, 6); }], [1.25, () => { P.som('pisao'); P.som('subgrave'); P.treme(0.18); esfarela(P, 8); arde = 1; }], [2.1, () => { P.som('pisao'); P.som('subgrave'); P.treme(0.2); esfarela(P, 9); arde = 1; }], [9.95, () => { P.som('pisao'); P.som('pedra'); P.treme(0.2); const p = P.mundo(0, 0, 0.7); fx.cratera(p, 1.5); fx.racha(p, 2.4, cor); fx.poeira(p, 12, 3.6); }], [10.5, () => P.som('subgrave')],
        [11.7, () => { arde = 2.2; for (const s of ['rugeEra', 'terror', 'terremoto', 'subgrave']) P.som(s); P.treme(0.3); fx.racha(p0, 4, cor); fx.anel(p0, cor, 0.8, 9, 0.9, { chao: true }); fx.anel(p0, A2, 0.6, 6, 0.6, { chao: true, fino: true }); b.acender?.(cor, 1.6, true); fx.poeira(p0, 20, 6); }], ...[12.1, 12.5, 12.9].map((s) => [s, () => { P.treme(0.16); arde = Math.max(arde, 1.6); fx.anel(p0, cor, 1.4, 8, 0.7, { chao: true, fino: true }); esfarela(P, 3); }])],
      anda({ t, dt, relogio, fim }) {
        const some = vai(fim, 0, 1), ur = vai(t, 11.65, 11.85) * (1 - vai(t, 13, 13.4)); arde = Math.max(0, arde - dt * 1.4); u.uSome.value = some; u.uBanho.value = 0.12 + 0.24 * arde + 0.3 * ur;
        Z.forEach((z, i) => { if (!T0[i] && !fim && t > 2.9 && c.z > z - 0.75) sai(i); const k = T0[i] ? mola((t - T0[i]) / 0.5, 0.7) : 0, s = 0.84 + 0.05 * i, tr = ur * 0.018 * Math.sin(relogio * 39 + i * 2); M.forEach((m, j) => poe(m, i, [tr, -5.2 * (1 - k), z - 0.35], [0.06 * (i % 2 ? 1 : -1), 0.06 * (sorte(i + j) - 0.5), (j ? 1 : -1) * 0.5 * (1 - k)], k ? s : 0)); });
        R.poe(vai(t, 11.66, 12.1) * (1 - 0.6 * some), ur, relogio); CON.forEach(([x, z, s, g], i) => { const k = mola((t - 11.75 - i * 0.08) / 0.4, 0.9) * (1 - some); poe(con, i, [x, -1.4 + (1.4 + 0.5 * s) * k, z], [0.12, g, 0.4 * (i % 2 ? 1 : -1)], k > 0 ? s : 0); });
        if (fim) return; fio -= dt; if (fio < 0 && t > 0.8) { fio = ur ? 0.04 : 0.12; const g = r() * TAU, d = 0.8 + r() * 2.4; fx.estilhaca(P.mundo(Math.sin(g) * d, 0.1, c.z + Math.cos(g) * d, a), 1 + 2 * (ur > 0.5), [cor, A2, '#ff8a2a'], { f: 0.6, g: -1.6, cima: 1, t: 0.09, d: 1.3 }); if (t > 6 && r() < 0.5) fx.pedras(P.mundo((r() - 0.5) * 3, 3.6 + r() * 0.6, Z[Math.floor(r() * N)], a), 1, PO, { f: 0.4, cima: 0, t: 0.07, d: 1, g: 8 }); }
      } };
  },
};

