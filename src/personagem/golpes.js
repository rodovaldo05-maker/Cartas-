// Golpes de cada natureza, em quadros a 60 por segundo: preparação / impacto / retorno.
// As poses são escritas em fases (0 a 1 = preparação, 1 a 2 = impacto, 2 a 3 = retorno) e viram tempo aqui.

/** Uma animação em fases. `op`: membro que bate, lado, arco do efeito e `giro` (volta completa do corpo, em graus). */
const fases = (op, ...quadros) => ({ ...op, fases: true, quadros });
/** Coloca a animação `a` nos quadros [S, A, R] do golpe. Aceita as escritas em fases e as antigas, em segundos. */
export function cronometra(a, [S, A, R]) {
  const s = S / 60, i = A / 60, r = R / 60, [t0, t1] = a.acerto || [1, 2], fim = a.dur, k = a.fases ? (x) => x : (t) => (t <= t0 ? t / t0 : t <= t1 ? 1 + (t - t0) / (t1 - t0) : 2 + (t - t1) / (fim - t1));
  const t = (x) => (x <= 1 ? x * s : x <= 2 ? s + (x - 1) * i : s + i + (x - 2) * r);
  return { ...a, quadros: a.quadros.map(([x, p]) => [t(k(x)), p]), acerto: [s, s + i], dur: s + i + r, encadeia: s + i + r * 0.36, livre: s + i + r * 0.74, cronometrado: true };
}

/** Animações que todos sabem fazer, além das básicas de boneco.js. */
export function biblioteca(monta, { G_D, G_E, BASE }) {
  const guarda = monta({ tronco: [9, -12, 0], R: G_D, L: G_E, ...BASE }), PE = { membro: 'Pe', lado: 'Right' };
  return {
    // ---- pernas
    baixo: fases({ ...PE, arco: { incl: 0.1, de: -0.9, ate: 0.5, raio: 1.5, alto: 0.55 } }, // chute curto na base
      [0, monta({ tronco: [8, -10, 0], R: G_D, L: G_E, pE: [18, 34, 8], pD: [28, 82, 8] })],
      [1, monta({ tronco: [-8, 14, 4], cabeca: [6, -10, 0], R: G_D, L: G_E, quadril: [-4, 14, 0], pE: [12, 30, 8], pD: [46, 2, 8] })],
      [2, monta({ tronco: [-8, 18, 4], cabeca: [6, -12, 0], R: G_D, L: G_E, quadril: [-4, 18, 0], pE: [12, 30, 8], pD: [44, 6, 8] })], [3, guarda]),
    rasteira: fases({ ...PE, arco: { incl: 0.04, de: -2.1, ate: 1.2, raio: 1.75, alto: 0.3 } }, // agachado, varre rente ao chão
      [0, monta({ tronco: [28, -24, 0], R: G_D, L: G_E, pE: [60, 98, 12], pD: [36, 86, 16] })],
      [0.7, monta({ tronco: [38, -40, 0], cabeca: [-20, 30, 0], R: [20, -60, -30, 40], L: [70, -50, -40, 30], quadril: [6, -26, 0], pE: [86, 130, 14], pD: [44, 84, 34] })],
      [1.1, monta({ tronco: [34, -8, 8], cabeca: [-20, 4, 0], R: [-16, -40, -20, 30], L: [78, -52, -40, 20], quadril: [4, 26, -8], pE: [98, 134, 16], pD: [62, 6, 54] })],
      [2, monta({ tronco: [30, 22, 8], cabeca: [-16, -24, 0], R: [-24, -40, -20, 30], L: [70, -56, -40, 24], quadril: [4, 82, -8], pE: [98, 134, 16], pD: [56, 6, 50] })], [3, guarda]),
    calcanhar: fases({ ...PE, forte: true, arco: { incl: 1.5, de: -1.7, ate: 1.3, raio: 1.75, alto: 1.2 } }, // o calcanhar sobe em meia-lua
      [0, monta({ tronco: [26, -16, 0], R: G_D, L: G_E, pE: [48, 78, 10], pD: [-26, 50, 10] })],
      [0.6, monta({ tronco: [22, -20, 0], cabeca: [-10, 18, 0], R: G_D, L: G_E, pE: [40, 66, 10], pD: [-34, 40, 10] })],
      [1.1, monta({ tronco: [-16, 10, 0], cabeca: [14, -8, 0], R: [10, -50, -40, 50], L: [30, -46, -40, 60], quadril: [-10, 10, 0], pE: [4, 12, 8], pD: [112, 10, 6] })],
      [2, monta({ tronco: [-30, 14, 0], cabeca: [24, -10, 0], R: [-20, -46, -30, 40], L: [16, -50, -40, 50], quadril: [-16, 12, 0], pE: [-2, 8, 8], pD: [146, 14, 6] })], [3, guarda]),
    giro360: fases({ ...PE, forte: true, giro: 360, arco: { incl: 0.16, de: -2.4, ate: 1.4, raio: 1.8, alto: 1.35 } }, // uma volta inteira, na altura das costelas
      [0, monta({ tronco: [10, 30, 0], cabeca: [-4, -20, 0], R: [50, -44, -60, 90], L: [50, -44, -60, 90], pE: [22, 40, 8], pD: [10, 46, 10] })],
      [0.6, monta({ tronco: [4, 10, 4], R: [40, -50, -50, 80], L: [40, -50, -50, 80], quadril: [-4, 20, -6], pE: [6, 18, 6], pD: [70, 96, 20] })],
      [1.1, monta({ tronco: [-10, -20, 14], cabeca: [6, -24, 0], R: [-20, -40, -20, 30], L: [60, -30, -60, 80], quadril: [-8, 70, -14], pE: [0, 10, 2], pD: [82, 4, 48] })],
      [2, monta({ tronco: [-8, -20, 12], cabeca: [6, -40, 0], R: [-24, -44, -20, 30], L: [56, -30, -60, 80], quadril: [-8, 92, -12], pE: [0, 12, 2], pD: [72, 12, 42] })], [3, guarda]),
    joelhada: fases({ ...PE, membro: 'Joelho' },
      [0, monta({ tronco: [18, -10, 0], R: [80, 6, -80, 40], L: [84, 4, -80, 40], pE: [30, 48, 12], pD: [-26, 50, 12] })],
      [1, monta({ tronco: [6, 14, 0], cabeca: [-4, -8, 0], R: [62, -46, -70, 70], L: [66, -44, -70, 70], quadril: [-8, 10, 0], pE: [2, 12, 10], pD: [108, 128, 6] })],
      [2, monta({ tronco: [4, 16, 0], cabeca: [-4, -8, 0], R: [60, -50, -70, 72], L: [64, -48, -70, 72], quadril: [-8, 12, 0], pE: [2, 12, 10], pD: [112, 130, 6] })], [3, guarda]),
    lateral: fases({ ...PE, forte: true, arco: { incl: 0.3, de: -0.8, ate: 0.3, raio: 1.8, alto: 1.4 } }, // o quadril trava e a sola sai reta
      [0, monta({ tronco: [8, 6, 0], R: G_D, L: G_E, quadril: [0, 24, 0], pE: [20, 38, 8], pD: [60, 104, 22] })],
      [0.7, monta({ tronco: [-6, -20, 10], cabeca: [4, -10, 0], R: [50, -40, -60, 100], L: G_E, quadril: [-4, 62, -12], pE: [6, 22, 6], pD: [88, 118, 42] })],
      [1.05, monta({ tronco: [-16, -44, 22], cabeca: [8, -22, 0], R: [-10, -50, -40, 60], L: [70, -20, -70, 90], quadril: [-14, 86, -24], pE: [0, 12, 2], pD: [78, 2, 60] })],
      [2, monta({ tronco: [-16, -44, 22], cabeca: [8, -22, 0], R: [-10, -50, -40, 60], L: [70, -20, -70, 90], quadril: [-14, 86, -24], pE: [0, 12, 2], pD: [76, 6, 58] })], [3, guarda]),
    pisao: fases({ ...PE, forte: true, chao: 1.7 }, // joelho alto e o pé desce reto
      [0, monta({ tronco: [6, -10, 0], R: G_D, L: G_E, pE: [18, 34, 12], pD: [50, 90, 8] })],
      [0.65, monta({ tronco: [-10, -8, 0], cabeca: [2, 6, 0], R: [40, 24, -60, 70], L: [40, 24, -60, 70], quadril: [-6, 0, 0], pE: [2, 14, 12], pD: [122, 128, 8] })],
      [1, monta({ tronco: [34, 6, 0], cabeca: [-22, -4, 0], R: [30, -50, -50, 50], L: [30, -50, -50, 50], quadril: [4, 0, 0], pE: [8, 60, 14], pD: [70, 78, 12] })],
      [2, monta({ tronco: [38, 6, 0], cabeca: [-24, -4, 0], R: [30, -54, -50, 50], L: [30, -54, -50, 50], quadril: [4, 0, 0], pE: [6, 66, 14], pD: [74, 84, 12] })], [3, guarda]),
    // ---- braços
    gancho: fases({ membro: 'Left', arco: { incl: 1.35, de: -1.6, ate: 1.1, raio: 1.6, alto: 1.4 } }, // joelhos bem dobrados e a esquerda sobe
      [0, monta({ tronco: [28, 34, 10], cabeca: [-14, -28, 0], R: G_D, L: [20, -66, -40, 78], pE: [40, 80, 14], pD: [36, 82, 16] })],
      [0.6, monta({ tronco: [30, 38, 10], cabeca: [-16, -30, 0], R: G_D, L: [26, -68, -44, 82], pE: [48, 92, 14], pD: [42, 92, 16] })],
      [1.15, monta({ tronco: [-6, -30, -8], cabeca: [4, 24, 0], R: [44, -50, -60, 110], L: [92, 14, -90, 84], pE: [14, 26, 12], pD: [-6, 24, 14] })],
      [2, monta({ tronco: [-14, -44, -10], cabeca: [10, 36, 0], R: [40, -52, -60, 112], L: [98, 46, -90, 74], pE: [8, 14, 12], pD: [-14, 10, 14] })], [3, guarda]),
    marreta: fases({ membro: 'Ambos', forte: true, chao: 1.5, arco: { incl: 1.5, de: 2.2, ate: -0.8, raio: 1.9, alto: 1.4 } }, // as duas mãos acima da cabeça, martelo no chão
      [0, monta({ tronco: [6, 0, 0], R: [50, 10, -70, 90], L: [50, 10, -70, 90], pE: [24, 40, 14], pD: [-6, 38, 16] })],
      [0.6, monta({ tronco: [-20, 0, 0], cabeca: [4, 0, 0], R: [86, 82, -84, 58], L: [86, 82, -84, 58], pE: [16, 26, 14], pD: [2, 34, 16] })],
      [1, monta({ tronco: [52, 0, 0], cabeca: [-30, 0, 0], R: [96, -26, -84, 6], L: [96, -26, -84, 6], quadril: [8, 0, 0], pE: [84, 104, 18], pD: [2, 78, 18] })],
      [2, monta({ tronco: [62, 0, 0], cabeca: [-36, 0, 0], R: [96, -46, -84, 4], L: [96, -46, -84, 4], quadril: [10, 0, 0], pE: [94, 116, 18], pD: [0, 92, 18] })], [3, guarda]),
    direto: fases({ membro: 'Right', forte: true }, // recua o ombro até o fim e dispara reto
      [0, monta({ tronco: [6, -36, 0], cabeca: [-4, 30, 0], R: [10, -20, -70, 116], L: [84, -4, -80, 40], ...BASE })],
      [0.72, monta({ tronco: [0, -62, 0], cabeca: [0, 52, 0], R: [-32, -4, -70, 118], L: [92, 4, -80, 22], pE: [22, 44, 14], pD: [6, 46, 16] })],
      [1, monta({ tronco: [20, 44, 0], cabeca: [-12, -34, 0], R: [98, 8, -84, 2], L: [36, -44, -70, 112], pE: [54, 58, 12], pD: [-42, 14, 14] })],
      [2, monta({ tronco: [22, 50, 0], cabeca: [-14, -38, 0], R: [102, 6, -84, 4], L: [34, -46, -70, 114], pE: [56, 60, 12], pD: [-44, 14, 14] })], [3, guarda]),
  };
}

