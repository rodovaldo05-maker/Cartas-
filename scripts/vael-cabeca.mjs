// O cabelo e os brincos de Vael; o rosto, os ossos e as orelhas estão em vael-rosto.mjs. Chamado por corpo-vael.mjs.
// O cabelo está medido no estudo de cabeça com cabelo: cada ponto é [d, y, X], com d na vista de frente e X na de lado, em pixels daquele estudo (`cq`, em corpo-vael.mjs).
import * as T from 'three';
import { V } from './kit-blocos.mjs';
import { GRAU, lerp, sm } from './kit-folha.mjs';
import { daCabeca, rostoVael } from './vael-rosto.mjs';

/** Volume do cabelo, em pixels do estudo: [y, meia largura, frente, meio, costas]. Na altura da orelha a frente recua em diagonal, para ela ficar à mostra; embaixo ele estreita, e o fim são as pontas soltas. */
const VOLUME = [[332, 26, 2190, 2235, 2290], [342, 66, 2146, 2225, 2335], [362, 100, 2122, 2225, 2378], [390, 124, 2110, 2230, 2406], [420, 138, 2110, 2240, 2424], [446, 144, 2120, 2250, 2438], [480, 148, 2182, 2275, 2448], [515, 150, 2216, 2315, 2450], [545, 151, 2262, 2350, 2448], [580, 152, 2286, 2370, 2444], [620, 154, 2290, 2376, 2446], [670, 160, 2294, 2384, 2456], [722, 170, 2304, 2396, 2470], [760, 180, 2350, 2420, 2484], [800, 188, 2412, 2454, 2500], [850, 192, 2440, 2478, 2512], [900, 174, 2424, 2468, 2508], [940, 144, 2406, 2454, 2500], [975, 96, 2402, 2444, 2488], [1005, 44, 2410, 2440, 2472]];
/** O busto da folha é estreito e o casaco dele não: da gola para baixo as costas do cabelo recuam para fora do pano. [y na folha do corpo, coluna da folha → p da frente, coluna → p das costas]. */
const RECUO = [[205, 2304, 1740.1, 2474, 1806.1], [232, 2400, 1768, 2497, 1832], [262, 2442, 1804, 2513, 1842], [300, 2402, 1810, 2496, 1848], [330, 2412, 1811, 2464, 1846], [360, 2430, 1812, 2470, 1844]];
/** As da frente assentam no peito, que na folha fica mais para dentro: [y na folha do corpo, quanto o p diminui]. */
const AVANCO = [[173, 0], [204, 10], [220, 14], [231, 24], [255, 42], [280, 58], [307, 68]];
const KE = 0.3882, naCorpo = (y) => 142 + (y - 560) * KE, naFolhaY = (y) => 560 + (y - 142) / KE, tabela = (l, y) => { let i = 0; while (i < l.length - 2 && y > l[i + 1][0]) i++; const t = Math.min(1, Math.max(0, (y - l[i][0]) / (l[i + 1][0] - l[i][0]))); return l[i].slice(1).map((x, k) => lerp(x, l[i + 1][k + 1], t)); };
/** O p de um ponto das costas, da folha para o corpo. */
const recua = (y, p) => { if (y <= 205) return p; const [Xf, pf, Xt, pt] = tabela(RECUO, y), X = 2072 + (p - 1650) / KE; return X > Xt ? pt + (X - Xt) * KE : X < Xf ? pf - (Xf - X) * KE * 0.5 : lerp(pf, pt, (X - Xf) / (Xt - Xf)); };
/** O mesmo volume já no corpo: é dele que saem os ossos da juba. */
export const JUBA = VOLUME.map(([Y, a, ...X]) => { const y = naCorpo(Y); return [y, a * KE, ...X.map((x) => recua(y, 1650 + (x - 2072) * KE))]; });

