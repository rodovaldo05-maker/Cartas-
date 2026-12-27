// Técnicas de luta de verdade, escritas uma vez e vestidas por cada lutador: o caminho do pé, do quadril e da mão é o do estilo; a altura, a base, as mãos e o tronco são de quem golpeia.
// Todas partem da guarda com o pé esquerdo à frente. `outro` devolve a mesma técnica do outro lado.
//
// A ordem do corpo é sempre a mesma: o pé de apoio gira, o quadril vai, o tronco atrasa e só no fim chega o punho ou a canela. É o que separa um golpe de um empurrão.
//
// Veste `v`: h = altura da bacia no golpe · z = passada (pé da frente) · x = meia largura da base · i = inclinação da bacia · t = inclinação do tronco ·
//            E, D = o que a mão esquerda e a direita fazem quando não batem (pedaços de pose) · aE, aD = de onde cada soco sai · fE, fD = forma da mão que bate ({ mL: 1 }, { dL: 'palma' }…)
// Opções `o`: op = opções do golpe · 0, 1, 2… = o que muda em cada quadro-chave · el = altura do chute, em graus
import { fases, espelha } from './comum.js';

const monta = (op, o, quadros) => fases({ ...op, ...o.op }, ...quadros.map(([t, p, s], i) => [t, { ...p, ...o[i] }, s]));
/** O que falta na veste. */
const V = (v) => ({ h: 0.84, z: 0.36, x: 0.08, i: 6, t: 12, E: {}, D: {}, aE: [2, 8, 0.44, 16, 22], aD: [-2, 8, 0.4, 20, 26], fE: { mL: 1 }, fD: { mR: 1 }, ...v });
/** A mesma técnica com o outro lado do corpo: quem luta com o pé direito à frente, ou o chute com a perna da frente. */
export const outro = (g) => { const LR = { Left: 'Right', Right: 'Left' }, m = (o) => ({ ...o, ...(LR[o.membro] && { membro: LR[o.membro] }), ...(o.lado && { lado: LR[o.lado] }), ...(o.giro && { giro: -o.giro }), ...(o.arco && { arco: { ...o.arco, incl: Math.abs(o.arco.incl) > 1 ? o.arco.incl : -o.arco.incl, ...(Math.abs(o.arco.incl) <= 1 && { de: -o.arco.de, ate: -o.arco.ate }) } }) }); return { ...m(g), ...(g.antes && { antes: g.antes.map(([t, o]) => [t, m(o)]) }), quadros: g.quadros.map(([t, p, s]) => [t, espelha(p), s]) }; };

/** O chute da perna de trás feito com a perna da frente, sem trocar a base: o miolo é o da técnica virada, e a entrada e a volta são a guarda de quem chuta, com o pé de trás alcançando o da frente antes de a perna subir. */
export const daFrente = (g, guarda, o = {}) => { const v = outro(g), n = v.quadros.length, { L, R, dL, dR, mL, mR, sL, sR, ...pes } = guarda, junto = { ...guarda, q: [0, guarda.q[1] - 0.01, 0.04], pD: [guarda.pD[0], guarda.pD[1] * 0.45, guarda.pD[2], 14, 12] }; return { ...v, quadros: v.quadros.map(([t, p, s], i) => i === 0 ? [t, { ...junto, ...o[0] }, s] : i === n - 2 ? [t, { ...guarda, q: [0, guarda.q[1] - 0.01, 0.03], ...o[4] }, s] : [t, { ...p, ...o.maos, ...o[i] }, s]) }; };

/** A pose do impacto de uma técnica, para compor rajadas. */
export const batida = (g) => (g.quadros.find((k) => k[2]) || g.quadros.find((k) => k[0] >= 1))[1];

/** A mesma técnica com outra mão no lugar do punho fechado. `l` = 'L' ou 'R'; `forma` = a de ../maos.js; `dobra` = a dobra do punho em cada quadro-chave (negativa: a palma vai à frente); `giro` = o giro do antebraço, onde muda. */
export const comMao = (g, l, forma, dobra = [0, -24, -58, -54, -16], giro = []) => ({ ...g, quadros: g.quadros.map(([t, p, s], i) => { if (!Array.isArray(p[l]) || i >= dobra.length) return [t, p, s]; const { ['m' + l]: _, ...q } = p, b = p[l]; return [t, { ...q, ['d' + l]: forma, [l]: [b[0], b[1], b[2], b[3], giro[i] ?? b[4], b[5] || 0, dobra[i]] }, s]; }) });

/** A mesma técnica numa base mais funda e mais comprida: `a` = quanto a bacia desce, `e` e `d` = quanto cada pé se afasta do outro. Só mexe nos quadros com os dois pés no chão. */
export const funda = (g, a = 0.08, e = 0.08, d = 0.08) => ({ ...g, quadros: g.quadros.map(([t, p, s]) => { const pes = [p.pE, p.pD]; if (!p.q || pes.some((f) => f && !Array.isArray(f))) return [t, p, s]; return [t, { ...p, q: [p.q[0], p.q[1] - a, p.q[2]], ...(p.pE && { pE: [p.pE[0], p.pE[1] + (p.pE[1] < 0 ? -d : e), ...p.pE.slice(2)] }), ...(p.pD && { pD: [p.pD[0], p.pD[1] + (p.pD[1] < 0 ? -d : e), ...p.pD.slice(2)] }) }, s]; }) });

// ---------- mãos ----------
/** Direto da mão da frente: o pé da frente pisa, o ombro entra e cobre o queixo, o punho gira no fim. */
export const jab = (v, o = {}) => { const { h, z, x, i, t, D, fE, aE } = V(v); return monta({ membro: 'Left', alvo: 'cabeca', reto: true }, o, [
  [0, { ...D, ...fE, q: [0, h + 0.01, -0.05], qr: [i, -24, 0], t: [t, 14, 0], L: aE, pE: [x, z - 0.08, 0, 0, 8], pD: [x + 0.02, -0.25, 40, 4, 8] }],
  [0.52, { ...D, ...fE, q: [0, h, 0.05], qr: [i, -34, 0], t: [t, 0, 0], L: [-4, 8, 0.64, 24, 44], sL: 8, pE: [x, z + 0.02, -2, 0, 8, 0.035], pD: [x + 0.02, -0.25, 44, 26, 8] }],
  [1, { ...D, ...fE, q: [0.01, h - 0.02, 0.15], qr: [i + 2, -47, 0], t: [t, -19, -2], c: [2, 5, 0], L: [-16, 7, 0.985, 42, 90], sL: 18, pE: [x, z + 0.08, -4, 0, 9], pD: [x + 0.02, -0.24, 50, 40, 6] }],
  [1.9, { ...D, ...fE, q: [0.01, h - 0.02, 0.15], qr: [i + 2, -48, 0], t: [t, -20, -2], c: [2, 5, 0], L: [-16, 7, 0.96, 42, 90], sL: 16, pE: [x, z + 0.08, -4, 0, 9], pD: [x + 0.02, -0.24, 50, 38, 6] }],
  [2.4, { ...D, ...fE, q: [0, h, 0.06], qr: [i, -36, 0], t: [t, 4, 0], L: [-6, 9, 0.56, 18, 40], sL: 8, pE: [x, z, -2, 0, 8], pD: [x + 0.02, -0.25, 44, 16, 8] }], [3, {}]]); };
