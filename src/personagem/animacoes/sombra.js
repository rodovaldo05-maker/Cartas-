// GUERREIRO DAS SOMBRAS, mãos livres — bagua: palmas de dragão, tronco de pé, a cintura torcendo antes da mão e o passo raso que anda em círculo. Mago que luta de perto. Pé direito à frente, a mão da frente aberta conduzindo a sombra e a de trás carregando a próxima. Cabeça sempre um pouco erguida, como quem olha de cima.
// O corpo faz pouco e a sombra vai mais longe: os braços param no ar e é o véu que termina o golpe. As outras duas posturas estão em ./sombra-espada.js e ./sombra-machado.js.
import { fases, cena, bracosDeCorrida, veste, VOADORA, MERGULHO, COSTAS } from './comum.js';
import { I } from '../motor.js';
import * as K from './tecnicas.js';
import { vive, bagua } from './vivos.js';
import { habilidade, esquivas, queda, vitoria, gesto, chama, juntas } from './sombra-comum.js';

const TAU = Math.PI * 2, FRENTE = { pD: [0.06, 0.42, 0, 0, 10], pE: [0.1, -0.3, 30, 36, 4] };
/** Braço que não está batendo: a mão da frente recolhida; a de trás junto ao peito, com a palma para cima. */
const REC = { R: [2, -8, 0.46, 34, 40], L: [-8, -16, 0.42, 34, 30] };

