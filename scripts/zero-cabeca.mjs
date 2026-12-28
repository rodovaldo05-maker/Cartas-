// A cabeça de gelo da forma Zero: cada plano do estudo de cinco direções (zero-cabeca.webp) é uma face, com os cantos em cima das quinas do desenho, e leva a pintura dali. Chamado por corpo-zero.mjs.
// Um canto é [d, y, X, Y] em pixels do estudo: d a partir do meio do rosto (positivo = lado esquerdo dele) e y na vista de frente; X (maior = mais à frente) e Y na de perfil. Frente e perfil não foram desenhados na mesma altura, por isso os dois y. Um quinto valor diz de que ponto do estudo sai a pintura, para o contorno do desenho não cair dentro do rosto.
import { V } from './kit-blocos.mjs';
import { sm } from './kit-folha.mjs';

const KZ = 0.325, KX = 0.344, MEIO = 221, COSTAS = 645, LARGO = 2000 / 2172;
/** Do estudo para a folha do corpo (as coordenadas de corpo-kaelen.mjs). */
export const daCabecaZ = ([d, y, X]) => [d * KZ, 46 + (y - 80) * KZ, 936 + (2145 - X) * KX];
/** Onde um ponto da cabeça cai no estudo, em cada vista. */
export const vistaCabeca = (v) => ([d, y, p]) => { const l = 80 + (y - 46) / KZ; return [(v === 'E' ? 2145 - (p - 936) / KX : v === 'T' ? COSTAS - d / KZ : MEIO + d / KZ) * LARGO, l * LARGO]; };

