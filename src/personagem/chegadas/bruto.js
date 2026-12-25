// BRUTO · Antes de ele aparecer, o chão já treme. Vem com um pedaço da montanha no ombro, deixa cair, põe o pé em cima e a montanha se levanta atrás dele.
import { V, TAU, vai, mola, sorte, limita, passa, peca, junta, rocha, poe } from '../provocacoes/base.js';
import { plano, esfarela } from './base.js';

const PEDRA = ['#6f6e77', '#5c5b65', '#7f7e88', '#4e4d57'], tom = (m, n) => (n.y > 0.55 ? '#9b99a2' : PEDRA[Math.floor(sorte(m.x * 7 + m.z * 3) * 4)]), CACO = ['#7d7c84', '#5d5c66', '#94929a'];
export const bruto = {
  dur: 14.6, anda: [2.6, 9, 8.6], nome: 11.6,
  planos: [plano(0, 'portao', { dura: 2.6 }), plano(2.6, 'vulto', { dura: 2 }), plano(4.5, 'pes', { dura: 1.8 }), plano(6.2, 'frente', { dura: 2.4, de: [1.9, 0.4, 5], ate: [1.3, 0.32, 4] }), plano(8.8, 'lado', { de: [4.4, 0.6, 1.8], ate: [4, 0.5, 2.2], olha: [0, 1.15, 0.4], dura: 2 }), plano(11, 'gigante', { de: [1.9, 0.3, 3.2], ate: [1.1, 0.3, 4], para: [0, 2, -0.8] })],
  cena(P, c) {
    const { fx, lut, p0 } = P, cor = '#ff8a35', u = P.estado(cor, { topo: 7 }), r = Math.random, R = 0.72, o = V(), solo = V(), eixo = V(0.8, 0.2, 0.5).normalize(); u.uBanho.value = 0.14; u.uGrao.value = 5; let tq = 0, bateu = 0, gira = 0, po = 0;
    const pedra = P.malha(junta(peca(rocha(R, 5, [1.02, 0.94, 1], 26), tom), peca(rocha(R * 0.42, 9, [1, 1, 1], 12), tom, { em: [R * 0.5, R * 0.45, 0.1] }), peca(rocha(R * 0.36, 3, [1, 1, 1], 12), tom, { em: [-R * 0.55, R * 0.2, R * 0.4] })), { u, larg: 0.022, onde: P.raiz });
    // a montanha: três fileiras de colunas em leque, mais altas no meio e atrás
    const C = []; for (let k = 0; k < 3; k++) { const n = 8 + k * 3; for (let i = 0; i < n; i++) { const q = i / (n - 1) - 0.5, a = Math.PI + q * (2.5 - k * 0.25), d = 3 + k * 1.05; C.push({ x: Math.sin(a) * d * 1.15, z: Math.cos(a) * d, h: (1.3 + k * 1.75) * (1.1 - 1.1 * q * q * 2.4) + 0.9 * sorte(i * 3 + k * 17), t: 11.1 + k * 0.16 + Math.abs(q) * 0.7, s: 1.05 + 0.3 * sorte(i + k * 5), g: sorte(i + k * 9) }); } }
    const colunas = P.malha(junta(peca(new P.T.CylinderGeometry(0.4, 0.47, 1, 6), (m, n) => (n.y > 0.5 ? '#a5a3ac' : PEDRA[Math.floor(sorte(n.x * 5 + n.z * 9) * 4)]), { em: [0, -0.5, 0] })), { n: C.length, u, larg: 0.026 });
    const bum = (k) => () => { P.som('pisao'); P.som('subgrave'); P.treme(k); esfarela(P, 4 + k * 30); for (let i = 0; i < 6; i++) fx.pedras(P.mundo((r() - 0.5) * 4.6, 0.05, -4.5 + r() * 5.5), 1, CACO, { f: 0.7, cima: 3.2, t: 0.09, d: 0.55, g: 11 }); };
    return { clima: { ceu: '#9a6a54', nevoa: '#7e6156', luz: '#ffdcb8', sol: 0.82, hemi: '#a99a94', claro: 0.9 }, quando: [0.4, 2.6], resto: 0.9,
      pisa(p) { P.som('pisao'); P.treme(0.12); fx.cratera(p, 0.75); fx.racha(p, 0.9, cor); fx.pedras(p.clone().setY(0.08), 5, CACO, { f: 2.4, cima: 2.2, t: 0.1, d: 0.6, g: 12, raio: 0.35 }); fx.poeira(p, 9, 2.8); if (c.z < -4.5) esfarela(P, 4); },
      marcos: [[0.35, bum(0.035)], [1.1, bum(0.12)], [1.85, bum(0.14)], [2.5, bum(0.14)], [11.05, () => { P.som('terremoto'); P.som('pedra'); P.treme(0.3); fx.poeira(P.mundo(0, 0, -2.6), 30, 6); }], [11.6, () => { P.som('voz_gritobruto'); P.som('quebra'); P.treme(0.14); lut.b.acender(cor, 1.3, true); fx.anel(p0, cor, 0.6, 7, 0.8, { chao: true, fino: true }); }]],
      anda({ t, dt, fim }) {
        const some = vai(fim, 0, 1); u.uSome.value = some; P.osso('RightArm', o); o.y += 0.53; o.addScaledVector(P.lado, -0.2);
        // no ombro, balança com os passos; depois escorrega pela frente, cai e afunda no piso
        const q = limita((t - 9.75) / 0.46); if (q > 0) { if (!tq) { tq = 1; solo.copy(o); } gira += dt * 5 * (q < 1); P.mundo(-0.22, 0.02, 1.02, o); o.set(passa(solo.x, o.x, q), passa(solo.y, o.y, q * q) + 0.5 * Math.sin(Math.PI * q) * (1 - q), passa(solo.z, o.z, q)); if (q >= 1 && !bateu) { bateu = 1; P.som('esmaga'); P.som('pedra'); P.som('subgrave'); P.treme(0.3); fx.cratera(o, 1.7); fx.racha(o.clone().setY(0), 2.1, cor); fx.pedras(o.clone().setY(0.3), 18, CACO, { f: 6, cima: 2.2, t: 0.15, d: 0.8, g: 12, raio: 0.6 }); fx.poeira(o, 26, 5.5); } }
        pedra.position.copy(o); pedra.quaternion.setFromAxisAngle(eixo, gira); pedra.scale.setScalar(1 - some); pedra.rotation.y += lut.dir;
        C.forEach((q, i) => { const k = mola((t - q.t) / 0.42, 0.9); poe(colunas, i, [q.x, passa(-0.2, q.h, k), q.z], [0.03 * (q.g - 0.5), q.g * 6, 0.05 * (q.g - 0.5)], [q.s, Math.max(0.01, q.h + 0.5) * (k > 0 ? 1 : 0), q.s]); });
        po -= dt; if (t > 11 && t < 12.2 && po < 0) { po = 0.05; const q = C[Math.floor(r() * C.length)]; fx.poeira(P.mundo(q.x, 0, q.z), 4, 3); fx.pedras(P.mundo(q.x, 0.2, q.z), 2, CACO, { f: 3, cima: 2, t: 0.13, d: 0.8, g: 11 }); }
      } };
  },
};
