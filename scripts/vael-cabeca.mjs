// A cabeça de Vael: rosto (metade pele, metade caveira), orelhas longas, brincos e cabelo. Chamado por corpo-vael.mjs.
// O rosto é triangulado sobre marcas lidas no estudo de cabeça em duas vistas: cada marca é [d, y, X], com d na vista de frente e X na de lado, em pixels do estudo. Como o mesmo ponto cai no mesmo traço nas duas, a pintura de frente encontra a de lado sem emenda.
import * as T from 'three';
import { V } from './kit-blocos.mjs';
import { GRAU, lerp, sm, sorteio } from './kit-folha.mjs';

export const EIXO_X = 2262;
/** Ângulo de um ponto em volta do eixo da cabeça, em graus: 0 no meio do rosto, 90 na orelha. */
export const volta = (d, X) => Math.atan2(d, EIXO_X - X) / GRAU;
/** Perfil do meio do rosto: [y, X]. */
const PERFIL_MEIO = [[434, 2134], [446, 2118], [466, 2107], [485, 2102], [504, 2098], [522, 2095], [537, 2092], [547, 2098], [555, 2103], [568, 2096], [584, 2086], [600, 2077], [611, 2072], [619, 2075], [625, 2084], [629, 2096], [638, 2099], [648, 2096], [654, 2100], [659, 2105], [664, 2103], [671, 2102], [677, 2109], [685, 2114], [700, 2113], [713, 2113], [721, 2123], [727, 2132]];
/** Beira do maxilar, do queixo à orelha. */
const MAXILAR = [[22, 727, 2138], [34, 721, 2150], [46, 711, 2168], [59, 700, 2193], [73, 687, 2216], [85, 676, 2240], [93, 664, 2249], [97, 650, 2252], [101, 636, 2255]];
const COMUM = [[20, 434, 2140], [50, 433, 2152], [78, 434, 2172], [95, 438, 2215], [100, 438, 2262], [22, 446, 2121], [48, 444, 2136], [72, 446, 2152], [90, 450, 2180], [99, 450, 2220], [102, 450, 2262], [104, 485, 2262], [105, 520, 2262], [103, 609, 2262], [101, 450, 2306], [105, 520, 2306], [106, 572, 2306], [103, 609, 2306], [97, 640, 2296],
  [7, 549, 2101], [9, 572, 2104], [6, 584, 2088], [7, 600, 2080], [9, 611, 2076], [14, 618, 2092], [10, 624, 2090], [18, 626, 2110], [12, 629, 2100], [7, 638, 2100], [8, 647, 2099], [14, 663, 2109], [16, 714, 2118], [14, 700, 2118]];
const PELE_ = [[30, 466, 2119], [62, 466, 2144], [34, 486, 2127], [60, 486, 2144], [82, 484, 2164], [95, 484, 2190], [102, 484, 2225], [28, 506, 2115], [58, 504, 2138], [90, 504, 2176],
  [14, 538, 2106], [40, 527, 2125], [73, 514, 2147], [93, 524, 2178], [18, 547, 2113], [44, 536, 2133], [76, 523, 2156], [92, 531, 2182], [102, 522, 2218],
  [26, 553, 2129], [34, 544, 2131], [55, 541, 2147], [80, 543, 2169], [29, 561, 2135], [38, 553, 2140], [52, 548, 2147], [66, 547, 2157], [79, 551, 2170], [47, 565, 2145], [63, 561, 2157], [24, 569, 2123], [42, 580, 2140], [66, 574, 2160], [90, 565, 2184], [103, 560, 2220], [106, 572, 2262],
  [16, 580, 2116], [20, 596, 2119], [22, 604, 2112], [27, 612, 2122], [24, 620, 2118], [36, 598, 2133], [62, 592, 2153], [80, 590, 2175], [97, 590, 2203], [103, 585, 2234], [42, 616, 2137], [62, 612, 2154], [82, 611, 2180], [97, 611, 2204], [101, 611, 2232], [32, 634, 2123], [50, 638, 2146], [74, 635, 2174], [92, 636, 2204], [98, 637, 2232],
  [12, 649, 2103], [26, 653, 2116], [42, 661, 2141], [20, 657, 2114], [30, 665, 2126], [20, 672, 2114], [32, 675, 2128], [57, 652, 2158], [60, 670, 2167], [78, 658, 2190], [90, 656, 2218], [18, 683, 2121], [40, 687, 2143], [30, 706, 2133], [54, 688, 2166], [72, 672, 2196]];
