// LAMINAR · Silêncio. Um fio vermelho sai do escuro e ele vem por cima dele, sem pressa, entre colunas de pedra. Só depois que ele para é que as colunas percebem que já foram cortadas.
import { V, vai, mola, sorte, limita, passa, peca, junta, casco, bloco, poe } from '../provocacoes/base.js';
import { plano } from './base.js';

const PEDRA = (m, n) => (n.y > 0.5 ? '#a79fa6' : ['#7d757f', '#6a626d', '#8a828b'][Math.floor(sorte(Math.round(m.y * 3) + n.x * 5) * 3)]), MIOLO = '#d9d2d6';
/** Coluna de lado `w`, cortada na diagonal na altura `y`: devolve o pé e o topo. */
const partida = (w, h, y, d) => { const q = w / 2, c = (yb, yt) => casco([[-q, yb[0], -q], [q, yb[1], -q], [-q, yb[0], q], [q, yb[1], q], [-q, yt[0], -q], [q, yt[1], -q], [-q, yt[0], q], [q, yt[1], q]]), tom = (m, n) => (Math.abs(n.y) > 0.4 && Math.abs(n.x) > 0.2 ? MIOLO : PEDRA(m, n)); return [junta(peca(c([-0.3, -0.3], [y - d, y + d]), tom), peca(bloco(w * 1.45, 0.34, w * 1.45, 0.05, 3), PEDRA, { em: [0, 0.17, 0] })), junta(peca(c([0 - d, d], [h - y, h - y]), tom), peca(bloco(w * 1.4, 0.3, w * 1.4, 0.05, 5), PEDRA, { em: [0, h - y + 0.1, 0] }))]; };
export const laminar = {
  dur: 14.2, anda: [2.6, 8.7, 8.4], nome: 11.6,
  planos: [plano(0, 'portao', { ate: [0.9, 0.35, 0.6], dura: 3 }), plano(2.9, 'vulto', { dura: 1.8 }), plano(4.8, 'pes', { dura: 1.6 }), plano(6.4, 'frente', { dura: 2 }), plano(8.4, 'rosto', { dura: 1.8 }), plano(10.3, 'gigante', { dura: 3.4, para: [0, 1.85, -0.9] })],
  cena(P, c) {
    const { T, fx, lut, dir, p0 } = P, cor = '#ff3040', u = P.estado(cor, { topo: 5 }), r = Math.random, H = 4.3, Y = 1.9; u.uBanho.value = 0.1; c.porta?.luz(0.4); let eco = 0;
    const fio = P.veu(new T.PlaneGeometry(0.035, 1).rotateX(-Math.PI / 2).translate(0, 0.03, 0.5), cor, { op: 0.95 }), brilho = P.veu(new T.PlaneGeometry(0.16, 1).rotateX(-Math.PI / 2).translate(0, 0.025, 0.5), cor, { op: 0.28 }); for (const m of [fio, brilho]) m.position.z = -11;
    // as colunas: saem do chão enquanto ele vem e só se partem quando ele já parou
    const [pe, topo] = partida(0.74, H, Y, 0.3), C = []; for (let i = 0; i < 4; i++) for (const s of [1, -1]) C.push({ s, x: s * [3.35, 2.65, 2, 1.9][i], z: -5.3 + 1.35 * (3 - i) * 0.9 - 0.7, t: 0.9 + i * 0.2, cai: 10.55 + (3 - i) * 0.13 + (s > 0 ? 0 : 0.07), foi: 0 }); const n = C.length, A = P.malha(pe, { n, u, larg: 0.022 }), B = P.malha(topo, { n, u, larg: 0.022 }), talho = P.veus(new T.PlaneGeometry(1.5, 0.05), '#ffd0d0', n, { ordem: 6 });
    // o corte que fica no céu
    const foice = (w, r = 2.9) => { const N = 40, p = [], q = []; for (let i = 0; i <= N; i++) { const a = -0.5 + i / N * 4.1, k = w * Math.sin(Math.PI * i / N); p.push(Math.sin(a) * (r + k * 0.35), Math.cos(a) * (r + k * 0.35), 0, Math.sin(a) * (r - k), Math.cos(a) * (r - k), 0); if (i < N) q.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2); } return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(p, 3)).setIndex(q); };
    const lua = [['#fff2ee', 0.16, 1], [cor, 0.5, 0.9], [cor, 1.1, 0.24]].map(([k, w, o], i) => ({ o, m: P.veu(foice(w), k, { op: 0, ordem: 2 - i, soma: i > 0 }) })); for (const { m } of lua) m.position.set(0, 2.35, -3);
    return { clima: { ceu: '#6a4858', nevoa: '#4a3546', luz: '#ffc4b4', sol: 0.5, hemi: '#85708c', claro: 0.74 }, quando: [0.1, 2], resto: 0.8,
      pisa(p) { fx.pegada(p, dir); },
      marcos: [[0.5, () => P.som('fio')], ...[0, 1, 2, 3].map((i) => [0.95 + i * 0.2, () => { P.som('pedra'); for (const q of C) if (Math.abs(q.t - 0.9 - i * 0.2) < 0.01) fx.poeira(P.mundo(q.x, 0, q.z), 6, 2.4); }]), [9.7, () => P.som('embainha')],
        [10.3, () => { P.som('shing'); P.som('execucao'); fx.clarao(P.osso('Spine2'), '#ffffff', 1.2); }], [11.6, () => { P.som('shing'); P.treme(0.14); lut.b.acender(cor, 1.3, true); fx.anel(p0, cor, 0.5, 6, 0.7, { chao: true, fino: true }); fx.poeira(P.mundo(0, 0, -2.6), 20, 5); }]],
      anda({ t, dt, relogio, fim }) {
        const some = vai(fim, 0, 1), k = vai(t, 0.4, 2.6); u.uSome.value = some; fio.scale.z = brilho.scale.z = Math.max(0.001, 11 * k); fio.material.opacity = 0.95 * (1 - some); brilho.material.opacity = (0.24 + 0.08 * Math.sin(relogio * 5)) * (1 - some);
        eco -= dt; if (c.v > 0.4 && eco < 0) { eco = 0.42; fx.fantasma(lut.b, [cor, '#6d707c'], 0.6, 0.34); }
        C.forEach((q, i) => {
          const sobe = mola((t - q.t) / 0.5, 0.7), y0 = passa(-H - 0.5, 0, Math.min(1, sobe)), x = Math.max(0, t - q.cai), esc = Math.min(0.62, 0.9 * x * x + 0.1 * x), solto = Math.max(0, x - 0.72), g = Math.min(1.45, 2.6 * solto * solto), cai = Math.min(Y - 0.2, 4.9 * solto * solto); // escorrega pela rampa do corte e depois tomba para fora
          poe(A, i, [q.x, y0, q.z], [0, q.s > 0 ? Math.PI : 0, 0], 1); poe(B, i, [q.x + q.s * (esc + solto * 0.9 * (g < 1.45 ? 1 : 0) + (g >= 1.45 ? 0.68 : 0)), y0 + Y - esc * 0.8 - cai, q.z], [0, q.s > 0 ? Math.PI : 0, (q.s > 0 ? 1 : 1) * g], 1);
          const f = limita(x / 0.5); poe(talho, i, [q.x, y0 + Y, q.z + 0.39], [0, 0, -q.s * 0.68], [x > 0 && f < 1 ? 1 : 0, 1 - f, 1]);
          if (x > 0 && !q.foi) { q.foi = 1; P.som(i % 2 ? 'corte' : 'shing'); } if (g >= 1.45 && q.foi === 1) { q.foi = 2; P.som('pedra'); P.treme(0.12); const p = P.mundo(q.x + q.s * 1.8, 0, q.z); fx.poeira(p, 9, 3.4); fx.pedras(p.clone().setY(0.2), 5, ['#8a828b', '#6a626d'], { f: 3, cima: 2, t: 0.13, d: 0.7, g: 12, raio: 0.5 }); }
        });
        const L = vai(t, 11.5, 11.68) * (1 - some); lua.forEach(({ m, o }, i) => { m.visible = L > 0; m.material.opacity = o * L * (0.9 + 0.1 * Math.sin(relogio * 6 + i)); m.scale.setScalar(passa(1.25, 1, L)); m.rotation.z = 0.5 - 0.7 * (1 - L); });
      } };
  },
};
