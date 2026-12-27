// VAEL — savate de salão: de perfil, o ombro da mão livre na frente, o tronco seis graus para trás e a mão esquerda no bolso. Os pés andam curtos numa linha só, e o sapato chega antes da mão.
// A mão só sai do bolso quando o golpe pede as duas; volta sozinha no recolhimento. Enquanto a forma dela é `bolso`, o motor a prende à bacia (../boneco.js), seja qual for o chute.
// As técnicas vêm de tecnicas.js, viradas: ele luta com o pé direito à frente. `noBolso` põe a mão de volta no lugar em cada quadro-chave.
import { fases, cena, tombo, espelha, basicas, bracosDeCorrida, veste, VOADORA, GESTOS_ } from './comum.js';
import * as K from './tecnicas.js';
import { vive, salao, silencio } from './vivos.js';
import { REMATES } from './remates.js';
import { CHEGA } from './chegadas.js';

const BOLSO = { L: [34, -74, 0.8, 62, 34], dL: 'bolso', sL: 0 };
/** A mão livre: aberta e mole diante do cinto, pronta para tirar um golpe da frente. */
const LIVRE = { R: [-4, -42, 0.62, 44, 52, 0, 4], dR: 'solta', sR: 0 }, PENDE = { R: [16, -74, 0.93, 40, 26], dR: 'solta', sR: 0 };
/** O queixo um dedo acima do horizonte: olha de cima, sem esforço. */
const CALMO = { c: [-4, 0, 0], olho: 0.85 };
const PES = { pD: [0.05, 0.19, 4, 0, 6], pE: [0.07, -0.19, 44, 0, 8] };
const GUARDA = { q: [0, 0.945, -0.03], qr: [-2, 30, 0], t: [-4, -10, 0], ...CALMO, ...BOLSO, ...LIVRE, ...PES };
const DE_PE = { q: [-0.012, 0.968, -0.012], qr: [-2, 4, 1], t: [-3, -3, -1], c: [3, 0, 0], olho: 0.6, ...BOLSO, ...PENDE, pD: [0.06, 0.05, 14, 0, 4], pE: [0.07, -0.05, 20, 0, 4] };

/** A mão esquerda de volta ao bolso em todos os quadros. */
const noBolso = (g, mais = {}) => ({ ...g, quadros: g.quadros.map(([t, p, s]) => { if (!Object.keys(p).length) return [t, p, s]; const { mL, sL, ...q } = p; return [t, { ...q, ...BOLSO, ...mais }, s]; }) });
/** Veste do lado de lá do espelho: `E` é a mão livre, e a do bolso fica por conta de `noBolso`. */
const VE = { h: 0.945, z: 0.2, x: 0.05, i: -2, t: -4, E: { L: [6, -38, 0.6, 44, 52, 0, 4], dL: 'solta' }, D: {} };
const G_ = espelha(GUARDA);
/** Chute da perna de trás (a esquerda) e da perna da frente (a direita). */
const tras = (g) => noBolso(K.outro(g)), frente = (g, o) => noBolso(K.outro(K.daFrente(g, G_, o)));
/** O mesmo corpo com o braço livre como contrapeso, a palma para baixo: só nos chutes grandes. */
const solto = (g, az = 34, el = -34) => ({ ...g, quadros: g.quadros.map(([t, p, s]) => [t, t >= 0.5 && t <= 2.2 ? { ...p, R: [az, el, 0.8, 50, 60, 0, -8], dR: 'aberta' } : p, s]) });
/** O que todo corpo faz, com a mão no bolso. */
const MEU = (() => { const B = basicas(), L = { dano: 'dano2', dano2: 'dano', danoPerna: 'danoPerna', atordoado: 'atordoado' }, o = {}; for (const n in L) { const g = B[L[n]]; o[n] = noBolso({ ...g, quadros: g.quadros.map(([t, p, s]) => [t, espelha(p), s]) }); } o.danoBarriga = noBolso({ ...B.danoBarriga, quadros: B.danoBarriga.quadros.map(([t, p, s]) => [t, espelha(p), s]) });
  for (const n of ['gesto_chamar', 'gesto_peito', 'gesto_reverencia', 'gesto_pescoco']) o[n] = noBolso(GESTOS_[n]); return o; })();
/** Dedos ao nó da gravata; mão espalmada no peito do rival; palma que manda ajoelhar. */
const NO_NO = { R: [-30, 2, 0.4, 36, 40, 0, 20], dR: 'pinca', sR: 6 };

