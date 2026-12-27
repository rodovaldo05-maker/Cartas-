// O remate do Arauto das Sombras (a cena está em ../provocacoes/possessao.js). Três vozes na mesma cabeça e nenhuma manda: ele acorda aos solavancos, anda solto como quem dança com ninguém, para no meio
// para ouvir uma delas, encosta demais no rival, dá dois tapinhas no ombro e esvazia. No corpo novo ri, troca de dono três vezes, espana o ombro e desfila até a porta.
import { I } from '../motor.js';
import { braco, entre } from './comum.js';

/** As horas da cena, em segundos do remate. */
export const HORAS = (() => {
  const saem = [7.05, 7.5, 7.95], almas = saem.map((t) => t + 0.62), surta = almas[2] + 0.14, troca = surta + 2.5, inteiro = troca + 0.62, sai = inteiro + 2.1, corte1 = sai + 2, corte2 = corte1 + 2.5;
  return { anda: 1.02, gira: [2.3, 2.98], ouve: 3.05, vai2: 3.98, chega: 4.86, toca: 6.02, tapas: [6.3, 6.56], saem, almas, cai: almas[2] + 0.1, surta, troca, inteiro, donos: [[inteiro + 0.5, 0], [inteiro + 0.95, 1], [inteiro + 1.38, 2]], sai, cafune: sai + 0.86, corte1, volta: [corte1 + 1.12, corte1 + 1.8], corte2, limiar: corte2 + 0.75, fecha: corte2 + 2.4, corte3: corte2 + 2.7, dur: corte2 + 4.4 };
})();
const H = HORAS, TAU = Math.PI * 2, liso = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, vai = (t, a, b) => liso((t - a) / (b - a)), janela = (t, a, b, c, d) => vai(t, a, b) * (1 - vai(t, c, d));
const juntas = (az, el, r, c = 40, g = 40, p = 0, d = 0) => ({ L: [az, el, r, c, g, p, d], R: [az, el, r, c, g, p, d] });
const PE = { pE: [0.11, 0.08, 12, 0, 5], pD: [0.12, -0.06, 24, 2, 5] }, LARGO = { pE: [0.18, 0.08, 18, 0, 10], pD: [0.19, -0.08, 28, 0, 10] };
const em = (h, t, c, op) => ({ q: [0, h, 0], qr: [0, 0, 0], t, c, olho: 0, ...PE, ...op }), SOLTOS = { ...juntas(16, -76, 0.95, 30, 30), dL: 'solta', dR: 'solta' }, L0 = { L: SOLTOS.L, dL: 'solta' };
const JOELHOS = { pE: [0.13, -0.3, 6, 66, 10], pD: [0.14, -0.33, -6, 66, 10] }, OMBRO = { ...L0, R: [-4, 6, 0.9, 50, 40], dR: 'aberta', sR: 14 }, CASCA = { q: [0, 0.31, -0.13], qr: [2, 0, -2], t: [30, -4, -4], c: [42, 4, -14], olho: 0, L: [26, -72, 0.86, 16, 34], R: [24, -70, 0.86, 16, 34], dL: 'solta', dR: 'solta', ...JOELHOS };
const DESFILE = em(0.985, [-10, 0, 0], [-10, 0, 0], { ...juntas(18, -66, 0.92, 36, 26), dL: 'solta', dR: 'solta' }), ABERTOS = { ...juntas(86, 6, 0.94, 80, -60, 0, -20), dL: 'aberta', dR: 'aberta' };

/** Os dois andares da cena: o de quem é levado por três vontades e o de passarela, um pé na frente do outro. */
const TORTO = { curta: 1.5, longa: 3, bracos() {}, anda: { agacha: 0.945, sobe: 0.034, alto: 0.11, base: -0.02, rebola: 0.062, gira: 17, quadril: 9, inclina: -5, joelho: 9, calcanhar: 24 } };
const PASSARELA = { curta: 1.6, longa: 3, bracos() {}, anda: { agacha: 0.968, sobe: 0.026, alto: 0.085, base: -0.05, rebola: 0.056, gira: 19, quadril: 9, inclina: -5, joelho: 2, calcanhar: 24 } };
/** Risadas [de, até, força] e estalos da cabeça [quando, gira, tomba, levanta]. */
const RISOS = [[2.3, 3, 0.8], [H.tapas[1] + 0.1, H.saem[0] + 0.1, 1], [H.troca + 0.2, H.donos[0][0], 1.25], [H.donos[2][0] + 0.45, H.sai, 0.6], [H.cafune + 0.25, H.corte1, 0.6], [H.volta[0], H.volta[1] + 0.3, 0.9], [H.limiar, H.limiar + 0.8, 0.5]];
const ESTALOS = [[1.5, 14, 24, 0], [1.95, -20, -22, 6], [4.2, 0, 26, 0], [4.55, 0, -26, 0], [H.sai + 0.5, 0, 22, -4], [H.corte1 + 0.55, 26, -16, 0], [H.corte1 + 2.15, -30, 20, 0], [H.corte2 + 0.4, 0, -24, 0]];
const soma = (c, o, k = 1) => { for (const n in o) c[I[n]] += o[n] * k; };

