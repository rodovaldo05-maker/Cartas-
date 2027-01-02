function OI(a46) {
  a46.fog = new Xu(i2.poente.nevoa, 20, 128), a46.background = new W0(i2.poente.nevoa);
  let e = new k0(new fl(190, 48, 16, 0, 2 * c2, 0, c2 * 0.56), new it({ map: CI(i2.poente), side: Pt, fog: false, depthWrite: false }));
  e.renderOrder = -2, a46.add(e);
  let t = 150, o = new _o(t, t, 24, 24).rotateX(-c2 / 2), r = o.attributes.position, n = o.attributes.uv, s = new Float32Array(r.count * 3), i = N7(9, 9);
  for (let I = 0; I < r.count; I++) {
    let B = r.getX(I), V = r.getZ(I), G = Math.hypot(B, V), H = 0.86 + 0.26 * i((B / t + 0.5) % 1, V / t + 0.5) - 0.2 * Kc(Jo - 0.5, Jo + 8, G);
    s.set([H, H, H], I * 3), n.setXY(I, B / K_, V / K_);
  }
  o.setAttribute("color", new et(s, 3));
  let c = new k0(o, G7(new JA({ map: gt0(), vertexColors: true })));
  c.receiveShadow = true, a46.add(c);
  for (let [I, B, V, G] of [[0.32, 0.72, "#222039", 0.012], [0.46, 0.58, "#eab352", 0.014]]) {
    let H = new k0(new no(Jo + I, Jo + B, 72).rotateX(-c2 / 2), G7(new JA({ color: V })));
    H.position.y = G, H.receiveShadow = true, a46.add(H);
  }
  let l = Jo + 2.6, A = (I, B) => [Math.sin(I) * B, Math.cos(I) * B];
  for (let I = 0; I < 15; I++) {
    let B = I / 15 * 2 * c2 + fa(-0.12, 0.12), [V, G] = A(B, fa(58, 96)), H = fa(18, 50), N = fa(9, 17);
    ji(lm(9, [[-1, N * 1.5], [H * 0.22, N * 1.18], [H * 0.26, N * 1.02], [H * 0.62, N * 0.92], [H * 0.66, N * 0.78], [H, N * 0.64]], 0.13), ["#545664", "#5e5c66", "#4b4e5e"][I % 3], V, 0, G, 0, 0, 0, false);
  }
  let p = qI({ poe: ji, bloco: Ni, prisma: lm, coluna: DI, pedra: j1, entre: fa, rnd: Pn }), u = bi(PI), d = new cr(new Uint8Array([88, 128, 200, 255]), 4, 1, x1);
  d.minFilter = d.magFilter = fo, d.needsUpdate = true;
  let f = G7(new Er({ vertexColors: true, gradientMap: d })), x = new k0(u, f);
  x.receiveShadow = true, a46.add(x, new k0(bi(FI), f));
  let M = new it({ color: "#1d1820", side: Pt });
  M.onBeforeCompile = (I) => {
    I.vertexShader = I.vertexShader.replace("#include <common>", `#include <common>
attribute vec3 suave;`).replace("#include <begin_vertex>", "vec3 transformed=position+suave*clamp(-(viewMatrix*vec4(position,1.)).z*.0016,.008,.05);");
  }, a46.add(new k0(u, M));
  scenery11(a46,f,c);let R = wI({ cena: a46, poe: ji, junta: Mt0, bloco: Ni, prisma: lm, tons: d, mr: f, mt: M, neutro: G7 }, p), _ = 0, E = document.createElement("canvas");
  E.width = 256, E.height = 96;
  {
    let I = E.getContext("2d");
    for (let B = 0; B < 16; B++) {
      let V = fa(50, 206), G = fa(40, 62), H = fa(22, 46), N = I.createRadialGradient(V, G, 1, V, G, H);
      N.addColorStop(0, "#ffffff2e"), N.addColorStop(1, "#ffffff00"), I.fillStyle = N, I.fillRect(0, 0, 256, 96);
    }
  }
  let g = new mi(E), m = [];
  for (let I = 0; I < 4; I++) {
    let B = new Yu(new KA({ map: g, color: I % 2 ? "#c9a3a2" : "#a08ea6", transparent: true, opacity: 0.55, depthWrite: false, fog: false })), V = I / 4 * 2 * c2 + fa(-0.1, 0.1), G = fa(l + 3, l + 13);
    B.position.set(Math.sin(V) * G, fa(1, 1.8), Math.cos(V) * G), B.scale.set(fa(16, 24), fa(5, 7), 1), B.userData = { a: V, r: G, v: fa(-6e-3, 6e-3) }, a46.add(B), m.push(B);
  }
  let b = new ad("#a4aee0", "#7c6a56", 1.3);
  a46.add(b);
  let h = new B2("#ffcf98", 3.1);
  h.castShadow = true, h.shadow.mapSize.set(1024, 1024), Object.assign(h.shadow.camera, { left: -6.5, right: 6.5, top: 6.5, bottom: -6.5, near: 1, far: 40 }), h.shadow.bias = -6e-4, h.shadow.normalBias = 0.03, a46.add(h, h.target);
  let v = { poente: e.material.map }, S = "poente", L = 6.5, T = (I, B, V = 0) => {
    let G = Math.max(6.5, V);
    Math.abs(G - L) > 0.6 && (L = G, Object.assign(h.shadow.camera, { left: -G, right: G, top: G, bottom: -G }), h.shadow.camera.updateProjectionMatrix()), U(), R.passo(Math.min(0.1, Math.max(0, I - _)), I, B), _ = I;
    for (let H of m) {
      let N = H.userData.a + I * H.userData.v;
      H.position.x = Math.sin(N) * H.userData.r, H.position.z = Math.cos(N) * H.userData.r;
    }
    h.target.position.copy(B), h.position.copy(B).addScaledVector(Y_, 18);
  };
  T.hora = (I) => {
    let B = i2[I];
    !B || I === S || (S = I, v[I] || (W7 = 11, v[I] = CI(B)), e.material.map = v[I], a46.fog.color.set(B.nevoa), a46.background.set(B.nevoa), h.color.set(B.luz[0]), h.intensity = B.luz[1], b.color.set(B.ceu[0]), b.groundColor.set(B.ceu[1]), b.intensity = B.ceu[2], m.forEach((V, G) => V.material.color.set(B.bruma[G % 2 ? 0 : 1])));
  };
  let q = 0, D = null, w = false, C = null, z = new W0("#fff"), P = new W0(), F = (I, B, V) => "#" + new W0(I).lerp(P.set(B), V).getHexString();
  T.clima = (I, B) => {
    if (!q) {
      q = B, D = I;
      return;
    }
    let V = i2[S], G = B / (q + B), H = D, N = (K, W) => F(H[K] ?? W, I[K] ?? W, G), k = (K) => (H[K] ?? 1) + ((I[K] ?? 1) - (H[K] ?? 1)) * G;
    D = { ceu: N("ceu", "#fff"), nevoa: N("nevoa", V.nevoa), luz: N("luz", V.luz[0]), hemi: N("hemi", V.ceu[0]), sol: k("sol"), claro: k("claro"), estrelas: H.estrelas || I.estrelas }, q = Math.max(q, B);
  };
  let U = () => {
    if (!q && !w) return;
    let I = i2[S], B = D, V = q;
    if (w = V > 0, q = 0, !V) {
      e.material.color.set("#fff"), S = "", T.hora(Object.keys(i2).find((H) => i2[H] === I)), C && (C.visible = false);
      return;
    }
    let G = (H, N) => P.set(H).lerp(new W0(N ?? H), V);
    if (e.material.color.copy(z).lerp(new W0(B.ceu), V), a46.fog.color.copy(G(I.nevoa, B.nevoa)), h.color.copy(G(I.luz[0], B.luz)), h.intensity = I.luz[1] * (1 + ((B.sol ?? 1) - 1) * V), b.color.copy(G(I.ceu[0], B.hemi)), b.intensity = I.ceu[2] * (1 + ((B.claro ?? 1) - 1) * V), m.forEach((H, N) => H.material.color.copy(G(I.bruma[N % 2 ? 0 : 1], B.nevoa))), B.estrelas && !C) {
      let H = [], N = [], k = (W) => {
        let $ = Math.sin(W * 91.7 + 4.1) * 43758.5;
        return $ - Math.floor($);
      };
      for (let W = 0; W < 520; W++) {
        let $ = k(W) * 6.283, X = 0.05 + 0.93 * k(W + 700), J = Math.sqrt(1 - X * X), n0 = 0.25 + 0.75 * k(W + 1400) ** 2;
        H.push(Math.cos($) * J * 150, X * 150, Math.sin($) * J * 150), N.push(n0, n0, n0);
      }
      let K = new ue();
      K.setAttribute("position", new Z0(H, 3)), K.setAttribute("color", new Z0(N, 3)), C = new D2(K, new dl({ color: "#dfe8ff", vertexColors: true, blending: Wr, size: 2.2, sizeAttenuation: false, transparent: true, depthWrite: false, fog: false })), C.renderOrder = -1, C.frustumCulled = false, a46.add(C);
    }
    C && (C.visible = !!B.estrelas, C.material.opacity = 0.9 * V);
  };
  return T.portas = R.portas, T.vibra = R.vibra, T.leve = (I) => {
    R.leve(I);
    let B = I ? 512 : 1024;
    h.shadow.mapSize.x !== B && (h.shadow.mapSize.set(B, B), h.shadow.map?.dispose(), h.shadow.map = null);
  }, T;
}
var eE = [["brasas", "Brasas"], ["cinza", "Cinzas"], ["fatuo", "Fogos-f\xE1tuos"], ["brilho", "Cintilar"], ["runas", "Runas"], ["estilhacos", "Estilha\xE7os"], ["folhas", "Folhas"], ["raios", "Fa\xEDscas"], ["vapor", "N\xE9voa"]], bA = Math.PI * 2, Pa = (a46, e) => {
  let t = Math.sin(a46 * 127.1 + e * 311.7) * 43758.5453;
  return t - Math.floor(t);
}, k7 = (a46) => a46 - Math.floor(a46), Lt0 = () => new ue().setAttribute("position", new Z0([0, 1.3, 0, 0.75, -0.6, 0, -0.7, -0.75, 0], 3)), _t0 = () => new ue().setAttribute("position", new Z0([0, 1.3, 0, 0.6, 0, 0.25, 0, -1.2, 0, 0, 1.3, 0, 0, -1.2, 0, -0.6, 0, 0.25], 3)), Et0 = () => {
  let a46 = new no(0.76, 1, 6, 1), e = new no(0.2, 0.46, 4, 1), t = [];
  for (let o of [a46, e]) t.push(...o.toNonIndexed().attributes.position.array);
  return new ue().setAttribute("position", new Z0(t, 3));
}, Tt0 = () => {
  let a46 = [[0, 1, 0], [0.8, 0.35, 0.34], [0.55, -0.7, 0], [-0.35, -0.9, 0.3], [-0.85, 0.1, -0.12]], e = [];
  return a46.forEach((t, o) => e.push(0, 0, -0.2, ...t, ...a46[(o + 1) % 5])), new ue().setAttribute("position", new Z0(e, 3));
}, qt0 = () => {
  let a46 = [];
  for (let [e, t, o] of [[0.15, 1, 0.15], [0.62, 0.13, 0.13], [0.13, 0.13, 0.62]]) a46.push(...new Ma(1, 0).scale(e, t, o).attributes.position.array);
  return new ue().setAttribute("position", new Z0(a46, 3));
}, wt0 = () => {
  let a46 = new vo(1, 0), e = a46.attributes.position, t = [];
  for (let o = 0; o < e.count; o += 3) {
    let r = 0.62 + 0.38 * Math.min(1, Math.max(0, (e.getY(o) + e.getY(o + 1) + e.getY(o + 2)) / 3 * 0.6 + 0.5));
    for (let n = 0; n < 9; n++) t.push(r);
  }
  return a46.scale(1.5, 0.72, 1.5).setAttribute("color", new Z0(t, 3));
}, Q_ = { brasas: { voo: { t: 0.075, d: 0.6, g: 1.4, a: 3, w: 8 }, n: 30, geo: Lt0, poe(a46, e, t, o) {
  let r = k7(t * (0.3 + Pa(e, 1) * 0.25) + Pa(e, 2)), n = Pa(e, 3) * bA + Math.sin(t * 1.3 + e) * 0.5, s = o * (0.8 + Pa(e, 4) * 0.5);
  a46.position.set(Math.sin(n) * s, 0.05 + r * 2.7, Math.cos(n) * s), a46.rotation.set(t * 2 + e, t * 1.6 + e * 2, 0), a46.scale.setScalar(0.1 * (0.6 + Pa(e, 5) * 0.7) * Math.min(1, r * 9) * (1 - r * r));
} }, runas: { voo: { t: 0.12, d: 0.55, g: 0.4, a: 4, w: 1.4 }, n: 6, geo: Et0, poe(a46, e, t, o) {
  let r = e / 6 * bA + t * 0.6, n = o + 0.42;
  a46.position.set(Math.sin(r) * n, 1.3 + Math.sin(t * 1.5 + e * 2.1) * 0.16, Math.cos(r) * n), a46.rotation.set(0, r, 0, "YXZ"), a46.rotateZ(Math.sin(t + e) * 0.4), a46.scale.setScalar(0.13);
} }, estilhacos: { voo: { t: 0.085, d: 0.6, g: -9, a: 0.8, w: 9 }, n: 13, geo: () => new Ma(1, 0).scale(0.42, 1.25, 0.3), poe(a46, e, t, o) {
  let r = e / 13 * bA * 2 + t * (0.35 + Pa(e, 1) * 0.3), n = o + 0.25 + Pa(e, 2) * 0.35;
  a46.position.set(Math.sin(r) * n, 0.35 + Pa(e, 3) * 2 + Math.sin(t * 1.2 + e) * 0.1, Math.cos(r) * n), a46.rotation.set(0.25 * Math.sin(t + e), r + t * 0.4, 0.4 * (Pa(e, 4) - 0.5)), a46.scale.setScalar(0.07 + Pa(e, 5) * 0.06);
} }, folhas: { voo: { t: 0.085, d: 1, g: -1.6, a: 2.6, w: 4 }, n: 16, geo: _t0, poe(a46, e, t, o) {
  let r = k7(t * (0.16 + Pa(e, 1) * 0.1) + Pa(e, 2)), n = Pa(e, 3) * bA + r * 4 + t * 0.3, s = o * 0.8 + 0.3 + 0.18 * Math.sin(t * 2 + e);
  a46.position.set(Math.sin(n) * s, 2.7 * (1 - r) + 0.04, Math.cos(n) * s), a46.rotation.set(t * 1.7 + e, n, Math.sin(t * 2.2 + e) * 1.1), a46.scale.setScalar(0.085 * Math.min(1, r * 8, (1 - r) * 8));
} }, raios: { voo: { t: 0.16, d: 0.22, g: 0, a: 2, w: 0 }, n: 20, geo: () => new ue().setAttribute("position", new Z0([0.12, 1, 0, 0.26, 0.02, 0, -0.16, 0.12, 0, -0.12, -1, 0, -0.26, -0.02, 0, 0.16, -0.12, 0, 0.26, 0.02, 0, 0.16, -0.12, 0, -0.16, 0.12, 0, -0.26, -0.02, 0, -0.16, 0.12, 0, 0.16, -0.12, 0], 3)), poe(a46, e, t, o) {
  let r = Math.floor(t / 0.11 + Pa(e, 1) * 7), n = Pa(e + r, 2) * bA, s = o * (0.75 + Pa(e + r, 3) * 0.45);
  a46.position.set(Math.sin(n) * s, 0.25 + Pa(e + r, 4) * 2.1, Math.cos(n) * s), a46.rotation.set(0, n, (Pa(e + r, 5) - 0.5) * 2.4, "YXZ"), a46.scale.setScalar(Pa(e + r, 6) < 0.45 ? 0.17 + Pa(e, 7) * 0.13 : 0);
} }, vapor: { voo: { t: 0.13, d: 0.6, g: 0.8, a: 3.4, w: 1 }, n: 15, opaca: 0.5, geo: wt0, poe(a46, e, t, o) {
  let r = k7(t * (0.17 + Pa(e, 1) * 0.1) + Pa(e, 2)), n = Pa(e, 3) * bA + r * 1.4, s = o * (1.05 + r * 0.4);
  a46.position.set(Math.sin(n) * s, 0.06 + r * 0.95, Math.cos(n) * s), a46.rotation.set(0, t * 0.5 + e, 0), a46.scale.setScalar((0.07 + Pa(e, 4) * 0.08) * Math.sin(Math.PI * r) * 1.5);
} }, cinza: { voo: { t: 0.062, d: 1.1, g: -0.7, a: 3.2, w: 5 }, cor: "#a89f97", brasa: 5, n: 30, geo: Tt0, poe(a46, e, t, o) {
  let r = k7(t * (0.13 + Pa(e, 1) * 0.12) + Pa(e, 2)), n = Pa(e, 3) * bA + r * 2.6 + Math.sin(t * 0.9 + e) * 0.35, s = o * (0.75 + Pa(e, 4) * 0.55 + 0.25 * r);
  a46.position.set(Math.sin(n) * s, 0.05 + r * 2.9, Math.cos(n) * s), a46.rotation.set(t * 1.5 + e, t * 1.1 + e * 2, Math.sin(t + e)), a46.scale.setScalar(0.062 * (0.5 + Pa(e, 5) * 0.8) * Math.min(1, r * 8, (1 - r) * 4));
} }, fatuo: { voo: { t: 0.17, d: 0.75, g: 2.2, a: 3, w: 0 }, n: 21, chama: true, poe(a46, e, t, o) {
  let r = Math.floor(e / 3), n = e % 3 - 1, s = r / 7 * bA + t * (0.4 + Pa(r, 1) * 0.2) * (r % 2 ? 1 : -1), i = o + 0.24 + Pa(r, 2) * 0.28, c = (0.12 + Pa(r, 4) * 0.05) * (1 + 0.1 * Math.sin(t * 11 + r * 3)), l = n * c * 0.42;
  a46.position.set(Math.sin(s) * i + Math.cos(s) * l, 0.5 + Pa(r, 3) * 1.6 + Math.sin(t * 1.3 + r * 2.1) * 0.2 - Math.abs(n) * c * 0.12, Math.cos(s) * i - Math.sin(s) * l), a46.rotation.set(0, s, -0.5 * n + 0.2 * Math.sin(t * 2.1 + r * 1.7), "YXZ"), a46.scale.set(c * (n ? 0.62 : 0.95), c * (n ? 0.9 : 1.5) * (1 + 0.22 * Math.sin(t * (8.3 + n * 2.1) + e)), c * (n ? 0.62 : 0.95));
} }, brilho: { voo: { t: 0.12, d: 0.5, g: 0, a: 3.4, w: 3 }, n: 13, geo: qt0, poe(a46, e, t, o) {
  let r = t / (0.9 + Pa(e, 1) * 0.7) + Pa(e, 2), n = Math.floor(r), s = r - n, i = Pa(e + n, 3) * bA, c = o * (0.85 + Pa(e + n, 4) * 0.55);
  a46.position.set(Math.sin(i) * c, 0.3 + Pa(e + n, 5) * 2.1 + s * 0.12, Math.cos(i) * c), a46.rotation.set(0, s * 1.6 + e, 0), a46.scale.setScalar(0.17 * (0.5 + Pa(e + n, 6) * 0.7) * Math.sin(Math.PI * s) ** 2);
} } }, Z_ = 40, a8 = new W0(), II = new W0(), Ct0 = new W0("#ffffff"), J_ = new W0(), Dt0 = new W0(), X7 = class {
  constructor(e) {
    this.cena = e, this.t = Math.random() * 9, this.o = new aa(), this.feitas = {}, this.voam = {}, this.k = 0;
  }
  passo(e, t) {
    let o = t.b.visual, r = Q_[o.aura?.op] ? o.aura.op : null;
    this.t += e, this.voa(e);
    for (let i in this.feitas) this.feitas[i].visible = i === r && t.b.raiz.visible;
    if (!r) return;
    let n = Q_[r], s = this.feitas[r] ??= this.faz(n, n.n);
    this.tinge(s, n, o), this.k += ((t.morto ? 0 : 1) - this.k) * Math.min(1, e * 4), s.position.copy(t.p), s.scale.setScalar(Math.max(1e-3, this.k));
    for (let i = 0; i < n.n; i++) n.poe(this.o, i, this.t, t.nat.raio * 0.62 + 0.24), this.o.updateMatrix(), s.setMatrixAt(i, this.o.matrix);
    s.instanceMatrix.needsUpdate = true;
  }
  solta(e, t, o, r, n = 4.5) {
    let s = e.b.visual, i = Q_[s.aura?.op];
    if (!i) return;
    let c = this.voam[s.aura.op] ??= { m: this.faz(i, Z_), tipo: i, vez: 0, L: Array.from({ length: Z_ }, () => ({ p: new s0(), v: new s0(), g: new s0(), w: new s0(), vida: 0, d: 1, t: 1 })) };
    this.tinge(c.m, i, s);
    for (let l = 0; l < r; l++) {
      let A = c.L[c.vez = (c.vez + 1) % Z_], p = Math.random;
      A.v.randomDirection().multiplyScalar(0.75).addScaledVector(o, 0.8), A.v.y += 0.35, A.v.multiplyScalar(n * (0.45 + p() * 0.8)), A.p.copy(t), A.vida = A.d = i.voo.d * (0.7 + 0.6 * p()), A.t = i.voo.t * (0.65 + 0.7 * p()), A.g.set(i.voo.w ? p() * 6 : 0, p() * 6, i.voo.w ? p() * 6 : 0), A.w.randomDirection().multiplyScalar(i.voo.w);
    }
  }
  voa(e) {
    for (let t of Object.values(this.voam)) {
      let o = false, { g: r, a: n } = t.tipo.voo;
      t.L.forEach((s, i) => {
        s.vida > 0 && (o = true, s.vida -= e, s.v.multiplyScalar(Math.exp(-n * e)), s.v.y += r * e, s.p.addScaledVector(s.v, e), s.p.y < 0.04 && (s.p.y = 0.04, s.v.y = Math.abs(s.v.y) * 0.3), s.g.addScaledVector(s.w, e));
        let c = 1 - Math.max(0, s.vida) / s.d;
        this.o.position.copy(s.p), this.o.rotation.set(s.g.x, s.g.y, s.g.z), this.o.scale.setScalar(s.vida > 0 ? s.t * Math.min(1, 0.5 + c * 5) * (1 - c ** 3) : 0), this.o.updateMatrix(), t.m.setMatrixAt(i, this.o.matrix);
      }), (o || t.m.visible) && (t.m.instanceMatrix.needsUpdate = true), t.m.visible = o;
    }
  }
  tinge(e, t, o) {
    let r = o.energia || "#6fe6ff", n = o.aura.cor || t.cor || r, s = n + r;
    if (e.userData.cor === s) return;
    e.userData.cor = s, a8.set(n), II.set(r);
    let i = Math.min(1, 0.25 + 1.6 * (a8.r + a8.g + a8.b) / 3);
    for (let c = 0; c < e.count; c++) if (J_.copy(a8).lerp(Ct0, [0, 0.35, 0.12, 0.6][c % 4] * i).multiplyScalar(c % 3 ? 1 : 0.86), e.pinta) {
      let l = Xs(n);
      e.pinta(c, J_.set(c % 3 === 1 ? l.claro : l.sol), Dt0.set(c % 3 === 1 ? l.sol : l.fogo));
    } else e.setColorAt(c, t.brasa && c % t.brasa === 0 ? II : J_);
    e.instanceColor.needsUpdate = true;
  }
  faz(e, t) {
    let o = e.geo?.(), r = e.chama ? $l(t) : new xt(o, new it({ side: Tt, forceSinglePass: true, vertexColors: !!o.attributes.color, transparent: true, opacity: e.opaca || 0.92, fog: false, depthWrite: false }), t);
    return r.frustumCulled = false, r.renderOrder = 3, this.cena.add(r), r;
  }
};
