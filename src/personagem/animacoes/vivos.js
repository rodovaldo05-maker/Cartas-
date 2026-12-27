// O movimento constante de cada estilo de luta. Em guarda ninguém fica parado: o boxeador passa a cabeça por baixo de um fio, o capoeirista ginga, o lanceiro desenha círculos com a ponta.
// De tempos em tempos sai uma finta: o jab que não vai, o joelho que ameaça, a palma que troca. Ela não bate em ninguém; é o corpo procurando a hora.
// Cada função soma aos canais da guarda (../motor.js). `t` em segundos, `k` de 0 a 1 (quanto vale agora). Os pés que saem do chão pisam de volta no mesmo lugar.
import { I } from '../motor.js';

const TAU = Math.PI * 2, sen = (x) => Math.sin(x * TAU), cos = (x) => Math.cos(x * TAU), liso = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
/** Vai de −1 a 1 depressa e segura nas pontas: `q` alto, mais seco. */
const vaivem = (x, q = 2) => Math.tanh(q * sen(x)) / Math.tanh(q);
/** Finta: uma vez a cada `cada` segundos, sobe em `sobe`, segura e volta; fora disso vale 0. */
const finta = (t, cada, dur, atraso = 0, sobe = 0.3) => { const u = ((((t + atraso) % cada) + cada) % cada) / dur; return u >= 1 ? 0 : u < sobe ? liso(u / sobe) : 1 - liso((u - sobe) / (1 - sobe)); };
const soma = (c, k, o) => { for (const n in o) c[I[n]] += o[n] * k; };
/** Leva os canais de `o` até o valor dado (e não soma). */
const leva = (c, k, o) => { for (const n in o) c[I[n]] += (o[n] - c[I[n]]) * k; };

/** Fora da luta o corpo só respira; em guarda, vive como o estilo manda. */
export const vive = (calma, luta) => (c, t, k, s) => { const l = s?.guardada ? 0 : s?.pesoLuta ?? 1; if (l < 0.99) calma(c, t, k * (1 - l), s); if (l > 0.01) luta(c, t, k * l, s); };