/** Direto da mão de trás. O quadril gira primeiro, com o punho ainda no queixo; o calcanhar de trás abre e o ombro fecha a guarda no fim. */
export const direto = (v, o = {}) => { const { h, z, x, i, t, E, fD, aD } = V(v); return monta({ membro: 'Right', alvo: 'cabeca', reto: true, arco: { incl: 0.2, de: -1.4, ate: 0.8, raio: 1.5, alto: 1.65 } }, o, [
  [0, { ...E, ...fD, q: [-0.01, h, -0.06], qr: [i, -46, 0], t: [t, 0, 0], R: aD, pE: [x, z - 0.05, 0, 0, 8], pD: [x + 0.03, -0.29, 48, 6, 10] }],
  [0.56, { ...E, ...fD, q: [0.02, h - 0.02, 0.05], qr: [i + 2, -8, 0], t: [t, -8, 0], R: [-6, 9, 0.47, 28, 40], sR: 8, pE: [x, z, 0, 0, 8], pD: [x + 0.02, -0.28, 26, 36, 4] }],
  [1, { ...E, ...fD, q: [0.04, h - 0.03, 0.16], qr: [i + 4, 26, 2], t: [t + 2, 24, 4], c: [2, -8, 4], R: [-21, 7, 0.985, 50, 90], sR: 20, pE: [x, z + 0.04, 0, 0, 12], pD: [x, -0.27, 2, 56, -6] }],
  [2, { ...E, ...fD, q: [0.045, h - 0.04, 0.17], qr: [i + 4, 32, 2], t: [t + 3, 28, 4], c: [2, -10, 4], R: [-26, 5, 0.95, 50, 90], sR: 18, pE: [x, z + 0.04, 0, 0, 12], pD: [x, -0.27, -4, 58, -6] }],
  [2.45, { ...E, ...fD, q: [0.02, h, 0.06], qr: [i, -8, 0], t: [t, 14, 0], R: [-14, 11, 0.55, 24, 50], sR: 8, pE: [x, z, 0, 0, 8], pD: [x + 0.02, -0.27, 24, 30, 4] }], [3, {}]]); };
/** Gancho da mão da frente: o peso está na perna da frente, o cotovelo sobe à linha do ombro e o antebraço viaja deitado, preso ao giro do quadril; o pé da frente gira junto. */
export const gancho = (v, o = {}) => { const { h, z, x, i, t, D, fE } = V(v); return monta({ membro: 'Left', alvo: 'cabeca', arco: { incl: 0.15, de: 1.7, ate: -0.9, raio: 1.45, alto: 1.65 } }, o, [
  [0, { ...D, ...fE, q: [0.05, h - 0.03, 0.02], qr: [i, -4, 2], t: [t, 22, -3], L: [18, -8, 0.46, 46, 26], pE: [x, z - 0.05, 8, 0, 12], pD: [x + 0.02, -0.22, 30, 14, 8] }],
  [0.56, { ...D, ...fE, q: [0.05, h - 0.05, 0.07], qr: [i, -12, 2], t: [t, 18, -5], L: [54, -2, 0.58, 88, 56], sL: 8, pE: [x, z, 0, 8, 12], pD: [x + 0.02, -0.23, 36, 10, 10] }],
  [1, { ...D, ...fE, q: [0.01, h - 0.02, 0.17], qr: [i + 2, -52, -2], t: [t, -24, -4], c: [0, 10, -2], L: [-2, 7, 0.71, 94, 86], sL: 18, pE: [x, z + 0.02, -34, 40, 2], pD: [x + 0.02, -0.24, 54, 4, 12] }],
  [2, { ...D, ...fE, q: [-0.01, h - 0.02, 0.17], qr: [i + 2, -68, -2], t: [t, -34, -4], c: [0, 14, -2], L: [-38, 5, 0.62, 94, 86], sL: 14, pE: [x, z + 0.02, -46, 44, 0], pD: [x + 0.02, -0.24, 60, 0, 12] }],
  [2.48, { ...D, ...fE, q: [0, h, 0.06], qr: [i, -40, 0], t: [t, 0, 0], L: [-14, 8, 0.5, 34, 44], sL: 8, pE: [x, z, -12, 12, 8], pD: [x + 0.02, -0.25, 44, 0, 10] }], [3, {}]]); };
/** Gancho de baixo para cima da mão de trás: agacha sobre a perna de trás e sobe com as duas; o punho chega com a palma para ele. */
export const uper = (v, o = {}) => { const { h, z, x, i, t, E, fD } = V(v); return monta({ membro: 'Right', alvo: 'cabeca', forte: true, arco: { incl: 1.35, de: -1.8, ate: 1.2, raio: 1.6, alto: 1.5 } }, o, [
  [0, { ...E, ...fD, q: [-0.02, h - 0.08, -0.03], qr: [i + 4, -44, -3], t: [t + 6, -4, -6], R: [4, -24, 0.46, 24, -10], pE: [x, z - 0.06, 0, 0, 12], pD: [x + 0.03, -0.26, 42, 8, 12] }],
  [0.56, { ...E, ...fD, q: [-0.05, h - 0.2, -0.02], qr: [i + 10, -48, -6], t: [t + 12, -12, -12], c: [-8, 4, 2], R: [6, -58, 0.56, 24, -44], pE: [x + 0.01, z - 0.02, 0, 0, 18], pD: [x + 0.04, -0.26, 40, 14, 18] }],
  [1.02, { ...E, ...fD, q: [0.03, h + 0.06, 0.18], qr: [-4, 18, 3], t: [t - 18, 26, 8], c: [-4, -6, 0], R: [-15, 26, 0.66, 2, -82], sR: 12, pE: [x, z + 0.02, 0, 10, 8], pD: [x, -0.22, 4, 56, -2] }],
  [2, { ...E, ...fD, q: [0.035, h + 0.13, 0.16], qr: [-10, 30, 4], t: [t - 28, 32, 10], c: [-6, -8, 0], R: [-14, 66, 0.76, 0, -84], sR: 20, pE: [x, z + 0.02, 0, 30, 6], pD: [x, -0.2, 0, 64, -4] }],
  [2.5, { ...E, ...fD, q: [0.01, h + 0.03, 0.05], qr: [i - 4, -10, 0], t: [t - 8, 16, 2], R: [-14, 30, 0.54, 8, -10], sR: 8, pE: [x, z - 0.04, 0, 0, 8], pD: [x + 0.02, -0.25, 26, 26, 4] }], [3, {}]]); };
