// ARAUTO DA TEMPESTADE — Jeet Kune Do, "o caminho do punho que intercepta": o golpe mais curto entre a guarda e o alvo, sempre com a mão da frente; o pé da frente avança e o de trás acompanha, sem nunca se cruzarem.
// Não espera o ataque terminar: entra no meio dele. O punho esquerdo fica na linha do visor e o direito junto ao queixo; as bobinas acendem do pulso ao cotovelo.
import { fases, cena, tombo, bracosDeCorrida, veste, MERGULHO } from './comum.js';
import { I } from '../motor.js';
import * as K from './tecnicas.js';
import { vive } from './vivos.js';
import { REMATES } from './remates.js';
import { CHEGA } from './chegadas.js';

const TAU = Math.PI * 2, sen = (x) => Math.sin(x * TAU), juntas = (az, el, r, c = 40, g = 40) => ({ L: [az, el, r, c, g], R: [az, el, r, c, g] });
const FECHA = { L: [-4, 9, 0.6, 20, 44], R: [-14, 9, 0.43, 14, 34] }, PLANTADO = { pE: [0.12, 0.08, 14, 0, 7], pD: [0.13, -0.08, 26, 0, 7] };
/** A veste: base média, o calcanhar de trás solto como mola, tronco quase de perfil. */
const JK = { h: 0.84, z: 0.36, x: 0.07, i: 5, t: 9, E: { L: [-2, 8, 0.56, 20, 40], sL: 6 }, D: { R: [-14, 10, 0.43, 14, 32], sR: 6 }, aE: [-2, 6, 0.56, 22, 40], aD: [-10, 6, 0.41, 18, 30] };
const GUARDA = { q: [0, 0.855, -0.02], qr: [5, -42, 0], t: [9, 8, 0], c: [5, 0, 0], ...FECHA, sL: 6, sR: 6, pE: [0.06, 0.32, 0, 0, 10], pD: [0.09, -0.28, 48, 24, 12] };
/** O pulo miúdo do JKD: os dois pés quicam juntos, o de trás com o calcanhar no ar; a mão da frente mede a distância o tempo todo. Finta: o punho que sai um palmo e volta. */
const mede = (c, t, k) => {
  const f = t * 1.7, o = Math.abs(sen(f * 0.5)), b = sen(t * 0.42), a = sen(t * 0.85), u = (t % 3.7) / 3.7, j = u > 0.6 && u < 0.69 ? Math.sin((u - 0.6) / 0.09 * Math.PI) : 0, s = (n, x) => { c[I[n]] += x * k; };
  s('qy', 0.022 * o - 0.012); s('Ep', 7 * o); s('Dp', 9 * o); s('qz', 0.036 * b + 0.05 * j); s('qx', 0.012 * a); s('tg', 2.4 * a - 7 * j); s('ti', 1 * o); s('Lr', 0.05 * b + 0.2 * j); s('Lel', 3.5 * a + 3 * j); s('Laz', 3 * b); s('Rel', -2 * a); s('Rr', -0.02 * b); s('hg', -1.6 * a); s('Ls', 2 * o + 4 * j); s('Rs', 1.6 * o);
};
const calmo = (c, t, k) => { const r = 0.5 + 0.5 * sen(t * 0.26), o = sen(t * 0.13); c[I.ti] -= 2.4 * r * k; c[I.hi] += 1.2 * r * k; c[I.Ls] += 2.6 * r * k; c[I.Rs] += 2.6 * r * k; c[I.qx] += 0.014 * o * k; c[I.qt] -= 0.8 * o * k; c[I.hg] += 5 * sen(t * 0.08) * k; c[I.Rel] += 1.6 * r * k; c[I.Lel] += 1.6 * r * k; };
/** O direto da frente do JKD em um quadro: punho em pé, ombro no queixo. `m`: a mão; as rajadas alternam. */
const reto = (m, al = 6, z = 0.2) => m === 'L' ? { q: [0.01, 0.81, z], qr: [7, -50, 0], t: [9, -18, -2], c: [2, 5, 0], L: [-14, al, 0.985, 30, 20], R: [-12, 8, 0.43, 14, 34], sL: 16, sR: 6 } : { q: [0.03, 0.81, z], qr: [8, 14, 2], t: [10, 20, 3], c: [2, -6, 0], R: [-18, al, 0.985, 30, 20], L: [-8, 8, 0.45, 14, 34], sR: 16, sL: 6 };