/** Animações próprias dos kits, por natureza. */
export const PROPRIAS = {
  bruto: (monta, { G_D, G_E, BASE }) => {
    const guarda = monta({ tronco: [12, -8, 0], R: G_D, L: G_E, ...BASE });
    return {
      cruzado: fases({ membro: 'Right', arco: { incl: 0.12, de: -1.6, ate: 1, raio: 1.75, alto: 1.7 } }, // o quadril lança o ombro direito
        [0, monta({ tronco: [6, -36, -4], cabeca: [-2, 28, 0], R: [-6, -14, -70, 88], L: G_E, pE: [18, 32, 15], pD: [-6, 40, 17] })],
        [0.7, monta({ tronco: [4, -50, -6], cabeca: [0, 40, 0], R: [-26, -4, -70, 80], L: [62, -34, -64, 90], pE: [14, 30, 15], pD: [2, 46, 17] })],
        [1.1, monta({ tronco: [18, 30, -4], cabeca: [-10, -22, 0], R: [88, 8, -84, 14], L: [46, -46, -64, 96], pE: [44, 52, 14], pD: [-34, 26, 16] })],
        [2, monta({ tronco: [22, 52, -6], cabeca: [-12, -38, 0], R: [118, 0, -84, 20], L: [42, -48, -64, 98], pE: [46, 54, 14], pD: [-36, 26, 16] })],
        [2.4, monta({ tronco: [22, 46, -6], cabeca: [-12, -34, 0], R: [108, -20, -80, 40], L: [44, -48, -64, 98], pE: [44, 52, 14], pD: [-32, 28, 16] })], [3, guarda]),
      habilidade2: fases({ membro: 'Ambos', forte: true }, // crava os dedos, arranca a laje e a empurra
        [0, monta({ tronco: [56, 0, 0], cabeca: [-30, 0, 0], R: [80, -60, -60, 30], L: [80, -60, -60, 30], pE: [84, 112, 18], pD: [40, 104, 20] })],
        [0.55, monta({ tronco: [10, 0, 0], cabeca: [-6, 0, 0], R: [70, -20, -80, 80], L: [70, -20, -80, 80], pE: [34, 56, 16], pD: [4, 50, 18] })],
        [1, monta({ tronco: [26, 0, 0], cabeca: [-18, 0, 0], R: [92, 12, -86, 8], L: [92, 12, -86, 8], quadril: [4, 0, 0], pE: [62, 66, 15], pD: [-42, 18, 16] })],
        [2, monta({ tronco: [28, 0, 0], cabeca: [-18, 0, 0], R: [92, 8, -86, 6], L: [92, 8, -86, 6], quadril: [4, 0, 0], pE: [62, 68, 15], pD: [-44, 18, 16] })], [3, guarda]),
      esquiva: { dur: 0.5, quadros: [ // passo arrastado, antebraços fechados
        [0, monta({ tronco: [26, 0, 0], cabeca: [-6, 0, 0], R: [72, -30, -86, 108], L: [76, -26, -86, 108], pE: [46, 74, 20], pD: [-20, 66, 22] })], [0.4, monta({ tronco: [20, 0, 0], R: G_D, L: G_E, pE: [34, 58, 16], pD: [-16, 48, 18] })]] },
    };
  },
  septico: (monta, { G_D, G_E, BASE }) => {
    const guarda = monta({ tronco: [15, -10, 0], R: G_D, L: G_E, ...BASE });
    return {
      rasgo: fases({ membro: 'Right', arco: { incl: -0.6, de: -1.5, ate: 1.1, raio: 1.85, alto: 1.55 } }, // rasgo na diagonal
        [0, monta({ tronco: [6, -42, 6], cabeca: [-2, 36, 0], R: [8, 40, -60, 50], L: G_E, pE: [18, 32, 13], pD: [-12, 34, 15] })],
        [1.1, monta({ tronco: [22, 18, -4], cabeca: [-12, -12, 0], R: [80, 10, -80, 8], L: [50, -46, -72, 112], pE: [42, 50, 12], pD: [-34, 24, 14] })],
        [2, monta({ tronco: [32, 50, -8], cabeca: [-20, -40, 0], R: [122, -36, -70, 16], L: [40, -50, -72, 112], pE: [46, 56, 12], pD: [-38, 24, 14] })], [3, guarda]),
      garraE: fases({ membro: 'Left', arco: { incl: 0.4, de: 1.2, ate: -0.9, raio: 1.45, alto: 1.55 } }, // tapa curto da esquerda
        [0, monta({ tronco: [18, 38, 4], cabeca: [-10, -30, 0], R: G_D, L: [10, 0, -70, 80], pE: [30, 44, 12], pD: [-20, 34, 14] })],
        [1.1, monta({ tronco: [20, -8, 0], cabeca: [-12, 6, 0], R: [20, -58, -46, 50], L: [86, 4, -80, 24], pE: [38, 46, 12], pD: [-26, 26, 14] })],
        [2, monta({ tronco: [22, -34, -4], cabeca: [-14, 28, 0], R: [16, -60, -46, 50], L: [120, -12, -80, 34], pE: [40, 48, 12], pD: [-28, 24, 14] })], [3, guarda]),
      foice: fases({ membro: 'Right', giro: 180, arco: { incl: 0.14, de: -2.6, ate: 1.3, raio: 2, alto: 1.5 } }, // meia-volta com a garra de foice
        [0, monta({ tronco: [20, 40, 0], cabeca: [-10, -26, 0], R: [40, -40, -60, 60], L: [70, -20, -70, 90], pE: [30, 50, 12], pD: [-10, 44, 14] })],
        [1.1, monta({ tronco: [16, -10, -6], cabeca: [-8, 6, 0], R: [30, 6, -80, 10], L: [30, -50, -60, 90], pE: [34, 46, 14], pD: [-24, 36, 16] })],
        [2, monta({ tronco: [22, 50, -8], cabeca: [-12, -38, 0], R: [112, 0, -84, 14], L: [24, -52, -60, 90], pE: [44, 54, 14], pD: [-36, 28, 16] })], [3, guarda]),
      estocada: fases({ membro: 'Right', forte: true }, // a garra fecha em ponta e perfura
        [0, monta({ tronco: [14, -34, 0], cabeca: [-6, 30, 0], R: [0, -30, -60, 96], L: [80, -8, -80, 40], pE: [26, 44, 13], pD: [0, 46, 15] })],
        [0.7, monta({ tronco: [8, -56, 4], cabeca: [-2, 50, 0], R: [-28, -14, -60, 104], L: [92, 2, -80, 20], pE: [24, 48, 13], pD: [10, 54, 15] })],
        [1, monta({ tronco: [32, 40, -6], cabeca: [-22, -32, 0], R: [98, 6, -84, 0], L: [16, -48, -60, 80], pE: [64, 68, 11], pD: [-48, 12, 13] })],
        [2, monta({ tronco: [34, 46, -6], cabeca: [-24, -36, 0], R: [102, 4, -84, 2], L: [14, -50, -60, 84], pE: [66, 70, 11], pD: [-50, 12, 13] })], [3, guarda]),
      ferrao: fases({ membro: 'Pe', lado: 'Right', forte: true, giro: 180, arco: { incl: 0.5, de: -2.2, ate: 1, raio: 1.85, alto: 1.1 } }, // mão esquerda no chão, o pé gira por cima
        [0, monta({ tronco: [40, 20, 0], cabeca: [-20, -10, 0], R: G_D, L: [80, -60, -50, 20], pE: [60, 90, 12], pD: [10, 70, 14] })],
        [1, monta({ tronco: [58, -10, 20], cabeca: [-30, -20, 0], R: [-30, -20, -40, 40], L: [84, -76, -40, 4], quadril: [30, 40, -20], pE: [70, 96, 12], pD: [30, 6, 60] })],
        [2, monta({ tronco: [56, -20, 24], cabeca: [-30, -36, 0], R: [-34, -16, -40, 40], L: [84, -78, -40, 4], quadril: [30, 84, -20], pE: [70, 98, 12], pD: [26, 8, 56] })], [3, guarda]),
      xis1: fases({ membro: 'Right', arco: { incl: -0.75, de: -1.4, ate: 1, raio: 1.8, alto: 1.5 } },
        [0, monta({ tronco: [8, -38, 6], cabeca: [-2, 32, 0], R: [16, 46, -60, 44], L: G_E, pE: [30, 44, 13], pD: [-16, 36, 15] })],
        [1.1, monta({ tronco: [24, 16, -4], cabeca: [-14, -12, 0], R: [84, 6, -80, 8], L: [44, -48, -72, 108], pE: [46, 54, 12], pD: [-34, 28, 14] })],
        [2, monta({ tronco: [34, 44, -8], cabeca: [-22, -36, 0], R: [120, -40, -70, 14], L: [38, -50, -72, 108], pE: [48, 58, 12], pD: [-36, 28, 14] })], [3, guarda]),
      xis2: fases({ membro: 'Ambos', forte: true, arco: { incl: 0.75, de: 1.4, ate: -1, raio: 1.9, alto: 1.5 } }, // as duas garras se cruzam
        [0, monta({ tronco: [-4, 10, 0], cabeca: [2, -6, 0], R: [20, 44, -60, 50], L: [20, 44, -60, 50], pE: [30, 44, 13], pD: [-10, 40, 15] })],
        [1.05, monta({ tronco: [28, 6, 0], cabeca: [-18, -4, 0], R: [90, 6, -84, 6], L: [88, 8, -84, 14], pE: [56, 62, 12], pD: [-38, 24, 14] })],
        [2, monta({ tronco: [42, 6, 0], cabeca: [-28, -4, 0], R: [124, -40, -76, 14], L: [122, -38, -76, 20], pE: [60, 68, 12], pD: [-40, 24, 14] })], [3, guarda]),
      habilidade2: fases({ membro: 'Right', forte: true }, // arqueia as costas e os espinhos disparam por cima dos ombros
        [0, monta({ tronco: [20, 0, 0], R: G_D, L: G_E, pE: [34, 60, 14], pD: [4, 58, 16] })],
        [0.7, monta({ tronco: [54, 0, 0], cabeca: [-28, 0, 0], R: [20, -58, -40, 60], L: [30, -56, -40, 70], pE: [56, 92, 16], pD: [20, 88, 18] })],
        [1, monta({ tronco: [66, 0, 0], cabeca: [-40, 0, 0], R: [-30, -30, -40, 40], L: [-30, -30, -40, 40], quadril: [6, 0, 0], pE: [62, 90, 16], pD: [16, 84, 18] })],
        [2, monta({ tronco: [62, 0, 0], cabeca: [-38, 0, 0], R: [-28, -34, -40, 40], L: [-28, -34, -40, 40], quadril: [6, 0, 0], pE: [60, 88, 16], pD: [14, 82, 18] })], [3, guarda]),
      habilidade3: fases({ membro: 'Right', forte: true }, // ergue a garra aberta e fecha
        [0, monta({ tronco: [14, -20, 0], cabeca: [-8, 16, 0], R: [60, -20, -80, 60], L: G_E, pE: [28, 46, 13], pD: [-8, 42, 15] })],
        [0.7, monta({ tronco: [2, -34, 0], cabeca: [2, 28, 0], R: [80, 20, -84, 30], L: [30, -50, -60, 90], pE: [24, 40, 13], pD: [-6, 40, 15] })],
        [1, monta({ tronco: [18, 10, 0], cabeca: [-8, -6, 0], R: [92, 22, -84, 16], L: [10, -56, -40, 70], pE: [40, 50, 13], pD: [-28, 26, 15] })],
        [2, monta({ tronco: [10, 14, 0], cabeca: [-4, -8, 0], R: [90, 38, -84, 40], L: [10, -56, -40, 70], pE: [36, 46, 13], pD: [-26, 26, 15] })], [3, guarda]),
      arremessar: { dur: 0.95, aberta: true, membro: 'Right', peSolto: 'Right', quadros: [ // puxa com a esquerda, crava a garra, injeta e chuta
        [0, monta({ tronco: [22, -20, 0], cabeca: [-12, 16, 0], R: [-10, -20, -60, 90], L: [96, 0, -80, 30], pE: [44, 52, 10], pD: [-20, 30, 12] })],
        [0.15, monta({ tronco: [24, 24, 0], cabeca: [-14, -18, 0], R: [90, -20, -84, 46], L: [88, 8, -80, 60], pE: [46, 56, 10], pD: [-30, 24, 12] })],
        [0.4, monta({ tronco: [28, 30, 0], cabeca: [-16, -22, 0], R: [94, -18, -84, 40], L: [88, 8, -80, 62], pE: [46, 58, 10], pD: [-30, 24, 12] })],
        [0.5, monta({ tronco: [4, 6, 0], cabeca: [0, 0, 0], R: [50, -40, -70, 70], L: [70, -20, -80, 80], pE: [8, 20, 8], pD: [98, 118, 6] })],
        [0.58, monta({ tronco: [-20, 6, 0], cabeca: [16, 0, 0], R: [20, -50, -50, 60], L: [30, -40, -60, 80], quadril: [-10, 0, 0], pE: [-4, 12, 8], pD: [90, 4, 6] })],
        [0.7, monta({ tronco: [-16, 6, 0], cabeca: [14, 0, 0], R: [20, -50, -50, 60], L: [30, -40, -60, 80], quadril: [-8, 0, 0], pE: [-4, 14, 8], pD: [82, 12, 6] })], [0.95, guarda]] },
      esquiva: { dur: 0.4, quadros: [ // desliza rente ao chão, uma perna estendida
        [0, monta({ tronco: [58, 10, 0], cabeca: [-34, 0, 0], R: [-34, -30, -40, 30], L: [70, -60, -40, 30], quadril: [8, 0, 0], pE: [104, 134, 18], pD: [-30, 60, 30] })], [0.32, monta({ tronco: [40, 0, 0], cabeca: [-22, 0, 0], R: G_D, L: G_E, pE: [70, 100, 16], pD: [-10, 70, 20] })]] },
    };
  },
  vanguarda: (monta, { G_D, G_E, BASE }) => {
    const guarda = monta({ tronco: [10, -22, 0], R: G_D, L: G_E, ...BASE }), firme = { pE: [44, 48, 12], pD: [-34, 18, 14] };
    return {
      manopla: fases({ membro: 'Right' }, // direto de direita por trás do escudo
        [0, monta({ tronco: [8, -34, 0], cabeca: [-4, 30, 0], R: [20, -30, -72, 118], L: G_E, ...BASE })],
        [1, monta({ tronco: [15, 14, 0], cabeca: [-8, -10, 0], R: [96, 9, -84, 2], L: [50, -34, 60, 66, 0, -58], ...firme })],
        [2, monta({ tronco: [16, 18, 0], cabeca: [-8, -14, 0], R: [98, 8, -84, 4], L: [48, -34, 60, 68, 0, -58], ...firme })], [3, guarda]),
      face: fases({ membro: 'Left', escudo: true, arco: { incl: 0.1, de: 1.5, ate: -0.7, raio: 1.65, alto: 1.5 } }, // varre com a face do escudo
        [0, monta({ tronco: [12, 34, 0], cabeca: [-6, -28, 0], R: G_D, L: [6, -20, 50, 60, 0, -40], pE: [26, 40, 13], pD: [-16, 34, 15] })],
        [1.1, monta({ tronco: [16, -20, 0], cabeca: [-8, 16, 0], R: [40, -50, -70, 110], L: [62, -26, 40, 34, 0, -60], ...firme })],
        [2, monta({ tronco: [17, -44, 0], cabeca: [-8, 38, 0], R: [36, -50, -70, 112], L: [84, -26, 34, 34, 0, -66], ...firme })], [3, guarda]),
      empurrao: fases({ membro: 'Left', escudo: true, forte: true }, // as duas mãos atrás do escudo
        [0, monta({ tronco: [6, -10, 0], R: [60, -30, -80, 118], L: [58, -30, 60, 80, 0, -60], pE: [20, 44, 13], pD: [6, 46, 15] })],
        [0.66, monta({ tronco: [0, -16, 0], cabeca: [2, 14, 0], R: [56, -28, -80, 124], L: [54, -30, 64, 92, 0, -60], pE: [16, 46, 13], pD: [14, 54, 15] })],
        [1, monta({ tronco: [28, -10, 0], cabeca: [-18, 8, 0], R: [92, 0, -84, 20], L: [70, -14, 46, 18, 0, -66], quadril: [4, 0, 0], pE: [60, 60, 11], pD: [-46, 12, 13] })],
        [2, monta({ tronco: [30, -10, 0], cabeca: [-20, 8, 0], R: [94, -2, -84, 18], L: [72, -14, 46, 14, 0, -66], quadril: [4, 0, 0], pE: [62, 62, 11], pD: [-48, 12, 13] })], [3, guarda]),
      bota: fases({ membro: 'Pe', lado: 'Right', forte: true }, // sola reta no peito, escudo na frente
        [0, monta({ tronco: [8, -6, 0], R: G_D, L: G_E, pE: [18, 34, 10], pD: [60, 96, 8] })],
        [0.7, monta({ tronco: [0, 0, 0], R: G_D, L: G_E, pE: [6, 22, 10], pD: [104, 120, 6] })],
        [1, monta({ tronco: [-20, 6, 0], cabeca: [18, -4, 0], R: [30, -48, -60, 90], L: [56, -30, 60, 70, 0, -58], quadril: [-10, 0, 0], pE: [-6, 14, 8], pD: [92, 3, 4] })],
        [2, monta({ tronco: [-20, 6, 0], cabeca: [18, -4, 0], R: [30, -48, -60, 90], L: [56, -30, 60, 70, 0, -58], quadril: [-10, 0, 0], pE: [-6, 14, 8], pD: [90, 6, 4] })], [3, guarda]),
      ombrada: fases({ membro: 'Left', escudo: true }, // ombro colado no escudo
        [0, monta({ tronco: [14, 8, 0], R: G_D, L: [58, -34, 70, 84, 0, -58], pE: [28, 46, 13], pD: [-8, 42, 15] })],
        [1, monta({ tronco: [26, -46, 0], cabeca: [-16, 40, 0], R: [20, -56, -60, 90], L: [48, -26, 66, 66, 0, -70], quadril: [4, 0, 0], pE: [56, 62, 11], pD: [-42, 18, 13] })],
        [2, monta({ tronco: [27, -48, 0], cabeca: [-16, 42, 0], R: [20, -56, -60, 90], L: [48, -26, 66, 66, 0, -70], quadril: [4, 0, 0], pE: [56, 62, 11], pD: [-42, 18, 13] })], [3, guarda]),
      habilidade2: fases({ membro: 'Left', escudo: true, forte: true }, // planta o escudo e solta o pulso
        [0, monta({ tronco: [22, -30, 0], cabeca: [-14, 26, 0], R: [40, -50, -60, 100], L: [58, -20, 56, 60, 0, -66], pE: [40, 60, 14], pD: [-20, 44, 16] })],
        [0.7, monta({ tronco: [8, -8, 0], cabeca: [-4, 6, 0], R: [50, -40, -70, 110], L: [52, -30, 62, 88, 0, -60], pE: [30, 54, 14], pD: [-4, 50, 16] })],
        [1, monta({ tronco: [24, -26, 0], cabeca: [-14, 22, 0], R: [20, -56, -50, 80], L: [70, -10, 44, 22, 0, -68], pE: [56, 66, 14], pD: [-40, 26, 16] })],
        [2, monta({ tronco: [22, -26, 0], cabeca: [-14, 22, 0], R: [20, -56, -50, 80], L: [70, -10, 44, 24, 0, -68], pE: [54, 64, 14], pD: [-38, 28, 16] })], [3, guarda]),
      arremessar: { dur: 0.85, membro: 'Left', quadros: [ // prende contra o escudo e estoura com o ombro
        [0, monta({ tronco: [16, -10, 0], R: [90, -4, -84, 40], L: [66, -20, 56, 54, 0, -64], pE: [36, 50, 12], pD: [-22, 30, 14] })],
        [0.22, monta({ tronco: [6, 6, 0], cabeca: [-2, -4, 0], R: [92, -6, -84, 70], L: [62, -24, 60, 76, 0, -62], pE: [26, 50, 12], pD: [0, 48, 14] })],
        [0.36, monta({ tronco: [2, 12, 0], cabeca: [0, -8, 0], R: [90, -8, -84, 76], L: [60, -24, 60, 80, 0, -62], pE: [22, 52, 12], pD: [10, 56, 14] })],
        [0.45, monta({ tronco: [32, -50, 0], cabeca: [-20, 44, 0], R: [-10, -50, -50, 70], L: [50, -22, 60, 56, 0, -72], quadril: [6, 0, 0], pE: [66, 66, 11], pD: [-50, 10, 13] })],
        [0.6, monta({ tronco: [30, -48, 0], cabeca: [-18, 42, 0], R: [-6, -52, -50, 72], L: [50, -22, 60, 58, 0, -72], quadril: [6, 0, 0], pE: [64, 66, 11], pD: [-48, 12, 13] })], [0.85, guarda]] },
      esquiva: { dur: 0.42, quadros: [ // passo curto, escudo sempre entre os dois
        [0, monta({ tronco: [18, -34, 0], cabeca: [-8, 30, 0], R: G_D, L: [66, -22, 48, 36, 0, -72], pE: [40, 58, 16], pD: [-24, 46, 18] })], [0.36, guarda]] },
    };
  },
  laminar: (monta, { G_D, G_E, BASE }) => {
    const guarda = monta({ tronco: [12, -32, 0], cabeca: [-6, 29, 0], R: G_D, L: G_E, ...BASE }), passo = { pE: [44, 46, 9], pD: [-36, 14, 11] }, tesoura = [92, -8, -86, 74];
    return {
      corteH: fases({ membro: 'Right', lamina: true, arco: { incl: 0.05, de: -1.7, ate: 1.2, raio: 1.75, alto: 1.6 } }, // corte horizontal
        [0, monta({ tronco: [12, -58, 0], cabeca: [-6, 50, 0], R: [-14, 0, -80, 62], L: G_E, pE: [24, 36, 9], pD: [-10, 32, 11] })],
        [1.2, monta({ tronco: [16, 6, 0], cabeca: [-8, -4, 0], R: [80, 2, -84, 10], L: [40, -54, -64, 90], ...passo })],
        [2, monta({ tronco: [18, 48, 0], cabeca: [-10, -38, 0], R: [128, -4, -84, 26], L: [34, -56, -64, 92], ...passo })], [3, guarda]),
      corteSobe: fases({ membro: 'Left', lamina: true, arco: { incl: 1.05, de: -1.5, ate: 1.2, raio: 1.7, alto: 1.35 } }, // corte ascendente
        [0, monta({ tronco: [28, 34, 8], cabeca: [-16, -28, 0], R: G_D, L: [24, -72, -40, 24], pE: [42, 60, 9], pD: [-14, 44, 11] })],
        [1.2, monta({ tronco: [4, -8, -4], cabeca: [-2, 6, 0], R: [44, -54, -60, 90], L: [88, 6, -84, 8], pE: [34, 36, 9], pD: [-28, 16, 11] })],
        [2, monta({ tronco: [-12, -34, -10], cabeca: [8, 28, 0], R: [40, -56, -60, 92], L: [104, 66, -84, 16], pE: [26, 22, 9], pD: [-26, 10, 11] })], [3, guarda]),
      corteX: fases({ membro: 'Ambos', lamina: true, arco: { incl: -0.7, de: -1.3, ate: 1, raio: 1.75, alto: 1.5, dobro: true } }, // as duas de fora para dentro, em X
        [0, monta({ tronco: [-6, 0, 0], cabeca: [4, 0, 0], R: [14, 46, -76, 40], L: [14, 46, -76, 40], pE: [22, 36, 9], pD: [-8, 34, 11] })],
        [1.2, monta({ tronco: [20, 0, 0], cabeca: [-12, 0, 0], R: [86, 6, -84, 10], L: [86, 6, -84, 10], ...passo })],
        [2, monta({ tronco: [32, 0, 0], cabeca: [-22, 0, 0], R: [128, -38, -80, 24], L: [128, -38, -80, 24], pE: [50, 56, 9], pD: [-40, 14, 11] })], [3, guarda]),
      corteDesce: fases({ membro: 'Ambos', lamina: true, forte: true, arco: { incl: 1.5, de: 2, ate: -0.8, raio: 1.9, alto: 1.4 } }, // finalização de cima para baixo
        [0, monta({ tronco: [6, -10, 0], R: [70, 20, -80, 80], L: [70, 20, -80, 80], pE: [20, 44, 9], pD: [6, 48, 11] })],
        [0.6, monta({ tronco: [-20, 0, 0], cabeca: [8, 0, 0], R: [84, 84, -84, 40], L: [84, 84, -84, 40], pE: [6, 14, 9], pD: [-18, 30, 11] })],
        [1.1, monta({ tronco: [40, 0, 0], cabeca: [-24, 0, 0], R: [94, 2, -84, 4], L: [94, 2, -84, 4], quadril: [6, 0, 0], pE: [78, 86, 10], pD: [-24, 60, 12] })],
        [2, monta({ tronco: [58, 0, 0], cabeca: [-36, 0, 0], R: [94, -44, -84, 4], L: [94, -44, -84, 4], quadril: [8, 0, 0], pE: [92, 108, 10], pD: [-18, 86, 12] })], [3, guarda]),
      cruzado: fases({ membro: 'Ambos', lamina: true, arco: { incl: 0.5, de: 1.4, ate: -1.1, raio: 1.7, alto: 1.5, dobro: true } }, // abre as lâminas cruzadas
        [0, monta({ tronco: [22, 20, 0], cabeca: [-12, -16, 0], R: [122, -20, -84, 60], L: [122, -20, -84, 60], pE: [36, 50, 9], pD: [-10, 42, 11] })],
        [1.2, monta({ tronco: [12, 0, 0], cabeca: [-6, 0, 0], R: [78, 4, -84, 12], L: [78, 4, -84, 12], ...passo })],
        [2, monta({ tronco: [0, -14, 0], cabeca: [2, 12, 0], R: [24, 22, -84, 14], L: [24, 22, -84, 14], pE: [36, 38, 9], pD: [-32, 14, 11] })], [3, guarda]),
      defesa: { dur: Infinity, quadros: [[0, monta({ tronco: [18, -14, 0], cabeca: [2, 12, 0], R: tesoura, L: [96, 2, -86, 70], pE: [36, 54, 11], pD: [-18, 44, 13] })]] },
      habilidade: fases({ membro: 'Ambos', lamina: true, forte: true, desliza: true }, // some para a frente e corta em X ao passar
        [0, monta({ tronco: [30, -30, 0], cabeca: [-18, 26, 0], R: [30, -60, -60, 50], L: [104, -34, -70, 60], pE: [56, 86, 10], pD: [-6, 78, 12] })],
        [0.75, monta({ tronco: [44, -40, 0], cabeca: [-28, 34, 0], R: [-30, -46, -50, 40], L: [112, -30, -76, 60], pE: [70, 104, 10], pD: [0, 92, 12] })],
        [1.12, monta({ tronco: [46, 10, 0], cabeca: [-32, -6, 0], R: [90, 10, -84, 6], L: [92, 4, -84, 8], quadril: [10, 0, 0], pE: [84, 40, 8], pD: [-54, 20, 10] })],
        [1.5, monta({ tronco: [44, 30, 0], cabeca: [-30, -22, 0], R: [132, -24, -84, 14], L: [10, 20, -60, 14], quadril: [10, 0, 0], pE: [80, 44, 8], pD: [-52, 24, 10] })],
        [2, monta({ tronco: [30, 24, 0], cabeca: [-20, -18, 0], R: [120, -40, -70, 16], L: [-10, -20, -40, 14], pE: [70, 84, 12], pD: [-30, 56, 14] })],
        [2.5, monta({ tronco: [26, 20, 0], cabeca: [-18, -16, 0], R: [110, -46, -70, 20], L: [-10, -36, -40, 20], pE: [62, 80, 12], pD: [-26, 56, 14] })], [3, guarda]),
      habilidade2: fases({ membro: 'Right', lamina: true, forte: true, giro: 360, arco: { incl: 0.03, de: -2.4, ate: 1.5, raio: 2, alto: 1.45 } }, // gira e volta cortando
        [0, monta({ tronco: [24, -40, 0], cabeca: [-14, 34, 0], R: [110, -20, -84, 70], L: [30, -50, -60, 70], pE: [40, 66, 10], pD: [-10, 60, 12] })],
        [1.1, monta({ tronco: [18, -14, 0], cabeca: [-10, 10, 0], R: [40, 2, -84, 8], L: [30, -30, -60, 50], pE: [48, 54, 10], pD: [-34, 26, 12] })],
        [2, monta({ tronco: [22, 46, 0], cabeca: [-12, -36, 0], R: [128, -2, -84, 18], L: [-10, -30, -50, 40], pE: [50, 58, 10], pD: [-38, 24, 12] })], [3, guarda]),
      habilidade3: fases({ membro: 'Ambos', lamina: true, forte: true, salta: 1.7 }, // salta e cai com as lâminas cruzadas
        [0, monta({ tronco: [30, 0, 0], R: [-20, -40, -40, 40], L: [-20, -40, -40, 40], pE: [70, 110, 12], pD: [40, 104, 14] })],
        [0.55, monta({ tronco: [-14, 0, 0], cabeca: [-10, 0, 0], R: [84, 78, -84, 60], L: [84, 78, -84, 60], pE: [70, 100, 10], pD: [20, 80, 12] })],
        [1, monta({ tronco: [-6, 0, 0], cabeca: [-22, 0, 0], R: [96, 60, -84, 60], L: [96, 60, -84, 60], pE: [80, 110, 10], pD: [30, 90, 12] })],
        [1.7, monta({ tronco: [54, 0, 0], cabeca: [-34, 0, 0], R: [116, -30, -84, 14], L: [116, -30, -84, 14], quadril: [8, 0, 0], pE: [96, 118, 12], pD: [-12, 96, 14] })],
        [2.45, monta({ tronco: [56, 0, 0], cabeca: [-36, 0, 0], R: [118, -38, -84, 14], L: [118, -38, -84, 14], quadril: [8, 0, 0], pE: [96, 120, 12], pD: [-12, 98, 14] })], [3, guarda]),
      arremessar: { dur: 0.9, membro: 'Right', lamina: true, quadros: [ // dá a volta no alvo cortando duas vezes e salta para trás
        [0, monta({ tronco: [18, -40, 0], cabeca: [-10, 34, 0], R: [0, 6, -80, 50], L: [80, -10, -80, 60], pE: [40, 50, 10], pD: [-24, 34, 12] })],
        [0.16, monta({ tronco: [18, 34, 0], cabeca: [-10, -26, 0], R: [112, 0, -84, 14], L: [30, -44, -60, 60], pE: [44, 52, 10], pD: [-30, 26, 12] })],
        [0.36, monta({ tronco: [20, 40, 0], cabeca: [-10, -30, 0], R: [122, -10, -84, 40], L: [10, 0, -80, 50], pE: [30, 50, 10], pD: [-6, 48, 12] })],
        [0.48, monta({ tronco: [18, -34, 0], cabeca: [-10, 28, 0], R: [30, -44, -60, 60], L: [114, 0, -84, 14], pE: [44, 52, 10], pD: [-30, 26, 12] })],
        [0.62, monta({ tronco: [-10, -20, 0], cabeca: [4, 16, 0], R: [60, -30, -60, 60], L: [70, -20, -60, 60], pE: [50, 60, 10], pD: [10, 40, 12] })], [0.9, guarda]] },
      esquiva: { dur: 0.3, quadros: [ // quase deitado no ar, lâminas para trás
        [0, monta({ tronco: [62, 0, 0], cabeca: [-44, 0, 0], R: [-60, -40, -40, 10], L: [-60, -40, -40, 10], quadril: [10, 0, 0], pE: [70, 70, 6], pD: [-54, 30, 8] })], [0.25, monta({ tronco: [40, 0, 0], cabeca: [-28, 0, 0], R: [-40, -50, -40, 20], L: [-40, -50, -40, 20], pE: [56, 70, 8], pD: [-30, 40, 10] })]] },
    };
  },
  automato: (monta, { G_D, G_E, BASE }) => {
    const guarda = monta({ tronco: [15, -20, 0], R: G_D, L: G_E, ...BASE });
    return {
      pistao: fases({ membro: 'Left', bocal: 'Left' }, // trava dois quadros e dispara reto, como um pistão
        [0, monta({ tronco: [10, 12, 0], cabeca: [-6, -8, 0], R: G_D, L: [44, -30, -74, 116, -10], ...BASE })],
        [0.55, monta({ tronco: [9, 16, 0], cabeca: [-5, -10, 0], R: G_D, L: [40, -28, -74, 124, -10], pE: [22, 46, 13], pD: [-10, 42, 16] })],
        [0.76, monta({ tronco: [9, 16, 0], cabeca: [-5, -10, 0], R: G_D, L: [40, -28, -74, 124, -10], pE: [22, 46, 13], pD: [-10, 42, 16] })],
        [1, monta({ tronco: [18, -42, 0], cabeca: [-9, 37, 0], R: [22, -36, -58, 96, -12], L: [97, 9, -84, 2, -8], pE: [46, 48, 10], pD: [-32, 14, 12] })],
        [2, monta({ tronco: [18, -44, 0], cabeca: [-9, 39, 0], R: [22, -36, -58, 96, -12], L: [98, 8, -84, 4, -8], pE: [46, 48, 10], pD: [-32, 14, 12] })], [3, guarda]),
      jatoPe: fases({ membro: 'Pe', lado: 'Right', bocal: 'RightFoot', arco: { incl: 0.32, de: -2.1, ate: 1.1, raio: 1.8, alto: 1.4 } }, // roda com um jato no calcanhar
        [0, monta({ tronco: [4, -14, 0], R: G_D, L: G_E, quadril: [0, 6, 0], pE: [8, 20, 8], pD: [30, 84, 14] })],
        [0.7, monta({ tronco: [-6, -18, 6], cabeca: [4, -14, 0], R: [20, -50, -40, 60, -12], L: [70, -20, -70, 100, -12], quadril: [-4, 34, -6], pE: [2, 16, 6], pD: [88, 108, 26] })],
        [1.05, monta({ tronco: [-10, -30, 14], cabeca: [6, -30, 0], R: [-20, -56, -20, 30, -12], L: [66, -14, -70, 96, -12], quadril: [-8, 76, -14], pE: [0, 12, 4], pD: [84, 4, 50] })],
        [2, monta({ tronco: [-8, -26, 12], cabeca: [6, -50, 0], R: [-24, -56, -20, 30, -12], L: [62, -18, -70, 96, -12], quadril: [-8, 100, -12], pE: [0, 14, 4], pD: [74, 14, 44] })], [3, guarda]),
      habilidade2: fases({ membro: 'Pe', lado: 'Right', forte: true }, // recolhe os pés no ar e despenca
        [0, monta({ tronco: [6, 0, 0], cabeca: [-14, 0, 0], R: [20, 30, -40, 46, -20], L: [20, 30, -40, 46, -20], pE: [60, 90, 12], pD: [90, 120, 10] })],
        [0.8, monta({ tronco: [-8, 0, 0], cabeca: [-10, 0, 0], R: [10, 58, -40, 40, -20], L: [10, 58, -40, 40, -20], quadril: [-6, 0, 0], pE: [70, 116, 12], pD: [118, 128, 10] })],
        [1.1, monta({ tronco: [18, 0, 0], cabeca: [-24, 0, 0], R: [-14, 60, -40, 26, -20], L: [-14, 60, -40, 26, -20], quadril: [-4, 0, 0], pE: [10, 60, 13], pD: [40, 6, 8] })],
        [1.8, monta({ tronco: [54, 6, 0], cabeca: [-38, -4, 0], R: [36, -46, -50, 30, -10], L: [-24, 14, -40, 30, -10], pE: [-8, 94, 17], pD: [88, 104, 15] })],
        [2.4, monta({ tronco: [50, 6, 0], cabeca: [-36, -4, 0], R: [36, -48, -50, 32, -10], L: [-24, 8, -40, 34, -10], pE: [-8, 94, 17], pD: [84, 100, 15] })], [3, guarda]),
      habilidade3: fases({ membro: 'Ambos', forte: true }, // abre o peito e alivia a caldeira
        [0, monta({ tronco: [36, 0, 0], cabeca: [-22, 0, 0], R: [80, -40, -70, 90, -10], L: [80, -40, -70, 90, -10], pE: [50, 86, 14], pD: [10, 80, 16] })],
        [0.75, monta({ tronco: [44, 0, 0], cabeca: [-26, 0, 0], R: [92, -36, -76, 110, -10], L: [92, -36, -76, 110, -10], pE: [56, 96, 14], pD: [14, 90, 16] })],
        [1, monta({ tronco: [-16, 0, 0], cabeca: [10, 0, 0], R: [0, 10, -40, 16, -24], L: [0, 10, -40, 16, -24], pE: [18, 34, 16], pD: [-8, 32, 18] })],
        [2, monta({ tronco: [-18, 0, 0], cabeca: [12, 0, 0], R: [-6, 14, -40, 14, -24], L: [-6, 14, -40, 14, -24], pE: [16, 32, 16], pD: [-8, 30, 18] })], [3, guarda]),
      arremessar: { dur: 0.9, aberta: true, quadros: [ // trava os ombros do alvo e descarrega o peito
        [0, monta({ tronco: [20, 0, 0], cabeca: [-10, 0, 0], R: [92, 6, -80, 24, -10], L: [92, 6, -80, 24, -10], pE: [46, 52, 10], pD: [-30, 22, 12] })],
        [0.2, monta({ tronco: [8, 0, 0], cabeca: [-4, 0, 0], R: [86, 14, -80, 64, -10], L: [86, 14, -80, 64, -10], pE: [34, 50, 12], pD: [-14, 38, 14] })],
        [0.4, monta({ tronco: [4, 0, 0], cabeca: [-2, 0, 0], R: [86, 16, -80, 70, -10], L: [86, 16, -80, 70, -10], pE: [30, 52, 12], pD: [-8, 44, 14] })],
        [0.5, monta({ tronco: [-20, 0, 0], cabeca: [14, 0, 0], R: [40, 24, -60, 30, -24], L: [40, 24, -60, 30, -24], pE: [20, 30, 12], pD: [-26, 20, 14] })],
        [0.66, monta({ tronco: [-16, 0, 0], cabeca: [12, 0, 0], R: [40, 10, -60, 34, -20], L: [40, 10, -60, 34, -20], pE: [20, 32, 12], pD: [-24, 24, 14] })], [0.9, guarda]] },
      defesa: { dur: Infinity, quadros: [[0, monta({ tronco: [18, 0, 0], cabeca: [2, 0, 0], R: [88, -8, -86, 118, -14], L: [92, -2, -86, 118, -14], pE: [36, 54, 13], pD: [-16, 46, 15] })]] },
      esquiva: { dur: 0.36, quadros: [ // o jato das costas empurra: corpo tombado, braços soltos
        [0, monta({ tronco: [44, 0, 0], cabeca: [-28, 0, 0], R: [-46, -34, -40, 24, -14], L: [-46, -34, -40, 24, -14], pE: [56, 60, 10], pD: [-40, 44, 12] })], [0.3, guarda]] },
    };
  },
};