import { REMATES } from './remates.js';
import { CHEGA } from './chegadas.js';
/** O bagua dele, vestido nas técnicas (com o pé esquerdo à frente; `K.outro` vira para o lado dele): tronco ereto, joelhos dobrados, a palma da frente nos olhos do rival e a de trás guardando o cotovelo. */
const BG = { h: 0.72, z: 0.42, x: 0.04, i: 3, t: 3, E: { L: [-4, 8, 0.76, 20, 20, 0, -50], dL: 'dragao' }, D: { R: [-26, -14, 0.56, 36, 44, 0, -44], dR: 'dragao' }, aE: [6, -12, 0.5, 30, -20], aD: [20, -20, 0.5, 40, 20] };
/** As duas palmas à frente: [az, el, r] de cada uma e a dobra dos punhos. */
const PALMAS = (e, d, dobra) => ({ L: [...e, 50, 70, 0, dobra], R: [...d, 50, 70, 0, dobra], dL: 'dragao', dR: 'dragao' });
export default {
  remate: REMATES.sombra, chegada: CHEGA.sombra,
  mao: 'R', canhoto: true, massa: 1, sobra: 0.75, mola: [4.2, 0.38], passoT: 0.13, passoAlto: 0.09,
  aperta: [0.4, 0.25], // quanto cada mão fecha nas quedas, reações e gestos comuns
  guarda: { q: [0, 0.76, -0.05], qr: [2, 44, 0], t: [2, 12, 0], c: [-2, 0, 0], R: [-4, 9, 0.8, 15, 12, 0, -52], L: [-27, -14, 0.58, 32, 44, 0, -44], dR: 'dragao', dL: 'dragao', sR: 2, pD: [0.02, 0.42, 0, 0, 0], pE: [0.06, -0.28, 34, 6, 0] },
  parado: { q: [0, 0.96, 0], qr: [0, 6, 0], t: [-2, 0, 0], c: [-4, 0, 0], L: [26, -72, 0.9, 46, 20], R: [26, -72, 0.9, 46, 20], mL: 0.45, mR: 0.45, pE: [0.1, 0.05, 14, 0, 6], pD: [0.11, -0.06, 24, 0, 6] },
  // as mãos rodam devagar uma em volta da outra, como se mexessem em água
  respira: vive((c, t, k) => { const f = t * 0.62 * TAU, s = Math.sin(f), o = Math.cos(f); c[I.Rel] += 5 * s * k; c[I.Raz] += 4 * o * k; c[I.Lel] -= 5 * s * k; c[I.Laz] -= 5 * o * k; c[I.Lg] += 8 * s * k; c[I.qy] += 0.008 * s * k; c[I.ti] -= 1.4 * s * k; c[I.Ls] += 1.6 * s * k; c[I.Rs] += 1.6 * s * k; }, bagua),
  // desliza: quase não sobe nem desce; correndo, o tronco vai à frente e os braços ficam para trás, abertos, com a sombra escorrendo das mãos
  passada: { curta: 1.4, longa: 3.1, apoio: 0.31, alto: 0.3, quica: 0.03, voo: 0.03, rebola: 0.012, tronco: 30, agacha: 0.88, base: 0.02, joelho: 3, ronda: { base: 0.04, agacha: 0.86, joelho: 5 },
    bracos: bracosDeCorrida({ anda: [{ a: -18, f: 14, o: 14, i: 6, m: 0.4 }, { a: 18, f: 26, o: 12, i: 12, m: 0.4 }], corre: [{ a: -62, f: 16, o: 20, i: 2, g: 6, m: 0.15 }, { a: -40, f: 26, o: 18, i: 6, g: 8, m: 0.15 }], guarda: 1.4 }) },
  sobe: { ...juntas(40, -40, 0.8, 60, 20), mL: 0.1, mR: 0.1 }, desce: { ...juntas(70, 16, 0.84, 70, 10), mL: 0, mR: 0 },
  acoes: {
    // palma que perfura (chuan zhang): o pé da frente desliza, a palma sai do cotovelo de trás e um punho escuro continua de onde ela parou
    jab: K.outro(K.comMao(K.jab(BG, { op: { veu: 'punho' }, 2: { q: [0.01, 0.7, 0.17], t: [3, -26, -2] } }), 'L', 'dragao', [-20, -36, -56, -54, -44], [-30, 10, 40, 40, 20])),
    // palma que varre: a cintura gira primeiro, a palma de trás vem deitada e a sombra estica dela como um chicote
    chicote: K.outro(fases({ membro: 'Right', alvo: 'cabeca', veu: 'chicote', arco: { incl: -0.16, de: -1.7, ate: 1.2, raio: 2.5, alto: 1.5 } },
      [0, { ...BG.E, q: [-0.02, 0.74, -0.03], qr: [3, -44, 0], t: [4, -16, 0], R: [40, -10, 0.6, 60, 50, 0, -30], dR: 'dragao' }],
      [0.58, { ...BG.E, q: [-0.04, 0.68, -0.06], qr: [4, -58, 2], t: [4, -34, 4], c: [0, 20, 0], R: [84, 4, 0.84, 80, 30, 0, -20], dR: 'dragao', sR: 6, pE: [0.05, 0.38, 0, 0, 12], pD: [0.1, -0.32, 50, 0, 14] }],
      [1, { L: [30, -34, 0.6, 50, 30, 0, -40], dL: 'dragao', q: [0.02, 0.68, 0.2], qr: [4, 22, 0], t: [4, 24, 2], c: [0, -14, 0], R: [-8, 10, 0.965, 70, -40, 0, -16], dR: 'faca', sR: 14, pE: [0.05, 0.54, 0, 0, 14], pD: [0.08, -0.4, 14, 36, 0] }],
      [2, { L: [36, -36, 0.6, 50, 30, 0, -40], dL: 'dragao', q: [0.03, 0.67, 0.21], qr: [4, 40, 0], t: [4, 36, 2], c: [0, -24, 0], R: [-52, 6, 0.93, 70, -40, 0, -16], dR: 'faca', sR: 12, pE: [0.05, 0.54, 0, 0, 14], pD: [0.08, -0.4, 6, 44, -2] }],
      [2.45, { q: [0, 0.74, 0.07], qr: [3, -6, 0], t: [3, 18, 0], R: [-24, -10, 0.62, 44, 20, 0, -40], dR: 'dragao', pE: [0.04, 0.44, 0, 0, 6], pD: [0.08, -0.3, 26, 20, 2] }], [3, {}])),
    // palma dupla: afunda enrolando a cintura, passa por baixo e as duas palmas saem juntas, à queima-roupa
    impacto: K.outro(fases({ membro: 'Ambos', alvo: 'peito', forte: true, reto: true, veu: 'estouro' },
      [0, { q: [0, 0.7, -0.02], qr: [6, -38, 0], t: [8, -14, 0], c: [-2, 8, 0], ...PALMAS([20, -20, 0.52], [10, -24, 0.5], -30) }],
      [0.6, { q: [-0.05, 0.56, -0.12], qr: [8, -60, -4], t: [10, -34, -6], c: [-4, 26, 0], ...PALMAS([-40, -34, 0.5], [30, -40, 0.46], -36), sL: 6, sR: 6, pE: [0.07, 0.34, 0, 0, 18], pD: [0.14, -0.38, 48, 0, 22] }],
      [1, { q: [0, 0.64, 0.32], qr: [6, -8, 0], t: [4, -2, 0], c: [-4, 0, 0], ...PALMAS([-10, 0, 0.965], [-12, 6, 0.965], -62), sL: 18, sR: 18, pE: [0.06, 0.66, 0, 0, 14], pD: [0.09, -0.5, 20, 34, 0] }],
      [2, { q: [0, 0.65, 0.34], qr: [5, -8, 0], t: [2, -2, 0], c: [-2, 0, 0], ...PALMAS([-8, 6, 0.95], [-10, 12, 0.95], -62), sL: 18, sR: 18, pE: [0.06, 0.66, 0, 0, 14], pD: [0.09, -0.5, 18, 38, 0] }],
      [2.45, { q: [0, 0.73, 0.12], qr: [4, -28, 0], t: [4, 4, 0], ...PALMAS([0, 4, 0.76], [-16, -6, 0.6], -48), pE: [0.04, 0.48, 0, 0, 8], pD: [0.08, -0.34, 34, 16, 4] }], [3, {}])),
    // Rasteira de Sombra: afunda na perna da frente e a de trás ceifa rente ao chão, arrastando o véu
    rasteira: fases({ membro: 'Pe', lado: 'Left', alvo: 'perna', veu: 'maré', arco: { incl: 0.04, de: 1.8, ate: -1, raio: 1.95, alto: 0.3 } },
      [0, { q: [-0.02, 0.76, 0.02], qr: [12, 34, 0], t: [18, 6, 0], ...REC, R: [40, -30, 0.7, 50, 30] }],
      [0.58, { q: [-0.08, 0.58, 0.04], qr: [18, 48, 6], t: [24, 10, -4], c: [-10, -6, 0], R: [56, -44, 0.84, 50, 30], L: [20, -20, 0.62, 50, 40], mR: 0.1, pD: [0.04, 0.2, 20, 14, 22], pE: { ar: [110, -34, 0.88], ponta: 10, j: 6 } }],
      [1, { q: [-0.1, 0.52, 0.06], qr: [10, 14, 10], t: [22, -4, -8], c: [-10, 0, 0], R: [84, -36, 0.9, 50, 30], L: [44, -10, 0.74, 60, 40], mR: 0.1, pD: [0.04, 0.12, 40, 20, 24], pE: { ar: [6, -15, 0.98], ponta: 6, j: 4 } }],
      [2, { q: [-0.1, 0.54, 0.06], qr: [10, -12, 10], t: [20, -16, -8], c: [-10, 0, 0], R: [94, -34, 0.9, 50, 30], L: [60, -6, 0.78, 60, 40], mR: 0.1, pD: [0.04, 0.12, 50, 20, 24], pE: { ar: [-40, -15, 0.96], ponta: 6, j: 4 } }],
      [2.45, { q: [-0.05, 0.72, 0.04], qr: [10, 14, 4], t: [14, -8, -2], R: [40, -26, 0.74, 50, 30], pD: [0.05, 0.26, 10, 4, 14], pE: { ar: [150, -56, 0.8], ponta: 16, j: 8 } }], [3, {}]),
    // Meia-Lua do Véu: aproveita o embalo da ceifa, dá as costas e o calcanhar volta reto
    meiaLua: veste(COSTAS, { alvo: 'peito', veu: 'pé', arco: { incl: 1.1, de: -1.9, ate: 0.4, raio: 2, alto: 1.35 } }, ...Array.from({ length: 5 }, (_, i) => ({ L: [[20, -20, 0.6], [-10, -20, 0.5], [50, 0, 0.8], [54, -4, 0.8], [30, -20, 0.6]][i].concat(50, 30), R: [[20, -30, 0.6], [0, -30, 0.5], [80, -34, 0.86], [84, -36, 0.86], [30, -26, 0.6]][i].concat(50, 30), mL: 0.2, mR: 0.2 }))),
    // palma que sustenta o céu (tuo zhang): mergulha por baixo e a palma de trás sobe aberta; quem agarra o rival é a sombra que sai do chão
    garra: K.outro(K.comMao(K.uper(BG, { op: { veu: 'garra', arco: { incl: 1.35, de: -1.8, ate: 1.2, raio: 1.9, alto: 1.5 } }, 1: { q: [-0.05, 0.52, -0.02], t: [18, -24, -10] }, 2: { q: [0.03, 0.86, 0.22], t: [-6, 26, 6] }, 3: { t: [-16, 30, 8] } }), 'R', 'dragao', [-20, -30, -54, -58, -40], [0, -30, -60, -70, -10])),
    // Lança do Véu: a mão da frente mira, a de trás puxa a sombra por cima do ombro até virar lança, e arremessa
    lancaVeu: fases({ membro: 'Left', forte: true, mira: false, veu: 'lança' },
      [0, { q: [0, 0.86, -0.04], qr: [4, 40, 0], t: [2, 6, 0], c: [-6, 0, 0], R: [-8, 2, 0.84, 30, 20, -20], L: [50, 0, 0.6, 60, 0], mL: 0.2, mR: 0.1 }],
      [0.58, { q: [0.02, 0.88, -0.12], qr: [-6, 60, 0], t: [-8, 26, 6], c: [-4, -18, 0], R: [-14, 12, 0.98, 30, 20, -20], L: [92, 46, 0.8, 84, 0], mL: 0.5, mR: 0, sL: 12, pD: [0.05, 0.24, 2, 14, 6], pE: [0.12, -0.32, 50, 0, 18] }],
      [1, { q: [-0.02, 0.8, 0.24], qr: [14, -4, -2], t: [16, -24, -4], c: [-8, 0, 0], R: [40, -34, 0.6, 50, 40], L: [-14, 8, 0.985, 50, 60], mL: 0, sL: 16, pD: [0.06, 0.52, 0, 0, 14], pE: [0.08, -0.32, 4, 56, 0] }],
      [2, { q: [-0.03, 0.78, 0.26], qr: [18, -14, -2], t: [22, -32, -4], c: [-12, 0, 0], R: [60, -36, 0.7, 50, 40], L: [-32, -8, 0.96, 50, 60], mL: 0.1, sL: 14, pD: [0.06, 0.52, 0, 0, 16], pE: [0.08, -0.32, 0, 60, 0] }],
      [2.5, { q: [0, 0.84, 0.1], qr: [9, 14, 0], t: [10, -18, 0], L: [-14, -16, 0.64, 44, 0], pD: [0.05, 0.42, 0, 0, 10], pE: [0.1, -0.3, 26, 32, 4] }], [3, {}]),
    // palma da troca simples (dan huan zhang): entra com o passo fundo, a palma da frente cobre a máscara do rival e a sombra implode
    estalo: K.outro(K.comMao(K.jab(BG, { op: { forte: true, veu: 'implode' }, 0: { q: [0, 0.68, -0.06], t: [4, 26, 0], c: [0, -14, 0], L: [40, -10, 0.52, 60, 40] }, 1: { q: [0, 0.62, 0.06], qr: [4, -14, 0], t: [4, 30, 4], c: [0, -20, 0], L: [54, 4, 0.7, 66, 50] },
      2: { q: [0.01, 0.62, 0.32], qr: [6, -52, 0], t: [4, -28, -2], pE: [0.05, 0.66, 0, 0, 14], pD: [0.09, -0.52, 50, 10, 0], R: [30, -44, 0.52, 46, -20, 0, -30] }, 3: { q: [0.01, 0.62, 0.33], qr: [6, -54, 0], t: [4, -30, -2], pE: [0.05, 0.66, 0, 0, 14], pD: [0.09, -0.52, 50, 10, 0], R: [32, -44, 0.52, 46, -20, 0, -30] } }), 'L', 'dragao', [-24, -34, -62, -60, -40], [40, 50, 76, 76, 40])),
    // dez mil palmas: quatro palmas presas ao giro da cintura, que a sombra repete, e a palma dupla para mandar embora
    rajada: K.outro(fases({ membro: 'Ambos', alvo: 'peito', forte: true, reto: true, veu: 'estouro', antes: [[0.2, { membro: 'Right', alvo: 'cabeca', dano: 0.13 }], [0.35, { membro: 'Left', alvo: 'barriga', dano: 0.13 }], [0.5, { membro: 'Right', alvo: 'barriga', dano: 0.13 }], [0.65, { membro: 'Left', alvo: 'cabeca', dano: 0.15 }]].map(([t, o]) => [t, { ...o, membro: o.membro === 'Left' ? 'Right' : 'Left' }]) },
      [0, { ...BG.E, ...BG.D, q: [0, 0.72, 0], qr: [3, -38, 0], t: [4, 4, 0] }],
      [0.2, { ...BG.D, q: [0, 0.68, 0.14], qr: [4, -54, 0], t: [4, -28, -2], c: [0, 14, 0], L: [-16, 12, 0.965, 50, 80, 0, -60], dL: 'dragao', sL: 14, pE: [0.05, 0.5, 0, 0, 12], pD: [0.1, -0.34, 48, 6, 8] }],
      [0.35, { ...BG.E, q: [0.02, 0.64, 0.17], qr: [6, 12, 0], t: [8, 26, 2], c: [0, -12, 0], R: [-18, -4, 0.965, 50, 80, 0, -60], dR: 'dragao', sR: 14, pE: [0.05, 0.52, 0, 0, 14], pD: [0.09, -0.36, 20, 34, 2] }],
      [0.5, { ...BG.D, q: [0, 0.62, 0.2], qr: [6, -54, 0], t: [8, -28, -2], c: [0, 14, 0], L: [-16, -4, 0.965, 50, 80, 0, -60], dL: 'dragao', sL: 14, pE: [0.05, 0.54, 0, 0, 14], pD: [0.1, -0.36, 48, 8, 8] }],
      [0.65, { ...BG.E, q: [0.02, 0.68, 0.22], qr: [4, 14, 0], t: [4, 28, 2], c: [0, -12, 0], R: [-18, 14, 0.965, 50, 80, 0, -60], dR: 'dragao', sR: 14, pE: [0.05, 0.56, 0, 0, 12], pD: [0.09, -0.38, 16, 38, 0] }],
      [0.84, { q: [-0.05, 0.56, 0.02], qr: [8, -58, -4], t: [10, -34, -6], c: [-4, 26, 0], ...PALMAS([-40, -34, 0.5], [30, -40, 0.46], -36), pE: [0.07, 0.44, 0, 0, 18], pD: [0.14, -0.36, 46, 8, 20] }],
      [1, { q: [0, 0.64, 0.38], qr: [6, -8, 0], t: [4, -2, 0], c: [-4, 0, 0], ...PALMAS([-10, 0, 0.965], [-12, 6, 0.965], -62), sL: 18, sR: 18, pE: [0.06, 0.72, 0, 0, 14], pD: [0.09, -0.5, 18, 38, 0] }],
      [2, { q: [0, 0.65, 0.4], qr: [5, -8, 0], t: [2, -2, 0], c: [-2, 0, 0], ...PALMAS([-8, 6, 0.95], [-10, 12, 0.95], -62), sL: 18, sR: 18, pE: [0.06, 0.72, 0, 0, 14], pD: [0.09, -0.5, 16, 42, 0] }],
      [2.45, { q: [0, 0.73, 0.14], qr: [4, -28, 0], t: [4, 4, 0], ...PALMAS([0, 4, 0.76], [-16, -6, 0.6], -48), pE: [0.04, 0.5, 0, 0, 8], pD: [0.08, -0.34, 34, 18, 4] }], [3, {}])),
    // Cometa Negro: o corpo deita no ar e o punho de trás chega na frente de tudo
    cometa: fases({ membro: 'Left', alvo: 'peito', forte: true, corre: true, solto: true, reto: true, veu: 'punho' },
      [0, { q: [0, 0.78, 0.04], qr: [22, 30, 0], t: [16, 0, 0], c: [-14, 0, 0], R: [40, -40, 0.8, 50, 30], L: [40, -30, 0.7, 50, 30], mL: 0.6 }],
      [0.62, { q: [0, 0.86, 0.06], qr: [26, 42, 0], t: [14, 10, 0], c: [-20, -10, 0], R: [-10, 10, 0.86, 34, 60], L: [70, -10, 0.64, 70, 40], mL: 1, pD: { ar: [6, -40, 0.62], ponta: 20, j: 8 }, pE: { ar: [172, -46, 0.94], ponta: 46, j: 6 } }],
      [1, { q: [0, 0.94, 0.3], qr: [30, -4, 0], t: [10, -26, 0], c: [-24, 0, 0], R: [80, -34, 0.86, 60, 30], L: [-16, 2, 0.985, 44, 84], mL: 1, sL: 18, pD: { ar: [8, -60, 0.72], ponta: 36, j: 8 }, pE: { ar: [172, -24, 0.95], ponta: 50, j: 6 } }],
      [2, { q: [0, 0.86, 0.3], qr: [28, -8, 0], t: [12, -28, 0], c: [-20, 0, 0], R: [86, -36, 0.86, 60, 30], L: [-20, -4, 0.97, 44, 84], mL: 1, sL: 16, pD: { ar: [6, -66, 0.9], ponta: 14, j: 6 }, pE: { ar: [172, -36, 0.92], ponta: 50, j: 6 } }],
      [2.45, { q: [0, 0.76, 0.12], qr: [16, 14, 0], t: [14, -14, 0], c: [-10, 0, 0], L: [-14, -16, 0.6, 40, 40], pD: [0.07, 0.4, 0, 0, 16], pE: [0.1, -0.3, 26, 34, 8] }], [3, {}]),
    // palma de costas (fan bei zhang): sai da fumaça já de lado, o corpo se desenrola e o dorso da mão corta o rosto dele
    emboscada: fases({ membro: 'Right', alvo: 'cabeca', forte: true, veu: 'chicote', arco: { incl: -0.2, de: 1.3, ate: -1.5, raio: 2.1, alto: 1.6 } },
      [0, { q: [0, 0.6, 0.02], qr: [10, 54, 0], t: [14, 34, 0], c: [-6, -22, 0], R: [-72, -6, 0.56, 80, 60, 0, -20], L: [30, -40, 0.56, 50, 30, 0, -40], dR: 'dragao', dL: 'dragao' }],
      [1, { q: [0.01, 0.68, 0.26], qr: [4, 30, 0], t: [2, -4, 0], c: [-2, 0, 0], R: [-2, 14, 0.97, 84, 76, 0, 14], L: [60, -30, 0.7, 60, 40, 0, -40], dR: 'faca', dL: 'dragao', sR: 12, pD: [0.05, 0.6, 0, 0, 12], pE: [0.09, -0.46, 40, 16, 2] }],
      [2, { q: [0.02, 0.68, 0.27], qr: [4, 14, 0], t: [2, -26, 0], c: [-2, 14, 0], R: [58, 16, 0.95, 84, 76, 0, 14], L: [70, -26, 0.72, 60, 40, 0, -40], dR: 'faca', dL: 'dragao', sR: 10, pD: [0.05, 0.6, 2, 0, 12], pE: [0.09, -0.46, 36, 22, 2] }],
      [2.45, { q: [0, 0.74, 0.08], qr: [3, 30, 0], t: [2, -6, 0], R: [16, 6, 0.76, 40, 30, 0, -40], dR: 'dragao', pD: [0.03, 0.46, 0, 0, 4], pE: [0.07, -0.34, 34, 10, 2] }], [3, {}]),
    voadora: veste(VOADORA, { veu: 'pé' }, ...[[24, -20, 0.7], [40, 0, 0.8], [60, 10, 0.86], [64, 6, 0.86], [30, -20, 0.7]].map(([a, e, r]) => ({ L: [a, e, r, 50, 30], R: [a + 14, e - 16, r, 50, 30], mL: 0.1, mR: 0.1 }))),
    // Queda do Véu: cai com as duas palmas no chão e a sombra espirra em volta
    chuva: veste(MERGULHO, { membro: 'Ambos', chao: 2, veu: 'queda', arco: { incl: 1.5, de: 2.2, ate: -0.8, raio: 1.9, alto: 1.3 } }, { ...juntas(30, 10, 0.7, 60, 30), mL: 0.1, mR: 0.1 }, { q: [0, 1, 0], qr: [-8, 0, 0], t: [-16, 0, 0], c: [-6, 0, 0], ...juntas(40, 66, 0.92, 80, 20), mL: 0, mR: 0, sL: 12 }, { qr: [18, 0, 0], t: [8, 0, 0], ...juntas(14, 56, 0.92, 70, 30), mL: 0, mR: 0, sL: 12 },
      { q: [0, 0.5, 0.1], qr: [30, 0, 0], t: [42, 0, 0], ...juntas(-6, -60, 0.96, 50, 50, -50), mL: 0, mR: 0 }, { q: [0, 0.47, 0.1], qr: [31, 0, 0], t: [45, 0, 0], ...juntas(-4, -64, 0.96, 50, 50, -50), mL: 0, mR: 0 }, { ...juntas(6, -52, 0.86, 50, 40), mL: 0.2, mR: 0.2 }),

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
