// ESPECTRO — a forma de intangibilidade do Kaelen. Pencak silat: entra por dentro do golpe do outro, corta com a mão aberta, engancha com a garra e fecha com o cotovelo ou tirando a perna.
// Ele não pisa. O corpo inteiro paira um palmo acima do piso, com a ponta dos pés para baixo, e anda deitado no ar, com as pernas soltas para trás (`paira` e `planeio`, no motor). A garra de ferro vai na frente, baixa; a outra mão espera aberta junto do peito.
// O pé esquerdo está à frente: as técnicas de tecnicas.js entram sem virar.
import { fases, cena, veste, bracosDeCorrida, VOADORA, MERGULHO, GESTOS_ } from './comum.js';
import { I } from '../motor.js';
import * as K from './tecnicas.js';
import { vive } from './vivos.js';
import base from './kaelen.js';

const TAU = Math.PI * 2, sen = (x) => Math.sin(x * TAU), liso = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const soma = (c, k, o) => { for (const n in o) c[I[n]] += o[n] * k; };
const vez = (t, cada, dur, atraso = 0, sobe = 0.3) => { const u = ((((t + atraso) % cada) + cada) % cada) / dur; return u >= 1 ? 0 : u < sobe ? liso(u / sobe) : 1 - liso((u - sobe) / (1 - sobe)); };

const PES = { pE: [0.05, 0.17, 6, 0, 14], pD: [0.07, -0.2, 22, 14, 10] };
/** De lado, o ombro de ferro à frente e a cabeça baixa: a garra pende diante da cintura, a mão de trás aberta na altura da garganta. */
const GUARDA = { q: [0, 0.9, -0.01], qr: [5, -30, 0], t: [15, 2, 0], c: [4, 6, 0], L: [8, -18, 0.66, 44, 62], dL: 'garra', sL: 2, R: [-4, -2, 0.5, 46, 70], dR: 'fina', sR: 5, ...PES };
const DE_PE = { q: [0, 0.96, 0], qr: [1, -8, 0], t: [7, 2, 0], c: [8, 0, 0], olho: 0.8, L: [30, -66, 0.94, 40, 40], dL: 'garra', sL: 0, R: [30, -68, 0.94, 40, 40], dR: 'fina', sR: 0, pE: [0.04, 0.05, 6, 0, 6], pD: [0.05, -0.08, 14, 10, 8] };
const KE = { h: 0.89, z: 0.32, x: 0.05, i: 7, t: 13, E: { L: [10, -14, 0.58, 44, 60], dL: 'garra', sL: 4 }, D: { R: [-6, -2, 0.48, 46, 70], dR: 'fina', sR: 5 }, aE: [10, -4, 0.5, 40, 60], aD: [4, 0, 0.44, 44, 70], fE: { dL: 'garra' }, fD: { dR: 'fina' } };
/** Nos chutes os braços ficam para trás, soltos, como panos. */
const KP = { ...KE, h: 0.92, E: { L: [58, -26, 0.86, 50, 40], dL: 'garra', sL: 4 }, D: { R: [70, -26, 0.88, 54, 36], dR: 'fina', sR: 4 } };
/** Os antebraços cruzados e abertos diante do rosto: não seguram a pancada, mostram por onde ela passa. */
const VULTO = { L: [-22, 12, 0.56, 40, 90], dL: 'garra', sL: 10, R: [-26, 26, 0.54, 44, 90], dR: 'aberta', sR: 10 };
const ATRAS = { L: [128, -44, 0.92, 50, 20], dL: 'garra', sL: 4, R: [134, -42, 0.92, 52, 20], dR: 'fina', sR: 4 };
const garras = (az, el, r, c = 44, g = 60) => ({ L: [az, el, r, c, g], R: [az, el, r, c, g], dL: 'garra', dR: 'tigre' });