/** Sobremão: a cabeça sai da linha, para fora, e o punho passa por cima da guarda e cai. */
export const sobremao = (v, o = {}) => { const { h, z, x, i, t, E, fD } = V(v); return monta({ membro: 'Right', alvo: 'cabeca', forte: true, arco: { incl: 0.95, de: -1.9, ate: 1, raio: 1.7, alto: 1.6 } }, o, [
  [0, { ...E, ...fD, q: [-0.02, h - 0.02, -0.06], qr: [i, -48, 0], t: [t, -4, 0], R: [16, 6, 0.46, 40, 24], pE: [x, z - 0.08, 0, 0, 8], pD: [x + 0.03, -0.28, 48, 6, 10] }],
  [0.58, { ...E, ...fD, q: [0.02, h - 0.05, 0], qr: [i + 2, -40, 4], t: [t + 4, -22, 10], c: [2, 4, 6], R: [72, 48, 0.72, 78, 20], sR: 14, pE: [x + 0.02, z + 0.02, 4, 0, 10, 0.03], pD: [x + 0.03, -0.28, 44, 24, 8] }],
  [1, { ...E, ...fD, q: [0.08, h - 0.09, 0.22], qr: [i + 10, 24, 6], t: [t + 12, 30, 14], c: [-6, -10, 6], R: [-14, 16, 0.96, 82, 96], sR: 22, pE: [x + 0.03, z + 0.12, 4, 0, 18], pD: [x, -0.3, 2, 56, -4] }],
  [2, { ...E, ...fD, q: [0.09, h - 0.16, 0.24], qr: [i + 18, 34, 6], t: [t + 22, 36, 14], c: [-12, -10, 4], R: [-36, -34, 0.88, 74, 96], sR: 12, pE: [x + 0.03, z + 0.12, 4, 0, 22], pD: [x, -0.3, -2, 60, -4] }],
  [2.46, { ...E, ...fD, q: [0.03, h - 0.02, 0.08], qr: [i + 6, -4, 0], t: [t + 6, 16, 2], R: [-18, -4, 0.56, 30, 50], pE: [x, z, 0, 0, 10], pD: [x + 0.02, -0.28, 24, 32, 4] }], [3, {}]]); };
/** Cotovelada deitada (sok tat): a mão fica no próprio peito e quem viaja é a ponta do cotovelo, na altura do queixo. A outra mão marca a cabeça dele. */
export const cotovelada = (v, o = {}) => { const { h, z, x, i, t, E, D, fD } = V(v); return monta({ membro: 'Right', alvo: 'cabeca', mira: false, forte: true, arco: { incl: 0.12, de: -2, ate: 1, raio: 1.3, alto: 1.65 } }, o, [
  [0, { ...E, ...D, ...fD, q: [-0.01, h, -0.03], qr: [i, -42, 0], t: [t, 0, 0], L: [-4, 12, 0.7, 24, 50], pE: [x, z - 0.06, 0, 0, 8], pD: [x + 0.03, -0.27, 46, 6, 10] }],
  [0.56, { ...E, ...fD, q: [0.01, h - 0.02, 0.1], qr: [i, -16, 0], t: [t, -12, 0], L: [-10, 12, 0.88, 28, 70], R: [46, 6, 0.36, 98, 70], sR: 14, pE: [x, z + 0.06, 0, 0, 10, 0.03], pD: [x + 0.02, -0.25, 30, 34, 4] }],
  [1, { ...E, ...fD, q: [0.03, h - 0.01, 0.3], qr: [i, 36, 2], t: [t - 4, 34, 5], c: [2, -14, 4], R: [-62, 13, 0.34, 102, 90], sR: 28, pE: [x, z + 0.14, 2, 0, 14], pD: [x, -0.24, -2, 58, -6] }],
  [2, { ...E, ...fD, q: [0.03, h - 0.01, 0.31], qr: [i, 50, 2], t: [t - 2, 42, 5], c: [2, -20, 4], R: [-80, 9, 0.34, 102, 90], sR: 22, pE: [x, z + 0.14, 2, 0, 14], pD: [x, -0.24, -8, 62, -6] }],
  [2.46, { ...E, ...fD, q: [0.01, h, 0.1], qr: [i, -6, 0], t: [t, 16, 0], R: [-20, 10, 0.44, 40, 50], sR: 8, pE: [x, z, 0, 0, 8], pD: [x + 0.02, -0.26, 22, 30, 4] }], [3, {}]]); };
/** Martelo de mão: o punho sobe por trás da orelha e desce com a carne do punho, com a bacia afundando junto. */
export const martelo = (v, o = {}) => { const { h, z, x, i, t, E, fD } = V(v); return monta({ membro: 'Right', alvo: 'cabeca', forte: true, arco: { incl: 1.35, de: 1.9, ate: -0.5, raio: 1.65, alto: 1.5 } }, o, [
  [0, { ...E, ...fD, q: [-0.01, h, -0.04], qr: [i, -44, 0], t: [t, -2, 0], R: [14, 30, 0.46, 34, 20], pE: [x, z - 0.06, 0, 0, 8], pD: [x + 0.03, -0.27, 46, 6, 10] }],
  [0.6, { ...E, ...fD, q: [0, h + 0.07, -0.06], qr: [i - 10, -38, 2], t: [t - 18, -14, 4], c: [2, 0, 0], R: [38, 76, 0.78, 50, 0], sR: 18, pE: [x, z - 0.02, 0, 14, 6], pD: [x + 0.03, -0.27, 44, 32, 6] }],
  [1, { ...E, ...fD, q: [0.03, h - 0.08, 0.18], qr: [i + 12, 14, 0], t: [t + 10, 24, 0], c: [-6, -4, 0], R: [-10, 12, 0.93, 30, 0], sR: 8, pE: [x, z + 0.08, 0, 0, 16], pD: [x, -0.28, 6, 50, 0] }],
  [2, { ...E, ...fD, q: [0.04, h - 0.18, 0.2], qr: [i + 20, 22, 0], t: [t + 20, 28, 0], c: [-14, -4, 0], R: [-18, -34, 0.9, 30, 0], pE: [x, z + 0.08, 0, 0, 22], pD: [x, -0.28, 2, 56, 0] }],
  [2.46, { ...E, ...fD, q: [0.02, h, 0.07], qr: [i + 4, -6, 0], t: [t + 4, 14, 0], R: [-10, -2, 0.54, 26, 30], pE: [x, z, 0, 0, 9], pD: [x + 0.02, -0.27, 24, 30, 4] }], [3, {}]]); };

// ---------- pernas ----------
/** Circular do muay thai: o pé da frente pisa aberto, o de apoio gira na bola, o quadril vira por cima e quem bate é a canela. O braço do mesmo lado desce para dar o contrapeso; a outra mão fica colada no rosto. */
export const circular = (v, o = {}) => { const { h, z, x, i, t, E, D } = V(v), el = o.el ?? 8, k = Math.max(0, el) / 30, b = Math.max(0, -el) / 40; return monta({ membro: 'Pe', lado: 'Right', alvo: el > 18 ? 'cabeca' : el < -20 ? 'perna' : 'peito', arco: { incl: 0.18 + 0.3 * k, de: -2.2, ate: 1.2, raio: 1.75, alto: el < -20 ? 0.7 : 1.15 + 0.3 * k } }, o, [
  [0, { ...E, ...D, q: [0.03, h, 0.01], qr: [i, -26, 0], t: [t, 8, 0], pE: [x + 0.04, z - 0.08, 26, 0, 10, 0.02], pD: [x + 0.03, -0.27, 36, 24, 6] }],
  [0.42, { ...E, q: [0.07, h + 0.03, 0.05], qr: [i - 6, 6, -8], t: [t - 4, -4, 6], R: [20, 2, 0.62, 40, 36], pE: [x + 0.03, z - 0.1, 58, 20, 6], pD: { ar: [66, -48, 0.76], ponta: 34, j: 28 } }],
  [0.76, { ...E, q: [0.09, h + 0.06 - 0.05 * b, 0.09], qr: [-6 - 4 * k, 44, -18 - 8 * k], t: [t - 8 - 6 * k, -20, 12], c: [0, 0, 4], R: [50, -22, 0.8, 40, 30], pE: [x, z - 0.1, 92, 30, 2], pD: { ar: [48, el * 0.6 - 12, 0.84], ponta: 40, j: 14 } }],
  [1, { ...E, q: [0.1, h + 0.07 - 0.1 * b, 0.12], qr: [-8 - 8 * k, 76, -28 - 14 * k], t: [t - 8 - 8 * k, -30, 20 + 6 * k], c: [2, 0, 8], R: [76, -44, 0.93, 40, 20], sR: -4, pE: [x, z - 0.1, 116, 34, 0], pD: { ar: [2, el, 0.985], ponta: 42, j: 6 } }],
  [2, { ...E, q: [0.09, h + 0.06 - 0.1 * b, 0.1], qr: [-6 - 8 * k, 108, -24 - 12 * k], t: [t - 6 - 6 * k, -46, 16 + 6 * k], c: [0, 0, 6], R: [96, -50, 0.92, 40, 20], pE: [x, z - 0.1, 138, 30, 0], pD: { ar: [-46, el - 3, 0.95], ponta: 42, j: 6 } }],
  [2.46, { ...E, q: [0.05, h + 0.02, 0.04], qr: [i - 4, 40, -8], t: [t - 2, -6, 6], R: [44, -20, 0.7, 40, 30], pE: [x + 0.02, z - 0.12, 62, 10, 6], pD: { ar: [14, -38, 0.64], ponta: 26, j: 14 } }], [3, {}]]); };
