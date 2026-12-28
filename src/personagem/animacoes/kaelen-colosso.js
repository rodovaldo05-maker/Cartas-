// COLOSSO — a forma de superforça do Kaelen. Luta livre de ringue: antebraço, varal, bota no peito, martelo com as duas mãos, ombro na corrida e o cotovelo que cai de cima. Nenhum golpe é rápido e nenhum é pequeno.
// O braço de ferro vai na frente, meio aberto, como uma porta; o de carne fica armado atrás, com o punho na altura do peito. Ele não recua de nada: o peso cai no pé da frente e o chão responde.
// O pé esquerdo está à frente: as técnicas de tecnicas.js entram sem virar.
import { fases, cena, veste, bracosDeCorrida, VOADORA, MERGULHO, GESTOS_ } from './comum.js';
import { I } from '../motor.js';
import * as K from './tecnicas.js';
import { vive } from './vivos.js';
import base from './kaelen.js';

const TAU = Math.PI * 2, sen = (x) => Math.sin(x * TAU), liso = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const soma = (c, k, o) => { for (const n in o) c[I[n]] += o[n] * k; };
const vez = (t, cada, dur, atraso = 0, sobe = 0.3) => { const u = ((((t + atraso) % cada) + cada) % cada) / dur; return u >= 1 ? 0 : u < sobe ? liso(u / sobe) : 1 - liso((u - sobe) / (1 - sobe)); };

const PES = { pE: [0.19, 0.27, 12, 0, 14], pD: [0.21, -0.25, 38, 8, 14] };
/** De frente larga, o tronco um pouco caído para a briga: o ferro à frente, a mão meio aberta para agarrar; o punho de carne armado. */
const GUARDA = { q: [0, 0.83, -0.02], qr: [7, -20, 0], t: [13, 8, 0], c: [-2, 0, 0], L: [10, -14, 0.72, 46, 46], dL: 'garra', sL: 4, R: [22, -26, 0.58, 52, 40], dR: 'fecho', sR: 5, ...PES };
const DE_PE = { q: [0, 0.955, 0], qr: [1, -4, 0], t: [5, 4, 0], c: [-3, 0, 0], olho: 0.8, L: [36, -66, 0.92, 54, 26], dL: 'solta', sL: 2, R: [38, -64, 0.9, 58, 26], dR: 'fecho', sR: 4, pE: [0.17, 0.06, 16, 0, 9], pD: [0.17, -0.05, 24, 0, 10] };
const KO = { h: 0.81, z: 0.36, x: 0.17, i: 8, t: 14, E: { L: [16, -6, 0.6, 50, 44], dL: 'fecho', sL: 6 }, D: { R: [24, -10, 0.54, 54, 38], dR: 'fecho', sR: 6 }, aE: [18, -4, 0.52, 48, 30], aD: [20, -6, 0.5, 52, 30], fE: { mL: 1 }, fD: { mR: 1 } };
const KP = { ...KO, h: 0.86, E: { L: [46, -18, 0.8, 58, 34], dL: 'fecho', sL: 6 }, D: { R: [56, -20, 0.8, 60, 30], dR: 'fecho', sR: 6 } };
/** O ferro atravessado na frente do rosto e do peito, a mão de carne escorando o antebraço por trás. */
const MURO = { L: [-20, 20, 0.52, 62, 84], mL: 1, sL: 14, R: [-10, 2, 0.5, 56, 60], dR: 'aberta', sR: 10 };
const LARGOS = { L: [68, -14, 0.92, 62, 24], dL: 'garra', sL: 6, R: [72, -10, 0.92, 64, 20], dR: 'garra', sR: 6 };
const juntas = (az, el, r, c = 40, g = 30) => ({ L: [az, el, r, c, g], R: [az, el, r, c, g], mL: 1, mR: 1 });

