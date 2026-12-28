// O que Kaelen tem de aceso e de ferro: o emblema do peito em relevo e o braço esquerdo inteiro, chapa por chapa, traçado sobre kaelen-braco.webp. Chamado por corpo-kaelen.mjs.
// Mesmas coordenadas do corpo: [d, y, p] em pixels da folha. O braço não usa a pintura da folha: cada chapa é um polígono desenhado em cima de uma superfície, com a beira chanfrada clara, o vão escuro em volta e os sulcos acesos abertos nela. Assim fica nítido a qualquer distância.
import * as T from 'three';
import { ConvexHull } from 'three/examples/jsm/math/ConvexHull.js';
import { V } from './kit-blocos.mjs';
import { GRAU, lerp, sm } from './kit-folha.mjs';

/** Barras do emblema na vista de frente [x, y], cada uma com o calor do miolo. O hexágono do meio é branco. */
const EMBLEMA = [
  [0.66, [354, 267], [392, 301], [385, 309.5], [356, 283]], [0.66, [361, 294], [382, 312.5], [377.5, 318.5], [362, 304]], [0.64, [360, 310], [395.5, 343.5], [391.5, 347.5], [366.5, 323], [365, 315]],
  [0.7, [420.5, 262.5], [420.5, 270], [396, 297], [392, 293.5]], [0.8, [421, 274], [421, 304], [415, 311], [414.5, 300], [410, 300], [410, 286]], [0.82, [407, 291.5], [407, 305.5], [393.5, 320], [414.5, 341], [414.5, 333], [421, 338], [421, 366], [380.5, 320]],
  [0.66, [398.5, 347], [404.5, 353], [387, 371.5], [386, 359]], [0.6, [407, 357.5], [421, 372], [421, 396], [411.5, 385], [411.5, 374], [401.5, 363]], [0.7, [431, 262.5], [448, 281.5], [445, 285.5], [431, 270.5]],
  [0.8, [431, 275], [442, 287], [433, 298], [431, 296]], [0.82, [465.5, 270], [465, 284.5], [440, 311], [431.5, 305]], [0.66, [498, 267.5], [495.5, 284], [467, 309.5], [459.5, 301]], [0.66, [491, 294], [490, 304.5], [474, 318.5], [469.5, 313.5]],
  [0.64, [487, 312], [485, 323.5], [459.5, 347.5], [456, 343.5]], [0.82, [453, 301], [471.5, 320], [452, 339.5], [445.5, 333.5], [458, 320], [446.5, 308]], [0.8, [438, 331.5], [465, 359], [465, 373], [431, 337.5]],
  [0.76, [431, 343], [441.5, 354.5], [430.5, 367]], [0.6, [444, 357.5], [449, 362.5], [439, 374], [438.5, 385], [430, 396], [430, 372]], [1, [425.5, 305.5], [437, 314], [437, 327.5], [425.5, 336.5], [414.5, 327.5], [414.5, 314]]];

/** Troca o começo da mistura das faces desenhadas desde `n0`: `qual(nomes)` recebe a letra de cada canto e devolve a mistura (ou nada). */
const tinge = (tris, n0, P, CX, qual) => { const r = (p) => [p.x, p.y, p.z].map((x) => Math.round(x * 2e4)).join(), de = new Map(Object.entries(P).map(([n, p]) => [r(p.clone().add(V(CX, 0, 0))), n])); for (let i = n0; i < tris.length; i++) { const m = qual(tris[i].map((v) => de.get(r(v.s || v.p)) || '')); if (m) tris[i].forEach((v, q) => { tris[i][q] = { ...v, mix: m }; }); } };

/** `peito(d, y)`: coluna p da frente da camiseta naquele ponto. */
export function emblemaKaelen({ k, MEIO, CX, peito }) {
  const { tris, dq, tinta, nova, malha, coluna, so } = k, S2 = { ...so, funda: 0 };
  nova(null, () => { for (const [calor, ...l] of EMBLEMA) {
    const q = l.map((p) => new T.Vector2(...p)); if (!T.ShapeUtils.isClockWise(q)) q.reverse(); const n = q.length, g = calor === 1 ? 2.4 : 1.25, alto = calor === 1 ? 5.5 : 3.6;
    const dentro = q.map((p, i) => { const a = p.clone().sub(q[(i + n - 1) % n]).normalize(), b = q[(i + 1) % n].clone().sub(p).normalize(), na = new T.Vector2(a.y, -a.x), nb = new T.Vector2(b.y, -b.x), m = na.clone().add(nb).normalize(); return p.clone().addScaledVector(m, Math.min(g / Math.max(0.35, m.dot(na)), g * 2.4)); }); // a beira clara, por dentro do contorno
    const P = {}, poe = (nome, p, h) => { const d = p.x - MEIO; P[nome] = dq([d, p.y, peito(d, p.y) - h]); }; q.forEach((p, i) => { poe('a' + i, p, -3); poe('b' + i, p, alto - 0.8); poe('c' + i, dentro[i], alto); });
    const roda = (x, y) => q.map((_, i) => { const j = (i + 1) % n; return `${x}${i} ${x}${j} ${y}${j} ${y}${i}`; }), miolo = T.ShapeUtils.triangulateShape(dentro, []).map((f) => f.map((i) => 'c' + i).join(' ')), n0 = tris.length;
    tinta(0, 0.5, 0.52); malha('tronco', 'emblema', P, [...roda('a', 'b'), ...roda('b', 'c'), ...miolo], coluna, S2);
    tinge(tris, n0, P, CX, (l) => (l.every((m) => m[0] === 'c') ? [calor, 0, 0.5, 0] : l.some((m) => m[0] === 'c') ? [0.92, 0, 0.5, 0] : null));
  } });
}


// ==================== CHAPAS ====================
/** Contorno de um sulco: linha do meio [u, v, largura] engrossada para os dois lados, com as dobras em esquadro. */
export const risco = (pts, larg = 5) => { const L = pts.map(([u, v, w]) => [u, v, (w ?? larg) / 2]), n = L.length, lado = (s) => L.map(([u, v, w], i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(n - 1, i + 1)], d1 = i ? dir2(a, L[i]) : dir2(L[i], b), d2 = i < n - 1 ? dir2(L[i], b) : d1, m = [-(d1[1] + d2[1]), d1[0] + d2[0]], q = Math.hypot(...m) || 1, k = Math.max(0.5, (m[0] * -d1[1] + m[1] * d1[0]) / q); return [u + s * m[0] / q * w / k, v + s * m[1] / q * w / k]; }); return Object.assign([...lado(1), ...lado(-1).reverse()], { meio: L }); };
const dir2 = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
const area2 = (q) => q.reduce((s, [x, y], i) => { const [a, b] = q[(i + 1) % q.length]; return s + x * b - a * y; }, 0) / 2, ccw = (q) => (area2(q) < 0 ? [...q].reverse() : q);
/** Encolhe (g > 0) ou cresce um polígono no sentido anti-horário. */
const recua = (q, g) => q.map((p, i) => { const a = dir2(q[(i + q.length - 1) % q.length], p), b = dir2(p, q[(i + 1) % q.length]), m = [-(a[1] + b[1]), a[0] + b[0]], l = Math.hypot(...m) || 1, c = Math.max(0.42, (m[0] * -a[1] + m[1] * a[0]) / l); return [p[0] + m[0] / l * g / c, p[1] + m[1] / l * g / c]; });
const doTrecho = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = T.MathUtils.clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
const dentro2 = (p, q) => { let d = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) if ((q[i][1] > p[1]) !== (q[j][1] > p[1]) && p[0] < (q[j][0] - q[i][0]) * (p[1] - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) d = !d; return d; };

