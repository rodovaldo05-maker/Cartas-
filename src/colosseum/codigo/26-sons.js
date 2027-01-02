var TA = Math.PI * 2, iG = 20407, cM = () => (iG = iG * 16807 % 2147483647) / 2147483647, qA = () => cM() * 2 - 1;
function E4(a46, e, t = 0.9) {
  let o = Math.floor(32e3 * a46), r = new Float32Array(o), n = 0;
  for (let c = 0; c < o; c++) r[c] = e(c / 32e3, c), n = Math.max(n, Math.abs(r[c]));
  let s = t / (n || 1), i = Math.min(o, 32e3 * 0.02);
  for (let c = 0; c < o; c++) r[c] *= s * Math.min(1, (o - c) / i);
  return { a: r };
}
var cG = (a46, e, t, o, r = 0.9) => {
  let n = 0;
  return E4(r, (s) => {
    let c = TA * (e * s + (a46 - e) / 26 * (1 - Math.exp(-26 * s)));
    return n += 0.32 * (qA() - n), Math.tanh(1.5 * (Math.sin(c) * Math.exp(-s / t) + 0.42 * Math.sin(c * 1.594 + 0.4) * Math.exp(-s / (t * 0.34)) + o * n * (Math.exp(-s / 9e-3) + 0.25 * Math.exp(-s / 0.06))));
  });
}, _m = (a46, e, t, o = 0) => {
  let r = 0, n = o, s = Math.exp(-1 / (4e-3 * 32e3)), i = e.map(([c, l, A]) => {
    let p = TA * a46 * c / 32e3, u = Math.exp(-1 / (A * 32e3));
    return [2 * u * Math.cos(p), u * u, 0, -l * Math.sin(p) / u];
  });
  return { ...E4(t, (c) => {
    r = 0.5 * r + 0.5 * qA();
    let l = n * r;
    n *= s;
    for (let A of i) {
      let p = A[2];
      l += p;
      let u = A[0] * p - A[1] * A[3];
      A[3] = p, A[2] = u;
    }
    return l * Math.min(1, c * 900);
  }), f: a46 };
};
function iM(a46, e, t, o, r = 0.18) {
  let n = Math.round(32e3 / a46 - 0.5), s = new Float32Array(n + 1), i = new Float32Array(n + 1), c = 0, l = 0;
  for (let d = 0; d <= n; d++) c += t * (qA() - c), i[d] = c, l += c / (n + 1);
  let A = Math.max(1, Math.round(n * r));
  for (let d = 0; d <= n; d++) s[d] = i[d] - l - (d >= A ? i[d - A] - l : 0);
  let p = 0, u = Math.exp(-1 / (e * a46));
  return { ...E4(o, () => {
    let d = (p + 1) % (n + 1), f = s[p];
    return s[p] = u * 0.5 * (s[p] + s[d]), p = d, f;
  }), f: 32e3 / (n + 0.5) };
}
function Em(a46, e, t, { volta: o = 2, sopro: r = 0, treme: n = 0, satura: s = 0 } = {}) {
  let i = 32e3 * o, c = new Float32Array(i);
  for (let A of e) for (let p = 1; p * a46 < 9e3; p++) {
    let u = t(p, p * a46);
    if (Math.abs(u) < 5e-3) continue;
    let d = Math.round((p * a46 + A * p ** 0.7) * o) / o, f = 2 * Math.cos(TA * d / 32e3), x = cM() * TA, M = Math.sin(x - TA * d / 32e3), R = Math.sin(x - 2 * TA * d / 32e3);
    for (let _ = 0; _ < i; _++) {
      let E = f * M - R;
      R = M, M = E, c[_] += E * u;
    }
  }
  if (r) {
    let A = 0, p = 0, u = new Float32Array(i + 1600);
    for (let d = 0; d < u.length; d++) A += 0.35 * (qA() - A), p += 0.05 * (A - p), u[d] = (A - p) * r;
    for (let d = 0; d < i; d++) c[d] += d < 1600 ? u[d] * (d / 1600) + u[i + d] * (1 - d / 1600) : u[d];
  }
  let l = 0;
  for (let A = 0; A < i; A++) n && (c[A] *= 1 + n * Math.sin(TA * 5.5 * A / 32e3)), s && (c[A] = Math.tanh(c[A] * s)), l = Math.max(l, Math.abs(c[A]));
  for (let A = 0; A < i; A++) c[A] *= 0.8 / l;
  return { a: c, f: a46, volta: true };
}
var Tm = (a46, e, t) => Math.exp(-(((a46 - e) / t) ** 2)), rn0 = { grave: () => cG(128, 62, 0.21, 1.1, 1), taiko: () => cG(196, 98, 0.17, 1.2, 0.7), couro: () => {
  let a46 = 0, e = 0;
  return E4(0.24, (t) => (a46 += 0.55 * (qA() - a46), e += 0.09 * (a46 - e), (a46 - e) * Math.exp(-t / 0.045) + 0.6 * Math.sin(TA * 215 * t) * Math.exp(-t / 0.04)));
}, aro: () => _m(820, [[1, 1, 0.022], [2.1, 0.7, 0.014], [3.4, 0.4, 8e-3]], 0.14, 0.7), chocalho: () => {
  let a46 = 0;
  return E4(0.09, (e) => {
    let t = qA(), o = t - a46;
    return a46 = t, o * Math.min(1, e * 160) * Math.exp(-e / 0.018);
  }, 0.7);
}, metal: () => _m(410, [[1, 0.7, 0.16], [1.73, 0.8, 0.13], [2.67, 0.7, 0.2], [4.1, 0.45, 0.1], [5.9, 0.35, 0.07]], 0.7, 0.8), vapor: () => {
  let a46 = 0;
  return E4(0.42, (e) => {
    let t = qA(), o = t - 0.6 * a46;
    return a46 = t, o * Math.min(1, e * 30) * Math.exp(-e / 0.1);
  }, 0.6);
}, bolha: () => {
  let a46 = 0;
  return E4(0.2, (e) => (a46 += TA * (260 + 2600 * e) / 32e3, Math.sin(a46) * Math.min(1, e * 300) * Math.exp(-e / 0.045)));
}, gongo: () => _m(98, [[1, 1, 1.6], [1.48, 0.6, 1.2], [2.11, 0.7, 1.4], [2.9, 0.4, 0.8], [4.17, 0.3, 0.5], [6.3, 0.18, 0.3]], 3.6, 0.3), alaude: () => iM(147, 1.3, 0.55, 1.8), koto: () => iM(330, 1.1, 0.9, 1.6, 0.09), baixo: () => iM(73, 1, 0.32, 1.6, 0.25), cravo: () => iM(262, 0.55, 1, 0.9, 0.06), marimba: () => _m(262, [[1, 1, 0.26], [3.93, 0.32, 0.07], [9.2, 0.14, 0.02]], 0.8, 0.25), sino: () => _m(523, [[0.5, 0.35, 1.3], [1, 1, 1], [1.19, 0.35, 0.7], [2.01, 0.5, 0.6], [2.74, 0.3, 0.4], [4.1, 0.2, 0.2]], 2.6, 0.1), caixinha: () => _m(1046, [[1, 1, 0.42], [2.76, 0.35, 0.16], [5.4, 0.2, 0.05]], 1, 0.2), arco: () => Em(110, [-0.7, 0, 0.6], (a46, e) => (0.75 / a46 + 0.4 * Tm(e, 480, 260)) * Math.exp(-e / 2100)), coro: () => Em(220, [-1.5, -0.5, 0.5, 1.5], (a46, e) => 0.5 / a46 ** 1.6 + Tm(e, 720, 190) + 0.55 * Tm(e, 1150, 210) + 0.2 * Tm(e, 2700, 380), { sopro: 0.35 }), metais: () => Em(147, [-0.5, 0.5], (a46, e) => (0.35 + Tm(e, 620, 420)) * Math.exp(-e / 1500) / a46 ** 0.25), flauta: () => Em(440, [0], (a46) => [0, 1, 0.24, 0.16, 0.04][a46] ?? 0, { sopro: 1.1, treme: 0.16 }), cana: () => Em(147, [0, 0.5], (a46, e) => (a46 % 2 ? 1 : 0.35) * (0.2 + Tm(e, 950, 420)) * Math.exp(-e / 2600), { treme: 0.1 }), guitarra: () => Em(82.5, [-0.5, 0.5], (a46, e) => (a46 % 3 === 0 ? 1.1 : 0.8) / a46 ** 0.7 * Math.exp(-e / 1900), { satura: 1.1 }) }, nn0 = { grave: [0.5, 0, 0.16], taiko: [0.52, -0.16, 0.2], couro: [0.44, 0.18, 0.16], aro: [0.3, 0.38, 0.22], chocalho: [0.13, -0.4, 0.05], metal: [0.2, 0.42, 0.3], vapor: [0.13, -0.45, 0.2], bolha: [0.24, 0.35, 0.3], gongo: [0.34, 0, 0.35], alaude: [0.56, -0.26, 0.26], koto: [0.52, 0.24, 0.3], baixo: [0.46, 0, 0.05], cravo: [0.36, -0.3, 0.2], marimba: [0.56, -0.24, 0.24], sino: [0.34, 0.2, 0.5], caixinha: [0.3, 0.25, 0.4], arco: [0.3, 0.08, 0.2], coro: [0.18, 0, 0.55], metais: [0.42, 0.12, 0.32], flauta: [0.38, 0.1, 0.45], cana: [0.3, -0.08, 0.35], guitarra: [0.17, -0.12, 0.12] }, sn0 = { arco: [0.05, 0.16, 1700], coro: [0.35, 0.7, 0], metais: [0.045, 0.16, 2400], flauta: [0.07, 0.16, 0], cana: [0.05, 0.14, 0], guitarra: [6e-3, 0.05, 2900] }, qm = [0, 2, 3, 5, 7, 8, 10], oT = [0, 2, 3, 5, 7, 9, 10], rT = [0, 1, 3, 5, 7, 8, 10], in0 = [0, 2, 4, 5, 7, 9, 10], wm = [0, 2, 3, 5, 7, 8, 11], cn0 = [0, 1, 4, 5, 7, 8, 10], ln0 = [0, 2, 3, 7, 8], lG = [0, 1, 5, 7, 8], P8 = { menu: { bpm: 82, raiz: 50, escala: oT, acordes: [1, 1, 7, 4, 1, 3, 7, 1], bate: { grave: "X.........x.....", aro: "......o.......o." }, gira: ["alaude", "1 . 5 . 8 . 9 . 10 . 9 . 8 . 5 ."], baixo: ["baixo", "1 - - - - - - - . . 5 - 1 - - -"], cama: "coro", canto: ["flauta", 12, "5/6 4/2 3/4 4/4 5/12 _/4 7/6 8/2 7/4 5/4 6/12 _/4 8/6 7/2 5/4 4/4 3/8 5/8 4/6 3/2 2/4 0/4 1/12 _/4"], calmo: true }, original: { ganho: 1.06, bpm: 104, raiz: 55, escala: oT, acordes: [1, 1, 4, 1, 3, 7, 4, 5], bate: { grave: "X.....x.X...x...", aro: "..x.x..x..x.x.xo", chocalho: "x.o.x.o.x.o.x.oo" }, aperta: { taiko: "..x...x...x..xXx" }, gira: ["marimba", "1 . 5 3 . 5 8 . 1 . 5 3 . 7 5 ."], baixo: ["baixo", "1 - - . . . 1 - 1 - - . 5 - 3 -"], cama: "coro", canto: ["flauta", 12, "1/2 3/2 5/4 4/2 3/2 4/4 5/8 _/2 5/2 7/2 8/2 9/6 8/2 6/4 4/4 5/12 _/4 7/4 5/2 7/2 10/4 9/4 7/8 9/4 7/4 6/4 8/4 9/4 6/4 5/12 _/4"] }, espantalho: { ganho: 1, bpm: 98, comp: 12, raiz: 49, escala: wm, acordes: [1, 1, 4, 1, 6, 4, 5, 1], bate: { grave: "X.....x..x..", aro: "..o..xo..x.o", chocalho: "o..x..o..x.x" }, aperta: { taiko: "X..x.xX.xx.x", couro: "...X.....X.o" }, gira: ["caixinha", "1 . 5 8 . 5 10 . 8 5 . 3"], baixo: ["baixo", "1 - - 5 - . 1 - - 5 - 4"], cama: "coro", canto: ["cana", 12, "5/3 4/3 3/6 1/3 2/3 3/6 4/3 3/3 4/3 6/3 5/9 _/3 8/3 7/3 6/6 6/3 5/3 4/6 5/3 4/3 2/3 0/3 1/9 _/3"] }, behemoth: { ganho: 1.12, bpm: 84, comp: 12, raiz: 45, escala: rT, acordes: [1, 1, 2, 1, 6, 2, 7, 1], bate: { grave: "X.....X..x.x", taiko: "X..x..X..X..", couro: "......X....x" }, aperta: { taiko: "X.xX.xX.xXxx", metal: "x.....x....." }, gira: ["arco", "1 - - 1 1 - 2 - - 1 - 1"], baixo: ["baixo", "1 - - - - 1 1 - - 2 - 1"], cama: "coro", canto: ["metais", 0, "1/6 2/3 1/3 5/9 4/3 3/6 2/6 1/12 6/6 5/3 4/3 2/9 1/3 7/6 2/6 1/12"] }, peste: { ganho: 0.98, bpm: 108, comp: 12, raiz: 50, escala: wm, acordes: [1, 4, 1, 5, 6, 4, 5, 1], bate: { grave: "X.....x.....", aro: "..o..o..x..o", couro: "....x.....x." }, aperta: { taiko: "x..x..x.x.xx", chocalho: "x.xx.xx.xx.x" }, gira: ["cravo", "1 . 5 . 8 . 3 . 8 . 5 ."], baixo: ["baixo", "1 - - - . . 5 - - - 1 -"], cama: "coro", canto: ["flauta", 12, "5/4 6/2 5/4 4/2 3/6 2/6 4/4 5/2 4/4 3/2 2/6 1/6 8/4 7/2 6/4 5/2 4/6 3/6 2/4 4/2 2/4 7/2 1/12"] }, arauto: { ganho: 0.86, bpm: 140, raiz: 52, escala: oT, acordes: [1, 1, 3, 4, 1, 7, 4, 5], bate: { grave: "X...X..xX...X.x.", couro: "....X.......X..x", chocalho: "x.xxx.xxx.xxx.xx" }, aperta: { taiko: "x..x..x.x..x.xxx", metal: "x.......x...x..." }, gira: ["guitarra", "1 . 1 5 . 1 4 . 1 . 1 3 . 1 7 .", -12], baixo: ["baixo", "1 . 1 . 1 - . 1 1 . 1 . 5 - 7 -"], cama: null, canto: ["sino", 0, "1/4 3/4 5/8 4/4 3/4 1/8 7/4 1/4 3/8 5/16 8/4 7/4 5/8 4/4 5/4 3/8 1/4 3/4 4/8 1/16"] }, eclipse: { ganho: 1.06, bpm: 88, raiz: 46, escala: rT, acordes: [1, 1, 2, 1, 7, 6, 2, 1], bate: { grave: "X.......X..x....", taiko: "X...x..x....X...", metal: "....x.......x..x" }, aperta: { couro: "x.x.X.x.x.xxX.xx", chocalho: "x.xxx.xxx.xxx.xx" }, gira: ["arco", "1 - - 1 2 - 1 - 5 - - 4 2 - 1 -"], baixo: ["baixo", "1 - - - - - 1 - 1 - - - 2 - - -"], cama: "coro", canto: ["cana", 0, "8/8 7/4 6/4 5/12 4/4 5/6 4/2 3/4 2/4 1/16 6/8 5/4 4/4 3/6 2/2 4/8 2/4 _/2 3/2 2/4 1/16 _/4"] }, almas: { ganho: 1.1, bpm: 96, raiz: 49, escala: lG, acordes: [1, 1, 4, 1, 2, 5, 2, 1], bate: { grave: "X..x......X..x..", aro: "..o....x.o....x.", taiko: "......x.......X." }, aperta: { couro: "X..x..X..x..X.xx", chocalho: "x.oxx.oxx.oxx.ox" }, gira: ["koto", "1 . 4 5 . 1 . 4 5 . 1 . 6 5 . 4"], baixo: ["arco", "1 - - - - - 1 - - - 2 - - - 1 -"], cama: "coro", marca: "gongo", canto: ["flauta", 12, "6/8 5/4 4/4 2/12 _/4 4/6 5/2 6/4 9/4 8/12 _/4 7/8 6/4 5/4 4/6 2/2 1/8 2/4 4/4 5/8 1/12 _/4"] }, bruto: { ganho: 1.19, bpm: 90, comp: 12, raiz: 48, escala: qm, acordes: [1, 1, 6, 7, 1, 1, 4, 5], bate: { grave: "X..X..X.xX.x", couro: "......X....o", metal: "...x.....x.." }, aperta: { taiko: "x.xx.xx.xx.x" }, gira: ["arco", "1 - 1 1 - 1 3 - 1 1 - 1"], baixo: ["baixo", "1 - - 1 - - 1 - . 1 - 1"], cama: null, canto: ["metais", 0, "1/6 1/3 3/3 5/9 4/3 3/6 1/3 3/3 4/9 2/3 5/6 5/3 7/3 8/9 7/3 6/3 5/3 4/3 3/3 2/9 _/3"] }, septico: { bpm: 118, comp: 14, raiz: 52, escala: rT, acordes: [1, 2, 1, 2, 1, 7, 2, 1], bate: { grave: "X.....x...x...", couro: "....x.......x.", bolha: "..x.....x..x.." }, aperta: { taiko: "x..x..x.x.x.xx", chocalho: "x.xxx.xxx.xxxx" }, gira: ["alaude", "1 . 1 2 . 5 . 3 . 1 2 . 1 ."], baixo: ["baixo", "1 - - - - . 1 - . . 5 - 2 -"], cama: "coro", canto: ["cana", 0, "5/6 6/2 5/6 4/10 2/4 1/6 3/2 5/6 6/10 4/4 8/6 7/2 5/6 7/10 4/4 6/4 5/2 4/4 2/4 1/10 _/4"] }, vanguarda: { ganho: 1.2, bpm: 108, raiz: 45, escala: qm, acordes: [1, 6, 3, 7, 1, 6, 4, 5], bate: { grave: "X.......X...x...", couro: "x.oox.o.x.oox.oo" }, aperta: { taiko: "X..x..x.X..x..xx", metal: "....x.......x..." }, gira: ["arco", "1 - 1 1 5 - 1 1 3 - 1 1 5 - 3 -"], baixo: ["baixo", "1 - - - 1 - . . 1 - - - 5 - - -"], cama: "coro", canto: ["metais", 12, "1/4 1/2 2/2 3/4 5/4 6/8 4/4 3/4 5/4 3/2 4/2 5/4 8/4 7/12 _/4 8/4 8/2 7/2 5/4 3/4 6/8 8/4 6/4 4/4 5/2 6/2 8/4 6/4 5/12 _/4"] }, imperial: { ganho: 1.11, bpm: 96, raiz: 50, escala: in0, acordes: [1, 1, 7, 4, 1, 5, 7, 1], bate: { grave: "X..x....X..x..x.", taiko: "......x.......xx", couro: "....x.......x..." }, aperta: { chocalho: "x.x.x.x.x.x.xxxx", metal: "x.......x......." }, gira: ["alaude", "1 . 1 5 . 5 8 . 1 . 1 5 . 8 5 ."], baixo: ["baixo", "1 - - 1 - - 1 - 1 - - 1 - 5 - -"], cama: "coro", canto: ["metais", 0, "1/4 5/8 4/2 3/2 5/12 _/4 7/4 5/2 4/2 2/4 4/4 6/12 _/4 8/4 8/2 9/2 10/4 8/4 9/8 7/4 5/4 7/4 8/2 7/2 5/4 4/4 5/12 _/4"] }, automato: { ganho: 0.97, bpm: 126, raiz: 52, escala: qm, acordes: [1, 3, 6, 7, 1, 3, 4, 5], bate: { grave: "X...x...X...x...", metal: "..x...x...x..xx.", chocalho: "x.oox.oox.oox.oo", vapor: "........o......." }, aperta: { taiko: "x..x..x.x..x..x." }, gira: ["cravo", "1 5 8 5 10 8 5 8 1 5 8 5 9 8 5 3"], baixo: ["baixo", "1 . 1 . . 1 1 . 1 . 1 . . 1 5 ."], cama: null, canto: ["caixinha", 12, "8/2 7/2 8/4 10/4 8/4 9/2 10/2 12/8 10/4 10/2 8/2 6/4 8/4 10/4 9/12 _/4 12/2 10/2 8/4 10/4 12/4 12/4 10/4 7/8 8/2 9/2 10/4 8/4 6/4 9/8 7/4 5/4"] }, kaelen: { ganho: 0.92, bpm: 128, raiz: 49, escala: qm, acordes: [1, 1, 6, 7, 1, 4, 6, 7], bate: { grave: "X..x......x..x..X.....x...x..x..", couro: "....X..x.o..X..x", metal: "..x.......x..x..", vapor: "......x.......o." }, aperta: { chocalho: "xoxxoxxoxoxxoxxo", taiko: "..x..X....x..xXx", metal: "x..x..x.x..x..x." }, gira: ["marimba", "1 . . 5 . . 8 . 1 . . 5 . . 9 ."], baixo: ["baixo", "1 . 1 1 . 1 . 1 1 . 1 1 . 5 - 7"], cama: "coro", canto: ["metais", 0, "8/3 8/3 7/2 5/8 _/2 4/2 5/3 7/3 5/6 8/3 8/3 9/2 10/8 _/2 9/2 10/3 9/3 7/6 8/3 8/3 7/2 5/8 _/2 6/2 8/3 6/3 4/6 6/3 8/3 10/2 12/8 11/3 10/3 9/2 7/4 _/4"] }, vael: { ganho: 1, bpm: 92, comp: 12, raiz: 46, escala: wm, acordes: [1, 6, 4, 5, 1, 2, 5, 1, 1, 5, 4, 1], bate: { grave: "X.....x.....", aro: "...o..o..o.o" }, aperta: { taiko: "X..x..X..x.x", couro: "......X.....", chocalho: "x..x..x..x.x" }, gira: ["cravo", "1 . 5 . 8 . 10 . 8 . 5 ."], baixo: ["baixo", "1 - - - - - 5 - - 1 - -"], cama: "coro", canto: ["arco", 0, "8/6 7/3 8/3 5/9 _/3 6/6 5/3 4/3 3/9 _/3 4/3 5/3 6/6 8/6 7/6 5/12 _/6 8/6 10/3 9/3 8/9 _/3 7/6 6/3 5/3 1/12 _/6"] }, cronos: { ganho: 1, bpm: 104, raiz: 48, escala: wm, acordes: [1, 6, 4, 5, 1, 3, 4, 5], bate: { aro: "x...o...x...o...", grave: "X.....x...X.....", chocalho: "..x..xx...x..xx." }, aperta: { couro: "....X.......X..o", metal: "....x.......x.x.", vapor: "......o........." }, gira: ["caixinha", "8 . 5 . 10 . 5 . 8 . 5 . 12 . 10 ."], baixo: ["baixo", "1 - . 1 3 - . . 5 - . 5 4 - 3 ."], cama: "coro", canto: ["metais", 0, "5/6 4/2 3/4 1/4 3/6 2/2 1/8 4/4 6/4 8/4 6/4 7/4 8/2 7/2 5/6 _/2 8/6 7/2 8/4 10/4 10/4 9/4 7/6 _/2 8/4 6/4 4/4 6/4 5/4 4/2 3/2 2/4 1/4"] }, laminar: { ganho: 0.92, bpm: 138, raiz: 50, escala: ln0, acordes: [1, 1, 5, 1, 1, 3, 5, 1], bate: { grave: "X.....x...X.....", taiko: "....x..x....x.xx", aro: "x.x...x.x.x...x." }, aperta: { chocalho: "xoxoxoxoxoxoxoxx", couro: "....X.......X..." }, gira: ["koto", "1 4 6 4 1 4 7 4 1 4 6 4 8 6 4 3"], baixo: ["baixo", "1 - - - - - 1 - . . 1 - 1 - - -"], cama: null, canto: ["flauta", 12, "6/2 7/2 8/4 7/2 6/2 4/4 5/4 4/8 _/4 3/2 4/2 5/4 4/2 3/2 2/4 1/12 _/4 9/4 8/2 7/2 8/4 6/4 7/2 6/2 4/8 5/4 4/2 5/2 4/2 3/2 2/4 3/4 1/12 _/4"] }, lord: { ganho: 1.32, bpm: 100, raiz: 52, escala: lG, acordes: [1, 1, 3, 1, 3, 1, 5, 1], bate: { grave: "X.....x...X.....X.....x...X.x.xx", aro: "....x.......x..o" }, aperta: { taiko: "..x..x..x..x.xxx", chocalho: "x.x.x.x.x.x.x.xx" }, gira: ["koto", "1 . 4 5 . 4 6 . 1 . 4 5 7 6 5 4"], baixo: ["baixo", "1 - - - - - - . 1 - - . 4 - 1 -"], cama: "coro", marca: "gongo", canto: ["flauta", 0, "6/6 7/2 6/8 5/4 4/8 _/4 3/4 4/2 5/2 4/4 3/4 2/4 1/8 _/4 8/6 9/2 8/4 7/4 6/12 _/4 5/2 6/2 5/4 4/4 3/4 4/4 6/8 _/4"] }, lobisomem: { ganho: 0.88, bpm: 122, comp: 12, raiz: 45, escala: qm, acordes: [1, 7, 4, 1, 1, 7, 6, 1], bate: { grave: "X..x.xX..x.x", couro: "..x..o..xo.x", chocalho: "x.xx.xx.xx.x" }, aperta: { taiko: "X.xX.xX.xXxx" }, gira: ["alaude", "1 . 1 5 . 1 7 . 5 1 . 3"], baixo: ["baixo", "1 - - - - 1 1 - - 1 - 5"], cama: "coro", canto: ["cana", 12, "1/3 3/3 5/6 7/6 5/3 4/3 4/3 3/3 4/3 6/3 5/9 _/3 8/3 7/3 8/3 10/3 9/3 7/9 6/3 5/3 4/3 3/3 1/9 _/3"] }, anubis: { ganho: 1, bpm: 92, raiz: 50, escala: cn0, acordes: [1, 1, 2, 1, 4, 1, 7, 1], bate: { grave: "X.....x.X...x...", couro: "...x..x....x..xo", aro: "o...o...o...o.x." }, aperta: { taiko: "X..x..x.X..x..xx", chocalho: "x.xxx.xxx.xxx.xx" }, gira: ["alaude", "1 . 5 . 4 5 . 8 . 5 . 3 2 . 1 ."], baixo: ["baixo", "1 - - - . . 1 - 1 - - . 2 - 1 -"], cama: "coro", marca: "gongo", canto: ["cana", 12, "1/6 2/2 3/8 4/4 3/2 2/2 1/8 _/4 5/6 6/2 5/4 4/4 3/12 _/4 8/4 7/2 6/2 5/8 6/4 5/4 4/2 3/2 2/4 3/8 2/4 1/12 _/4"] }, trovao: { ganho: 0.84, bpm: 132, raiz: 52, escala: qm, acordes: [1, 1, 6, 7, 1, 3, 6, 5], bate: { grave: "X..X..X.X..X..X.", couro: "....X.......X..o", chocalho: "x.x.x.x.x.x.x.x." }, aperta: { taiko: "..x..x.xx..x.xxx", metal: "x...x...x...x..." }, gira: ["guitarra", "1 1 . 1 1 . 3 - 1 1 . 1 4 - 3 -", -12], baixo: ["baixo", "1 1 . 1 1 . 1 - 1 1 . 1 1 - 1 -"], cama: null, canto: ["metais", 0, "5/8 8/4 7/4 5/12 4/2 3/2 3/4 6/4 8/4 10/4 9/12 _/4 8/8 10/4 9/4 7/12 9/2 10/2 10/4 8/4 6/4 8/4 9/8 5/8"] }, chamas: { ganho: 0.86, bpm: 140, raiz: 50, escala: wm, acordes: [1, 1, 4, 5, 1, 6, 4, 5], bate: { grave: "X.XX..X.X.XX..X.", couro: "....X..o....X.oo", chocalho: "x.xxx.xxx.xxx.xx" }, aperta: { taiko: "X..x..x.X..x.xxx", metal: "....x.......x.x." }, gira: ["guitarra", "1 - 1 1 . 1 2 - 1 - 1 1 . 5 4 2", -12], baixo: ["baixo", "1 - 1 1 . 1 1 - 1 - 1 1 . 1 5 -"], cama: null, canto: ["metais", 0, "1/6 2/2 3/8 5/12 4/4 6/6 5/2 4/8 5/12 _/4 8/6 7/2 8/8 10/8 9/4 8/4 7/8 8/4 7/4 5/12 _/4"] }, sombra: { ganho: 1.46, bpm: 88, raiz: 48, escala: wm, acordes: [1, 1, 6, 5, 1, 4, 6, 5], bate: { grave: "X..x......X.....", aro: "o.o.o.oxo.o.o.xo", taiko: "............x.x." }, aperta: { couro: "....x.......x..x", chocalho: "xoxoxoxoxoxoxoxo" }, gira: ["alaude", "1 . . 1 . . 5 . . 3 . . 1 . 2 ."], baixo: ["arco", "1 - - - - - - - 1 - - - - - 5 -"], cama: "coro", marca: "gongo", canto: ["sino", 12, "8/8 7/4 8/4 5/12 _/4 6/4 8/4 10/8 9/8 7/8 8/4 9/4 10/4 8/4 11/8 10/4 8/4 10/4 8/4 6/8 7/12 _/4"] } }, An0 = { X: 1, x: 0.68, o: 0.36 }, pn0 = (a46) => 440 * 2 ** ((a46 - 69) / 12);
function un0(a46) {
  if (a46.lido) return a46;
  a46.comp ??= 16, a46.lido = true, a46.passo = 60 / a46.bpm / (a46.comp === 12 ? 3 : 4);
  let e = (o) => {
    let r = o.split(" "), n = [];
    return r.forEach((s, i) => {
      if (s === "." || s === "-") return;
      let c = 1;
      for (; r[i + c] === "-"; ) c++;
      n.push([i, +s, c]);
    }), n;
  };
  a46.giro = e(a46.gira[1]), a46.fundo = e(a46.baixo[1]);
  let t = 0;
  a46.melodia = a46.acordes.map(() => []);
  for (let o of a46.canto[2].split(" ")) {
    let [r, n] = o.split("/");
    r !== "_" && a46.melodia[Math.floor(t / a46.comp)].push([t % a46.comp, +r, +n]), t += +n;
  }
  return a46.fecha = t === a46.comp * a46.acordes.length, a46;
}
var F8 = (a46, e) => {
  let t = a46.escala.length, o = e - 1;
  return a46.raiz + a46.escala[(o % t + t) % t] + 12 * Math.floor(o / t);
};
function AG(a46, e) {
  let t = {}, o = a46.createGain(), r = a46.createBiquadFilter(), n = a46.createConvolver(), s = a46.createGain();
  r.type = "lowpass", r.frequency.value = 16e3, r.Q.value = 0.4, o.gain.value = 0, s.gain.value = 0.9, r.connect(o).connect(e), n.connect(s).connect(r);
  {
    let q = Math.floor(a46.sampleRate * 1.5), D = a46.createBuffer(2, q, a46.sampleRate);
    for (let w = 0; w < 2; w++) {
      let C = D.getChannelData(w), z = 0;
      for (let P = 0; P < q; P++) {
        let F = P / a46.sampleRate;
        z += (0.62 - 0.36 * F) * (qA() - z), C[P] = F < 0.012 ? 0 : z * Math.exp(-F * 4.4);
      }
    }
    n.buffer = D;
  }
  let i = 0.5, c = 1, l = null, A = null, p = null, u = null, d = 0, f = 0, x = 1, M = 1, R = 0, _ = true, E = (q) => {
    if (t[q]) return t[q];
    let D = rn0[q](), w = a46.createBuffer(1, D.a.length, 32e3);
    return w.copyToChannel(D.a, 0), t[q] = { b: w, f: D.f, volta: D.volta };
  }, g = (q) => /arco|guitarra/.test(q.gira[0]) ? "arco" : q.gira[0], m = (q) => [...new Set([...Object.keys(q.bate), ...Object.keys(q.aperta ?? {}), q.gira[0], q.baixo[0], q.canto[0], q.cama, q.marca, g(q)].filter(Boolean))];
  function b(q = 1) {
    let D = a46.createGain(), w = a46.createGain(), C = {};
    return D.gain.value = w.gain.value = q, D.connect(r), w.connect(n), { g: D, eco: w, faixa(z) {
      if (C[z]) return C[z];
      let [P, F, U] = nn0[z], I = a46.createGain(), B = a46.createGain();
      I.gain.value = P, B.gain.value = U;
      let V = I;
      if (a46.createStereoPanner) {
        let G = a46.createStereoPanner();
        G.pan.value = F, V = I.connect(G);
      }
      return V.connect(D), V.connect(B).connect(w), C[z] = I;
    }, solta(z, P) {
      for (let F of [D, w]) F.gain.cancelScheduledValues(z), F.gain.setValueAtTime(F.gain.value, z), F.gain.linearRampToValueAtTime(0, z + P);
      setTimeout(() => {
        D.disconnect(), w.disconnect();
      }, (z - a46.currentTime + P) * 1e3 + 2500);
    } };
  }
  function h(q, D, w, C, z, P) {
    let F = E(D), U = a46.createBufferSource(), I = a46.createGain(), B = sn0[D];
    if (U.buffer = F.b, F.f && (U.playbackRate.value = pn0(w) / F.f), U.loop = !!F.volta, C = Math.max(C, a46.currentTime), B) {
      let [V, G, H] = B, N = C + Math.max(z, V * 1.2);
      if (I.gain.setValueAtTime(0, C), I.gain.linearRampToValueAtTime(P, C + V), I.gain.setTargetAtTime(P * 0.82, C + V, 0.25), I.gain.setTargetAtTime(0, N, G / 3), U.start(C, cM() * 1.5), U.stop(N + G * 2.4), H) {
        let k = a46.createBiquadFilter();
        k.type = "lowpass", k.Q.value = 0.6, k.frequency.setValueAtTime(H * 0.3, C), k.frequency.linearRampToValueAtTime(H * (0.55 + 0.45 * P), C + V * 2.2), k.frequency.setTargetAtTime(H * 0.55, C + V * 2.2, 0.3), U.connect(k).connect(I);
      } else U.connect(I);
    } else I.gain.value = P, U.connect(I), U.start(C);
    I.connect(q.faixa(D));
  }
  function v(q, D, w, C, z) {
    let P = q.acordes.length, F = w % P, U = Math.floor(w / P) % 4, I = q.acordes[F] - 1, B = q.passo, V = () => qA() * 4e-3, G = q.escala.length === 5, H = z >= 2, N = !H && (z < 1 || U === 3), k = ($, X) => {
      for (let [J, n0] of Object.entries($)) {
        let g0 = n0.length, a0 = w * q.comp % g0;
        for (let p0 = 0; p0 < q.comp; p0++) {
          let Q = n0[(a0 + p0) % g0];
          Q !== "." && h(D, J, 0, C + p0 * B + V(), 0, An0[Q] * X * (0.92 + 0.16 * cM()));
        }
      }
    };
    if (k(N && !q.calmo ? { grave: q.bate.grave } : q.bate, N ? 0.62 : 1), H && q.aperta && k(q.aperta, 0.9), F === P - 1 && !q.calmo && z >= 1) for (let $ = q.comp - (H ? 8 : 4); $ < q.comp; $++) h(D, "taiko", 0, C + $ * B, 0, 0.35 + 0.6 * ($ - q.comp + 8) / 8);
    q.marca && F === 0 && h(D, q.marca, 45, C, 0, 0.8), F === 0 && w && !q.calmo && h(D, "grave", 0, C, 0, 1);
    let [K, , W = 0] = q.gira;
    for (let [$, X, J] of q.giro) h(D, K, F8(q, X + I) + W, C + $ * B + V(), J * B * 0.92, ($ % 4 ? 0.62 : 0.86) * (N ? 0.8 : 1));
    if (z >= 1 || q.calmo) for (let [$, X, J] of q.fundo) h(D, q.baixo[0], F8(q, X + I) - (W || q.raiz > 54 ? 24 : 12), C + $ * B, J * B * 0.95, $ ? 0.72 : 0.95);
    if (q.cama && (U >= 2 || H || z < 1 || q.calmo && w >= 4)) for (let $ of G ? [0, 7] : [1, 3, 5]) {
      let X = F8(q, 1 + I), J = $ && !q.escala.includes((X + 7 - q.raiz) % 12) ? 5 : $, n0 = G ? X + J : F8(q, $ + I);
      h(D, q.cama, n0, C, q.comp * B * 0.96, 0.7);
    }
    if (q.calmo ? U % 2 === 1 : z >= 1 && (U === 1 || U === 2 || H)) for (let [$, X, J] of q.melodia[F]) {
      let [n0, g0] = q.canto, a0 = F8(q, X) + g0;
      h(D, n0, a0, C + $ * B, J * B * 0.94, $ % 4 ? 0.78 : 0.95), (U === 2 && !q.calmo || z >= 3) && h(D, g(q), a0 - (g0 ? 12 : 0), C + $ * B, J * B * 0.9, 0.55);
    }
  }
  function S(q) {
    if (A) for (f < a46.currentTime && (f = a46.currentTime + 0.05); f < q; ) M !== x && (x = M), v(A, p, d, f, x), f += A.comp * A.passo, d++;
  }
  let L = () => {
    let q = ["metais", "coro", "arco", "gongo"].find((D) => !t[D]);
    q && setTimeout(() => {
      E(q), L();
    }, 260);
  }, T = { TEMAS: P8, agenda: S, get tema() {
    return A && Object.keys(P8).find((q) => P8[q] === A);
  }, get quer() {
    return l;
  }, get nivel() {
    return M;
  }, get abafada() {
    return c;
  }, get compasso() {
    return d;
  }, mestre: o, toca(q, D = 0.42) {
    if (q === l) return;
    l = q;
    let w = q ? un0(P8[q] ?? P8.original) : null, C = ++R, z = a46.currentTime;
    if (u && (u.solta(z, 0.35), u = null), p && p.solta(z, 0.5), A = p = null, !w) return;
    let P = m(w).filter((U) => !t[U]);
    t.taiko || P.push("taiko");
    let F = () => {
      if (C === R) {
        if (P.length) return E(P.pop()), void setTimeout(F, 12);
        A = w, p = b(w.ganho), d = 0, x = M, f = Math.max(z + D, a46.currentTime + 0.06), S(a46.currentTime + 0.5), !a46.startRendering && !w.calmo && L();
      }
    };
    a46.startRendering && (P.forEach(E), P.length = 0), F();
  }, nivelar(q) {
    M = q;
  }, volume(q, D = 0.25) {
    i = q, o.gain.setTargetAtTime(q * q * 1.15 * c, a46.currentTime, D / 3);
  }, abafa(q, D = 1, w = 0.2) {
    let C = a46.currentTime;
    c = D, r.frequency.cancelScheduledValues(C), r.frequency.setTargetAtTime(q, C, w), o.gain.setTargetAtTime(i * i * 1.15 * D, C, w);
  }, fecha(q, D = "menu") {
    let w = A?.raiz ?? 50;
    w > 52 && (w -= 5), T.toca(D, 5.4);
    let C = b(), z = a46.currentTime + 0.05, P = (F, U, I, B, V = "metais") => h(C, V, w + F, z + U * 0.15, I * 0.15, B);
    if (q) {
      [[0, 0, 2], [7, 2, 1], [7, 3, 1], [12, 4, 3], [10, 7, 1], [12, 8, 9]].forEach(([F, U, I]) => {
        P(F, U, I, 0.95), P(F - 12, U, I, 0.7);
      }), [[0, 8], [4, 8], [7, 8]].forEach(([F, U]) => P(F + 12, U, 9, 0.8, "coro"));
      for (let [F, U] of [[0, 1], [2, 0.6], [3, 0.6], [4, 1], [6, 0.5], [7, 0.7], [8, 1]]) h(C, "grave", 0, z + F * 0.15, 0, U);
      for (let F = 5; F < 8; F++) h(C, "taiko", 0, z + F * 0.15, 0, 0.5 + F * 0.05);
      h(C, "gongo", w - 5, z + 1.2, 0, 0.7);
    } else {
      [[7, 0, 4], [5, 4, 4], [3, 8, 4], [2, 12, 3], [0, 15, 12]].forEach(([F, U, I]) => {
        P(F - 12, U, I, 0.7, "arco"), P(F, U, I, 0.6, "coro");
      });
      for (let [F, U] of [[0, 0.8], [8, 0.6], [15, 0.9]]) h(C, "grave", 0, z + F * 0.15, 0, U);
    }
    C.solta(z + 4.6, 0.8), u = C;
  }, eco(q) {
    q !== _ && (_ = q, q ? n.connect(s) : n.disconnect());
  }, para() {
    l = null, p && p.solta(a46.currentTime, 0.3), u && u.solta(a46.currentTime, 0.3), A = p = u = null, R++;
  } };
  return T;
}
