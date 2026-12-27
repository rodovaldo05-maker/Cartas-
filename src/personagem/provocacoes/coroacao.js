// ARAUTO DO ECLIPSE · Ele ergue a mão e um sol se acende no alto da arena. A mesma mão puxa a sombra por cima dele: o dia acaba, sobra a coroa de fogo em volta do disco negro.
// Quando o punho se fecha no peito, a coroa desce: sete pontas de basalto com capa de ouro rompem o piso em volta dele, e a arena passa a ser o trono.
import { V, TAU, suave, passa, vai, mola, sorte, peca, junta, rocha, casco, limita, poe } from './base.js';
import { solNegro, ESTRELA_SOLAR } from '../eclipse.js';

const BASALTO = (m, n) => (n.y > 0.5 ? '#6a5a5e' : n.y > -0.3 ? '#3a3035' : '#211b1f'), OURO = (m, n) => (n.y > 0.45 ? '#ffd98a' : n.y > -0.25 ? '#c8963c' : '#7a5220');
/** Uma ponta da coroa: a face de dentro é reta, a de fora inclina; ouro na capa e um veio aceso na frente. */
const ponta = () => junta(peca(casco([[-0.34, -0.3, 0.12], [0.34, -0.3, 0.12], [0.4, 0.3, -0.24], [-0.4, 0.3, -0.24], [0.27, 0.9, 0.12], [-0.27, 0.9, 0.12], [0.2, 1.5, -0.3], [-0.2, 1.5, -0.3], [0, 1.75, -0.1]]), BASALTO), peca(casco([[-0.25, 1.12, 0.13], [0.25, 1.12, 0.13], [0.24, 1.2, -0.32], [-0.24, 1.2, -0.32], [0, 2.35, -0.3], [0.1, 1.7, -0.36], [-0.1, 1.7, -0.36]]), OURO), [1, -1].map((s) => peca(casco([[s * 0.28, 0.2, 0.05], [s * 0.42, 0.24, -0.1], [s * 0.36, 0.95, -0.08], [s * 0.27, 0.8, 0.1], [s * 0.4, 1.3, -0.25]]), OURO, { s: s + 2 })), peca(casco([[-0.045, 0.15, 0.15], [0.045, 0.15, 0.15], [0, 0.95, 0.15], [0, 0.4, 0.17], [0, 0.4, 0.08]]), (m, n, i) => (i % 2 ? '#ff8a1f' : '#ffd070'), { aceso: 1 }));
const CEU = [0, 5.3, -2.6];

