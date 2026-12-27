// ARAUTO DO ECLIPSE SOLAR — Choy Li Fut: base larga, cintura que gira como um moinho e braços compridos que voam "como bolas de ferro na ponta de uma corrente". Gwa (o punho que pende e cai), Sow (o braço que varre), Pao (o que sobe), Kam (a palma que esmaga).
// O contrário do Guerreiro das Chamas: nada de pulinho nem de pressa. Ele anda como quem já sabe onde o rival vai cair, e a mão da frente fica aberta, medindo o espaço. As correntes dos pulsos estalam no fim de cada braço.
import { fases, cena, tombo, bracosDeCorrida, veste, VOADORA, MERGULHO, RASTEIRA } from './comum.js';
import * as K from './tecnicas.js';
import { vive, roda, soberba } from './vivos.js';
import { REMATES } from './remates.js';
import { CHEGA } from './chegadas.js';

const juntas = (az, el, r, c = 40, g = 40, d = 0) => ({ L: [az, el, r, c, g, 0, d], R: [az, el, r, c, g, 0, d] });
/** A mão da frente: palma em pé, no alto, a ponta dos dedos na linha dos olhos dele. A de trás: punho no quadril, armado. */
const PORTA = { L: [-4, 8, 0.72, 34, 74, 0, -46], dL: 'palma' }, QUADRIL = { R: [30, -46, 0.5, 40, 6], mR: 1 }, GUARDADO = { L: [28, -44, 0.5, 40, 6], mL: 1 };
const LARGO = { pE: [0.17, 0.1, 16, 0, 9], pD: [0.18, -0.1, 28, 0, 9] };
/** A veste: base média-larga, corpo de pé, a mão que não bate volta ao quadril. */
const CL = { h: 0.83, z: 0.38, x: 0.1, i: 5, t: 7, E: { ...GUARDADO, sL: 2 }, D: { ...QUADRIL, sR: 2 }, aE: [18, -34, 0.46, 30, 20], aD: [24, -40, 0.46, 34, 10] };
const GUARDA = { q: [0, 0.845, -0.01], qr: [4, -36, 0], t: [4, 12, 0], c: [3, 0, 0], ...PORTA, ...QUADRIL, sL: 5, sR: 2, pE: [0.1, 0.33, 4, 0, 12], pD: [0.13, -0.29, 46, 6, 14] };

/** O braço que varre (sow choi): reto, de fora para dentro, com a cintura inteira atrás dele. `el`: altura em cada quadro; `op`: opções. */
const varre = (op, [e0, e1, e2], baixo = 0) => fases({ membro: 'Right', alvo: 'cabeca', arco: { incl: 0.16, de: -2.1, ate: 1.3, raio: 1.9, alto: 1.5 }, ...op },
  [0, { q: [-0.01, 0.82 - baixo * 0.4, -0.04], qr: [6, -46, 0], t: [8, -4, 0], ...PORTA, R: [44, -30, 0.7, 50, 10], mR: 1, pE: [0.1, 0.32, 2, 0, 12], pD: [0.13, -0.3, 48, 6, 14] }],
  [0.56, { q: [0.01, 0.8 - baixo, 0], qr: [6 + 14 * baixo, -52, 2], t: [8 + 30 * baixo, -26, 4], c: [2, 10, 0], L: [-6, 6, 0.86, 34, 74, 0, -46], dL: 'palma', R: [104, e0, 0.93, 60, 30], mR: 1, sR: 10, pE: [0.1, 0.4, 2, 0, 14, 0.02], pD: [0.13, -0.3, 48, 16, 14] }],
  [1, { q: [0.03, 0.78 - baixo, 0.16], qr: [8 + 14 * baixo, 22, 2], t: [8 + 30 * baixo, 22, 4], c: [2, -8, 2], ...GUARDADO, R: [6, e1, 0.985, 66, 40], mR: 1, sR: 16, pE: [0.1, 0.5, 2, 0, 18], pD: [0.11, -0.32, 6, 52, 2] }],
  [2, { q: [0.04, 0.78 - baixo, 0.17], qr: [8 + 14 * baixo, 40, 2], t: [9 + 30 * baixo, 34, 4], c: [2, -14, 2], ...GUARDADO, R: [-50, e2, 0.92, 72, 50], mR: 1, sR: 14, pE: [0.1, 0.5, 2, 0, 18], pD: [0.11, -0.32, 0, 56, 0] }],
  [2.46, { q: [0.01, 0.82, 0.06], qr: [5, -8, 0], t: [6, 16, 0], L: [4, -10, 0.62, 40, 50], R: [-10, -20, 0.6, 50, 30], pE: [0.1, 0.4, 3, 0, 13], pD: [0.13, -0.3, 30, 26, 10] }], [3, {}]);