const OSSO_ = [[52, 460, 2140], [72, 464, 2156], [41, 484, 2123], [57, 478, 2135], [60, 495, 2137], [80, 484, 2160], [95, 486, 2190], [102, 486, 2225], [48, 498, 2126], [24, 486, 2112], [37, 513, 2117], [69, 520, 2139], [92, 512, 2172], [101, 516, 2215], [18, 520, 2103],
  [25, 534, 2105], [50, 527, 2123], [69, 529, 2137], [84, 519, 2156], [97, 531, 2178], [101, 544, 2190], [22, 549, 2106], [32, 552, 2118], [48, 545, 2126], [62, 541, 2140], [80, 540, 2156], [92, 546, 2172], [92, 568, 2174], [84, 580, 2162], [70, 585, 2149], [48, 580, 2134], [36, 572, 2126], [29, 560, 2118], [48, 560, 2146], [66, 554, 2152], [68, 570, 2152],
  [101, 560, 2188], [108, 580, 2206], [107, 574, 2228], [106, 572, 2262], [106, 590, 2222], [105, 588, 2262], [90, 611, 2181], [99, 601, 2204], [80, 598, 2168], [18, 577, 2097], [22, 591, 2106], [34, 592, 2114], [20, 603, 2110], [24, 612, 2119], [22, 620, 2116], [53, 597, 2137], [38, 610, 2123], [58, 612, 2146], [75, 607, 2162], [72, 626, 2178], [92, 632, 2206], [98, 628, 2235], [99, 612, 2226],
  [35, 630, 2113], [36, 641, 2112], [47, 640, 2126], [56, 640, 2138], [64, 642, 2151], [69, 642, 2177], [37, 660, 2112], [47, 660, 2127], [56, 660, 2140], [63, 660, 2156], [69, 661, 2178], [92, 650, 2207], [14, 650, 2104], [24, 656, 2111], [20, 672, 2114], [38, 675, 2124], [50, 677, 2138], [60, 673, 2160], [80, 668, 2200], [18, 684, 2121], [36, 689, 2130], [54, 689, 2160], [32, 702, 2128], [30, 713, 2130]];

/** Triangulação de Delaunay (Bowyer e Watson) de pontos [x, y]. */
function delaunay(P) {
  const n = P.length, Q = [...P, [-1e4, -1e4], [1e4, -1e4], [0, 2e4]]; let L = [[n, n + 1, n + 2]];
  const circ = ([a, b, c]) => { const [ax, ay] = Q[a], [bx, by] = Q[b], [cx, cy] = Q[c], d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by)), A = ax * ax + ay * ay, B = bx * bx + by * by, C = cx * cx + cy * cy, x = (A * (by - cy) + B * (cy - ay) + C * (ay - by)) / d, y = (A * (cx - bx) + B * (ax - cx) + C * (bx - ax)) / d; return [x, y, (ax - x) ** 2 + (ay - y) ** 2]; };
  L = L.map((t) => ({ t, c: circ(t) }));
  P.forEach(([x, y], i) => { const fora = L.filter((q) => (x - q.c[0]) ** 2 + (y - q.c[1]) ** 2 < q.c[2]), ar = new Map(); for (const { t } of fora) for (let k = 0; k < 3; k++) { const a = t[k], b = t[(k + 1) % 3], c = Math.min(a, b) + '_' + Math.max(a, b); ar.set(c, ar.has(c) ? null : [a, b]); } L = L.filter((q) => !fora.includes(q)); for (const e of ar.values()) if (e) L.push({ t: [e[0], e[1], i], c: circ([e[0], e[1], i]) }); });
  return L.map((q) => q.t).filter((t) => t.every((i) => i < n));
}