export function coroacao(P) {
  const { fx, b, p0, fogo } = P, X = P.mata, cor = P.lume, u = P.estado(cor, { topo: 3 }), S = solNegro(fogo, { n: 34 }), a = V(), d = V(), r = Math.random; P.base.add(S.g); u.uBanho.value = 0.25;
  const sol = P.malha(junta(peca(rocha(1, 4, [1, 1, 1], 60), (m, n, i) => fogo(i % 4 ? '#ffb02e' : '#fff0b0'), { aceso: 1 })), { u: P.estado(cor, { topo: 99 }), larg: 0, sombra: false }), N = 7, pontas = P.malha(ponta(), { n: N, u, larg: 0.026 }), selo = P.veu(ESTRELA_SOLAR.clone(), fogo('#ffc53a'), { op: 0 }), LUGAR = Array.from({ length: N }, (_, i) => { const g = (i - (N - 1) / 2) * 0.72 + Math.PI; return [Math.sin(g) * 2.15, Math.cos(g) * 1.75 - 0.1, g, 1.12 - 0.13 * Math.abs(i - (N - 1) / 2)]; }); // a maior fica nas costas dele; a frente fica aberta
  const Q = { S, onde: V(...CEU), R: 0, tampa: 0, coroa: 1 }; if (X) X.eclipse = Q; let clar = 0, solta = 0;
  return { clima: { ceu: '#3a1c1c', nevoa: '#2c1614', luz: '#ff9a5a', sol: 0.34, hemi: '#9a4a3a', claro: 0.74 }, quando: [1.3, 2.2], resto: 0.85,
    marcos: [[0.55, () => { P.som('graveto'); fx.brasas(P.osso('RightHand', a), 8, { f: 1.4 }); }], [1.0, () => { P.som('sol'); P.mundo(...CEU, a); fx.clarao(a, cor, 3); }], [1.62, () => { P.som('colapsoPuxa'); P.som('zumbe'); }],
      [2.3, () => { clar = 1; P.som('halo'); P.som('esmaga'); P.som('subgrave'); P.treme(0.24); P.osso('Spine2', a).addScaledVector(P.dir, 0.3); fx.clarao(a, '#ffffff', 1.1); fx.clarao(a, cor, 2.6); fx.anel(p0, cor, 0.5, 7, 0.7, { chao: true }); fx.racha(p0, 2, cor); b.acender?.(cor, 1.2, true); }],
      ...[3, 2, 4, 1, 5, 0, 6].map((i, j) => [2.34 + j * 0.055, () => { const c = P.mundo(LUGAR[i][0], 0, LUGAR[i][1]); fx.poeira(c, 5, 3.2); fx.pedras(c, 5, ['#3a3035', '#6a5a5e', '#c8963c'], { f: 4.4, cima: 2.4, t: 0.12, d: 0.8, g: 11 }); fx.chama(c, 4, { f: 3, t: 0.24, d: 0.45 }); P.treme(0.1); if (j % 2 === 0) P.som('pedra'); }]),
      [2.78, () => { P.som('fornalha'); LUGAR.forEach(([x, z, , s]) => fx.chama(P.mundo(x, 2.2 * s, z), 6, { f: 2.6, dir: V(0, 1, 0), abre: 0.4, t: 0.3, d: 0.5 })); fx.anel(p0, cor, 0.6, 9, 0.8, { chao: true, fino: true }); }]],
    anda({ t, dt, relogio, vivo, fim }) {
      const some = suave(fim), nasce = mola((t - 0.95) / 0.55, 0.8), tampa = vai(t, 1.4, 2.12); clar = Math.max(0, clar - dt * 2); u.uSome.value = some; u.uBanho.value = 0.04 + 0.4 * clar;
      if (!X?.solto) { Q.onde.set(...CEU); Q.R = 0.92 * nasce * (1 - some); Q.tampa = tampa; Q.coroa = 1 + 0.5 * clar + 0.12 * Math.sin(relogio * 2); } sol.visible = Q.R > 0.01 && Q.tampa < 0.98; sol.position.copy(Q.onde); sol.scale.setScalar(Math.max(0.001, Q.R * 0.97)); sol.rotation.set(relogio * 0.4, relogio * 0.7, 0);
      // a sombra entra pelo lado, encosta e cobre: aí acende a coroa
      S.g.visible = Q.R > 0.01 && Q.tampa > 0.01; S.g.position.copy(Q.onde).add(d.set(1.9 * (1 - Q.tampa) * Q.R, 0.5 * (1 - Q.tampa) * Q.R, 0.75 * Math.sin(Q.tampa * Math.PI) * Q.R + 0.3 * (1 - Q.tampa))); S.poe(Q.R * (0.985 + 0.02 * Q.tampa), dt, { coroa: limita((Q.tampa - 0.86) / 0.14) * Q.coroa, luz: limita((Q.tampa - 0.8) / 0.2) }); S.frente.visible = Q.tampa > 0.86;
      LUGAR.forEach(([x, z, g, s], i) => { const j = Math.abs(i - 3) * 2 - (i < 3 ? 1 : 0), k = mola((t - 2.34 - 0.055 * j) / 0.34, 0.9); poe(pontas, i, [x, passa(-2.6 * s, 0, k), z], [0.06, g + Math.PI, 0], k > 0.01 ? s : 0); });
      const q = vai(t, 2.28, 2.8) * (1 - some); selo.visible = q > 0.01; selo.position.y = 0.035; selo.scale.setScalar(0.4 + 2.5 * q); selo.rotation.y = relogio * 0.12; selo.material.opacity = 0.5 * q + 0.4 * clar; if (vivo) b.halo = Math.max(b.halo || 0, vai(t, 1.4, 2.3)); if (!vivo) return;
      solta -= dt; if (solta > 0) return; solta = 0.033; P.osso('RightHand', a); if (t > 0.5 && t < 2.2) { fx.brasas(a, 1, { f: 0.9 }); if (t > 1.0 && t < 1.5) { P.mundo(...CEU, d); const o = V(d.x + (r() - 0.5) * 3, d.y + (r() - 0.5) * 3, d.z + (r() - 0.5) * 2), f = d.clone().sub(o); fx.chama(o, 1, { f: 4, dir: f.normalize(), abre: 0.1, sobe: 0, t: 0.2, d: 0.35 }); } }
      if (t > 2.4) { const [x, z, , s] = LUGAR[Math.floor(r() * N)]; if (t > 2.75) fx.chama(P.mundo(x, 2.25 * s, z), 1, { f: 1.4, dir: V(0, 1, 0), abre: 0.3, t: 0.26, d: 0.5, raio: 0.1 }); fx.brasas(P.mundo((r() - 0.5) * 5, 0.05, (r() - 0.5) * 4), 1, { d: 1.6 }); if (r() < 0.4) fx.poDeCinza(P.mundo((r() - 0.5) * 6, 0.1, (r() - 0.5) * 5), 1, { f: 0.4, g: -0.5, d: 1.4 }); }
    } };
}
