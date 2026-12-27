// DOUTOR DA PESTE — Bartitsu, a arte do cavalheiro vitoriano: de perfil, a garra à frente como um florete e a outra mão nas costas; estocada longa, savate baixo e o corpo sempre reto.
// Não tem pressa: mede, dá um passo, corta. Entre um golpe e outro, a cabeça tomba de lado, como a de um corvo que olha uma coisa brilhar.
// Os golpes estão escritos com a mão da frente como `Left`, e `E` os vira: no corpo dele, a garra é a direita e o pé direito vai na frente.
import { fases, cena, tombo, bracosDeCorrida, veste, espelha, VOADORA, MERGULHO } from './comum.js';
import { I } from '../motor.js';
import * as K from './tecnicas.js';
import { vive } from './vivos.js';
import { REMATES } from './remates.js';
import { CHEGA } from './chegadas.js';

const E = K.outro, TAU = Math.PI * 2, sen = (x) => Math.sin(x * TAU);
/** A mão livre pousada nas costas, na altura do cinto; aberta para trás, no equilíbrio de quem estoca; e com um frasco entre os dedos. */
const COSTAS = { R: [158, -56, 0.6, 74, 40], dR: 'frouxa' }, ABERTA = { R: [138, 6, 0.9, 50, 20], dR: 'aberta' }, FRASCO = { dR: 'coca' }, REGE = { pE: [0.05, 0.36, 2, 0, 8], pD: [0.08, -0.26, 54, 6, 10] };
const PERFIL = { pE: [0.03, 0.36, 0, 0, 10], pD: [0.07, -0.27, 78, 0, 10] };
const GUARDA = { q: [0, 0.86, -0.03], qr: [3, -54, 0], t: [5, 2, 0], c: [2, 0, 0], L: [2, -2, 0.76, 34, 58, 0, 12], dL: 'garra', ...COSTAS, sL: 4, sR: 0, ...PERFIL };
/** A veste das técnicas: base estreita, tronco em pé, a mão de trás guardada. */
const BA = { h: 0.86, z: 0.4, x: 0.05, i: 3, t: 5, E: { L: [4, 2, 0.62, 30, 50], dL: 'garra' }, D: COSTAS, aE: [6, 4, 0.52, 30, 40], aD: [40, -30, 0.5, 50, 30], fE: { dL: 'garra' }, fD: { dR: 'faca' } };
/** Esgrima viva: o peso vai e vem entre os dois pés, a ponta da garra desenha um círculo pequeno; de tempos em tempos a cabeça tomba de lado e fica. */
const esgrima = (c, t, k) => {
  const f = t * 0.62, b = sen(f), a = Math.cos(f * TAU), u = (t % 4.7) / 4.7, j = u > 0.55 && u < 0.72 ? Math.sin((u - 0.55) / 0.17 * Math.PI) : 0, v = (t % 6.1) / 6.1, q = v > 0.2 && v < 0.5 ? Math.min(1, (v - 0.2) * 24, (0.5 - v) * 12) : 0;
  const s = (n, x) => { c[I[n]] += x * k; }; s('qz', 0.03 * b + 0.05 * j); s('qy', -0.012 * Math.abs(b) - 0.02 * j); s('Dp', 6 * Math.max(0, -b)); s('Ep', 6 * Math.max(0, b)); s('Raz', 4 * a); s('Rel', 4 * b + 5 * j); s('Rr', 0.03 * b + 0.14 * j); s('Rd', 8 * a); s('Rg', 9 * b); s('tg', 1.6 * b); s('ht', 17 * q + 1.2 * b); s('hg', -7 * q); s('hi', 3 * q); s('Ls', 1.4 * a); s('Rs', 1.6 * b);
};
/** Sem luta: respira devagar por trás da máscara, e a cabeça muda de lado aos estalos. */
const examina = (c, t, k) => { const r = 0.5 + 0.5 * sen(t * 0.2), v = (t % 7.3) / 7.3, q = v > 0.3 && v < 0.62 ? Math.min(1, (v - 0.3) * 26, (0.62 - v) * 14) : 0; c[I.ti] -= 2 * r * k; c[I.hi] += (1 * r + 4 * q) * k; c[I.ht] += 19 * q * k; c[I.hg] += (8 * q + 3 * sen(t * 0.07)) * k; c[I.Ls] += 2 * r * k; c[I.Rs] += 2 * r * k; c[I.Rd] += 7 * sen(t * 0.31) * k; };