/** Em guarda: ele sobe e desce no ar como quem respira debaixo d'água, a bacia escorre de lado e o resto chega depois. De vez em quando os dedos de ferro se abrem um a um, ou a cabeça pende e volta. */
const pairando = (c, t, k) => {
  const f = t * 0.34, b = sen(f), a = sen(f - 0.16), d = sen(f * 2 + 0.1), j = vez(t, 5.7, 1.1, 1.8, 0.4), n = vez(t, 7.3, 1.4, 4.1, 0.35);
  soma(c, k, { qy: 0.026 * d, qx: 0.05 * b, qz: 0.03 * sen(f * 0.5) + 0.04 * j, qt: -2.4 * b, tt: -2 * a, tg: 3.4 * a - 4 * j, ti: 1.8 * d + 2.4 * j, hg: -2.6 * a, ht: 1.6 * a + 11 * n, hi: -1.4 * d,
    Ez: -0.03 * b, Dz: 0.035 * a, Ep: 5 * d, Dp: -6 * d, Dy: 0.02 + 0.02 * a, Laz: 5 * a - 8 * j, Lel: 3.4 * d + 9 * j, Lr: 0.03 * a + 0.08 * j, Raz: -4 * a, Rel: -3 * d, Rr: 0.02 * d, Ls: 1.6 * d + 4 * j, Rs: -1.4 * d });
};
const descanso = (c, t, k) => { const d = sen(t * 0.26), o = sen(t * 0.11), n = vez(t, 6.4, 1.8, 2, 0.4); soma(c, k, { qy: 0.022 * d, qx: 0.022 * o, qt: -1.2 * o, tt: 1.2 * o, ti: 1.2 * d, hi: -1 * d, ht: 9 * n, hg: 6 * sen(t * 0.06), Lel: 2.4 * d, Rel: 2 * sen(t * 0.26 - 0.1), Dz: 0.03 * d, Ep: 4 * d, Dp: -4 * d }); };

/** A mão que corta de fora para dentro, com o corpo indo junto. */
const rasgo = (op = {}) => fases({ membro: 'Ambos', alvo: 'cabeca', forte: true, garra: true, chao: 0, arco: { incl: 1.1, de: 2, ate: -0.8, raio: 1.8, alto: 1.45 }, ...op },
  [0, { q: [0, 0.88, -0.05], qr: [8, -10, 0], t: [16, 0, 0], ...garras(20, -10, 0.56) }],
  [0.6, { q: [0, 1.0, -0.12], qr: [-10, -6, 0], t: [-22, 0, 0], c: [10, 0, 0], ...garras(34, 72, 0.86, 60, 50), sL: 18, sR: 18, pE: [0.05, 0.16, 6, 14, 6], pD: [0.06, -0.24, 16, 40, 6] }],
  [1, { q: [0, 0.8, 0.24], qr: [20, 0, 0], t: [28, 0, 0], c: [-14, 0, 0], ...garras(-16, 0, 0.95, 50, 80), sL: 10, sR: 10, pE: [0.05, 0.4, 4, 0, 22], pD: [0.07, -0.46, 14, 56, 6] }, 1],
  [2, { q: [0, 0.74, 0.26], qr: [28, 0, 0], t: [36, 0, 0], c: [-20, 0, 0], ...garras(-34, -44, 0.93, 56, 80), pE: [0.05, 0.4, 4, 0, 26], pD: [0.07, -0.48, 12, 60, 6] }],
  [2.5, { q: [0, 0.86, 0.08], qr: [12, -18, 0], t: [20, 2, 0], c: [-4, 2, 0], ...garras(0, -26, 0.66) }], [3, {}]);

