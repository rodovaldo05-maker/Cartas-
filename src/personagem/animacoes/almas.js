// ARAUTO DAS SOMBRAS — três almas no mesmo corpo, e cada uma luta do jeito dela.
// FLUXO: tai chi e baguazhang. Base larga, tudo é círculo; a mão nunca vai reta e nunca para. IMPACTO: muay thai. Guarda alta, impaciente, osso contra osso. SOMBRA: ninjutsu. Agachado, uma perna longe, o selo na frente do rosto; ataca de onde não estava.
// Os números estão em ../golpes.js (kits `almas`, `almas_impacto` e `almas_umbra`); as almas invocadas, em ../almas.js.
import { fases, cena, tombo, bracosDeCorrida, braco, veste, VOADORA, MERGULHO } from './comum.js';
import { I } from '../motor.js';
import * as K from './tecnicas.js';
import { vive, muaythai } from './vivos.js';
import { esquivas } from './sombra-comum.js';
import { REMATES } from './remates.js';
import { CHEGA } from './chegadas.js';

const TAU = Math.PI * 2, liso = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const juntas = (az, el, r, c = 40, g = 40, p = 0, d) => ({ L: [az, el, r, c, g, p, d ?? 0], R: [az, el, r, c, g, p, d ?? 0] });
const LARGO = { pE: [0.16, 0.08, 16, 0, 10], pD: [0.17, -0.08, 26, 0, 10] };
const soma = (c, k, o) => { for (const n in o) c[I[n]] += o[n] * k; };
/** Tique: vale 1 por `dur` segundos, uma vez a cada `cada`. */
const tique = (t, cada, dur, atraso = 0) => { const u = ((t + atraso) % cada) / dur; return u >= 1 ? 0 : liso(u / 0.2) * (1 - liso((u - 0.6) / 0.4)); };
/** O balanço dos braços e, por cima dele, o jeito de cada alma: `extra(canais, passada, { t, vontade, w, ronda })`, com quanto vale andar à vontade, correr e rondar em guarda. */
const jeito = (balanco, extra) => (c, gd, op) => { balanco(c, gd, op); const w = op.solta * op.corre; extra(c, gd, { ...op, w, ronda: (1 - op.vontade) * (1 - w) * (gd.luta ?? 1) * (1 - op.corre) }); };
const comum = { chegada: CHEGA.almas || CHEGA.sombra, remate: REMATES.almas || REMATES.sombra }, queda = tombo({ dur: 1.3, rapido: 22, peso: 0.5 });

// O agarrão começa igual nos três: a mão da frente procura o rival. O que vem depois é de cada um
const procura = (extra, op) => fases({ membro: 'Left', mira: false, ...op },
  [0, { q: [0, 0.8, -0.05], qr: [5, -20, 0], t: [6, 6, 0], L: [20, 0, 0.6, 50, 40], R: [30, -20, 0.5, 50, 40], dL: 'aberta', dR: 'aberta', ...extra }],
  [1, { q: [0, 0.8, 0.16], qr: [8, -34, 0], t: [10, -14, 0], L: [-6, 10, 0.95, 40, 50], R: [6, 6, 0.7, 40, 50], dL: 'aberta', dR: 'aberta', sL: 10, pE: [0.08, 0.5, 0, 0, 10], pD: [0.11, -0.32, 38, 26, 8] }],
  [2, { q: [0, 0.8, 0.14], qr: [6, -30, 0], t: [8, -10, 0], L: [-4, 6, 0.82, 40, 50], R: [6, 4, 0.66, 40, 50], dL: 'frouxa', dR: 'frouxa', pE: [0.08, 0.48, 0, 0, 10], pD: [0.11, -0.32, 38, 26, 8] }], [3, {}]);

/* ------------------------------------------------------------------ FLUXO ------------------------------------------------------------------ */
/** A base do tai chi vestida nas técnicas: funda, tronco no prumo, a mão que não bate sempre aberta, como quem segura uma bola. */
const TC = { h: 0.74, z: 0.44, x: 0.07, i: 1, t: 1, E: { L: [2, 6, 0.8, 34, 40, 0, -50], dL: 'aberta' }, D: { R: [-6, 26, 0.56, 70, 50, 0, -36], dR: 'aberta' }, aE: [10, -10, 0.52, 44, -30], aD: [24, -24, 0.5, 50, -20] };
/** As mãos em volta de uma bola: a de cima com a palma para baixo, a de baixo com a palma para cima. */
const BOLA = (az, alto = 8) => ({ L: [az, alto - 34, 0.5, 60, -60, 0, -10], R: [az * -1 + 4, alto + 8, 0.5, 84, 78, 0, -10], dL: 'aberta', dR: 'aberta' });
const EMPURRA = (e, d) => ({ L: [...e, 46, 62, 0, -62], R: [...d, 46, 62, 0, -62], dL: 'palma', dR: 'palma' });

