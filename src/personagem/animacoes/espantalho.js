// ESPANTALHO DAS CINZAS — punho bêbado (Zui Quan) por cima de Pigua, os braços que chicoteiam: uma marionete com os fios frouxos. A cabeça tomba de lado, curiosa, os braços pendem mortos… e de repente estalam.
// O golpe nasce no quadril e chega à mão por último, como a ponta de um chicote: o braço vai solto, estica no impacto e cai outra vez. A direita dorme sempre perto do coldre.
// É cruel com quem luta: inclina a cabeça para ver doer, demora no que não precisa. Com o gato é outra pessoa: agacha, coça a orelha dele e conversa. Os gestos de carinho têm `afaga` ([começo, fim], em segundos): o gato vem até a mão; e `gato` ([[começo, fim, 'ombro' | 'colo' | 'perna'], …]): ele sobe no ombro, pula no colo ou se esfrega na perna (../companheiro.js).
// O revólver só sai do coldre quando a mão chega lá com a forma `revolver`, e volta quando ela a larga (../estopa.js).
import { fases, cena, tombo, bracosDeCorrida, veste, VOADORA, MERGULHO } from './comum.js';
import * as K from './tecnicas.js';
import { vive, marionete, pendurado } from './vivos.js';
import { REMATES } from './remates.js';
import { CHEGA } from './chegadas.js';

const D_ = { membro: 'Right' }, E_ = { membro: 'Left' };
const juntas = (az, el, r, c = 40, g = 40, p) => ({ L: [az, el, r, c, g, p], R: [az, el, r, c, g, p] });
/** A esquerda à frente, mole, com os dedos compridos virados para baixo; a direita junto do coldre. */
const TEIA = { L: [4, -18, 0.74, 50, 62, 0, 22], dL: 'solta', sL: 4 }, COLDRE = { R: [24, -58, 0.78, 72, 26, 0, 6], dR: 'solta', sR: 0 }, MOLE = { ...TEIA, ...COLDRE };
/** A cabeça tombada de quem acha graça. */
const CURIOSO = { c: [-1, 6, 13], olho: 0.85 };
const BC = { h: 0.875, z: 0.32, x: 0.09, i: 4, t: 10, E: TEIA, D: COLDRE, aE: [-20, -34, 0.6, 46, 62], aD: [30, -40, 0.62, 58, 44], fE: { dL: 'garra' }, fD: { dR: 'garra' } };
/** A mão no revólver, ainda no coldre; o braço esticado na mira; e a arma à altura do quadril, para o tambor inteiro. */
const NO_COLDRE = { R: [36, -64, 0.64, 86, 10, 0, 0], dR: 'revolver', sR: 6 }, MIRA = { R: [-3, 3, 0.965, 40, 2], dR: 'revolver', sR: 8 }, QUADRIL = { R: [14, -34, 0.62, 66, 4], dR: 'revolver', sR: 2 };
/** O cabo da foice fechado na direita. */
const CABO = { mR: 1 };
/** De pé fora da luta: pendurado pelos ombros, o peso numa perna só. */
const DE_PE = { q: [0.02, 0.955, -0.01], qr: [0, -8, 2], t: [4, 6, -4], c: [4, 4, 12], olho: 0.6, L: [18, -72, 0.95, 36, 34], R: [22, -68, 0.93, 46, 26], dL: 'solta', dR: 'solta', sL: 3, sR: 0, pE: [0.07, 0.09, 16, 0, 6], pD: [0.08, -0.06, 26, 4, 8] };
const PLANTADO = { pE: [0.13, 0.12, 14, 0, 9], pD: [0.14, -0.1, 24, 0, 9] };
/** Agachado ao lado do gato: um joelho quase no chão e a mão esquerda na cabeça dele. */
const AGACHA = { q: [0.03, 0.45, 0.02], qr: [18, 18, 6], t: [38, 20, 10], pE: [0.06, 0.24, 6, 0, 8], pD: [0.07, -0.26, 26, 60, 16], R: [30, -40, 0.7, 62, 40], dR: 'solta' };
const AFAGO = (az, el, r, d = 8) => ({ L: [az, el, r, 40, 80, 0, d], dL: 'afago', sL: 2 });

// ---------- as três cenas com o gato: cada uma começa em `t` e devolve os quadros-chave ----------
const BASE = { pE: [0.1, 0.08, 16, 0, 7], pD: [0.11, -0.08, 26, 2, 9] };
/** O braço esquerdo dobrado diante da barriga, com o gato em cima. */
const BERCO = { L: [-18, -42, 0.83, 62, -112, 0, 35], dL: 'afago', sL: 0 };
/** Colo: abre os braços, amortece o salto, aninha o gato no braço esquerdo e passa os dedos na bochecha dele; os dois encaram o rival. `n`: quantas passadas de mão; `mima(i)`: nessa ele olha para o gato, e não para o rival. */
const COLO = (t, n, mima = (i) => i < n * 0.3) => {
  const p = { ...DE_PE, ...BASE, q: [0.02, 0.94, -0.03], qr: [0, -6, 1], t: [-2, 4, -3], ...BERCO }, mao = (k) => ({ R: k ? [-19, -31, 0.5, 30, 17, -12, -1] : [-24, -31, 0.45, 23, 17, -3, 5], dR: k ? 'afago' : 'coca', sR: 4 });
  return [[t + 0.42, { ...DE_PE, ...BASE, q: [0, 0.9, 0.02], qr: [4, 0, 0], t: [16, 0, 0], c: [20, 6, 4], olho: 0, L: [40, -24, 0.9, 40, -84, 3, -2], R: [40, -26, 0.88, 40, -84, 3, -2], dL: 'aberta', dR: 'aberta', sL: 6, sR: 6 }], [t + 0.95, { ...DE_PE, ...BASE, q: [0, 0.88, 0.03], qr: [4, 0, 0], t: [18, 0, 0], c: [18, 4, 8], olho: 0, L: [34, -22, 0.9, 40, -88, 3, -2], R: [34, -24, 0.88, 40, -88, 3, -2], dL: 'aberta', dR: 'aberta', sL: 8, sR: 8 }],
    [t + 1.28, { ...p, q: [0, 0.9, -0.06], t: [-6, 2, 0], c: [18, -2, 6], olho: 0, L: [-16, -34, 0.76, 60, -100, 0, 20], dL: 'afago', R: [-16, -34, 0.76, 60, 20], dR: 'afago' }, 1], [t + 1.75, { ...p, t: [2, 2, -2], c: [22, -4, 10], olho: 0, ...mao(1) }], [t + 2.2, { ...p, t: [2, 2, -2], c: [22, -6, 12], olho: 0, ...mao(0) }],
    ...Array.from({ length: n }, (_, i) => [t + 2.7 + i * 0.5, { ...p, c: mima(i) ? [18, -6, 13 + (i % 2) * 5] : [0, 0, 14 + (i % 2) * 3], olho: mima(i) ? 0 : 1, ...mao((i + 1) % 2) }])];
};
/** Põe o gato no chão: o braço se abre e ele salta. */
const SOLTA = { ...DE_PE, ...BASE, q: [0, 0.92, 0.01], t: [12, 6, 0], c: [16, 12, 6], olho: 0, L: [16, -40, 0.88, 44, 0], dL: 'aberta', R: [24, -58, 0.88, 46, 26], dR: 'solta' };
/** Ombro: estende o antebraço direito de degrau, o gato sobe até o ombro e esfrega o rosto na bochecha dele; ele deita a cabeça e empurra de volta, de olhos fechados. */
const OMBRO = (t, n) => {
  const degrau = { R: [16, -44, 0.66, 40, 20, 0, 0], dR: 'aberta', sR: -4 }, p = { ...DE_PE, ...BASE, q: [0.03, 0.945, -0.01], qr: [0, -4, 0], t: [2, 2, 0], L: [16, -72, 0.95, 36, 34], dL: 'solta', R: [-24, -52, 0.62, 58, 30], dR: 'solta', sR: 6 };
  return [[t + 0.42, { ...DE_PE, ...BASE, q: [-0.03, 0.9, 0.02], qr: [2, -8, 0], t: [14, -10, 4], c: [20, -24, 0], olho: 0, L: [20, -70, 0.94, 36, 34], ...degrau }], [t + 1.02, { ...DE_PE, ...BASE, q: [-0.03, 0.9, 0.02], qr: [2, -8, 0], t: [14, -10, 4], c: [18, -26, 0], olho: 0, L: [20, -70, 0.94, 36, 34], ...degrau }], [t + 1.22, { ...DE_PE, ...BASE, q: [-0.03, 0.885, 0.02], qr: [2, -8, 0], t: [15, -10, 6], c: [16, -24, -4], olho: 0, L: [20, -70, 0.94, 36, 34], ...degrau, R: [16, -48, 0.66, 40, 20] }, 1],
    [t + 1.62, { ...p, q: [-0.02, 0.92, 0], c: [4, -6, -6], olho: 0 }], [t + 1.95, { ...p, c: [2, -8, -14], olho: 0 }], ...Array.from({ length: n }, (_, i) => [t + 2.3 + i * 0.75, { ...p, q: [i % 2 ? 0.02 : 0.035, 0.945, -0.01], c: i % 2 ? [0, -9, -7] : [4, -4, -15], olho: 0 }])];
};
/** Perna: fica de pé, mole, e a cabeça segue o gato, que dá a volta nele; a mão esquerda desce para a cauda escorregar entre os dedos. */
const PERNA = (t) => {
  const p = { ...DE_PE, q: [0, 0.95, 0], qr: [0, 0, 0], t: [6, 0, 0], L: [20, -76, 0.95, 36, 34], R: [24, -72, 0.93, 46, 26], dL: 'solta', dR: 'solta', olho: 0, pE: [0.12, 0.05, 14, 0, 7], pD: [0.13, -0.03, 20, 0, 8] };
  return [[t + 0.5, { ...p, t: [10, 6, 2], c: [26, 16, 4] }], [t + 1.1, { ...p, q: [0.02, 0.945, 0], t: [10, 8, 4], c: [26, 28, 8], L: [26, -72, 0.96, 36, 40], dL: 'afago' }], [t + 1.9, { ...p, q: [-0.02, 0.95, 0], t: [6, 14, 0], c: [20, 44, 4], L: [40, -70, 0.95, 36, 40], dL: 'afago' }], [t + 2.5, { ...p, t: [6, -10, 0], c: [20, -40, -4] }, 1], [t + 3.3, { ...p, q: [-0.03, 0.945, 0], t: [10, -8, -4], c: [26, -28, -8], R: [28, -70, 0.94, 46, 36], dR: 'afago' }], [t + 4.1, { ...p, t: [12, 0, 0], c: [28, 0, 6] }], [t + 4.9, { ...p, q: [0.02, 0.945, 0], t: [10, 8, 4], c: [26, 26, 10], L: [26, -72, 0.96, 36, 40], dL: 'afago' }], [t + 5.7, { ...p, t: [6, 12, 0], c: [18, 38, 10] }]];
};

