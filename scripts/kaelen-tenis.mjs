// O tênis de cano alto do Kaelen, esculpido sobre kaelen-tenis.webp: cabedal de couro em peças costuradas, biqueira de borracha, tira do tornozelo, contraforte, gola acolchoada com a boca aberta, língua, cadarço trançado em X com ilhoses e a sola grossa com friso, dentes e vão do arco. Chamado por corpo-kaelen.mjs.
// O pé se desenha em [u, y, v]: u para fora, y a altura da folha do corpo e v do tornozelo para a ponta. O couro segue a cor da jaqueta; o creme da borracha e do cadarço vem de um ladrilho liso da pintura (`creme`).
import * as T from 'three';
import { V } from './kit-blocos.mjs';
import { GRAU, lerp, sm } from './kit-folha.mjs';
import { criarChapas, risco } from './kaelen-ferro.mjs';

/** Fatias do cabedal, da sola para cima: [passo ao longo do peito do pé, altura, calcanhar, ponta, meia largura]. */
const FATIA = [[-4, 1050, -51, 150, 39.5], [6, 1042, -52, 151, 39.5], [15, 1032, -52.5, 149, 38.5], [27, 1023, -52.5, 140, 37], [44, 1017, -52, 121, 35.5], [62, 1012, -51.5, 101, 34], [80, 1004.5, -49, 83, 33], [98, 993, -44.5, 67, 31.5], [116, 980, -40, 54, 30], [133, 966, -38.5, 43, 30], [150, 952, -38, 34, 30], [172, 932, -36, 27, 28]];
/** Contorno da sola visto de cima. */
const PLANTA = [[0, -62], [19, -60.5], [33, -51], [40, -30], [41, 0], [43.5, 32], [45.3, 66], [46, 96], [42, 124], [32, 146], [16, 158], [0, 161]];
const RP = 62;