/** Circular do karatê: o joelho sobe de lado, com o calcanhar colado na coxa, a canela estala e volta pelo mesmo caminho antes de o pé descer. */
export const mawashi = (v, o = {}) => { const { h, z, x, i, t, E, D } = V(v), el = o.el ?? 26, k = Math.max(0, el) / 30; return monta({ membro: 'Pe', lado: 'Right', alvo: el > 18 ? 'cabeca' : 'peito', arco: { incl: 0.4, de: -2.1, ate: 0.8, raio: 1.75, alto: 1.2 + 0.35 * k } }, o, [
  [0, { ...E, ...D, q: [0.03, h + 0.03, 0.02], qr: [i, -24, 0], t: [t, 8, 0], pE: [x, z - 0.12, 22, 0, 6], pD: { ar: [30, -58, 0.76], ponta: 30, j: 10 } }],
  [0.6, { ...E, ...D, q: [0.07, h + 0.09, 0.04], qr: [-6, 40, -26], t: [t - 8, -20, 16], c: [0, 0, 4], pE: [x - 0.04, z - 0.18, 80, 14, 0], pD: { ar: [56, 8 + el * 0.3, 0.42], ponta: 44, j: 16 } }],
  [1, { ...E, q: [0.08, h + 0.1, 0.08], qr: [-12 - 6 * k, 74, -36 - 8 * k], t: [t - 14, -30, 24], c: [2, 0, 8], R: [58, -38, 0.84, 30, 20], pE: [x - 0.04, z - 0.18, 108, 22, 0], pD: { ar: [0, el, 0.985], ponta: 48, j: 6 } }],
  [1.7, { ...E, q: [0.08, h + 0.1, 0.07], qr: [-12, 78, -34], t: [t - 12, -32, 22], c: [2, 0, 8], R: [58, -36, 0.8, 30, 20], pE: [x - 0.04, z - 0.18, 110, 18, 0], pD: { ar: [-4, el - 4, 0.95], ponta: 46, j: 6 } }],
  [2.2, { ...E, ...D, q: [0.06, h + 0.08, 0.04], qr: [-4, 52, -22], t: [t - 6, -22, 14], pE: [x - 0.04, z - 0.18, 90, 8, 0], pD: { ar: [40, 6, 0.44], ponta: 44, j: 18 } }],
  [2.6, { ...E, ...D, q: [0.03, h + 0.02, 0.02], qr: [i, 4, -4], t: [t, 0, 2], pE: [x, z - 0.12, 36, 0, 6], pD: { ar: [26, -52, 0.72], ponta: 20, j: 12 } }], [3, {}]]); };
/** Empurrão com a sola (teep, front kick): joelho no peito, quadril para a frente e a bola do pé empurra; os dedos voltam para a canela. Com a perna da frente. */
export const teep = (v, o = {}) => { const { h, z, x, i, t, E, D } = V(v), el = o.el ?? 4; return monta({ membro: 'Pe', lado: 'Left', alvo: 'barriga', reto: true, arco: { incl: 1.45, de: -1.7, ate: 0.4, raio: 1.7, alto: 1.15 } }, o, [
  [0, { ...E, ...D, q: [-0.03, h + 0.03, -0.05], qr: [i - 4, -22, 1], t: [t, 8, 0], pE: { ar: [2, -44, 0.64], ponta: 2, j: 5, dedos: 16 }, pD: [x - 0.03, -0.17, 40, 0, 8] }],
  [0.56, { ...E, ...D, q: [-0.05, h + 0.08, -0.07], qr: [-8, -16, 3], t: [t, 6, -2], pE: { ar: [-2, 24, 0.42], ponta: -14, j: 8, dedos: 34 }, pD: [x - 0.05, -0.12, 42, 8, 6] }],
  [1, { ...D, q: [-0.05, h + 0.07, 0.12], qr: [-26, -8, 5], t: [t + 2, 0, -3], c: [8, 0, 0], L: [44, -46, 0.86, 40, 20], pE: { ar: [-5, el, 0.985], ponta: 0, j: 2, dedos: 38 }, pD: [x - 0.05, -0.1, 52, 38, 2] }],
  [2, { ...D, q: [-0.05, h + 0.07, 0.14], qr: [-27, -6, 5], t: [t + 2, -2, -3], c: [8, 0, 0], L: [48, -48, 0.86, 40, 20], pE: { ar: [-5, el - 2, 0.97], ponta: 0, j: 2, dedos: 38 }, pD: [x - 0.05, -0.1, 54, 40, 2] }],
  [2.4, { ...E, ...D, q: [-0.04, h + 0.05, 0.03], qr: [-4, -20, 2], t: [t, 8, 0], pE: { ar: [-2, 4, 0.5], ponta: -4, j: 8, dedos: 20 }, pD: [x - 0.03, -0.15, 42, 8, 6] }], [3, {}]]); };