const mir = (o) => Object.fromEntries(Object.entries(o).map(([n, g]) => [n, E(g)]));
export default {
  remate: REMATES.peste, chegada: CHEGA.peste,
  massa: 1.05, sobra: 0.8, mola: [3.6, 0.42], passoT: 0.17, passoAlto: 0.06, garra: true,
  ponta: { Right: 0.16 }, aperta: [0.4, 0.25],
  guarda: espelha(GUARDA),
  parado: { q: [0, 0.97, 0], qr: [-1, -8, 0], t: [1, 4, 0], c: [2, 0, 0], R: [22, -70, 0.92, 38, 20], dR: 'garra', L: [158, -56, 0.6, 74, 40], dL: 'frouxa', pE: [0.07, 0.03, 16, 0, 4], pD: [0.08, -0.04, 24, 0, 4] },
  respira: vive(examina, esgrima),
  // anda reto e medido, com a mão nas costas; correndo, o corpo se inclina e o sobretudo abre
  passada: { curta: 1.3, longa: 2.95, apoio: 0.36, alto: 0.3, quica: 0.045, voo: 0.045, rebola: 0.012, quadril: 2, gira: 12, tronco: 20, agacha: 0.92, base: 0.02, joelho: 3, anda: { base: 0.012, joelho: 2, agacha: 0.965, rebola: 0.02, quadril: 3, gira: 6, inclina: 1 }, ronda: { base: 0.02, joelho: 6, agacha: 0.9 },
    bracos: bracosDeCorrida({ anda: [{ a: -12, f: 12, o: 9, i: 8, m: 0.4 }, { a: 14, f: 18, o: 8, i: 14, m: 0.4 }], corre: [{ a: -56, f: 40, o: 22, i: 6, g: 20, m: 0.4 }, { a: -20, f: 58, o: 18, i: 14, g: 24, m: 0.4 }], guarda: 1.2 }) },
  sobe: { R: [30, 10, 0.8, 50, 40], L: [120, 10, 0.86, 50, 20] }, desce: { R: [50, 24, 0.84, 50, 40], L: [110, 24, 0.88, 50, 20] },
  acoes: {
    ...mir({
      // Chicote de Garra: só o antebraço e o pulso, como quem espanta uma mosca com um bisturi
      chicote: K.jab(BA, { op: { arco: { incl: -0.35, de: 1.3, ate: -0.8, raio: 1.6, alto: 1.55 }, reto: false }, 0: { q: [0, 0.86, -0.07], qr: [3, -50, 0], t: [4, 8, 0], L: [34, 14, 0.5, 60, 30, 0, 40] }, 1: { qr: [3, -52, 0], t: [4, 4, 0], L: [30, 16, 0.66, 66, 40, 0, 48] }, 2: { q: [0.01, 0.84, 0.14], qr: [4, -60, 0], t: [6, -16, -2], c: [2, 4, -6], L: [-14, 8, 0.985, 50, 88, 0, -18] }, 3: { L: [-34, -4, 0.94, 50, 88, 0, -26] } }),
      // Rasgo Transversal: da orelha ao quadril, com um passo que cruza a linha
      rasgo: fases({ membro: 'Left', alvo: 'peito', arco: { incl: -0.75, de: 1.7, ate: -1.1, raio: 1.9, alto: 1.45 } },
        [0, { q: [0, 0.85, -0.06], qr: [2, -40, 0], t: [2, 10, 4], L: [40, 30, 0.6, 60, 20, 0, 30], dL: 'garra', ...COSTAS }],
        [0.56, { q: [-0.02, 0.87, -0.06], qr: [-2, -30, 2], t: [-4, 26, 6], c: [2, -10, 6], L: [58, 58, 0.8, 70, 10, 0, 36], dL: 'garra', sL: 14, R: [120, -30, 0.8, 60, 30], dR: 'aberta', pE: [0.04, 0.4, 0, 0, 10, 0.03], pD: [0.08, -0.26, 70, 8, 12] }],
        [1.02, { q: [0.03, 0.78, 0.18], qr: [10, -62, -2], t: [14, -24, -6], c: [0, 8, -4], L: [-14, 0, 0.985, 60, 70, 0, 14], dL: 'garra', sL: 12, R: [146, -6, 0.88, 60, 30], dR: 'aberta', pE: [0.03, 0.54, 0, 0, 16], pD: [0.07, -0.34, 66, 24, 4] }],
        [2, { q: [0.03, 0.74, 0.2], qr: [14, -76, -3], t: [20, -34, -8], c: [0, 12, -6], L: [-58, -38, 0.92, 56, 80, 0, 20], dL: 'garra', R: [152, 2, 0.88, 60, 30], dR: 'aberta', pE: [0.03, 0.54, 0, 0, 18], pD: [0.07, -0.34, 64, 28, 4] }],
        [2.45, { q: [0.01, 0.83, 0.06], qr: [5, -56, 0], t: [8, -6, 0], L: [-20, -20, 0.7, 40, 60], dL: 'garra', ...COSTAS, pE: [0.03, 0.42, 0, 0, 12], pD: [0.07, -0.3, 74, 8, 8] }], [3, {}]),
      // Estocada da Peste: o afundo inteiro da esgrima. O braço estica primeiro, o pé vem depois, e a mão de trás se abre no equilíbrio
      estocada: fases({ membro: 'Left', alvo: 'peito', forte: true, reto: true, perto: 0.02 },
        [0, { q: [0, 0.84, -0.06], qr: [3, -54, 0], t: [5, 4, 0], L: [8, 2, 0.5, 40, 40], dL: 'garra', ...COSTAS }],
        [0.54, { q: [0, 0.8, -0.12], qr: [2, -62, 0], t: [2, 0, 2], c: [2, 4, 0], L: [18, 14, 0.44, 60, 60], dL: 'faca', sL: 8, R: [150, -20, 0.7, 60, 30], dR: 'aberta', pE: [0.03, 0.34, 0, 8, 14], pD: [0.07, -0.3, 80, 0, 18] }],
        [1, { q: [0.01, 0.62, 0.38], qr: [12, -70, 0], t: [10, -16, 0], c: [0, 6, 0], L: [-6, 4, 0.985, 40, 88], dL: 'faca', sL: 16, ...ABERTA, pE: [0.03, 0.84, 0, 0, 24], pD: [0.05, -0.46, 78, 10, -4] }],
        [2, { q: [0.01, 0.6, 0.4], qr: [13, -72, 0], t: [12, -18, 0], c: [0, 6, 0], L: [-8, 3, 0.985, 40, 90], dL: 'faca', sL: 16, R: [140, 2, 0.92, 50, 20], dR: 'aberta', pE: [0.03, 0.84, 0, 0, 25], pD: [0.05, -0.46, 78, 12, -4] }],
        [2.46, { q: [0.01, 0.76, 0.16], qr: [6, -58, 0], t: [7, -4, 0], L: [0, 2, 0.72, 34, 60], dL: 'garra', ...COSTAS, pE: [0.03, 0.56, 0, 0, 14], pD: [0.06, -0.36, 78, 0, 6] }], [3, {}]),
      // Garra Rasteira: coup de pied bas. A perna de trás passa rente ao chão e raspa a canela, com o corpo caído para trás e a garra ainda apontada
      rasteira: fases({ membro: 'Pe', lado: 'Right', alvo: 'perna', arco: { incl: 0.1, de: -1.5, ate: 1, raio: 1.75, alto: 0.32 } },
        [0, { q: [0, 0.85, -0.02], qr: [2, -44, 0], t: [2, 4, 0], L: [0, 0, 0.72, 34, 58], dL: 'garra', ...COSTAS }],
        [0.56, { q: [0.03, 0.84, 0.05], qr: [-3, -20, -3], t: [-2, -4, 0], c: [4, 0, 0], L: [2, 6, 0.8, 34, 60], dL: 'garra', R: [120, -34, 0.76, 60, 30], dR: 'aberta', pE: [0.02, 0.2, 14, 0, 10], pD: { ar: [150, -72, 0.9], ponta: 20, j: 10 } }],
        [1, { q: [0.03, 0.78, 0.08], qr: [-16, 24, -5], t: [-8, -14, 2], c: [10, -4, 0], L: [16, 4, 0.86, 34, 60], dL: 'garra', R: [104, -4, 0.86, 60, 30], dR: 'aberta', pE: [0.02, 0.14, 34, 0, 16], pD: { ar: [-4, -44, 0.985], ponta: -8, j: 34 } }],
        [2, { q: [0.03, 0.78, 0.08], qr: [-16, 34, -5], t: [-6, -20, 2], c: [10, -8, 0], L: [18, 2, 0.86, 34, 60], dL: 'garra', R: [100, -4, 0.86, 60, 30], dR: 'aberta', pE: [0.02, 0.14, 40, 4, 16], pD: { ar: [-34, -46, 0.96], ponta: -4, j: 34 } }],
        [2.46, { q: [0.02, 0.85, 0.02], qr: [0, -20, 0], t: [2, 0, 0], L: [4, 0, 0.74, 34, 58], dL: 'garra', R: [140, -44, 0.68, 70, 40], pE: [0.03, 0.28, 6, 0, 12], pD: { ar: [150, -70, 0.86], ponta: 20, j: 10 } }], [3, {}]),
      // savate: o chassé da perna da frente, reto na barriga, com o corpo deitado para longe
      chasse: K.daFrente(K.lateral(BA, { op: { alvo: 'barriga', forte: false }, el: 2 }), GUARDA, { maos: { R: [128, -20, 0.8, 60, 30], dR: 'aberta' } }),
      // savate: o fouetté que estala na altura do rosto
      fouette: K.circular(BA, { el: 26, op: { alvo: 'cabeca' } }),
      // Seca-Veias: duas passadas em diagonal, a garra sobe do quadril ao ombro e o reagente jorra do corte
      secaveias: fases({ membro: 'Left', alvo: 'peito', forte: true, corre: true, arco: { incl: 0.95, de: -2, ate: 1.2, raio: 2, alto: 1.4 } },
        [0, { q: [0, 0.82, -0.04], qr: [6, -50, 0], t: [10, -6, 0], L: [-10, -30, 0.6, 40, 60], dL: 'garra', ...COSTAS }],
        [0.6, { q: [-0.04, 0.68, -0.04], qr: [14, -78, -4], t: [18, -34, -6], c: [-4, 14, 0], L: [-52, -46, 0.72, 40, 80, 0, 24], dL: 'garra', R: [130, -34, 0.76, 60, 30], dR: 'aberta', pE: [0.03, 0.36, -6, 0, 18, 0.03], pD: [0.08, -0.3, 76, 14, 16] }],
        [1, { q: [0.05, 0.76, 0.32], qr: [8, -38, 4], t: [6, 14, 8], c: [0, -4, 4], L: [-4, 10, 0.985, 60, 30, 0, 10], dL: 'garra', sL: 12, R: [146, -14, 0.88, 60, 30], dR: 'aberta', pE: [0.05, 0.68, 0, 0, 18], pD: [0.06, -0.42, 60, 38, 0] }],
        [2, { q: [0.06, 0.88, 0.32], qr: [-4, -22, 6], t: [-10, 28, 12], c: [2, -10, 4], L: [40, 56, 0.95, 60, 0, 0, 20], dL: 'garra', sL: 20, R: [150, -24, 0.86, 60, 30], dR: 'aberta', pE: [0.05, 0.68, 2, 12, 8], pD: [0.06, -0.42, 54, 46, -2] }],
        [2.46, { q: [0.02, 0.84, 0.12], qr: [3, -48, 0], t: [4, 6, 2], L: [16, 16, 0.74, 44, 40], dL: 'garra', ...COSTAS, pE: [0.03, 0.46, 0, 0, 12], pD: [0.07, -0.34, 72, 10, 8] }], [3, {}]),
      // Incisão em Cruz: corta de um lado, devolve do outro
      incisao: fases({ membro: 'Left', alvo: 'peito', forte: true, arco: { incl: 0.7, de: -1.4, ate: 1.4, raio: 1.95, alto: 1.4 }, antes: [[0.42, { membro: 'Left', alvo: 'peito', dano: 0.4, arco: { incl: -0.7, de: 1.5, ate: -1.2, raio: 1.9, alto: 1.4 } }]] },
        [0, { q: [0, 0.85, -0.04], qr: [2, -40, 0], t: [2, 12, 2], L: [44, 34, 0.64, 60, 20], dL: 'garra', ...COSTAS }],
        [0.24, { q: [-0.01, 0.86, -0.04], qr: [0, -34, 0], t: [-2, 22, 4], L: [54, 48, 0.78, 70, 10, 0, 30], dL: 'garra', sL: 12, R: [120, -30, 0.8, 60, 30], dR: 'aberta' }],
        [0.42, { q: [0.01, 0.8, 0.12], qr: [8, -60, 0], t: [12, -20, -4], L: [-8, 2, 0.97, 60, 70], dL: 'garra', R: [146, -10, 0.86, 60, 30], dR: 'aberta', pE: [0.03, 0.48, 0, 0, 14], pD: [0.07, -0.3, 70, 16, 8] }],
        [0.68, { q: [0, 0.74, 0.14], qr: [12, -80, 0], t: [18, -38, -6], c: [0, 14, 0], L: [-62, -30, 0.8, 50, 80, 0, 20], dL: 'garra', R: [150, 0, 0.86, 60, 30], dR: 'aberta', pE: [0.03, 0.48, 0, 0, 18], pD: [0.07, -0.3, 70, 20, 10] }],
        [1.02, { q: [0.04, 0.8, 0.28], qr: [6, -44, 2], t: [8, 8, 4], L: [-2, 8, 0.985, 60, 20, 0, 8], dL: 'garra', sL: 10, R: [146, -20, 0.88, 60, 30], dR: 'aberta', pE: [0.04, 0.6, 0, 0, 16], pD: [0.06, -0.38, 62, 32, 0] }],
        [2, { q: [0.05, 0.86, 0.28], qr: [0, -28, 4], t: [-2, 28, 8], c: [2, -10, 4], L: [56, 34, 0.94, 66, 10, 0, 16], dL: 'garra', sL: 14, R: [150, -26, 0.86, 60, 30], dR: 'aberta', pE: [0.04, 0.6, 2, 4, 10], pD: [0.06, -0.38, 58, 38, -2] }],
        [2.46, { q: [0.02, 0.84, 0.1], qr: [3, -50, 0], t: [5, 4, 0], L: [14, 6, 0.72, 40, 46], dL: 'garra', ...COSTAS, pE: [0.03, 0.44, 0, 0, 12], pD: [0.07, -0.32, 74, 8, 8] }], [3, {}]),
      // Cutelada: a garra desce de cima, como a tampa de um caixão
      cutelada: K.daFrente(K.martelo({ ...BA, E: { L: [140, -40, 0.68, 70, 40], dL: 'frouxa' }, fD: { dR: 'garra' } }, { op: { alvo: 'cabeca' } }), GUARDA),
      // Bisturi: três estocadas curtas no mesmo passo, a última com o corpo inteiro
      bisturi: fases({ membro: 'Left', alvo: 'peito', forte: true, reto: true, antes: [[0.3, { membro: 'Left', alvo: 'barriga', dano: 0.22 }], [0.58, { membro: 'Left', alvo: 'cabeca', dano: 0.22 }]] },
        [0, { q: [0, 0.84, 0], qr: [4, -54, 0], t: [6, 2, 0], L: [6, -4, 0.5, 40, 50], dL: 'faca', ...COSTAS }],
        [0.18, { q: [0, 0.82, 0.02], qr: [4, -52, 0], t: [6, 4, 0], L: [10, -10, 0.46, 50, 50], dL: 'faca', ...COSTAS }], [0.3, { q: [0.01, 0.78, 0.14], qr: [8, -62, 0], t: [10, -12, 0], L: [-4, -12, 0.97, 40, 84], dL: 'faca', ...COSTAS, pE: [0.03, 0.48, 0, 0, 14], pD: [0.07, -0.3, 76, 6, 8] }],
        [0.44, { q: [0.01, 0.81, 0.1], qr: [5, -54, 0], t: [6, 2, 0], L: [8, 10, 0.48, 60, 60], dL: 'faca', ...COSTAS }], [0.58, { q: [0.01, 0.82, 0.18], qr: [6, -62, 0], t: [6, -12, 0], L: [-4, 14, 0.97, 40, 86], dL: 'faca', sL: 10, ...COSTAS, pE: [0.03, 0.52, 0, 0, 14], pD: [0.07, -0.32, 76, 10, 6] }],
        [0.78, { q: [0, 0.78, 0.06], qr: [3, -56, 0], t: [2, 4, 2], L: [16, 8, 0.44, 60, 60], dL: 'faca', R: [150, -20, 0.7, 60, 30], dR: 'aberta', pE: [0.03, 0.46, 0, 6, 16], pD: [0.07, -0.34, 80, 0, 18] }],
        [1, { q: [0.01, 0.62, 0.42], qr: [12, -70, 0], t: [10, -16, 0], L: [-6, 4, 0.985, 40, 88], dL: 'faca', sL: 16, ...ABERTA, pE: [0.03, 0.88, 0, 0, 24], pD: [0.05, -0.44, 78, 12, -4] }], [2, { q: [0.01, 0.6, 0.44], qr: [13, -72, 0], t: [12, -18, 0], L: [-8, 3, 0.985, 40, 90], dL: 'faca', sL: 16, ...ABERTA, pE: [0.03, 0.88, 0, 0, 25], pD: [0.05, -0.44, 78, 14, -4] }],
        [2.46, { q: [0.01, 0.76, 0.18], qr: [6, -58, 0], t: [7, -4, 0], L: [0, 2, 0.72, 34, 60], dL: 'garra', ...COSTAS, pE: [0.03, 0.58, 0, 0, 14], pD: [0.06, -0.36, 78, 0, 6] }], [3, {}]),
      // Sangria: agacha e corta os tendões rente ao chão
      sangria: fases({ membro: 'Left', alvo: 'perna', forte: true, arco: { incl: 0.05, de: 1.8, ate: -1.2, raio: 1.95, alto: 0.4 } },
        [0, { q: [0, 0.74, -0.02], qr: [8, -44, 0], t: [16, 8, 0], L: [40, -20, 0.7, 60, 40], dL: 'garra', ...COSTAS }],
        [0.56, { q: [-0.02, 0.52, 0], qr: [16, -30, 0], t: [26, 18, 0], c: [-12, 0, 0], L: [84, -30, 0.92, 70, 50], dL: 'garra', R: [130, -10, 0.84, 60, 30], dR: 'aberta', pE: [0.06, 0.38, 0, 0, 24], pD: [0.1, -0.3, 62, 40, 24] }],
        [1.02, { q: [0.02, 0.46, 0.14], qr: [20, -56, 0], t: [30, -14, 0], c: [-16, 6, 0], L: [-10, -34, 0.985, 70, 70], dL: 'garra', R: [146, 0, 0.88, 60, 30], dR: 'aberta', pE: [0.06, 0.54, 0, 0, 28], pD: [0.08, -0.36, 60, 54, 18] }],
        [2, { q: [0.02, 0.46, 0.15], qr: [20, -74, 0], t: [30, -28, 0], c: [-14, 10, 0], L: [-62, -36, 0.95, 70, 80], dL: 'garra', R: [150, 4, 0.88, 60, 30], dR: 'aberta', pE: [0.06, 0.54, 0, 0, 28], pD: [0.08, -0.36, 60, 56, 18] }],
        [2.46, { q: [0.01, 0.7, 0.06], qr: [8, -56, 0], t: [14, -6, 0], L: [-10, -20, 0.74, 44, 60], dL: 'garra', ...COSTAS, pE: [0.04, 0.44, 0, 0, 18], pD: [0.07, -0.32, 70, 20, 14] }], [3, {}]),
      // Flecha: o ataque de quem corre com a ponta à frente; o pé de trás passa e ele chega antes do corpo
      flecha: fases({ membro: 'Left', alvo: 'peito', forte: true, corre: true, reto: true },
        [0, { q: [0, 0.84, 0.04], qr: [10, -54, 0], t: [12, 0, 0], L: [0, 6, 0.8, 40, 80], dL: 'faca', R: [150, -30, 0.8, 60, 30], dR: 'aberta' }],
        [0.6, { q: [0.01, 0.82, 0.14], qr: [18, -58, 0], t: [12, -6, 0], c: [-8, 4, 0], L: [-4, 6, 0.95, 40, 88], dL: 'faca', sL: 10, R: [154, -20, 0.88, 60, 30], dR: 'aberta', pE: [0.03, 0.4, 0, 20, 10], pD: [0.06, -0.4, 50, 50, 0] }],
        [1, { q: [0.01, 0.76, 0.4], qr: [22, -66, 0], t: [14, -14, 0], c: [-10, 6, 0], L: [-6, 4, 0.985, 40, 90], dL: 'faca', sL: 16, R: [150, -4, 0.94, 50, 20], dR: 'aberta', pE: [0.03, 0.72, 0, 0, 18], pD: { ar: [172, -44, 0.95], ponta: 46, j: 6 } }],
        [2, { q: [0.01, 0.74, 0.42], qr: [20, -66, 0], t: [16, -14, 0], c: [-10, 6, 0], L: [-8, 2, 0.98, 40, 90], dL: 'faca', sL: 16, R: [150, -6, 0.94, 50, 20], dR: 'aberta', pE: [0.03, 0.74, 0, 0, 20], pD: { ar: [172, -56, 0.95], ponta: 44, j: 6 } }],
        [2.46, { q: [0.01, 0.8, 0.16], qr: [6, -56, 0], t: [8, -2, 0], L: [0, 0, 0.74, 34, 60], dL: 'garra', ...COSTAS, pE: [0.03, 0.48, 0, 0, 14], pD: [0.07, -0.34, 74, 10, 8] }], [3, {}]),
      voadora: veste(VOADORA, {}, { ...COSTAS }, { L: [10, 10, 0.8, 40, 60], dL: 'garra', R: [120, 0, 0.8, 60, 30], dR: 'aberta' }, { L: [10, 6, 0.86, 40, 60], dL: 'garra', R: [130, 0, 0.88, 60, 30], dR: 'aberta' }, { L: [12, 4, 0.86, 40, 60], dL: 'garra', R: [132, -4, 0.88, 60, 30], dR: 'aberta' }),
      // Queda do Corvo: abre o sobretudo como asas e desce com a garra cravada
      corvo: E(veste(MERGULHO, { chao: 1.5 }, { L: [70, 10, 0.86, 60, 20], R: [70, 10, 0.86, 60, 20], dL: 'aberta', dR: 'garra' }, { L: [100, 20, 0.96, 70, 10], R: [44, 70, 0.9, 60, 0], dL: 'aberta', dR: 'garra' }, { L: [104, 24, 0.96, 70, 10], R: [20, 56, 0.92, 50, 20], dL: 'aberta', dR: 'garra' }, { L: [120, 0, 0.92, 60, 20], dL: 'aberta', dR: 'garra' }, { L: [124, 4, 0.92, 60, 20], dL: 'aberta', dR: 'garra' }, { dL: 'aberta', dR: 'garra' })),

      // Destilação Rubra: tira o frasco do cinto, olha a cor contra a luz e o esmaga na garra; a garra manda o bando, e daí em diante ele rege a operação com as duas mãos, até fechar o punho
      habilidade: fases({ membro: 'Left', forte: true, mira: false },
        [0, { q: [0, 0.88, -0.02], qr: [2, -30, 0], t: [4, 4, 0], c: [12, 10, 0], olho: 0.4, L: [6, 0, 0.7, 34, 58], dL: 'garra', R: [44, -66, 0.62, 60, 30], dR: 'frouxa' }],
        [0.4, { q: [0, 0.94, -0.02], qr: [-2, -16, 0], t: [-2, -4, 2], c: [-10, -10, 10], olho: 0.2, L: [16, -20, 0.6, 34, 58], dL: 'garra', R: [-2, 26, 0.56, 34, 10], ...FRASCO, sR: 8, pE: [0.04, 0.26, 4, 0, 6], pD: [0.08, -0.2, 50, 0, 8] }],
        [0.74, { q: [0, 0.96, -0.03], qr: [-3, -10, 0], t: [-6, -2, 0], c: [-12, 0, 4], olho: 0.8, L: [-10, 30, 0.62, 44, 40], dL: 'garra', sL: 10, R: [-20, 26, 0.54, 34, 10], ...FRASCO, sR: 8, pE: [0.04, 0.26, 4, 0, 6], pD: [0.08, -0.2, 50, 0, 8] }],
        [0.92, { q: [0, 0.95, -0.05], qr: [-3, -20, 0], t: [-6, -10, 0], c: [-8, 8, 0], olho: 1, L: [-4, 40, 0.68, 50, 30], mL: 1, sL: 16, R: [40, 10, 0.8, 50, 20], dR: 'aberta', sR: 6, pE: [0.04, 0.3, 4, 0, 8], pD: [0.08, -0.26, 56, 0, 10] }, 1],
        [1.04, { q: [0.01, 0.84, 0.18], qr: [8, -40, 0], t: [10, -12, 0], c: [-8, 8, 0], olho: 1, L: [0, 8, 0.99, 44, 60], dL: 'aberta', sL: 14, R: [140, -10, 0.88, 60, 20], dR: 'aberta', pE: [0.04, 0.5, 0, 0, 18], pD: [0.07, -0.32, 60, 20, 8] }, 1],
        [1.2, { q: [0, 0.93, 0.04], qr: [-2, -22, 0], t: [-6, -6, 0], c: [-8, 4, 8], olho: 1, L: [14, 34, 0.84, 56, 20], dL: 'garra', sL: 12, R: [44, 30, 0.84, 60, 20], dR: 'aberta', sR: 10, ...REGE }],
        ...[1.32, 1.4, 1.48, 1.56, 1.64, 1.72, 1.8, 1.88].map((t, i) => [t, i % 2 ? { q: [0.02, 0.93, 0.03], qr: [-2, -18, 0], t: [-7, 2, 3], c: [-8, 0, -8], olho: 1, L: [12, 50, 0.86, 56, 10], dL: 'garra', sL: 14, R: [34, 2, 0.72, 50, 30], dR: 'faca', sR: 4, ...REGE } : { q: [-0.02, 0.92, 0.04], qr: [0, -26, 0], t: [-4, -10, -3], c: [-6, 6, 10], olho: 1, L: [8, 6, 0.74, 50, 40], dL: 'garra', sL: 6, R: [44, 48, 0.86, 60, 10], dR: 'aberta', sR: 12, ...REGE }]),
        [2, { q: [0.01, 0.86, 0.02], qr: [6, -36, 0], t: [12, -8, 0], c: [2, 10, 12], olho: 1, L: [-12, -6, 0.52, 50, 70], mL: 1, sL: 4, R: [120, -20, 0.8, 60, 30], dR: 'aberta', pE: [0.05, 0.42, 0, 0, 14], pD: [0.08, -0.3, 60, 10, 8] }, 1],
        [2.3, { q: [0.01, 0.87, 0.02], qr: [5, -34, 0], t: [10, -6, 0], c: [4, 8, 16], olho: 0.7, L: [-10, -8, 0.52, 50, 70], mL: 1, sL: 4, R: [130, -36, 0.72, 60, 34], dR: 'frouxa', pE: [0.05, 0.42, 0, 0, 14], pD: [0.08, -0.3, 60, 10, 8] }],
        [2.6, { q: [0, 0.9, 0], qr: [2, -30, 0], t: [2, 0, 0], c: [-4, 4, 12], olho: 0.7, L: [16, -30, 0.7, 40, 50], dL: 'aberta', ...COSTAS }], [3, {}]),

      // Mantra de Quarentena: fecha o sobretudo com as duas mãos e cruza os antebraços diante do bico
      defesa: cena(Infinity, { anda: true, rapido: 42 }, [0, { q: [0, 0.84, -0.06], qr: [4, -26, 0], t: [12, 4, 0], c: [12, 0, 0], L: [-36, 8, 0.5, 24, 50], R: [-40, 0, 0.44, 26, 60], dL: 'garra', dR: 'faca', sL: 16, sR: 14, pE: [0.06, 0.24, 6, 0, 12], pD: [0.09, -0.24, 50, 6, 12] }]),
      // Névoa de Bico: gira meio corpo e some dentro da própria capa; reaparece já em guarda
      esquiva: cena(0.36, { solto: true, rapido: 46 }, [0, { q: [0, 0.74, 0.08], qr: [18, -74, 0], t: [16, -14, 0], c: [4, 20, 0], L: [-40, 4, 0.6, 50, 60], dL: 'garra', R: [120, -20, 0.92, 60, 20], dR: 'aberta', sL: 14, pE: { ar: [6, -58, 0.9], ponta: 20, j: 6 }, pD: { ar: [172, -50, 0.94], ponta: 40, j: 6 } }], [0.2, { q: [0, 0.78, 0.04], qr: [10, -60, 0], t: [10, -4, 0], c: [4, 6, 0], L: [-16, 0, 0.7, 40, 60], dL: 'garra', ...COSTAS, pE: [0.03, 0.44, 0, 0, 14], pD: [0.07, -0.34, 70, 20, 10] }], [0.36, {}]),
      esquivaTras: cena(0.36, { solto: true, rapido: 46 }, [0, { q: [0, 0.8, -0.14], qr: [-6, -58, 0], t: [2, 6, 0], c: [4, 0, 0], L: [-30, 6, 0.62, 50, 60], dL: 'garra', R: [130, -26, 0.9, 60, 20], dR: 'aberta', sL: 12, pE: { ar: [4, -54, 0.92], ponta: 10, j: 4 }, pD: { ar: [170, -62, 0.86], ponta: 30, j: 6 } }], [0.2, { q: [0, 0.8, -0.08], qr: [4, -56, 0], t: [6, 2, 0], L: [-4, 0, 0.7, 40, 60], dL: 'garra', ...COSTAS, pE: [0.03, 0.4, 0, 0, 10], pD: [0.07, -0.32, 76, 6, 16] }], [0.36, {}]),

      // Inoculação: a garra fecha no pulso, torce o braço dele para trás das costas e o imobiliza; a outra mão tira a seringa do cinto, crava no pescoço e empurra o êmbolo até o fim; a sola do sapato o manda embora
      agarrar: fases({ membro: 'Left', alvo: 'peito', forte: true, reto: true },
        [0, { q: [0, 0.84, -0.04], qr: [3, -50, 0], t: [5, 4, 0], L: [14, 4, 0.52, 40, 50], dL: 'ameaca', ...COSTAS }], [0.58, { q: [0, 0.83, 0], qr: [2, -48, 0], t: [2, 8, 0], L: [18, 2, 0.6, 50, 50], dL: 'ameaca', sL: 6, ...COSTAS, pE: [0.03, 0.42, 0, 0, 12, 0.03], pD: [0.07, -0.28, 72, 14, 8] }],
        [1, { q: [0.01, 0.76, 0.26], qr: [8, -58, 0], t: [12, -12, 0], L: [4, -14, 0.96, 40, 70], dL: 'ameaca', sL: 12, R: [140, -40, 0.72, 70, 40], pE: [0.03, 0.62, 0, 0, 16], pD: [0.06, -0.36, 70, 24, 2] }], [2, { q: [0.01, 0.78, 0.22], qr: [8, -50, 0], t: [10, -10, 0], L: [4, -14, 0.88, 40, 70], mL: 0.9, sL: 12, R: [140, -40, 0.72, 70, 40], pE: [0.03, 0.56, 0, 0, 14], pD: [0.06, -0.34, 66, 20, 4] }], [3, {}]),
      arremessar: cena(2.08, { solta: 1.62 },
        [0, { q: [0.01, 0.82, 0.14], qr: [4, -40, 0], t: [6, -4, 0], c: [2, 0, 0], L: [6, -10, 0.8, 40, 70], mL: 0.95, sL: 10, R: [140, -40, 0.7, 70, 40], pE: [0.04, 0.46, 0, 0, 12], pD: [0.07, -0.28, 66, 6, 8] }],
        [0.2, { q: [0.05, 0.85, 0.08], qr: [6, 16, 0], t: [8, 26, 2], c: [2, -16, 0], L: [42, -14, 0.74, 50, 70], mL: 1, sL: 8, R: [60, -40, 0.66, 60, 30], dR: 'aberta', pE: [0.05, 0.4, 2, 0, 12], pD: [0.08, -0.22, 40, 10, 8] }],
        [0.44, { q: [-0.01, 0.88, 0.06], qr: [2, -20, 0], t: [4, -8, 2], c: [4, 0, 10], L: [-10, -18, 0.6, 50, 70], mL: 1, sL: 10, R: [44, -62, 0.62, 60, 30], dR: 'frouxa', pE: [0.05, 0.36, 2, 0, 9], pD: [0.08, -0.22, 48, 4, 8] }],
        [0.66, { q: [-0.01, 0.92, 0.02], qr: [-3, -26, 0], t: [-4, -14, 3], c: [2, 10, 16], L: [-10, -18, 0.6, 50, 70], mL: 1, sL: 10, R: [40, 34, 0.7, 80, 40], ...FRASCO, sR: 14, pE: [0.05, 0.34, 2, 0, 7], pD: [0.08, -0.22, 50, 6, 8] }],
        [0.8, { q: [-0.01, 0.925, 0.01], qr: [-3, -28, 0], t: [-5, -16, 3], c: [-2, 12, 20], L: [-10, -18, 0.6, 50, 70], mL: 1, sL: 10, R: [44, 38, 0.72, 80, 40], ...FRASCO, sR: 16, pE: [0.05, 0.34, 2, 0, 7], pD: [0.08, -0.22, 50, 6, 8] }],
        [0.9, { q: [0.02, 0.87, 0.1], qr: [6, 0, 0], t: [10, 12, -2], c: [4, -6, 8], L: [-10, -20, 0.62, 50, 70], mL: 1, R: [-6, 12, 0.72, 56, 60], ...FRASCO, sR: 12, pE: [0.05, 0.4, 2, 0, 12], pD: [0.07, -0.24, 40, 20, 6] }, 1],
        [1.22, { q: [0.02, 0.88, 0.09], qr: [5, 0, 0], t: [8, 12, -2], c: [2, -6, 20], L: [-10, -18, 0.6, 50, 70], mL: 1, R: [-6, 13, 0.7, 56, 60], ...FRASCO, sR: 12, pE: [0.05, 0.4, 2, 0, 12], pD: [0.07, -0.24, 40, 20, 6] }],
        [1.42, { q: [-0.04, 0.93, -0.07], qr: [-8, -6, 3], t: [2, -6, -2], c: [4, 0, 8], L: [10, -10, 0.7, 50, 70], mL: 0.5, R: [70, 10, 0.8, 60, 30], ...FRASCO, sR: 8, pE: [0.03, 0.02, 30, 6, 6], pD: { ar: [4, 20, 0.44], ponta: -12, j: 8, dedos: 30 } }],
        [1.62, { q: [-0.05, 0.91, 0.12], qr: [-24, 14, 4], t: [8, 0, -3], c: [8, -6, 0], L: [48, -30, 0.86, 40, 20], dL: 'solta', R: [100, -20, 0.86, 50, 20], dR: 'aberta', pE: [0.02, -0.04, 44, 34, 2], pD: { ar: [-3, 6, 0.985], ponta: 0, j: 2, dedos: 34 } }, 1],
        [1.74, { q: [-0.05, 0.91, 0.12], qr: [-23, 12, 4], t: [8, 0, -3], c: [8, -4, 4], L: [50, -34, 0.86, 40, 20], dL: 'solta', R: [100, -26, 0.86, 50, 20], dR: 'aberta', pE: [0.02, -0.04, 44, 34, 2], pD: { ar: [-3, 3, 0.95], ponta: 4, j: 3, dedos: 30 } }], [2.08, {}]),
    }),
    tombo: tombo({ dur: 1.24, rapido: 24, peso: 0.6, punho: 0.4 },
      [0, { q: [0, 0.84, -0.1], qr: [-22, 10, 0], t: [-16, -6, 0], c: [-18, 0, 0], olho: 0, L: [70, 10, 0.9, 50, 20], R: [60, 20, 0.88, 50, 20], dL: 'aberta', dR: 'ameaca', pE: { ar: [6, -56, 0.9], ponta: 14, j: 6 }, pD: { ar: [6, -66, 0.86], ponta: 14, j: 6 } }],
      [0.12, { q: [0, 0.46, -0.24], qr: [-58, 4, 0], t: [-6, 0, 0], c: [2, 0, 0], olho: 0, L: [80, -4, 0.92, 40, 30], R: [76, 0, 0.92, 40, 30], fL: 1, fR: 1, pE: { ar: [8, 4, 0.9], ponta: 16, j: 8 }, pD: { ar: [8, -14, 0.84], ponta: 16, j: 8 } }],
      [0.22, { q: [0, 0.02, -0.22], qr: [-85, 0, 0], t: [5, 0, 0], c: [17, 0, 0], olho: 0, L: [86, -16, 0.94, 24, 60], R: [84, -20, 0.94, 24, 60], fL: 1, fR: 1, pE: { ar: [8, 32, 0.86], ponta: 18, j: 10 }, pD: { ar: [8, 22, 0.8], ponta: 18, j: 10 } }, 1]),

    // A Consulta: ergue um frasco vazio, estala os dedos da garra e o laboratório inteiro se monta em volta; serve a dose e a oferece
    gesto_propria: cena(4.4, { aura: true },
      [0, { q: [0, 0.96, 0], qr: [-1, -6, 0], t: [1, 2, 0], c: [4, 0, 8], olho: 0.6, L: [158, -56, 0.6, 74, 40], dL: 'frouxa', R: [20, -60, 0.86, 40, 20], dR: 'garra', pE: [0.08, 0.04, 16, 0, 5], pD: [0.09, -0.05, 26, 0, 5] }],
      [0.4, { q: [0, 0.97, 0], qr: [-3, -10, 0], t: [-4, 4, 0], c: [2, 0, -10], olho: 0.7, L: [150, -56, 0.62, 74, 40], dL: 'frouxa', R: [6, 34, 0.74, 40, 10], dR: 'garra', sR: 10, pE: [0.08, 0.05, 16, 0, 4], pD: [0.09, -0.06, 26, 0, 5] }],
      [0.6, { q: [0, 0.96, 0], qr: [-2, -8, 0], t: [-2, 4, 0], c: [4, 0, -14], olho: 0.7, L: [150, -56, 0.62, 74, 40], dL: 'frouxa', R: [6, 36, 0.76, 40, 40], mR: 1, sR: 10, pE: [0.08, 0.05, 16, 0, 4], pD: [0.09, -0.06, 26, 0, 5] }, 1],
      [1.3, { q: [0, 0.98, -0.01], qr: [-4, 0, 0], t: [-9, 0, 0], c: [-8, 0, 0], olho: 0.2, L: [62, -14, 0.92, 60, -40], dL: 'aberta', R: [62, -14, 0.92, 60, -40], dR: 'ameaca', sL: 8, sR: 8, pE: [0.1, 0.06, 18, 0, 5], pD: [0.11, -0.06, 26, 0, 5] }],
      [2.1, { q: [0, 0.98, -0.01], qr: [-4, 0, 0], t: [-10, 0, 2], c: [-10, 0, 12], olho: 0.2, L: [68, -6, 0.93, 60, -50], dL: 'aberta', R: [68, -6, 0.93, 60, -50], dR: 'ameaca', sL: 10, sR: 10, pE: [0.1, 0.06, 18, 0, 5], pD: [0.11, -0.06, 26, 0, 5] }],
      [2.7, { q: [0, 0.94, 0.02], qr: [2, 6, 0], t: [6, 6, 0], c: [2, -4, -14], olho: 1, L: [-4, 20, 0.8, 44, -50], dL: 'coca', sL: 10, R: [22, -40, 0.7, 50, 40], dR: 'garra', pE: [0.09, 0.14, 10, 0, 6], pD: [0.1, -0.1, 30, 4, 6] }],
      [3.4, { q: [0, 0.93, 0.03], qr: [3, 8, 0], t: [8, 8, 0], c: [4, -4, -18], olho: 1, L: [-6, 4, 0.93, 44, -60], dL: 'coca', sL: 10, R: [24, -42, 0.7, 50, 40], dR: 'garra', pE: [0.09, 0.16, 10, 0, 7], pD: [0.1, -0.1, 30, 6, 6] }],
      [4.4, {}]),
    // vence e faz a reverência, a cartola na garra; depois, a cabeça tomba e ele anota mentalmente o resultado
    vitoria: cena(Infinity, { laco: [2.6, 4.8], mostra: 3.2 },
      [0, { q: [0, 0.95, 0], qr: [0, -6, 0], t: [2, 2, 0], L: [158, -56, 0.6, 74, 40], dL: 'frouxa', R: [20, -60, 0.86, 40, 20], dR: 'garra', pE: [0.07, 0.03, 16, 0, 5], pD: [0.08, -0.04, 26, 0, 5] }],
      [0.6, { q: [0, 0.94, 0], qr: [2, 0, 0], t: [2, 0, 0], c: [6, 0, 0], olho: 0.5, L: [150, -52, 0.64, 74, 40], dL: 'frouxa', R: [70, -6, 0.94, 60, -30], dR: 'aberta', sR: 6, pE: [0.05, 0.16, 10, 0, 4], pD: [0.07, -0.12, 36, 4, 8] }],
      [1.3, { q: [0, 0.86, -0.05], qr: [18, 0, 0], t: [34, 0, 0], c: [12, 0, 0], olho: 0, L: [150, -52, 0.64, 74, 40], dL: 'frouxa', R: [-26, -26, 0.62, 60, 60], dR: 'garra', pE: [0.04, 0.24, 6, 0, 0], pD: [0.07, -0.14, 40, 0, 20] }],
      [1.8, { q: [0, 0.86, -0.05], qr: [18, 0, 0], t: [35, 0, 0], c: [2, 0, 0], olho: 0.2, L: [150, -52, 0.64, 74, 40], dL: 'frouxa', R: [-28, -26, 0.62, 60, 60], dR: 'garra', pE: [0.04, 0.24, 6, 0, 0], pD: [0.07, -0.14, 40, 0, 20] }],
      [2.6, { q: [0, 0.97, 0], qr: [-2, -10, 0], t: [-2, 4, 0], c: [2, 0, 16], olho: 1, L: [158, -56, 0.6, 74, 40], dL: 'frouxa', R: [0, -8, 0.5, 40, 0, 0, 20], dR: 'garra', sR: 6, pE: [0.07, 0.05, 16, 0, 4], pD: [0.08, -0.05, 28, 0, 5] }],
      [3.7, { q: [0, 0.975, 0], qr: [-2, -10, 0], t: [-4, 4, 0], c: [2, 0, -14], olho: 1, L: [158, -56, 0.6, 74, 40], dL: 'frouxa', R: [2, -4, 0.52, 40, 0, 0, 36], dR: 'garra', sR: 8, pE: [0.07, 0.05, 16, 0, 4], pD: [0.08, -0.05, 28, 0, 5] }],
      [4.8, { q: [0, 0.97, 0], qr: [-2, -10, 0], t: [-2, 4, 0], c: [2, 0, 16], olho: 1, L: [158, -56, 0.6, 74, 40], dL: 'frouxa', R: [0, -8, 0.5, 40, 0, 0, 20], dR: 'garra', sR: 6, pE: [0.07, 0.05, 16, 0, 4], pD: [0.08, -0.05, 28, 0, 5] }]),
  },
};
