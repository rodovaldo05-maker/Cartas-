// O que todos os corpos sabem fazer: cair, levantar, apanhar, pular e correr. Cada lutador troca o que tiver de próprio.
// As poses estão no formato de `pose` em ../motor.js: bacia, tronco, mãos e pés em medidas do corpo.
import { pose as ler, vetor, curvas, I, CANAIS } from '../motor.js';
import { nomeDe } from '../golpes.js';

/** Um golpe em fases: 0 a 1 = preparação, 1 a 2 = impacto, 2 a 3 = retorno. O primeiro quadro-chave a partir da fase 1 é o do impacto. */
export const fases = (op, ...quadros) => ({ ...op, fases: true, quadros });
/** Uma ação em segundos. */
export const cena = (dur, op, ...quadros) => ({ dur, ...op, quadros });
/** A mesma pose vista no espelho: esquerda vira direita e os giros trocam de sinal. */
export const espelha = (p) => {
  const o = { ...p }, troca = (a, b) => { delete o[a]; delete o[b]; if (p[a] !== undefined) o[b] = p[a]; if (p[b] !== undefined) o[a] = p[b]; };
  for (const [a, b] of [['L', 'R'], ['mL', 'mR'], ['dL', 'dR'], ['fL', 'fR'], ['sL', 'sR'], ['pE', 'pD']]) troca(a, b);
  if (p.q) o.q = [-p.q[0], ...p.q.slice(1)]; for (const n of ['qr', 't', 'c']) if (p[n]) o[n] = [p[n][0], -(p[n][1] || 0), -(p[n][2] || 0)];
  return o;
};
/** O mesmo golpe no corpo de outro: `op` troca as opções e cada item de `p` troca a pose do quadro-chave de mesma posição. */
export const veste = (g, op, ...p) => ({ ...g, ...op, quadros: g.quadros.map(([t, q, s], i) => [t, { ...q, ...p[i] }, s]) });
const PD = { membro: 'Pe', lado: 'Right' };
/** Golpes que qualquer corpo dá com as pernas ou caindo. Cada lutador os veste com os braços, o peso e a arma dele. */
export const VOADORA = fases({ ...PD, alvo: 'peito', solto: true, reto: true, arco: { incl: 1.35, de: -1.6, ate: 0.3, raio: 1.7, alto: 1.2 } },
  [0, { q: [0, 0.95, 0], qr: [12, -16, 0], t: [16, 4, 0], L: [10, -10, 0.6, 40, 40], R: [20, -20, 0.6, 40, 40], pE: { ar: [8, -56, 0.62], ponta: 30 }, pD: { ar: [8, -40, 0.5], ponta: 10, j: 10 } }],
  [0.55, { q: [0, 1, -0.04], qr: [-4, 30, -12], t: [10, -4, 6], L: [30, 10, 0.7, 50, 40], R: [40, -30, 0.6, 50, 40], pE: { ar: [4, -62, 0.55], ponta: 40, j: 10 }, pD: { ar: [16, -4, 0.42], ponta: -10, j: 24 } }],
  [1, { q: [0, 1, 0.06], qr: [-18, 56, -26], t: [0, -28, 14], c: [0, 0, 4], L: [16, 6, 0.8, 40, 40], R: [80, -30, 0.86, 40, 40], pE: { ar: [24, -62, 0.5], ponta: 46, j: 30 }, pD: { ar: [0, 2, 0.985], ponta: -10, j: 10 } }],
  [2, { q: [0, 1, 0.06], qr: [-18, 60, -26], t: [0, -30, 14], c: [0, 0, 4], L: [20, 2, 0.8, 40, 40], R: [84, -34, 0.86, 40, 40], pE: { ar: [24, -64, 0.52], ponta: 46, j: 30 }, pD: { ar: [0, 0, 0.97], ponta: -10, j: 10 } }],
  [2.5, { q: [0, 0.95, 0], qr: [10, 0, 0], t: [18, 6, 0], L: [20, -20, 0.7, 40, 40], R: [30, -20, 0.7, 40, 40], pE: { ar: [6, -66, 0.85], ponta: 24 }, pD: { ar: [6, -56, 0.8], ponta: 24 } }], [3, {}]);
/** Cai de cima com tudo: arma no alto, segura a pose enquanto cai e, quando o chão chega (fase 1), já está de joelho com o golpe cravado. */
export const MERGULHO = fases({ membro: 'Right', forte: true, mergulha: true, mira: false, chao: 1.5, arco: { incl: 1.5, de: 2.2, ate: -0.8, raio: 1.9, alto: 1.3 } },
  [0, { q: [0, 0.95, 0], qr: [10, -10, 0], t: [14, 0, 0], pE: { ar: [8, -60, 0.7], ponta: 30 }, pD: { ar: [8, -60, 0.6], ponta: 30 } }],
  [0.5, { q: [0, 1, 0], qr: [-8, -30, 0], t: [-14, -16, 0], c: [-6, 0, 0], L: [14, 20, 0.85, 40, 40], R: [34, 76, 0.9, 40, 0], sR: 12, pE: { ar: [6, -38, 0.5], ponta: 34 }, pD: { ar: [170, -62, 0.72], ponta: 50 } }],
  [0.9, { q: [0, 1, 0], qr: [18, -16, 0], t: [8, -10, 0], c: [-16, 0, 0], L: [24, 10, 0.88, 50, 40], R: [16, 60, 0.92, 40, 20], sR: 12, pE: { ar: [6, -48, 0.62], ponta: 30 }, pD: { ar: [170, -58, 0.86], ponta: 50 } }],
  [1, { q: [0.02, 0.5, 0.1], qr: [30, 4, 0], t: [34, 18, 0], c: [-14, 0, 0], L: [96, -4, 0.86, 40, 20], R: [-10, -62, 0.985, 30, 40], pE: [0.12, 0.38, 4, 0, 16], pD: [0.06, -0.4, 14, 62, 2] }],
  [2, { q: [0.02, 0.47, 0.1], qr: [31, 4, 0], t: [37, 18, 0], c: [-16, 0, 0], L: [100, 2, 0.86, 40, 20], R: [-10, -66, 0.985, 30, 40], pE: [0.12, 0.38, 4, 0, 16], pD: [0.06, -0.4, 14, 62, 2] }],
  [2.45, { q: [0.01, 0.56, 0.07], qr: [24, -4, 0], t: [30, 10, 0], c: [-10, 0, 0], L: [60, -24, 0.8, 40, 20], R: [-8, -58, 0.92, 30, 40], pE: [0.1, 0.34, 4, 0, 14], pD: [0.07, -0.36, 20, 52, 4] }], [3, {}]);
/** Meia-volta rente ao chão com a perna de trás esticada, a mão da frente de apoio. */
export const RASTEIRA = fases({ ...PD, giro: 360, solto: true, alvo: 'perna', mira: false, arco: { incl: 0.04, de: -2.1, ate: 1.2, raio: 1.75, alto: 0.3 } },
  [0, { q: [0, 0.62, -0.02], qr: [24, -36, 0], t: [30, 0, 0], L: [10, -56, 0.92, 30, 40], R: [70, -20, 0.8, 50, 40], pE: [0.04, 0.12, 10, 30, 10], pD: { ar: [120, -40, 0.7], ponta: 10 } }],
  [0.7, { q: [0.06, 0.4, -0.02], qr: [26, 10, -14], t: [34, -10, 0], c: [-14, 0, 0], L: { chao: [0.34, 0.36], c: 40 }, R: [96, 0, 0.9, 50, 40], pE: [0.02, 0.04, 10, 56, 20], pD: { ar: [80, -16, 0.96], ponta: 6 } }],
  [1.05, { q: [0.06, 0.38, 0], qr: [22, 24, -18], t: [34, -20, 4], c: [-14, 0, 0], L: { chao: [0.36, 0.24], c: 40 }, R: [104, 6, 0.9, 50, 40], pE: [0.02, 0.04, 20, 58, 20], pD: { ar: [4, -14, 0.985], ponta: 4 } }],
  [2, { q: [0.06, 0.4, 0], qr: [20, 50, -16], t: [34, -34, 4], c: [-12, 0, 0], L: { chao: [0.36, 0.16], c: 40 }, R: [110, 6, 0.9, 50, 40], pE: [0.02, 0.04, 40, 56, 20], pD: { ar: [-40, -14, 0.96], ponta: 4 } }],
  [2.5, { q: [0.03, 0.66, 0], qr: [20, -10, 0], t: [26, 6, 0], L: [30, -50, 0.86, 40, 40], R: [60, -20, 0.75, 50, 40], pE: [0.02, 0.2, 0, 30, 10], pD: { ar: [150, -52, 0.76], ponta: 20 } }], [3, {}]);