/** O antebraço que desaba (Coroa de Eclipse): o braço sobe inteiro por trás, o halo acende, e o peso todo cai pelo braçal. */
const coroa = (op) => fases({ membro: 'Right', alvo: 'cabeca', forte: true, chao: 1.9, arco: { incl: 1.35, de: 2.1, ate: -0.8, raio: 1.9, alto: 1.4 }, ...op },
  [0, { q: [0, 0.8, -0.03], qr: [6, -44, 0], t: [10, -4, 0], ...PORTA, R: [40, -44, 0.76, 40, 10], mR: 1, pE: [0.1, 0.3, 2, 0, 14], pD: [0.13, -0.3, 46, 4, 16] }],
  [0.34, { q: [0, 0.88, -0.07], qr: [-2, -56, 0], t: [-6, -26, 0], c: [-4, 12, 0], L: [-8, 16, 0.88, 34, 74, 0, -46], dL: 'palma', R: [140, 10, 0.94, 60, 0], mR: 1, sR: 12, pE: [0.1, 0.32, 4, 0, 10], pD: [0.13, -0.28, 48, 14, 12] }],
  [0.68, { q: [0, 0.95, -0.05], qr: [-12, -34, 0], t: [-16, -10, 0], c: [2, 4, 0], L: [-10, 20, 0.86, 34, 74, 0, -46], dL: 'palma', R: [14, 84, 0.94, 30, 0], mR: 1, sR: 22, pE: { ar: [6, -52, 0.8], ponta: 10, j: 8 }, pD: [0.12, -0.22, 40, 34, 4] }],
  [1, { q: [0.03, 0.66, 0.2], qr: [22, 12, 0], t: [28, 20, 0], c: [-18, -4, 0], ...GUARDADO, R: [-20, 4, 0.62, 30, 84], mR: 1, sR: 8, pE: [0.12, 0.54, 4, 0, 24], pD: [0.12, -0.34, 16, 54, 8] }],
  [2, { q: [0.03, 0.56, 0.2], qr: [28, 14, 0], t: [38, 22, 0], c: [-24, -4, 0], ...GUARDADO, R: [-22, -38, 0.66, 30, 84], mR: 1, pE: [0.12, 0.54, 4, 0, 30], pD: [0.12, -0.34, 14, 60, 8] }],
  [2.45, { q: [0.01, 0.74, 0.1], qr: [14, -10, 0], t: [18, 12, 0], c: [-6, 0, 0], L: [0, -14, 0.6, 40, 50], R: [6, -44, 0.66, 36, 30], pE: [0.11, 0.42, 3, 0, 18], pD: [0.13, -0.3, 32, 26, 14] }], [3, {}]);