/** Por cima dos quadros: o corpo que acompanha cada passo, o riso que sacode e a cabeça que estala. */
function jeito(c, t, gd, anda) {
  if (gd && anda) {
    const p = gd.sw, vez = (s) => 0.5 + 0.5 * s * Math.cos((gd.ph - 0.05) * TAU), torto = anda * janela(t, H.anda, H.anda + 0.25, H.gira[0] - 0.1, H.gira[0] + 0.1), passa = anda * janela(t, H.sai + 0.1, H.sai + 0.4, H.volta[0] - 0.12, H.volta[0] + 0.1) + anda * vai(t, H.volta[1] - 0.05, H.volta[1] + 0.25), esq = 1 - janela(t, H.cafune - 0.42, H.cafune - 0.2, H.cafune + 0.3, H.cafune + 0.55), dir = 1 - janela(t, H.limiar - 0.25, H.limiar, H.limiar + 0.7, H.limiar + 1);
    for (const [l, s] of [['L', -1], ['R', 1]]) { const k = vez(s); // solto: o braço vai atrás do ombro e a mão pende; na passarela, o braço corta o ar para trás com o punho virado
      braco(c, l, entre({ a: -30, f: 8, o: 30, i: -4, g: 10, p: -20, m: 0.1 }, { a: 34, f: 46, o: 34, i: 16, g: 50, p: 50, m: 0.1 }, k), torto);
      braco(c, l, entre({ a: -46, f: 6, o: 25, i: 0, g: -20, p: -34, m: 0.12, s: 2 }, { a: 30, f: 30, o: 16, i: 24, g: 30, p: 8, m: 0.12, s: 7 }, k), passa * (l === 'L' ? esq : dir)); }
    soma(c, { tt: -8 * p, tg: 1.5 * gd.g, ti: -4 * gd.onda, ht: 17 * p, hg: -1.1 * gd.g, hi: -4 * gd.onda, Ls: 9 * p, Rs: -9 * p }, torto); soma(c, { tt: -5.5 * p, tg: 1.55 * gd.g, ht: 6 * p, hg: -1.5 * gd.g, ti: -2 * gd.onda, Ls: 4 * p, Rs: -4 * p }, passa);
    const x = anda * janela(t, H.vai2, H.vai2 + 0.2, H.chega - 0.2, H.chega); soma(c, { tt: 7 * p, tg: gd.g, Ls: 8 * p, Rs: -8 * p, Lel: 14 * p, Rel: -14 * p }, x); // quase na ponta dos pés
  }
  for (const [de, ate, f] of RISOS) { const k = f * janela(t, de, de + 0.12, ate - 0.12, ate); if (!k) continue; const o = Math.sin(t * TAU * 5.4), q = 0.5 + 0.5 * o; soma(c, { ti: -5 * q, hi: -6 * q, Ls: 9 * q, Rs: 9 * q, qy: 0.008 * o, Lel: 3 * o, Rel: 3 * o }, k); }
  for (const [q, g, h, i] of ESTALOS) { const k = janela(t, q, q + 0.05, q + 0.16, q + 0.42); if (k) soma(c, { hg: g, ht: h, hi: i }, k); }
}