/** Gira de costas para o alvo e empurra a sola, com o corpo deitado para trás. */
export const COSTAS = fases({ ...PD, giro: -360, alvo: 'peito', forte: true, reto: true, arco: { incl: 1.2, de: -1.9, ate: 0.3, raio: 1.85, alto: 1.35 } },
  [0, { q: [0, 0.84, 0], qr: [10, 16, 0], t: [16, 10, 0], L: [-10, -6, 0.5, 30, 40], R: [6, -10, 0.5, 30, 40], pE: [0.02, 0.14, 0, 10, 8], pD: [0.06, -0.12, 40, 14, 8] }],
  [0.6, { q: [0.02, 0.9, 0], qr: [14, 30, -4], t: [20, 16, 2], olho: 0.4, L: [-20, -10, 0.46, 30, 40], R: [-10, -20, 0.46, 30, 40], pE: [0.0, 0.06, 10, 26, 4], pD: { ar: [10, -30, 0.42], ponta: 0, j: 24 } }],
  [1, { q: [0.06, 0.93, 0.04], qr: [-14, 70, -36], t: [-2, -34, 20], c: [0, 0, 8], L: [30, 6, 0.7, 40, 40], R: [70, -24, 0.86, 40, 40], pE: [0.0, 0.06, 96, 16, 0], pD: { ar: [0, 10, 0.985], ponta: -8, j: 10 } }],
  [2, { q: [0.06, 0.93, 0.05], qr: [-14, 74, -36], t: [-2, -36, 20], c: [0, 0, 8], L: [34, 2, 0.7, 40, 40], R: [74, -28, 0.86, 40, 40], pE: [0.0, 0.06, 100, 18, 0], pD: { ar: [0, 8, 0.97], ponta: -8, j: 10 } }],
  [2.45, { q: [0.03, 0.88, 0.02], qr: [2, 20, -8], t: [10, 0, 6], pE: [0.02, 0.12, 50, 10, 4], pD: { ar: [6, -34, 0.58], ponta: 14, j: 12 } }], [3, {}]);
/** Queda e levantada. `queda` são os quadros próprios de cada corpo, até as costas baterem no chão (`bate`). Daí em diante o corpo faz o que qualquer um faz para sair do chão:
 *  gira para o lado do braço de apoio, planta a mão atrás do quadril, empurra o tronco até ficar sentado, puxa o pé do outro lado para perto, joga o peso nele e na mão, e só então fica de pé.
 *  O lugar da mão não está escrito aqui: cada corpo calcula o dele na hora, pelo ombro e pelo comprimento do próprio braço (`apoia`, em ../boneco.js), e ela não sai de lá até o corpo subir.
 *  mao: 'R' ou 'L' (braço de apoio) · punho: quanto a mão de apoio fecha · peso: 0 leve a 1 pesado (mais tempo sentado e mais tronco à frente) · muda: { deitado, apoia, senta, firma, empurra, agacha } troca o que cada corpo faz de diferente. */
export const tombo = ({ bate = 0.22, dur = 1.3, rapido = 24, mao = 'R', punho = 0.12, peso = 0, muda = {}, ...op }, ...queda) => {
  const d = dur - bate, t = (x) => bate + d * x, chao = { chao: [0.42, -0.4], c: 40 }, vira = mao === 'L' ? espelha : (p) => p, k = peso, Q = {
    deitado: { q: [0, 0.02, -0.18], qr: [-87, 2, 0], t: [4, 2, 0], c: [8, 8, 0], olho: 0, L: [66, -34, 0.88, 20, 60], R: [72, -40, 0.86, 20, 60], fL: 1, fR: 1, pE: { ar: [10, 4, 0.88], ponta: 30, j: 12 }, pD: { ar: [8, 10, 0.78], ponta: 16, j: 14 } },
    // rola para o lado do apoio: o ombro de trás desce, a mão procura o chão e o joelho do outro lado sobe
    apoia: { q: [-0.02, 0.03, -0.16], qr: [-56, -10, 0], t: [34, -26, 0], c: [18, 14, 0], olho: 0.4, L: [6, 14, 0.7, 40, 50], R: chao, fL: 0.3, fR: 0, sR: 8, pE: [0.1, 0.36, 8, 0, 10], pD: { ar: [12, -9, 0.82], ponta: 14, j: 20 } },
    // sentado: o braço de apoio quase reto segura o tronco, a outra mão descansa no joelho
    senta: { q: [-0.02, 0.03, -0.12], qr: [-20, -10, 4], t: [22 + 6 * k, -20, 6], c: [-2, 10, 0], olho: 0.8, L: [2, -16, 0.66, 62, 60], R: chao, fL: 0, fR: 0, sR: 12, pE: [0.1, 0.3, 8, 0, 14], pD: { ar: [22, -13, 0.62], ponta: 10, j: 42 } },
    firma: { q: [-0.03, 0.06, -0.12], qr: [-12, -16, 6], t: [26 + 8 * k, -20, 6], c: [-10, 8, 0], olho: 1, L: [2, -22, 0.64, 62, 60], R: chao, fL: 0, fR: 0, sR: 12, pE: [0.1, 0.28, 8, 0, 16], pD: { ar: [26, -20, 0.52], ponta: 6, j: 46 } },
    // o quadril sai do chão entre a mão e o pé da frente; o outro pé entra por baixo do corpo
    empurra: { q: [-0.07, 0.27, -0.12], qr: [6 + 8 * k, -24, 12], t: [26 + 6 * k, -20, 6], c: [-12, 8, -6], olho: 1, L: [8, -30, 0.7, 62, 60], R: chao, fL: 0, fR: 0, sR: 10, pE: [0.1, 0.27, 6, 0, 18], pD: [0.17, -0.24, 38, 40, 22] },
    agacha: { q: [0, 0.54, 0.02], qr: [22 + 6 * k, -18, 0], t: [28 + 6 * k, 0, 0], c: [-8, 0, 0], olho: 1, L: [6, -28, 0.66, 60, 50], R: [34, -56, 0.82, 56, 50], fL: 0, fR: 0, sR: 0, pE: [0.1, 0.26, 4, 0, 16], pD: [0.14, -0.26, 36, 22, 16] } };
  const quando = { deitado: 0.12, apoia: 0.3, senta: 0.5, firma: 0.6 + 0.04 * k, empurra: 0.79, agacha: 0.91 }, abre = punho === undefined ? {} : mao === 'L' ? { mL: punho } : { mR: punho };
  return cena(dur, { bate, solto: true, rapido, ...op, apoio: { mao, de: t(quando.apoia), ate: t(quando.empurra) } }, ...queda, ...Object.keys(Q).map((n) => [t(quando[n]), { ...vira({ ...Q[n], ...muda[n] }), ...abre }]), [dur, {}]);
};

const TAU = Math.PI * 2, sen = (x) => Math.sin(x * TAU);
/** Escreve um braço pelas juntas dele, em graus, em vez de dizer onde fica a mão: `a` balanço do braço (+ à frente), `o` abertura para fora, `f` dobra do cotovelo, `i` antebraço para dentro,
 *  `g` giro do antebraço, `p` dobra do punho, `m` mão fechada, `s` ombro erguido, `t` quanto acompanha o tronco. `w`: quanto isso vale sobre o que já está em `c`. */
export const braco = (c, l, { a = 0, o = 8, f = 20, i = 10, g = 10, p = 0, m, s = 0, t = 0.8 }, w = 1) => {
  if (w < 0.004) return; const R = Math.PI / 180, sa = Math.sin(a * R), ca = Math.cos(a * R), so = Math.sin(o * R), co = Math.cos(o * R), sf = Math.sin(f * R), cf = Math.cos(f * R), si = Math.sin(i * R), ci = Math.cos(i * R);
  const u = [so, -ca * co, sa * co], fr = [-co * si, sa * ci - ca * so * si, ca * ci + sa * so * si], h = u.map((x, k) => x + x * cf + fr[k] * sf), L = Math.hypot(...h) || 1, d = h.map((x) => x / L), e = Math.asin(Math.max(-1, Math.min(1, d[1]))), z = Math.atan2(d[0], d[2]);
  const ao = u[0] * d[0] + u[1] * d[1] + u[2] * d[2], P = u.map((x, k) => x - d[k] * ao), se = Math.sin(e), ce = Math.cos(e), sz = Math.sin(z), cz = Math.cos(z), baixo = P[0] * sz * se - P[1] * ce + P[2] * cz * se, fora = P[0] * cz - P[2] * sz;
  const v = { az: z / R, el: e / R, r: L / 2, c: Math.atan2(fora, baixo) / R, g, p, s, f: t }; if (m !== undefined) v.m = m; for (const n in v) c[I[l + n]] += (v[n] - c[I[l + n]]) * w;
};
/** Entre dois braços: `k` de 0 (atrás) a 1 (à frente). */
export const entre = (tras, frente, k) => { const o = {}; for (const n in { ...tras, ...frente }) { const x = tras[n] ?? frente[n], y = frente[n] ?? x; o[n] = x + (y - x) * k; } return o; };
/** Balanço dos braços: cada um vai à frente com o pé do outro lado, um nada atrasado. `anda` e `corre`: [atrás, à frente], no formato de `braco`. Em guarda, os punhos só acompanham o passo. `lados`: que braços balançam. */
export const bracosDeCorrida = ({ anda = [{ a: -21, f: 10, o: 9, i: 6, m: 0.5 }, { a: 22, f: 27, o: 7, i: 14, m: 0.5 }], corre: rapido = [{ a: -56, f: 80, o: 15, i: 4, g: 8 }, { a: 32, f: 98, o: 11, i: 20, g: 14, s: 5 }], lados = 'LR', guarda = 1.8 } = {}) => (c, gd, { solta, corre, vontade }) => {
  for (const [l, s] of [['L', -1], ['R', 1]]) if (lados.includes(l)) {
    const k = 0.5 + 0.5 * s * Math.cos((gd.ph - 0.03) * TAU), w = solta * corre; c[I[l + 'el']] += -s * gd.sw * guarda * (1 - vontade) * (1 - w);
    braco(c, l, entre(anda[0], anda[1], k), vontade); braco(c, l, entre(rapido[0], rapido[1], k), w);
  }
};
/** Respiração calma. `amp` em graus. */
export const respiro = (ciclo, amp = 1) => (c, t, k) => { const o = sen(t / ciclo) * amp * k; c[I.ti] -= 1.4 * o; c[I.hi] += 0.8 * o; c[I.Ls] += 1.7 * o; c[I.Rs] += 1.7 * o; c[I.qy] += 0.004 * o; c[I.Lel] += 0.9 * o; c[I.Rel] += 0.9 * o; };