/** Metade esquerda; os cantos com d = 0 são do meio. */
const P = {
  // o alto, a testa e o nariz
  apice: [0, 82, 1945, 97], testa1: [0, 132, 2063, 135], testa2: [0, 214, 2114, 194], glabela: [0, 350, 2138, 322], nasio: [0, 378, 2121, 352], ponta: [0, 446, 2141, 411], sob: [0, 464, 2120, 432], labio: [0, 494, 2111, 474], dobra: [0, 519, 2095, 499], queixo: [0, 541, 2107, 523], base: [0, 563, 2088, 546], garganta: [0, 556, 2004, 532],
  canto: [78, 191, 2058, 190], alto: [105, 131, 1955, 112], lado1: [156, 201, 1908, 160], lado2: [136, 206, 1964, 174], tempora: [111, 248, 2018, 226], testaL: [108, 290, 2040, 296], vinco: [66, 290, 2084, 268],
  // sobrancelha e olho
  sobraC: [130, 335, 1996, 318], sobraA: [110, 321, 2040, 303], sobraB: [28, 349, 2116, 332], sobD: [19, 366, 2108, 346], olhoF: [107, 354, 2024, 327], olhoA: [78, 350, 2052, 323], olhoB: [52, 361, 2082, 335], olhoC: [33, 381, 2087, 357], olhoG: [68, 386, 2062, 359], olhoH: [93, 376, 2036, 346],
  bolsa: [121, 390, 1998, 366], bolsaB: [30, 388, 2098, 370],
  // nariz, maçã do rosto e queixo
  dorso: [10, 378, 2116, 358], dorsoB: [8, 440, 2134, 409], asa: [21, 458, 2110, 430], maca: [106, 412, 2012, 392], macaB: [60, 424, 2077, 402], boca: [42, 500, 2084, 478], bochecha: [84, 466, 2032, 448], papo: [70, 514, 1962, 502],
  // a mandíbula: o queixo de quatro cantos, e a beira do osso, com a quina de cima (Q) e a de baixo (O)
  dobraL: [28, 517, 2084, 498], queixoL: [31, 541, 2097, 523], queixoO: [38, 561, 2075, 544], frenteQ: [54, 539, 2068, 523, [44, 520, 2068, 510]], frenteO: [56, 550, 2052, 535], meioQ: [97, 507, 2002, 492, [76, 486, 2006, 480]], meioO: [94, 519, 1992, 505], cantoQ: [130, 470, 1930, 457, [100, 455, 1950, 446]], cantoO: [126, 483, 1922, 471],
  // lado e costas
  orelhaF: [148, 350, 1908, 324], meio: [158, 268, 1935, 240], orelhaT: [160, 290, 1860, 284], orelhaA: [150, 330, 1833, 335], lobo: [136, 424, 1897, 396], lado3: [152, 200, 1840, 166], alto2: [103, 131, 1830, 124], cume: [0, 104, 1823, 122], nuca1: [0, 196, 1762, 210], nuca1L: [84, 182, 1796, 172], quina: [106, 243, 1774, 214], nuca2: [0, 292, 1758, 308], nuca2L: [84, 324, 1770, 306], nuca3: [0, 420, 1802, 402], nuca3L: [50, 405, 1802, 396], mastoide: [88, 454, 1836, 420],
};
/** Cada face: a vista de onde sai a pintura (R: a escala de gelo) e o tom (0,5 = o do estudo; mais, mais claro) e os cantos em volta dela. */
const F = [
  'F apice testa1 alto', 'F testa1 canto alto', 'F testa1 testa2 canto', 'F alto canto tempora lado2', 'F alto lado2 lado1', 'F testa2 glabela sobraB vinco canto', 'F canto vinco testaL tempora', 'F vinco sobraB sobraA testaL',
  'E lado1 lado2 meio', 'E lado2 tempora meio', 'E tempora sobraC meio', 'F tempora testaL sobraC', 'F testaL sobraA sobraC', 'E sobraC orelhaF meio', 'E orelhaF orelhaT meio', 'E orelhaT lado3 meio', 'E lado3 lado1 meio',
  'F sobraA olhoA olhoF sobraC', 'F sobraA sobraB olhoB olhoA', 'F sobraB sobD olhoC olhoB', 'F glabela nasio dorso sobD sobraB', 'F sobraC olhoF olhoH bolsa', 'F olhoH olhoG maca bolsa', 'F olhoG olhoC bolsaB macaB maca', 'F olhoC sobD dorso bolsaB',
  'F nasio ponta dorsoB dorso', 'F dorso dorsoB asa bolsaB', 'F ponta sob asa dorsoB', 'F bolsaB asa macaB', 'F.47 asa boca macaB', 'F asa sob labio boca', 'F.46 maca macaB bochecha', 'F.48 macaB boca bochecha', 'F.45 labio dobra dobraL boca', 'F.54 dobra queixo queixoL dobraL', 'R.6 queixo base queixoO queixoL',
  'F.46 boca dobraL queixoL frenteQ', 'R.68 queixoL queixoO frenteO frenteQ', 'F.49 bochecha boca frenteQ meioQ', 'E.46 maca bochecha meioQ cantoQ', 'R.8 cantoQ meioQ meioO cantoO', 'R.74 meioQ frenteQ frenteO meioO',
  'E sobraC bolsa orelhaF', 'E.48 orelhaF bolsa maca cantoQ', 'R.5 orelhaF cantoQ cantoO lobo', 'R.3 cantoO meioO papo', 'R.32 meioO frenteO papo', 'R.36 base garganta papo frenteO queixoO',
  'T apice alto alto2 cume', 'E alto lado1 lado3 alto2', 'T cume alto2 nuca1L nuca1', 'T alto2 lado3 quina nuca1L', 'T nuca1 nuca1L quina nuca2L nuca2', 'T lado3 orelhaT orelhaA quina', 'T quina orelhaA nuca2L', 'T nuca2 nuca2L nuca3L nuca3', 'T nuca2L orelhaA mastoide nuca3L', 'E orelhaA lobo mastoide', 'R.34 lobo cantoO papo mastoide', 'E orelhaT orelhaF lobo orelhaA', 'E nuca3 nuca3L mastoide papo garganta',
];
/** Orelha: a volta de fora, a de dentro e o fundo, no perfil [X, Y] e com o afastamento d de cada ponto. */
const ORELHA = [[1857, 281, 170], [1884, 291, 166], [1911, 319, 151], [1897, 337, 152], [1899, 366, 147], [1903, 397, 139], [1884, 397, 147], [1856, 369, 165], [1834, 333, 178], [1843, 296, 178]], yDe = (Y) => 296 + (Y - 281) * 1.13;

