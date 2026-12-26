// GUERREIRO DAS CHAMAS — pugilista de magma. Não planta o peso como o Trovão: vive na ponta dos pés, solto, com a mão do fogo aberta à frente e a outra armada atrás.
// Todo golpe é uma explosão curta: encolhe, estoura e volta queimando. O ombro do crânio entra junto nos golpes pesados.
import { fases, cena, tombo, bracosDeCorrida, veste, VOADORA, MERGULHO } from './comum.js';
import { I } from '../motor.js';
import * as K from './tecnicas.js';
import { vive, muaythai } from './vivos.js';
import { REMATES } from './remates.js';
import { CHEGA } from './chegadas.js';

const LARGO = { pE: [0.15, 0.1, 14, 0, 12], pD: [0.16, -0.1, 24, 0, 12] };
/** As duas mãos fazendo a mesma coisa, uma de cada lado. */
const juntas = (az, el, r, c = 40, g = 40, p) => ({ L: [az, el, r, c, g, p], R: [az, el, r, c, g, p] });
/** O braço que não está batendo volta para perto do rosto. */
const ALTO = { L: [-4, 6, 0.52, 28, 30], R: [-10, 8, 0.46, 26, 34] };
/** O kickboxing dele, vestido nas técnicas: alto, leve, na ponta dos pés, com a outra mão sempre na altura do rosto. */
const KB = { h: 0.87, z: 0.3, x: 0.08, i: 5, t: 9, E: { L: [-4, 12, 0.54, 18, 30] }, D: { R: [-10, 13, 0.46, 18, 30] } };
/** As mãos na nuca do rival, com os cotovelos fechados: o clinche. */
const NUCA = { L: [-8, 12, 0.76, 34, 62], R: [-10, 14, 0.76, 34, 62], mL: 0.75, mR: 0.75, sL: 8, sR: 8 };
/** Encontrão com o crânio: o ombro esquerdo à frente, o braço dobrado contra a barriga. */
const CRANIO = { L: [-38, -40, 0.46, 84, 50], R: [46, -30, 0.7, 60, 40] };
/** As palmas viradas para a frente, uma em cima da outra, em volta da bola de fogo. */
const MANDIBULA = (az, r, abre) => ({ L: [az, -6 + abre, r, 66, -40, -34], R: [az, -6 - abre * 0.7, r, 66, 60, -34], mL: 0.05, mR: 0.05 });

