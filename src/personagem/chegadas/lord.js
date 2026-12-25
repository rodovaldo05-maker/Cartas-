// LORD · DEMÔNIO DAS FLORES · A lua sobe vermelha e um mar de lírios se abre à frente dele. Ele anda com a mão no cabo; puxa três dedos de lâmina, devolve, e com o estalo todas as flores se curvam.
import { V, TAU, vai, mola, sorte, limita, passa, peca, junta, ramo, casco, poe } from '../provocacoes/base.js';
import { plano, perto } from './base.js';

export const lord = {
  dur: 14.8, anda: [2.7, 9.1, 8.4], nome: 11.9,
  planos: [plano(0, 'portao', { ate: [0.5, 0.7, 0.6], de: [1.6, 1.5, 3.4], dura: 3 }), plano(2.9, 'vulto', { dura: 1.9 }), plano(4.8, 'frente', { dura: 2 }), plano(6.8, 'lado', { de: [4.2, 1.75, 1.2], ate: [3.7, 1.6, 1.7], olha: [0, 1.2, 0.2], dura: 2.4 }), plano(9.2, 'rosto', { dura: 1 }), plano(10.2, 'pes', { com: 1, de: [1.3, 1.25, 1.5], olha: [0.12, 1.05, 0.12], ate: [1.15, 1.2, 1.35], dura: 1.3, f: 30 }), plano(11.5, 'gigante', { para: [0, 2.2, -0.9], f: [54, 62] })],
  cena(P, c) {
    const { T, fx, lut, dir, p0 } = P, cor = '#ff4438', u = P.estado(cor, { topo: 2 }), r = Math.random; u.uBanho.value = 0.2; let voa = 0;
    // o lírio-aranha: haste nua, seis pétalas viradas para trás e estames compridos
    const petala = (a) => { const s = Math.sin(a), k = Math.cos(a), at = (d, y) => [s * d, 0.92 + y, k * d]; return peca(ramo([at(0.02, 0), at(0.13, 0.1), at(0.25, 0.07), at(0.27, -0.06)], (t) => 0.042 * Math.sin(Math.PI * Math.min(1, t * 0.85 + 0.12)) + 0.006, { N: 5, lados: 3, gomo: 0, achata: 0.5 }), (m, n) => (n.y > 0.1 ? '#f0402f' : '#b91d28'), { aceso: 0.3 }); }, estame = (a) => { const s = Math.sin(a), k = Math.cos(a), at = (d, y) => [s * d, 0.92 + y, k * d]; return peca(ramo([at(0.02, 0.02), at(0.2, 0.16), at(0.34, 0.3)], () => 0.006, { N: 3, lados: 3, gomo: 0 }), '#ff8a6a', { aceso: 0.7 }); };
    const lirio = junta(peca(ramo([[0, -0.05, 0], [0.02, 0.45, 0.01], [0, 0.94, 0]], () => 0.014, { N: 4, lados: 4 }), '#4d6a35'), Array.from({ length: 6 }, (_, i) => petala(i / 6 * TAU)), Array.from({ length: 6 }, (_, i) => estame((i + 0.5) / 6 * TAU)));
    const F = []; for (let i = 0; F.length < 104 && i < 900; i++) { const x = (sorte(i) - 0.5) * 8.4, z = -6.5 + sorte(i + 400) * 9.6; if (Math.abs(x) < 0.85 || (z > -1.2 && Math.abs(x) < 1 + 0.42 * (z + 1.2)) || F.some((f) => (f.x - x) ** 2 + (f.z - z) ** 2 < 0.13)) continue; F.push({ x, z, s: 0.72 + 0.42 * sorte(i + 7), g: sorte(i + 3) * TAU, t: 0.5 + (z + 6.5) * 0.24 + Math.abs(x) * 0.09 }); } const campo = P.malha(lirio, { n: F.length, u, larg: 0.007, sombra: false });
    // a lua, longe, por cima do portão
    const lua = new T.Group(); P.base.add(lua); lua.position.set(-4.6 * perto(P), 0, -34); const disco = [[9, '#ff5a42', 1, -3, false], [9.6, '#ff4a36', 0.35, -4, true], [13.5, '#ff3a30', 0.13, -4, true]].map(([a, k, o, z, soma]) => ({ o, m: P.veu(new T.CircleGeometry(a, 40), k, { soma, op: 0, onde: lua, ordem: z }) })); for (let i = 0; i < 6; i++) { const a = sorte(i) * TAU, d = 6.6 * sorte(i + 5), m = P.veu(new T.CircleGeometry(0.7 + 1.5 * sorte(i + 8), 12), '#c93a34', { soma: false, op: 0, onde: lua, ordem: -2 }); m.position.set(Math.sin(a) * d, Math.cos(a) * d, 0.1); disco.push({ o: 0.6, m }); }
    const risco = P.veu(new T.PlaneGeometry(1, 1), '#fff0ec', { op: 0, ordem: 8 });
    return { clima: { ceu: '#7a3a4a', nevoa: '#572c3c', luz: '#ffb8a4', sol: 0.56, hemi: '#96607c', claro: 0.76, estrelas: 1 }, quando: [0.2, 2.4], resto: 1,
      pisa(p) { fx.petalas(p.clone().setY(0.1), 4, { f: 1.2, raio: 0.25, d: 1.1 }); fx.anel(p, cor, 0.1, 0.6, 0.45, { chao: true, fino: true }); },
      marcos: [[0.3, () => P.som('petalas')], [1.5, () => { P.som('petalas'); fx.petalas(P.mundo(0, 1.4, -7), 30, { f: 4, raio: 1.2, d: 2, dir }); }], [6, () => P.som('petalas')],
        [10.35, () => { P.som('saca'); const p = P.osso('RightHand'); fx.clarao(p, '#ffffff', 0.32); }], [11.35, () => { P.som('embainha'); P.som('gongo'); P.treme(0.12); const p = P.osso('LeftHand'); fx.clarao(p, cor, 0.7); fx.anel(p0, cor, 0.5, 8, 0.9, { chao: true }); fx.anel(p0, '#ffd0c4', 0.3, 5, 0.7, { chao: true, fino: true }); for (let i = 0; i < 12; i++) fx.petalas(P.mundo((r() - 0.5) * 7, 0.9, -5.5 + r() * 7), 7, { f: 3.4, raio: 0.5, d: 2.2, cima: 1.6 }); }], [11.9, () => { P.som('florada'); lut.b.acender(cor, 1.3, true); }]],
      anda({ t, dt, relogio, fim }) {
        const some = vai(fim, 0, 1), curva = vai(t, 11.38, 11.75), nasce = vai(t, 0.6, 5) * (1 - some); u.uSome.value = some; lua.position.y = passa(8, 30.5, vai(t, 0.8, 9)); for (const { o, m } of disco) m.material.opacity = o * nasce;
        F.forEach((f, i) => { const k = mola((t - f.t) / 0.7, 1.1), perto = c.v > 0.1 ? Math.exp(-((f.z - c.z) ** 2) * 0.7 - Math.abs(f.x) * 0.5) * 0.5 : 0, vento = 0.05 * Math.sin(relogio * 1.6 + f.x * 1.3 + f.z), s = Math.sign(f.x); poe(campo, i, [f.x, 0, f.z], [vento + curva * (f.z > 0 ? -0.5 : 0.55) * (0.8 + 0.3 * sorte(i)), 0, vento * 0.7 - s * perto + s * curva * 0.62], [f.s, f.s * Math.max(0.001, k), f.s]); });
        const x = limita((t - 10.35) / 0.5), p = P.osso('RightHand').sub(p0); risco.visible = x > 0 && x < 1; risco.position.set(p.dot(P.lado), p.y + 0.02, p.dot(dir) + 0.1); risco.scale.set(3.4 * Math.sin(Math.PI * Math.min(1, x + 0.2)), 0.03 * (1 - x), 1); risco.material.opacity = 1 - x;
        voa -= dt; if (voa < 0 && t > 1 && !fim) { voa = t > 11.4 ? 0.04 : 0.12; fx.petalas(P.mundo((r() - 0.5) * 6, 0.6 + r() * 2, -6 + r() * 7), 1, { f: 1, raio: 0.3, d: 2.2 }); }
      } };
  },
};
