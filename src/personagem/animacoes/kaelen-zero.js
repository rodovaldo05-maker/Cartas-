// ZERO — a forma de gelo do Kaelen. Sambo de combate em cima de patins: a mão de ferro vai na frente, mede e segura; a de gelo vem de trás com o peso, e quase tudo termina tirando a perna do rival.
// Ele não pisa, desliza: passo comprido e rente, o corpo baixo pendendo de um lado para o outro, os braços soltos de patinador. Entre um golpe e outro ele nunca freia de todo.
// Aqui o pé esquerdo vai à frente, ao contrário da base: as técnicas de tecnicas.js entram sem virar.
import { fases, cena, veste, bracosDeCorrida, VOADORA, MERGULHO, GESTOS_ } from './comum.js';
import { I } from '../motor.js';
import * as K from './tecnicas.js';
import { vive } from './vivos.js';
import base from './kaelen.js';

const TAU = Math.PI * 2, sen = (x) => Math.sin(x * TAU), liso = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const soma = (c, k, o) => { for (const n in o) c[I[n]] += o[n] * k; };
const vez = (t, cada, dur, atraso = 0, sobe = 0.3) => { const u = ((((t + atraso) % cada) + cada) % cada) / dur; return u >= 1 ? 0 : u < sobe ? liso(u / sobe) : 1 - liso((u - sobe) / (1 - sobe)); };

const PES = { pE: [0.13, 0.33, 4, 6, 12], pD: [0.15, -0.28, 34, 14, 14] };
/** Base aberta e baixa: a de ferro estendida à frente, a de gelo recolhida junto da costela, armada. */
const GUARDA = { q: [0, 0.83, -0.02], qr: [6, -28, 0], t: [14, 6, 0], c: [2, 4, 0], L: [6, 2, 0.66, 40, 46], dL: 'pistao', sL: 3, R: [6, -12, 0.5, 40, 34], dR: 'gelada', sR: 4, ...PES };
const DE_PE = { q: [0.012, 0.955, 0], qr: [1, 6, -1], t: [4, -6, 2], c: [6, 0, -2], olho: 0.8, L: [26, -70, 0.92, 44, 20], dL: 'pistao', sL: 0, R: [30, -68, 0.9, 50, 18], dR: 'gelada', sR: 4, pE: [0.13, 0.07, 12, 0, 6], pD: [0.13, -0.07, 26, 0, 8] };
const KZ = { h: 0.83, z: 0.37, x: 0.1, i: 7, t: 13, E: { L: [2, 5, 0.6, 34, 42], sL: 5, dL: 'fecho' }, D: { R: [0, 0, 0.5, 32, 34], sR: 5, dR: 'gelada' }, aE: [4, 6, 0.48, 24, 26], aD: [6, -4, 0.44, 32, 24], fE: { mL: 1 }, fD: { mR: 1 } };
/** Nos chutes os braços abrem, como quem se equilibra no gelo. */
const KE = { ...KZ, E: { L: [44, -4, 0.8, 50, 34], dL: 'pistao', sL: 6 }, D: { R: [58, -14, 0.8, 54, 28], dR: 'gelada', sR: 6 } };
/** A de gelo erguida na frente do rosto, o antebraço em pé; a de ferro calça por baixo. */
const PAREDE = { R: [-16, 24, 0.5, 40, 66], mR: 1, sR: 12, L: [-14, -14, 0.48, 46, 40], dL: 'pistao', sL: 6 };
const ABERTOS = { L: [64, -20, 0.92, 56, 20], dL: 'pistao', sL: 6, R: [84, -8, 0.94, 60, 10], dR: 'gelada', sR: 8 };