/** Volume do cabelo em volta da cabeça, em pixels do estudo: [y, meia largura, frente, meio, costas]. Na altura da orelha a frente recua em diagonal, para ela ficar à mostra. */
const TOUCA = [[332, 26, 2190, 2235, 2290], [342, 66, 2146, 2225, 2335], [362, 100, 2122, 2225, 2378], [390, 124, 2110, 2230, 2406], [420, 138, 2110, 2240, 2424], [446, 144, 2120, 2250, 2434], [480, 148, 2182, 2275, 2442], [515, 150, 2216, 2315, 2446], [545, 151, 2262, 2370, 2448], [580, 152, 2286, 2394, 2450], [620, 154, 2290, 2396, 2454], [670, 160, 2294, 2392, 2462], [722, 170, 2304, 2392, 2474]];
/** Dos ombros à cintura, em pixels da folha do corpo: [y, meia largura, frente, meio, costas]. */
export const JUBA = [...TOUCA.map(([y, a, f, m, t]) => { const X = (x) => 1650 + (x - 2072) * 0.3882; return [142 + (y - 560) * 0.3882, a * 0.3882, X(f), X(m), X(t)]; }), [232, 88, 1766, 1794, 1834], [262, 104, 1804, 1820, 1852], [310, 118, 1810, 1828, 1868], [360, 124, 1810, 1830, 1874], [410, 120, 1810, 1830, 1874], [455, 106, 1810, 1828, 1866], [492, 84, 1812, 1826, 1856], [522, 54, 1815, 1823, 1842], [536, 28, 1818, 1822, 1834]];