/** Joelhada no clinche: as duas mãos trazem a nuca, a perna de trás passa por baixo do quadril e o quadril empurra o joelho; o corpo se inclina para trás para ele subir mais. */
export const joelhada = (v, o = {}) => { const { h, z, x, i, t } = V(v), M = o.maos ?? { dL: 'aberta', dR: 'aberta' }; return monta({ membro: 'Joelho', lado: 'Right', alvo: 'barriga', arco: { incl: 1.45, de: -1.7, ate: 0.5, raio: 1.25, alto: 1.05 } }, o, [
  [0, { ...M, q: [0, h, 0], qr: [i + 4, -30, 0], t: [t + 4, 6, 0], L: [-8, 14, 0.86, 26, 56], R: [-14, 16, 0.86, 26, 56], pE: [x, z - 0.04, 6, 0, 8], pD: [x + 0.04, -0.34, 44, 24, 8] }],
  [0.5, { ...M, q: [0.02, h + 0.04, 0.1], qr: [2, -18, 0], t: [t, 2, 0], L: [-14, 14, 0.8, 36, 60], R: [-18, 15, 0.8, 36, 60], sL: 6, sR: 6, pE: [x - 0.02, z - 0.04, 18, 10, 4], pD: { ar: [160, -62, 0.8], ponta: 50, j: 6 } }],
  [1, { ...M, q: [0.04, h + 0.12, 0.3], qr: [-24, 14, -6], t: [t + 6, -8, 4], c: [4, 0, 0], L: [-20, -10, 0.56, 56, 64], R: [-22, -10, 0.56, 56, 64], pE: [x - 0.03, z, 40, 50, 0], pD: { ar: [-4, 24, 0.45], ponta: 54, j: 0 } }],
  [2, { ...M, q: [0.04, h + 0.12, 0.31], qr: [-25, 18, -6], t: [t + 10, -10, 4], c: [4, 0, 0], L: [-22, -22, 0.54, 56, 64], R: [-24, -22, 0.54, 56, 64], pE: [x - 0.03, z, 44, 52, 0], pD: { ar: [-4, 27, 0.44], ponta: 54, j: 0 } }],
  [2.44, { q: [0.02, h + 0.03, 0.1], qr: [2, -10, -2], t: [t, 6, 0], L: [-8, 6, 0.6, 30, 44], R: [-10, 8, 0.52, 28, 44], ...M, pE: [x - 0.01, z - 0.06, 18, 10, 4], pD: { ar: [8, -44, 0.7], ponta: 22, j: 8 } }], [3, {}]]); };
/** A joelhada do clinche, para dentro de um agarrão: `carga` = quando o joelho sai do chão, `bate` = quando chega; `maos` = o que as mãos prendem. Com `esq`, é a perna da frente. */
export const clinche = (v, carga, bate, maos, esq = false) => { const q = joelhada(v, { maos: {} }).quadros, p = (i, extra) => { const { L, R, ...corpo } = q[i][1], r = esq ? espelha(corpo) : corpo; return { ...r, ...maos, ...extra }; }; return [[carga, p(1)], [bate, p(2), 1], [bate + 0.07, p(3)]]; };
/** Chute lateral (yoko): o corpo fica de perfil, o joelho encolhe e o calcanhar sai em linha reta; o tronco deita para o outro lado. */
export const lateral = (v, o = {}) => { const { h, z, x, i, t, E, D } = V(v), el = o.el ?? 12; return monta({ membro: 'Pe', lado: 'Right', alvo: 'peito', forte: true, reto: true, arco: { incl: 1.1, de: -1.8, ate: 0.4, raio: 1.8, alto: 1.3 } }, o, [
  [0, { ...E, ...D, q: [0.02, h + 0.02, 0], qr: [i, -20, 0], t: [t, 6, 0], pE: [x - 0.02, z - 0.16, 26, 0, 6], pD: { ar: [30, -50, 0.7], ponta: 6, j: 10 } }],
  [0.58, { ...E, ...D, q: [0.05, h + 0.08, 0], qr: [0, 50, -16], t: [t - 4, -26, 12], c: [0, 0, 6], pE: [x - 0.05, z - 0.22, 88, 8, 0], pD: { ar: [14, 6, 0.4], ponta: -14, j: 22 } }],
  [1, { ...E, q: [0.08, h + 0.09, 0.08], qr: [-6, 84, -44], t: [t - 10, -34, 26], c: [2, 0, 12], R: [30, -40, 0.72, 40, 30], pE: [x - 0.05, z - 0.22, 122, 14, 0], pD: { ar: [0, el, 0.985], ponta: -16, j: 4 } }],
  [2, { ...E, q: [0.08, h + 0.09, 0.09], qr: [-6, 88, -44], t: [t - 10, -36, 26], c: [2, 0, 12], R: [30, -40, 0.72, 40, 30], pE: [x - 0.05, z - 0.22, 126, 16, 0], pD: { ar: [0, el - 1, 0.965], ponta: -16, j: 4 } }],
  [2.42, { ...E, ...D, q: [0.04, h + 0.06, 0.03], qr: [0, 46, -14], t: [t - 2, -20, 10], pE: [x - 0.04, z - 0.2, 78, 6, 2], pD: { ar: [16, -8, 0.44], ponta: 0, j: 20 } }], [3, {}]]); };
/** Giro de costas (ushiro-geri): o pé da frente cruza, a cabeça chega antes do corpo e o calcanhar entra em linha reta, com o joelho rente à perna de apoio. */
export const costas = (v, o = {}) => { const { h, z, x, i, t, E, D } = V(v), el = o.el ?? 8; return monta({ membro: 'Pe', lado: 'Right', giro: -360, alvo: 'peito', forte: true, reto: true, arco: { incl: 1.2, de: -1.9, ate: 0.3, raio: 1.85, alto: 1.3 } }, o, [
  [0, { ...E, ...D, q: [0, h, 0], qr: [i + 4, 14, 0], t: [t + 4, 12, 0], pE: [x - 0.06, 0.16, -10, 10, 8], pD: [x, -0.14, 40, 16, 8] }],
  [0.6, { ...E, ...D, q: [0.02, h + 0.05, 0], qr: [14, 34, -4], t: [t + 6, 18, 2], olho: 0.4, pE: [0, 0.06, 10, 26, 4], pD: { ar: [8, -32, 0.42], ponta: -6, j: 14 } }],
  [1, { q: [0.06, h + 0.08, 0.04], qr: [-6, 118, -30], t: [t + 8, 8, 18], c: [0, 0, 10], olho: 1, L: [30, -20, 0.66, 40, 40], R: [34, -44, 0.76, 40, 30], pE: [0, 0.06, 140, 18, 0], pD: { ar: [0, el, 0.985], ponta: -14, j: 6 } }],
  [2, { q: [0.06, h + 0.08, 0.05], qr: [-6, 122, -30], t: [t + 8, 8, 18], c: [0, 0, 10], olho: 1, L: [32, -22, 0.66, 40, 40], R: [36, -46, 0.76, 40, 30], pE: [0, 0.06, 144, 20, 0], pD: { ar: [0, el - 2, 0.965], ponta: -14, j: 6 } }],
  [2.45, { ...E, ...D, q: [0.03, h + 0.04, 0.02], qr: [2, 40, -8], t: [t, 2, 6], pE: [x - 0.06, 0.12, 60, 10, 4], pD: { ar: [10, -36, 0.58], ponta: 14, j: 14 } }], [3, {}]]); };
