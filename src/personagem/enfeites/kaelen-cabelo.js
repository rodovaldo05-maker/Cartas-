// Cabelo do Kaelen no guarda-roupa. Os outros cortes são feitos das mechas pintadas do corte da folha (que estão no GLB): cada uma é dobrada sobre um caminho novo e leva a pintura junto. E o que ele põe na cabeça aperta o cabelo, em vez de furar por ele.
// Um ponto da cabeça é [d, y, X] nos pixels do estudo de cabeça, como em scripts/kaelen-forma.mjs: d para o lado esquerdo dele, y para baixo, X para a frente.
import * as T from 'three';
import { V, PI } from './formas.js';

const KC = 0.3245, FUNDO = 2255, lerp = (a, b, t) => a + (b - a) * t, prende = T.MathUtils.clamp, sm = (x, a, b) => { const t = prende((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** Do estudo para a pose T, em metros, e a volta. */
export const C = (d, y, X) => V(0.01 + d * KC / 400, (938 - (y - 685) * KC) / 400, (78 - (2475 - X) * KC) / 400), estudo = (p) => [(p.x - 0.01) * 400 / KC, 685 + (938 - p.y * 400) / KC, 2475 - (78 - p.z * 400) / KC];

// ---------- o que vai na cabeça ----------
const tabela = (l, y) => { let i = 0; while (i < l.length - 2 && y > l[i + 1][0]) i++; const t = prende((y - l[i][0]) / (l[i + 1][0] - l[i][0]), 0, 1); return [1, 2, 3].map((k) => lerp(l[i][k], l[i + 1][k], t)); }, N = 2.35;
/** Ponto de um contorno `perfil` ([y, meia largura, frente, costas]) no ângulo `g` (0 = frente, + = esquerda dele), `sai` pixels para fora. */
export const anel = (perfil, y, g, sai = 0) => { const [a, f, t] = tabela(perfil, y), m = (f + t) / 2, s = Math.sin(g), c = Math.cos(g), e = 2 / N; return [(a + sai) * Math.sign(s) * Math.abs(s) ** e, y, m + ((f - t) / 2 + sai) * Math.sign(c) * Math.abs(c) ** e]; };
const fora = (perfil, [d, y, X]) => { const [a, f, t] = tabela(perfil, y), m = (f + t) / 2; return [((Math.abs(d) / a) ** N + (Math.abs(X - m) / ((f - t) / 2)) ** N) ** (1 / N), m]; };
/** Chapéu: o que está acima da linha `beira(g)` cabe dentro do `perfil`; o que sai por baixo se abre aos poucos. `solta(g)`: quanto o cabelo pode passar para fora ali. */
export const chapeu = (perfil, beira, solta = () => 0) => (q) => {
  const g = Math.atan2(q[0], q[2] - FUNDO), b = beira(g), teto = perfil[0][0] + 16; if (q[1] < 470) q[1] = 470 - (470 - q[1]) * (470 - teto) / 160; const k = sm(q[1], b, b + 62); if (k >= 1) return q;
  const [r, m] = fora(perfil, q), e = lerp(Math.min(1, (0.955 + solta(g)) / r), 1, k); return [q[0] * e, q[1], m + (q[2] - m) * e, k];
};
/** Tira em volta da cabeça, na altura `linha(g)`: o cabelo afunda debaixo dela e volta ao lugar para cima e para baixo; com `atras`, na nuca ele fica baixo daí em diante. */
export const tira = (perfil, linha, meia, volta = 46, atras = false) => (q) => { const g = Math.atan2(q[0], q[2] - FUNDO), k = atras && Math.abs(g) > 2.3 && q[1] > linha(g) ? 1 : 1 - sm(Math.abs(q[1] - linha(g)), meia, meia + volta); if (!k) return q; const [r, m] = fora(perfil, q), e = lerp(1, Math.min(1, 0.97 / r), k); return [q[0] * e, q[1], m + (q[2] - m) * e, 1 - k]; };

// ---------- mexer na malha pintada ----------
/** Refaz normal e contorno depois que os pontos mudaram de lugar. */
function assenta(g) {
  const P = g.attributes.position, I = g.index, N3 = new Float32Array(P.count * 3), S = g.attributes.suave, a = V(), b = V(), c = V(), soma = new Map(), k = (i) => [P.getX(i), P.getY(i), P.getZ(i)].map((x) => Math.round(x * 5e3)).join();
  for (let i = 0; i < I.count; i += 3) { const v = [0, 1, 2].map((e) => I.getX(i + e)); a.fromBufferAttribute(P, v[0]); b.fromBufferAttribute(P, v[1]).sub(a); c.fromBufferAttribute(P, v[2]).sub(a); b.cross(c); for (const j of v) { N3[j * 3] += b.x; N3[j * 3 + 1] += b.y; N3[j * 3 + 2] += b.z; } }
  const n = new T.BufferAttribute(N3, 3); for (let i = 0; i < P.count; i++) { a.fromBufferAttribute(n, i); if (a.lengthSq() < 1e-16) a.set(0, 1, 0); a.normalize(); n.setXYZ(i, a.x, a.y, a.z); const q = k(i); (soma.get(q) || soma.set(q, V()).get(q)).add(a); }
  const s = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { b.copy(soma.get(k(i))).normalize().multiplyScalar(Math.hypot(S.getX(i), S.getY(i), S.getZ(i))); b.toArray(s, i * 3); }
  g.setAttribute('normal', n); g.setAttribute('suave', new T.BufferAttribute(s, 3)); return g;
}
/** A mesma malha com cada ponto levado por `f([d, y, X])`: o cabelo debaixo do que ele usa. */
export function aperta(g, f) { const h = g.clone(), P = h.attributes.position, W = h.attributes.skinWeight; for (let i = 0; i < P.count; i++) { const q = f(estudo(V().fromBufferAttribute(P, i))), p = C(q[0], q[1], q[2]); P.setXYZ(i, p.x, p.y, p.z); if (q[3] < 1) for (let e = 1; e < 4; e++) { const w = W.getComponent(i, e); W.setComponent(i, 0, W.getComponent(i, 0) + w * (1 - q[3])); W.setComponent(i, e, w * q[3]); } } return assenta(h); } // debaixo do pano o fio não treme: o peso volta para a cabeça

/** As mechas do corte da folha, na ordem em que nascem em scripts/kaelen-forma.mjs: os pontos por onde passa o meio de cada uma. */
const M = [
  [[56, 436, 2157], [56, 453, 2121], [52, 478, 2099], [49, 490, 2088], [43, 512, 2064]], [[24, 459, 2136], [19, 488, 2099], [12, 528, 2080], [9, 544, 2070], [2, 566, 2043]], [[-22, 517, 2119], [-33, 554, 2085], [-35, 593, 2077], [-33, 612, 2076], [-28, 649, 2076]],
  [[138, 476, 2320], [170, 485, 2281], [176, 506, 2249], [172, 533, 2197], [166, 549, 2160]], [[154, 540, 2245], [171, 560, 2218], [170, 580, 2188], [150, 598, 2159], [120, 614, 2130]], [[-159, 525, 2246], [-176, 550, 2219], [-174, 578, 2194], [-158, 598, 2168], [-135, 612, 2140]],
  [[-156, 532, 2312], [-174, 564, 2296], [-169, 596, 2274], [-162, 615, 2250], [-158, 628, 2224]], [[102, 528, 2139], [126, 563, 2124], [128, 587, 2125], [118, 623, 2132], [108, 646, 2138]], [[-84, 528, 2121], [-112, 563, 2109], [-118, 587, 2116], [-111, 619, 2127], [-104, 640, 2134]],
  [[96, 455, 2314], [146, 458, 2281], [176, 481, 2280], [190, 510, 2275], [196, 538, 2270]], [[102, 467, 2374], [154, 482, 2336], [178, 530, 2310], [188, 555, 2303], [217, 564, 2292]], [[98, 485, 2396], [145, 513, 2374], [166, 565, 2341], [174, 595, 2324], [198, 626, 2304]],
  [[86, 500, 2415], [126, 528, 2423], [139, 580, 2412], [134, 617, 2394], [112, 676, 2380]], [[75, 515, 2423], [106, 541, 2454], [111, 576, 2459], [108, 593, 2452], [95, 621, 2446]], [[-132, 535, 2348], [-177, 562, 2332], [-197, 589, 2322], [-200, 611, 2314], [-198, 630, 2308]],
  [[-115, 504, 2373], [-177, 524, 2345], [-198, 542, 2338], [-217, 575, 2326], [-225, 599, 2318]], [[-11, 456, 2389], [-80, 448, 2413], [-156, 487, 2377], [-203, 511, 2353], [-253, 496, 2332]], [[13, 419, 2273], [-49, 390, 2313], [-115, 406, 2338], [-155, 420, 2342], [-198, 390, 2330]],
  [[-15, 476, 2406], [-82, 484, 2430], [-146, 531, 2389], [-181, 571, 2358], [-214, 612, 2336]], [[8, 486, 2435], [-52, 507, 2441], [-110, 561, 2410], [-157, 611, 2373], [-194, 645, 2350]], [[22, 500, 2439], [-30, 524, 2468], [-72, 567, 2466], [-90, 596, 2455], [-104, 636, 2440]],
  [[36, 508, 2439], [-5, 536, 2479], [-26, 567, 2487], [-40, 617, 2479], [-40, 648, 2470]], [[42, 549, 2443], [38, 576, 2470], [28, 614, 2469], [25, 632, 2466], [21, 668, 2458]], [[44, 514, 2439], [20, 550, 2478], [0, 604, 2489], [-6, 641, 2480], [6, 700, 2456]],
  [[23, 445, 2311], [6, 411, 2362], [-27, 403, 2409], [-64, 404, 2441], [-98, 384, 2466]], [[19, 472, 2377], [1, 458, 2429], [-46, 474, 2477], [-82, 482, 2498], [-116, 465, 2520]], [[25, 497, 2412], [6, 502, 2462], [-33, 531, 2491], [-57, 544, 2504], [-88, 532, 2532]],
  [[82, 443, 2185], [69, 393, 2193], [16, 368, 2230], [-44, 366, 2284], [-78, 326, 2322]], [[89, 452, 2156], [108, 414, 2151], [109, 381, 2159], [103, 367, 2167], [78, 343, 2193]], [[100, 454, 2155], [119, 431, 2141], [136, 416, 2122], [145, 414, 2113], [160, 418, 2094]],
], MOLDE = { lado: M[10], fina: M[13], larga: M[19], topete: M[27], espeto: M[28] };
const curva = (l) => new T.CatmullRomCurve3(l.map((q) => C(...q)), false, 'centripetal'), miolo = (y) => C(0, prende(y, 440, 620), FUNDO);
/** Eixos de uma mecha ao longo do caminho: `n(u)` diz para onde olha a face larga. */
const trilho = (c, n, M = 24) => { const Q = Array.from({ length: M + 1 }, (_, i) => { const u = i / M, p = c.getPoint(u), t = c.getTangent(u), f = n(u, p); f.addScaledVector(t, -f.dot(t)).normalize(); return { u, p, t, f, s: t.clone().cross(f) }; }); return Q; };
const noTrilho = (Q, u) => { const x = prende(u, 0, 1) * (Q.length - 1), i = Math.min(Q.length - 2, Math.floor(x)), k = x - i, a = Q[i], b = Q[i + 1], m = (e) => a[e].clone().lerp(b[e], k); return { p: m('p'), t: m('t').normalize(), f: m('f').normalize(), s: m('s').normalize() }; };

/** Oficina de cortes: `fonte` é a malha do corte da folha. */
class Corte {
  constructor(fonte, m) {
    this.g = fonte; this.m = m; const P = fonte.attributes.position, I = fonte.index, pai = new Int32Array(P.count).map((_, i) => i), acha = (x) => { while (pai[x] !== x) x = pai[x] = pai[pai[x]]; return x; }, de = new Map();
    for (let i = 0; i < P.count; i++) { const k = [P.getX(i), P.getY(i), P.getZ(i)].map((x) => Math.round(x * 2e4)).join(); if (de.has(k)) pai[acha(i)] = acha(de.get(k)); else de.set(k, i); } for (let i = 0; i < I.count; i += 3) for (const e of [1, 2]) pai[acha(I.getX(i + e))] = acha(I.getX(i));
    const L = new Map(); for (let i = 0; i < I.count; i++) { const v = I.getX(i), r = acha(v), l = L.get(r) || L.set(r, { I: [], v: new Map() }).get(r); if (!l.v.has(v)) l.v.set(v, l.v.size); l.I.push(l.v.get(v)); }
    this.partes = [...L.values()].map((l) => ({ I: l.I, v: [...l.v.keys()] })); for (const l of this.partes) l.P = l.v.map((v) => V().fromBufferAttribute(P, v)); this.partes.sort((a, b) => b.I.length - a.I.length); const alt = (q) => Math.max(...q.P.map((p) => estudo(p)[1])); this.volume = this.partes[0]; this.raspa = this.partes.find((q) => alt(q) > 780); this.forro = this.partes.find((q) => q !== this.volume && q !== this.raspa); this.saida = []; this.moldes = {};
  }
  /** A mecha cuja raiz e ponta estão mais perto dos pontos dados (do estudo). */
  acha(l) { const a = C(...l[0]), b = C(...l.at(-1)), perto = (q, p) => Math.min(...q.P.map((x) => x.distanceTo(p))); return this.partes.filter((q) => q !== this.volume && q !== this.raspa && q !== this.forro).map((q) => [perto(q, a) + perto(q, b) * 1.5, q]).sort((x, y) => x[0] - y[0])[0][1]; }
  /** Copia uma parte. `f(ponto, i)` devolve { p, tom, osso, w }. */
  poe(q, f) { this.saida.push({ q, v: q.P.map((p, i) => f(p, i)) }); return this; }
  /** Deixa como na folha as mechas dadas pelo número. */
  fica(...ls) { for (const l of ls) this.poe(this.acha(M[l]), (p) => ({ p })); return this; }
  /** Ponto a `sai` pixels do crânio, visto do miolo da cabeça: `a` graus da testa (0) ao alto (90) e à nuca (180); `b` graus para a esquerda dele. */
  pele(a, b, sai) { const x = a * PI / 180, y = b * PI / 180; return this.para(V(Math.sin(y), Math.sin(x) * Math.cos(y), Math.cos(x) * Math.cos(y)), sai); }
  perto(q, sai) { return this.para(C(...q).sub(C(0, 560, 2280)).normalize(), sai); }
  para(d, sai) { const c = C(0, 560, 2280); return estudo(c.addScaledVector(d, (this.osso(c, d) ?? 0.12) + sai * KC / 400)); }
  /** Distância de `c` ao crânio na direção `d`, ou nulo. Só as faces da cabeça e do pescoço entram na conta, e a folga nas bordas não deixa o raio passar entre duas delas. */
  osso(c, d) {
    const F = this.pele3 ??= (() => { const { faces, dono, nomes } = this.m, l = []; for (let k = 0; k * 9 < faces.length; k++) if (/^(Head|Neck)$/.test(nomes[dono[k]])) { const [a, b, e, f, g, h, i, j, o] = faces.subarray(k * 9, k * 9 + 9); l.push(a, b, e, f - a, g - b, h - e, i - a, j - b, o - e); } return new Float32Array(l); })(), { x, y, z } = d; let r = null;
    for (let i = 0; i < F.length; i += 9) { const ax = F[i + 3], ay = F[i + 4], az = F[i + 5], bx = F[i + 6], by = F[i + 7], bz = F[i + 8], px = y * bz - z * by, py = z * bx - x * bz, pz = x * by - y * bx, D = ax * px + ay * py + az * pz; if (Math.abs(D) < 1e-12) continue; const sx = c.x - F[i], sy = c.y - F[i + 1], sz = c.z - F[i + 2], u = (sx * px + sy * py + sz * pz) / D; if (u < -0.01 || u > 1.01) continue; const qx = sy * az - sz * ay, qy = sz * ax - sx * az, qz = sx * ay - sy * ax, v = (x * qx + y * qy + z * qz) / D; if (v < -0.01 || u + v > 1.01) continue; const t = (bx * qx + by * qy + bz * qz) / D; if (t > 0 && t < 0.6 && t > (r ?? 0)) r = t; }
    return r;
  }
  /** Caminho rente ao crânio entre dois pontos de `pele`: `sai` diz a altura em cada passo. */
  rente(de, ate, sai) { const v = ([a, b]) => { const x = a * PI / 180, y = b * PI / 180; return V(Math.sin(y), Math.sin(x) * Math.cos(y), Math.cos(x) * Math.cos(y)); }, p = v(de), q = v(ate), w = p.angleTo(q); return sai.map((e, i) => { const t = i / (sai.length - 1); return this.para(p.clone().multiplyScalar(Math.sin((1 - t) * w)).addScaledVector(q, Math.sin(t * w)).normalize(), e); }); }
  /** A nuca raspada da folha, das orelhas para baixo. */
  nuca() { return this.poe(this.raspa, (p) => ({ p })); }
  /** Uma mecha nova: `nome` do molde, `l` por onde passa, `k` a largura, `n(u, p)` para onde olha, `osso` que a faz tremer. */
  mecha(nome, l, { k = 1, g = 1, n = null, osso = null, forca = 0.85, espelha = false, tom = 0 } = {}) {
    const M = this.moldes[nome] ??= (() => { const q = this.acha(MOLDE[nome]), Q = trilho(curva(MOLDE[nome]), (u, p) => p.clone().sub(miolo(estudo(p)[1]))), v = q.P.map((p) => { let m = Q[0], d = 9; for (const e of Q) { const x = e.p.distanceTo(p); if (x < d) { d = x; m = e; } } const r = p.clone().sub(m.p), t = r.dot(m.t); return { u: m.u, t, f: r.dot(m.f), s: r.dot(m.s) }; }); return { q, v }; })();
    const Q = trilho(curva(l), n || ((u, p) => p.clone().sub(miolo(estudo(p)[1])))); return this.poe(M.q, (_, i) => { const { u, t, f, s } = M.v[i], e = noTrilho(Q, u); return { p: e.p.addScaledVector(e.t, prende(t, -0.01, 0.01)).addScaledVector(e.f, f * g).addScaledVector(e.s, s * k * (espelha ? -1 : 1)), osso, w: osso ? forca * sm(u, 0.15, 0.9) : 0, tom, vira: espelha }; });
  }
  /** A capa de gomos, refeita: `alto(d, y, X)` diz de 0 (rente) a 1 (como na folha) quanto sobra dela em cada ponto; `resta` é a altura do fio rente, em pixels. `raspa`: o que ficou rente ganha a pintura do forro, fio curto e escuro. */
  capa(alto, resta = 5, raspa = true) {
    const q = this.volume, F = this.g.attributes._folha, E = [9, -9, 9, -9]; for (const v of this.forro.v) { const x = F.getX(v), y = F.getY(v); E[0] = Math.min(E[0], x); E[1] = Math.max(E[1], x); E[2] = Math.min(E[2], y); E[3] = Math.max(E[3], y); }
    const N = q.P.map((p) => { const e = estudo(p), k = alto(...e), c = C(0, prende(e[1], 470, 640), FUNDO - 10), d = p.clone().sub(c), L = d.length(); if (k < 1) { d.divideScalar(L); p = c.addScaledVector(d, Math.min(L, lerp((this.osso(c, d) ?? L) + resta * KC / 400, L, k))); } return { p, k }; });
    const parte = (I, f) => { const de = [...new Set(I)], em = new Map(de.map((x, i) => [x, i])); this.saida.push({ q: { I: I.map((x) => em.get(x)), v: de.map((x) => q.v[x]) }, v: de.map((x) => f(N[x])) }); }, curto = [], comprido = [];
    for (let i = 0; i < q.I.length; i += 3) { const t = q.I.slice(i, i + 3); (raspa && Math.min(...t.map((x) => N[x].k)) < 0.35 ? curto : comprido).push(...t); }
    if (curto.length) parte(curto, ({ p }) => { const [d, y, X] = estudo(p); return { p, uv: [lerp(E[0], E[1], 0.05 + 0.9 * Math.abs(Math.atan2(d, X - FUNDO)) / PI), lerp(E[2], E[3], prende((y - 440) / 250, 0.05, 0.95))] }; }); parte(comprido, ({ p }) => ({ p })); return this;
  }
  fecha(ossos) {
    const A = this.g.attributes, n = this.saida.reduce((s, x) => s + x.v.length, 0), g = new T.BufferGeometry(), I = [], id = (o) => ossos.findIndex((b) => b.name.replace(/^mixamorig:?/, '') === o), cabeca = id('Head'); let o = 0;
    for (const [nome, a] of Object.entries(A)) { const t = a.itemSize, B = new (nome === 'position' ? Float32Array : (a.data || a).array.constructor)(n * t); let j = 0; for (const { q, v } of this.saida) q.v.forEach((w, i) => { const r = v[i]; for (let e = 0; e < t; e++) { let x = a.data ? a.data.array[w * a.data.stride + a.offset + e] : a.array[w * t + e]; if (nome === 'position') x = r.p.getComponent(e); if (r.osso !== undefined && nome === 'skinIndex') x = e === 0 ? cabeca : e === 1 && r.osso ? id(r.osso) : 0; if (r.osso !== undefined && nome === 'skinWeight') x = (e === 0 ? 1 - r.w : e === 1 ? r.w : 0) * (a.normalized ? 65535 : 1); if (nome === '_mistura' && e === 2 && r.tom) x += r.tom * (a.normalized ? 255 : 1); if (nome === '_folha' && r.uv) x = r.uv[e % 2] * (a.normalized ? 65535 : 1); B[j++] = x; } }); g.setAttribute(nome, new T.BufferAttribute(B, t, a.normalized)); }
    for (const { q, v } of this.saida) { for (let i = 0; i < q.I.length; i += 3) { const [a, b, c] = [q.I[i], q.I[i + 1], q.I[i + 2]]; I.push(o + a, o + (v[0].vira ? c : b), o + (v[0].vira ? b : c)); } o += v.length; }
    g.setIndex(I); return assenta(g);
  }
}

/** Os cortes: cada um recebe a malha da folha e devolve a dele. */
export const CORTES = {
  /** Lados e nuca na máquina; em cima, o cabelo da folha, com a franja. */
  raspado: (g, m, ossos) => {
    const c = new Corte(g, m).nuca(); c.capa((d, y, X) => { const a = Math.atan2(d, X - 2262), L = 486 + 9 * Math.sin(a * 11) + 60 * sm(X, 2330, 2410); return 1 - sm(y, L, L + 16); }); c.fica(9, 10, 12, 13, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29);
    for (const [l, k, o] of [[[[92, 440, 2250], [140, 446, 2210], [172, 474, 2180], [176, 510, 2166], [166, 540, 2150]], 1, 'CabeloD1'], [[[84, 438, 2200], [116, 446, 2140], [134, 476, 2106], [132, 514, 2094], [120, 548, 2084]], 1, 'CabeloF1'], [[[50, 432, 2180], [60, 446, 2116], [64, 480, 2084], [56, 520, 2074], [36, 556, 2062]], 1.05, 'CabeloF1'], [[[0, 432, 2180], [-14, 446, 2112], [-20, 482, 2080], [-22, 524, 2072], [-34, 566, 2058]], 1.05, 'CabeloF1'], [[[-50, 434, 2190], [-88, 446, 2130], [-106, 478, 2096], [-110, 516, 2086], [-98, 554, 2076]], 1, 'CabeloF1'], [[[-80, 438, 2240], [-136, 448, 2190], [-162, 478, 2158], [-168, 516, 2146], [-160, 548, 2130]], 1, 'CabeloC1'], [[[-90, 440, 2310], [-150, 456, 2270], [-178, 488, 2246], [-184, 524, 2232], [-180, 556, 2214]], 1, 'CabeloC1']]) c.mecha('lado', l, { osso: o, k, forca: 0.7, espelha: l[4][0] < 0 });
    return c.fecha(ossos);
  },
  /** Moicano desfiado: o alto da folha, estreito e mais alto, que desce pela nuca; os lados na máquina. */
  moicano: (g, m, ossos) => {
    const c = new Corte(g, m).nuca(); c.capa((d, y) => 0.8 * (1 - sm(Math.abs(d + 4), 40, 74)) * (1 - sm(y, 560, 640))); c.fica(24, 25, 26);
    const E = [[52, 20, 86, 1], [66, 34, 100, -1], [82, 42, 108, 1], [98, 46, 108, -1], [114, 48, 102, 1], [130, 46, 92, -1], [146, 42, 78, 1], [162, 36, 62, -1]]; // [onde nasce, quanto a ponta corre para trás, altura, lado para onde a ponta abre]
    E.forEach(([a, cai, L, l], i) => { const o = i < 2 ? 'CabeloE1' : i < 5 ? 'CabeloA1' : 'CabeloF1'; for (const s of [1, -1, 0]) c.mecha('topete', [[0, 40, 0], [0.22, 42, 0.42], [0.5, 34, 0.76], [0.78, 20, 0.92], [1.12, s === l ? 44 : 6, s === l ? 0.95 : 1.28]].map(([t, b, h]) => { const p = c.pele(a + cai * t + (s > 0 ? 0 : s ? 8 : 4), 0, L * h * (s ? 1 : 1.16)); return [s ? s * b : l * 26 * t * t, p[1], p[2]]; }), { n: s ? () => V(s, 0.5, 0) : null, k: s ? 1 : 1.15, g: 0.9, osso: o, forca: 0.5, espelha: (s || l) < 0 }); });
    return c.fecha(ossos);
  },
  /** Penteado para trás e preso no alto, com mechas que escaparam na frente. */
  preso: (g, m, ossos) => {
    const c = new Corte(g, m).nuca(); c.capa((d, y) => 0.3 * (1 - 0.7 * sm(y, 560, 660)), 5, false); const NO = [142, 0];
    for (const s of [1, -1]) for (const [a, b, k, h] of [[24, 6, 1, 17], [25, 24, 1.02, 16], [25, 42, 1.02, 15], [18, 58, 1, 14], [2, 70, 1, 13], [-24, 78, 0.95, 11], [-160, 72, 0.95, 12], [-172, 48, 1, 13], [-176, 22, 1, 13]]) c.mecha('larga', c.rente([a, s * b], NO, [2, h - 4, h, h + 2, h + 4]), { k, g: 0.62, espelha: s < 0 });
    for (const [l, k] of [[[[72, 492, 2398], [98, 535, 2404], [116, 592, 2390], [120, 654, 2372], [106, 708, 2366]], 1.05], [[[-76, 494, 2398], [-102, 536, 2404], [-118, 586, 2390], [-122, 636, 2374], [-110, 682, 2368]], 1], [[[24, 486, 2404], [34, 536, 2430], [30, 592, 2440], [16, 646, 2440]], 0.85]]) c.mecha('fina', l.map((q, i) => c.perto(q, i ? 24 - i * 3 : 4)), { osso: 'CabeloE1', forca: 0.4, k, g: 1.3, espelha: l[0][0] < 0 });
    const B = [0, 438, 2110], r = 50; // o coque: gomos em volta de uma bola, a amarra e as pontas que sobram
    const eixo = V(0, 0.72, -0.7).normalize(), u = V(1, 0, 0), w = eixo.clone().cross(u), cb = C(...B), em = (t, f, q) => estudo(cb.clone().addScaledVector(eixo, -Math.cos(f) * q * KC / 400).addScaledVector(u, Math.cos(t) * Math.sin(f) * q * KC / 400).addScaledVector(w, Math.sin(t) * Math.sin(f) * q * KC / 400)), foraDele = (_, p) => p.clone().sub(cb);
    for (let i = 0; i < 7; i++) { const t = i / 7 * 2 * PI; c.mecha('larga', [0.25, 0.8, 1.35, 1.9, 2.5].map((f, j) => em(t + j * 0.28, f, r + (j === 4 ? 4 : 0))), { k: 1.02, g: 0.8, n: foraDele, osso: 'CabeloF1', forca: 0.16 }); }
    for (const [t, L] of [[0.4, 1], [2.4, 1.15], [4.4, 1.1]]) c.mecha('espeto', [em(t, 2.2, r * 0.8), em(t + 0.1, 2.3, r * 1.1), em(t + 0.3, 2.2, r * (1.15 + 0.3 * L)), em(t + 0.6, 2.0, r * (1.2 + 0.6 * L))], { k: 1.3, g: 1.2, n: foraDele, osso: 'CabeloF1', forca: 0.3 });
    for (let i = 0; i < 3; i++) c.mecha('larga', [0, 0.7, 1.4, 2.1, 2.8].map((x) => em(x + i * 2.1, 0.62, r * 0.9)), { k: 0.42, g: 0.8, n: foraDele, tom: -0.35 });
    return c.fecha(ossos);
  },
};