/** Reações e movimentos básicos, escritos sobre a guarda `G` de cada um. */
export const basicas = () => ({
  dano: cena(0.36, {}, // a cabeça vira com o golpe e o tronco vai junto
    [0, { q: [0, 0.88, -0.08], qr: [-6, -22, 0], t: [-16, 26, 6], c: [-14, 18, 10], olho: 0.35, L: [16, 6, 0.6, 40, 20], R: [6, -10, 0.55, 40, 20], pE: [0.06, 0.2, 0, 0, 8], pD: [0.1, -0.3, 34, 14, 10] }],
    [0.14, { q: [0, 0.88, -0.1], qr: [-6, -18, 0], t: [-12, 30, 8], c: [-6, 14, 8], olho: 0.4, L: [20, -8, 0.62, 44, 20], R: [10, -20, 0.6, 44, 20], pE: [0.06, 0.16, 0, 0, 8], pD: [0.1, -0.36, 34, 10, 10] }], [0.36, {}]),
  dano2: cena(0.36, {},
    [0, { q: [0, 0.88, -0.08], qr: [-4, -34, 0], t: [-10, -28, -8], c: [-10, -22, -12], olho: 0.35, L: [8, -6, 0.55, 40, 20], R: [18, 4, 0.62, 44, 20], pE: [0.06, 0.2, 0, 0, 8], pD: [0.1, -0.3, 34, 14, 10] }],
    [0.14, { q: [0, 0.88, -0.1], qr: [-4, -36, 0], t: [-6, -30, -8], c: [-4, -16, -8], olho: 0.4, L: [12, -18, 0.6, 44, 20], R: [20, -8, 0.62, 44, 20], pE: [0.06, 0.16, 0, 0, 8], pD: [0.1, -0.36, 34, 10, 10] }], [0.36, {}]),
  danoBarriga: cena(0.36, {}, // dobra em cima do golpe e as mãos vêm para a barriga
    [0, { q: [0, 0.84, -0.16], qr: [16, -16, 0], t: [30, 4, 0], c: [16, 0, 0], olho: 0.3, L: [-16, -34, 0.5, 50, 40], R: [-18, -38, 0.48, 50, 40], pE: [0.08, 0.12, 4, 0, 10], pD: [0.12, -0.34, 30, 22, 10] }],
    [0.15, { q: [0, 0.8, -0.18], qr: [18, -16, 0], t: [34, 4, 0], c: [12, 0, 0], olho: 0.4, L: [-20, -42, 0.48, 50, 40], R: [-22, -44, 0.46, 50, 40], pE: [0.08, 0.1, 4, 0, 10], pD: [0.12, -0.36, 30, 18, 10] }], [0.36, {}]),
  // alguém entrou no corpo e disputa o comando: arqueia, dobra, é puxado para um lado e para o outro, agarra a cabeça e, quando para de lutar, abre os braços e ri (finalização do Arauto das Sombras)
  possesso: cena(2.7, {},
    [0, { q: [0, 0.95, -0.03], qr: [-6, 0, 0], t: [-22, 0, 0], c: [-34, 0, 0], olho: 0, L: [64, -36, 0.92, 60, 10], R: [64, -36, 0.92, 60, 10], dL: 'garra', dR: 'garra', sL: 16, sR: 16 }, 1], [0.3, { q: [0, 0.96, -0.04], qr: [-7, 0, 0], t: [-26, 0, 4], c: [-38, 0, 8], olho: 0, L: [70, -28, 0.93, 60, 10], R: [70, -28, 0.93, 60, 10], dL: 'garra', dR: 'garra', sL: 18, sR: 18 }],
    [0.4, { q: [0, 0.84, 0.03], qr: [14, 0, 0], t: [32, 0, 0], c: [30, 0, 14], olho: 0, L: [10, -66, 0.9, 30, 20], R: [10, -66, 0.9, 30, 20], dL: 'solta', dR: 'solta' }, 1], [0.58, { q: [0, 0.83, 0.03], qr: [15, 0, 0], t: [34, 0, 0], c: [32, 0, -10], olho: 0, L: [10, -66, 0.9, 30, 20], R: [10, -66, 0.9, 30, 20], dL: 'solta', dR: 'solta' }],
    [0.68, { q: [0.03, 0.9, 0], qr: [2, 12, 4], t: [4, 26, 14], c: [-8, 24, 32], olho: 0, L: [76, 34, 0.7, 80, 20], R: [22, -68, 0.9, 30, 20], dL: 'garra', dR: 'solta', sL: 18 }, 1], [0.88, { q: [0.03, 0.9, 0], qr: [2, 12, 4], t: [4, 28, 15], c: [-10, 26, 36], olho: 0, L: [80, 38, 0.7, 80, 20], R: [22, -68, 0.9, 30, 20], dL: 'garra', dR: 'solta', sL: 18 }],
    [0.97, { q: [-0.03, 0.9, 0], qr: [2, -12, -4], t: [4, -26, -14], c: [-8, -24, -32], olho: 0, L: [22, -68, 0.9, 30, 20], R: [76, 34, 0.7, 80, 20], dL: 'solta', dR: 'garra', sR: 18 }, 1], [1.16, { q: [-0.03, 0.9, 0], qr: [2, -12, -4], t: [4, -28, -15], c: [-10, -26, -36], olho: 0, L: [22, -68, 0.9, 30, 20], R: [80, 38, 0.7, 80, 20], dL: 'solta', dR: 'garra', sR: 18 }],
    [1.3, { q: [0, 0.86, 0], qr: [8, 0, 0], t: [22, 0, 0], c: [18, 0, 0], olho: 0, L: [-16, 42, 0.52, 74, 74], R: [-16, 42, 0.52, 74, 74], dL: 'garra', dR: 'garra', sL: 16, sR: 16 }, 1], ...[1.44, 1.56, 1.68, 1.8].map((t, i) => [t, { q: [0, 0.86, 0], qr: [8, 0, 0], t: [22, i % 2 ? -12 : 12, 0], c: [16, i % 2 ? -14 : 14, i % 2 ? -14 : 14], olho: 0, L: [-16, 42, 0.52, 74, 74], R: [-16, 42, 0.52, 74, 74], dL: 'garra', dR: 'garra', sL: 16, sR: 16 }]),
    [1.96, { q: [0, 0.95, -0.02], qr: [-4, 0, 0], t: [-16, 0, 0], c: [-26, 0, 0], olho: 0, L: [66, -20, 0.92, 70, -30], R: [66, -20, 0.92, 70, -30], dL: 'aberta', dR: 'aberta', sL: 8, sR: 8 }, 1], ...[2.08, 2.2, 2.32, 2.44, 2.56, 2.7].map((t, i) => [t, { q: [0, i % 2 ? 0.95 : 0.935, -0.02], qr: [-4, 0, 0], t: [i % 2 ? -18 : -10, 0, 0], c: [i % 2 ? -32 : -20, 0, 6], olho: 0, L: [68, i % 2 ? -14 : -20, 0.92, 70, -30], R: [68, i % 2 ? -14 : -20, 0.92, 70, -30], dL: 'aberta', dR: 'aberta', sL: i % 2 ? 14 : 4, sR: i % 2 ? 14 : 4 }])),
  danoPerna: cena(0.36, {}, // a perna da frente falha e o corpo tomba para cima dela
    [0, { q: [0.1, 0.74, -0.04], qr: [6, -20, 10], t: [16, 6, -14], c: [6, 0, -4], olho: 0.6, L: [36, -30, 0.7, 40, 20], R: [30, -4, 0.66, 40, 20], pE: [0.1, 0.12, -10, 34, -14], pD: [0.14, -0.3, 40, 0, 14] }],
    [0.15, { q: [0.08, 0.72, -0.05], qr: [8, -20, 8], t: [18, 6, -10], c: [4, 0, -2], olho: 0.7, L: [30, -36, 0.7, 40, 20], R: [24, -14, 0.62, 40, 20], pE: [0.1, 0.1, -10, 26, -10], pD: [0.14, -0.3, 40, 0, 14] }], [0.36, {}]),
  atordoado: cena(Infinity, { laco: [0.22, 1.42] }, // cambaleia: a cabeça pende e os pés procuram o equilíbrio
    [0, { q: [0, 0.88, -0.1], qr: [-10, -10, 4], t: [-14, 12, 6], c: [-10, 10, 8], olho: 0, L: [30, -20, 0.8, 40, 20], R: [30, -10, 0.8, 40, 20], pE: [0.08, 0.16, 6, 0, 8], pD: [0.1, -0.24, 26, 10, 8] }],
    [0.22, { q: [0.06, 0.84, 0.02], qr: [8, -8, 6], t: [18, 10, 8], c: [24, -6, 12], olho: 0, L: [18, -72, 0.9, 30, 10], R: [16, -70, 0.88, 30, 10], mL: 0.5, mR: 0.5, pE: [0.1, 0.12, 8, 0, 8], pD: [0.08, -0.16, 22, 16, 8] }],
    [0.62, { q: [0, 0.8, -0.05], qr: [6, 4, 0], t: [24, -4, 0], c: [30, 6, 0], olho: 0, L: [10, -74, 0.92, 30, 10], R: [12, -66, 0.9, 30, 10], mL: 0.5, mR: 0.5, pE: [0.1, 0.12, 8, 8, 8], pD: [0.08, -0.16, 22, 6, 8] }],
    [0.92, { q: [-0.07, 0.84, 0.01], qr: [8, 10, -6], t: [18, -12, -8], c: [24, 8, -12], olho: 0, L: [16, -68, 0.88, 30, 10], R: [20, -72, 0.9, 30, 10], mL: 0.5, mR: 0.5, pE: [0.1, 0.12, 8, 16, 8], pD: [0.08, -0.16, 22, 0, 8] }],
    [1.42, { q: [0.06, 0.84, 0.02], qr: [8, -8, 6], t: [18, 10, 8], c: [24, -6, 12], olho: 0, L: [18, -72, 0.9, 30, 10], R: [16, -70, 0.88, 30, 10], mL: 0.5, mR: 0.5, pE: [0.1, 0.12, 8, 0, 8], pD: [0.08, -0.16, 22, 16, 8] }]),
  voo: cena(Infinity, { laco: [0.18, 0.98], solto: true, rapido: 26 }, // lançado para o alto: o peito vai primeiro, braços e pernas ficam para trás
    [0, { q: [0, 0.8, 0], qr: [-24, 0, 0], t: [-18, 0, 0], c: [-24, 0, 0], olho: 0, L: [24, -30, 0.8, 30, 10], R: [24, -30, 0.8, 30, 10], fL: 1, fR: 1, mL: 0.2, mR: 0.2, pE: { ar: [8, -46, 0.82], ponta: 40 }, pD: { ar: [8, -62, 0.74], ponta: 40 } }],
    [0.18, { q: [0, 0.7, 0], qr: [-58, 8, 6], t: [-20, 4, 4], c: [-26, 0, 0], olho: 0, L: [46, 24, 0.85, 40, 10], R: [54, 6, 0.8, 40, 10], fL: 1, fR: 1, mL: 0.2, mR: 0.2, pE: { ar: [10, -8, 0.84], ponta: 40 }, pD: { ar: [10, -34, 0.72], ponta: 40 } }],
    [0.58, { q: [0, 0.7, 0], qr: [-70, -8, -6], t: [-14, -4, -4], c: [-20, 0, 0], olho: 0, L: [58, 8, 0.8, 40, 10], R: [44, 28, 0.86, 40, 10], fL: 1, fR: 1, mL: 0.2, mR: 0.2, pE: { ar: [10, -28, 0.7], ponta: 40 }, pD: { ar: [10, -4, 0.85], ponta: 40 } }],
    [0.98, { q: [0, 0.7, 0], qr: [-58, 8, 6], t: [-20, 4, 4], c: [-26, 0, 0], olho: 0, L: [46, 24, 0.85, 40, 10], R: [54, 6, 0.8, 40, 10], fL: 1, fR: 1, mL: 0.2, mR: 0.2, pE: { ar: [10, -8, 0.84], ponta: 40 }, pD: { ar: [10, -34, 0.72], ponta: 40 } }]),
  tombo: tombo({}, ...CAIDO.slice(0, 3)),
  queda: cena(Infinity, { solto: true, rapido: 20 }, ...CAIDO,
    [0.62, { q: [0, 0.02, -0.16], qr: [-88, 4, 0], t: [2, 2, 0], c: [-4, 22, 0], olho: 0, L: [62, -34, 0.9, 20, 10], R: [84, -10, 0.86, 20, 10], fL: 1, fR: 1, mL: 0.35, mR: 0.35, pE: { ar: [12, -5, 0.97], ponta: 38, j: 26 }, pD: { ar: [8, 12, 0.72], ponta: 14, j: 18 } }]),
  preso: cena(1.2, { solto: true }, // agarrado: o corpo cede e as mãos tentam soltar
    [0, { q: [0, 0.92, 0], qr: [-6, 0, 0], t: [-14, 0, 0], c: [-14, 0, 0], olho: 0.4, L: [6, -8, 0.6, 50, 20], R: [6, -8, 0.6, 50, 20], mL: 0.3, mR: 0.3, pE: [0.06, 0.1, 6, 20, 8], pD: [0.08, -0.16, 20, 30, 8] }],
    [0.3, { q: [0, 0.9, -0.04], qr: [-10, 6, 0], t: [-18, 8, 0], c: [-10, 8, 6], olho: 0.4, L: [-6, 14, 0.5, 60, 20], R: [-4, 8, 0.5, 60, 20], mL: 0.3, mR: 0.3, pE: [0.06, 0.12, 6, 34, 8], pD: [0.08, -0.12, 20, 34, 8] }], [1.2, { q: [0, 0.9, -0.04], qr: [-10, -4, 0], t: [-18, -6, 0], c: [-10, -8, -4], olho: 0.4, L: [-4, 10, 0.5, 60, 20], R: [-8, 16, 0.5, 60, 20], mL: 0.3, mR: 0.3, pE: [0.06, 0.12, 6, 30, 8], pD: [0.08, -0.12, 20, 34, 8] }]),
  presoBate: cena(1.2, { solto: true, rapido: 40 }, // ainda preso, leva uma joelhada ou um gancho: dobra em cima do golpe, os calcanhares saem do chão, e volta a ceder
    [0, { q: [0, 0.95, -0.1], qr: [10, 0, 0], t: [26, 0, 0], c: [20, 0, 0], olho: 0.2, L: [-8, -30, 0.56, 50, 30], R: [-8, -34, 0.54, 50, 30], mL: 0.3, mR: 0.3, pE: [0.07, 0.04, 6, 44, 6], pD: [0.09, -0.16, 18, 48, 8] }],
    [0.09, { q: [0, 0.91, -0.14], qr: [14, 0, 0], t: [32, 0, 0], c: [14, 0, 0], olho: 0.2, L: [-14, -42, 0.5, 50, 30], R: [-14, -44, 0.5, 50, 30], mL: 0.4, mR: 0.4, pE: [0.07, 0.04, 6, 34, 6], pD: [0.09, -0.18, 18, 42, 8] }],
    [0.26, { q: [0, 0.9, -0.05], qr: [-4, 4, 0], t: [-6, 4, 0], c: [2, 6, 4], olho: 0.4, L: [-4, 0, 0.52, 60, 20], R: [-4, -4, 0.52, 60, 20], mL: 0.3, mR: 0.3, pE: [0.06, 0.1, 6, 30, 8], pD: [0.08, -0.13, 20, 34, 8] }], [1.2, { q: [0, 0.9, -0.04], qr: [-10, -4, 0], t: [-18, -6, 0], c: [-10, -8, -4], olho: 0.4, L: [-4, 10, 0.5, 60, 20], R: [-8, 16, 0.5, 60, 20], mL: 0.3, mR: 0.3, pE: [0.06, 0.12, 6, 34, 8], pD: [0.08, -0.12, 20, 34, 8] }]),
  presoJoelho: cena(2.4, { solto: true, rapido: 22 }, // as pernas somem debaixo dele: desaba nos dois joelhos, os braços pendem, e só a cabeça ainda tenta subir
    [0, { q: [0, 0.8, 0], qr: [4, 0, 0], t: [10, 0, 0], c: [-8, 0, 0], olho: 0, L: [40, -20, 0.8, 50, 30], R: [40, -20, 0.8, 50, 30], mL: 0.2, mR: 0.2, pE: [0.12, -0.08, 8, 40, 20], pD: [0.13, -0.12, 8, 40, 20] }],
    [0.17, { q: [0, 0.5, 0.05], qr: [6, 0, 0], t: [26, 2, 0], c: [14, 0, 4], olho: 0, L: [30, -62, 0.9, 50, 30], R: [30, -62, 0.9, 50, 30], mL: 0.2, mR: 0.2, pE: [0.13, -0.42, 4, 74, 8], pD: [0.14, -0.44, 4, 74, 8] }, 1],
    [0.5, { q: [0, 0.52, 0.04], qr: [0, 0, 0], t: [10, -2, 2], c: [16, 0, -4], olho: 0, L: [22, -72, 0.92, 50, 30], R: [22, -72, 0.92, 50, 30], mL: 0.2, mR: 0.2, pE: [0.13, -0.42, 4, 74, 8], pD: [0.14, -0.44, 4, 74, 8] }],
    [1.1, { q: [0, 0.52, 0.03], qr: [-2, 0, 0], t: [4, 0, -2], c: [-14, 0, 3], olho: 0.4, L: [20, -74, 0.92, 50, 30], R: [20, -74, 0.92, 50, 30], mL: 0.25, mR: 0.25, pE: [0.13, -0.42, 4, 74, 8], pD: [0.14, -0.44, 4, 74, 8] }],
    [2.4, { q: [0, 0.51, 0.03], qr: [0, 0, 0], t: [8, 0, 2], c: [2, 0, -4], olho: 0.2, L: [20, -74, 0.92, 50, 30], R: [20, -74, 0.92, 50, 30], mL: 0.2, mR: 0.2, pE: [0.13, -0.42, 4, 74, 8], pD: [0.14, -0.44, 4, 74, 8] }]),
  presoChao: cena(2, { solto: true, rapido: 16 }, // varrido: cai de costas com um braço ainda preso, e tenta levantar a cabeça
    [0, { q: [0, 0.62, -0.06], qr: [-34, 4, 0], t: [4, 0, 0], c: [10, 0, 0], olho: 0.2, L: [20, 40, 0.9, 30, 10], R: [60, 20, 0.86, 30, 10], fL: 1, mL: 0.3, mR: 0.3, pE: { ar: [6, -16, 0.92], ponta: 20, j: 6 }, pD: { ar: [10, -34, 0.8], ponta: 24, j: 10 } }],
    [0.17, { q: [0, 0.04, -0.1], qr: [-86, 4, 0], t: [4, 0, 0], c: [16, 0, 0], olho: 0.2, L: [10, 46, 0.92, 20, 10], R: [84, -10, 0.86, 20, 10], fL: 1, mL: 0.3, mR: 0.3, pE: { ar: [12, 8, 0.86], ponta: 24, j: 20 }, pD: { ar: [8, 30, 0.7], ponta: 14, j: 14 } }],
    [0.4, { q: [0, 0.02, -0.12], qr: [-88, 4, 0], t: [8, 2, 0], c: [20, 10, 0], olho: 0.3, L: [8, 52, 0.92, 20, 10], R: [80, -16, 0.84, 20, 10], fL: 1, mL: 0.3, mR: 0.35, pE: { ar: [12, -4, 0.95], ponta: 34, j: 24 }, pD: { ar: [8, 14, 0.7], ponta: 14, j: 16 } }], [2, { q: [0, 0.02, -0.12], qr: [-88, 4, 0], t: [4, 2, 0], c: [10, 14, 0], olho: 0.3, L: [8, 46, 0.92, 20, 10], R: [80, -18, 0.84, 20, 10], fL: 1, mL: 0.3, mR: 0.35, pE: { ar: [12, -5, 0.96], ponta: 34, j: 24 }, pD: { ar: [8, 12, 0.72], ponta: 14, j: 16 } }]),
  // pendurado por fios (Laço do Corvo): os pulsos e os joelhos sobem, a cabeça cai e o corpo balança embaixo deles
  presoFios: cena(1.6, { solto: true, rapido: 20, laco: [0.2, 1.2] },
    [0, { q: [0, 0.96, 0], qr: [6, 0, 0], t: [10, 0, 0], c: [18, 0, 8], olho: 0, L: [70, 24, 0.82, 80, 40, 0, 40], R: [70, 24, 0.82, 80, 40, 0, 40], mL: 0.3, mR: 0.3, sL: 16, sR: 16, pE: { ar: [10, -44, 0.72], ponta: 34, j: 12 }, pD: { ar: [12, -58, 0.82], ponta: 40, j: 12 } }],
    [0.2, { q: [0, 0.96, 0], qr: [8, 0, 3], t: [16, 0, 4], c: [30, 0, 14], olho: 0, L: [76, 40, 0.8, 80, 40, 0, 48], R: [70, 28, 0.84, 80, 40, 0, 48], mL: 0.2, mR: 0.2, sL: 20, sR: 16, pE: { ar: [10, -34, 0.66], ponta: 38, j: 14 }, pD: { ar: [14, -66, 0.88], ponta: 44, j: 12 } }],
    [0.7, { q: [0, 0.96, 0], qr: [6, 0, -3], t: [14, 0, -4], c: [32, 0, -12], olho: 0, L: [70, 28, 0.84, 80, 40, 0, 48], R: [76, 40, 0.8, 80, 40, 0, 48], mL: 0.2, mR: 0.2, sL: 16, sR: 20, pE: { ar: [14, -66, 0.88], ponta: 44, j: 12 }, pD: { ar: [10, -34, 0.66], ponta: 38, j: 14 } }],
    [1.2, { q: [0, 0.96, 0], qr: [8, 0, 3], t: [16, 0, 4], c: [30, 0, 14], olho: 0, L: [76, 40, 0.8, 80, 40, 0, 48], R: [70, 28, 0.84, 80, 40, 0, 48], mL: 0.2, mR: 0.2, sL: 20, sR: 16, pE: { ar: [10, -34, 0.66], ponta: 38, j: 14 }, pD: { ar: [14, -66, 0.88], ponta: 44, j: 12 } }]),
  // braço torcido nas costas (Doutor da Peste): dobrado para a frente, na ponta dos pés, a mão livre procura onde se apoiar
  presoChave: cena(1.4, { solto: true, rapido: 26 },
    [0, { q: [0, 0.93, 0], qr: [8, 14, 0], t: [16, 10, 0], c: [-6, 0, 0], olho: 0, L: [30, 0, 0.8, 40, 20], R: [150, -30, 0.6, 74, 40], mL: 0.2, mR: 0.4, pE: [0.07, 0.12, 6, 20, 8], pD: [0.09, -0.14, 20, 30, 8] }],
    [0.24, { q: [0, 0.9, 0.05], qr: [20, 4, 3], t: [24, 8, 6], c: [-20, 0, 10], olho: 0, L: [16, -8, 0.86, 40, 20], R: [168, -20, 0.44, 78, 60], mL: 0.15, mR: 0.4, sR: 18, pE: [0.07, 0.18, 6, 34, 10], pD: [0.09, -0.1, 20, 40, 10] }],
    [0.8, { q: [0.02, 0.92, 0.05], qr: [18, 8, 4], t: [20, 4, 8], c: [-26, 6, 12], olho: 0, L: [30, 10, 0.84, 40, 20], R: [168, -16, 0.44, 78, 60], mL: 0.1, mR: 0.3, sR: 22, pE: [0.07, 0.16, 6, 40, 10], pD: [0.09, -0.1, 20, 44, 10] }], [1.4, { q: [0, 0.89, 0.04], qr: [22, 2, 2], t: [28, 6, 4], c: [-10, -6, 6], olho: 0, L: [20, -14, 0.84, 40, 20], R: [168, -20, 0.44, 78, 60], mL: 0.2, mR: 0.4, sR: 18, pE: [0.07, 0.18, 6, 34, 10], pD: [0.09, -0.1, 20, 40, 10] }]),
  // seguro pelo pescoço (Espantalho): na ponta dos pés, as duas mãos no punho que o aperta
  presoPescoco: cena(1.2, { solto: true, rapido: 24 },
    [0, { q: [0, 0.93, 0], qr: [2, 0, 0], t: [6, 0, 0], c: [-4, 0, 0], olho: 0.2, L: [-8, 6, 0.56, 50, 30], R: [-8, 6, 0.56, 50, 30], mL: 0.4, mR: 0.4, pE: [0.07, 0.06, 6, 30, 8], pD: [0.09, -0.1, 20, 40, 8] }],
    [0.22, { q: [0, 0.97, 0.02], qr: [-8, 0, 0], t: [-10, 0, 0], c: [-26, 0, 6], olho: 0, L: [-14, 26, 0.52, 56, 40], R: [-14, 26, 0.52, 56, 40], mL: 0.7, mR: 0.7, pE: { ar: [6, -78, 0.94], ponta: 50, j: 6 }, pD: { ar: [8, -98, 0.86], ponta: 50, j: 8 } }],
    [0.6, { q: [0, 0.97, 0.02], qr: [-10, 4, 0], t: [-12, 4, 0], c: [-28, 6, -8], olho: 0, L: [-12, 28, 0.52, 56, 40], R: [-16, 22, 0.52, 56, 40], mL: 0.7, mR: 0.7, pE: { ar: [10, -60, 0.84], ponta: 50, j: 8 }, pD: { ar: [8, -84, 0.95], ponta: 50, j: 6 } }], [1.2, { q: [0, 0.97, 0.02], qr: [-8, -4, 0], t: [-10, -4, 0], c: [-26, -4, 6], olho: 0, L: [-14, 26, 0.52, 56, 40], R: [-14, 26, 0.52, 56, 40], mL: 0.7, mR: 0.7, pE: { ar: [6, -78, 0.94], ponta: 50, j: 6 }, pD: { ar: [8, -98, 0.86], ponta: 50, j: 8 } }]),
  // rodado pelo pé (Behemoth): a perna direita esticada na mão dele, o resto do corpo e os braços vão para longe com o giro
  presoPe: cena(3, { solto: true, rapido: 20, laco: [0.2, 1] },
    [0, { q: [0, 0.94, 0], qr: [-6, 0, 0], t: [-10, 0, 0], c: [-10, 0, 0], olho: 0, L: [40, 40, 0.86, 30, 10], R: [40, 50, 0.86, 30, 10], fL: 1, fR: 1, mL: 0.1, mR: 0.1, pE: { ar: [20, -50, 0.8], ponta: 40, j: 14 }, pD: { ar: [2, -80, 0.96], ponta: 50, j: 4 } }],
    [0.2, { q: [0, 0.94, 0], qr: [-4, 0, 2], t: [-8, 4, 2], c: [-14, 0, 0], olho: 0, L: [30, 74, 0.94, 20, 10], R: [36, 66, 0.92, 20, 10], fL: 1, fR: 1, mL: 0.1, mR: 0.1, pE: { ar: [28, -64, 0.78], ponta: 44, j: 18 }, pD: { ar: [1, -89, 0.99], ponta: 60, j: 2 } }],
    [0.6, { q: [0, 0.94, 0], qr: [-4, 0, -2], t: [-8, -4, -2], c: [-10, 6, 4], olho: 0, L: [40, 62, 0.94, 20, 10], R: [26, 78, 0.94, 20, 10], fL: 1, fR: 1, mL: 0.1, mR: 0.1, pE: { ar: [22, -46, 0.72], ponta: 44, j: 18 }, pD: { ar: [1, -89, 0.99], ponta: 60, j: 2 } }], [1, { q: [0, 0.94, 0], qr: [-4, 0, 2], t: [-8, 4, 2], c: [-14, 0, 0], olho: 0, L: [30, 74, 0.94, 20, 10], R: [36, 66, 0.92, 20, 10], fL: 1, fR: 1, mL: 0.1, mR: 0.1, pE: { ar: [28, -64, 0.78], ponta: 44, j: 18 }, pD: { ar: [1, -89, 0.99], ponta: 60, j: 2 } }]),
  carregado: cena(1.2, { solto: true, rapido: 18 }, // erguido acima da cabeça de quem o agarrou: deitado no ar, a bacia é o centro
    [0, { q: [0, 0.6, 0], qr: [-30, 0, 0], t: [-10, 0, 0], c: [-20, 0, 0], olho: 0, L: [40, 10, 0.8, 30, 10], R: [40, 10, 0.8, 30, 10], fL: 1, fR: 1, mL: 0.2, mR: 0.2, pE: { ar: [8, -40, 0.8], ponta: 30 }, pD: { ar: [8, -54, 0.76], ponta: 30 } }],
    [0.2, { q: [0, 0, 0], qr: [-92, 0, 0], t: [-24, 0, 0], c: [-26, 0, 0], olho: 0, L: [70, 40, 0.88, 30, 10], R: [60, 50, 0.84, 30, 10], fL: 1, fR: 1, mL: 0.2, mR: 0.2, pE: { ar: [8, -16, 0.84], ponta: 30 }, pD: { ar: [12, -34, 0.7], ponta: 30 } }],
    [0.6, { q: [0, 0, 0], qr: [-96, 0, 0], t: [-20, 0, 0], c: [-20, 0, 0], olho: 0, L: [50, 56, 0.84, 30, 10], R: [74, 36, 0.9, 30, 10], fL: 1, fR: 1, mL: 0.2, mR: 0.2, pE: { ar: [10, -36, 0.7], ponta: 30 }, pD: { ar: [8, -14, 0.86], ponta: 30 } }]),
  agarrar: cena(0.5, { acerto: [0.12, 0.24], membro: 'Ambos', alvo: 'ombros' }, // entra com as duas mãos abertas, na altura dos ombros dele
    [0, { q: [0, 0.84, -0.04], qr: [6, -10, 0], t: [10, 0, 0], L: [10, -10, 0.6, 50, 50], R: [10, -10, 0.6, 50, 50], mL: 0.1, mR: 0.1 }],
    [0.12, { q: [0, 0.82, 0.14], qr: [12, 0, 0], t: [16, 0, 0], L: [-6, 4, 0.96, 50, 60], R: [-6, 4, 0.96, 50, 60], mL: 0.1, mR: 0.1, pE: [0.06, 0.4, 0, 0, 8], pD: [0.08, -0.3, 24, 34, 8] }, 1],
    [0.26, { q: [0, 0.82, 0.14], qr: [12, 0, 0], t: [18, 0, 0], L: [-8, 2, 0.9, 50, 60], R: [-8, 2, 0.9, 50, 60], mL: 0.7, mR: 0.7, pE: [0.06, 0.4, 0, 0, 8], pD: [0.08, -0.3, 24, 30, 8] }], [0.5, {}]),
  defesa: cena(Infinity, { anda: true, rapido: 45 }, [0, { q: [0, 0.82, -0.06], qr: [8, -16, 0], t: [16, 4, 0], c: [8, 0, 0], L: [-20, 40, 0.46, 6, 20], R: [-20, 40, 0.44, 6, 20], sL: 8, sR: 8, pE: [0.08, 0.2, 2, 0, 8], pD: [0.12, -0.24, 30, 6, 12] }]),
  esquiva: cena(0.32, { solto: true, rapido: 40 }, // o corpo vai na frente, rente ao chão
    [0, { q: [0, 0.68, 0.1], qr: [26, 0, 0], t: [26, 0, 0], c: [-10, 0, 0], L: [40, -50, 0.7, 40, 20], R: [150, -34, 0.8, 40, 20], pE: { ar: [4, -34, 0.76], ponta: 10 }, pD: { ar: [170, -46, 0.95], ponta: 40 } }],
    [0.2, { q: [0, 0.7, 0.06], qr: [24, -8, 0], t: [22, 0, 0], L: [10, -30, 0.6, 40, 20], R: [90, -40, 0.7, 40, 20], pE: [0.06, 0.3, 0, 0, 10], pD: { ar: [172, -50, 0.92], ponta: 40 } }], [0.32, { q: [0, 0.8, 0], qr: [12, -18, 0] }]),
  esquivaTras: cena(0.32, { solto: true, rapido: 40 }, // salto curto para trás, sem tirar os olhos do rival
    [0, { q: [0, 0.8, -0.06], qr: [-8, -14, 0], t: [22, 4, 0], c: [-4, 0, 0], L: [-4, 6, 0.62, 30, 30], R: [-6, 4, 0.55, 30, 30], pE: { ar: [2, -66, 0.9], ponta: 30 }, pD: { ar: [172, -62, 0.84], ponta: 30 } }],
    [0.22, { q: [0, 0.74, -0.06], qr: [6, -20, 0], t: [20, 4, 0], pE: [0.05, 0.3, 0, 18, 8], pD: [0.1, -0.3, 40, 24, 12] }], [0.32, { q: [0, 0.82, -0.02], qr: [6, -26, 0] }]),
});
// do golpe até as costas no chão: a bacia cai para trás, as costas batem e as pernas sobem com o tranco
const CAIDO = [
  [0, { q: [0, 0.8, -0.1], qr: [-26, 0, 0], t: [-16, 6, 0], c: [-22, 6, 0], olho: 0, L: [30, 10, 0.8, 40, 10], R: [40, -4, 0.8, 40, 10], mL: 0.3, mR: 0.3, pE: { ar: [6, -50, 0.86], ponta: 10 }, pD: { ar: [8, -64, 0.8], ponta: 10 } }],
  [0.12, { q: [0, 0.46, -0.24], qr: [-62, 0, 0], t: [-6, 4, 0], c: [-4, 0, 0], olho: 0, L: [60, -10, 0.85, 40, 20], R: [70, -20, 0.85, 40, 20], fL: 1, fR: 1, mL: 0.3, mR: 0.3, pE: { ar: [6, 2, 0.88], ponta: 20 }, pD: { ar: [8, -14, 0.8], ponta: 20 } }],
  [0.22, { q: [0, 0.02, -0.22], qr: [-86, 0, 0], t: [4, 2, 0], c: [16, 0, 0], olho: 0, L: [80, -20, 0.92, 20, 60], R: [84, -30, 0.92, 20, 60], fL: 1, fR: 1, mL: 0.2, mR: 0.2, pE: { ar: [8, 40, 0.84], ponta: 30 }, pD: { ar: [10, 28, 0.78], ponta: 30 } }, 1],
  [0.36, { q: [0, 0.02, -0.18], qr: [-88, 2, 0], t: [2, 2, 0], c: [2, 8, 0], olho: 0, L: [74, -30, 0.9, 20, 60], R: [80, -24, 0.88, 20, 60], fL: 1, fR: 1, mL: 0.3, mR: 0.3, pE: { ar: [10, 6, 0.9], ponta: 34, j: 14 }, pD: { ar: [8, 16, 0.7], ponta: 14, j: 14 } }],
];
const AR = {
  sobe: { q: [0, 0.9, 0], qr: [4, -14, 0], t: [4, 6, 0], L: [16, 10, 0.7, 50, 30], R: [40, -30, 0.7, 50, 30], pE: { ar: [4, -28, 0.62], ponta: 24 }, pD: { ar: [172, -74, 0.86], ponta: 40 } },
  desce: { q: [0, 0.88, 0], qr: [8, -12, 0], t: [10, 4, 0], L: [56, 10, 0.75, 60, 30], R: [66, 14, 0.75, 60, 30], pE: { ar: [4, -58, 0.8], ponta: 16 }, pD: { ar: [176, -84, 0.82], ponta: 20 } },
};
/** Provocações que todo corpo sabe. A sexta, `gesto_propria`, é a comemoração de cada um, encurtada. */
const DE_PE = { pE: [0.08, 0.05, 14, 0, 6], pD: [0.1, -0.07, 24, 0, 6] }, CINTURA = [44, -62, 0.6, 74, 30];
export const GESTOS_ = {
  gesto_chamar: cena(1.7, {}, // palma para cima, dois puxões com os dedos: vem
    [0.24, { ...DE_PE, q: [0, 0.93, 0], qr: [0, -20, 0], t: [-2, 4, 0], c: [-4, 8, -6], L: CINTURA, R: [14, -24, 0.86, 30, -84], mR: 0 }],
    [0.5, { q: [0, 0.93, 0], qr: [0, -20, 0], t: [-2, 6, 0], c: [-8, 8, -6], L: CINTURA, R: [12, -14, 0.74, 34, -84, -24], mR: 0.95 }], [0.72, { q: [0, 0.93, 0], qr: [0, -20, 0], t: [-2, 4, 0], c: [-4, 8, -6], L: CINTURA, R: [14, -24, 0.86, 30, -84], mR: 0 }],
    [0.98, { q: [0, 0.93, 0], qr: [0, -20, 0], t: [-2, 6, 0], c: [-8, 8, -6], L: CINTURA, R: [12, -14, 0.74, 34, -84, -24], mR: 0.95 }], [1.3, { ...DE_PE, q: [0, 0.93, 0], qr: [0, -20, 0], t: [-2, 4, 0], c: [-6, 8, -6], L: CINTURA, R: [14, -22, 0.84, 30, -84], mR: 0.3 }], [1.7, {}]),
  gesto_reverencia: cena(1.8, {}, // punho contra a palma e o tronco se inclina
    [0.3, { ...DE_PE, q: [0, 0.94, 0], qr: [0, 0, 0], t: [0, 0, 0], c: [0, 0, 0], L: [-32, -24, 0.54, 44, 60], R: [-32, -24, 0.54, 44, 40], mL: 0.1, mR: 1 }], [0.5, { ...DE_PE, q: [0, 0.94, 0], qr: [0, 0, 0], t: [0, 0, 0], c: [2, 0, 0], L: [-32, -24, 0.54, 44, 60], R: [-32, -24, 0.54, 44, 40], mL: 0.1, mR: 1 }],
    [0.82, { q: [0, 0.92, -0.06], qr: [20, 0, 0], t: [26, 0, 0], c: [16, 0, 0], olho: 0, L: [-32, -26, 0.54, 44, 60], R: [-32, -26, 0.54, 44, 40], mL: 0.1, mR: 1 }], [1.12, { q: [0, 0.92, -0.06], qr: [20, 0, 0], t: [27, 0, 0], c: [16, 0, 0], olho: 0, L: [-32, -26, 0.54, 44, 60], R: [-32, -26, 0.54, 44, 40], mL: 0.1, mR: 1 }],
    [1.42, { ...DE_PE, q: [0, 0.94, 0], qr: [0, 0, 0], t: [0, 0, 0], c: [-2, 0, 0], L: [-32, -24, 0.54, 44, 60], R: [-32, -24, 0.54, 44, 40], mL: 0.1, mR: 1 }], [1.8, {}]),
  gesto_peito: cena(1.35, {}, // duas batidas no peito e o braço aponta para o rival
    [0.16, { ...DE_PE, q: [0, 0.93, 0], qr: [0, -16, 0], t: [-4, 0, 0], c: [-6, 6, 0], L: CINTURA, R: [30, -22, 0.6, 70, 60] }], [0.28, { q: [0, 0.92, 0], qr: [0, -16, 0], t: [-1, 2, 0], c: [-4, 6, 0], L: CINTURA, R: [-44, -30, 0.38, 60, 70] }, 1], [0.42, { q: [0, 0.93, 0], qr: [0, -16, 0], t: [-4, 0, 0], c: [-6, 6, 0], L: CINTURA, R: [26, -22, 0.58, 70, 60] }],
    [0.54, { q: [0, 0.92, 0], qr: [0, -16, 0], t: [-1, 2, 0], c: [-4, 6, 0], L: CINTURA, R: [-44, -30, 0.38, 60, 70] }, 1], [0.8, { q: [0, 0.92, 0.04], qr: [2, 6, 0], t: [4, 16, 0], c: [-6, 0, 0], L: CINTURA, R: [8, -12, 0.99, 20, 60] }, 1], [1.05, { ...DE_PE, q: [0, 0.92, 0.04], qr: [2, 6, 0], t: [3, 16, 0], c: [-8, 0, 0], L: CINTURA, R: [8, -10, 0.98, 20, 60] }], [1.35, {}]),
  gesto_gargalhada: cena(1.9, {}, // mãos na cintura, o corpo todo sacode
    ...[0.26, 0.42, 0.58, 0.74, 0.9, 1.06, 1.22, 1.38].map((t, i) => [t, { ...DE_PE, q: [0, i % 2 ? 0.925 : 0.95, -0.02], qr: [-3, 0, 0], t: [i % 2 ? -5 : -13, 0, 0], c: [i % 2 ? -14 : -24, 0, 4], olho: 0, L: CINTURA, R: CINTURA, sL: i % 2 ? 0 : 10, sR: i % 2 ? 0 : 10 }]), [1.9, {}]),
  gesto_susto: cena(1.15, { anda: true, rapido: 60 }, // leva um susto, cobre o rosto e se encolhe; as pernas continuam livres para recuar
    [0.1, { q: [0, 0.86, -0.16], qr: [-10, -14, 0], t: [-14, -6, 0], c: [-8, 6, 4], olho: 0.8, L: [6, 14, 0.66, 60, 20], R: [30, -34, 0.6, 50, 40], mL: 0, mR: 0.2, sL: 12, sR: 12 }, 1],
    [0.4, { q: [0, 0.76, -0.14], qr: [4, -26, 0], t: [16, -16, 0], c: [14, 16, 8], olho: 0.25, L: [-8, 24, 0.5, 66, 30], R: [-10, -26, 0.46, 50, 40], mL: 0.15, mR: 0.7, sL: 16, sR: 12 }],
    [0.8, { q: [0, 0.77, -0.13], qr: [4, -26, 0], t: [15, -16, 0], c: [10, 14, 6], olho: 0.35, L: [-6, 22, 0.52, 66, 30], R: [-10, -26, 0.46, 50, 40], mL: 0.15, mR: 0.7, sL: 14, sR: 10 }], [1.15, {}]),
  gesto_pescoco: cena(1.7, {}, // estala o pescoço para um lado e para o outro
    [0.26, { ...DE_PE, q: [0, 0.94, 0], qr: [0, -8, 0], t: [2, 0, 4], c: [6, 0, 30], olho: 0, L: [16, -72, 0.86, 30, 10], R: [16, -72, 0.86, 30, 10], sL: 12 }], [0.5, { q: [0, 0.94, 0], qr: [0, -8, 0], t: [2, 0, 5], c: [8, 0, 36], olho: 0, L: [16, -72, 0.86, 30, 10], R: [16, -72, 0.86, 30, 10], sL: 14 }, 1],
    [0.86, { q: [0, 0.94, 0], qr: [0, -8, 0], t: [2, 0, -4], c: [6, 0, -30], olho: 0, L: [16, -72, 0.86, 30, 10], R: [16, -72, 0.86, 30, 10], sR: 12 }], [1.1, { ...DE_PE, q: [0, 0.94, 0], qr: [0, -8, 0], t: [2, 0, -5], c: [8, 0, -36], olho: 0, L: [16, -72, 0.86, 30, 10], R: [16, -72, 0.86, 30, 10], sR: 14 }, 1], [1.7, {}]),
};
export const GESTOS = [['propria', 'Marca registrada'], ['chamar', 'Vem'], ['peito', 'Bater no peito'], ['reverencia', 'Reverência'], ['gargalhada', 'Gargalhada'], ['pescoco', 'Estalar o pescoço'], ['punho', 'Punho ao alto']];
const VITORIA = cena(Infinity, {}, [0, { q: [0, 0.9, 0], qr: [4, -6, 0], t: [10, 0, 0], R: [-6, -20, 0.5, 40, 20] }], [0.4, { q: [0, 0.98, 0], qr: [-3, -8, 0], t: [-6, 4, 0], c: [-6, 0, 0], olho: 0, L: [34, -60, 0.6, 60, 20], R: [10, 78, 0.94, 20, 0], pE: [0.06, 0.04, 14, 0, 4], pD: [0.08, -0.08, 26, 0, 4] }]);