/** Gancho de calcanhar girando (armada, ura-mawashi): o corpo dá a volta e a perna vem atrasada, reta, varrendo de dentro para fora com o calcanhar. */
export const armada = (v, o = {}) => { const { h, x, i, t, E, D } = V(v), el = o.el ?? 26; return monta({ membro: 'Pe', lado: 'Right', giro: -360, alvo: 'cabeca', forte: true, solto: true, mira: false, arco: { incl: -0.32, de: 2.3, ate: -1.3, raio: 1.95, alto: 1.4 } }, o, [
  [0, { ...E, ...D, q: [0, h - 0.02, 0], qr: [i + 4, 20, 0], t: [t, 18, 0], pE: [x - 0.07, 0.14, -14, 8, 10], pD: [x + 0.02, -0.12, 34, 20, 10] }],
  [0.58, { ...E, ...D, q: [0.02, h, 0], qr: [i + 6, 40, -4], t: [t + 4, 22, 4], olho: 0.5, pE: [0, 0.05, 10, 30, 10], pD: { ar: [-30, -36, 0.74], ponta: 10, j: 14 } }],
  [0.84, { q: [0.05, h + 0.06, 0.02], qr: [-4, 128, -26], t: [t, 0, 18], c: [0, 0, 8], olho: 0.9, L: [50, -6, 0.8, 50, 40], R: [64, -8, 0.8, 50, 40], pE: [0, 0.04, 110, 34, 4], pD: { ar: [-52, el - 10, 0.96], ponta: 6, j: 8 } }],
  [1, { q: [0.06, h + 0.08, 0.02], qr: [-8, 104, -36], t: [t, -6, 24], c: [0, 0, 10], L: [58, 4, 0.86, 50, 40], R: [76, -14, 0.86, 50, 40], pE: [0, 0.04, 104, 36, 2], pD: { ar: [-2, el, 0.985], ponta: 4, j: 6 } }],
  [2, { q: [0.05, h + 0.06, 0.02], qr: [-6, 48, -26], t: [t - 2, -14, 18], L: [70, -6, 0.86, 50, 40], R: [50, -30, 0.84, 50, 40], pE: [0, 0.05, 60, 28, 4], pD: { ar: [54, el - 12, 0.94], ponta: 14, j: 10 } }],
  [2.45, { ...E, ...D, q: [0.02, h, 0], qr: [i, 0, -6], t: [t, 4, 4], pE: [x - 0.05, 0.14, 24, 10, 8], pD: { ar: [70, -50, 0.78], ponta: 20, j: 12 } }], [3, {}]]); };
/** Calcanhar que cai (kakato): a perna sobe reta por fora, acima da cabeça dele, e desce como um machado. */
export const machado = (v, o = {}) => { const { h, z, x, i, t, E, D } = V(v); return monta({ membro: 'Pe', lado: 'Right', alvo: 'cabeca', forte: true, arco: { incl: 1.5, de: 1.9, ate: -0.6, raio: 1.85, alto: 1.3 } }, o, [
  [0, { ...E, ...D, q: [0.02, h + 0.02, 0.01], qr: [i, -22, 0], t: [t, 8, 0], pE: [x - 0.03, z - 0.18, 14, 0, 6], pD: { ar: [22, -44, 0.8], ponta: 20, j: 8 } }],
  [0.62, { ...E, q: [0.04, h + 0.11, 0.03], qr: [-20, 10, -10], t: [t + 6, -8, 8], c: [0, 0, 0], R: [40, -30, 0.8, 40, 30], pE: [x - 0.05, z - 0.22, 34, 44, 0], pD: { ar: [12, 74, 0.93], ponta: -6, j: 4 } }],
  [1, { ...E, q: [0.04, h + 0.08, 0.14], qr: [-16, 14, -10], t: [t + 4, -8, 8], c: [2, 0, 2], R: [62, -36, 0.86, 40, 30], pE: [x - 0.05, z - 0.2, 40, 26, 0], pD: { ar: [0, 26, 0.985], ponta: -14, j: 2 } }],
  [2, { ...E, q: [0.04, h - 0.02, 0.18], qr: [4, 8, -4], t: [t + 14, 0, 4], c: [-6, 0, 0], R: [66, -30, 0.84, 40, 30], pE: [x - 0.03, z - 0.18, 30, 4, 6], pD: { ar: [2, -38, 0.96], ponta: -10, j: 4 } }],
  [2.45, { ...E, ...D, q: [0.02, h, 0.07], qr: [i, -8, 0], t: [t + 4, 6, 0], pE: [x, z - 0.12, 14, 0, 8], pD: { ar: [8, -52, 0.8], ponta: 4, j: 8 } }], [3, {}]]); };
/** Meia-lua de compasso: a mão vai ao chão ao lado do pé de apoio, a cabeça olha por baixo do braço e o calcanhar passa por cima, num compasso. */
export const compasso = (v, o = {}) => { const { h, i, t, E, D } = V(v), el = o.el ?? 24; return monta({ membro: 'Pe', lado: 'Right', giro: -360, alvo: 'cabeca', forte: true, solto: true, mira: false, arco: { incl: -0.5, de: 2.5, ate: -1.3, raio: 2, alto: 1.15 } }, o, [
  [0, { ...E, ...D, q: [0, h - 0.06, 0], qr: [i + 12, 24, 0], t: [t + 10, 18, 0], pE: [0.02, 0.18, -18, 6, 14], pD: [0.1, -0.2, 34, 30, 12] }],
  [0.5, { q: [0.03, h - 0.2, 0], qr: [40, 58, -6], t: [t + 24, 14, 0], c: [-14, 8, 0], olho: 0.6, L: [24, -62, 0.92, 40, 30], R: [30, -58, 0.9, 40, 30], dL: 'aberta', dR: 'aberta', pE: [0, 0.08, 30, 24, 20], pD: { ar: [92, -42, 0.95], ponta: 26, j: 8 } }],
  [0.8, { q: [0.04, h - 0.1, -0.02], qr: [58, 128, -22], t: [t + 26, 6, 6], c: [-26, 0, 0], olho: 1, L: { chao: [0.34, 0.3], c: 40 }, R: [70, 10, 0.7, 60, 40], dL: 'aberta', dR: 'aberta', pE: [0, 0.04, 100, 30, 12], pD: { ar: [-4, 4, 0.97], ponta: 0, j: 6 } }],
  [1, { q: [0.05, h - 0.06, -0.02], qr: [54, 122, -34], t: [t + 24, 0, 8], c: [-30, 0, 0], olho: 1, L: { chao: [0.44, -0.24], c: 40 }, R: [84, 14, 0.8, 60, 40], dL: 'aberta', dR: 'aberta', pE: [0, 0.04, 112, 34, 8], pD: { ar: [-2, el, 0.985], ponta: -4, j: 4 } }],
  [2, { q: [0.04, h - 0.1, 0], qr: [44, 70, -26], t: [t + 22, 4, 6], c: [-24, 0, 0], olho: 1, L: { chao: [0.4, -0.1], c: 40 }, R: [70, 0, 0.8, 60, 40], dL: 'aberta', dR: 'aberta', pE: [0, 0.05, 70, 28, 12], pD: { ar: [62, el - 18, 0.95], ponta: 8, j: 8 } }],
  [2.45, { ...E, ...D, q: [0.02, h - 0.1, 0.02], qr: [i + 14, 6, -4], t: [t + 12, 6, 2], pE: [0.04, 0.18, 24, 12, 14], pD: { ar: [96, -50, 0.84], ponta: 24, j: 12 } }], [3, {}]]); };
