// O chão do COLOSSO: a onda do Impacto Sísmico, a chegada dele rachando o piso, a pancada pesada e a poeira que ele levanta quando anda.
// Laje e pedra são facetadas, com os tons e o contorno a tinta das outras cenas (provocacoes/base.js); a brasa nas fendas é da cor da energia dele.
import * as T from 'three';
import { V, TAU, limita, suave, sorte, peca, junta, bloco, rocha, estado, cel, contorno, poe } from './provocacoes/base.js';

const Y = V(0, 1, 0), PEDRA = ['#6b696f', '#55535a', '#838187', '#45434b'];
const guarda = {}, uma = (n, f) => (guarda[n] ??= f());
/** Uma laje do piso arrancada: em pé na origem, de costas para o centro, com o corte de baixo mais claro. Um metro de alto. */
const LAJE = (i) => uma('laje' + i, () => junta(peca(bloco(1, 0.2, 1, 0.09, i + 2, 0.13), (m, n) => (n.y > 0.5 ? ['#50535f', '#494c58'][i % 2] : n.y < -0.5 ? '#22242c' : '#353842'), { em: [0, -0.1, -0.5] }), peca(rocha(0.2, i + 5, [1.3, 0.7, 1]), '#30323c', { em: [i % 2 ? 0.2 : -0.18, -0.24, -0.62] }))); // a borda de fora é a dobradiça