export default {
  massa: 0.85, sobra: 0.55, mola: [2.2, 0.55], passoT: 0.24, passoAlto: 0.03,
  /** Metros do corpo acima do piso, em pernas; e quanto a ponta do pé cai. */
  paira: { alto: 0.13, ponta: 34, onda: 0.022 },
  formas: { ...base.formas,
    garra: { Index: [2, 40, 34, 10], Middle: [4, 44, 36, 2], Ring: [8, 44, 36, -7], Pinky: [12, 42, 34, -15], Thumb: [-6, 22, 24, 4] }, // os dedos de ferro em gancho, separados
    fina: { Index: [6, 12, 8, 4], Middle: [12, 18, 10, 1], Ring: [18, 24, 14, -3], Pinky: [22, 30, 16, -8], Thumb: [6, 16, 12, -14] } }, // a mão comprida, quase reta
  vida: { ...base.vida, garra: (t, f, o) => { const u = t * 0.3 - f * 0.55, v = u - Math.floor(u); return ((v < 0.3 ? liso(v / 0.3) : 1 - liso((v - 0.3) / 0.7)) * 24 - 10) * (o.qual === 'Thumb' ? 0.4 : o.junta ? 0.9 : 0.6); }, fina: (t, f, o) => 6 * sen(t * 0.4 - f * 0.6) * (o.junta ? 1 : 0.6) }, // os dedos se abrem em onda, do mínimo ao indicador
  guarda: GUARDA, parado: DE_PE, respira: vive(descanso, pairando),
  passada: { flutua: { deita: 25, pende: 13, atras: 0.4, solta: 0.055, ritmo: 0.55 }, curta: 2.4, longa: 5, agacha: 0.92,
    bracos: bracosDeCorrida({ anda: [{ a: -16, f: 12, o: 12, i: 2, g: 20, s: 0 }, { a: -10, f: 14, o: 11, i: 4, g: 20, s: 0 }], corre: [{ a: -62, f: 14, o: 20, i: 2, g: 24, s: 2 }, { a: -54, f: 18, o: 17, i: 4, g: 24, s: 2 }], guarda: 1 }) },
  sobe: { q: [0, 0.96, 0], qr: [-4, -14, 0], t: [-6, 0, 0], ...ATRAS, pE: { ar: [170, -78, 0.92], ponta: 60, j: 6 }, pD: { ar: [172, -62, 0.86], ponta: 66, j: 8 } },
  desce: { q: [0, 0.94, 0], qr: [10, -10, 0], t: [12, 0, 0], c: [-8, 0, 0], L: [84, 14, 0.94, 66, 20], dL: 'garra', sL: 8, R: [88, 16, 0.94, 66, 20], dR: 'aberta', sR: 8, pE: { ar: [160, -76, 0.93], ponta: 58, j: 6 }, pD: { ar: [168, -58, 0.84], ponta: 64, j: 8 } }, // braços abertos: o pano segura o ar e ele plana
  acoes: {
    ...Object.fromEntries(['gesto_chamar', 'gesto_peito', 'gesto_reverencia', 'gesto_gargalhada', 'gesto_pescoco'].map((n) => [n, GESTOS_[n]])), tombo: base.acoes.tombo, gesto_propria: base.acoes.gesto_propria, vitoria: base.acoes.vitoria,
    // ---------- mãos ----------
    // Colokan: a garra de ferro vai reta aos olhos e volta fechando
    dedos: K.comMao(K.jab(KE, { op: { ferro: true, garra: true } }), 'L', 'garra', [0, -8, -22, 10, 0]),
    palma: K.comMao(K.direto(KE), 'R', 'palma', [0, -30, -66, -60, -16]),
    // Cakar: a garra vem de fora, na altura do rosto, e o corpo passa atrás dela
    cakar: K.comMao(K.gancho(KE, { op: { perto: 0.12, ferro: true, garra: true } }), 'L', 'garra', [0, -20, 16, 30, 10]),
    sobe: K.comMao(K.uper(KE, { op: { perto: 0.12 } }), 'R', 'palma', [0, -20, -64, -58, -14]),
    cutelo: K.cutelo(KE, { op: { forte: true } }), sikut: K.cotovelada(KE, { op: { perto: 0.24 } }), rasgo: rasgo(),
    // Entrada do vulto: deitado no ar, as duas palmas na frente
    lanca: fases({ membro: 'Ambos', alvo: 'peito', forte: true, corre: true, reto: true, arco: { incl: 0.2, de: -0.9, ate: 0.9, raio: 1.7, alto: 1.4 } },
      [0, { q: [0, 0.86, 0], qr: [18, -8, 0], t: [22, 0, 0], c: [-18, 0, 0], ...ATRAS }],
      [0.6, { q: [0, 0.82, 0.04], qr: [30, -4, 0], t: [24, 0, 0], c: [-30, 0, 0], L: [40, -34, 0.6, 60, 60], R: [40, -34, 0.6, 60, 60], dL: 'garra', dR: 'palma', sL: 8, sR: 8, pE: [0.05, -0.1, 6, 40, 10], pD: [0.06, -0.5, 8, 66, 6, 0.1] }],
      [1, { q: [0, 0.84, 0.3], qr: [26, 0, 0], t: [16, 0, 0], c: [-26, 0, 0], L: [-4, 6, 0.97, 50, 80, 0, -50], R: [-4, 6, 0.97, 50, 80, 0, -58], dL: 'garra', dR: 'palma', sL: 16, sR: 16, pE: [0.05, 0.02, 6, 46, 8], pD: [0.06, -0.52, 6, 72, 4, 0.12] }, 1],
      [2, { q: [0, 0.86, 0.32], qr: [22, 0, 0], t: [14, 0, 0], c: [-22, 0, 0], L: [4, 4, 0.94, 50, 80, 0, -44], R: [4, 4, 0.94, 50, 80, 0, -50], dL: 'garra', dR: 'palma', pE: [0.05, 0.06, 6, 40, 8], pD: [0.06, -0.5, 6, 70, 4, 0.1] }],
      [2.5, { q: [0, 0.89, 0.1], qr: [10, -16, 0], t: [16, 0, 0], c: [-4, 2, 0] }], [3, {}]),
    // ---------- pernas ----------
    baixo: K.circular(KP, { el: -28, op: { arco: { incl: 0.3, de: -2, ate: 1.2, raio: 1.6, alto: 0.8 } } }), lado: K.daFrente(K.circular(KP, { el: 10 }), GUARDA), alto: K.mawashi(KP, { el: 32, op: { forte: true } }), gira: K.armada(KP), coice: K.costas(KP), teep: K.teep(KP), joelho: K.joelhada(KP, { op: { perto: 0.24, forte: true }, maos: { dL: 'prende', dR: 'prende' } }),
    // Sapuan: desce até o chão girando e a perna passa por baixo de tudo
    sapu: K.rasteira({ ...KP, E: { L: [60, 0, 0.82, 60, 40], dL: 'garra' }, D: { R: [70, 4, 0.86, 60, 40], dR: 'fina' } }), voa: K.voaLateral(KP),
    // ---------- no ar ----------
    voadora: veste(VOADORA, {}, { ...ATRAS }, { ...ATRAS }, { ...ATRAS }, { ...ATRAS }),
    queda: veste(MERGULHO, { membro: 'Ambos', garra: true, arco: { incl: 1.5, de: 2.2, ate: -0.8, raio: 1.8, alto: 1.3 } }, { ...garras(40, 30, 0.7) }, { ...garras(30, 76, 0.88, 56, 40), sL: 16, sR: 16 }, { ...garras(20, 60, 0.92, 56, 50) }, { ...garras(-10, -46, 0.95, 50, 80) }, { ...garras(-16, -54, 0.95, 50, 80) }, { ...garras(4, -30, 0.72) }),
    chuteQueda: veste(VOADORA, { alvo: 'cabeca', forte: true, mergulha: true, arco: { incl: 1.2, de: 1.6, ate: -0.6, raio: 1.7, alto: 1.4 } }, { ...ATRAS }, { qr: [-12, 14, -12], ...ATRAS, pD: { ar: [12, 40, 0.8], ponta: 0, j: 10 } }, { q: [0, 0.94, 0.1], qr: [-6, 40, -24], t: [12, -20, 14], ...ATRAS, pD: { ar: [0, -14, 0.985], ponta: 10, j: 6 } }, { q: [0, 0.84, 0.12], qr: [6, 34, -16], t: [18, -16, 10], ...ATRAS, pD: { ar: [0, -40, 0.96], ponta: 10, j: 6 } }, { q: [0, 0.88, 0.05] }),

    // ---------- Travessia ----------
    // recolhe-se inteiro atrás do antebraço de ferro, a chama sobe por ele; o braço abre e o corpo já não está ali. Do outro lado, de costas para onde ia, ele estende a garra para a fenda e fecha a mão
    habilidade: fases({ membro: 'Left', forte: true, mira: false, ferro: true, garra: true, arco: { incl: 0.12, de: 2.2, ate: -1.2, raio: 1.9, alto: 1.35 } },
      [0, { q: [0, 0.88, -0.05], qr: [9, -20, 0], t: [18, -8, 0], c: [2, 10, 0], L: [-10, -6, 0.6, 44, 70], dL: 'garra', sL: 8, R: [40, -30, 0.7, 54, 50], dR: 'fina' }],
      [0.6, { q: [0, 0.76, -0.14], qr: [18, -56, 0], t: [30, -26, -4], c: [-6, 40, 0], L: [-56, 8, 0.62, 60, 90], dL: 'faca', sL: 18, R: [100, -36, 0.9, 58, 30], dR: 'fina', sR: 4, pE: [0.05, 0.2, 0, 0, 26], pD: [0.07, -0.4, 20, 40, 14] }],
      [0.82, { q: [0, 0.74, -0.12], qr: [22, -60, 0], t: [32, -28, -4], c: [-8, 44, 0], L: [-60, 10, 0.6, 60, 90], dL: 'faca', sL: 20, R: [106, -38, 0.9, 58, 30], dR: 'fina', sR: 4, pE: [0.05, 0.22, 0, 0, 28], pD: [0.07, -0.42, 20, 44, 14] }],
      [1, { q: [0, 0.84, 0.24], qr: [22, 22, 0], t: [20, 24, 2], c: [-18, -22, 0], L: [40, 4, 0.98, 80, 90], dL: 'faca', sL: 12, R: [120, -40, 0.92, 58, 20], dR: 'fina', pE: [0.05, 0.1, 6, 30, 10], pD: [0.06, -0.52, 6, 70, 4, 0.1] }, 1],
      [1.45, { q: [0, 0.94, -0.06], qr: [-2, -26, 0], t: [2, -4, 0], c: [4, 8, 0], L: [-4, 6, 0.96, 50, 80, 0, -30], dL: 'aberta', sL: 14, R: [60, -40, 0.86, 54, 30], dR: 'fina', ...PES }],
      [2, { q: [0, 0.95, -0.07], qr: [-3, -28, 0], t: [1, -4, 0], c: [6, 10, 0], L: [-6, 8, 0.96, 50, 80, 0, -34], dL: 'aberta', sL: 14, R: [64, -42, 0.88, 54, 30], dR: 'fina', ...PES }],
      [2.5, { q: [0, 0.92, -0.04], qr: [2, -30, 0], t: [10, -6, 0], c: [4, 10, 0], L: [-8, 2, 0.8, 48, 74], dL: null, mL: 1, sL: 8, R: [44, -36, 0.78, 50, 40], dR: 'fina', ...PES }], [3, {}]),

    // ---------- Dreno Fantasma ----------
    // a mão de ferro vai aberta ao peito e não para nele
    agarrar: fases({ membro: 'Left', alvo: 'peito' },
      [0, { q: [0, 0.88, -0.04], qr: [6, -14, 0], t: [14, 6, 0], L: [16, -10, 0.6, 46, 60], dL: 'garra', R: [20, -20, 0.6, 50, 60], dR: 'fina' }],
      [0.6, { q: [0, 0.86, 0.02], qr: [10, -20, 0], t: [16, 0, 0], L: [20, 4, 0.74, 52, 70], dL: 'aberta', sL: 10, R: [50, -34, 0.76, 54, 50], dR: 'fina', pE: [0.05, 0.24, 6, 0, 16], pD: [0.07, -0.3, 18, 26, 8] }],
      [1, { q: [0, 0.86, 0.16], qr: [14, -34, 0], t: [16, -14, 0], c: [-6, 12, 0], L: [-8, 4, 0.985, 46, 84], dL: 'garra', sL: 18, R: [86, -36, 0.88, 56, 40], dR: 'fina', pE: [0.05, 0.28, 6, 8, 12], pD: [0.07, -0.44, 12, 56, 4] }, 1],
      [2, { q: [0, 0.86, 0.18], qr: [14, -36, 0], t: [16, -16, 0], c: [-6, 14, 0], L: [-12, 2, 0.97, 46, 84], dL: 'garra', sL: 16, R: [90, -38, 0.88, 56, 40], dR: 'fina', pE: [0.05, 0.28, 6, 8, 12], pD: [0.07, -0.44, 12, 56, 4] }],
      [2.5, { q: [0, 0.89, 0.05], qr: [6, -26, 0], t: [15, 2, 0] }], [3, {}]),
    // já nas costas dele: a garra entre as escápulas, a outra mão no ombro, a cabeça baixa junto da orelha; bebe quatro goles e o empurra
    arremessar: cena(1.36, { solta: 0.98, membro: 'Left', acerto: [0.98, 1.06], garra: true },
      [0, { q: [0, 0.86, 0.16], qr: [16, -20, 0], t: [16, -8, 0], c: [-8, 6, 0], L: [-6, 4, 0.96, 46, 84], dL: 'garra', sL: 14, R: [80, -34, 0.88, 56, 40], dR: 'fina', pE: [0.05, 0.1, 6, 30, 8], pD: [0.07, -0.44, 12, 60, 4] }],
      [0.24, { q: [0, 0.92, 0.02], qr: [8, -10, 0], t: [10, 0, 0], c: [0, 0, 0], L: [2, 6, 0.8, 50, 80], dL: 'garra', sL: 12, R: [30, 10, 0.78, 60, 70], dR: 'aberta', sR: 8, pE: [0.05, 0.12, 6, 10, 8], pD: [0.07, -0.28, 16, 40, 6] }],
      [0.4, { q: [0, 0.93, 0.1], qr: [10, -16, 0], t: [14, -10, 2], c: [6, 10, 8], L: [-8, 0, 0.84, 50, 84], dL: 'garra', sL: 14, R: [16, 14, 0.8, 60, 80], dR: 'prende', sR: 12, pE: [0.05, 0.16, 6, 10, 10], pD: [0.07, -0.34, 14, 46, 6] }, 1],
      [0.62, { q: [0, 0.95, 0.07], qr: [6, -14, 0], t: [8, -8, 3], c: [10, 14, 12], L: [-8, 2, 0.8, 50, 84], dL: 'garra', sL: 14, R: [16, 16, 0.78, 60, 80], dR: 'prende', sR: 12, pE: [0.05, 0.14, 6, 10, 10], pD: [0.07, -0.34, 14, 46, 6] }],
      [0.86, { q: [0, 0.97, 0.02], qr: [0, -10, 0], t: [-4, -4, 3], c: [6, 10, 8], L: [-4, 6, 0.76, 52, 84], dL: 'garra', sL: 16, R: [20, 18, 0.76, 60, 80], dR: 'prende', sR: 12, pE: [0.05, 0.12, 6, 12, 10], pD: [0.07, -0.32, 14, 44, 6] }],
      [0.98, { q: [0, 0.88, 0.2], qr: [16, 8, 0], t: [20, 14, 0], c: [-10, -8, 0], L: [70, -20, 0.86, 60, 50], dL: 'garra', sL: 6, R: [-6, 4, 0.97, 52, 84, 0, -50], dR: 'palma', sR: 16, pE: [0.05, 0.22, 6, 0, 16], pD: [0.07, -0.44, 10, 60, 4] }, 1],
      [1.14, { q: [0, 0.89, 0.16], qr: [12, 6, 0], t: [16, 10, 0], c: [-6, -4, 0], L: [66, -30, 0.84, 56, 50], dL: 'garra', R: [0, 2, 0.9, 50, 80, 0, -36], dR: 'aberta', sR: 10, pE: [0.05, 0.2, 6, 0, 14], pD: [0.07, -0.38, 12, 50, 6] }], [1.36, {}]),

    // ---------- defesa ----------
    defesa: cena(Infinity, { anda: true, rapido: 40 }, [0, { q: [0, 0.87, -0.08], qr: [4, -14, 0], t: [10, -4, 0], c: [12, 4, 0], ...VULTO }]),
    tapa: cena(0.42, { leve: true, anda: true, rapido: 55 }, [0, { ...VULTO, q: [0, 0.88, -0.06], qr: [4, -14, 0], t: [9, -4, 0] }], [0.07, { ...VULTO, q: [0, 0.88, 0.02], qr: [6, 10, 0], t: [14, 14, 2], c: [2, -10, 0], R: [30, 22, 0.8, 60, 90], dR: 'aberta', sR: 14 }, 1], [0.22, { ...VULTO, q: [0, 0.89, 0], qr: [5, -14, 0], t: [13, 0, 0], R: [14, 6, 0.6, 50, 76] }], [0.42, {}]),
    // o corpo já está se desmanchando: deitado no ar, os braços para trás, sem peso nenhum
    esquiva: cena(0.4, { solto: true, rapido: 34 },
      [0, { q: [0, 0.84, 0.1], qr: [36, -8, 0], t: [24, 4, 0], c: [-36, 0, 0], ...ATRAS, pE: [0.05, -0.3, 6, 56, 6], pD: [0.06, -0.56, 6, 74, 4, 0.12] }],
      [0.26, { q: [0, 0.87, 0.06], qr: [28, -14, 0], t: [22, 4, 0], c: [-26, 2, 0], ...ATRAS, pE: [0.05, -0.14, 6, 44, 8], pD: [0.06, -0.5, 8, 68, 4, 0.08] }], [0.4, { ...GUARDA, q: [0, 0.88, 0.01] }]),
    esquivaTras: cena(0.4, { solto: true, rapido: 34 },
      [0, { q: [0, 0.88, -0.12], qr: [-12, -22, 0], t: [2, 6, 0], c: [16, 4, 0], L: [16, 2, 0.88, 50, 60], dL: 'garra', R: [30, 6, 0.82, 54, 60], dR: 'fina', pE: [0.05, 0.42, 4, 10, 8, 0.05], pD: [0.07, 0.12, 10, 30, 8] }],
      [0.26, { q: [0, 0.89, -0.09], qr: [-6, -26, 0], t: [8, 4, 0], c: [10, 4, 0], L: [12, -8, 0.82, 48, 60], dL: 'garra', R: [12, 0, 0.66, 50, 66], dR: 'fina', pE: [0.05, 0.32, 6, 6, 10], pD: [0.07, -0.04, 16, 24, 8] }], [0.4, { ...GUARDA, q: [0, 0.88, -0.03] }]),

    // ---------- entrar na forma e sair dela ----------
    // sobe do chão já aberto, a cabeça caída; ergue o rosto e a guarda se fecha devagar
    surge: cena(0.5, { leve: true, anda: true, rapido: 60 },
      [0, { q: [0, 0.8, -0.02], qr: [14, -10, 0], t: [30, 0, 0], c: [22, 0, 0], olho: 0.2, ...garras(-20, -40, 0.6, 46, 70), sL: 8, sR: 8, ...PES }],
      [0.13, { q: [0, 1.0, 0], qr: [-6, -16, 0], t: [-10, 0, 0], c: [12, 0, 0], olho: 0.6, L: [76, -40, 0.96, 60, 20], dL: 'garra', sL: 4, R: [80, -40, 0.96, 60, 20], dR: 'aberta', sR: 4, ...PES }, 1],
      [0.3, { q: [0, 0.96, 0], qr: [-2, -22, 0], t: [-2, 0, 0], c: [4, 2, 0], L: [60, -44, 0.94, 58, 30], dL: 'garra', R: [66, -44, 0.94, 58, 30], dR: 'aberta', ...PES }], [0.5, {}]),
    desliga: cena(0.3, { rapido: 50, toca: [[0.02, 0.3, 'Right', 'LeftHand', [0.02, 0.05, 0.03]]] },
      [0, { q: [0, 0.9, -0.03], qr: [4, -14, 0], t: [12, 0, 0], c: [12, 6, 0], olho: 0.5, L: [-8, -10, 0.54, 50, 10], dL: 'garra', sL: 6, R: [-30, -10, 0.58, 50, 30], dR: 'aponta', sR: 6 }],
      [0.1, { q: [0, 0.89, -0.04], qr: [4, -14, 0], t: [15, 0, 0], c: [16, 8, 0], olho: 0.3, L: [-10, -10, 0.52, 50, 0], mL: 1, sL: 8, R: [-34, -8, 0.56, 50, 30], dR: 'aponta', sR: 8 }, 1], [0.3, { q: [0, 0.9, -0.02], t: [10, 0, 0], c: [6, 4, 0], L: [0, -14, 0.58, 46, 30], dL: 'garra', R: [-10, -14, 0.58, 46, 40], dR: 'fina' }]),
  },
};