export default {
  remate: REMATES.arauto, chegada: CHEGA.arauto,
  massa: 1.15, sobra: 0.85, mola: [4, 0.34], passoT: 0.13, passoAlto: 0.05,
  guarda: GUARDA,
  parado: { q: [0, 0.97, 0], qr: [-1, -6, 0], t: [0, 3, 0], c: [2, 0, 0], ...juntas(28, -68, 0.9, 50, 26), pE: [0.1, 0.04, 14, 0, 5], pD: [0.11, -0.05, 24, 0, 5] },
  respira: vive(calmo, mede),
  passada: { curta: 1.22, longa: 3.05, apoio: 0.33, alto: 0.33, quica: 0.06, voo: 0.055, rebola: 0.012, gira: 10, tronco: 24, agacha: 0.9, base: 0.025, joelho: 4, anda: { base: 0.02, joelho: 4, agacha: 0.955, rebola: 0.02, gira: 7, inclina: 2 }, ronda: { base: 0.04, joelho: 7, agacha: 0.88, alto: 0.04 },
    bracos: bracosDeCorrida({ anda: [{ a: -18, f: 14, o: 11, i: 8, m: 0.9 }, { a: 20, f: 26, o: 9, i: 18, m: 0.9 }], corre: [{ a: -58, f: 82, o: 15, i: 6, g: 10 }, { a: 34, f: 98, o: 11, i: 22, g: 16, s: 6 }], guarda: 1.6 }) },
  sobe: { ...juntas(20, 20, 0.7, 50, 40) }, desce: { ...juntas(60, 24, 0.82, 56, 30) },
  acoes: {
    // Direto da frente: sai da guarda sem preparar nada; a mão vai antes do pé
    jabe: K.jab(JK, { 0: { q: [0, 0.85, -0.02], L: [-2, 8, 0.52, 20, 30] }, 1: { L: [-6, 8, 0.72, 24, 24] }, 2: { q: [0.01, 0.8, 0.2], L: [-14, 7, 0.985, 30, 20], pE: [0.06, 0.52, -2, 0, 12] }, 3: { q: [0.01, 0.8, 0.2], L: [-14, 7, 0.97, 30, 20], pE: [0.06, 0.52, -2, 0, 12] } }),
    cruzado: K.direto(JK),
    // Três na linha: soco corrente, esquerda-direita-esquerda na mesma reta, andando para cima dele
    corrente: fases({ membro: 'Right', alvo: 'peito', forte: true, reto: true, faisca: true, antes: [[0.34, { membro: 'Left', alvo: 'cabeca', dano: 0.24 }], [0.66, { membro: 'Right', alvo: 'peito', dano: 0.24 }]] },
      [0, { q: [0, 0.83, 0], qr: [6, -30, 0], t: [9, 4, 0], ...FECHA }],
      [0.34, { ...reto('L', 8, 0.16), pE: [0.06, 0.44, 0, 0, 12], pD: [0.08, -0.24, 44, 24, 8] }], [0.66, { ...reto('R', 4, 0.22), pE: [0.06, 0.48, 0, 0, 14], pD: [0.07, -0.18, 20, 44, 4] }],
      [0.84, { q: [0, 0.8, 0.16], qr: [6, -38, 0], t: [10, -12, 0], L: [-12, 8, 0.8, 30, 20], R: [6, -6, 0.42, 34, 20], sL: 10, pE: [0.06, 0.48, 0, 0, 14], pD: [0.08, -0.26, 44, 20, 8] }],
      [1, { ...reto('R', 2, 0.32), pE: [0.06, 0.62, 0, 0, 18], pD: [0.07, -0.34, 6, 56, -2] }], [2, { ...reto('R', 1, 0.33), t: [12, 26, 3], pE: [0.06, 0.62, 0, 0, 18], pD: [0.07, -0.34, 2, 58, -2] }],
      [2.45, { q: [0.01, 0.83, 0.12], qr: [6, -20, 0], t: [9, 10, 0], ...FECHA, pE: [0.06, 0.44, 0, 0, 12], pD: [0.08, -0.3, 34, 30, 6] }], [3, {}]),
    // o chute lateral que para o ataque do outro: perna da frente, na altura do joelho
    para: K.daFrente(K.lateral(JK, { el: -30, op: { alvo: 'perna', forte: false } }), GUARDA),
    // chute em gancho da perna da frente, estalado, para o rosto
    estalo: K.daFrente(K.circular(JK, { el: 24, op: { alvo: 'cabeca' } }), GUARDA),
    lateral: K.daFrente(K.lateral(JK, { el: 10, op: { faisca: true } }), GUARDA), giro: K.costas(JK, { el: 8, op: { faisca: true } }),
    cotovelada: K.cotovelada(JK), gancho: K.gancho(JK, { op: { faisca: true, perto: 0.1 } }), uper: K.uper(JK, { op: { faisca: true, perto: 0.08 } }), joelhada: K.joelhada(JK),
    // punho reverso: a mão da frente estala de costas na têmpora
    reverso: fases({ membro: 'Left', alvo: 'cabeca', arco: { incl: 0.3, de: -1.4, ate: 1.1, raio: 1.6, alto: 1.6 } },
      [0, { q: [0, 0.84, -0.03], qr: [5, -40, 0], t: [9, 0, 0], L: [-24, 8, 0.48, 60, 60], R: [-14, 9, 0.43, 14, 34] }], [0.52, { q: [0, 0.83, 0.03], qr: [6, -56, 0], t: [8, -16, 0], c: [2, 8, 0], L: [-52, 14, 0.52, 80, 70], R: [-14, 9, 0.43, 14, 34], sL: 12, pE: [0.06, 0.4, 0, 0, 10, 0.03], pD: [0.09, -0.27, 50, 28, 10] }],
      [1, { q: [0.02, 0.82, 0.17], qr: [5, -34, 2], t: [7, 8, 2], c: [2, -4, 0], L: [2, 13, 0.97, 60, 10], R: [-10, 6, 0.44, 14, 34], sL: 14, pE: [0.07, 0.48, 6, 0, 12], pD: [0.08, -0.26, 46, 32, 6] }], [2, { q: [0.02, 0.82, 0.17], qr: [5, -28, 2], t: [6, 14, 3], c: [2, -6, 0], L: [22, 12, 0.92, 60, 0], R: [-10, 6, 0.44, 14, 34], sL: 12, pE: [0.07, 0.48, 8, 0, 12], pD: [0.08, -0.26, 44, 32, 6] }],
      [2.45, { q: [0, 0.85, 0.05], qr: [5, -40, 0], t: [9, 6, 0], ...FECHA, pE: [0.06, 0.38, 0, 0, 10], pD: [0.09, -0.28, 48, 26, 10] }], [3, {}]),
    // Uma Polegada: encosta o punho no peito dele, para, e o chão inteiro passa pelo braço. Sem balanço nenhum: só o quadril e o calcanhar
    polegada: fases({ membro: 'Left', alvo: 'peito', forte: true, reto: true, faisca: true, perto: 0.12 },
      [0, { q: [0, 0.84, 0], qr: [5, -44, 0], t: [8, 0, 0], L: [-6, 2, 0.62, 30, 20], R: [30, -40, 0.6, 50, 20] }],
      [0.4, { q: [0, 0.82, 0.12], qr: [5, -40, 0], t: [6, 0, 0], c: [4, 4, 0], L: [-8, 2, 0.72, 36, 20], dL: 'faca', R: [40, -50, 0.66, 56, 20], pE: [0.06, 0.44, 0, 0, 12], pD: [0.09, -0.26, 46, 24, 10] }],
      [0.74, { q: [0, 0.76, 0.1], qr: [7, -32, 0], t: [8, 8, 0], c: [6, 0, 0], L: [-4, 0, 0.6, 40, 24], mL: 1, R: [44, -54, 0.66, 56, 20], sL: 2, pE: [0.06, 0.44, 0, 0, 18], pD: [0.09, -0.26, 40, 4, 20] }],
      [1, { q: [0.01, 0.84, 0.3], qr: [8, -58, 0], t: [8, -24, 0], c: [0, 8, 0], L: [-12, 4, 0.985, 34, 20], mL: 1, R: [70, -46, 0.76, 56, 20], sL: 22, pE: [0.06, 0.6, 0, 0, 12], pD: [0.08, -0.32, 60, 54, -6] }], [2, { q: [0.01, 0.84, 0.31], qr: [8, -60, 0], t: [8, -26, 0], c: [0, 8, 0], L: [-13, 4, 0.985, 34, 20], mL: 1, R: [74, -44, 0.78, 56, 20], sL: 22, pE: [0.06, 0.6, 0, 0, 12], pD: [0.08, -0.32, 60, 56, -6] }],
      [2.46, { q: [0, 0.85, 0.1], qr: [5, -44, 0], t: [9, 0, 0], ...FECHA, pE: [0.06, 0.42, 0, 0, 10], pD: [0.09, -0.3, 50, 28, 8] }], [3, {}]),
    // Martelo da Bobina: a direita sobe com as placas abrindo e cai com o peso das duas bobinas
    martelo: K.martelo(JK, { op: { faisca: true } }),
    sobremao: K.sobremao(JK, { op: { faisca: true } }),
    // Avanço Relâmpago: a passada longa do JKD, os dois pés fora do chão e o punho da frente já esticado
    relampago: fases({ membro: 'Left', alvo: 'peito', forte: true, corre: true, reto: true, faisca: true },
      [0, { q: [0, 0.82, 0.04], qr: [10, -40, 0], t: [14, 4, 0], ...FECHA }],
      [0.6, { q: [0, 0.78, 0.1], qr: [16, -36, 0], t: [16, 2, 0], c: [-6, 0, 0], L: [-4, 4, 0.56, 30, 30], R: [20, -20, 0.5, 40, 30], pE: [0.06, 0.38, 0, 16, 14], pD: [0.08, -0.4, 40, 54, 4] }],
      [1, { q: [0.01, 0.8, 0.4], qr: [16, -60, 0], t: [10, -24, 0], c: [-6, 8, 0], L: [-14, 5, 0.985, 34, 20], R: [44, -30, 0.6, 50, 30], sL: 20, pE: [0.05, 0.74, 0, 0, 14], pD: { ar: [172, -46, 0.95], ponta: 46, j: 6 } }], [2, { q: [0.01, 0.78, 0.42], qr: [15, -62, 0], t: [11, -26, 0], c: [-6, 8, 0], L: [-15, 4, 0.98, 34, 20], R: [46, -32, 0.6, 50, 30], sL: 20, pE: [0.05, 0.74, 0, 0, 16], pD: { ar: [172, -58, 0.94], ponta: 44, j: 6 } }],
      [2.46, { q: [0, 0.83, 0.14], qr: [6, -42, 0], t: [9, 4, 0], ...FECHA, pE: [0.06, 0.46, 0, 0, 12], pD: [0.08, -0.32, 46, 30, 8] }], [3, {}]),
    voadora: K.voaLateral(JK),
    // Para-Raios: cai com a manopla direita à frente; o raio desce junto
    pararaios: veste(MERGULHO, { chao: 1.6, faisca: true }, { L: [20, 10, 0.7, 50, 40], R: [30, 40, 0.8, 50, 20] }, { L: [10, 10, 0.8, 40, 40], R: [16, 82, 0.92, 40, 0], sR: 18 }, { L: [20, 20, 0.84, 50, 40], R: [10, 66, 0.93, 40, 20] }),

    // ---------- Curto-Circuito ----------
    // Q1–5 junta as manoplas e a carga estala entre elas; Q6–11 dispara rente ao chão; Q12–14 o punho entra; depois os arcos escorrem pelo braço
    habilidade: fases({ membro: 'Right', forte: true, mira: false },
      [0, { q: [0, 0.76, -0.06], qr: [10, -36, 0], t: [16, -4, 0], c: [4, 6, 0], ...juntas(-24, -4, 0.48, 50, 60), sL: 8, sR: 8 }],
      [0.36, { q: [0, 0.66, -0.12], qr: [16, -54, 0], t: [20, -16, 0], c: [-8, 12, 0], L: [-10, 6, 0.66, 30, 50], R: [70, -30, 0.7, 66, 40], sR: 8, pE: [0.07, 0.3, 0, 0, 20], pD: [0.1, -0.36, 48, 26, 20] }],
      [0.5, { q: [0, 0.66, 0.16], qr: [34, -50, 0], t: [14, -14, 0], c: [-24, 10, 0], L: [-6, 4, 0.8, 30, 50], R: [86, -30, 0.8, 70, 40], sR: 8, pE: [0.06, 0.46, 0, 0, 22], pD: { ar: [172, -34, 0.95], ponta: 46, j: 6 } }],
      [0.9, { q: [0, 0.7, 0.18], qr: [32, -48, 0], t: [10, -16, 0], c: [-22, 10, 0], L: [-6, 4, 0.8, 30, 50], R: [80, -14, 0.8, 74, 40], sR: 12, pE: { ar: [4, -42, 0.8], ponta: 12, j: 6 }, pD: { ar: [172, -42, 0.95], ponta: 46, j: 6 } }],
      [1, { q: [0.04, 0.7, 0.32], qr: [18, 28, 0], t: [16, 30, 2], c: [-6, -10, 0], L: [36, -20, 0.5, 40, 40], R: [-18, 4, 0.985, 50, 80], sR: 24, pE: [0.07, 0.62, 0, 0, 20], pD: [0.07, -0.4, 4, 58, -2] }, 1],
      [2, { q: [0.04, 0.7, 0.33], qr: [18, 32, 0], t: [17, 32, 2], c: [-6, -12, 0], L: [40, -22, 0.5, 40, 40], R: [-21, 3, 0.985, 50, 86], sR: 24, pE: [0.07, 0.62, 0, 0, 21], pD: [0.07, -0.4, 0, 60, -2] }],
      [2.5, { q: [0.01, 0.8, 0.14], qr: [8, -10, 0], t: [12, 16, 0], c: [4, 0, 0], L: [-4, 6, 0.54, 24, 40], R: [6, -24, 0.7, 44, 40], pE: [0.06, 0.46, 0, 0, 14], pD: [0.08, -0.34, 34, 30, 8] }], [3, {}]),

    // ---------- defesa ----------
    // interceptação: o antebraço da frente encontra o golpe no meio do caminho; o de trás já está armado
    defesa: cena(Infinity, { anda: true, rapido: 50 }, [0, { q: [0, 0.82, -0.05], qr: [7, -40, 0], t: [13, 2, 0], c: [10, 6, 0], L: [-16, 14, 0.52, 12, 20], R: [-20, 14, 0.42, 10, 24], sL: 16, sR: 14, pE: [0.07, 0.28, 0, 0, 13], pD: [0.1, -0.28, 48, 20, 14] }]),
    // passo curto: o pé da frente sai, o de trás o alcança, e a guarda nunca abre
    esquiva: cena(0.32, { solto: true, rapido: 56 }, [0, { q: [0, 0.76, 0.1], qr: [20, -38, 0], t: [16, 4, 0], c: [-10, 0, 0], ...FECHA, pE: { ar: [4, -50, 0.88], ponta: 14, j: 6 }, pD: { ar: [172, -44, 0.95], ponta: 44, j: 6 } }], [0.18, { q: [0, 0.8, 0.04], qr: [10, -40, 0], t: [12, 6, 0], ...FECHA, pE: [0.06, 0.4, 0, 0, 14], pD: [0.08, -0.32, 46, 34, 8] }], [0.32, {}]),
    esquivaTras: cena(0.32, { solto: true, rapido: 56 }, [0, { q: [0, 0.8, -0.14], qr: [-6, -38, 0], t: [12, 6, 0], ...FECHA, pE: { ar: [2, -56, 0.92], ponta: 18, j: 4 }, pD: { ar: [170, -64, 0.86], ponta: 30, j: 6 } }], [0.18, { q: [0, 0.8, -0.06], qr: [6, -42, 0], t: [10, 8, 0], ...FECHA, pE: [0.06, 0.36, 0, 4, 10], pD: [0.09, -0.34, 48, 12, 16] }], [0.32, {}]),
    tombo: tombo({ dur: 1.2, rapido: 24, peso: 0.6, punho: 0.95, muda: { senta: { L: [4, -26, 0.62, 66, 60] } } },
      [0, { q: [0, 0.82, -0.1], qr: [-24, 0, 0], t: [-14, 6, 0], c: [-18, 0, 0], olho: 0, L: [40, 10, 0.82, 50, 20], R: [50, 0, 0.82, 50, 20], pE: { ar: [6, -54, 0.88], ponta: 10, j: 6 }, pD: { ar: [6, -66, 0.84], ponta: 10, j: 6 } }],
      [0.12, { q: [0, 0.46, -0.24], qr: [-58, 0, 0], t: [-6, 0, 0], c: [2, 0, 0], olho: 0, L: [66, -8, 0.88, 40, 30], R: [72, -12, 0.88, 40, 30], fL: 1, fR: 1, pE: { ar: [8, 4, 0.88], ponta: 16, j: 8 }, pD: { ar: [8, -14, 0.82], ponta: 16, j: 8 } }],
      [0.22, { q: [0, 0.02, -0.22], qr: [-85, 0, 0], t: [5, 0, 0], c: [17, 0, 0], olho: 0, L: [82, -20, 0.92, 24, 60], R: [84, -26, 0.92, 24, 60], fL: 1, fR: 1, pE: { ar: [8, 32, 0.84], ponta: 18, j: 10 }, pD: { ar: [8, 22, 0.8], ponta: 18, j: 10 } }, 1]),

    // ---------- Descarga Suprema ----------
    agarrar: fases({ membro: 'Left', alvo: 'peito', forte: true, reto: true },
      [0, { q: [0, 0.83, -0.02], qr: [6, -36, 0], t: [10, 4, 0], L: [6, 4, 0.54, 30, 40], dL: 'ameaca', R: [-12, 6, 0.42, 14, 34] }], [0.58, { q: [0, 0.82, 0.04], qr: [6, -38, 0], t: [8, 6, 0], L: [10, 8, 0.62, 40, 40], dL: 'ameaca', R: [-10, 4, 0.42, 14, 34], sL: 8, pE: [0.06, 0.42, 0, 0, 12, 0.03], pD: [0.09, -0.27, 46, 30, 8] }],
      [1, { q: [0.01, 0.78, 0.26], qr: [10, -54, 0], t: [10, -18, 0], L: [-10, 6, 0.95, 40, 60], dL: 'ameaca', R: [-6, 2, 0.42, 20, 34], sL: 16, pE: [0.06, 0.6, 0, 0, 16], pD: [0.08, -0.32, 48, 44, 2] }], [2, { q: [0.01, 0.78, 0.27], qr: [10, -54, 0], t: [10, -18, 0], L: [-12, 6, 0.9, 40, 60], mL: 0.9, R: [-6, 2, 0.42, 20, 34], sL: 16, pE: [0.06, 0.6, 0, 0, 16], pD: [0.08, -0.32, 48, 44, 2] }], [3, {}]),
    // puxa o braço dele para baixo, encosta a manopla direita no peito, espera um instante e descarrega; os dois são jogados de volta à guarda
    arremessar: cena(0.9, { solta: 0.36, maos: 'L' },
      [0, { q: [0, 0.8, 0.16], qr: [8, -40, 0], t: [10, -8, 0], L: [-10, 6, 0.84, 40, 60], mL: 1, R: [-4, 0, 0.42, 30, 40], sL: 14, pE: [0.07, 0.46, 0, 0, 14], pD: [0.09, -0.28, 48, 24, 8] }],
      [0.18, { q: [-0.01, 0.76, 0.04], qr: [8, -18, 0], t: [14, -2, 0], c: [2, 0, 0], L: [4, -22, 0.56, 50, 60], mL: 1, R: [2, -4, 0.52, 56, 70], sR: 6, pE: [0.08, 0.36, 0, 0, 18], pD: [0.1, -0.26, 44, 8, 16] }],
      [0.29, { q: [0, 0.77, 0.06], qr: [8, -8, 0], t: [12, 6, 0], c: [2, -2, 0], L: [4, -24, 0.54, 50, 60], mL: 1, R: [-12, 2, 0.6, 56, 80, 0, -50], dR: 'palma', sR: 12, pE: [0.08, 0.38, 0, 0, 18], pD: [0.09, -0.26, 34, 20, 12] }],
      [0.36, { q: [0.03, 0.8, 0.22], qr: [12, 24, 0], t: [12, 26, 2], c: [-2, -8, 0], L: [40, -30, 0.6, 50, 50], mL: 0.4, R: [-18, 3, 0.98, 50, 86, 0, -58], dR: 'palma', sR: 20, pE: [0.07, 0.5, 0, 0, 16], pD: [0.08, -0.34, 8, 54, 0] }, 1],
      [0.46, { q: [0.02, 0.82, 0.1], qr: [2, 20, 0], t: [4, 22, 2], c: [2, -6, 0], L: [36, -20, 0.6, 50, 50], R: [-14, 14, 0.92, 50, 80, 0, -50], dR: 'palma', sR: 16, pE: [0.07, 0.42, 0, 4, 10], pD: [0.09, -0.3, 20, 40, 8] }], [0.9, {}]),

    // Para-Raios Vivo: ergue um punho por vez, as barras dos dois braços sobem até o cotovelo, e o céu responde
    gesto_propria: cena(4.3, { aura: true },
      [0, { q: [0, 0.95, 0], qr: [0, -6, 0], t: [2, 2, 0], ...juntas(26, -64, 0.88, 50, 26), ...PLANTADO }],
      [0.36, { q: [0, 0.92, 0], qr: [2, -14, 0], t: [6, -6, 0], c: [12, 4, 0], olho: 0.3, L: [-14, 14, 0.5, 14, 0], R: [30, -62, 0.86, 50, 26], sL: 8, pE: [0.14, 0.1, 14, 0, 9], pD: [0.15, -0.09, 26, 0, 9] }],
      [0.62, { q: [0, 0.9, 0], qr: [4, 0, 0], t: [8, 4, 0], c: [12, -4, 0], olho: 0.3, L: [-16, 16, 0.5, 14, 0], R: [-16, 16, 0.5, 14, 0], sL: 10, sR: 10, pE: [0.15, 0.1, 14, 0, 11], pD: [0.16, -0.09, 26, 0, 11] }],
      [0.86, { q: [0, 0.87, 0.02], qr: [6, 0, 0], t: [12, 0, 0], c: [10, 0, 0], olho: 0.3, ...juntas(-30, 6, 0.54, 70, 60), sL: 12, sR: 12, pE: [0.16, 0.1, 14, 0, 13], pD: [0.17, -0.09, 26, 0, 13] }, 1],
      [1.5, { q: [0, 0.96, -0.02], qr: [-4, 0, 0], t: [-11, 0, 0], c: [-26, 0, 0], olho: 0, L: [66, -30, 0.88, 60, 10], mL: 0.4, R: [8, 80, 0.96, 34, 0], sR: 20, pE: [0.15, 0.1, 16, 0, 7], pD: [0.16, -0.09, 26, 0, 7] }, 1],
      [2.4, { q: [0, 0.97, -0.02], qr: [-5, 0, 0], t: [-13, 0, 2], c: [-28, 0, 0], olho: 0, L: [72, -24, 0.9, 60, 10], mL: 0.2, R: [6, 83, 0.965, 34, 0], sR: 22, pE: [0.15, 0.1, 16, 0, 6], pD: [0.16, -0.09, 26, 0, 6] }],
      [2.8, { q: [0.03, 0.84, 0.12], qr: [8, 14, 0], t: [12, 20, 0], c: [2, -8, 0], olho: 1, L: [30, -36, 0.6, 50, 40], R: [-14, 6, 0.97, 50, 80], sR: 16, pE: [0.1, 0.36, 4, 0, 12], pD: [0.11, -0.24, 26, 34, 8] }, 1],
      [3.5, { q: [0.03, 0.84, 0.11], qr: [8, 14, 0], t: [11, 20, 0], c: [2, -8, 0], olho: 1, L: [30, -36, 0.6, 50, 40], R: [-14, 7, 0.96, 50, 80], sR: 14, pE: [0.1, 0.36, 4, 0, 12], pD: [0.11, -0.24, 26, 34, 8] }], [4.3, {}]),
    // vence: solta o ar, sacode a mão que ainda faísca e cruza os braços de frente para o nada
    vitoria: cena(Infinity, { laco: [1.9, 4.5], mostra: 3 },
      [0, { q: [0, 0.94, 0], qr: [2, -14, 0], t: [4, 4, 0], ...FECHA, pE: [0.1, 0.1, 10, 0, 8], pD: [0.11, -0.1, 30, 4, 8] }],
      [0.4, { q: [0, 0.96, 0], qr: [0, -6, 0], t: [0, 4, 0], c: [10, -10, 0], olho: 0.2, L: [28, -66, 0.9, 50, 26], R: [8, -4, 0.7, 40, 20], dR: 'solta', pE: [0.11, 0.05, 14, 0, 6], pD: [0.12, -0.05, 26, 0, 6] }],
      [0.6, { q: [0, 0.96, 0], qr: [0, -6, 0], t: [0, 4, 0], c: [10, -10, 0], olho: 0.2, L: [28, -66, 0.9, 50, 26], R: [16, -26, 0.8, 40, 40], dR: 'solta', pE: [0.11, 0.05, 14, 0, 6], pD: [0.12, -0.05, 26, 0, 6] }],
      [1.3, { q: [0, 0.97, 0], qr: [-1, 0, 0], t: [-2, 0, 0], c: [2, 0, 0], olho: 0.6, L: [-48, -18, 0.47, 56, 84], R: [-44, -26, 0.45, 50, 84], mL: 0.6, mR: 0.6, sL: 4, sR: 4, ...PLANTADO }],
      [1.9, { q: [0, 0.975, 0], qr: [-2, 0, 0], t: [-5, 0, 0], c: [-6, 0, 0], olho: 0.8, L: [-48, -18, 0.47, 56, 84], R: [-44, -26, 0.45, 50, 84], mL: 0.6, mR: 0.6, sL: 6, sR: 6, ...PLANTADO }],
      [3.2, { q: [0, 0.97, 0], qr: [-1, 0, 0], t: [-2, 0, 0], c: [-3, 0, 4], olho: 0.8, L: [-48, -18, 0.47, 56, 84], R: [-44, -26, 0.45, 50, 84], mL: 0.6, mR: 0.6, sL: 3, sR: 3, ...PLANTADO }],
      [4.5, { q: [0, 0.975, 0], qr: [-2, 0, 0], t: [-5, 0, 0], c: [-6, 0, 0], olho: 0.8, L: [-48, -18, 0.47, 56, 84], R: [-44, -26, 0.45, 50, 84], mL: 0.6, mR: 0.6, sL: 6, sR: 6, ...PLANTADO }]),
  },
};
