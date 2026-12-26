// AUTÔMATO DE VAPOR — Krav Magá numa máquina: palma no queixo, cotovelo, joelho, martelo de mão, tudo em linha reta e sem pausa. Trava, dispara e para de uma vez; o tronco gira como uma torre sobre as pernas e o metal fica vibrando depois de cada batida.
import { fases, cena, tombo, braco, veste, VOADORA, MERGULHO } from './comum.js';
import { I } from '../motor.js';
import * as K from './tecnicas.js';
import { vive, krav } from './vivos.js';

const PE = { membro: 'Pe', lado: 'Right' }, TAU = Math.PI * 2, base = { pE: [0.1, 0.24, 6, 0, 12], pD: [0.13, -0.24, 38, 0, 16] }, GARRA = { mL: 0.24, mR: 0.24 };
const degrau = (x, n = 1) => { const f = Math.floor(x * n), r = x * n - f, k = Math.min(1, r * 5); return (f + k * k * (3 - 2 * k)) / n; }; // anda aos trancos: gira depressa e para
import { REMATES } from './remates.js';
import { CHEGA } from './chegadas.js';
/** O Krav Magá dele, vestido nas técnicas: mãos abertas na altura do rosto e o peso sempre indo para cima do rival. */
const KV = { h: 0.82, z: 0.34, x: 0.1, i: 8, t: 13, E: { L: [0, 10, 0.58, 22, 34, 0, -30], dL: 'aberta', sL: 6 }, D: { R: [0, 13, 0.48, 24, 34, 0, -26], dR: 'aberta', sR: 6 } };
const PALMA_E = K.comMao(K.jab(KV), 'L', 'palma'), PALMA_D = { ...K.comMao(K.direto(KV), 'R', 'palma'), bocal: 'Right' };
/** As mãos na nuca do rival, com os cotovelos fechados: o clinche. */
const NUCA = { L: [-8, 12, 0.76, 34, 62], R: [-10, 14, 0.76, 34, 62], mL: 0.75, mR: 0.75, sL: 8, sR: 8 };
export default {
  remate: REMATES.automato, chegada: CHEGA.automato,
  massa: 1.1, sobra: 1.5, mola: [8.5, 0.13], passoT: 0.13, passoAlto: 0.09,
  aperta: [0.9, 0.9], // quanto cada mão fecha nas quedas, reações e gestos comuns
  guarda: { q: [0, 0.83, 0.04], qr: [8, -24, 0], t: [14, 10, 0], c: [-2, 0, 0], L: [4, 2, 0.74, 22, 34, 0, -34], R: [4, 8, 0.52, 26, 34, 0, -30], dL: 'aberta', dR: 'aberta', sL: 6, sR: 6, pE: [0.1, 0.32, 2, 0, 10], pD: [0.12, -0.28, 26, 22, 10] },
  parado: { q: [0, 0.93, 0], qr: [2, -6, 0], t: [6, 4, 0], c: [0, 0, 0], L: [26, -66, 0.9, 50, 40], R: [26, -66, 0.9, 50, 40], ...GARRA, pE: [0.1, 0.05, 12, 0, 8], pD: [0.1, -0.05, 24, 0, 8] },
  // o motor treme em marcha lenta; a cabeça e a torre procuram o alvo aos trancos
  respira: vive((c, t, k) => { const m = Math.sin(t * 38), p = Math.max(0, Math.sin(t / 0.72 * TAU)) ** 3; c[I.qy] += (0.0025 * m + 0.01 * p) * k; c[I.ti] += (0.25 * m - 1.6 * p) * k; c[I.Ls] += 3 * p * k; c[I.Rs] += 3 * p * k; const q = Math.sin(degrau(t * 0.55, 2) * TAU * 0.31); c[I.tg] += 5 * q * k; c[I.hg] += 9 * Math.sin(degrau(t * 0.8, 1) * 2.4) * k; c[I.Lm] += 0.12 * Math.sin(degrau(t * 1.2, 2) * 5) * k; c[I.Rm] += 0.12 * Math.sin(degrau(t * 1.1, 2) * 4 + 1) * k; }, krav(4)),
  // locomotiva: os braços giram como bielas, travados em ângulo reto, e as pernas batem como pistões; andando, marcha em trancos
  passada: { curta: 1.26, longa: 2.6, apoio: 0.33, alto: 0.36, quica: 0.05, voo: 0.035, rebola: 0.012, gira: 7, tronco: 20, agacha: 0.87, base: 0.05, joelho: 10, calcanhar: 4, anda: { base: 0.05, joelho: 9, agacha: 0.915, gira: 4, sobe: 0.012, alto: 0.12, calcanhar: 12 }, ronda: { base: 0.09, agacha: 0.83, joelho: 10 },
    bracos(c, gd, { solta, corre, vontade }) {
      for (const [l, s] of [['L', -1], ['R', 1]]) {
        const k = s * Math.cos(gd.ph * TAU), h = s * Math.sin(gd.ph * TAU), q = Math.sign(k) * Math.abs(k) ** 0.5; // o tranco: passa depressa pelo meio e segura nas pontas
        braco(c, l, { a: -3 + 18 * q, f: 38 + 8 * q, o: 17, i: 14, g: 20, m: 0.55 }, vontade); braco(c, l, { a: -20 + 30 * k, f: 84 - 26 * h, o: 20, i: 12, g: 20, s: 4 + 3 * k, m: 0.8 }, solta * corre); if (!vontade) c[I[l + 'el']] -= s * gd.sw * 1.6 * (1 - solta * corre);
      }
    } },
  sobe: { q: [0, 0.9, 0], qr: [10, -10, 0], L: [60, -40, 0.84, 60, 40], R: [60, -40, 0.84, 60, 40], pE: { ar: [6, -70, 0.9], ponta: 40 }, pD: { ar: [172, -74, 0.92], ponta: 40 } }, desce: { L: [70, 6, 0.84, 70, 40], R: [70, 6, 0.84, 70, 40], pE: { ar: [6, -56, 0.8], ponta: 0 }, pD: { ar: [170, -84, 0.8], ponta: 0 } },
  acoes: {
    // canhão: o antebraço recolhe até travar, a caldeira enche e o punho sai de uma vez, com o corpo inteiro atrás
    canhao: K.direto(KV, { op: { bocal: 'Right', alvo: 'peito', forte: true, arco: undefined }, 0: { q: [-0.02, 0.8, -0.06], R: [34, -20, 0.5, 60, 50] }, 1: { q: [-0.04, 0.74, -0.12], qr: [6, -58, -2], t: [10, -18, 0], c: [2, 12, 0], L: [-8, 10, 0.9, 30, 70, 0, -40], R: [72, -10, 0.52, 84, 60], sR: 16, pE: [0.12, 0.26, 4, 0, 18], pD: [0.15, -0.34, 50, 0, 20] },
      2: { q: [0.05, 0.74, 0.28], qr: [12, 28, 3], t: [14, 28, 5], pE: [0.1, 0.54, 2, 0, 20], pD: [0.1, -0.38, 0, 58, -4], sR: 24 }, 3: { q: [0.05, 0.75, 0.26], qr: [8, 30, 3], t: [8, 28, 5], pE: [0.1, 0.54, 2, 0, 18], pD: [0.1, -0.38, 0, 58, -4], sR: 20 } }),
    // prensa hidráulica: as duas mãos em concha abrem até o fim do curso e fecham nos ouvidos dele
    morsa: fases({ membro: 'Ambos', alvo: 'cabeca', forte: true, perto: 0.14, arco: { incl: 0.04, de: -1.7, ate: 0, raio: 1.7, alto: 1.6, dobro: true } },
      [0, { q: [0, 0.8, 0], qr: [8, -16, 0], t: [14, 4, 0], L: [30, 2, 0.6, 60, 70], R: [30, 2, 0.6, 60, 70], dL: 'palma', dR: 'palma' }],
      [0.6, { q: [0, 0.8, -0.06], qr: [0, -10, 0], t: [-6, 0, 0], c: [-2, 0, 0], L: [86, 12, 0.92, 84, 80, 0, -10], R: [86, 12, 0.92, 84, 80, 0, -10], dL: 'palma', dR: 'palma', sL: 12, sR: 12, pE: [0.12, 0.26, 6, 6, 12], pD: [0.14, -0.26, 34, 12, 14] }],
      [1, { q: [0, 0.79, 0.24], qr: [12, 0, 0], t: [16, 0, 0], c: [-4, 0, 0], L: [-14, 14, 0.8, 84, 88, 0, -14], R: [-14, 14, 0.8, 84, 88, 0, -14], dL: 'palma', dR: 'palma', sL: 16, sR: 16, pE: [0.11, 0.46, 4, 0, 16], pD: [0.12, -0.34, 18, 44, 4] }],
      [2, { q: [0, 0.77, 0.26], qr: [16, 0, 0], t: [22, 0, 0], c: [-10, 0, 0], L: [-17, 8, 0.72, 84, 88, 0, -10], R: [-17, 8, 0.72, 84, 88, 0, -10], dL: 'palma', dR: 'palma', sL: 14, sR: 14, pE: [0.11, 0.46, 4, 0, 18], pD: [0.12, -0.34, 16, 46, 4] }],
      [2.45, { q: [0, 0.81, 0.12], qr: [10, -12, 0], t: [16, 4, 0], pE: [0.11, 0.38, 2, 0, 13], pD: [0.13, -0.3, 26, 26, 10] }], [3, {}]),
    // rebitadeira (retzev): palma, palma, cotovelo, joelho e o martelo de mão, sem um instante parado entre eles
    rebite: fases({ membro: 'Right', bocal: 'Right', alvo: 'cabeca', forte: true, perto: 0.18, arco: { incl: 1.35, de: 1.9, ate: -0.5, raio: 1.65, alto: 1.5 }, antes: [[0.22, { membro: 'Left', alvo: 'cabeca', dano: 0.13 }], [0.38, { membro: 'Right', alvo: 'cabeca', dano: 0.13 }], [0.54, { membro: 'Left', alvo: 'cabeca', dano: 0.13 }], [0.72, { membro: 'Joelho', lado: 'Right', alvo: 'barriga', dano: 0.16 }]] },
      [0, { ...KV.E, ...KV.D, q: [0, 0.8, 0.02], qr: [8, -30, 0], t: [14, 6, 0] }],
      [0.22, K.batida(PALMA_E)], [0.38, K.batida(PALMA_D)],
      [0.54, K.batida(K.outro(K.cotovelada({ ...KV, z: 0.24 })))],
      [0.72, { ...K.batida(K.joelhada(KV)), q: [0.04, 0.9, 0.26] }],
      [0.88, { ...KV.E, q: [0.01, 0.9, 0.14], qr: [-2, -34, 2], t: [-6, -14, 4], c: [2, 0, 0], R: [38, 76, 0.78, 50, 0], mR: 1, sR: 18, pE: [0.1, 0.4, 0, 14, 8], pD: [0.13, -0.24, 44, 32, 6] }],
      [1, { ...K.batida(K.martelo(KV)), q: [0.03, 0.72, 0.28], pE: [0.1, 0.52, 0, 0, 20], pD: [0.1, -0.32, 6, 52, 0] }],
      [2, { ...KV.E, q: [0.04, 0.64, 0.28], qr: [26, 20, 0], t: [32, 26, 0], c: [-14, -4, 0], R: [-18, -32, 0.9, 30, 0], mR: 1, pE: [0.1, 0.52, 0, 0, 24], pD: [0.1, -0.32, 2, 58, 0] }],
      [2.45, { q: [0.01, 0.8, 0.1], qr: [10, -8, 0], t: [16, 14, 0], pE: [0.1, 0.4, 2, 0, 12], pD: [0.12, -0.28, 26, 26, 10] }], [3, {}]),
    // volante: o tronco roda solto em cima da bacia, com os braços abertos
    volante: fases({ membro: 'Right', alvo: 'cabeca', mira: false, forte: true, giro: 360, solto: true, bocal: 'Left', arco: { incl: 0.04, de: -2.5, ate: 1.4, raio: 1.95, alto: 1.6 }, antes: [[0.47, { membro: 'Right', alvo: 'peito', dano: 0.35, arco: { incl: 0.04, de: -2.4, ate: 0.6, raio: 1.9, alto: 1.35 } }]] },
      [0, { q: [0, 0.78, 0], qr: [8, -20, 0], t: [12, -14, 0], L: [-20, 0, 0.6, 84, 80], R: [60, 0, 0.7, 84, 80], mL: 1, mR: 1 }],
      [0.36, { q: [0, 0.8, 0], qr: [4, 0, 0], t: [6, 0, 0], olho: 0.2, L: [88, 2, 0.98, 88, 88], R: [88, 2, 0.98, 88, 88], mL: 1, mR: 1, pE: [0.1, 0.06, 10, 24, 10], pD: [0.12, -0.06, 20, 24, 10] }, 1],
      [0.74, { q: [0, 0.84, 0], qr: [2, 0, 0], t: [2, 0, 0], olho: 0.2, L: [90, 6, 0.98, 88, 88], R: [90, 6, 0.98, 88, 88], mL: 1, mR: 1, pE: [0.1, 0.06, 10, 26, 8], pD: [0.12, -0.06, 20, 26, 8] }],
      [1.05, { q: [0.02, 0.82, 0.12], qr: [8, 10, 0], t: [8, 16, 0], L: [98, -4, 0.95, 88, 88], R: [6, 12, 0.985, 84, 88], mL: 1, mR: 1, sR: 8, pE: [0.1, 0.38, 2, 0, 12], pD: [0.13, -0.26, 20, 34, 8] }],
      [2, { q: [0.04, 0.81, 0.13], qr: [10, 34, 0], t: [10, 34, 0], L: [100, -10, 0.94, 88, 88], R: [-44, 8, 0.94, 84, 88], mL: 1, mR: 1, pE: [0.1, 0.38, 2, 0, 12], pD: [0.13, -0.26, 8, 42, 4] }],
      [2.4, { q: [0.02, 0.83, 0.05], qr: [8, 10, 0], t: [12, 20, 0], L: [40, -20, 0.64, 76, 60], R: [0, -20, 0.6, 76, 60], pE: [0.1, 0.3, 4, 0, 12], pD: [0.13, -0.25, 28, 18, 14] }, 1], [3, {}]),
    // locomotiva: corre soltando vapor, um braço de para-choque
    trem: fases({ membro: 'Left', alvo: 'peito', mira: false, forte: true, corre: true, reto: true, vapor: true },
      [0, { q: [0, 0.8, 0.02], qr: [20, -10, 0], t: [20, 0, 0], c: [-12, 0, 0], L: [10, -10, 0.6, 90, 80], R: [40, -50, 0.6, 80, 40], mL: 1, mR: 1 }],
      [0.6, { q: [0, 0.78, 0.06], qr: [26, -26, 0], t: [22, -10, 0], c: [-16, 0, 0], L: [-40, -6, 0.52, 100, 88], R: [90, -30, 0.7, 84, 60], mL: 1, mR: 1, sL: 14, pE: [0.1, 0.28, 0, 10, 12], pD: [0.13, -0.3, 40, 34, 12] }, 1],
      [1, { q: [0, 0.76, 0.3], qr: [18, -46, 6], t: [12, -14, 6], c: [-8, 20, 0], L: [-46, 2, 0.54, 104, 88], R: [100, -20, 0.8, 84, 60], mL: 1, mR: 1, sL: 20, pE: [0.1, 0.52, -4, 0, 14], pD: [0.13, -0.36, 48, 46, 8] }],
      [2, { q: [0, 0.77, 0.32], qr: [16, -48, 6], t: [10, -16, 6], c: [-6, 22, 0], L: [-46, 4, 0.56, 104, 88], R: [102, -20, 0.8, 84, 60], mL: 1, mR: 1, sL: 20, pE: [0.1, 0.52, -4, 0, 14], pD: [0.13, -0.36, 48, 48, 8] }],
      [2.4, { q: [0, 0.82, 0.12], qr: [8, -28, 0], t: [14, 4, 0], L: [0, -16, 0.6, 76, 60], R: [40, -40, 0.62, 70, 50], pE: [0.1, 0.38, 4, 0, 12], pD: [0.13, -0.3, 40, 24, 12] }, 1], [3, {}]),
    voadora: veste(VOADORA, { bocal: 'RightFoot' }, { L: [20, -4, 0.5, 84, 80], R: [30, -4, 0.5, 84, 80] }, { L: [40, 0, 0.6, 84, 80], R: [50, 0, 0.6, 84, 80] }, { L: [60, 0, 0.8, 84, 80], R: [80, -10, 0.86, 84, 80] }, { L: [60, 0, 0.8, 84, 80], R: [84, -10, 0.86, 84, 80] }),
    // bate-estaca: cai com o antebraço direito em pé, como um pistão de obra
    estaca: veste(MERGULHO, { chao: 1.8 }, { mR: 1 }, { L: [60, 0, 0.7, 84, 80], R: [20, 84, 0.8, 60, 0], mR: 1 }, { L: [70, 4, 0.76, 84, 80], R: [10, 70, 0.6, 80, 10], mR: 1 }, { q: [0.02, 0.5, 0.1], L: [90, 4, 0.8, 84, 80], mR: 1 }, { q: [0.02, 0.48, 0.1], L: [92, 4, 0.8, 84, 80], mR: 1 }, { mR: 1 }),
    // golpe de palma da mão da frente: recua, trava e dispara reto no queixo, como um pistão
    pistao: { ...PALMA_E, bocal: 'Left' },
    // a torre gira e a palma de trás entra atrás da primeira
    soco2: PALMA_D,
    // martelo de mão: o punho sobe atrás da cabeça e a carne da mão desce no topo da guarda
    martelada: K.martelo(KV, { op: { bocal: 'Right' } }),
    // afunda nas pernas, trava, e a palma sobe no queixo com o jato do cotovelo
    soco3: { ...K.comMao(K.uper(KV), 'R', 'palma', [0, 0, -50, -56, -10], [-10, -44, -60, -66]), bocal: 'Right' },
    // chute defensivo: a perna arma, trava, e o jato do calcanhar empurra a sola
    jatoPe: K.sola(KV, { op: { bocal: 'RightFoot', forte: false }, el: 6 }),
    // agarra a nuca com as duas mãos e o joelho sobe
    joelho: K.joelhada(KV, { op: { perto: 0.24 } }),
    // chute lateral baixo: o fio do pé contra o joelho dele
    baixo: K.lateral(KV, { op: { alvo: 'perna', forte: false, arco: { incl: 0.1, de: -0.9, ate: 0.5, raio: 1.5, alto: 0.55 } }, el: -34, 1: { pD: { ar: [14, -16, 0.44], ponta: -14, j: 22 } }, 2: { qr: [-4, 80, -22], t: [6, -30, 14], q: [0.07, 0.82, 0.06] }, 3: { qr: [-4, 84, -22], t: [6, -32, 14], q: [0.07, 0.82, 0.07] } }),
    // agacha com a caldeira cheia, sobe no jato e cai com o pé direito à frente
    habilidade: fases({ ...PE, forte: true, solto: true },
      [0, { q: [0, 0.68, -0.04], qr: [18, -8, 0], t: [26, 0, 0], L: [40, -50, 0.8, 60, 40], R: [40, -50, 0.8, 60, 40], pE: [0.12, 0.14, 12, 0, 22], pD: [0.14, -0.16, 28, 8, 22] }],
      [0.7, { q: [0, 0.54, -0.08], qr: [26, 0, 0], t: [32, 0, 0], c: [-12, 0, 0], L: [80, -40, 0.86, 60, 40], R: [80, -40, 0.86, 60, 40], pE: [0.13, 0.16, 12, 10, 28], pD: [0.15, -0.18, 28, 24, 28] }],
      [1.06, { q: [0, 0.95, 0.04], qr: [30, 0, 0], t: [8, 0, 0], c: [-14, 0, 0], L: [110, -50, 0.94, 60, 40], R: [110, -50, 0.94, 60, 40], pE: { ar: [160, -66, 0.98], ponta: 50 }, pD: { ar: [160, -60, 0.98], ponta: 50 } }],
      [1.45, { q: [0, 0.86, 0], qr: [12, 0, 0], t: [14, 0, 0], c: [-6, 0, 0], L: [90, 10, 0.9, 70, 40], R: [90, 10, 0.9, 70, 40], pE: { ar: [160, -50, 0.62], ponta: 20, j: 10 }, pD: { ar: [4, -10, 0.52], ponta: -6, j: 16 } }],
      [1.85, { q: [0, 0.86, 0], qr: [-4, 0, 0], t: [18, 0, 0], L: [80, 44, 0.9, 70, 40], R: [80, 44, 0.9, 70, 40], pE: { ar: [150, -56, 0.6], ponta: 10, j: 14 }, pD: { ar: [2, -66, 0.985], ponta: -8, j: 8 } }],
      [2, { q: [0, 0.6, 0.02], qr: [22, 0, 0], t: [30, 0, 0], c: [-14, 0, 0], L: [80, -20, 0.92, 70, 40], R: [80, -20, 0.92, 70, 40], pE: [0.14, -0.22, 26, 40, 18], pD: [0.12, 0.26, 10, 0, 26] }, 1], [2.45, { q: [0, 0.62, 0.02], qr: [20, 0, 0], t: [28, 0, 0], c: [-10, 0, 0], L: [60, -40, 0.86, 70, 40], R: [60, -40, 0.86, 70, 40], pE: [0.14, -0.22, 26, 30, 20], pD: [0.12, 0.26, 10, 0, 24] }], [3, {}]),
    // recolhe os dois pés no ar, para, e despenca com eles juntos
    habilidade2: fases({ ...PE, forte: true, solto: true },
      [0, { q: [0, 0.8, 0], qr: [0, 0, 0], t: [20, 0, 0], L: [80, 20, 0.86, 70, 40], R: [80, 20, 0.86, 70, 40], pE: { ar: [8, -30, 0.5], ponta: -6, j: 20 }, pD: { ar: [8, -30, 0.5], ponta: -6, j: 20 } }],
      [0.6, { q: [0, 0.7, 0], qr: [-6, 0, 0], t: [34, 0, 0], c: [-6, 0, 0], L: [70, 60, 0.9, 70, 40], R: [70, 60, 0.9, 70, 40], pE: { ar: [6, -20, 0.36], ponta: -10, j: 24 }, pD: { ar: [6, -20, 0.36], ponta: -10, j: 24 } }, 1],
      [1.2, { q: [0, 0.94, 0], qr: [-8, 0, 0], t: [4, 0, 0], L: [60, 74, 0.94, 60, 40], R: [60, 74, 0.94, 60, 40], pE: { ar: [6, -76, 0.985], ponta: -10, j: 6 }, pD: { ar: [6, -72, 0.985], ponta: -10, j: 6 } }],
      [2, { q: [0, 0.46, 0], qr: [26, 0, 0], t: [38, 0, 0], c: [-18, 0, 0], L: [90, -30, 0.94, 70, 40], R: [90, -30, 0.94, 70, 40], pE: [0.15, 0.1, 16, 0, 34], pD: [0.17, -0.08, 26, 0, 34] }, 1], [2.45, { q: [0, 0.52, 0], qr: [24, 0, 0], t: [34, 0, 0], c: [-14, 0, 0], L: [70, -46, 0.88, 70, 40], R: [70, -46, 0.88, 70, 40], pE: [0.15, 0.1, 16, 0, 32], pD: [0.17, -0.08, 26, 0, 32] }], [3, {}]),
    // fecha-se sobre a caldeira e abre o peito de uma vez
    habilidade3: fases({ membro: 'Ambos', forte: true },
      [0, { q: [0, 0.72, -0.02], qr: [12, -6, 0], t: [26, 0, 0], L: [-30, -20, 0.5, 60, 60], R: [-30, -14, 0.5, 60, 60], mL: 0.9, mR: 0.9 }],
      [0.7, { q: [0, 0.66, -0.04], qr: [14, 0, 0], t: [36, 0, 0], c: [10, 0, 0], L: [-44, -20, 0.48, 60, 60], R: [-44, -12, 0.48, 60, 60], mL: 1, mR: 1, pE: [0.13, 0.12, 14, 0, 22], pD: [0.15, -0.14, 28, 0, 22] }],
      [1, { q: [0, 0.86, 0.02], qr: [-6, 0, 0], t: [-22, 0, 0], c: [-10, 0, 0], olho: 0.4, L: [96, 14, 0.95, 80, 0], R: [96, 14, 0.95, 80, 0], mL: 0, mR: 0, sL: 10, sR: 10, pE: [0.14, 0.12, 16, 0, 14], pD: [0.16, -0.14, 28, 0, 14] }],
      [2, { q: [0, 0.86, 0.02], qr: [-6, 0, 0], t: [-22, 0, 0], c: [-10, 0, 0], olho: 0.4, L: [98, 10, 0.95, 80, 0], R: [98, 10, 0.95, 80, 0], mL: 0, mR: 0, sL: 10, sR: 10, pE: [0.14, 0.12, 16, 0, 14], pD: [0.16, -0.14, 28, 0, 14] }], [2.5, { q: [0, 0.82, 0], qr: [4, -10, 0], t: [8, 4, 0], L: [40, -20, 0.74, 70, 50], R: [44, -20, 0.7, 70, 50] }, 1], [3, {}]),
    // antebraços travados em cruz na frente da caldeira
    defesa: cena(Infinity, { anda: true, rapido: 55 }, [0, { q: [0, 0.78, -0.06], qr: [8, -10, 0], t: [18, 4, 0], c: [10, 0, 0], L: [-26, 12, 0.56, 8, 30], R: [-26, 16, 0.6, 8, 30], mL: 0.95, mR: 0.95, sL: 10, sR: 10, pE: [0.12, 0.2, 8, 0, 16], pD: [0.15, -0.22, 36, 0, 20] }]),
    // os jatos das costas levam o corpo; braços e pernas só acompanham
    esquiva: cena(0.36, { solto: true, rapido: 44 }, [0, { q: [0, 0.8, 0.08], qr: [34, 0, 0], t: [12, 0, 0], c: [-14, 0, 0], L: [120, -36, 0.9, 50, 40], R: [120, -36, 0.9, 50, 40], pE: { ar: [170, -62, 0.96], ponta: 44 }, pD: { ar: [170, -46, 0.94], ponta: 44 } }],
      [0.24, { q: [0, 0.76, 0.02], qr: [16, -8, 0], t: [16, 4, 0], c: [-6, 0, 0], L: [70, -30, 0.84, 60, 40], R: [70, -30, 0.84, 60, 40], pE: [0.1, 0.3, 4, 0, 16], pD: { ar: [172, -60, 0.92], ponta: 30 } }], [0.36, { q: [0, 0.82, 0] }]),
    esquivaTras: cena(0.36, { solto: true, rapido: 44 }, [0, { q: [0, 0.84, -0.08], qr: [-14, -10, 0], t: [18, 4, 0], L: [30, -20, 0.8, 60, 40], R: [30, -20, 0.8, 60, 40], pE: { ar: [4, -56, 0.96], ponta: 30 }, pD: { ar: [8, -72, 0.94], ponta: 30 } }],
      [0.24, { q: [0, 0.74, -0.06], qr: [6, -20, 0], t: [16, 8, 0], pE: [0.1, 0.28, 6, 0, 14], pD: [0.14, -0.28, 38, 6, 18] }], [0.36, { q: [0, 0.82, -0.03] }]),
    // o vapor das costas o levanta: primeiro a bacia sobe, depois as pernas se armam embaixo
    tombo: tombo({ rapido: 26, peso: 0.2 },
      [0, { q: [0, 0.78, -0.1], qr: [-24, 0, 0], t: [-12, 0, 0], c: [-14, 0, 0], olho: 0, L: [50, 0, 0.86, 50, 30], R: [50, 0, 0.86, 50, 30], pE: { ar: [8, -54, 0.88], ponta: 10 }, pD: { ar: [8, -60, 0.88], ponta: 10 } }],
      [0.12, { q: [0, 0.44, -0.24], qr: [-60, 0, 0], t: [-4, 0, 0], olho: 0, L: [70, -10, 0.9, 40, 40], R: [70, -10, 0.9, 40, 40], fL: 1, fR: 1, pE: { ar: [8, -6, 0.9], ponta: 14 }, pD: { ar: [8, -12, 0.9], ponta: 14 } }],
      [0.22, { q: [0, 0.02, -0.22], qr: [-87, 0, 0], t: [2, 0, 0], c: [10, 0, 0], olho: 0, L: [84, -20, 0.95, 20, 60], R: [84, -20, 0.95, 20, 60], fL: 1, fR: 1, pE: { ar: [10, 22, 0.86], ponta: 14 }, pD: { ar: [10, 16, 0.86], ponta: 14 } }, 1]),
    // clinche do Krav Magá: prende a nuca, duas joelhadas seguidas, abre distância com as palmas e descarrega a caldeira do peito
    arremessar: cena(1.24, { solta: 0.82 },
      [0, { q: [0, 0.8, 0.04], qr: [12, -6, 0], t: [16, 0, 0], ...NUCA, pE: [0.11, 0.3, 6, 0, 16], pD: [0.14, -0.26, 36, 14, 16] }],
      ...K.clinche(KV, 0.14, 0.24, NUCA), [0.36, { q: [0, 0.8, -0.02], qr: [6, -18, 0], t: [18, 6, 0], c: [6, 0, 0], ...NUCA, pE: [0.11, 0.26, 8, 0, 14], pD: [0.14, -0.32, 42, 18, 14] }],
      ...K.clinche(KV, 0.42, 0.52, NUCA),
      [0.7, { q: [0, 0.74, -0.04], qr: [12, 0, 0], t: [26, 0, 0], c: [8, 0, 0], L: [-6, 2, 0.6, 60, 60, 0, -50], R: [-6, 2, 0.6, 60, 60, 0, -50], dL: 'palma', dR: 'palma', pE: [0.13, 0.3, 8, 0, 20], pD: [0.15, -0.28, 34, 8, 20] }],
      [0.82, { q: [0, 0.84, 0.08], qr: [-4, 0, 0], t: [-18, 0, 0], c: [-6, 0, 0], L: [60, 14, 0.9, 80, 20], R: [60, 14, 0.9, 80, 20], mL: 0, mR: 0, pE: [0.12, 0.36, 6, 0, 14], pD: [0.15, -0.3, 32, 26, 14] }, 1],
      [1, { q: [0, 0.82, 0.04], qr: [0, 0, 0], t: [-8, 0, 0], L: [60, 0, 0.84, 80, 30], R: [60, 0, 0.84, 80, 30], mL: 0.1, mR: 0.1, pE: [0.12, 0.34, 6, 0, 14], pD: [0.15, -0.28, 32, 16, 14] }], [1.24, {}]),
    // a torre varre de um lado ao outro, para, e abre os braços soltando o vapor
    // provocação dele: estende o braço, agarra a corda do apito e puxa duas vezes; abre os braços quando a máquina freia às costas dele, bombeia no compasso das bielas e aponta. A locomotiva está em ../provocacoes/expresso.js
    gesto_propria: cena(4, { aura: true },
      [0.22, { q: [0, 0.94, 0], qr: [-2, 6, 0], t: [-6, 8, 0], c: [-14, -8, 0], olho: 0.2, L: [44, -44, 0.72, 74, 50], R: [18, 76, 0.93, 40, 0], mL: 1, mR: 0.1, sR: 14, pE: [0.15, 0.05, 14, 0, 9], pD: [0.16, -0.04, 22, 0, 9] }],
      [0.34, { q: [0, 0.94, 0], qr: [-2, 6, 0], t: [-6, 8, 0], c: [-14, -8, 0], olho: 0.2, L: [44, -44, 0.72, 74, 50], R: [18, 76, 0.93, 40, 0], mL: 1, mR: 1, sR: 14, pE: [0.15, 0.05, 14, 0, 9], pD: [0.16, -0.04, 22, 0, 9] }, 1],
      [0.5, { q: [0, 0.84, 0], qr: [6, 4, 0], t: [10, 2, 0], c: [-2, 0, 0], olho: 0.4, L: [44, -44, 0.72, 74, 50], R: [26, 18, 0.56, 60, 20], mL: 1, mR: 1, pE: [0.15, 0.05, 14, 0, 14], pD: [0.16, -0.04, 22, 0, 14] }, 1],
      [0.74, { q: [0, 0.85, 0], qr: [5, 4, 0], t: [9, 2, 0], c: [-2, 0, 0], olho: 0.4, L: [44, -44, 0.72, 74, 50], R: [26, 20, 0.57, 60, 20], mL: 1, mR: 1, pE: [0.15, 0.05, 14, 0, 13], pD: [0.16, -0.04, 22, 0, 13] }],
      [0.96, { q: [0, 0.94, 0], qr: [-2, 6, 0], t: [-5, 6, 0], c: [-6, 0, 0], olho: 0.2, L: [44, -44, 0.72, 74, 50], R: [18, 74, 0.92, 40, 0], mL: 1, mR: 1, sR: 14, pE: [0.15, 0.05, 14, 0, 9], pD: [0.16, -0.04, 22, 0, 9] }, 1],
      [1.26, { q: [0, 0.82, 0], qr: [8, 0, 0], t: [14, 0, 0], c: [2, 0, 0], olho: 0.1, L: [44, -40, 0.7, 74, 50], R: [30, -6, 0.52, 66, 40], mL: 1, mR: 1, pE: [0.15, 0.05, 14, 0, 16], pD: [0.16, -0.04, 22, 0, 16] }],
      [1.5, { q: [0, 0.95, -0.02], qr: [-5, 0, 0], t: [-14, 0, 0], c: [-14, 0, 0], olho: 0.2, L: [62, 34, 0.95, 60, 10], R: [62, 34, 0.95, 60, 10], mL: 0, mR: 0, sL: 12, sR: 12, pE: [0.15, 0.05, 14, 0, 9], pD: [0.16, -0.04, 22, 0, 9] }, 1],
      [1.86, { q: [0, 0.94, -0.02], qr: [-4, 0, 0], t: [-12, 0, 0], c: [-12, 0, 0], olho: 0.2, L: [62, 36, 0.94, 60, 10], R: [62, 36, 0.94, 60, 10], mL: 0, mR: 0, sL: 12, sR: 12, pE: [0.15, 0.05, 14, 0, 9], pD: [0.16, -0.04, 22, 0, 9] }],
      ...[2.06, 2.22, 2.38, 2.54, 2.7, 2.86, 3.02].map((t, i) => { const sobe = [40, 34, 0.68, 80, 40], desce = [40, -36, 0.68, 80, 40], par = i % 2; return [t, { q: [0, par ? 0.88 : 0.9, 0], qr: [2, 0, 0], t: [4, par ? 8 : -8, 0], c: [-4, 0, 0], olho: 0.6, L: par ? sobe : desce, R: par ? desce : sobe, mL: 1, mR: 1, pE: [0.15, 0.05, 14, 0, 11], pD: [0.16, -0.04, 22, 0, 11] }, 1]; }),
      [3.34, { q: [0, 0.86, 0.04], qr: [5, 6, 0], t: [8, 16, 0], c: [0, 0, 0], olho: 1, L: [30, -40, 0.64, 70, 60], R: [-10, 3, 0.96, 60, 70], mL: 0.6, mR: 0, sR: 10, ...base }, 1], [3.68, { q: [0, 0.86, 0.04], qr: [5, 6, 0], t: [8, 16, 0], c: [0, 0, 0], olho: 1, L: [30, -40, 0.64, 70, 60], R: [-10, 4, 0.95, 60, 70], mL: 0.6, mR: 0, sR: 10, ...base }], [4, {}]),
    vitoria: cena(Infinity, { laco: [0.3, 2.3] }, [0, { q: [0, 0.84, 0], qr: [6, 0, 0], t: [14, 0, 0], ...base }],
      [0.3, { q: [0, 0.92, 0], qr: [0, 0, 0], t: [0, 0, 0], olho: 0, fL: 1, fR: 1, L: [60, 0, 0.7, 80, 60], R: [60, 0, 0.7, 80, 60], pE: [0.12, 0.05, 14, 0, 10], pD: [0.12, -0.05, 22, 0, 10] }, 1],
      [0.62, { q: [0, 0.92, 0], qr: [0, 0, 0], t: [0, 62, 0], olho: 0, fL: 1, fR: 1, L: [60, 0, 0.7, 80, 60], R: [60, 0, 0.7, 80, 60], pE: [0.12, 0.05, 14, 0, 10], pD: [0.12, -0.05, 22, 0, 10] }, 1], [0.86, { q: [0, 0.92, 0], qr: [0, 0, 0], t: [0, 62, 0], olho: 0, fL: 1, fR: 1, L: [60, 0, 0.7, 80, 60], R: [60, 0, 0.7, 80, 60], pE: [0.12, 0.05, 14, 0, 10], pD: [0.12, -0.05, 22, 0, 10] }],
      [1.24, { q: [0, 0.92, 0], qr: [0, 0, 0], t: [0, -62, 0], olho: 0, fL: 1, fR: 1, L: [60, 0, 0.7, 80, 60], R: [60, 0, 0.7, 80, 60], pE: [0.12, 0.05, 14, 0, 10], pD: [0.12, -0.05, 22, 0, 10] }, 1], [1.46, { q: [0, 0.92, 0], qr: [0, 0, 0], t: [0, -62, 0], olho: 0, fL: 1, fR: 1, L: [60, 0, 0.7, 80, 60], R: [60, 0, 0.7, 80, 60], pE: [0.12, 0.05, 14, 0, 10], pD: [0.12, -0.05, 22, 0, 10] }],
      [1.7, { q: [0, 0.95, 0], qr: [-4, 0, 0], t: [-12, 0, 0], c: [-10, 0, 0], olho: 0, fL: 1, fR: 1, L: [70, 40, 0.92, 60, 10], R: [70, 40, 0.92, 60, 10], mL: 0, mR: 0, sL: 8, sR: 8, pE: [0.12, 0.05, 14, 0, 8], pD: [0.12, -0.05, 22, 0, 8] }, 1], [2.05, { q: [0, 0.95, 0], qr: [-4, 0, 0], t: [-12, 0, 0], c: [-10, 0, 0], olho: 0, fL: 1, fR: 1, L: [70, 42, 0.92, 60, 10], R: [70, 42, 0.92, 60, 10], mL: 0, mR: 0, sL: 8, sR: 8, pE: [0.12, 0.05, 14, 0, 8], pD: [0.12, -0.05, 22, 0, 8] }],
      [2.3, { q: [0, 0.92, 0], qr: [0, 0, 0], t: [0, 0, 0], olho: 0, fL: 1, fR: 1, L: [60, 0, 0.7, 80, 60], R: [60, 0, 0.7, 80, 60], pE: [0.12, 0.05, 14, 0, 10], pD: [0.12, -0.05, 22, 0, 10] }, 1]),
  },
};