/** Coloca a animação `a` nos quadros [S, A, R] do golpe (60 por segundo): preparação, impacto e retorno. */
export function cronometra(a, [S, A, R]) {
  const s = S / 60, i = A / 60, r = R / 60, [t0, t1] = a.acerto || [1, 2], fim = a.dur, k = a.fases ? (x) => x : (t) => (t <= t0 ? t / t0 : t <= t1 ? 1 + (t - t0) / (t1 - t0) : 2 + (t - t1) / (fim - t1));
  const t = (x) => (x <= 1 ? x * s : x <= 2 ? s + (x - 1) * i : s + i + (x - 2) * r);
  return { ...a, quadros: a.quadros.map(([x, p, q]) => [t(k(x)), p, q]), acerto: [s, s + i], dur: s + i + r, encadeia: s + i + r * 0.36, livre: s + i + r * 0.74, cronometrado: true, ...(a.mortal && { janela: a.janela.map(t) }), ...(a.antes && { antes: a.antes.map(([x, o]) => [t(x), o]) }) };
}
/** Cadeia cinética: em segundos, quanto cada parte se adianta (−) ou se atrasa (+). O pé pisa, o quadril gira, o tronco vai atrás e o punho chega por último. */
const cadeia = (a) => { const k = Math.min(1, a.acerto[0] / 0.16), m = a.membro, r = { pes: -0.03 * k, quadril: -0.024 * k, tronco: -0.012 * k, cabeca: 0, Left: 0.016 * k, Right: 0.016 * k }; if (m === 'Left' || m === 'Ambos') r.Left = 0; if (m === 'Right' || m === 'Ambos') r.Right = 0; if (m === 'Pe') { r.pes = 0; r.quadril = -0.016 * k; } return r; };