export const fluxo = {
  ...comum, massa: 1, sobra: 0.7, mola: [3.8, 0.4], passoT: 0.17, passoAlto: 0.07, aperta: [0.25, 0.25],
  guarda: { q: [0, 0.75, -0.04], qr: [1, -40, 0], t: [1, 0, 0], c: [-3, 0, 0], L: [6, -4, 0.86, 30, 62, 0, -64], R: [6, 34, 0.6, 82, 66, 0, -40], dL: 'aberta', dR: 'aberta', sR: 6, pE: [0.08, 0.44, 0, 0, 6], pD: [0.14, -0.3, 48, 0, 10] },
  parado: { q: [0, 0.965, 0], qr: [-1, 0, 0], t: [-2, 0, 0], c: [4, 0, 0], olho: 0.6, L: [8, -30, 0.52, 62, 70], R: [8, -34, 0.5, 62, 60], dL: 'aberta', dR: 'aberta', pE: [0.12, 0.03, 14, 0, 5], pD: [0.12, -0.03, 14, 0, 5] },
  // as duas mãos trocam de lugar em volta de uma bola que ninguém vê; o peso vai e volta entre as pernas
  respira: vive((c, t, k) => { const f = t * 0.26 * TAU, s = Math.sin(f), o = Math.cos(f); soma(c, k, { qy: 0.012 * s, Lel: 6 * s, Rel: 6 * s, Lr: 0.03 * o, Rr: 0.03 * o, ti: -1.5 * s, Ls: 1.5 * s, Rs: 1.5 * s }); },
    (c, t, k) => { const f = t * 0.3 * TAU, s = Math.sin(f), o = Math.cos(f); soma(c, k, { qz: 0.05 * s, qy: -0.026 * Math.abs(o), tg: 13 * o, qg: 5 * s, hg: -8 * o, Laz: 13 * o, Lel: 11 * s, Lr: 0.06 * s, Lg: 22 * o, Ld: 14 * s, Raz: -15 * o, Rel: -12 * s, Rr: 0.08 * o, Rg: -20 * o, Rd: -14 * s, Ls: 2 * s, Rs: -2 * s }); }),
  // andando, o "passo na lama" do baguazhang: o pé sai rente ao chão, a cabeça não sobe nem desce e as mãos levam uma bola que ninguém vê de um lado para o outro. Correndo, passos longos de quem não pesa: uma palma abre o vento, a outra fica para trás, e as duas trocam de lugar
  passada: { curta: 1.62, longa: 3.5, apoio: 0.27, alto: 0.3, quica: 0.014, voo: 0.1, rebola: 0.02, gira: 9, quadril: 2, tronco: 17, agacha: 0.9, base: 0.02, joelho: 3, calcanhar: 9, anda: { agacha: 0.91, sobe: 0.004, alto: 0.035, base: 0.01, rebola: 0.022, gira: 12, inclina: 0 }, ronda: { sobe: 0.003, alto: 0.045 },
    bracos: jeito(bracosDeCorrida({ anda: [{ a: 18, f: 62, o: 22, i: 20, g: 30, m: 0.14 }, { a: 34, f: 66, o: 20, i: 34, g: 44, m: 0.14 }], corre: [{ a: -6, f: 40, o: 34, i: 6, g: 10, m: 0.1 }, { a: 4, f: 44, o: 32, i: 10, g: 14, m: 0.1 }], guarda: 1.4 }),
      (c, gd, { t, vontade, w }) => { const a = Math.sin(t * 1.9), b = Math.cos(t * 1.9), T = t * 1.25, v = Math.tanh(2.6 * Math.sin(T)), e = Math.sin(t * 5.2) * 0.5;
        soma(c, vontade, { Laz: 26 * a, Raz: -26 * a, Lel: 16 * b, Rel: -16 * b, Lr: 0.05 * b, Rr: -0.05 * b, Lg: 26 * b, Rg: -26 * b, tg: 9 * a, tt: 2 * b, hg: -6 * a, ht: -3 * b });
        braco(c, 'L', { a: 62 * Math.max(0, v) - 44 * Math.max(0, -v) + 4 * e, o: 30, f: 34 - 16 * Math.abs(v), i: 10 + 14 * v, g: 20 + 30 * v, p: -34 * v, m: 0.08 }, w); braco(c, 'R', { a: 62 * Math.max(0, -v) - 44 * Math.max(0, v) - 4 * e, o: 30, f: 34 - 16 * Math.abs(v), i: 10 - 14 * v, g: 20 - 30 * v, p: 34 * v, m: 0.08 }, w);
        soma(c, w, { tg: -14 * v, tt: -4 * v, hg: 10 * v, qg: -5 * v }); }) },
  sobe: { ...juntas(44, 6, 0.8, 70, 20), dL: 'aberta', dR: 'aberta' }, desce: { ...juntas(74, 26, 0.86, 80, 10), dL: 'aberta', dR: 'aberta' },
  acoes: {
    // Palma: sai do cotovelo num arco curto e chega com o calcanhar da mão
    palma: K.comMao(K.jab(TC, { op: { circ: true, arco: { incl: 0.3, de: 1.1, ate: -0.5, raio: 1.5, alto: 1.5 } }, 1: { L: [16, -2, 0.66, 44, 10], sL: 6 } }), 'L', 'palma', [-10, -30, -62, -60, -40], [-40, 0, 62, 62, 40]),
    // Chicote (dan bian): a mão da frente vira gancho e puxa para trás; a de trás varre um arco inteiro e abre a palma no fim
    chicote: fases({ membro: 'Right', alvo: 'cabeca', circ: true, arco: { incl: -0.12, de: -2.2, ate: 1.3, raio: 1.9, alto: 1.5 } },
      [0, { q: [-0.01, 0.75, -0.04], qr: [2, -46, 0], t: [2, -10, 0], ...BOLA(16) }],
      [0.6, { q: [-0.05, 0.69, -0.09], qr: [2, -64, 0], t: [2, -28, 2], c: [0, 22, 0], L: [14, 16, 0.76, 50, 40, 0, 10], dL: 'aberta', R: [80, 6, 0.8, 70, -30, 0, -10], dR: 'aberta', sR: 6, pE: [0.06, 0.34, 0, 0, 10], pD: [0.14, -0.34, 54, 0, 14] }],
      [1, { q: [0.03, 0.69, 0.18], qr: [3, 18, 0], t: [2, 20, 2], c: [0, -12, 0], L: [62, 4, 0.84, 70, 20, 0, 60], dL: 'gancho', R: [-8, 12, 0.965, 62, 60, 0, -58], dR: 'palma', sR: 14, sL: 6, pE: [0.07, 0.56, 0, 0, 12], pD: [0.1, -0.4, 22, 26, 0] }],
      [2, { q: [0.03, 0.68, 0.2], qr: [3, 30, 0], t: [2, 28, 2], c: [0, -20, 0], L: [76, 6, 0.88, 76, 20, 0, 62], dL: 'gancho', R: [-34, 12, 0.95, 62, 60, 0, -58], dR: 'palma', sR: 12, pE: [0.07, 0.56, 0, 0, 12], pD: [0.1, -0.4, 14, 34, -2] }],
      [2.45, { q: [0, 0.74, 0.07], qr: [2, -14, 0], t: [2, 10, 0], L: [26, 8, 0.7, 44, 40, 0, -20], dL: 'aberta', R: [-14, 12, 0.66, 60, 50, 0, -40], dR: 'aberta', pE: [0.07, 0.46, 0, 0, 8], pD: [0.12, -0.32, 38, 14, 6] }], [3, {}]),
    // Mãos de nuvem: recolhe o rival num círculo que passa por baixo e devolve com as duas palmas
    nuvem: fases({ membro: 'Ambos', alvo: 'peito', forte: true, reto: true, circ: true, arco: { incl: 1.3, de: -2.2, ate: 0.6, raio: 1.6, alto: 1.2, dobro: true } },
      [0, { q: [0, 0.76, 0], qr: [1, -40, 0], t: [2, 6, 0], ...EMPURRA([10, 34, 0.76], [16, 34, 0.7]) }],
      [0.4, { q: [-0.02, 0.72, -0.12], qr: [0, -48, 0], t: [-3, -12, 0], c: [2, 10, 0], ...EMPURRA([30, 20, 0.6], [44, 14, 0.62]), sL: 6, sR: 6, pE: [0.07, 0.42, -6, 0, 6], pD: [0.15, -0.36, 50, 0, 18] }],
      [0.72, { q: [-0.02, 0.62, -0.14], qr: [6, -44, 0], t: [8, -6, 0], c: [-6, 6, 0], ...EMPURRA([24, -36, 0.46], [28, -36, 0.46]), pE: [0.07, 0.42, -10, 0, 8], pD: [0.15, -0.38, 50, 0, 22] }],
      [1, { q: [0.01, 0.7, 0.34], qr: [4, -14, 0], t: [1, 0, 0], c: [-4, 0, 0], ...EMPURRA([-6, 6, 0.965], [-8, 8, 0.965]), sL: 16, sR: 16, pE: [0.08, 0.68, 0, 0, 12], pD: [0.12, -0.46, 24, 26, 0] }],
      [2, { q: [0.01, 0.71, 0.36], qr: [2, -12, 0], t: [-3, 0, 0], c: [-2, 0, 0], ...EMPURRA([-4, 12, 0.95], [-6, 14, 0.95]), sL: 16, sR: 16, pE: [0.08, 0.68, 0, 0, 12], pD: [0.12, -0.46, 22, 30, 0] }],
      [2.45, { q: [0, 0.75, 0.14], qr: [2, -30, 0], t: [1, 2, 0], ...EMPURRA([4, 8, 0.78], [2, 20, 0.62]), pE: [0.08, 0.5, 0, 0, 8], pD: [0.13, -0.32, 42, 10, 6] }], [3, {}]),
    // Chute Baixo Circular: a mão puxa para um lado e a canela varre do outro
    baixo: K.circular(TC, { el: -28, op: { circ: true }, 3: { L: [34, 10, 0.8, 60, 50, 0, -40], dL: 'aberta' }, 4: { L: [44, 12, 0.82, 60, 50, 0, -40], dL: 'aberta' } }),
    // Chute de lótus: a perna abre como um leque por cima da guarda
    lotus: K.meiaLua({ ...TC, h: 0.84 }, { op: { circ: true } }),
    // Forte Palma Espiral: enrola o corpo inteiro até o calcanhar e desenrola de uma vez; a palma chega torcendo
    espiral: K.comMao(K.direto({ ...TC, h: 0.7 }, { op: { forte: true, circ: true, espiral: true }, 0: { q: [-0.02, 0.72, -0.08], t: [2, -14, 0], ...{ L: [6, 14, 0.8, 40, 50, 0, -50] } }, 1: { q: [-0.06, 0.6, -0.12], qr: [6, -66, -3], t: [10, -40, -6], c: [-4, 30, 0], L: [0, 18, 0.84, 40, 50, 0, -50], R: [62, -46, 0.56, 64, -70], sR: 4, pE: [0.07, 0.38, -4, 0, 10], pD: [0.15, -0.36, 56, 0, 24] },
      2: { q: [0.03, 0.66, 0.34], qr: [5, 26, 0], t: [3, 28, 2], c: [0, -14, 0], L: [70, -16, 0.72, 70, 30, 0, -10], pE: [0.08, 0.7, 0, 0, 14], pD: [0.11, -0.48, 10, 46, -4] }, 3: { q: [0.03, 0.66, 0.36], t: [2, 32, 2], L: [74, -16, 0.72, 70, 30, 0, -10], pE: [0.08, 0.7, 0, 0, 14], pD: [0.11, -0.48, 8, 48, -4] } }), 'R', 'palma', [-10, -20, -64, -62, -40], [-60, -80, 78, 86, 40]),
    // Serpente que sobe: mergulha por baixo do braço dele e a mão sobe em lança
    serpente: K.comMao(K.uper(TC, { op: { circ: true }, 1: { q: [-0.05, 0.54, -0.02], t: [14, -18, -8], L: [10, 30, 0.7, 60, 60, 0, -40] }, 2: { q: [0.03, 0.84, 0.2], t: [-4, 24, 4] }, 3: { t: [-12, 28, 6] } }), 'R', 'faca', [-10, -10, -30, -20, -30], [0, -30, -60, -70, -10]),
    // Encosto do ombro (kao): entra com o corpo todo, sem espaço nenhum
    encosto: K.cotovelada({ ...TC, h: 0.7 }, { op: { circ: true, perto: 0.3 }, 1: { q: [-0.02, 0.64, 0.02], c: [0, 14, 0] }, 2: { q: [0.03, 0.66, 0.42], pE: [0.08, 0.72, 0, 0, 14], pD: [0.11, -0.44, 8, 46, -4] }, 3: { q: [0.03, 0.66, 0.44], pE: [0.08, 0.72, 0, 0, 14], pD: [0.11, -0.44, 6, 48, -4] } }),
    // Roda das oito palmas: um giro inteiro no próprio eixo, três palmas no caminho e a última devolve tudo
    roda: fases({ membro: 'Right', alvo: 'peito', forte: true, solto: true, giro: 360, circ: true, arco: { incl: 0.05, de: -2.4, ate: 1.2, raio: 2, alto: 1.35 }, antes: [[0.24, { membro: 'Left', alvo: 'cabeca', dano: 0.16 }], [0.46, { membro: 'Right', alvo: 'barriga', dano: 0.16, arco: { incl: -0.1, de: -2, ate: 1.4, raio: 1.8, alto: 1.15 } }], [0.7, { membro: 'Left', alvo: 'peito', dano: 0.18, arco: { incl: 0.15, de: 2, ate: -1.4, raio: 1.8, alto: 1.4 } }]] },
      [0, { q: [0, 0.74, 0], qr: [2, -20, 0], t: [2, -10, 0], ...BOLA(10) }],
      [0.24, { q: [0, 0.7, 0.1], qr: [3, -30, 0], t: [2, -14, 0], L: [-4, 14, 0.95, 60, 60, 0, -56], R: [70, -10, 0.7, 70, 20, 0, -30], dL: 'palma', dR: 'aberta', sL: 12, pE: [0.05, 0.4, 10, 0, 10], pD: [0.1, -0.24, 40, 14, 10] }],
      [0.46, { q: [0, 0.66, 0.06], qr: [4, 10, 0], t: [4, 26, 0], L: [80, 0, 0.8, 74, 20, 0, -30], R: [-4, -8, 0.95, 64, 50, 0, -56], dL: 'aberta', dR: 'palma', sR: 12, pE: [0.05, 0.2, 40, 10, 12], pD: [0.08, -0.2, 40, 24, 10] }],
      [0.7, { q: [0, 0.68, 0.06], qr: [4, -20, 0], t: [4, -26, 0], L: [-2, 4, 0.95, 64, 50, 0, -56], R: [80, -6, 0.8, 74, 20, 0, -30], dL: 'palma', dR: 'aberta', sL: 12, pE: [0.06, 0.24, 30, 14, 12], pD: [0.08, -0.22, 40, 20, 10] }],
      [1, { q: [0.02, 0.67, 0.3], qr: [4, 20, 0], t: [2, 24, 2], c: [0, -12, 0], L: [60, 0, 0.82, 70, 20, 0, -30], R: [-14, 6, 0.965, 60, 66, 0, -62], dL: 'aberta', dR: 'palma', sR: 16, pE: [0.08, 0.64, 0, 0, 12], pD: [0.11, -0.44, 14, 40, -2] }],
      [2, { q: [0.02, 0.67, 0.31], qr: [4, 28, 0], t: [2, 28, 2], c: [0, -18, 0], L: [66, 2, 0.84, 70, 20, 0, -30], R: [-28, 8, 0.95, 60, 66, 0, -62], dL: 'aberta', dR: 'palma', sR: 14, pE: [0.08, 0.64, 0, 0, 12], pD: [0.11, -0.44, 10, 44, -2] }],
      [2.45, { q: [0, 0.74, 0.1], qr: [2, -14, 0], t: [2, 10, 0], L: [24, 8, 0.74, 44, 50, 0, -40], R: [-10, 16, 0.62, 60, 50, 0, -40], dL: 'aberta', dR: 'aberta', pE: [0.08, 0.48, 0, 0, 8], pD: [0.13, -0.32, 38, 16, 6] }], [3, {}]),
    // A garça abre as asas: as duas mãos se separam de uma vez e a guarda dele vai junto
    garca: fases({ membro: 'Right', alvo: 'peito', forte: true, circ: true, arco: { incl: 0.75, de: 1.6, ate: -1.6, raio: 1.9, alto: 1.35 } },
      [0, { q: [-0.01, 0.76, -0.05], qr: [2, -30, 0], t: [4, -10, 0], L: [-20, 4, 0.5, 60, 50], R: [-34, -22, 0.52, 60, 40], dL: 'aberta', dR: 'faca' }],
      [0.6, { q: [-0.03, 0.62, 0], qr: [6, -30, 0], t: [10, -30, -4], c: [-4, 10, 0], L: [-40, 8, 0.52, 80, 60], R: [-56, -30, 0.56, 80, 30], dL: 'aberta', dR: 'faca', pE: [0.07, 0.36, 0, 0, 10], pD: [0.14, -0.3, 50, 4, 18] }],
      [1, { q: [0.02, 0.82, 0.26], qr: [0, -4, 0], t: [-3, 18, 2], c: [0, -8, 0], L: [60, -34, 0.84, 50, 10, 0, -30], R: [-4, 24, 0.965, 60, 70, 0, 6], dL: 'aberta', dR: 'faca', sR: 14, pE: [0.07, 0.58, 0, 6, 6], pD: [0.11, -0.4, 26, 34, 0] }],
      [2, { q: [0.02, 0.84, 0.26], qr: [-2, 6, 0], t: [-6, 30, 2], c: [0, -18, 0], L: [80, -36, 0.88, 50, 10, 0, -30], R: [54, 40, 0.93, 60, 70, 0, 10], dL: 'aberta', dR: 'faca', sR: 14, pE: [0.07, 0.58, 0, 8, 6], pD: [0.11, -0.4, 22, 38, 0] }],
      [2.45, { q: [0, 0.77, 0.08], qr: [1, -22, 0], t: [1, 8, 0], L: [16, 6, 0.74, 40, 50, 0, -40], R: [20, 30, 0.62, 70, 60, 0, -30], dL: 'aberta', dR: 'aberta', pE: [0.08, 0.46, 0, 0, 6], pD: [0.13, -0.3, 40, 14, 6] }], [3, {}]),
    rasteira: K.rasteira({ ...TC, E: { L: [60, 0, 0.8, 60, 40, 0, -30], dL: 'aberta' }, D: { R: [60, -10, 0.8, 60, 40, 0, -30], dR: 'aberta' } }, { op: { circ: true } }),
    voadora: K.voaLateral({ ...TC, h: 0.96 }),
    mergulho: veste(MERGULHO, { membro: 'Ambos', circ: true, arco: { incl: 1.5, de: 2.2, ate: -0.8, raio: 1.9, alto: 1.3 } }, {}, { ...EMPURRA([24, 70, 0.9], [24, 70, 0.9]), sL: 12, sR: 12 }, { ...EMPURRA([12, 56, 0.92], [12, 56, 0.92]), sL: 12, sR: 12 }, { L: [-6, -58, 0.96, 50, 50, 0, -40], R: [-6, -60, 0.96, 50, 50, 0, -40], dL: 'palma', dR: 'palma' }, { L: [-4, -62, 0.96, 50, 50, 0, -40], R: [-4, -64, 0.96, 50, 50, 0, -40], dL: 'palma', dR: 'palma' }, { ...EMPURRA([8, -46, 0.8], [8, -46, 0.8]) }),

    // Convocação: um círculo com as duas mãos, e do círculo sai a outra alma
    habilidade: fases({ membro: 'Ambos', mira: false, circ: true },
      [0, { q: [0, 0.76, -0.04], qr: [1, -20, 0], t: [2, 0, 0], c: [4, 0, 0], ...BOLA(0) }], [0.6, { q: [0, 0.7, -0.06], qr: [2, -14, 0], t: [4, 0, 0], c: [8, 0, 0], olho: 0.4, L: [-24, -20, 0.5, 60, 60], R: [-24, -4, 0.5, 80, 60], dL: 'aberta', dR: 'aberta' }],
      [1, { q: [0, 0.8, 0.04], qr: [-1, -8, 0], t: [-5, 0, 0], c: [-6, 0, 0], ...juntas(62, 20, 0.9, 70, 50, 0, -50), dL: 'aberta', dR: 'aberta', sL: 8, sR: 8, pE: [0.1, 0.4, 2, 0, 6], pD: [0.15, -0.28, 44, 6, 8] }, 1], [2, { q: [0, 0.8, 0.03], qr: [-1, -10, 0], t: [-4, 0, 0], c: [-4, 0, 0], ...juntas(56, 10, 0.88, 70, 50, 0, -50), dL: 'aberta', dR: 'aberta', pE: [0.1, 0.4, 2, 0, 6], pD: [0.15, -0.28, 44, 6, 8] }], [3, {}]),
    ...esquivas({ ...juntas(100, -20, 0.86, 70, 20, 0, -30), dL: 'aberta', dR: 'aberta' }), tombo: queda,
    // Guarda de Manopla: os antebraços fazem um círculo na frente do corpo e levam o golpe para o lado
    defesa: cena(Infinity, { anda: true, rapido: 45, laco: [0.2, 1.4] }, [0, { q: [0, 0.74, -0.08], qr: [2, -30, 0], t: [3, 8, 0], L: [-14, 6, 0.6, 72, 70, 0, -30], R: [-16, 26, 0.56, 84, 74, 0, -30], dL: 'aberta', dR: 'aberta' }], ...[0.2, 0.8, 1.4].map((t, i) => [t, { q: [0, 0.73, -0.08], qr: [2, -30, 0], t: [3, i === 1 ? 4 : 10, 0], L: [i === 1 ? -4 : -18, i === 1 ? 14 : 2, 0.6, 72, 70, 0, -30], R: [i === 1 ? -22 : -10, i === 1 ? 18 : 30, 0.56, 84, 74, 0, -30], dL: 'aberta', dR: 'aberta' }])),
    // Redemoinho de Seda: as palmas recebem o pulso e o cotovelo, ele gira no próprio eixo com o rival na ponta e abre as mãos do outro lado
    agarrar: procura({ L: [16, 14, 0.66, 60, 50, 0, -40], R: [20, -4, 0.6, 60, 40, 0, -30] }),
    arremessar: cena(1.16, { solta: 0.84 },
      [0, { q: [0, 0.78, 0.12], qr: [4, -30, 0], t: [6, -8, 0], L: [-4, 8, 0.8, 46, 56, 0, -20], R: [0, 0, 0.72, 46, 50, 0, -20], dL: 'aberta', dR: 'aberta', pE: [0.09, 0.42, 0, 0, 10], pD: [0.12, -0.3, 38, 20, 8] }],
      [0.2, { q: [-0.02, 0.68, -0.12], qr: [4, -30, 0], t: [2, 20, 0], c: [2, 0, 0], L: [2, 4, 0.66, 60, 50], R: [2, -8, 0.6, 60, 50], dL: 'frouxa', dR: 'frouxa', pE: [0.08, 0.36, -4, 0, 8], pD: [0.15, -0.34, 48, 0, 20] }],
      [0.42, { q: [0, 0.66, 0], qr: [4, -10, 0], t: [4, 24, 4], c: [0, 6, 0], L: [-8, 4, 0.82, 60, 50], R: [-10, -4, 0.76, 60, 50], dL: 'frouxa', dR: 'frouxa', pE: [0.14, 0.18, 24, 10, 16], pD: [0.15, -0.18, 34, 14, 16] }],
      [0.66, { q: [0, 0.68, 0.02], qr: [4, 0, 0], t: [2, 10, -4], c: [0, 0, 0], L: [4, 10, 0.88, 60, 50], R: [4, 6, 0.84, 60, 50], dL: 'frouxa', dR: 'frouxa', pE: [0.14, 0.2, 24, 10, 16], pD: [0.15, -0.2, 34, 14, 16] }],
      [0.84, { q: [0.02, 0.7, 0.24], qr: [3, 6, 0], t: [0, 16, 2], c: [0, -6, 0], ...EMPURRA([10, 14, 0.95], [-4, 12, 0.96]), sL: 14, sR: 14, pE: [0.09, 0.56, 0, 0, 12], pD: [0.12, -0.42, 20, 34, 0] }, 1],
      [1.02, { q: [0.02, 0.71, 0.24], qr: [2, 8, 0], t: [-3, 14, 2], ...EMPURRA([24, 18, 0.92], [14, 18, 0.92]), sL: 10, sR: 10, pE: [0.09, 0.56, 0, 0, 12], pD: [0.12, -0.42, 18, 38, 0] }], [1.16, {}]),
    vitoria: cena(Infinity, { laco: [1.2, 4.2] }, // a saudação: o punho na palma, e a cabeça desce um dedo
      [0, { q: [0, 0.86, 0], qr: [2, -10, 0], t: [4, 0, 0], ...juntas(50, 10, 0.8, 70, 40), dL: 'aberta', dR: 'aberta', ...LARGO }], [0.6, { q: [0, 0.965, 0], qr: [-1, 0, 0], t: [-2, 0, 0], c: [2, 0, 0], olho: 0.2, L: [-24, 2, 0.56, 76, 70], R: [-22, 0, 0.56, 76, 60], dL: 'faca', mR: 1, pE: [0.1, 0.02, 14, 0, 5], pD: [0.1, -0.02, 14, 0, 5] }],
      ...[1.2, 2.7, 4.2].map((t, i) => [t, { q: [0, i % 2 ? 0.955 : 0.966, 0], qr: [i % 2 ? 4 : -1, 0, 0], t: [i % 2 ? 8 : -2, 0, 0], c: [i % 2 ? 12 : 2, 0, 0], olho: 0.2, L: [-24, i % 2 ? -4 : 2, 0.56, 76, 70], R: [-22, i % 2 ? -6 : 0, 0.56, 76, 60], dL: 'faca', mR: 1, pE: [0.1, 0.02, 14, 0, 5], pD: [0.1, -0.02, 14, 0, 5] }])),
  },
};