/** Em guarda: o peso escorre devagar de um pé para o outro e o corpo inteiro vai atrás, sem um tranco. De vez em quando a mão de gelo abre, estala e fecha. */
const patina = (c, t, k) => {
  const f = t * 0.52, b = sen(f), a = sen(f + 0.25), m = sen(f - 0.12), j = vez(t, 5.1, 0.7, 1.4, 0.34), n = vez(t, 6.7, 0.9, 3.6, 0.4), r = 0.5 + 0.5 * sen(t * 0.31);
  soma(c, k, { qx: 0.062 * b, qz: 0.03 * a + 0.06 * j, qy: -0.016 * Math.abs(a) - 0.02 * j, qt: -3.4 * b, tt: -2.6 * m, tg: 3.4 * a - 5 * j, ti: -1.6 * r + 2 * j, hg: -2.4 * a + 3 * j, ht: 2.6 * b, hi: 1 * r,
    Ep: 5 * Math.max(0, -b), Dp: 7 * Math.max(0, b), Lr: 0.03 * a + 0.12 * j, Laz: 5 * m, Lel: 3 * a - 3 * j, Raz: -5 * m + 10 * n, Rel: 3.4 * b + 6 * n, Rr: 0.07 * n, Rs: 1.8 * r + 6 * n, Ls: 1.6 * r });
};
const descanso = (c, t, k) => { const r = 0.5 + 0.5 * sen(t * 0.2), o = sen(t * 0.09), w = vez(t, 6, 1.6, 2, 0.4); soma(c, k, { ti: -2.4 * r, hi: 1.4 * r, qy: 0.006 * r, qx: 0.02 * o, qt: -1.2 * o, tt: 1.3 * o, Ls: 2 * r, Rs: 2.6 * r + 6 * w, Rel: 5 * w, Rg: 20 * w, Raz: 5 * w, hg: -8 * w + 5 * sen(t * 0.055), Lel: 1.4 * r }); };

