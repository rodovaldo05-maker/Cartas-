// A FORMA da cabeça de Kaelen, esculpida em cima das duas folhas de pele clara: crânio, rosto, orelhas e pescoço da careca (kaelen-careca-forma.webp) e o cabelo da outra (kaelen-cabeca-forma.webp).
// Um ponto é [d, y, X] em pixels do estudo: d a partir do meio do rosto (positivo = lado esquerdo dele), y para baixo na vista de frente, X na vista de lado (maior = mais à frente).
import * as T from 'three';
const { clamp, lerp } = T.MathUtils, V = (x, y, z) => new T.Vector3(x, y, z), sm = (x, a, b) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** Curva suave (monótona) por uma tabela [y, a, b, …]. */
const tab = (l) => { const n = l.length, K = l[0].length - 1, M = []; for (let k = 1; k <= K; k++) { const s = l.slice(1).map((b, i) => (b[k] - l[i][k]) / (b[0] - l[i][0])), m = [s[0], ...s.slice(1).map((x, i) => (s[i] * x <= 0 ? 0 : 2 / (1 / s[i] + 1 / x))), s.at(-1)]; M[k] = m; }
  return (y, k = 1) => { if (y <= l[0][0]) return l[0][k]; if (y >= l[n - 1][0]) return l[n - 1][k]; let i = 0; while (y > l[i + 1][0]) i++; const h = l[i + 1][0] - l[i][0], t = (y - l[i][0]) / h, a = t * t, b = a * t; return (2 * b - 3 * a + 1) * l[i][k] + (b - 2 * a + t) * h * M[k][i] + (3 * a - 2 * b) * l[i + 1][k] + (b - a) * h * M[k][i + 1]; }; };
export const v3 = ([d, y, X]) => V(d, -y, X); // eixos do mundo: x para o lado esquerdo dele, y para cima, z para a frente

// ==================== CRÂNIO E ROSTO ====================
const MEIO = 2258, TOPO = 444;
// tirados do contorno da folha, por dentro da tinta: meia largura (frente), e frente e costas (lado, já na altura da vista de frente)
const LARGO = tab([[TOPO, 6], [445, 15], [447, 27], [451, 42], [456, 56], [464, 74], [472, 87], [480, 98], [488, 106], [496, 113], [512, 124], [528, 130], [544, 135], [560, 138], [592, 138], [608, 136], [624, 133], [648, 130], [672, 127], [696, 123], [716, 119], [733, 116]]);
const FRENTE = tab([[TOPO, 2288], [445, 2300], [447, 2318], [451, 2336], [456, 2349], [464, 2363], [472, 2376], [480, 2386], [488, 2394], [504, 2408], [520, 2418], [536, 2426], [560, 2434], [592, 2440], [620, 2441], [645, 2440], [665, 2434], [682, 2429], [705, 2427], [733, 2425], [757, 2424], [782, 2421], [804, 2416], [826, 2415], [840, 2416], [851, 2413], [858, 2406]]);
const COSTAS = tab([[TOPO, 2272], [445, 2258], [447, 2237], [451, 2222], [456, 2210], [464, 2196], [472, 2184], [480, 2175], [496, 2160], [512, 2149], [528, 2140], [560, 2128], [592, 2122], [624, 2122], [648, 2126], [672, 2133], [700, 2144], [724, 2154], [745, 2158]]);
const CURVA = tab([[TOPO, 2], [500, 2.1], [580, 2.15], [640, 2.08], [700, 2.12], [733, 2.1]]);
/** A mandíbula, do queixo à orelha: [quanto da meia largura, d, y, X]. O queixo é chato, a linha sobe reta e dobra de uma vez no canto, embaixo da orelha. */
export const MAXILAR = tab([[0, 0, 855, 2409], [0.1, 17, 854.5, 2408], [0.19, 31, 850, 2399], [0.3, 46, 837, 2378], [0.45, 65, 819, 2344], [0.6, 83, 802, 2312], [0.74, 99, 787, 2284], [0.86, 111, 773, 2263], [0.94, 116, 757, 2255], [1, 117.5, 735, 2252]]);
const Y0 = 733, yJaw = (d) => { let a = 0, b = 1; for (let i = 0; i < 20; i++) { const m = (a + b) / 2; if (MAXILAR(m, 1) < d) a = m; else b = m; } return MAXILAR(a, 2); }, dJaw = (y) => { let a = 0, b = 1; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (MAXILAR(m, 2) > y) a = m; else b = m; } return a; };
/** O rosto sem feições: superfície X(d, y) da metade da frente. */
export const lisa = (d, y) => { const a = LARGO(y), f = FRENTE(y), p = CURVA(y), k = Math.min(1, Math.abs(d) / a), alto = MEIO + (f - MEIO) * (1 - k ** p) ** (1 / p); if (y < 700) return alto;
  const q = dJaw(Math.max(y, 736)), dj = MAXILAR(q, 1), baixo = f + (MAXILAR(q, 3) - f) * Math.min(1, Math.abs(d) / Math.max(dj, 1)) ** 2.05; return lerp(alto, baixo, sm(y, 700, 738)); };
