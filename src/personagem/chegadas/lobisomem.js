// LOBISOMEM ESPECTRAL · A noite cai e o túnel se enche de olhos. Eles se apagam um par depois do outro, até sobrar só o dele. Ele vem arrastando a corrente; quando se ergue, a sombra do lobo se ergue atrás, do tamanho do portão.
import { V, TAU, vai, sorte, limita, passa, amplia } from '../provocacoes/base.js';
import { plano, perto } from './base.js';

export const lobisomem = {
  dur: 15, anda: [3.6, 9.5, 8.6], nome: 12,
  planos: [plano(0, 'vulto', { de: [1.5, 0.8, 0.6], ate: [0.6, 0.6, -2.6], olha: [0, 1.7, -9], para: [0, 1.7, -6.6], dura: 4.6, f: [40, 38] }), plano(4.7, 'pes', { dura: 1.7 }), plano(6.4, 'lado', { dura: 1.9 }), plano(8.3, 'frente', { dura: 1.5, de: [1.3, 0.4, 4.2] }), plano(9.8, 'rosto', { dura: 1.4 }), plano(11, 'gigante', { para: [0, 2.35, -0.9], f: [54, 64] })],
  cena(P, c) {
    const { T, fx, lut, b, p0 } = P, cor = '#8fe6ff', roxo = '#ff7ae0', u = P.estado('#a45cff', { topo: 8 }), r = Math.random, h = V(), de = V(), para = V(), M = new T.Matrix4(); u.uTom.value.set('#120b2c'); u.uTinge.value = 1; u.uBanho.value = 0.42; u.uGrao.value = 4; c.porta?.luz(0.08); let po = 0;
    // os olhos no escuro
    const FENDA = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([-1, -0.3, 0, 0.2, -0.45, 0, 1, 0.7, 0, -1, -0.3, 0, 1, 0.7, 0, -0.1, 0.4, 0], 3)), par = (s, k = 1) => { const g = new T.Group(); for (const l of [1, -1]) for (const [q, a, o] of [[roxo, 1.6, 0.8], ['#ffffff', 0.9, 1]]) { const m = P.veu(FENDA, q, { op: o, onde: g, ordem: 6 }); m.position.x = l * 0.105 * s; m.scale.set(l * 0.058 * a * s, 0.045 * a * s, 1); } P.base.add(g); return g; };
    const E = Array.from({ length: 11 }, (_, i) => ({ g: par(0.8 + 0.5 * sorte(i)), x: (i % 2 ? 1 : -1) * (0.35 + 1.65 * sorte(i + 2)), y: 0.45 + 2.3 * sorte(i + 6), z: -8.2 - 2.6 * sorte(i + 9), t: 0.35 + 0.13 * i, ate: 2.1 + 0.11 * ((i * 7) % 11), f: sorte(i + 4) * TAU })), dele = par(1.05);
    // a lua por trás do portão e a sombra dele, enorme
    const lua = new T.Group(); P.base.add(lua); lua.position.set(-4.6 * perto(P), 0, -34); const disco = [[8.6, '#dcecff', 1, -3, false], [9.4, '#9fd8ff', 0.35, -4, true], [13, '#7fb8ff', 0.13, -4, true]].map(([a, k, o, z, soma]) => ({ o, m: P.veu(new T.CircleGeometry(a, 40), k, { soma, op: 0, onde: lua, ordem: z }) })); for (let i = 0; i < 7; i++) { const a = sorte(i) * TAU, d = 6.4 * sorte(i + 5), m = P.veu(new T.CircleGeometry(0.6 + 1.5 * sorte(i + 8), 12), '#b4cbe6', { soma: false, op: 0, onde: lua, ordem: -2 }); m.position.set(Math.sin(a) * d, Math.cos(a) * d, 0.1); disco.push({ o: 0.8, m }); }
    const vulto = P.replica({ u, sombra: false }), OL = par(3.1);
    return { clima: { ceu: '#2f4576', nevoa: '#28375a', luz: '#c4deff', sol: 0.66, hemi: '#7894c8', claro: 0.84, estrelas: 1 }, quando: [0.1, 1.6], resto: 1,
      pisa(p, pe) { if (pe) P.som('manoplas'); fx.triangulo(p.clone().setY(0.04), '#8a3cf0', 0.16, 0.5, 0.5, true); fx.poeira(p, 4, 1.6); fx.fumaca(p.clone().setY(0.2), V(0, 1, 0), 2); P.treme(0.035); },
      marcos: [[0.3, () => P.som('nevoa')], [0.9, () => P.som('rosnado')], [2, () => P.som('alcateia')], [3.7, () => P.som('manoplas')], [6.2, () => P.som('rosnado')], [10.2, () => { P.som('rosnado'); fx.racha(p0, 1.4, '#a45cff'); }], [11.15, () => { P.som('terror'); P.som('subgrave'); }],
        [12, () => { P.som('uivo_longo'); P.treme(0.3); fx.uivo(b); b.acender(roxo, 1.3, true); fx.anel(p0, cor, 0.6, 8, 0.9, { chao: true, fino: true }); }], [12.4, () => fx.uivo(b)], [12.8, () => { fx.uivo(b); P.treme(0.12); }]],
      anda({ t, dt, relogio, fim }) {
        const some = vai(fim, 0, 1), pisca = (f) => (Math.sin(relogio * 1.7 + f) > 0.96 ? 0.1 : 1); for (const e of E) { const k = vai(t, e.t, e.t + 0.18) * (1 - vai(t, e.ate, e.ate + 0.16)); e.g.visible = k > 0.02; e.g.position.set(e.x, e.y + 0.03 * Math.sin(relogio * 2 + e.f), e.z); e.g.scale.set(1, k * pisca(e.f), 1); }
        P.osso('Head', h).sub(p0); const k = vai(t, 0.9, 1.3) * (1 - vai(c.z, -6.6, -5.2)); dele.visible = k > 0.02; dele.position.set(h.dot(P.lado), h.y + 0.12, h.dot(P.dir) + 0.24); dele.scale.set(1, k, 1);
        const nasce = vai(t, 0.8, 4) * (1 - some); lua.position.y = passa(8, 31, vai(t, 1, 9)); for (const { o, m } of disco) m.material.opacity = o * nasce;
        // a sombra sai do chão às costas dele e repete o que ele faz
        const s = vai(t, 11, 12); u.uSome.value = Math.max(some, 1 - s); vulto.raiz.visible = s > 0.01; P.osso('Spine2', de).setY(0); para.copy(p0).addScaledVector(P.dir, -3.5); para.y = passa(-2.6, -0.1, s); vulto.poe(amplia(de, para, passa(2, 2.75, s), 0, M)); P.osso('Head', h).applyMatrix4(M).sub(p0); OL.visible = s > 0.5 && some < 0.5; OL.position.set(h.dot(P.lado), h.y + 0.12, h.dot(P.dir) + 0.75); OL.scale.setScalar(vai(t, 11.5, 11.8)); const cab = vai(t, 11.8, 12.1) * (1 - vai(t, 13.2, 13.5)); OL.scale.y *= 1 - 0.75 * cab;
        po -= dt; if (po < 0 && !fim) { po = 0.07; const x = r() - 0.5; if (t > 0.4) fx.nevoa(P.mundo(x * 3 + Math.sign(x) * 0.8, 0.1 + r() * 0.2, Math.min(-1, c.z - 0.6) - r() * 5), 1, { f: 0.4, r: 0.15, d: 1.4, sobe: 0.3, cor: r() < 0.5 ? '#7d9ac8' : '#8a3cf0' }); }
      } };
  },
};