export default {
  remate: REMATES.vael, chegada: CHEGA.vael,
  canhoto: true, massa: 1, sobra: 0.7, mola: [4.2, 0.42], passoT: 0.15, passoAlto: 0.07,
  formas: {
    bolso: { Index: [34, 40, 22, 0], Middle: [36, 42, 24, 0], Ring: [38, 44, 26, 0], Pinky: [42, 46, 28, 0], Thumb: [8, 14, 10, -18] },
    pinca: { Index: [40, 40, 14, 2], Middle: [52, 54, 28, 0], Ring: [60, 62, 34, -2], Pinky: [66, 66, 38, -4], Thumb: [28, 30, 18, -44] },
    corta: { Index: [0, 4, 3, 4], Middle: [2, 6, 4, 1], Ring: [6, 10, 6, -2], Pinky: [10, 14, 8, -5], Thumb: [14, 26, 20, -36] },
  },
  guarda: GUARDA, parado: DE_PE,
  respira: vive(silencio, salao),
  passada: { curta: 1.24, longa: 2.7, apoio: 0.4, alto: 0.2, quica: 0.022, voo: 0.012, rebola: 0.02, gira: 9, tronco: -1, agacha: 0.945, base: -0.01, joelho: 3, calcanhar: 15, quadril: 2.4, anda: { base: -0.012, joelho: 2, agacha: 0.97, rebola: 0.024, gira: 9, sobe: 0.012, alto: 0.06, calcanhar: 17 }, ronda: { base: 0.02, agacha: 0.945, joelho: 5, rebola: 0.02 },
    bracos: bracosDeCorrida({ lados: 'R', anda: [{ a: -14, f: 10, o: 8, i: 4, g: 22 }, { a: 15, f: 20, o: 7, i: 10, g: 26 }], corre: [{ a: -26, f: 18, o: 11, i: 4, g: 24 }, { a: 20, f: 32, o: 9, i: 14, g: 28 }], guarda: 3 }) },
  sobe: { ...BOLSO, R: [30, -30, 0.7, 50, 40], dR: 'solta', pD: { ar: [4, -52, 0.74], ponta: 34 }, pE: { ar: [170, -76, 0.92], ponta: 40 } }, desce: { ...BOLSO, R: [58, -8, 0.8, 60, 50], dR: 'aberta', pD: { ar: [4, -62, 0.84], ponta: 12 }, pE: { ar: [172, -84, 0.84], ponta: 18 } },
  acoes: {
    ...MEU,
    // Tese — as costas da mão: ela cruza na frente do peito e desenrola, sem que o ombro de trás saiba
    dorso: fases({ membro: 'Right', alvo: 'cabeca', arco: { incl: 0.1, de: 1.5, ate: -1.2, raio: 1.5, alto: 1.7 } },
      [0, { ...BOLSO, q: [0, 0.945, -0.02], qr: [-2, 38, 0], t: [-3, 0, 0], c: [-4, 0, 0], R: [-46, -10, 0.44, 60, 60], dR: 'corta', sR: 6, pD: [0.05, 0.22, 4, 0, 6, 0.02], pE: [0.07, -0.19, 44, 8, 8] }],
      [0.6, { ...BOLSO, q: [0, 0.94, 0.03], qr: [-1, 42, 0], t: [-2, 8, 0], c: [-4, -8, 0], R: [-62, 4, 0.5, 74, 74], dR: 'corta', sR: 10, pD: [0.05, 0.27, 2, 0, 7, 0.02], pE: [0.07, -0.19, 46, 18, 8] }],
      [1, { ...BOLSO, q: [0, 0.94, 0.1], qr: [-1, 48, 0], t: [-4, 6, 0], c: [-5, -6, 0], R: [10, 10, 0.975, 84, 84], dR: 'corta', sR: 14, pD: [0.05, 0.31, 0, 0, 8], pE: [0.07, -0.2, 50, 26, 8] }, 1],
      [2, { ...BOLSO, q: [0, 0.942, 0.1], qr: [-1, 44, 0], t: [-5, 2, 0], c: [-5, -4, 0], R: [38, 8, 0.94, 84, 84], dR: 'corta', sR: 10, pD: [0.05, 0.31, 0, 0, 8], pE: [0.07, -0.2, 50, 22, 8] }],
      [2.5, { ...BOLSO, q: [0, 0.945, 0.03], qr: [-2, 34, 0], t: [-4, -6, 0], ...CALMO, R: [16, -24, 0.7, 54, 56], dR: 'solta', pD: [0.05, 0.24, 4, 0, 6], pE: [0.07, -0.19, 46, 6, 8] }], [3, {}]),
    // a palma sobe rente ao peito dele e fecha o queixo
    palma: fases({ membro: 'Right', alvo: 'cabeca', arco: { incl: 1.35, de: -1.7, ate: 0.8, raio: 1.5, alto: 1.5 } },
      [0, { ...BOLSO, q: [0, 0.93, 0], qr: [0, 22, 0], t: [-1, -14, 0], c: [-3, 4, 0], R: [10, -40, 0.5, 26, 10, 0, -30], dR: 'palma', pD: [0.05, 0.24, 4, 0, 8], pE: [0.07, -0.19, 44, 10, 8] }],
      [0.56, { ...BOLSO, q: [0, 0.905, 0.05], qr: [2, 26, 0], t: [2, -10, 2], c: [-4, 2, 0], R: [4, -46, 0.52, 20, 0, 0, -44], dR: 'palma', pD: [0.05, 0.3, 4, 0, 10], pE: [0.07, -0.2, 46, 20, 8] }],
      [1, { ...BOLSO, q: [0, 0.955, 0.13], qr: [-3, 44, 0], t: [-7, 4, -2], c: [-5, -4, 0], R: [-6, 22, 0.93, 16, 6, 0, -62], dR: 'palma', sR: 18, pD: [0.05, 0.33, 0, 4, 7], pE: [0.07, -0.2, 52, 34, 6] }, 1],
      [2, { ...BOLSO, q: [0, 0.965, 0.13], qr: [-4, 46, 0], t: [-9, 6, -2], c: [-6, -4, 0], R: [-6, 30, 0.9, 14, 6, 0, -58], dR: 'palma', sR: 18, pD: [0.05, 0.33, 0, 8, 7], pE: [0.07, -0.2, 52, 36, 6] }],
      [2.5, { ...BOLSO, q: [0, 0.945, 0.04], qr: [-2, 34, 0], t: [-4, -6, 0], ...CALMO, R: [6, -8, 0.58, 34, 44], dR: 'solta', pD: [0.05, 0.24, 4, 0, 6], pE: [0.07, -0.19, 46, 8, 8] }], [3, {}]),
    // um dedo na testa. Só isso
    dedo: fases({ membro: 'Right', alvo: 'cabeca', reto: true },
      [0, { ...BOLSO, q: [0, 0.95, -0.03], qr: [-3, 26, 0], t: [-5, -12, 0], c: [-8, 4, 4], olho: 1, R: [-6, 6, 0.44, 24, 40, 0, 0], dR: 'aponta', sR: 4 }],
      [0.6, { ...BOLSO, q: [0, 0.95, 0], qr: [-3, 30, 0], t: [-5, -6, 0], c: [-8, 2, 4], olho: 1, R: [-6, 14, 0.62, 28, 60], dR: 'aponta', sR: 8, pD: [0.05, 0.24, 4, 0, 6, 0.02], pE: [0.07, -0.19, 44, 8, 8] }],
      [1, { ...BOLSO, q: [0, 0.95, 0.09], qr: [-3, 46, 0], t: [-6, 6, 0], c: [-7, -4, 4], olho: 1, R: [-8, 14, 0.985, 40, 84], dR: 'aponta', sR: 14, pD: [0.05, 0.3, 0, 0, 7], pE: [0.07, -0.2, 50, 22, 8] }, 1],
      [2, { ...BOLSO, q: [0, 0.95, 0.09], qr: [-3, 46, 0], t: [-6, 6, 0], c: [-8, -4, 6], olho: 1, R: [-8, 15, 0.98, 40, 84], dR: 'aponta', sR: 14, pD: [0.05, 0.3, 0, 0, 7], pE: [0.07, -0.2, 50, 22, 8] }],
      [2.5, { ...BOLSO, q: [0, 0.948, 0.03], qr: [-2, 34, 0], t: [-5, -6, 0], c: [-7, 0, 3], R: [2, -10, 0.62, 40, 56], dR: 'solta', pD: [0.05, 0.24, 4, 0, 6], pE: [0.07, -0.19, 46, 8, 8] }], [3, {}]),
    // Fouetté baixo — a perna da frente estala como chicote na coxa, o bico do sapato primeiro
    fouette: frente(K.mawashi(VE, { op: { alvo: 'perna' }, el: -26 })),
    // Fouetté alto — a mesma dobra de joelho, e quem chega é o rosto
    alto: solto(tras(K.mawashi(VE, { el: 30 }))),
    // Chassé frontal — o joelho sobe devagar e a sola empurra; o tronco nem se inclina
    chasse: noBolso(K.outro(K.teep(VE, { el: 4, 2: { qr: [-20, -10, 4], t: [2, 2, -2] }, 3: { qr: [-21, -10, 4], t: [2, 2, -2] } }))),
    // Chassé lateral — de perfil, o calcanhar em linha reta
    lateral: frente(K.lateral(VE, { el: 14 })),
    // Revers — a perna cruza por dentro e volta com a borda do pé
    revers: noBolso(K.outro(K.queixada(VE, { el: 26 }))),
    // Coup de pied bas — a parte de dentro do sapato na canela, com o corpo deitado para trás
    varre: tras(K.maeGeri(VE, { op: { alvo: 'perna' }, el: -48, 2: { qr: [-12, 6, 0], t: [-10, -4, 0] }, 3: { qr: [-13, 8, 0], t: [-11, -4, 0] } })),
    // Revers em giro — vira as costas, e o calcanhar chega atrasado
    gira: solto(tras(K.armada(VE, { el: 26 })), 40, -30),
    // Chassé em deslize — escorrega de perfil, cabeça parada, e a sola fecha a conta
    passo: frente(K.lateral({ ...VE, h: 0.9 }, { op: { forte: true }, el: 4 })),
    // PALMA DO VAZIO — recua a mão até a orelha, o olho acende, e a palma empurra o que não está ali
    nega: fases({ membro: 'Right', alvo: 'peito', forte: true, reto: true, vazio: true },
      [0, { ...BOLSO, q: [0, 0.93, -0.04], qr: [-2, 22, 0], t: [-4, -20, 0], c: [-4, 6, 0], R: [14, -8, 0.42, 50, 30, 0, -20], dR: 'palma', sR: 6, pD: [0.05, 0.2, 4, 0, 7], pE: [0.07, -0.21, 44, 0, 9] }],
      [0.5, { ...BOLSO, q: [0, 0.91, -0.07], qr: [-4, 10, 0], t: [-7, -30, 0], c: [-3, 12, 0], olho: 1, R: [32, 6, 0.4, 66, 24, 0, -46], dR: 'palma', sR: 12, pD: [0.05, 0.2, 4, 0, 8], pE: [0.08, -0.22, 42, 0, 12] }],
      [0.82, { ...BOLSO, q: [0, 0.905, -0.07], qr: [-4, 8, 0], t: [-8, -32, 0], c: [-3, 13, 0], olho: 1, R: [34, 7, 0.39, 66, 24, 0, -48], dR: 'palma', sR: 14, pD: [0.05, 0.2, 4, 0, 8], pE: [0.08, -0.22, 42, 0, 12] }],
      [1, { ...BOLSO, q: [0, 0.875, 0.18], qr: [3, 50, 0], t: [2, 14, 0], c: [-4, -8, 0], olho: 1, R: [-12, 2, 0.985, 40, 76, 0, -66], dR: 'palma', sR: 18, pD: [0.05, 0.42, 0, 0, 12], pE: [0.07, -0.26, 54, 40, 6] }, 1],
      [2, { ...BOLSO, q: [0, 0.875, 0.19], qr: [3, 52, 0], t: [2, 16, 0], c: [-5, -8, 0], olho: 1, R: [-12, 2, 0.97, 40, 76, 0, -62], dR: 'palma', sR: 16, pD: [0.05, 0.42, 0, 0, 12], pE: [0.07, -0.26, 54, 42, 6] }],
      [2.5, { ...BOLSO, q: [0, 0.93, 0.06], qr: [-1, 36, 0], t: [-3, -4, 0], ...CALMO, R: [-2, -20, 0.64, 44, 56, 0, -10], dR: 'solta', pD: [0.05, 0.28, 3, 0, 8], pE: [0.07, -0.22, 48, 12, 8] }], [3, {}]),
    // DUAS MÃOS — a única conta que pede a outra: ela sai do bolso, as duas palmas batem juntas, e ela volta
    duas: fases({ membro: 'Ambos', alvo: 'peito', forte: true, reto: true, vazio: true },
      [0, { q: [0, 0.935, -0.03], qr: [-2, 18, 0], t: [-4, -10, 0], c: [-6, 4, 0], ...BOLSO, R: [10, -20, 0.46, 50, 40, 0, -20], dR: 'palma', pD: [0.06, 0.22, 4, 0, 7], pE: [0.08, -0.2, 40, 0, 9] }],
      [0.5, { q: [0, 0.89, -0.05], qr: [-2, 6, 0], t: [-6, -4, 0], c: [-4, 0, 0], olho: 1, L: [24, -14, 0.44, 66, 40, 0, -40], dL: 'palma', R: [24, -14, 0.44, 66, 40, 0, -40], dR: 'palma', sL: 10, sR: 10, pD: [0.07, 0.24, 6, 0, 11], pE: [0.09, -0.22, 34, 0, 12] }],
      [1, { q: [0, 0.86, 0.2], qr: [6, 6, 0], t: [6, -4, 0], c: [-6, 0, 0], olho: 1, L: [-10, 4, 0.975, 46, 70, 0, -64], dL: 'palma', R: [-10, 4, 0.975, 46, 70, 0, -64], dR: 'palma', sL: 14, sR: 14, pD: [0.07, 0.44, 4, 0, 14], pE: [0.08, -0.28, 30, 46, 6] }, 1],
      [2, { q: [0, 0.86, 0.21], qr: [6, 6, 0], t: [7, -4, 0], c: [-7, 0, 0], olho: 1, L: [-10, 2, 0.96, 46, 70, 0, -60], dL: 'palma', R: [-10, 2, 0.96, 46, 70, 0, -60], dR: 'palma', sL: 12, sR: 12, pD: [0.07, 0.44, 4, 0, 14], pE: [0.08, -0.28, 30, 48, 6] }],
      [2.45, { q: [0, 0.93, 0.07], qr: [-1, 24, 0], t: [-3, -8, 0], ...CALMO, ...BOLSO, R: [0, -26, 0.62, 44, 54], dR: 'solta', pD: [0.05, 0.3, 4, 0, 8], pE: [0.07, -0.22, 44, 14, 8] }], [3, {}]),
    voadora: noBolso(veste(VOADORA, {}, { t: [4, 4, 0] }, { t: [2, -4, 6] }, { t: [-4, -28, 14], R: [60, -26, 0.82, 50, 50], dR: 'aberta' }, { t: [-4, -30, 14], R: [64, -30, 0.82, 50, 50], dR: 'aberta' }, { t: [4, 6, 0] })),
    // Calcanhar em queda — desce parado no ar, a mão no bolso, e abre a perna só no fim: o salto do sapato crava o chão
    calcanhar: fases({ membro: 'Pe', lado: 'Right', forte: true, mergulha: true, mira: false, chao: 1.6, arco: { incl: 1.5, de: 2.1, ate: -0.7, raio: 1.9, alto: 1.3 } },
      [0, { ...BOLSO, q: [0, 0.95, 0], qr: [2, 10, 0], t: [-2, 0, 0], ...CALMO, R: [30, -50, 0.8, 40, 40], dR: 'solta', pD: { ar: [4, -52, 0.6], ponta: 24 }, pE: { ar: [172, -80, 0.8], ponta: 40 } }],
      [0.5, { ...BOLSO, q: [0, 1, 0], qr: [-10, 6, 0], t: [2, 0, 0], c: [6, 0, 0], R: [52, -20, 0.84, 50, 50], dR: 'aberta', pD: { ar: [0, 48, 0.9], ponta: -8, j: 4 }, pE: { ar: [176, -76, 0.86], ponta: 44 } }],
      [0.9, { ...BOLSO, q: [0, 1, 0], qr: [-6, 6, 0], t: [4, 0, 0], c: [10, 0, 0], R: [60, -14, 0.86, 50, 50], dR: 'aberta', pD: { ar: [0, 26, 0.96], ponta: -14, j: 4 }, pE: { ar: [176, -72, 0.8], ponta: 44 } }],
      [1, { ...BOLSO, q: [0, 0.66, 0], qr: [4, 14, 0], t: [2, 0, 0], c: [4, -2, 0], olho: 1, R: [56, -30, 0.86, 50, 50], dR: 'aberta', pD: [0.04, 0.5, 2, -16, 6], pE: [0.07, -0.18, 30, 40, 24] }, 1],
      [2, { ...BOLSO, q: [0, 0.64, 0], qr: [4, 14, 0], t: [3, 0, 0], c: [2, -2, 0], olho: 1, R: [48, -40, 0.86, 50, 50], dR: 'aberta', pD: [0.04, 0.5, 2, 0, 8], pE: [0.07, -0.18, 30, 42, 24] }],
      [2.45, { ...BOLSO, q: [0, 0.84, 0], qr: [0, 24, 0], t: [-2, -4, 0], ...CALMO, R: [14, -44, 0.76, 44, 50], dR: 'solta', pD: [0.05, 0.32, 4, 0, 10], pE: [0.07, -0.2, 40, 18, 12] }], [3, {}]),

    // COLAPSO DE JOELHOS — só estende a mão, aberta, na altura do peito do outro
    agarrar: fases({ membro: 'Right', alvo: 'peito' },
      [0, { ...BOLSO, q: [0, 0.945, -0.03], qr: [-3, 26, 0], t: [-5, -12, 0], c: [-6, 2, 0], olho: 1, R: [6, -16, 0.5, 50, 50, 0, -20], dR: 'aberta' }],
      [0.6, { ...BOLSO, q: [0, 0.94, 0.02], qr: [-3, 32, 0], t: [-5, -4, 0], c: [-6, 0, 0], olho: 1, R: [2, 2, 0.62, 56, 70, 0, -46], dR: 'aberta', sR: 8, pD: [0.05, 0.27, 2, 0, 7, 0.02], pE: [0.07, -0.19, 46, 14, 8] }],
      [1, { ...BOLSO, q: [0, 0.94, 0.12], qr: [-2, 48, 0], t: [-4, 6, 0], c: [-6, -4, 0], olho: 1, R: [-6, 4, 0.96, 60, 88, 0, -56], dR: 'aberta', sR: 12, pD: [0.05, 0.34, 0, 0, 8], pE: [0.07, -0.2, 50, 26, 8] }],
      [2, { ...BOLSO, q: [0, 0.94, 0.12], qr: [-2, 48, 0], t: [-4, 6, 0], c: [-6, -4, 0], olho: 1, R: [-6, 2, 0.94, 60, 88, 0, -50], dR: 'aberta', sR: 10, pD: [0.05, 0.34, 0, 0, 8], pE: [0.07, -0.2, 50, 26, 8] }],
      [2.5, { ...BOLSO, q: [0, 0.945, 0.04], qr: [-2, 34, 0], t: [-4, -6, 0], ...CALMO, R: [2, -24, 0.64, 48, 56], dR: 'solta', pD: [0.05, 0.25, 4, 0, 6], pE: [0.07, -0.19, 46, 8, 8] }], [3, {}]),
    // fase 1: a palma desce, e as pernas dele deixam de existir. fase 2: o joelho sobe sem pressa, e a sola no peito encerra
    arremessar: (() => { const F = K.outro(K.teep(VE, { el: 2 })).quadros, pe = (i, x) => ({ ...F[i][1], ...BOLSO, R: [30, -52, 0.82, 44, 40], dR: 'solta', ...x }), MANDA = { dR: 'aberta', sR: 6 }; return cena(1.62, { solta: 1.12, membro: 'Pe', lado: 'Right', acerto: [1.12, 1.24] },
      [0, { ...BOLSO, q: [0, 0.94, 0.05], qr: [-2, 34, 0], t: [-4, -4, 0], c: [-6, 0, 0], olho: 1, R: [-4, 14, 0.8, 74, 88, 0, -30], ...MANDA, pD: [0.05, 0.24, 2, 0, 7], pE: [0.07, -0.19, 46, 0, 8] }],
      [0.14, { ...BOLSO, q: [0, 0.95, 0.03], qr: [-3, 32, 0], t: [-6, -6, 0], c: [-7, 0, 0], olho: 1, R: [-4, 26, 0.84, 74, 88, 0, -20], ...MANDA, sR: 12, pD: [0.05, 0.24, 2, 0, 7], pE: [0.07, -0.19, 46, 0, 8] }],
      [0.3, { ...BOLSO, q: [0, 0.94, 0.04], qr: [-2, 34, 0], t: [-4, -6, 0], c: [14, 0, 0], olho: 0.6, R: [0, -34, 0.86, 74, 88, 0, -30], ...MANDA, sR: 0, pD: [0.05, 0.24, 2, 0, 8], pE: [0.07, -0.19, 46, 0, 9] }, 1],
      [0.72, { ...BOLSO, q: [0, 0.95, 0.02], qr: [-3, 30, 0], t: [-6, -8, 0], c: [18, 2, 5], olho: 0.5, R: [6, -44, 0.86, 70, 80, 0, -20], ...MANDA, sR: 0, pD: [0.05, 0.22, 4, 0, 7], pE: [0.07, -0.19, 44, 0, 8] }],
      [0.96, pe(1, { q: [0.02, 0.985, -0.05], qr: [-7, 14, -3], t: [-3, -6, 2], c: [14, 2, 0], olho: 0.6, pD: { ar: [2, 6, 0.44], ponta: -14, j: 6, dedos: 14 }, pE: [0.02, -0.08, 34, 0, 5] })],
      [1.12, pe(2, { q: [0.03, 0.96, 0.08], qr: [-20, 10, -4], t: [2, -2, 2], c: [12, 0, 0], olho: 0.6, pD: { ar: [4, -22, 0.985], ponta: -12, j: 2, dedos: 12 }, pE: [0.02, -0.08, 46, 14, 3] }), 1],
      [1.26, pe(3, { q: [0.03, 0.965, 0.09], qr: [-21, 8, -4], t: [2, -2, 2], c: [8, 0, 0], olho: 0.7, pD: { ar: [4, -20, 0.97], ponta: -12, j: 2, dedos: 12 }, pE: [0.02, -0.08, 46, 14, 3] })],
      [1.42, { ...BOLSO, ...CALMO, q: [0, 0.955, 0], qr: [-4, 26, 0], t: [-5, -8, 0], ...LIVRE, pD: { ar: [2, -50, 0.74], ponta: 8, j: 4 }, pE: [0.03, -0.1, 40, 0, 6] }], [1.62, {}]); })(),

    // RUPTURA DE TETO — ergue a mão como quem alcança uma prateleira, fecha os dedos no que ninguém vê, e puxa para baixo
    habilidade: fases({ membro: 'Right', forte: true, mira: false },
      [0, { ...BOLSO, q: [0, 0.95, -0.02], qr: [-3, 24, 0], t: [-5, -10, 0], c: [-4, 2, 0], olho: 1, R: [6, -30, 0.6, 40, -20, 0, 0], dR: 'aberta' }],
      [0.46, { ...BOLSO, q: [0, 0.965, -0.03], qr: [-4, 22, 0], t: [-8, -8, 0], c: [-9, 4, 3], olho: 1, R: [10, 44, 0.86, 30, -30, 0, -30], dR: 'garra', sR: 14 }],
      [0.72, { ...BOLSO, q: [0, 0.97, -0.03], qr: [-4, 22, 0], t: [-9, -8, 0], c: [-10, 4, 4], olho: 1, R: [10, 52, 0.88, 30, -30, 0, -20], dR: 'garra', sR: 18 }],
      [0.84, { ...BOLSO, q: [0, 0.97, -0.03], qr: [-4, 22, 0], t: [-9, -8, 0], c: [-10, 4, 4], olho: 1, R: [10, 54, 0.87, 30, -20, 0, 0], mR: 1, sR: 18 }],
      [1, { ...BOLSO, q: [0, 0.915, 0.04], qr: [2, 32, 0], t: [2, -4, 0], c: [2, 0, 0], olho: 1, R: [2, -30, 0.7, 46, 30, 0, 0], mR: 1, sR: 0, pD: [0.05, 0.26, 4, 0, 9], pE: [0.07, -0.2, 46, 6, 10] }, 1],
      [2, { ...BOLSO, q: [0, 0.915, 0.04], qr: [2, 34, 0], t: [2, -4, 0], c: [-2, 0, 0], olho: 1, R: [0, -36, 0.68, 46, 30], mR: 1, sR: 0, pD: [0.05, 0.26, 4, 0, 9], pE: [0.07, -0.2, 46, 6, 10] }],
      [2.5, { ...BOLSO, ...CALMO, q: [0, 0.945, 0], qr: [-2, 32, 0], t: [-4, -8, 0], R: [4, -46, 0.68, 46, 46], dR: 'solta' }], [3, {}]),

    // defesa: nem o bolso se mexe. O ombro sobe um dedo e a palma livre fica no caminho
    defesa: cena(Infinity, { anda: true, rapido: 40 }, [0, { ...BOLSO, q: [0, 0.94, -0.05], qr: [-4, 38, 0], t: [-6, 0, 0], c: [-5, -4, 4], olho: 0.9, R: [-14, 6, 0.62, 62, 82, 0, -44], dR: 'aberta', sL: 4, sR: 8, ...PES }]),
    // o aparo: a palma vira para fora, e o golpe já não é dele
    tapa: cena(0.56, { leve: true, anda: true, rapido: 60 },
      [0, { ...BOLSO, q: [0, 0.945, -0.02], qr: [-3, 38, 0], t: [-5, 0, 0], c: [-6, -2, 4], R: [-30, 10, 0.54, 66, 84, 0, -30], dR: 'corta', sR: 8 }], [0.08, { ...BOLSO, q: [0, 0.945, -0.01], qr: [-3, 32, 0], t: [-5, -8, 0], c: [-7, 6, 5], olho: 0.8, R: [32, 10, 0.86, 72, 84, 0, -24], dR: 'corta', sR: 10 }, 1],
      [0.3, { ...BOLSO, q: [0, 0.945, -0.02], qr: [-3, 30, 0], t: [-5, -10, 0], c: [-7, 6, 5], olho: 0.8, R: [40, 0, 0.8, 70, 80, 0, -10], dR: 'solta', sR: 6 }], [0.56, {}]),
    // Deslize — baixo e comprido, com a cabeça na mesma altura e no mesmo lugar do espelho
    esquiva: cena(0.36, { solto: true, rapido: 50 },
      [0, { ...BOLSO, q: [0, 0.8, 0.04], qr: [4, 26, 0], t: [-8, -8, 0], c: [-2, 0, 0], R: [24, -52, 0.8, 44, 40], dR: 'aberta', pD: [0.03, 0.42, 2, 0, 10], pE: [0.05, -0.32, 34, 44, 8] }],
      [0.22, { ...BOLSO, q: [0, 0.82, 0.03], qr: [2, 28, 0], t: [-8, -8, 0], c: [-2, 0, 0], R: [20, -50, 0.78, 44, 40], dR: 'aberta', pD: [0.04, 0.38, 2, 0, 10], pE: [0.06, -0.3, 36, 38, 8] }], [0.36, { ...GUARDA, q: [0, 0.92, 0] }]),
    esquivaTras: cena(0.36, { solto: true, rapido: 50 },
      [0, { ...BOLSO, q: [0, 0.82, -0.08], qr: [-8, 32, 0], t: [-6, -10, 0], c: [2, 0, 0], R: [6, -34, 0.68, 46, 60, 0, -20], dR: 'aberta', pD: [0.03, 0.42, 2, -14, 6], pE: [0.06, -0.24, 40, 0, 14] }],
      [0.22, { ...BOLSO, q: [0, 0.84, -0.06], qr: [-6, 32, 0], t: [-6, -10, 0], c: [2, 0, 0], R: [4, -36, 0.68, 46, 58, 0, -14], dR: 'aberta', pD: [0.04, 0.38, 2, -8, 6], pE: [0.06, -0.24, 42, 0, 12] }], [0.36, { ...GUARDA, q: [0, 0.925, -0.04] }]),
    tombo: tombo({ dur: 1.26, mao: 'R', punho: 0.16, muda: { agacha: { ...BOLSO }, firma: { L: [10, -34, 0.6, 62, 60] } } },
      [0, { q: [0, 0.8, -0.1], qr: [-24, 0, 0], t: [-14, -6, 0], c: [-18, 0, 0], olho: 0, L: [40, 4, 0.8, 50, 20], R: [50, -6, 0.8, 50, 20], mL: 0.2, mR: 0.2, pE: { ar: [8, -54, 0.84], ponta: 14, j: 8 }, pD: { ar: [8, -66, 0.8], ponta: 14, j: 8 } }],
      [0.12, { q: [0, 0.44, -0.22], qr: [-60, 0, 0], t: [-4, -4, 0], c: [-2, 0, 0], olho: 0, L: [62, -10, 0.86, 40, 20], R: [70, -18, 0.86, 40, 20], fL: 1, fR: 1, mL: 0.2, mR: 0.2, pE: { ar: [6, 0, 0.88], ponta: 24 }, pD: { ar: [8, -14, 0.8], ponta: 24 } }],
      [0.22, { q: [0, 0.02, -0.2], qr: [-86, 0, 0], t: [4, -2, 0], c: [16, 0, 0], olho: 0, L: [78, -20, 0.92, 20, 60], R: [82, -28, 0.92, 20, 60], fL: 1, fR: 1, mL: 0.2, mR: 0.2, pE: { ar: [8, 38, 0.84], ponta: 34 }, pD: { ar: [10, 26, 0.78], ponta: 34 } }, 1]),

    // ---------- o tédio dele ----------
    // ajeita o nó da gravata sem olhar para baixo
    desdem_gravata: cena(1.7, { leve: true, anda: true, rapido: 16 },
      [0.32, { ...BOLSO, ...NO_NO, q: [0, 0.95, -0.03], c: [-7, 4, 6], olho: 0.8 }], [0.54, { ...BOLSO, ...NO_NO, R: [-26, 0, 0.42, 36, 46, 0, 12], c: [-8, -2, -7], olho: 0.7 }], [0.8, { ...BOLSO, ...NO_NO, R: [-31, -3, 0.4, 36, 36, 0, 26], c: [-7, 4, 6], olho: 0.8 }], [1.16, { ...BOLSO, R: [-14, -34, 0.5, 48, 50], dR: 'solta', c: [-6, 0, 0] }], [1.7, {}]),
    // olha as unhas da mão livre
    desdem_unhas: cena(2, { leve: true, anda: true, rapido: 14 },
      [0.4, { ...BOLSO, R: [-16, 0, 0.5, 40, -46, 0, 10], dR: 'coca', q: [0, 0.95, -0.03], c: [14, -12, 8], olho: 0 }], [0.9, { ...BOLSO, R: [-14, 2, 0.52, 40, -60, 0, -14], dR: 'aberta', c: [15, -12, 10], olho: 0 }], [1.3, { ...BOLSO, R: [-16, 0, 0.5, 40, -46, 0, 10], dR: 'coca', c: [12, -10, 8], olho: 0 }], [1.62, { ...BOLSO, R: [0, -40, 0.62, 46, 40], dR: 'solta', c: [-8, 0, 3], olho: 0.8 }], [2, {}]),
    // dois dedos: de pé
    desdem_levanta: cena(1.6, { leve: true, anda: true, rapido: 16 },
      [0.34, { ...BOLSO, R: [10, -26, 0.78, 34, -80, 0, -8], dR: 'aberta', q: [0, 0.95, -0.03], c: [2, 2, 5], olho: 0.8 }], [0.56, { ...BOLSO, R: [8, -12, 0.74, 34, -80, 0, 26], dR: 'coca', c: [-6, 2, 5], olho: 0.8 }], [0.78, { ...BOLSO, R: [10, -26, 0.78, 34, -80, 0, -8], dR: 'aberta', c: [0, 2, 5], olho: 0.8 }], [0.98, { ...BOLSO, R: [8, -12, 0.74, 34, -80, 0, 26], dR: 'coca', c: [-7, 2, 5], olho: 0.8 }], [1.6, {}]),
    // entre os rounds: baixa o queixo, fecha a mão, e as correntes partem
    // no menu: a mão no bolso o tempo todo. Olha para um lado, ajeita o punho da camisa no colete, volta a encarar
    pose: cena(Infinity, { propria: true, laco: [0, 9] },
      [0, { ...DE_PE }], [1.6, { ...DE_PE, q: [0.012, 0.972, -0.012], t: [-4, -5, 0], c: [2, -8, 0], olho: 0.8 }], [3.2, { ...DE_PE, t: [-3, -2, -1], c: [4, 10, -2], olho: 0.5 }],
      [4.2, { ...DE_PE, R: [-12, -14, 0.62, 34, 22, 0, 10], dR: 'pinca', c: [9, -4, 0], olho: 0.5 }], [5.4, { ...DE_PE, R: [-14, -8, 0.6, 36, 24, 0, 14], dR: 'pinca', t: [-4, -4, 0], c: [2, -2, 0], olho: 0.9 }], [6.6, { ...DE_PE, t: [-5, -3, -1], c: [-3, 0, 1], olho: 1 }], [9, { ...DE_PE }]),
    quebraTeto: cena(1.7, { rapido: 20 },
      [0.24, { ...DE_PE, c: [2, 0, 0], olho: 0.4, R: [12, -52, 0.74, 40, 10], dR: 'aberta' }], [0.44, { ...DE_PE, t: [-5, -3, -1], c: [-4, 0, 0], olho: 0.4, R: [2, -14, 0.6, 36, -10], dR: 'garra', sR: 6 }],
      [0.55, { ...DE_PE, q: [-0.012, 0.96, -0.01], t: [1, -3, -1], c: [15, 0, 0], olho: 0.2, R: [6, -30, 0.6, 40, 20], mR: 1, sR: 0 }, 1], [1.1, { ...DE_PE, c: [16, 0, 0], olho: 0.2, R: [8, -38, 0.64, 40, 20], mR: 1 }], [1.4, { ...DE_PE, c: [-3, 0, 0], olho: 0.5, R: [14, -66, 0.86, 40, 26], dR: 'solta' }], [1.7, { ...DE_PE }]),

    // vitória: não comemora. Ajeita a gravata uma vez e guarda o olhar para quem vier depois
    vitoria: cena(Infinity, { laco: [2.4, 6.4], mostra: 2.6, rapido: 10 },
      [0, { ...DE_PE, c: [6, 0, 0], olho: 0 }], [0.6, { ...DE_PE, ...NO_NO, c: [-4, 6, 6], olho: 0 }], [0.95, { ...DE_PE, ...NO_NO, R: [-26, 0, 0.42, 36, 46, 0, 12], c: [-6, -4, -7], olho: 0 }], [1.3, { ...DE_PE, ...NO_NO, c: [-5, 2, 2], olho: 0 }], [1.9, { ...DE_PE, c: [-6, -8, 3], olho: 0 }],
      [2.4, { ...DE_PE, c: [-5, -10, 3], olho: 0 }], [4.4, { ...DE_PE, q: [0.01, 0.97, -0.012], qr: [-2, 2, -1], t: [-4, -2, 1], c: [-7, 10, -2], olho: 0 }], [6.4, { ...DE_PE, c: [-5, -10, 3], olho: 0 }]),
    // PROVOCAÇÃO — Teto Baixo (a cena está em ../provocacoes/teto.js): ergue um dedo, e o céu da arena desce até onde ele aponta
    gesto_propria: cena(4.6, { aura: true, rapido: 14 },
      [0.5, { ...DE_PE, ...NO_NO, c: [-3, 4, 4], olho: 0.7 }], [0.86, { ...DE_PE, ...NO_NO, R: [-30, 0, 0.4, 36, 34, 0, 26], c: [6, 0, 0], olho: 0.3 }],
      [1.3, { ...DE_PE, q: [-0.012, 0.975, -0.02], t: [-6, -3, -1], c: [-14, 0, 0], olho: 0.1, R: [10, 62, 0.94, 30, -10], dR: 'aponta', sR: 18 }], [1.86, { ...DE_PE, q: [-0.012, 0.978, -0.02], t: [-7, -3, -1], c: [-18, 0, 0], olho: 0, R: [8, 70, 0.96, 30, -10], dR: 'aponta', sR: 20 }],
      [2.02, { ...DE_PE, q: [-0.012, 0.955, 0], t: [0, -3, -1], c: [8, 0, 0], olho: 0.6, R: [6, -22, 0.8, 70, 86, 0, -30], dR: 'aberta', sR: 0 }, 1], [3.3, { ...DE_PE, q: [-0.012, 0.955, 0], t: [-1, -3, -1], c: [-6, 0, 4], olho: 0.8, R: [8, -26, 0.78, 70, 86, 0, -26], dR: 'aberta' }],
      [3.8, { ...DE_PE, c: [-7, 0, 4], olho: 0.8, R: [14, -60, 0.86, 44, 40], dR: 'solta' }], [4.6, {}]),
  },
};
