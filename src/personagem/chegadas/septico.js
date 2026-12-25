// SÉPTICO · Uma névoa doente sai do túnel antes dele. Ele vem curvado, arrastando a garra, e o risco que ela deixa ferve; quando se ergue, a névoa sobe junto e vira uma caveira.
import { V, TAU, vai, mola, sorte, limita, passa, peca, junta, rocha, bloco, casco, mancha, trilha, poe } from '../provocacoes/base.js';
import { plano, canteiro, local, esfarela } from './base.js';

const OSSO = (m, n) => (n.y > 0.4 ? '#b9c866' : n.y > -0.2 ? '#8a9f45' : '#4d6128');
export const septico = {
  dur: 14.4, anda: [2.8, 9, 8.2], nome: 11.3,
  planos: [plano(0, 'portao', { ate: [1.2, 0.4, -0.6] }), plano(3, 'vulto', { dura: 1.8 }), plano(4.7, 'pes', { com: 1, de: [-1.9, 0.4, 1.5], olha: [-0.4, 0.25, -0.2], ate: [-2, 0.36, 1.1], dura: 1.8 }), plano(6.4, 'frente'), plano(9.2, 'lado', { dura: 1.8, de: [3.4, 0.5, 1.8], ate: [3, 0.45, 2.2] }), plano(10.9, 'gigante', { ate: [0.4, 0.27, 3.9], para: [0, 2.3, -1] })],
  cena(P, c) {
    const { T, fx, lut, p0 } = P, cor = '#c4d650', u = P.estado(cor, { topo: 2 }), uc = P.estado(cor, { topo: 7 }), r = Math.random; u.uBanho.value = 0.2; uc.uBanho.value = 0.3; uc.uGrao.value = 4; uc.uSome.value = 1; let pinga = 0;
    // a névoa rola rente ao chão, em folhas umas por cima das outras, e abre um corredor para ele
    const N = 60, nevoa = P.veus(mancha(1, 11, 4, 0.3), '#a9c04c', N, { soma: false, op: 0.11, ordem: 3 }), G = Array.from({ length: N }, (_, i) => { const k = i / N, s = i % 2 ? 1 : -1; return { x: s * (0.9 + 2.9 * sorte(i) * (0.4 + k)), z: -7.2 + 9.8 * k + sorte(i + 5), y: 0.06 + 0.5 * sorte(i + 7) ** 2, s: 0.8 + 1 * sorte(i + 9), t: 0.3 + 2.2 * k, w: sorte(i + 3) * TAU }; });
    // o risco da garra e as poças das pegadas
    const risco = P.veu(trilha(8.3, 0.05, 0.1, 0.08, 30), '#d8ec5a', { op: 0.85 }), borra = P.veu(trilha(8.3, 0.14, 0.2, 0.08, 30), '#4c6120', { soma: false, op: 0.7, ordem: 3 }); for (const m of [risco, borra]) m.position.set(-0.74, m === risco ? 0.03 : 0.022, -8.3);
    const poca = canteiro(P.malha(junta(peca(mancha(0.36, 9, 3), '#a9c23c', { aceso: 0.7 }), peca(mancha(0.22, 7, 5), '#dcee78', { em: [0.03, 0.006, 0.02], aceso: 0.9 })), { n: 16, u, larg: 0, dupla: true, sombra: false }), 16, { y: 0.02, torto: 0, dura: 0.6 });
    // a caveira
    const cav = new T.Group(); P.base.add(cav); const dente = (x, y, s) => peca(casco([[x - 0.13, y, 0.98], [x + 0.13, y, 0.98], [x - 0.13, y, 0.76], [x + 0.13, y, 0.76], [x, y - s * 0.42, 0.95]]), '#eef4b4', { aceso: 0.35 });
    P.malha(junta(peca(rocha(1.5, 7, [1, 0.98, 1.06], 44), OSSO, { em: [0, 0.35, -0.1] }), peca(bloco(1.75, 0.95, 1.3, 0.24, 4, 0.05), OSSO, { em: [0, -0.8, 0.42] }), ...[1, -1].flatMap((s) => [peca(rocha(0.47, 3, [1.05, 0.95, 0.7], 14), '#121a06', { em: [s * 0.56, 0, 1.12], aceso: 1, tom: 0 }), peca(rocha(0.2, 5, [1, 0.7, 1]), '#d8f04a', { em: [s * 0.52, -0.02, 1.42], aceso: 1 }), peca(rocha(0.4, 8, [1, 0.6, 0.8], 12), OSSO, { em: [s * 0.95, -0.55, 0.75] })]), peca(casco([[-0.17, -0.62, 1.04], [0.17, -0.62, 1.04], [0, -0.22, 1.16], [0, -0.55, 1.2]]), '#121a06', { aceso: 1, tom: 0 }), [-0.62, -0.31, 0, 0.31, 0.62].map((x) => dente(x, -1.2, 1))), { u: uc, larg: 0.034, onde: cav });
    const boca = new T.Group(); boca.position.set(0, -0.95, -0.35); cav.add(boca); P.malha(junta(peca(bloco(1.5, 0.42, 1.35, 0.16, 6, 0.04), OSSO, { em: [0, -0.55, 0.62] }), [-0.48, -0.16, 0.16, 0.48].map((x) => peca(casco([[x - 0.12, -0.38, 1.22], [x + 0.12, -0.38, 1.22], [x - 0.12, -0.38, 1.02], [x + 0.12, -0.38, 1.02], [x, 0.02, 1.2]]), '#eef4b4', { aceso: 0.35 }))), { u: uc, larg: 0.03, onde: boca });
    return { clima: { ceu: '#8f9f5c', nevoa: '#66744a', luz: '#e6eda4', sol: 0.62, hemi: '#93a66c', claro: 0.82 }, quando: [0.3, 2.6], resto: 1,
      pisa(p, pe) { const [x, z] = local(P, p); poca.solta(x, z, this.t); fx.goteja(p.clone().setY(0.2), 4); P.som('lodo'); if (pe) P.som('freio'); P.treme(0.035); },
      marcos: [[0.3, () => P.som('nevoa')], [0.9, () => esfarela(P, 5, ['#c4d650', '#93a836'])], [1.6, () => { P.som('voz_gritoseptico'); esfarela(P, 6, ['#c4d650', '#93a836']); }], [2.4, () => P.som('lodo')], [10.2, () => { P.som('nevoa'); P.som('subgrave'); fx.vapor(P.mundo(0, 0.4, -2.4), V(0, 1, 0), 18, { f: 3, r: 0.4, d: 1.4, abre: 1.2, cor: ['#9ad65a', '#6fb23c', '#4f8a34'] }); }], [11.3, () => { P.som('voz_gritoseptico'); P.som('terror'); P.treme(0.14); lut.b.acender(cor, 1.3, true); fx.anel(p0, cor, 0.5, 6.5, 0.8, { chao: true, fino: true }); }]],
      anda({ t, dt, relogio, fim }) {
        this.t = t; const some = vai(fim, 0, 1), k = limita((c.z + 8.3) / 8.3), ergue = vai(t, 10.2, 11.5); u.uSome.value = some; risco.scale.z = borra.scale.z = Math.max(0.001, k); risco.material.opacity = (0.65 + 0.2 * Math.sin(relogio * 9)) * (1 - some); borra.material.opacity = 0.7 * (1 - some); poca.cresce(t, 1 - some);
        G.forEach((q, i) => { const s = q.s * mola((t - q.t) / 0.9, 0.6) * (1 + 0.1 * Math.sin(relogio * 1.6 + q.w)); poe(nevoa, i, [q.x + 0.2 * Math.sin(relogio * 0.7 + q.w), q.y, q.z + (1 - vai(t, q.t, q.t + 1.4)) * -1.6], [0, q.w + relogio * 0.12, 0], s * (1 - some)); });
        uc.uSome.value = Math.max(some, 1 - ergue); cav.visible = ergue > 0.01; cav.position.set(0.08 * Math.sin(relogio * 1.1), passa(-0.4, 4.3, ergue) + 0.08 * Math.sin(relogio * 1.7), -4); cav.rotation.set(0.2 - 0.1 * vai(t, 11.1, 11.5), 0.07 * Math.sin(relogio * 0.8), 0); cav.scale.setScalar(1.62); boca.rotation.x = 0.08 + 0.42 * vai(t, 11.1, 11.4) * (1 - 0.5 * vai(t, 12.6, 13.2)) + 0.03 * Math.sin(relogio * 19) * vai(t, 11.1, 11.3);
        pinga -= dt; if (pinga < 0 && !fim) { pinga = 0.09; if (c.v > 0.2) fx.goteja(P.osso('RightHand'), 2); const q = G[Math.floor(r() * N)]; if (t > q.t) fx.estilhaca(P.mundo(q.x, 0.4, q.z), 1, ['#d8ec5a', '#93a836'], { f: 0.5, g: -0.9, t: 0.08, d: 1.1, cima: 1 }); }
      } };
  },
};