/** Ferramentas de chapa. Uma superfície é { em(u, v) → ponto do mundo }, com u e v em pixels da folha. `mat`: matéria da mistura (M). */
/** Quanto as chapas clareiam no conjunto: a luz do jogo escurece o ferro em relação à folha. */
const CLARO = 0.2;
export function criarChapas({ k, CX, ESC, mat, par = false, claro = CLARO }) {
  const { tris, guarda } = k, mundo = (p) => V(p.x + CX, p.y, p.z);
  /** Normal da superfície: para o lado de fora dela. */
  const normal = (S, u, v) => { const e = 0.4, a = S.em(u + e, v).sub(S.em(u - e, v)), b = S.em(u, v + e).sub(S.em(u, v - e)), n = a.cross(b).normalize(); return S.vira ? n.negate() : n; };
  /** Guarda faces já prontas; `faixa` separa o que nunca alisa junto. */
  const poe = (peca, tag, novos) => { const n0 = tris.length, bons = novos.filter(([a, b, c]) => b.p.clone().sub(a.p).cross(c.p.clone().sub(a.p)).lengthSq() > 1e-15); guarda(peca, tag, bons, par); for (let i = n0; i < tris.length; i++) { const { faixa, casca } = bons[(i - n0) % bons.length]; Object.assign(tris[i], { faixa, casca }); } };
  const vert = (p, w, mix) => { const q = mundo(p); return { p: q, w: w(q), mix, uv: [0.5, 0.5] }; };

  /** Malha de um polígono com furos: triângulos em (u, v), partidos onde a superfície curva, onde passa um `corte` ou onde o clarão muda, e arrumados para não sobrar lasca. */
  function malha2(fora, furos, { cortes = [], erra, passes = 7 }) {
    const P = [...fora, ...furos.flat()].map((q) => [q[0], q[1]]), v2 = (l) => l.map(([x, y]) => new T.Vector2(x, y)); let F = T.ShapeUtils.triangulateShape(v2(fora), furos.map(v2));
    const giro = (a, b, c) => (P[b][0] - P[a][0]) * (P[c][1] - P[a][1]) - (P[c][0] - P[a][0]) * (P[b][1] - P[a][1]); F = F.filter((f) => Math.abs(giro(...f)) > 1e-7).map((f) => (giro(...f) < 0 ? [f[0], f[2], f[1]] : f));
    const s = (c, i) => c.n[0] * (P[i][0] - c.a[0]) + c.n[1] * (P[i][1] - c.a[1]), nome = (a, b) => (a < b ? a * 1e5 + b : b * 1e5 + a);
    for (const c of cortes) { const novo = new Map(), meio = (a, b) => { const q = nome(a, b); if (!novo.has(q)) { const x = s(c, a), y = s(c, b), t = x / (x - y); novo.set(q, P.length); P.push([lerp(P[a][0], P[b][0], t), lerp(P[a][1], P[b][1], t)]); } return novo.get(q); }, sai = [];
      for (const f of F) { const g = f.map((i) => { const x = s(c, i); return Math.abs(x) < 2e-3 ? 0 : Math.sign(x); }), cruza = [0, 1, 2].filter((i) => g[i] * g[(i + 1) % 3] < 0); if (!cruza.length) { sai.push(f); continue; }
        if (cruza.length === 1) { const i = cruza[0], a = f[i], b = f[(i + 1) % 3], o = f[(i + 2) % 3], m = meio(a, b); sai.push([a, m, o], [m, b, o]); } else { const i = [0, 1, 2].find((j) => !cruza.includes(j)), o = f[(i + 2) % 3], a = f[i], b = f[(i + 1) % 3], m = meio(b, o), n = meio(o, a); sai.push([a, b, m], [a, m, n], [n, m, o]); } } F = sai; }
    const preso = (a, b) => cortes.some((c) => Math.abs(s(c, a)) < 4e-3 && Math.abs(s(c, b)) < 4e-3), lados = () => { const m = new Map(); F.forEach((f, i) => { for (let q = 0; q < 3; q++) { const c = nome(f[q], f[(q + 1) % 3]); if (!m.has(c)) m.set(c, []); m.get(c).push([i, q]); } }); return m; };
    const troca = () => { for (let r = 0; r < 12; r++) { const m = lados(), mexeu = new Set(); let n = 0; for (const l of m.values()) { if (l.length !== 2) continue; const [[i, p], [j, q]] = l; if (mexeu.has(i) || mexeu.has(j)) continue; const a = F[i][p], b = F[i][(p + 1) % 3], c = F[i][(p + 2) % 3], d = F[j][(q + 2) % 3]; if (preso(a, b)) continue; if (giro(c, a, d) <= 1e-6 || giro(c, d, b) <= 1e-6) continue;
      const ang = (o, x, y) => { const u = [P[x][0] - P[o][0], P[x][1] - P[o][1]], w = [P[y][0] - P[o][0], P[y][1] - P[o][1]]; return Math.acos(T.MathUtils.clamp((u[0] * w[0] + u[1] * w[1]) / (Math.hypot(...u) * Math.hypot(...w) || 1), -1, 1)); }; if (ang(c, a, b) + ang(d, a, b) <= Math.PI + 1e-3) continue; F[i] = [c, a, d]; F[j] = [c, d, b]; mexeu.add(i); mexeu.add(j); n++; } if (!n) break; } };
    troca(); for (let r = 0; r < passes; r++) { const m = lados(), usa = new Set(), corta = []; for (const l of [...m.values()].filter((l) => l.length === 2).map((l) => { const [i, q] = l[0], a = F[i][q], b = F[i][(q + 1) % 3]; return { l, a, b, e: erra(P[a], P[b]) }; }).filter((q) => q.e > 1).sort((a, b) => b.e - a.e)) { const [[i], [j]] = l.l; if (usa.has(i) || usa.has(j)) continue; usa.add(i); usa.add(j); corta.push(l); }
      if (!corta.length) break; for (const { l, a, b } of corta) { const n = P.length; P.push([(P[a][0] + P[b][0]) / 2, (P[a][1] + P[b][1]) / 2]); for (const [i, q] of l) { const x = F[i][q], y = F[i][(q + 1) % 3], o = F[i][(q + 2) % 3]; F[i] = [x, n, o]; F.push([n, y, o]); } } troca(); }
    return { P, F };
  }

  /** Chapa em relevo sobre `S`. `contorno`: polígono [u, v]; `h`: altura; `b`: largura do chanfro claro; `fundo`: até onde descem os lados (abaixo de zero, dentro da base).
   *  `acesos`: sulcos com luz no fundo (contornos de `risco` ou polígonos); `fendas`: sulcos escuros. `cortes`: [[a, b], subida, tom] — uma linha reta que parte a chapa em facetas: do lado esquerdo de a→b ela cai `subida` por pixel e muda de tom.
   *  `tom`: número ou função (u, v); `luzes`: sulcos de fora dela que também a esquentam; `some(meio)`: beiradas que não precisam de lado, por ficarem dentro de outra peça. */
  function chapa(peca, tag, S, contorno, w, { h = 3.2, b = 1.5, fundo = -3, tom = 0.5, quina = 0.98, lado = 0.02, acesos = [], fendas = [], cortes = [], luzes = [], tol = 1, raio = 13, forca = 0.42, sulco = 0.6, calor = [0.62, 0.92], cai = 0.9, mt = mat, some } = {}) {
    const C1 = ccw(contorno), C2 = recua(C1, b), T_ = (u, v) => claro + (typeof tom === 'function' ? tom(u, v) : tom), cs = cortes.map(([[a, c], sobe = 0, t = 0]) => { const d = dir2(a, c); return { a, n: [-d[1], d[0]], sobe, t }; }), todos = [...acesos, ...luzes], fogo = (p) => { let m = 1e9; for (const q of todos) { if (dentro2(p, q)) return forca; for (let i = 0; i < q.length; i++) m = Math.min(m, doTrecho(p, q[i], q[(i + 1) % q.length])); } return forca * Math.max(0, 1 - m / raio); };
    const alto = (p) => { let x = h; for (const c of cs) { const s = c.n[0] * (p[0] - c.a[0]) + c.n[1] * (p[1] - c.a[1]); if (s > 0) x -= s * c.sobe; } return Math.max(0.5, x); }, memo = new Map(), em = (p, a) => { const c = `${p[0].toFixed(3)},${p[1].toFixed(3)}`; if (!memo.has(c)) memo.set(c, [S.em(p[0], p[1]), normal(S, p[0], p[1])]); const [q, n] = memo.get(c); return q.clone().addScaledVector(n, a / ESC); };
    const erra = (a, c) => { const m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2], x = em(m, 0).distanceTo(em(a, 0).add(em(c, 0)).multiplyScalar(0.5)) * ESC / tol, y = todos.length ? Math.abs(fogo(m) - (fogo(a) + fogo(c)) / 2) / 0.15 : 0, l = Math.hypot(a[0] - c[0], a[1] - c[1]); return l < 4 ? 0 : Math.max(x, l > 8 ? y : 0); };
    /** Divide as arestas de um contorno e do seu recuo nos mesmos pontos. */
    const parte = (q, r) => { const A = [], B = []; q.forEach((p, i) => { const n = q[(i + 1) % q.length], p2 = r[i], n2 = r[(i + 1) % q.length], ts = [0]; for (const c of cs) { const f = (o) => c.n[0] * (o[0] - c.a[0]) + c.n[1] * (o[1] - c.a[1]), x = f(p2), y = f(n2); if (x * y < 0 && Math.abs(x) > 2e-3 && Math.abs(y) > 2e-3) ts.push(x / (x - y)); } ts.sort((x, y) => x - y); const at = (t, a, c) => [lerp(a[0], c[0], t), lerp(a[1], c[1], t)];
      const racha = (t0, t1, d) => { if (d > 4 || erra(at(t0, p2, n2), at(t1, p2, n2)) <= 1) return []; const m = (t0 + t1) / 2; return [...racha(t0, m, d + 1), m, ...racha(m, t1, d + 1)]; }; const tudo = []; ts.forEach((t, j) => tudo.push(t, ...racha(t, ts[j + 1] ?? 1, 0))); for (const t of tudo) { A.push(at(t, p, n)); B.push(at(t, p2, n2)); } }); return [A, B]; };
    const [A, B] = parte(C1, C2), H = [...acesos.map((q) => [ccw(q), 1, q]), ...fendas.map((q) => [ccw(q), 0, q])].map(([q, luz, o]) => { const [X, Y] = parte(q, recua(q, -b * 0.62)); return { X, Y, luz, o }; }), novos = [];
    const tri = (a, c, d, ref, faixa) => { const n = c.p.clone().sub(a.p).cross(d.p.clone().sub(a.p)); novos.push(Object.assign(n.dot(ref) < 0 ? [a, d, c] : [a, c, d], { faixa, casca: true })); }, quad = (a, c, d, e, ref, faixa) => { tri(a, c, d, ref, faixa); tri(a, d, e, ref, faixa); }, MX = (c, t) => [c, mt, T.MathUtils.clamp(t, 0, 1), 0];
    const anel = (X, Y, sinal, luz) => X.forEach((p, i) => { const q = X[(i + 1) % X.length], p2 = Y[i], q2 = Y[(i + 1) % X.length], ha = (o) => Math.max(0.2, alto(o) - b * cai * (luz === undefined ? 1 : 0.6)), v = (o, a, m) => vert(em(o, a), w, m), m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; if (some?.(m)) return; const sai = em(m, 0).sub(em([(p2[0] + q2[0]) / 2, (p2[1] + q2[1]) / 2], 0)), sobe = normal(S, p[0], p[1]).multiplyScalar(sai.length()).add(sai);
      const f = (o) => fogo(o), qb = luz ? (o) => MX(0.5, 0.6) : (o) => MX(f(o), quina + 0.1 * (T_(...o) - 0.5)); quad(v(p, ha(p2), qb(p)), v(q, ha(q2), qb(q)), v(q2, alto(q2), qb(q2)), v(p2, alto(p2), qb(p2)), sobe, 'quina'); const baixo = luz === undefined ? fundo : sulco - 0.3, ml = luz ? MX(0.52, 0.3) : MX(0, lado); quad(v(p, baixo, ml), v(q, baixo, ml), v(q, ha(q2), ml), v(p, ha(p2), ml), sai, 'lado' + sinal); });
    anel(A, B, 1); for (const q of H) { anel(q.X, q.Y, -1, q.luz); chao(q, S, novos, w, { luz: q.luz, sulco, calor, em, mt, tri }); }
    for (const q of H) if (q.Y.some((p) => !dentro2(p, B))) console.error(`${tag}: sulco fora da chapa em ${q.Y.find((p) => !dentro2(p, B)).map(Math.round)}`, contorno.slice(0, 2).join(' '));
    const { P, F } = malha2(B, H.map((q) => q.Y), { cortes: cs, erra }), N = P.map((p) => normal(S, p[0], p[1]));
    for (const f of F) { const c = [0, 1].map((j) => (P[f[0]][j] + P[f[1]][j] + P[f[2]][j]) / 3); let r = '', dt = 0; for (const q of cs) { const s = q.n[0] * (c[0] - q.a[0]) + q.n[1] * (c[1] - q.a[1]) > 0; r += +s; if (s) dt += q.t * 1.5; } tri(...f.map((i) => vert(em(P[i], alto(P[i])), w, MX(fogo(P[i]), T_(...P[i]) + dt))), N[f[0]], 'topo' + r); }
    poe(peca, tag, novos);
  }
  /** Fundo de um sulco: aceso, com o miolo mais quente, ou escuro. */
  function chao(q, S, novos, w, { luz, sulco, calor, em, mt, tri }) {
    const n = V(); if (luz && q.o.meio) { for (const L of q.o.meios || [q.o.meio]) { const P = []; L.forEach(([u, v, r], i) => { if (i) { const [a, c, s] = L[i - 1], k2 = Math.max(1, Math.round(Math.hypot(u - a, v - c) / 14)); for (let j = 1; j < k2; j++) P.push([lerp(a, u, j / k2), lerp(c, v, j / k2), lerp(s, r, j / k2) * 2]); } P.push([u, v, r * 2 + 0.5]); }); const g = risco(P), m = P.length;
      for (let i = 0; i + 1 < m; i++) for (const lado of [0, 1]) { const a = lado ? g[2 * m - 1 - i] : g[i], c = lado ? g[2 * m - 2 - i] : g[i + 1], F = [[a, 0], [c, 0], [P[i + 1], 1], [P[i], 1]].map(([p, x]) => vert(em(p, sulco), w, [calor[x], mt, 0.5, 0])); em(P[i], 0); n.copy(normal(S, P[i][0], P[i][1])); tri(F[0], F[1], F[2], n, 'luz'); tri(F[0], F[2], F[3], n, 'luz'); } } return; }
    const o = recua(ccw(q.o), -0.4), meio = [0, 1].map((j) => o.reduce((s, p) => s + p[j], 0) / o.length), v2 = o.map(([x, y]) => new T.Vector2(x, y)); if (luz) o.forEach((p, i) => tri(...[[p, 0], [o[(i + 1) % o.length], 0], [meio, 1]].map(([x, y]) => vert(em(x, sulco), w, [calor[y], mt, 0.5, 0])), normal(S, ...meio), 'luz')); else for (const f of T.ShapeUtils.triangulateShape(v2, [])) tri(...f.map((i) => vert(em(o[i], sulco), w, [0, mt, 0.03, 0])), normal(S, ...meio), 'luz');
  }

  /** Bloco de ferro talhado: casco convexo com todas as quinas chanfradas em claro. `tom(n)`: tom de cada faceta pela direção dela no mundo. */
  function talha(peca, tag, pontos, w, { g = 1.2, tom = (n) => 0.48 + 0.16 * n.y, quina = 0.96, calor = 0, mt = mat } = {}) {
    const juntas = []; for (const f of new ConvexHull().setFromPoints(pontos).faces) { let q = juntas.find((x) => x.n.dot(f.normal) > 0.9995); if (!q) juntas.push(q = { n: f.normal.clone(), p: [] }); let e = f.edge; do { const p = e.head().point; if (!q.p.some((x) => x.distanceToSquared(p) < 1e-10)) q.p.push(p.clone()); e = e.next; } while (e !== f.edge); }
    const pts = []; for (const { n, p } of juntas) { const o = p.reduce((s, q) => s.add(q), V()).divideScalar(p.length), U = p[0].clone().sub(o).normalize(), W = n.clone().cross(U), q = p.map((x) => { const d = x.clone().sub(o); return [d.dot(U) * ESC, d.dot(W) * ESC]; }).sort((a, b) => Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0])); let gg = g; const r = Math.min(...q.map((x, i) => doTrecho([0, 0], x, q[(i + 1) % q.length]))); gg = Math.min(g, r * 0.55); for (const [x, y] of recua(q, gg)) pts.push(o.clone().addScaledVector(U, x / ESC).addScaledVector(W, y / ESC)); }
    const novos = []; for (const f of new ConvexHull().setFromPoints(pts).faces) { const l = []; let e = f.edge; do { l.push(e.head().point); e = e.next; } while (e !== f.edge); const dono = juntas.findIndex((x) => x.n.dot(f.normal) > 0.998), m = [dono < 0 ? calor * 0.6 : calor, mt, T.MathUtils.clamp(dono < 0 ? quina : claro + tom(f.normal), 0, 1), 0]; for (let i = 2; i < l.length; i++) novos.push(Object.assign([l[0], l[i - 1], l[i]].map((p) => vert(p, w, m)), { faixa: dono < 0 ? 'quina' : 'f' + dono })); }
    poe(peca, tag, novos);
  }
  /** Volume em anéis fechados, liso, cada anel com o seu tom: [pontos, pesos, tom, calor]. */
  const anelado = (peca, tag, l) => k.loft(peca, tag, l.map(([p, w, t = 0.05, c = 0]) => [p.map((q) => Object.assign(q.clone(), { mix: [c, mat, t, 0] })), w]), { par });
  /** Superfície plana em volta de `c` (ponto do mundo), virada para `n`; u para a direita de quem olha de fora, v para cima. `curva`: quanto as beiras fogem para trás. */
  const plano = (c, n, cima = V(0, 1, 0), curva = 0) => { const N = n.clone().normalize(), Y = cima.clone().addScaledVector(N, -cima.dot(N)).normalize(), X = Y.clone().cross(N); return { N, X, Y, em: (u, v) => c.clone().addScaledVector(X, u / ESC).addScaledVector(Y, v / ESC).addScaledVector(N, -curva * u * u / ESC), at: (r, g, h) => c.clone().addScaledVector(Y, r * Math.cos(g) / ESC).addScaledVector(X, r * Math.sin(g) / ESC).addScaledVector(N, h / ESC) }; };
  /** Disco em degraus: [raio, altura, calor, tom] de fora para dentro; o último fecha. `marca(i)`: calor a mais no gomo i da primeira faixa. */
  const pilha = (peca, tag, S, l, w, lados, marca = () => 0) => { const novos = [], p = (j, i) => S.at(l[j][0], (i + 0.5) / lados * 2 * Math.PI, l[j][1]), n = S.N; for (let j = 0; j + 1 < l.length; j++) for (let i = 0; i < lados; i++) { const m = [Math.min(1, l[j][2] + marca(i, j)), mat, l[j][3] ?? 0.5, 0], q = [p(j, i), p(j, i + 1), p(j + 1, i + 1), p(j + 1, i)], fora = q[0].clone().add(q[1]).sub(S.at(0, 0, l[j][1])).sub(S.at(0, 0, l[j][1])).normalize().multiplyScalar(Math.sign(l[j + 1][1] - l[j][1]) * 1.01 || 0), ref = n.clone().multiplyScalar(Math.max(1e-3, l[j][0] - l[j + 1][0])).addScaledVector(fora, Math.abs(l[j + 1][1] - l[j][1])); for (const f of [[0, 1, 2], [0, 2, 3]]) { const t = f.map((x) => vert(q[x], w, m)), a = t[1].p.clone().sub(t[0].p).cross(t[2].p.clone().sub(t[0].p)); novos.push(Object.assign(a.dot(ref) < 0 ? [t[0], t[2], t[1]] : t, { faixa: 'd' + j, casca: true })); } }
    const u = l.length - 1, m = [l[u][2], mat, l[u][3] ?? 0.5, 0], c = vert(S.at(0, 0, l[u][1]), w, m); for (let i = 0; i < lados; i++) { const t = [c, vert(p(u, i), w, m), vert(p(u, i + 1), w, m)], a = t[1].p.clone().sub(t[0].p).cross(t[2].p.clone().sub(t[0].p)); novos.push(Object.assign(a.dot(n) < 0 ? [t[0], t[2], t[1]] : t, { faixa: 'd' + u, casca: true })); } poe(peca, tag, novos); };
  return { chapa, talha, anelado, plano, pilha, normal, poe, vert };
}

