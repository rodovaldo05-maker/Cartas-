// VANGUARDA · Uma guarda de honra de luz se levanta dos dois lados e cruza as lanças. Ela se abre passo a passo diante dele; no fim ele finca o escudo e uma muralha inteira sobe atrás.
import { V, vai, mola, sorte, peca, junta, rocha, bloco, casco, chapa, poe } from '../provocacoes/base.js';
import { plano } from './base.js';

const ACO = (m, n) => (n.y > 0.4 ? '#d5e4f4' : n.z > 0.35 ? '#9fb4cf' : '#6b80a2'), FUNDO = (m, n) => (n.y > 0.3 ? '#5a6f96' : '#38496b');
export const vanguarda = {
  dur: 14.4, anda: [2.7, 8.9, 8.4], nome: 11.2,
  planos: [plano(0, 'portao', { ate: [0.8, 0.7, 1.4], de: [2, 1.4, 4.4] }), plano(2.8, 'vulto', { de: [0.4, 0.5, -0.6], ate: [0.25, 0.42, -1.8], olha: [0, 1.7, -9], para: [0, 1.8, -6.4], dura: 2 }), plano(4.8, 'frente', { de: [0.9, 0.4, 4.4], ate: [0.7, 0.35, 3.5], dura: 2.4 }), plano(7.2, 'costas', { de: [0.75, 0.9, -2.6], ate: [0.85, 0.8, -2.3], dura: 1.6 }), plano(8.8, 'rosto', { dura: 1.1 }), plano(9.9, 'heroi', { dura: 1 }), plano(10.75, 'gigante')],
  cena(P, c) {
    const { T, fx, lut, p0 } = P, cor = P.lume, u = P.estado(cor, { topo: 3 }), um = P.estado(cor, { topo: 6 }), Z = new T.Vector3(0, 0, 1), q = new T.Quaternion(), Y = new T.Vector3(0, 1, 0), g = new T.Quaternion(); u.uBanho.value = 0.42; um.uBanho.value = 0.4; u.uSome.value = 0;
    // cada guarda: manto, couraça, elmo fechado com crista e o escudo no braço
    const soldado = junta(peca(new T.CylinderGeometry(0.27, 0.46, 1.25, 8), FUNDO, { em: [0, 0.62, 0] }), peca(bloco(0.78, 0.66, 0.46, 0.12, 3), ACO, { em: [0, 1.48, 0] }), ...[1, -1].flatMap((s) => [peca(rocha(0.23, 4, [1.05, 0.72, 1], 14), ACO, { em: [s * 0.45, 1.74, 0] }), peca(bloco(0.2, 0.62, 0.22, 0.05, 5), FUNDO, { em: [s * 0.5, 1.36, 0.08], gira: [-14, 0, s * 4] })]), peca(bloco(0.36, 0.42, 0.4, 0.1, 7), ACO, { em: [0, 2.05, 0] }), peca(bloco(0.25, 0.05, 0.05, 0.01, 2), '#e6fbff', { em: [0, 2.08, 0.2], aceso: 1 }), peca(bloco(0.045, 0.2, 0.05, 0.01, 2), '#e6fbff', { em: [0, 1.97, 0.2], aceso: 1 }), peca(casco([[0.03, 2.22, 0.2], [-0.03, 2.22, 0.2], [0, 2.36, 0.16], [0, 2.42, -0.06], [0, 2.3, -0.3], [0.03, 2.16, -0.24], [-0.03, 2.16, -0.24]]), '#4f86c6'),
      peca(chapa([[0, 1.72], [0.42, 1.5], [0.38, 0.6], [0, 0.2], [-0.38, 0.6], [-0.42, 1.5]], 0.1, 0.03), '#d5e4f4', { em: [0, 0, 0.4] }), peca(chapa([[0, 1.6], [0.33, 1.43], [0.3, 0.65], [0, 0.34], [-0.3, 0.65], [-0.33, 1.43]], 0.06, 0.02), '#48608a', { em: [0, 0, 0.46] }), peca(casco([[0, 1.24, 0.48], [0.12, 0.98, 0.48], [0, 0.68, 0.48], [-0.12, 0.98, 0.48], [0, 0.98, 0.55]]), '#c9f4ff', { aceso: 1 }));
    const lanca = junta(peca(new T.CylinderGeometry(0.03, 0.035, 3.1, 6), '#46597e', { em: [0, 0.35, 0] }), peca(casco([[0, 2.42, 0], [0.09, 2.05, 0], [-0.09, 2.05, 0], [0, 2.05, 0.03], [0, 2.05, -0.03], [0, 1.86, 0]]), '#e6fbff', { aceso: 0.7 }));
    const S = []; for (let i = 0; i < 5; i++) for (const s of [1, -1]) S.push({ s, x: s * 2.2, z: -6 + i * 1.32, t: 0.45 + i * 0.3 }); const n = S.length, tropa = P.malha(soldado, { n, u, larg: 0.018 }), lancas = P.malha(lanca, { n, u, larg: 0.012 });
    // a muralha: placas de seis lados, do meio para as pontas
    const H = []; for (let i = -6; i <= 6; i++) for (let j = 0; j < 5; j++) { const y = 0.45 + j * 1.06 + (i & 1 ? 0.53 : 0); if (y < 5.4 - Math.abs(i) * 0.24) H.push({ x: i * 0.95, y, z: -3.1 - 0.035 * i * i, t: 10.75 + Math.abs(i) * 0.06 + j * 0.07 }); }
    const hex = new T.CylinderGeometry(0.6, 0.6, 0.14, 6).rotateY(Math.PI / 6).rotateX(Math.PI / 2), miolo = new T.CylinderGeometry(0.4, 0.46, 0.08, 6).rotateY(Math.PI / 6).rotateX(Math.PI / 2), muro = P.malha(junta(peca(hex, (m, n) => (n.z > 0.5 ? '#7089ad' : '#4a5f86')), peca(miolo, (m, n) => (n.z > 0.5 ? '#a9c0dc' : '#dff6ff'), { em: [0, 0, 0.1], aceso: 0.15 })), { n: H.length, u: um, larg: 0.03 });
    return { clima: { ceu: '#b4c8e2', nevoa: '#90a4bf', luz: '#eef6ff', sol: 0.9, hemi: '#b0c4e0', claro: 0.96 }, quando: [0.3, 2.4], resto: 0.9,
      pisa(p, pe, k) { fx.anel(p, cor, 0.1, 0.8, 0.35, { chao: true, fino: true }); fx.poeira(p, 4, 1.6); P.som('escudo'); if (k % 2) P.treme(0.035); },
      marcos: [...[0, 1, 2, 3, 4].map((i) => [0.5 + i * 0.3, () => { P.som('aco'); for (const s of [1, -1]) fx.anel(P.mundo(s * 2.2, 0, -6 + i * 1.32), cor, 0.2, 0.9, 0.35, { chao: true }); }]), [2.2, () => { P.som('shing'); P.som('forte'); }],
        [10.6, () => { P.som('trombada'); P.som('def_escudo'); P.som('subgrave'); P.treme(0.3); const f = P.mundo(0.1, 0, 0.7); fx.pancada(f, 1.6, 'aco'); fx.racha(f, 1.8, cor); fx.anel(p0, cor, 0.6, 8, 0.8, { chao: true }); fx.poeira(f, 16, 4.5); }], [11.05, () => { P.som('forte'); P.som('aco'); P.treme(0.12); }], [11.2, () => { lut.b.acender(cor, 1.2, true); P.som('gongo'); }]],
      anda({ t, relogio, fim }) {
        const some = vai(fim, 0, 1); u.uSome.value = um.uSome.value = some; const bate = Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (t - 10.72) / 0.34)))) * 0.42;
        S.forEach((q0, i) => { const k = mola((t - q0.t) / 0.5, 0.9), y = -2.6 * (1 - k), abre = vai(c.z, q0.z - 2.6, q0.z - 0.9), cruza = vai(t, q0.t + 0.45, q0.t + 1) * (1 - abre); q.setFromAxisAngle(Y, -q0.s * Math.PI / 2); poe(tropa, i, [q0.x, y + 0.012 * Math.sin(relogio * 2 + i), q0.z], null, k > 0 ? 1 : 0, q); g.setFromAxisAngle(Z, q0.s * 0.86 * cruza); poe(lancas, i, [q0.x - q0.s * 0.34, y + 1.22 + bate, q0.z + 0.42 * 0], null, k > 0 ? 1 : 0, g); });
        H.forEach((h, i) => { const k = mola((t - h.t) / 0.32, 1.6); poe(muro, i, [h.x, h.y, h.z + (1 - Math.min(1, k)) * -0.8], [0, -h.x * 0.045, 0], k); });
      } };
  },
};
