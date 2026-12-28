// A cabeça do Colosso: crânio liso, sobrancelha pesada, nariz curto, boca caída e queixo largo. Esculpida pela frente e pelo perfil do estudo de cinco direções (colosso-cabeca.webp), que também dá a pintura. Chamado por corpo-colosso.mjs.
// Um ponto é [d, y, X] em pixels do estudo: d a partir do meio do rosto (positivo = lado esquerdo dele), y na vista de frente e X na de perfil (maior = mais à frente). Frente e perfil não foram desenhados na mesma altura: `NO_PERFIL` leva uma na outra.
import { V } from './kit-blocos.mjs';
import { lerp, sm } from './kit-folha.mjs';
import { tabela } from './corpo-kaelen.mjs';

const KC = 0.2533, LARGO = 2000 / 2172, tab = (l, x) => tabela(l, x)[0];
const NO_PERFIL = [[97, 97], [200, 200], [268, 262], [300, 290], [333, 322], [398, 385], [447, 432], [500, 490], [557, 552], [660, 655]];
/** Do estudo para a folha do corpo. */
const daCabeca = ([d, y, X]) => [d * KC, 154 + (y - 97) * KC, 1240 + (2143 - X) * KC];
/** Onde um ponto da cabeça cai no estudo, em cada vista. */
export const vistaCabeca = (v) => ([d, y, p]) => [(v === 'E' ? 2143 - (p - 1240) / KC : v === 'T' ? 645 - d / KC : 223 + d / KC) * LARGO, (97 + (y - 154) / KC) * LARGO];

