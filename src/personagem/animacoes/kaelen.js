// KAELEN — kickboxing holandês aprendido na rua: mãos rápidas em sequência que sempre termina num chute baixo. Ele luta com o pé direito à frente: a mão de carne abre o caminho, e a de ferro, atrás, chega com o peso.
// O braço esquerdo pesa. O ombro dele cai, o tronco compensa para o outro lado, e de tempos em tempos ele ergue e assenta o ombro, como quem arruma uma mochila; os dedos de ferro abrem e fecham um por um.
// As técnicas vêm de tecnicas.js, viradas (`K.outro`): lá o pé esquerdo está à frente, então na veste `E` é a mão direita dele e `D`, a de ferro.
import { fases, cena, tombo, espelha, bracosDeCorrida, veste, VOADORA, MERGULHO, GESTOS_ } from './comum.js';
import { I } from '../motor.js';
import * as K from './tecnicas.js';
import { vive } from './vivos.js';
import { REMATES } from './remates.js';
import { CHEGA } from './chegadas.js';
import { FORMAS_CENAS, VIDA_CENAS, GESTO } from './kaelen-cenas.js';

const TAU = Math.PI * 2, sen = (x) => Math.sin(x * TAU), liso = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const soma = (c, k, o) => { for (const n in o) c[I[n]] += o[n] * k; };
/** Uma vez a cada `cada` segundos: sobe em `sobe`, e volta. */
const vez = (t, cada, dur, atraso = 0, sobe = 0.3) => { const u = ((((t + atraso) % cada) + cada) % cada) / dur; return u >= 1 ? 0 : u < sobe ? liso(u / sobe) : 1 - liso((u - sobe) / (1 - sobe)); };

const PES = { pD: [0.08, 0.27, 2, 6, 8], pE: [0.11, -0.25, 36, 16, 8] };
/** Guarda alta e fechada; a mão de ferro um palmo mais baixa que a outra. */
const GUARDA = { q: [0.012, 0.88, -0.02], qr: [5, 26, -1], t: [10, -9, -3], c: [5, 0, 2], R: [-16, 13, 0.56, 6, 34], dR: 'fecho', sR: 8, L: [6, 6, 0.51, 24, 32], dL: 'pistao', sL: 2, ...PES };
const DE_PE = { q: [-0.016, 0.965, 0], qr: [0, -4, 1], t: [1, 4, -4], c: [1, 0, 2], olho: 0.8, L: [20, -74, 0.93, 40, 22], dL: 'pistao', sL: -2, R: [22, -70, 0.9, 44, 20], dR: 'solta', sR: 1, pE: [0.1, 0.05, 16, 0, 6], pD: [0.1, -0.06, 22, 0, 8] };
/** O corpo dele nas técnicas (virado: `E` = a mão direita, `D` = a de ferro). */
const KH = { h: 0.87, z: 0.31, x: 0.085, i: 6, t: 11, E: { L: [-16, 14, 0.53, 8, 34], sL: 9, dL: 'fecho' }, D: { R: [-4, 9, 0.48, 22, 34], sR: 4, dR: 'fecho' }, aE: [0, 13, 0.47, 14, 24], aD: [0, 9, 0.42, 20, 28], fE: { mL: 1 }, fD: { mR: 1 } };
/** Nos chutes de giro o tronco roda por baixo da guarda: a mão que fica vai um palmo à frente do queixo, para o cotovelo não entrar no peito. */
const KC = { ...KH, E: { ...KH.E, L: [10, 10, 0.72, 40, 40] } };
const G_ = espelha(GUARDA), vira = K.outro, frente = (g, o) => K.outro(K.daFrente(g, G_, o));
/** O braço de ferro dobrado na frente do rosto, o antebraço em pé: a chapa que ele põe entre os dois. */
const ESCUDO = { L: [-22, 25, 0.47, 34, 70], mL: 1, sL: 12 };
/** Onde o punho da mão direita para quando ela toca o próprio braço: a palma na frente da ombreira, com os dedos dobrando por cima do núcleo; e em cima do antebraço, os dedos dando a volta. */
const NUCLEO = [0.285, 0.015, 0.15], ANTEBRACO = [[0.2, 0, 0], [-0.03, 0.09, 0.02]];
/** A direita no núcleo do ombro · no antebraço. */
const NO_OMBRO = { R: [-62, 4, 0.8, 40, -90, 0, 50], dR: 'concha', sR: 8 }, NO_FERRO = { R: [-46, -20, 0.6, 34, -200, 0, 30], dR: 'aperto', sR: 8 };

/** Em guarda: marcha curta no compasso das combinações, pressionando. O ferro chega sempre um instante depois do resto. Fintas: o jab que só mede, e a perna de trás que ameaça a canela. */
const holandes = (c, t, k) => {
  const f = t * 0.98, b = sen(f * 0.5), a = Math.cos(f * Math.PI), o = Math.abs(Math.sin(f * TAU)), m = sen(f * 0.5 - 0.13), j = vez(t, 4.7, 0.36, 1.3, 0.34), n = vez(t, 7.1, 0.52, 3.4, 0.36), w = vez(t, 5.9, 1.05, 2.2, 0.36), r = Math.max(0, sen(t * 0.42));
  soma(c, k, { qx: 0.034 * b - 0.03 * n, qz: 0.03 * a + 0.045 * j, qy: 0.017 * o - 0.012 - 0.012 * j, qt: -1.4 * b, tt: -2 * b + 2.5 * w, tg: 4 * a + 7 * j - 5 * n, qg: 2 * a, ti: 1.4 * o + 2 * j - 1.4 * r, hg: -2.4 * a, hi: -0.8 * o, ht: -1.5 * w,
    Dp: 10 * Math.max(0, b) * o + 6 * j, Ep: 9 * Math.max(0, -b) * o + 26 * n, Ey: 0.1 * n, Ez: 0.09 * n, Ej: 6 * n,
    Rel: 3.6 * o - 3 * j, Rr: 0.02 * a + 0.27 * j, Rg: 34 * j, Raz: 2.4 * b - 6 * j, Rs: 2 * o,
    Lel: 2.4 * m - 3.4 * o * 0.5 + 9 * w, Laz: -3 * m + 5 * w, Lr: 0.018 * m - 0.03 * w, Lg: 5 * m, Ls: -2.2 * o + 13 * w + 1.6 * r, Lc: 9 * w }); // o ombro sobe, roda e assenta o peso
};
/** Fora da luta: respira pelo peito e deixa o ferro pendurado; de vez em quando gira o punho dele para ver se a junta corre. */
const descanso = (c, t, k) => { const r = 0.5 + 0.5 * sen(t * 0.22), o = sen(t * 0.095), w = vez(t, 6.4, 1.5, 1.9, 0.4); soma(c, k, { ti: -2 * r, hi: 1.1 * r + 2 * w, qy: 0.005 * r, Ls: 1.2 * r + 8 * w, Rs: 2.4 * r, qx: 0.016 * o, qt: -0.9 * o, tt: 1.1 * o + 2 * w, hg: 6 * sen(t * 0.06) + 9 * w, Lg: 34 * w, Lel: 7 * w, Lr: -0.03 * w, Rel: 1.4 * r, Rd: 4 * sen(t * 0.2) }); };