/** Põe a cabeça e o pescoço em `k.tris`. Devolve a função que dá a cada plano a normal dele, para depois do acabamento do corpo. */
export function cabecaZero({ k, CX, M, pose }) {
  const { tris, dq, pesos } = k, CABE = pesos({ Head: 1 }), no = (q) => dq(daCabecaZ(q)).add(V(CX, 0, 0)), minhas = []; let vol = 9500;
  const vert = (c, w = CABE, mix = [0, M.gelo, 0.5, 0]) => { const s = no(c), q = c[4] ? [Math.sign(c[0]) * c[4][0], ...c[4].slice(1)] : c, f = c[4] ? no(q) : s; return { p: pose.abre(s, w), s, w, uv: [0.5, 0.5], mix, pinta: { F: f, T: s, E: no([q[0], q[3] ?? q[1], q[2]]) } }; };
  /** Uma face plana de quantos cantos for, virada para longe de `dentro`. */
  const face = (l, dentro, vista, { peca = 'cabeca', tag = 'zc_pele', rampa = null } = {}) => { const n = V(), o = l[0].s; for (let i = 2; i < l.length; i++) n.add(l[i - 1].s.clone().sub(o).cross(l[i].s.clone().sub(o))); if (n.lengthSq() < 1e-14) return; const m = l.reduce((a, q) => a.add(q.s), V()).divideScalar(l.length); if (n.dot(m.clone().sub(dentro)) < 0) { n.negate(); l = [...l].reverse(); } n.normalize();
    const poe = (t) => { if (t[1].p.clone().sub(t[0].p).cross(t[2].p.clone().sub(t[0].p)).lengthSq() < 1e-16) return; t = t.map((v) => ({ ...v, ...(rampa === null ? {} : { ladrilho: ['gelo', 0.5, rampa] }) })); Object.assign(t, { vol, osso: [...t[0].w].sort((a, b) => b[1] - a[1])[0][0], peca, tag, zona: 'principal', parte: rampa === null ? 'zcabeca' : 'gelo', vista }); minhas.push([t, t.map((v) => pose.abreDir(n, v.w))]); tris.push(t); };
    if (l.length < 5) for (let i = 2; i < l.length; i++) poe([l[0], l[i - 1], l[i]]); else { const c = l.reduce((a, q) => ({ s: a.s.clone().add(q.s), p: a.p.clone().add(q.p), F: a.F.clone().add(q.pinta.F), E: a.E.clone().add(q.pinta.E) }), { s: V(), p: V(), F: V(), E: V() }), x = 1 / l.length, F_ = c.F.multiplyScalar(x), C = { ...l[0], s: c.s.multiplyScalar(x), p: c.p.multiplyScalar(x), pinta: { F: F_, T: F_, E: c.E.multiplyScalar(x) } }; l.forEach((q, i) => poe([C, q, l[(i + 1) % l.length]])); } };
  const MIOLO = no([0, 300, 1950]), esp = ([d, ...r], s) => [s * d, ...r];
  for (const s of [1, -1]) {
    for (const f of F) { const [v, ...n] = f.split(' '), tom = +v.slice(1) || 0.5, R = v[0] === 'R'; face(n.map((c) => vert(esp(P[c], s), CABE, [0, M.gelo, R ? 0.5 : tom, 0])), MIOLO, R ? 'F' : v[0], R ? { rampa: tom } : {}); }
    // olho: a beira azul-escura vem da pintura e o miolo branco acende
    const B = ['olhoF', 'olhoA', 'olhoB', 'olhoC', 'olhoG', 'olhoH'].map((n) => P[n]), c = B.reduce((a, q) => a.map((x, i) => x + q[i] / 6), [0, 0, 0, 0]), I = B.map((q) => q.map((x, i) => x + (c[i] - x) * 0.13 - (i === 2 ? 5 : 0))), atras = no([s * 60, 366, 1950]);
    B.forEach((q, i) => { const j = (i + 1) % 6; face([q, B[j], I[j], I[i]].map((x) => vert(esp(x, s))), atras, 'F'); }); face(I.map((q) => vert(esp(q, s), CABE, [1, M.gelo, 0.5, 0])), atras, 'F', { tag: 'zc_olho', rampa: 0.98 });
    // orelha
    vol++; const O = ORELHA.map(([X, Y, d]) => [d, yDe(Y), X, Y]), m = O.reduce((a, q) => a.map((x, i) => x + q[i] / O.length), [0, 0, 0, 0]), D = O.map((q) => [q[0] - 11 + (m[0] - q[0]) * 0.3, ...q.slice(1).map((x, i) => x + (m[i + 1] - x) * 0.36)]), A = O.map(([d, y, X, Y]) => [Math.min(d - 12, 150), y + (m[1] - y) * 0.25, X + (m[2] - X) * 0.2, Y + (m[3] - Y) * 0.25]), longe = no([s * 90, m[1], m[2]]), V3 = (l) => l.map((q) => vert(esp(q, s)));
    O.forEach((_, i) => { const j = (i + 1) % O.length, a = V3([O[i], O[j], D[j], D[i]]); face(a, longe, 'E', { tag: 'zc_orelha' }); face(V3([D[i], D[j], m.map((x, q) => (q ? x : x - 17))]), longe, 'E', { tag: 'zc_orelha' }); face(V3([O[i], O[j], A[j], A[i]]), no([s * m[0], m[1], m[2]]), 'E', { tag: 'zc_orelha' }); }); vol++;
  }
  // a boca: só o risco da folha do corpo
  { const w = CABE, L = [[-32, 507], [-15, 500], [0, 499], [15, 500], [32, 507]], X = (d) => 2110 - Math.abs(d) * 0.62; for (let i = 0; i < 4; i++) { const [a, b] = [L[i], L[i + 1]], g = (q) => (Math.abs(q[0]) > 20 ? 0.4 : 2.4); face([[a[0], a[1] - g(a), X(a[0])], [b[0], b[1] - g(b), X(b[0])], [b[0], b[1] + g(b), X(b[0])], [a[0], a[1] + g(a), X(a[0])]].map((q) => vert([...q, 480], w)), MIOLO, 'F', { tag: 'zc_boca', rampa: 0.2 }); } vol++; }
  // pescoço de dez lados, com os tendões da folha
  const gira = (y) => { const a = 1 - sm(y, 470, 560), c = sm(y, 560, 640); return pesos({ Head: a, Neck: (1 - a) * (1 - c), Spine2: (1 - a) * c }); }, N = [[420, 100, 1812, 1960], [480, 106, 1806, 1985], [545, 107, 1806, 1994], [600, 122, 1788, 1984], [650, 132, 1770, 1984]].map(([y, a, t, f]) => Array.from({ length: 12 }, (_, i) => { const g = (i + 0.5) / 12 * 2 * Math.PI; return vert([Math.sin(g) * a, y, (f + t) / 2 + Math.cos(g) * (f - t) / 2, y - 18], gira(y)); }));
  for (let j = 0; j + 1 < N.length; j++) for (let i = 0; i < 12; i++) { const q = (i + 1) % 12, m = (i + 0.5) / 12 * 360 + 15; face([N[j][i], N[j][q], N[j + 1][q], N[j + 1][i]], no([0, 540, 1890]), m > 135 && m < 225 ? 'T' : m < 50 || m > 310 ? 'F' : 'E', { tag: 'zc_pescoco' }); }
  return () => { for (const [t, n] of minhas) for (let i = 0; i < 3; i++) t[i] = { ...t[i], nt: n[i], uv: [0.5, 0.5] }; };
}
