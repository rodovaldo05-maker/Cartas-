// VANGUARDA IMPERIAL · O túnel vira ouro, um tapete se desenrola e os estandartes se erguem na passagem dele. Ele bate a haste no chão uma vez, e um sol nasce às costas dele.
import { V, TAU, vai, mola, sorte, limita, passa, peca, junta, bloco, casco, chapa, rocha, poe } from '../provocacoes/base.js';
import { plano } from './base.js';

const OURO = (m, n) => (n.y > 0.3 || n.x > 0.5 ? '#ffe08a' : n.y > -0.4 ? '#efb648' : '#c08428'), PANO = (m, n) => (n.z > 0 ? '#a3202e' : '#7a1622');
export const imperial = {
  dur: 14.6, anda: [2.7, 9, 8.4], nome: 11.3,
  planos: [plano(0, 'portao', { ate: [1, 0.8, 1.6] }), plano(2.6, 'vulto', { dura: 1.9 }), plano(4.5, 'frente', { dura: 2 }), plano(6.5, 'lado', { dura: 2.4, de: [4.6, 0.7, 1.4], ate: [4, 0.6, 2] }), plano(9, 'rosto', { dura: 1.1 }), plano(10.1, 'heroi', { de: [2, 0.3, 3.6], ate: [1.7, 0.26, 3.4], dura: 0.9 }), plano(11, 'gigante')],
  cena(P, c) {
    const { T, fx, lut, p0 } = P, cor = '#ffc247', u = P.estado(cor, { topo: 5 }), us = P.estado(cor, { topo: 8 }), r = Math.random, h1 = V(), h2 = V(); u.uBanho.value = 0.12; us.uBanho.value = 0.3; let brasa = 0;
    // o tapete e o rolo que o abre
    const L = 10.6, tapete = P.malha(junta(peca(new T.BoxGeometry(1.7, 0.03, L), PANO, { em: [0, 0.018, L / 2] }), ...[1, -1].map((s) => peca(new T.BoxGeometry(0.1, 0.034, L), OURO, { em: [s * 0.74, 0.02, L / 2], aceso: 0.25 })), ...Array.from({ length: 9 }, (_, i) => peca(new T.CylinderGeometry(0.2, 0.2, 0.034, 4), OURO, { em: [0, 0.022, 0.8 + i * 1.12], aceso: 0.2 }))), { u, larg: 0 }), rolo = P.malha(junta(peca(new T.CylinderGeometry(1, 1, 1.72, 10).rotateZ(Math.PI / 2), PANO), peca(new T.CylinderGeometry(0.5, 0.5, 1.76, 8).rotateZ(Math.PI / 2), OURO)), { u, larg: 0.05 }); tapete.position.z = -9.6; tapete.receiveShadow = true;
    // os estandartes
    const mastro = junta(peca(new T.CylinderGeometry(0.045, 0.055, 4.5, 6), OURO, { em: [0, 2.2, 0] }), peca(casco([[0, 4.95, 0], [0.1, 4.6, 0], [-0.1, 4.6, 0], [0, 4.6, 0.04], [0, 4.6, -0.04], [0, 4.42, 0]]), OURO, { aceso: 0.4 }), peca(new T.CylinderGeometry(0.035, 0.035, 1.15, 5).rotateZ(Math.PI / 2), OURO, { em: [0, 4.12, 0.07] }), peca(chapa([[-0.5, 4.08], [0.5, 4.08], [0.5, 1.75], [0.25, 1.95], [0, 1.5], [-0.25, 1.95], [-0.5, 1.75]], 0.05, 0.012), PANO, { em: [0, 0, 0.09] }), peca(chapa(Array.from({ length: 16 }, (_, i) => { const a = i / 16 * TAU, q = i % 2 ? 0.17 : 0.32; return [Math.sin(a) * q, 3.1 + Math.cos(a) * q]; }), 0.04, 0.01), OURO, { em: [0, 0, 0.14], aceso: 0.45 }), peca(new T.BoxGeometry(1, 0.07, 0.03), OURO, { em: [0, 3.86, 0.12], aceso: 0.2 }));
    const B = []; for (let i = 0; i < 5; i++) for (const s of [1, -1]) B.push({ s, x: s * (1.95 + 0.12 * i), z: -5.7 + i * 1.7 }); const est = P.malha(mastro, { n: B.length, u, larg: 0.02 });
    // o sol
    const sol = new T.Group(); P.base.add(sol); const raio = (a, d0, d1, w) => peca(casco([[-w, d0, 0.05], [w, d0, 0.05], [-w, d0, -0.05], [w, d0, -0.05], [0, d1, 0]]), OURO, { gira: [0, 0, a], aceso: 0.35 });
    const raios = P.malha(junta(Array.from({ length: 24 }, (_, i) => raio(i * 15, 1.72, i % 2 ? 2.5 : 3.4, i % 2 ? 0.13 : 0.2))), { u: us, larg: 0.03, onde: sol }), disco = P.malha(junta(peca(new T.CylinderGeometry(1.62, 1.72, 0.2, 24).rotateX(Math.PI / 2), OURO, { aceso: 0.3 }), peca(new T.CylinderGeometry(1.28, 1.34, 0.1, 24).rotateX(Math.PI / 2), '#8e1c28', { em: [0, 0, 0.12] }), Array.from({ length: 8 }, (_, i) => raio(i * 45, 0.5, i % 2 ? 0.95 : 1.2, 0.17)).map((g) => g.translate(0, 0, 0.18)), peca(rocha(0.42, 5, [1, 1, 0.5], 18), OURO, { em: [0, 0, 0.2], aceso: 0.4 })), { u: us, larg: 0.034, onde: sol });
    const halo = [[3.6, 4, 0.5], [4.4, 4.5, 0.4], [1.7, 5.4, 0.12]].map(([a, b, o]) => P.veu(new T.RingGeometry(a, b, 40), cor, { op: o, onde: sol, ordem: -1 }));
    return { clima: { ceu: '#ffd08a', nevoa: '#c19a5e', luz: '#ffe9b4', sol: 1.05, hemi: '#e4bb80', claro: 1.02 }, quando: [0.3, 2.4], resto: 0.9,
      pisa(p, pe) { fx.anel(p, cor, 0.1, 0.75, 0.4, { chao: true, fino: true }); if (pe) { P.som('haste'); lut.b.haste(h2, h1); } },
      marcos: [[0.2, () => { P.som('aura'); P.som('abre'); }], [0.7, () => P.som('esquiva')], ...[0, 1, 2, 3, 4].map((i) => [1.05 + i * 0.42, () => { P.som('haste'); for (const s of [1, -1]) fx.poeira(P.mundo(s * 1.95, 0, -5.7 + i * 1.7), 5, 2); }]),
        [10.62, () => { P.som('def_haste'); P.som('gongo'); P.som('subgrave'); P.treme(0.3); const f = P.osso('LeftHand').setY(0); fx.racha(f, 1.6, cor); fx.anel(f, cor, 0.3, 8, 0.8, { chao: true }); fx.anel(f, '#fff0c2', 0.2, 5, 0.6, { chao: true, fino: true }); fx.clarao(f.clone().setY(0.3), cor, 1.6); }], [11.3, () => { P.som('leao'); P.som('aura'); P.treme(0.12); lut.b.acender(cor, 1.2, true); fx.clarao(P.mundo(0, 3.4, -3.2), '#fff0c2', 4); }]],
      anda({ t, dt, relogio, fim }) {
        const some = vai(fim, 0, 1), k = vai(t, 0.5, 3.4), z = -9.6 + L * k, nasce = vai(t, 10.8, 11.8), rr = passa(0.3, 0.05, k); u.uSome.value = us.uSome.value = some; tapete.scale.z = Math.max(0.001, k); rolo.visible = k < 0.999; rolo.position.set(0, rr, z); rolo.scale.set(1, rr, rr); rolo.rotation.x = z / rr * 0.4;
        B.forEach((b, i) => { const q = mola((t - 1 - (i >> 1) * 0.42) / 0.55, 0.8); poe(est, i, [b.x, passa(-5.1, 0, q), b.z], [0.03 * Math.sin(relogio * 1.8 + i), -b.s * 0.5, 0.025 * Math.sin(relogio * 1.3 + i * 2)], 1); });
        sol.visible = nasce > 0.001; sol.position.set(0, passa(-3.6, 3.15, nasce), -3.6); sol.scale.setScalar(0.72 + 0.28 * nasce); raios.rotation.z = relogio * 0.16; disco.rotation.z = -relogio * 0.05; halo.forEach((h, i) => { h.material.opacity = [0.5, 0.4, 0.14][i] * nasce * (1 - some) * (0.85 + 0.15 * Math.sin(relogio * 3 + i)); });
        brasa -= dt; if (t > 1 && brasa < 0 && !fim) { brasa = 0.045; fx.estilhaca(P.mundo((r() - 0.5) * 5, 0.1 + r() * 0.6, -6 + r() * 7), 1, [cor, '#fff0c2'], { f: 0.4, g: -1.1, t: 0.07, d: 1.5, cima: 1, alonga: 1.6 }); }
      } };
  },
};
