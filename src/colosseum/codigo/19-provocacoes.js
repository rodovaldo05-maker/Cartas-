var o8 = (a46, e) => e.y > 0.35 ? "#94633a" : f0(Math.round(a46.x * 5) + Math.round(a46.y * 3)) > 0.5 ? "#74492a" : "#5c3a22", BI = (a46, e) => e.y > 0.35 ? "#b4d04c" : e.y > -0.2 ? "#82a93b" : "#56782d", zt0 = (a46, e, t, o, r, n, s, i, c) => {
  let l = [[a46, -0.4, e], [a46 + r * 0.1, t * 0.3, e + 0.12], [a46 + r * 0.45, t * 0.66, e - 0.08], [a46 + r, t, e]], A = [Y(ot(l, (p) => o * (1.25 - p) ** 1.3 + 0.05, { N: 8, de: s, ate: i }), o8, { s: n })];
  for (let p = 0; p < 5; p++) {
    let u = p / 5 * j0 + n, d = p ? c * 0.72 : 0, f = [a46 + r * 1.15 + Math.sin(u) * d, t + c * (p ? 0.02 + 0.3 * f0(p + n) : 0.45), e + Math.cos(u) * d * 0.8];
    A.push(Y(ht(c * (0.62 + 0.2 * f0(p * 3 + n)), p + n, [1.1, 0.74, 1], 14), BI, { em: f, idade: i - 0.12 + 0.1 * f0(p + n * 3), eixo: f, s: p + n }));
  }
  return A;
}, VI = { dur: 14.4, anda: [2.5, 8.7, 8.4], auge: 11, planos: [ye(0, "portao"), ye(2.7, "vulto", { dura: 1.8 }), ye(4.4, "pes", { dura: 1.7 }), ye(6.3, "flanco", { dura: 2.6 }), ye(9, "rosto", { dura: 1.2 }), ye(10.9, "gigante", { ate: [0.6, 0.27, 3.9], para: [0, 2.3, -1] })], cena(a46) {
  let { fx: e, lut: t, p0: o } = a46, r = "#a6e04a", n = a46.estado(r, { topo: 8 }), s = a46.estado(r, { topo: 10 }), i = Math.random;
  n.uBanho.value = 0.12, s.uBanho.value = 0.16, n.uCresce.value = s.uCresce.value = 0;
  let c = [];
  for (let f of [1, -1]) {
    for (let x = 0; x < 2; x++) c.push(Y(ot(Array.from({ length: 7 }, (M, R) => [f * (2.1 + x * 0.45 + 0.24 * Math.sin(R * 1.9 + x * 2 + f)), R % 2 ? 0.16 : 0.02, -9 + R * 1.62]), (M) => 0.17 * (1 - 0.7 * M), { N: 14, lados: 5, de: 0, ate: 0.95 }), o8, { s: x }));
    for (let x = 0; x < 4; x++) c.push(zt0(f * (2.5 + 0.2 * (x % 2)), -5.4 + x * 1.75, 2.9 + 0.35 * f0(x + f), 0.17, -f * 0.75, x * 3 + f + 2, 0.36 + x * 0.16, 0.72 + x * 0.16, 0.95));
  }
  a46.malha(N0(c), { u: n, cresce: true, larg: 0.022 });
  let l = [Y(ot([[0, -0.6, -4], [0.25, 1.6, -4.1], [-0.2, 3.6, -3.9], [0.1, 5.8, -4]], (f) => 0.86 * (1.1 - f) ** 0.8 + 0.12, { N: 10, lados: 8, de: 0, ate: 0.5 }), o8)];
  for (let f = 0; f < 7; f++) {
    let x = f / 7 * j0 + 0.3, M = Math.sin(x), R = Math.cos(x);
    l.push(Y(ot([[M * 0.4, 0.7, -4 + R * 0.4], [M * 1.3, 0.35, -4 + R], [M * 2.5, 0.1, -4 + R * 1.6], [M * 3.4, -0.2, -4 + R * 2]], (_) => 0.3 * (1.1 - _), { N: 7, lados: 5, de: 0.02, ate: 0.4 }), o8, { s: f }));
  }
  for (let f = 0; f < 7; f++) {
    let x = f / 7 * j0, M = Math.sin(x), R = Math.cos(x) * 0.55, _ = 4 + 1.5 * f0(f);
    l.push(Y(ot([[0, _, -4], [M * 1.6, _ + 1, -4 + R * 1.4], [M * 3.3, _ + 1.5 + f0(f + 3), -4 + R * 2.4]], (E) => 0.27 * (1.1 - E), { N: 6, lados: 5, de: 0.42, ate: 0.78 }), o8, { s: f }));
    for (let E = 0; E < 2; E++) {
      let g = [M * (3.2 - E * 1.4), _ + 1.9 + f0(f + 3) + E * 0.9, -4 + R * (2.4 - E)];
      l.push(Y(ht(1.45 - E * 0.1, f * 2 + E + 5, [1.15, 0.72, 1], 18), BI, { em: g, idade: 0.7 + 0.2 * f0(f * 2 + E), eixo: g, s: f }));
    }
  }
  a46.malha(N0(l), { u: s, cresce: true, larg: 0.034 });
  let A = (f, x, M) => Y(ot([[0, 0, 0], [Math.sin(f) * x * 0.3, x * 0.6, Math.cos(f) * x * 0.3], [Math.sin(f) * x * 0.75, x * 0.85, Math.cos(f) * x * 0.75]], (R) => 0.035 * Math.sin(Math.PI * Math.min(1, R + 0.12)) + 4e-3, { N: 4, lados: 3 }), M), p = M7(a46.malha(N0([0, 1.3, 2.5, 3.8, 5].map((f, x) => A(f, 0.3 + 0.07 * (x % 3), x % 2 ? "#8fbf3e" : "#6b9a33")), Y(ht(0.055, 4), "#f6e27a", { em: [0.02, 0.34, 0], aceso: 0.6 })), { n: 60, u: n, larg: 7e-3 }), 60, { dura: 0.5 }), u = 0, d = (f, x, M, R, _ = 0.32) => {
    for (let E = 0; E < R; E++) {
      let g = i() * j0, m = 0.1 + i() * _;
      p.solta(f + Math.sin(g) * m, x + Math.cos(g) * m, M + E * 0.05);
    }
  };
  return { clima: { ceu: "#d6d58c", nevoa: "#8c9a68", luz: "#fff0b8", sol: 0.95, hemi: "#a9c08c", claro: 1 }, quando: [0.3, 2.4], resto: 1, pisa(f, x, M) {
    let [R, _] = H1(a46, f);
    d(R, _, this.t, 4), e.poeira(f, 4, 1.4), e.anel(f, r, 0.1, 0.7, 0.45, { chao: true, fino: true }), M % 2 && a46.som("raiz");
  }, marcos: [[0.3, () => {
    a46.som("raiz"), a46.treme(0.035);
  }], [1.1, () => a46.som("madeira")], [2.2, () => a46.som("raiz")], [9.6, () => {
    a46.som("def_raizes"), a46.som("terremoto"), a46.treme(0.12), e.racha(a46.mundo(0, 0, -2.6), 2.4, r), e.poeira(a46.mundo(0, 0, -3), 22, 5);
  }], [10.4, () => {
    a46.som("madeira"), a46.treme(0.14);
  }], [11, () => {
    a46.som("def_raizes"), a46.som("florada"), t.b.acender(r, 1.3, true), e.anel(o, r, 0.5, 6, 0.9, { chao: true, fino: true }), e.clarao(a46.osso("Spine2"), r, 1.8), d(0, 0.4, 11, 14, 1.5);
  }]], anda({ t: f, dt: x, fim: M }) {
    this.t = f, n.uSome.value = s.uSome.value = h0(M, 0, 1), n.uCresce.value = 0.55 * h0(f, 0.2, 2.6) + 0.75 * Ie((f - 2.4) / 5.4), s.uCresce.value = 1.15 * h0(f, 9.5, 12), p.cresce(f, 1 - h0(M, 0, 0.8)), u -= x, f > 10.6 && u < 0 && !M && (u = 0.05, e.estilhaca(a46.mundo((i() - 0.5) * 7, 5 + i() * 2, -3.4 + i() * 4), 1, ["#b4d04c", "#82a93b", "#e8d85a"], { f: 0.6, g: 0.9, t: 0.13, d: 2.4, cima: 0, alonga: 1.6 }));
  } };
} };
var UI = ["#6f6e77", "#5c5b65", "#7f7e88", "#4e4d57"], tE = (a46, e) => e.y > 0.55 ? "#9b99a2" : UI[Math.floor(f0(a46.x * 7 + a46.z * 3) * 4)], $7 = ["#7d7c84", "#5d5c66", "#94929a"], HI = { dur: 14.6, anda: [2.6, 9, 8.6], auge: 11.6, planos: [ye(0, "portao", { dura: 2.6 }), ye(2.6, "vulto", { dura: 2 }), ye(4.5, "pes", { dura: 1.8 }), ye(6.2, "frente", { dura: 2.4, de: [1.9, 0.4, 5], ate: [1.3, 0.32, 4] }), ye(8.8, "lado", { de: [4.4, 0.6, 1.8], ate: [4, 0.5, 2.2], olha: [0, 1.15, 0.4], dura: 2 }), ye(11, "gigante", { de: [1.9, 0.3, 3.2], ate: [1.1, 0.3, 4], para: [0, 2, -0.8] })], cena(a46, e) {
  let { fx: t, lut: o, p0: r } = a46, n = "#ff8a35", s = a46.estado(n, { topo: 7 }), i = Math.random, c = 0.72, l = d0(), A = d0(), p = d0(0.8, 0.2, 0.5).normalize();
  s.uBanho.value = 0.14, s.uGrao.value = 5;
  let u = 0, d = 0, f = 0, x = 0, M = a46.malha(N0(Y(ht(c, 5, [1.02, 0.94, 1], 26), tE), Y(ht(c * 0.42, 9, [1, 1, 1], 12), tE, { em: [c * 0.5, c * 0.45, 0.1] }), Y(ht(c * 0.36, 3, [1, 1, 1], 12), tE, { em: [-c * 0.55, c * 0.2, c * 0.4] })), { u: s, larg: 0.022, onde: a46.raiz }), R = [];
  for (let g = 0; g < 3; g++) {
    let m = 8 + g * 3;
    for (let b = 0; b < m; b++) {
      let h = b / (m - 1) - 0.5, v = Math.PI + h * (2.5 - g * 0.25), S = 3 + g * 1.05;
      R.push({ x: Math.sin(v) * S * 1.15, z: Math.cos(v) * S, h: (1.3 + g * 1.75) * (1.1 - 1.1 * h * h * 2.4) + 0.9 * f0(b * 3 + g * 17), t: 11.1 + g * 0.16 + Math.abs(h) * 0.7, s: 1.05 + 0.3 * f0(b + g * 5), g: f0(b + g * 9) });
    }
  }
  let _ = a46.malha(N0(Y(new a46.T.CylinderGeometry(0.4, 0.47, 1, 6), (g, m) => m.y > 0.5 ? "#a5a3ac" : UI[Math.floor(f0(m.x * 5 + m.z * 9) * 4)], { em: [0, -0.5, 0] })), { n: R.length, u: s, larg: 0.026 }), E = (g) => () => {
    a46.som("pisao"), a46.som("subgrave"), a46.treme(g), Pr(a46, 4 + g * 30);
    for (let m = 0; m < 6; m++) t.pedras(a46.mundo((i() - 0.5) * 4.6, 0.05, -4.5 + i() * 5.5), 1, $7, { f: 0.7, cima: 3.2, t: 0.09, d: 0.55, g: 11 });
  };
  return { clima: { ceu: "#9a6a54", nevoa: "#7e6156", luz: "#ffdcb8", sol: 0.82, hemi: "#a99a94", claro: 0.9 }, quando: [0.4, 2.6], resto: 0.9, pisa(g) {
    a46.som("pisao"), a46.treme(0.12), t.cratera(g, 0.75), t.racha(g, 0.9, n), t.pedras(g.clone().setY(0.08), 5, $7, { f: 2.4, cima: 2.2, t: 0.1, d: 0.6, g: 12, raio: 0.35 }), t.poeira(g, 9, 2.8), e.z < -4.5 && Pr(a46, 4);
  }, marcos: [[0.35, E(0.035)], [1.1, E(0.12)], [1.85, E(0.14)], [2.5, E(0.14)], [11.05, () => {
    a46.som("terremoto"), a46.som("pedra"), a46.treme(0.3), t.poeira(a46.mundo(0, 0, -2.6), 30, 6);
  }], [11.6, () => {
    a46.som("voz_gritobruto"), a46.som("quebra"), a46.treme(0.14), o.b.acender(n, 1.3, true), t.anel(r, n, 0.6, 7, 0.8, { chao: true, fino: true });
  }]], anda({ t: g, dt: m, fim: b }) {
    let h = h0(b, 0, 1);
    s.uSome.value = h, a46.osso("RightArm", l), l.y += 0.53, l.addScaledVector(a46.lado, -0.2);
    let v = Ie((g - 9.75) / 0.46);
    if (v > 0 && (u || (u = 1, A.copy(l)), f += m * 5 * (v < 1), a46.mundo(-0.22, 0.02, 1.02, l), l.set(ee(A.x, l.x, v), ee(A.y, l.y, v * v) + 0.5 * Math.sin(Math.PI * v) * (1 - v), ee(A.z, l.z, v)), v >= 1 && !d && (d = 1, a46.som("esmaga"), a46.som("pedra"), a46.som("subgrave"), a46.treme(0.3), t.cratera(l, 1.7), t.racha(l.clone().setY(0), 2.1, n), t.pedras(l.clone().setY(0.3), 18, $7, { f: 6, cima: 2.2, t: 0.15, d: 0.8, g: 12, raio: 0.6 }), t.poeira(l, 26, 5.5))), M.position.copy(l), M.quaternion.setFromAxisAngle(p, f), M.scale.setScalar(1 - h), M.rotation.y += o.dir, R.forEach((S, L) => {
      let T = Ue((g - S.t) / 0.42, 0.9);
      me(_, L, [S.x, ee(-0.2, S.h, T), S.z], [0.03 * (S.g - 0.5), S.g * 6, 0.05 * (S.g - 0.5)], [S.s, Math.max(0.01, S.h + 0.5) * (T > 0 ? 1 : 0), S.s]);
    }), x -= m, g > 11 && g < 12.2 && x < 0) {
      x = 0.05;
      let S = R[Math.floor(i() * R.length)];
      t.poeira(a46.mundo(S.x, 0, S.z), 4, 3), t.pedras(a46.mundo(S.x, 0.2, S.z), 2, $7, { f: 3, cima: 2, t: 0.13, d: 0.8, g: 11 });
    }
  } };
} };
var Y7 = (a46, e) => e.y > 0.4 ? "#b9c866" : e.y > -0.2 ? "#8a9f45" : "#4d6128", GI = { dur: 14.4, anda: [2.8, 9, 8.2], auge: 11.3, planos: [ye(0, "portao", { ate: [1.2, 0.4, -0.6] }), ye(3, "vulto", { dura: 1.8 }), ye(4.7, "pes", { com: 1, de: [-1.9, 0.4, 1.5], olha: [-0.4, 0.25, -0.2], ate: [-2, 0.36, 1.1], dura: 1.8 }), ye(6.4, "frente"), ye(9.2, "lado", { dura: 1.8, de: [3.4, 0.5, 1.8], ate: [3, 0.45, 2.2] }), ye(10.9, "gigante", { ate: [0.4, 0.27, 3.9], para: [0, 2.3, -1] })], cena(a46, e) {
  let { T: t, fx: o, lut: r, p0: n } = a46, s = "#c4d650", i = a46.estado(s, { topo: 2 }), c = a46.estado(s, { topo: 7 }), l = Math.random;
  i.uBanho.value = 0.2, c.uBanho.value = 0.3, c.uGrao.value = 4, c.uSome.value = 1;
  let A = 0, p = 60, u = a46.veus(Fo(1, 11, 4, 0.3), "#a9c04c", p, { soma: false, op: 0.11, ordem: 3 }), d = Array.from({ length: p }, (g, m) => {
    let b = m / p;
    return { x: (m % 2 ? 1 : -1) * (0.9 + 2.9 * f0(m) * (0.4 + b)), z: -7.2 + 9.8 * b + f0(m + 5), y: 0.06 + 0.5 * f0(m + 7) ** 2, s: 0.8 + 1 * f0(m + 9), t: 0.3 + 2.2 * b, w: f0(m + 3) * j0 };
  }), f = a46.veu(Fp(8.3, 0.05, 0.1, 0.08, 30), "#d8ec5a", { op: 0.85 }), x = a46.veu(Fp(8.3, 0.14, 0.2, 0.08, 30), "#4c6120", { soma: false, op: 0.7, ordem: 3 });
  for (let g of [f, x]) g.position.set(-0.74, g === f ? 0.03 : 0.022, -8.3);
  let M = M7(a46.malha(N0(Y(Fo(0.36, 9, 3), "#a9c23c", { aceso: 0.7 }), Y(Fo(0.22, 7, 5), "#dcee78", { em: [0.03, 6e-3, 0.02], aceso: 0.9 })), { n: 16, u: i, larg: 0, dupla: true, sombra: false }), 16, { y: 0.02, torto: 0, dura: 0.6 }), R = new t.Group();
  a46.base.add(R);
  let _ = (g, m, b) => Y(we([[g - 0.13, m, 0.98], [g + 0.13, m, 0.98], [g - 0.13, m, 0.76], [g + 0.13, m, 0.76], [g, m - b * 0.42, 0.95]]), "#eef4b4", { aceso: 0.35 });
  a46.malha(N0(Y(ht(1.5, 7, [1, 0.98, 1.06], 44), Y7, { em: [0, 0.35, -0.1] }), Y(Fe(1.75, 0.95, 1.3, 0.24, 4, 0.05), Y7, { em: [0, -0.8, 0.42] }), ...[1, -1].flatMap((g) => [Y(ht(0.47, 3, [1.05, 0.95, 0.7], 14), "#121a06", { em: [g * 0.56, 0, 1.12], aceso: 1, tom: 0 }), Y(ht(0.2, 5, [1, 0.7, 1]), "#d8f04a", { em: [g * 0.52, -0.02, 1.42], aceso: 1 }), Y(ht(0.4, 8, [1, 0.6, 0.8], 12), Y7, { em: [g * 0.95, -0.55, 0.75] })]), Y(we([[-0.17, -0.62, 1.04], [0.17, -0.62, 1.04], [0, -0.22, 1.16], [0, -0.55, 1.2]]), "#121a06", { aceso: 1, tom: 0 }), [-0.62, -0.31, 0, 0.31, 0.62].map((g) => _(g, -1.2, 1))), { u: c, larg: 0.034, onde: R });
  let E = new t.Group();
  return E.position.set(0, -0.95, -0.35), R.add(E), a46.malha(N0(Y(Fe(1.5, 0.42, 1.35, 0.16, 6, 0.04), Y7, { em: [0, -0.55, 0.62] }), [-0.48, -0.16, 0.16, 0.48].map((g) => Y(we([[g - 0.12, -0.38, 1.22], [g + 0.12, -0.38, 1.22], [g - 0.12, -0.38, 1.02], [g + 0.12, -0.38, 1.02], [g, 0.02, 1.2]]), "#eef4b4", { aceso: 0.35 }))), { u: c, larg: 0.03, onde: E }), { clima: { ceu: "#8f9f5c", nevoa: "#66744a", luz: "#e6eda4", sol: 0.62, hemi: "#93a66c", claro: 0.82 }, quando: [0.3, 2.6], resto: 1, pisa(g, m) {
    let [b, h] = H1(a46, g);
    M.solta(b, h, this.t), o.goteja(g.clone().setY(0.2), 4), a46.som("lodo"), m && a46.som("freio"), a46.treme(0.035);
  }, marcos: [[0.3, () => a46.som("nevoa")], [0.9, () => Pr(a46, 5, ["#c4d650", "#93a836"])], [1.6, () => {
    a46.som("voz_gritoseptico"), Pr(a46, 6, ["#c4d650", "#93a836"]);
  }], [2.4, () => a46.som("lodo")], [10.2, () => {
    a46.som("nevoa"), a46.som("subgrave"), o.vapor(a46.mundo(0, 0.4, -2.4), d0(0, 1, 0), 18, { f: 3, r: 0.4, d: 1.4, abre: 1.2, cor: ["#9ad65a", "#6fb23c", "#4f8a34"] });
  }], [11.3, () => {
    a46.som("voz_gritoseptico"), a46.som("terror"), a46.treme(0.14), r.b.acender(s, 1.3, true), o.anel(n, s, 0.5, 6.5, 0.8, { chao: true, fino: true });
  }]], anda({ t: g, dt: m, relogio: b, fim: h }) {
    this.t = g;
    let v = h0(h, 0, 1), S = Ie((e.z + 8.3) / 8.3), L = h0(g, 10.2, 11.5);
    if (i.uSome.value = v, f.scale.z = x.scale.z = Math.max(1e-3, S), f.material.opacity = (0.65 + 0.2 * Math.sin(b * 9)) * (1 - v), x.material.opacity = 0.7 * (1 - v), M.cresce(g, 1 - v), d.forEach((T, q) => {
      let D = T.s * Ue((g - T.t) / 0.9, 0.6) * (1 + 0.1 * Math.sin(b * 1.6 + T.w));
      me(u, q, [T.x + 0.2 * Math.sin(b * 0.7 + T.w), T.y, T.z + (1 - h0(g, T.t, T.t + 1.4)) * -1.6], [0, T.w + b * 0.12, 0], D * (1 - v));
    }), c.uSome.value = Math.max(v, 1 - L), R.visible = L > 0.01, R.position.set(0.08 * Math.sin(b * 1.1), ee(-0.4, 4.3, L) + 0.08 * Math.sin(b * 1.7), -4), R.rotation.set(0.2 - 0.1 * h0(g, 11.1, 11.5), 0.07 * Math.sin(b * 0.8), 0), R.scale.setScalar(1.62), E.rotation.x = 0.08 + 0.42 * h0(g, 11.1, 11.4) * (1 - 0.5 * h0(g, 12.6, 13.2)) + 0.03 * Math.sin(b * 19) * h0(g, 11.1, 11.3), A -= m, A < 0 && !h) {
      A = 0.09, e.v > 0.2 && o.goteja(a46.osso("RightHand"), 2);
      let T = d[Math.floor(l() * p)];
      g > T.t && o.estilhaca(a46.mundo(T.x, 0.4, T.z), 1, ["#d8ec5a", "#93a836"], { f: 0.5, g: -0.9, t: 0.08, d: 1.1, cima: 1 });
    }
  } };
} };
var aE = (a46, e) => e.y > 0.4 ? "#d5e4f4" : e.z > 0.35 ? "#9fb4cf" : "#6b80a2", WI = (a46, e) => e.y > 0.3 ? "#5a6f96" : "#38496b", NI = { dur: 14.4, anda: [2.7, 8.9, 8.4], auge: 11.2, planos: [ye(0, "portao", { ate: [0.8, 0.7, 1.4], de: [2, 1.4, 4.4] }), ye(2.8, "vulto", { de: [0.4, 0.5, -0.6], ate: [0.25, 0.42, -1.8], olha: [0, 1.7, -9], para: [0, 1.8, -6.4], dura: 2 }), ye(4.8, "frente", { de: [0.9, 0.4, 4.4], ate: [0.7, 0.35, 3.5], dura: 2.4 }), ye(7.3, "grua", { dura: 2.6 }), ye(10.2, "gigante")], cena(a46, e) {
  let { T: t, fx: o, lut: r, p0: n } = a46, s = a46.lume, i = a46.estado(s, { topo: 3 }), c = a46.estado(s, { topo: 6 }), l = new t.Vector3(0, 0, 1), A = new t.Quaternion(), p = new t.Vector3(0, 1, 0), u = new t.Quaternion();
  i.uBanho.value = 0.42, c.uBanho.value = 0.4, i.uSome.value = 0;
  let d = N0(Y(new t.CylinderGeometry(0.27, 0.46, 1.25, 8), WI, { em: [0, 0.62, 0] }), Y(Fe(0.78, 0.66, 0.46, 0.12, 3), aE, { em: [0, 1.48, 0] }), ...[1, -1].flatMap((h) => [Y(ht(0.23, 4, [1.05, 0.72, 1], 14), aE, { em: [h * 0.45, 1.74, 0] }), Y(Fe(0.2, 0.62, 0.22, 0.05, 5), WI, { em: [h * 0.5, 1.36, 0.08], gira: [-14, 0, h * 4] })]), Y(Fe(0.36, 0.42, 0.4, 0.1, 7), aE, { em: [0, 2.05, 0] }), Y(Fe(0.25, 0.05, 0.05, 0.01, 2), "#e6fbff", { em: [0, 2.08, 0.2], aceso: 1 }), Y(Fe(0.045, 0.2, 0.05, 0.01, 2), "#e6fbff", { em: [0, 1.97, 0.2], aceso: 1 }), Y(we([[0.03, 2.22, 0.2], [-0.03, 2.22, 0.2], [0, 2.36, 0.16], [0, 2.42, -0.06], [0, 2.3, -0.3], [0.03, 2.16, -0.24], [-0.03, 2.16, -0.24]]), "#4f86c6"), Y(ao([[0, 1.72], [0.42, 1.5], [0.38, 0.6], [0, 0.2], [-0.38, 0.6], [-0.42, 1.5]], 0.1, 0.03), "#d5e4f4", { em: [0, 0, 0.4] }), Y(ao([[0, 1.6], [0.33, 1.43], [0.3, 0.65], [0, 0.34], [-0.3, 0.65], [-0.33, 1.43]], 0.06, 0.02), "#48608a", { em: [0, 0, 0.46] }), Y(we([[0, 1.24, 0.48], [0.12, 0.98, 0.48], [0, 0.68, 0.48], [-0.12, 0.98, 0.48], [0, 0.98, 0.55]]), "#c9f4ff", { aceso: 1 })), f = N0(Y(new t.CylinderGeometry(0.03, 0.035, 3.1, 6), "#46597e", { em: [0, 0.35, 0] }), Y(we([[0, 2.42, 0], [0.09, 2.05, 0], [-0.09, 2.05, 0], [0, 2.05, 0.03], [0, 2.05, -0.03], [0, 1.86, 0]]), "#e6fbff", { aceso: 0.7 })), x = [];
  for (let h = 0; h < 5; h++) for (let v of [1, -1]) x.push({ s: v, x: v * 2.2, z: -6 + h * 1.32, t: 0.45 + h * 0.3 });
  let M = x.length, R = a46.malha(d, { n: M, u: i, larg: 0.018 }), _ = a46.malha(f, { n: M, u: i, larg: 0.012 }), E = [];
  for (let h = -6; h <= 6; h++) for (let v = 0; v < 5; v++) {
    let S = 0.45 + v * 1.06 + (h & 1 ? 0.53 : 0);
    S < 5.4 - Math.abs(h) * 0.24 && E.push({ x: h * 0.95, y: S, z: -3.1 - 0.035 * h * h, t: 10.75 + Math.abs(h) * 0.06 + v * 0.07 });
  }
  let g = new t.CylinderGeometry(0.6, 0.6, 0.14, 6).rotateY(Math.PI / 6).rotateX(Math.PI / 2), m = new t.CylinderGeometry(0.4, 0.46, 0.08, 6).rotateY(Math.PI / 6).rotateX(Math.PI / 2), b = a46.malha(N0(Y(g, (h, v) => v.z > 0.5 ? "#7089ad" : "#4a5f86"), Y(m, (h, v) => v.z > 0.5 ? "#a9c0dc" : "#dff6ff", { em: [0, 0, 0.1], aceso: 0.15 })), { n: E.length, u: c, larg: 0.03 });
  return { clima: { ceu: "#b4c8e2", nevoa: "#90a4bf", luz: "#eef6ff", sol: 0.9, hemi: "#b0c4e0", claro: 0.96 }, quando: [0.3, 2.4], resto: 0.9, pisa(h, v, S) {
    o.anel(h, s, 0.1, 0.8, 0.35, { chao: true, fino: true }), o.poeira(h, 4, 1.6), a46.som("escudo"), S % 2 && a46.treme(0.035);
  }, marcos: [...[0, 1, 2, 3, 4].map((h) => [0.5 + h * 0.3, () => {
    a46.som("aco");
    for (let v of [1, -1]) o.anel(a46.mundo(v * 2.2, 0, -6 + h * 1.32), s, 0.2, 0.9, 0.35, { chao: true });
  }]), [2.2, () => {
    a46.som("shing"), a46.som("forte");
  }], [10.6, () => {
    a46.som("trombada"), a46.som("def_escudo"), a46.som("subgrave"), a46.treme(0.3);
    let h = a46.mundo(0.1, 0, 0.7);
    o.pancada(h, 1.6, "aco"), o.racha(h, 1.8, s), o.anel(n, s, 0.6, 8, 0.8, { chao: true }), o.poeira(h, 16, 4.5);
  }], [11.05, () => {
    a46.som("forte"), a46.som("aco"), a46.treme(0.12);
  }], [11.2, () => {
    r.b.acender(s, 1.2, true), a46.som("gongo");
  }]], anda({ t: h, relogio: v, fim: S }) {
    let L = h0(S, 0, 1);
    i.uSome.value = c.uSome.value = L;
    let T = Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (h - 10.72) / 0.34)))) * 0.42;
    x.forEach((q, D) => {
      let w = Ue((h - q.t) / 0.5, 0.9), C = -2.6 * (1 - w), z = h0(e.z, q.z - 2.6, q.z - 0.9), P = h0(h, q.t + 0.45, q.t + 1) * (1 - z);
      A.setFromAxisAngle(p, -q.s * Math.PI / 2), me(R, D, [q.x, C + 0.012 * Math.sin(v * 2 + D), q.z], null, w > 0 ? 1 : 0, A), u.setFromAxisAngle(l, q.s * 0.86 * P), me(_, D, [q.x - q.s * 0.34, C + 1.22 + T, q.z + 0.42 * 0], null, w > 0 ? 1 : 0, u);
    }), E.forEach((q, D) => {
      let w = Ue((h - q.t) / 0.32, 1.6);
      me(b, D, [q.x, q.y, q.z + (1 - Math.min(1, w)) * -0.8], [0, -q.x * 0.045, 0], w);
    });
  } };
} };
var k1 = (a46, e) => e.y > 0.3 || e.x > 0.5 ? "#ffe08a" : e.y > -0.4 ? "#efb648" : "#c08428", oE = (a46, e) => e.z > 0 ? "#a3202e" : "#7a1622", jI = { dur: 14.6, anda: [2.7, 9, 8.4], auge: 11.3, planos: [ye(0, "portao", { ate: [1, 0.8, 1.6] }), ye(2.6, "vulto", { dura: 1.9 }), ye(4.5, "frente", { dura: 2 }), ye(6.7, "lado", { dura: 2.4, de: [4.6, 0.7, 1.4], ate: [4, 0.6, 2] }), ye(9.2, "heroi", { de: [2, 0.3, 3.6], ate: [1.7, 0.26, 3.4], dura: 0.9 }), ye(11, "gigante")], cena(a46, e) {
  let { T: t, fx: o, lut: r, p0: n } = a46, s = "#ffc247", i = a46.estado(s, { topo: 5 }), c = a46.estado(s, { topo: 8 }), l = Math.random, A = d0(), p = d0();
  i.uBanho.value = 0.12, c.uBanho.value = 0.3;
  let u = 0, d = 10.6, f = a46.malha(N0(Y(new t.BoxGeometry(1.7, 0.03, d), oE, { em: [0, 0.018, d / 2] }), ...[1, -1].map((v) => Y(new t.BoxGeometry(0.1, 0.034, d), k1, { em: [v * 0.74, 0.02, d / 2], aceso: 0.25 })), ...Array.from({ length: 9 }, (v, S) => Y(new t.CylinderGeometry(0.2, 0.2, 0.034, 4), k1, { em: [0, 0.022, 0.8 + S * 1.12], aceso: 0.2 }))), { u: i, larg: 0 }), x = a46.malha(N0(Y(new t.CylinderGeometry(1, 1, 1.72, 10).rotateZ(Math.PI / 2), oE), Y(new t.CylinderGeometry(0.5, 0.5, 1.76, 8).rotateZ(Math.PI / 2), k1)), { u: i, larg: 0.05 });
  f.position.z = -9.6, f.receiveShadow = true;
  let M = N0(Y(new t.CylinderGeometry(0.045, 0.055, 4.5, 6), k1, { em: [0, 2.2, 0] }), Y(we([[0, 4.95, 0], [0.1, 4.6, 0], [-0.1, 4.6, 0], [0, 4.6, 0.04], [0, 4.6, -0.04], [0, 4.42, 0]]), k1, { aceso: 0.4 }), Y(new t.CylinderGeometry(0.035, 0.035, 1.15, 5).rotateZ(Math.PI / 2), k1, { em: [0, 4.12, 0.07] }), Y(ao([[-0.5, 4.08], [0.5, 4.08], [0.5, 1.75], [0.25, 1.95], [0, 1.5], [-0.25, 1.95], [-0.5, 1.75]], 0.05, 0.012), oE, { em: [0, 0, 0.09] }), Y(ao(Array.from({ length: 16 }, (v, S) => {
    let L = S / 16 * j0, T = S % 2 ? 0.17 : 0.32;
    return [Math.sin(L) * T, 3.1 + Math.cos(L) * T];
  }), 0.04, 0.01), k1, { em: [0, 0, 0.14], aceso: 0.45 }), Y(new t.BoxGeometry(1, 0.07, 0.03), k1, { em: [0, 3.86, 0.12], aceso: 0.2 })), R = [];
  for (let v = 0; v < 5; v++) for (let S of [1, -1]) R.push({ s: S, x: S * (1.95 + 0.12 * v), z: -5.7 + v * 1.7 });
  let _ = a46.malha(M, { n: R.length, u: i, larg: 0.02 }), E = new t.Group();
  a46.base.add(E);
  let g = (v, S, L, T) => Y(we([[-T, S, 0.05], [T, S, 0.05], [-T, S, -0.05], [T, S, -0.05], [0, L, 0]]), k1, { gira: [0, 0, v], aceso: 0.35 }), m = a46.malha(N0(Array.from({ length: 24 }, (v, S) => g(S * 15, 1.72, S % 2 ? 2.5 : 3.4, S % 2 ? 0.13 : 0.2))), { u: c, larg: 0.03, onde: E }), b = a46.malha(N0(Y(new t.CylinderGeometry(1.62, 1.72, 0.2, 24).rotateX(Math.PI / 2), k1, { aceso: 0.3 }), Y(new t.CylinderGeometry(1.28, 1.34, 0.1, 24).rotateX(Math.PI / 2), "#8e1c28", { em: [0, 0, 0.12] }), Array.from({ length: 8 }, (v, S) => g(S * 45, 0.5, S % 2 ? 0.95 : 1.2, 0.17)).map((v) => v.translate(0, 0, 0.18)), Y(ht(0.42, 5, [1, 1, 0.5], 18), k1, { em: [0, 0, 0.2], aceso: 0.4 })), { u: c, larg: 0.034, onde: E }), h = [[3.6, 4, 0.5], [4.4, 4.5, 0.4], [1.7, 5.4, 0.12]].map(([v, S, L]) => a46.veu(new t.RingGeometry(v, S, 40), s, { op: L, onde: E, ordem: -1 }));
  return { clima: { ceu: "#ffd08a", nevoa: "#c19a5e", luz: "#ffe9b4", sol: 1.05, hemi: "#e4bb80", claro: 1.02 }, quando: [0.3, 2.4], resto: 0.9, pisa(v, S) {
    o.anel(v, s, 0.1, 0.75, 0.4, { chao: true, fino: true }), S && (a46.som("haste"), r.b.haste(p, A));
  }, marcos: [[0.2, () => {
    a46.som("aura"), a46.som("abre");
  }], [0.7, () => a46.som("esquiva")], ...[0, 1, 2, 3, 4].map((v) => [1.05 + v * 0.42, () => {
    a46.som("haste");
    for (let S of [1, -1]) o.poeira(a46.mundo(S * 1.95, 0, -5.7 + v * 1.7), 5, 2);
  }]), [10.62, () => {
    a46.som("def_haste"), a46.som("gongo"), a46.som("subgrave"), a46.treme(0.3);
    let v = a46.osso("LeftHand").setY(0);
    o.racha(v, 1.6, s), o.anel(v, s, 0.3, 8, 0.8, { chao: true }), o.anel(v, "#fff0c2", 0.2, 5, 0.6, { chao: true, fino: true }), o.clarao(v.clone().setY(0.3), s, 1.6);
  }], [11.3, () => {
    a46.som("leao"), a46.som("aura"), a46.treme(0.12), r.b.acender(s, 1.2, true), o.clarao(a46.mundo(0, 3.4, -3.2), "#fff0c2", 4);
  }]], anda({ t: v, dt: S, relogio: L, fim: T }) {
    let q = h0(T, 0, 1), D = h0(v, 0.5, 3.4), w = -9.6 + d * D, C = h0(v, 10.8, 11.8), z = ee(0.3, 0.05, D);
    i.uSome.value = c.uSome.value = q, f.scale.z = Math.max(1e-3, D), x.visible = D < 0.999, x.position.set(0, z, w), x.scale.set(1, z, z), x.rotation.x = w / z * 0.4, R.forEach((P, F) => {
      let U = Ue((v - 1 - (F >> 1) * 0.42) / 0.55, 0.8);
      me(_, F, [P.x, ee(-5.1, 0, U), P.z], [0.03 * Math.sin(L * 1.8 + F), -P.s * 0.5, 0.025 * Math.sin(L * 1.3 + F * 2)], 1);
    }), E.visible = C > 1e-3, E.position.set(0, ee(-3.6, 3.15, C), -3.6), E.scale.setScalar(0.72 + 0.28 * C), m.rotation.z = L * 0.16, b.rotation.z = -L * 0.05, h.forEach((P, F) => {
      P.material.opacity = [0.5, 0.4, 0.14][F] * C * (1 - q) * (0.85 + 0.15 * Math.sin(L * 3 + F));
    }), u -= S, v > 1 && u < 0 && !T && (u = 0.045, o.estilhaca(a46.mundo((l() - 0.5) * 5, 0.1 + l() * 0.6, -6 + l() * 7), 1, [s, "#fff0c2"], { f: 0.4, g: -1.1, t: 0.07, d: 1.5, cima: 1, alonga: 1.6 }));
  } };
} };
var i4 = (a46, e) => e.y > 0.4 || e.z > 0.9 ? "#e3ab58" : e.y > -0.3 ? "#b87f38" : "#7c5226", rE = (a46, e) => e.z > 0.9 || e.y > 0.4 ? "#6d6a72" : "#45434c", r8 = (a46, e, t = 18) => new Kt(a46, a46, e, t).rotateX(Math.PI / 2), Pt0 = (a46, e) => {
  let t = [];
  for (let o = 0; o < e; o++) for (let [r, n] of [[0, a46 - 0.2], [0.22, a46 - 0.2], [0.34, a46 + 0.1], [0.66, a46 + 0.1], [0.78, a46 - 0.2]]) {
    let s = (o + r) / e * j0;
    t.push([Math.sin(s) * n, Math.cos(s) * n]);
  }
  return N0(Y(ao(t, 0.34, 0.04), i4), Y(r8(a46 * 0.74, 0.1), rE, { em: [0, 0, 0.15] }), Array.from({ length: 5 }, (o, r) => Y(Fe(a46 * 0.17, a46 * 0.74, 0.14, 0.03, r + 2), i4, { matriz: new qe().makeRotationZ(-r / 5 * j0).multiply(new qe().makeTranslation(0, a46 * 0.37, 0.24)) })), Array.from({ length: 10 }, (o, r) => Y(r8(0.06, 0.08, 6), "#ffd79a", { em: [Math.sin(r / 10 * j0) * a46 * 0.82, Math.cos(r / 10 * j0) * a46 * 0.82, 0.2] })), Y(r8(a46 * 0.24, 0.3), i4, { em: [0, 0, 0.22] }), Y(r8(a46 * 0.11, 0.1), "#ffcf7a", { em: [0, 0, 0.38], aceso: 0.9 }));
}, kI = { dur: 14.6, anda: [3.2, 9.2, 8.6], auge: 11.5, planos: [ye(0, "vulto", { de: [1.7, 0.7, 0.4], ate: [0.8, 0.5, -2.4], olha: [0, 1.7, -8.6], para: [0, 1.7, -6.4], dura: 4.4, f: [40, 38] }), ye(4.5, "pes", { de: [1.32, 0.32, 2.15], ate: [1.2, 0.3, 1.75], dura: 1.7 }), ye(6.3, "grua", { dura: 2.6 }), ye(9.1, "rosto", { dura: 1.3 }), ye(10.7, "gigante")], cena(a46, e) {
  let { fx: t, lut: o, p0: r, b: n } = a46, s = "#ffb347", i = a46.estado(s, { topo: 3 }), c = a46.estado(s, { topo: 7 }), l = d0(), A = Math.random;
  i.uBanho.value = 0.12, c.uBanho.value = 0.16;
  let p = 0;
  e.porta?.luz(0.15);
  let u = new Kt(1.5, 0.09, 7, 14, 6, true).rotateX(Math.PI / 2).translate(0, 0, 3.5);
  {
    let m = u.attributes.position, b = new Float32Array(m.count * 3);
    for (let h = 0; h < m.count; h++) b.fill(Math.max(0, 1 - m.getZ(h) / 7) ** 1.7, h * 3, h * 3 + 3);
    u.setAttribute("color", new et(b, 3));
  }
  let d = [1, -1].map((m) => ({ s: m, t: m > 0 ? 0.9 : 1.35, feixe: a46.veu(u, "#ffcf7a", { op: 0, vertexColors: true }), olho: a46.veu(new on(0.11, 12), "#fff3cf", { op: 0, ordem: 6 }), aro: a46.veu(new on(0.3, 16), "#ff9a2e", { op: 0, ordem: 5 }) })), f = N0(Y(new Kt(0.17, 0.17, 1.5, 9), i4, { em: [0, 0.75, 0] }), ...[0.12, 0.8, 1.42].map((m) => Y(new Kt(0.23, 0.23, 0.13, 9), rE, { em: [0, m, 0] })), Y(new Kt(0.21, 0.15, 0.18, 9), i4, { em: [0, 1.58, 0] }), Y(r8(0.1, 0.07, 8), "#ffe3b0", { em: [0, 0.8, 0.24], aceso: 0.5 })), x = [];
  for (let m = 0; m < 4; m++) for (let b of [1, -1]) x.push({ s: b, x: b * 1.95, z: -5.5 + m * 1.75, t: 2.2 + m * 0.22, foi: false });
  let M = a46.malha(f, { n: x.length, u: i, larg: 0.018 }), R = [[2.15, 20, 0, 3.35, -3.9, 1, 10.75], [1.35, 12, -3.15, 1.75, -3.6, -20 / 12, 10.95], [1.35, 12, 3.15, 1.75, -3.6, -20 / 12, 11.1], [0.95, 9, -2.45, 4.75, -4.15, -20 / 9, 11.25], [0.95, 9, 2.45, 4.75, -4.15, -20 / 9, 11.35]].map(([m, b, h, v, S, L, T]) => ({ m: a46.malha(Pt0(m, b), { u: c, larg: 0.034 }), x: h, y: v, z: S, w: L, t: T })), _ = a46.malha(N0(Y(new Kt(0.3, 0.38, 4.4, 10), rE, { em: [0, 2.2, 0] }), ...[0.5, 2, 3.5].map((m) => Y(new Kt(0.4, 0.42, 0.18, 10), i4, { em: [0, m, 0] })), Y(new Kt(0.5, 0.32, 0.4, 10), i4, { em: [0, 4.5, 0] })), { n: 4, u: c, larg: 0.03 }), E = [[-4.4, 0.9, 10.9], [4.4, 0.9, 11], [-1.7, 1.15, 11.1], [1.7, 1.15, 11.2]], g = (m, b, h = {}) => t.vapor(m, d0(0, 1, 0), b, { f: 4.4, r: 0.2, d: 1.1, abre: 0.4, atrito: 1.9, quente: 0.02, ...h });
  return { clima: { ceu: "#8c7568", nevoa: "#665850", luz: "#ffdcaa", sol: 0.6, hemi: "#958c90", claro: 0.8 }, quando: [0.1, 1.4], resto: 0.9, pisa(m, b) {
    a46.som("manoplas"), a46.som(b ? "def_latao" : "pisao"), a46.treme(0.12), t.poeira(m, 6, 2.2), t.anel(m, s, 0.1, 0.8, 0.3, { chao: true, fino: true }), t.caldeira(n);
  }, marcos: [[0.9, () => a46.som("manoplas")], [1.35, () => a46.som("manoplas")], [1.9, () => {
    a46.som("apito");
    for (let m of [1, -1]) g(a46.mundo(m * 2, 0.2, -8.2), 9, { f: 2.6, r: 0.2, abre: 0.5 });
  }], [2.3, () => a46.som("vapor")], [9.4, () => a46.som("manoplas")], [9.8, () => a46.som("manoplas")], [10.7, () => {
    a46.som("terremoto"), a46.som("def_latao"), a46.treme(0.3), t.poeira(a46.mundo(0, 0, -3), 28, 6);
  }], [11.5, () => {
    a46.som("apito"), a46.som("vapor"), a46.treme(0.14), n.acender(s, 1.3, true), t.anel(r, s, 0.5, 6.5, 0.8, { chao: true, fino: true });
    for (let [m] of E) g(a46.mundo(m, 4.8, -4.4), 12, { f: 6, r: 0.34, d: 1.5, abre: 0.7 });
  }], [12.6, () => {
    a46.som("vapor");
    for (let [m] of E) g(a46.mundo(m, 4.8, -4.4), 8, { f: 5, r: 0.32, d: 1.5, abre: 0.7 });
  }]], anda({ t: m, dt: b, relogio: h, fim: v }) {
    let S = h0(v, 0, 1), L = 1 - h0(e.z, -5.6, -3.4);
    i.uSome.value = c.uSome.value = S, a46.osso("Head", l).sub(r);
    let T = l.dot(a46.dir), q = l.dot(a46.lado);
    for (let w of d) {
      let C = h0(m, w.t, w.t + 0.09) * (m > w.t + 0.14 && m < w.t + 0.22 ? 0.3 : 1) * L;
      for (let z of [w.feixe, w.olho, w.aro]) z.position.set(q + w.s * 0.13, l.y + 0.1, T + 0.3);
      w.feixe.rotation.set(0.12, w.s * 0.05, 0), w.feixe.material.opacity = 0.5 * C * (0.94 + 0.06 * Math.sin(h * 40)), w.olho.material.opacity = C, w.aro.material.opacity = 0.35 * C, w.feixe.visible = w.olho.visible = w.aro.visible = C > 0.01;
    }
    x.forEach((w, C) => {
      me(M, C, [w.x, ee(-1.9, 0, Ue((m - w.t) / 0.45, 0.8)), w.z], [0, 0, w.s * -0.06], 1), !w.foi && m > 3.3 && e.z > w.z - 0.4 && (w.foi = true, g(a46.mundo(w.x, 1.7, w.z), 16), w.s > 0 && a46.som("vapor"));
    });
    let D = Math.max(0, m - 11.2) * 0.7 * h0(m, 11.2, 12.2);
    for (let w of R) {
      let C = h0(m, w.t, w.t + 0.62);
      w.m.visible = C > 0, w.m.position.set(w.x, ee(w.y - 6.2, w.y, C), w.z), w.m.rotation.z = D * w.w;
    }
    if (E.forEach(([w, C, z], P) => me(_, P, [w, ee(-6, 0, h0(m, z, z + 0.6)), P < 2 ? -4.2 : -4.9], null, [1, C, 1])), p -= b, m > 11.6 && p < 0 && !v) {
      p = 0.12;
      let [w, C] = E[Math.floor(A() * 4)];
      g(a46.mundo(w, 4.7 * C, -4.4), 2, { f: 3, r: 0.3, d: 1.4, abre: 0.6 });
    }
  } };
} };
var nu = (a46, e) => e.y > 0.35 || e.z > 0.85 ? "#c9833f" : e.y > -0.3 ? "#8f522a" : "#54301a", K7 = (a46, e) => e.y > 0.4 || e.z > 0.8 ? "#4a4850" : "#2c2b33", XI = (a46, e, t = 20) => new Kt(a46, a46, e, t).rotateX(Math.PI / 2), $I = { dur: 14.6, anda: [3, 9, 8.4], auge: 11.9, planos: [ye(0, "vulto", { de: [1.5, 0.6, 0.2], ate: [0.7, 0.5, -2.6], olha: [0, 1.6, -8.6], para: [0, 1.7, -6.4], dura: 4.4, f: [38, 36] }), ye(4.4, "pes", { de: [1.3, 0.34, 2.1], ate: [1.15, 0.3, 1.7], dura: 1.7 }), ye(6.2, "flanco", { dura: 2.8 }), ye(9.2, "rosto", { dura: 2.3 }), ye(11.7, "gigante", { dura: 2.9 })], cena(a46, e) {
  let { fx: t, p0: o, b: r } = a46, n = a46.estado("#ffc44d", { topo: 3 }), s = a46.estado("#ffb23a", { topo: 8 }), i = d0(), c = d0();
  n.uBanho.value = 0.1, s.uBanho.value = 0.12, e.porta?.luz(0.1);
  let l = N0([[0.26, 0.12, 0.06], [0.2, 0.14, 0.19], [0.14, 0.12, 0.31]].map(([q, D, w]) => Y(new Kt(q, q * 1.05, D, 8), K7, { em: [0, w, 0] })), Y(new Kt(0.05, 0.075, 2, 8), K7, { em: [0, 1.35, 0] }), Y(new Kt(0.1, 0.1, 0.07, 8), nu, { em: [0, 1.7, 0] }), Y(new Kt(0.15, 0.09, 0.12, 8), nu, { em: [0, 2.38, 0] }), [0, 1, 2, 3].map((q) => Y(ao([[-0.035, 0], [0.035, 0], [0.055, 0.42], [0, 0.6], [-0.055, 0.42]], 0.03, 6e-3), nu, { matriz: new qe().makeRotationY(q * Math.PI / 2 + Math.PI / 4).multiply(new qe().makeTranslation(0, 2.42, 0.15)) })), Y(new Kt(0.02, 0.17, 0.16, 8), nu, { em: [0, 2.99, 0] })), A = [];
  for (let q = 0; q < 4; q++) for (let D of [1, -1]) A.push({ s: D, x: D * 1.98, z: -5.6 + q * 1.8, k: 0, foi: false });
  let p = a46.malha(l, { n: A.length, u: n, larg: 0.014 }), u = a46.veus(new Kt(0.12, 0.09, 0.44, 8), "#ffd27a", A.length, { op: 0.95, soma: false, ordem: 2 }), d = a46.veus(Gp(It, 20), "#ff9a2e", A.length, { op: 0.6, ordem: 5 }), f = a46.veus(Gp(It, 24).rotateX(-Math.PI / 2), "#ffb85a", A.length, { op: 0.42, ordem: 2 }), x = new Re(), M = a46.base.quaternion.clone().invert();
  d.material.vertexColors = f.material.vertexColors = true;
  let R = 9.4, _ = 6.6, E = a46.malha(N0(Y(new Kt(0.07, 0.07, _, 8), nu, { em: [0, -_ / 2, 0] }), [-0.2, 0.2].map((q) => Y(Fe(0.06, _ * 0.8, 0.06, 0.01, 3), K7, { em: [q, -_ * 0.52, 0] })), [0.3, 0.55, 0.8].map((q) => Y(Fe(0.62, 0.12, 0.14, 0.02, 5), nu, { em: [0, -_ * q, 0] })), Y(XI(1.02, 0.24, 28), nu, { em: [0, -_, 0] }), Y(new Mn(1.02, 0.09, 6, 28), K7, { em: [0, -_, 0] }), Y(new Mn(0.62, 0.035, 5, 24), "#ffd98a", { em: [0, -_, 0.13], aceso: 0.4 }), Array.from({ length: 12 }, (q, D) => Y(Fe(0.06, D % 3 ? 0.12 : 0.2, 0.04, 8e-3, D + 1), "#ffd98a", { gira: [0, 0, -D * 30], em: [Math.sin(D / 12 * j0) * 0.82, -_ + Math.cos(D / 12 * j0) * 0.82, 0.13], aceso: 0.5 })), Y(XI(0.2, 0.3, 10), "#ffc44d", { em: [0, -_, 0.04], aceso: 0.6 }), Y(ao([[-0.12, 0], [0.12, 0], [0, -0.42]], 0.12, 0.02), nu, { em: [0, -_ - 1.05, 0] })), { u: s, larg: 0.03 });
  E.position.set(0, R, -3.1);
  let g = 210, m = a46.veus(new _o(0.014, 0.4), "#b9c6d8", g, { op: 0.42, ordem: 3 }), b = a46.veus(new _o(0.05, 0.05), "#ffc44d", g, { op: 0.95, ordem: 4 }), h = Array.from({ length: g }, (q, D) => ({ x: (f0(D) - 0.5) * 9.5, z: -8.6 + f0(D + 5) * 10, y: f0(D + 9) * 6, v: 9 + 3 * f0(D + 13) })).filter((q) => Math.hypot(q.x, q.z) > 0.55), v = -1.2, S = 0, L = 1, T = 0;
  return { clima: { ceu: "#4a4a5c", nevoa: "#34333f", luz: "#c9cfe6", sol: 0.74, hemi: "#8f8aa4", claro: 0.92 }, quando: [0.1, 1.2], resto: 0.9, pisa(q, D) {
    a46.som("tique"), a46.som(D ? "pisao" : "pedra"), a46.treme(0.09), t.poeira(q, 4, 1.8), t.quadros(i.copy(q).setY(0.08), 4, { f: 1.6, g: 2, t: 0.06, d: 0.7 }), t.anel(q, "#ffc44d", 0.1, 0.7, 0.3, { chao: true, fino: true });
  }, marcos: [[0.7, () => a46.som("queima")], [1.6, () => a46.som("nevoa")], [9.05, () => {
    a46.som("bolso"), a46.som("subgrave"), a46.treme(0.1), t.mostrador(o, 3.4, 1.4, { voltas: 0, fica: 0.5 });
  }], [10, () => a46.som("queima")], [11.75, () => a46.som("nevoa")], [13.68, () => {
    a46.som("bolso"), a46.som("rebobina"), a46.som("terremoto"), a46.treme(0.26), r.gesto("aba"), t.lentes(r, 0.24, "#ffe6a0"), t.mostrador(o, 5.4, 0.9, { voltas: -3 }), t.anel(o, "#ffc44d", 0.5, 7, 0.7, { chao: true }), t.quadros(i.copy(o).setY(1), 26, { f: 7, g: -3, t: 0.11, d: 0.9, raio: 0.8 });
  }]], anda({ t: q, dt: D, relogio: w, fim: C }) {
    let z = Ge(C), P = 1 - z;
    n.uSome.value = s.uSome.value = z, e.z < -3.2 && (t.lentes(r, 0.075, "#ff6a2a"), Math.random() < D * 14 && t.estilhaca(r.terno.ponta(i, c), 1, ["#ff8a2a", "#ffd27a"], { f: 0.5, g: -0.6, t: 0.045, d: 0.7, raio: 0.02 })), A.forEach((G, H) => {
      !G.foi && q > 3 && e.z > G.z - 0.7 && (G.foi = true, G.t = q, G.s > 0 && a46.som("fagulha"), t.clarao(a46.mundo(G.x, 2.65, G.z, i), "#ffc44d", 0.7));
      let N = G.foi ? q - G.t : -1, k = N < 0 ? 0 : (N < 0.08 ? 1 : N < 0.16 ? 0.25 : 1) * (0.95 + 0.05 * Math.sin(w * 21 + H)) * P, K = ee(-3.2, 0, Ue(h0(q, 1.9 + H * 0.1, 2.6 + H * 0.1), 0.5));
      me(p, H, [G.x, K, G.z], null, 1), me(u, H, [G.x, K + 2.66, G.z], null, k ? 1 : 0), me(d, H, [G.x, K + 2.66, G.z], null, 0.85 * k * (1 + 0.08 * Math.sin(w * 9 + H)), x.copy(M).multiply(a46.cam.quaternion)), me(f, H, [G.x * 0.86, 0.035, G.z], null, 1.5 * k);
    });
    let F = q < 9.02 ? 1 : q < 13.68 ? 0 : -2.6 * (1 - h0(q, 14.2, 14.6));
    S += (F - S) * Math.min(1, D * (F ? 9 : 26)), v += S * D * Math.PI / 1.02;
    let U = 0.52 * Math.sin(v), I = Math.sign(Math.cos(v));
    I !== L && (L = I, q > 2.6 && q < 9 && a46.som("haste")), E.rotation.z = U + (q > 9 && q < 9.5 ? 0.012 * Math.sin(q * 90) * (1 - h0(q, 9, 9.5)) : 0), E.position.y = R + 6 * (1 - h0(q, 2, 3.2));
    let B = 1 - Math.min(1, Math.abs(S));
    T += S * D;
    let V = 0;
    for (let G of h) {
      let H = (G.y - T * G.v * (S < 0 ? 0.8 : 1)) % 6;
      H < 0 && (H += 6), me(m, V, [G.x, H, G.z], [0, 0.3, 0.03], P * h0(q, 0.2, 1)), me(b, V, [G.x, H - 0.2, G.z], [0, 0.3, 0.78], (B > 0.5 || S < -0.2 ? 1 : 0) * P * (0.7 + 0.6 * f0(V))), V++;
    }
    m.count = b.count = h.length, m.material.opacity = 0.42 - 0.22 * B;
  } };
} };
var nE = (a46, e) => e.y > 0.5 ? "#a79fa6" : ["#7d757f", "#6a626d", "#8a828b"][Math.floor(f0(Math.round(a46.y * 3) + e.x * 5) * 3)], Ft0 = "#d9d2d6", Ot0 = (a46, e, t, o) => {
  let r = a46 / 2, n = (i, c) => we([[-r, i[0], -r], [r, i[1], -r], [-r, i[0], r], [r, i[1], r], [-r, c[0], -r], [r, c[1], -r], [-r, c[0], r], [r, c[1], r]]), s = (i, c) => Math.abs(c.y) > 0.4 && Math.abs(c.x) > 0.2 ? Ft0 : nE(i, c);
  return [N0(Y(n([-0.3, -0.3], [t - o, t + o]), s), Y(Fe(a46 * 1.45, 0.34, a46 * 1.45, 0.05, 3), nE, { em: [0, 0.17, 0] })), N0(Y(n([0 - o, o], [e - t, e - t]), s), Y(Fe(a46 * 1.4, 0.3, a46 * 1.4, 0.05, 5), nE, { em: [0, e - t + 0.1, 0] }))];
}, YI = { dur: 14.2, anda: [2.6, 8.7, 8.4], auge: 11.6, planos: [ye(0, "portao", { ate: [0.9, 0.35, 0.6], dura: 3 }), ye(2.9, "vulto", { dura: 1.8 }), ye(4.8, "pes", { dura: 1.6 }), ye(6.4, "frente", { dura: 2 }), ye(8.4, "rosto", { dura: 1.8 }), ye(10.3, "gigante", { dura: 3.4, para: [0, 1.85, -0.9] })], cena(a46, e) {
  let { T: t, fx: o, lut: r, dir: n, p0: s } = a46, i = "#ff3040", c = a46.estado(i, { topo: 5 }), l = Math.random, A = 4.3, p = 1.9;
  c.uBanho.value = 0.1, e.porta?.luz(0.4);
  let u = 0, d = a46.veu(new t.PlaneGeometry(0.035, 1).rotateX(-Math.PI / 2).translate(0, 0.03, 0.5), i, { op: 0.95 }), f = a46.veu(new t.PlaneGeometry(0.16, 1).rotateX(-Math.PI / 2).translate(0, 0.025, 0.5), i, { op: 0.28 });
  for (let v of [d, f]) v.position.z = -11;
  let [x, M] = Ot0(0.74, A, p, 0.3), R = [];
  for (let v = 0; v < 4; v++) for (let S of [1, -1]) R.push({ s: S, x: S * [3.35, 2.65, 2, 1.9][v], z: -5.3 + 1.35 * (3 - v) * 0.9 - 0.7, t: 0.9 + v * 0.2, cai: 10.55 + (3 - v) * 0.13 + (S > 0 ? 0 : 0.07), foi: 0 });
  let _ = R.length, E = a46.malha(x, { n: _, u: c, larg: 0.022 }), g = a46.malha(M, { n: _, u: c, larg: 0.022 }), m = a46.veus(new t.PlaneGeometry(1.5, 0.05), "#ffd0d0", _, { ordem: 6 }), b = (v, S = 2.9) => {
    let T = [], q = [];
    for (let D = 0; D <= 40; D++) {
      let w = -0.5 + D / 40 * 4.1, C = v * Math.sin(Math.PI * D / 40);
      T.push(Math.sin(w) * (S + C * 0.35), Math.cos(w) * (S + C * 0.35), 0, Math.sin(w) * (S - C), Math.cos(w) * (S - C), 0), D < 40 && q.push(2 * D, 2 * D + 1, 2 * D + 2, 2 * D + 1, 2 * D + 3, 2 * D + 2);
    }
    return new t.BufferGeometry().setAttribute("position", new t.Float32BufferAttribute(T, 3)).setIndex(q);
  }, h = [["#fff2ee", 0.16, 1], [i, 0.5, 0.9], [i, 1.1, 0.24]].map(([v, S, L], T) => ({ o: L, m: a46.veu(b(S), v, { op: 0, ordem: 2 - T, soma: T > 0 }) }));
  for (let { m: v } of h) v.position.set(0, 2.35, -3);
  return { clima: { ceu: "#6a4858", nevoa: "#4a3546", luz: "#ffc4b4", sol: 0.5, hemi: "#85708c", claro: 0.74 }, quando: [0.1, 2], resto: 0.8, pisa(v) {
    o.pegada(v, n);
  }, marcos: [[0.5, () => a46.som("fio")], ...[0, 1, 2, 3].map((v) => [0.95 + v * 0.2, () => {
    a46.som("pedra");
    for (let S of R) Math.abs(S.t - 0.9 - v * 0.2) < 0.01 && o.poeira(a46.mundo(S.x, 0, S.z), 6, 2.4);
  }]), [9.7, () => a46.som("embainha")], [10.3, () => {
    a46.som("shing"), a46.som("execucao"), o.clarao(a46.osso("Spine2"), "#ffffff", 1.2);
  }], [11.6, () => {
    a46.som("shing"), a46.treme(0.14), r.b.acender(i, 1.3, true), o.anel(s, i, 0.5, 6, 0.7, { chao: true, fino: true }), o.poeira(a46.mundo(0, 0, -2.6), 20, 5);
  }]], anda({ t: v, dt: S, relogio: L, fim: T }) {
    let q = h0(T, 0, 1), D = h0(v, 0.4, 2.6);
    c.uSome.value = q, d.scale.z = f.scale.z = Math.max(1e-3, 11 * D), d.material.opacity = 0.95 * (1 - q), f.material.opacity = (0.24 + 0.08 * Math.sin(L * 5)) * (1 - q), u -= S, e.v > 0.4 && u < 0 && (u = 0.42, o.fantasma(r.b, [i, "#6d707c"], 0.6, 0.34)), R.forEach((C, z) => {
      let P = Ue((v - C.t) / 0.5, 0.7), F = ee(-A - 0.5, 0, Math.min(1, P)), U = Math.max(0, v - C.cai), I = Math.min(0.62, 0.9 * U * U + 0.1 * U), B = Math.max(0, U - 0.72), V = Math.min(1.45, 2.6 * B * B), G = Math.min(p - 0.2, 4.9 * B * B);
      me(E, z, [C.x, F, C.z], [0, C.s > 0 ? Math.PI : 0, 0], 1), me(g, z, [C.x + C.s * (I + B * 0.9 * (V < 1.45 ? 1 : 0) + (V >= 1.45 ? 0.68 : 0)), F + p - I * 0.8 - G, C.z], [0, C.s > 0 ? Math.PI : 0, (C.s > 0, 1 * V)], 1);
      let H = Ie(U / 0.5);
      if (me(m, z, [C.x, F + p, C.z + 0.39], [0, 0, -C.s * 0.68], [U > 0 && H < 1 ? 1 : 0, 1 - H, 1]), U > 0 && !C.foi && (C.foi = 1, a46.som(z % 2 ? "corte" : "shing")), V >= 1.45 && C.foi === 1) {
        C.foi = 2, a46.som("pedra"), a46.treme(0.12);
        let N = a46.mundo(C.x + C.s * 1.8, 0, C.z);
        o.poeira(N, 9, 3.4), o.pedras(N.clone().setY(0.2), 5, ["#8a828b", "#6a626d"], { f: 3, cima: 2, t: 0.13, d: 0.7, g: 12, raio: 0.5 });
      }
    });
    let w = h0(v, 11.5, 11.68) * (1 - q);
    h.forEach(({ m: C, o: z }, P) => {
      C.visible = w > 0, C.material.opacity = z * w * (0.9 + 0.1 * Math.sin(L * 6 + P)), C.scale.setScalar(ee(1.25, 1, w)), C.rotation.z = 0.5 - 0.7 * (1 - w);
    });
  } };
} };
var KI = { dur: 14.8, anda: [2.7, 9.1, 8.4], auge: 11.9, planos: [ye(0, "portao", { ate: [0.5, 0.7, 0.6], de: [1.6, 1.5, 3.4], dura: 3 }), ye(2.9, "vulto", { dura: 1.9 }), ye(4.8, "frente", { dura: 2 }), ye(7, "lado", { de: [4.2, 1.75, 1.2], ate: [3.7, 1.6, 1.7], olha: [0, 1.2, 0.2], dura: 2.4 }), ye(9.8, "pes", { com: 1, de: [1.3, 1.25, 1.5], olha: [0.12, 1.05, 0.12], ate: [1.15, 1.2, 1.35], dura: 1.3, f: 30 }), ye(11.7, "gigante", { para: [0, 2.2, -0.9], f: [54, 62] })], cena(a46, e) {
  let { T: t, fx: o, lut: r, dir: n, p0: s } = a46, i = "#ff4438", c = a46.estado(i, { topo: 2 }), l = Math.random;
  c.uBanho.value = 0.2;
  let A = 0, p = (E) => {
    let g = Math.sin(E), m = Math.cos(E), b = (h, v) => [g * h, 0.92 + v, m * h];
    return Y(ot([b(0.02, 0), b(0.13, 0.1), b(0.25, 0.07), b(0.27, -0.06)], (h) => 0.042 * Math.sin(Math.PI * Math.min(1, h * 0.85 + 0.12)) + 6e-3, { N: 5, lados: 3, gomo: 0, achata: 0.5 }), (h, v) => v.y > 0.1 ? "#f0402f" : "#b91d28", { aceso: 0.3 });
  }, u = (E) => {
    let g = Math.sin(E), m = Math.cos(E), b = (h, v) => [g * h, 0.92 + v, m * h];
    return Y(ot([b(0.02, 0.02), b(0.2, 0.16), b(0.34, 0.3)], () => 6e-3, { N: 3, lados: 3, gomo: 0 }), "#ff8a6a", { aceso: 0.7 });
  }, d = N0(Y(ot([[0, -0.05, 0], [0.02, 0.45, 0.01], [0, 0.94, 0]], () => 0.014, { N: 4, lados: 4 }), "#4d6a35"), Array.from({ length: 6 }, (E, g) => p(g / 6 * j0)), Array.from({ length: 6 }, (E, g) => u((g + 0.5) / 6 * j0))), f = [];
  for (let E = 0; f.length < 104 && E < 900; E++) {
    let g = (f0(E) - 0.5) * 8.4, m = -6.5 + f0(E + 400) * 9.6;
    Math.abs(g) < 0.85 || m > -1.2 && Math.abs(g) < 1 + 0.42 * (m + 1.2) || f.some((b) => (b.x - g) ** 2 + (b.z - m) ** 2 < 0.13) || f.push({ x: g, z: m, s: 0.72 + 0.42 * f0(E + 7), g: f0(E + 3) * j0, t: 0.5 + (m + 6.5) * 0.24 + Math.abs(g) * 0.09 });
  }
  let x = a46.malha(d, { n: f.length, u: c, larg: 7e-3, sombra: false }), M = new t.Group();
  a46.base.add(M), M.position.set(-4.6 * R7(a46), 0, -34);
  let R = [[9, "#ff5a42", 1, -3, false], [9.6, "#ff4a36", 0.35, -4, true], [13.5, "#ff3a30", 0.13, -4, true]].map(([E, g, m, b, h]) => ({ o: m, m: a46.veu(new t.CircleGeometry(E, 40), g, { soma: h, op: 0, onde: M, ordem: b }) }));
  for (let E = 0; E < 6; E++) {
    let g = f0(E) * j0, m = 6.6 * f0(E + 5), b = a46.veu(new t.CircleGeometry(0.7 + 1.5 * f0(E + 8), 12), "#c93a34", { soma: false, op: 0, onde: M, ordem: -2 });
    b.position.set(Math.sin(g) * m, Math.cos(g) * m, 0.1), R.push({ o: 0.6, m: b });
  }
  let _ = a46.veu(new t.PlaneGeometry(1, 1), "#fff0ec", { op: 0, ordem: 8 });
  return { clima: { ceu: "#7a3a4a", nevoa: "#572c3c", luz: "#ffb8a4", sol: 0.56, hemi: "#96607c", claro: 0.76, estrelas: 1 }, quando: [0.2, 2.4], resto: 1, pisa(E) {
    o.petalas(E.clone().setY(0.1), 4, { f: 1.2, raio: 0.25, d: 1.1 }), o.anel(E, i, 0.1, 0.6, 0.45, { chao: true, fino: true });
  }, marcos: [[0.3, () => a46.som("petalas")], [1.5, () => {
    a46.som("petalas"), o.petalas(a46.mundo(0, 1.4, -7), 30, { f: 4, raio: 1.2, d: 2, dir: n });
  }], [6, () => a46.som("petalas")], [10.35, () => {
    a46.som("saca");
    let E = a46.osso("RightHand");
    o.clarao(E, "#ffffff", 0.32);
  }], [11.35, () => {
    a46.som("embainha"), a46.som("gongo"), a46.treme(0.12);
    let E = a46.osso("LeftHand");
    o.clarao(E, i, 0.7), o.anel(s, i, 0.5, 8, 0.9, { chao: true }), o.anel(s, "#ffd0c4", 0.3, 5, 0.7, { chao: true, fino: true });
    for (let g = 0; g < 12; g++) o.petalas(a46.mundo((l() - 0.5) * 7, 0.9, -5.5 + l() * 7), 7, { f: 3.4, raio: 0.5, d: 2.2, cima: 1.6 });
  }], [11.9, () => {
    a46.som("florada"), r.b.acender(i, 1.3, true);
  }]], anda({ t: E, dt: g, relogio: m, fim: b }) {
    let h = h0(b, 0, 1), v = h0(E, 11.38, 11.75), S = h0(E, 0.6, 5) * (1 - h);
    c.uSome.value = h, M.position.y = ee(8, 30.5, h0(E, 0.8, 9));
    for (let { o: q, m: D } of R) D.material.opacity = q * S;
    f.forEach((q, D) => {
      let w = Ue((E - q.t) / 0.7, 1.1), C = e.v > 0.1 ? Math.exp(-((q.z - e.z) ** 2) * 0.7 - Math.abs(q.x) * 0.5) * 0.5 : 0, z = 0.05 * Math.sin(m * 1.6 + q.x * 1.3 + q.z), P = Math.sign(q.x);
      me(x, D, [q.x, 0, q.z], [z + v * (q.z > 0 ? -0.5 : 0.55) * (0.8 + 0.3 * f0(D)), 0, z * 0.7 - P * C + P * v * 0.62], [q.s, q.s * Math.max(1e-3, w), q.s]);
    });
    let L = Ie((E - 10.35) / 0.5), T = a46.osso("RightHand").sub(s);
    _.visible = L > 0 && L < 1, _.position.set(T.dot(a46.lado), T.y + 0.02, T.dot(n) + 0.1), _.scale.set(3.4 * Math.sin(Math.PI * Math.min(1, L + 0.2)), 0.03 * (1 - L), 1), _.material.opacity = 1 - L, A -= g, A < 0 && E > 1 && !b && (A = E > 11.4 ? 0.04 : 0.12, o.petalas(a46.mundo((l() - 0.5) * 6, 0.6 + l() * 2, -6 + l() * 7), 1, { f: 1, raio: 0.3, d: 2.2 }));
  } };
} };
var QI = { dur: 15, anda: [3.6, 9.5, 8.6], auge: 12, planos: [ye(0, "vulto", { de: [1.5, 0.8, 0.6], ate: [0.6, 0.6, -2.6], olha: [0, 1.7, -9], para: [0, 1.7, -6.6], dura: 4.6, f: [40, 38] }), ye(4.7, "pes", { dura: 1.7 }), ye(6.6, "lado", { dura: 1.9 }), ye(9.4, "rosto", { dura: 1.4 }), ye(11.2, "gigante", { para: [0, 2.35, -0.9], f: [54, 64] })], cena(a46, e) {
  let { T: t, fx: o, lut: r, b: n, p0: s } = a46, i = "#8fe6ff", c = "#ff7ae0", l = a46.estado("#a45cff", { topo: 8 }), A = Math.random, p = d0(), u = d0(), d = d0(), f = new t.Matrix4();
  l.uTom.value.set("#120b2c"), l.uTinge.value = 1, l.uBanho.value = 0.42, l.uGrao.value = 4, e.porta?.luz(0.08);
  let x = 0, M = new t.BufferGeometry().setAttribute("position", new t.Float32BufferAttribute([-1, -0.3, 0, 0.2, -0.45, 0, 1, 0.7, 0, -1, -0.3, 0, 1, 0.7, 0, -0.1, 0.4, 0], 3)), R = (v, S = 1) => {
    let L = new t.Group();
    for (let T of [1, -1]) for (let [q, D, w] of [[c, 1.6, 0.8], ["#ffffff", 0.9, 1]]) {
      let C = a46.veu(M, q, { op: w, onde: L, ordem: 6 });
      C.position.x = T * 0.105 * v, C.scale.set(T * 0.058 * D * v, 0.045 * D * v, 1);
    }
    return a46.base.add(L), L;
  }, _ = Array.from({ length: 11 }, (v, S) => ({ g: R(0.8 + 0.5 * f0(S)), x: (S % 2 ? 1 : -1) * (0.35 + 1.65 * f0(S + 2)), y: 0.45 + 2.3 * f0(S + 6), z: -8.2 - 2.6 * f0(S + 9), t: 0.35 + 0.13 * S, ate: 2.1 + 0.11 * (S * 7 % 11), f: f0(S + 4) * j0 })), E = R(1.05), g = new t.Group();
  a46.base.add(g), g.position.set(-4.6 * R7(a46), 0, -34);
  let m = [[8.6, "#dcecff", 1, -3, false], [9.4, "#9fd8ff", 0.35, -4, true], [13, "#7fb8ff", 0.13, -4, true]].map(([v, S, L, T, q]) => ({ o: L, m: a46.veu(new t.CircleGeometry(v, 40), S, { soma: q, op: 0, onde: g, ordem: T }) }));
  for (let v = 0; v < 7; v++) {
    let S = f0(v) * j0, L = 6.4 * f0(v + 5), T = a46.veu(new t.CircleGeometry(0.6 + 1.5 * f0(v + 8), 12), "#b4cbe6", { soma: false, op: 0, onde: g, ordem: -2 });
    T.position.set(Math.sin(S) * L, Math.cos(S) * L, 0.1), m.push({ o: 0.8, m: T });
  }
  let b = a46.replica({ u: l, sombra: false }), h = R(3.1);
  return { clima: { ceu: "#2f4576", nevoa: "#28375a", luz: "#c4deff", sol: 0.66, hemi: "#7894c8", claro: 0.84, estrelas: 1 }, quando: [0.1, 1.6], resto: 1, pisa(v, S) {
    S && a46.som("manoplas"), o.triangulo(v.clone().setY(0.04), "#8a3cf0", 0.16, 0.5, 0.5, true), o.poeira(v, 4, 1.6), o.fumaca(v.clone().setY(0.2), d0(0, 1, 0), 2), a46.treme(0.035);
  }, marcos: [[0.3, () => a46.som("nevoa")], [0.9, () => a46.som("rosnado")], [2, () => a46.som("alcateia")], [3.7, () => a46.som("manoplas")], [6.2, () => a46.som("rosnado")], [10.2, () => {
    a46.som("rosnado"), o.racha(s, 1.4, "#a45cff");
  }], [11.15, () => {
    a46.som("terror"), a46.som("subgrave");
  }], [12, () => {
    a46.som("uivo_longo"), a46.treme(0.3), o.uivo(n), n.acender(c, 1.3, true), o.anel(s, i, 0.6, 8, 0.9, { chao: true, fino: true });
  }], [12.4, () => o.uivo(n)], [12.8, () => {
    o.uivo(n), a46.treme(0.12);
  }]], anda({ t: v, dt: S, relogio: L, fim: T }) {
    let q = h0(T, 0, 1), D = (F) => Math.sin(L * 1.7 + F) > 0.96 ? 0.1 : 1;
    for (let F of _) {
      let U = h0(v, F.t, F.t + 0.18) * (1 - h0(v, F.ate, F.ate + 0.16));
      F.g.visible = U > 0.02, F.g.position.set(F.x, F.y + 0.03 * Math.sin(L * 2 + F.f), F.z), F.g.scale.set(1, U * D(F.f), 1);
    }
    a46.osso("Head", p).sub(s);
    let w = h0(v, 0.9, 1.3) * (1 - h0(e.z, -6.6, -5.2));
    E.visible = w > 0.02, E.position.set(p.dot(a46.lado), p.y + 0.12, p.dot(a46.dir) + 0.24), E.scale.set(1, w, 1);
    let C = h0(v, 0.8, 4) * (1 - q);
    g.position.y = ee(8, 31, h0(v, 1, 9));
    for (let { o: F, m: U } of m) U.material.opacity = F * C;
    let z = h0(v, 11, 12);
    l.uSome.value = Math.max(q, 1 - z), b.raiz.visible = z > 0.01, a46.osso("Spine2", u).setY(0), d.copy(s).addScaledVector(a46.dir, -3.5), d.y = ee(-2.6, -0.1, z), b.poe(Xl(u, d, ee(2, 2.75, z), 0, f)), a46.osso("Head", p).applyMatrix4(f).sub(s), h.visible = z > 0.5 && q < 0.5, h.position.set(p.dot(a46.lado), p.y + 0.12, p.dot(a46.dir) + 0.75), h.scale.setScalar(h0(v, 11.5, 11.8));
    let P = h0(v, 11.8, 12.1) * (1 - h0(v, 13.2, 13.5));
    if (h.scale.y *= 1 - 0.75 * P, x -= S, x < 0 && !T) {
      x = 0.07;
      let F = A() - 0.5;
      v > 0.4 && o.nevoa(a46.mundo(F * 3 + Math.sign(F) * 0.8, 0.1 + A() * 0.2, Math.min(-1, e.z - 0.6) - A() * 5), 1, { f: 0.4, r: 0.15, d: 1.4, sobe: 0.3, cor: A() < 0.5 ? "#7d9ac8" : "#8a3cf0" });
    }
  } };
} };
var X1 = (a46, e) => e.y > 0.5 ? "#4a4852" : e.z > 0.45 || e.y > 0.1 ? "#34323b" : "#211f27", ZI = (a46, e) => e.y > 0.5 ? "#d0ad70" : e.z > 0.6 || Math.abs(e.x) > 0.8 ? "#a98650" : "#7c6038", sE = (a46, e, t, o = 10) => new Kt(a46, e, t, o), It0 = () => N0(Y(Fe(0.74, 0.5, 1.9, 0.03), ZI, { em: [0, 0.27, 0] }), Y(Fe(0.86, 0.09, 2.02, 0.02, 2), V1, { em: [0, 0.55, 0] }), Y(Fe(0.84, 0.1, 2, 0.02, 3), Uf, { em: [0, 0.03, 0] }), Y(we([[-0.26, 0.6, -0.8], [0.26, 0.6, -0.8], [-0.28, 0.6, -0.22], [0.28, 0.6, -0.22], [-0.16, 0.98, -0.74], [0.16, 0.98, -0.74], [-0.2, 1.05, -0.36], [0.2, 1.05, -0.36], [0, 1.09, -0.55], [0, 0.8, -0.92]]), X1), Y(we([[-0.18, 0.62, -0.5], [0.18, 0.62, -0.5], [-0.2, 0.6, 0.35], [0.2, 0.6, 0.35], [-0.14, 1, -0.45], [0.14, 1, -0.45], [-0.15, 1.18, 0.26], [0.15, 1.18, 0.26], [0, 1.22, 0.16], [0, 0.88, 0.47]]), X1), Y(we([[-0.15, 1, 0.1], [0.15, 1, 0.1], [-0.14, 0.94, 0.43], [0.14, 0.94, 0.43], [-0.1, 1.52, 0.2], [0.1, 1.52, 0.2], [-0.09, 1.42, 0.42], [0.09, 1.42, 0.42]]), X1), Y(we([[-0.12, 1.42, 0.16], [0.12, 1.42, 0.16], [-0.12, 1.6, 0.18], [0.12, 1.6, 0.18], [-0.1, 1.64, 0.36], [0.1, 1.64, 0.36], [-0.1, 1.42, 0.42], [0.1, 1.42, 0.42], [0, 1.68, 0.26]]), X1), Y(we([[-0.075, 1.43, 0.36], [0.075, 1.43, 0.36], [-0.07, 1.59, 0.38], [0.07, 1.59, 0.38], [-0.038, 1.45, 0.78], [0.038, 1.45, 0.78], [-0.03, 1.52, 0.78], [0.03, 1.52, 0.78]]), X1), [-1, 1].flatMap((e) => [Y(ao([[-0.065, 0], [0.065, 0], [0.05, 0.22], [0, 0.46], [-0.05, 0.22]], 0.07, 0.014), X1, { gira: [-6, e * 14, e * -7], em: [e * 0.085, 1.6, 0.21] }), Y(ao([[-0.036, 0], [0.036, 0], [0.026, 0.18], [0, 0.34], [-0.026, 0.18]], 0.02, 4e-3), V1, { gira: [-6, e * 14, e * -7], em: [e * 0.094, 1.64, 0.252] }), Y(Fe(0.12, 0.13, 0.86, 0.03, 4), X1, { em: [e * 0.13, 0.66, 0.62] }), Y(Fe(0.14, 0.1, 0.2, 0.03, 5), X1, { em: [e * 0.13, 0.645, 1.02] }), Y(Fe(0.126, 0.14, 0.09, 0.01, 6), Hi, { em: [e * 0.13, 0.665, 0.78] }), Y(Fe(0.12, 0.12, 0.52, 0.03, 7), X1, { em: [e * 0.27, 0.65, -0.1] })]), Y(sE(0.165, 0.2, 0.08), Hi, { gira: [16, 0, 0], em: [0, 1.16, 0.27] }), Y(sE(0.15, 0.172, 0.05), O5, { gira: [16, 0, 0], em: [0, 1.225, 0.285] }), Y(sE(0.138, 0.155, 0.03), V1, { gira: [16, 0, 0], em: [0, 1.265, 0.295] }), Y(Fe(0.05, 0.03, 0.03, 8e-3), V1, { em: [0, 1.5, 0.785] }), Y(ot([[0, 0.78, -0.88], [0, 0.72, -1.04], [0, 0.4, -1.09], [0, 0.12, -1.06]], (e) => 0.05 + 0.02 * Math.sin(e * 3), { N: 6, lados: 5 }), X1)), Bt0 = () => N0([-1, 1].map((a46) => Y(new Ma(0.034), "#ffffff", { escala: [0.5, 0.62, 1.25], gira: [-10, a46 * 10, 0], em: [a46 * 0.098, 1.55, 0.36] })), [-0.22, -0.075, 0.075, 0.22].map((a46, e) => Y(Fe(e % 2 ? 0.03 : 0.085, e % 2 ? 0.2 : 0.035, 0.02, 3e-3), "#ffffff", { em: [a46, 0.3, 0.955] })), [-0.22, 0.22].map((a46) => Y(Fe(0.03, 0.12, 0.02, 3e-3), "#ffffff", { em: [a46, 0.24, 0.955] })), [-1, 1].flatMap((a46) => [-0.6, -0.36, -0.12, 0.12, 0.36, 0.6].map((e, t) => Y(Fe(0.02, [0.2, 0.035, 0.13][t % 3], [0.03, 0.13, 0.07][t % 3], 3e-3), "#ffffff", { em: [a46 * 0.375, 0.29, e] })))), JI = { dur: 14.6, anda: [3, 9, 8.4], auge: 11.9, planos: [ye(0, "vulto", { de: [1.2, 0.5, 0.4], ate: [0.6, 0.45, -2.4], olha: [0, 1.6, -8.6], para: [0, 1.8, -6.4], dura: 4.4, f: [40, 37] }), ye(4.4, "pes", { de: [0.92, 0.3, 2.5], ate: [0.72, 0.26, 2.15], dura: 1.7 }), ye(6.2, "grua", { dura: 2.6 }), ye(9.3, "rosto", { dura: 1.7, de: [0.8, -0.24, 1.9] }), ye(11.4, "gigante", { dura: 3.2, de: [1.7, 0.24, 3.4], ate: [0.6, 0.25, 4.2], para: [0, 2.3, -1], f: [56, 62] })], cena(a46, e) {
  let { fx: t, p0: o, b: r } = a46, n = a46.estado(oo, { topo: 3 }), s = a46.estado(oo, { topo: 8 }), i = d0(), c = d0();
  n.uBanho.value = 0.1, s.uBanho.value = 0.12, e.porta?.luz(0.3);
  let l = [];
  for (let q = 0; q < 4; q++) for (let D of [1, -1]) l.push({ s: D, x: D * 2.12, z: -5.3 + q * 1.95, g: -D * 0.5, foi: false });
  let A = a46.malha(It0(), { n: l.length, u: n, larg: 0.013 }), p = a46.veus(Bt0(), "#7dfff0", l.length, { op: 1, soma: false, ordem: 2 }), u = 7.6, d = we([0, u].flatMap((q) => {
    let D = q ? 0.33 : 0.5;
    return [[-D, q, -D], [D, q, -D], [D, q, D], [-D, q, D]];
  })), f = N0(Y(Fe(1.5, 0.4, 1.5, 0.06), ZI, { em: [0, 0.2, 0] }), Y(Fe(1.24, 0.22, 1.24, 0.04, 2), Uf, { em: [0, 0.5, 0] }), Y(d, X1, { em: [0, 0.6, 0] }), Y(we([[-0.35, 0, -0.35], [0.35, 0, -0.35], [0.35, 0, 0.35], [-0.35, 0, 0.35], [0, 0.8, 0]]), Hi, { em: [0, u + 0.6, 0], aceso: 0.25 }), Y(Fe(0.78, 0.09, 0.78, 0.02, 3), V1, { em: [0, u + 0.6, 0] })), x = [1, -1].map((q) => ({ s: q, x: q * 3.5, z: -4.4 })), M = a46.malha(f, { n: 2, u: s, larg: 0.026 }), R = 15, _ = a46.veus(N0(Y(Fe(1, 1, 0.3, 0.04), "#ffffff")), "#35ead9", R * 2, { op: 1, soma: false, ordem: 2 }), E = 230, g = a46.veus(new Us(0.034), "#e8c47c", E, { op: 1, soma: false, ordem: 3 }), m = a46.veus(new _o(0.62, 0.014), "#ffe2a6", E, { op: 0.34, ordem: 3 }), b = Array.from({ length: E }, (q, D) => ({ x: f0(D) * 13, z: -8.4 + f0(D + 5) * 11, y: 0.05 + 3.6 * f0(D + 9) ** 1.7, v: 5.5 + 4 * f0(D + 13), q: 0 })), h = 0, v = 0, S = 0, L = 0;
  return { clima: { ceu: "#2b2f52", nevoa: "#4a3c3a", luz: "#cfd6f2", sol: 0.62, hemi: "#7f7f9e", claro: 0.86 }, quando: [0.1, 1.2], resto: 0.9, pisa(q, D) {
    L++, a46.som(D ? "pedra" : "areia"), a46.treme(0.06), t.graos(i.copy(q).setY(0.08), 9, { f: 2, cima: 0.9, t: 0.045, d: 0.7 }), t.poDeAreia(i, d0(0, 0.2, 0), 2, { f: 0.9, r: 0.13 }), L % 2 && (r.osso("LeftHand", c).setY(0), t.anel(c, oo, 0.1, 0.95, 0.4, { chao: true, fino: true }));
  }, marcos: [[0.4, () => a46.som("nevoa")], [1.7, () => {
    a46.som("nevoa"), a46.som("areia");
  }], [2.3, () => a46.som("terremoto")], [5.4, () => a46.som("nevoa")], [8.1, () => {
    a46.som("terremoto"), a46.treme(0.14);
    for (let q of x) {
      let D = a46.mundo(q.x, 0, q.z);
      t.ondaDeAreia(D, 1.7, 0.7);
    }
  }], [9.3, () => {
    a46.som("nevoa"), t.remoinhoDeAreia(() => o, { n: 5, raio: 4.6, alto: 3.4, dur: 3.2, gira: 2.6, abre: 0.3, op: 0.6 });
  }], [11.9, () => a46.som("carga")], [12.78, () => {
    v = 1, a46.som("peso"), a46.som("gongo"), a46.som("subgrave"), a46.treme(0.24), r.carga = 1;
    let q = a46.mundo(0.34, 0, 0.12);
    t.anel(q, oo, 0.4, 7.5, 0.8, { chao: true }), t.anel(q, "#f4d58a", 0.3, 5, 0.6, { chao: true, lados: 8 }), t.seloNoChao(o, 3.1, 1.6, { abre: 0.16, gira: 0.35 }), t.ondaDeAreia(o, 2.7, 0.9), t.racha(q, 1.5, oo), t.clarao(q.clone().setY(0.2), oo, 1.3);
  }], [13.5, () => a46.som("coro")]], anda({ t: q, dt: D, relogio: w, fim: C }) {
    let z = Ge(C), P = 1 - z;
    n.uSome.value = s.uSome.value = z, S = Math.max(0, S - D), l.forEach((I, B) => {
      let V = Ue(h0(q, 1.8 + B * 0.13, 2.9 + B * 0.13), 0.4), G = ee(-2.2, 0, V);
      D && V > 0.02 && V < 0.95 && Math.random() < 0.6 && t.graos(a46.mundo(I.x + (Math.random() - 0.5) * 0.9, 0.06, I.z + (Math.random() - 0.5) * 1.6, i), 2, { f: 1.5, cima: 1.4, d: 0.6 }), !I.foi && q > 3 && e.z > I.z - 0.7 && (I.foi = true, I.t = q, I.s > 0 && a46.som("brasido"), t.clarao(a46.mundo(I.x * 0.86, 1.5, I.z + 0.3, i), oo, 0.55));
      let H = I.foi ? q - I.t : -1, N = H < 0 ? 0 : (H < 0.07 ? 1 : H < 0.14 ? 0.3 : 1) * P;
      me(A, B, [I.x, G, I.z], [0, I.g, 0], 1), me(p, B, [I.x, G, I.z], [0, I.g, 0], N > 0.2 ? 1 + 6e-3 * N : 0);
    }), x.forEach((I, B) => {
      let V = h0(q, 8, 9.6), G = ee(-9.4, 0, V);
      me(M, B, [I.x, G, I.z], [0, -I.s * 0.2, 0], 1), D && V > 0.02 && V < 0.97 && t.graos(a46.mundo(I.x + (Math.random() - 0.5) * 1.5, 0.1, I.z + (Math.random() - 0.5) * 1.5, i), 3, { f: 2.2, cima: 1.6, d: 0.7, t: 0.07 });
      for (let H = 0; H < R; H++) {
        let N = (H + 0.5) / R, k = q > 9.8 + N * 1.7 || v && q > 12.78, K = -I.s * 0.2, W = ee(0.5, 0.33, N) + 0.012, $ = f0(H * 3 + 1), X = $ < 0.33 ? 0.34 : $ < 0.66 ? 0.1 : 0.22, J = $ < 0.33 ? 0.07 : $ < 0.66 ? 0.26 : 0.16, n0 = (f0(H + 40) - 0.5) * 0.16;
        me(_, B * R + H, [I.x + Math.sin(K) * W + Math.cos(K) * n0, G + 0.75 + N * (u - 0.3), I.z + Math.cos(K) * W - Math.sin(K) * n0], [0, K, 0], k && P > 0.4 ? [X, J, 0.05] : 0);
      }
    }), h += ((v ? 0 : 1) - h) * Math.min(1, D * (v ? 14 : 2));
    let F = v ? q - 12.78 : 0, U = 0.75 + 0.35 * Math.sin(w * 0.9);
    b.forEach((I, B) => {
      I.x = (I.x + D * I.v * U * h) % 13;
      let V = 6.5 - I.x, G = Math.max(0.03, I.y + 0.12 * Math.sin(w * 3 + B) * h - 4.6 * Math.max(0, F - 0.1) ** 2 * 1.4);
      me(g, B, [V, G, I.z], [w * 5 * h + B, B, 0], P * h0(q, 0.2, 1) * (0.7 + 0.9 * f0(B + 3))), me(m, B, [V + 0.3, G, I.z], [0, 0, 0], h * P * h0(q, 0.2, 1) * (0.6 + 0.8 * f0(B + 21)));
    }), m.material.opacity = 0.34 * h, D && v && F < 1.6 && Math.random() < D * 60 && t.graos(a46.mundo((Math.random() - 0.5) * 7, 3.6, (Math.random() - 0.5) * 6 - 1, i), 3, { f: 0.4, g: 9, cima: 0, d: 0.9, t: 0.05, cores: Yl });
  } };
} };
var eB = { dur: 14.6, anda: [2.8, 9, 8.4], auge: 11.7, planos: [ye(0, "portao", { ate: [1.9, 0.5, 0.6], para: [0, 2.2, -7], dura: 2.8 }), ye(2.8, "vulto", { dura: 1.9 }), ye(4.6, "pes", { dura: 1.6 }), ye(6.2, "frente", { dura: 2.6 }), ye(8.4, "flanco", { dura: 2.3, olha: [0, 1.6, 0.7] }), ye(10.8, "gigante")], cena(a46, e) {
  let { fx: t, lut: o, b: r, p0: n } = a46, s = a46.lume, i = [s, "#d9ecff"], c = a46.estado(s, { topo: 10 }), l = a46.estado(s, { topo: 4 }), A = Math.random;
  c.uGrao.value = 10, l.uBanho.value = 0.5;
  let p = 0, u = 0, d = 0, f = N0(Y(ht(1, 3, [1.3, 0.62, 1], 26), (h, v) => v.y > 0.35 ? "#5d667c" : v.y > -0.3 ? "#454d66" : "#39405a")), x = 66, M = a46.malha(f, { n: x, u: c, larg: 0.035, sombra: false }), R = Array.from({ length: x }, (h, v) => {
    let S = Math.sqrt((v + 0.5) / x);
    return { a: v * 2.39996, r: 1.6 + 7.6 * S, y: 8.6 + 1.4 * f0(v) - 0.6 * S, s: 0.8 + 0.8 * f0(v + 9) + 0.5 * S, w: 0.8 - 0.5 * S };
  }), _ = a46.malha(N0(Y(ht(0.3, 6, [1, 0.8, 0.9], 14), (h, v) => v.y > 0.4 ? "#8f8e98" : v.y > -0.3 ? "#66656f" : "#4b4a55")), { n: 24, u: l, larg: 0.016 }), E = Array.from({ length: 24 }, (h, v) => ({ a: Math.PI + (v / 23 - 0.5) * 4.3 * (v % 2 ? 1 : -1), r: 1.5 + 2.3 * f0(v), y: 0.4 + 3 * f0(v + 3), s: 0.3 + 0.75 * f0(v + 6), t: 11.75 + 0.5 * f0(v + 8), w: 0.4 + f0(v + 2) })), g = (h, v, S = {}) => t.raio(h, v, { cores: i, larg: 0.12, dur: 0.24, torto: 0.22, ramos: 2, ...S }), m = (h, v) => a46.mundo(h, 7.6, v), b = (h, v, S = 0.6, L) => {
    p = Math.max(p, S);
    let T = a46.mundo(h, 0.05, v);
    g(m(h * 0.6 + (A() - 0.5) * 2, v - 1), T, L), t.clarao(T.clone().setY(0.3), s, 1 + S), t.anel(T, s, 0.2, 1.3, 0.35, { chao: true }), t.racha(T, 0.9, s), t.pedras(T, 5, ["#7d7c84", "#5d5c66"], { f: 3.6, cima: 2.2, t: 0.11, d: 0.7, g: 12, raio: 0.3 });
  };
  return { clima: { ceu: "#5e6994", nevoa: "#434d6a", luz: "#c0d8ff", sol: 0.58, hemi: "#8694c8", claro: 0.82 }, quando: [0.1, 1.8], resto: 0.9, pisa(h, v, S) {
    b((v ? -1 : 1) * (1.7 + 0.5 * f0(S)), e.z + 0.5, 0.7), a46.som(S % 2 ? "trovoa" : "estala"), a46.treme(0.12), t.anel(h, "#d9ecff", 0.1, 0.8, 0.3, { chao: true, fino: true });
  }, marcos: [[0.35, () => a46.som("trovoa")], [0.9, () => {
    b(2.5, -6.2, 0.9, { larg: 0.16, ramos: 3 }), a46.som("trovao"), a46.treme(0.12), Pr(a46, 5);
  }], [1.75, () => {
    b(-2.5, -6.2, 0.9, { larg: 0.16, ramos: 3 }), a46.som("trovao"), a46.treme(0.12), Pr(a46, 5);
  }], [9.4, () => a46.som("zumbe")], [10.3, () => a46.som("carga")], [11.65, () => {
    p = 2;
    let h = i, v = a46.osso("Spine2");
    t.raioDoCeu(v, h), g(m(0, 0), a46.mundo(0, 0.05, 0), { larg: 0.5, dur: 0.6, ramos: 5 }), g(m(0.4, -0.3), a46.mundo(0, 0.05, 0), { larg: 0.3, dur: 0.75, ramos: 4 }), t.facho?.(n, h, 1.5, 0.9), t.cratera(n, 2.2), t.racha(n, 3, s), t.anel(n, s, 0.6, 8, 0.8, { chao: true }), t.anel(n, "#ffffff", 0.4, 5, 0.5, { chao: true, fino: true }), t.eletriza(r, 3, h), r.acender(s, 1.4, true), a46.som("trovao"), a46.som("estouro"), a46.som("subgrave"), a46.treme(0.3);
  }], ...[12.2, 12.7, 13.2].map((h, v) => [h, () => {
    t.eletriza(r, 2, i), b((v % 2 ? 1 : -1) * 3.2, -2.4 + v, 0.6), a46.som("estala");
  }])], anda({ t: h, dt: v, relogio: S, fim: L }) {
    let T = h0(L, 0, 1), q = h0(h, 0.1, 2.4), D = h0(h, 11.2, 11.7);
    if (p = Math.max(0, p - v * 3.4), c.uSome.value = l.uSome.value = T, c.uBanho.value = 0.05 + 0.6 * p, R.forEach((w, C) => {
      let z = w.a + S * w.w * 0.5;
      me(M, C, [Math.sin(z) * (w.r + D * 1.4), w.y + 0.12 * Math.sin(S * 1.3 + C) + (1 - q) * 2, Math.cos(z) * (w.r + D * 1.4) - 2.6], [0, z, 0], w.s * Ue(Ie(q * 1.7 - C / x * 0.7), 0.8));
    }), E.forEach((w, C) => {
      let z = h0(h, w.t, w.t + 1), P = w.a + 0.12 * Math.sin(S * 0.5 * w.w + C);
      me(_, C, [Math.sin(P) * w.r, ee(-0.3, w.y + 0.1 * Math.sin(S * 1.6 + C), z) - 2 * T, Math.cos(P) * w.r - 0.7], [S * w.w * 0.5, P, C], z > 0 ? w.s : 0);
    }), !L) {
      if (u -= v, d -= v, h > 0.6 && u < 0) {
        u = 0.25 + A() * 0.4, p = Math.max(p, 0.35);
        let w = A() * j0, C = 2.5 + A() * 4;
        g(m(Math.sin(w) * 1.5, -2.6 + Math.cos(w) * 1.5), a46.mundo(Math.sin(w) * C, 7, Math.cos(w) * C - 2.6), { larg: 0.09, dur: 0.16 });
      }
      if (d < 0 && h > 1) if (d = h > 11.7 ? 0.09 : 0.2, h > 11.9) {
        let w = Math.floor(A() * 24), C = E[w], z = C.a + 0.12 * Math.sin(S * 0.5 * C.w + w);
        g(a46.osso(A() < 0.5 ? "LeftHand" : "RightHand"), a46.mundo(Math.sin(z) * C.r, C.y, Math.cos(z) * C.r - 0.7), { larg: 0.05, dur: 0.12, ramos: 1, torto: 0.3 });
      } else t.faisca(r, i, 1);
    }
  } };
} };
var tB = { dur: 14.62, anda: [3, 9, 8.4], auge: 11.9, planos: [ye(0, "vulto", { de: [1.4, 0.5, 0.1], ate: [0.65, 0.4, -2.7], olha: [0, 1.45, -8.6], para: [0, 1.55, -6.4], dura: 4.2, f: [38, 36] }), ye(4.2, "pes", { de: [1.35, 0.32, 2], ate: [1.25, 0.28, 1.6], olha: [0.1, 0.42, -0.1], dura: 1.7 }), ye(6.1, "grua", { dura: 2.6 }), ye(9.2, "gigante", { dura: 1.9, para: [0, 2.1, -1], f: [54, 58] }), ye(12.4, "heroi", { de: [1.5, 0.5, 3.3], ate: [1.15, 0.42, 2.75], olha: [0.1, 0.9, 0], para: [0.12, 0.82, 0.1], dura: 2, f: 42 })], cena(a46, e) {
  let { T: t, fx: o, p0: r, b: n } = a46, s = a46.lume, i = a46.estado(s, { topo: 4 }), c = a46.estado(s, { topo: 7 }), l = d0(), A = d0();
  s_(t), i.uBanho.value = 0.06, c.uBanho.value = 0.12, e.porta?.luz(0.08);
  let p = [];
  for (let b of [1, -1]) for (let h = 0; h < 3; h++) for (let v = 0; v < 9; v++) p.push({ s: b, x: b * (2 + h * 0.78 + 0.3 * (f0(v * 7 + h + b) - 0.5)), z: -5.9 + v * 0.7 + 0.35 * (f0(v + h * 9 + b * 3) - 0.5) });
  let u = n_(a46, p, i);
  for (let b of p) b.foi = 0;
  let d = 6.3, f = 4.05, x = a46.malha(h7(d, 5.4, f, 0.16), { u: c, larg: 0.024 });
  x.visible = false;
  let M = 11, R = o.bandoDeCorvos(M);
  a46.raiz.add(R.g), R.u.uBanho.value = 0.07;
  let _ = Array.from({ length: M }, (b, h) => d0((h < 6 ? -1 : 1) * (0.5 + h % 6 * 0.4), f + 0.22, -2.45)), E = 0, g = 0, m = 0;
  return { clima: { ceu: "#3d2c30", nevoa: "#382823", luz: "#ffb680", sol: 0.66, hemi: "#957b7d", claro: 0.86 }, quando: [0.1, 1.2], resto: 0.9, pisa(b, h) {
    a46.som("passo"), a46.som(h ? "palha" : "range"), a46.treme(0.05), o.poeira(b, 3, 1.4), o.palhinha(l.copy(b).setY(0.12), 5, { f: 1.6, cima: 1.2, t: 0.075, d: 0.8 }), o.estilhaca(l, 3, ["#ffb14a", s], { f: 1.1, g: -0.8, t: 0.055, d: 0.8, raio: 0.12 });
  }, marcos: [[0.5, () => a46.som("lareira")], [1.1, () => a46.som("gatoSino")], [1.5, () => {
    a46.som("nevoa"), a46.som("corvos");
  }], [2.5, () => a46.som("gatoMia")], [9.2, () => {
    x.visible = true, a46.som("terremoto"), a46.som("madeira"), a46.treme(0.2), o.poeira(a46.mundo(0, 0, -2.4, l), 20, 4.5), o.palhinha(l.setY(0.2), 34, { f: 4.5, cima: 2.4, raio: 0.6, d: 1.3, t: 0.11 });
  }], [10.2, () => {
    a46.som("corda"), a46.som("range");
  }], [10.75, () => a46.som("range")], [11.62, () => {
    g = 1e-3, a46.som("estouro"), a46.som("terror"), a46.som("corvos"), a46.treme(0.24), o.anel(r, s, 0.5, 6.5, 0.7, { chao: true }), o.penas(a46.mundo(0, f, -2.2, l), 34, { f: 6, raio: 1.6, d: 1.8, t: 0.12 }), o.palhinha(a46.mundo(0, 1.4, 0, l), 16, { f: 4, d: 1.1 });
  }], [12.9, () => a46.som("gatoMia")], [13.5, () => a46.som("gatoRonrona")]], anda({ t: b, dt: h, relogio: v, fim: S }) {
    let L = Ge(S);
    E += h, m -= h, b > 3.1 && b < 9 && m < 0 && (m = 1.15, a46.som("gatoSino"));
    for (let T of p) !T.foi && b > 3 && e.z > T.z - 0.5 && (T.foi = b, T.i % 5 === 0 && a46.som("fagulha"), o.estilhaca(a46.mundo(T.x, 1.2, T.z, l), 2, ["#ffd36a", s], { f: 1.2, g: -1, t: 0.07, d: 0.9 }));
    u.anda(v, (T, q) => Ue(h0(b, 1.4 + 0.12 * q / p.length * 9, 2.3 + 0.12 * q / p.length * 9), 0.6), (T) => T.foi ? b - T.foi < 0.3 && Math.sin(b * 60) < 0 ? 0 : 1 : 0, (T) => {
      let q = e.z - T.z;
      return 0.1 + 0.65 * h0(q, -1.8, 0) * (1 - 0.55 * h0(q, 0.8, 3.4)) * h0(b, 3, 4);
    }, L), i.uBanho.value = 0.06 + 0.35 * (g ? Math.max(0, 1 - g / 1.6) : 0), x.position.set(0, ee(-d - 1.2, 0, Ue(h0(b, 9.2, 10.15), 0.8)), -2.5), x.rotation.z = 0.02 * (1 - h0(b, 10.1, 10.6)) * Math.sin(b * 36), c.uSome.value = L, c.uBanho.value = 0.12 + 0.45 * (g ? Math.max(0, 1 - g / 1.4) : 0), g && (g += h);
    for (let T = 0; T < M; T++) {
      let q = h0(b, 1.5 + T * 0.1, 3.6 + T * 0.1), D = h0(b, 9.9 + T * 0.05, 10.8 + T * 0.05), w = T / M * j0 + E * (0.6 + 0.12 * (T % 3)), C = 2 + 1.3 * f0(T), z = _[T], P = Ge(g / 0.7), F = Math.min(-1.2, e.z + 0.6);
      A.set(ee(1.6 * (f0(T + 2) - 0.5), Math.sin(w) * C, q), ee(2.2 + f0(T), 4 + 0.9 * f0(T + 5), q), ee(-10.5, F + Math.cos(w) * C, q)), D && A.lerp(z, D), g && A.set(ee(z.x, z.x * 2.2 + Math.sin(w) * 2, P), ee(z.y, 4.6 + 1.4 * f0(T + 8), P), ee(z.z, 0.6 + Math.cos(w) * 3, P)), a46.mundo(A.x, A.y, A.z, l);
      let U = D > 0.98 && !g;
      R.poe(T, l, a46.lut.dir + (U ? 0.4 * (f0(T) - 0.5) : q < 0.9 ? 0 : g && P < 0.6 ? Math.atan2(z.x, 1.4) : w + Math.PI / 2), b > 1.4 ? (1 - L) * (0.95 + 0.35 * f0(T)) : 0, U ? 0.62 : E * (2.3 + 0.8 * f0(T)) + T * 0.4, U ? 0 : -0.25, U ? 0.1 : -0.1);
    }
    R.pronto(), R.u.uSome.value = L, h && Math.random() < h * 16 && o.estilhaca(a46.mundo((Math.random() - 0.5) * 7, 0.2 + Math.random() * 1.6, -6 + Math.random() * 6, l), 1, ["#ffb14a", s], { f: 0.4, g: -1.3, t: 0.06, d: 1.6 });
  } };
} };
var iE = (a46, e) => e.y > 0.3 || e.x > 0.6 ? "#5a4a86" : e.y > -0.4 ? "#372c5a" : "#221a3c", cE = "#b58cff", aB = { dur: 14.6, anda: [3.1, 9, 8.4], auge: 11.4, flutua: true, planos: [ye(0, "vulto", { de: [1.6, 0.7, 0.4], ate: [0.7, 0.5, -2.4], olha: [0, 1.7, -8.6], para: [0, 1.8, -6.2], dura: 4.5, f: [42, 38] }), ye(4.6, "pes", { dura: 1.5, olha: [0, 0.55, 0.1] }), ye(6.3, "lado", { de: [4.5, 0.5, 1], ate: [4, 0.45, 1.5], dura: 1.8 }), ye(8.7, "heroi", { dura: 1.5, de: [2.2, 0.35, 4.4], ate: [1.9, 0.3, 4] }), ye(10.9, "gigante")], cena(a46, e) {
  let { T: t, fx: o, lut: r, b: n, p0: s } = a46, i = "#a56bff", c = a46.estado(i, { topo: 6 }), l = Math.random, A = d0(), p = new t.Vector3(0, 1, 0), u = new t.Quaternion(), d = new t.Quaternion(), f = d0();
  c.uBanho.value = 0.75, e.porta?.luz(0.12);
  let x = 0;
  n.guardaArmas?.();
  let M = N0(...Array.from({ length: 13 }, (D, w) => Y(Fo(0.95 + 0.6 * f0(w), 9, w + 2), "#0c0816", { em: [(f0(w + 4) - 0.5) * 1.8, 0.012 + w * 12e-4, -8 + w * 0.72], aceso: 1, tom: 0 }))), R = a46.malha(M, { u: c, larg: 0, dupla: true, sombra: false });
  R.material.dispose(), R.material = new t.MeshBasicMaterial({ color: "#0b0716", side: t.DoubleSide, transparent: true, opacity: 0.86, depthWrite: false, fog: false }), R.renderOrder = 1;
  let _ = new t.BufferGeometry().setAttribute("position", new t.Float32BufferAttribute([-1, -0.3, 0, 0.2, -0.45, 0, 1, 0.7, 0, -1, -0.3, 0, 1, 0.7, 0, -0.1, 0.4, 0], 3)), E = (D) => {
    let w = new t.Group();
    for (let C of [1, -1]) for (let [z, P, F] of [[i, 1.7, 0.85], ["#ffffff", 0.85, 1]]) {
      let U = a46.veu(_, z, { op: F, onde: w, ordem: 6 });
      U.position.x = C * 0.1 * D, U.scale.set(C * 0.06 * P * D, 0.045 * P * D, 1);
    }
    return a46.base.add(w), w;
  }, g = E(1), m = E(6.4), b = N0(Y(we([[0, -1.25, 0], [0.12, -0.9, 0], [-0.12, -0.9, 0], [0.1, 0.35, 0], [-0.1, 0.35, 0], [0, -0.3, 0.04], [0, -0.3, -0.04]]), (D, w) => w.z > 0 ? "#c9b0ff" : "#7c5bc4", { aceso: 0.35 }), Y(Fe(0.52, 0.09, 0.12, 0.02, 3), iE, { em: [0, 0.4, 0] }), Y(new t.CylinderGeometry(0.035, 0.035, 0.36, 6), "#2a2146", { em: [0, 0.62, 0] }), Y(ht(0.07, 4), cE, { em: [0, 0.84, 0], aceso: 0.8 })), h = N0(Y(new t.CylinderGeometry(0.04, 0.045, 1.9, 6), "#2a2146", { em: [0, -0.1, 0] }), ...[1, -1].map((D) => Y(ao([[D * 0.05, -0.5], [D * 0.34, -0.36], [D * 0.62, -0.42], [D * 0.7, -0.72], [D * 0.58, -1.02], [D * 0.3, -0.96], [D * 0.05, -0.82]], 0.08, 0.02), (w, C) => Math.abs(w.x) > 0.5 ? "#c9b0ff" : iE(w, C), { aceso: 0.2 })), Y(we([[0, -1.25, 0], [0.06, -0.95, 0], [-0.06, -0.95, 0], [0, -0.95, 0.05], [0, -0.95, -0.05]]), "#c9b0ff", { aceso: 0.35 })), v = N0(Y(new t.CylinderGeometry(0.03, 0.035, 2.2, 6), "#2a2146", { em: [0, 0.2, 0] }), Y(we([[0, -1.5, 0], [0.11, -1.08, 0], [-0.11, -1.08, 0], [0, -1.05, 0.04], [0, -1.05, -0.04], [0, -0.82, 0]]), (D, w) => w.z > 0 ? "#c9b0ff" : "#7c5bc4", { aceso: 0.35 }), Y(new t.TorusGeometry(0.09, 0.025, 4, 7).rotateX(Math.PI / 2), cE, { em: [0, -0.8, 0], aceso: 0.7 })), S = [[b, 0, 1.6, -0.35], [h, 1, -1.65, -0.6], [v, 2, 0.75, -1.9]].map(([D, w, C, z]) => ({ m: a46.malha(D, { u: c, larg: 0.014 }), i: w, x: C, z, t: 10.35 + w * 0.16, foi: false })), L = N0(Y(we([[0, 1, 0], [0.13, 0.32, 0.03], [-0.13, 0.32, 0.03], [0, 0.3, 0.13], [0, 0.3, -0.1], [0.1, -0.1, 0], [-0.1, -0.1, 0], [0, -0.1, 0.1]]), iE), Y(we([[0, 0.94, 0.02], [0.03, 0.3, 0.13], [-0.03, 0.3, 0.13], [0, 0.02, 0.1]]), cE, { aceso: 0.9 })), T = [];
  for (let D = 0; D < 3; D++) {
    let w = 9 + D * 4;
    for (let C = 0; C < w; C++) {
      let z = C / (w - 1) - 0.5;
      T.push({ e: z, x: z * (3.4 + D * 2), z: -2.6 - D * 0.75, h: (2.3 + D * 1.75) * (1 - 1.5 * z * z) + 0.7 * f0(C + D * 11), t: 11 + D * 0.12 + Math.abs(z) * 0.4, w: 1.5 + D * 0.7 });
    }
  }
  let q = a46.malha(L, { n: T.length, u: c, larg: 0.03 });
  return { clima: { ceu: "#3a2f58", nevoa: "#2f2646", luz: "#cdb8ff", sol: 0.4, hemi: "#6a5a96", claro: 0.64 }, quando: [0.1, 1.8], resto: 0.9, move(D, w) {
    D.alto = 0.42 * h0(w, 0.2, 2.4) * (1 - h0(w, 9.3, 10.3)) + (w < 10.3 ? 0.05 * Math.sin(w * 2.1) * h0(w, 1, 2) * (1 - h0(w, 8.8, 9.6)) : 0);
  }, marcos: [[0.2, () => {
    a46.som("trevas"), a46.som("subgrave");
  }], [1.3, () => a46.som("nevoa")], [3, () => {
    a46.som("espada"), a46.som("veu");
  }], [6, () => a46.som("nevoa")], [10.3, () => {
    a46.som("nevoa"), o.poeira(s, 10, 3), o.anel(s, i, 0.3, 2.6, 0.5, { chao: true });
  }], [11, () => {
    a46.som("subgrave"), a46.som("terremoto"), a46.treme(0.14);
  }], [11.4, () => {
    a46.som("terror"), a46.som("def_veu"), a46.treme(0.3), n.acender(i, 1.3, true), o.anel(s, i, 0.6, 8, 0.8, { chao: true }), o.clarao(a46.osso("Spine2"), i, 0.9);
  }]], anda({ t: D, dt: w, relogio: C, fim: z }) {
    let P = h0(z, 0, 1);
    c.uSome.value = P;
    let F = h0(D, 0.2, 3.6);
    R.scale.set(ee(0.5, 1, F), 1, Math.max(0.01, F)), R.position.z = -8.6 * (1 - F), R.material.opacity = 0.86 * (1 - P), a46.osso("Head", A).sub(s);
    let U = h0(D, 1.4, 1.8) * (1 - h0(e.z, -6.4, -5));
    g.visible = U > 0.02, g.position.set(A.dot(a46.lado), A.y + 0.08, A.dot(a46.dir) + 0.22), g.scale.set(1, U * (Math.sin(C * 1.3) > 0.97 ? 0.1 : 1), 1);
    for (let B of S) {
      let V = Ue((D - 2.6 - B.i * 0.18) / 0.5, 1), G = B.i / 3 * j0 + C * 0.85, H = h0(D, 9.6, 10.25), N = ee(Math.sin(G) * 1.32, B.x, H), k = ee(e.z + Math.cos(G) * 1.32, B.z, H), K = Ie((D - B.t) / 0.13), W = ee(1.35 + 0.14 * Math.sin(C * 1.9 + B.i * 2) + e.alto, 2.9, H) - 1.95 * K * K;
      if (B.m.visible = V > 0.02, B.m.scale.setScalar(V), B.m.position.set(N, W, k), u.setFromAxisAngle(p, G), d.setFromAxisAngle(f.set(0, 0, 1), 0.22 * (1 - H)), B.m.quaternion.copy(u).multiply(d), K >= 1 && !B.foi) {
        B.foi = true, a46.som("empala"), a46.som("aco"), a46.treme(0.12);
        let $ = a46.mundo(B.x, 0.05, B.z);
        o.racha($, 1, i), o.anel($, i, 0.2, 1.4, 0.4, { chao: true }), o.octas($, 10, ["#3a2f58", i], { f: 3, g: -1, t: 0.12, d: 0.7, cima: 1.4 });
      }
    }
    T.forEach((B, V) => {
      let G = Ue((D - B.t) / 0.4, 1);
      me(q, V, [B.x, 0, B.z], [-0.06, 0, -B.e * 1.15], G > 0.01 ? [B.w, B.h * G, B.w] : 0);
    });
    let I = h0(D, 11.5, 12);
    m.visible = I > 0.01 && P < 0.6, m.position.set(0, 4.95 + 0.06 * Math.sin(C), -3.4), m.scale.set(1, I * (1 - P), 1), x -= w, x < 0 && !z && (x = 0.05, o.octas(a46.mundo((l() - 0.5) * 2.6, 0.08, e.z + (l() - 0.5) * 1.8), 1, ["#221a3c", i], { f: 0.9, g: -2, t: 0.12, d: 0.9, cima: 1 }), l() < 0.4 && o.nevoa(a46.mundo((l() - 0.5) * 4, 0.15, Math.min(-1, e.z - 0.6) - l() * 5), 1, { f: 0.4, r: 0.16, d: 1.3, sobe: 0.4, cor: "#4a3480" }));
  } };
} };
var oB = ["#4a4446", "#39343a", "#5a5254", "#2e2a30"], rB = { dur: 14.6, anda: [2.8, 9, 8.6], auge: 11.8, planos: [ye(0, "portao", { ate: [1.7, 0.55, 0.2], para: [0, 2.1, -7], dura: 3 }), ye(3, "vulto", { dura: 2.4, de: [0.5, 0.5, -0.6], ate: [0.3, 0.42, -2.2], olha: [0, 1.7, -8], para: [0, 1.65, -6.2] }), ye(5.3, "pes", { dura: 1.5 }), ye(6.8, "frente", { dura: 2.4 }), ye(9.2, "lado", { dura: 1.4, de: [3.8, 0.6, 1.4], ate: [3.4, 0.5, 1.9], olha: [0, 1.2, 0] }), ye(11.4, "gigante", { de: [1.7, 0.26, 3.2], ate: [0.6, 0.26, 4.5], para: [0, 1.95, -0.8] })], cena(a46, e) {
  let { T: t, fx: o, b: r, p0: n, fogo: s } = a46, i = s("#ff7a1e"), c = Math.random, l = a46.estado(i, { topo: 5 }), A = a46.estado(i, { topo: 5 }), p = a46.estado(i, { topo: 6 });
  l.uGrao.value = 6, p.uBanho.value = 0.1;
  let u = 0, d = 0, f = 0, x = 13, M = a46.malha(N0(Y(ot([[0, 0, 0], [0.05, -0.33, 0.05], [-0.04, -0.66, -0.03], [0, -1, 0.02]], (z) => 0.21 + 0.05 * Math.sin(z * 9), { N: 9, lados: 6, gomo: 0.12, achata: 0.62 }), (z) => s(z.y > -0.2 ? "#ffc53a" : f0(z.x * 7 + z.y * 11) > 0.45 ? "#ff8a1f" : "#f2560f"), { aceso: 1 })), { n: x, u: A, larg: 0.03, sombra: false }), R = Array.from({ length: x }, (z, P) => ({ x: (P / (x - 1) - 0.5) * 4.7, z: -6.35 + 0.16 * (f0(P + 3) - 0.5), t: 0.35 + 0.9 * f0(P * 3 + 1), l: 0.85 + 0.4 * f0(P + 6), x1: 0 })), _ = 44, E = a46.malha(N0(Y(ht(0.15, 5, [0.8, 1.7, 0.7], 12), (z, P) => s(P.y > 0.1 ? "#fff0a8" : "#ffc53a"), { aceso: 1 })), { n: _, u: A, larg: 0, sombra: false }), g = a46.malha(N0(Y(Fo(1, 11, 2), (z) => s(f0(z.x * 5 + z.z * 3) > 0.5 ? "#ff9a26" : "#ffc53a"), { aceso: 1 })), { u: A, larg: 0, dupla: true, sombra: false }), m = a46.malha(N0(Y(Fo(1.12, 11, 2), "#2a1a16")), { u: A, larg: 0, dupla: true, sombra: false });
  g.position.set(0, 0.04, -6.2), m.position.set(0, 0.025, -6.2);
  let b = 14, h = a46.malha(N0(Y(Fo(0.2, 7, 4), s("#ffb52e"), { aceso: 1 })), { n: b, u: l, larg: 0, dupla: true, sombra: false }), v = a46.malha(N0(Y(Fo(0.31, 7, 4), "#241815")), { n: b, u: l, larg: 0, dupla: true, sombra: false }), S = [];
  for (let z = 0; z < b; z++) for (let P of [h, v]) me(P, z, [0, -9, 0], null, 0);
  let L = 2.35, T = [Y(new t.IcosahedronGeometry(L, 2), (z) => {
    let P = f0(z.x * 3 + z.y * 5 + z.z * 7);
    return s(P > 0.72 ? "#ffc53a" : P > 0.34 ? "#ff8a1f" : "#ee5510");
  }, { aceso: 1, tom: 0.05 })];
  for (let z = 0; z < 26; z++) {
    let P = 1 - (z + 0.5) / 26 * 2, F = Math.sqrt(1 - P * P), U = z * 2.39996;
    f0(z + 4) < 0.25 || T.push(Y(ht(L * 0.24 * (0.8 + 0.5 * f0(z)), z, [1.2, 1, 1], 11), (I, B) => oB[Math.floor(f0(I.x * 5 + B.y * 7 + z) * 4)], { em: [Math.cos(U) * F * L * 0.94, P * L * 0.94, Math.sin(U) * F * L * 0.94], s: z }));
  }
  let q = a46.malha(N0(T), { u: p, larg: 0.05, sombra: false }), D = 46, w = $l(D), C = ["#ffd65a", "#ff9a26", "#ff6a14", "#e8380c"].map((z) => new t.Color(s(z)));
  for (let z = 0; z < D; z++) w.pinta(z, C[z % 3], C[z % 3 + 1]);
  return a46.base.add(w), q.visible = false, { clima: { ceu: s("#6a3428"), nevoa: s("#46221d"), luz: s("#ffb680"), sol: 0.6, hemi: s("#b06048"), claro: 0.8 }, quando: [0.2, 2], resto: 0.9, pisa(z, P, F) {
    a46.som("pisao"), a46.som("chama"), a46.treme(0.1), S.push({ p: z.clone().sub(n), t: e.t ?? 0, g: f0(F) * 6 }), o.racha(z, 0.7, i), o.chama(z.clone().setY(0.08), 7, { f: 1.7, t: 0.16, d: 0.5, raio: 0.16 }), o.brasas(z, 4, { f: 1.4 }), o.fumaca(z.clone().setY(0.1), 1, { r: 0.12 });
  }, marcos: [[0.3, () => {
    a46.som("geiser"), Pr(a46, 6);
  }], [1.1, () => {
    a46.som("fornalha"), a46.treme(0.06);
  }], [2.3, () => a46.som("queima")], [10.4, () => {
    a46.som("terremoto"), a46.treme(0.2), o.racha(a46.mundo(0, 0, -3), 3, i);
  }], [11.7, () => {
    let z = a46.osso("Spine2");
    a46.som("supernova"), a46.som("subgrave"), a46.treme(0.3), o.anel(n, i, 0.6, 7.5, 0.8, { chao: true }), o.anel(n, s(Co.claro), 0.4, 5, 0.5, { chao: true, fino: true }), o.racha(n, 2.8, i), o.clarao(z, s(Co.sol), 2.4), r.acender(i, 1.4, true);
    let P = d0(), F = d0();
    r.cranio(P, F), o.chama(P, 18, { f: 4.6, dir: F.lerp(d0(0, 1, 0), 0.3).normalize(), abre: 0.3, t: 0.2, d: 0.6, atrito: 3 }), o.calor(2.4, 0.9, (U) => {
      U.position.copy(a46.mundo(0, 0, -1.2)), U.quaternion.copy(a46.cam.quaternion), U.scale.set(9, 6, 1);
    });
  }], [12.3, () => a46.som("queima")]], anda({ t: z, dt: P, relogio: F, fim: U }) {
    e.t = z;
    let I = h0(U, 0, 1);
    l.uSome.value = A.uSome.value = p.uSome.value = I;
    let B = h0(e.z, -7.8, -6.7) * (1 - h0(e.z, -5.6, -4.4)), V = 1 - 0.35 * h0(z, 6.5, 9);
    R.forEach((W, $) => {
      let X = Ie((z - W.t) / 0.55) ** 1.6, J = Math.sign(W.x || 0.01), n0 = Math.abs(W.x);
      W.x1 = W.x + J * B * Math.max(0, 1.5 - n0) * 0.86, me(M, $, [W.x1 + 0.02 * Math.sin(F * 5 + $), 4.62, W.z], [0, f0($) * 6, 0], [W.l * V * (1 - 0.35 * B * (n0 < 1.6)), 4.62 * Math.max(1e-3, X), W.l * V]), W.cai = X;
    });
    for (let W = 0; W < _; W++) {
      let $ = R[W % x], X = (F * (0.55 + 0.25 * f0(W)) + f0(W * 7)) % 1, J = X < $.cai && z > $.t;
      me(E, W, [$.x1 + 0.1 * (f0(W + 5) - 0.5), 4.6 - 4.6 * X, $.z + 0.1], [0, W, 0], J ? 0.8 + 0.5 * f0(W) : 0);
    }
    let G = h0(z, 0.9, 2.6);
    for (let W of [g, m]) W.scale.set(2.6 * G + 0.01, 1, 0.75 * G + 0.01);
    S.forEach((W, $) => {
      if ($ < S.length - b) return;
      let X = z - W.t, J = $ % b, n0 = W.p.dot(a46.lado), g0 = W.p.dot(a46.dir);
      me(v, J, [n0, 0.03, g0], [0, W.g, 0], Ue(X / 0.2, 1)), me(h, J, [n0, 0.042, g0], [0, W.g, 0], Ue(X / 0.15, 1) * (1 - 0.72 * h0(X, 0.4, 4.5)));
    });
    let H = h0(z, 10.3, 12), N = 1 + 0.12 * Math.exp(-Math.max(0, z - 11.7) * 2.4) * (z > 11.7) + 0.012 * Math.sin(F * 7), k = ee(-2.9, 2.35, H) - 2 * I, K = -4.1;
    q.visible = z > 10.25, q.position.set(0, k, K), q.scale.setScalar(N), q.rotation.set(0.25, F * 0.22, 0.1), r.ourica = Math.max(r.ourica, 1.5 * h0(z, 11.4, 11.8) * (1 - I));
    for (let W = 0; W < D; W++) {
      let $ = W / D * j0 + 0.05 * Math.sin(F * 2 + W), X = (0.52 + 0.5 * f0(W * 3) + 0.14 * Math.sin(F * (6 + 3 * f0(W)) + W * 2)) * (q.visible ? 1 - I : 0) * N, J = L * N * (0.97 + 0.03 * f0(W));
      me(w, W, [Math.sin($) * J, k + Math.cos($) * J, K - 0.1 - 0.4 * f0(W + 2)], [0, 0, -$], [X * 0.8, X * 1.35, X * 0.5]);
    }
    if (!U) {
      if (u -= P, f -= P, u < 0) {
        if (u = 0.045, z > 0.8) {
          let W = R[Math.floor(c() * x)];
          W.cai > 0.98 && (o.chama(a46.mundo(W.x1, 0.08, W.z + 0.1), 1, { f: 1.6, t: 0.2, d: 0.5 }), c() < 0.4 && o.lava(a46.mundo(W.x1, 0.1, W.z + 0.1), 1, { f: 2.4, t: 0.07 }));
        }
        if (B > 0.2 && o.chama(a46.mundo((c() - 0.5) * 2.4, 0.2 + c() * 2.4, -6.2), 2, { f: 1.6, t: 0.2, d: 0.45 }), e.z > -6.2 && d < 1 && (d = 1, a46.som("explosao"), a46.treme(0.14), o.explode(a46.osso("Spine2"), 0.9), o.lava(a46.osso("Spine2"), 20, { f: 5, t: 0.09 })), z > 10.3 && z < 11.9) {
          let W = c() * j0;
          o.chama(a46.mundo(Math.sin(W) * 2.3, 0.1, K + Math.cos(W) * 2.3), 2, { f: 2.4, t: 0.3, d: 0.6 }), o.pedras(a46.mundo(Math.sin(W) * 2.3, 0.1, K + Math.cos(W) * 2.3), 1, oB, { f: 3, cima: 2, t: 0.13, d: 0.7, g: 11 });
        }
        if (z > 11.7) for (let W of ["Left", "Right"]) o.chama(a46.osso(W + "Hand"), 1, { f: 1.4, t: 0.14, d: 0.45 });
      }
      f < 0 && z > 0.6 && (f = 0.06, o.cinzas(a46.mundo((c() - 0.5) * 9, 4 + c() * 2, -3 + (c() - 0.5) * 9), 1, { f: 0.5, g: 0.8, cima: 0, d: 2.4, t: 0.055 }), o.brasas(a46.mundo((c() - 0.5) * 7, 0.2, -4 + c() * 6), 1, { d: 1.6, t: 0.045 }));
    }
  } };
} };
var Vt0 = (a46) => N0(Y(ot([[a46 * 1.75, -0.6, 0], [a46 * 2.55, 0.9, -0.12], [a46 * 2.45, 2.7, -0.2], [a46 * 1.45, 4.05, -0.1], [a46 * 0.16, 4.45, 0.1]], (e) => 0.27 * (1 - e) ** 0.6 + 0.05, { N: 15, lados: 6, gomo: 0.06, achata: 0.8 }), nr, { s: a46 + 2 }), [0, 1, 2].map((e) => Y(we([[-0.12, 0, 0.12], [0.12, 0, 0.12], [-0.12, 0, -0.12], [0.12, 0, -0.12], [a46 * 0.42, 0.22, 0]]), nr, { em: [a46 * (2.5 - 0.04 * e), 0.8 + e * 0.85, -0.15], gira: [0, 0, a46 * (10 - 24 * e)] })), Y(ht(0.42, 6 + a46, [1.2, 0.7, 1.1], 13), Gc, { em: [a46 * 1.95, 0.05, 0] }), Y(ht(0.3, 9 + a46, [1.1, 0.8, 1], 12), Gc, { em: [a46 * 2.3, 0.02, 0.45] })), nB = { dur: 14.6, anda: [2.8, 9, 8.4], auge: 11.7, planos: [ye(0, "portao", { ate: [1.9, 0.5, 0.6], para: [0, 2.2, -7], dura: 2.8 }), ye(2.8, "vulto", { dura: 1.9 }), ye(4.6, "pes", { dura: 1.6, de: [2, 0.36, 2.3], ate: [1.8, 0.32, 1.9] }), ye(6.2, "frente", { dura: 2.6, de: [1.6, 0.42, 5.4], ate: [1.1, 0.4, 4.4] }), ye(8.5, "flanco", { dura: 2.4 }), ye(11, "gigante", { de: [1.7, 0.24, 3.1], ate: [0.5, 0.25, 4] })], cena(a46, e) {
  let { fx: t, b: o, p0: r } = a46, n = a46.lume, s = "#ffe08a", i = ["#8f7a5e", "#6e5c48", "#b39a74", "#423c40"], c = a46.estado(n, { topo: 5 }), l = 6, A = Array.from({ length: l }, (m, b) => -5.7 + b * 0.98), p = A.map(() => 0), u = [1, -1].map((m) => a46.malha(Vt0(m), { n: l, u: c, larg: 0.03 })), d = i_(a46, c, { x: 0, z: -2, rx: 3, rz: 1.2, n: 18 }), f = d0(), x = Math.random, M = 0, R = 0;
  c.uGrao.value = 7;
  let _ = a46.malha(N0(Y(kf(), nr), Y(ht(0.5, 6, [1, 0.5, 0.8], 13), Gc, { em: [0, -0.75, -0.05] })), { n: 4, u: c, larg: 0.024 }), E = [[-3.6, -2.6, 0.75, 0.6], [3.7, -3.4, 0.9, -0.5], [-3.4, 0.4, 0.5, 0.9], [3.5, 0.1, 0.6, -0.8]], g = (m) => {
    p[m] = e.t, a46.som("pedra");
    for (let b of [1, -1]) {
      let h = a46.mundo(b * 1.95, 0, A[m]);
      t.pedras(h, 6, ["#423c40", "#625a60", "#c49a62"], { f: 4, cima: 2.4, t: 0.13, d: 0.8, g: 11, raio: 0.4 }), t.poeira(h, 5, 3);
    }
  };
  return { clima: { ceu: "#7e4d34", nevoa: "#5e4034", luz: "#ffdca6", sol: 0.68, hemi: "#a98f7c", claro: 0.86 }, quando: [0.1, 1.8], resto: 0.9, pisa(m, b, h) {
    a46.som(h % 2 ? "galope" : "pisao"), a46.som("subgrave"), a46.treme(0.16), t.racha(m, 1.1, n), t.anel(m, n, 0.2, 1.5, 0.35, { chao: true, fino: true }), t.poeira(m, 6, 2.6), t.pedras(m, 4, ["#423c40", "#625a60"], { f: 2.6, cima: 2, t: 0.09, d: 0.6, g: 11 }), R = 1;
  }, marcos: [[0.35, () => {
    a46.som("rugeEra"), a46.treme(0.1), Pr(a46, 6);
  }], [1.25, () => {
    a46.som("pisao"), a46.som("subgrave"), a46.treme(0.18), Pr(a46, 8), R = 1;
  }], [2.1, () => {
    a46.som("pisao"), a46.som("subgrave"), a46.treme(0.2), Pr(a46, 9), R = 1;
  }], [9.95, () => {
    a46.som("pisao"), a46.som("pedra"), a46.treme(0.2);
    let m = a46.mundo(0, 0, 0.7);
    t.cratera(m, 1.5), t.racha(m, 2.4, n), t.poeira(m, 12, 3.6);
  }], [10.5, () => a46.som("subgrave")], [11.7, () => {
    R = 2.2;
    for (let m of ["rugeEra", "terror", "terremoto", "subgrave"]) a46.som(m);
    a46.treme(0.3), t.racha(r, 4, n), t.anel(r, n, 0.8, 9, 0.9, { chao: true }), t.anel(r, s, 0.6, 6, 0.6, { chao: true, fino: true }), o.acender?.(n, 1.6, true), t.poeira(r, 20, 6);
  }], ...[12.1, 12.5, 12.9].map((m) => [m, () => {
    a46.treme(0.16), R = Math.max(R, 1.6), t.anel(r, n, 1.4, 8, 0.7, { chao: true, fino: true }), Pr(a46, 3);
  }])], anda({ t: m, dt: b, relogio: h, fim: v }) {
    let S = h0(v, 0, 1), L = h0(m, 11.65, 11.85) * (1 - h0(m, 13, 13.4));
    if (R = Math.max(0, R - b * 1.4), c.uSome.value = S, c.uBanho.value = 0.12 + 0.24 * R + 0.3 * L, A.forEach((T, q) => {
      !p[q] && !v && m > 2.9 && e.z > T - 0.75 && g(q);
      let D = p[q] ? Ue((m - p[q]) / 0.5, 0.7) : 0, w = 0.84 + 0.05 * q, C = L * 0.018 * Math.sin(h * 39 + q * 2);
      u.forEach((z, P) => me(z, q, [C, -5.2 * (1 - D), T - 0.35], [0.06 * (q % 2 ? 1 : -1), 0.06 * (f0(q + P) - 0.5), (P ? 1 : -1) * 0.5 * (1 - D)], D ? w : 0));
    }), d.poe(h0(m, 11.66, 12.1) * (1 - 0.6 * S), L, h), E.forEach(([T, q, D, w], C) => {
      let z = Ue((m - 11.75 - C * 0.08) / 0.4, 0.9) * (1 - S);
      me(_, C, [T, -1.4 + (1.4 + 0.5 * D) * z, q], [0.12, w, 0.4 * (C % 2 ? 1 : -1)], z > 0 ? D : 0);
    }), !v && (M -= b, M < 0 && m > 0.8)) {
      M = L ? 0.04 : 0.12;
      let T = x() * j0, q = 0.8 + x() * 2.4;
      t.estilhaca(a46.mundo(Math.sin(T) * q, 0.1, e.z + Math.cos(T) * q, f), 1 + 2 * (L > 0.5), [n, s, "#ff8a2a"], { f: 0.6, g: -1.6, cima: 1, t: 0.09, d: 1.3 }), m > 6 && x() < 0.5 && t.pedras(a46.mundo((x() - 0.5) * 3, 3.6 + x() * 0.6, A[Math.floor(x() * l)], f), 1, i, { f: 0.4, cima: 0, t: 0.07, d: 1, g: 8 });
    }
  } };
} };
var c4 = (a46, e) => e.y > 0.5 ? "#6a6470" : e.y > -0.3 ? "#3a3642" : "#211f28", Ut0 = (a46) => N0([0, 1, 2].map((e) => {
  let t = e / 3 * j0;
  return Y(ot([[0, 0.5, 0], [Math.sin(t) * 0.2, 0.2, Math.cos(t) * 0.2], [Math.sin(t) * 0.42, 0.04, Math.cos(t) * 0.42]], (o) => 0.07 - 0.03 * o, { N: 5, lados: 5 }), c4);
}), Y(ot([[0, 0.3, 0], [0, 1.8, 0], [0, 3.3, 0]], (e) => 0.075 - 0.02 * e, { N: 12, lados: 5, gomo: 0.1, torce: 5 }), c4), Y(we([[-0.06, 3.3, 0], [0.06, 3.3, 0], [0, 3.3, 0.06], [0, 3.3, -0.06], [0, 3.75, 0]]), c4), Y(ot([[0, 2.75, 0], [-a46 * 0.3, 3.25, 0], [-a46 * 0.72, 3.22, 0], [-a46 * 0.78, 2.98, 0]], (e) => 0.05 - 0.015 * e, { N: 9, lados: 5 }), c4), Y(we([[-a46 * 0.78 - 0.2, 2.76, 0.2], [-a46 * 0.78 + 0.2, 2.76, 0.2], [-a46 * 0.78 - 0.2, 2.76, -0.2], [-a46 * 0.78 + 0.2, 2.76, -0.2], [-a46 * 0.78, 3, 0]]), c4), Y(Fe(0.3, 0.06, 0.3, 0.02, 3), c4, { em: [-a46 * 0.78, 2.28, 0] }), [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([e, t]) => Y(ot([[-a46 * 0.78 + e * 0.17, 2.77, t * 0.17], [-a46 * 0.78 + e * 0.13, 2.29, t * 0.13]], () => 0.02, { N: 2, lados: 4, gomo: 0 }), c4))), sB = { dur: 14.6, anda: [2.8, 9, 8.4], auge: 11.7, planos: [ye(0, "portao", { ate: [1.9, 0.5, 0.6], para: [0, 2.2, -7], dura: 2.8 }), ye(2.8, "vulto", { dura: 1.9 }), ye(4.6, "pes", { dura: 1.6 }), ye(6.2, "frente", { dura: 2.6 }), ye(9.3, "rosto", { dura: 1.35, de: [0.95, -0.24, 2.1], ate: [0.7, -0.26, 1.75] }), ye(11.3, "gigante")], cena(a46, e) {
  let { fx: t, lut: o, p0: r } = a46, n = a46.lume, s = a46.estado(n, { topo: 5 }), i = 4, c = [-5.4, -3.7, -2, -0.3], l = [], A = d0(), p = Math.random, u = [1, -1].map((h) => a46.malha(Ut0(h), { n: i, u: s, larg: 0.02 }));
  s.uBanho.value = 0.2;
  let d = 0, f = 0, x = 0;
  for (let h = 0; h < i; h++) for (let v of [1, -1]) l.push({ s: v, i: h, x: v * 2.35, z: c[h] + (v > 0 ? 0 : 0.35), t: 0, a: 0 });
  let M = a46.malha(N0(Y(ht(0.12, 4, [1, 1.5, 1], 16), (h, v, S) => S % 3 ? "#ff3a3a" : "#ffb0a0", { aceso: 1 })), { n: l.length, u: s, larg: 0.012, sombra: false }), R = a46.veus(new a46.T.CircleGeometry(0.5, 30), "#ff2a30", l.length, { op: 0.14 }), _ = 40, E = [["#4a1420", 0.34], ["#8a2430", 0.2]].map(([h, v], S) => a46.veus(Fo(1, 9, 3 + S * 4, 0.3), h, _ / 2, { soma: false, op: v, ordem: 3 + S })), g = Array.from({ length: _ }, (h, v) => ({ x: (f0(v) - 0.5) * 6.4, z: -7.2 + 8.6 * f0(v + 11), y: 0.05 + 0.34 * f0(v + 5), s: 0.7 + 1.1 * f0(v + 7), g: f0(v + 2) * j0 })), m = a46.malha(l_(2.1), { u: s, larg: 0.026 }), b = A_(a46, l.map((h) => [h.x, 3.78, h.z]).concat([[-0.85, 4.62, -3.4], [0.85, 4.62, -3.4]]), [0, 3.4, -1.6, 4.2]);
  return { clima: { ceu: "#4a2630", nevoa: "#3c2229", luz: "#ffc2b4", sol: 0.55, hemi: "#8c7480", claro: 0.8 }, quando: [0.1, 1.8], resto: 0.9, pisa(h, v, S) {
    t.anel(h, n, 0.1, 0.7, 0.4, { chao: true, fino: true }), S % 2 && a46.som("frasco");
  }, marcos: [[0.3, () => {
    a46.som("chiado"), a46.som("corvos");
  }], [0.8, () => a46.som("corrente")], [1.9, () => {
    a46.som("nevoaBico"), Pr(a46, 3);
  }], [9.6, () => a46.som("subgrave")], [10.95, () => a46.som("garra")], [11.65, () => {
    x = 1;
    for (let h of ["corvos", "terror", "frascoSaca", "subgrave"]) a46.som(h);
    a46.treme(0.2), t.anel(r, n, 0.6, 8, 0.9, { chao: true }), t.anel(r, "#ffd2c2", 0.4, 5, 0.6, { chao: true, fino: true }), o.b.acender?.(n, 1.4, true);
    for (let h of l) t.clarao(a46.mundo(h.x - h.s * 0.78, 2.52, h.z), n, 1.1);
  }], [12.6, () => a46.som("chiado")]], anda({ t: h, dt: v, relogio: S, fim: L }) {
    let T = h0(L, 0, 1);
    s.uSome.value = T, x && (f = Math.min(1, f + v / 0.9)), l.forEach((w, C) => {
      !w.t && !L && h > 0.6 + 0.12 * C && (w.t = h);
      let z = w.t ? Ue((h - w.t) / 0.6, 0.55) : 0;
      !w.a && h > 2.9 && e.z > w.z - 1.1 && (w.a = h, a46.som("frasco"), t.clarao(a46.mundo(w.x - w.s * 0.78, 2.52, w.z), n, 0.7));
      let P = w.a ? Ue((h - w.a) / 0.35, 0.8) : 0, F = 0.03 * Math.sin(S * 1.4 + C), U = -4.2 * (1 - z);
      me(u[w.s > 0 ? 0 : 1], w.i, [w.x, U, w.z], [0, 0.12 * w.s, F * 0.3], z ? 1 : 0), me(M, C, [w.x - w.s * 0.78, 2.5 + U + 0.02 * Math.sin(S * 9 + C), w.z - w.s * 0.09], [0, S * 2 + C, 0], P * (0.95 + 0.12 * Math.sin(S * 17 + C * 3)) * (1 + 0.35 * f)), me(R, C, [w.x - w.s * 0.78, 2.5 + U, w.z - w.s * 0.09], [0, 0, 0.5 * S], P * (1 + 0.1 * Math.sin(S * 13 + C)) * (1 - T));
    });
    let q = Ue((h - 11.7) / 0.6, 0.6);
    m.visible = q > 0, m.position.set(0, -2.6 + 6 * q, -3.4), m.rotation.y = 0.12 * Math.sin(S * 0.8), m.scale.setScalar(1.05), b.poe(h0(h, 0.8, 2.4), f, S, T);
    let D = h0(h, 0, 2.6) * (1 - T);
    if (g.forEach((w, C) => {
      let z = w.x + 0.5 * Math.sin(S * 0.35 + C), P = w.z + 0.6 * Math.sin(S * 0.27 + C * 2), F = Math.hypot(z, P - e.z), U = Ue(D * 1.5 - 0.5 * f0(C + 3), 0.3) * (0.45 + 0.55 * h0(F, 0.3, 1.5));
      me(E[C % 2], C >> 1, [z, w.y * (0.6 + 0.2 * Math.sin(S * 0.8 + C)), P], [0, w.g + S * 0.08 * (C % 2 ? 1 : -1), 0], [w.s * 1.5 * U, 1, w.s * U]);
    }), !L && (d -= v, d < 0 && h > 0.2 && (d = 0.05, x && p() < 0.6))) {
      let w = p() * j0;
      t.estilhaca(a46.mundo(Math.sin(w) * 2.6, 0.1, Math.cos(w) * 2.2, A), 1, [n, "#ff8a7a"], { f: 0.5, g: -1.3, cima: 1, t: 0.08, d: 1.4 });
    }
  } };
} };
var iB = (a46, e) => e.y > 0.5 ? "#5c5976" : e.y > -0.3 ? "#312f42" : "#1d1b2a", cB = (a46, e) => e.y > 0.45 ? "#ffb27a" : e.y > -0.2 ? "#c8703a" : "#7a3a1c", su = 2.35, Ht0 = 4.1, Am = (a46) => {
  let e = (a46 - 0.5) * Math.PI * 1.06;
  return [Math.sin(e) * su, 0.35 + Math.max(-0.12, Math.cos(e)) * (Ht0 - 0.35), 0];
}, l2 = 14, Gt0 = () => {
  let a46 = [Y(ot(Array.from({ length: 13 }, (e, t) => Am(t / 12)), () => 0.13, { N: 22, lados: 6, gomo: 0 }), iB)];
  for (let e = 0; e < l2; e++) {
    let [t, o] = Am((e + 0.5) / l2), [r, n] = Am((e + 0.55) / l2), s = Math.atan2(n - o, r - t) * 180 / Math.PI;
    for (let i of [-0.1, 0.1]) a46.push(Y(ot(Array.from({ length: 11 }, (c, l) => [0, Math.cos(l / 10 * j0) * 0.22, Math.sin(l / 10 * j0) * 0.22]), () => 0.058, { N: 10, lados: 5, gomo: 0 }), cB, { em: [t + Math.cos(s / 57.3) * i, o + Math.sin(s / 57.3) * i, 0], gira: [0, 0, s] }));
  }
  for (let e of [1, -1]) a46.push(Y(Fe(0.7, 0.5, 0.8, 0.12, 4), iB, { em: [e * su, 0.16, 0] }), [1, -1].map((t) => Y(we([[e * (su - 0.2), 0.4, t * 0.3], [e * (su + 0.2), 0.4, t * 0.3], [e * su, 0.75, t * 0.1], [e * (su - 0.12), 0, t * 0.95], [e * (su + 0.12), 0, t * 0.95]]), cB)));
  return N0(a46);
}, lB = { dur: 14.6, anda: [2.8, 9, 8.4], auge: 11.7, planos: [ye(0, "portao", { ate: [1.9, 0.5, 0.6], para: [0, 2.2, -7], dura: 2.8 }), ye(2.8, "vulto", { dura: 1.9 }), ye(4.6, "pes", { dura: 1.6 }), ye(6.2, "frente", { dura: 2.6 }), ye(8.5, "grua", { dura: 2.6 }), ye(11, "gigante")], cena(a46, e) {
  let { fx: t, b: o, p0: r } = a46, n = a46.lume, s = [n, "#d9ecff"], i = [is, "#e6d4ff"], c = a46.estado(n, { topo: 5 }), l = 4, A = [-5.3, -3.7, -2.1, -0.75], p = A.map((L, T) => 0.7 + T * 0.3), u = A.map(() => 0), d = d0(), f = d0(), x = Math.random, M = a46.malha(Gt0(), { n: l, u: c, larg: 0.024 }), R = a46.malha(N0(Y(ot(Array.from({ length: 11 }, (L, T) => [0, Math.cos(T / 10 * j0) * 0.2, Math.sin(T / 10 * j0) * 0.2]), () => 0.085, { N: 10, lados: 5, gomo: 0 }), (L, T, q) => q % 4 ? "#7fbcff" : "#e6f2ff", { aceso: 1 })), { n: l * (l2 - 1), u: c, larg: 0, sombra: false }), _ = Array.from({ length: l2 - 1 }, (L, T) => {
    let [q, D] = Am((T + 1) / l2), [w, C] = Am((T + 1.05) / l2);
    return [q, D, Math.atan2(C - D, w - q)];
  }), E = (L, T, q = {}) => t.raio(L, T, { cores: s, miolo: "#eef6ff", larg: 0.09, dur: 0.18, torto: 0.22, ramos: 2, ...q }), g = (L, T, q = d0()) => {
    let [D, w] = Am(T);
    return a46.mundo(D * m[L], w * m[L], A[L], q);
  }, m = A.map((L, T) => 1 - 0.03 * T), b = 0, h = 0, v = 0;
  c.uGrao.value = 9;
  let S = a46.malha(N0(Y(ht(0.2, 6, [1, 0.8, 0.9], 13), (L, T) => T.y > 0.4 ? "#7f7c94" : T.y > -0.3 ? "#54516a" : "#38354c")), { n: 16, u: c, larg: 0.014 });
  return { clima: { ceu: "#43407a", nevoa: "#353058", luz: "#c4ccff", sol: 0.5, hemi: "#7c74bc", claro: 0.78 }, quando: [0.1, 1.8], resto: 0.9, pisa(L, T, q) {
    t.anel(L, q % 2 ? n : is, 0.1, 1, 0.35, { chao: true, fino: true });
    let D = T ? -1 : 1;
    E(L, a46.mundo(D * 2.2, 0.1, e.z + 0.3), { chao: true, larg: 0.07, dur: 0.24 }), a46.som(q % 2 ? "estala" : "bobina"), a46.treme(0.06);
  }, marcos: [[0.4, () => a46.som("trovoa")], ...p.map((L, T) => [L, () => {
    a46.som("pedra"), a46.treme(0.1);
    for (let q of [1, -1]) {
      let D = a46.mundo(q * su, 0, A[T]);
      t.poeira(D, 6, 3), t.pedras(D, 4, ["#54516a", "#7f7c94"], { f: 3.6, cima: 2.2, t: 0.1, d: 0.7, g: 11 });
    }
    T === 1 && Pr(a46, 5);
  }]), [9.7, () => a46.som("zumbe")], [10.5, () => a46.som("bobinaCheia")], [11.1, () => a46.som("carga")], ...[0, 1, 2, 3].map((L) => [11.42 + L * 0.075, () => {
    if (b = 0.6, L < 3) for (let T of [0.3, 0.5, 0.7]) E(g(L, T), g(L + 1, T), { larg: 0.13, dur: 0.4, cores: T === 0.5 ? i : s });
    a46.som("estala");
  }]), [11.72, () => {
    b = 1.6, v = 1, a46.osso("Spine2", d);
    for (let L of [0.2, 0.36, 0.5, 0.64, 0.8]) E(g(3, L), d, { larg: 0.2, dur: 0.55, ramos: 3, cores: L === 0.5 ? i : s });
    t.clarao(d, "#ffffff", 2.4), t.clarao(d, is, 4.4), t.anel(r, is, 0.6, 9, 0.9, { chao: true }), t.anel(r, "#d9ecff", 0.4, 6, 0.6, { chao: true, fino: true }), t.racha(r, 2.6, n), t.eletriza(o, 3, s), o.acender?.(n, 1.5, true);
    for (let L of ["trovao", "estouro", "subgrave"]) a46.som(L);
    a46.treme(0.3);
  }], ...[12.3, 12.8, 13.3].map((L) => [L, () => {
    b = 0.6, t.eletriza(o, 2, s), a46.som("estala");
  }])], anda({ t: L, dt: T, relogio: q, fim: D }) {
    let w = h0(D, 0, 1);
    b = Math.max(0, b - T * 2.6), c.uSome.value = w, c.uBanho.value = 0.18 + 0.5 * b;
    for (let z = 0; z < l; z++) {
      let P = Ue((L - p[z]) / 0.55, 0.6), F = -5 * (1 - P);
      me(M, z, [0, F, A[z]], [0, 0, 0], P ? m[z] : 0), !u[z] && !D && L > 2.9 && e.z > A[z] + 0.1 && (u[z] = L, a46.som("bobina"), b = Math.max(b, 0.4)), _.forEach(([U, I, B], V) => {
        let G = Math.abs(V - (l2 - 2) / 2) / ((l2 - 2) / 2), H = u[z] ? Ie((L - u[z]) / 0.5 * 1.6 - (1 - G) * 0.9) : 0;
        me(R, z * (l2 - 1) + V, [U * m[z], I * m[z] + F, A[z]], [0, 0, B], H > 0.02 ? m[z] * (1 + 0.14 * (1 - H) + 0.05 * Math.sin(q * 21 + V * 2 + z)) : 0);
      });
    }
    let C = h0(L, 11.75, 12.7) * (1 - w);
    for (let z = 0; z < 16; z++) {
      let P = z * 2.4 + q * 0.25, F = 1.4 + 1.3 * f0(z);
      me(S, z, [Math.sin(P) * F, -0.15 + (0.4 + 2.4 * f0(z + 5)) * C + 0.06 * Math.sin(q * 2 + z), Math.cos(P) * F - 0.6], [q * 0.6 + z, P, 0], C > 0.01 ? 0.5 + 0.8 * f0(z + 8) : 0);
    }
    if (!D && (h -= T, h < 0 && L > 3.4)) {
      h = v ? 0.07 : 0.16;
      let z = Math.floor(x() * l), P = 0.1 + 0.8 * x();
      u[z] && (g(z, P, d), x() < 0.55 ? E(d, g(z, P + (x() - 0.5) * 0.16, f).add(d0((x() - 0.5) * 0.5, x() * 0.4, (x() - 0.5) * 0.5)), { larg: 0.045, dur: 0.12, ramos: 1, torto: 0.35, cores: x() < 0.4 ? i : s }) : v && E(d, a46.osso(x() < 0.5 ? "LeftHand" : "RightHand", f), { larg: 0.05, dur: 0.12, ramos: 1 })), x() < 0.4 && t.faisca(o, s, 1);
    }
  } };
} };
var Q7 = (a46, e) => e.y > 0.5 ? "#6a5a5e" : e.y > -0.3 ? "#3a3035" : "#211b1f", lE = (a46, e) => e.y > 0.45 ? "#ffd98a" : e.y > -0.2 ? "#c8963c" : "#7a5220", A2 = 1.55, Wt0 = () => N0(Y(Fe(0.82, 0.26, 0.82, 0.08, 3), Q7, { em: [0, 0.12, 0] }), Y(we([0, 1, 2, 3, 4, 5].flatMap((a46) => {
  let e = a46 / 6 * j0, t = Math.sin(e), o = Math.cos(e);
  return [[t * 0.3, 0.2, o * 0.3], [t * 0.17, 0.98, o * 0.17]];
})), Q7), Y(ot(Array.from({ length: 11 }, (a46, e) => [Math.sin(e / 10 * j0) * 0.215, 0.92, Math.cos(e / 10 * j0) * 0.215]), () => 0.05, { N: 14, lados: 5, gomo: 0 }), lE), Y(we(Array.from({ length: 8 }, (a46, e) => {
  let t = e / 8 * j0, o = Math.sin(t), r = Math.cos(t);
  return [[o * 0.2, 0.98, r * 0.2], [o * 0.5, A2 - 0.16, r * 0.5], [o * 0.52, A2, r * 0.52]];
}).flat()), Q7), Y(ot(Array.from({ length: 17 }, (a46, e) => [Math.sin(e / 16 * j0) * 0.53, A2 - 0.02, Math.cos(e / 16 * j0) * 0.53]), () => 0.062, { N: 24, lados: 5, gomo: 0 }), lE), [0, 1, 2, 3].map((a46) => {
  let e = a46 / 4 * j0 + j0 / 8, t = Math.sin(e), o = Math.cos(e), r = (n, s, i) => [[t * n - o * i, s, o * n + t * i], [t * n + o * i, s, o * n - t * i]];
  return Y(we([...r(0.44, A2 - 0.2, 0.09), ...r(0.6, A2 - 0.12, 0.09), ...r(0.62, A2 + 0.14, 0.06), [t * 0.44, A2 + 0.42, o * 0.44]]), a46 % 2 ? lE : Q7, { s: a46 });
})), Nt0 = () => N0(Y(we([[-0.09, 0, 0], [0.09, 0, 0], [0.07, 0.03, 0.35], [-0.07, 0.03, 0.35], [0.045, 0.03, 0.7], [-0.045, 0.03, 0.7], [0, 0.012, 1]]), (a46, e, t) => t % 3 ? "#ff9a26" : "#ffe08a", { aceso: 1 })), AB = { dur: 14.6, anda: [2.8, 9, 8.4], auge: 11.7, planos: [ye(0, "portao", { ate: [1.8, 0.55, 0.5], para: [0, 2, -7], dura: 2.8 }), ye(2.8, "vulto", { dura: 1.9 }), ye(4.6, "pes", { dura: 1.6 }), ye(6.2, "frente", { dura: 2.6 }), ye(8.5, "grua", { dura: 2.6 }), ye(11, "gigante")], cena(a46, e) {
  let { fx: t, b: o, p0: r, fogo: n } = a46, s = a46.lume, i = a46.estado(s, { topo: 3 }), c = a46.estado(s, { topo: 3 }), l = [-5.5, -3.9, -2.3, -0.7], A = l.flatMap((L, T) => [1, -1].map((q) => ({ s: q, z: L, x: q * (2.15 + 0.1 * T), T: 0.35 + T * 0.22 + (q < 0 ? 0.09 : 0), foi: 0, cinza: 0 }))), p = A.length, u = d0(), d = d0(), f = Math.random, x = 0, M = 0, R = 0, _ = 0, E = a46.malha(Wt0(), { n: p, u: i, larg: 0.022 }), g = a46.malha(N0(Y(ht(0.42, 5, [1, 0.42, 1], 20), (L, T, q) => n(q % 3 ? "#ff7a1e" : "#ffc53a"), { aceso: 1 })), { n: p, u: i, larg: 0, sombra: false }), m = a46.malha(N0(Y(ht(0.42, 5, [1, 0.4, 1], 20), (L, T) => T.y > 0.3 ? "#6e6260" : "#3b3336")), { n: p, u: i, larg: 0.012 }), b = a46.malha(Nt0(), { n: 16, u: c, larg: 0, sombra: false }), h = a46.malha(N0(Y(we([[-0.17, 0, 0], [0.17, 0, 0], [0.13, 0.014, 0.5], [-0.13, 0.014, 0.5], [0, 6e-3, 1.06]]), "#1d171a")), { n: 16, u: c, larg: 0, sombra: false }), v = (L, T = d0()) => a46.mundo(L.x, A2 + 0.08, L.z, T), S = (L = d0()) => a46.osso("Spine2", L).addScaledVector(a46.dir, 0.25);
  return { clima: { ceu: "#4a2a26", nevoa: "#3a201c", luz: "#ffc890", sol: 0.4, hemi: "#a8685a", claro: 0.62 }, quando: [0.1, 1.8], resto: 0.9, pisa(L, T, q) {
    t.poDeCinza(L, 5, { f: 1.6, cima: 0.6 }), t.brasas(L, 3, { f: 1, d: 0.8 }), t.anel(L, s, 0.1, 0.9, 0.35, { chao: true, fino: true }), q % 2 && a46.som("graveto"), a46.treme(0.07);
  }, marcos: [...A.map((L, T) => [L.T, () => {
    t.chama(v(L), 8, { f: 3, dir: d0(0, 1, 0), abre: 0.4, t: 0.34, d: 0.5 }), T % 2 === 0 && a46.som("braseiro"), T === 2 && Pr(a46, 4);
  }]), [9.6, () => a46.som("sol")], [10.5, () => a46.som("colapsoPuxa")], [11.1, () => a46.som("carga")], [11.72, () => {
    x = 1, R = 1, S(u), t.clarao(u, "#ffffff", 1.8), t.clarao(u, s, 4), t.anel(r, s, 0.6, 9, 0.9, { chao: true }), t.racha(r, 2.4, s), t.poeira(r, 12, 5), t.pedras(r, 14, ["#3a3035", "#6a5a5e"], { f: 5, cima: 2, t: 0.12, d: 0.9, g: 11, raio: 0.6 });
    for (let L = 0; L < 16; L++) {
      let T = L / 16 * j0;
      t.chama(a46.mundo(Math.sin(T) * 0.8, 0.08, Math.cos(T) * 0.8), 3, { f: 4.5, dir: a46.lado.clone().multiplyScalar(Math.sin(T)).addScaledVector(a46.dir, Math.cos(T)), abre: 0.25, t: 0.26, d: 0.5 });
    }
    o.acender?.(s, 1.5, true);
    for (let L of ["halo", "explosao", "subgrave"]) a46.som(L);
    a46.treme(0.3);
  }], ...A.map((L) => [11.86 + (0.7 - L.z) * 0.055, () => {
    L.volta = 1, v(L, u), t.chama(u, 12, { f: 5, dir: d0(0, 1, 0), abre: 0.45, t: 0.42, d: 0.6 }), t.brasas(u, 6, { raio: 0.4 }), L.s > 0 && a46.som("braseiro");
  }])], anda({ t: L, dt: T, relogio: q, fim: D }) {
    let w = h0(D, 0, 1);
    x = Math.max(0, x - T * 1.6), i.uSome.value = c.uSome.value = w, i.uBanho.value = 0.05 + 0.3 * x, S(u);
    let C = 0;
    A.forEach((P, F) => {
      L > 2.9 && e.z > P.z - 0.25 && !P.foi && !R && !D && (P.foi = L, P.s > 0 && (a46.som("colapsoPuxa"), _ = 0.35), t.clarao(v(P, d), s, 0.9));
      let I = P.foi ? Ie((L - P.foi) / 0.6) : 0, B = Ue((L - 0.05 - F * 0.03) / 0.5, 0.5);
      me(E, F, [P.x, -2.2 * (1 - B), P.z], [0, f0(F) * 0.4, 0], B > 0.01 ? 1 : 0);
      let V = L < P.T ? 0 : P.volta ? 1 : 1 - I;
      me(g, F, [P.x, A2 - 0.04, P.z], [0, F, 0], V > 0.03 ? 0.72 + 0.34 * V + 0.03 * Math.sin(q * 11 + F * 2) : 0), me(m, F, [P.x, A2 - 0.07, P.z], [0, F, 0], I > 0.2 && !P.volta ? 1 : 0), P.arde = V, I > 0 && I < 1 && C++;
    });
    let z = h0(L, 11.7, 12.15) * (1 - 0.25 * h0(L, 13.2, 14.6));
    for (let P = 0; P < 16; P++) {
      let F = P / 16 * j0, U = (P % 2 ? 2.6 : 4.2) * z, I = P % 2 ? 0.7 : 1;
      me(b, P, [0, 0.022, 0], [0, F, 0], z > 0.01 && !D ? [I * (0.8 + 0.2 * Math.sin(q * 7 + P)), 1, U] : 0), me(h, P, [0, 0.012, 0], [0, F, 0], z > 0.01 ? [I, 1, U] : 0);
    }
    if (!D && (_ = Math.max(0, _ - T), o.halo = Math.max(o.halo || 0, R ? 1 : 0.12 * A.filter((P) => P.foi).length / 2), M -= T, !(M > 0) && (M = 0.033, A.forEach((P, F) => {
      v(P, d);
      let U = P.foi && !P.volta ? Ie((L - P.foi) / 0.6) : 0;
      if (U > 0 && U < 1) {
        let I = u.clone().sub(d), B = I.length();
        I.divideScalar(B);
        for (let V = 0; V < 2; V++) t.chama(d.clone().addScaledVector(I, f() * B * 0.5), 1, { f: 3 + B * 2, dir: I, abre: 0.12, sobe: 0, t: 0.24 * (1 - 0.4 * U), d: 0.32, atrito: 0.5, frio: 0.2 });
      } else P.foi && !P.volta ? f() < 0.12 && t.poDeCinza(d, 1, { f: 0.5, g: -0.3 }) : P.arde > 0.5 && (f() < 0.62 && t.chama(d, 1, { f: 1.5, dir: d0(0, 1, 0), abre: 0.35, t: 0.34 + (R ? 0.1 : 0), d: 0.5, raio: 0.22 }), f() < 0.06 && t.brasas(d, 1, { raio: 0.3 }));
    }), R && L < 13.6 && f() < 0.8))) {
      let P = Math.floor(f() * 16) / 16 * j0, F = 0.8 + f() * 2.6;
      t.chama(a46.mundo(Math.sin(P) * F, 0.05, Math.cos(P) * F), 1, { f: 1.3, t: 0.2, d: 0.45 }), t.brasas(a46.mundo(Math.sin(P) * F, 0.05, Math.cos(P) * F), 1, {});
    }
  } };
} };
var pB = { dur: 14.4, anda: [3, 9, 8.4], auge: 11.6, planos: [ye(0, "vulto", { de: [1.5, 0.7, 0.4], ate: [0.8, 0.5, -2.2], olha: [0, 1.7, -8.6], para: [0, 1.7, -6.2], dura: 5.3, f: [42, 34] }), ye(5.3, "lado", { de: [4.2, 0.6, 1.6], ate: [4, 0.5, 1.8], dura: 1.1 }), ye(8, "frente", { dura: 2.2, de: [1.4, 0.4, 5], ate: [1.1, 0.36, 4.2] }), ye(11, "gigante")], cena(a46, e) {
  let { T: t, fx: o, lut: r, b: n, p0: s } = a46, i = "#b44cff", c = a46.estado(i, { topo: 7 }), l = a46.estado(i, { topo: 7 }), A = d0(), p = j5(a46), u = Math.random;
  c.uBanho.value = 0.8, l.uBanho.value = 0, e.porta?.luz(0.12);
  let d = 0, f = 2, x = 0;
  r.assume(2, true), a46.limpa(() => {
    f && r.assume(0, true);
  });
  let M = (m) => {
    o.trocaAlma(n, m), r.assume(m, true), f = m, a46.som("alma" + m), a46.som("almaSai"), n.acender(i, 0.8);
  }, R = a46.veu(Fo(2.1, 13, 3, 0.3), "#0a0614", { soma: false, op: 0.88, ordem: 1 });
  R.position.set(0, 0.02, -2.3);
  let _ = a46.malha(d_(), { u: l, larg: 0.018, sombra: false }), E = Array.from({ length: 16 }, (m, b) => {
    let h = b / 15 - 0.5;
    return { x: h * 5.4, z: -2.7 - 0.9 * Math.cos(h * 3) + 0.5 * f0(b), h: 0.6 + 1 * f0(b + 3) * (0.5 + Math.abs(h)), g: -h * 1.3, t: 11.1 + 0.3 * Math.abs(h) + 0.1 * f0(b) };
  }), g = a46.malha(N0(Y(we([[0.34, 0, 0.2], [-0.32, 0, 0.18], [0, 0, -0.3], [0.2, 0.7, 0.1], [-0.16, 0.8, 0.06], [0.03, 1.15, -0.05]]), (m, b) => b.y > 0.3 ? "#6d6480" : b.x > 0.3 ? "#4a4260" : "#332c48")), { n: E.length, u: c, larg: 0.024 });
  return { clima: { ceu: "#3b2c62", nevoa: "#2c2246", luz: "#cbb2ff", sol: 0.42, hemi: "#6e58a4", claro: 0.66 }, quando: [0.1, 1.8], resto: 0.9, marcos: [[0.2, () => {
    a46.som("trevas"), a46.som("subgrave");
  }], [1.2, () => a46.som("alma2")], [4.6, () => M(1)], [6.8, () => M(0)], [9.9, () => {
    a46.som("alma1"), a46.som("almaEco");
  }], [10.35, () => {
    a46.som("alma2"), a46.som("almaEco");
  }], [11.05, () => {
    a46.som("terremoto"), a46.som("subgrave"), a46.treme(0.2), o.racha(a46.mundo(0, 0, -2.3), 3, i), o.poeira(a46.mundo(0, 0, -2.3), 18, 4);
  }], [11.6, () => {
    a46.som("terror"), a46.som("convoca"), a46.treme(0.24), n.acender(i, 1.3, true), o.anel(s, i, 0.6, 8, 0.8, { chao: true }), o.clarao(a46.osso("Spine2"), i, 0.9);
  }]], pisa(m, b) {
    a46.som("nevoa"), o.nevoa(m, 3, { f: 0.9, r: 0.14, d: 0.7, sobe: 0.5, cor: i }), b && o.fissuras(m, 0.5, ["#1a1028", i, "#ffffff"], 1.4);
  }, anda({ t: m, dt: b, relogio: h, fim: v }) {
    let S = h0(v, 0, 1), L = m > 3 && m < 9, T = L ? 1.4 : 0;
    c.uSome.value = l.uSome.value = S, R.material.opacity = 0.88 * (1 - S);
    for (let [D, w, C, z] of [[2, 4.6, 1, 10.35], [1, 6.8, -1, 9.9]]) {
      let P = p[D], F = h0(m, w, w + 1), U = h0(m, z, z + 0.42), I = 1.5 * C * F * (1 - U), B = m >= w && m < z + 0.46;
      P.poe(I, 0, e.z - 0.55 * F * (1 - U), r.dir - 0.9 * C * h0(m, z - 0.6, z - 0.1), 1, B ? Math.max(S, Ie((U - 0.75) * 4)) : 1, 0.9, 0.9 * (1 - h0(m, w, w + 0.5)) + 0.8 * U), b && P.vive(b, { luta: m > 9 && m < z ? 0.35 : 0, vel: L ? T : U > 0.02 && U < 0.95 ? 2 : 0 });
    }
    for (let [D, w] of [[1, 10.28], [2, 10.74]]) m >= w && x < D && (x = D, n.acender(i, 1.1), o.clarao(a46.osso("Spine2", A), i, 1.4), o.anel(s, i, 0.3, 2.2, 0.4, { chao: true, fino: true }));
    R.scale.setScalar(Math.max(1e-3, h0(m, 10.9, 11.4) * (1 - S)));
    let q = Ue((m - 11.2) / 0.9, 0.7);
    _.visible = q > 0.01, _.position.set(0, ee(-2.6, 3.6, h0(m, 11.1, 12.2)) + 0.06 * Math.sin(h * 1.2), -3.1), _.scale.setScalar(2.75), _.rotation.z = -0.42 + 0.05 * Math.sin(h * 0.6), E.forEach((D, w) => {
      let C = Ue((m - D.t) / 0.35, 1.2);
      me(g, w, [D.x, -0.1, D.z], [-0.2, 0, D.g], C > 0.01 ? [1, D.h * C, 1] : 0);
    }), d -= b, d < 0 && !v && (d = 0.05, o.octas(a46.mundo((u() - 0.5) * 3, 0.08, e.z + (u() - 0.5) * 2), 1, ["#221a3c", i], { f: 0.8, g: -2, t: 0.11, d: 0.9, cima: 1 }), u() < 0.4 && o.nevoa(a46.mundo((u() - 0.5) * 4, 0.15, Math.min(-1, e.z - 0.6) - u() * 4), 1, { f: 0.4, r: 0.16, d: 1.3, sobe: 0.4, cor: "#4a3480" }));
  } };
} };
var uB = (a46, e) => e.z > 0.6 || e.y > 0.5 ? "#302e40" : "#1b1a26", iu = (a46, e) => e.z > 0.6 || e.y > 0.4 ? "#c6cfdb" : "#6d7689", jt0 = () => N0([-1, 1].flatMap((a46) => [Y(Fe(0.42, 3.7, 0.42, 0.06, 3), uB, { em: [a46 * 1.68, 1.85, 0] }), Y(Fe(0.6, 0.34, 0.6, 0.06, 5), iu, { em: [a46 * 1.68, 0.17, 0] }), Y(Fe(0.58, 0.24, 0.58, 0.05, 7), iu, { em: [a46 * 1.68, 3.62, 0] }), ...[0.9, 1.7, 2.5].map((e) => Y(new Ma(0.12), iu, { em: [a46 * 1.68, e, 0.22], escala: [0.7, 1.5, 0.5] })), Y(Fe(0.05, 2.5, 0.05, 0.01, 2), iu, { em: [a46 * 1.5, 1.8, 0.22] }), Y(Fe(0.05, 2.5, 0.05, 0.01, 2), iu, { em: [a46 * 1.86, 1.8, 0.22] })]), Y(Fe(4.1, 0.4, 0.5, 0.08, 9), uB, { em: [0, 3.94, 0] }), Y(Fe(4.3, 0.12, 0.6, 0.03, 11), iu, { em: [0, 4.2, 0] }), Y(Fe(3, 0.07, 0.56, 0.02, 11), iu, { em: [0, 3.76, 0] }), Array.from({ length: 8 }, (a46, e) => {
  let t = e % 2 ? 0.34 : 0.62;
  return Y(new Zn(0.085, t, 4), iu, { gira: [0, 0, -e * 45], em: [Math.sin(e / 8 * j0) * t / 2, 4.62 + Math.cos(e / 8 * j0) * t / 2, 0.05], aceso: 0.3 });
})), dB = { dur: 14.4, anda: [2.8, 9, 8.2], auge: 11.6, planos: [ye(0, "vulto", { de: [0.9, 0.5, -0.6], ate: [0.5, 0.45, -3.1], dura: 4.2, f: [34, 36] }), ye(4.2, "pes", { de: [1.4, 0.32, 2], ate: [1.25, 0.3, 1.6], dura: 1.6 }), ye(6.2, "alto", { com: 1, dura: 2.4, de: [2.3, 3.4, 3.5], ate: [2, 2.9, 3.6], olha: [0, 1.35, -0.6], para: [0, 1.4, -0.2], f: 46 }), ye(9.3, "rosto", { dura: 2.2, de: [0.3, -0.16, 1.95], ate: [-0.12, -0.18, 1.5] }), ye(11.6, "gigante", { dura: 2.8 })], cena(a46, e) {
  let { fx: t, p0: o, b: r } = a46, n = a46.estado("#c6cfdb", { topo: 5 }), s = a46.estado("#ffc65a", { topo: 5 }), i = d0();
  n.uBanho.value = 0.12, s.uBanho.value = 0.2, e.porta?.luz(0.06);
  let c = [-5.1, -3.2, -1.3], l = a46.malha(jt0(), { n: 3, u: n, larg: 0.022 }), A = 11, p = 0.33, u = a46.malha(Kf(), { n: 6 * A, u: n, larg: 0.045 }), d = a46.malha(x7(), { n: 3, u: s, larg: 0.03 }), f = [-1, -1, -1], x = new Re(), M = new Re(), R = d0(0, 1, 0), _ = d0(), E = Array.from({ length: 10 }, (q, D) => ({ x: (D % 2 ? 1 : -1) * (2.5 + 1.7 * f0(D + 2)), z: -6 + D * 0.72, y: 1.3 + 1.5 * f0(D + 8), f: f0(D) * j0 })), g = 17, m = 0.4, b = a46.malha(Kf(), { n: E.length * g, u: n, larg: 0.045 }), h = a46.malha(x7(), { n: E.length, u: s, larg: 0.03 }), v = a46.veu(new on(5.2, 40).rotateX(-Math.PI / 2), "#07060d", { soma: false, op: 0, ordem: 1 }), S = a46.veu(new no(0.985, 1, 64).rotateX(-Math.PI / 2), "#c6cfdb", { op: 0, ordem: 2 });
  v.position.set(0, 0.02, -1.4), S.position.set(0, 0.03, 0);
  let L = 0, T = 0;
  return { clima: { ceu: "#363a4e", nevoa: "#262937", luz: "#c3d0ea", sol: 0.66, hemi: "#7c839b", claro: 0.88 }, quando: [0.1, 1.2], resto: 0.7, pisa(q, D) {
    a46.som(D ? "pisao" : "pedra"), a46.treme(0.05), t.anel(q, "#c6cfdb", 0.1, 0.8, 0.45, { chao: true, lados: 40, fino: true });
  }, marcos: [[0.5, () => a46.som("subgrave")], [1.1, () => a46.som("trevas")], [1.8, () => {
    a46.som("correnteDesce");
  }], [10.6, () => a46.som("tecido_1")], [11.05, () => a46.som("tecido_2")], [12.4, () => a46.som("subgrave")], [13.6, () => {
    L = 1, a46.som("olho"), a46.som("negacao"), a46.som("elosPartem"), a46.treme(0.16), t.olhoDoVazio(r, 1.7, 0.3), r.acender(r.visual.energia, 1), t.anel(o, "#c6cfdb", 7, 0.3, 0.55, { chao: true, lados: 40, fino: true });
  }]], anda({ t: q, dt: D, relogio: w, fim: C }) {
    let z = L ? h0(q, 13.62, 13.98) : 0, P = Math.max(Ge(C), z), F = h0(q, 1.2, 2.6);
    n.uSome.value = Math.max(P, 1 - F), s.uSome.value = P, e.z < -3.4 && D && (T -= D) < 0 && (T = 0.62, t.olhoDoVazio(r, 0.8, 0.44)), c.forEach((U, I) => {
      me(l, I, [0, 0, U], null, 1), f[I] < 0 && q > 2.8 && e.z > U + 0.55 && (f[I] = q, a46.som("correnteDesce"));
      let B = f[I] < 0 ? 0 : q - f[I], V = Ge(B / 0.22);
      f[I] > 0 && B - D < 0.24 && B >= 0.24 && (a46.som("cadeado"), a46.treme(0.1), a46.mundo(0, 1.95, U, i), t.clarao(i, "#ffc65a", 0.9), t.estilhaca(i, 10, ["#ffc65a", "#c6cfdb"], { f: 3.4, g: 8, t: 0.08, d: 0.6 }));
      let G = 1 + 0.35 * Math.max(0, 1 - Math.abs(B - 0.26) / 0.1);
      me(d, I, [0, 1.95, U + 0.06], [0, Math.PI, 0.02 * Math.sin(w * 2 + I)], B > 0.16 ? 0.62 * G : 0);
      for (let [H, N] of [[0, 1], [1, -1]]) {
        _.set(-N * 2.9, -3.3, 0).normalize(), x.setFromUnitVectors(R, _);
        for (let k = 0; k < A; k++) {
          let K = k / (A - 1);
          me(u, (I * 2 + H) * A + k, [N * 1.45 * (1 - 2 * K), 3.6 - 3.3 * K, U], null, K <= V + 0.01 && V > 0 && Math.abs(K - 0.5) > 0.12 ? p * 1.35 : 0, M.setFromAxisAngle(R, k % 2 ? Math.PI / 2 : 0).premultiply(x));
        }
      }
    }), E.forEach((U, I) => {
      let B = 6 * (1 - Ue(h0(q, 1.7 + I * 0.12, 2.6 + I * 0.12), 0.7)), V = 0.05 * Math.sin(w * 1.1 + U.f);
      me(h, I, [U.x + V * -2, U.y + B, U.z], [0, w * 0.4 + U.f, V], 0.4);
      for (let G = 0; G < g; G++) me(b, I * g + G, [U.x + V * -2 * (1 - G / g), U.y + 0.36 + B + G * m * 0.76, U.z], [0, w * 0.4 + U.f + (G % 2 ? Math.PI / 2 : 0), V], m);
    }), v.material.opacity = 0.5 * F * (1 - Ge(C)), S.material.opacity = 0.8 * h0(q, 9, 9.6) * (1 - P), S.scale.setScalar(0.4 + 3.4 * Ie((q - 9) / 4));
  } };
} };
var hB = (a46, e) => e.y > 0.5 ? "#8a8187" : e.z > 0.5 ? "#5f5a66" : "#3f3b47", fB = (a46, e) => e.y > 0.5 ? "#6d7280" : "#33353f", kt0 = () => N0(Y(Fe(0.62, 0.2, 0.62, 0.05, 3), hB, { em: [0, 0.1, 0] }), Y(Fe(0.34, 0.66, 0.34, 0.05, 7, 0.01), hB, { em: [0, 0.52, 0] }), Y(new Kt(0.46, 0.2, 0.3, 8), fB, { em: [0, 0.98, 0] }), Y(new Kt(0.4, 0.4, 0.03, 8), "#ff8a1c", { em: [0, 1.13, 0], aceso: 1 }), [0, 1, 2, 3].map((a46) => Y(Fe(0.06, 0.24, 0.1, 0.015, a46), fB, { gira: [0, a46 * 90 + 45, 0], em: [Math.sin((a46 + 0.5) / 4 * j0) * 0.44, 1.12, Math.cos((a46 + 0.5) / 4 * j0) * 0.44] })), Y(Fe(0.06, 0.5, 0.02, 5e-3, 1), zn, { em: [0, 0.5, 0.175], aceso: 1 })), Xt0 = (a46, e) => N0(Y(we([...Array.from({ length: 6 }, (t, o) => {
  let r = o / 6 * j0 + e;
  return [Math.sin(r) * 0.36, 0.2 + 0.08 * f0(o + e), Math.cos(r) * 0.36];
}), [0.1, 0, 0], [-0.08, 0, 0.09], [0, 0, -0.1], [0.07 * e, 1, 0], [-0.17, 0.62, 0.05]]), a46, { aceso: 1, tom: 0.05 })), $t0 = d0(0, 1, 0), mB = { dur: 14.8, anda: [2.9, 9, 8.2], auge: 13.05, planos: [ye(0, "vulto", { de: [0.5, 2.3, 1.2], ate: [0.3, 0.75, -3.6], olha: [0, 1.5, -9], para: [0, 1.62, -7.6], dura: 3.4, f: [36, 34] }), ye(4.3, "pes", { de: [1.5, 0.5, 2.7], ate: [1.2, 0.42, 2.2], olha: [0, 0.42, 0], dura: 1.8, f: 40 }), ye(6.5, "frente", { de: [0.75, 0.5, 4.4], ate: [0.35, 0.5, 3.5], olha: [0, 1.2, 0], para: [0, 1.32, 0], dura: 2.6, f: 42 }), ye(9.4, "heroi", { de: [0.55, 1.2, 2.9], ate: [-0.2, 1.35, 2.3], olha: [0, 1.38, 0], para: [0.1, 1.5, 0], dura: 2, f: 40 }), ye(11.45, "heroi", { de: [-0.2, 1.35, 2.3], ate: [0.12, 1.5, 2], olha: [0.1, 1.5, 0], para: [0.08, 1.6, 0.1], dura: 0.9, f: 40 }), ye(12.95, "heroi", { de: [0.12, 1, 2.6], ate: [0.5, 2.3, 6], olha: [0, 1.45, 0], para: [0, 1.15, -0.6], dura: 1.7, f: [44, 48] })], cena(a46, e) {
  let { fx: t, p0: o, b: r } = a46, n = a46.estado(zn, { topo: 4 }), s = a46.estado(Qr, { topo: 4 }), i = d0(), c = d0(), l = NO(a46), A = Qf(a46, ["olhoE", "olhoD", "ombro", "pulso", "peito"]), p = { ceu: "#2c2a3c", nevoa: "#1b1a26", luz: "#b9bde0", sol: 0.4, hemi: "#5b5a78", claro: 0.62 }, u = { ceu: "#0d0c14", nevoa: "#08070c", luz: "#7f7da0", sol: 0.12, hemi: "#34324a", claro: 0.3 }, d = { ceu: "#8a5a4a", nevoa: "#4a2f2c", luz: "#ffc890", sol: 0.85, hemi: "#a07a72", claro: 0.9 }, f = { ...p }, x = new W0(), M = new W0();
  n.uBanho.value = 0.25, s.uBanho.value = 0, e.porta?.luz(0), l.luz.cabeca = 0;
  let R = [-5.4, -3.2, -1, 1.2].flatMap((P, F) => [-1, 1].map((U) => ({ x: U * (2.75 + 0.25 * F), z: P + 0.25 * U, chupa: 0, f: f0(F * 2 + U) * j0 }))), _ = a46.malha(kt0(), { n: R.length, u: n, larg: 0.018 }), E = [["#ff6a14", 1], [Qr, 0.68], [gc, 0.38]].map(([P, F], U) => ({ k: F, i: U, m: a46.malha(Xt0(P, U + 1), { n: R.length * 3, u: s, larg: 0, sombra: false }) })), g = a46.veus(M_().rotateX(-Math.PI / 2), "#ff7a1a", R.length, { op: 0.75, ordem: 1 });
  g.material.vertexColors = true;
  let m = [], b = (P, F, U, I, B, V) => {
    let G = U.map((K, W) => x_(K, [P, F], W * 3 + m.length)), H = G.map((K) => K.reduce((W, $, X) => W + (X ? Math.hypot($[0] - K[X - 1][0], $[1] - K[X - 1][1]) : 0), 0)), N = Math.max(...H), k = Np(a46, G.map((K, W) => ({ pts: K, de: N - H[W] })), V);
    k.u.uCauda.value = 1.5, m.push({ t: k, L: N, k: 0, dura: I, ao: B });
  }, h = 1, v = 1, S = 0, L = 0, T = 0, q = 0, D = null, w = ["mao", "pulso", "braco", "ombro"], C = (P) => {
    l.luz[P] = 2.4;
    let F = P === "ombro" ? "ombro" : P === "pulso" ? "pulso" : null;
    F && (A.h[F] = 0.5);
    let U = r.osso({ mao: "LeftHand", pulso: "LeftForeArm", braco: "LeftArm", ombro: "LeftArm" }[P], i);
    t.estilhaca(U, 8, Wc, { f: 1.8, g: 3, t: 0.05, d: 0.5, raio: 0.12 }), a46.som("nucleo_carga");
  }, z = (P = 5) => {
    let F = r.osso(["LeftForeArm", "LeftHand", "LeftArm"][Math.floor(Math.random() * 3)], i);
    t.estilhaca(F, P, [gc, Qr, zn], { f: 3.2, g: 9, t: 0.045, d: 0.45, alonga: 2.2, raio: 0.05 }), t.clarao(F, Qr, 0.3), a46.som("faisca");
  };
  return { clima: f, quando: [0, 0.7], resto: 0.8, pisa(P, F, U) {
    let [I, B] = H1(a46, P), V = R.map((N, k) => ({ i: k, d: Math.hypot(N.x - I, N.z - B - 1) })).sort((N, k) => N.d - k.d).slice(0, 2), G = V.map(({ i: N }) => [R[N].x - Math.sign(R[N].x) * 0.35, R[N].z]);
    for (let N = 0; N < 3; N++) {
      let k = (N + f0(U * 5 + N)) / 3 * j0, K = 1.3 + 0.7 * f0(U + N * 3);
      G.push([I + Math.sin(k) * K, B + Math.cos(k) * K]);
    }
    for (let { i: N } of V) R[N].chupa = 1;
    let H = U >= 2 && U % 2 === 0 ? w[U / 2 - 1] : null;
    b(I, B, G, 0.42, () => {
      t.clarao(a46.mundo(I, 0.06, B, c), zn, 0.35), H && C(H);
    }), a46.som("servo"), a46.treme(0.03);
  }, marcos: [[0.55, () => {
    T = 1, a46.som("nucleo_liga");
  }], [0.75, () => a46.som("subgrave")], [2.3, () => a46.som("servo")], [9.75, () => {
    S = 1, z(9), a46.som("servo"), a46.treme(0.04);
  }], [10, () => z(5)], [10.22, () => z(7)], [10.45, () => z(4)], [10.6, () => a46.som("servo")], [11.02, () => {
    S = 0;
    for (let P of w) l.luz[P] = 2.6;
    A.h.ombro = 0.7, A.h.pulso = 0.45, pA(r, "ombro", i), t.clarao(i, Qr, 0.7), t.estilhaca(i, 14, Wc, { f: 3.4, g: 4, t: 0.06, d: 0.5, alonga: 1.6, raio: 0.08 }), a46.som("nucleo_liga"), a46.treme(0.08);
  }], ...[11.72, 11.9, 12.08, 12.26].map((P) => [P, () => {
    a46.som("servo"), l.luz.mao = 1.7, r.osso("LeftHand", i), t.estilhaca(i, 3, [gc, Qr], { f: 1.3, g: 4, t: 0.035, d: 0.35, raio: 0.06 });
  }]), [12.02, () => {
    a46.som("suga"), b(0, 0, [...R.map((P) => [P.x - Math.sign(P.x) * 0.35, P.z]), ...Array.from({ length: 10 }, (P, F) => [Math.sin(F / 10 * j0 + 0.3) * (4 + 2 * f0(F)), Math.cos(F / 10 * j0 + 0.3) * (4 + 2 * f0(F))])], 0.42, null, { larg: 0.16 });
    for (let P of R) P.chupa = 1;
  }], [12.44, () => {
    v = 0, h = 0.05, L = -1, l.luz.peito = 2.6, A.h.peito = 0.7;
    for (let P of w) l.luz[P] = 2;
    a46.som("nucleo_carga"), a46.som("subgrave"), a46.treme(0.12), pA(r, "peito", i), t.clarao(i, Qr, 0.9);
  }], [13.05, () => {
    v = 1.15, h = 2.3, L = 1, D = Np(a46, e4([0, 0], 14, 7.5, 9, { de: 0.22, ate: j0 + 0.22 }), { larg: 0.17 });
    for (let P of [...w, "peito"]) l.luz[P] = 2.8;
    A.h.peito = 0.6, A.h.ombro = 0.55, e.porta?.luz(1);
    for (let P of ["nucleo_descarga", "explosao", "fornalha"]) a46.som(P);
    a46.treme(0.22), t.poeira(o, 14, 3.4), t.pedras(o, 12, ["#8b8178", "#6b635e"], { f: 3.6, cima: 1.8, t: 0.09, d: 0.8, g: 12, raio: 0.5 });
    for (let P of R) t.estilhaca(a46.mundo(P.x, 1.4, P.z, i), 12, Wc, { f: 2.6, g: -2.4, cima: 2.4, t: 0.08, d: 1.2, raio: 0.3 });
  }]], anda({ t: P, dt: F, relogio: U, fim: I }) {
    let B = Ge(I);
    n.uSome.value = s.uSome.value = B, h += (v - h) * (1 - Math.exp(-(v ? 1.6 : 14) * F));
    let V = L < 0 ? u : L > 0 ? d : p, G = 1 - Math.exp(-(L < 0 ? 16 : 5) * F);
    for (let K of ["ceu", "nevoa", "luz", "hemi"]) f[K] = "#" + x.set(f[K]).lerp(M.set(V[K]), G).getHexString();
    f.sol = ee(f.sol, V.sol, G), f.claro = ee(f.claro, V.claro, G), R.forEach((K, W) => {
      K.chupa = Math.max(0, K.chupa - F * 1.5);
      let $ = a46.mundo(K.x, 1, K.z, i).distanceTo(a46.cam.position), X = ee(0, 1, h0($, 2.5, 3.3)), J = h * (1 - 0.62 * K.chupa) * h0(P, 0.2 + 0.1 * W, 1.1 + 0.1 * W) * (1 - B);
      me(_, W, [K.x, 0, K.z], [0, -Math.sign(K.x) * Math.PI / 2, 0], X), me(g, W, [K.x, 0.022, K.z], null, X * (0.6 + 2 * Math.min(1.3, J))), c.set(a46.cam.position.x - i.x, 0, a46.cam.position.z - i.z).normalize().applyAxisAngle($t0, -a46.base.rotation.y);
      for (let { m: n0, k: g0, i: a0 } of E) for (let p0 of [0, 1, 2]) {
        let Q = U * (8 + 2.3 * p0) + K.f + a0 * 0.7 + p0 * 2.4, r0 = 0.45 + 0.5 * Math.min(1.5, J), o0 = (0.12 + 0.72 * J) * g0 * [1.15, 0.72, 0.56][p0] * (0.84 + 0.18 * Math.sin(Q) + 0.1 * Math.sin(Q * 1.7)), c0 = [0.72, 0.5, 0.42][p0] * g0 * r0, l0 = [0, 0.2, -0.21][p0] * r0;
        me(n0, W * 3 + p0, [K.x + l0 * c.z + c.x * 0.15 * a0, 1.13, K.z - l0 * c.x + c.z * 0.15 * a0], [0.14 * Math.sin(Q * 0.6), p0 * 2 + K.f + 0.5 * Math.sin(Q * 0.3), 0.14 * Math.cos(Q * 0.5) - l0 * 0.7], X && J > 0.03 ? [c0, o0, c0] : 0);
      }
    });
    for (let K = m.length - 1; K >= 0; K--) {
      let W = m[K];
      if (W.k += F / W.dura, W.t.u.uT.value = U, W.t.u.uFrente.value = W.L * Ge(Ie(W.k)) * 0.999 + (W.k > 1 ? (W.k - 1) * 3 : 0), W.k >= 1 && !W.foi && (W.foi = true, W.ao?.()), W.t.u.uForca.value = 1 - h0(W.k, 1, 1.7), W.t.u.uSulco.value = 0.75 * (1 - h0(W.k, 1.4, 2.4)), W.k > 2.4) {
        for (let $ of [W.t.luz, W.t.sulco]) $.removeFromParent(), $.material.dispose();
        W.t.luz.geometry.dispose(), m.splice(K, 1);
      }
    }
    D && (D.u.uT.value = U, D.u.uFrente.value = 9 * Ge((P - 13.05) / 0.7) + 1e-3, D.u.uForca.value = (1.15 - 0.45 * h0(P, 13.5, 14.4)) * (1 - B), D.u.uSulco.value = 0.75 * (1 - B));
    let H = l.luz;
    for (let K of [...w, "peito"]) H[K] > 0 && (H[K] += (1 - H[K]) * (1 - Math.exp(-3.4 * F)));
    if (S && F) {
      (q -= F) < 0 && (q = 0.04 + 0.1 * Math.random(), S = 0.1 + 0.9 * Math.random() ** 2);
      for (let K of w) H[K] = S * (0.5 + 0.7 * Math.random());
    }
    let N = T ? P < 0.95 ? Math.sin(P * 61) > 0.1 ? 0.9 : 0.15 : 1 : 0;
    H.cabeca = N;
    let k = r.cor.breu.value;
    if (A.h.olhoE = A.h.olhoD = N * (0.06 + 0.07 * k + 6e-3 * Math.sin(U * 13)) * (1 - B), A.h.ombro += ((H.ombro > 0.05 ? 0.24 * H.ombro : 0) - A.h.ombro) * (1 - Math.exp(-4 * F)), A.h.pulso += ((H.pulso > 0.05 ? 0.16 * H.pulso : 0) - A.h.pulso) * (1 - Math.exp(-4 * F)), A.h.peito += ((H.peito > 0.05 ? 0.26 * H.peito : 0) - A.h.peito) * (1 - Math.exp(-3 * F)), I) for (let K in A.h) A.h[K] *= 1 - B;
    if (l.passo(0.08 * (L < 0 ? 2 : 1) * (1 - B)), A.passo(), I) {
      I > 0.6 && l.volta();
      return;
    }
    if (F && T && Math.random() < 0.3 && (pA(r, Math.random() < 0.5 ? "olhoE" : "olhoD", i), t.estilhaca(i, 1, [Qr, zn], { f: 0.35, g: -0.7, t: 0.018, d: 0.6, raio: 0.05 })), F && h > 0.3 && Math.random() < 0.35) {
      let K = R[Math.floor(Math.random() * R.length)];
      t.estilhaca(a46.mundo(K.x, 1.4, K.z, i), 1, Wc, { f: 0.5, g: -1.4, cima: 1, t: 0.05, d: 1.1, raio: 0.2 });
    }
  } };
} };
// Crimson eclipse. One procedural texture, shared across both players.
let haloTex19;
function halo19(){
 if(haloTex19)return haloTex19;
 const c=document.createElement("canvas");c.width=c.height=512;
 const g=c.getContext("2d"),tau=Math.PI*2;
 g.translate(256,256);
 const circle=(r,color,width=0)=>{
  g.beginPath();g.arc(0,0,r,0,tau);
  if(width){g.strokeStyle=color;g.lineWidth=width;g.stroke()}
  else {g.fillStyle=color;g.fill()}
 },gradient=(...stops)=>{const s=g.createRadialGradient(0,0,0,0,0,255);for(let [d,h] of stops)s.addColorStop(d,h);return s},
 diamond=(y,w,h,r,color)=>{g.save();g.translate(0,y);g.beginPath();g.moveTo(0,-h);g.lineTo(w,0);g.lineTo(0,r);g.lineTo(-w,0);g.closePath();g.fillStyle=color;g.fill();g.restore()};
 circle(255,gradient([0,'#18021c'],[.47,'#31011d'],[.60,'#950422'],[.637,'#ff1b31'],[.66,'#ff321e88'],[.79,'#fd10363a'],[1,'#ff002200']));
 for(let i=0;i<128;i++){let n=.5+.5*Math.cos(i*39);diamond(-164,1+n*3,9+33*n,3,'#ff4a2859');g.rotate(tau/128)}
 circle(163,'#ff8b51',4);circle(160,'#fff7bf',2);circle(157,'#fd2148',2);
 circle(181,'#ff5863b9',1.5);circle(192,'#ffb1518f',1);
 for(let i=0;i<32;i++){
   let major=i%8===0,mid=i%4===0;
   if(mid){diamond(-181,13,major?53:26,18,'#4a0520');diamond(-181,9,major?48:22,15,'#ffb861');diamond(-181,6,major?26:16,13,'#ab0b2f');diamond(-181,2.4,8,7,'#fff4ab')}
   else diamond(-181,3,7,7,'#ffb367');
   g.rotate(tau/32)
 }
 haloTex19=new mi(c);haloTex19.colorSpace='srgb';return haloTex19
}
// Folded membrane with pointed ribs, dark spurs and a jointed shoulder.
function mantle19(parent,side){
 const pivot=new Te();parent.add(pivot);
 pivot.scale.x=side;
 if(bMeshCache.has('corte19')){bShape(pivot,'corte19',[]);return pivot}
 const tri=[],poly=(h,...v)=>tri.push([h,...v]),lerp=(a,b,f)=>a.map((x,i)=>x+(b[i]-x)*f);
 let a=[.09,0,0],b=[.65,.51,-.19],c=[1.43,1.16,-.1],d=[2.19,1.05,-.29],e=[2.94,.67,-.64],top=[1.5,1.64,-.03],
 tips=[e,[2.39,-.38,-.61],[1.57,-.79,-.36],[.91,-.87,-.15],[.24,-.46,-.13]];
 function line(u,v,s,t,h,z){
   const dx=v[0]-u[0],dy=v[1]-u[1],l=Math.hypot(dx,dy)||1;
   let offset=(p,k)=>[p[0]-dy*k/l,p[1]+dx*k/l,p[2]+z];
   poly(h,offset(u,s),offset(v,t),offset(v,-t),offset(u,-s))
 }
 for(let j=0;j<4;j++){
   let p=tips[j],q=tips[j+1],c1=lerp(p,q,.5),o=lerp(c,c1,.57);
   o[2]-=.17;
   let edges=[p];
   for(let k=1;k<6;k++){
     let f=k/6,pt=lerp(p,q,f),mid=lerp(pt,c,.235*Math.sin(f*Math.PI));
     mid[2]-=.085*Math.sin(f*Math.PI);edges.push(mid)
   }
   edges.push(q);
   poly('#55031b',c,p,o);poly('#200618',c,o,q);
   for(let k=0;k<6;k++){
      let u=edges[k],v=edges[k+1],x=lerp(u,o,.18),y=lerp(v,o,.18);
      poly(k<3?'#9c0727':'#630521',o,x,y);
      poly(k<3?'#dc1035':'#ae0a32',x,u,v,y);
      line(u,v,.022,.021,'#120519',.008)
   }
   line(c,p,.047,.011,'#080615',.03);line(c,p,.015,.003,'#ff3540',.045);
   line(lerp(c,p,.66),lerp(c,p,1.08),.047,0,'#11071a',.05)
 }
 poly('#3e0922',c,b,tips[4]);poly('#870828',b,a,tips[4]);poly('#b30d31',c,e,d);
 for(let [u,v] of [[a,b],[b,c],[c,d],[d,e],[c,top],[c,tips[4]]]){
  line(u,v,.092,v===top||v===e?.001:.059,'#0c0718',.057);
  line(u,v,.039,v===top||v===e?.001:.02,'#61203d',.069);
  line(u,v,.011,.002,'#ff9a6a',.078)
 }
 poly('#17081b',[1.19,1.15,.05],[1.46,1.43,.06],[1.64,1.17,.04],[1.42,.89,.03]);
 poly('#ffa253',[1.28,1.16,.09],[1.46,1.34,.09],[1.56,1.17,.09],[1.42,.98,.1]);
 poly('#f30a37',[1.35,1.16,.11],[1.45,1.28,.11],[1.51,1.17,.11],[1.42,1.05,.11]);
 bShape(pivot,'corte19',tri);return pivot
}
const lua19={
 dur:9.22,anda:[0,1.1,0],auge:5.65,flutua:true,
 planos:[
 ye(0,"portao",{de:[2.32,1.1,4.68],ate:[.71,1.14,3.55],olha:[0,2.55,-3.45],para:[0,2.62,-3.32],dura:2.67,f:[48,40]}),
 ye(2.65,"heroi",{de:[-.48,2.06,1.21],ate:[-.78,2.11,.81],olha:[0,1.88,-2.43],para:[0,1.84,-2.32],dura:.93,f:[40,36],leva:.75}),
 ye(3.51,"heroi",{de:[2.47,1.22,4.79],ate:[2.21,.58,4.23],olha:[0,2.62,-1.7],para:[0,1.71,-.19],dura:1.24,f:[47,51],leva:.52}),
 ye(4.54,"heroi",{de:[1.1,.37,3.54],ate:[.38,.42,3.09],olha:[0,1.07,.13],para:[0,1.24,.1],dura:.99,f:[46,39],leva:.44}),
 ye(5.57,"heroi",{de:[.19,.83,5.57],ate:[-.67,.81,5.28],olha:[0,1.52,0],para:[0,1.56,0],dura:1.20,f:[46,42],leva:.59}),
 ye(7.12,"heroi",{de:[-1.03,1.71,2.78],ate:[-.53,1.87,2.38],olha:[0,1.84,.08],para:[0,1.89,.1],dura:1.1,f:[39,32],leva:.78}),
 ye(8.32,"heroi",{de:[1.59,1.31,3.12],ate:[2.18,.97,3.91],olha:[0,1.63,.25],para:[0,1.21,.19],dura:1.14,f:[42,45],leva:.5})],
 cena(ctx,seq){
   const {T,fx,b,lut,base}=ctx,pi=Math.PI,tau=pi*2,root=b.raiz,
   ease=(t,a,z)=>bEase((t-a)/(z-a)),saturate=x=>Math.min(1,Math.max(0,x)),
   size0=root.scale.clone(),back=new Te(),anchor=de(),offset=de(),
   disc=ctx.veu(new T.PlaneGeometry(1,1),"#ffffff",{onde:base,map:halo19(),op:0,soma:false,toneMapped:false,ordem:1}),
   bats=Array.from({length:12},()=>bWing(base)),sides=[-1,1],
   wings=sides.map(s=>mantle19(back,s)),[jaw,...bells]=lut.buf.flex[0];
   ctx.raiz.add(back);back.visible=false;seq.porta?.luz(.09);
   const reset=()=>{root.rotation.z=0;root.scale.copy(size0);if(jaw)jaw.rotation.x=0;for(const k of bells)if(k)k.rotation.z=0};
   const costas21=Object.values(b.pecas.costas||{}).filter(x=>x.mostra).flatMap(x=>x.nos);
   ctx.limpa(()=>{reset();back.removeFromParent();for(let obj of costas21)obj.visible=true});
   const red="#ff2645",paper=["#fd1632","#ffbc55","#8f0c29","#190420"];
   const sparkle=(height,z,n,force)=>fx.centelhas(ctx.mundo(0,height,z),n,paper,{f:force,g:2.8,t:.064,d:.61,raio:.46,alonga:2.65});
   const loop=(p,s,v)=>fx.anel(p,red,.24,s,v,{chao:true});
   const wingPos=(t)=>{
      b.osso("Spine2",anchor);
      offset.set(0,.075,-.19).applyQuaternion(root.quaternion);
      back.position.copy(anchor).add(offset);
      back.quaternion.copy(root.quaternion);
      const k=ease(t,2.13,2.72)*(1-ease(t,6.66,7.13)),big=ease(t,5.19,5.74)*(1-ease(t,6.53,6.95)),
       fan=ease(t,2.37,3.20)*(1-ease(t,3.27,3.86)),sweep=ease(t,4.02,4.30)*(1-ease(t,4.27,4.70));
      back.visible=k>.004;
      back.scale.setScalar(k*(.57+.33*fan+.24*sweep+.49*big));
      for(let i=0;i<2;i++){
        let s=sides[i],v=wings[i],f=fan+.58*sweep+big;
        v.rotation.order='YXZ';
        v.rotation.y=s*(1.03-.96*f+.09*Math.sin(6*t+i*.41));
        v.rotation.z=s*(.18-.13*f+.13*Math.sin(t*5.3)+.21*sweep);
        v.rotation.x=-.19+.14*Math.sin(t*4.6);
      }
   };
   // Short ribbons follow the actual wrist arcs, with a time-based fade.
   const wisps=["RightHand","LeftHand"].map(bone=>{
     let samples=[],tmp=de();
     const path=(width,which,color)=>{
        const geo=new T.BufferGeometry(),buf=new T.BufferAttribute(new Float32Array(20*6),3),ids=[];
        for(let i=0;i<38;i+=2)ids.push(i,i+1,i+2,i+2,i+1,i+3);
        geo.setAttribute("position",buf);geo.setIndex(ids);geo.setDrawRange(0,0);
        const mesh=ctx.veu(geo,color,{onde:ctx.raiz,op:0,soma:which,ordem:which?6:5});
        return (t,scale)=>{
          let n=samples.length;mesh.visible=n>1&&scale>0;if(!mesh.visible)return;
          mesh.material.opacity=(which?.92:.86)*scale;
          for(let i=0;i<n;i++){
            let a=samples[i],k=(1-(t-a.t)/.235)*width;
            buf.setXYZ(2*i,a.x-k*a.u,a.y-k*a.v,a.z);
            buf.setXYZ(2*i+1,a.x+k*a.u,a.y+k*a.v,a.z)
          }
          buf.needsUpdate=true;geo.setDrawRange(0,(n-1)*6)
        }
     };
     const edge=path(.071,false,"#bf062d"),shine=path(.020,true,"#ff9d56");
     return t=>{
        while(samples.length&&(samples.length>=20||samples[0].t<t-.235))samples.shift();
        if(t>3.4&&t<4.47&&(!samples.length||samples[samples.length-1].t<t-.011)){
          let p=b.osso(bone,tmp),u=p.x-lut.p.x,v=p.y-lut.p.y-1.08,len=Math.hypot(u,v)||1;
          samples.push({x:p.x,y:p.y,z:p.z,t,u:u/len,v:v/len})
        }
        let k=ease(t,3.41,3.62)*(1-ease(t,4.42,4.69));
        edge(t,k);shine(t,k)
     }
   });

   function swarm(t){
     for(let j=0;j<bats.length;j++){
       let m=bats[j],s=j%2?1:-1,phase=j*2.4;
       if(t<3.6){
         let u=ease(t,.25+.063*j,2.66+.03*j),a=phase+u*5.9,r=3.28-2.98*u+.23*Math.cos(phase+t*6);
         m.position.set(Math.cos(a)*r,2.86+Math.sin(a)*r*.77,-3.18+Math.sin(a+.78)*.79+u*.65);
         m.rotation.set(-.21,Math.sin(a)*.7,-.64*Math.cos(a),"YXZ");
         let power=(.64+.21*(j%3))*ease(t,.25+j*.069,1.39+j*.044)*(1-ease(t,2.18+j*.023,2.86+j*.015));
         if(power>.01)bFlap(m,t*24+phase,power);else m.visible=false
       }else if(t>6.42&&t<8.32){
         let u=saturate((t-6.42-(j%6)*.068)/1.34),a=j*.77+u*2.2;
         const y=1.55+.78*Math.sin(phase+u*2.65);
         m.position.set(s*((1.07+.73*Math.cos(a))*(1-u)+.84+u*(1.44+.8*Math.cos(phase))),y+u*(.48+.24*(j%4)),-.46+u*(4+.8*(j%3)));
         m.rotation.set(-.16-.38*u,s*.53,s*.47*Math.cos(a),"YXZ");
         let power=(.72+.19*(j%3))*ease(u,0,.21)*(1-ease(u,.52,1));
         if(power>.01)bFlap(m,t*24+phase,power);else m.visible=false
       }else m.visible=false
     }
   }
   return {
    clima:{ceu:"#3e142e",nevoa:"#391228",luz:"#ffd6bf",sol:.96,hemi:"#9881a3",claro:.69},quando:[0,1.57],resto:.32,
    move(v,t){
      const turn=ease(t,3.34,4.41),roll=(1-turn)*(pi+.064*Math.sin(4*t)),
        open=ease(t,2.02,2.56),drop=saturate((t-3.37)/1.10);
      v.visivel=t>2.024;v.breu=(1-ease(t,2.17,2.92))*.95;
      root.rotation.z=roll;root.scale.copy(size0).multiplyScalar(.025+.975*open);
      let pivotY=3.10+.10*Math.sin(4*t)*(1-drop)+1.60*drop-3.60*drop*drop;
      v.alto=drop>=1?0:Math.max(0,pivotY-1.10*Math.cos(roll)*open);
      v.z=-2.51*(1-ease(t,3.28,4.51))+.08*Math.sin(drop*pi);
      v.lado=Math.sin(roll)*1.12*open;
      if(t>=8.9)reset()
    },
    marcos:[
      [.34,()=>{ctx.som("nevoa");ctx.som("lancaVeu")}],
      [1.58,()=>{ctx.som("susto");sparkle(2.95,-2.3,16,4.2)}],
      [2.29,()=>{ctx.som("subgrave");sparkle(2.90,-2.5,22,4.1);ctx.treme(.065)}],
      [3.39,()=>ctx.som("esquiva")],
      [4.47,()=>{ctx.som("queda");ctx.som("trava");ctx.treme(.16);fx.soloRubro(ctx.p0);fx.poeira(ctx.p0,10,3);loop(ctx.p0,3.35,.52);sparkle(.17,0,21,4.5)}],
      [5.56,()=>{ctx.som("ventao");ctx.som("shing");ctx.treme(.085);sparkle(1.64,-.43,29,5);loop(ctx.p0,2.56,.62)}],
      [6.7,()=>{ctx.som("nevoa");ctx.som("esquiva");sparkle(1.87,-.44,16,5.3)}],
      [8.21,()=>ctx.som("corte")]],
    anda({t,vivo}){
      if(!vivo){back.visible=base.visible=false;return}
      const u=ease(t,.23,1.85),fall=ease(t,3.54,4.78),burst=ease(t,5.28,5.72)*(1-ease(t,5.73,6.41));
      disc.position.set(0,3.05-.90*fall,-3.88+.60*fall);
      disc.rotation.z=t*.17;
      disc.scale.setScalar((.13+5.89*u)*(1-.33*fall)+burst*.65);
      disc.material.opacity=u*(1-ease(t,6.27,7.61));
      disc.visible=disc.material.opacity>.005;
      swarm(t);wingPos(t);for(let obj of costas21)obj.visible=t>6.79;for(let w of wisps)w(t);
      let grin=ease(t,5.44,5.82)*(1-ease(t,6.38,6.83))+.56*ease(t,7.32,7.59)*(1-ease(t,7.92,8.17));
      if(jaw)jaw.rotation.x=grin*(.24+.12*Math.sin(t*26));
      for(let j=0;j<bells.length;j++)if(bells[j])bells[j].rotation.z=(j<2?.052:.131)*(Math.sin(7*t+j*1.5)*(1+grin)+Math.sin(t*15)*2.5*(ease(t,3.45,4.1)-ease(t,4.52,5.2)));
    }
   }
 }
};