/* ----------------------------------------------------------------- IMPACTO ----------------------------------------------------------------- */
const MT = { h: 0.87, z: 0.28, x: 0.11, i: 4, t: 5, E: { L: [-2, 22, 0.52, 32, 40] }, D: { R: [-4, 22, 0.47, 32, 40] }, aE: [0, 16, 0.46, 30, 30], aD: [-2, 16, 0.42, 34, 30] };
/** O antebraço na nuca dele, com os cotovelos fechados. */
const NUCA = { L: [-10, 14, 0.76, 36, 64], R: [-12, 16, 0.74, 36, 64], mL: 0.8, mR: 0.8, sL: 8, sR: 8 };

export const impacto = {
  ...comum, massa: 1.25, sobra: 1.1, passoT: 0.14, aperta: [1, 1],
  guarda: { q: [0, 0.9, -0.03], qr: [3, -26, 0], t: [7, 8, 0], c: [8, 0, 0], L: [2, 22, 0.56, 34, 44], R: [2, 22, 0.48, 34, 44], mL: 1, mR: 1, sL: 9, sR: 9, pE: [0.1, 0.26, 4, 10, 8], pD: [0.14, -0.22, 40, 8, 8] },
  parado: { q: [0, 0.96, 0], qr: [1, -8, 0], t: [4, 4, 0], c: [8, 0, 0], L: [30, -60, 0.88, 54, 14], R: [28, -62, 0.88, 54, 26], mL: 0.95, mR: 0.95, sL: 4, sR: 4, pE: [0.14, 0.05, 16, 0, 8], pD: [0.15, -0.06, 26, 0, 8] },
  // pisa no lugar, impaciente; o peito sobe e desce pesado, e de vez em quando o pescoço estala para um lado
  respira: vive((c, t, k) => { const f = t * 0.62 * TAU, s = Math.sin(f), n = tique(t, 5.2, 0.7, 1); soma(c, k, { ti: -3 * s, hi: 2 * s, Ls: 3.5 * s, Rs: 3.5 * s, ht: 20 * n, hg: 6 * n, qy: 0.006 * s }); },
    (c, t, k) => { muaythai(c, t, k); const s = Math.sin(t * 0.95 * TAU), n = tique(t, 6.4, 0.55, 2.2); soma(c, k, { ti: -1.8 * s, Ls: 2.4 * s, Rs: 2.4 * s, ht: 16 * n }); }),
  // andando, o peso cai inteiro em cada pé: os ombros rolam, o tronco tomba para a perna que pisa e os cotovelos vão abertos. Correndo é uma carga: testa baixa, joelho alto, os punhos fechados socando o ar e o chão recebendo cada passada
  passada: { curta: 1.24, longa: 2.75, apoio: 0.31, alto: 0.46, quica: 0.1, voo: 0.055, rebola: 0.034, gira: 12, quadril: 5, tronco: 30, agacha: 0.9, base: 0.07, joelho: 9, calcanhar: 18, anda: { agacha: 0.94, sobe: 0.03, alto: 0.075, base: 0.065, rebola: 0.048, gira: 9, quadril: 6, inclina: 5, joelho: 9 }, ronda: { sobe: 0.014, alto: 0.08, rebola: 0.03 },
    bracos: jeito(bracosDeCorrida({ anda: [{ a: -26, f: 30, o: 26, i: 6, g: 20, m: 1 }, { a: 26, f: 52, o: 22, i: 22, g: 34, m: 1 }], corre: [{ a: -58, f: 84, o: 26, i: 2, g: 14, m: 1, s: 6 }, { a: 46, f: 104, o: 22, i: 24, g: 26, m: 1, s: 12 }], guarda: 3.4 }),
      (c, gd, { vontade, w, ronda }) => { const p = gd.sw, o = gd.onda;
        soma(c, vontade, { tt: 5 * p, tg: 0.9 * gd.g, ti: 3 - 2.4 * o, hi: 6 + 2 * o, ht: -4 * p, Ls: 5 + 6 * p, Rs: 5 - 6 * p });
        soma(c, w, { tt: 6 * p, ti: -5 * o, hi: -8 + 5 * o, ht: -5 * p, tg: 0.7 * gd.g, Ls: 6 * p, Rs: -6 * p });
        soma(c, ronda, { tt: 3 * p, ti: -2 * o, ht: -2.5 * p, Ls: 3 * p, Rs: -3 * p }); }) },
  desce: { ...juntas(60, 34, 0.8, 60, 20) },
  acoes: {
    jab: K.jab(MT, { op: { seco: true }, 2: { c: [6, 5, 0] } }),
    cotovelo: K.cotovelada(MT, { op: { forte: false, perto: 0.34, afasta: 1.75 } }),
    cruzado: K.sobremao(MT, { op: { alvo: 'cabeca' } }),
    // Joelhada de Pressão: agarra a nuca no ar e o joelho entra por baixo da guarda
    joelho: K.joelhada(MT, { op: { perto: 0.3, pesa_: true } }),
    canela: K.circular(MT, { el: 6, op: { pesa_: true } }),
    canelaAlta: K.circular(MT, { el: 30, op: { forte: true, pesa_: true } }),
    uper: K.uper(MT),
    // Forte Martelo da Lua Negra: o punho sobe com os dois pés no chão e cai como quem prega uma estaca
    martelo: K.martelo(MT, { op: { chao: 1.5, pesa_: true }, 1: { q: [0, 0.96, -0.08], t: [-20, -16, 4], L: [10, 24, 0.72, 40, 40] } }),
    teep: K.teep(MT, { op: { pesa_: true } }),
    // Duas joelhadas no clinche, uma de cada perna, e o cotovelo que desce
    clinche: fases({ membro: 'Right', alvo: 'cabeca', forte: true, perto: 0.3, pesa_: true, arco: { incl: 1.35, de: 1.9, ate: -0.6, raio: 1.4, alto: 1.5 }, antes: [[0.3, { membro: 'Joelho', lado: 'Right', alvo: 'barriga', dano: 0.24 }], [0.6, { membro: 'Joelho', lado: 'Left', alvo: 'barriga', dano: 0.26 }]] },
      [0, { q: [0, 0.86, 0], qr: [6, -28, 0], t: [8, 4, 0], ...NUCA }], ...K.clinche(MT, 0.16, 0.3, NUCA), ...K.clinche(MT, 0.46, 0.6, NUCA, true),
      [0.82, { q: [0, 0.95, -0.02], qr: [-6, -36, 0], t: [-14, -16, 0], c: [4, 6, 0], L: [-8, 14, 0.8, 34, 50], R: [30, 80, 0.5, 60, 20], sR: 20, pE: [0.1, 0.3, 4, 6, 6], pD: [0.13, -0.24, 40, 24, 8] }],
      [1, { q: [0.03, 0.78, 0.26], qr: [14, 16, 0], t: [18, 26, 0], c: [-6, -6, 0], L: [-6, -10, 0.6, 40, 50], R: [-20, 10, 0.36, 96, 60], sR: 10, pE: [0.1, 0.44, 2, 0, 16], pD: [0.12, -0.26, 8, 48, 2] }],
      [2, { q: [0.03, 0.74, 0.27], qr: [16, 22, 0], t: [22, 28, 0], c: [-8, -8, 0], L: [-6, -14, 0.58, 40, 50], R: [-28, -10, 0.36, 90, 60], pE: [0.1, 0.44, 2, 0, 18], pD: [0.12, -0.26, 4, 52, 2] }],
      [2.45, { q: [0.01, 0.86, 0.1], qr: [6, -10, 0], t: [10, 10, 0], L: [-2, 14, 0.54, 34, 44], R: [-4, 14, 0.46, 36, 44], pE: [0.1, 0.34, 2, 0, 9], pD: [0.13, -0.24, 28, 24, 4] }], [3, {}]),
    // o giro de costas do muay thai é com o cotovelo; daqui sai o calcanhar que cai
    machado: K.machado(MT, { op: { pesa_: true, chao: 1.2 } }),
    // Joelho voador: corre e sobe com o joelho na frente do corpo todo
    joelhoVoa: fases({ membro: 'Joelho', lado: 'Right', alvo: 'peito', forte: true, solto: true, pesa_: true, arco: { incl: 1.45, de: -1.7, ate: 0.5, raio: 1.3, alto: 1.2 } },
      [0, { q: [0, 0.8, 0], qr: [14, -20, 0], t: [16, 4, 0], L: [10, 0, 0.6, 40, 40], R: [20, -20, 0.6, 50, 40], pE: [0.1, 0.34, 0, 0, 16], pD: [0.13, -0.28, 36, 34, 10] }],
      [0.6, { q: [0, 0.94, 0.06], qr: [4, -14, 0], t: [8, 0, 0], L: [-8, 30, 0.84, 40, 50], R: [-6, 30, 0.8, 40, 50], pE: { ar: [150, -66, 0.86], ponta: 40, j: 6 }, pD: { ar: [120, -56, 0.7], ponta: 40, j: 8 } }],
      [1, { q: [0, 1.06, 0.22], qr: [-18, 10, -4], t: [10, -4, 2], c: [4, 0, 0], L: [-16, 2, 0.62, 54, 60], R: [-20, 2, 0.62, 54, 60], pE: { ar: [168, -58, 0.92], ponta: 50, j: 6 }, pD: { ar: [-2, 26, 0.44], ponta: 54, j: 0 } }],
      [2, { q: [0, 1, 0.22], qr: [-14, 12, -4], t: [12, -6, 2], L: [-14, -8, 0.6, 54, 60], R: [-18, -8, 0.6, 54, 60], pE: { ar: [170, -66, 0.94], ponta: 44, j: 6 }, pD: { ar: [-2, 12, 0.5], ponta: 46, j: 4 } }],
      [2.45, { q: [0, 0.84, 0.08], qr: [8, -10, 0], t: [12, 4, 0], pE: [0.1, 0.3, 4, 4, 14], pD: [0.13, -0.24, 34, 20, 10] }], [3, {}]),
    ombrada: K.gancho(MT, { op: { forte: true, perto: 0.2 } }),
    voadora: K.voaLateral({ ...MT, h: 0.98 }, { op: { pesa_: true } }),
    mergulho: veste(MERGULHO, { pesa_: true }, {}, { R: [30, 86, 0.52, 60, 20], sR: 20, L: [6, 20, 0.7, 40, 40] }, { R: [24, 80, 0.5, 60, 20], sR: 20, L: [6, 20, 0.7, 40, 40] }, { R: [-6, -40, 0.5, 60, 50] }, { R: [-6, -44, 0.5, 60, 50] }, {}),

    // Convocação: bate o punho no peito duas vezes, e o que estava lá dentro sai
    habilidade: fases({ membro: 'Ambos', mira: false },
      [0, { q: [0, 0.88, -0.03], qr: [4, -20, 0], t: [8, 0, 0], c: [8, 0, 0], L: [10, 0, 0.5, 50, 50], R: [30, 6, 0.62, 80, 40] }], [0.62, { q: [0, 0.84, -0.03], qr: [6, -12, 0], t: [14, 0, 0], c: [14, 0, 0], olho: 0.5, L: [-30, -4, 0.44, 80, 60], R: [-32, -2, 0.42, 84, 60], sL: 4, sR: 4 }],
      [1, { q: [0, 0.94, 0.02], qr: [-4, -8, 0], t: [-14, 0, 0], c: [-14, 0, 0], ...juntas(58, -24, 0.88, 70, 30), sL: 12, sR: 12, pE: [0.14, 0.26, 6, 0, 8], pD: [0.17, -0.22, 38, 8, 8] }, 1], [2, { q: [0, 0.93, 0.02], qr: [-3, -10, 0], t: [-11, 0, 0], c: [-10, 0, 0], ...juntas(52, -30, 0.86, 70, 30), sL: 10, sR: 10, pE: [0.14, 0.26, 6, 0, 8], pD: [0.17, -0.22, 38, 8, 8] }], [3, {}]),
    ...esquivas({ L: [-4, 16, 0.5, 34, 40], R: [-6, 16, 0.46, 34, 40], mL: 1, mR: 1 }), tombo: tombo({ dur: 1.24, rapido: 24, peso: 0.9 }),
    // Guarda de Manopla: os dois antebraços fechados na frente do rosto, o queixo escondido
    defesa: cena(Infinity, { anda: true, rapido: 45 }, [0, { q: [0, 0.87, -0.08], qr: [4, -18, 0], t: [12, 6, 0], c: [16, 0, 0], L: [-14, 28, 0.5, 26, 60], R: [-14, 28, 0.46, 26, 60], mL: 1, mR: 1, sL: 14, sR: 14 }]),
    // Demolição de Pra Jiad: tranca o pescoço, dois joelhos secos e o cotovelo que desce e racha o piso
    agarrar: procura({ L: [10, 20, 0.6, 40, 40], R: [12, 18, 0.54, 40, 40] }, { membro: 'Ambos' }),
    arremessar: cena(1.34, { solta: 1.02 },
      [0, { q: [0, 0.86, 0.1], qr: [8, -22, 0], t: [10, 0, 0], ...NUCA, pE: [0.1, 0.36, 0, 0, 10], pD: [0.13, -0.28, 38, 20, 10] }],
      ...K.clinche(MT, 0.2, 0.34, NUCA), [0.46, { q: [0, 0.86, 0.02], qr: [6, -24, 0], t: [8, 2, 0], ...NUCA, pE: [0.1, 0.32, 0, 0, 10], pD: [0.13, -0.3, 40, 20, 10] }], ...K.clinche(MT, 0.52, 0.64, NUCA, true),
      [0.84, { q: [0, 0.98, -0.02], qr: [-8, -34, 0], t: [-18, -14, 0], c: [2, 6, 0], L: [-8, 6, 0.74, 34, 50], R: [26, 84, 0.5, 60, 20], sR: 22, pE: [0.12, 0.3, 4, 14, 6], pD: [0.15, -0.22, 40, 30, 8] }],
      [1.02, { q: [0.02, 0.58, 0.2], qr: [26, 8, 0], t: [32, 16, 0], c: [-14, 0, 0], L: [30, -30, 0.7, 50, 40], R: [-12, -44, 0.48, 70, 50], sR: 0, pE: [0.13, 0.42, 4, 0, 22], pD: [0.12, -0.36, 14, 56, 6] }, 1],
      [1.16, { q: [0.02, 0.56, 0.2], qr: [28, 8, 0], t: [34, 16, 0], c: [-16, 0, 0], L: [34, -30, 0.7, 50, 40], R: [-12, -48, 0.48, 70, 50], pE: [0.13, 0.42, 4, 0, 22], pD: [0.12, -0.36, 14, 56, 6] }], [1.34, {}]),
    vitoria: cena(Infinity, { laco: [1.5, 4.3] }, // estala os dedos de uma mão na outra, o pescoço para um lado e para o outro
      [0, { q: [0, 0.9, 0], qr: [4, -8, 0], t: [10, 0, 0], c: [12, 0, 0], ...juntas(0, -10, 0.5, 60, 60), ...LARGO }], [0.5, { q: [0, 0.96, 0], qr: [0, -6, 0], t: [2, 0, 0], c: [8, 0, 0], olho: 0.3, L: [-26, -8, 0.52, 74, 60], R: [-24, -8, 0.52, 74, 50], dL: 'frouxa', mR: 1, ...LARGO }], [0.9, { q: [0, 0.955, 0], qr: [1, -6, 0], t: [4, 0, 0], c: [6, 0, 22], olho: 0.2, L: [-28, -4, 0.5, 78, 60], R: [-26, -4, 0.5, 78, 50], dL: 'frouxa', mR: 1, sL: 8, sR: 8, ...LARGO }, 1],
      ...[1.5, 2.2, 3, 3.7, 4.3].map((t, i) => [t, { q: [0, i % 2 ? 0.952 : 0.965, 0], qr: [0, -6, 0], t: [i % 2 ? 5 : -2, 0, 0], c: [i % 2 ? 8 : -2, 0, [22, 0, -20, 0, 22][i]], olho: 0.4, L: [28, -62, 0.88, 56, 20], R: [26, -64, 0.88, 56, 26], mL: i % 2 ? 0.5 : 1, mR: i % 2 ? 0.5 : 1, sL: i % 2 ? 8 : 3, sR: i % 2 ? 8 : 3, ...LARGO }])),
  },
};