export default {
  remate: REMATES.kaelen, chegada: CHEGA.kaelen,
  canhoto: true, massa: 1.15, sobra: 0.95, mola: [4, 0.46], passoT: 0.14, passoAlto: 0.1,
  formas: {
    ...FORMAS_CENAS,
    pistao: { Index: [30, 40, 24, 3], Middle: [36, 46, 27, 0], Ring: [42, 50, 30, -2], Pinky: [48, 54, 32, -5], Thumb: [10, 22, 16, -20] }, // a de ferro, meio aberta
    fecho: { Index: [66, 80, 48, 0], Middle: [68, 82, 48, 0], Ring: [70, 84, 50, 0], Pinky: [70, 82, 48, 0], Thumb: [20, 60, 56, -104] }, // quase punho
    aperto: { Index: [34, 44, 26, 7], Middle: [38, 48, 28, 2], Ring: [42, 50, 30, -3], Pinky: [46, 52, 30, -8], Thumb: [18, 26, 20, -8] }, // agarra o braço de ferro por fora
    concha: { Index: [14, 24, 18, 6], Middle: [18, 28, 20, 2], Ring: [22, 30, 20, -3], Pinky: [26, 32, 20, -8], Thumb: [4, 14, 10, 2] }, // assenta no núcleo do ombro
    prende: { Index: [40, 52, 34, 8], Middle: [46, 58, 36, 2], Ring: [50, 60, 38, -4], Pinky: [54, 62, 38, -10], Thumb: [20, 34, 28, -4] }, // a garra de ferro no ombro do outro
    leque: { Index: [-6, 4, 4, 12], Middle: [-2, 6, 5, 4], Ring: [2, 8, 6, -5], Pinky: [6, 10, 8, -15], Thumb: [-8, 4, 6, 8] },
  },
  /** O que os dedos fazem sozinhos. Os de ferro andam aos trancos: um fecha, segura, e o vizinho vai. */
  vida: {
    ...VIDA_CENAS,
    pistao: (t, f, o) => { const u = (t * 0.42 - f * 0.55) % 1, v = u < 0 ? u + 1 : u, b = v < 0.16 ? liso(v / 0.16) : v < 0.46 ? 1 : v < 0.64 ? 1 - liso((v - 0.46) / 0.18) : 0; return (32 * b - 7) * (o.qual === 'Thumb' ? 0.3 : o.junta ? 0.9 : 0.75); },
    fecho: (t, f) => 5 * Math.sin(t * 5 - f * 6), aperto: (t, f) => 3 * Math.sin(t * 13 - f * 5), concha: (t, f) => 3 * Math.sin(t * 6 - f * 5), prende: (t, f) => 4 * Math.sin(t * 7 - f * 6), leque: (t, f, o) => 4 * Math.sin(t * 3 - f * 6) * (o.junta ? 1 : 0.6),
    frouxa: (t, f, o) => 7 * Math.sin(t * 2.6 - f * 5) * (o.qual === 'Thumb' ? 0.4 : 1),
  },
  guarda: GUARDA, parado: DE_PE,
  respira: vive(descanso, holandes),
  // andando, o lado do ferro balança menos e mais devagar; correndo, o ferro vai recolhido junto ao peito e quem marca o compasso é o outro braço
  passada: { curta: 1.26, longa: 3.02, apoio: 0.32, alto: 0.32, quica: 0.062, voo: 0.055, rebola: 0.022, gira: 9, tronco: 19, agacha: 0.895, base: 0.03, calcanhar: 14, joelho: 5, anda: { base: 0.03, agacha: 0.965, rebola: 0.026, gira: 7, calcanhar: 15, joelho: 6 }, ronda: { base: 0.05, agacha: 0.92, joelho: 8 },
    bracos: ((R, L) => (c, gd, x) => { R(c, gd, x); L(c, gd, x); })(
      bracosDeCorrida({ lados: 'R', anda: [{ a: -22, f: 14, o: 9, i: 5, g: 18 }, { a: 24, f: 32, o: 8, i: 14, g: 22 }], corre: [{ a: -60, f: 78, o: 16, i: 4, g: 10 }, { a: 36, f: 100, o: 11, i: 22, g: 16, s: 5 }], guarda: 2.2 }),
      bracosDeCorrida({ lados: 'L', anda: [{ a: -11, f: 16, o: 13, i: 5, g: 18, s: -3 }, { a: 14, f: 22, o: 12, i: 10, g: 24, s: -1 }], corre: [{ a: -30, f: 92, o: 24, i: 14, g: 20, m: 1, s: 2 }, { a: 20, f: 104, o: 20, i: 28, g: 26, m: 1, s: 6 }], guarda: 1.4 })) },
  sobe: { R: [40, -14, 0.68, 60, 30], dR: 'frouxa', L: [14, -34, 0.6, 54, 34], dL: 'fecho', pD: { ar: [6, -30, 0.6], ponta: 24, j: 8 }, pE: { ar: [170, -72, 0.86], ponta: 40 } },
  desce: { R: [66, 22, 0.8, 60, 30], dR: 'leque', L: [48, -22, 0.76, 66, 30], dL: 'pistao', pD: { ar: [4, -58, 0.8], ponta: 14 }, pE: { ar: [174, -82, 0.82], ponta: 20 } },
  acoes: {
    ...Object.fromEntries(['gesto_chamar', 'gesto_peito', 'gesto_reverencia', 'gesto_gargalhada', 'gesto_pescoco'].map((n) => [n, GESTOS_[n]])),
    // ---------- mãos ----------
    // Jab — a mão de carne, curta e seca: vai e já voltou
    jab: vira(K.jab(KH, { 1: { t: [12, 2, 2] } })),
    // Direto de ferro — quadril, ombro, e por último os quilos do braço
    direto: vira(K.direto(KH, { op: { ferro: true }, 0: { t: [12, -2, 3] }, 1: { q: [0.02, 0.84, 0.05], t: [13, -10, 3] } })),
    // Gancho curto da mão da frente, preso ao giro do quadril
    gancho: vira(K.gancho(KH, { op: { perto: 0.18 } })),
    // Direto na costela — os joelhos dobram, a cabeça sai da linha, e o ferro entra por baixo do cotovelo dele
    corpo: vira(K.direto(KH, { op: { alvo: 'barriga', ferro: true, forte: true, arco: { incl: 0.3, de: -1.4, ate: 0.8, raio: 1.5, alto: 1.15 } }, 0: { q: [-0.02, 0.78, -0.05], t: [18, -4, -6] }, 1: { q: [0.03, 0.7, 0.06], qr: [12, -8, 0], t: [20, -10, 2] }, 2: { q: [0.06, 0.69, 0.2], qr: [14, 26, 4], t: [20, 24, 8], c: [-12, -8, 4], R: [-20, -12, 0.985, 50, 88] }, 3: { q: [0.065, 0.68, 0.21], qr: [14, 32, 4], t: [21, 28, 8], c: [-12, -10, 4], R: [-25, -13, 0.95, 50, 88] }, 4: { q: [0.03, 0.8, 0.08], t: [15, 14, 0] } })),
    // Gancho de baixo com o ferro: some atrás da guarda e sobe com as duas pernas
    uper: vira(K.uper(KH, { op: { perto: 0.16, ferro: true } })),
    // Cotovelo de ferro — de dentro para fora da distância do soco
    cotovelo: vira(K.cotovelada(KH, { op: { perto: 0.24, ferro: true } })),
    // Sobremão — a cabeça sai para fora e o ferro cai por cima do ombro dele
    sobremao: vira(K.sobremao(KH, { op: { ferro: true } })),
    // Martelo — ergue o braço inteiro como quem levanta uma marreta e larga o peso
    martelo: vira(K.martelo(KH, { op: { ferro: true, chao: 1.1 }, 1: { q: [-0.01, 0.955, -0.08], t: [-10, -18, 6], R: [42, 80, 0.8, 54, 0], sR: 22, L: [-8, 6, 0.74, 24, 56] }, 2: { q: [0.03, 0.74, 0.2], t: [24, 26, 0] }, 3: { q: [0.04, 0.63, 0.22], t: [35, 30, 0] } })),
    // Punho giratório — o pé da frente cruza, ele some de costas, e quem aparece é o ferro, com as costas do punho
    giro: fases({ membro: 'Left', giro: 360, alvo: 'cabeca', mira: false, forte: true, ferro: true, arco: { incl: 0.08, de: 2.4, ate: -1.1, raio: 1.6, alto: 1.62 } },
      [0, { q: [0, 0.85, 0.02], qr: [7, 6, 0], t: [13, -14, 0], L: [-16, 2, 0.46, 40, 50], mL: 1, R: [-8, 10, 0.52, 20, 34], dR: 'frouxa', pD: [0.03, 0.22, -26, 10, 10], pE: [0.1, -0.22, 34, 18, 10] }],
      [0.6, { q: [0, 0.83, 0.03], qr: [6, -30, 0], t: [12, -26, 0], c: [2, -26, 0], olho: 0.6, L: [-46, 4, 0.4, 70, 60], mL: 1, sL: 8, R: [-14, 2, 0.48, 30, 40], dR: 'frouxa', pD: [0.03, 0.14, -30, 24, 10], pE: [0.07, -0.14, 30, 30, 8] }],
      [1, { q: [0, 0.855, 0.1], qr: [4, -58, 2], t: [6, 4, 2], c: [2, 24, 0], olho: 1, L: [40, 12, 0.95, 84, 84], mL: 1, sL: 16, R: [30, -24, 0.56, 50, 40], dR: 'fecho', pD: [0.06, 0.2, 20, 12, 10], pE: [0.08, 0.02, 60, 30, 8] }, 1],
      [2, { q: [0, 0.85, 0.1], qr: [4, -24, 2], t: [7, 10, 2], c: [2, 8, 0], olho: 1, L: [68, 4, 0.9, 80, 80], mL: 1, sL: 10, R: [40, -20, 0.6, 50, 40], dR: 'fecho', pD: [0.07, 0.24, 10, 6, 10], pE: [0.09, -0.12, 40, 22, 8] }],
      [2.45, { q: [0, 0.86, 0.03], qr: [6, 14, 0], t: [10, -4, 0], L: [26, 0, 0.62, 46, 46], dL: 'fecho', pD: [0.08, 0.26, 4, 6, 9], pE: [0.1, -0.22, 38, 16, 8] }], [3, {}]),
    // Soco voador — a perna de trás finge a joelhada, chuta o vazio, e o ferro sai do mesmo impulso
    salto: fases({ membro: 'Left', alvo: 'cabeca', forte: true, solto: true, reto: true, ferro: true, arco: { incl: -0.2, de: 1.4, ate: -0.8, raio: 1.5, alto: 1.7 } },
      [0, { q: [0.01, 0.8, 0], qr: [10, 24, 0], t: [16, -6, 0], L: [4, 6, 0.42, 26, 30], mL: 1, R: [-2, 14, 0.54, 16, 30], dR: 'frouxa', pD: [0.07, 0.24, 4, 0, 14], pE: { ar: [8, -46, 0.62], ponta: 24, j: 8 } }],
      [0.56, { q: [0, 0.98, 0.04], qr: [2, 34, 0], t: [4, 10, 0], c: [2, 0, 0], L: [14, 12, 0.42, 40, 30], mL: 1, sL: 8, R: [-12, 14, 0.72, 24, 50], dR: 'frouxa', pD: [0.05, 0.16, 8, 44, 4], pE: { ar: [4, 8, 0.44], ponta: 30, j: 6 } }],
      [1, { q: [-0.03, 1.04, 0.24], qr: [18, -26, -2], t: [10, -22, -4], c: [-14, 8, -4], L: [-20, 12, 0.985, 50, 90], mL: 1, sL: 20, R: [10, -4, 0.5, 40, 40], dR: 'fecho', pD: { ar: [8, -66, 0.82], ponta: 34, j: 6 }, pE: { ar: [172, -24, 0.9], ponta: 50, j: 6 } }, 1],
      [2, { q: [-0.03, 0.98, 0.26], qr: [16, -32, -2], t: [12, -26, -4], c: [-12, 10, -4], L: [-25, 6, 0.95, 50, 90], mL: 1, sL: 16, R: [14, -8, 0.52, 40, 40], dR: 'fecho', pD: { ar: [6, -70, 0.94], ponta: 14 }, pE: { ar: [172, -40, 0.92], ponta: 46, j: 6 } }],
      [2.45, { q: [0, 0.8, 0.1], qr: [12, 8, 0], t: [16, -8, 0], L: [-10, 4, 0.58, 26, 44], dL: 'fecho', R: [4, 8, 0.56, 24, 32], dR: 'frouxa', pD: [0.09, 0.32, 2, 0, 14], pE: [0.1, -0.26, 36, 26, 12] }], [3, {}]),
    // ---------- pernas ----------
    // Chute baixo — a assinatura da escola: a canela de trás desce em diagonal na coxa, com o ombro caindo junto
    baixo: vira(K.circular(KC, { el: -30, op: { arco: { incl: 0.3, de: -2, ate: 1.2, raio: 1.6, alto: 0.75 } }, 3: { R: [70, -40, 0.86, 40, 20], dR: 'pistao', t: [8, -26, 14] }, 4: { dR: 'pistao', R: [88, -46, 0.86, 40, 20] } })),
    // Ceifa — o mesmo chute com o corpo inteiro caindo em cima: tira a perna de baixo dele
    ceifa: vira(K.circular(KC, { el: -38, op: { forte: true, arco: { incl: 0.36, de: -2.2, ate: 1.4, raio: 1.75, alto: 0.6 } }, 1: { q: [0.06, 0.9, 0.05] }, 2: { q: [0.09, 0.85, 0.12], t: [10, -20, 14] }, 3: { q: [0.12, 0.8, 0.17], qr: [-2, 78, -26], t: [18, -28, 20], c: [-4, 0, 8], R: [78, -26, 0.9, 40, 20], dR: 'pistao', pE: [0.08, 0.24, 112, 20, 14] }, 4: { q: [0.12, 0.78, 0.17], t: [22, -44, 16], R: [98, -34, 0.9, 40, 20], dR: 'pistao', pE: [0.08, 0.24, 134, 16, 16] } })),
    // Troca de base — os pés trocam no ar e a canela da frente entra na costela
    troca: frente(K.circular(KC, { el: 8 }), { 3: { L: [70, -40, 0.88, 40, 20], dL: 'solta' } }),
    // Chute alto — depois de tanto chute baixo, a guarda desce; aí ele sobe
    alto: vira(K.circular(KC, { el: 38, op: { forte: true }, 3: { dR: 'pistao' }, 4: { dR: 'pistao' } })),
    // Empurrão com a sola da perna da frente: abre a distância
    teep: vira(K.teep(KH, { 2: { dL: 'solta' }, 3: { dL: 'solta' } })),
    // Joelhada — as duas mãos na nuca, a de ferro por cima
    joelho: vira(K.joelhada(KH, { op: { perto: 0.26, forte: true }, maos: { dL: 'prende', dR: 'prende' } })),
    // Investida — corre atrás do próprio antebraço de ferro e o abre no peito do rival
    investida: fases({ membro: 'Left', alvo: 'peito', forte: true, corre: true, mira: false, ferro: true, arco: { incl: 0.12, de: 1.6, ate: -0.9, raio: 1.5, alto: 1.35 } },
      [0, { q: [0, 0.84, 0], qr: [12, 6, 0], t: [16, -8, 0], c: [-6, 0, 0], ...ESCUDO, R: [20, -20, 0.52, 44, 34], dR: 'fecho' }],
      [0.6, { q: [0.02, 0.8, -0.02], qr: [14, 20, 0], t: [18, 14, 2], c: [-6, -10, 0], ...ESCUDO, L: [-34, 20, 0.44, 46, 74], sL: 16, R: [10, -4, 0.54, 34, 34], dR: 'fecho', pD: [0.08, 0.3, 4, 0, 14], pE: [0.1, -0.3, 40, 24, 14] }],
      [1, { q: [-0.03, 0.78, 0.28], qr: [14, -34, -4], t: [14, -24, -6], c: [-10, 18, 2], L: [-6, 14, 0.56, 96, 74], mL: 1, sL: 24, R: [54, -30, 0.7, 54, 40], dR: 'fecho', pE: [0.1, 0.34, 6, 0, 18], pD: [0.09, -0.34, 40, 48, 4] }, 1],
      [2, { q: [-0.03, 0.78, 0.31], qr: [14, -44, -4], t: [14, -32, -6], c: [-10, 24, 2], L: [24, 8, 0.7, 96, 80], mL: 1, sL: 18, R: [62, -32, 0.74, 54, 40], dR: 'fecho', pE: [0.1, 0.36, 6, 0, 18], pD: [0.09, -0.34, 42, 50, 4] }],
      [2.45, { q: [0, 0.83, 0.12], qr: [10, 4, 0], t: [14, -8, 0], L: [10, 2, 0.56, 40, 44], dL: 'fecho', R: [8, 6, 0.58, 24, 32], dR: 'frouxa', pD: [0.09, 0.28, 2, 14, 11], pE: [0.1, -0.24, 36, 20, 10] }], [3, {}]),
    // ---------- no ar ----------
    // Joelho no ar, por cima do ombro: cai do outro lado do rival
    voadora: fases({ membro: 'Joelho', lado: 'Left', alvo: 'peito', solto: true, arco: { incl: 1.4, de: -1.5, ate: 0.5, raio: 1.3, alto: 1.15 } },
      [0, { q: [0, 0.95, 0], qr: [6, 10, 0], t: [10, -4, 0], R: [-4, 10, 0.66, 30, 40], dR: 'frouxa', L: [26, -26, 0.6, 50, 34], dL: 'fecho', pE: { ar: [10, -40, 0.56], ponta: 34, j: 8 }, pD: { ar: [4, -60, 0.7], ponta: 30 } }],
      [0.55, { q: [0, 1, 0], qr: [-4, 16, 2], t: [8, 4, 0], R: [-14, 18, 0.82, 34, 60], dR: 'aberta', L: [50, -10, 0.68, 60, 34], dL: 'fecho', pE: { ar: [6, -14, 0.46], ponta: 44, j: 8 }, pD: { ar: [172, -70, 0.7], ponta: 44 } }],
      [1, { q: [-0.02, 1.02, 0.12], qr: [-22, -10, 5], t: [16, 6, -4], c: [4, 0, 0], R: [-20, -8, 0.58, 54, 60], dR: 'prende', L: [66, -34, 0.78, 60, 34], mL: 1, pE: { ar: [-4, 18, 0.45], ponta: 54, j: 2 }, pD: { ar: [172, -62, 0.82], ponta: 50 } }, 1],
      [2, { q: [-0.02, 1.02, 0.12], qr: [-20, -14, 5], t: [18, 8, -4], c: [4, 0, 0], R: [-24, -18, 0.56, 54, 60], dR: 'prende', L: [72, -40, 0.8, 60, 34], mL: 1, pE: { ar: [-4, 14, 0.45], ponta: 54, j: 2 }, pD: { ar: [172, -64, 0.84], ponta: 50 } }],
      [2.5, { q: [0, 0.95, 0], qr: [8, 6, 0], t: [16, -4, 0], R: [30, 4, 0.7, 50, 40], dR: 'frouxa', L: [36, -16, 0.7, 50, 34], dL: 'fecho', pE: { ar: [4, -58, 0.8], ponta: 24 }, pD: { ar: [6, -66, 0.84], ponta: 24 } }], [3, {}]),
    // Bate-estaca — arma o ferro lá em cima, cai com ele na frente e crava o punho
    estaca: vira(veste(MERGULHO, { chao: 1.8, ferro: true }, { L: [10, -8, 0.6, 40, 34], dL: 'frouxa', R: [20, 10, 0.5, 40, 30] }, { dL: 'leque' }, { dL: 'leque' }, { dL: 'leque', L: [92, 6, 0.84, 50, 30] }, { dL: 'leque', L: [96, 10, 0.84, 50, 30] }, { dL: 'frouxa' })),
    // Chute que cai — a perna de trás passa por cima e desce na cabeça de quem esperava lá embaixo
    chuteQueda: vira(veste(VOADORA, { alvo: 'cabeca', forte: true, mergulha: true, arco: { incl: 1.2, de: 1.6, ate: -0.6, raio: 1.7, alto: 1.4 } }, { L: [-4, 10, 0.6, 30, 40], dL: 'frouxa', R: [30, -20, 0.6, 50, 34], dR: 'fecho' }, { qr: [-12, 14, -12], pD: { ar: [12, 40, 0.8], ponta: 0, j: 10 }, L: [24, 14, 0.74, 50, 40], dL: 'frouxa', dR: 'fecho' }, { q: [0, 0.94, 0.1], qr: [-6, 40, -24], t: [12, -20, 14], pD: { ar: [0, -14, 0.985], ponta: 10, j: 6 }, dL: 'frouxa', dR: 'fecho' }, { q: [0, 0.84, 0.12], qr: [6, 34, -16], t: [18, -16, 10], pD: { ar: [0, -40, 0.96], ponta: 10, j: 6 }, dL: 'frouxa', dR: 'fecho' }, { q: [0, 0.8, 0.05] })),

    // ---------- Trava de Pulso ----------
    // a de ferro vai ao ombro, a de carne, ao pulso
    agarrar: fases({ membro: 'Left', alvo: 'peito' },
      [0, { q: [0.01, 0.86, -0.03], qr: [6, 20, 0], t: [10, -6, 0], L: [10, 0, 0.5, 40, 40], dL: 'leque', R: [2, 2, 0.6, 30, 40], dR: 'leque' }],
      [0.6, { q: [0, 0.83, 0.01], qr: [8, 4, 0], t: [11, -4, 0], L: [16, 14, 0.62, 56, 66, 0, -26], dL: 'leque', sL: 10, R: [-4, -8, 0.78, 34, 60], dR: 'leque', pD: [0.08, 0.34, 2, 0, 12, 0.02], pE: [0.1, -0.26, 34, 20, 8] }],
      [1, { q: [-0.01, 0.82, -0.03], qr: [6, -14, 0], t: [10, -10, -2], c: [-2, 4, 0], L: [-4, 10, 0.97, 60, 86, 0, -20], dL: 'leque', sL: 18, R: [0, -14, 0.9, 40, 60], dR: 'leque', pD: [0.08, 0.34, 0, 0, 14], pE: [0.1, -0.3, 26, 34, 6] }, 1],
      [2, { q: [-0.01, 0.82, -0.04], qr: [6, -16, 0], t: [10, -12, -2], c: [-2, 6, 0], L: [-8, 6, 0.93, 60, 86], dL: 'prende', sL: 14, R: [-4, -18, 0.86, 40, 60], dR: 'prende', pD: [0.08, 0.34, 0, 0, 14], pE: [0.1, -0.3, 26, 34, 6] }],
      [2.5, { q: [0, 0.86, 0.06], qr: [7, 12, 0], t: [12, -6, 0], L: [2, 6, 0.6, 30, 44], dL: 'fecho', R: [0, 6, 0.6, 24, 40], dR: 'frouxa' }], [3, {}]),
    // trava o pulso e abre a guarda dele; o ferro puxa pelo ombro para cima do joelho de trás. Depois o empurra um palmo, e ele fica aberto
    arremessar: cena(0.9, { solta: 0.62, membro: 'Joelho', lado: 'Left', acerto: [0.42, 0.5] },
      [0, { q: [0, 0.83, 0.12], qr: [9, -8, 0], t: [14, -6, 0], c: [-4, 0, 0], L: [0, 10, 0.86, 60, 80], dL: 'prende', sL: 12, R: [6, -16, 0.8, 44, 60], dR: 'prende', pD: [0.08, 0.36, 2, 0, 12], pE: [0.1, -0.28, 30, 30, 8] }],
      [0.14, { q: [0.01, 0.8, 0.06], qr: [6, 10, 0], t: [8, 8, -2], c: [-4, -8, 0], L: [2, 8, 0.74, 66, 78], dL: 'prende', sL: 10, R: [38, -22, 0.76, 56, 50], dR: 'prende', pD: [0.08, 0.34, 4, 0, 14], pE: [0.11, -0.32, 36, 20, 12] }, 1],
      [0.24, { q: [0.01, 0.82, 0.02], qr: [4, 18, 0], t: [6, 12, -2], c: [-4, -10, 0], L: [4, 4, 0.66, 66, 74], dL: 'prende', sL: 8, R: [46, -26, 0.74, 60, 46], dR: 'prende', pD: [0.08, 0.33, 4, 0, 13], pE: [0.11, -0.32, 38, 30, 10] }],
      ...K.clinche({ ...KH, z: 0.36 }, 0.32, 0.42, { L: [-10, -2, 0.6, 62, 70], dL: 'prende', sL: 6, R: [42, -34, 0.72, 60, 44], dR: 'prende' }, true),
      [0.62, { q: [0, 0.85, 0.12], qr: [8, -12, 0], t: [12, -10, 0], c: [0, 2, 0], L: [-2, 6, 0.92, 60, 80, 0, -40], dL: 'leque', sL: 14, R: [6, 0, 0.62, 34, 44], dR: 'frouxa', pD: [0.08, 0.32, 2, 0, 12], pE: [0.1, -0.2, 30, 30, 8] }, 1],
      [0.76, { q: [0, 0.865, 0.05], qr: [6, 10, 0], t: [11, -8, 0], L: [6, 6, 0.58, 30, 38], dL: 'fecho', R: [0, 14, 0.58, 18, 30], dR: 'frouxa', pD: [0.08, 0.29, 2, 4, 9], pE: [0.1, -0.24, 34, 18, 8] }], [0.9, {}]),

    // ---------- Ativação do Código ----------
    // 0 a 0,10 s: a direita aperta o núcleo do ombro. 0,10 a 0,24: desce e segura o antebraço, que treme. Depois larga, e o ferro sai. `toca`: a mão acompanha de verdade o ponto do outro braço (../boneco.js)
    habilidade: fases({ membro: 'Left', alvo: 'peito', forte: true, reto: true, ferro: true, treme: true, rapido: 58,
      toca: [[0, 0.105, 'Right', 'LeftShoulder', NUCLEO], [0.115, 0.262, 'Right', 'LeftForeArm', ...ANTEBRACO]],
      jeito: (c, t) => { const k = t < 0.09 ? 0 : t < 0.25 ? 0.35 + 0.65 * liso((t - 0.09) / 0.14) : Math.max(0, 1 - (t - 0.25) / 0.05); if (!k) return; const a = Math.sin(t * 173) * k, b = Math.sin(t * 131 + 1) * k; soma(c, 1, { Lel: 2.4 * a, Laz: 1.9 * b, Lg: 5 * a, Rel: 1.2 * a, tt: 0.9 * b, tg: 0.8 * a, ht: 1.8 * a, hi: 5 * k + 1.2 * b, Ls: 7 * k + 2 * a, Rs: 7 * k, qy: 0.004 * a }); } },
      [0, { q: [0, 0.885, -0.02], qr: [3, 10, 0], t: [8, -4, -2], c: [10, 16, 4], olho: 0.6, L: [2, -48, 0.6, 34, 30], dL: 'fecho', sL: 6, ...NO_OMBRO }],
      [0.2, { q: [0, 0.86, -0.03], qr: [4, 8, 0], t: [13, 2, -3], c: [14, 20, 6], olho: 0.4, L: [0, -50, 0.58, 34, 30], mL: 1, sL: 12, ...NO_OMBRO, pD: [0.1, 0.24, 6, 0, 12], pE: [0.13, -0.24, 34, 6, 12] }, 1],
      [0.36, { q: [0, 0.82, -0.04], qr: [6, 10, 0], t: [20, 4, -3], c: [8, 10, 4], olho: 0.8, L: [-2, -46, 0.56, 36, 26], mL: 1, sL: 12, ...NO_FERRO, pD: [0.1, 0.26, 6, 0, 16], pE: [0.13, -0.27, 36, 6, 16] }],
      [0.66, { q: [0.01, 0.79, -0.06], qr: [7, 18, 0], t: [22, 10, -4], c: [2, 0, 2], olho: 1, L: [4, -42, 0.53, 40, 24], mL: 1, sL: 14, ...NO_FERRO, pD: [0.1, 0.28, 4, 0, 18], pE: [0.13, -0.3, 40, 8, 18] }],
      [0.84, { q: [0.02, 0.78, -0.07], qr: [6, 40, 0], t: [16, 22, -4], c: [0, -14, 0], olho: 1, L: [44, -6, 0.52, 70, 30], mL: 1, sL: 16, R: [-8, 6, 0.8, 34, -70], dR: 'leque', sR: 8, pD: [0.09, 0.32, 2, 0, 16], pE: [0.12, -0.32, 44, 10, 16] }],
      [1, { q: [-0.04, 0.76, 0.27], qr: [12, -40, -3], t: [14, -34, -5], c: [-6, 14, -4], olho: 1, L: [-20, -3, 0.985, 50, 90], mL: 1, sL: 22, R: [34, -30, 0.5, 60, 0], dR: 'fecho', pD: [0.09, 0.48, 0, 0, 18], pE: [0.06, -0.34, 0, 60, -4] }, 1],
      [1.5, { q: [-0.03, 0.8, 0.17], qr: [4, -34, -3], t: [4, -26, -5], c: [-2, 10, -4], olho: 1, L: [-14, 9, 0.93, 50, 90], mL: 1, sL: 26, R: [44, -26, 0.56, 60, 40], dR: 'leque', pD: [0.09, 0.46, 0, 6, 14], pE: [0.07, -0.33, 6, 52, 0] }], // o coice da rajada empurra o ombro para trás
      [2, { q: [-0.03, 0.8, 0.18], qr: [7, -36, -3], t: [9, -28, -5], c: [-4, 12, -4], olho: 1, L: [-18, 1, 0.93, 50, 90], mL: 1, sL: 18, R: [44, -30, 0.58, 60, 40], dR: 'frouxa', pD: [0.09, 0.46, 0, 0, 15], pE: [0.07, -0.33, 6, 54, 0] }],
      [2.4, { q: [0, 0.83, 0.08], qr: [7, 0, -2], t: [14, -10, -6], c: [6, 6, 4], olho: 0.8, L: [8, -44, 0.76, 40, 40], dL: 'pistao', sL: -4, R: [4, 4, 0.58, 24, 34], dR: 'frouxa', pD: [0.09, 0.36, 2, 0, 12], pE: [0.1, -0.28, 28, 30, 8] }], // esfria: o braço cai, os dedos abrem
      [3, {}]),

    // ---------- defesa ----------
    // o antebraço de ferro em pé na frente do rosto, e a palma da outra mão calçando por trás
    defesa: cena(Infinity, { anda: true, rapido: 46, toca: [[0, 1e9, 'Right', 'LeftForeArm', [0.3, 0, 0], [-0.11, -0.05, -0.03]]] }, [0, { q: [0, 0.84, -0.05], qr: [8, -4, 0], t: [15, -8, -2], c: [10, 6, 0], ...ESCUDO, R: [-34, 12, 0.44, 40, 60, 0, -30], dR: 'palma', sR: 10 }]),
    // o aparo: curto. O ferro bate no golpe de lado, e o corpo nem sai do lugar
    tapa: cena(0.42, { leve: true, anda: true, rapido: 60 },
      [0, { ...ESCUDO, q: [0, 0.85, -0.03], qr: [6, 2, 0], t: [13, 2, 0], c: [6, -4, 0], R: [0, 13, 0.52, 18, 30], dR: 'fecho', sR: 8 }], [0.07, { q: [0, 0.85, 0.02], qr: [6, -8, 0], t: [12, -16, -2], c: [5, 8, 0], L: [18, 20, 0.6, 44, 100], mL: 1, sL: 14, R: [0, 13, 0.5, 18, 30], dR: 'fecho', sR: 8 }, 1],
      [0.22, { q: [0, 0.86, 0], qr: [6, 0, 0], t: [11, -12, -2], L: [22, 12, 0.58, 44, 80], dL: 'fecho', sL: 8, R: [0, 14, 0.55, 18, 30], dR: 'frouxa', sR: 8 }], [0.42, {}]),
    // Passo de rua — cai de lado por baixo da linha do soco, com o ferro colado no rosto, e sai já na base
    esquiva: cena(0.32, { solto: true, rapido: 46 },
      [0, { q: [0.02, 0.7, 0.06], qr: [18, 16, 6], t: [22, -14, 8], c: [-10, 0, -8], ...ESCUDO, R: [34, -36, 0.7, 50, 34], dR: 'leque', pD: [0.06, 0.4, 2, 0, 16], pE: { ar: [168, -46, 0.94], ponta: 44, j: 6 } }],
      [0.19, { q: [0.01, 0.74, 0.04], qr: [14, 20, 3], t: [18, -12, 4], c: [-4, 0, -4], ...ESCUDO, R: [14, -10, 0.62, 34, 34], dR: 'frouxa', pD: [0.07, 0.34, 2, 0, 14], pE: [0.1, -0.32, 36, 44, 10] }], [0.32, { ...GUARDA, q: [0.012, 0.84, 0] }]),
    esquivaTras: cena(0.32, { solto: true, rapido: 46 },
      [0, { q: [0, 0.8, -0.1], qr: [-6, 24, 0], t: [-2, -12, 0], c: [6, 0, 0], ...ESCUDO, R: [0, 6, 0.7, 30, 44], dR: 'leque', pD: { ar: [2, -60, 0.92], ponta: 18 }, pE: [0.1, -0.2, 40, 6, 14] }],
      [0.19, { q: [0, 0.8, -0.07], qr: [4, 26, 0], t: [8, -10, 0], c: [4, 0, 0], ...ESCUDO, R: [0, 12, 0.62, 20, 34], dR: 'frouxa', pD: [0.08, 0.34, 2, -8, 8], pE: [0.11, -0.28, 38, 10, 14] }], [0.32, { ...GUARDA, q: [0.012, 0.85, -0.03] }]),
    // cai, e quem o levanta é o braço de ferro
    tombo: tombo({ dur: 1.2, mao: 'L', peso: 0.35, punho: 0.3 },
      [0, { q: [0, 0.8, -0.1], qr: [-26, 0, 0], t: [-16, -6, 0], c: [-20, -6, 0], olho: 0, R: [36, 14, 0.8, 40, 10], dR: 'leque', L: [44, -16, 0.84, 40, 10], dL: 'pistao', pE: { ar: [8, -64, 0.8], ponta: 12 }, pD: { ar: [6, -50, 0.86], ponta: 12 } }],
      [0.11, { q: [0, 0.45, -0.23], qr: [-62, 0, 4], t: [-4, -8, 0], c: [0, 0, 0], olho: 0, R: [66, -4, 0.86, 40, 20], dR: 'leque', L: [62, -34, 0.88, 40, 20], dL: 'pistao', fL: 1, fR: 1, pE: { ar: [8, -14, 0.8], ponta: 22 }, pD: { ar: [6, 2, 0.88], ponta: 22 } }],
      [0.22, { q: [0, 0.02, -0.21], qr: [-86, 0, 0], t: [4, -4, 0], c: [16, 0, 0], olho: 0, R: [80, -18, 0.92, 20, 60], dR: 'solta', L: [74, -36, 0.92, 20, 60], dL: 'pistao', fL: 1, fR: 1, pE: { ar: [10, 26, 0.78], ponta: 30 }, pD: { ar: [8, 40, 0.84], ponta: 30 } }, 1]),

    // ---------- fora da luta ----------
    // no menu: olha a mão de ferro, fecha e abre os dedos, gira o punho, e com a outra aperta o núcleo do ombro, como quem confere um curativo
    pose: cena(Infinity, { propria: true, laco: [0, 11], toca: [[6.1, 7.5, 'Right', 'LeftShoulder', NUCLEO]] },
      [0, { ...DE_PE }], [1.5, { ...DE_PE, q: [-0.008, 0.97, 0], t: [0, 2, -3], c: [0, 8, 1] }],
      [2.2, { ...DE_PE, t: [2, 2, -2], c: [16, 12, 6], olho: 0.1, L: [-6, -22, 0.6, 36, -70, 0, 0], dL: 'leque', sL: 4 }], [2.8, { ...DE_PE, t: [2, 2, -2], c: [17, 12, 6], olho: 0.1, L: [-6, -21, 0.59, 36, -74, 0, 8], dL: 'fecho', sL: 4 }], [3.5, { ...DE_PE, t: [2, 2, -2], c: [17, 12, 4], olho: 0.1, L: [-6, -22, 0.6, 36, -66, 0, -6], dL: 'leque', sL: 4 }], [4.2, { ...DE_PE, t: [2, 2, -2], c: [16, 12, 6], olho: 0.1, L: [-4, -22, 0.6, 38, 60, 0, 6], mL: 1, sL: 4 }],
      [5.4, { ...DE_PE, c: [2, 4, 2] }], [6.2, { ...DE_PE, t: [2, 6, -4], c: [8, 24, 8], olho: 0.2, L: [18, -72, 0.92, 40, 22], dL: 'pistao', ...NO_OMBRO, sL: 3 }], [7.3, { ...DE_PE, q: [-0.016, 0.968, 0], t: [0, 7, -2], c: [4, 22, 10], olho: 0.2, L: [18, -70, 0.9, 40, 26], dL: 'fecho', ...NO_OMBRO, sL: 9 }],
      [8.1, { ...DE_PE, t: [-1, 2, -3], c: [-3, -4, 0], olho: 0.8 }], [9.6, { ...DE_PE, q: [-0.02, 0.965, 0], c: [0, -8, -1], olho: 0.9 }], [11, { ...DE_PE }]),
    // vitória: solta o ar, desce o braço de ferro ainda quente, sacode a mão, e pousa os olhos em quem ficou de pé
    vitoria: cena(Infinity, { laco: [3.4, 7.6], mostra: 3.4, rapido: 10, toca: [[0.95, 1.75, 'Right', 'LeftShoulder', [0.2, 0.03, 0.165]]] },
      [0, { ...DE_PE, t: [6, 2, -4], c: [14, 0, 2], olho: 0 }], [0.45, { ...DE_PE, q: [0, 0.955, 0], t: [8, 2, -3], c: [16, 10, 4], olho: 0, L: [-2, -44, 0.57, 36, 26], mL: 1, sL: 8 }], [1, { ...DE_PE, q: [0, 0.95, 0], t: [9, 3, -3], c: [18, 12, 5], olho: 0, L: [-2, -46, 0.56, 36, 26], mL: 1, sL: 8, ...NO_FERRO, R: [-62, 4, 0.8, 60, -60, 0, 0] }],
      [1.65, { ...DE_PE, q: [0, 0.96, 0], t: [4, 3, -3], c: [14, 12, 5], olho: 0, L: [-2, -45, 0.56, 36, 26], dL: 'leque', sL: 4, ...NO_FERRO, R: [-62, 4, 0.8, 60, -60, 0, 0] }], [2.1, { ...DE_PE, t: [-2, 2, -4], c: [4, 4, 2], olho: 0, L: [24, -58, 0.88, 44, 30, 0, 14], dL: 'pistao' }], [2.3, { ...DE_PE, t: [-2, 2, -4], c: [2, 0, 2], olho: 0, L: [24, -62, 0.88, 44, 30, 0, -14], dL: 'leque' }],
      [3.4, { ...DE_PE, t: [-3, 3, -4], c: [-6, -8, 2], olho: 0 }], [5.4, { ...DE_PE, q: [-0.008, 0.97, 0], t: [-1, 3, -2], c: [-7, 8, 0], olho: 0 }], [7.6, { ...DE_PE, t: [-3, 3, -4], c: [-6, -8, 2], olho: 0 }]),
    gesto_propria: GESTO, // a provocação: as poses estão em ./kaelen-cenas.js e a cena em ../provocacoes/sincronia.js
  },
};
