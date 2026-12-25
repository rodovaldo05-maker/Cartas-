// GUERREIRO DAS SOMBRAS, mãos livres — mago que luta de perto. Pé direito à frente, a mão da frente aberta conduzindo a sombra e a de trás carregando a próxima. Cabeça sempre um pouco erguida, como quem olha de cima.
// O corpo faz pouco e a sombra vai mais longe: os braços param no ar e é o véu que termina o golpe. As outras duas posturas estão em ./sombra-espada.js e ./sombra-machado.js.
import { fases, cena, bracosDeCorrida, veste, VOADORA, MERGULHO, COSTAS } from './comum.js';
import { I } from '../motor.js';
import { habilidade, esquivas, queda, vitoria, gesto, chama, juntas } from './sombra-comum.js';

const TAU = Math.PI * 2, FRENTE = { pD: [0.06, 0.42, 0, 0, 10], pE: [0.1, -0.3, 30, 36, 4] };
/** Braço que não está batendo: a mão da frente recolhida; a de trás junto ao peito, com a palma para cima. */
const REC = { R: [2, -8, 0.46, 34, 40], L: [-8, -16, 0.42, 34, 30] };

import { REMATES } from './remates.js';
import { SHOWS } from './shows.js';
export default {
  remate: REMATES.sombra, show: SHOWS.sombra,
  mao: 'R', canhoto: true, massa: 1, sobra: 0.75, mola: [4.2, 0.38], passoT: 0.13, passoAlto: 0.09,
  guarda: { q: [0, 0.86, -0.02], qr: [5, 32, 0], t: [5, -12, 0], c: [-6, 0, 0], R: [2, 2, 0.62, 18, 84, -34], L: [16, -34, 0.56, 50, 60, -14], mR: 0.25, mL: 0.4, sR: 4, pD: [0.05, 0.34, 2, 0, 8], pE: [0.11, -0.3, 40, 14, 10] },
  parado: { q: [0, 0.96, 0], qr: [0, 6, 0], t: [-2, 0, 0], c: [-4, 0, 0], L: [26, -72, 0.9, 46, 20], R: [26, -72, 0.9, 46, 20], mL: 0.45, mR: 0.45, pE: [0.1, 0.05, 14, 0, 6], pD: [0.11, -0.06, 24, 0, 6] },
  // as mãos rodam devagar uma em volta da outra, como se mexessem em água
  respira(c, t, k) { const f = t * 0.62 * TAU, s = Math.sin(f), o = Math.cos(f); c[I.Rel] += 5 * s * k; c[I.Raz] += 4 * o * k; c[I.Lel] -= 5 * s * k; c[I.Laz] -= 5 * o * k; c[I.Lg] += 8 * s * k; c[I.qy] += 0.008 * s * k; c[I.ti] -= 1.4 * s * k; c[I.Ls] += 1.6 * s * k; c[I.Rs] += 1.6 * s * k; },
  // desliza: quase não sobe nem desce; correndo, o tronco vai à frente e os braços ficam para trás, abertos, com a sombra escorrendo das mãos
  passada: { curta: 1.4, longa: 3.1, apoio: 0.31, alto: 0.3, quica: 0.03, voo: 0.03, rebola: 0.012, tronco: 30, agacha: 0.88, base: 0.02, joelho: 3, ronda: { base: 0.04, agacha: 0.86, joelho: 5 },
    bracos: bracosDeCorrida({ anda: [{ a: -18, f: 14, o: 14, i: 6, m: 0.4 }, { a: 18, f: 26, o: 12, i: 12, m: 0.4 }], corre: [{ a: -62, f: 16, o: 20, i: 2, g: 6, m: 0.15 }, { a: -40, f: 26, o: 18, i: 6, g: 8, m: 0.15 }], guarda: 1.4 }) },
  sobe: { ...juntas(40, -40, 0.8, 60, 20), mL: 0.1, mR: 0.1 }, desce: { ...juntas(70, 16, 0.84, 70, 10), mL: 0, mR: 0 },
  acoes: {
    // Jab com Soco de Sombra: a mão da frente estala e um punho escuro continua de onde ela parou
    jab: fases({ membro: 'Right', alvo: 'cabeca', reto: true, veu: 'punho' },
      [0, { q: [0, 0.85, -0.04], qr: [6, 20, 0], t: [8, -24, 0], ...REC, R: [12, 2, 0.46, 34, 40], mR: 1, mL: 0.2 }],
      [1, { q: [0.01, 0.84, 0.13], qr: [7, 46, -2], t: [7, 10, -2], c: [-4, 0, 0], ...REC, R: [-14, 7, 0.985, 34, 82], mR: 1, sR: 12, ...FRENTE }],
      [2, { q: [0.01, 0.84, 0.14], qr: [7, 48, -2], t: [7, 12, -2], c: [-4, 0, 0], ...REC, R: [-15, 6, 0.97, 34, 82], mR: 1, sR: 12, ...FRENTE }],
      [2.45, { q: [0, 0.85, 0.05], qr: [6, 38, 0], t: [6, -4, 0], R: [-6, 0, 0.66, 34, 40], mR: 0.7 }], [3, {}]),
    // Cruzado Esquerdo com Chicote de Sombra: o braço de trás varre aberto e a sombra estica dele como um chicote
    chicote: fases({ membro: 'Left', alvo: 'cabeca', veu: 'chicote', arco: { incl: 0.16, de: 1.7, ate: -1.2, raio: 2.5, alto: 1.5 } },
      [0, { q: [0.02, 0.83, -0.02], qr: [8, 44, 2], t: [8, 14, 3], ...REC, L: [50, -8, 0.6, 70, 40], mL: 0.7 }],
      [0.58, { q: [0.04, 0.81, -0.04], qr: [9, 54, 3], t: [8, 22, 5], c: [-4, -8, 0], ...REC, L: [84, 6, 0.84, 84, 40], mL: 0.4, sL: 6, pD: [0.05, 0.36, 2, 0, 12], pE: [0.1, -0.28, 40, 10, 14] }],
      [1, { q: [0, 0.83, 0.16], qr: [6, 4, -2], t: [6, -14, -3], c: [-3, 4, -3], R: [20, -20, 0.5, 50, 40], L: [-2, 8, 0.96, 80, 80], mL: 1, sL: 14, pD: [0.05, 0.44, 2, 0, 10], pE: [0.09, -0.28, 6, 46, 0] }],
      [2, { q: [-0.02, 0.83, 0.17], qr: [6, -14, -2], t: [6, -30, -3], c: [-3, 8, -3], R: [36, -24, 0.56, 50, 40], L: [-48, 4, 0.86, 84, 80], mL: 0.8, sL: 12, pD: [0.05, 0.44, 4, 0, 10], pE: [0.09, -0.28, 0, 52, 0] }],
      [2.45, { q: [0, 0.85, 0.07], qr: [6, 12, 0], t: [6, -18, 0], L: [-26, -10, 0.6, 50, 20], mL: 0.4 }], [3, {}]),
    // Impacto das Sombras: junta as mãos na cintura e abre as duas palmas à queima-roupa
    impacto: fases({ membro: 'Ambos', alvo: 'peito', forte: true, reto: true, veu: 'estouro' },
      [0, { q: [0, 0.8, 0], qr: [10, 38, 0], t: [14, 16, 0], c: [-4, -8, 0], L: [-26, -34, 0.46, 60, 30], R: [-24, -28, 0.48, 60, 50], mL: 0.3, mR: 0.3 }],
      [0.6, { q: [0, 0.75, -0.04], qr: [13, 48, 0], t: [18, 28, 0], c: [-6, -14, 0], L: [-34, -38, 0.44, 62, 30], R: [-34, -32, 0.5, 62, 60], mL: 0.2, mR: 0.2, sL: 4, sR: 4, pD: [0.07, 0.32, 0, 0, 16], pE: [0.12, -0.28, 40, 6, 16] }],
      [1, { q: [0, 0.81, 0.24], qr: [9, 10, 0], t: [10, 2, 0], c: [-6, 0, 0], ...juntas(-10, 1, 0.95, 60, 70, -54), mL: 0, mR: 0, sL: 12, sR: 12, pD: [0.07, 0.52, 0, 0, 14], pE: [0.1, -0.32, 18, 50, 2] }],
      [2, { q: [0, 0.81, 0.25], qr: [9, 10, 0], t: [11, 2, 0], c: [-6, 0, 0], ...juntas(-8, 3, 0.94, 60, 70, -54), mL: 0, mR: 0, sL: 12, sR: 12, pD: [0.07, 0.52, 0, 0, 14], pE: [0.1, -0.32, 18, 52, 2] }],
      [2.45, { q: [0, 0.84, 0.1], qr: [6, 26, 0], t: [6, -4, 0], ...juntas(6, -14, 0.66, 50, 30), mL: 0.2, mR: 0.3, pD: [0.06, 0.42, 0, 0, 10], pE: [0.1, -0.3, 32, 26, 6] }], [3, {}]),
    // Rasteira de Sombra: afunda na perna da frente e a de trás ceifa rente ao chão, arrastando o véu
    rasteira: fases({ membro: 'Pe', lado: 'Left', alvo: 'perna', veu: 'maré', arco: { incl: 0.04, de: 1.8, ate: -1, raio: 1.95, alto: 0.3 } },
      [0, { q: [-0.02, 0.76, 0.02], qr: [12, 34, 0], t: [18, 6, 0], ...REC, R: [40, -30, 0.7, 50, 30] }],
      [0.58, { q: [-0.08, 0.58, 0.04], qr: [18, 48, 6], t: [24, 10, -4], c: [-10, -6, 0], R: [56, -44, 0.84, 50, 30], L: [20, -20, 0.62, 50, 40], mR: 0.1, pD: [0.04, 0.2, 20, 14, 22], pE: { ar: [110, -34, 0.88], ponta: 10, j: 6 } }],
      [1, { q: [-0.1, 0.52, 0.06], qr: [10, 14, 10], t: [22, -4, -8], c: [-10, 0, 0], R: [84, -36, 0.9, 50, 30], L: [44, -10, 0.74, 60, 40], mR: 0.1, pD: [0.04, 0.12, 40, 20, 24], pE: { ar: [6, -15, 0.98], ponta: 6, j: 4 } }],
      [2, { q: [-0.1, 0.54, 0.06], qr: [10, -12, 10], t: [20, -16, -8], c: [-10, 0, 0], R: [94, -34, 0.9, 50, 30], L: [60, -6, 0.78, 60, 40], mR: 0.1, pD: [0.04, 0.12, 50, 20, 24], pE: { ar: [-40, -15, 0.96], ponta: 6, j: 4 } }],
      [2.45, { q: [-0.05, 0.72, 0.04], qr: [10, 14, 4], t: [14, -8, -2], R: [40, -26, 0.74, 50, 30], pD: [0.05, 0.26, 10, 4, 14], pE: { ar: [150, -56, 0.8], ponta: 16, j: 8 } }], [3, {}]),
    // Meia-Lua do Véu: aproveita o embalo da ceifa, dá as costas e o calcanhar volta reto
    meiaLua: veste(COSTAS, { alvo: 'peito', veu: 'pé', arco: { incl: 1.1, de: -1.9, ate: 0.4, raio: 2, alto: 1.35 } }, ...Array.from({ length: 5 }, (_, i) => ({ L: [[20, -20, 0.6], [-10, -20, 0.5], [50, 0, 0.8], [54, -4, 0.8], [30, -20, 0.6]][i].concat(50, 30), R: [[20, -30, 0.6], [0, -30, 0.5], [80, -34, 0.86], [84, -36, 0.86], [30, -26, 0.6]][i].concat(50, 30), mL: 0.2, mR: 0.2 }))),
    // Garra que Sobe: mergulha por baixo e a mão de trás sobe aberta; quem agarra o rival é a sombra que sai do chão
    garra: fases({ membro: 'Left', alvo: 'cabeca', forte: true, veu: 'garra', arco: { incl: 1.35, de: -1.8, ate: 1.2, raio: 1.9, alto: 1.5 } },
      [0, { q: [0.02, 0.76, -0.02], qr: [12, 44, 3], t: [20, 6, 5], ...REC, L: [14, -40, 0.6, 40, 0], mL: 0.2 }],
      [0.6, { q: [0.06, 0.6, -0.02], qr: [18, 54, 6], t: [28, 14, 10], c: [-10, 0, 0], R: [-10, 8, 0.5, 34, 40], L: [22, -66, 0.84, 34, -50], mL: 0.05, pD: [0.08, 0.3, 0, 0, 20], pE: [0.12, -0.24, 40, 10, 20] }],
      [1.03, { q: [-0.02, 0.88, 0.15], qr: [0, 0, -2], t: [-4, -16, -6], c: [-6, 0, 0], R: [30, -30, 0.5, 40, 40], L: [-8, 24, 0.86, 20, -70], mL: 0, sL: 8, pD: [0.07, 0.4, 0, 6, 10], pE: [0.09, -0.24, 6, 50, 0] }],
      [2, { q: [-0.03, 1, 0.13], qr: [-10, -14, -4], t: [-15, -28, -10], c: [-6, 0, 0], R: [50, -44, 0.6, 50, 40], L: [-6, 72, 0.95, 16, -76], mL: 0.7, sL: 16, pD: [0.07, 0.4, 0, 36, 4], pE: [0.09, -0.22, 0, 62, -2] }],
      [2.5, { q: [0, 0.88, 0.05], qr: [2, 18, 0], t: [2, -14, 0], L: [-4, 6, 0.6, 30, -20], mL: 0.4 }], [3, {}]),
    // Lança do Véu: a mão da frente mira, a de trás puxa a sombra por cima do ombro até virar lança, e arremessa
    lancaVeu: fases({ membro: 'Left', forte: true, mira: false, veu: 'lança' },
      [0, { q: [0, 0.86, -0.04], qr: [4, 40, 0], t: [2, 6, 0], c: [-6, 0, 0], R: [-8, 2, 0.84, 30, 20, -20], L: [50, 0, 0.6, 60, 0], mL: 0.2, mR: 0.1 }],
      [0.58, { q: [0.02, 0.88, -0.12], qr: [-6, 60, 0], t: [-8, 26, 6], c: [-4, -18, 0], R: [-14, 12, 0.98, 30, 20, -20], L: [92, 46, 0.8, 84, 0], mL: 0.5, mR: 0, sL: 12, pD: [0.05, 0.24, 2, 14, 6], pE: [0.12, -0.32, 50, 0, 18] }],
      [1, { q: [-0.02, 0.8, 0.24], qr: [14, -4, -2], t: [16, -24, -4], c: [-8, 0, 0], R: [40, -34, 0.6, 50, 40], L: [-14, 8, 0.985, 50, 60], mL: 0, sL: 16, pD: [0.06, 0.52, 0, 0, 14], pE: [0.08, -0.32, 4, 56, 0] }],
      [2, { q: [-0.03, 0.78, 0.26], qr: [18, -14, -2], t: [22, -32, -4], c: [-12, 0, 0], R: [60, -36, 0.7, 50, 40], L: [-32, -8, 0.96, 50, 60], mL: 0.1, sL: 14, pD: [0.06, 0.52, 0, 0, 16], pE: [0.08, -0.32, 0, 60, 0] }],
      [2.5, { q: [0, 0.84, 0.1], qr: [9, 14, 0], t: [10, -18, 0], L: [-14, -16, 0.64, 44, 0], pD: [0.05, 0.42, 0, 0, 10], pE: [0.1, -0.3, 26, 32, 4] }], [3, {}]),
    // Estalo do Véu: a palma da frente cobre a máscara do rival e a sombra implode
    estalo: fases({ membro: 'Right', alvo: 'cabeca', forte: true, reto: true, veu: 'implode' },
      [0, { q: [0, 0.83, -0.04], qr: [8, 14, 0], t: [10, -26, 0], ...REC, R: [24, -14, 0.44, 60, 30], mR: 0.2 }],
      [0.6, { q: [0, 0.79, -0.08], qr: [10, 4, 0], t: [12, -36, 0], c: [-4, 14, 0], ...REC, R: [40, -26, 0.46, 66, 30], mR: 0.1, pD: [0.06, 0.3, 0, 8, 12], pE: [0.12, -0.3, 34, 8, 16] }],
      [1, { q: [0.02, 0.86, 0.2], qr: [6, 48, 0], t: [4, 18, 0], c: [-6, 0, 0], L: [30, -36, 0.52, 50, 30], R: [-18, 14, 0.985, 50, 82, -56], mR: 0, sR: 14, pD: [0.06, 0.5, 0, 0, 10], pE: [0.09, -0.32, 34, 44, 2] }],
      [2, { q: [0.02, 0.86, 0.21], qr: [6, 50, 0], t: [4, 20, 0], c: [-6, 0, 0], L: [30, -36, 0.52, 50, 30], R: [-19, 13, 0.96, 50, 82, -40], mR: 0.7, sR: 14, pD: [0.06, 0.5, 0, 0, 10], pE: [0.09, -0.32, 34, 46, 2] }],
      [2.45, { q: [0, 0.86, 0.07], qr: [5, 38, 0], t: [5, -2, 0], R: [-6, 0, 0.7, 34, 30], mR: 0.5 }], [3, {}]),
    // Enxame de Punhos: quatro golpes curtos que a sombra repete, e as duas palmas para mandar embora
    rajada: fases({ membro: 'Ambos', alvo: 'peito', forte: true, reto: true, veu: 'estouro', antes: [[0.2, { membro: 'Right', alvo: 'cabeca', dano: 0.13 }], [0.35, { membro: 'Left', alvo: 'barriga', dano: 0.13 }], [0.5, { membro: 'Right', alvo: 'barriga', dano: 0.13 }], [0.65, { membro: 'Left', alvo: 'cabeca', dano: 0.15 }]] },
      [0, { q: [0, 0.82, 0.02], qr: [9, 22, 0], t: [12, -18, 0], ...REC, R: [10, 0, 0.44, 34, 40], mR: 1, mL: 1 }],
      [0.2, { q: [0.01, 0.8, 0.14], qr: [9, 44, -2], t: [12, 12, 0], R: [-12, 8, 0.97, 34, 80], L: [-6, -8, 0.42, 34, 40], mL: 1, mR: 1, sR: 10, ...FRENTE }],
      [0.35, { q: [-0.01, 0.79, 0.16], qr: [9, 0, 2], t: [12, -26, 0], L: [-16, -6, 0.97, 40, 80], R: [-6, -8, 0.42, 34, 40], mL: 1, mR: 1, sL: 10, pD: [0.06, 0.44, 0, 0, 12], pE: [0.1, -0.28, 10, 44, 2] }],
      [0.5, { q: [0.01, 0.79, 0.17], qr: [9, 44, -2], t: [12, 12, 0], R: [-12, -6, 0.97, 34, 80], L: [-6, -8, 0.42, 34, 40], mL: 1, mR: 1, sR: 10, ...FRENTE }],
      [0.65, { q: [-0.01, 0.8, 0.18], qr: [8, 0, 2], t: [10, -26, 0], L: [-16, 9, 0.97, 40, 80], R: [-10, -14, 0.42, 40, 40], mL: 1, mR: 0.6, sL: 10, pD: [0.06, 0.46, 0, 0, 12], pE: [0.1, -0.28, 10, 44, 2] }],
      [0.84, { q: [0, 0.74, 0.04], qr: [13, 40, 0], t: [18, 22, 0], c: [-6, -10, 0], L: [-34, -36, 0.44, 62, 30], R: [-32, -30, 0.5, 62, 60], mL: 0.2, mR: 0.2, pD: [0.07, 0.4, 0, 0, 16], pE: [0.12, -0.28, 36, 14, 14] }],
      [1, { q: [0, 0.81, 0.28], qr: [10, 10, 0], t: [11, 2, 0], c: [-6, 0, 0], ...juntas(-10, 1, 0.95, 60, 70, -54), mL: 0, mR: 0, sL: 14, sR: 14, pD: [0.07, 0.56, 0, 0, 14], pE: [0.1, -0.32, 16, 54, 2] }],
      [2, { q: [0, 0.81, 0.29], qr: [10, 10, 0], t: [12, 2, 0], c: [-6, 0, 0], ...juntas(-8, 4, 0.94, 60, 70, -54), mL: 0, mR: 0, sL: 14, sR: 14, pD: [0.07, 0.56, 0, 0, 14], pE: [0.1, -0.32, 16, 56, 2] }],
      [2.45, { q: [0, 0.84, 0.12], qr: [6, 26, 0], t: [6, -4, 0], ...juntas(6, -14, 0.66, 50, 30), mL: 0.2, mR: 0.3, pD: [0.06, 0.44, 0, 0, 10], pE: [0.1, -0.3, 30, 30, 6] }], [3, {}]),
    // Cometa Negro: o corpo deita no ar e o punho de trás chega na frente de tudo
    cometa: fases({ membro: 'Left', alvo: 'peito', forte: true, corre: true, solto: true, reto: true, veu: 'punho' },
      [0, { q: [0, 0.78, 0.04], qr: [22, 30, 0], t: [16, 0, 0], c: [-14, 0, 0], R: [40, -40, 0.8, 50, 30], L: [40, -30, 0.7, 50, 30], mL: 0.6 }],
      [0.62, { q: [0, 0.86, 0.06], qr: [26, 42, 0], t: [14, 10, 0], c: [-20, -10, 0], R: [-10, 10, 0.86, 34, 60], L: [70, -10, 0.64, 70, 40], mL: 1, pD: { ar: [6, -40, 0.62], ponta: 20, j: 8 }, pE: { ar: [172, -46, 0.94], ponta: 46, j: 6 } }],
      [1, { q: [0, 0.94, 0.3], qr: [30, -4, 0], t: [10, -26, 0], c: [-24, 0, 0], R: [80, -34, 0.86, 60, 30], L: [-16, 2, 0.985, 44, 84], mL: 1, sL: 18, pD: { ar: [8, -60, 0.72], ponta: 36, j: 8 }, pE: { ar: [172, -24, 0.95], ponta: 50, j: 6 } }],
      [2, { q: [0, 0.86, 0.3], qr: [28, -8, 0], t: [12, -28, 0], c: [-20, 0, 0], R: [86, -36, 0.86, 60, 30], L: [-20, -4, 0.97, 44, 84], mL: 1, sL: 16, pD: { ar: [6, -66, 0.9], ponta: 14, j: 6 }, pE: { ar: [172, -36, 0.92], ponta: 50, j: 6 } }],
      [2.45, { q: [0, 0.76, 0.12], qr: [16, 14, 0], t: [14, -14, 0], c: [-10, 0, 0], L: [-14, -16, 0.6, 40, 40], pD: [0.07, 0.4, 0, 0, 16], pE: [0.1, -0.3, 26, 34, 8] }], [3, {}]),
    // Emboscada: sai da fumaça já de lado e as costas da mão da frente cortam o rosto dele
    emboscada: fases({ membro: 'Right', alvo: 'cabeca', forte: true, veu: 'chicote', arco: { incl: -0.2, de: 1.3, ate: -1.5, raio: 2.1, alto: 1.6 } },
      [0, { q: [0, 0.76, 0.02], qr: [14, 50, 0], t: [16, 28, 0], c: [-6, -14, 0], R: [-68, 0, 0.6, 80, 60], L: [30, -40, 0.6, 50, 30], mR: 0.6 }],
      [1, { q: [0.01, 0.84, 0.2], qr: [6, 22, 0], t: [6, -6, 0], c: [-6, 0, 0], R: [-2, 10, 0.97, 84, 84], L: [50, -40, 0.7, 50, 30], mR: 0.8, sR: 10, pD: [0.06, 0.48, 0, 0, 12], pE: [0.1, -0.3, 34, 40, 4] }],
      [2, { q: [0.02, 0.84, 0.21], qr: [6, 6, 0], t: [5, -24, 0], c: [-6, 6, 0], R: [54, 14, 0.95, 84, 84], L: [60, -40, 0.7, 50, 30], mR: 0.5, sR: 8, pD: [0.06, 0.48, 2, 0, 12], pE: [0.1, -0.3, 30, 44, 4] }],
      [2.45, { q: [0, 0.85, 0.08], qr: [5, 22, 0], t: [5, -18, 0], R: [16, 0, 0.72, 50, 40], mR: 0.4 }], [3, {}]),
    voadora: veste(VOADORA, { veu: 'pé' }, ...[[24, -20, 0.7], [40, 0, 0.8], [60, 10, 0.86], [64, 6, 0.86], [30, -20, 0.7]].map(([a, e, r]) => ({ L: [a, e, r, 50, 30], R: [a + 14, e - 16, r, 50, 30], mL: 0.1, mR: 0.1 }))),
    // Queda do Véu: cai com as duas palmas no chão e a sombra espirra em volta
    chuva: veste(MERGULHO, { membro: 'Ambos', chao: 2, veu: 'queda', arco: { incl: 1.5, de: 2.2, ate: -0.8, raio: 1.9, alto: 1.3 } }, { ...juntas(30, 10, 0.7, 60, 30), mL: 0.1, mR: 0.1 }, { q: [0, 1, 0], qr: [-8, 0, 0], t: [-16, 0, 0], c: [-6, 0, 0], ...juntas(40, 66, 0.92, 80, 20), mL: 0, mR: 0, sL: 12 }, { qr: [18, 0, 0], t: [8, 0, 0], ...juntas(14, 56, 0.92, 70, 30), mL: 0, mR: 0, sL: 12 },
      { q: [0, 0.5, 0.1], qr: [30, 0, 0], t: [42, 0, 0], ...juntas(-6, -60, 0.96, 50, 50, -50), mL: 0, mR: 0 }, { q: [0, 0.47, 0.1], qr: [31, 0, 0], t: [45, 0, 0], ...juntas(-4, -64, 0.96, 50, 50, -50), mL: 0, mR: 0 }, { ...juntas(6, -52, 0.86, 50, 40), mL: 0.2, mR: 0.2 }),

    // entrada: sobe de dentro da própria sombra sem mexer um músculo, abre as mãos e o Véu o obedece
    entrada: cena(2.4, {},
      [0, { q: [0, 0.97, 0], qr: [0, 0, 0], t: [-2, 0, 0], c: [24, 0, 0], olho: 0, ...juntas(18, -74, 0.95, 40, 10), mL: 0.3, mR: 0.3, pE: { ar: [10, -84, 0.97], ponta: 46 }, pD: { ar: [150, -84, 0.95], ponta: 52 } }],
      [0.86, { q: [0, 0.97, 0], qr: [0, 0, 0], t: [-2, 0, 0], c: [26, 0, 0], olho: 0, ...juntas(20, -72, 0.95, 40, 10), mL: 0.3, mR: 0.3, pE: { ar: [10, -84, 0.97], ponta: 40 }, pD: { ar: [150, -84, 0.95], ponta: 46 } }],
      [1.16, { q: [0, 0.94, 0], qr: [-3, 6, 0], t: [-8, 0, 0], c: [-10, 0, 0], olho: 0.6, ...juntas(66, -26, 0.92, 60, 10), mL: 0, mR: 0, sL: 8, sR: 8, pE: [0.12, 0.08, 14, 0, 8], pD: [0.13, -0.08, 26, 0, 8] }, 1],
      [1.66, { q: [0, 0.93, 0], qr: [-2, 8, 0], t: [-6, -2, 0], c: [-8, 0, 0], olho: 0.7, ...juntas(60, -32, 0.9, 60, 10), mL: 0.2, mR: 0.2, sL: 6, sR: 6, pE: [0.12, 0.08, 14, 0, 8], pD: [0.13, -0.08, 26, 0, 8] }],
      [2, { q: [0, 0.88, -0.01], qr: [4, 26, 0], t: [4, -10, 0], c: [-6, 0, 0], olho: 0.9, R: [6, -10, 0.72, 40, 24, -12], L: [8, -34, 0.54, 44, -20], mR: 0.3, mL: 0.2, pD: [0.07, 0.28, 4, 0, 8], pE: [0.12, -0.24, 38, 8, 10] }],
      [2.4, { q: [0, 0.87, -0.02], qr: [5, 30, 0], t: [5, -12, 0], c: [-6, 0, 0], olho: 0.9, R: [2, -7, 0.72, 36, 24, -14], L: [4, -31, 0.51, 42, -26], mR: 0.32, mL: 0.22, pD: [0.06, 0.32, 2, 0, 8], pE: [0.11, -0.28, 40, 12, 10] }]),
    habilidade, ...esquivas({ ...juntas(120, -34, 0.88, 60, 10), mL: 0.1, mR: 0.1 }), tombo: queda, vitoria, gesto_propria: gesto,
    agarrar: chama({ R: [40, -44, 0.7, 50, 30], mR: 0.3 }),
    // Sentença do Véu, mãos livres: as gavinhas o seguram no ar e as duas palmas estouram no peito
    arremessar: cena(1.12, { solta: 0.74 },
      [0, { q: [0, 0.83, 0.08], qr: [6, -10, 0], t: [8, -8, 0], c: [-6, 0, 0], L: [-4, 4, 0.8, 50, -40], R: [40, -44, 0.7, 50, 30], mL: 0.7, mR: 0.3, pE: [0.1, 0.34, 2, 0, 10], pD: [0.12, -0.26, 30, 20, 10] }],
      [0.3, { q: [0, 0.9, 0], qr: [-2, 0, 0], t: [-4, 0, 0], c: [-10, 0, 0], L: [24, 20, 0.7, 70, -60], R: [24, 20, 0.7, 70, -60], mL: 0.8, mR: 0.8, sL: 6, sR: 6, pE: [0.11, 0.26, 4, 0, 8], pD: [0.13, -0.22, 30, 6, 8] }],
      [0.6, { q: [0, 0.76, -0.05], qr: [12, 0, 0], t: [16, 0, 0], c: [-6, 0, 0], ...juntas(-30, -26, 0.46, 62, 50), mL: 0.2, mR: 0.2, pE: [0.12, 0.3, 4, 0, 16], pD: [0.14, -0.28, 36, 10, 16] }],
      [0.74, { q: [0, 0.8, 0.26], qr: [12, 0, 0], t: [14, 0, 0], c: [-8, 0, 0], ...juntas(-10, 6, 0.95, 60, 70, -54), mL: 0, mR: 0, sL: 14, sR: 14, pE: [0.1, 0.5, 2, 0, 16], pD: [0.12, -0.32, 16, 52, 4] }, 1],
      [0.92, { q: [0, 0.8, 0.26], qr: [12, 0, 0], t: [15, 0, 0], c: [-8, 0, 0], ...juntas(-8, 8, 0.94, 60, 70, -54), mL: 0, mR: 0, sL: 14, sR: 14, pE: [0.1, 0.5, 2, 0, 16], pD: [0.12, -0.32, 16, 54, 4] }], [1.12, {}]),
    // Barreira de Sombra: a mão da frente ergue o manto inteiro diante dele, a de trás o puxa das costas; a máscara não sai do rival
    defesa: cena(Infinity, { anda: true, rapido: 45 }, [0, { q: [0, 0.83, -0.07], qr: [4, 24, 0], t: [6, -10, 0], c: [-10, 0, 0], R: [-8, 16, 0.86, 50, 78, -56], L: [36, -40, 0.62, 60, 20], mR: 0, mL: 0.3, sR: 8, pD: [0.07, 0.32, 2, 0, 10], pE: [0.13, -0.3, 40, 8, 14] }]),
  },
};