/** O rosto: cada coluna desce da testa até a beira do queixo, com a mesma quantidade de pontos. Do meio do rosto até a linha da orelha. */
const ROSTO = [
  [[0, 250, 2111], [0, 268, 2117], [0, 288, 2130], [0, 306, 2136], [0, 326, 2130], [0, 336, 2118], [0, 348, 2126], [0, 362, 2133], [0, 380, 2141], [0, 397, 2122], [0, 416, 2126], [0, 438, 2134], [0, 446, 2125], [0, 458, 2139], [0, 484, 2128], [0, 512, 2142], [0, 545, 2134], [0, 557, 2112]],
  [[11, 250, 2110], [11, 268, 2115], [12, 288, 2127], [13, 306, 2132], [13, 327, 2124], [13, 338, 2112], [15, 350, 2113], [17, 364, 2120], [18, 382, 2126], [14, 398, 2114], [13, 416, 2120], [15, 437, 2130], [15, 446, 2121], [15, 459, 2135], [16, 483, 2124], [18, 512, 2139], [18, 546, 2131], [18, 558, 2108]],
  [[28, 248, 2103], [26, 266, 2113], [25, 287, 2132], [25, 307, 2140], [27, 330, 2131], [25, 342, 2098], [26, 354, 2092], [34, 366, 2100], [38, 384, 2098], [30, 396, 2092], [30, 417, 2103], [33, 437, 2115], [33, 445, 2106], [33, 458, 2121], [34, 485, 2110], [37, 512, 2126], [38, 546, 2118], [36, 558, 2094]],
  [[48, 244, 2085], [48, 260, 2098], [48, 280, 2119], [49, 301, 2126], [50, 324, 2110], [51, 332, 2066], [47, 345, 2068], [47, 364, 2068], [46, 386, 2066], [44, 402, 2073], [47, 420, 2084], [53, 438, 2090], [53, 447, 2081], [53, 460, 2096], [52, 490, 2086], [55, 514, 2106], [54, 545, 2096], [48, 554, 2076]],
  [[72, 238, 2053], [72, 254, 2068], [73, 272, 2090], [74, 291, 2096], [74, 314, 2080], [74, 321, 2046], [73, 336, 2047], [73, 356, 2050], [72, 384, 2042], [70, 410, 2046], [74, 430, 2052], [80, 450, 2047], [82, 461, 2036], [80, 468, 2047], [74, 494, 2052], [70, 516, 2066], [68, 536, 2056], [64, 541, 2044]],
  [[97, 232, 2020], [97, 248, 2031], [97, 266, 2048], [98, 284, 2052], [98, 304, 2038], [97, 316, 2016], [97, 335, 2024], [97, 354, 2028], [95, 382, 2012], [92, 408, 2010], [93, 430, 2012], [97, 452, 2009], [98, 466, 2007], [94, 476, 2008], [90, 494, 2012], [88, 504, 2012], [87, 510, 2008], [86, 514, 2002]],
  [[120, 228, 1987], [120, 246, 1994], [120, 264, 2005], [121, 282, 2008], [122, 300, 1997], [123, 314, 1986], [124, 332, 1999], [123, 350, 2000], [118, 378, 1984], [112, 404, 1973], [113, 428, 1972], [117, 450, 1970], [118, 464, 1969], [117, 474, 1968], [116, 482, 1967], [115, 487, 1965], [114, 491, 1962], [112, 494, 1956]],
  [[138, 226, 1944], [139, 246, 1948], [139, 266, 1952], [139, 284, 1953], [139, 300, 1947], [140, 316, 1945], [142, 334, 1948], [141, 350, 1945], [137, 378, 1934], [134, 402, 1925], [135, 424, 1919], [138, 442, 1914], [139, 452, 1912], [139, 458, 1911], [139, 462, 1910], [139, 466, 1908], [138, 469, 1905], [136, 471, 1900]],
  [[148, 224, 1905], [149, 246, 1906], [149, 266, 1907], [149, 284, 1907], [149, 300, 1905], [148, 316, 1904], [148, 332, 1904], [147, 348, 1902], [146, 372, 1899], [146, 392, 1896], [146, 408, 1894], [146, 420, 1892], [146, 427, 1891], [146, 431, 1890], [145, 435, 1889], [145, 438, 1888], [144, 440, 1886], [140, 441, 1882]],
];
/** O crânio acima da testa: [y, frente, costas, meia largura]. E a planta dele: quanto cada coluna fica para trás da frente. */
const CRANIO = [[99, 1950, 1872, 20], [103, 1985, 1846, 40], [112, 2010, 1822, 64], [128, 2036, 1800, 91], [148, 2059, 1781, 110], [172, 2081, 1762, 127], [198, 2097, 1746, 139], [226, 2107, 1735, 146], [250, 2111, 1730, 149]], COLS = [0, 0.075, 0.19, 0.324, 0.486, 0.655, 0.81, 0.932, 1], PLANTA = [[0, 1], [0.075, 0.995], [0.19, 0.965], [0.324, 0.875], [0.486, 0.73], [0.655, 0.585], [0.81, 0.44], [0.932, 0.25], [1, 0.07]];
/** De trás: [X, quanto da meia largura], da orelha até o meio das costas. */
const ATRAS = [[0.02, 1], [0.32, 0.965], [0.62, 0.8], [0.86, 0.52], [0.97, 0.25], [1, 0]];
const NUCA = [[250, 1730, 149], [275, 1727, 149], [305, 1728, 147], [335, 1738, 141], [358, 1752, 132], [380, 1768, 120]];
/** Pescoço: [y, meia largura, costas, frente]. */
const PESCOCO = [[330, 126, 1762, 1930], [366, 149, 1755, 1960], [400, 155, 1752, 1975], [440, 159, 1747, 1992], [480, 162, 1742, 2002], [510, 171, 1728, 2010], [545, 186, 1714, 2014], [580, 200, 1702, 2000], [612, 214, 1690, 1992], [650, 230, 1678, 1998]];
/** Orelha: a volta de fora, no perfil [X, Y], com o afastamento d. */
const ORELHA = [[1897, 300, 150], [1886, 281, 158], [1862, 268, 168], [1840, 272, 175], [1824, 290, 180], [1818, 315, 180], [1824, 340, 176], [1838, 362, 169], [1852, 380, 163], [1870, 391, 158], [1887, 391, 150], [1893, 370, 147]];

