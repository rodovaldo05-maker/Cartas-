var c00 = d0(0, 1, 0), Vf = ["#6b696f", "#55535a", "#838187", "#45434b"], l00 = {}, UF = (a46, e) => l00[a46] ??= e(), r7 = (a46) => UF("laje" + a46, () => N0(Y(Fe(1, 0.2, 1, 0.09, a46 + 2, 0.13), (e, t) => t.y > 0.5 ? ["#50535f", "#494c58"][a46 % 2] : t.y < -0.5 ? "#22242c" : "#353842", { em: [0, -0.1, -0.5] }), Y(ht(0.2, a46 + 5, [1.3, 0.7, 1]), "#30323c", { em: [a46 % 2 ? 0.2 : -0.18, -0.24, -0.62] })));
function HF({ cena: a46, nasce: e, luz: t, veu: o, estilhaca: r, pedras: n, clarao: s, racha: i, fx: c }) {
  let l = () => ["#fff0d0", "#ffc65a", "#ff7a1a"].map(c.tinta), A = d0(), p = () => UF("fendas", () => {
    let d = [], f = [];
    for (let M = 0; M < 13; M++) {
      let R = (M + 0.5 * f0(M)) / 13 * j0, _ = 0.03, E = 0.72 + 0.28 * f0(M * 3);
      for (let g = 0; _ < E; g++) {
        let m = 0.03 * (1 - _ / E) + 4e-3, b = d.length / 3, h = Math.sin(R), v = Math.cos(R);
        d.push(h * _ - v * m, 0, v * _ + h * m, h * _ + v * m, 0, v * _ - h * m), g && f.push(b - 2, b - 1, b, b, b - 1, b + 1), _ += 0.09, R += (f0(M * 7 + g) - 0.5) * 0.34;
      }
    }
    let x = new ue();
    return x.setAttribute("position", new Z0(d, 3)), x.setIndex(f), x;
  });
  function u(d, f) {
    let x = [0, 1].map((M) => {
      let R = Math.ceil(d.length / 2), _ = new xt(r7(M), Zo(f), R), E = new xt(r7(M), zr(f, 0.03), R);
      _.castShadow = true;
      for (let g of [_, E]) {
        g.frustumCulled = false;
        for (let m = 0; m < R; m++) me(g, m, A, null, 0);
      }
      return [_, E];
    });
    return { M: x, passo(M, R) {
      d.forEach((_, E) => {
        let g = M - _.t, m = g < 0 ? 0 : g < 0.07 ? 1.12 * Ge(g / 0.07) : 1 - Ge((g - 0.07 - R) / 0.34), b = _.r + _.l * 0.5;
        for (let h of x[E % 2]) me(h, E >> 1, [Math.sin(_.a) * b, 0.05 * m - 0.03, Math.cos(_.a) * b], [0.95 * _.h * m, _.a + 0.6 * (f0(E * 29) - 0.5), 0.22 * (f0(E * 23) - 0.5) * m], m > 0.02 ? [_.l * (0.85 + 0.4 * _.i), _.l, _.l] : 0);
      });
    } };
  }
  return { impactoDoTita(d, f, x) {
    let M = l();
    n(d, x ? 9 : 4, Vf, { f: x ? 6.5 : 4.5, t: x ? 0.14 : 0.1, dir: f, d: 0.65, g: 14 }), c.centelhas(d, x ? 13 : 6, [...M, "#d5d9e0"], { f: x ? 9.5 : 7, t: 0.12, dir: f, d: 0.34, g: 9, alonga: 1.5 }), x && r(d, 9, ["#c2ad93", "#a8957f", "#e6d8c4"], { f: 5, g: 1.4, t: 0.2, d: 0.5, dir: f, raio: 0.2 });
  }, impactoSismico(d, f, x, M) {
    let R = new Te(), _ = ga(l()[2], { topo: 2.4 }), E = [], g = f / x + 0.95;
    _.uBanho.value = 0.02, R.position.set(d.x, 0, d.z), R.rotation.y = Math.random() * j0;
    for (let L = 0.95, T = 0; L < f; L += 0.66, T++) {
      let q = Math.round(j0 * L / (0.95 + 0.05 * L));
      for (let D = 0; D < q; D++) f0(D * 5 + T * 17) > 0.12 && E.push({ a: (D + 0.5 * (T % 2) + 0.3 * f0(D + T * 9)) / q * j0, r: L + 0.42 * (f0(D * 3 + T) - 0.5), h: (0.85 - 0.42 * L / f) * (0.45 + 0.85 * f0(D * 7 + T)), l: 0.6 + 0.34 * f0(D * 11 + T), i: f0(D * 13 + T), t: L / x });
    }
    let m = u(E, _), b = new k0(p(), o({ color: "#17141a", side: Tt })), h = new k0(p(), t({ color: l()[1], side: Tt }));
    b.position.y = 0.032, h.position.y = 0.042, b.renderOrder = 2, h.renderOrder = 3, h.scale.set(0.98, 1, 0.98), R.add(...m.M.flat(), b, h);
    let v = false, S = 0;
    e(R, g, (L, T) => {
      let q = L * g, D = Math.min(f, q * x), w = 1 - Ie((q - g + 0.45) / 0.45);
      m.passo(q, 0.1);
      let C = Math.max(0.02, Math.min(1, q * x / f * 1.15)) * f;
      if (b.scale.set(C, 1, C), h.scale.set(C * 0.98, 1, C * 0.98), b.material.opacity = 0.85 * w, h.material.opacity = w * (1 - 0.7 * Ie((q - 0.2) / 0.5)), !(!T || q * x > f + 0.4)) {
        for (S += T * 60; S > 1; S--) {
          let z = Math.random() * j0;
          A.set(d.x + Math.sin(z) * D, 0.14, d.z + Math.cos(z) * D), r(A, 2, ["#c2ad93", "#a8957f", "#8a7a6a"], { f: 2.6, g: 1.6, t: 0.2, d: 0.6, cima: 1, dir: d0(Math.sin(z), 0.5, Math.cos(z)), raio: 0.3 }), Math.random() < 0.5 && n(A, 1, Vf, { f: 4, cima: 2.6, t: 0.1, d: 0.7, g: 14 });
        }
        v || (v = !!M(D));
      }
    }), s(d0(d.x, 0.35, d.z), l()[1], 1.9), c.cratera(d, 1.75, l()[1]), i(d0(d.x, 0.02, d.z), 1.7, l()[2]), n(d0(d.x, 0.15, d.z), 22, Vf, { f: 7, cima: 4, t: 0.17, d: 0.95, g: 15, raio: 0.4 }), c.centelhas(d0(d.x, 0.2, d.z), 20, l(), { f: 9, t: 0.12, cima: 3, d: 0.45, g: 11, alonga: 1.5, raio: 0.25 });
  }, surgeOColosso(d, f) {
    let x = d.raiz.position, M = l(), R = ga(M[2], { topo: 2.4 }), _ = new Te(), E = Array.from({ length: 11 }, (m, b) => {
      let h = f0(b * 7);
      return { a: (b + 0.9 * f0(b)) / 11 * j0, r: f * (0.3 + 0.36 * f0(b * 3)), h: 0.22 + 0.5 * h * h, l: 0.4 + 0.45 * f0(b * 5), i: f0(b * 11), t: 0.07 * f0(b * 13) };
    }), g = u(E, R);
    R.uBanho.value = 0.02, _.position.set(x.x, 0, x.z), _.add(...g.M.flat()), e(_, 0.7, (m) => g.passo(m * 0.7, 0.14)), _.rotation.y = Math.random() * j0, s(d0(x.x, x.y + 1.5, x.z), M[1], 2.2), c.cratera(x, f * 0.62, M[1]), i(d0(x.x, 0.02, x.z), f * 0.6, M[2]), n(d0(x.x, 0.1, x.z), 18, Vf, { f: 6, cima: 3.4, t: 0.15, d: 0.85, g: 14, raio: 0.7 }), c.poeira(x, 22, 5);
    for (let m of ["LeftArm", "LeftForeArm", "LeftHand"]) d.osso(m, A), c.centelhas(A, 9, [...M, "#ffffff"], { f: 6.5, t: 0.11, d: 0.4, g: 8, alonga: 1.5, raio: 0.15 });
  }, desfazOColosso(d, f) {
    let x = d.raiz.position, M = d0(x.x, x.y + 1.3, x.z);
    s(M, f[1], 1.2), c.vapor(M, c00, 9, { f: 2.4, r: 0.13, d: 0.6, abre: 0.9, atrito: 2.6, raio: 0.4, cor: ["#8f8a88", "#a9a4a0", "#77726f"] }), c.centelhas(M, 24, f, { f: 5, t: 0.1, d: 0.45, g: 9, raio: 0.5 }), n(M, 9, Vf, { f: 2.4, t: 0.1, d: 0.7, g: 14, raio: 0.5 }), c.poeira(x, 12, 3);
  }, passadaPesada(d, f) {
    c.poeira(d, f ? 5 : 2, f ? 2.8 : 1.7), f && n(d0(d.x, 0.05, d.z), 2, Vf, { f: 2.2, cima: 1.8, t: 0.06, d: 0.45, g: 13, raio: 0.15 });
  }, amostraSismo: () => {
    let d = ga("#ffc65a");
    return [new xt(r7(0), Zo(d), 1), new xt(r7(0), zr(d, 0.03), 1)];
  } };
}
var z5 = d0(0, 1, 0), A00 = ["#8f8b98", "#737080", "#a5a1ac", "#5b5864"], Bp = (a46, e) => a46 + Math.random() * (e - a46), GL = [["LeftArm", 0.2, 0.13], ["LeftArm", 0.08, 0.08], ["RightArm", 0.12, 0.12], ["RightForeArm", 0, 0.09], ["RightHand", 0, 0.08], ["Hips", -0.55, 0.13], ["LeftFoot", -0.02, 0.13], ["RightFoot", -0.02, 0.13]], AA = 15, p00 = [["Head", null, 0.16, 3], ["Spine2", "Spine", 0.24, 5], ["Hips", "Spine", 0.22, 3], ["LeftArm", "LeftForeArm", 0.12, 2], ["RightArm", "RightForeArm", 0.12, 2], ["LeftForeArm", "LeftHand", 0.1, 2], ["RightForeArm", "RightHand", 0.1, 2], ["LeftUpLeg", "LeftLeg", 0.14, 3], ["RightUpLeg", "RightLeg", 0.14, 3], ["LeftLeg", "LeftFoot", 0.1, 2], ["RightLeg", "RightFoot", 0.1, 2]], GF = (() => {
  let a46 = [[-0.7, 0], [-0.5, 0.1], [-0.2, 0.2], [0.1, 0.27], [0.36, 0.22], [0.52, 0]], e = 6, t = [], o = [], r = d0(), n = d0(), s = d0(), i = (c, l) => {
    let A = a46[c][1] * (1 + 0.2 * Math.sin(l * 2.6 + c * 1.7)), p = l / e * j0 + c * 0.5, u = a46[c][0] * 4.2;
    return [a46[c][0], Math.cos(p) * A + 0.17 * Math.sin(u), Math.sin(p) * A * 0.8 + 0.1 * Math.cos(u * 0.8)];
  };
  for (let c = 0; c < a46.length - 1; c++) for (let l = 0; l < e; l++) {
    let A = [i(c, l), i(c + 1, l), i(c, l + 1), i(c, l + 1), i(c + 1, l), i(c + 1, l + 1)];
    for (let p = 0; p < 6; p += 3) {
      r.set(...A[p]), n.set(...A[p + 1]).sub(r), s.set(...A[p + 2]).sub(r);
      let u = n.cross(s).lengthSq() > 1e-9 ? n.normalize().y : 0, d = u > 0.35 ? 1.12 : u > -0.35 ? 0.92 : 0.74;
      for (let f = 0; f < 3; f++) t.push(...A[p + f]), o.push(d, d, d);
    }
  }
  return new ue().setAttribute("position", new Z0(t, 3)).setAttribute("color", new Z0(o, 3));
})(), WL = (() => {
  let e = [], t = [], o = Array.from({ length: 23 }, (n, s) => {
    let i = s / 22, c = Math.sin(Math.PI * Math.min(1, i * 1.02)) ** 0.55;
    return [i, 0.1 * (f0(s * 7) - 0.5), c * (0.34 + 0.66 * f0(s * 3 + 1)) * (s % 2 ? 0.62 : 1)];
  });
  for (let n of [0, j0 / 6, j0 / 3]) {
    let s = Math.cos(n), i = Math.sin(n), c = e.length / 3;
    o.forEach(([l, A, p], u) => {
      for (let d of [1, -1]) {
        let f = A + d * p;
        e.push(f * i, f * s, l);
      }
      if (u < 22) {
        let d = c + u * 2;
        t.push(d, d + 2, d + 1, d + 1, d + 2, d + 3);
      }
    });
  }
  let r = new ue();
  return r.setAttribute("position", new Z0(e, 3)), r.setIndex(t), r;
})();
function WF({ cena: a46, camera: e, nasce: t, luz: o, veu: r, estilhaca: n, clarao: s, racha: i, lua: c, fx: l }) {
  let A = () => ["#fff0d0", "#ffc65a", "#ff7a1a"].map(l.tinta), p = d0(), u = d0(), d = new qe(), f = new Re(), x = new Re(), M = d0(), R = d0(1), _ = new W0(), E = new qe().makeScale(0, 0, 0), g = 170, m = new xt(GF, new it({ vertexColors: true, transparent: true, opacity: 0.55, depthWrite: false, fog: false }), g), b = new xt(GF, new it({ color: "#1d1b24", side: Pt, transparent: true, opacity: 0.22, depthWrite: false, fog: false }), g), h = Array.from({ length: g }, () => ({ p: d0(), v: d0(), vida: 0, d: 1, r: 1, a: 0, w: 0, sobe: 0, atrito: 2, curva: 0 })), v = 0;
  for (let V of [m, b]) {
    V.frustumCulled = false;
    for (let G = 0; G < g; G++) V.setMatrixAt(G, E);
    a46.add(V);
  }
  for (let V = 0; V < g; V++) m.setColorAt(V, _.set("#ffffff"));
  m.renderOrder = 3, b.renderOrder = 2;
  function S(V, G, { f: H = 0.8, r: N = 0.2, d: k = 0.8, raio: K = 0.08, dir: W = z5, abre: $ = 0.35, sobe: X = 0.5, atrito: J = 1.8, curva: n0 = 2.4, cores: g0 = A00 } = {}) {
    for (let a0 = 0; a0 < G; a0++) {
      let p0 = v = (v + 1) % g, Q = h[p0];
      Q.v.randomDirection().multiplyScalar($).add(W).multiplyScalar(H * Bp(0.55, 1.25)), Q.p.randomDirection().multiplyScalar(K * Math.random()).add(V), Q.vida = Q.d = k * Bp(0.65, 1.3), Q.r = N * Bp(0.6, 1.35), Q.a = Math.random() * j0, Q.w = Bp(-1.6, 1.6), Q.sobe = X, Q.atrito = J, Q.curva = n0 * Bp(-1, 1), m.setColorAt(p0, _.set(g0[Math.random() * g0.length | 0])), m.instanceColor.needsUpdate = true;
    }
  }
  function L(V) {
    let G = false;
    h.forEach((H, N) => {
      if (H.vida <= 0) return;
      G = true, H.vida -= V, H.v.multiplyScalar(Math.exp(-H.atrito * V)), H.v.y += H.sobe * V, H.v.applyAxisAngle(z5, H.curva * V), H.p.addScaledVector(H.v, V), H.p.y < 0.05 && (H.p.y = 0.05), H.a += H.w * V;
      let k = 1 - Math.max(0, H.vida / H.d), K = H.vida <= 0 ? 0 : H.r * Math.min(1, 0.35 + k * 4) * (1 + 0.5 * k), W = Math.max(0, 1 - k) ** 0.7, $ = H.v.length();
      f.setFromUnitVectors(R, $ > 0.02 ? p.copy(H.v).divideScalar($) : z5).multiply(x.setFromAxisAngle(R, H.a));
      let X = K * (1.05 + Math.min(0.75, $ * 0.22));
      m.setMatrixAt(N, d.compose(H.p, f, M.set(X, K * W, K * W))), b.setMatrixAt(N, d.compose(H.p, f, M.set(K ? X + 0.03 : 0, K ? K * W + 0.035 : 0, K ? K * W + 0.035 : 0)));
    }), G && (m.instanceMatrix.needsUpdate = b.instanceMatrix.needsUpdate = true);
  }
  let T = /* @__PURE__ */ new Map(), q = d0(), D = d0(), w = d0();
  function C(V) {
    let G = T.get(V);
    if (G) return G;
    let H = GL.length, N = [];
    for (let K = 0; K < H; K++) for (let W = 0; W < AA - 1; W++) {
      let $ = (K * AA + W) * 2;
      N.push($, $ + 1, $ + 2, $ + 1, $ + 3, $ + 2);
    }
    let k = (K, W, $) => {
      let X = new ue();
      X.setAttribute("position", new et(new Float32Array(H * AA * 6), 3)), X.setIndex(N);
      let J = new k0(X, new it({ color: K, transparent: true, opacity: W, depthWrite: false, side: Tt, fog: false }));
      return J.frustumCulled = false, J.renderOrder = $, J.visible = false, a46.add(J), J;
    };
    return G = { b: V, vivo: 0, forca: 0, t: 0, solta: 0, camadas: [[k("#3f3d48", 0.5, 2), 1, 0], [k("#918e9b", 0.6, 3), 0.55, 0.16]], fitas: GL.map((K, W) => ({ s: W * 2.37, p: Array.from({ length: AA }, () => ({ p: d0(), a: 9 })) })) }, T.set(V, G), G;
  }
  function z(V) {
    for (let G of T.values()) {
      if (G.vivo <= 0 && G.forca <= 0) continue;
      G.vivo -= V, G.vivo <= 0 && (G.forca = Math.max(0, G.forca - V * 3)), G.t += V, G.solta += V;
      let H = G.solta > 0.065;
      H && (G.solta = 0), G.fitas.forEach((N, k) => {
        let [K, W, $] = GL[k], X = N.p;
        if (H && X.unshift(X.pop()), G.vivo > 0 && (G.b.osso(K, X[0].p), X[0].p.y = Math.max(0.06, X[0].p.y + W), X[0].a = 0, X[1].a > 8)) for (let J of X) J.p.copy(X[0].p), J.a = 0;
        for (let J = 1; J < AA; J++) {
          let n0 = X[J], g0 = G.t * 2.6 + N.s - J * 0.62, a0 = 0.25 + 1.5 * Math.min(1, n0.a);
          n0.a += V, n0.p.y += (0.62 + 0.25 * Math.sin(N.s)) * V * (0.5 + n0.a), n0.p.x += Math.sin(g0) * 0.42 * a0 * V, n0.p.z += Math.cos(g0 * 0.83 + N.s) * 0.42 * a0 * V, q.copy(n0.p).sub(X[J - 1].p);
          let p0 = q.length();
          p0 > 0.11 && n0.p.copy(X[J - 1].p).addScaledVector(q, 0.11 / p0);
        }
        for (let [J, n0, g0] of G.camadas) {
          let a0 = J.geometry.attributes.position;
          for (let p0 = 0; p0 < AA; p0++) {
            let Q = (k * AA + p0) * 2, r0 = p0 / (AA - 1), o0 = X[p0].p;
            q.copy(X[Math.min(AA - 1, p0 + 1)].p).sub(X[Math.max(0, p0 - 1)].p), w.crossVectors(q, D.copy(e.position).sub(o0));
            let c0 = w.length(), l0 = Math.max(0, (r0 - g0) / (1 - g0)), y0 = c0 > 1e-6 && X[p0].a < 8 ? $ * n0 * G.forca * Math.sin(Math.PI * Math.min(1, l0 * 0.92 + 0.08)) ** 0.8 * (1 - 0.45 * r0) * (0.78 + 0.32 * Math.sin(p0 * 1.9 + N.s + G.t * 1.3)) * (l0 > 0 || !g0 ? 1 : 0) : 0;
            w.multiplyScalar(c0 > 1e-6 ? y0 / c0 : 0), a0.setXYZ(Q, o0.x + w.x, o0.y + w.y, o0.z + w.z), a0.setXYZ(Q + 1, o0.x - w.x, o0.y - w.y, o0.z - w.z);
          }
          a0.needsUpdate = true, J.visible = G.forca > 0.01;
        }
      });
    }
  }
  let P = () => {
    for (let V of T.values()) {
      V.vivo = V.forca = 0;
      for (let G of V.fitas) for (let H of G.p) H.a = 9;
      for (let [G] of V.camadas) G.visible = false;
    }
  }, F = () => {
    for (let V of h) V.vida = Math.min(V.vida, 1e-3);
    L(0.01), P();
  }, U = (V, G) => {
    for (let [H, N, k, K] of p00) V.osso(H, p), N ? V.osso(N, u) : u.copy(p).add(d0(0, 0.2, 0)), G(p.clone().lerp(u, 0.5), k, K);
  }, I = () => ["#77747f", A()[2]], B = {};
  return { fiapos: S, passoFiapos(V) {
    L(V), z(V);
  }, limpaFiapos: F, luasDaFase() {
    let V = l.tinta;
    return B[V("#ff7a1e")] ??= [c(2.55, 0.3, "#2c2a33", "#96929f", { dentes: 0.62, fora: V("#ffb04a") }), c(2.2, 0.05, V("#ff5a14"), V("#fff0d0"), { dentes: 0.5 })];
  }, impactoDaFase(V, G, H) {
    let N = A();
    S(V, H ? 9 : 5, { f: H ? 4.6 : 3.4, r: H ? 0.24 : 0.17, d: 0.5, dir: G, abre: 0.6, atrito: 3.4, sobe: 0.4 }), l.centelhas(V, H ? 14 : 7, [...N, "#ffffff"], { f: H ? 9 : 7, t: 0.1, dir: G, d: 0.34, g: 8, alonga: 1.8 }), H && l.brasas(V, 5, { f: 2.4, d: 0.8, t: 0.05 });
  }, sopraNoChao(V, G) {
    for (let H = 0; H < 14; H++) {
      let N = H * 0.449 + Bp(-0.15, 0.15);
      S(d0(V.x + Math.sin(N) * 0.3, 0.12, V.z + Math.cos(N) * 0.3), 1, { f: G * 2.6, r: 0.27, d: 0.55, raio: 0.05, dir: d0(Math.sin(N), 0.06, Math.cos(N)), abre: 0.12, sobe: 0.3, atrito: 3.4 });
    }
    l.brasas(d0(V.x, 0.15, V.z), 6, { f: 2, d: 0.7, t: 0.045 });
  }, respiraFumaca(V, G, H, N = 1) {
    let k = C(V);
    k.vivo = 0.12, k.forca += (H - k.forca) * Math.min(1, G * 6);
    let K = A();
    if (Math.random() < G * 15 * N) {
      V.osso("LeftForeArm", p), V.osso("LeftHand", u);
      let W = p.clone().lerp(u, Bp(0.05, 0.95));
      l.chama(W, 1, { f: 0.9, dir: z5, abre: 0.25, t: 0.085, d: 0.3, raio: 0.05 });
    }
    Math.random() < G * 5 * N && (V.osso("LeftHand", p), l.brasas(p.clone(), 1, { f: 0.8, d: 1, t: 0.035 })), Math.random() < G * 2.2 * H && (V.osso("LeftArm", p), n(p.clone(), 1, K, { f: 0.7, g: -1.2, t: 0.04, d: 0.9, raio: 0.3 }));
  }, someNaFase(V) {
    l.fantasma(V, I(), 0.3, 0.5), U(V, (G, H, N) => S(G, N, { f: 1.1, r: 0.22, d: 0.55, raio: H, abre: 0.9, sobe: 0.8, atrito: 2.6, curva: 5 })), V.osso("LeftForeArm", p), l.centelhas(p.clone(), 7, A(), { f: 3, t: 0.07, d: 0.4, g: 2, raio: 0.15 });
  }, voltaDaFase(V) {
    U(V, (N, k, K) => {
      for (let W = 0; W < K; W++) {
        let $ = d0().randomDirection();
        S(N.clone().addScaledVector($, 0.5), 1, { f: 2.6, r: 0.18, d: 0.26, raio: 0.02, dir: $.negate(), abre: 0.1, sobe: 0, atrito: 3.5, curva: 6 });
      }
    }), l.fantasma(V, I(), 0.2, 0.42), V.osso("LeftForeArm", p);
    let G = p.clone(), H = A();
    s(G, H[1], 0.7), l.centelhas(G, 12, H, { f: 5, t: 0.08, d: 0.35, g: 6, raio: 0.12 }), V.acender(V.visual.energia, 1.1);
  }, vazou(V, G) {
    l.fantasma(V, I(), 0.36, 0.55);
    for (let H of ["LeftHand", "RightHand"]) G.osso(H, p), S(p.clone(), 4, { f: 0.7, r: 0.16, d: 0.6, raio: 0.1, abre: 0.6 });
  }, atravessa(V, G) {
    V.osso("Spine2", p);
    let H = p.clone(), N = A();
    l.fantasma(V, [N[2], "#5b5864"], 0.34, 0.5), S(H, 16, { f: 5.2, r: 0.26, d: 0.5, raio: 0.2, dir: G, abre: 0.4, sobe: 0.3, atrito: 3.4, curva: 3 }), l.centelhas(H.clone().addScaledVector(G, 0.2), 14, N, { f: 7, t: 0.1, dir: G, d: 0.35, g: 5, alonga: 1.8 }), s(H, N[1], 0.6);
  }, drenoFantasma(V, G, H) {
    let k = A(), K = new xt(new Ma(1, 0), o({ color: "#ffffff" }), 60), W = d0(), $ = d0(), X = d0(), J = d0();
    K.frustumCulled = false, K.renderOrder = 6;
    for (let g0 = 0; g0 < 60; g0++) K.setColorAt(g0, _.set(k[g0 % 4 ? 2 : 1]));
    let n0 = 0;
    t(K, 1.1, (g0, a0) => {
      n0 += ((H() ? 1 : 0) - n0) * Math.min(1, a0 * 14), V.osso("Spine1", W), G.osso("LeftHand", X), G.osso("LeftForeArm", $), $.lerp(G.osso("LeftArm", J), 0.35);
      let p0 = g0 * 1.1;
      for (let Q = 0; Q < 60; Q++) {
        let r0 = (p0 * 1.7 + Q / 60) % 1, o0 = Q % 3, c0 = r0 < 0.45 ? r0 / 0.45 : (r0 - 0.45) / 0.55;
        J.copy(r0 < 0.45 ? W : X).lerp(r0 < 0.45 ? X : $, Ge(c0));
        let l0 = r0 < 0.45 ? 0.26 * Math.sin(Math.PI * c0) : 0.09, y0 = r0 * 9 + o0 * j0 / 3;
        J.x += Math.cos(y0) * l0, J.y += Math.sin(y0) * l0, J.z += Math.sin(y0 + 1) * l0 * 0.7;
        let U0 = 0.042 * n0 * (0.5 + Math.sin(Math.PI * r0));
        K.setMatrixAt(Q, d.compose(J, f.identity(), M.set(U0, U0 * 1.8, U0)));
      }
      K.instanceMatrix.needsUpdate = true, a0 && n0 > 0.5 && Math.random() < a0 * 22 && S(W.clone(), 1, { f: 1.4, r: 0.15, d: 0.45, raio: 0.15, dir: X.clone().sub(W).normalize(), abre: 0.5 });
    }), V.osso("Spine2", p), s(p.clone(), k[1], 0.7), l.centelhas(p.clone(), 10, k, { f: 5, t: 0.08, d: 0.35, g: 8 });
  }, fendaNoAr(V, G, H, N) {
    let k = G.clone().sub(V), K = k.length() || 1, W = A(), $ = new Te(), X = new k0(WL, o({ color: W[2], side: Tt })), J = new k0(WL, r({ color: "#ffffff", side: Tt })), n0 = new k0(WL, r({ color: "#120f16", side: Tt })), g0 = H + N;
    J.material.color.set(W[1]), k.divideScalar(K), $.position.set(V.x, 1.22, V.z), $.rotation.y = Math.atan2(k.x, k.z), X.renderOrder = 4, J.renderOrder = 5, n0.renderOrder = 6, $.add(X, J, n0);
    let a0 = false, p0 = 0, Q = (r0, o0 = 0) => d0(V.x + k.x * K * r0, 1.22 + o0, V.z + k.z * K * r0);
    t($, g0 + 0.24, (r0, o0) => {
      let c0 = r0 * (g0 + 0.24), l0 = Ie(c0 / H), y0 = Ge((c0 - g0 + 0.13) / 0.13), U0 = 1 + 0.1 * Math.sin(c0 * 61) + 0.07 * Math.sin(c0 * 97 + 1), Y0 = (0.12 + 0.3 * Ge((c0 - H) / 0.16)) * U0 * (1 - 0.86 * y0);
      if ($.visible = c0 < g0, X.scale.set(Y0 * 1.75, Y0 * 1.75, K * l0), J.scale.set(Y0 * 1.18, Y0 * 1.18, K * l0), n0.scale.set(Y0 * 0.86, Y0 * 0.86, K * l0 * 0.985), n0.position.z = K * l0 * 75e-4, X.material.opacity = 0.34 + 0.4 * y0, J.material.opacity = 0.95, n0.material.opacity = 1 - y0, o0 && c0 < g0) for (p0 += o0 * (c0 < H ? 130 : 26); p0 > 1; p0--) {
        let x0 = Q(Math.random() * l0, Bp(-0.3, 0.3));
        S(x0, 1, { f: c0 < H ? 1.6 : 0.6, r: 0.22, d: 0.6, raio: 0.15, dir: c0 < H ? k : z5, abre: 0.6 }), Math.random() < 0.6 && l.brasas(x0, 1, { f: 0.9, d: 0.7, t: 0.045 });
      }
      if (o0 && c0 >= g0 && !a0) {
        a0 = true;
        let x0 = Math.max(4, Math.round(K / 0.75));
        for (let le = 0; le < x0; le++) {
          let he = Q((le + 0.5) / x0), ve = d0(k.z, 0, -k.x);
          for (let J0 of [1, -1]) {
            let Pe = ve.clone().multiplyScalar(J0).add(d0(0, 0.5, 0)).normalize();
            l.chama(he, 3, { f: 5.4, dir: Pe, abre: 0.45, t: 0.3, d: 0.42, raio: 0.1 }), S(he, 2, { f: 4.4, r: 0.36, d: 0.75, dir: Pe, abre: 0.6, atrito: 3, sobe: 0.9, cores: ["#3c3942", "#55525e", "#2b2930"] });
          }
          l.centelhas(he, 7, [...W, "#ffffff"], { f: 10, t: 0.13, d: 0.45, g: 10, alonga: 1.6, raio: 0.2 }), le % 2 === 0 && s(he, W[1], 1.5), l.brasas(he, 2, { f: 2.6, d: 1, t: 0.055 });
        }
        for (let le = 0; le < x0; le += 2) i(Q((le + 0.5) / x0).setY(0.02), 0.95, W[2]);
        l.poeira(Q(0.5).setY(0), 14, 4);
      }
    });
  }, surgeOEspectro(V, G) {
    let H = V.raiz.position, N = A();
    for (let k = 0; k < 34; k++) {
      let K = k * 2.4, W = G * (0.2 + 0.32 * f0(k)), $ = 0.1 + 1.9 * f0(k * 3);
      S(d0(H.x + Math.sin(K) * W, H.y + $, H.z + Math.cos(K) * W), 1, { f: 2.4, r: 0.32, d: 0.75, raio: 0.05, dir: d0(Math.cos(K), 0.7, -Math.sin(K)), abre: 0.25, atrito: 1.9, sobe: 1.1, curva: 1 });
    }
    for (let k = 0; k < 12; k++) {
      let K = k / 12 * j0;
      S(d0(H.x + Math.sin(K) * 0.4, 0.12, H.z + Math.cos(K) * 0.4), 1, { f: 4.4, r: 0.34, d: 0.55, dir: d0(Math.sin(K), 0.05, Math.cos(K)), abre: 0.1, sobe: 0.2, atrito: 3.6, curva: 1 });
    }
    s(d0(H.x, H.y + 1.4, H.z), N[1], 1.5), l.brasas(d0(H.x, H.y + 1, H.z), 14, { f: 2.4, d: 1.1, t: 0.055 }), l.fantasma(V, I(), 0.34, 0.5);
    for (let k of ["LeftArm", "LeftForeArm", "LeftHand"]) V.osso(k, p), l.centelhas(p.clone(), 7, [...N, "#ffffff"], { f: 6, t: 0.1, d: 0.4, g: 6, alonga: 1.4, raio: 0.12 });
  }, desfazOEspectro(V, G) {
    U(V, (H, N, k) => S(H, k + 1, { f: 1.3, r: 0.28, d: 0.75, raio: N, abre: 0.7, sobe: 1.4, atrito: 1.8, curva: 4 })), V.osso("LeftForeArm", p), l.centelhas(p.clone(), 20, G, { f: 4.5, t: 0.09, d: 0.5, g: 9, raio: 0.3 }), s(p.clone(), G[1], 1);
  }, amostraFase: () => [new xt(new Ma(1, 0), o({ color: "#ffffff" }), 1)] };
}
var NL = [["#1d1210", 0], ["#5a1a0c", 0.14], ["#c62f0b", 0.32], ["#ff6f12", 0.5], ["#ffa826", 0.68], ["#ffdc6a", 0.85], ["#fff5c8", 1]].map(([a46, e]) => {
  let t = new W0(a46);
  return [`vec3(${[t.r, t.g, t.b].map((o) => o.toFixed(4))})`, e.toFixed(2)];
}), n7 = `uniform float uT,uFora;uniform mat3 uTom;varying vec3 vCor;varying float vFura;
vec3 tinto(vec3 c){return max(vec3(0.),uTom*c);}
vec3 coze(float h){vec3 c=${NL[0][0]};${NL.slice(1).map(([a46, e], t) => `c=mix(c,${a46},smoothstep(${NL[t][1]},${e},h));`).join("")}return tinto(c);}
float dado(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float ruido(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(dado(i),dado(i+vec3(1,0,0)),f.x),mix(dado(i+vec3(0,1,0)),dado(i+vec3(1,1,0)),f.x),f.y),mix(mix(dado(i+vec3(0,0,1)),dado(i+vec3(1,0,1)),f.x),mix(dado(i+vec3(0,1,1)),dado(i+vec3(1,1,1)),f.x),f.y),f.z)*2.-1.;}
`, NF = `varying vec3 vCor;varying float vFura;void main(){if(vFura<0.)discard;gl_FragColor=vec4(vCor,1.);
#include <colorspace_fragment>
}`, Xd = (a46) => {
  let e = Math.sin(a46 * 78.233 + 4.1) * 43758.5453;
  return e - Math.floor(e);
}, jF = (a46) => {
  let e = new ue();
  for (let [t, o] of Object.entries({ position: 3, centro: 3, lobo: 4, porte: 3 })) e.setAttribute(t, new Z0(a46.flatMap((r) => r[t]), o));
  return e;
}, u00 = jF([[0, 0.12, 0, 0.7, 4, 0], [0.62, 0.16, 0.2, 0.46, 2, 0.05], [-0.5, 0.3, 0.38, 0.5, 2, 0.02], [0.1, 0.72, -0.1, 0.48, 2, 0.09], [-0.24, -0.16, -0.6, 0.44, 2, 0.06], [0.36, -0.34, 0.46, 0.4, 2, 0.1], [-0.62, -0.28, -0.12, 0.38, 2, 0.12]].map(([a46, e, t, o, r, n], s) => {
  let i = new vo(1, r).attributes.position, c = { position: Array.from(i.array), centro: [], lobo: [], porte: [] };
  for (let l = 0; l < i.count; l += 3) {
    let A = [0, 1, 2].map((u) => (i.array[l * 3 + u] + i.array[l * 3 + 3 + u] + i.array[l * 3 + 6 + u]) / 3), p = Xd(l + s * 91);
    for (let u = 0; u < 3; u++) c.centro.push(...A), c.lobo.push(a46, e, t, n), c.porte.push(o, s * 5.3 + 1, p);
  }
  return c;
})), d00 = `attribute vec3 centro,porte;attribute vec4 lobo;uniform float uK,uSemente;uniform vec3 uDir;${n7}
void main(){
  float k=clamp((uK-lobo.w)/(1.-lobo.w),0.,1.),s=porte.y+uSemente,abre=1.-pow(1.-min(1.,k*2.1),3.),bossa=1.+.34*ruido(position*2.1+s)+.2*ruido(position*4.7+s*1.7);
  vec3 p=position*(porte.x*abre*bossa*(1.+.16*k)+uFora*step(.02,abre))+lobo.xyz*(.3+.85*abre)+uDir*(.15*abre+.5*k)*(.5+.5*porte.x)+vec3(0.,.55*k*k,0.);
  float n=ruido(centro*3.3+s*2.),h=1.12-1.02*k+.24*n+.16*(porte.z-.5)-.3*k*max(0.,centro.y);
  vCor=uFora>0.?tinto(vec3(.21,.018,.004))*(1.-.75*smoothstep(.35,.8,k)):coze(h);vFura=.5+.5*ruido(centro*3.9+s*3.1)-1.12*smoothstep(.4,1.,k)+.04;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`, h00 = jF([[0, 0, 0.72, 0.42], ...Array.from({ length: 11 }, (a46, e) => [e * 2.399, 0.24 + 0.4 * Xd(e), e < 3 ? 1 - 0.1 * e : 0.4 + 0.42 * Xd(e + 20), 0.22 + 0.12 * Xd(e + 40)])].map(([a46, e, t, o], r) => {
  let n = r ? 5 : 8, s = 8, i = { position: [], centro: [], lobo: [], porte: [] }, c = (l, A) => {
    let p = (A + l % 2 * 0.5) / n * Math.PI * 2;
    return [Math.cos(p), l / s, Math.sin(p)];
  };
  for (let l = 0; l < s; l++) for (let A = 0; A < n; A++) [[c(l, A), c(l + 1, A), c(l, A + 1)], [c(l, A + 1), c(l + 1, A), c(l + 1, A + 1)]].forEach((p, u) => {
    let d = [0, 1, 2].map((x) => (p[0][x] + p[1][x] + p[2][x]) / 3), f = Xd(r * 50 + l * 11 + A * 3 + u);
    for (let x of p) i.position.push(...x), i.centro.push(...d), i.lobo.push(a46, e, t, r * 1.7 + 0.6), i.porte.push(o, 0, f);
  });
  return i;
})), f00 = `attribute vec3 centro,porte;attribute vec4 lobo;uniform float uSobe,uSome,uRaio,uAlto;${n7}
void main(){
  float v=position.y,s=lobo.w,sobe=clamp(uSobe*1.35-.35*fract(s*3.7),0.,1.),A=uAlto*lobo.z*sobe*(.88+.16*sin(uT*21.+s*9.))*(.3+.7*uSome);
  float o=v*(4.5+fract(s*5.1)*3.)-uT*15.+s*4.,d=lobo.y*uRaio*(1.-.75*smoothstep(0.,.5,v)+.95*v*v),W=porte.x*uRaio*(.95*pow(1.-v,.75)+.55*exp(-v*9.))*(1.+.26*sin(v*10.-uT*24.+s*5.)+.12*ruido(vec3(position.xz*2.,v*6.-uT*7.)+s))*(.35+.65*uSome)+uFora*uRaio*(1.-v*.6);
  vec3 p=vec3(cos(lobo.x)*d,v*A,sin(lobo.x)*d)+vec3(sin(o),0.,cos(o*.87+1.3))*uRaio*.34*v*(1.-.3*v)+vec3(position.x,0.,position.z)*W;
  float c=centro.y,n=ruido(vec3(centro.xz*1.6,c*7.-uT*6.)+s),h=1.02-.66*pow(c,.8)*(.6+.4*lobo.z)+.17*n+.16*(porte.z-.5)-.5*(1.-uSome);
  vCor=uFora>0.?tinto(vec3(.21,.018,.004)):coze(h);vFura=.62+.5*ruido(vec3(centro.xz*2.6,c*5.-uT*5.)+s*2.)-.5*smoothstep(.7,1.,c)-1.1*smoothstep(.55,0.,uSome);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`, jL = (a46, e, t, o) => {
  let r = new Te();
  for (let n of [0, o]) {
    let s = new k0(a46, new Wa({ vertexShader: e, fragmentShader: NF, uniforms: { ...t, uFora: { value: n } }, side: n ? Pt : Tt }));
    s.frustumCulled = false, s.renderOrder = n ? 2 : 3, r.add(s);
  }
  return r;
}, Cn = (a46) => ({ value: a46 }), s7 = new Nt();
function kL(a46, e = null, t = s7) {
  let o = { uTom: Cn(t), uT: Cn(0), uK: Cn(0), uSemente: Cn(Math.random() * 40), uDir: Cn(e ? e.clone() : new s0()) }, r = jL(u00, d00, o, 0.07);
  return r.scale.setScalar(a46), { g: r, poe(n, s) {
    o.uK.value = n, o.uT.value += s;
  } };
}
function $d(a46 = s7) {
  let e = { uTom: Cn(a46), uT: Cn(Math.random() * 9), uSobe: Cn(1), uSome: Cn(1), uRaio: Cn(1), uAlto: Cn(1) }, t = jL(h00, f00, e, 0.075);
  return t.rotation.y = Math.random() * 6.28, { g: t, poe(o, r, n, s, i) {
    e.uRaio.value = o, e.uAlto.value = r, e.uSobe.value = n, e.uSome.value = s, e.uT.value += i;
  } };
}
var m00 = (() => {
  let a46 = new vo(1, 7).attributes.position, e = [], t = [];
  for (let o = 0; o < a46.count; o += 3) {
    let r = [0, 1, 2].map((s) => (a46.array[o * 3 + s] + a46.array[o * 3 + 3 + s] + a46.array[o * 3 + 6 + s]) / 3), n = Xd(o);
    for (let s = 0; s < 3; s++) e.push(...r), t.push(n);
  }
  return new ue().setAttribute("position", a46).setAttribute("centro", new Z0(e, 3)).setAttribute("tom", new Z0(t, 1));
})(), g00 = `attribute vec3 centro;attribute float tom;${n7}
void main(){
  float pico=max(0.,ruido(position*3.4+vec3(0.,-uT*5.,uT*2.)));vec3 p=position*(1.+.1*ruido(position*2.+uT*3.)+.34*pico*pico+uFora);
  float veio=abs(ruido(centro*2.6+vec3(uT*1.6,-uT*2.2,0.)));vCor=uFora>0.?tinto(vec3(.42,.045,.006)):coze(.56+.42*smoothstep(.02,.34,veio)+.1*(tom-.5));vFura=1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`;