/* ------------------------------------------------------------------ SOMBRA ----------------------------------------------------------------- */
const NJ = { h: 0.7, z: 0.42, x: 0.08, i: 10, t: 14, E: { L: [44, -34, 0.76, 50, 30], dL: 'faca' }, D: { R: [-22, 26, 0.44, 40, 74], dR: 'sinal' }, aE: [30, -20, 0.5, 50, 30], aD: [10, -10, 0.46, 50, 40] };
const SELO = { R: [-24, 24, 0.44, 40, 76], dR: 'sinal' };

export const umbra = {
  ...comum, massa: 0.84, sobra: 1.2, passoT: 0.1, passoAlto: 0.12, aperta: [0.6, 0.6],
  guarda: { q: [0.02, 0.62, 0.02], qr: [12, -30, 0], t: [16, 8, 0], c: [-14, 6, 0], L: [54, -36, 0.84, 50, 20, 0, 10], dL: 'faca', ...SELO, sR: 6, pE: [0.1, 0.3, 0, 0, 20], pD: [0.2, -0.52, 40, 26, 0] },
  parado: { q: [0, 0.93, 0], qr: [4, -10, 0], t: [10, 6, 0], c: [-4, 6, 8], L: [34, -60, 0.88, 50, 10], dL: 'solta', ...SELO, pE: [0.1, 0.08, 12, 0, 8], pD: [0.12, -0.1, 30, 8, 8] },
  // quase não respira; de repente a cabeça tomba num ângulo seco, a mão troca de selo, os olhos vão ao lado
  respira: vive((c, t, k) => { const a = tique(t, 3.1, 0.5), b = tique(t, 4.7, 0.3, 2); soma(c, k, { ht: 26 * a - 18 * b, hg: 14 * a - 26 * b, qx: 0.008 * Math.sin(t * 1.3), Rel: 3 * b }); },
    (c, t, k) => { const u = t * 1.6, p = Math.sin(u * TAU * 0.5), a = tique(t, 2.7, 0.26), b = tique(t, 3.9, 0.2, 1.4), g = tique(t, 5.3, 0.34, 3); soma(c, k, { qx: 0.03 * p, qy: 0.018 * Math.abs(p) - 0.02 * g, qz: 0.05 * g, tg: 3 * p - 8 * g, ht: 20 * a - 22 * b, hg: 8 * a + 10 * b, Laz: 8 * p, Lel: 6 * Math.sin(u * TAU * 0.5 + 1), Rg: 16 * b, Rel: 4 * a, Ls: 3 * a }); }),
  // andando, espreita: joelhos dobrados, a ponta do pé primeiro, o corpo serpenteia por baixo e a cabeça fica presa no mesmo ponto, até que tomba num estalo. Correndo, é um risco no chão: o tronco quase deitado, os braços escorrendo para trás como duas lâminas, a cabeça erguida e sem subir nem descer
  passada: { curta: 1.72, longa: 4, apoio: 0.21, alto: 0.3, quica: 0.008, voo: 0.045, rebola: 0.01, gira: 7, quadril: 2, tronco: 58, agacha: 0.76, base: 0.03, joelho: 8, calcanhar: 2, anda: { agacha: 0.79, sobe: 0.003, alto: 0.12, base: 0.015, rebola: 0.036, gira: 15, quadril: 7, inclina: 10, joelho: 11, calcanhar: -6 }, ronda: { sobe: 0.003, alto: 0.09, rebola: 0.03, calcanhar: -6 },
    bracos: jeito(bracosDeCorrida({ anda: [{ a: -20, f: 58, o: 22, i: 2, g: 30, m: 0.36 }, { a: 34, f: 74, o: 16, i: 26, g: 50, m: 0.36 }], corre: [{ a: -17, f: 7, o: 19, i: 0, g: 40, m: 0.06, t: 1 }, { a: -9, f: 10, o: 21, i: 0, g: 40, m: 0.06, t: 1 }], guarda: 0.8 }),
      (c, gd, { t, vontade, w }) => { const p = gd.sw, k = tique(t, 1.9, 0.24), n = tique(t, 3.1, 0.2, 0.7), f = Math.sin(t * 31) * 0.8;
        soma(c, vontade, { ti: 13, tt: -6 * p, tg: 0.6 * gd.g, hi: -19, hg: -0.9 * gd.g + 22 * n, ht: 7 * p + 26 * k - 14 * n, Ls: 5 + 4 * p, Rs: 5 - 4 * p, Lp: 20, Rp: 20 });
        soma(c, w, { hi: -26, ht: 14 * k, tt: 2.4 * p, tg: 0.5 * gd.g, Lel: f + 3 * p, Rel: -f + 3 * p, Laz: 2.5 * p, Raz: 2.5 * p }); }) },
  sobe: { ...juntas(60, -46, 0.84, 60, 10), dL: 'faca', dR: 'faca' }, desce: { ...juntas(80, 26, 0.88, 70, 10), dL: 'faca', dR: 'faca' },
  acoes: {
    // dois dedos que furam: sai de baixo, na altura da garganta
    dedos: K.comMao(K.jab(NJ, { op: { veu: 'punho' }, 2: { q: [0.01, 0.66, 0.24], t: [14, -20, -2], pE: [0.09, 0.56, 0, 0, 18], pD: [0.14, -0.4, 46, 30, 2] }, 3: { q: [0.01, 0.66, 0.24], t: [14, -20, -2], pE: [0.09, 0.56, 0, 0, 18], pD: [0.14, -0.4, 46, 30, 2] } }), 'L', 'sinal', [0, 0, 0, 0, 0]),
    faca: K.comMao(K.cutelo(NJ, { op: {} }), 'R', 'faca', [0, -10, -6, -6, 0]),
    // gira nas costas do próprio golpe e o calcanhar passa na altura da cabeça
    armada: K.armada({ ...NJ, h: 0.82 }, { el: 24 }),
    // Chute Tabi Rasteiro: a mão no chão e a perna comprida rente ao piso
    tabi: fases({ membro: 'Pe', lado: 'Right', alvo: 'perna', arco: { incl: 0.04, de: -1.9, ate: 1.1, raio: 1.95, alto: 0.3 } },
      [0, { q: [0, 0.66, 0], qr: [14, -30, 0], t: [18, 4, 0], ...NJ.E, ...NJ.D }],
      [0.56, { q: [0.06, 0.48, 0], qr: [24, -44, -6], t: [26, -4, 6], c: [-16, 10, 0], L: { chao: [0.36, 0.16], c: 40 }, dL: 'aberta', R: [60, 0, 0.8, 60, 40], dR: 'faca', pE: [0.05, 0.16, 6, 24, 30], pD: { ar: [104, -34, 0.88], ponta: 14, j: 6 } }],
      [1, { q: [0.08, 0.45, 0.02], qr: [18, -4, -10], t: [24, 6, 8], c: [-18, 0, 0], L: { chao: [0.4, 0.06], c: 40 }, dL: 'aberta', R: [84, 10, 0.88, 60, 40], dR: 'faca', pE: [0.05, 0.12, -30, 30, 32], pD: { ar: [4, -14, 0.985], ponta: 8, j: 4 } }],
      [2, { q: [0.08, 0.46, 0.02], qr: [16, 26, -10], t: [22, 14, 8], c: [-18, -8, 0], L: { chao: [0.4, -0.04], c: 40 }, dL: 'aberta', R: [94, 12, 0.88, 60, 40], dR: 'faca', pE: [0.05, 0.12, -44, 30, 32], pD: { ar: [-44, -15, 0.96], ponta: 8, j: 4 } }],
      [2.45, { q: [0.04, 0.58, 0.03], qr: [14, -10, -4], t: [18, 6, 2], c: [-12, 0, 0], ...NJ.E, ...SELO, pE: [0.08, 0.24, -4, 10, 22], pD: { ar: [140, -46, 0.86], ponta: 20, j: 8 } }], [3, {}]),
    queixada: K.queixada({ ...NJ, h: 0.84 }),
    // Forte Golpe Fantasma: some no meio do passo e já está do outro lado do golpe; quem bate primeiro é a alma
    fantasma: K.comMao(K.direto(NJ, { op: { forte: true, veu: 'implode', fantasma: true }, 1: { q: [-0.02, 0.52, 0], qr: [22, -40, 0], t: [26, -20, 0], c: [-22, 10, 0], L: [30, 0, 0.7, 60, 50], R: [80, -30, 0.7, 70, 30], sR: 10, pE: [0.09, 0.42, 0, 0, 26], pD: [0.17, -0.44, 44, 30, 8] }, 2: { q: [0.03, 0.62, 0.36], qr: [14, 30, 0], t: [12, 26, 4], L: [86, -10, 0.86, 60, 30], pE: [0.08, 0.72, 0, 0, 22], pD: [0.14, -0.56, 10, 60, -6] }, 3: { q: [0.03, 0.62, 0.37], qr: [14, 34, 0], t: [12, 30, 4], L: [92, -8, 0.88, 60, 30], pE: [0.08, 0.72, 0, 0, 22], pD: [0.14, -0.56, 8, 62, -6] } }), 'R', 'faca', [0, 0, 0, 0, 0]),
    sobe: K.comMao(K.uper({ ...NJ, h: 0.76 }), 'R', 'tigre', [0, -30, -50, -50, -20]),
    // Cem agulhas: quatro estocadas de dois dedos, cada uma de um lado, e o calcanhar fecha
    agulhas: fases({ membro: 'Right', alvo: 'cabeca', forte: true, reto: true, veu: 'punho', antes: [[0.22, { membro: 'Left', alvo: 'cabeca', dano: 0.13 }], [0.38, { membro: 'Right', alvo: 'barriga', dano: 0.13 }], [0.54, { membro: 'Left', alvo: 'barriga', dano: 0.13 }], [0.7, { membro: 'Right', alvo: 'peito', dano: 0.13 }]] },
      [0, { q: [0, 0.68, 0], qr: [10, -30, 0], t: [14, 4, 0], ...juntas(10, 0, 0.46, 50, 50), dL: 'sinal', dR: 'sinal' }],
      ...[0.22, 0.38, 0.54, 0.7].map((t, i) => { const e = i % 2 === 0, alto = [14, -8, -10, 6][i]; return [t, { q: [e ? -0.03 : 0.04, [0.68, 0.6, 0.58, 0.64][i], 0.12 + 0.05 * i], qr: [12, e ? -46 : 10, 0], t: [14, e ? -24 : 24, e ? 4 : -4], c: [-8, e ? 12 : -12, 0], L: e ? [-14, alto, 0.965, 44, 80] : [20, 0, 0.44, 50, 50], R: e ? [16, 0, 0.42, 50, 50] : [-16, alto, 0.965, 44, 80], dL: 'sinal', dR: 'sinal', sL: e ? 14 : 0, sR: e ? 0 : 14, pE: [0.09, 0.46 + 0.05 * i, 0, 0, 18], pD: [0.14, -0.38, 34, 30, 4] }]; }),
      [0.85, { q: [-0.02, 0.58, 0.1], qr: [16, -40, 0], t: [20, -20, 0], c: [-14, 10, 0], L: [20, 10, 0.7, 50, 50], R: [70, -10, 0.6, 70, 30], dL: 'faca', dR: 'tigre', pE: [0.09, 0.52, 0, 0, 22], pD: [0.15, -0.4, 40, 30, 6] }],
      [1, { q: [0.03, 0.66, 0.36], qr: [12, 28, 0], t: [10, 26, 4], L: [84, -14, 0.84, 60, 30], R: [-20, 10, 0.985, 50, 66, 0, -56], dL: 'faca', dR: 'tigre', sR: 20, pE: [0.08, 0.7, 0, 0, 20], pD: [0.14, -0.54, 10, 58, -6] }],
      [2, { q: [0.03, 0.66, 0.37], qr: [12, 32, 0], t: [10, 30, 4], L: [90, -12, 0.86, 60, 30], R: [-26, 8, 0.96, 50, 66, 0, -56], dL: 'faca', dR: 'tigre', sR: 18, pE: [0.08, 0.7, 0, 0, 20], pD: [0.14, -0.54, 8, 60, -6] }],
      [2.45, { q: [0.01, 0.66, 0.14], qr: [12, -8, 0], t: [16, 10, 0], c: [-10, 0, 0], ...NJ.E, ...SELO, pE: [0.09, 0.44, 0, 0, 18], pD: [0.17, -0.42, 26, 40, 0] }], [3, {}]),
    compasso: K.compasso({ ...NJ, h: 0.8 }),
    lateral: K.lateral({ ...NJ, h: 0.82 }),
    machado: K.machado({ ...NJ, h: 0.84 }),
    voa: K.voaLateral({ ...NJ, h: 0.96 }, { op: { veu: 'pé', forte: true } }),
    emboscada: K.outro(K.comMao(K.cutelo(NJ, { op: { forte: true, veu: 'chicote' } }), 'R', 'faca', [0, -10, -6, -6, 0])),
    voadora: veste(VOADORA, { veu: 'pé' }, ...[[24, -20, 0.7], [50, 0, 0.8], [80, 10, 0.88], [84, 6, 0.88], [30, -20, 0.7]].map(([a, e, r]) => ({ L: [a, e, r, 50, 30], R: [a + 10, e - 10, r, 50, 30], dL: 'faca', dR: 'faca' }))),
    mergulho: veste(MERGULHO, { veu: 'queda' }, {}, { dL: 'faca', dR: 'faca' }, { dL: 'faca', dR: 'faca' }, { dL: 'faca', dR: 'faca', q: [0.02, 0.46, 0.12] }, { dL: 'faca', dR: 'faca' }, {}),

    // Convocação: três selos em sequência, e o corpo já se inclina para onde a alma vai sair
    habilidade: fases({ membro: 'Ambos', mira: false },
      [0, { q: [0, 0.66, 0], qr: [10, -20, 0], t: [14, 0, 0], c: [-8, 0, 0], ...juntas(-20, 8, 0.46, 60, 70), dL: 'sinal', dR: 'sinal' }], [0.34, { q: [0, 0.64, 0], qr: [10, -16, 0], t: [14, 0, 0], c: [-6, 0, 10], L: [-26, 0, 0.44, 74, 60], R: [-24, 12, 0.44, 60, 76], dL: 'faca', dR: 'sinal' }], [0.68, { q: [0, 0.62, 0], qr: [12, -12, 0], t: [16, 0, 0], c: [-6, 0, -12], ...juntas(-26, 10, 0.44, 64, 74), dL: 'garra', dR: 'garra' }],
      [1, { q: [0, 0.6, 0.06], qr: [14, -10, 0], t: [12, 0, 0], c: [-14, 0, 0], L: [90, -10, 0.92, 60, 20], dL: 'faca', ...SELO, sL: 6, pE: [0.1, 0.36, 0, 0, 22], pD: [0.2, -0.5, 40, 30, 0] }, 1], [2, { q: [0, 0.6, 0.06], qr: [14, -10, 0], t: [12, 0, 0], c: [-12, 0, 12], L: [94, -14, 0.92, 60, 20], dL: 'faca', ...SELO, pE: [0.1, 0.36, 0, 0, 22], pD: [0.2, -0.5, 40, 30, 0] }], [3, {}]),
    ...esquivas({ ...juntas(130, -36, 0.9, 50, 10), dL: 'faca', dR: 'faca' }), tombo: queda,
    // Guarda de Manopla: de lado, atrás da ombreira, com a manopla atravessada na frente
    defesa: cena(Infinity, { anda: true, rapido: 60 }, [0, { q: [0, 0.6, -0.06], qr: [12, -46, 0], t: [18, 2, 0], c: [4, 26, 0], L: [-22, 24, 0.52, 60, 70], R: [-18, 2, 0.46, 60, 60], mL: 1, dR: 'faca', sL: 16, pE: [0.1, 0.26, 0, 0, 22], pD: [0.18, -0.5, 44, 26, 0] }]),
    // Abraço do Véu: uma finta o puxa para a frente, uma alma surge às costas dele, os dois trocam de lugar e quem o derruba de costas já é ele
    agarrar: procura({ q: [0, 0.66, 0], qr: [10, -20, 0], t: [14, 6, 0], L: [40, -10, 0.6, 60, 30], R: SELO.R, dL: 'garra', dR: 'sinal' }),
    arremessar: cena(1.12, { solta: 0.8 },
      [0, { q: [0, 0.7, 0.12], qr: [10, -26, 0], t: [14, -6, 0], L: [-6, 8, 0.84, 44, 50], R: [0, 4, 0.7, 44, 50], dL: 'garra', dR: 'garra', pE: [0.1, 0.44, 0, 0, 16], pD: [0.15, -0.36, 38, 30, 6] }],
      [0.2, { q: [0, 0.64, -0.12], qr: [6, -30, 0], t: [4, 10, 0], c: [-4, 0, 14], L: [4, 0, 0.62, 60, 50], R: [4, -6, 0.56, 60, 50], dL: 'garra', dR: 'garra', pE: [0.1, 0.4, -4, 0, 12], pD: [0.18, -0.42, 44, 14, 14] }],
      [0.4, { q: [0, 0.8, 0.02], qr: [2, -10, 0], t: [4, 0, 0], c: [-6, 0, 0], L: [-14, 24, 0.74, 50, 60], R: [-18, 20, 0.7, 50, 60], dL: 'garra', dR: 'garra', sL: 10, sR: 10, pE: [0.11, 0.24, 4, 0, 10], pD: [0.15, -0.26, 36, 10, 10] }],
      [0.6, { q: [0, 0.82, -0.08], qr: [-8, -6, 0], t: [-16, 0, 0], c: [-4, 0, 0], L: [-16, 26, 0.62, 56, 66], R: [-20, 22, 0.6, 56, 66], dL: 'garra', dR: 'garra', sL: 12, sR: 12, pE: [0.12, 0.2, 4, 10, 8], pD: [0.16, -0.32, 36, 6, 14] }],
      [0.8, { q: [0, 0.52, -0.02], qr: [22, 0, 0], t: [30, 0, 0], c: [-14, 0, 0], L: [-4, -50, 0.84, 44, 50], R: [-6, -52, 0.84, 44, 50], dL: 'garra', dR: 'garra', sL: 0, sR: 0, pE: [0.13, 0.32, 4, 0, 26], pD: [0.17, -0.4, 26, 46, 14] }, 1],
      [0.96, { q: [0, 0.52, -0.02], qr: [20, 0, 0], t: [26, 0, 0], c: [-18, 0, 16], L: [10, -50, 0.8, 44, 50], ...SELO, dL: 'garra', pE: [0.13, 0.32, 4, 0, 26], pD: [0.17, -0.4, 26, 46, 14] }], [1.12, {}]),
    vitoria: cena(Infinity, { laco: [1, 4] }, // ri baixo, com a cabeça torta, e some um pouco para o lado a cada vez
      [0, { q: [0, 0.7, 0], qr: [12, -10, 0], t: [20, 0, 0], c: [10, 0, 0], ...juntas(30, -40, 0.8, 50, 30), dL: 'faca', dR: 'faca', ...LARGO }], [0.5, { q: [0, 0.9, 0], qr: [4, -12, 0], t: [10, 8, 0], c: [-6, 6, 24], olho: 0.2, L: [70, -30, 0.86, 60, 10], dL: 'solta', ...SELO, ...LARGO }],
      ...[1, 1.7, 2.4, 3.2, 4].map((t, i) => [t, { q: [[0, 0.03, 0, -0.03, 0][i], [0.9, 0.885, 0.9, 0.885, 0.9][i], 0], qr: [4, -12, 0], t: [[10, 14, 10, 14, 10][i], 8, 0], c: [-6, [6, -8, 6, 14, 6][i], [24, -26, 24, -10, 24][i]], olho: 0.2, L: [70, i % 2 ? -24 : -32, 0.86, 60, 10], dL: 'solta', ...SELO, sL: i % 2 ? 8 : 2, sR: i % 2 ? 8 : 2, ...LARGO }])),
  },
};