/** Põe a cabeça e o pescoço em `k.tris`. Devolve a função que devolve a ela as normais da escultura, para depois do acabamento do corpo. */
export function cabecaColosso({ k, CX, M, pose }) {
  const { tris, dq, pesos } = k, CABE = pesos({ Head: 1 }), no = (q) => dq(daCabeca(q)).add(V(CX, 0, 0)), minhas = []; let vol = 9600;
  /** `Y`: a altura no perfil, quando não é a de sempre. */
  const vert = (c, w = CABE, Y = null) => { const s = no(c); return { p: pose.abre(s, w), s, w, uv: [0.5, 0.5], mix: [0, M.pele, 0.5, 0], pinta: { F: s, T: s, E: no([c[0], Y ?? tab(NO_PERFIL, c[1]), c[2]]) } }; };
  const poe = (l, dentro, { tag = 'h_pele', rampa = null, peca = 'cabeca' } = {}) => { for (let i = 2; i < l.length; i++) { let t = [l[0], l[i - 1], l[i]].map((v) => ({ ...v, ...(rampa ? { ladrilho: rampa } : {}) })); const n = t[1].s.clone().sub(t[0].s).cross(t[2].s.clone().sub(t[0].s)); if (n.lengthSq() < 1e-13) continue; if (n.dot(t[0].s.clone().add(t[1].s).add(t[2].s).divideScalar(3).sub(dentro)) < 0) t = t.reverse(); Object.assign(t, { vol, osso: [...t[0].w].sort((a, b) => b[1] - a[1])[0][0], peca, tag, zona: 'principal', parte: rampa ? null : 'ccabeca' }); minhas.push(t); tris.push(t); } };
  const grade = (G, dentro, o) => { for (let i = 1; i < G.length; i++) for (let j = 1; j < G[0].length; j++) poe([G[i - 1][j - 1], G[i - 1][j], G[i][j], G[i][j - 1]], dentro, o); };
  const MIOLO = no([0, 330, 1930]), esp = ([d, ...r], s) => [s * d, ...r], alto = (j) => ROSTO[j][0][1] - 250;
  const cranio = CRANIO.slice(0, -1).map(([y, f, t, a]) => { const e = (y - 97) / 153, Xc = lerp((f + t) / 2, 1890, sm(y, 110, 200)); return [...COLS.map((u, j) => { const r = lerp(Math.sqrt(1 - u * u), tab(PLANTA, u), sm(y, 105, 215)), q = y + alto(j) * e ** 1.5; const [f2, , a2] = tabela(CRANIO, Math.max(99, q)); return [a2 * u, q, Xc + (f2 - Xc) * r]; }), ...ATRAS.map(([x, u], i) => { const q = y - 26 * e ** 1.5 * (1 - i / 5), [, t2, a2] = tabela(CRANIO, Math.max(99, q)); return [a2 * u, q, Xc - (Xc - t2) * x]; })]; });
  const atras = NUCA.map(([y, t, a], n) => ATRAS.map(([x, u], i) => [a * u, y - 26 * (1 - i / 5) * (1 - n / 5), 1890 - (1890 - t) * x]));
  for (const s of [1, -1]) {
    const R0 = [...ROSTO.map((c) => c[0]), ...atras[0]], G = [...cranio, R0].map((l) => l.map((c) => vert(esp(c, s))));
    grade(G, MIOLO); const apice = vert([0, 97.5, 1912]); for (let j = 1; j < G[0].length; j++) poe([apice, G[0][j - 1], G[0][j]], MIOLO);
    grade(ROSTO[0].map((_, i) => ROSTO.map((c) => vert(esp(c[i], s)))), MIOLO); grade(atras.map((l) => l.map((c) => vert(esp(c, s)))), MIOLO);
    // a costura entre o rosto e a nuca, por trás da orelha
    { const A = ROSTO.at(-1).map((c) => vert(esp(c, s))), N = atras.map((l) => vert(esp(l[0], s))); let i = 0, j = 0; while (i < A.length - 1 || j < N.length - 1) { const a = i < A.length - 1 && (j === N.length - 1 || A[i + 1].s.y > N[j + 1].s.y); poe(a ? [A[i], A[i + 1], N[j]] : [A[i], N[j + 1], N[j]], MIOLO); if (a) i++; else j++; } }
    // por baixo do queixo, até dentro do pescoço
    const B = ROSTO.map((c) => c.at(-1)); grade([B, B.map(([d, y, X], j) => [d * 0.7, y - 4 - 0.1 * (8 - j), lerp(X, 1960, 0.6)])].map((l) => l.map((c) => vert(esp(c, s)))), no([0, 440, 1980]), { rampa: ['pele', 0.5, 0.12] });
    // olho sem pupila, aceso de branco
    const OLHO = [[88, 318], [75, 316.5], [65, 323], [51, 331.5], [69, 331], [81, 327.5]], Xo = (d) => tab([[50, 2064], [74, 2047], [90, 2028]], d) + 3.5; vol++; poe(OLHO.map(([d, y]) => vert(esp([d, y, Xo(d)], s))), MIOLO, { tag: 'h_olho', rampa: ['olho', 0.5, 0.5] });
    // orelha: a volta, a concha e o avesso
    vol++; const O = ORELHA.map(([X, Y, d]) => [d, Y, X]), m = O.reduce((a, q) => a.map((x, i) => x + q[i] / O.length), [0, 0, 0]), D = O.map((q) => [q[0] - 8 + (m[0] - q[0]) * 0.3, ...q.slice(1).map((x, i) => x + (m[i + 1] - x) * 0.34)]), A = O.map(([d, y, X]) => [Math.min(d - 12, 148), y + (m[1] - y) * 0.22, X + (m[2] - X) * 0.18]), longe = no([s * 90, m[1], m[2]]), V3 = (l) => l.map((q) => vert(esp(q, s), CABE, q[1]));
    O.forEach((_, i) => { const j = (i + 1) % O.length; poe(V3([O[i], O[j], D[j], D[i]]), longe, { tag: 'h_orelha' }); poe(V3([D[i], D[j], [m[0] - 13, m[1], m[2]]]), longe, { tag: 'h_orelha' }); poe(V3([O[i], O[j], A[j], A[i]]), no([s * (m[0] - 6), m[1], m[2]]), { tag: 'h_orelha' }); }); vol++;
  }
  const gira = (y) => { const a = 1 - sm(y, 410, 540), c = sm(y, 545, 640); return pesos({ Head: a, Neck: (1 - a) * (1 - c), Spine2: (1 - a) * c }); }, n = 20;
  const P = PESCOCO.map(([y, a, t, f]) => Array.from({ length: n + 1 }, (_, i) => { const g = (i % n) / n * 2 * Math.PI, S = Math.sin(g), C = Math.cos(g); return vert([Math.sign(S) * Math.abs(S) ** 0.86 * a, y, lerp(t, f, 0.45) + C * (C > 0 ? f - lerp(t, f, 0.45) : lerp(t, f, 0.45) - t)], gira(y)); }));
  for (let i = 1; i < P.length; i++) for (let j = 1; j <= n; j++) { const c = PESCOCO[i], q = [P[i - 1][j - 1], P[i - 1][j], P[i][j], P[i][j - 1]]; poe(q, no([0, c[0] - 18, (c[2] + c[3]) / 2]), { tag: 'h_pescoco' }); }
  // normais: lisas até a quina
  return () => { const C = new Map(), nome = (t, v) => t.tag + t.vol + v.s.toArray().map((x) => Math.round(x * 4e3)).join(); for (const t of minhas) { t.ar = t[1].s.clone().sub(t[0].s).cross(t[2].s.clone().sub(t[0].s)); t.nl = t.ar.clone().normalize(); for (const v of t) { const c = nome(t, v); if (!C.has(c)) C.set(c, []); C.get(c).push(t); } }
    for (const t of minhas) for (let i = 0; i < 3; i++) { const v = t[i], N = V(); for (const q of C.get(nome(t, v))) if (q.nl.dot(t.nl) > 0.45) N.add(q.ar); t[i] = { ...v, nt: pose.abreDir(N.normalize(), v.w), uv: [0.5, 0.5] }; } };
}
/** Quanto a pintura de perfil entra num ponto do rosto, na folha do corpo: nada na frente, tudo do lado para trás. */
export const doPerfil = ([, , p]) => 1 - sm(2143 - (p - 1240) / KC, 1966, 1992);