/** Em guarda: ele troca o peso de um pé para o outro como quem mede o ringue, respira fundo e, de tempos em tempos, bate o punho de carne na palma do ferro ou roda o ombro. */
const ringue = (c, t, k) => {
  const f = t * 0.42, b = sen(f), a = sen(f + 0.25), r = 0.5 + 0.5 * sen(t * 0.36), j = vez(t, 6.3, 0.95, 2.1, 0.36), n = vez(t, 5.2, 0.6, 0.6, 0.3), p = Math.max(0, -Math.cos(f * 2 * TAU));
  soma(c, k, { qx: 0.046 * b, qz: 0.018 * a, qy: -0.014 * p - 0.018 * j, qt: -2.2 * b, tt: -1.8 * b, tg: 3 * a + 7 * j - 4 * n, ti: -2.8 * r + 3 * j, hi: 1.8 * r, hg: -2.4 * a - 5 * j, ht: 1.6 * b,
    Ep: 5 * Math.max(0, -b), Dp: 6 * Math.max(0, b), Lel: 2.6 * a + 3 * r, Laz: 3 * b - 6 * n, Lr: 0.02 * a + 0.09 * n, Ls: 4 * r, Rs: 4.4 * r + 14 * j, Rel: 2.4 * r + 9 * j, Raz: -3 * b - 8 * j, Rc: 8 * j });
};
const descanso = (c, t, k) => { const r = 0.5 + 0.5 * sen(t * 0.19), o = sen(t * 0.08), w = vez(t, 6.8, 1.7, 2.4, 0.4); soma(c, k, { ti: -3.2 * r, hi: 1.8 * r, qy: 0.006 * r, qx: 0.018 * o, qt: -o, tt: 1.1 * o, Ls: 3.4 * r + 10 * w, Rs: 3.4 * r, Lel: 2 * r + 4 * w, Rel: 2 * r, ht: 9 * w, hg: 5 * sen(t * 0.05) }); };

/** Varal: o braço de ferro inteiro, duro, atravessado na altura do pescoço, com o corpo passando por baixo dele. */
const varal = (op = {}) => fases({ membro: 'Left', alvo: 'cabeca', mira: false, forte: true, ferro: true, arco: { incl: 0.05, de: 2, ate: -1.3, raio: 1.95, alto: 1.7 }, ...op },
  [0, { q: [0.05, 0.78, -0.04], qr: [8, 14, 2], t: [14, 22, -2], L: [70, -10, 0.82, 80, 30], mL: 1, sL: 8, ...KO.D, pE: [0.18, 0.2, 8, 0, 14], pD: [0.2, -0.3, 36, 10, 12] }],
  [0.56, { q: [0.07, 0.75, 0.0], qr: [8, 22, 3], t: [12, 30, -5], c: [0, -10, 0], L: [112, -2, 0.94, 88, 40], mL: 1, sL: 14, R: [30, -20, 0.6, 54, 34], dR: 'fecho', pE: [0.18, 0.26, 6, 0, 16, 0.05], pD: [0.2, -0.32, 34, 16, 14] }],
  [1, { q: [0, 0.8, 0.27], qr: [8, -34, -3], t: [12, -18, -5], c: [0, 10, -3], L: [26, 4, 0.985, 92, 78], mL: 1, sL: 22, R: [62, -30, 0.78, 58, 24], dR: 'fecho', pE: [0.18, 0.46, -14, 12, 14], pD: [0.2, -0.34, 48, 30, 8] }],
  [2, { q: [-0.03, 0.79, 0.3], qr: [9, -58, -3], t: [12, -34, -5], c: [0, 16, -3], L: [-14, 2, 0.95, 92, 82], mL: 1, sL: 18, R: [74, -34, 0.8, 58, 20], dR: 'fecho', pE: [0.18, 0.46, -26, 16, 12], pD: [0.2, -0.34, 58, 26, 8] }],
  [2.5, { q: [0, 0.82, 0.1], qr: [8, -34, 0], t: [13, 0, 0], L: [6, -8, 0.68, 60, 50], dL: 'garra', R: [36, -24, 0.62, 54, 34], dR: 'fecho', pE: [0.19, 0.34, 0, 0, 14], pD: [0.21, -0.28, 44, 12, 12] }], [3, {}]);

