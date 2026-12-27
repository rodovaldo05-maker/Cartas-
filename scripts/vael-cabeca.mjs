// O cabelo e os brincos de Vael; o rosto, os ossos e as orelhas estão em vael-rosto.mjs. Chamado por corpo-vael.mjs.
// O cabelo está medido no estudo de cabeça com cabelo: cada ponto é [d, y, X], com d na vista de frente e X na de lado, em pixels daquele estudo (`cq`, em corpo-vael.mjs).
import * as T from 'three';
import { V } from './kit-blocos.mjs';
import { GRAU, lerp, sm, sorteio } from './kit-folha.mjs';
import { daCabeca, rostoVael } from './vael-rosto.mjs';

/** Volume do cabelo em volta da cabeça, em pixels do estudo: [y, meia largura, frente, meio, costas]. Na altura da orelha a frente recua em diagonal, para ela ficar à mostra. */
const TOUCA = [[332, 26, 2190, 2235, 2290], [342, 66, 2146, 2225, 2335], [362, 100, 2122, 2225, 2378], [390, 124, 2110, 2230, 2406], [420, 138, 2110, 2240, 2424], [446, 144, 2120, 2250, 2434], [480, 148, 2182, 2275, 2442], [515, 150, 2216, 2315, 2446], [545, 151, 2262, 2370, 2448], [580, 152, 2286, 2394, 2450], [620, 154, 2290, 2396, 2454], [670, 160, 2294, 2392, 2462], [722, 170, 2304, 2392, 2474]];
/** Dos ombros à cintura, em pixels da folha do corpo: [y, meia largura, frente, meio, costas]. */
export const JUBA = [...TOUCA.map(([y, a, f, m, t]) => { const X = (x) => 1650 + (x - 2072) * 0.3882; return [142 + (y - 560) * 0.3882, a * 0.3882, X(f), X(m), X(t)]; }), [232, 88, 1766, 1794, 1834], [262, 104, 1804, 1820, 1852], [310, 118, 1810, 1828, 1868], [360, 124, 1810, 1830, 1874], [410, 120, 1810, 1830, 1874], [455, 106, 1810, 1828, 1866], [492, 84, 1812, 1826, 1856], [522, 54, 1815, 1823, 1842], [536, 28, 1818, 1822, 1834]];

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
  const R = sorteio(77), J1 = (a, b = 0) => (R() - 0.5) * 2 * a + b;
  const CPESO = (p) => { const [x, y] = px(p), o = {}, S = (n, q) => { if (q > 0) o[n] = (o[n] || 0) + q; }, [a] = linha(JUBA, y), m = 1 - sm(Math.abs(x), a * 0.18, a * 0.72); let i = -1; while (i < 3 && y > CAB_Y[i + 1]) i++; const q = i < 3 ? sm(y, i < 0 ? 178 : CAB_Y[i], CAB_Y[i + 1]) : 0; for (const [n, z] of [['M', m], [x > 0 ? 'L' : 'R', 1 - m]]) { const de = (j) => (j < 0 ? 'Head' : 'Cabelo' + n + (j + 1)); S(de(i), z * (1 - q)); if (q > 0) S(de(i + 1), z * q); } return pesos(o); };
  /** Ponto do volume: `g` graus em volta (0 na frente, 180 na nuca), `s` de afastamento. */
  const noVolume = (g, y, s = 1) => { const [a, f, m, t] = linha(JUBA, y), r = g * GRAU, c = Math.cos(r), n = Math.sin(r), e = y > 122 && y < 190 && c > 0 ? 1.1 : 0.85; return [a * s * Math.sign(n) * Math.abs(n) ** e, y, c > 0 ? m - c * (m - f) * s : m - c * (t - m) * s]; };
  // facetas compridas, como na folha: as fileiras se alternam e as quinas correm de cima para baixo
  const anelJ = (y, i, n = 22) => Array.from({ length: n }, (_, q) => dq(noVolume((q + (i % 2 ? 0.5 : 0)) / n * 360, y, y > 190 ? 1 + (q % 2 ? 0.045 : -0.045) : 1)));
  const topo = TOUCA.map(([y]) => 142 + (y - 560) * KC);
  nova('juba', () => { tinta(SOLTO, 0.5); loft('cabelo', 'juba', topo.map((y) => [anelJ(y, 0), CPESO]), so); });
  for (const t of tris) if (t.parte === 'juba') t.parte = t[0].p.x + t[1].p.x + t[2].p.x > 3 * CX ? 'jubaS' : 'jubaX';
  nova('cabeleira', () => { tinta(SOLTO, 0.48); loft('cabelo', 'juba', [topo.at(-1), 232, 262, 296, 336, 376, 416, 455, 492, 522, 536].map((y) => [anelJ(y, 0), CPESO]), so); });

  /** Mecha: lâmina por uma curva, com duas quinas que correm da raiz à ponta: um lado na luz, o miolo claro e o outro lado na sombra, como na folha. `l`: pontos da raiz à ponta; `L`: meia largura; `n`: o lado de fora; `racha`: [onde nasce (0 a 1), lado, quanto abre, grossura] das pontas menores que se soltam dela. */
  const mecha = (l, L, w, { g = 0.4, n = null, o = so, tom = 0.5, base = 0.6, gordo = 0.32, fio = 1.9, N = Math.round(l.length * 1.35) + 2, racha = [] } = {}) => {
    const c = new T.CatmullRomCurve3(l.map((q) => dq(q)), false, 'centripetal'), P = Array.from({ length: N + 1 }, (_, i) => c.getPoint(i / N)), C = dq([0, 150, 1745]), Q = {}, f = [], cor = tom + J1(0.015), larga = (u) => (u < gordo ? lerp(base, 1, Math.sin(u / gordo * Math.PI / 2)) : Math.max(0, 1 - ((u - gordo) / (1 - gordo)) ** fio)), lados_ = [];
    P.forEach((p, i) => { const t = P[Math.min(N, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize(), F = (n ? V(n[0], -n[1], -n[2]) : p.clone().sub(C)).clone(); F.addScaledVector(t, -F.dot(t)).normalize(); const S = t.clone().cross(F), u = i / N, q = L / ESC * larga(u) + (i === N ? 0.0006 : 0); lados_.push([S, F]);
      for (const [k, x, z] of [['a', 1, 0], ['b', 0.52, 1.25], ['e', -0.3, 1.45], ['c', -1, 0.05], ['d', 0, -0.8]]) Q[k + i] = p.clone().addScaledVector(S, q * x).addScaledVector(F, q * g * z); });
    tinta(SOLTO, cor); for (let i = 0; i < N; i++) for (const [a, b, t] of [['a', 'b', '-.09'], ['b', 'e', '+.02'], ['e', 'c', '-.2'], ['c', 'd', '-.24'], ['d', 'a', '-.24']]) f.push(`${a}${i} ${a}${i + 1} ${b}${i + 1} ${b}${i} ${t}`);
    f.push('a0 b0 e0 c0 d0', `a${N} b${N} e${N} c${N} d${N}`); malha('cabelo', 'mecha', Q, f, w, { ...o, funda: 0 });
    for (const [u0, s, abre, grosso] of racha) { const q = Array.from({ length: 5 }, (_, i) => { const u = lerp(u0, Math.min(0.97, u0 + 0.52), i / 4), k = Math.min(N, Math.round(u * N)), [S, F] = lados_[k]; return px(c.getPoint(u).add(V(CX, 0, 0)).addScaledVector(S, s * (L * larga(u) * 0.35 + abre * (i / 4) ** 1.6) / ESC).addScaledVector(F, (i ? 0.16 : 0.02) * L * g / ESC)); }); mecha(q, L * grosso, w, { g, n, o, tom: tom - 0.03, base: 0.5, gordo: 0.3 }); }
  };
  const alta = (l, L, op) => mecha(CQ(l), L * KC, CABE, op), dois = (l, L, op, z = 1) => { alta(l, L, op); alta(l.map(([d, y, X], i) => [-d * (1 - 0.04 * z * (i % 2)), y + (i > 1 ? 6 * z : 0), X + 5 * z * (i > 1)]), L * (1 - 0.05 * z), op); };
  nova(null, () => {
    const G = { g: 0.42, gordo: 0.42, base: 0.5 };
    // topete: leque que nasce no meio da testa, sobe e é penteado para trás; cada ponta fura o contorno, como na folha
    alta([[2, 447, 2116], [10, 390, 2100], [20, 342, 2140], [20, 322, 2222], [6, 300, 2326]], 32, G);
    dois([[10, 447, 2116], [44, 392, 2102], [64, 344, 2152], [68, 336, 2244], [66, 366, 2340], [72, 348, 2428]], 34, G);
    dois([[18, 447, 2117], [70, 408, 2108], [104, 376, 2172], [116, 384, 2270], [116, 430, 2378], [126, 442, 2482]], 35, G, -1);
    dois([[24, 446, 2118], [82, 426, 2116], [126, 412, 2184], [139, 438, 2280], [146, 492, 2386], [156, 518, 2500]], 34, G);
    alta([[-8, 420, 2112], [-30, 358, 2130], [-44, 324, 2186], [-66, 306, 2240]], 26, G);
    // as que abrem para os lados e fazem as pontas do contorno de frente
    dois([[14, 446, 2116], [54, 390, 2112], [88, 350, 2160], [110, 344, 2206], [144, 330, 2246]], 26, G, -1);
    dois([[22, 446, 2117], [88, 414, 2118], [134, 392, 2180], [162, 400, 2236], [204, 394, 2280]], 29, G);
    dois([[28, 445, 2118], [98, 434, 2128], [146, 434, 2198], [178, 458, 2254], [224, 468, 2296]], 27, G, -1);
    // dos lados: descem da risca e passam por trás da orelha
    dois([[40, 442, 2118], [94, 424, 2132], [130, 424, 2210], [142, 452, 2300], [152, 512, 2396], [180, 552, 2482]], 25, G, -1);
    dois([[52, 440, 2122], [98, 446, 2146], [116, 474, 2198], [120, 512, 2234], [116, 556, 2246]], 24, G);
    dois([[60, 442, 2130], [98, 464, 2158], [111, 502, 2186], [114, 542, 2204], [110, 582, 2214]], 16, { g: 0.5 }, -1);
    // as finas, que saltam para a frente da testa e caem ao lado do olho
    dois([[8, 446, 2114], [34, 434, 2090], [62, 452, 2078], [82, 492, 2080], [90, 536, 2096]], 10.5, { g: 0.5 }, -1);
    // por cima da orelha, penteadas para trás
    dois([[44, 441, 2120], [96, 424, 2144], [130, 458, 2190], [149, 508, 2242], [160, 560, 2296]], 19, { g: 0.42, racha: [[0.35, -1, 16, 0.6]] });
  });
  // da têmpora ao colarinho: a mecha grande que emoldura o rosto, na frente da orelha, com a ponta solta. Tem dois ossos de cada lado
  nova(null, () => { const w = (p) => { const [x, y] = px(p), s = lado(x), Y = 560 + (y - 142) / KC, a = sm(Y, 452, 530), b = sm(Y, 590, 668); return pesos({ Head: 1 - a, [s + 'Franja1']: a * (1 - b), [s + 'Franja2']: a * b }); };
    for (const s of [1, -1]) { const F = (l, L, op) => mecha(CQ(l.map(([d, y, X], i) => [d * s, y + (s < 0 && i > 1 ? 9 : 0), X])), L * KC, w, { n: [s * 1.1, 0, -0.75], g: 0.46, gordo: 0.36, base: 0.55, ...op });
      F([[26, 445, 2114], [62, 428, 2104], [92, 460, 2114], [109, 524, 2142], [126, 592, 2184], [138, 658, 2220], [131, 726, 2224], [112, 806, 2204]], 21, { racha: [[0.36, s, 20, 0.55], [0.6, -s, 13, 0.42]] });
      F([[34, 443, 2116], [74, 434, 2116], [105, 470, 2142], [120, 530, 2184], [127, 590, 2222], [134, 648, 2252]], 15, { tom: 0.46 }); }
  });
  /** Mecha rente ao volume, que só se solta na ponta: nasce em `y0`, acaba em `y1` (folha do corpo), afasta `out` e corre de lado `vira` graus em S. */
  const doVolume = (g, y0, y1, out, L, vira = 0, { gancho, ...op } = {}) => { const n = 6, s = Math.sin(g * GRAU), c = Math.cos(g * GRAU); mecha(Array.from({ length: n }, (_, i) => { const t = i / (n - 1), y = lerp(y0, y1, gancho ? 1 - (1 - t) ** 1.22 : t), a = g + vira * (Math.sin(t * 5.2) * 0.35 + t * t * 0.8), q = noVolume(a, Math.min(y, 534), [0.9, 1.03, 1.06, 1.05, 1.04, 1.02][i]), k = (gancho ? Math.max(0, (t - 0.2) / 0.8) ** 1.8 : t ** 2.1) * out; return [q[0] + s * k, y - (i === n - 1 ? out * 0.12 : 0), q[2] - c * k]; }), L, CPESO, { g: 0.42, N: 8, ...op }); };
  nova(null, () => {
    // as camadas: poucas e largas no meio das costas, com pontas soltas só nas beiras
    for (const [y0, y1, L, gs] of [[84, 210, 19, [160, 202]], [128, 262, 20, [180]], [178, 322, 22, [156, 204]], [240, 392, 23, [180]], [300, 452, 23, [154, 206]], [364, 516, 21, [179]], [418, 556, 18, [150, 208]], [456, 584, 14, [128, 176, 234]], [474, 594, 10.5, [160, 204]]])
      for (const g of gs) doVolume(g + J1(5), y0 + J1(9), y1 + J1(12), 5 + J1(3), L * (1 + J1(0.12)), J1(10, g > 180 ? 5 : -5));
    // as beiras: ganchos curtos que furam o contorno de frente e de lado
    for (const [y0, y1, L, out] of [[84, 156, 14, 34], [128, 206, 16, 40], [178, 262, 17, 40], [232, 326, 18, 36], [292, 392, 18, 34], [354, 456, 17, 32], [414, 514, 15, 27], [468, 550, 12, 18]])
      for (const [g, f] of [[y0 < 170 ? 126 : 104, 0], [y0 < 170 ? 150 : 136, 30], [y0 < 170 ? 210 : 224, 30], [y0 < 170 ? 234 : 256, 0]]) { doVolume(g + J1(5), y0 + J1(9) + f, y1 + J1(8) + f * 1.2, out + J1(4), L * (1 + J1(0.1)), J1(8), { gancho: true }); }
    // da nuca ao peito: nascem dentro do volume, atrás da orelha, passam por cima da gola e assentam na lapela em dois feixes, cada um com três ossos
    const cai = (nome) => (p) => { const [x, y] = px(p), s = lado(x), a = sm(y, 170, 206), b = sm(y, 228, 262), c = sm(y, 274, 312); return pesos({ Head: 1 - a, [s + nome + '1']: a * (1 - b), [s + nome + '2']: a * b * (1 - c), [s + nome + '3']: a * b * c }); };
    for (const s of [1, -1]) { const D = (nome, l, L, op = {}) => mecha(l.map(([d, y, p], i) => [d * s + (s < 0 && i % 2 ? 1.5 : 0), y + (s < 0 && i > 2 ? 7 : 0), p]), L, cai(nome), { g: 0.42, n: [0.4 * s, 0, -1], base: 0.75, gordo: 0.45, fio: 2.2, ...op });
      D('Cacho', [[50, 138, 1764], [68, 174, 1774], [90, 204, 1762], [100, 230, 1728], [106, 256, 1686], [118, 280, 1662], [112, 306, 1652]], 12, { tom: 0.46, racha: [[0.42, s, 15, 0.6]] });
      D('Cacho', [[48, 140, 1758], [58, 176, 1762], [70, 206, 1748], [84, 234, 1710], [83, 262, 1664], [91, 290, 1641], [100, 320, 1634]], 13, { racha: [[0.5, -s, 11, 0.5]] });
      D('Mecha', [[44, 142, 1752], [50, 176, 1754], [58, 204, 1742], [66, 230, 1709], [60, 258, 1661], [64, 290, 1632], [80, 322, 1624], [74, 360, 1621]], 15, { g: 0.36, racha: [[0.36, -s, 14, 0.5], [0.56, s, 13, 0.55]] });
      D('Mecha', [[42, 144, 1748], [45, 178, 1748], [46, 206, 1733], [45, 232, 1700], [43, 258, 1667], [50, 284, 1648], [47, 306, 1642]], 8, { tom: 0.47 }); }
  });
}