const NARIZ = tab([[672, 0], [682, 3], [696, 12], [712, 23], [724, 32], [731, 38], [736, 38], [742, 29], [748, 16], [755, 4], [759, 0]]), BASE = tab([[672, 7], [690, 9], [705, 13], [722, 19], [735, 24], [745, 23], [754, 18], [759, 14]]);
const bolha = (d, y, a, b, ra, rb) => { const r = ((d - a) / ra) ** 2 + ((y - b) / rb) ** 2; return r >= 1 ? 0 : (1 - r) ** 2; }, onda = (y, b, r) => Math.exp(-(((y - b) / r) ** 2));
/** A quina da sobrancelha: desce do canto de fora para a ponte do nariz, franzida. */
export const SOBRE = tab([[0, 668], [14, 663], [30, 656], [56, 645], [90, 634], [127, 620], [150, 612]]);
export const feicao = (d, y) => { const a = Math.abs(d); let h = 0;
  if (y > 672 && y < 759) h += NARIZ(y) * clamp((BASE(y) - a) / (BASE(y) - 2.2), 0, 1) ** 0.92;
  h += 6 * bolha(a, y, 18, 741, 10, 12);
  const s = y - SOBRE(a) + 6, dentro = sm(a, 10, 26) * (1 - sm(a, 104, 130)); // a quina avança e a órbita entra logo embaixo dela
  h += sm(a, 4, 20) * (1 - sm(a, 100, 134)) * 7 * (s < 0 ? Math.exp(-((s / 20) ** 2)) : Math.max(0, 1 - s / 5)); h -= dentro * 15 * sm(s, 1, 9) * (1 - sm(s, 30, 58));
  h += 9 * onda(y, 652, 13) * (1 - sm(a, 5, 22)); h -= 5 * bolha(a, y, 16, 646, 4.5, 16); // o franzido entre as sobrancelhas
  const osso = lerp(722, 690, clamp((a - 50) / 66, 0, 1)); // a maçã do rosto: uma quina que sobe do lado do nariz até a orelha, com a bochecha cheia embaixo dela
  h += sm(a, 34, 58) * (1 - sm(a, 112, 134)) * (y < osso ? 9 * onda(y, osso, 17) : 9 * onda(y, osso, 13) + 2.5 * onda(y, osso + 48, 26));
  if (y > 730) { const j = yJaw(a) - y; h += 8 * Math.exp(-(((j - 9) / 11) ** 2)) * sm(a, 26, 44) * (1 - sm(a, 98, 114)); } // a beira do osso avança: é ela que separa o rosto do pescoço
  h += 9 * bolha(a, y, 0, 836, 25, 21) + 6 * bolha(a, y, 17, 841, 15, 15) - 4 * bolha(a, y, 40, 820, 13, 20); // o queixo: a almofada, os dois cantos e o vinco de cada lado
  const boca = Math.max(0, 1 - (a / 44) ** 2) ** 0.7; h += boca * (8 * onda(y, 773, 7) - 5 * onda(y, 782, 3.4) + 7 * onda(y, 793, 6.5) - 4 * onda(y, 808, 7));
  return h; };
export const naPele = (d, y, h = 0) => [d, y, lisa(d, y) + feicao(d, y) + h];

