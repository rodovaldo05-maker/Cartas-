// A jaqueta do Colosso, vestida por cima do corpo já pronto. Tudo sai da folha dela sozinha (colosso-jaqueta.webp, quatro vistas): o corte, as cavas, a gola alta, as alças com fivela, o zíper e a pintura.
// Cada ponto da malha já traz onde ele cai em cada vista da folha (`pinta`); as medidas `X, Y` aqui embaixo são em pixels dela. As duas metades são espelhadas, na folha e na malha.
import * as T from 'three';
import { V } from './kit-blocos.mjs';
import { GRAU, lerp, sm } from './kit-folha.mjs';
import { tabela } from './corpo-kaelen.mjs';

const LARGA = 2000 / 2172, t1 = (l, x) => tabela(l, x)[0], prende = T.MathUtils.clamp;
/** Volta da jaqueta por altura: [v, meia largura, frente, costas, meia abertura da frente]. */
const VOLTA = [[246, 82, 1289, 1414, 66], [256, 101, 1279, 1427, 67], [268, 113, 1268, 1438, 65], [284, 119, 1257, 1447, 58], [300, 122, 1245, 1452, 51], [330, 125, 1229, 1457, 48], [345, 127, 1223, 1458, 47], [360, 128, 1220, 1457, 47], [392, 130, 1217, 1452, 47], [424, 128, 1217, 1442, 48], [456, 122, 1218, 1430, 50], [480, 118, 1219, 1422, 51], [505, 116, 1220, 1415, 52]];
/** `rp` e `rt`: quanto a cava avança para a frente e para as costas. Atrás ela para na quina do corpo: as costas vão de ombro a ombro. */
const QUINA = 0.58, CAVA = { p: 1381, v: 330, rp: 62, rt: 36, rv: 68, X: 1557, Y: 295, rX: 106, rY: 136 }, BARRA = 474;
/** Contornos na folha: a beira do zíper e a de fora na frente; o zíper e as costas de lado; a beira de fora nas costas. */
const FI = [[125, 468], [140, 452], [155, 440], [170, 422], [185, 408], [200, 399], [215, 396], [230, 396], [400, 401], [550, 406], [692, 407]], FO = [[125, 540], [157, 551], [200, 551], [250, 547], [300, 547], [350, 555], [400, 575], [415, 586], [450, 573], [500, 561], [550, 546], [600, 542], [692, 542]];
const EI = [[110, 1545], [130, 1500], [150, 1445], [170, 1405], [190, 1383], [225, 1350], [250, 1342], [300, 1320], [350, 1310], [400, 1307], [500, 1308], [600, 1312], [692, 1316]], EO = [[100, 1616], [150, 1644], [200, 1672], [250, 1684], [300, 1688], [350, 1684], [400, 1674], [450, 1661], [500, 1644], [540, 1636], [560, 1628], [600, 1629], [692, 1624]], COSTURA = [[440, 1557], [480, 1555], [560, 1532], [692, 1530]], TO = [[115, 1090], [165, 1202], [230, 1190], [290, 1184], [370, 1192], [400, 1203], [420, 1217], [450, 1209], [500, 1190], [550, 1176], [600, 1170], [692, 1166]];

export const CORES_JAQUETA = { jaqueta: [[13, 11, 11], [33, 29, 28], [54, 48, 46], [76, 69, 66], [104, 96, 92], [140, 130, 125]] };
/** As partes pintadas por esta folha: o ponto que a face traz já é o da folha. */
export const PARTES_JAQUETA = /^c(jaqueta|gola|avesso|correia|passante|filete)$/, VISTAS_JAQUETA = { cjaqueta: 'FTE', cgola: 'TE', cavesso: 'F', ccorreia: 'F', cpassante: 'E', cfilete: 'F' };