const dedo = (n) => em(0.965, [1, 6, 0], [22, 10, n], { ...L0, R: [10, -28, 0.68, 46, -60], dR: n > 0 ? 'garra' : 'aberta' });
export const POSSESSO = { de: 0, dur: H.dur, anda: true, passada: (t) => (t < H.troca ? TORTO : PASSARELA), jeito, voltas: [[...H.gira, 1], [...H.volta, 1]], quadros: [
  // acorda: a cabeça pende, estala para um lado, para o outro, e ele se abre como um anfitrião
  [0, em(0.945, [16, 0, 2], [34, 0, 10], SOLTOS)], [0.3, em(0.94, [17, 0, -2], [36, 0, -4], SOLTOS)], [0.38, em(0.95, [10, 12, 6], [6, 22, 36], { ...SOLTOS, sL: 12 }), 1], [0.6, em(0.95, [10, 12, 6], [8, 22, 38], { ...SOLTOS, sL: 12 })], [0.68, em(0.95, [6, -14, -6], [2, -24, -38], { ...SOLTOS, sR: 12 }), 1], [0.86, em(0.95, [6, -14, -6], [4, -24, -40], { ...SOLTOS, sR: 12 })],
  [1.12, em(0.98, [-14, 0, 0], [-18, 0, 12], { ...juntas(62, -34, 0.92, 70, -30), dL: 'ameaca', dR: 'ameaca' }), 1], [1.4, em(0.98, [-9, 0, 0], [-10, 0, 6], { ...SOLTOS, olho: 0.4 })], [2.15, em(0.98, [-9, 0, 0], [-8, 0, -6], { ...SOLTOS, olho: 0.6 })],
  // uma volta de dança, de braços abertos e rosto para o céu
  [2.42, em(0.985, [-15, 0, 0], [-30, 0, 0], { ...ABERTOS }), 1], [2.9, em(0.985, [-16, 0, 0], [-34, 0, 8], { ...ABERTOS })],
  // para: uma das vozes fala. Ele põe a mão no ouvido, escuta, e manda calar
  [3.16, em(0.95, [8, 10, 10], [6, 26, 28], { ...LARGO, L: [44, 40, 0.5, 80, 74], dL: 'aberta', sL: 14, R: [30, -60, 0.86, 50, 30], dR: 'garra' }), 1], [3.5, em(0.945, [10, 12, 12], [8, 30, 32], { ...LARGO, L: [42, 42, 0.5, 80, 74], dL: 'aberta', sL: 15, R: [30, -60, 0.86, 50, 30], dR: 'garra' })],
  [3.66, em(0.955, [6, 8, 0], [4, 18, -10], { ...LARGO, L: SOLTOS.L, dL: 'solta', R: [-26, 28, 0.5, 40, 74], dR: 'aponta', sR: 6 }), 1], [3.94, em(0.955, [6, 8, 0], [4, 16, -14], { ...LARGO, L: SOLTOS.L, dL: 'solta', R: [-26, 28, 0.5, 40, 74], dR: 'aponta', sR: 6 })],
  // o resto do caminho encolhido, com os dedos correndo na frente, e o rosto perto demais
  [4.2, em(0.9, [20, 0, 0], [-6, 0, 10], { olho: 0.6, ...juntas(14, -4, 0.62, 56, 60, 0, -30), dL: 'garra', dR: 'garra', sL: 14, sR: 14 }), 1], [4.75, em(0.9, [20, 0, 0], [-6, 0, -8], { olho: 0.6, ...juntas(12, -2, 0.66, 56, 60, 0, -30), dL: 'garra', dR: 'garra', sL: 14, sR: 14 })],
  [5.0, em(0.93, [24, 0, 0], [-12, 0, 34], { olho: 0.5, ...juntas(154, -58, 0.62, 70, 40), dL: 'frouxa', dR: 'frouxa', ...LARGO }), 1], [5.3, em(0.93, [25, 0, 2], [-12, 0, 38], { olho: 0.5, ...juntas(154, -58, 0.62, 70, 40), dL: 'frouxa', dR: 'frouxa', ...LARGO })], [5.4, em(0.93, [25, 0, -2], [-12, 0, -36], { olho: 0.5, ...juntas(154, -58, 0.62, 70, 40), dL: 'frouxa', dR: 'frouxa', ...LARGO }), 1], [5.62, em(0.93, [25, 0, -2], [-12, 0, -39], { olho: 0.5, ...juntas(154, -58, 0.62, 70, 40), dL: 'frouxa', dR: 'frouxa', ...LARGO })],
  [5.82, em(0.97, [-2, 8, 0], [-4, 0, -10], { ...L0, olho: 0.6, R: [10, 46, 0.72, 60, 10, 0, -30], dR: 'ameaca', sR: 14 })], [H.toca, em(0.965, [6, 14, 0], [2, 0, -12], { ...OMBRO, olho: 0.8 }), 1], [6.45, em(0.96, [8, 14, 0], [6, 0, 14], { ...OMBRO, olho: 0.8 })], [6.72, em(0.97, [-4, 12, 0], [-22, 0, 10], OMBRO), 1], [7.0, em(0.97, [-6, 12, 0], [-26, 0, -6], OMBRO)],
  // cada alma que sai dá um coice no corpo; sem ninguém dentro, ele cai de joelhos
  ...H.saem.map((t, i) => [t + 0.1, em(0.95 - 0.02 * i, [[-14, 14, 6], [-10, 12, -6], [-2, 10, 5]][i], [[-34, 0, -14], [-26, 0, 20], [-12, 0, -22]][i], { ...OMBRO, L: [60, -30, 0.86, 50, 20], dL: 'garra', sL: 14 }), 1]), [H.saem[2] + 0.45, em(0.89, [14, 8, 4], [30, 0, 14], OMBRO)],
  [H.cai + 0.14, { q: [0, 0.8, 0.02], qr: [8, 0, 3], t: [22, 6, 4], c: [32, 0, 12], olho: 0, L: [20, -78, 0.96, 20, 30], R: [4, -46, 0.92, 24, 30], dL: 'solta', dR: 'solta', pE: [0.12, 0.02, 10, 22, 8], pD: [0.13, -0.14, 14, 34, 8] }], [H.cai + 0.42, { ...CASCA, q: [0, 0.36, -0.08], qr: [6, 0, -2], t: [26, -3, -3], c: [36, 0, -12] }, 1], [H.cai + 0.7, CASCA], [H.troca - 0.02, CASCA],
  // corpo novo: a gargalhada. Depois um puxa, o outro puxa, e a Sombra fica com ele: vira os dedos novos, espana o ombro
  [H.troca + 0.1, em(0.97, [-20, 0, 0], [-34, 0, 0], { ...LARGO, ...juntas(66, -22, 0.92, 70, -40, 0, -20), dL: 'garra', dR: 'garra', sL: 10, sR: 10 }), 1], [H.donos[0][0] - 0.06, em(0.96, [-22, 0, 4], [-38, 0, 14], { ...LARGO, ...juntas(72, -10, 0.93, 70, -40, 0, -20), dL: 'garra', dR: 'garra', sL: 12, sR: 12 })],
  [H.donos[0][0] + 0.1, em(0.9, [16, 26, 8], [6, 14, 34], { ...LARGO, L: [70, 26, 0.86, 70, -10, 0, -40], R: [-24, -20, 0.62, 60, 40, 0, -30], dL: 'aberta', dR: 'aberta' }), 1], [H.donos[1][0] - 0.05, em(0.91, [10, 34, 8], [2, 22, 38], { ...LARGO, L: [84, 32, 0.9, 70, -10, 0, -50], R: [-30, -14, 0.66, 60, 40, 0, -40], dL: 'aberta', dR: 'aberta' })],
  [H.donos[1][0] + 0.1, em(0.88, [22, -22, -8], [14, -10, -34], { ...LARGO, ...juntas(-14, 0, 0.5, 84, 60), mL: 1, dR: 'aberta', sL: 14, sR: 14 }), 1], [H.donos[2][0] - 0.05, em(0.88, [24, -26, -8], [18, -14, -38], { ...LARGO, ...juntas(-18, 0, 0.48, 84, 60), mL: 1, dR: 'aberta', sL: 14, sR: 14 })],
  [H.donos[2][0] + 0.08, em(0.985, [-10, 0, 0], [-14, 0, 0], SOLTOS), 1], [H.donos[2][0] + 0.26, dedo(16)], [H.donos[2][0] + 0.4, dedo(-14), 1], [H.donos[2][0] + 0.55, em(0.98, [-6, 14, 0], [2, 26, -8], { ...L0, R: [-44, 16, 0.5, 70, 60], dR: 'aberta' }), 1], [H.sai - 0.06, em(0.98, [-8, 10, 0], [-8, 24, -12], { ...L0, R: [-26, 22, 0.62, 70, 40, 0, 20], dR: 'solta' })],
  // desfila; no caminho faz um cafuné na casca sem olhar para ela; a volta, de braços abertos; na porta, os dedos dão tchau
  [H.sai + 0.3, DESFILE], [H.cafune - 0.12, { ...DESFILE, t: [2, 14, -9], L: [72, -8, 0.88, 60, 60], dL: 'aberta' }], [H.cafune + 0.06, { ...DESFILE, t: [3, 14, -10], L: [82, -17, 0.9, 60, 60, 0, 14], dL: 'aberta' }, 1], [H.cafune + 0.2, { ...DESFILE, t: [2, 18, -9], L: [104, -10, 0.9, 60, 60], dL: 'aberta' }], [H.cafune + 0.32, { ...DESFILE, t: [2, 22, -10], L: [116, -18, 0.92, 60, 60, 0, 14], dL: 'aberta' }, 1], [H.cafune + 0.7, DESFILE],
  [H.volta[0] - 0.12, DESFILE], [H.volta[0] + 0.08, { ...DESFILE, t: [-15, 0, 0], c: [-26, 0, 0], ...ABERTOS }, 1], [H.volta[1], { ...DESFILE, t: [-14, 0, 0], c: [-24, 0, 6], ...ABERTOS }], [H.volta[1] + 0.35, DESFILE], [H.limiar - 0.2, DESFILE],
  ...[0, 0.16, 0.32, 0.48, 0.64].map((q, i) => [H.limiar + q, { ...DESFILE, c: [-6, -40, i % 2 ? 20 : 8], R: [58, 46, 0.78, 60, -30, 0, i % 2 ? 26 : -20], dR: i % 2 ? 'garra' : 'aberta', sR: 10 }]), [H.limiar + 1, DESFILE]] };