const COL = [0, 0.02, 0.05, 0.085, 0.125, 0.17, 0.215, 0.27, 0.33, 0.4, 0.48, 0.56, 0.64, 0.72, 0.8, 0.875, 0.94, 0.98, 1], ATRAS = [12, 26, 41, 57, 73, 90], ALT = [444.6, 446.5, 450, 455, 462, 471, 482, 495, 510, 528, 548, 570, 592, 610, 622, 631, 639, 646, 652, 658, 664, 670, 677, 685, 694, 704, 714, 723, 730], BX = [0.03, 0.07, 0.11, 0.15, 0.2, 0.245, 0.3, 0.36, 0.41, 0.46, 0.52, 0.58, 0.66, 0.76, 0.87, 0.95, 1];
/** Cria uma malha: pontos por nome, com normal suave até `quina` graus. */
export class Malha {
  constructor(nome, cor) { this.nome = nome; this.cor = cor; this.P = []; this.UV = []; this.F = []; this.osso = []; this.N = null; }
  v(p, uv = [0, 0], osso = null) { this.P.push(v3(p)); this.UV.push(uv); this.osso.push(osso); return this.P.length - 1; }
  t(a, b, c) { this.F.push([a, b, c]); } q(a, b, c, d) { if (this.P[a].distanceTo(this.P[c]) <= this.P[b].distanceTo(this.P[d])) { this.t(a, b, c); this.t(a, c, d); } else { this.t(a, b, d); this.t(b, c, d); } }
  /** Normais por canto. `quina`: acima deste ângulo a aresta fica viva. `puxa(p)` → [normal, quanto]: normal emprestada do volume. */
  normais(quina = 60, puxa = null) { const nf = this.F.map(([a, b, c]) => this.P[b].clone().sub(this.P[a]).cross(this.P[c].clone().sub(this.P[a]))), por = new Map(), k = (i) => { const p = this.P[i]; return `${Math.round(p.x * 50)},${Math.round(p.y * 50)},${Math.round(p.z * 50)}`; }, lim = Math.cos(quina * Math.PI / 180);
    this.F.forEach((f, i) => f.forEach((v) => { const c = k(v); if (!por.has(c)) por.set(c, []); por.get(c).push(nf[i]); }));
    this.N = this.F.map((f, i) => { const u = nf[i].clone().normalize(); return f.map((v) => { const n = V(0, 0, 0); for (const m of por.get(k(v))) if (m.lengthSq() > 1e-9 && m.dot(u) / m.length() > lim) n.add(m); n.normalize(); if (puxa) { const [q, w] = puxa(this.P[v]); n.lerp(q, w).normalize(); } return n; }); }); return this; }
}
export function cabeca() {
  const M = new Malha('pele', '#e9b080'), n = COL.length - 1, nA = ATRAS.length, N = n + nA, linhas = ALT.length + BX.length, id = {};
  const ponto = (c, j) => { const v = Math.abs(c), l = Math.sign(c) || 1, alto = j < ALT.length, y0 = alto ? ALT[j] : Y0, s = alto ? 0 : BX[j - ALT.length];
    if (v <= n) { const q = COL[v]; let d = LARGO(y0) * q, y = y0; if (!alto) { y = lerp(Y0, Math.max(Y0 + s, MAXILAR(q, 2)), s); d = lerp(d, MAXILAR(q, 1), s); } const X = v === n ? (alto ? MEIO : lerp(MEIO, MAXILAR(1, 3), s)) : s === 1 ? MAXILAR(q, 3) : lisa(d, y) + feicao(d, y); return [l * d, y, X]; }
    const g = ATRAS[v - n - 1] * Math.PI / 180, y = lerp(y0, 746, s * Math.min(1, (v - n) / 2 + 0.3)), a = lerp(LARGO(y), 97, sm(y, 690, 744) * sm(v - n, 0, 3)); return [l * a * (v === N ? 0 : Math.cos(g) ** 0.92), y, MEIO + (COSTAS(y) - MEIO) * Math.sin(g) ** 0.96]; };
  /** Onde cada ponto cai na carta do rosto: o ângulo em volta, com mais espaço para a frente, e a altura. */
  const carta = (p, extra = 0, seg = 0) => { const a = seg || Math.atan2(p[0], p[2] - 2215) / Math.PI, u = Math.abs(a) < 0.34 ? a / 0.34 * 0.64 : Math.sign(a) * (0.64 + (Math.abs(a) - 0.34) / 0.66 * 0.36); return [0.5 + 0.5 * u, (p[1] - 440 + extra) / 450]; };
  const cols = Array.from({ length: 2 * N }, (_, i) => i - N + 1), at = (c, j) => id[c + '_' + j];
  for (const c of [-N, ...cols]) for (let j = 0; j < linhas; j++) { const p = ponto(c === -N ? N : c, j); id[c + '_' + j] = M.v(p, carta(p, 0, Math.abs(c) === N ? Math.sign(c) : 0)); }
  for (const c of cols) { const a = c - 1; M.t(M.v([0, TOPO - 0.2, 2280], [(M.UV[at(a, 0)][0] + M.UV[at(c, 0)][0]) / 2, 0]), at(a, 0), at(c, 0)); for (let j = 0; j + 1 < linhas; j++) M.q(at(a, j), at(a, j + 1), at(c, j + 1), at(c, j)); }
  // por baixo do queixo: a pele sobe esticada do osso até dentro do pescoço, sem papada
  const cs = cols.filter((c) => Math.abs(c) <= n), r1 = cs.map((c) => { const p = ponto(c, linhas - 1); return M.v([p[0] * 0.86, p[1] - 7, lerp(p[2], 2262, 0.24)], carta(p, 15)); }), r2 = cs.map((c) => { const p = ponto(c, linhas - 1); return M.v([p[0] * 0.6, p[1] - 30, lerp(p[2], 2262, 0.78)], carta(p, 38)); });
  cs.slice(1).forEach((c, i) => { M.q(at(cs[i], linhas - 1), r1[i], r1[i + 1], at(c, linhas - 1)); M.q(r1[i], r2[i], r2[i + 1], r1[i + 1]); });
  return M.normais(48);
}
// ==================== PESCOÇO ====================
const PESC = [[690, 84, 2290, 2150], [735, 95, 2298, 2158], [775, 95, 2300, 2158], [805, 95, 2302, 2154], [832, 97, 2302, 2146], [856, 104, 2300, 2132], [880, 132, 2300, 2110], [905, 162, 2286, 2070], [945, 192, 2280, 2036], [990, 212, 2280, 2014]];
export function pescoco() { const M = new Malha('pescoco', '#e9b080'), n = 36, R = PESC.map(([y, a, f, b]) => Array.from({ length: n + 1 }, (_, i) => { const g = (i / n * 2 - 1) * Math.PI, c = Math.cos(g), s = i % n ? Math.sin(g) : 0, m = (f + b) / 2, d = a * Math.sign(s) * Math.abs(s) ** 0.9, q = Math.abs(d), vale = c > 0 && y > 790 ? (1 - sm(y, 858, 882)) * (-9 * onda(q, 0, 16) * sm(y, 790, 850) + 7 * onda(q, lerp(74, 26, sm(y, 770, 890)), 13)) : 0; return M.v([d, y, m + (f - m) * c + vale], [i / n, (y - 690) / 215]); }));
  for (let j = 0; j + 1 < R.length; j++) for (let i = 0; i < n; i++) M.q(R[j][i], R[j + 1][i], R[j + 1][i + 1], R[j][i + 1]); return M.normais(60); }
