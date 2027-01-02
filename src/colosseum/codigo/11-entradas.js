var Et = (a46 = 0, e = 0, t = 0) => new s0(a46, e, t);
var E00 = (a46) => Math.min(1, Math.max(0, a46)), I5 = (a46) => (a46 = E00(a46), a46 * a46 * (3 - 2 * a46)), ZF = "#0c0e18", c7 = new W0("#ffffff"), B5 = (a46, e) => (a46.onBeforeCompile = (t) => {
  t.uniforms.uK = e, t.vertexShader = `attribute float cresce;varying float vCresce;
` + t.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
vCresce=cresce;`), t.fragmentShader = `uniform float uK;varying float vCresce;
` + t.fragmentShader.replace("void main() {", `void main() {
if(vCresce>uK)discard;`);
}, a46.customProgramCacheKey = () => "brota", a46), T00 = (a46, e, [t, o, r] = [1.35, 1, 0.68]) => {
  let n = a46.attributes.position, s = new Float32Array(n.count * 3), i = new Float32Array(n.count * 3), c = Et(), l = Et(), A = Et(), p = new W0();
  for (let u = 0; u < n.count; u += 3) {
    c.fromBufferAttribute(n, u), l.fromBufferAttribute(n, u + 1).sub(c), A.fromBufferAttribute(n, u + 2).sub(c), l.cross(A).normalize(), p.set(e).multiplyScalar((l.y > 0.3 ? t : l.y > -0.35 ? o : r) * (0.9 + u * 7 % 5 * 0.05));
    for (let d = 0; d < 3; d++) p.toArray(s, (u + d) * 3), l.toArray(i, (u + d) * 3);
  }
  return a46.setAttribute("color", new et(s, 3)), a46.setAttribute("normal", new et(i, 3)), a46;
}, t_ = (a46, e) => {
  for (let t of Object.keys(a46.attributes)) e.includes(t) || a46.deleteAttribute(t);
  return a46;
}, q00 = /* @__PURE__ */ (() => {
  let a46;
  return () => {
    if (a46) return a46;
    let e = (h) => h.map(([v, S, L]) => Et(-v, S, L)), t = [[0.16, -0.3, 0.72], [0.36, 0.1, 0.88], [0.68, 0.62, 0.8], [0.77, 1.18, 0.74], [0.6, 1.72, 0.83], [0.24, 2.14, 0.96], [-0.1, 2.42, 1]], o = [[0.14, -0.3, 0.82], [0.4, 0.14, 0.98], [0.66, 0.72, 0.86], [0.74, 1.26, 0.78], [0.52, 1.82, 0.9], [0.14, 2.16, 1.06], [-0.2, 2.34, 1.02]], r = [[t.map((h) => Et(...h)), [0.12, 0.115, 0.1, 0.09, 0.075, 0.05, 6e-3], "#5d4637", 0, 0.8], [e(o), [0.125, 0.115, 0.1, 0.085, 0.07, 0.045, 6e-3], "#54402f", 0, 0.86], [[Et(0.02, -0.3, 0.9), Et(0.09, 0.32, 1.04), Et(-0.1, 0.86, 1.1), Et(0.1, 1.42, 1.09), Et(-0.05, 1.88, 1.05), Et(0.05, 2.12, 1)], [0.105, 0.095, 0.08, 0.066, 0.045, 6e-3], "#6a5140", 0, 0.72], [[Et(0.66, 0.6, 0.82), Et(0.26, 0.86, 1.06), Et(-0.2, 1.02, 1.14), Et(-0.73, 1.24, 0.82)], [0.05, 0.052, 0.046, 0.016], "#4c392e", 0.36, 0.78], [[Et(-0.64, 0.62, 0.86), Et(-0.24, 0.72, 1.12), Et(0.24, 0.62, 1.1), Et(0.6, 0.42, 0.9)], [0.048, 0.05, 0.04, 0.012], "#60493a", 0.34, 0.7], [[Et(0.77, 1.16, 0.77), Et(0.3, 1.24, 1.12), Et(-0.16, 1.52, 1.1), Et(-0.62, 1.74, 0.84)], [0.046, 0.048, 0.042, 0.014], "#513c30", 0.5, 0.92], [[Et(-0.74, 1.24, 0.8), Et(-0.28, 1.36, 1.13), Et(0.2, 1.68, 1.08), Et(0.52, 1.84, 0.86)], [0.042, 0.044, 0.038, 0.012], "#6a5140", 0.54, 0.96]], n = (h, v, S, L) => {
      let T = new rn(v), q = T.getPoints(28), D = h.attributes.position, w = new Float32Array(D.count), C = Et();
      for (let z = 0; z < D.count; z++) {
        C.fromBufferAttribute(D, z);
        let P = 0, F = 9;
        q.forEach((U, I) => {
          let B = U.distanceToSquared(C);
          B < F && (F = B, P = I);
        }), w[z] = S + (L - S) * P / 28;
      }
      return h.setAttribute("cresce", new et(w, 1)), h;
    }, s = [], i = [], c = [];
    for (let [h, v, S, L, T] of r) {
      s.push(t_(n(T00(B0(h, v, { liso: 2, n: 6 }), S), h, L, T), ["position", "normal", "color", "cresce"])), i.push(t_(n(B0(h, v.map((D) => D + 0.026), { liso: 2, n: 6 }), h, L, T), ["position", "cresce"]));
      let q = h.map((D, w) => D.clone().add(Et(0, 0, v[w] * 0.72)));
      v[0] > 0.09 && c.push(t_(n(B0(q, v.map((D) => D * 0.34), { liso: 2, n: 4 }), q, L, T), ["position", "cresce"]));
    }
    let l = [[0.73, 1.42, 0.8, 1.1, 0.3], [-0.7, 1.5, 0.86, -1.2, 0.26], [-0.12, 2.38, 1.02, -0.5, 0.28], [0.12, 2.3, 1.06, 0.4, 0.24], [0.62, 0.5, 0.9, 1.9, 0.22], [-0.66, 0.8, 0.92, -1.8, 0.24], [0.02, 1.6, 1.16, 0.2, 0.16]], A = [], p = [], u = [], d = new W0();
    l.forEach(([h, v, S, L, T], q) => {
      let D = G3(T, T * 0.3), w = Math.cos(L), C = Math.sin(L), z = ([P, F], U = 0) => [h + P * w + F * C, v - P * C + F * w, S + U + F * 0.25];
      for (let P = 0; P < D.length; P++) {
        A.push(...z([0, T * 0.45], 0.05), ...z(D[P]), ...z(D[(P + 1) % D.length])), d.set(P < D.length / 2 ? "#8fbf4f" : "#6a9440");
        for (let F = 0; F < 3; F++) p.push(d.r, d.g, d.b), u.push(0.62 + q * 0.05);
      }
    });
    let f = new ue();
    f.setAttribute("position", new Z0(A, 3)), f.setAttribute("color", new Z0(p, 3)), f.setAttribute("normal", new Z0(A.map((h, v) => [0, 0.55, 0.83][v % 3]), 3)), f.setAttribute("cresce", new Z0(u, 1));
    let x = 7, M = 4, R = [0.2, 0.56, 0.7, 0.72, 0.6, 0.36, 0.04], _ = (h, v) => {
      let S = 0.12 + h * 0.36, L = (v / M * 2 - 1) * R[h];
      return Et(L, S, 1 - L * L * 0.42 + (h + v) % 2 * 0.03);
    }, E = [], g = [], m = [];
    for (let h = 0; h < x - 1; h++) for (let v = 0; v < M; v++) {
      let S = [_(h, v), _(h, v + 1), _(h + 1, v + 1), _(h + 1, v)];
      for (let L of (h + v) % 2 ? [[0, 1, 2], [0, 2, 3]] : [[0, 1, 3], [1, 2, 3]]) {
        let T = 0.45 + (h * 5 + v * 3 + L[1]) % 4 * 0.2;
        for (let q of L) E.push(S[q].x, S[q].y, S[q].z), g.push(T, T, T), m.push(0.45 + h * 0.09);
      }
    }
    let b = new ue();
    return b.setAttribute("position", new Z0(E, 3)), b.setAttribute("color", new Z0(g, 3)), b.setAttribute("cresce", new Z0(m, 1)), a46 = { pele: bi(s), traco: bi(i), seiva: bi(c), folhas: f, filme: b };
  };
})();
function JF(a46, e) {
  let t = Et(), o = Et(), r = Et(), n = ["#6a5140", "#8a6a4c", "#4c392e"], s = ["#8fbf4f", "#6f9a45"], i = [e.acido, e.bile, e.lodo], c = (g) => new it({ transparent: true, depthWrite: false, side: Tt, forceSinglePass: true, blending: Wr, fog: false, ...g });
  function l(g) {
    let m = q00(), b = new Te(), h = { value: 0 }, v = g.cor.energia.value, S = B5(new Er({ vertexColors: true, emissive: "#2a1608", emissiveIntensity: 0.5, side: Tt }), h), L = B5(new Er({ vertexColors: true, emissive: "#1d2a0c", side: Tt }), h), T = B5(new it({ color: ZF, side: Pt, fog: false }), h), q = B5(new it({ color: v, fog: false }), h), D = B5(c({ color: v, vertexColors: true, opacity: 0 }), h), w = [new k0(m.pele, S), new k0(m.traco, T), new k0(m.seiva, q), new k0(m.folhas, L), new k0(m.filme, D)];
    w[0].castShadow = true, w[4].renderOrder = 3;
    for (let U of w) U.frustumCulled = false;
    b.add(...w), b.visible = false, g.raiz.add(b);
    let C = 0, z = 0, P = false, F = (U = 1.2) => b.localToWorld(t.set(0, U, 1.05));
    return { passo(U, I) {
      if (U && !P && I) {
        g.raiz.updateMatrixWorld(true);
        let G = F(0.1);
        a46.pedras(G, 5, n, { f: 3, cima: 2.4, t: 0.08, d: 0.6 }), a46.anel(G.setY(0.05), e.energia, 0.3, 1.15, 0.3, { chao: true });
      }
      if (P = U, C = U ? Math.min(1, C + I / 0.17) : Math.max(0, C - I / 0.14), z *= Math.exp(-7 * I), b.visible = C > 0.01, !b.visible) return;
      h.value = C * 1.02, q.color.copy(v).lerp(c7, 0.12 + z * 0.7), D.color.copy(v), D.opacity = 0.24 * C + z * 0.6;
      let B = U ? 1 : I5(C * 1.2), V = g.t * 1.8;
      b.scale.set((0.9 + 0.1 * C) * (1 + z * 0.05), 0.35 + 0.65 * B + z * 0.02, 1 - z * 0.09), b.position.y = -0.4 * (1 - B), b.rotation.set(z * -0.05, Math.sin(V) * 0.012, Math.sin(V * 0.7) * 0.01);
    }, bate(U, I, B, V) {
      z = 1;
      let G = F();
      a46.anel(G, e.energia, 0.2, V ? 1.3 : 1, 0.3, { fino: true }), a46.pedras(G, V ? 7 : 4, n, { f: 4, t: 0.08, dir: o.copy(I).negate(), d: 0.6, g: 12, raio: 0.3 }), a46.estilhaca(G, 7, [e.energia, e.gelo, ...s], { f: 4.4, t: 0.12, dir: o, d: 0.5, g: 4, alonga: 0.8, raio: 0.3 });
    }, apara(U, I) {
      z = 1.6;
      let B = F();
      a46.estilhaca(B, 14, [...s, e.energia, e.gelo], { f: 6.5, t: 0.14, dir: o.copy(I).negate(), d: 0.7, g: 2, raio: 0.45 });
    }, quebra(U, I) {
      C = 0;
      let B = F();
      a46.pedras(B, 22, n, { f: 6.5, cima: 1.2, t: 0.16, d: 0.9, g: 13, dir: I, raio: 0.7, firme: 0.35 }), a46.estilhaca(B, 24, [...s, e.energia, e.gelo], { f: 7, t: 0.18, dir: I, d: 0.8, g: 5, raio: 0.7, firme: 0.35 });
    } };
  }
  function A(g) {
    let S = [], L = new Te(), T = (Q) => {
      let r0 = Math.sin(Q * 91.7 + 3.1) * 437.5;
      return r0 - Math.floor(r0);
    }, q = 0, D = 0, w = 0, C = false, z = 0;
    for (let Q = 0; Q <= 5; Q++) for (let r0 = 0; r0 < 16; r0++) {
      let o0 = Q / 5, c0 = r0 / 16 * Math.PI * 2 + Q % 2 * Math.PI / 16, l0 = Q === 5 ? 1 + (T(r0) - 0.5) * 0.14 : 1;
      S.push(Et(Math.cos(c0) * 0.86 * o0 * l0, Math.sin(c0) * 1.02 * o0 * l0, 0.4 * Math.cos(o0 * Math.PI / 2)));
    }
    let P = [], F = [], U = new W0(), I = [["#e6f27c", 0.16], ["#c9dc48", 0.22], ["#a9bd36", 0.32], ["#7f942d", 0.5], ["#4d5c18", 0.8]];
    for (let Q = 0; Q < 5; Q++) for (let r0 = 0; r0 < 16; r0++) {
      let o0 = (U0, Y0) => U0 * 16 + (Y0 + 16) % 16, c0 = Q % 2, l0 = [[o0(Q, r0), o0(Q + 1, r0), o0(Q + 1, r0 + 1)], [o0(Q, r0), o0(Q + 1, r0 + 1), o0(Q, r0 + 1)]], y0 = [[o0(Q, r0), o0(Q + 1, r0), o0(Q, r0 + 1)], [o0(Q, r0 + 1), o0(Q + 1, r0), o0(Q + 1, r0 + 1)]];
      for (let U0 of c0 ? y0 : l0) {
        if (!Q && U0.filter((he) => he < 16).length > 1) continue;
        P.push(...U0);
        let [Y0, x0] = I[Q], le = 0.88 + T(P.length) * 0.24;
        U.set(Y0).multiplyScalar(le);
        for (let he = 0; he < 3; he++) F.push(U.r, U.g, U.b, x0);
      }
    }
    let B = new ue(), V = new et(new Float32Array(P.length * 3), 3);
    B.setAttribute("position", V), B.setAttribute("color", new Z0(F, 4));
    let G = new k0(B, c({ vertexColors: true, blending: es })), H = new k0(new ue(), new Er({ color: "#7d8c2b", emissive: "#2c3417", side: Tt })), N = new k0(new ue(), new it({ color: ZF, side: Pt, fog: false })), k = 5, K = new et(new Float32Array(16 * k * 6 * 3), 3), W = K.clone();
    H.geometry.setAttribute("position", K), N.geometry.setAttribute("position", W), H.geometry.setAttribute("normal", new et(new Float32Array(K.array.length), 3));
    let $ = Array.from({ length: 16 }, (Q, r0) => 0.05 + T(r0 + 40) * 0.05), X = new vo(1, 0), J = Array.from({ length: 9 }, (Q, r0) => {
      let o0 = new k0(X, new it({ color: ["#e6f27c", "#c4d650", "#93a836"][r0 % 3], transparent: true, opacity: 0.85, fog: false }));
      return o0.userData = { a: T(r0 + 9) * 1.4 - 0.7, f: T(r0 + 21), v: 0.25 + T(r0 + 33) * 0.35, s: 0.03 + T(r0 + 5) * 0.045 }, o0.renderOrder = 4, L.add(o0), o0;
    });
    L.add(N, H, G), G.renderOrder = 3;
    for (let Q of [G, H, N]) Q.frustumCulled = false;
    L.position.set(-0.06, 1.24, 0.72), L.visible = false, g.raiz.add(L);
    let n0 = S.map((Q) => Q.clone()), g0 = 80, a0 = () => L.localToWorld(t.set(0, 0.1, 0.4)), p0 = (Q, r0) => {
      let o0 = [];
      for (let y0 = 0; y0 < 16; y0++) {
        let U0 = n0[g0 + y0], Y0 = o.copy(U0).setZ(0).normalize(), x0 = $[y0] * (1 + 0.15 * Math.sin(g.t * 3 + y0)) + r0;
        o0.push(Array.from({ length: k }, (le, he) => {
          let ve = he / k * Math.PI * 2;
          return Et(U0.x + Y0.x * Math.cos(ve) * x0, U0.y + Y0.y * Math.cos(ve) * x0, U0.z + Math.sin(ve) * x0);
        }));
      }
      let c0 = 0, l0 = (y0) => Q.setXYZ(c0++, y0.x, y0.y, y0.z);
      for (let y0 = 0; y0 < 16; y0++) for (let U0 = 0; U0 < k; U0++) {
        let Y0 = o0[y0][U0], x0 = o0[(y0 + 1) % 16][U0], le = o0[(y0 + 1) % 16][(U0 + 1) % k], he = o0[y0][(U0 + 1) % k];
        l0(Y0), l0(x0), l0(le), l0(Y0), l0(le), l0(he);
      }
      Q.needsUpdate = true;
    };
    return { passo(Q, r0) {
      Q && !C && r0 && (g.osso(g.modelo.garra || "RightHand", t), a46.goteja(t, 8)), C = Q;
      let o0 = Math.min(r0, 0.033);
      if (D += ((Q ? 1 : 0) - q) * (Q ? 520 : 420) * o0 - D * (Q ? 25 : 40) * o0, q = Math.max(0, q + D * o0), w *= Math.exp(-5 * r0), L.visible = Q || q > 0.03, !L.visible) return;
      let c0 = g.t;
      for (let l0 = 0; l0 < S.length; l0++) {
        let y0 = S[l0], U0 = l0 / 16 | 0, Y0 = U0 / 5, x0 = Math.sin(c0 * 2.6 + l0 * 1.7) * 0.012 + Math.sin(c0 * 5 + Y0 * 6) * 0.01, le = w * Math.sin(Y0 * 7 - (1 - w) * 16) * 0.11 * (1 - Y0 * 0.4);
        n0[l0].set(y0.x * (1 + x0 + le * 0.3), y0.y * (1 - x0) - (y0.y < 0 ? 0.06 * Y0 * Math.max(0, Math.sin(c0 * 1.7 + l0)) : 0), y0.z + le - w * 0.16 * (1 - Y0));
      }
      P.forEach((l0, y0) => V.setXYZ(y0, n0[l0].x, n0[l0].y, n0[l0].z)), V.needsUpdate = true, p0(K, 0), p0(W, 0.018), H.geometry.computeVertexNormals(), G.material.opacity = Math.min(1, 0.9 + w * 0.3), G.material.color.setScalar(1 + w * 0.6);
      for (let l0 of J) {
        let y0 = l0.userData, U0 = (c0 * y0.v + y0.f) % 1, Y0 = U0 * 1.7 - 0.85, x0 = y0.a * (1 - Math.abs(Y0) * 0.5) + Math.sin(c0 * 2 + y0.f * 9) * 0.03;
        l0.position.set(x0, Y0, 0.4 * Math.sqrt(Math.max(0, 1 - (x0 / 0.86) ** 2 - (Y0 / 1.02) ** 2)) + 0.01), l0.scale.setScalar(y0.s * (U0 < 0.1 ? U0 * 10 : U0 > 0.93 ? (1 - U0) * 14 : 1));
      }
      if (L.scale.set(Math.max(0.01, q), Math.max(0.01, q * (2 - Math.min(1.4, q)) * 0.5 + q * 0.5), Math.max(0.01, q)), !!r0 && (z -= r0, z <= 0)) {
        z = 0.16;
        let l0 = 9 + (c0 * 7 | 0) % 6;
        L.localToWorld(o.copy(n0[g0 + l0])), a46.estilhaca(o, 1, i, { f: 0.4, g: 8, t: 0.1, d: 0.6, raio: 0.04, cima: 0 });
      }
    }, bate(Q, r0, o0, c0) {
      w = 1;
      let l0 = a0();
      a46.anel(l0, e.acido, 0.2, c0 ? 1.25 : 0.95, 0.34, { fino: true }), a46.estilhaca(l0, c0 ? 18 : 11, i, { f: 5, t: 0.14, dir: o.copy(r0).negate(), d: 0.6, g: 11, alonga: 0.9, raio: 0.25 });
    }, apara(Q, r0) {
      w = 1.4, a46.estilhaca(a0(), 20, i, { f: 7.5, t: 0.16, dir: o.copy(r0).negate(), d: 0.6, g: 9, alonga: 1.6, raio: 0.3 });
    }, quebra(Q, r0) {
      q = D = 0;
      let o0 = a0();
      a46.anel(o0, e.bile, 0.4, 1.7, 0.36), a46.estilhaca(o0, 40, i, { f: 7.5, t: 0.2, dir: r0, d: 0.8, g: 11, raio: 0.7, firme: 0.3, alonga: 0.7 });
    } };
  }
  function p(g) {
    let h = [], v = [], S = [], L = new W0(), T = (g0) => {
      let a0 = Math.sin(g0 * 73.1 + 1.7) * 517.3;
      return a0 - Math.floor(a0);
    }, q = [0.4, 0.68, 0.88, 0.95, 0.92, 0.84, 0.76, 0.7], D = [2.18, 2.02, 1.74, 1.42, 1.08, 0.74, 0.42, 0.12];
    for (let g0 = 0; g0 <= 7; g0++) for (let a0 = 0; a0 <= 8; a0++) {
      let p0 = a0 / 8 * 2 - 1, Q = g0 === 7 ? (a0 % 2 ? 0.3 : -0.03) * (0.55 + 0.9 * T(a0)) : g0 === 0 ? a0 % 2 ? -0.07 : 0.05 + (a0 === 4 ? 0.2 : 0) : 0;
      h.push({ a: p0 * q[g0] * 1.02, y: D[g0] + Q + 0.07 * Math.cos(p0 * 2.6), r: 1.04 + (g0 + a0) % 2 * 0.045 - 0.1 * p0 * p0, u: p0, i: g0 });
    }
    let w = (g0, a0) => g0 * 9 + a0;
    for (let g0 = 0; g0 < 7; g0++) for (let a0 = 0; a0 < 8; a0++) for (let p0 of (g0 + a0) % 2 ? [[w(g0, a0), w(g0 + 1, a0), w(g0 + 1, a0 + 1)], [w(g0, a0), w(g0 + 1, a0 + 1), w(g0, a0 + 1)]] : [[w(g0, a0), w(g0 + 1, a0), w(g0, a0 + 1)], [w(g0, a0 + 1), w(g0 + 1, a0), w(g0 + 1, a0 + 1)]]) {
      v.push(...p0);
      let Q = p0.reduce((l0, y0) => l0 + Math.abs(h[y0].u), 0) / 3, r0 = p0.reduce((l0, y0) => l0 + h[y0].i, 0) / 3 / 7, o0 = Math.hypot(Q, (r0 - 0.42) * 1.7), c0 = 0.55 + 0.9 * T(v.length);
      L.setRGB(0.02, 0.012, 0.045).multiplyScalar(c0);
      for (let l0 = 0; l0 < 3; l0++) S.push(L.r, L.g, L.b, 0.46 + 0.48 * I5((o0 - 0.12) / 0.7));
    }
    let C = new Te(), z = new et(new Float32Array(v.length * 3), 3), P = new ue().setAttribute("position", z).setAttribute("color", new Z0(S, 4)), F = new k0(P, c({ vertexColors: true, blending: es })), U = g.cor.energia.value;
    F.renderOrder = 4, F.frustumCulled = false, C.add(F);
    let I = [];
    for (let g0 = 0; g0 <= 8; g0++) I.push(w(0, g0));
    for (let g0 = 1; g0 <= 7; g0++) I.push(w(g0, 8));
    for (let g0 = 7; g0 >= 0; g0--) I.push(w(7, g0));
    for (let g0 = 6; g0 >= 0; g0--) I.push(w(g0, 0));
    let B = [[w(1, 4), w(2, 3), w(3, 4), w(4, 5), w(5, 4)], [w(3, 4), w(3, 2), w(4, 1)], [w(3, 4), w(2, 6), w(3, 7)]], V = [I, ...B].map((g0, a0) => {
      let p0 = new k0(new ue().setAttribute("position", new et(new Float32Array((g0.length - 1) * 18), 3)), c({ color: U, opacity: 0.9 }));
      return p0.renderOrder = 5, p0.frustumCulled = false, C.add(p0), { l: g0, m: p0, larg: a0 ? 0.011 : 0.02 };
    }), G = new k0(new Ma(1, 0), c({ color: U })), H = new k0(G.geometry, new it({ color: "#efe2ff", fog: false }));
    H.scale.setScalar(0.5), G.add(H), G.renderOrder = 6, C.add(G);
    let N = [1, -1].map((g0) => ({ s: g0, x: a46.tentaculo(U, 10, 5), pts: Array.from({ length: 11 }, () => Et()) }));
    for (let g0 of N) C.add(g0.x.o);
    C.visible = false, g.raiz.add(C);
    let k = h.map(() => Et()), K = 0, W = 0, $ = false, X = 0, J = (g0 = 1.35) => g.raiz.localToWorld(t.set(0, g0, 1.08)), n0 = () => ["#241a3d", "#" + U.getHexString(), "#efe2ff"];
    return { passo(g0, a0) {
      if (g0 && !$ && a0) for (let o0 of ["LeftArm", "RightArm"]) g.osso(o0, o), a46.nevoa(o.addScaledVector(_(g), -0.25), 3, { f: 1, r: 0.2, d: 0.4, cor: n0()[1] });
      if ($ = g0, K = g0 ? Math.min(1, K + a0 / 0.2) : Math.max(0, K - a0 / 0.16), W *= Math.exp(-6 * a0), C.visible = K > 0.01, !C.visible) return;
      let p0 = g.t, Q = 1 - (1 - K) ** 2;
      h.forEach((o0, c0) => {
        let l0 = I5(Q * 1.5 - Math.abs(o0.u) * 0.5), y0 = o0.u === 0 ? (o0.i % 2 ? 1 : -1) * 0.02 : o0.u, U0 = o0.a * l0 + Math.sign(y0) * (Math.PI - Math.abs(o0.a) * 0.6) * (1 - l0), Y0 = Math.sin(p0 * 2.3 + c0 * 0.9) * 0.018 + Math.sin(p0 * 4.1 - o0.i * 1.1) * 0.02 * (o0.i / 7), x0 = W * Math.sin(o0.i * 1.3 + Math.abs(o0.u) * 4 - (1 - W) * 14) * 0.09, le = (o0.r + Y0 + x0 - W * 0.12 * (1 - Math.abs(o0.u))) * (0.42 + 0.58 * l0), he = o0.y + (o0.i > 4 ? 0.05 * Math.sin(p0 * 3 + c0 * 2.1) : 0.012 * Math.sin(p0 * 2 + c0));
        k[c0].set(Math.sin(U0) * le, he * (0.75 + 0.25 * l0) + 0.3 * (1 - l0), Math.cos(U0) * le - 0.02);
      }), v.forEach((o0, c0) => z.setXYZ(c0, k[o0].x, k[o0].y, k[o0].z)), z.needsUpdate = true, F.material.opacity = Math.min(1, Q * 1.1), F.material.color.setScalar(1 + W * 2.4);
      for (let { l: o0, m: c0, larg: l0 } of V) {
        let y0 = c0.geometry.attributes.position, U0 = 0, Y0 = l0 * (1 + W * 1.6);
        for (let x0 = 0; x0 < o0.length - 1; x0++) {
          let le = k[o0[x0]], he = k[o0[x0 + 1]], ve = r.copy(he).sub(le), J0 = Math.hypot(ve.x, ve.y) || 1, Pe = -ve.y / J0 * Y0, Se = ve.x / J0 * Y0, re = 0.012;
          y0.setXYZ(U0++, le.x + Pe, le.y + Se, le.z + re), y0.setXYZ(U0++, le.x - Pe, le.y - Se, le.z + re), y0.setXYZ(U0++, he.x + Pe, he.y + Se, he.z + re), y0.setXYZ(U0++, he.x + Pe, he.y + Se, he.z + re), y0.setXYZ(U0++, le.x - Pe, le.y - Se, le.z + re), y0.setXYZ(U0++, he.x - Pe, he.y - Se, he.z + re);
        }
        y0.needsUpdate = true, c0.material.opacity = (0.72 + 0.2 * Math.sin(p0 * 5) + W) * Q, c0.material.color.copy(U).lerp(c7, Math.min(0.8, W * 0.6));
      }
      G.position.copy(k[w(3, 4)]), G.position.z += 0.05;
      let r0 = Q * (1 + 0.08 * Math.sin(p0 * 6) + W * 0.5);
      G.scale.set(0.055 * r0 + 1e-4, 0.12 * r0 + 1e-4, 0.05 * r0 + 1e-4), G.material.color.copy(U);
      for (let o0 of N) {
        g.osso(o0.s > 0 ? "LeftShoulder" : "RightShoulder", o), g.raiz.worldToLocal(o), o.y += 0.1, o.z -= 0.2;
        let c0 = k[w(2, o0.s > 0 ? 8 : 0)];
        for (let l0 = 0; l0 <= 10; l0++) {
          let y0 = l0 / 10, U0 = o0.pts[l0].copy(o).lerp(c0, y0), Y0 = Math.sin(y0 * Math.PI);
          U0.x += o0.s * Y0 * 0.3, U0.y += Y0 * 0.16 + Math.sin(p0 * 5 + l0 + o0.s) * 0.02, U0.z -= Y0 * 0.1;
        }
        o0.x.poe(o0.pts, (l0) => (0.075 - 0.045 * l0) * Q), o0.x.op(Q);
      }
      if (a0 && (X -= a0) <= 0) {
        X = 0.12;
        let o0 = w(7, Math.floor(Math.random() * 9));
        g.raiz.localToWorld(o.copy(k[o0])), a46.nevoa(o, 1, { f: 0.4, r: 0.12, d: 0.5, cor: n0()[1], sobe: 0.2 });
      }
    }, bate(g0, a0, p0, Q) {
      W = 1;
      let r0 = J(), o0 = n0();
      a46.anel(r0, o0[1], 0.2, Q ? 1.35 : 1, 0.32, { fino: true }), a46.cristais(r0, Q ? 9 : 5, o0, { dir: o.copy(a0).negate(), f: 5, raio: 0.25 }), a46.nevoa(r0, Q ? 6 : 3, { f: 2, r: 0.2, d: 0.45, dir: o, cor: o0[1], atrito: 3 });
    }, apara(g0, a0) {
      W = 2;
      let p0 = J(), Q = n0();
      a46.veu({ b: g, dir: g.raiz.rotation.y }, "implode", { membro: "Ambos" }), a46.clarao(p0, Q[1], 2), a46.anel(p0, Q[1], 1.8, 0.2, 0.24), a46.cristais(p0, 14, Q, { dir: o.copy(a0).negate(), f: 8 });
    }, quebra(g0, a0) {
      K = 0;
      let p0 = J(), Q = n0();
      a46.nevoa(p0, 18, { f: 3.4, r: 0.32, d: 0.8, raio: 0.6, dir: a0, cor: Q[1], atrito: 2.4 }), a46.cristais(p0, 26, Q, { dir: a0, f: 7.5, raio: 0.6, firme: 0.3 }), a46.anel(p0, Q[1], 0.4, 1.8, 0.4);
    } };
  }
  function u(g) {
    let h = new Te(), v = $l(54), S = new W0(), L = new xt(new Us(1, 0), new it({ color: "#2a211e", fog: false }), 30), T = new aa(), q = new W0(), D, w = null;
    v.frustumCulled = L.frustumCulled = false, v.renderOrder = 4, L.renderOrder = 4;
    let C = (() => {
      let H = [0.18, 0.55, 0.82, 1.02], N = [], k = [], K = (J, n0) => {
        let g0 = (n0 + J % 2 * 0.5) / 12 * Math.PI * 2, a0 = H[J];
        return [Math.cos(g0) * a0, Math.sin(g0) * a0, -0.34 * a0 * a0];
      }, W = [0.04, 0.12, 0.3, 0.62], $ = [[1, 0.75, 0.3], [1, 0.6, 0.16], [1, 0.42, 0.08], [0.95, 0.24, 0.03]];
      for (let J = 0; J < 3; J++) for (let n0 = 0; n0 < 12; n0++) for (let g0 of [[[J, n0], [J + 1, n0], [J + 1, n0 + 1]], [[J, n0], [J + 1, n0 + 1], [J, n0 + 1]]]) for (let [a0, p0] of g0) N.push(...K(a0, p0)), k.push(...$[a0], W[a0] * (0.8 + 0.4 * ((n0 * 7 + J * 3) % 5) / 5));
      let X = new ue();
      return X.setAttribute("position", new Z0(N, 3)), X.setAttribute("color", new Z0(k, 4)), new k0(X, c({ vertexColors: true }));
    })();
    C.renderOrder = 3, C.frustumCulled = false;
    let z = C.geometry.attributes.color.array.slice(), P = () => {
      let G = Xs(g.visual.energia);
      if (G === w) return G;
      w = G, D = ["#fff0a8", "#ffc53a", "#ff8a1f", "#f2500f", "#b52408"].map((k) => new W0(G.q(k)));
      let H = C.geometry.attributes.color, N = Et();
      for (let k = 0; k < H.count; k++) N.fromArray(z, k * 4).applyMatrix3(G.tom).max(Et()).toArray(H.array, k * 4);
      return H.needsUpdate = true, G;
    };
    h.add(C, v, L), h.position.set(0, 1.42, 0.86), h.visible = false, g.raiz.add(h);
    let F = 0, U = 0, I = false, B = 0, V = () => g.raiz.localToWorld(t.set(0, 1.42, 0.95));
    return { passo(G, H) {
      if (G && !I && H) {
        let W = V();
        a46.chama(W, 14, { f: 3, abre: 1, t: 0.24, d: 0.36, raio: 0.3 }), a46.anel(W, P().fogo, 0.2, 1.3, 0.26);
      }
      if (I = G, F = G ? Math.min(1, F + H / 0.16) : Math.max(0, F - H / 0.14), U *= Math.exp(-6 * H), h.visible = F > 0.01, !h.visible) return;
      P();
      let N = g.t, k = 1 - (1 - F) ** 2, K = 1 * k * (1 + 0.16 * U);
      for (let W = 0; W < 54; W++) {
        let $ = W % 3, X = (W / 54 * 3 + N * (0.5 + 0.12 * $)) % 1, J = W * 2.39996 + N * (5.2 - $ * 0.7) + X * 2.6, n0 = K * (1.06 - 0.62 * X), g0 = (0.2 + 0.1 * Math.sin(W * 7.3)) * Math.sin(Math.PI * Math.min(1, X * 1.15 + 0.06)) * k * (1 + 0.5 * U);
        T.position.set(Math.cos(J) * n0, Math.sin(J) * n0, -0.34 * n0 * n0 + 0.06 * Math.sin(W + N * 9)), T.rotation.set(0, 0, J + 0.42), T.scale.set(g0 * 0.95, g0 * 1.75, g0 * 0.7), T.updateMatrix(), v.setMatrixAt(W, T.matrix);
        let a0 = X * 1.2 + W % 5 * 0.12, p0 = Math.max(0, 3.4 - a0 * 3.2), Q = Math.min(4, Math.floor(p0)), r0 = Math.min(0.7, U * 0.5);
        v.pinta(W, q.copy(D[Q]).lerp(c7, r0), S.copy(D[Math.min(4, Q + 1)]).lerp(c7, r0 * 0.5));
      }
      for (let W = 0; W < 30; W++) {
        let $ = W * 1.7 + N * (7 + W % 3), X = K * (0.95 + 0.26 * Math.abs(Math.sin(W * 3.1 + N))), J = (0.03 + 0.03 * Math.abs(Math.sin(W * 5.3))) * k;
        T.position.set(Math.cos($) * X, Math.sin($) * X, -0.3 * X * X + 0.12 * Math.sin(W * 2 + N * 5)), T.rotation.set(N * 5 + W, N * 4, W), T.scale.setScalar(J), T.updateMatrix(), L.setMatrixAt(W, T.matrix);
      }
      if (v.instanceMatrix.needsUpdate = L.instanceMatrix.needsUpdate = true, C.scale.set(K, K, k), C.rotation.z = -N * 2.2, C.material.opacity = (0.75 + 0.12 * Math.sin(N * 17) + U * 0.6) * k, H && (B -= H) <= 0) {
        B = 0.05;
        let W = Math.random() * 6.28;
        g.raiz.localToWorld(o.set(Math.cos(W) * K, 1.42 + Math.sin(W) * K, 0.6)), a46.brasas(o, 1, { f: 0.8 }), Math.random() < 0.4 && a46.cinzas(o, 1, { f: 0.8 });
      }
    }, bate(G, H, N, k) {
      U = 1;
      let K = V(), W = o.copy(H).negate().clone();
      a46.anel(K, P().sol, 0.2, k ? 1.4 : 1.05, 0.3), a46.chama(K, k ? 14 : 8, { f: 3.6, dir: W, abre: 0.9, t: 0.22, d: 0.36, atrito: 4 }), a46.cinzas(K, k ? 8 : 4, { f: 3, dir: W }), a46.brasas(K, 6, { f: 3.6, dir: W });
    }, apara(G, H) {
      U = 2.2;
      let N = V();
      a46.anel(N, P().claro, 1.7, 0.2, 0.2), a46.chama(N, 22, { f: 6, dir: o.copy(H).negate().clone(), abre: 0.8, t: 0.3, d: 0.42, atrito: 4 });
    }, quebra(G, H) {
      F = 0;
      let N = V();
      a46.cinzas(N, 26, { f: 5, dir: H, raio: 0.6 }), a46.chama(N, 24, { f: 6, dir: H, abre: 1, t: 0.26, d: 0.5 }), a46.fumaca(N, 6, { f: 2.4, dir: H, r: 0.26 }), a46.anel(N, P().magma, 0.4, 1.8, 0.4);
    } };
  }
  let d = (g, m, b = 0.55) => {
    t.set(0, 0, 0);
    for (let h of ["Left", "Right"]) g.osso(h + "ForeArm", o), g.osso(h + "Hand", r), t.add(o.lerp(r, b));
    return t.multiplyScalar(0.5).addScaledVector(m, -0.2);
  };
  function f(g) {
    let m = ["#b7965f", "#8f7142", "#cba974"], b = (k, K, W, $ = 58) => {
      let X = Array.from({ length: $ + 1 }, (J, n0) => {
        let g0 = n0 / $, a0 = g0 * k * Math.PI * 2, p0 = K * (1 - 0.2 * g0);
        return Et(Math.cos(a0) * p0, g0, Math.sin(a0) * p0);
      });
      return B0(X, W, { n: 5 });
    }, h = N0(Y(b(4.6, 0.155, 0.03), (k, K, W) => m[(W >> 3) % 3], { idade: -1 })), v = [], S = ga(a46.tinta("#ff7a1e"), { topo: 9 });
    ((k) => {
      let K = k.attributes.position, W = k.attributes.idade;
      for (let $ = 0; $ < K.count; $++) W.setX($, Math.max(0, K.getY($)) * 0.8);
      return k.attributes.eixo.array.set(K.array), k;
    })(h);
    let T = Zo(S, { cresce: true, dupla: true }), q = zr(S, 0.012, { cresce: true }), D = () => {
      let k = new k0(h, T), K = new k0(h, q);
      return k.add(K), k.frustumCulled = K.frustumCulled = false, k.visible = false, k.userData.proprio = true, g.raiz.add(k), v.push(k), k;
    }, w = D(), C = D(), z = 0, P = 0, F = false, U = 0, I = new qe(), B = Et(), V = Et(), G = Et(), H = () => (g.osso("LeftForeArm", t), g.osso("RightForeArm", o), t.lerp(o, 0.5), t.addScaledVector(_(g), 0.2).clone()), N = (k, K, W) => {
      g.osso(K, t), g.osso(W, o), I.copy(g.raiz.matrixWorld).invert(), t.applyMatrix4(I), o.applyMatrix4(I), B.subVectors(o, t);
      let $ = B.length();
      B.normalize(), V.set(0, 0, 1).addScaledVector(B, -B.z).normalize(), G.crossVectors(V, B), k.matrixAutoUpdate = false, k.matrix.makeBasis(V, B.multiplyScalar($ * 0.92), G).setPosition(t.addScaledVector(B, 0.06)), k.matrixWorldNeedsUpdate = true;
    };
    return { passo(k, K) {
      if (k && !F && K) {
        let W = H();
        a46.corda(($) => g.osso("LeftHand", $), ($) => g.osso("RightForeArm", $), 0.42, ($) => $ / 0.12, () => F, { larg: 0.03, onda: 0.5 }), a46.corda(($) => g.osso("RightHand", $), ($) => g.osso("LeftForeArm", $), 0.42, ($) => $ / 0.12, () => F, { larg: 0.03, onda: 0.5 }), a46.palhinha(W, 5, { f: 1.8 });
      }
      F = k, z = k ? Math.min(1, z + K / 0.16) : Math.max(0, z - K / 0.14), P *= Math.exp(-6 * K);
      for (let W of v) W.visible = z > 0.02;
      z <= 0.02 || (S.uCresce.value = z * 1.1, S.uBanho.value = 0.35 + P * 1.6, S.uLume.value.set(a46.tinta(P > 0.6 ? "#ffd05a" : "#ff7a1e")), N(w, "LeftForeArm", "LeftHand"), N(C, "RightForeArm", "RightHand"), K && F && (U -= K) <= 0 && (U = 0.09, g.osso(Math.random() < 0.5 ? "LeftHand" : "RightHand", o), a46.brasas(o, 1, { f: 0.5, raio: 0.12, d: 0.7, t: 0.04 })));
    }, bate(k, K, W, $) {
      P = 1;
      let X = H(), J = M(K);
      a46.anel(X, a46.tinta("#ff7a1e"), 0.18, $ ? 1.05 : 0.8, 0.28), a46.brasas(X, $ ? 12 : 7, { f: 4.6, dir: J, d: 0.5 }), a46.palhinha(X, $ ? 9 : 5, { f: 4, dir: J, cores: m }), a46.chama(X, $ ? 5 : 3, { f: 2.4, dir: J, t: 0.12, d: 0.3 });
    }, apara(k, K) {
      P = 2;
      let W = H(), $ = M(K);
      a46.clarao(W, a46.tinta("#ffb52e"), 1.2), a46.penas(W, 9, { f: 4.4, dir: $ }), a46.palhinha(W, 10, { f: 6, dir: $, cores: m }), a46.explode(W, 0.45, $, { cinza: 1 });
    }, quebra(k, K) {
      z = 0;
      let W = H();
      a46.palhinha(W, 26, { f: 6.4, dir: K, firme: 0.3, raio: 0.4, cores: m }), a46.brasas(W, 16, { f: 5, dir: K, firme: 0.3 }), a46.cinzas(W, 8, { f: 2.6, raio: 0.4 }), a46.anel(W, a46.tinta("#ff7a1e"), 0.3, 1.6, 0.4);
    } };
  }
  function x(g) {
    let m = { uK: { value: 0 }, uT: { value: 0 }, uP: { value: 0 }, uTom: { value: null } }, b = new Te(), h = new k0(new vo(1, 5), new Wa({ uniforms: m, transparent: true, depthWrite: false, side: Gr, vertexShader: "varying vec3 vP,vN,vV;void main(){vP=position;vec4 m=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-m.xyz);gl_Position=projectionMatrix*m;}", fragmentShader: `uniform float uK,uT,uP;uniform mat3 uTom;varying vec3 vP,vN,vV;
void main(){float corte=vP.z-(.92-1.02*uK);if(corte<0.)discard;float f=pow(1.-abs(dot(normalize(vN),normalize(vV))),2.4),a=atan(vP.y,vP.x),r=length(vP.xy),raio=smoothstep(.62,.8,abs(sin(a*4.+uT*.35)))*smoothstep(.3,.95,r),onda=.5+.5*sin(r*17.-uT*5.),o=.05+.62*f+.2*raio+.07*onda+uP*(.3*onda+.1);
if(corte<.035)o=.95;o=floor(o*7.+.5)/7.;vec3 c=mix(vec3(.72,.07,.006),vec3(1.,.33,.03),smoothstep(.05,.5,o));c=mix(c,vec3(1.,.82,.42),smoothstep(.55,.95,o));gl_FragColor=vec4(max(vec3(0.),uTom*c),clamp(o,0.,.92));
#include <colorspace_fragment>
}` }));
    h.scale.set(0.86, 1.04, 0.62), h.renderOrder = 5, h.userData.proprio = true;
    let v = new Te(), S = null, L = "", T = 0, q = 0, D = false, w = 0;
    b.add(h, v), b.position.set(0, 1.28, 0.34), b.visible = false, g.raiz.add(b);
    let C = () => b.localToWorld(t.set(0, 0.06, 0.66)).clone();
    return { passo(z, P) {
      let F = a46.tinta("#ff7a1e");
      if (F !== L && (L = F, S && v.remove(S.g), S = Zd(a46.tinta, { n: 14 }), v.add(S.g), m.uTom.value = a46.tomDoFogo()), z && !D && P && (a46.brasas(C(), 8, { f: 2.6, raio: 0.4 }), g.carga = 0.9), D = z, T = z ? Math.min(1, T + P / 0.12) : Math.max(0, T - P / 0.12), q *= Math.exp(-6 * P), b.visible = T > 0.02, !!b.visible && (m.uK.value = I5(T), m.uT.value += P, m.uP.value = q, g.osso("LeftHand", t), g.osso("RightHand", o), t.lerp(o, 0.5).addScaledVector(_(g), 0.2), b.worldToLocal(t), v.position.lerp(t, 0.6), S.poe(0.13 * I5(T) * (1 + 0.5 * q), P, { coroa: 0.9 + 0.8 * q, luz: 0.7 }), P && D && (w -= P) <= 0)) {
        w = 0.12;
        let U = Math.random() * 6.283;
        a46.brasas(b.localToWorld(o.set(Math.cos(U) * 0.84, Math.sin(U) * 1, 0.05)).clone(), 1, { f: 0.5, d: 0.7, t: 0.045 });
      }
    }, bate(z, P, F, U) {
      q = U ? 1 : 0.7;
      let I = C(), B = M(P);
      a46.poDeCinza(I, U ? 10 : 6, { f: 3.4, dir: B, d: 0.5 }), a46.brasas(I, U ? 12 : 7, { f: 4.4, dir: B, d: 0.5 }), a46.chama(I, U ? 6 : 4, { f: 3, dir: B, t: 0.15, d: 0.3 });
    }, apara(z, P) {
      q = 1.6;
      let F = C(), U = M(P);
      a46.clarao(F, a46.tinta("#ffc53a"), 1.4), a46.chama(F, 12, { f: 5, dir: U, abre: 0.7, t: 0.22, d: 0.4 }), a46.poDeCinza(F, 12, { f: 5, dir: U });
    }, quebra(z, P) {
      T = 0;
      let F = C();
      a46.explode(F, 0.8, P), a46.poDeCinza(F, 24, { f: 5, dir: P, raio: 0.6, d: 0.9 }), a46.anel(F, a46.tinta("#ff6a14"), 0.4, 1.8, 0.4);
    } };
  }
  let M = (g) => Et(-g.x, 0.25, -g.z).normalize(), R = (g) => {
    let m = false;
    return (b, h) => {
      b && !m && h && g(), m = b;
    };
  }, _ = (g) => Et(Math.sin(g.raiz.rotation.y), 0, Math.cos(g.raiz.rotation.y)), E = { cordas: f, orbe: x, raizes: l, membrana: A, veu: p, fogo: u, pedra: (g) => ({ passo: R(() => {
    let m = d(g, _(g).negate());
    a46.pedras(m, 5, ["#8a837e", e.rocha], { f: 2.2, t: 0.07, d: 0.5, g: 12, raio: 0.35 }), a46.poeira(g.raiz.position, 6, 2), g.acender(e.argila, 0.8);
  }), bate(m, b, h, v) {
    let S = d(g, b), L = M(b);
    a46.anel(S, e.argila, 0.18, v ? 1.1 : 0.8, 0.28), a46.pedras(S, v ? 12 : 7, ["#8a837e", e.rocha, "#a59a90", e.argila], { f: 5, t: 0.1, dir: L, d: 0.6, g: 14, raio: 0.3 }), a46.estilhaca(S, 6, [e.argila, "#ffb27a"], { f: 5, t: 0.1, dir: L, d: 0.35, g: 6, alonga: 1.6 }), g.acender(e.argila, 1);
  }, apara(m, b) {
    let h = d(g, b);
    a46.pedras(h, 12, ["#8a837e", e.argila, "#a59a90"], { f: 7, t: 0.11, dir: M(b), d: 0.6, g: 12, raio: 0.3 }), g.gesto("couraca");
  }, quebra(m, b) {
    let h = d(g, b);
    a46.pedras(h, 26, ["#8a837e", e.rocha, "#a59a90", e.argila], { f: 7, t: 0.17, dir: b, d: 0.9, g: 13, raio: 0.5, firme: 0.3 }), a46.anel(h, e.argila, 0.3, 1.6, 0.4);
  } }), carapaca: (g) => {
    let m = () => a46.tonsAgora(), b = (h) => {
      for (let v of ["LeftArm", "RightArm"]) g.osso(v, o), a46.anel(o.clone().setY(o.y + 0.12), m().e, 0.42 * h, 0.12, 0.26, { fino: true, lados: 8 });
    };
    return { passo: R(() => {
      let h = d(g, _(g).negate());
      a46.lascas(h, 4, { f: 2.2, raio: 0.35 }), a46.poeira(g.raiz.position, 9, 2.6), b(1), g.acender(m().e, 0.9);
    }), bate(h, v, S, L) {
      let T = d(g, v), q = M(v);
      a46.anel(T, m().e, 0.18, L ? 1.2 : 0.85, 0.28), a46.lascas(T, L ? 9 : 5, { dir: q }), a46.pedras(T, L ? 12 : 7, ["#4a4347", "#5d5457", "#6b4a38"], { f: 5, t: 0.11, dir: q, d: 0.6, g: 14, raio: 0.35 }), a46.estilhaca(T, 7, m().l, { f: 5.5, t: 0.1, dir: q, d: 0.35, g: 5, alonga: 1.6 }), g.acender(m().e, 1);
    }, apara(h, v) {
      let S = d(g, v);
      b(1.8), a46.lascas(S, 14, { f: 7, dir: M(v) }), a46.estilhaca(S, 14, m().l, { f: 8, t: 0.12, dir: M(v), d: 0.4, g: 3, alonga: 2 }), a46.anel(g.raiz.position, m().e, 0.5, 2, 0.4, { chao: true }), g.gesto("couraca");
    }, quebra(h, v) {
      let S = d(g, v);
      a46.lascas(S, 20, { f: 7, dir: v, raio: 0.5, firme: 0.3 }), a46.pedras(S, 20, ["#4a4347", "#5d5457", "#2a2628"], { f: 7, t: 0.17, dir: v, d: 0.9, g: 13, raio: 0.5, firme: 0.3 }), a46.anel(S, m().e, 0.3, 1.6, 0.4);
    } };
  }, quarentena: (g) => {
    let m = () => a46.tonsAgora(), b = 0, h = 0, v = R(() => {
      let S = d(g, _(g).negate());
      a46.fumo(S, Et(0, 1, 0), 6, { f: 1.4, raio: 0.45, r: 0.18, d: 0.6 }), g.osso("Head", o), a46.anel(o.clone(), m().e, 0.6, 0.15, 0.24, { fino: true }), g.carga = 0.8;
    });
    return { passo(S, L) {
      if (v(S, L), !(!S || !L) && (h += L * 5.5, (b -= L) <= 0)) {
        b = 0.055;
        let T = g.raiz.position;
        a46.fumo(o.set(T.x + Math.sin(h) * 0.62, T.y + 0.55 + 0.45 * (1 + Math.sin(h * 0.37)), T.z + Math.cos(h) * 0.62), Et(Math.cos(h), 0.2, -Math.sin(h)), 1, { f: 0.9, r: 0.13, d: 0.45, raio: 0.05, abre: 0.2 });
      }
    }, bate(S, L, T, q) {
      let D = d(g, L), w = M(L);
      a46.anel(D, m().e, 0.18, q ? 1.05 : 0.8, 0.28), a46.fumo(D, w, q ? 6 : 4, { f: 2.4, r: 0.15, d: 0.45 }), a46.estilhaca(D, q ? 12 : 7, [m().e, m().claro, "#e8d2a8"], { f: 5.5, t: 0.09, dir: w, d: 0.4, g: 8 });
    }, apara(S, L) {
      let T = d(g, L);
      a46.fumo(T, M(L), 11, { f: 4, r: 0.2, d: 0.6, raio: 0.3 }), a46.estilhaca(T, 18, m().l, { f: 8, t: 0.1, dir: M(L), d: 0.45, g: 4, alonga: 2 }), a46.anel(T, m().e, 1.6, 0.2, 0.26);
    }, quebra(S, L) {
      let T = d(g, L);
      a46.fumo(T, L, 16, { f: 3.6, r: 0.24, d: 0.8, raio: 0.5 }), a46.cacosDeVidro(T, 10, { f: 6, dir: L }), a46.estilhaca(T, 18, m().l, { f: 6, t: 0.12, dir: L, d: 0.6, g: 9 }), a46.anel(T, m().e, 0.3, 1.6, 0.4);
    } };
  }, intercepta: (g) => {
    let m = () => a46.tonsAgora(), b = (L, T) => (g.osso(L + "ForeArm", o), g.osso(L + "Hand", T), T.lerp(o, 0.25)), h = (L, T, q = 1) => {
      for (let D = 0; D < q; D++) a46.arcoDaBobina(b("Left", Et()), b("Right", Et()), { larg: L, dur: T, torto: 0.32, segue: (w, C) => {
        b("Left", w), b("Right", C);
      } });
    }, v = 0, S = R(() => {
      h(0.05, 0.2, 2), a46.clarao(b("Left", Et()), m().alvo, 0.5);
    });
    return { passo(L, T) {
      S(L, T), L && T && (v -= T) <= 0 && (v = 0.12 + Math.random() * 0.14, h(0.028, 0.12));
    }, bate(L, T, q, D) {
      let w = d(g, T, 0.8), C = M(T);
      h(0.06, 0.18, D ? 2 : 1), a46.anel(w, m().e, 0.18, D ? 1.05 : 0.78, 0.26), a46.centelhas(w, D ? 18 : 11, ["#ffffff", "#ffb06a", "#d67a3e", m().claro], { f: 8, t: 0.11, dir: C, d: 0.35, g: 9, alonga: 1.5, raio: 0.14 });
    }, apara(L, T) {
      let q = b("Left", Et());
      h(0.08, 0.24, 2), a46.centelhas(q, 18, ["#ffffff", "#ffb06a", m().claro], { f: 10, t: 0.12, dir: M(T), d: 0.38, g: 5, alonga: 2.2 });
    }, quebra(L, T) {
      let q = d(g, T, 0.8);
      for (let D = 0; D < 6; D++) a46.arcoDaBobina(q, q.clone().add(Et().randomDirection().multiplyScalar(1.1)), { larg: 0.06, dur: 0.26, ramos: 1 });
      a46.centelhas(q, 24, ["#ffffff", "#ffb06a", "#d67a3e"], { f: 9, t: 0.14, dir: T, d: 0.5, g: 9, alonga: 1.3, firme: 0.3 }), a46.anel(q, m().e, 0.3, 1.6, 0.38);
    } };
  }, manopla: (g) => {
    let m = g.cor.energia.value, b = new Kt(0.115, 0.085, 1, 6, 1, true).rotateX(Math.PI / 2), h = new Mn(0.1, 0.011, 4, 6), v = ["Left", "Right"].map((D) => {
      let w = new Te(), C = new k0(b, c({ color: m, opacity: 0.4 })), z = new k0(b, new it({ color: "#efe2ff", wireframe: true, transparent: true, opacity: 0.5, fog: false, depthWrite: false })), P = [-0.46, 0.1, 0.46].map((F, U) => {
        let I = new k0(h, c({ color: U === 1 ? "#efe2ff" : m, opacity: 0.9 }));
        return I.position.z = F, I.scale.setScalar(1.18 - 0.24 * (0.46 - F)), I;
      });
      return C.renderOrder = 4, w.add(C, z, ...P), w.visible = false, g.raiz.add(w), { l: D, o: w, c: C, d: z, aros: P };
    }), S = 0, L = 0, T = false, q = () => a46.tonsDe(g);
    return { passo(D, w) {
      if (D && !T && w) {
        let C = d(g, _(g).negate());
        a46.clarao(C, m, 0.6), a46.estilhaca(C, 6, q(), { f: 2.6, t: 0.08, d: 0.35, g: 0, raio: 0.3 });
      }
      T = D, S = D ? Math.min(1, S + w / 0.1) : Math.max(0, S - w / 0.14), L *= Math.exp(-7 * w);
      for (let C of v) {
        if (C.o.visible = S > 0.01, !C.o.visible) continue;
        g.osso(C.l + "ForeArm", o), g.osso(C.l + "Hand", r), g.raiz.worldToLocal(o), g.raiz.worldToLocal(r), C.o.position.copy(o).lerp(r, 0.62), C.o.quaternion.setFromUnitVectors(t.set(0, 0, 1), r.sub(o).normalize());
        let z = (0.7 + 0.3 * S) * (1 + 0.35 * L);
        C.o.scale.set(z, z, 0.3 * S + 0.02), C.c.material.opacity = (0.34 + 0.06 * Math.sin(g.t * 7) + 0.6 * L) * S, C.d.material.opacity = (0.4 + L) * S;
        for (let P of C.aros) P.material.opacity = 0.9 * S;
      }
    }, bate(D, w, C, z) {
      L = 1;
      let P = d(g, w), F = M(w);
      a46.clarao(P, m, z ? 1.1 : 0.7), a46.estilhaca(P, z ? 14 : 8, [...q(), "#ffffff"], { f: 6, t: 0.1, dir: F, d: 0.36, g: 4, alonga: 1.7 }), a46.centelhas(P, z ? 8 : 4, ["#ffffff", "#d9c6ff"], { f: 7, t: 0.1, dir: F, d: 0.3, g: 9, alonga: 1.4, raio: 0.15 });
    }, apara(D, w) {
      L = 2;
      let C = d(g, w);
      a46.clarao(C, m, 1.9), a46.estilhaca(C, 22, [...q(), "#ffffff"], { f: 8, t: 0.12, dir: M(w), d: 0.45, g: 3, alonga: 2 });
    }, quebra(D, w) {
      S = 0;
      let C = d(g, w);
      a46.estilhaca(C, 26, [...q(), "#ffffff"], { f: 7, t: 0.15, dir: w, d: 0.7, g: 9, raio: 0.4 }), a46.anel(C, m, 0.3, 1.6, 0.4);
    } };
  }, latao: (g) => {
    let m = (v, S) => {
      for (let [L, T] of [["Left", 1], ["Right", -1]]) g.osso(L + "ForeArm", o), a46.vapor(o, _(g).applyAxisAngle(Et(0, 1, 0), T * 1.5).setY(-0.35), v, { f: S, r: 0.075, d: 0.42, abre: 0.3, atrito: 3, quente: 0.25 });
    }, b = 0, h = R(() => {
      m(3, 3), g.gesto("alivio");
    });
    return { passo(v, S) {
      h(v, S), v && S && (b -= S) <= 0 && (b = 0.11, m(1, 1.9));
    }, bate(v, S, L, T) {
      let q = d(g, S), D = M(S);
      a46.anel(q, e.ambar, 0.18, T ? 1.05 : 0.8, 0.28, { lados: 8 }), a46.centelhas(q, T ? 16 : 10, ["#fff3d2", e.ambar, e.brasa, "#d8a24a"], { f: 7, t: 0.12, dir: D, d: 0.35, g: 9, alonga: 1.3, raio: 0.2 }), m(T ? 4 : 2, 4);
    }, apara(v, S) {
      let L = d(g, S);
      a46.vapor(L, M(S), 9, { f: 5, r: 0.14, d: 0.6, abre: 0.5, atrito: 3.2, quente: 0.4 }), a46.centelhas(L, 14, ["#fff3d2", e.ambar], { f: 9, t: 0.13, dir: M(S), d: 0.35, g: 6, alonga: 1.8 });
    }, quebra(v, S) {
      let L = d(g, S);
      a46.vapor(L, S, 16, { f: 4, r: 0.18, d: 0.8, abre: 1, atrito: 2.4, quente: 0.6, raio: 0.3 }), a46.centelhas(L, 22, ["#fff3d2", e.ambar, e.brasa], { f: 8, t: 0.15, dir: S, d: 0.5, g: 10, alonga: 1, firme: 0.3 });
    } };
  }, chapelaria: (g) => {
    let m = ["#5a5552", "#3a3836", "#767069"];
    return { passo: R(() => {
      let b = d(g, _(g).negate());
      a46.pedras(b, 4, m, { f: 2, t: 0.07, d: 0.5, g: 12, raio: 0.4 }), a46.quadros(b, 5, { f: 1.8, g: 2, t: 0.06, d: 0.5, raio: 0.45 }), g.gesto("aba");
    }), bate(b, h, v, S) {
      let L = d(g, h), T = M(h);
      a46.anel(L, "#ffb23a", 0.18, S ? 1.15 : 0.85, 0.28, { lados: 8 }), a46.pedras(L, S ? 11 : 6, m, { f: 5, t: 0.1, dir: T, d: 0.6, g: 14, raio: 0.35 }), a46.quadros(L, S ? 12 : 7, { f: 4.6, g: 8, t: 0.08, dir: T, d: 0.55, raio: 0.35 }), a46.centelhas(L, 6, ["#fff3d2", e.ambar], { f: 7, t: 0.1, dir: T, d: 0.3, g: 9, alonga: 1.3, raio: 0.2 });
    }, apara(b, h) {
      let v = d(g, h);
      a46.lentes(g, 0.16, "#ffd9a0"), a46.baforada(g, 1.4), a46.quadros(v, 16, { f: 6.5, g: 4, t: 0.09, dir: M(h), d: 0.6, raio: 0.3 }), a46.mostrador(g.raiz.position, 1.5, 0.6, { voltas: 0.5 }), g.gesto("aba");
    }, quebra(b, h) {
      let v = d(g, h);
      a46.pedras(v, 22, m, { f: 7, t: 0.16, dir: h, d: 0.9, g: 13, raio: 0.5, firme: 0.3 }), a46.quadros(v, 18, { f: 6, g: 8, t: 0.11, d: 0.8, raio: 0.5 }), a46.anel(v, "#ffb23a", 0.3, 1.6, 0.4);
    } };
  }, ferro: (g) => {
    let m = (q) => Xs(g.visual.energia).q(q), b = ["#e9edf4", "#9aa0aa", "#5a5f69"], h = () => [m("#fff0d0"), m("#ffc65a"), g.visual.energia], v = (q) => (g.osso("LeftForeArm", o), g.osso("LeftHand", Et()).lerp(o, 1 - q)), S = (q, D) => {
      for (let w = 0; w < q; w++) a46.centelhas(v((w + 0.5) / q), 1, h(), { f: 2.4, t: 0.06, d: 0.3, g: 7, raio: 0.04, ...D });
    }, L = 0, T = R(() => {
      S(5), g.acender(g.visual.energia, 0.8);
    });
    return { passo(q, D) {
      T(q, D), q && D && g.carga > 0.4 && (L -= D) <= 0 && (L = 0.05, a46.centelhas(v(0), 1, h(), { f: 0.7, t: 0.055, d: 0.45, g: 8, cima: -0.6, raio: 0.03 }));
    }, bate(q, D, w, C) {
      let z = v(0.55).addScaledVector(D, -0.08), P = M(D);
      g.acender(g.visual.energia, C ? 1.4 : 1), a46.clarao(z, m("#ffc65a"), C ? 0.8 : 0.55), a46.centelhas(z, C ? 20 : 12, [...h(), "#ffffff"], { f: 9, t: 0.11, dir: P, d: 0.4, g: 11, alonga: 1.7, raio: 0.1 }), a46.estilhaca(z, C ? 5 : 2, b, { f: 4.5, t: 0.07, dir: P, d: 0.45, g: 12, raio: 0.1 }), S(C ? 6 : 3);
    }, apara(q, D) {
      let w = v(0.7).addScaledVector(D, -0.06), C = Et(-D.z, 0.35, D.x);
      g.acender(m("#ffc65a"), 1.6), a46.clarao(w, m("#fff0d0"), 0.95), a46.centelhas(w, 22, [...h(), "#ffffff"], { f: 12, t: 0.12, dir: C.addScaledVector(M(D), 0.5).normalize(), firme: 0.8, d: 0.36, g: 6, alonga: 2.4, raio: 0.08 });
    }, quebra(q, D) {
      let w = v(0.5);
      a46.estilhaca(w, 16, b, { f: 7, t: 0.12, dir: D, d: 0.7, g: 11, raio: 0.25 }), a46.centelhas(w, 24, [...h(), "#ffffff"], { f: 9, t: 0.13, dir: D, d: 0.55, g: 10, alonga: 1.2, firme: 0.3 }), S(6, { f: 4 });
    } };
  }, muro: (g) => {
    let m = E.ferro(g), b = (v, S) => {
      for (let L of ["Left", "Right"]) g.osso(L + "Foot", o), a46.poeira(o, v, S);
    }, h = R(() => b(4, 2.2));
    return { passo(v, S) {
      m.passo(v, S), h(v, S);
    }, bate(v, S, L, T) {
      m.bate(v, S, L, T), b(T ? 5 : 2, T ? 3 : 1.8), T && a46.pedras(d(g, S), 5, ["#8d8582", "#5d5753", "#a59a90"], { f: 4, t: 0.09, dir: M(S), d: 0.55, g: 14, raio: 0.3 });
    }, apara(v, S) {
      m.apara(v, S), b(6, 3.4), a46.racha(g.raiz.position.clone().setY(0.02), 1.1, g.visual.energia);
    }, quebra(v, S) {
      m.quebra(v, S), b(8, 4);
    } };
  }, vulto: (g) => {
    let m = 0, b = () => g.osso("Spine2", Et()), h = () => [Xs(g.visual.energia).q("#ffc65a"), g.visual.energia], v = (L, T, q) => {
      let D = b();
      a46.fiapos(D.addScaledVector(L, 0.15), T, { f: q, r: 0.24, d: 0.55, raio: 0.22, dir: L, abre: 0.45, atrito: 3.2 });
    }, S = R(() => a46.fiapos(b(), 6, { f: 0.8, r: 0.22, d: 0.6, raio: 0.4, abre: 0.8 }));
    return { passo(L, T) {
      S(L, T);
      let q = g.cor.breu, D = L && g.raiz.visible ? 0.72 : 0;
      T >= 1 ? q.value = 0 : q.value += (D - q.value) * Math.min(1, T * (D ? 18 : 10)), q.value < 4e-3 && (q.value = 0), L && T && (m -= T) <= 0 && (m = 0.09, a46.fiapos(b().setY(g.raiz.position.y + 0.4 + 1.3 * Math.random()), 1, { f: 0.5, r: 0.2, d: 0.6, raio: 0.3, abre: 0.6 }));
    }, bate(L, T, q, D) {
      v(T, D ? 11 : 6, D ? 5 : 3.6), a46.fantasma(g, ["#77747f", g.visual.energia], 0.24, D ? 0.5 : 0.36), a46.centelhas(b().addScaledVector(T, 0.3), D ? 12 : 6, h(), { f: 6, t: 0.09, dir: T, d: 0.32, g: 6, alonga: 1.6, raio: 0.15 });
    }, apara(L, T) {
      v(T, 14, 5.4), a46.fantasma(g, ["#a5a1ac", g.visual.energia], 0.34, 0.6);
      let q = g.osso("RightHand", Et());
      a46.clarao(q, h()[0], 0.8), a46.centelhas(q, 16, [...h(), "#ffffff"], { f: 9, t: 0.1, dir: Et(-T.z, 0.35, T.x), firme: 0.7, d: 0.34, g: 5, alonga: 2.2 });
    }, quebra(L, T) {
      g.cor.breu.value = 0, v(T, 20, 5), a46.centelhas(b(), 22, [...h(), "#ffffff"], { f: 9, t: 0.12, dir: T, d: 0.5, g: 9, firme: 0.3 });
    } };
  }, geada: (g) => {
    let m = a46.escudoDeGelo(), b = m.m, h = 0, v = 0, S = () => {
      let q = _(g);
      b.position.copy(d(g, q.clone().negate(), 0.9)).addScaledVector(q, 0.16 - 0.1 * h), b.rotation.set(0.1 * h, Math.atan2(q.x, q.z), 0.05 * h * Math.sin(g.t * 70), "YXZ");
    }, L = R(() => {
      S(), a46.nevoaFria(b.position, _(g), 3, { f: 0.8, r: 0.16, raio: 0.3 }), a46.poDeGelo(b.position, 8, { f: 2 });
    }), T = (q) => (b.visible ? b.position : d(g, q, 0.9)).clone();
    return { passo(q, D) {
      v = Math.max(0, v - D);
      let w = q && !v && g.raiz.visible ? 1 : 0;
      m.k += (w - m.k) * Math.min(1, D * (w ? 24 : 14)), h *= Math.exp(-11 * D), b.visible = m.k > 0.03, b.visible && (S(), m.u.uCresce.value = 1.25 * m.k, m.u.uBanho.value = 0.45 + 0.6 * h), L(q, D);
    }, bate(q, D, w, C) {
      h = C ? 1 : 0.6;
      let z = T(D), P = M(D);
      a46.cacosDeGelo(z, C ? 13 : 6, { f: 5.5, dir: P, t: 0.09, raio: 0.35 }), a46.poDeGelo(z, C ? 14 : 8, { f: 5, dir: P, alonga: 1.6 }), a46.clarao(z, "#c9effb", C ? 0.8 : 0.55);
    }, apara(q, D) {
      h = 1;
      let w = T(D), C = M(D);
      a46.clarao(w, "#ffffff", 1), a46.cacosDeGelo(w, 14, { f: 8, dir: C, firme: 0.6, t: 0.1 }), a46.nevoaFria(w, C, 5, { f: 2.4, r: 0.2, atrito: 3 });
    }, quebra(q, D) {
      let w = T(D);
      v = 0.7, m.k = 0, b.visible = false, a46.cacosDeGelo(w, 34, { f: 7.5, dir: D, firme: 0.3, t: 0.16, d: 0.95, raio: 0.45 }), a46.poDeGelo(w, 20, { f: 6, raio: 0.4 }), a46.nevoaFria(w, D, 6, { f: 2, r: 0.26, raio: 0.4 });
    } };
  }, palma: (g) => {
    let m = (b) => g.osso("RightHand", Et()).addScaledVector(b, -0.16);
    return { passo: R(() => a46.anel(m(_(g).negate()), "#c6cfdb", 0.5, 0.12, 0.2, { lados: 40, fino: true })), bate(b, h, v, S) {
      let L = m(h);
      a46.buraco(L, S ? 0.55 : 0.4, 0.26), a46.estilhaca(L, S ? 9 : 5, ["#c6cfdb", "#ffffff", "#5a6070"], { f: 4.5, g: 5, t: 0.09, dir: M(h), d: 0.35, alonga: 1.8, raio: 0.1 });
    }, apara(b, h) {
      let v = m(h);
      a46.buraco(v, 0.95, 0.4, "#ffffff"), a46.olhoDoVazio(g, 1), a46.estilhaca(v, 14, ["#ffffff", "#c6cfdb", "#ff3a2a"], { f: 7, g: 2, t: 0.11, dir: M(h), d: 0.4, alonga: 2.4, raio: 0.1 });
    }, quebra(b, h) {
      let v = m(h);
      a46.anel(v, "#ff3a2a", 0.2, 1.4, 0.36, { lados: 40 }), a46.estilhaca(v, 22, ["#c6cfdb", "#ffffff", "#ff3a2a", "#232023"], { f: 7, g: 6, t: 0.14, dir: h, d: 0.6, raio: 0.3 });
    } };
  }, manoplas: (g) => {
    let m = [e.cobalto, e.raio], b = (L, T) => (g.osso(L + "ForeArm", o), g.osso(L + "Hand", T), T.lerp(o, 0.2)), h = (L, T, q = 1) => {
      for (let D = 0; D < q; D++) {
        let w = b("Left", Et()), C = b("Right", Et());
        a46.raio(w, C, { cores: m, larg: L, dur: T, torto: 0.34, segue: (z, P) => {
          b("Left", z), b("Right", P);
        } });
      }
    }, v = 0, S = R(() => {
      h(0.06, 0.24, 2), a46.clarao(d(g, _(g).negate(), 0.8), e.cobalto, 0.6);
    });
    return { passo(L, T) {
      S(L, T), L && T && (v -= T) <= 0 && (v = 0.1 + Math.random() * 0.12, h(0.032, 0.13));
    }, bate(L, T, q, D) {
      let w = d(g, T, 0.8), C = M(T);
      h(0.07, 0.2, D ? 3 : 2), a46.anel(w, e.cobalto, 0.18, D ? 1.1 : 0.8, 0.28), a46.centelhas(w, D ? 18 : 11, ["#ffffff", e.raio, e.cobalto], { f: 8, t: 0.12, dir: C, d: 0.35, g: 8, alonga: 1.5, raio: 0.15 });
      for (let z = 0; z < 2; z++) a46.raio(w, w.clone().add(Et().randomDirection().multiplyScalar(0.7)), { cores: m, larg: 0.045, dur: 0.18 });
    }, apara(L, T) {
      h(0.09, 0.26, 3), a46.centelhas(d(g, T, 0.8), 16, ["#ffffff", e.raio], { f: 10, t: 0.13, dir: M(T), d: 0.38, g: 5, alonga: 2.2 });
    }, quebra(L, T) {
      let q = d(g, T, 0.8);
      for (let D = 0; D < 6; D++) a46.raio(q, q.clone().add(Et().randomDirection().multiplyScalar(1.1)), { cores: m, larg: 0.07, dur: 0.28, ramos: 1 });
      a46.centelhas(q, 24, ["#ffffff", e.raio, e.cobalto], { f: 9, t: 0.15, dir: T, d: 0.5, g: 9, alonga: 1.3, firme: 0.3 }), a46.anel(q, e.cobalto, 0.3, 1.6, 0.38);
    } };
  }, jade: (g) => ({ passo: R(() => a46.braceletes(g)), bate(m, b, h, v) {
    let S = d(g, b, 0.8), L = M(b);
    a46.triangulo(S, e.nucleo, 0.2, v ? 1.05 : 0.8, 0.3), a46.triangulo(S, e.eter, 0.12, v ? 0.8 : 0.6, 0.36, true), a46.estilhaca(S, 9, ["#8fc7ae", "#5f9e88", e.nucleo, "#d6f3e4"], { f: 5.5, t: 0.12, dir: L, d: 0.45, g: 7, alonga: 0.8, raio: 0.2 }), a46.octas(S, 4, [e.eter, e.magenta], { f: 3.6, t: 0.05, dir: L, d: 0.6, g: 0 });
  }, apara(m, b) {
    let h = d(g, b, 0.8);
    a46.braceletes(g), a46.estilhaca(h, 14, [e.eter, e.magenta, e.nucleo], { f: 8, t: 0.14, dir: M(b), d: 0.4, g: 1, alonga: 2.4 });
  }, quebra(m, b) {
    let h = d(g, b, 0.8);
    a46.estilhaca(h, 26, ["#8fc7ae", "#5f9e88", e.eter, e.magenta], { f: 7.5, t: 0.17, dir: b, d: 0.7, g: 7, raio: 0.4, firme: 0.3 }), a46.triangulo(h, e.magenta, 0.4, 1.6, 0.4);
  } }), laminas: (g) => {
    let m = (v) => {
      let S = Et(), L = Et();
      return g.gume(v, S, L), [S, L];
    }, b = (v) => {
      let [S, L] = m("Left"), [T, q] = m("Right");
      return t.copy(S).add(L).add(T).add(q).multiplyScalar(0.25).addScaledVector(v, -0.08);
    }, h = (v, S = 0.2) => {
      for (let L of ["Left", "Right"]) {
        let [T, q] = m(L);
        a46.risco(T, q, v, S);
      }
    };
    return { passo: R(() => {
      h("#ffffff");
    }), bate(v, S, L, T) {
      let q = b(S), D = M(S);
      h(T ? e.carmesim : e.prata, 0.16), a46.clarao(q, "#ffffff", T ? 0.8 : 0.55), a46.centelhas(q, T ? 24 : 15, ["#ffffff", "#fff3d2", e.forte, e.carmesim], { f: 9.5, t: 0.12, dir: D, d: 0.38, g: 9, alonga: 1.8, raio: 0.1 });
    }, apara(v, S) {
      let L = b(S);
      h("#ffffff", 0.26), a46.centelhas(L, 20, ["#ffffff", e.carmesim, e.prata], { f: 11, t: 0.13, dir: M(S), d: 0.4, g: 5, alonga: 2.4 });
    }, quebra(v, S) {
      let L = b(S);
      a46.centelhas(L, 26, ["#ffffff", "#fff3d2", e.carmesim], { f: 10, t: 0.15, dir: S, d: 0.5, g: 9, alonga: 1.6, firme: 0.3 }), a46.anel(L, e.carmesim, 0.3, 1.6, 0.36, { fino: true });
    } };
  }, tigre: (g) => {
    // Branco: a lâmina desvia, só um risco dourado. Negro: a lâmina deitada segura o peso, com a sombra da garra por trás.
    let negro = () => g.postura === 1, cor = () => negro() ? ["#d62839", "#0b0b10", "#ff6a72"] : ["#ffc65a", "#ffffff", "#fff3cf"], m = (b, h = 0.2) => {
      let v = Et(), S = Et();
      return g.gume("Right", v, S), a46.risco(v, S, b, h), t.copy(v).lerp(S, 0.45);
    }, garra = (h, k, d) => {
      g.osso(negro() ? "RightHand" : "LeftHand", o);
      let x = Et().set(h.z, 0, -h.x);
      for (let i = -1; i < 2; i++) a46.risco(o.clone().addScaledVector(x, 0.13 * i + 0.1).add(Et().set(0, 0.34 * k, 0)), o.clone().addScaledVector(x, 0.13 * i - 0.1).add(Et().set(0, -0.3 * k, 0)), cor()[0], d);
    };
    return { passo: R(() => {
      let c = cor();
      a46.estilhaca(m(c[0], 0.22), negro() ? 5 : 3, c, { f: 0.9, g: negro() ? -3 : -1.4, t: 0.08, d: 0.45, raio: 0.25 });
    }), bate(b, h, v, S) {
      let c = cor(), L = m(c[1 - +negro()], 0.18).addScaledVector(h, -0.08), T = M(h);
      a46.clarao(L, c[2], S ? 0.8 : 0.5), a46.centelhas(L, S ? 18 : 11, c, { f: negro() ? 6 : 9, t: 0.12, dir: T, d: 0.36, g: 8, alonga: 1.8, raio: 0.1 }), negro() && garra(h, S ? 1.4 : 1, 0.22);
    }, apara(b, h) {
      let c = cor(), v = m("#ffffff", 0.3);
      garra(h, 1.2, 0.26), a46.centelhas(v, 16, c, { f: 11, t: 0.13, dir: M(h), d: 0.4, g: 5, alonga: 2.4 });
    }, quebra(b, h) {
      let c = cor(), v = m(c[0]);
      a46.centelhas(v, 24, c, { f: 10, t: 0.15, dir: h, d: 0.5, g: 9, alonga: 1.6, firme: 0.3 }), a46.anel(v, c[0], 0.3, 1.5, 0.34, { fino: true, lados: 40 });
    } };
  }, katana: (g) => {
    let m = (b, h = 0.2) => {
      let v = Et(), S = Et();
      return g.gume("Right", v, S), a46.risco(v, S, b, h), t.copy(v).lerp(S, 0.45);
    };
    return { passo: R(() => {
      m("#ffffff", 0.24), g.osso("Lotus", o), a46.petalas(o, 5, { f: 1.6, raio: 0.2 });
    }), bate(b, h, v, S) {
      let L = m(S ? e.carmesim : e.prata, 0.18).addScaledVector(h, -0.08), T = M(h);
      a46.clarao(L, "#ffffff", S ? 0.8 : 0.55), a46.centelhas(L, S ? 18 : 11, ["#ffffff", "#fff3d2", e.carmesim], { f: 9, t: 0.12, dir: T, d: 0.36, g: 9, alonga: 1.8, raio: 0.1 }), a46.petalas(L, S ? 10 : 6, { f: 3.6, dir: T, raio: 0.2 });
    }, apara(b, h) {
      let v = m("#ffffff", 0.3);
      a46.centelhas(v, 14, ["#ffffff", e.carmesim, e.prata], { f: 11, t: 0.13, dir: M(h), d: 0.4, g: 5, alonga: 2.4 });
    }, quebra(b, h) {
      let v = m(e.carmesim);
      a46.centelhas(v, 20, ["#ffffff", "#fff3d2", e.carmesim], { f: 10, t: 0.15, dir: h, d: 0.5, g: 9, alonga: 1.6, firme: 0.3 }), a46.petalas(v, 22, { f: 5, dir: h, raio: 0.4 }), a46.anel(v, e.carmesim, 0.3, 1.6, 0.36, { fino: true });
    } };
  }, escudo: (g) => {
    let m = () => (g.osso("LeftHand", t), g.osso("LeftForeArm", o), t.lerp(o, 0.5).addScaledVector(_(g), 0.26));
    return { passo: R(() => {
      let b = _(g), h = m();
      a46.placa(h, b, e.aco, 0.42, 0.62, 0.16), a46.poeira(g.raiz.position, 5, 1.8);
    }), bate(b, h, v, S) {
      let L = m(), T = M(h);
      a46.placa(L, M(h).setY(0).normalize(), e.energia, 0.2, S ? 0.95 : 0.75, 0.24), a46.centelhas(L, S ? 20 : 12, ["#fff3d2", e.aco, "#d9e6f5", e.forte], { f: 8, t: 0.12, dir: T, d: 0.35, g: 9, alonga: 1.3, raio: 0.15 });
    }, apara(b, h) {
      let v = m();
      a46.centelhas(v, 20, ["#fff3d2", e.aco, e.gelo], { f: 10, t: 0.13, dir: M(h), d: 0.4, g: 6, alonga: 2 });
    }, quebra(b, h) {
      let v = m();
      a46.centelhas(v, 28, ["#fff3d2", e.aco, "#d9e6f5"], { f: 9, t: 0.16, dir: h, d: 0.6, g: 10, firme: 0.3 }), a46.anel(v, e.aco, 0.3, 1.6, 0.4);
    } };
  }, haste: (g) => {
    let m = () => {
      let h = Et(), v = Et();
      return g.haste(h, v), [h, v];
    }, b = (h) => (g.osso("LeftHand", t), g.osso("RightHand", o), t.lerp(o, 0.5).addScaledVector(h, -0.12));
    return { passo: R(() => {
      let [h, v] = m();
      a46.risco(h, v, e.forte, 0.22), a46.poeira(g.raiz.position, 5, 1.8), g.carga = 0.6;
    }), bate(h, v, S, L) {
      let [T, q] = m(), D = b(v), w = M(v);
      a46.risco(T, q, L ? e.claro : e.forte, 0.18), a46.anel(D, e.golpe, 0.16, L ? 1 : 0.75, 0.26), a46.centelhas(D, L ? 22 : 13, ["#fff3d2", e.forte, e.golpe, "#ffffff"], { f: 8.5, t: 0.12, dir: w, d: 0.38, g: 9, alonga: 1.5, raio: 0.15 });
    }, apara(h, v) {
      let [S, L] = m();
      a46.risco(S, L, "#ffffff", 0.3), a46.centelhas(b(v), 22, ["#ffffff", e.forte, e.claro], { f: 10.5, t: 0.13, dir: M(v), d: 0.42, g: 6, alonga: 2.2 });
    }, quebra(h, v) {
      let S = b(v);
      a46.centelhas(S, 28, ["#fff3d2", e.forte, e.golpe], { f: 9, t: 0.16, dir: v, d: 0.6, g: 10, firme: 0.3 }), a46.anel(S, e.forte, 0.3, 1.6, 0.4);
    } };
  }, maat: (g) => {
    let m = a46.orbitaDeAreia(), b = (L) => (g.osso("LeftHand", t), g.osso("RightHand", o), L.copy(t).lerp(o, 0.5)), h = Et(), v = () => {
      let L = Et(), T = Et();
      return g.haste(L, T), [L, T];
    }, S = R(() => {
      let [L, T] = v();
      a46.risco(L, T, "#2fe0d0", 0.24), a46.graos(g.raiz.position.clone().setY(0.1), 12, { f: 2.4, cima: 1.2 });
    });
    return { passo(L, T) {
      S(L, T), m.passo(L, T, b, _(g));
    }, bate(L, T, q, D) {
      let w = b(h).clone().addScaledVector(T, -0.2), C = M(T), [z, P] = v();
      m.bate(), a46.risco(z, P, D ? "#eafffb" : "#2fe0d0", 0.18), a46.graos(w, D ? 26 : 16, { f: 4.6, dir: C, cima: 0.5, d: 0.5 }), a46.anel(w, "#2fe0d0", 0.2, D ? 1.1 : 0.8, 0.28), a46.centelhas(w, D ? 10 : 6, ["#fff3d2", "#f4d58a", "#2fe0d0"], { f: 7.5, t: 0.11, dir: C, d: 0.34, g: 8, alonga: 1.5, raio: 0.12 });
    }, apara(L, T) {
      let q = b(h).clone(), [D, w] = v();
      m.bate(), a46.risco(D, w, "#ffffff", 0.3), a46.graos(q, 34, { f: 7, dir: M(T), cima: 0.4, d: 0.6 }), a46.poDeAreia(q, M(T), 10, { f: 4, r: 0.08, d: 0.38, atrito: 3.6 }), a46.placa(q, M(T).setY(0).normalize(), "#2fe0d0", 0.3, 1.1, 0.3);
    }, quebra(L, T) {
      let q = b(h).clone();
      a46.graos(q, 44, { f: 6, cima: 0.8, raio: 0.5, d: 0.8 }), a46.poDeAreia(q, T, 14, { f: 3.2, r: 0.11, d: 0.5 }), a46.anel(q, "#2fe0d0", 0.3, 1.7, 0.4);
    } };
  } };
  return (g, m) => E[m](g);
}
var co = (a46 = 0, e = 0, t = 0) => new s0(a46, e, t), a_ = co(0, 1, 0), eO = (a46, e = 0, t = 1) => Math.min(t, Math.max(e, a46)), Cs = (a46, e) => a46 + Math.random() * (e - a46), w00 = new W0("#050816"), C00 = new _o(2, 2), D00 = (() => {
  let t = [], o = (n, s) => {
    let i = (s + n % 2 * 0.5) / 6 * Math.PI * 2, c = (1.25 - 0.55 * Math.sin(n / 9 * Math.PI)) * (0.82 + 0.36 * Math.abs(Math.sin(n * 5.3 + s * 2.7))), l = 0.34 * Math.sin(n * 2.4) * (n ? 1 : 0), A = 0.3 * Math.cos(n * 3.1) * (n ? 1 : 0);
    return [l + Math.cos(i) * c, n / 9, A + Math.sin(i) * c];
  };
  for (let n = 0; n < 9; n++) for (let s = 0; s < 6; s++) {
    let i = o(n, s), c = o(n, (s + 1) % 6), l = o(n + 1, s), A = o(n + 1, (s + 1) % 6);
    t.push(...i, ...l, ...c, ...c, ...l, ...A);
  }
  let r = [];
  for (let n = 0; n < t.length / 9; n++) {
    let s = [0.1, 1, 0.35, 0.7, 0, 0.5, 0.2][n % 7];
    for (let i = 0; i < 3; i++) r.push(4e-3 + 0.012 * s, 6e-3 + 0.022 * s, 0.02 + 0.075 * s);
  }
  return new ue().setAttribute("position", new Z0(t, 3)).setAttribute("color", new Z0(r, 3));
})();
function tO({ cena: a46, camera: e, nasce: t, veu: o, luz: r, estilhaca: n, pedras: s, clarao: i, anel: c, racha: l, placa: A }) {
  let p = co(), u = co(), d = co(), f = co(), x = co(), M = co(), R = co(), _ = new W0(), E = new W0(), g = new W0();
  function m(C, z, { cores: P = ["#2f6bff", "#a9d4ff"], larg: F = 0.07, dur: U = 0.16, torto: I = 0.22, ramos: B = 0, chao: V = false, segue: G = null, miolo: H = null } = {}) {
    C = C.clone(), z = z.clone();
    let N = Math.round(eO(C.distanceTo(z) / 0.32, 3, 13)), k = 4, K = N + B * k, W = new Float32Array(K * 36), $ = new Float32Array(K * 48), X = new ue();
    X.setAttribute("position", new et(W, 3)), X.setAttribute("color", new et($, 4));
    let J = new k0(X, o({ vertexColors: true, depthWrite: false }));
    J.frustumCulled = false, J.renderOrder = 7, J.userData.proprio = true, _.set(P[0]), E.set(P[1] || P[0]);
    let n0 = H ? g.set(H) : w00, g0 = (o0, c0, l0) => {
      $[o0 * 4] = c0.r, $[o0 * 4 + 1] = c0.g, $[o0 * 4 + 2] = c0.b, $[o0 * 4 + 3] = l0;
    };
    for (let o0 = 0; o0 < K; o0++) for (let c0 = 0; c0 < 6; c0++) g0(o0 * 6 + c0, o0 % 3 === 1 ? E : _, o0 < N ? 1 : 0.9), g0((K + o0) * 6 + c0, n0, 1);
    let a0 = (o0, c0, l0, y0) => {
      let U0 = o0.length - 1, Y0 = [];
      for (let x0 = 0; x0 <= U0; x0++) x.copy(o0[Math.min(U0, x0 + 1)]).sub(o0[Math.max(0, x0 - 1)]), V ? R.crossVectors(x, a_) : R.crossVectors(x, M.copy(e.position).sub(o0[x0])), R.lengthSq() < 1e-9 && R.set(1, 0, 0), Y0.push(R.normalize().clone().multiplyScalar(l0 + (y0 - l0) * x0 / U0));
      for (let [x0, le] of [[0, 1], [K, 0.5]]) for (let he = 0; he < U0; he++) {
        let ve = (x0 + c0 + he) * 18, J0 = o0[he], Pe = o0[he + 1], Se = Y0[he], re = Y0[he + 1], M0 = (i0, P0, xe) => {
          W[ve++] = i0.x + P0.x * xe, W[ve++] = i0.y + P0.y * xe, W[ve++] = i0.z + P0.z * xe;
        };
        M0(J0, Se, le), M0(J0, Se, -le), M0(Pe, re, le), M0(Pe, re, le), M0(J0, Se, -le), M0(Pe, re, -le);
      }
    }, p0 = (o0, c0, l0, y0, U0) => {
      let Y0 = o0.distanceTo(c0);
      x.copy(c0).sub(o0).normalize(), V ? d.crossVectors(x, a_).normalize() : d.crossVectors(x, Math.abs(x.y) > 0.9 ? co(1, 0, 0) : a_).normalize(), f.crossVectors(x, d);
      let x0 = d.clone(), le = f.clone(), he = y0 * Math.sqrt(Y0);
      return Array.from({ length: l0 + 1 }, (ve, J0) => {
        let Pe = o0.clone().lerp(c0, J0 / l0);
        return J0 && (J0 < l0 || !U0) && (Pe.addScaledVector(x0, (J0 % 2 ? 1 : -1) * Cs(0.35, 1) * he), V || Pe.addScaledVector(le, Cs(-0.7, 0.7) * he)), Pe;
      });
    }, Q = () => {
      G?.(C, z);
      let o0 = p0(C, z, N, I, true), c0 = C.distanceTo(z);
      a0(o0, 0, F, F * 0.28);
      for (let l0 = 0; l0 < B; l0++) {
        let y0 = 1 + Math.floor(Math.random() * Math.max(1, N - 2)), U0 = o0[y0], Y0 = co().copy(z).sub(C).normalize();
        p.randomDirection(), V && (p.y = 0), Y0.addScaledVector(p, 0.95).normalize(), a0(p0(U0, co().copy(U0).addScaledVector(Y0, c0 * Cs(0.16, 0.36)), k, I * 0.9, false), N + l0 * k, F * 0.6, 4e-3);
      }
      X.attributes.position.needsUpdate = true;
    }, r0 = 0;
    return Q(), t(J, U, (o0, c0) => {
      r0 += c0, r0 > 0.045 && (r0 = 0, Q()), J.material.opacity = o0 < 0.6 ? 1 : (1 - o0) / 0.4;
    });
  }
  let b = (C) => [[new it({ vertexColors: true, fog: false }), 1, 2], [new it({ color: C[0], side: Pt, fog: false }), 1.24, 1], [new it({ color: C[1], side: Pt, fog: false }), 1.36, 0], [r({ color: C[0], side: Pt, opacity: 0.4 }), 1.9, 4]].map(([z, P, F]) => {
    let U = new k0(D00, z);
    return U.userData.k = P, U.renderOrder = F, U.frustumCulled = false, U;
  }), h = () => new k0(C00, new Wa({ transparent: true, depthTest: false, depthWrite: false, uniforms: { uK: { value: 0 } }, vertexShader: "void main(){gl_Position=vec4(position.xy,0.,1.);}", fragmentShader: "uniform float uK;void main(){gl_FragColor=vec4(.016,.024,.102,uK);}" }));
  function v(C = 0.5, z = 0.2) {
    let P = h();
    P.renderOrder = 3, P.frustumCulled = false, t(P, z, (F) => {
      P.material.uniforms.uK.value = C * (F < 0.25 ? 1 : ((1 - F) / 0.75) ** 1.5);
    });
  }
  let S = (C, z) => co().copy(C).add(co().randomDirection().multiplyScalar(z)), L = (C, z) => {
    let P = co();
    return C.osso(z, P), P;
  }, T = (C, z) => {
    let P = L(C, z + "ForeArm"), F = L(C, z + "Hand"), U = p.copy(F).sub(P).normalize().clone();
    return [P.lerp(F, 0.25), F.addScaledVector(U, 0.12)];
  }, q = ["Head", "Spine2", "Spine", "Hips", "LeftArm", "RightArm", "LeftForeArm", "RightForeArm", "LeftLeg", "RightLeg"], D = (C, z, P, F) => {
    for (let U = 0; U < P; U++) {
      let I = q[Math.floor(Math.random() * q.length)], B = L(C, I);
      m(S(B, 0.22), S(L(C, "Spine2"), 0.42), { cores: z, larg: 0.045, dur: 0.22, torto: 0.26, ...F });
    }
  }, w = (C, z, P, F) => n(C, z, P, { f: 5, g: 3, t: 0.1, d: 0.34, alonga: 2, ...F });
  return { raio: m, escurece: v, amostraRaio: () => [h(), ...b(["#fff", "#fff"])], faisca(C, z, P) {
    let F = Math.random(), U = Math.random() < 0.5 ? "Left" : "Right";
    if (P > 0.9 && F < 0.28) {
      let V = L(C, "Head").add(co(0, 0.2, 0));
      m(V, S(V, 0.3).add(co(0, 0.16, 0)), { cores: z, larg: 0.032, dur: 0.13 });
      return;
    }
    if (P > 0.9 && F < 0.5) {
      let V = L(C, "LeftArm");
      m(S(V, 0.16), S(V, 0.4).add(co(0, 0.12, 0)), { cores: z, larg: 0.036, dur: 0.14 });
      return;
    }
    let [I, B] = T(C, U);
    m(S(I, 0.1), S(B, 0.12), { cores: z, larg: 0.028 + 0.014 * P, dur: 0.13, torto: 0.24 }), Math.random() < 0.4 && w(B, 1, z, { f: 1.6, t: 0.06 });
  }, eletriza(C, z, P) {
    for (let B of ["Left", "Right"]) {
      let [V, G] = T(C, B);
      for (let H = 0; H < z; H++) m(S(V, 0.12), S(G, 0.14), { cores: P, larg: 0.05, dur: 0.2 + H * 0.05 });
      i(G, P[0], 0.35 + z * 0.12), w(G, 3 + z * 2, P);
    }
    if (z < 3) return;
    let F = L(C, "Head"), U = L(C, "LeftArm"), I = C.raiz.position;
    for (let B = 0; B < 3; B++) m(S(F, 0.1).add(co(0, 0.2, 0)), S(F, 0.4).add(co(0, 0.5, 0)), { cores: P, larg: 0.045, dur: 0.3 });
    for (let B = 0; B < 3; B++) m(S(U, 0.15), S(U, 0.55).add(co(0, 0.2, 0)), { cores: P, larg: 0.05, dur: 0.3 });
    c(I, P[0], 0.4, 1.8, 0.4, { chao: true }), c(L(C, "Spine2"), P[1], 0.4, 1.3, 0.34, { fino: true });
  }, trovao(C, z, P, F) {
    m(co(z.x + Cs(-0.6, 0.6), z.y + 5.5, z.z + Cs(-0.6, 0.6)), z, { cores: F, larg: 0.17, dur: 0.26, torto: 0.2, ramos: 3 }), v(0.3, 0.14), D(C, F, 5), i(z, F[0], 1.5), c(z, F[1], 0.2, 1.5, 0.34), w(z, 20, [...F, "#ffffff"], { f: 9, dir: P, t: 0.15, d: 0.45 }), l(co(z.x, 0.02, z.z), 1.1, F[0]);
  }, risca(C, z, P) {
    for (let F = 0; F < P; F++) {
      let U = L(C, ["Spine2", "LeftFoot", "RightFoot", "Hips"][Math.floor(Math.random() * 4)]);
      w(U, 2, [z[0], "#14205c", z[1]], { f: 1.4, g: 0, d: 0.4, t: 0.12, raio: 0.25 }), Math.random() < 0.45 && m(S(U, 0.2), S(U, 0.7), { cores: z, larg: 0.04, dur: 0.2 });
    }
  }, carregaTrovao(C, z, P) {
    let F = C.b, U = new Te(), I = 0;
    c(C.p, P[0], 2.6, 0.4, z, { chao: true, fino: true }), c(C.p, P[1], 1.7, 0.3, z * 0.8, { chao: true, fino: true }), t(U, z, (B, V) => {
      if (!(!V || !/^habilidade/.test(F.nomeAcao || "")) && (F.carga = 1.2, I -= V, !(I > 0))) {
        I = 0.05 - 0.02 * B;
        for (let G of ["Left", "Right"]) {
          let H = T(F, G)[1], N = Math.random() * 6.283, k = Cs(0.8, 1.7);
          m(co(C.p.x + Math.cos(N) * k, Math.random() < 0.6 ? 0.04 : Cs(1.8, 2.8), C.p.z + Math.sin(N) * k), H, { cores: P, larg: 0.045 + 0.03 * B, dur: 0.15, ramos: 1 }), w(H, 2, P, { f: 2.2 });
        }
        B > 0.5 && m(T(F, "Left")[1], T(F, "Right")[1], { cores: P, larg: 0.07, dur: 0.12, torto: 0.3 });
      }
    });
  }, pilar(C, z, P, F) {
    let U = new Te(), I = 11, B = F ? 0.5 : 0.4, V = b(P);
    U.add(...V), U.position.set(C.x, 0, C.z);
    let G = 0;
    t(U, F ? 0.85 : 0.72, (k, K) => {
      G -= K, G <= 0 && (G = 0.05, U.rotation.y = Math.random() * 6.283, U.userData.r = Cs(0.86, 1.14));
      let W = eO(k / 0.12), $ = k < 0.55 ? 1 : ((1 - k) / 0.45) ** 1.6;
      for (let X of V) {
        let J = B * X.userData.k * U.userData.r * (0.25 + 0.75 * $) * (X.userData.k > 1.5 ? $ : 1);
        X.scale.set(J, I * W, J);
      }
      V[3].material.opacity = 0.4 * $, U.visible = k < 0.97;
    }), v(F ? 0.62 : 0.52, 0.26), i(co(C.x, 0.9, C.z), P[0], 2.6), i(co(C.x, 0.5, C.z), "#ffffff", 1.3);
    for (let k = 0; k < (F ? 6 : 4); k++) {
      let K = Math.random() * 6.283, W = Cs(0.5, 1);
      m(co(C.x + Math.cos(K) * W, I * 0.8, C.z + Math.sin(K) * W), co(C.x + Math.cos(K) * W * 0.5, 0.05, C.z + Math.sin(K) * W * 0.5), { cores: P, larg: 0.12, dur: Cs(0.3, 0.6), torto: 0.26, ramos: 2 });
    }
    let N = F ? 13 : 10;
    for (let k = 0; k < N; k++) {
      let K = (k + Math.random() * 0.6) / N * 6.283, W = z * Cs(0.8, 1.15);
      m(co(C.x + Math.cos(K) * 0.3, 0.06, C.z + Math.sin(K) * 0.3), co(C.x + Math.cos(K) * W, 0.06, C.z + Math.sin(K) * W), { cores: P, larg: 0.13, dur: Cs(0.4, 0.75), torto: 0.24, ramos: 2, chao: true });
    }
    c(C, P[1], 0.4, z * 1.12, 0.4, { chao: true }), c(C, P[0], 0.3, z * 0.9, 0.55, { chao: true }), c(C, P[0], 0.3, z * 1.4, 0.7, { chao: true, fino: true }), l(C, z * 0.8, P[0]), s(co(C.x, 0.2, C.z), 20, ["#5d6470", "#3d424e", "#7b828e"], { f: 8, cima: 2.6, t: 0.17, d: 0.9, g: 15, raio: 0.5 }), w(co(C.x, 0.5, C.z), 34, [...P, "#ffffff"], { f: 11, cima: 2, t: 0.18, d: 0.6, g: 6, raio: 0.5 });
  }, canaliza(C, z, P) {
    Math.random() < 0.55 && m(L(C, Math.random() < 0.6 ? "RightHand" : "LeftHand"), S(L(z, "Spine2"), 0.16), { cores: P, larg: 0.06, dur: 0.14, torto: 0.3 }), Math.random() < 0.6 && D(z, P, 1, { larg: 0.05, dur: 0.18 }), Math.random() < 0.4 && w(L(z, "Spine2"), 2, P);
  }, queimaRoupa(C, z, P) {
    v(0.58, 0.26), i(C, P[0], 2.2), i(C, "#ffffff", 1);
    for (let F = 0; F < 4; F++) A(C.clone().addScaledVector(z, 0.25 + F * 0.5), z, P[F % 2], 0.2, 1.5 - F * 0.22, 0.3 + F * 0.06);
    for (let F = 0; F < 7; F++) {
      p.randomDirection().multiplyScalar(0.55);
      let U = z.clone().add(p).normalize();
      m(C, C.clone().addScaledVector(U, Cs(1.8, 3.2)), { cores: P, larg: 0.1, dur: Cs(0.2, 0.36), ramos: 2 });
    }
    w(C, 26, [...P, "#ffffff"], { f: 11, dir: z, t: 0.15, d: 0.4 });
  }, estatica(C, z, P, F) {
    for (let U = 0; U < 4; U++) m(C, S(L(P, q[U * 2 % q.length]), 0.12), { cores: F, larg: 0.06, dur: 0.24, ramos: 1 });
    c(C, F[0], 0.2, 1.8, 0.34), A(C, z, F[1], 0.2, 1, 0.26), D(P, F, 3), w(C, 14, [...F, "#ffffff"], { f: 8, dir: z });
  }, raioDoCeu(C, z) {
    v(0.4, 0.24);
    for (let P = 0; P < 2; P++) m(co(C.x + Cs(-1.4, 1.4), C.y + 8, C.z + Cs(-1.4, 1.4)), C, { cores: z, larg: P ? 0.1 : 0.2, dur: 0.34, torto: 0.24, ramos: 4 });
    i(C, z[0], 1.8), i(C, "#ffffff", 0.8), c(C, z[1], 0.2, 1.7, 0.4), w(C, 26, [...z, "#ffffff"], { f: 8, g: 8, t: 0.14, d: 0.7 }), c(co(C.x, 0.05, C.z), z[0], 0.4, 2.6, 0.5, { chao: true });
  }, relampago(C, z, P) {
    m(C, z, { cores: P, larg: 0.13, dur: 0.3, torto: 0.26, ramos: 2 });
  }, percorre: D };
}
function aO(a46) {
  let { T: e, fx: t, lut: o, b: r, dir: n, lado: s, p0: i } = a46, c = a46.lume, l = a46.estado(c, { topo: 7 }), A = a46.replica({ u: l }), p = new e.Matrix4(), u = new e.Matrix4(), d = new e.Matrix4(), f = d0(), x = d0(), M = d0(), R = d0(), _ = d0(), E = a46.alvo(d0());
  l.uGrao.value = 9, l.uTom.value.set("#050308"), l.uTinge.value = 1;
  let g = 23, m = new e.Shape(), b = Math.atan2(E.x - i.x, E.z - i.z) - o.dir, h = E.distanceTo(i);
  for (let I = 0; I < g * 2; I++) {
    let B = I / (g * 2) * j0, V = I % 2 ? 0.95 + 0.2 * f0(I) : 1.5 + 0.75 * f0(I * 3);
    m[I ? "lineTo" : "moveTo"](Math.sin(B) * V, -Math.cos(B) * V);
  }
  let v = a46.veu(new e.ShapeGeometry(m).rotateX(-Math.PI / 2), "#07040d", { soma: false, op: 0.86, ordem: 1 }), S = a46.veu(v.geometry, c, { op: 0.5, ordem: 0 });
  v.position.y = 0.026, S.position.y = 0.02;
  let L = [];
  for (let I = 0; I <= 14; I++) {
    let B = I / 14, V = (0.62 * (1 - B) + 0.16) * (I === 14 ? 0 : 1) * (I % 2 ? 1.25 : 0.8), G = B * (h + 0.5), H = Math.sin(B * 9) * 0.22 * B;
    L.push([G, H + V, H - V]);
  }
  let T = [];
  for (let I = 0; I < 14; I++) {
    let [B, V, G] = L[I], [H, N, k] = L[I + 1];
    T.push(V, 0, B, G, 0, B, N, 0, H, G, 0, B, k, 0, H, N, 0, H);
  }
  let q = a46.veu(new e.BufferGeometry().setAttribute("position", new e.Float32BufferAttribute(T, 3)), "#07040d", { soma: false, op: 0.86, ordem: 1 });
  q.rotation.y = b, q.position.y = 0.024;
  let D = N0(Y(we([[0.2, 0, 0.14], [-0.22, 0, 0.12], [0.03, 0, -0.24], [0.12, 0.7, 0.12], [-0.1, 0.62, 0.08], [0, 0.7, -0.1], [0.02, 1.55, 0.36]]), "#17101f", { tom: 0.25 })), w = 9, C = a46.estado(c, { topo: 3 });
  C.uBanho.value = 0.9;
  let z = a46.malha(D, { n: w, u: C, larg: 0.02, onde: a46.raiz }), P = new e.BufferGeometry().setAttribute("position", new e.Float32BufferAttribute([-1, 0.25, 0, 0, 0.16, 0.02, -0.1, -0.28, 0.02, -0.1, -0.28, 0.02, 0, 0.16, 0.02, 1, -0.2, 0], 3)), F = [1, -1].map((I) => {
    let B = a46.veu(P, "#ffffff", { onde: a46.raiz, ordem: 8 }), V = a46.veu(P, c, { onde: a46.raiz, ordem: 7 });
    return { s: I, o: B, a: V };
  }), U = 0;
  return { clima: { ceu: "#5a4690", nevoa: "#3a2c5c", luz: "#b9a2ff", sol: 0.62, hemi: "#7c6cba", claro: 0.85 }, quando: [0.2, 1.4], resto: 0.95, marcos: [[0.3, () => {
    a46.som("veu"), a46.som("aura");
  }], [0.82, () => {
    a46.som("nevoa"), t.fissuras?.(a46.mundo(0, 0, -0.9), 1.7, ["#1a1028", c, "#ffffff"], 2.6);
  }], [1.5, () => {
    a46.som("terror"), a46.osso("Head", _), t.clarao(_, c, 0.9), t.anel(i, c, 0.6, 7, 0.8, { chao: true, fino: true });
  }], [2.62, () => {
    a46.som("estouro"), t.treme?.(0.12);
  }]], anda({ t: I, dt: B, relogio: V, vivo: G, fim: H }) {
    let N = h0(I, 0.12, 0.72), k = I < 0.8 ? 0 : Ue((I - 0.8) / 0.72, 1.1), K = ee(2.4 * N, 3.05, h0(I, 0.8, 1.5)), W = ee(1, 3.05, h0(I, 0.5, 1.5)), $ = k * Math.PI / 2, X = Ge(H), J = 1 + 0.012 * Math.sin(V * 2.1), n0 = 0.1 * h0(I, 2.5, 2.75) + 0.02 * Math.sin(V * 1.3), g0 = $ + n0;
    x.copy(n).multiplyScalar(-Math.cos(g0)).addScaledVector(d0(0, 1, 0), Math.sin(g0)).multiplyScalar(Math.max(1e-3, K * J)), M.copy(n).multiplyScalar(Math.sin(g0)).addScaledVector(d0(0, 1, 0), Math.cos(g0)).multiplyScalar(ee(0.02, 3.05, h0(I, 0.86, 1.4))), f.copy(s).multiplyScalar(W), R.copy(i).addScaledVector(n, -1.75 * h0(I, 0.6, 1.4) + (a46.mata?.avanca || 0)), R.y = 0.035 - 2.4 * X * X, u.makeBasis(f, x, M).setPosition(R), d.makeBasis(s, d0(0, 1, 0), n).transpose(), p.copy(u).multiply(d).multiply(new e.Matrix4().makeTranslation(-o.p.x, -o.p.y, -o.p.z)), A.poe(p), l.uTinge.value = ee(1, 0.8, h0(I, 0.95, 1.6)), l.uBanho.value = 0.62 * h0(I, 0.8, 1.35), l.uSome.value = X, l.uEscuro.value = 0.8;
    let a0 = Math.max(1e-3, (0.25 + 0.95 * h0(I, 0.05, 0.6)) * (1 + 0.55 * h0(I, 0.8, 1.5)) * (1 - X));
    v.scale.setScalar(a0), S.scale.setScalar(a0 * 1.045), v.rotation.y = S.rotation.y = 0.05 * Math.sin(V * 0.9), q.scale.set(1, 1, Math.max(1e-3, h0(I, 1.5, 2.2) * (1 - X))), S.material.opacity = 0.42 + 0.12 * Math.sin(V * 5), a46.osso("Head", _);
    let p0 = _.clone().addScaledVector(n, 0.135);
    p0.y += 0.075;
    for (let { s: Q, o: r0, a: o0 } of F) {
      let c0 = p0.clone().addScaledVector(s, Q * 0.052).applyMatrix4(p), l0 = Ue((I - 1.42) / 0.16) * (1 - h0(I, 3.1 + 9, 13)) * (1 - X), y0 = V % 2.3 < 0.07 ? 0.1 : 1;
      for (let [U0, Y0] of [[r0, 1], [o0, 1.9]]) U0.position.copy(c0), U0.rotation.set(0, o.dir, 0), U0.scale.set(-Q * 0.13 * Y0 * l0 || 1e-4, 0.2 * Y0 * l0 * y0 || 1e-4, 1);
    }
    for (let Q = 0; Q < w; Q++) {
      let r0 = Q / w * j0 + 0.2, o0 = Ue((I - 1.95 - Q * 0.028) / 0.2) * (1 - X), c0 = 1.35 + 0.18 * (Q % 2);
      me(z, Q, [E.x + Math.sin(r0) * c0, -0.05, E.z + Math.cos(r0) * c0], [0.1 + 0.22 * h0(I, 2.6, 2.78), r0 + Math.PI, 0], [o0 * (0.8 + 0.4 * f0(Q)), o0 * (0.75 + 0.5 * f0(Q + 5)), o0]);
    }
    if (U -= B, G && I > 0.5) for (; U < 0; ) {
      U += 0.035;
      let Q = Math.random() * j0, r0 = 0.5 + Math.random() * 1.9;
      t.nevoa(a46.mundo(Math.cos(Q) * r0, 0.1, Math.sin(Q) * r0 - 0.9), 1, { f: 0.3, r: 0.16 + 0.12 * Math.random(), d: 0.9, sobe: 1.3, cor: c }), Math.random() < 0.4 && t.estilhaca(a46.mundo(Math.cos(Q) * r0 * 1.4, 0.1, Math.sin(Q) * r0 * 1.4 - 0.6), 1, [c, "#ffffff", "#3a2466"], { f: 0.5, g: -3.4, cima: 2, d: 1, t: 0.07, raio: 0.05, alonga: 1.4 });
    }
  } };
}
function oO(a46) {
  let { T: e, fx: t, lut: o, b: r, dir: n, lado: s, p0: i } = a46, c = a46.lume, l = a46.estado(c, { topo: 9 }), A = a46.estado(c, { topo: 10 }), p = a46.replica({ u: l, ossos: /^(Left|Right)(ForeArm|Hand)/ }), u = a46.alvo(d0()), d = new e.Matrix4(), f = d0(), x = d0(), M = d0(), R = d0(), _ = [c, "#d9ecff"], E = 4.6;
  l.uGrao.value = 10;
  let g = N0(Y(ht(1, 3, [1.25, 0.62, 1], 26), (z, P) => P.y > 0.35 ? "#5d667c" : P.y > -0.3 ? "#454d66" : "#39405a")), m = 74, b = a46.malha(g, { n: m, u: A, larg: 0.035, sombra: false }), h = Array.from({ length: m }, (z, P) => {
    let F = Math.sqrt((P + 0.5) / m);
    return { a: P * 2.39996, r: 3 + 6.4 * F, y: 8.9 + 1.3 * f0(P) - 0.7 * F, s: 0.8 + 0.8 * f0(P + 9) + 0.5 * F, w: 0.9 - 0.55 * F };
  }), v = a46.malha(g, { n: 14, u: A, larg: 0.03, onde: a46.raiz, sombra: false }), S = 0, L = 0, T = 0, q = (z, P, F = {}) => t.raio(z, P, { cores: _, larg: 0.12, dur: 0.2, torto: 0.2, ramos: 2, ...F }), D = (z, P) => a46.mundo(z, 7.2, P), w = (z) => {
    S = z, a46.som("trovao");
  }, C = (z = d0()) => z.copy(M).add(R).multiplyScalar(0.5);
  return { clima: { ceu: "#56618c", nevoa: "#39435e", luz: "#b8d2ff", sol: 0.55, hemi: "#7d8cc4", claro: 0.8 }, quando: [0.25, 1.1], resto: 0.8, marcos: [[0.38, () => {
    a46.som("manoplas"), a46.som("zumbe"), S = 0.5;
    let z = a46.osso("LeftHand").lerp(a46.osso("RightHand", d0()), 0.5);
    t.clarao(z, c, 0.8), t.estilhaca(z, 14, _, { f: 6, g: 2, t: 0.1, d: 0.4, alonga: 2 });
  }], [0.95, () => {
    w(0.6), q(D(-2.6, -2.4), a46.mundo(-2.7, 0, -2.2));
  }], [1.18, () => {
    w(0.6), q(D(2.8, -2), a46.mundo(2.8, 0, -1.8));
  }], [1.56, () => {
    w(1.5), a46.som("manoplas"), a46.som("subgrave"), t.treme?.(0.3);
    let z = C();
    t.clarao(z, c, 4.4), t.clarao(z, "#ffffff", 2), t.anel(z, c, 0.6, 5.2, 0.5), t.anel(z, "#ffffff", 0.4, 3.6, 0.36, { fino: true }), t.estilhaca(z, 40, _, { f: 14, g: 5, t: 0.24, d: 0.7, alonga: 2.4, raio: 0.7 }), q(D(0, -1.4), z, { larg: 0.3, dur: 0.34, ramos: 4 });
    for (let P = 0; P < 4; P++) q(z, a46.mundo((P - 1.5) * 2.4, 0, -2.6 + P % 2 * 1.2), { larg: 0.14, dur: 0.3 });
  }], [2.62, () => {
    w(1.7), a46.som("terremoto"), t.treme?.(0.3);
    for (let z of [M, R]) {
      let P = z.clone().setY(0.05);
      t.clarao(P.clone().setY(0.6), c, 2.8), t.anel(P, c, 0.5, 4.2, 0.55, { chao: true }), t.racha(P, 2.6, c), t.pedras(P, 12, ["#7d7c84", "#5d5c66", "#94929a"], { f: 7, cima: 2.4, t: 0.2, d: 0.9, g: 12, raio: 0.8 }), t.poeira(P, 14, 4.5), q(P.clone().setY(0.3), u.clone().setY(0.15), { larg: 0.2, dur: 0.42, chao: true, ramos: 3 });
    }
    for (let z = 0; z < 5; z++) {
      let P = z / 5 * j0;
      q(D(u.clone().sub(i).dot(s) + Math.sin(P) * 1.5, u.clone().sub(i).dot(n) + Math.cos(P) * 1.5), u.clone().add(d0(Math.sin(P) * 1.6, 0, Math.cos(P) * 1.6)), { larg: 0.13, dur: 0.24 + z * 0.05 });
    }
  }], [3.05, () => {
    S = 0.5;
  }]], anda({ t: z, dt: P, relogio: F, vivo: U, fim: I }) {
    let B = Ge(I), V = h0(z, 0.85, 1.35), G = h0(z, 0.2, 1.2) * (1 - B);
    S = Math.max(0, S - P * 3.6), l.uSome.value = Math.max(1 - V, B), l.uBanho.value = 0.7 + S * 1.3, A.uBanho.value = 0.05 + 0.6 * S, a46.osso("Spine2", f), x.copy(i).addScaledVector(n, ee(-1.9, -1.25, h0(z, 2.4, 2.62)) + (a46.mata?.avanca || 0)), x.y = ee(7.4, 3.85, h0(z, 0.8, 1.4)) - 0.75 * h0(z, 2.4, 2.62) + 0.06 * Math.sin(F * 2.4) + 2.4 * B + (a46.mata?.ergue || 0), p.poe(Xl(f, x, E, 0, d));
    for (let [H, N] of [["LeftHand", M], ["RightHand", R]]) a46.osso(H, N).applyMatrix4(d);
    if (h.forEach((H, N) => {
      let k = H.a + F * H.w * 0.5, K = H.s * Ue(Ie(G * 1.7 - N / m * 0.7), 0.8);
      me(b, N, [Math.sin(k) * H.r, H.y + 0.12 * Math.sin(F * 1.3 + N) + (1 - G) * 1.5, Math.cos(k) * H.r - 1.6], [0, k, 0], K);
    }), ["Left", "Right"].forEach((H, N) => {
      let k = a46.osso(H + "ForeArm").applyMatrix4(d);
      for (let K = 0; K < 7; K++) {
        let W = K / 7 * j0 + F * 1.5, $ = (0.36 + 0.24 * f0(K + N * 7)) * V * (1 - B);
        me(v, N * 7 + K, [k.x + Math.sin(W) * 0.55, k.y + 0.28 * Math.sin(W * 2 + 1), k.z + Math.cos(W) * 0.55], [0, W, 0], $);
      }
    }), !!U) {
      if (L -= P, T -= P, z > 1.05 && L < 0) {
        L = 0.085;
        let H = Math.random() < 0.5 ? M : R;
        q(H.clone().add(d0(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(1.5)), H.clone().add(d0(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(1.9)), { larg: 0.075, dur: 0.12, ramos: 1, torto: 0.35 });
      }
      if (z > 0.6 && T < 0) {
        T = 0.2 + Math.random() * 0.3, S = Math.max(S, 0.35);
        let H = Math.random() * j0, N = 2.5 + Math.random() * 4;
        q(D(Math.sin(H) * 1.5, Math.cos(H) * 1.5 - 1.6), a46.mundo(Math.sin(H) * N, 6.6, Math.cos(H) * N - 1.6), { larg: 0.09, dur: 0.16 });
      }
    }
  } };
}
function rO(a46) {
  let { T: e, fx: t, lut: o, dir: r, lado: n, p0: s } = a46, i = "#b6d92e", c = ["#39431c", "#2f3818", "#485422"], l = a46.estado(i, { topo: 7 }), A = a46.estado(i, { topo: 3 }), p = a46.replica({ u: l, ossos: /^Right(ForeArm|Hand)/ }), u = a46.alvo(d0()), d = new e.Matrix4(), f = d0(), x = d0(), M = d0(), R = 4.5, _ = u.clone().sub(s), E = _.dot(r), g = _.dot(n);
  l.uGrao.value = 8, A.uBanho.value = 0.12;
  let m = [[2.7, "#93a834", 0.014, 0.75], [2.6, "#4d5a22", 0.02, 0.96], [1.75, "#333c19", 0.026, 0.9]].map(([B, V, G, H], N) => {
    let k = a46.veu(Fo(B, 13, 2 + (N > 1)), V, { soma: false, op: H, ordem: N });
    return k.position.set(-0.7, G, -0.7), k;
  }), b = Math.hypot(g, E), h = [[0.5, 0.62, "#93a834", 0.015], [0.43, 0.55, "#4d5a22", 0.021]].map(([B, V, G, H], N) => {
    let k = a46.veu(Fp(b, B, V), G, { soma: false, op: 0.92, ordem: N });
    return k.position.y = H, k.rotation.y = Math.atan2(g, E), k;
  }), v = [[1.62, "#93a834", 0.016], [1.52, "#4d5a22", 0.022], [0.9, "#333c19", 0.027]].map(([B, V, G], H) => {
    let N = a46.veu(Fo(B, 11, 5 + H), V, { soma: false, op: 0.92, ordem: H });
    return N.position.set(g, G, E), N;
  }), S = N0(Y(ht(0.5, 4, [1, 0.62, 1], 18), (B, V) => V.y > 0.4 ? "#5d6b2a" : c[Math.floor(f0(B.x * 9) * 3)])), L = a46.malha(S, { n: 11, u: A, larg: 0.02 }), T = a46.malha(N0(Y(ht(0.6, 7, [1, 1.05, 1], 16), (B, V) => V.y > 0.5 ? "#5d6b2a" : c[Math.floor(f0(B.x * 7) * 3)])), { n: 9, u: A, larg: 0.022 }), q = N0(Y(new e.IcosahedronGeometry(1, 1), (B, V) => V.y > 0.55 ? "#d9ef6a" : V.y > 0.05 ? "#93a834" : "#55661f")), D = a46.malha(q, { n: 18, u: A, larg: 0.09, sombra: false }), w = Array.from({ length: 18 }, (B, V) => ({ a: f0(V) * j0, r: 0.6 + 1.7 * f0(V + 40), s: 0.09 + 0.15 * f0(V + 80), v: 0.7 + 0.8 * f0(V + 3), perto: V % 3 === 0, n: -1 })), C = (B, V, G) => [Y(ot([[Math.sin(B) * 0.09, 0.5, Math.cos(B) * 0.09], [Math.sin(B) * 0.24, 0.72, Math.cos(B) * 0.24], [Math.sin(B) * 0.2, 0.72 + V, Math.cos(B) * 0.2]], (H) => 0.062 * (1 - H * 0.5), { N: 4, lados: 5 }), G), Y(ot([[Math.sin(B) * 0.2, 0.7 + V, Math.cos(B) * 0.2], [Math.sin(B) * 0.1, 0.86 + V, Math.cos(B) * 0.1]], (H) => 0.045 * (1 - H), { N: 2, lados: 4 }), "#d6c98c")], z = N0(Y(ot([[0, -0.2, 0.05], [0.03, 0.25, 0], [0, 0.56, 0]], (B) => 0.11 + 0.05 * B, { N: 4, lados: 6 }), "#4a5620"), C(0, 0.2, "#5d6b2a"), C(1.3, 0.18, "#55622a"), C(-1.3, 0.18, "#55622a"), C(3.1, 0.1, "#5d6b2a")), P = a46.malha(z, { n: 7, u: A, larg: 0.018 }), F = 0, U = 0, I = (B, V) => a46.mundo(-0.7 + Math.sin(V) * B, 0.1, -0.7 + Math.cos(V) * B);
  return { clima: { ceu: "#5f6a34", nevoa: "#56622f", luz: "#e6f0a0", sol: 0.72, hemi: "#a9b86a", claro: 0.86 }, quando: [0.4, 1.4], resto: 0.9, marcos: [[0.42, () => {
    a46.som("lodo"), a46.som("garra"), a46.osso("RightHand", M), M.y = 0.1, t.lodacal(M, r), t.anel(M, "#93a834", 0.3, 2.2, 0.5, { chao: true }), t.treme(0.12);
  }], [0.85, () => a46.som("lodo")], [1.3, () => {
    a46.som("subgrave"), a46.som("lodo");
  }], [1.5, () => {
    a46.som("terror"), t.treme(0.3);
    let B = x.clone().setY(0.2);
    t.lodacal(B, r), t.lodacal(B, r.clone().negate()), t.anel(B, "#93a834", 0.8, 4.4, 0.6, { chao: true }), t.anel(B, "#d9ef6a", 0.5, 3.2, 0.5, { chao: true, fino: true });
  }], [2.5, () => a46.som("lodo")], [3.34, () => {
    a46.som("subgrave"), t.treme(0.12);
  }], [3.52, () => {
    a46.som("garra"), a46.som("lodo"), a46.osso("RightHand", M).applyMatrix4(d), t.goteja(M, 12), t.detona(u.clone().setY(0.6));
  }]], anda({ t: B, dt: V, relogio: G, vivo: H, fim: N }) {
    let k = Ge(N), K = h0(B, 1.08, 1.5), W = h0(B, 3.08, 3.36), $ = h0(B, 0.38, 1.1) * (1 - k);
    l.uSome.value = 0, l.uBanho.value = 0.35 * (1 - k), a46.osso("RightForeArm", f), x.copy(s).addScaledVector(n, ee(-1.45, ee(-1.45, g, 0.75), W) + 0.55 * W).addScaledVector(r, ee(-1.5, Math.min(E - 2.9, 0.9), W)), x.y = ee(-4.2, ee(-0.35, 2.75, W), K) - 4.6 * k * k, a46.mata && (x.y += a46.mata.baixa || 0, a46.mata.M = d), p.poe(Xl(f, x, R * ee(0.8, 1, K), 0, d));
    let X = 1 + 0.012 * Math.sin(G * 3);
    m.forEach((J, n0) => J.scale.setScalar(Math.max(1e-3, $ * (1 - 0.06 * n0) * (n0 ? 2 - X : X)))), h.forEach((J) => J.scale.set(1, 1, Math.max(1e-3, h0(B, 1.4, 2) * (1 - k)))), v.forEach((J, n0) => J.scale.setScalar(Math.max(1e-3, Ue((B - 1.9 - n0 * 0.05) / 0.35, 1) * (1 - k) * X)));
    for (let J = 0; J < 11; J++) {
      let n0 = J / 11 * j0, g0 = 0.95 + 0.4 * f0(J), a0 = (0.7 + 0.8 * f0(J + 6)) * Ue((B - 1.16 - 0.02 * J) / 0.3, 1) * (1 - k), p0 = x.clone().sub(s);
      me(L, J, [p0.dot(n) + Math.sin(n0) * g0, -0.04 + 0.03 * Math.sin(G * 2 + J), p0.dot(r) + Math.cos(n0) * g0], [0, n0 * 3, 0], a0 * (1 - 0.55 * W));
    }
    {
      let J = x.clone().sub(s), n0 = J.dot(n), g0 = J.dot(r), a0 = x.y, p0 = h0(B, 3.06, 3.2) * (1 - k);
      for (let Q = 0; Q < 9; Q++) {
        let r0 = Q / 8, o0 = (1 - r0) ** 2, c0 = 2 * r0 * (1 - r0), l0 = r0 * r0, y0 = p0 * (1.45 - 0.55 * r0 + 0.12 * Math.sin(G * 5 + Q * 1.7));
        me(T, Q, [-1.7 * o0 - 1.35 * c0 + n0 * l0, -0.1 * o0 + (a0 + 0.9) * c0 + (a0 + 0.12) * l0, -1.7 * o0 - 2.1 * c0 + (g0 - 0.1) * l0], [r0 * 1.2, Q * 1.9, 0], y0);
      }
    }
    w.forEach((J, n0) => {
      let g0 = G * J.v + f0(n0 + 9), a0 = Math.floor(g0), p0 = g0 - a0, Q = J.r * (0.8 + 0.4 * f0(a0 + n0)), r0 = J.a + a0 * 2.4, o0 = J.perto ? B > 2.05 : B > 0.7, c0 = (J.perto ? g : -0.7) + Math.sin(r0) * Q * (J.perto ? 0.55 : 1), l0 = (J.perto ? E : -0.7) + Math.cos(r0) * Q * (J.perto ? 0.55 : 1), y0 = o0 && !N ? J.s * Ue(p0 / 0.75, 1) * (p0 > 0.92 ? 1.25 : 1) : 0;
      me(D, n0, [c0, 0.02 + y0 * 0.25, l0], [0, r0, 0], [y0, y0 * 0.85, y0]), a0 !== J.n && (J.n >= 0 && o0 && H && n0 % 2 && t.estilhaca(a46.mundo(c0, 0.12, l0), 3, ["#d9ef6a", "#93a834"], { f: 1.8, g: 7, cima: 1.4, t: 0.06, d: 0.4 }), J.n = a0);
    });
    for (let J = 0; J < 7; J++) {
      let n0 = J / 7 * j0 + 0.3, g0 = Ue((B - 2.2 - J * 0.05) / 0.28) * (1 - k), a0 = 0.98 + 0.15 * (J % 2), p0 = 0.1 + 0.42 * h0(B, 2.9, 3.4) + 0.08 * Math.sin(G * 4 + J * 2);
      me(P, J, [g + Math.sin(n0) * a0, -0.12 - 1.1 * (1 - g0), E + Math.cos(n0) * a0], [p0, n0 + Math.PI, 0.12 * Math.sin(G * 3 + J)], g0 ? 1.05 + 0.45 * f0(J + 2) : 0);
    }
    if (H) {
      if (F -= V, U -= V, B > 1.2) for (; F < 0; ) {
        F += 0.03;
        let J = ["RightHand", "RightHandIndex3", "RightHandMiddle3", "RightHandRing3", "RightHandPinky3", "RightHandThumb3", "RightForeArm"][Math.floor(Math.random() * 7)];
        o.b.ossos[J] && (a46.osso(J, M).applyMatrix4(d), M.y > 0.3 && t.estilhaca(M, 1, ["#93a834", "#4d5a22", "#d9ef6a"], { f: 0.5, g: 11, t: 0.17, d: 0.75, raio: 0.32, alonga: 2.6 }));
      }
      B > 0.6 && U < 0 && (U = 0.07, t.vapor(I(Math.random() * 2.4, Math.random() * j0), d0(0, 1, 0), 1, { f: 0.7, r: 0.26, d: 1.1, abre: 0.6, sobe: 1.1, cor: ["#6fb02e", "#4f8a24", "#8cc640"] }));
    }
  } };
}
function nO(a46) {
  let { T: e, fx: t, lut: o, dir: r, lado: n, p0: s } = a46, i = "#6fd4ff", c = a46.alvo(d0()), l = new e.Matrix4(), A = new e.Matrix4(), p = new e.Matrix4(), u = new e.Matrix4(), d = d0(), f = d0(), x = (U, I, B) => {
    let V = a46.estado(i, { topo: B.topo });
    return V.uGrao.value = 9, V.uTom.value.set("#1d3f63"), V.uTinge.value = 0.5, { u: V, quando: I, r: a46.replica({ u: V, n: U.length, traco: false, sombra: false, ...B }), n: U };
  }, M = [x([[1.5, -0.25, 1.02], [-1.5, -0.25, 1.02], [2.95, -0.85, 1.04], [-2.95, -0.85, 1.04]], 0.32, { topo: 2.6 }), x([[0, -2, 1.42], [2.05, -2.3, 1.42], [-2.05, -2.3, 1.42], [4.1, -3, 1.42], [-4.1, -3, 1.42]], 0.62, { topo: 3.6, slots: /corpo|escudo|placas/ })], R = a46.estado(i, { topo: 6 });
  R.uBanho.value = 0.55, R.uTom.value.set("#1d3f63"), R.uTinge.value = 0.35;
  let _ = "#7f93a8", E = "#4c5f76", g = "#a9bccd", m = N0(Y(we([[-0.52, 1.5, 0.3], [0.52, 1.5, 0.3], [-0.6, 0.4, 0.22], [0.6, 0.4, 0.22], [0, -0.2, 0.3], [0, 1.2, 0.5], [0, 0.4, 0.5], [-0.5, 1.4, 0.16], [0.5, 1.4, 0.16], [0, -0.16, 0.16]]), (U, I) => I.y > 0.3 ? g : Math.abs(U.x) < 0.2 ? _ : E), Y(Fe(0.09, 1.5, 0.05, 0.02), g, { em: [0, 0.72, 0.5], aceso: 0.25 }), Y(Fe(0.86, 0.09, 0.05, 0.02), g, { em: [0, 1.02, 0.47], aceso: 0.25 }), Y(we([[-0.7, 1.55, -0.1], [0.7, 1.55, -0.1], [-0.55, 1.75, -0.25], [0.55, 1.75, -0.25], [-0.5, 1.2, 0.1], [0.5, 1.2, 0.1], [0, 1.8, 0]]), _), Y(we([[-0.19, 1.68, 0.12], [0.19, 1.68, 0.12], [-0.22, 1.98, 0.06], [0.22, 1.98, 0.06], [-0.13, 2.18, -0.04], [0.13, 2.18, -0.04], [0, 1.66, 0.24], [0, 1.95, 0.24], [-0.17, 1.72, -0.2], [0.17, 1.72, -0.2]]), (U, I) => I.z > 0.3 ? g : _), Y(Fe(0.34, 0.035, 0.05, 0.01), "#d9f4ff", { em: [0, 1.93, 0.21], aceso: 1 })), b = [0, 2.5, -2.5, 5, -5, 7.4, -7.4].map((U, I) => [U, -4.1 - 0.09 * Math.abs(U) ** 1.5, 1.9 + 0.06 * (I % 2)]), h = a46.malha(m, { n: b.length, u: R, larg: 0.02 }), v = N0(Y(new e.CylinderGeometry(0.028, 0.034, 3.4, 5), "#6a7f96", { em: [0, 0.7, 0] }), Y(we([[0, 3.1, 0], [0.13, 2.52, 0], [-0.13, 2.52, 0], [0, 2.5, 0.05], [0, 2.5, -0.05], [0.05, 2.34, 0], [-0.05, 2.34, 0]]), (U, I) => I.x > 0 ? "#e9f8ff" : "#a9d9f2", { aceso: 0.55 }), Y(new e.OctahedronGeometry(0.07), "#6fd4ff", { em: [0, 2.3, 0], aceso: 0.7 })), S = a46.estado(i, { topo: 6 });
  S.uBanho.value = 0.4;
  let L = M.flatMap((U, I) => U.n.map(([B, V, G]) => ({ x: B - 0.55 * G, z: V + 0.34 * G, s: G, k: I }))), T = a46.malha(v, { n: L.length, u: S, larg: 0.016 }), q = new e.Quaternion(), D = new e.Quaternion(), w = d0(0, 1, 0), C = c.clone().sub(s), z = d0(C.dot(n), 1.15, C.dot(r)), P = 0, F = (U) => () => {
    a46.som("def_escudo"), a46.som("brado"), t.treme(0.05 + 0.04 * U), P = 1, a46.osso("LeftHand", f), t.clarao(f.addScaledVector(r, 0.3), U ? i : "#fff1c9", 0.8 + 0.3 * U), t.anel(s, i, 0.6, 2.6 + U * 1.7, 0.45, { chao: true, fino: true });
    let I = M[U];
    for (let [B, V] of I ? I.n : b) t.estilhaca(a46.mundo(B, 0.3, V), 5, [i, "#ffffff", "#8fb3cf"], { f: 2.4, g: -3, cima: 2.4, t: 0.09, d: 0.55, alonga: 2, raio: 0.4 });
  };
  return { clima: { ceu: "#46628a", nevoa: "#3a506e", luz: "#cfe6ff", sol: 0.72, hemi: "#8fb0d6", claro: 0.86 }, quando: [0.3, 1.2], resto: 0.7, marcos: [[0.32, F(0)], [0.62, F(1)], [0.92, F(2)], [1.5, () => {
    a46.som("def_escudo"), a46.som("terremoto"), a46.som("terror"), t.treme(0.3), P = 1.6;
    for (let U of M) for (let [I, B, V] of U.n) {
      let G = a46.mundo(I + 0.2, 0.05, B + 0.5 * V);
      t.anel(G, i, 0.2, 1.3 * V, 0.4, { chao: true }), t.poeira(G, 4, 3);
    }
    t.anel(s, i, 1, 9, 0.8, { chao: true }), t.anel(s, "#ffffff", 0.8, 7.5, 0.7, { chao: true, fino: true });
  }], [3.36, () => {
    a46.som("brado"), a46.som("haste"), t.treme(0.12), P = 1.4, t.anel(c, i, 2.6, 0.8, 0.4, { chao: true, fino: true });
  }]], anda({ t: U, dt: I, relogio: B, fim: V }) {
    P = Math.max(0, P - I * 3.4);
    let G = Math.max(Ge(V), a46.mata?.some || 0), H = h0(U, 3.2, 3.42) * 0.55 + (a46.mata?.marcha || 0), N = h0(U, 3.16, 3.4);
    M.forEach(({ u: k, quando: K, r: W, n: $ }, X) => {
      let J = h0(U, K - 0.02, K + 0.24);
      k.uSome.value = Math.max(1 - J, G), k.uBanho.value = 0.42 + 0.5 * P, k.uTinge.value = 0.42 - 0.12 * P, $.forEach(([n0, g0, a0], p0) => {
        p.makeScale(a0, a0, a0), A.copy(u).makeTranslation(-o.p.x, -o.p.y, -o.p.z).premultiply(p).premultiply(p.makeTranslation(s.x + n.x * n0 + r.x * (g0 + H), 0, s.z + n.z * n0 + r.z * (g0 + H))), W.poeN(p0, A);
      });
    }), R.uSome.value = Math.max(1 - h0(U, 0.9, 1.2), G), R.uBanho.value = 0.4 + 0.6 * P, b.forEach(([k, K, W], $) => me(h, $, [k, -0.25 + 0.1 * P * ($ % 2 ? 1 : 0.7), K + H], [0.05 * P, -k * 0.035, 0], W)), L.forEach((k, K) => {
      let W = Ue((U - 1.2 - 0.028 * K) / 0.22, 1), $ = k.s * 0.95, X = ee(-2.4, 0.9 * $, W) - 0.28 * (U > 1.4 ? h0(U, 1.44, 1.5) : 0) + 0.05 * P;
      f.set(k.x, 1.15 * $, k.z), d.copy(z).sub(f).setY(ee(z.y - f.y, 0, 0.5)).normalize(), q.setFromAxisAngle(d0(1, 0, 0), 0.05 * Math.sin(B * 2 + K)), D.setFromUnitVectors(w, d), q.slerp(D, N), me(T, K, [k.x, ee(X, 1.05 * $, N), k.z + H], null, W ? $ : 0, q);
    }), S.uSome.value = G, S.uBanho.value = 0.3 + 0.7 * P;
  } };
}
function sO(a46) {
  let { T: e, fx: t, lut: o, dir: r, lado: n, p0: s } = a46, i = "#ffc247", c = a46.estado(i, { topo: 8 }), l = a46.estado(i, { topo: 4 }), A = a46.alvo(d0()), p = A.clone().sub(s), u = p.dot(n), d = p.dot(r), f = d0(), x = d0(), M = d0(0, 1, 0), R = new e.Quaternion(), _ = new e.Quaternion(), E = d0(), g = d0();
  c.uBanho.value = 0.3, l.uBanho.value = 0.35, c.uGrao.value = 6;
  let m = (z, P) => P.x > 0.15 ? "#ffdf8a" : P.x < -0.15 ? "#c98a2c" : "#efb648", b = N0(Y(new e.CylinderGeometry(0.03, 0.034, 2.5, 6), "#3d2524", { em: [0, -0.55, 0] }), Y(we([[0, 1.82, 0], [0.105, 1.14, 0], [-0.105, 1.14, 0], [0, 1.1, 0.05], [0, 1.1, -0.05], [0.055, 0.8, 0], [-0.055, 0.8, 0]]), m, { aceso: 0.35 }), ...[1, -1].map((z) => Y(we([[z * 0.05, 0.86, 0.03], [z * 0.05, 0.86, -0.03], [z * 0.05, 0.7, 0], [z * 0.24, 1.06, 0], [z * 0.2, 0.84, 0]]), m, { aceso: 0.3 })), Y(new e.CylinderGeometry(0.075, 0.055, 0.16, 6), "#efb648", { em: [0, 0.68, 0] }), Y(new e.ConeGeometry(0.075, 0.3, 5), "#a81f2a", { em: [0, 0.46, 0] }), Y(new e.OctahedronGeometry(0.075), "#efb648", { em: [0, -1.84, 0] })), h = 45, v = a46.malha(b, { n: h, u: c, larg: 0.016 }), S = Array.from({ length: h }, (z, P) => {
    let F = P < 9 ? 0 : P < 24 ? 1 : 2, U = [9, 15, 21][F], I = P - [0, 9, 24][F];
    return { k: F, a: I / U * j0 + F * 0.2, r: [1.5, 2.95, 4.5][F], y: [5.9, 5.1, 4.35][F], s: [1.05, 1.15, 1.25][F], cai: false, j: I };
  }), L = S.map((z, P) => [P, Math.hypot(Math.sin(z.a) * z.r - u, Math.cos(z.a) * z.r - 0.4 - d)]).sort((z, P) => z[1] - P[1]).slice(0, 9).map((z) => z[0]);
  L.forEach((z, P) => {
    S[z].cai = true, S[z].n = P;
    let F = P / 9 * j0 + 0.2;
    S[z].alvo = [u + Math.sin(F) * 1.28, d + Math.cos(F) * 1.28, F];
  });
  let T = new e.Group();
  T.position.set(0, 6.9, -0.4), a46.base.add(T);
  let q = (z, P, F) => new e.RingGeometry(z, P, F).rotateX(Math.PI / 2), D = [[q(4.7, 4.95, 12), i, 0.75, 0.25], [q(4.42, 4.5, 12), "#fff0c2", 0.7, 0.25], [q(3, 3.12, 8), i, 0.7, -0.4], [q(1.5, 1.66, 6), "#fff0c2", 0.75, 0.6]].map(([z, P, F, U]) => ({ m: a46.veu(z, P, { op: F, onde: T, ordem: 3 }), op: F, w: U }));
  for (let z = 0; z < 12; z++) {
    let P = z / 12 * j0, F = new e.PlaneGeometry(0.09, 1.3).rotateX(Math.PI / 2);
    F.translate(0, 0, 3.77), F.rotateY(P), D.push({ m: a46.veu(F, i, { op: 0.6, onde: T, ordem: 3 }), op: 0.6, w: 0.25 });
  }
  let w = a46.veu(new e.CylinderGeometry(0.95, 0.16, 6.2, 8, 1, true).translate(0, 3.1, 0), "#ffd98a", { op: 0.2 }), C = 0;
  return { clima: { ceu: "#ffc46a", nevoa: "#b98a4e", luz: "#ffe3a6", sol: 1.05, hemi: "#e0b070", claro: 1.02 }, quando: [0.8, 1.6], resto: 0.7, marcos: [[0.4, () => {
    a46.som("haste"), a46.som("aura"), t.treme(0.08), t.anel(s, i, 0.3, 2.4, 0.5, { chao: true }), t.poeira(s, 8);
  }], [1.5, () => {
    a46.som("shing"), a46.som("terror"), t.treme(0.3), o.b.haste(x, f), t.clarao(f, i, 2.4), t.clarao(f, "#ffffff", 1.1), t.anel(s, i, 0.8, 8, 0.8, { chao: true, fino: true });
  }], [1.62, () => a46.som("shing")], [1.78, () => a46.som("shing")], [1.94, () => a46.som("shing")], [3.3, () => {
    a46.som("haste"), a46.som("shing");
  }], ...[0, 1, 2].map((z) => [3.52 + z * 0.05, () => {
    a46.som("aco"), t.treme(z ? 0.12 : 0.3);
    for (let P = z * 3; P < z * 3 + 3; P++) {
      let [F, U] = S[L[P]].alvo, I = a46.mundo(F, 0.06, U);
      t.clarao(I.clone().setY(0.3), i, 0.9), t.anel(I, i, 0.15, 0.95, 0.35, { chao: true }), t.racha(I, 0.8, i), t.pedras(I, 4, ["#8b8178", "#6b635e"], { f: 4, cima: 2, t: 0.1, d: 0.6, g: 11 });
    }
  }])], anda({ t: z, dt: P, relogio: F, vivo: U, fim: I }) {
    let B = a46.mata, V = Math.max(Ge(I), B?.some || 0), G = h0(z, 0.75, 1.5) * (1 - V), H = h0(z, 3.18, 3.38);
    c.uSome.value = V, o.b.haste(x, f);
    let N = f.clone().sub(s), k = N.dot(n), K = N.dot(r);
    T.scale.setScalar(Math.max(1e-3, G * (1 + 0.02 * Math.sin(F * 3))));
    for (let $ of D) $.m.rotation.y += P * $.w, $.m.material.opacity = $.op * (0.75 + 0.25 * Math.sin(F * 4 + $.w * 9)) * G;
    let W = z > 1.44 ? h0(z, 1.44, 1.52) * (1 - H) * (1 - V) : 0;
    if (w.visible = W > 0.01, w.position.set(k, N.y, K), w.scale.set(W, Math.max(0.05, (6.9 - N.y) / 6.2), W), w.material.opacity = 0.16 + 0.06 * Math.sin(F * 11), S.forEach(($, X) => {
      let J = 1.5 + $.k * 0.15 + $.j * 0.012, n0 = Ue((z - J) / 0.3, 1.2), g0 = $.a + F * ($.k % 2 ? -0.16 : 0.16) * (1 - H), a0 = Math.sin(g0) * $.r, p0 = Math.cos(g0) * $.r - 0.4, Q = $.y + 0.09 * Math.sin(F * 2 + X) + 1.6 * (1 - n0);
      if (R.setFromAxisAngle(d0(1, 0, 0), Math.PI), E.set(u - a0, 1 - Q, d - p0).normalize(), _.setFromUnitVectors(M, E), R.slerp(_, H), g.set(a0, Q, p0).addScaledVector(E, -0.5 * h0(z, 3.3, 3.45) * H), $.cai) {
        let r0 = h0(z, 3.4 + Math.floor($.n / 3) * 0.05, 3.52 + Math.floor($.n / 3) * 0.05);
        if (r0 > 0) {
          let [o0, c0, l0] = $.alvo;
          g.lerp(d0(o0, 1.15, c0), r0 * r0), E.set(-Math.sin(l0) * 0.24, -1, -Math.cos(l0) * 0.24).normalize(), _.setFromUnitVectors(M, E), R.slerp(_, r0), r0 === 1 && (g.y += 0);
        }
      } else if (B) {
        let r0 = S.slice(0, X).filter((l0) => !l0.cai).length, o0 = Ie((z - B.chuva - r0 * 0.017) / 0.13), c0 = r0 * 2.39996;
        if (o0 > 0) {
          let l0 = 0.45 + 1.15 * f0(r0 + 3), y0 = 0.95 + 0.25 * f0(r0);
          E.set(-Math.sin(c0) * 0.75, -1, -Math.cos(c0) * 0.75).normalize(), g.lerp(d0(u, l0 + 0.5, d).addScaledVector(E, -y0), o0 * o0), _.setFromUnitVectors(M, E), R.slerp(_, Math.min(1, o0 * 2));
        }
      }
      me(v, X, g, null, n0 > 0 && z > J ? $.s * Math.max(0.01, n0) : 0, R);
    }), C -= P, U && z > 1 && C < 0) {
      C = 0.03;
      let $ = Math.random() * j0, X = 1 + Math.random() * 4;
      t.estilhaca(a46.mundo(Math.sin($) * X, 6.6, Math.cos($) * X), 1, [i, "#fff0c2", "#e05a2a"], { f: 0.4, g: 1.6, t: 0.09, d: 1.4, alonga: 1.8 });
    }
  } };
}
function iO(a46) {
  let { T: e, fx: t, lut: o, dir: r, lado: n, p0: s, rx: i, rz: c } = a46, l = "#ff8a35", A = a46.estado(l, { topo: 6 }), p = a46.estado(l, { topo: 6 }), u = ["#6f6e77", "#5c5b65", "#7f7e88", "#4e4d57"], d = (P, F) => F.y > 0.55 ? "#97959e" : u[Math.floor(f0(P.x * 7 + P.z * 3) * 4)], f = 1.15, x = d0(), M = d0(), R = d0(), _ = d0(), E = new e.Quaternion();
  A.uBanho.value = 0.14, p.uBanho.value = 0.2, A.uGrao.value = 6;
  let g = [];
  for (let P = 0; P < 15; P++) {
    let F = 1 - (P + 0.5) / 15 * 2, U = P * 2.39996, I = Math.sqrt(1 - F * F);
    g.push({ d: d0(Math.cos(U) * I, F, Math.sin(U) * I), s: 0.5 + 0.17 * f0(P) });
  }
  let m = a46.malha(N0(Y(new e.IcosahedronGeometry(0.86 * f, 1), (P, F, U) => ["#ff9a3c", "#ffc25e", "#f06a1e"][U % 3], { aceso: 1 }), g.map((P, F) => Y(ht(P.s * f, F + 2, [1, 0.86, 1], 13), d, { em: [P.d.x * f * 0.72, P.d.y * f * 0.66, P.d.z * f * 0.72], s: F }))), { u: p, larg: 0.03, onde: a46.raiz }), b = N0(Y(new e.CylinderGeometry(0.37, 0.42, 1, 6), (P, F) => F.y > 0.5 ? "#a2a0a9" : u[Math.floor(f0(F.x * 5 + F.z * 9) * 4)], { em: [0, -0.5, 0] })), h = [];
  for (let P = 0; P < 3; P++) for (let F = 0; F < 9 + P * 2; F++) {
    let U = 9 + P * 2, I = Math.PI + 0.12 + (F / (U - 1) - 0.5) * (2.9 - P * 0.2), B = 2.9 + P * 0.95;
    h.push({ x: Math.sin(I) * B, z: Math.cos(I) * B - 0.1, h: 1 + P * 1.25 + 1.5 * f0(F * 3 + P * 17) + 1.1 * Math.cos((F / (U - 1) - 0.5) * 3), t: 1.12 + P * 0.1 + Math.abs(F / (U - 1) - 0.5) * 0.36, s: 1 + 0.25 * f0(F + P * 5), g: f0(F + P * 9) });
  }
  let v = 9;
  for (let P = 0; P < v; P++) {
    let F = P / v * j0 + 0.3;
    h.push({ x: i + Math.sin(F) * 1.75, z: c + Math.cos(F) * 1.75, h: 0.55 + 0.75 * f0(P * 7), t: 2.66 + 0.03 * P, s: 0.72 + 0.2 * f0(P), g: f0(P * 2), torto: F });
  }
  let S = a46.malha(b, { n: h.length, u: A, larg: 0.022 }), L = a46.malha(N0(Y(Fe(0.95, 0.2, 0.7, 0.05, 3), d)), { n: 9, u: A, larg: 0.018 }), T = 34, q = a46.malha(N0(Y(ht(0.24, 7, [1, 0.8, 0.9], 11), (P, F, U) => U % 5 ? d(P, F) : "#ff9a3c")), { n: T, u: A, larg: 0.016 }), D = Array.from({ length: T }, (P, F) => ({ p: d0(), v: d0(), s: 0.6 + 1.1 * f0(F), w: 4 + 8 * f0(F + 3), a: 0, eixo: d0().randomDirection(), solo: false })), w = 0, C = 0, z = (P) => {
    a46.osso("LeftHand", x), a46.osso("RightHand", M), R.copy(x).add(M).multiplyScalar(0.5);
    let F = h0(P, 1.08, 1.42), U = h0(P, 0.45, 1.05);
    R.addScaledVector(r, ee(0.62, 0, F)), R.y += ee(ee(-1.55, -0.25, U), f * 0.82, F);
    let I = h0(P, 2.44, 2.6);
    return I && (a46.osso("Head", _), _.y += f * 0.82, R.lerp(_.addScaledVector(r, 0.12), I)), R;
  };
  return { clima: { ceu: "#8a5a52", nevoa: "#6e5a5a", luz: "#ffe9d6", sol: 0.82, hemi: "#a9a6b4", claro: 0.9 }, quando: [0.6, 1.5], resto: 0.8, marcos: [[0.4, () => {
    a46.som("pisao"), a46.som("pedra"), t.treme(0.12);
    let P = a46.mundo(0, 0, 0.9);
    t.cratera(P, 1.9), t.pedras(P, 10, ["#7d7c84", "#5d5c66"], { f: 5, cima: 2, t: 0.14, d: 0.8, g: 11, raio: 0.6 }), t.poeira(P, 12, 3.5);
  }], [0.7, () => {
    a46.som("pedra"), t.treme(0.05);
  }], [0.95, () => {
    a46.som("pedra"), t.treme(0.05);
  }], [1.12, () => {
    a46.som("terremoto"), t.treme(0.12), t.poeira(a46.mundo(0, 0, 0.9), 16, 4);
  }], [1.48, () => {
    a46.som("terror"), a46.som("subgrave"), t.treme(0.3), t.anel(s, l, 0.8, 7, 0.7, { chao: true, fino: true });
  }], [2.6, () => {
    a46.som("quebra"), a46.som("terremoto"), a46.som("esmaga"), t.treme(0.3), z(2.6), w = 1, t.clarao(R, l, 4.2), t.clarao(R, "#fff1d0", 2), t.anel(R, l, 0.6, 4.4, 0.4), t.anel(s, l, 0.8, 7.5, 0.6, { chao: true }), t.estilhaca(R, 34, ["#ffb35a", "#ff7a2a", "#fff1d0"], { f: 11, g: 7, t: 0.16, d: 0.7, alonga: 2, raio: 0.7 }), t.pedras(R, 26, ["#7d7c84", "#5d5c66", "#94929a"], { f: 9, cima: 1.6, t: 0.2, d: 1.2, g: 11, raio: 0.9 }), D.forEach((P, F) => {
      if (P.p.randomDirection().multiplyScalar(f * 0.85).add(R), F < 14) {
        let U = F / 14 * j0, I = 1.05 + 0.6 * f0(F + 5), B = a46.mundo(i + Math.sin(U) * I, 0, c + Math.cos(U) * I), V = 0.5 + 0.22 * f0(F);
        P.v.copy(B).sub(P.p).multiplyScalar(1 / V), P.v.y = -P.p.y / V + 0.5 * 13 * V;
      } else P.v.copy(P.p).sub(R).multiplyScalar(4 + 3 * f0(F)), P.v.y = 2 + 5 * f0(F + 7);
    });
  }], [2.68, () => {
    a46.som("pedra"), t.poeira(a46.meta, 14, 4);
  }], [3.34, () => {
    a46.som("pisao"), t.treme(0.08);
  }]], anda({ t: P, dt: F, relogio: U, vivo: I, fim: B }) {
    let V = Ge(B), G = P > 0.42 && P < 1.1 ? 1 : 0;
    if (m.visible = !w, p.uSome.value = V, !w) {
      z(P);
      let N = P > 1.45 ? 0.012 : 0.03 * G;
      m.position.copy(R).add(x.set(Math.sin(U * 47) * N, Math.sin(U * 61) * N, Math.sin(U * 53) * N)), m.rotation.set(0.5 * h0(P, 0.5, 1.45), o.dir + 0.3 * h0(P, 0.5, 1.45), 0.05 * Math.sin(U * 5)), p.uBanho.value = 0.12 + 0.2 * h0(P, 1.1, 1.5);
    }
    let H = P > 2.6 ? 0.35 * Math.exp(-(P - 2.6) * 7) * Math.abs(Math.sin((P - 2.6) * 24)) : 0;
    h.forEach((N, k) => {
      let K = Ue((P - N.t) / 0.3, 1.1) * (1 - V * V), W = N.h * K + (N.torto ? 0 : H * (0.5 + N.g)) - 0.04;
      me(S, k, [N.x, W, N.z], [N.torto ? 0.34 * Math.cos(N.torto) : 0.03 * Math.sin(k), N.g * 6, N.torto ? -0.34 * Math.sin(N.torto) : 0.03 * Math.cos(k * 3)], K ? [N.s, N.h + 0.9, N.s] : 0);
    });
    for (let N = 0; N < 9; N++) {
      let k = N / 9 * j0, K = h0(P, 0.38, 0.62) * (1 - V), W = 1.35 + 0.15 * (N % 2) + 0.25 * h0(P, 1.08, 1.3), $ = G * 0.05 * Math.sin(U * 40 + N * 3);
      me(L, N, [Math.sin(k) * W, -0.12 + 0.24 * K + $, 0.9 + Math.cos(k) * W], [-0.5 * K, k, 0], K ? 0.8 + 0.45 * f0(N) : 0);
    }
    if (w) D.forEach((N, k) => {
      !N.solo && F && (N.v.y -= 13 * F, N.p.addScaledVector(N.v, F), N.a += N.w * F, N.p.y < 0.13 * N.s && N.v.y < 0 && (N.p.y = 0.13 * N.s, N.v.y < -3 ? (N.v.y *= -0.28, N.v.x *= 0.45, N.v.z *= 0.45, N.w *= 0.5) : N.solo = true)), x.copy(N.p).sub(s), E.setFromAxisAngle(N.eixo, N.a), me(q, k, [x.dot(n), x.y, x.dot(r)], null, N.s * (1 - V), E);
    });
    else for (let N = 0; N < T; N++) me(q, N, [0, -5, 0], null, 0);
    if (C -= F, I && P > 0.5 && P < 2.6 && C < 0) {
      C = 0.05;
      let N = a46.mundo((Math.random() - 0.5) * 1.7, 0.1, 0.9 + (Math.random() - 0.5) * 1.4);
      P > 1.1 && N.copy(R).add(d0((Math.random() - 0.5) * 1.8, -f * 0.7, (Math.random() - 0.5) * 1.8)), t.pedras(N, 1, ["#7d7c84", "#5d5c66"], { f: 0.6, g: 10, t: 0.09, d: 0.7 }), Math.random() < 0.4 && t.estilhaca(N, 1, ["#ffb35a", "#ff7a2a"], { f: 1, g: -1.5, t: 0.07, d: 0.7 });
    }
  } };
}
function cO(a46) {
  let { T: e, fx: t, lut: o, p0: r, dir: n, rx: s, rz: i } = a46, c = "#a6e04a", l = (C, z) => z.y > 0.5 ? "#7a5a38" : ["#523a25", "#46301f", "#5e442c"][Math.floor(f0(C.y * 5 + C.x * 3) * 3)], A = (C, z) => z.y > 0.35 ? "#4f6e2f" : z.y > -0.2 ? "#334d22" : "#20341a", p = Math.atan2(s, i), u = Math.hypot(s, i), d = d0(), f = new e.Quaternion(), x = (C) => {
    let z = (B) => f0(C * 17 + B) - 0.5, P = 4.6 + z(1), F = [[0, -0.3, 0], [0.25 * z(2) * 2, 1.2, 0.2], [0.5 * z(3) * 2, 2.6, 0.05], [0.3 * z(4), P, 0.7]], U = [Y(ot(F, (B) => 0.44 * (1 - B) ** 0.8 + 0.07 + 0.16 * Math.max(0, 0.18 - B) * 5, { N: 12, lados: 7, gomo: 0.1, torce: 1.4, ate: 0.55 }), l)], I = new e.CatmullRomCurve3(F.map((B) => d0(...B)));
    for (let B = 0; B < 5; B++) {
      let V = B / 5 * j0 + C, G = 0.42;
      U.push(Y(ot([[Math.sin(V) * 0.2, 0.35, Math.cos(V) * 0.2], [Math.sin(V) * G * 1.5, 0.1, Math.cos(V) * G * 1.5], [Math.sin(V + 0.3) * G * 2.7, -0.1, Math.cos(V + 0.3) * G * 2.7]], (H) => 0.17 * (1 - H) + 0.03, { N: 4, lados: 5, ate: 0.25 }), l));
    }
    for (let B = 0; B < 7; B++) {
      let V = 0.46 + B * 0.075, G = I.getPoint(V), H = B * 2.2 + C * 2, N = 1.7 - B * 0.12, k = 0.55, K = [G.x + Math.sin(H) * N * 0.5, G.y + 0.42, G.z + Math.cos(H) * N * 0.5 + 0.1], W = [G.x + Math.sin(H) * N, G.y + 0.35 + 0.3 * z(B), G.z + Math.cos(H) * N + k], $ = [W[0] + Math.sin(H) * 0.25, W[1] - 0.45, W[2] + 0.5];
      U.push(Y(ot([G.toArray(), K, W, $], (X) => 0.13 * (1 - X) + 0.012, { N: 7, lados: 5, gomo: 0.14, de: V * 0.6, ate: 0.8 }), l));
      for (let X of [0.5, -0.5]) U.push(Y(ot([W, [W[0] + Math.sin(H + X) * 0.35, W[1] - 0.12, W[2] + 0.3], [W[0] + Math.sin(H + X) * 0.45, W[1] - 0.55, W[2] + 0.42]], (J) => 0.045 * (1 - J) + 6e-3, { N: 3, lados: 4, de: 0.7, ate: 0.9 }), l));
      B % 2 === 0 && U.push(Y(ht(0.42 - B * 0.02, B + C, [1.25, 0.62, 1.1], 12), A, { em: [K[0], K[1] + 0.22, K[2]], idade: 0.86, eixo: K }));
    }
    return U.push(Y(ht(0.62, C + 4, [1.3, 0.6, 1.2], 14), A, { em: [F[3][0], P + 0.15, 0.75], idade: 0.84, eixo: F[3] })), N0(U);
  }, M = [x(1), x(2)], R = [[0, -4.3, 1.3], [2.5, -3.5, 1.1], [-2.6, -3.6, 1.12], [4.7, -2.1, 1.02], [-4.8, -2.2, 1.04], [1.5, -6, 1.42], [-1.9, -6.2, 1.45], [5.8, -4.8, 1.25], [-5.9, -4.9, 1.25]], _ = R.map(([C, z, P], F) => {
    let U = a46.estado(c, { topo: 7 });
    U.uBanho.value = 0.16;
    let I = a46.malha(M[F % 2], { u: U, cresce: true, larg: 0.022 });
    return I.position.set(C, 0, z), I.scale.setScalar(P), { m: I, u: U, x: C, z, s: P, t: 1.12 + 0.07 * F, y: Math.atan2(s - C, i - z), k: f0(F) };
  }), E = [], g = 34;
  for (let C = 0; C < g; C++) {
    let z = Math.PI + (C / (g - 1) - 0.5) * 3.9, P = 8 + 0.7 * f0(C), F = 3.2 + 2.9 * f0(C * 3 + 1), U = 0.75 + 0.5 * f0(C + 8), I = Math.cos(z), B = -Math.sin(z), V = Math.sin(z) * P, G = Math.cos(z) * P, H = (N, k) => [V + I * N, k, G + B * N];
    for (let N = 0; N < 4; N++) {
      let k = N * F * 0.22, K = U * (1 - N * 0.2);
      E.push(...H(-K, k), ...H(K, k), ...H(0, k + F * 0.42));
    }
    E.push(...H(-1, -0.1), ...H(1, -0.1), ...H(1, 1.5), ...H(-1, -0.1), ...H(1, 1.5), ...H(-1, 1.5));
  }
  let m = a46.veu(new e.BufferGeometry().setAttribute("position", new e.Float32BufferAttribute(E, 3)), "#0c1a10", { soma: false, op: 0.94, ordem: -1, side: e.BackSide });
  m.material.depthWrite = true;
  let b = a46.estado(c, { topo: 3 }), h = [];
  b.uBanho.value = 0.22;
  for (let C = 0; C < 6; C++) {
    let z = (C - 2.5) * 0.3, P = 7, F = [];
    for (let U = 0; U <= P; U++) {
      let I = U / P, B = ee(C < 3 ? -0.34 : 0.34, z * 1.2, I) + Math.sin(I * 9 + C * 2) * 0.24 * Math.sin(I * Math.PI), V = ee(0.62, u - 0.55, I);
      F.push(d0(B, 0.05 + 0.11 * Math.abs(Math.sin(I * 14 + C)), V).applyAxisAngle(d0(0, 1, 0), p));
    }
    h.push(Y(ot(F, (U) => 0.135 - 0.07 * U, { N: 20, lados: 5, gomo: 0.12, de: 0, ate: 0.8 }), l));
  }
  for (let C = 0; C < 5; C++) {
    let z = C / 5 * j0, P = [];
    for (let F = 0; F <= 7; F++) {
      let U = F / 7, I = z + U * 3.4, B = ee(1.25, 0.62, U ** 0.7);
      P.push([s + Math.sin(I) * B, 0.04 + 1.45 * U ** 1.3, i + Math.cos(I) * B]);
    }
    h.push(Y(ot(P, (F) => 0.11 * (1 - F) + 0.02, { N: 14, lados: 5, gomo: 0.12, de: 0.9, ate: 1.7 }), l));
  }
  for (let C = 0; C < 9; C++) {
    let z = C / 9 * j0 + 0.35, P = [[Math.sin(z) * 0.5, -0.05, Math.cos(z) * 0.5 + 0.35], [Math.sin(z + 0.25) * 1.2, 0.16, Math.cos(z + 0.25) * 1.2 + 0.1], [Math.sin(z - 0.15) * 2.1, 0.05, Math.cos(z - 0.15) * 2.1], [Math.sin(z + 0.1) * 2.8, -0.12, Math.cos(z + 0.1) * 2.8]];
    h.push(Y(ot(P, (F) => 0.14 * (1 - F) + 0.02, { N: 9, lados: 5, gomo: 0.12, de: 0, ate: 0.6 }), l));
  }
  a46.malha(N0(h), { u: b, cresce: true, larg: 0.018 });
  let v = new e.BufferGeometry().setAttribute("position", new e.Float32BufferAttribute([-1, 0.62, 0, 0.35, 0.12, 0, -0.25, -0.34, 0, 0.35, 0.12, 0, 1, -0.38, 0, -0.25, -0.34, 0], 3)), S = Array.from({ length: 24 }, (C, z) => {
    let P = Math.PI + (z * 7 % 24 / 23 - 0.5) * 3.3, F = 4.6 + 2.7 * f0(z + 2);
    return { x: Math.sin(P) * F, z: Math.cos(P) * F - 0.4, y: 0.7 + 3.2 * f0(z * 5 + 1) * (0.5 + 0.5 * f0(z)), s: 0.085 + 0.085 * f0(z * 11), t: 1.5 + z * 0.05, p: 1.4 + 2.4 * f0(z * 13), abre: 0.62 + 0.5 * f0(z * 3) };
  }), L = a46.veus(v, c, 48, { op: 0.8, ordem: 5 }), T = a46.veus(v, "#fbffd8", 48, { ordem: 6 }), q = d0(), D = d0(), w = 0;
  return { clima: { ceu: "#2f4a34", nevoa: "#263c2a", luz: "#cfe6a0", sol: 0.62, hemi: "#7f9f6a", claro: 0.82 }, quando: [0.5, 1.6], resto: 0.9, marcos: [[0.42, () => {
    a46.som("madeira"), a46.som("pedra"), t.treme(0.08);
    let C = a46.mundo(0, 0, 0.6);
    t.racha(C, 1.5, c), t.poeira(C, 12), t.anel(C, c, 0.3, 2.6, 0.5, { chao: true, fino: true });
  }], [0.7, () => {
    a46.som("raiz"), t.treme(0.05);
  }], [1.15, () => {
    a46.som("raiz"), a46.som("subgrave");
  }], [1.4, () => a46.som("madeira")], [1.56, () => {
    a46.som("terror"), t.treme(0.3), t.anel(r, c, 0.8, 8, 0.9, { chao: true, fino: true });
    for (let C of _.slice(0, 5)) t.poeira(a46.mundo(C.x, 0, C.z), 6, 3);
  }], [2.4, () => a46.som("madeira")], [3.34, () => {
    a46.som("raiz"), a46.som("madeira"), t.treme(0.12);
  }]], anda({ t: C, dt: z, relogio: P, vivo: F, fim: U }) {
    let I = Ge(U), B = h0(C, 3.1, 3.4);
    b.uCresce.value = h0(C, 0.42, 1.3) * 0.98 + 0.9 * h0(C, 1.5, 2.2), b.uSome.value = I, m.scale.set(1, Math.max(1e-3, h0(C, 0.8, 1.7) * (1 - I)), 1);
    for (let V of _) V.u.uCresce.value = 1.16 * h0(C, V.t, V.t + 0.72), V.u.uSome.value = I, V.m.visible = C > V.t, V.m.rotation.set(0.05 * Math.sin(P * 1.1 + V.k * 6) + 0.2 * B, V.y, 0.035 * Math.sin(P * 0.9 + V.k * 9), "YXZ"), V.m.position.y = 0.03 * Math.sin(P * 9) * (C < V.t + 0.7 ? 1 : 0);
    if (f.copy(a46.cam.quaternion).premultiply(new e.Quaternion().setFromAxisAngle(d0(0, 1, 0), -o.dir)), q.set(1, 0, 0).applyQuaternion(f), S.forEach((V, G) => {
      let H = (P + V.p * 3) % (V.p + 1.4), N = Ue((C - V.t) / 0.18, 1.2) * (H < 0.12 ? 0.08 : 1) * (1 + 0.35 * B) * (1 - I) * V.abre * Ie((a46.mundo(V.x, V.y, V.z, d).distanceTo(a46.cam.position) - 3.5) / 2);
      D.set(V.x, V.y + 0.04 * Math.sin(P + G), V.z);
      for (let k of [0, 1]) for (let [K, W] of [[T, 1], [L, 1.4]]) d.copy(D).addScaledVector(q, (k ? 1 : -1) * V.s * 1.7), me(K, G * 2 + k, d, null, N > 0 ? [(k ? -1 : 1) * V.s * W, V.s * W * 1.5 * N, 1] : 0, f);
    }), w -= z, F && C > 1.3 && w < 0) {
      w = 0.05;
      let V = _[Math.floor(Math.random() * _.length)];
      t.petalas(a46.mundo(V.x + (Math.random() - 0.5) * 2, 4 + Math.random() * 1.5, V.z + 0.8), 1, { cores: ["#6f9a3c", "#a6c04a", "#486d2b", "#b0803a"], f: 0.8, g: 1.6, d: 2.2, t: 0.09 });
    }
  } };
}
var lO = [0.3, 0.46, 0.62, 0.78, 0.94, 1.1], l7 = 2.02;
function AO(a46) {
  let { T: e, fx: t, lut: o, dir: r, lado: n, p0: s, rx: i, rz: c, meta: l } = a46, A = "#ff3b48", p = new e.Matrix4(), u = d0(), d = d0(), f = new e.Quaternion(), x = d0(0, 1, 0), M = [], R = 0, _ = new e.OctahedronGeometry(1).scale(1, 1, 0.35), E = 18, g = Array.from({ length: E }, (L, T) => {
    let q = Math.floor(T / 3), D = f0(T * 7) * j0, w = (f0(T * 3 + 1) - 0.5) * 2.1;
    return { d: d0(Math.sin(D) * Math.cos(w), Math.sin(w), Math.cos(D) * Math.cos(w)), p: d0(i + (f0(T + 5) - 0.5) * 1.9, 1.15 + (f0(T + 9) - 0.5) * 1.4, c + (f0(T + 13) - 0.5) * 1.9), t: lO[q] + 0.03 * (T % 3), l: 2 + 1.5 * f0(T + 21) };
  }), m = a46.veus(_, "#ffffff", E, { ordem: 7 }), b = a46.veus(_, "#8fa3c8", E, { ordem: 6, op: 0.75 }), h = a46.veus(new e.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), "#0a0a10", 7, { soma: false, op: 0.85, ordem: 1 }), v = a46.veus(new e.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), A, 7, { ordem: 2 }), S = (L) => () => {
    a46.som(L % 2 ? "shing" : "corte");
    let T = a46.estado("#ffffff", { topo: 2.6 });
    T.uGrao.value = 11, T.uTom.value.set("#20232e"), T.uTinge.value = 0.5, T.uBanho.value = 0.75;
    let q = 0.25 + [3, 0, 5, 2, 4, 1][L] / 5 * 4, D = 2 + 0.25 * (L % 2), w = i + Math.sin(q) * D, C = c + Math.cos(q) * D, z = a46.replica({ u: T, parado: true, sombra: false }), P = a46.mundo(w, 0, C), F = Math.atan2(l.x - P.x, l.z - P.z) - o.dir;
    z.poe(Xl(u.copy(o.p), P, 1, F, p)), M.push({ u: T, eu: z, t: 0, M: p.clone(), sai: d0(Math.sin(q), 0, Math.cos(q)) }), t.poeira(P, 4, 2), t.fio?.(o.b, ["#ffffff", "#c9cedd"]), L === 5 && t.treme(0.05);
  };
  return { clima: { ceu: "#4a4d58", nevoa: "#41444e", luz: "#e4e8f4", sol: 0.6, hemi: "#8a90a4", claro: 0.8 }, quando: [0.3, 1.2], resto: 0.7, marcos: [...lO.map((L, T) => [L, S(T)]), [1.3, () => {
    a46.som("zumbe");
  }], [l7, () => {
    R = 1, a46.som("trava"), a46.som("estouro"), a46.som("terror"), t.treme(0.3), a46.osso("Spine2", u), t.clarao(u, "#ffffff", 1.4), b.material.color.set(A);
    for (let L of g) a46.mundo(L.p.x, L.p.y, L.p.z, u), d.copy(L.d).applyQuaternion(a46.base.quaternion), t.risco(u.clone().addScaledVector(d, -L.l * 1.2), u.clone().addScaledVector(d, L.l * 1.2), A, 0.3);
    t.clarao(l.clone().setY(1.2), A, 3.4), t.clarao(l.clone().setY(1.2), "#ffffff", 1.6), t.anel(l, A, 0.6, 5.2, 0.5, { chao: true }), t.anel(l.clone().setY(1.2), "#ffffff", 0.4, 3.4, 0.35, { fino: true });
    for (let L of M) {
      L.u.uLume.value.set(A);
      let T = a46.mundo(i + L.sai.x * 2.1, 1.1, c + L.sai.z * 2.1);
      t.estilhaca(T, 9, [A, "#ffffff", "#8a90a4"], { f: 5, g: 6, t: 0.15, d: 0.7, alonga: 2.2, raio: 0.5 });
    }
  }], [2.12, () => a46.som("corte")], [2.22, () => a46.som("shing")], [3.32, () => {
    a46.som("shing");
  }]], anda({ t: L, dt: T, relogio: q, fim: D }) {
    let w = Ge(D), C = Math.max(0, L - l7);
    for (let z of M) z.t += T, z.u.uSome.value = R ? Math.min(1.02, 0.05 + C * 1.5 + w) : w, z.u.uBanho.value = R ? 1.4 : 0.6 + 0.9 * Math.exp(-z.t * 9), z.u.uTinge.value = ee(0, 0.55, Ie(z.t / 0.2)), R && z.eu.poe(z.eu.M.copy(z.M).premultiply(new e.Matrix4().makeTranslation((n.x * z.sai.x + r.x * z.sai.z) * C * 0.5, C * 0.12, (n.z * z.sai.x + r.z * z.sai.z) * C * 0.5)));
    g.forEach((z, P) => {
      let F = Ie((L - z.t) / 0.07), U = R ? Math.max(0, 1 - C / 0.5) : 1, I = R ? 1 + 5 * Math.max(0, 1 - C / 0.12) : 1 + 0.25 * Math.sin(q * 7 + P);
      f.setFromUnitVectors(x, z.d), u.copy(z.p).addScaledVector(z.d, -z.l * (1 - F));
      for (let [B, V] of [[m, 0.011], [b, 0.034]]) me(B, P, u, null, F && U * (1 - w) > 0 ? [V * I * U, z.l * F * (1 - w), V * I * U] : 0, f);
    });
    for (let z = 0; z < 7; z++) {
      let P = z * 0.9 + 0.3, F = h0(L, l7 + 0.02 * z, l7 + 0.02 * z + 0.09), U = 3.2 + 2 * f0(z), I = i + (f0(z + 2) - 0.5) * 1.6, B = c + (f0(z + 6) - 0.5) * 1.6;
      me(h, z, [I, 0.022, B], [0, P, 0], F ? [0.07 * (1 - w), 1, U * F] : 0), me(v, z, [I, 0.026, B], [0, P, 0], F ? [0.035 * (1 - w) * (0.35 + 0.65 * Math.exp(-C * 1.3)), 1, U * F] : 0);
    }
  } };
}
function Hp(a46, e, t, o, r) {
  let n = [], s = [[0, 0]], i = (A) => t * A ** 1.6;
  for (let A = 1; A <= o; A++) {
    let p = i((A - 0.5) / o), [u, d] = s[A - 1];
    s.push([u + Math.cos(p) * a46 / o, d + Math.sin(p) * a46 / o]);
  }
  let c = (A) => e * Math.sin(Math.PI * Math.min(1, A * 0.9 + 0.1)) ** 0.8 * (A >= 1 ? 0 : 1), l = (A, p, u) => {
    let d = A / o, f = i(d), [x, M] = s[A], R = c(d) * p * (1 + 0.1 * Math.sin(A * 2.3)), _ = (p ? 0.34 * c(d) : 0) - u * 0.05 * e * 3 * (1 - d * 0.7);
    return [R, x + Math.sin(f) * _, M - Math.cos(f) * _];
  };
  for (let A = 0; A < o; A++) for (let [p, u] of [[0, -1], [1, 1]]) for (let [d, f] of [[-1, 0], [0, 1]]) {
    let x = l(A, d, p), M = l(A, f, p), R = l(A + 1, f, p), _ = l(A + 1, d, p);
    for (let E of [[x, M, R], [x, R, _]]) n.push(...(u > 0 ? E : [E[0], E[2], E[1]]).flat());
  }
  return Y(O00(n), (A, p, u, d) => r(A.y / a46, A.x / e, p, d));
}
var z00 = new W0("#3a0612"), P00 = new W0("#b3122a"), F00 = new W0("#f0342e"), pO = new W0("#ff8a5a"), Nf = (a46, e, t, o) => {
  o.copy(z00).lerp(P00, Ie(a46 * 2.4)).lerp(F00, Ie((a46 - 0.3) * 1.6)), a46 > 0.82 && o.lerp(pO, (a46 - 0.82) * 3.4), Math.abs(e) < 0.3 && a46 > 0.12 && o.lerp(pO, 0.24);
}, O00 = (a46) => new ue().setAttribute("position", new Z0(a46, 3));
function uO(a46) {
  let { T: e, fx: t, lut: o, p0: r, dir: n, lado: s, rx: i, rz: c } = a46, l = "#ff5540", A = a46.estado(l, { topo: 6 }), p = a46.estado(l, { topo: 1.2 }), u = Math.atan2(i, c), d = Math.hypot(i, c), f = d0(), x = new e.Quaternion(), M = new e.Quaternion(), R = d0(), _ = d0();
  A.uBanho.value = 0.16, p.uBanho.value = 0.2, A.uGrao.value = 6;
  let E = Nf, g = [Y(ot([[0, -0.05, 0], [0.02, 0.3, 0.01], [0, 0.58, 0.03]], () => 0.013, { N: 2, lados: 3 }), "#3c4522")];
  for (let V = 0; V < 6; V++) {
    let G = V / 6 * j0, H = new e.Matrix4().makeRotationY(G).setPosition(0, 0.57, 0.03).multiply(new e.Matrix4().makeRotationX(0.75));
    g.push(Y(Hp(0.27, 0.034, 2.7, 4, E), (N, k) => k.y > 0.1 ? "#f23a30" : "#b3142a", { matriz: H })), V % 2 === 0 && g.push(Y(ot([[0, 0.57, 0.03], [Math.sin(G) * 0.15, 0.62, Math.cos(G) * 0.15 + 0.03], [Math.sin(G) * 0.27, 0.78, Math.cos(G) * 0.27 + 0.03]], () => 6e-3, { N: 2, lados: 3 }), "#ff9a72"));
  }
  let m = 190, b = [];
  for (let V = 0; b.length < m && V < 900; V++) {
    let G = V % 3 === 0, H = V * 2.39996, N = 0.75 + 4.6 * Math.sqrt(f0(V)), k = G ? (f0(V + 3) - 0.5) * 1.7 : Math.sin(H) * N, K = G ? 0.8 + f0(V + 7) * (d + 0.9) : Math.cos(H) * N - 0.9;
    f.set(k, 0, K), G && f.applyAxisAngle(d0(0, 1, 0), u), !(Math.hypot(f.x, f.z - 0.4) < 0.72 || Math.hypot(f.x - i, f.z - c) < 0.62) && b.push({ x: f.x, z: f.z, d: Math.hypot(f.x, f.z - 0.5), g: f0(V + 1) * j0, s: 0.62 + 0.55 * f0(V + 5) });
  }
  for (let V = 0; V < 16; V++) {
    let G = V / 16 * j0, H = 0.95 + 0.4 * f0(V);
    b.push({ x: i + Math.sin(G) * H, z: c + Math.cos(G) * H, d: d + 0.4 + 0.02 * V, g: G, s: 0.9 + 0.45 * f0(V + 2) });
  }
  let h = a46.malha(N0(g), { n: b.length, u: p, larg: 8e-3, sombra: false }), v = [[1.7, "#6e0f1e", 0.016], [1.45, "#8f1526", 0.021]].map(([V, G, H], N) => {
    let k = a46.veu(Fo(V, 13, 3 + N), G, { soma: false, op: 0.5, ordem: N });
    return k.position.set(0, H, 0.35), k;
  }), S = new e.Group();
  a46.base.add(S);
  let L = a46.malha(N0(Y(ot([[0.5, -0.4, -2.5], [0.75, 1, -2.95], [0.2, 2.8, -2.85], [0, 3.72, -1.85]], (V) => 0.2 - 0.05 * V, { N: 16, lados: 6, ate: 0.8, gomo: 0.07 }), (V, G) => G.y > 0.3 ? "#6e2b34" : "#43151f"), ...Array.from({ length: 7 }, (V, G) => {
    let H = 0.15 + G * 0.11, N = -0.4 + 3.6 * H, k = G * 2.4;
    return Y(we([[0.1, 0, 0], [-0.05, 0.1, 0.06], [-0.05, -0.1, 0.06], [-0.05, 0, -0.08], [0.12, 0.1, 0.34]]), "#7c2a36", { gira: [0, k * 57, 0], em: [0.62 - 0.2 * Math.abs(H - 0.4) * 2, N, -2.78], idade: H * 0.8, eixo: [0.6, N, -2.8] });
  })), { u: A, cresce: true, larg: 0.025 }), T = N0(Hp(2.5, 0.42, 2.5, 9, E)), q = N0(Hp(2.05, 0.36, 2.9, 8, E)), D = a46.malha(T, { n: 6, u: A, larg: 0.028, onde: S }), w = a46.malha(q, { n: 6, u: A, larg: 0.026, onde: S }), C = a46.malha(N0(Y(ot([[0, 0, 0], [0, 0.9, 0.12], [0, 1.9, -0.2], [0, 2.6, -0.95]], (V) => 0.034 - 0.016 * V, { N: 8, lados: 4, gomo: 0 }), "#ff7a52", { aceso: 0.35 }), Y(new e.OctahedronGeometry(1), "#ffd9a0", { escala: [0.07, 0.15, 0.07], em: [0, 2.64, -1.02], aceso: 0.85 })), { n: 12, u: A, larg: 0.014, onde: S }), z = a46.malha(N0(Y(new e.IcosahedronGeometry(0.4, 1), (V, G) => G.y > 0.6 ? "#1a0308" : "#5a0d1c", { escala: [1, 0.62, 1] })), { u: A, larg: 0.025, onde: S }), P = new e.BufferGeometry().setAttribute("position", new e.Float32BufferAttribute([-1, 0, 0, 0, 0, -0.55, 0, 0, 0.55, 1, 0, 0, 0, 0, 0.55, 0, 0, -0.55], 3)), F = a46.veu(P, "#ffb347", { soma: false, onde: S, ordem: 7 }), U = a46.veu(P, "#1a0206", { soma: false, onde: S, ordem: 8 });
  F.position.y = 0.262, U.position.y = 0.268;
  let I = 0, B = 0;
  return { clima: { ceu: "#8a2434", nevoa: "#5e2030", luz: "#ffc0b0", sol: 0.72, hemi: "#b0707a", claro: 0.84 }, quando: [0.5, 1.45], resto: 0.95, marcos: [[0.46, () => {
    a46.som("katana"), a46.som("florada"), t.treme(0.12);
    let V = a46.mundo(0, 0, 0.42);
    t.racha(V, 1.1, l), t.anel(V, l, 0.3, 2.4, 0.45, { chao: true }), t.petalas(V.setY(0.25), 22, { f: 3.4 });
  }], [0.9, () => a46.som("petalas")], [1.36, () => {
    a46.som("terror"), a46.som("florada"), t.treme(0.3), t.anel(r, l, 0.8, 8, 0.8, { chao: true, fino: true }), t.petalas(a46.mundo(0, 3.3, -1.5), 60, { f: 6, raio: 0.8, d: 2, t: 0.12 });
  }], [1.9, () => {
    a46.som("coro");
  }], [3.2, () => {
    a46.som("katana"), a46.som("petalas"), t.treme(0.08);
  }]], anda({ t: V, dt: G, relogio: H, vivo: N, fim: k }) {
    let K = Ge(k), W = Ue((V - 1.3) / 0.55, 1.3), $ = h0(V, 0.6, 1.3), X = h0(V, 3.02, 3.26);
    A.uSome.value = K, A.uCresce.value = 1.2 * $, L.visible = V > 0.6, B = 0.1 * Math.sin(H * 1.7) + 0.55 * X, v.forEach((o0, c0) => o0.scale.setScalar(Math.max(1e-3, h0(V, 0.46, 0.8 + 0.1 * c0) * (1 - K)))), b.forEach((o0, c0) => {
      let l0 = 0.5 + o0.d * 0.15, y0 = Ue((V - l0) / 0.3, 1.5) * (1 - Ge(Ie(k * 1.6 - 0.05 * (c0 % 7)))), U0 = 0.12 * Math.sin(H * 1.8 + o0.x * 1.1 + o0.z * 0.8);
      x.setFromAxisAngle(d0(c, 0, -i).normalize(), B * 0.8 + U0), M.setFromAxisAngle(d0(0, 1, 0), o0.g), me(h, c0, [o0.x, 0, o0.z], null, y0 ? [o0.s * y0, o0.s * y0 * (0.9 + 0.2 * (c0 % 3) / 2), o0.s * y0] : 0, x.multiply(M));
    });
    let J = 0.05 * Math.sin(H * 1.6), n0 = ee(0.1, 0.86, W) + J, g0 = ee(0.08, 1, W), a0 = ee(0.46, 1.22, Ie(W)) * $;
    S.visible = $ > 0.02, S.position.set(0, 3.72 + 0.05 * Math.sin(H * 1.2) - 0.3 * X, -1.82 + 0.4 * X), S.rotation.set(1.12 + 0.05 * Math.sin(H * 0.9) + 0.18 * X, 0, 0.05 * Math.sin(H * 0.7)), S.scale.setScalar(Math.max(1e-3, a0));
    for (let o0 = 0; o0 < 6; o0++) {
      let c0 = o0 / 6 * j0, l0 = (y0, U0, Y0) => {
        x.setFromAxisAngle(d0(0, 1, 0), Y0).multiply(M.setFromAxisAngle(d0(1, 0, 0), U0)), me(y0, o0, [0, 0.05, 0], null, [1, 1, g0], x);
      };
      l0(D, n0 + 0.12 + 0.03 * Math.sin(H * 2 + o0), c0), l0(w, n0 * 0.74 + 0.03 * Math.sin(H * 2.2 + o0 * 2), c0 + j0 / 12);
    }
    for (let o0 = 0; o0 < 12; o0++) {
      let c0 = o0 / 12 * j0 + 0.13, l0 = 0.16 * X;
      x.setFromAxisAngle(d0(0, 1, 0), c0).multiply(M.setFromAxisAngle(d0(1, 0, 0), ee(0.05, 1.02, W) - l0 + 0.04 * Math.sin(H * 2.4 + o0 * 1.3))), me(C, o0, [0, 0.1, 0], null, [1, 0.94 + 0.12 * (o0 % 2), g0], x);
    }
    let p0 = H % 2.6 < 0.1 ? 0.1 : 1, Q = Ue((V - 1.86) / 0.2, 1) * p0 * (1 - K);
    F.visible = U.visible = Q > 0.01, F.scale.set(0.31, 1, 0.42 * Q), U.scale.set(0.055 + 0.01 * Math.sin(H * 6), 1, 0.4 * Q);
    let r0 = Math.sin(H * 1.1) * 0.05 * (1 - X);
    if (U.position.x = r0, !!N) for (I -= G; V > 1.3 && I < 0; ) {
      I += X > 0.5 ? 0.012 : 0.03;
      let o0 = Math.random() * j0, c0 = 0.6 + Math.random() * 2.2;
      X > 0.5 ? (a46.mundo(Math.sin(o0) * c0, 0.5 + Math.random() * 2.8, -0.8 + Math.cos(o0) * c0, f), R.copy(a46.meta).setY(1.2).sub(f), t.petalas(f, 1, { f: 9, g: 0, d: 0.7, t: 0.11, dir: R.normalize(), cima: 0.05, raio: 0.1 })) : t.petalas(a46.mundo(Math.sin(o0) * c0, 3 + Math.random() * 1.8, -1.6 + Math.cos(o0) * c0 * 0.6, f), 1, { f: 1, g: 1, d: 2.4, t: 0.11 });
    }
  } };
}
var dO = "#1b1830", I00 = "#2c2848", B00 = "#544c88", U1 = (a46, e) => e.y > 0.45 ? B00 : e.y > -0.25 ? I00 : dO, V00 = () => {
  let a46 = (e, t, o, r, n, s = 0.09) => Y(we([[e - s, t, o - 0.1], [e + s, t, o - 0.1], [e, t - 0.05, o + 0.12], [e * 1.3, t + r * Math.cos(n), o - r * Math.sin(n)]]), U1);
  return { tronco: N0(Y(we([[-0.17, 0.14, 0.42], [0.17, 0.14, 0.42], [-0.23, -0.1, 0.34], [0.23, -0.1, 0.34], [0, -0.34, 0.38], [0, 0.32, 0.26], [-0.15, 0.2, 0], [0.15, 0.2, 0], [0, -0.24, 0.02], [-0.15, -0.08, 0], [0.15, -0.08, 0]]), U1), Y(we([[-0.12, 0.14, 0.02], [0.12, 0.14, 0.02], [0, 0.22, -0.06], [0, -0.14, 0], [-0.1, 0, -0.24], [0.1, 0, -0.24], [-0.15, 0.04, -0.48], [0.15, 0.04, -0.48], [-0.14, -0.14, -0.44], [0.14, -0.14, -0.44], [0, 0.12, -0.54], [0, -0.08, -0.6]]), U1), ...[[0, 0.24, 0.36, 0.38, 0.8, 0.1], [0.13, 0.18, 0.32, 0.32, 0.95, 0.1], [-0.13, 0.18, 0.32, 0.32, 0.95, 0.1], [0, 0.24, 0.14, 0.34, 1, 0.1], [0.1, 0.18, 0.06, 0.26, 1.15], [-0.1, 0.18, 0.06, 0.26, 1.15], [0, 0.16, -0.1, 0.22, 1.2, 0.07], [0, 0.08, -0.3, 0.16, 1.25, 0.06], [0.2, 0.02, 0.38, 0.3, 1.75], [-0.2, 0.02, 0.38, 0.3, 1.75], [0.12, -0.16, 0.36, 0.24, 2.2], [-0.12, -0.16, 0.36, 0.24, 2.2]].map((e) => a46(...e))), cabeca: N0(Y(we([[-0.13, 0.13, 0.1], [0.13, 0.13, 0.1], [-0.17, 0, -0.02], [0.17, 0, -0.02], [0, 0.17, 0], [-0.1, -0.08, 0.16], [0.1, -0.08, 0.16], [0, -0.13, -0.05], [-0.09, 0.07, 0.24], [0.09, 0.07, 0.24]]), U1), Y(we([[-0.075, 0.055, 0.2], [0.075, 0.055, 0.2], [-0.075, -0.045, 0.2], [0.075, -0.045, 0.2], [-0.05, 0.02, 0.48], [0.05, 0.02, 0.48], [-0.05, -0.05, 0.47], [0.05, -0.05, 0.47], [0, 0.035, 0.5]]), U1), Y(we([[-0.035, 0.05, 0.47], [0.035, 0.05, 0.47], [0, 0, 0.53], [0, 0.05, 0.52]]), "#0d0a16"), ...[1, -1].flatMap((e) => [Y(we([[e * 0.05, 0.12, 0.02], [e * 0.16, 0.08, 0], [e * 0.09, 0.1, 0.08], [e * 0.15, 0.36, -0.04]]), U1), Y(we([[e * 0.17, 0.02, 0], [e * 0.15, -0.1, 0.05], [e * 0.1, 0, -0.08], [e * 0.24, -0.1, -0.16]]), U1), Y(we([[e * 0.042, -0.03, 0.44], [e * 0.06, -0.03, 0.4], [e * 0.035, -0.03, 0.39], [e * 0.046, -0.13, 0.43]]), "#f2f6ff", { aceso: 0.5 })])), boca: N0(Y(we([[-0.06, 0, 0], [0.06, 0, 0], [-0.06, -0.05, 0.02], [0.06, -0.05, 0.02], [-0.035, 0, 0.26], [0.035, 0, 0.26], [0, -0.045, 0.24]]), U1), ...[1, -1].map((e) => Y(we([[e * 0.03, 0, 0.24], [e * 0.045, 0, 0.2], [e * 0.022, 0, 0.19], [e * 0.032, 0.075, 0.22]]), "#f2f6ff", { aceso: 0.5 }))), coxa: N0(Y(we([[-0.06, 0.1, 0.08], [0.06, 0.1, 0.08], [-0.065, 0.02, -0.12], [0.065, 0.02, -0.12], [-0.032, -0.37, 0.035], [0.032, -0.37, 0.035], [-0.032, -0.37, -0.035], [0.032, -0.37, -0.035]]), U1)), canela: N0(Y(we([[-0.032, 0.03, 0.036], [0.032, 0.03, 0.036], [-0.03, 0.02, -0.045], [0.03, 0.02, -0.045], [-0.024, -0.34, 0.022], [0.024, -0.34, 0.022], [-0.024, -0.34, -0.022], [0.024, -0.34, -0.022]]), U1), Y(we([[-0.055, -0.33, -0.05], [0.055, -0.33, -0.05], [-0.06, -0.41, -0.05], [0.06, -0.41, -0.05], [-0.055, -0.41, 0.13], [0.055, -0.41, 0.13], [0, -0.33, 0.08]]), dO)), cauda: N0(Y(ot([[0, 0, 0], [0, -0.02, -0.25], [0, 0.03, -0.5], [0, 0.12, -0.74]], (e) => e > 0.96 ? 4e-3 : 0.03 + 0.1 * Math.sin(Math.PI * Math.min(1, e * 0.9 + 0.05)) ** 1.3, { N: 7, lados: 5, gomo: 0.05 }), U1)) };
};
function hO(a46) {
  let { T: e, fx: t, lut: o, dir: r, p0: n, rx: s, rz: i } = a46, c = "#8fe6ff", l = a46.estado(c, { topo: 2.6 }), A = o.b, p = 24, u = 2.3;
  l.uBanho.value = 0.3, l.uGrao.value = 10;
  let d = new e.Group();
  a46.base.add(d);
  let f = Array.from({ length: 9 }, (F, U) => d0().setFromSphericalCoords(1, 0.5 + 2 * f0(U), u + Math.PI + (f0(U + 4) - 0.5) * 2.4).multiplyScalar(1)), x = Y(new e.IcosahedronGeometry(6.4, 7), (F, U) => {
    let I = Math.min(...f.map((B, V) => B.distanceTo(U) / (0.16 + 0.26 * f0(V + 8))));
    return I < 0.72 ? "#b9cde4" : I < 1 ? "#cddff2" : I < 1.16 ? "#f6fcff" : "#e2effb";
  }, { tom: 0.015 }), M = a46.veu(x, "#ffffff", { soma: false, onde: d, ordem: -2, vertexColors: true, side: e.FrontSide });
  M.material.depthWrite = true;
  let R = [[6.5, 8, 0.28], [8, 10.6, 0.12]].map(([F, U, I]) => {
    let B = a46.veu(new e.RingGeometry(F, U, 28), "#9fd8ff", { onde: d, op: I, ordem: -3 });
    return B.rotation.y = u + Math.PI, B;
  }), _ = V00(), E = [[1.95, -0.35, 1.3], [-2, 0.1, 1.28], [3.5, -1.6, 1.42], [-3.7, -1.2, 1.42], [-1.75, -2.9, 2.35]].map(([F, U, I], B) => ({ x: F, z: U, s: I, x0: F * 1.5 + (f0(B) - 0.5) * 2, z0: -13 - 2 * f0(B + 3), t0: 0.98 + 0.07 * B, dura: 0.82, f: f0(B) * j0, salta: B < 2 })), g = E.length, m = { tronco: a46.malha(_.tronco, { n: g, u: l, larg: 0.016 }), cabeca: a46.malha(_.cabeca, { n: g, u: l, larg: 0.013 }), boca: a46.malha(_.boca, { n: g, u: l, larg: 0.01 }), coxa: a46.malha(_.coxa, { n: g * 4, u: l, larg: 0.012 }), canela: a46.malha(_.canela, { n: g * 4, u: l, larg: 0.011 }), cauda: a46.malha(_.cauda, { n: g, u: l, larg: 0.013 }) }, b = new e.BufferGeometry().setAttribute("position", new e.Float32BufferAttribute([-1, -0.3, 0, 0.2, -0.45, 0, 1, 0.7, 0, -1, -0.3, 0, 1, 0.7, 0, -0.1, 0.4, 0], 3)), h = a46.veus(b, "#ff7ae0", g * 2, { ordem: 6 }), v = a46.veus(b, "#ffffff", g * 2, { ordem: 7 }), S = new e.Object3D(), L = new e.Matrix4(), T = new e.Matrix4(), q = new e.Matrix4(), D = new e.Matrix4().makeScale(0, 0, 0), w = (F, U, I) => {
    F.setMatrixAt(U, I), F.instanceMatrix.needsUpdate = true;
  }, C = (F, U, I, B, V = 0, G = 0, H = 0, N = 1) => (S.position.set(U, I, B), S.rotation.set(V, G, H, "YXZ"), S.scale.setScalar(N), S.updateMatrix(), q.copy(F).multiply(S.matrix).clone()), z = 0, P = d0();
  return { clima: { ceu: "#263a68", nevoa: "#22304f", luz: "#bfdcff", sol: 0.62, hemi: "#6f8cc0", claro: 0.82, estrelas: 1 }, quando: [0.75, 1.35], resto: 0.75, marcos: [[0.42, () => {
    a46.som("garra"), a46.som("pedra"), t.treme(0.08), t.racha(a46.mundo(0, 0, 0.7), 1.2, c), t.poeira(a46.mundo(0, 0, 0.7), 9);
  }], [0.86, () => {
    a46.som("uivo_longo"), t.uivo(A);
  }], [1.12, () => t.uivo(A)], [1.36, () => t.uivo(A)], [1.56, () => {
    a46.som("terror"), t.treme(0.3), t.anel(n, c, 0.8, 8, 0.8, { chao: true, fino: true });
  }], [1.98, () => {
    a46.som("alcateia");
  }], [2.95, () => a46.som("rosnado")], [3.32, () => {
    a46.som("bote"), a46.som("garra"), t.treme(0.12);
  }], [3.5, () => {
    for (let F of E.slice(0, 2)) t.poeira(a46.mundo(s + (F.x < 0 ? -1.35 : 1.1), 0, i + (F.x < 0 ? -1.2 : 1.5)), 7, 3);
    a46.som("garra");
  }]], anda({ t: F, dt: U, relogio: I, vivo: B, fim: V }) {
    let G = Ge(V), H = h0(F, 0.86, 1.7);
    if (l.uSome.value = G, d.position.set(Math.sin(u) * p, ee(-8, 8.4, H) - 13 * G, Math.cos(u) * p), R.forEach((N, k) => {
      N.material.opacity = [0.3, 0.13][k] * (0.9 + 0.1 * Math.sin(I * 2)) * H * (1 - G);
    }), E.forEach((N, k) => {
      let K = Ie((F - N.t0) / N.dura), W = 1 - (1 - K) ** 1.8, $ = h0(K, 0.72, 1), X = h0(F, 1.95 + 0.06 * k, 2.15 + 0.06 * k) * (1 - h0(F, 2.75, 2.95)), J = h0(F, 2.85, 3.05), n0 = N.salta ? Ie((F - 3.24) / 0.26) : 0, g0 = ee(N.x0, N.x, W), a0 = ee(N.z0, N.z, W), p0 = 0, Q = Math.atan2(s - g0, i - a0) * 0.85 * $, r0 = I * 17 + N.f, o0 = K > 0 && K < 1 ? 1 - $ : 0, c0 = Math.sin(I * 3 + N.f), l0 = 0;
      if (n0) {
        let re = Ge(n0), M0 = s + (N.x < 0 ? -1.35 : 1.1), i0 = i + (N.x < 0 ? -1.5 : 1.75);
        g0 = ee(g0, M0, re), a0 = ee(a0, i0, re), p0 = 0.75 * Math.sin(Math.PI * n0), Q = ee(Q, Math.atan2(s - M0, i - i0), re), l0 = Math.cos(Math.PI * n0) * 0.5 * (n0 < 1 ? 1 : 0);
      }
      let y0 = a46.mata?.saltos?.[k], U0 = y0 ? Ie((F - y0.t) / y0.d) : 0, Y0 = y0 ? h0(F, y0.t - 0.3, y0.t - 0.02) : 0, x0 = 0;
      if (y0 && Y0 && (g0 = ee(g0, y0.x0, Y0), a0 = ee(a0, y0.z0, Y0), Q = Math.atan2(y0.x1 - y0.x0, y0.z1 - y0.z0), U0 && (x0 = U0 < 1 ? 1 : 0, g0 = ee(y0.x0, y0.x1, U0), a0 = ee(y0.z0, y0.z1, U0), p0 = (0.95 / N.s + 0.12) * Math.sin(Math.PI * U0), l0 = 0.55 * Math.cos(Math.PI * U0) * x0)), K <= 0) {
        for (let re in m) for (let M0 = 0; M0 < (/coxa|canela/.test(re) ? 4 : 1); M0++) w(m[re], /coxa|canela/.test(re) ? k * 4 + M0 : k, D);
        w(h, k * 2, D), w(h, k * 2 + 1, D), w(v, k * 2, D), w(v, k * 2 + 1, D);
        return;
      }
      let le = 0.1 * J * (1 - (n0 || x0)) + 0.03 * $ * (1 - X), he = 0.86 - le + 0.07 * o0 * Math.sin(r0) + 8e-3 * c0, ve = 0.2 * o0 * Math.cos(r0) - 0.14 * X + 0.08 * J - l0 - 0.18 * $ * (1 - h0(K, 0.95, 1)) * 0;
      S.position.set(g0, (he + p0) * N.s, a0), S.rotation.set(ve, Q, 0, "YXZ"), S.scale.setScalar(N.s), S.updateMatrix(), L.copy(S.matrix), w(m.tronco, k, L);
      let J0 = J * 0.02 * Math.sin(I * 43 + k), Pe = ee(0.12 + 0.18 * o0, -0.95, X) + 0.2 * J - ve * 0.6 + J0, Se = C(L, 0, ee(0.2, 0.3, X) - 0.12 * J, ee(0.52, 0.4, X), Pe, 0.12 * Math.sin(I * 1.3 + N.f) * (1 - J) * $, J0);
      w(m.cabeca, k, Se), w(m.boca, k, C(Se, 0, -0.045, 0.2, 0.12 + 0.34 * X + 0.4 * J + 0.45 * (x0 || n0 > 0 && n0 < 1 ? 1 : 0) + 0.04 * c0));
      for (let re of [0, 1]) for (let [M0, i0] of [[h, 1.7], [v, 0.95]]) {
        let P0 = re ? -1 : 1;
        S.position.set(P0 * 0.088, 0.075, 0.222), S.rotation.set(-0.25, P0 * 0.62, 0), S.scale.set(P0 * 0.046 * i0, 0.034 * i0 * (1 - G) * (I % (2 + f0(k)) < 0.08 ? 0.1 : 1), 1), S.updateMatrix(), w(M0, k * 2 + re, q.copy(Se).multiply(S.matrix));
      }
      w(m.cauda, k, C(L, 0, 0.1, -0.56, 0.5 * o0 * Math.sin(r0 + 1) + ee(-0.5, 0.35, J) + 0.3 * o0, 0.22 * Math.sin(I * 2.6 + N.f)));
      for (let re = 0; re < 4; re++) {
        let M0 = re < 2, i0 = re % 2 ? -1 : 1, P0 = r0 + (M0 ? 0 : 2.5) + (re % 2 ? 0.55 : 0), xe = i0 * 0.15, pe = M0 ? -0.08 : -0.06, Le = M0 ? 0.3 : -0.42, ze = 0.76, w0 = Math.asin(Ie((ze - (he + pe * Math.cos(ve) - Le * Math.sin(ve))) / ze, 0, 0.6)) + 0.12, D0 = [M0 ? -w0 : w0 * 0.9 - 0.12, M0 ? 1.7 * w0 : -1.9 * w0], X0 = x0 || n0 > 0 && n0 < 1 ? 1 : 0, L0 = [M0 ? 0.85 * Math.sin(P0) - 0.1 : -0.85 * Math.sin(P0) + 0.05, M0 ? 0.65 + 0.6 * Math.cos(P0) : -0.75 - 0.55 * Math.cos(P0)], K0 = [M0 ? -1.1 : 0.95, M0 ? 0.3 : -0.35], Q0 = o0 > 0.02 ? 1 - $ : 0, ne = ee(ee(D0[0] - -ve * 1, L0[0], Q0), K0[0], X0), ge = ee(ee(D0[1], L0[1], Q0), K0[1], X0), be = C(L, xe, pe, Le, ne);
        w(m.coxa, k * 4 + re, be), w(m.canela, k * 4 + re, C(be, 0, -0.35, 0, ge));
      }
    }), !!B) {
      if (z -= U, F > 1 && F < 1.9 && z < 0) {
        z = 0.035;
        let N = E[Math.floor(Math.random() * g)], k = Ie((F - N.t0) / N.dura), K = 1 - (1 - k) ** 1.8;
        k > 0 && k < 1 && (t.poeira(a46.mundo(ee(N.x0, N.x, K), 0, ee(N.z0, N.z, K), P), 2, 2.2), t.nevoa(P.clone().setY(0.6), 1, { f: 0.5, r: 0.16, d: 0.5, cor: c }));
      }
      if (F > 1.9 && z < 0) {
        z = 0.09;
        let N = E[Math.floor(Math.random() * g)];
        t.nevoa(a46.mundo(N.x + (Math.random() - 0.5) * 0.5, 0.3 + Math.random() * 0.8, N.z - Math.random() * 0.8, P), 1, { f: 0.3, r: 0.1, d: 0.8, sobe: 0.9, cor: c });
      }
    }
  } };
}
var mc = (a46, e) => e.y > 0.5 ? "#6b7078" : e.y > -0.2 ? "#474b54" : "#2f323a", Dn = (a46, e) => e.y > 0.4 ? "#f0b95a" : e.y > -0.3 ? "#c98a3a" : "#7d4f22", V5 = (a46, e) => e.y > 0.4 ? "#c9764a" : e.y > -0.3 ? "#a5562d" : "#6a341c";
function fO(a46) {
  let { T: e, fx: t, lut: o, p0: r, dir: n, lado: s, rx: i, rz: c } = a46, l = "#ffb04a", A = a46.estado(l, { topo: 5 }), p = a46.estado(l, { topo: 5 }), u = -7.4, d = Math.atan2(i, c), f = Math.hypot(i, c);
  A.uBanho.value = 0.12, p.uBanho.value = 0.14;
  let x = (X, J, n0, g0 = 12) => new e.CylinderGeometry(J, X, n0, g0).rotateX(Math.PI / 2), M = (X, J, n0 = 12) => new e.TorusGeometry(X, J, 4, n0), R = new e.Group();
  a46.base.add(R);
  let _ = 1.72, E = [];
  E.push(Y(x(0.86, 0.86, 3.3), V5, { em: [0, _, -2.2] }), Y(x(0.93, 0.93, 0.62), mc, { em: [0, _, -0.62] }), ...[-1.1, -1.9, -2.7, -3.5].map((X) => Y(x(0.9, 0.9, 0.1), Dn, { em: [0, _, X] })), Y(x(0.8, 0.7, 0.16), mc, { em: [0, _, -0.26] }), Y(M(0.8, 0.07), Dn, { em: [0, _, -0.22] }), Y(x(0.3, 0.24, 0.1, 8), Dn, { em: [0, _ - 0.02, -0.15] }), ...Array.from({ length: 8 }, (X, J) => Y(new e.OctahedronGeometry(0.055), Dn, { em: [Math.sin(J / 8 * j0) * 0.6, _ + Math.cos(J / 8 * j0) * 0.6, -0.17] }))), E.push(...[1, -1].map((X) => Y(we([[X * 0.16, _ + 0.1, -0.12], [X * 0.52, _ + 0.34, -0.12], [X * 0.5, _ + 0.12, -0.12], [X * 0.2, _ + 0.02, -0.12], [X * 0.3, _ + 0.15, -0.2]]), "#ffb04a", { aceso: 1 })), Y(Fe(0.96, 0.1, 0.06, 0.02), "#ff8a2a", { em: [0, _ - 0.42, -0.14], aceso: 1 }), ...[-0.32, -0.16, 0, 0.16, 0.32].map((X) => Y(Fe(0.05, 0.16, 0.08, 0.01), mc, { em: [X, _ - 0.42, -0.11] }))), E.push(Y(new e.CylinderGeometry(0.2, 0.26, 0.7, 10), mc, { em: [0, _ + 1.15, -0.62] }), Y(new e.CylinderGeometry(0.42, 0.22, 0.36, 10), mc, { em: [0, _ + 1.66, -0.62] }), Y(new e.CylinderGeometry(0.45, 0.45, 0.08, 10), Dn, { em: [0, _ + 1.86, -0.62] }), ...[[-1.5, 0.32], [-2.6, 0.36]].flatMap(([X, J]) => [Y(new e.CylinderGeometry(J, J * 1.12, 0.42, 9), Dn, { em: [0, _ + 0.98, X] }), Y(new e.IcosahedronGeometry(J, 1), Dn, { em: [0, _ + 1.18, X], escala: [1, 0.7, 1] })]), Y(x(0.27, 0.32, 0.34, 10), Dn, { em: [0, _ + 1.12, -0.2] }), Y(x(0.25, 0.25, 0.04, 10), "#fff3cf", { em: [0, _ + 1.12, -0.02], aceso: 1 })), E.push(Y(Fe(2.05, 1.75, 1.5, 0.08), V5, { em: [0, _ + 0.42, -4.55] }), Y(Fe(2.4, 0.16, 1.9, 0.05), mc, { em: [0, _ + 1.42, -4.5] }), ...[1, -1].flatMap((X) => [Y(Fe(0.06, 0.62, 0.72, 0.02), "#ffc36a", { em: [X * 1.03, _ + 0.68, -4.5], aceso: 1 }), Y(Fe(0.5, 0.42, 0.05, 0.02), "#ffc36a", { em: [X * 0.62, _ + 0.86, -3.79], aceso: 1 })]), Y(Fe(2, 0.24, 5.2, 0.06), mc, { em: [0, 0.86, -2.75] }), Y(Fe(2.1, 0.34, 0.26, 0.05), Dn, { em: [0, 0.84, -0.1] }), ...[-0.9, -0.6, -0.3, 0, 0.3, 0.6, 0.9].map((X) => Y(ot([[X, 0.8, 0], [X * 0.86, 0.45, 0.32 - Math.abs(X) * 0.12], [X * 0.95, 0.12, 0.72 - Math.abs(X) * 0.42]], () => 0.05, { N: 3, lados: 4, gomo: 0 }), mc)), Y(ot([[-1, 0.12, 0.3], [0, 0.12, 0.74], [1, 0.12, 0.3]], () => 0.055, { N: 4, lados: 4, gomo: 0 }), Dn), ...[1, -1].flatMap((X) => [Y(x(0.27, 0.27, 0.8, 9), Dn, { em: [X * 1.02, 0.72, -0.85] }), Y(x(0.3, 0.3, 0.08, 9), mc, { em: [X * 1.02, 0.72, -0.44] }), Y(ot([[X * 0.86, _ + 0.2, -0.8], [X * 1.05, _ + 0.1, -1.8], [X * 1.05, _ + 0.1, -3.7]], () => 0.045, { N: 5, lados: 5, gomo: 0 }), Dn)])), a46.malha(N0(E), { u: A, larg: 0.024, onde: R });
  let g = 0.56, m = N0(Y(M(g - 0.06, 0.075, 12), mc, { gira: [0, 90, 0] }), Y(new e.CylinderGeometry(0.14, 0.14, 0.16, 8).rotateZ(Math.PI / 2), Dn), ...[0, 1, 2, 3].map((X) => Y(Fe(0.06, (g - 0.08) * 2, 0.08, 0.02), V5, { gira: [X * 45, 0, 0] })), Y(new e.CylinderGeometry(0.07, 0.07, 0.3, 6).rotateZ(Math.PI / 2), Dn, { em: [0, 0.27, 0] })), b = [-1.75, -2.95, -4.15], h = a46.malha(m, { n: 6, u: A, larg: 0.018, onde: R }), v = a46.malha(N0(Y(Fe(0.08, 0.13, 2.75, 0.03), Dn)), { n: 2, u: A, larg: 0.016, onde: R }), S = a46.malha(N0(Y(Fe(0.06, 0.09, 1.1, 0.02), mc)), { n: 2, u: A, larg: 0.014, onde: R }), L = new e.Plane(n.clone(), -(n.dot(r) + u));
  R.traverse((X) => {
    X.isMesh && (X.material.clippingPlanes = [L]);
  });
  let T = new e.Group();
  T.position.z = u, a46.base.add(T);
  let q = [];
  for (let X = 0; X < 11; X++) {
    let J = (X / 10 - 0.5) * Math.PI, n0 = 2.35;
    q.push(Y(we([[-0.36, -0.36, -0.55], [0.36, -0.36, -0.55], [-0.44, 0.4, -0.6], [0.44, 0.4, -0.6], [-0.36, -0.36, 0.45], [0.36, -0.36, 0.45], [-0.44, 0.4, 0.55 + 0.1 * (X % 2)], [0.44, 0.4, 0.55 + 0.1 * (X % 2)]]), X % 2 ? mc : (g0, a0) => a0.y > 0.5 ? "#7b7f86" : "#565a63", { matriz: new e.Matrix4().makeRotationZ(-J).setPosition(Math.sin(J) * n0, 1.9 + Math.cos(J) * n0, 0) }));
  }
  for (let X of [1, -1]) q.push(...[0, 1, 2].map((J) => Y(Fe(0.86, 0.72, 1.15, 0.07, J + X), J % 2 ? mc : (n0, g0) => g0.y > 0.5 ? "#7b7f86" : "#565a63", { em: [X * 2.36, 0.3 + J * 0.7, 0] })), Y(x(0.2, 0.2, 0.2, 8), "#ffb04a", { em: [X * 1.75, 3.95, 0.62], aceso: 0.9 }), Y(M(0.22, 0.06, 8), Dn, { em: [X * 1.75, 3.95, 0.68] }));
  q.push(Y(new e.OctahedronGeometry(0.34), Dn, { em: [0, 4.75, 0.5], escala: 1 })), a46.malha(N0(q), { u: p, larg: 0.03, onde: T });
  let D = a46.veu(new e.ShapeGeometry(new e.Shape([...Array.from({ length: 13 }, (X, J) => {
    let n0 = (J / 12 - 0.5) * Math.PI;
    return new e.Vector2(Math.sin(n0) * 2.1, 1.9 + Math.cos(n0) * 2.1);
  }), new e.Vector2(2.1, -0.2), new e.Vector2(-2.1, -0.2)])), "#0a0708", { soma: false, onde: T, ordem: -1 });
  D.material.depthWrite = true, D.position.z = -0.1;
  let w = a46.malha(N0(Y(M(0.6, 0.12, 12), Dn), ...Array.from({ length: 10 }, (X, J) => Y(Fe(0.17, 0.24, 0.2, 0.03), Dn, { em: [0, 0.74, 0], matriz: new e.Matrix4().makeRotationZ(J / 10 * j0) })), Y(Fe(1.1, 0.14, 0.12, 0.03), V5), Y(Fe(0.14, 1.1, 0.12, 0.03), V5)), { n: 2, u: p, larg: 0.02, onde: T }), C = 24, z = a46.malha(N0(Y(Fe(2.3, 0.1, 0.26, 0.03), (X, J) => J.y > 0.5 ? "#6e5138" : "#4a3626")), { n: C, u: p, larg: 0.014, sombra: false }), P = a46.malha(N0(Y(Fe(0.1, 0.12, 0.62, 0.02), (X, J) => J.y > 0.5 ? "#c3c8cf" : "#5b6069")), { n: C * 2, u: p, larg: 0.012, sombra: false }), F = Array.from({ length: C }, (X, J) => {
    let n0 = u + 0.3 + J * (f - u - 0.5) / (C - 1);
    return n0 < 0 ? { x: 0, z: n0, g: 0, i: J } : { x: Math.sin(d) * n0, z: Math.cos(d) * n0, g: d, i: J };
  }), U = a46.veu(new e.CylinderGeometry(1.7, 0.24, 1, 10, 1, true).rotateX(Math.PI / 2).translate(0, 0, 0.5), "#ffe3a0", { op: 0.16 }), I = a46.veu(new e.CircleGeometry(1.9, 10).rotateX(-Math.PI / 2), "#ffdf9a", { op: 0.3, ordem: 2 });
  I.position.set(i, 0.03, c);
  let B = d0(), V = d0(i, 0.9, c), G = new e.Quaternion(), H = 0, N = 0, k = u - 6, K = 0, W = 0, $ = (X, J, n0, g0, a0) => t.vapor(a46.mundo(X, J, n0), a0.dir || d0(0, 1, 0), g0, { cor: ["#ffffff", "#e8e4de", "#cfc9c4"], ...a0 });
  return { clima: { ceu: "#a8683a", nevoa: "#8d6a4c", luz: "#ffd9a6", sol: 0.86, hemi: "#c2a07c", claro: 0.86 }, quando: [0.5, 1.5], resto: 0.7, marcos: [[0.34, () => {
    a46.som("trava"), a46.som("pedra");
  }], [0.5, () => {
    a46.som("apito"), t.treme(0.08), a46.osso("RightHand", B), $(0, 2.6, -0.2, 8, { f: 2, r: 0.16, d: 0.8, abre: 0.6 });
  }], [0.62, () => {
    a46.som("terremoto"), t.treme(0.12);
    for (let X of [1, -1]) t.poeira(a46.mundo(X * 2.2, 0, u), 10, 4), $(X * 2.2, 0.4, u + 0.5, 8, { f: 2.4, r: 0.4, d: 1.1, abre: 1 });
  }], [0.92, () => {
    a46.som("trem");
  }], [1.12, () => {
    a46.som("freio"), t.treme(0.12);
  }], [1.5, () => {
    a46.som("apito"), a46.som("vapor"), a46.som("terror"), t.treme(0.3);
    for (let X of [1, -1]) $(X * 1.2, 0.6, -2.5, 16, { f: 5.5, r: 0.3, d: 1, abre: 0.4, dir: d0(s.x * X, 0.15, s.z * X), atrito: 3 });
    t.anel(r, l, 0.8, 7.5, 0.7, { chao: true, fino: true });
  }], ...[2.06, 2.38, 2.7, 3.02].map((X) => [X, () => {
    a46.som("pisao"), a46.som("vapor"), t.treme(0.04), W = 1;
    for (let J of [1, -1]) $(J * 1.3, 0.7, -2.6, 5, { f: 3.6, r: 0.2, d: 0.7, abre: 0.3, dir: d0(s.x * J, 0.2, s.z * J), atrito: 3 });
  }]), [3.34, () => {
    a46.som("apito"), a46.som("trem"), t.treme(0.12), W = 1;
  }]], anda({ t: X, dt: J, relogio: n0, vivo: g0, fim: a0 }) {
    let p0 = Ge(a0), Q = Ue((X - 0.56) / 0.36, 0.9), r0 = Ie((X - 0.92) / 0.6), o0 = ee(u - 1.2, -1.75, 1 - (1 - r0) ** 2.3) + 0.62 * Ue((X - 3.32) / 0.22, 1.4) + 0.03 * Math.sin(n0 * 38) * (r0 >= 1 ? 0.4 : 0) + (a46.mata?.trem || 0);
    a46.mata && (a46.mata.z = o0), W = Math.max(0, W - J * 3.2), A.uSome.value = p.uSome.value = p0, A.uBanho.value = 0.12 + 0.4 * W, K += (o0 - k) / g + (X > 2 && X < 3.3 ? J * 0 : 0), k = o0, R.position.set(0, 0.12 + 0.02 * Math.sin(n0 * 31) + 0.05 * W, o0), R.rotation.set(-0.03 * W, 0, 8e-3 * Math.sin(n0 * 23)), R.visible = X > 0.9;
    let c0 = X > 1.9 && X < 3.3 ? Math.sin((X - 2.06) / 0.32 * j0) * 0.35 : 0, l0 = K + c0;
    for (let x0 = 0; x0 < 6; x0++) me(h, x0, [(x0 % 2 ? -1 : 1) * 0.92, g, b[x0 >> 1]], [l0 + x0 % 2 * 1.57, 0, 0], 1);
    for (let x0 of [0, 1]) {
      let le = l0 + x0 * 1.57, he = g + Math.cos(le) * 0.27, ve = Math.sin(le) * 0.27;
      me(v, x0, [(x0 ? -1 : 1) * 1.07, he, b[1] + ve], null, 1), me(S, x0, [(x0 ? -1 : 1) * 1.07, ee(he, 0.72, 0.5), b[0] + ve + 0.5], [-(0.72 - he) * 0.6, 0, 0], 1);
    }
    T.position.y = ee(-5.4, 0, Q) - 5.6 * p0 * p0;
    for (let x0 of [0, 1]) me(w, x0, [(x0 ? -1 : 1) * 2.5, 3.6, 0.35], [0, 0, (x0 ? -1 : 1) * n0 * 1.6], 0.85);
    F.forEach((x0) => {
      let le = Ue((X - 0.6 - x0.i * 0.026) / 0.2, 1.4) * (1 - p0), he = Math.cos(x0.g), ve = Math.sin(x0.g);
      me(z, x0.i, [x0.x, 0.02 - 0.3 * (1 - le), x0.z], [0, x0.g, 0], le ? 1 : 0);
      for (let J0 of [0, 1]) {
        let Pe = (J0 ? -1 : 1) * 0.92;
        me(P, x0.i * 2 + J0, [x0.x + he * Pe, 0.1 - 0.4 * (1 - le), x0.z - ve * Pe], [0, x0.g, 0], le ? [1, 1, (f - u) / (C - 1) / 0.6] : 0);
      }
    });
    let y0 = (X > 1.3 ? X < 1.48 ? n0 * 26 % 2 < 1 ? 1 : 0.2 : 1 : 0) * (1 - p0) * (1 - h0(a46.mata?.trem || 0, 1, 3)), U0 = h0(X, 3.1, 3.3);
    B.set(0, _ + 1.24, o0 + 0.05), V.set(i, 0.7, c), V.sub(B);
    let Y0 = V.length();
    if (G.setFromUnitVectors(d0(0, 0, 1), V.normalize()), U.visible = I.visible = y0 > 0.01, U.position.copy(B), U.quaternion.copy(G), U.scale.set(ee(1, 0.7, U0), ee(1, 0.7, U0), Y0), U.material.opacity = (0.12 + 0.2 * U0) * y0, I.scale.setScalar(ee(1, 0.72, U0)), I.material.opacity = (0.22 + 0.35 * U0) * y0, !!g0 && (N -= J, H -= J, X > 1.1 && N < 0 && o0 > u + 1.2 && (N = r0 < 1 ? 0.03 : 0.075, t.vapor(a46.mundo(0, _ + 2, o0 - 0.62), d0(0, 1.4, 0).addScaledVector(n, r0 < 1 ? -1 : -0.3), 1, { f: 2.2, r: 0.34, d: 1.3, abre: 0.3, sobe: 1.2, cor: ["#6b6460", "#4d4846", "#8a817a"] }), Math.random() < 0.6 && t.estilhaca(a46.mundo(0, _ + 2, o0 - 0.62), 1, ["#ffb35a", "#ff7a2a"], { f: 2, g: 2, cima: 2.4, t: 0.07, d: 0.8 })), X > 1.08 && X < 1.5 && H < 0)) {
      H = 0.015;
      for (let x0 of [1, -1]) t.estilhaca(a46.mundo(x0 * 0.95, 0.2, o0 - 1.75), 2, ["#fff1d0", "#ffb35a", "#ff7a2a"], { f: 5, g: 8, cima: 0.9, t: 0.09, d: 0.4, alonga: 2.6, dir: n });
    }
  } };
}
var A7 = ["#4a4446", "#39343a", "#5a5254", "#2e2a30"], p7 = (a46, e) => e.y > 0.62 ? "#7a6f6c" : A7[Math.floor(f0(a46.x * 5 + a46.y * 7 + a46.z * 3) * 4)], mO = (a46, e, t) => (o) => {
  let r = Ie((o.y - a46) / (e - a46));
  return t(r > 0.66 ? "#ffd65a" : r > 0.33 ? "#ff9a26" : "#f2560f");
}, o_ = (a46, e = 1, t = 9, o = (r) => r) => {
  let r = [Y(ht(a46 * 0.86, e, [1, 1, 1], 18), (n) => o(f0(n.x * 9 + n.y * 4 + e) > 0.5 ? "#ffb52e" : "#ff7a1a"), { aceso: 1 })];
  for (let n = 0; n < t; n++) {
    let s = 1 - (n + 0.5) / t * 2, i = Math.sqrt(1 - s * s), c = n * 2.4 + e;
    r.push(Y(ht(a46 * 0.42, e + n, [1.15, 1, 1.05], 10), p7, { em: [Math.cos(c) * i * a46 * 0.72, s * a46 * 0.72, Math.sin(c) * i * a46 * 0.72], s: n }));
  }
  return N0(r);
};
function U00(a46, e, t) {
  let { T: o, b: r } = a46, n = a46.replica({ u: e, ossos: /^(LeftOmbreira|Queixo)$/, ...t }), s = new o.Box3(), i = d0(), c = new o.Matrix4(), l = new o.Matrix4(), A = new o.Matrix4(), p, u;
  for (let f of n.malhas) {
    let x = f.geometry, M = x.attributes.position, R = x.index;
    if (!R) continue;
    for (let E = 0; E < R.count; E++) s.expandByPoint(i.fromBufferAttribute(M, R.getX(E)).applyMatrix4(f.bindMatrix));
    let _ = f.skeleton.bones.findIndex((E) => /LeftOmbreira$/.test(E.name));
    _ >= 0 && (p = f.skeleton.bones[_], u = f.skeleton.boneInverses[_]);
  }
  let d = s.getCenter(d0());
  return { r: n, cx: s, poe(f, x, M = [0, 0, 0]) {
    p && (A.multiplyMatrices(p.matrixWorld, u).invert(), l.makeTranslation(-d.x, -d.y, -d.z).multiply(A), c.compose(i.set(...f), new o.Quaternion().setFromEuler(new o.Euler(...M, "YXZ")), new o.Vector3(x, x, x)).multiply(l).premultiply(a46.base.matrixWorld), n.poe(c));
  } };
}
function gO(a46) {
  let { T: e, fx: t, b: o, p0: r, rx: n, rz: s, meta: i, fogo: c } = a46, l = c("#ff7a1e"), A = Math.random, p = a46.estado(l, { topo: 7 }), u = a46.estado(l, { topo: 7 }), d = a46.estado(l, { topo: 9 });
  p.uGrao.value = 5, p.uBanho.value = 0.2, u.uBanho.value = 0.3, u.uGrao.value = 6, d.uBanho.value = 0.25;
  let f = 5.1, x = -4.5, M = (H) => 1.05 + 2.9 * (1 - H) ** 1.55, R = 13, _ = 6, E = (H, N) => {
    let k = (N + R) % R, K = H / _, W = (k + H % 2 * 0.5) / R * j0, $ = M(K) * (0.86 + 0.3 * f0(H * 7 + k * 3));
    return [Math.sin(W) * $, K * f * (H === _ ? 0.94 + 0.12 * f0(k) : 1), Math.cos(W) * $];
  }, g = [];
  for (let H = 0; H < _; H++) for (let N = 0; N < R; N++) for (let k of H % 2 ? [[[H, N], [H, N + 1], [H + 1, N + 1]], [[H, N], [H + 1, N + 1], [H + 1, N]]] : [[[H, N], [H, N + 1], [H + 1, N]], [[H, N + 1], [H + 1, N + 1], [H + 1, N]]]) g.push(...k.flatMap(([K, W]) => E(K, W)));
  let m = new e.BufferGeometry().setAttribute("position", new e.Float32BufferAttribute(g, 3)), b = [Y(m, p7)];
  for (let H = 0; H < R; H++) {
    let N = E(_, H);
    if (b.push(Y(ht(0.42 + 0.2 * f0(H), H + 3, [1, 1.3, 0.9], 12), p7, { em: [N[0] * 0.95, N[1] - 0.02, N[2] * 0.95], s: H })), H % 2) {
      let k = E(1, H);
      b.push(Y(ht(0.7 + 0.3 * f0(H + 9), H, [1.2, 1, 1], 14), p7, { em: [k[0] * 1.02, k[1] * 0.7, k[2] * 1.02], s: H + 20 }));
    }
  }
  b.push(Y(new e.CylinderGeometry(1, 0.7, 0.3, 11), c("#ffb52e"), { em: [0, f - 0.2, 0], aceso: 1 }));
  for (let H = 0; H < 7; H++) {
    let N = H / 7 * j0 + 0.45, k = [0, 0.2, 0.42, 0.62, 0.82, 1].map((K, W) => {
      let $ = M(1 - K) * 0.985 + 0.02, X = N + 0.16 * Math.sin(W * 2.1 + H * 3);
      return [Math.sin(X) * $, f * (1 - K) + 0.02, Math.cos(X) * $];
    });
    b.push(Y(ot(k, (K) => 0.1 + 0.1 * K, { N: 9, lados: 5, gomo: 0.2 }), mO(0, f, c), { aceso: 1, tom: 0.1 }));
  }
  let h = a46.malha(N0(b), { u: p, larg: 0.035 });
  h.position.z = x, h.visible = false;
  let v = U00(a46, u), S = t.colunaDeFogo(a46.base), L = 7.2, T = a46.estado(l, { topo: 3 }), q = Math.max(2.4, s + 0.6), D = [1, -1].map((H) => {
    let N = new e.Group(), k = a46.malha(N0(Y(Fp(q + 1.4, 0.44, 0.24, 0.2 * H, 15), (W) => c(f0(W.x * 3 + W.z * 2) > 0.45 ? "#ff9a26" : "#ffc53a"), { aceso: 1 })), { u: T, larg: 0, onde: N, dupla: true, sombra: false }), K = a46.malha(N0(Y(Fp(q + 1.4, 0.6, 0.4, 0.2 * H, 15), "#2a1a16")), { u: T, larg: 0, onde: N, dupla: true, sombra: false });
    return k.position.y = 0.045, K.position.y = 0.03, N.position.set(H * 1.05, 0, -1.5), N.rotation.y = Math.atan2(n - H * 1.05 + H * 1.1, q + 1.2), a46.base.add(N), N;
  }), w = a46.malha(N0(Y(ot([[0, 0, 0], [0.05, -0.5, 0.35], [-0.04, -1.2, 0.5], [0, -1.9, 0.62]], (H) => 0.3 + 0.12 * H, { N: 8, lados: 6, gomo: 0.16 }), mO(-1.9, 0.2, c), { aceso: 1 })), { u: T, larg: 0.02 }), C = 9, z = a46.malha(o_(0.3, 4, 7, c), { n: C, u: d, larg: 0.02, onde: a46.raiz }), P = a46.mundo(0, f, x), F = Array.from({ length: C }, (H, N) => {
    let k = N / C * j0 + 0.3, K = 1.5 + 0.9 * f0(N + 2);
    return { t: 2.24 + N * 0.14, d: 0.62 + 0.14 * f0(N), fim: a46.mundo(n + Math.sin(k) * K, 0.1, s + Math.cos(k) * K), alto: 2.6 + 1.4 * f0(N + 4), s: 0.75 + 0.6 * f0(N + 7), foi: false };
  }), U = d0(), I = d0(), B = 0, V = 0, G = 0;
  return { clima: { ceu: c("#7a3c2c"), nevoa: c("#4e2620"), luz: c("#ffb27a"), sol: 0.62, hemi: c("#b8604a"), claro: 0.8 }, quando: [0.3, 1.3], resto: 0.8, marcos: [[0.42, () => {
    let H = a46.mundo(0, 0, 0.1);
    a46.som("pisao"), a46.som("geiser"), a46.treme(0.24), t.cratera(H, 1.3, l), t.racha(H, 2.4, l), t.anel(H, l, 0.4, 3.4, 0.45, { chao: true }), t.pedras(H, 14, A7, { f: 5, cima: 2.2, t: 0.13, d: 0.8, g: 12, raio: 0.6 });
    for (let N = 0; N < 8; N++) {
      let k = N / 8 * j0;
      t.chama(a46.mundo(Math.sin(k) * 0.8, 0.05, Math.cos(k) * 0.8), 3, { f: 2.6, t: 0.2, d: 0.5 });
    }
  }], [0.86, () => {
    a46.som("terremoto"), a46.som("pedra"), a46.treme(0.3), t.cratera(a46.mundo(0, 0, x + 0.4), 3.4, l), t.poeira(a46.mundo(0, 0, x + 2), 30, 6);
  }], [1.35, () => {
    a46.som("pedra"), a46.treme(0.14);
  }], [2.2, () => {
    let H = a46.mundo(0, f + 0.4, x);
    a46.som("supernova"), a46.som("explosao"), a46.som("subgrave"), a46.treme(0.3), t.explode(H, 2.6), t.anel(r, l, 0.6, 7.5, 0.7, { chao: true }), t.anel(r, c(Co.claro), 0.4, 5, 0.5, { chao: true, fino: true }), t.lava(H, 30, { f: 8, cima: 3, t: 0.2, d: 1.4, raio: 0.8 }), o.acender(l, 1.4, true), t.calor(1.6, 1.1, (N) => {
      N.position.copy(a46.mundo(0, 0, x + 2)), N.quaternion.copy(a46.cam.quaternion), N.scale.set(11, 8, 1);
    });
  }], [2.3, () => a46.som("geiser")], [3.72, () => {
    t.chama(a46.osso("RightHand"), 10, { f: 2.4, t: 0.16 }), a46.som("chama");
  }]], anda({ t: H, dt: N, relogio: k, vivo: K, fim: W }) {
    let $ = h0(W, 0, 1), X = Ue((H - 0.84) / 0.95, 0.55), J = h0(H, 2.16, 2.34) * (1 - $), n0 = -5.6 * (1 - X);
    p.uSome.value = u.uSome.value = d.uSome.value = $, T.uSome.value = $, p.uBanho.value = 0.2 + 0.35 * J, u.uBanho.value = 0.3 + 0.35 * J, o.ourica = Math.max(o.ourica, J * 1.6), G -= N, h.visible = H > 0.84, h.position.set(J * 0.02 * Math.sin(k * 47), n0, x), v.r.raiz.visible = h.visible, v.poe([0, 2.55 + n0, x + 2.35], L, [0.1, 0, 0]), S.poe([0, f - 0.3 + n0, x], 1.15 * J, (3.6 + 0.4 * Math.sin(k * 13)) * J, N);
    let g0 = h0(H, 2.3, 2.52), a0 = h0(H, 2.45, 3.15);
    if (w.visible = g0 > 0.01 && $ < 1, w.position.set(0.02 * Math.sin(k * 30), 1.95, x + 2.9), w.scale.set(1 + 0.08 * Math.sin(k * 21), Math.max(0.01, g0), 1), D.forEach((p0, Q) => {
      p0.visible = a0 > 0.01, p0.scale.set(0.35 + 0.65 * a0, 1, Math.max(0.01, a0));
    }), F.forEach((p0, Q) => {
      let r0 = (H - p0.t) / p0.d;
      r0 > 0 && r0 < 1 && !W ? (U.copy(P).lerp(p0.fim, r0), U.y += 4 * p0.alto * r0 * (1 - r0), me(z, Q, U, [k * 6 + Q, k * 5, 0], p0.s), N && t.chama(U, 1, { f: 0.7, abre: 0.6, t: 0.26, d: 0.5, raio: 0.12 })) : me(z, Q, [0, -9, 0], null, 0), r0 >= 1 && !p0.foi && (p0.foi = true, W || (t.explode(p0.fim.clone().setY(0.25), 0.62), t.racha(p0.fim, 0.8, l), t.pedras(p0.fim, 6, A7, { f: 4, cima: 2, t: 0.1, d: 0.7, g: 12 }), a46.som("explosao"), G < 0 && (G = 0.2, a46.treme(0.12))));
    }), !!K) {
      if (B -= N, V -= N, B < 0) {
        if (B = 0.04, H > 0.8 && H < 1.9) {
          let p0 = A() * j0;
          t.pedras(a46.mundo(Math.sin(p0) * 3, 0.1, x + Math.cos(p0) * 3), 1, A7, { f: 4, cima: 2, t: 0.15, d: 0.8, g: 11 }), t.chama(a46.mundo(Math.sin(p0) * 3, 0.1, x + Math.cos(p0) * 3), 1, { f: 2, t: 0.3, d: 0.5 }), t.poeira(a46.mundo(Math.sin(p0) * 3.2, 0, x + Math.cos(p0) * 3.2), 1, 3);
        }
        if (H > 0.9 && H < 2.2) for (let p0 of ["Left", "Right"]) t.chama(a46.osso(p0 + "Hand"), 1, { f: 1.2, t: 0.12, d: 0.4 });
        if (J > 0.3 && (t.chama(a46.mundo((A() - 0.5) * 0.8, f + 1 + A() * 2, x), 2, { f: 4, dir: d0(0, 1, 0), abre: 0.7, t: 0.4, d: 0.7 }), t.fumaca(a46.mundo((A() - 0.5) * 1.4, f + 3, x), 1, { r: 0.6, f: 1.6, d: 1.6, sobe: 2.4 }), t.chama(a46.mundo((A() - 0.5) * 0.7, 0.1, x + 3.6), 1, { f: 1.4, t: 0.22 })), a0 > 0.1) {
          let p0 = A() < 0.5 ? 1 : -1, Q = A() * a0;
          t.chama(a46.mundo(ee(p0 * 1.05, n + p0 * 1.1, Q) + (A() - 0.5) * 0.3, 0.08, ee(-1.5, s + 0.2, Q)), 1, { f: 0.8, t: 0.14, d: 0.45 });
        }
      }
      H > 1.2 && V < 0 && (V = 0.05, t.cinzas(a46.mundo((A() - 0.5) * 11, 4.5 + A() * 2, s * 0.5 + (A() - 0.5) * 9), 1, { f: 0.5, g: 0.9, cima: 0, d: 2.6, t: 0.06 }), t.brasas(a46.mundo((A() - 0.5) * 9, 0.2, (A() - 0.5) * 8), 1, { d: 1.6, t: 0.05 }));
    }
  } };
}
var jf = (a46, e) => e.y > 0.35 || e.z > 0.9 ? "#d08a46" : e.y > -0.35 ? "#9a5a2d" : "#5f3519", u7 = (a46, e) => e.z > 0.6 || e.y > 0.4 ? "#ffd98a" : "#c98a34", vO = (a46, e) => e.z > 0.6 || e.y > 0.4 ? "#4c494d" : "#2b2a30";
function H00(a46) {
  let e = (r, n, s = 26) => new a46.CylinderGeometry(r, r, n, s).rotateX(Math.PI / 2), t = (r, n, s = 6, i = 26) => new a46.TorusGeometry(r, n, s, i), o = [Y(e(0.97, 0.16), jf, { em: [0, 0, -0.04] }), Y(t(0.97, 0.085, 6, 30), jf), Y(t(0.85, 0.028, 5, 30), u7, { em: [0, 0, 0.05] }), Y(e(0.85, 0.02, 30), (r) => Math.hypot(r.x, r.y) > 0.45 ? "#efe3c6" : "#e2d2ab", { em: [0, 0, 0.05], aceso: 0.35, tom: 0.05 }), Y(new a46.CylinderGeometry(0.075, 0.09, 0.13, 8), jf, { em: [0, 1.09, 0] }), Y(new a46.CylinderGeometry(0.12, 0.12, 0.1, 10), u7, { em: [0, 1.19, 0] }), Y(t(0.17, 0.032, 5, 14), jf, { em: [0, 1.38, 0] }), Y(e(0.21, 0.02, 16), vO, { em: [0, -0.4, 0.066] }), Y(t(0.21, 0.018, 4, 18), u7, { em: [0, -0.4, 0.07] })];
  for (let r = 0; r < 12; r++) {
    let n = r / 12 * j0, s = r % 3 === 0;
    r !== 6 && o.push(Y(Fe(s ? 0.055 : 0.032, s ? 0.17 : 0.1, 0.03, 6e-3, r + 1), s ? "#7a3f1c" : "#33303a", { gira: [0, 0, -r * 30], em: [Math.sin(n) * 0.71, Math.cos(n) * 0.71, 0.072] }));
  }
  return N0(o);
}
var bO = (a46, e, t, o) => N0(Y(ao([[-t * 0.4, -0.16 * e], [t * 0.4, -0.16 * e], [t * 0.5, e * 0.5], [t * 1.5, e * 0.66], [0, e], [-t * 1.5, e * 0.66], [-t * 0.5, e * 0.5]], 0.03, 6e-3), o), Y(new a46.CylinderGeometry(t * 1.3, t * 1.3, 0.04, 10).rotateX(Math.PI / 2), jf)), G00 = (a46, e, t) => {
  let o = [];
  for (let r = 0; r < t; r++) for (let [n, s] of [[0, 0.78], [0.25, 0.78], [0.35, 1], [0.65, 1], [0.75, 0.78]]) {
    let i = (r + n) / t * j0;
    o.push([Math.sin(i) * s * e, Math.cos(i) * s * e]);
  }
  return N0(Y(ao(o, 0.025, 4e-3), u7), Y(new a46.CylinderGeometry(e * 0.3, e * 0.3, 0.05, 8).rotateX(Math.PI / 2), vO));
}, Gp = (a46, e = 36) => {
  let t = new a46.CircleGeometry(1, e), o = new Float32Array(t.attributes.position.count * 3);
  return o.fill(1, 0, 3), t.setAttribute("color", new a46.BufferAttribute(o, 3));
};
function xO(a46) {
  let { T: e, fx: t, lut: o, b: r, dir: n, p0: s } = a46, i = a46.mata, c = a46.estado("#ffc44d", { topo: 7.4 }), l = a46.estado("#ffb23a", { topo: 7 }), A = 2.35, p = -2.7, u = 3.55;
  c.uBanho.value = 0.14, l.uBanho.value = 0.3, c.uGrao.value = 3.4;
  let d = new e.Group();
  a46.base.add(d);
  let f = a46.malha(H00(e), { u: c, larg: 0.016, onde: d }), x = a46.malha(bO(e, 0.7, 0.045, "#23202a"), { u: c, larg: 0.01, onde: d }), M = a46.malha(bO(e, 0.46, 0.055, "#23202a"), { u: c, larg: 0.01, onde: d }), R = a46.malha(G00(e, 0.17, 10), { u: c, larg: 6e-3, onde: d });
  x.position.z = 0.13, M.position.z = 0.1, R.position.set(0, -0.4, 0.085), d.scale.setScalar(A);
  let _ = N0(Y(new e.TorusGeometry(0.3, 0.075, 5, 10), jf, { escala: [0.72, 1.15, 1] })), E = 13, g = a46.malha(_, { n: E, u: c, larg: 0.022 }), m = 64, b = N0(Y(Fe(1, 1, 0.34, 0.12, 2), (B, V) => V.z > 0.5 ? "#ffc44d" : V.y > 0.3 ? "#ffe6a0" : "#a85a1a", { aceso: 0.7 })), h = a46.malha(b, { n: m, u: l, larg: 0.12, sombra: false }), v = Array.from({ length: m }, (B, V) => ({ a: f0(V) * j0, r: 2.7 + 1.9 * f0(V + 3) ** 1.5, y: 0.4 + 6.2 * f0(V + 7), w: 0.5 + 0.9 * f0(V + 11), s: 0.07 + 0.13 * f0(V + 17) ** 2, g: f0(V + 23) * j0 })), S = a46.veu(Gp(e), "#ff9226", { op: 0, ordem: 1, vertexColors: true });
  S.position.set(0, u, p - 0.6);
  let L = d0(), T = d0(), q = d0(), D = 0, w = 0, C = 0, z = 0, P = 0, F = 0, U = 0;
  return { clima: { ceu: "#6d5c55", nevoa: "#4a3f42", luz: "#ffd49a", sol: 0.55, hemi: "#9a8794", claro: 0.78 }, quando: [0.8, 1.6], resto: 0.8, marcos: [[0.2, () => a46.som("queima")], [1, () => {
    a46.som("nevoa"), a46.som("vapor");
  }], [1.3, () => {
    a46.som("trevas"), t.poeira(a46.mundo(0, 0, p, q), 16, 4);
  }], [1.96, () => {
    a46.som("tique"), a46.som("rebobina"), a46.som("terror"), a46.treme(0.16), U = 1.2, r.osso("LeftHand", q), t.clarao(q, "#ffc44d", 1.1), t.quadros(q, 12, { f: 4, g: 1, t: 0.07, d: 0.6 }), t.mostrador(s, 4.4, 1.9, { voltas: -5, fica: 0.8 }), t.anel(s, "#ffb23a", 0.4, 5, 0.6, { chao: true, fino: true });
  }], [2.75, () => a46.som("rebobina")], ...i ? [] : [[3.86, () => {
    U = 1.4, a46.som("bolso"), a46.som("subgrave"), a46.treme(0.2), t.mostrador(s, 5.6, 1.1, { voltas: 0, fica: 0.4 }), t.anel(s, "#ffc44d", 0.6, 7, 0.6, { chao: true }), t.quadros(a46.mundo(0, 1.4, -0.6, q), 34, { f: 9, g: 5, t: 0.12, d: 0.9, raio: 0.8 }), t.clarao(a46.mundo(0, u, p + 0.6, q), "#ffc44d", 3.4), t.lentes(r, 0.2, "#ffe6a0");
  }]]], anda({ t: B, dt: V, vivo: G, fim: H }) {
    let N = Ge(H), k = h0(B, 1.15, 1.85), K = h0(B, 1.96, 2.2), W = i ? 1 - h0(B, 5.55, 5.75) : 1 - h0(B, 3.78, 3.88);
    U = Math.max(0, U - V * 1.6), w += V;
    let $ = B < 1.96 ? 0.9 * k : -(5 + 9 * h0(B, 2, 3)) * K * W;
    C += $ * V, c.uSome.value = Math.max(1 - k, N, i?.some || 0), l.uSome.value = Math.max(N, i?.some || 0), c.uBanho.value = 0.12 + 0.55 * U;
    let X = 0.05 * Math.sin(w * 1.7) * W + 0.05 * Math.max(0, U - 0.4) * Math.sin(w * 40), J = u + 0.5 * (1 - Ue(k, 1.1)) + 0.05 * Math.sin(w * 1.2);
    d.position.set(Math.sin(X) * -4.6, J, p), d.rotation.set(0.06, 0, X), d.scale.setScalar(A * (0.86 + 0.14 * Ue(k, 1.4))), x.rotation.z = -C * 1.35, M.rotation.z = -C * 0.24 + 0.9, R.rotation.z = C * 2;
    for (let n0 = 0; n0 < E; n0++) {
      let g0 = J + A * 1.5 + n0 * 0.52, a0 = Math.sin(X) * -4.6 * (1 - n0 / E);
      me(g, n0, [a0 + Math.sin(X) * -A * 1.4 * (1 - n0 / E), g0, p], [0, n0 % 2 ? Math.PI / 2 : 0.2, 0], k);
    }
    if (S.material.opacity = (0.42 + 0.4 * U) * k * (1 - N) * (1 - (i?.some || 0)), S.scale.setScalar(A * (1.75 + 0.1 * Math.sin(w * 3) + 0.5 * U)), z += V * K * W * 2.4, v.forEach((n0, g0) => {
      let a0 = n0.a + C * 0.13 * n0.w, p0 = (n0.y + z * n0.w) % 7.2, Q = Ue(Ie(K * 1.5 - g0 / m * 0.5), 1) * (1 - N) * Math.min(1, p0 * 1.6, (7.2 - p0) * 1.2);
      me(h, g0, [Math.sin(a0) * n0.r, p0, Math.cos(a0) * n0.r * 0.55 + p * 0.8], [n0.g + C * 0.4 * n0.w, a0, C * 0.3], n0.s * Math.max(0, Q));
    }), !(!G || !V)) {
      if (D -= V, B > 1 && B < 1.95 && D < 0) {
        D = 0.03;
        let n0 = Math.random() * j0, g0 = A * Math.sqrt(Math.random());
        t.fitas(a46.mundo(Math.sin(n0) * g0, u + Math.cos(n0) * g0 - 0.6, p + 0.4, q), d0(Math.cos(n0), 0.5, 0), 1, { f: 1.5, d: 1.6, cauda: 1, larg: 0.17, sobe: 0.6, curva: 0.5 });
      }
      B > 1 && B < 1.7 && (r.osso("Head", L), T.copy(n).multiplyScalar(-1).setY(1.1).normalize(), Math.random() < V * 26 && t.fitas(L.addScaledVector(n, 0.15), T, 1, { f: 3.2, d: 1.3, cauda: 0.7, larg: 0.13, sobe: 0.7, curva: 0.35 })), P -= V * Math.min(4, Math.abs($)), P < 0 && W > 0.5 && (B < 1.9 || B > 2.6) && (P = B < 1.96 ? 0.5 : 0.62, a46.som("tique")), F -= V, B > 2.1 && W > 0.5 && F < 0 && (F = 0.09, t.quadros(s.clone().add(d0(Math.random() - 0.5, 0, Math.random() - 0.5).multiplyScalar(5)).setY(0.1), 1, { f: 0.6, g: -3.4, cima: 1, t: 0.09, d: 1.4 }));
    }
  } };
}
function MO(a46) {
  let { T: e, fx: t, b: o, p0: r } = a46, n = a46.mata, s = a46.estado(oo, { topo: 6 }), i = 5.7, c = -3.5;
  s.uBanho.value = 0.16, s.uGrao.value = 3.2;
  let l = Hf(a46.malha, { u: s, larg: 48e-4 });
  a46.base.add(l.g), l.g.position.set(0, -i * 1.2, c), l.g.scale.setScalar(i);
  let A = a46.veu(Gp(e), "#ff9d3a", { op: 0, ordem: 1, vertexColors: true }), p = a46.veu(new e.RingGeometry(0.965, 1, 60), "#ffd98a", { op: 0, ordem: 1 }), u = a46.veu(new e.RingGeometry(0.8, 0.812, 60), oo, { op: 0, ordem: 1 });
  for (let S of [A, p, u]) S.position.set(0, 3.7, c - 1.1);
  let d = 60, f = a46.malha(N0(Y(new e.OctahedronGeometry(1), (S, L) => L.y > 0.2 ? "#ffe9b0" : Hi, { escala: [0.5, 1.3, 0.35], aceso: 0.35 })), { n: d, larg: 0.1, sombra: false, u: s }), x = Array.from({ length: d }, (S, L) => ({ a: f0(L) * j0, r: 3.1 + 2.1 * f0(L + 4), y: 0.3 + 6.4 * f0(L + 8), w: 0.25 + 0.5 * f0(L + 12), s: 0.035 + 0.07 * f0(L + 16) ** 2 })), M = 46, R = a46.malha(N0(Y(new e.TetrahedronGeometry(1), (S, L) => L.y > 0.3 ? "#f0d08a" : L.y > -0.3 ? "#cda256" : "#94692f")), { n: M * 6, larg: 0, sombra: false, u: a46.estado("#ffd98a") }), _ = d0(), E = d0(), g = 0, m = 0, b = -0.5, h = 0, v = (S) => {
    let L = a46.osso("LeftHand", _).setY(0);
    a46.som("peso"), a46.som(S ? "esmaga" : "pedra"), a46.treme(S ? 0.26 : 0.16), t.anel(L, oo, 0.4, S ? 7 : 5, 0.7, { chao: true }), t.seloNoChao(r, S ? 3.4 : 2.4, 1.5, { gira: 0.5 }), t.ondaDeAreia(r, S ? 4.4 : 3, 0.7), t.clarao(L.clone().setY(0.25), oo, S ? 1.8 : 1.1), m = S ? 1.3 : 0.7;
  };
  return { clima: { ceu: "#7a4a3a", nevoa: "#8a5f3c", luz: "#ffd39a", sol: 0.72, hemi: "#a58a86", claro: 0.86 }, quando: [0.7, 1.7], resto: 0.85, marcos: [[0.86, () => {
    v(0), a46.som("terremoto"), a46.som("nevoa");
  }], [1.1, () => {
    a46.som("trevas"), t.poeira(a46.mundo(0, 0, c, _), 18, 5);
  }], [1.8, () => {
    a46.som("terror"), a46.som("correntes"), a46.treme(0.18);
  }], ...n ? [] : [[2.05, () => {
    a46.som("carrega"), m = 0.6;
  }], [2.92, () => {
    a46.som("correntes"), a46.som("subgrave"), a46.treme(0.14), m = 0.8;
  }], [3.34, () => v(1)], [3.5, () => a46.som("coro")]]], anda({ t: S, dt: L, vivo: T, fim: q }) {
    let D = Math.max(Ge(q), n?.some || 0), w = h0(S, 0.95, 1.95), C = ee(-i * 1.12, 0, w) + 0.05 * (1 - h0(S, 1.95, 2.3)) * Math.sin(S * 60) * w;
    g += L, m = Math.max(0, m - L * 1.1), s.uSome.value = D, s.uBanho.value = 0.16 + 0.7 * m + (n?.luz || 0);
    let z = n ? n.pesa ?? -0.45 : S < 2.7 ? -0.45 + 0.35 * h0(S, 2, 2.6) : Ue(h0(S, 2.7, 3.1), 1.2) * 1.02 - 0.1 * (1 - h0(S, 2.7, 3));
    b += (z - b) * (1 - Math.exp(-14 * L)), l.g.position.y = C, l.g.rotation.y = 0.05 * Math.sin(g * 0.5), l.pende(b, g, 0.022 + 0.03 * m);
    let P = n ? n.coracao || 0 : Ue(h0(S, 1.95, 2.3), 1.6), F = 1 + 0.07 * Math.max(0, Math.sin(g * 6.2)) ** 3;
    l.coracao.scale.setScalar(Math.max(1e-3, P * F * 1.12)), l.pena.scale.setScalar(Math.max(1e-3, Ue(h0(S, 1.75, 2.1), 1.6) * 1.08)), l.pena.position.y = 0.012 * Math.sin(g * 1.9);
    let U = h0(S, 1.2, 2.2) * (1 - D);
    A.material.opacity = (0.36 + 0.3 * m) * U, p.material.opacity = 0.7 * U, u.material.opacity = (0.45 + 0.5 * Math.min(1, m)) * U, A.scale.setScalar(4.3 * (0.8 + 0.2 * U) + 0.3 * m), p.scale.setScalar(3.5 * (0.7 + 0.3 * U)), u.scale.setScalar(3.5 * (0.6 + 0.4 * U)), u.rotation.z = g * 0.1, x.forEach((B, V) => {
      let G = B.a + g * B.w, H = h0(S, 1.3 + V * 0.012, 2 + V * 0.012) * (1 - D);
      me(f, V, [Math.sin(G) * B.r, B.y + 0.12 * Math.sin(g * 1.3 + V), Math.cos(G) * B.r * 0.42 + c * 0.95], [g + V, G, 0.4], B.s * H);
    });
    let I = h0(S, 0.86, 1.3) * (1 - 0.72 * h0(S, 1.9, 2.7)) * (1 - D);
    for (let B = 0; B < 6; B++) for (let V = 0; V < M; V++) {
      let G = (V / M + g * 0.16 * (1 + 0.2 * (B % 3))) % 1, H = B / 6 * j0 + G * 5.2 + g * 1.9, N = (1.7 + 1.9 * G + 0.4 * Math.sin(G * 9 + B)) * (0.9 + 0.2 * f0(V + B * 50));
      me(R, B * M + V, [Math.sin(H) * N, G * 6.4 * Math.min(1, I * 1.6) + 0.1, Math.cos(H) * N * 0.62 + c], [g * 4 + V, V, B], I * (0.05 + 0.085 * f0(V * 3 + B)) * Math.min(1, G * 8, (1 - G) * 4));
    }
    if (!(!T || !L)) {
      if (h -= L, S > 0.95 && S < 2 && h < 0) {
        h = 0.03;
        let B = Math.random() * j0;
        t.graos(a46.mundo(Math.sin(B) * 2.2, 0.1, c + Math.cos(B) * 1.2, _), 4, { f: 3, cima: 1.9, d: 0.9, t: 0.1 });
      }
      !n && S > 1.5 && S < 2.9 && Math.random() < L * 30 && (o.osso("RightHand", _), _.y += 0.16, t.graos(_, 1, { f: 0.3, g: -0.9, d: 0.7, t: 0.04, raio: 0.08, cores: [oo, "#eafffb", "#f4d58a"] })), S > 1.95 && Math.random() < L * 24 && ((Math.random() < 0.5 ? l.pE : l.pD).getWorldPosition(E), E.y -= i * 0.42, t.graos(E, 1, { f: 0.3, g: 5, cima: 0, d: 1, t: 0.07, raio: 0.7, cores: Yl }));
    }
  } };
}
var RO = (a46, e) => e.y > 0.45 ? "#8d8272" : e.y > -0.2 ? ["#5c5348", "#4a423a", "#6d6047"][Math.floor(f0(a46.y * 7 + a46.x * 5) * 3)] : "#2a2523", d7 = (a46, e) => e.y > 0.5 || e.z > 0.85 ? "#5d4530" : ["#3d2c20", "#33251b", "#483526"][Math.floor(f0(a46.y * 4 + a46.x * 9) * 3)];
function SO(a46 = 1) {
  let e = (s) => f0(a46 * 19 + s) - 0.5, t = [[0, -0.1, 0], [0.1 * e(1), 0.8, 0.08 * e(2)], [0.2 * e(3), 1.7, 0.16 * e(4)], [0.36 * e(5), 2.45, 0.3 * e(6)]], o = (s) => {
    let i = s / 2.45 * 3, c = Math.min(2, Math.floor(i)), l = i - c;
    return t[c].map((A, p) => ee(A, t[c + 1][p], l));
  }, r = [Y(ot(t, (s) => 0.036 - 0.02 * s, { N: 6, lados: 4, gomo: 0.16 }), RO)];
  for (let s = 0; s < 6; s++) {
    let i = 0.45 + s * 0.33, c = s * 2.5 + a46, l = 0.72 - 0.05 * s + 0.16 * e(s + 9), A = o(i), p = Math.sin(c), u = Math.cos(c);
    r.push(Y(ot([A, [A[0] + p * l * 0.42, i + 0.3, A[2] + u * l * 0.42], [A[0] + p * l * 0.86, i + 0.16, A[2] + u * l * 0.86], [A[0] + p * l, i - 0.24 - 0.2 * f0(s + a46), A[2] + u * l]], (d) => 0.058 * Math.sin(Math.PI * (0.12 + 0.86 * d)) + 5e-3, { N: 4, lados: 3, gomo: 0.1, achata: 0.4 }), RO));
  }
  let n = o(1.22);
  return r.push(Y(we([[0, -0.17, 0], [0.055, -0.04, 0], [-0.055, -0.04, 0], [0, -0.04, 0.055], [0, -0.04, -0.055], [0.03, 0.15, 0], [-0.03, 0.15, 0], [0, 0.2, 0.02]]), (s, i) => i.y > 0.2 ? "#7d673f" : "#4a3a28", { em: [n[0] + 0.09, n[1], n[2]], gira: [0, 0, -24] })), N0(r);
}
var W00 = () => N0(Y(we([[0, -0.2, 0], [0.062, -0.03, 0], [-0.062, -0.03, 0], [0, -0.03, 0.062], [0, -0.03, -0.062], [0, 0.23, 0]]), (a46, e) => e.y > 0 ? "#ffd36a" : "#ff8a1c", { em: [0.09, 1.22, 0], gira: [0, 0, -24], aceso: 1 }));
function h7(a46, e, t, o = 0.16) {
  let r = (s, i, c) => Y(Fe(o * 3, o * 0.5, o * 3, o * 0.12, 3), (l, A) => A.y > 0.3 ? "#d8bb84" : "#8f7142", { em: [s, i, 0], gira: [0, 0, c] }), n = (s) => Y(we([[-o, 0, o], [o, 0, o], [-o, 0, -o], [o, 0, -o], [o * 0.5, o * 2.4, 0], [-o * 0.6, o * 1.3, o * 0.4]]), d7, s);
  return N0(Y(ot([[0, -0.6, 0], [o * 0.3, a46 * 0.35, 0], [-o * 0.25, a46 * 0.7, 0], [0, a46, 0]], (s) => o * (1.3 - 0.35 * s), { N: 9, lados: 6, gomo: 0.07 }), d7), n({ em: [0, a46 - 0.02, 0] }), Y(ot([[-e / 2, t + o * 0.7, 0], [-e * 0.2, t, o * 0.3], [e * 0.2, t + o * 0.2, o * 0.2], [e / 2, t - o * 0.8, 0]], (s) => o * (0.86 + 0.14 * Math.sin(s * 9)), { N: 9, lados: 6, gomo: 0.08 }), d7), [1, -1].map((s) => r(0, t, 42 * s)), [-0.36, -0.3, 0.3, 0.36].map((s) => Y(Fe(o * 0.5, o * 2.5, o * 2.5, o * 0.1, 4), "#a98955", { em: [e * s, t, 0], gira: [0, 0, 9 * Math.sign(s)] })));
}
function n_(a46, e, t) {
  let o = e.length, r = e.filter((p, u) => u % 2 === 0), n = e.filter((p, u) => u % 2), s = [[r, a46.malha(SO(1), { n: r.length, u: t, larg: 0.011 })], [n, a46.malha(SO(2), { n: n.length, u: t, larg: 0.011 })]], i = a46.estado("#ffb14a", { topo: 4 }), c = a46.malha(W00(), { n: o, u: i, larg: 0, sombra: false }), l = d0(), A = new a46.T.Vector3();
  return e.forEach((p, u) => {
    p.i = u, p.g = f0(u * 3 + 1) * j0, p.k = 0.8 + 0.42 * f0(u * 7 + 2), p.f = f0(u + 40) * j0;
  }), { L: e, anda(p, u, d, f, x = 0) {
    t.uSome.value = i.uSome.value = x;
    for (let [M, R] of s) M.forEach((_, E) => {
      let g = Ie((a46.mundo(_.x, 1.2, _.z, l).distanceTo(a46.cam.position) - 0.9) / 0.9), m = Math.max(0, u(_, _.i)) * _.k * g, b = f(_, _.i), h = Math.hypot(_.x, 1) || 1, v = 0.05 * Math.sin(p * 1.7 + _.f) + 0.03 * Math.sin(p * 3.1 + _.f * 2), S = b * (_.x / h) * 0.55 + v, L = 0.04 * Math.sin(p * 1.3 + _.f);
      A.set(_.x, 0, _.z), U5.rotation.set(L, 0, S), r_.setFromAxisAngle(N00, _.g), U5.quaternion.multiply(r_), me(R, E, A, null, [m * (0.6 + 0.4 * Math.min(1, m)), m, m * (0.6 + 0.4 * Math.min(1, m))], U5.quaternion);
      let T = d(_, _.i);
      me(c, _.i, A, null, T > 0.02 && m > 0.5 ? m : 0, U5.quaternion);
    });
  } };
}
var U5, r_, N00 = d0(0, 1, 0), s_ = (a46) => {
  U5 ??= new a46.Object3D(), r_ ??= new a46.Quaternion();
};
function yO() {
  let a46 = (o, r) => r.y > 0.3 ? "#d6b57a" : r.y > -0.3 ? "#a98852" : "#6b5334", e = (o, r) => r.y > 0.3 ? "#6a4a3c" : r.y > -0.3 ? "#4a332c" : "#2c2022", t = (o, r, n, s) => Array.from({ length: 5 }, (i, c) => Y(we([[-0.014, 0, 0.01], [0.014, 0, 0.01], [0, 0, -0.014], [0.03 * (c - 2), 0.2, 0.02 * (c % 2)]]), c % 2 ? "#d9b45c" : "#a87f38", { gira: [0, 0, n + (c - 2) * 9], em: [o, r, 0], escala: s }));
  return N0(Y(j00(), d7), Y(we([[-0.17, 0.86, 0.09], [0.17, 0.86, 0.09], [-0.17, 0.86, -0.09], [0.17, 0.86, -0.09], [-0.13, 0.5, 0.1], [0.13, 0.5, 0.1], [-0.15, 0.46, -0.1], [0.15, 0.46, -0.1]]), e), [1, -1].map((o) => Y(we([[o * 0.14, 0.86, 0.06], [o * 0.14, 0.72, 0.06], [o * 0.14, 0.86, -0.06], [o * 0.14, 0.72, -0.06], [o * 0.45, 0.85, 0.05], [o * 0.46, 0.73, 0.05], [o * 0.45, 0.85, -0.05], [o * 0.46, 0.73, -0.05]]), e)), t(0.45, 0.79, -90, 1), t(-0.45, 0.79, 90, 1), t(0, 0.5, 180, 1.2), Y(we([[-0.11, 0.92, 0.09], [0.11, 0.92, 0.09], [-0.1, 0.92, -0.1], [0.1, 0.92, -0.1], [-0.13, 1.08, 0.1], [0.13, 1.08, 0.1], [-0.12, 1.1, -0.11], [0.12, 1.1, -0.11], [0, 1.2, 0]]), a46), Y(we([[-0.26, 1.14, 0.2], [0.26, 1.12, 0.2], [-0.24, 1.13, -0.22], [0.26, 1.15, -0.2], [0, 1.17, 0.28], [0, 1.16, -0.28], [0, 1.19, 0]]), e), Y(we([[-0.11, 1.17, 0.1], [0.11, 1.17, 0.1], [-0.11, 1.17, -0.1], [0.11, 1.17, -0.1], [-0.08, 1.42, 0.03], [0.1, 1.38, 0.05], [0.02, 1.4, -0.08]]), e), [1, -1].map((o) => Y(we([[o * 0.03, 1.035, 0.13], [o * 0.085, 1.07, 0.13], [o * 0.06, 1, 0.13], [o * 0.06, 1.035, 0.1]]), "#ffb52e", { aceso: 1 })), Y(we([[-0.07, 0.965, 0.125], [0.07, 0.975, 0.125], [0, 0.935, 0.13], [0, 0.96, 0.09]]), "#ff8a1c", { aceso: 1 }));
}
var j00 = () => h7(1.02, 1.02, 0.79, 0.028);
function LO(a46) {
  let { T: e, fx: t, b: o, p0: r, rx: n, rz: s } = a46, i = a46.mata, c = a46.lume, l = a46.estado(c, { topo: 4 }), A = a46.estado(c, { topo: 9 }), p = a46.estado(c, { topo: 9 }), u = d0(), d = d0(), f = -4.4, x = 3.05, M = 0.75, R = M + 1.74 * x;
  s_(e), l.uBanho.value = 0.07, A.uBanho.value = 0.12, p.uBanho.value = 0.3, p.uEscuro.value = 0.3;
  let _ = [];
  for (let z = 0; z < 9; z++) for (let P = 0; P < 9; P++) {
    let F = (z - 4) * 1.55 + 0.6 * (f0(z * 9 + P) - 0.5), U = -7.4 + P * 1.12 + 0.5 * (f0(z * 5 + P * 3) - 0.5), I = Math.hypot(F, U);
    I < 2.5 || I > 8.4 || U > -0.4 && Math.abs(F) < 3.4 || Math.abs(F) < 1.3 && U > -5.4 || Math.hypot(F - n, U - s) < 2 || _.push({ x: F, z: U, r: I });
  }
  let E = n_(a46, _, l), g = a46.malha(h7(9.6, 8, R, 0.21), { u: A, larg: 0.03 });
  g.position.set(0, -10.4, f - 0.35);
  let m = a46.replica({ u: p, sombra: false }), b = false, h = new e.Matrix4();
  m.raiz.visible = false;
  let v = a46.veu(new e.CircleGeometry(1, 40), "#ff9a3c", { op: 0, ordem: -1, soma: false }), S = a46.veu(new e.RingGeometry(1, 1.5, 40), "#ff7a1e", { op: 0, ordem: -1 });
  for (let z of [v, S]) z.position.set(0, 6, f - 3.4);
  let L = 16, T = t.bandoDeCorvos(L);
  a46.raiz.add(T.g), T.u.uBanho.value = 0.07;
  let q = Array.from({ length: L }, (z, P) => d0((P < 8 ? -1 : 1) * (0.95 + P % 8 * 0.38), R + 0.26, f - 0.35)), D = 0, w = 0, C = 0;
  return { clima: { ceu: "#3a2a30", nevoa: "#3a2723", luz: "#ffb277", sol: 0.6, hemi: "#93787c", claro: 0.8 }, quando: [0.5, 1.5], resto: 0.85, marcos: [[0.35, () => {
    a46.som("range"), a46.som("nevoa");
  }], [0.86, () => {
    a46.som("palha"), a46.som("terremoto"), a46.treme(0.16), t.anel(r, c, 0.5, 7.5, 0.9, { chao: true }), t.poeira(r, 14, 5);
  }], [1.15, () => {
    a46.som("madeira"), a46.som("subgrave"), a46.treme(0.14), t.poeira(a46.mundo(0, 0, f, u), 22, 6), t.palhinha(a46.mundo(0, 0.4, f, u), 40, { f: 6, cima: 2.4, raio: 1.4, d: 1.4, t: 0.12 });
  }], [1.75, () => {
    a46.som("corda"), a46.som("range");
  }], [2.14, () => {
    D = 1, w = 1e-3, a46.som("estouro"), a46.som("terror"), a46.som("corvos"), a46.som("pavor"), a46.treme(0.3), t.anel(r, c, 0.6, 9, 0.8, { chao: true }), t.penas(a46.mundo(0, 5, f, u), 50, { f: 7, raio: 2.4, d: 1.9, t: 0.13 });
    for (let z = 0; z < 10; z++) t.estilhaca(a46.mundo((z - 4.5) * 0.7, R, f + 0.3, d), 4, ["#ffd36a", c, "#ff5a14"], { f: 5, g: 3, t: 0.12, d: 0.9, alonga: 1.8 });
  }], ...i ? [] : [[3, () => {
    a46.som("gatoMia");
  }], [3.55, () => a46.som("gatoRonrona")]]], anda({ t: z, dt: P, relogio: F, vivo: U, fim: I }) {
    let B = Math.max(Ge(I), i?.some || 0), V = h0(z, 1.05, 1.95);
    D = Math.max(0, D - P * 0.55), C += P;
    let G = z > 2.14 ? 1 : 0;
    E.anda(F, (K) => Ue(h0(z, 0.86 + K.r * 0.075, 1.4 + K.r * 0.075), 0.7), (K, W) => G || z > 1.2 + 0.7 * f0(W) && Math.sin(F * 7 + W * 3) > -0.2 ? 1 : 0, (K) => 0.35 + 0.65 * h0(z, 1.9, 2.2) * (1 - 0.6 * h0(z, 2.9, 3.6)), B), l.uBanho.value = 0.07 + 0.4 * D;
    let H = ee(-10.4, 0, Ue(V, 0.6));
    if (A.uSome.value = B, A.uBanho.value = 0.12 + 0.45 * D, g.position.y = H, g.rotation.z = 0.012 * Math.sin(F * 0.9) + 0.03 * (1 - h0(z, 1.95, 2.3)) * Math.sin(z * 34) * V, p.uSome.value = B, p.uEscuro.value = z < 2.14 ? 0.24 : 0.5 + 0.65 * D + 0.05 * Math.sin(F * 9), p.uBanho.value = 0.28 + 0.5 * D, !b && z > 2.72 && P) {
      let K = a46.replica({ u: p, parado: true, sombra: false });
      m.raiz.visible = false, m = K, b = true;
    }
    m.raiz.visible = z > 1, u.copy(r), a46.mundo(0, H + M, f, d), m.poe(Xl(u, d, x, 0, h));
    let N = h0(z, 1, 2) * (1 - B);
    v.material.opacity = 0.5 * N, S.material.opacity = (0.1 + 0.16 * D) * N, v.scale.setScalar(3.5 * (0.85 + 0.15 * N)), S.scale.setScalar(3.5 * (0.9 + 0.12 * D)), v.position.y = S.position.y = ee(1.5, 5.4, h0(z, 0.9, 2.2)), w && (w += P);
    let k = h0(z, 1.1, 1.7);
    for (let K = 0; K < L; K++) {
      if (i && z > 3.45) {
        T.some(K);
        continue;
      }
      let W = q[K], $ = Ge(w / 0.8), X = K / L * j0 + w * (0.9 + 0.2 * (K % 3)), J = 3.4 + 2.2 * f0(K + 3), n0 = (1 - B) * (0.9 + 0.35 * f0(K)) * 1.25 * k;
      w ? (a46.mundo(ee(W.x, Math.sin(X) * J, $), ee(W.y, 3.7 + 1.9 * f0(K + 7) + 0.3 * Math.sin(F * 1.6 + K), $) + 0.9 * Math.sin($ * Math.PI), ee(W.z, f * 0.35 + Math.cos(X) * J * 0.8, $), u), T.poe(K, u, a46.lut.dir + X + Math.PI / 2, n0, C * (2.4 + 0.8 * f0(K)) + K * 0.37, -0.3 * $, -0.12)) : (a46.mundo(W.x, W.y + H, W.z, u), T.poe(K, u, a46.lut.dir + 0.5 * (f0(K) - 0.5), n0, 0.62 + (Math.sin(F * 2 + K * 5) > 0.93 ? 0.3 : 0), 0, 0.1));
    }
    if (T.pronto(), T.u.uSome.value = B, !(!U || !P)) {
      if (Math.random() < P * 26) {
        let K = Math.random() * j0, W = 2.6 + 4 * Math.random();
        t.estilhaca(a46.mundo(Math.sin(K) * W, 0.3 + Math.random() * 2, -1.6 + Math.cos(K) * W * 0.7, u), 1, ["#ffb14a", c, "#ff5a14"], { f: 0.5, g: -1.4, t: 0.07, d: 1.5 });
      }
      z > 1.2 && Math.random() < P * 14 && t.palhinha(a46.mundo((Math.random() - 0.5) * 9, 3 + Math.random() * 3, f + Math.random() * 4, u), 1, { f: 0.8, g: 1.1, d: 2, t: 0.09 });
    }
  } };
}
var nr = (a46, e, t) => e.y > 0.45 ? "#efd6a6" : e.y > -0.25 ? ["#d2aa72", "#c49a62", "#dab680"][Math.floor(f0(t * 3 + a46.y * 7) * 3)] : "#8a6440", Gc = (a46, e) => e.y > 0.5 ? "#625a60" : e.y > -0.3 ? "#423c40" : "#2b272b", _O = ["#8f7a5e", "#6e5c48", "#b39a74"], G5 = (a46) => [1, -1].map(a46), EO = "#ffb42a", H5 = "#ffe08a", kf = (a46 = 2.3, e = 46) => {
  let t = [];
  for (let o = 0; o <= e; o++) {
    let r = o / e, n = r * a46 * j0, s = 0.78 * (1 - r) ** 0.8 + 0.03;
    t.push([Math.cos(n) * s, Math.sin(n) * s, 0.1 * r]);
  }
  return ot(t, (o) => 0.23 * (1 - o) ** 0.85 + 0.02, { N: e, lados: 6, gomo: 0.13 });
}, k00 = () => N0(Y(we([[-0.62, 0.32, 0.1], [0.62, 0.32, 0.1], [-0.5, 0.72, 0.25], [0.5, 0.72, 0.25], [-0.55, -0.12, 0.1], [0.55, -0.12, 0.1], [-0.58, 0.5, 0.95], [0.58, 0.5, 0.95], [-0.3, 0.8, 0.85], [0.3, 0.8, 0.85], [-0.44, -0.16, 1.05], [0.44, -0.16, 1.05], [0, 0.6, -0.12], [0, 0.05, -0.16]]), nr), Y(we([[-0.42, 0.4, 0.95], [0.42, 0.4, 0.95], [-0.4, -0.2, 0.95], [0.4, -0.2, 0.95], [-0.34, 0.12, 1.72], [0.34, 0.12, 1.72], [-0.3, -0.24, 1.78], [0.3, -0.24, 1.78], [0, 0.34, 1.62]]), nr, { s: 3 }), G5((a46) => [Y(we([[a46 * 0.2, 0.62, 1.04], [a46 * 0.66, 0.66, 0.78], [a46 * 0.7, 0.5, 0.8], [a46 * 0.22, 0.44, 1.12], [a46 * 0.6, 0.62, 0.5]]), nr), Y(we([[a46 * 0.2, 0.42, 1], [a46 * 0.56, 0.46, 0.9], [a46 * 0.54, 0.16, 0.95], [a46 * 0.26, 0.14, 1.04], [a46 * 0.4, 0.3, 0.7]]), "#1c1614", { escala: 1.02 }), Y(ht(0.115, 5, [1.25, 0.85, 1], 10), (e, t, o) => o % 3 ? EO : H5, { em: [a46 * 0.385, 0.3, 1.04], aceso: 1 }), Y(we([[a46 * 0.07, 0.24, 1.7], [a46 * 0.2, 0.22, 1.68], [a46 * 0.12, 0.02, 1.76], [a46 * 0.12, 0.12, 1.5]]), "#1c1614", { escala: 1.03 }), Y(we([[a46 * 0.5, 0.18, 0.9], [a46 * 0.72, 0.06, 0.55], [a46 * 0.66, -0.12, 0.35], [a46 * 0.42, -0.1, 1], [a46 * 0.6, 0.2, 0.4]]), nr), [0, 1, 2, 3].map((e) => Y(we([[-0.055, 0, 0.05], [0.055, 0, 0.05], [0, 0, -0.06], [0, -0.2 - 0.07 * (e === 2), 0.015]]), "#f2e3c2", { em: [a46 * (0.4 - 0.035 * e), -0.2, 1 + 0.24 * e] }))]), Y(ot([[0, 0.62, 0.9], [0, 1, 1.22], [0, 1.55, 1.42], [0, 2.25, 1.38]], (a46) => 0.3 * (1 - a46) ** 0.8 + 0.01, { N: 9, lados: 7, gomo: 0.06 }), (a46, e) => a46.y > 1.7 ? "#f6e6bf" : e.z > 0 ? "#e2c088" : "#a87d4c")), X00 = () => N0(G5((a46) => [Y(we([[a46 * 0.5, 0.06, 0], [a46 * 0.6, -0.16, 0.05], [a46 * 0.42, -0.2, 0], [a46 * 0.36, 0, 1], [a46 * 0.42, -0.22, 0.95], [a46 * 0.24, -0.02, 1.62], [a46 * 0.26, -0.28, 1.58], [a46 * 0.14, -0.2, 1.3]]), nr), Y(ot([[a46 * 0.36, -0.06, 1.42], [a46 * 0.5, 0.16, 1.58], [a46 * 0.46, 0.48, 1.6]], (e) => 0.1 * (1 - e) + 0.012, { N: 5, lados: 5 }), "#f2e3c2"), [0, 1, 2].map((e) => Y(we([[-0.05, 0, 0.05], [0.05, 0, 0.05], [0, 0, -0.05], [0, 0.17, 0]]), "#f2e3c2", { em: [a46 * 0.36, -0.03, 0.7 + 0.24 * e] }))]), Y(we([[-0.28, 0, 1.5], [0.28, 0, 1.5], [-0.24, -0.3, 1.52], [0.24, -0.3, 1.52], [0, -0.02, 1.76], [0, -0.28, 1.72]]), nr, { s: 7 })), $00 = () => {
  let a46 = [], e = [[0, -0.8, -0.5], [0, 1.2, -0.75], [0, 3, -0.5], [0, 4.2, 0.3], [0, 4.6, 1.3]], t = ot(e, () => 0.1).userData.curva;
  for (let o = 0; o < 13; o++) {
    let r = t.getPoint(o / 12), n = t.getTangent(o / 12), s = Math.atan2(n.z, n.y) * 180 / Math.PI, i = 0.75 + 0.45 * Math.sin(o / 12 * Math.PI);
    a46.push(Y(Fe(0.52 * i, 0.4, 0.5 * i, 0.1, o + 2, 0.03), nr, { em: [r.x, r.y, r.z], gira: [s, 0, 0], s: o }), Y(we([[-0.26, -0.16, 0], [0.26, -0.16, 0], [-0.2, 0.24, 0], [0.2, 0.24, 0], [0, 0.16, -1.05 * i]]), nr, { em: [r.x, r.y, r.z - 0.12], gira: [s * 0.8, 0, 0], s: o + 40 }));
  }
  for (let o = 0; o < 6; o++) {
    let r = t.getPoint(0.24 + o * 0.105), n = 1.2 + 0.62 * Math.sin((o + 1) / 7 * Math.PI) + 0.08 * o, s = 0.75 - 0.05 * o;
    a46.push(G5((i) => Y(ot([[0, r.y, r.z], [i * n * 0.72, r.y + 0.1, r.z + 0.1], [i * n, r.y - s * 0.45, r.z + 0.85], [i * n * 0.72, r.y - s, r.z + 1.6], [i * 0.26, r.y - s * 0.9, r.z + 1.92]], (c) => 0.165 - 0.085 * c, { N: 10, lados: 5, gomo: 0.05, achata: 0.72 }), nr, { s: o * 5 + i })));
  }
  return a46.push(Y(we([[-0.3, 3.5, 1.72], [0.3, 3.5, 1.72], [-0.2, 1.5, 1.6], [0.2, 1.5, 1.6], [0, 3.4, 1.95], [0, 1.6, 1.8]]), nr)), a46.push(G5((o) => [Y(kf(), nr, { em: [o * 2.05, 4, 0.35], gira: [-6, o * 38, 0], escala: [1.12, 1.12, 1.5] }), Y(ht(0.92, 4 + o, [1.05, 1, 0.6], 16), Gc, { em: [o * 1.9, 3.95, 0.05] }), Y(ht(0.34, 8 + o, [1, 1, 1], 12), Gc, { em: [o * 0.9, 4.35, 0.35] }), [0, 1, 2].map((r) => Y(we([[-0.22, 0, 0], [0.22, 0, 0], [0, 0, 0.3], [0, 0, -0.3], [o * 0.18, 0.62, -0.1]]), nr, { em: [o * (1.35 + 0.42 * r), 4.72 - 0.12 * r * r, 0.05], gira: [0, 0, -o * 14 * r], s: r }))])), N0(a46);
}, Y00 = (a46) => {
  let e = [a46 * 0.95, -1.5, 0.5], t = [a46 * 1, -3.35, 1.95];
  return N0(Y(ot([[0, 0, 0], [a46 * 0.5, -0.7, 0.15], e], (o) => 0.21 + 0.1 * (2 * o - 1) ** 2, { N: 6, lados: 6 }), nr), Y(ht(0.34, 3, [1, 1, 1], 13), nr, { em: e }), Y(ot([e, [a46 * 1.15, -2.5, 1], t], (o) => 0.19 + 0.12 * o, { N: 6, lados: 6 }), nr), Y(ht(0.44, 9, [1.1, 0.8, 1.05], 14), Gc, { em: t }), [-1, 0, 1, 2].map((o) => Y(ot([t, [t[0] + o * 0.26 - 0.1 * a46, t[1] + 0.12, t[2] + 0.62], [t[0] + o * 0.34 - 0.1 * a46, t[1] - 0.42, t[2] + 1], [t[0] + o * 0.36 - 0.1 * a46, t[1] - 0.9, t[2] + 0.98]], (r) => 0.17 * (1 - r) + 0.03, { N: 6, lados: 5, gomo: 0.12 }), nr, { s: o })), [0, 1, 2].map((o) => Y(we([[-0.2, 0, 0.2], [0.2, 0, 0.2], [-0.2, 0, -0.2], [0.2, 0, -0.2], [a46 * 0.42, 0.24, 0]]), nr, { em: [a46 * (1.12 + 0.03 * o), -1.75 - o * 0.5, 0.65 + o * 0.4], gira: [35, 0, 0], s: o + 9 })));
};
function K00(a46, e, { onde: t = a46.base, z: o = -3.7, s: r = 1 } = {}) {
  let n = new a46.T.Group(), s = { u: e, onde: n, larg: 0.04 }, i = a46.malha($00(), s), c = new a46.T.Group(), l = a46.malha(k00(), { ...s, onde: c }), A = a46.malha(X00(), { ...s, onde: c }), p = G5((u) => {
    let d = a46.malha(Y00(u), s);
    return d.position.set(u * 2, 3.75, 0.35), d;
  });
  return c.position.set(0, 4.5, 1.35), c.scale.setScalar(1.42), A.position.set(0, -0.12, 0.12), n.scale.setScalar(r), n.position.z = o, n.add(c), t.add(n), { g: n, pesc: c, boca: (u) => c.localToWorld(u.set(0, -0.1, 1.5)), poe({ alto: u = 1, urra: d = 0, olha: f = 0, sacode: x = 0, relogio: M = 0, vira: R = 0 }) {
    n.visible = u > 1e-3;
    let _ = Math.sin(M * 1.7) * 0.03;
    n.position.y = ee(-6.8 * r, 0, u), n.rotation.set(ee(0.5, 0, u) - 0.1 * d, R, 0.03 * x * Math.sin(M * 31)), c.rotation.set(0.24 - 0.62 * d + 0.3 * f + _ + 0.03 * x * Math.sin(M * 43), 0.05 * Math.sin(M * 0.9), 0.05 * x * Math.sin(M * 27)), A.rotation.x = 0.06 + 0.72 * d, p.forEach((E, g) => {
      E.rotation.set(-0.14 * d + ee(-0.9, 0, u), 0, (g ? -1 : 1) * 0.1 * d);
    });
  } };
}
function i_(a46, e, { x: t = 0, z: o = -3, rx: r = 3.6, rz: n = 2, n: s = 22 } = {}) {
  let i = a46.malha(N0(Y(Fe(1.15, 0.3, 0.8, 0.07, 4, 0.05), Gc)), { n: s, u: e, larg: 0.022 }), c = a46.malha(N0(Y(ht(0.3, 4, [1, 1.9, 1], 12), (l, A, p) => p % 3 ? EO : H5, { aceso: 0.86 })), { n: 12, u: e, larg: 0.016 });
  return { poe(l, A = 0, p = 0) {
    for (let u = 0; u < s; u++) {
      let d = u / s * j0 + 0.12 * f0(u), f = 1 + 0.16 * (u % 2) + 0.1 * f0(u + 4), x = l ? Ue(Math.min(1.6, l * 1.6 - 0.5 * f0(u + 7)), 0.9) : 0, M = 0.1 + 0.42 * f0(u + 2);
      me(i, u, [t + Math.sin(d) * r * f, M * x - 0.16 + A * Math.abs(Math.sin(p * 26 + u)) * 0.09, o + Math.cos(d) * n * f], [0.75 * x * (0.5 + 0.6 * f0(u + 9)), d, 0.2 * (f0(u) - 0.5)], x > 0.02 ? 0.72 + 0.5 * f0(u + 5) : 0);
    }
    for (let u = 0; u < 12; u++) {
      let d = u / 12 * j0 + 0.3, f = Ue(Math.max(0, l * 1.8 - 0.6 - 0.4 * f0(u)), 0.9);
      me(c, u, [t + Math.sin(d) * r * 0.82, 0.25 * f - 0.1, o + Math.cos(d) * n * 0.82], [0.3 * Math.cos(d), d, -0.3 * Math.sin(d)], f > 0.02 ? 0.55 + 0.7 * f0(u + 3) : 0);
    }
  } };
}
function TO(a46) {
  let { fx: e, b: t, p0: o, rx: r, rz: n } = a46, s = a46.mata, i = a46.lume, c = a46.estado(i, { topo: 8 }), l = a46.estado(i, { topo: 3 }), A = K00(a46, c), p = i_(a46, l), u = d0(), d = d0();
  c.uBanho.value = 0.16, c.uGrao.value = 6, l.uBanho.value = 0.3;
  let f = 0, x = 0, M = [[-5, -1.8, 1, 0.5], [4.9, -2.4, 1.2, -0.6], [-3.9, -5.6, 0.8, 0.2], [4.3, -5.4, 0.9, -0.2], [5.6, 0.9, 0.62, -0.9]].filter(([E, g]) => Math.hypot(E - r, g - n) > 2.4), R = a46.malha(N0(Y(kf(), nr), Y(ht(0.5, 6, [1, 0.5, 0.8], 13), Gc, { em: [0, -0.75, -0.05] })), { n: M.length, u: l, larg: 0.026 }), _ = (E) => () => {
    a46.som("pisao"), a46.som("pedra"), a46.som("subgrave"), a46.treme(0.14 + 0.14 * E);
    let g = a46.mundo(0, 0, 0.75);
    e.cratera(g, 1.5 + 0.6 * E), e.racha(g, 2 + 1.6 * E, i), e.anel(g, i, 0.4, 3 + 3 * E, 0.5, { chao: true }), e.pedras(g, 12, ["#423c40", "#625a60", "#c49a62"], { f: 5 + 2 * E, cima: 2, t: 0.15, d: 0.8, g: 11, raio: 0.6 }), e.poeira(g, 10, 3.4);
  };
  return { clima: { ceu: "#7e4d34", nevoa: "#5e4034", luz: "#ffdca6", sol: 0.72, hemi: "#a98f7c", claro: 0.88 }, quando: [0.4, 1.4], resto: 0.95, marcos: [[0.42, _(0)], [0.84, _(1)], [0.92, () => {
    a46.som("rugeEra"), a46.som("terremoto"), a46.treme(0.3);
    for (let E = 0; E < 5; E++) {
      let g = a46.mundo((E - 2) * 1.6, 0, -3 + 1.6 * (E % 2));
      e.poeira(g, 8, 4), e.pedras(g, 6, ["#423c40", "#625a60", ..._O], { f: 6, cima: 3, t: 0.2, d: 1.1, g: 11, raio: 0.8 });
    }
  }], [1.2, () => {
    a46.som("pedra"), a46.treme(0.15);
  }], [1.56, () => {
    a46.som("terror"), a46.som("rugeEra"), a46.som("subgrave"), a46.treme(0.3), A.boca(u), e.anel(o, i, 0.8, 9, 0.8, { chao: true }), e.anel(o, "#fff0c8", 0.6, 6.5, 0.6, { chao: true, fino: true }), e.clarao(u, i, 3);
  }], ...[1.86, 2.16, 2.46].map((E) => [E, () => {
    e.anel(o, i, 1.4, 8, 0.7, { chao: true, fino: true }), a46.treme(0.16);
  }]), [2.98, () => {
    a46.som("pedra"), a46.treme(0.1);
  }]], anda({ t: E, dt: g, relogio: m, vivo: b, fim: h }) {
    let v = Ge(h), S = Ue((E - 0.94) / 0.62, 0.55) * (1 - 0.9 * v), L = h0(E, 1.46, 1.62) * (1 - h0(E, 2.86, 3.1)), T = s?.urra || 0;
    if (c.uSome.value = v, l.uSome.value = v, A.poe({ alto: E < 0.94 ? 0 : Math.max(2e-3, S), urra: Math.max(L, T), olha: h0(E, 2.9, 3.2) * (1 - T), sacode: Math.max(L, T), relogio: m }), c.uBanho.value = 0.16 + 0.34 * Math.max(L, T) + 0.05 * Math.sin(m * 6), p.poe(h0(E, 0.84, 1.5) * (1 - 0.6 * v), h0(E, 0.84, 1) * (1 - h0(E, 1.5, 1.8)) + 0.6 * L, m), M.forEach(([q, D, w, C], z) => {
      let P = Ue((E - 1.05 - z * 0.07) / 0.4, 0.9) * (1 - v);
      me(R, z, [q, ee(-1.6, 0.5 * w, P), D], [0.12, C, 0.4 * (z % 2 ? 1 : -1) + 0.4 * (1 - P)], P > 0 ? w : 0);
    }), !!b && (f -= g, x -= g, E > 0.9 && E < 1.7 && f < 0 && (f = 0.03, a46.mundo((Math.random() - 0.5) * 6, 0.2, -3 + (Math.random() - 0.5) * 3, u), e.pedras(u, 2, ["#423c40", "#625a60", "#c49a62"], { f: 3, cima: 3, t: 0.14, d: 0.9, g: 11 }), Math.random() < 0.4 && e.poeira(u, 2, 2.4)), E > 1.2 && x < 0)) {
      x = L ? 0.05 : 0.09, a46.mundo((Math.random() - 0.5) * 4.4, 3 + Math.random() * 2, -3.2 + Math.random(), u), e.pedras(u, 1, _O, { f: 0.5, cima: 0, t: 0.1, d: 1.1, g: 9 });
      let q = Math.random() * j0;
      e.estilhaca(a46.mundo(Math.sin(q) * 3.4, 0.2, -3 + Math.cos(q) * 1.9, d), 2, [i, H5, "#ff8a2a"], { f: 0.7, g: -1.8, cima: 1, t: 0.1, d: 1.2 }), L && (A.boca(u), e.estilhaca(u, 3, [i, H5], { f: 6, g: 2, t: 0.12, d: 0.6, alonga: 2.2, raio: 0.4 })), Math.random() < 0.3 && e.faisca?.(t, [i, H5], 1);
    }
  } };
}
var Xf = (a46, e) => e.y > 0.5 ? "#6a6470" : e.y > -0.3 ? "#3a3642" : "#211f28", f7 = (a46, e) => e.y > 0 ? "#efe4cc" : "#b9a888";
var c_ = (a46) => [1, -1].map(a46), $f = (a46, e, t = 12) => new a46.LatheGeometry(e.map(([o, r]) => new a46.Vector2(Math.max(1e-3, o), r)), t), qO = [[0, 0], [0.5, 0.06], [0.82, 0.34], [0.92, 0.75], [0.8, 1.16], [0.48, 1.45], [0.24, 1.62], [0.2, 2.2], [0.28, 2.28]], Q00 = [[0, 0], [0.34, 0.04], [0.4, 0.2], [0.4, 2.5], [0.3, 2.7], [0.17, 2.8], [0.17, 3.05], [0.23, 3.12]], Z00 = (a46, e, t, o = 0.9) => {
  let r = [];
  for (let [n, s] of e) if (s <= t) r.push([n * o, s + 0.03]);
  else {
    let [i, c] = r.length ? e[e.findIndex((l) => l[1] === s) - 1] : e[0];
    r.push([ee(i, n, (t - c) / (s - c)) * o, t]);
    break;
  }
  return r.push([0, t]), $f(a46, r);
};
function W5(a46, e, t, { onde: o = a46.base, u: r, forca: n = 1, traco: s = 0.03 } = {}) {
  let { T: i } = a46, c = new i.Mesh(e, new i.ShaderMaterial({ uniforms: { uCor: { value: new i.Color(t) }, uF: { value: n }, uSome: r.uSome }, transparent: true, depthWrite: false, side: i.DoubleSide, vertexShader: "varying vec3 vN,vV;varying float vY;void main(){vec4 q=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-q.xyz);vY=position.y;gl_Position=projectionMatrix*q;}", fragmentShader: `uniform vec3 uCor;uniform float uF,uSome;varying vec3 vN,vV;varying float vY;void main(){float b=1.-abs(dot(normalize(vN),normalize(vV))),r=step(.62,b)*.34+step(.86,b)*.4,l=step(.0,.055-abs(vN.x+.52))*step(.25,vN.z)*.34;gl_FragColor=vec4(mix(uCor,vec3(1.),l+step(.86,b)*.6),(r+.07+l)*uF*(1.-uSome));
#include <colorspace_fragment>
}` }));
  if (c.userData.proprio = true, c.renderOrder = 5, c.frustumCulled = false, o.add(c), s) {
    let l = new i.Mesh(e, new i.MeshBasicMaterial({ color: "#0b0912", side: i.BackSide, transparent: true, depthWrite: false }));
    l.material.onBeforeCompile = (A) => {
      A.uniforms.uSome = r.uSome, A.vertexShader = A.vertexShader.replace("#include <common>", `#include <common>
varying float vB;`).replace("#include <begin_vertex>", `#include <begin_vertex>
transformed+=normal*${s.toFixed(3)};{vec4 q=modelViewMatrix*vec4(transformed,1.);vB=abs(dot(normalize(normalMatrix*normal),normalize(-q.xyz)));}`), A.fragmentShader = A.fragmentShader.replace("#include <common>", `#include <common>
uniform float uSome;varying float vB;`).replace("#include <opaque_fragment>", `if(vB>.34||uSome>.5)discard;
#include <opaque_fragment>`);
    }, l.material.customProgramCacheKey = () => "traco-vidro" + s, l.userData.proprio = true, l.renderOrder = 4, l.frustumCulled = false, c.add(l);
  }
  return c;
}
var J00 = (a46, e) => N0(Y(ot(Array.from({ length: 13 }, (t, o) => [Math.sin(o / 12 * j0) * a46, e, Math.cos(o / 12 * j0) * a46]), () => 0.055, { N: 24, lados: 5, gomo: 0 }), Xf), [0, 1, 2].map((t) => {
  let o = t / 3 * j0 + 0.5, r = Math.sin(o), n = Math.cos(o);
  return [Y(ot([[r * a46, e + 0.35, n * a46], [r * a46 * 1.05, e * 0.55, n * a46 * 1.05], [r * a46 * 1.35, 0.1, n * a46 * 1.35], [r * a46 * 1.62, 0.07, n * a46 * 1.62]], (s) => 0.06 - 0.015 * s, { N: 8, lados: 5, gomo: 0.05 }), Xf), Y(we([[-0.07, 0, 0], [0.07, 0, 0], [0, 0, 0.07], [0, 0, -0.07], [0, 0.34, 0]]), Xf, { em: [r * a46, e + 0.33, n * a46] })];
})), l_ = (a46 = 1) => N0(Y(Fe(0.2 * a46, 1.1 * a46, 0.1 * a46, 0.04, 2), f7), Y(Fe(0.78 * a46, 0.2 * a46, 0.1 * a46, 0.04, 3), f7, { em: [0, 0.2 * a46, 0] }), [[0, 0.55], [0, -0.55], [0.39, 0.2], [-0.39, 0.2]].map(([e, t]) => Y(Fe(e ? 0.12 * a46 : 0.34 * a46, e ? 0.34 * a46 : 0.12 * a46, 0.12 * a46, 0.04, 5), f7, { em: [e * a46, t * a46, 0] })));
function ee0(a46, e, { z: t = -3.6, s: o = 1 } = {}) {
  let { T: r } = a46, n = (p, u, d) => u.y > 0.7 ? "#ff6a5a" : ["#d81f2c", "#b5121f", "#e8303a"][d % 3], s = new r.Group();
  s.position.z = t, s.scale.setScalar(o), a46.base.add(s);
  let i = [[-2.75, 0.35, 1, qO, 1.2], [2.75, 0.35, 1, qO, 1.2], [0, 0, 1.4, Q00, 2.55]].map(([p, u, d, f, x], M) => {
    let R = new r.Group();
    R.position.set(p, 0, u), R.scale.setScalar(M === 2 ? 1.25 : 1.15), s.add(R), a46.malha(J00(M === 2 ? 0.42 : 0.74, d + 0.12), { u: e, onde: R, larg: 0.024 });
    let _ = W5(a46, $f(r, f, 16), "#ffb8b0", { onde: R, u: e, traco: 0.035 });
    _.position.y = d;
    let E = a46.malha(N0(Y(Z00(r, f, x), n, { aceso: 0.55, tom: 0.02 })), { u: e, onde: R, larg: 0, sombra: false });
    return E.position.y = d, { q: R, li: E, h: d, x: p, z: u, t: 0.66 + 0.1 * (M === 2 ? 1.4 : M) };
  }), c = c_((p) => {
    let u = [[p * 2.75, 3.85, 0.35], [p * 2.7, 4.75, 0.3], [p * 1.9, 5.15, 0.2]];
    for (let M = 0; M <= 16; M++) {
      let R = M / 16 * 3 * j0;
      u.push([p * (1.75 - M * 0.055), 5 + 0.3 * Math.cos(R), 0.15 + 0.3 * Math.sin(R)]);
    }
    u.push([p * 0.5, 5.5, 0.05], [p * 0.06, 5.65, 0]);
    let d = { value: 0 }, f = ot(u, () => 0.085, { N: 90, lados: 7, gomo: 0 }), x = a46.malha(N0(Y(ot(u, () => 0.06, { N: 90, lados: 5, gomo: 0 }), "#e8303a", { aceso: 1 })), { u: { ...e, uCresce: d }, cresce: true, larg: 0, onde: s, sombra: false });
    return f.computeVertexNormals(), { v: W5(a46, f, "#ffc8c0", { onde: s, u: e, traco: 0.022 }), dentro: x, uC: d };
  }), l = a46.malha(N0(c_((p) => Y(ot([[p * 1.35, 0, -0.9], [p * 1.35, 4.4, -0.9], [p * 1, 6, -0.9], [0, 7.1, -0.9]], (u) => 0.12 - 0.05 * u, { N: 14, lados: 5, gomo: 0.04 }), Xf)), [1.1, 2.6, 4.1].map((p) => Y(Fe(2.7, 0.1, 0.3, 0.03, 2), Xf, { em: [0, p, -0.9] })), c_((p) => [1.1, 2.6, 4.1].map((u, d) => [0, 1, 2].map((f) => Y($f(r, [[0, 0], [0.13, 0.02], [0.13, 0.3], [0.06, 0.4], [0.06, 0.5], [0, 0.5]], 7), f === d ? "#c81e2a" : f7, { em: [p * (0.62 + f * 0.27), u + 0.05, -0.9], aceso: f === d ? 0.6 : 0 })))), Y(we([[-0.1, 7.05, -0.9], [0.1, 7.05, -0.9], [0, 7.05, -0.8], [0, 7.05, -1], [0, 7.7, -0.9]]), Xf)), { u: e, larg: 0.024, onde: s }), A = a46.malha(l_(1.5), { u: e, larg: 0.024, onde: s });
  return A.position.set(0, 6, -0.72), { g: s, L: i, bocal: (p, u = d0()) => i[p].q.localToWorld(u.set(0, i[p].h + 2.3, 0)), poe(p, u, d, f = 0) {
    i.forEach((x, M) => {
      let R = Ue((p - M * 0.16) / 0.55, 0.9);
      x.q.visible = R > 0.01, x.q.scale.setScalar((M === 2 ? 1.25 : 1.15) * Math.max(0.01, R) * (1 - 0.3 * f)), x.q.rotation.y = (1 - R) * 2.4;
      let _ = M === 2 ? h0(u, 0.45, 1) : ee(1, 0.45, h0(u, 0.1, 1));
      x.li.scale.set(1, Math.max(4e-3, _), 1), x.li.rotation.z = 0.02 * Math.sin(d * 3 + M);
    }), c.forEach(({ v: x, dentro: M }) => {
      let R = h0(p, 0.55, 0.95);
      x.visible = M.visible = R > 0.02, x.scale.setScalar(R || 0.01), M.scale.setScalar(R || 0.01);
    }), l.position.y = -7.8 * (1 - Math.min(1.02, Ue(p / 0.7, 0.5))), A.position.y = 6 + l.position.y, A.rotation.y = 0.1 * Math.sin(d * 1.1);
  }, tubos: c };
}
function A_(a46, e, t = [0, 3.2, -3.2, 4]) {
  let o = e.length, r = a46.fx.bandoDeCorvos(o, a46.estado(a46.lume, { topo: 9 })), n = d0();
  return a46.raiz.add(r.g), r.u.uBanho.value = 0.12, { C: r, poe(s, i, c, l = 0) {
    for (let A = 0; A < o; A++) {
      let [p, u, d] = e[A], f = Ge(i), x = 1 - h0(s, 0.1 * f0(A), 0.8 + 0.2 * f0(A)), M = A / o * j0 + c * (0.8 + 0.2 * (A % 3)), R = t[3] * (0.75 + 0.5 * f0(A + 3)), _ = Math.max(x, f);
      a46.mundo(ee(p, t[0] + Math.sin(M) * R, f) + (A % 2 ? 1 : -1) * 6 * x, ee(u, t[1] + 1.8 * f0(A + 7), f) + 3.5 * x, ee(d, t[2] + Math.cos(M) * R * 0.7, f) - 3 * x, n), r.poe(A, n, a46.lut.dir + (f > 0.3 ? M + Math.PI / 2 : 0.6 * (f0(A) - 0.5)), s > 0 ? (1 - l) * (1 + 0.35 * f0(A)) * 1.15 : 0, _ > 0.05 ? c * (2.4 + 0.8 * f0(A)) + A * 0.37 : 0.62 + (Math.sin(c * 2 + A * 5) > 0.93 ? 0.3 : 0), -0.3 * f, _ ? -0.1 : 0.1);
    }
    r.pronto(), r.u.uSome.value = l;
  } };
}
function wO(a46) {
  let { fx: e, p0: t } = a46, o = a46.mata, r = a46.lume, n = a46.estado(r, { topo: 7.5 }), s = ee0(a46, n), i = d0(), c = A_(a46, [[-1.5, 5.98, -4.5], [1.5, 5.98, -4.5], [-0.62, 7.05, -4.5], [0.62, 7.05, -4.5], [-3.95, 1.5, -3.25], [3.95, 1.5, -3.25], [-3.2, 4.75, -3.3], [3.2, 4.75, -3.3]]);
  n.uBanho.value = 0.2, n.uGrao.value = 8;
  let l = 0, A = 0;
  return { clima: { ceu: "#4a2630", nevoa: "#3c2229", luz: "#ffc2b4", sol: 0.6, hemi: "#8c7480", claro: 0.82 }, quando: [0.5, 1.5], resto: 0.85, marcos: [[0.6, () => {
    a46.som("garra"), a46.som("frascoSaca");
    let p = a46.osso("RightHand");
    e.clarao(p, r, 1.1), e.estilhaca(p, 14, [r, "#ffd2c2"], { f: 5, g: 4, t: 0.09, d: 0.5, alonga: 2 }), e.anel(t, r, 0.4, 6, 0.6, { chao: true, fino: true });
  }], [0.72, () => {
    a46.som("corrente"), a46.treme(0.1);
    for (let p of [-2.75, 0, 2.75]) e.poeira(a46.mundo(p, 0, -3.4), 6, 3);
  }], [0.98, () => {
    a46.som("frasco"), a46.treme(0.08);
  }], [1.3, () => {
    a46.som("subgrave"), a46.som("lodo"), a46.som("corvos"), e.anel(t, r, 0.6, 7, 0.8, { chao: true });
  }], [1.9, () => {
    a46.som("chiado"), e.clarao(s.bocal(2, i), r, 2.4);
  }], [2.3, () => a46.som("terror")], [2.75, () => {
    a46.som("frasco");
    let p = a46.osso("LeftHand");
    e.clarao(p.add(d0(0, 0.1, 0)), r, 1);
  }]], anda({ t: p, dt: u, relogio: d, vivo: f, fim: x }) {
    let M = Ge(x), R = h0(p, 0.62, 0.62 + 1) * 1.25, _ = h0(p, 1.15, 2.5);
    n.uSome.value = M, n.uBanho.value = 0.18 + 0.12 * Math.sin(d * 3) * h0(p, 1.8, 2.2), s.poe(R, _, d, M);
    for (let E of s.tubos) E.uC.value = 1.2 * h0(p, 1.15, 1.85);
    if (c.poe(h0(p, 1.1, 1.95), o ? 0 : h0(p, 3.4, 4.1), d, M), !!f) {
      if (l -= u, A -= u, p > 1.2 && A < 0) {
        A = 0.05;
        let E = Math.floor(Math.random() * 3);
        e.vapor(s.bocal(E, i), d0(0, 1, 0), 1, { f: 0.35, r: 0.09, d: 1, abre: 0.3, sobe: 1.2, cor: ["#8f1620", "#5a1018", "#c8404a"] });
        let g = Math.random() * j0;
        e.estilhaca(a46.mundo(Math.sin(g) * 3.6, 0.15, -2.6 + Math.cos(g) * 2, i), 1, [r, "#ff8a7a"], { f: 0.4, g: -1.2, cima: 1, t: 0.08, d: 1.3 });
      }
      p > 2.7 && p < 3.6 && l < 0 && (l = 0.06, a46.osso("LeftHand", i).y += 0.16, e.vapor(i, d0(0, 1, 0), 1, { f: 0.4, r: 0.1, d: 0.7, abre: 0.3, sobe: 0.9, cor: ["#c8202c", "#8f1620"] }));
    }
  } };
}
var N5 = (a46, e) => e.y > 0.5 ? "#5c5976" : e.y > -0.3 ? "#312f42" : "#1d1b2a", p_ = (a46, e) => e.y > 0.45 ? "#ffb27a" : e.y > -0.2 ? "#c8703a" : "#7a3a1c", te0 = (a46, e) => e.y > 0.2 ? "#5a3fc0" : "#3a2884", Yf = 6, ae0 = 5.1, is = "#a86bff", u_ = (a46, e, t, o = 14) => ot(Array.from({ length: o + 1 }, (r, n) => [Math.sin(n / o * j0) * a46, t, Math.cos(n / o * j0) * a46]), () => e, { N: o, lados: 6, gomo: 0 }), m7 = (a46) => 1.15 + a46 * 0.52, oe0 = () => N0(Y(Fe(1.15, 0.5, 1.15, 0.16, 3), N5, { em: [0, 0.2, 0] }), Y(Fe(0.74, 0.5, 0.74, 0.12, 5), N5, { em: [0, 0.62, 0] }), [0, 1, 2, 3].map((a46) => {
  let e = a46 / 4 * j0 + Math.PI / 4, t = Math.sin(e), o = Math.cos(e);
  return [Y(we([[t * 0.4 - o * 0.13, 0.62, o * 0.4 + t * 0.13], [t * 0.4 + o * 0.13, 0.62, o * 0.4 - t * 0.13], [t * 0.86 - o * 0.12, 0.34, o * 0.86 + t * 0.12], [t * 0.86 + o * 0.12, 0.34, o * 0.86 - t * 0.12], [t * 1.22, -0.1, o * 1.22], [t * 0.6, 0, o * 0.6]]), N5, { s: a46 }), Y(we([[t * 0.86 - o * 0.05, 0.4, o * 0.86 + t * 0.05], [t * 0.86 + o * 0.05, 0.4, o * 0.86 - t * 0.05], [t * 0.45, 0.68, o * 0.45], [t * 0.5, 0.5, o * 0.5]]), p_)];
}), Y(new Kt(0.17, 0.27, 3.6, 8), N5, { em: [0, 2.5, 0] }), Array.from({ length: Yf }, (a46, e) => [Y(u_(0.4 - 0.022 * e, 0.105, m7(e)), p_), Y(u_(0.36 - 0.022 * e, 0.06, m7(e) + 0.17), p_)]), [0, 1, 2, 3].map((a46) => {
  let e = a46 / 4 * j0, t = Math.sin(e), o = Math.cos(e);
  return Y(we([[t * 0.16 - o * 0.07, 4.15, o * 0.16 + t * 0.07], [t * 0.16 + o * 0.07, 4.15, o * 0.16 - t * 0.07], [t * 0.52, 4.55, o * 0.52], [t * 0.4, 4.62, o * 0.4], [t * 0.3, 5.5, o * 0.3], [t * 0.2, 4.3, o * 0.2]]), a46 % 2 ? te0 : N5, { s: a46 });
}));
function re0(a46, e, t) {
  let o = t.length, r = a46.malha(oe0(), { n: o, u: e, larg: 0.026 }), n = a46.malha(N0(Y(u_(0.39, 0.085, 0), (c, l, A) => A % 5 ? "#7fbcff" : "#d9ecff", { aceso: 1 })), { n: o * Yf, u: e, larg: 0, sombra: false }), s = a46.malha(N0(Y(ht(0.24, 3, [1, 1, 1], 22), (c, l, A) => A % 3 ? "#8f7bff" : "#d9ecff", { aceso: 1 })), { n: o, u: e, larg: 0.02 }), i = t.map((c) => ({ l: [...c], y: 0 }));
  return { n: o, T0: i, topo: (c, l = d0()) => a46.mundo(i[c].l[0], i[c].y + ae0 * i[c].l[2], i[c].l[1], l), anel: (c, l, A = d0()) => a46.mundo(i[c].l[0], i[c].y + m7(l) * i[c].l[2], i[c].l[1], A), poe(c, l, A, p, { x: u, z: d, tam: f, inclina: x = 0, some: M = 0 } = {}) {
    let R = i[c];
    u !== void 0 && (R.l[0] = u, R.l[1] = d, R.l[2] = f);
    let [_, E, g] = R.l, m = R.y = ee(-6 * g, 0, l), b = Math.atan2(_, E), h = x * Math.cos(b), v = -x * Math.sin(b);
    me(r, c, [_, m, E], [h, 0, v], l > 0.01 ? g : 0);
    for (let T = 0; T < Yf; T++) {
      let q = Ie(A - T), D = (m7(T) + 0.32) * g;
      me(n, c * Yf + T, [_ + Math.sin(b) * x * D, m + D, E + Math.cos(b) * x * D], [h, 0, v], q > 0.02 && l > 0.4 ? [g * (1.02 - 0.05 * T) * (1 + 0.2 * (1 - q)), g * (1 + 0.25 * Math.sin(p * 19 + T * 2 + c)), g * (1.02 - 0.05 * T) * (1 + 0.2 * (1 - q))] : 0);
    }
    let S = Ie(A - Yf + 1), L = 4.72 * g;
    me(s, c, [_ + Math.sin(b) * x * L, m + L, E + Math.cos(b) * x * L], [p * 2, p * 1.6 + c, 0], l > 0.4 ? g * (0.55 + 0.6 * S + 0.08 * S * Math.sin(p * 27 + c)) * (1 - M) : 0);
  } };
}
function CO(a46) {
  let { fx: e, b: t, p0: o, meta: r } = a46, n = a46.mata, s = a46.lume, i = [s, "#d9ecff"], c = [is, "#e6d4ff"], l = a46.estado(s, { topo: 7 }), A = re0(a46, l, [[2.5, -2.2, 1.05], [-2.5, -2.2, 1.05], [4.3, -0.2, 0.85], [-4.3, -0.2, 0.85]]), p = d0(), u = d0(), d = Math.random;
  l.uGrao.value = 9, n && (n.torres = A, n.de = A.T0.map((g) => [...g.l]));
  let f = 0, x = 0, M = (g, m, b = {}) => e.raio(g, m, { cores: i, miolo: "#eef6ff", larg: 0.1, dur: 0.18, torto: 0.22, ramos: 2, ...b }), R = (g = d0()) => a46.osso("RightHand", g), _ = (g) => 0.92 + 0.09 * g, E = a46.malha(N0(Y(ht(0.2, 6, [1, 0.8, 0.9], 13), (g, m) => m.y > 0.4 ? "#7f7c94" : m.y > -0.3 ? "#54516a" : "#38354c")), { n: 18, u: l, larg: 0.014 });
  return { clima: { ceu: "#43407a", nevoa: "#353058", luz: "#c4ccff", sol: 0.52, hemi: "#7c74bc", claro: 0.8 }, quando: [0.3, 1.2], resto: 0.85, marcos: [[0.62, () => {
    a46.som("bobina");
  }], [0.86, () => {
    a46.som("manoplas"), a46.som("bobinaCheia"), a46.treme(0.2);
    let g = a46.osso("LeftHand").lerp(R(), 0.5);
    e.clarao(g, s, 1.8), e.clarao(g, is, 1.1), e.estilhaca(g, 22, [...i, is], { f: 8, g: 3, t: 0.11, d: 0.5, alonga: 2.2 }), e.anel(o, s, 0.4, 6, 0.55, { chao: true }), A.T0.forEach(({ l: m }) => M(g.clone().setY(0.4), a46.mundo(m[0], 0.05, m[1]), { chao: true, larg: 0.14, dur: 0.35 }));
  }], ...A.T0.map(({ l: g }, m) => [_(m), () => {
    let b = a46.mundo(g[0], 0, g[1]);
    e.cratera(b, 1.1), e.poeira(b, 8, 3.6), e.pedras(b, 7, ["#54516a", "#7f7c94", "#38354c"], { f: 5, cima: 2.4, t: 0.14, d: 0.8, g: 11 }), a46.treme(0.1), m < 2 && a46.som("pedra");
  }]), ...[0, 1, 2].map((g) => [1.34 + g * 0.17, () => a46.som("bobina")]), [1.98, () => {
    x = 1, a46.som("trovao"), a46.som("estouro"), a46.som("subgrave"), a46.treme(0.3), R(p);
    for (let g = 0; g < 4; g++) M(A.topo(g), p, { larg: 0.26, dur: 0.42, ramos: 4 }), M(A.topo(g), p, { larg: 0.13, dur: 0.6, cores: c });
    e.clarao(p, "#ffffff", 2.4), e.clarao(p, is, 4), e.anel(o, is, 0.6, 8.5, 0.8, { chao: true }), e.anel(o, "#d9ecff", 0.4, 6, 0.55, { chao: true, fino: true }), e.racha(o, 2.4, s), e.eletriza(t, 2, i), t.acender?.(s, 1.2, true);
  }], [2.82, () => {
    a46.som("estala"), a46.som("trovoa"), x = 0.6, R(p), M(p, r.clone().setY(1.1), { larg: 0.13, dur: 0.28 }), e.anel(r, is, 0.3, 2.6, 0.45, { chao: true });
    for (let g = 0; g < 2; g++) M(A.topo(g), p, { cores: c, larg: 0.14, dur: 0.3 });
  }]], anda({ t: g, dt: m, relogio: b, vivo: h, fim: v }) {
    let S = Ge(v);
    x = Math.max(0, x - m * 2.6), l.uSome.value = S, l.uBanho.value = 0.2 + 0.6 * x, A.T0.forEach((T, q) => {
      n?.cerca || A.poe(q, Ue((g - _(q)) / 0.42, 0.65) * (1 - 0.25 * S), 7 * h0(g, 1.24 + 0.05 * q, 1.94), b, { some: S });
    });
    let L = h0(g, 1.2, 2.1) * (1 - S) * (1 - h0(g, 3, 3.25));
    for (let T = 0; T < 18; T++) {
      let q = T * 2.4 + b * 0.3, D = 1.3 + 1.6 * f0(T);
      me(E, T, [Math.sin(q) * D, -0.1 + (0.4 + 2.6 * f0(T + 5)) * L + 0.07 * Math.sin(b * 2 + T) * L, Math.cos(q) * D - 0.5], [b * 0.7 + T, q, 0], L > 0.01 ? 0.5 + 0.8 * f0(T + 8) : 0);
    }
    if (h && (f -= m, g > 1.2 && f < 0)) {
      f = g > 1.95 ? 0.055 : 0.1;
      let T = Math.floor(d() * 4), q = Math.floor(d() * Math.min(Yf, 1 + 6 * h0(g, 1.2, 1.94)));
      g > 1.95 && g < 2.75 && d() < 0.7 ? M(A.topo(T), R(p), { larg: 0.075, dur: 0.13, cores: d() < 0.4 ? c : i }) : d() < 0.5 ? M(A.topo(T), A.topo((T + 1 + Math.floor(d() * 3)) % 4), { larg: 0.05, dur: 0.12, ramos: 1, cores: d() < 0.5 ? c : i }) : (A.anel(T, q, p), M(p.clone(), u.copy(p).add(d0((d() - 0.5) * 1.1, 0.5 + d() * 0.3, (d() - 0.5) * 1.1)), { larg: 0.04, dur: 0.11, ramos: 1, torto: 0.35 })), d() < 0.4 && e.faisca(t, i, 1);
    }
  } };
}
var ne0 = (a46, e) => e.y > 0.5 ? "#6a5a5e" : e.y > -0.3 ? "#3a3035" : "#211b1f", DO = (a46, e) => e.y > 0.45 ? "#ffd98a" : e.y > -0.25 ? "#c8963c" : "#7a5220", se0 = () => N0(Y(we([[-0.34, -0.3, 0.12], [0.34, -0.3, 0.12], [0.4, 0.3, -0.24], [-0.4, 0.3, -0.24], [0.27, 0.9, 0.12], [-0.27, 0.9, 0.12], [0.2, 1.5, -0.3], [-0.2, 1.5, -0.3], [0, 1.75, -0.1]]), ne0), Y(we([[-0.25, 1.12, 0.13], [0.25, 1.12, 0.13], [0.24, 1.2, -0.32], [-0.24, 1.2, -0.32], [0, 2.35, -0.3], [0.1, 1.7, -0.36], [-0.1, 1.7, -0.36]]), DO), [1, -1].map((a46) => Y(we([[a46 * 0.28, 0.2, 0.05], [a46 * 0.42, 0.24, -0.1], [a46 * 0.36, 0.95, -0.08], [a46 * 0.27, 0.8, 0.1], [a46 * 0.4, 1.3, -0.25]]), DO, { s: a46 + 2 })), Y(we([[-0.045, 0.15, 0.15], [0.045, 0.15, 0.15], [0, 0.95, 0.15], [0, 0.4, 0.17], [0, 0.4, 0.08]]), (a46, e, t) => t % 2 ? "#ff8a1f" : "#ffd070", { aceso: 1 })), g7 = [0, 5.3, -2.6];
function zO(a46) {
  let { fx: e, b: t, p0: o, fogo: r } = a46, n = a46.mata, s = a46.lume, i = a46.estado(s, { topo: 3 }), c = Zd(r, { n: 34 }), l = d0(), A = d0(), p = Math.random;
  a46.base.add(c.g), i.uBanho.value = 0.25;
  let u = a46.malha(N0(Y(ht(1, 4, [1, 1, 1], 60), (g, m, b) => r(b % 4 ? "#ffb02e" : "#fff0b0"), { aceso: 1 })), { u: a46.estado(s, { topo: 99 }), larg: 0, sombra: false }), d = 7, f = a46.malha(se0(), { n: d, u: i, larg: 0.026 }), x = a46.veu(e_.clone(), r("#ffc53a"), { op: 0 }), M = Array.from({ length: d }, (g, m) => {
    let b = (m - (d - 1) / 2) * 0.72 + Math.PI;
    return [Math.sin(b) * 2.15, Math.cos(b) * 1.75 - 0.1, b, 1.12 - 0.13 * Math.abs(m - (d - 1) / 2)];
  }), R = { S: c, onde: d0(...g7), R: 0, tampa: 0, coroa: 1 };
  n && (n.eclipse = R);
  let _ = 0, E = 0;
  return { clima: { ceu: "#3a1c1c", nevoa: "#2c1614", luz: "#ff9a5a", sol: 0.34, hemi: "#9a4a3a", claro: 0.74 }, quando: [1.3, 2.2], resto: 0.85, marcos: [[0.55, () => {
    a46.som("graveto"), e.brasas(a46.osso("RightHand", l), 8, { f: 1.4 });
  }], [1, () => {
    a46.som("sol"), a46.mundo(...g7, l), e.clarao(l, s, 3);
  }], [1.62, () => {
    a46.som("colapsoPuxa"), a46.som("zumbe");
  }], [2.3, () => {
    _ = 1, a46.som("halo"), a46.som("esmaga"), a46.som("subgrave"), a46.treme(0.24), a46.osso("Spine2", l).addScaledVector(a46.dir, 0.3), e.clarao(l, "#ffffff", 1.1), e.clarao(l, s, 2.6), e.anel(o, s, 0.5, 7, 0.7, { chao: true }), e.racha(o, 2, s), t.acender?.(s, 1.2, true);
  }], ...[3, 2, 4, 1, 5, 0, 6].map((g, m) => [2.34 + m * 0.055, () => {
    let b = a46.mundo(M[g][0], 0, M[g][1]);
    e.poeira(b, 5, 3.2), e.pedras(b, 5, ["#3a3035", "#6a5a5e", "#c8963c"], { f: 4.4, cima: 2.4, t: 0.12, d: 0.8, g: 11 }), e.chama(b, 4, { f: 3, t: 0.24, d: 0.45 }), a46.treme(0.1), m % 2 === 0 && a46.som("pedra");
  }]), [2.78, () => {
    a46.som("fornalha"), M.forEach(([g, m, , b]) => e.chama(a46.mundo(g, 2.2 * b, m), 6, { f: 2.6, dir: d0(0, 1, 0), abre: 0.4, t: 0.3, d: 0.5 })), e.anel(o, s, 0.6, 9, 0.8, { chao: true, fino: true });
  }]], anda({ t: g, dt: m, relogio: b, vivo: h, fim: v }) {
    let S = Ge(v), L = Ue((g - 0.95) / 0.55, 0.8), T = h0(g, 1.4, 2.12);
    _ = Math.max(0, _ - m * 2), i.uSome.value = S, i.uBanho.value = 0.04 + 0.4 * _, n?.solto || (R.onde.set(...g7), R.R = 0.92 * L * (1 - S), R.tampa = T, R.coroa = 1 + 0.5 * _ + 0.12 * Math.sin(b * 2)), u.visible = R.R > 0.01 && R.tampa < 0.98, u.position.copy(R.onde), u.scale.setScalar(Math.max(1e-3, R.R * 0.97)), u.rotation.set(b * 0.4, b * 0.7, 0), c.g.visible = R.R > 0.01 && R.tampa > 0.01, c.g.position.copy(R.onde).add(A.set(1.9 * (1 - R.tampa) * R.R, 0.5 * (1 - R.tampa) * R.R, 0.75 * Math.sin(R.tampa * Math.PI) * R.R + 0.3 * (1 - R.tampa))), c.poe(R.R * (0.985 + 0.02 * R.tampa), m, { coroa: Ie((R.tampa - 0.86) / 0.14) * R.coroa, luz: Ie((R.tampa - 0.8) / 0.2) }), c.frente.visible = R.tampa > 0.86, M.forEach(([D, w, C, z], P) => {
      let F = Math.abs(P - 3) * 2 - (P < 3 ? 1 : 0), U = Ue((g - 2.34 - 0.055 * F) / 0.34, 0.9);
      me(f, P, [D, ee(-2.6 * z, 0, U), w], [0.06, C + Math.PI, 0], U > 0.01 ? z : 0);
    });
    let q = h0(g, 2.28, 2.8) * (1 - S);
    if (x.visible = q > 0.01, x.position.y = 0.035, x.scale.setScalar(0.4 + 2.5 * q), x.rotation.y = b * 0.12, x.material.opacity = 0.5 * q + 0.4 * _, h && (t.halo = Math.max(t.halo || 0, h0(g, 1.4, 2.3))), !!h && (E -= m, !(E > 0))) {
      if (E = 0.033, a46.osso("RightHand", l), g > 0.5 && g < 2.2 && (e.brasas(l, 1, { f: 0.9 }), g > 1 && g < 1.5)) {
        a46.mundo(...g7, A);
        let D = d0(A.x + (p() - 0.5) * 3, A.y + (p() - 0.5) * 3, A.z + (p() - 0.5) * 2), w = A.clone().sub(D);
        e.chama(D, 1, { f: 4, dir: w.normalize(), abre: 0.1, sobe: 0, t: 0.2, d: 0.35 });
      }
      if (g > 2.4) {
        let [D, w, , C] = M[Math.floor(p() * d)];
        g > 2.75 && e.chama(a46.mundo(D, 2.25 * C, w), 1, { f: 1.4, dir: d0(0, 1, 0), abre: 0.3, t: 0.26, d: 0.5, raio: 0.1 }), e.brasas(a46.mundo((p() - 0.5) * 5, 0.05, (p() - 0.5) * 4), 1, { d: 1.6 }), p() < 0.4 && e.poDeCinza(a46.mundo((p() - 0.5) * 6, 0.1, (p() - 0.5) * 5), 1, { f: 0.4, g: -0.5, d: 1.4 });
      }
    }
  } };
}
function d_(a46 = "#c79bff", e = "#f1e6ff") {
  let o = [], r = [], n = [];
  for (let l = 0; l <= 15; l++) {
    let A = Math.PI + (l / 15 * 2 - 1) * 2.45, p = 1 + 0.02 * (l % 2);
    o.push([Math.cos(A) * p, Math.sin(A) * p]);
    let u = 0.78, d = 0.36 + Math.cos(A) * u, f = Math.sin(A) * u * 1.03;
    r.push(l === 0 || l === 15 ? o[l] : [d, f]);
  }
  for (let l = 0; l <= 15; l++) {
    let [A, p] = o[l], [u, d] = r[l];
    n.push([ee(A, u, 0.3), ee(p, d, 0.3), ee(A, u, 0.78), ee(p, d, 0.78)]);
  }
  let i = ao([...o, ...r.slice(1, -1).reverse()], 0.16, 0.02), c = ao([...n.slice(1, -1).map(([l, A]) => [l, A]), ...n.slice(1, -1).map(([, , l, A]) => [l, A]).reverse()], 0.2, 0);
  return N0(Y(i, (l, A, p) => f0(p * 3) > 0.5 ? a46 : "#a56bff", { aceso: 0.9, tom: 0.1 }), Y(c, e, { aceso: 1, tom: 0.05 }));
}
function j5(a46) {
  let e = a46.lut.coro, t = a46.lut;
  return e.limpa(), a46.limpa(() => {
    for (let o of e.todos) o.b.raiz.scale.setScalar(1), o.b.soltar?.();
    e.limpa();
  }), e.todos.map((o, r) => (o.mostra(r), o.b.zera(), o.b.raiz.visible = false, { a: o, i: r, b: o.b, p: o.p, poe(n, s, i, c, l = 1, A = 0, p = 0.92, u = 0) {
    let d = o.b.raiz, f = A < 0.99;
    f && !d.visible && o.b.zera(), d.visible = f, a46.mundo(n, s, i, o.p), d.rotation.y = c, d.scale.setScalar(l), o.u.uSome.value = A, o.u.uAlfa.value = p, o.u.uClaro.value = u, e.olhos(o);
  }, vive(n, { luta: s = 1, vel: i = 0, alvo: c = null, angulo: l = 0 } = {}) {
    o.b.raiz.visible && (o.b.luta = s, o.b.atualizar(n, { vel: i, angulo: l, noChao: true, vy: 0, vmax: 6, alvo: c }));
  } }));
}
function PO(a46) {
  let { fx: e, lut: t, b: o, p0: r, rx: n, rz: s } = a46, i = a46.lume, c = t.rival, l = j5(a46), A = a46.estado(i, { topo: 9 }), p = d0(), u = d0();
  A.uBanho.value = 0;
  let d = a46.malha(d_(), { u: A, larg: 0.02, sombra: false }), f = [[2.75, -1.7, 2.5, 0.16], [0, -3.3, 3.1, 0], [-2.75, -1.7, 2.5, -0.16]], x = t.dir, M = 0;
  return { clima: { ceu: "#4a3578", nevoa: "#33254f", luz: "#c3a4ff", sol: 0.55, hemi: "#7a62b8", claro: 0.8 }, quando: [0.2, 1.4], resto: 0.9, marcos: [[0.3, () => {
    a46.som("alma0"), a46.som("aura");
  }], [0.6, () => a46.som("alma1")], [0.86, () => a46.som("alma2")], [1.36, () => {
    a46.som("convoca"), a46.som("subgrave");
  }], [1.5, () => {
    a46.som("almaSai"), a46.som("terror"), a46.osso("Spine2", p), e.clarao(p, i, 2.4), e.clarao(p, "#ffffff", 1.1), e.fissuras(r, 2.4, ["#1a1028", i, "#ffffff"], 2.6);
    for (let R = 0; R < 3; R++) e.nevoa(a46.mundo(f[R][0], 0.3, f[R][1]), 10, { f: 2.4, r: 0.4, d: 0.9, raio: 0.7, cor: i });
  }], [3.4, () => {
    a46.som("almaEco"), a46.som("estouro"), e.treme?.(0.12);
  }]], anda({ t: R, dt: _, relogio: E, vivo: g, fim: m }) {
    let b = Ge(m), h = h0(R, 1.3, 2.6);
    if (d.position.set(-2.4, ee(1, 7.2, h) + 0.05 * Math.sin(E), -6.4), d.scale.setScalar(2.9 * Ue((R - 1.3) / 1.1, 0.6) || 1e-3), d.rotation.z = -0.8 + 0.3 * (1 - h), A.uSome.value = b, l.forEach((v, S) => {
      if (R < 1.5) {
        let z = h0(R, 0.25, 0.6), P = Math.floor(E * 13 + S * 5), F = 0.16 * z;
        v.a.copia(o), a46.mundo(F * (f0(P + S * 9) - 0.5) * 2 + (S - 1) * -0.1 * z, 0, F * (f0(P * 3 + S) - 0.5) * 2, v.p), v.a.b.raiz.visible = z > 0.05 && f0(P * 7 + S * 3) > 0.25, v.a.u.uSome.value = 0, v.a.u.uAlfa.value = 0.62 * z, v.a.u.uClaro.value = f0(P + 4) > 0.8 ? 0.5 : 0, v.a.b.raiz.updateMatrixWorld(true), v.a.brilhoOlhos.opacity = z;
        return;
      }
      let [L, T, q, D] = f[S], w = Ue((R - 1.5 - S * 0.05) / 0.55, 0.9), C = 0.7 * h0(R, 3.36, 3.5);
      R - _ < 1.5 && (v.b.zera(), v.b.luta = v.b.pesoLuta = 1), v.poe(L * w, ee(0, -0.02, w), T * w + C, x - D * w, ee(1, q, w), Math.max(b, 0), 0.86, Math.max(0, 0.8 * (1 - (R - 1.5) * 2.5)) + 0.35 * h0(R, 3.36, 3.44) * (1 - h0(R, 3.6, 4))), v.vive(_, { alvo: c?.b?.raiz.visible ? c.b : null });
    }), !(!_ || !g) && (M -= _, !(M > 0))) if (M = 0.035, R < 1.5) a46.osso("Head", p), e.nevoa(p, 1, { f: 0.7, r: 0.12, d: 0.6, sobe: 0.8, cor: i });
    else {
      let v = Math.floor(Math.random() * 3), [S, L, T] = f[v];
      e.nevoa(a46.mundo(S + (Math.random() - 0.5) * T * 0.7, 0.15, L + (Math.random() - 0.5)), 1, { f: 0.5, r: 0.24, d: 1, sobe: 1.1, cor: i }), e.estilhaca(a46.mundo(S + (Math.random() - 0.5) * T, Math.random() * T * 1.7, L), 1, [i, "#ffffff", "#3a2466"], { f: 0.4, g: -1.6, cima: 1, d: 1.1, t: 0.08, alonga: 1.4 });
    }
  } };
}
var Kl = (a46 = 0, e = 0, t = 0) => new s0(a46, e, t), ie0 = (a46) => Math.min(1, Math.max(0, a46)), k5 = (a46) => (a46 = ie0(a46), a46 * a46 * (3 - 2 * a46)), Wp = "#c6cfdb", b7 = "#0b0a12", v7 = "#ffc65a", ce0 = Kl(0.057, 0.12, 0.165), h_ = new on(1, 20), FO = new no(0.965, 1, 40), OO = (() => {
  let a46 = [], e = (t) => {
    let o = t / 8 * Math.PI * 2, r = t % 2 ? 0.13 : t % 4 ? 0.42 : 1;
    return [Math.cos(o) * r, Math.sin(o) * r, 0];
  };
  for (let t = 0; t < 8; t++) a46.push(0, 0, 0, ...e(t), ...e(t + 1));
  return new ue().setAttribute("position", new Z0(a46, 3));
})(), b_ = (a46) => {
  let e;
  return () => e ??= a46();
}, f_ = (a46, e) => e.y > 0.35 || e.z > 0.85 ? "#ffd98a" : e.y > -0.4 ? "#d99a36" : "#8a5a1c", g_ = (a46, e) => e.y > 0.35 || e.z > 0.85 ? "#e4eaf2" : e.y > -0.4 ? "#9aa4b4" : "#565f70", Kf = b_(() => N0(Y(new Mn(0.36, 0.115, 6, 12), g_, { escala: [0.74, 1.18, 1] }))), x7 = b_(() => N0(Y(Fe(1, 0.86, 0.4, 0.09, 3), f_), Y(Fe(1.08, 0.13, 0.46, 0.03, 5), f_, { em: [0, 0.33, 0] }), Y(Fe(1.08, 0.13, 0.46, 0.03, 7), f_, { em: [0, -0.33, 0] }), [1, -1].flatMap((a46) => [Y(new Kt(0.12, 0.12, 0.06, 10).rotateX(Math.PI / 2), "#1a1420", { em: [0, 0.07, 0.2 * a46] }), Y(Fe(0.09, 0.3, 0.05, 0.01, 1), "#1a1420", { em: [0, -0.09, 0.205 * a46] })]))), le0 = b_(() => N0(Y(new Mn(0.32, 0.095, 7, 14, Math.PI), g_, { em: [0, 0.36, 0] }), [1, -1].map((a46) => Y(new Kt(0.095, 0.095, 0.4, 7), g_, { em: [0.32 * a46, 0.17, 0] })))), m_ = (a46, e, t, o = 0) => {
  let r = (i) => {
    let c = o ? new xt(a46, i, o) : new k0(a46, i);
    return c.frustumCulled = false, c;
  }, n = r(Zo(e)), s = r(zr(e, t));
  return o && (s.instanceMatrix = n.instanceMatrix), n.castShadow = !o, n.add(s), n;
};
function IO({ camera: a46, nasce: e, veu: t, luz: o, estilhaca: r, clarao: n, anel: s, fx: i }) {
  let c = new qe(), l = new Re(), A = Kl(), p = Kl(), u = new qe().makeScale(0, 0, 0), d = (x, M, R) => {
    x.position.copy(M).lerp(a46.position, 0.02), x.quaternion.copy(a46.quaternion), x.scale.setScalar(Math.max(1e-3, R));
  }, f = (x, M = Kl()) => (x.osso("Head", M), M.add(p.copy(ce0).applyQuaternion(x.sk.W.Head).applyAxisAngle(Kl(0, 1, 0), x.raiz.rotation.y)));
  return { olhoDe: f, olhoDoVazio(x, M = 1, R = 0) {
    let _ = x.visual.energia, E = new Te(), g = [[OO, _, 0.95], [OO, "#fff1ec", 1], [h_, _, 0.3]].map(([T, q, D], w) => {
      let C = new k0(T, o({ color: q, opacity: D }));
      return C.renderOrder = 7, C.position.z = w * 2e-3, E.add(C), C;
    }), m = new xt(h_, o({ color: _, opacity: 0.6 }), 7), b = Array.from({ length: 7 }, () => null), h = 0.18 + R, v = Kl(), S = new Te();
    m.frustumCulled = false, m.renderOrder = 6;
    let L = 0;
    S.add(E, m), e(S, h + 0.16, (T, q) => {
      let D = T * (h + 0.16), w = D < 0.03 ? D / 0.03 : D < h - 0.09 ? 0.8 + 0.2 * Math.cos((D - 0.03) * 22) : 1 - k5((D - h + 0.09) / 0.09);
      f(x, v), d(E, v, 1), E.visible = w > 0.01, g[0].scale.set(0.42 * M * w, 0.3 * M * w, 1), g[1].scale.set(0.2 * M * w, 0.16 * M * w, 1), g[2].scale.setScalar(0.13 * M * w), q && (b[L++ % 7] = { p: v.clone(), t: D }), b.forEach((C, z) => {
        let P = C ? (1 - (D - C.t) / 0.16) * 0.028 * M : 0;
        m.setMatrixAt(z, P > 0 ? c.compose(C.p, a46.quaternion, A.set(P, P, 1)) : u);
      }), m.instanceMatrix.needsUpdate = true;
    }), n(f(x, v), _, 0.32 * M);
  }, buraco(x, M, R = 0.32, _ = Wp) {
    let E = new Te(), g = new k0(h_, t({ color: b7, opacity: 0.86 })), m = new k0(FO, o({ color: _ })), b = new k0(FO, t({ color: b7, opacity: 0.8 })), h = x.clone();
    g.renderOrder = 4, b.renderOrder = 5, m.renderOrder = 6, E.add(g, b, m), e(E, R, (v) => {
      d(E, h, M);
      let S = v < 0.2 ? k5(v / 0.2) : 1 - k5((v - 0.2) / 0.8);
      g.scale.setScalar(Math.max(1e-3, 0.62 * S)), b.scale.setScalar(Math.max(1e-3, 0.66 * S)), m.scale.setScalar(Math.max(1e-3, 1.25 * (1 - k5(v)) + 0.02)), m.material.opacity = 0.9 * Math.min(1, v * 8);
    });
  }, impactoDoVazio(x, M, R) {
    i.buraco(x, R ? 0.62 : 0.4, R ? 0.34 : 0.24), r(x, R ? 13 : 7, [Wp, "#ffffff", "#5a6070"], { f: R ? 7.5 : 5.5, t: 0.12, dir: M, d: 0.34, g: 3, alonga: 2.6 }), R && r(x, 4, ["#ff2a1e", "#ff6a4a"], { f: 8, t: 0.1, dir: M, d: 0.3, g: 1, alonga: 3.2 });
  }, nega(x, M = false) {
    let R = x.osso("Spine2", Kl());
    if (i.buraco(R, M ? 0.72 : 0.55, 0.42), s(R, Wp, 0.9, 0.1, 0.3, { lados: 40, fino: true }), r(R, M ? 22 : 12, [Wp, "#ffffff", b7], { f: M ? 5 : 3, t: 0.11, d: 0.45, g: 1, alonga: 2, raio: 0.4 }), M) {
      let _ = Kl(Math.cos(x.raiz.rotation.y), 0, -Math.sin(x.raiz.rotation.y));
      i.risco(R.clone().addScaledVector(_, 1.1).setY(R.y + 0.5), R.clone().addScaledVector(_, -1.1).setY(R.y - 0.5), "#ffffff", 0.3), i.risco(R.clone().addScaledVector(_, 1.2).setY(R.y + 0.55), R.clone().addScaledVector(_, -1.2).setY(R.y - 0.55), "#ff2a1e", 0.42);
    }
  }, correnteDoTeto(x, M) {
    let E = ga(Wp, { topo: 9 }), g = ga(v7, { topo: 9 }), m = new Te(), b = m_(Kf(), E, 0.05, 17), h = new Te(), v = m_(x7(), g, 0.03), S = m_(le0(), E, 0.03), L = Kl(), T = Kl();
    h.add(v, S), h.scale.setScalar(0.46), m.add(b, h), E.uBanho.value = 0.24, g.uBanho.value = 0.4;
    let q = 0, D = 0, w = 0, C = 0, z = 0, P = false, F = x();
    F && L.copy(F), e(m, 2.4, (U, I) => {
      q += I;
      let B = M(), V = x();
      V && !B.fechou && !B.errou ? L.lerp(V, I ? 1 - Math.exp(-9 * I) : 1) : V && B.fechou && L.lerp(V, 1 - Math.exp(-16 * I)), B.fechou && !P && (P = true, z = -7, g.uBanho.value = 1), B.girou && w < 1 && (w || (z -= 2.4, g.uBanho.value = 1), w = Math.min(1, w + I / 0.16)), z += (-90 * C - 9 * z) * I, C += z * I, (B.errou || B.fim) && (D = Math.min(1, D + I * (B.errou ? 5 : 3))), g.uBanho.value = Math.max(0.4, g.uBanho.value - I * 1.6);
      let G = B.fechou ? 1 : k5(B.k), H = L.y + 0.62 + 6.5 * (1 - G) + 0.42 * C * (P ? 1 : 0) + 7 * D * D * (B.errou ? 1 : 0), N = 0.5 * (1 - G) * Math.sin(q * 5) + 0.12 * Math.sin(q * 3);
      T.set(L.x, H, L.z), h.position.copy(T), h.rotation.set(0, a46.rotation.y * 0.6 + N, 0.1 * Math.sin(q * 7) * (1 - G * 0.6) - 0.5 * Math.sin(w * Math.PI)), S.position.y = 0.34 - (P ? 0.08 * Math.min(1, -C * 4 + 0.6) + 0.06 * w : 0) + 0.02, S.rotation.y = P ? 0 : 0.5;
      for (let k = 0; k < 17; k++) {
        let K = H + 0.38 + k * 0.3 * 0.74;
        l.setFromAxisAngle(p.set(0, 1, 0), (k % 2 ? Math.PI / 2 : 0) + N), b.setMatrixAt(k, c.compose(T.set(L.x + 0.03 * Math.sin(q * 4 + k * 0.5) * (1 - G), K, L.z), l, A.setScalar(0.3)));
      }
      b.instanceMatrix.needsUpdate = true, E.uSome.value = g.uSome.value = D, m.visible = D < 1;
    });
  }, parteCorrente(x) {
    n(x, v7, 1.1), s(x, v7, 0.15, 0.9, 0.3, { lados: 40, fino: true }), r(x, 24, [v7, Wp, "#ffffff"], { f: 5, g: 9, t: 0.12, d: 0.8, cima: 1, alonga: 1.6, raio: 0.12 });
  }, vultoDoVazio(x) {
    i.fantasma(x, [b7, "#2a2c3a", "#8a94a6"], 0.3, 0.6);
  } };
}
var VO = (a46, e) => e.y < -0.5 ? "#262433" : e.y > 0.3 ? "#15141d" : "#1c1b27", Jd = (a46, e) => e.y < -0.4 ? "#aab4c6" : Math.abs(e.y) < 0.4 ? "#6a7488" : "#454c5c", BO = (a46, e) => e.y < -0.4 ? "#ffd98a" : "#b87d2a";
function Ae0(a46, e = 6.6) {
  let t = (r, n) => new a46.TorusGeometry(r, n, 5, 36).rotateX(Math.PI / 2), o = [Y(new a46.CylinderGeometry(e + 0.25, e, 0.5, 36), VO, { em: [0, 0.36, 0], tom: 0.05 }), Y(t(e, 0.2), Jd), Y(t(4.75, 0.1), Jd), Y(t(3, 0.1), Jd), Y(t(1.35, 0.15), Jd), Y(t(1.12, 0.05), BO, { aceso: 0.4 })];
  for (let r = 0; r < 12; r++) {
    let n = (r + 0.5) / 12 * j0, s = (r + 0.5) * 30;
    o.push(Y(Fe(0.16, 0.2, e - 1.35, 0.03, r + 1), Jd, { gira: [0, s, 0], em: [Math.sin(n) * (e + 1.35) / 2, 0.02, Math.cos(n) * (e + 1.35) / 2] }));
    for (let [c, l] of [[3, 0.13], [4.75, 0.15], [e, 0.2]]) o.push(Y(new a46.OctahedronGeometry(l), BO, { em: [Math.sin(n) * c, -0.12, Math.cos(n) * c], aceso: 0.3 }));
    let i = r / 12 * j0;
    for (let [c, l] of [[2.2, 0.32], [3.88, 0.55], [5.65, 0.72]]) o.push(Y(Fe(l, 0.1, l, 0.03, r + 20), (A, p) => p.y < -0.5 ? "#34324a" : "#5a6276", { gira: [0, r * 30 + 45, 0], em: [Math.sin(i) * c, 0.1, Math.cos(i) * c] }));
  }
  for (let r = 0; r < 8; r++) {
    let n = r % 2 ? 0.62 : 0.98;
    o.push(Y(new a46.ConeGeometry(0.13, n, 4).rotateX(Math.PI / 2), Jd, { gira: [0, r * 45, 0], em: [Math.sin(r / 8 * j0) * n / 2, -0.06, Math.cos(r / 8 * j0) * n / 2] }));
  }
  return N0(o);
}
function UO(a46) {
  let { T: e, fx: t, b: o, p0: r } = a46, n = a46.lume, s = a46.estado("#c6cfdb", { topo: 13 }), i = 1.5, c = 8, l = 26, A = 0.52, p = d0();
  s.uBanho.value = 0.1;
  let u = new e.Group();
  a46.base.add(u), a46.malha(Ae0(e), { u: s, larg: 0.035, onde: u, sombra: false });
  let d = a46.malha(Kf(), { n: c * l, u: s, larg: 0.05, sombra: false }), f = a46.malha(N0(Y(new e.TorusGeometry(0.34, 0.09, 6, 14), Jd, { em: [0, 0.3, 0] }), Y(Fe(0.7, 0.16, 0.7, 0.05, 4), VO, { em: [0, 0.06, 0] })), { n: c, u: s, larg: 0.03 }), x = a46.veu(Gp(e, 28).rotateX(Math.PI / 2), n, { op: 0, onde: u, vertexColors: true }), M = a46.veu(new e.CircleGeometry(0.26, 20).rotateX(Math.PI / 2), "#fff0ea", { op: 0, onde: u, ordem: 5 }), R = a46.veu(new e.CircleGeometry(6.8, 40).rotateX(-Math.PI / 2), "#08070f", { soma: false, op: 0, ordem: 1 });
  x.position.y = -0.2, M.position.y = -0.21, R.position.set(0, 0.025, i);
  let _ = Array.from({ length: c }, (h, v) => {
    let S = (v + 0.5) / c * j0;
    return { x: Math.sin(S) * 6.05, z: i + Math.cos(S) * 6.05, a: S };
  }), E = 0, g = 0, m = 0, b = 0;
  return { clima: { ceu: "#3c3d52", nevoa: "#2a2a3a", luz: "#c9d3e8", sol: 0.6, hemi: "#7d8298", claro: 0.86 }, quando: [0.7, 1.6], resto: 0.7, marcos: [[0.3, () => a46.som("tecido_1")], [1.05, () => {
    a46.som("trevas"), a46.som("correnteDesce");
  }], [1.35, () => {
    a46.som("olho"), t.olhoDoVazio(o, 1.3, 0.5);
  }], [2.02, () => {
    a46.som("correnteDesce"), a46.som("negacao");
  }], [2.3, () => {
    g = -9, m = 1, a46.som("cadeado"), a46.som("terremoto"), a46.som("terror"), a46.treme(0.3), t.anel(r, "#c6cfdb", 0.6, 7, 0.5, { chao: true, lados: 40, fino: true });
    for (let h of _) a46.mundo(h.x, 0.1, h.z, p), t.poeira(p, 5, 2.4), t.estilhaca(p, 6, ["#ffc65a", "#c6cfdb"], { f: 4, g: 9, t: 0.09, d: 0.6, cima: 1.4 });
  }], [3.1, () => {
    a46.som("subgrave"), a46.treme(0.08);
  }]], anda({ t: h, dt: v, relogio: S, fim: L }) {
    let T = Ge(L), q = h0(h, 0.95, 1.75), D = Ie((h - 2.04) / 0.26), w = ee(9.6, 4.6, D * D) - 0.75 * h0(h, 2.7, 3.8);
    g += (-150 * E - 9 * g) * Math.min(v, 0.03), E += g * Math.min(v, 0.03), m = Math.max(0, m - v * 1.5);
    let C = w + E * 0.35 + 2.4 * (1 - Ue(q, 0.4));
    u.position.set(0, C, i), u.rotation.set(0.012 * Math.sin(S * 1.3), 0, 0.012 * Math.cos(S * 1.1)), s.uSome.value = Math.max(1 - q, T), s.uBanho.value = 0.1 + 0.4 * m;
    let z = 0.75 + 0.25 * Math.sin(S * 9), P = h0(h, 1.3, 1.6) * (1 - T);
    x.material.opacity = 0.75 * P * z, x.scale.setScalar(1.5 + 1.8 * m + 0.2 * z), M.material.opacity = 0.9 * P, R.material.opacity = (0.16 + 0.3 * D) * q * (1 - T);
    let F = 1 - h0(h, 2.02, 2.2);
    if (_.forEach((U, I) => {
      let B = a46.mundo(U.x, 1, U.z, p).distanceTo(a46.cam.position) > 5.6;
      me(f, I, [U.x, 0, U.z], [0, U.a, 0], B ? q : 0);
      for (let V = 0; V < l; V++) {
        let G = 0.62 + V * A * 0.76, H = B && G < C - 0.1, N = F * 0.16 * Math.sin(S * 2.4 + V * 0.45 + I) * Math.sin(Ie(G / C) * Math.PI) + (1 - F) * 0.02 * Math.sin(S * 60 + V) * m;
        me(d, I * l + V, [U.x + N, G, U.z + N * 0.6], [0, U.a + (V % 2 ? Math.PI / 2 : 0), 0], H ? A * h0(h, 1 + V * 0.02, 1.3 + V * 0.02) : 0);
      }
    }), v && h > 2.3 && !L && (b -= v) < 0) {
      b = 0.09;
      let U = Math.random() * j0, I = 6 * Math.sqrt(Math.random());
      t.estilhaca(a46.mundo(Math.sin(U) * I, C - 0.2, i + Math.cos(U) * I, p), 1, ["#5a6276", "#8a94a6"], { f: 0.3, g: 7, t: 0.05, d: 1, cima: 0 });
    }
  } };
}
var zn = "#ff7a1a", Qr = "#ffc65a", gc = "#fff0d0", Wc = [zn, Qr, gc];
function x_(a46, e, t = 1) {
  let o = e[0] - a46[0], r = e[1] - a46[1], n = Math.abs(o), s = Math.abs(r), i = Math.min(n, s), c = Math.max(n, s) - i, l = 0.2 + 0.6 * f0(t), A = Math.sign(o), p = Math.sign(r), u = [a46], d = (M, R) => u.push([u.at(-1)[0] + M, u.at(-1)[1] + R]), f = (M) => n > s ? d(A * M, 0) : d(0, p * M), x = f0(t + 5) < 0.5 || i < 0.6 ? [i] : [i * 0.4, i * 0.6];
  return f(c * l * (x[1] ? 0.6 : 1)), d(A * x[0], p * x[0]), x[1] && (f(c * l * 0.4), d(A * x[1], p * x[1])), f(c * (1 - l)), u.filter((M, R) => !R || Math.hypot(M[0] - u[R - 1][0], M[1] - u[R - 1][1]) > 1e-3);
}
function e4(a46, e, t, o = 1, { de: r = 0, ate: n = j0 } = {}) {
  let s = [];
  for (let i = 0; i < e; i++) {
    let c = r + (i + 0.5 + 0.5 * (f0(i * 3 + o) - 0.5)) / e * (n - r), l = t * (0.68 + 0.4 * f0(i * 7 + o)), A = x_([a46[0] + Math.sin(c) * 0.42, a46[1] + Math.cos(c) * 0.42], [a46[0] + Math.sin(c) * l, a46[1] + Math.cos(c) * l], i * 5 + o);
    s.push({ pts: A, larg: 1 });
    let p = 0;
    for (let u = 1; u < A.length; u++) {
      let [d, f] = [A[u - 1], A[u]], x = Math.hypot(f[0] - d[0], f[1] - d[1]);
      if (x > 0.9) {
        let M = 0.35 + 0.4 * f0(i + u * 9 + o), R = [(f[0] - d[0]) / x, (f[1] - d[1]) / x], _ = f0(i * 2 + u + o) < 0.5 ? 1 : -1, E = [(R[0] - _ * R[1]) * Math.SQRT1_2, (R[1] + _ * R[0]) * Math.SQRT1_2], g = 0.35 + 0.6 * f0(i + u + o * 3), m = [d[0] + R[0] * x * M, d[1] + R[1] * x * M], b = [m[0] + E[0] * g, m[1] + E[1] * g];
        s.push({ pts: [m, b, [b[0] + R[0] * g * 0.7, b[1] + R[1] * g * 0.7]], de: p + x * M, larg: 0.62 });
      }
      p += x;
    }
  }
  return s;
}
var pe0 = "attribute float anda;attribute float lado;varying float vA,vL;void main(){vA=anda;vL=lado;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", ue0 = `uniform vec3 uCor,uClaro;uniform float uFrente,uCauda,uForca,uT;varying float vA,vL;void main(){float x=uFrente-vA,on=step(0.,x),l=abs(vL),cab=on*exp(-x*2.6),fica=uCauda>0.?exp(-x/uCauda):1.;
  float fio=1.-smoothstep(.2,.34,l),halo=pow(1.-l,2.)*.5,pulsa=.8+.2*sin(vA*5.-uT*11.);gl_FragColor=vec4(mix(uCor,uClaro,clamp(fio*.12+cab*.7,0.,1.)),(fio*(.72+.5*cab)+halo*(.55+cab))*fica*on*pulsa*uForca);
  #include <colorspace_fragment>
}`, de0 = `uniform float uFrente,uSulco;varying float vA,vL;void main(){gl_FragColor=vec4(.028,.017,.014,step(0.,uFrente-vA)*(1.-smoothstep(.42,.52,abs(vL)))*uSulco);
#include <colorspace_fragment>
}`;
function Np(a46, e, { larg: t = 0.13, onde: o = a46.base, cor: r = zn, y: n = 0.035 } = {}) {
  let s = [], i = [], c = [], l = [], A = 0;
  for (let { pts: f, de: x = 0, larg: M = 1 } of e) {
    let R = x, _ = t * M, E = s.length / 3;
    f.forEach((g, m) => {
      let b = f[m - 1], h = f[m + 1], v = b && [g[0] - b[0], g[1] - b[1]], S = h && [h[0] - g[0], h[1] - g[1]], L = v && Math.hypot(...v), T = S && Math.hypot(...S);
      v && (R += L);
      let q = [(v ? v[0] / L : 0) + (S ? S[0] / T : 0), (v ? v[1] / L : 0) + (S ? S[1] / T : 0)], D = Math.hypot(...q) || 1, w = Math.min(1.5, v && S ? 2 / D : 1), C = q[1] / D * _ * w, z = -q[0] / D * _ * w;
      for (let P of [-1, 0, 1]) s.push(g[0] + C * P, 0, g[1] + z * P), i.push(R), c.push(P);
      if (m) {
        let P = E + m * 3;
        l.push(P - 3, P, P - 2, P - 2, P, P + 1, P - 2, P + 1, P - 1, P - 1, P + 1, P + 2);
      }
    });
    {
      let [g, m] = f.at(-1), b = _ * 0.62, h = s.length / 3;
      for (let [v, S] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) s.push(g + v * b, 1e-3, m + S * b), i.push(R), c.push(0.12);
      l.push(h, h + 1, h + 2, h, h + 2, h + 3);
    }
    A = Math.max(A, R);
  }
  let p = new ue();
  p.setAttribute("position", new Z0(s, 3)), p.setAttribute("anda", new Z0(i, 1)), p.setAttribute("lado", new Z0(c, 1)), p.setIndex(l);
  let u = { uCor: { value: new W0(r) }, uClaro: { value: new W0(gc) }, uFrente: { value: 0 }, uCauda: { value: 0 }, uForca: { value: 1 }, uT: { value: 0 }, uSulco: { value: 0.7 } }, d = (f, x, M, R) => {
    let _ = new k0(p, new Wa({ uniforms: u, vertexShader: pe0, fragmentShader: f, transparent: true, depthWrite: false, side: Tt, forceSinglePass: true, blending: x }));
    return _.position.y = R, _.renderOrder = M, _.frustumCulled = false, _.userData.proprio = true, o.add(_), _;
  };
  return { u, longe: A, sulco: d(de0, es, 1, n - 6e-3), luz: d(ue0, Wr, 3, n) };
}
var HO = { mao: /^LeftHand/, pulso: /^LeftForeArm/, braco: /^LeftArm$/, ombro: /^(LeftOmbreira|LeftShoulder)$/, peito: /^Spine[12]?$/, cabeca: /^(Neck|Head)/ };
function NO(a46, e = Object.keys(HO), t = 0) {
  let o = {}, r = {}, n = true;
  for (let s of e) {
    let i = ga(a46.lume), c = { value: t };
    i.uBanho.value = 0, r[s] = { u: i, uLiga: c, r: a46.replica({ u: i, ossos: HO[s], traco: false, sombra: false }) }, o[s] = t;
    for (let { material: l } of r[s].r.malhas) {
      let A = l.onBeforeCompile, p = l.customProgramCacheKey;
      Object.assign(l, { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }), l.onBeforeCompile = (u, d) => {
        A.call(l, u, d), u.uniforms.uLiga = c, u.fragmentShader = u.fragmentShader.replace("#include <common>", `#include <common>
uniform float uLiga;`).replace("vec3 lume=", "vec3 lume=(.02+uLiga)*");
      }, l.customProgramCacheKey = () => p.call(l) + "|liga";
    }
  }
  return { luz: o, volta() {
    n = false;
  }, passo(s = 0) {
    for (let i in r) {
      let c = Math.max(0, o[i]), { u: l, uLiga: A, r: p } = r[i];
      A.value = Math.min(1, c) + 0.3 * Math.max(0, c - 1), l.uBanho.value = i === "cabeca" ? 0 : i === "peito" ? 0.3 * s * c : Math.max(0, c - 1) * 0.16 + s * c, p.raiz.visible = n;
    }
  } };
}
var he0 = { olhoE: ["Head", 0.036, 0.112, 0.12], olhoD: ["Head", -0.036, 0.112, 0.12], ombro: ["LeftShoulder", 0.3, -0.05, 0.14], pulso: ["LeftForeArm", 0.2, 0, 0.07], peito: ["Spine2", 0, 0.02, 0.17] }, GO = new Re(), fe0 = d0(0, 1, 0);
function pA(a46, e, t = d0()) {
  let [o, r, n, s] = he0[e], i = d0(r, n, s);
  return a46.osso(o, t), GO.copy(a46.sk.W[o]), i.applyQuaternion(GO).applyAxisAngle(fe0, a46.raiz.rotation.y), t.add(i);
}
function M_(a46 = 24) {
  let e = [0, 0.1, 0.2, 0.32, 0.46, 0.64, 0.82, 1], t = [], o = [], r = [];
  e.forEach((s, i) => {
    for (let c = 0; c < a46; c++) {
      let l = c / a46 * j0, A = (1 - s) ** 4;
      if (t.push(Math.cos(l) * s, Math.sin(l) * s, 0), o.push(A, A, A), i) {
        let p = (c + 1) % a46, u = (i - 1) * a46, d = i * a46;
        r.push(u + c, d + c, d + p, u + c, d + p, u + p);
      }
    }
  });
  let n = new ue();
  return n.setAttribute("position", new Z0(t, 3)), n.setAttribute("color", new Z0(o, 3)), n.setIndex(r), n;
}
function Qf(a46, e, t = zn) {
  let o = a46.lut.b, r = {}, n = {};
  for (let s of e) r[s] = 0, n[s] = a46.veu(M_(), t, { op: 0.9, onde: a46.raiz, vertexColors: true, ordem: 6 });
  return { h: r, passo() {
    for (let s in n) {
      let i = n[s];
      i.visible = r[s] > 4e-3, i.visible && (pA(o, s, i.position), i.position.lerp(a46.cam.position, 0.012), i.quaternion.copy(a46.cam.quaternion), i.scale.setScalar(r[s]));
    }
  } };
}
var X5 = (a46, e) => e.y > 0.45 ? "#8e94a4" : e.y > -0.3 ? "#5e6370" : "#434650", v_ = (a46, e) => e.y > 0.45 ? "#b98549" : e.y > -0.3 ? "#8a5833" : "#5f4029", WO = (a46, e) => e.y > 0.5 ? "#a39a92" : e.y > -0.3 ? "#7c747a" : "#5d565e", R_ = [() => N0(Y(new Kt(0.2, 0.2, 0.09, 12), X5), Array.from({ length: 8 }, (a46, e) => Y(Fe(0.1, 0.09, 0.11, 0.015, e), X5, { gira: [0, e * 45, 0], em: [Math.sin(e / 8 * j0) * 0.23, 0, Math.cos(e / 8 * j0) * 0.23] })), Y(new Kt(0.07, 0.07, 0.12, 8), zn, { aceso: 1 })), () => N0(Y(Fe(0.56, 0.05, 0.4, 0.02, 3, 0.02), v_), [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a46, e]) => Y(new Ma(0.032), X5, { em: [a46 * 0.22, 0.03, e * 0.14] })), Y(Fe(0.34, 0.02, 0.035, 5e-3, 2), zn, { em: [0, 0.028, 0], aceso: 1 })), () => N0([-1, 1].map((a46) => Y(Fe(0.9, 0.04, 0.2, 0.012, 4), X5, { em: [0, a46 * 0.1, 0] })), Y(Fe(0.9, 0.18, 0.05, 0.012, 5), v_)), () => N0(Y(new Kt(0.065, 0.065, 0.62, 8).rotateZ(Math.PI / 2), v_), [-1, 1].map((a46) => Y(new Kt(0.095, 0.095, 0.07, 8).rotateZ(Math.PI / 2), X5, { em: [a46 * 0.3, 0, 0] })))], S_ = (a46 = 1) => N0(Y(we(Array.from({ length: 7 }, (e, t) => {
  let o = (t + 0.6 * f0(t + a46 * 9)) / 7 * j0, r = 0.42 + 0.16 * f0(t * 3 + a46);
  return [[Math.sin(o) * r, 0.09, Math.cos(o) * r], [Math.sin(o) * r * 0.82, -0.12, Math.cos(o) * r * 0.82]];
}).flat()), WO), Y(ht(0.2, a46 + 2, [1.2, 0.8, 1], 10), WO, { em: [0, -0.16, 0] }), [[0.52, -0.02, 0.13, 0], [0.26, 0.17, -0.04, 58], [0.3, -0.1, -0.15, 0], [0.05, 0.25, -0.17, 0]].map(([e, t, o, r], n) => Y(Fe(e, 0.022, n > 2 ? 0.05 : 0.03, 4e-3, n), n % 2 ? Qr : zn, { gira: [0, r, 0], em: [t, 0.098, o], aceso: 1 })), Y(ht(0.13, a46 + 6, [1.3, 0.8, 1.1], 8), zn, { em: [0.04, -0.27, 0.02], aceso: 1 }));