function P5(a46 = s7) {
  let e = { uTom: Cn(a46), uT: Cn(Math.random() * 9) }, t = jL(m00, g00, e, 0.13);
  return { g: t, poe(o, r) {
    t.scale.setScalar(Math.max(1e-4, o)), e.uT.value += r;
  } };
}
var b00 = (() => {
  let t = [], o = [], r = [], n = (s, i) => {
    let c = (i + s % 2 * 0.5) / 11 * Math.PI * 2;
    return [Math.cos(c), Math.sin(c), s / 44];
  };
  for (let s = 0; s < 44; s++) for (let i = 0; i < 11; i++) [[n(s, i), n(s, i + 1), n(s + 1, i)], [n(s, i + 1), n(s + 1, i + 1), n(s + 1, i)]].forEach((c, l) => {
    let A = [0, 1, 2].map((u) => (c[0][u] + c[1][u] + c[2][u]) / 3), p = Xd(s * 31 + i * 2 + l);
    for (let u of c) t.push(...u), o.push(...A), r.push(p);
  });
  return new ue().setAttribute("position", new Z0(t, 3)).setAttribute("centro", new Z0(o, 3)).setAttribute("tom", new Z0(r, 1));
})(), v00 = `attribute vec3 centro;attribute float tom;uniform float uRaio,uLongo;uniform vec4 uCamada;${n7}
void main(){
  float z=position.z*uLongo,s=uCamada.w,on=ruido(vec3(position.xy*1.5,z*1.5-uT*20.)+s),dente=max(0.,ruido(vec3(position.xy*2.3,z*2.6-uT*27.)+s*2.));
  float r=uRaio*(uCamada.x*(1.+.1*on)+uCamada.z*(.35*on+dente*1.5))*(1.+.1*sin(z*1.9-uT*24.))*mix(.72,1.,smoothstep(0.,.9,z));
  float cz=centro.z*uLongo;vCor=coze(uCamada.y+.16*ruido(vec3(centro.xy*1.6,cz*1.6-uT*20.)+s)+.09*(tom-.5));vFura=1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position.xy*r,z,1.);
}`;
function XL(a46 = s7) {
  let e = { uTom: Cn(a46), uT: Cn(0), uRaio: Cn(0), uLongo: Cn(1) }, t = new Te();
  return [[0.5, 1.02, 0.05, 0, Gr], [0.74, 0.76, 0.12, 3, Pt], [0.94, 0.52, 0.22, 7, Pt], [1.06, 0.27, 0.3, 7, Pt]].forEach(([o, r, n, s, i], c) => {
    let l = new k0(b00, new Wa({ vertexShader: v00, fragmentShader: NF, uniforms: { ...e, uFora: Cn(0), uCamada: Cn(new Oa(o, r, n, s)) }, side: i }));
    l.renderOrder = 5 - c, l.frustumCulled = false, t.add(l);
  }), { g: t, poe(o, r, n) {
    e.uRaio.value = o, e.uLongo.value = r, e.uT.value += n;
  } };
}
var ba = (a46 = 0, e = 0, t = 0) => new s0(a46, e, t), Vp = ba(0, 1, 0), Yd = (a46, e = 0, t = 1) => Math.min(t, Math.max(e, a46)), Up = (a46, e) => a46 + Math.random() * (e - a46);
var kF = (a46, e, t) => {
  let o = 1;
  for (; o < a46.length - 1 && a46[o][1] < e; ) o++;
  let [r, n] = a46[o - 1], [s, i] = a46[o];
  return t.copy(r).lerp(s, Yd((e - n) / (i - n)));
}, x00 = (() => {
  let e = [[0, -0.36, 0], [0.27, -0.2, 0], [0.4, 0.06, 0.03], [0.31, 0.42, 0.12], [0.17, 0.82, 0.07], [0, 1.28, -0.12]], t = [], o = [], r = (i, c) => {
    let [l, A, p] = e[i], u = (c + i % 2 * 0.5) / 5 * Math.PI * 2;
    return [Math.cos(u) * l + p, A, Math.sin(u) * l];
  }, n = (i, c, l, A) => {
    t.push(...i, ...c, ...l);
    for (let p = 0; p < 9; p++) o.push(A);
  }, s = e.length - 1;
  for (let i = 0; i < s; i++) for (let c = 0; c < 5; c++) {
    let l = [1, 0.9, 1.06, 0.84, 0.96][(i * 2 + c) % 5];
    i && n(r(i, c), r(i + 1, c), r(i, c + 1), l), i < s - 1 && n(r(i, c + 1), r(i + 1, c), r(i + 1, c + 1), l * 0.94);
  }
  return new ue().setAttribute("position", new Z0(t, 3)).setAttribute("color", new Z0(o, 3));
})();
function $l(a46) {
  let e = new Lo(new Float32Array(a46 * 3).fill(1), 3), t = new it({ vertexColors: true, fog: false }), o = new xt(x00.clone().setAttribute("ponta", e), t, a46), r = new W0("#ffffff");
  o.frustumCulled = false;
  for (let n = 0; n < a46; n++) o.setColorAt(n, r);
  return t.onBeforeCompile = (n) => {
    n.vertexShader = n.vertexShader.replace("void main() {", `attribute vec3 ponta;
void main() {`).replace("#include <color_vertex>", `#include <color_vertex>
vColor.rgb=color*mix(instanceColor.rgb,ponta,smoothstep(0.,1.05,position.y));`);
  }, o.pinta = (n, s, i) => {
    o.setColorAt(n, s), i.toArray(e.array, n * 3), o.instanceColor.needsUpdate = e.needsUpdate = true;
  }, o;
}
var i7 = (() => {
  let a46 = new Mn(0.5, 0.16, 4, 8);
  a46.scale(0.72, 1.15, 1);
  let e = a46.toNonIndexed(), t = e.attributes.position, o = [];
  for (let r = 0; r < t.count; r += 3) {
    let n = 0.7 + 0.5 * Math.abs(Math.sin(r * 0.9));
    for (let s = 0; s < 3; s++) o.push(n, n, n);
  }
  return e.setAttribute("color", new Z0(o, 3)), e;
})();
function XF({ cena: a46, camera: e, nasce: t, veu: o, luz: r, estilhaca: n, pedras: s, vapor: i, clarao: c, anel: l, racha: A, cratera: p, fantasma: u, escurece: d }) {
  let f = ba(), x = ba(), M = ba(), R = ba(), _ = ba(), E = new Re(), g = new Re(), m = new qe(), b = ba(), h = new W0(), v = (Q, r0) => {
    let o0 = ba();
    return Q.osso(r0, o0), o0;
  }, S = Xs(), L = (Q, r0, o0, c0) => {
    let l0 = S;
    return t(Q, r0, (y0, U0) => {
      let Y0 = S;
      S = l0, o0(y0, U0), S = Y0;
    }, c0);
  }, T = 420, q = $l(T), D = new W0(), w = Array.from({ length: T }, () => ({ p: ba(), v: ba(), vida: 0, d: 1, t: 1, g: 0, w: 0, fina: 1, atrito: 2, frio: 0, deita: 0, tons: S.vida }));
  q.renderOrder = 3, m.makeScale(0, 0, 0);
  for (let Q = 0; Q < T; Q++) q.setMatrixAt(Q, m);
  a46.add(q);
  let C = 0;
  function z(Q, r0, { f: o0 = 1.6, dir: c0 = null, abre: l0 = 0.6, sobe: y0 = 3.2, t: U0 = 0.16, d: Y0 = 0.42, raio: x0 = 0.08, fina: le = 1, atrito: he = 2.4, frio: ve = 0, deita: J0 = 0 } = {}) {
    for (let Pe = 0; Pe < r0; Pe++) {
      let Se = w[C = (C + 1) % T];
      Se.v.randomDirection().multiplyScalar(l0), c0 ? Se.v.add(c0) : Se.v.y = Math.abs(Se.v.y) + 0.3, Se.v.multiplyScalar(o0 * Up(0.55, 1.2)), Se.p.randomDirection().multiplyScalar(x0 * Math.random()).add(Q), Se.tons = S.vida, Se.vida = Se.d = Y0 * Up(0.65, 1.25), Se.t = U0 * Up(0.6, 1.3), Se.g = y0, Se.w = Math.random() * 6.28, Se.fina = le * Up(0.85, 1.25), Se.atrito = he, Se.frio = ve, Se.deita = J0;
    }
  }
  function P(Q) {
    let r0 = false;
    w.forEach((o0, c0) => {
      if (o0.vida <= 0) return;
      r0 = true, o0.vida -= Q, o0.v.multiplyScalar(Math.exp(-o0.atrito * Q)), o0.v.y += o0.g * Q, o0.p.addScaledVector(o0.v, Q), o0.p.y < 0.04 && (o0.p.y = 0.04, o0.v.y = Math.abs(o0.v.y) * 0.4);
      let l0 = 1 - Math.max(0, o0.vida / o0.d), y0 = o0.vida <= 0 ? 0 : o0.t * Math.min(1, 0.45 + l0 * 4) * (l0 < 0.35 ? 1 : 1 - ((l0 - 0.35) / 0.65) ** 1.5), U0 = o0.v.length();
      M.copy(Vp).lerp(R.copy(o0.v).divideScalar(U0 || 1), Math.max(Yd(U0 * 0.34), o0.deita * (1 - 0.6 * l0))).normalize(), E.setFromUnitVectors(Vp, M).multiply(g.setFromAxisAngle(Vp, o0.w)), q.setMatrixAt(c0, m.compose(o0.p, E, b.set(y0 * (1 - 0.25 * l0), y0 * o0.fina * (1 + 0.5 * Yd(U0 * 0.18)), y0 * (1 - 0.25 * l0))));
      let Y0 = o0.frio + (1 - o0.frio) * l0;
      q.pinta(c0, kF(o0.tons, Y0, h), kF(o0.tons, Math.min(1, Y0 + 0.3), D));
    }), r0 && (q.instanceMatrix.needsUpdate = true);
  }
  let F = (Q, r0, o0) => n(Q, r0, [S.sol, S.fogo, S.magma, S.claro], { f: 2.2, g: -1.8, cima: 1, t: 0.055, d: 0.9, raio: 0.2, ...o0 }), U = (Q, r0, o0) => {
    n(Q, r0, [S.cinza, S.fuligem, "#55494a", "#6d5f5c"], { f: 1.6, g: -0.7, cima: 0.9, t: 0.075, d: 1.1, raio: 0.3, ...o0 });
  }, I = (Q, r0, o0) => i(Q, ba(0, 0.6, 0), r0, { f: 1.2, r: 0.2, d: 0.9, abre: 0.8, sobe: 1.6, atrito: 2.2, cor: S.fumo, ...o0 }), B = (Q, r0, o0) => s(Q, r0, [S.sol, S.fogo, S.magma, "#4a3836"], { f: 5, cima: 2.4, t: 0.1, d: 0.8, g: 13, raio: 0.2, ...o0 }), V = new dh(4, 4);
  V.minFilter = V.magFilter = Qa;
  let G = 4, H = 4, N = new Ve(), k = new _o(1, 1, 1, 12).translate(0, 0.5, 0), K = () => {
    let Q = new k0(k, new Wa({ transparent: true, depthWrite: false, side: Tt, uniforms: { uTela: { value: V }, uTam: { value: N }, uT: { value: 0 }, uF: { value: 0 }, uOk: { value: 0 } }, vertexShader: "varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "uniform sampler2D uTela;uniform vec2 uTam;uniform float uT,uF,uOk;varying vec2 vU;void main(){vec2 s=gl_FragCoord.xy/uTam;float b=smoothstep(0.,.18,vU.x)*smoothstep(1.,.82,vU.x)*smoothstep(0.,.12,vU.y)*smoothstep(1.,.6,vU.y);float a=sin(vU.y*34.-uT*17.)+.6*sin(vU.y*61.+vU.x*13.-uT*29.)+.5*sin(vU.x*27.+uT*11.);vec2 o=vec2(a,.5*a)*.0062*uF*b;gl_FragColor=vec4(texture2D(uTela,s+o).rgb*(1.+.05*b*uF),b*uOk);}" }));
    return Q.frustumCulled = false, Q.renderOrder = 50, Q.onBeforeRender = (r0) => {
      r0.getDrawingBufferSize(N);
      let o0 = !r0.getRenderTarget();
      Q.material.uniforms.uOk.value = o0 ? 1 : 0, o0 && ((G !== N.x || H !== N.y) && (G = N.x, H = N.y, V.dispose(), V.image.width = G, V.image.height = H), r0.copyFramebufferToTexture(V));
    }, Q;
  };
  function W(Q, r0, o0) {
    let c0 = K();
    return L(c0, Q, (l0, y0) => {
      c0.material.uniforms.uT.value += y0, c0.material.uniforms.uF.value = r0 * Math.min(1, l0 * 8, (1 - l0) * 4), o0(c0, l0);
    });
  }
  function $(Q, r0, o0, c0 = 0.55, l0 = 0, y0 = true) {
    let U0 = $d(S.tom), Y0 = U0.g;
    Y0.position.set(Q.x, 0, Q.z);
    let x0 = false, le = 0;
    L(Y0, c0 + l0, (he, ve) => {
      let J0 = he * (c0 + l0) - l0;
      if (Y0.visible = J0 > 0, J0 <= 0) return;
      let Pe = J0 / c0, Se = 1 - (1 - Yd(Pe / 0.24)) ** 3, re = Pe < 0.5 ? 1 : 1 - ((Pe - 0.5) / 0.5) ** 1.6;
      x0 || (x0 = true, A(ba(Q.x, 0.02, Q.z), r0 * 1.5, S.fogo), l(Q, S.sol, r0 * 0.4, r0 * 2, 0.34, { chao: true }), y0 && c(ba(Q.x, 0.5, Q.z), S.sol, 0.8 + r0), B(ba(Q.x, 0.3, Q.z), Math.round(9 * r0 + 4), { f: 3 + o0 * 1.6 })), U0.poe(r0, o0, Se, re, ve), le -= ve, ve && le <= 0 && Pe < 0.75 && (le = 0.022, z(ba(Q.x, o0 * Math.random() * Se * 0.8, Q.z), 2, { f: 1.8 + o0 * 0.5, dir: Vp, abre: 0.55, t: 0.12 + r0 * 0.16, d: 0.42, raio: r0 * 0.5 }), Math.random() < 0.4 && F(ba(Q.x, o0 * 0.6, Q.z), 1));
    });
  }
  function X(Q, r0, o0 = null, { cinza: c0 = 1 } = {}) {
    let l0 = kL(r0 * 0.78, o0, S.tom);
    l0.g.position.copy(Q), L(l0.g, 0.4 + 0.1 * r0, l0.poe), c(Q, S.sol, r0 * 1.1), c(Q, "#ffffff", r0 * 0.5), l(Q, S.fogo, r0 * 0.2, r0 * 1.35, 0.36), z(Q, Math.round(12 + 14 * r0), { f: 4.6 * Math.sqrt(r0), dir: o0 ? o0.clone().multiplyScalar(0.7) : null, abre: 0.9, t: 0.2 + 0.1 * r0, d: 0.5, raio: r0 * 0.25, atrito: 4.4 }), F(Q, Math.round(10 + 8 * r0), { f: 5 + r0, g: 1.5, d: 0.9 }), c0 && I(Q, Math.round(4 + 5 * r0), { r: 0.1 + 0.05 * r0, f: 2.6, d: 0.7 });
  }
  let J = (Q, r0, o0 = 3) => {
    for (let c0 = 0; c0 < o0; c0++) z(f.copy(Q).lerp(r0, c0 / o0).clone(), 1, { f: 0.5, abre: 0.5, t: 0.24, d: 0.46, sobe: 2.4, raio: 0.06, frio: 0.06 });
  };
  function n0(Q, r0, o0, c0 = () => true) {
    let y0 = new xt(i7, new it({ vertexColors: true, fog: false }), 15 * Q.length), U0 = ba(), Y0 = ba();
    y0.frustumCulled = false, y0.renderOrder = 3;
    let x0 = new W0("#4a4342"), le = new W0(S.q("#ff8a2a"));
    L(y0, r0, (he, ve) => {
      let J0 = he * r0;
      y0.visible = c0(), y0.visible && (Q.forEach(([Pe, Se], re) => {
        Pe(U0), Se(Y0);
        let M0 = Yd(o0(J0)), i0 = U0.distanceTo(Y0) * M0, P0 = Math.min(15, Math.max(1, Math.ceil(i0 / 0.13)));
        M.copy(Y0).sub(U0).normalize();
        for (let xe = 0; xe < 15; xe++) {
          let pe = (xe + 0.5) / P0, Le = xe < P0 && M0 > 0.02;
          x.copy(U0).addScaledVector(M, i0 * pe), x.y -= Math.sin(pe * Math.PI) * 0.1 * (1 - M0 * 0.6) + 0.02 * Math.sin(J0 * 40 + xe), E.setFromUnitVectors(Vp, M).multiply(g.setFromAxisAngle(Vp, xe % 2 ? 0 : 1.57));
          let ze = Le ? 0.125 : 0;
          y0.setMatrixAt(re * 15 + xe, m.compose(x, E, b.set(ze, Math.max(ze, Le ? i0 / P0 * 0.92 : 0), ze))), y0.setColorAt(re * 15 + xe, h.copy(x0).lerp(le, Yd(0.35 + 0.65 * Math.sin(pe * 3 + J0 * 14))));
        }
        ve && Math.random() < 0.4 && F(Y0.clone(), 1, { f: 1.2 });
      }), y0.instanceMatrix.needsUpdate = true, y0.instanceColor && (y0.instanceColor.needsUpdate = true));
    });
  }
  function g0(Q) {
    let r0 = $d(S.tom), o0 = r0.g;
    return Q.add(o0), { g: o0, poe(c0, l0, y0, U0) {
      o0.visible = l0 > 0.01 && y0 > 0.02, o0.visible && (o0.position.set(...c0), r0.poe(l0, y0, 1, 1, U0));
    } };
  }
  let a0 = /* @__PURE__ */ new WeakMap(), p0 = { tinge(Q) {
    let r0 = S;
    return S = Xs(o9(Q)?.b.visual.energia), r0;
  }, retinge: (Q) => {
    S = Q;
  }, tinta: (Q) => S.q(Q), tomDoFogo: () => S.tom, nasceNaCor: L, chama: z, brasas: F, cinzas: U, fumaca: I, lava: B, geiser: $, explode: X, calor: W, correntes: n0, colunaDeFogo: g0, riscoDeFogo: J, passoFogo: P, amostraFogo() {
    let Q = new xt(i7, new it({ vertexColors: true, fog: false }), 1);
    return Q.setColorAt(0, h), [kL(1).g, $d().g, P5().g, XL().g, K(), Q];
  }, apagaFogo() {
    for (let Q of w) Q.vida = Math.min(Q.vida, 1e-3);
    P(0.01);
  }, impactoDeFogo(Q, r0, o0) {
    z(Q, o0 ? 14 : 9, { f: o0 ? 4.4 : 3.6, dir: r0.clone().multiplyScalar(0.8), abre: 0.85, t: o0 ? 0.24 : 0.19, d: 0.38, atrito: 4.5 }), o0 || F(Q, 5, { f: 3.4, dir: r0, d: 0.5 }), B(Q, o0 ? 5 : 2, { f: 4, dir: r0, t: 0.07, cima: 1 }), o0 && I(Q, 2, { r: 0.13, dir: r0 });
  }, arde(Q, r0, o0) {
    let c0 = o0 * 60;
    if (Math.random() < (0.1 + 0.34 * r0) * c0) {
      let l0 = Math.random() < 0.55 ? "Left" : "Right", y0 = v(Q, l0 + "Hand"), U0 = v(Q, l0 + "ForeArm");
      y0.lerp(U0, l0 === "Left" ? Math.random() * 0.25 : 0.2 + Math.random() * 0.6), z(y0, 1, { f: 0.5, abre: 0.5, t: 0.07 + 0.06 * r0, d: 0.36, raio: 0.07, frio: 0.08 });
    }
    Math.random() < (0.05 + 0.2 * r0) * c0 && F(v(Q, "Head").add(ba(0, 0.35, 0)), 1, { f: 0.6, raio: 0.16, d: 1.1, t: 0.045 }), r0 > 0.5 && Math.random() < (r0 - 0.5) * 0.5 * c0 && U(v(Q, Math.random() < 0.5 ? "LeftForeArm" : "RightForeArm"), 1, { f: 0.5, raio: 0.12, t: 0.05 });
  }, supernova(Q, r0) {
    let o0 = v(Q, "Spine2");
    X(o0, 1.5), l(r0, S.sol, 0.5, 4.4, 0.55, { chao: true }), l(r0, S.fogo, 0.4, 3.2, 0.45, { chao: true }), A(ba(r0.x, 0.02, r0.z), 2, S.fogo);
    for (let c0 = 0; c0 < 10; c0++) {
      let l0 = c0 / 10 * 6.283;
      z(ba(r0.x + Math.cos(l0) * 0.7, 0.1, r0.z + Math.sin(l0) * 0.7), 3, { f: 2.6, dir: ba(Math.cos(l0) * 0.5, 1, Math.sin(l0) * 0.5), abre: 0.4, t: 0.3, d: 0.6 });
    }
  }, incendeia(Q, r0) {
    let o0 = r0 * 60;
    if (Math.random() < 0.75 * o0) {
      let c0 = ["Hips", "Spine2", "LeftLeg", "RightLeg", "LeftArm", "RightArm", "LeftForeArm", "RightForeArm", "Head"][Math.floor(Math.random() * 9)];
      z(v(Q, c0), 1, { f: 0.7, abre: 0.6, t: 0.17, d: 0.44, raio: 0.18, frio: 0.12 });
    }
  }, queima(Q, r0 = 2) {
    for (let o0 = 0; o0 < r0; o0++) z(v(Q, ["Spine2", "Hips", "LeftArm", "RightArm", "LeftLeg", "RightLeg"][Math.floor(Math.random() * 6)]), 1, { f: 0.6, abre: 0.5, t: 0.13, d: 0.42, raio: 0.16, frio: 0.2 });
    Math.random() < 0.3 && I(v(Q, "Spine2"), 1, { r: 0.09, d: 0.7 });
  }, cospe(Q, r0) {
    let o0 = ba(), c0 = ba();
    Q.cranio(o0, c0), c0.lerp(r0, 0.6).normalize(), c(o0, S.sol, 0.8), z(o0, 16, { f: 6.5, dir: c0, abre: 0.28, t: 0.24, d: 0.4, atrito: 4, sobe: 1 }), B(o0, 12, { f: 7.5, dir: c0, t: 0.1, cima: 0.8 }), I(o0, 3, { r: 0.12 });
  }, jorra(Q, r0, o0, c0, l0) {
    let y0 = Q.p, U0 = (Y0) => ba(y0.x + c0.x * Y0, 0, y0.z + c0.z * Y0);
    if (r0 === "estouro") {
      X(o0.clone().addScaledVector(c0, 0.35), l0 ? 1.05 : 0.6, c0);
      for (let Y0 = 0; Y0 < 3; Y0++) z(o0, 5, { f: 6 + Y0 * 1.6, dir: c0, abre: 0.34, t: 0.22, d: 0.34, atrito: 5, sobe: 0.6 });
    } else if (r0 === "canela") {
      for (let Y0 = 0; Y0 < 3; Y0++) z(o0, 4, { f: 3.4 + Y0 * 1.4, dir: c0, abre: 0.5, t: 0.2, d: 0.34, atrito: 5, sobe: 1.4 });
      F(o0, 8, { f: 4 }), $(U0(1.5), 0.34, 0.72, 0.34, 0, false);
    } else if (r0 === "geiser") $(U0(1.55), 0.62, 2.1, 0.5), $(U0(2.3), 0.42, 1.4, 0.42, 0.06);
    else if (r0 === "coluna") $(U0(0.95), 0.5, 2.7, 0.46), z(o0, 12, { f: 5, dir: Vp, abre: 0.4, t: 0.24, d: 0.5 });
    else if (r0 === "fenda") {
      let Y0 = U0(1.25);
      X(Y0.clone().setY(0.35), 0.9), p(Y0, 1.5, S.fogo);
      let x0 = ba(c0.z, 0, -c0.x);
      [[1.35, 0, 0], [2.05, 0.5, 0.05], [2.05, -0.5, 0.07], [2.7, 0.05, 0.11]].forEach(([le, he, ve], J0) => $(U0(le).addScaledVector(x0, he), 0.46 - J0 * 0.05, 1.5 - J0 * 0.2, 0.42, ve));
    } else r0 === "cranio" && p0.cospe(Q.b, c0);
  }, arrasta(Q, r0, o0) {
    let c0 = a0.get(Q) || {}, l0 = v(Q, r0), y0 = c0[r0] ??= { p: ba(), t: -1 };
    a0.set(Q, c0);
    let U0 = Q.t - y0.t, Y0 = M.copy(l0).sub(y0.p).length();
    if (U0 > 0 && U0 < 0.06 && Y0 / U0 > 2.2) {
      let x0 = M.multiplyScalar(-0.75 / Y0).clone(), le = o0 ? 3 : 2;
      x0.y += 0.16;
      for (let he = 0; he < le; he++) z(x.copy(y0.p).lerp(l0, (he + Math.random()) / le).clone(), 1, { f: 1.9, dir: x0, abre: 0.14, t: o0 ? 0.23 : 0.15, d: 0.26, raio: 0.04, fina: 1.5, sobe: 2.4, frio: 0.04, deita: 0.86 });
      Math.random() < 0.5 && F(l0, 1, { f: 1, d: 0.5 });
    }
    y0.p.copy(l0), y0.t = Q.t;
  }, roda(Q) {
    p0.arrasta(Q, "RightFoot", true), J(v(Q, "RightFoot"), v(Q, "RightLeg"), 2);
  }, desfazCinzas(Q) {
    for (let r0 of ["Head", "Spine2", "Hips", "LeftArm", "RightArm", "LeftForeArm", "RightForeArm", "LeftLeg", "RightLeg", "LeftFoot", "RightFoot"]) {
      let o0 = v(Q, r0);
      U(o0, 4, { f: 1.4, raio: 0.16 }), F(o0, 3, { f: 1.4, raio: 0.16, d: 0.8 });
    }
    c(v(Q, "Spine2"), S.sol, 1.2), u(Q, [S.fuligem, S.magma], 0.3, 0.6);
  }, refazFogo(Q) {
    let r0 = Q.raiz.position, o0 = v(Q, "Spine2");
    c(o0, S.sol, 0.95), l(ba(r0.x, 0, r0.z), S.fogo, 1.7, 0.4, 0.26, { chao: true });
    for (let c0 = 0; c0 < 9; c0++) {
      let l0 = c0 / 9 * 6.283;
      z(ba(r0.x + Math.cos(l0) * 0.45, 0.1 + Math.random() * 0.5, r0.z + Math.sin(l0) * 0.45), 2, { f: 3, dir: ba(-Math.cos(l0) * 0.2, 1, -Math.sin(l0) * 0.2), abre: 0.2, t: 0.26, d: 0.46 });
    }
    F(o0, 12, { f: 3, raio: 0.4 });
  }, fuligem(Q, r0) {
    z(ba(Q.x, 0.15, Q.z), 2, { f: 0.7, abre: 0.6, t: 0.17, d: 0.5, raio: 0.25, frio: 0.15 }), U(ba(Q.x, Q.y + 0.7, Q.z), 3, { f: 1, raio: 0.42, dir: r0.clone().negate() }), Math.random() < 0.4 && I(ba(Q.x, 0.5, Q.z), 1, { r: 0.1, d: 0.55 });
  }, fornalha(Q, r0, o0) {
    let c0 = v(Q, "Spine2"), l0 = v(r0, "Spine2");
    M.copy(l0).sub(c0).normalize(), z(c0.lerp(l0, 0.4), 2, { f: 2.4 + 2 * o0, dir: M.clone(), abre: 0.7, t: 0.14 + 0.12 * o0, d: 0.34 }), F(l0, 2, { f: 2 }), Math.random() < 0.4 && I(l0, 1, { r: 0.1 });
  }, solNasce(Q, r0) {
    let o0 = Q.b, c0 = P5(S.tom), l0 = c0.g, y0 = 0, U0 = 0, Y0 = l0.position, x0 = r0 + 2;
    L(l0, x0, (le, he) => {
      let ve = le * x0, J0 = Q.canhao;
      if (/^habilidade/.test(o0.nomeAcao || "") && o0.acao && !(J0 && J0.disparou) || (U0 += he * 9), l0.visible = U0 < 1, !l0.visible) return;
      let Se = Math.min(1, ve / r0) ** 1.5, re = (0.05 + 0.62 * Se) * (1 - U0) * (1 + 0.05 * Math.sin(ve * 60));
      if (U0 || (v(o0, "LeftHand").add(v(o0, "RightHand")).multiplyScalar(0.5), o0.osso("LeftHand", f), o0.osso("RightHand", x), Y0.copy(f).add(x).multiplyScalar(0.5).addScaledVector(_.set(Math.sin(Q.dir), 0, Math.cos(Q.dir)), re * 0.85), Q.sol = Y0, Q.solR = re), l0.rotation.set(ve * 5, ve * 7, 0), c0.poe(re, he), y0 -= he, he && y0 <= 0 && !U0) {
        y0 = 0.016;
        let M0 = ba().randomDirection(), i0 = Y0.clone().addScaledVector(M0, 0.8 + re * 1.4);
        z(i0, 1, { f: 4.4, dir: M0.clone().negate(), abre: 0.12, t: 0.1 + 0.1 * Se, d: 0.24, sobe: 0, atrito: 0.6, frio: 0.25 }), z(Y0.clone().addScaledVector(M0, re), 1, { f: 1.4, abre: 0.6, t: 0.12 + 0.16 * Se, d: 0.32, frio: 0.1 }), Math.random() < 0.5 && F(ba(Q.p.x + Up(-1.2, 1.2), 0.05, Q.p.z + Up(-1.2, 1.2)), 1, { g: -5, f: 1, d: 0.6 });
      }
    }), l(Q.p, S.fogo, 3, 0.4, r0, { chao: true, fino: true }), l(Q.p, S.sol, 2, 0.3, r0 * 0.8, { chao: true, fino: true }), d(0.5, r0 + 1.3);
  }, feixe(Q, r0, o0, c0) {
    let l0 = new Te(), y0 = XL(S.tom), U0 = P5(S.tom), Y0 = P5(S.tom);
    l0.add(y0.g, U0.g, Y0.g);
    let x0 = new k0(new _o(1, 1).rotateX(-Math.PI / 2).translate(0, 0, 0.5), o({ color: "#1a100c" })), le = new k0(x0.geometry, r({ color: S.fogo })), he = new Te();
    x0.geometry.userData = {}, x0.userData.proprio = true, x0.renderOrder = 1, le.renderOrder = 2, x0.position.y = 0.028, le.position.y = 0.036, he.add(x0, le), L(he, r0 + 2.4, (i0) => {
      let P0 = i0 * (r0 + 2.4), xe = P0 < r0 ? 1 : 1 - (P0 - r0) / 2.4;
      x0.material.opacity = 0.7 * xe, le.material.opacity = 0.62 * xe * xe;
    }), he.visible = false;
    let ve = 0, J0 = 0, Pe = 0, Se = 1, re = ba(), M0 = ba();
    W(r0 + 0.3, 1, (i0) => {
      i0.position.set(l0.position.x, 0, l0.position.z).addScaledVector(re, J0 * 0.5), i0.quaternion.copy(e.quaternion), i0.position.y = 0.1, i0.scale.set(Math.max(3, J0 * 1.15), 3.8, 1), i0.visible = J0 > 1;
    }), L(l0, r0 + 0.35, (i0, P0) => {
      let xe = i0 * (r0 + 0.35);
      if (re.set(Math.sin(Q.b.raiz.rotation.y), 0, Math.cos(Q.b.raiz.rotation.y)), o0() || (ve = Math.min(1, ve + P0 * 6)), l0.visible = ve < 1 && xe > 0, !l0.visible) return;
      Q.sol && !ve && l0.position.copy(Q.sol), Se = c0(), J0 += (Se - J0) * (1 - Math.exp(-26 * P0)), l0.quaternion.setFromUnitVectors(M0.set(0, 0, 1), re);
      let pe = 0.62 * (1 - ve) * (0.6 + 0.4 * Yd(xe / 0.08)) * (1 + 0.05 * Math.sin(xe * 90) + 0.04 * Math.sin(xe * 57));
      y0.poe(pe, Math.max(0.01, J0), P0), U0.g.position.z = J0, U0.poe(pe * 1.55 * (1 + 0.12 * Math.sin(xe * 70)), P0), Y0.poe(pe * 1.3 * (1 + 0.08 * Math.sin(xe * 80)), P0), he.visible = true, he.position.set(Q.p.x, 0, Q.p.z).addScaledVector(re, 0.7), he.rotation.y = Q.b.raiz.rotation.y;
      let Le = Math.max(he.scale.z, J0);
      if (ve || (x0.scale.set(1.25, 1, Le), le.scale.set(0.5 + 0.12 * Math.sin(xe * 22), 1, Le)), Pe -= P0, !P0 || Pe > 0 || ve) return;
      Pe = 0.016;
      let ze = R.set(re.z, 0, -re.x), w0 = l0.position.clone().addScaledVector(re, J0);
      for (let L0 = 0; L0 < 4; L0++) {
        let K0 = Math.random() * J0, Q0 = Math.random() * 6.28, ne = l0.position.clone().addScaledVector(re, K0).addScaledVector(ze, Math.cos(Q0) * pe * 1.05);
        ne.y += Math.sin(Q0) * pe * 1.05, z(ne, 1, { f: 5, dir: re.clone().multiplyScalar(0.9).add(ba(0, 0.2, 0)), abre: 0.4, t: 0.3, d: 0.34, atrito: 3 });
      }
      z(w0, 3, { f: 5.5, abre: 1, dir: re.clone().multiplyScalar(-0.3), t: 0.36, d: 0.4, atrito: 3.4 });
      let D0 = Math.random() * J0, X0 = ba(l0.position.x + re.x * D0, 0.05, l0.position.z + re.z * D0);
      Math.random() < 0.5 && B(X0, 1, { f: 3.4, t: 0.09 }), Math.random() < 0.35 && I(X0, 1, { r: 0.24, d: 0.9 }), z(X0, 1, { f: 1.2, t: 0.24, d: 0.5 }), Math.random() < 0.3 && U(X0.setY(1), 2, { raio: 0.6 });
    });
  }, catastrofe(Q, r0) {
    let o0 = ba(Q.x, 0.9, Q.z);
    X(o0, r0 * 0.95), c(o0, "#ffffff", r0 * 0.9);
    for (let [c0, l0, y0, U0] of [[1.35, 0, 0.5, S.sol], [1.05, 0, 0.42, S.fogo], [1.7, 1, 0.7, S.claro]]) l(ba(Q.x, 0, Q.z), U0, 0.5, r0 * c0, y0, { chao: true, fino: !!l0 });
    p(ba(Q.x, 0, Q.z), r0 * 0.7, S.fogo), $(ba(Q.x, 0, Q.z), 1.1, 4.4, 0.75);
    for (let c0 = 0; c0 < 7; c0++) {
      let l0 = (c0 + Math.random() * 0.5) / 7 * 6.283, y0 = r0 * Up(0.45, 0.8);
      $(ba(Q.x + Math.cos(l0) * y0, 0, Q.z + Math.sin(l0) * y0), 0.42, Up(1.2, 2.2), 0.5, 0.05 + c0 * 0.03);
    }
    B(o0, 26, { f: 10, t: 0.16, d: 1.1, raio: 0.6 }), F(o0, 34, { f: 8, g: 0, d: 1.4, raio: 0.8, t: 0.08 }), I(o0, 12, { r: 0.4, f: 4, d: 1.3 }), W(0.9, 1.2, (c0) => {
      c0.position.set(Q.x, 0, Q.z), c0.quaternion.copy(e.quaternion), c0.scale.set(r0 * 2.4, 5, 1);
    });
  }, ofereceFogo(Q, r0) {
    for (let o0 of ["Left", "Right"]) {
      let c0 = v(Q, o0 + "Hand").add(ba(0, 0.08, 0));
      z(c0, 1 + (Math.random() < r0 ? 1 : 0), { f: 2.2 + 2 * r0, dir: Vp, abre: 0.25, t: 0.16 + 0.14 * r0, d: 0.5, raio: 0.06 }), Math.random() < 0.3 && F(c0, 1);
    }
  } };
  return p0;
}
var V1 = "#b8863f", Hi = "#dcb064", Uf = "#7d5526", O5 = "#27406e", oo = "#2fe0d0", Yl = ["#e2bf78", "#c9994f", "#a87a3a", "#f4dfa6"], F5 = 0.56, Kd = 0.36, $F = 0.93, M00 = Array.from({ length: 18 }, (a46, e) => {
  let t = e / 18 * j0;
  return [72e-4 * 16 * Math.sin(t) ** 3, 76e-4 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))];
}).reverse(), R00 = [[-0.012, -0.2], [0.014, -0.2], [0.02, -0.12], [0.062, -0.05], [0.082, 0.04], [0.086, 0.12], [0.1, 0.17], [0.078, 0.21], [0.03, 0.222], [-0.026, 0.19], [-0.062, 0.12], [-0.07, 0.03], [-0.052, -0.06], [-0.018, -0.12]], YF = (a46) => {
  let e = [];
  for (let t = 0; t < 2; t++) for (let o = 0; o < 6 - t; o++) {
    let r = 0.075 + o * 0.066, n = (t ? 0.075 : 0.125) * (1 - 0.075 * o), s = -24 - o * 7;
    e.push(Y(ao([[-0.026, 0], [0.026, 0], [0.031, n * 0.72], [0.012, n], [-0.02, n * 0.92], [-0.03, n * 0.6]], 0.016 + t * 0.012, 4e-3), t ? Hi : o % 2 ? O5 : "#2f7f86", { gira: [0, 0, a46 * s], em: [a46 * r, 0.018 - o * 2e-3, t * 0.012], s: o + t * 9, tom: 0.1 }));
  }
  return e;
}, $L, KL = () => {
  if ($L) return $L;
  let a46 = (i, c, l, A = 8) => new Kt(i, c, l, A), e = (i, c, l = 0.026, A = Hi) => Y(a46(i, i, l), A, { em: [0, c, 0] }), t = N0(Y(Fe(0.52, 0.06, 0.4, 0.014), "#a58a5e", { em: [0, 0.03, 0] }), Y(Fe(0.4, 0.06, 0.3, 0.014), V1, { em: [0, 0.09, 0] }), Y(Fe(0.27, 0.06, 0.21, 0.014), Uf, { em: [0, 0.15, 0] }), [-1, 1].map((i) => Y(Fe(0.05, 0.03, 0.02, 5e-3), oo, { em: [i * 0.12, 0.09, 0.155], aceso: 1, tom: 0.05 })), Y(new Ma(0.03), oo, { escala: [1, 0.8, 0.5], em: [0, 0.092, 0.156], aceso: 1, tom: 0.05 }), Y(a46(0.036, 0.052, 0.62), (i) => Math.floor((i.y + 2) * 19) % 3 ? V1 : Uf, { em: [0, 0.48, 0] }), e(0.066, 0.2), e(0.056, 0.36, 0.05, O5), e(0.06, 0.4), e(0.06, 0.32), e(0.054, 0.62), e(0.052, 0.75), [0, 1, 2, 3, 4, 5, 6, 7].map((i) => Y(ao([[-0.022, 0], [0.022, 0], [0.034, 0.075], [0, 0.125], [-0.034, 0.075]], 0.014, 4e-3), i % 2 ? O5 : Hi, { matriz: new qe().makeRotationY(i * j0 / 8).multiply(new qe().makeTranslation(0, 0.76, 0.045)).multiply(new qe().makeRotationX(0.42)) })), Y(a46(0.024, 0.024, 0.09), V1, { em: [0, 0.89, 0] })), o = N0([-1, 1].map((i) => Y(ot([[0, 0, 0], [i * 0.2, 4e-3, 0], [i * 0.42, -6e-3, 0], [i * F5, 0.022, 0], [i * (F5 + 0.05), 0.07, 0]], (c) => 0.03 - 0.014 * c, { N: 7, lados: 6 }), V1)), [-1, 1].map((i) => Y(new Ma(0.026), oo, { em: [i * (F5 + 0.052), 0.084, 0], aceso: 1, tom: 0.05 })), YF(1), YF(-1), Y(a46(0.088, 0.088, 0.05, 12), Hi, { gira: [90, 0, 0], em: [0, 0.03, 4e-3] }), Y(a46(0.06, 0.06, 0.064, 10), Uf, { gira: [90, 0, 0], em: [0, 0.03, 4e-3] }), Y(new Ma(0.046), oo, { escala: [1, 1, 0.8], em: [0, 0.03, 0.018], aceso: 1, tom: 0.05 }), Y(Fe(0.02, 0.13, 0.02, 4e-3), Hi, { em: [0, 0.15, 0] }), Y(new Ma(0.026), Hi, { em: [0, 0.225, 0] })), r = N0([0, 1, 2].map((i) => {
    let c = i * j0 / 3 + 0.5;
    return Y(ot([[0, 0, 0], [Math.cos(c) * 0.1, -Kd * 0.52, Math.sin(c) * 0.1], [Math.cos(c) * 0.185, -Kd, Math.sin(c) * 0.185]], () => 75e-4, { N: 6, lados: 4, gomo: 0.4 }), Hi);
  }), Y(a46(0.205, 0.2, 0.022, 12), Hi, { em: [0, -Kd, 0] }), Y(a46(0.19, 0.075, 0.06, 12), V1, { em: [0, -Kd - 0.04, 0] }), Y(new Ma(0.024), oo, { em: [0, -Kd - 0.085, 0], aceso: 1, tom: 0.05 })), n = N0(Y(ao(M00, 0.13, 0.045), (i, c) => c.y > 0.35 ? "#f0606a" : c.y < -0.35 ? "#7e1626" : "#c62b3a", { aceso: 0.35, tom: 0.1 }), Y(ot([[0.012, 0.075, 0], [0.02, 0.11, 0], [0.05, 0.135, 0.01]], (i) => 0.022 - 6e-3 * i, { N: 3, lados: 5 }), "#8c1b2a"), Y(ot([[-0.018, 0.075, 0], [-0.026, 0.12, 6e-3]], (i) => 0.018 - 6e-3 * i, { N: 2, lados: 5 }), "#e0808a")).translate(0, -Kd + 0.135, 0), s = N0(Y(ao(R00, 0.026, 9e-3), (i) => i.y > 0.12 ? "#ffffff" : i.y < -0.13 ? "#b9e9e2" : "#dcfbf4", { aceso: 0.55, tom: 0.08 }), Y(ot([[0, -0.235, 0], [4e-3, -0.05, 0.014], [0.02, 0.1, 0.014], [0.045, 0.19, 0.01]], (i) => 95e-4 * (1 - 0.6 * i), { N: 6, lados: 4 }), oo, { aceso: 1, tom: 0.05 }), [-1, 1].map((i) => Y(ao([[0, 0], [0.05, 0.028], [0.045, 0.04], [0, 0.018]], 0.034, 2e-3), "#8fd9cf", { gira: [0, i < 0 ? 180 : 0, 0], em: [i * 0.012, 0.02 + i * 0.03, 0], aceso: 0.6 }))).translate(0, -Kd + 0.24, 0);
  return $L = { coluna: t, trave: o, prato: r, coracao: n, pena: s };
};
function Hf(a46, { coluna: e = true, larg: t = 6e-3, ...o } = {}) {
  let r = KL(), n = new Te(), s = new Te(), i = new Te(), c = new Te(), l = (d, f) => {
    let x = a46(d, { larg: t, ...o });
    return f.add(x), x;
  };
  n.add(s, i, c), s.position.y = $F, e && l(r.coluna, n), l(r.trave, s), l(r.prato, i), l(r.prato, c);
  let A = l(r.coracao, i), p = l(r.pena, c), u = { g: n, trave: s, pE: i, pD: c, coracao: A, pena: p, k: 0, pende(d, f = 0, x = 0.012) {
    u.k = d;
    let M = d * 0.4 + Math.sin(f * 1.7) * x;
    s.rotation.z = M;
    for (let [R, _] of [[i, -1], [c, 1]]) R.position.set(_ * F5 * Math.cos(M), $F + _ * F5 * Math.sin(M) + 0.02, 0), R.rotation.set(Math.sin(f * 1.3 + _) * x * 2, f * 0.12 * _, Math.sin(f * 1.9 + _ * 2) * x * 2.4);
  } };
  return u.pende(0), u;
}
var YL, QL = () => {
  if (YL) return YL;
  let a46 = [], e = (...n) => {
    for (let [s, i] of n) a46.push(s, 0, -i);
  }, t = (n, s, i, c) => e(n, s, i, n, i, c), o = (n, s, i = 36) => {
    for (let c = 0; c < i; c++) {
      let l = c / i * j0, A = (c + 1) / i * j0, p = (u, d) => [Math.cos(d) * u, Math.sin(d) * u];
      t(p(n, l), p(s, l), p(s, A), p(n, A));
    }
  };
  o(0.96, 1), o(0.7, 0.72), o(0.3, 0.325, 24);
  let r = (n, s, i, c, l, A = 0.016) => {
    let p = Math.hypot(c - s, l - i), u = -(l - i) / p * A, d = (c - s) / p * A;
    t(n(s + u, i + d), n(s - u, i - d), n(c - u, l - d), n(c + u, l + d));
  };
  for (let n = 0; n < 12; n++) {
    let s = n / 12 * j0, i = (c, l) => [Math.cos(s) * (0.84 + l) + Math.sin(s) * c, Math.sin(s) * (0.84 + l) - Math.cos(s) * c];
    if (n % 4 === 0) {
      r(i, 0, -0.09, 0, 0.01), r(i, -0.05, 5e-3, 0.05, 5e-3);
      for (let c = 0; c < 6; c++) {
        let l = c / 6 * j0, A = (c + 1) / 6 * j0;
        r(i, Math.sin(l) * 0.032, 0.052 - Math.cos(l) * 0.042, Math.sin(A) * 0.032, 0.052 - Math.cos(A) * 0.042, 0.01);
      }
    } else if (n % 4 === 1) for (let c of [-0.05, 0, 0.05]) for (let l = 0; l < 4; l++) r(i, -0.07 + l * 0.035, c + (l % 2 ? 0.016 : -0.016), -0.035 + l * 0.035, c + (l % 2 ? -0.016 : 0.016), 9e-3);
    else n % 4 === 2 ? (r(i, -0.07, 0, 0, 0.045, 0.011), r(i, 0, 0.045, 0.07, 0, 0.011), r(i, -0.07, 0, 0, -0.04, 0.011), r(i, 0, -0.04, 0.07, 0, 0.011), t(i(-0.018, 0), i(0, 0.02), i(0.018, 0), i(0, -0.018)), r(i, 0.01, -0.04, 0.03, -0.085, 0.01)) : (r(i, 0, -0.09, 0, 0.085, 0.01), r(i, 0, 0.085, 0.045, 0.05, 0.01), r(i, 0.045, 0.05, 0.03, -0.03, 0.01), r(i, 0.03, -0.03, 0, -0.05, 0.01));
  }
  for (let n = 0; n < 8; n++) {
    let s = n / 8 * j0, i = (c, l) => [Math.cos(l) * c, Math.sin(l) * c];
    e(i(0.36, s - 0.12), i(0.62, s), i(0.36, s + 0.12));
  }
  return YL = new ue().setAttribute("position", new Z0(a46, 3));
};
var va = (a46 = 0, e = 0, t = 0) => new s0(a46, e, t), Qd = va(0, 1, 0), Wf = (a46, e = 0, t = 1) => Math.min(t, Math.max(e, a46)), Gf = (a46) => (a46 = Wf(a46), a46 * a46 * (3 - 2 * a46)), KF = (a46, e) => a46 + Math.random() * (e - a46), S00 = ["#3a3035", "#241e22", "#4d4145", "#171316"], y00 = ["#5b5052", "#3b3336", "#7a6e6c", "#2a2427"], L00 = ["#ffe0a0", "#d9a441", "#fff3cf"], ZL = `uniform float uT,uK,uAceso,uSem;uniform mat3 uTom;varying vec2 vP;
vec2 dado(vec2 p){p+=uSem;p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}
void main(){
  float r=length(vP),a=atan(vP.y,vP.x),borda=.86+.07*sin(a*5.+uSem)+.05*sin(a*11.-uSem*2.)+.03*sin(a*17.+1.3);if(r>borda*uK)discard;
  vec2 q=vP*3.1,n=floor(q),f=fract(q),mg,mr,id;float md=8.;
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j),o=dado(n+g);vec2 d=g+o*.86-f;float l=dot(d,d);if(l<md){md=l;mr=d;mg=g;id=n+g;}}
  md=8.;for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){vec2 g=mg+vec2(i,j),o=dado(n+g);vec2 d=g+o*.86-f;if(dot(mr-d,mr-d)>.0001)md=min(md,dot(.5*(mr+d),normalize(d-mr)));}
  float s=dado(id).x,puls=.5+.5*sin(uT*(2.2+3.*uAceso)+s*6.28),larg=.05+.055*(1.-r)+.03*uAceso*puls;vec3 pedra=mix(vec3(.018,.012,.015),vec3(.075,.058,.062),floor(s*4.)/3.);
  float calor=limitaC(1.-r*.75)*(.72+.28*puls)+.35*uAceso;vec3 c=pedra;
  if(md<larg)c=calor>.95?vec3(1.,.74,.24):calor>.62?vec3(1.,.28,.03):vec3(.62,.07,.01);else if(md<larg+.05)c=mix(pedra,vec3(.34,.04,.012),.75);
  if(r>borda*uK-.045)c=vec3(.85,.16,.02);
  gl_FragColor=vec4(max(vec3(0.),uTom*c),.96);
#include <colorspace_fragment>
}`.replace("void main", `float limitaC(float x){return clamp(x,0.,1.);}
void main`), JL = new on(1, 40).rotateX(-Math.PI / 2), e_ = (() => {
  let a46 = [];
  for (let e = 0; e < 16; e++) {
    let t = e / 16 * Math.PI * 2, o = e % 2 ? 0.66 : 1, r = e % 2 ? 0.05 : 0.085, n = 0.3, s = Math.cos(t), i = Math.sin(t);
    a46.push(s * n - i * r, 0, i * n + s * r, s * o, 0, i * o, s * n + i * r, 0, i * n - s * r);
  }
  for (let e = 0; e < 32; e++) {
    let t = e / 32 * Math.PI * 2, o = (e + 1) / 32 * Math.PI * 2, r = (n, s) => [Math.cos(s) * n, 0, Math.sin(s) * n];
    a46.push(...r(0.24, t), ...r(0.24, o), ...r(0.29, t), ...r(0.24, o), ...r(0.29, o), ...r(0.29, t));
  }
  return new ue().setAttribute("position", new Z0(a46, 3));
})(), _00 = (() => {
  let a46 = [], e = [];
  for (let o = 0; o < 40; o++) {
    let r = o / 40 * Math.PI * 2, n = (o + 1) / 40 * Math.PI * 2;
    for (let [s, i, c] of [[0.95, r, 1], [0.95, n, 1], [1.9, r, 0], [0.95, n, 1], [1.9, n, 0], [1.9, r, 0]]) a46.push(Math.cos(i) * s, Math.sin(i) * s, 0), e.push(1, 1, 1, c * c);
  }
  return new ue().setAttribute("position", new Z0(a46, 3)).setAttribute("color", new Z0(e, 4));
})();
function Zd(a46 = (o) => o, { n: e = 26, dentro: t = false } = {}) {
  let o = new Te(), r = new Te(), n = new k0(new vo(1, 3), new it({ color: "#0b080a", fog: false })), s = new k0(new no(0.97, 1.075, 44), new it({ color: a46("#ffe6a6"), fog: false, side: Tt })), i = new k0(_00, new it({ color: a46("#ff7a1e"), vertexColors: true, transparent: true, depthWrite: false, blending: Wr, fog: false, side: Tt })), c = $l(e), l = [["#fff0b0", "#ff9a2a"], ["#ffc53a", "#e8430f"], ["#ff8a1f", "#a81c06"]].map((R) => R.map((_) => new W0(a46(_)))), A = new qe(), p = new Re(), u = new Re(), d = va(), f = va(), x = va(0, 0, 1);
  s.renderOrder = 3, n.renderOrder = 4, i.renderOrder = 2, c.renderOrder = 3;
  for (let R = 0; R < e; R++) c.pinta(R, ...l[R % 3]);
  r.add(i, c, s), o.add(n, r);
  let M = Math.random() * 20;
  t && (n.material.side = Tt), r.traverse((R) => {
    R.isMesh && (R.frustumCulled = false);
  });
  for (let R of [n, s, c]) R.userData.proprio = true;
  return c.onBeforeRender = (R, _, E) => {
    o.getWorldQuaternion(u).invert(), r.quaternion.copy(u).multiply(E.quaternion);
  }, { g: o, bola: n, frente: r, poe(R, _, { coroa: E = 1, luz: g = 1 } = {}) {
    M += _, o.scale.setScalar(Math.max(1e-4, R)), i.material.opacity = 0.55 * g, i.scale.setScalar(1 + 0.03 * Math.sin(M * 9) + 0.25 * (E - 1)), r.position.set(0, 0, 0);
    for (let m = 0; m < e; m++) {
      let b = m / e * Math.PI * 2 + 0.12 * Math.sin(M * 1.3 + m * 2.1), h = (0.34 + 0.16 * Math.sin(M * (7 + m % 5) + m * 1.9) + (m % 4 ? 0 : 0.18)) * E;
      p.setFromAxisAngle(x, b - Math.PI / 2 + 0.24 * Math.sin(M * 3 + m)), c.setMatrixAt(m, A.compose(d.set(Math.cos(b) * 0.9, Math.sin(b) * 0.9, -0.04), p, f.set(0.3 * Math.min(1, E), Math.max(0.01, h), 0.18)));
    }
    c.instanceMatrix.needsUpdate = true;
  } };
}
function QF({ camera: a46, veu: e, luz: t, estilhaca: o, pedras: r, clarao: n, anel: s, racha: i, lua: c, fx: l }) {
  let A = (...v) => l.nasceNaCor(...v), p = (v) => l.tinta(v), u = (v, S) => v.osso(S, va()), d = va(), f = va(), x = va(), M = (v, S = 0) => va(v.x, S, v.z), R = {}, _ = (v, S, L) => o(v, S, y00, { f: 1.4, g: 1.2, cima: 0.7, t: 0.1, d: 0.8, raio: 0.3, ...L }), E = (v, S, L) => r(v, S, S00, { f: 5, g: 13, d: 0.65, t: 0.11, cima: 1.2, raio: 0.2, ...L });
  function g() {
    let v = new Te(), S = [[1.32, 1.62, "#ffe2a0", 0.95, 1.5], [1.6, 2.15, "#ff9a2a", 0.85, 1.1], [2.05, 2.75, "#c22a08", 0.7, 0.8]].map(([T, q, D, w, C], z) => {
      let F = [], U = [], I = new W0(p(D)), B = (G) => {
        let H = G / 72 * 6.283, N = 0.55 + 0.45 * Math.sin(G * 0.7 + z * 2) * Math.sin(G * 0.31 + z), k = 0.35 + 0.65 * (G / 72 * 3 % 1);
        return { w: H, r: T + (q - T) * N, al: k };
      };
      for (let G = 0; G < 72; G++) {
        let H = B(G), N = B((G + 1) % 72), k = (G + 1) / 72 * 6.283, K = (W, $) => [Math.cos(W) * $, 0, Math.sin(W) * $];
        F.push(...K(H.w, T), ...K(H.w, H.r), ...K(k, T), ...K(H.w, H.r), ...K(k, N.r), ...K(k, T));
        for (let W of [H.al, H.al * 0.5, N.al, H.al * 0.5, N.al * 0.5, N.al]) U.push(I.r, I.g, I.b, W);
      }
      let V = new k0(new ue().setAttribute("position", new Z0(F, 3)).setAttribute("color", new Z0(U, 4)), new it({ vertexColors: true, transparent: true, depthWrite: false, side: Tt, fog: false, opacity: w }));
      return V.userData.proprio = true, V.frustumCulled = false, V.renderOrder = 5, v.add(V), { m: V, v: C, op: w };
    }), L = Math.random() * 6;
    return v.rotation.set(0.24, 0, 0.16), { g: v, poe(T, q, D, w) {
      L += q, v.scale.setScalar(Math.max(1e-4, T));
      for (let C of S) C.m.rotation.y -= C.v * D * q, C.m.material.opacity = C.op * w;
    } };
  }
  function m(v, S, L = 0.5, T = "#ffc53a", q = 0.9) {
    let D = new k0(e_, t({ color: p(T) }));
    D.renderOrder = 3, D.position.set(v.x, 0.05, v.z);
    let w = Math.random() * 0.4;
    A(D, L, (C) => {
      D.scale.setScalar(Math.max(0.01, S * (0.35 + 0.65 * (1 - (1 - C) ** 3)))), D.rotation.y = w + C * 0.5, D.material.opacity = q * (1 - C * C);
    });
  }
  function b(v, S = 0.9, L = 3.2) {
    let T = M(v), q = $d(l.tomDoFogo()), D = q.g, w = 0.56;
    D.position.copy(T);
    let C = 0;
    A(D, w, (z, P) => {
      q.poe(S * 0.62, L, 1 - (1 - Wf(z / 0.2)) ** 3, z < 0.45 ? 1 : 1 - ((z - 0.45) / 0.55) ** 1.5, P), C -= P, P && C <= 0 && z < 0.7 && (C = 0.03, l.chama(va(T.x, L * Math.random() * 0.7, T.z), 1, { f: 2.6, dir: Qd, abre: 0.4, t: 0.2, d: 0.4, raio: S * 0.35 }));
    }), m(T, S * 2.1, 0.55), n(va(T.x, 0.6, T.z), p("#ffc53a"), 1.1 + S * 0.6), i(va(T.x, 0.02, T.z), S * 1.4, p("#ff7a1e")), E(va(T.x, 0.2, T.z), 12, { f: 6, cima: 2.6, raio: S * 0.5 }), _(va(T.x, 0.3, T.z), 14, { f: 4.4, cima: 1.6, d: 0.9 }), l.brasas(va(T.x, 0.8, T.z), 12, { f: 5, cima: 2, d: 0.9 });
  }
  function h(v, S, L, T, q, D) {
    let z = new xt(i7, new it({ vertexColors: true, fog: false }), 22), P = Array.from({ length: 11 }, () => va()), F = P.map(() => va()), U = new Re(), I = new Re(), B = new qe(), V = va(), G = new W0(), H = new W0("#3b3236"), N = new W0(p("#ff8a2a"));
    z.frustumCulled = false, z.renderOrder = 3;
    let k = false, K = 0, W = 0;
    A(z, T + 0.25, ($, X) => {
      let J = $ * (T + 0.25);
      K += X, (!D() || J > T) && (W = Math.min(1, W + X * 9));
      let n0 = L * q(J) * (1 - W);
      if (z.visible = n0 > 0.05, v.osso(S + "ForeArm", d), v.osso(S + "Hand", f), x.copy(f).sub(d).normalize(), k || (k = true, P.forEach((a0, p0) => {
        a0.copy(f), F[p0].copy(f);
      })), X) {
        P[0].copy(f);
        for (let p0 = 1; p0 < 11; p0++) {
          let Q = P[p0], r0 = F[p0], o0 = Q.x, c0 = Q.y, l0 = Q.z, y0 = Math.exp(-2.2 * X);
          Q.x += (Q.x - r0.x) * y0, Q.y += (Q.y - r0.y) * y0 - 5 * X * X, Q.z += (Q.z - r0.z) * y0, Q.addScaledVector(x, 9 * X * X * p0), r0.set(o0, c0, l0), Q.y < 0.05 && (Q.y = 0.05);
        }
        let a0 = n0 / 10;
        for (let p0 = 0; p0 < 4; p0++) for (let Q = 1; Q < 11; Q++) {
          V.copy(P[Q]).sub(P[Q - 1]);
          let r0 = V.length() || 1e-3;
          P[Q].copy(P[Q - 1]).addScaledVector(V, a0 / r0);
        }
      }
      if (!z.visible) return;
      let g0 = Math.min(22, Math.max(3, Math.ceil(n0 / 0.1)));
      for (let a0 = 0; a0 < 22; a0++) {
        if (a0 >= g0) {
          B.makeScale(0, 0, 0), z.setMatrixAt(a0, B);
          continue;
        }
        let p0 = (a0 + 0.5) / g0 * 10, Q = Math.min(9, Math.floor(p0));
        V.copy(P[Q + 1]).sub(P[Q]);
        let r0 = V.length() || 1e-3;
        d.copy(P[Q]).addScaledVector(V, p0 - Q), U.setFromUnitVectors(Qd, V.divideScalar(r0)).multiply(I.setFromAxisAngle(Qd, a0 % 2 ? 0 : 1.57));
        let o0 = 0.1;
        z.setMatrixAt(a0, B.compose(d, U, V.set(o0, Math.max(o0, n0 / g0 * 0.95), o0))), z.setColorAt(a0, G.copy(H).lerp(N, Wf(0.3 + 0.7 * a0 / g0 + 0.25 * Math.sin(K * 22 - a0))));
      }
      z.instanceMatrix.needsUpdate = true, z.instanceColor && (z.instanceColor.needsUpdate = true), X && Math.random() < 0.5 && l.brasas(P[10], 1, { f: 1, d: 0.5, t: 0.045 });
    });
  }
  return { luasDoEclipse() {
    let v = p("#ff7a1e");
    return R[v] ??= [c(2.65, 0.32, p("#3a0d06"), p("#ff9a2e"), { fora: p("#ffe9b0") }), c(2.3, 0.07, "#1a1013", p("#ff6a14"))];
  }, seloSolar: m, pilarSolar: b, poDeCinza: _, correnteViva: h, impactoDoEclipse(v, S, L) {
    E(v, L ? 9 : 5, { dir: S, f: 5.5, cima: 0.7 }), _(v, L ? 8 : 4, { dir: S, f: 3, d: 0.5, t: 0.09 }), l.chama(v, L ? 7 : 4, { f: 3.6, dir: S.clone().multiplyScalar(0.8), abre: 0.7, t: L ? 0.2 : 0.15, d: 0.32, atrito: 4.6 }), l.brasas(v, L ? 9 : 5, { f: 4.2, dir: S, d: 0.55 }), L && s(v, L00[0], 0.15, 1.25, 0.3, { fino: true, perto: 0.9 });
  }, pancadaDoEclipse(v, S) {
    m(v, S * 1.25, 0.6, "#ffb02e", 0.8), E(va(v.x, 0.15, v.z), 10, { f: 5.5, cima: 2.2, raio: S * 0.3 });
    for (let L = 0; L < 9; L++) {
      let T = L * 0.698 + Math.random() * 0.4, q = va(Math.cos(T), 0.4, Math.sin(T));
      _(va(v.x + q.x * S * 0.35, 0.12, v.z + q.z * S * 0.35), 2, { f: 3.6, dir: q, firme: 0.7, d: 0.7 }), L % 2 && l.chama(va(v.x + q.x * S * 0.5, 0.1, v.z + q.z * S * 0.5), 1, { f: 1.8, dir: Qd, t: 0.18, d: 0.4 });
    }
  }, zonaDeBrasa(v, S, L) {
    let T = { p: M(v), raio: S, t: 0, dura: L, fim: false, aceso: 0.4 }, q = new Te(), D = { uT: { value: 0 }, uK: { value: 0 }, uAceso: { value: 0 }, uSem: { value: Math.random() * 40 }, uTom: { value: l.tomDoFogo() } }, w = new k0(JL, new Wa({ uniforms: D, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, vertexShader: "varying vec2 vP;void main(){vP=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: ZL })), C = 12, z = $l(C), P = new qe(), F = new Re(), U = va(), I = va();
    z.userData.proprio = true, w.renderOrder = 1, w.position.y = 0.03, z.renderOrder = 3, q.add(w, z);
    let B = [["#ffcf45", "#e8430f"], ["#ff8a1f", "#a81c06"], ["#ffa62e", "#c62f0b"]].map((N) => N.map((k) => new W0(p(k)))), V = Array.from({ length: C }, (N, k) => {
      let K = k * 2.4 + Math.random() * 0.5, W = 0.2 + 0.62 * Math.sqrt((k + 0.5) / C);
      return z.pinta(k, ...B[k % 3]), { x: Math.cos(K) * W, z: Math.sin(K) * W, s: 0.11 + 0.1 * Math.random(), f: Math.random() * 6.28, v: 6 + Math.random() * 5 };
    }), G = 0, H = 0;
    return _(va(v.x, 0.1, v.z), 9, { f: 2.4, raio: S * 0.5 }), s(M(v), p("#ff6a14"), S * 0.25, S * 1.1, 0.35, { chao: true, fino: true }), A(q, 14, (N, k) => {
      if (T.t += k, (T.fim || T.t > T.dura) && (T.fim = true, H = Math.min(1, H + k * 3.2)), q.visible = H < 1, !q.visible) return;
      q.position.set(T.p.x, 0, T.p.z);
      let K = Gf(T.t / 0.3) * (1 - H), W = Wf((T.dura - T.t) / 1.1, 0.25, 1);
      if (D.uT.value += k, D.uK.value = K, D.uAceso.value = T.aceso * W, w.scale.set(T.raio, 1, T.raio), V.forEach(($, X) => {
        let J = $.s * K * W * (0.75 + 0.35 * Math.sin(D.uT.value * $.v + $.f)) * (0.8 + 0.7 * T.aceso);
        F.setFromAxisAngle(Qd, $.f), z.setMatrixAt(X, P.compose(I.set($.x * T.raio, 0.05 + J * 0.3, $.z * T.raio), F, U.set(J, J * 1.5, J)));
      }), z.instanceMatrix.needsUpdate = true, G -= k, k && G <= 0 && !T.fim) {
        G = 0.22;
        let $ = V[Math.floor(Math.random() * C)];
        l.brasas(va(T.p.x + $.x * T.raio, 0.12, T.p.z + $.z * T.raio), 1, { f: 0.4, cima: 1.4, g: -1.2, d: 1.2, t: 0.045, raio: 0.05 });
      }
    }), T;
  }, detonaZona(v, S = 1) {
    v.fim = true, b(v.p, v.raio * (0.85 + 0.15 * S), 2.9 + 0.8 * S);
  }, solDoColapso(v, S) {
    let L = Zd(p, { n: 22 }), T = L.g, q = 0, D = 0;
    T.visible = false, A(T, 2.4, (w, C) => {
      let z = S();
      if (z < 0 && (q = Math.min(1, q + C * 12)), T.visible = q < 1 && (z > 0.02 || q > 0), !T.visible) return;
      let P = (0.05 + 0.2 * Math.max(0, z)) * (1 - q) * (1 + 0.04 * Math.sin(w * 150)), F = va(Math.sin(v.dir), 0, Math.cos(v.dir)), U = u(v.b, "Spine2").addScaledVector(F, 0.45 + P), I = u(v.b, "RightHand").addScaledVector(F, 0.1);
      if (I.y += 0.16 + P, T.position.copy(U).lerp(I, Gf((z - 0.35) / 0.5)), L.poe(P, C, { coroa: 0.8 + 0.7 * Math.max(0, z) }), D -= C, C && D <= 0 && !q) {
        D = 0.02;
        let B = va().randomDirection(), V = T.position.clone().addScaledVector(B, 0.9 + P * 2);
        l.chama(V, 1, { f: 4.2, dir: B.clone().negate(), abre: 0.1, t: 0.1, d: 0.22, sobe: 0, atrito: 0.4, frio: 0.2 }), _(V.addScaledVector(B, 0.3), 1, { f: 4.6, dir: B.negate(), firme: 0.95, g: 0, t: 0.07, d: 0.25, raio: 0.05 });
      }
    });
  }, sugaCinza(v, S, L = 3) {
    for (let T = 0; T < L; T++) {
      let q = va(v.x + KF(-0.7, 0.7), 0.1 + Math.random() * 0.4, v.z + KF(-0.7, 0.7)), D = S.clone().sub(q);
      l.chama(q, 1, { f: 3 + D.length() * 1.6, dir: D.normalize(), abre: 0.12, t: 0.15, d: 0.3, sobe: 0.4, atrito: 0.8, deita: 0.8 }), _(q, 1, { f: 5, dir: D, firme: 0.9, g: 0, d: 0.35 });
    }
  }, solQuePuxa(v, S) {
    let L = v.nat.colapso, T = Zd(p, { n: 30 }), q = S(), D = new Te(), w = g(), C = new k0(JL, new Wa({ uniforms: { uT: { value: 0 }, uK: { value: 0 }, uAceso: { value: 0.6 }, uSem: { value: Math.random() * 40 }, uTom: { value: l.tomDoFogo() } }, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, vertexShader: "varying vec2 vP;void main(){vP=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: ZL })), z = C.material.uniforms, P = u(v.b, "RightHand"), F = q.sol.clone(), U = q.zs.length, I = L.raio + L.maisRaio * U;
    C.renderOrder = 1, C.position.set(q.alvo.x, 0.03, q.alvo.z), D.add(T.g, w.g, C);
    let B = 0, V = 0, G = 0;
    A(D, 3, (H, N) => {
      let k = S(), K = k ? k.t * 60 : 1e3, W = Wf(K / L.junta), $ = Gf((K - L.junta) / L.cai);
      if (V += N, (!k || k.fim) && (B = Math.min(1, B + N * 14)), D.visible = B < 1, !D.visible) return;
      let X = Gf(K / 9), J = (0.24 + (0.62 + 0.1 * U) * Gf(W * 1.15)) * (1 - 0.72 * $) * (1 - B) * (1 + 0.03 * Math.sin(V * 40));
      if (T.g.position.copy(P).lerp(F, X), T.g.position.y -= (L.alto - 0.45) * $ * $, T.poe(J, N, { coroa: 1 + 0.9 * W, luz: 0.8 + 0.6 * W }), w.g.position.copy(T.g.position), w.poe(J, N, 1.2 + 3 * W + 6 * $, X * (1 - B)), z.uT.value += N, z.uK.value = Gf(W * 1.3) * (1 - B), z.uAceso.value = 0.35 + 1.1 * W + $, C.scale.set(I, 1, I), G -= N, N && G <= 0 && K < L.junta) {
        G = 0.022;
        let n0 = va().randomDirection(), g0 = T.g.position.clone().addScaledVector(n0, 1.5 + J * 2.2);
        l.chama(g0, 1, { f: 6.5, dir: n0.clone().negate(), abre: 0.1, t: 0.15, d: 0.26, sobe: 0, atrito: 0.4, frio: 0.2 });
        let a0 = Math.random() * 6.28, p0 = va(q.alvo.x + Math.sin(a0) * I * Math.random(), 0.1, q.alvo.z + Math.cos(a0) * I * Math.random());
        E(p0, 1, { f: 1, cima: 6 * W, g: -4, d: 0.6, t: 0.07 + 0.05 * W });
      }
    });
  }, puxaBrasa(v, S, L) {
    if (Math.random() > L * 34) return;
    let T = u(v, ["Spine2", "LeftHand", "RightHand", "Hips", "LeftLeg", "RightLeg"][Math.floor(Math.random() * 6)]), q = S.clone().sub(T);
    l.chama(T, 1, { f: 2 + q.length() * 1.5, dir: q.normalize(), abre: 0.1, t: 0.12, d: 0.3, sobe: 0, atrito: 0.6 }), _(va(T.x, 0.12, T.z), 1, { f: 3.4, dir: q, firme: 0.8, g: 0, d: 0.4 });
  }, colapsoSolar(v, S, L) {
    let T = M(v), q = $d(l.tomDoFogo()), D = q.g, w = 0.85;
    D.position.copy(T);
    let C = 0;
    A(D, w, (F, U) => {
      q.poe(0.95 + 0.14 * L, 6.4 + 0.6 * L, 1 - (1 - Wf(F / 0.16)) ** 3, F < 0.42 ? 1 : 1 - ((F - 0.42) / 0.58) ** 1.5, U), C -= U, U && C <= 0 && F < 0.6 && (C = 0.02, l.chama(va(T.x, 5 * Math.random(), T.z), 2, { f: 4, dir: Qd, abre: 0.7, t: 0.3, d: 0.5, raio: 0.7 }));
    });
    let z = new Te(), P = 0;
    A(z, 0.34, (F, U) => {
      if (!U) return;
      let I = S * (1 - (1 - F) ** 2), B = 9;
      if (!(I - P < 0.55 && F < 0.98)) {
        P = I;
        for (let V = 0; V < B; V++) {
          let G = (V + Math.random()) / B * 6.283, H = va(Math.sin(G), 0, Math.cos(G)), N = T.clone().addScaledVector(H, I);
          l.chama(N.setY(0.15), 2, { f: 4.4, dir: H.clone().setY(1.5).normalize(), abre: 0.35, t: 0.34, d: 0.5, raio: 0.2 }), V % 3 === 0 && (_(N, 2, { f: 4, dir: H, firme: 0.6, cima: 1 }), E(N, 1, { f: 4, dir: H, cima: 2.4 }));
        }
      }
    }), m(T, S * 1.12, 0.9), m(T, S * 0.7, 0.7, "#ff6a14"), n(va(T.x, 1, T.z), "#ffffff", 2.4 + 0.3 * L), n(va(T.x, 1.1, T.z), p("#ffb02e"), 4 + 0.4 * L), i(va(T.x, 0.02, T.z), S, p("#ff6a14")), l.cratera(T.clone(), 1.7), E(va(T.x, 0.3, T.z), 26 + 5 * L, { f: 9, cima: 4, raio: 0.9, t: 0.17 }), _(va(T.x, 0.4, T.z), 26 + 5 * L, { f: 8, cima: 1.4, d: 1.1, t: 0.15 }), l.brasas(va(T.x, 1.2, T.z), 26, { f: 7, cima: 3, d: 1.3 }), l.calor(0.7, 0.9, (F) => {
      F.position.set(T.x, 0, T.z), F.quaternion.copy(a46.quaternion), F.scale.set(S * 1.5, 5, 1);
    });
    for (let F = 0; F < L; F++) {
      let U = F / L * 6.283 + 0.6;
      l.geiser(va(T.x + Math.sin(U) * S * 0.62, 0, T.z + Math.cos(U) * S * 0.62), 0.6, 3.2, 0.6, 0.08 + F * 0.06, false);
    }
  }, eclipsa(v, S, L) {
    let T = L * 60;
    Math.random() < (0.035 + 0.12 * S) * T && l.brasas(u(v, "Halo"), 1, { f: 0.5, raio: 0.32, cima: 1.2, g: -1, d: 1.1, t: 0.04 }), Math.random() < 0.05 * T && _(u(v, Math.random() < 0.5 ? "LeftHand" : "RightHand"), 1, { f: 0.4, g: 1, t: 0.045, d: 0.7, raio: 0.08 }), S > 0.6 && Math.random() < 0.12 * T && l.chama(u(v, "Queixo"), 1, { f: 0.7, t: 0.08, d: 0.34, raio: 0.05 });
  }, riscoDeRuna(v, S, L) {
    let T = u(v, S);
    l.brasas(T, L ? 2 : 1, { f: 0.9, raio: 0.07, d: 0.5, t: 0.05 }), L && Math.random() < 0.5 && l.chama(T, 1, { f: 0.6, t: 0.13, d: 0.24, raio: 0.05, frio: 0.1 });
  }, passoDeCinza(v, S) {
    _(va(v.x, 0.18, v.z), 4, { f: 1.1, raio: 0.42, t: 0.17, d: 0.75, dir: S.clone().negate(), g: -0.2, cima: 0.25 }), _(va(v.x, v.y + 0.9, v.z), 2, { f: 1.2, raio: 0.4, t: 0.12, d: 0.55, g: -0.4 }), l.brasas(va(v.x, 0.12, v.z), 2, { f: 0.7, raio: 0.35, d: 1, t: 0.05 }), Math.random() < 0.4 && l.chama(va(v.x, 0.12, v.z), 1, { f: 0.5, t: 0.14, d: 0.4, raio: 0.3, frio: 0.25 });
  }, faixaDeCinza(v, S) {
    let L = S.clone().sub(v).setY(0), T = 5;
    for (let q = 1; q <= T; q++) {
      let D = M(v).addScaledVector(L, q / T);
      _(M(D, 0.12), 5, { f: 2.6, cima: 1.6, raio: 0.2 }), l.chama(M(D, 0.08), 3, { f: 2.6, dir: Qd, abre: 0.4, t: 0.2 + 0.03 * q, d: 0.42, raio: 0.15 });
    }
    i(M(S, 0.02), 1.3, p("#ff7a1e")), l.geiser(M(S), 0.5, 1.5, 0.4), m(S, 1.7, 0.5);
  }, amostraEclipse() {
    let v = Zd(p, { n: 1 });
    v.poe(0.1, 0);
    let S = new k0(JL, new Wa({ uniforms: { uT: { value: 0 }, uK: { value: 0 }, uAceso: { value: 0 }, uSem: { value: 0 }, uTom: { value: new Nt() } }, transparent: true, depthWrite: false, vertexShader: "varying vec2 vP;void main(){vP=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: ZL }));
    return [v.g, S];
  } };
}