/* --------------------------------------------------------------- as três juntas ------------------------------------------------------------- */
/** Provocação, As Três Vozes: ele segura a cabeça com as duas mãos, as almas saem uma de cada lado, e as três encaram o rival. O que aparece em volta está em ../provocacoes/vozes.js */
const gesto = cena(4.4, { aura: true },
  [0.3, { q: [0, 0.93, 0], qr: [4, 0, 0], t: [16, 0, 0], c: [20, 0, 0], olho: 0, L: [-16, 44, 0.5, 74, 74], R: [-16, 44, 0.5, 74, 74], dL: 'garra', dR: 'garra', sL: 14, sR: 14, ...LARGO }],
  [0.6, { q: [0.02, 0.9, 0], qr: [5, 0, 4], t: [20, 14, 6], c: [16, 10, 20], olho: 0, L: [-18, 44, 0.5, 74, 74], R: [-18, 44, 0.5, 74, 74], dL: 'garra', dR: 'garra', sL: 16, sR: 16, ...LARGO }, 1],
  [0.86, { q: [-0.02, 0.9, 0], qr: [5, 0, -4], t: [20, -14, -6], c: [16, -10, -22], olho: 0, L: [-18, 44, 0.5, 74, 74], R: [-18, 44, 0.5, 74, 74], dL: 'garra', dR: 'garra', sL: 16, sR: 16, ...LARGO }, 1],
  [1.2, { q: [0, 0.86, 0], qr: [8, 0, 0], t: [26, 0, 0], c: [22, 0, 0], olho: 0, L: [-20, 40, 0.48, 78, 74], R: [-20, 40, 0.48, 78, 74], dL: 'garra', dR: 'garra', sL: 16, sR: 16, ...LARGO }],
  [1.5, { q: [0, 0.96, -0.02], qr: [-6, 0, 0], t: [-18, 0, 0], c: [-20, 0, 0], olho: 0.3, ...juntas(70, 10, 0.92, 70, -40, -10), dL: 'ameaca', dR: 'ameaca', sL: 12, sR: 12, ...LARGO }, 1],
  ...[2, 2.5, 3].map((t, i) => [t, { q: [0, i % 2 ? 0.95 : 0.962, -0.02], qr: [-4, 0, 0], t: [i % 2 ? -9 : -14, 0, 0], c: [i % 2 ? -8 : -14, 0, 0], olho: 0.6, ...juntas(66, i % 2 ? 2 : 10, 0.9, 70, -40, -10), dL: 'ameaca', dR: 'ameaca', sL: i % 2 ? 6 : 10, sR: i % 2 ? 6 : 10, ...LARGO }]),
  [3.4, { q: [0, 0.94, 0.02], qr: [0, -14, 0], t: [2, -10, 0], c: [0, 0, 0], olho: 1, L: [-6, 6, 0.96, 50, 60, 0, 0], dL: 'aponta', R: [34, -50, 0.84, 60, 20], dR: 'solta', sL: 8, pE: [0.12, 0.26, 2, 0, 7], pD: [0.15, -0.2, 36, 6, 7] }, 1],
  [3.9, { q: [0, 0.94, 0.02], qr: [0, -14, 0], t: [2, -10, 0], c: [2, 0, 14], olho: 1, L: [-6, 8, 0.95, 50, 60, 0, 0], dL: 'aponta', R: [34, -50, 0.84, 60, 20], dR: 'solta', sL: 8, pE: [0.12, 0.26, 2, 0, 7], pD: [0.15, -0.2, 36, 6, 7] }], [4.4, {}]);
for (const a of [fluxo, impacto, umbra]) a.acoes.gesto_propria = gesto;