export default {
  remate: REMATES.chamas, chegada: CHEGA.chamas,
  massa: 1.12, sobra: 1.15, passoT: 0.145,
  aperta: [0.32, 1], // quanto cada mão fecha nas quedas, reações e gestos comuns
  guarda: { q: [0, 0.885, -0.05], qr: [4, -24, 0], t: [8, 8, 0], c: [5, 0, 0], L: [12, 12, 0.66, 16, 26], R: [16, 14, 0.54, 18, 26], dL: 'frouxa', dR: 'frouxa', sL: 7, sR: 7, pE: [0.08, 0.26, 2, 14, 8], pD: [0.12, -0.26, 36, 6, 8] },
  parado: { q: [0, 0.955, 0], qr: [1, -8, 0], t: [2, 4, 0], c: [0, 0, 0], L: [30, -64, 0.88, 46, 6], R: [28, -66, 0.89, 46, 20], mL: 0.4, mR: 0.7, pE: [0.11, 0.05, 14, 0, 8], pD: [0.12, -0.06, 24, 0, 8] },
  // pulinhos na ponta dos pés, e a mão do fogo desenha um oito, chamando
  respira: vive((c, t, k) => { const f = t * 2.9 * Math.PI, h = Math.abs(Math.sin(f)), l = Math.sin(f * 0.5); c[I.qy] += (0.014 * h - 0.006) * k; c[I.qx] += 0.014 * l * k; c[I.ti] -= 1.4 * h * k; c[I.tg] += 2.6 * l * k; c[I.hg] -= 2 * l * k; c[I.Laz] += 4 * Math.sin(f * 0.5 + 0.6) * k; c[I.Lel] += 3 * Math.sin(f) * k; c[I.Rel] += 2 * h * k; c[I.Ls] += 2.2 * h * k; c[I.Rs] += 2.2 * h * k; }, muaythai),
  // passo curto e elástico; correndo, deita para a frente com os braços abertos para trás, como fogo no vento
  passada: { curta: 1.22, longa: 3.1, apoio: 0.29, alto: 0.38, quica: 0.085, voo: 0.075, rebola: 0.02, gira: 10, tronco: 23, agacha: 0.9, base: 0.035,
    bracos: bracosDeCorrida({ anda: [{ a: -20, f: 16, o: 15, i: 6, g: 10, m: 0.6 }, { a: 24, f: 34, o: 12, i: 16, g: 14, m: 0.6 }], corre: [{ a: -62, f: 52, o: 24, i: 2, g: 6 }, { a: 26, f: 84, o: 18, i: 22, g: 16, s: 5 }], guarda: 2.4 }) },
  desce: { ...juntas(70, 30, 0.82, 60, 10), mL: 0.1, mR: 0.1 },
  acoes: {
    // Punhos de Lava 1 — Gancho Incandescente: o gancho da mão da frente, curto, preso ao giro do quadril
    gancho: K.gancho(KB, { op: { perto: 0.2 } }),
    // Punhos de Lava 2 — Cruzado de Magma: o cruzado da mão de trás, com o quadril e o calcanhar virando junto
    cruzado: K.direto(KB, { op: { ruge: true } }),
    // Punhos de Lava 3 — Impacto Térmico: encosta as duas palmas em concha no peito e a pressão detona entre elas
    impacto: fases({ membro: 'Ambos', alvo: 'peito', forte: true, reto: true },
      [0, { q: [0, 0.82, 0], qr: [10, -16, 0], t: [18, 2, 0], ...juntas(20, -26, 0.5, 60, 20), mL: 0.2, mR: 0.2 }],
      [0.6, { q: [0, 0.74, -0.1], qr: [2, -30, 0], t: [-4, -16, 0], c: [-6, 14, 0], ...juntas(50, -22, 0.58, 78, 20, -24), dL: 'palma', dR: 'palma', sL: 12, sR: 12, pE: [0.1, 0.24, 6, 0, 18], pD: [0.14, -0.3, 46, 8, 20] }],
      [1, { q: [0.01, 0.74, 0.3], qr: [12, 8, 0], t: [14, 4, 0], c: [-8, 0, 0], L: [-14, 8, 0.95, 60, 66, -62], R: [-14, -4, 0.95, 60, 66, -62], dL: 'palma', dR: 'palma', sL: 18, sR: 18, pE: [0.1, 0.5, 4, 0, 20], pD: [0.1, -0.36, 10, 54, 0] }],
      [1.5, { q: [0.01, 0.8, 0.18], qr: [0, 4, 0], t: [-2, 2, 0], c: [-2, 0, 0], L: [-2, 16, 0.9, 60, 50, -56], R: [-2, 10, 0.9, 60, 50, -56], dL: 'palma', dR: 'palma', sL: 18, sR: 18, pE: [0.1, 0.48, 4, 6, 16], pD: [0.1, -0.32, 14, 42, 4] }], // o recuo da explosão o levanta
      [2, { q: [0, 0.81, 0.13], qr: [2, 2, 0], t: [4, 2, 0], c: [-2, 0, 0], ...juntas(6, 12, 0.84, 60, 40, -44), dL: 'palma', dR: 'palma', sL: 12, sR: 12, pE: [0.1, 0.44, 4, 0, 14], pD: [0.11, -0.3, 20, 30, 8] }],
      [2.5, { q: [0, 0.85, 0.05], qr: [6, -20, 0], t: [12, 8, 0], pE: [0.09, 0.33, 0, 4, 11] }], [3, {}]),
    // Erupção de Pata — o chute baixo do muay thai: a canela entra na coxa e a lava espirra no pé do rival, que continua de pé
    pata: K.circular(KB, { el: -20 }),
    // Canela em Brasa — o circular na costela, com o quadril inteiro por cima
    canela: K.circular(KB, { el: 6 }),
    // Troca de Base — o pé que chutou cai na frente e a outra canela sai no mesmo embalo
    troca: K.outro(K.circular(KB, { el: 8 })),
    // Joelho de Magma — as duas mãos trazem a nuca e o joelho sobe com o quadril
    joelho: K.joelhada(KB, { op: { perto: 0.26 } }),
    // Roda de Fogo — o giro de calcanhar: ele dá as costas, a perna vem atrasada e varre a cabeça num círculo de labaredas
    meiaLua: K.armada(KB, { el: 24 }),
    // Anel de Brasa — o giro de costas: o calcanhar entra em linha reta e joga o rival contra a parede
    anel: K.costas(KB, { el: 8 }),
    // Boca do Vulcão — o gancho que sobe do joelho e tira os dois pés do chão
    uper: K.uper(KB, { op: { solto: true, perto: 0.16 }, 3: { q: [0.03, 1.1, 0.16], pE: { ar: [6, -76, 0.93], ponta: 50, j: 4 }, pD: { ar: [150, -72, 0.84], ponta: 46, j: 8 } } }),
    // Marreta do Vulcão — sobe com os dois braços abertos, junta os punhos no alto e parte o chão
    marreta: fases({ membro: 'Ambos', alvo: 'cabeca', forte: true, chao: 1.7, arco: { incl: 1.5, de: 2.3, ate: -0.9, raio: 1.95, alto: 1.4 } },
      [0, { q: [0, 0.8, -0.02], qr: [12, -14, 0], t: [20, 4, 0], ...juntas(44, -40, 0.66, 60, 30) }],
      [0.36, { q: [0, 0.92, -0.05], qr: [-4, -10, 0], t: [-10, 0, 0], c: [-8, 0, 0], ...juntas(96, 26, 0.92, 60, 10), mL: 0.3, mR: 0.3, sL: 14, sR: 14, pE: [0.12, 0.22, 8, 10, 10], pD: [0.14, -0.2, 28, 30, 10] }],
      [0.66, { q: [0, 1, -0.08], qr: [-14, -6, 0], t: [-22, 0, 0], c: [2, 0, 0], ...juntas(-104, 66, 0.88, 126, 20), sL: 18, sR: 18, pE: [0.12, 0.2, 10, 40, 6], pD: [0.14, -0.2, 26, 48, 6] }],
      [1, { q: [0.02, 0.6, 0.2], qr: [28, 0, 0], t: [38, 2, 0], c: [-20, 0, 0], ...juntas(-28, -34, 0.97, 44, 50), sL: 6, sR: 6, pE: [0.15, 0.44, 8, 0, 26], pD: [0.13, -0.3, 18, 54, 10] }],
      [2, { q: [0.02, 0.5, 0.2], qr: [33, 0, 0], t: [46, 2, 0], c: [-26, 0, 0], ...juntas(-28, -58, 0.97, 44, 50), pE: [0.15, 0.44, 8, 0, 30], pD: [0.13, -0.3, 16, 58, 10] }],
      [2.45, { q: [0.01, 0.68, 0.1], qr: [20, -12, 0], t: [28, 4, 0], c: [-10, 0, 0], ...juntas(10, -44, 0.8, 50, 46), pE: [0.12, 0.35, 2, 0, 20], pD: [0.13, -0.27, 28, 28, 14] }], [3, {}]),
    // Cotovelo em Brasa — gira por dentro da guarda e o cotovelo direito chega em chamas
    cotovelo: K.cotovelada(KB, { op: { giro: 360, perto: 0.26 }, 1: { olho: 0.5, pE: [0.05, 0.16, 10, 26, 8], pD: [0.08, -0.12, 30, 24, 8] } }),
    // Metralha de Magma — jab, direto, gancho e gancho por baixo sem voltar a mão, e a palma dupla que estoura
    metralha: fases({ membro: 'Ambos', alvo: 'peito', forte: true, reto: true, antes: [[0.16, { membro: 'Left', alvo: 'cabeca', dano: 0.1 }], [0.3, { membro: 'Right', alvo: 'cabeca', dano: 0.1 }], [0.44, { membro: 'Left', alvo: 'cabeca', dano: 0.1 }], [0.57, { membro: 'Right', alvo: 'barriga', dano: 0.1 }], [0.7, { membro: 'Left', alvo: 'cabeca', dano: 0.12 }]] },
      [0, { ...KB.E, ...KB.D, q: [0, 0.85, 0.02], qr: [6, -26, 0], t: [12, 8, 0] }],
      [0.16, K.batida(K.jab(KB))], [0.3, K.batida(K.direto(KB))], [0.44, K.batida(K.gancho(KB))],
      [0.57, { ...K.batida(K.direto(KB)), q: [0.04, 0.78, 0.18], t: [20, 22, 8], R: [-14, -20, 0.8, 30, -40] }], [0.7, { ...K.batida(K.gancho(KB)), q: [0, 0.84, 0.2] }],
      [0.87, { q: [0, 0.74, 0.06], qr: [4, -18, 0], t: [-2, -10, 0], c: [-6, 6, 0], ...juntas(50, -20, 0.6, 76, 20, -24), dL: 'palma', dR: 'palma', sL: 12, sR: 12, pE: [0.1, 0.36, 4, 0, 18], pD: [0.13, -0.3, 42, 12, 18] }],
      [1, { q: [0.01, 0.74, 0.32], qr: [12, 6, 0], t: [16, 2, 0], c: [-8, 0, 0], L: [-14, 6, 0.95, 60, 66, -62], R: [-14, -4, 0.95, 60, 66, -62], dL: 'palma', dR: 'palma', sL: 18, sR: 18, pE: [0.1, 0.54, 4, 0, 20], pD: [0.1, -0.36, 10, 54, 0] }],
      [2, { q: [0, 0.8, 0.2], qr: [0, 2, 0], t: [0, 2, 0], c: [-2, 0, 0], ...juntas(4, 12, 0.86, 60, 44, -48), dL: 'palma', dR: 'palma', sL: 14, sR: 14, pE: [0.1, 0.48, 4, 0, 16], pD: [0.11, -0.31, 18, 36, 6] }],
      [2.5, { q: [0, 0.85, 0.06], qr: [6, -20, 0], t: [12, 8, 0], pE: [0.09, 0.34, 0, 4, 11] }], [3, {}]),
    // Mordida do Crânio — abre a boca da ombreira na preparação e entra com ela: quem morde é o demônio
    mordida: fases({ membro: 'Left', alvo: 'peito', mira: false, forte: true, corre: true, reto: true, ruge: true },
      [0, { q: [0, 0.82, 0], qr: [14, -14, 0], t: [18, -4, 0], c: [-8, 0, 0], ...CRANIO }],
      [0.62, { q: [-0.02, 0.77, -0.06], qr: [8, 4, 6], t: [6, 10, 10], c: [0, 0, -6], L: [-10, -56, 0.6, 70, 50], R: [60, -14, 0.8, 60, 40], sL: 20, pE: [0.11, 0.2, 10, 0, 16], pD: [0.13, -0.3, 44, 14, 18] }],
      [1, { q: [-0.04, 0.72, 0.32], qr: [22, -44, -8], t: [24, -26, -12], c: [-16, 26, 6], ...CRANIO, R: [88, -20, 0.86, 60, 40], sL: 22, pE: [0.12, 0.5, 10, 0, 24], pD: [0.11, -0.4, 38, 54, 4] }],
      [2, { q: [-0.04, 0.7, 0.35], qr: [26, -50, -8], t: [28, -28, -12], c: [-18, 28, 6], ...CRANIO, R: [94, -16, 0.86, 60, 40], sL: 18, pE: [0.12, 0.52, 10, 0, 26], pD: [0.11, -0.4, 36, 58, 2] }],
      [2.45, { q: [-0.01, 0.8, 0.15], qr: [14, -40, 0], t: [18, -2, 0], c: [-2, 8, 0], L: [-14, -20, 0.56, 60, 44], R: [20, -20, 0.62, 50, 40], pE: [0.1, 0.38, 2, 0, 15], pD: [0.12, -0.3, 40, 24, 12] }], [3, {}]),
    // Meteoro Rasante — dispara rente ao chão com o corpo deitado e o punho em chamas na frente
    meteoro: fases({ membro: 'Right', alvo: 'barriga', forte: true, solto: true, reto: true },
      [0, { q: [0, 0.74, 0], qr: [26, -30, 0], t: [22, -4, 0], c: [-14, 0, 0], L: [40, -20, 0.7, 50, 40], R: [30, -30, 0.5, 60, 40] }],
      [0.6, { q: [0, 0.62, 0.08], qr: [48, -46, 0], t: [12, -16, 0], c: [-46, 14, 0], L: [-4, 44, 0.8, 40, 60], R: [96, 10, 0.86, 70, 30], sR: 10, pE: { ar: [6, -20, 0.62], ponta: 10, j: 8 }, pD: { ar: [174, -26, 0.96], ponta: 50, j: 4 } }],
      [1, { q: [0.04, 0.7, 0.32], qr: [42, 20, 2], t: [12, 26, 2], c: [-50, 0, 4], L: [100, 14, 0.86, 60, 40], R: [-16, 58, 0.985, 50, 90], sR: 18, pE: { ar: [8, -40, 0.6], ponta: 24, j: 10 }, pD: { ar: [174, -10, 0.96], ponta: 52, j: 4 } }],
      [2, { q: [0.04, 0.68, 0.36], qr: [40, 26, 2], t: [12, 30, 2], c: [-48, 0, 4], L: [104, 10, 0.86, 60, 40], R: [-20, 52, 0.98, 50, 90], sR: 16, pE: { ar: [8, -52, 0.76], ponta: 14, j: 10 }, pD: { ar: [174, -18, 0.96], ponta: 52, j: 4 } }],
      [2.45, { q: [0.02, 0.68, 0.16], qr: [22, 0, 0], t: [28, 14, 0], c: [-14, 0, 0], R: [-14, -4, 0.62, 40, 50], pE: [0.12, 0.42, 2, 0, 22], pD: [0.12, -0.32, 28, 40, 14] }], [3, {}]),
    // Volta da Fênix — reaparece das cinzas subindo: joelho e punho juntos, com o corpo em parafuso
    renasce: fases({ membro: 'Right', alvo: 'cabeca', forte: true, solto: true, giro: 360, mira: false, arco: { incl: 1.2, de: -2, ate: 1.4, raio: 1.7, alto: 1.4 } },
      [0, { q: [0, 0.58, 0.02], qr: [28, -30, 0], t: [34, 0, 0], c: [-16, 0, 0], ...juntas(20, -50, 0.6, 50, 30), pE: [0.12, 0.22, 4, 14, 22], pD: [0.14, -0.2, 34, 30, 20] }],
      [1, { q: [0.02, 1, 0.18], qr: [-6, 20, 4], t: [-6, 22, 8], c: [-6, 0, 0], L: [70, -20, 0.8, 60, 20], R: [-12, 30, 0.8, 14, -70], sR: 12, pE: { ar: [6, -70, 0.94], ponta: 50, j: 4 }, pD: { ar: [2, 4, 0.5], ponta: 40, j: 8 } }],
      [2, { q: [0.02, 1.18, 0.16], qr: [-16, 34, 6], t: [-18, 32, 12], c: [-8, 0, 0], L: [96, 10, 0.88, 60, 10], R: [-6, 74, 0.94, 10, -80], sR: 20, pE: { ar: [4, -80, 0.96], ponta: 54, j: 4 }, pD: { ar: [2, -10, 0.54], ponta: 44, j: 8 } }],
      [2.5, { q: [0, 0.84, 0.05], qr: [6, -14, 0], t: [12, 8, 0], R: [-6, 20, 0.62, 30, 10], pE: [0.1, 0.3, 0, 6, 14], pD: [0.12, -0.26, 36, 20, 14] }], [3, {}]),
    // no ar: chute de calcanhar que rasga para baixo
    voadora: veste(VOADORA, {}, { ...ALTO }, { qr: [-8, 20, -10], t: [14, -4, 6], L: [50, 14, 0.76, 50, 30], R: [70, 6, 0.76, 50, 30], pD: { ar: [6, 34, 0.7], ponta: -20, j: 12 } }, { q: [0, 1, 0.08], qr: [-10, 40, -22], t: [6, -20, 12], L: [60, 20, 0.86, 50, 30], R: [96, 10, 0.9, 50, 30], pD: { ar: [0, -8, 0.985], ponta: -30, j: 6 } }, { q: [0, 1, 0.08], qr: [-6, 42, -22], t: [10, -20, 12], L: [64, 24, 0.86, 50, 30], R: [100, 14, 0.9, 50, 30], pD: { ar: [0, -22, 0.97], ponta: -30, j: 6 } }),
    // Queda do Sol — abre os braços lá em cima, junta uma bola de fogo nas mãos e desce com ela
    queda_sol: veste(MERGULHO, { membro: 'Ambos', chao: 2.2, arco: { incl: 1.5, de: 2.3, ate: -0.9, raio: 2, alto: 1.4 } }, { ...juntas(60, 20, 0.84, 60, 20), mL: 0.1, mR: 0.1 }, { q: [0, 1, 0], qr: [-14, 0, 0], t: [-22, 0, 0], c: [2, 0, 0], ...juntas(-100, 68, 0.9, 120, 20), mL: 0.2, mR: 0.2, sL: 16, sR: 16 }, { qr: [16, 0, 0], t: [4, 0, 0], ...juntas(-82, 70, 0.92, 116, 20), sL: 16, sR: 16 }, { q: [0.02, 0.5, 0.14], qr: [32, 0, 0], t: [46, 0, 0], ...juntas(-30, -56, 0.97, 44, 50) }, { q: [0.02, 0.45, 0.14], qr: [34, 0, 0], t: [50, 0, 0], ...juntas(-30, -62, 0.97, 44, 50) }, { ...juntas(-8, -50, 0.86, 50, 46) }),

    // Fornalha Viva — as correntes saem dos punhos, enrolam no rival e ele as recolhe num puxão
    agarrar: cena(0.76, { acerto: [0.233, 0.36], membro: 'Ambos', alvo: 'peito', correntes: true },
      [0, { q: [0, 0.84, -0.02], qr: [8, -30, 0], t: [14, 2, 0], ...juntas(30, -40, 0.6, 50, 40) }],
      [0.13, { q: [0, 0.8, -0.1], qr: [0, -44, 0], t: [-4, -18, 0], c: [-2, 10, 0], L: [70, 16, 0.86, 60, 30], R: [100, 20, 0.88, 60, 30], sL: 10, sR: 10, pE: [0.1, 0.26, 0, 4, 14], pD: [0.13, -0.3, 46, 6, 18] }],
      [0.235, { q: [0, 0.82, 0.18], qr: [14, 4, 0], t: [18, 10, 0], c: [-4, 0, 0], L: [2, 4, 0.985, 50, 70], R: [-6, 6, 0.985, 50, 70], mL: 0.1, mR: 0.1, sL: 14, sR: 14, pE: [0.09, 0.44, 2, 0, 16], pD: [0.1, -0.3, 16, 44, 4] }, 1],
      [0.4, { q: [0, 0.8, 0.02], qr: [2, -8, 0], t: [2, 0, 0], ...juntas(20, -14, 0.6, 60, 40), mL: 1, mR: 1, sL: 8, sR: 8, pE: [0.11, 0.36, 6, 0, 18], pD: [0.13, -0.28, 32, 10, 18] }], [0.76, {}]),
    // clinche de kickboxing: as correntes trazem o rival, as mãos prendem a nuca, dois joelhos em brasa e a fornalha do peito se abre: o fogo sai do próprio corpo
    arremessar: cena(1.26, { solta: 0.9, ruge: true },
      [0, { q: [0, 0.82, 0.12], qr: [10, 0, 0], t: [14, 0, 0], ...juntas(4, 4, 0.94, 50, 60), mL: 0.9, mR: 0.9, pE: [0.11, 0.4, 4, 0, 16], pD: [0.12, -0.28, 24, 30, 12] }],
      [0.15, { q: [0, 0.76, -0.12], qr: [-6, 0, 0], t: [-10, 0, 0], c: [2, 0, 0], ...juntas(48, -20, 0.6, 76, 40), mL: 1, mR: 1, sL: 14, sR: 14, pE: [0.12, 0.26, 8, 0, 20], pD: [0.14, -0.3, 34, 8, 20] }, 1],
      ...K.clinche(KB, 0.24, 0.33, NUCA), [0.45, { q: [0, 0.85, -0.02], qr: [6, -10, 0], t: [14, 4, 0], c: [6, 0, 0], ...NUCA, pE: [0.1, 0.26, 8, 0, 12], pD: [0.12, -0.3, 40, 18, 12] }],
      ...K.clinche(KB, 0.49, 0.58, NUCA, true),
      [0.74, { q: [0, 0.76, 0.02], qr: [6, 0, 0], t: [18, 0, 0], c: [10, 0, 0], ...juntas(-14, -6, 0.5, 70, 60), mL: 1, mR: 1, sL: 16, sR: 16, pE: [0.14, 0.3, 8, 0, 20], pD: [0.15, -0.24, 28, 14, 20] }],
      [0.9, { q: [0, 0.86, 0.1], qr: [-12, 0, 0], t: [-20, 0, 0], c: [-18, 0, 0], olho: 0.6, ...juntas(62, 12, 0.93, 60, 10, -20), mL: 0, mR: 0, sL: 18, sR: 18, pE: [0.15, 0.34, 8, 0, 16], pD: [0.16, -0.26, 28, 20, 14] }, 1],
      [1.04, { q: [0, 0.85, 0.08], qr: [-10, 0, 0], t: [-16, 0, 0], c: [-12, 0, 0], olho: 0.7, ...juntas(66, 4, 0.93, 60, 10, -20), mL: 0.05, mR: 0.05, sL: 14, sR: 14, pE: [0.15, 0.34, 8, 0, 17], pD: [0.16, -0.26, 28, 20, 14] }], [1.26, {}]),

    // CATÁSTROFE SOLAR — recua os braços (0 a 1); a bola cresce entre as palmas, ele a empurra e o feixe sai (1 a 2). Quem fere e desenha é `passoCanhao` (../lutador.js): as fases daqui casam com os quadros dele
    habilidade: fases({ membro: 'Ambos', forte: true, mira: false, ruge: true },
      [0, { q: [0, 0.84, 0], qr: [8, -14, 0], t: [14, 0, 0], ...juntas(6, -20, 0.56, 50, 40) }],
      [0.3, { q: [0, 0.9, -0.04], qr: [-6, -8, 0], t: [-14, 0, 0], c: [-14, 0, 0], olho: 0.6, ...juntas(86, 14, 0.92, 60, 0, -16), mL: 0.05, mR: 0.05, sL: 16, sR: 16, ...LARGO }],
      [0.86, { q: [0, 0.7, -0.14], qr: [6, -24, 0], t: [2, -20, 0], c: [-6, 20, 0], ...MANDIBULA(10, 0.5, 30), sL: 14, sR: 10, pE: [0.13, 0.34, 4, 0, 24], pD: [0.17, -0.34, 46, 4, 26] }],
      [1, { q: [0, 0.68, -0.17], qr: [4, -27, 0], t: [-4, -22, 0], c: [-4, 22, 0], ...MANDIBULA(15, 0.52, 42), sL: 16, sR: 12, pE: [0.13, 0.34, 4, 0, 24], pD: [0.17, -0.36, 46, 4, 28] }],
      [1.055, { q: [0, 0.74, 0.2], qr: [14, -4, 0], t: [16, 0, 0], c: [-10, 0, 0], ...MANDIBULA(-6, 0.95, 12), sL: 16, sR: 16, pE: [0.14, 0.5, 4, 0, 22], pD: [0.15, -0.38, 30, 26, 8] }, 1],
      ...[1.16, 1.28, 1.4, 1.52, 1.64, 1.76, 1.86].map((t, i) => [t, { q: [i % 2 ? 0.01 : -0.01, 0.73, 0.18 - i * 0.009], qr: [12, i % 2 ? -3 : -5, 0], t: [13, i % 2 ? 1 : -1, 0], c: [-9, 0, i % 2 ? 1.5 : -1.5], ...MANDIBULA(-6, 0.93 - (i % 2) * 0.02, 12), sL: 17, sR: 17, pE: [0.14, 0.5, 4, 0, 23], pD: [0.15, -0.38, 30, 24, 10] }]),
      [2, { q: [0, 0.76, 0.1], qr: [4, -6, 0], t: [2, 0, 0], c: [-6, 0, 0], ...MANDIBULA(4, 0.86, 22), sL: 16, sR: 16, pE: [0.14, 0.48, 4, 0, 18], pD: [0.15, -0.36, 32, 16, 14] }],
      [2.4, { q: [0, 0.8, 0.04], qr: [12, -16, 0], t: [20, 0, 0], c: [4, 0, 0], ...juntas(26, -46, 0.78, 50, 20), mL: 0.3, mR: 0.3, pE: [0.12, 0.38, 2, 0, 16], pD: [0.14, -0.3, 34, 10, 16] }], [3, {}]),

    // Barreira Pirotécnica — cruza os braços de magma na frente do rosto; as chamas e as cinzas giram em volta
    defesa: cena(Infinity, { anda: true, rapido: 48 }, [0, { q: [0, 0.79, -0.07], qr: [10, -14, 0], t: [16, 2, 0], c: [8, 4, 0], L: [-38, 20, 0.52, 34, 60], R: [-40, 12, 0.55, 34, 60], mL: 1, mR: 1, sL: 16, sR: 16, pE: [0.11, 0.24, 6, 0, 14], pD: [0.14, -0.25, 34, 8, 15] }]),
    // Deslocamento de Cinzas — o corpo se encolhe, some e volta abrindo os braços
    esquiva: cena(0.36, { solto: true, rapido: 60 },
      [0, { q: [0, 0.66, 0.08], qr: [30, -10, 0], t: [30, 0, 0], c: [-14, 0, 0], ...juntas(-10, -10, 0.5, 60, 50), pE: { ar: [4, -34, 0.66], ponta: 14, j: 8 }, pD: { ar: [172, -44, 0.9], ponta: 46, j: 6 } }],
      [0.2, { q: [0, 0.72, 0.04], qr: [18, -20, 0], t: [16, 4, 0], c: [-10, 0, 0], ...juntas(74, 6, 0.86, 60, 10), mL: 0.05, mR: 0.05, sL: 10, sR: 10, pE: [0.1, 0.34, 0, 0, 18], pD: [0.13, -0.32, 40, 34, 14] }], [0.36, { q: [0, 0.84, 0], qr: [10, -32, 0] }]),
    esquivaTras: cena(0.36, { solto: true, rapido: 60 },
      [0, { q: [0, 0.72, -0.08], qr: [6, -20, 0], t: [30, 4, 0], c: [-6, 0, 0], ...juntas(-10, -4, 0.5, 60, 50), pE: { ar: [2, -60, 0.86], ponta: 26 }, pD: { ar: [172, -60, 0.78], ponta: 34 } }],
      [0.2, { q: [0, 0.74, -0.04], qr: [10, -30, 0], t: [16, 6, 0], ...juntas(70, 2, 0.84, 60, 10), mL: 0.05, mR: 0.05, sL: 10, sR: 10, pE: [0.09, 0.34, -2, 0, 14], pD: [0.13, -0.32, 44, 20, 16] }], [0.36, { q: [0, 0.85, -0.02], qr: [8, -34, 0] }]),
    tombo: tombo({ dur: 1.26, rapido: 24, peso: 0.45, punho: 0.4, muda: { senta: { L: [10, -14, 0.66, 66, 40] } } },
      [0, { q: [0, 0.8, -0.1], qr: [-26, 0, 0], t: [-16, 8, 0], c: [-22, 6, 0], olho: 0, L: [46, 14, 0.84, 50, 10], R: [54, 0, 0.82, 50, 10], mL: 0.2, mR: 0.3, pE: { ar: [8, -52, 0.86], ponta: 12 }, pD: { ar: [8, -64, 0.8], ponta: 12 } }],
      [0.12, { q: [0, 0.45, -0.24], qr: [-61, 0, 0], t: [-6, 4, 0], c: [-2, 0, 0], olho: 0, L: [68, -8, 0.87, 40, 20], R: [74, -16, 0.86, 40, 20], fL: 1, fR: 1, mL: 0.2, mR: 0.3, pE: { ar: [8, 2, 0.88], ponta: 20, j: 6 }, pD: { ar: [10, -14, 0.8], ponta: 20, j: 6 } }],
      [0.22, { q: [0, 0.02, -0.22], qr: [-86, 0, 0], t: [4, 2, 0], c: [17, 0, 0], olho: 0, L: [82, -20, 0.92, 22, 60], R: [84, -28, 0.92, 22, 60], fL: 1, fR: 1, mL: 0.2, mR: 0.2, pE: { ar: [9, 38, 0.84], ponta: 26, j: 8 }, pD: { ar: [10, 26, 0.78], ponta: 24, j: 8 } }, 1]),

    // no menu vale a pose da folha (POSE, no modelo); esta é a de quem não tem o modelo pronto
    pose: cena(Infinity, { laco: [0, 4.4] }, ...[0, 2.2, 4.4].map((t, i) => [t, { q: [0, i % 2 ? 0.952 : 0.958, 0], qr: [-1, 4, 0], t: [i % 2 ? 0 : -3, 0, 0], c: [i % 2 ? 4 : 2, 0, 0], olho: 0.4, L: [36, i % 2 ? -62 : -61, 0.9, 58, 10, -8], R: [36, i % 2 ? -63 : -62, 0.9, 58, 16, -4], mL: 0.42, mR: 0.5, sL: i % 2 ? 1 : 5, sR: i % 2 ? 1 : 5, pE: [0.15, 0.03, 16, 0, 10], pD: [0.15, -0.02, 18, 0, 10] }])),
    // junta as mãos em concha, sopra a brasa e abre os braços: o fogo sobe com elas (o jorro está em `passoEfeitos`)
    vitoria: cena(Infinity, { laco: [1.3, 3.5], ruge: true },
      [0, { q: [0, 0.84, 0], qr: [10, -10, 0], t: [18, 0, 0], c: [12, 0, 0], olho: 0.3, ...juntas(-22, -14, 0.5, 60, 0), mL: 0.3, mR: 0.3, ...LARGO }],
      [0.5, { q: [0, 0.98, -0.02], qr: [-6, 4, 0], t: [-14, 2, 0], c: [-24, 0, 0], olho: 0, ...juntas(66, 38, 0.95, 50, -30, -20), mL: 0, mR: 0, sL: 16, sR: 16, ...LARGO }, 1],
      [1.3, { q: [0, 0.96, -0.02], qr: [-5, 4, 0], t: [-10, 2, 0], c: [-10, 0, 0], olho: 0, ...juntas(64, 14, 0.94, 50, -30, -16), mL: 0.05, mR: 0.05, sL: 12, sR: 12, ...LARGO }],
      [2.4, { q: [0, 0.952, -0.02], qr: [-4, 4, 0], t: [-8, 2, 0], c: [-6, 0, 0], olho: 0, ...juntas(63, 8, 0.93, 50, -30, -14), mL: 0.12, mR: 0.12, sL: 9, sR: 9, ...LARGO }],
      [3.5, { q: [0, 0.96, -0.02], qr: [-5, 4, 0], t: [-10, 2, 0], c: [-10, 0, 0], olho: 0, ...juntas(64, 14, 0.94, 50, -30, -16), mL: 0.05, mR: 0.05, sL: 12, sR: 12, ...LARGO }]),
    // provocação dele: pisa e o chão racha, ergue as mãos e o vulcão sobe atrás dele, fecha os punhos e a boca do vulcão ruge. O vulcão está em ../provocacoes/vulcao.js
    gesto_propria: cena(4.2, { aura: true, ruge: true },
      [0.24, { q: [0.03, 0.9, 0], qr: [2, 6, 0], t: [6, 0, 0], c: [4, 0, 0], olho: 0.4, ...juntas(40, -40, 0.78, 60, 30), sL: 6, sR: 6, pE: [0.15, 0.1, 14, 0, 12], pD: { ar: [12, -14, 0.5], ponta: 10, j: 14 } }],
      [0.42, { q: [0, 0.76, 0.02], qr: [14, 0, 0], t: [20, 0, 0], c: [6, 0, 0], olho: 0.2, ...juntas(50, -56, 0.86, 60, 30), pE: [0.18, 0.12, 16, 0, 18], pD: [0.2, 0.06, 26, 0, 20] }, 1],
      [0.8, { q: [0, 0.72, 0.02], qr: [18, 0, 0], t: [26, 0, 0], c: [12, 0, 0], olho: 0, ...juntas(34, -60, 0.88, 50, -40), mL: 0.1, mR: 0.1, pE: [0.18, 0.12, 16, 0, 20], pD: [0.2, -0.04, 26, 0, 20] }],
      [1.5, { q: [0, 0.94, -0.03], qr: [-5, 0, 0], t: [-10, 0, 0], c: [-18, 0, 0], olho: 0.2, ...juntas(58, 22, 0.9, 50, -60, -16), mL: 0.05, mR: 0.05, sL: 14, sR: 14, pE: [0.18, 0.1, 16, 0, 10], pD: [0.19, -0.08, 26, 0, 10] }],
      [1.9, { q: [0, 0.95, -0.03], qr: [-6, 0, 0], t: [-13, 0, 0], c: [-20, 0, 0], olho: 0.4, ...juntas(66, 40, 0.94, 50, -60, -16), mL: 0.05, mR: 0.05, sL: 18, sR: 18, pE: [0.18, 0.1, 16, 0, 9], pD: [0.19, -0.08, 26, 0, 9] }],
      [2.2, { q: [0, 0.82, 0.04], qr: [12, 0, 0], t: [16, 0, 0], c: [-12, 0, 0], olho: 1, ...juntas(56, -24, 0.8, 76, 50), mL: 1, mR: 1, sL: 16, sR: 16, pE: [0.2, 0.14, 18, 0, 18], pD: [0.2, -0.12, 28, 0, 18] }, 1],
      ...[2.5, 2.8, 3.1].map((t, i) => [t, { q: [i % 2 ? 0.008 : -0.008, 0.815, 0.04], qr: [12, 0, 0], t: [15 + i, 0, 0], c: [-14, 0, i % 2 ? 2 : -2], olho: 1, ...juntas(57, -23 + i, 0.8, 76, 50), mL: 1, mR: 1, sL: 17, sR: 17, pE: [0.2, 0.14, 18, 0, 18], pD: [0.2, -0.12, 28, 0, 18] }]),
      [3.6, { q: [0, 0.92, 0], qr: [0, -10, 0], t: [2, 4, 0], c: [-6, 4, 0], olho: 1, L: [30, -58, 0.84, 50, 20], R: [10, -8, 0.8, 40, -70], mL: 0.6, mR: 0.05, sL: 6, sR: 6, ...LARGO }],
      [3.85, { q: [0, 0.925, 0], qr: [0, -10, 0], t: [1, 4, 0], c: [-8, 4, 0], olho: 1, L: [30, -58, 0.84, 50, 20], R: [8, -4, 0.8, 40, -70], mL: 0.6, mR: 0.7, sL: 6, sR: 6, ...LARGO }], [4.2, {}]),
  },
};