// ==================== ORELHAS ====================
export function orelhas() { const M = new Malha('orelha', '#e9b080');
  // contorno de fora: [d, y, X] juntando a vista de frente (d) e a de lado (X)
  const C = [[131, 662, 2250], [137, 641, 2246], [147, 625, 2236], [156, 619, 2223], [163, 625, 2209], [166, 642, 2199], [165, 662, 2196], [160, 682, 2200], [151, 699, 2210], [139, 713, 2224], [126, 722, 2237], [114, 722, 2248], [110, 708, 2252], [116, 690, 2252], [124, 676, 2252]];
  const conca = [128, 676, 2232]; for (const s of [1, -1]) { const n = C.length, G = (l, j) => l.map((p, i) => M.v([s * p[0], p[1], p[2]], [i / (l.length - 1), j / 8])), em = (k, fora) => C.map((p, i) => { const q = p.map((x, j) => lerp(conca[j], x, k)), aba = sm(i, 0, 2) * (1 - sm(i, 9, 12)); return [q[0] + fora * (0.35 + 0.65 * aba) * 0.8, q[1], q[2] + fora * 0.35 * aba]; });
    const cs = [em(0.93, -15), em(1, -5), em(0.98, 3), em(0.86, 4), em(0.77, -3), em(0.66, -5)].map((l, j) => G(l, j + 1)); // costas, beira, dobra de fora, por dentro dela e o sulco
    // a dobra de dentro (antélice) e a concha funda
    const an = G(C.map((p, i) => { const q = p.map((x, j) => lerp(conca[j], x, 0.5)); return [q[0] + 4 * sm(i, 2, 5) * (1 - sm(i, 9, 12)), q[1] + 2, q[2]]; }), 7), fu = G(C.map((p) => { const q = p.map((x, j) => lerp(conca[j], x, 0.3)); return [q[0] - 9, q[1] + 3, q[2] + 2]; }), 8), c = M.v([s * (conca[0] - 12), conca[1] + 4, conca[2] + 3], [0.5, 1]); const A = [...cs, an, fu];
    for (let j = 0; j + 1 < A.length; j++) for (let i = 0; i < n; i++) { const k = (i + 1) % n; s < 0 ? M.q(A[j][i], A[j][k], A[j + 1][k], A[j + 1][i]) : M.q(A[j][k], A[j][i], A[j + 1][i], A[j + 1][k]); }
    for (let i = 0; i < n; i++) { const k = (i + 1) % n; s < 0 ? M.t(fu[i], fu[k], c) : M.t(fu[k], fu[i], c); }
    const t = M.v([s * 112, 672, 2222], [0.5, 0]); for (let i = 0; i < n; i++) { const k = (i + 1) % n; s < 0 ? M.t(cs[0][k], cs[0][i], t) : M.t(cs[0][i], cs[0][k], t); } }
  return M.normais(62); }
// ==================== OLHOS ====================
export const OLHO = [[29, 677], [40, 663], [54, 651], [70, 643.5], [90, 640], [111, 639], [106, 652], [97, 664], [87, 673], [74, 677.5], [52, 678.5]], MIOLO = [72, 662];
export function olhos() { const M = new Malha('olho', '#fff000'); for (const s of [1, -1]) { const n = OLHO.length, em = (k, h) => OLHO.map(([d, y]) => { const a = lerp(MIOLO[0], d, k), b = lerp(MIOLO[1], y, k); return M.v([s * a, b, Math.max(naPele(a, Math.max(b, SOBRE(a) + 5))[2], naPele(a, b)[2] - 3) + h], [k, 0]); }), a = em(1, 2), b = em(0.7, 4), c = em(0.35, 5), o = M.v([s * MIOLO[0], MIOLO[1], naPele(...MIOLO)[2] + 5], [0, 0]);
  for (let i = 0; i < n; i++) { const k = (i + 1) % n; for (const [x, y] of [[a, b], [b, c]]) s > 0 ? M.q(x[k], x[i], y[i], y[k]) : M.q(x[i], x[k], y[k], y[i]); s > 0 ? M.t(c[k], c[i], o) : M.t(c[i], c[k], o); } } return M.normais(80); }

