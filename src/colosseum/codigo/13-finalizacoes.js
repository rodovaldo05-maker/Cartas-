var fn = (a46 = 0, e = 0, t = 0) => new s0(a46, e, t), jp = Math.PI * 2, K5 = fn(0, 1, 0), Jl = (a46, e = 0, t = 1) => Math.min(t, Math.max(e, a46)), Zl = (a46) => (a46 = Jl(a46), a46 * a46 * (3 - 2 * a46)), C_ = (a46, e, t) => a46 + (e - a46) * t, jc = (a46) => {
  let e = Math.sin(a46 * 91.7 + 3.1) * 43758.5453;
  return e - Math.floor(e);
};
var D_ = ["#f4d58a", "#ffe9b0", "#e2bf78", "#fff6dc"], Q5 = ["#2fe0d0", "#9ffcf0", "#eafffb"], hn = new aa(), Jr = new W0(), Ct = fn(), Zr = fn(), As = fn(), uA = fn(), z_ = fn(), _u0 = new qe(), a4 = new qe().makeScale(0, 0, 0), O_ = (a46, [e, t, o] = [1.18, 0.88, 0.6]) => {
  a46.index && (a46 = a46.toNonIndexed());
  let r = a46.attributes.position, n = new Float32Array(r.count * 3);
  for (let s = 0; s < r.count; s += 3) {
    Ct.fromBufferAttribute(r, s), Zr.fromBufferAttribute(r, s + 1).sub(Ct), As.fromBufferAttribute(r, s + 2).sub(Ct);
    let i = Zr.cross(As).normalize().y;
    n.fill((i > 0.35 ? e : i > -0.35 ? t : o) * (0.94 + jc(s) * 0.12), s * 3, s * 3 + 9);
  }
  return a46.setAttribute("color", new et(n, 3)), a46;
}, rI = (() => {
  let a46 = [], e = [[-0.62, 0, -0.5], [0.62, 0, -0.5], [0.5, 0, 0.3], [-0.5, 0, 0.3], [-0.26, 0.86, 0.1], [0.12, 1, 0.16], [0.36, 0.7, 0.08]], t = [[1, 0, 4], [1, 4, 5], [1, 5, 6], [0, 3, 4], [3, 2, 5], [3, 5, 4], [2, 6, 5], [2, 1, 6]];
  for (let o of t) for (let r of o) a46.push(...e[r]);
  return O_(new ue().setAttribute("position", new Z0(a46, 3)), [1.14, 0.94, 0.7]);
})(), E7 = (a46, e, t = 1, o = 22) => {
  let r = [], n = [], s = [], i = new W0("#a87a3a"), c = new W0("#ffe2a0");
  for (let A = 0; A <= o; A++) {
    let p = A / o, u = p * a46, d = e * Math.sin(Math.PI * Math.min(1, p * 0.9 + 0.06)) ** 0.7, f = A % 2 ? 0.16 : 0;
    for (let [x, M, R] of [[-d * 0.5, 0.97, 0.55], [-d * 0.05 + 0.02 * Math.sin(A * t), 1.03, 0.95], [d * (0.55 - f), 1 + f * 0.12, 0.9]]) r.push(Math.cos(u) * M, x, Math.sin(u) * M), Jr.copy(i).lerp(c, p ** 1.4 * (x > 0 ? 1 : 0.55) + jc(A * 3 + t) * 0.12), n.push(Jr.r, Jr.g, Jr.b, R * Math.min(1, p * 1.7));
    if (A) for (let x of [0, 1]) {
      let M = A * 3 + x;
      s.push(M - 3, M, M - 2, M, M + 1, M - 2);
    }
  }
  let l = new ue();
  return l.setAttribute("position", new Z0(r, 3)), l.setAttribute("color", new Z0(n, 4)), l.setIndex(s), l;
}, P_ = [E7(4.2, 0.3, 1), E7(3.1, 0.2, 2), E7(5, 0.14, 3), E7(2.4, 0.42, 4)], we0 = (() => {
  let a46 = [], e = [], t = new W0("#8a6230"), o = new W0("#e8c47c"), r = 5, n = 9;
  for (let i = 0; i < r; i++) for (let c = 0; c < n; c++) {
    let l = (d, f) => {
      let x = 0.12 + 0.88 * d, M = i / r * jp + (1 - d) * 2.6 + f * (0.34 + 0.12 * d);
      return [Math.cos(M) * x, 0.03 * d + (f > 0 ? 0.035 : 0) * d, Math.sin(M) * x];
    }, A = c / n, p = (c + 1) / n, u = [l(A, -1), l(A, 0.75), l(p, 0.75), l(p, -1)];
    for (let d of [[0, 2, 1], [0, 3, 2]]) for (let f of d) a46.push(...u[f]), Jr.copy(t).lerp(o, (f === 1 || f === 2 ? 0.95 : 0.2) * (0.55 + 0.45 * (f > 1 ? p : A)) + c % 2 * 0.08), e.push(Jr.r, Jr.g, Jr.b, 1 - (f > 1 ? p : A) ** 5);
  }
  let s = new ue();
  return s.setAttribute("position", new Z0(a46, 3)), s.setAttribute("color", new Z0(e, 4)), s;
})(), F_ = (() => {
  let a46 = O_(new Mn(0.075, 0.026, 4, 6), [1.25, 0.92, 0.62]);
  return a46.scale(0.72, 1.12, 1), a46;
})(), Ce0 = (() => {
  let a46 = new vo(1, 1), e = a46.attributes.position, t = new Float32Array(e.count * 3), o = new W0("#f2deae"), r = new W0("#e4c994"), n = new W0("#cda970");
  for (let s = 0; s < e.count; s++) Ct.fromBufferAttribute(e, s), Ct.multiplyScalar(0.86 + 0.24 * jc(Math.round(Ct.x * 31 + Ct.y * 57 + Ct.z * 83))), e.setXYZ(s, Ct.x, Ct.y, Ct.z);
  for (let s = 0; s < e.count; s += 3) {
    Ct.fromBufferAttribute(e, s), Zr.fromBufferAttribute(e, s + 1).sub(Ct), As.fromBufferAttribute(e, s + 2).sub(Ct);
    let i = Zr.cross(As).normalize().y;
    Jr.copy(i > 0.3 ? o : i > -0.35 ? r : n).multiplyScalar(0.95 + jc(s) * 0.1);
    for (let c = 0; c < 3; c++) Jr.toArray(t, (s + c) * 3);
  }
  return a46.setAttribute("color", new et(t, 3)), a46;
})(), De0 = ["#ffffff", "#f4e6cc", "#e6d3b2"], ze0 = [["Hips", "Spine1", 0.15], ["Spine1", "Neck", 0.2], ["Head", null, 0.13], ["LeftArm", "LeftForeArm", 0.07], ["LeftForeArm", "LeftHand", 0.06], ["RightArm", "RightForeArm", 0.07], ["RightForeArm", "RightHand", 0.06], ["LeftUpLeg", "LeftLeg", 0.09], ["LeftLeg", "LeftFoot", 0.06], ["RightUpLeg", "RightLeg", 0.09], ["RightLeg", "RightFoot", 0.06]], Pe0 = new Kt(1, 1, 1, 7, 1, true).translate(0, 0.5, 0), T7 = (() => {
  let a46 = [], o = (n, s) => {
    let i = n / 84, c = i * 6 * jp, l = 1 + 0.05 * Math.sin(n * 1.9) - 0.16 * (2 * i - 1) ** 2;
    return [Math.cos(c) * l, i + (s - 0.5) * 0.115 + 0.02 * Math.sin(n * 0.9), Math.sin(c) * l];
  };
  for (let n = 0; n < 84; n++) {
    let s = [o(n, 0), o(n, 1), o(n + 1, 1), o(n + 1, 0)];
    for (let i of [0, 1, 2, 0, 2, 3]) a46.push(...s[i]);
  }
  let r = new ue().setAttribute("position", new Z0(a46, 3));
  return N0(Y(r, (n, s, i) => i % 10 < 2 ? "#a89c84" : i % 2 ? "#d9cfb8" : "#ece3cd", { tom: 0.07 }));
})();
function nI({ cena: a46, camera: e, nasce: t, veu: o, luz: r, reserva: n, chapado: s, estilhaca: i, pedras: c, clarao: l, anel: A, racha: p, fantasma: u, facho: d }) {
  let f = n(O_(new Us(0.8, 0)), 460, s({ vertexColors: true, opacity: 1, depthWrite: true })), x = /* @__PURE__ */ new Map(), M = (C, z, P = {}) => f.solta(C, z, P.cores || Yl, { f: 3, g: 7, d: 0.7, t: 0.055, cima: 0.8, raio: 0.16, ...P }), R = 120, _ = new xt(Ce0, s({ vertexColors: true, opacity: 0.78, depthWrite: true }), R), E = Array.from({ length: R }, () => ({ p: fn(), v: fn(), vida: 0, d: 1, r: 1, a: 0, w: 0, sobe: 0, atrito: 2 }));
  _.frustumCulled = false, _.renderOrder = 3;
  for (let C = 0; C < R; C++) _.setMatrixAt(C, a4), _.setColorAt(C, Jr.set("#ffffff"));
  a46.add(_);
  let g = 0, m = (C, z, P, { f: F = 1.6, r: U = 0.12, d: I = 0.55, abre: B = 0.6, sobe: V = 0.4, atrito: G = 2.8, raio: H = 0.04 } = {}) => {
    for (let N = 0; N < P; N++) {
      let k = g = (g + 1) % R, K = E[k];
      K.v.randomDirection().multiplyScalar(B).add(z).multiplyScalar(F * (0.55 + Math.random() * 0.7)), K.p.randomDirection().multiplyScalar(H * Math.random()).add(C), K.a = Math.random() * 6, K.w = (Math.random() - 0.5) * 3, K.vida = K.d = I * (0.7 + Math.random() * 0.6), K.r = U * (0.6 + Math.random() * 0.8), K.sobe = V, K.atrito = G, _.setColorAt(k, Jr.set(De0[N % 3])), _.instanceColor.needsUpdate = true;
    }
  };
  function b(C) {
    let z = false;
    E.forEach((P, F) => {
      if (P.vida <= 0) return;
      z = true, P.vida -= C, P.v.multiplyScalar(Math.exp(-P.atrito * C)), P.v.y += P.sobe * C, P.p.addScaledVector(P.v, C), P.p.y < 0.02 && (P.p.y = 0.02, P.v.y = Math.abs(P.v.y) * 0.3), P.a += P.w * C;
      let U = 1 - Math.max(0, P.vida / P.d), I = P.vida <= 0 ? 0 : P.r * Math.min(1, 0.4 + U * 3) * (U < 0.45 ? 1 + U * 0.7 : 1.315 * Math.sqrt(Math.max(0, 1 - (U - 0.45) / 0.55)));
      hn.position.copy(P.p), hn.rotation.set(0.25 * Math.sin(P.a), P.a, 0.2 * Math.cos(P.a * 1.3)), hn.scale.set(I * 1.15, I * 0.8, I), hn.updateMatrix(), _.setMatrixAt(F, hn.matrix);
    }), z && (_.instanceMatrix.needsUpdate = true);
  }
  let h = () => new it({ vertexColors: true, transparent: true, side: Tt, forceSinglePass: true, fog: false }), v = (C) => (z, { larg: P = 6e-3, dupla: F = false } = {}) => {
    let U = new k0(z, Zo(C, { dupla: F })), I = new k0(z, zr(C, P));
    return U.add(I), U.frustumCulled = I.frustumCulled = false, U;
  };
  function S(C, z, P, { cores: F = Yl } = {}) {
    let U = new xt(rI, h(), C);
    U.frustumCulled = false, U.renderOrder = 2;
    for (let I = 0; I < C; I++) U.setMatrixAt(I, a4), U.setColorAt(I, Jr.set(F[I % F.length]));
    return t(U, z, (I) => {
      for (let B = 0; B < C; B++) {
        let [V, G, H, N, k = N] = P(B, I);
        if (N < 0.01) {
          U.setMatrixAt(B, a4);
          continue;
        }
        hn.position.set(V, -0.02, G), hn.rotation.set(0, H, 0), hn.scale.set(k, N, k * 0.8), hn.updateMatrix(), U.setMatrixAt(B, hn.matrix);
      }
      U.instanceMatrix.needsUpdate = true;
    });
  }
  function L(C, { n: z = 4, raio: P = 0.8, alto: F = 1.2, dur: U = 0.6, gira: I = 9, abre: B = 0.35, funil: V = 0.3, op: G = 0.95 } = {}) {
    let H = new Te(), N = Array.from({ length: z }, (k, K) => {
      let W = new k0(P_[K % 4], o({ vertexColors: true }));
      return W.renderOrder = 3, H.add(W), W;
    });
    return t(H, U, (k) => {
      let K = C(), W = Zl(k / B), $ = 1 - Zl((k - 0.6) / 0.4);
      H.position.copy(K), N.forEach((X, J) => {
        let n0 = (J + 0.5) / z, g0 = P * (1 - V + V * 2 * n0) * (0.55 + 0.45 * W) * (1 + 0.25 * (1 - $));
        X.position.y = F * n0, X.rotation.set(0.12 * Math.sin(J * 2.1 + k * 6), -(k * U * I * (1 + 0.25 * (J % 3)) + J * 2.2), 0.12 * Math.cos(J * 1.7)), X.scale.set(g0, 0.8 + 0.5 * W, g0), X.material.opacity = G * W * $;
      });
    });
  }
  let T = (C, z, P, { cor: F = oo, abre: U = 0.2, gira: I = 0.7, op: B = 0.95 } = {}) => {
    let V = new k0(QL(), r({ color: F }));
    return V.position.set(C.x, 0.055, C.z), V.renderOrder = 4, t(V, P, (G) => {
      let H = 1 - (1 - Jl(G / U)) ** 3;
      V.scale.setScalar(z * (0.25 + 0.75 * H)), V.rotation.y = G * P * I, V.material.opacity = B * H * (1 - Jl((G - 0.7) / 0.3) ** 1.5);
    });
  };
  function q(C, z, P, F, { larg: U = 0.075, onda: I = 0.28, chega: B = 0.16 } = {}) {
    let G = new ue(), H = new Float32Array(102), N = [], k = [], K = new W0("#ece3cd"), W = new W0("#b3a78e");
    for (let n0 = 0; n0 <= 16; n0++) if (Jr.copy(n0 % 3 ? K : W), N.push(Jr.r, Jr.g, Jr.b, Jr.r * 0.86, Jr.g * 0.86, Jr.b * 0.86), n0) {
      let g0 = n0 * 2;
      k.push(g0 - 2, g0, g0 - 1, g0, g0 + 1, g0 - 1);
    }
    G.setAttribute("position", new et(H, 3)), G.setAttribute("color", new Z0(N, 3)), G.setIndex(k);
    let $ = new k0(G, new it({ vertexColors: true, side: Tt, fog: false }));
    $.frustumCulled = false, $.userData.proprio = true;
    let X = 0, J = 0;
    return t($, P, (n0, g0) => {
      J += g0 || 0, g0 && !F() && (X += g0 * 5);
      let a0 = C(Ct), p0 = z(Zr), Q = Jl(J / B), r0 = a0.distanceTo(p0), o0 = As.crossVectors(uA.subVectors(p0, a0), K5).normalize(), c0 = I * (1 - 0.8 * Zl((J - B) / 0.2)) * Math.min(1, r0 * 0.5);
      for (let l0 = 0; l0 <= 16; l0++) {
        let y0 = l0 / 16 * Q, U0 = Math.sin(y0 * Math.PI), Y0 = z_.copy(a0).lerp(p0, y0).addScaledVector(o0, U0 * c0 * Math.sin(y0 * 9 - J * 26));
        Y0.y += U0 * c0 * 0.7 * Math.cos(y0 * 7 - J * 21);
        let x0 = U * (1 - X) * (0.6 + 0.4 * Math.min(1, l0 / 2));
        H.set([Y0.x, Y0.y + x0, Y0.z, Y0.x + o0.x * x0 * 0.4, Y0.y - x0, Y0.z + o0.z * x0 * 0.4], l0 * 6);
      }
      G.attributes.position.needsUpdate = true, $.visible = X < 1;
    });
  }
  let D = (C, z) => C.o.g.position.set(z.x, z.y - 0.93 * 0.62 + 0.98 + 0.03 * Math.sin(C.t * 1.6), z.z);
  function w(C) {
    let z = x.get(C);
    if (z) return z;
    let P = ga(oo, { topo: 3 });
    P.uBanho.value = 0.35;
    let F = Hf(v(P), { coluna: false, larg: 0.014 });
    return F.g.visible = false, a46.add(F.g), x.set(C, z = { o: F, u: P, k: 0, tam: 0, pulo: 0, t: 0, visto: 9, tGrao: 0 }), z;
  }
  return { graos: M, poDeAreia: m, cristasDeAreia: S, remoinhoDeAreia: L, seloNoChao: T, juiz(C, z, P) {
    let F = w(C.b), U = C.nat.peso, I = C.peso >= U.max, B = C.foco && !P && !C.morto && !C.cena && C.b.raiz.visible;
    F.visto = 0, F.t += z, F.pulo = Math.max(0, F.pulo - z * 3.4), F.tam += ((B ? 1 : 0) - F.tam) * (1 - Math.exp(-9 * z)), F.k += ((C.peso ? 0.12 + 0.88 * C.peso / U.max : -0.35) - F.k) * (1 - Math.exp(-6 * z));
    let { o: V, u: G } = F;
    if (V.g.visible = F.tam > 0.02, V.g.visible && (C.b.osso("Head", Ct), D(F, Ct), V.g.rotation.y = Math.atan2(e.position.x - Ct.x, e.position.z - Ct.z), V.g.scale.setScalar(0.62 * F.tam * (1 + 0.16 * Math.sin(F.pulo * Math.PI))), V.pende(F.k, F.t, 0.03 + 0.12 * F.pulo), V.coracao.scale.setScalar(0.55 + 0.75 * C.peso / U.max + (I ? 0.12 * Math.max(0, Math.sin(F.t * 7)) : 0)), G.uBanho.value = 0.35 + 0.8 * F.pulo + (I ? 0.45 + 0.25 * Math.sin(F.t * 7) : 0), G.uEscuro.value = 1.1), !C.b.raiz.visible || C.morto) return;
    let H = Math.hypot(C.v.x, C.v.z);
    F.tGrao -= z, F.tGrao <= 0 && (F.tGrao = H > 1.5 ? 0.07 : 0.3, C.b.osso(Math.random() < 0.5 ? "LeftFoot" : "RightFoot", Ct), Ct.y = 0.05, M(Ct, H > 1.5 ? 2 : 1, { f: H > 1.5 ? 1.2 : 0.5, d: 0.6, t: 0.038 }), I && (C.b.osso("Spine2", Zr), M(Zr, 1, { f: 0.7, g: -1.2, d: 0.9, t: 0.045, raio: 0.35, cores: Q5 })));
  }, pesou(C) {
    let z = w(C.b);
    z.pulo = 1, z.o.pE.getWorldPosition(Ct), z.tam > 0.3 && (Ct.y -= 0.24, M(Ct, 5, { f: 1.4, cima: 0.4, t: 0.04, cores: D_ }));
  }, pesoCheio(C) {
    let z = C.p;
    A(z, oo, 0.4, 1.9, 0.5, { chao: true }), T(z, 1.5, 0.9), C.b.osso("Head", Ct), Ct.y += 0.9, l(Ct, oo, 0.9), i(Ct, 12, Q5, { f: 3.4, g: 1, t: 0.09, d: 0.6, alonga: 1.6 });
  }, impactoDeAreia(C, z, P) {
    M(C, P ? 20 : 11, { f: P ? 6 : 4.4, dir: z, cima: 0.7, d: 0.6, t: P ? 0.07 : 0.055, cores: [...Yl, ...D_] }), m(C, z, P ? 8 : 5, { f: 3.6, r: P ? 0.075 : 0.055, d: 0.34, atrito: 4.2, abre: 0.9 }), i(C, P ? 7 : 3, Q5, { f: 6.5, t: 0.1, dir: z, d: 0.32, g: 2, alonga: 2.2 });
  }, ondaDeAreia(C, z, P = 0.5) {
    let F = Math.min(22, Math.round(9 + z * 5)), U = Math.random() * 6;
    S(F, P, (I, B) => {
      let V = U + (I + 0.3 * jc(I)) / F * jp, G = z * (0.22 + 0.86 * (1 - (1 - B) ** 2)) * (0.92 + 0.16 * jc(I + 7)), H = z * 0.22 * Math.sin(Math.PI * Math.min(1, B * 1.25 + 0.12)) * (0.7 + 0.6 * jc(I + 3));
      return [C.x + Math.sin(V) * G, C.z + Math.cos(V) * G, V, Math.max(0, H), z * 0.24 * (0.7 + B * 0.7)];
    }), M(fn(C.x, 0.12, C.z), Math.round(10 + z * 6), { f: 2.2 + z * 1.6, cima: 1.6, d: 0.8, raio: 0.4 });
  }, ceifa(C, z) {
    let P = C.dir, F = Math.sign((z.arco?.ate ?? -1) - (z.arco?.de ?? 1)), U = C.p;
    S(12, 0.42, (I, B) => {
      let V = I / 11, G = P - F * 1.35 + F * 2.7 * V, H = Jl((B - V * 0.42) / 0.3), N = 1.35 + 0.45 * H;
      return [U.x + Math.sin(G) * N, U.z + Math.cos(G) * N, G + F * 0.7, 0.42 * Math.sin(Math.PI * H) * (0.7 + 0.5 * jc(I)), 0.5];
    }), M(fn(U.x + Math.sin(P) * 1.3, 0.12, U.z + Math.cos(P) * 1.3), 16, { f: 4.2, cima: 0.7, raio: 0.6, dir: fn(Math.sin(P + F * 1), 0.25, Math.cos(P + F * 1)) });
  }, areiaNosPes(C, z) {
    if (C.tPes = (C.tPes || 0) - z, !(C.tPes > 0)) {
      C.tPes = 0.055;
      for (let P of ["Left", "Right"]) C.osso(P + "Foot", Ct), Ct.y = 0.07, M(Ct, 2, { f: 0.9, cima: 1.3, d: 0.4, t: 0.06, raio: 0.16 }), Math.random() < 0.3 && m(Ct, fn(0, 0.3, 0), 1, { f: 0.6, r: 0.08, d: 0.4 });
    }
  }, vultoDeAreia(C) {
    for (let [z, P, F] of ze0) {
      C.osso(z, Ct), P ? C.osso(P, Zr) : Zr.copy(Ct).add(As.set(0, 0.3, 0));
      let U = Math.ceil(Ct.distanceTo(Zr) / 0.075);
      for (let I = 0; I < U; I++) M(uA.copy(Ct).lerp(Zr, (I + 0.5) / U), F > 0.12 ? 3 : 2, { f: 0.5, g: 3.4, cima: 0.2, d: 0.42, t: 0.06, raio: F });
    }
  }, cega(C, z, P) {
    C.osso("Head", Ct);
    let F = Ct.clone();
    m(F, z.clone().negate().multiplyScalar(0.4), 12, { f: 2, r: 0.075, d: 0.42, raio: 0.16 }), M(F, 22, { f: 3.4, cima: 0.5, d: 0.6 });
    let U = new aa(), I = 0;
    t(U, P, (B, V) => {
      I -= V || 0, !(!V || I > 0) && (I = 0.05, C.osso("Head", Ct), Ct.y -= 0.02, M(Ct, 2, { f: 0.8, cima: 0, d: 0.55, t: 0.05, raio: 0.12 }));
    }), L(() => (C.osso("Head", uA), uA.y -= 0.16, uA), { n: 2, raio: 0.36, alto: 0.3, dur: P, gira: 12, op: 0.85 });
  }, viraAreia(C, z) {
    let P = C.raiz.position, F = P.x, U = P.z;
    M(fn(P.x, 0.3, P.z), 18, { f: 3, dir: z.clone().negate(), cima: 0.5, raio: 0.35 }), m(fn(P.x, 0.25, P.z), z.clone().multiplyScalar(-0.5), 9, { f: 2.2, r: 0.11, d: 0.42, raio: 0.35 }), L(() => uA.copy(C.raiz.position), { n: 4, raio: 0.5, alto: 0.95, dur: 0.46, gira: 16, abre: 0.14, funil: -0.22 }), S(9, 0.55, (I, B) => {
      let V = I / 8, G = Jl((B - V * 0.55) / 0.35), H = I % 2 ? 1 : -1;
      return [F + z.x * V * 3.4 + z.z * H * 0.2, U + z.z * V * 3.4 - z.x * H * 0.2, Math.atan2(z.x, z.z), 0.2 * Math.sin(Math.PI * G), 0.4];
    });
  }, desliza(C, z, P, F) {
    Ct.set(z.x, 0.12, z.z), M(Ct, 7, { f: 2.8, dir: Zr.copy(P).negate().setY(0.35), cima: 0.4, d: 0.55, raio: 0.3 }), F < 0.85 && m(Ct.setY(0.1), Zr.copy(P).multiplyScalar(-0.3).setY(0.2), 3, { f: 1.5, r: 0.085, d: 0.32, raio: 0.32, sobe: 0.3 });
  }, invoca(C, z) {
    let P = C.raiz.position, F = new aa();
    T(P, 1.7, z + 0.5, { abre: 0.35 });
    let U = 0, I = 0;
    t(F, z, (B, V) => {
      if (U -= V || 0, !(!V || U > 0)) {
        U = 0.016, I += 0.9;
        for (let G of [0, Math.PI]) {
          let H = 1.25 - 0.7 * B;
          Ct.set(P.x + Math.cos(I + G) * H, 0.1 + B * 1.2, P.z + Math.sin(I + G) * H), M(Ct, 1, { f: 0.6, g: -3.4, d: 0.6, raio: 0.05, cores: Math.random() < 0.35 ? Q5 : Yl });
        }
      }
    }), L(() => P, { n: 3, raio: 0.95, alto: 0.8, dur: z + 0.12, gira: 8, funil: 0.1 });
  }, correAreia(C, z, P) {
    let U = C.clone(), I = null;
    S(14, P + 0.34, (G, H) => {
      I = z() || I;
      let k = (G + 0.6) / 14, K = H * (P + 0.34), W = Jl((K - k * P) / 0.34), $ = 0.62 * Math.sin(Math.PI * W ** 0.7), X = I.x - U.x, J = I.z - U.z, n0 = Math.hypot(X, J) || 1, g0 = (G % 2 ? 1 : -1) * 0.2 * jc(G);
      return [U.x + X * k + J / n0 * g0, U.z + J * k - X / n0 * g0, Math.atan2(X, J), $ * (0.8 + 0.5 * jc(G + 5)), 0.62];
    });
    let B = new aa(), V = 0;
    t(B, P, (G, H) => {
      if (V -= H || 0, !H || V > 0) return;
      V = 0.018;
      let N = z();
      M(Ct.set(C_(U.x, N.x, G), 0.15, C_(U.z, N.z, G)), 4, { f: 3, cima: 1.5, d: 0.6 });
    }), p(C, 1.2, oo);
  }, acorrenta(C, z) {
    let F = new Te(), U = new xt(F_, h(), 44), I = new xt(F_, new it({ color: "#3a2716", side: Pt, fog: false }), 44), B = new k0(we0, o({ vertexColors: true }));
    U.frustumCulled = I.frustumCulled = B.frustumCulled = false;
    for (let k = 0; k < 44; k++) U.setMatrixAt(k, a4), I.setMatrixAt(k, a4), U.setColorAt(k, Jr.set(k % 5 === 2 ? "#7fe6d8" : Yl[k % 3]));
    B.renderOrder = 1, F.add(B, U, I);
    let V = [["LeftLeg", 0.7], ["RightLeg", 2.4], ["Hips", 4], ["Spine1", 5.5]], G = new Re(), H = 0;
    t(F, z, (k, K) => {
      let W = k * z, $ = Zl(W / 0.16), X = Zl((W - z + 0.12) / 0.12), J = C.raiz.position;
      if (B.position.set(J.x, 0.035, J.z), B.rotation.y = -W * 3.2, B.scale.set(1.55 * $, 1, 1.55 * $), B.material.opacity = 0.95 * $ * (1 - X), V.forEach(([n0, g0], a0) => {
        C.osso(n0, Ct);
        let p0 = g0 + 0.1 * Math.sin(W * 9 + a0), Q = 1.25;
        Zr.set(J.x + Math.cos(p0) * Q, -0.12, J.z + Math.sin(p0) * Q), Ct.x += Math.cos(p0) * 0.2, Ct.z += Math.sin(p0) * 0.2, As.copy(Zr).lerp(Ct, 0.5), As.y -= 0.12 - 0.2 * (1 - $), As.y += 0.05 * Math.sin(W * 31 + a0 * 2);
        let r0 = (o0, c0) => {
          let l0 = 1 - o0;
          return c0.set(Zr.x * l0 * l0 + 2 * As.x * l0 * o0 + Ct.x * o0 * o0, Zr.y * l0 * l0 + 2 * As.y * l0 * o0 + Ct.y * o0 * o0, Zr.z * l0 * l0 + 2 * As.z * l0 * o0 + Ct.z * o0 * o0);
        };
        for (let o0 = 0; o0 < 11; o0++) {
          let c0 = (o0 + 0.5) / 11, l0 = a0 * 11 + o0;
          if (c0 > $ * 1.02) {
            U.setMatrixAt(l0, a4), I.setMatrixAt(l0, a4);
            continue;
          }
          r0(c0, uA), r0(Math.min(1, c0 + 0.04), z_).sub(uA).normalize(), hn.quaternion.setFromUnitVectors(K5, z_), hn.quaternion.multiply(G.setFromAxisAngle(K5, o0 % 2 ? Math.PI / 2 : 0)), hn.position.copy(uA);
          let y0 = 1 - X;
          hn.scale.setScalar(Math.max(1e-3, y0)), hn.updateMatrix(), U.setMatrixAt(l0, hn.matrix), hn.scale.setScalar(Math.max(1e-3, y0 * 1.13)), hn.scale.z *= 1.25, hn.updateMatrix(), I.setMatrixAt(l0, hn.matrix);
        }
      }), U.instanceMatrix.needsUpdate = I.instanceMatrix.needsUpdate = true, H -= K || 0, K && H <= 0) {
        H = 0.05;
        let n0 = Math.random() * jp;
        M(Ct.set(J.x + Math.cos(n0) * 1.1, 0.06, J.z + Math.sin(n0) * 1.1), 2, { f: 1.4, cima: 1.2, d: 0.5 });
      }
    }, () => {
      C.osso("Hips", Ct), M(Ct, 24, { f: 3.4, cima: 0.9, raio: 0.4 });
    });
  }, balancaDaArena(C, z) {
    let P = ga(oo, { topo: 5.4 });
    P.uBanho.value = 0.6, P.uGrao.value = 5;
    let F = Hf(v(P), { larg: 55e-4 }), U = 5, I = C.rival, B = C.p, V = I && !I.fora ? I.p : C.p, G = B.clone().add(V).multiplyScalar(0.5).setY(0), H = G.clone().sub(e.position).setY(0);
    H.lengthSq() < 0.01 && H.set(0, 0, -1), H.normalize();
    let N = G.addScaledVector(H, B.distanceTo(V) / 2 + 3.4), k = C.peso / C.nat.peso.max;
    F.g.position.copy(N), F.g.rotation.y = Math.atan2(-H.x, -H.z), F.g.scale.setScalar(U);
    let K = 0;
    T(N, 3, z, { gira: -0.4 }), S(16, 0.8, (W, $) => {
      let X = W / 16 * jp, J = 1.6 + 0.9 * $;
      return [N.x + Math.cos(X) * J, N.z + Math.sin(X) * J, -X + Math.PI / 2, 0.9 * Math.sin(Math.PI * $) * (0.6 + 0.6 * jc(W)), 0.9];
    }), t(F.g, z, (W, $) => {
      let X = W * z, J = 1 - (1 - Jl(X / 0.36)) ** 3, n0 = Zl((X - z + 0.34) / 0.34);
      if (F.g.position.y = -U * 1.05 * (1 - J), P.uSome.value = n0, F.pende(C_(-0.2, k ? 0.3 + 0.7 * k : -0.2, Zl((X - 0.3) / 0.4)), X, 0.02), F.coracao.scale.setScalar(0.7 + 0.6 * k), P.uBanho.value = 0.5 + 0.7 * Zl((X - 0.3) / 0.4) * (k ? 1 : 0.2), K -= $ || 0, $ && K <= 0) {
        K = 0.03;
        let g0 = Math.random() * jp;
        M(Ct.set(N.x + Math.cos(g0) * 1.6, 0.1, N.z + Math.sin(g0) * 1.6), 3, { f: 2.2, cima: 1.6, d: 0.8, t: 0.09 }), n0 > 0 && (Ct.set(N.x + (Math.random() - 0.5) * 4, 5 * (1 - n0) + 0.3, N.z), M(Ct, 6, { f: 1.4, cima: 0, d: 0.9, t: 0.1, raio: 0.7 }));
      }
    });
  }, sentenca(C, z, P) {
    let F = z * (0.55 + 0.6 * P), U = new Te(), I = [[1, "#17b8ab", 0.5], [0.72, oo, 0.55], [0.42, "#c9fff7", 0.7], [0.2, "#ffffff", 0.95]].map(([B, V, G], H) => {
      let N = new k0(Pe0, r({ color: V }));
      return N.userData = { r: B, op: G, g: H % 2 ? 1 : -1 }, N.renderOrder = 4 + H, U.add(N), N;
    });
    U.position.set(C.x, 0, C.z), t(U, 0.62 + 0.2 * P, (B) => {
      let V = 1 - (1 - Math.min(1, B * 9)) ** 3, G = 1 - Jl((B - 0.4) / 0.6) ** 1.6;
      for (let H of I) {
        let N = H.userData, k = F * N.r * (0.25 + 0.75 * G) * (1 + 0.06 * Math.sin(B * 70 + N.r * 9));
        H.scale.set(k, 15, k), H.position.y = 15 * (1 - V), H.rotation.y = B * 4 * N.g, H.material.opacity = N.op * G;
      }
    }), d(C, [oo, "#eafffb"], F * 1.35, 0.7), T(C, F * 2, 1.1, { abre: 0.12, gira: 1.6 }), A(C, oo, 0.4, F * 2.9, 0.5, { chao: true }), A(C, "#eafffb", 0.3, F * 2.1, 0.36, { chao: true, lados: 8 }), p(C, F * 1.7, oo), l(fn(C.x, 0.9, C.z), oo, 1.5 + P), this.ondaDeAreia(C, F * 2.1, 0.62), L(() => C, { n: 5, raio: F * 1.15, alto: 2.6, dur: 0.8, gira: 11 }), i(fn(C.x, 0.4, C.z), 22 + Math.round(16 * P), Q5, { f: 6.5, g: -1.5, t: 0.17, d: 0.7, cima: 2.4, alonga: 2.4, raio: 0.6 }), c(fn(C.x, 0.15, C.z), 10, ["#a5834c", "#c9994f", "#7d5a30"], { f: 6.5, cima: 2.6, t: 0.16, d: 0.8, g: 15, raio: 0.4 });
  }, soterra(C, z) {
    S(14, 0.6, (P, F) => {
      let U = P / 14 * jp, I = z * (1.25 - 0.75 * Zl(F / 0.4));
      return [C.x + Math.sin(U) * I, C.z + Math.cos(U) * I, U + Math.PI, 1.15 * Math.sin(Math.PI * Math.min(1, F * 1.1)) * (0.7 + 0.5 * jc(P)), 0.62];
    }), M(fn(C.x, 0.4, C.z), 40, { f: 4.4, cima: 1.8, d: 0.8, raio: 0.6 }), m(fn(C.x, 0.5, C.z), fn(0, 0.6, 0), 8, { f: 1.8, r: 0.26, d: 0.6, raio: 0.5 }), A(C, "#e8b85a", 0.4, z * 1.8, 0.4, { chao: true });
  }, enfaixa(C, z, P, F) {
    let U = ga("#e8dcc0", { topo: 4 });
    U.uBanho.value = 0.12;
    let I = new k0(T7, Zo(U, { dupla: true })), B = new Te(), V = T7.attributes.position.count, G = T7.clone();
    I.geometry = G, I.userData.proprio = true, I.frustumCulled = false, B.add(I);
    let H = 0, N = (k) => z.osso("Spine1", k);
    for (let [k, K] of [["RightHand", 0.12], ["LeftForeArm", -0.12]]) q((W) => C.osso(k, W), (W) => (N(W), W.y += K, W), P + 0.25, F, { onda: k[0] === "R" ? 0.32 : 0.22 });
    t(B, P + 0.25, (k, K) => {
      let W = k * (P + 0.25);
      K && !F() && (H += K * 5);
      let $ = Zl((W - 0.08) / 0.24);
      G.setDrawRange(0, Math.max(3, Math.floor(V * $ / 3) * 3)), z.osso("Hips", Ct), z.osso("Neck", Zr), As.subVectors(Zr, Ct);
      let X = As.length() || 0.5;
      As.divideScalar(X), B.position.copy(Ct).addScaledVector(As, -0.42), B.quaternion.setFromUnitVectors(K5, As);
      let J = (0.4 + 0.06 * Math.sin(W * 30) * (1 - $)) * (z.nLargo || 1) * (1 - 0.1 * $) * (1 + H * 1.4);
      B.scale.set(J, X + 0.4, J), I.visible = $ > 0.01 && H < 1, U.uSome.value = Jl(H);
    });
  }, orbitaDeAreia() {
    let C = new Te(), z = [0, 1, 2, 3, 0, 1].map((V, G) => {
      let H = new k0(P_[V], o({ vertexColors: true }));
      return H.renderOrder = 4, H.userData.j = G, C.add(H), H;
    }), P = new k0(QL(), r({ color: oo }));
    P.renderOrder = 5, C.add(P), C.visible = false, a46.add(C);
    let F = 0, U = 0, I = 0, B = 0;
    return { bate() {
      B = 1;
    }, passo(V, G, H, N) {
      if (F += ((V ? 1 : 0) - F) * (1 - Math.exp(-(V ? 16 : 11) * G)), U += G, B = Math.max(0, B - G * 4), C.visible = F > 0.02, !C.visible) return;
      H(C.position), z.forEach((K) => {
        let { j: W } = K.userData, $ = (W + 0.5) / 6;
        K.position.y = ($ - 0.5) * 2.1, K.rotation.set(0.2 * Math.sin(U * 2 + W * 1.9), -(U * (4.4 + W % 3 * 1.6) + W * 1.7), 0.2 * Math.cos(U * 1.7 + W));
        let X = (0.62 + 0.14 * Math.sin(W * 2.3)) * (0.5 + 0.5 * F) * (1 + 0.3 * B) * (1 - 0.3 * Math.abs($ - 0.5));
        K.scale.set(X, 0.9, X), K.material.opacity = 0.9 * F;
      });
      let k = N;
      if (P.position.copy(k).multiplyScalar(0.34), P.quaternion.setFromUnitVectors(K5, k), P.rotateY(U * 0.8), P.scale.setScalar(0.62 * F * (1 + 0.35 * B)), P.material.opacity = (0.35 + 0.55 * B) * F, I -= G, G && V && I <= 0) {
        I = 0.05;
        let K = Math.random() * jp;
        Ct.copy(C.position).add(Zr.set(Math.cos(K) * 0.6, (Math.random() - 0.5) * 2, Math.sin(K) * 0.6)), M(Ct, 1, { f: 0.5, g: 0.6, d: 0.6, t: 0.04, raio: 0.03, cores: D_ });
      }
    } };
  }, passoAreia(C) {
    f.passo(C), b(C);
    for (let [z, P] of x) P.visto += C, P.visto > 0.12 ? (P.o.g.visible = false, P.tam = 0) : P.o.g.visible && (z.ossos.Head.o.updateWorldMatrix(true, false), D(P, z.osso("Head", Ct)));
  }, limpaAreia() {
    for (let C of [...f.lista, ...E]) C.vida = Math.min(C.vida, 1e-3);
    for (let C of x.values()) C.o.g.visible = false, C.tam = C.pulo = 0, C.k = -0.35;
  }, amostraAreia() {
    let C = ga(oo);
    return [Hf(v(C)).g, new k0(T7, Zo(C, { dupla: true })), new xt(rI, h(), 1), new k0(P_[0], o({ vertexColors: true })), new xt(F_, new it({ color: "#3a2716", side: Pt, fog: false }), 1)];
  } };
}
var ka = (a46 = 0, e = 0, t = 0) => new s0(a46, e, t), em = Math.PI * 2, dA = ka(0, 1, 0), tm = (a46, e = 0, t = 1) => Math.min(t, Math.max(e, a46)), Z5 = (a46) => (a46 = tm(a46), a46 * a46 * (3 - 2 * a46)), Fe0 = ["#d9b45c", "#b98d3e", "#8f6a2c", "#f0d58c", "#6e5228"], Oe0 = ["#15131a", "#0d0c11", "#24212b", "#2f2a35"], q7 = ["#4a3220", "#2b1f17", "#6b4a2c", "#ff8a2a"], Ie0 = ["#b7965f", "#8f7142", "#d8bb84"], Be0 = [["x", 0], ["y", 1], ["z", 2]], kc = new aa(), w7 = new W0(), Wi = ka(), sI = ka(), Ve0 = ka(), iI = ka(), Ue0 = ka(), J5 = new qe(), C7 = new qe(), cI = new qe().makeScale(0, 0, 0), He0 = new Re(), lI = ["Head", "Spine2", "Spine", "Hips", "LeftArm", "RightArm", "LeftForeArm", "RightForeArm", "LeftHand", "RightHand", "LeftUpLeg", "RightUpLeg", "LeftLeg", "RightLeg", "LeftFoot", "RightFoot"], e2 = (a46, e) => a46.osso(e, ka()), Ge0 = (() => {
  let a46 = [], e = [[-0.1, -1, 0], [0.1, -1, 0], [0.13, 0.1, 0.12], [-0.06, 0.1, 0.12], [0.02, 1.1, -0.05]];
  for (let t of [[0, 1, 2], [0, 2, 3], [3, 2, 4]]) for (let o of t) a46.push(...e[o]);
  return new ue().setAttribute("position", new Z0(a46, 3));
})(), We0 = (() => {
  let a46 = [], e = [[0, -1, 0], [0.32, -0.1, 0.1], [0.1, 1, -0.08], [-0.3, 0.05, 0.1], [0, 0, -0.04]];
  for (let t of [[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]]) for (let o of t) a46.push(...e[o]);
  return new ue().setAttribute("position", new Z0(a46, 3));
})(), I_ = /* @__PURE__ */ new Map();
function harvest16(add){
 const pt=(t,k)=>{
 let u=1-t,x=-.018*u**3+1.11*u*u*t+2.7*u*t*t+.92246*t**3,y=1.14*u**3+3.96*u*u*t+3.27*u*t*t+.56839*t**3,
 dx=.388*u*u+1.06*u*t+.02246*t*t,dy=.18*u*u-.46*u*t-.52161*t*t,w=k*(.178+.098*Math.sin(t*3.14))*Math.pow(u,.58)/Math.hypot(dx,dy);
 return [x+dy*w,y-dx*w]};
 const band=(a,b)=>Array.from({length:27},(_,i)=>i<=13?pt(i/13,a):pt((26-i)/13,b));
 add(band(0,1),.028,'#261d26');
 add(band(0,.68),.046,'#493940');
 add(band(.02,.16),.051,'#ae7956');
 add(band(.16,.36),.05,'#665054');
 add(band(.64,.993),.035,'#ff660e',1);
 add(band(.86,1),.038,'#fff1a6',1);
 for(let t of [.23,.42,.61]){
 add([pt(t-.065,.12),pt(t-.072,-.48),pt(t,.012),pt(t+.04,.09)],.041,'#4b3028');
 add([pt(t-.064,-.41),pt(t-.01,.02),pt(t+.026,.04)],.044,'#d1985c');
 add([pt(t-.057,.73),pt(t+.013,.4),pt(t-.012,.42),pt(t+.062,.08),pt(t+.017,.36),pt(t+.045,.32),pt(t-.022,.73)],.055,'#ff8c19',1);
 }
 add([[-.026,1.15],[-.205,1.21],[-.15,1.097],[-.235,.962],[-.083,1.012],[.017,1.051]],.063,'#51312c');
 add([[-.235,.962],[-.088,1.015],[-.026,1.08],[-.129,1.04]],.066,'#ff941a',1);
 add([[-.126,1.064],[-.06,1.153],[-.044,1.254],[.027,1.186],[.167,1.144],[.098,1.06],[.11,.978],[.03,1.008],[0,.91],[-.051,1.007]],.074,'#bd7940');
 add([[-.097,1.068],[.005,1.18],[.136,1.119],[.032,.977]],.083,'#291922');
 add([[-.078,1.069],[-.005,1.137],[.11,1.11],[.027,1.031]],.089,'#ff7412',1);
 add([[-.042,1.075],[.002,1.116],[.078,1.101],[.027,1.052]],.095,'#fff098',1);
 add([[.001,1.138],[.039,1.099],[.026,1.029],[-.001,1.075]],.1,'#321420');
}
function B_(a46){
 const e=a46("#ff7a1e"); if(I_.has(e))return I_.get(e);
 const parts=[Y(ot([[.02,-.42,0],[0,-.1,.012],[-.02,.3,-.012],[.012,.72,.014],[0,1.12,0]],u=>.032+.004*Math.sin(u*9),{N:12,lados:7,gomo:.1}),"#573726")];
 const ring=(x,y,z,r,h,c,tilt=0)=>parts.push(Y(new Kt(r,r*1.05,h,8),c,{em:[x,y,z],gira:[0,0,tilt]}));
 for(let j=0;j<8;j++)ring(-.018+j*.004,.31+j*.046,-.012+j*.003,.038,.039,j%2?'#342023':'#492924',-14);
 for(let [x,y,z] of [[.02,-.39,0],[.009,-.18,.01],[-.018,.278,-.011],[.012,.68,.013],[.008,.84,.01],[.005,.93,.006]]){
 ring(x,y,z,.045,.047,'#925229');ring(x,y+.013,z,.048,.012,'#efb765')}
 parts.push(Y(new Kt(.045,.004,.106,7),'#684136',{em:[.02,-.461,0]}));
 harvest16((v,d,c,f)=>parts.push(Y(ao(v,d,0),f?a46(c):c,{aceso:f||0,tom:.075})));
 const p=N0(parts);p.userData={ponta:ka(.92246,.56839,0),pe:ka(.012,.045+1,0)};I_.set(e,p);return p;
}
var Ne0 = (() => {
  let a46 = ka(-0.84, 0.02, 0.55).normalize(), e = ka(0, -1, 0).addScaledVector(a46, a46.y).normalize(), t = e.clone().cross(a46);
  return new qe().makeBasis(e, a46, t).setPosition(-0.1, -0.05, 0.012);
})(), je0 = /* @__PURE__ */ (() => {
  let a46;
  return (e) => (a46 ??= /* @__PURE__ */ new Map()).get(e("#ff7a1e")) || (() => {
    let t = (s, i) => i.y > 0.3 ? "#2a2631" : "#121016", o = N0(Y(we([[0, 0.06, 0.16], [0.07, 0.02, 0.02], [-0.07, 0.02, 0.02], [0, 0.085, -0.02], [0, -0.06, 0.03], [0, 0.03, -0.24], [0.04, 0, -0.16], [-0.04, 0, -0.16]]), t), Y(we([[0.05, 0.07, 0.2], [-0.05, 0.07, 0.2], [0, 0.13, 0.2], [0, 0.02, 0.19], [0, 0.08, 0.27], [0, 0.08, 0.13]]), t), Y(we([[0.022, 0.07, 0.25], [-0.022, 0.07, 0.25], [0, 0.095, 0.25], [0, 0.045, 0.37]]), "#3a2c22"), Y(we([[0.09, 0.03, -0.38], [-0.09, 0.03, -0.38], [0, 0.045, -0.2], [0, 0.015, -0.2], [0, 0.04, -0.42]]), t), ...[1, -1].map((s) => Y(new Ma(0.02, 0), e("#ffb52e"), { em: [s * 0.044, 0.088, 0.228], aceso: 1 }))), r = N0(Y(ao([[0, -0.1], [0.02, 0.1], [0.26, 0.15], [0.56, 0.04], [0.72, -0.16], [0.56, -0.12], [0.52, -0.24], [0.4, -0.15], [0.33, -0.27], [0.23, -0.16], [0.14, -0.22]], 0.016, 0), t, { gira: [90, 0, 0] }), Y(ao([[0.5, 0.045], [0.56, 0.04], [0.72, -0.16], [0.66, -0.13]], 0.02, 0), e("#ff7a1e"), { gira: [90, 0, 0], aceso: 1 })), n = { corpo: o, asa: r };
    return a46.set(e("#ff7a1e"), n), n;
  })();
})();
function AI({ cena: a46, camera: e, nasce: t, veu: o, luz: r, reserva: n, chapado: s, estilhaca: i, pedras: c, clarao: l, anel: A, racha: p, fogo: u }) {
  let d = () => s({ opacity: 1, depthWrite: true }), f = n(Ge0, 300, d()), x = n(We0, 160, d()), M = /* @__PURE__ */ new Map(), R = (v) => u.tinta(v), _ = (v, S, L = {}) => f.solta(v, S, L.cores || Fe0, { f: 2.6, g: 3.4, d: 0.9, t: 0.075, cima: 0.9, raio: 0.2, ...L }), E = (v, S, L = {}) => x.solta(v, S, L.cores || Oe0, { f: 2, g: 1.2, d: 1.2, t: 0.085, cima: 0.9, raio: 0.25, ...L }), g = (v, S, L) => {
    let T = new k0(v, Zo(S, { dupla: false })), q = new k0(v, zr(S, L));
    return T.add(q), T.frustumCulled = q.frustumCulled = false, T;
  };
  function phase17(n,x,y){let k=tm((n-x)/(y-x));return k*k*(3-2*k)}
  function renderHarvest(v,w,age,dt){
    const f=age*60, smooth=phase17;
    if(!w.casting17||w.lastF>f+.001){
      w.casting17=true;w.k=0;w.mTrail=null;
      w.axes17??=[ka(),ka(),ka(),ka(),ka(),ka(),ka()];
    }
    w.lastF=f;
    let scale=smooth(f,3,15)*(1-smooth(f,54,62));
    w.m.visible=scale>.008;
    if(!w.m.visible)return;
    const [shaft,edge,normal,base,fore,tip,heel]=w.axes17,dir=v.b.raiz.rotation.y,
      sy=Math.sin(dir),cy=Math.cos(dir),ary=smooth(f,7,24),up=smooth(f,23,39),
      swing=smooth(f,38,50),recover=smooth(f,52,63),
      a=(-109+29*ary+28*up+162*swing-39*recover)*Math.PI/180,
      tilt=.12+.07*Math.sin(swing*Math.PI)-.16*swing,
      bank=.20+.31*ary+.10*up-.55*swing,
      ca=Math.cos(a),sa=Math.sin(a),ct=Math.cos(tilt),st=Math.sin(tilt);
    shaft.set(sy*sa*ct-cy*st,ca*ct,cy*sa*ct+sy*st);
    edge.set(sy*ca,-sa,cy*ca).applyAxisAngle(shaft,bank);
    normal.crossVectors(edge,shaft);
    v.b.osso("RightHand",base);v.b.osso("RightForeArm",fore);
    base.addScaledVector(fore.sub(base).normalize(),-.09);
    let reach=(.66+.38*scale),bottom=Math.min(0,shaft.y*1.24,shaft.y*.568+edge.y*.923,shaft.y*.88+edge.y*.72);
    if(bottom<-.01)reach=Math.min(reach,Math.max(.01,base.y-.04)/-bottom);
    w.m.matrix.makeBasis(edge,shaft,normal).setPosition(base).multiply(C7.makeScale(reach,reach,reach));
    w.m.updateMatrixWorld(true);
    w.u.uSome.value=1-scale;
    w.u.uBanho.value=.46+.36*up+.18*swing;
    tip.copy(w.m.geometry.userData.ponta).applyMatrix4(w.m.matrix);
    heel.copy(w.m.geometry.userData.pe).applyMatrix4(w.m.matrix);
    if(dt>0){
      if(f>=33&&f<=52)(w.mTrail??=sweep17(w))(f,w.m.matrix);
      if(f>12&&f<52)u.brasas(tip,1,{f:1.2,raio:.04,d:.27,t:.044});
      if(f>=37&&f<54)u.chama(heel,1,{f:1,raio:.055,d:.2,t:.095});
    }
  }
  // Strip builder for the hot edge, ash and scorched ground. One draw per effect.
  function sheet17(count,order=5){
    const geo=new ue(), pos=new et(new Float32Array(count*3),3),col=new et(new Float32Array(count*4),4),
      material=new it({vertexColors:true,transparent:true,depthWrite:false,side:Tt,fog:false,toneMapped:false}),
      mesh=new k0(geo,material);
    geo.setAttribute("position",pos);geo.setAttribute("color",col);geo.setDrawRange(0,0);
    mesh.frustumCulled=false;mesh.renderOrder=order;mesh.userData.proprio=true;material.forceSinglePass=true;
    let k=0,ptr=-1;
    function vertex(x,y,z,c,a){
      pos.setXYZ(k,x,y,z);col.setXYZW(k++,c.r,c.g,c.b,a)
    }
    return {mesh,
      start(){k=0;ptr=-1},
      restart(){ptr=-1},
      strip(x,y,z,xx,yy,zz,c,cc,a,aa){
        if(ptr!==-1){
          const h=ptr;
          for(let j=h;j<=h+1;j++){pos.copyAt(k,pos,j);col.copyAt(k++,col,j)}
          vertex(x,y,z,c,a);
          pos.copyAt(k,pos,h+1);col.copyAt(k++,col,h+1)
        }
        if(ptr===-1){pos.setXYZ(count-2,x,y,z);col.setXYZW(count-2,c.r,c.g,c.b,a);pos.setXYZ(count-1,xx,yy,zz);col.setXYZW(count-1,cc.r,cc.g,cc.b,aa);ptr=count-2;return}
        ptr=k;
        vertex(x,y,z,c,a);vertex(xx,yy,zz,cc,aa)
      },
      end(){geo.setDrawRange(0,k);mesh.visible=k>2;pos.needsUpdate=col.needsUpdate=true}
    }
  }
  function colors17(){
    return [new W0("#21131e"),new W0(R("#d3350a")),new W0(R("#ff7814")),new W0(R("#ffc843")),new W0(R("#fff1b0"))]
  }
  function sweep17(w){
    let trail=sheet17(390),palette=colors17(),samples=Array.from({length:18},()=>({a:ka(),b:ka(),f:-100})),n=0,first=0;
    t(trail.mesh,.62,()=>{
      const frame=w.lastF;
      trail.start();
      if(w.casting17&&w.mTrail===push&&frame<60){
        for(let layer=0;layer<3;layer++){
          trail.restart();
          for(let j=0;j<n;j++){
            let s=samples[(first+j)%18],age=frame-s.f,
                v=tm(1-age/10)*phase17(s.f,33,40)*(1-phase17(frame,51,60));
            if(age>10.3)continue;
            const x=s.a.x,y=s.a.y,z=s.a.z,dx=s.b.x-x,dy=s.b.y-y,dz=s.b.z-z;
            let start=layer==0?.93-.92*v:layer==1?.96-.51*v:.98-.066*v,end=layer===0?1.03:layer===1?.985:1;
            trail.strip(x+dx*start,y+dy*start,z+dz*start,x+dx*end,y+dy*end,z+dz*end,palette[layer===0?0:layer===1?1:3],palette[2+layer],v*(layer===0?.06:layer===1?.24:.82),v*(layer===0?.64:layer===1?.94:.91))
          }
        }
      }
      trail.end()
    });
    function push(f,basis){
      if(n===18){first=(first+1)%18;n--}
      let s=samples[(first+n++)%18];s.f=f;
      s.a.set(.26,.43,0).applyMatrix4(basis);
      s.b.set(.66,1.016,0).applyMatrix4(basis)
    }
    return push
  }

  function m(v, S = ga(R("#ff7a1e"), { topo: 9 })) {
    let { corpo: L, asa: T } = je0(R), q = new Te(), D = (P, F) => {
      let U = new xt(P, Zo(S, { dupla: true }), v), I = new xt(P, zr(S, 0.012), v);
      I.instanceMatrix = U.instanceMatrix, U.frustumCulled = I.frustumCulled = false, q.add(U, I);
      for (let B = 0; B < v; B++) U.setMatrixAt(B, cI);
      return U;
    }, w = D(L), C = D(T), z = D(T);
    return { g: q, u: S, n: v, some(P) {
      for (let F of [w, C, z]) F.setMatrixAt(P, cI);
    }, pronto() {
      for (let P of [w, C, z]) P.instanceMatrix.needsUpdate = true;
    }, poe(P, F, U, I = 1, B = 0, V = 0, G = 0) {
      let H = Math.sin(B * em);
      kc.position.copy(F), kc.position.y -= H * 0.05 * I, kc.rotation.set(G, U, V, "YXZ"), kc.scale.setScalar(Math.max(1e-4, I)), kc.updateMatrix(), w.setMatrixAt(P, kc.matrix), J5.copy(kc.matrix);
      for (let N of [1, -1]) kc.position.set(N * 0.045, 0.045, 0), kc.rotation.set(0, 0, N * (0.12 + 0.78 * H)), kc.scale.set(N, 1, 1), kc.updateMatrix(), (N > 0 ? C : z).setMatrixAt(P, C7.multiplyMatrices(J5, kc.matrix));
    } };
  }
  function b(v, S, L, T, q, { larg: D = 0.034, onda: w = 0.3, brasa: C = true } = {}) {
    let F = new ue(), U = new Float32Array(375), I = new Float32Array(U.length), B = [], V = [], G = Ie0.map((Q) => new W0(Q)), H = new W0(R("#ff7a1e"));
    for (let Q = 0; Q <= 24; Q++) for (let r0 = 0; r0 < 5; r0++) {
      let o0 = (Q + r0) % 4;
      if (w7.copy(C && o0 === 3 && Q % 3 ? H : G[o0 % 3]).multiplyScalar(r0 < 2 ? 1.05 : r0 === 2 ? 0.8 : 0.62), B.push(w7.r, w7.g, w7.b), Q) {
        let c0 = (Q - 1) * 5 + r0, l0 = (Q - 1) * 5 + (r0 + 1) % 5;
        V.push(c0, l0, c0 + 5, l0, l0 + 5, c0 + 5);
      }
    }
    let N = (Q) => {
      let r0 = new ue();
      return r0.setAttribute("position", new et(Q, 3)), r0.setIndex(V), r0;
    }, k = N(I);
    F.copy(N(U)), F.setAttribute("position", new et(U, 3)), F.setAttribute("color", new Z0(B, 3));
    let K = new k0(F, new it({ vertexColors: true, side: Tt, fog: false })), W = new k0(k, new it({ color: "#0b0912", side: Pt, fog: false }));
    K.add(W), K.frustumCulled = W.frustumCulled = false;
    let $ = 0, X = 0, J = ka(), n0 = ka(), g0 = ka(), a0 = ka(), p0 = ka();
    return t(K, L, (Q, r0) => {
      X += r0 || 0, r0 && !q() && ($ += r0 * 5);
      let o0 = v(Wi), c0 = S(sI), l0 = tm(T(X)), y0 = Math.max(0, 1 - $), U0 = o0.distanceTo(c0) || 0.01, Y0 = w * (1 - 0.85 * Z5((X - 0.12) / 0.2)) * Math.min(1, U0 * 0.5);
      J.subVectors(c0, o0).divideScalar(U0), n0.crossVectors(J, Math.abs(J.y) > 0.9 ? a0.set(1, 0, 0) : dA).normalize(), g0.crossVectors(J, n0), a0.copy(n0);
      for (let x0 = 0; x0 <= 24; x0++) {
        let le = x0 / 24 * l0, he = Math.sin(le * Math.PI);
        p0.copy(o0).lerp(c0, le).addScaledVector(a0, he * Y0 * Math.sin(le * 9 - X * 24)), p0.y += he * Y0 * 0.6 * Math.cos(le * 7 - X * 19);
        for (let ve = 0; ve < 5; ve++) {
          let J0 = ve / 5 * em + x0 * 0.35, Pe = D * y0 * (1 + 0.16 * Math.sin(x0 * 2.1)), Se = Math.cos(J0), re = Math.sin(J0), M0 = (x0 * 5 + ve) * 3;
          for (let [i0, P0] of Be0) {
            let xe = n0[i0] * Se + g0[i0] * re;
            U[M0 + P0] = p0[i0] + xe * Pe, I[M0 + P0] = p0[i0] + xe * (Pe + 0.013 * y0);
          }
        }
      }
      F.attributes.position.needsUpdate = k.attributes.position.needsUpdate = true, K.visible = y0 > 0.02;
    });
  }
  function h(v) {
    let S = M.get(v);
    if (S) return S;
    let L = ga(R("#ff7a1e"), { topo: 3 }), T = g(B_(R), L, 0.014);
    T.matrixAutoUpdate = false, T.visible = false, a46.add(T);
    let q = m(5);
    return q.g.visible = false, a46.add(q.g), M.set(v, S = { m: T, u: L, k: 0, cor: R("#ff7a1e"), roda: q, tam: [0, 0, 0, 0, 0], t: Math.random() * 9, tCinza: 0, tFuligem: 0, visto: 9 }), S;
  }
  return { palhinha: _, penas: E, corda: b, bandoDeCorvos: m, espanta(v, S, L, T, q) {
    let D = v.b, w = h(D), C = v.rival, z = D.raiz.visible && L?.foice && L.acerto && T < L.acerto[1] + 0.13;
    if (w.visto = 0, w.t += S, w.cor !== R("#ff7a1e")) {
      w.cor = R("#ff7a1e");
      let V = B_(R);
      w.m.geometry = w.m.children[0].geometry = V, w.u.uLume.value.set(w.cor);
    }
    const harvest=!!(D.raiz.visible && !v.morto && v.acao==="habilidade" && v.nat.colhe && L?.acerto);
    let P = w.k;
    if(harvest) renderHarvest(v,w,D.tAcao,S);
    else {if(w.casting17){w.casting17=false;w.k=0;w.m.visible=false;w.mTrail=null;w.vira=0}
    w.k = tm(w.k + S * (z ? 9 : -7)), w.m.visible = w.k > 0.02;
    let F = D.estopa.maoEmT, U = w.m.geometry.userData;
    if (w.m.visible) {
      J5.copy(F.o.matrixWorld).multiply(F.inv).multiply(C7.makeTranslation(F.p.x, F.p.y, F.p.z)).multiply(Ne0), L?.foice && (w.vira = (L.vira || 0) * Math.PI / 180), w.vira && J5.multiply(C7.makeRotationY(w.vira));
      let V = Z5(w.k);
      w.m.matrix.copy(J5).multiply(C7.makeScale(0.6 + 0.4 * V, V, 0.6 + 0.4 * V)), w.m.updateMatrixWorld(true), w.u.uBanho.value = 0.7, w.u.uSome.value = z ? 0 : 1 - w.k;
      let G = Wi.copy(U.ponta).applyMatrix4(w.m.matrix), H = sI.copy(U.pe).applyMatrix4(w.m.matrix);
      if (S) {
        let N = z && T > L.acerto[0] - 0.12;
        P || (_(H, 6, { f: 1.4 }), u.chama(H, 3, { f: 1, t: 0.12 }));
        for (let k = 0; k < (N ? 3 : 1); k++) {
          let K = ka().lerpVectors(H, G, Math.random());
          N && k < 2 && u.chama(K, 1, { f: 0.9, t: 0.075, d: 0.24, raio: 0.05 }), u.brasas(K, N ? 2 : 1, { f: N ? 2 : 0.6, raio: 0.06, d: 0.7, t: 0.045 });
        }
        if (z || u.cinzas(ka().lerpVectors(H, G, Math.random()), 2, { f: 0.7, raio: 0.12 }), L?.varre && N && T < L.acerto[1] + 0.04 && G.y < 0.9) {
          let k = G.clone().setY(0.06);
          _(k, 3, { f: 2.6 }), u.cinzas(k, 3, { f: 1.4 });
        }
      }
    }
    }
    if (S && L?.varre && !L.foice && L.acerto && T > L.acerto[0] - 0.08 && T < L.acerto[1] + 0.05) {
      let V = e2(D, "RightFoot").setY(0.07);
      u.cinzas(V, 4, { f: 1.5, raio: 0.12 }), _(V, 2, { f: 1.8 }), u.brasas(V, 2, { f: 1.4, raio: 0.1, d: 0.6 });
    }
    if (S && D.raiz.visible && !v.morto && (w.tCinza -= S, w.tCinza <= 0)) {
      w.tCinza = 0.26 + Math.random() * 0.3, D.osso("Hips", Wi);
      let V = D.raiz.rotation.y, G = (Math.random() - 0.5) * 0.7;
      Wi.x += -Math.sin(V) * 0.26 + Math.cos(V) * G, Wi.z += -Math.cos(V) * 0.26 - Math.sin(V) * G, Wi.y -= 0.2 + Math.random() * 0.5, Math.random() < 0.6 ? u.brasas(Wi, 1, { f: 0.5, raio: 0.06, d: 1.2, t: 0.038 }) : u.cinzas(Wi, 1, { f: 0.5, t: 0.05 }), Math.random() < 0.16 && _(e2(D, Math.random() < 0.5 ? "LeftForeArm" : "RightForeArm"), 1, { f: 0.4, d: 1.3 });
    }
    let I = C && !C.fora && !C.morto && C.b.raiz.visible && !q && !v.chegada && C.pavor || 0, B = false;
    C && C.b.osso("Head", Wi);
    for (let V = 0; V < 5; V++) {
      if (w.tam[V] = tm(w.tam[V] + S * (V < I ? 4 : -5)), w.tam[V] <= 0.01) {
        w.roda.some(V);
        continue;
      }
      B = true;
      let G = w.t * 1.5 + V / 5 * em, H = 0.62 + 0.07 * Math.sin(w.t * 2 + V * 2), N = Wi.y + 0.62 + 0.09 * Math.sin(w.t * 2.6 + V * 1.7);
      w.roda.poe(V, Ve0.set(Wi.x + Math.sin(G) * H, N, Wi.z + Math.cos(G) * H), G + Math.PI / 2, 0.42 * Z5(w.tam[V]), w.t * 2.6 + V * 0.37, -0.35);
    }
    if (w.roda.g.visible = B, (B || w.roda.havia) && w.roda.pronto(), w.roda.havia = B, S && I) {
      if (Math.random() < 0.1 * I * S * 60 * 0.5) {
        let V = Math.random() * em;
        u.brasas(ka(C.p.x + Math.sin(V) * 0.55, C.p.y + 0.2 + Math.random() * 1.5, C.p.z + Math.cos(V) * 0.55), 1, { f: 0.4, raio: 0.05, d: 0.9, t: 0.045 });
      }
      if (w.tFuligem -= S, I > 1 && w.tFuligem <= 0) {
        w.tFuligem = 0.9 / I;
        let V = Math.random() * em, G = 13.4;
        u.fumaca(ka(Math.sin(V) * G, 0.3, Math.cos(V) * G), 3, { r: 0.7, d: 2.6, sobe: 0.5, f: 0.8, raio: 0.6 });
      }
    }
  }, passoPalha(v) {
    f.passo(v), x.passo(v);
    for (let S of M.values()) S.visto += v, S.visto > 0.1 && (S.m.visible = S.roda.g.visible = false, S.k = 0);
  }, limpaPalha() {
    for (let v of [f, x]) for (let S of v.lista) S.vida = Math.min(S.vida, 1e-3);
    for (let v of M.values()) v.m.visible = v.roda.g.visible = false, v.k = 0, v.casting17=false, v.mTrail=null, v.tam.fill(0);
  }, amostraPalha() {
    let v = m(1), S = g(B_(R), ga("#ff7a1e"), 0.014);
    return v.u.uBanho.value = 0.4, [v.g, S];
  }, impactoDePalha(v, S, L) {
    _(v, L ? 16 : 8, { f: L ? 5.4 : 4, dir: S, firme: 0.4, d: 0.8 }), i(v, L ? 9 : 5, q7, { f: L ? 7 : 5, dir: S, t: 0.1, d: 0.5, g: 9 }), u.chama(v, L ? 7 : 3, { f: 3.2, dir: S.clone().multiplyScalar(0.7), t: L ? 0.17 : 0.12, d: 0.34, atrito: 4 }), u.brasas(v, L ? 9 : 5, { f: 3.6, dir: S, d: 0.6 }), L && u.cinzas(v, 6, { f: 2.4 });
  }, assombra(v, S, L) {
    let T = e2(v, "Head").add(ka(0, 0.45, 0));
    E(T, 3 + S, { f: 1.8, raio: 0.35 }), A(T, R("#ff7a1e"), 0.75, 0.2, 0.28, { fino: true }), L && (l(T, R("#ffb52e"), 1), E(T, 12, { f: 3 }), A(ka(v.raiz.position.x, 0, v.raiz.position.z), R("#ff7a1e"), 0.4, 1.8, 0.5, { chao: true }));
  }, disparo(v, S, L, T) {
    let q = (T ? 1 : 0.72) * (1 + 0.4 * L), D = v.clone().addScaledVector(S, 0.12);
    l(D, R("#ffb52e"), 0.62 * q), l(D, "#ffffff", 0.26 * q), u.chama(D, T ? 9 : 5, { f: 7 * q, dir: S.clone().multiplyScalar(1.4), abre: 0.22, t: 0.13 * q, d: 0.2, atrito: 7, sobe: 0.4 });
    for (let w of [1, -1]) {
      let C = ka(S.z, 0.4, -S.x).normalize().multiplyScalar(w);
      u.chama(D, 2, { f: 3.4, dir: C, abre: 0.2, t: 0.09 * q, d: 0.14, atrito: 7, sobe: 0 });
    }
    u.fumaca(D, T ? 3 : 2, { r: 0.07, d: 0.7, f: 1.4, sobe: 0.9 }), L > 0.35 && E(D, Math.round(5 * L), { f: 3.4, dir: S });
  }, bala(v, S, L, T, q, D) {
    let w = new Te(), C = He0.setFromUnitVectors(dA, S).clone(), z = 1 + 0.7 * q, P = new k0(new Ma(1, 0), new it({ color: R("#fff0b8"), fog: false })), F = new k0(new Ma(1, 0), r({ color: R("#ff7a1e"), opacity: 0.8 })), U = (k) => {
      let K = new _o(1, 1);
      K.translate(0, -0.5, 0);
      let W = new k0(K, k), $ = new k0(K, k);
      $.rotation.y = Math.PI / 2;
      let X = new Te();
      return X.add(W, $), X;
    }, I = U(r({ color: R("#ff6a14") })), B = U(o({ color: "#14101a" }));
    B.renderOrder = 6, B.children.forEach((k) => k.renderOrder = 6), w.add(P, F, I, B), w.quaternion.copy(C);
    let V = 0, G = 0, H = v.clone(), N = L / T;
    return t(w, N + 0.24, (k, K) => {
      if (!G && K) {
        let X = H.clone();
        V = Math.min(L, V + T * K), H.copy(v).addScaledVector(S, V), q > 0.3 && E(H, 1, { f: 0.8, raio: 0.1, d: 0.8, t: 0.06 }), u.brasas(H, 1, { f: 0.7, raio: 0.06, d: 0.6, t: 0.04 });
        let J = D(H, X);
        J && (H.copy(J), V = Math.max(0.05, Wi.subVectors(J, v).dot(S))), (J || V >= L) && (G = 1e-4);
      } else K && (G += K);
      let W = 1 - tm(G / 0.22), $ = Math.min(V, 4.2 + 2 * q) * (G ? W : 1) + 0.01;
      w.position.copy(H), P.visible = F.visible = !G, P.scale.set(0.03 * z, 0.13 * z, 0.03 * z), F.scale.set(0.07 * z, 0.22 * z, 0.07 * z), I.scale.set(0.115 * z * W, $, 0.115 * z * W), B.scale.set(0.05 * z * W, $ * 0.94, 0.05 * z * W), I.children[0].material.opacity = 0.85 * W, B.children[0].material.opacity = 0.9 * W;
    });
  }, balaBate(v, S, L) {
    let T = S.clone().negate();
    l(v, R("#ff7a1e"), 0.5 + 0.4 * L), E(v, Math.round(5 + 9 * L), { f: 3.6, dir: T, firme: 0.3 }), i(v, 6, q7, { f: 6, dir: T, t: 0.09, d: 0.4 }), L > 0.5 && u.explode(v, 0.35 + 0.45 * L, T, { cinza: 0 });
  }, estouraFaisca(v, S, L, T = 1) {
    let q = L ? dA : S;
    u.explode(v, 0.72 * T, q, { cinza: 2 }), T === 1 && (_(v, 14, { f: 5.4, dir: q, firme: 0.45 }), A(v, R("#ffb52e"), 0.15, 1.15, 0.26));
  }, ventania(v, S) {
    let L = ka(v.x, 0.12, v.z), T = S.clone().negate();
    _(L, 3, { f: 2.4, dir: T, firme: 0.35, raio: 0.3 }), _(ka(v.x, 0.8, v.z), 1, { f: 1.4, raio: 0.35 }), u.cinzas(L, 2, { f: 1.2, raio: 0.3 }), Math.random() < 0.5 && u.brasas(L, 1, { f: 1, raio: 0.3, d: 0.7 });
  }, desfazPalha(v) {
    for (let S of lI) {
      let L = e2(v, S);
      _(L, S === "Spine2" || S === "Hips" ? 7 : 3, { f: 1.2, g: 7, raio: 0.12, d: 0.7 }), Math.random() < 0.6 && u.cinzas(L, 2, { f: 0.9, raio: 0.12 });
    }
    E(e2(v, "Spine2"), 5, { f: 1.6 }), u.brasas(e2(v, "Spine2"), 8, { f: 1.4 });
  }, refazPalha(v) {
    let S = e2(v, "Hips"), L = v.raiz.position;
    A(ka(L.x, 0, L.z), R("#ff7a1e"), 1.3, 0.3, 0.24, { chao: true });
    for (let T of lI) _(e2(v, T), 2, { f: 2, raio: 0.1, d: 0.45 });
    u.chama(ka(L.x, 0.15, L.z), 6, { f: 1.4, dir: dA, abre: 0.7, t: 0.15, raio: 0.3 }), u.cinzas(S, 6, { f: 1.8, raio: 0.35 });
  }, fios(v, S, L, T) {
    let q = (C, z) => (P) => (v.osso(C + "Hand", P), iI.set(Math.sin(v.raiz.rotation.y), 0, Math.cos(v.raiz.rotation.y)), P.addScaledVector(iI, 0.1 + z * 0.03).add(Ue0.set(0, 0.03 * z, 0))), D = (C) => (z) => S.osso(C, z), w = (C) => C / 0.1;
    for (let [C, z, P] of [["Left", "RightHand", 0], ["Right", "LeftHand", 0], ["Left", "RightLeg", 1], ["Right", "LeftLeg", 1], ["Left", "Neck", 2]]) b(q(C, P), D(z), L + 0.5, w, T, { larg: P === 2 ? 0.04 : 0.028, onda: 0.34 });
    for (let C of ["RightHand", "LeftHand"]) _(e2(v, C), 4, { f: 3 });
  }, ergueBrasa(v, S) {
    const actor=v.b,castId=actor.vez,focus=ka(),vec=ka(),flick=colors17(),seal=sheet17(500),life=S+.37;
    let sent=false,emit=0;
    t(seal.mesh,life,(D,dt)=>{
      let f=actor.tAcao;
      if(actor.vez!==castId||v.acao!=="habilidade"||!actor.raiz.visible||v.morto){seal.mesh.visible=false;return}
      actor.osso("LeftHand",focus);
      let sin=Math.sin(v.dir),cos=Math.cos(v.dir),progress=tm(f/S),heat=phase17(progress,.03,.87)*(1-phase17(f,S+.005,S+.24));
      focus.x+=.12*sin;focus.y+=.086;focus.z+=.12*cos;
      seal.start();
      for(let j=0;j<2;j++){
        seal.restart();
        for(let k=0;k<=17;k++){
          let s=k/17,h=j*Math.PI+progress*5.6+s*2.72+4*f,
              r=(.16+.065*(1-s))*heat,dd=.056*s*heat,
              xx=cos*Math.cos(h)-.48*sin*Math.sin(h),yy=Math.sin(h)*.91,zz=-sin*Math.cos(h)-.48*cos*Math.sin(h);
          seal.strip(focus.x+r*xx,focus.y+r*yy,focus.z+r*zz,focus.x+(r-dd)*xx,focus.y+(r-dd)*yy,focus.z+(r-dd)*zz,flick[2],flick[4],s*heat,s*heat)
        }
      }
      seal.end();
      if(dt>0&&heat>.08){
        emit-=dt;
        if(emit<=0){
          emit=.022;
          let h=f*23;
          vec.set(focus.x+.23*Math.sin(h),focus.y-.12,focus.z+.23*Math.cos(h));
          u.brasas(vec,2,{f:1.1,g:-2,raio:.08,d:.24,t:.045});
          u.chama(focus,2,{f:.65,dir:dA,abre:.61,t:.05+.09*heat,d:.21,raio:.052})
        }
      }
      if(!sent&&progress>=1){
        sent=true;l(focus,R("#ffb52e"),.72);
        E(focus,5,{f:2.3,t:.064,d:.42});
        u.brasas(focus,8,{f:2.7,d:.33,t:.055})
      }
    });
  }, sulcoColheita(v,origin,center){
    const cat=v.gato,arc=cat?.arco;
    if(!arc)return;
    const sweep=sheet17(2100,2),fire=colors17(),side=cat.lado,rad=arc.raio,yaw=arc.f;
    const timer=arc.dura+.16,det=v.nat.colhe.espera/60;
    let gone=-1,tip=0;
    t(sweep.mesh,1.19,(progress,dt)=>{
      const time=arc.t;
      if((cat.arco!==arc||v.morto)&&gone<0)gone=progress;
      const remain=gone<0?1:1-phase17(progress-gone,0,.27);
      let run=tm((time-.16)/arc.dura);
      tip=1.25-2.5*phase17(run,0,1);
      sweep.start();
      if(remain>0&&run>0)for(let j=0;j<3;j++){
        sweep.restart();
        for(let k=0;k<=48;k++){
          const s=k/48,dis=(1.25-tip)*s,a=yaw+side*(1.25-dis),sn=Math.sin(a),cs=Math.cos(a),
             envelope=Math.pow(Math.max(0,Math.sin(s*Math.PI)),.38),g=.09+Math.min(.91,dis*2.5),
             size=(.24+.04*Math.sin(k*5.3)+.026*Math.sin(k*11.2))*remain*envelope,
             outer=rad+size*(j===0?1:j===1?.6:.23),inner=rad-size*(j===0?1.18:j===1?.55:.17),
             y=.031+j*.009,op=remain*g;
          sweep.strip(origin.x+inner*sn,y,origin.z+inner*cs,origin.x+outer*sn,y,origin.z+outer*cs,fire[j*2],fire[j==2?3:j],op,op*(j==0?.75:1))
        }
      }
      // Two opposing crescents close around the detonation point.
      const ready=phase17(time,.07,.32)*(1-phase17(time,det-.012,timer))*remain;
      if(ready>.001){
        for(let j=0;j<2;j++)for(let band=0;band<2;band++){
          sweep.restart();
          for(let k=0;k<=24;k++){
            let a=k/24,w=1.9*time+j*Math.PI+a*2.94,cs=Math.cos(w),sn=Math.sin(w),
             r=.92+(1-ready)*.37+.055*Math.sin(a*2*Math.PI)-.25*phase17(time,.4,det),wid=ready*Math.sin(a*Math.PI)**.68,
             inn=r-wid*(band?.064:.12),out=r+wid*(band?.018:.043),y=.051+band*.009;
            sweep.strip(center.x+inn*sn,y,center.z+inn*cs,center.x+out*sn,y,center.z+out*cs,fire[band?2:0],fire[band?4:1],ready,ready)
          }
        }
      }
      sweep.end()
    });
  }, ceifaFogo(v, S) {
    let L=ka(v.x,.075,v.z);
    u.chama(L,2,{f:1.34,dir:dA,abre:.38,t:.132,d:.31,raio:.092});
    u.brasas(L,2,{f:1.55,d:.37,raio:.105,t:.052});
    if(Math.floor(S*8)!==Math.floor((S-.034)*8))_(L,2,{f:1.9,t:.055,d:.42})
  }, colheita(v, S, L, T, q) {
    const D=(p)=>ka(v.x+Math.sin(S+p)*L,0,v.z+Math.cos(S+p)*L),w=D(0);
    const colors=colors17(),cuts=sheet17(2490,4),power=1+.32*q;
    let low=w.clone().setY(.24);
    l(low,R("#ffa02a"),1.22*power);
    A(w,R("#ffb52e"),.3,T*.78,.39,{chao:true,fino:true,lados:32});
    p(w,1.54,R("#ff6a14"));
    u.chama(low,14,{dir:dA,abre:.94,f:3.3,raio:.33,t:.21,d:.385});
    u.brasas(low,24,{f:4.5,raio:.42,cima:2.5,t:.065,d:.61});
    _(low,13,{f:5.6,raio:.45,cima:2.9,t:.074,d:.73});
    c(low,8,["#3a2a1e","#5a4028","#241a15"],{f:5.5,cima:2.6,t:.11,g:13,raio:.52});
    let fired=0;
    t(cuts.mesh,.64,(time,dt)=>{
      cuts.start();
      // Curved blades emerge from the arc in three staggered pairs.
      for(let j=0;j<6;j++){
        let pair=j>>1,sign=j%2?-1:1,delay=.076*pair,
            life=tm((time-delay)/(.78+.025*pair)),climb=1-(1-tm(life/.34))**3,
            fade=1-phase17(life,.32,1),root=phase17(life,.25,1);
        if(life<=0||life>=1)continue;
        let spin=S+sign*(.96+pair*.84+.47*life),cs=Math.cos(spin),sn=Math.sin(spin),
          total=(1.8-.37*pair+q*.35)*climb,offset=.66+pair*.147;
        for(let band=0;band<3;band++){
          cuts.restart();
          for(let k=0;k<=15;k++){
            let a=k/15,h=root+(1-root)*a,curve=offset+1.26*h-1.47*h*h+.46*life,
                taper=Math.pow(1-a,.72),width=power*(.25+.065*Math.sin(h*10+pair))*taper*climb*fade,
                y=.045+h*total,drift=sign*(.16+.13*pair)*h,
                r1=curve-width*(band===0?1:band===1?.76:.52),
                r2=curve+width*(band===0?.82:band===1?.36:-.26),
                out=sign*band*.008+drift;
            cuts.strip(w.x+r1*sn+out*cs,y,w.z+r1*cs-out*sn,w.x+r2*sn+out*cs,y,w.z+r2*cs-out*sn,
              colors[band===0?1:band===1?3:4],colors[band===0?0:band===1?2:4],fade,fade*(band===0?.28:.95))
          }
        }
      }
      cuts.end();
      if(dt)while(fired<2&&time>.09+.13*fired){
        fired++;
        for(let sign of [-1,1]){
          let loc=D(sign*fired*.41).setY(.13);
          u.chama(loc,6,{f:2.8,dir:dA,abre:.48,t:.17,d:.32});
          u.brasas(loc,4,{f:2.5,g:3,t:.058,d:.45})
        }
      }
    });
    if(q>.15){
      const count=Math.round(2+5*q),flock=m(count),bird=ka();
      t(flock.g,1.03,(age)=>{
        for(let j=0;j<count;j++){
          let f=tm((age-.058-.047*j)/.68),rise=f*(1.85-f),
              angle=S+em*j/count+rise*2.2,r=.47+rise*(1.28+.24*(j%3)),
              h=.54+rise*(3.4+.63*(j%3)),scale=phase17(f,0,.17)*(1-phase17(f,.56,1));
          bird.set(w.x+Math.sin(angle)*r,h,w.z+Math.cos(angle)*r);
          flock.poe(j,bird,angle+.93,scale*(.56+.14*q),age*4.8+j*.36,-.46,-.55)
        }
        flock.pronto()
      });
      E(low,8,{f:4.1,cima:2.4})
    }
  }, patada(v, S) {
    let L = ka(S.z, 0, -S.x);
    for (let T of [-1, 0, 1]) {
      let q = v.clone().addScaledVector(L, T * 0.13);
      this.risco?.(q.clone().add(ka(0, 0.3, 0)).addScaledVector(L, 0.16), q.clone().add(ka(0, -0.3, 0)).addScaledVector(L, -0.16), R(T ? "#ff7a1e" : "#ffd05a"), 0.24);
    }
    u.chama(v, 5, { f: 3, dir: S, t: 0.13, d: 0.3 }), u.brasas(v, 6, { f: 3.2, dir: S, d: 0.5 });
  }, faguilha(v, S) {
    u.brasas(v, S, { f: 0.6, raio: 0.05, d: 0.8, t: 0.034 });
  } };
}
var G1 = (a46, e) => e.y > 0.5 ? "#6e5237" : ["#45321f", "#3a2919", "#503a26"][Math.floor(f0(a46.y * 5 + a46.x * 3 + a46.z) * 3)], am = (a46, e) => e.y > 0.4 ? "#a37d52" : e.y > -0.3 ? "#80603f" : "#5b432b", ke0 = (a46, e) => e.y > 0.35 ? "#7fae3c" : e.y > -0.2 ? "#527a2b" : "#33521f", Xe0 = ["#8fbf4f", "#6f9a45", "#a6c04a", "#4f7a2e"], $e0 = {}, D7 = (a46, e) => $e0[a46] ??= e(), om = (a46, e, t, o) => Y(ht(t, e * 3, [1.5, 0.35, 0.8], 10), ke0, { gira: [18, e * 57.3, 12], em: a46, idade: o, eixo: a46 }), Ye0 = () => D7("corrida", () => {
  let a46 = [];
  for (let e = 0; e < 5; e++) {
    let t = e - 2, o = [];
    for (let r = 0; r <= 9; r++) {
      let n = r / 9;
      o.push([t * ee(0.16, 0.24, Math.sin(n * Math.PI)) + Math.sin(n * 11 + e * 2.1) * 0.13 * Math.sin(n * Math.PI), 0.03 + 0.16 * Math.abs(Math.sin(n * 13 + e * 1.7)) * (e % 2 ? 0.7 : 1), n * 5]);
    }
    a46.push(Y(ot(o, (r) => 0.13 - 0.05 * r, { N: 22, lados: 5, gomo: 0.14, de: 0, ate: 0.84 }), G1));
  }
  for (let e = 0; e < 8; e++) {
    let t = 0.6 + e * 0.56, o = (e % 2 ? 1 : -1) * 0.26, r = t / 5 * 0.84, n = [o, 0.08, t];
    a46.push(Y(ot([n, [o * 1.7, 0.3, t + 0.12], [o * 2, 0.62, t + 0.42]], (s) => 0.07 * (1 - s) + 8e-3, { N: 5, lados: 4, de: r, ate: r + 0.06 }), G1)), e % 2 && a46.push(om([o * 1.8, 0.46, t + 0.28], e, 0.08, r + 0.05));
  }
  return N0(a46);
}), Ke0 = () => D7("gaiola", () => {
  let a46 = [];
  for (let e = 0; e < 4; e++) {
    let t = e / 4 * j0, o = [];
    for (let n = 0; n <= 10; n++) {
      let s = n / 10, i = t + s * 4.6 * (e % 2 ? 1 : -1), c = ee(0.95, 0.47 + 0.05 * (e % 2), Math.min(1, s * 1.7));
      o.push([Math.sin(i) * c, 0.02 + (1.1 + 0.16 * e) * s ** 1.15, Math.cos(i) * c]);
    }
    a46.push(Y(ot(o, (n) => 0.12 * (1 - n) + 0.028, { N: 24, lados: 5, gomo: 0.13, de: 0, ate: 0.84 }), G1));
    let r = o[8];
    a46.push(om([r[0] * 1.12, r[1] + 0.05, r[2] * 1.12], t, 0.09, 0.74));
  }
  for (let e = 0; e < 6; e++) {
    let t = e / 6 * j0 + 0.3;
    a46.push(Y(ot([[Math.sin(t) * 1.05, -0.1, Math.cos(t) * 1.05], [Math.sin(t) * 1.12, 0.45, Math.cos(t) * 1.12], [Math.sin(t) * 0.86, 0.95, Math.cos(t) * 0.86], [Math.sin(t) * 0.5, 1.02, Math.cos(t) * 0.5]], (o) => 0.1 * (1 - o) + 0.01, { N: 9, lados: 5, gomo: 0.12, de: 0.1, ate: 0.7 }), G1));
  }
  return N0(a46);
}), Qe0 = () => D7("punho", () => {
  let a46 = [Y(ot([[0, -0.6, 0], [0.05, 0.6, -0.03], [-0.03, 1.5, 0.02], [0, 2.35, 0]], (e) => 0.5 - 0.17 * e + 0.07 * Math.sin(e * 3.1), { N: 9, lados: 9, gomo: 0.07, torce: 0.9 }), G1)];
  for (let e = 0; e < 6; e++) {
    let t = e / 6 * j0, o = [];
    for (let r = 0; r <= 7; r++) {
      let n = r / 7, s = t + n * 2.1, i = 0.53 - 0.16 * n;
      o.push([Math.sin(s) * i, -0.5 + n * 2.75, Math.cos(s) * i]);
    }
    a46.push(Y(ot(o, (r) => 0.11 - 0.05 * r, { N: 12, lados: 5, gomo: 0.16 }), am));
  }
  a46.push(Y(Fe(0.98, 0.86, 0.72, 0.18, 3, 0.03), am, { em: [0, 2.78, -0.02] }), Y(Fe(0.9, 0.3, 0.64, 0.1, 5, 0.03), G1, { em: [0, 2.36, 0] }));
  for (let e = 0; e < 4; e++) {
    let t = (e - 1.5) * 0.245, o = [0.02, 0.06, 0.045, -0.02][e];
    a46.push(Y(Fe(0.235, 0.36, 0.5, 0.09, e + 7, 0.015), am, { em: [t, 3.24 + o, 0.02], gira: [-8, 0, 0] }), Y(Fe(0.225, 0.42, 0.26, 0.08, e + 11, 0.015), G1, { em: [t, 3.02 + o, 0.42], gira: [8, 0, 0] }), Y(Fe(0.215, 0.22, 0.26, 0.07, e + 17, 0.015), am, { em: [t, 2.76 + o, 0.36] }));
  }
  a46.push(Y(Fe(0.6, 0.24, 0.26, 0.08, 23, 0.02), am, { em: [0.14, 2.62, 0.5], gira: [0, 12, 10] }), Y(Fe(0.26, 0.5, 0.32, 0.09, 29, 0.02), G1, { em: [0.5, 2.66, 0.24], gira: [16, 0, -10] }));
  for (let e = 0; e < 7; e++) {
    let t = e / 7 * j0 + 0.4, o = 0.45, r = [Math.sin(t) * o, 2.3 - 0.5 * f0(e), Math.cos(t) * o];
    a46.push(Y(ot([r, [r[0] * 1.5, r[1] + 0.16, r[2] * 1.5], [r[0] * 1.8, r[1] + 0.45, r[2] * 1.8]], (n) => 0.05 * (1 - n) + 6e-3, { N: 4, lados: 4 }), G1), om([r[0] * 1.7, r[1] + 0.32, r[2] * 1.7], t, 0.13, -1));
  }
  for (let e = 0; e < 9; e++) {
    let t = e / 9 * j0;
    a46.push(Y(ot([[Math.sin(t) * 0.35, 0.35, Math.cos(t) * 0.35], [Math.sin(t) * 0.8, 0.28, Math.cos(t) * 0.8], [Math.sin(t + 0.2) * 1.35, -0.15, Math.cos(t + 0.2) * 1.35]], (o) => 0.17 * (1 - o) + 0.03, { N: 5, lados: 5, gomo: 0.12 }), G1));
  }
  return N0(a46);
}), Ze0 = (a46) => D7("broto" + a46, () => {
  let e = [], t = (r) => f0(a46 * 9 + r) - 0.5, o = [0.05 * t(1), 0.27 + 0.05 * t(2), 0.05];
  e.push(Y(ot([[0, -0.03, 0], [0.04 * t(3) * 2, 0.12, 0.01], o], (r) => 0.032 * (1 - r) + 7e-3, { N: 5, lados: 5, de: 0, ate: 0.6 }), am));
  for (let [r, n] of [[1, 0.1], [-1, 0.16]]) {
    let s = [r * 0.11, n + 0.09, 0.02];
    e.push(Y(ot([[0, n, 0], [r * 0.06, n + 0.03, 0.01], s], (i) => 0.017 * (1 - i) + 4e-3, { N: 3, lados: 4, de: 0.35, ate: 0.6 }), G1), om(s, r + a46, 0.062, 0.6));
  }
  return e.push(om([o[0], o[1] + 0.02, o[2]], a46, 0.075, 0.66), om([o[0] - 0.05, o[1] - 0.06, -0.04], a46 + 2, 0.055, 0.62)), N0(e);
});
function pI({ cena: a46, nasce: e, luz: t, estilhaca: o, pedras: r, clarao: n, anel: s, racha: i, fx: c }) {
  let l = (u, d, f, x) => {
    let M = new k0(u, Zo(d, { cresce: x })), R = new k0(u, zr(d, f, { cresce: x }));
    return M.castShadow = true, M.frustumCulled = R.frustumCulled = false, M.add(R), M;
  }, A = (u, d, f) => r(u, d, ["#6a5140", "#8a6a4c", "#c79a62", "#4e3522"], { f: 5, cima: 2.2, g: 13, t: 0.1, d: 0.8, raio: 0.3, ...f }), p = (u, d, f) => c.petalas(u, d, { cores: Xe0, f: 2.4, g: 1.8, d: 1.6, t: 0.09, cima: 1.6, raio: 0.4, ...f });
  return { folhasDaMata: p, lascasDeCarvalho: A, raizesCorrem(u, d, f, x, M) {
    let R = d.clone().sub(u).setY(0), _ = Math.max(0.6, R.length()), E = ga(M, { topo: 1.4 }), g = l(Ye0(), E, 0.02, true);
    R.divideScalar(_), E.uBanho.value = 0.5, g.position.copy(u).setY(0), g.rotation.y = Math.atan2(R.x, R.z), g.scale.set(1, 1, _ / 5);
    let m = 0, b = f + x + 0.5;
    e(g, b, (h, v) => {
      let S = h * b;
      E.uCresce.value = Ie(S / f) * 1.02;
      let L = Ie((S - f - x) / 0.5);
      for (E.uSome.value = L, g.position.y = -0.3 * L * L; v && m < Ie(S / f) * _; ) {
        let T = u.clone().addScaledVector(R, m).setY(0.1);
        m += 0.55, A(T, 2, { f: 3.6, t: 0.08 }), c.poeira(T, 2, 2.4), Math.random() < 0.5 && p(T, 1);
      }
    });
  }, raizesPrendem(u, d, f, x) {
    let M = ga(x, { topo: 1.6 }), R = l(Ke0(), M, 0.02, true), _ = d + 0.45;
    M.uBanho.value = 0.55, R.rotation.y = Math.random() * j0;
    let E = 0, g = u();
    i(d0(g.x, 0.02, g.z), 1.3, x), e(R, _, (m, b) => {
      let h = m * _;
      (h > d || !f()) && (E = Math.min(1, E + b / 0.35));
      let v = u(), S = 1 + 0.05 * Math.sin(h * 26) * (1 - E);
      E || R.position.set(v.x, v.y, v.z), R.scale.set(S, 1, S), M.uCresce.value = Ie(h / 0.16) * 1.02, M.uSome.value = E;
    });
  }, punhoDeCarvalho(u, d, f, x = 0) {
    let M = ga(f, { topo: 4.4 }), R = new Te(), _ = l(Qe0(), M, 0.035, false), E = 0.8 + 0.22 * x, g = 1.15;
    R.add(_), R.position.set(u.x, 0, u.z), R.rotation.y = Math.atan2(d.x, d.z) + Math.PI, M.uBanho.value = 0.5 + 0.5 * x, _.scale.setScalar(E);
    let m = false;
    i(d0(u.x, 0.02, u.z), 2.3 + 0.6 * x, f), c.cratera(d0(u.x, 0, u.z), 1.5), n(d0(u.x, 0.5, u.z), f, 2), A(d0(u.x, 0.2, u.z), 20, { f: 8, cima: 3.4, raio: 0.7, t: 0.15 }), c.poeira(d0(u.x, 0.1, u.z), 20, 5), p(d0(u.x, 1.2, u.z), 16 + Math.round(12 * x), { f: 5, cima: 3 }), s(d0(u.x, 0, u.z), f, 0.5, 3.2 + x, 0.45, { chao: true, fino: true }), e(R, g, (b, h) => {
      let v = b * g, S = Ue(v / 0.2, 1.3), L = Ge((v - 0.72) / 0.4);
      R.position.y = ee(-3.9 * E, 0, S) - 0.9 * L, _.rotation.x = -0.12 * Ge(v / 0.25) + 0.012 * Math.sin(v * 60) * Math.max(0, 1 - v * 3), M.uSome.value = Ie((v - 0.7) / 0.42), h && v > 0.7 && !m && (m = true, p(d0(u.x, 2.4 * E, u.z), 14, { f: 1.6, raio: 0.7, cima: 0.4 }), A(d0(u.x, 1.6 * E, u.z), 8, { f: 2, raio: 0.6 }));
    });
  }, florada(u, d, f) {
    let x = d.p, M = u.b.osso("Spine2", d0());
    n(d0(x.x, x.y + 1, x.z), f, 1.5), i(d0(x.x, 0.02, x.z), 1.7, f), c.raizesPrendem(() => d.p, 0.35, () => true, f), A(d0(x.x, x.y + 0.4, x.z), 12), p(d0(x.x, x.y + 0.8, x.z), 18, { f: 4 });
    for (let R = 0; R < 14; R++) {
      let _ = R / 14 * j0, E = d0(x.x + Math.sin(_) * 0.5, x.y + 0.4 + 0.1 * R, x.z + Math.cos(_) * 0.5), g = M.clone().sub(E), m = g.length();
      o(E, 1, [f, "#e9ffc0"], { f: m * 2.6, dir: g.normalize(), firme: 0.97, g: 0, t: 0.1, d: 0.42, raio: 0.05 });
    }
    n(M, f, 1.1);
  }, brotos(u) {
    let d = [["LeftShoulder", [0.13, 0.1, -0.05], -28], ["RightShoulder", [-0.13, 0.1, -0.05], 28], ["LeftForeArm", [0.02, 0.07, -0.05], -60], ["RightForeArm", [-0.02, 0.07, -0.05], 60], ["Spine2", [0.12, 0.2, -0.2], -12, -44], ["Spine2", [-0.12, 0.2, -0.2], 12, -44]], f = new Te(), x = new Re(), M = new Ia(), R = u.b, _ = d.map(([g, m, b, h = -14], v) => {
      let S = ga(R.visual.energia, { topo: 9 }), L = l(Ze0(v % 3), S, 9e-3, true);
      return S.uBanho.value = 0.5, L.castShadow = false, L.scale.setScalar(v > 3 ? 1.35 : v > 1 ? 0.85 : 1.15), f.add(L), { osso: g, em: d0(...m), g: new Re().setFromEuler(M.set(h / 57.3, v, b / 57.3, "ZXY")), m: L, u: S, k: 0, n: Math.floor(v / 2) + 1 };
    }), E = { o: f, vivo: true };
    return e(f, 1e6, (g, m) => {
      f.visible = R.raiz.visible;
      let b = u.aneis / 2, h = u.aneis >= u.nat.aneis.max;
      for (let v of _) {
        let S = u.morto ? 0 : Ie(b - v.n + 1);
        v.k += (S - v.k) * Math.min(1, m * (S > v.k ? 9 : 5)), v.m.visible = v.k > 0.02 && !!R.sk?.W?.[v.osso], v.m.visible && (x.copy(R.sk.W[v.osso]), R.osso(v.osso, v.m.position), v.m.position.add(d0().copy(v.em).applyQuaternion(x)), v.m.quaternion.copy(x).multiply(v.g), v.u.uCresce.value = v.k * 1.05, v.u.uBanho.value = h ? 0.9 + 0.3 * Math.sin(R.t * 7) : 0.45, v.u.uLume.value.set(R.visual.energia));
      }
      m && h && Math.random() < m * 7 && p(R.osso("Spine2", d0()), 1, { f: 0.7, raio: 0.45, g: 0.8 });
    }, () => {
      E.vivo = false;
    }), E;
  } };
}
var ps = (a46 = 0, e = 0, t = 0) => new s0(a46, e, t), V_ = 1 / 60, Pu0 = ps(0, 1, 0), z7 = (a46, e = 0, t = 1) => Math.min(t, Math.max(e, a46)), U_ = (a46) => (a46 = z7(a46), a46 * a46 * (3 - 2 * a46)), t2 = (a46) => ps(Math.sin(a46), 0, Math.cos(a46)), uI = (a46, e) => Math.atan2(Math.sin(a46 - e), Math.cos(a46 - e));
function Je0(a46, e) {
  let t = [], o = [], r = [], n = [], s = [], i = ps(), c = new Nt();
  for (let p of a46) {
    let u = p;
    for (; !u.userData.slot; ) u = u.parent;
    if (u.userData.slot === "fendas" || (u.userData.alma ?? e) !== e) continue;
    let d = p.geometry, f = d.attributes, x = d.index, M = x ? x.count : f.position.count;
    c.getNormalMatrix(p.bindMatrix);
    for (let R = 0; R < M; R++) {
      let _ = x ? x.getX(R) : R;
      i.fromBufferAttribute(f.position, _).applyMatrix4(p.bindMatrix), t.push(i.x, i.y, i.z), i.fromBufferAttribute(f.normal, _).applyMatrix3(c).normalize(), o.push(i.x, i.y, i.z), i.fromBufferAttribute(f.suave || f.normal, _).applyMatrix3(c).normalize(), r.push(i.x, i.y, i.z), n.push(f.skinIndex.getX(_), f.skinIndex.getY(_), f.skinIndex.getZ(_), f.skinIndex.getW(_)), s.push(f.skinWeight.getX(_), f.skinWeight.getY(_), f.skinWeight.getZ(_), f.skinWeight.getW(_));
    }
  }
  let l = new ue(), A = (p, u) => new et(new Float32Array(p), u);
  return l.setAttribute("position", A(t, 3)), l.setAttribute("normal", A(o, 3)), l.setAttribute("suave", A(r, 3)), l.setAttribute("skinIndex", new et(new Uint16Array(n), 4)), l.setAttribute("skinWeight", A(s, 4)), l;
}
var et0 = "float cel=fract(sin(dot(floor(vB*13.),vec3(12.99,78.23,37.72)))*43758.55)*.55+clamp(vB.y/2.,0.,1.)*.45;if(cel<uSome*1.04-.02)discard;", H_ = (a46, e, t) => {
  Object.assign(a46.uniforms, e), a46.vertexShader = a46.vertexShader.replace("#include <common>", `#include <common>
attribute vec3 suave;varying vec3 vS,vP,vB;`).replace("#include <begin_vertex>", `vec3 transformed=position+suave*${t};vB=position;`).replace("#include <beginnormal_vertex>", "vec3 objectNormal=suave;").replace("#include <fog_vertex>", `#include <fog_vertex>
vec3 oN=suave;
#ifdef USE_SKINNING
oN=(skinMatrix*vec4(oN,0.)).xyz;
#endif
vS=normalize(normalMatrix*oN);vP=mvPosition.xyz;`).replace("#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )", "#if 1"), a46.fragmentShader = a46.fragmentShader.replace("#include <common>", `#include <common>
varying vec3 vS,vP,vB;uniform vec3 uEnergia;uniform float uSome,uAlfa,uClaro;`).replace("void main() {", "void main() {" + et0);
};
function tt0(a46) {
  let e = new it({ colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 4 });
  e.onBeforeCompile = (r) => H_(r, a46, "0."), e.customProgramCacheKey = () => "almaFundo";
  let t = new it({ transparent: true, depthWrite: false, fog: false });
  t.customProgramCacheKey = () => "almaCorpo", t.onBeforeCompile = (r) => {
    H_(r, a46, "0."), r.fragmentShader = r.fragmentShader.replace("#include <opaque_fragment>", `vec3 fn=normalize(cross(dFdx(vP),dFdy(vP)));float q=abs(dot(normalize(vS),normalize(-vP))),b=pow(1.-q,1.7),l=clamp(dot(fn,normalize(vec3(.35,.8,.55)))*.5+.5,0.,1.);l=floor(l*4.+.5)/4.;
    vec3 c=mix(uEnergia*.2+vec3(.03,.02,.12),uEnergia*.62+vec3(.1,.09,.24),l);c=mix(c,uEnergia*.8+vec3(.42,.36,.5),smoothstep(.42,.95,b));c+=uClaro*vec3(.8,.75,.9);float perto=1.-smoothstep(uSome,uSome+.09,cel);c=mix(c,vec3(1.25,1.15,1.4),perto*step(.02,uSome));
    gl_FragColor=vec4(c,uAlfa*mix(.52,.95,smoothstep(.2,.85,b)));`);
  };
  let o = new it({ transparent: true, depthWrite: false, fog: false, side: Pt });
  return o.customProgramCacheKey = () => "almaBorda", o.onBeforeCompile = (r) => {
    H_(r, a46, ".016"), r.fragmentShader = r.fragmentShader.replace("#include <opaque_fragment>", "gl_FragColor=vec4(uEnergia*.7+vec3(.5,.42,.6),uAlfa);");
  }, { fundo: e, corpo: t, contorno: o };
}
var at0 = (() => {
  let a46 = new xn();
  return a46.moveTo(-0.034, 0.012), a46.quadraticCurveTo(0, 0.012, 0.03, -8e-3), a46.quadraticCurveTo(-4e-3, -0.016, -0.034, 0.012), new Sc(a46, 5);
})(), G_ = class {
  constructor(e, t, o, r) {
    let n = this.b = new wl(e, t, o), s = [];
    n.corpo.traverse((u) => {
      u.isSkinnedMesh && u.userData && n.esqueleto === u.skeleton && !u.parent?.isSkinnedMesh && s.push(u);
    }), e.vultos ??= [0, 1, 2].map((u) => Je0(s, u));
    for (let u of s) u.removeFromParent();
    this.u = { uEnergia: n.cor.energia, uSome: { value: 1 }, uAlfa: { value: 1 }, uClaro: { value: 0 } };
    let i = tt0(this.u), c = new qe();
    this.corpos = e.vultos.map((u) => {
      let d = new Te();
      return [[i.fundo, 5], [i.contorno, 6], [i.corpo, 7]].forEach(([f, x]) => {
        let M = new tn(u, f);
        M.bind(n.esqueleto, c), M.frustumCulled = false, M.renderOrder = x, d.add(M);
      }), d.visible = false, n.corpo.add(d), d;
    });
    let l = n.esqueleto.bones.findIndex((u) => /Head$/.test(u.name)), A = new Te();
    A.matrixAutoUpdate = false, A.matrix.copy(n.esqueleto.boneInverses[l]), n.esqueleto.bones[l].add(A), this.brilhoOlhos = new it({ color: "#ffffff", transparent: true, side: Tt, fog: false, depthWrite: false });
    let p = ps().setFromMatrixPosition(n.esqueleto.boneInverses[l].clone().invert());
    for (let u of [1, -1]) {
      let d = new k0(at0, this.brilhoOlhos);
      d.scale.set(-u * 1.25, 1.25, 1), d.position.set(p.x + u * 0.047, p.y + 0.118, p.z + 0.128), d.rotation.set(-0.06, u * 0.3, 0), d.renderOrder = 8, A.add(d);
    }
    r.add(n.raiz), n.raiz.visible = false, this.p = n.raiz.position, this.dir = 0, this.vivo = false, this.v = ps();
  }
  mostra(e) {
    this.i = e, this.b.empunhar(e, true), this.corpos.forEach((t, o) => {
      t.visible = o === e;
    });
  }
  copia(e) {
    let t = e.esqueleto.bones, o = this.b.esqueleto.bones;
    for (let r = 0; r < o.length; r++) o[r].position.copy(t[r].position), o[r].quaternion.copy(t[r].quaternion), o[r].scale.copy(t[r].scale);
    this.b.raiz.position.copy(e.raiz.position), this.b.raiz.rotation.copy(e.raiz.rotation), this.b.corpo.position.copy(e.corpo.position), this.b.corpo.quaternion.copy(e.corpo.quaternion);
  }
}, P7 = class {
  constructor(e, t, o, r, { cena: n, fx: s, som: i, jogo: c, treme: l }) {
    Object.assign(this, { dono: e, fx: s, som: i, jogo: c, treme: l, tTroca: 0, resto: null }), this.todos = [0, 1, 2].map(() => new G_(o, t.visual, r, n)), this.fila = this.todos.slice(0, 2), this.pele = this.todos[2];
  }
  get vivas() {
    return this.fila.filter((e) => e.vivo && !e.saindo);
  }
  get minhas() {
    return this.vivas.filter((e) => e.i === this.dono.postura && !e.residual);
  }
  get par() {
    let e = this.dono;
    return e.postura !== 2 || this.tTroca > 0 || e.agarrado || e.pego ? null : this.minhas.filter((t) => t.t > 0.2).sort((t, o) => t.p.distanceTo(e.p) - o.p.distanceTo(e.p))[0] || null;
  }
  limpa() {
    for (let e of this.todos) e.vivo = false, e.saindo = 0, e.b.raiz.visible = false;
    this.tTroca = 0, this.resto = null;
  }
  veste(e) {
    for (let t of this.todos) e.energia && t.b.cor.energia.value.set(e.energia);
  }
  solta(e, t, o = {}) {
    let r = this.dono, n = r.nat.convoca;
    e.mostra(o.i ?? r.postura);
    let s = n[["fluxo", "impacto", "sombra"][e.i]];
    return Object.assign(e, { vivo: true, saindo: 0, t: 0, dura: o.dura ?? s.dura, vidas: o.vidas ?? s.vidas, residual: !!o.residual, golpe: null, espera: o.espera ?? s.espera * (0.35 + 0.3 * (o.n || 0)), levou: null, eco: null, ang: o.ang ?? 0, lado: o.n ? -1 : 1, de: o.de || r.p.clone(), ate: t.clone(), vai: o.vai ?? 0.26, X: s, some: 1 }), e.p.copy(e.de), e.dir = o.dir ?? r.dir, e.b.raiz.rotation.y = e.dir, e.b.zera(), e.b.luta = e.b.pesoLuta = 1, e.b.raiz.visible = true, e.u.uSome.value = 1, e.u.uClaro.value = 1, e.v.set(0, 0, 0), e;
  }
  convoca() {
    let e = this.dono, t = e.rival, o = t && !t.fora && !t.morto, r = t2(e.dir), n = ps(r.z, 0, -r.x), s = e.postura, i = o ? Math.min(e.distancia(), 5) : 2.4;
    this.fx.coro(e.b), this.fila.forEach((c, l) => {
      let A = l ? -1 : 1, p = e.p.clone(), u = 0;
      c.vivo && this.fx.almaSome(c.b, c.i), s === 0 ? (u = (o ? Math.atan2(e.p.x - t.p.x, e.p.z - t.p.z) : 0) + A * 1.35, o ? p.copy(t.p).addScaledVector(t2(u), 2.1 + e.folga * 0.6) : p.addScaledVector(n, A * 1.5)) : s === 1 ? p.addScaledVector(n, A * 1.25).addScaledVector(r, 0.5) : p.addScaledVector(r, l ? i * 0.5 : i + 1.7).addScaledVector(n, l ? 2 : 0.3), this.cerca(p), this.solta(c, p.setY(0), { n: l, ang: u, vai: s === 2 ? 0.3 : 0.24 });
    });
  }
  residual() {
    let e = this.dono, t = e.rival, o = this.fila.find((n) => !n.vivo);
    if (!o || !t) return;
    let r = t.p.clone().addScaledVector(t2(t.b.raiz.rotation.y), -(1.35 + e.folga * 0.6));
    this.cerca(r), this.solta(o, r.setY(0), { dura: 2.5, vidas: 1, residual: true, espera: 0.34, de: r.clone(), vai: 0.05, dir: Math.atan2(t.p.x - r.x, t.p.z - r.z) });
  }
  cerca(e) {
    let t = Math.hypot(e.x, e.z), o = (this.jogo.raio || 12) - 0.3;
    return t > o && (e.x *= o / t, e.z *= o / t), e;
  }
  troca() {
    let e = this.par, t = this.dono;
    if (!e) return false;
    let o = t.p.clone(), r = e.p.clone().setY(0);
    return this.fx.desfaz(t.b), this.fx.almaSome(e.b, e.i, true), this.som("esquiva", t), this.som("nevoa", t), t.p.copy(this.cerca(r)), t.v.set(0, 0, 0), t.emp.set(0, 0, 0), t.invuln = Math.max(t.invuln, 8 * V_), t.encara(40), t.b.raiz.rotation.y = t.dir, t.b.zera(), t.b.raiz.updateMatrixWorld(true), e.p.copy(o), e.ate.copy(o), e.vai = 0, e.t = Math.max(e.t, 0.3), e.golpe = null, e.b.soltar?.(), t.rival && (e.dir = Math.atan2(t.rival.p.x - e.p.x, t.rival.p.z - e.p.z)), e.b.raiz.rotation.y = e.dir, e.b.zera(), e.u.uClaro.value = 1, e.u.uSome.value = 0.6, this.fx.refazSombra(t.b), t.fala("golpe"), this.tTroca = t.nat.convoca.sombra.troca, true;
  }
  ecoa(e, t) {
    if (this.dono.postura !== 0) return;
    let o = this.minhas;
    o.forEach((r, n) => {
      r.eco = { t: 12 * V_ + n * 5 * V_, nome: e, g: t, fim: n === o.length - 1 };
    }), this.resto = o.length ? t : null;
  }
  get prende() {
    return !!this.resto && this.minhas.some((e) => e.eco);
  }
  descola(e) {
    let t = this.dono, o = this.pele;
    o.mostra(e), o.copia(t.b), Object.assign(o, { vivo: true, t: 0, saindo: 0, f: t2(t.b.raiz.rotation.y).negate() }), o.b.raiz.visible = true, o.b.raiz.updateMatrixWorld(true);
    for (let r of this.fila) r.eco = null;
    this.resto = null;
  }
  surge(e, t, o) {
    let r = this.pele;
    r.mostra(o), Object.assign(r, { vivo: true, t: 0, saindo: 0, f: null, dir: t }), r.p.copy(e), r.b.raiz.rotation.y = t, r.b.zera(), r.b.luta = r.b.pesoLuta = 1, r.b.fazer("agarrar"), r.b.raiz.visible = true, r.u.uSome.value = 1, r.u.uClaro.value = 1;
  }
  bate(e, t, o, r) {
    e.b.fazer(t, r.ritmo || 1.05), e.golpe = { nome: t, dano: o, op: r, g: e.b.acoes[t], feito: false }, e.espera = e.X.espera * (0.85 + Math.random() * 0.3);
  }
  some(e, t) {
    e.saindo = 1e-3, e.golpe = e.eco = null, t && (this.fx.almaSome(e.b, e.i), this.som("almaQuebra", this.dono));
  }
  passo(e) {
    let t = this.dono, o = t.rival, r = o && !o.fora && !o.morto;
    if (this.tTroca = Math.max(0, this.tTroca - e), this.pele.vivo && !this.pele.f) {
      let n = this.pele;
      n.t += e, n.u.uAlfa.value = 0.92, n.u.uClaro.value = Math.max(0, n.u.uClaro.value - e * 4), n.u.uSome.value = n.t < 0.75 ? Math.max(0, 1 - n.t / 0.2) : z7((n.t - 0.75) / 0.3), n.b.raiz.rotation.y = n.dir, n.b.atualizar(e, { vel: 0, angulo: 0, noChao: true, vy: 0, vmax: 6, alvo: o?.b || null }), this.olhos(n), n.t > 1.05 && (n.vivo = false, n.b.raiz.visible = false);
    } else if (this.pele.vivo) {
      let n = this.pele, s = (n.t += e) / 0.42;
      n.u.uAlfa.value = 1, n.u.uSome.value = U_(s * 0.95), n.u.uClaro.value = 0.7 * (1 - s), n.p.addScaledVector(n.f, e * 2.6 * (1 - s * 0.7)), n.b.raiz.updateMatrixWorld(true), this.olhos(n), s >= 1 && (n.vivo = false, n.b.raiz.visible = false);
    }
    for (let n of this.fila) n.vivo && this.vive(n, e, t, o, r);
    this.resto && !this.fila.some((n) => n.eco) && (this.resto = null);
  }
  olhos(e) {
    this.dono.b.visual.energia && e.b.cor.energia.value.copy(this.dono.b.cor.energia.value), e.brilhoOlhos.opacity = e.u.uAlfa.value * (1 - z7(e.u.uSome.value * 1.6));
  }
  vive(e, t, o, r, n) {
    let s = e.u, i = e.b;
    e.t += t;
    let c = o.morto || !o.b.raiz.visible && !o.sumiu;
    if (!e.saindo && (e.t >= e.dura || c || r && (r.morto || r.volta)) && this.some(e), e.saindo) {
      if (e.saindo += t / 0.34, s.uSome.value = z7(e.saindo), e.saindo >= 1) {
        e.vivo = false, i.raiz.visible = false;
        return;
      }
    } else s.uSome.value = Math.max(0, s.uSome.value - t / 0.22);
    let l = e.residual || e.i === o.postura;
    s.uClaro.value = Math.max(0, s.uClaro.value - t * 3.5), s.uAlfa.value += ((l ? 0.92 : 0.5) - s.uAlfa.value) * Math.min(1, t * 8);
    let A = e.p.clone(), p = ps().copy(e.p), u = n ? r.p : o.p.clone().addScaledVector(t2(o.dir), 3), d = ps(u.x - e.p.x, 0, u.z - e.p.z), f = d.length() || 1;
    if (d.divideScalar(f), e.t < e.vai) e.p.lerpVectors(e.de, e.ate, U_(e.t / e.vai));
    else if (l && !e.saindo && !e.golpe) {
      let R = 3;
      if (e.i === 0) e.ang += t * 0.85, p.copy(u).addScaledVector(t2(e.ang), 2.05 + o.folga * 0.6), R = 5.5;
      else if (e.i === 1) {
        let g = 1.32 + o.folga * 0.8;
        f > g && p.copy(u).addScaledVector(d, -g).addScaledVector(ps(d.z, 0, -d.x), e.lado * Math.min(0.7, f * 0.3)), R = 3.9;
      } else {
        let g = t2(n ? r.b.raiz.rotation.y : o.dir), m = e.lado > 0 ? -1 : -0.35, b = ps(g.z, 0, -g.x);
        p.copy(u).addScaledVector(g, m * (1.5 + o.folga * 0.7)).addScaledVector(b, e.lado > 0 ? 0.25 : 1.55 + o.folga * 0.6), R = 6.6, ps(e.p.x - u.x, 0, e.p.z - u.z).length() < 1.35 + o.folga * 0.6 && p.addScaledVector(d, -0.8);
      }
      this.cerca(p);
      let _ = ps(p.x - e.p.x, 0, p.z - e.p.z), E = _.length();
      e.v.lerp(E > 0.05 ? _.multiplyScalar(Math.min(R, E * 5) / E) : ps(), Math.min(1, t * 9)), e.p.addScaledVector(e.v, t);
    } else e.v.multiplyScalar(Math.exp(-9 * t)), e.p.addScaledVector(e.v, t);
    if (n && !e.saindo && (e.dir += uI(Math.atan2(d.x, d.z), e.dir) * Math.min(1, t * 14)), i.raiz.rotation.y = e.dir, n && l && !e.saindo && t && !this.jogo.abertura) {
      e.espera -= t;
      let R = e.X, _ = 1.95 + o.folga;
      if (e.eco && (e.eco.t -= t) <= 0) {
        let E = e.eco, g = i.acoes[E.nome];
        e.eco = null, e.v.set(0, 0, 0), f > 1.5 + o.folga && (e.de = e.p.clone(), e.ate = u.clone().addScaledVector(d, -(1.4 + o.folga)).setY(0), e.t0 = g.acerto[0] * 0.8, e.k0 = 0), this.bate(e, E.nome, E.g.dano * R.eco, { hs: 3, resto: 16, mais: E.fim ? 0 : 12, derruba: E.fim, empurra: E.fim ? 11 : 1.2, forte: E.fim, alvo: "peito", ritmo: 1.25 }), this.som("almaEco", o);
      } else !e.golpe && !e.eco && e.t > e.vai + 0.12 && e.espera <= 0 && f < _ && r.p.y < 1.4 && !r.agarrado && !(r.invuln > 0) && (e.residual ? (e.espera = 99, this.bate(e, "soco_S", R.dano * 0.8, { hs: 2, resto: 12, mais: 6, empurra: 0.6, alvo: "cabeca", ritmo: 1.2 })) : e.i === 1 ? (e.par = !e.par, this.bate(e, e.par ? "chute_C" : "soco_SSS", R.dano, { hs: 3, resto: 14, mais: 3, empurra: 1.2, derruba: false, alvo: e.par ? "barriga" : "cabeca", ritmo: 1 })) : e.i === 2 && this.bate(e, e.lado > 0 ? "soco_SS" : "soco_S", R.dano, { hs: 2, resto: 12, mais: 3, empurra: 0.5, derruba: false, alvo: "cabeca", ritmo: 1.1 }));
    }
    let x = e.golpe;
    if (x && (e.t0 && (e.k0 += t * 1.25, e.p.lerpVectors(e.de, e.ate, U_(e.k0 / e.t0)), e.k0 >= e.t0 && (e.t0 = 0)), !x.arco && x.g.arco && i.tAcao >= x.g.acerto[0] - 0.05 && (x.arco = true, this.fx.arcoDaAlma(e, x.g), this.som("soco", o, { forca: 0.6, tom: 1.15 })), !x.feito && i.tAcao >= x.g.acerto[0] && (x.feito = true, n && f < 2.25 + o.folga + (x.g.alc || 0) && r.p.y < 1.8 && r.ferir(x.dano, d.clone(), !!x.op.forte, r.p.clone().add(ps(0, x.op.alvo === "cabeca" ? 1.55 : 1.15, 0)).addScaledVector(d, -r.nat.raio * 0.6), false, { menos: -2, recuo: 1.4, junto: true, estilo: "sombra", membro: x.g.membro, ...x.op }) === "acertou" && (o.ganha(2), o.rebate?.())), (!i.acao || i.saindo || i.tAcao >= x.g.dur) && (e.golpe = null)), n && !e.saindo && e.t > e.vai && r.golpe?.acerto && r.acao !== "agarrar" && !r.agarrado && e.levou !== r.b.vez) {
      let R = r.golpe, _ = r.b.tAcao, E = ps(e.p.x - r.p.x, 0, e.p.z - r.p.z), g = E.length() || 1;
      if (_ >= R.acerto[0] && _ <= R.acerto[1] + 0.05 && g < (/^habilidade/.test(r.acao) ? 3.4 : r.alcance(r.acao) + 0.35) && E.dot(t2(r.dir)) / g > 0.15) {
        e.levou = r.b.vez;
        let m = R.forte || /^habilidade/.test(r.acao);
        e.i === 1 && Math.random() < e.X.resiste || (e.vidas -= m ? 3 : 1), s.uClaro.value = 1, this.fx.almaLeva(e.b, E.divideScalar(g)), e.v.addScaledVector(E, 4), e.vidas <= 0 && this.some(e, true);
      }
    }
    e.p.y = 0;
    let M = e.p.distanceTo(A) / Math.max(t, 1e-3);
    i.luta = 1, i.atualizar(t, { vel: x || e.t < e.vai ? 0 : M, angulo: M > 0.3 ? uI(Math.atan2(e.p.x - A.x, e.p.z - A.z), i.raiz.rotation.y) : 0, noChao: true, vy: 0, vmax: 6, alvo: n ? r.b : null }), this.olhos(e), t && Math.random() < t * 9 && this.fx.almaRespira(i);
  }
};
function dI({ clarao: a46, anel: e, estilhaca: t, fx: o }) {
  let r = ps(), n = ["Head", "Spine2", "Hips", "LeftForeArm", "RightForeArm", "LeftLeg", "RightLeg"], s = (i, c) => i.osso(c, ps());
  return { coro(i) {
    let c = o.tonsDe(i), l = s(i, "Spine2");
    a46(l, c[1], 1.5), a46(l, "#ffffff", 0.7), e(i.raiz.position, c[1], 0.4, 2.2, 0.42, { chao: true }), o.nevoa(l, 9, { f: 2.2, r: 0.2, d: 0.55, raio: 0.35, cor: c[1] }), t(l, 14, [c[1], c[2], "#ffffff"], { f: 6, t: 0.1, d: 0.45, g: 1, alonga: 2.2 });
  }, almaSome(i, c, l) {
    let A = o.tonsDe(i);
    for (let p of n) {
      let u = s(i, p);
      l ? o.nevoa(u, 1, { f: 1, r: 0.18, d: 0.4, cor: A[1] }) : t(u, 5, [A[1], A[2], "#e9dcff"], { f: 4, t: 0.12, d: 0.6, g: 3, raio: 0.16 });
    }
    a46(s(i, "Spine2"), A[1], l ? 0.7 : 1.1);
  }, almaLeva(i, c) {
    let l = o.tonsDe(i);
    t(s(i, "Spine2"), 8, [l[1], l[2], "#ffffff"], { f: 5, t: 0.1, dir: c, d: 0.4, g: 3, raio: 0.2 });
  }, almaRespira(i) {
    let c = o.tonsDe(i);
    t(i.osso(n[Math.floor(Math.random() * n.length)], r), 1, [c[1], c[2]], { f: 0.5, t: 0.07, d: 0.7, g: -1.4, raio: 0.2 });
  }, arcoDaAlma(i, c) {
    o.arco(i, c.arco, false, "sombra");
  }, trocaAlma(i, c) {
    let l = o.tonsDe(i), A = s(i, "Spine2").addScaledVector(t2(i.raiz.rotation.y), 0.25);
    a46(A, "#fff3df", 0.95), a46(A, l[1], 1.5), t(A, 16, [l[1], "#fff3df", l[2]], { f: 6, t: 0.11, d: 0.42, g: 2, alonga: 2 }), c === 1 ? o.poeira(i.raiz.position, 9, 2.6) : c === 2 ? o.nevoa(i.raiz.position.clone().setY(0.25), 8, { f: 1.8, r: 0.26, d: 0.6, raio: 0.45, cor: l[1] }) : e(i.raiz.position, l[1], 0.5, 1.9, 0.5, { chao: true, fino: true });
  }, harmonia(i, c) {
    let l = o.tonsDe(i);
    for (let A of ["Left", "Right"]) {
      let p = s(i, A + "Hand");
      a46(p, l[1], 0.35 + 0.15 * c), t(p, 3 + 2 * c, [l[1], l[2]], { f: 2.6, t: 0.08, d: 0.45, g: -1 });
    }
  }, bebe(i, c) {
    let l = o.tonsDe(i), A = s(i, "LeftHand");
    a46(A, l[1], 0.9), t(c, 12, [l[1], l[2], "#ffffff"], { f: 4, t: 0.1, d: 0.5, g: -1, dir: A.clone().sub(c).setLength(1) });
  }, esmagou(i, c, l) {
    t(i, l ? 14 : 7, ["#b44cff", "#e9dcff", "#ffffff"], { f: 6, t: 0.12, dir: c, d: 0.4, g: 8 }), l && a46(i, "#ffffff", 1.1);
  } };
}
var da = (a46 = 0, e = 0, t = 0) => new s0(a46, e, t), kp = da(0, 1, 0), rm = (a46, e = 0, t = 1) => Math.min(t, Math.max(e, a46)), e8 = (a46) => (a46 = rm(a46), a46 * a46 * (3 - 2 * a46)), Xp = (a46, e) => a46 + Math.random() * (e - a46), hA = /* @__PURE__ */ new Set(["fossil", "peste", "tempestade"]), ot0 = ["#4a4347", "#35302f", "#5d5457", "#2a2628", "#6b4a38"], $p = ["#e8d2a8", "#cfae7c", "#f3e6c8", "#a98a5e"], rt0 = ["#15141d", "#0e0d15", "#211f2c", "#34121b"], O7 = ["#e9f2ee", "#b9cfc8", "#8fa8a4"], o4 = ["#ffb06a", "#d67a3e", "#ffe0b8"], F7 = (a46, e, t) => "#" + new W0(a46).lerp(new W0(e), t).getHexString(), W_ = /* @__PURE__ */ new Map();
function t8(a46, e) {
  let t = a46 + e;
  if (W_.has(t)) return W_.get(t);
  let o = {};
  new W0(a46).getHSL(o);
  let r = { e: a46, claro: F7(a46, "#ffffff", 0.45), alvo: F7(a46, "#ffffff", 0.82), fundo: F7(a46, "#120a10", 0.62), par: e === "tempestade" ? "#" + new W0().setHSL((o.h + 0.115) % 1, Math.min(1, o.s), Math.min(0.72, o.l + 0.06)).getHexString() : F7(a46, "#ffffff", 0.45) };
  return r.l = [r.e, r.claro, r.alvo], r.raio = [r.e, r.par], W_.set(t, r), r;
}
var nt0 = (a46) => hA.has(a46?.nat.estilo) ? a46 : hA.has(a46?.rival?.nat.estilo) ? a46.rival : null;
function hI(a46) {
  let e = (s, i, c, l = 8, A = s) => {
    let p = new Kt(A, s, i, l);
    return p.translate(0, c, 0), p;
  }, t = N0([Y(e(0.03, 0.022, 0.1), $p[0]), Y(e(0.03, 0.022, -0.1), $p[0]), Y(e(0.044, 0.012, -0.113), $p[1]), Y(e(0.012, 0.03, 0.125), o4[1]), Y(e(52e-4, 0.16, 0.21, 5, 12e-4), "#dfe6ea")]), o = N0([Y(e(7e-3, 0.2, -0.1), "#c9ccd2"), Y(e(0.027, 0.014, -0.2), $p[1]), Y(e(0.022, 0.016, 0), "#1b1a22")]), r = N0([Y(e(0.0215, 1, 0.5), a46.e, { luz: 1, tinta: 0 })]), n = N0([Y(e(0.0262, 0.18, 0, 8), O7[1])]);
  return { corpo: t, embolo: o, soro: r, vidro: n };
}
function fI({ camera: a46, nasce: e, veu: t, luz: o, reserva: r, chapado: n, estilhaca: s, pedras: i, vapor: c, clarao: l, anel: A, racha: p, talho: u, lua: d, fx: f }) {
  let x = () => n({ opacity: 1, depthWrite: true }), M = r(new Ma(1, 0).scale(0.42, 1.5, 0.42), 90, x()), R = r(new Us(1, 0).scale(0.5, 1.4, 0.24), 70, x()), _ = { fossil: "#ffb428", peste: "#ff2438", tempestade: "#3d90ff" }, E = t8(_.fossil, "fossil"), g = da(), m = da(), b = da(), h = da(), v = (F, U) => F.osso(U, da()), S = (F, U) => F.clone().add(da().randomDirection().multiplyScalar(U)), L = (F) => da(F.x, 0, F.z).normalize(), T = (F, U, I) => M.solta(F, U, $p, { f: 5, g: 13, d: 0.75, t: 0.075, cima: 1.4, raio: 0.2, ...I }), q = (F, U, I) => R.solta(F, U, [...O7, E.claro], { f: 5, g: 13, d: 0.6, t: 0.075, cima: 1.2, raio: 0.12, ...I }), D = (F, U, I) => i(F, U, ot0, { f: 5.5, g: 14, d: 0.75, t: 0.15, cima: 1.6, raio: 0.3, ...I }), w = (F, U, I, B) => c(F, U, I, { f: 1.5, r: 0.16, d: 0.8, abre: 0.8, sobe: 0.6, atrito: 2.6, cor: rt0, raio: 0.16, ...B }), C = (F, U, I) => f.raio(F, U, { cores: E.raio, miolo: E.alvo, larg: 0.055, dur: 0.16, torto: 0.22, ...I }), z = (F, U, I) => (F.osso(U + "ForeArm", g), F.osso(U + "Hand", m), da().copy(g).lerp(m, I * 1.18)), P = {};
  return { trio: hA, tonsAgora: () => E, tingeTrio(F) {
    let U = E, I = nt0(F);
    return I && (E = t8(I.b.visual.energia || _[I.nat.estilo], I.nat.estilo)), U;
  }, retingeTrio(F) {
    E = F;
  }, lascas: T, fumo: w, cacosDeVidro: q, luasDoTrio(F) {
    let U = E;
    return P[F + U.e] ??= F === "fossil" ? [d(2.4, 0.5, "#3a302c", U.e, { dentes: 0.42, fora: "#e8d2a8" }), d(2.1, 0.13, "#5a463a", U.claro)] : F === "peste" ? [d(2.85, 0.2, "#1d1216", U.e, { dentes: 0.3, fora: "#f0dfc0" }), d(2.5, 0.05, U.fundo, U.claro)] : [d(2.55, 0.26, "#141a3a", U.e, { dentes: 0.6, fora: U.alvo }), d(2.25, 0.08, U.fundo, U.par, { dentes: 0.5 })];
  }, quentesDoTrio: () => [E.e, E.claro, E.alvo, E.fundo], impactoDoTrio(F, U, I, B) {
    let V = I ? 1.7 : 1;
    if (B === "fossil") D(F, 6 * V, { dir: U, t: 0.13, cima: 0.6 }), T(F, 4 * V, { dir: U, f: 6 }), I && f.anel(F, $p[0], 0.2, 1.3, 0.3, { fino: true, perto: 0.9 });
    else if (B === "peste") {
      for (let G of I ? [0, 1, 2] : [0, 1]) u(F.clone().add(da(0, (G - 1) * 0.13, 0)), U, I ? 1.4 : 1, E.e);
      s(F, 7 * V, [E.e, E.fundo, E.claro], { f: 4.6, t: 0.11, dir: U, d: 0.6, g: 11, alonga: 0.9 }), w(F, U, I ? 4 : 2, { f: 1.8, r: 0.12, d: 0.45 });
    } else {
      for (let G = 0; G < 2 + V * 1.5; G++) C(F, F.clone().addScaledVector(U.clone().multiplyScalar(0.55).add(da().randomDirection()).normalize(), Xp(0.45, 1) * (I ? 1.35 : 1)), { larg: I ? 0.07 : 0.045, dur: I ? 0.22 : 0.15 });
      s(F, 8 * V, [...o4, E.alvo], { f: 8, t: 0.08, dir: U, d: 0.4, g: 9, alonga: 2 });
    }
  }, pancadaDoTrio(F, U, I) {
    if (I === "fossil") D(da(F.x, 0.15, F.z), 12, { f: 6.5, cima: 2.6, t: 0.17 }), T(da(F.x, 0.15, F.z), 7, { f: 5.5, cima: 2.4 }), f.poeira(F, 14, 4.6);
    else if (I === "peste") w(da(F.x, 0.2, F.z), kp, 5, { f: 1.6, raio: 0.5, r: 0.2 }), s(da(F.x, 0.1, F.z), 10, [E.e, E.fundo], { f: 4, g: 9, t: 0.11, d: 0.6, cima: 1.8, raio: 0.3 });
    else for (let B = 0; B < 7; B++) {
      let V = (B + Math.random() * 0.7) * 0.9, G = U * Xp(0.8, 1.2);
      C(da(F.x, 0.06, F.z), da(F.x + Math.cos(V) * G, 0.06, F.z + Math.sin(V) * G), { larg: 0.075, dur: 0.28, ramos: 1, chao: true });
    }
  }, impeto(F, U, I) {
    let B = v(F, "Spine2");
    s(B, 4 + U, E.l, { f: 2.6, g: -3, t: 0.09, d: 0.5, raio: 0.45 }), f.poeira(F.raiz.position, 5, 2.2), I && (l(B, E.e, 1.3), A(F.raiz.position, E.e, 0.5, 2.7, 0.5, { chao: true }), p(da(F.raiz.position.x, 0, F.raiz.position.z), 1.5, E.e), D(da(F.raiz.position.x, 0.1, F.raiz.position.z), 9, { f: 3.4, cima: 3, raio: 0.8, t: 0.12 }));
  }, fossiliza(F, U, I) {
    !I || U <= 0 || (Math.random() < 0.05 + 0.16 * U && s(S(v(F, Math.random() < 0.5 ? "Spine2" : Math.random() < 0.5 ? "LeftForeArm" : "RightForeArm"), 0.3), 1, E.l, { f: 0.6, g: -2.4, t: 0.05 + 0.03 * U, d: 0.7, raio: 0.1 }), U > 0.6 && Math.random() < 0.09 && f.poeira(S(F.raiz.position, 0.5).setY(0), 1, 1.2));
  }, pata(F, U, I = false) {
    let B = da(F.x, 0.08, F.z);
    s(B, I ? 7 : 4, ["#a8957f", "#8a7a6a", "#c2ad93"], { f: 4, g: 3, t: 0.17, d: 0.55, cima: 1.2, dir: U, raio: 0.2 }), D(B, I ? 3 : 1, { f: 4, dir: U, t: 0.1, cima: 1.8 }), I && p(da(F.x, 0, F.z), 0.75, E.e);
  }, manada(F) {
    let U = F.investe, I = U.dir, B = da(I.z, 0, -I.x), V = I.clone().negate(), G = new Te(), H = [];
    for (let X of [1, -1]) for (let J = 0; J < 3; J++) {
      let n0 = new ue(), g0 = 0.42 + J * 0.62, a0 = 1.35 - J * 0.62, p0 = X * (0.42 + J * 0.34), Q = 1.05 - J * 0.22;
      n0.setAttribute("position", new Z0([p0, 0.05, a0, p0 + X * 0.2, 0.05, a0 - 0.55, p0 + X * 0.34 * g0, Q, a0 - 0.95, p0, 0.05, a0, p0 + X * 0.34 * g0, Q, a0 - 0.95, p0 - X * 0.05, Q * 0.5, a0 - 0.42], 3)), n0.setAttribute("color", new Z0([1, 1, 1, 0.9, 1, 1, 1, 0.35, 1, 1, 1, 0, 1, 1, 1, 0.9, 1, 1, 1, 0, 1, 1, 1, 0.55], 4));
      let r0 = new k0(n0, o({ vertexColors: true, color: J === 1 ? E.claro : E.e }));
      r0.userData.proprio = true, r0.renderOrder = 4, G.add(r0), H.push(r0);
    }
    let N = E, k = 0, K = 0, W = 1;
    e(G, 1.5, (X, J) => {
      let n0 = E;
      E = N, $(X, J), E = n0;
    });
    function $(X, J) {
      let n0 = F.investe === U && !U.alvo;
      n0 || (W = Math.max(0, W - J * 7)), G.visible = W > 0, G.position.set(F.p.x, F.p.y, F.p.z), G.rotation.y = Math.atan2(I.x, I.z);
      let g0 = X * 1.5, a0 = Math.min(1, g0 / 0.12);
      G.scale.set(a0, a0, 0.75 + 0.25 * a0);
      for (let p0 of H) p0.material.opacity = W * (0.5 + 0.3 * Math.sin(g0 * 48 + H.indexOf(p0) * 1.9));
      if (!(!J || !n0)) {
        if (k -= J, K += J, k <= 0) {
          k = 0.022;
          for (let p0 of [1, -1]) {
            let Q = F.p.clone().addScaledVector(B, p0 * Xp(0.5, 1.1)).setY(0.12);
            s(Q, 3, ["#a8957f", "#7d6d60", "#c2ad93"], { f: 4.4, g: 1.6, t: 0.24, d: 0.7, cima: 2.4, dir: V, raio: 0.3 }), D(Q, 1, { f: 6, dir: B.clone().multiplyScalar(p0).addScaledVector(V, 0.6), t: 0.14, cima: 2.6 });
          }
          s(F.p.clone().add(S(da(0, 1.2, 0), 0.6)), 1, E.l, { f: 3, g: 0, t: 0.1, dir: V, alonga: 3, d: 0.3 });
        }
        K > 0.09 && (K = 0, p(da(F.p.x, 0, F.p.z).addScaledVector(I, 0.6), 0.95, E.e));
      }
    }
  }, chifre(F, U, I) {
    l(F, E.e, 1.6 + 0.6 * I), l(F, "#ffffff", 0.7), A(F, E.e, 0.3, 1.7 + 0.5 * I, 0.4), A(F, $p[0], 0.2, 1.3, 0.3, { fino: true }), T(F, 14, { dir: U, f: 9 }), D(F, 10 + 8 * I, { dir: U, f: 9, cima: 1 }), s(F, 16, E.l, { f: 10, t: 0.17, dir: U, alonga: 2.4, d: 0.45, g: 4 });
  }, extincao(F) {
    let U = da(F.x, 0, F.z);
    f.cratera(U, 2.3, E.e), A(U, E.e, 0.4, 3.1, 0.5, { chao: true }), A(U, $p[0], 0.3, 2.3, 0.4, { chao: true, lados: 8 }), p(U, 2.4, E.e), D(U.clone().setY(0.2), 26, { f: 8, cima: 3, t: 0.19 }), T(U.clone().setY(0.2), 14, { f: 7, cima: 2.8 }), f.poeira(U, 26, 6);
    for (let I = 0; I < 9; I++) {
      let B = I * 0.698, V = da(U.x + Math.sin(B) * 1.35, 0.1, U.z + Math.cos(B) * 1.35);
      D(V, 2, { f: 4.5, dir: da(Math.sin(B), 1.2, Math.cos(B)).normalize(), firme: 0.75, t: 0.2 });
    }
  }, disparada(F, U) {
    for (let I of ["LeftHand", "RightHand", "LeftToeBase", "RightToeBase"]) {
      let B = v(F, I);
      B.y < 0.5 && (B.y = 0.08, s(B, 2, ["#a8957f", "#8a7a6a", "#c2ad93"], { f: 3.4, g: 2, t: 0.2, d: 0.6, cima: 1, dir: U, raio: 0.2 }));
    }
    Math.random() < 0.5 && D(v(F, "Hips").setY(0.1), 1, { f: 4, dir: U, t: 0.1 });
  }, infecta(F, U, I, B) {
    let V = U || v(F, "Spine2");
    if (s(V, 6 + 2 * I, [E.e, E.fundo, E.claro], { f: 3.2, g: 8, t: 0.1, d: 0.6, raio: 0.12, cima: 0.8 }), A(v(F, "Spine2"), E.e, 0.95, 0.35, 0.3, { fino: true }), !B) return;
    let G = v(F, "Spine2");
    w(G, kp, 6, { f: 1.2, raio: 0.4 }), l(G, E.e, 1), A(F.raiz.position, E.fundo, 1.6, 0.5, 0.5, { chao: true });
  }, febre(F, U, I) {
    if (!I || Math.random() > (0.5 + U) * 1.5 * I) return;
    let B = S(v(F, Math.random() < 0.6 ? "Spine2" : "Head"), 0.3);
    w(B, kp, 1, { f: 0.35, r: 0.07 + 0.015 * U, d: 0.8 }), s(B, 1, [E.e, E.fundo], { f: 0.6, g: 5, t: 0.07, d: 0.5, raio: 0.15, cima: 0.1 });
  }, espasmo(F, U) {
    let I = v(F, "Spine2");
    s(I, 3 + U, [E.e, E.fundo], { f: 1.8, g: 9, t: 0.09, d: 0.5, raio: 0.25, cima: 0.3 });
  }, reagente(F, U) {
    s(F, 20, [E.e, E.claro, E.fundo], { f: 7.5, g: 10, t: 0.14, d: 0.6, dir: U, alonga: 1.4, cima: 0.6 }), w(F, U, 5, { f: 2.6, r: 0.16, d: 0.55, abre: 0.6 }), A(F, E.e, 0.15, 1.1, 0.3);
  }, esmagaFrasco(F, U) {
    q(F, 16, { f: 4.6, cima: 1.6 }), s(F, 22, [E.e, E.claro, E.fundo], { f: 5.5, g: 9, t: 0.13, d: 0.6, cima: 1, dir: U, raio: 0.1 }), w(F, U, 9, { f: 3, r: 0.13, d: 0.55, abre: 0.7, raio: 0.25 }), l(F, E.e, 1.3), l(F, "#ffffff", 0.5);
  }, destilado(F, U, I) {
    let B = F.clone(), V = da(), G = da(), H = E, N = Array.from({ length: I }, () => ({ v: da().randomDirection().multiplyScalar(Xp(0.5, 1.2)), t: Math.random() * 0.3 }));
    e(new Te(), 0.6, (k, K) => {
      if (!K) return;
      let W = E;
      E = H, U(V);
      for (let $ of N) {
        let X = e8((k - $.t) / 0.65);
        X <= 0 || X >= 1 || (G.lerpVectors(B, V, X).addScaledVector($.v, Math.sin(X * Math.PI)), s(G, 1, [E.e, E.claro], { f: 0.2, g: 0.6, t: 0.11, d: 0.22, raio: 0.02 }));
      }
      E = W;
    }, () => {
      U(V), l(V, H.e, 0.8);
    });
  }, consulta(F, U, I, B, V) {
    let H = E, N = ga(E.e, { topo: 9 }), k = ga(E.e, { topo: 9 }), K = ga(E.e, { topo: 9 }), W = new Te(), $ = f.bandoDeCorvos(18, N), X = da(B.z, 0, -B.x), J = hI(E), n0 = Zo(k, { dupla: false }), g0 = zr(k, 0.012), a0 = new it({ color: O7[0], transparent: true, opacity: 0.28, depthWrite: false }), p0 = Zo(K, { dupla: false }), Q = U.clone(), r0 = I(), o0 = da(), c0 = da(), l0 = F.chega;
    N.uBanho.value = 0.3, k.uBanho.value = 0.3, K.uBanho.value = 0.9, W.add($.g);
    let y0 = Array.from({ length: F.n }, (he, ve) => {
      let J0 = new Te(), Pe = new k0(J.embolo, n0), Se = new k0(J.soro, p0), re = F.n > 1 ? (ve % 2 ? 1 : -1) * (F.n % 2 && ve === F.n - 1 ? 0 : 0.42 + 0.36 * Math.floor(ve / 2)) : 0;
      return J0.add(new k0(J.corpo, n0), new k0(J.corpo, g0), Pe, Se, new k0(J.vidro, a0)), J0.visible = false, J0.traverse((M0) => {
        M0.isMesh && (M0.userData.proprio = true);
      }), W.add(J0), { s: J0, e: Pe, r: Se, ang: re, ao: (ve % 3 - 1) * 0.16, cheia: 0, p: da() };
    }), U0 = 0, Y0 = 0, x0 = 0, le = 0;
    e(W, 4, (he, ve) => {
      let J0 = E;
      E = H, x0 += ve;
      let Pe = F.t, Se = V(), re = F.largou || !Se;
      (!re || !Y0) && r0.lerp(I(), ve ? 1 - Math.exp(-18 * ve) : 1), re && (Y0 = Math.min(1, Y0 + ve / 0.6), U0 = e8((Y0 - 0.35) / 0.65));
      let M0 = rm(Pe / l0), i0 = F.pego ? rm((Pe - l0) / 14) : 0;
      for (let P0 = 0; P0 < 18; P0++) {
        let xe = P0 / 18, pe = rm(M0 * 1.25 - 0.25 * xe), Le = xe * Math.PI * 2 * 3 + x0 * (F.pego ? 6.5 : 9), ze = F.pego ? 0.5 + 0.75 * i0 + 0.22 * Math.sin(P0 * 2.4) : 0.16 + 0.62 * Math.sin(pe * Math.PI);
        F.pego ? o0.set(r0.x + Math.sin(Le) * ze, Math.max(0.15, r0.y - 0.85 + 0.7 * (P0 % 4) / 3 * i0 + 0.12 * Math.sin(x0 * 5 + P0)), r0.z + Math.cos(Le) * ze) : o0.lerpVectors(Q, r0, pe).addScaledVector(X, Math.cos(Le) * ze).add(m.set(0, Math.sin(Le) * ze * 0.7, 0)), Y0 && o0.addScaledVector(m.set(Math.sin(Le), 0.7 + 0.5 * xe, Math.cos(Le)), 5 * Y0 * (0.7 + 0.6 * xe)), $.poe(P0, o0, F.pego || Y0 ? Le + Math.PI / 2 : Math.atan2(B.x, B.z), (0.5 + 0.22 * Math.abs(Math.sin(P0 * 3.7))) * rm(Pe / 5 - xe * 0.8) * (1 - U0), x0 * 5 + P0 * 0.37, F.pego ? -0.5 : 0.4 * Math.cos(Le), Y0 ? -0.4 : 0.05), ve && !Y0 && Math.random() < 0.12 && s(o0, 1, [E.e, E.fundo], { f: 0.5, g: 2, t: 0.055, d: 0.35, raio: 0.05 });
      }
      if ($.pronto(), N.uSome.value = U0, y0.forEach((P0, xe) => {
        let pe = l0 + F.monta + xe * F.ritmo, Le = F.pego ? e8((Pe - pe + 15) / 9) : 0;
        if (Le <= 0 || Y0 > 0) {
          P0.s.visible && F.estourou && (q(P0.p, 9, { f: 5 }), s(P0.p, 8, [E.e, E.claro], { f: 5.5, g: 8, t: 0.12, d: 0.5 })), P0.s.visible = false;
          return;
        }
        let ze = rm((Pe - pe + 3) / 3), w0 = e8((Pe - pe + 8) / 5) * (1 - ze), D0 = Pe - pe, X0 = 1.9 + 0.35 * w0 - 1.02 * ze * ze + 0.9 * (1 - Le) + (D0 > 0 ? 0.05 * Math.exp(-D0 * 0.2) * Math.sin(D0 * 1.6) : 0);
        c0.set(0, Math.cos(P0.ang), 0).addScaledVector(X, Math.sin(P0.ang)).addScaledVector(B, P0.ao), c0.normalize(), P0.p.copy(r0).addScaledVector(c0, X0), P0.s.visible = true, P0.s.position.copy(P0.p), P0.s.quaternion.setFromUnitVectors(kp, m.copy(c0).negate()), P0.s.scale.setScalar(2.9 * Le), P0.cheia = e8(D0 / 11);
        let L0 = Math.max(4e-3, 0.176 * P0.cheia);
        P0.r.position.y = 0.088 - L0, P0.r.scale.y = L0, P0.e.position.y = 0.088 - L0 - 4e-3, ve && D0 > 0 && D0 < 9 && s(S(r0, 0.12), 1, [E.e, E.fundo], { f: 2, g: 6, t: 0.08, d: 0.4, raio: 0.08, dir: c0.clone() });
      }), K.uBanho.value = 0.75 + 0.25 * Math.sin(x0 * 14), le -= ve, ve && le <= 0 && !Y0) if (le = 0.05, F.pego) {
        let P0 = Math.random() * 6.28;
        w(da(r0.x + Math.sin(P0) * 0.8, 0.15, r0.z + Math.cos(P0) * 0.8), kp, 1, { f: 1.6, r: 0.12, d: 0.6, abre: 0.4, sobe: 1.6 });
      } else w(o0, B, 1, { f: 1, r: 0.14, d: 0.4 });
      W.visible = Y0 < 1, E = J0;
    });
  }, estouraFebre(F, U) {
    let I = da(F.x, F.y + 1.05, F.z), B = 1 + U;
    l(I, E.e, 1.5 * B), l(I, "#ffffff", 0.6 * B), A(I, E.alvo, 0.2, 0.7 * B, 0.26, { fino: true, lados: 40 }), A(da(F.x, 0, F.z), E.e, 0.4, 1.3 * B, 0.42, { chao: true, lados: 40, fino: true }), s(I, 26 * B, [E.e, E.claro, E.fundo], { f: 9, g: 8, t: 0.18, d: 0.6, alonga: 1.6, raio: 0.25 });
    for (let V = 0; V < 8; V++) h.set(Math.sin(V * 0.785), Xp(0, 0.6), Math.cos(V * 0.785)), w(I, h, 2, { f: 3.6, r: 0.14, d: 0.6, abre: 0.4, raio: 0.2 });
    p(da(F.x, 0, F.z), 1.3 * B, E.e), s(I, 10 * B, [E.e, E.fundo], { f: 5, g: 12, t: 0.24, d: 0.8, cima: 2.4, raio: 0.3 });
  }, seringa(F, U, I, B) {
    let V = ga(E.e, { topo: 9 }), G = ga(E.e, { topo: 9 }), H = new Te(), { corpo: N, embolo: k, soro: K, vidro: W } = hI(E), $ = Zo(V, { dupla: false }), X = new k0(N, zr(V, 8e-3)), J = new k0(W, new it({ color: O7[0], transparent: true, opacity: 0.26, depthWrite: false })), n0 = new k0(k, $), g0 = new k0(K, Zo(G, { dupla: false }));
    G.uBanho.value = 0.8, H.add(new k0(N, $), X, g0, n0, J), H.scale.setScalar(1.45);
    let a0 = new Re(), p0 = da();
    e(H, U, () => {
      let Q = v(F, "LeftHand"), r0 = v(F, "LeftForeArm"), o0 = I();
      p0.copy(o0 || Q).sub(o0 ? Q : r0).normalize(), a0.setFromUnitVectors(kp, p0), H.quaternion.slerp(a0, 0.55), H.position.copy(Q).addScaledVector(p0, 0.08);
      let c0 = B();
      g0.position.y = 0.088 - 0.176 * c0, g0.scale.y = Math.max(1e-3, 0.176 * c0), n0.position.y = 0.088 - 0.176 * c0 - 4e-3;
    });
  }, dose(F, U) {
    let I = v(U, "Neck");
    s(S(I, 0.1), 1, [E.e, E.fundo], { f: 1.2, g: 2, t: 0.07, d: 0.45, raio: 0.1 }), s(S(v(U, "Spine2"), 0.2), 1, [E.e, E.fundo], { f: 1, g: -2, t: 0.08, d: 0.5, raio: 0.25 });
  }, bico(F, U, I = 3) {
    w(da(F.x, F.y + 0.85, F.z), U, I * 2, { f: 1.5, r: 0.17, d: 0.55, raio: 0.7, sobe: 0.7 }), s(da(F.x, F.y + 0.9, F.z), 2, [E.e, E.claro], { f: 1.8, g: -1, t: 0.06, d: 0.5, raio: 0.6, dir: U });
  }, refazBico(F) {
    let U = v(F, "Spine2");
    w(U, kp, 7, { f: 2, raio: 0.4, r: 0.2, d: 0.6 }), s(U, 14, E.l, { f: 5, g: 1, t: 0.08, d: 0.4, raio: 0.4 }), A(U, E.e, 1.2, 0.3, 0.26, { fino: true });
  }, clinica(F, U, I) {
    U && (Math.random() < 1.6 * U * (1 + 3 * I) && w(v(F, Math.random() < 0.5 ? "LeftFrasco" : "RightFrasco"), kp, 1, { f: 0.2, r: 0.05 + 0.03 * I, d: 0.7 }), I > 0.2 && Math.random() < 5 * U * I && s(S(v(F, "Head").add(da(0, 0.1, 0)), 0.12), 1, E.l, { f: 0.4, g: -1, t: 0.04, d: 0.4, raio: 0.05 }));
  }, garras(F, U) {
    let I = v(F, "RightHand").addScaledVector(U, 0.3);
    s(I, 2, [E.e, E.claro], { f: 1.4, g: 4, t: 0.07, d: 0.35, raio: 0.14, alonga: 1.4 });
  }, arcoDaBobina: C, capacita(F, U) {
    for (let B of ["Left", "Right"]) for (let V = 0; V < U; V++) {
      let G = z(F, B, 0.85 - 0.3 * V);
      C(G, S(G, 0.34), { larg: 0.05, dur: 0.2 }), s(G, 3, [E.alvo, ...o4], { f: 3.4, g: 5, t: 0.06, d: 0.35, alonga: 1.6 });
    }
    if (U < 3) return;
    let I = v(F, "Gerador");
    l(I, E.par, 1.2), A(I, E.e, 0.2, 1.3, 0.36);
    for (let B of ["Left", "Right"]) C(I, z(F, B, 1), { larg: 0.09, dur: 0.3, ramos: 1 });
    A(F.raiz.position, E.e, 0.4, 2.1, 0.45, { chao: true });
  }, bobinas(F, U, I) {
    if (I) {
      if (Math.random() < (0.4 + 3.2 * U) * I) {
        let B = Math.random() < 0.5 ? "Left" : "Right", V = Math.floor(Math.random() * Math.max(1, U)), G = z(F, B, 0.85 - 0.3 * V);
        C(S(G, 0.08), S(G, 0.26), { larg: 0.024 + 8e-3 * U, dur: 0.12 });
      }
      if (U > 2 && Math.random() < 5 * I) {
        let B = Math.random() < 0.5 ? "Left" : "Right";
        f.raio(z(F, B, 0.2), z(F, B, 1.08), { cores: [E.par, E.claro], miolo: E.alvo, larg: 0.038, dur: 0.14, torto: 0.3 });
      }
      if (U > 2 && Math.random() < 2.4 * I) {
        let B = v(F, "Gerador");
        C(S(B, 0.12), S(B, 0.36), { larg: 0.034, dur: 0.14 });
      }
    }
  }, escorva(F, U) {
    let I = v(F, "Gerador"), B = z(F, "Right", 1.05);
    C(I, B, { larg: 0.05 + 0.015 * U, dur: 0.18, ramos: U > 1 ? 1 : 0 }), A(B, E.e, 0.7, 0.12, 0.16, { fino: true });
  }, corre(F, U) {
    let I = da(F.raiz.position.x, 0.06, F.raiz.position.z);
    C(S(I, 0.3).setY(0.06), S(I, 0.9).setY(0.06), { larg: 0.05, dur: 0.2, chao: true }), s(v(F, "Hips"), 2, [E.e, E.par, ...o4], { f: 1.6, g: 1, d: 0.34, t: 0.09, raio: 0.4 }), U && Math.random() < 0.6 && C(z(F, "Right", 1), S(z(F, "Right", 0.2), 0.3), { larg: 0.05, dur: 0.14 });
  }, curto(F, U, I, B, V) {
    l(U, E.e, 0.9 + 0.45 * B), l(U, "#ffffff", 0.4 + 0.2 * B), A(U, E.e, 0.2, 1 + 0.4 * B, 0.32), B && A(U, E.par, 0.15, 0.8 + 0.35 * B, 0.26, { fino: true, lados: 8 });
    for (let G = 0; G < 2 + 2 * B; G++) C(U, U.clone().addScaledVector(I.clone().multiplyScalar(1.1).add(da().randomDirection().multiplyScalar(0.7)).normalize(), Xp(0.8, 1.2) * (1 + 0.45 * B)), { larg: 0.05 + 0.018 * B, dur: 0.24, ramos: B > 1 ? 1 : 0 });
    if (s(U, 10 + 8 * B, [E.alvo, E.claro, ...o4], { f: 9 + B, t: 0.1, dir: I, d: 0.42, g: 7, alonga: 2 }), B > 1) for (let G of ["Left", "Right"]) C(z(F, G, 0.2), z(F, G, 1), { larg: 0.06, dur: 0.24 });
    if (B > 2) {
      f.escurece(0.34, 0.16);
      let G = v(F, "Gerador");
      l(G, E.par, 1.5), C(G, U, { larg: 0.12, dur: 0.3, ramos: 2 }), V && C(U, da(U.x + I.x * 3.4, Xp(0.2, 0.9), U.z + I.z * 3.4), { larg: 0.14, dur: 0.3, ramos: 3 }), p(da(U.x, 0, U.z), 1.5, E.e);
    }
  }, suprema(F, U, I, B) {
    f.escurece(0.4, 0.2), l(I, E.par, 2), l(I, "#ffffff", 0.9), A(I, E.e, 0.2, 1.9, 0.4);
    for (let V of ["Head", "Hips", "LeftArm", "RightArm", "LeftLeg", "RightLeg"]) C(I, v(U, V), { larg: 0.075, dur: 0.28, ramos: 1 });
    for (let V = 0; V < 4; V++) C(I, I.clone().addScaledVector(B, Xp(1.4, 2.6)).add(da().randomDirection().multiplyScalar(0.7)), { larg: 0.07, dur: 0.24 });
    s(I, 26, [E.alvo, E.claro, ...o4], { f: 10, t: 0.12, dir: B, d: 0.5, g: 6, alonga: 2 });
  }, prende_(F, U) {
    C(z(F, "Left", 1), S(v(U, "Spine2"), 0.3), { larg: 0.04, dur: 0.12 }), Math.random() < 0.5 && C(S(v(U, "Spine2"), 0.3), S(v(U, "Spine"), 0.4), { larg: 0.03, dur: 0.12 });
  }, intercepta(F, U, I) {
    l(F, E.alvo, 1.1), A(F, E.e, 0.2, 1.3, 0.3);
    for (let B = 0; B < 3; B++) C(F, S(v(I, ["RightForeArm", "Spine2", "LeftForeArm"][B]), 0.12), { larg: 0.06, dur: 0.24, ramos: 1 });
    s(F, 12, [E.alvo, ...o4], { f: 7, dir: U, t: 0.09, d: 0.35, alonga: 2 });
  } };
}
