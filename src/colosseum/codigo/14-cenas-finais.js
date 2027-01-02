var Me = (a46 = 0, e = 0, t = 0) => new s0(a46, e, t);
var A0 = { golpe: "#ff9a2e", forte: "#ffc53d", claro: "#fff1b8", energia: "#46e4ff", gelo: "#c9f6ff", poeira: "#a8957f", argila: "#e0733a", rocha: "#5d5753", acido: "#b9cc34", bile: "#e6f27c", lodo: "#66771d", vapor: "#f3e2c2", ambar: "#ffb648", brasa: "#ff8a2a", prata: "#e9edf4", carmesim: "#e0303c", sangue: "#8f1822", aco: "#7fb2ea", eter: "#a94cff", magenta: "#ff52e0", abismo: "#3b2466", nucleo: "#48e6ec", cobalto: "#2f6bff", raio: "#a9d4ff", negro: "#070b1c" }, Gt = (a46) => new it({ transparent: true, depthWrite: false, side: Tt, forceSinglePass: true, blending: Wr, fog: false, ...a46 }), Sa = (a46) => Gt({ blending: es, ...a46 });
function mI(a46, e, t) {
  let o = [], r = new Re(), n = new qe(), s = Me(), i = new W0(), c = Me(0, 1, 0);
  function l(t0, R0, v0) {
    let S0 = new xt(t0, v0, R0), E0 = Array.from({ length: R0 }, () => ({ p: Me(), v: Me(), eixo: Me(), vida: 0, d: 1, g: 0, t: 0, a: 0, w: 0, alonga: 1 }));
    S0.frustumCulled = false, S0.renderOrder = 5, n.makeScale(0, 0, 0);
    for (let V0 = 0; V0 < R0; V0++) S0.setMatrixAt(V0, n), S0.setColorAt(V0, i);
    a46.add(S0);
    let z0 = 0;
    return { lista: E0, get ultimo() {
      return E0[z0];
    }, solta(V0, G0, I0, { f: oe = 4, g: Ee = 7, d: fe = 0.5, t: At = 0.12, dir: dt = null, cima: m0 = 0.5, alonga: O0 = 0, raio: se = 0.12, firme: te = 0.55 } = {}) {
      for (let ae = 0; ae < G0; ae++) {
        let $e = z0 = (z0 + 1) % R0, at = E0[$e];
        at.v.set(Math.random() - 0.5, Math.random() - 0.5 + m0 * 0.5, Math.random() - 0.5).normalize(), dt && at.v.lerp(dt, te).normalize(), at.v.multiplyScalar(oe * (0.35 + Math.random())), at.p.copy(V0).add(Me(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(se * 2)), at.eixo.randomDirection(), at.a = Math.random() * 6, at.w = (Math.random() - 0.5) * 22, at.vida = at.d = fe * (0.55 + Math.random() * 0.9), at.g = Ee, at.t = At * (0.45 + Math.random() * 1.1), at.alonga = O0, S0.setColorAt($e, i.set(I0[Math.floor(Math.random() * I0.length)])), S0.instanceColor.needsUpdate = true;
      }
    }, passo(V0) {
      let G0 = false;
      E0.forEach((I0, oe) => {
        if (I0.vida <= 0) return;
        G0 = true, I0.vida -= V0, I0.v.y -= I0.g * V0, I0.v.multiplyScalar(1 - 1.6 * V0), I0.p.addScaledVector(I0.v, V0), I0.p.y < 0.03 && (I0.p.y = 0.03, I0.v.multiplyScalar(0.6), I0.v.y = Math.abs(I0.v.y) * 0.4, I0.w *= 0.7), I0.a += I0.w * V0;
        let Ee = Math.max(0, I0.vida / I0.d), fe = I0.t * Math.min(1, Ee * 2.2);
        I0.alonga ? (r.setFromUnitVectors(c, s.copy(I0.v).normalize()), s.set(fe * 0.5, fe * (1 + I0.alonga), 1)) : (r.setFromAxisAngle(I0.eixo, I0.a), s.set(fe, fe * 1.5, fe)), S0.setMatrixAt(oe, n.compose(I0.p, r, s));
      }), G0 && (S0.instanceMatrix.needsUpdate = true);
    } };
  }
  let A = new ue().setAttribute("position", new Z0([0, 1, 0, 0.3, -0.25, 0, -0.22, -0.55, 0], 3)), p = (t0 = {}) => new it({ side: Tt, forceSinglePass: true, transparent: true, opacity: 0.95, depthWrite: false, fog: false, ...t0 }), u = (t0, R0 = [1.12, 0.8, 0.58]) => {
    t0.index && (t0 = t0.toNonIndexed());
    let v0 = t0.attributes.position, S0 = new Float32Array(v0.count * 3), E0 = Me(), z0 = Me(), V0 = Me();
    for (let G0 = 0; G0 < v0.count; G0 += 3) {
      E0.fromBufferAttribute(v0, G0), z0.fromBufferAttribute(v0, G0 + 1).sub(E0), V0.fromBufferAttribute(v0, G0 + 2).sub(E0);
      let I0 = z0.cross(V0).normalize().y, oe = R0[I0 > 0.3 ? 0 : I0 > -0.4 ? 1 : 2] * (0.93 + G0 % 9 * 0.018);
      S0.fill(oe, G0 * 3, G0 * 3 + 9);
    }
    return t0.setAttribute("color", new et(S0, 3)), t0;
  }, d = l(A, 320, p()), f = l(u(new Us(0.8, 0)), 110, p({ vertexColors: true, opacity: 1, depthWrite: true })), x = l(new _o(0.34, 1), 90, p()), M = l(u(new Ma(1, 0), [1.5, 0.95, 0.6]), 90, p({ vertexColors: true, opacity: 1, depthWrite: true })), R = d.solta, _ = (() => {
    let t0 = new ue(), R0 = [[0, -0.9, 0], [0.5, 0, 0.16], [0, 0.1, -0.08], [-0.5, 0, 0.16], [0.16, 0.95, 0.1], [-0.16, 0.95, 0.1]], v0 = [[0, 1, 2], [0, 2, 3], [2, 1, 4], [2, 4, 5], [2, 5, 3]], S0 = [], E0 = [];
    return v0.forEach((z0, V0) => {
      for (let G0 of z0) {
        S0.push(...R0[G0]);
        let I0 = [1, 0.82, 1.12, 1, 0.8][V0] * (G0 === 0 ? 0.6 : 1);
        E0.push(I0, I0, I0);
      }
    }), t0.setAttribute("position", new Z0(S0, 3)), t0.setAttribute("color", new Z0(E0, 3)), t0;
  })(), E = ["#e0303c", "#c41f2e", "#ff5a4a", "#f7e9e4", "#ffd3cb"], g = l(_, 240, p({ vertexColors: true, opacity: 1, depthWrite: true })), m = (t0, R0, v0 = {}) => g.solta(t0, R0, v0.cores || E, { f: 2.2, g: 1.3, d: 1.2, t: 0.075, cima: 0.6, raio: 0.15, ...v0 }), b = 150, h = new vo(1, 0);
  {
    let t0 = h.attributes.position, R0 = new Float32Array(t0.count * 3), v0 = Me(), S0 = Me(), E0 = Me(), z0 = new W0("#fff6e2"), V0 = new W0("#e9c894"), G0 = new W0("#f0a24a");
    for (let I0 = 0; I0 < t0.count; I0++) t0.setY(I0, t0.getY(I0) * 0.84);
    for (let I0 = 0; I0 < t0.count; I0 += 3) {
      v0.fromBufferAttribute(t0, I0), S0.fromBufferAttribute(t0, I0 + 1).sub(v0), E0.fromBufferAttribute(t0, I0 + 2).sub(v0);
      let oe = S0.cross(E0).normalize().y;
      i.copy(oe > 0.25 ? z0 : oe > -0.35 ? V0 : G0);
      for (let Ee = 0; Ee < 3; Ee++) i.toArray(R0, (I0 + Ee) * 3);
    }
    h.setAttribute("color", new et(R0, 3));
  }
  let v = new xt(h, new it({ vertexColors: true, transparent: true, opacity: 0.86, fog: false }), b), S = new xt(h, new it({ color: "#4a3524", side: Pt, transparent: true, opacity: 0.7, fog: false }), b);
  v.frustumCulled = S.frustumCulled = false, v.renderOrder = 3, S.renderOrder = 2;
  let L = Array.from({ length: b }, () => ({ p: Me(), v: Me(), eixo: Me(), vida: 0, d: 1, r: 1, a: 0, w: 0, sobe: 0, atrito: 2 }));
  n.makeScale(0, 0, 0);
  for (let t0 = 0; t0 < b; t0++) v.setMatrixAt(t0, n), S.setMatrixAt(t0, n), v.setColorAt(t0, i.set("#fff"));
  a46.add(v, S);
  let T = 0;
  function q(t0, R0, v0, { f: S0 = 1.2, r: E0 = 0.12, d: z0 = 0.9, abre: V0 = 0.35, sobe: G0 = 0.9, atrito: I0 = 1.8, quente: oe = 0, raio: Ee = 0.02, cor: fe = null } = {}) {
    for (let At = 0; At < v0; At++) {
      let dt = T = (T + 1) % b, m0 = L[dt];
      m0.v.randomDirection().multiplyScalar(V0).add(R0).multiplyScalar(S0 * (0.55 + Math.random() * 0.7)), m0.p.randomDirection().multiplyScalar(Ee * Math.random()).add(t0), m0.eixo.randomDirection(), m0.a = Math.random() * 6, m0.w = (Math.random() - 0.5) * 3, m0.vida = m0.d = z0 * (0.7 + Math.random() * 0.6), m0.r = E0 * (0.6 + Math.random() * 0.8), m0.sobe = G0, m0.atrito = I0, fe ? i.set(fe[Math.floor(Math.random() * fe.length)]) : i.set("#ffffff").lerp(D, oe * (0.5 + Math.random() * 0.5)), v.setColorAt(dt, i), v.instanceColor.needsUpdate = true;
    }
  }
  let D = new W0("#ffa63c");
  function w(t0) {
    let R0 = false;
    L.forEach((v0, S0) => {
      if (v0.vida <= 0) return;
      R0 = true, v0.vida -= t0, v0.v.multiplyScalar(Math.exp(-v0.atrito * t0)), v0.v.y += v0.sobe * t0, v0.p.addScaledVector(v0.v, t0), v0.p.y < v0.r * 0.5 && (v0.p.y = v0.r * 0.5, v0.v.y = Math.abs(v0.v.y) * 0.3), v0.a += v0.w * t0;
      let E0 = 1 - Math.max(0, v0.vida / v0.d), z0 = v0.vida <= 0 ? 0 : v0.r * Math.min(1, 0.35 + E0 * 3.2) * (E0 < 0.55 ? 1 + E0 * 0.7 : 1.385 * Math.sqrt(Math.max(0, 1 - (E0 - 0.55) / 0.45)));
      r.setFromAxisAngle(v0.eixo, v0.a), v.setMatrixAt(S0, n.compose(v0.p, r, s.setScalar(z0))), S.setMatrixAt(S0, n.compose(v0.p, r, s.setScalar(z0 ? z0 + 0.012 : 0)));
    }), R0 && (v.instanceMatrix.needsUpdate = S.instanceMatrix.needsUpdate = true);
  }
  let C = (t0) => [...t.properties.get(t0).programs?.values() ?? []].some((R0) => R0.usedTimes < 2), z = (t0) => {
    a46.remove(t0), t0.traverse((R0) => {
      R0.material && !C(R0.material) && R0.material.dispose(), R0.isInstancedMesh && R0.dispose(), R0.userData.proprio && R0.geometry.dispose();
    });
  }, P = (t0, R0, v0, S0) => (a46.add(t0), o.push({ o: t0, t: 0, dur: R0, anda: v0, fim: S0 }), v0(0, 0), t0), F = new no(0.86, 1, 6, 1), U = new no(0.95, 1, 6, 1), I = new on(1, 6), B = new no(0.8, 1, 8, 1), V = new no(0.965, 1, 40, 1), G = (t0, R0, v0, S0) => {
    let E0 = S0 ? 1 - S0 / Math.max(S0 * 2, R0.distanceTo(e.position)) : 1;
    t0.position.lerpVectors(e.position, R0, E0), t0.scale.setScalar(v0 * E0);
  };
  function H(t0, R0, v0, S0, E0 = 0.3, { chao: z0 = false, lados: V0 = 6, fino: G0 = false, perto: I0 = 0 } = {}) {
    let oe = new k0(V0 === 40 ? V : G0 ? U : V0 === 8 ? B : F, Gt({ color: R0 }));
    oe.position.copy(t0), oe.renderOrder = 4;
    let Ee = Math.random(), fe = t0.clone();
    return z0 && (oe.rotation.x = -Math.PI / 2, oe.position.y = 0.05), P(oe, E0, (At) => {
      let dt = 1 - (1 - At) ** 3;
      I0 ? G(oe, fe, v0 + (S0 - v0) * dt, I0) : oe.scale.setScalar(v0 + (S0 - v0) * dt), oe.material.opacity = (1 - At) ** 1.4, z0 ? oe.rotation.z = Ee + At * 0.5 : (oe.quaternion.copy(e.quaternion), oe.rotateZ(Ee + At * 0.6));
    });
  }
  let N = (t0, R0) => {
    let v0 = new xn();
    for (let S0 = 0; S0 < t0 * 2; S0++) {
      let E0 = S0 % 2 ? R0 * (0.8 + Math.random() * 0.4) : 0.62 + Math.random() * 0.38, z0 = S0 * Math.PI / t0;
      v0[S0 ? "lineTo" : "moveTo"](Math.cos(z0) * E0, Math.sin(z0) * E0);
    }
    return new Sc(v0);
  }, k = [N(7, 0.26), N(9, 0.3), N(8, 0.22)];
  function K(t0, R0, v0, S0, E0, z0 = false) {
    let V0 = new k0(z0 ? Bt : st, Gt({ color: R0 })), G0 = Math.random() * 0.6 - 0.3;
    V0.position.copy(t0), V0.renderOrder = 5, P(V0, E0, (I0) => {
      V0.quaternion.copy(e.quaternion), V0.rotateZ(G0 + I0 * 0.8), V0.scale.setScalar(v0 + (S0 - v0) * (1 - (1 - I0) ** 3)), V0.material.opacity = (1 - I0) ** 1.3;
    });
  }
  function W(t0, R0, v0, S0 = 0) {
    let E0 = new Te(), z0 = k[Math.floor(Math.random() * 3)], V0 = new k0(z0, Gt({ color: R0 })), G0 = new k0(z0, Gt({ color: A0.claro }));
    G0.scale.setScalar(0.6), G0.rotation.z = 0.3, G0.position.z = 0.02, E0.add(V0, G0), E0.position.copy(t0), V0.renderOrder = G0.renderOrder = 6;
    let I0 = Math.random() * 6, oe = t0.clone();
    P(E0, 0.17, (Ee) => {
      E0.quaternion.copy(e.quaternion), E0.rotateZ(I0), G(E0, oe, v0 * (0.55 + 0.65 * Math.sqrt(Ee)), S0), V0.material.opacity = 1 - Ee * Ee, G0.material.opacity = 1 - Ee;
    });
  }
  let $ = (t0, R0, v0 = "#ff7420", S0 = "#ffe48c", { dentes: E0 = 0, fora: z0 = null } = {}) => {
    let G0 = [], I0 = [], oe = [], Ee = new W0(v0), fe = new W0(S0), At = z0 && new W0(z0);
    for (let m0 = 0; m0 <= 26; m0++) {
      let O0 = m0 / 26, se = O0 * t0, te = R0 * Math.sin(Math.PI * Math.min(1, O0 * 0.93 + 0.04)) ** 0.8 * (E0 && m0 % 2 ? 1 - E0 : 1);
      i.copy(Ee).lerp(fe, O0 ** 1.8);
      for (let [ae, $e] of [[E0 && m0 % 2 ? 1 + R0 * E0 * 0.32 : 1, 0.95], [1 - te * 0.35, At ? 0.95 : 0.55], [1 - te, 0.03]]) {
        let at = At && $e === 0.95 && ae >= 1 ? At : i;
        G0.push(Math.cos(se) * ae, 0, -Math.sin(se) * ae), I0.push(at.r, at.g, at.b, Math.min(1, $e * 1.15) * O0 ** 0.75);
      }
      if (m0) for (let ae of [0, 1]) {
        let $e = m0 * 3 + ae;
        oe.push($e - 3, $e, $e - 2, $e, $e + 1, $e - 2);
      }
    }
    let dt = new ue();
    return dt.setAttribute("position", new Z0(G0, 3)), dt.setAttribute("color", new Z0(I0, 4)), dt.setIndex(oe), dt;
  }, X = {
 garrasRubras: [$(2.52,.105,"#100001","#ff0f18",{fora:"#090000"}),$(2.17,.037,"#030001","#c6000c",{fora:"#f1080d"})],
 golpeRubro: [$(2.6,.33,"#080000","#d3000c",{fora:"#050001"}),$(2.21,.088,"#330002","#ff1319",{fora:"#a50009"})],
 tigreB: [$(2.85, 0.3, "#ffc65a", "#ffffff", { fora: "#fff3cf" }), $(2.45, 0.05, "#ffc65a", "#ffe2a0")], tigreN: [$(2.9, 0.42, "#0b0b10", "#3a0a12", { dentes: 0.35, fora: "#d62839" }), $(2.45, 0.09, "#d62839", "#ff6a72")],
 fogo: [$(2.6, 0.36), $(2.2, 0.09)], pedra: [$(2.4, 0.52, "#5a5048", "#ff9a5c"), $(2.1, 0.16, "#6b625c", "#d8b79c")], acido: [$(2.8, 0.44, "#55661a", A0.bile, { dentes: 0.5 }), $(2.4, 0.14, "#55661a", A0.bile, { dentes: 0.6 })], aco: [$(2.5, 0.3, "#c8702a", "#fff0cf"), $(2.2, 0.07, "#4f78a8", "#dcecff")], lamina: [$(2.9, 0.17, "#a9adba", "#ffffff", { fora: A0.carmesim }), $(2.5, 0.035, A0.sangue, A0.carmesim)], flor: [$(2.9, 0.15, "#8f1822", "#fff1ec", { fora: "#ff4a3a" }), $(2.5, 0.035, A0.sangue, "#ff8a76")], eter: [$(2.75, 0.2, "#6a1fd0", "#eafdff", { dentes: 0.55, fora: A0.magenta }), $(2.4, 0.06, "#8a2ce0", A0.nucleo, { dentes: 0.5 })], trovao: [$(2.5, 0.36, "#0a1030", "#3f7dff", { dentes: 0.62, fora: "#cfe6ff" }), $(2.2, 0.1, "#1a2c86", "#a9d4ff", { dentes: 0.5 })], sombra: [$(2.7, 0.4, "#0a0714", "#3d1f78", { dentes: 0.42, fora: "#c78bff" }), $(2.35, 0.09, "#4a1f96", "#e4d2ff", { dentes: 0.4 })], vapor: [$(2.6, 0.34, "#d9863a", "#fff2d6"), $(2.2, 0.09, "#b9ada0", "#fff6e2")], tempo: [$(2.5, 0.4, "#5d5562", "#ffd98a", { fora: "#ffb23a" }), $(2.2, 0.1, "#8f8a9c", "#ece8f0")], codigo: null, titan: null, fase: null, geada: [$(2.6, 0.3, "#3b7fb0", "#eafaff", { dentes: 0.5, fora: "#ffffff" }), $(2.25, 0.06, "#6fbfe4", "#ffffff", { dentes: 0.4 })], vazio: [$(2.6, 0.26, "#0b0a12", "#dfe6f0", { fora: "#ffffff" }), $(2.3, 0.035, "#7a120c", "#ff3a2a")], areia: [$(2.6, 0.36, "#9a6a2e", "#ffe6a6", { dentes: 0.45, fora: "#fff3cf" }), $(2.35, 0.07, "#178f86", "#9ffcf0")], palha: null }, J = {}, n0 = () => {
    let t0 = He.tinta;
    return J[t0("#ff7a1e")] ??= [$(2.65, 0.46, t0("#a81c06"), t0("#ffc53a"), { dentes: 0.55, fora: t0("#fff0b0") }), $(2.3, 0.13, t0("#ff5a14"), t0("#fff0b0"), { dentes: 0.55 })];
  }, g0 = {}, a0 = () => {
    let t0 = He.tinta;
    return g0[t0("#ff7a1e")] ??= [$(2.6, 0.34, t0("#4a1a0c"), t0("#ff9a3a"), { dentes: 0.62, fora: t0("#ffe08a") }), $(2.2, 0.08, "#1a1216", t0("#ff6a14"), { dentes: 0.7 })];
  }, p0 = {}, Q = () => {
    let t0 = He.tinta;
    return p0[t0("#ff7a1e")] ??= [$(2.5, 0.27, "#2a2422", t0("#ff9a3a"), { fora: t0("#ffe2a6") }), $(2.2, 0.05, t0("#ff5a14"), t0("#fff0d0"))];
  }, r0 = {}, o0 = () => {
    let t0 = He.tinta;
    return r0[t0("#ff7a1e")] ??= [$(2.35, 0.5, "#3a3330", t0("#ff9a3a"), { fora: t0("#ffe2a6") }), $(2.05, 0.13, "#5d5753", t0("#ffc65a"), { dentes: 0.35 })];
  };
  function c0(t0, { incl: R0, de: v0, ate: S0, raio: E0, alto: z0, dobro: V0 }, G0, I0 = "fogo") {
    for (let oe of V0 ? [1, -1] : [1]) {
      let [Ee, fe] = I0 === "chamas" ? n0() : I0 === "palha" ? a0() : I0 === "codigo" ? Q() : I0 === "titan" ? o0() : I0 === "fase" ? He.luasDaFase() : I0 === "eclipse" ? He.luasDoEclipse() : hA.has(I0) ? He.luasDoTrio(I0) : X[I0], At = new Te(), dt = new Te(), m0 = new k0(Ee, Sa({ vertexColors: true })), O0 = new k0(fe, Sa({ vertexColors: true })), se = Math.sign(S0 - v0) * oe, te = v0 * oe, ae = S0 * oe;
      m0.scale.set(1, 1, se), O0.scale.set(1.16, 1, 1.16 * se), m0.renderOrder = O0.renderOrder = 4, dt.add(m0, O0), dt.rotation.x = R0 * oe, At.add(dt);
      let $e = I0 === "flor", at = Me();
      P(At, (G0 ? 0.42 : 0.32) * (I0 === "garrasRubras"?.66:I0==="golpeRubro"?.84:I0 === "lamina" || $e ? 0.8 : 1), (Ke, Ce) => {
        let Qe = 1 - (1 - Math.min(1, Ke * 1.7)) ** 3, ut = te + (ae - te) * Qe;
        if (At.position.set(t0.p.x, t0.p.y + z0, t0.p.z), At.rotation.y = t0.dir - Math.PI / 2, m0.rotation.y = ut - 2.6 * se, O0.rotation.y = ut - 2.45 * se, At.scale.setScalar(E0 * (G0 ? 1.12 : 1) * (0.92 + 0.12 * Qe)), m0.material.opacity = O0.material.opacity = 1 - Math.max(0, (Ke - 0.35) / 0.65) ** 1.3, $e && Ce && Ke < 0.55) {
          At.updateMatrixWorld(true);
          let gt = ut;
          at.set(Math.cos(gt) * 0.95, 0, -Math.sin(gt) * 0.95), dt.localToWorld(at), m(at, 2, { f: 1.5, raio: 0.12, d: 0.9 });
        }
      });
    }
  }
  let l0 = (() => {
    let R0 = [], v0 = [], S0 = new W0("#ff8468"), E0 = new W0("#d3142a"), z0 = new W0("#2e0510"), V0 = (oe, Ee) => {
      let fe = oe / 5;
      return [Ee * 0.3 * Math.sin(Math.PI * Math.min(1, fe * 0.86 + 0.1)) ** 0.8 * (oe === 5 ? 0 : 1), fe, 0.34 * fe * fe - (Ee ? 0 : 0.07 * Math.sin(Math.PI * fe))];
    }, G0 = (oe, Ee) => new W0().copy(z0).lerp(E0, Math.min(1, oe / 5 * 1.35)).lerp(S0, Ee ? 0.7 * (oe / 5) ** 2 : oe === 5 ? 0.85 : 0).multiplyScalar(Ee ? 1 : 0.6);
    for (let oe = 0; oe < 5; oe++) for (let Ee of [-1, 1]) for (let [fe, At] of [[[oe, Ee], [oe, 0]], [[oe + 1, 0], [oe + 1, Ee]]]) {
      let dt = fe[0] === oe ? [[oe, 0], [oe, Ee], [oe + 1, Ee]] : [[oe, 0], [oe + 1, Ee], [oe + 1, 0]];
      for (let [m0, O0] of dt) {
        R0.push(...V0(m0, O0));
        let se = G0(m0, O0);
        v0.push(se.r, se.g, se.b);
      }
    }
    let I0 = new ue();
    return I0.setAttribute("position", new Z0(R0, 3)), I0.setAttribute("color", new Z0(v0, 3)), I0;
  })();
  function y0(t0, R0, v0, { deBruco: S0 }) {
    let E0 = [[10, 1, 1.2, "#cfb4b8"], [8, 0.84, 0.86, "#ffffff"], [6, 0.6, 0.42, "#fff0dc"]], z0 = 24, V0 = new xt(l0, Sa({ vertexColors: true, depthWrite: true }), z0), G0 = new xt(l0, Sa({ color: "#3a0710" }), z0), I0 = v0 + 0.42, oe = Me(), Ee = new aa(), fe = new aa();
    Ee.add(fe);
    let At = 0;
    for (let [m0, , , O0] of E0) for (let se = 0; se < m0; se++) V0.setColorAt(At++, i.set(O0));
    V0.frustumCulled = G0.frustumCulled = false, V0.renderOrder = 4, G0.renderOrder = 3;
    let dt = new Te();
    dt.add(G0, V0), dt.position.copy(t0), P(dt, I0, (m0) => {
      let O0 = m0 * I0, se = 1 - (1 - ze(O0 / v0)) ** 2.2, te = ze((O0 - v0) / 0.42), ae = R0 * (0.3 + 0.7 * se) * (1 + 0.45 * te), $e = 0;
      S0 ? dt.rotation.set(0, O0 * 0.5, 0) : (dt.quaternion.copy(e.quaternion), dt.rotateX(Math.PI / 2), dt.rotateY(O0 * 0.8)), E0.forEach(([at, Ke, Ce], Qe) => {
        for (let ut = 0; ut < at; ut++, $e++) Ee.rotation.set(0, (ut + Qe % 2 * 0.5) / at * Math.PI * 2, 0), fe.rotation.set(0.12 + (Ce + 0.12 * te) * se, 0, 0), fe.scale.set(ae * Ke, ae * Ke, ae * Ke), fe.position.set(0, 0, ae * 0.05), Ee.updateMatrixWorld(true), V0.setMatrixAt($e, fe.matrixWorld), fe.scale.set(ae * Ke * 1.12, ae * Ke * 1.04, ae * Ke), fe.position.z -= 0.012 * ae, Ee.updateMatrixWorld(true), G0.setMatrixAt($e, fe.matrixWorld);
      }), V0.instanceMatrix.needsUpdate = G0.instanceMatrix.needsUpdate = true, V0.material.opacity = 0.96 * (1 - te ** 1.4), G0.material.opacity = 0.9 * (1 - te) ** 2;
    });
  }
  class U0 {
    constructor(R0, v0, S0 = 16) {
      this.n = S0, this.h = [];
      let E0 = this.g = new ue(), z0 = [];
      E0.setAttribute("position", new et(new Float32Array(S0 * 6), 3));
      for (let V0 = 1; V0 < S0; V0++) z0.push(V0 * 2 - 2, V0 * 2 - 1, V0 * 2, V0 * 2, V0 * 2 - 1, V0 * 2 + 1);
      E0.setAttribute("color", new et(new Float32Array(S0 * 8), 4)), E0.setIndex(z0), this.tinge(R0, v0), this.m = new k0(E0, Sa({ vertexColors: true })), this.m.frustumCulled = false, this.m.visible = false, this.m.renderOrder = 4, a46.add(this.m);
    }
    tinge(R0, v0) {
      let S0 = this.n, E0 = this.g.attributes.color, z0 = new W0(R0), V0 = new W0(v0);
      for (let G0 = 0; G0 < S0; G0++) {
        let I0 = 1 - G0 / (S0 - 1);
        i.copy(z0).lerp(V0, I0 ** 3), E0.array.set([i.r, i.g, i.b, I0 ** 1.4 * 0.12, i.r, i.g, i.b, I0 ** 1.2 * 0.8], G0 * 8);
      }
      E0.needsUpdate = true;
    }
    passo(R0) {
      let v0 = this.h;
      if (R0 ? (v0.length && v0.unshift([v0[0][0].clone().lerp(R0[0], 0.5), v0[0][1].clone().lerp(R0[1], 0.5)]), v0.unshift(R0)) : v0.splice(-2), v0.length = Math.min(v0.length, this.n), this.m.visible = v0.length > 2, !this.m.visible) return;
      let S0 = this.g.attributes.position;
      for (let E0 = 0; E0 < this.n; E0++) {
        let [z0, V0] = v0[Math.min(E0, v0.length - 1)], G0 = Math.max(0, 1 - E0 / (v0.length - 1)) ** 0.6;
        S0.setXYZ(E0 * 2, V0.x + (z0.x - V0.x) * G0, V0.y + (z0.y - V0.y) * G0, V0.z + (z0.z - V0.z) * G0), S0.setXYZ(E0 * 2 + 1, V0.x, V0.y, V0.z);
      }
      S0.needsUpdate = true;
    }
  }
  let Y0 = 16, x0 = new it({ color: "#0c0e18", side: Pt, fog: false }), le = new Kt(0.1, 0.6, 1, 5, 1).toNonIndexed();
  le.computeVertexNormals();
  let he = Me(), ve = Me(), J0 = new Re();
  function Pe(t0, R0, v0, S0) {
    let { alcance: E0, abertura: z0 } = v0, V0 = Math.atan2(R0.x, R0.z), G0 = new Te(), I0 = 13, oe = 1.25;
    G0.position.copy(t0).setY(0), G0.rotation.y = V0;
    let Ee = [];
    for (let Ce = 1, Qe = 0; Ce < E0; Ce += 0.78, Qe++) {
      let ut = 2 + Math.round(Ce * z0 * 2 / 1.05);
      for (let gt = 0; gt < ut; gt++) {
        let je = ((gt + 0.5) / ut * 2 - 1) * z0 + (Math.random() - 0.5) * 0.12, qt = Ce + (Math.random() - 0.5) * 0.4, ua = 0.3 + Math.random() * 0.2 + qt / E0 * 0.2;
        Ee.push({ a: je, r: qt, s: ua, h: ua * (1.5 + Math.random() * 1.1), g: Math.random() * 6, t: qt / I0, i: 0.35 + Math.random() * 0.4 });
      }
    }
    let fe = new xt(le, new Er({ color: "#7d7c84", emissive: "#4a2210", emissiveIntensity: 0.12 }), Ee.length), At = new xt(le, x0.clone(), Ee.length);
    fe.frustumCulled = At.frustumCulled = false, fe.castShadow = true;
    let dt = [], m0 = [];
    for (let Ce = 0; Ce < 9; Ce++) {
      let Qe = (Ce / 8 * 2 - 1) * z0 * 0.95, ut = Qe, gt = 0.1;
      for (let je = 0; je < 9 && gt < E0; je++) {
        let qt = 0.17 * (1 - gt / E0) + 0.03, ua = dt.length / 3;
        dt.push(Math.sin(ut) * gt - Math.cos(ut) * qt, 0, Math.cos(ut) * gt + Math.sin(ut) * qt, Math.sin(ut) * gt + Math.cos(ut) * qt, 0, Math.cos(ut) * gt - Math.sin(ut) * qt), je && m0.push(ua - 2, ua - 1, ua, ua, ua - 1, ua + 1), gt += E0 / 8.5, ut = Qe + (Math.random() - 0.5) * 0.17;
      }
    }
    let O0 = new ue();
    O0.setAttribute("position", new Z0(dt, 3)), O0.setIndex(m0);
    let se = new k0(O0, Sa({ color: A0.golpe })), te = new k0(O0, Gt({ color: "#ff7a2a" }));
    se.position.y = 0.035, te.position.y = 0.045, te.scale.setScalar(0.97), se.renderOrder = 2, te.renderOrder = 3;
    let ae = (Ce) => new no(Ce, 1, 7, 1, Math.PI / 2 - z0, z0 * 2).rotateX(-Math.PI / 2).scale(1, 1, -1), $e = [[0.86, A0.golpe, 0], [0.95, A0.claro, 0.02], [0.93, A0.forte, 0.13]].map(([Ce, Qe, ut]) => {
      let gt = new k0(ae(Ce), Gt({ color: Qe }));
      return gt.position.y = 0.07, gt.renderOrder = 4, gt.userData.atraso = ut, gt;
    });
    G0.add(fe, At, se, te, ...$e);
    let at = false, Ke = 0;
    P(G0, oe, (Ce) => {
      let Qe = Ce * oe, ut = Math.min(E0, Qe * I0), gt = Math.max(0.02, ut / E0);
      Ee.forEach((je, qt) => {
        let ua = Qe - je.t, ya = ua <= 0 ? 0 : Math.min(1, ua / 0.09), Ka = ze((ua - je.i) / 0.38), ir = je.h * (ya * 0.62 - Ka * 0.9) - je.h * 0.5;
        he.set(Math.sin(je.a), 0, Math.cos(je.a)), ve.set(he.z, 0, -he.x), r.setFromAxisAngle(ve, 0.42 * ya).multiply(J0.setFromAxisAngle(c, je.g));
        let Lt = he.multiplyScalar(je.r);
        Lt.y = ir;
        let Wt = ua <= 0 || Ka >= 1 ? 0 : 1;
        fe.setMatrixAt(qt, n.compose(Lt, r, s.set(je.s * Wt, je.h * Wt, je.s * Wt))), At.setMatrixAt(qt, n.compose(Lt, r, s.set((je.s + 0.035) * Wt, (je.h + 0.05) * Wt, (je.s + 0.035) * Wt)));
      }), fe.instanceMatrix.needsUpdate = At.instanceMatrix.needsUpdate = true, se.scale.set(gt, 1, gt), te.scale.set(gt * 0.98, 1, gt * 0.98), se.material.opacity = 0.9 * (1 - ze((Ce - 0.5) / 0.5)), te.material.opacity = 0.55 * (1 - ze((Ce - 0.15) / 0.5));
      for (let je of $e) {
        let qt = Qe - je.userData.atraso, ua = ze(qt * I0 / E0);
        je.scale.setScalar(Math.max(0.01, ua * E0 * 1.04)), je.material.opacity = qt < 0 ? 0 : ua < 1 ? 0.95 : Math.max(0, 0.95 - (qt - E0 / I0) * 5);
      }
      for (; Ke < ut && ut < E0; ) {
        Ke += 0.55;
        let je = V0 + (Math.random() * 2 - 1) * z0;
        R(Me(t0.x + Math.sin(je) * Ke, 0.25, t0.z + Math.cos(je) * Ke), 5, [A0.golpe, A0.forte, A0.rocha, A0.argila], { f: 5.5, cima: 2.4, t: 0.17, d: 0.6, dir: Me(Math.sin(je), 0.5, Math.cos(je)) });
      }
      !at && Ce > 0 && (at = S0(ut));
    });
  }
  let Se = new fl(1, 6, 3, 0, Math.PI * 2, 0, Math.PI / 2).toNonIndexed(), re = [], M0 = [];
  Se.computeVertexNormals();
  function i0(t0, R0, v0) {
    let { raio: S0, dura: E0, cor: z0 = {} } = R0, V0 = new Te(), G0 = 13, I0 = { p: t0.clone().setY(0), raio: 0, dono: v0, spec: R0, fim: false };
    V0.position.copy(I0.p);
    let oe = Array.from({ length: G0 }, (Wt, Qt) => 0.84 + Qt % 2 * 0.13 + Math.random() * 0.1), Ee = oe.map((Wt, Qt) => (Qt + Math.random() * 0.5) / G0 * Math.PI * 2), fe = (Wt, Qt, tr = 0) => [Math.cos(Ee[Wt % G0] + tr) * oe[Wt % G0] * Qt, 0, Math.sin(Ee[Wt % G0] + tr) * oe[Wt % G0] * Qt], At = [], dt = [], m0 = (Wt, Qt, tr, yo) => {
      At.push(...Wt, ...Qt, ...tr), i.set(yo);
      for (let fr = 0; fr < 3; fr++) dt.push(i.r, i.g, i.b);
    }, O0 = (Wt) => Wt[Math.floor(Math.random() * Wt.length)], se = z0.fora || ["#2c3417", "#353f1a", "#3f4a1d"], te = z0.meio || ["#525f20", "#5e6c24", "#6b7a28"], ae = z0.dentro || ["#7d8c2b", "#8c9b30", "#a0ae3a"], $e = z0.gotas || [A0.acido, A0.bile, A0.lodo];
    for (let Wt = 0; Wt < G0; Wt++) {
      let Qt = fe(Wt, 1), tr = fe(Wt + 1, 1), yo = fe(Wt, 0.74, 0.12), fr = fe(Wt + 1, 0.74, 0.12), Kn = fe(Wt, 0.42), Qi = fe(Wt + 1, 0.42);
      m0(Qt, yo, tr, O0(se)), m0(tr, yo, fr, O0(se)), m0(yo, Kn, fr, O0(te)), m0(fr, Kn, Qi, O0(te)), m0(Kn, [0, 0, 0], Qi, O0(ae));
    }
    let at = new ue();
    at.setAttribute("position", new Z0(At, 3)), at.setAttribute("color", new Z0(dt, 3));
    let Ke = new k0(at, Sa({ vertexColors: true })), Ce = new k0(at, Sa({ color: z0.borda || "#11150a" })), Qe = new k0(at, Gt({ color: z0.brilho || A0.acido }));
    Ke.position.y = 0.04, Ce.position.y = 0.03, Ce.scale.setScalar(1.035), Qe.position.y = 0.045, Qe.scale.setScalar(0.6), Ce.renderOrder = 1, Ke.renderOrder = 2, Qe.renderOrder = 3, Ke.userData.proprio = true;
    let ut = [];
    for (let Wt = 0; Wt < G0; Wt++) {
      let Qt = fe(Wt, 0.965), tr = fe(Wt + 1, 0.965), yo = fe(Wt, 1.045), fr = fe(Wt + 1, 1.045);
      ut.push(...Qt, ...yo, ...tr, ...tr, ...yo, ...fr);
    }
    let gt = new ue();
    gt.setAttribute("position", new Z0(ut, 3));
    let je = new k0(gt, Sa({ color: z0.aro || "#e9ff7a" }));
    je.position.y = 0.05, je.renderOrder = 4, je.userData.proprio = true;
    let qt = 11, ua = new xt(Se, new Er({ color: z0.bolha || "#96a436", emissive: z0.acesa || "#4d5a12", emissiveIntensity: 0.45 }), qt), ya = new xt(Se, x0.clone(), qt);
    ua.frustumCulled = ya.frustumCulled = false;
    let Ka = Array.from({ length: qt }, (Wt, Qt) => ({ a: Math.random() * 6.28, r: Math.sqrt(Math.random()) * 0.72, s: 0.07 + Math.random() * 0.12, v: 0.7 + Math.random() * 0.8, f: Qt / qt }));
    V0.add(Ce, Ke, Qe, je, ua, ya), re.push(I0);
    let ir = 0, Lt = 0;
    return P(V0, E0, (Wt, Qt) => {
      let tr = Wt * E0;
      I0.fim && (Lt += Qt);
      let yo = 1 - (1 - Math.min(1, tr / 0.32)) ** 3, fr = Math.min(ze((E0 - tr) / 0.7), ze(1 - Lt / 0.5)), Kn = Math.max(0.01, S0 * yo * (0.55 + 0.45 * fr)), Qi = 1 + Math.sin(tr * 2.4) * 0.012;
      I0.raio = fr > 0.4 ? S0 * yo : 0, je.material.opacity = (0.82 + 0.16 * Math.sin(tr * 4.2)) * fr;
      for (let [ha, ko] of [[Ke, 1], [Ce, 1.035], [je, 1], [Qe, 0.6]]) ha.scale.set(Kn * ko * Qi, 1, Kn * ko * (2 - Qi));
      if (Ke.material.opacity = 0.93 * fr, Ce.material.opacity = 0.9 * fr, Qe.material.opacity = (0.05 + 0.04 * Math.sin(tr * 3.1)) * fr, Ka.forEach((ha, ko) => {
        let li = (tr * ha.v + ha.f) % 1, ro = ha.s * (li < 0.85 ? Math.sqrt(li / 0.85) : 0) * yo * fr;
        r.identity(), s.set(ro, ro * 0.9, ro);
        let Vr = Me(Math.cos(ha.a) * ha.r * Kn, 0.04, Math.sin(ha.a) * ha.r * Kn);
        ua.setMatrixAt(ko, n.compose(Vr, r, s)), ya.setMatrixAt(ko, n.compose(Vr, r, s.set(ro ? ro + 0.012 : 0, ro ? ro * 0.9 + 0.012 : 0, ro ? ro + 0.012 : 0)));
      }), ua.instanceMatrix.needsUpdate = ya.instanceMatrix.needsUpdate = true, ir -= Qt, Qt && ir <= 0 && fr > 0.5) {
        ir = 0.16;
        let ha = Math.random() * 6.28, ko = Math.random() * S0 * 0.8;
        R(Me(t0.x + Math.cos(ha) * ko, 0.12, t0.z + Math.sin(ha) * ko), 1, $e, { f: 0.9, g: -1.4, t: 0.1, d: 0.8, cima: 2 });
      }
      V0.visible = fr > 0, V0.visible || (I0.fora = true);
    }, () => {
      I0.fora = true;
    }), I0;
  }
  let P0 = (t0, R0, v0) => {
    let S0 = [], E0 = [], V0 = new W0(t0), G0 = new W0(R0), I0 = (fe, At) => {
      if (v0) {
        let m0 = 0.62 * fe ** 0.8;
        return [0.02 + fe * 0.62, 1.3 + (At ? m0 : -m0), 2.75 - fe * 2.7];
      }
      let dt = 0.85 * fe ** 0.7;
      return [0.02 + Math.sin(fe * 1.35) * 1.05, 1.15 + (At ? dt : -dt), 1.75 - fe * fe * 1.9 - fe * 0.15];
    }, oe = (fe) => (i.copy(V0).lerp(G0, Math.min(1, fe * 1.6)), [i.r, i.g, i.b, 0.6 * (1 - fe) ** 1.2]);
    for (let fe = 0; fe < 7; fe++) {
      let At = fe / 7, dt = (fe + 1) / 7;
      for (let [m0, O0] of [[At, 0], [dt, 0], [dt, 1], [At, 0], [dt, 1], [At, 1]]) S0.push(...I0(m0, O0)), E0.push(...oe(m0));
    }
    let Ee = new ue();
    return Ee.setAttribute("position", new Z0(S0, 3)), Ee.setAttribute("color", new Z0(E0, 4)), Ee;
  }, xe = P0(A0.gelo, A0.energia), pe = P0(A0.claro, A0.golpe, true), Le = new ue().setAttribute("position", new Z0([0, 1.2, 0, -0.7, -0.6, 0, 0.7, -0.6, 0], 3)), ze = (t0) => Math.min(1, Math.max(0, t0)), w0 = new vo(1, 1), D0 = new Ma(1, 0), X0 = u(new Zu(1, 0)), L0 = u(new Kt(0.95, 1.15, 0.36, 6, 1).rotateX(Math.PI / 2).rotateZ(0.2)), K0 = u(new Zn(0.09, 0.62, 4, 1)), Q0 = new Kt(0.55, 1, 1, 6, 1, true).translate(0, 0.5, 0), ne = new Ma(1, 0), ge = new _o(0.26, 0.5).rotateX(-Math.PI / 2), be = ["#c4d650", "#93a836", "#6f8428"], ke = [["Hips", "Spine2", 0.3], ["Spine2", "Head", 0.24], ["Head", null, 0.18], ...["Left", "Right"].flatMap((t0) => [[t0 + "Arm", t0 + "ForeArm", 0.13], [t0 + "ForeArm", t0 + "Hand", 0.12], [t0 + "UpLeg", t0 + "Leg", 0.18], [t0 + "Leg", t0 + "Foot", 0.14], [t0 + "Foot", t0 + "ToeBase", 0.1]])], Ne = (() => {
    let t0 = [];
    for (let v0 = 0; v0 < 3; v0++) {
      let S0 = v0 * 2.094 + 1.571, E0 = new xn(), z0 = (V0, G0) => [Math.cos(S0 + G0) * V0, Math.sin(S0 + G0) * V0];
      E0.moveTo(...z0(0.34, -0.42)), E0.lineTo(...z0(1, -0.52)), E0.lineTo(...z0(1.12, 0)), E0.lineTo(...z0(1, 0.52)), E0.lineTo(...z0(0.34, 0.42)), t0.push(E0);
    }
    let R0 = new xn();
    for (let v0 = 0; v0 < 6; v0++) R0[v0 ? "lineTo" : "moveTo"](Math.cos(v0 * 1.047) * 0.21, Math.sin(v0 * 1.047) * 0.21);
    return t0.push(R0), new Sc(t0);
  })();
  function ce(t0, R0, v0) {
    let S0 = [], E0 = [];
    for (let oe = 0; oe < 7; oe++) {
      let Ee = (oe + Math.random() * 0.6) / 7 * 6.283, fe = 0.08;
      for (let At = 0; At < 5; At++) {
        let dt = 0.1 * (1 - At / 4.4), m0 = S0.length / 3;
        S0.push(Math.sin(Ee) * fe - Math.cos(Ee) * dt, 0, Math.cos(Ee) * fe + Math.sin(Ee) * dt, Math.sin(Ee) * fe + Math.cos(Ee) * dt, 0, Math.cos(Ee) * fe - Math.sin(Ee) * dt), At && E0.push(m0 - 2, m0 - 1, m0, m0, m0 - 1, m0 + 1), fe += R0 / 4.6 * (0.8 + Math.random() * 0.4), Ee += (Math.random() - 0.5) * 0.5;
      }
    }
    let V0 = new ue();
    V0.setAttribute("position", new Z0(S0, 3)), V0.setIndex(E0);
    let G0 = new k0(V0, Sa({ color: "#1d1714" })), I0 = new k0(V0, Gt({ color: v0 }));
    I0.position.y = 6e-3, G0.add(I0), G0.position.set(t0.x, 0.034, t0.z), G0.renderOrder = 1, I0.renderOrder = 2, G0.userData.proprio = true, P(G0, 1.1, (oe) => {
      let Ee = Math.min(1, oe * 12);
      G0.scale.set(Ee, 1, Ee), G0.material.opacity = 0.75 * (1 - ze((oe - 0.5) / 0.5)), I0.material.opacity = 0.9 * (1 - ze(oe / 0.45));
    });
  }
  function Xe(t0, R0, v0, S0 = A0.carmesim) {
    let E0 = new Te(), z0 = new k0(ne, Gt({ color: "#ffffff" })), V0 = new k0(ne, Sa({ color: S0 })), G0 = Math.random() * 3.14;
    z0.renderOrder = 7, V0.renderOrder = 6, E0.add(z0, V0), E0.position.copy(t0), P(E0, 0.16, (I0) => {
      E0.quaternion.copy(e.quaternion), E0.rotateZ(G0);
      let oe = v0 * (0.5 + 0.7 * Math.sqrt(I0));
      z0.scale.set(0.035 * (1 - I0), oe, 0.01), V0.scale.set(0.09 * (1 - I0), oe * 0.92, 0.01), z0.material.opacity = V0.material.opacity = 1 - I0 * I0;
    });
  }
  function yt(t0, R0, v0, S0) {
    let E0 = new Te(), z0 = new k0(ne, Gt({ color: "#eafdff" })), V0 = new k0(ne, Sa({ color: A0.magenta }));
    z0.renderOrder = 7, V0.renderOrder = 6, E0.add(z0, V0), E0.position.copy(t0), P(E0, 0.2, (G0) => {
      E0.quaternion.copy(e.quaternion), E0.rotateZ(-0.75), E0.position.copy(t0), E0.translateX(S0);
      let I0 = v0 * (0.45 + 0.6 * Math.sqrt(G0)) * (S0 ? 0.8 : 1);
      z0.scale.set(0.03 * (1 - G0), I0 * 0.8, 0.01), V0.scale.set(0.08 * (1 - G0), I0, 0.01), z0.material.opacity = V0.material.opacity = 1 - G0 * G0;
    });
  }
  let st = new no(0.8, 1, 3, 1).rotateZ(Math.PI / 2), Bt = new no(0.93, 1, 3, 1).rotateZ(Math.PI / 2), zt = ["#33204f", "#452a72", "#5a3596", "#241838"], Ya = document.createElement("canvas");
  Ya.width = Ya.height = 64;
  {
    let t0 = Ya.getContext("2d"), R0 = t0.createRadialGradient(32, 32, 2, 32, 32, 31);
    R0.addColorStop(0, "#000f"), R0.addColorStop(0.45, "#000b"), R0.addColorStop(1, "#0000"), t0.fillStyle = R0, t0.fillRect(0, 0, 64, 64);
  }
  let Eu = new mi(Ya), F4 = new _o(1, 1).rotateX(-Math.PI / 2), wM = F4.clone();
  function K8(t0) {
    let R0 = (V0, G0) => {
      let I0 = new k0(V0, new it({ map: Eu, color: "#0b0814", transparent: true, depthWrite: false, opacity: G0, fog: false }));
      return I0.renderOrder = 1, a46.add(I0), I0;
    }, v0 = R0(F4, 0.5), S0 = ["Left", "Right"].map((V0) => [V0, R0(wM, 0.85)]), E0 = Me(), z0 = Me();
    return (V0) => {
      v0.visible = V0, t0.osso("Hips", E0), v0.position.set(E0.x, 0.022, E0.z), v0.scale.set(1.75, 1, 1.75), v0.material.opacity = 0.5 * Math.max(0.25, 1 - Math.max(0, t0.raiz.position.y) * 0.45);
      for (let [G0, I0] of S0) {
        I0.visible = V0, t0.osso(G0 + "Foot", E0), t0.osso(G0 + "ToeBase", z0);
        let oe = Math.max(0, Math.min(E0.y - 0.1, z0.y));
        I0.position.set((E0.x + z0.x) / 2, 0.028, (E0.z + z0.z) / 2), I0.rotation.y = Math.atan2(z0.x - E0.x, z0.z - E0.z), I0.scale.set(0.42, 1, 0.78), I0.material.opacity = 0.9 * Math.max(0, 1 - oe * 3.2);
      }
    };
  }
  function rubro(pos,tam,chao){
  const origem=pos.clone(), grupo=new Te();
  const sombra=new k0(B,Sa({color:"#050001"})),borda=new k0(U,Sa({color:"#f20812"}));
  sombra.renderOrder=5;borda.renderOrder=6;grupo.add(sombra,borda);
  borda.scale.setScalar(.94);
  if(chao){grupo.rotation.x=-Math.PI/2;origem.y=.052}
  P(grupo,chao?.36:.24,u=>{
   let r0=tam*(.16+.84*(1-(1-u)**3));
   if(chao){grupo.position.copy(origem);grupo.scale.setScalar(r0);grupo.rotation.z=.46*u}
   else{G(grupo,origem,r0,.76);grupo.quaternion.copy(e.quaternion);grupo.rotateZ(.3+.66*u)}
   sombra.material.opacity=.94*(1-u**1.4);borda.material.opacity=1-u*u
  })
 }
 function soloRubro(pos,size){
  rubro(pos,size,true);
  let q0=pos.clone().setY(.14);
  R(q0,17,["#060001","#ae0009","#f50a0e"],{f:4.45,cima:.84,t:.096,d:.38,g:10,alonga:1.7,raio:.32});
  M.solta(q0,6,["#080001","#510003"],{f:3.6,cima:1.2,t:.055,d:.33,g:9,raio:.2})
 }
 function impactoRubro(pos,dir,forte){
  let gg=new Te(),geo=k[forte?1:2],vv=forte?.74:.5,q0=pos.clone();
  for(let [idx,col,tam] of [[0,"#070000",1.07],[1,"#ec000e",.86],[2,"#350001",.49]]){
   let x0=new k0(geo,Sa({color:col}));x0.scale.setScalar(tam);x0.renderOrder=6+idx;x0.position.z=.006*idx;x0.rotation.z=idx===2?.24:0;gg.add(x0)
  }
  P(gg,.153,u=>{G(gg,q0,vv*(.6+.61*Math.sqrt(u)),.9);gg.quaternion.copy(e.quaternion);gg.rotateZ(.26+u*.31);for(let m of gg.children)m.material.opacity=1-u*u});
  rubro(q0,forte?1.04:.68,false);
  R(q0,forte?18:9,["#ef0011","#990006","#040001"],{f:forte?7.4:5,t:.11,d:.31,dir,alonga:2.24,g:6});
  x.solta(q0,forte?11:6,["#e8000e","#060001","#850002"],{f:5.7,t:.074,dir,d:.28,g:5.5,alonga:1.4})
 }
 let He = { rubro,soloRubro,estilhaca: R, pedras: f.solta, centelhas: x.solta, vapor: q, anel: H, clarao: W, arco: c0, Rastro: U0, terremoto: Pe, poca: i0, pocas: re, sombra: K8, triangulo: K, octas: M.solta, facho(t0, [R0, v0], S0, E0) {
    let z0 = new Te(), V0 = [[1, R0, 0.3], [0.7, v0, 0.26], [0.42, "#ffffff", 0.24]].map(([G0, I0, oe], Ee) => {
      let fe = new k0(Q0, Gt({ color: I0, side: Pt }));
      return fe.userData = { r: G0, op: oe, g: Ee % 2 ? 1 : -1 }, fe.renderOrder = 4 + Ee, z0.add(fe), fe;
    });
    z0.position.set(t0.x, 0, t0.z), P(z0, E0, (G0) => {
      let I0 = 1 - (1 - Math.min(1, G0 * 7)) ** 3, oe = 1 - Math.max(0, (G0 - 0.55) / 0.45) ** 1.5;
      for (let Ee of V0) {
        let fe = Ee.userData, At = S0 * fe.r * (0.35 + 0.65 * oe);
        Ee.scale.set(At, 12, At), Ee.position.y = 12 * (1 - I0), Ee.rotation.y = G0 * 3.2 * fe.g, Ee.material.opacity = fe.op * oe;
      }
    });
  }, risco(t0, R0, v0, S0 = 0.2) {
    let E0 = new k0(ne, Gt({ color: v0 })), z0 = new k0(ne, Gt({ color: "#ffffff" })), V0 = R0.clone().sub(t0), G0 = V0.length() || 0.1;
    z0.scale.set(0.45, 1, 0.45), E0.add(z0), E0.renderOrder = 6, E0.quaternion.setFromUnitVectors(c, V0.clone().divideScalar(G0)), P(E0, S0, (I0) => {
      E0.position.copy(t0).addScaledVector(V0, 0.5);
      let oe = 0.045 * (1 - I0);
      E0.scale.set(oe, G0 * (0.35 + 0.2 * Math.min(1, I0 * 3)), oe), E0.material.opacity = 1 - I0 * I0;
    });
  }, placa(t0, R0, v0, S0, E0, z0) {
    for (let [V0, G0] of [[F, 1], [U, 0.62]]) {
      let I0 = new k0(V0, Gt({ color: v0 }));
      I0.position.copy(t0), I0.rotation.y = Math.atan2(R0.x, R0.z), I0.rotateZ(Math.PI / 6), I0.renderOrder = 5, P(I0, z0, (oe) => {
        I0.scale.setScalar((S0 + (E0 - S0) * (1 - (1 - oe) ** 2)) * G0), I0.material.opacity = (1 - oe) ** 1.2;
      });
    }
  }, impacto(t0, R0, v0, S0 = "fogo") {if(S0==="golpeRubro")return impactoRubro(t0,R0,v0);
    let E0 = S0 === "trovao", z0 = hA.has(S0) ? He.quentesDoTrio() : E0 ? [A0.cobalto, A0.raio, "#ffffff", "#1a2c86"] : S0 === "tigreB" ? ["#ffc65a", "#ffffff", "#fff3cf", "#e09a2c"] : S0 === "tigreN" ? ["#d62839", "#ff6a72", "#ffb0b4", "#0b0b10"] : S0 === "sombra" ? [A0.eter, "#d3a6ff", "#ffffff", "#4a1f96"] : S0 === "chamas" ? ["#ff6a14", "#ffc53a", "#fff3c0", "#e8380c"].map(He.tinta) : S0 === "palha" ? ["#ff7a1e", "#ffc53a", "#fff0b8", "#8a3a12"].map(He.tinta) : S0 === "eclipse" ? ["#ff7a1e", "#ffc53a", "#fff0b8", "#a8200a"].map(He.tinta) : S0 === "areia" ? ["#e8b85a", "#f7d98c", "#fff6dc", "#c9853a"] : S0 === "vazio" ? ["#c6cfdb", "#eef2f8", "#ffffff", "#ff3a2a"] : S0 === "codigo" || S0 === "titan" || S0 === "fase" ? ["#ff7a1a", "#ffc65a", "#fff0d0", "#d9430c"].map(He.tinta) : S0 === "geada" ? ["#8fd8f5", "#c9effb", "#ffffff", "#4f9cc8"] : [A0.golpe, A0.forte, A0.claro, "#ff6a3c"], V0 = 0.9;
    W(t0, z0[v0 ? 1 : 0], v0 ? 0.68 : 0.52, V0), S0 !== "codigo" && S0 !== "fase" && H(t0, z0[v0 ? 1 : 0], 0.15, v0 ? 1.2 : 0.8, v0 ? 0.4 : 0.28, S0 === "vazio" ? { perto: V0, lados: 40, fino: true } : { perto: V0 }), v0 && S0 !== "codigo" && S0 !== "fase" && H(t0, z0[2], 0.1, 1.15, 0.3, { lados: 8, fino: true, perto: V0 }), R(t0, (v0 ? 26 : 13) - (S0 === "fogo" ? 0 : 5), z0, { f: v0 ? 8 : 6, t: v0 ? 0.2 : 0.14, dir: R0, alonga: 1.6, d: 0.45, g: 5 });
    let G0 = v0 ? 1.7 : 1;
    if (S0 === "pedra") f.solta(t0, 7 * G0, ["#8a837e", A0.rocha, "#a59a90", A0.argila], { f: 5.5, t: 0.13, dir: R0, d: 0.7, g: 14 });
    else if (S0 === "acido") R(t0, 8 * G0, [A0.acido, A0.bile, A0.lodo], { f: 4.5, t: 0.13, dir: R0, d: 0.6, g: 10, alonga: 0.8 });
    else if (S0 === "aco") x.solta(t0, 11 * G0, ["#fff3d2", A0.aco, "#d9e6f5", A0.forte], { f: 8.5, t: 0.13, dir: R0, d: 0.35, g: 9, alonga: 1.2 });
    else if (S0 === "trovao") {
      for (let I0 = 0; I0 < 2 + G0 * 1.5; I0++) {
        let oe = R0.clone().multiplyScalar(0.6).add(Me().randomDirection()).normalize();
        He.raio(t0, t0.clone().addScaledVector(oe, (0.55 + Math.random() * 0.6) * (v0 ? 1.4 : 1)), { cores: [A0.cobalto, A0.raio], larg: v0 ? 0.075 : 0.05, dur: v0 ? 0.24 : 0.17 });
      }
      x.solta(t0, 9 * G0, ["#ffffff", A0.raio, A0.cobalto], { f: 9, t: 0.12, dir: R0, d: 0.34, g: 7, alonga: 1.8 });
    } else if (S0 === "chamas") He.impactoDeFogo(t0, R0, v0);
    else if (S0 === "sombra") He.nevoa(t0, v0 ? 7 : 4, { f: 2.6, r: v0 ? 0.24 : 0.17, d: 0.5, dir: R0, abre: 1, atrito: 3.2 }), M.solta(t0, 5 * G0, ["#241a3d", "#3a2466", A0.eter], { f: 5.5, t: 0.07, dir: R0, d: 0.55, g: 6 });
    else if (hA.has(S0)) He.impactoDoTrio(t0, R0, v0, S0);
    else if (S0 === "tempo") He.impactoDoTempo(t0, R0, v0);
    else if (S0 === "vazio") He.impactoDoVazio(t0, R0, v0);
    else if (S0 === "codigo") He.impactoDoCodigo?.(t0, R0, v0, z0);
    else if (S0 === "geada") He.impactoDoGelo(t0, R0, v0);
    else if (S0 === "titan") He.impactoDoTita(t0, R0, v0);
    else if (S0 === "fase") He.impactoDaFase(t0, R0, v0);
    else if (S0 === "areia") He.impactoDeAreia(t0, R0, v0);
    else if (S0 === "palha") He.impactoDePalha(t0, R0, v0);
    else if (S0 === "eclipse") He.impactoDoEclipse(t0, R0, v0);
    else if (S0 === "vapor") q(t0, R0, 3 * G0, { f: 3.4, r: 0.13, d: 0.6, abre: 0.6, atrito: 3.4, quente: 0.35 });
    else if (S0 === "flor") Xe(t0, R0, v0 ? 1.5 : 1.05), m(t0, 5 * G0, { f: 4.6, dir: R0, raio: 0.15, d: 0.9 }), R(t0, 4 * G0, [A0.prata, A0.carmesim], { f: 7.5, t: 0.12, dir: R0, d: 0.36, g: 3, alonga: 2.4 });
    else if (S0 === "lamina") Xe(t0, R0, v0 ? 1.5 : 1.05), R(t0, 8 * G0, [A0.prata, A0.carmesim, "#b9bec9"], { f: 7.5, t: 0.13, dir: R0, d: 0.38, g: 3, alonga: 2.4 });
    else if (S0 === "eter") {
      for (let I0 of [-0.24, 0, 0.24]) yt(t0, R0, v0 ? 1.35 : 0.95, I0);
      R(t0, 7 * G0, [A0.eter, A0.magenta, "#7a2fd8"], { f: 6.5, t: 0.14, dir: R0, d: 0.42, g: 3, alonga: 1.6 }), M.solta(t0, 3 * G0, [A0.nucleo, A0.eter], { f: 4, t: 0.06, dir: R0, d: 0.6, g: 2 });
    }
  }, talho: Xe, pancada(t0, R0, v0 = "fogo") {
    let S0 = v0 === "pedra" || v0 === "fossil" || v0 === "titan", E0 = hA.has(v0) ? He.tonsAgora().e : v0 === "titan" || v0 === "fase" ? He.tinta("#ffc65a") : S0 ? A0.argila : v0 === "tigreB" ? "#ffc65a" : v0 === "tigreN" ? "#d62839" : v0 === "trovao" ? A0.cobalto : v0 === "sombra" ? A0.eter : v0 === "chamas" ? He.tinta("#ff6a14") : v0 === "vazio" ? Wp : v0 === "geada" ? "#8fd8f5" : v0 === "tempo" ? Po[0] : v0 === "areia" ? "#e8b85a" : v0 === "palha" || v0 === "eclipse" ? He.tinta("#ff7a1e") : A0.golpe;
    if (v0 === "eclipse" && He.pancadaDoEclipse(t0, R0), v0 === "geada" && He.pancadaDeGelo(t0, R0), v0 === "tempo" && He.fissuras_(t0, R0), v0 === "areia" && (He.ondaDeAreia(t0, R0), He.seloNoChao(t0, R0 * 0.62, 0.55, { gira: 1.4 })), hA.has(v0) && He.pancadaDoTrio(t0, R0, v0), v0 === "fase" ? He.sopraNoChao(t0, R0) : (H(t0, E0, 0.3, R0, 0.42, { chao: true }), H(t0, A0.claro, 0.2, R0 * 0.72, 0.3, { chao: true, lados: 8 })), ce(t0, R0 * 0.92, E0), v0 === "chamas") for (let z0 = 0; z0 < 9; z0++) {
      let V0 = z0 * 0.698 + Math.random() * 0.4;
      He.chama(Me(t0.x + Math.cos(V0) * R0 * 0.45, 0.1, t0.z + Math.sin(V0) * R0 * 0.45), 2, { f: 3.4, dir: Me(Math.cos(V0), 0.7, Math.sin(V0)), abre: 0.35, t: 0.24, d: 0.46 });
    }
    if (v0 === "trovao") for (let z0 = 0; z0 < 6; z0++) {
      let V0 = (z0 + Math.random() * 0.7) * 1.047, G0 = R0 * (0.8 + Math.random() * 0.4);
      He.raio(Me(t0.x, 0.06, t0.z), Me(t0.x + Math.cos(V0) * G0, 0.06, t0.z + Math.sin(V0) * G0), { cores: [A0.cobalto, A0.raio], larg: 0.09, dur: 0.3, ramos: 1, chao: true });
    }
    f.solta(Me(t0.x, 0.15, t0.z), S0 ? 16 : 8, ["#8a837e", A0.rocha, "#a59a90"], { f: 6.5, cima: 2.6, t: 0.16, d: 0.75, g: 15, raio: 0.3 }), R(Me(t0.x, 0.12, t0.z), 14, [A0.poeira, "#8a7a6a", "#c2ad93"], { f: 4.6, g: 2.5, t: 0.16, d: 0.6, cima: 0.8, raio: 0.4 });
  }, couraca(t0, R0) {
    H(t0, A0.argila, 0.25, 1.05, 0.3), H(t0, A0.claro, 0.15, 0.7, 0.22, { fino: true }), R(t0, 12, ["#7b746f", A0.rocha, "#8f8780", A0.argila], { f: 5.5, t: 0.15, dir: R0, d: 0.55, g: 9 });
  }, marca(t0, R0) {
    H(t0, A0.acido, 0.12, 0.8, 0.34, { fino: true }), R(t0, 12, [A0.acido, A0.bile, A0.lodo], { f: 4, t: 0.13, dir: R0, d: 0.7, g: 10, alonga: 0.8 });
  }, corrosao(t0, R0 = 1) {
    let v0 = Me(t0.x, t0.y + 1 + Math.random() * 0.8, t0.z);
    R(v0, 2 + R0 * 2, [A0.acido, A0.lodo, A0.bile], { f: 1.5, t: 0.1, d: 0.55, g: 8, raio: 0.32, cima: 0.2 }), R(v0, R0, [A0.bile, A0.acido], { f: 0.8, t: 0.09, d: 0.6, g: -2.5, raio: 0.3 });
  }, lodacal(t0, R0) {
    let v0 = Math.atan2(R0.x, R0.z);
    for (let S0 = 0; S0 < 9; S0++) {
      let E0 = v0 + (S0 / 8 * 2 - 1) * 1.15, z0 = Me(Math.sin(E0), 0.25, Math.cos(E0));
      R(Me(t0.x + z0.x * 1.3, 0.75, t0.z + z0.z * 1.3), 5, [A0.acido, A0.lodo, A0.bile], { f: 6.5, cima: 1, dir: z0.normalize(), t: 0.17, d: 0.5, g: 13, alonga: 1.3 });
    }
  }, absorve(t0, R0, v0, [S0, E0, z0] = [A0.energia, A0.gelo, "#8fd8ff"]) {
    let V0 = 10 + Math.round(v0);
    H(t0, S0, 1.5, 0.3, 0.34), H(t0, E0, 1.1, 0.2, 0.42, { fino: true });
    for (let G0 = 0; G0 < V0; G0++) {
      let I0 = G0 / V0 * 6.283 + Math.random() * 0.4, oe = 0.75 + Math.random() * 0.55, Ee = Me(R0.z * Math.cos(I0), Math.sin(I0), -R0.x * Math.cos(I0));
      R(t0.clone().addScaledVector(Ee, oe).addScaledVector(R0, -0.25), 1, [S0, E0, z0], { f: 0.1, g: 0, t: 0.13, d: 0.3, raio: 0.02, alonga: 1.6 }), d.ultimo.v.copy(Ee).multiplyScalar(-oe * 4.2).addScaledVector(R0, 0.8);
    }
  }, proa(t0, R0 = [A0.energia, A0.gelo]) {
    let v0 = new Te(), S0 = [1, -1].map((G0) => {
      let I0 = new k0(t0.b.lanca ? pe : xe, Gt({ vertexColors: true }));
      return I0.scale.x = G0, I0.renderOrder = 4, v0.add(I0), I0;
    }), E0 = t0.investe, z0 = 0, V0 = 1;
    P(v0, 1.2, (G0, I0) => {
      (t0.investe !== E0 || E0.alvo) && (V0 = Math.max(0, V0 - I0 * 7)), v0.visible = V0 > 0;
      let oe = G0 * 1.2, Ee = Math.min(1, oe / 0.1);
      v0.position.set(t0.p.x, t0.p.y, t0.p.z), v0.rotation.y = Math.atan2(E0.dir.x, E0.dir.z), v0.scale.set(Ee, Ee, 0.7 + 0.3 * Ee);
      for (let fe of S0) fe.material.opacity = V0 * (0.75 + 0.25 * Math.sin(oe * 60));
      if (z0 -= I0, I0 && V0 === 1 && z0 <= 0) {
        z0 = 0.02;
        let fe = Me(-E0.dir.z, 0, E0.dir.x).multiplyScalar((Math.random() - 0.5) * 1.5), At = E0.dir.clone().negate();
        R(t0.p.clone().add(fe).setY(0.5 + Math.random() * 1.5), 2, R0, { f: 3, g: 0, t: 0.13, dir: At, alonga: 3.5, d: 0.3, raio: 0.12, cima: 0 }), R(t0.p.clone().addScaledVector(fe, 0.5).setY(0.1), 2, [A0.poeira, "#c2ad93"], { f: 2.6, g: 2, t: 0.15, d: 0.5, cima: 1.2, dir: At });
      }
    });
  }, trombada(t0, R0, v0, S0) {
    let E0 = S0 || t0.p.clone().addScaledVector(R0, 1.05).setY(1.35);
    W(E0, A0.forte, v0 ? 1.7 : 1.1), H(E0, A0.golpe, 0.3, v0 ? 1.7 : 1.2, 0.4), H(E0, A0.claro, 0.2, v0 ? 1.35 : 0.9, 0.3, { fino: true }), H(t0.p.clone().addScaledVector(R0, 1), A0.forte, 0.4, 2.4, 0.45, { chao: true });
    for (let z0 of [-0.8, 0, 0.8]) R(E0, v0 ? 12 : 6, [A0.golpe, A0.forte, A0.claro], { f: 9, t: 0.2, dir: Me(R0.x - R0.z * z0, 0.25, R0.z + R0.x * z0).normalize(), alonga: 2.2, d: 0.45, g: 5 });
  }, atordoa(t0) {
    let R0 = new Te(), v0 = Me(), S0 = t0.tonto, E0 = Array.from({ length: 6 }, (V0, G0) => {
      let I0 = new k0(G0 % 2 ? Le : F, Sa({ color: G0 % 2 ? A0.claro : A0.forte }));
      return I0.renderOrder = 5, I0.scale.setScalar(G0 % 2 ? 0.1 : 0.12), R0.add(I0), I0;
    }), z0 = new k0(U, Sa({ color: A0.golpe }));
    z0.rotation.x = -Math.PI / 2, z0.scale.setScalar(0.46), R0.add(z0), P(R0, S0, (V0) => {
      let G0 = V0 * S0, I0 = t0.tonto > 0 ? Math.min(1, G0 / 0.12, (S0 - G0) / 0.2) : 0;
      t0.b.osso("Head", v0), R0.position.copy(v0).setY(v0.y + 0.28), R0.rotation.z = Math.sin(G0 * 5) * 0.12, z0.material.opacity = I0 * 0.55, z0.rotation.z = -G0 * 3, E0.forEach((oe, Ee) => {
        let fe = Ee / 6 * 6.283 + G0 * 5.5;
        oe.position.set(Math.cos(fe) * 0.46, Math.sin(fe * 2 + G0 * 4) * 0.05, Math.sin(fe) * 0.46), oe.quaternion.copy(R0.quaternion).invert().multiply(e.quaternion), oe.rotateZ(G0 * 4 + Ee), oe.material.opacity = I0;
      }), R0.visible = I0 > 0;
    });
  }, escapa(t0, R0, v0) {
    let S0 = Me(), E0 = Me();
    for (let [z0, V0] of t0.bocas.entries()) Math.random() < R0 * (z0 ? 0.7 : 1) && (t0.boca(V0, S0, E0), q(S0, E0, 1, { f: 0.9 + v0 * 0.8, r: z0 ? 0.07 : 0.1, d: 1.1, abre: 0.25, quente: 0.15 + v0 * 0.85 }), v0 && Math.random() < v0 && R(S0, 1, [A0.ambar, A0.brasa], { f: 1.6, g: -1, t: 0.06, d: 0.5, dir: E0 }));
  }, pressao(t0, R0, v0) {
    q(Me(R0.x, 0.9, R0.z), Me(0, 0.15, 0), 16, { f: 2.4, r: 0.24, d: 1.1, abre: 1, sobe: 0.7, atrito: 2.6, quente: 0.45, raio: 0.5 });
    for (let z0 = 0; z0 < v0; z0++) H(Me(t0.p.x, 0, t0.p.z), z0 % 2 ? A0.vapor : A0.ambar, 0.3, 1.1 + z0 * 0.4, 0.4 + z0 * 0.09, { chao: true, fino: z0 > 0 });
    let S0 = Me(), E0 = Me();
    for (let z0 of t0.b.bocas) t0.b.boca(z0, S0, E0), q(S0, E0, 3, { f: 3, r: 0.11, quente: 0.8 }), R(S0, 4, [A0.ambar, A0.vapor, A0.brasa], { f: 4, g: 2, t: 0.09, dir: E0, d: 0.45, alonga: 1.6 });
  }, caldeira(t0) {
    let R0 = Me(), v0 = Me();
    for (let S0 of t0.bocas) t0.boca(S0, R0, v0), q(R0, v0, 1, { f: 2.2, r: 0.09, d: 0.5, quente: 0.7 }), R(R0, 1, [A0.ambar, A0.brasa], { f: 2.4, g: 0, t: 0.07, d: 0.3, dir: v0 });
  }, jato(t0, R0) {
    let v0 = Me(), S0 = Me(), E0 = R0.clone().negate();
    for (let z0 of t0.b.bocas) t0.b.boca(z0, v0, S0), W(v0, A0.ambar, 0.8), S0.lerp(E0, 0.35).normalize(), q(v0, S0, 12, { f: 7, r: 0.2, d: 0.9, abre: 0.4, atrito: 4, sobe: 1.4, quente: 0.6 }), R(v0, 9, [A0.ambar, A0.brasa, A0.vapor], { f: 9, g: 1, t: 0.15, dir: S0, d: 0.4, alonga: 2.6 });
    H(t0.p, A0.ambar, 0.4, 2.5, 0.42, { chao: true }), H(t0.p, A0.vapor, 0.3, 1.8, 0.5, { chao: true, fino: true });
    for (let z0 = 0; z0 < 10; z0++) {
      let V0 = z0 / 10 * 6.283;
      q(Me(t0.p.x + Math.cos(V0) * 0.5, 0.15, t0.p.z + Math.sin(V0) * 0.5), Me(Math.cos(V0), 0.1, Math.sin(V0)), 1, { f: 4.5, r: 0.2, d: 0.8, abre: 0.15, atrito: 3.4, sobe: 0.5, quente: 0.25 });
    }
  }, voo(t0) {
    let R0 = Me(), v0 = Me();
    for (let S0 of t0.b.bocas) t0.b.boca(S0, R0, v0), q(R0, v0, 1, { f: 3.4, r: 0.15, d: 0.7, abre: 0.3, atrito: 3, quente: 0.55 }), R(R0, 1, [A0.ambar, A0.brasa], { f: 5, g: 0, t: 0.12, d: 0.25, dir: v0, alonga: 3 });
  }, pisao(t0, R0) {
    let v0 = Me(t0.x, 0.2, t0.z);
    W(Me(t0.x, 0.4, t0.z), A0.forte, 1.8), H(t0, A0.golpe, 0.4, R0 * 1.15, 0.45, { chao: true }), H(t0, A0.claro, 0.3, R0 * 0.85, 0.35, { chao: true, lados: 8 }), H(t0, A0.ambar, 0.2, R0 * 1.35, 0.6, { chao: true, fino: true }), R(v0, 34, [A0.golpe, A0.forte, A0.claro, A0.rocha], { f: 8.5, cima: 3, t: 0.2, d: 0.65, g: 13, raio: 0.35, alonga: 1.2 });
    for (let S0 = 0; S0 < 16; S0++) {
      let E0 = S0 / 16 * 6.283, z0 = Me(Math.cos(E0), 0.3, Math.sin(E0));
      q(Me(t0.x + z0.x * 0.7, 0.2, t0.z + z0.z * 0.7), z0, 1, { f: 5, r: 0.24, d: 0.95, abre: 0.12, atrito: 3.2, sobe: 1.8, quente: 0.5 });
    }
    R(Me(t0.x, 0.1, t0.z), 18, [A0.poeira, "#8a7a6a", "#c2ad93"], { f: 5, g: 2.5, t: 0.16, d: 0.6, cima: 0.8, raio: 0.4 });
  }, microonda(t0) {
    let R0 = new k0(w0, Sa({ color: "#9a8f86" })), v0 = new k0(w0, Gt({ color: A0.argila, wireframe: true }));
    R0.add(v0), R0.position.copy(t0), P(R0, 0.2, (S0) => {
      R0.scale.setScalar(0.25 + 1.05 * (1 - (1 - S0) ** 2)), R0.material.opacity = 0.32 * (1 - S0), v0.material.opacity = 0.7 * (1 - S0);
    });
  }, levita(t0, R0) {
    let S0 = new xt(X0, p({ vertexColors: true, opacity: 1, depthWrite: true }), 11), E0 = Array.from({ length: 11 }, (z0, V0) => ({ a: V0 / 11 * 6.283 + Math.random() * 0.4, r: 0.95 + Math.random() * 0.75, s: 0.09 + Math.random() * 0.13, h: 0.7 + Math.random() * 1.5, w: 2 + Math.random() * 4 }));
    S0.frustumCulled = false, E0.forEach((z0, V0) => S0.setColorAt(V0, i.set(["#8a837e", A0.rocha, "#a59a90", A0.argila][V0 % 4]))), P(S0, R0, (z0) => {
      let V0 = z0 ** 0.7, G0 = Math.max(0, (z0 - 0.86) / 0.14);
      E0.forEach((I0, oe) => {
        r.setFromEuler(new Ia(z0 * I0.w, I0.a, z0 * I0.w * 0.7));
        let Ee = I0.s * Math.min(1, z0 * 7);
        S0.setMatrixAt(oe, n.compose(Me(t0.p.x + Math.sin(I0.a + z0 * 0.6) * I0.r, I0.h * V0 * (1 - G0) + 0.06, t0.p.z + Math.cos(I0.a + z0 * 0.6) * I0.r), r, s.setScalar(Ee)));
      }), S0.instanceMatrix.needsUpdate = true;
    });
  }, laje(t0, R0, v0, S0) {
    let E0 = new Te(), z0 = new Te(), V0 = Math.atan2(R0.x, R0.z), G0 = new k0(L0, p({ vertexColors: true, color: "#8d8883", opacity: 1, depthWrite: true })), I0 = new k0(L0, x0.clone()), oe = new k0(L0, Gt({ color: A0.golpe }));
    I0.scale.setScalar(1.05), oe.scale.set(1.02, 1.02, 0.4), z0.add(G0, I0, oe), E0.add(z0), E0.rotation.y = V0;
    let Ee = false, fe = false;
    ce(t0, 1.1, A0.argila), f.solta(Me(t0.x, 0.2, t0.z), 14, ["#8a837e", A0.rocha, A0.argila], { f: 6, cima: 2.6, t: 0.15, d: 0.7, g: 14, dir: R0 }), P(E0, 0.62, (At) => {
      let dt = At * 0.62, m0 = Math.min(v0, dt * 14);
      if (E0.position.set(t0.x + R0.x * m0, 0, t0.z + R0.z * m0), z0.position.y = 0.95 + Math.sin(Math.min(1, dt * 6) * 1.57) * 0.25, z0.rotation.set(0.25 + dt * 5, 0, 0.12), oe.material.opacity = 0.5, !Ee && At > 0 && (Ee = S0(m0)), !fe && (m0 >= v0 * 0.98 || Ee === "bateu")) {
        fe = true, E0.visible = false;
        let O0 = Me(E0.position.x, 1.1, E0.position.z);
        W(O0, A0.forte, 1.5), H(O0, A0.golpe, 0.3, 1.9, 0.36), f.solta(O0, 24, ["#8a837e", A0.rocha, "#a59a90", A0.argila], { f: 9, t: 0.2, d: 0.7, g: 12, dir: R0, raio: 0.4 }), R(O0, 26, [A0.golpe, A0.forte, A0.claro, A0.argila], { f: 10, t: 0.22, dir: R0, alonga: 1.8, d: 0.5, g: 5, raio: 0.35 });
      }
    });
  }, sulco(t0) {
    for (let R0 of ["Left", "Right"]) {
      let v0 = Me();
      t0.osso(R0 + "ToeBase", v0);
      let S0 = new k0(ge, Sa({ color: "#2a2420" }));
      S0.position.set(v0.x, 0.03, v0.z), S0.rotation.y = t0.raiz.rotation.y + (Math.random() - 0.5) * 0.3, S0.renderOrder = 1, P(S0, 1.6, (E0) => {
        S0.material.opacity = 0.7 * (1 - ze((E0 - 0.5) / 0.5));
      }), R(Me(v0.x, 0.08, v0.z), 1, [A0.poeira, "#c2ad93"], { f: 2, g: 3, t: 0.13, d: 0.45, cima: 1.4 });
    }
  }, parede(t0, R0) {
    let v0 = Me(t0.x, 1.4, t0.z), S0 = new Te(), E0 = 0.62, z0 = Math.atan2(R0.x, R0.z);
    S0.position.copy(v0).addScaledVector(R0, -0.35), S0.rotation.y = z0;
    let V0 = [[0, 0], ...Array.from({ length: 6 }, (G0, I0) => [Math.sin(I0 * 1.0472) * E0 * 1.76, Math.cos(I0 * 1.0472) * E0 * 1.76]), ...Array.from({ length: 6 }, (G0, I0) => [Math.sin(I0 * 1.0472 + 0.5236) * E0 * 3.05, Math.cos(I0 * 1.0472 + 0.5236) * E0 * 3.05])].map(([G0, I0], oe) => {
      let Ee = oe ? oe < 7 ? 0.5 : 0.22 : 0.85, fe = new k0(I, Sa({ color: oe ? A0.energia : A0.gelo, side: Tt })), At = new k0(U, Gt({ color: oe ? A0.energia : "#ffffff", side: Tt }));
      for (let dt of [fe, At]) dt.position.set(G0, I0, 0), dt.scale.setScalar(E0 * 0.97), dt.renderOrder = 6, S0.add(dt);
      return [fe, At, Ee, Math.hypot(G0, I0)];
    });
    P(S0, 10 / 60, (G0) => {
      for (let [I0, oe, Ee, fe] of V0) {
        let At = Ee * (1 - G0) * (G0 * 9 > fe ? 1 : 0.25);
        I0.material.opacity = At * 0.45, oe.material.opacity = At;
      }
    }), ce(t0, 1.5, A0.golpe), f.solta(v0, 18, ["#a59a90", A0.poeira, A0.rocha], { f: 7, t: 0.16, dir: R0, d: 0.7, g: 13, raio: 0.4 });
  }, cratera(t0, R0, v0 = A0.golpe) {
    for (; M0.length > 5; ) M0.shift().fim = true;
    let S0 = { fim: false }, E0 = new Te(), z0 = 8, V0 = Array.from({ length: z0 }, (Ce, Qe) => (Qe + Math.random() * 0.6) / z0 * 6.283), G0 = (Ce, Qe) => [Math.sin(V0[Ce % z0]) * Qe, 0, Math.cos(V0[Ce % z0]) * Qe], I0 = V0.map(() => R0 * (0.3 + Math.random() * 0.16)), oe = V0.map(() => R0 * (0.72 + Math.random() * 0.36)), Ee = [], fe = [], At = new W0(), dt = (Ce, Qe, ut, gt) => {
      Ee.push(...Ce, ...Qe, ...ut), At.set(gt);
      for (let je = 0; je < 3; je++) fe.push(At.r, At.g, At.b);
    };
    for (let Ce = 0; Ce < z0; Ce++) {
      let Qe = (Ce + 1) % z0, ut = ["#4c4a4d", "#575559", "#3f3d41"][Ce % 3];
      dt([0, 0, 0], G0(Ce, I0[Ce] * 0.94), G0(Qe, I0[Qe] * 0.94), ut);
      let gt = G0(Ce, I0[Ce]), je = G0(Qe, I0[Qe]), qt = G0(Ce, oe[Ce] * 0.86), ua = G0(Qe, oe[Qe] * 0.8), ya = (Ka, ir, Lt) => Ka.map((Wt, Qt) => Wt + (ir[Qt] - Wt) * Lt);
      Ce % 3 && (dt(ya(gt, je, 0.08), ya(qt, ua, 0.06), ya(gt, je, 0.92), Ce % 2 ? "#5d5b5e" : "#535155"), dt(ya(gt, je, 0.92), ya(qt, ua, 0.06), ya(qt, ua, 0.94), Ce % 2 ? "#646165" : "#5a585b"));
    }
    let m0 = new ue();
    m0.setAttribute("position", new Z0(Ee, 3)), m0.setAttribute("color", new Z0(fe, 3));
    let O0 = new k0(m0, Sa({ vertexColors: true, side: Tt }));
    O0.position.y = 0.021;
    let se = [], te = [];
    for (let Ce = 0; Ce < z0; Ce++) {
      let Qe = V0[Ce], ut = R0 * 0.06;
      for (let gt = 0; gt < 6; gt++) {
        let je = R0 * 0.045 * (1 - gt / 5.4), qt = se.length / 3;
        se.push(Math.sin(Qe) * ut - Math.cos(Qe) * je, 0, Math.cos(Qe) * ut + Math.sin(Qe) * je, Math.sin(Qe) * ut + Math.cos(Qe) * je, 0, Math.cos(Qe) * ut - Math.sin(Qe) * je), gt && te.push(qt - 2, qt - 1, qt, qt, qt - 1, qt + 1), ut += oe[Ce] / 4.4, Qe += (Math.random() - 0.5) * 0.34;
      }
    }
    let ae = new ue();
    ae.setAttribute("position", new Z0(se, 3)), ae.setIndex(te);
    let $e = new k0(ae, Sa({ color: "#17141a", side: Tt })), at = new k0(ae, Gt({ color: v0, side: Tt }));
    $e.position.y = 0.025, at.position.y = 0.029, O0.renderOrder = 1, $e.renderOrder = 2, at.renderOrder = 3, E0.position.set(t0.x, 0, t0.z), E0.add(O0, $e, at);
    for (let Ce of [O0, $e]) Ce.userData.proprio = true;
    M0.push(S0);
    let Ke = 1;
    P(E0, 6, (Ce, Qe) => {
      S0.fim && (Ke = Math.max(0, Ke - Qe * 3));
      let ut = Math.min(1, Ce * 60 + 0.15), gt = Ke * (1 - ze((Ce - 0.78) / 0.22));
      if (E0.scale.set(ut, 1, ut), O0.material.opacity = 0.62 * gt, $e.material.opacity = 0.85 * gt, at.material.opacity = 0.9 * gt * (1 - ze(Ce / 0.12)), Ce >= 1) {
        let je = M0.indexOf(S0);
        je >= 0 && M0.splice(je, 1);
      }
    });
  }, agulha(t0, R0, v0, S0, E0) {
    let z0 = new Te(), V0 = new k0(K0, p({ vertexColors: true, color: A0.acido, opacity: 1, depthWrite: true })), G0 = new k0(K0, x0.clone());
    G0.scale.set(1.35, 1.04, 1.35), z0.add(V0, G0);
    let I0 = t0.clone().add(Me((S0 - 1) * 0.55, 1.25 + (S0 === 1 ? 0.3 : 0), 0)), oe = Me(), Ee = t0.clone(), fe = Me(), At = false;
    P(z0, v0, (dt, m0) => {
      (dt < 0.6 || !At) && (oe.copy(R0()), At = dt >= 0.6);
      let O0 = 1 - dt;
      fe.copy(t0).multiplyScalar(O0 * O0).addScaledVector(I0, 2 * O0 * dt).addScaledVector(oe, dt * dt), z0.position.copy(fe), fe.distanceToSquared(Ee) > 1e-6 && z0.quaternion.setFromUnitVectors(c, s.copy(fe).sub(Ee).normalize()), Ee.copy(fe), m0 && R(fe, 1, [A0.acido, A0.bile], { f: 0.7, g: 0, t: 0.1, d: 0.25, raio: 0.04 });
    }, () => E0(fe));
  }, detona(t0) {
    W(t0, A0.bile, 1.1), H(t0, A0.acido, 0.2, 1.5, 0.36), q(t0, Me(0, 0.4, 0), 7, { f: 3, r: 0.2, d: 0.7, abre: 1, atrito: 3, cor: be }), R(t0, 14, [A0.acido, A0.bile, A0.lodo], { f: 6.5, t: 0.17, d: 0.6, g: 11, cima: 1.4, alonga: 1 });
  }, coluna(t0, R0, v0) {
    let S0 = new Te(), E0 = 5, z0 = Array.from({ length: E0 }, (G0, I0) => {
      let oe = new k0(Q0, Sa({ color: [A0.lodo, A0.acido, A0.bile, A0.acido, A0.lodo][I0] }));
      return oe.rotation.y = I0 * 0.7, S0.add(oe), oe;
    });
    S0.position.set(t0.x, 0, t0.z), H(t0, A0.acido, 1.3, 0.5, R0, { chao: true }), H(t0, A0.bile, 1, 0.3, R0, { chao: true, fino: true });
    let V0 = false;
    P(S0, R0 + 0.6, (G0) => {
      let I0 = G0 * (R0 + 0.6) - R0, oe = ze(I0 / 0.6);
      if (S0.visible = I0 > 0, I0 > 0 && !V0) {
        V0 = true, W(Me(t0.x, 0.6, t0.z), A0.bile, 1.6), H(t0, A0.acido, 0.4, 2.2, 0.45, { chao: true }), ce(t0, 1.4, A0.lodo);
        for (let fe = 0.2; fe < 3.2; fe += 0.5) R(Me(t0.x, fe, t0.z), 6, [A0.acido, A0.bile, A0.lodo], { f: 5, cima: 3, t: 0.18, d: 0.8, g: 12, raio: 0.4, alonga: 1 });
        q(Me(t0.x, 0.8, t0.z), Me(0, 1, 0), 12, { f: 4, r: 0.26, d: 0.9, abre: 0.6, atrito: 2.6, cor: be }), v0();
      }
      let Ee = 1 - (1 - Math.min(1, I0 / 0.12)) ** 2;
      z0.forEach((fe, At) => {
        let dt = (0.95 - At * 0.15) * (1 - oe * 0.75);
        fe.scale.set(dt, (3.4 - At * 0.35) * Ee * (1 - oe * 0.25), dt), fe.rotation.y += 0.09 * (At % 2 ? 1 : -1), fe.material.opacity = 0.75 * (1 - oe) ** 1.2;
      });
    });
  }, ruptura(t0) {
    let R0 = new Te(), v0 = new k0(Ne, Sa({ color: A0.bile })), S0 = new k0(Ne, Sa({ color: "#2c3417" })), E0 = Me();
    S0.scale.setScalar(1.16), S0.position.z = -0.02, R0.add(S0, v0), v0.renderOrder = S0.renderOrder = 6, P(R0, 0.5, (z0) => {
      t0.b.osso("Spine2", E0), R0.position.copy(E0), R0.quaternion.copy(e.quaternion), R0.position.addScaledVector(Me(0, 0, 1).applyQuaternion(e.quaternion), 0.9);
      let V0 = z0 < 0.2 ? 0.4 + z0 * 4 : 1.2 + (z0 - 0.2) * 0.35;
      R0.scale.setScalar(V0 * 0.62), R0.rotateZ(z0 * 0.7), v0.material.opacity = S0.material.opacity = 1 - ze((z0 - 0.4) / 0.6);
    }), t0.b.osso("Spine2", E0), q(E0, Me(0, 0.3, 0), 12, { f: 3.2, r: 0.2, d: 0.85, abre: 1, atrito: 3, cor: be, raio: 0.3 }), R(E0, 18, [A0.acido, A0.bile, A0.lodo], { f: 5, t: 0.15, d: 0.8, g: 11, raio: 0.35, alonga: 0.9 }), H(E0, A0.acido, 0.3, 1.5, 0.4);
  }, goteja(t0, R0 = 2) {
    R(t0, R0, [A0.acido, A0.bile, A0.lodo], { f: 1.2, g: 9, t: 0.11, d: 0.5, raio: 0.16, cima: 0.1 });
  }, carrega(t0, R0, [v0, S0, E0] = [A0.energia, A0.gelo, A0.aco]) {
    for (let [z0, V0, G0] of [[0.75, 0, E0], [0.55, 0.05, S0], [0.95, 0.1, v0]]) {
      let I0 = new k0(U, Gt({ color: G0 }));
      I0.renderOrder = 5, P(I0, 0.34 + V0, (oe) => {
        I0.position.copy(t0).addScaledVector(R0, 0.12 + oe * 0.5), I0.rotation.y = Math.atan2(R0.x, R0.z), I0.scale.setScalar(z0 * (0.7 + 0.5 * oe)), I0.material.opacity = (1 - oe) ** 1.2;
      });
    }
    x.solta(t0, 14, [E0, S0, "#fff3d2"], { f: 6, t: 0.12, dir: R0, d: 0.4, g: 4, alonga: 1.2 });
  }, crava(t0, R0, v0) {
    let S0 = Me();
    t0.osso("Spine2", S0), W(R0, A0.forte, 0.8);
    for (let [E0, z0] of [[0.34, A0.forte], [0.22, A0.claro]]) {
      let V0 = new k0(D0, Gt({ color: z0 }));
      V0.renderOrder = 6;
      let G0 = v0 * 2.09;
      P(V0, 0.6, (I0) => {
        t0.osso("Spine2", S0), V0.position.set(S0.x + Math.cos(G0) * 0.42, S0.y + 0.1 + Math.sin(G0) * 0.4, S0.z + Math.sin(G0) * 0.2);
        let oe = E0 * (I0 < 0.2 ? 1.6 - I0 * 3 : 1);
        V0.scale.set(oe * 0.32, oe, oe * 0.32), V0.material.opacity = 1 - I0 ** 3;
      });
    }
    R(R0, 8, [A0.forte, A0.claro, A0.golpe], { f: 4, t: 0.1, d: 0.4, g: 3, alonga: 1.6 });
  }, explodeRunas(t0, R0) {
    let v0 = Me();
    t0.osso("Spine2", v0), W(v0, A0.claro, 1.8), H(v0, A0.forte, 0.3, 2.1, 0.42), H(v0, A0.carmesim, 0.2, 1.6, 0.5, { fino: true });
    for (let S0 = 0; S0 < 3; S0++) K(v0, S0 % 2 ? A0.carmesim : A0.forte, 0.3 + S0 * 0.1, 1 + S0 * 0.35, 0.4 + S0 * 0.06, S0 % 2 === 1);
    M.solta(v0, 12, [A0.forte, A0.claro, A0.golpe], { f: 7, t: 0.11, d: 0.7, g: 6 }), R(v0, 26, [A0.forte, A0.carmesim, A0.claro], { f: 9, t: 0.18, d: 0.5, g: 5, alonga: 1.9 });
  }, reuneOuro(t0, R0) {
    let v0 = Me(), S0 = Me(), E0 = Array.from({ length: 16 }, () => ({ v: Me().randomDirection().multiplyScalar(0.7 + Math.random() * 0.8), t: Math.random() * 0.5, u: Math.random() })), z0 = new xt(D0, Gt({ color: A0.forte }), 16);
    z0.frustumCulled = false, z0.renderOrder = 5, P(z0, R0, (V0) => {
      t0.gume("Left", v0, S0), E0.forEach((G0, I0) => {
        let oe = ze((V0 - G0.t) / (1 - G0.t)), Ee = 0.07 * Math.sin(oe * Math.PI);
        s.copy(v0).lerp(S0, G0.u).addScaledVector(G0.v, 1 - oe * oe), z0.setMatrixAt(I0, n.compose(s, z0.quaternion, Me(Ee * 0.5, Ee * 1.6, Ee * 0.5)));
      }), z0.instanceMatrix.needsUpdate = true;
    });
  }, brasasDaLanca(t0) {
    let R0 = Me(), v0 = Me();
    t0.gume("Left", R0, v0), R0.lerp(v0, Math.random()), R(R0, 1, [A0.forte, A0.golpe, A0.carmesim], { f: 1.2, g: 3, t: 0.1, d: 0.45, raio: 0.16 });
  }, rastroDeLuz(t0) {
    let R0 = Me(), v0 = Me();
    t0.haste(R0, v0), R(v0, 2, [A0.forte, A0.carmesim, A0.claro], { f: 0.8, g: 0, t: 0.12, d: 0.35, raio: 0.1, alonga: 1.4 });
  }, cravada(t0, R0, v0) {
    [[A0.carmesim, 1.06, 0.5, false], [A0.forte, 0.92, 0.42, false], [A0.golpe, 0.74, 0.46, true], [A0.claro, 0.52, 0.36, true]].forEach(([S0, E0, z0, V0]) => H(t0, S0, 0.3, R0 * E0, z0, { chao: true, fino: V0 })), ce(t0, R0 * 0.62, A0.golpe), W(Me(t0.x, 0.5, t0.z), A0.forte, 2), f.solta(Me(t0.x, 0.15, t0.z), 18, ["#8a837e", A0.rocha, "#a59a90"], { f: 7, cima: 3, t: 0.16, d: 0.8, g: 15, raio: 0.4 });
    for (let S0 = 0; S0 < 18; S0++) {
      let E0 = S0 / 18 * 6.283;
      R(Me(t0.x + Math.cos(E0) * 0.7, 0.2, t0.z + Math.sin(E0) * 0.7), 2, S0 % 3 ? [A0.forte, A0.golpe] : [A0.carmesim, "#ff6a5c"], { f: 9, g: 6, t: 0.18, dir: Me(Math.cos(E0), 0.3, Math.sin(E0)), d: 0.5, alonga: 2.2, raio: 0.12 });
    }
    v0 && He.fio(v0, [A0.claro, A0.forte], ["Left"], 0.5);
  }, finca(t0, R0, v0) {
    for (let S0 = 0; S0 < 3; S0++) H(t0, [A0.golpe, A0.forte, A0.claro][S0], 0.3, R0 * (1.05 - S0 * 0.2), 0.42 + S0 * 0.07, { chao: true, fino: S0 > 0 });
    ce(t0, 1.7, A0.golpe), W(Me(t0.x, 0.3, t0.z), A0.forte, 1.4), f.solta(Me(t0.x, 0.15, t0.z), 12, ["#8a837e", A0.rocha, "#a59a90"], { f: 6, cima: 2.4, t: 0.14, d: 0.7, g: 15, raio: 0.25 });
    for (let S0 = 0; S0 < 14; S0++) {
      let E0 = S0 / 14 * 6.283;
      R(Me(t0.x + Math.cos(E0) * 0.5, 0.2, t0.z + Math.sin(E0) * 0.5), 2, [A0.golpe, A0.forte, A0.claro], { f: 8, g: 6, t: 0.16, dir: Me(Math.cos(E0), 0.22, Math.sin(E0)), d: 0.42, alonga: 2, raio: 0.1 });
    }
    He.fio(v0, [A0.forte, A0.golpe], ["Left"], 0.45);
  }, muralha(t0, R0, v0) {
    let S0 = new Te(), E0 = 0.6, z0 = [[0, 0], [1, 0.5], [-1, 0.5], [1, -0.5], [-1, -0.5], [2, 0], [-2, 0]].map(([V0, G0], I0) => {
      let oe = new k0(I, Sa({ color: I0 ? A0.energia : A0.gelo })), Ee = new k0(F, Gt({ color: I0 ? A0.energia : A0.aco }));
      for (let fe of [oe, Ee]) fe.position.set(V0 * E0 * 1.55, G0 * E0 * 1.8, -Math.abs(V0) * 0.22), fe.rotation.set(0, V0 * 0.2, 0), fe.scale.setScalar(E0), fe.renderOrder = 5, S0.add(fe);
      return [oe, Ee, Math.abs(V0)];
    });
    S0.rotation.y = Math.atan2(R0.x, R0.z), P(S0, 0.46, (V0) => {
      let G0 = 1 - (1 - V0) ** 2;
      S0.position.copy(t0).addScaledVector(R0, G0 * v0 * 0.9), S0.scale.setScalar(0.7 + 0.5 * G0);
      for (let [I0, oe, Ee] of z0) {
        let fe = ze(V0 * 9 - Ee) * (1 - V0) ** 1.1;
        I0.material.opacity = fe * 0.34, oe.material.opacity = fe;
      }
    }), W(t0, A0.gelo, 1.9), H(t0, A0.energia, 0.5, v0, 0.45, { chao: true }), x.solta(t0, 34, [A0.aco, A0.gelo, A0.energia], { f: 11, t: 0.15, dir: R0, d: 0.5, firme: 0.7 });
  }, pulso(t0, R0, v0) {
    for (let S0 = 0; S0 < 4; S0++) {
      let E0 = new k0(S0 % 2 ? U : F, Gt({ color: [A0.energia, A0.gelo, A0.aco, A0.energia][S0] })), z0 = S0 * 0.035;
      E0.renderOrder = 5, P(E0, 0.4 + z0, (V0) => {
        let G0 = Math.max(0, V0 * (0.4 + z0) - z0) / 0.4;
        E0.visible = G0 > 0, E0.position.copy(t0).addScaledVector(R0, G0 * v0 * 0.85), E0.rotation.y = Math.atan2(R0.x, R0.z), E0.scale.setScalar(0.5 + G0 * 1.55), E0.material.opacity = (1 - G0) ** 1.1;
      });
    }
    W(t0, A0.gelo, 1.3), H(t0, A0.energia, 0.5, v0, 0.45, { chao: true }), x.solta(t0, 22, [A0.aco, A0.gelo, A0.energia], { f: 11, t: 0.15, dir: R0, d: 0.42, g: 1, alonga: 1.8 });
  }, apara(t0, R0, v0 = A0.energia) {
    W(t0, v0, 1.35), H(t0, v0, 0.2, 1.7, 0.4), H(t0, A0.claro, 0.15, 1.15, 0.3, { fino: true }), x.solta(t0, 16, [v0, "#ffffff", A0.gelo], { f: 9, t: 0.13, dir: R0, d: 0.4, g: 5, alonga: 1.8 });
  }, fantasma(t0, R0 = [A0.carmesim, "#6d707c"], v0 = 0.34, S0 = 0.55) {
    let E0 = ke.length, z0 = new xt(D0, Sa({ color: "#ffffff" }), E0), V0 = Me(), G0 = Me(), I0 = Me();
    ke.forEach(([oe, Ee, fe], At) => {
      t0.osso(oe, V0), Ee ? t0.osso(Ee, G0) : G0.copy(V0).add(Me(0, 0.34, 0)), I0.copy(G0).sub(V0);
      let dt = I0.length() || 0.1;
      r.setFromUnitVectors(c, I0.divideScalar(dt)), z0.setMatrixAt(At, n.compose(V0.lerp(G0, 0.5), r, s.set(fe, dt * 0.62, fe))), z0.setColorAt(At, i.set(R0[At % R0.length]));
    }), z0.frustumCulled = false, z0.renderOrder = 2, P(z0, v0, (oe) => {
      z0.material.opacity = S0 * (1 - oe) ** 1.3;
    });
  }, fio(t0, [R0, v0] = ["#ff5a62", A0.carmesim], S0 = ["Left", "Right"], E0 = 0.3) {
    let z0 = new Te(), V0 = Me(), G0 = Me(), I0 = S0.map((oe) => {
      let Ee = new k0(ne, Gt({ color: R0 })), fe = new k0(ne, Gt({ color: v0 }));
      return z0.add(Ee, fe), [oe, Ee, fe];
    });
    P(z0, E0, (oe) => {
      let Ee = Math.min(1, oe / 0.35);
      for (let [fe, At, dt] of I0) {
        t0.gume(fe, V0, G0);
        let m0 = V0.distanceTo(G0), O0 = G0.clone().sub(V0).normalize();
        r.setFromUnitVectors(c, O0), At.position.copy(V0).lerp(G0, Ee), At.quaternion.copy(r), At.scale.set(0.13, 0.26, 0.13), At.material.opacity = 1 - ze((oe - 0.3) / 0.4), dt.position.copy(V0).lerp(G0, Ee * 0.5), dt.quaternion.copy(r), dt.scale.set(0.05, m0 * Ee * 0.52 + 0.01, 0.05), dt.material.opacity = 0.9 * (1 - oe);
      }
    });
  }, pegada(t0, R0) {
    for (let v0 = 0; v0 < 2; v0++) {
      let S0 = new k0(Le, Sa({ color: v0 ? "#7b7e8a" : A0.carmesim }));
      S0.rotation.set(-Math.PI / 2, 0, Math.atan2(-R0.x, -R0.z) + (Math.random() - 0.5) * 0.7), S0.position.set(t0.x + (Math.random() - 0.5) * 0.25, 0.035 + v0 * 4e-3, t0.z + (Math.random() - 0.5) * 0.25);
      let E0 = 0.1 + Math.random() * 0.09;
      S0.renderOrder = 2, P(S0, 0.5, (z0) => {
        S0.scale.setScalar(E0 * (1 + z0 * 0.4)), S0.material.opacity = 0.85 * (1 - z0);
      });
    }
  }, sangra(t0) {
    let R0 = Me(t0.x, t0.y + 1.1 + Math.random() * 0.6, t0.z);
    R(R0, 4, [A0.carmesim, A0.sangue, A0.prata], { f: 1.8, g: 9, t: 0.1, d: 0.5, raio: 0.28, cima: 0.3, alonga: 1 });
  }, marcaX(t0, R0, v0, S0) {
    let E0 = Math.atan2(R0.x, R0.z);
    for (let z0 of [1, -1]) {
      let V0 = new k0(ne, Gt({ color: A0.carmesim })), G0 = new k0(ne, Gt({ color: "#ffffff" }));
      G0.scale.set(0.4, 1, 0.4), V0.add(G0), V0.position.set(t0.x, 0.06, t0.z), V0.rotation.set(Math.PI / 2, 0, -(E0 + z0 * 0.75)), V0.renderOrder = 4, P(V0, S0 + 0.25, (I0) => {
        let oe = I0 * (S0 + 0.25), Ee = Math.min(1, oe / 0.05);
        V0.scale.set(0.12, v0 * Ee, 0.12), V0.material.opacity = G0.material.opacity = oe < S0 ? 1 : 1 - (oe - S0) / 0.25;
      });
    }
    R(Me(t0.x, 0.15, t0.z), 14, [A0.prata, "#b9bec9", A0.carmesim], { f: 6, cima: 1.6, t: 0.14, d: 0.4, g: 9, alonga: 2 });
  }, execucao(t0, R0) {
    let v0 = new Te(), S0 = 18, E0 = Array.from({ length: S0 }, (z0, V0) => {
      let G0 = new k0(Le, Gt({ color: V0 % 3 ? A0.carmesim : "#ff7a7f" })), I0 = V0 / S0 * 6.283, oe = 0.5 + Math.random() * 0.5;
      return G0.userData = { a: I0, r: oe, h: 0.4 + Math.random() * 1.7, s: 0.16 + Math.random() * 0.2, g: Math.random() * 6 }, v0.add(G0), G0;
    });
    v0.position.set(t0.x, 0, t0.z), P(v0, 0.5, (z0) => {
      let V0 = 1 - (1 - z0) ** 3;
      for (let G0 of E0) {
        let I0 = G0.userData;
        G0.position.set(Math.sin(I0.a) * I0.r * R0 * V0, I0.h * V0 + 0.15, Math.cos(I0.a) * I0.r * R0 * V0), G0.quaternion.copy(e.quaternion), G0.rotateZ(I0.g + z0 * 3), G0.scale.setScalar(I0.s * (1 - z0 * 0.6)), G0.material.opacity = 1 - z0 * z0;
      }
    }), W(Me(t0.x, 0.9, t0.z), A0.carmesim, 2.1), H(t0, A0.carmesim, 0.4, R0 * 1.1, 0.42, { chao: true }), H(t0, A0.prata, 0.3, R0 * 0.8, 0.32, { chao: true, fino: true }), R(Me(t0.x, 0.5, t0.z), 34, [A0.carmesim, "#ff7a7f", A0.sangue, A0.prata], { f: 11, cima: 1.8, t: 0.24, d: 0.55, g: 7, alonga: 0.8, raio: 0.3 });
  }, fumoDeEter(t0, R0, v0 = 2) {
    M.solta(t0, v0, zt, { f: 1.6, g: -1.2, t: 0.1, d: 0.5, dir: R0, raio: 0.36, cima: 0.6 }), Math.random() < 0.4 && M.solta(t0, 1, [A0.eter], { f: 1.4, g: -1, t: 0.05, d: 0.5, dir: R0, raio: 0.4 });
  }, espectro(t0) {
    let R0 = ke.length, v0 = new Te(), S0 = new xt(D0, Sa({ color: "#ffffff" }), R0), E0 = new xt(D0, Gt({ color: A0.magenta, side: Pt }), R0), z0 = Me(), V0 = Me(), G0 = Me();
    ke.forEach(([I0, oe, Ee], fe) => {
      t0.osso(I0, z0), oe ? t0.osso(oe, V0) : V0.copy(z0).add(Me(0, 0.34, 0)), G0.copy(V0).sub(z0);
      let At = G0.length() || 0.1;
      r.setFromUnitVectors(c, G0.divideScalar(At)), z0.lerp(V0, 0.5), S0.setMatrixAt(fe, n.compose(z0, r, s.set(Ee, At * 0.62, Ee))), S0.setColorAt(fe, i.set(zt[fe % 4])), E0.setMatrixAt(fe, n.compose(z0, r, s.set(Ee + 0.035, At * 0.62 + 0.05, Ee + 0.035)));
    }), S0.frustumCulled = E0.frustumCulled = false, E0.renderOrder = 2, S0.renderOrder = 3, v0.add(E0, S0), P(v0, 0.42, (I0) => {
      S0.material.opacity = 0.8 * (1 - I0) ** 1.1, E0.material.opacity = 0.85 * (1 - I0) ** 1.6;
    });
  }, eter(t0, R0) {
    let v0 = Me(), S0 = Math.random() < 0.5 ? "Left" : "Right";
    t0.osso(["Head", S0 + "Arm", S0 + "ForeArm", "Spine2", S0 + "Hand"][Math.floor(Math.random() * 5)], v0), Math.random() < 0.5 ? R(v0, 1, [A0.eter, A0.magenta, A0.nucleo], { f: 0.6, g: -1.6, t: 0.058, d: 0.8, raio: 0.22 }) : M.solta(v0, 1, R0 ? [A0.nucleo, A0.magenta] : [A0.eter, A0.nucleo], { f: 0.5, g: -1.4, t: 0.029, d: 0.85, raio: 0.22 });
  }, atica(t0, R0) {
    let v0 = Me();
    t0.osso("Spine2", v0), K(v0, A0.eter, 0.3, 0.75 + R0 * 0.2, 0.3, true), R(v0, 5, [A0.eter, A0.magenta], { f: 3, g: 0, t: 0.1, d: 0.4, raio: 0.3 });
  }, uivo(t0) {
    let R0 = Me(), v0 = Me();
    t0.osso("Head", R0), W(R0.clone().setY(R0.y + 0.12), A0.nucleo, 0.8);
    for (let [S0, E0] of [A0.magenta, A0.nucleo, A0.eter].entries()) K(R0, E0, 0.25, 0.8 + S0 * 0.35, 0.36 + S0 * 0.12, S0 > 0);
    t0.osso("Spine2", v0), x.solta(v0.clone().addScaledVector(Me(Math.sin(t0.raiz.rotation.y), 0, Math.cos(t0.raiz.rotation.y)), 0.35), 18, [A0.eter, A0.nucleo, A0.magenta, "#ffffff"], { f: 4.5, t: 0.09, d: 0.45, g: 6, alonga: 1.2, raio: 0.2 }), H(t0.raiz.position, A0.eter, 0.4, 2, 0.5, { chao: true, lados: 6, fino: true });
  }, braceletes(t0) {
    let R0 = Me();
    for (let v0 of ["Left", "Right"]) t0.osso(v0 + "Hand", R0), W(R0, A0.nucleo, 0.7), M.solta(R0, 4, [A0.nucleo, "#c9f6ff"], { f: 3.5, g: 2, t: 0.06, d: 0.45 });
  }, suga(t0, R0, v0 = 12, rubra=false) {
    let S0 = new xt(D0, Sa({ color: "#ffffff" }), v0), E0 = Array.from({ length: v0 }, () => ({ a: Me().randomDirection().multiplyScalar(0.35 + Math.random() * 0.75), t: Math.random() * 0.35, s: 0.035 + Math.random() * 0.045 })), z0 = t0.clone(), V0 = Me(), G0 = Me();
    E0.forEach((I0, oe) => S0.setColorAt(oe, i.set((rubra?["#e4000b","#030000","#8c0003","#f41010"]:[A0.nucleo, A0.magenta, A0.eter, "#d8fbff"])[oe % 4]))), S0.frustumCulled = false, S0.renderOrder = 6, P(S0, rubra?.36:.62, (I0) => {
      V0.copy(R0()), E0.forEach((oe, Ee) => {
        let fe = ze((I0 - oe.t) / 0.62), At = fe * fe * (3 - 2 * fe);
        G0.copy(z0).lerp(V0, At).addScaledVector(oe.a, Math.sin(Math.min(1, fe * 1.1) * Math.PI)), r.setFromAxisAngle(c, I0 * 14 + Ee), S0.setMatrixAt(Ee, n.compose(G0, r, s.set(oe.s, oe.s * 1.9, oe.s).multiplyScalar(fe >= 1 ? 0 : Math.min(1, I0 * 9))));
      }), S0.instanceMatrix.needsUpdate = true, S0.material.opacity = 0.95;
    }, () => rubra?rubro(R0(),.4,false):H(R0(), A0.nucleo, 0.15, 0.6, 0.22, { fino: true }));
  }, mascara(t0, R0) {
    let v0 = Me(), S0 = new k0(ne, Gt({ color: A0.nucleo }));
    t0.osso("Head", v0), v0.y += 0.14, S0.position.copy(v0).lerp(R0, 0.5), S0.quaternion.setFromUnitVectors(c, Me().copy(R0).sub(v0).normalize());
    let E0 = v0.distanceTo(R0);
    P(S0, 0.3, (z0) => {
      S0.scale.set(0.11 * (1 - z0), E0 * 0.55, 0.11 * (1 - z0)), S0.material.opacity = 1 - z0;
    }), W(v0, A0.nucleo, 0.9), K(R0, A0.nucleo, 0.9, 0.2, 0.3, true);
  }, reune(t0, R0) {
    let v0 = Me(), S0 = 0;
    P(new Te(), R0, (E0, z0) => {
      if (S0 -= z0, !z0 || S0 > 0) return;
      S0 = 0.012, t0.osso("Spine1", v0);
      let V0 = Me().randomDirection(), G0 = v0.clone().addScaledVector(V0, 1.1);
      R(G0, 1, [A0.eter, A0.magenta, A0.nucleo], { f: 0.1, g: 0, t: 0.12, d: 0.24, raio: 0.02, alonga: 1.6 }), d.ultimo.v.copy(V0).multiplyScalar(-4.6);
    });
  }, fenda(t0, R0) {
    let v0 = Me(), S0 = Me();
    for (let z0 of ["Left", "Right"]) t0.osso(z0 + "Foot", v0), S0.add(v0), W(v0, A0.nucleo, 0.75), R(v0, 9, [A0.nucleo, "#d8fbff", A0.eter], { f: 7, g: 0, t: 0.14, d: 0.32, dir: R0, alonga: 2.6 });
    S0.multiplyScalar(0.5).addScaledVector(R0, 0.35);
    let E0 = Math.atan2(R0.x, R0.z);
    for (let [z0, V0] of [A0.nucleo, A0.magenta].entries()) {
      let G0 = new k0(new no(0.8 - z0 * 0.1, 0.96, 4, 1), Gt({ color: V0 }));
      G0.userData.proprio = true, G0.position.copy(S0), G0.rotation.set(0, E0, 0, "YXZ"), G0.renderOrder = 5, P(G0, 0.32 + z0 * 0.08, (I0) => {
        let oe = 0.3 + (1.1 + z0 * 0.5) * (1 - (1 - I0) ** 3);
        G0.scale.set(oe * 0.62, oe, 1), G0.material.opacity = (1 - I0) ** 1.2;
      });
    }
  }, dreno(t0, R0, v0) {
    for (let [E0, z0] of [A0.eter, A0.nucleo, A0.magenta].entries()) {
      let V0 = new k0(E0 ? Bt : st, Gt({ color: z0 }));
      V0.rotation.set(-Math.PI / 2, 0, R0 + E0 * Math.PI / 3), V0.position.set(t0.x, 0.05 + E0 * 0.012, t0.z), V0.renderOrder = 4, P(V0, 0.5 + E0 * 0.09, (G0) => {
        V0.scale.setScalar(0.3 + v0 * 1.5 * (1 - E0 * 0.14) * (1 - (1 - G0) ** 3)), V0.material.opacity = (1 - G0) ** 1.3;
      });
    }
    ce(t0, v0 * 0.8, A0.eter), W(Me(t0.x, 0.5, t0.z), A0.magenta, 1.6);
    let S0 = 12;
    for (let E0 = 0; E0 < S0; E0++) {
      let z0 = R0 + E0 / S0 * 6.283, V0 = Me(Math.sin(z0), 0, Math.cos(z0)), G0 = v0 * (0.55 + E0 % 2 * 0.22), I0 = new k0(ne, Sa({ color: E0 % 3 ? A0.eter : A0.nucleo }));
      I0.position.set(t0.x + V0.x * G0, 0, t0.z + V0.z * G0), I0.rotation.set(0.35, z0, 0, "YXZ"), I0.renderOrder = 5, P(I0, 0.44, (oe) => {
        let Ee = Math.min(1, oe * 6) * (1 - ze((oe - 0.45) / 0.55));
        I0.scale.set(0.13, 1.05 * Ee + 1e-3, 0.13), I0.material.opacity = 0.9;
      });
    }
    R(Me(t0.x, 0.4, t0.z), 28, [A0.eter, A0.magenta, A0.nucleo], { f: 8, cima: 1.8, t: 0.19, d: 0.55, g: 6, alonga: 1, raio: 0.4 }), M.solta(Me(t0.x, 0.3, t0.z), 16, [...zt, A0.eter], { f: 5, cima: 1.6, t: 0.13, d: 0.7, g: 5, raio: 0.4 });
  }, sopro(t0, R0, v0 = 5) {
    q(t0, R0, v0, { f: 4.5, r: 0.11, d: 0.45, abre: 0.3, atrito: 4, quente: 0.45 }), R(t0, 3, [A0.ambar, A0.brasa, A0.vapor], { f: 5, g: 0, t: 0.09, d: 0.25, dir: R0, alonga: 2 });
  }, alivio(t0, R0) {
    W(Me(t0.x, 1.5, t0.z), A0.ambar, 1.7);
    for (let [v0, S0, E0] of [[R0 * 1.1, A0.ambar, false], [R0 * 0.85, A0.vapor, true], [R0 * 1.3, A0.brasa, true]]) H(t0, S0, 0.4, v0, 0.5, { chao: true, fino: E0 });
    for (let v0 = 0; v0 < 26; v0++) {
      let S0 = v0 / 26 * 6.283, E0 = Me(Math.cos(S0), 0.12 + v0 % 3 * 0.28, Math.sin(S0));
      q(Me(t0.x + E0.x * 0.5, 0.5 + v0 % 3 * 0.55, t0.z + E0.z * 0.5), E0, 1, { f: 8.5, r: 0.27, d: 0.85, abre: 0.12, atrito: 3.6, sobe: 0.9, quente: 0.5 });
    }
    R(Me(t0.x, 1.2, t0.z), 22, [A0.ambar, A0.brasa, A0.vapor], { f: 9, t: 0.14, d: 0.45, g: 2, alonga: 2 });
  }, descarga(t0, R0) {
    W(t0, A0.ambar, 1.4), H(t0, A0.golpe, 0.3, 1.6, 0.36), q(t0, R0, 18, { f: 9, r: 0.22, d: 0.8, abre: 0.4, atrito: 4, quente: 0.5 }), R(t0, 18, [A0.ambar, A0.brasa, A0.vapor], { f: 10, t: 0.15, dir: R0, d: 0.4, g: 2, alonga: 2.4 });
  }, petalas: m, racha: ce, semeia(t0, R0, v0) {
    let S0 = Me(), E0 = v0 * 1.257 + 0.4, z0 = new k0(_, Sa({ color: v0 >= 4 ? "#ff5a4a" : A0.carmesim }));
    z0.renderOrder = 6, m(R0, 4, { f: 2.6 }), P(z0, 0.75, (V0) => {
      t0.osso("Spine2", S0), z0.position.set(S0.x + Math.cos(E0) * 0.4, S0.y + 0.12 + Math.sin(E0) * 0.4, S0.z + Math.sin(E0) * 0.15), z0.quaternion.copy(e.quaternion), z0.rotateZ(E0 - Math.PI / 2), z0.scale.setScalar((V0 < 0.15 ? 2 - V0 * 6.6 : 1) * 0.15), z0.material.opacity = 1 - V0 ** 4;
    });
  }, desabrocha(t0) {
    let R0 = Me();
    t0.osso("Spine2", R0), W(R0, "#ff6a5a", 1.7), H(R0, A0.carmesim, 0.3, 1.9, 0.4), H(R0, "#ffd3cb", 0.2, 1.4, 0.34, { fino: true }), r.copy(e.quaternion);
    for (let v0 = 0; v0 < 5; v0++) {
      let S0 = v0 * 1.2566 + 0.3, E0 = Me(Math.cos(S0), Math.sin(S0), 0).applyQuaternion(r);
      He.risco(R0.clone().addScaledVector(E0, 0.15), R0.clone().addScaledVector(E0, 1.35), v0 % 2 ? "#ffd3cb" : A0.carmesim, 0.3);
    }
    m(R0, 34, { f: 6, raio: 0.3, d: 1.3, t: 0.09 }), R(R0, 14, [A0.carmesim, A0.sangue, A0.prata], { f: 9, t: 0.15, d: 0.45, g: 5, alonga: 1.9 });
  }, dissolve(t0) {
    let R0 = Me(), v0 = Me();
    He.fantasma(t0, [A0.carmesim, "#f7e9e4"], 0.36, 0.6);
    for (let [S0, E0, z0] of ke) t0.osso(S0, R0), E0 ? t0.osso(E0, v0) : v0.copy(R0), m(R0.lerp(v0, 0.5), 6, { f: 1.8, raio: z0, d: 1.1, cima: 1, t: 0.085 });
    H(t0.raiz.position, A0.carmesim, 0.3, 1.5, 0.4, { chao: true });
  }, refaz(t0) {
    let R0 = Me();
    He.fantasma(t0, ["#f7e9e4", A0.carmesim], 0.3, 0.55), t0.osso("Spine2", R0), m(R0, 16, { f: 3, raio: 0.45, d: 0.8 }), H(R0, "#ffd3cb", 1.2, 0.3, 0.26, { fino: true });
  }, correPetalas(t0, R0) {
    let v0 = R0.clone().sub(t0), S0 = 14;
    for (let E0 = 0; E0 < S0; E0++) m(Me().copy(t0).addScaledVector(v0, E0 / S0).add(Me(0, Math.sin(E0 / S0 * Math.PI) * 0.5, 0)), 1, { f: 0.8, raio: 0.2, dir: v0.clone().normalize() });
  }, xisFloral(t0, R0) {
    let v0 = Me(R0.z, 0, -R0.x);
    for (let S0 of [1, -1]) {
      let E0 = v0.clone().multiplyScalar(S0).add(Me(0, 1, 0)).normalize();
      He.risco(t0.clone().addScaledVector(E0, -1.35), t0.clone().addScaledVector(E0, 1.35), "#ffffff", 0.34), He.risco(t0.clone().addScaledVector(E0, -1.6), t0.clone().addScaledVector(E0, 1.6), A0.carmesim, 0.5);
    }
    y0(t0, 1.15, 0.55, { deBruco: false }), W(t0, "#ff6a5a", 1.8), m(t0, 40, { f: 6.5, raio: 0.3, d: 1.4, t: 0.09 }), H(t0, A0.carmesim, 0.3, 2, 0.42);
  }, tempestade(t0, R0, v0) {
    let E0 = new xt(_, Sa({ vertexColors: true }), 130), z0 = v0 + R0.abre / 60 + 0.25, V0 = Array.from({ length: 130 }, (Ee, fe) => ({ a: Math.random() * 6.283, r: 0.55 + 0.45 * Math.sqrt(Math.random()), h: Math.random(), w: 3.4 + Math.random() * 3, s: 0.07 + Math.random() * 0.07, g: Math.random() * 6 })), G0 = Me(), I0 = Me(1, 0.4, 0.2).normalize(), oe = t0.p.clone();
    E0.frustumCulled = false, E0.renderOrder = 4, V0.forEach((Ee, fe) => E0.setColorAt(fe, i.set(E[fe % E.length]))), P(E0, z0, (Ee) => {
      let fe = Ee * z0;
      !t0.jardim && fe > v0 + 0.12 && (E0.userData.fim ??= fe);
      let At = E0.userData.fim ? Math.max(0, 1 - (fe - E0.userData.fim) / 0.25) : 1, dt = ze(fe / v0), m0 = R0.raio * (0.35 + 0.65 * dt * dt);
      V0.forEach((O0, se) => {
        let te = O0.a + fe * O0.w, ae = m0 * O0.r * (1 + 0.05 * Math.sin(fe * 5 + O0.g));
        G0.set(oe.x + Math.cos(te) * ae, 0.15 + (O0.h + fe * 0.5) % 1 * 2.6 * (0.4 + 0.6 * dt), oe.z + Math.sin(te) * ae), r.setFromAxisAngle(I0, O0.g + fe * 6 + te), E0.setMatrixAt(se, n.compose(G0, r, s.setScalar(O0.s * (0.4 + 0.6 * dt) * At)));
      }), E0.instanceMatrix.needsUpdate = true, E0.material.opacity = Math.min(1, dt * 1.4) * At;
    });
  }, brotaJardim(t0, R0) {
    H(t0, A0.carmesim, 0.4, R0 * 1.12, 0.5, { chao: true }), H(t0, "#ff8a76", 0.3, R0 * 0.8, 0.42, { chao: true, fino: true }), H(t0, A0.sangue, R0 * 1.15, R0 * 1.05, 0.95, { chao: true, fino: true }), ce(t0, 1.5, A0.carmesim), W(Me(t0.x, 0.4, t0.z), "#ff6a5a", 1.6);
    for (let v0 = 0; v0 < 24; v0++) {
      let S0 = v0 / 24 * 6.283, E0 = Me(Math.cos(S0), 0.35, Math.sin(S0));
      m(Me(t0.x + E0.x * 0.6, 0.2, t0.z + E0.z * 0.6), 1, { f: 9, dir: E0, firme: 0.9, d: 1.1, t: 0.09 });
    }
  }, corteInvisivel(t0, R0) {
    let v0 = [0.5, -0.7, 2.5, -0.15, 1.2][R0 - 1], S0 = Me(Math.cos(v0), Math.sin(v0), 0).applyQuaternion(e.quaternion);
    He.risco(t0.clone().addScaledVector(S0, -2), t0.clone().addScaledVector(S0, 2), "#ffffff", 0.26), He.risco(t0.clone().addScaledVector(S0, -2.3), t0.clone().addScaledVector(S0, 2.3), A0.carmesim, 0.42), m(t0, 7, { f: 4.5, dir: S0, raio: 0.25 });
  }, florGigante(t0, R0, v0) {
    y0(t0.clone().setY(0.04), R0, v0, { deBruco: true }), H(t0, A0.carmesim, R0 * 1.1, R0 * 0.5, v0 + 0.1, { chao: true, fino: true }), o.push({ o: new Te(), t: 0, dur: v0, anda() {
    }, fim() {
      W(Me(t0.x, 1, t0.z), "#ff6a5a", 2.6), H(t0, A0.carmesim, 0.5, R0 * 1.35, 0.5, { chao: true }), H(Me(t0.x, 1.1, t0.z), "#ffd3cb", 0.4, 2.4, 0.4, { fino: true }), m(Me(t0.x, 0.7, t0.z), 70, { f: 9, cima: 2, raio: 0.7, d: 1.6, t: 0.11 }), R(Me(t0.x, 0.5, t0.z), 24, [A0.carmesim, "#ff7a6a", A0.sangue], { f: 11, cima: 2.2, t: 0.22, d: 0.55, g: 7, alonga: 0.8, raio: 0.4 });
    } });
  }, mergulho(t0) {
    R(Me(t0.x, t0.y + 2, t0.z), 2, [A0.ambar, A0.claro, A0.vapor], { f: 0.6, g: -14, t: 0.12, d: 0.22, raio: 0.45, alonga: 5, cima: 3 });
  }, esquiva(t0, R0, [v0, S0] = [A0.energia, A0.gelo]) {
    H(t0, v0, 0.3, 1.25, 0.4, { chao: true }), R(t0.clone().setY(1), 16, [v0, S0], { f: 7, g: 0, t: 0.16, dir: R0.clone().negate(), alonga: 3, d: 0.3, raio: 0.6, cima: 0 });
  }, poeira(t0, R0, v0 = 2.2) {
    R(Me(t0.x, 0.1, t0.z), R0, [A0.poeira, "#8a7a6a", "#c2ad93"], { f: v0, g: 2.5, t: 0.13, d: 0.5, cima: 0.8, raio: 0.25 });
  }, limpa() {
    re.length = M0.length = 0;
    for (let t0 of [d, f, x, M, g]) for (let R0 of t0.lista) R0.vida = Math.min(R0.vida, 1e-3);
    for (let t0 of o.splice(0)) t0.solta?.(), z(t0.o);
    for (let t0 of L) t0.vida = Math.min(t0.vida, 1e-3);
    w(0.01), He.limpaNevoa(), He.apagaFogo(), He.limpaTempo(), He.limpaAreia(), He.limpaPalha(), He.limpaGelo(), He.limpaFiapos();
  }, passo(t0, R0) {
    Y0 = R0;
    for (let v0 of [d, f, x, M, g]) v0.passo(t0);
    w(t0), He.passoNevoa(t0), He.passoFogo(t0), He.passoTempo(t0), He.passoAreia(t0), He.passoPalha(t0), He.passoGelo(t0), He.passoFiapos(t0);
    for (let v0 = re.length - 1; v0 >= 0; v0--) re[v0].fora && re.splice(v0, 1);
    for (let v0 = o.length - 1; v0 >= 0; v0--) {
      let S0 = o[v0];
      S0.t += t0, S0.t >= S0.dur ? (S0.fim?.(), z(S0.o), o.splice(v0, 1)) : S0.anda(S0.t / S0.dur, t0);
    }
  } };
  Object.assign(He, tO({ cena: a46, camera: e, nasce: P, veu: Sa, luz: Gt, estilhaca: R, pedras: f.solta, clarao: W, anel: H, racha: ce, placa: He.placa })), Object.assign(He, oI({ cena: a46, camera: e, nasce: P, veu: Sa, luz: Gt, estilhaca: R, octas: M.solta, pedras: f.solta, clarao: W, anel: H, escurece: He.escurece })), Object.assign(He, XF({ cena: a46, camera: e, nasce: P, veu: Sa, luz: Gt, estilhaca: R, pedras: f.solta, vapor: q, clarao: W, anel: H, racha: ce, cratera: He.cratera, fantasma: He.fantasma, escurece: He.escurece })), Object.assign(He, FP({ cena: a46, camera: e, nasce: P, veu: Sa, luz: Gt, reserva: l, chapado: p, estilhaca: R, pedras: f.solta, clarao: W, anel: H, racha: ce, fantasma: He.fantasma })), Object.assign(He, nI({ cena: a46, camera: e, nasce: P, veu: Sa, luz: Gt, reserva: l, chapado: p, estilhaca: R, pedras: f.solta, vapor: q, clarao: W, anel: H, racha: ce, fantasma: He.fantasma, facho: He.facho })), Object.assign(He, AI({ cena: a46, camera: e, nasce: P, veu: Sa, luz: Gt, reserva: l, chapado: p, estilhaca: R, pedras: f.solta, clarao: W, anel: H, racha: ce, fogo: He })), Object.assign(He, fI({ camera: e, nasce: P, veu: Sa, luz: Gt, reserva: l, chapado: p, estilhaca: R, pedras: f.solta, vapor: q, clarao: W, anel: H, racha: ce, talho: Xe, lua: $, fx: He })), Object.assign(He, QF({ camera: e, veu: Sa, luz: Gt, estilhaca: R, pedras: f.solta, clarao: W, anel: H, racha: ce, lua: $, fx: He })), Object.assign(He, pI({ cena: a46, nasce: P, luz: Gt, estilhaca: R, pedras: f.solta, clarao: W, anel: H, racha: ce, fx: He })), Object.assign(He, VF({ cena: a46, nasce: P, estilhaca: R, pedras: f.solta, clarao: W, racha: ce, fx: He })), Object.assign(He, HF({ cena: a46, nasce: P, luz: Gt, veu: Sa, estilhaca: R, pedras: f.solta, clarao: W, racha: ce, fx: He })), Object.assign(He, WF({ cena: a46, camera: e, nasce: P, luz: Gt, veu: Sa, estilhaca: R, clarao: W, racha: ce, lua: $, fx: He })), Object.assign(He, IO({ camera: e, nasce: P, veu: Sa, luz: Gt, estilhaca: R, clarao: W, anel: H, fx: He })), Object.assign(He, dI({ clarao: W, anel: H, estilhaca: R, fx: He }));
  {
    let { tinge: t0, retinge: R0 } = He;
    He.tinge = (v0) => [t0(v0), He.tingeTrio(v0)], He.retinge = ([v0, S0]) => {
      R0(v0), He.retingeTrio(S0);
    };
  }
  let nl = false;
  return He.prepara = () => {
    if (nl) return;
    nl = true;
    let t0 = new Te(), R0 = (V0, G0) => V0.clone().setAttribute("color", new Z0(new Float32Array(V0.attributes.position.count * G0), G0)), v0 = new Ma(1, 0), S0 = R0(A, 3), E0 = () => new it({ side: Pt, fog: false }), z0 = { vertexColors: true };
    for (let [V0, G0] of [[A, Gt()], [S0, Gt()], [F, Gt()], [S0, Gt(z0)], [R0(A, 4), Gt(z0)]]) t0.add(new k0(V0, G0));
    for (let [V0, G0] of [[A, Gt()], [A, Gt({ side: Gr })], [S0, Gt()], [F, Gt()], [S0, Gt(z0)], [S0, Gt({ side: Pt })], [v0, E0()], [v0, new Er()], [R0(v0, 3), E0()], [R0(v0, 3), new Er({ ...z0, side: Tt })]]) t0.add(new xt(V0, G0, 1));
    t0.add(...He.amostraRaio(), ...He.amostraFogo(), ...He.amostraTempo(), ...He.amostraAreia(), ...He.amostraPalha(), ...He.amostraEclipse(), ...He.amostraGelo(), ...He.amostraSismo(), ...He.amostraFase()), t.compile(t0, e, a46);
  }, He.defesa = JF(He, A0), He.provoca = HL({ cena: a46, vivos: o, fx: Object.assign(Object.create(He), { camera: e, veu: Sa, luz: Gt, anel: H, clarao: W, estilhaca: R, racha: ce, petalas: m, vapor: q, centelhas: x.solta, octas: M.solta, pedras: f.solta }), ceu: (t0, R0) => He.clima?.(t0, R0) }), He;
}