export default {
  massa: 1.15, sobra: 0.8, mola: [3, 0.5], passoT: 0.2, passoAlto: 0.05,
  formas: { ...base.formas, gelada: { Index: [40, 52, 30, 6], Middle: [46, 58, 34, 1], Ring: [52, 62, 36, -4], Pinky: [56, 64, 36, -9], Thumb: [12, 26, 22, -24] } },
  /** A mão de gelo mexe aos estalos: anda um dedo, para, anda outro. */
  vida: { ...base.vida, gelada: (t, f, o) => { const u = t * 0.36 - f * 0.7, v = u - Math.floor(u), b = v < 0.1 ? liso(v / 0.1) : v < 0.4 ? 1 : v < 0.52 ? 1 - liso((v - 0.4) / 0.12) : 0; return (b * 26 - 9) * (o.qual === 'Thumb' ? 0.35 : o.junta ? 0.9 : 0.7); } },
  guarda: GUARDA, parado: DE_PE, respira: vive(descanso, patina),
  // o passo do patinador: comprido, rente ao chão, sem quicar, com o quadril indo de um lado para o outro
  passada: { curta: 1.7, longa: 4.1, desliza: 1.55, apoio: 0.32, alto: 0.1, quica: 0.012, voo: 0, rebola: 0.075, quadril: 9, gira: 15, tronco: 27, agacha: 0.835, base: 0.085, calcanhar: 3, joelho: 10, rente: 0.35, anda: { base: 0.075, agacha: 0.92, rebola: 0.055, gira: 8, calcanhar: 4, joelho: 8, alto: 0.025, sobe: 0.006 }, ronda: { base: 0.09, agacha: 0.87, rebola: 0.06, joelho: 12, alto: 0.02 },
    bracos: bracosDeCorrida({ anda: [{ a: -26, f: 14, o: 20, i: 8, m: 0.4 }, { a: 28, f: 26, o: 16, i: 14, m: 0.4 }], corre: [{ a: -64, f: 24, o: 30, i: 4, m: 0.5, s: 3 }, { a: 52, f: 58, o: 16, i: 34, m: 0.6, s: 4 }], guarda: 2.6 }) },
  sobe: { ...ABERTOS, pE: { ar: [6, -32, 0.62], ponta: 26, j: 8 }, pD: { ar: [170, -72, 0.84], ponta: 40 } }, desce: { L: [54, 6, 0.86, 60, 30], dL: 'pistao', R: [66, 16, 0.88, 60, 26], dR: 'gelada', pE: { ar: [4, -60, 0.82], ponta: 14 }, pD: { ar: [174, -82, 0.84], ponta: 20 } },
  acoes: {
    ...Object.fromEntries(['gesto_chamar', 'gesto_peito', 'gesto_reverencia', 'gesto_gargalhada', 'gesto_pescoco'].map((n) => [n, GESTOS_[n]])), tombo: base.acoes.tombo, gesto_propria: base.acoes.gesto_propria, vitoria: base.acoes.vitoria,
    // ---------- mãos ----------
    jab: K.jab(KZ, { op: { ferro: true } }), direto: K.direto(KZ, { 2: { sR: 22 } }), gancho: K.gancho(KZ, { op: { perto: 0.18, ferro: true } }),
    // Casting: o ombro joga o braço de gelo por cima, como quem lança uma rede, e o corpo cai atrás dele
    sobremao: K.sobremao(KZ), uper: K.uper(KZ, { op: { perto: 0.16 } }), cotovelo: K.cotovelada(KZ, { op: { perto: 0.24 } }),
    // Marreta: o bloco inteiro sobe por trás da cabeça e desce no chão, com o rival no meio
    marreta: K.martelo(KZ, { op: { chao: 1.2 }, 1: { q: [-0.01, 0.94, -0.08], t: [-10, -18, 6], R: [36, 82, 0.82, 54, 0], sR: 22, L: [6, 2, 0.8, 34, 50], dL: 'leque' }, 2: { q: [0.03, 0.7, 0.2], t: [24, 26, 0] }, 3: { q: [0.04, 0.58, 0.22], t: [36, 30, 0] } }),
    // ---------- pernas ----------
    baixo: K.circular(KE, { el: -30, op: { arco: { incl: 0.3, de: -2, ate: 1.2, raio: 1.6, alto: 0.75 } } }), alto: K.circular(KE, { el: 36, op: { forte: true } }), lado: K.daFrente(K.circular(KE, { el: 8 }), GUARDA),
    volta: K.armada(KE), costas: K.costas(KE), teep: K.teep(KE), voa: K.voaLateral({ ...KE, h: 0.95 }),
    joelho: K.joelhada(KZ, { op: { perto: 0.26, forte: true }, maos: { dL: 'prende', dR: 'aberta' } }),
    // Rasteira rodada — a mão de ferro no chão, e a perna varre o que estiver em pé
    rasteira: K.rasteira({ ...KE, E: { L: [60, 0, 0.8, 60, 40], dL: 'pistao' }, D: { R: [70, 4, 0.86, 60, 40], dR: 'gelada' } }),
    // Carrinho — senta no próprio embalo, escorrega na mão de ferro e leva os dois pés dele com a sola
    carrinho: fases({ membro: 'Pe', lado: 'Right', alvo: 'perna', forte: true, solto: true, mira: false, reto: true, arco: { incl: 0.05, de: -1.3, ate: 1, raio: 1.8, alto: 0.25 } },
      [0, { q: [0, 0.74, 0.02], qr: [14, -10, 0], t: [22, 6, 0], ...ABERTOS, pE: [0.1, 0.36, 0, 4, 14], pD: [0.13, -0.34, 40, 30, 10] }],
      [0.6, { q: [0.03, 0.46, -0.04], qr: [-14, 30, -8], t: [18, 6, -4], c: [4, -10, 4], L: { chao: [0.44, -0.24], c: 40 }, dL: 'pistao', R: [58, 26, 0.86, 60, 20], dR: 'gelada', sR: 6, pE: { ar: [20, -40, 0.62], ponta: 6, j: 34 }, pD: { ar: [4, -30, 0.86], ponta: -6, j: 6 } }],
      [1, { q: [0.03, 0.27, -0.06], qr: [-34, 38, -10], t: [22, 2, -6], c: [16, -12, 4], L: { chao: [0.46, -0.32], c: 40 }, dL: 'pistao', R: [50, 40, 0.88, 60, 20], dR: 'gelada', sR: 8, pE: { ar: [26, -16, 0.56], ponta: 4, j: 46 }, pD: { ar: [0, -9, 0.985], ponta: -14, j: 4 } }, 1],
      [2, { q: [0.03, 0.26, -0.05], qr: [-32, 42, -10], t: [24, -4, -6], c: [14, -12, 4], L: { chao: [0.46, -0.32], c: 40 }, dL: 'pistao', R: [56, 36, 0.88, 60, 20], dR: 'gelada', sR: 8, pE: { ar: [26, -18, 0.56], ponta: 4, j: 46 }, pD: { ar: [8, -8, 0.97], ponta: -12, j: 4 } }],
      [2.45, { q: [-0.02, 0.5, 0.02], qr: [10, 4, 0], t: [26, 0, 0], L: { chao: [0.38, 0.05], c: 40 }, dL: 'pistao', R: [44, -20, 0.74, 54, 30], dR: 'gelada', pE: [0.12, 0.22, 4, 10, 20], pD: [0.14, -0.3, 42, 26, 18] }], [3, {}]),
    // ---------- no ar ----------
    voadora: veste(VOADORA, {}, { ...ABERTOS }, { ...ABERTOS }, { ...ABERTOS }, { ...ABERTOS }),
    estaca: veste(MERGULHO, { chao: 1.9 }, { dL: 'pistao' }, { dL: 'leque' }, { dL: 'leque' }, { dL: 'leque' }, { dL: 'leque' }, { dL: 'pistao' }),
    chuteQueda: veste(VOADORA, { alvo: 'cabeca', forte: true, mergulha: true, arco: { incl: 1.2, de: 1.6, ate: -0.6, raio: 1.7, alto: 1.4 } }, { ...ABERTOS }, { qr: [-12, 14, -12], ...ABERTOS, pD: { ar: [12, 40, 0.8], ponta: 0, j: 10 } }, { q: [0, 0.94, 0.1], qr: [-6, 40, -24], t: [12, -20, 14], ...ABERTOS, pD: { ar: [0, -14, 0.985], ponta: 10, j: 6 } }, { q: [0, 0.84, 0.12], qr: [6, 34, -16], t: [18, -16, 10], ...ABERTOS, pD: { ar: [0, -40, 0.96], ponta: 10, j: 6 } }, { q: [0, 0.8, 0.05] }),

    // ---------- Lança de Geada ----------
    // afunda sobre a perna de trás, a mão de gelo vai lá para trás e raspa o chão; o corpo inteiro escorrega para a frente e ela sai por baixo, como quem lança uma pedra no lago
    habilidade: fases({ membro: 'Right', forte: true, mira: false, rapido: 34, arco: { incl: 1.42, de: -2.5, ate: -0.4, raio: 1.55, alto: 0.95 } },
      [0, { q: [0, 0.8, -0.05], qr: [8, -34, 0], t: [14, 2, 0], c: [0, 6, 0], L: [2, 8, 0.8, 40, 50], dL: 'leque', sL: 6, R: [60, -40, 0.7, 60, 10], dR: 'aberta' }],
      [0.42, { q: [-0.03, 0.62, -0.13], qr: [14, -56, -4], t: [22, -14, -6], c: [-8, 18, 2], L: [0, 6, 0.92, 44, 60], dL: 'leque', sL: 10, R: [138, -36, 0.95, 70, -30], dR: 'aberta', sR: 8, pE: [0.12, 0.4, 0, 0, 10], pD: [0.17, -0.3, 44, 0, 26] }],
      [0.76, { q: [-0.03, 0.55, -0.12], qr: [18, -60, -5], t: [27, -18, -7], c: [-12, 20, 2], L: [-2, 4, 0.94, 44, 60], dL: 'leque', sL: 10, R: [150, -46, 0.985, 70, -30], dR: 'garra', sR: 6, pE: [0.12, 0.42, 0, 0, 10], pD: [0.17, -0.3, 46, 0, 28] }],
      [1, { q: [0.03, 0.56, 0.2], qr: [22, 10, 2], t: [28, 22, 8], c: [-16, -10, 2], L: [84, -26, 0.9, 60, 10], dL: 'pistao', R: [-2, -46, 0.985, 50, 40], dR: 'palma', sR: 14, pE: [0.12, 0.54, 0, 0, 20], pD: [0.14, -0.44, 20, 46, 4] }, 1],
      [1.6, { q: [0.04, 0.62, 0.24], qr: [14, 26, 4], t: [18, 32, 8], c: [-8, -16, 2], L: [104, -20, 0.92, 60, 0], dL: 'pistao', R: [-12, 6, 0.96, 50, 70], dR: 'aberta', sR: 18, pE: [0.12, 0.56, 0, 0, 18], pD: [0.13, -0.46, 14, 54, 0] }],
      [2, { q: [0.04, 0.64, 0.24], qr: [11, 30, 4], t: [14, 34, 8], c: [-4, -18, 2], L: [106, -22, 0.92, 60, 0], dL: 'pistao', R: [-14, 18, 0.94, 50, 74], dR: 'aberta', sR: 16, pE: [0.12, 0.56, 0, 0, 16], pD: [0.13, -0.46, 12, 56, 0] }],
      [2.45, { q: [0.01, 0.78, 0.09], qr: [8, -4, 0], t: [14, 16, 2], L: [50, -16, 0.76, 50, 30], dL: 'pistao', R: [10, -6, 0.62, 44, 40], dR: 'gelada', pE: [0.13, 0.42, 2, 0, 12], pD: [0.15, -0.34, 28, 28, 8] }], [3, {}]),

    // ---------- Chave de Gelo ----------
    // a de ferro procura o pulso, a de gelo, o ombro
    agarrar: fases({ membro: 'Right', alvo: 'peito' },
      [0, { q: [0, 0.82, -0.04], qr: [7, -30, 0], t: [14, 0, 0], L: [14, 4, 0.66, 44, 44], dL: 'leque', R: [22, 0, 0.6, 50, 36], dR: 'aberta' }],
      [0.6, { q: [0, 0.76, 0.02], qr: [9, -14, 0], t: [16, 2, 0], L: [14, -2, 0.84, 46, 56], dL: 'leque', sL: 8, R: [30, 12, 0.76, 60, 60], dR: 'aberta', sR: 10, pE: [0.12, 0.46, 0, 0, 14, 0.015], pD: [0.15, -0.3, 34, 22, 10] }],
      [1, { q: [0.01, 0.75, 0.04], qr: [8, 12, 0], t: [14, 10, 2], c: [-2, -4, 0], L: [2, -8, 0.93, 50, 62], dL: 'leque', sL: 10, R: [-2, 10, 0.97, 60, 84], dR: 'aberta', sR: 16, pE: [0.12, 0.5, 0, 0, 16], pD: [0.14, -0.36, 24, 40, 4] }, 1],
      [2, { q: [0.01, 0.75, 0.05], qr: [8, 16, 0], t: [14, 12, 2], c: [-2, -6, 0], L: [-2, -12, 0.9, 50, 62], dL: 'prende', sL: 8, R: [-6, 8, 0.94, 60, 84], dR: 'prende', sR: 14, pE: [0.12, 0.5, 0, 0, 16], pD: [0.14, -0.36, 24, 40, 4] }],
      [2.5, { q: [0, 0.81, 0.03], qr: [7, -14, 0], t: [14, 4, 0], L: [4, 2, 0.66, 44, 48], dL: 'pistao', R: [6, -8, 0.56, 44, 40], dR: 'gelada' }], [3, {}]),
    // o gelo sobe da mão dele pelo braço do outro; quando chega ao ombro, um passo por fora, a perna de trás passa por trás das dele e o corpo todo gira para baixo
    arremessar: cena(1.28, { solta: 0.86, membro: 'Right' },
      [0, { q: [0, 0.8, 0.08], qr: [8, 10, 0], t: [13, 8, 0], c: [-2, -4, 0], L: [2, -8, 0.88, 56, 66], dL: 'prende', sL: 8, R: [2, 10, 0.9, 60, 80], dR: 'prende', sR: 12, pE: [0.12, 0.44, 0, 0, 12], pD: [0.14, -0.32, 28, 30, 8] }],
      [0.16, { q: [-0.01, 0.78, 0.0], qr: [6, -6, 0], t: [8, -8, -2], c: [2, 6, 0], L: [8, -6, 0.72, 62, 60], dL: 'prende', sL: 8, R: [12, 12, 0.8, 62, 76], dR: 'prende', sR: 12, pE: [0.12, 0.42, 0, 0, 12], pD: [0.15, -0.34, 34, 20, 12] }, 1],
      [0.48, { q: [-0.01, 0.77, -0.01], qr: [6, -10, 0], t: [8, -10, -2], c: [8, 8, 2], olho: 0.6, L: [8, -8, 0.7, 62, 60], dL: 'prende', sL: 10, R: [12, 12, 0.79, 62, 76], dR: 'prende', sR: 16, pE: [0.12, 0.42, 0, 0, 12], pD: [0.15, -0.34, 34, 20, 12] }],
      [0.64, { q: [0.05, 0.8, 0.16], qr: [6, 4, 4], t: [10, 4, 4], c: [0, 0, 0], L: [10, -10, 0.72, 62, 58], dL: 'prende', sL: 8, R: [0, 16, 0.84, 62, 80], dR: 'prende', sR: 14, pE: [0.16, 0.5, 8, 0, 16], pD: { ar: [14, -52, 0.9], ponta: 14, j: 12 } }],
      [0.76, { q: [0.05, 0.76, 0.2], qr: [14, 26, 8], t: [20, 20, 8], c: [-6, -8, 0], L: [24, -22, 0.7, 62, 50], dL: 'prende', sL: 6, R: [-14, 2, 0.88, 62, 84], dR: 'prende', sR: 14, pE: [0.16, 0.5, 14, 0, 18], pD: { ar: [172, -42, 0.94], ponta: 40, j: 4 } }],
      [0.86, { q: [0.05, 0.66, 0.2], qr: [24, 38, 8], t: [34, 26, 8], c: [-12, -10, 0], L: [30, -44, 0.76, 60, 40], dL: 'prende', sL: 4, R: [-16, -40, 0.93, 60, 80], dR: 'palma', sR: 12, pE: [0.16, 0.48, 20, 0, 22], pD: { ar: [170, -30, 0.95], ponta: 46, j: 4 } }, 1],
      [1.02, { q: [0.04, 0.66, 0.16], qr: [20, 34, 4], t: [30, 22, 6], c: [-8, -8, 0], L: [50, -40, 0.8, 60, 30], dL: 'leque', R: [-8, -44, 0.92, 60, 70], dR: 'aberta', sR: 10, pE: [0.15, 0.46, 16, 0, 22], pD: [0.16, -0.36, 24, 50, 8] }], [1.28, {}]),

    // ---------- defesa ----------
    defesa: cena(Infinity, { anda: true, rapido: 40 }, [0, { q: [0, 0.79, -0.06], qr: [8, -6, 0], t: [17, -6, 0], c: [8, 2, 0], ...PAREDE }]),
    tapa: cena(0.42, { leve: true, anda: true, rapido: 55 }, [0, { ...PAREDE, q: [0, 0.8, -0.03], qr: [7, -6, 0], t: [14, -6, 0] }], [0.07, { ...PAREDE, q: [0, 0.8, 0.03], qr: [6, 8, 0], t: [12, 12, 2], c: [4, -8, 0], R: [22, 20, 0.62, 48, 100], sR: 14 }, 1], [0.22, { ...PAREDE, q: [0, 0.82, 0], qr: [6, -10, 0], t: [13, 4, 0], R: [20, 6, 0.56, 46, 60], dR: 'gelada' }], [0.42, {}]),
    // deslizada: um empurrão só e o corpo vai, agachado, de braços abertos, numa perna
    esquiva: cena(0.4, { solto: true, rapido: 34 },
      [0, { q: [0.03, 0.62, 0.08], qr: [22, -12, 6], t: [26, 8, 6], c: [-14, 0, -4], L: [40, -18, 0.86, 56, 30], dL: 'pistao', R: [124, -14, 0.94, 60, 0], dR: 'gelada', pE: [0.09, 0.3, 4, 0, 18], pD: { ar: [168, -34, 0.95], ponta: 40, j: 8 } }],
      [0.24, { q: [0.03, 0.6, 0.07], qr: [22, -16, 7], t: [27, 10, 6], c: [-14, 0, -4], L: [54, -14, 0.88, 56, 24], dL: 'pistao', R: [112, -10, 0.94, 60, 0], dR: 'gelada', pE: [0.09, 0.3, 6, 0, 20], pD: { ar: [164, -30, 0.95], ponta: 42, j: 8 } }], [0.4, { ...GUARDA, q: [0, 0.79, 0.02] }]),
    esquivaTras: cena(0.4, { solto: true, rapido: 34 },
      [0, { q: [0, 0.68, -0.1], qr: [-4, -26, 0], t: [12, 10, 0], c: [6, 4, 0], L: [20, 2, 0.84, 50, 44], dL: 'leque', R: [70, -10, 0.86, 56, 20], dR: 'gelada', pE: { ar: [4, -42, 0.95], ponta: -4, j: 8 }, pD: [0.12, -0.12, 30, 0, 20] }],
      [0.24, { q: [0, 0.7, -0.08], qr: [0, -28, 0], t: [14, 10, 0], c: [4, 4, 0], L: [14, 2, 0.78, 46, 44], dL: 'leque', R: [54, -12, 0.78, 54, 26], dR: 'gelada', pE: [0.13, 0.46, -8, 0, 8], pD: [0.13, -0.2, 34, 4, 18] }], [0.4, { ...GUARDA, q: [0, 0.8, -0.03] }]),

    // ---------- entrar na forma e sair dela ----------
    // o corpo novo se abre de uma vez: peito para fora, os dois braços jogados para baixo, e a guarda fecha
    surge: cena(0.46, { leve: true, anda: true, rapido: 60 },
      [0, { q: [0, 0.78, -0.02], qr: [10, -14, 0], t: [22, 0, 0], c: [14, 0, 0], L: [-20, -30, 0.5, 50, 40], mL: 1, sL: 14, R: [-24, -24, 0.52, 50, 40], mR: 1, sR: 14, ...PES }],
      [0.11, { q: [0, 0.86, 0.02], qr: [-6, -20, 0], t: [-14, 0, 0], c: [-10, 0, 0], L: [70, -34, 0.95, 60, 0], dL: 'leque', sL: 6, R: [78, -30, 0.96, 60, 0], dR: 'garra', sR: 8, ...PES }, 1],
      [0.26, { q: [0, 0.83, 0], qr: [-2, -24, 0], t: [-6, 4, 0], c: [-4, 2, 0], L: [60, -36, 0.92, 60, 8], dL: 'leque', R: [68, -32, 0.94, 60, 6], dR: 'garra', sR: 6, ...PES }], [0.46, {}]),
    // aperta o botão do pulso de ferro
    desliga: cena(0.3, { rapido: 50, toca: [[0.02, 0.3, 'Right', 'LeftHand', [0.02, 0.05, 0.03]]] },
      [0, { q: [0, 0.86, -0.03], qr: [4, -14, 0], t: [10, 0, 0], c: [12, 6, 0], olho: 0.5, L: [-8, -10, 0.52, 50, 10], dL: 'fecho', sL: 6, R: [-30, -10, 0.56, 50, 30], dR: 'aponta', sR: 6 }],
      [0.1, { q: [0, 0.85, -0.04], qr: [4, -14, 0], t: [13, 0, 0], c: [16, 8, 0], olho: 0.3, L: [-10, -10, 0.5, 50, 0], mL: 1, sL: 8, R: [-34, -8, 0.54, 50, 30], dR: 'aponta', sR: 8 }, 1], [0.3, { q: [0, 0.86, -0.02], t: [8, 0, 0], c: [6, 4, 0], L: [0, -14, 0.56, 46, 20], dL: 'pistao', R: [-10, -14, 0.56, 46, 30], dR: 'aponta' }]),
  },
};
