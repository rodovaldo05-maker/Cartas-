// DON CRONOS — a guarda baixa dos boxeadores arrogantes: de pé, queixo erguido e as mãos lá embaixo, porque ele acha que ninguém ali merece uma guarda de verdade.
// Tudo sai dessa certeza. Bate com um braço só e o outro nem se mexe; apara com as costas da mão; desvia com dois dedos no chapéu, como quem dá passagem; derruba e já está espanando o ombro.
// As pernas são de savate: o chassé frontal, com a sola do sapato, é um empurrão em quem chegou perto demais. Os antebraços correm sobre as hastes (`pistao`, em ../terno.js). Os gestos de desprezo (`desdem_…`) saem sozinhos na luta: ../lutador.js, `desdenha`.
import { fases, cena, tombo, bracosDeCorrida, veste, VOADORA, MERGULHO } from './comum.js';
import * as K from './tecnicas.js';
import { vive, soberba, fumante } from './vivos.js';
import { REMATES } from './remates.js';
import { CHEGA } from './chegadas.js';

const PE = { membro: 'Pe', lado: 'Right' }, base = { pE: [0.09, 0.3, 0, 0, 10], pD: [0.11, -0.28, 30, 16, 10] };
const juntas = (az, el, r, c = 40, g = 40, p) => ({ L: [az, el, r, c, g, p], R: [az, el, r, c, g, p] });
/** As mãos de quem não está preocupado: a da frente pousa na altura do cinto, a de trás pende ao lado do sobretudo. */
const CINTO = { L: [-14, -50, 0.66, 52, 58], dL: 'frouxa', sL: 2 }, PENDE = { R: [30, -66, 0.9, 46, 26], dR: 'frouxa', sR: 0 }, BAIXA = { ...CINTO, ...PENDE };
/** Queixo erguido: as lentes olham o rival de cima, por baixo da aba. */
const SOBERBO = { c: [-10, 3, 0], olho: 0.75 };
const BC = { h: 0.9, z: 0.3, x: 0.09, i: 0, t: 2, E: CINTO, D: PENDE, aE: [-6, -20, 0.52, 56, 60], aD: [14, -18, 0.5, 60, 50] };
/** A muralha da defesa: os dois antebraços deitados, um em cima do outro. */
const TRANCA = { L: [-30, -30, 0.5, 84, 88], R: [-32, 0, 0.5, 82, 88], mL: 1, mR: 1, sL: 8, sR: 10 };
/** De pé, com o charuto no rosto: os braços pesam e pendem um pouco à frente do corpo. */
const DE_PE = { q: [0, 0.965, -0.01], qr: [-2, -10, 0], t: [1, 7, 0], c: [5, 0, 0], olho: 0.5, L: [20, -70, 0.93, 44, 26], R: [24, -68, 0.92, 44, 24], dL: 'frouxa', dR: 'frouxa', sL: 0, sR: 0, pE: [0.06, 0.1, 14, 0, 5], pD: [0.07, -0.07, 26, 0, 6] };
/** Os tempos de fumar: a tragada é com o charuto no canto da boca e os braços soltos; depois a direita pega por baixo do queixo, sem tapar as lentes, e leva o charuto para longe do rosto. */
const TRAGA = { q: [0, 0.972, -0.02], t: [-4, 7, 0], c: [2, -2, 0], olho: 0.4, sL: 6, sR: 6 }, PEGA = { R: [-12, -1, 0.43, 4, 4, 0, 46], dR: 'charuto', sR: 6 }, AFASTA = { R: [22, 2, 0.43, 8, -6, 0, 4], dR: 'charuto', sR: 6 };
/** Dois dedos na aba do chapéu. */
const NA_ABA = { R: [-8, 20, 0.4, 14, 16, 0, 38], dR: 'aba', sR: 12 };
/** A palma vai à lapela do outro lado, logo abaixo do ombro, e varre a poeira para fora. */
const NO_OMBRO = { R: [-50, -8, 0.5, 34, 44, 0, 6], dR: 'aberta', sR: 6 };
const PLANTADO = { pE: [0.13, 0.12, 14, 0, 9], pD: [0.14, -0.1, 24, 0, 9] };