export default {
  remate: REMATES.eclipse, chegada: CHEGA.eclipse,
  massa: 1.3, sobra: 1.05, mola: [3.6, 0.36], passoT: 0.165, passoAlto: 0.045,
  aperta: [0.6, 1],
  guarda: GUARDA,
  parado: { q: [0, 0.965, 0], qr: [-3, -4, 0], t: [-3, 2, 0], c: [4, 0, 0], ...juntas(30, -62, 0.88, 56, 30), mL: 0.75, mR: 0.75, sL: 3, sR: 3, ...LARGO },
  respira: vive(soberba, roda),
  // passo firme, sem quicar: o pé pisa inteiro e o corpo quase não sobe
  passada: { curta: 1.12, longa: 2.7, apoio: 0.36, alto: 0.26, quica: 0.03, voo: 0.035, rebola: 0.022, gira: 11, tronco: 17, agacha: 0.9, base: 0.06, joelho: 6, anda: { base: 0.055, joelho: 5, agacha: 0.95, rebola: 0.024, gira: 9, inclina: 0 }, ronda: { base: 0.08, joelho: 8, agacha: 0.88, alto: 0.03 },
    bracos: bracosDeCorrida({ anda: [{ a: -16, f: 12, o: 17, i: 4, m: 0.8 }, { a: 17, f: 20, o: 15, i: 10, m: 0.8 }], corre: [{ a: -46, f: 60, o: 22, i: 2, g: 8 }, { a: 28, f: 82, o: 18, i: 14, g: 14, s: 5 }], guarda: 1.3 }) },
  sobe: { ...juntas(40, 0, 0.74, 50, 40) }, desce: { ...juntas(80, 18, 0.9, 56, 10), mL: 0.2, mR: 0.2 },
  acoes: {
    // Chicotada de Corrente Curta — gwa choi: o dorso do punho da frente sai do ombro de trás e cai, com a corrente estalando na ponta
    chicote: fases({ membro: 'Left', alvo: 'cabeca', corrente: 0.75, arco: { incl: 0.5, de: -1.7, ate: 1.1, raio: 1.75, alto: 1.6 } },
      [0, { q: [0, 0.83, -0.03], qr: [4, -46, 0], t: [6, -8, 0], L: [-34, 4, 0.5, 80, 70], mL: 1, ...QUADRIL, pE: [0.1, 0.33, 2, 0, 11], pD: [0.13, -0.28, 46, 8, 13] }],
      [0.54, { q: [0, 0.82, 0.03], qr: [5, -62, 0], t: [6, -26, 0], c: [2, 14, 0], L: [-72, 26, 0.46, 96, 80], mL: 1, ...QUADRIL, sL: 14, pE: [0.1, 0.4, 2, 0, 12, 0.03], pD: [0.13, -0.28, 48, 14, 12] }],
      [1, { q: [0.02, 0.8, 0.14], qr: [5, -30, 2], t: [6, 6, 2], c: [2, -4, 0], L: [2, 11, 0.98, 54, 0], mL: 1, ...QUADRIL, sL: 14, pE: [0.1, 0.49, 6, 0, 15], pD: [0.12, -0.28, 44, 28, 8] }],
      [2, { q: [0.02, 0.79, 0.14], qr: [6, -20, 2], t: [8, 14, 3], c: [2, -8, 0], L: [30, -14, 0.95, 50, -10], mL: 1, ...QUADRIL, sL: 8, pE: [0.1, 0.49, 8, 0, 16], pD: [0.12, -0.28, 40, 28, 8] }],
      [2.45, { q: [0, 0.83, 0.05], qr: [4, -34, 0], t: [5, 10, 0], L: [8, -4, 0.68, 40, 50], mL: 0.6, ...QUADRIL, pE: [0.1, 0.38, 4, 0, 12], pD: [0.13, -0.29, 44, 16, 12] }], [3, {}]),
    // Palma de Eclipse — a palma de trás sai do quadril em linha reta, e o sol do peito acende junto
    palma: K.comMao(K.direto(CL, { op: { alvo: 'peito', estoura: 0.55 }, 1: { R: [2, -10, 0.56, 40, 60] }, 2: { R: [-20, 0, 0.97, 44, 76] }, 3: { R: [-22, 0, 0.95, 44, 76] } }), 'R', 'palma'),
    // Selo Solar — kam choi: o braço faz a roda inteira por cima e a palma esmaga o peito para baixo; o selo fica gravado no chão
    selo: K.comMao(K.martelo(CL, { op: { alvo: 'peito', chao: 1.1 }, 1: { R: [70, 70, 0.9, 50, 0], L: [-6, 10, 0.86, 34, 74, 0, -46], mL: undefined, dL: 'palma' }, 2: { R: [-12, 2, 0.93, 40, 20] }, 3: { R: [-14, -34, 0.94, 40, 20], q: [0.03, 0.68, 0.2] } }), 'R', 'palma', [0, -20, -62, -70, -20]),
    // Varredura de Cinzas — meia-volta rente ao chão: a perna de trás arrasta uma saia de cinza acesa
    varredura: veste(RASTEIRA, { forte: false }, { q: [0, 0.68, -0.02], t: [22, 0, 0], ...PORTA, R: [60, -20, 0.8, 50, 30] }, { q: [0.05, 0.47, -0.02], t: [24, -10, 0], L: { chao: [0.32, 0.36], c: 40 }, R: [100, 14, 0.92, 50, 30] }, { q: [0.05, 0.45, 0], t: [24, -20, 4], R: [110, 20, 0.92, 50, 30] }, { q: [0.05, 0.47, 0], t: [24, -30, 4], R: [112, 16, 0.92, 50, 30] }),
    // Sola de Basalto — o empurrão de sola: planta o pé no peito e devolve o rival para as brasas
    sola: K.teep(CL, { el: 2 }),
    // Coluna de Fogo Negro — o giro de costas, com o corpo inteiro na linha do calcanhar
    giro: K.costas(CL, { el: 6 }),
    // Braço de Ferro — sow choi: o braço reto que ceifa a cabeça
    ceifa: varre({}, [10, 8, 2]),
    // Aurora — pao choi: o braço comprido sobe reto do chão e o levanta
    aurora: K.uper(CL, { op: { solto: true, corrente: 0.6 }, 1: { R: [30, -72, 0.9, 40, -20] }, 2: { R: [-8, 12, 0.93, 16, -76] }, 3: { R: [-6, 72, 0.96, 10, -80] } }),
    joelho: K.joelhada(CL, { op: { perto: 0.24 } }), cotovelo: K.cotovelada(CL, { op: { perto: 0.24 } }),
    // Coroa de Eclipse
    coroa: coroa(),
    // Cruz de Correntes — os dois punhos se cruzam no peito e abrem num X, com as duas correntes
    cruz: fases({ membro: 'Ambos', alvo: 'cabeca', forte: true, corrente: 0.9, arco: { incl: 0.6, de: -1.5, ate: 1.4, raio: 1.75, alto: 1.5, dobro: true } },
      [0, { q: [0, 0.82, -0.04], qr: [6, -20, 0], t: [10, 4, 0], ...juntas(-24, -10, 0.48, 60, 60), mL: 1, mR: 1 }],
      [0.6, { q: [0, 0.78, -0.02], qr: [10, -10, 0], t: [18, 2, 0], c: [-4, 0, 0], L: [-64, 6, 0.48, 92, 70], R: [-60, -8, 0.48, 92, 70], mL: 1, mR: 1, sL: 16, sR: 16, pE: [0.12, 0.36, 4, 0, 18], pD: [0.14, -0.3, 36, 14, 16] }],
      [1, { q: [0, 0.82, 0.18], qr: [0, -6, 0], t: [-2, 0, 0], c: [-4, 0, 0], ...juntas(10, 12, 0.97, 56, 0), mL: 1, mR: 1, sL: 14, sR: 14, pE: [0.12, 0.5, 4, 0, 16], pD: [0.13, -0.32, 22, 42, 6] }],
      [2, { q: [0, 0.83, 0.17], qr: [-4, -6, 0], t: [-10, 0, 0], c: [-8, 0, 0], ...juntas(72, 4, 0.95, 56, -10), mL: 1, mR: 1, sL: 10, sR: 10, pE: [0.12, 0.5, 4, 0, 14], pD: [0.13, -0.32, 22, 42, 6] }],
      [2.46, { q: [0, 0.83, 0.06], qr: [3, -24, 0], t: [3, 6, 0], L: [14, -6, 0.74, 40, 40], R: [34, -30, 0.62, 40, 20], mL: 0.8, mR: 1, pE: [0.11, 0.4, 4, 0, 13], pD: [0.13, -0.3, 40, 18, 12] }], [3, {}]),
    // Corrente Solar — a direita roda a corrente por cima da cabeça e a manda até onde o braço não chega
    corrente: fases({ membro: 'Right', alvo: 'peito', forte: true, corrente: 2.1, arco: { incl: 0.12, de: -2.6, ate: 0.9, raio: 2.7, alto: 1.5 } },
      [0, { q: [0, 0.83, -0.03], qr: [4, -44, 0], t: [6, -4, 0], ...PORTA, R: [50, -20, 0.8, 50, 10], mR: 1 }],
      [0.3, { q: [0, 0.86, -0.06], qr: [0, -40, 0], t: [0, -14, 2], c: [2, 8, 0], ...PORTA, R: [100, 50, 0.9, 70, 0], mR: 1, sR: 16, pE: [0.1, 0.33, 4, 0, 10], pD: [0.13, -0.3, 48, 10, 12] }],
      [0.56, { q: [0, 0.88, -0.05], qr: [-2, -34, 0], t: [-4, -10, -4], c: [4, 4, 0], ...PORTA, R: [-60, 78, 0.8, 90, 0], mR: 1, sR: 20, pE: [0.1, 0.34, 4, 0, 9], pD: [0.13, -0.29, 46, 16, 10] }],
      [0.76, { q: [0, 0.84, -0.02], qr: [2, -46, 0], t: [4, -24, 4], c: [2, 10, 0], L: [-6, 8, 0.88, 34, 74, 0, -46], dL: 'palma', R: [120, 24, 0.94, 60, 20], mR: 1, sR: 14, pE: [0.1, 0.4, 2, 0, 12, 0.03], pD: [0.13, -0.3, 48, 18, 12] }],
      [1, { q: [0.03, 0.78, 0.18], qr: [8, 24, 2], t: [10, 22, 4], c: [0, -8, 0], ...GUARDADO, R: [-6, 4, 0.985, 60, 40], mR: 1, sR: 18, pE: [0.1, 0.52, 2, 0, 18], pD: [0.11, -0.33, 4, 54, 0] }],
      [2, { q: [0.03, 0.78, 0.18], qr: [8, 36, 2], t: [10, 30, 4], c: [0, -12, 0], ...GUARDADO, R: [-36, 0, 0.95, 66, 50], mR: 1, sR: 14, pE: [0.1, 0.52, 2, 0, 18], pD: [0.11, -0.33, 0, 56, 0] }],
      [2.46, { q: [0.01, 0.82, 0.07], qr: [5, -6, 0], t: [6, 14, 0], L: [4, -12, 0.62, 40, 50], R: [-6, -26, 0.6, 50, 30], pE: [0.1, 0.41, 3, 0, 13], pD: [0.13, -0.3, 30, 26, 10] }], [3, {}]),
    // Grilhão Baixo — a mesma ceifa na altura do joelho, com a corrente rente ao piso: enrola as pernas e puxa
    grilhao: varre({ forte: true, corrente: 1.1, alvo: 'perna', arco: { incl: -0.06, de: -2.2, ate: 1.4, raio: 2.1, alto: 0.7 } }, [-30, -34, -36], 0.16),
    // Moinho do Eclipse — gwa, sow, gwa: três braços seguidos no mesmo giro de cintura, e a palma que esmaga
    moinho: fases({ membro: 'Right', alvo: 'cabeca', forte: true, chao: 1.3, corrente: 0.6, arco: { incl: 1.2, de: 2, ate: -0.6, raio: 1.8, alto: 1.4 }, antes: [[0.26, { membro: 'Left', alvo: 'cabeca', dano: 0.18, arco: { incl: 0.5, de: -1.7, ate: 1.1, raio: 1.7, alto: 1.6 } }], [0.5, { membro: 'Right', alvo: 'cabeca', dano: 0.18, arco: { incl: 0.16, de: -2, ate: 1.3, raio: 1.8, alto: 1.5 } }], [0.72, { membro: 'Left', alvo: 'cabeca', dano: 0.18, arco: { incl: 0.4, de: -1.7, ate: 1.2, raio: 1.7, alto: 1.5 } }]] },
      [0, { q: [0, 0.82, 0], qr: [5, -56, 0], t: [7, -20, 0], L: [-64, 20, 0.48, 92, 80], mL: 1, ...QUADRIL }],
      [0.26, { q: [0.02, 0.8, 0.1], qr: [5, -28, 0], t: [6, 6, 0], L: [2, 11, 0.98, 54, 0], mL: 1, R: [90, 4, 0.9, 60, 30], mR: 1, sL: 14, pE: [0.1, 0.46, 4, 0, 14], pD: [0.13, -0.28, 44, 26, 8] }],
      [0.5, { q: [0.03, 0.79, 0.14], qr: [7, 22, 2], t: [8, 22, 3], L: [70, -20, 0.8, 56, 20], mL: 1, R: [4, 9, 0.98, 66, 40], mR: 1, sR: 16, pE: [0.1, 0.48, 3, 0, 16], pD: [0.11, -0.3, 10, 48, 4] }],
      [0.72, { q: [0.01, 0.8, 0.16], qr: [6, -30, 0], t: [7, -8, 0], L: [-2, 10, 0.97, 60, 20], mL: 1, R: [110, 30, 0.92, 60, 10], mR: 1, sL: 14, pE: [0.1, 0.48, 3, 0, 16], pD: [0.13, -0.29, 40, 26, 10] }],
      [0.86, { q: [0.01, 0.9, 0.14], qr: [-6, -20, 0], t: [-8, -6, 0], ...GUARDADO, R: [20, 82, 0.93, 40, 0], dR: 'palma', sR: 20, pE: [0.1, 0.48, 3, 6, 10], pD: [0.12, -0.26, 36, 38, 6] }],
      [1, { q: [0.03, 0.7, 0.24], qr: [18, 14, 0], t: [18, 22, 0], c: [-10, -4, 0], ...GUARDADO, R: [-12, 2, 0.94, 40, 20, 0, -60], dR: 'palma', sR: 8, pE: [0.11, 0.56, 3, 0, 22], pD: [0.12, -0.33, 10, 54, 4] }],
      [2, { q: [0.03, 0.62, 0.24], qr: [24, 18, 0], t: [28, 24, 0], c: [-18, -4, 0], ...GUARDADO, R: [-14, -36, 0.94, 40, 20, 0, -68], dR: 'palma', pE: [0.11, 0.56, 3, 0, 26], pD: [0.12, -0.33, 8, 58, 4] }],
      [2.45, { q: [0.01, 0.78, 0.1], qr: [10, -10, 0], t: [12, 12, 0], L: [0, -14, 0.6, 40, 50], R: [4, -34, 0.62, 36, 30], pE: [0.11, 0.42, 3, 0, 16], pD: [0.13, -0.3, 32, 26, 12] }], [3, {}]),
    // Marcha do Sol Negro — três passos largos e a ceifa em corrida, com o ombro do dragão à frente
    marcha: fases({ membro: 'Right', alvo: 'peito', forte: true, corre: true, corrente: 0.9, arco: { incl: 0.14, de: -2.2, ate: 1.2, raio: 1.95, alto: 1.4 } },
      [0, { q: [0, 0.82, 0.04], qr: [10, -40, 0], t: [12, 0, 0], L: [-30, -20, 0.5, 80, 50], ...QUADRIL }],
      [0.6, { q: [0, 0.78, 0.1], qr: [14, -58, 0], t: [12, -24, 0], c: [-4, 12, 0], L: [-40, -20, 0.5, 86, 50], mL: 1, R: [112, 0, 0.93, 60, 20], mR: 1, sL: 12, sR: 8, pE: [0.08, 0.42, 0, 12, 16], pD: [0.1, -0.42, 40, 50, 6] }],
      [1, { q: [0.02, 0.78, 0.38], qr: [12, 22, 0], t: [12, 24, 2], c: [-4, -8, 0], ...GUARDADO, R: [-2, 5, 0.985, 66, 40], mR: 1, sR: 18, pE: [0.08, 0.72, 2, 0, 18], pD: { ar: [172, -46, 0.95], ponta: 46, j: 6 } }],
      [2, { q: [0.02, 0.77, 0.4], qr: [12, 42, 0], t: [14, 34, 2], c: [-4, -14, 0], ...GUARDADO, R: [-52, 0, 0.93, 70, 50], mR: 1, sR: 14, pE: [0.08, 0.72, 2, 0, 20], pD: { ar: [172, -58, 0.94], ponta: 44, j: 6 } }],
      [2.46, { q: [0, 0.82, 0.12], qr: [5, -8, 0], t: [7, 14, 0], L: [4, -10, 0.62, 40, 50], R: [-6, -24, 0.6, 50, 30], pE: [0.1, 0.44, 3, 0, 13], pD: [0.13, -0.32, 34, 30, 10] }], [3, {}]),
    voadora: K.voaLateral(CL),
    // Poente — cai do céu com o antebraço em brasa e abre a cratera
    poente: veste(MERGULHO, { chao: 2.1 }, { L: [30, 0, 0.7, 50, 30], R: [40, 30, 0.8, 50, 10] }, { L: [10, 20, 0.88, 34, 70, 0, -46], dL: 'palma', R: [20, 84, 0.94, 30, 0], sR: 20 }, { L: [14, 10, 0.88, 34, 70, 0, -46], dL: 'palma', R: [10, 72, 0.94, 30, 10], sR: 18 }, { ...GUARDADO, R: [-14, -44, 0.68, 30, 84] }, { ...GUARDADO, R: [-14, -50, 0.68, 30, 84] }, { L: [30, -30, 0.7, 40, 20], R: [-4, -46, 0.7, 34, 60] }),

    // ---------- Colapso Solar ----------
    // Q0–14 arranca o eclipse do peito e o ergue na palma; segura o sol no alto enquanto ele puxa, com o peso no quadril e o braço tremendo; Q48 as duas mãos o puxam para baixo, e ele cai. Quem fere é `passoColapso` (../lutador.js)
    habilidade: fases({ membro: 'Right', forte: true, mira: false },
      [0, { q: [0, 0.82, -0.02], qr: [6, -24, 0], t: [12, -4, 0], c: [12, 0, 0], L: [-20, -10, 0.5, 60, 60], dL: 'ameaca', R: [-34, -4, 0.36, 56, 60, 0, -30], dR: 'ameaca', sR: 8, pE: [0.13, 0.26, 8, 0, 16], pD: [0.15, -0.26, 34, 4, 16] }],
      [0.5, { q: [0, 0.86, -0.05], qr: [-4, -20, 0], t: [-8, -10, 0], c: [-8, 6, 0], L: [-4, 0, 0.74, 50, 60, 0, -40], dL: 'palma', R: [10, 40, 0.6, 50, 0, 0, -50], dR: 'palma', sR: 16, pE: [0.14, 0.32, 6, 0, 14], pD: [0.17, -0.28, 32, 6, 14] }],
      [0.92, { q: [0, 0.94, -0.06], qr: [-10, -14, 2], t: [-18, -8, 4], c: [-22, 6, 0], olho: 0.4, L: [38, -36, 0.84, 60, 30], dL: 'ameaca', sL: 6, R: [6, 84, 0.985, 30, 0, 0, -70], dR: 'palma', sR: 24, pE: [0.16, 0.34, 6, 0, 10], pD: [0.18, -0.28, 28, 8, 12] }, 1],
      [1.3, { q: [0, 0.87, -0.07], qr: [-8, -10, 2], t: [-17, -6, 4], c: [-18, 4, 0], olho: 0.6, L: [46, -40, 0.86, 60, 30], dL: 'ameaca', sL: 10, R: [4, 82, 0.96, 30, 0, 0, -72], dR: 'palma', sR: 22, pE: [0.18, 0.36, 8, 0, 14], pD: [0.2, -0.3, 28, 6, 16] }],
      [1.76, { q: [0, 0.89, -0.07], qr: [-9, -8, 2], t: [-19, -4, 4], c: [-20, 2, 0], olho: 0.6, L: [40, -20, 0.8, 60, 20], dL: 'ameaca', sL: 12, R: [4, 84, 0.97, 30, 0, 0, -72], dR: 'palma', sR: 24, pE: [0.18, 0.36, 8, 0, 13], pD: [0.2, -0.3, 28, 6, 15] }],
      [1.86, { q: [0, 0.92, 0.02], qr: [-4, 0, 0], t: [-10, 0, 0], c: [-10, 0, 0], ...juntas(8, 64, 0.9, 50, 20), mL: 0.9, mR: 0.9, sL: 22, sR: 22, pE: [0.18, 0.38, 6, 0, 10], pD: [0.18, -0.3, 22, 26, 6] }, 1],
      [2.02, { q: [0, 0.62, 0.12], qr: [26, 0, 0], t: [34, 0, 0], c: [-18, 0, 0], ...juntas(26, -46, 0.88, 60, 50), mL: 1, mR: 1, sL: 4, sR: 4, pE: [0.2, 0.42, 8, 0, 26], pD: [0.18, -0.36, 20, 48, 10] }, 1],
      [2.42, { q: [0, 0.63, 0.11], qr: [25, 0, 0], t: [32, 0, 0], c: [-26, 0, 0], olho: 0.5, ...juntas(30, -44, 0.88, 60, 50), mL: 1, mR: 1, sL: 4, sR: 4, pE: [0.2, 0.42, 8, 0, 25], pD: [0.18, -0.36, 20, 46, 10] }], [3, {}]),

    // ---------- defesa ----------
    // Orbe do Eclipse: ele não encolhe. A palma da frente segura o sol, a outra mão a firma pelo pulso, e o halo faz o resto
    defesa: cena(Infinity, { anda: true, rapido: 44 }, [0, { q: [0, 0.83, -0.06], qr: [4, -30, 0], t: [4, 8, 0], c: [6, 2, 0], L: [-10, 10, 0.78, 40, 70, 0, -62], dL: 'palma', R: [-26, 2, 0.5, 50, 60, 0, -40], dR: 'palma', sL: 12, sR: 10, pE: [0.12, 0.3, 4, 0, 14], pD: [0.15, -0.3, 46, 10, 16] }]),
    // Passo de Cinza: de pé, quase sem mexer as pernas, os braços abertos ao longo do corpo — quem anda é a fumaça
    esquiva: cena(0.37, { solto: true, rapido: 50 }, [0, { q: [0, 0.84, 0.04], qr: [12, -16, 0], t: [8, 4, 0], c: [-6, 0, 0], ...juntas(60, -44, 0.86, 56, 10, -20), dL: 'aberta', dR: 'aberta', pE: [0.08, 0.26, 0, 26, 12], pD: [0.1, -0.26, 26, 40, 8] }], [0.24, { q: [0, 0.82, 0.03], qr: [8, -26, 0], t: [6, 8, 0], L: [14, -10, 0.74, 40, 40], dL: 'palma', R: [40, -44, 0.64, 44, 10], pE: [0.1, 0.36, 2, 0, 14], pD: [0.13, -0.3, 40, 26, 10] }], [0.37, {}]),
    esquivaTras: cena(0.37, { solto: true, rapido: 50 }, [0, { q: [0, 0.86, -0.08], qr: [-6, -30, 0], t: [-2, 8, 0], c: [6, 0, 0], L: [6, 2, 0.84, 36, 70, 0, -50], dL: 'palma', R: [70, -40, 0.86, 56, 10, 0, -20], dR: 'aberta', pE: [0.09, 0.34, 2, 10, 6], pD: [0.13, -0.28, 40, 30, 8] }], [0.24, { q: [0, 0.83, -0.05], qr: [3, -34, 0], t: [4, 10, 0], ...PORTA, R: [40, -44, 0.62, 44, 10], pE: [0.1, 0.35, 3, 0, 12], pD: [0.13, -0.32, 46, 12, 15] }], [0.37, {}]),
    tombo: tombo({ dur: 1.36, rapido: 24, peso: 0.7, punho: 0.4 },
      [0, { q: [0, 0.8, -0.1], qr: [-22, 0, 0], t: [-12, 6, 0], c: [-16, 0, 0], olho: 0, L: [54, 8, 0.86, 50, 20], R: [60, 0, 0.86, 50, 20], pE: { ar: [8, -54, 0.88], ponta: 10, j: 8 }, pD: { ar: [8, -66, 0.84], ponta: 10, j: 8 } }],
      [0.12, { q: [0, 0.46, -0.24], qr: [-56, 0, 0], t: [-6, 0, 0], c: [2, 0, 0], olho: 0, L: [74, -8, 0.88, 40, 30], R: [78, -12, 0.88, 40, 30], fL: 1, fR: 1, pE: { ar: [10, 2, 0.88], ponta: 16, j: 10 }, pD: { ar: [10, -14, 0.82], ponta: 16, j: 10 } }],
      [0.22, { q: [0, 0.02, -0.22], qr: [-85, 0, 0], t: [5, 0, 0], c: [17, 0, 0], olho: 0, L: [84, -20, 0.92, 24, 60], R: [86, -26, 0.92, 24, 60], fL: 1, fR: 1, pE: { ar: [10, 30, 0.84], ponta: 18, j: 12 }, pD: { ar: [10, 20, 0.8], ponta: 18, j: 12 } }, 1]),

    // ---------- Correntes do Eclipse ----------
    // dispara as duas correntes, elas dão a volta nele; ele as recolhe, gira a cintura e o põe onde o chão está queimando
    agarrar: cena(0.76, { acerto: [0.217, 0.35], membro: 'Ambos', alvo: 'peito', forte: true },
      [0, { q: [0, 0.82, -0.02], qr: [6, -30, 0], t: [8, 0, 0], ...juntas(20, -36, 0.5, 50, 20), mL: 1, mR: 1 }],
      [0.12, { q: [0, 0.8, -0.08], qr: [2, -40, 0], t: [0, -14, 0], c: [0, 8, 0], L: [40, -10, 0.6, 70, 20], R: [80, -10, 0.8, 60, 20], mL: 1, mR: 1, sL: 8, sR: 8, pE: [0.1, 0.32, 2, 4, 14], pD: [0.14, -0.3, 46, 8, 16] }],
      [0.217, { q: [0, 0.8, 0.16], qr: [8, 0, 0], t: [10, 4, 0], c: [-2, 0, 0], L: [2, 5, 0.985, 50, 50], R: [-4, 5, 0.985, 50, 50], dL: 'ameaca', dR: 'ameaca', sL: 14, sR: 14, pE: [0.11, 0.48, 3, 0, 17], pD: [0.13, -0.32, 18, 44, 6] }, 1],
      [0.42, { q: [0, 0.8, 0.04], qr: [2, -10, 0], t: [2, 2, 0], ...juntas(20, -16, 0.62, 60, 40), mL: 1, mR: 1, sL: 8, sR: 8, pE: [0.12, 0.38, 4, 0, 16], pD: [0.14, -0.3, 34, 14, 16] }], [0.76, {}]),
    arremessar: cena(1.24, { solta: 0.92 },
      [0, { q: [0, 0.8, 0.14], qr: [8, 0, 0], t: [10, 2, 0], ...juntas(0, 5, 0.97, 50, 50), mL: 1, mR: 1, pE: [0.12, 0.46, 3, 0, 17], pD: [0.14, -0.32, 22, 40, 8] }],
      [0.2, { q: [0, 0.74, -0.12], qr: [-8, 0, 0], t: [-10, 0, 0], c: [4, 0, 0], ...juntas(16, -4, 0.7, 66, 60), mL: 1, mR: 1, sL: 10, sR: 10, pE: [0.14, 0.32, 8, 0, 22], pD: [0.16, -0.28, 32, 6, 22] }, 1],
      [0.42, { q: [0, 0.72, -0.16], qr: [-10, 0, 0], t: [-14, 0, 0], c: [6, 0, 0], ...juntas(30, -22, 0.52, 74, 60), mL: 1, mR: 1, sL: 14, sR: 14, pE: [0.14, 0.28, 8, 0, 24], pD: [0.16, -0.3, 32, 4, 24] }],
      [0.6, { q: [0, 0.84, -0.04], qr: [-4, -40, 0], t: [-14, -20, 6], c: [-6, 14, 0], olho: 0.8, L: [-30, 40, 0.9, 50, 20], R: [30, 60, 0.92, 50, 20], mL: 1, mR: 1, sL: 18, sR: 18, pE: [0.14, 0.24, 8, 0, 12], pD: [0.16, -0.26, 40, 24, 12] }],
      [0.76, { q: [0, 0.9, 0], qr: [-10, -10, 0], t: [-18, 0, 0], c: [-2, 0, 0], ...juntas(-6, 78, 0.94, 40, 20), mL: 1, mR: 1, sL: 20, sR: 20, pE: [0.14, 0.24, 8, 14, 8], pD: [0.16, -0.24, 32, 30, 8] }],
      [0.92, { q: [0, 0.62, 0.16], qr: [26, 0, 0], t: [34, 0, 0], c: [-18, 0, 0], ...juntas(-8, -34, 0.96, 44, 40), mL: 1, mR: 1, sL: 8, sR: 8, pE: [0.15, 0.46, 6, 0, 28], pD: [0.16, -0.32, 22, 46, 14] }, 1],
      [1.06, { q: [0, 0.6, 0.15], qr: [28, 0, 0], t: [36, 0, 0], c: [-20, 0, 0], ...juntas(-6, -42, 0.95, 44, 40), mL: 1, mR: 1, pE: [0.15, 0.46, 6, 0, 29], pD: [0.16, -0.32, 22, 48, 14] }], [1.24, {}]),

    // Coroação: ele ergue o braço, o sol desce até a mão, a sombra o cobre e o anel acende atrás da cabeça (../provocacoes/eclipse.js)
    gesto_propria: cena(4.6, { aura: true },
      [0, { q: [0, 0.96, 0], qr: [-2, 0, 0], t: [-2, 0, 0], c: [4, 0, 0], ...juntas(30, -62, 0.88, 56, 30), mL: 0.7, mR: 0.7, ...LARGO }],
      [0.5, { q: [0, 0.94, 0], qr: [2, -8, 0], t: [6, -4, 0], c: [14, 0, 0], olho: 0.3, L: [40, -58, 0.88, 56, 20], mL: 0.6, R: [-6, -8, 0.6, 50, 0, 0, 20], dR: 'aberta', sR: 4, ...LARGO }],
      [1, { q: [0, 0.965, -0.01], qr: [-4, 0, 0], t: [-10, 0, 0], c: [-20, 0, 0], olho: 0, L: [54, -48, 0.9, 56, 10, 0, -10], dL: 'aberta', R: [8, 80, 0.96, 34, 0, 0, -20], dR: 'ameaca', sR: 22, ...LARGO }, 1],
      [2, { q: [0, 0.965, -0.02], qr: [-5, 0, 0], t: [-12, 0, 0], c: [-24, 0, 0], olho: 0, L: [60, -42, 0.9, 56, 10, 0, -10], dL: 'aberta', R: [6, 82, 0.965, 34, 0, 0, -20], dR: 'ameaca', sR: 24, ...LARGO }],
      [2.3, { q: [0, 0.88, 0.02], qr: [6, 0, 0], t: [10, 0, 0], c: [6, 0, 0], olho: 0.8, L: [40, -50, 0.86, 56, 20], mL: 1, R: [-30, -6, 0.44, 70, 50], mR: 1, sR: 10, pE: [0.18, 0.12, 16, 0, 14], pD: [0.19, -0.12, 28, 0, 14] }, 1],
      [2.7, { q: [0, 0.965, -0.02], qr: [-5, 0, 0], t: [-13, 0, 0], c: [-6, 0, 0], olho: 1, ...juntas(82, -6, 0.95, 60, -30, -20), dL: 'aberta', dR: 'aberta', sL: 10, sR: 10, ...LARGO }, 1],
      [3.9, { q: [0, 0.97, -0.02], qr: [-5, 0, 0], t: [-14, 0, 0], c: [-8, 0, 0], olho: 1, ...juntas(86, -2, 0.955, 60, -30, -20), dL: 'aberta', dR: 'aberta', sL: 12, sR: 12, ...LARGO }], [4.6, {}]),
    // vence: vira o rosto para o sol, deixa os braços caírem e fecha a mão devagar, apagando a brasa dela
    vitoria: cena(Infinity, { laco: [2.2, 5.4], mostra: 3.2 },
      [0, { q: [0, 0.94, 0], qr: [1, -14, 0], t: [2, 6, 0], ...PORTA, ...QUADRIL, ...LARGO }],
      [0.6, { q: [0, 0.96, 0], qr: [-2, -4, 0], t: [-4, 2, 0], c: [-8, 0, 0], olho: 0.2, L: [34, -60, 0.88, 56, 30], mL: 0.6, R: [-4, -4, 0.68, 46, -40, 0, 10], dR: 'aberta', sR: 4, ...LARGO }],
      [1.2, { q: [0, 0.96, 0], qr: [-2, -4, 0], t: [-2, 2, 0], c: [12, -4, 0], olho: 0, L: [34, -60, 0.88, 56, 30], mL: 0.6, R: [-6, -8, 0.64, 46, -50, 0, 14], dR: 'aberta', sR: 4, ...LARGO }],
      [1.6, { q: [0, 0.96, 0], qr: [-2, -4, 0], t: [-2, 2, 0], c: [12, -4, 0], olho: 0, L: [34, -60, 0.88, 56, 30], mL: 0.6, R: [-6, -8, 0.62, 46, -50, 0, 14], mR: 1, sR: 4, ...LARGO }, 1],
      [2.2, { q: [0, 0.97, 0], qr: [-4, 0, 0], t: [-8, 0, 0], c: [-6, 0, 0], olho: 0.8, ...juntas(34, -58, 0.88, 56, 30), mL: 0.9, mR: 0.9, sL: 6, sR: 6, ...LARGO }],
      [3.8, { q: [0, 0.965, 0], qr: [-3, 0, 0], t: [-5, 0, 0], c: [-3, 0, 3], olho: 0.8, ...juntas(33, -60, 0.88, 56, 30), mL: 0.9, mR: 0.9, sL: 3, sR: 3, ...LARGO }],
      [5.4, { q: [0, 0.97, 0], qr: [-4, 0, 0], t: [-8, 0, 0], c: [-6, 0, 0], olho: 0.8, ...juntas(34, -58, 0.88, 56, 30), mL: 0.9, mR: 0.9, sL: 6, sR: 6, ...LARGO }]),
  },
};