/** Meia-lua de frente: a perna de trás sobe reta por fora e passa na frente do rosto dele, de fora para dentro, com o corpo de pé. */
export const meiaLua = (v, o = {}) => { const { h, z, x, i, t, E, D } = V(v), el = o.el ?? 30; return monta({ membro: 'Pe', lado: 'Right', alvo: 'cabeca', solto: true, mira: false, arco: { incl: 0.5, de: -1.9, ate: 1.4, raio: 1.9, alto: 1.35 } }, o, [
  [0, { ...E, ...D, q: [0.02, h, 0.01], qr: [i, -20, 0], t: [t, 8, 0], pE: [x - 0.03, z - 0.2, 16, 0, 8], pD: { ar: [40, -50, 0.88], ponta: 20, j: 8 } }],
  [0.6, { ...E, q: [0.05, h + 0.07, 0.02], qr: [-12, 0, -12], t: [t, -8, 10], R: [60, -20, 0.8, 50, 40], pE: [x - 0.05, z - 0.24, 30, 18, 2], pD: { ar: [66, el - 8, 0.95], ponta: 6, j: 6 } }],
  [1, { ...E, q: [0.05, h + 0.09, 0.04], qr: [-18, 28, -12], t: [t + 2, -18, 10], c: [2, 0, 4], R: [80, -14, 0.86, 50, 40], pE: [x - 0.05, z - 0.24, 50, 26, 0], pD: { ar: [-2, el + 4, 0.985], ponta: 0, j: 4 } }],
  [2, { ...E, q: [0.04, h + 0.05, 0.02], qr: [-10, 62, -4], t: [t + 2, -30, 4], R: [92, -20, 0.86, 50, 40], pE: [x - 0.05, z - 0.24, 80, 16, 2], pD: { ar: [-64, el - 16, 0.95], ponta: 10, j: 4 } }],
  [2.45, { ...E, ...D, q: [0.02, h, 0.01], qr: [i, 30, 0], t: [t, -6, 0], pE: [x - 0.02, z - 0.2, 50, 0, 8], pD: { ar: [-30, -52, 0.8], ponta: 20, j: 10 } }], [3, {}]]); };
/** Queixada: a perna da frente cruza por dentro e varre para fora com a borda do pé. */
export const queixada = (v, o = {}) => { const { h, x, i, t, E, D } = V(v), el = o.el ?? 28; return monta({ membro: 'Pe', lado: 'Left', alvo: 'cabeca', solto: true, mira: false, arco: { incl: 0.45, de: -1.7, ate: 1.5, raio: 1.85, alto: 1.35 } }, o, [
  [0, { ...E, ...D, q: [-0.02, h - 0.02, 0], qr: [i, -34, 0], t: [t, -4, 0], pE: [x - 0.08, 0.1, -20, 12, 8], pD: [x - 0.02, -0.1, 50, 0, 10] }],
  [0.6, { ...D, q: [-0.04, h + 0.06, 0.01], qr: [-10, -46, 8], t: [t, -10, -8], L: [70, -10, 0.8, 50, 40], pE: { ar: [-58, el - 14, 0.92], ponta: 8, j: 4 }, pD: [x - 0.05, -0.05, 62, 20, 2] }],
  [1, { ...D, q: [-0.05, h + 0.08, 0.03], qr: [-16, -16, 12], t: [t, 10, -10], c: [2, 0, -4], L: [84, -4, 0.86, 50, 40], pE: { ar: [2, el, 0.985], ponta: -4, j: 4 }, pD: [x - 0.05, -0.05, 40, 28, 0] }],
  [2, { ...D, q: [-0.04, h + 0.05, 0.02], qr: [-8, 16, 10], t: [t, 18, -8], L: [90, -14, 0.86, 50, 40], pE: { ar: [70, el - 12, 0.95], ponta: 6, j: 8 }, pD: [x - 0.05, -0.05, 16, 18, 4] }],
  [2.45, { ...E, ...D, q: [-0.01, h, 0], qr: [i, -10, 2], t: [t, 10, 0], pE: { ar: [40, -56, 0.84], ponta: 14, j: 10 }, pD: [x, -0.12, 30, 0, 10] }], [3, {}]]); };
/** Rasteira: desce sobre a perna da frente com a mão no chão e a outra perna varre rente ao piso, com o peito do pé. */
export const rasteira = (v, o = {}) => { const { i, t, E, D } = V(v); return monta({ membro: 'Pe', lado: 'Right', giro: 360, solto: true, alvo: 'perna', mira: false, arco: { incl: 0.04, de: -2.1, ate: 1.2, raio: 1.8, alto: 0.28 } }, o, [
  [0, { ...E, ...D, q: [0, 0.64, -0.02], qr: [i + 18, -34, 0], t: [t + 12, 0, 0], pE: [0.04, 0.12, 10, 30, 10], pD: { ar: [120, -44, 0.76], ponta: 14 } }],
  [0.66, { q: [0.07, 0.36, -0.02], qr: [22, 6, -16], t: [t + 18, -8, 0], c: [-14, 0, 0], L: { chao: [0.36, 0.34], c: 40 }, R: [92, 6, 0.86, 50, 40], dL: 'aberta', pE: [0.02, 0.04, 10, 58, 22], pD: { ar: [84, -13, 0.97], ponta: 30 } }],
  [1.02, { q: [0.07, 0.34, 0], qr: [18, 26, -20], t: [t + 18, -20, 4], c: [-14, 0, 0], L: { chao: [0.38, 0.22], c: 40 }, R: [104, 12, 0.9, 50, 40], dL: 'aberta', pE: [0.02, 0.04, 20, 60, 22], pD: { ar: [4, -11, 0.985], ponta: 34 } }],
  [2, { q: [0.07, 0.36, 0], qr: [16, 56, -18], t: [t + 18, -36, 4], c: [-12, 0, 0], L: { chao: [0.38, 0.12], c: 40 }, R: [112, 12, 0.9, 50, 40], dL: 'aberta', pE: [0.02, 0.04, 44, 58, 22], pD: { ar: [-46, -12, 0.96], ponta: 34 } }],
  [2.5, { ...E, ...D, q: [0.03, 0.64, 0], qr: [i + 12, -8, 0], t: [t + 8, 6, 0], pE: [0.02, 0.2, 0, 30, 12], pD: { ar: [150, -52, 0.76], ponta: 24 } }], [3, {}]]); };
/** Pisão ou bênção: a sola inteira, de cima para a frente, com o peso do corpo atrás. Perna de trás. */
export const sola = (v, o = {}) => { const { h, z, x, i, t, E, D } = V(v), el = o.el ?? 0; return monta({ membro: 'Pe', lado: 'Right', alvo: 'peito', forte: true, reto: true, arco: { incl: 1.45, de: -1.8, ate: 0.4, raio: 1.75, alto: 1.2 } }, o, [
  [0, { ...E, ...D, q: [0.02, h, 0], qr: [i, -22, 0], t: [t, 8, 0], pE: [x - 0.02, z - 0.14, 12, 0, 8], pD: { ar: [8, -46, 0.68], ponta: 6, j: 8, dedos: 14 } }],
  [0.58, { ...E, ...D, q: [0.04, h + 0.08, 0], qr: [-8, -4, -3], t: [t + 2, 2, 2], c: [2, 0, 0], pE: [x - 0.04, z - 0.18, 24, 6, 4], pD: { ar: [2, 30, 0.42], ponta: -16, j: 10, dedos: 30 } }],
  [1, { q: [0.04, h + 0.05, 0.2], qr: [-22, 14, -6], t: [t + 6, -4, 4], c: [6, 0, 0], L: [46, -34, 0.8, 50, 40], R: [60, -40, 0.84, 50, 40], pE: [x - 0.04, z - 0.14, 36, 34, 0], pD: { ar: [0, el, 0.985], ponta: -6, j: 2, dedos: 30 } }],
  [2, { q: [0.04, h + 0.04, 0.23], qr: [-20, 16, -6], t: [t + 8, -4, 4], c: [6, 0, 0], L: [50, -36, 0.8, 50, 40], R: [64, -42, 0.84, 50, 40], pE: [x - 0.04, z - 0.14, 38, 36, 0], pD: { ar: [0, el - 3, 0.97], ponta: -6, j: 2, dedos: 30 } }],
  [2.44, { ...E, ...D, q: [0.03, h + 0.02, 0.1], qr: [0, -6, -2], t: [t + 2, 6, 2], pE: [x - 0.02, z - 0.12, 18, 4, 6], pD: { ar: [4, -20, 0.52], ponta: 0, j: 10, dedos: 14 } }], [3, {}]]); };
