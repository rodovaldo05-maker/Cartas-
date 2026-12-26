// TROVÃO NEGRO — pugilista de manoplas pesadas. Base baixa, a ombreira de caveira sempre à frente como escudo e os dois punhos fechados junto ao queixo.
// Boxe peek-a-boo: agachado, queixo no peito, os punhos colados no rosto. A cabeça sai da linha antes de cada soco e cada soco puxa o próximo do outro lado.
import { fases, cena, tombo, bracosDeCorrida, veste, VOADORA, MERGULHO } from './comum.js';
import { I } from '../motor.js';
import * as K from './tecnicas.js';
import { vive, boxe } from './vivos.js';

const PLANTADO = { pE: [0.14, 0.1, 14, 0, 12], pD: [0.15, -0.1, 24, 0, 12] };
/** As duas mãos fazendo a mesma coisa, uma de cada lado. */
const juntas = (az, el, r, c = 40, g = 40) => ({ L: [az, el, r, c, g], R: [az, el, r, c, g] });
/** Guarda dos dois punhos, para o braço que não está batendo. */
const FECHA = { L: [-6, 4, 0.52, 22, 36], R: [-14, 10, 0.47, 18, 36] };
/** O boxe dele, vestido nas técnicas: base quase de frente, joelhos dobrados e os punhos que saem do rosto e voltam para ele. */
const BX = { h: 0.77, z: 0.36, x: 0.12, i: 8, t: 17, E: { L: [-8, 18, 0.49, 8, 18], sL: 8 }, D: { R: [-10, 20, 0.43, 6, 18], sR: 8 }, aE: [-4, 16, 0.44, 10, 20], aD: [-8, 18, 0.41, 10, 20] };
// encontrão com a caveira: o ombro esquerdo na frente, o braço dobrado contra o peito
const OMBRO = { L: [-46, -30, 0.44, 90, 50], R: [30, -44, 0.62, 60, 40] };