export default {
  remate: REMATES.espantalho, chegada: CHEGA.espantalho,
  massa: 1.1, sobra: 1.6, mola: [4.2, 0.24], passoT: 0.17, passoAlto: 0.1,
  formas: {
    solta: { Index: [20, 34, 22, 6], Middle: [26, 40, 24, 1], Ring: [32, 44, 26, -4], Pinky: [36, 46, 28, -10], Thumb: [8, 22, 18, -22] }, // mão de pano: os dedos pendem, cada um num ponto
    garra: { Index: [-6, 46, 36, 12], Middle: [-4, 50, 38, 3], Ring: [-2, 48, 38, -7], Pinky: [2, 44, 34, -17], Thumb: [-8, 26, 28, 6] }, // gravetos em gancho
    fio: { Index: [26, 16, 10, 10], Middle: [38, 20, 12, 3], Ring: [30, 18, 12, -5], Pinky: [20, 16, 10, -14], Thumb: [12, 14, 10, -14] }, // quem segura os fios de um boneco
    afago: { Index: [14, 18, 12, 4], Middle: [16, 20, 12, 1], Ring: [18, 22, 14, -3], Pinky: [20, 24, 16, -7], Thumb: [14, 18, 12, -26] },
    coca: { Index: [8, 42, 30, 5], Middle: [14, 46, 32, 1], Ring: [20, 48, 34, -3], Pinky: [26, 50, 34, -8], Thumb: [16, 26, 20, -20] }, // coça com a ponta dos dedos
    dedo: { Index: [0, 4, 3, 2], Middle: [70, 76, 42, 0], Ring: [74, 78, 44, 0], Pinky: [76, 80, 46, 0], Thumb: [32, 38, 28, -48] },
  },
  guarda: { q: [0, 0.885, -0.03], qr: [3, -28, 0], t: [9, 7, 2], ...CURIOSO, ...MOLE, pE: [0.08, 0.27, 0, 0, 9], pD: [0.12, -0.26, 36, 8, 10] },
  parado: { ...DE_PE },
  // fora da luta, balança de leve como quem está pendurado; na luta, os ombros descem um de cada vez, a cabeça rola e os braços vão atrás
  respira: vive(pendurado, marionete),
  // anda solto: o joelho sobe demais, o pé cai e o corpo vem depois. Correndo, voa inclinado, com os braços para trás feito mangas ao vento
  passada: { curta: 1.36, longa: 3.05, apoio: 0.34, alto: 0.32, quica: 0.045, voo: 0.05, rebola: 0.05, gira: 13, tronco: 17, agacha: 0.92, base: 0.035, joelho: 10, calcanhar: 12, anda: { base: 0.03, joelho: 9, agacha: 0.95, rebola: 0.055, gira: 12, sobe: 0.03, alto: 0.16, calcanhar: 12 }, ronda: { base: 0.05, agacha: 0.91, joelho: 11, alto: 0.12 },
    bracos: bracosDeCorrida({ anda: [{ a: -20, f: 12, o: 12, i: 8, g: 20, m: 0.35 }, { a: 22, f: 26, o: 10, i: 16, g: 24, m: 0.35 }], corre: [{ a: -58, f: 18, o: 24, i: 2, g: 30, m: 0.3 }, { a: -14, f: 26, o: 20, i: 8, g: 30, m: 0.3 }], guarda: 3 }) },
  sobe: { L: [70, 6, 0.86, 50, 30], R: [70, 0, 0.86, 50, 30], c: [-6, 0, 10], pE: { ar: [6, -62, 0.84], ponta: 40 }, pD: { ar: [172, -70, 0.88], ponta: 44 } }, desce: { L: [82, 24, 0.92, 44, 30], R: [82, 30, 0.92, 44, 30], c: [8, 0, 10], pE: { ar: [6, -58, 0.84], ponta: 12 }, pD: { ar: [170, -78, 0.84], ponta: 16 } },
  acoes: {
    // Chicotada de Manga — o braço enrolado na barriga desenrola de baixo para cima e estala com as costas da mão; o ombro puxa, a mão chega por último
    chicote: fases({ ...E_, alvo: 'cabeca', arco: { incl: 0.75, de: -1.9, ate: 0.9, raio: 1.6, alto: 1.5 } },
      [0, { ...COLDRE, q: [0.02, 0.87, -0.04], qr: [6, -8, 0], t: [14, -20, 6], c: [-4, 24, 14], L: [-52, -38, 0.66, 40, 70, 0, 30], dL: 'solta', sL: 4, pE: [0.09, 0.24, 0, 0, 11], pD: [0.12, -0.26, 34, 6, 10] }],
      [0.58, { ...COLDRE, q: [0.02, 0.885, 0.03], qr: [4, -20, 0], t: [8, -6, 0], c: [-2, 14, 10], L: [-34, 14, 0.68, 62, 66, 0, 34], dL: 'solta', sL: 14, pE: [0.09, 0.32, -2, 0, 9, 0.03], pD: [0.12, -0.26, 40, 22, 9] }],
      [1, { ...COLDRE, q: [0.02, 0.86, 0.15], qr: [6, -36, 0], t: [13, 14, -5], c: [-6, 14, 15], L: [6, 8, 0.965, 44, 78, 0, -14], dL: 'aberta', sL: 12, pE: [0.09, 0.4, 0, 0, 12], pD: [0.12, -0.27, 46, 32, 8] }],
      [2, { ...COLDRE, q: [0.02, 0.855, 0.16], qr: [7, -40, 0], t: [16, 22, -6], c: [-8, 8, 16], L: [34, -16, 0.95, 44, 70, 0, 6], dL: 'solta', sL: 6, pE: [0.09, 0.4, 0, 0, 12], pD: [0.12, -0.27, 46, 30, 8] }],
      [2.46, { ...COLDRE, q: [0.01, 0.875, 0.06], qr: [4, -32, 0], t: [11, 14, -2], c: [-3, 6, 14], L: [24, -40, 0.82, 44, 60, 0, 22], dL: 'solta', pE: [0.08, 0.33, 0, 0, 10], pD: [0.12, -0.26, 40, 14, 9] }], [3, {}]),
    // Gancho de Madeira Queimada — a direita larga o coldre e vem redonda, por fora, com os dedos em gancho; o corpo tomba junto e quase cai em cima do rival
    gancho: fases({ ...D_, alvo: 'cabeca', arco: { incl: 0.3, de: -1.9, ate: 1, raio: 1.55, alto: 1.55 } },
      [0, { ...TEIA, q: [-0.02, 0.865, 0], qr: [4, -44, 0], t: [10, -16, 6], c: [-2, 26, 12], R: [64, -46, 0.86, 50, 40], dR: 'garra', pE: [0.08, 0.28, 0, 0, 10], pD: [0.12, -0.27, 46, 4, 11] }],
      [0.58, { ...TEIA, q: [0.01, 0.88, 0.05], qr: [4, -30, 0], t: [8, -18, 4], c: [0, 22, 8], R: [84, -4, 0.86, 74, 60], dR: 'garra', sR: 12, pE: [0.08, 0.34, 0, 0, 10], pD: [0.12, -0.27, 40, 24, 8] }],
      [1, { L: [30, -44, 0.82, 44, 56, 0, 20], dL: 'solta', q: [0.05, 0.85, 0.18], qr: [8, 14, -2], t: [14, 20, -7], c: [-6, -8, 14], R: [4, 6, 0.88, 82, 76, 0, 10], dR: 'garra', sR: 16, pE: [0.08, 0.4, 0, 0, 13], pD: [0.1, -0.28, 14, 46, 2] }],
      [2, { L: [44, -50, 0.84, 44, 50, 0, 20], dL: 'solta', q: [0.06, 0.845, 0.19], qr: [9, 28, -2], t: [18, 32, -8], c: [-8, -14, 15], R: [-42, -8, 0.8, 78, 76, 0, 14], dR: 'garra', sR: 8, pE: [0.08, 0.4, 0, 0, 13], pD: [0.1, -0.28, 8, 52, 0] }],
      [2.5, { ...TEIA, q: [0.02, 0.87, 0.07], qr: [4, -8, 0], t: [12, 14, -2], c: [-3, 0, 14], R: [-6, -46, 0.72, 60, 50], dR: 'solta', pE: [0.08, 0.34, 0, 0, 10], pD: [0.11, -0.27, 26, 26, 6] }], [3, {}]),
    // Detonação de Faísca — a palma encosta quase com delicadeza e a brasa que ela guardava estoura
    detona: K.comMao(K.direto(BC, { op: { forte: true }, 0: { c: [4, 16, 14], R: [26, -30, 0.5, 60, 40], L: [16, -8, 0.8, 50, 60, 0, 10] }, 1: { c: [2, 12, 16], olho: 1 }, 2: { q: [0.04, 0.85, 0.2], c: [-4, -2, 18], sR: 14, L: [52, -40, 0.86, 44, 56, 0, 16] }, 3: { q: [0.03, 0.865, 0.15], t: [4, 12, 0], c: [-12, -2, 18], L: [58, -36, 0.88, 44, 56, 0, 16] } }), 'R', 'palma'),
    // Rasteira de Palha — cai sentado sobre uma perna, como quem tropeçou, e a outra varre a cinza do chão
    rasteira: K.rasteira(BC, { 0: { c: [0, 0, 14] }, 1: { c: [-14, 0, 12], dL: 'aberta', dR: 'solta' }, 2: { c: [-16, 0, 14], dL: 'aberta', dR: 'solta' }, 3: { c: [-12, 0, 14], dL: 'aberta', dR: 'solta' } }),
    // Pé de Vento — a perna da frente sobe solta, cruza e varre para fora; os braços pendem e giram atrás dela
    pendulo: K.queixada(BC, { el: 18, 1: { c: [2, 0, 10] }, 2: { L: [56, -46, 0.9, 40, 40], R: [60, -34, 0.88, 40, 40], dL: 'solta', dR: 'solta', c: [2, 0, 14] }, 3: { L: [30, -54, 0.9, 40, 40], R: [80, -24, 0.9, 40, 40], dL: 'solta', dR: 'solta', c: [0, 0, 14] } }),
    // Nó Cego — a esquerda abre em garra e risca de fora para dentro, rente ao rosto
    garra: K.comMao(K.gancho(BC, { 1: { c: [0, 0, 12] }, 2: { L: [-2, 7, 0.86, 70, 80], c: [-2, 10, 14] }, 3: { L: [-36, -8, 0.8, 70, 80], c: [-4, 12, 14] } }), 'L', 'garra', [16, 10, -10, 12, 20]),
    // Milharal em Chamas — agacha com a mão no chão, como quem puxa uma espiga, e sobe com o braço inteiro
    ergue: K.comMao(K.uper(BC, { 1: { q: [-0.03, 0.72, 0], c: [-8, 0, 14] }, 2: { c: [-10, -4, 12], L: [60, -46, 0.88, 40, 50] }, 3: { c: [-16, -4, 14], L: [64, -40, 0.9, 40, 50] } }), 'R', 'garra', [6, 14, -16, -10, 10]),
    // Tamanco — a perna sobe reta até a aba do chapéu, para um instante lá em cima, e cai
    tamanco: K.machado(BC, { 0: { c: [2, 0, 12] }, 1: { c: [-8, 0, 14], L: [64, -40, 0.9, 40, 40], R: [68, -36, 0.9, 40, 40], dL: 'solta', dR: 'solta' }, 2: { dL: 'solta', dR: 'solta' } }),

    // ---------- a foice (`foice`: o efeito a põe na mão direita: ../palha.js) ----------
    // Foice do Espantalho — abre o corpo todo para trás, deixa o cabo pesar, e o quadril puxa a lâmina de um lado ao outro
    foice: fases({ ...D_, forte: true, alvo: 'peito', solto: true, arco: { incl: 0.12, de: -2.1, ate: 1.5, raio: 2.3, alto: 1.3 } },
      [0, { ...TEIA, ...CABO, q: [-0.02, 0.86, -0.05], qr: [3, -52, 0], t: [8, -18, 4], c: [-2, 34, 12], R: [58, -22, 0.84, 56, 24], pE: [0.09, 0.28, 0, 0, 10], pD: [0.13, -0.3, 52, 0, 13] }],
      [0.62, { ...CABO, L: [-8, -4, 0.78, 50, 66, 0, 14], dL: 'solta', q: [-0.04, 0.875, -0.08], qr: [-1, -66, 2], t: [2, -30, 7], c: [0, 52, 12], R: [104, -6, 0.92, 60, 4], sR: 10, pE: [0.09, 0.26, 0, 6, 7], pD: [0.13, -0.32, 60, 0, 15] }],
      [0.86, { ...CABO, L: [30, -20, 0.82, 50, 56, 0, 14], dL: 'solta', q: [0.02, 0.85, 0.07], qr: [6, -14, 0], t: [8, -30, 0], c: [0, 24, 6], R: [86, -20, 0.96, 56, 2], sR: 12, pE: [0.09, 0.38, 0, 0, 12], pD: [0.12, -0.3, 34, 30, 6] }],
      [1, { ...CABO, L: [62, -30, 0.88, 50, 46, 0, 14], dL: 'solta', q: [0.05, 0.82, 0.17], qr: [9, 18, -1], t: [15, 12, -5], c: [-5, -10, 8], R: [16, -26, 0.97, 56, 0], sR: 10, pE: [0.1, 0.44, 0, 0, 16], pD: [0.11, -0.32, 12, 48, 2] }],
      [2, { ...CABO, L: [80, -22, 0.9, 50, 46, 0, 14], dL: 'solta', q: [0.06, 0.81, 0.18], qr: [10, 40, -2], t: [18, 34, -8], c: [-8, -24, 10], R: [-46, -26, 0.86, 60, 10], sR: 6, pE: [0.1, 0.44, 0, 0, 16], pD: [0.11, -0.32, 4, 54, 0] }],
      [2.5, { ...TEIA, ...CABO, q: [0.02, 0.865, 0.07], qr: [5, 0, 0], t: [12, 16, -2], c: [-3, -4, 14], R: [-14, -40, 0.76, 56, 40], pE: [0.09, 0.36, 0, 0, 11], pD: [0.12, -0.29, 26, 26, 6] }], [3, {}]),
    // Segunda Colheita / Roda da Foice — a mesma lâmina com uma volta inteira por trás: os pés cruzam bêbados, o braço nunca dobra
    rodaFoice: fases({ ...D_, giro: 360, forte: true, alvo: 'peito', solto: true, mira: false, arco: { incl: -0.1, de: -3.4, ate: 1.8, raio: 2.35, alto: 1.2 } },
      [0, { ...CABO, L: [-6, -20, 0.74, 50, 56, 0, 14], dL: 'solta', q: [0, 0.85, -0.02], qr: [6, -30, 0], t: [14, -10, 4], c: [0, 20, 12], R: [70, -26, 0.88, 50, 24], pE: [0.04, 0.16, 20, 0, 12], pD: [0.1, -0.24, 46, 10, 12] }],
      [0.6, { ...CABO, L: [70, -10, 0.86, 50, 46], dL: 'solta', q: [0.02, 0.88, 0], qr: [4, -20, -4], t: [12, -26, 6], c: [0, 10, 14], olho: 0.4, R: [88, -18, 0.97, 50, 4], sR: 8, pE: [0.03, 0.08, 30, 26, 6], pD: [0.08, -0.14, 40, 40, 8, 0.04] }],
      [1, { ...CABO, L: [74, -24, 0.88, 50, 46], dL: 'solta', q: [0.04, 0.8, 0.13], qr: [10, 14, -2], t: [18, 8, -5], c: [-6, -6, 10], R: [22, -26, 0.975, 50, 0], sR: 8, pE: [0.1, 0.42, 0, 0, 17], pD: [0.12, -0.34, 14, 46, 4] }],
      [2, { ...CABO, L: [86, -14, 0.9, 50, 46], dL: 'solta', q: [0.05, 0.78, 0.14], qr: [12, 42, -2], t: [20, 32, -8], c: [-10, -22, 12], R: [-50, -22, 0.88, 60, 8], pE: [0.1, 0.42, 0, 0, 18], pD: [0.12, -0.34, 4, 54, 0] }],
      [2.5, { ...TEIA, ...CABO, q: [0.02, 0.86, 0.05], qr: [5, 2, 0], t: [13, 16, -2], c: [-3, -4, 14], R: [-16, -42, 0.76, 56, 40], pE: [0.09, 0.36, 0, 0, 11], pD: [0.12, -0.29, 28, 24, 6] }], [3, {}]),
    // Colheita Rasa — de joelho, a lâmina passa rente ao chão como quem corta trigo
    ceifaRasa: fases({ ...D_, forte: true, alvo: 'perna', solto: true, mira: false, arco: { incl: 0.02, de: -2.2, ate: 1.6, raio: 2.3, alto: 0.32 } },
      [0, { ...TEIA, ...CABO, q: [-0.02, 0.74, -0.04], qr: [12, -50, 0], t: [20, -12, 4], c: [-10, 28, 10], R: [70, -40, 0.88, 50, 24], pE: [0.1, 0.3, 0, 0, 16], pD: [0.13, -0.3, 50, 6, 16] }],
      [0.64, { ...CABO, L: [6, -20, 0.8, 50, 56], dL: 'aberta', q: [-0.03, 0.6, -0.05], qr: [16, -60, 0], t: [24, -26, 6], c: [-16, 44, 8], R: [104, -24, 0.95, 50, 0], sR: 4, pE: [0.11, 0.34, 0, 0, 22], pD: [0.12, -0.34, 52, 30, 18] }],
      [1, { ...CABO, L: [70, -6, 0.88, 50, 46], dL: 'aberta', q: [0.03, 0.52, 0.12], qr: [22, 14, 0], t: [32, 8, -2], c: [-22, -8, 8], R: [14, -46, 0.975, 50, 0], pE: [0.11, 0.42, 0, 0, 22], pD: [0.09, -0.36, 16, 60, 6] }],
      [2, { ...CABO, L: [90, 2, 0.9, 50, 46], dL: 'aberta', q: [0.04, 0.52, 0.12], qr: [22, 36, 0], t: [32, 30, -4], c: [-22, -20, 10], R: [-48, -42, 0.9, 50, 8], pE: [0.11, 0.42, 0, 0, 22], pD: [0.09, -0.36, 8, 60, 4] }],
      [2.5, { ...TEIA, ...CABO, q: [0.02, 0.72, 0.05], qr: [12, 4, 0], t: [20, 14, 0], c: [-8, -2, 12], R: [-16, -46, 0.78, 50, 40], pE: [0.1, 0.36, 0, 0, 15], pD: [0.11, -0.32, 28, 34, 8] }], [3, {}]),
    // Vento no Milharal — vem correndo com a lâmina riscando o chão atrás dele e a puxa para cima, de baixo da perna ao alto do ombro
    arrastaFoice: fases({ ...D_, forte: true, alvo: 'peito', solto: true, arco: { incl: 1.05, de: -2.3, ate: 1.5, raio: 2.3, alto: 1.2 } },
      [0, { ...TEIA, ...CABO, q: [0, 0.82, 0.02], qr: [18, -40, 0], t: [24, -10, 2], c: [-22, 24, 10], R: [104, -58, 0.95, 40, 10], pE: [0.08, 0.36, 0, 0, 14], pD: { ar: [170, -56, 0.86], ponta: 40, j: 8 } }],
      [0.6, { ...CABO, L: [16, 0, 0.8, 50, 60], dL: 'solta', q: [0, 0.78, 0.08], qr: [18, -46, 0], t: [26, -22, 4], c: [-22, 34, 10], R: [118, -50, 0.96, 40, -10], sR: 4, pE: [0.1, 0.42, 0, 0, 20], pD: [0.12, -0.3, 46, 24, 12] }],
      [1, { ...CABO, L: [66, -30, 0.88, 50, 46], dL: 'solta', q: [0.04, 0.84, 0.18], qr: [2, 14, -3], t: [4, 12, -4], c: [-6, -6, 8], R: [14, 4, 0.975, 50, -34], sR: 12, pE: [0.1, 0.44, 0, 0, 14], pD: [0.11, -0.32, 14, 46, 2] }],
      [2, { ...CABO, L: [84, -34, 0.9, 50, 46], dL: 'solta', q: [0.05, 0.9, 0.16], qr: [-8, 34, -3], t: [-12, 24, -6], c: [-10, -12, 12], R: [-22, 62, 0.94, 50, -50], sR: 18, pE: [0.1, 0.42, 0, 4, 8], pD: [0.11, -0.3, 6, 54, 0] }],
      [2.5, { ...TEIA, ...CABO, q: [0.02, 0.88, 0.06], qr: [2, 4, 0], t: [6, 14, -2], c: [-4, -2, 14], R: [6, 6, 0.7, 60, 20], sR: 6, pE: [0.09, 0.36, 0, 0, 9], pD: [0.12, -0.28, 28, 26, 6] }], [3, {}]),
    // Corvo que Desce — paira de braços abertos, como na cruz, e cai com a lâmina à frente
    corvo: veste(MERGULHO, { arco: { incl: 1.5, de: 2.4, ate: -0.8, raio: 2.3, alto: 1.4 } }, { ...CABO, c: [4, 0, 12] }, { ...CABO, L: [84, 10, 0.97, 44, 30], dL: 'solta', c: [-4, 0, 14] }, { ...CABO, L: [84, 26, 0.97, 44, 30], dL: 'solta', c: [-16, 0, 12] }, { ...CABO, dL: 'aberta', c: [-14, 0, 10] }, { ...CABO, dL: 'aberta', c: [-18, 0, 14] }, { ...CABO, dL: 'solta', c: [-10, 0, 14] }),
    // Sussurro — chega perto demais, encosta a cabeça na dele, diz alguma coisa e estala a palma na orelha
    sussurro: fases({ ...D_, alvo: 'cabeca', forte: true, arco: { incl: 0.1, de: -1.6, ate: 0.8, raio: 1.35, alto: 1.7 } },
      [0, { q: [0.03, 0.88, 0.08], qr: [6, -20, 0], t: [16, 4, 2], c: [2, -6, 20], olho: 1, L: [-6, 4, 0.8, 54, 40], dL: 'garra', sL: 8, R: [40, -30, 0.7, 54, 50], dR: 'solta', pE: [0.08, 0.32, 0, 0, 10], pD: [0.12, -0.26, 38, 14, 9] }],
      [0.62, { q: [0.06, 0.885, 0.17], qr: [8, -12, 0], t: [18, 0, 4], c: [4, -14, 26], olho: 1, L: [-10, 6, 0.72, 60, 40], dL: 'garra', sL: 10, R: [74, 4, 0.8, 70, 50], dR: 'aberta', sR: 8, pE: [0.08, 0.4, 0, 0, 11], pD: [0.12, -0.27, 34, 28, 7] }],
      [1, { q: [0.05, 0.87, 0.19], qr: [8, 14, 0], t: [14, 16, -4], c: [-4, -8, 16], olho: 1, L: [26, -34, 0.8, 50, 50], dL: 'solta', R: [2, 9, 0.8, 76, 70, 0, -8], dR: 'aberta', sR: 14, pE: [0.08, 0.41, 0, 0, 12], pD: [0.11, -0.28, 14, 44, 3] }],
      [2, { q: [0.03, 0.88, 0.15], qr: [4, 22, 0], t: [6, 22, -4], c: [-8, -12, 24], olho: 1, L: [34, -44, 0.84, 50, 50], dL: 'solta', R: [-34, 2, 0.76, 74, 70, 0, 6], dR: 'aberta', sR: 8, pE: [0.08, 0.4, 0, 0, 10], pD: [0.11, -0.28, 10, 44, 2] }],
      [2.5, { ...TEIA, q: [0.01, 0.885, 0.05], qr: [3, -8, 0], t: [8, 12, 0], c: [-3, 2, 18], R: [-4, -44, 0.72, 60, 46], dR: 'solta', pE: [0.08, 0.33, 0, 0, 9], pD: [0.12, -0.27, 28, 20, 7] }], [3, {}]),

    // ---------- o revólver ----------
    // Bala de Pesadelo — a mão cai no coldre sem ele olhar, o braço sobe esticado de lado e o tiro sai no mesmo instante em que o cano chega à linha
    saca: fases({ ...D_, alvo: 'peito', mira: false, reto: true, forte: true },
      [0, { ...TEIA, ...NO_COLDRE, L: [14, -34, 0.8, 50, 60, 0, 18], q: [0, 0.87, -0.03], qr: [3, -30, 0], t: [8, 0, 2], c: [2, 10, 16], olho: 1, pE: [0.09, 0.28, 0, 0, 10], pD: [0.12, -0.27, 42, 2, 11] }],
      [0.5, { ...NO_COLDRE, L: [20, -40, 0.84, 50, 56, 0, 18], dL: 'solta', R: [34, -58, 0.62, 86, 6], q: [0, 0.875, -0.02], qr: [2, -28, 0], t: [7, 0, 2], c: [2, 8, 18], olho: 1, pE: [0.09, 0.28, 0, 0, 9], pD: [0.12, -0.27, 42, 4, 10] }],
      [0.9, { ...MIRA, L: [40, -52, 0.9, 50, 46, 0, 18], dL: 'solta', q: [0.02, 0.88, 0.03], qr: [0, 24, 0], t: [2, 18, 0], c: [-2, -20, 16], olho: 1, pE: [0.1, 0.24, 14, 0, 8], pD: [0.11, -0.26, 14, 14, 6] }],
      [1, { ...MIRA, L: [42, -54, 0.9, 50, 46, 0, 18], dL: 'solta', q: [0.02, 0.88, 0.03], qr: [0, 26, 0], t: [1, 20, 0], c: [-2, -22, 17], olho: 1, pE: [0.1, 0.24, 14, 0, 8], pD: [0.11, -0.26, 14, 14, 6] }, 1],
      [1.5, { ...MIRA, R: [0, 20, 0.88, 40, 2], sR: 14, L: [46, -52, 0.9, 50, 46, 0, 18], dL: 'solta', q: [0.02, 0.88, -0.01], qr: [-3, 28, 0], t: [-5, 20, -2], c: [2, -22, 18], olho: 1, pE: [0.1, 0.24, 14, 0, 8], pD: [0.11, -0.26, 14, 8, 7] }],
      [2, { ...MIRA, R: [-2, 7, 0.93, 40, 2], L: [42, -54, 0.9, 50, 46, 0, 18], dL: 'solta', q: [0.02, 0.88, 0.01], qr: [0, 24, 0], t: [2, 18, 0], c: [-4, -20, 20], olho: 1, pE: [0.1, 0.24, 14, 0, 8], pD: [0.11, -0.26, 16, 10, 7] }],
      [2.62, { ...TEIA, ...NO_COLDRE, q: [0.01, 0.88, -0.01], qr: [2, -14, 0], t: [7, 6, 2], c: [-2, 2, 16], pE: [0.09, 0.26, 4, 0, 9], pD: [0.12, -0.26, 30, 8, 9] }], [3, {}]),
    // Segunda Câmara — ele nem baixa o braço: anda meio passo e atira de novo
    tiro: fases({ ...D_, alvo: 'peito', mira: false, reto: true, forte: true },
      [0, { ...MIRA, R: [2, 12, 0.8, 50, 2], L: [46, -50, 0.9, 50, 46, 0, 18], dL: 'solta', q: [0.02, 0.875, 0.01], qr: [0, 22, 0], t: [3, 18, 0], c: [-2, -18, 8], olho: 1, pE: [0.1, 0.28, 10, 0, 9, 0.03], pD: [0.11, -0.24, 16, 18, 6] }],
      [0.86, { ...MIRA, L: [52, -48, 0.9, 50, 46, 0, 18], dL: 'solta', q: [0.03, 0.87, 0.07], qr: [1, 28, 0], t: [3, 20, 0], c: [-3, -24, -6], olho: 1, pE: [0.1, 0.32, 10, 0, 10], pD: [0.11, -0.26, 12, 22, 5] }],
      [1, { ...MIRA, L: [52, -48, 0.9, 50, 46, 0, 18], dL: 'solta', q: [0.03, 0.87, 0.07], qr: [1, 28, 0], t: [3, 20, 0], c: [-3, -24, -8], olho: 1, pE: [0.1, 0.32, 10, 0, 10], pD: [0.11, -0.26, 12, 22, 5] }, 1],
      [1.5, { ...MIRA, R: [2, 24, 0.86, 40, 2], sR: 14, L: [56, -46, 0.9, 50, 46, 0, 18], dL: 'solta', q: [0.02, 0.875, 0.02], qr: [-3, 30, 0], t: [-5, 20, -2], c: [2, -24, -10], olho: 1, pE: [0.1, 0.32, 10, 0, 8], pD: [0.11, -0.26, 12, 12, 7] }],
      [2, { ...MIRA, R: [-2, 7, 0.93, 40, 2], L: [46, -52, 0.9, 50, 46, 0, 18], dL: 'solta', q: [0.02, 0.875, 0.04], qr: [0, 26, 0], t: [2, 18, 0], c: [-4, -22, -12], olho: 1, pE: [0.1, 0.32, 10, 0, 9], pD: [0.11, -0.26, 12, 14, 7] }],
      [2.62, { ...TEIA, ...NO_COLDRE, q: [0.01, 0.88, 0.01], qr: [2, -14, 0], t: [7, 6, 2], c: [-2, 2, 6], pE: [0.09, 0.28, 4, 0, 9], pD: [0.12, -0.26, 30, 8, 9] }], [3, {}]),
    // Tambor Vazio — quatro tiros da altura do quadril, com a esquerda batendo no cão da arma; o último, devagar, de braço esticado
    tambor: (() => {
      const base = { ...QUADRIL, q: [0.01, 0.84, 0], qr: [4, 8, 0], t: [12, 6, 0], olho: 1, pE: [0.12, 0.26, 8, 0, 14], pD: [0.13, -0.24, 26, 6, 14] }, alto = { L: [-22, -12, 0.56, 62, 84], dL: 'faca', sL: 6 }, bate = { L: [-26, -29, 0.55, 62, 84], dL: 'faca' }, tiro = (k, c) => [[k - 0.09, { ...base, ...alto, c }], [k, { ...base, ...bate, R: [14, -33, 0.6, 66, 4], t: [11, 6, 0], c }, 1], [k + 0.07, { ...base, ...bate, R: [15, -28, 0.55, 68, 4], t: [8, 6, 0], c }]];
      return fases({ ...D_, alvo: 'peito', mira: false, reto: true, forte: true },
        [0, { ...base, ...alto, c: [0, 0, 12] }], [0.8, { ...base, ...alto, c: [-2, -4, 14] }], ...tiro(1, [-2, -4, 14]).slice(1), ...tiro(1.227, [-2, -4, 8]), ...tiro(1.455, [-4, -4, 12]), ...tiro(1.682, [-4, -4, 18]),
        [1.86, { ...MIRA, L: [40, -50, 0.9, 50, 46, 0, 18], dL: 'solta', q: [0.02, 0.89, 0.03], qr: [0, 26, 0], t: [0, 20, 0], c: [-4, -22, 22], olho: 1, pE: [0.11, 0.26, 12, 0, 8], pD: [0.12, -0.24, 16, 12, 8] }],
        [1.955, { ...MIRA, L: [42, -52, 0.9, 50, 46, 0, 18], dL: 'solta', q: [0.02, 0.89, 0.03], qr: [0, 26, 0], t: [0, 20, 0], c: [-4, -22, 22], olho: 1, pE: [0.11, 0.26, 12, 0, 8], pD: [0.12, -0.24, 16, 12, 8] }, 1],
        [2.14, { ...MIRA, R: [2, 34, 0.82, 44, 2], sR: 18, L: [56, -44, 0.9, 50, 46, 0, 18], dL: 'solta', q: [0.01, 0.88, -0.05], qr: [-5, 30, 0], t: [-9, 20, -2], c: [6, -24, 22], olho: 1, pE: [0.11, 0.26, 12, 0, 7], pD: [0.12, -0.26, 16, 2, 10] }],
        // sopra a fumaça do cano antes de guardar
        [2.42, { ...TEIA, R: [2, 16, 0.44, 40, 6], dR: 'revolver', sR: 6, q: [0.01, 0.9, -0.03], qr: [-2, 0, 0], t: [0, 10, 0], c: [6, -6, 14], olho: 0.7, pE: [0.1, 0.25, 6, 0, 7], pD: [0.12, -0.25, 24, 2, 8] }],
        [2.6, { ...TEIA, R: [2, 16, 0.44, 40, 6], dR: 'revolver', sR: 6, q: [0.01, 0.9, -0.03], qr: [-2, -2, 0], t: [2, 10, 0], c: [4, -4, 14], olho: 0.7, pE: [0.1, 0.25, 6, 0, 7], pD: [0.12, -0.25, 26, 2, 8] }],
        [2.82, { ...TEIA, ...NO_COLDRE, q: [0.01, 0.885, -0.02], qr: [2, -18, 0], t: [8, 6, 2], c: [-1, 4, 14], pE: [0.09, 0.26, 2, 0, 9], pD: [0.12, -0.26, 32, 6, 9] }], [3, {}]);
    })(),
    // Coronhada — o cano ainda fumegando, ele vira a arma e bate com o cabo
    coronha: K.sobremao(BC, { op: { forte: true }, 0: { dR: 'revolver', R: [40, 10, 0.7, 60, 10], c: [-2, 0, 12] }, 1: { dR: 'revolver', c: [0, 4, 12] }, 2: { dR: 'revolver', c: [-4, -4, 14], L: [54, -40, 0.86, 44, 50], dL: 'solta' }, 3: { dR: 'revolver', c: [-8, -8, 16], L: [58, -44, 0.86, 44, 50], dL: 'solta' }, 4: { ...TEIA, ...NO_COLDRE, c: [-3, 0, 14] } }),
    // Tiro pelas Costas — sai da palha já de costas para o rival e atira por baixo do próprio braço, olhando para o outro lado
    costas: fases({ ...D_, alvo: 'peito', mira: false, reto: true, forte: true },
      [0, { ...NO_COLDRE, L: [40, -30, 0.8, 60, 50], dL: 'solta', q: [0, 0.87, 0], qr: [4, -50, 0], t: [10, -14, 0], c: [4, 0, 12], olho: 0.4, pE: [0.05, 0.22, -30, 0, 10], pD: [0.13, -0.24, 60, 6, 11] }],
      [0.8, { L: [76, 24, 0.7, 90, 40], dL: 'solta', sL: 12, R: [-74, -14, 0.66, 60, 20], dR: 'revolver', q: [0.02, 0.87, 0.02], qr: [2, -72, 0], t: [8, -24, 0], c: [10, -16, 16], olho: 0, pE: [0.04, 0.24, -50, 0, 9], pD: [0.13, -0.22, 74, 4, 11] }],
      [1, { L: [78, 28, 0.7, 90, 40], dL: 'solta', sL: 14, R: [-76, -10, 0.7, 60, 20], dR: 'revolver', q: [0.02, 0.87, 0.02], qr: [2, -74, 0], t: [8, -26, 0], c: [12, -18, 18], olho: 0, pE: [0.04, 0.24, -50, 0, 9], pD: [0.13, -0.22, 74, 4, 11] }, 1],
      [2, { L: [78, 24, 0.7, 90, 40], dL: 'solta', sL: 12, R: [-74, -4, 0.62, 62, 20], dR: 'revolver', q: [0, 0.875, -0.03], qr: [0, -72, 0], t: [4, -26, 0], c: [4, 6, 16], olho: 0.4, pE: [0.04, 0.24, -50, 0, 8], pD: [0.13, -0.24, 74, 0, 12] }],
      [2.6, { ...TEIA, ...NO_COLDRE, q: [0, 0.88, -0.01], qr: [3, -42, 0], t: [9, 0, 2], c: [-1, 14, 14], olho: 0.8, pE: [0.07, 0.25, -14, 0, 9], pD: [0.12, -0.25, 48, 6, 10] }], [3, {}]),

    // Pé-de-Vento no ar — a voadora de quem foi jogado: um pé à frente e as mangas atrás
    voadora: veste(VOADORA, {}, { c: [0, 0, 10] }, { L: [80, 14, 0.9, 40, 40], R: [88, 6, 0.92, 40, 40], dL: 'solta', dR: 'solta' }, { L: [70, 24, 0.94, 40, 40], R: [98, -6, 0.94, 40, 40], dL: 'solta', dR: 'solta', c: [0, 0, 14] }, { L: [74, 18, 0.94, 40, 40], R: [100, -12, 0.94, 40, 40], dL: 'solta', dR: 'solta', c: [0, 0, 14] }, { dL: 'solta', dR: 'solta' }),

    // Colheita de Cinzas — ergue a mão em brasa; enquanto o gato risca o arco, ele rege com dois dedos; quando a cinza estoura, fecha o punho
    habilidade: fases({ membro: 'Ambos', forte: true, volta: true },
      [0, { ...COLDRE, q: [0, 0.88, 0.02], qr: [6, -12, 0], t: [14, 4, 0], c: [6, 0, 12], olho: 0.7, L: [10, -52, 0.84, 44, 50], dL: 'fio', ...PLANTADO }],
      [0.55, { ...COLDRE, q: [0, 0.93, -0.02], qr: [0, -10, 0], t: [2, 2, -4], c: [-4, 2, 16], olho: 0.9, L: [18, 34, 0.8, 50, -40, 0, -10], dL: 'garra', sL: 14, ...PLANTADO }],
      [1, { ...COLDRE, q: [0, 0.96, -0.03], qr: [-3, -8, 0], t: [-6, 4, -5], c: [-6, 2, 18], olho: 1, L: [16, 62, 0.92, 50, -50, 0, -14], dL: 'garra', sL: 22, ...PLANTADO }, 1],
      [2, { ...COLDRE, q: [0, 0.955, -0.02], qr: [-2, -10, 0], t: [-4, 0, -4], c: [-4, 2, 18], olho: 1, L: [30, 58, 0.9, 50, -44, 0, -6], dL: 'garra', sL: 20, ...PLANTADO }],
      [2.45, { ...COLDRE, q: [0, 0.89, 0.04], qr: [6, -16, 0], t: [14, 8, 2], c: [-2, 4, 14], olho: 1, L: [2, 2, 0.74, 60, 20], mL: 1, sL: 8, pE: [0.12, 0.2, 8, 0, 10], pD: [0.13, -0.18, 30, 6, 10] }],
      [2.7, { ...COLDRE, q: [0, 0.89, 0.03], qr: [5, -20, 0], t: [12, 8, 2], c: [-2, 5, 16], olho: 1, L: [4, -4, 0.7, 60, 30], mL: 0.9, sL: 6, pE: [0.1, 0.24, 4, 0, 10], pD: [0.13, -0.22, 32, 6, 10] }], [3, {}]),

    // Laço do Corvo — a sola entra na barriga sem aviso nenhum, com a cabeça tombada de quem só quer ver o que acontece
    agarrar: fases({ membro: 'Pe', lado: 'Right', alvo: 'barriga', forte: true, reto: true, arco: { incl: 1.45, de: -1.7, ate: 0.4, raio: 1.6, alto: 1.05 } },
      [0, { ...MOLE, q: [0.03, 0.9, -0.05], qr: [0, -4, -2], t: [6, 4, 0], c: [-2, 0, 14], olho: 1, pE: [0.07, 0.06, 18, 0, 8], pD: { ar: [4, -40, 0.62], ponta: 6, j: 6 } }],
      [0.58, { ...MOLE, q: [0.05, 0.93, -0.07], qr: [-8, 0, -3], t: [4, 2, 2], c: [2, 0, 18], olho: 1, pE: [0.06, 0.02, 24, 4, 6], pD: { ar: [2, 22, 0.42], ponta: -14, j: 10, dedos: 30 } }],
      [1, { ...MOLE, L: [46, -40, 0.88, 50, 40, 0, 20], dL: 'solta', q: [0.05, 0.9, 0.14], qr: [-24, 10, -4], t: [6, 0, 3], c: [8, 0, 14], olho: 1, pE: [0.05, 0, 40, 34, 2], pD: { ar: [-3, 3, 0.985], ponta: 0, j: 2, dedos: 34 } }],
      [2, { ...MOLE, L: [48, -42, 0.88, 50, 40, 0, 20], dL: 'solta', q: [0.05, 0.9, 0.14], qr: [-24, 10, -4], t: [8, 0, 3], c: [8, 0, 18], olho: 1, pE: [0.05, 0, 40, 34, 2], pD: { ar: [-3, 0, 0.96], ponta: 0, j: 3, dedos: 30 } }], [3, {}]),
    // a mão comprida fecha no pescoço, ergue, olha de perto, e o joga de costas no chão; a arma desce sem pressa e atira duas vezes no peito; quem termina é o gato
    arremessar: cena(2.76, { solta: 2.1 },
      [0, { ...MOLE, L: [48, -42, 0.88, 50, 40, 0, 20], dL: 'solta', q: [0.05, 0.9, 0.12], qr: [-22, 10, -4], t: [8, 0, 3], c: [6, 0, 18], olho: 1, pE: [0.05, 0, 40, 30, 2], pD: { ar: [-3, 0, 0.94], ponta: 0, j: 3, dedos: 30 } }],
      [0.2, { ...COLDRE, L: [2, 8, 0.86, 50, 70], dL: 'garra', sL: 10, q: [0.01, 0.86, 0.14], qr: [6, -24, 0], t: [10, -8, 0], c: [-4, 6, 14], olho: 1, pE: [0.08, 0.32, 6, 0, 12], pD: [0.12, -0.24, 34, 20, 8] }],
      [0.4, { ...COLDRE, L: [0, 24, 0.84, 50, 70], dL: 'garra', sL: 18, q: [0.02, 0.93, 0.05], qr: [-4, -20, 0], t: [-4, -8, 0], c: [-6, 6, 22], olho: 1, pE: [0.08, 0.3, 6, 0, 7], pD: [0.12, -0.24, 34, 4, 8] }],
      [0.64, { ...COLDRE, L: [2, 28, 0.84, 50, 70], dL: 'garra', sL: 20, q: [0.02, 0.94, 0.04], qr: [-5, -18, 0], t: [-6, -8, 0], c: [-4, 6, -14], olho: 1, pE: [0.08, 0.3, 6, 0, 6], pD: [0.12, -0.24, 34, 4, 8] }],
      [0.84, { ...COLDRE, L: [-4, -46, 0.95, 50, 60], dL: 'garra', sL: 6, q: [0.01, 0.6, 0.24], qr: [30, -20, 0], t: [34, -10, 0], c: [-26, 6, 8], olho: 1, pE: [0.12, 0.5, 8, 0, 26], pD: [0.14, -0.3, 34, 40, 14] }, 1],
      [1, { ...NO_COLDRE, L: [-4, -48, 0.92, 50, 60], dL: 'solta', q: [0.01, 0.66, 0.18], qr: [24, -20, 0], t: [30, -8, 0], c: [-20, 6, 12], olho: 1, pE: [0.12, 0.44, 8, 0, 22], pD: [0.14, -0.3, 34, 30, 14] }],
      [1.2, { ...NO_COLDRE, L: [30, -54, 0.88, 50, 46, 0, 18], dL: 'solta', q: [0.02, 0.88, 0.03], qr: [4, 4, 0], t: [8, 8, 2], c: [6, -6, 20], olho: 1, ...PLANTADO }],
      [1.36, { R: [0, -40, 0.955, 40, 2], dR: 'revolver', sR: 6, L: [36, -56, 0.9, 50, 46, 0, 18], dL: 'solta', q: [0.02, 0.88, 0.04], qr: [4, 22, 0], t: [8, 14, 0], c: [14, -18, 18], olho: 1, ...PLANTADO }],
      [1.42, { R: [0, -40, 0.955, 40, 2], dR: 'revolver', sR: 6, L: [36, -56, 0.9, 50, 46, 0, 18], dL: 'solta', q: [0.02, 0.88, 0.04], qr: [4, 22, 0], t: [8, 14, 0], c: [14, -18, 18], olho: 1, ...PLANTADO }, 1],
      [1.49, { R: [1, -22, 0.87, 40, 2], dR: 'revolver', sR: 12, L: [38, -54, 0.9, 50, 46, 0, 18], dL: 'solta', q: [0.02, 0.885, 0.01], qr: [1, 23, 0], t: [2, 15, 0], c: [10, -18, 20], olho: 1, ...PLANTADO }],
      [1.64, { R: [0, -40, 0.955, 40, 2], dR: 'revolver', sR: 6, L: [36, -56, 0.9, 50, 46, 0, 18], dL: 'solta', q: [0.02, 0.88, 0.04], qr: [4, 22, 0], t: [8, 14, 0], c: [14, -18, -10], olho: 1, ...PLANTADO }],
      [1.72, { R: [0, -40, 0.955, 40, 2], dR: 'revolver', sR: 6, L: [36, -56, 0.9, 50, 46, 0, 18], dL: 'solta', q: [0.02, 0.88, 0.04], qr: [4, 22, 0], t: [8, 14, 0], c: [14, -18, -14], olho: 1, ...PLANTADO }, 1],
      [1.8, { R: [1, -16, 0.86, 40, 2], dR: 'revolver', sR: 14, L: [40, -54, 0.9, 50, 46, 0, 18], dL: 'solta', q: [0.02, 0.885, 0], qr: [0, 24, 0], t: [0, 16, 0], c: [8, -18, -12], olho: 1, ...PLANTADO }],
      [2.1, { R: [30, 30, 0.6, 60, 10], dR: 'revolver', sR: 6, L: [50, -30, 0.86, 50, 20, 0, 10], dL: 'aberta', q: [0.03, 0.91, -0.03], qr: [-3, 8, 0], t: [-5, 8, -2], c: [10, -6, 20], olho: 1, ...PLANTADO }],
      [2.44, { ...TEIA, ...NO_COLDRE, q: [0.02, 0.9, 0], qr: [1, -6, 0], t: [4, 6, 2], c: [2, 0, 18], olho: 1, pE: [0.1, 0.2, 8, 0, 9], pD: [0.13, -0.2, 28, 4, 10] }], [2.76, {}]),

    // Muralha de Corda — os braços cruzados em pé na frente do rosto, enrolados um no outro; por cima deles, a cabeça tombada continua olhando
    defesa: cena(Infinity, { anda: true, rapido: 36 }, [0, { L: [-26, 10, 0.44, 58, 16], R: [-30, 4, 0.5, 54, 12], mL: 1, mR: 1, sL: 12, sR: 14, q: [0, 0.85, -0.05], qr: [6, -20, 0], t: [14, 2, 0], c: [4, 4, 16], olho: 1, pE: [0.11, 0.26, 2, 0, 12], pD: [0.12, -0.27, 34, 8, 12] }]),
    // Passo de Espantalho — alguém cortou os fios: ele desaba no próprio lugar e o que chega ao chão é palha
    esquiva: cena(0.37, { solto: true, rapido: 60 },
      [0, { L: [34, 30, 0.86, 50, 40], R: [38, 24, 0.86, 50, 40], dL: 'solta', dR: 'solta', sL: 20, sR: 20, q: [0, 0.76, 0], qr: [10, -20, 0], t: [20, 4, 6], c: [16, 0, 22], olho: 0.2, pE: [0.1, 0.2, 4, 0, 18], pD: [0.12, -0.2, 34, 16, 18] }],
      [0.2, { ...MOLE, q: [0, 0.84, 0.02], qr: [6, -26, 0], t: [14, 8, -4], c: [4, 4, -14], olho: 0.6, pE: [0.09, 0.26, 0, 0, 12], pD: [0.12, -0.26, 36, 14, 12] }], [0.37, { ...MOLE, ...CURIOSO, q: [0, 0.875, -0.01] }]),
    esquivaTras: cena(0.37, { solto: true, rapido: 60 },
      [0, { L: [54, 26, 0.9, 50, 40], R: [58, 20, 0.9, 50, 40], dL: 'solta', dR: 'solta', sL: 16, sR: 16, q: [0, 0.8, -0.1], qr: [-8, -20, 0], t: [-10, 4, 6], c: [10, 0, 20], olho: 0.2, pE: [0.1, 0.32, 0, 8, 12], pD: [0.12, -0.2, 34, 4, 16] }],
      [0.2, { ...MOLE, q: [0, 0.85, -0.07], qr: [0, -26, 0], t: [6, 8, -3], c: [2, 4, -14], olho: 0.6, pE: [0.09, 0.32, 0, 4, 10], pD: [0.12, -0.24, 36, 6, 12] }], [0.37, { ...MOLE, ...CURIOSO, q: [0, 0.875, -0.03] }]),
    // apanha como pano: a cabeça vai longe, os braços chegam atrasados, e ele volta sorrindo
    dano: cena(0.36, {}, [0, { q: [0, 0.875, -0.08], qr: [-4, -20, 2], t: [-9, 26, 8], c: [-6, 34, 24], olho: 0.2, L: [60, -20, 0.9, 44, 40], R: [70, -30, 0.9, 44, 40], dL: 'solta', dR: 'solta', sL: 10, sR: 10, pE: [0.09, 0.2, 0, 4, 8], pD: [0.12, -0.28, 36, 6, 11] }],
      [0.16, { q: [0, 0.87, -0.09], qr: [-2, -20, 2], t: [-2, 22, 6], c: [4, 22, 24], olho: 0.4, L: [30, -46, 0.86, 44, 46], R: [40, -52, 0.86, 44, 40], dL: 'solta', dR: 'solta', pE: [0.09, 0.2, 0, 0, 9], pD: [0.12, -0.28, 36, 6, 11] }], [0.36, {}]),
    dano2: cena(0.36, {}, [0, { q: [0, 0.875, -0.08], qr: [-4, -36, -2], t: [-8, -22, -8], c: [-6, -34, -24], olho: 0.2, L: [70, -30, 0.9, 44, 40], R: [60, -20, 0.9, 44, 40], dL: 'solta', dR: 'solta', sL: 10, sR: 10, pE: [0.09, 0.2, 0, 4, 8], pD: [0.12, -0.28, 42, 6, 11] }],
      [0.16, { q: [0, 0.87, -0.09], qr: [-2, -34, -2], t: [-1, -18, -6], c: [4, -22, -22], olho: 0.4, L: [36, -52, 0.86, 44, 46], R: [34, -48, 0.86, 44, 40], dL: 'solta', dR: 'solta', pE: [0.09, 0.2, 0, 0, 9], pD: [0.12, -0.28, 42, 6, 11] }], [0.36, {}]),
    danoBarriga: cena(0.36, {}, [0, { q: [0, 0.82, -0.18], qr: [20, -18, 0], t: [36, 6, 0], c: [12, 0, 14], olho: 0.1, L: [6, -30, 0.92, 44, 50], R: [10, -34, 0.92, 44, 46], dL: 'solta', dR: 'solta', pE: [0.1, 0.12, 4, 0, 14], pD: [0.12, -0.34, 30, 22, 12] }],
      [0.15, { q: [0, 0.81, -0.18], qr: [20, -18, 0], t: [34, 6, 0], c: [2, 0, 18], olho: 0.4, L: [12, -48, 0.9, 44, 50], R: [16, -50, 0.9, 44, 46], dL: 'solta', dR: 'solta', pE: [0.1, 0.12, 4, 0, 14], pD: [0.12, -0.34, 30, 20, 12] }], [0.36, {}]),

    // ---------- crueldade e carinho: saem sozinhos no meio da luta e qualquer comando os corta ----------
    // o rival caiu: ele se inclina e vira a cabeça devagar, de um lado e depois do outro, para ver melhor
    desdem_ve: cena(1.7, { leve: true, anda: true, rapido: 14 },
      [0.4, { ...MOLE, L: [14, -52, 0.86, 44, 50, 0, 14], q: [0, 0.88, 0.03], qr: [6, -18, 0], t: [20, 4, 0], c: [-6, 4, 26], olho: 1 }], [0.86, { ...MOLE, L: [14, -52, 0.86, 44, 50, 0, 14], q: [0, 0.88, 0.03], qr: [6, -18, 0], t: [21, 4, 0], c: [-6, 4, 27], olho: 1 }], [1, { ...MOLE, L: [14, -52, 0.86, 44, 50, 0, 14], q: [0, 0.88, 0.03], qr: [6, -18, 0], t: [21, 2, 0], c: [-6, 2, -20], olho: 1 }, 1], [1.36, { ...MOLE, q: [0, 0.88, 0.02], qr: [6, -18, 0], t: [18, 2, 0], c: [-6, 2, -21], olho: 1 }], [1.7, {}]),
    // palmas lentas, sem nenhuma vontade
    desdem_palmas: cena(1.7, { leve: true, anda: true, rapido: 16 },
      ...[0.34, 0.74, 1.14].flatMap((t, i) => [[t - 0.14, { L: [-10, -14, 0.62, 56, 0], R: [16, -8, 0.64, 56, -10], dL: 'aberta', dR: 'aberta', sL: 4, sR: 6, t: [6, 4, 0], c: [-4, 4, 14 + i * 3], olho: 1 }], [t, { L: [-18, -14, 0.6, 56, -30], R: [-18, -11, 0.6, 56, -30], dL: 'aberta', dR: 'aberta', sL: 4, sR: 6, t: [6, 4, 0], c: [-4, 4, 14 + i * 3], olho: 1 }, 1]]), [1.7, {}]),
    // o dedo passa devagar pelo sorriso costurado, de canto a canto
    desdem_sorri: cena(1.6, { leve: true, anda: true, rapido: 14 },
      [0.4, { ...TEIA, R: [-2, 13, 0.36, 40, 30], dR: 'dedo', sR: 8, t: [6, 4, 0], c: [2, 0, 12], olho: 1 }], [1, { ...TEIA, R: [-18, 14, 0.36, 40, 40], dR: 'dedo', sR: 8, t: [6, 4, 0], c: [0, 4, 18], olho: 1 }], [1.24, { ...TEIA, R: [-20, 14, 0.4, 40, 40], dR: 'dedo', sR: 8, t: [4, 4, 0], c: [-6, 6, 20], olho: 1 }], [1.6, {}]),
    // esqueceu da luta: agacha, chama o gato e coça a cabeça dele
    desdem_afago: cena(2.9, { leve: true, rapido: 14, afaga: [0.1, 2.35] },
      [0.45, { ...AGACHA, ...AFAGO(30, -70, 0.96), c: [-10, 14, 8], olho: 0 }], [0.8, { ...AGACHA, ...AFAGO(26, -72, 0.97, 14), c: [-10, 16, 12], olho: 0 }], [1.1, { ...AGACHA, ...AFAGO(34, -70, 0.95, 2), c: [-10, 18, 14], olho: 0 }], [1.4, { ...AGACHA, ...AFAGO(26, -72, 0.97, 14), c: [-10, 16, 12], olho: 0 }], [1.7, { ...AGACHA, ...AFAGO(34, -70, 0.95, 2), c: [-10, 18, 14], olho: 0 }], [2.05, { ...AGACHA, ...AFAGO(28, -71, 0.96, 10), c: [-10, 16, 12], olho: 0 }], [2.4, { ...AGACHA, L: [20, -28, 0.8, 44, 60], dL: 'solta', c: [-8, 0, 16], olho: 1 }], [2.9, {}]),
    // o gato no colo: os dois encaram o rival, um com o sorriso costurado, o outro com as pálpebras a meio pau
    desdem_colo: cena(6.9, { leve: true, rapido: 14, gato: [[0.05, 6.15, 'colo']] }, ...COLO(0, 7), [6.3, { ...SOLTA }], [6.9, {}]),
    // o gato no ombro, esfregando o focinho na bochecha
    desdem_ombro: cena(6.1, { leve: true, rapido: 14, gato: [[0.05, 5.4, 'ombro']] }, ...OMBRO(0, 5), [5.6, { ...DE_PE, ...BASE, c: [10, -20, 0], olho: 0 }], [6.1, {}]),
    // o gato em volta das pernas
    desdem_perna: cena(6.5, { leve: true, rapido: 14, gato: [[0.05, 6, 'perna']] }, ...PERNA(0), [6.5, {}]),

    tombo: tombo({ dur: 1.3, rapido: 24, peso: 0.2, punho: 0.12, muda: { senta: { c: [4, 0, 20] } } },
      [0, { q: [0, 0.8, -0.1], qr: [-26, 0, 0], t: [-18, 8, 6], c: [-14, 0, 20], olho: 0, L: [50, 34, 0.9, 50, 20], R: [58, 28, 0.9, 50, 20], dL: 'solta', dR: 'solta', pE: { ar: [8, -46, 0.86], ponta: 18, j: 10 }, pD: { ar: [8, -60, 0.84], ponta: 18, j: 10 } }],
      [0.12, { q: [0, 0.44, -0.26], qr: [-64, 0, 0], t: [-6, 4, 4], c: [0, 0, 16], olho: 0, L: [70, 20, 0.94, 40, 30], R: [76, 14, 0.94, 40, 30], dL: 'solta', dR: 'solta', fL: 1, fR: 1, pE: { ar: [8, 10, 0.88], ponta: 24, j: 12 }, pD: { ar: [10, -8, 0.84], ponta: 24, j: 12 } }],
      [0.22, { q: [0, 0.02, -0.23], qr: [-85, 0, 0], t: [6, 0, 0], c: [16, 0, 18], olho: 0, L: [84, -6, 0.96, 24, 60], R: [86, -14, 0.96, 24, 60], dL: 'solta', dR: 'solta', fL: 1, fR: 1, pE: { ar: [10, 32, 0.86], ponta: 26, j: 14 }, pD: { ar: [12, 22, 0.82], ponta: 26, j: 14 } }, 1]),

    // no menu: fica pendurado, vira a cabeça de estalo para quem olha, e aí só tem olhos para o gato: colo, voltas na perna, ombro e um carinho agachado
    pose: cena(Infinity, { propria: true, laco: [0, 34], gato: [[3.95, 10.9, 'colo'], [12.45, 18.4, 'perna'], [18.95, 24.5, 'ombro']], afaga: [26, 32.2] },
      [0, { ...DE_PE }], [1.9, { ...DE_PE, q: [-0.01, 0.95, 0], t: [6, 5, -2], c: [8, 2, 6] }], [2.05, { ...DE_PE, q: [-0.01, 0.955, 0], t: [4, 5, -2], c: [-2, -4, 24], olho: 1 }, 1], [3.6, { ...DE_PE, q: [-0.01, 0.955, 0], t: [4, 5, -2], c: [-2, -4, 26], olho: 1 }],
      ...COLO(3.9, 9), [11.1, { ...SOLTA }], [11.9, { ...DE_PE, c: [16, 18, 6], olho: 0 }], ...PERNA(12.4), [18.8, { ...DE_PE, c: [18, 6, 8], olho: 0 }], ...OMBRO(18.9, 5), [25, { ...DE_PE, c: [14, -20, 4], olho: 0 }], [25.6, { ...DE_PE, t: [8, 10, -2], c: [16, 22, 8], olho: 0 }],
      [26.8, { ...AGACHA, ...AFAGO(30, -68, 0.95), c: [-10, 14, 8], olho: 0 }], ...[27.4, 28, 28.6, 29.2, 29.8, 30.4].map((t, i) => [t, { ...AGACHA, ...(i % 2 ? AFAGO(34, -70, 0.95, 2) : AFAGO(26, -72, 0.97, 14)), c: [-10, 16 + (i % 2) * 2, 12 + i], olho: 0 }]), [31.4, { ...AGACHA, ...AFAGO(30, -69, 0.95), c: [-4, 2, 18], olho: 0.8 }], [32.7, { ...DE_PE, c: [2, 6, 10] }], [34, { ...DE_PE }]),
    // ganhou: nem olha para quem caiu. Abre os braços, o gato pula no colo e os dois ficam ali, encarando
    vitoria: cena(Infinity, { laco: [5.6, 11.6], mostra: 6.8, gato: [[0.95, 99, 'colo']] },
      [0, { ...MOLE, q: [0, 0.92, 0], qr: [0, -12, 0], t: [4, 4, 0], c: [-4, 0, 20], olho: 1, ...PLANTADO }], [0.8, { ...DE_PE, t: [4, 8, 0], c: [10, 20, 10], olho: 0, ...PLANTADO }], ...COLO(0.9, 17, (i) => i < 3 || (i > 8 && i < 13))),
    // provocação dele: abre os braços como na cruz e a noite brota em volta; depois põe o dedo na boca e, no silêncio, se abaixa para o gato: ../provocacoes/milharal.js
    gesto_propria: cena(5.2, { aura: true, afaga: [3, 5] },
      [0.4, { ...DE_PE, q: [0, 0.92, 0.02], t: [18, 0, 0], c: [20, 0, 10], olho: 0, ...juntas(16, -70, 0.94, 40, 40), dL: 'solta', dR: 'solta', ...PLANTADO }], [0.9, { ...DE_PE, q: [0, 0.96, -0.02], qr: [-2, 0, 0], t: [-4, 0, 0], c: [12, 0, 16], olho: 0, L: [86, -2, 0.98, 60, 60, 0, 34], R: [86, -2, 0.98, 60, 60, 0, 34], dL: 'solta', dR: 'solta', sL: 8, sR: 8, ...PLANTADO }],
      [2, { ...DE_PE, q: [0, 0.965, -0.02], qr: [-2, 0, 0], t: [-4, 0, 2], c: [12, 0, 18], olho: 0.1, L: [87, 0, 0.98, 60, 60, 0, 40], R: [87, 0, 0.98, 60, 60, 0, 40], dL: 'solta', dR: 'solta', sL: 9, sR: 9, ...PLANTADO }], [2.16, { ...DE_PE, q: [0, 0.965, -0.02], qr: [-2, 0, 0], t: [-3, 0, 2], c: [-4, 0, -18], olho: 1, L: [86, 2, 0.98, 60, 60, 0, 10], R: [86, 2, 0.98, 60, 60, 0, 10], dL: 'garra', dR: 'garra', sL: 10, sR: 10, ...PLANTADO }, 1],
      [2.8, { ...DE_PE, q: [0, 0.96, -0.02], qr: [-2, 0, 0], t: [-2, 0, 2], c: [-4, 0, -20], olho: 1, L: [84, 0, 0.97, 60, 60, 0, 12], R: [84, 0, 0.97, 60, 60, 0, 12], dL: 'garra', dR: 'garra', sL: 8, sR: 8, ...PLANTADO }],
      [3.5, { ...AGACHA, ...AFAGO(30, -68, 0.95), c: [-10, 14, 8], olho: 0 }], [3.85, { ...AGACHA, ...AFAGO(26, -72, 0.97, 14), c: [-10, 16, 12], olho: 0 }], [4.2, { ...AGACHA, ...AFAGO(34, -70, 0.95, 2), c: [-10, 18, 14], olho: 0 }], [4.6, { ...AGACHA, ...AFAGO(30, -70, 0.96, 8), c: [-6, 0, 20], olho: 1 }], [5.2, {}]),
  },
};