var gB = { bufo:lua19, original: VI, espantalho: tB, bruto: HI, behemoth: nB, septico: GI, peste: sB, vanguarda: NI, imperial: jI, automato: kI, cronos: $I, laminar: YI, lord: KI, lobisomem: QI, anubis: JI, trovao: eB, arauto: lB, sombra: aB, chamas: rB, eclipse: AB, almas: pB, vael: dB, kaelen: mB };
var Oo = (a46 = 0, e = 0, t = 0) => new s0(a46, e, t), K1 = Aa.clamp, n8 = (a46) => Oo(Math.sin(a46), 0, Math.cos(a46)), $1 = Oo(), Y1 = Oo(), vA = [1.02, -0.5], Yt0 = 0.42, s8 = [0.62, 0.5, -1.9], bB = (a46) => {
  let e = a46.acao?.laco;
  return e && a46.tAcao > e[1] ? e[0] + (a46.tAcao - e[0]) % (e[1] - e[0]) : a46.tAcao;
}, Z7 = (a46) => (a46 = K1(a46, 0, 1), a46 * a46 * (3 - 2 * a46)), AE = (a46) => Math.atan2(Math.sin(a46), Math.cos(a46)), vB = { colo: [0.2, 1.02], ombro: [-0.78, 0.66] }, Kt0 = { colo: [0.75, 0.75], braco: [-0.9, 0.6], ombro: [-1.05, 0.3] }, J7 = class extends g5 {
  constructor(e, t, { fx: o, som: r }) {
    super(e, t), Object.assign(this, { fx: o, som: r, modo: "segue", espera: 0, tIdeia: 2, tBrasa: 0, mira: Oo(), lado: 1 });
  }
  junto(e) {
    let t = n8(e.dir);
    this.modo = "segue", this.gesto = null, this.lado = 1, this.poe(e.p.x + t.z * vA[0] + t.x * vA[1], e.p.z - t.x * vA[0] + t.z * vA[1], e.dir), this.empe = false, this.forca = 0, this.espera = 1.5, this.chamaDe = 1, this.cena = null, this.solta();
  }
  avanca(e, t) {
    return this.modo !== "segue" || this.cena ? false : (this.modo = "avanca", this.preso = 0, this.alvoR = e, this.bate = t, this.som("gatoBufa", { p: this.pos }), true);
  }
  colhe(e, t, o, r, n) {
    let s = e.dir;
    this.modo = "colhe", this.solta(), this.gesto = null, this.alvo = this.salto = null, this.virar=null,this.arco = { c: e.p.clone().setY(0), f: s, raio: t, dura: o, t: 0, varre: r, fim: n, de: this.pos.clone() }, this.som("gatoMia", { p: this.pos });
  }
  pisoteia(e, t, o) {
    this.solta(), this.modo = "pisa", this.gesto = this.alvo = this.salto = null, this.pisao = { alvo: t, hora: o, t: 0 }, this.empe = false, this.som("gatoMia", { p: this.pos });
  }
  passoPisa(e, t) {
    let o = this.pisao, r = o.alvo(), n = o.hora - o.t;
    if (o.t += e, this.olho = null, t.tDano > 0 || t.voa || t.morto) {
      this.modo = "segue", this.pisao = null;
      return;
    }
    if (o.t >= o.hora) {
      if (o.bateu || (o.bateu = true, this.salto = null, this.pos.set(r.x, r.y, r.z), this.faz("arrepia", 0.5), this.som("gatoBufa", { p: this.pos }), this.fx.patada?.(r.clone(), $1.set(0, -1, 0))), o.t < o.hora + 0.3) {
        this.pos.lerp(r, 0.5), this.corre = 0;
        return;
      }
      let i = n8(t.dir), c = this.chao(t, i, vA, Oo());
      this.pisao = null, this.gesto = null, this.modo = "segue", this.pula(c.x, c.z, { alto: 0.7, ate: 0, dur: 0.46, agacha: 0.04 });
      return;
    }
    if (this.salto) {
      this.salto.x = r.x, this.salto.z = r.z, this.salto.ate = r.y;
      return;
    }
    let s = Math.hypot(r.x - this.pos.x, r.z - this.pos.z);
    if (n <= 0.36) {
      this.alvo = null, this.pula(r.x, r.z, { alto: 0.95, ate: r.y, dur: Math.max(0.1, n - 0.04), agacha: 0.04 });
      return;
    }
    s > 1.15 ? this.ir(r.x, r.z, K1((s - 1.1) / Math.max(0.1, n - 0.36) * 1.2, 2, 9), { perto: 1.1 }) : (this.alvo && this.para(Math.atan2(r.x - this.pos.x, r.z - this.pos.z)), this.virar = Math.atan2(r.x - this.pos.x, r.z - this.pos.z));
  }
  get livre() {
    return this.modo === "segue" && !this.cena && !this.em;
  }
  passo(e, t) {
    let o = t.b, r = t.rival, n = Math.min(e, 0.05);
    if (this.raiz.visible = !!this.sozinho || o.raiz.visible || !t.morto && (t.tDash > 0 || t.sumiu > 0), !this.raiz.visible) {
      this.modo !== "segue" && (this.modo = "segue");
      return;
    }
    if (this.sozinho) return this.vitrine(t, e, n);
    let s = r && !r.fora && r.b.raiz.visible && t.foco, i = n8(t.dir);
    this.espera = Math.max(0, this.espera - n);
    let c = s ? K1((r.pavor || 0) / 5, 0, 1) : 0;
    if (this.forca = (this.forca || 0) + ((this.cena?.forca ?? c) - (this.forca || 0)) * Math.min(1, n * 4), t.b.estopa && (t.b.estopa.querAba = this.em === "ombro" ? 0.62 : 0), !this.em && (this.inclina[0] || this.inclina[1]) && (this.inclina = this.inclina.map((l) => Math.abs(l) < 4e-3 ? 0 : l * Math.exp(-12 * n))), this.cena) {
      this.em && this.solta(), this.cena.passo?.(this, n), this.vive(e), this.brasas(n);
      return;
    }
    this.modo === "avanca" ? this.passoAvanca(n, t, i) : this.modo === "colhe" ? this.passoColhe(n, t) : this.modo === "pisa" ? this.passoPisa(n, t) : t.morto ? this.em ? this.desce(t, i) : (this.posa && !this.salto && this.solta(), this.vela(t)) : this.segue(n, t, i, s), this.vive(e), this.brasas(n);
  }
  vitrine(e, t, o) {
    (this.em || this.posa || this.alvo || this.salto || this.modo !== "segue" || Math.hypot(this.pos.x - e.p.x, this.pos.z - e.p.z) > 0.01) && (this.solta(), this.modo = "segue", this.gesto = null, this.poe(e.p.x, e.p.z, e.dir)), this.dir = e.dir, this.virar = null, this.olho = null, this.forca = 0, this.empe = this.sozinho === "empe", this.tIdeia -= o, this.tIdeia <= 0 && !this.gesto && !this.empe && (this.tIdeia = 5 + Math.random() * 4, this.faz(["lambe", "boceja", "mia"][Math.floor(Math.random() * 3)])), this.vive(t), this.brasas(o);
  }
  segue(e, t, o, r) {
    let n = Math.hypot(t.v.x, t.v.z), s = t.rival;
    if (r) {
      let f = s.p.clone().sub(t.p), x = f.x * o.z - f.z * o.x;
    }
    let i = this.pedida(t);
    if (i) return this[i[0]](e, t, o, i[1]);
    if (this.em) return this.desce(t, o);
    this.posa && (this.posa = null, this.corre = 0, this.roca = this.testa = 0), this.volta = null;
    let c = this.lado;
    this.mira.set(t.p.x + (o.z * vA[0] * c + o.x * (vA[1] - (r ? 0.35 : 0))), 0, t.p.z + (-o.x * vA[0] * c + o.z * (vA[1] - (r ? 0.35 : 0))));
    let l = t.b.acao?.afaga, A = bB(t.b);
    if (l && A > l[0] - 0.7 && A < l[1]) return this.noColo(t, o, A - l[0]);
    this.noAfago = false;
    let p = t.chegada ? 30 : 13.5, u = Math.hypot(this.mira.x, this.mira.z);
    u > p && this.mira.multiplyScalar(p / u);
    let d = $1.copy(this.mira).sub(this.pos).setY(0).length();
    if (this.olho = r ? this.olhaPara ??= () => t.rival.b.osso("Spine2", Oo()) : this.olhaDono ??= () => t.b.osso("Head", Oo()), r ? this.olhaDono = null : this.olhaPara = null, !this.salto) {
      if (d > 7) return this.junto(t);
      if (d > (this.alvo ? 0.12 : Yt0 + (n > 0.4 ? 0 : 0.28))) {
        let f = K1(Math.max(n * 1.08, 0.7) + d * 1.5, 0.9, 7.4);
        this.alvo ? Object.assign(this.alvo, { x: this.mira.x, z: this.mira.z, v: f, dir: t.dir }) : this.ir(this.mira.x, this.mira.z, f, { dir: t.dir, perto: 0.1 }), this.tIdeia = Math.max(this.tIdeia, 1.6);
        return;
      }
      if (this.alvo ? this.para(t.dir) : this.virar == null && Math.abs(Math.atan2(Math.sin(t.dir - this.dir), Math.cos(t.dir - this.dir))) > 0.5 && (this.virar = t.dir), this.empe = r && t.acao && !/^(pose|gesto)/.test(t.acao), this.tIdeia -= e, t.tDano > 0 || t.tonto > 0 || t.voa ? this.assustou || (this.assustou = true, Math.random() < 0.5 && (this.faz("arrepia", 1.2), this.som("gatoBufa", { p: this.pos }))) : this.assustou = false, this.tIdeia <= 0 && !this.gesto && !this.vel) {
        this.tIdeia = (r ? 5 : 3.4) + Math.random() * 4;
        let f = r ? ["mia", "coca"] : ["lambe", "ronrona", "mia", "boceja", "coca"], x = f[Math.floor(Math.random() * f.length)];
        this.faz(x), x === "mia" ? this.som("gatoMia", { p: this.pos }) : x === "ronrona" && this.som("gatoRonrona", { p: this.pos });
      }
    }
  }
  noColo(e, t, o) {
    this.mira.set(e.p.x + t.z * s8[0] + t.x * s8[1], 0, e.p.z - t.x * s8[0] + t.z * s8[1]);
    let r = $1.copy(this.mira).sub(this.pos).setY(0).length(), n = e.dir + s8[2];
    if (this.olho = this.olhaDono ??= () => e.b.osso("Head", Oo()), this.empe = false, !this.salto) {
      if (!this.noAfago && r > 0.1) {
        let s = K1(r * 3.2, 0.9, 5);
        this.alvo ? Object.assign(this.alvo, { x: this.mira.x, z: this.mira.z, v: s, dir: n }) : this.ir(this.mira.x, this.mira.z, s, { dir: n, perto: 0.06 });
        return;
      }
      this.alvo && this.para(n), this.noAfago = true, o > 0 && !this.gesto && !this.vel && (this.faz("ronrona"), this.som("gatoRonrona", { p: this.pos })), this.tIdeia = 2;
    }
  }
  pedida(e) {
    let t = e.b, o = t.acao;
    if (!o?.gato || t.saindo) return null;
    let r = bB(t), n = o.gato.find(([s, i]) => r > s && r < i);
    return n ? [n[2], r - n[0]] : null;
  }
  solta() {
    this.em = this.posa = this.volta = null, this.inclina = [0, 0], this.corre = this.roca = this.testa = 0;
  }
  chao(e, t, [o, r], n) {
    return n.set(e.p.x + t.z * o + t.x * r, 0, e.p.z - t.x * o + t.z * r);
  }
  apoio(e, t) {
    let o = e.b, r = o.raiz.rotation.y;
    if (t === "ombro") return { p: o.osso("RightArm", Oo()).add(Oo(Math.sin(r) * 0.03 - Math.cos(r) * 0.02, 0.045, Math.cos(r) * 0.03 + Math.sin(r) * 0.02)), dir: r + 0.16, x: 0.06, z: 0 };
    let n = t === "colo" ? "Left" : "Right", s = o.osso(n + "ForeArm", Oo()), i = o.osso(n + "Hand", Oo()), c = i.clone().sub(s), l = Math.hypot(c.x, c.z), A = t === "colo", p = Math.atan2(c.x, c.z);
    return { p: s.lerp(i, A ? 0.5 : 0.62).add(Oo(Math.sin(r) * (A ? 0.05 : 0), A ? 0.055 : 0.06, Math.cos(r) * (A ? 0.05 : 0))), dir: A ? p + AE(r - 1.15 - p) * 0.7 : p, x: A ? 0 : -K1(Math.atan2(c.y, l), -0.4, 0.4), z: 0 };
  }
  sobe(e, t, o, r) {
    let n = this.apoio(e, t);
    this.vaiPara = t, this.pula(n.p.x, n.p.z, { ate: n.p.y, alto: Math.max(0, n.p.y - this.pos.y) + (t === "ombro" ? 0.1 : 0.16), dur: o, agacha: r, ao: () => {
      this.em = t, this.vaiPara = null, this.tEm = 0, this.deEm = { p: this.pos.clone(), dir: this.dir, x: this.inclina[0], z: this.inclina[1] }, this.virar = null;
    } }), this.em = null;
  }
  segura(e, t) {
    if (this.salto) {
      if (this.vaiPara) {
        let s = this.apoio(e, this.vaiPara), i = this.salto;
        i.x = s.p.x, i.z = s.p.z, i.ate = s.p.y, i.t > i.dur * 0.45 && (this.virar = s.dir, this.posa = this.vaiPara === "colo" ? "colo" : "ombro");
      }
      return "ar";
    }
    if (!this.em) return null;
    let o = this.apoio(e, this.em), r = this.deEm;
    this.tEm += t;
    let n = Z7(this.tEm / 0.34);
    return this.pos.lerpVectors(r.p, o.p, n), this.dir = r.dir + AE(o.dir - r.dir) * n, this.inclina = [r.x + (o.x - r.x) * n, r.z + (o.z - r.z) * n], this.virar = null, this.vel = 0, this.em;
  }
  posta(e, t, o, r, n) {
    let s = this.chao(e, t, vB[o], this.mira), i = $1.copy(this.pos).sub(e.p), c = i.x * t.z - i.z * t.x, l = i.x * t.x + i.z * t.z, A = s;
    l < 0.5 && Math.sign(c) !== Math.sign(vB[o][0]) ? A = this.chao(e, t, [Math.sign(c) * 0.85, 0.95], Y1) : l < 0.3 && o === "colo" && (A = this.chao(e, t, [Math.max(0.8, c), 0.7], Y1));
    let p = Math.hypot(A.x - this.pos.x, A.z - this.pos.z), u = Math.hypot(s.x - this.pos.x, s.z - this.pos.z), d = K1(u / Math.max(0.12, n - r) * 1.25, 1.2, 6), f = Math.atan2(e.p.x - s.x, e.p.z - s.z);
    return u < 0.16 ? (this.alvo && this.para(f), r >= n) : (this.alvo ? Object.assign(this.alvo, { x: A.x, z: A.z, v: d, dir: f }) : p > 0.02 && this.ir(A.x, A.z, d, { dir: f, perto: 0.05 }), false);
  }
  colo(e, t, o, r) {
    this.empe = true, this.tIdeia = 2.5;
    let n = t.rival, s = n && !n.fora && n.b.raiz.visible, i = this.segura(t, e);
    if (this.olho = i !== "colo" ? this.olhaDono ??= () => t.b.osso("Head", Oo()) : s ? () => n.b.osso("Head", Oo()) : () => t.b.osso("Head", Oo()).add(n8(t.b.raiz.rotation.y).multiplyScalar(6)).setY(t.p.y + 1.7), i !== "ar") {
      if (i === "colo") {
        this.posa = "colo", this.mimo = Z7((this.tEm - 0.4) / 0.5), this.tEm > 0.5 && !this.ronca && (this.ronca = true, this.som("gatoRonrona", { p: this.pos }));
        return;
      }
      this.ronca = false, this.posta(t, o, "colo", r, 0.85) && (this.som("gatoMia", { p: this.pos }), this.sobe(t, "colo", 0.4, 0.14));
    }
  }
  ombro(e, t, o, r) {
    this.empe = true, this.tIdeia = 2.5;
    let n = this.segura(t, e);
    if (this.olho = n === "ombro" ? null : this.olhaDono ??= () => t.b.osso("Head", Oo()), n !== "ar") {
      if (n === "ombro") {
        this.posa = "ombro", this.tEm > 0.3 && !this.ronca && (this.ronca = true, this.som("gatoRonrona", { p: this.pos }));
        return;
      }
      if (n === "braco") {
        this.tEm > 0.16 && this.sobe(t, "ombro", 0.3, 0.1);
        return;
      }
      this.ronca = false, this.posta(t, o, "ombro", r, 0.85) && (this.som("gatoMia", { p: this.pos }), this.sobe(t, "braco", 0.32, 0.12));
    }
  }
  perna(e, t, o, r) {
    if (this.tIdeia = 2.5, this.olho = null, this.em || this.salto) {
      this.em && this.desce(t, o);
      return;
    }
    let n = t.b, s = n.osso("LeftLeg", Oo()).lerp(n.osso("LeftFoot", Oo()), 0.6).sub(t.p), i = n.osso("RightLeg", Oo()).lerp(n.osso("RightFoot", Oo()), 0.6).sub(t.p), c = (h) => h.x * o.z - h.z * o.x, l = (h) => h.x * o.x + h.z * o.z, A = (c(s) + c(i)) / 2, p = Math.max(0.3, Math.abs(c(s) - c(i)) / 2 + 0.235), u = 0.62, d = (l(s) + l(i)) / 2 - 0.16, f = (h) => this.chao(t, o, [A + p * Math.cos(h), d + u * Math.sin(h)], Y1);
    if (!this.volta) {
      f(1.15);
      let h = Math.hypot(Y1.x - this.pos.x, Y1.z - this.pos.z);
      if (h < 0.12 || r > 2 && h < 0.5) this.volta = { g: 1.15, v: Math.max(0.4, this.vel) }, this.alvo = null, this.som("gatoRonrona", { p: this.pos });
      else {
        let v = K1(h * 2.6, 0.8, 4);
        this.alvo ? Object.assign(this.alvo, { x: Y1.x, z: Y1.z, v, dir: null }) : this.ir(Y1.x, Y1.z, v, { perto: 0.05 });
        return;
      }
    }
    let x = this.volta, M = Math.abs(Math.cos(x.g)), R = Z7((M - 0.45) / 0.4), _ = 1.02 - 0.42 * R;
    x.v += (_ - x.v) * Math.min(1, e * 6), x.g -= x.v * e / Math.hypot(p * Math.sin(x.g), u * Math.cos(x.g));
    let E = x.g, g = f(E), m = p * Math.sin(E), b = -u * Math.cos(E);
    this.pos.x += (g.x - this.pos.x) * Math.min(1, e * 16), this.pos.z += (g.z - this.pos.z) * Math.min(1, e * 16), this.dir += AE(Math.atan2(o.z * m + o.x * b, -o.x * m + o.z * b) - this.dir) * Math.min(1, e * 12), this.corre = x.v, this.alvo = null, this.posa = "perna", this.ladoPerna = 1, this.roca = R, this.testa += (Z7((Math.abs(Math.cos(E + 0.55)) - 0.8) / 0.2) - (this.testa ||= 0)) * Math.min(1, e * 9);
  }
  desce(e, t) {
    if (this.salto && !this.vaiPara) return;
    let o = this.em || "colo", r = e.tDano > 0 || e.tonto > 0 || e.voa || e.morto, n = this.chao(e, t, Kt0[o], Oo());
    this.posa = null, this.em = this.vaiPara = null, this.lado = o === "colo" ? 1 : -1, r && this.som("gatoBufa", { p: this.pos }), this.pula(n.x, n.z, { ate: 0, alto: r ? 0.4 : 0.14, dur: r ? 0.38 : 0.44, agacha: r ? 0.01 : 0.1, ao: () => {
      r && this.faz("arrepia", 1.3);
    } });
  }
  vela(e) {
    let t = e.b.osso("LeftArm", Y1).setY(0), o = $1.copy(t).sub(this.pos).setY(0).length();
    if (this.olho = this.olhaCaido ??= () => e.b.osso("Head", Oo()), o > 0.85) {
      this.alvo ? Object.assign(this.alvo, { x: t.x, z: t.z }) : this.ir(t.x, t.z, 4.4, { perto: 0.72 });
      return;
    }
    this.alvo && this.para(Math.atan2(t.x - this.pos.x, t.z - this.pos.z)), !this.gesto && !this.vel && (this.faz(Math.random() < 0.7 ? "ronrona" : "mia"), this.som("gatoMia", { p: this.pos }));
  }
  passoAvanca(e, t, o) {
    let r = this.alvoR, n = $1.copy(r.p).sub(this.pos).setY(0), s = n.length();
    if (this.preso += e, this.volta_) {
      this.salto || (this.volta_ = false, this.modo = "segue", this.tIdeia = 2);
      return;
    }
    if (r.morto || r.fora || this.preso > 1.7 || t.morto) {
      this.modo = "segue";
      return;
    }
    if (this.olho = this.olhaPara ??= () => r.b.osso("Spine2", Oo()), this.salto) return;
    if (s > 1.75 + r.nat.raio * 0.4) {
      this.ir(r.p.x, r.p.z, 8.2, { perto: 0.1 });
      return;
    }
    n.normalize();
    let i = r.nat.raio * 0.62, c = r.p.x - n.x * i, l = r.p.z - n.z * i, A = r.p.y + 0.86;
    this.som("gatoBufa", { p: this.pos }), this.pula(c, l, { alto: 1.02, ate: A, dur: 0.26, agacha: 0.07, ao: () => {
      let p = this.pos.clone().add(Oo(0, 0.42, 0));
      this.fx.patada?.(p, n);
      let u = this.bate?.(p, n), d = n8(t.dir), f = this.lado, x = t.p.clone().addScaledVector(d, -0.2).add(Oo(d.z * 1.15 * f, 0, -d.x * 1.15 * f)), M = x.sub(this.pos).setY(0), R = Math.min(M.length(), 2.6);
      M.normalize(), this.volta_ = true, this.pula(this.pos.x + M.x * R, this.pos.z + M.z * R, { alto: 1.15, ate: 0, dur: 0.44, agacha: 0.02, ao: () => {
        this.volta_ = false, this.modo = "segue";
      } });
    } });
  }
  passoColhe(e, t) {
    let o = this.arco;
    o.t += e;
    let r = 0.16, n = K1((o.t - r) / o.dura, 0, 1), s = this.lado, i = o.f + s * (1.25 - 2.5 * (n * n * (3 - 2 * n))), c = Y1.copy(o.c).add(Oo(Math.sin(i) * o.raio, 0, Math.cos(i) * o.raio)), l = K1(o.t / r, 0, 1);
    $1.lerpVectors(o.de, c, l);
    let A = $1.x - this.pos.x, p = $1.z - this.pos.z, u = Math.hypot(A, p) / Math.max(e, 1e-3);
    if (this.alvo = null, Math.hypot(A, p) > 1e-4) {
      let d = Math.atan2(A, p);
      this.dir += Math.atan2(Math.sin(d - this.dir), Math.cos(d - this.dir)) * Math.min(1, e * 26);
    }
    const leap=4*l*(1-l),bend=Math.sin(Math.PI*n);
    this.inclina[0]=.24*(2*l-1)*leap+.09*Math.sin(n*4*Math.PI)*bend;
    this.inclina[1]=s*.29*bend;
    this.pos.set($1.x, (1-l)*o.de.y+.40*leap+.145*Math.sin(n*2*Math.PI)**2,$1.z), this.corre = Math.min(9, u), o.t > r && o.varre?.(this.pos.clone(), n), (n >= 1 || t.morto) && (this.pos.y = 0, this.corre = 0, this.modo = "segue", this.lado = -s, this.arco = null, o.fim?.());
  }
  brasas(e) {
    this.tBrasa -= e * (1 + 5 * K1(this.vel / 5, 0, 1) + 3 * (this.forca || 0)), !(this.tBrasa > 0) && (this.tBrasa = 0.34, this.fx.faguilha?.(this.onde(Math.random() < 0.5 ? "Cauda6" : "Lombo", Oo()), this.vel > 2.6 || this.modo !== "segue" ? 2 : 1));
  }
};
