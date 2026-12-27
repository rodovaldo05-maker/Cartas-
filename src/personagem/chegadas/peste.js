// DOUTOR DA PESTE · Visita de rotina. A névoa chega antes, rente ao chão, e os postes de ferro acendem sozinhos conforme ele passa, um de cada lado, vermelhos como as lentes dele.
// Ele não tem pressa. Para, toca a aba da cartola para a plateia e, quando abre os braços, os corvos que estavam quietos nos postes levantam todos juntos.
import { V, TAU, vai, mola, sorte, peca, junta, rocha, ramo, bloco, casco, mancha, poe } from '../provocacoes/base.js';
import { corvos, cruzDeOsso } from '../provocacoes/laboratorio.js';
import { plano, esfarela } from './base.js';

const FERRO = (m, n) => (n.y > 0.5 ? '#6a6470' : n.y > -0.3 ? '#3a3642' : '#211f28');
/** O poste: base em garra, haste torcida, um braço em voluta e a gaiola do lampião pendurada para dentro do caminho. */
const poste = (s) => junta([0, 1, 2].map((i) => { const a = i / 3 * TAU; return peca(ramo([[0, 0.5, 0], [Math.sin(a) * 0.2, 0.2, Math.cos(a) * 0.2], [Math.sin(a) * 0.42, 0.04, Math.cos(a) * 0.42]], (t) => 0.07 - 0.03 * t, { N: 5, lados: 5 }), FERRO); }), peca(ramo([[0, 0.3, 0], [0, 1.8, 0], [0, 3.3, 0]], (t) => 0.075 - 0.02 * t, { N: 12, lados: 5, gomo: 0.1, torce: 5 }), FERRO), peca(casco([[-0.06, 3.3, 0], [0.06, 3.3, 0], [0, 3.3, 0.06], [0, 3.3, -0.06], [0, 3.75, 0]]), FERRO),
  peca(ramo([[0, 2.75, 0], [-s * 0.3, 3.25, 0], [-s * 0.72, 3.22, 0], [-s * 0.78, 2.98, 0]], (t) => 0.05 - 0.015 * t, { N: 9, lados: 5 }), FERRO), peca(casco([[-s * 0.78 - 0.2, 2.76, 0.2], [-s * 0.78 + 0.2, 2.76, 0.2], [-s * 0.78 - 0.2, 2.76, -0.2], [-s * 0.78 + 0.2, 2.76, -0.2], [-s * 0.78, 3.0, 0]]), FERRO), peca(bloco(0.3, 0.06, 0.3, 0.02, 3), FERRO, { em: [-s * 0.78, 2.28, 0] }), [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([x, z]) => peca(ramo([[-s * 0.78 + x * 0.17, 2.77, z * 0.17], [-s * 0.78 + x * 0.13, 2.29, z * 0.13]], () => 0.02, { N: 2, lados: 4, gomo: 0 }), FERRO)));