/** Chute de frente do karatê (mae-geri): o joelho sobe apontando o alvo, a canela estala com a bola do pé e volta antes de pisar. Perna de trás. */
export const maeGeri = (v, o = {}) => { const { h, z, x, i, t, E, D } = V(v), el = o.el ?? 10; return monta({ membro: 'Pe', lado: 'Right', alvo: 'barriga', reto: true, arco: { incl: 1.45, de: -1.8, ate: 0.5, raio: 1.75, alto: 1.15 } }, o, [
  [0, { ...E, ...D, q: [0.02, h + 0.02, 0.02], qr: [i, -20, 0], t: [t, 6, 0], pE: [x - 0.02, z - 0.16, 12, 0, 8], pD: { ar: [6, -50, 0.66], ponta: 20, j: 6, dedos: 10 } }],
  [0.56, { ...E, ...D, q: [0.03, h + 0.07, 0.04], qr: [-6, -2, -2], t: [t, 0, 2], pE: [x - 0.04, z - 0.18, 22, 0, 4], pD: { ar: [0, 26, 0.42], ponta: 26, j: 6, dedos: 36 } }],
  [1, { ...E, ...D, q: [0.03, h + 0.06, 0.16], qr: [-18, 14, -4], t: [t + 6, -6, 3], c: [4, 0, 0], pE: [x - 0.04, z - 0.18, 32, 16, 0], pD: { ar: [-1, el, 0.985], ponta: 34, j: 2, dedos: 44 } }],
  [1.7, { ...E, ...D, q: [0.03, h + 0.06, 0.16], qr: [-17, 14, -4], t: [t + 6, -6, 3], c: [4, 0, 0], pE: [x - 0.04, z - 0.18, 32, 14, 0], pD: { ar: [-1, el - 1, 0.96], ponta: 32, j: 2, dedos: 42 } }],
  [2.16, { ...E, ...D, q: [0.03, h + 0.06, 0.07], qr: [-6, 2, -2], t: [t, 0, 2], pE: [x - 0.04, z - 0.18, 24, 0, 2], pD: { ar: [0, 14, 0.44], ponta: 24, j: 6, dedos: 24 } }],
  [2.6, { ...E, ...D, q: [0.02, h, 0.06], qr: [i, -10, 0], t: [t, 4, 0], pE: [x - 0.02, z - 0.14, 14, 0, 8], pD: { ar: [6, -52, 0.72], ponta: 12, j: 8, dedos: 6 } }], [3, {}]]); };
/** Mão em cutelo (shuto): arma atrás da orelha com a palma para fora, a outra mão mira, e o fio da mão cai no pescoço com o quadril travando a base. */
export const cutelo = (v, o = {}) => { const { h, z, x, i, t, E } = V(v); return monta({ membro: 'Right', alvo: 'cabeca', arco: { incl: 0.55, de: -2, ate: 1, raio: 1.6, alto: 1.6 } }, o, [
  [0, { q: [-0.01, h + 0.02, -0.06], qr: [i, -46, 0], t: [t, -4, 0], L: [-4, 4, 0.8, 26, 60], R: [30, 26, 0.5, 60, 20], dL: 'faca', dR: 'faca', pE: [x, z - 0.1, 0, 0, 8], pD: [x + 0.03, -0.3, 46, 4, 10] }],
  [0.58, { q: [-0.02, h + 0.04, -0.08], qr: [i - 4, -56, 2], t: [t - 6, -18, 4], c: [2, 6, 0], L: [-10, 8, 0.95, 26, 88], R: [58, 42, 0.56, 92, -24], dL: 'faca', dR: 'faca', sR: 14, pE: [x, z - 0.04, 0, 10, 6], pD: [x + 0.03, -0.3, 50, 0, 14] }],
  [1, { ...E, q: [0.04, h - 0.08, 0.22], qr: [i + 4, 22, 2], t: [t + 6, 24, 4], c: [0, -8, 2], R: [-16, 12, 0.95, 62, -52], dR: 'faca', sR: 14, pE: [x, z + 0.12, 0, 0, 14], pD: [x, -0.42, 24, 12, 0] }],
  [2, { ...E, q: [0.045, h - 0.12, 0.23], qr: [i + 6, 30, 2], t: [t + 10, 30, 6], c: [0, -10, 2], R: [-42, -6, 0.9, 62, -52], dR: 'faca', sR: 10, pE: [x, z + 0.12, 0, 0, 16], pD: [x, -0.42, 20, 18, 0] }],
  [2.46, { ...E, q: [0.02, h - 0.02, 0.09], qr: [i, -8, 0], t: [t, 14, 0], R: [-24, -20, 0.62, 40, 10], dR: 'faca', pE: [x, z, 0, 0, 10], pD: [x + 0.02, -0.34, 34, 8, 6] }], [3, {}]]); };
/** Voadora lateral (tobi-yoko-geri): o corpo de perfil no ar, a perna de baixo recolhida e o calcanhar em linha com o ombro. */
export const voaLateral = (v, o = {}) => { const { E, D } = V(v); return monta({ membro: 'Pe', lado: 'Right', alvo: 'peito', solto: true, reto: true, arco: { incl: 1.35, de: -1.6, ate: 0.3, raio: 1.8, alto: 1.3 } }, o, [
  [0, { ...E, ...D, q: [0, 0.95, 0], qr: [10, -10, 0], t: [14, 4, 0], pE: { ar: [10, -50, 0.56], ponta: 30, j: 10 }, pD: { ar: [12, -34, 0.5], ponta: 8, j: 14 } }],
  [0.55, { ...E, ...D, q: [0, 1, -0.02], qr: [0, 46, -20], t: [4, -16, 10], pE: { ar: [20, -40, 0.44], ponta: 40, j: 30 }, pD: { ar: [16, 4, 0.4], ponta: -12, j: 24 } }],
  [1, { q: [0, 1.02, 0.08], qr: [-6, 84, -46], t: [-4, -34, 22], c: [2, 0, 12], L: [-6, 16, 0.5, 40, 40], R: [44, -26, 0.86, 50, 40], pE: { ar: [36, -34, 0.42], ponta: 46, j: 40 }, pD: { ar: [0, 4, 0.985], ponta: -16, j: 6 } }],
  [2, { q: [0, 1.02, 0.09], qr: [-6, 88, -46], t: [-4, -36, 22], c: [2, 0, 12], L: [-6, 14, 0.5, 40, 40], R: [48, -28, 0.86, 50, 40], pE: { ar: [36, -36, 0.42], ponta: 46, j: 40 }, pD: { ar: [0, 1, 0.97], ponta: -16, j: 6 } }],
  [2.5, { ...E, ...D, q: [0, 0.95, 0], qr: [10, 0, 0], t: [16, 6, 0], pE: { ar: [6, -66, 0.85], ponta: 24 }, pD: { ar: [6, -56, 0.8], ponta: 24 } }], [3, {}]]); };