// ==================== CABELO ====================
/** O volume por baixo das mechas: [y, desvio do meio, meia largura, frente, costas]. */
const VOL = tab([[376, 4, 20, 2300, 2240], [381, 2, 60, 2335, 2205], [394, -4, 98, 2372, 2172], [415, -7, 126, 2404, 2142], [440, -6, 148, 2430, 2116], [470, -5, 163, 2446, 2098], [500, -4, 171, 2454, 2088], [530, -3, 174, 2454, 2082], [556, -2, 174, 2440, 2080], [575, -1, 171, 2414, 2082], [594, 0, 165, 2370, 2088], [612, 0, 156, 2320, 2096], [630, 0, 146, 2290, 2106]]);
const EXPO = 2.25, meioV = (y) => { const f = Math.max(VOL(y, 3), 2380), b = VOL(y, 4); return (f + b) / 2; };
/** Ponto do volume dado o que se vê de frente (d, y), de costas ou de lado (X, y). */
const volF = (d, y) => { const c = VOL(y, 1), a = VOL(y, 2), m = meioV(y), r = Math.max(VOL(y, 3), 2380) - m, k = Math.min(0.995, Math.abs(d - c) / a); return m + r * (1 - k ** EXPO) ** (1 / EXPO); }, volT = (d, y) => { const c = VOL(y, 1), a = VOL(y, 2), m = meioV(y), r = m - VOL(y, 4), k = Math.min(0.995, Math.abs(d - c) / a); return m - r * (1 - k ** EXPO) ** (1 / EXPO); };
const volE = (X, y, l) => { const c = VOL(y, 1), a = VOL(y, 2), m = meioV(y), r = X > m ? Math.max(VOL(y, 3), 2380) - m : m - VOL(y, 4), k = Math.min(0.995, Math.abs(X - m) / r); return c + l * a * (1 - k ** EXPO) ** (1 / EXPO); };
/** Normal do volume num ponto qualquer: um elipsoide que envolve o cabelo. */
export const normalV = (p) => V((p.x + 3) / 178 ** 2, (p.y + 545) / 172 ** 2, (p.z - 2272) / 196 ** 2).normalize();
/** O volume escuro por baixo das pontas. */
export function casco() { const M = new Malha('casco', '#1c100c'), n = 40, ys = [470, 500, 530, 556, 575, 594, 612, 630], R = ys.map((y) => Array.from({ length: n + 1 }, (_, i) => { const g = (i % n) / n * 2 * Math.PI, c = Math.cos(g), s = Math.sin(g), m = Math.min(meioV(y), VOL(y, 3) - 30), e = 2 / EXPO, k = 0.93; return M.v([VOL(y, 1) + k * VOL(y, 2) * Math.sign(s) * Math.abs(s) ** e, y, m + k * (c > 0 ? VOL(y, 3) - m : m - VOL(y, 4)) * Math.sign(c) * Math.abs(c) ** e], [i / n, (y - 376) / 254]); }));
  for (let i = 0; i < n; i++) for (let j = 0; j + 1 < R.length; j++) M.q(R[j][i], R[j + 1][i], R[j + 1][i + 1], R[j][i + 1]); return M.normais(80); }
/** Raio do volume numa direção saída do meio da cabeça. */
const MIO = V(-2, -556, 2268), dentroV = (p) => { const y = -p.y; if (y < 376.5) return false; const m = meioV(y), r = p.z > m ? Math.max(VOL(y, 3), 2380) - m : m - VOL(y, 4); return Math.abs((p.x - VOL(y, 1)) / VOL(y, 2)) ** EXPO + Math.abs((p.z - m) / r) ** EXPO < 1; };
const raioV = (u) => { let a = 60, b = 260; for (let i = 0; i < 22; i++) { const m = (a + b) / 2; dentroV(MIO.clone().addScaledVector(u, m)) ? a = m : b = m; } return a; };
/** O cabelo que cobre a cabeça: gomos que nascem na risca e no redemoinho, descem colados no volume e terminam cada um na sua ponta. Uma superfície só, com vinco entre os gomos.
 *  Cada gomo: [X em que nasce na risca, ângulo da ponta em volta da cabeça (0 = frente, 90 = lado esquerdo dele), altura da ponta, para onde a ponta foge (graus), osso]. */
const GOMOS = [[2400, 14, 575, 0, 'CabeloE1'], [2392, 34, 590, 4, 'CabeloD1'], [2380, 52, 632, 5, 'CabeloD1'], [2362, 68, 664, 6, 'CabeloD1'], [2340, 84, 670, 7, 'CabeloD1'], [2312, 101, 618, 10, 'CabeloD1'], [2280, 117, 604, 11, 'CabeloD1'], [2240, 131, 628, 8, 'CabeloF1'],
  [2212, 146, 634, 6, 'CabeloF1'], [2200, 159, 622, 5, 'CabeloF1'], [2196, 171, 644, 5, 'CabeloF1'], [2196, 182, 620, 0, 'CabeloF1'], [2197, 193, 646, -4, 'CabeloF1'], [2200, 206, 630, -5, 'CabeloF1'], [2208, 220, 646, -6, 'CabeloF1'],
  [2222, 235, 626, -7, 'CabeloF1'], [2246, 250, 606, -8, 'CabeloC1'], [2272, 265, 640, -6, 'CabeloC1'], [2300, 280, 668, -5, 'CabeloC1'], [2326, 296, 650, 0, 'CabeloC1'], [2350, 312, 622, 0, 'CabeloC1'], [2372, 328, 590, 0, 'CabeloE1'], [2390, 344, 570, 0, 'CabeloE1'], [2400, 358, 560, 0, 'CabeloE1']];