// ==================== BRAÇO DE FERRO ====================
/** Seções [y, d, p, meia largura, meia profundidade] do braço e do antebraço, de cima para baixo. */
export const BRACO_S = [[296, 142, 1054, 32, 40], [318, 145, 1054, 34, 45], [340, 149, 1055, 37, 48.5], [362, 155, 1056, 39, 49], [382, 161, 1056, 38, 46], [398, 167, 1057, 35.5, 41], [410, 170, 1057, 29, 34], [418, 172, 1056, 24, 28]];
export const ANTE_S = [[424, 178, 1056, 34, 36], [434, 180, 1055, 41, 42], [446, 183, 1053, 45, 46], [462, 187, 1049, 46, 47.5], [480, 192, 1045, 44, 46], [498, 199, 1041, 40, 42.5], [516, 205, 1035, 35.5, 38], [534, 210, 1028, 32.5, 34.5], [550, 214, 1023, 31.5, 32.5], [570, 217, 1018, 30.5, 31]];
const curva = (L, y) => { let i = 0; while (i < L.length - 2 && y > L[i + 1][0]) i++; const a = L[Math.max(0, i - 1)], b = L[i], c = L[i + 1], d = L[Math.min(L.length - 1, i + 2)], t = T.MathUtils.clamp((y - b[0]) / (c[0] - b[0]), -0.3, 1.3); return b.slice(1).map((x, j) => { const p0 = a[j + 1], p3 = d[j + 1], q = c[j + 1]; return x + 0.5 * t * (q - p0 + t * (2 * p0 - 5 * x + 4 * q - p3 + t * (3 * (x - q) + p3 - p0))); }); };