/** Um golpe: [animação, [S, A, R], dano, parada no impacto (quadros), folga ao acertar, folga ao ser defendido, efeitos].
 *  Efeitos: derruba, lanca (impulso para cima), parede (quica na borda), quebra (rompe a guarda), tonteia (segundos), empurra, recua, vapor. */
const g = (anim, saq, dano, hs, mais, menos, op = {}) => ({ anim, saq, dano, hs, mais, menos, ...op });
/** Sequências: S = soco, C = chute. Cada chave é o caminho até o golpe. H = habilidade em cadeia, A = agarrão. */
export const KITS = {
  original: {
    S: g('soco1', [5, 5, 12], 5, 3, 4, -2), SS: g('soco2', [6, 6, 16], 7, 4, 3, -3), SSS: g('soco3', [10, 8, 23], 12, 6, 0, -8, { derruba: true }),
    SC: g('chute1', [10, 7, 20], 10, 4, 3, -4), SSC: g('chute1', [10, 7, 20], 10, 4, 3, -4), SCC: g('chute2', [10, 7, 22], 13, 6, 0, -8, { derruba: true }), SSCC: g('chute2', [10, 7, 22], 13, 6, 0, -8, { derruba: true }),
    C: g('chute1', [10, 7, 20], 10, 4, 3, -4), CC: g('chute2', [10, 7, 22], 13, 6, 0, -8, { derruba: true }), CS: g('soco3', [10, 8, 23], 12, 6, 0, -8, { derruba: true }),
    H: [g('habilidade', [30, 4, 26], 24, 8, 0, -10)], A: [7, 7, 16],
  },
  bruto: {
    S: g('cruzado', [14, 6, 24], 9, 6, 4, -6), SS: g('gancho', [12, 6, 26], 10, 6, 2, -8), SSS: g('marreta', [18, 8, 36], 17, 8, 0, -12, { derruba: true, tremor: 0.3 }), // Avalanche de Pedra
    SSC: g('chute2', [16, 7, 32], 15, 8, 0, -10, { parede: true, empurra: 13 }), // Quebra-Costelas
    C: g('rasteira', [15, 6, 26], 10, 5, 3, -7, { alc: 0.1 }), CC: g('pisao', [18, 8, 34], 16, 8, 0, -12, { derruba: true, tremor: 0.32 }), // Fissura Baixa
    SC: g('joelhada', [13, 5, 24], 10, 5, 5, -5), SCS: g('direto', [19, 8, 38], 18, 9, 0, -8, { quebra: true, derruba: true }), // Britadeira
    H: [g('habilidade', [24, 6, 34], 18, 8, 0, -10), g('habilidade2', [16, 8, 36], 14, 8, 0, -12, { custo: 14 })], A: [12, 6, 34],
  },
  septico: {
    S: g('rasgo', [7, 5, 16], 5, 3, 5, -2), SS: g('garraE', [8, 5, 18], 5, 3, 4, -3), SSS: g('foice', [10, 6, 20], 7, 4, 2, -5), SSSS: g('estocada', [14, 7, 28], 12, 6, 0, -9, { marcas: 2, derruba: true }), // Fúria Pestilenta
    SSC: g('ferrao', [11, 5, 22], 11, 5, 0, -6, { derruba: true, recua: 5 }), // Ferrão Dorsal
    C: g('baixo', [9, 5, 18], 7, 3, 3, -4), CS: g('xis1', [9, 5, 19], 7, 3, 4, -4), CSS: g('xis2', [13, 6, 26], 11, 5, 0, -7, { tonteia: 0.75 }), // Bote Tóxico
    H: [g('habilidade', [18, 7, 24], 9, 4, 0, -8), g('habilidade2', [12, 5, 20], 3, 3, 0, -8, { custo: 10 }), g('habilidade3', [14, 6, 26], 10, 7, 0, -10, { custo: 14 })], A: [9, 6, 29],
  },
  vanguarda: {
    S: g('manopla', [9, 5, 16], 6, 4, 4, -2), SS: g('face', [10, 6, 18], 8, 5, 3, -3), SSS: g('empurrao', [13, 7, 24], 12, 6, 0, -6, { tonteia: 0.7, empurra: 5 }), // Falange de Aço
    SSC: g('bota', [12, 6, 24], 12, 6, 0, -6, { derruba: true, empurra: 12 }), // Quebra-Linha
    C: g('baixo', [10, 5, 18], 8, 3, 3, -4), CS: g('ombrada', [9, 5, 16], 8, 4, 4, -2), CSC: g('lateral', [14, 6, 26], 13, 6, 0, -8, { derruba: true }), // Avanço Marcial
    H: [g('habilidade', [14, 18, 18], 16, 6, 0, -8), g('habilidade2', [10, 6, 22], 6, 6, 0, -8, { custo: 10 })], A: [10, 8, 28],
  },
  laminar: {
    S: g('corteH', [5, 4, 11], 4, 2, 6, -1), SS: g('corteSobe', [6, 4, 12], 4, 2, 5, -2), SSS: g('corteX', [7, 5, 14], 6, 3, 4, -3), SSSS: g('corteDesce', [10, 6, 20], 11, 5, 0, -7, { derruba: true }), // Tempestade de Aço
    SSC: g('rasteira', [7, 4, 14], 6, 3, 4, -3), SSCC: g('calcanhar', [11, 6, 22], 10, 5, 0, -8, { lanca: 8.2 }), // Lâmina Giratória
    C: g('baixo', [7, 4, 14], 5, 2, 4, -2), CS: g('cruzado', [6, 4, 12], 6, 2, 5, -2), CSC: g('giro360', [9, 5, 18], 10, 4, 0, -5, { tonteia: 0.6 }), // Finta Letal
    H: [g('habilidade', [12, 14, 20], 13, 4, 0, -8), g('habilidade2', [8, 10, 16], 10, 4, 0, -8, { custo: 10 }), g('habilidade3', [10, 6, 24], 19, 7, 0, -10, { custo: 12 })], A: [8, 14, 18],
  },
  automato: {
    S: g('pistao', [9, 5, 14], 6, 4, 5, -2), SS: g('soco2', [8, 5, 16], 7, 4, 4, -3, { bocal: 'Right' }), SSS: g('soco3', [12, 6, 22], 12, 6, 0, -7, { derruba: true, empurra: 11, vapor: true }), // Ciclo de Pistão
    SC: g('jatoPe', [10, 5, 16], 9, 4, 4, -3), SCS: g('soco3', [13, 6, 24], 12, 6, 0, -8, { lanca: 8.6, vapor: true }), // Válvula Dupla
    C: g('baixo', [10, 5, 16], 8, 3, 3, -4), CC: g('jatoPe', [11, 5, 18], 10, 4, 4, -2, { cancelaH: true }), // Caldeira em Fúria: emenda direto no jato
    H: [g('habilidade', [15, 17, 26], 14, 5, 0, -8), g('habilidade2', [8, 6, 18], 20, 7, 0, -10, { custo: 8 }), g('habilidade3', [10, 8, 20], 9, 5, 0, -8, { custo: 8 })], A: [10, 8, 30],
  },
};
/** Nome da ação de um caminho: 'SSC' → 'chute_SSC'. */
export const nomeDe = (via) => (via.at(-1) === 'S' ? 'soco_' : 'chute_') + via;
/** Monta as ações cronometradas de um kit em cima da biblioteca de animações. */
export function montarKit(lib, kit) {
  const a = {}, faz = (m, extra = {}) => { const base = lib[m.anim]; if (!base) throw new Error('sem animação: ' + m.anim); return { ...cronometra(base, m.saq), ...m, ...extra, forte: !!(m.derruba || m.lanca || m.parede || m.quebra || m.tonteia || base.forte) }; };
  for (const [via, m] of Object.entries(kit)) if (/^[SC]+$/.test(via)) a[nomeDe(via)] = faz(m, { via });
  kit.H.forEach((m, i) => { a['habilidade' + (i ? i + 1 : '')] = faz(m, { etapa: i }); }); a.agarrar = cronometra(lib.agarrar, kit.A); a.agarrar.aberta = true;
  return a;
}