export const peste = {
  dur: 14.6, anda: [2.8, 9, 8.4], nome: 11.7,
  planos: [plano(0, 'portao', { ate: [1.9, 0.5, 0.6], para: [0, 2.2, -7], dura: 2.8 }), plano(2.8, 'vulto', { dura: 1.9 }), plano(4.6, 'pes', { dura: 1.6 }), plano(6.2, 'frente', { dura: 2.6 }), plano(8.9, 'costas', { dura: 1.4 }), plano(10.3, 'rosto', { dura: 1.35, de: [0.95, -0.24, 2.1], ate: [0.7, -0.26, 1.75] }), plano(11.6, 'gigante')],
  cena(P, c) {
    const { fx, lut, p0 } = P, cor = P.lume, u = P.estado(cor, { topo: 5 }), N = 4, Z = [-5.4, -3.7, -2.0, -0.3], L = [], a = V(), r = Math.random, M = [1, -1].map((s) => P.malha(poste(s), { n: N, u, larg: 0.02 })); u.uBanho.value = 0.2; let nev = 0, voa = 0, abriu = 0;
    for (let i = 0; i < N; i++) for (const s of [1, -1]) L.push({ s, i, x: s * 2.35, z: Z[i] + (s > 0 ? 0 : 0.35), t: 0, a: 0 }); const chama = P.malha(junta(peca(rocha(0.12, 4, [1, 1.5, 1], 16), (m, n, i) => (i % 3 ? '#ff3a3a' : '#ffb0a0'), { aceso: 1 })), { n: L.length, u, larg: 0.012, sombra: false }), halo = P.veus(new P.T.CircleGeometry(0.5, 30), '#ff2a30', L.length, { op: 0.14 });
    // a névoa: camadas chatas, rentes ao piso, que deslizam devagar e se abrem onde ele pisa
    const NV = 40, manto = [['#4a1420', 0.34], ['#8a2430', 0.2]].map(([h, op], q) => P.veus(mancha(1, 9, 3 + q * 4, 0.3), h, NV / 2, { soma: false, op, ordem: 3 + q })), V0 = Array.from({ length: NV }, (_, i) => ({ x: (sorte(i) - 0.5) * 6.4, z: -7.2 + 8.6 * sorte(i + 11), y: 0.05 + 0.34 * sorte(i + 5), s: 0.7 + 1.1 * sorte(i + 7), g: sorte(i + 2) * TAU }));
    const cz = P.malha(cruzDeOsso(2.1), { u, larg: 0.026 }), B = corvos(P, L.map((q) => [q.x, 3.78, q.z]).concat([[-0.85, 4.62, -3.4], [0.85, 4.62, -3.4]]), [0, 3.4, -1.6, 4.2]);
    return { clima: { ceu: '#4a2630', nevoa: '#3c2229', luz: '#ffc2b4', sol: 0.55, hemi: '#8c7480', claro: 0.8 }, quando: [0.1, 1.8], resto: 0.9,
      pisa(p, pe, n) { fx.anel(p, cor, 0.1, 0.7, 0.4, { chao: true, fino: true }); if (n % 2) P.som('frasco'); },
      marcos: [[0.3, () => { P.som('chiado'); P.som('corvos'); }], [0.8, () => P.som('corrente')], [1.9, () => { P.som('nevoaBico'); esfarela(P, 3); }], [9.6, () => P.som('subgrave')], [10.95, () => P.som('garra')],
        [11.65, () => { abriu = 1; for (const s of ['corvos', 'terror', 'frascoSaca', 'subgrave']) P.som(s); P.treme(0.2); fx.anel(p0, cor, 0.6, 8, 0.9, { chao: true }); fx.anel(p0, '#ffd2c2', 0.4, 5, 0.6, { chao: true, fino: true }); lut.b.acender?.(cor, 1.4, true); for (const q of L) fx.clarao(P.mundo(q.x - q.s * 0.78, 2.52, q.z), cor, 1.1); }], [12.6, () => P.som('chiado')]],
      anda({ t, dt, relogio, fim }) {
        const some = vai(fim, 0, 1); u.uSome.value = some; if (abriu) voa = Math.min(1, voa + dt / 0.9);
        L.forEach((q, j) => { if (!q.t && !fim && t > 0.6 + 0.12 * j) q.t = t; const k = q.t ? mola((t - q.t) / 0.6, 0.55) : 0; if (!q.a && t > 2.9 && c.z > q.z - 1.1) { q.a = t; P.som('frasco'); fx.clarao(P.mundo(q.x - q.s * 0.78, 2.52, q.z), cor, 0.7); } const e = q.a ? mola((t - q.a) / 0.35, 0.8) : 0, bal = 0.03 * Math.sin(relogio * 1.4 + j), h = -4.2 * (1 - k); poe(M[q.s > 0 ? 0 : 1], q.i, [q.x, h, q.z], [0, 0.12 * q.s, bal * 0.3], k ? 1 : 0); poe(chama, j, [q.x - q.s * 0.78, 2.5 + h + 0.02 * Math.sin(relogio * 9 + j), q.z - q.s * 0.09], [0, relogio * 2 + j, 0], e * (0.95 + 0.12 * Math.sin(relogio * 17 + j * 3)) * (1 + 0.35 * voa)); poe(halo, j, [q.x - q.s * 0.78, 2.5 + h, q.z - q.s * 0.09], [0, 0, 0.5 * relogio], e * (1 + 0.1 * Math.sin(relogio * 13 + j)) * (1 - some)); });
        const kc = mola((t - 11.7) / 0.6, 0.6); cz.visible = kc > 0; cz.position.set(0, -2.6 + 6.0 * kc, -3.4); cz.rotation.y = 0.12 * Math.sin(relogio * 0.8); cz.scale.setScalar(1.05); B.poe(vai(t, 0.8, 2.4), voa, relogio, some);
        const vem = vai(t, 0, 2.6) * (1 - some); V0.forEach((q, i) => { const x = q.x + 0.5 * Math.sin(relogio * 0.35 + i), z = q.z + 0.6 * Math.sin(relogio * 0.27 + i * 2), d = Math.hypot(x, z - c.z), k = mola(vem * 1.5 - 0.5 * sorte(i + 3), 0.3) * (0.45 + 0.55 * vai(d, 0.3, 1.5)); poe(manto[i % 2], i >> 1, [x, q.y * (0.6 + 0.2 * Math.sin(relogio * 0.8 + i)), z], [0, q.g + relogio * 0.08 * (i % 2 ? 1 : -1), 0], [q.s * 1.5 * k, 1, q.s * k]); });
        if (fim) return; nev -= dt; if (nev < 0 && t > 0.2) { nev = 0.05; if (abriu && r() < 0.6) { const g = r() * TAU; fx.estilhaca(P.mundo(Math.sin(g) * 2.6, 0.1, Math.cos(g) * 2.2, a), 1, [cor, '#ff8a7a'], { f: 0.5, g: -1.3, cima: 1, t: 0.08, d: 1.4 }); } }
      } };
  },
};