export function ferroKaelen({ k, M, CX, ESC, DEDO }) {
  const { loft, dq, tinta, nova, pesos, so, pw, casco } = k, { chapa, talha, anelado, plano, pilha } = criarChapas({ k, CX, ESC, mat: M.ferro });
  const OMBRO = pw('LeftOmbreira'), BRACO = pw('LeftArm'), ANTE = pw('LeftForeArm'), MAO = pw('LeftHand'), W3 = (l) => l.map((q) => dq(q));
  /** Superfície em volta do membro: u = ângulo (0 = fora, 90 = costas) em pixels de um raio médio, v = y da folha. `G` escreve contornos em graus. */
  const tubo = (L, R) => ({ vira: true, em: (u, y) => { const g = u / R, [d, p, a, b] = curva(L, y), c = Math.cos(g), s = Math.sin(g); return dq([d + a * Math.sign(c) * Math.abs(c) ** 0.88, y, p + b * Math.sign(s) * Math.abs(s) ** 0.88]); } }), emGraus = (R) => (l) => l.map(([g, y, w]) => (w === undefined ? [g * GRAU * R, y] : [g * GRAU * R, y, w])), miolo = (S, R, L, w, n = 11) => L.map(([y, t = 0.06, f = 1]) => { const p = Array.from({ length: n }, (_, i) => S.em(i / n * 2 * Math.PI * R, y)), o = p.reduce((s, q) => s.add(q), V()).divideScalar(n); return [p.map((q) => o.clone().lerp(q, f * 0.97)), w, t]; });
  const espelho = (m, l) => l.map(([g, y, w]) => (w === undefined ? [2 * m - g, y] : [2 * m - g, y, w]));

  nova(null, () => {
    // ---------- ombreira: domo medido a partir do núcleo; u para as costas, v para cima, em arco ----------
    const N = V(0.86, 0.44, 0.08).normalize(), U = V(0, 1, 0).addScaledVector(N, -N.y).normalize(), W = U.clone().cross(N), H = 80, E = dq([165, 261, 1055]).addScaledVector(N, -H / ESC), DOMO = { em: (x, y) => { const r = Math.hypot(x, y) || 1e-6, a = r / 77, s = Math.sin(a), c = Math.cos(a), X = s * x / r, Y = s * y / r, q = 1 / ((Math.abs(X) / 67) ** 3 + (Math.abs(Y) / (y > 0 ? 72 : 116)) ** 3 + (Math.abs(c) / H) ** 3) ** (1 / 3); return E.clone().addScaledVector(W, X * q / ESC).addScaledVector(U, Y * q / ESC).addScaledVector(N, c * q / ESC); } };
    const vaiAte = (g) => { const c = Math.cos(g), s = Math.sin(g); return s < 0 ? lerp(120, 63, Math.abs(s) ** 0.9) : lerp(120, 70, s); }, casca = (f, h) => Array.from({ length: 18 }, (_, i) => { const g = i / 18 * 2 * Math.PI, r = vaiAte(g) * f, x = r * Math.cos(g), y = r * Math.sin(g); return DOMO.em(x, y).addScaledVector(DOMO.em(x, y).sub(E).normalize(), h / ESC); });
    anelado('ombro', 'k_base', [[casca(0.22, -1), OMBRO, 0.02], ...[0.5, 0.68, 0.84, 1].map((f) => [casca(f, -1), OMBRO, 0.04]), [casca(1, -1).map((p) => p.lerp(dq([118, 270, 1055]), 0.16)), OMBRO, 0.02]]);
    const roda = (S0, r, n = 12) => Array.from({ length: n }, (_, i) => { const a = i / n * 2 * Math.PI; return [S0[0] + r * Math.cos(a), S0[1] + r * Math.sin(a)]; }), AUREA = roda([0, 0], 31); const m2 = (l) => [...l, ...l.slice().reverse().filter(([x]) => Math.abs(x) > 1e-6).map(([x, ...r]) => [-x, ...r])], par2 = (l) => [l, l.map(([x, ...r]) => [-x, ...r])];
    const RAIO = risco([[0, -30, 6.4], [0, -40, 5.6], [0, -49, 4.6]]), DOBRA = par2([[-22, -25, 6.2], [-33.5, -29, 5.4], [-34, -36, 4.2]]).map((l) => risco(l)), PONTA = risco([[0, 30, 7.5], [0, 38, 5], [-1, 52, 1.4]]), LADO = par2([[-31, 8, 5.4], [-48, 7, 1.8]]).map((l) => risco(l)), ALTO = par2([[-23, 23.5, 5], [-35, 28.5, 3.8], [-40, 36, 2]]).map((l) => risco(l));
    chapa('ombro', 'k_domo', DOMO, m2([[0, 59], [-26, 54], [-46, 40], [-57, 20], [-57, 1.2]]).reverse(), OMBRO, { h: 3, acesos: [PONTA, ...LADO, ...ALTO], luzes: [RAIO, AUREA], tom: (x, y) => 0.47 + 0.0022 * y + 0.0016 * -x, cortes: [[[[-14, 59], [-34, 0]], 0.02, 0.09], [[[-24, 59], [-54, 0]], 0.03, -0.05], [[[36, 0], [18, 59]], 0.02, -0.06]] });
    chapa('ombro', 'k_domo', DOMO, m2([[0, -58], [21, -51], [41, -39.5], [57, -29.5], [58, -16], [57, -1.4]]), OMBRO, { h: 3, acesos: [RAIO, ...DOBRA], luzes: [LADO[0], LADO[1], AUREA], tom: (x, y) => 0.4 - 0.001 * x, fendas: [[-18, -40], [18, -40]].map(([x, y]) => [[x, y + 3], [x + 2, y], [x + 1, y - 4], [x - 1.2, y - 1]]), cortes: [[[[-46, 0], [-44, -60]], 0.05, 0.05], [[[46, -60], [46, 0]], 0.05, -0.03]] });
    // os flancos do domo, cada um com a sua dobra acesa
    chapa('ombro', 'k_flanco', DOMO, [[-60.5, -2], [-61, 20], [-50.5, 42], [-60, 54], [-80, 50], [-97, 32], [-104, 8], [-88, -4]], OMBRO, { h: 2.6, tom: 0.46, acesos: [risco([[-62, 46, 3.4], [-77, 33, 6.4], [-71, 20, 5.4], [-73, 11, 3]])], cortes: [[[[-92, -10], [-88, 60]], 0.03, -0.12]] });
    chapa('ombro', 'k_flanco', DOMO, [[60.5, -6], [61, 20], [50.5, 42], [57, 54], [72, 48], [80, 26], [78, -3]], OMBRO, { h: 2.6, tom: 0.46, acesos: [risco([[62, 45, 3], [70.5, 34, 5.6], [67.5, 19, 5.2], [70.5, 5, 3]])] });
    // o lábio grosso em V: chapa larga e, por cima dela, o friso de dentro
    { const E1 = [[-73, -23], [-60, -31.5], [-43, -41.5], [-22, -53], [0, -60]], E2 = [[-82, -36], [-64, -45], [-46, -54.5], [-25, -66], [0, -74]], L = [...E1, ...E1.slice(0, 4).reverse().map(([x, y]) => [-x, y]), ...E2.slice(0, 4).map(([x, y]) => [-x, y]), ...E2.slice().reverse()];
      chapa('ombro', 'k_labio', DOMO, L, OMBRO, { h: 9, b: 2.4, fundo: -9, cai: 1, tom: 0.56, lado: 0.12, cortes: [[[[0, -95], [0, -60]], 0, 0.1], [[[-46, -80], [-40, -40]], 0.06, -0.1], [[[40, -40], [46, -80]], 0.06, -0.08]] });
      for (const s of [-1, 1]) chapa('ombro', 'k_friso', DOMO, [[-64, -24.5], [-45, -36.5], [-26, -47.5], [-27, -53], [-46, -42.5], [-66, -30]].map(([x, y]) => [s * x, y]), OMBRO, { h: 11, b: 1.8, tom: 0.62, lado: 0.1, fundo: 2 }); }
    // parafusos: chapa hexagonal, arruela escura e a cabeça sextavada
    for (const s of [-1, 1]) { const c = s < 0 ? DOMO.em(-88, -19) : DOMO.em(80, -28), n = c.clone().sub(E).normalize(), S = plano(c.clone().addScaledVector(n, 1 / ESC), n, U), HEX = [[-14, 24], [9, 25], [21, 12], [22, -9], [8, -24], [-13, -23], [-24, -8], [-24, 9]].map(([x, y]) => [s * x * (s < 0 ? 1.08 : 0.9), y * (s < 0 ? 1.08 : 0.86)]);
      chapa('ombro', 'k_placa', S, HEX, OMBRO, { h: 8, b: 2.2, fundo: -12, tom: 0.52, lado: 0.08, cai: 1, cortes: [[[[-30, -14], [30, -12]].map(([x, y]) => [x, y]), 0, 0], [[[-30, 13], [30, 15]], 0.12, 0.1], [[[30, -13], [-30, -13]], 0.12, -0.12]] }); pilha('ombro', 'k_parafuso', { ...S, at: (r, g, h) => S.at(r, g, h) }, [[13, 7.6, 0, 0.75], [11.6, 9, 0, 0.02], [10.6, 6.4, 0, 0.02], [9, 6.4, 0, 0.3], [8.4, 12.6, 0, 0.86], [5.6, 14.6, 0, 0.66]], OMBRO, 6); }
    // costas: a placa hexagonal lisa, com o rebaixo em cima e a trava embaixo
    { const S = plano(dq([105, 268, 1125]), V(-0.06, 0.2, -1), V(0, 1, 0), 0.006), P = [[-17, 33], [17, 33], [24, 19], [24, -8], [11.5, -35], [-11.5, -35], [-24, -8], [-24, 19]]; chapa('ombro', 'k_costas', S, P, OMBRO, { h: 6, b: 2.4, fundo: -16, tom: (x, y) => 0.46 + 0.002 * y, cortes: [[[[-9, 40], [-13, -40]], 0.05, 0.06], [[[13, -40], [9, 40]], 0.05, -0.05]], fendas: [[[-9, 28.5], [9, 28.5], [6.5, 23.5], [-6.5, 23.5]]] }); chapa('ombro', 'k_trava', S, [[-8.6, -24], [8.6, -24], [7.2, -34], [-7.2, -34]], OMBRO, { h: 9, b: 1.6, tom: 0.36, fundo: 3 }); }
    // a gola: arco de chapa grossa entre o pescoço e o domo, a tampa que aparece em cima
    { const A = [[95, 268, 984], [90, 244, 993], [92, 225, 1010], [95, 210, 1030], [97, 203, 1048], [95, 210, 1067], [92, 225, 1087], [90, 240, 1103]], B = [[118, 262, 986], [121, 243, 998], [124, 230, 1013], [125, 221, 1032], [126, 218, 1048], [125, 221, 1064], [123, 230, 1081], [121, 242, 1097]], o = dq([104, 268, 1046]);
      const C = A.map((x, i) => [dq(x), dq(B[i])]), GOLA = { vira: true, em: (u, v) => { const j = T.MathUtils.clamp(u / 24 + 4, 0, 6.999), i = Math.floor(j), t = j - i, [a0, b0] = C[i], [a1, b1] = C[i + 1], p = a0.clone().lerp(a1, t), q = b0.clone().lerp(b1, t), x = v / 26, m = p.clone().lerp(q, x), f = m.clone().sub(o); f.x *= 0.35; return m.addScaledVector(f.normalize(), (3 + 5 * Math.sin(Math.PI * T.MathUtils.clamp(x, 0, 1))) / ESC); } };
      loft('ombro', 'k_gola', C.map(([p, q]) => { const f = p.clone().sub(o).normalize(), e = (x, h, t) => Object.assign(p.clone().lerp(q, x).addScaledVector(f, h / ESC), { mix: [0, M.ferro, t, 0] }); return [[e(0, -9, 0.02), e(0, 2, 0.12), e(0.5, 5, 0.12), e(1, 0, 0.05), e(0.6, -12, 0.02)], OMBRO]; }), so);
      const gola = (l, o2) => chapa('ombro', 'k_golachapa', GOLA, l, OMBRO, { h: 3.4, b: 1.8, fundo: -5, lado: 0.06, ...o2 }); gola([[-95, 1], [-46, -1], [-46, 25], [-95, 24]], { tom: 0.4 }); gola([[46, -1], [71, 0], [71, 25], [46, 25]], { tom: 0.34 }); gola([[-43, -1], [43, -1], [43, 25], [-43, 25]], { tom: 0.5, cortes: [[[[0, -20], [0, 40]], 0.02, 0.08]] }); }

    // ---------- braço ----------
    const RA = 44, SB = tubo(BRACO_S, RA), g = emGraus(RA), p = 'bracoE';
    anelado(p, 'k_base', miolo(SB, RA, [[298, 0.02, 0.9], [320, 0.04], [350, 0.04], [382, 0.04], [402, 0.05], [412, 0.05], [414, 0.03, 0.8]], BRACO));
    const FITA = [[20, 370.5], [40, 358], [59, 356], [81, 373], [82, 365], [64, 349], [62, 333], [59.5, 333], [57, 349], [38, 351], [20, 362]];
    chapa(p, 'k_chapa', SB, g([[-74, 318], [10, 318], [11, 372], [3, 382], [-1, 402], [-18, 409], [-48, 402], [-66, 384], [-75, 352]]), BRACO, { h: 4, acesos: [risco(g([[-4, 330, 7], [-4, 358, 7], [-32, 376, 6.4], [-29, 394, 3.4]]))], tom: (u, y) => 0.5 - 0.0016 * (y - 350), cortes: [[g([[-46, 410], [-42, 318]]), 0.05, 0.1], [g([[-80, 366], [20, 338]]), 0, 0.05]] });
    const FITA_ = Object.assign(g(FITA), { meio: 1, meios: [g([[15, 367, 9], [39, 354.5, 9], [60, 352, 9], [66, 356, 10], [84, 371, 11]]), g([[61.5, 356, 16], [61, 345, 9], [61, 331, 5]])].map((l) => l.map(([a, b, c]) => [a, b, c / 2])) });
    chapa(p, 'k_chapa', SB, g([[14.5, 318], [88, 318], [89, 378], [78, 380], [56, 366], [40, 368], [22, 376], [14.5, 380]]), BRACO, { h: 4.4, acesos: [FITA_], tom: 0.47, cortes: [[g([[36, 318], [36, 385]]), 0.03, 0.08], [g([[66, 385], [66, 318]]), 0.04, -0.07]] });
    chapa(p, 'k_capuz', SB, g([[4, 394], [13, 381], [30, 374], [47, 381], [55, 394], [52, 413], [6, 413]]), BRACO, { h: 7.5, b: 2, fundo: -4, tom: 0.55, cortes: [[g([[24, 415], [22, 370]]), 0.16, 0.12], [g([[40, 370], [42, 415]]), 0.16, -0.1]] });
    chapa(p, 'k_chapa', SB, g([[58, 371], [78, 384], [90, 383], [92, 402], [58, 408]]), BRACO, { h: 5, tom: 0.4 });
    // por trás: a placa grande em trapézio, com o encaixe do cotovelo, e as duas abas inclinadas debaixo da ombreira
    chapa(p, 'k_chapa', SB, g([[93, 318], [168, 318], [167, 372], [152, 398], [141, 398], [137, 384], [115, 384], [111, 398], [102, 398], [94, 378]]), BRACO, { h: 4, tom: 0.44, acesos: [risco(g([[101, 346, 3], [102, 356, 7], [101, 370, 4]]))], cortes: [[g([[112, 318], [116, 400]]), 0.02, -0.06], [g([[140, 400], [146, 318]]), 0.02, -0.08]] });
    for (const l of [[[72, 318], [94, 318], [112, 337], [105, 347], [84, 336], [72, 330]], [[186, 318], [164, 318], [146, 337], [153, 347], [174, 336], [186, 330]]]) chapa(p, 'k_aba', SB, g(l), BRACO, { h: 9, b: 2, fundo: -2, tom: 0.54, lado: 0.06 });
    chapa(p, 'k_chapa', SB, g([[172, 334], [218, 322], [219, 380], [208, 400], [160, 400], [171, 378]]), BRACO, { h: 2.6, tom: 0.3 });
    for (const [a, b, r] of [[318, 342, 0], [344.5, 364, 0], [366.5, 384, 3], [386.5, 402, 8]]) chapa(p, 'k_gomo', SB, g([[-137 + r, a], [-78.5 + r / 2, a], [-78.5 + r, b], [-137 + r * 1.6, b]]), BRACO, { h: 2.8, b: 1.2, tom: 0.2, quina: 0.55 });

    // ---------- fole do cotovelo ----------
    const dobra = (y) => { const t = sm(y, 404, 446); return () => pesos({ LeftArm: 1 - t, LeftForeArm: t }); };
    loft(p, 'k_fole', Array.from({ length: 11 }, (_, i) => { const y = 402 + i * 4.8, t = i / 10, r = i % 2 ? 30 : 26; return [Array.from({ length: 14 }, (_, j) => { const a = j / 14 * 2 * Math.PI; return Object.assign(dq([lerp(169, 179, t) + r * Math.cos(a), y, lerp(1056, 1054, t) + (r + 1.5) * Math.sin(a)]), { mix: [0, M.ferro, i % 2 ? 0.3 : 0.02, 0] }); }), dobra(y)]; }), so);

    // ---------- antebraço ----------
    const RF = 42, SA = tubo(ANTE_S, RF), f = emGraus(RF), q = 'antebracoE', CEN = -20, BRASA = roda([CEN * GRAU * RF, 497], 23);
    anelado(q, 'k_base', miolo(SA, RF, [[440, 0.02, 0.74], [432, 0.05, 0.98], [446, 0.04], [464, 0.04], [490, 0.04], [520, 0.04], [566, 0.04], [567, 0.02, 0.7]], ANTE));
    // de fora: o escudo com o arco aceso em volta do núcleo e as duas chapas de baixo, cada uma com o seu traço
    chapa(q, 'k_escudo', SA, f([[-70, 452], [-56, 440], [-22, 427], [8, 434], [27, 447], [31, 474], [27, 499], [-66, 501], [-73, 480]]), ANTE, { h: 4.4, b: 1.8, luzes: [BRASA], tom: (u, y) => 0.5 + 0.0022 * (470 - y), acesos: [risco(f([[-46, 480, 5.6], [-49, 457, 5.8], [-24, 440.5, 6], [6, 449, 5.8], [14, 468, 5.6], [7, 485, 4.4]]))], cortes: [[f([[-26, 505], [-30, 425]]), 0.03, 0.07], [f([[-6, 425], [-2, 505]]), 0.04, -0.07]] });
    chapa(q, 'k_chapa', SA, f([[-68, 504], [-22, 504], [-22, 547], [-80, 547]]), ANTE, { h: 4, luzes: [BRASA], acesos: [risco(f([[-46, 514, 5.6], [-52, 530, 5.4], [-51, 541, 3.4]]))], tom: 0.47, cortes: [[f([[-37, 550], [-34, 500]]), 0.03, 0.06]] });
    chapa(q, 'k_chapa', SA, f([[-19, 504], [27, 502], [46, 547], [-19, 547]]), ANTE, { h: 4, luzes: [BRASA], acesos: [risco(f([[6, 514, 5.6], [13, 530, 5.4], [11, 541, 3.4]]))], tom: 0.44, cortes: [[f([[-6, 500], [-5, 550]]), 0.03, -0.05]] });
    // pela frente: a linha quebrada; por trás: as duas linhas em V, a quilha e o encaixe do cotovelo
    chapa(q, 'k_chapa', SA, f([[-76, 458], [-92, 446], [-116, 442], [-142, 447], [-152, 464], [-146, 500], [-124, 547], [-84, 547], [-72, 506], [-77, 482]]), ANTE, { h: 3.8, acesos: [risco(f([[-122, 452, 4], [-121, 474, 6], [-97, 494, 6], [-99, 540, 4.4]]))], tom: 0.46, cortes: [[f([[-108, 550], [-108, 440]]), 0.03, 0.05]] });
    const VE = f([[54, 456, 4.4], [55, 485, 6.6], [80, 502, 6.8], [76, 541, 6]]), VD = f(espelho(100, [[54, 456, 4.4], [55, 485, 6.6], [80, 502, 6.8], [76, 541, 6]]));
    chapa(q, 'k_chapa', SA, f([[35, 456], [50, 446], [66, 454], [80, 470], [92, 477], [108, 477], [120, 470], [134, 454], [150, 446], [167, 456], [168, 482], [152, 512], [144, 547], [51, 547], [32, 500]]), ANTE, { h: 4, acesos: [risco(VE), risco(VD)], tom: (u, y) => 0.5 - 0.0012 * (y - 490), cortes: [[f([[100, 550], [100, 440]]), 0, 0.07]] });
    chapa(q, 'k_quilha', SA, f([[92, 481], [108, 481], [107, 510], [101, 516], [99, 516], [93, 510]]), ANTE, { h: 6.6, b: 1.6, tom: 0.42, fundo: 2 });
    chapa(q, 'k_chapa', SA, f([[172, 458], [204, 452], [206, 470], [211, 500], [232, 547], [148, 547], [156, 513], [171, 483]]), ANTE, { h: 3, tom: 0.32 });
    // a peça sextavada do cotovelo e as barbatanas que sobem dos dois lados dela
    const face = (n) => 0.44 + 0.2 * n.y + 0.1 * n.x, eixo = (l) => W3(l.flatMap(([d, y, z]) => [[181 + d, y, z], [181 - d, y, z]]));
    talha(q, 'k_cotovelo', eixo([[9.5, 403, 1088], [18, 428, 1088], [10, 461, 1084], [7.5, 409, 1104], [11, 431, 1111], [7.5, 453, 1101]]), ANTE, { g: 1.7, tom: (n) => 0.5 + 0.34 * n.y });
    talha(q, 'k_barbatana', W3([[214, 397, 1098], [235, 438, 1072], [229, 444, 1100], [206, 440, 1090], [226, 478, 1072], [212, 470, 1080]]), ANTE, { g: 1.7, tom: face });
    talha(q, 'k_barbatana', W3([[158, 408, 1096], [136, 442, 1070], [143, 447, 1097], [166, 444, 1090], [146, 476, 1070], [160, 470, 1080]]), ANTE, { g: 1.7, tom: face });
    for (const [l, t] of [[[[30, 455], [37, 446], [47, 462], [50, 484], [42, 509], [35, 498], [28, 476]], 0.52], [espelho(100, [[30, 455], [37, 446], [47, 462], [50, 484], [42, 509], [35, 498], [28, 476]]), 0.42]]) chapa(q, 'k_asa', SA, f(l), ANTE, { h: 9, b: 2.2, fundo: -3, tom: t, lado: 0.06, cortes: [[f([[l[4][0], 520], [l[1][0], 430]]), 0.16, -0.12]] });
    // punho em anel grosso, em três segmentos
    for (const [a, b, t] of [[-80, 22, 0.52], [26, 172, 0.56], [176, 276, 0.38]]) { const m = (a + b) / 2; chapa(q, 'k_punho', SA, f([[a, 549.5], [b, 549.5], [b, 568], [a, 568]]), ANTE, { h: 7.6, b: 2.2, fundo: -5, cai: 1, tom: t, lado: 0.1, cortes: [[f([[m - 16, 575], [m - 16, 540]]), 0.03, 0.08], [f([[m + 16, 540], [m + 16, 575]]), 0.03, -0.08]] }); }
    const pulso = (y) => { const t = sm(y, 560, 574); return () => pesos({ LeftForeArm: 1 - t, LeftHand: t }); }; loft(q, 'k_fole', [[558, 24], [564, 25.5], [569, 23], [574, 25.5], [580, 22]].map(([y, r], i) => [Array.from({ length: 12 }, (_, j) => { const a = j / 12 * 2 * Math.PI; return Object.assign(dq([lerp(215, 218, i / 4) + r * 0.82 * Math.cos(a), y, lerp(1021, 1012, i / 4) + r * Math.sin(a)]), { mix: [0, M.ferro, i % 2 ? 0.26 : 0.03, 0] }); }), pulso(y)]), so);

    // ---------- os dois núcleos ----------
    const gomo = (i, j) => (j === 1 && i % 5 === 0 ? 0.26 : 0);
    { const S = plano(DOMO.em(0, 0), N, U); pilha('ombro', 'k_nucleo', S, [[33.4, -10, 0.42], [32.8, 3.6, 0.62], [30.8, 5.8, 0.56], [25, 6.4, 0.4], [23.6, 3.8, 0.74], [20.4, 5.8, 0.88], [15, 7.2, 1]], OMBRO, 20, gomo); }
    { const c = SA.em(CEN * GRAU * RF, 497), n = V(0.92, 0.08, 0.36).normalize(), S = plano(c, n); pilha(q, 'k_nucleo', S, [[26, -14, 0.42], [25.4, 6.4, 0.62], [23.8, 8.4, 0.56], [19.4, 8.9, 0.4], [18.2, 7, 0.74], [15.6, 8.8, 0.86], [6, 9.6, 0.9]], ANTE, 20, gomo);
      const star = Array.from({ length: 16 }, (_, i) => { const a = (i + 0.5) / 16 * 2 * Math.PI, x = [11.6, 9, 5.8, 9][(i + 0) % 4]; return [x * Math.sin(a + 0.6), x * Math.cos(a + 0.6)]; }); pilhaEstrela(S, star); }
    function pilhaEstrela(S, l) { const P = {}, F = []; l.forEach(([x, y], i) => { P['a' + i] = S.em(x, y).addScaledVector(S.N, 7 / ESC); P['b' + i] = S.em(x, y).addScaledVector(S.N, 10.8 / ESC); const j = (i + 1) % l.length; F.push(`a${i} a${j} b${j} b${i}`); }); P.c = S.em(0, 0).addScaledVector(S.N, 11.3 / ESC); l.forEach((_, i) => F.push(`c b${i} b${(i + 1) % l.length}`)); tinta(M.ferro, 0.5, 1); k.malha('antebracoE', 'k_nucleo', P, F, ANTE, { ...so, funda: 0 }); }

    // ---------- mão ----------
    const mo = 'maoE', costas = V(0.975, 0.2, 0.04).normalize(), tomMao = (n) => 0.38 + 0.16 * n.dot(costas) + 0.07 * n.y;
    talha(mo, 'k_mao', W3([[199, 576, 992], [231, 573, 988], [233, 573, 1030], [201, 576, 1031], [199, 590, 980], [237, 598, 967], [238, 600, 1030], [235, 614, 960], [237, 618, 981], [235, 617, 1000], [230, 612, 1021], [212, 616, 962], [213, 620, 982], [212, 618, 1000], [209, 612, 1018]]), MAO, { g: 0.8, tom: () => -0.03, quina: 0.2 });
    { const S = plano(dq([240, 594, 1001]), costas), D = (l, o) => chapa(mo, 'k_dorso', S, l, MAO, { h: 4.6, b: 1.7, fundo: -7, lado: 0.04, ...o });
      D([[-17, 20], [-2.4, 20], [-2.2, -21], [-9, -20], [-16, -23], [-27, -23], [-30, -16], [-27, 2]], { tom: 0.52, acesos: [risco([[-12, 9, 3.4], [-14.5, 0, 4.6], [-17, -9, 2.6]])], cortes: [[[[-21, -25], [-15, 22]], 0.09, 0.1]] });
      D([[0.4, 20], [17, 20], [25, 3], [28, -13], [23, -19], [13, -18], [6, -22], [0.6, -21]], { tom: 0.48, acesos: [risco([[14, 2, 3], [13.5, -11, 3]])], cortes: [[[[17, 22], [20, -25]], 0.09, -0.08]] }); }
    { const S = plano(dq([200, 596, 1000]), V(-0.99, -0.12, 0.1)), D = (l, o) => chapa(mo, 'k_palma', S, l, MAO, { h: 3.4, b: 1.5, fundo: -6, lado: 0.03, ...o }); D([[-26, 9], [-4, 11], [4, -2], [6, -15], [-7, -19], [-24, -15]], { tom: 0.44, cortes: [[[[-15, -25], [-13, 15]], 0.03, 0.05]] }); D([[-22, 18], [0, 18], [-3, 13.4], [-25, 11.6]], { tom: 0.36 }); D([[8, 14], [19, 9], [25, -3], [17, -12], [9, -12], [7, 0]], { tom: 0.46, h: 5 }); }
    talha(mo, 'k_base', W3([[199, 572, 1000], [205, 570, 984], [213, 575, 977], [188, 592, 970], [184, 587, 979], [193, 580, 990], [198, 599, 972], [208, 592, 970], [204, 598, 988], [194, 575, 972]]), MAO, { g: 1.6, tom: tomMao });
    /** Cada falange é um bloco chanfrado preso ao seu osso; entre elas, a junta escura e o nó por cima. */
    for (const [n, r] of [['Index', 9.4], ['Middle', 9.6], ['Ring', 9.4], ['Pinky', 8.4], ['Thumb', 10]]) { const J = DEDO[n].map((x) => dq(x));
      for (let i = 0; i < 3; i++) { const a = J[i], b = J[i + 1], t = b.clone().sub(a).normalize(), X = n === 'Thumb' ? V(0.5, 0.3, 0.8) : V(0, 0, 1); X.addScaledVector(t, -X.dot(t)).normalize(); const Y = t.clone().cross(X).normalize(); if (n !== 'Thumb' ? Y.dot(i ? costas.clone().addScaledVector(V(0, -1, 0), i) : costas) < 0 : Y.dot(V(0.2, -0.6, 0.8)) < 0) Y.negate();
        const c = r * (1 - 0.06 * i), w = pw(`LeftHand${n}${i + 1}`), L = a.distanceTo(b) * ESC, em = (x, u, v) => a.clone().addScaledVector(t, x / ESC).addScaledVector(X, u * c / ESC).addScaledVector(Y, v * c / ESC), ponta = i === 2, de = i ? 3.6 : 5.6, ate = ponta ? L + 1 : L - 3.4, tom = (m) => 0.4 + 0.18 * m.dot(Y) + 0.07 * m.y;
        const cx = ponta ? [[de, 0.86, 0.86, -0.72], [ate, 0.62, 0.5, -0.56]] : [[de, 0.88, 0.88, -0.74], [ate, 0.84, 0.82, -0.72]]; talha(mo, 'k_dedo', cx.flatMap(([x, u, v, v2]) => [em(x, u, v), em(x, -u, v), em(x, u, v2), em(x, -u, v2)]), w, { g: 1.25, tom });
        tinta(M.ferro, 0.12); k.rocha(mo, 'k_junta', [-0.7, 0.7].flatMap((u) => Array.from({ length: 5 }, (_, j) => { const g2 = j / 5 * 2 * Math.PI; return em(Math.cos(g2) * c * 0.66, u, Math.sin(g2) * 0.66); })), w, so);
        const alto = i ? 0.92 : 1.12, lar = i ? 0.56 : 0.72; const NO = [[-0.5, lar, 0.3], [0.5, lar, 0.3], [-0.36, lar * 0.8, alto], [0.36, lar * 0.8, alto]].flatMap(([x, u, v]) => [em(x * c, u, v), em(x * c, -u, v)]); if (i) { tinta(M.ferro, 0.66); k.rocha(mo, 'k_no', NO, w, so); } else talha(mo, 'k_no', NO, w, { g: 0.9, tom: (m) => tom(m) + 0.06 }); } }
  });
  void casco;
}