function gomos(M) {
  const n = GOMOS.length, G = Math.PI / 180, nasce = (X) => V(70, -440, X).sub(MIO).normalize(), chega = (a, y) => { const u = V(Math.sin(a * G), 0, Math.cos(a * G)), p = MIO.clone(); let l = 0, h = 260; for (let i = 0; i < 24; i++) { const m = (l + h) / 2, q = V(p.x + u.x * m, -Math.min(y, 629), p.z + u.z * m); dentroV(q) ? l = m : h = m; } return V(u.x * l, -y - MIO.y, u.z * l); };
  const T_ = [0, 0.05, 0.11, 0.18, 0.27, 0.37, 0.48, 0.59, 0.69, 0.78, 0.86, 0.93, 1], FR = [0, 0.2, 0.5, 0.8];
  const meio = GOMOS.map((g, i) => { const h = GOMOS[(i + 1) % n], a = g[1], b = h[1] + (h[1] < a ? 360 : 0); return { X: (g[0] + h[0]) / 2, a: (a + b) / 2, y: Math.min(g[2], h[2]) - (i > 18 || i < 2 ? 16 : 44 + 8 * ((i * 7) % 3)), foge: (g[3] + h[3]) / 2 }; });
  const linha = (i, f) => { const g = GOMOS[i], e = meio[(i + n - 1) % n], d = meio[i], lado = f < 0.5 ? e : d, k = Math.abs(f - 0.5) * 2, q = 1 - k, aL = lado.a + (f < 0.5 && lado.a > g[1] ? -360 : 0) + (f >= 0.5 && lado.a < g[1] ? 360 : 0); return { X: lerp(g[0], lado.X, k), a: lerp(g[1], aL, k), y: lerp(g[2], lado.y, k ** 0.8), foge: lerp(g[3], lado.foge, k), q }; };
  const pt = (L, t, dentro = 0) => { const a = nasce(L.X), b = chega(L.a - L.foge + L.foge * 2.2 * sm(t, 0.55, 1), L.y), rb = b.length(), u = b.clone().normalize(), w = Math.acos(clamp(a.dot(u), -1, 1)), s = Math.sin(w), dir = a.multiplyScalar(Math.sin((1 - t) * w) / s).addScaledVector(u, Math.sin(t * w) / s).normalize(), rv = lerp(raioV(dir), rb, sm(t, 0.86, 1));
    const vinco = Math.sqrt(Math.max(0, L.q)), h = -30 * (1 - sm(t, 0, 0.24)) + (vinco - 0.45) * lerp(2.5, 11, sm(t, 0.2, 0.65)) + 3 * sm(t, 0.3, 0.7); const p = MIO.clone().addScaledVector(dir, rv + h - dentro); return [p.x, -p.y, p.z]; };
  const cols = []; for (let i = 0; i < n; i++) for (const f of FR) { const L = linha(i, f), o = GOMOS[i][4]; const pos = T_.map((t) => pt(L, t)); pos.push(pt(L, 0.93, 13)); cols.push({ i, f, pos, o }); }
  const N = cols.length, ids = (c, i, f) => c.pos.map((p, j) => M.v(p, [0.08 + f * 0.84, j < T_.length ? T_[j] : 0.98, i % 4], [c.o, 0.45 * sm(T_[Math.min(j, T_.length - 1)], 0.55, 1)]));
  for (let i = 0; i < n; i++) { const c = [...FR.map((f, k) => ids(cols[i * 4 + k], i, f)), ids(cols[(i * 4 + 4) % N], i, 1)]; for (let k = 0; k < 4; k++) for (let j = 0; j < T_.length; j++) M.q(c[k][j], c[k][j + 1], c[k + 1][j + 1], c[k + 1][j]); }
}

/** A nuca raspada: rente à pele, das orelhas ao bico no meio, com dentes. */
export function nuca() { const M = new Malha('nuca', '#1f120e'); const B = [[0, 851], [14, 826], [28, 799], [33, 824], [50, 803], [66, 776], [79, 801], [90, 768], [101, 734], [112, 708], [122, 690], [131, 668]], C = [...B.slice(1).reverse().map(([d, y]) => [-d, y]), ...B], nv = 9;
  const pele = (d, y, h) => { const r = sm(y, 692, 746), a = lerp(LARGO(y), 97, r), b = lerp(COSTAS(y), y < 805 ? 2158 : lerp(2154, 2132, sm(y, 805, 856)), r), m = lerp(MEIO, 2229, r), x = Math.min(0.985, Math.abs(d) / a), z = Math.sqrt(1 - x * x), D = Math.sign(d); return [d + h * x * D, y, m - (m - b) * z - h * z]; };
  const G = C.map(([d, y1]) => Array.from({ length: nv + 1 }, (_, j) => { const t = j / nv, y = lerp(596, y1, t), dd = lerp(Math.sign(d) * Math.min(Math.abs(d) * 1.12, 133), d, sm(t, 0, 0.8)); return M.v(pele(dd, y, lerp(9, 4, t)), [0.5 + dd / 270, (y - 590) / 265]); }));
  for (let i = 0; i + 1 < C.length; i++) for (let j = 0; j < nv; j++) M.q(G[i][j], G[i + 1][j], G[i + 1][j + 1], G[i][j + 1]); return M.normais(80); }