export function cabecaVael({ k, cq, KC, ESC, CX, J, CAB_Y, linha, elipse, elo, prata, SOLTO, CLARO, PELE }) {
  const { tris, loft, px, dq, tinta, nova, pesos, lado, so, par, pw, casco, malha } = k, CABE = pw('Head'), CQ = (l) => l.map(cq);

  // ==================== ROSTO ====================
  nova('face', () => {
    tinta(PELE, 0.5); const M = [...PERFIL_MEIO.map(([y, X]) => [0, y, X]), ...[[-1, PELE_], [1, OSSO_]].flatMap(([s, l]) => [...COMUM, ...MAXILAR, ...l].map(([d, y, X]) => [d * s, y, X]))], P = Object.fromEntries(M.map((q, i) => ['v' + i, dq(cq(q))])), f = [];
    const beira = [[0, 727], ...MAXILAR.map(([d, y, X]) => [volta(d, X), y]), [volta(97, 2296), 640], [volta(103, 2306), 609]], barra = (g) => { let i = 0; const a = Math.abs(g); while (i < beira.length - 2 && a > beira[i + 1][0]) i++; const [x0, y0] = beira[i], [x1, y1] = beira[i + 1]; return lerp(y0, y1, T.MathUtils.clamp((a - x0) / (x1 - x0), 0, 1)); };
    const U = M.map(([d, y, X]) => [volta(d, X) * 1.95, y]);
    for (const t of delaunay(U)) { const g = t.reduce((s, i) => s + U[i][0] / 1.95 / 3, 0), y = t.reduce((s, i) => s + U[i][1] / 3, 0); if (y < barra(g) + 0.4 && y > 434) f.push(t.map((i) => 'v' + i).join(' ')); }
    malha('cabeca', 'face', P, f, CABE, { ...so, funda: 0 });
    // por baixo do queixo, até o pescoço
    const B = [...MAXILAR.slice(0, 7).map(([d, y, X]) => [-d, y, X]).reverse(), [0, 727, 2132], ...MAXILAR.slice(0, 7)], Q = {}, g = []; B.forEach(([d, y, X], i) => { Q['a' + i] = dq(cq([d, y, X])); Q['b' + i] = dq(cq([d * 0.72, Math.min(y - 3, 712), Math.max(X + 30, 2205)])); }); for (let i = 0; i + 1 < B.length; i++) g.push(`a${i} a${i + 1} b${i + 1} b${i}`); tinta(PELE, 0.2); malha('cabeca', 'papo', Q, g, CABE, { ...so, funda: 0 });
  });
  for (const t of tris) if (t.parte === 'face') t.parte = t.tag === 'papo' ? null : t[0].p.x + t[1].p.x + t[2].p.x > 3 * CX ? 'faceS' : 'faceX';
  nova(null, () => { prata(0.5); const s = [[14, 538, 2106], [44, 525, 2126], [73, 513, 2146], [92, 524, 2178]], i = [[18, 546, 2112], [45, 534, 2132], [76, 521, 2154], [90, 527, 2178]], P = {}, f = [], F = (q, z) => dq(cq([-q[0] + z * 0.4, q[1], q[2] - z])); s.forEach((q, n) => { const g = n === 3 ? 1 : 4.5; P['a' + n] = F(q, g * 0.6); P['b' + n] = F(i[n], g); P['c' + n] = F(q, -5); P['d' + n] = F(i[n], -5); }); for (let n = 0; n < 3; n++) f.push(`a${n} a${n + 1} b${n + 1} b${n}`, `c${n} c${n + 1} a${n + 1} a${n}`, `b${n} b${n + 1} d${n + 1} d${n} -.1`, `d${n} d${n + 1} c${n + 1} c${n}`); f.push('a0 b0 d0 c0', 'a3 b3 d3 c3'); malha('cabeca', 'sobrancelha', P, f, CABE, { ...so, funda: 0 }); });

  // ==================== PESCOÇO E ORELHAS ====================
  nova('pescoco', () => { tinta(PELE, 0.5); loft('cabeca', 'pescoco', [[172, 30, 1708, 1766, 'Head'], [198, 32, 1702, 1770, 'Neck:.6 Head:.4'], [222, 34, 1698, 1774, 'Neck'], [244, 40, 1692, 1780, 'Neck:.4 Spine2:.6'], [262, 40, 1688, 1784, 'Spine2']].map(([y, a, f, t, w]) => elipse(y, a, f, t, pw(w), 12)), so); });
  for (const t of tris) if (t.parte === 'pescoco') t.parte = t[0].p.x + t[1].p.x + t[2].p.x > 3 * CX ? 'pescocoS' : 'pescocoX';
  for (const s of [1, -1]) nova(s > 0 ? 'orelhaS' : 'orelhaX', () => {
    tinta(PELE, 0.5); // beira de fora, beira de dentro (a concha é funda) e as costas
    const F = { A: [100, 556, 2262], M: [138, 545, 2306], N: [176, 527, 2350], P: [219, 503, 2404], B: [196, 553, 2376], C: [170, 588, 2346], D: [146, 614, 2318], E: [126, 632, 2297], G: [103, 630, 2274] }, I = { a: [112, 570, 2280, 5], m: [140, 560, 2314, 9], n: [172, 545, 2350, 8], c: [160, 576, 2340, 10], d: [138, 598, 2314, 9], g: [114, 604, 2286, 5] }, P = {}, f = [], ponto = (n, z) => { const [d, y, X, r = 0] = F[n] || I[n]; return dq(cq([(d - (r + z) * 0.72) * s, y, X + (r + z) * 0.72])); };
    for (const n of Object.keys(F)) { P[n] = ponto(n, 0); P[n + '2'] = ponto(n, n === 'P' ? 1.5 : 13); } for (const n of Object.keys(I)) P[n] = ponto(n, 0);
    f.push('A M m a', 'M N n m', 'N P n', 'P B n', 'B C c n', 'C D d c', 'D E g d', 'E G g', 'G A a g', 'a m d g', 'm n c', 'm c d'); const V_ = 'AMNPBCDEG'; f.push(...['A2 M2 D2 E2 G2', 'M2 N2 C2 D2', 'N2 P2 B2 C2']); [...V_].forEach((n, i) => { const m = V_[(i + 1) % V_.length]; f.push(`${n} ${m} ${m}2 ${n}2`); }); malha('cabeca', 'orelha', P, f, CABE, { ...so, funda: 0 });
  });
  // brincos: argola, elo e o cone de aço; atrás, a argola menor com a correntinha
  nova(null, () => {
    prata(0.27, true); const w = pw('*Brinco'), c = (d, y, X) => cq([d, y, X]), o = par;
    elo('brincos', c(126, 624, 2284), [0, 1, 0], [0.5, 0, -1], 4, 1, CABE, o); elo('brincos', c(132, 645, 2284), [0, 1, 0], [1, 0, 0.5], 3.2, 0.95, w, o); elo('brincos', c(143, 612, 2308), [0, 1, 0], [0.5, 0, -1], 3, 0.8, CABE, o); elo('brincos', c(147, 629, 2310), [0, 1, 0], [1, 0, 0.5], 2.3, 0.75, w, o); elo('brincos', c(147, 641, 2310), [0, 1, 0], [0.5, 0, -1], 2, 0.7, w, o);
    loft('brincos', 'cone', [[653, 3], [661, 7], [679, 16], [686, 14], [748, 0.6]].map(([y, r]) => [Array.from({ length: 6 }, (_, i) => { const g = (i + 0.5) / 6 * 2 * Math.PI; return dq(cq([133 + Math.cos(g) * r, y, 2284 + Math.sin(g) * r])); }), w]), o);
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

  /** Mecha: lâmina de três facetas por uma curva, larga perto da raiz e afinando até a ponta virada. `l`: pontos da raiz à ponta; `L`: meia largura; `n`: o lado de fora. */
  const mecha = (l, L, w, { g = 0.4, n = null, o = so, tom = 0.5, base = 0.6, gordo = 0.32, N = l.length + 2 } = {}) => {
    const c = new T.CatmullRomCurve3(l.map((q) => dq(q)), false, 'centripetal'), P = Array.from({ length: N + 1 }, (_, i) => c.getPoint(i / N)), C = dq([0, 150, 1745]), Q = {}, f = [], cor = tom + J1(0.02), z = J1(0.12) + 0.05;
    P.forEach((p, i) => { const t = P[Math.min(N, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize(), F = (n ? V(n[0], -n[1], -n[2]) : p.clone().sub(C)).clone(); F.addScaledVector(t, -F.dot(t)).normalize(); const S = t.clone().cross(F), u = i / N, q = L / ESC * (u < gordo ? lerp(base, 1, Math.sin(u / gordo * Math.PI / 2)) : Math.max(0, 1 - ((u - gordo) / (1 - gordo)) ** 1.9)) + (i === N ? 0.0006 : 0), v = z + (i % 2 ? 0.1 : -0.1);
      Q['a' + i] = p.clone().addScaledVector(S, q); Q['b' + i] = p.clone().addScaledVector(F, q * g * 1.4).addScaledVector(S, q * v); Q['c' + i] = p.clone().addScaledVector(S, -q); Q['d' + i] = p.clone().addScaledVector(F, -q * g * 0.8); });
    tinta(SOLTO, cor); for (let i = 0; i < N; i++) for (const [a, b, t] of [['a', 'b', i % 3 ? '+.01' : '-.02'], ['b', 'c', i % 3 === 1 ? '-.09' : '-.06'], ['c', 'd', '-.12'], ['d', 'a', '-.12']]) f.push(i % 2 ? `${a}${i} ${a}${i + 1} ${b}${i + 1} ${b}${i} ${t}` : `${b}${i} ${a}${i} ${a}${i + 1} ${b}${i + 1} ${t}`);
    f.push('a0 b0 c0 d0', `a${N} b${N} c${N} d${N}`); malha('cabelo', 'mecha', Q, f, w, { ...o, funda: 0 });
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
    // as que emolduram o rosto: saltam para a frente da testa e caem rente à face
    dois([[16, 446, 2116], [48, 436, 2094], [78, 472, 2084], [95, 526, 2096], [101, 584, 2120], [94, 632, 2140]], 13.5, { g: 0.5 });
    dois([[8, 446, 2114], [32, 438, 2094], [60, 456, 2080], [80, 496, 2080], [89, 536, 2094]], 10, { g: 0.5 }, -1);
  });
  /** Mecha rente ao volume, que só se solta na ponta: nasce em `y0`, acaba em `y1` (folha do corpo), afasta `out` e corre de lado `vira` graus em S. */
  const doVolume = (g, y0, y1, out, L, vira = 0, { gancho, ...op } = {}) => { const n = 6, s = Math.sin(g * GRAU), c = Math.cos(g * GRAU); mecha(Array.from({ length: n }, (_, i) => { const t = i / (n - 1), y = lerp(y0, y1, gancho ? 1 - (1 - t) ** 1.22 : t), a = g + vira * (Math.sin(t * 5.2) * 0.35 + t * t * 0.8), q = noVolume(a, Math.min(y, 534), [0.9, 1.03, 1.06, 1.05, 1.04, 1.02][i]), k = (gancho ? Math.max(0, (t - 0.2) / 0.8) ** 1.8 : t ** 2.1) * out; return [q[0] + s * k, y - (i === n - 1 ? out * 0.12 : 0), q[2] - c * k]; }), L, CPESO, { g: 0.42, ...op }); };
  nova(null, () => {
    // as camadas: poucas e largas no meio das costas, com pontas soltas só nas beiras
    for (const [y0, y1, L, gs] of [[84, 210, 19, [160, 202]], [128, 262, 20, [180]], [178, 322, 22, [156, 204]], [240, 392, 23, [180]], [300, 452, 23, [154, 206]], [364, 516, 21, [179]], [418, 556, 18, [150, 208]], [456, 584, 14, [128, 176, 234]], [474, 594, 10.5, [160, 204]]])
      for (const g of gs) doVolume(g + J1(5), y0 + J1(9), y1 + J1(12), 5 + J1(3), L * (1 + J1(0.12)), J1(10, g > 180 ? 5 : -5));
    // as beiras: ganchos curtos que furam o contorno de frente e de lado
    for (const [y0, y1, L, out] of [[84, 156, 14, 34], [128, 206, 16, 40], [178, 262, 17, 40], [232, 326, 18, 36], [292, 392, 18, 34], [354, 456, 17, 32], [414, 514, 15, 27], [468, 550, 12, 18]])
      for (const [g, f] of [[y0 < 170 ? 126 : 104, 0], [y0 < 170 ? 150 : 136, 30], [y0 < 170 ? 210 : 224, 30], [y0 < 170 ? 234 : 256, 0]]) { doVolume(g + J1(5), y0 + J1(9) + f, y1 + J1(8) + f * 1.2, out + J1(4), L * (1 + J1(0.1)), J1(8), { gancho: true }); }
    // da orelha ao peito: passam por cima da gola e da lapela, onduladas, e acabam em ponta fina
    const F = (p) => { const [x, y] = px(p), s = lado(x), a = sm(y, 168, 206), b = sm(y, 240, 286); return pesos({ Head: 1 - a, [s + 'Mecha1']: a * (1 - b), [s + 'Mecha2']: a * b }); }, D = (l, L, z = 1) => { const op = { g: 0.5, n: [0.35, 0, -1], base: 0.8, gordo: 0.4 }; mecha(l, L, F, op); mecha(l.map(([d, y, p], i) => [-d + (i % 2 ? 2 * z : 0), y + (i > 1 ? 6 * z : 0), p]), L, F, { ...op, n: [-0.35, 0, -1] }); };
    D([[50, 164, 1766], [55, 196, 1748], [54, 226, 1716], [55, 256, 1662], [68, 290, 1633], [78, 318, 1626], [72, 350, 1622]], 11);
    D([[54, 168, 1768], [66, 202, 1750], [72, 232, 1706], [88, 262, 1662], [100, 288, 1646], [97, 316, 1642]], 10.5, -1);
    D([[58, 176, 1772], [80, 204, 1756], [98, 224, 1728], [112, 238, 1698], [120, 258, 1676], [115, 284, 1664]], 11);
    D([[46, 170, 1758], [46, 202, 1734], [40, 230, 1702], [38, 256, 1668], [47, 280, 1650], [44, 302, 1644]], 6.5, -1);
  });
}