export function jaquetaColosso({ k, CX, J, M, ESC, escala, ferro, luz }) {
  const { tris, dq, px, nova, tinta, malha, casco, pesos, coluna, pw, loft, so, par } = k, PEITO = pw('Spine2');
  const folha = (X, Y) => dq([0, Y * LARGA, X * LARGA]).add(V(CX, 0, 0)), lugar = (x, v) => [Math.abs(x), v.y, v.z].map((q) => (q + 1e-9).toFixed(4)).join();
  /** Couro de grossura `g` por uma malha aberta: `P`: nome → [d, y, p] só da metade esquerda (d = 0 é o meio das costas), `Q`: quadras de nomes. A beira fecha sozinha. `pinta(nome)`: onde ele cai na folha, por vista. `avesso`: o mesmo para o lado de dentro; sem ele, couro liso. */
  const couro = (tag, P, Q, g, w, dentro, { pinta, avesso = null, tom = 0.2 }) => {
    const meio = Object.values(P).some(([d]) => !d), A = {}, N = {}, O = dq(dentro), dono = {}, fora = (n) => (P[n.replace('~', '')][0] ? n : n.replace('~', '')); for (const n in P) { const [d, y, p] = P[n]; A[n] = dq([d, y, p]); if (d && meio) A[n + '~'] = dq([-d, y, p]); } for (const n in A) N[n] = V();
    const T_ = meio ? [...Q, ...Q.map((q) => q.map((n) => (n.endsWith('~') ? n : fora(n + '~'))))] : Q; // sem ponto no eixo, são duas peças iguais
    for (const q of T_) { const [a, b, c, d] = q.map((n) => A[n]), n = c.clone().sub(a).cross(d.clone().sub(b)); if (n.dot(a.clone().add(c).multiplyScalar(0.5).sub(O).setY(0)) < 0) n.negate(); for (const x of q) N[x].add(n); }
    const X = {}, f = [], beira = new Map(); for (const n in A) { X['a' + n] = A[n]; X['b' + n] = A[n].clone().addScaledVector(N[n].normalize(), -g / ESC); for (const l of 'ab') dono[lugar(X[l + n].x, X[l + n])] = [l, n.replace('~', '')]; }
    for (const q of T_) { for (const l of 'ab') f.push(q.map((n) => l + n).join(' ')); q.forEach((a, i) => { const b = q[(i + 1) % q.length], c = [a, b].sort().join(' '); beira.set(c, beira.has(c) ? 0 : [a, b]); }); }
    for (const e of beira.values()) if (e) f.push(`a${e[0]} a${e[1]} b${e[1]} b${e[0]}`);
    const n0 = tris.length; malha('tronco', tag, X, f, w, { ...(meio ? so : par), funda: 0 });
    for (let i = n0; i < tris.length; i++) { const t = tris[i], q = t.map((v) => dono[lugar(v.s.x - CX, v.s)]), miolo = q.every(([l]) => l === 'b'); // o lado de dentro
      if (miolo && !avesso) { t.parte = null; q.forEach((_, j) => { t[j] = { ...t[j], ladrilho: ['jaqueta', 0.5, tom] }; }); continue; }
      if (miolo) t.parte = 'cavesso'; q.forEach(([, n], j) => { t[j] = { ...t[j], pinta: (miolo ? avesso : pinta)(n) }; }); }
  };
  /** Um ponto da volta: altura `v` e giro `g` (0 = meio da frente, 180 = meio das costas), a `h` da superfície. A barra desce um pouco na frente, como na folha. */
  const em = (v, g, h = 0) => { const [a, f, t] = tabela(VOLTA, v), c0 = lerp(f, t, 0.5), r = g * GRAU, c = Math.cos(r), s = Math.max(0, Math.sin(r)) ** (1 / 1.3), H = h + 4 * sm(v, BARRA - 1, BARRA + 1) + 1.6 * Math.sin(v * 0.11 + g * 0.09) * sm(v, 380, 420) * (1 - sm(v, 455, BARRA)); return [g >= 179.9 ? 0 : (a + H) * s, v + 8 * c * sm(v, 430, 505), c0 - Math.sign(c) * Math.abs(c) ** (c > 0 ? 1 : QUINA) * ((c > 0 ? c0 - f : t - c0) + H)]; };
  const giroDe = (v, d) => { const [a] = tabela(VOLTA, v); return Math.asin(prende((d / a) ** 1.3, 0, 1)) / GRAU; }, giroP = (v, p) => { const [, f, t] = tabela(VOLTA, v), c0 = lerp(f, t, 0.5); const c = prende((c0 - p) / (p < c0 ? c0 - f : t - c0), -1, 1); return Math.acos(c > 0 ? c : -((-c) ** (1 / QUINA))) / GRAU; }, abre = (v) => giroDe(v, tabela(VOLTA, v)[3]);
  const vao = (v, r = CAVA.rp) => r * Math.sqrt(Math.max(0, 1 - ((v - CAVA.v) / CAVA.rv) ** 2)), cima = CAVA.v - CAVA.rv, baixo = CAVA.v + CAVA.rv;
  const ABA = (p) => { const [x, y, q] = px(p), s = x > 0 ? 'Left' : 'Right', w = y < 300 ? PEITO(p) : coluna(p), f = 0.8 * sm(y, 385, 500) * sm(q, 1290, 1228), b = sm(y, 430, 470); if (f < 0.01) return w; for (const [o, x_] of w) w.set(o, x_ * (1 - f)); w.set(J[s + 'Veste1'], f * (1 - b)); w.set(J[s + 'Veste2'], f * b); return w; };

  // ---------- o corpo da jaqueta ----------
  // meia frente, do zíper até a cava (ou, acima e abaixo dela, até a costura do lado), e meia costa, dali até o meio
  { const Vs = [246, 251, 256, ...Array.from({ length: 11 }, (_, i) => CAVA.v - CAVA.rv * Math.cos(i / 10 * Math.PI)), 408, 422, 436, 450, 462, 473, 475, 490, 505], nF = 7, nT = 8, P = {}, Q = [], onde = {};
    Vs.forEach((v, i) => { const [a, f, t] = tabela(VOLTA, v), ge = abre(v), gf = giroP(v, CAVA.p - vao(v)), gt = giroP(v, CAVA.p + vao(v, CAVA.rt)), dentro = v >= cima - 0.1 && v <= baixo + 0.1, u = (v - CAVA.v) / CAVA.rv, YE = v < cima ? lerp(112, 159, (v - 246) / (cima - 246)) : dentro ? CAVA.Y + CAVA.rY * u : 0;
      const Y = (tF, vista) => { if (vista === 'T') tF = 1 - (1 - tF) ** 2; const topo = vista === 'T' ? lerp(165, 112, tF) : 155, meio = vista === 'T' ? 402 : 412, faixa = vista === 'F' ? lerp(640, 612, tF ** 1.5) : vista === 'T' ? lerp(612, 622, tF) : lerp(640, 602, tF), fim = vista === 'F' ? lerp(690, 656, tF ** 2) : vista === 'T' ? lerp(664, 678, tF) : lerp(686, 648, tF); return vista === 'E' && v <= baixo + 0.1 ? YE : t1([[246, topo - 32], [cima, topo], [baixo, vista === 'E' ? CAVA.Y + CAVA.rY : meio], [BARRA, faixa], [505, fim]], v); };
      const [de, , pe] = em(v, ge), [dc, , pc] = em(v, gf), dm = gf > 90 ? a : dc, XC = (s, y) => (dentro ? CAVA.X + s * CAVA.rX * Math.sqrt(Math.max(0, 1 - u * u)) : y < 200 ? CAVA.X : t1(COSTURA, y));
      for (let j = 0; j <= nF; j++) { const s = j / nF, q = em(v, lerp(ge, gf, s)), n = `f${i}_${j}`, tF = prende((q[0] - de) / (dm - de), 0, 1), tE = prende((q[2] - pe) / (pc - pe || 1), 0, 1), yF = Y(tF, 'F'), yE = Y(tE * 0.6, 'E'); P[n] = q; onde[n] = { F: folha(lerp(t1(FI, yF), t1(FO, yF), tF), yF), E: folha(lerp(t1(EI, yE), XC(-1, yE), tE), yE), T: folha(t1(TO, Y(0, 'T')), Y(0, 'T')) }; }
      const [d0, , p0] = em(v, gt), dT = gt < 90 ? a : d0; for (let j = 0; j <= nT; j++) { if (!j && !dentro) continue; const s = j / nT, q = em(v, lerp(gt, 180, s)), n = `t${i}_${j}`, c = prende(1 - q[0] / dT, 0, 1), tE = prende((q[2] - p0) / (t - p0), 0, 1), yT = Y(c, 'T'), yE = Y(0.6 + 0.4 * tE, 'E'), yF = Y(1, 'F'); P[n] = q; onde[n] = { T: folha(lerp(t1(TO, yT), 944, c), yT), E: folha(lerp(XC(1, yE), t1(EO, yE), tE), yE), F: folha(t1(FO, yF), yF) }; }
      void f; });
    const nomeT = (i, j) => (j || P[`t${i}_0`] ? `t${i}_${j}` : `f${i}_${nF}`), ponta = (i) => Math.abs(vao(Vs[i])) < 0.5; // onde a cava fecha, os dois lados são um ponto só
    for (let i = 1; i < Vs.length; i++) { const T0 = (r, j) => (!j && ponta(r) ? `f${r}_${nF}` : nomeT(r, j)); for (let j = 1; j <= nF; j++) Q.push([`f${i - 1}_${j - 1}`, `f${i - 1}_${j}`, `f${i}_${j}`, `f${i}_${j - 1}`]); for (let j = 1; j <= nT; j++) Q.push([T0(i - 1, j - 1), T0(i - 1, j), T0(i, j), T0(i, j - 1)]); }
    const usa = new Set(Q.flat()); for (const n in P) if (!usa.has(n)) delete P[n];
    nova('cjaqueta', () => { tinta(M.pano, 0.5); couro('colete', P, Q, 5, ABA, [0, 380, 1335], { pinta: (n) => onde[n], tom: 0.12 }); }); }
  // o vivo em volta das cavas
  escala('jaqueta', () => { const n = 22, C = Array.from({ length: n }, (_, i) => { const r = i / n * 2 * Math.PI, v = CAVA.v - CAVA.rv * Math.cos(r), p = CAVA.p + (Math.sin(r) > 0 ? CAVA.rt : CAVA.rp) * Math.sin(r); return [v, p]; }), P = (r, x) => C.map(([v, p]) => { const u = 1 + r, v2 = CAVA.v + (v - CAVA.v) * u, p2 = CAVA.p + (p - CAVA.p) * u; return dq(em(v2, giroP(v2, p2), x)); }); loft('tronco', 'vivo', [[0.1, -1], [0.09, 3.4], [0.035, 4.6], [-0.03, 2.4], [-0.035, -4]].map(([r, x]) => [P(r, x), ABA]), { ...par, cinta: true }); }, (n) => 0.42 + 0.32 * luz(n));

  // ---------- gola ----------
  // de trás para a frente: onde nasce (altura e giro na jaqueta), a beira de cima e os lugares na folha: de lado, de costas e, pelo avesso, de frente [beira de cima, nascente]
  { const g0 = abre(246), S = [[246, 180, [0, 206, 1360], [1601, 24], [1616, 88], [944, 26], [944, 82], [309, 27], [309, 82]], [246, 167, [20, 206, 1359], [1584, 25], [1604, 91], [975, 27], [978, 83], [336, 28], [331, 83]], [246, 152, [40, 206, 1353], [1563, 28], [1586, 95], [1004, 30], [1012, 86], [360, 31], [352, 84]], [246, 122, [66, 209, 1332], [1508, 44], [1541, 107], [1047, 45], [1068, 101], [400, 42], [397, 97]], [246, 92, [81, 217, 1306], [1452, 72], [1500, 122], [1053, 56], [1072, 102], [427, 56], [399, 125]], [246, lerp(92, g0, 0.55), [87, 230, 1280], [1408, 101], [1458, 144], [1053, 56], [1072, 102], [447, 90], [396, 150]], [248, null, [84, 246, 1255], [1374, 126], [1418, 168], [1053, 56], [1072, 102], [463, 124], [393, 172]], [262, null, [74, 263, 1245], [1384, 146], [1400, 180], [1053, 56], [1072, 102], [434, 156], [390, 192]], [280, null, [62, 281, 1240], [1390, 165], [1392, 186], [1053, 56], [1072, 102], [400, 194], [386, 210]], [301, null, [50, 301, 1237], [1389, 180], [1389, 190], [1053, 56], [1072, 102], [387, 214], [383, 222]]], R = [0, 0.3, 0.65, 1], P = {}, Q = [], fora = {}, avesso = {};
    S.forEach(([v, g, topo, Et, Eb, Tt, Tb, Ft, Fb], i) => { const b = em(v, g ?? abre(v), 0.5); if (v === 301) b[0] += 5; R.forEach((r, j) => { const n = `g${i}_${j}`, m = (a, c) => folha(lerp(c[0], a[0], r), lerp(c[1], a[1], r)); P[n] = b.map((x, q) => lerp(x, topo[q], r)); P[n][0] += 3 * Math.sin(Math.PI * r) * (i ? 1 : 0); P[n][2] += i ? 0 : 3 * Math.sin(Math.PI * r); fora[n] = { E: m(Et, Eb), T: m(Tt, Tb) }; avesso[n] = { F: m(Ft, Fb) }; }); });
    for (let i = 1; i < S.length; i++) for (let j = 1; j < R.length; j++) Q.push([`g${i - 1}_${j - 1}`, `g${i - 1}_${j}`, `g${i}_${j}`, `g${i}_${j - 1}`]);
    const GOLA = (p) => { const [, y, q] = px(p), c = 0.45 * (1 - sm(y, 212, 250)) * sm(q, 1270, 1330); return pesos({ Spine2: 1 - c, Neck: c }); };
    nova('cgola', () => { tinta(M.pano, 0.5); couro('gola', P, Q, 6, GOLA, [0, 240, 1318], { pinta: (n) => fora[n], avesso: (n) => avesso[n] }); }); }

  // ---------- zíper ----------
  // dentes de metal, um a um, nas duas beiras, com o terminal em cima e o pino embaixo
  ferro(() => { const dente = (v, h, l) => { const q = (dv, x, y) => { const [d, a, p] = em(v + dv, abre(v + dv), 0); return [d - x, a, p - y]; }; casco('tronco', 'dente', [-h, h].flatMap((s) => [q(s, 0, -4), q(s, 0, 1.5), q(s * 0.8, l, -4), q(s * 0.8, l, 1)]), ABA, par); }; dente(306, 4.5, 4); for (let v = 315; v < 494; v += 7.4) dente(v, 2.5, 5); dente(499, 6, 5); }, 0.66, 0.4);

  // ---------- alças ----------
  { const D = 82, L = [[369, 8], [360, 4], [338, 0], [320, 0], [302, 0], [287, 0], [274, 0], [264, 0]].map(([v, y]) => [v, giroDe(v, D), 262 + (0) * y]), tras = [[257, 66], [252, 82], [250.5, 98], [250.5, 114], [252, 128], [255, 140]], C = [[1427, 178], [1452, 155], [1484, 137], [1524, 124], [1566, 119], [1602, 125]];
    const c3 = (l) => l.map(([v, g]) => dq(em(v, g, 0))), monta = (tag, l, sobe, pinta) => { const Z = c3(l), P = {}, Q = [], N = l.map(([v, g]) => { const a = dq(em(v - 2, g)), b = dq(em(v + 2, g)), c = dq(em(v, g - 3)), d = dq(em(v, g + 3)), n = b.sub(a).cross(d.sub(c)).normalize(), fora = Z[0] && dq(em(v, g, 6)).sub(dq(em(v, g, 0))).add(V(0, v < 262 ? 0.02 : 0, 0)); return n.dot(fora) < 0 ? n.negate() : n; });
      Z.forEach((z, i) => { const t = Z[Math.min(i + 1, Z.length - 1)].clone().sub(Z[Math.max(0, i - 1)]).normalize(), s = N[i].clone().cross(t).normalize(); [-1, 0, 1].forEach((u, j) => { const ponta = tag === 'alcaF' && !i && !u ? -9 : 0; const q = z.clone().addScaledVector(s, u * 11.5 / ESC).addScaledVector(N[i], (sobe - (u ? 1.5 : 0)) / ESC).addScaledVector(t, ponta / ESC); P[`${tag}${i}_${j}`] = px(q.add(V(CX, 0, 0))); }); });
      for (let i = 1; i < l.length; i++) for (let j = 1; j < 3; j++) Q.push([`${tag}${i - 1}_${j - 1}`, `${tag}${i - 1}_${j}`, `${tag}${i}_${j}`, `${tag}${i}_${j - 1}`]);
      nova(tag === 'alcaF' ? 'ccorreia' : 'cpassante', () => { tinta(M.pano, 0.5); couro(tag, P, Q, 6, ABA, [60, 330, 1345], { pinta: (n) => { const [, i, j] = /(\d+)_(\d)$/.exec(n); return pinta(+i, +j); } }); }); return { Z, N }; };
    const YF = [358, 342, 303, 268, 236, 205, 180, 152], frente = monta('alcaF', L, 6, (i, j) => { const q = folha(lerp(512, 467, j / 2), YF[i] + (!i && j === 1 ? 11 : 0)); return { F: q, E: q }; });
    monta('alcaE', [L.at(-1), ...tras], 6, (i, j) => { const A = [[1412, 195], ...C], a = A[Math.max(0, i - 1)], b = A[Math.min(A.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], s = (1 - j) * 8; const q = folha(A[i][0] + n[0] * s, A[i][1] + n[1] * s); return { F: q, E: q }; }); void frente;
    // a fivela: quatro barras de metal e o pino
    ferro(() => { const q = (x, v, h) => em(v, giroDe(v, D + x), h), volta = (w, h, c) => [[-w + c, -h], [w - c, -h], [w, -h + c], [w, h - c], [w - c, h], [-w + c, h], [-w, h - c], [-w, -h + c]].map(([x, y]) => [x, 322 + y]), anel = [[18.5, 17, 5, 4], [18, 16.5, 4.6, 13], [13.2, 11.7, 2.6, 13], [12.6, 11, 2.4, 4]].map(([w, h, c, x]) => volta(w, h, c).map(([d, v]) => dq(q(d, v, x)))); loft('tronco', 'fivela', anel.map((l) => [l, PEITO]), { ...par, cinta: true }); casco('tronco', 'pino', [[-1.8, 308], [1.8, 308], [-1.2, 318], [1.2, 318]].flatMap(([x, v]) => [q(x, v, 7), q(x * 0.6, v, 13)]), PEITO, par); }, 0.74, 0.34); }

  // ---------- bolsos ----------
  // a vista inclinada de cada bolso, um filete em relevo
  { const [A, B] = [[74, 424, 470, 489], [104, 458, 534, 581]], P = {}, Q = [], onde = {}, n = 4; for (let i = 0; i <= n; i++) for (let j = 0; j < 3; j++) { const s = i / n, u = j - 1, d = lerp(A[0], B[0], s) + 5.6 * u, v = lerp(A[1], B[1], s) - 4.4 * u, k_ = `b${i}_${j}`; P[k_] = em(v, giroDe(v, d), 3.4 - Math.abs(u)); onde[k_] = { F: folha(lerp(A[2], B[2], s) + 7 * u, lerp(A[3], B[3], s) - 5 * u) }; if (i && j) Q.push([`b${i - 1}_${j - 1}`, `b${i - 1}_${j}`, k_, `b${i}_${j - 1}`]); }
    nova('cfilete', () => { tinta(M.pano, 0.5); couro('filete', P, Q, 5, ABA, [60, 430, 1345], { pinta: (n_) => onde[n_] }); }); }
}