/** Uma mecha: lâmina de quina viva dos lados, lisa por cima, da raiz à ponta. `l`: [d, y, X, meia largura]. */
let vez = 0;
function mecha(M, l, { g = 0.34, N = 0, n: olha = null, vira = null, osso = null, forca = 0.9, tom = vez++ % 4, raiz = 24, alto = 0, ini = 0.16, sobre = false } = {}) {
  const c = new T.CatmullRomCurve3(l.map(v3), false, 'centripetal'), m = l.length - 1, W = tab(l.map((q, i) => [i / m, q[3] * (i === m - 1 ? 0.78 : i === 0 ? 1.25 : 1.06)])), Nm = N || Math.max(7, Math.round(c.getLength() / 22)); let ant = null; const R = [];
  // o parâmetro de cada ponto dado, para a largura cair onde foi medida
  const marcas = l.map((_, i) => i / m);
  for (let i = 0; i <= Nm; i++) { const f = i / Nm, u = lerp(ini, 1, f), p = c.getPoint(u), t = c.getTangent(u), n = olha ? V(olha[0], -olha[1], olha[2]).normalize() : normalV(p); if (vira) n.lerp(V(vira[0], -vira[1], vira[2]).normalize(), sm(u, 0.15, 0.75)); n.addScaledVector(t, -n.dot(t)).normalize(); const S = t.clone().cross(n).normalize(), w = Math.max(0, W(u)) * sm(f, sobre ? -0.12 : -0.16, sobre ? 0.45 : 0.34) * (u > 1 - 1e-6 ? 0 : 1);
    p.addScaledVector(n, alto * Math.sin(Math.min(1, u * 2.2) * Math.PI / 2) - raiz * (1 - sm(f, 0, 0.36))); const e = osso ? [osso, forca * sm(u, 0.25, 1)] : null, v = (x, z, uu) => { const q = p.clone().addScaledVector(S, x * w).addScaledVector(n, z * w * g); return M.v([q.x, -q.y, q.z], [uu, sobre ? lerp(0.5, 1, f) : u, tom], e); };
    R.push(i === Nm ? [v(0, 0, 0.5)] : [v(1, 0, 0), v(0.62, 0.72, 0.19), v(0, 1, 0.5), v(-0.62, 0.72, 0.81), v(-1, 0, 1), v(0, -0.55, 0.5)]); }
  for (let i = 0; i < Nm; i++) { const a = R[i], b = R[i + 1]; for (let k = 0; k < 6; k++) { const j = (k + 1) % 6; b.length === 1 ? M.t(a[k], b[0], a[j]) : M.q(a[k], b[k], b[j], a[j]); } } void ant; void marcas;
  for (let k = 1; k + 1 < 6; k++) M.t(R[0][0], R[0][k], R[0][k + 1]);
}
export function cabelo() { vez = 0; const M = new Malha('cabelo', '#4b2e25');
  const F = (l, h, o) => mecha(M, l.map(([d, y, w, X, e = 0]) => [d, y, (X ?? volF(d, y) + h) + e, w]), o), T_ = (l, h, o) => mecha(M, l.map(([x, y, w, e = 0]) => [-x, y, volT(-x, y) - h - e, w]), o), E = (l, h, o, s = 1) => mecha(M, l.map(([X, y, w, e = 0]) => { const d = volE(X, y, s); return [d + s * (h + e), y, X, w]; }), o);
  const A = 'CabeloA1', B = 'CabeloB1', C = 'CabeloC1', D = 'CabeloD1', Q = 'CabeloE1', K = 'CabeloF1';
  gomos(M);
  // as que furam o contorno de perfil
  mecha(M, [[60, 428, 2150, 16], [56, 456, 2116, 27], [50, 486, 2092, 20], [43, 512, 2064, 0]], { osso: K, g: 0.3, ini: 0, raiz: 12 }); mecha(M, [[26, 452, 2126, 16], [18, 494, 2094, 28], [10, 540, 2074, 23], [2, 566, 2043, 0]], { osso: K, g: 0.3, ini: 0, raiz: 12 }); mecha(M, [[-24, 500, 2100, 16], [-34, 555, 2082, 27], [-34, 604, 2076, 17], [-28, 649, 2076, 0]], { osso: K, g: 0.4, sobre: true, ini: 0.05 });
  // ---- segunda camada dos lados e das costas, por cima dos gomos: a mecha comprida que sai da risca para trás e as que quebram a beira
  E([[2352, 458, 12], [2296, 476, 26], [2232, 516, 24], [2160, 549, 0, 8]], 9, { osso: D, sobre: true }); E([[2262, 520, 14], [2222, 556, 21], [2176, 588, 17], [2130, 614, 0, 4]], 7, { osso: D, sobre: true });
  E([[2262, 500, 14], [2222, 545, 24], [2184, 588, 19], [2140, 612, 0, 6]], 8, { osso: C, sobre: true }, -1); E([[2330, 505, 14], [2300, 560, 25], [2264, 606, 19], [2224, 628, 0, 4]], 8, { osso: C, sobre: true }, -1);
  T_([[-84, 440, 18], [-120, 530, 30], [-128, 590, 23], [-108, 646, 0]], 5, { osso: K, ini: 0.3, sobre: true }); T_([[52, 446, 18], [100, 530, 30], [118, 590, 22], [104, 640, 0]], 5, { osso: K, ini: 0.3, sobre: true });
  // ---- frente, à esquerda da risca
  F([[86, 446, 12], [130, 442, 22, 2286], [168, 470, 23, 2282], [188, 505, 15, 2276], [196, 538, 0, 2270]], 4, { osso: D });
  F([[84, 454, 12], [134, 458, 28], [171, 506, 28, 2318], [186, 553, 18, 2304], [217, 564, 0, 2292]], 6, { osso: D, vira: [0.4, -0.3, 1] });
  F([[80, 464, 12], [128, 484, 30], [160, 540, 31, 2356], [172, 592, 20, 2326], [198, 626, 0, 2304]], 8, { osso: D });
  F([[74, 482, 12], [112, 500, 24], [137, 552, 27, 2424], [135, 612, 20, 2396], [112, 676, 0, 2380]], 12, { osso: Q, forca: 0.4 });
  F([[72, 500, 9], [97, 518, 16], [111, 556, 17, 2464], [108, 592, 11, 2452], [95, 621, 0, 2446]], 12, { osso: Q, forca: 0.4 });
  // ---- frente, à direita dela: em camadas, da de baixo para a de cima
  F([[-120, 505, 18, 2390], [-178, 556, 27, 2338], [-200, 600, 16, 2318], [-198, 630, 0, 2308]], 0, { osso: C }); F([[-100, 480, 18], [-168, 516, 28, 2352], [-206, 552, 17, 2334], [-225, 599, 0, 2318]], 0, { osso: C });
  F([[60, 456, 14, 2300], [-34, 432, 38], [-126, 466, 42, 2392], [-196, 511, 22, 2356], [-253, 496, 0, 2332]], 4, { osso: C, vira: [-0.2, -0.6, 1] });
  F([[64, 420, 16, 2230], [-6, 388, 36, 2290], [-86, 392, 38, 2330], [-150, 421, 27, 2342], [-198, 390, 0, 2330]], 0, { osso: C, vira: [-0.1, -0.8, 0.8], g: 0.4 });
  F([[62, 462, 14, 2330], [-40, 462, 34], [-122, 508, 36, 2408], [-176, 566, 24, 2362], [-214, 612, 0, 2336]], 4, { osso: C });
  F([[64, 470, 14], [-18, 482, 34], [-90, 540, 35, 2424], [-150, 604, 24, 2378], [-194, 645, 0, 2350]], 8, { osso: Q, forca: 0.5 });
  F([[66, 482, 12], [4, 500, 28], [-54, 546, 29, 2472], [-88, 592, 19, 2456], [-104, 636, 0, 2440]], 12, { osso: Q, forca: 0.4 });
  F([[68, 491, 12], [24, 510, 24], [-18, 552, 28, 2486], [-38, 602, 19, 2482], [-40, 648, 0, 2470]], 14, { osso: Q, forca: 0.4 });
  F([[62, 524, 8], [42, 566, 15, 2472], [27, 618, 12, 2468], [21, 668, 0, 2458]], 10, { osso: Q, forca: 0.4 });
  F([[70, 498, 12], [38, 520, 24], [10, 576, 27, 2490], [-6, 636, 20, 2482], [6, 700, 0, 2456]], 16, { osso: Q, forca: 0.4 });
  // as três que avançam sobre a testa no perfil, uma acima da outra
  mecha(M, [[52, 450, 2262, 14], [24, 414, 2330, 27], [-14, 402, 2394, 28], [-58, 406, 2436, 18], [-98, 384, 2466, 0]], { osso: Q, vira: [-0.3, -1, 0.5] });
  mecha(M, [[56, 468, 2330, 14], [22, 450, 2406, 28], [-26, 462, 2462, 29], [-72, 484, 2492, 18], [-116, 465, 2520, 0]], { osso: Q, vira: [-0.3, -0.9, 0.6] });
  mecha(M, [[60, 484, 2384, 12], [30, 486, 2440, 24], [-14, 514, 2480, 24], [-54, 544, 2502, 15], [-88, 532, 2532, 0]], { osso: Q, vira: [-0.3, -0.7, 0.7] });
  // ---- o alto: o topete que enrola, o espeto e o brinco
  mecha(M, [[88, 440, 2180, 16], [70, 392, 2192, 32], [16, 368, 2230, 38], [-44, 366, 2284, 28], [-78, 326, 2322, 0]], { osso: A, ini: 0, raiz: 8, g: 0.6, vira: [0, -0.7, 0.7] });
  mecha(M, [[94, 452, 2162, 14], [110, 408, 2152, 18], [106, 372, 2164, 12], [78, 343, 2193, 0]], { osso: B, ini: 0, raiz: 8, n: [0.5, -0.2, 0.5], g: 0.55 }); mecha(M, [[100, 448, 2160, 12], [122, 428, 2138, 14], [142, 414, 2116, 9], [160, 418, 2094, 0]], { osso: B, ini: 0, raiz: 8, n: [0.3, -1, 0.3], g: 0.55 });
  return M.normais(75, (p) => [normalV(p), 0.55]); }
/** As caixas de cada parte na pintura (scripts/kaelen-tinta.py), em pixels de 1600 × 872, e onde um ponto da carta cai nela. */
export const TINTA = [1600, 872], CAIXA = { pele: [0, 0, 1000, 640], cabelo: [1008, 0, 592, 640], nuca: [0, 648, 360, 224], pescoco: [368, 648, 560, 224], orelha: [936, 648, 256, 224], casco: [1200, 648, 400, 224] };
export const naTinta = (nome, [u, v, tira = 0]) => { const [x, y, w, h] = CAIXA[nome], c = (k, m) => clamp(k, 1.5 / m, 1 - 1.5 / m); return nome === 'cabelo' ? [x + w / 4 * (tira + c(u, w / 4)), y + h * c(v, h)] : [x + w * c(u, w), y + h * c(v, h)]; };
export const tudo = () => [cabeca(), pescoco(), orelhas(), olhos(), casco(), nuca(), cabelo()];