/** Prepara todas as ações de um lutador. `e` é o arquivo dele nesta pasta; `kit`, as sequências em ../golpes.js. */
export function criarAcoes(e, kit) {
  const pose = (p) => ler(p, e.katana || e.mao === 'R' ? 'R' : 'L'), G = { ...pose({ c: [0, 0, 0], olho: 1, fL: 0, fR: 0, sL: 0, sR: 0, mL: 1, mR: 1 }), ...pose(e.guarda) }, comuns = { ...basicas(), ...GESTOS_, vitoria: VITORIA, gesto_punho: { ...VITORIA, dur: 1.6 } }, lib = { ...comuns, ...e.acoes }, a = {};
  // quem luta com o pé direito à frente cai, tropeça e salta espelhado; `dano` e `dano2` trocam de nome porque são o mesmo golpe vindo de cada lado
  if (e.canhoto) { const m = Object.fromEntries(Object.entries(basicas()).map(([n, q]) => [n, { ...q, ...(q.apoio && { apoio: { ...q.apoio, mao: q.apoio.mao === 'L' ? 'R' : 'L' } }), quadros: q.quadros.map(([t, p, s]) => [t, espelha(p), s]) }])); [m.dano, m.dano2] = [m.dano2, m.dano]; for (const n in m) if (lib[n] === comuns[n]) lib[n] = m[n]; }
  // quem tem uma garra no braço direito gesticula com o esquerdo
  if (e.garra) for (const n in GESTOS_) lib[n] = { ...lib[n], quadros: lib[n].quadros.map(([t, p, s]) => { const { L, R, mL, mR, ...resto } = p; return [t, L ? { ...resto, L: R, R: n === 'gesto_reverencia' ? L : [20, -60, 0.8, 50, 20], ...(mR !== undefined && { mL: mR }), ...(mL !== undefined && { mR: mL }) } : p, s]; }) };
  // quem tem escudo no braço esquerdo nunca aponta o antebraço para cima: a ponta do escudo bateria no rosto
  if (e.escudo) for (const n in comuns) if (lib[n] === comuns[n]) lib[n] = { ...lib[n], quadros: lib[n].quadros.map(([t, p, s]) => [t, Array.isArray(p.L) ? { ...p, L: [p.L[0], Math.min(p.L[1], -30), p.L[2], Math.max(p.L[3], 110), 10] } : p, s]) };
  // quem luta com lança nunca a larga: no que é comum a todos, a mão esquerda segura a haste em pé ao lado do corpo nos gestos, e ela acompanha o punho nas quedas
  if (e.lanca) for (const n in comuns) if (lib[n] === comuns[n]) lib[n] = { ...lib[n], quadros: lib[n].quadros.map(([t, p, s]) => [t, /^gesto/.test(n) ? { ...p, ...(p.L || p.R ? { L: e.parado.L, lan: e.parado.lan, mL: 1, sL: 0, R: p.R || e.parado.R } : {}) } : { ...p, lan: null, mL: 1, ...(p.R ? {} : { R: e.parado.R }) }, s]) };
  // a katana também não sai da mão direita: nos gestos ela pende ao lado do corpo, e a esquerda é que se mexe
  if (e.katana) for (const n in comuns) if (!e.acoes[n]) lib[n] = { ...lib[n], quadros: lib[n].quadros.map(([t, p, s]) => [t, /^gesto/.test(n) ? { ...p, ...(p.L || p.R ? { ...(e.parado.bainha ? { bainha: 1, R: p.R || e.parado.R, mR: p.mR ?? 0.4, L: p.L || e.parado.L } : { R: e.parado.R, lan: e.parado.lan, mR: 1, sR: 0, L: p.L || p.R }) } : {}) } : { ...p, lan: null, mR: 1, ...(p.L ? {} : { L: e.parado.L }) }, s]) };
  // garras e mãos que não fecham por inteiro mantêm a abertura delas
  const aperta = e.aperta || (e.guarda.mL !== undefined ? [e.guarda.mL, e.guarda.mR].map((m) => Math.max(0.12, m)) : null);
  if (aperta) for (const n in comuns) if (!e.acoes[n] || /^gesto/.test(n)) lib[n] = { ...lib[n], quadros: lib[n].quadros.map(([t, p, s]) => [t, { ...p, ...(p.dL === undefined && { mL: Math.min(p.mL ?? 1, aperta[0]) }), ...(p.dR === undefined && { mR: Math.min(p.mR ?? 1, aperta[1]) }) }, s]) };
  // defender não tira os pés do lugar: a base é a da guarda, com o corpo um palmo mais baixo
  lib.defesa = { ...lib.defesa, quadros: lib.defesa.quadros.map(([t, p, s]) => [t, p.q ? { ...p, q: [p.q[0], Math.min(p.q[1], e.guarda.q[1] - 0.03), p.q[2]], pE: e.guarda.pE, pD: e.guarda.pD } : p, s]) };
  // o remate é a provocação dele com outro fim (./remates.js)
  Object.assign(lib, e.chegada); // o passeio e a presença da entrada (./chegadas.js)
  if (e.remate) { const { de, quadros, ...op } = e.remate, G0 = lib.gesto_propria; lib.remate = { ...G0, ...op, remate: true, quadros: [...G0.quadros.filter(([t]) => t < de), ...quadros, [op.dur, {}]] }; }
  // a mão que uma ação não descreve é o punho (ou a forma com que esse lutador golpeia, `golpeia`: [esquerda, direita]); apanhando, defendendo e esquivando ela fica como estava na guarda, e a pose vazia volta à guarda
  const mao = (p, n) => { const c = pose(p); if (!/^(dano|atordoado|esquiva|defesa)/.test(n) && Object.keys(p).length) for (const [i, l] of [[0, 'L'], [1, 'R']]) if (c['dedos' + l] === undefined) c['dedos' + l] = e.golpeia?.[i] ?? null; return c; };
  const pronta = (q, n = 'golpe') => {
    if (!q.quadros) return q; let ks = q.quadros; if (q.cronometrado && !ks.some((k) => k[2])) { const i = ks.findIndex((k) => k[0] >= q.acerto[0] - 1e-4); ks = ks.map((k, j) => (j === i ? [k[0], k[1], 1] : k)); }
    const { quadros, ...resto } = q; return { ...resto, curva: curvas(ks.map(([t, p, s]) => [t, mao(p, n), s]), G), atraso: q.cronometrado ? cadeia(q) : null };
  };
  for (const [n, q] of Object.entries(lib)) if (!q.fases) a[n] = pronta(q, n);
  a.gesto_vitoria = { ...a.vitoria, dur: a.vitoria.mostra ?? Math.min(2.6, a.vitoria.laco?.[1] ?? 2.2), laco: null }; a.gesto_propria ??= { ...a.vitoria, dur: Math.min(2.2, a.vitoria.laco?.[1] ?? 1.7), laco: null };
  const faz = (m, extra = {}) => { const base = lib[m.anim]; if (!base) throw new Error('sem animação: ' + m.anim); return pronta({ ...cronometra(base, m.saq), ...m, ...extra, forte: !!(m.derruba || m.lanca || m.parede || m.quebra || m.tonteia || base.forte) }); };
  for (const [via, m] of Object.entries(kit)) if (/^[DEP]?[SCF]+$/.test(via)) a[nomeDe(via)] = faz(m, { via });
  kit.H.forEach((m, i) => { a['habilidade' + (i ? i + 1 : '')] = faz(m, { etapa: i }); }); a.agarrar = pronta(cronometra(lib.agarrar, kit.A));
  const vet = (p) => vetor({ ...G, ...pose(p) }); a.vet = vet; a.guarda = vetor(G); a.maos = [G.dedosL ?? null, G.dedosR ?? null]; { const q = pose(e.parado); a.maosSoltas = [q.dedosL ?? null, q.dedosR ?? null]; } a.parado = vet(e.parado); a.sobe = vet({ ...AR.sobe, ...e.sobe }); a.desce = vet({ ...AR.desce, ...e.desce });
  a.pose ??= { dur: Infinity, curva: curvas([[0, pose(e.pose || e.parado)]], G) };
  a.estilo = { escudo: e.escudo, armada: e.armada, garrao: e.garrao, palma: e.palma, ponta: e.ponta, passada: { curta: 1.4, longa: 3, bracos: bracosDeCorrida(), ...e.passada }, respira: e.respira || respiro(1.3), mola: e.mola, sobra: e.sobra, fixo: e.fixo, paira: e.paira, passoT: e.passoT, passoAlto: e.passoAlto, massa: e.massa || 1, formas: e.formas, desdobra: e.desdobra, vida: e.vida };
  return a;
}
export { CANAIS };