import { REMATES } from './remates.js';
import { CHEGA } from './chegadas.js';
export default {
  remate: REMATES.trovao, chegada: CHEGA.trovao,
  massa: 1.4, sobra: 1.25, passoT: 0.19,
  guarda: { q: [0, 0.79, 0], qr: [8, -28, 0], t: [17, 9, 0], c: [6, 0, 0], L: [-6, 18, 0.52, 6, 18], R: [-10, 20, 0.43, 4, 18], sL: 8, sR: 8, pE: [0.12, 0.32, -2, 0, 12], pD: [0.14, -0.3, 34, 20, 12] },
  parado: { q: [0, 0.95, 0], qr: [2, -8, 0], t: [4, 4, 0], c: [0, 0, 0], L: [26, -70, 0.9, 46, 20], R: [26, -70, 0.9, 46, 20], pE: [0.1, 0.05, 14, 0, 8], pD: [0.11, -0.06, 24, 0, 8] },
  // o tronco balança em meia-lua por baixo da guarda, como quem procura a hora de entrar
  respira: vive((c, t, k) => { const f = t * 0.9 * Math.PI, l = Math.sin(f), o = Math.abs(l); c[I.qx] += 0.026 * l * k; c[I.qy] -= 0.02 * (1 - o) * k; c[I.tt] -= 3.4 * l * k; c[I.tg] += 3 * l * k; c[I.hg] -= 2.4 * l * k; c[I.Lel] += 2.6 * o * k; c[I.Rel] += 2.2 * o * k; c[I.Ls] += 2.4 * o * k; c[I.Rs] += 2.4 * o * k; }, boxe),
  // passo de quem empurra o rival para trás; correndo, o ombro da caveira vai na frente
  passada: { curta: 1.34, longa: 2.92, apoio: 0.34, alto: 0.32, quica: 0.07, voo: 0.045, rebola: 0.022, gira: 9, tronco: 21, agacha: 0.88, base: 0.05,
    bracos: bracosDeCorrida({ anda: [{ a: -17, f: 24, o: 17, i: 10, g: 16, m: 0.95 }, { a: 22, f: 36, o: 14, i: 24, g: 20, m: 0.95 }], corre: [{ a: -50, f: 76, o: 22, i: 10, g: 16 }, { a: 34, f: 94, o: 16, i: 30, g: 24, s: 8 }], guarda: 2.2 }) },
  desce: { ...juntas(66, 24, 0.8, 60, 30) },
  acoes: {
    // Combo 1 — direto carregado: a cabeça sai da linha, o calcanhar de trás gira, o quadril empurra e o punho chega por último
    direto: K.direto(BX, { 0: { q: [-0.05, 0.75, -0.05], t: [22, -4, -8], c: [2, 4, -4] }, 1: { q: [0, 0.75, 0.05], t: [20, -8, -4] } }),
    // Combo 2 — cruzado da manopla esquerda: o peso cai na perna da frente e o quadril desenrola, cotovelo na altura do ombro
    cruzadoE: K.gancho(BX, { op: { faisca: true, perto: 0.18 }, 0: { q: [0.08, 0.72, 0.03], t: [24, 22, 8] }, 1: { q: [0.08, 0.71, 0.08], t: [20, 20, 6] } }),
    // Combo 3 — uppercut elétrico: some por baixo da guarda do rival e sobe com o corpo inteiro
    uper: K.uper(BX, { op: { faisca: true, perto: 0.14 }, 0: { q: [-0.05, 0.68, -0.02] }, 1: { q: [-0.08, 0.55, 0], qr: [18, -50, -8], t: [30, -14, -14] } }),
    // Joelhada Trovoante — a canela da frente chuta baixo, planta e o joelho de trás entra no mesmo impulso
    joelhada: fases({ membro: 'Joelho', lado: 'Right', alvo: 'barriga', forte: false, faisca: true, reto: true, arco: { incl: 1.5, de: -1.5, ate: 0.4, raio: 1.3, alto: 1 }, antes: [[0.48, { membro: 'Pe', lado: 'Left', alvo: 'perna', dano: 0.3 }]] },
      [0, { q: [-0.04, 0.85, 0], qr: [6, -30, 2], t: [12, 4, 0], pE: { ar: [-4, -52, 0.62], ponta: 20, j: 10 }, pD: [0.06, -0.18, 38, 4, 12], ...FECHA }],
      [0.48, { q: [-0.05, 0.84, 0.05], qr: [-2, -12, 6], t: [12, -4, -2], pE: { ar: [-10, -36, 0.98], ponta: 4, j: 6 }, pD: [0.04, -0.14, 36, 8, 12], ...FECHA }],
      [0.74, { q: [0.02, 0.79, 0.12], qr: [14, -14, 0], t: [20, 0, 0], pE: [0.05, 0.3, 4, 0, 14], pD: { ar: [150, -56, 0.8], ponta: 40, j: 8 }, L: [-6, 18, 0.8, 40, 50], R: [-6, 18, 0.78, 40, 50] }],
      [1, { q: [0.04, 0.98, 0.24], qr: [-14, 14, -4], t: [20, -8, 2], c: [-4, 0, 0], ...juntas(-10, -14, 0.58, 50, 50), pE: [0.03, 0.32, 6, 36, 4], pD: { ar: [0, 14, 0.48], ponta: 44, j: 4 } }],
      [2, { q: [0.04, 0.99, 0.26], qr: [-15, 16, -4], t: [23, -8, 2], c: [-6, 0, 0], ...juntas(-12, -22, 0.56, 50, 50), pE: [0.03, 0.32, 6, 38, 4], pD: { ar: [0, 18, 0.46], ponta: 44, j: 4 } }],
      [2.45, { q: [0.02, 0.86, 0.1], qr: [6, -12, 0], t: [16, 6, 0], ...FECHA, pE: [0.06, 0.28, 0, 0, 10], pD: { ar: [150, -66, 0.8], ponta: 30, j: 8 } }], [3, {}]),
    // Martelo da Tempestade — os dois punhos sobem juntos, seguram o raio lá em cima e descem no chão
    martelo: fases({ membro: 'Ambos', alvo: 'cabeca', forte: true, chao: 1.5, faisca: true, arco: { incl: 1.5, de: 2.2, ate: -0.8, raio: 1.9, alto: 1.4 } },
      [0, { q: [0, 0.8, -0.04], qr: [10, -14, 0], t: [16, 4, 0], ...juntas(-10, 10, 0.6, 50, 40) }],
      [0.6, { q: [0, 0.95, -0.08], qr: [-10, -8, 0], t: [-18, 0, 0], c: [2, 0, 0], ...juntas(-96, 62, 0.86, 130, 20), sL: 14, sR: 14, pE: [0.12, 0.2, 10, 24, 10], pD: [0.14, -0.2, 28, 34, 10] }],
      [1, { q: [0.02, 0.62, 0.18], qr: [28, 0, 0], t: [36, 2, 0], c: [-18, 0, 0], ...juntas(-30, -34, 0.97, 44, 50), sL: 6, sR: 6, pE: [0.14, 0.42, 6, 0, 24], pD: [0.13, -0.3, 18, 52, 10] }],
      [2, { q: [0.02, 0.54, 0.18], qr: [32, 0, 0], t: [44, 2, 0], c: [-24, 0, 0], ...juntas(-30, -56, 0.97, 44, 50), pE: [0.14, 0.42, 6, 0, 28], pD: [0.13, -0.3, 16, 56, 10] }],
      [2.45, { q: [0.01, 0.68, 0.1], qr: [22, -12, 0], t: [30, 4, 0], c: [-10, 0, 0], ...juntas(-20, -44, 0.8, 50, 46), pE: [0.12, 0.34, 2, 0, 20], pD: [0.13, -0.27, 28, 26, 14] }], [3, {}]),
    // Punho Reverso — dá as costas por um instante e as folhas da manopla direita voltam na altura do queixo
    reverso: fases({ membro: 'Right', alvo: 'cabeca', mira: false, forte: true, giro: -360, faisca: true, arco: { incl: 0.06, de: 2.4, ate: -1.2, raio: 1.75, alto: 1.65 } },
      [0, { q: [0, 0.8, 0], qr: [10, 6, 0], t: [16, 14, 0], R: [-34, 10, 0.46, 60, 60], L: FECHA.L }],
      [0.6, { q: [0, 0.8, 0.02], qr: [12, 24, 0], t: [16, 24, 0], olho: 0.4, R: [-52, 2, 0.5, 80, 80], L: [-10, 6, 0.5, 40, 40], pE: [0.05, 0.12, 0, 20, 12], pD: [0.08, -0.12, 30, 20, 12] }],
      [1, { q: [0.03, 0.84, 0.12], qr: [6, 26, -2], t: [8, 4, -4], c: [2, 0, 4], R: [22, 8, 0.975, 84, 86], L: [40, -26, 0.7, 60, 50], sR: 10, pE: [0.08, 0.34, 4, 0, 12], pD: [0.1, -0.22, 16, 34, 6] }],
      [2, { q: [0.04, 0.83, 0.13], qr: [7, 6, -2], t: [10, -14, -4], c: [2, 8, 4], R: [70, 4, 0.95, 84, 86], L: [50, -30, 0.7, 60, 50], sR: 8, pE: [0.08, 0.34, 4, 0, 14], pD: [0.1, -0.22, 26, 24, 8] }],
      [2.45, { q: [0.02, 0.83, 0.05], qr: [9, -16, 0], t: [14, 0, 0], R: [34, -20, 0.7, 60, 50], L: FECHA.L, pE: [0.08, 0.3, 0, 0, 12], pD: [0.11, -0.25, 34, 14, 12] }], [3, {}]),
    // Tempestade de Punhos — o rolamento de Dempsey: o corpo balança em oito, um gancho sai de cada ponta, e o direto manda para a parede
    rajada: fases({ membro: 'Right', alvo: 'cabeca', forte: true, reto: true, faisca: true, perto: 0.12, antes: [[0.24, { membro: 'Left', alvo: 'cabeca', dano: 0.16 }], [0.44, { membro: 'Right', alvo: 'cabeca', dano: 0.16 }], [0.64, { membro: 'Left', alvo: 'barriga', dano: 0.18 }]] },
      [0, { ...BX.E, ...BX.D, q: [0.04, 0.72, 0.02], qr: [12, -14, 3], t: [24, 14, 8] }],
      [0.13, { ...BX.D, q: [0.12, 0.62, 0.08], qr: [14, 0, 7], t: [30, 22, 16], c: [-10, -6, -8], L: [46, -16, 0.56, 76, 50], pE: [0.13, 0.34, 6, 0, 22], pD: [0.14, -0.26, 30, 24, 14] }],
      [0.24, { ...K.batida(K.gancho(BX)), q: [0.02, 0.76, 0.17], t: [18, -26, -8] }],
      [0.34, { ...BX.E, q: [-0.12, 0.6, 0.12], qr: [14, -40, -7], t: [30, -24, -16], c: [-10, 8, 8], R: [46, -14, 0.54, 74, 40], pE: [0.13, 0.36, -10, 20, 14], pD: [0.14, -0.26, 40, 0, 22] }],
      [0.44, { ...BX.E, q: [-0.01, 0.76, 0.18], qr: [10, 22, 2], t: [18, 28, 8], c: [0, -10, 2], R: [-6, 7, 0.74, 92, 88], sR: 16, pE: [0.12, 0.4, 0, 0, 14], pD: [0.12, -0.26, 0, 48, -2] }],
      [0.54, { ...BX.D, q: [0.12, 0.6, 0.14], qr: [16, 6, 7], t: [32, 24, 16], c: [-10, -6, -8], L: [48, -30, 0.58, 66, 40], pE: [0.13, 0.38, 6, 0, 24], pD: [0.14, -0.26, 28, 26, 14] }],
      [0.64, { ...K.batida(K.gancho(BX)), q: [0.02, 0.7, 0.2], t: [24, -26, -6], L: [-6, -12, 0.74, 70, 80] }],
      [0.84, { ...BX.E, q: [-0.08, 0.7, 0.04], qr: [12, -56, -5], t: [22, -14, -10], c: [0, 10, 4], R: [10, 10, 0.42, 44, 30], pE: [0.12, 0.34, 0, 0, 16], pD: [0.15, -0.3, 48, 0, 20] }],
      [1, { ...K.batida(K.direto(BX)), q: [0.05, 0.74, 0.26], pE: [0.12, 0.52, 2, 0, 20], pD: [0.12, -0.34, 0, 58, -4], sR: 22 }],
      [2, { ...K.batida(K.direto(BX)), q: [0.06, 0.73, 0.28], qr: [13, 32, 3], t: [20, 32, 5], R: [-28, 5, 0.97, 50, 90], pE: [0.12, 0.52, 2, 0, 20], pD: [0.12, -0.34, -2, 60, -4], sR: 20 }],
      [2.45, { q: [0.02, 0.78, 0.1], qr: [9, -4, 0], t: [18, 16, 0], R: [-16, 14, 0.56, 24, 50], pE: [0.12, 0.38, 0, 0, 13], pD: [0.14, -0.28, 24, 30, 8] }], [3, {}]),
    // Sobremão — a cabeça sai por fora da linha e o punho passa por cima da guarda e desce
    sobremao: K.sobremao(BX, { op: { faisca: true } }),
    // Encontrão da Caveira — entra com a ombreira na frente e o corpo todo atrás dela
    caveira: fases({ membro: 'Left', alvo: 'peito', mira: false, forte: true, corre: true, reto: true, caveira: true },
      [0, { q: [0, 0.79, 0], qr: [18, -20, 0], t: [22, -8, 0], c: [-12, 0, 0], ...OMBRO }],
      [0.6, { q: [0, 0.73, 0], qr: [22, -34, 0], t: [26, -20, 0], c: [-16, 20, 0], ...OMBRO, sL: 14, pE: [0.1, 0.22, 10, 0, 16], pD: [0.12, -0.3, 46, 26, 16] }],
      [1, { q: [-0.03, 0.75, 0.3], qr: [18, -50, 8], t: [14, -28, 8], c: [-8, 32, 0], L: [-48, -26, 0.44, 90, 50], R: [70, -46, 0.8, 60, 40], sL: 24, pE: [0.12, 0.46, 12, 0, 22], pD: [0.11, -0.38, 40, 50, 6] }],
      [2, { q: [-0.03, 0.76, 0.33], qr: [16, -54, 8], t: [12, -30, 8], c: [-6, 34, 0], L: [-48, -22, 0.46, 90, 50], R: [76, -46, 0.82, 60, 40], sL: 24, pE: [0.12, 0.48, 12, 0, 22], pD: [0.11, -0.38, 38, 54, 4] }],
      [2.45, { q: [-0.01, 0.8, 0.14], qr: [12, -42, 0], t: [16, -6, 0], c: [0, 10, 0], L: [-16, 0, 0.54, 50, 44], R: [10, -20, 0.6, 50, 40], pE: [0.1, 0.36, 2, 0, 14], pD: [0.12, -0.3, 40, 20, 12] }], [3, {}]),
    // Punho Cadente — corre, decola do pé de trás e o direto chega antes do corpo
    cadente: fases({ membro: 'Right', alvo: 'cabeca', forte: true, corre: true, solto: true, faisca: true, reto: true },
      [0, { q: [0, 0.8, 0.04], qr: [18, -26, 0], t: [18, 0, 0], L: [-8, 6, 0.62, 30, 40], R: [16, -14, 0.5, 50, 30] }],
      [0.62, { q: [-0.02, 0.98, 0.04], qr: [4, -46, -4], t: [2, -16, -4], c: [0, 6, 0], L: [-14, 14, 0.9, 40, 70], R: [50, 14, 0.6, 80, 40], sR: 10, pE: { ar: [4, -34, 0.6], ponta: 20, j: 8 }, pD: { ar: [170, -56, 0.9], ponta: 46 } }],
      [1, { q: [0.04, 1.08, 0.28], qr: [18, 24, 2], t: [12, 28, 2], c: [-10, 0, 4], L: [40, -30, 0.62, 60, 40], R: [-18, 2, 0.985, 50, 90], sR: 16, pE: { ar: [10, -58, 0.7], ponta: 34, j: 8 }, pD: { ar: [172, -30, 0.92], ponta: 50, j: 6 } }],
      [2, { q: [0.04, 0.96, 0.3], qr: [22, 28, 2], t: [16, 30, 2], c: [-12, 0, 4], L: [46, -34, 0.62, 60, 40], R: [-24, -4, 0.97, 50, 90], sR: 14, pE: { ar: [6, -66, 0.9], ponta: 14, j: 6 }, pD: { ar: [172, -40, 0.9], ponta: 50, j: 6 } }],
      [2.45, { q: [0.02, 0.72, 0.12], qr: [18, 0, 0], t: [24, 14, 0], R: [-18, 0, 0.6, 34, 50], pE: [0.1, 0.38, 2, 0, 20], pD: [0.11, -0.28, 28, 36, 12] }], [3, {}]),
    // Troco — sai da esquiva por baixo e crava a esquerda no fígado
    figado: K.gancho(BX, { op: { forte: true, faisca: true, alvo: 'barriga', perto: 0.18, arco: { incl: -0.25, de: 1.5, ate: -0.8, raio: 1.5, alto: 1.15 } }, 0: { q: [0.1, 0.6, 0.02], qr: [16, 2, 5], t: [30, 22, 12], L: [30, -34, 0.5, 40, 20] },
      1: { q: [0.09, 0.58, 0.08], qr: [16, -8, 4], t: [28, 18, 10], L: [46, -34, 0.6, 60, 40] }, 2: { q: [0.02, 0.7, 0.2], t: [22, -24, -4], L: [-6, -12, 0.76, 58, 78] }, 3: { q: [0, 0.73, 0.2], L: [-34, 0, 0.66, 62, 80] } }),
    // no ar: joelho no peito
    voadora: veste(VOADORA, { membro: 'Joelho' }, { ...FECHA, pD: { ar: [160, -56, 0.72], ponta: 40, j: 8 } }, { L: [-6, 24, 0.8, 40, 50], R: [-6, 20, 0.76, 40, 50], qr: [4, 0, 0], t: [8, 0, 0], pE: { ar: [6, -60, 0.6], ponta: 40 }, pD: { ar: [150, -60, 0.76], ponta: 40, j: 6 } },
      { q: [0, 1, 0.1], qr: [-16, 14, -4], t: [18, -6, 2], c: [-4, 0, 0], ...juntas(-12, -10, 0.58, 50, 50), pE: { ar: [170, -70, 0.94], ponta: 50 }, pD: { ar: [0, 14, 0.48], ponta: 44, j: 4 } }, { q: [0, 1, 0.12], qr: [-16, 16, -4], t: [22, -8, 2], c: [-6, 0, 0], ...juntas(-14, -20, 0.56, 50, 50), pE: { ar: [172, -66, 0.94], ponta: 50 }, pD: { ar: [0, 18, 0.46], ponta: 44, j: 4 } }),
    // Queda do Raio — os dois punhos juntos, como o próprio raio
    queda_raio: veste(MERGULHO, { membro: 'Ambos', chao: 2, faisca: true, arco: { incl: 1.5, de: 2.2, ate: -0.8, raio: 1.95, alto: 1.4 } }, { ...juntas(-10, 20, 0.7, 60, 40) }, { q: [0, 1, 0], qr: [-10, 0, 0], t: [-18, 0, 0], c: [0, 0, 0], ...juntas(-98, 60, 0.86, 130, 20), sL: 14 }, { qr: [18, 0, 0], t: [6, 0, 0], ...juntas(-80, 66, 0.9, 120, 20), sL: 14 }, { q: [0.02, 0.52, 0.12], qr: [30, 0, 0], t: [44, 0, 0], ...juntas(-32, -54, 0.97, 44, 50) }, { q: [0.02, 0.48, 0.12], qr: [32, 0, 0], t: [48, 0, 0], ...juntas(-32, -60, 0.97, 44, 50) }, { ...juntas(-22, -50, 0.86, 50, 46) }),

    // segura pelo colarinho com a esquerda e castiga o fígado com três ganchos curtos, cada um com o raio passando pelo corpo; a palma estoura no peito e ele sai voando
    arremessar: cena(1.22, { solta: 0.86, maos: 'L' },
      [0, { q: [0, 0.8, 0.12], qr: [12, 0, 0], t: [18, 0, 0], ...juntas(-8, 4, 0.86, 54, 60), mL: 0.9, mR: 0.7, pE: [0.12, 0.34, 6, 0, 16], pD: [0.13, -0.26, 26, 20, 16] }],
      ...[0.3, 0.46, 0.62].flatMap((t, i) => [
        [t - 0.1, { q: [-0.03, 0.76, 0.02], qr: [8, -36, -2], t: [16, -14, 8], c: [8, 14, 0], L: [-8, 12, 0.66, 60, 60], R: [44, -40 + 4 * i, 0.46, 40, 20], mL: 1, mR: 1, sR: 4, pE: [0.12, 0.32, 2, 0, 18], pD: [0.14, -0.28, 42, 4, 20] }],
        [t, { q: [0.04, 0.78, 0.12], qr: [10, 14, 2], t: [18, 24, -8], c: [6, -14, 0], L: [-6, 14, 0.6, 60, 60], R: [-18, -26 + 6 * i, 0.72, 74, 70], mL: 1, mR: 1, sR: 18, pE: [0.12, 0.34, 0, 0, 18], pD: [0.13, -0.26, 6, 46, 2] }, 1]]),
      [0.77, { q: [-0.03, 0.78, -0.03], qr: [6, -36, 0], t: [10, -18, 0], c: [4, 10, 0], L: [-8, 12, 0.78, 50, 60], R: [22, -14, 0.44, 60, 40, 0, -50], mL: 1, dR: 'palma', sR: 8, pE: [0.12, 0.28, 4, 0, 16], pD: [0.14, -0.3, 42, 6, 18] }],
      [0.86, { q: [0.04, 0.78, 0.26], qr: [14, 22, 2], t: [16, 26, 2], c: [-4, 0, 0], L: [36, -20, 0.6, 60, 50], R: [-18, 2, 0.98, 50, 80, 0, -58], mL: 0.4, dR: 'palma', sR: 16, pE: [0.11, 0.46, 4, 0, 20], pD: [0.12, -0.3, 8, 52, 6] }, 1],
      [1, { q: [0.04, 0.78, 0.27], qr: [15, 26, 2], t: [17, 28, 2], c: [-4, 0, 0], L: [40, -24, 0.6, 60, 50], R: [-22, 4, 0.97, 50, 80, 0, -58], mL: 0.4, dR: 'palma', sR: 14, pE: [0.11, 0.46, 4, 0, 20], pD: [0.12, -0.3, 6, 54, 6] }], [1.22, {}]),

    // PUNHO DO TROVÃO NEGRO — junta a energia nas duas manoplas (0 a 1), atravessa a arena rente ao chão (1 a 1,4) e crava o punho; o pilar está em `passoTrovoada` (../lutador.js)
    habilidade: fases({ membro: 'Ambos', forte: true, mira: false, trovoada: true },
      [0, { q: [0, 0.8, -0.04], qr: [10, -20, 0], t: [18, 0, 0], ...juntas(-14, -6, 0.52, 50, 50) }],
      [0.34, { q: [0, 0.84, -0.04], qr: [0, -10, 0], t: [4, 0, 0], c: [10, 0, 0], ...juntas(-34, 2, 0.56, 70, 76), sL: 10, sR: 10, ...PLANTADO }],
      [0.62, { q: [0, 0.9, -0.06], qr: [-6, -8, 0], t: [-14, 0, 0], c: [-10, 0, 0], olho: 0.5, ...juntas(62, -4, 0.86, 80, 40), sL: 12, sR: 12, pE: [0.15, 0.14, 14, 0, 14], pD: [0.16, -0.14, 26, 0, 14] }],
      [0.92, { q: [-0.04, 0.68, -0.1], qr: [18, -52, 0], t: [22, -16, 0], c: [-14, 10, 0], L: [-14, 8, 0.7, 30, 50], R: [58, -20, 0.8, 70, 40], sR: 10, pE: [0.1, 0.28, 0, 0, 20], pD: [0.14, -0.36, 48, 22, 20] }],
      [1.02, { q: [-0.02, 0.66, 0.2], qr: [34, -44, 0], t: [16, -14, 0], c: [-26, 8, 0], L: [-10, 2, 0.8, 30, 60], R: [74, -22, 0.9, 70, 40], sR: 10, pE: [0.1, 0.42, 0, 0, 22], pD: { ar: [172, -34, 0.94], ponta: 46, j: 6 } }],
      [1.3, { q: [-0.02, 0.7, 0.22], qr: [32, -48, 0], t: [10, -18, 0], c: [-22, 10, 0], L: [-10, 6, 0.86, 30, 60], R: [64, 24, 0.9, 80, 30], sR: 14, pE: { ar: [4, -40, 0.7], ponta: 16, j: 8 }, pD: { ar: [172, -44, 0.96], ponta: 44, j: 6 } }],
      [1.42, { q: [0.04, 0.5, 0.2], qr: [32, 12, 0], t: [34, 24, 0], c: [-16, 0, 0], L: [94, -10, 0.88, 50, 40], R: [-14, -52, 0.985, 40, 50], sR: 10, pE: [0.15, 0.46, 4, 0, 24], pD: [0.08, -0.4, 12, 64, 4] }, 1],
      [2, { q: [0.04, 0.46, 0.2], qr: [33, 12, 0], t: [38, 24, 0], c: [-20, 0, 0], L: [100, -2, 0.88, 50, 40], R: [-14, -58, 0.985, 40, 50], pE: [0.15, 0.46, 4, 0, 26], pD: [0.08, -0.4, 12, 64, 4] }],
      [2.4, { q: [0.03, 0.5, 0.16], qr: [28, 4, 0], t: [32, 16, 0], c: [-10, 0, 0], L: [70, -26, 0.82, 50, 40], R: [-12, -54, 0.95, 40, 50], pE: [0.14, 0.42, 4, 0, 24], pD: [0.09, -0.38, 16, 58, 6] }], [3, {}]),

    // Barreira de Faísca — a caveira à frente, a manopla esquerda deitada na cintura e a direita de pé no queixo; a estática corre entre as duas
    defesa: cena(Infinity, { anda: true, rapido: 45 }, [0, { q: [-0.01, 0.765, -0.08], qr: [10, -46, 0], t: [20, -8, 4], c: [6, 24, 0], L: [-46, -16, 0.5, 58, 44], R: [-26, 18, 0.5, 12, 34], sL: 20, sR: 10, pE: [0.1, 0.25, 4, 0, 14], pD: [0.13, -0.26, 48, 6, 16] }]),
    // Passo Relâmpago — some por baixo, com o ombro na frente
    esquiva: cena(0.28, { solto: true, rapido: 60 },
      [0, { q: [0, 0.6, 0.12], qr: [36, -14, 0], t: [24, 0, 0], c: [-22, 0, 0], L: [-8, 6, 0.54, 30, 40], R: [60, -30, 0.7, 60, 40], pE: { ar: [4, -30, 0.72], ponta: 10, j: 6 }, pD: { ar: [172, -36, 0.96], ponta: 46, j: 6 } }],
      [0.17, { q: [0, 0.64, 0.08], qr: [30, -20, 0], t: [22, 2, 0], c: [-16, 0, 0], ...FECHA, pE: [0.08, 0.36, 0, 0, 18], pD: { ar: [172, -44, 0.94], ponta: 44, j: 6 } }], [0.28, { q: [0, 0.78, 0], qr: [14, -30, 0] }]),
    esquivaTras: cena(0.28, { solto: true, rapido: 60 },
      [0, { q: [0, 0.74, -0.12], qr: [-4, -26, 0], t: [22, 4, 0], c: [-4, 0, 0], ...FECHA, pE: { ar: [2, -60, 0.9], ponta: 24 }, pD: { ar: [172, -60, 0.8], ponta: 30 } }],
      [0.18, { q: [0, 0.7, -0.08], qr: [10, -32, 0], t: [20, 6, 0], ...FECHA, pE: [0.08, 0.36, -2, 6, 12], pD: [0.12, -0.32, 44, 20, 16] }], [0.28, { q: [0, 0.8, -0.03], qr: [8, -34, 0] }]),
    tombo: tombo({ dur: 1.34, rapido: 22, peso: 0.7, punho: 0.95, muda: { senta: { L: [6, -26, 0.64, 70, 60] } } },
      [0, { q: [0, 0.78, -0.11], qr: [-25, 0, 0], t: [-15, 6, 0], c: [-20, 0, 0], olho: 0, L: [40, 6, 0.8, 50, 20], R: [50, -4, 0.8, 50, 20], pE: { ar: [8, -54, 0.84], ponta: 8, j: 8 }, pD: { ar: [8, -66, 0.8], ponta: 8, j: 8 } }],
      [0.12, { q: [0, 0.45, -0.25], qr: [-60, 0, 0], t: [-5, 2, 0], c: [2, 0, 0], olho: 0, L: [66, -10, 0.86, 40, 30], R: [72, -16, 0.86, 40, 30], fL: 1, fR: 1, pE: { ar: [8, 2, 0.86], ponta: 14, j: 10 }, pD: { ar: [10, -14, 0.8], ponta: 14, j: 10 } }],
      [0.22, { q: [0, 0.02, -0.23], qr: [-85, 0, 0], t: [5, 0, 0], c: [17, 0, 0], olho: 0, L: [82, -20, 0.92, 24, 60], R: [84, -28, 0.92, 24, 60], fL: 1, fR: 1, pE: { ar: [10, 34, 0.82], ponta: 16, j: 12 }, pD: { ar: [10, 24, 0.78], ponta: 16, j: 12 } }, 1]),

    // de frente, plantado, punhos fechados ao lado do corpo: a pose da folha
    pose: cena(Infinity, { propria: true, laco: [0, 4] }, ...[0, 2, 4].map((t, i) => [t, { q: [0, i % 2 ? 0.948 : 0.954, 0], qr: [-1, 4, 0], t: [i % 2 ? 0 : -3, 0, 0], c: [i % 2 ? 5 : 3, 0, 0], olho: 0.4, ...juntas(33, i % 2 ? -66 : -65, 0.9, 62, 26), sL: i % 2 ? 1 : 5, sR: i % 2 ? 1 : 5, pE: [0.15, 0.03, 16, 0, 10], pD: [0.15, -0.02, 18, 0, 10] }])),
    // o punho sobe e o céu responde: o raio cai nele (o raio está em `passoEfeitos`)
    vitoria: cena(Infinity, { laco: [1.1, 3.1] },
      [0, { q: [0, 0.8, 0], qr: [12, -12, 0], t: [20, 0, 0], c: [8, 0, 0], olho: 0.2, ...juntas(-16, -26, 0.5, 60, 50), ...PLANTADO }],
      [0.36, { q: [0, 0.97, -0.02], qr: [-6, 6, 0], t: [-14, 6, 0], c: [-22, 0, 0], olho: 0, L: [36, -64, 0.8, 70, 40], R: [6, 82, 0.97, 30, 0], sR: 18, ...PLANTADO }, 1],
      [1.1, { q: [0, 0.96, -0.02], qr: [-5, 6, 0], t: [-11, 6, 0], c: [-14, 0, 0], olho: 0, L: [36, -64, 0.8, 70, 40], R: [6, 80, 0.95, 30, 0], sR: 16, ...PLANTADO }],
      [2.1, { q: [0, 0.955, -0.02], qr: [-4, 6, 0], t: [-9, 6, 0], c: [-10, 0, 0], olho: 0, L: [36, -66, 0.8, 70, 40], R: [6, 78, 0.94, 30, 0], sR: 14, ...PLANTADO }],
      [3.1, { q: [0, 0.96, -0.02], qr: [-5, 6, 0], t: [-11, 6, 0], c: [-14, 0, 0], olho: 0, L: [36, -64, 0.8, 70, 40], R: [6, 80, 0.95, 30, 0], sR: 16, ...PLANTADO }]),
    // provocação dele: bate as manoplas, abre os braços para a tempestade, choca os punhos no alto e, no fim, soca o chão com os dois. Tudo o que ele faz, os punhos gigantes repetem: ../provocacoes/tempestade.js
    gesto_propria: cena(4.1, { aura: true },
      [0.22, { q: [0, 0.92, 0], qr: [-3, 0, 0], t: [-8, 0, 0], c: [-4, 0, 0], olho: 0.3, ...juntas(56, 4, 0.86, 80, 70), sL: 8, sR: 8, ...PLANTADO }],
      [0.38, { q: [0, 0.88, 0.02], qr: [4, 0, 0], t: [10, 0, 0], c: [6, 0, 0], olho: 0.2, ...juntas(-34, 0, 0.6, 76, 84), ...PLANTADO }, 1],
      [0.62, { q: [0, 0.86, 0], qr: [6, 0, 0], t: [12, 0, 0], c: [14, 0, 0], olho: 0, ...juntas(-30, -6, 0.58, 76, 84), ...PLANTADO }],
      [1.05, { q: [0, 0.95, -0.03], qr: [-6, 0, 0], t: [-12, 0, 0], c: [-22, 0, 0], olho: 0, ...juntas(66, 34, 0.9, 60, 10), sL: 14, sR: 14, ...PLANTADO }],
      [1.36, { q: [0, 0.94, -0.03], qr: [-6, 0, 0], t: [-13, 0, 0], c: [-18, 0, 0], olho: 0, ...juntas(76, 40, 0.94, 60, 10), sL: 16, sR: 16, ...PLANTADO }],
      [1.56, { q: [0, 0.9, 0.02], qr: [2, 0, 0], t: [2, 0, 0], c: [-6, 0, 0], olho: 0.4, ...juntas(-22, 34, 0.72, 74, 74), sL: 10, sR: 10, pE: [0.19, 0.12, 18, 0, 14], pD: [0.19, -0.1, 26, 0, 14] }, 1],
      [1.85, { q: [0, 0.89, 0.02], qr: [2, 0, 0], t: [4, 0, 0], c: [2, 0, 0], olho: 0.8, ...juntas(-22, 30, 0.7, 74, 74), sL: 8, sR: 8, pE: [0.19, 0.12, 18, 0, 14], pD: [0.19, -0.1, 26, 0, 14] }, 1],
      [2.36, { q: [0, 0.97, -0.05], qr: [-9, 0, 0], t: [-18, 0, 0], c: [-6, 0, 0], olho: 0.8, ...juntas(10, 78, 0.9, 50, 20), sL: 16, sR: 16, pE: [0.17, 0.12, 14, 0, 8], pD: [0.17, -0.12, 24, 22, 10] }],
      [2.62, { q: [0, 0.5, 0.08], qr: [32, 0, 0], t: [40, 0, 0], c: [-26, 0, 0], olho: 1, ...juntas(24, -52, 0.95, 60, 40), pE: [0.22, 0.24, 20, 0, 24], pD: [0.2, -0.22, 24, 34, 22] }, 1],
      [3, { q: [0, 0.48, 0.08], qr: [33, 0, 0], t: [42, 0, 0], c: [-34, 0, 0], olho: 1, ...juntas(24, -54, 0.95, 60, 40), pE: [0.22, 0.24, 20, 0, 25], pD: [0.2, -0.22, 24, 34, 23] }, 1],
      [3.5, { q: [0, 0.88, 0], qr: [4, 0, 0], t: [6, 0, 0], c: [-6, 0, 0], olho: 1, ...juntas(52, -44, 0.86, 76, 40), sL: 10, sR: 10, pE: [0.19, 0.12, 18, 0, 16], pD: [0.19, -0.1, 26, 0, 16] }, 1],
      [3.8, { q: [0, 0.89, 0], qr: [3, 0, 0], t: [4, 0, 0], c: [-8, 0, 0], olho: 1, ...juntas(52, -42, 0.86, 76, 40), sL: 12, sR: 12, pE: [0.19, 0.12, 18, 0, 15], pD: [0.19, -0.1, 26, 0, 15] }], [4.1, {}]),
  },
};