export function tenisKaelen({ k, M, CX, ESC, folha }) {
  const { tris, dq, px, pesos, lado, loft, par } = k, cor = (mt, t) => [0, mt, t, 0], G = 20 * GRAU, noPe = ([u, y, v]) => dq([128 + u * Math.cos(G) + v * Math.sin(G), y, 1048 - v * Math.cos(G) + u * Math.sin(G)]), creme = !!folha?.pecas.creme;
  /** A ponta dobra com os dedos, e o peito do pé mais à frente, para não amassar o cadarço; o cano, por dentro da calça, acompanha a canela. */
  const PESO = (p) => { const [x, y, z] = px(p), alto = 0.6 * Math.max(0, 1036 - y), t = sm(z, 988 - alto, 948 - alto), c = 1 - sm(y, 978, 1014), s = lado(x); return pesos({ [s + 'Foot']: (1 - t) * (1 - c), [s + 'Leg']: (1 - t) * c, [s + 'ToeBase']: t }); };
  const { chapa, poe, vert, normal } = criarChapas({ k, CX, ESC, mat: M.tenis, par: true, claro: 0 });
  /** O que `f` desenhar é de borracha creme, com o tom de cada vértice. */
  const emCreme = (f) => { const n = tris.length; f(); if (creme) for (let i = n; i < tris.length; i++) { const t = tris[i]; t.forEach((v, j) => { t[j] = { ...v, ladrilho: ['creme', 0.5, 0.5] }; }); } };
  const fatia = (t) => { let i = 0; while (i < FATIA.length - 2 && t > FATIA[i + 1][0]) i++; const a = FATIA[Math.max(0, i - 1)], b = FATIA[i], c = FATIA[i + 1], d = FATIA[Math.min(FATIA.length - 1, i + 2)], x = T.MathUtils.clamp((t - b[0]) / (c[0] - b[0]), -0.4, 1.4); return b.slice(1).map((q, j) => { const p0 = a[j + 1], r = c[j + 1], p3 = d[j + 1]; return q + 0.5 * x * (r - p0 + x * (2 * p0 - 5 * q + 4 * r - p3 + x * (3 * (q - r) + p3 - p0))); }); };
  /** Superfície do cabedal: ângulo em volta do pé (0 = ponta, 90 = fora, 180 = calcanhar) e passo da sola para o cano. */
  const PE = { em: (a, t) => { const g = a / RP, [y, h, f, w] = fatia(t), c = Math.cos(g), s = Math.sin(g), m = (h + f) / 2, L = (f - h) / 2, v = m + L * Math.sign(c) * Math.abs(c) ** 0.9, x = (v - h) / (f - h), larg = f > 90 ? 0.86 + 0.2 * Math.sin(Math.PI * T.MathUtils.clamp(x * 0.92 - 0.12, 0, 1)) : 1; return noPe([w * larg * Math.sign(s) * Math.abs(s) ** 0.82, y, v]); } };
  { const q = PE.em(90 * GRAU * RP, 10), e = 0.4, a = PE.em(90 * GRAU * RP + e, 10).sub(PE.em(90 * GRAU * RP - e, 10)), b = PE.em(90 * GRAU * RP, 10 + e).sub(PE.em(90 * GRAU * RP, 10 - e)); PE.vira = a.cross(b).dot(q.sub(noPe([0, 1040, 40]))) < 0; }
  const nor = (u, v) => normal(PE, u, v), sobre = (u, v, h) => PE.em(u, v).addScaledVector(nor(u, v), h / ESC), voltado = (t, ref, faixa) => Object.assign(t[1].p.clone().sub(t[0].p).cross(t[2].p.clone().sub(t[0].p)).dot(ref) < 0 ? [t[0], t[2], t[1]] : t, { faixa, casca: true });
  /** `costura`: linha escura fina pousada `h` acima da superfície, em vez de um sulco aberto. */
  const g = (l) => l.map(([a, t, w]) => (w === undefined ? [a * GRAU * RP, t] : [a * GRAU * RP, t, w])), costura = (l, h = 3, w = 1.4, t = 0.04) => { const P = []; l.forEach(([u, v], i) => { if (i) { const [a, c] = l[i - 1], n = Math.max(1, Math.round(Math.hypot(u - a, v - c) / 15)); for (let j = 1; j < n; j++) P.push([lerp(a, u, j / n), lerp(c, v, j / n), w]); } P.push([u, v, w]); }); const q = risco(P), m = P.length, X = q.map(([u, v]) => vert(sobre(u, v, h), PESO, cor(M.tenis, t))), novos = []; for (let i = 0; i + 1 < m; i++) { const F = [X[i], X[i + 1], X[2 * m - 2 - i], X[2 * m - 1 - i]]; for (const f of [[0, 1, 2], [0, 2, 3]]) novos.push(voltado(f.map((x) => F[x]), nor(...P[i]), 'costura')); } poe('pe', 'k_costura', novos); }, dois = (f) => { for (const s of [1, -1]) f((l) => g(l.map(([a, ...r]) => [s * a, ...r])), s); };
  const couro = (o) => ({ h: 1.7, b: 1.1, fundo: -2, quina: 0.48, lado: 0.02, tol: 1, some: (m) => m[1] < 1, sulco: 0.5, ...o });

  k.nova(null, () => {
    // o corpo por baixo das peças: couro escuro, e a boca: a gola preta estofada que dobra para dentro
    const volta = (t, f = 1, n = 14) => { const l = Array.from({ length: n }, (_, i) => PE.em(i / n * 2 * Math.PI * RP, t)), o = l.reduce((s, q) => s.add(q), V()).divideScalar(n); return l.map((q) => o.clone().lerp(q, f)); }, pinta = (l, mt, t) => l.map((q) => Object.assign(q, { mix: cor(mt, t) }));
    loft('pe', 'k_forma', [[volta(6, 0.04), 0.12], [volta(-2, 0.98), 0.12], [volta(27, 0.98), 0.12], [volta(62, 0.92), 0.12], [volta(98, 0.93), 0.12], [volta(134), 0.12], [volta(122, 0.04), 0.02]].map(([l, t]) => [pinta(l, M.tenis, t), PESO]), par);
    // a gola sobe atrás e dos lados e abre na frente para a língua
    const anel = (dy, f) => Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 2 * Math.PI, c = Math.cos(a), q = PE.em(a * RP, 133), o = PE.em(0, 133).lerp(PE.em(Math.PI * RP, 133), 0.5); return o.lerp(q, f).add(V(0, (dy + 3 * Math.max(0, c) ** 2) / ESC, 0)); });
    loft('pe', 'k_gola', [[anel(-4, 1.03), 0.6], [anel(4, 1.12), 0.9], [anel(9, 0.98), 0.95], [anel(5, 0.82), 0.6], [anel(-16, 0.76), 0], [anel(-17, 0.04), 0]].map(([l, t]) => [pinta(l, M.breu, t), PESO]), { ...par, cinta: true });

    // biqueira de borracha, com o vinco duplo em volta
    emCreme(() => { chapa('pe', 'k_biqueira', PE, g([[-68, -3], [68, -3], [66, 12], [58, 30], [44, 44], [24, 51], [0, 53], [-24, 51], [-44, 44], [-58, 30], [-66, 12]]), PESO, couro({ h: 2.6, b: 1.3, quina: 0.6, tol: 0.65, lado: 0.02, tom: (a, t) => 0.4 + 0.13 * sm(t, 4, 30) })); });
    emCreme(() => { costura(g([[-56, 17], [-30, 25], [0, 27.5], [30, 25], [56, 17]]), 3.2, 1, 0.02); costura(g([[-60, 24], [-42, 39], [-22, 46.5], [0, 48.5], [22, 46.5], [42, 39], [60, 24]]), 3.2, 0.9, 0.1); });
    // o peito: a língua por baixo do cadarço, até sair por cima da gola
    chapa('pe', 'k_lingua', PE, g([[-17, 55], [17, 55], [22, 84], [28, 112], [38, 136], [46, 152], [40, 164], [20, 171], [-20, 171], [-40, 164], [-46, 152], [-38, 136], [-28, 112], [-22, 84]]), PESO, couro({ h: 1.6, tom: (a, t) => 0.26 + 0.001 * (t - 60), fundo: -4 }));
    dois((f, s) => { const o = (x) => couro({ tom: (a, t) => 0.39 + 0.0003 * t, ...x });
      // a pala dos ilhoses, que desce até a sola na frente
      chapa('pe', 'k_couro', PE, f([[70, 0], [85, 0], [84, 16], [80, 30], [76.5, 46], [71.5, 62], [66, 97], [38, 97], [31, 76], [26, 55], [46, 46], [60, 32], [68, 13]]), PESO, o({ h: 2.7, tom: (a, t) => 0.3 + 0.0005 * t }));
      costura(f([[80.8, 6], [80, 17], [76, 31], [72.5, 46.5], [67.5, 62], [62, 96]]), 3.3);
      // o painel do lado
      chapa('pe', 'k_couro', PE, f([[84, 0], [130, 0], [133, 26], [142, 53], [155, 73], [168, 81], [179.6, 83], [179.6, 97], [65, 97], [70.5, 62], [75.5, 46], [79, 30], [83, 16]]), PESO, o({ h: 1.2, cortes: [[f(s > 0 ? [[118, 0], [104, 100]] : [[104, 100], [118, 0]]), 0, 0.05]] })); });
    // o vão escuro que separa as peças: na beira da pala e em volta do contraforte
    dois((f) => costura(f([[85.7, 6], [85, 16], [81, 30], [77.5, 46], [72.5, 62], [67, 96]]), 1.9, 1.8, 0));
    costura(g([[126.8, 1], [130.8, 26], [139.8, 53], [152, 73.5], [165.5, 82.5], [180, 85.5], [194.5, 82.5], [208, 73.5], [220.2, 53], [229.2, 26], [233.2, 1]]), 2.5, 1.8, 0);
    // contraforte redondo atrás, com a costura acompanhando a beira
    chapa('pe', 'k_couro', PE, g([[128, 0], [232, 0], [228, 26], [219, 52], [207, 72], [194, 81], [180, 84], [166, 81], [153, 72], [141, 52], [132, 26]]), PESO, couro({ h: 3.2, tom: (a, t) => 0.31 + 0.0008 * t, cortes: [[g([[172, 0], [176, 80]]), 0, 0.06]] }));
    costura(g([[134, 1], [138, 25], [146.5, 48], [161, 69], [180, 77], [199, 69], [213.5, 48], [222, 25], [226, 1]]), 3.6);
    // a tira do tornozelo, inteira por trás, com a ponta de cada lado furada para o último cadarço
    chapa('pe', 'k_tira', PE, g([[41, 100], [66, 99], [100, 96], [140, 90], [180, 87], [220, 90], [260, 96], [294, 99], [319, 100], [322, 128], [313, 137], [290, 136], [250, 132], [180, 131], [110, 132], [70, 136], [47, 137], [38, 128]]), PESO, couro({ h: 3.4, b: 1.6, tom: (a, t) => 0.34 + 0.002 * (t - 95) }));
    costura(g([[70, 103], [110, 100], [145, 95.5], [180, 93], [215, 95.5], [250, 100], [290, 103]]), 4);

    // ilhoses e cadarço: uma barra embaixo e cinco cruzamentos, um por cima do outro
    const FURO = [[33, 61], [37, 71.5], [41, 82], [45.5, 92.5], [49, 105.5], [50, 122]], no = (i, s, h) => { const [a, t] = FURO[i], u = s * a * GRAU * RP, e = 0.4, q = PE.em(u, t), n = PE.em(u + e, t).sub(PE.em(u - e, t)).cross(PE.em(u, t + e).sub(PE.em(u, t - e))).normalize().multiplyScalar(PE.vira ? -1 : 1); return [q.clone().addScaledVector(n, h / ESC), n]; };
    for (const s of [1, -1]) FURO.forEach((_, i) => { const alto = i > 3 ? 3.6 : 2.9, [c, n] = no(i, s, alto), X = V(0, 1, 0).addScaledVector(n, -n.y).normalize(), Y = n.clone().cross(X), novos = [], at = (r, j, h) => c.clone().addScaledVector(X, r * Math.cos(j * Math.PI / 3) / ESC).addScaledVector(Y, r * Math.sin(j * Math.PI / 3) / ESC).addScaledVector(n, h / ESC); for (let j = 0; j < 6; j++) for (const [r0, h0, r1, h1, t] of [[4.8, -0.4, 3, 1.1, 0.2], ...(j % 2 ? [] : [[3, 1.1, 0, 0.4, 0]])]) { const q = r1 ? [at(r0, j, h0), at(r0, j + 1, h0), at(r1, j + 1, h1), at(r1, j, h1)] : [at(r0, j, h0), at(r0, j + 1, h0), at(r0, j + 2, h0), at(0, 0, h1)]; for (const l of [[0, 1, 2], [0, 2, 3]]) { const f = l.map((x) => vert(q[x], PESO, cor(M.tenis, t))), m = f[1].p.clone().sub(f[0].p).cross(f[2].p.clone().sub(f[0].p)); novos.push(Object.assign(m.dot(n) < 0 ? [f[0], f[2], f[1]] : f, { faixa: 'i' + r0, casca: true })); } } poe('pe', 'k_ilhos', novos); });
    /** Um lance de cadarço, chato e curvo, de um ilhós a outro. */
    const lance = (i, s0, j, s1, sobe, l = 3.5) => { const [a, na] = no(i, s0, 3.4), [b, nb] = no(j, s1, 3.4), P = [0, 0.2, 0.5, 0.8, 1].map((x) => { const n = na.clone().lerp(nb, x).normalize(), m = a.clone().lerp(b, x), F = Math.sin(Math.PI * x); const u = lerp(s0 * FURO[i][0], s1 * FURO[j][0], x) * GRAU * RP, t = lerp(FURO[i][1], FURO[j][1], x), q = PE.em(u, t).addScaledVector(n, 3.4 / ESC); return { p: m.lerp(q, 0.8).addScaledVector(n, (sobe * F ** 0.7) / ESC), n, x }; });
      const T3 = P.map(({ p, n, x }, i2) => { const t = P[Math.min(4, i2 + 1)].p.clone().sub(P[Math.max(0, i2 - 1)].p).normalize(), S = t.clone().cross(n).normalize(), N = S.clone().cross(t).normalize(), r = x === 0 || x === 1 ? 0.72 : 1; if (N.dot(n) < 0) N.negate(); return { N, v: [[-1, -0.5, 0.3], [-0.5, 0.75, 0.5], [0.5, 0.75, 0.56], [1, -0.5, 0.36]].map(([a2, b2, tom]) => vert(p.clone().addScaledVector(S, a2 * l * r / ESC).addScaledVector(N, b2 * 2.2 / ESC), PESO, cor(M.tenis, tom))) }; }), novos = [];
      for (let q = 0; q < 4; q++) for (let c = 0; c < 3; c++) { const F = [T3[q].v[c], T3[q + 1].v[c], T3[q + 1].v[c + 1], T3[q].v[c + 1]]; for (const f3 of [[0, 1, 2], [0, 2, 3]]) novos.push(voltado(f3.map((x) => F[x]), T3[q].N, 'c')); } poe('pe', 'k_cadarco', novos); };
    emCreme(() => { lance(0, 1, 0, -1, 1.6); for (let i = 0; i < 5; i++) { const s = i % 2 ? 1 : -1; lance(i, s, i + 1, -s, 0.9); lance(i, -s, i + 1, s, i < 4 ? 3.6 : 2.4); } });

    // ---------- sola ----------
    emCreme(() => { const C = new T.CatmullRomCurve3([...PLANTA, ...PLANTA.slice(1, -1).reverse().map(([u, v]) => [-u, v])].map(([u, v]) => V(u, 0, v)), true, 'centripetal'), AMOSTRA = Array.from({ length: 1201 }, (_, i) => i / 2400).map((x) => [x, C.getPointAt(x)]), acha = (i, q) => AMOSTRA.reduce((m, [x, p]) => { const e = Math.abs(p[i] - q[1]) + (i === 'x' && Math.sign(p.z - 50) !== q[2] ? 1e3 : 0); return e < m[1] ? [x, e] : m; }, [0, 1e9])[0];
      // os dentes, do calcanhar à ponta: [eixo, valor, extremo] e se o trecho que começa ali é recorte; o outro lado é o espelho
      const MEIA = [['x', 9, -1, 1], ['x', 15, -1, 0], ['z', -51, 0, 0], ['z', -37, 0, 1], ['z', -31, 0, 0], ['z', -15, 0, 1], ['z', -9, 0, 0], ['z', -1, 0, 0], ['z', 5, 0, 0], ['z', 27, 0, 0], ['z', 33, 0, 0], ['z', 52, 0, 1], ['z', 58, 0, 0], ['z', 78, 0, 1], ['z', 84, 0, 0], ['z', 103, 0, 1], ['z', 109, 0, 0], ['z', 127, 0, 1], ['z', 133, 0, 0], ['z', 147, 0, 0], ['x', 17, 1, 1], ['x', 10, 1, 0]].map(([e, v, l, vao]) => { const x = acha(e, [0, v, l]), p = C.getPointAt(x), t = C.getTangentAt(x), n = V(t.z, 0, -t.x); if (n.x * p.x + n.z * (p.z - 50) < 0) n.negate(); return { u: p.x, v: p.z, n, vao }; });
      const P = [...MEIA, ...MEIA.map((q, i) => ({ u: -q.u, v: q.v, n: V(-q.n.x, 0, q.n.z), vao: i ? MEIA[i - 1].vao : 0 })).reverse()];
      /** Quanto a sola sobe do chão: o vão do arco e a ponta, que levanta um pouco. */
      const chao = (v) => 1079 - 8.5 * sm(v, -1, 5) * (1 - sm(v, 27, 33)) - 5 * sm(v, 118, 160), topo = (v) => 1044.5 - 1.5 * sm(v, 90, 150), novos = [], at = (q, f, y) => noPe([q.u + q.n.x * f, y, q.v + q.n.z * f]);
      const quad = (l, m, ref, faixa) => { const f = l.map((p, i) => vert(p, PESO, cor(M.tenis, Array.isArray(m) ? m[i] : m))); for (const [a, b, c] of [[0, 1, 2], [0, 2, 3]]) { const t = [f[a], f[b], f[c]], n = t[1].p.clone().sub(t[0].p).cross(t[2].p.clone().sub(t[0].p)); novos.push(Object.assign(n.dot(ref) < 0 ? [t[0], t[2], t[1]] : t, { faixa, casca: true })); } };
      const nivel = [[-12, 1.5, 0.4], [-0.6, 0.4, 0.56], [0, 7.2, 0.42], [-1.6, 8.6, 0.05], [1.8, 10.6, 0.54]]; // [para fora, abaixo do topo, tom]: a borda de cima, o friso escuro e o bloco
      P.forEach((q, i) => { const r = P[(i + 1) % P.length], fora = noPe([q.n.x, 0, q.n.z]).sub(noPe([0, 0, 0])), y = (z, d) => topo(z.v) + d; for (let j = 0; j + 1 < nivel.length; j++) { const [f0, d0, t0] = nivel[j], [f1, d1, t1] = nivel[j + 1]; quad([at(q, f0, y(q, d0)), at(r, f0, y(r, d0)), at(r, f1, y(r, d1)), at(q, f1, y(q, d1))], [t0, t0, t1, t1], fora.clone().add(V(0, 0.6 * ESC / ESC, 0)), 's' + j); }
        const [f, d, t] = nivel.at(-1), b0 = chao(q.v), b1 = chao(r.v), rec = 9, h0 = b0 - rec, h1 = b1 - rec, g2 = 4.5; quad([at(q, f, y(q, d)), at(r, f, y(r, d)), at(r, f, h1), at(q, f, h0)], [t, t, t - 0.1, t - 0.1], fora, 'muro');
        if (!q.vao) quad([at(q, f, h0), at(r, f, h1), at(r, f - 0.6, b1), at(q, f - 0.6, b0)], [t - 0.1, t - 0.1, t - 0.16, t - 0.16], fora, 'muro');
        else { const baixo = V(0, -1, 0), a = at(q, f, h0), b = at(r, f, h1), c = at(r, f - g2, h1), e = at(q, f - g2, h0), a2 = at(q, f - 0.6, b0), b2 = at(r, f - 0.6, b1), c2 = at(r, f - g2, b1), e2 = at(q, f - g2, b0), ao = b.clone().sub(a); quad([a, b, c, e], 0.1, baixo, 'teto'); quad([e, c, c2, e2], 0.16, fora, 'fundo'); quad([a, e, e2, a2], 0.24, ao, 'l0'); quad([b, c, c2, b2], 0.24, ao.clone().negate(), 'l1'); } });
      const tampa = (f, y, t, ref) => { const o = (v) => noPe([0, y(v), v]); P.forEach((q, i) => { const r = P[(i + 1) % P.length]; const a = at(q, f(q), y(q.v)), b = at(r, f(q), y(r.v)); quad([a, b, o(T.MathUtils.clamp(r.v, -40, 130)), o(T.MathUtils.clamp(q.v, -40, 130))], t, ref, 'tampa' + t); }); }; tampa((q) => (q.vao ? 1.8 - 4.5 : 1.2), chao, 0.12, V(0, -1, 0)); poe('pe', 'k_sola', novos); });
  });
}
