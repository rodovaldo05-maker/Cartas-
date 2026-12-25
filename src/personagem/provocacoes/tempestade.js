// PUNHO DO TROVÃO NEGRO · Ele bate as manoplas e o céu responde: a tempestade gira em cima dele e, de dentro dela, saem os dois punhos dele, enormes, que repetem cada gesto.
// Quando ele choca os punhos, os de cima se chocam e o raio cai; quando ele soca o chão, os dois descem juntos e a descarga corre até o rival.
import { V, TAU, limita, suave, passa, vai, mola, sorte, peca, junta, rocha, amplia, poe } from './base.js';

export function tempestade(P) {
  const { T, fx, lut, b, dir, lado, p0 } = P, cor = P.lume, u = P.estado(cor, { topo: 9 }), un = P.estado(cor, { topo: 10 }), punhos = P.replica({ u, ossos: /^(Left|Right)(ForeArm|Hand)/ }), alvo = P.alvo(V()), M = new T.Matrix4(), de = V(), para = V(), e1 = V(), e2 = V(), CORES = [cor, '#d9ecff'], S = 4.6;
  u.uGrao.value = 10; 
  // a tempestade: gomos de nuvem em espiral, escuros por cima e acesos por baixo
  const gomo = junta(peca(rocha(1, 3, [1.25, 0.62, 1], 26), (m, n) => (n.y > 0.35 ? '#5d667c' : n.y > -0.3 ? '#454d66' : '#39405a'))), N = 74, nuvem = P.malha(gomo, { n: N, u: un, larg: 0.035, sombra: false }), g = Array.from({ length: N }, (_, i) => { const k = Math.sqrt((i + 0.5) / N); return { a: i * 2.39996, r: 3 + 6.4 * k, y: 8.9 + 1.3 * sorte(i) - 0.7 * k, s: 0.8 + 0.8 * sorte(i + 9) + 0.5 * k, w: 0.9 - 0.55 * k }; });
  const tufo = P.malha(gomo, { n: 14, u: un, larg: 0.03, onde: P.raiz, sombra: false }); let clar = 0, solta = 0, vibra = 0;
  const raio = (a, c, op = {}) => fx.raio(a, c, { cores: CORES, larg: 0.12, dur: 0.2, torto: 0.2, ramos: 2, ...op }), ceu = (x, z) => P.mundo(x, 7.2, z), estouro = (f) => { clar = f; P.som('trovao'); };
  const meio = (v = V()) => v.copy(e1).add(e2).multiplyScalar(0.5);
  return { clima: { ceu: '#56618c', nevoa: '#39435e', luz: '#b8d2ff', sol: 0.55, hemi: '#7d8cc4', claro: 0.8 }, quando: [0.25, 1.1], resto: 0.8,
    marcos: [
      [0.38, () => { P.som('manoplas'); P.som('zumbe'); clar = 0.5; const m = P.osso('LeftHand').lerp(P.osso('RightHand', V()), 0.5); fx.clarao(m, cor, 0.8); fx.estilhaca(m, 14, CORES, { f: 6, g: 2, t: 0.1, d: 0.4, alonga: 2 }); }],
      [0.95, () => { estouro(0.6); raio(ceu(-2.6, -2.4), P.mundo(-2.7, 0, -2.2)); }], [1.18, () => { estouro(0.6); raio(ceu(2.8, -2), P.mundo(2.8, 0, -1.8)); }],
      [1.56, () => { estouro(1.5); P.som('manoplas'); P.som('subgrave'); fx.treme?.(0.3); const m = meio(); fx.clarao(m, cor, 4.4); fx.clarao(m, '#ffffff', 2); fx.anel(m, cor, 0.6, 5.2, 0.5); fx.anel(m, '#ffffff', 0.4, 3.6, 0.36, { fino: true }); fx.estilhaca(m, 40, CORES, { f: 14, g: 5, t: 0.24, d: 0.7, alonga: 2.4, raio: 0.7 }); raio(ceu(0, -1.4), m, { larg: 0.3, dur: 0.34, ramos: 4 }); for (let i = 0; i < 4; i++) raio(m, P.mundo((i - 1.5) * 2.4, 0, -2.6 + (i % 2) * 1.2), { larg: 0.14, dur: 0.3 }); }],
      [2.62, () => { estouro(1.7); P.som('terremoto'); fx.treme?.(0.3); for (const p of [e1, e2]) { const c = p.clone().setY(0.05); fx.clarao(c.clone().setY(0.6), cor, 2.8); fx.anel(c, cor, 0.5, 4.2, 0.55, { chao: true }); fx.racha(c, 2.6, cor); fx.pedras(c, 12, ['#7d7c84', '#5d5c66', '#94929a'], { f: 7, cima: 2.4, t: 0.2, d: 0.9, g: 12, raio: 0.8 }); fx.poeira(c, 14, 4.5); raio(c.clone().setY(0.3), alvo.clone().setY(0.15), { larg: 0.2, dur: 0.42, chao: true, ramos: 3 }); } for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; raio(ceu(alvo.clone().sub(p0).dot(lado) + Math.sin(a) * 1.5, alvo.clone().sub(p0).dot(dir) + Math.cos(a) * 1.5), alvo.clone().add(V(Math.sin(a) * 1.6, 0, Math.cos(a) * 1.6)), { larg: 0.13, dur: 0.24 + i * 0.05 }); } }],
      [3.05, () => { clar = 0.5; }]],
    anda({ t, dt, relogio, vivo, fim }) {
      const some = suave(fim), nasce = vai(t, 0.85, 1.35), junto = vai(t, 0.2, 1.2) * (1 - some); clar = Math.max(0, clar - dt * 3.6); u.uSome.value = Math.max(1 - nasce, some); u.uBanho.value = 0.7 + clar * 1.3; un.uBanho.value = 0.05 + 0.6 * clar;
      // os punhos saem da nuvem e ficam às costas dele, maiores que ele; a cada batida afundam um pouco
      P.osso('Spine2', de); para.copy(p0).addScaledVector(dir, passa(-1.9, -1.25, vai(t, 2.4, 2.62)) + (P.mata?.avanca || 0)); para.y = passa(7.4, 3.85, vai(t, 0.8, 1.4)) - 0.75 * vai(t, 2.4, 2.62) + 0.06 * Math.sin(relogio * 2.4) + 2.4 * some + (P.mata?.ergue || 0); punhos.poe(amplia(de, para, S, 0, M));
      for (const [n, v] of [['LeftHand', e1], ['RightHand', e2]]) P.osso(n, v).applyMatrix4(M);
      g.forEach((q, i) => { const a = q.a + relogio * q.w * 0.5, s = q.s * mola(limita(junto * 1.7 - i / N * 0.7), 0.8); poe(nuvem, i, [Math.sin(a) * q.r, q.y + 0.12 * Math.sin(relogio * 1.3 + i) + (1 - junto) * 1.5, Math.cos(a) * q.r - 1.6], [0, a, 0], s); });
      // nuvem enrolada em cada cotovelo: é dela que o braço sai
      ['Left', 'Right'].forEach((l, j) => { const c = P.osso(l + 'ForeArm').applyMatrix4(M); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + relogio * 1.5, s = (0.36 + 0.24 * sorte(i + j * 7)) * nasce * (1 - some); poe(tufo, j * 7 + i, [c.x + Math.sin(a) * 0.55, c.y + 0.28 * Math.sin(a * 2 + 1), c.z + Math.cos(a) * 0.55], [0, a, 0], s); } });
      if (!vivo) return; solta -= dt; vibra -= dt;
      if (t > 1.05 && solta < 0) { solta = 0.085; const q = Math.random() < 0.5 ? e1 : e2; raio(q.clone().add(V(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(1.5)), q.clone().add(V(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(1.9)), { larg: 0.075, dur: 0.12, ramos: 1, torto: 0.35 }); }
      if (t > 0.6 && vibra < 0) { vibra = 0.2 + Math.random() * 0.3; clar = Math.max(clar, 0.35); const a = Math.random() * TAU, r = 2.5 + Math.random() * 4; raio(ceu(Math.sin(a) * 1.5, Math.cos(a) * 1.5 - 1.6), P.mundo(Math.sin(a) * r, 6.6, Math.cos(a) * r - 1.6), { larg: 0.09, dur: 0.16 }); }
    } };
}