export default {
  remate: REMATES.cronos, chegada: CHEGA.cronos,
  massa: 1.6, sobra: 1.35, mola: [5, 0.3], passoT: 0.2, passoAlto: 0.1,
  // as mãos dele: o polegar fecha junto dos dedos, e as duas formas que só ele usa
  formas: {
    frouxa: { Index: [30, 42, 26, 3], Middle: [36, 48, 30, 0], Ring: [42, 52, 32, -2], Pinky: [48, 56, 34, -5], Thumb: [22, 30, 24, -46] },
    aberta: { Index: [4, 12, 10, 5], Middle: [8, 16, 12, 1], Ring: [12, 20, 14, -3], Pinky: [16, 24, 16, -8], Thumb: [10, 20, 16, -30] },
    charuto: { Index: [24, 26, 12, 6], Middle: [24, 30, 14, -5], Ring: [60, 64, 36, 0], Pinky: [70, 72, 40, -4], Thumb: [24, 34, 28, -44] },
    aba: { Index: [20, 34, 18, 0], Middle: [46, 58, 34, 0], Ring: [62, 66, 40, 0], Pinky: [70, 72, 42, -2], Thumb: [18, 26, 16, -30] },
    dedo: { Index: [2, 6, 4, 2], Middle: [72, 78, 44, 0], Ring: [76, 80, 46, 0], Pinky: [78, 82, 46, 0], Thumb: [34, 40, 30, -50] },
    estalo: { Index: [12, 20, 12, 4], Middle: [58, 44, 22, 0], Ring: [74, 78, 44, 0], Pinky: [78, 82, 46, 0], Thumb: [34, 30, 20, -52] },
  },
  guarda: { q: [0, 0.925, -0.02], qr: [-3, -26, 0], t: [0, 9, 0], ...SOBERBO, ...BAIXA, pE: [0.09, 0.2, 2, 0, 7], pD: [0.11, -0.2, 34, 4, 7] },
  parado: { ...DE_PE },
  // fora da luta, respira fundo e devagar; na luta, troca o peso de perna com calma e, de vez em quando, abre os braços e oferece o queixo
  respira: vive(fumante, soberba),
  // anda como dono do lugar: peito aberto, passada longa, os braços pesados balançando por último. Nem correndo ele se curva: só alarga o passo
  passada: { curta: 1.42, longa: 2.9, apoio: 0.38, alto: 0.24, quica: 0.03, voo: 0.02, rebola: 0.026, gira: 8, tronco: 9, agacha: 0.93, base: 0.03, joelho: 6, calcanhar: 14, anda: { base: 0.025, joelho: 5, agacha: 0.965, rebola: 0.032, gira: 8, sobe: 0.02, alto: 0.1, calcanhar: 17 }, ronda: { base: 0.045, agacha: 0.92, joelho: 8 },
    bracos: bracosDeCorrida({ anda: [{ a: -13, f: 14, o: 13, i: 8, g: 20, m: 0.4 }, { a: 17, f: 25, o: 11, i: 16, g: 24, m: 0.4 }], corre: [{ a: -26, f: 30, o: 18, i: 8, g: 22 }, { a: 24, f: 44, o: 13, i: 24, g: 26, s: 5 }], guarda: 5 }) },
  sobe: { ...juntas(-24, -14, 0.5, 66, 60), pE: { ar: [6, -66, 0.86], ponta: 36 }, pD: { ar: [172, -70, 0.9], ponta: 36 } }, desce: { L: [66, -6, 0.84, 60, 40], R: [66, -2, 0.84, 60, 40], pE: { ar: [6, -58, 0.82], ponta: 4 }, pD: { ar: [170, -80, 0.82], ponta: 6 } },
  acoes: {
    // Jab Pesado com Pistão — a mão do cinto sobe em linha reta e a haste empurra o resto; a direita continua pendurada e o queixo não baixa
    jab: K.jab(BC, { 0: { c: [-8, 0, 0] }, 1: { L: [-6, -4, 0.64, 34, 54], c: [-8, 0, 0] }, 2: { c: [-7, 8, 0] }, 3: { c: [-9, 9, 0] }, 4: { c: [-9, 4, 0] } }),
    // Cruzado de Rocha e Cobre — o quadril vira inteiro e o braço estica além do braço; a esquerda nem sai do cinto
    cruzado: K.direto(BC, { op: { bocal: 'Right' }, 1: { R: [2, -6, 0.5, 48, 44], c: [-8, 4, 0] }, 2: { q: [0.05, 0.86, 0.18], pE: [0.09, 0.4, 0, 0, 12], c: [-6, -4, 4], sR: 24 }, 3: { q: [0.05, 0.855, 0.19], pE: [0.09, 0.4, 0, 0, 12], c: [-8, -4, 4], sR: 22 }, 4: { c: [-9, 4, 0] } }),
    // Esmagamento de Alta Costura — um antebraço só sobe atrás do chapéu e desce como prensa, com a cara de quem carimba papel
    esmaga: K.martelo(BC, { op: { ambar: true }, 1: { q: [0, 0.96, -0.07], R: [34, 70, 0.74, 54, 6], c: [-10, 4, 0], sR: 22 }, 2: { q: [0.03, 0.8, 0.2], R: [-12, 6, 0.95, 34, 6] }, 3: { q: [0.04, 0.7, 0.22], qr: [22, 24, 0], t: [26, 30, 0], c: [-22, -4, 0], R: [-18, -40, 0.93, 34, 6] }, 4: { c: [-14, 0, 0] } }),
    // Pisão de Chassis — chassé frontal do savate: joelho ao peito e a sola de ferro empurra pelo calcanhar, com as mãos paradas e o tronco para trás, como quem fecha uma porta com o pé
    chassis: K.teep(BC, { op: { freia: true }, el: -8, 0: { c: [-8, 4, 0] }, 1: { ...BAIXA, qr: [-8, -20, 3], c: [-6, 6, 0], pE: { ar: [-2, 16, 0.4], ponta: -16, j: 8, dedos: 20 } }, 2: { ...BAIXA, qr: [-22, -14, 5], t: [6, 4, -3], c: [-2, 6, 0], pE: { ar: [-5, -8, 0.985], ponta: -18, j: 2, dedos: 10 } }, 3: { ...BAIXA, qr: [-23, -12, 5], t: [6, 3, -3], c: [-4, 8, 0], pE: { ar: [-5, -9, 0.97], ponta: -18, j: 2, dedos: 10 } }, 4: { c: [-9, 4, 0] } }),
    // Olho da Rua — a mesma sola com a perna de trás e o quadril inteiro: põe o sujeito para fora
    sola: K.sola(BC, { op: { forte: true }, el: 8, 2: { ...BAIXA, c: [-2, 4, 0] }, 3: { ...BAIXA, c: [-6, 6, 0] }, 4: { c: [-9, 4, 0] } }),
    // sobe por dentro da guarda com o pistão da direita
    uper: K.uper(BC, { op: { bocal: 'Right' } }),
    // gancho curto da esquerda: o cotovelo sai do cinto à altura do ombro
    gancho: K.gancho(BC, { 1: { L: [50, -8, 0.56, 86, 60] } }),
    // prende pelas lapelas e traz para o joelho
    joelho: K.joelhada(BC, { op: { perto: 0.22 }, maos: { mL: 0.9, mR: 0.9 } }),
    // ACERTO DE CONTAS — os dois braços se acoplam acima do chapéu, pesam um instante e descem na vertical: o chão abre
    acerto: fases({ membro: 'Ambos', alvo: 'cabeca', mira: false, forte: true, chao: 2.3, ambar: true, arco: { incl: 1.5, de: 2.3, ate: -0.8, raio: 1.95, alto: 1.5 } },
      [0, { q: [0, 0.74, -0.03], qr: [16, -8, 0], t: [26, 0, 0], c: [-6, 0, 0], ...juntas(-22, -40, 0.6, 50, 60), pE: [0.12, 0.26, 8, 0, 18], pD: [0.13, -0.26, 28, 14, 18] }],
      [0.5, { q: [0, 0.95, -0.05], qr: [-6, -4, 0], t: [-16, 0, 0], c: [-2, 0, 0], ...juntas(-30, 66, 0.72, 74, 40), sL: 20, sR: 20, pE: [0.12, 0.24, 8, 8, 8], pD: [0.13, -0.26, 28, 28, 10] }],
      [0.78, { q: [0, 0.965, -0.06], qr: [-9, 0, 0], t: [-22, 0, 0], c: [2, 0, 0], ...juntas(-34, 76, 0.8, 70, 40), sL: 24, sR: 24, pE: [0.12, 0.22, 8, 14, 7], pD: [0.13, -0.26, 28, 32, 9] }],
      [1, { q: [0, 0.62, 0.18], qr: [26, 0, 0], t: [36, 0, 0], c: [-10, 0, 0], ...juntas(-22, -20, 0.95, 40, 40), sL: 12, sR: 12, pE: [0.14, 0.4, 6, 0, 22], pD: [0.14, -0.3, 26, 34, 16] }, 1],
      [1.35, { q: [0, 0.48, 0.2], qr: [32, 0, 0], t: [44, 0, 0], c: [-20, 0, 0], ...juntas(-20, -54, 0.96, 40, 40), sL: 6, sR: 6, pE: [0.15, 0.4, 6, 0, 26], pD: [0.14, -0.3, 26, 40, 20] }, 1],
      [2, { q: [0, 0.47, 0.2], qr: [32, 0, 0], t: [44, 0, 0], c: [-22, 0, 0], ...juntas(-20, -55, 0.95, 40, 40), sL: 8, sR: 8, pE: [0.15, 0.4, 6, 0, 26], pD: [0.14, -0.3, 26, 40, 20] }],
      [2.5, { ...BAIXA, q: [0, 0.8, 0.07], qr: [6, -14, 0], t: [10, 6, 0], c: [-16, 0, 0], pE: [0.11, 0.32, 4, 0, 13], pD: [0.12, -0.26, 28, 20, 12] }], [3, {}]),
    // Aperto de Mão — a esquerda puxa pelo pulso, e o antebraço direito entra deitado no rosto
    chapeleiro: K.cotovelada({ ...BC, E: {}, D: {} }, { op: { forte: true }, 0: { mL: 0.6 }, 1: { mL: 1 }, 2: { ...CINTO }, 3: { ...CINTO }, 4: { ...CINTO, c: [-9, 4, 0] } }),
    // Três Prestações — esquerda, direita e, na última, os dois pistões juntos
    pistoes: fases({ membro: 'Ambos', alvo: 'peito', forte: true, reto: true, ambar: true, antes: [[0.34, { membro: 'Left', alvo: 'cabeca', dano: 0.22 }], [0.6, { membro: 'Right', alvo: 'cabeca', dano: 0.22 }]] },
      [0, { ...BAIXA, ...SOBERBO, q: [0, 0.9, -0.02], qr: [0, -30, 0], t: [2, 8, 0] }],
      [0.34, K.batida(K.jab(BC))], [0.6, K.batida(K.direto(BC))],
      [0.82, { q: [0, 0.74, -0.06], qr: [2, -6, 0], t: [4, 0, 0], c: [2, 0, 0], ...juntas(48, -12, 0.46, 76, 70), sL: 12, sR: 12, pE: [0.1, 0.32, 4, 0, 16], pD: [0.13, -0.28, 28, 18, 16] }],
      [1, { q: [0, 0.76, 0.24], qr: [12, 0, 0], t: [16, 0, 0], c: [-6, 0, 0], ...juntas(-12, 2, 0.985, 60, 86), sL: 20, sR: 20, pE: [0.1, 0.5, 4, 0, 18], pD: [0.11, -0.34, 14, 54, 4] }, 1],
      [2, { q: [0, 0.755, 0.26], qr: [13, 0, 0], t: [18, 0, 0], c: [-8, 0, 0], ...juntas(-12, 0, 0.97, 60, 86), sL: 18, sR: 18, pE: [0.1, 0.5, 4, 0, 18], pD: [0.11, -0.34, 12, 56, 4] }],
      [2.5, { ...BAIXA, ...SOBERBO, q: [0, 0.86, 0.08], qr: [2, -16, 0], t: [4, 4, 0], pE: [0.1, 0.38, 2, 0, 12], pD: [0.11, -0.28, 26, 26, 10] }], [3, {}]),
    // Tapa de Luva — nem fecha a mão: ela cruza na frente do peito, desenrola e bate com as costas dos dedos. O rosto já está virado para o outro lado
    luva: fases({ membro: 'Right', alvo: 'cabeca', forte: true, mira: false, arco: { incl: 0.1, de: 1.9, ate: -1.5, raio: 1.9, alto: 1.75 } },
      [0, { ...CINTO, q: [-0.02, 0.9, 0], qr: [0, 4, 0], t: [2, 22, 0], c: [-6, -14, 0], R: [-54, 2, 0.46, 66, 60], dR: 'aberta', sR: 10, pE: [0.09, 0.26, 4, 0, 10], pD: [0.11, -0.24, 26, 16, 8] }],
      [0.6, { ...CINTO, q: [-0.05, 0.87, 0.02], qr: [2, 22, 2], t: [4, 34, 3], c: [-8, -26, 0], R: [-74, 8, 0.52, 78, 74], dR: 'aberta', sR: 14, pE: [0.09, 0.28, 6, 0, 13], pD: [0.11, -0.22, 18, 28, 6] }],
      [1, { ...CINTO, q: [0.02, 0.89, 0.13], qr: [0, -26, 0], t: [-2, -14, -4], c: [-10, 16, 0], olho: 0.4, R: [2, 12, 0.97, 86, 88], dR: 'aberta', sR: 18, pE: [0.09, 0.38, 0, 0, 11], pD: [0.11, -0.26, 36, 16, 8] }, 1],
      [2, { ...CINTO, q: [0.03, 0.895, 0.13], qr: [0, -44, 0], t: [-4, -30, -6], c: [-12, 34, 0], olho: 0, R: [60, 14, 0.96, 88, 88], dR: 'aberta', sR: 14, pE: [0.09, 0.38, -4, 0, 11], pD: [0.11, -0.26, 48, 10, 10] }],
      [2.5, { ...CINTO, q: [0, 0.91, 0.05], qr: [0, -34, 0], t: [0, -2, 0], c: [-10, 20, 0], olho: 0.3, R: [34, -30, 0.72, 60, 50], dR: 'frouxa', pE: [0.09, 0.3, 0, 0, 9], pD: [0.11, -0.25, 36, 8, 9] }], [3, {}]),
    // Negócio Fechado — vem deslizando com o ombro na frente e fecha com a direita, o pistão no fim do curso
    negocio: K.direto(BC, { op: { bocal: 'Right', alvo: 'peito', forte: true, ambar: true, arco: undefined }, 0: { ...BAIXA, q: [0, 0.84, 0], qr: [8, -44, 0], t: [8, -6, 0], c: [-8, 4, 0], pE: [0.1, 0.36, 0, 0, 12], pD: [0.12, -0.32, 44, 26, 10] }, 1: { q: [0, 0.79, 0.02], qr: [8, -48, 0], t: [8, -14, 0], c: [-6, 4, 0], R: [34, -6, 0.46, 74, 60], sR: 14 },
      2: { q: [0.05, 0.74, 0.28], qr: [12, 28, 3], t: [14, 28, 5], pE: [0.09, 0.54, 2, 0, 20], pD: [0.1, -0.4, 0, 60, -4], sR: 26 }, 3: { q: [0.05, 0.74, 0.28], qr: [13, 32, 3], t: [14, 30, 5], pE: [0.09, 0.54, 2, 0, 20], pD: [0.1, -0.4, 0, 60, -4], sR: 24 } }),
    // Troco Justo — sai da fumaça por baixo e devolve com a esquerda de baixo para cima
    troco: K.outro(K.uper({ ...BC, E: { L: PENDE.R, dL: 'frouxa' } }, { op: { alvo: 'peito' }, 1: { q: [-0.06, 0.68, 0.04], qr: [12, -40, -6], t: [18, -12, -10] } })),
    // no ar: as duas solas juntas, com os braços fechados
    voadora: veste(VOADORA, { bocal: undefined }, { ...BAIXA }, { ...BAIXA }, { L: [-10, -20, 0.6, 60, 60], R: [60, -30, 0.7, 60, 40] }, { L: [-10, -22, 0.6, 60, 60], R: [64, -34, 0.7, 60, 40] }),
    // Cofre que Cai — os dois antebraços na frente, e o peso dele inteiro por cima
    cofre: veste(MERGULHO, { membro: 'Ambos', chao: 2.2, ambar: true, arco: { incl: 1.5, de: 2.2, ate: -0.8, raio: 1.95, alto: 1.4 } }, { ...juntas(-24, -4, 0.56, 66, 60) }, { q: [0, 1, 0], qr: [-10, 0, 0], t: [-16, 0, 0], c: [0, 0, 0], ...juntas(-32, 68, 0.76, 74, 40), sL: 20, sR: 20 }, { qr: [18, 0, 0], t: [8, 0, 0], ...juntas(-30, 56, 0.8, 70, 40), sL: 20, sR: 20 },
      { q: [0.02, 0.5, 0.12], qr: [30, 0, 0], t: [44, 0, 0], ...juntas(-20, -52, 0.96, 44, 40) }, { q: [0.02, 0.47, 0.12], qr: [32, 0, 0], t: [48, 0, 0], ...juntas(-20, -56, 0.95, 44, 40) }, { ...juntas(-20, -46, 0.86, 44, 40) }),

    // agarra com a esquerda aberta, sem pressa e sem inclinar o corpo; a direita continua pendurada
    agarrar: fases({ membro: 'Left', alvo: 'peito' },
      [0, { ...PENDE, q: [0, 0.9, -0.03], qr: [0, -20, 0], t: [2, 14, 0], c: [-8, 0, 0], L: [-6, -24, 0.54, 50, 50, 0, -20], dL: 'aberta', pE: [0.09, 0.26, 0, 0, 8], pD: [0.11, -0.25, 32, 10, 9] }],
      [0.6, { ...PENDE, q: [0, 0.89, 0.02], qr: [0, -26, 0], t: [2, 8, 0], c: [-8, 0, 0], L: [8, 2, 0.56, 60, 60, 0, -40], dL: 'aberta', sL: 10, pE: [0.09, 0.34, 0, 0, 10, 0.03], pD: [0.11, -0.25, 36, 18, 9] }],
      [1, { ...PENDE, q: [0.01, 0.875, 0.18], qr: [4, -42, 0], t: [4, -14, 0], c: [-8, 8, 0], L: [-12, 6, 0.97, 60, 80, 0, -46], dL: 'aberta', sL: 16, pE: [0.09, 0.44, 0, 0, 12], pD: [0.11, -0.28, 44, 30, 8] }],
      [2, { ...PENDE, q: [0.01, 0.87, 0.2], qr: [4, -44, 0], t: [4, -16, 0], c: [-9, 8, 0], L: [-12, 6, 0.95, 60, 80, 0, -20], mL: 0.8, sL: 16, pE: [0.09, 0.44, 0, 0, 12], pD: [0.11, -0.28, 44, 32, 8] }],
      [2.5, { ...BAIXA, ...SOBERBO, q: [0, 0.9, 0.07], pE: [0.09, 0.32, 0, 0, 9], pD: [0.11, -0.25, 34, 14, 9] }], [3, {}]),
    // Cobrança de Dívida — ergue pelo colarinho com um braço só, sem esforço, olha de baixo para cima, sopra a fumaça na cara dele e dá baixa com o pistão à queima-roupa. A direita só acorda na hora de bater
    arremessar: cena(1.66, { solta: 1.18, maos: 'L', pistao: 0.42, membro: 'Right', acerto: [1.18, 1.3] },
      [0, { ...PENDE, q: [0, 0.87, 0.14], qr: [4, -34, 0], t: [6, -8, 0], c: [-6, 4, 0], L: [-10, -4, 0.8, 50, 70], mL: 1, sL: 10, pE: [0.11, 0.38, 4, 0, 12], pD: [0.12, -0.26, 34, 12, 12] }],
      [0.34, { ...PENDE, q: [0, 0.95, 0.02], qr: [-4, -30, 0], t: [-6, -6, 0], c: [-12, 6, 0], L: [-8, 24, 0.9, 44, 60], mL: 1, sL: 20, pE: [0.12, 0.24, 8, 0, 8], pD: [0.13, -0.22, 32, 0, 9] }],
      [0.86, { ...PENDE, q: [0, 0.945, 0.02], qr: [-5, -32, 0], t: [-7, -7, 0], c: [-14, 10, 4], L: [-8, 26, 0.88, 44, 60], mL: 1, sL: 20, pE: [0.12, 0.24, 8, 0, 8], pD: [0.13, -0.22, 32, 0, 9] }],
      [1.04, { q: [-0.02, 0.9, -0.03], qr: [-4, -44, -2], t: [-4, -16, 0], c: [-10, 10, 0], L: [-6, 24, 0.86, 44, 60], R: [52, -12, 0.44, 78, 70], mL: 1, mR: 1, sL: 18, sR: 14, pE: [0.12, 0.25, 6, 0, 12], pD: [0.13, -0.26, 42, 4, 12] }],
      [1.18, { q: [0.04, 0.88, 0.2], qr: [4, 20, 2], t: [2, 24, 4], c: [-10, -6, 0], L: [18, 6, 0.72, 60, 60], R: [-18, 12, 0.97, 50, 90], mL: 0.5, mR: 1, sR: 24, pE: [0.12, 0.42, 4, 0, 13], pD: [0.12, -0.3, 6, 52, 2] }, 1],
      [1.34, { ...CINTO, q: [0.045, 0.88, 0.2], qr: [4, 26, 2], t: [2, 28, 4], c: [-14, -12, 0], olho: 0.3, R: [-22, 12, 0.96, 50, 90], mR: 1, sR: 22, pE: [0.12, 0.42, 4, 0, 13], pD: [0.12, -0.3, 4, 54, 2] }], [1.66, {}]),

    // VOLTA TEMPORAL — solta a fumaça, baixa a aba com dois dedos e, sem erguer o rosto, estica o braço e estala os dedos: o mundo para. O que ele faz enquanto isso está em `passoVolta` (../lutador.js)
    habilidade: fases({ membro: 'Right', forte: true, mira: false },
      [0, { ...CINTO, q: [0, 0.93, -0.03], qr: [-2, -16, 0], t: [-3, 6, 0], c: [-6, 4, 0], ...NA_ABA, ...PLANTADO }],
      [0.4, { ...CINTO, q: [0, 0.92, -0.03], qr: [2, -14, 0], t: [4, 4, 0], c: [16, 0, 0], olho: 0.2, ...NA_ABA, R: [-10, 15, 0.39, 14, 16, 0, 44], ...PLANTADO }],
      [0.8, { ...CINTO, q: [0, 0.93, -0.04], qr: [0, -24, 0], t: [2, -6, 0], c: [14, 6, 0], olho: 0.2, R: [18, 8, 0.6, 50, 30, 0, -20], dR: 'estalo', sR: 10, ...PLANTADO }],
      [1, { ...CINTO, q: [0, 0.94, 0.02], qr: [-2, 4, 0], t: [-2, 14, 0], c: [4, -8, 0], olho: 0.5, R: [-4, 14, 0.93, 40, 40, 0, -10], dR: 'dedo', sR: 16, ...PLANTADO }, 1],
      [2, { ...CINTO, q: [0, 0.94, 0.02], qr: [-3, 4, 0], t: [-4, 14, 0], c: [-8, -8, 3], olho: 0.7, R: [-3, 15, 0.92, 40, 40, 0, -10], dR: 'dedo', sR: 14, ...PLANTADO }], [3, {}]),
    // no meio do caminho, parado de pé: ajeita o punho da camisa e olha o rival de cima
    habilidade_vem: cena(0.6, { rapido: 60 }, [0, { ...DE_PE, q: [0, 0.96, -0.02], qr: [-3, -14, 0], t: [-4, 6, 0], c: [-12, 8, 5], olho: 0.8, L: [-20, -34, 0.56, 50, 70], dL: 'frouxa', R: [-28, -30, 0.5, 40, 50], dR: 'aberta', pE: [0.08, 0.2, 4, 0, 7], pD: [0.1, -0.16, 28, 4, 7] }], [0.6, { ...DE_PE, c: [-13, 4, 4], olho: 0.8, L: [-18, -36, 0.56, 50, 70], R: [-26, -34, 0.5, 40, 50], pE: [0.08, 0.2, 4, 0, 7], pD: [0.1, -0.16, 28, 4, 7] }]),
    // de costas para o rival parado: espana o ombro, ergue a mão ao lado da cabeça sem se virar e estala os dedos; depois baixa a aba
    habilidade_vira: cena(1.1, { rapido: 40 },
      [0, { ...DE_PE, q: [0, 0.955, -0.01], qr: [-4, 0, 0], t: [-4, 4, 0], c: [-6, 4, 0], olho: 0, ...NO_OMBRO, ...PLANTADO }],
      [0.2, { ...DE_PE, q: [0, 0.955, -0.01], qr: [-4, 0, 0], t: [-4, 8, 0], c: [4, 26, 6], olho: 0, ...NO_OMBRO, R: [-34, -2, 0.62, 34, 44, 0, 26], ...PLANTADO }],
      [0.4, { ...DE_PE, q: [0, 0.96, -0.02], qr: [-4, 0, 0], t: [-6, -8, 0], c: [-8, -10, 0], olho: 0, R: [44, 26, 0.5, 40, 0, 0, -20], dR: 'estalo', sR: 14, ...PLANTADO }],
      [0.54, { ...DE_PE, q: [0, 0.965, -0.02], qr: [-5, 0, 0], t: [-8, -10, 0], c: [-12, -14, -3], olho: 0, R: [40, 40, 0.62, 40, -6, 0, -10], dR: 'dedo', sR: 18, ...PLANTADO }, 1],
      [0.78, { ...DE_PE, q: [0, 0.96, -0.02], qr: [-4, 0, 0], t: [-5, -4, 0], c: [2, -4, 0], olho: 0, ...NA_ABA, ...PLANTADO }],
      [1.1, { ...DE_PE, q: [0, 0.96, -0.02], qr: [-3, 0, 0], t: [-2, 0, 0], c: [10, 0, 0], olho: 0, ...NA_ABA, R: [-10, 15, 0.39, 14, 16, 0, 44], ...PLANTADO }]),

    // Guarda de Chapelaria — os dois antebraços deitados, um em cima do outro: uma muralha do cinto ao queixo. Atrás dela ele está de pé, inclinado para trás, olhando por cima com o rosto meio virado, como quem espera a chuva passar
    defesa: cena(Infinity, { anda: true, rapido: 36 }, [0, { ...TRANCA, q: [0, 0.89, -0.06], qr: [-4, -14, 0], t: [2, 4, 0], c: [-9, 14, 4], olho: 0.75, pE: [0.11, 0.24, 2, 0, 9], pD: [0.12, -0.26, 34, 8, 9] }]),
    // o aparo: as costas da mão tiram o golpe da frente, como quem espanta uma mosca, e ele nem olha
    tapa: cena(0.62, { leve: true, anda: true, rapido: 60 },
      [0, { ...CINTO, q: [0, 0.92, 0.02], qr: [-2, -20, 0], t: [0, 10, 0], c: [-8, 0, 0], R: [-34, 12, 0.5, 70, 70], dR: 'aberta', sR: 14 }], [0.09, { ...CINTO, q: [0, 0.93, 0.02], qr: [-3, -30, 0], t: [-3, -10, 0], c: [-12, 26, 5], olho: 0.2, R: [44, 14, 0.86, 80, 84], dR: 'aberta', sR: 14 }, 1],
      [0.34, { ...CINTO, q: [0, 0.93, 0.01], qr: [-3, -32, 0], t: [-3, -14, 0], c: [-13, 32, 5], olho: 0, R: [56, 8, 0.84, 80, 84], dR: 'aberta', sR: 10 }], [0.62, {}]),
    // Passo de Fumaça — dois dedos na aba e o corpo de pé: escorrega para o lado como quem dá passagem, e a silhueta se desfaz
    esquiva: cena(0.37, { solto: true, rapido: 60 },
      [0, { ...CINTO, ...NA_ABA, q: [0, 0.9, 0.03], qr: [4, -36, 0], t: [-2, 8, 0], c: [2, 6, 0], pE: [0.07, 0.3, 0, 0, 10], pD: [0.09, -0.28, 40, 26, 8] }],
      [0.2, { ...CINTO, ...NA_ABA, q: [0, 0.895, 0.03], qr: [3, -38, 0], t: [-3, 10, 0], c: [4, 8, 0], pE: [0.07, 0.3, 0, 0, 10], pD: [0.09, -0.28, 40, 24, 8] }], [0.37, { ...BAIXA, ...SOBERBO, q: [0, 0.915, 0] }]),
    esquivaTras: cena(0.37, { solto: true, rapido: 60 },
      [0, { ...CINTO, ...NA_ABA, q: [0, 0.91, -0.08], qr: [-10, -24, 0], t: [-4, 8, 0], c: [0, 4, 0], pE: [0.07, 0.34, 0, 14, 6], pD: [0.09, -0.22, 34, 4, 8] }],
      [0.2, { ...CINTO, ...NA_ABA, q: [0, 0.905, -0.07], qr: [-8, -26, 0], t: [-4, 8, 0], c: [2, 4, 0], pE: [0.07, 0.34, 0, 8, 6], pD: [0.09, -0.24, 34, 6, 8] }], [0.37, { ...BAIXA, ...SOBERBO, q: [0, 0.915, -0.02] }]),
    // golpe leve só vira o rosto dele; o corpo não se curva para ninguém, e a cabeça volta devagar
    dano: cena(0.36, {}, [0, { q: [0, 0.915, -0.06], qr: [-4, -24, 0], t: [-7, 18, 4], c: [-6, 30, 9], olho: 0, L: [-4, -46, 0.68, 50, 50], dL: 'frouxa', R: [36, -60, 0.88, 46, 26], dR: 'frouxa', pE: [0.08, 0.2, 0, 0, 7], pD: [0.11, -0.25, 34, 8, 8] }],
      [0.16, { q: [0, 0.915, -0.07], qr: [-4, -22, 0], t: [-6, 18, 4], c: [-8, 26, 7], olho: 0.1, ...BAIXA, pE: [0.08, 0.18, 0, 0, 7], pD: [0.11, -0.26, 34, 8, 8] }], [0.36, {}]),
    dano2: cena(0.36, {}, [0, { q: [0, 0.915, -0.06], qr: [-4, -36, 0], t: [-6, -14, -5], c: [-6, -32, -9], olho: 0, L: [-4, -46, 0.68, 50, 50], dL: 'frouxa', R: [36, -60, 0.88, 46, 26], dR: 'frouxa', pE: [0.08, 0.2, 0, 0, 7], pD: [0.11, -0.25, 42, 8, 8] }],
      [0.16, { q: [0, 0.915, -0.07], qr: [-4, -34, 0], t: [-5, -12, -5], c: [-8, -28, -7], olho: 0.1, ...BAIXA, pE: [0.08, 0.18, 0, 0, 7], pD: [0.11, -0.26, 42, 8, 8] }], [0.36, {}]),
    danoBarriga: cena(0.36, {}, [0, { q: [0, 0.88, -0.14], qr: [8, -18, 0], t: [14, 6, 0], c: [-6, 4, 0], olho: 0.5, ...BAIXA, sL: 8, sR: 8, pE: [0.08, 0.14, 4, 0, 9], pD: [0.12, -0.32, 30, 18, 10] }],
      [0.15, { q: [0, 0.87, -0.15], qr: [8, -18, 0], t: [15, 6, 0], c: [-8, 4, 0], olho: 0.6, ...BAIXA, sL: 6, sR: 6, pE: [0.08, 0.12, 4, 0, 9], pD: [0.12, -0.33, 30, 16, 10] }], [0.36, {}]),

    // ---------- desprezo: saem sozinhos no meio da luta e qualquer comando os corta ----------
    // espana a poeira da lapela, olhando para ela e não para o rival
    desdem_ombro: cena(1.5, { leve: true, anda: true, rapido: 16 },
      [0.3, { ...CINTO, ...NO_OMBRO, q: [0, 0.93, -0.02], t: [-2, 6, 0], c: [8, 34, 4], olho: 0 }], [0.46, { ...CINTO, ...NO_OMBRO, R: [-30, -16, 0.6, 34, 50, 0, -16], q: [0, 0.93, -0.02], t: [-2, 4, 0], c: [8, 34, 4], olho: 0 }], [0.64, { ...CINTO, ...NO_OMBRO, q: [0, 0.93, -0.02], t: [-2, 6, 0], c: [8, 34, 4], olho: 0 }],
      [0.8, { ...CINTO, ...NO_OMBRO, R: [-22, -20, 0.64, 34, 50, 0, -22], q: [0, 0.93, -0.02], t: [-2, 4, 0], c: [4, 30, 4], olho: 0 }], [1.12, { ...CINTO, R: [24, -34, 0.76, 54, 34], dR: 'frouxa', t: [-2, 8, 0], c: [-13, 6, 3], olho: 0.8 }], [1.5, {}]),
    // tira o charuto, solta a fumaça para o lado do rival e derruba a cinza no chão
    desdem_cinza: cena(2.5, { leve: true, anda: true, rapido: 16, fuma: [[0, 0.35], [0.95, 1.5]] },
      [0.42, { ...CINTO, ...PEGA, q: [0, 0.93, -0.02], t: [0, 8, 0], c: [2, 0, 0], olho: 0.6 }], [0.95, { ...CINTO, ...AFASTA, q: [0, 0.935, -0.03], t: [-5, 6, 0], c: [-16, 6, 0], olho: 0.6 }], [1.4, { ...CINTO, R: [34, -34, 0.62, 30, 10, 0, 6], dR: 'charuto', t: [-3, 6, 0], c: [-6, -26, -4], olho: 0.1 }],
      [1.54, { ...CINTO, R: [34, -40, 0.64, 30, 10, 0, 18], dR: 'charuto', t: [-3, 6, 0], c: [-4, -28, -4], olho: 0.1 }], [1.66, { ...CINTO, R: [34, -34, 0.62, 30, 10, 0, 4], dR: 'charuto', t: [-3, 6, 0], c: [-6, -24, -4], olho: 0.2 }], [2.1, { ...CINTO, ...PEGA, c: [-2, 0, 0], olho: 0.7 }], [2.5, {}]),
    // o Agente do Tempo confere as horas no pulso: está demorando
    desdem_horas: cena(1.8, { leve: true, anda: true, rapido: 14 },
      [0.38, { ...PENDE, L: [-20, 0, 0.46, 62, 70], mL: 0.8, sL: 10, q: [0, 0.93, -0.02], t: [0, 6, 0], c: [16, 12, 6], olho: 0 }], [1, { ...PENDE, L: [-20, 2, 0.46, 62, 64], mL: 0.8, sL: 10, q: [0, 0.93, -0.02], t: [0, 6, 0], c: [17, 12, 6], olho: 0 }], [1.36, { ...PENDE, L: [-12, -30, 0.58, 56, 60], mL: 0.6, t: [-2, 8, 0], c: [-14, -8, -4], olho: 0.5 }], [1.8, {}]),
    // palma para cima e dois dedos: venha
    desdem_vem: cena(1.5, { leve: true, anda: true, rapido: 16 },
      [0.32, { ...PENDE, L: [24, -22, 0.7, 30, -76, 0, -14], dL: 'aberta', sL: 8, q: [0, 0.93, -0.02], t: [-3, 0, 0], c: [-13, 6, 6], olho: 0.8 }], [0.5, { ...PENDE, L: [24, -17, 0.66, 30, -76, 0, 22], dL: 'frouxa', sL: 8, t: [-3, 0, 0], c: [-15, 6, 6], olho: 0.8 }], [0.7, { ...PENDE, L: [24, -22, 0.7, 30, -76, 0, -14], dL: 'aberta', sL: 8, t: [-3, 0, 0], c: [-13, 6, 6], olho: 0.8 }],
      [0.88, { ...PENDE, L: [24, -17, 0.66, 30, -76, 0, 22], dL: 'frouxa', sL: 8, t: [-3, 0, 0], c: [-15, 6, 6], olho: 0.8 }], [1.1, { ...PENDE, L: [10, -34, 0.68, 40, -10], dL: 'frouxa', t: [-2, 4, 0], c: [-12, 4, 3], olho: 0.8 }], [1.5, {}]),
    tombo: tombo({ dur: 1.38, rapido: 22, peso: 0.7, punho: 0.2, muda: { senta: { L: [8, -28, 0.66, 66, 60] } } },
      [0, { q: [0, 0.8, -0.1], qr: [-22, 0, 0], t: [-14, 6, 0], c: [-18, 0, 0], olho: 0, L: [40, 4, 0.8, 50, 20], R: [50, -6, 0.8, 50, 20], pE: { ar: [8, -54, 0.84], ponta: 8, j: 8 }, pD: { ar: [8, -66, 0.8], ponta: 8, j: 8 } }],
      [0.12, { q: [0, 0.45, -0.25], qr: [-60, 0, 0], t: [-5, 2, 0], c: [2, 0, 0], olho: 0, L: [66, -10, 0.86, 40, 30], R: [72, -16, 0.86, 40, 30], fL: 1, fR: 1, pE: { ar: [8, 2, 0.86], ponta: 14, j: 10 }, pD: { ar: [10, -14, 0.8], ponta: 14, j: 10 } }],
      [0.22, { q: [0, 0.02, -0.23], qr: [-85, 0, 0], t: [5, 0, 0], c: [17, 0, 0], olho: 0, L: [82, -20, 0.92, 24, 60], R: [84, -28, 0.92, 24, 60], fL: 1, fR: 1, pE: { ar: [10, 34, 0.82], ponta: 16, j: 12 }, pD: { ar: [10, 24, 0.78], ponta: 16, j: 12 } }, 1]),

    // no menu ele fuma: traga com o charuto na boca, tira com dois dedos, solta a fumaça para o alto e devolve (`fuma`: [tragada, sopro], em segundos)
    pose: cena(Infinity, { propria: true, laco: [0, 9.6], fuma: [[1.1, 2.5], [3.9, 5.6]] },
      [0, { ...DE_PE }], [1, { ...DE_PE, q: [0.01, 0.96, -0.01], t: [0, 7, 0], sL: 2, sR: 2 }], [2.4, { ...DE_PE, ...TRAGA }], [3.1, { ...DE_PE, ...PEGA, c: [4, -3, 0] }],
      [3.7, { ...DE_PE, ...AFASTA, q: [0, 0.965, -0.02], t: [-5, 6, 0], c: [-9, 4, 0], olho: 0.2 }], [5.6, { ...DE_PE, ...AFASTA, t: [2, 7, 0], c: [1, 2, 0], olho: 0.4 }], [6.4, { ...DE_PE, ...AFASTA }],
      [7, { ...DE_PE, ...PEGA, c: [4, -3, 0] }], [7.5, { ...DE_PE, R: [2, -26, 0.6, 20, 14], dR: 'frouxa' }], [8.6, { ...DE_PE }], [9.6, { ...DE_PE }]),
    // ganhou: baixa a aba do chapéu, traga e sopra devagar, sem olhar para o rival
    vitoria: cena(Infinity, { laco: [2.6, 8.2], fuma: [[2.7, 3.6], [4.6, 6]] },
      [0, { ...BAIXA, q: [0, 0.94, 0], qr: [-2, -14, 0], t: [0, 6, 0], c: [-12, 0, 0], ...PLANTADO }],
      [0.7, { ...DE_PE, ...NA_ABA, c: [10, 0, 0], olho: 0.2, ...PLANTADO }], [1.05, { ...DE_PE, ...NA_ABA, R: [-10, 15, 0.39, 14, 16, 0, 44], c: [20, -6, 0], olho: 0, ...PLANTADO }, 1], [1.6, { ...DE_PE, ...NA_ABA, R: [-10, 15, 0.39, 14, 16, 0, 44], c: [18, -6, 0], olho: 0, ...PLANTADO }],
      [2.6, { ...DE_PE, olho: 0, ...PLANTADO }], [3.5, { ...DE_PE, ...TRAGA, olho: 0, ...PLANTADO }], [4, { ...DE_PE, ...PEGA, c: [2, -4, 0], olho: 0, ...PLANTADO }],
      [4.5, { ...DE_PE, ...AFASTA, t: [-8, 6, 0], c: [-18, 10, 0], olho: 0, ...PLANTADO }], [6, { ...DE_PE, ...AFASTA, t: [-3, 6, 0], c: [-10, 10, 0], olho: 0, ...PLANTADO }], [6.9, { ...DE_PE, ...PEGA, c: [4, -4, 0], olho: 0, ...PLANTADO }], [7.4, { ...DE_PE, R: [2, -26, 0.6, 20, 14], dR: 'frouxa', olho: 0, ...PLANTADO }], [8.2, { ...DE_PE, olho: 0, ...PLANTADO }]),
    // provocação dele: traga, solta a nuvem que vira mostrador, estala os dedos e o ponteiro volta: ../provocacoes/relogio.js
    gesto_propria: cena(4.9, { aura: true, fuma: [[0.1, 0.55], [1, 1.75]] },
      [0.5, { ...DE_PE, ...TRAGA, olho: 0.6, ...PLANTADO }], [0.8, { ...DE_PE, ...PEGA, t: [-6, 5, 0], c: [-2, 0, 0], olho: 0.4, ...PLANTADO }],
      [1.1, { ...DE_PE, ...AFASTA, q: [0, 0.95, -0.02], t: [-10, 4, 0], c: [-20, 6, 0], olho: 0, ...PLANTADO }], [1.6, { ...DE_PE, ...AFASTA, L: [30, -8, 0.5, 14, 4], dL: 'estalo', sL: 8, t: [-4, 0, 0], c: [-8, 0, 0], olho: 0.4, ...PLANTADO }],
      [1.88, { ...DE_PE, ...AFASTA, L: [27, 8, 0.45, 10, -4], dL: 'estalo', sL: 12, t: [-5, 0, 0], c: [-6, 0, 0], olho: 0.8, ...PLANTADO }], [1.96, { ...DE_PE, ...AFASTA, L: [31, 5, 0.52, 14, 0], dL: 'aberta', sL: 14, q: [0, 0.94, 0], t: [2, 0, 0], c: [2, 0, 0], olho: 1, ...PLANTADO }, 1],
      [2.6, { ...DE_PE, ...AFASTA, L: [34, 2, 0.55, 16, 0], dL: 'aberta', sL: 10, c: [0, 0, 0], olho: 1, ...PLANTADO }], [3.1, { ...DE_PE, ...PEGA, L: [28, -50, 0.84, 40, 20], dL: 'aberta', c: [4, 0, 0], olho: 1, ...PLANTADO }],
      [3.6, { ...DE_PE, ...NA_ABA, c: [6, 0, 0], olho: 1, ...PLANTADO }], [3.86, { ...DE_PE, ...NA_ABA, R: [-10, 14, 0.39, 14, 16, 0, 44], q: [0, 0.94, 0], c: [18, 0, 0], olho: 0.8, ...PLANTADO }, 1],
      [4.4, { ...DE_PE, ...NA_ABA, R: [-10, 14, 0.39, 14, 16, 0, 44], q: [0, 0.945, 0], c: [16, 0, 0], olho: 0.8, ...PLANTADO }], [4.9, {}]),
  },
};