/** Karatê: base firme que quica para a frente e para trás na bola dos pés; a mão da frente mede, o punho do quadril não sai do lugar. Finta: o soco da frente que não vai. */
export const karate = (c, t, k) => {
  const f = t * 1.7, o = Math.abs(Math.sin(f * Math.PI)), b = Math.sin(f * Math.PI), j = finta(t, 4.3, 0.42, 1.1, 0.34);
  soma(c, k, { qy: 0.042 * o - 0.02 - 0.02 * j, qz: 0.062 * b + 0.07 * j, Ep: 14 * o, Dp: 12 * o + 8 * j, ti: 1.6 * b + 2 * j, tg: 3 * b - 8 * j, Lr: 0.05 * b + 0.17 * j, Lel: 3.4 * o - 1.4 + 3 * j, Laz: -2 * b, Rel: 1.6 * o, Ld: 4 * b + 8 * j, Ls: 1.6 * o, Rs: 1.2 * o });
};
/** Sumô: o peso cai inteiro de uma perna para a outra, devagar, com as mãos abertas buscando a pegada. Finta: a palma que ameaça empurrar. */
export const sumo = (c, t, k) => {
  const f = t * 0.46, b = vaivem(f, 1.5), a = cos(f), r = Math.max(0, sen(t * 0.92)), j = finta(t, 5.2, 0.7, 2, 0.4);
  soma(c, k, { qx: 0.095 * b, qt: -4 * b, tt: -3 * b, qy: 0.018 * Math.abs(a) - 0.022 * r - 0.03 * j, Ep: 10 * Math.max(0, -b), Dp: 10 * Math.max(0, b), Lel: 7 * a + 2 * r, Rel: -7 * a + 2 * r + 12 * j, Laz: 5 * b, Raz: -5 * b - 8 * j, Lr: 0.05 * a, Rr: -0.05 * a + 0.18 * j, tg: 4 * a + 12 * j, ti: -2.4 * r + 3 * j, hi: 1.6 * r, Ls: 4 * r, Rs: 4 * r, Ld: 5 * a, Rd: -5 * a, qz: 0.05 * j });
};
/** Louva-a-deus: balança de um lado para o outro como o inseto, para seco e remexe os ganchos. Finta: a pata que dispara e recolhe. */
export const louva = (c, t, k) => {
  const b = vaivem(t * 0.62, 3), q = vaivem(t * 1.24 + 0.17, 4), z = Math.sin(t * 9) * (Math.sin(t * 1.3) > 0.72 ? 1 : 0), j = finta(t, 3.7, 0.3, 0.6, 0.35);
  soma(c, k, { qx: 0.06 * b, tt: -6 * b, qt: -2 * b, ht: 11 * b, hg: -4 * b + 4 * z, qz: 0.02 * q + 0.04 * j, qy: -0.014 * q, Ep: 5 + 6 * q, Lr: 0.06 * q + 0.22 * j, Lel: 5 * q + 4 * j, Ld: 9 * q + 6 * z - 50 * j, Laz: 4 * b, Rr: -0.05 * q, Rel: -6 * q, Rd: -9 * q, Raz: 4 * b, ti: 1.6 * q + 4 * j, tg: -8 * j, Ls: 3 * Math.max(0, q), Rs: 3 * Math.max(0, -q) });
};
/** Escudo: marcha no lugar atrás do muro. O peso avança e recua, o escudo sobe e assenta, e a mão direita não sai da mira. Finta: o escudo que ameaça o rosto. */
export const escudo = (c, t, k) => {
  const f = t * 0.72, b = sen(f), o = Math.abs(Math.sin(f * TAU)), a = cos(f), j = finta(t, 4.9, 0.5, 1.7, 0.36);
  soma(c, k, { qz: 0.042 * b + 0.06 * j, qy: 0.014 * o - 0.012 - 0.02 * j, ti: 1.8 * b + 3 * j, Dp: 8 * Math.max(0, b) + 10 * j, Ep: 5 * Math.max(0, -b), Lel: 2.6 * a + 8 * j, Lg: 4 * b, Lr: 0.02 * b + 0.12 * j, Rel: 3.4 * a, Raz: 4 * b, Rr: 0.03 * a, tg: 2.6 * a - 8 * j, hi: -1.2 * b, Ls: 1.8 * a, Rs: 2 * a });
};
/** Lança: a ponta desenha círculos (lan e na: abre por fora, fecha por dentro) e a haste corre na mão da frente. Finta: meia estocada, sem sair do lugar. */
export const lanca = (c, t, k) => {
  const f = t * 0.86, b = sen(f * 0.5), o = sen(f), a = cos(f), j = finta(t, 4.6, 0.4, 0.9, 0.35);
  soma(c, k, { qz: 0.036 * b + 0.05 * j, qy: -0.01 * Math.abs(b) - 0.016 * j, ti: 1.2 * b + 2 * j, tg: 2 * b + 7 * j, Dp: 5 * Math.max(0, b) + 14 * j, Ls: 1.2 * o, Rs: 1.4 * a, hi: -0.8 * b });
  if (c[I.lR] > 0.5) soma(c, k, { la: (1 - j) * 6 * a, le: (1 - j) * 5.2 * o, lp: 0.055 * b + 0.26 * j, Lel: 1.6 * o, Laz: 1.4 * a });
};
/** Tahtib: de pé, o peso quase não muda de pé; quem se mexe é o bastão, que desenha um oito lento diante do corpo. Finta: a ponta sobe até a altura dos olhos do rival e volta a dormir. */
export const tahtib = (c, t, k) => {
  const f = t * 0.52, b = sen(f), o = sen(f * 2), a = cos(f), j = finta(t, 5.6, 0.7, 1.7, 0.42);
  soma(c, k, { qx: 0.014 * b, qz: 0.018 * a + 0.03 * j, qy: -0.006 * Math.abs(b), ti: 0.8 * b, tg: 2.4 * b + 4 * j, Dp: 3 * Math.max(0, a), Ls: 0.8 * o, Rs: 1 * a, hg: -1.6 * b, hi: -2 * j });
  if (c[I.lR] > 0.5) soma(c, k, { la: 9 * b, le: 4.5 * o + 30 * j, lp: 0.03 * a + 0.12 * j, Lel: 1.6 * o + 10 * j, Laz: 2.4 * b });
};
/** Krav Magá: peso à frente, passo miúdo no lugar, mãos abertas ajustando a distância. Quem anda aos trancos trava em cada ajuste (`seco`). Finta: a mão da frente que vai aos olhos. */
export const krav = (seco = 1.4) => (c, t, k) => {
  const f = t * 1.3, b = vaivem(f * 0.5, seco), o = Math.abs(Math.sin(f * Math.PI)), q = vaivem(f * 0.25 + 0.1, seco * 1.6), j = finta(t, 4.1, 0.34, 2.3, 0.36);
  soma(c, k, { qx: 0.028 * b, qy: 0.02 * o - 0.01, Ep: 13 * Math.max(0, b), Dp: 13 * Math.max(0, -b), ti: 1.2 * o + 2 * j, tg: 6 * q - 9 * j, qg: -1.5 * q, Lr: 0.05 * q + 0.2 * j, Lel: 3 * b + 4 * j, Laz: 3 * q, Rr: -0.05 * q, Rel: -3 * b, Raz: -3 * q, hg: -3 * q, Ld: -6 * b + 18 * j, Rd: 6 * b, qz: 0.035 * j });
};
/** Ginga. Um triângulo no chão: uma perna vai para trás e o braço do mesmo lado cobre o rosto; a perna volta à paralela, com as duas abertas e o corpo baixo; vai a outra. O tronco nunca para no meio. */
export const ginga = (c, t, k) => {
  if (k < 0.02) return; const u = (t / 1.72) % 1, m = u < 0.5 ? 0 : 1, x = (u * 2) % 1; // m: 0 a perna direita recua, 1 a esquerda; x: a meia volta
  const vai = liso(x / 0.36), volta = liso((x - 0.62) / 0.38), tras = vai * (1 - volta), ar = Math.max(0, Math.sin(Math.min(1, x / 0.36) * Math.PI)) + Math.max(0, Math.sin(Math.max(0, (x - 0.62) / 0.38) * Math.PI)), s = m ? 1 : -1; // s: lado da perna que recua (+ esquerda)
  const [A, B, P, Q] = m ? ['E', 'D', 'L', 'R'] : ['D', 'E', 'R', 'L']; // perna que recua e braço que cobre; a outra perna e o outro braço
  leva(c, k, {
    [A + 'x']: 0.19 - 0.1 * tras, [A + 'z']: -0.02 - 0.62 * tras, [A + 'a']: 14 + 22 * tras, [A + 'p']: 4 + 48 * tras, [A + 'y']: 0.075 * ar, [A + 'j']: 12 - 8 * tras,
    [B + 'x']: 0.19 - 0.05 * tras, [B + 'z']: -0.02 + 0.2 * tras, [B + 'a']: 12, [B + 'p']: 0, [B + 'y']: 0, [B + 'j']: 14,
    qx: -s * 0.075 * tras, qz: 0.02 * tras, qy: 0.77 - 0.045 * tras + 0.012 * ar, qi: 10 + 5 * tras, qg: s * 24 * tras, qt: s * 3 * tras, ti: 18 + 4 * tras, tg: -s * 8 * tras, tt: s * 5 * tras, hi: -4,
    [P + 'az']: 24 - 50 * tras, [P + 'el']: -16 + 26 * tras, [P + 'r']: 0.6 - 0.02 * tras, [P + 'c']: 46 + 22 * tras, [P + 'g']: 40 + 30 * tras, [P + 's']: 4 + 6 * tras,
    [Q + 'az']: 24 + 74 * tras, [Q + 'el']: -16 - 24 * tras, [Q + 'r']: 0.6 + 0.24 * tras, [Q + 'c']: 46, [Q + 'g']: 40, [Q + 's']: 4 - 2 * tras,
  });
};
/** Espada japonesa: quase imóvel. A ponta flutua num oito lento e o corpo assenta com o fôlego: o silêncio antes do corte. Finta: a pressão de um dedo na lâmina do outro. */
export const zanshin = (c, t, k) => {
  const o = sen(t * 0.42), w = sen(t * 0.21 + 0.2), r = sen(t * 0.42 + 0.25), j = finta(t, 5.6, 0.36, 2.2, 0.4);
  soma(c, k, { ti: -1.6 * o + 2 * j, hi: 1.1 * o, Ls: 1.6 * o, Rs: 1.6 * o, qy: 0.01 * o - 0.008 - 0.018 * j, qz: 0.026 * w + 0.055 * j, Ep: 5 * w + 10 * j, tg: 1.6 * w });
  if (c[I.lR] > 0.5) soma(c, k, { le: 3 * r + 1.4 * w - 9 * j, la: 3 * w, Rel: 1.6 * r + 3 * j, Rr: 0.016 * w + 0.07 * j });
};
/** Garra de tigre: espreita. Os ombros rolam um de cada vez, a cabeça fica parada na presa e as garras abrem e fecham. Finta: a patada que para no ar. */
export const tigre = (c, t, k) => {
  const f = t * 0.68, b = sen(f), a = cos(f), r = Math.max(0, sen(t * 1.1)), j = finta(t, 4.4, 0.46, 1.4, 0.34);
  soma(c, k, { Ls: 10 * Math.max(0, b) + 4 * j, Rs: 10 * Math.max(0, -b), Lel: 7 * b + 10 * j, Rel: -7 * b, Lr: 0.06 * a + 0.16 * j, Rr: -0.06 * a, Laz: 3 * a - 6 * j, Raz: 3 * a, qx: 0.044 * b, tt: -4 * b, qt: -1.6 * b, tg: 6 * a - 10 * j, hg: -5 * a + 6 * j, ht: 2.6 * b, qy: -0.022 * Math.abs(a) - 0.02 * j, qz: 0.022 * a + 0.06 * j, ti: -2 * r + 4 * j, hi: 1.4 * r, Ld: 11 * b + 20 * j, Rd: -11 * b });
};
/** Bagua: o tronco enrola e desenrola como uma serpente, e as palmas giram uma em volta da outra sem parar. */
export const bagua = (c, t, k) => {
  const f = t * 0.34, b = sen(f), a = cos(f), q = sen(f * 2);
  soma(c, k, { tg: 11 * b, qg: -5 * b, hg: -6 * b, tt: 2.6 * a, qx: 0.042 * b, qz: 0.024 * a, qy: -0.024 * Math.abs(b), Rel: 8 * a, Raz: 6 * b, Rr: 0.06 * a, Rg: 12 * b, Rd: 10 * a, Lel: -8 * a, Laz: -7 * b, Lr: 0.07 * b, Lg: -14 * b, Ld: -12 * a, Ls: 1.8 * q, Rs: -1.8 * q });
};
/** Kickboxing: o compasso do muay thai. O pé da frente pisca, leve, pronto para o empurrão, e os dois punhos marcam o tempo. Finta: o joelho da frente que sobe e não chuta. */
export const muaythai = (c, t, k) => {
  const u = (t * 1.18) % 1, l = Math.max(0, Math.sin(Math.min(1, u / 0.46) * Math.PI)) ** 1.3, h = Math.max(0, Math.sin(Math.max(0, (u - 0.46) / 0.54) * Math.PI)), b = sen(u), n = Math.floor(t * 1.18) % 5 === 3 ? 1 : 0, j = l * (1 + 1.5 * n); // a cada cinco tempos, o joelho sobe de verdade
  soma(c, k, { Ey: 0.095 * j, Ep: 24 * l + 16 * l * n, Ez: -0.07 * j, Ej: 6 * l, qx: -0.022 * j + 0.016 * h, qz: -0.018 * j + 0.024 * h, qy: 0.026 * l - 0.022 * h, Dp: 9 * h + 6 * l * n, Lel: 5 * l - 5 * h, Rel: 5 * h - 4 * l, Lr: 0.05 * h, Rr: 0.04 * l, tg: 4 * b, qg: -2.4 * b, ti: 1.8 * h - 3 * l * n, Ls: 2.6 * l, Rs: 2.6 * h });
};
/** Espada e escudo: o escudo quase não sai do lugar; quem vive é a espada, que gira pequena por trás do ombro. Finta: o escudo abre uma fresta e fecha. */
export const espada = (c, t, k) => {
  const f = t * 0.62, o = sen(f), a = cos(f), b = sen(f * 0.5), j = finta(t, 4.7, 0.6, 1.9, 0.4);
  soma(c, k, { qz: 0.032 * b + 0.04 * j, qx: 0.016 * o, qy: -0.012 * Math.abs(b), ti: 1.2 * b, tg: 2.6 * b - 6 * j, Lel: 1.8 * a, Laz: 12 * j, Lg: 3 * b + 14 * j, Ls: 1.6 * a, Rs: 2.4 * o, Dp: 5 * Math.max(0, b) + 8 * j });
  if (c[I.lw] > 0.5) soma(c, k, { la: 12 * a, le: 10 * o, Rel: 3 * o, Raz: 3 * a });
};
/** Machado: o ferro pesa. Ele balança devagar, puxa o corpo junto, e a haste serra entre as duas mãos. */
export const machado = (c, t, k) => {
  const f = t * 0.44, o = sen(f), a = cos(f), r = Math.max(0, sen(t * 0.88));
  soma(c, k, { qx: 0.055 * o, qt: -2.8 * o, tt: -2.4 * o, qy: -0.018 * Math.abs(o) + 0.008 * r, Ep: 6 * Math.max(0, -o), Dp: 7 * Math.max(0, o), ti: -2 * r, hi: 1.4 * r, tg: 4 * a, Ls: 2.4 * r, Rs: 3 * r });
  if (c[I.lw] > 0.5) soma(c, k, { le: 7 * o, la: 6 * a, Rel: 2.6 * a });
};
/** Boxe: quica curto e passa a cabeça de um lado para o outro por baixo de um fio, com os punhos colados no rosto. Finta: um jab curto que só mede. */
export const boxe = (c, t, k) => {
  const f = t * 0.72, b = sen(f), d = 1 - b * b, h = Math.abs(Math.sin(f * TAU * 1.5)), j = finta(t, 3.9, 0.28, 0.7, 0.36);
  soma(c, k, { qx: 0.088 * b, qy: -0.05 * d + 0.014 * h, tt: -9 * b, qt: -2.4 * b, ti: 5 * d, tg: 8 * b - 6 * j, qg: 3 * b, hg: -6 * b, Ep: 8 * h + 6 * Math.max(0, b), Dp: 8 * h + 8 * Math.max(0, -b), Lel: 3 * h - 12 * j, Rel: 3 * h, Lr: 0.03 * b + 0.26 * j, Rr: -0.03 * b, Lg: 30 * j, Ls: 2 * h, Rs: 2 * h });
};
/** Soberba: de pé, ele troca o peso de perna sem pressa e gira os ombros; de vez em quando abre os braços, oferece o queixo e espera alguém tentar. */
export const soberba = (c, t, k) => {
  const f = t * 0.21, o = vaivem(f, 1.3), a = cos(f), r = 0.5 + 0.5 * sen(t * 0.24), e = finta(t, 7.4, 1.9, 3.6, 0.24);
  soma(c, k, { qx: 0.05 * o, qt: -2.4 * o, tt: 2.6 * o, qg: 3 * a, tg: -2 * a, qy: 0.006 * r - 0.006 * Math.abs(o), Ep: 4 * Math.max(0, -o), Dp: 5 * Math.max(0, o), ti: -2.4 * r - 3 * e, hi: 1.2 * r - 5 * e, ht: 3 * sen(t * 0.13) + 4 * e, hg: 6 * sen(t * 0.09), Lel: 1.6 * r + 14 * e, Rel: 1.6 * r + 16 * e, Laz: 2 * a + 44 * e, Raz: -2 * a + 20 * e, Lr: 0.12 * e, Lg: -50 * e, Rg: -50 * e, Ls: 3 * r + 5 * e, Rs: 3 * r + 5 * e });
};
/** Fora da luta: a respiração funda de quem está fumando. Solta o ar mais devagar do que puxa. */
export const fumante = (c, t, k) => { const u = (t / 5.4) % 1, r = u < 0.34 ? liso(u / 0.34) : 1 - liso((u - 0.34) / 0.6), o = sen(t * 0.11); soma(c, k, { ti: -2.6 * r, hi: -1.5 * r + 1.4, Ls: 3.4 * r, Rs: 3.4 * r, qy: 0.005 * r, qx: 0.02 * o, qt: -1 * o, tt: 1.2 * o, hg: 5 * sen(t * 0.07) }); };
/** Savate de salão: quase imóvel. O peso passa devagar para a perna de trás e volta, os ombros não sobem, e só a mão livre desenha um círculo curto. De vez em quando a ponta do sapato da frente se ergue, como quem marca o compasso, e volta ao lugar. */
export const salao = (c, t, k) => { const o = sen(t * 0.17), a = sen(t * 0.17 - 0.16), r = 0.5 + 0.5 * sen(t * 0.24), e = finta(t, 6.1, 0.9, 2.2, 0.34), m = t * 0.4; soma(c, k, { qx: 0.014 * o, qz: -0.016 * r, qg: 2.4 * a, tg: -1.6 * a, qt: -0.7 * o, tt: 0.8 * o, qy: 0.004 * r, ti: -1.4 * r, hi: 1 * r - 2.4 * e, ht: 2.6 * sen(t * 0.11) + 3 * e, hg: 3 * sen(t * 0.083), Raz: 4 * cos(m) + 4 * e, Rel: 3.4 * sen(m) + 7 * e, Rd: 8 * sen(m - 0.2) - 14 * e, Rg: 5 * cos(m - 0.1), Ls: 1.2 * r, Rs: 1.2 * r + 2 * e, Dp: -9 * e }); };
/** Fora da luta: a mesma calma, mais funda. */
export const silencio = (c, t, k) => { const r = 0.5 + 0.5 * sen(t * 0.2), o = sen(t * 0.09); soma(c, k, { ti: -1.8 * r, hi: 0.9 * r, qy: 0.004 * r, Ls: 2 * r, Rs: 2 * r, qx: 0.016 * o, qt: -0.8 * o, tt: 1 * o, hg: 5 * sen(t * 0.061), ht: 2 * o, Rel: 1.2 * r, Rd: 4 * sen(t * 0.23) }); };
/** Marionete: os ombros descem um de cada vez, a cabeça rola de lado e os braços moles chegam depois. Finta: o corpo escorre, como se fosse cair, e de repente um fio o puxa de volta. */
export const marionete = (c, t, k) => {
  const f = t * 0.46, b = sen(f), a = sen(f - 0.16), m = sen(f - 0.3), j = finta(t, 5.2, 0.72, 2.4, 0.62), e = finta(t, 5.2, 0.24, 1.72, 0.3);
  soma(c, k, { qx: 0.05 * b, qt: -2.4 * b, tt: 5 * a, tg: 5 * a, qg: -2 * b, qy: -0.02 * Math.abs(b) - 0.055 * j + 0.012 * e, ti: 9 * j - 5 * e, hi: 9 * j - 7 * e, ht: 5 * m - 9 * j, hg: -6 * a, Ls: 6 * b + 7 * e, Rs: -6 * b + 7 * e, Laz: 7 * m, Lel: 5 * a - 16 * j + 12 * e, Lr: 0.05 * m, Ld: 14 * m, Raz: -4 * m, Rel: -4 * a + 5 * e, Rd: -10 * m, Ej: 5 * j, Dj: 5 * j, Ep: 5 * Math.max(0, -b), Dp: 6 * Math.max(0, b) });
};
/** Fora da luta, pendurado: gira de leve de um lado para o outro, como um boneco no prego. */
export const pendurado = (c, t, k) => { const f = t * 0.16, o = sen(f), a = sen(f - 0.18), r = 0.5 + 0.5 * sen(t * 0.27); soma(c, k, { qx: 0.022 * o, qt: -1.2 * o, tt: 2.6 * a, tg: 3 * a, ht: 4 * sen(f - 0.3), hg: 4 * sen(t * 0.09), ti: -1.6 * r, hi: 0.8 * r, Ls: 2.4 * r + 1.6 * o, Rs: 2.4 * r - 1.6 * o, Laz: 4 * a, Raz: -4 * a, Ld: 6 * a, Rd: -6 * a, qy: 0.005 * r }); };
/** Luta olímpica: agachado, o corpo mói para um lado e para o outro sobre as duas pernas enquanto as mãos caçam a pegada no ar. Finta: cai de nível como quem vai nas pernas, e volta. */
export const luta = (c, t, k) => {
  const f = t * 0.58, b = vaivem(f, 1.4), a = cos(f), m = sen(t * 0.94), n = sen(t * 0.94 + 0.31), j = finta(t, 4.8, 0.62, 1.6, 0.34);
  soma(c, k, { qx: 0.075 * b, qz: 0.03 * a + 0.05 * j, qt: -3 * b, tt: -2 * b, tg: 5 * a, qy: 0.016 * Math.abs(a) - 0.075 * j, ti: 2 * m + 5 * j, hi: -2 * m - 4 * j, Ep: 9 * Math.max(0, -b), Dp: 9 * Math.max(0, b), Lel: 6 * m - 9 * j, Rel: 6 * n - 9 * j, Laz: 5 * n, Raz: 5 * m, Lr: 0.06 * n + 0.1 * j, Rr: 0.06 * m + 0.1 * j, Ls: 3 * m, Rs: 3 * n, Ld: 6 * n, Rd: 6 * m });
};
/** Choy Li Fut: base larga plantada, o peso rola devagar de um pé para o outro e as duas mãos giram uma em volta da outra, como uma roda pesada que não para. Finta: a mão da frente abre a porta e o quadril ameaça descer. */
export const roda = (c, t, k) => {
  const f = t * 0.34, b = vaivem(f, 1.6), a = cos(f), r = 0.5 + 0.5 * sen(t * 0.27), j = finta(t, 6.3, 0.9, 2.7, 0.36);
  soma(c, k, { qx: 0.03 * b, qz: 0.02 * a + 0.03 * j, qy: 0.01 * Math.abs(a) - 0.008 - 0.03 * j, qg: 3 * b, tg: -2 * b - 6 * j, ti: -1.8 * r + 2 * j, hi: 0.9 * r, hg: -1 * b, Lel: 6 * sen(f * 2) + 5 * j, Laz: 5 * cos(f * 2) + 13 * j, Lr: 0.03 * sen(f * 2 + 0.2) + 0.06 * j, Rel: 4 * sen(f * 2 - 0.22), Raz: 4 * cos(f * 2 - 0.22), Rr: 0.025 * sen(f * 2), Ls: 2.4 * r + 2 * j, Rs: 2.4 * r, Ld: 5 * cos(f * 2 + 0.1) });
};