export function criarSismo({ cena, nasce, luz, veu, estilhaca, pedras, clarao, racha, fx }) {
  const quente = () => ['#fff0d0', '#ffc65a', '#ff7a1a'].map(fx.tinta), O = V();
  /** Fendas em zigue-zague que saem do ponto do soco para todos os lados. Raio 1. */
  const FENDAS = () => uma('fendas', () => { const P = [], I = []; for (let k = 0; k < 13; k++) { let a = (k + 0.5 * sorte(k)) / 13 * TAU, r = 0.03; const fim = 0.72 + 0.28 * sorte(k * 3); for (let j = 0; r < fim; j++) { const l = 0.03 * (1 - r / fim) + 0.004, n = P.length / 3, s = Math.sin(a), c = Math.cos(a); P.push(s * r - c * l, 0, c * r + s * l, s * r + c * l, 0, c * r - s * l); if (j) I.push(n - 2, n - 1, n, n, n - 1, n + 1); r += 0.09; a += (sorte(k * 7 + j) - 0.5) * 0.34; } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); return g; });
  /** Lajes do piso que levantam a borda de dentro e tornam a deitar. `L`: [{ a, r, h (quanto abrem), l (lado), i, t (quando sobem) }]. */
  function lajes(L, u) { const M = [0, 1].map((i) => { const n = Math.ceil(L.length / 2), m = new T.InstancedMesh(LAJE(i), cel(u), n), t = new T.InstancedMesh(LAJE(i), contorno(u, 0.03), n); m.castShadow = true; for (const x of [m, t]) { x.frustumCulled = false; for (let j = 0; j < n; j++) poe(x, j, O, null, 0); } return [m, t]; }); return { M, passo(t, desce) { L.forEach((q, i) => { const k = t - q.t, s = k < 0 ? 0 : k < 0.07 ? 1.12 * suave(k / 0.07) : 1 - suave((k - 0.07 - desce) / 0.34), d = q.r + q.l * 0.5; for (const x of M[i % 2]) poe(x, i >> 1, [Math.sin(q.a) * d, 0.05 * s - 0.03, Math.cos(q.a) * d], [0.95 * q.h * s, q.a + 0.6 * (sorte(i * 29) - 0.5), 0.22 * (sorte(i * 23) - 0.5) * s], s > 0.02 ? [q.l * (0.85 + 0.4 * q.i), q.l, q.l] : 0); }); } }; }

  return {
    impactoDoTita(p, dir, forte) { const c = quente(); pedras(p, forte ? 9 : 4, PEDRA, { f: forte ? 6.5 : 4.5, t: forte ? 0.14 : 0.1, dir, d: 0.65, g: 14 }); fx.centelhas(p, forte ? 13 : 6, [...c, '#d5d9e0'], { f: forte ? 9.5 : 7, t: 0.12, dir, d: 0.34, g: 9, alonga: 1.5 }); if (forte) estilhaca(p, 9, ['#c2ad93', '#a8957f', '#e6d8c4'], { f: 5, g: 1.4, t: 0.2, d: 0.5, dir, raio: 0.2 }); },
    /** Impacto Sísmico. A onda sai do punho e corre até `raio`; por onde passa, as lajes levantam e caem. `aoPassar(frente)`: a distância já percorrida; devolve true quando não há mais ninguém para atingir. */
    impactoSismico(p, raio, veloc, aoPassar) {
      const o = new T.Group(), u = estado(quente()[2], { topo: 2.4 }), L = [], dur = raio / veloc + 0.95; u.uBanho.value = 0.02; o.position.set(p.x, 0, p.z); o.rotation.y = Math.random() * TAU;
      for (let r = 0.95, j = 0; r < raio; r += 0.66, j++) { const n = Math.round(TAU * r / (0.95 + 0.05 * r)); for (let i = 0; i < n; i++) if (sorte(i * 5 + j * 17) > 0.12) L.push({ a: (i + 0.5 * (j % 2) + 0.3 * sorte(i + j * 9)) / n * TAU, r: r + 0.42 * (sorte(i * 3 + j) - 0.5), h: (0.85 - 0.42 * r / raio) * (0.45 + 0.85 * sorte(i * 7 + j)), l: 0.6 + 0.34 * sorte(i * 11 + j), i: sorte(i * 13 + j), t: r / veloc }); }
      const lj = lajes(L, u), preta = new T.Mesh(FENDAS(), veu({ color: '#17141a', side: T.DoubleSide })), viva = new T.Mesh(FENDAS(), luz({ color: quente()[1], side: T.DoubleSide })); preta.position.y = 0.032; viva.position.y = 0.042; preta.renderOrder = 2; viva.renderOrder = 3; viva.scale.set(0.98, 1, 0.98); o.add(...lj.M.flat(), preta, viva); let feito = false, solta = 0;
      nasce(o, dur, (k, dt) => { const t = k * dur, frente = Math.min(raio, t * veloc), v = 1 - limita((t - dur + 0.45) / 0.45); lj.passo(t, 0.1); const s = Math.max(0.02, Math.min(1, t * veloc / raio * 1.15)) * raio; preta.scale.set(s, 1, s); viva.scale.set(s * 0.98, 1, s * 0.98); preta.material.opacity = 0.85 * v; viva.material.opacity = v * (1 - 0.7 * limita((t - 0.2) / 0.5));
        if (!dt || t * veloc > raio + 0.4) return; for (solta += dt * 60; solta > 1; solta--) { const a = Math.random() * TAU; O.set(p.x + Math.sin(a) * frente, 0.14, p.z + Math.cos(a) * frente); estilhaca(O, 2, ['#c2ad93', '#a8957f', '#8a7a6a'], { f: 2.6, g: 1.6, t: 0.2, d: 0.6, cima: 1, dir: V(Math.sin(a), 0.5, Math.cos(a)), raio: 0.3 }); if (Math.random() < 0.5) pedras(O, 1, PEDRA, { f: 4, cima: 2.6, t: 0.1, d: 0.7, g: 14 }); }
        if (!feito) feito = !!aoPassar(frente); });
      clarao(V(p.x, 0.35, p.z), quente()[1], 1.9); fx.cratera(p, 1.75, quente()[1]); racha(V(p.x, 0.02, p.z), 1.7, quente()[2]); pedras(V(p.x, 0.15, p.z), 22, PEDRA, { f: 7, cima: 4, t: 0.17, d: 0.95, g: 15, raio: 0.4 }); fx.centelhas(V(p.x, 0.2, p.z), 20, quente(), { f: 9, t: 0.12, cima: 3, d: 0.45, g: 11, alonga: 1.5, raio: 0.25 });
    },
    /** O corpo que virou Colosso: o piso cede debaixo dele, umas lajes saltam fora do lugar e a brasa do braço espirra. */
    surgeOColosso(b, raio) {
      const p = b.raiz.position, c = quente(), u = estado(c[2], { topo: 2.4 }), o = new T.Group(), L = Array.from({ length: 11 }, (_, i) => { const p = sorte(i * 7); return { a: (i + 0.9 * sorte(i)) / 11 * TAU, r: raio * (0.3 + 0.36 * sorte(i * 3)), h: 0.22 + 0.5 * p * p, l: 0.4 + 0.45 * sorte(i * 5), i: sorte(i * 11), t: 0.07 * sorte(i * 13) }; }), lj = lajes(L, u); u.uBanho.value = 0.02; o.position.set(p.x, 0, p.z); o.add(...lj.M.flat()); nasce(o, 0.7, (k) => lj.passo(k * 0.7, 0.14)); o.rotation.y = Math.random() * TAU;
      clarao(V(p.x, p.y + 1.5, p.z), c[1], 2.2); fx.cratera(p, raio * 0.62, c[1]); racha(V(p.x, 0.02, p.z), raio * 0.6, c[2]); pedras(V(p.x, 0.1, p.z), 18, PEDRA, { f: 6, cima: 3.4, t: 0.15, d: 0.85, g: 14, raio: 0.7 }); fx.poeira(p, 22, 5);
      for (const q of ['LeftArm', 'LeftForeArm', 'LeftHand']) { b.osso(q, O); fx.centelhas(O, 9, [...c, '#ffffff'], { f: 6.5, t: 0.11, d: 0.4, g: 8, alonga: 1.5, raio: 0.15 }); }
    },
    /** Ele encolhe: o vapor escapa dos ombros e o que restava de brasa cai do braço. */
    desfazOColosso(b, c) { const p = b.raiz.position, q = V(p.x, p.y + 1.3, p.z); clarao(q, c[1], 1.2); fx.vapor(q, Y, 9, { f: 2.4, r: 0.13, d: 0.6, abre: 0.9, atrito: 2.6, raio: 0.4, cor: ['#8f8a88', '#a9a4a0', '#77726f'] }); fx.centelhas(q, 24, c, { f: 5, t: 0.1, d: 0.45, g: 9, raio: 0.5 }); pedras(q, 9, PEDRA, { f: 2.4, t: 0.1, d: 0.7, g: 14, raio: 0.5 }); fx.poeira(p, 12, 3); },
    /** Cada passo dele pesa: poeira rente ao chão e umas lascas do piso. */
    passadaPesada(p, corre) { fx.poeira(p, corre ? 5 : 2, corre ? 2.8 : 1.7); if (corre) pedras(V(p.x, 0.05, p.z), 2, PEDRA, { f: 2.2, cima: 1.8, t: 0.06, d: 0.45, g: 13, raio: 0.15 }); },
    amostraSismo: () => { const u = estado('#ffc65a'); return [new T.InstancedMesh(LAJE(0), cel(u), 1), new T.InstancedMesh(LAJE(0), contorno(u, 0.03), 1)]; },
  };
}