export function cabecaVael({ k, cq, KC, ESC, CX, J, CAB_Y, linha, elo, prata, SOLTO, CLARO, PELE }) {
  const { tris, loft, px, dq, tinta, nova, pesos, lado, so, par, pw, casco, malha } = k, CABE = pw('Head'), CQ = (l) => l.map(cq);

  rostoVael({ k, CX, PELE });
  // brincos: argola, elo e o cone de aço; atrás, a argola menor com a correntinha
  nova(null, () => {
    prata(0.27, true); const w = pw('*Brinco'), c = daCabeca, o = par;
    elo('brincos', c([92, 402, 1503]), [0, 1, 0], [0.5, 0, -1], 3.6, 1, CABE, o); elo('brincos', c([92, 419, 1504]), [0, 1, 0], [1, 0, 0.5], 3.1, 0.95, w, o); elo('brincos', c([100, 398, 1516]), [0, 1, 0], [0.5, 0, -1], 3, 0.8, CABE, o); elo('brincos', c([101, 412, 1517]), [0, 1, 0], [1, 0, 0.5], 2.3, 0.75, w, o); elo('brincos', c([101, 421, 1517]), [0, 1, 0], [0.5, 0, -1], 2, 0.7, w, o);
    loft('brincos', 'cone', [[427, 2], [431, 3.4], [438, 8], [441, 7], [483, 0.4]].map(([y, r]) => [Array.from({ length: 6 }, (_, i) => { const g = (i + 0.5) / 6 * 2 * Math.PI; return dq(c([92 + Math.cos(g) * r, y, 1504 + Math.sin(g) * r])); }), w]), o);
  });

  // ==================== CABELO ====================
  // Tudo é posto primeiro onde a folha mostra, e é dali que sai a pintura (`pinta`); só depois o que cai nas costas recua para fora do casaco e o que cai na frente assenta no peito.
  const CPESO = (p) => { const [x, y] = px(p), o = {}, S = (n, q) => { if (q > 0) o[n] = (o[n] || 0) + q; }, [a] = linha(JUBA, y), m = 1 - sm(Math.abs(x), a * 0.18, a * 0.72); let i = -1; while (i < 3 && y > CAB_Y[i + 1]) i++; const q = i < 3 ? sm(y, i < 0 ? 178 : CAB_Y[i], CAB_Y[i + 1]) : 0; for (const [n, z] of [['M', m], [x > 0 ? 'L' : 'R', 1 - m]]) { const de = (j) => (j < 0 ? 'Head' : 'Cabelo' + n + (j + 1)); S(de(i), z * (1 - q)); if (q > 0) S(de(i + 1), z * q); } return pesos(o); };
  const naCena = ([d, y, p]) => V(d / ESC + CX, dq([0, y, 0]).y, dq([0, y, p]).z), costas = ([d, y, p]) => [d, y, recua(y, p)], frente = ([d, y, p]) => [d, y, p - tabela(AVANCO, y)[0]];
  /** Faz as faces de `f`, guarda de onde sai a cor delas e leva-as ao lugar. */
  const veste = (f, leva, so_ = null) => { const n = tris.length; f(); for (const t of tris.slice(n)) t.forEach((v, i) => { const q = v.p.clone(), x = { ...v, pinta: { F: q, E: q, T: q, so: so_ }, p: naCena(leva(px(v.p))) }; if (v.s) x.s = x.p; t[i] = x; }); };

  // o volume: os planos largos vêm da pintura
  const noVolume = (g, y, s = 1) => { const [a, f, m, t] = tabela(VOLUME, y), r = g * GRAU, c = Math.cos(r), n = Math.sin(r); return [a * s * Math.sign(n) * Math.abs(n) ** 0.85, y, c > 0 ? m - c * (m - f) * s : m - c * (t - m) * s]; };
  const anel = (y, n = 24) => Array.from({ length: n }, (_, q) => dq(cq(noVolume((q + 0.5) / n * 360, y))));
  nova('juba', () => { tinta(SOLTO, 0.5); veste(() => loft('cabelo', 'juba', VOLUME.map(([y]) => [anel(y), CPESO]), so), costas); });
  for (const t of tris) if (t.parte === 'juba') t.parte = t[0].p.x + t[1].p.x + t[2].p.x > 3 * CX ? 'jubaS' : 'jubaX';

  // onde cada traço da folha cai no volume: de lado falta o d; de frente e de costas falta o X
  const seno = (c) => Math.sqrt(Math.max(0, 1 - c * c)), deLado = (X, y, s = 1) => { const [a, f, m, t] = tabela(VOLUME, y); return [s * a * seno(X < m ? (m - X) / (m - f) : (X - m) / (t - m)) ** 0.85, y, X]; };
  const fundo = (d, y) => { const [a, f, m, t] = tabela(VOLUME, y), c = seno(Math.min(1, Math.abs(d) / a) ** (1 / 0.85)); return [m - c * (m - f), m + c * (t - m)]; }, deFrente = (x, y) => [x - 291.5, y, fundo(x - 291.5, y)[0]], deCostas = (x, y) => [1787 - x, y, fundo(1787 - x, y)[1]];
  /** `vira`: da raiz para a ponta a lâmina vira a face larga para esse lado, para a ponta que fura o contorno aparecer inteira. Mecha em lâmina com quina: `l` são pontos [d, y, X, meia largura] da raiz à ponta, em pixels do estudo. `alto`: quanto o meio dela sobe do volume; `raiz`: quanto ela nasce para dentro dele. `g`: grossura. */
  const mecha = (l, w, { g = 0.34, alto = 3, raiz = 9, N = Math.max(5, Math.round(l.length * 1.7)), leva = costas, so: vista = null, n = null, vira = null } = {}) => {
    const C = (q) => { const [, , m] = tabela(VOLUME, q[1]); return dq(cq([0, Math.max(q[1], 560), Math.min(m, 2400)])); }, c = new T.CatmullRomCurve3(l.map((q) => dq(cq(q))), false, 'centripetal'), Q = {}, f = [], M = l.length - 1;
    const larga = (u) => { const x = u * M, i = Math.min(M - 1, Math.floor(x)), t = x - i, k = (j) => l[Math.min(M, Math.max(0, j))][3], a = k(i - 1), b = k(i), d = k(i + 1), e = k(i + 2); return Math.max(0, i === M - 1 ? lerp(b, d, t ** 1.35) : b + 0.5 * t * (d - a + t * (2 * a - 5 * b + 4 * d - e + t * (3 * (b - d) + e - a)))); };
    for (let i = 0; i <= N; i++) { const u = i / N, p = c.getPoint(u), t = c.getTangent(u), F = n ? V(n[0], -n[1], -n[2]) : p.clone().sub(C([0, naFolhaY(px(p.clone().add(V(CX, 0, 0)))[1])])); if (vira) F.normalize().lerp(V(vira[0], -vira[1], -vira[2]).normalize(), sm(u, 0.05, 0.6)); F.addScaledVector(t, -F.dot(t)).normalize(); const S = t.clone().cross(F), q = larga(u) * KC / ESC + (i === N ? 0.0005 : 0); p.addScaledVector(F, KC / ESC * (alto * Math.sin(Math.min(1, u * 3) * Math.PI / 2) - raiz * (1 - sm(u, 0, 0.3))));
      for (const [k, x, z] of [['a', 1, 0], ['b', 0.42, 1.1], ['e', -0.36, 1.2], ['c', -1, 0], ['d', 0, -0.9]]) Q[k + i] = p.clone().addScaledVector(S, q * x).addScaledVector(F, q * g * z); }
    for (let i = 0; i < N; i++) for (const [a, b] of [['a', 'b'], ['b', 'e'], ['e', 'c'], ['c', 'd'], ['d', 'a']]) f.push(`${a}${i} ${a}${i + 1} ${b}${i + 1} ${b}${i}`);
    f.push('a0 b0 e0 c0 d0', `a${N} b${N} e${N} c${N} d${N}`);
    const meio = l[M >> 1][0]; nova(meio >= 0 ? 'jubaS' : 'jubaX', () => { tinta(SOLTO, 0.5); veste(() => malha('cabelo', 'mecha', Q, f, w, { ...so, funda: 0 }), leva, vista); });
  };
  const lado0 = (l) => Math.sign(l.at(-1)[0]) * 0.25, outro = (l) => l.map(([d, ...r]) => [-d, ...r]), dois = (l, w, op = {}) => { mecha(l, w, op); mecha(outro(l), w, op.vira ? { ...op, vira: [-op.vira[0], op.vira[1], op.vira[2]] } : op); };
  const no = (acha, l) => l.map(([x, y, w]) => [...acha(x, y), w]);

  // topete: sai da risca, no meio da testa, e é penteado para trás; cada ponta está na altura e na largura em que fura o contorno da folha
  for (const l of [
    [[6, 447, 2115, 4], [14, 412, 2108, 12], [32, 368, 2142, 21], [30, 334, 2230, 17], [8, 302, 2323, 0]],
    [[2, 446, 2115, 4], [-10, 402, 2106, 12], [-24, 354, 2132, 18], [-42, 330, 2182, 12], [-67, 318, 2232, 0]],
    [[-4, 446, 2115, 4], [-40, 392, 2107, 14], [-72, 358, 2142, 20], [-98, 350, 2182, 13], [-123, 336, 2216, 0]],
    [[-6, 446, 2115, 4], [-52, 402, 2110, 14], [-104, 390, 2166, 21], [-150, 408, 2218, 13], [-181, 393, 2258, 0]],
    [[-9, 446, 2116, 4], [-66, 416, 2120, 14], [-124, 418, 2186, 20], [-168, 440, 2232, 12], [-206, 474, 2264, 0]],
    [[-12, 446, 2117, 4], [-78, 430, 2130, 13], [-130, 446, 2200, 18], [-162, 468, 2246, 11], [-184, 499, 2276, 0]],
    [[10, 446, 2115, 4], [34, 396, 2106, 12], [58, 356, 2126, 16], [72, 340, 2146, 9], [78, 328, 2154, 0]],
    [[12, 446, 2115, 4], [48, 392, 2110, 14], [88, 362, 2160, 20], [116, 368, 2204, 13], [141, 398, 2230, 0]],
    [[14, 445, 2116, 4], [58, 400, 2114, 14], [108, 398, 2174, 21], [152, 430, 2222, 13], [188, 432, 2256, 0]],
    [[16, 445, 2117, 4], [74, 414, 2126, 14], [130, 424, 2190, 19], [166, 452, 2236, 12], [196, 482, 2264, 0]]]) mecha(l, CABE, { alto: 6, g: 0.42, vira: [lado0(l), -0.7, -1] });
  // as de cima e dos lados, vistas de perfil: da risca para trás, uma camada sobre a outra
  for (const l of [[[2200, 350, 18], [2286, 352, 22], [2356, 372, 15], [2420, 353, 0]], [[2136, 412, 8], [2170, 384, 18], [2226, 384, 22], [2292, 400, 14], [2352, 380, 0]], [[2146, 416, 7], [2198, 414, 17], [2252, 430, 19], [2300, 454, 11], [2346, 456, 0]], [[2160, 428, 8], [2208, 450, 19], [2258, 480, 17], [2304, 504, 10], [2348, 512, 0]]]) dois(no((X, y) => (y < 376 ? [44, y, X] : deLado(X, y)), l), CABE, { alto: 5 });
  // as que caem ao lado do rosto, na frente da orelha
  dois([[14, 445, 2118, 5], [50, 422, 2138, 14], [96, 452, 2186, 25], [134, 506, 2234, 23], [163, 560, 2280, 0]], CABE, { alto: 6 });
  dois([[12, 445, 2117, 4], [42, 418, 2132, 11], [74, 448, 2164, 20], [96, 506, 2202, 18], [104, 578, 2226, 0]], CABE, { alto: 6 });
  dois([[10, 445, 2116, 4], [38, 416, 2126, 8], [66, 440, 2146, 10], [84, 484, 2164, 8], [90, 536, 2170, 0]], CABE, { alto: 5 });
  { const FR = (p) => { const [x, y] = px(p), s = lado(x), Y = naFolhaY(y), a = sm(Y, 500, 575), b = sm(Y, 612, 690); return pesos({ Head: 1 - a, [s + 'Franja1']: a * (1 - b), [s + 'Franja2']: a * b }); };
    mecha([[96, 474, 2196, 8], [108, 526, 2232, 13], [114, 576, 2252, 11], [105, 645, 2256, 0]], FR, { alto: 5 });
    mecha([[-94, 470, 2192, 10], [-116, 524, 2228, 24], [-134, 576, 2258, 19], [-146, 627, 2282, 0]], FR, { alto: 5 });
    mecha([[-60, 432, 2140, 10], [-82, 476, 2168, 20], [-91, 540, 2184, 17], [-88, 613, 2189, 0]], FR, { alto: 5 });
    mecha([[-88, 450, 2172, 9], [-114, 524, 2212, 16], [-124, 600, 2230, 14], [-124, 666, 2234, 12], [-114, 736, 2230, 9], [-96, 798, 2214, 0]], FR, { alto: 4, leva: frente }); }

  // as pontas que furam o contorno dos lados, de frente e de costas
  for (const [l, op] of [
    [[[143, 446, 2300, 10], [150, 492, 2322, 14], [158, 535, 2336, 11], [172, 568, 2346, 0]]], [[[140, 548, 2390, 11], [150, 580, 2396, 13], [180, 604, 2404, 8], [217, 608, 2410, 0]]],
    [[[142, 612, 2392, 13], [160, 656, 2398, 15], [190, 688, 2404, 10], [226, 688, 2408, 0]]], [[[146, 684, 2400, 14], [174, 722, 2408, 15], [207, 754, 2412, 10], [216, 792, 2414, 0]]],
    [[[170, 790, 2446, 20], [178, 868, 2470, 19], [168, 940, 2468, 11], [192, 973, 2466, 0]]]]) dois(l, CPESO, { alto: 2, g: 0.5, vira: [0.35, -0.2, 1], ...op });
  // as que furam o contorno de perfil: em pares, um pouco de cada lado do meio das costas (a de cima, no meio)
  for (const [d, l] of [[0, [[2330, 402, 14], [2388, 424, 17], [2436, 440, 11], [2478, 440, 0]]], [44, [[2376, 474, 14], [2420, 508, 17], [2458, 526, 10], [2499, 521, 0]]], [12, [[2388, 520, 13], [2430, 552, 16], [2462, 578, 10], [2475, 617, 0]]], [72, [[2396, 606, 14], [2438, 648, 16], [2474, 680, 10], [2510, 675, 0]]],
    [34, [[2430, 688, 14], [2472, 716, 16], [2502, 746, 10], [2513, 785, 0]]], [84, [[2450, 776, 15], [2490, 806, 17], [2520, 848, 11], [2523, 900, 0]]], [118, [[2478, 850, 15], [2492, 908, 14], [2506, 950, 9], [2531, 970, 0]]]]) (d ? dois : mecha)(l.map(([X, y, w], i) => [d && d + i * 3, y, X, w]), CPESO, { alto: 0, g: 0.5, vira: [1, -0.25, 0.3], so: 'T' });

  // costas: planos compridos que descem do alto da cabeça e terminam em ponta, em três camadas, e as pontas do fim
  for (const l of [
    [[1722, 372, 8], [1706, 420, 15], [1688, 482, 14], [1688, 543, 0]], [[1734, 376, 9], [1716, 440, 18], [1730, 508, 15], [1758, 561, 0]], [[1788, 366, 22], [1788, 440, 38], [1790, 520, 28], [1798, 586, 0]], [[1806, 372, 9], [1828, 430, 17], [1836, 500, 15], [1819, 568, 0]], [[1834, 370, 9], [1872, 430, 17], [1886, 500, 15], [1876, 573, 0]],
    [[1664, 640, 12], [1662, 720, 18], [1676, 806, 15], [1703, 886, 0]], [[1722, 590, 14], [1728, 690, 20], [1728, 790, 20], [1775, 910, 0]], [[1786, 640, 16], [1764, 740, 21], [1782, 850, 24], [1790, 990, 0]], [[1838, 640, 16], [1826, 740, 28], [1832, 830, 26], [1806, 940, 0]], [[1894, 620, 14], [1908, 710, 19], [1900, 800, 17], [1866, 885, 0]]]) mecha(no(deCostas, l), CPESO, { alto: 3, g: 0.26 });
  for (const l of [[[1790, 880, 46], [1790, 970, 42], [1792, 1050, 28], [1765, 1122, 0]], [[1712, 860, 30], [1724, 960, 28], [1736, 1036, 15], [1718, 1086, 0]], [[1866, 860, 30], [1856, 960, 28], [1842, 1036, 15], [1856, 1086, 0]], [[1656, 830, 26], [1668, 930, 23], [1684, 996, 12], [1654, 1041, 0]], [[1920, 830, 26], [1912, 930, 23], [1896, 996, 12], [1920, 1041, 0]]]) mecha(no(deCostas, l), CPESO, { alto: 0, g: 0.3, raiz: 12 });

  // de trás da orelha ao peito: um feixe de cada lado, que desce rente ao rosto e se abre em três pontas. Cada uma tem três ossos
  const cai = (nome, [a0, a1, b0, b1, c0, c1]) => (p) => { const [x, y] = px(p), s = lado(x), a = sm(y, a0, a1), b = sm(y, b0, b1), c = sm(y, c0, c1); return pesos({ Head: 1 - a, [s + nome + '1']: a * (1 - b), [s + nome + '2']: a * b * (1 - c), [s + nome + '3']: a * b * c }); }, GRANDE = cai('Mecha', [168, 200, 222, 252, 262, 292]), CURTA = cai('Cacho', [168, 200, 214, 240, 244, 264]);
  for (const [s, l, w] of [
    [1, [[132, 612, 2336, 14], [138, 680, 2336, 25], [140, 748, 2310, 28], [140, 804, 2272, 25], [139, 858, 2222, 20], [124, 920, 2196, 14], [129, 986, 2180, 0]], GRANDE], [1, [[128, 640, 2334, 12], [116, 720, 2318, 15], [108, 780, 2288, 14], [90, 838, 2228, 10], [95, 883, 2188, 0]], CURTA], [1, [[148, 640, 2342, 12], [160, 720, 2336, 18], [168, 784, 2306, 16], [174, 838, 2262, 10], [161, 891, 2238, 0]], CURTA],
    [-1, [[-132, 612, 2336, 14], [-136, 690, 2336, 26], [-126, 760, 2306, 28], [-122, 826, 2256, 22], [-112, 878, 2212, 17], [-120, 930, 2194, 12], [-116, 992, 2180, 0]], GRANDE], [-1, [[-126, 640, 2334, 12], [-114, 730, 2316, 15], [-108, 790, 2284, 15], [-88, 854, 2222, 11], [-90, 911, 2190, 0]], CURTA], [-1, [[-148, 640, 2342, 12], [-160, 726, 2336, 18], [-170, 790, 2304, 15], [-159, 850, 2256, 10], [-159, 897, 2238, 0]], CURTA]]) mecha(l, w, { leva: frente, alto: 0, n: [0.45 * s, 0, -1], g: 0.36, raiz: 4 });
}