export default {
  massa: 1.85, sobra: 1.6, mola: [2.5, 0.44], passoT: 0.22, passoAlto: 0.1,
  formas: { ...base.formas, garra: { Index: [16, 34, 26, 9], Middle: [18, 36, 28, 2], Ring: [22, 38, 28, -6], Pinky: [26, 40, 28, -13], Thumb: [10, 14, 14, -8] } },
  vida: { ...base.vida, garra: (t, f, o) => (4 + 7 * sen(t * 0.34 - f * 0.11)) * (o.qual === 'Thumb' ? 0.5 : 1) },
  guarda: GUARDA, parado: DE_PE, respira: vive(descanso, ringue),
  // passada pesada: curta, o pé inteiro no chão, e o tronco caindo em cima dele
  passada: { curta: 1.42, longa: 2.95, apoio: 0.37, alto: 0.23, quica: 0.07, voo: 0.02, rebola: 0.045, quadril: 6, gira: 13, tronco: 24, agacha: 0.86, base: 0.1, joelho: 10, calcanhar: 5, anda: { base: 0.1, joelho: 9, agacha: 0.93, rebola: 0.055, quadril: 6, gira: 10, inclina: 3 }, ronda: { base: 0.14, joelho: 14, agacha: 0.87, rebola: 0.05, alto: 0.08 },
    bracos: bracosDeCorrida({ anda: [{ a: -20, f: 22, o: 24, i: 14, g: 20, m: 0.7, s: 2 }, { a: 24, f: 34, o: 20, i: 24, g: 24, m: 0.7, s: 3 }], corre: [{ a: -48, f: 62, o: 28, i: 12, g: 20, m: 1, s: 3 }, { a: 36, f: 82, o: 22, i: 34, g: 30, m: 1, s: 8 }], guarda: 2.8 }) },
  sobe: { ...juntas(26, 50, 0.84, 60, 20), pE: { ar: [8, -26, 0.58], ponta: 26, j: 12 }, pD: { ar: [172, -66, 0.8], ponta: 40, j: 8 } }, desce: { ...LARGOS, pE: { ar: [6, -58, 0.8], ponta: 10, j: 12 }, pD: { ar: [10, -66, 0.8], ponta: 16, j: 12 } },
  acoes: {
    ...Object.fromEntries(['gesto_chamar', 'gesto_peito', 'gesto_reverencia', 'gesto_gargalhada', 'gesto_pescoco'].map((n) => [n, GESTOS_[n]])), tombo: base.acoes.tombo, gesto_propria: base.acoes.gesto_propria, vitoria: base.acoes.vitoria,
    // ---------- mãos ----------
    jab: K.jab(KO, { op: { ferro: true }, 2: { q: [0.01, 0.78, 0.17], t: [16, -19, -2], L: [-12, 4, 0.985, 56, 90] } }),
    // Antebraço europeu: o cotovelo dobrado vem de baixo e quem bate é o osso inteiro, debaixo do queixo
    antebraco: K.cotovelada(KO, { op: { perto: 0.12, forte: false }, 0: { R: [28, -40, 0.6, 58, 40] }, 1: { R: [52, -16, 0.46, 86, 60] }, 2: { R: [-40, 16, 0.5, 78, 60] }, 3: { R: [-56, 26, 0.48, 78, 60] } }),
    gancho: K.gancho(KO, { op: { perto: 0.1, ferro: true }, 1: { L: [64, -10, 0.66, 88, 50] }, 2: { L: [4, 8, 0.8, 94, 84] } }),
    uper: K.uper(KO, { op: { perto: 0.1 } }), sobremao: K.sobremao(KO), varal: varal({ perto: 0.08 }),
    // Martelo de ferreiro: as mãos se trancam, sobem por trás da cabeça e o corpo inteiro desce com elas
    marreta: fases({ membro: 'Ambos', alvo: 'cabeca', forte: true, chao: 1.6, arco: { incl: 1.5, de: 2.2, ate: -0.8, raio: 1.95, alto: 1.5 } },
      [0, { q: [0, 0.8, -0.05], qr: [8, -8, 0], t: [10, 0, 0], ...juntas(-4, 18, 0.72, 48, 30), pE: [0.18, 0.28, 8, 0, 12], pD: [0.2, -0.26, 34, 6, 12] }],
      [0.6, { q: [0, 0.92, -0.1], qr: [-8, -6, 0], t: [-22, 0, 0], c: [-4, 0, 0], ...juntas(-6, 84, 0.86, 44, 10), sL: 22, sR: 22, pE: [0.18, 0.28, 8, 10, 6], pD: [0.2, -0.26, 32, 28, 6] }],
      [1, { q: [0, 0.66, 0.2], qr: [22, 0, 0], t: [26, 0, 0], c: [-14, 0, 0], ...juntas(-8, 2, 0.95, 40, 20), sL: 8, sR: 8, pE: [0.18, 0.42, 6, 0, 24], pD: [0.2, -0.34, 22, 40, 12] }, 1],
      [2, { q: [0, 0.54, 0.22], qr: [32, 0, 0], t: [38, 0, 0], c: [-22, 0, 0], ...juntas(-8, -46, 0.95, 40, 20), pE: [0.18, 0.42, 6, 0, 28], pD: [0.2, -0.34, 20, 48, 14] }],
      [2.5, { q: [0, 0.74, 0.08], qr: [14, -10, 0], t: [22, 4, 0], c: [-8, 0, 0], ...juntas(4, -24, 0.66, 48, 34), pE: [0.19, 0.32, 10, 0, 16], pD: [0.21, -0.28, 34, 18, 14] }], [3, {}]),
    // Testada: puxa pela roupa e a testa vai ao encontro
    testada: fases({ membro: 'Ambos', mira: false, alvo: 'cabeca', forte: true, reto: true, perto: 0.2, arco: { incl: 1.4, de: 1.2, ate: -0.4, raio: 1.3, alto: 1.7 } },
      [0, { q: [0, 0.8, -0.03], qr: [8, -12, 0], t: [10, 0, 0], L: [4, 10, 0.84, 50, 60], R: [4, 10, 0.84, 50, 60], dL: 'prende', dR: 'prende', pE: [0.18, 0.28, 8, 0, 12], pD: [0.2, -0.26, 34, 6, 12] }],
      [0.56, { q: [0, 0.85, -0.08], qr: [-4, -8, 0], t: [-16, 0, 0], c: [22, 0, 0], L: [0, 8, 0.78, 60, 60], R: [0, 8, 0.78, 60, 60], dL: 'prende', dR: 'prende', sL: 8, sR: 8, pE: [0.18, 0.3, 8, 6, 8], pD: [0.2, -0.26, 34, 14, 10] }],
      [1, { q: [0, 0.77, 0.3], qr: [16, 0, 0], t: [30, 0, 0], c: [-26, 0, 0], olho: 0, L: [10, -10, 0.52, 74, 60], R: [10, -10, 0.52, 74, 60], dL: 'prende', dR: 'prende', sL: 4, sR: 4, pE: [0.18, 0.46, 8, 0, 20], pD: [0.2, -0.32, 26, 40, 8] }, 1],
      [2, { q: [0, 0.76, 0.3], qr: [18, 0, 0], t: [32, 0, 0], c: [-22, 0, 0], olho: 0.2, L: [16, -14, 0.52, 72, 60], R: [16, -14, 0.52, 72, 60], dL: 'prende', dR: 'prende', pE: [0.18, 0.46, 8, 0, 20], pD: [0.2, -0.32, 26, 40, 8] }],
      [2.5, { q: [0, 0.81, 0.1], qr: [9, -14, 0], t: [16, 4, 0], c: [0, 0, 0] }], [3, {}]),
    // Costas da mão: a volta inteira e o ferro chega atrasado, na altura da têmpora
    volta: fases({ membro: 'Left', giro: -360, alvo: 'cabeca', forte: true, ferro: true, solto: true, mira: false, arco: { incl: 0.06, de: -2.3, ate: 1.4, raio: 1.95, alto: 1.65 } },
      [0, { q: [0, 0.8, 0], qr: [8, 14, 0], t: [14, 16, 0], ...KO.E, ...KO.D, pE: [0.1, 0.2, -8, 6, 12], pD: [0.18, -0.2, 36, 16, 12] }],
      [0.6, { q: [0.02, 0.78, 0], qr: [10, 34, 0], t: [16, 26, 0], c: [0, 20, 0], olho: 0.5, L: [-52, -4, 0.56, 70, 60], mL: 1, sL: 8, R: [30, -10, 0.52, 56, 40], dR: 'fecho', pE: [0.06, 0.12, 6, 30, 8], pD: [0.18, -0.16, 40, 34, 10] }],
      [1, { q: [0.02, 0.8, 0.12], qr: [8, 40, 2], t: [12, 34, 4], c: [0, -26, 0], olho: 1, L: [-22, 8, 0.96, 92, 100], mL: 1, sL: 18, R: [44, -24, 0.66, 56, 34], dR: 'fecho', pE: [0.12, 0.3, 10, 12, 12], pD: [0.2, -0.3, 40, 30, 10] }, 1],
      [2, { q: [0, 0.8, 0.14], qr: [8, 6, 0], t: [12, 6, 0], c: [0, -6, 0], olho: 1, L: [58, 4, 0.94, 92, 96], mL: 1, sL: 14, R: [54, -30, 0.7, 56, 30], dR: 'fecho', pE: [0.16, 0.34, 8, 0, 14], pD: [0.2, -0.3, 40, 30, 10] }],
      [2.5, { ...KO.E, ...KO.D, q: [0, 0.82, 0.05], qr: [8, -14, 0], t: [13, 8, 0], pE: [0.19, 0.32, 8, 0, 14], pD: [0.21, -0.27, 40, 14, 12] }], [3, {}]),
    // ---------- pernas ----------
    canela: K.circular(KP, { el: -26, op: { arco: { incl: 0.3, de: -2, ate: 1.2, raio: 1.65, alto: 0.8 } } }),
    // Bota: a sola número cinquenta no peito, e ele cai em cima do passo
    bota: K.outro(K.teep(KP, { el: 16, op: { forte: true, alvo: 'peito' } })), afasta: K.teep(KP, { el: 0 }), joelho: K.joelhada(KP, { op: { perto: 0.24, forte: true }, maos: { dL: 'prende', dR: 'prende' } }),
    // Pisão: o joelho sobe até o peito e o pé desce em cima do pé dele
    pisao: fases({ membro: 'Pe', lado: 'Right', alvo: 'perna', forte: true, chao: 1.8, arco: { incl: 1.5, de: 1.6, ate: -0.4, raio: 1.4, alto: 0.95 } },
      [0, { q: [0.03, 0.82, 0], qr: [6, -16, 0], t: [12, 6, 0], ...KP.E, ...KP.D, pE: [0.16, 0.18, 14, 0, 12], pD: { ar: [12, -50, 0.74], ponta: 10, j: 14 } }],
      [0.58, { q: [0.06, 0.9, 0.02], qr: [-10, 0, -6], t: [2, -6, 6], L: [60, 6, 0.86, 60, 30], R: [66, 0, 0.86, 62, 30], mL: 1, mR: 1, sL: 10, sR: 10, pE: [0.14, 0.14, 24, 14, 6], pD: { ar: [8, 22, 0.44], ponta: -12, j: 18 } }],
      [1, { q: [0.05, 0.7, 0.2], qr: [14, 6, 0], t: [22, 0, 2], c: [-12, 0, 0], L: [72, -24, 0.88, 62, 24], R: [78, -26, 0.88, 64, 20], mL: 1, mR: 1, pE: [0.17, 0.04, 20, 14, 18], pD: [0.12, 0.52, 6, 0, 18] }, 1],
      [2, { q: [0.05, 0.66, 0.22], qr: [18, 8, 0], t: [26, 0, 2], c: [-16, 0, 0], L: [70, -30, 0.88, 62, 24], R: [76, -32, 0.88, 64, 20], mL: 1, mR: 1, pE: [0.17, 0.02, 20, 20, 20], pD: [0.12, 0.52, 6, 0, 20] }],
      [2.5, { q: [0.03, 0.8, 0.08], qr: [8, -8, 0], t: [16, 4, 0], ...KO.E, ...KO.D, pE: [0.18, 0.16, 14, 0, 14], pD: { ar: [10, -60, 0.84], ponta: 8, j: 14 } }], [3, {}]),
    // Investida de ombro: o ferro na frente como um para-choque, a cabeça baixa atrás dele
    ombro: fases({ membro: 'Left', alvo: 'peito', mira: false, forte: true, corre: true, reto: true, ferro: true, arco: { incl: 0.4, de: -1.4, ate: 0.8, raio: 1.6, alto: 1.4 } },
      [0, { q: [0, 0.74, 0.02], qr: [18, 6, 0], t: [24, 14, 0], c: [-12, -10, 0], L: [-30, -20, 0.5, 70, 70], mL: 1, sL: 14, R: [50, -40, 0.74, 60, 30], dR: 'fecho' }],
      [0.6, { q: [0, 0.7, 0.05], qr: [22, 34, 0], t: [26, 26, -4], c: [-14, -34, 0], L: [-40, -26, 0.46, 74, 70], mL: 1, sL: 24, R: [66, -44, 0.8, 60, 24], dR: 'fecho', pE: [0.16, 0.36, 0, 0, 24], pD: [0.18, -0.34, 26, 46, 10] }],
      [1, { q: [0, 0.74, 0.34], qr: [18, 52, -3], t: [18, 30, -8], c: [-10, -44, 0], L: [-40, -24, 0.46, 78, 70], mL: 1, sL: 32, R: [84, -34, 0.88, 60, 20], dR: 'fecho', pE: [0.16, 0.54, 4, 0, 26], pD: [0.18, -0.4, 16, 56, 0] }, 1],
      [2, { q: [0, 0.8, 0.36], qr: [10, 50, -4], t: [8, 30, -8], c: [-4, -40, 0], L: [-26, -14, 0.56, 80, 70], mL: 1, sL: 30, R: [88, -30, 0.9, 60, 20], dR: 'fecho', pE: [0.16, 0.54, 4, 4, 22], pD: [0.18, -0.4, 14, 58, 0] }],
      [2.5, { q: [0, 0.79, 0.12], qr: [10, 4, 0], t: [18, 12, 0], ...KO.E, R: [44, -28, 0.66, 56, 34], dR: 'fecho', pE: [0.18, 0.38, 8, 0, 18], pD: [0.2, -0.3, 32, 26, 12] }], [3, {}]),
    // ---------- no ar ----------
    voadora: veste(VOADORA, {}, { ...LARGOS }, { ...LARGOS }, { ...LARGOS }, { ...LARGOS }),
    // Cotovelo que cai: o corpo inteiro atrás da ponta do cotovelo
    queda: veste(MERGULHO, { membro: 'Ambos', chao: 2.2, arco: { incl: 1.5, de: 2.2, ate: -0.8, raio: 2, alto: 1.4 } }, { ...juntas(20, 30, 0.7, 60, 30) }, { ...juntas(-6, 80, 0.84, 46, 10), sL: 20, sR: 20 }, { ...juntas(-8, 60, 0.9, 44, 16) }, { ...juntas(-8, -48, 0.95, 40, 20) }, { ...juntas(-8, -56, 0.95, 40, 20) }, { ...juntas(4, -40, 0.76, 46, 30) }),
    chuteQueda: veste(VOADORA, { alvo: 'cabeca', forte: true, mergulha: true, arco: { incl: 1.2, de: 1.6, ate: -0.6, raio: 1.7, alto: 1.4 } }, { ...LARGOS }, { qr: [-12, 14, -12], ...LARGOS, pD: { ar: [12, 34, 0.7], ponta: -8, j: 14 } }, { q: [0, 0.94, 0.1], qr: [-10, 24, -12], t: [12, -12, 8], ...LARGOS, pD: { ar: [0, -10, 0.985], ponta: -8, j: 8 } }, { q: [0, 0.84, 0.12], qr: [6, 20, -8], t: [18, -10, 6], ...LARGOS, pD: { ar: [0, -36, 0.96], ponta: -4, j: 8 } }, { q: [0, 0.8, 0.05] }),

    // ---------- Impacto Sísmico ----------
    // o ferro sobe reto acima da cabeça, com o corpo na ponta dos pés; e desce a prumo, com um joelho no chão
    habilidade: fases({ membro: 'Left', forte: true, mira: false, ferro: true, chao: 0, arco: { incl: 1.5, de: 2.3, ate: -0.9, raio: 2.1, alto: 1.4 } },
      [0, { q: [0, 0.76, -0.04], qr: [10, 6, 0], t: [18, 14, 0], L: [40, -50, 0.8, 60, 20], mL: 1, sL: 0, R: [18, -6, 0.6, 54, 40], dR: 'garra' }],
      [0.34, { q: [0.03, 0.66, -0.08], qr: [14, 16, 2], t: [26, 20, -6], c: [-4, -10, 0], L: [96, -46, 0.94, 70, 0], mL: 1, sL: 4, R: [4, 0, 0.78, 54, 50], dR: 'garra', sR: 6, pE: [0.2, 0.32, 8, 0, 24], pD: [0.22, -0.28, 36, 12, 22] }],
      [0.74, { q: [0.02, 0.98, -0.02], qr: [-10, 8, 2], t: [-20, 6, -8], c: [10, 0, 0], L: [22, 86, 0.97, 40, 0], mL: 1, sL: 30, R: [26, 10, 0.86, 56, 40], dR: 'garra', sR: 6, pE: [0.19, 0.28, 8, 26, 2], pD: [0.21, -0.24, 34, 38, 2] }],
      [1, { q: [0.02, 0.33, 0.16], qr: [30, -8, -2], t: [48, -12, -4], c: [-16, 4, 0], L: [2, -76, 0.985, 36, 10], mL: 1, sL: 10, R: [104, 16, 0.92, 64, 10], dR: 'garra', sR: 4, pE: [0.22, 0.42, 14, 0, 30], pD: [0.2, -0.36, 24, 60, 6] }, 1],
      [2, { q: [0.02, 0.32, 0.16], qr: [31, -8, -2], t: [49, -12, -4], c: [-8, 4, 0], L: [2, -77, 0.985, 36, 10], mL: 1, sL: 8, R: [108, 22, 0.93, 64, 10], dR: 'garra', sR: 4, pE: [0.22, 0.42, 14, 0, 30], pD: [0.2, -0.36, 24, 60, 6] }],
      [2.52, { q: [0.01, 0.68, 0.06], qr: [16, -12, 0], t: [26, 0, 0], c: [-6, 0, 0], L: [18, -46, 0.8, 50, 30], dL: 'garra', R: [52, -20, 0.72, 56, 30], dR: 'fecho', pE: [0.2, 0.34, 12, 0, 20], pD: [0.21, -0.3, 34, 26, 14] }], [3, {}]),

    // ---------- Prensa Tectônica ----------
    agarrar: fases({ membro: 'Left', alvo: 'peito' },
      [0, { q: [0, 0.8, -0.04], qr: [8, 2, 0], t: [14, 10, 0], L: [34, -4, 0.62, 56, 44], dL: 'aberta', R: [30, -20, 0.6, 54, 36], dR: 'garra' }],
      [0.6, { q: [0, 0.76, 0.04], qr: [10, -10, 0], t: [16, 8, 0], L: [22, 14, 0.84, 58, 60], dL: 'aberta', sL: 12, R: [34, -10, 0.68, 56, 44], dR: 'garra', pE: [0.18, 0.4, 6, 0, 16, 0.02], pD: [0.2, -0.3, 36, 20, 12] }],
      [1, { q: [0, 0.76, 0.14], qr: [9, -30, 0], t: [14, -14, -2], c: [-2, 6, 0], L: [-8, 16, 0.985, 56, 80], dL: 'aberta', sL: 18, R: [40, -20, 0.7, 56, 40], dR: 'garra', pE: [0.18, 0.46, 0, 0, 18], pD: [0.2, -0.34, 42, 36, 8] }, 1],
      [2, { q: [0, 0.76, 0.15], qr: [9, -32, 0], t: [14, -16, -2], c: [-2, 8, 0], L: [-12, 14, 0.95, 56, 80], dL: 'prende', sL: 16, R: [42, -22, 0.7, 56, 40], dR: 'garra', pE: [0.18, 0.46, 0, 0, 18], pD: [0.2, -0.34, 42, 36, 8] }],
      [2.5, { q: [0, 0.81, 0.04], qr: [7, -18, 0], t: [14, 4, 0] }], [3, {}]),
    // a mão de ferro fecha no colarinho e o ergue do chão; ele sobe acima da cabeça, com a de carne no cinto; e desce de costas, com o joelho do Colosso atrás
    arremessar: cena(1.5, { solta: 0.98, membro: 'Ambos', acerto: [0.98, 1.08] },
      [0, { q: [0, 0.78, 0.08], qr: [8, -22, 0], t: [14, -8, 0], L: [-4, 16, 0.86, 58, 80], dL: 'prende', sL: 14, R: [34, -16, 0.66, 56, 40], dR: 'garra', pE: [0.18, 0.4, 2, 0, 16], pD: [0.2, -0.32, 40, 30, 10] }],
      [0.2, { q: [0, 0.8, -0.02], qr: [-2, -12, 0], t: [-4, -6, 0], c: [-2, 0, 0], L: [-2, 34, 0.9, 60, 70], dL: 'prende', sL: 18, R: [26, -30, 0.7, 56, 40], dR: 'garra', pE: [0.19, 0.3, 6, 0, 14], pD: [0.21, -0.3, 38, 12, 14] }],
      [0.42, { q: [0, 0.8, -0.04], qr: [-4, -10, 0], t: [-8, -4, 0], c: [4, 4, 0], L: [-2, 38, 0.92, 60, 70], dL: 'prende', sL: 20, R: [6, -6, 0.78, 60, 60], dR: 'aberta', sR: 8, pE: [0.19, 0.3, 6, 0, 14], pD: [0.21, -0.3, 38, 12, 14] }],
      [0.7, { q: [0, 0.9, -0.06], qr: [-10, -4, 0], t: [-18, 0, 0], c: [12, 0, 0], L: [8, 74, 0.95, 56, 40], dL: 'prende', sL: 26, R: [8, 74, 0.95, 56, 40], dR: 'prende', sR: 26, pE: [0.19, 0.28, 8, 12, 6], pD: [0.21, -0.28, 36, 24, 6] }],
      [0.82, { q: [0, 0.92, -0.05], qr: [-12, -4, 0], t: [-20, 0, 0], c: [14, 0, 0], L: [6, 78, 0.95, 56, 40], dL: 'prende', sL: 26, R: [6, 78, 0.95, 56, 40], dR: 'prende', sR: 26, pE: [0.19, 0.28, 8, 16, 4], pD: [0.21, -0.28, 36, 30, 4] }],
      [0.98, { q: [0, 0.48, 0.18], qr: [28, 0, 0], t: [40, 0, 0], c: [-18, 0, 0], L: [6, -44, 0.96, 50, 40], dL: 'palma', sL: 6, R: [6, -44, 0.96, 50, 40], dR: 'palma', sR: 6, pE: [0.2, 0.44, 10, 0, 30], pD: [0.2, -0.34, 24, 58, 8] }, 1],
      [1.2, { q: [0, 0.5, 0.16], qr: [26, 0, 0], t: [36, 0, 0], c: [-10, 0, 0], L: [16, -46, 0.94, 50, 40], dL: 'garra', R: [16, -46, 0.94, 50, 40], dR: 'garra', pE: [0.2, 0.44, 10, 0, 28], pD: [0.2, -0.34, 24, 56, 8] }], [1.5, {}]),

    // ---------- defesa ----------
    defesa: cena(Infinity, { anda: true, rapido: 40 }, [0, { q: [0, 0.78, -0.05], qr: [9, 10, 0], t: [19, 10, 0], c: [8, -14, 0], ...MURO }]),
    tapa: cena(0.42, { leve: true, anda: true, rapido: 55 }, [0, { ...MURO, q: [0, 0.79, -0.03], qr: [8, 8, 0], t: [16, 8, 0] }], [0.07, { ...MURO, q: [0, 0.79, 0.05], qr: [7, -16, 0], t: [12, -14, 0], c: [2, 8, 0], L: [26, 18, 0.74, 76, 100], sL: 18 }, 1], [0.22, { ...MURO, q: [0, 0.81, 0], qr: [7, -14, 0], t: [13, -2, 0], L: [20, 0, 0.7, 60, 60], dL: 'garra' }], [0.42, {}]),
    // passo de ringue: baixa o ombro de ferro e atravessa; o chão marca
    esquiva: cena(0.44, { solto: true, rapido: 28 },
      [0, { q: [0, 0.66, 0.08], qr: [20, 12, 0], t: [26, 12, 0], c: [-14, -10, 0], L: [-22, -10, 0.5, 66, 70], mL: 1, sL: 20, R: [60, -36, 0.78, 60, 26], dR: 'fecho', pE: [0.18, 0.36, 6, 0, 24], pD: [0.2, -0.36, 26, 44, 12] }],
      [0.3, { q: [0, 0.7, 0.06], qr: [16, 4, 0], t: [24, 10, 0], c: [-10, -4, 0], L: [-10, -10, 0.54, 62, 64], mL: 1, sL: 14, R: [48, -32, 0.72, 58, 30], dR: 'fecho', pE: [0.18, 0.32, 8, 0, 22], pD: [0.2, -0.32, 30, 26, 14] }], [0.44, { ...GUARDA, q: [0, 0.79, 0] }]),
    esquivaTras: cena(0.44, { solto: true, rapido: 28 },
      [0, { q: [0, 0.68, -0.1], qr: [2, -14, 0], t: [18, 8, 0], c: [2, 0, 0], ...MURO, pE: [0.18, 0.4, 0, -8, 12], pD: [0.2, -0.22, 36, 0, 26] }],
      [0.3, { q: [0, 0.72, -0.08], qr: [6, -16, 0], t: [18, 8, 0], L: [2, -4, 0.62, 54, 56], dL: 'garra', sL: 8, R: [20, -20, 0.56, 54, 40], dR: 'fecho', pE: [0.19, 0.34, 6, 0, 16], pD: [0.21, -0.24, 38, 0, 20] }], [0.44, { ...GUARDA, q: [0, 0.8, -0.03] }]),

    // ---------- entrar na forma e sair dela ----------
    // encolhido, os dois punhos no peito; o corpo estoura para fora e os pés racham o piso
    surge: cena(0.6, { leve: true, anda: true, rapido: 60 },
      [0, { q: [0, 0.66, 0], qr: [18, 0, 0], t: [34, 0, 0], c: [-16, 0, 0], ...juntas(-26, -18, 0.46, 56, 50), sL: 18, sR: 18, ...PES }],
      [0.13, { q: [0, 0.82, 0.02], qr: [-4, -6, 0], t: [-16, 0, 0], c: [14, 0, 0], L: [74, -30, 0.93, 66, 10], R: [78, -28, 0.93, 68, 10], mL: 1, mR: 1, sL: 16, sR: 16, pE: [0.24, 0.22, 20, 0, 16], pD: [0.25, -0.2, 34, 0, 16] }, 1],
      [0.36, { q: [0, 0.8, 0], qr: [0, -10, 0], t: [-8, 4, 0], c: [6, 0, 0], L: [62, -34, 0.9, 64, 16], R: [68, -32, 0.9, 66, 14], mL: 1, mR: 1, sL: 10, sR: 10, pE: [0.22, 0.24, 18, 0, 16], pD: [0.23, -0.22, 36, 0, 16] }], [0.6, {}]),
    // a palma de carne no motor do ombro: ele desliga
    desliga: cena(0.32, { rapido: 50 },
      [0, { q: [0, 0.82, -0.03], qr: [6, -10, 0], t: [14, 0, 0], c: [-6, 0, 0], olho: 0.5, L: [26, -46, 0.78, 56, 30], dL: 'solta', R: [-34, 8, 0.52, 60, 40], dR: 'aberta', sR: 8 }],
      [0.12, { q: [0, 0.8, -0.03], qr: [8, -12, 0], t: [20, 0, 0], c: [-12, 6, 0], olho: 0.3, L: [28, -52, 0.8, 56, 30], dL: 'solta', R: [-40, 12, 0.5, 62, 40], dR: 'aberta', sR: 10 }, 1], [0.32, { q: [0, 0.84, -0.02], t: [10, 0, 0], c: [-2, 0, 0], L: [18, -30, 0.7, 50, 40], dL: 'garra', R: [0, -10, 0.56, 54, 40], dR: 'fecho' }]),
  },
};
