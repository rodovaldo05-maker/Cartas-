// ESPANTALHO DAS CINZAS · No escuro do túnel, um sorriso aceso na altura de um homem, e dois olhos perto do chão. Um sino pequeno marca o passo do gato.
// Um milharal queimado ladeia o caminho e se curva para ele passar; cada espiga vira brasa. Quando ele para, a cruz de onde ele desceu se levanta do chão às costas dele, e os corvos pousam nela.
// Os ombros sobem como se ainda houvesse prego. A cabeça vira de estalo, a revoada estoura, e aí ele se abaixa e coça a orelha do gato, como se não houvesse mais ninguém ali.
import { V, TAU, suave, passa, vai, mola, sorte } from '../provocacoes/base.js';
import { cruz, lavoura, prepara } from '../provocacoes/milharal.js';
import { plano } from './base.js';

export const espantalho = {
  dur: 14.62, anda: [3, 9, 8.4], nome: 11.9,
  planos: [plano(0, 'vulto', { de: [1.4, 0.5, 0.1], ate: [0.65, 0.4, -2.7], olha: [0, 1.45, -8.6], para: [0, 1.55, -6.4], dura: 4.2, f: [38, 36] }), plano(4.2, 'pes', { de: [1.35, 0.32, 2], ate: [1.25, 0.28, 1.6], olha: [0.1, 0.42, -0.1], dura: 1.7 }), plano(5.9, 'costas', { dura: 1.8, de: [1.05, 0.7, -3.2], ate: [1.0, 0.6, -2.7] }), plano(7.7, 'frente', { dura: 1.7, de: [1.2, 0.4, 4.4] }), plano(9.4, 'gigante', { dura: 1.9, para: [0, 2.1, -1], f: [54, 58] }), plano(11.3, 'rosto', { dura: 1.5 }), plano(12.8, 'heroi', { de: [1.5, 0.5, 3.3], ate: [1.15, 0.42, 2.75], olha: [0.1, 0.9, 0], para: [0.12, 0.82, 0.1], dura: 2, f: 42 })],
  cena(P, c) {
    const { T, fx, p0, b } = P, cor = P.lume, u = P.estado(cor, { topo: 4 }), uc = P.estado(cor, { topo: 7 }), m1 = V(), m2 = V(); prepara(T); u.uBanho.value = 0.06; uc.uBanho.value = 0.12; c.porta?.luz(0.08);
    const L = []; for (const s of [1, -1]) for (let j = 0; j < 3; j++) for (let i = 0; i < 9; i++) L.push({ s, x: s * (2 + j * 0.78 + 0.3 * (sorte(i * 7 + j + s) - 0.5)), z: -5.9 + i * 0.7 + 0.35 * (sorte(i + j * 9 + s * 3) - 0.5) }); const M = lavoura(P, L, u); for (const q of L) q.foi = 0;
    const H = 6.3, Y = 4.05, poste = P.malha(cruz(H, 5.4, Y, 0.16), { u: uc, larg: 0.024 }); poste.visible = false;
    const N = 11, C = fx.bandoDeCorvos(N); P.raiz.add(C.g); C.u.uBanho.value = 0.07; const pouso = Array.from({ length: N }, (_, i) => V((i < 6 ? -1 : 1) * (0.5 + (i % 6) * 0.4), Y + 0.22, -2.45)); let corre = 0, solto = 0, sino = 0;
    return { clima: { ceu: '#3d2c30', nevoa: '#382823', luz: '#ffb680', sol: 0.66, hemi: '#957b7d', claro: 0.86 }, quando: [0.1, 1.2], resto: 0.9,
      pisa(p, pe) { P.som('passo'); P.som(pe ? 'palha' : 'range'); P.treme(0.05); fx.poeira(p, 3, 1.4); fx.palhinha(m1.copy(p).setY(0.12), 5, { f: 1.6, cima: 1.2, t: 0.075, d: 0.8 }); fx.estilhaca(m1, 3, ['#ffb14a', cor], { f: 1.1, g: -0.8, t: 0.055, d: 0.8, raio: 0.12 }); },
      marcos: [[0.5, () => P.som('lareira')], [1.1, () => P.som('gatoSino')], [1.5, () => { P.som('nevoa'); P.som('corvos'); }], [2.5, () => P.som('gatoMia')], [9.2, () => { poste.visible = true; P.som('terremoto'); P.som('madeira'); P.treme(0.2); fx.poeira(P.mundo(0, 0, -2.4, m1), 20, 4.5); fx.palhinha(m1.setY(0.2), 34, { f: 4.5, cima: 2.4, raio: 0.6, d: 1.3, t: 0.11 }); }], [10.2, () => { P.som('corda'); P.som('range'); }], [10.75, () => P.som('range')],
        [11.62, () => { solto = 1e-3; P.som('estouro'); P.som('terror'); P.som('corvos'); P.treme(0.24); fx.anel(p0, cor, 0.5, 6.5, 0.7, { chao: true }); fx.penas(P.mundo(0, Y, -2.2, m1), 34, { f: 6, raio: 1.6, d: 1.8, t: 0.12 }); fx.palhinha(P.mundo(0, 1.4, 0, m1), 16, { f: 4, d: 1.1 }); }], [12.9, () => P.som('gatoMia')], [13.5, () => P.som('gatoRonrona')]],
      anda({ t, dt, relogio, fim }) {
        const some = suave(fim); corre += dt; sino -= dt; if (t > 3.1 && t < 9 && sino < 0) { sino = 1.15; P.som('gatoSino'); }
        for (const q of L) if (!q.foi && t > 3 && c.z > q.z - 0.5) { q.foi = t; if (q.i % 5 === 0) P.som('fagulha'); fx.estilhaca(P.mundo(q.x, 1.2, q.z, m1), 2, ['#ffd36a', cor], { f: 1.2, g: -1, t: 0.07, d: 0.9 }); }
        // cada pé se dobra para ele quando ele chega perto e se endireita devagar depois
        M.anda(relogio, (q, i) => mola(vai(t, 1.4 + 0.12 * i / L.length * 9, 2.3 + 0.12 * i / L.length * 9), 0.6), (q) => (q.foi ? (t - q.foi < 0.3 && Math.sin(t * 60) < 0 ? 0 : 1) : 0), (q) => { const d = c.z - q.z; return 0.1 + 0.65 * vai(d, -1.8, 0) * (1 - 0.55 * vai(d, 0.8, 3.4)) * vai(t, 3, 4); }, some); u.uBanho.value = 0.06 + 0.35 * (solto ? Math.max(0, 1 - solto / 1.6) : 0);
        poste.position.set(0, passa(-H - 1.2, 0, mola(vai(t, 9.2, 10.15), 0.8)), -2.5); poste.rotation.z = 0.02 * (1 - vai(t, 10.1, 10.6)) * Math.sin(t * 36); uc.uSome.value = some; uc.uBanho.value = 0.12 + 0.45 * (solto ? Math.max(0, 1 - solto / 1.4) : 0);
        // os corvos saem do túnel na frente dele, rondam lá em cima e pousam na cruz; no estalo da cabeça, estouram
        if (solto) solto += dt; for (let i = 0; i < N; i++) { const v = vai(t, 1.5 + i * 0.1, 3.6 + i * 0.1), pousa = vai(t, 9.9 + i * 0.05, 10.8 + i * 0.05), a = i / N * TAU + corre * (0.6 + 0.12 * (i % 3)), r = 2 + 1.3 * sorte(i), n = pouso[i], k = suave(solto / 0.7), z0 = Math.min(-1.2, c.z + 0.6); m2.set(passa(1.6 * (sorte(i + 2) - 0.5), Math.sin(a) * r, v), passa(2.2 + sorte(i), 4 + 0.9 * sorte(i + 5), v), passa(-10.5, z0 + Math.cos(a) * r, v)); if (pousa) m2.lerp(n, pousa); if (solto) m2.set(passa(n.x, n.x * 2.2 + Math.sin(a) * 2, k), passa(n.y, 4.6 + 1.4 * sorte(i + 8), k), passa(n.z, 0.6 + Math.cos(a) * 3, k)); P.mundo(m2.x, m2.y, m2.z, m1); const quieto = pousa > 0.98 && !solto; C.poe(i, m1, P.lut.dir + (quieto ? 0.4 * (sorte(i) - 0.5) : v < 0.9 ? 0 : solto && k < 0.6 ? Math.atan2(n.x, 1.4) : a + Math.PI / 2), t > 1.4 ? (1 - some) * (0.95 + 0.35 * sorte(i)) : 0, quieto ? 0.62 : corre * (2.3 + 0.8 * sorte(i)) + i * 0.4, quieto ? 0 : -0.25, quieto ? 0.1 : -0.1); } C.pronto(); C.u.uSome.value = some;
        if (dt && Math.random() < dt * 16) fx.estilhaca(P.mundo((Math.random() - 0.5) * 7, 0.2 + Math.random() * 1.6, -6 + Math.random() * 6, m1), 1, ['#ffb14a', cor], { f: 0.4, g: -1.3, t: 0.06, d: 1.6 }); void b;
      } };
  },
};
