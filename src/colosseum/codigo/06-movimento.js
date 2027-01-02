function qD(a46, e, t, { passo: o, ang: r, fase: n, corre: s, guarda: i, luta: c = 1, quatro: l = 0, curta: A = t.curta ?? 1.4 }) {
  let p = e.pata, u = (k, K, W) => Ar(t.anda?.[k] ?? K, t.ronda?.[k] ?? W, c), d = (k, K, W, $) => Ar(u(k, W, $), K, s), f = Math.cos(r), x = Math.sin(r), M = Math.abs(x), R = Math.max(0, f), _ = Math.max(0, -f), E = Math.PI * 2, g = n / E, m = c * (1 - s) * (t.firme ?? 1), b = (k) => i[T0[k]], h = (k, K, W = b(k)) => {
    a46[T0[k]] = Ar(K, W, m);
  }, v = Ao(Math.atan2(x, Math.abs(f) + 0.55) / Ba * 0.62 * (2 * W2((f + 0.6) / 0.7) - 1), -46, 46) * (0.35 + 0.65 * s), S = d("base", t.base ?? 0.02, 0.02, 0.05) + 0.07 * M * M, L = d("joelho", t.joelho ?? 4, 5, 8), T = d("calcanhar", (t.calcanhar ?? 14) * 0.5, t.calcanhar ?? 20, (t.calcanhar ?? 16) * 0.6), q = Ar(A * 0.61, (t.longa ?? 3) * (t.apoio ?? 0.32), s) * o / Ar(A, t.longa ?? 3, s) * (1 - 0.3 * M * M * s), D = Math.min(0.64, q / o), w = {};
  for (let [k, K, W] of [["E", 1, 0], ["D", -1, 0.5 - 0.36 * l]]) w[k] = (g + W + (K * x < 0 ? 0.13 * M * M * Ar(0.5, 1, s) : 0) + 1) % 1;
  let C = 0;
  if (w.E > D && w.D > D) {
    let k = Math.min(w.E, w.D) - D, K = 1 - Math.max(w.E, w.D), W = k / Math.max(1e-4, k + K);
    C = 4 * W * (1 - W) * (t.voo ?? 0.05) * s;
  }
  let z = -0.1 * s * R, P = p ? 0.66 : 1, F = Ar(u("alto", 0.05, 0.06), t.alto ?? 0.34, s) * (1 - 0.35 * _) * (1 - 0.3 * M);
  for (let [k, K] of [["E", 1], ["D", -1]]) {
    let W = w[k], $, X = 0, J;
    if (W < D) {
      let a0 = W / D, p0 = Ar(0.52, 0.36, s);
      $ = 0.5 - a0, J = R * (a0 < 0.16 ? -T * (1 - a0 / 0.16) : a0 > p0 ? Ar(48, 62, s) * P * ((a0 - p0) / (1 - p0)) ** 1.6 : 0) + _ * (a0 < 0.3 ? 26 * P * (1 - a0 / 0.3) : 0) + M * M * (a0 > 0.6 ? 26 * P * ((a0 - 0.6) / 0.4) : 0);
    } else {
      let a0 = (W - D) / (1 - D), p0 = -Math.min(1.1, (1 - D) / D) * Ar(0.8, 0.7, s), Q = a0 * a0, r0 = Q * a0;
      $ = -0.5 * (2 * r0 - 3 * Q + 1) + p0 * (r0 - 2 * Q + a0) + 0.5 * (-2 * r0 + 3 * Q) + p0 * (r0 - Q), X = F * Math.sin(Math.PI * a0 ** Ar(0.95, 0.86, s)) ** Ar(1, 1.15, s) + C, J = R * (s < 1 ? Ar(e5(a0, [0, 48 * P], [0.14, 54 * P], [0.62, 2], [0.9, -T], [1, -T]), e5(a0, [0, 62 * P], [0.24, 84 * P], [0.68, 16 * P], [0.94, -T], [1, -T]), s) : e5(a0, [0, 62 * P], [0.24, 84 * P], [0.68, 16 * P], [0.94, -T], [1, -T])) + _ * e5(a0, [0, 0], [0.5, 20 * P], [1, 26 * P]) + M * M * e5(a0, [0, 26 * P], [0.5, 22 * P], [1, 0]);
    }
    $ += z;
    let n0 = W / D, g0 = W < D ? 16 * Math.max(0, n0 - 0.55) / 0.45 : 12 * (1 - (W - D) / (1 - D));
    a46[T0[k + "w"]] = 0, h(k + "x", S), a46[T0[k + "x"]] += K * $ * q * x, h(k + "z", -0.02), a46[T0[k + "z"]] += $ * q * f, a46[T0[k + "y"]] = X * Ar(1, t.rente ?? 0.62, m), h(k + "p", J, b(k + "p") * 0.8 + g0), h(k + "a", K * v + 7 * (1 - s)), h(k + "j", L);
  }
  let U = Math.cos((g * 2 - D) * E), I = Math.cos(g * E - D * Math.PI), B = t.quica ?? 0.06;
  h("qy", d("agacha", t.agacha ?? 0.9, 0.955, 0.87), b("qy") - 8e-3), a46[T0.qy] += U * Ar(u("sobe", 0.02, 8e-3), -B * 0.5, s) + C, h("qx", 0), a46[T0.qx] += I * d("rebola", t.rebola ?? 0.014, 0.028, 0.022), h("qz", 0.03 * s * f);
  let V = Math.cos(g * E) * d("gira", t.gira ?? 13, 7, 4) * (R - _ * 0.4), G = d("quadril", t.quadril ?? 3, 4, 2.4), H = t.tronco ?? 16;
  a46[T0.qi] = Ar(u("inclina", 2 * f, 3 * f + (i[T0.qi] - 3 * f) * 0.6), H * 0.35 * R + (i[T0.qi] * 0.8 - 2 * _) * (1 - R), s), h("qg", v - V), h("qi", a46[T0.qi], b("qi") + 2.5 * f), h("qt", -x * 5 * s + I * G, b("qt") + I * G * 0.6);
  let N = H * 0.65 * R + i[T0.ti] * (1 - R);
  return a46[T0.ti] = Ar(i[T0.ti] + 1.5 * f, N, s) - Math.cos((g * 2 - D - 0.12) * E) * Ar(0.7, 2.6, s), h("ti", a46[T0.ti], b("ti") + 1.5 * f), h("tg", -v * (1 - s * 0.35 * R) + V * 2, b("tg") + V * 0.5), h("tt", -x * 5 * s - I * G * 0.9, b("tt") - I * G * 0.5), a46[T0.olho] < 0.9 && (a46[T0.hg] -= V * 0.8), { g: V, sw: I, ph: g, onda: U, voo: C, luta: c };
}
function wD(a46, e, { ang: t, corre: o, guarda: r, agacha: n = 0.92, t: s }) {
  let i = Math.PI * 2, c = Math.cos(t), l = Math.sin(t), A = Ar(0.42, 1, o), p = Math.sin(s * e.ritmo * i), u = Math.sin(s * e.ritmo * i - 1.1), d = (R) => r[T0[R]], f = Math.max(0, c), x = Math.max(0, -c), M = (R, _) => {
    a46[T0[R]] = _;
  };
  M("qy", Ar(d("qy"), n, A) + 0.012 * p), M("qi", d("qi") + e.deita * A * (f - 0.45 * x)), M("ti", d("ti") + e.deita * 0.3 * A * (f - 0.3 * x) + 1.2 * p), M("hi", d("hi") - e.deita * 0.9 * A * (f - 0.4 * x)), M("qt", d("qt") - l * e.pende * A), M("tt", d("tt") - l * e.pende * 0.5 * A), M("ht", d("ht") + l * e.pende * 0.9 * A), M("qg", d("qg") * (1 - 0.75 * o * f)), M("tg", d("tg") * (1 - 0.6 * o * f));
  for (let [R, _, E, g] of [["E", 1, 0.35, 0], ["D", -1, 1, 1]]) {
    let m = -e.atras * A * c * (0.7 + 0.5 * E), b = -e.atras * 0.8 * A * l;
    M(R + "w", 0), M(R + "z", d(R + "z") * (1 - 0.75 * A) + m + 0.03 * (g ? u : p)), M(R + "x", d(R + "x") + _ * b), M(R + "y", d(R + "y") + (e.solta * (0.4 + g) + 0.12 * f * o * (0.4 + g)) * A + 0.014 * (g ? p : u)), M(R + "p", Ar(d(R + "p"), (f ? 22 + 30 * o : 8) + 14 * g, A)), M(R + "a", d(R + "a") * (1 - 0.6 * A)), M(R + "j", d(R + "j"));
  }
  return { g: 0, sw: 0, ph: s * e.ritmo, onda: 0, voo: 0, luta: 0 };
}
var Pv = class {
  constructor() {
    this.x = new Float32Array(pr), this.v = new Float32Array(pr), this.ativa = 0;
  }
  chuta(e, t) {
    this.v[T0[e]] += t, this.ativa = 1;
  }
  passo(e, t, o = 3.4, r = 0.36) {
    if (!this.ativa) return;
    let n = 2 * Math.PI * o, s = Math.max(1, Math.ceil(e / 8e-3)), i = e / s, c = 0;
    for (let l = 0; l < pr; l++) {
      let A = this.x[l], p = this.v[l];
      if (!(!A && !p)) {
        for (let u = 0; u < s; u++) p += (-n * n * A - 2 * r * n * p) * i, A += p * i;
        Math.abs(A) + Math.abs(p) * 0.02 < 1e-3 && (A = p = 0), this.x[l] = A, this.v[l] = p, t[l] += A, c += Math.abs(A) + Math.abs(p);
      }
    }
    c || (this.ativa = 0);
  }
  zera() {
    this.x.fill(0), this.v.fill(0), this.ativa = 0;
  }
}, _D = (a46) => a46 - 360 * Math.round(a46 / 360), Fv = class {
  constructor() {
    this.x = new Float32Array(pr), this.v = new Float32Array(pr), this.w = 20, this.saida = new Float32Array(pr), this.vel = new Float32Array(pr), this.pronto = false;
  }
  troca(e, t) {
    if (this.pronto) {
      for (let o = 0; o < pr; o++) this.x[o] = this.saida[o] - e[o], this.v[o] = this.vel[o] * 0.6;
      this.x[Ry] = _D(this.x[Ry]), this.w = t;
    }
  }
  passo(e, t) {
    let o = this.w, r = 0.86, n = Math.exp(-r * o * e), s = o * Math.sqrt(1 - r * r), i = Math.cos(s * e), c = Math.sin(s * e);
    for (let l = 0; l < pr; l++) {
      let A = this.x[l], p = this.v[l];
      if (A || p) {
        let u = (p + r * o * A) / s, d = n * (A * i + u * c), f = n * (p * i - (o * o * A + r * o * p) / s * c);
        this.x[l] = Math.abs(d) + Math.abs(f) * 0.01 < 1e-4 ? 0 : d, this.v[l] = this.x[l] ? f : 0, t[l] += this.x[l];
      }
      this.vel[l] = this.pronto && e > 1e-5 ? Ao((l === Ry ? _D(t[l] - this.saida[l]) : t[l] - this.saida[l]) / e, -1200, 1200) : 0, this.saida[l] = t[l];
    }
    this.pronto = true;
  }
  zera() {
    this.x.fill(0), this.v.fill(0), this.vel.fill(0), this.pronto = false;
  }
}, Ov = class {
  constructor() {
    this.p = { Left: this.novo(), Right: this.novo() }, this.pisou = null;
  }
  novo() {
    return { x: 0, z: 0, a: 0, y: 0, t: 1, T: 0.16, de: [0, 0, 0], livre: 1, on: false };
  }
  zera() {
    for (let e of ["Left", "Right"]) Object.assign(this.p[e], this.novo());
  }
  passo(e, t, { limite: o, T: r, alto: n = 0.1 }) {
    this.pisou = null;
    for (let s of ["Left", "Right"]) {
      let i = this.p[s], c = t[s], l = this.p[s === "Left" ? "Right" : "Left"];
      if (c.livre) {
        i.on = false, i.t = 1, i.y = 0, i.livre = Math.min(1, i.livre + e * 14), i.x = c.x, i.z = c.z, i.a = c.a;
        continue;
      }
      i.on || (i.on = true, i.x = c.x, i.z = c.z, i.a = c.a, i.livre = 0, i.t = 1, this.pisou = s), i.livre = Math.max(0, i.livre - e * 10);
      let A = Math.atan2(Math.sin((c.a - i.a) * Ba), Math.cos((c.a - i.a) * Ba)) / Ba, p = Math.hypot(c.x - i.x, c.z - i.z);
      if (i.t >= 1 && (p > o || Math.abs(A) > 32) && (l.t >= 1 || l.t > 0.7 || p > o * 3) && (i.t = 0, i.T = r * Ao(0.7 + p * 0.5, 0.75, 1.3), i.de = [i.x, i.z, i.a], i.alto = n * Ao(0.4 + p, 0.5, 1.4)), i.t < 1) {
        i.t = Math.min(1, i.t + e / i.T);
        let u = W2(i.t), d = Math.atan2(Math.sin((c.a - i.de[2]) * Ba), Math.cos((c.a - i.de[2]) * Ba)) / Ba;
        i.x = Ar(i.de[0], c.x, u), i.z = Ar(i.de[1], c.z, u), i.a = i.de[2] + d * u, i.y = i.alto * Math.sin(Math.PI * i.t), i.t >= 1 && (i.y = 0, this.pisou = s);
      } else i.y = 0;
    }
  }
}, o5 = (a46) => xQ[a46];
var EQ = ["Index", "Middle", "Ring", "Pinky"], js = (a46, e, t, o) => ({ ...Object.fromEntries(EQ.map((r, n) => [r, [...Array.isArray(a46[0]) ? a46[n] : a46, e[n]]])), Thumb: [...t, o] }), r5 = [82, 94, 58], CD = { aberta: js([[4, 10, 8], [8, 14, 10], [12, 18, 12], [15, 22, 14]], [5, 1, -3, -8], [2, 8, 6], -8), frouxa: js([[34, 44, 28], [38, 50, 30], [42, 54, 32], [46, 56, 34]], [3, 0, -2, -5], [8, 20, 16], -20), palma: js([-16, 30, 26], [4, 0, -2, -6], [6, 30, 24], -34), faca: js([[0, 5, 4], [2, 6, 5], [2, 6, 5], [0, 5, 4]], [-3, 0, 2, 5], [16, 34, 26], -44), tigre: js([[-24, 74, 52], [-26, 76, 52], [-24, 74, 52], [-20, 70, 50]], [12, 3, -6, -16], [-12, 42, 46], 10), gancho: js([[56, 26, 10], [62, 30, 12], [86, 92, 56], [90, 94, 56]], [-2, 2, 2, 4], [26, 24, 12], -46), dragao: js([[-14, 8, 6], [0, 18, 12], [12, 26, 16], [16, 28, 18]], [18, 5, -5, -13], [-8, 20, 12], 8), sinal: js([[2, 2, 2], [2, 2, 2], r5, r5], [-1, 1, 0, 0], [26, 44, 40], -40), aponta: js([[0, 2, 2], r5, r5, r5], [0, 0, 0, 0], [26, 40, 36], -34), charuto: js([[26, 26, 10], [24, 30, 12], [58, 62, 34], [68, 70, 38]], [5, -4, 0, -4], [10, 24, 18], -30), revolver: js([[24, 46, 30], [70, 80, 44], [76, 84, 48], [80, 86, 50]], [3, 0, 0, 0], [34, 34, 26], -52), ameaca: js([[-10, 40, 30], [-10, 42, 32], [-8, 42, 32], [-6, 40, 30]], [13, 3, -8, -19], [-14, 10, 16], 20), solta: js([[18, 30, 20], [24, 36, 22], [30, 40, 24], [34, 42, 26]], [5, 1, -3, -8], [8, 20, 16], -18), garra: js([[-6, 40, 32], [-4, 44, 34], [-2, 42, 34], [2, 38, 30]], [12, 3, -7, -17], [-10, 24, 26], 6), coca: js([[8, 42, 30], [14, 46, 32], [20, 48, 34], [26, 50, 34]], [5, 1, -3, -8], [16, 26, 20], -20) }, DD = { aberta: 3, frouxa: 3.4, palma: 1.2, faca: 0.6, sinal: 0.5, tigre: 5, gancho: 2.4, dragao: 2.6, charuto: 2.2, revolver: 0.4, ameaca: 5, solta: 4, garra: 4.5, fio: 6, afago: 5, coca: 7 }, zD = { Pinky: 30, Ring: 28, Middle: 26, Index: 24, Thumb: 21 }, Dy = { Index: 0, Middle: 0.13, Ring: 0.27, Pinky: 0.42, Thumb: 0.6 };
var Zs0 = Math.PI / 180, j2 = Aa.clamp, zy = (a46) => (a46 = j2(a46, 0, 1), a46 * a46 * (3 - 2 * a46)), qc = (a46 = 0, e = 0, t = 0) => new s0(a46, e, t), PD = new qe(), FD = new qe(), Py = new Re(), OD = new Re(), ID = new Ia(), n5 = qc(), TQ = qc(), qQ = qc(), BD = qc(), s5 = { p: [-0.03, 2.462, 0.118], d: [-0.42, -0.1, 0.9], tam: 0.86 }, Iv = class {
  constructor(e, t) {
    let o = (i) => e.corpo.getObjectByName(i), r = (i) => i.matrixWorld;
    this.b = e, this.t = Math.random() * 9, this.cha = o("Chapeu"), this.grav = o("Gravata"), this.chaA = this.cha.quaternion.clone(), this.gravA = this.grav.quaternion.clone(), this.g = { x: 0, vx: 0, z: 0, vz: 0 }, this.h = { x: 0, vx: 0, z: 0 }, this.aba = 0, this.tapa = 0, this.char = o("Charuto"), this.mao = { p: this.char.position.clone(), q: this.char.quaternion.clone() }, this.cabeca = o("mixamorigHead") || o("mixamorig:Head"), this.brasa = qc(...t.brasa), this.boquilha = qc(...t.boca);
    let n = Py.setFromUnitVectors(qc(0, 1, 0), qc(...s5.d).normalize()), s = PD.compose(qc(...s5.p).sub(n5.copy(this.boquilha).multiplyScalar(s5.tam).applyQuaternion(n)), n, qc(1, 1, 1)).premultiply(FD.copy(r(this.cabeca)).invert());
    this.rosto = { p: qc(), q: new Re() }, s.decompose(this.rosto.p, this.rosto.q, BD), this.escala = this.char.getWorldScale(qc()).x, this.naMao = 0, this.bracos = Object.fromEntries(["Left", "Right"].map((i) => {
      let c = o("mixamorig" + i + "ForeArm") || o("mixamorig:" + i + "ForeArm"), l = o("Meia" + i + "ForeArm"), A = o(i + "Pistao"), p = e.sk.braco[i].a;
      return [i, { o: c, p: c.position.clone(), meia: l, pm: l?.position.clone(), h: A, a: p, x: 0 }];
    }));
  }
  estende(e, t, o) {
    for (let r of ["Left", "Right"]) {
      let n = this.bracos[r], s = 0;
      if (t?.pistao && t.acerto) {
        let [c, l] = t.acerto;
        (t.membro === "Ambos" || t.membro === r) && (s = o < c - 0.05 ? -0.05 * zy(o / Math.max(0.05, c - 0.05)) : o < l ? t.pistao : t.pistao * (1 - zy((o - l) / 0.2)));
      }
      n.x += (s - n.x) * Math.min(1, e * (s > n.x ? 48 : 20)), Math.abs(n.x) < 1e-3 && (n.x = 0);
      let i = 1 + n.x / n.a;
      this.b.sk.braco[r].mais = n.x, n.o.position.copy(n.p).multiplyScalar(i), n.meia && n.meia.position.copy(n.pm).multiplyScalar(i), n.h && n.h.scale.set(1 + n.x / 0.2, 1, 1);
    }
  }
  vive(e, t) {
    let o = this.b, r = Math.min(e, 0.04);
    this.t += r;
    let n = o.pecas.charuto?.brasa?.mostra, s = o.sk.W.Spine2, i = n5.set(0, 1, 0).applyQuaternion(s), c = j2(-Math.atan2(i.z, i.y), -1.1, 0.02) * -1, l = Math.atan2(i.x, i.y), A = this.g, p = Math.sin(this.t * 1.9) * 0.02 + Math.min(0.12, o.vel * 0.02) * Math.sin(this.t * 7.5);
    A.vx += ((-c * 0.9 + p - A.x) * 90 - A.vx * 9) * r, A.x += A.vx * r, A.vz += ((l * 0.8 + p * 0.6 - A.z) * 90 - A.vz * 9) * r, A.z += A.vz * r, A.x = j2(A.x, -1.1, 0.04), this.grav.quaternion.copy(this.gravA).multiply(Py.setFromEuler(ID.set(A.x, 0, j2(A.z, -0.5, 0.5))));
    let u = TQ.set(0, 1, 0).applyQuaternion(o.sk.W.Head), d = this.h, f = Math.atan2(u.z, u.y), x = Math.atan2(u.x, u.y), M = j2((this.ax ?? f) - f, -0.2, 0.2), R = j2((this.az ?? x) - x, -0.2, 0.2);
    this.ax = f, this.az = x, d.x += (j2(M * 1.4, -0.09, 0.09) - d.x) * Math.min(1, r * 16), d.z += (j2(-R * 1.4, -0.09, 0.09) - d.z) * Math.min(1, r * 16), this.cha.quaternion.copy(this.chaA).multiply(Py.setFromEuler(ID.set(d.x + this.aba * 0.2, this.aba * 0.06, d.z))), n && this.fuma(r, t);
  }
  fuma(e, t) {
    let o = this.char, r = o.parent;
    PD.compose(this.rosto.p, this.rosto.q, BD.set(1, 1, 1)).premultiply(this.cabeca.matrixWorld).premultiply(FD.copy(r.matrixWorld).invert()).decompose(n5, OD, qQ);
    let n = t && (this.naMao > 0 || n5.distanceTo(this.mao.p) * this.escala < 0.6) ? 1 : 0;
    this.naMao += j2(n - this.naMao, -e * 7, e * 7);
    let s = zy(this.naMao);
    o.position.lerpVectors(n5, this.mao.p, s), o.quaternion.copy(OD).slerp(this.mao.q, s), o.scale.setScalar(s5.tam + (1 - s5.tam) * s), o.updateMatrixWorld(true);
  }
  ponta(e, t) {
    let o = this.char.matrixWorld;
    return e.copy(this.brasa).applyMatrix4(o), t?.set(0, 1, 0).transformDirection(o), e;
  }
};
/** Profundidade do manto: o forro recua um pouco (numa dobra funda não fura o lado de fora) e o pano das costas, da cintura para baixo, avança (a bainha e as pernas não o atravessam). */
var fundoManto = (m, recuo) => {
  let a = m.onBeforeCompile, k = m.customProgramCacheKey();
  m.onBeforeCompile = function (s, r) {
    a?.call(this, s, r), s.vertexShader = s.vertexShader.replace("#include <project_vertex>", `#include <project_vertex>
vec4 fundo=projectionMatrix*vec4(mvPosition.xyz+vec3(0.,0.,${recuo}),1.);gl_Position.z=fundo.z/fundo.w*gl_Position.w;`);
  }, m.customProgramCacheKey = () => k + "fundoManto" + recuo;
};
var sayaA = new s0(), sayaB = new s0(), Vv = Math.PI / 180, i5 = Aa.clamp, nn = () => new s0(), wc = new Re(), rc = new Re(), Rd = new Re(), Fy = new Re(), E1 = nn(), fp = nn(), k2 = nn(), $o = nn(), as = nn(), Bv = nn(), wQ = new s0(0, 1, 0), VD = new qe(), UD = new qe(), CQ = nn(), HD = nn(), ur = nn(), GD = Math.cos(22 * Vv), WD = Math.sin(22 * Vv), Md = { cano: [0, -GD, -WD], mira: [0, -WD, GD], lado: [1, 0, 0] }, ND = { palma: [-0.104, -0.052, 0.012], cano: [-1, 0, 0], mira: [0, 0, 1], lado: [0, -1, 0] }, jD = (a46) => new qe().makeBasis(...[a46.cano, a46.mira, a46.lado].map((e) => new s0(...e))), Vn = class {
  constructor(e, t) {
    Object.assign(this, { z: 0.32, prumo: 0, lim: 40, vento: 1, ponta: 0.12, cintura: 0, rumo: null }, t);
    let o = e.map((r) => r.getWorldPosition(nn()));
    this.l = e.map((r, n) => {
      let s = r.getWorldQuaternion(new Re()).invert(), i = this.rumo ? new s0(...this.rumo).normalize() : n + 1 < e.length ? o[n + 1].clone().sub(o[n]) : this.final ? new s0(...this.final) : n ? o[n].clone().sub(o[n - 1]) : new s0(0, -1, 0), c = this.rumo || n + 1 === e.length ? this.ponta : i.length();
      return { o: r, L: c, aberto: r.quaternion.clone(), cai: i.normalize().clone(), dir: i.applyQuaternion(s), X: nn(), v: nn(), f: Aa.lerp(t.f[0], t.f[1], e.length > 1 ? n / (e.length - 1) : 0), livre: true };
    }), this.fase = Math.random() * 9, this.casca && this.l.forEach((r, n) => {
      let s = as.copy(o[n]).addScaledVector(r.cai, r.L * 0.5), i = k2.copy(o[n]).addScaledVector(r.cai, r.L);
      r.folga = Math.max(this.minimo ?? -0.01, Math.min(this.folga ?? 0.09, this.casca.fora(i))), r.meio = Math.max(this.minimo ?? -0.02, Math.min(this.folga ?? 0.09, this.casca.fora(s))), r.x = this.casca.lado(i) * 0.94;
    });
  }
  passo(e, t, o, r, n) {
    this.l.forEach((s, i) => {
      if (s.o.parent.getWorldQuaternion(Fy), wc.copy(Fy).multiply(s.aberto), s.o.getWorldPosition(E1), k2.copy(s.dir).applyQuaternion(wc), $o.copy(k2), this.casca) $o.multiplyScalar(1 - this.prumo).addScaledVector(as.copy(s.cai).applyQuaternion(this.casca.giro), this.prumo);
      else if (this.prumo && ($o.multiplyScalar(1 - this.prumo).addScaledVector(wQ, -this.prumo), this.cintura && r > 1)) {
        let d = Math.min(80, r) * Vv * this.cintura;
        $o.multiplyScalar(Math.cos(d)).addScaledVector(n, Math.sin(d));
      }
      let c = t * 2.1 + this.fase - i * 0.8, l = this.vento * (0.035 + 0.05 * o);
      Bv.set(Math.sin(c), 0.4 * Math.sin(c * 1.7), Math.cos(c * 0.8)), $o.addScaledVector(Bv, l).normalize().multiplyScalar(s.L).add(E1), this.deita && this.casca?.encosta($o, s.folga, this.deita);
      let A = s.livre || s.X.distanceToSquared($o) > 0.5;
      if (A) s.X.copy($o), s.v.set(0, 0, 0), s.livre = false;
      else if (e > 0) {
        let d = 2 * Math.PI * s.f, f = Math.ceil(e / 8e-3), x = e / f;
        for (let M = 0; M < f; M++) s.v.addScaledVector(as.copy($o).sub(s.X), d * d * x).multiplyScalar(Math.exp(-2 * this.z * d * x)), s.X.addScaledVector(s.v, x);
      }
      if (this.evita) {
        this.evita.o.getWorldPosition(as), ur.copy(s.X).sub(as);
        let d = this.evita.r;
        ur.lengthSq() < d * d && (ur.lengthSq() < 1e-6 && ur.set(0, 1, 0), ur.setLength(d), s.X.copy(as).add(ur), s.v.addScaledVector(ur, -Math.min(0, s.v.dot(ur)) / (d * d)));
      }
      if (this.casca && (this.casca.empurra(s.X, s.folga, s.v, this.braco, this.atras), this.face && this.casca.rosto(s.X, s.x)), s.X.y < 0.03 && (s.X.y = 0.03, s.v.y = Math.max(0, s.v.y)), $o.copy(s.X).sub(E1).normalize(), this.cintura) {
        let d = $o.dot(n), f = k2.dot(n) - 0.06;
        d < f && $o.addScaledVector(n, f - d).normalize();
      }
      if (this.perna) {
        let [d, f] = this.perna, x = i ? 1 : 0;
        [d, f, this.perna[2]][x].getWorldPosition(as), [d, f, this.perna[2]][x + 1].getWorldPosition(ur), ur.sub(as).normalize(), fp.set(n.z, 0, -n.x).multiplyScalar(this.para);
        let M = ur.dot(n) + 0.02 - $o.dot(n);
        M > 0 && $o.addScaledVector(n, M), M = ur.dot(fp) + 0.1 - $o.dot(fp), M > 0 && $o.addScaledVector(fp, M), $o.normalize();
      }
      if (this.tras) {
        fp.set(n.z, 0, -n.x).multiplyScalar(this.para || 0);
        for (let [d, f] of this.tras) {
          d.getWorldPosition(as), f.getWorldPosition(ur), ur.sub(as).normalize();
          let x = ur.dot(n), M = $o.dot(n) - x + 0.06 + 0.55 * Math.max(0, -0.04 - x);
          M > 0 && $o.addScaledVector(n, -M), this.para && (M = ur.dot(fp) + 0.02 - $o.dot(fp), M > 0 && $o.addScaledVector(fp, M));
        }
        $o.normalize();
      }
      if (this.saya) {
        // o pano passa por fora da bainha: mede o meio e a ponta do gomo contra o eixo dela
        let [d, f] = this.saya, x = d.getWorldPosition(sayaA), M = f.getWorldPosition(sayaB).sub(x), c = M.lengthSq(), l = this.abre || 0.17;
        fp.set(n.z, 0, -n.x).multiplyScalar(0.3 * (this.para || 0)).sub(n).normalize();
        for (let v of [0.5, 1]) {
          as.copy($o).multiplyScalar(s.L * v).add(E1).sub(x), ur.copy(M).multiplyScalar(i5(as.dot(M) / c, 0, 1)), as.sub(ur);
          let g = as.dot(fp), T = l - g, b = as.addScaledVector(fp, -g).length();
          T > 0 && b < 0.42 && $o.addScaledVector(fp, T * (1 - Un(Math.max(0, b - 0.14) / 0.28)) / (s.L * v)).normalize();
        }
      }
      let p = k2.angleTo($o), u = this.lim * Vv;
      if (rc.setFromUnitVectors(k2, $o), p > u && (rc.slerp(Rd.identity(), 1 - u / p), s.X.copy(k2).applyQuaternion(rc).multiplyScalar(s.L).add(E1)), this.casca) {
        ur.copy(k2).applyQuaternion(rc).multiplyScalar(s.L).add(E1), as.lerpVectors(E1, ur, 0.5), Bv.copy(as);
        let d = this.casca.empurra(as, s.meio, null, this.braco, this.atras);
        d && ur.addScaledVector(as.sub(Bv), 1.7), d = this.casca.empurra(ur, s.folga, null, this.braco, this.atras) || d, this.face && (d = this.casca.rosto(ur, s.x) || d), ur.y < 0.05 && (ur.y = 0.05, d = true), d && (rc.setFromUnitVectors(k2, $o.subVectors(ur, E1).normalize()), s.X.copy(E1).addScaledVector($o, s.L));
      }
      Rd.copy(Fy.invert()).multiply(rc).multiply(wc), this.casca && !A ? s.o.quaternion.slerp(Rd, 1 - Math.exp(-e * 34)) : s.o.quaternion.copy(Rd), s.o.updateMatrixWorld(true);
    });
  }
}, Uv = class {
  constructor(e) {
    let t = (f) => e.corpo.getObjectByName(f);
    this.b = e, this.t = Math.random() * 9, this.antes = nn(), this.vel = nn(), this.frente = nn(), this.ombros = ["Left", "Right"].map((f) => ({ o: t(f + "Ombreira"), aberto: t(f + "Ombreira").quaternion.clone(), braco: e.ossos[f + "Arm"] }));
    let o = (f, x) => new Vn([t(f)], { f: [4.6, 4.6], z: 0.3, lim: 24, ponta: 0.2, rumo: x, vento: 0.8 }), r = (f, x) => new Vn([t(f)], { f: [6.4, 6.4], z: 0.22, lim: 9, ponta: 0.22, rumo: x, vento: 0.25 });
    this.cha = { o: t("Cartola"), aberto: t("Cartola").quaternion.clone(), x: 0, z: 0, baixa: 0 }, this.fios = [r("LeftBorda", [1, 0.1, 0]), r("RightBorda", [-1, 0.1, 0]), r("BordaF", [0, -0.1, 1]), r("BordaT", [0, -0.05, -1]), o("LeftPalha", [0.6, -1, 0]), o("RightPalha", [-0.6, -1, 0]), o("PalhaT", [0, -1, -0.7]), new Vn([t("LeftNo")], { f: [3.4, 3.4], z: 0.2, prumo: 0.7, lim: 46, ponta: 0.14, cintura: 0.02 }), new Vn([t("RightNo")], { f: [3.7, 3.7], z: 0.2, prumo: 0.7, lim: 46, ponta: 0.14, cintura: 0.02 }), new Vn([t("Laco1"), t("Laco2")], { f: [2.6, 2.3], z: 0.16, prumo: 0.9, lim: 82, ponta: 0.09, cintura: 1 }), new Vn([t("Fio1"), t("Fio2"), t("Fio3")], { f: [2.8, 2.2], z: 0.16, prumo: 0.95, lim: 84, ponta: 0.1, cintura: 1 }), new Vn([t("Argola")], { f: [2.7, 2.7], z: 0.13, prumo: 0.95, lim: 84, ponta: 0.14, cintura: 1 }), new Vn([t("BarraT")], { f: [2.4, 2.4], z: 0.3, prumo: 0.45, lim: 34, ponta: 0.14, rumo: [0, -1, -0.12] }), new Vn([t("RightGarra1")], { f: [2.2, 2.2], z: 0.26, lim: 26, ponta: 0.26, rumo: [-1, -0.2, 0], vento: 1.4 }), new Vn([t("RightGarra2")], { f: [2, 2], z: 0.26, lim: 26, ponta: 0.26, rumo: [-1, -0.1, 0], vento: 1.4 }), new Vn([t("Berloque1"), t("Berloque2")], { f: [3.6, 3.2], z: 0.14, prumo: 0.95, lim: 100, ponta: 0.05, vento: 0.3 })];
    let n = t("Revolver"), s = e.ossos.RightHand.o;
    this.maoEmT = { o: s, inv: s.matrixWorld.clone().invert(), p: s.getWorldPosition(nn()) };
    let i = new Re(), c = nn(), l = nn();
    n.matrixWorld.decompose(c, i, l);
    let A = new Re().setFromRotationMatrix(jD(ND).multiply(jD(Md).transpose())), p = s.getWorldPosition(nn()).add(new s0(...ND.palma)), u = (f) => new s0(...f).applyQuaternion(i.clone().invert()), d = t("Tambor").getWorldPosition(nn()).distanceTo(c) / Math.hypot(218, 158);
    this.arma = { o: n, p0: n.position.clone(), q0: n.quaternion.clone(), s0: n.scale.clone(), mao: s, na: VD.compose(p, A.multiply(i), l).premultiply(UD.copy(s.matrixWorld).invert()).clone(), k: 0, coice: 0, vCoice: 0, giro: 0, gira: 0, cao: 0, cano: u(Md.cano), lado: u(Md.lado), boca: u(Md.cano).multiplyScalar(634 * d / l.x).addScaledVector(u(Md.mira), 196 * d / l.x), pecas: Object.fromEntries(["Tambor", "Cao", "Gatilho"].map((f) => {
      let x = t(f), M = x.getWorldQuaternion(new Re()).invert();
      return [f, { o: x, q0: x.quaternion.clone(), cano: new s0(...Md.cano).applyQuaternion(M), lado: new s0(...Md.lado).applyQuaternion(M) }];
    })) };
  }
  boca(e, t) {
    let o = this.arma.o.matrixWorld;
    return e.copy(this.arma.boca).applyMatrix4(o), t?.copy(this.arma.cano).transformDirection(o), e;
  }
  atira(e = 1) {
    let t = this.arma;
    t.cao = 1.3, t.gira += Math.PI / 3, t.vCoice += 13 * e, t.gatilho = 1;
  }
  empunha(e, t) {
    let o = this.arma, r = o.o, n = r.parent;
    VD.copy(o.na).premultiply(o.mao.matrixWorld).premultiply(UD.copy(n.matrixWorld).invert()).decompose(as, rc, HD);
    let s = as.distanceTo(o.p0) * n.getWorldScale(CQ).x < 0.36, i = t && (o.k > 0 || s);
    i && !o.on && this.aoSacar?.(true), !i && o.on && this.aoSacar?.(false), o.on = i, o.k = i5(o.k + (i ? e * 11 : -e * 8), 0, 1);
    let c = o.k * o.k * (3 - 2 * o.k);
    o.vCoice += (-o.coice * 420 - o.vCoice * 24) * e, o.coice += o.vCoice * e, c > 0 && rc.multiply(Rd.setFromAxisAngle(o.lado, o.coice * c)), Rd.identity(), r.position.lerpVectors(o.p0, as, c), r.quaternion.copy(o.q0).slerp(rc, c), r.scale.lerpVectors(o.s0, HD, c);
    let l = o.gira - o.giro;
    o.giro += l * Math.min(1, e * 26), o.cao += ((o.k > 0.9 ? 1 : 0) - o.cao) * Math.min(1, e * (o.cao > 1 ? 60 : 9)), o.gatilho = Math.max(0, (o.gatilho || 0) - e * 7), o.cao > 1 && (o.cao = 0);
    let { Tambor: A, Cao: p, Gatilho: u } = o.pecas;
    A.o.quaternion.copy(A.q0).multiply(wc.setFromAxisAngle(A.cano, o.giro)), p.o.quaternion.copy(p.q0).multiply(wc.setFromAxisAngle(p.lado, o.cao * 0.62)), u.o.quaternion.copy(u.q0).multiply(wc.setFromAxisAngle(u.lado, -o.gatilho * 0.35)), r.updateMatrixWorld(true);
  }
  vive(e, t) {
    let o = this.b, r = Math.min(e, 0.04);
    this.t += r, o.raiz.updateMatrixWorld(true), this.empunha(r, t);
    for (let f of this.ombros) wc.copy(f.braco.alvo).multiply(rc.copy(f.braco.aberto).invert()), rc.identity().slerp(wc, 0.5), f.o.quaternion.copy(rc).multiply(f.aberto);
    let n = this.cha, s = E1.set(0, 1, 0).applyQuaternion(o.sk.W.Head), i = Math.atan2(s.z, s.y), c = Math.atan2(s.x, s.y), l = i5((n.ax ?? i) - i, -0.2, 0.2), A = i5((n.az ?? c) - c, -0.2, 0.2);
    n.ax = i, n.az = c;
    let p = Math.min(1, r * 16);
    n.x += (i5(l * 1.3, -0.08, 0.08) - n.x) * p, n.z += (i5(-A * 1.3, -0.08, 0.08) - n.z) * p, n.o.quaternion.copy(n.aberto).multiply(wc.setFromEuler(new Ia(n.x + n.baixa * 0.2, 0, n.z))), this.frente.set(0, 0, 1).applyQuaternion(o.raiz.quaternion);
    let u = Math.min(1, (o.corre || 0) + (o.pesoAr || 0) * 0.6 + (o.ourica || 0)), d = Math.max(0, o.pano.f || 0);
    o.ourica = Math.max(0, (o.ourica || 0) - r * 2.4);
    for (let f of this.fios) f.passo(r, this.t, u, d, this.frente);
    if (this.abaD = (this.abaD || 0) + ((this.querAba || 0) - (this.abaD || 0)) * Math.min(1, r * 10), this.abaD > 0.01) {
      E1.set(0, 0, 1).applyQuaternion(o.sk.W.Head).applyQuaternion(o.raiz.quaternion);
      for (let [f, x] of [[1, 1], [2, 0.3]]) {
        let M = this.fios[f].l[0].o;
        M.parent.getWorldQuaternion(wc), M.quaternion.premultiply(rc.copy(wc).invert().multiply(Rd.setFromAxisAngle(E1, -this.abaD * x)).multiply(wc)), M.updateMatrixWorld(true);
      }
    }
  }
};
var Sd = () => new s0(), Va = Sd(), mp = Sd(), kD = Sd(), Hv = Sd(), Oy = Sd(), DQ = new qe(), zQ = new s0(0, 1, 0), Iy = Aa.clamp, PQ = [["MeioCapa1", 31, 45, (a46, e) => e < 0 && Math.abs(a46) < 0.11], ["LeftCapa1", 31, 45, (a46, e) => e < 0.02 && a46 > 0.05], ["RightCapa1", 31, 45, (a46, e) => e < 0.02 && a46 < -0.05], ["Hips", 27, 45], ["Spine", 20, 33], ["Spine1", 11, 24], ["Spine2", 2.4, 15], ["Neck", 0, 5]], Gv = class {
  constructor(e, t) {
    let o = e.esqueleto, r = (n) => {
      let s = o.bones.findIndex((i) => i.name.replace(/^mixamorig:?/, "") === n);
      return s < 0 ? null : { o: o.bones[s], inv: o.boneInverses[s], ida: new qe(), volta: new qe() };
    };
    Object.assign(this, { d: t, giro: new Re(), faixas: PQ.map(([n, s, i, c]) => ({ ...r(n), a: s, c: i, onde: c })), peito: r("Spine2"), cabeca: r("Head"), bracos: ["Left", "Right"].map((n) => ({ de: r(n + "Arm").o, ate: r(n + "ForeArm").o, A: Sd(), B: Sd() })) }), this.quadro();
  }
  quadro() {
    for (let e of [...this.faixas, this.cabeca]) e.volta.multiplyMatrices(e.o.matrixWorld, e.inv), e.ida.copy(e.volta).invert();
    this.escala = this.cabeca.volta.getMaxScaleOnAxis();
    for (let e of this.bracos) e.A.setFromMatrixPosition(e.de.matrixWorld), e.B.setFromMatrixPosition(e.ate.matrixWorld);
    Va.set(0, 0, 1).transformDirection(DQ.multiplyMatrices(this.peito.o.matrixWorld, this.peito.inv)), Math.hypot(Va.x, Va.z) > 0.35 && this.giro.setFromAxisAngle(zQ, Math.atan2(Va.x, Va.z));
  }
  raio(e, t) {
    let { R: o } = this.d, r = o[0].length, n = Iy(Math.floor(e), 0, o.length - 2), s = Iy(e - n, 0, 1), i = (t / (2 * Math.PI) % 1 + 1) % 1 * r, c = Math.floor(i) % r, l = i - Math.floor(i), A = (p) => o[p][c] * (1 - l) + o[p][(c + 1) % r] * l;
    return A(n) * (1 - s) + A(n + 1) * s;
  }
  fora(e) {
    let t = 9, o = this.d;
    for (let r of this.faixas) {
      Va.copy(e).applyMatrix4(r.ida);
      let n = (o.y - Va.y) / o.dy;
      if (n < r.a || n > r.c) continue;
      let s = Va.x - o.x, i = Va.z - o.z;
      r.onde && !r.onde(s, i) || (t = Math.min(t, Math.hypot(s, i) - this.raio(n, Math.atan2(s, i))));
    }
    return t;
  }
  empurra(e, t, o, r = 0, n = 0) {
    let s = false;
    kD.copy(e);
    let i = this.d;
    if (n) for (let c of this.faixas) {
      if (c.onde) continue;
      Va.copy(e).applyMatrix4(c.ida);
      let l = (i.y - Va.y) / i.dy;
      if (l < c.a || l > c.c) continue;
      let A = Va.x - i.x, p = Va.z - i.z, u = Math.atan2(A, -p);
      if (Math.abs(u) <= n) continue;
      let d = Math.hypot(A, p), f = Math.sign(u) * n;
      Va.x = i.x + Math.sin(f) * d, Va.z = i.z - Math.cos(f) * d, e.copy(Va).applyMatrix4(c.volta), s = true;
    }
    for (let c of this.faixas) {
      Va.copy(e).applyMatrix4(c.ida);
      let l = (i.y - Va.y) / i.dy;
      if (l < c.a || l > c.c) continue;
      let A = Va.x - i.x, p = Va.z - i.z, u = Math.hypot(A, p) || 1e-4, d = this.raio(l, Math.atan2(A, p)) + t - u;
      if (d <= 1e-4 || c.onde && !c.onde(A, p)) continue;
      let f = d * Math.min(1, (l - c.a) / 1.6, (c.c - l) / 1.6);
      Va.x += A / u * f, Va.z += p / u * f, e.copy(Va).applyMatrix4(c.volta), s = true;
    }
    if (r) for (let { A: c, B: l } of this.bracos) {
      Hv.subVectors(l, c);
      let A = Iy(Oy.subVectors(e, c).dot(Hv) / Hv.lengthSq(), 0, 1), p = r * this.escala * (1 - 0.18 * A);
      Oy.copy(c).addScaledVector(Hv, A), mp.subVectors(e, Oy);
      let u = mp.length();
      u < p && u > 1e-4 && (e.addScaledVector(mp, (p - u) / u), s = true);
    }
    if (s && o && (mp.subVectors(e, kD), mp.lengthSq() > 1e-10)) {
      mp.normalize();
      let c = o.dot(mp);
      c < 0 && o.addScaledVector(mp, -c), o.multiplyScalar(0.94);
    }
    return s;
  }
  encosta(e, t, o) {
    let r = 0.24, n = null, s = 0, i = this.d;
    for (let l of this.faixas) {
      Va.copy(e).applyMatrix4(l.ida);
      let A = (i.y - Va.y) / i.dy;
      if (A < l.a || A > l.c) continue;
      let p = Va.x - i.x, u = Va.z - i.z, d = Math.hypot(p, u) - this.raio(A, Math.atan2(p, u)) - t;
      d < r && !(l.onde && !l.onde(p, u)) && (r = d, n = l, s = Math.hypot(p, u));
    }
    if (!n || r <= 0) return;
    Va.copy(e).applyMatrix4(n.ida);
    let c = 1 - r * o * Math.min(1, (0.24 - r) * 12) / s;
    Va.x = i.x + (Va.x - i.x) * c, Va.z = i.z + (Va.z - i.z) * c, e.copy(Va).applyMatrix4(n.volta);
  }
  rosto(e, t) {
    Va.copy(e).applyMatrix4(this.cabeca.ida);
    let o = Math.sign(t);
    return (Va.x - this.d.x) * o >= Math.abs(t) ? false : (Va.x = this.d.x + t, e.copy(Va).applyMatrix4(this.cabeca.volta), true);
  }
  lado(e) {
    return Va.copy(e).applyMatrix4(this.cabeca.ida).x - this.d.x;
  }
};
var XD = new s0(0, 1, 0), $D = (a46) => (a46 = Math.min(1, Math.max(0, a46)), a46 * a46 * (3 - 2 * a46)), yd = Math.PI / 180, pf = Aa.clamp, gp = new Re(), c5 = new Re(), FQ = new s0(), OQ = new Ia(), YD = new qe(), Wv = new s0(), ks = new s0(), Nv = class {
  constructor(e, t) {
    let o = (i) => e.corpo.getObjectByName(i), r = (...i) => i.map(o).filter(Boolean), n = (i) => {
      let c = o(i);
      return c && { o: c, aberto: c.quaternion.clone(), eixo: new s0(1, 0, 0).applyQuaternion(c.getWorldQuaternion(new Re()).invert()), escala: c.scale.clone() };
    };
    Object.assign(this, { b: e, tipo: t, t: Math.random() * 9, frente: new s0(), fios: [], espinhos: [], ombros: ["Left", "Right"].map((i) => ({ ...n(i + "Ombreira"), braco: e.ossos[i + "Arm"] })).filter((i) => i.o) });
    let s = (i, c) => {
      let l = r(...i);
      l.length && this.fios.push(new Vn(l, c));
    };
    if (t === "fossil" && (this.espinhos = Array.from({ length: 9 }, (i, c) => n("Espinho" + (c + 1))).filter(Boolean)), t === "peste") {
      this.chapeu = { ...n("Cartola"), x: 0, z: 0 };
      for (let [i, c] of [["LeftPena", [1, 0.35, 0]], ["RightPena", [-1, 0.35, 0]], ["PenaT", [0, 0.35, -1]]]) s([i], { f: [4.4, 4.4], z: 0.24, lim: 13, ponta: 0.22, rumo: c, vento: 0.7 });
      s(["Cruz"], { f: [2.9, 2.9], z: 0.16, prumo: 0.92, lim: 46, ponta: 0.16, rumo: [0, -1, 0], vento: 0.3 });
      for (let i of ["Left", "Right"]) s([i + "Frasco"], { f: [2.7, 2.7], z: 0.17, prumo: 0.92, lim: 52, ponta: 0.16, rumo: [0, -1, 0], cintura: 0.6, vento: 0.2 });
    }
    if (t === "tempestade") {
      this.gerador = n("Gerador");
      let i = this.gerador && { o: this.gerador.o, r: 0.24 };
      for (let [c, l] of [["Left", 2.1], ["Right", 1.85]]) s([1, 2, 3, 4].map((A) => c + "Cachecol" + A), { f: [l + 0.7, l], z: 0.24, prumo: 0.42, lim: 74, ponta: 0.22, vento: 2.1, evita: i });
      for (let [c, l] of [["FaixaA", 2.5], ["FaixaB", 2.2]]) s([1, 2, 3].map((A) => c + A), { f: [l + 0.5, l], z: 0.2, prumo: 0.72, lim: 80, ponta: 0.18, vento: 1.2, cintura: 1 });
    }
    t === "eclipse" && this.criaEclipse(e, o, s), t === "almas" && this.criaAlmas(s), t === "vael" && this.criaVael(s), t === "kaelen" && this.criaKaelen(s), t === "colosso" && this.criaColosso(s), /^(espectro|detona|polar|bufo)$/.test(t) && this.criaEspectro(s), t === "byakuro" && this.criaByakuro(s);
  }
  criaVael(e) {
    let t = this.casca = this.b.modelo.casca && new Gv(this.b, this.b.modelo.casca), o = [["Left", 1, 2.5], ["Right", -1, 2.65]];
    for (let [r, n] of [["M", 2.1], ["L", 2.3], ["R", 2.25]]) e([1, 2, 3, 4].map((s) => "Cabelo" + r + s), { f: [n + 1.3, n], z: 0.34, prumo: 0.6, lim: 38, ponta: 0.22, vento: 0.7, minimo: 0.045, atras: 0.95, deita: 0.8, casca: t, braco: r === "M" ? 0 : 0.13 });
    for (let [r, n, s] of o) e([r + "Franja1", r + "Franja2"], { f: [s + 1.5, s + 0.7], z: 0.28, prumo: 0.55, lim: 30, ponta: 0.16, final: [-0.09 * n, -1, 0], vento: 0.5, casca: t, face: true }), e([1, 2, 3].map((i) => r + "Mecha" + i), { f: [s + 1.4, s], z: 0.3, prumo: 0.7, lim: 44, ponta: 0.16, final: [0.04 * n, -1, 0.17], vento: 0.45, deita: 0.4, minimo: 0.024, casca: t, braco: 0.13 }), e([1, 2, 3].map((i) => r + "Cacho" + i), { f: [s + 1.2, s - 0.2], z: 0.28, prumo: 0.7, lim: 48, ponta: 0.09, final: [0.06 * n, -1, 0.12], vento: 0.55, deita: 0.4, minimo: 0.024, casca: t, braco: 0.13 });
    for (let [r] of o) e([r + "Brinco"], { f: [3.4, 3.4], z: 0.12, prumo: 1, lim: 50, ponta: 0.12, vento: 0.2 }), e([r + "AbaF1", r + "AbaF2"], { f: [2.8, 2.2], z: 0.26, prumo: 0.45, lim: 100, ponta: 0.22, vento: 0.6, cintura: 0.12, perna: ["UpLeg", "Leg", "Foot"].map((n) => this.b.ossos[r + n].o), para: r === "Left" ? 1 : -1 });
    e(["Colar"], { f: [3.6, 3.6], z: 0.18, prumo: 0.7, lim: 16, ponta: 0.16, vento: 0.1 }), e(["Gravata"], { f: [3.4, 3.4], z: 0.24, prumo: 0.4, lim: 14, ponta: 0.2, vento: 0.15 });
  }
  criaKaelen(e) {
    let t = (s) => [1, 2, 3].map((i) => s + i), o = (s) => ["UpLeg", "Leg"].map((i) => this.b.ossos[s + i].o), r = o("Left"), n = o("Right");
    for (let [s, i] of [["E", 2.5], ["D", 2.25]]) e(t("Manga" + s), { f: [i + 0.7, i], z: 0.3, prumo: 0.03, lim: 84, ponta: 0.16, vento: 0.5, cintura: 0.7 });
    e(t("JaqM"), { f: [2.7, 2.1], z: 0.28, prumo: 0.4, lim: 80, ponta: 0.12, vento: 0.9, tras: [r, n] });
    for (let [s, i, c] of [["L", r, 1], ["R", n, -1]]) e(t("Jaq" + s), { para: c, f: [2.9, 2.3], z: 0.28, prumo: 0.35, lim: 76, ponta: 0.12, vento: 0.8, tras: [i] });
    for (let [s, i, c] of [["A", [-0.4, 1, 0.5], 5], ["B", [0.2, 1, 0], 5.4], ["C", [-1, 0.3, 0.2], 4.8], ["D", [1, -0.2, 0], 5], ["E", [-0.2, -0.2, 1], 5.2], ["F", [0, 0.1, -1], 4.6]]) e([`Cabelo${s}1`], { f: [c, c], z: 0.3, lim: 9, ponta: 0.16, rumo: i, vento: 0.35 });
  }
  criaColosso(e) {
    for (let [t, o] of [["Left", 2.9], ["Right", 2.7]]) e([t + "Veste1", t + "Veste2"], { f: [o + 0.5, o], z: 0.3, prumo: 0.6, lim: 26, ponta: 0.16, vento: 0.5, cintura: 0.4 });
    e(["Alca1", "Alca2"], { f: [3.2, 2.8], z: 0.24, prumo: 0.2, lim: 60, ponta: 0.12, vento: 0.2, cintura: 0.3 });
  }
  criaEspectro(e) {
    let t = (n) => ["UpLeg", "Leg"].map((s) => this.b.ossos[n + s].o), o = t("Left"), r = t("Right");
    for (let [n, s, i, c] of [["E", 2.2, 1, [o]], ["F", 1.85, 1, [o]], ["G", 1.95, -1, [r]], ["D", 2.3, -1, [r]]]) e([1, 2, 3].map((l) => "Saia" + n + l), { para: i, tras: c, f: [s + 0.6, s], z: 0.24, lim: 64, ponta: 0.3, vento: 2.2 });
    e(["Tab1", "Tab2"], { f: [2.7, 2.2], z: 0.24, prumo: 0.4, lim: 70, ponta: 0.34, vento: 0.9, cintura: 0.8 }), e(["XaleF"], { f: [3.6, 3.6], z: 0.3, lim: 10, ponta: 0.18, vento: 0.3 }), e(["XaleT"], { f: [3.2, 3.2], z: 0.28, lim: 16, ponta: 0.24, vento: 0.8 }), e(["Capuz"], { f: [4, 4], z: 0.3, lim: 8, ponta: 0.12, rumo: [0, 0.2, -1], vento: 0.4 }), e(["AbaD"], { f: [3.3, 3.3], z: 0.26, lim: 26, ponta: 0.2, vento: 0.8 }), e(["Losango"], { f: [3, 3], z: 0.18, prumo: 0.6, lim: 36, ponta: 0.18, vento: 0.2, cintura: 0.6 });
  }
  /** Manto bipartido de dez panos, cabelo comprido, mangas largas, abas do quimono, brincos e os dois pingentes do cinto. O manto pesa na ponta e arrasta no chão. */
  /** Dois pontos presos ao osso da bainha: a boca e a ponteira. Saem da malha em repouso, para valer em qualquer escala. */
  sayaPontas() {
    let o = this.b.ossos.Bainha.o, c = [], v = new s0();
    o.updateWorldMatrix(true, false);
    this.b.corpo.traverse((m) => {
      if (!m.isSkinnedMesh) return;
      let k = m.skeleton.bones.indexOf(o), { position: P, skinIndex: I, skinWeight: W } = m.geometry.attributes;
      if (k >= 0) for (let i = 0; i < P.count; i++) for (let j = 0; j < 4; j++) if (W.getComponent(i, j) > 0.9 && I.getComponent(i, j) === k) { c.push(o.worldToLocal(m.localToWorld(m.getVertexPosition(i, v))).clone()); break; }
    });
    if (!c.length) return null;
    let longe = (p) => c.reduce((a, q) => q.distanceToSquared(p) > a.distanceToSquared(p) ? q : a), a = longe(c[0]), b = longe(a), h = o.worldToLocal(this.b.ossos.Hips.o.getWorldPosition(v)), f = a.distanceToSquared(h) < b.distanceToSquared(h) ? [a, b] : [b, a];
    return f.map((p) => { let q = new o.constructor(); q.position.copy(p), o.add(q); return q; });
  }
  criaByakuro(e) {
    let t = (r) => ["UpLeg", "Leg"].map((n) => this.b.ossos[r + n].o), o = { Left: t("Left"), Right: t("Right") }, n = (r, q) => Array.from({ length: q }, (s, i) => r + (i + 1)), saya = this.sayaPontas();
    for (let [r, s, i] of [["Left", 1, 0], ["Right", -1, 0.12]]) {
      e(n(r + "MantoT", 4), { saya, para: s, tras: [o[r]], f: [2.3 + i, 1.7 + i], z: 0.34, prumo: 0.34, lim: 62, ponta: 0.34, vento: 1.5 });
      e(n(r + "MantoS", 4), { saya, para: s, tras: [o[r]], f: [2.2 + i, 1.65 + i], z: 0.34, prumo: 0.3, lim: 62, ponta: 0.34, vento: 1.6 });
      e(n(r + "MantoF", 4), { para: s, f: [2.4 + i, 1.8 + i], z: 0.34, prumo: 0.34, lim: 58, ponta: 0.34, vento: 1.3 });
      e(n(r + "Manga", 2), { f: [3.1 + i, 2.5 + i], z: 0.3, prumo: 0.5, lim: 44, ponta: 0.2, vento: 0.6 });
      e(n(r + "SaiaF", 3), { para: s, f: [2.9 + i, 2.2 + i], z: 0.26, prumo: 0.5, lim: 86, ponta: 0.24, vento: 0.7, cintura: 0.5, perna: ["UpLeg", "Leg", "Foot"].map((q) => this.b.ossos[r + q].o) });
      e(n(r + "SaiaS", 3), { para: s, tras: [o[r]], f: [2.7 + i, 2.1 + i], z: 0.28, prumo: 0.4, lim: 66, ponta: 0.24, vento: 0.9, cintura: 0.4 });
      e(n(r + "SaiaT", 3), { para: s, tras: [o[r]], f: [2.6 + i, 2 + i], z: 0.28, prumo: 0.4, lim: 66, ponta: 0.24, vento: 0.9, cintura: 0.4 });
      e(n(r + "Cabelo", 4), { f: [3.1 + i, 1.8 + i], z: 0.34, prumo: 0.6, lim: 34, ponta: 0.22, vento: 0.7 });
      e(n(r + "Mecha", 3), { f: [3 + i, 2 + i], z: 0.32, prumo: 0.68, lim: 32, ponta: 0.16, vento: 0.5 });
      e(n(r + "Franja", 2), { f: [3.8 + i, 3 + i], z: 0.3, prumo: 0.5, lim: 20, ponta: 0.12, vento: 0.4 });
      e([r + "Brinco1"], { f: [3.3, 3.3], z: 0.12, prumo: 1, lim: 50, ponta: 0.1, vento: 0.2 });
    }
    e(n("MantoM", 4), { saya, tras: [o.Left, o.Right], f: [2.25, 1.65], z: 0.34, prumo: 0.34, lim: 62, ponta: 0.34, vento: 1.5 });
    e(n("CabeloM", 4), { f: [3, 1.75], z: 0.34, prumo: 0.6, lim: 34, ponta: 0.22, vento: 0.7 });
    e(n("Rabo", 3), { f: [3, 2.1], z: 0.3, prumo: 0.3, lim: 40, ponta: 0.2, vento: 0.7 });
    e(n("PendA", 3), { f: [2.9, 2.3], z: 0.15, prumo: 0.9, lim: 60, ponta: 0.16, vento: 0.3, cintura: 1 });
    e(n("PendB", 3), { f: [3.2, 2.6], z: 0.13, prumo: 0.9, lim: 60, ponta: 0.12, vento: 0.2, cintura: 1 });
  }
  criaAlmas(e) {
    this.porAlma = [];
    for (let [t, o] of ["F", "I", "U"].entries()) {
      this.fios = [];
      let r = (n, s) => Array.from({ length: s }, (i, c) => o + n + (c + 1));
      e(r("Ponta", 2), { f: [3.6, 3], z: 0.26, lim: 26, ponta: 0.12, vento: 0.5 });
      for (let [n, s] of [["A", 2.5], ["B", 2.25]]) e(r("Cordao" + n, 2), { f: [s + 0.4, s], z: 0.17, prumo: 0.9, lim: 70, ponta: 0.16, vento: 0.7, cintura: 1 });
      for (let [n, s] of [["Alta", 1.9], ["Meia", 2.05], ["Baixa", 2.2], ["Lado", 2.4], ["Funda", 2.3]]) e(r(n, 3), { f: [s + 0.6, s], z: 0.24, prumo: 0.1, lim: 60, ponta: 0.22, vento: 2, cintura: n === "Alta" ? 0 : 0.35 });
      if (t === 2 && e(["URabicho1"], { f: [2.3, 2.3], z: 0.2, prumo: 0.5, lim: 60, ponta: 0.2, vento: 1.8 }), t < 2) for (let [n, s] of [["AbaF", 1], ["AbaT", 0.8]]) e([n + 1, n + 2], { f: [2.9, 2.4], z: 0.24, prumo: 0.5, lim: 50, ponta: 0.16, vento: 0.7, cintura: n === "AbaF" ? 1 : 0.02 });
      if (t > 0) for (let n of ["Left", "Right"]) e([n + "Tasset"], { f: [4.2, 4.2], z: 0.3, prumo: 0.12, lim: 54, ponta: 0.2, rumo: [n === "Left" ? 0.35 : -0.35, -1, 0.3], cintura: 0.8, vento: 0.15 });
      t === 1 && e(["Borla"], { f: [3, 3], z: 0.16, prumo: 0.4, lim: 60, ponta: 0.12, rumo: [-0.65, 0.75, 0], vento: 0.5 }), this.porAlma.push(this.fios);
    }
    this.fios = this.porAlma[0];
  }
  criaEclipse(e, t, o) {
    let r = (f, x) => {
      let M = t(f), R = M.getWorldQuaternion(new Re()).invert();
      return { o: M, aberto: M.quaternion.clone(), x: new s0(1, 0, 0).applyQuaternion(R), z: new s0(0, 0, 1).applyQuaternion(R), escala: M.scale.clone(), a: 0, va: 0, b: 0, vb: 0, ...x };
    };
    for (let [f, x] of [["FaixaA", 2.3], ["LeftFita", 1.9], ["RightFita", 2.05]]) o([1, 2, 3].map((M) => f + M), { f: [x + 0.6, x], z: 0.22, prumo: f === "FaixaA" ? 0.7 : 0.34, lim: 78, ponta: 0.18, vento: 1.5, cintura: f === "FaixaA" ? 1 : 0.25 });
    o(["Tanga1", "Tanga2"], { f: [2.9, 2.4], z: 0.24, prumo: 0.5, lim: 46, ponta: 0.14, vento: 0.7 });
    for (let f of ["Left", "Right"]) o([f + "Tasset"], { f: [4.2, 4.2], z: 0.3, prumo: 0.12, lim: 54, ponta: 0.2, rumo: [f === "Left" ? 0.2 : -0.35, -1, 0.35], cintura: 0.8, vento: 0.15 }), o([f + "Corrente"], { f: [5.2, 5.2], z: 0.16, prumo: 0.2, lim: 13, ponta: 0.09, rumo: [0, -1, 0], vento: 0.1 });
    let n = e.esqueleto, s = n.bones.findIndex((f) => /Head$/.test(f.name)), i = n.boneInverses[s], c = e.cor, l = e.modelo.fogo.pontos, A = {};
    for (let f of l) {
      let x = f.osso + Math.round(f.p.x * 12);
      (!A[x] || f.p.y > A[x].p.y) && (A[x] = f);
    }
    let p = Object.values(A), u = p.flatMap((f, x) => [0, 1].slice(0, x % 3 ? 1 : 2).map((M) => ({ p: f.p.clone().addScaledVector(XD, -0.05), rumo: new s0(f.p.x * 0.8, 1, -0.3).normalize().multiplyScalar(2.2), c: f.c, t: 0.036 + 0.018 * (x * 0.618 % 1), d: 0.6 + 0.35 * (x * 0.38 % 1), fase: x * 0.618 + M * 0.5 }))), d = l.filter((f) => f.h > 0.15 && f.h < 0.6);
    for (let f = 0; f < 7; f++) {
      let x = d[Math.floor(f * 0.618 * d.length) % d.length];
      u.push({ p: x.p.clone(), rumo: new s0(x.p.x, 1, -0.3).normalize(), c: x.c, t: 65e-4 + 3e-3 * (f % 3) / 2, d: 1.2 + 0.2 * (f % 4), brasa: true });
    }
    this.sol = { halo: r("Halo"), eclipse: r("Eclipse"), queixo: r("Queixo"), raiz: r("Fogo"), linguas: ["A", "B", "C", "D", "E", "F", "G"].map((f, x) => r("Fogo" + f, { w: 5.2 + x * 1.7 % 3.1, fase: x * 1.9 })), cabeca: n.bones[s], inv: i, fogo: new up(n.bones[s], i, c, u, XD), antes: new s0(1e3, 0, 0), vel: new s0(), giro: 0 };
  }
  viveEclipse(e, t, o, r) {
    let n = this.sol, s = e.cor.chama.value, i = s.x += o * (1 + 0.4 * r + 0.35 * Math.min(1, e.ourica || 0)), c = e.pesoFolha || 0, l = (_, E, g) => _.o.quaternion.copy(_.aberto).multiply(gp.setFromAxisAngle(_.x, E * yd)).multiply(c5.setFromAxisAngle(_.z, g * yd));
    s.y = Math.min(1.4, 0.8 * r + 0.5 * (e.ourica || 0)), Wv.setFromMatrixPosition(n.cabeca.matrixWorld), ks.copy(Wv).sub(n.antes), n.antes.copy(Wv), t > 1e-4 && ks.length() < 0.7 ? n.vel.lerp(ks.divideScalar(t), Math.min(1, t * 16)) : t > 1e-4 && n.vel.set(0, 0, 0), ks.copy(n.vel).multiplyScalar(-0.12), ks.length() > 1.1 && ks.setLength(1.1), ks.y = Math.max(-0.6, ks.y) + 1, ks.normalize().applyQuaternion(gp.setFromRotationMatrix(YD.extractRotation(YD.multiplyMatrices(n.cabeca.matrixWorld, n.inv))).invert()), n.fogo.cima.copy(ks), n.fogo.malha.visible = !!e.pecas.coroa?.chamas?.mostra;
    let A = n.raiz, p = pf(Math.atan2(ks.z, Math.max(0.05, ks.y)) / yd, -42, 42), u = pf(-Math.atan2(ks.x, Math.max(0.05, Math.hypot(ks.y, ks.z))) / yd, -36, 36);
    A.va += ((p - A.a) * 120 - A.va * 13) * t, A.a += A.va * t, A.vb += ((u - A.b) * 120 - A.vb * 13) * t, A.b += A.vb * t;
    for (let _ of n.linguas) {
      let E = i * _.w + _.fase, g = 1 + 0.26 * r + 0.2 * Math.min(1, e.ourica || 0) + 0.15 * Math.sin(E * 1.27) + 0.08 * Math.sin(E * 2.3 + 1);
      l(_, A.a * 0.62 + Math.sin(E) * 6 + Math.sin(E * 1.7) * 3, A.b * 0.62 + Math.cos(E * 0.8) * 6.5 + Math.sin(E * 2.1) * 2.6), _.o.scale.set(1 + 0.08 * r, g, 1 + 0.08 * r);
    }
    n.giro += t * ((e.halo || 0) * 5.5), e.halo || (n.giro += (Math.round(n.giro / (Math.PI / 4)) * (Math.PI / 4) - n.giro) * Math.min(1, t * 5));
    let d = 1 + 8e-3 * Math.sin(this.t * 1.7) + r * 0.055 * (0.5 + 0.5 * Math.sin(this.t * (3 + 5 * r))) + 0.1 * (e.halo || 0);
    n.halo.o.scale.copy(n.halo.escala).multiplyScalar(d), n.halo.o.quaternion.copy(n.halo.aberto).multiply(gp.setFromAxisAngle(n.halo.x, -A.a * 0.12 * yd)).multiply(c5.setFromAxisAngle(n.halo.z, n.giro)), n.eclipse.o.scale.copy(n.eclipse.escala).multiplyScalar(1 + 0.02 * Math.sin(this.t * 2.2) + r * 0.05 * Math.sin(this.t * 7) + 0.3 * Math.min(1, e.carga || 0));
    let f = e.acao;
    if (f?.cronometrado && f.forte) {
      let [_, E] = f.acerto;
      e.abreBoca = Math.max(e.abreBoca, 22 * (e.tAcao < _ ? $D(e.tAcao / _ * 1.2) : 1 - $D((e.tAcao - _) / Math.max(0.03, (E - _) * 0.8))));
    }
    let M = Math.max(e.abreBoca, (2 + 4 * r) * (0.5 + 0.5 * Math.sin(this.t * 3.1)) * (1 - c)), R = n.queixo;
    R.a += (M - R.a) * Math.min(1, t * 30), e.abreBoca *= Math.exp(-9 * t), R.o.quaternion.copy(R.aberto).multiply(gp.setFromAxisAngle(Wv.copy(R.x).multiplyScalar(0.65).addScaledVector(R.z, -0.76).normalize(), -R.a * yd));
  }
  zera() {
    this.porAlma && (this.fios = this.porAlma[this.b.alma]);
    for (let e of this.fios) for (let t of e.l) t.livre = true;
  }
  vive(e) {
    let t = this.b, o = Math.min(e, 0.04);
    this.t += o, t.raiz.updateMatrixWorld(true);
    let r = t.cor.pressao.value;
    for (let c of this.ombros) gp.copy(c.braco.alvo).multiply(c5.copy(c.braco.aberto).invert()), c5.identity().slerp(gp, this.tipo === "fossil" ? 0.42 : 0.5), c.o.quaternion.copy(c5).multiply(c.aberto);
    let n = t.ourica || 0;
    if (t.ourica = Math.max(0, n - o * 2.4), this.espinhos.forEach((c, l) => {
      let A = -3.4 * Math.sin(this.t * 1.9 - l * 0.55) * (0.35 + 0.65 * r) - 11 * Math.min(1, n) - 7 * (t.quatro || 0) * Math.max(0, Math.sin(t.fase - l * 0.35));
      c.o.quaternion.copy(c.aberto).multiply(gp.setFromAxisAngle(c.eixo, A * yd)), c.o.scale.copy(c.escala).multiplyScalar(1 + 0.05 * r + 0.1 * Math.min(1, n));
    }), this.chapeu) {
      let c = this.chapeu, l = FQ.set(0, 1, 0).applyQuaternion(t.sk.W.Head), A = Math.atan2(l.z, l.y), p = Math.atan2(l.x, l.y), u = pf((c.ax ?? A) - A, -0.2, 0.2), d = pf((c.az ?? p) - p, -0.2, 0.2), f = Math.min(1, o * 15);
      c.ax = A, c.az = p, c.x += (pf(u * 1.1, -0.06, 0.06) - c.x) * f, c.z += (pf(-d * 1.1, -0.06, 0.06) - c.z) * f, c.o.quaternion.copy(c.aberto).multiply(gp.setFromEuler(OQ.set(c.x, 0, c.z)));
    }
    if (this.gerador) {
      let c = this.gerador, l = r > 0.9 ? 0.05 * Math.max(0, Math.sin(this.t * 11)) ** 2 : 0;
      c.o.scale.copy(c.escala).multiplyScalar(1 + l + 0.012 * Math.sin(this.t * 2.6));
    }
    this.sol && this.viveEclipse(t, o, e, r), this.frente.set(0, 0, 1).applyQuaternion(t.raiz.quaternion);
    let s = Math.min(1, (t.corre || 0) + (t.pesoAr || 0) * 0.6 + n), i = Math.max(0, t.pano.f || 0);
    this.casca?.quadro();
    for(let c of this.fios){
 if(this.tipo==="bufo"){
 let w=t.nomeAcao==="pose"&&!t.saindo?1:t.cortePeso||0;
 c.lim=64-54*w;c.z=.24+.44*w;c.vento=2.2-1.5*w
 }
 c.passo(o,this.t,s,i,this.frente)
}
  }
};
var Ro = Math.PI / 180, bp = (a46 = 0, e = 0, t = 0, o = "XYZ") => new Re().setFromEuler(new Ia(a46 * Ro, e * Ro, t * Ro, o)), To = Aa.clamp, ql = Aa.lerp, Un = (a46) => (a46 = To(a46, 0, 1), a46 * a46 * (3 - 2 * a46)), IQ = new W0().setRGB(1, 0.5, 0.35), BQ = new s0(0, -1, 0), jv = new qe(), VQ = new qe(), UQ = new Re(), Mi = new s0(0, 1, 0), HQ = new s0(0, 0, 1), KD = /^(cara|pelame|crista)$/;
async function ez(a46) {
  let e = await new Kh().parseAsync(a46, ""), t = {}, o = [], r = [];
  e.scene.updateMatrixWorld(true), e.scene.traverse((v) => {
    let S = v.userData;
    S.slot && ((t[S.slot] ??= []).push(S), S.slot === "corpo" && r.push(v)), v.isSkinnedMesh && o.push(v);
  });
  for (let v of o) Hy(v.geometry, e.scene.userData.imperio, e.scene.userData.magma);
  let n = null;
  if (e.scene.userData.magma === true) {
    let v = e.scene.userData.pose, S = (L) => {
      let T = new Re(), q = [];
      for (let D = e.scene.getObjectByName("mixamorig" + L); D; D = D.parent) {
        let w = v[D.name.replace(/^mixamorig:?/, "")];
        w && q.unshift(w);
      }
      for (let D of q) T.multiply(new Re(...D));
      return Mi.clone().applyQuaternion(T.invert());
    };
    n = { ForeArm: S("RightForeArm"), Hand: S("LeftHand"), pontos: [] };
    for (let L of o) {
      let T = L;
      for (; !T.userData.slot; ) T = T.parent;
      let q = T.userData.slot;
      /^(crista|labaredas)$/.test(q) && n.pontos.push(...xy(L.geometry, L.skeleton.bones, q === "crista" ? [{ de: /./, cima: Mi }] : [{ de: /^RightFogo/, cima: n.ForeArm }, { de: /^LeftFogo/, cima: n.Hand }]).map((D) => ({ s: q, l: D })));
    }
  }
  if (e.scene.userData.magma === "eclipse") {
    n = { pontos: [] };
    for (let v of o) {
      let S = v;
      for (; !S.userData.slot; ) S = S.parent;
      S.userData.slot === "coroa" && n.pontos.push(...xy(v.geometry, v.skeleton.bones, [{ de: /./, cima: Mi }]).flat());
    }
  }
  let { pose: s, garra: i, rodas: c, bocas: l, patina: A, polido: p, fosco: u, fio: d, pelo: f, imperio: x, lanca: M, kits: R, magma: _, charuto: E } = e.scene.userData, g = o.filter((v) => r.some((S) => {
    let L = v;
    for (; L && L !== S; ) L = L.parent;
    return L;
  }));
  for (let v of g) {
    let S = v;
    for (; !S.userData.slot; ) S = S.parent;
    let L = v.geometry, T = L.attributes.normal, q = L.attributes.position, D = new Float32Array(T.count).fill({ junta: 2, sombra: 3 }[v.material.name] || 0);
    if (S.userData.opcao === "cabeca" && !s) for (let w = 0; w < T.count; w++) D[w] = q.getZ(w) > 0.12 && Math.abs(q.getX(w)) < 0.15 ? 1 : 0;
    L.setAttribute("rosto", new et(D, 1));
  }
  let m = r[0].parent, b = (v) => {
    let S = v;
    for (; !S.userData.slot; ) S = S.parent;
    return S.userData.alma;
  };
  for (let v of new Set(g.map(b))) {
    let S = g.filter((T) => b(T) === v), L = new tn(bi(S.map((T) => T.geometry)), S[0].material);
    L.name = "corpo_inteiro" + (v || ""), L.userData = { slot: "corpo", opcao: "inteiro", rotulo: "Corpo", alma: v }, m.add(L), L.bind(S[0].skeleton, S[0].bindMatrix);
  }
  r.forEach((v) => v.removeFromParent());
  let h = [];
  return e.scene.traverse((v) => {
    v.isSkinnedMesh && h.push(v);
  }), GQ(h), { cena: e.scene, clipe: e.animations[0], catalogo: t, pose: s, garra: i, rodas: c, bocas: l, patina: A, polido: p, fosco: u, fio: d, pelo: f, imperio: x, lanca: M, kits: R, magma: _, casca: e.scene.userData.casca, charuto: E, fogo: n };
}
var tz = [["Shoulder", "Arm", "ForeArm"], ["Arm", "ForeArm", "Hand"], ["ForeArm", "Hand", "HandMiddle1"], ["Hips", "UpLeg", "Leg"], ["UpLeg", "Leg", "Foot"], ["Leg", "Foot", "ToeBase"]];
function GQ(a46) {
  let e = [], t = (c) => c.name.replace(/^mixamorig:?/, ""), o = a46[0].skeleton.bones, r = o.map(t), n = new Uint16Array(256), s = new Uint16Array(256), i = (c, l) => {
    let A = new l(c.count * 4);
    for (let p = 0; p < A.length; p++) A[p] = c.getComponent(p >> 2, p & 3);
    return A;
  };
  for (let c of ["Left", "Right"]) for (let [l, A] of tz) {
    let p = r.indexOf(l === "Hips" ? l : c + l), u = r.indexOf(c + A), d = o[u], f = new pl(), x = e.length;
    f.name = "Meia" + c + A, f.position.copy(d.position), f.quaternion.copy(d.quaternion), f.scale.copy(d.scale), d.parent.add(f), e.push({ o: f, ia: p, ib: u, im: o.length + x }), n[p] |= 1 << x, s[u] |= 1 << x;
  }
  for (let c of new Set(a46.map((l) => l.skeleton))) {
    for (let { o: l, ib: A } of e) c.bones.push(l), c.boneInverses.push(c.boneInverses[A].clone());
    c.init();
  }
  for (let c of new Set(a46.map((l) => l.geometry))) {
    let l = c.attributes.position.count, A = i(c.attributes.skinIndex, Uint8Array), p = i(c.attributes.skinWeight, Float32Array), u = c.userData.dono = new Uint8Array(l), d = false;
    for (let f = 0, x = 0; f < l; f++, x += 4) {
      let M = x, R = 0, _ = 0;
      for (let E = x; E < x + 4; E++) p[E] > p[M] && (M = E), p[E] > 0 && (R |= n[A[E]], _ |= s[A[E]]);
      u[f] = A[M];
      for (let E = R & _; E; E &= E - 1) {
        let { ia: g, ib: m, im: b } = e[31 - Math.clz32(E & -E)], h = -1, v = -1;
        for (let q = x; q < x + 4; q++) p[q] > 0 && (A[q] === g ? h = q : A[q] === m && (v = q));
        if (h < 0 || v < 0) continue;
        let S = Math.min(p[h], p[v]), L = p[h] <= p[v] ? h : v, T = L === h ? v : h;
        p[T] -= S, A[L] = b, p[L] = 2 * S, d = true;
      }
    }
    d && c.setAttribute("skinIndex", new et(A, 4)).setAttribute("skinWeight", new et(p, 4));
  }
}
function Hy(a46, e, t) {
  let o = a46.attributes.position, r = a46.attributes.normal, n = /* @__PURE__ */ new Map(), s = (A) => `${Math.round(o.getX(A) * 5e3)},${Math.round(o.getY(A) * 5e3)},${Math.round(o.getZ(A) * 5e3)}`;
  for (let A = 0; A < o.count; A++) {
    let p = s(A);
    n.has(p) || n.set(p, []);
    let u = n.get(p), d = new s0().fromBufferAttribute(r, A);
    u.some((f) => f.dot(d) > 0.995) || u.push(d);
  }
  let i = null;
  if (t && t !== true && t !== "magma") {
    i = /* @__PURE__ */ new Set();
    for (let A = 0; A < o.count; A++) a46.attributes._mistura?.getX(A) > 0.12 && i.add(s(A));
  }
  let c = new Float32Array(o.count * 3), l = new Float32Array(o.count);
  for (let A = 0; A < o.count; A++) {
    let p = new s0();
    for (let d of n.get(s(A))) p.add(d);
    p.normalize().multiplyScalar(t && (a46.attributes._mistura?.getX(A) > 0.75 || i?.has(s(A))) ? 0 : e === "terno" ? Math.max(0, 1 - (a46.attributes._mistura?.getY(A) || 0) * 1.2) : e && a46.attributes._mistura?.getY(A) > 0.5 ? 0.3 : a46.attributes._folhak ? a46.attributes._folhak.getY(A) ? a46.attributes._folhak.getY(A) > 0.99 ? 0.62 : 0 : 0.22 : 1).toArray(c, A * 3);
    let u = Math.sin(r.getX(A) * 91.7 + r.getY(A) * 47.3 + r.getZ(A) * 71.1) * 437.5;
    l[A] = u - Math.floor(u);
  }
  a46.setAttribute("suave", new et(c, 3)), a46.setAttribute("tom", new et(l, 1));
}
var xi = (a46, e, t, o) => a46 < e ? a46 / e : a46 < t ? 1 : Math.max(0, 1 - (a46 - t) / (o - t)), WQ = { couraca: { dur: 12 / 60, f(a46, e, t) {
  let o = xi(a46, 0.16, 0.3, 1);
  e("Spine1", -4 * o, 0, 0), e("Head", 9 * o, 0, 0), t.incha = Math.max(t.incha, 0.06 * xi(a46, 0.3, 0.55, 1));
} }, haste: { dur: 18 / 60, f(a46, e, t) {
  let o = xi(a46, 0.25, 0.4, 1);
  e("Spine1", -5 * o, 0, 0), e("Head", 8 * o, 0, 0), t.incha = Math.max(t.incha, 0.05 * xi(a46, 0.3, 0.55, 1));
} }, escudo: { dur: 16 / 60, f(a46, e) {
  let t = xi(a46, 0.28, 0.34, 0.8);
  e("RightArm", 0, -26 * t, 0), e("RightForeArm", 0, 24 * t, 0), e("Spine1", 2 * t, -5 * t, 0);
} }, navalha: { dur: 26 / 60, f(a46, e) {
  e("Head", 0, 0, 10 * xi(a46, 0.18, 0.6, 1));
} }, descarga: { dur: 22 / 60, f(a46, e, t) {
  let o = xi(a46, 0.2, 0.5, 1), r = Math.sin(a46 * 90) * o;
  e("LeftShoulder", 0, 0, 9 * o), e("RightShoulder", 0, 0, -9 * o), e("Spine2", -5 * o, 0, 1.6 * r), e("Head", -8 * o, 0, 2 * r), t.incha = Math.max(t.incha, 0.05 * o);
} }, troca: { dur: 20 / 60, f(a46, e, t) {
  let o = xi(a46, 0.22, 0.45, 1);
  e("Head", -11 * o, 0, 0), e("Spine2", -5 * o, 0, 0), e("LeftShoulder", 0, 0, 8 * o), e("RightShoulder", 0, 0, -8 * o), t.incha = Math.max(t.incha, 0.035 * o);
} }, tiqueFluxo: { dur: 26 / 60, f(a46, e) {
  let t = xi(a46, 0.3, 0.5, 1);
  e("Head", 9 * t, 0, 0), e("Spine2", 4 * t, 0, 0), e("LeftShoulder", 0, 0, -9 * t), e("RightShoulder", 0, 0, 9 * t);
} }, tiqueImpacto: { dur: 24 / 60, f(a46, e, t) {
  let o = xi(a46, 0.14, 0.42, 0.7), r = xi(a46, 0.55, 0.75, 1);
  e("Head", 0, 6 * o, 24 * o - 10 * r), e("Neck", 0, 0, 7 * o), e("LeftShoulder", 0, 0, 10 * r), e("RightShoulder", 0, 0, -10 * r), t.incha = Math.max(t.incha, 0.05 * r);
} }, tiqueSombra: { dur: 20 / 60, f(a46, e) {
  let t = a46 < 0.45 ? 1 : a46 < 0.9 ? -0.8 : 0;
  e("Head", -4 * Math.abs(t), 14 * t, 24 * t);
} }, alivio: { dur: 14 / 60, f(a46, e) {
  let t = Math.sin(Math.min(1, a46 * 1.4) * Math.PI);
  e("LeftShoulder", 0, 0, 7 * t), e("RightShoulder", 0, 0, -7 * t), e("Spine2", -3 * t, 0, 0);
} }, uivo: { dur: 26 / 60, f(a46, e, t) {
  let o = xi(a46, 0.2, 0.55, 1), r = a46 < 0.7 ? Math.sin(a46 * 70) * (0.7 - a46) : 0;
  e("Head", -26 * o, 0, 2 * r), e("Neck", -10 * o, 0, 0), e("Spine2", -7 * o, 0, 3 * r), e("LeftShoulder", 0, 0, 13 * o), e("RightShoulder", 0, 0, -13 * o), t.abreBoca = Math.max(t.abreBoca, 38 * o), t.ourica = Math.max(t.ourica, o), t.lobo?.corrente.sacode(5 * o);
} }, rosna: { dur: 16 / 60, f(a46, e, t) {
  let o = xi(a46, 0.25, 0.6, 1);
  e("Head", 5 * o, 0, Math.sin(a46 * 60) * 1.6 * o), t.abreBoca = Math.max(t.abreBoca, 18 * o), t.ourica = Math.max(t.ourica, o);
} }, aba: { dur: 24 / 60, f(a46, e, t) {
  let o = xi(a46, 0.25, 0.6, 1);
  e("Head", 7 * o, 0, 0), t.terno && (t.terno.aba = o);
} }, ruptura: { dur: 14 / 60, f(a46, e) {
  let t = (1 - a46) * Math.sin(a46 * 40);
  e("RightHand", 0, 9 * t, 7 * t), e("RightForeArm", 0, 3 * t, 0);
} } }, NQ = { golpe: [0.14, 13], forte: [0.26, 24], dor: [0.24, 20], cai: [0.6, 28], grito: [0.9, 30] }, jQ = [0.235, -0.02, 0.07], wl = class {
  constructor(e, t, o) {
    this.modelo = e, this.armadura = 0, this.raiz = new Te(), this.corpo = $h(e.cena), this.raiz.add(this.corpo), this.pecas = {}, this.brilho = 0, this.carga = 0, this.alma = 0, this.cor = { frio: { value: new W0(0.3, 0.52, 0.66) }, quente: { value: new W0(1, 0.74, 0.46) }, rosto: { value: new W0() }, sombra: { value: new W0(0.02, 0.2, 0.3) }, energia: { value: new W0("#35e0ff") }, forca: { value: 1 }, junta: { value: new W0("#9a5f46") }, pano: { value: new W0("#7a1a24") }, carne: { value: new W0("#d39a78") }, aco: e.imperio === "aco", aceso: { value: 0 }, acende: { value: new W0("#46e4ff") }, acendeK: { value: 0 }, onda: { value: -1 }, chama: { value: new Oa() }, breu: { value: 0 }, corpo: e.magma ? e.magma === true ? "magma" : e.magma : e.patina ? "latao" : e.polido ? "lamina" : e.fosco ? "aco" : e.garra ? "quitina" : e.pelo ? "pelo" : e.imperio ? e.imperio === "terno" ? "terno" : "imperio" : e.pose ? "pedra" : "madeira", padrao: { value: 0 }, tinta2: { value: new W0(rf) }, acabado: { value: 0 }, pressao: { value: 0 } };
    let r = [];
    this.corpo.traverse((A) => {
      A.isSkinnedMesh && r.push(A);
    }), this.corpoInteiro = r.find((A) => A.userData.slot === "corpo");
    let n = this.esqueleto = this.corpoInteiro.skeleton;
    for (let A of r) {
      A.bind(n, A.bindMatrix);
      let p = A;
      for (; !p.userData.slot; ) p = p.parent;
      let { slot: u, opcao: d } = p.userData, f = A.material.name, x = A.material.color.clone(), M = (_, E = 0) => {
        let g = new tn(A.geometry, _);
        return g.frustumCulled = false, g.renderOrder = E, g.bind(n, A.bindMatrix), A.add(g), g;
      };
      A.frustumCulled=false;
      if(/^(detona|polar|bufo|byakuro)$/.test(e.magma)){
       A.material=A.material.clone();A.castShadow=A.receiveShadow=true;A.material.color.setScalar(e.magma==="bufo"?1.55:f==="Energia"?1.4:1.03);
       if(A.material.map){A.material.map.anisotropy=4;A.material.emissiveMap=A.material.map;A.material.emissive.setScalar(e.magma==="bufo"?.93:f==="Uniforme"?.22:.36)}
       if(e.magma==="bufo")pano21(this,A.material,f);
       let zone=((this.pecas[u]??={})[d]??={nos:[],zonas:{},info:p.userData});
       if(A.material.emissive)zone.zonas.tinta={mat:A.material};
       if(e.magma==="byakuro"&&f==="Lamina"){A.material.roughness=.3;A.material.metalness=.25;A.material.emissive.setScalar(.5);M(nf)}else if(f==="Forro"){A.material.roughness=.8;A.material.metalness=0;e.magma==="byakuro"&&u==="manto"&&fundoManto(A.material,"-.075")}else if(f!=="Energia"){A.material.roughness=.69;A.material.metalness=.06;e.magma==="byakuro"&&u==="manto"&&f==="Pintura"&&fundoManto(A.material,".3*smoothstep(-.06,-.16,position.z)*smoothstep(.3,.45,position.y)*(1.-smoothstep(1.06,1.2,position.y))");M(e.magma==="byakuro"&&u==="manto"&&f==="Pintura"?panoBk:nf);M(Y3)}
       ((this.pecas[u]??={})[d]??={nos:[],zonas:{},info:p.userData}).nos.push(p);continue
      }
      u === "fendas" ? (A.material = new it({ fog: false }), M(by(this.cor, e.lanca?.mao || e.kits ? ".0035" : e.patina || e.imperio ? ".009" : ".02"), 2)) : f === "tinta" ? A.material = X3 : (A.material = this.pecas[u]?.[d]?.zonas[f]?.mat || $3(A, f, this.cor), A.geometry.attributes.chama || (A.castShadow = A.receiveShadow = true, M(u === "cabelo" && { vael: mD, kaelen: gD }[e.magma] || nf), M(Y3)));
      let R = (this.pecas[u] ??= {})[d] ??= { nos: [], zonas: {}, info: p.userData };
      R.nos.push(p), R.zonas[f] = { mat: A.material, padrao: x };
    }
    let s = e.pose && { dur: 1 / 0, folha: Object.fromEntries(Object.entries(e.pose).map(([A, p]) => [A, new Re(...p)])) };
    this.formas = o.formas || null, this.posturas = (o.posturas || [o]).map((A) => s && !A.pose?.propria ? { ...A, pose: s } : A), this.postura = this.armado = 0, this.acoes = this.posturas[0], this.ossos = {}, this.corpo.updateMatrixWorld(true), this.corpo.traverse((A) => {
      if (!/^(mixamorig|Pano[FT]|(Lanca|Bainha|Sageo|Chapeu|Gravata|Charuto|LeftPistao|RightPistao)$)/.test(A.name)) return;
      let p = A.name.replace(/^mixamorig:?/, ""), u = A.parent.getWorldQuaternion(new Re());
      this.ossos[p] = { o: A, pre: u.clone().invert(), pos: u.multiply(A.quaternion), alvo: /^mixamorig/.test(A.name) ? new Re() : A.quaternion.clone(), aberto: A.quaternion.clone() };
    }), this.lista = Object.entries(this.ossos), addCollar(this), this.pressao = 0, this.meias = ["Left", "Right"].flatMap((A) => tz.map(([, p, u]) => {
      let d = this.corpo.getObjectByName("Meia" + A + p), f = this.ossos[A + p], x = this.ossos[A + u].o;
      return { o: d, de: f.o, aberto: f.aberto, volta: f.aberto.clone().invert(), eixo: x.position.clone().normalize().applyQuaternion(f.aberto) };
    })), this.rodas = Object.entries(e.rodas || {}).map(([A, [p, u, d, f]]) => {
      let x = this.corpo.getObjectByName(A);
      return { o: x, eixo: new s0(p, u, d), v: f, a: Math.random() * 6, aberto: x.quaternion.clone() };
    }), this.giroRodas = 0;
    let i = this.corpo.getObjectByName("Ponteiro");
    this.agulha = i && { o: i, aberto: i.quaternion.clone() }, this.sk = new zv(Object.fromEntries(["Hips", "Spine", "Spine1", "Spine2", "Neck", "Head", ...["Left", "Right"].flatMap((A) => ["Shoulder", "Arm", "ForeArm", "Hand", "UpLeg", "Leg", "Foot", "ToeBase"].map((p) => A + p))].map((A) => [A, this.ossos[A].o.getWorldPosition(new s0())])), e.volume ??= QQ(r.find((A) => A.userData.slot === "corpo"), n)), e.dedos ??= ZQ(r.find((A) => A.userData.slot === "corpo"), n, this.sk);
    for (let A of ["Left", "Right"]) this.sk.braco[A].ponta = e.dedos[A];
    if (!e.medidas) {
      let A = r.find((x) => {
        let M = x;
        for (; M && !M.userData.slot; ) M = M.parent;
        return M?.userData.slot === "escudo";
      });
      if (A) {
        let x = A.geometry.attributes.position, M = A.geometry.index, R = {}, _ = new s0(), E = new s0(), g = new s0();
        for (let b = 0; b < M.count; b += 3) {
          _.fromBufferAttribute(x, M.getX(b)), E.fromBufferAttribute(x, M.getX(b + 1)), g.fromBufferAttribute(x, M.getX(b + 2));
          let h = _.clone().add(E).add(g).divideScalar(3), v = E.sub(_).cross(g.sub(_)), S = v.length();
          if (v.y < 0.5 * S) continue;
          v.divideScalar(S);
          let L = R[v.toArray().map((T) => T.toFixed(1))] ??= { s: 0, g: new s0(), n: new s0() };
          L.s += S, L.g.addScaledVector(h, S), L.n.addScaledVector(v, S);
        }
        let m = Object.values(R).sort((b, h) => h.s - b.s)[0];
        this.sk.escudoFace = { o: m.g.divideScalar(m.s), n: m.n.normalize() };
      }
      let p = r.filter((x) => {
        let M = x;
        for (; M && !M.userData.slot; ) M = M.parent;
        return /^(detona|polar|bufo|byakuro)$/.test(e.magma) ? (e.magma==="byakuro"?false:e.magma==="bufo"?M?.userData.slot==="tracos":M?.userData.opcao==="p1") : KD.test(M?.userData.slot) && !e.magma && x.material !== X3;
      }), u = (x) => {
        let M = new ue();
        for (let R of ["position", "suave", "skinIndex", "skinWeight"]) {
          let _ = x.attributes[R], E = _.itemSize, g = new Float32Array(_.count * E);
          for (let m = 0; m < g.length; m++) g[m] = _.getComponent(m / E | 0, m % E);
          M.setAttribute(R, new et(g, E));
        }
        return M.setIndex(x.index);
      }, d = p.length && [this.corpoInteiro, ...p].map((x) => x.geometry), f = d && bi(d.map(u));
      if (f) {
        f.userData.dono = new Uint8Array(f.attributes.position.count);
        let x = 0;
        for (let M of d) f.userData.dono.set(M.userData.dono, x), x += M.userData.dono.length;
      }
      e.medidas = iy(f ? { geometry: f } : this.corpoInteiro, n, this.sk);
    }
    e.lanca && this.montaLanca(e.lanca), e.magma === "byakuro" && this.montaMaos(e.lanca), e.kits && this.montaArmas(e.kits), this.vivos = [], this.estilo = this.acoes.estilo, this.firma(this.estilo), this.canais = new Float32Array(pr), this.gait = new Float32Array(pr), this.emenda = new Fv(), this.molas = new Pv(), this.pes = new Ov(), this.quer = { Left: {}, Right: {} }, this.miras = {}, this.lider = 0, this.raio = 0.64, this.nLargo = 1;
    let c = e.clipe.tracks.filter((A) => A.name.endsWith(".quaternion")).map((A) => ({ osso: this.ossos[A.name.split(".")[0].replace(/^mixamorig:?/, "")], f: A.createInterpolant() })).filter((A) => A.osso);
    for (let { osso: A, f: p } of c) A.fechado = new Re().fromArray(p.evaluate(0));
    this.solas = ["LeftFoot", "LeftToeBase", "LeftToe_End", "RightFoot", "RightToeBase", "RightToe_End"].map((A) => {
      let p = this.ossos[A].o;
      return { o: p, y: Math.max(0, p.getWorldPosition(new s0()).y) + (/Foot/.test(A) || e.pose ? 0 : 0.02) };
    }), this.dedos = this.lista.filter(([A]) => /Hand(Index|Middle|Ring|Pinky|Thumb)[123]$/.test(A)).map(([A, p]) => [p, A.startsWith("Left") ? "Left" : "Right"]);
    for (let [A] of this.dedos) A.fechado ??= A.aberto;
    {
      let A = new s0(), p = new Re(), u = new s0();
      for (let d of ["Left", "Right"]) {
        let f = d === "Left" ? 1 : -1, x = (R) => [1, 2, 3].map((_) => this.ossos[d + "Hand" + R + _]), M = (R) => {
          let _ = R?.o.children.find((E) => /Hand\w+\d$/.test(E.name));
          return _ && A.copy(_.position).normalize().applyQuaternion(R.pos);
        };
        if (M(x("Middle")[2])?.x * f < (this.estilo.desdobra || /^(kaelen|colosso|espectro|detona|polar|bufo|byakuro)$/.test(e.magma) ? 0.9 : -0.5)) for (let R of ["Index", "Middle", "Ring", "Pinky", "Thumb"]) {
          let _ = new Re();
          for (let E of x(R)) {
            if (!M(E)) break;
            R === "Thumb" ? u.set(0.62 * f, -0.28, 0.73).normalize() : u.set(f, 0, 0), E.retoPai = _.clone().invert(), _.premultiply(p.setFromUnitVectors(A.applyQuaternion(_), u)), E.reto = _.clone();
          }
        }
      }
    }
    {
      let A = new Re(), p = new Ia();
      for (let [u, d] of this.lista) {
        let f = /^(Left|Right)Hand(Index|Middle|Ring|Pinky|Thumb)([123])$/.exec(u);
        if (!f) continue;
        let x = this.estilo.armada, { leque: M = { Index: 13, Middle: 3, Ring: -8, Pinky: -19, Thumb: 24 }, dobra: R = [-8, 40, 36], polegar: _ = [-14, 6, 14] } = x?.[f[1]] || x || {}, E = f[1] === "Left" ? 1 : -1, g = f[3] - 1, m = f[2] === "Thumb" ? _[g] : R[g];
        d.armado = this.dobraDedo(d, A.setFromEuler(p.set(0, g ? 0 : -E * M[f[2]] * Ro, -E * m * Ro, "YXZ")));
      }
    }
    for (let [A, p] of this.lista) {
      let u = /^(Left|Right)Hand(Index|Middle|Ring|Pinky|Thumb)([123])$/.exec(A);
      u && Object.assign(p, { junta: u[3] - 1, qual: u[2], lado: u[1] === "Left" ? 1 : -1, formas: {}, agora: p.aberto.clone(), dobra: new s0(0, 0, 1).applyQuaternion(p.pre) });
    }
    this.formaVez = [null, null], this.pano = { x: 6, vx: 0, z: 0, vz: 0 }, this.giroAntes = 0, this.tique = null, this.incha = 0, this.erica = 0, this.giroCorpo = 0, this.recuo = 0;
    let l = (A) => {
      let p = this.corpo.getObjectByName(A);
      return p && { o: p, aberto: p.quaternion.clone(), eixo: new s0(1, 0, 0).applyQuaternion(p.getWorldQuaternion(new Re()).invert()) };
    };
    this.tassetas = ["Left", "Right"].map((A) => {
      let p = l(A + "Tasseta");
      return p && { ...p, l: A, a: 0 };
    }).filter(Boolean), this.espinhos = ["Espinhos1", "Espinhos2", "Espinhos3"].map(l).filter(Boolean), this.barra = l("BarraF"), this.barra && (this.barra.a = 0), this.lotus = this.corpo.getObjectByName("Lotus"), this.flor = this.vico = 0, this.fio = e.fio && Object.fromEntries(["Left", "Right"].map((A) => {
      let p = this.corpo.getObjectByName(A + "Lamina"), u = p.matrixWorld.clone().invert();
      return [A, { o: p, p: e.fio[A].map((d) => new s0(...d).applyMatrix4(u)) }];
    })), this.canos = ["Left", "Right"].map((A) => this.corpo.getObjectByName(A + "Cano")).filter(Boolean).map((A, p) => ({ l: p ? -1 : 1, ...l(A.name) })), this.tombo = 0, this.bocas = e.bocas && e.bocas.canos.map(([A, p, u, d, f, x], M) => {
      let R = this.canos[M]?.o || this.ossos[e.bocas.osso].o, _ = R.matrixWorld.clone().invert();
      return { o: R, p: new s0(A, p, u).applyMatrix4(_), d: new s0(d, f, x).transformDirection(_) };
    }), this.abreBoca = 0, this.ourica = 0, this.halo = 0, this.furia = 0, this.voz = 0, this.vozA = 0, this.corpo.getObjectByName("Cauda1") ? this.lobo = this.criaLobo() : this.mandibula = l("Mandibula"), this.corpo.getObjectByName("LeftAba") && (this.chacal = this.criaChacal()), e.magma === true && (this.magma = this.criaMagma()), /^(fossil|peste|tempestade|eclipse|almas|vael|kaelen|colosso|espectro|detona|polar|bufo|byakuro)$/.test(e.magma) && (this.tres = new Nv(this, e.magma)), this.corpo.getObjectByName("MeioCapa1") && (this.capa = this.criaCapa()), e.charuto && (this.terno = new Iv(this, e.charuto)), e.magma === "estopa" && (this.estopa = new Uv(this), this.cor.frio.value.set(0.36, 0.38, 0.58), this.cor.sombra.value.set(0.2, 0.17, 0.2)), e.magma === "vael" && (this.sk.braco.Left.bolso = new s0(...jQ), this.cor.frio.value.set(0.4, 0.42, 0.56), this.cor.sombra.value.set(0.17, 0.165, 0.2)), /^(kaelen|colosso|espectro|detona|polar|bufo|byakuro)$/.test(e.magma) && (this.cor.frio.value.set(0.36, 0.4, 0.54), this.cor.sombra.value.set(0.15, 0.15, 0.19)), this.t = Math.random() * 9, this.fase = 0, this.vel = 0, this.angulo = 0, this.pesoAr = 0, this.pesoAcao = 0, this.andaP = 0, this.curva = 0, this.arranca = 0, this.trocou = 0, this.volta = 0, this.cambota = 0, this.acao = null, this.tAcao = 0, this.ritmo = 1, this.luta = 0, this.pesoLuta = 0, this.vestir(t);
  }
  vestir(e) {
    this.roupa = e;
    let t = this.formas?.[this.alma];
    t && (e = { ...e, ...t.cores }), this.visual = e;
    let o = this.cor;
    for (let n in this.modelo.enfeites || {}) e[n]?.op && this.enfeita(n, e[n].op);
    o.padrao.value = Math.max(0, j3.findIndex((n) => n[0] === e.pintura?.op) + 1), o.tinta2.value.set(e.pintura?.cor || rf), o.acabado.value = Math.max(0, k3.findIndex((n) => n[0] === e.acabamento)), o.rosto.value.set(e.rosto || e.pele), e.energia && o.energia.value.set(e.energia), e.junta && o.junta.value.set(e.junta), e.pano && o.pano.value.set(e.pano), e.carne && o.carne.value.set(e.carne), e.contra && (o.frio.value.set(e.contra[0]), o.quente.value.set(e.contra[1]), o.sombra.value.set(e.contra[2]));
    let r = /* @__PURE__ */ new Set();
    for (let [n, s] of Object.entries(this.pecas)) for (let i of s[e[n]?.op]?.info?.tapa || []) r.add(i);
    for (let [n, s] of Object.entries(this.pecas)) for (let [i, c] of Object.entries(s)) {
      let l = e[n] || {}, A = /^(corpo|tracos|fendas|labaredas)$/.test(n) || (KD.test(n) && !this.magma || l.op === i) && !r.has(n);
      c.quer = A, c.nos.forEach((p) => {
        p.visible = A && (p.userData.alma ?? this.alma) === this.alma;
      }), c.mostra = A;
      for (let [p, u] of Object.entries(c.zonas)) {
        if (p === "tinta") continue;
        if (c.def) {
          u.mat.color.set(_v(c.def, p, e, l.cor)), p === "energia" && u.mat.color.lerp(Uy, 0.16);
          continue;
        }
        let d = n === "corpo" ? e.pele : n === "fendas" ? e.energia : p === "principal" ? l.cor || c.info.pele && e[c.info.pele === true ? "pele" : c.info.pele] : p === "energia" ? e.energia : p === "metal" ? e.metal : p === "nucleo" ? e.nucleo : null;
        u.mat.color.copy(d ? new W0(d) : u.padrao), p === "energia" && u.mat.color.lerp(Uy, 0.3), n === "fendas" && this.modelo.imperio === "terno" && u.mat.color.multiply(IQ), n === "fendas" && (this.miolo = { mat: u.mat, base: u.mat.color.clone() });
      }
    }
    if (this.modelo.magma === "kaelen") {
      let n = this.modelo.enfeites?.topo?.find((s) => s.op === e.topo?.op)?.aperta;
      for (let s of this.pecas.cabelo?.[e.cabelo?.op]?.nos || []) s.traverse((i) => {
        if (!i.isSkinnedMesh) return;
        let c = i.userData.solto ??= i.geometry;
        i.geometry = n ? (this.modelo.apertos ??= {})[c.uuid + e.topo.op] ??= lD(c, n) : c;
      });
    }
    if(this.cores21)veste21(this,e);
    this.armas && this.mostraArmas(), this.gato?.vestir(e);
  }
  enfeita(e, t) {
    let o = this.modelo, r = o.enfeites[e].find((A) => A.op === t);
    if (!r || this.pecas[e]?.[t]) return;
    let n = (this.pecas.corpo?.inteiro?.nos || []).filter((A) => A.userData.alma !== void 0).sort((A, p) => A.userData.alma - p.userData.alma), s = [], i = {}, c = [];
    if (n.length < 2 || this.formas) this.monta(r, e + "|" + t, o.medidas, this.corpoInteiro, { nos: s, zonas: i, vivos: c });
    else for (let A of n) {
      let p = A.userData.alma, u = (o.medidasDe ??= [])[p] ??= iy(A.isSkinnedMesh ? A : A.children[0], this.esqueleto, this.sk);
      this.monta(r, e + "|" + t + "|" + p, u, this.corpoInteiro, { nos: s, zonas: i, vivos: c }, p);
    }
    if (r.corte) {
      let A = Object.values(this.pecas[e])[0];
      for (let p of A.nos) p.traverse((u) => {
        if (!u.isSkinnedMesh || u.parent.isSkinnedMesh) return;
        let d = o.prontos[e + "|" + t + "|corte"] ??= r.corte(u.userData.solto || u.geometry, o.medidas, this.esqueleto.bones), f = (M, R) => {
          let _ = new tn(d, M);
          return _.frustumCulled = false, _.renderOrder = R, _.bind(this.esqueleto, u.bindMatrix), _;
        }, x = f(u.material, 0);
        x.castShadow = x.receiveShadow = true;
        for (let M of u.children) x.add(f(M.material, M.renderOrder));
        u.parent.add(x), s.push(x);
      });
      i.principal ??= A.zonas.principal;
    }
    if (this.formas) for (let A of s) A.userData.alma = 0, A.visible = false;
    let l = (this.pecas[e] ??= {})[t] = { nos: s, zonas: i, def: r, info: { slot: e, opcao: t, rotulo: r.rotulo, tapa: r.tapa } };
    for (let A of c) this.vivos.push({ ...A, peca: l });
  }
  monta(e, t, o, r, { nos: n, zonas: s, vivos: i }, c) {
    let l = (this.modelo.prontos ??= {})[t] ??= tD(e, o), A = this.esqueleto, p = [];
    for (let f of l.vivas) {
      let x = new Te();
      if (f.onde && x.position.copy(f.onde), p.push(x), f.anima && i.push({ o: x, f: f.anima, avesso: f.avesso }), f.pai >= 0) p[f.pai].add(x);
      else {
        let M = A.bones.findIndex((_) => _.name.replace(/^mixamorig:?/, "") === f.osso), R = new Te();
        R.matrixAutoUpdate = false, R.matrix.copy(A.boneInverses[M]), A.bones[M].add(R), R.add(x);
      }
    }
    let u = r.bindMatrix.clone().invert(), d = p.length ? new tc([...A.bones, ...p], [...A.boneInverses, ...p.map(() => u)]) : A;
    for (let { zona: f, g: x } of l.zonas) {
      let M = (E, g = 0) => {
        let m = new tn(x, E);
        return m.renderOrder = g, m.frustumCulled = false, m.bind(d, r.bindMatrix), c !== void 0 && (m.userData.alma = c), m;
      }, R = s[f] ??= { mat: null }, _;
      f === "energia" ? (_ = M(R.mat ??= new it({ fog: false })), _.add(M(by(this.cor, ".022"), 2), M(nf))) : (_ = M(R.mat ??= (e.corte21?joia21(this):$3({ material: new it(), geometry: x }, f, this.cor, sy(e, f)))), _.castShadow = _.receiveShadow = true, sy(e, f) !== "limo" && _.add(M(nf), M(Y3))), r.parent.add(_), n.push(_);
    }
  }
  fazer(e, t = 1) {
    let o = this.acoes[e];
    if (!o) throw new Error("sem a\xE7\xE3o: " + e);
    this.vez = (this.vez || 0) + 1, this.acao = o, this.nomeAcao = e, this.tAcao = o.comeca || 0, this.ritmo = t, this.saindo = false, this.freou = false, this.salpico = false, this.apoio = null, this.trocou = o.rapido || (o.cronometrado ? To(3 / o.acerto[0], 15, 55) : 22);
  }
  banha(e, t) {
    this.aceso = true;
    for (let o of Object.values(this.pecas)) for (let r of Object.values(o)) if (r.mostra) for (let n of Object.values(r.zonas)) n.mat.emissive?.set(e).multiplyScalar(t);
  }
  soltar() {
    this.saindo || (this.trocou = 12), this.saindo = true;
  }
  gesto(e) {
    this.tique = { ...WQ[e], t: 0 };
  }
  dobraMeias() {
    for (let e of this.meias) {
      pa.copy(e.de.quaternion).multiply(e.volta), pa.w < 0 && pa.set(-pa.x, -pa.y, -pa.z, -pa.w);
      let t = e.eixo, o = pa.x * t.x + pa.y * t.y + pa.z * t.z;
      Yo.set(t.x * o, t.y * o, t.z * o, pa.w), Yo.lengthSq() < 1e-8 ? Yo.identity() : Yo.normalize(), pa.multiply(eZ.copy(Yo).invert()), pa.w += 1, Yo.w += 1, e.o.quaternion.copy(pa.normalize()).multiply(Yo.normalize()).multiply(e.aberto), e.o.scale.copy(e.de.scale);
    }
  }
  acender(e, t = 1, o = false) {
    this.cor.acende.value.set(e), this.cor.acendeK.value = t, this.ondaT = o ? 0 : null, this.cor.onda.value = o ? 1.2 : -1;
  }
  zera() {
    if (Object.assign(this, { medo: 0, voz: 0, acao: null, nomeAcao: null, pesoAcao: 0, saindo: false, brilho: 0, inteiras: false, carga: 0, tique: null, incha: 0, erica: 0, tombo: 0, acendeFixo: false, lado: 0, trava: 0, segura: null, vel: 0, pesoAr: 0, noAr: false, freou: false, andaP: 0, curva: 0, arranca: 0, ryAntes: void 0, trocou: 0, volta: 0, cambota: 0, guardada: null, tCorre: 0, quatro: 0, quer4: 0 }), this.tres?.zera(), this.emenda.zera(), this.molas.zera(), this.pes.zera(), this.cor.acendeK.value = 0, this.lobo && (this.abreBoca = this.ourica = 0, this.lobo.cauda.solta = this.lobo.corrente.solta = true), this.capa) for (let e of this.capa.cordas) e.solta = true;
  }
  deita() {
    this.tAcao = Math.max(this.tAcao, this.acao?.bate || 0), this.molas.chuta("qy", -1.1), this.molas.chuta("hi", 90);
  }
  sente(e, t, o, r) {
    let n = this.molas, s = o / (this.estilo.massa || 1);
    r === "perna" ? (n.chuta("qt", e * 90 * s), n.chuta("qy", -0.9 * s), n.chuta("tt", -e * 120 * s), n.chuta("ti", 60 * s)) : r === "barriga" ? (n.chuta("ti", 170 * s * (t < 0 ? 1 : -1)), n.chuta("hi", 120 * s), n.chuta("qz", t * 0.7 * s), n.chuta("tg", e * 110 * s), n.chuta("Lel", -160 * s), n.chuta("Rel", -160 * s)) : (n.chuta("hi", (t < 0 ? -230 : 200) * s), n.chuta("hg", e * 260 * s), n.chuta("ht", -e * 190 * s), n.chuta("ti", t * 110 * s), n.chuta("tg", e * 120 * s), n.chuta("Lel", 120 * s), n.chuta("Rel", 90 * s));
  }
  apoia(e, t) {
    let { mao: o, de: r, ate: n } = t.apoio, s = o === "L" ? "Left" : "Right", i = o === "L" ? 1 : -1, c = this.sk, l = e[T0[o + "w"]], A = this.raiz.rotation.y, p = Math.cos(A), u = Math.sin(A), d = this.raiz.position.x, f = this.raiz.position.z;
    if (l < 1e-3) return;
    if (!this.apoio) {
      let M = c.braco[s].L * 0.94, R = c.perna[s].x0 + 0.2, _ = [0, 0.5, 1].map((g) => (c.resolve(Cy(t.curva, r + (n - r) * g, null, this.gait)), { x: c.P[s + "Arm"].x, y: c.P[s + "Arm"].y - 0.13, z: c.P[s + "Arm"].z, q: c.P.Hips.x })), E = { x: _[1].x + i * M * 0.4, z: _[1].z - M * 0.42 };
      for (let g = 0; g < 6; g++) for (let m of _) {
        let b = E.x - m.x, h = E.z - m.z, v = Math.hypot(b, h), S = Math.sqrt(Math.max(25e-4, M * M - m.y * m.y));
        v > S && (E.x = m.x + b / v * S, E.z = m.z + h / v * S), (E.x - m.q) * i < R && (E.x = m.q + i * R);
      }
      this.apoio = { x: E.x, z: E.z, preso: null };
    }
    let x = this.apoio;
    if (l > 0.8 && !x.preso && (x.preso = { x: d + x.x * p + x.z * u, z: f - x.x * u + x.z * p }), x.preso && l > 0.5) {
      let M = x.preso.x - d, R = x.preso.z - f;
      x.x = M * p - R * u, x.z = M * u + R * p;
    }
    e[T0[o + "cx"]] = i * (x.x - c.cx) / c.L, e[T0[o + "cz"]] = x.z / c.L;
  }
  voltas(e) {
    let t = (i, c) => i.reduce((l, [A, p, u]) => l + (c > A && c < p ? u * Un((c - A) / (p - A)) : 0), 0) * Math.PI * 2 % (Math.PI * 2), o = this.acao && !this.saindo ? this.acao : null, r = this.tAcao, n = Math.PI * 2, s = (i) => (i = Math.atan2(Math.sin(i), Math.cos(i)) * Math.exp(-15 * e), Math.abs(i) < 0.01 ? 0 : i);
    if (o?.giro && o.cronometrado) {
      let i = To(r / (o.acerto[0] * 1.04), 0, 1), c = i < 0.2 ? 0 : (i - 0.2) / 0.8;
      this.volta = n * Math.max(1, Math.round(Math.abs(o.giro) / 360)) * c * c * (3 - 2 * c) * Math.sign(o.giro) % n, i >= 1 && (this.volta = 0);
    } else o?.voltas ? this.volta = t(o.voltas, r) : o?.girando ? this.volta = n * Un((r - o.girando[0]) / (o.girando[1] - o.girando[0])) * (o.girando[2] || 1) : this.volta = s(this.volta);
    o?.cambalhotas ? this.cambota = t(o.cambalhotas, r) : o?.mortal ? this.cambota = n * Un((r - o.janela[0]) / (o.janela[1] - o.janela[0])) * Math.sign(o.mortal) : this.cambota = s(this.cambota), Math.abs(this.volta) > n - 1e-4 && (this.volta = 0), Math.abs(this.cambota) > n - 1e-4 && (this.cambota = 0);
  }
  atualizar(e, t) {
    this.t += e;
    let o = this, r = o.canais, n = o.estilo, s = o.acoes, i = o.sk;
    o.vel += (t.vel - o.vel) * Math.min(1, e * 14);
    let c = t.angulo - o.angulo;
    if (c = Math.atan2(Math.sin(c), Math.cos(c)), o.angulo += c * Math.min(1, e * 13), o.noAr && t.noChao) {
      let I = To(-(o.vyAntes || 0) / 9, 0, 1.4);
      o.molas.chuta("qy", -2.6 * I), o.molas.chuta("ti", 130 * I), o.trocou ||= 18;
    }
    if (o.noAr = !t.noChao, o.vyAntes = t.vy, o.pesoAr += ((t.noChao ? 0 : 1) - o.pesoAr) * Math.min(1, e * (t.noChao ? 22 : 18)), o.pesoAr < 4e-3 && (o.pesoAr = 0), o.pesoLuta += (o.luta - o.pesoLuta) * Math.min(1, e * 7), o.acao && (o.tAcao = o.trava ? Math.max(o.tAcao, Math.min(o.trava, o.tAcao + e * o.ritmo)) : o.tAcao + e * o.ritmo, o.tAcao >= o.acao.dur && !o.saindo && (o.saindo = true, o.trocou = 13)), o.armas) {
      let I = o.armaDaVez();
      I !== o.armado && (o.aoDesarmar?.(), o.armar(I), o.aoArmar?.(I)), /^habilidade/.test(o.nomeAcao || "") && o.acao && !o.saindo || (o.gigante = 1);
      let B = o.armado === 2 ? o.gigante : 1;
      if (o.forja < 1 || !o.inteiras || o.tam !== 1 || B !== 1) {
        o.tam += (B - o.tam) * Math.min(1, e * 14), Math.abs(o.tam - B) < 4e-3 && (o.tam = B), o.forja = Math.min(1, o.forja + e / 0.17), o.inteiras = o.forja >= 1;
        let V = o.forja, G = Math.max(0.02, 1 - (1 - V) ** 3 + 0.16 * Math.sin(V * Math.PI) * V);
        for (let H of [o.ossos.Lanca.o, o.broquel]) H.scale.copy(H.userData.escala).multiplyScalar(G * o.tam);
      }
    }
    i.lanca?.bainha && (o.saca(e, t), i.lanca.presa = o.guardada && (!o.acao || o.saindo));
    for (let I = 0; I < pr; I++) r[I] = ql(s.parado[I], s.guarda[I], o.guardada && !o5(I) ? 0 : o.pesoLuta);
    let l = o.acao && !o.saindo ? o.acao : null, A = l && !l.anda, p = A && !l.corre ? 0 : Un((o.vel - 0.25) / 0.7) * (1 - o.pesoAr);
    o.andaP += (p - o.andaP) * Math.min(1, e * 15);
    let u = o.andaP < 0.01 ? 0 : o.andaP, d = To((o.vel - 1.9) / ((t.vmax || 6) * 0.94 - 1.9), 0, 1);
    o.corre = d * u, n.respira?.(r, o.t, (1 - u * 0.85) * (A ? 0.25 : 1), o);
    let f = l?.passada?.(o.tAcao) || n.passada, x = ql(f.curta, f.desliza ?? f.curta * 0.72, o.pesoLuta), M = i.L * ql(x, f.longa, d) * (1 - 0.3 * Math.abs(Math.sin(o.angulo)) - (Math.cos(o.angulo) < -0.2 ? 0.14 : 0));
    u ? o.fase = (o.fase + e * Math.max(o.vel, 0.5) / M * Math.PI * 2) % (Math.PI * 2) : o.fase = o.lider || 0, o.quatro = (o.quatro || 0) + ((o.quer4 || 0) - (o.quatro || 0)) * Math.min(1, e * 9), o.quatro < 4e-3 && (o.quatro = 0);
    let R = null;
    if (u) {
      let I = o.gait;
      I.set(r), R = f.flutua ? wD(I, f.flutua, { ang: o.angulo, corre: d, guarda: r, agacha: f.agacha, t: o.t }) : qD(I, i, f, { quatro: o.quatro, passo: M / i.L, ang: o.angulo, fase: o.fase, corre: d, guarda: r, luta: o.pesoLuta, curta: x });
      let B = Math.max(0, Math.cos(o.angulo)), V = d * B * (l?.anda ? 0 : 1);
      f.bracos(I, R, { quatro: o.quatro, corre: d, fr: B, solta: V, vontade: (1 - o.pesoLuta) * (1 - d) * (l?.anda ? 0 : 1), guarda: r, t: o.t, guardada: o.guardada });
      for (let G = 0; G < pr; G++) (!l || o5(G) || l.corre) && (r[G] = ql(r[G], I[G], u));
    }
    if (o.pesoAr > 0 && !A) {
      let I = To(0.5 - t.vy / 8, 0, 1);
      for (let B = 0; B < pr; B++) (!l || o5(B)) && (r[B] = ql(r[B], ql(s.sobe[B], s.desce[B], I), o.pesoAr));
    }
    if (o.acao) {
      if (o.pesoAcao += ((o.saindo ? 0 : 1) - o.pesoAcao) * Math.min(1, e * (o.saindo ? 10 : 30)), o.saindo && o.pesoAcao < 0.02) o.acao = null, o.pesoAcao = 0;
      else if (!o.saindo && o.acao.curva) {
        let I = o.acao, B = I.laco, V = B && o.tAcao > B[1] ? B[0] + (o.tAcao - B[0]) % (B[1] - B[0]) : o.tAcao, G = Cy(I.curva, V, I.atraso, o.gait), H = I.anda ? 1 - Math.max(u, o.pesoAr) : 1;
        for (let N = 0; N < pr; N++) r[N] = o5(N) ? ql(r[N], G[N], I.corre ? 1 - u : H) : I.quatro ? ql(G[N], r[N], o.quatro * u) : G[N];
        if (I.apoio && o.apoia(r, I), I.ginga && R && (r[T0.tg] += R.g * 1.6 * I.ginga, r[T0.tt] -= R.sw * 3.4 * I.ginga, r[T0.ti] += R.onda * 1.3 * I.ginga, r[T0.hg] -= R.g * 0.8 * I.ginga), I.jeito?.(r, o.tAcao, R, u), I.anda && u && (r[T0.qy] -= Math.max(0, s.guarda[T0.qy] - G[T0.qy]) * u), I.cronometrado && !o.freou && o.tAcao >= I.acerto[0]) {
          o.freou = true;
          let N = (I.forte ? 1 : 0.45) * (n.sobra ?? 1);
          o.molas.chuta("qy", -0.5 * N), o.molas.chuta("ti", 34 * N), o.molas.chuta("hi", -40 * N);
        }
      }
    }
    if (n.paira) {
      let I = n.paira, B = o.acao && !o.saindo && /^(tombo|voo|atordoado|preso|carregado)/.test(o.nomeAcao) ? 0 : 1;
      o.pairando = (o.pairando ?? 1) + (B - (o.pairando ?? 1)) * Math.min(1, e * (B ? 5 : 14));
      let V = o.pairando * (1 - o.pesoAr), G = (I.alto + I.onda * Math.sin(o.t * 1.9)) * V;
      if (G > 2e-3) {
        r[T0.qy] += G;
        for (let H of ["E", "D"]) {
          let N = 1 - To(r[T0[H + "w"]], 0, 1);
          r[T0[H + "y"]] += G * N, r[T0[H + "p"]] += Math.max(0, I.ponta - 0.4 * r[T0[H + "p"]]) * V * N;
        }
      }
    }
    if (A) o.curva *= Math.exp(-12 * e), o.arranca *= Math.exp(-12 * e);
    else {
      let I = e > 1e-5 ? Math.atan2(Math.sin(o.raiz.rotation.y - (o.ryAntes ?? o.raiz.rotation.y)), Math.cos(o.raiz.rotation.y - (o.ryAntes ?? o.raiz.rotation.y))) / e : 0;
      o.curva += (To(I * o.vel * 0.34, -13, 13) * u - o.curva) * Math.min(1, e * 9), o.arranca += (To((t.vel - o.vel) * 7 * Math.cos(o.angulo), -15, 13) - o.arranca) * Math.min(1, e * 12);
    }
    if (o.ryAntes = o.raiz.rotation.y, r[T0.qt] -= o.curva * 0.6, r[T0.tt] -= o.curva * 0.4, r[T0.ti] += o.arranca * 0.6, r[T0.qi] += o.arranca * 0.4, o.medo > 0) {
      let I = Math.min(1, o.medo), B = Math.sin(o.t * 47) * I, V = Math.sin(o.t * 59 + 1) * I;
      r[T0.tt] += B * 1.3, r[T0.hg] += V * 2.6, r[T0.hi] += B * 1.6, r[T0.Lel] += V * 2.4, r[T0.Rel] -= B * 2.2, r[T0.Ls] += 5 * I, r[T0.Rs] += 5 * I;
    }
    o.corteIdle?.(e,t,r);alinhaPostura(o,r);
    o.trocou && (o.emenda.troca(r, o.trocou), o.trocou = 0), o.emenda.passo(e, r), o.molas.passo(e, r, n.mola?.[0], n.mola?.[1]), r[T0.qt] += (o.lado || 0) * 40, r[T0.tt] += (o.lado || 0) * 26, o.voltas(e);
    let _ = o.volta, E = o.raiz.rotation.y + _, g = Math.cos(E), m = Math.sin(E), b = o.raiz.position.x, h = o.raiz.position.z, v = t.fundo ? 0 : -o.raiz.position.y, S = o.pesoAr > 0.02 || u > 0.35 || !!_ || !!o.cambota || A && o.acao.solto || o.raiz.position.y > 0.02;
    for (let [I, B, V] of [["Left", "E", 1], ["Right", "D", -1]]) {
      let G = i.pisa(r, I, sn), H = o.quer[I];
      H.x = b + G.x * g + G.z * m, H.z = h - G.x * m + G.z * g, H.a = E / Ro + V * r[T0[B + "a"]], H.livre = S || r[T0[B + "w"]] > 0.03 || r[T0[B + "y"]] > 0.03;
    }
    let L = A && o.acao.cronometrado;
    o.pes.passo(e, o.quer, { limite: (L || A ? 0.07 : 0.13) * i.L, T: L ? 0.085 / Math.max(1, o.ritmo) : n.passoT || 0.17, alto: L ? 0.07 : n.passoAlto || 0.12 }), o.pes.pisou && (o.lider = o.pes.pisou === "Left" ? 0 : Math.PI);
    let T = {};
    for (let I of ["Left", "Right"]) {
      let B = o.pes.p[I];
      if (B.livre > 0.99) continue;
      let V = o.quer[I], G = ql(B.x, V.x, B.livre) - b, H = ql(B.z, V.z, B.livre) - h;
      T[I] = { x: G * g - H * m, z: G * m + H * g, y: B.y, a: B.a - E / Ro };
    }
    let q = null, D = t.alvo, w = [i.braco.Left, i.braco.Right, i.perna.Left, i.perna.Right];
    for (let I of w) I.quer = 0;
    if (D) {
      let I = D.sk.P.Head, B = Cc.copy(I).applyQuaternion(D.raiz.quaternion).add(D.raiz.position), V = _s.copy(i.P.Head).applyAxisAngle(Mi, E).add(o.raiz.position);
      if (q = l5.copy(B).sub(V).applyAxisAngle(Mi, -E), q.lengthSq() < 0.04 && (q = null), L && o.acao.alvo && o.acao.membro && o.acao.mira !== false) {
        let G = o.acao, [H, N] = G.acerto, k = o.tAcao, K = k < H ? Un((k - H * 0.62) / (H * 0.38)) : k < N ? 1 : 1 - Un((k - N) / 0.12);
        if (K > 0.01) for (let W of G.membro === "Ambos" ? ["Left", "Right"] : G.membro === "Pe" ? [G.lado] : /Left|Right/.test(G.membro) ? [G.membro] : []) {
          let $ = G.membro === "Pe", X = $ ? i.perna[W] : i.braco[W], J = i.P[W + ($ ? "UpLeg" : "Arm")], n0 = o.miras[W] ??= new s0();
          n0.copy(D.sk.P[{ cabeca: "Head", peito: "Spine2", barriga: "Spine", perna: "LeftLeg", ombros: W === "Left" ? "RightArm" : "LeftArm" }[G.alvo]]).applyQuaternion(D.raiz.quaternion).add(D.raiz.position).sub(o.raiz.position).applyAxisAngle(Mi, -E), G.alvo === "cabeca" && (n0.y += 0.06);
          let g0 = Math.hypot(n0.x - J.x, n0.z - J.z) || 1, a0 = D.raio * (G.alvo === "cabeca" ? 0.62 : 0.8) + ($ ? i.pata ? 0.36 : 0 : n.ponta?.[W] || 0);
          if (g0 > X.L * 1.55 || n0.z < 0.1) continue;
          let p0 = Math.min(g0 - a0, (X.L + (X.mais || 0)) * 0.97) / g0;
          if (n0.x = J.x + (n0.x - J.x) * p0, n0.z = J.z + (n0.z - J.z) * p0, Math.abs(n0.y - J.y) > X.L * 0.75 && (n0.y = J.y + Math.sign(n0.y - J.y) * X.L * 0.75), G.arco && !G.reto) {
            let Q = $ ? i.pes[W] : i.maos[W];
            n0.x = Q.x, n0.z = Q.z;
          }
          X.mira = n0, X.quer = K * (G.arco && !G.reto ? 0.7 : 0.85);
        }
      }
      if (o.segura?.em) for (let G in o.segura.em) {
        let [H, N = 0.9, k = 0, K = 0, W = 0] = o.segura.em[G];
        if (!(N > 0) || !D.sk.P[H]) continue;
        let $ = o.miras[G] ??= new s0();
        $.copy(D.sk.P[H]), $.x += k, $.y += K, $.z += W, $.applyQuaternion(D.raiz.quaternion).add(D.raiz.position).sub(o.raiz.position).applyAxisAngle(Mi, -E), i.braco[G].mira = $, i.braco[G].quer = N;
      }
      else if (o.segura) for (let G of o.acao?.maos ? [o.acao.maos === "L" ? "Left" : "Right"] : ["Left", "Right"]) {
        let H = o.miras[G] ??= new s0();
        H.copy(D.sk.P[G === "Left" ? "RightArm" : "LeftArm"]), H.y += o.segura.y || 0, H.applyQuaternion(D.raiz.quaternion).add(D.raiz.position).sub(o.raiz.position).applyAxisAngle(Mi, -E), i.braco[G].mira = H, i.braco[G].quer = o.segura.k ?? 0.8;
      }
    }
    {
      let I = o.acao && !o.saindo ? o.acao : null;
      if (I?.toca) {
        let B = I.laco, V = B && o.tAcao > B[1] ? B[0] + (o.tAcao - B[0]) % (B[1] - B[0]) : o.tAcao;
        for (let [G, H, N, k, K, W] of I.toca) if (V >= G && V < H && !i.braco[N].quer) {
          if (i.braco[N].mira = (o.miras[N] ??= new s0()).set(...K).applyQuaternion(i.W[k]).add(i.P[k]), W) {
            let $ = i.braco[N].mira;
            $.x += W[0], $.y += W[1], $.z += W[2];
          }
          i.braco[N].quer = 1;
        }
      }
    }
    {
      let I = i.braco.Left;
      if (I.bolso) {
        let B = o.formaVez?.[0] === "bolso" && !I.mira && !(o.pesoFolha > 0.5);
        I.kb = To((I.kb || 0) + (B ? e / 0.22 : -e / 0.11), 0, 1), I.kb = Math.min(I.kb, 1);
      }
    }
    i.lanca && o.apontaLanca(D, L, E, e);
    for (let I of w) I.km = (I.km || 0) + (I.quer - (I.km || 0)) * Math.min(1, e * (I.quer > (I.km || 0) ? 45 : 22)), I.km < 0.01 && (I.km = 0), I.km || (I.mira = null);
    if (i.lanca && o.recolhe(e, D, L), o.terno?.estende(e, l, o.tAcao), i.resolve(r, { olhar: q, plantado: T, chao: o.cambota ? -9 : v }), i.lanca) {
      let I = o.ossos.Lanca, B = 1 - Un(o.pesoFolha || 0);
      I.alvo.copy(I.pre).multiply(i.local("Lanca", pa)).multiply(I.pos), I.o.position.copy(I.p0).add(sn.copy(i.lanca.u).multiplyScalar(i.lanca.p * B / I.escala).applyQuaternion(pa.copy(i.W[i.lanca.mao + "Hand"]).invert()).applyQuaternion(I.pre));
      let V = i.lanca.bainha || i.lanca.fora?.bainha;
      if (V) {
        let G = o.ossos.Bainha;
        G.alvo.copy(G.pre).multiply(i.local("Bainha", pa)).multiply(G.pos), G.o.position.copy(G.p0).add(sn.copy(V.Us).multiplyScalar(V.recua / I.escala).applyQuaternion(pa.copy(i.W.Hips).invert()).applyQuaternion(G.pre));
      }
    }
    for (let I of TD) {
      let B = o.ossos[I];
      B && B.alvo.copy(B.pre).multiply(i.local(I, pa)).multiply(B.pos);
    }
    let C = l?.folha;
    if (o.pesoFolha = C ? (o.pesoFolha ?? 1) + (1 - (o.pesoFolha ?? 1)) * Math.min(1, e * 9) : Math.max(0, (o.pesoFolha || 0) - e * 7), C && (o.folha = C), o.pesoFolha > 2e-3) {
      let I = Un(o.pesoFolha);
      for (let V in o.folha) {
        let G = o.ossos[V];
        G && !/Hand.+\d$/.test(V) && G.alvo.slerp(Yo.copy(G.pre).multiply(o.folha[V]).multiply(G.pos), I);
      }
      let B = Math.sin(o.t * 1.7);
      o.soma("Spine1", bp(-0.9 * B * I)), o.soma("Head", bp(0.7 * B * I)), o.soma("LeftShoulder", bp(0, 0, 1.1 * B * I)), o.soma("RightShoulder", bp(0, 0, -1.1 * B * I));
    }
    let z = o.modelo.garra ? Un(o.pesoFolha || 0) : 0, P = l ? l.curva ? ED(l.curva, o.tAcao) : o.formaVez : (o.pesoLuta > 0.5 && !o.guardada && o.corre < 0.45 ? s.maos : s.maosSoltas) || o.formaVez;
    o.formaVez = P;
    for (let [I, B] of o.dedos) {
      let V = P[B === "Left" ? 0 : 1], G = 1 - Math.exp(-e * zD[I.qual]);
      if (V && !z) {
        let N = o.estilo.vida?.[V], k = N ? N(o.t, Dy[I.qual], I) : (DD[V] || 0) * Math.sin(o.t * 2.1 - Dy[I.qual] * 5 + (I.lado > 0 ? 0 : 1.7)) * (I.junta ? 0.8 : 0.5);
        I.alvo.copy(o.dedo(I, V)), k && I.alvo.premultiply(pa.setFromAxisAngle(I.dobra, -I.lado * k * Ro)), I.alvo.copy(I.agora.slerp(I.alvo, G)), I.emForma = 1;
        continue;
      }
      let H = r[T0[(B === "Left" ? "L" : "R") + "m"]] - (B === "Right" && o.garra || 0) * 0.5;
      B === "Right" && o.estilo.garrao ? H = H * 1.3 - 0.45 : o.estilo.garrao && H > 0.3 && (H = 0.3 + (H - 0.3) * 0.55), H -= H * z, H < 0 ? I.alvo.copy(I.aberto).slerp(I.armado, Math.min(1, -H)) : I.alvo.copy(I.fechado).slerp(I.aberto, To(1 - H, 0, 1)), I.emForma > 0 ? (I.emForma -= e * 5, I.alvo.copy(I.agora.slerp(I.alvo, G))) : I.agora.copy(I.alvo);
    }
    if (o.garra = 0, o.incha = Math.max(0, o.incha - e * 0.4), o.tique) {
      o.tique.t += e;
      let I = o.tique.t / o.tique.dur;
      I >= 1 ? o.tique = null : o.tique.f(I, (B, V, G, H) => o.soma(B, bp(V, G, H)), o);
    }
    o.balancar(e, t);
    for (let [, I] of o.lista) I.o.quaternion.copy(I.alvo);
    if (o.incha > 0 || o.inchado) {
      o.inchado = o.incha > 0;
      for (let I of ["LeftArm", "RightArm"]) o.ossos[I].o.scale.setScalar(1 + o.incha);
    }
    if (o.dobraMeias(), o.espinhos.length && (o.ericado = (o.ericado || 0) + (o.erica - (o.ericado || 0)) * Math.min(1, e * 14), o.espinhos.forEach((I, B) => {
      I.o.scale.setScalar(1 + o.ericado * 0.12 + Math.sin(o.t * 3.4 - B * 0.7) * 8e-3), I.o.quaternion.copy(I.aberto).multiply(pa.setFromAxisAngle(I.eixo, -o.ericado * (3 + B * 2) * Ro));
    })), o.canos.length) {
      o.inclina = (o.inclina || 0) + (o.tombo - (o.inclina || 0)) * Math.min(1, e * 16);
      for (let I of o.canos) I.o.quaternion.copy(I.aberto).multiply(pa.setFromAxisAngle(I.eixo, -(o.inclina * 5 + Math.sin(o.t * 31) * 0.35 * Math.min(1, o.giroRodas / 4)) * Ro));
    }
    if (o.ondaT != null ? (o.ondaT += e, o.cor.onda.value = 1.2 + o.ondaT * 5.2, o.ondaT > 0.34 && (o.ondaT = null, o.cor.acendeK.value = 0, o.cor.onda.value = -1)) : o.acendeFixo || (o.cor.acendeK.value *= Math.exp(-5 * e)), o.rodas.length) {
      o.giroRodas += (0.7 + o.vel * 0.55 + o.pesoAcao * (o.nomeAcao === "pose" ? 0 : 5) + o.pressao * 1.6 - o.giroRodas) * Math.min(1, e * 7);
      for (let I of o.rodas) I.a += e * I.v * o.giroRodas, I.o.quaternion.copy(I.aberto).multiply(pa.setFromAxisAngle(I.eixo, I.a));
    }
    if (o.agulha) {
      let I = o.cor.pressao;
      I.value += (o.pressao / 3 - I.value) * Math.min(1, e * 8), o.agulha.o.quaternion.copy(o.agulha.aberto).multiply(pa.setFromAxisAngle(HQ, -I.value * 2.6 - Math.sin(o.t * (9 + I.value * 30)) * (0.02 + I.value * 0.07)));
    }
    if (o.corpo.rotation.set(o.cambota, _, 0, "YXZ"), o.corpo.position.copy(i.P.Hips).applyAxisAngle(Mi, _).sub(sn.copy(i.r.Hips).applyEuler(o.corpo.rotation)), o.pesoFolha > 2e-3 && o.corpo.position.lerp(sn.set(0, o.yFolha || 0, 0), Un(o.pesoFolha)), o.raiz.updateMatrixWorld(true), o.pesoFolha > 0.99) {
      let I = 1 / 0;
      for (let B of o.solas) I = Math.min(I, sn.setFromMatrixPosition(B.o.matrixWorld).y - o.raiz.position.y - B.y);
      o.yFolha = (o.yFolha || 0) - I, o.corpo.position.y -= I, o.raiz.updateMatrixWorld(true);
    }
    i.lanca?.bainha && o.vivaBainha(e), o.voz > 0 && (o.voz -= e, o.abreBoca = Math.max(o.abreBoca, o.vozA)), o.lobo && o.vivaLobo(e, l), o.mandibula && o.vivaBoca(e, l), o.chacal && o.vivaChacal(e, l), o.magma && o.vivaMagma(e, l, t), o.capa && o.vivaCapa(e), o.terno?.vive(e, P[1] === "charuto"), o.estopa?.vive(e, P[1] === "revolver"), o.tres?.vive(e), this.quadroPernas = null;
    for (let I of o.vivos) I.peca.mostra && I.f(I.o, o.t, o, e, I);
    o.brilho = Math.max(0, o.brilho - e * 9), o.carga = Math.max(0, o.carga - e * 2.2);
    let F = o.corBrilho || tZ, U = 0.85 + Math.sin(o.t * 2.6) * 0.15 + o.carga * 1.6;
    if (o.cor.forca.value = o.cor.aco ? U * o.cor.pressao.value : U, (o.cor.aco || o.magma || o.chacal || o.estopa || o.tres) && !o.agulha && (o.cor.pressao.value += (Math.min(1, o.pressao / 3) - o.cor.pressao.value) * Math.min(1, e * 8)), o.cor.aceso.value += (o.armadura - o.cor.aceso.value) * Math.min(1, e * 14), o.miolo && o.miolo.mat.color.copy(o.miolo.base).lerp(Uy, (o.modelo.pose ? 0.12 : 0.45) + Math.min(0.45, o.carga * 0.45)).multiplyScalar(o.cor.aco ? 0.03 + 0.97 * o.cor.pressao.value : 1), o.brilho > 0 || o.aceso) {
      o.aceso = o.brilho > 0;
      for (let I of Object.values(o.pecas)) for (let B of Object.values(I)) if (B.mostra) for (let V of Object.values(B.zonas)) V.mat.emissive?.copy(F).multiplyScalar(o.brilho * 0.2).addScalar(V.mat.emissiveMap && /^(detona|polar|byakuro)$/.test(o.modelo.magma)?V.mat.name==="Uniforme"?.22:V.mat.name==="Lamina"?.5:.36:0);
    }
  }
  dedo(e, t) {
    return e.formas[t] ??= (() => {
      let [o, r, n, s] = (this.estilo.formas?.[t] || CD[t])[e.qual];
      return this.dobraDedo(e, new Re().setFromEuler(new Ia(0, e.junta ? 0 : -e.lado * s * Ro, -e.lado * [o, r, n][e.junta] * Ro, "YXZ")));
    })();
  }
  dobraDedo(e, t) {
    let o = e.pre.clone();
    return e.retoPai && o.multiply(e.retoPai), o.multiply(t), e.reto && o.multiply(e.reto), o.multiply(e.pos);
  }
  soma(e, t) {
    let o = this.ossos[e];
    o && o.alvo.premultiply(Yo.copy(o.pre).multiply(t).multiply(pa.copy(o.pre).invert()));
  }
  balancar(e, t) {
    let o = this.pano, r = Math.min(e, 0.033), n = this.raiz.rotation.y, s = Math.atan2(Math.sin(n - this.giroAntes), Math.cos(n - this.giroAntes)) / Math.max(e, 1e-3);
    this.giroAntes = n;
    let i = To(5 + t.vel * Math.cos(t.angulo) * 5.5 + (t.noChao ? 0 : -t.vy * 5) + Math.sin(this.t * 2.1) * 2, 0, 75), c = To(s * 3 - t.vel * Math.sin(t.angulo) * 3, -30, 30);
    o.vx += ((i - o.x) * 70 - o.vx * 9) * r, o.x = To(o.x + o.vx * r, 0, 80), o.vz += ((c - o.z) * 60 - o.vz * 8) * r, o.z += o.vz * r;
    let l = Math.sin(this.t * 7) * Math.min(4, t.vel), { PanoF: A, PanoT: p } = this.ossos, u = (_) => {
      let E = this.ossos[_];
      return sn.set(0, -1, 0).applyQuaternion(pa.copy(E.pre).invert().multiply(E.alvo).multiply(Yo.copy(E.pos).invert())), Math.atan2(sn.z, -sn.y) / Ro;
    }, d = u("LeftUpLeg"), f = u("RightUpLeg");
    for (let _ of this.tassetas) {
      let E = Math.max(0, (_.l === "Left" ? d : f) * 0.8 - 5) + o.x * 0.12;
      _.a += (E - _.a) * Math.min(1, e * 18), _.o.quaternion.copy(_.aberto).multiply(pa.setFromAxisAngle(_.eixo, -_.a * Ro));
    }
    let x = Math.max(0, Math.max(d, f) * 0.92 - 6), M = Math.max(0, -Math.min(d, f) * 0.9 - 4 + o.x * 0.35), R = Math.min(1, e * 22);
    if (this.lotus) {
      this.vico += (this.flor - this.vico) * Math.min(1, e * 6);
      let _ = this.vico > 0.7 ? 1 : 0;
      this.lotus.scale.setScalar(1 + 0.02 * Math.sin(this.t * 2.4) + this.vico * 0.12 + _ * 0.13 * Math.max(0, Math.sin(this.t * 13)) ** 2);
    }
    if (o.f = (o.f || 0) + (x - (o.f || 0)) * R, o.t = (o.t || 0) + (M - (o.t || 0)) * R, !A) {
      p?.alvo.copy(p.pre).multiply(bp(o.t + l * 0.5, 0, o.z * 0.3)).multiply(p.pos);
      return;
    }
    if (this.barra) {
      let _ = this.barra;
      _.a += (o.f * 0.35 - _.a) * Math.min(1, e * 7), _.o.quaternion.copy(_.aberto).multiply(pa.setFromAxisAngle(_.eixo, (_.a - o.f * 0.2 + l * 0.8) * Ro));
    }
    A.alvo.copy(A.pre).multiply(bp(-o.f - l * 0.5, 0, o.z * 0.3)).multiply(A.pos), p && p.alvo.copy(p.pre).multiply(bp(o.t + l * 0.5, 0, o.z * 0.3)).multiply(p.pos);
  }
  diz(e) {
    let [t, o] = NQ[/^(golpe|forte|dor|cai)$/.test(e) ? e : "grito"];
    this.voz = t, this.vozA = o;
  }
  vivaBoca(e, t) {
    let o = this, r = o.mandibula, n = Math.min(e, 0.04), s = o.tAcao, i = o.corre || 0;
    if (t?.cronometrado) {
      let [A, p] = t.acerto;
      o.abreBoca = Math.max(o.abreBoca, (t.forte ? 24 : o.estopa ? 0 : 13) * (s < A ? Un(s / A * 1.2) : 1 - Un((s - A) / Math.max(0.03, (p - A) * 0.6))));
    }
    t?.uiva && [t.uiva].flat(2).some((A, p, u) => p % 2 === 0 && s > A && s < u[p + 1]) && (o.abreBoca = Math.max(o.abreBoca, 27 + 2.5 * Math.sin(o.t * 43)));
    let c = /^(dano|tombo|voo|queda|atordoado|preso|carregado)/.test(o.nomeAcao || "") && !o.saindo ? 1 : 0, l = (2.5 + 2.5 * o.pesoLuta + 3 * i) * (0.5 + 0.5 * Math.sin(o.t * (i > 0.4 ? 13.2 : 3.4))) * (1 - (o.pesoFolha || 0)) * (o.estopa ? 0.12 : 1);
    r.a = (r.a || 0) + (Math.max(l, o.abreBoca, 15 * c) - (r.a || 0)) * Math.min(1, n * 34), o.abreBoca *= Math.exp(-12 * n), r.o.quaternion.copy(r.aberto).multiply(pa.setFromAxisAngle(r.eixo, r.a * Ro));
  }
  criaLobo() {
    let e = (n) => this.corpo.getObjectByName(n), t = (n) => {
      let s = e(n), i = s.getWorldQuaternion(new Re()).invert();
      return { o: s, aberto: s.quaternion.clone(), x: new s0(1, 0, 0).applyQuaternion(i), y: new s0(0, 1, 0).applyQuaternion(i), z: new s0(0, 0, 1).applyQuaternion(i), a: 0, v: 0 };
    }, o = new Ld(["Cauda1", "Cauda2", "Cauda3", "Cauda4", "Cauda5"].map(e), this.ossos.Hips.o, { f: [5.5, 2.3], z: 0.62, raio: 0.1, ponta: 1.15 }), r = new Ld(["Corrente1", "Corrente2", "Corrente3"].map(e), this.ossos.Spine2.o, { f: [3.4, 2.5], z: 0.2, raio: 0.05, prumo: 1, ponta: 1 });
    return { cauda: o, corrente: r, coleira: t("Coleira"), boca: t("Mandibula"), juba: t("Juba"), orelhas: [["LeftOrelha", 1], ["RightOrelha", -1]].map(([n, s]) => ({ ...t(n), s, tique: 0, quando: 1 + Math.random() * 3 })) };
  }
  vivaLobo(e, t) {
    let o = this.lobo, r = this, n = Math.min(e, 0.04), s = t?.cronometrado, i = r.corre || 0, c = r.pesoFolha || 0;
    if (s && t.boca) {
      let [b, h] = t.acerto, v = r.tAcao;
      r.abreBoca = Math.max(r.abreBoca, t.boca * (v < b ? Un(v / b * 1.2) : 1 - Un((v - b) / Math.max(0.03, (h - b) * 0.6))));
    }
    t?.uiva && [t.uiva].flat(2).some((b, h, v) => h % 2 === 0 && r.tAcao > b && r.tAcao < v[h + 1]) && (r.abreBoca = Math.max(r.abreBoca, 34), r.ourica = Math.max(r.ourica, 0.8));
    let l = (4 + 5 * i + 3 * r.pesoLuta) * (0.5 + 0.5 * Math.sin(r.t * (i > 0.4 ? 14.5 : 6.73))) * (1 - c), A = /^(dano|tombo|voo|queda|atordoado|preso|carregado)/.test(r.nomeAcao || "") && !r.saindo ? 1 : 0, p = Math.max(l + (r.pecas.cara?.lobo.mostra ? 13 : 0), r.abreBoca, 16 * A);
    o.boca.a += (p - o.boca.a) * Math.min(1, n * 38), r.abreBoca *= Math.exp(-13 * n), o.boca.o.quaternion.copy(o.boca.aberto).multiply(pa.setFromAxisAngle(o.boca.x, o.boca.a * Ro));
    let u = Math.max(20 * i, s ? 26 : 0, 46 * A, (r.pesoAr || 0) * 22, 14 * r.furia) - 7 * r.ourica;
    for (let b of o.orelhas) {
      b.quando -= n, b.quando <= 0 && (b.quando = 1.2 + Math.random() * 3.6, b.tique = 1), b.tique = Math.max(0, b.tique - n * 4.5), b.v += ((u - b.a) * 420 - b.v * 26) * n, b.a += b.v * n;
      let h = Math.sin(b.tique * Math.PI * 2) * 9 * (u < 8 ? 1 : 0.3);
      b.o.quaternion.copy(b.aberto).multiply(pa.setFromAxisAngle(b.x, -b.a * Ro)).multiply(Yo.setFromAxisAngle(b.y, b.s * (b.a * 0.5 + h) * Ro));
    }
    r.ourica = Math.max(0, r.ourica - n * 2.4);
    let d = Math.max(r.ourica, r.furia * 0.35, s ? 0.3 : 0);
    o.juba.a += (d - o.juba.a) * Math.min(1, n * 12), o.juba.o.quaternion.copy(o.juba.aberto).multiply(pa.setFromAxisAngle(o.juba.x, (o.juba.a * 5 + Math.sin(r.t * 6.73) * 0.7) * Ro)), o.juba.o.scale.setScalar(1 + o.juba.a * 0.05);
    let f = o.coleira, x = Math.sin(r.fase * 2) * 2.2 * i, M = Math.sin(r.fase) * 2.6 * i;
    f.a += (x - f.a) * Math.min(1, n * 16), f.v += (M - f.v) * Math.min(1, n * 16), f.o.quaternion.copy(f.aberto).multiply(pa.setFromAxisAngle(f.x, f.a * Ro)).multiply(Yo.setFromAxisAngle(f.z, f.v * Ro)), f.o.updateMatrixWorld(true);
    let R = 2.1 + 1.6 * r.pesoLuta + 5 * i, _ = (0.035 + 0.02 * r.pesoLuta + 0.03 * r.furia) * (1 - 0.65 * c);
    r.faseCauda = (r.faseCauda || 0) + n * R;
    let E = r.faseCauda, g = 0.05 * i + (s ? 0.05 : 0) + 0.04 * r.furia - 0.07 * A, m = 0.02 * r.pesoLuta * (1 - A) * (1 - c) * (1 - 0.6 * i);
    o.cauda.passo(n, (b, h) => {
      h.x += Math.sin(E - b * 1.15) * _ * b, h.y += Math.sin(E * 2 - b * 0.9) * _ * 0.22 * b + g * b + m * b * (6 + b);
    }, c), o.corrente.passo(n, null, c);
  }
  criaChacal() {
    let e = (r) => this.corpo.getObjectByName(r), t = (r) => {
      let n = e(r), s = n.getWorldQuaternion(new Re()).invert();
      return { o: n, aberto: n.quaternion.clone(), x: new s0(1, 0, 0).applyQuaternion(s), y: new s0(0, 1, 0).applyQuaternion(s), z: new s0(0, 0, 1).applyQuaternion(s), a: 0, v: 0, b: 0, u: 0 };
    }, o = (r) => [["Left" + r, 1], ["Right" + r, -1]].map(([n, s]) => ({ ...t(n), s, tique: 0, quando: 1.5 + Math.random() * 4 }));
    return { orelhas: o("Orelha"), brincos: o("Brinco"), abas: o("Aba"), nuca: t("Nuca"), ant: null, vc: new s0(), ac: new s0() };
  }
  vivaChacal(e, t) {
    let o = this.chacal, r = this, n = Math.min(e, 0.033), s = r.corre || 0, i = r.pesoFolha || 0, c = /^(dano|tombo|voo|queda|atordoado|preso|carregado)/.test(r.nomeAcao || "") && !r.saindo ? 1 : 0;
    if (!n) return;
    let l = Math.max(10 * s, t?.cronometrado ? 9 : 0, 34 * c, (r.pesoAr || 0) * 12) * (1 - i);
    for (let x of o.orelhas) {
      x.quando -= n, x.quando <= 0 && (x.quando = 2 + Math.random() * 4.6, x.tique = 1), x.tique = Math.max(0, x.tique - n * 3), x.v += ((l - x.a) * 380 - x.v * 26) * n, x.a += x.v * n;
      let M = Math.sin(x.tique * Math.PI) * 13 * (l < 8 ? 1 : 0.3) * (1 - i);
      x.o.quaternion.copy(x.aberto).multiply(pa.setFromAxisAngle(x.x, -x.a * Ro)).multiply(Yo.setFromAxisAngle(x.y, x.s * (x.a * 0.4 + M) * Ro));
    }
    let A = sn.setFromMatrixPosition(r.ossos.Head.o.matrixWorld);
    o.ant ??= A.clone(), o.ant.distanceToSquared(A) > 1 && o.ant.copy(A);
    let p = A.clone().sub(o.ant).divideScalar(n);
    o.ant.copy(A), p.applyQuaternion(Yo.copy(r.raiz.quaternion).invert()), o.ac.copy(p).sub(o.vc).divideScalar(n).clampLength(0, 60), o.vc.copy(p);
    let u = To(o.ac.z * 0.9 + p.z * 3.4, -34, 34) * (1 - i), d = To(o.ac.x * 0.9 + p.x * 3.4, -30, 30) * (1 - i), f = (x, M, R, _, E, g) => {
      x.v += ((M - x.a) * _ - x.v * E) * n, x.a = To(x.a + x.v * n, -g, g), x.u += ((R - x.b) * _ - x.u * E) * n, x.b = To(x.b + x.u * n, -g, g), x.o.quaternion.copy(x.aberto).multiply(pa.setFromAxisAngle(x.x, x.a * Ro)).multiply(Yo.setFromAxisAngle(x.z, -x.b * Ro));
    };
    for (let x of o.brincos) f(x, u, d, 190, 5, 32);
    for (let x of o.abas) f(x, To(-Math.abs(u) * 0.28 - 2 * Math.abs(Math.sin(r.t * 1.4 + x.s)) * (1 - i), -12, 0), To(d * 0.2, -4, 4), 120, 10, 13);
    f(o.nuca, To(u * 0.5 + 6 * s, -6, 20), To(d * 0.4, -8, 8), 110, 9, 20);
  }
  criaMagma() {
    let e = (m, b = {}) => {
      let h = this.corpo.getObjectByName(m), v = h.getWorldQuaternion(new Re()).invert();
      return { n: m, o: h, aberto: h.quaternion.clone(), x: new s0(1, 0, 0).applyQuaternion(v), z: new s0(0, 0, 1).applyQuaternion(v), a: 0, va: 0, b: 0, vb: 0, fase: Math.random() * 6, ...b };
    }, t = this.modelo.fogo, o = this.esqueleto, r = (m) => o.bones.findIndex((b) => b.name.replace(/^mixamorig:?/, "") === m), n = (m) => new s0().setFromMatrixPosition(o.boneInverses[r(m)].clone().invert()), s = (m, b, h) => b + (h - b) * (m * 0.618 % 1), i = (m, b, h = Mi) => {
      let v = r(m), S = o.bones[v], L = o.boneInverses[v];
      return { osso: S, inv: L, cabelo: h === Mi, f: new up(S, L, this.cor, b, h), antes: new s0(1e3, 0, 0), v: new s0(), cima: new s0(0, 1, 0) };
    }, c = t.pontos.map((m) => m.l), [l, A, p] = t.pontos[0].s === "crista" ? c : [c[2], c[0], c[1]], u = l.reduce((m, b) => m.add(b.p), new s0()).divideScalar(l.length), d = (m, b = 0, h = 1) => {
      let v = m.p.clone().sub(u).setY(0).normalize(), S = v.multiplyScalar(0.4).add(Mi).setZ(v.z - 0.35).normalize();
      return { p: m.p.clone().addScaledVector(S, -b), rumo: S.multiplyScalar(h), c: m.c };
    }, f = {};
    for (let m of l) if (m.osso !== "Fogo" && /^Fogo/.test(m.osso)) {
      let b = f[m.osso] ??= [];
      [...b, ...l].some((h) => h.osso === m.osso && (b.includes(h) ? h.p.y === m.p.y : h.p.y > m.p.y) && h.p.distanceTo(m.p) < 0.11) || b.push(m);
    }
    let x = [[1, 1], [-1, -1], [-1, 1], [1, -1]].flatMap(([m, b], h) => [[0.62, 0.8, 0.13], [0.4, 0.56, 0.1]].map(([v, S, L], T) => {
      let q = (w) => (w.p.x - u.x) * m + (w.p.z - u.z) * b, D = l.filter((w) => w.h > v && w.h < S).reduce((w, C) => q(C) > q(w) ? C : w);
      return { ...d(D, 0.045, 0.5), t: L, d: s(h * 2 + T, 0.75, 1.2) };
    })), M = 0, R = Object.entries(f).map(([m, b]) => i(m, b.flatMap((h) => (h.h > 0.7 ? [0, 1] : [0]).map(() => ({ ...d(h, 0.035, 2.4), t: s(++M, 0.045, 0.07), d: s(M + 5, 0.55, 0.9), fase: M * 0.618 }))))), _ = (m, b, h) => {
      let v = m.p.clone().sub(b).setX(0).normalize();
      return { p: m.p.clone().addScaledVector(v, -h), rumo: v, c: m.c };
    }, E = (m, b, h, v, S, [L, T], [q, D], w) => vD(m, b, h, v).map((C, z) => ({ ...S(C), t: s(z, L, T), d: s(z + 5, q, D), brasa: w })), g = (m, b, h) => {
      let v = n(h);
      return [...E(m, b, 0, 0.75, (S) => _(S, v, 0.03), [0.09, 0.14], [0.5, 0.75]), ...E(m, b - 1, 0.1, 1, (S) => _(S, v, 0), [6e-3, 0.01], [0.9, 1.5], true)];
    };
    return { ombros: ["Left", "Right"].map((m) => ({ ...e(m + "Ombreira"), braco: this.ossos[m + "Arm"] })), queixo: e("Queixo"), raiz: e("Fogo"), calor: 0, morde: 0, linguas: [["FogoTopo", 5.2, 1], ["FogoFrente", 6, 0.75], ["FogoEsq", 6.6, 1], ["FogoDir", 7.1, 1], ["FogoOrelhaEsq", 7.8, 0.9], ["FogoOrelhaDir", 8.3, 0.9], ["FogoTras", 5.7, 1]].map(([m, b, h]) => e(m, { w: b, k: h })), braseiros: [["RightFogoBraco", "RightForeArm", t.ForeArm], ["LeftFogoMao", "LeftHand", t.Hand]].map(([m, b, h]) => {
      let v = this.corpo.getObjectByName(m), S = v.parent.getWorldQuaternion(new Re());
      return { o: v, pai: b, repouso: h, pre: S.clone().invert(), pos: S.multiply(v.quaternion), fase: Math.random() * 6 };
    }), cabeca: { osso: o.bones[r("Head")], inv: o.boneInverses[r("Head")], alto: new s0() }, fogueiras: [i("Fogo", [...x, ...E(l, 9, 0.2, 0.9, (m) => d(m), [6e-3, 0.0105], [1.1, 1.9], true)]), i("RightForeArm", g(A, 5, "RightForeArm"), t.ForeArm), i("LeftHand", g(p, 5, "LeftHand"), t.Hand), ...R], pendem: [e("Bola", { f: 2.1, k: 1 }), e("CorrenteQ", { f: 2.6, k: 0.5 }), e("CorrenteC", { f: 2.3, k: 0.6 }), e("BarraT", { f: 3.2, k: 0.4 })] };
  }
  vivaMagma(e, t, o) {
    let r = this.magma, n = this, s = Math.min(e, 0.04), i = n.pesoFolha || 0, c = n.corre || 0, l = n.t, A = t?.cronometrado;
    r.calor += (Math.max(n.cor.pressao.value, Math.min(1, n.carga * 0.8)) - r.calor) * Math.min(1, s * 6);
    let p = r.calor, u = (b, h, v) => b.o.quaternion.copy(b.aberto).multiply(pa.setFromAxisAngle(b.x, h * Ro)).multiply(Yo.setFromAxisAngle(b.z, v * Ro));
    for (let b of r.ombros) pa.copy(b.braco.alvo).multiply(Yo.copy(b.braco.aberto).invert()), Yo.identity().slerp(pa, 0.5), b.o.quaternion.copy(Yo).multiply(b.aberto);
    if (A && (t.forte || t.ruge)) {
      let [b, h] = t.acerto;
      n.abreBoca = Math.max(n.abreBoca, 24 * (n.tAcao < b ? Un(n.tAcao / b * 1.2) : 1 - Un((n.tAcao - b) / Math.max(0.03, (h - b) * 0.8))));
    }
    let d = Math.max(n.abreBoca, (2.2 + 4 * p) * (0.5 + 0.5 * Math.sin(l * 3.1)) * (1 - i));
    r.queixo.a += (d - r.queixo.a) * Math.min(1, s * 32), n.abreBoca *= Math.exp(-9 * s), u(r.queixo, 0, -r.queixo.a), n.ourica = Math.max(0, n.ourica - s * 2.4);
    let f = n.cor.chama.value, x = r.raiz, M = f.x += e * (1 + 0.55 * p + 0.35 * Math.min(1, n.ourica));
    f.y = Math.min(1.5, p + 0.5 * n.ourica);
    let R = (b, h, v) => v.copy(_s).applyQuaternion(pa.setFromRotationMatrix(ZD.extractRotation(JD.multiplyMatrices(b.matrixWorld, h))).invert());
    for (let b of r.fogueiras) sn.setFromMatrixPosition(b.osso.matrixWorld), Cc.copy(sn).sub(b.antes), b.antes.copy(sn), s > 1e-4 && Cc.length() < 0.7 ? b.v.lerp(Cc.divideScalar(s), Math.min(1, s * 16)) : s > 1e-4 && b.v.set(0, 0, 0), _s.copy(b.v).multiplyScalar(b.cabelo ? -0.13 : -0.2), _s.length() > 1.3 && _s.setLength(1.3), _s.y = Math.max(-0.7, _s.y) + 1, _s.normalize(), R(b.osso, b.inv, b.cima), b.f.cima.copy(b.cima), b.f.forca.value = 1 + 0.3 * Math.min(1, n.ourica), b.cabelo && (b.f.malha.visible = !!n.pecas.crista?.fogo?.mostra, R(r.cabeca.osso, r.cabeca.inv, r.cabeca.alto));
    let _ = r.cabeca.alto, E = To(Math.atan2(_.z, Math.max(0.05, _.y)) / Ro, -46, 46), g = To(-Math.atan2(_.x, Math.max(0.05, Math.hypot(_.y, _.z))) / Ro, -40, 40);
    x.va += ((E - x.a) * 120 - x.va * 13) * s, x.a += x.va * s, x.vb += ((g - x.b) * 120 - x.vb * 13) * s, x.b += x.vb * s, u(x, x.a * 0.42 + Math.sin(M * 3.1) * 1.6, x.b * 0.42 + Math.sin(M * 2.5 + 1) * 1.8), x.o.scale.set(1 + 0.05 * p, (1 + 0.16 * p + 0.1 * n.ourica) * (1 + 0.03 * Math.sin(M * 7.3) + 0.02 * Math.sin(M * 12.1)), 1 + 0.05 * p);
    for (let b of r.linguas) {
      let h = M * b.w + b.fase, v = 1 + (0.34 * p + 0.22 * n.ourica) * b.k + (0.17 * Math.sin(h * 1.27) + 0.1 * Math.sin(h * 2.3 + 1)) * b.k;
      u(b, x.a * 0.5 * b.k + (Math.sin(h) * 9 + Math.sin(h * 1.7) * 4.2) * b.k, x.b * 0.5 * b.k + (Math.cos(h * 0.8) * 9.5 + Math.sin(h * 2.1) * 3.6) * b.k), b.o.scale.set(1 + 0.1 * p, v, 1 + 0.1 * p);
    }
    r.braseiros.forEach((b, h) => {
      let v = M * 7 + b.fase, S = 1 + 0.3 * p + 0.1 * Math.sin(v * 1.3) + 0.07 * Math.sin(v * 2.4);
      pa.setFromUnitVectors(b.repouso, r.fogueiras[h + 1].cima), Yo.setFromAxisAngle(b.repouso, 0.16 * Math.sin(v * 0.6)), b.o.quaternion.copy(b.pre).multiply(pa).multiply(Yo).multiply(b.pos), b.o.scale.setScalar(S);
    });
    let m = n.pano;
    for (let b of r.pendem) {
      let h = 2 * Math.PI * b.f, v = To(m.x * 0.55 + Math.max(0, b.n === "Bola" ? -(m.f || 0) * 0.9 : (m.t || 0) * 0.5) + Math.sin(n.fase * 2) * 5 * c, -60, 60) * b.k * (1 - i), S = To(m.z * 0.7 + Math.sin(n.fase) * 7 * c, -40, 40) * b.k * (1 - i);
      b.va += ((v - b.a) * h * h - b.va * h * 0.36) * s, b.a += b.va * s, b.vb += ((S - b.b) * h * h - b.vb * h * 0.36) * s, b.b += b.vb * s, u(b, b.a + Math.sin(l * 1.9 + b.fase) * 0.8, b.b);
    }
  }
  cranio(e, t) {
    let o = this.magma.queixo.o;
    return o.getWorldPosition(e), t.set(1, 0.05, 0).applyQuaternion(pa.setFromRotationMatrix(o.parent.matrixWorld).multiply(Yo.copy(this.magma.queixo.aberto))), e.addScaledVector(t, 0.14), e;
  }
  firma(e) {
    this.sk.fixo = e.fixo, this.sk.escudo = e.escudo, this.sk.palma = e.palma;
  }
  montaArmas(e) {
    this.armas = [null];
    for (let t of [e.espada, e.machado]) this.montaLanca(t), this.armas.push({ sk: this.sk.lanca, lanca: this.lanca });
    this.sk.lanca = this.lanca = null, this.forja = this.tam = this.gigante = 1, this.broquel = this.corpo.getObjectByName("Escudo");
    for (let t of [this.ossos.Lanca.o, this.broquel]) t.userData.escala = t.scale.clone();
  }
  mostraArmas() {
    for (let [e, t] of [["espada", 1], ["escudo", 1], ["machado", 2]]) for (let o of Object.values(this.pecas[e] || {})) {
      let r = o.quer && this.armado === t;
      o.mostra = r;
      for (let n of o.nos) n.visible = r;
    }
  }
  armar(e, t = false) {
    if (e === this.armado && !t) return;
    this.armado = e;
    let o = this.armas[e];
    this.sk.lanca = o?.sk || null, this.lanca = o?.lanca || null, o && (o.sk.antes = null, o.sk.pressa = o.sk.foge = o.sk.km = 0), this.firma(this.posturas[e].estilo), this.forja = t ? 1 : 0, this.trocou = Math.max(this.trocou, 24), this.mostraArmas();
  }
  /** Byakuro: a mesma katana presa ora na mão direita, ora na esquerda. Cada mão guarda a sua medida, e a bainha continua no quadril esquerdo. */
  montaMaos(e) {
    let t = this.ossos.Lanca, o = this.sk.lanca, r = (q) => ({ sk: q, lanca: this.lanca, pai: t.o.parent, pre: t.pre.clone(), pos: t.pos.clone(), p0: t.p0.clone(), escala: t.escala }), n = this.duasMaos = { Right: r(o) };
    let s = this.ossos.LeftHand.o, i = t.o.getWorldPosition(new s0()), c = this.ossos.RightHand.o.getWorldPosition(new s0()), l = s.getWorldPosition(new s0());
    i.set(l.x - (i.x - c.x), l.y + i.y - c.y, l.z + i.z - c.z);
    this.sk.arma({ ...e, mao: "Left", bainha: null }), Object.assign(this.sk.lanca, { corte: true, sobe: 0, desce: 0, fora: o });
    n.Left = { ...r(this.sk.lanca), pai: s, pre: s.getWorldQuaternion(new Re()).invert(), pos: new Re().setFromAxisAngle(HQ, Math.PI).multiply(t.pos), p0: s.worldToLocal(i) };
    this.sk.lanca = o, this.maoDaVez = "Right";
  }
  passaMao(e) {
    let t = this.duasMaos[e], o = this.ossos.Lanca;
    if (this.maoDaVez === e) return;
    this.maoDaVez = e, t.pai.add(o.o), Object.assign(o, { pre: t.pre, pos: t.pos, p0: t.p0, escala: t.escala }), o.o.position.copy(t.p0), o.o.quaternion.copy(t.pre).multiply(t.pos), this.sk.lanca = t.sk, this.lanca = t.lanca, Object.assign(t.sk, { antes: null, pressa: 0, foge: 0, km: 0 }), this.guardada = e === "Right" ? null : false;
    for (let r of ["Left", "Right"]) this.sk.braco[r].haste = null, this.sk.braco[r].mira = null, this.sk.braco[r].km = 0;
  }
  empunhar(e, t = false) {
    this.postura = e, this.acoes = this.posturas[e], this.estilo = this.acoes.estilo, this.duasMaos && this.passaMao(e ? "Left" : "Right"), this.duasMaos ? (this.firma(this.estilo), t || (this.trocou = Math.max(this.trocou, 14))) : this.armas ? this.armar(e, t) : this.encarna(e, t);
  }
  encarna(e, t = false) {
    if (this.firma(this.estilo), t || (this.trocou = Math.max(this.trocou, 24)), e !== this.alma) {
      this.alma = e;
      for (let o of Object.values(this.pecas)) for (let r of Object.values(o)) for (let n of r.nos) n.userData.alma !== void 0 && (n.visible = r.mostra && n.userData.alma === e, n.userData.slot === "corpo" && (this.corpoInteiro = n.isSkinnedMesh ? n : n.children[0]));
      this.formas && (this.vestir(this.roupa), this.medida(this.formas[e]?.tamanho || 1)), this.tres?.zera();
    }
  }
  medida(e) {
    this.raiz.scale.setScalar(e);
  }
  armaDaVez() {
    let e = this.acao && !this.saindo ? this.acao : null;
    if (e?.armas) {
      let [t, o] = e.acerto, r = this.tAcao, n = r < t ? r / t : r < o ? 1 + (r - t) / (o - t) : 2 + (r - o) / (e.dur - o), s = this.postura;
      for (let [i, c] of e.armas) n >= i && (s = c < 0 ? this.postura : c);
      return s;
    }
    return e?.arma ?? this.postura;
  }
  montaLanca(e) {
    this.elmoC = this.ossos.Head.o.getWorldPosition(new s0()), this.elmoInv = this.ossos.Head.o.matrixWorld.clone().invert(), this.sk.arma(e);
    let t = this.ossos.Lanca;
    t.p0 = t.o.position.clone(), t.escala = t.o.getWorldScale(new s0()).x;
    let o = t.o.getWorldPosition(new s0()), r = t.o.matrixWorld.clone().invert(), n = (s) => new s0(o.x, o.y, o.z + s).applyMatrix4(r);
    if (this.lanca = { ponta: n(e.ponta), guarda: n(e.guarda), fim: n(e.fim), meio: n(0.12), recuo: 0 }, e.bainha) {
      let s = this.ossos.Bainha, i = this.sk.lanca.bainha, c = i.corte.clone().negate(), l = t.escala;
      s.p0 = s.o.position.clone(), this.naSaya = s.o.matrixWorld.clone().invert().multiply(new qe().compose(i.pivo.clone().addScaledVector(i.u, -i.s), new Re().setFromRotationMatrix(new qe().makeBasis(c, i.u.clone().cross(c), i.u)), new s0(l, l, l)));
    }
  }
  saca(e, t) {
    let o = this.luta > 0.5, r = t.noChao && Math.cos(t.angulo) > 0.7, n = t.vmax || 6;
    this.guardada == null && (this.guardada = !o, this.tCorre = 0), this.tCorre = o && r && t.vel > n * (this.guardada ? 0.45 : 0.72) ? (this.tCorre || 0) + e : 0;
    let s = this.acao && !this.saindo ? this.nomeAcao : null;
    if (s && !/^(sacar|guardar)$/.test(s)) {
      this.guardada = !!this.sk.lanca.dentro, this.tCorre = 0;
      return;
    }
    if (o && !t.noChao && this.guardada) {
      this.guardada = false, this.trocou ||= 14;
      return;
    }
    let i = !o || !this.duasMaos && this.tCorre > (this.guardada ? 0 : 0.12);
    i === this.guardada || !t.noChao || (this.guardada = i, this.fazer(i ? "guardar" : "sacar"), this.aoSacar?.(!i));
  }
  vivaBainha(e) {
    let t = this.sk.lanca, o = this.ossos.Lanca.o, r = this.ossos.Bainha.o, n = this.naSaya;
    t.solta > 1e-3 && (jv.multiplyMatrices(r.matrixWorld, n), t.solta < 0.999 && (o.matrixWorld.decompose(Cc, Yo, _s), jv.decompose(l5, pa, _s), jv.compose(Cc.lerp(l5, t.solta), Yo.slerp(pa, t.solta), _s)), jv.premultiply(VQ.copy(o.parent.matrixWorld).invert()).decompose(o.position, o.quaternion, _s), o.updateMatrixWorld(true));
    if (!this.ossos.Sageo) return;
    let s = this.ossos.Sageo, i = this.corda ??= { p: null, a: new s0(), v: new s0() };
    s.o.getWorldPosition(Cc), i.p || (i.p = Cc.clone()), _s.copy(Cc).sub(i.p).divideScalar(Math.max(e, 1 / 240)), i.p.copy(Cc), _s.lengthSq() > 900 && _s.set(0, 0, 0), l5.copy(_s).multiplyScalar(-0.16).clampLength(0, 1.1), i.v.addScaledVector(l5.sub(i.a), e * 90).multiplyScalar(Math.exp(-7 * e)), i.a.addScaledVector(i.v, e).clampLength(0, 1.3), sn.set(i.a.x, -1, i.a.z).normalize(), this.raiz.getWorldQuaternion(pa).premultiply(UQ.setFromUnitVectors(BQ, sn)), s.o.quaternion.copy(s.o.parent.getWorldQuaternion(Yo).invert()).multiply(pa).multiply(s.pos), s.o.updateMatrixWorld(true);
  }
  recolhe(e, t, o) {
    let r = this.sk.lanca, n = this.lanca;
    r.dt = e;
    let s = 0;
    if (t && !this.pesoFolha && !this.acao?.empala) {
      let i = r.u, c = Cc.copy(t.raiz.position).sub(this.raiz.position).applyAxisAngle(Mi, -this.raiz.rotation.y), l = t.raio * 0.62, A = c.x + this.sk.cx - r.G.x, p = c.z - r.G.z, u = i.x * i.x + i.z * i.z, d = i.x * A + i.z * p, f = d * d - u * (A * A + p * p - l * l);
      if (u > 0.05 && f > 0 && d > 0) {
        let x = (d - Math.sqrt(f)) / u, M = r.G.y + i.y * x;
        x < r.ponta + r.p + 0.4 && M > c.y - 0.1 && M < c.y + t.sk.P.Head.y + 0.35 && (s = Math.min(0, x + (o ? 0.3 : -0.12) - r.ponta - (r.p - n.recuo)));
      }
    }
    if (r.fura = this.acao?.finca && o && this.tAcao > this.acao.acerto[0] - 0.07 && this.tAcao < this.acao.acerto[0] + this.acao.finca / 60 ? 0.42 : 0, r.corte) {
      r.foge += ((o ? 0 : To(-s * 70, 0, 62)) - r.foge) * Math.min(1, e * 12);
      return;
    }
    s = Math.max(-1.15, s), n.recuo += (s - n.recuo) * Math.min(1, e * (s < n.recuo ? 26 : 9)), r.folga = Math.abs(n.recuo) < 4e-3 ? 0 : n.recuo, r.desce = 1.2;
  }
  apontaLanca(e, t, o, r) {
    let n = this.sk.lanca, s = this.acao, i = 0;
    if (e && t && s.alvo && s.membro === "Haste") {
      let [c, l] = s.acerto, A = this.tAcao;
      i = A < c ? Un((A - c * 0.55) / (c * 0.45)) : A < l ? 1 : 1 - Un((A - l) / 0.12);
    }
    if (i > 0.01) {
      let c = Cc.copy(e.sk.P[{ cabeca: "Head", peito: "Spine2", barriga: "Spine", perna: "LeftLeg" }[s.alvo]]).applyQuaternion(e.raiz.quaternion).add(e.raiz.position).sub(this.raiz.position).applyAxisAngle(Mi, -o);
      c.x += this.sk.cx, c.sub(n.G), (n.alvo ??= new s0()).copy(c).normalize(), n.so = !s.reta;
    }
    n.km += (i * (s?.reta ? 0.8 : 0.7) - n.km) * Math.min(1, r * (i > n.km ? 45 : 22)), n.km < 0.01 && (n.km = 0);
  }
  elmo(e, t) {
    let o = this.ossos.Head.o;
    if (!this.pontosElmo) {
      let r = this.elmoInv;
      this.pontosElmo = [[0.068, 0.085, 0.14], [-0.068, 0.085, 0.14], [0.148, 0.44, -0.15], [-0.148, 0.44, -0.15]].map((n) => new s0(...n).add(this.elmoC).applyMatrix4(r));
    }
    return t.copy(this.pontosElmo[e]).applyMatrix4(o.matrixWorld);
  }
  haste(e, t) {
    let o = this.ossos.Lanca.o.matrixWorld;
    e.copy(this.lanca.fim).applyMatrix4(o), t.copy(this.lanca.ponta).applyMatrix4(o);
  }
  criaCapa() {
    let e = (r) => this.corpo.getObjectByName(r), t = (r) => new Ld([1, 2, 3, 4].map((n) => e(r + "Capa" + n)), this.raiz, { f: [3.2, 1.5], z: 0.5, raio: 0.05, ponta: 0.95, manto: (n, s) => this.costas(n, s) }), o = { cordas: ["Left", "Meio", "Right"].map(t), t: Math.random() * 9 };
    return e("Penacho1") && o.cordas.push(o.penacho = new Ld(["Penacho1", "Penacho2", "Penacho3"].map(e), this.ossos.Head.o, { f: [6, 3.6], z: 0.42, raio: 0.05, ponta: 1.05 })), e("Corrente1") && o.cordas.push(o.corrente = new Ld(["Corrente1", "Corrente2", "Corrente3"].map(e), this.raiz, { f: [3.6, 2.6], z: 0.16, raio: 0.04, prumo: 1, livre: true, ponta: 1 })), o;
  }
  costas(e, t) {
    let o = this.sk, r = 9;
    for (let n of o.formas()) {
      if (n.osso === "Head") continue;
      kv.set(0, 0, -1).applyQuaternion(Yo.copy(n.q).invert());
      let s = (e.y - n.c.y) / (n.r[1] * 1.1);
      Math.abs(s) < 1 && (r = Math.min(r, n.c.z - Math.hypot(kv.x * n.r[0], kv.y * n.r[1], kv.z * n.r[2]) * Math.sqrt(1 - s * s) * 0.9));
    }
    for (let n of ["Left", "Right"]) for (let [s, i, c] of [[n + "UpLeg", n + "Leg", 0.2], [n + "Leg", n + "Foot", 0.19]]) {
      let l = o.P[s], A = o.P[i], p = l.y - A.y, u = To((l.y - e.y) / (Math.abs(p) > 0.05 ? p : 0.05), 0, 1), d = Math.abs(l.x + (A.x - l.x) * u - e.x);
      Math.abs(l.y + (A.y - l.y) * u - e.y) < 0.2 && d < 0.42 && (r = Math.min(r, l.z + (A.z - l.z) * u - c * (1 - (d / 0.42) ** 2)));
    }
    r < 9 && e.z > r - 0.05 && (e.z = r - 0.05);
  }
  vivaCapa(e) {
    let t = this.capa, o = Math.min(e, 0.04), r = this.corre || 0, n = this.pesoFolha || 0, s = 0.6 + 1.1 * r + 0.5 * (this.pesoAr || 0);
    t.t += o * (1.5 + 3.2 * r);
    let i = t.t, c = 1 - 0.55 * n;
    t.cordas.slice(0, 3).forEach((l, A) => l.passo(o, (p, u) => {
      let d = Math.sin(i - p * 0.85 + A * 0.7), f = p * s * c;
      u.z += -0.012 * f + d * 0.013 * f - this.vel * 0.012 * p * p, u.x += Math.sin(i * 0.7 - p * 0.6 + A) * 8e-3 * f, u.y += this.vel * 6e-3 * p * p;
    }, 0)), t.penacho?.passo(o, (l, A) => {
      A.x += Math.sin(i * 1.4 - l) * 6e-3 * l * s, A.y += Math.sin(i * 1.9 - l * 0.8) * 4e-3 * l * s;
    }, n), t.corrente?.passo(o, null, 0);
  }
  desvia(e, t, o, r, n) {
    if (!t.avesso) return n;
    let s = this.modelo.medidas.pernas, i = this.esqueleto, c = this.ossoDe ??= Object.fromEntries(i.bones.map((f, x) => [f.name.replace(/^mixamorig:?/, ""), x]));
    if (!this.quadroPernas) {
      let f = c.Hips, x = this.matsPernas ??= s.map(() => new qe()), M = ZD.multiplyMatrices(i.bones[f].matrixWorld, i.boneInverses[f]);
      s.forEach((R, _) => {
        let E = c[R.osso];
        x[_].multiplyMatrices(i.bones[E].matrixWorld, i.boneInverses[E]).invert().multiply(M);
      }), this.quadroPernas = x;
    }
    let l = this.quadroPernas, A = n, p = 0.5;
    s.forEach((f, x) => {
      if (!/UpLeg/.test(f.osso)) return;
      sn.copy(f.d).transformDirection(JD.copy(l[x]).invert());
      let M = Math.abs((f.a.x - e.position.x) * o.z - (f.a.z - e.position.z) * o.x), R = (E, g) => 1 - Math.min(1, Math.max(0, M - E) / g), _ = Math.atan2(sn.dot(o), -sn.y);
      M < 0.19 && (A = Math.max(A, _ * R(0.05, 0.08) - 0.12), p = Math.max(p, _ * R(0.1, 0.09) + 0.1));
    });
    let u = (f) => {
      pa.setFromAxisAngle(r, f);
      for (let x of t.avesso) {
        sn.copy(x).applyQuaternion(pa).add(e.position);
        for (let M = 0; M < s.length; M++) if (JC(s[M], JQ.copy(sn).applyMatrix4(l[M])) > -6e-3) return true;
      }
      return false;
    }, d = A;
    for (let f = 0; f < 26 && d < p && u(d); f++) d += 0.09;
    if (d > A) {
      let f = d - 0.09;
      for (let x = 0; x < 3; x++) {
        let M = (d + f) / 2;
        u(M) ? f = M : d = M;
      }
    }
    return d;
  }
  membro(e, t, o) {
    if (e === "Haste") {
      this.gume(e, t, o);
      return;
    }
    if (e === "Cabo") {
      let n = this.ossos.Lanca.o.matrixWorld;
      t.copy(this.lanca.meio).applyMatrix4(n), o.copy(this.lanca.fim).applyMatrix4(n);
      return;
    }
    if (e === "Ambos" && (e = "Right"), /Joelho$/.test(e)) {
      let n = e.startsWith("Left") ? "Left" : "Right";
      this.osso(n + "UpLeg", t), this.osso(n + "Leg", o), t.lerp(o, 0.6);
      return;
    }
    if (/Pe$/.test(e)) {
      let n = e.startsWith("Left") ? "Left" : "Right";
      this.osso(n + "Leg", t), this.osso(n + "ToeBase", o), t.lerp(o, 0.62), o.lerp(t, -0.25);
      return;
    }
    if (e === "Right" && this.modelo.garra) {
      this.osso("RightHand", t), this.osso(this.modelo.garra, o), o.lerp(t, 0.05);
      return;
    }
    this.osso(e + "ForeArm", t), this.osso(e + "Hand", o);
    let r = o.clone().sub(t);
    t.addScaledVector(r, 0.55), o.addScaledVector(r, 0.45);
  }
  gume(e, t, o) {
    if (this.lanca) {
      let s = this.ossos.Lanca.o.matrixWorld;
      t.copy(this.lanca.guarda).applyMatrix4(s), o.copy(this.lanca.ponta).applyMatrix4(s);
      return;
    }
    let r = this.fio[e], n = r.o.matrixWorld;
    t.copy(r.p[0]).applyMatrix4(n), o.copy(r.p[2]).applyMatrix4(n);
  }
  boca(e, t, o) {
    let r = e.o.matrixWorld;
    return t.copy(e.p).applyMatrix4(r), o.copy(e.d).transformDirection(r), t;
  }
  osso(e, t) {
    return t.setFromMatrixPosition((e === "Lotus" ? this.lotus : this.ossos[e]?.o || ((this.soltos ??= {})[e] ??= this.corpo.getObjectByName(e))).matrixWorld);
  }
}, Ld = class {
  constructor(e, t, o) {
    Object.assign(this, o);
    let r = e.map((i) => i.getWorldPosition(new s0())), n = e.length;
    r.push(r[n - 1].clone().addScaledVector(r[n - 1].clone().sub(r[n - 2]), o.ponta));
    let s = e[0].parent;
    this.o = e, this.L = e.map((i, c) => r[c].distanceTo(r[c + 1])), this.aberto = e.map((i) => i.quaternion.clone()), this.dir = e.map((i, c) => r[c + 1].clone().sub(r[c]).normalize().applyQuaternion(i.getWorldQuaternion(new Re()).invert())), this.rel = r.slice(1).map((i) => i.sub(r[0])), this.pai = s, this.corpo = t, this.repouso = t.getWorldQuaternion(new Re()).invert(), this.X = this.rel.map(() => new s0()), this.V = this.rel.map(() => new s0()), this.solta = true, this.tremor = 0;
  }
  sacode(e) {
    this.tremor = Math.max(this.tremor, e);
  }
  passo(e, t, o) {
    let r = this.o.length, n = this.o[0].getWorldPosition(YQ), s = this.corpo.getWorldQuaternion(XQ).multiply(this.repouso), i = this.manto && kQ.setFromMatrixPosition(this.corpo.matrixWorld), c = $Q.copy(s).invert(), l = this.raio;
    this.antes && this.antes.distanceTo(n) > 1.6 && (this.solta = true), (this.antes ??= new s0()).copy(n);
    let A = 0;
    for (let u = 0; u < r; u++) {
      let d = QD;
      this.prumo ? (A += this.L[u], d.set(0, -A, 0)) : (d.copy(this.rel[u]), t?.(u + 1, d), d.applyQuaternion(s)), d.add(n);
      let f = this.X[u], x = this.V[u];
      if (this.solta) f.copy(d), x.set(0, 0, 0);
      else if (e > 0) {
        let R = 2 * Math.PI * (this.f[0] + (this.f[1] - this.f[0]) * u / Math.max(1, r - 1)) * (1 + o), _ = Math.ceil(e / 9e-3), E = e / _;
        this.tremor > 0.01 && x.add(kr.randomDirection().multiplyScalar(this.tremor * 0.5));
        for (let g = 0; g < _; g++) x.addScaledVector(kr.copy(d).sub(f), R * R * E).multiplyScalar(Math.exp(-2 * this.z * R * E)), f.addScaledVector(x, E);
      }
      if (f.y < l && (f.y = l, x.y = Math.max(0, x.y)), this.livre) continue;
      if (this.manto) {
        kr.copy(f).sub(i).applyQuaternion(c), this.manto(kr, u), f.copy(kr.applyQuaternion(s).add(i));
        continue;
      }
      kr.copy(f).sub(n).applyQuaternion(c);
      let M = this.rel[u].z;
      (this.prumo ? kr.z < M - 0.015 : kr.z > M * 0.68) && (kr.z = this.prumo ? M - 0.015 : M * 0.68, f.copy(kr.applyQuaternion(s).add(n)));
    }
    this.solta = false, this.tremor *= Math.exp(-9 * e), this.pai.getWorldQuaternion(Xv);
    let p = KQ.copy(n);
    for (let u = 0; u < r; u++) {
      let d = this.o[u];
      if (By.copy(Xv).multiply(this.aberto[u]), kr.copy(this.X[u]).sub(p).normalize(), p.y + kr.y * this.L[u] < l) {
        kr.y = To((l - p.y) / this.L[u], -1, 0.9);
        let f = Math.hypot(kr.x, kr.z) || 1, x = Math.sqrt(Math.max(0, 1 - kr.y * kr.y)) / f;
        kr.x *= x, kr.z *= x;
      }
      Vy.setFromUnitVectors(QD.copy(this.dir[u]).applyQuaternion(By), kr).multiply(By), d.quaternion.copy(Xv.invert()).multiply(Vy), Xv.copy(Vy), p.addScaledVector(kr, this.L[u]);
    }
    this.o[0].updateMatrixWorld(true);
  }
}, kQ = new s0(), kv = new s0(), XQ = new Re(), $Q = new Re(), YQ = new s0(), QD = new s0(), kr = new s0(), KQ = new s0(), Xv = new Re(), By = new Re(), Vy = new Re();
function QQ(a46, e) {
  let t = a46.geometry, o = t.attributes.position, r = e.bones.map((A) => A.name.replace(/^mixamorig:?/, "")), n = { Spine2: "Spine2", Spine1: "Spine1", Spine: "Spine1", Hips: "Hips", Head: "Head" }, s = {}, i = r.indexOf("Head"), c = e.bones[i].scale.x, l = new s0().setFromMatrixPosition(e.boneInverses[i].clone().invert()).toArray();
  for (let A = 0; A < o.count; A++) {
    let p = n[r[t.userData.dono[A]]];
    if (!p) continue;
    let u = s[p] ??= [9, -9, 9, -9, 9, -9], d = [o.getX(A), o.getY(A), o.getZ(A)];
    p === "Head" && c !== 1 && d.forEach((f, x) => {
      d[x] = l[x] + (f - l[x]) * c;
    }), d.forEach((f, x) => {
      u[x * 2] = Math.min(u[x * 2], f), u[x * 2 + 1] = Math.max(u[x * 2 + 1], f);
    });
  }
  return Object.fromEntries(Object.entries(s).map(([A, p]) => [A, [A, [0, 1, 2].map((u) => (p[u * 2 + 1] - p[u * 2]) / 2 * (A === "Head" ? 0.95 : u === 1 ? 1 : 0.92)), [0, 1, 2].map((u) => (p[u * 2 + 1] + p[u * 2]) / 2)]]));
}
function ZQ(a46, e, t) {
  let o = a46.geometry, r = o.attributes.position, n = e.bones.map((c) => c.name.replace(/^mixamorig:?/, "")), s = { Left: 0.2, Right: 0.2 }, i = new s0();
  for (let c = 0; c < r.count; c++) {
    let l = /^(Left|Right)Hand/.exec(n[o.userData.dono[c]])?.[1];
    l && (s[l] = Math.max(s[l], i.fromBufferAttribute(r, c).sub(t.r[l + "Hand"]).dot(t.braco[l].eixo)));
  }
  return s;
}
var ZD = new qe(), JD = new qe(), JQ = new s0(), pa = new Re(), Yo = new Re(), eZ = new Re(), sn = new s0(), Cc = new s0(), _s = new s0(), l5 = new s0(), bi0 = new s0(), tZ = new W0(1, 0.75, 0.6), Uy = new W0(1, 1, 1);
var Cl = "#c96a1e", p5 = "#6d7a3a", uf = "#d2ac62", u5 = "#ac8e5f", X2 = "#4c4a50", _d = "#5b3a26", Xr = "#c79a45", Dc = "#24232c", vp = "#cdbf9f", Gy = "#141116", $v = { olho: [[-0.2, -0.1], [0.17, -0.14], [0.2, 0], [-0.12, 0.2]], nariz: [[-0.07, -0.06], [0.07, -0.06], [0, 0.07]], boca: [[-0.56, 0.12], [-0.42, 0.02], [-0.3, 0.05], [-0.2, -0.06], [-0.07, 0], [0, -0.09], [0.07, 0], [0.2, -0.06], [0.3, 0.05], [0.42, 0.02], [0.56, 0.12], [0.4, -0.2], [0.28, -0.14], [0.16, -0.32], [0.05, -0.22], [-0.05, -0.22], [-0.16, -0.32], [-0.28, -0.14], [-0.4, -0.2]] };
function $2(a46, e, { n: t = 8, frente: o = _0, alto: r = 0.8, de: n = -1, ate: s = 1, cara: i = true, grande: c = 1, boca: l = -0.24 } = {}) {
  let A = t * 2, p = 7, u = [], d = j.clone().cross(o).normalize(), f = o.clone(), x = (E, g) => {
    let m = n + (s - n) * g / p, b = E / A * H0 * 2, h = m * H0 / 2 * 0.94, v = Math.max(0.02, Math.cos(h) ** 0.72) * (E % 2 ? 0.885 : 1) * e, S = (Math.sin(h) - 0.2 * Math.max(0, Math.abs(m) - 0.72) * Math.sign(m) * 3) * e * r;
    return y(a46.x, a46.y + S, a46.z).addScaledVector(f, Math.cos(b) * v).addScaledVector(d, Math.sin(b) * v);
  };
  for (let E = 0; E < A; E++) for (let g = 0; g < p; g++) {
    let m = x(E, g), b = x(E + 1, g), h = x(E + 1, g + 1), v = x(E, g + 1);
    u.push([m, b, h], [m, h, v]);
  }
  let M = O(a46, j, e * r * 0.86), R = [], _ = [];
  if (i) {
    let E = c * e, g = (m, b, h) => {
      let v = O(O(a46, d, m * e), j, b * e), S = 6e-3 * Math.min(1, e / 0.1), L = Math.max(...h.map(([D]) => Math.abs(D))), T = Math.max(...h.map(([, D]) => Math.abs(D))), q = [1 + 0.055 / L, 1 + 0.055 / T];
      return _.push(..._l(u, v, f, d, h.map(([D, w]) => [D * E * q[0], w * E * q[1]]), S, true)), _l(u, v, f, d, h.map(([D, w]) => [D * E, w * E]), S * 1.9, true);
    };
    R.push(...g(0.36, 0.2, $v.olho.map(([m, b]) => [-m, b]).reverse()), ...g(-0.36, 0.2, $v.olho), ...g(0, 0.02, $v.nariz), ...g(0, l, $v.boca));
  }
  return { casca: Qh(u), cara: R, fundo: _, talo: B0([O(M, j, -0.1 * e), O(M, j, 0.2 * e), y(M.x + 0.1 * e, M.y + 0.42 * e, M.z - 0.05 * e), y(M.x + 0.3 * e, M.y + 0.52 * e, M.z - 0.08 * e)], [0.17 * e, 0.1 * e, 0.09 * e, 0.11 * e], { n: 5 }) };
}
function df(a46, e, t, o = 0.35, r = 1, n = false) {
  let s = (A) => A * r, i = (A, p, u) => y(s(A), s(p), s(u)), c = a46.em(e, { em: t, anima: (A, p, u) => {
    let d = Math.min(1, u.vel / 5);
    A.rotation.set(Math.sin(p * 0.9) * 0.05 + d * 0.25, o + Math.sin(p * 0.37) * 0.18, 0), n && (A.parent.getWorldQuaternion(Yv).invert(), u.raiz.getWorldQuaternion(A5), A.quaternion.premultiply(A5).premultiply(Yv));
  } });
  c.principal(b0(i(0, 0.07, -0.055), e0(0, 0.35, 1), [[0, -0.05], [0.036, -0.02], [0.056, 0.04], [0.05, 0.1], [0.026, 0.145], [0, 0.155]].map((A) => A.map(s)), 6), u0(i(0, 0.06, -0.07), q0, e0(0, -0.35, -1), [[-0.024, 0], [0.024, 0], [0.036, 0.13], [0.012, 0.115], [0, 0.145], [-0.012, 0.115], [-0.036, 0.13]].map((A) => A.map(s)), s(0.012), 3e-3)), c.metal(...[1, -1].flatMap((A) => [ct(i(A * 0.022, 0.05, -5e-3), i(A * 0.024, 0, 0), s(5e-3), s(5e-3), 4), ...[-0.5, 0, 0.5].map((p) => ct(i(A * 0.024, 2e-3, 0), i(A * 0.024 + Math.sin(p) * 0.028, -4e-3, Math.cos(p) * 0.03), s(5e-3), s(2e-3), 4))])), $0((A) => {
    a46.em(e, { pai: c, em: i(A * 0.046, 0.105, 0.03), anima: (u, d, f) => {
      let x = Math.min(1, Math.max(0, f.vel - 1.5) / 3), M = x * (0.8 + 0.5 * Math.sin(d * 17));
      u.rotation.set(0, -A * M * 0.5, A * M);
    } }).principal(...[0, 1, 2].map((u) => u0(i(A * (2e-3 + u * 4e-3), -5e-3 - u * 0.012, -u * 0.02), e0(0, 0.8, 0.5), e0(A * 0.06, -0.38, -1), qr(s(0.17 - u * 0.012), s(0.03)), s(8e-3), 3e-3)));
  });
  let l = a46.em(e, { pai: c, em: i(0, 0.128, 0.07), anima: (A, p) => {
    let u = Math.sin(p * 0.8) > 0.2 ? 0.7 : -0.45;
    A.rotation.y += (u - A.rotation.y) * 0.16, A.rotation.x = Math.sin(p * 2.3) * 0.07;
  } });
  l.principal(b0(i(0, -0.02, -0.03), e0(0, 0.35, 1), [[0, 0], [0.034, 0.012], [0.038, 0.04], [0.024, 0.07], [0, 0.076]].map((A) => A.map(s)), 6)), l.metal(b0(i(0, 2e-3, 0.034), e0(0, -0.18, 1), [[0, 0], [0.015, 0], [0.011, 0.03], [0, 0.066]].map((A) => A.map(s)), 4)), l.energia(...[1, -1].map((A) => b0(i(A * 0.027, 0.01, 0.022), e0(A, 0.2, 0.3), [[0, 0], [85e-4, 0], [0, 7e-3]].map((p) => p.map(s)), 5)));
}
var d5 = (a46, e, t, o, r, n, s) => {
  let i = xa(s), c = [], l = e.clone().normalize(), A = (Math.abs(l.y) > 0.9 ? q0 : j).clone().cross(l).normalize(), p = l.clone().cross(A);
  for (let u = 0; u < t; u++) {
    let d = i() * H0 * 2, f = n * (0.3 + 0.7 * i()), x = l.clone().addScaledVector(A, Math.cos(d) * f).addScaledVector(p, Math.sin(d) * f).normalize();
    c.push(b0(O(a46, x, -o * 0.1), x, [[0, 0], [r, 0], [r * 0.8, o * 0.6 * (0.8 + 0.4 * i())], [0, o * (0.8 + 0.4 * i())]], 3));
  }
  return c;
}, Yv = new Re(), A5 = new Re(), hf = (a46 = 0, e = 1) => (t, o, r) => {
  let n = Math.min(1, r.vel / 5);
  t.parent.getWorldQuaternion(Yv).invert(), r.raiz.getWorldQuaternion(A5), t.quaternion.copy(Yv).multiply(A5).multiply(A5.setFromEuler(new Ia((Math.sin(o * (2 + n * 5) + a46) * (0.07 + n * 0.16) + n * 0.35) * e, 0, Math.sin(o * 1.6 + a46 * 2) * 0.09 * e)));
};
var m5 = /^Cabeca$/, h5 = /^(Peito|Lombo|Quadril|Pescoco)$/, T1 = e0(0, 0.63, -0.78), f5 = (a46, { y: e = 0.95, z: t = 0.232, tomba: o = 0, frente: r = 0 } = {}) => a46.em("Cabeca", { em: y(0, e, t), anima: (n, s, i) => {
  let c = Math.max(i.ninho || 0, 0.45 * (i.ninho2 || 0));
  n.rotation.set(-0.12 + r - 0.75 * c, 0, o * (1 - c) + Math.sin(s * 1.3) * 0.012), n.position.set(0, e - 0.015 * c, t - 0.05 * c), n.scale.setScalar(1 - 0.25 * c);
} }), Kv = (a46, e = 0.022, t = 14) => {
  let o = y(0, 0.655, 0.187), r = e0(0, 0.904, 0.427), n = e0(0, -0.427, 0.904);
  return { c: o, d: r, f: n, v: a46.volta(o, r, t, { serve: /^(Pescoco|Cabeca|Peito)$/, folga: e, R: 0.3 }), em: (s, i) => O(O(o, q0, Math.sin(s) * i), n, Math.cos(s) * i) };
}, az = (a46 = 0, e = 1) => (t, o, r) => {
  let n = Math.min(1, r.vel / 4);
  t.rotation.set(Math.sin(o * (2.1 + n * 8) + a46) * (0.05 + n * 0.13) * e, 0, Math.sin(o * 1.5 + a46) * 0.05 * e);
}, Wy = (a46, e, t = 0.014) => {
  let o = e0(e * 0.42, 0.08, 0.9), r = a46.sobre(y(e * 0.078, 0.822, 0.3), o, m5, 0.4).p;
  return { n: o, p: O(r, o, t), u: j.clone().cross(o).normalize() };
}, oz = (a46, e, t, o, r = 8e-3) => {
  let n = y(0, e, 0.24), s = e0(0, 1, t), i = a46.volta(n, s, 14, { serve: m5, folga: r, R: 0.4 });
  return tt(i, n, s, [[-o, -4e-3], [-o, 8e-3], [o, 8e-3], [o, -4e-3]]);
}, Qv = [["Cauda2", [-55, 984, 790]], ["Cauda3", [-104, 992, 768]], ["Cauda3", [-150, 990, 745]], ["Cauda4", [-196, 973, 716]], ["Cauda4", [-228, 946, 692]], ["Cauda5", [-250, 905, 672]], ["Cauda5", [-255, 862, 664]], ["Cauda5", [-250, 820, 670]], ["Cauda6", [-240, 778, 682]]].map(([a46, [e, t, o]]) => [a46, y(e / 750, (1016 - t) / 750, (o - 1e3) / 750)]), Ny = (a46) => ({ osso: Qv[a46][0], p: Qv[a46][1], d: Qv[Math.min(8, a46 + 1)][1].clone().sub(Qv[Math.max(0, a46 - 1)][1]).normalize() }), aZ = (a46) => $0((e, t) => {
  a46(t + "Mao", e, true, t), a46(t + "Dedos", e, false, t);
}), Vo = { segunda: "@rosto", junta: "@junta", corda: u5, metal: X2, couro: _d, osso: vp, folha: p5 }, Zv = { gCabeca: [{ op: "cartola", rotulo: "Cartolinha", tapa: ["topete"], de: "couro", cor: "#2f2320", cores: Vo, faz(a46) {
  let e = f5(a46, { tomba: -0.2, y: 0.952 }), t = 9;
  e.principal(b0(y(), j, [[0, 0], [0.128, 6e-3], [0.134, 0.016], [0.076, 0.022], [0.07, 0.1], [0.084, 0.165], [0.078, 0.172], [0, 0.166]], t)), e.corda(Ze(y(0, 0.034, 0), j, 0.076, 0.012, t, 5)), e.segunda(...[1, -1].map((o) => B0([y(o * 0.05, 0.15, 0.02), y(o * 0.072, 0.2, 0.03), y(o * 0.062, 0.245, 0.028)], [0.017, 0.012, 1e-3], { n: 5 }))), e.energia(u0(y(0, 0.095, 0.0715), q0, e0(0, 1, 0.06), [[-0.02, -0.03], [0.02, -0.03], [0.034, 0], [0.014, 0.02], [6e-3, 0.05], [-0.01, 0.018], [-0.03, 0.012]], 0.01, 1e-3));
} }, { op: "bruxa", rotulo: "Chap\xE9u de bruxa", tapa: ["topete"], de: "pano", cor: "#33264a", cores: { ...Vo, metal: Xr }, faz(a46) {
  let e = f5(a46, { y: 0.945 }), t = 9;
  e.principal(b0(y(), j, [[0, 0], [0.2, -0.012], [0.206, 2e-3], [0.088, 0.02], [0, 0.02]], t), B0([y(0, 0.012, 0), y(0, 0.09, -4e-3), y(0.012, 0.17, -0.02), y(0.03, 0.235, -0.055), y(0.03, 0.262, -0.105)], [0.09, 0.062, 0.042, 0.024, 1e-3], { n: t })), e.couro(tt(Be(t, 0, H0 * 2 * (t - 1) / t, (o) => y(Math.cos(o) * 0.086, 0.03, Math.sin(o) * 0.086)), y(0, 0.03, 0), j, [[-0.014, 0], [-0.014, 0.01], [0.014, 4e-3], [0.014, -6e-3]])), e.metal(u0(y(0, 0.032, 0.095), q0, j, [[-0.024, -0.02], [0.024, -0.02], [0.024, 0.02], [-0.024, 0.02]], 0.01, 3e-3)), e.energia(u0(y(0, 0.032, 0.103), q0, j, [[-0.011, -8e-3], [0.011, -8e-3], [0.011, 8e-3], [-0.011, 8e-3]], 6e-3, 0));
} }, { op: "palha", rotulo: "Chap\xE9u de palha", tapa: ["topete"], de: "corda", cor: uf, cores: { ...Vo, pano: "#8a2f22" }, faz(a46) {
  let e = f5(a46, { y: 0.944 }), t = 10, o = xa(4);
  e.principal(b0(y(), j, [[0, 0], [0.19, -0.02], [0.196, -8e-3], [0.09, 0.022], [0.082, 0.07], [0.05, 0.1], [0, 0.106]], t));
  for (let r = 0; r < 22; r++) {
    let n = r / 22 * H0 * 2 + o() * 0.2, s = y(Math.cos(n), -0.2 + o() * 0.3, Math.sin(n));
    e.principal(b0(O(y(0, -0.014, 0), y(Math.cos(n), 0, Math.sin(n)), 0.18), s, [[7e-3, 0], [5e-3, 0.03], [0, 0.045 + o() * 0.03]], 3));
  }
  e.pano(tt(Be(t, 0, H0 * 2 * (t - 1) / t, (r) => y(Math.cos(r) * 0.087, 0.036, Math.sin(r) * 0.087)), y(0, 0.036, 0), j, [[-0.013, 0], [-0.013, 9e-3], [0.013, 7e-3], [0.013, -4e-3]]));
} }, { op: "abobora", rotulo: "Gorro de ab\xF3bora", tapa: ["topete"], de: "pano", cor: Cl, cores: { ...Vo, folha: p5 }, faz(a46) {
  let e = f5(a46, { y: 0.9, z: 0.225 }), t = $2(y(0, 0, 0), 0.118, { n: 7, de: -0.12, ate: 1, alto: 0.95, cara: false });
  e.principal(t.casca), e.folha(t.talo, B0(Be(10, 0, 1, (o) => y(0.02 + 0.05 * o + 0.016 * Math.cos(o * 13), 0.13 + 0.016 * Math.sin(o * 13), 0.03 + 0.045 * o)), [6e-3, 5e-3, 2e-3], { n: 4 }), u0(y(-0.03, 0.122, 0.03), e0(1, 0, 0.6), e0(-0.6, 0.15, 1), [[-0.012, 0], [0.012, 0], [0.04, 0.03], [0.026, 0.05], [0.034, 0.07], [0, 0.09], [-0.034, 0.07], [-0.026, 0.05], [-0.04, 0.03]], 6e-3, 1e-3));
} }, { op: "coroa", rotulo: "Coroa de brasa", de: "metal", cor: Xr, cores: Vo, faz(a46) {
  let e = f5(a46, { y: 0.965, z: 0.235, tomba: 0.12 }), t = 10, o = Be(t, 0, H0 * 2 * (t - 1) / t, (r) => y(Math.sin(r) * 0.082, 0, Math.cos(r) * 0.082));
  e.principal(tt(o, y(), j, [[-0.014, -4e-3], [-0.014, 8e-3], [0.016, 0.012], [0.016, -2e-3]])), o.forEach((r, n) => {
    let s = r.clone().normalize(), i = j.clone().cross(s);
    if (n % 2) return e.energia(pt(O(r, s, 0.011), 9e-3, 0));
    e.principal(u0(O(r, s, 5e-3), i, e0(s.x * 0.2, 1, s.z * 0.2), [[-0.022, 0.01], [0.022, 0.01], [0.012, 0.04], [0, 0.075], [-0.012, 0.04]], 8e-3, 2e-3));
  });
} }, { op: "chifres", rotulo: "Chifrinhos", de: "osso", cor: "#3a2a26", cores: Vo, faz(a46) {
  let e = a46.em("Cabeca");
  $0((t) => {
    let o = a46.sobre(y(t * 0.05, 0.9, 0.262), e0(t * 0.2, 1, 0.4), m5, 0.4).p, r = [y(0, -0.012, 0), y(t * 0.012, 0.045, 0.012), y(t * 4e-3, 0.092, 6e-3), y(-t * 0.014, 0.13, -0.014)].map((n) => n.add(o));
    e.principal(B0(r, [0.024, 0.019, 0.011, 1e-3], { n: 6, liso: 2 })), e.energia(Ze(r[1].clone().lerp(r[0], 0.35), r[1].clone().sub(r[0]), 0.0215, 45e-4, 7), Ze(r[1].clone().lerp(r[2], 0.3), r[2].clone().sub(r[1]), 0.0172, 4e-3, 7));
  });
} }], gRosto: [{ op: "monoculo", rotulo: "Mon\xF3culo", de: "metal", cor: Xr, cores: Vo, faz(a46) {
  let { p: e, n: t, u: o } = Wy(a46, 1, 0.01), r = a46.em("Cabeca"), n = O(O(e, o, 0.052), j, -0.012), s = a46.sobre(y(0.14, 0.7, 0.2), q0, m5, 0.3).p;
  r.principal(Ze(e, t, 0.054, 75e-4, 14, 5), pt(n, 0.011, 0)), r.metal(...Mo([n, y(0.17, 0.72, 0.33), y(0.175, 0.67, 0.26), O(s, q0, 0.012)], 0.018, 55e-4, 28e-4));
} }, { op: "tapaolho", rotulo: "Tapa-olho", de: "couro", cor: Gy, cores: { ...Vo, metal: Xr }, faz(a46) {
  let { p: e, n: t, u: o } = Wy(a46, -1, 6e-3), r = a46.em("Cabeca"), n = t.clone().cross(o);
  r.principal(u0(e, o, n, [[-0.03, -0.05], [0.024, -0.054], [0.056, -0.016], [0.05, 0.032], [-0.04, 0.04], [-0.056, 0]], 0.014, 5e-3)), r.metal(u0(O(e, t, 0.013), o, n, Nr(0.022, 4, 0.42), 6e-3, 1e-3));
  let s = y(0, 0.842, 0.25), i = e0(-0.16, 1, 0.1), c = a46.volta(s, i, 16, { serve: m5, folga: 7e-3, R: 0.4 });
  r.principal(tt(c, s, i, [[-8e-3, -4e-3], [-8e-3, 6e-3], [8e-3, 6e-3], [8e-3, -4e-3]]));
} }, { op: "oculos", rotulo: "\xD3culos de fogareiro", de: "metal", cor: "#8a5a34", cores: Vo, faz(a46) {
  let e = a46.em("Cabeca"), t = [1, -1].map((o) => Wy(a46, o, 4e-3));
  t.forEach(({ p: o, n: r }) => {
    e.principal(b0(o, r, [[0.05, -0.012], [0.062, -0.01], [0.058, 0.03], [0.05, 0.034], [0.046, 0.02]], 10)), e.cristal(b0(O(o, r, 0.012), r, [[0, 0], [0.047, 0], [0.036, 0.013], [0, 0.017]], 10));
  }), e.metal(B0([O(t[0].p, t[0].u, -0.045), y(0, 0.835, 0.432), O(t[1].p, t[1].u, 0.045)].map((o) => O(o, _0, 0.012)), 8e-3, { n: 5 })), e.couro(oz(a46, 0.822, 0.02, 0.015));
} }, { op: "corvo", rotulo: "Bico de corvo", de: "couro", cor: "#2b2730", cores: { ...Vo, metal: Xr }, faz(a46) {
  let e = a46.em("Cabeca"), t = [y(0, 0.79, 0.375), y(0, 0.784, 0.455), y(0, 0.757, 0.535), y(0, 0.705, 0.6), y(0, 0.655, 0.628)];
  e.principal(B0(t, [0.052, 0.044, 0.032, 0.018, 1e-3], { n: 6, liso: 2 })), e.metal(Ze(y(0, 0.786, 0.418), e0(0, -0.1, 1), 0.05, 6e-3, 8), ...[1, -1].flatMap((o) => [0.46, 0.5].map((r, n) => pt(y(o * (0.038 - n * 4e-3), 0.785 - n * 0.012, r), 65e-4, 0)))), e.couro(oz(a46, 0.792, -0.03, 0.01));
} }], gPescoco: [{ op: "gravata", rotulo: "Gravata-borboleta", de: "pano", cor: "#8a2424", cores: { ...Vo, metal: Xr }, faz(a46) {
  let e = Kv(a46), t = a46.em("Pescoco"), o = e.em(0, 0.142);
  t.couro(tt(e.v, e.c, e.d, [[-0.013, -6e-3], [-0.013, 0.01], [0.013, 0.01], [0.013, -6e-3]])), $0((r) => t.principal(u0(O(o, e.f, 2e-3), y(r, 0, 0).applyAxisAngle(e.d, -r * 0.25), e.d, [[6e-3, -0.018], [0.05, -0.044], [0.092, -0.05], [0.082, 0], [0.092, 0.05], [0.05, 0.044], [6e-3, 0.018]].map(([n, s]) => [n, s]), 0.024, 8e-3))), t.principal(u0(O(o, e.f, 8e-3), q0, e.d, Dt(0.024, 6), 0.03, 6e-3)), t.metal(pt(O(o, e.f, 0.03), 0.01, 0));
} }, { op: "cachecol", rotulo: "Cachecol remendado", de: "pano", cor: "#7a4a2a", cores: { ...Vo, segunda: Cl }, faz(a46) {
  let e = Kv(a46, 0.018, 16), t = a46.em("Pescoco"), o = 16;
  for (let [r, n] of [[0.012, 0.03], [-0.022, 0.027]]) e.v.forEach((s, i) => {
    let c = e.v[(i + 1) % o], l = O(s, e.d, r), A = O(c, e.d, r);
    t[(i + (r > 0 ? 0 : 2)) % 4 ? "principal" : "segunda"](ct(O(l, A.clone().sub(l), -0.06), O(A, A.clone().sub(l), 0.06), n, n, 7));
  });
  for (let [r, n, s] of [[0.05, 0.2, 0], [0.088, 0.15, 1.4]]) {
    let i = O(e.em(r * 6, 0.15), e.d, -0.02), c = a46.em("Pescoco", { em: i, anima: az(s, 1.3) });
    for (let l = 0; l < 4; l++) c[l === 2 ? "segunda" : "principal"](u0(y(0, -n * (l + 0.5) / 4, 0.012), q0, j, [[-0.03, -n / 8 - 2e-3], [0.03, -n / 8 - 2e-3], [0.028, n / 8], [-0.028, n / 8]], 0.016, 4e-3));
    for (let l = 0; l < 5; l++) c.principal(b0(y(-0.024 + l * 0.012, -n + 4e-3, 0.012), e0((l - 2) * 0.06, -1, 0.05), [[5e-3, 0], [0, 0.034]], 3));
  }
} }, { op: "espinhos", rotulo: "Coleira de espinhos", de: "couro", cor: Gy, cores: { ...Vo, metal: "#8f8c94" }, faz(a46) {
  let e = Kv(a46, 0.02, 16), t = a46.em("Pescoco");
  t.principal(tt(e.v, e.c, e.d, [[-0.022, -6e-3], [-0.022, 0.012], [0.022, 0.012], [0.022, -6e-3]])), e.v.forEach((o, r) => {
    let n = o.clone().sub(e.c).normalize();
    t.metal(b0(O(o, n, 0.01), n, [[0, 0], [0.016, 0], [0.011, 0.014], [0, 0.056]], 6)), r % 2 && t.energia(pt(O(O(o, n, 9e-3), n.clone().cross(e.d), 0.02), 5e-3, 0));
  });
} }, { op: "lanterna", rotulo: "Pingente de ab\xF3bora", de: "pano", cor: Cl, cores: Vo, faz(a46) {
  let e = Kv(a46, 0.02, 14), t = a46.em("Pescoco"), o = O(e.em(0, 0.145), e.d, -0.012);
  t.corda(Ta(e.v, 0.013, { fecha: true, liso: 2 }));
  let r = a46.em("Pescoco", { em: o, anima: az(0.4) }), n = $2(y(0, -0.075, 0.03), 0.056, { n: 7, grande: 1.25 });
  r.corda(Ze(y(0, -0.012, 0.022), q0, 0.014, 5e-3, 7)), r.principal(n.casca), r.energia(n.cara), r.preto(n.fundo), r.folha(n.talo);
} }], gPeito: [{ op: "armadura", rotulo: "Peitoral de ferro", de: "metal", cor: X2, cores: { ...Vo, segunda: Xr }, faz(a46) {
  let e = a46.em("Peito"), t = /^(Peito|Lombo|Quadril|Pescoco|(Left|Right)Braco)$/;
  [[0.42, 0.33, 0.36, 0.022, false], [0.49, 0.39, 0.62, 0.026, false], [0.6, 0.475, 1.5, 0.016, true]].forEach(([o, r, n, s, i], c) => {
    let l = (A, p) => {
      let u = (A * 2 - 1) * n, d = o + (r - o) * (p + 0.3 * p * Math.cos(u * 1.1)) - (i ? 0.02 * Math.abs(u) * (1 - p) : 0), f = y(0, d, 0.1), x = e0(Math.sin(u), 0.08, Math.cos(u));
      return O(a46.sobre(f, x, i ? t : /^(Peito|Lombo|Pescoco)$/, 0.4).p, x, s + 8e-3 * p);
    };
    if (e.principal($t(l, 8, 2, 0.012)), e.segunda(B0(Be(11, 0, 1, (A) => O(l(A, 1), e0(Math.sin((A * 2 - 1) * n), 0, Math.cos((A * 2 - 1) * n)), 8e-3)), 75e-4, { n: 4 })), i) {
      let A = O(l(0.5, 0.86), _0, 0.01), p = e0(0, 0.1, 1);
      for (let u of [0.1, 0.24, 0.76, 0.9]) e.segunda(pt(O(l(u, 0.5), l(u, 0.5).clone().sub(y(0, l(u, 0.5).y, 0.1)).normalize(), 0.012), 9e-3, 0));
      e.segunda(b0(A, p, [[0, 0], [0.036, 0], [0.03, 0.014], [0, 0.014]], 8)), e.energia(b0(O(A, p, 0.012), p, [[0, 0], [0.022, 0], [0.014, 0.012], [0, 0.014]], 6));
    }
  });
} }, { op: "costelas", rotulo: "Costelas de osso", de: "osso", cor: vp, cores: Vo, faz(a46) {
  let e = a46.naPele(/^(Peito|Lombo)$/, true), t = (o, r, n = 0.012) => {
    let s = e0(Math.sin(r), 0, Math.cos(r));
    return O(a46.sobre(y(0, o, 0.1), s, /^(Peito|Lombo|Quadril)$/, 0.4).p, s, n);
  };
  for (let o = 0; o < 4; o++) $0((r) => {
    let n = 0.56 - o * 0.052;
    e.principal(B0(Be(5, 0.05, 0.62 + o * 0.03, (s) => t(n + 0.035 * s, r * s, 0.018)), [0.015, 0.014, 0.011, 5e-3], { n: 5 }));
  });
  for (let o = 0; o < 5; o++) $0((r) => {
    let n = y(0, 0.55 - o * 0.052, 0.02 - o * 0.034);
    e.principal(B0(Be(7, 0.25, 2, (s) => {
      let i = y(0, 0.63, -0.78).multiplyScalar(Math.cos(s)).add(y(r * Math.sin(s), 0, 0)).add(y(0, -0.15, 0.2).multiplyScalar(Math.sin(s) ** 2)).normalize();
      return O(a46.sobre(n, i, /^(Peito|Lombo|Quadril)$/, 0.4).p, i, 8e-3);
    }), [0.013, 0.013, 0.011, 4e-3], { n: 5 }));
  });
  e.principal(B0(Be(6, 0.585, 0.375, (o) => t(o, 0, 0.018)), [0.02, 0.022, 0.019, 0.012], { n: 6, achata: 0.6 }));
} }], gCostas: [{ op: "asas", rotulo: "Asas de morcego", de: "membrana", cor: "#5a2c24", cores: { ...Vo, segunda: "#241c22" }, faz(a46) {
  $0((e) => {
    let t = O(a46.sobre(y(e * 0.05, 0.57, -0.02), T1, h5, 0.4).p, T1, 4e-3), o = a46.em("Peito", { em: t, anima: (l, A, p) => {
      let u = Math.min(1, p.vel / 4), d = p.ninho2 || 0, f = Math.sin(A * (2 + u * 9)) * (0.09 + u * 0.3);
      l.rotation.set(-0.25 - d * 0.35, e * (0.35 + d * 0.75), e * (f + 0.05 - d * 0.35)), l.scale.setScalar(1 - 0.3 * d);
    } }), r = [y(), y(e * 0.09, 0.13, -0.03), y(e * 0.21, 0.19, -0.05)], n = [[0.36, 0.13], [0.33, 0], [0.24, -0.075], [0.12, -0.085]].map(([l, A]) => y(e * l, A, -0.05));
    o.segunda(B0(r, [0.016, 0.013, 0.011], { n: 5 }), ...n.map((l) => B0([r[2], r[2].clone().lerp(l, 0.5).add(y(0, 0.012, 0)), l], [9e-3, 6e-3, 1e-3], { n: 4 })), Bo(r[2], e0(e * 0.2, 1, 0), 0.05, 0.011, 5));
    let s = [r[2], ...n, y(e * 0.02, -0.05, 0)], i = [];
    for (let l = 1; l < s.length - 1; l++) {
      let A = s[l].clone().lerp(s[l + 1], 0.5).lerp(r[2], 0.26);
      i.push(s[l], A);
    }
    i.push(s.at(-1));
    let c = [r[0], r[1], r[2], ...i].map((l) => [l.x * e, l.y]);
    o.principal(u0(y(0, 0, -0.035), y(e, 0, 0), j, c, 6e-3, 1e-3));
  });
} }, { op: "manta", rotulo: "Manta de retalhos", tapa: ["dorso"], de: "pano", cor: "#6a3a22", cores: { ...Vo, segunda: "#a8642a" }, faz(a46) {
  let e = (l, A, p) => /^(Peito|Lombo|Quadril)$/.test(p) && A.dot(T1) > 0.12 && l.y > 0.24 && l.y < 0.66, t = (l) => (Math.floor(l.y / 0.1) + Math.floor((Math.abs(l.x) + 0.05) / 0.1)) % 2 === 0;
  a46.casca("principal", (l, A, p) => e(l, A, p) && t(l), 0.017), a46.casca("segunda", (l, A, p) => e(l, A, p) && !t(l), 0.017);
  let o = xa(8), r = (l, A) => {
    let p = e0(l * 5, 0.5, -0.8), u = a46.sobre(y(l, A, -0.02), p, h5, 0.4);
    return O(u.p, p, 0.012);
  };
  for (let l of [1, -1]) for (let A = 0; A < 9; A++) {
    let p = 0.3 + A * 0.036, u = 1.62 - A * 0.012, d = e0(l * Math.sin(u), -0.1, Math.cos(u) - 0.35), f = a46.sobre(y(0, p, -0.12 + A * 0.02), d, h5, 0.4);
    a46.em(p > 0.5 ? "Peito" : p > 0.4 ? "Lombo" : "Quadril").corda(b0(O(f.p, d, 0.012), e0(l * 0.25, -1, 0.15 + o() * 0.2), [[8e-3, 0], [6e-3, 0.03], [0, 0.055 + o() * 0.03]], 3));
  }
  let n = r(0, 0.45), s = T1, i = q0;
  a46.naPele(h5, false, n).energia(u0(O(n, s, 8e-3), i, s.clone().cross(i), [[-0.03, -0.04], [0.02, -0.045], [0.045, -0.01], [0.022, 0.012], [0.012, 0.055], [-8e-3, 0.018], [-0.036, 0.022], [-0.045, -0.012]], 0.01, 1e-3));
} }, { op: "espinha", rotulo: "Espinha de osso", tapa: ["dorso"], de: "osso", cor: vp, cores: Vo, faz(a46) {
  [[0.66, 0.05, "Pescoco", 0.7], [0.605, -0, "Peito", 0.95], [0.55, -0.06, "Peito", 1.1], [0.49, -0.11, "Lombo", 1.1], [0.43, -0.16, "Lombo", 1], [0.365, -0.2, "Quadril", 0.9], [0.3, -0.235, "Quadril", 0.75], [0.24, -0.25, "Assento", 0.6]].forEach(([e, t, o, r]) => {
    let n = a46.sobre(y(0, e, t + 0.05), T1, null, 0.4).p, s = a46.em(o), i = T1.clone().cross(q0).normalize();
    s.principal(u0(O(n, T1, 8e-3), q0, i, [[-0.042, -0.012], [0, -0.022], [0.042, -0.012], [0.05, 0.01], [0, 0.02], [-0.05, 0.01]].map((c) => c.map((l) => l * r)), 0.026 * r, 6e-3), b0(O(n, T1, 0.012), T1.clone().addScaledVector(i, -0.35), [[0, 0], [0.019 * r, 0], [0.012 * r, 0.05 * r], [0, 0.11 * r]], 5));
  });
} }, { op: "corvo", rotulo: "Corvo de carona", de: "pano", cor: Dc, cores: { ...Vo, metal: "#6a6058" }, tapa: ["dorso"], faz(a46) {
  df(a46, "Peito", O(a46.sobre(y(0, 0.6, 0), T1, h5, 0.4).p, T1, 4e-3), 0.2, 1.05, true);
} }], gCauda: [{ op: "lanterna", rotulo: "Lanterna de ab\xF3bora", de: "pano", cor: Cl, cores: Vo, faz(a46) {
  let { osso: e, p: t, d: o } = Ny(7);
  a46.em(e).corda(Ze(t, o, 0.031, 9e-3, 8));
  let n = a46.em(e, { em: O(t, q0, -0.036), anima: hf(0.5) }), s = $2(y(0, -0.15, 0), 0.07, { n: 7, grande: 1.2 });
  n.metal(...Ca(y(0, 0.01, 0), y(0, -0.075, 0), 4, 8e-3, 38e-4)), n.principal(s.casca), n.energia(s.cara), n.preto(s.fundo), n.folha(s.talo);
} }, { op: "argolas", rotulo: "Argolas de ferro", de: "metal", cor: Xr, cores: Vo, faz(a46) {
  [2, 4, 5, 7].forEach((e, t) => {
    let { osso: o, p: r, d: n } = Ny(e), s = a46.em(o), i = 0.0365 - t * 18e-4;
    s.principal(B0(Be(9, 0, H0 * 2 * 8 / 9, (c) => {
      let [l, A] = Xt(n);
      return O(O(r, l, Math.cos(c) * i), A, Math.sin(c) * i);
    }), 85e-4, { n: 5, fecha: true })), t % 2 && s.energia(pt(O(r, Xt(n)[0], i + 6e-3), 8e-3, 0));
  });
} }, { op: "laco", rotulo: "La\xE7o na cauda", de: "pano", cor: "#8a2424", cores: { ...Vo, metal: Xr }, faz(a46) {
  let { osso: e, p: t, d: o } = Ny(6), r = e0(-0.75, 0, -0.65), n = o.clone().cross(r).normalize(), s = O(t, r, 0.036), i = a46.em(e);
  i.principal(Ze(t, o, 0.031, 0.011, 8), u0(O(s, r, 6e-3), n, o, Dt(0.017, 6), 0.024, 5e-3)), $0((c) => {
    i.principal(u0(s, n.clone().multiplyScalar(c), o.clone(), [[4e-3, -0.012], [0.05, -0.036], [0.084, -0.03], [0.078, 0.018], [0.05, 0.04], [4e-3, 0.014]], 0.018, 6e-3)), a46.em(e, { em: O(s, n, c * 0.01), anima: hf(c) }).principal(u0(y(c * 0.02, -0.055, 0), q0, e0(c * -0.25, 1, 0), [[-0.016, -0.06], [0, -0.046], [0.016, -0.06], [0.013, 0.05], [-0.013, 0.05]], 7e-3, 2e-3));
  });
} }], gPatas: [{ op: "botas", rotulo: "Botas de couro", de: "couro", cor: _d, cores: { ...Vo, metal: Xr }, faz(a46) {
  a46.casca("principal", (e, t, o) => /(Mao|Dedos|Pe)$/.test(o) && !(/Pe$/.test(o) && e.y > 0.085), 0.011), $0((e, t) => {
    let o = a46.em(t + "Mao"), r = y(e * 0.08, 0.085, 0.178), n = a46.volta(r, j, 10, { serve: new RegExp(`^${t}(Mao|Antebraco)$`), folga: 0.014, R: 0.14 });
    o.principal(tt(n, r, j, [[-0.024, -4e-3], [-0.02, 0.014], [0.018, 0.024], [0.022, 4e-3]])), o.metal(u0(y(r.x, r.y - 6e-3, Math.max(...n.map((s) => s.z)) + 0.016), q0, j, [[-0.016, -0.013], [0.016, -0.013], [0.016, 0.013], [-0.016, 0.013]], 8e-3, 2e-3));
  });
} }, { op: "faixas", rotulo: "Faixas de corda", de: "corda", cor: u5, cores: Vo, faz(a46) {
  $0((e, t) => {
    let o = a46.em(t + "Antebraco");
    for (let [c, l] of [[0.105, 0.12], [0.13, -0.1], [0.155, 0.08]]) {
      let A = y(e * 0.082, c, 0.165), p = a46.volta(A, e0(l, 1, l), 9, { serve: new RegExp(`^${t}(Antebraco|Mao)$`), folga: 6e-3, R: 0.14 });
      o.principal(B0(p, 9e-3, { n: 5, fecha: true, liso: 2 }));
    }
    o.principal(...d5(y(e * 0.082, 0.16, 0.19), e0(0, 1, 0.5), 5, 0.05, 5e-3, 0.5, 3 + e));
    let r = a46.em(t + "Canela"), n = a46.r[t + "Canela"], s = a46.r[t + "Pe"], i = s.clone().sub(n).normalize();
    for (let c of [0.5, 0.66, 0.82]) {
      let l = n.clone().lerp(s, c), A = a46.volta(l, i, 9, { serve: new RegExp(`^${t}Canela$`), folga: 5e-3, R: 0.1, convexo: false });
      r.principal(B0(A, 85e-4, { n: 5, fecha: true, liso: 2 }));
    }
  });
} }, { op: "grilhoes", rotulo: "Grilh\xF5es partidos", de: "metal", cor: X2, cores: Vo, faz(a46) {
  $0((e, t) => {
    let o = y(e * 0.082, 0.115, 0.166), r = a46.em(t + "Antebraco"), n = a46.volta(o, j, 9, { serve: new RegExp(`^${t}(Antebraco|Mao)$`), folga: 0.012, R: 0.14 });
    r.principal(tt(n, o, j, [[-0.02, -6e-3], [-0.02, 0.012], [0.02, 0.012], [0.02, -6e-3]])), r.energia(tt(n, o, j, [[-4e-3, 0.011], [-4e-3, 0.0155], [4e-3, 0.0155], [4e-3, 0.011]]));
    let s = y(o.x + e * 0.062, o.y, o.z);
    a46.em(t + "Antebraco", { em: s, anima: hf(e) }).principal(...Ca(y(0, 4e-3, 0), y(0, -0.082, 0), 4, 95e-4, 48e-4));
  });
} }, { op: "garras", rotulo: "Garras em brasa", de: "metal", cor: "#3a3036", cores: Vo, faz(a46) {
  aZ((e, t, o) => {
    let r = a46.em(e);
    for (let [n, s] of o ? [[29, 1186], [50, 1191], [72, 1191], [93, 1186]] : [[99, 1038], [118, 1043], [138, 1043], [157, 1038]]) {
      let i = y(t * n / 750, 0.03, (s - 1e3) / 750 - 0.014);
      r.principal(b0(i, e0(0, -0.05, 1), [[0, 0], [0.013, 0], [0.011, 0.014], [0, 0.016]], 5)), r.energia(B0([O(i, _0, 8e-3), y(i.x, 0.034, i.z + 0.03), y(i.x, 8e-3, i.z + 0.062)], [85e-4, 75e-4, 1e-3], { n: 4 }));
    }
  });
} }] };
var rz = 0.66, oZ = new W0(1, 1, 1), gf = Math.PI / 180, dr = Aa.clamp, xp = Aa.lerp, En = (a46, e = 0, t = 1) => (a46 = dr((a46 - e) / (t - e), 0, 1), a46 * a46 * (3 - 2 * a46)), e9 = (a46) => a46 - Math.floor(a46), ln = (a46) => Math.sin(a46 * 2 * Math.PI), Dl = (a46, e, t, o, r) => En(a46, e, t) * (1 - En(a46, o, r)), Cr = (a46 = 0, e = 0, t = 0) => new s0(a46, e, t), Y2 = () => new Re(), rZ = new Ia(), ff = (a46, e = Y2()) => e.setFromEuler(rZ.set(a46[0] * gf, a46[1] * gf, (a46[2] || 0) * gf, "YXZ")), t9 = Cr(1, 0, 0), nZ = Y2(), nz = [1, 2, 3, 4, 5, 6].map((a46) => "Cauda" + a46);
async function lz(a46) {
  let e = await new Kh().parseAsync(a46, "");
  return e.scene.updateMatrixWorld(true), e.scene.traverse((t) => {
    if (!t.isSkinnedMesh) return;
    let o = t.geometry;
    Hy(o, void 0, "estopa");
    let r = o.attributes._veio;
    if (!r) return;
    let n = r.count, s = new Float32Array(n * 2), i = new Float32Array(n * 3), c = Cr();
    for (let l = 0; l < n; l++) c.set(r.getY(l), r.getZ(l), r.getW(l)), s[l * 2] = r.getX(l), s[l * 2 + 1] = r.getX(l) * c.length(), c.normalize().toArray(i, l * 3);
    o.setAttribute("chama", new et(s, 2)), o.setAttribute("sobe", new et(i, 3));
  }), { cena: e.scene, enfeites: Zv };
}
var b5 = { gCabeca: "Cabe\xE7a", gRosto: "Rosto", gPescoco: "Pesco\xE7o", gPeito: "Peito", gCostas: "Costas", gCauda: "Cauda", gPatas: "Patas" }, a9 = { gPescoco: ["sino", "Coleira com sino"], gPeito: ["estopa", "Peitoral de estopa"] }, sZ = { tigrado: "#a8642a", siames: "#cdbb98", pintado: "#a8743a" }, Az = () => Object.fromEntries([...Object.keys(b5).map((a46) => [a46, [...a9[a46] ? [a9[a46]] : [], ...Zv[a46].map((e) => [e.op, e.rotulo])]]), ["gPelo", gy]].map(([a46, e]) => [a46, e.map(([t, o]) => ({ slot: a46, opcao: t, rotulo: o }))]));
function iZ(a46, e, t) {
  let o = a46.geometry, r = o.attributes.position, n = o.index, s = o.attributes.skinIndex, i = o.attributes.skinWeight, c = o.userData.dono = new Uint8Array(r.count);
  for (let p = 0; p < r.count; p++) {
    let u = 0;
    for (let d = 1; d < 4; d++) i.getComponent(p, d) > i.getComponent(p, u) && (u = d);
    c[p] = s.getComponent(p, u);
  }
  let l = new Float32Array(n.count * 3), A = new Uint8Array(n.count / 3);
  for (let p = 0; p < n.count; p++) {
    let u = n.getX(p);
    l[p * 3] = r.getX(u), l[p * 3 + 1] = r.getY(u), l[p * 3 + 2] = r.getZ(u), p % 3 === 0 && (A[p / 3] = c[u]);
  }
  return { cx: 0, r: t, nomes: e.bones.map((p) => p.name), malha: a46, faces: l, dono: A };
}
var sz = { q: [0, 0, 0], qr: [0, 0, 0], l: [0, 0, 0], t: [0, 0, 0], n: [0, 0, 0], c: [0, 0, 0], m: 0, o: [0, 0], fE: [0.085, 0.075, 0.173, 0], fD: [-0.085, 0.075, 0.173, 0], hE: [0.163, 0.021, -0.02, 0], hD: [-0.163, 0.021, -0.02, 0], r: 0, rs: 0.3, a: 0, s: 0, z: [0, 0], b: [0, 0], rb: 0 }, Mp = { q: [0, 0.302, -0.122], qr: [52, 0, 0], l: [-3, 0, 0], t: [-31, 0, 0], n: [-18, 0, 0], c: [0, 0, 0], m: 0, o: [0, 0], fE: [0.08, 0.075, 0.2, 0], fD: [-0.08, 0.075, 0.165, 0], hE: [0.13, 0.021, -0.16, 58], hD: [-0.13, 0.021, -0.29, 66], r: 1, rs: 1, a: 0, s: 1, z: [0, 0], b: [0, 0], rb: 0 }, pz = { ...Mp, q: [0, 0.285, -0.12], fE: [0.08, 0.075, 0.14, 0], fD: [-0.08, 0.075, 0.14, 0], hE: [0.13, 0.021, -0.25, 58], hD: [-0.13, 0.021, -0.25, 58] }, mf = (a46, e, t) => {
  if (t <= 0) return a46;
  if (t >= 1) return e;
  let o = {};
  for (let r in a46) o[r] = Array.isArray(a46[r]) ? a46[r].map((n, s) => xp(n, e[r][s], t)) : xp(a46[r], e[r], t);
  return o;
}, jy = (a46, e) => {
  let t = { ...a46 };
  for (let o in e) t[o] = e[o];
  return t;
}, cn = (a46, e) => {
  let t = { ...a46 };
  for (let o in e) t[o] = Array.isArray(a46[o]) ? a46[o].map((r, n) => r + (e[o][n] || 0)) : a46[o] + e[o];
  return t;
}, Rp = (a46, e, t, o) => {
  if (a46 = e9(a46), a46 < e) return [0, t * (0.5 - a46 / e), 0];
  let r = (a46 - e) / (1 - e), n = r - Math.sin(r * 2 * Math.PI) / (2 * Math.PI) * 0.8;
  return [o * Math.sin(Math.PI * r) ** 0.8, t * (n - 0.5), Math.sin(Math.PI * Math.min(1, r * 1.25))];
};
function iz(a46, e, t = 0) {
  let o = jy(pz, {}), r = { hE: Rp(a46, 0.62, e, 0.07), fE: Rp(a46 + 0.75, 0.62, e, 0.085), hD: Rp(a46 + 0.5, 0.62, e, 0.07), fD: Rp(a46 + 0.25, 0.62, e, 0.085) }, n = ln(a46 * 2), s = ln(a46 + 0.1);
  for (let [i, [c, l, A]] of Object.entries(r)) {
    let p = o[i], u = i[0] === "f";
    o[i] = [p[0] * (u ? 0.62 : 0.72), p[1] + c, p[2] + l, u ? A * 62 : p[3] + (l < 0 ? -l / e * 26 : 0) + A * 14];
  }
  return cn(o, { q: [0.012 * s, -0.012 + 7e-3 * n - 0.06 * t, 0], qr: [1.2 * n, 5 * s, 3.4 * s], l: [0, -4 * s, -1.5 * s], t: [-1 * n, -4 * s, -4 * s], n: [2 - 16 * t * -1, 2 * s, 0], c: [1.4 * n + 5 * t, 1.5 * s, 0], rs: 0.3 });
}
function cZ(a46, e) {
  let t = jy(pz, {}), o = ln(a46 + 0.04), r = { hE: Rp(a46, 0.34, e * 0.8, 0.06), hD: Rp(a46 - 0.09, 0.34, e * 0.8, 0.06), fE: Rp(a46 + 0.52, 0.32, e, 0.13), fD: Rp(a46 + 0.42, 0.32, e, 0.13) };
  for (let [n, [s, i, c]] of Object.entries(r)) {
    let l = t[n], A = n[0] === "f";
    t[n] = [l[0] * 0.8, l[1] + s, l[2] + i + (A ? 0.03 : -0.03), A ? c * 70 + Math.max(0, -i / e) * 40 : l[3] + (i < 0 ? -i / e * 40 : -i / e * 50) + c * 6];
  }
  return cn(t, { q: [0, 0.012 + 0.03 * ln(a46 - 0.2), 0.02 * o], qr: [-15 * o, 0, 0], l: [6 * o, 0, 0], t: [15 * o, 0, 0], n: [-5 - 5 * o, 0, 0], c: [3 + 3 * o, 0, 0], o: [38, 38], r: 0.75, rs: 0.25 });
}
function lZ(a46, e) {
  e = dr(e, -40, 46) * 0.8;
  let t = 1 - En(a46, 0, 0.16), o = Dl(a46, 0.1, 0.3, 0.62, 0.86), r = En(a46, 0.7, 1);
  return cn(Mp, { q: [0, -0.05 * t + 0.02 * o, 0], qr: [-e * 0.9 - 6 * t + 8 * r, 0, 0], l: [-3 * o + 5 * r, 0, 0], t: [-3 * o, 0, 0], n: [e * 0.45, 0, 0], c: [e * 0.12, 0, 0], o: [30, 30], fE: [-0.02, 0.17 * o + 0.1 * t, 0.17 * o + 0.1 * r, 44 * o * (1 - r)], fD: [0.02, 0.12 * o + 0.12 * t, 0.21 * o + 0.1 * r, 34 * o * (1 - r)], hE: [-0.01, 0.1 * o + 0.06 * r, -0.2 * o + 0.16 * r - 0.02 * t, 34 * o], hD: [0.01, 0.13 * o + 0.06 * r, -0.16 * o + 0.18 * r - 0.02 * t, 30 * o], r: 0.9, rs: -0.8 });
}
var uz = { lambe: { dur: 4.4, senta: true, f: (a46, e, t) => {
  let o = Dl(a46, 0, 0.12, 0.86, 1), r = ln(e * 1.5) * o;
  return cn(t, { t: [5 * o, -3 * o, -2 * o], n: [16 * o, 0, 0], c: [(20 + 9 * r) * o, -9 * o, -8 * o], m: (9 + 6 * r) * o, fD: [0.06 * o, (0.45 + 0.014 * r) * o, 0.16 * o, 62 * o], q: [0.02 * o, 0, 0], o: [8 * o, 14 * o] });
} }, coca: { dur: 2.2, senta: true, f: (a46, e, t) => {
  let o = Dl(a46, 0, 0.16, 0.84, 1), r = ln(e * 6.5) * o;
  return cn(t, { q: [-0.05 * o, 0.01 * o, 0], qr: [0, 0, 7 * o], n: [10 * o, 14 * o, -10 * o], c: [6 * o, 24 * o, (-34 + 3 * r) * o], hE: [0.07 * o, (0.42 + 0.03 * r) * o, (0.17 + 0.02 * r) * o, -48 * o], o: [30 * o, 0], m: 8 * o });
} }, boceja: { dur: 2.3, senta: true, f: (a46, e, t) => {
  let o = Dl(a46, 0.05, 0.4, 0.62, 0.95);
  return cn(t, { t: [-6 * o, 0, 0], n: [-14 * o, 0, 0], c: [-20 * o, 0, 0], m: 40 * o, o: [46 * o, 46 * o] });
} }, espreguica: { dur: 2.4, f: (a46, e, t) => {
  let o = Dl(a46, 0, 0.35, 0.68, 1);
  return cn(t, { q: [0, 0.04 * o, -0.07 * o], qr: [22 * o, 0, 0], l: [6 * o, 0, 0], t: [-6 * o, 0, 0], n: [-34 * o, 0, 0], c: [-14 * o, 0, 0], fE: [0, 0, 0.24 * o, 0], fD: [0, 0, 0.24 * o, 0], m: 24 * o, o: [40 * o, 40 * o], rs: 0.6 });
} }, arrepia: { dur: 1.5, f: (a46, e, t) => {
  let o = Dl(a46, 0, 0.12, 0.8, 1), r = ln(e * 14) * 0.6;
  return cn(t, { q: [0, 0.075 * o, 0.05 * o], qr: [-26 * o, 0, r * o], l: [26 * o, 0, 0], t: [24 * o, 0, 0], n: [-14 * o, 0, 0], c: [10 * o, 0, 0], m: (30 + 4 * r) * o, o: [78 * o, 78 * o], fE: [0, 0, -0.05 * o, 0], fD: [0, 0, -0.05 * o, 0], hE: [0, 0, 0.08 * o, 10 * o], hD: [0, 0, 0.08 * o, 10 * o], rs: 0.6 * o, a: o });
} }, ronrona: { dur: 3, senta: true, f: (a46, e, t) => {
  let o = Dl(a46, 0, 0.14, 0.86, 1), r = ln(e * 0.55), n = ln(e * 23) * 0.5;
  return cn(t, { t: [-5 * o, 0, 4 * r * o], n: [-16 * o, 0, 5 * r * o], c: [(-13 + n) * o, 8 * r * o, 15 * r * o], o: [16 * o, 16 * o], m: 3 * o, rs: 0.6 * o });
} }, bate: { dur: 0.62, f: (a46, e, t) => {
  let o = Dl(a46, 0, 0.3, 0.7, 1), r = En(a46, 0.3, 0.52);
  return cn(t, { qr: [-14 * o, -10 * o + 22 * r * o, 0], t: [-10 * o, 0, 0], fD: [-0.06 * o + 0.14 * r * o, (0.34 - 0.18 * r) * o, 0.2 * o, (-10 + 40 * r) * o], m: 26 * o, o: [60 * o, 60 * o], c: [6 * o, 0, 0] });
} }, mia: { dur: 0.8, senta: true, f: (a46, e, t) => {
  let o = Dl(a46, 0, 0.25, 0.6, 1);
  return cn(t, { n: [-7 * o, 0, 0], c: [-10 * o, 0, 0], m: 26 * o, o: [10 * o, 10 * o] });
} } }, AZ = { ...Mp, q: [0, 0.07, -0.13], qr: [58, 0, 0], l: [-2, 0, 0], t: [-30, 0, 0], n: [-20, 0, 0], fE: [0.075, 0.05, 0.36, 40], fD: [-0.075, 0.05, 0.33, 40], hE: [0.15, 0.03, 0.02, 4], hD: [-0.15, 0.03, 0, 4], r: 0.9, rs: 0.6, rb: 1 }, pZ = { ...Mp, q: [0, -0.03, -0.13], qr: [60, 0, 0], l: [2, 0, 0], t: [-14, 0, 0], n: [22, 0, 0], fE: [0.1, -0.12, 0.27, 30], fD: [-0.1, -0.15, 0.25, 30], hE: [0.17, -0.09, -0.02, 20], hD: [-0.17, -0.11, -0.06, 20], r: 0.9, rs: 0.8 }, uZ = { colo: (a46, e, t) => {
  let o = t.mimo || 0, r = ln(e * 0.62), n = ln(e * 23) * 0.4, s = Dl(e9(e / 3.7), 0.8, 0.84, 0.88, 0.94);
  return cn(AZ, { q: [0, 4e-3 * r, 0], n: [-3, 0, 4 * o * r], c: [-7 + n, 0, (9 + 5 * r) * o], o: [12 + 8 * o, 6], m: 2, z: [0.6 + 0.4 * s, 0.46 + 0.5 * s], b: [1, 0.15], rs: -0.1 });
}, ombro: (a46, e) => {
  let t = e9(e / 1.5), o = ln(t - 0.25) * 0.5 + 0.5, r = En(e, 0.1, 0.5), n = ln(e * 23) * 0.4;
  return cn(pZ, { q: [0.012 * r * ln(t), 0.012 * o * r, 0.07 * (o - 0.5) * r], t: [-4 * o * r, 7 * r, -3 * r], n: [(-10 + 8 * o) * r, (16 + 6 * o) * r, -8 * r], c: [(12 - 26 * o + n) * r, (26 + 16 * o) * r, (-20 + 14 * o) * r], o: [26 * r * o, 8 * r], z: [0.86 * r, 0.86 * r], b: [0.6 * r, 0.9 * r], m: 2 * r, fE: [0, 0.02 * r * En(ln(t)), 0, 0] });
}, perna: (a46, e, t) => {
  let o = t.roca || 0, r = t.ladoPerna || 1, n = t.testa || 0;
  return cn(a46, { q: [0.03 * r * o, 0.03 * o, 0], qr: [-3 * o, 0, -r * 9 * o], l: [7 * o, 0, -r * 4 * o], t: [-3 * o, r * 4 * o, r * 3 * o], n: [-8 * n, r * 16 * n, 0], c: [-8 * n, r * 24 * n, -r * 26 * n], o: [14 * o, 14 * o], z: [0.85 * o, 0.85 * o], b: [0.7 * o, 0.7 * o], rs: 0.5 * o });
} }, Fi0 = Object.fromEntries(Object.entries(uz).map(([a46, e]) => [a46, e.dur])), cz = (a46, e, t = new qe()) => {
  let o = a46.clone().normalize(), r = e.clone().addScaledVector(o, -e.dot(o)).normalize();
  return t.makeBasis(r, o, r.clone().cross(o));
}, Jv = (a46, e, t = t9) => Y2().setFromRotationMatrix(cz(e, t).multiply(cz(a46, t9).transpose())), g5 = class {
  static EM_PE = Mp;
  constructor(e, t) {
    this.dono = t, this.recolhe = Cr(), this.raiz = new Te(), this.corpo = $h(e.cena), this.corpo.scale.setScalar(rz), this.raiz.add(this.corpo);
    let o = t.cor;
    this.cor = { ...o, corpo: "estopa", chama: { value: new Oa() }, pressao: { value: 0 }, aceso: { value: 0 }, energia: { value: o.energia.value.clone() }, tinta2: { value: new W0("#e8ecf2") }, acendeK: { value: 0 }, onda: { value: -1 }, breu: { value: 0 }, padrao: { value: 0 }, acabado: { value: 0 } };
    let r = [];
    this.corpo.traverse((A) => {
      A.isSkinnedMesh && r.push(A);
    });
    let n = this.esqueleto = r[0].skeleton;
    this.mats = [], this.fixas = {}, this.pecas = {}, this.vivos = [], this.modelo = e, this.ninho = this.ninho2 = 0;
    for (let A of r) {
      (this.fixas[A.userData.slot] ??= []).push(A), A.bind(n, A.bindMatrix), A.frustumCulled = false;
      let p = !!A.geometry.attributes.chama;
      if (A.material = $3(A, "principal", p ? { ...this.cor, padrao: { value: 0 } } : this.cor), this.mats.push(A.material), !p) {
        A.castShadow = A.receiveShadow = true;
        for (let u of [nf, Y3]) {
          let d = new tn(A.geometry, u);
          d.frustumCulled = false, d.bind(n, A.bindMatrix), A.add(d);
        }
      }
    }
    this.o = {}, this.P0 = {}, this.d0 = {}, this.pai = {}, this.corpo.updateMatrixWorld(true);
    let s = this.corpo.matrixWorld.clone().invert();
    for (let A of n.bones) this.o[A.name] = A, this.P0[A.name] = A.getWorldPosition(Cr()).applyMatrix4(s), this.pai[A.name] = A.parent.isBone ? A.parent.name : null, this.d0[A.name] = A.position.clone();
    this.ordem = n.bones.map((A) => A.name), this.Rw = Object.fromEntries(this.ordem.map((A) => [A, Y2()])), this.Pw = Object.fromEntries(this.ordem.map((A) => [A, Cr()])), this.fios = [new Vn([this.o.Sino], { f: [3.2, 3.2], z: 0.12, prumo: 0.9, lim: 70, ponta: 0.07, rumo: [0, -1, 0.3] }), new Vn([this.o.Ponta], { f: [3, 3], z: 0.2, prumo: 0.8, lim: 60, ponta: 0.06, rumo: [-0.2, -1, 0.2] })];
    let i = (A) => n.boneInverses[n.bones.indexOf(this.o[A])], c = (A, p, u, d, f, x = [0, 1, 0]) => ({ p: Cr(...A), rumo: Cr(...x).multiplyScalar(d), t: p, d: u, brasa: f }), l = Cr(0, 1, 0);
    this.fogos = [["Peito", [c([0, 0.6, -0.02], 0.15, 0.9, 1.1, false, [0, 0.8, -0.6]), c([0.04, 0.55, -0.06], 0.02, 1.7, 1, true), c([-0.05, 0.6, -0.04], 0.018, 2.1, 1, true)]], ["Lombo", [c([0, 0.5, -0.11], 0.15, 0.8, 1.1, false, [0, 0.8, -0.6]), c([0.03, 0.44, -0.13], 0.02, 1.9, 1, true)]], ["Cabeca", [c([0, 0.9, 0.06], 0.14, 0.75, 1.1, false, [0, 0.7, -0.8]), c([0, 0.98, 0.2], 0.1, 0.7, 1), c([0.02, 0.9, 0.05], 0.02, 1.6, 1, true)]], ["Cauda6", [c([-0.3, 0.55, -0.4], 0.17, 0.85, 1.1), c([-0.34, 0.5, -0.4], 0.13, 0.7, 1.05), c([-0.28, 0.6, -0.39], 0.022, 1.5, 1.2, true), c([-0.33, 0.55, -0.4], 0.018, 1.9, 1.2, true)]]].map(([A, p]) => new up(this.o[A], i(A), this.cor, p, l)), this.corpoInteiro = this.fixas.corpo[0], e.medidas ??= iZ(this.corpoInteiro, n, this.P0), t.gato = this, this.t = Math.random() * 9, this.pos = this.raiz.position, this.dir = 0, this.vel = 0, this.fase = 0, this.pe = 0, this.p = sz, this.gesto = null, this.salto = null, this.olho = null, this.olha = [0, 0], this.vira = 0, this.lateral = 0, this.vLat = 0, this.alvo = null, this.calor = 0, this.erica = 0, this.chamaDe = 1, this.tique = 0, this.orelha = [0, 0], this.respira = 0, this.ocio = 3 + Math.random() * 4, this.mostra = 1, this.posa = null, this.nPosa = "colo", this.kPosa = this.tPosa = 0, this.inclina = [0, 0], this.pisca = 2, this.vestir(t.visual), this.vive(0);
  }
  vestir(e) {
    let t = this.cor, o = (n) => e[n] || {}, r = /* @__PURE__ */ new Set();
    t.energia.value.set(o("gBrasa").cor || e.energia), t.padrao.value = o("gPelo").op ? 9 + gy.findIndex(([n]) => n === o("gPelo").op) : 0, t.tinta2.value.set(o("gMancha").cor || sZ[o("gPelo").op] || "#d8cdb8"), this.pinta(o("gPelo").cor || e.pele);
    for (let n in Zv) {
      o(n).op && this.enfeita(n, o(n).op);
      for (let s of this.pecas[n]?.[o(n).op]?.info.tapa || []) r.add(s);
    }
    for (let [n, s] of Object.entries(this.fixas)) for (let i of s) i.visible = n in a9 ? !e[n] || e[n].op === a9[n][0] : !r.has(n);
    this.fogos.forEach((n, s) => {
      n.malha.visible = !r.has(["dorso", "dorso", "topete"][s]);
    });
    for (let [n, s] of Object.entries(this.pecas)) for (let [i, c] of Object.entries(s)) {
      c.mostra = o(n).op === i;
      for (let l of c.nos) l.visible = c.mostra;
      if (c.mostra) for (let [l, { mat: A }] of Object.entries(c.zonas)) A.color.set(_v(c.def, l, { ...e, energia: o("gBrasa").cor || e.energia }, o(n).cor)), l === "energia" && A.color.lerp(oZ, 0.16);
    }
  }
  pinta(e) {
    if (e) for (let t of this.mats) {
      let o = t.color.set(e), r = 1 - dr(Math.max(o.r, o.g, o.b) * 2.5, 0, 1);
      o.r *= 1 - 0.42 * r, o.g *= 1 - 0.2 * r;
    }
  }
  poe(e, t, o = this.dir) {
    this.posa = null, this.kPosa = 0, this.inclina = [0, 0], this.pos.set(e, 0, t), this.dir = o, this.alvo = this.salto = null, this.vel = 0;
    for (let r of this.fios) for (let n of r.l) n.livre = true;
  }
  ir(e, t, o = 1.3, { dir: r = null, ao: n = null, perto: s = 0.06, furtivo: i = 0 } = {}) {
    this.alvo = { x: e, z: t, v: o, dir: r, ao: n, perto: s, furtivo: i }, this.gesto && !this.gesto.fixo && (this.gesto = null);
  }
  para(e = null) {
    this.alvo = null, e !== null && (this.virar = e);
  }
  pula(e, t, { alto: o = 0.6, dur: r = 0.5, ate: n = 0, ao: s = null, agacha: i = 0.12 } = {}) {
    this.alvo = null, this.gesto = null, this.salto = { x0: this.pos.x, z0: this.pos.z, y0: this.pos.y, x: e, z: t, ate: n, alto: o, dur: r, t: -i, agacha: i, ao: s }, Math.hypot(e - this.pos.x, t - this.pos.z) > 0.1 && (this.virar = Math.atan2(e - this.pos.x, t - this.pos.z));
  }
  faz(e, t = 1) {
    let o = uz[e];
    o && (this.gesto = { ...o, nome: e, t: 0, ritmo: t });
  }
  get parado() {
    return !this.alvo && !this.salto && this.vel < 0.05;
  }
  onde(e, t = Cr()) {
    return this.o[e].getWorldPosition(t);
  }
  vive(e) {
    let t = Math.min(e, 0.05);
    this.t += t;
    let o = 0, r = this.salto, n = this.alvo, s = (D, w) => {
      let C = Math.atan2(Math.sin(D - this.dir), Math.cos(D - this.dir)), z = dr(C, -w * t, w * t);
      return this.dir += z, Math.abs(C - z) < 0.02;
    }, i = this.dir;
    if (r) {
      r.t += t, this.virar != null && s(this.virar, 16) && (this.virar = null);
      let D = dr(r.t / r.dur, 0, 1);
      r.t > 0 && (this.pos.x = xp(r.x0, r.x, D), this.pos.z = xp(r.z0, r.z, D), this.pos.y = xp(r.y0, r.ate, D) + (r.alto - Math.max(0, r.ate - r.y0)) * 4 * D * (1 - D)), r.t >= r.dur && (this.salto = null, this.pos.y = r.ate, this.assenta = 0.16, r.ao?.(this));
    } else if (n) {
      let D = n.x - this.pos.x, w = n.z - this.pos.z, C = Math.hypot(D, w);
      if (C < n.perto) this.alvo = null, n.dir !== null && (this.virar = n.dir), n.ao?.(this);
      else {
        let z = Math.atan2(D, w);
        s(z, n.v > 2.6 ? 13 : 7);
        let P = Math.cos(z - this.dir);
        o = Math.min(n.v, 0.5 + C * 4.5) * dr(P * 1.4 - 0.2, 0.12, 1), this.furtivo = n.furtivo;
      }
    } else this.virar != null && s(this.virar, 6) && (this.virar = null);
    this.corre ? this.vel = this.corre : this.vel += (o - this.vel) * Math.min(1, t * 9), !r && !this.corre && this.vel > 0.01 && (this.pos.x += Math.sin(this.dir) * this.vel * t, this.pos.z += Math.cos(this.dir) * this.vel * t), this.raiz.rotation.set(this.inclina[0], this.dir, this.inclina[1], "YXZ");
    let c = t > 0 ? (this.dir - i) / t : 0;
    this.vira += (dr(c, -9, 9) - this.vira) * Math.min(1, t * 10);
    let l = this.vel / rz, A = En(this.vel, 1.9, 2.9), p = this.gesto, u = !r && this.vel < 0.08 && !n;
    this.tQuieto = u && !(p && !p.senta) ? (this.tQuieto || 0) + t : 0;
    let d = r || !u || p && !p.senta || this.empe || this.posa || Math.abs(this.vira) > 1.5 || this.tQuieto < 0.35 && this.pe > 0.5 ? 1 : 0;
    this.pe += (d - this.pe) * Math.min(1, t * (d ? 11 : 5.5));
    let f = xp(dr(l * 0.2, 0.08, 0.34), dr(0.3 + l * 0.035, 0.3, 0.62), A), x = xp(0.62, 0.33, A), M = l > 0.05 ? Math.max(xp(0.34, 0.27, A), f / x / l) : 1;
    this.vel > 0.03 && !r && (this.fase = e9(this.fase + t / M));
    let R = En(this.vel, 0.03, 0.4), _ = mf(sz, mf(Mp, mf(iz(this.fase, f, this.furtivo || 0), cZ(this.fase, f), A), R), En(this.pe)), E = !r && R < 0.5 ? dr(Math.abs(this.vira) / 3, 0, 1) : 0;
    if (E > 0.02) {
      let D = iz(this.t * 2.4, 0.09);
      _ = mf(_, D, E * (1 - R));
    }
    if (this.assenta > 0) {
      this.assenta -= t;
      let D = Math.sin(dr(this.assenta / 0.16, 0, 1) * Math.PI);
      _ = cn(_, { q: [0, -0.07 * D, 0], t: [5 * D, 0, 0], n: [6 * D, 0, 0] });
    }
    if (r) {
      let D = dr(r.t / r.dur, 0, 1), w = Math.atan2((r.ate - r.y0) / r.dur + (r.alto - Math.max(0, r.ate - r.y0)) * 4 * (1 - 2 * D) / r.dur, Math.hypot(r.x - r.x0, r.z - r.z0) / r.dur + 0.4) / gf;
      _ = r.t < 0 ? cn(Mp, { q: [0, -0.1 * En(1 + r.t / r.agacha), -0.03], qr: [-4, 0, 0], n: [12, 0, 0], c: [4, 0, 0], o: [24, 24], r: 0.4 }) : mf(Mp, lZ(D, w), En(D, 0, 0.1));
    }
    {
      let D = (!r || this.vaiPara) && this.posa;
      D && D !== this.nPosa && (this.nPosa = D, this.tPosa = 0), D ? this.tPosa += t : this.kPosa < 0.02 && (this.tPosa = 0), this.kPosa += ((D ? 1 : 0) - this.kPosa) * Math.min(1, t * (D ? 8 : 12)), this.kPosa > 0.01 && (_ = mf(_, uZ[this.nPosa](_, this.tPosa, this), En(this.kPosa)));
    }
    if (p) {
      p.t += t * p.ritmo;
      let D = p.t / p.dur;
      D >= 1 ? this.gesto = null : _ = p.f(D, p.t, _);
    }
    if(this.modo==="colhe"&&this.arco){
      let h=dr(this.arco.t/.16,0,1),j=dr((this.arco.t-.16)/this.arco.dura,0,1);
      if(h<1)_=mf(_,lZ(h,15-30*h),Math.sin(h*Math.PI));
      else _=mf(_,cZ((2*j+.06)%1,.55),Math.sin(Math.PI*j)**.5);
    }
    this.respira += t * (0.32 + 0.9 * En(this.vel, 0.5, 4));
    let g = ln(this.respira), m = 1 - En(this.pe);
    if (_ = cn(_, { q: [0, 2e-3 * g, 0], t: [-0.9 * g * m, 0, 0], n: [0.7 * g, 0, 0] }), this.tique -= t, this.tique < 0 && (this.tique = 1.1 + Math.random() * 3, this.orelha = Math.random() < 0.6 ? [26, 0] : [0, 26]), this.orelha = this.orelha.map((D) => D * Math.exp(-7 * t)), _ = cn(_, { o: this.orelha }), this.pisca -= t, this.pisca < 0.16) {
      let D = Math.sin(dr(this.pisca / 0.16, 0, 1) * Math.PI);
      _ = jy(_, { z: _.z.map((w) => Math.max(w, D)) }), this.pisca <= 0 && (this.pisca = 2.2 + Math.random() * 3.5);
    }
    let b = 0, h = 0;
    if (this.olho) {
      let D = this.onde("Cabeca", Cr()), w = (this.olho.isVector3 ? this.olho : this.olho()).clone().sub(D), C = Math.atan2(w.x, w.z) - this.dir;
      b = Math.atan2(Math.sin(C), Math.cos(C)) / gf, h = -Math.atan2(w.y, Math.hypot(w.x, w.z)) / gf, Math.abs(b) > 125 && (b = h = 0), b = dr(b, -74, 74), h = dr(h, -38, 30);
    }
    let v = Math.min(1, t * 6), S = (p ? 0.35 : 1) * (r ? 0.4 : 1) * (1 - 0.7 * A);
    this.olha[0] += (b * S - this.olha[0]) * v, this.olha[1] += (h * S - this.olha[1]) * v;
    let [L, T] = this.olha;
    _ = cn(_, { t: [0, L * 0.14, 0], n: [T * 0.3, L * 0.3, 0], c: [T, L, 0] }), _ = cn(_, { l: [0, dr(this.vira * 5, -16, 16) * En(this.pe), 0], t: [0, dr(this.vira * 5, -16, 16) * En(this.pe), 0] }), this.p = _, this.resolve(_, t);
    let q = this.cor.chama.value;
    this.calor += ((this.forca || 0) * 0.5 + _.a + 0.5 * A - this.calor) * Math.min(1, t * 5), q.x += t * (0.85 + 0.5 * this.calor), q.y = this.calor * 1.3, this.cor.pressao.value = dr((this.forca || 0) * 0.9 + _.a * 0.5, 0, 1);
    for (let D of this.fogos) D.forca.value = (0.75 + 0.5 * this.calor) * this.chamaDe;
    for (let D of this.fios) D.passo(t, this.t, dr(this.vel / 4, 0, 1), 0, t9);
  }
  resolve(e, t) {
    let { Rw: o, Pw: r, P0: n, d0: s } = this, i = (R, _) => {
      let E = this.pai[R];
      o[R].copy(_), E ? r[R].copy(s[R]).applyQuaternion(o[E]).add(r[E]) : r[R].copy(n[R]);
    }, c = Y2(), l = (R, _) => i(R, o[this.pai[R]].clone().multiply(ff(_)));
    i("Raiz", nZ), i("Quadril", ff(e.qr)), r.Quadril.set(n.Quadril.x + e.q[0], n.Quadril.y + e.q[1], n.Quadril.z + e.q[2]), l("Assento", [0, 0, 0]), r.Assento.addScaledVector(this.recolhe.set(0, 0.07, 8e-3).applyQuaternion(o.Quadril), e.s), l("Lombo", e.l), l("Peito", e.t), l("Pescoco", e.n), i("Cabeca", ff(e.c)), l("Maxilar", [e.m, 0, 0]), i("Sino", o.Pescoco), i("Ponta", o.Pescoco);
    for (let [R, _, E] of [["Left", 0, 1], ["Right", 1, -1]]) l(R + "Orelha", [-e.o[_] * 0.55, -E * e.o[_] * 0.35, -E * e.o[_] * 0.3]);
    for (let R of ["Left", "Right"]) l(R + "Palpebra", [0, 0, 0]), l(R + "Canto", [0, 0, 0]);
    for (let [R, _, E] of [["Left", "E", 1], ["Right", "D", -1]]) {
      {
        let g = R + "Braco", m = R + "Antebraco", b = R + "Mao", h = e["f" + _];
        i(g, o.Peito);
        let v = Cr(h[0], h[1], h[2]), [S, L] = this.dois(r[g], v, s[m].length(), s[b].length(), Cr(0, -0.15, -1));
        i(g, Jv(s[m], S.clone().sub(r[g]))), i(m, Jv(s[b], L.clone().sub(S))), i(b, ff([h[3], 0, 0]));
      }
      {
        let g = R + "Coxa", m = R + "Canela", b = R + "Pe", h = R + "Dedos", v = e["h" + _];
        i(g, o.Quadril);
        let S = ff([v[3], 0, 0]), L = Cr(v[0], v[1], v[2]).sub(s[h].clone().applyQuaternion(S)), [T, q] = this.dois(r[g], L, s[m].length(), s[b].length(), Cr(0, 0.1, 1));
        i(g, Jv(s[m], T.clone().sub(r[g]))), i(m, Jv(s[b], q.clone().sub(T))), i(b, S), i(h, ff([Math.min(0, v[1] < 0.04 ? 0 : v[3] * 0.4), 0, 0]));
      }
    }
    this.lateral += this.vLat * t, this.vLat += ((-this.vira * 0.16 - this.lateral) * 60 - this.vLat * 7) * t;
    let A = dr(e.r, 0, 1), p = [[-0.5, -0.02, -1], [-0.62, 0.32, -0.8], [-0.55, 1, -0.25], [-0.2, 0.95, 0.3], [-0.05, 0.86, 0.45], [0.05, 1, 0.12]], u = [[0, 0.1, -1], [0, 0.06, -1], [0, 0.08, -1], [0, 0.16, -1], [0, 0.26, -1], [0, 0.4, -1]], d = [[-0.2, -0.2, -1], [-0.2, -0.75, -0.7], [-0.1, -1, -0.2], [0, -0.9, 0.35], [0, -0.35, 0.9], [0, 0.5, 0.8]], f = En(this.vel, 2, 3.4);
    nz.forEach((R, _) => {
      let E = _ < 5 ? s[nz[_ + 1]] : Cr(0.03, 0.1, 0.05), g = Cr(...p[_]).lerp(Cr(...u[_]), f).lerp(Cr(...d[_]), dr(e.rb, 0, 1)).normalize(), m = this.t, b = 0.05 + 0.055 * _, h = ln(m * 0.42 - _ * 0.11) * b * e.rs * (0.6 + 0.6 * A) + this.lateral * (0.3 + _ * 0.22) + ln(m * 0.9 - _ * 0.16) * 0.02 * _, v = ln(m * 0.31 + 0.3 - _ * 0.13) * b * 0.5 * A, S = c.setFromUnitVectors(E.clone().normalize(), g).clone(), L = Y2().slerpQuaternions(o.Quadril, S, A);
      if (A < 0.5) {
        let T = _ > 3 ? ln(m * 0.5 - _ * 0.14) * 0.09 * (_ - 2) * (1 - A) : 0;
        L.premultiply(Y2().setFromAxisAngle(Cr(0, 0, 1), T * (0.6 + e.rs)));
      }
      L.premultiply(Y2().setFromAxisAngle(Cr(0, 1, 0), h * A)).premultiply(Y2().setFromAxisAngle(t9, v)), i(R, L);
    });
    for (let R of this.ordem) {
      let _ = this.pai[R], E = this.o[R];
      R === "Sino" || R === "Ponta" || (_ ? E.quaternion.copy(o[_]).invert().multiply(o[R]) : E.quaternion.copy(o[R]), R === "Quadril" && E.position.copy(r[R]).sub(r.Raiz));
    }
    [["Left", 1], ["Right", -1]].forEach(([R, _], E) => {
      let g = 1 - dr(e.z[E], 0, 1), m = dr(e.b[E], 0, 1), b = R + "Palpebra", h = R + "Canto";
      this.o[b].position.copy(s[b]).add(Cr(0, 0.064 * g, -0.07 * En(g, 0.7, 1))), this.o[h].position.copy(s[h]).add(Cr(_ * 4e-3 * m, 0.026 * m, -8e-3 * m));
    }), this.o.Assento.position.copy(s.Assento).addScaledVector(this.recolhe.set(0, 0.07, 8e-3), e.s), this.raiz.updateMatrixWorld(true);
    let x = this.posa === "ombro" || this.vaiPara === "ombro" ? 1 : 0, M = this.posa && this.posa !== "perna" || this.vaiPara ? 1 : 0;
    this.ninho += (x - this.ninho) * Math.min(1, t * 7), this.ninho2 += (M - this.ninho2) * Math.min(1, t * 7);
    for (let R of this.vivos) R.peca.mostra && R.f(R.o, this.t, this, t, R);
  }
  dois(e, t, o, r, n) {
    let s = t.clone().sub(e), i = dr(s.length(), Math.abs(o - r) + 1e-3, o + r - 1e-4);
    s.normalize();
    let c = (o * o - r * r + i * i) / (2 * i), l = Math.sqrt(Math.max(0, o * o - c * c)), A = n.clone().addScaledVector(s, -n.dot(s)).normalize();
    return [e.clone().addScaledVector(s, c).addScaledVector(A, l), e.clone().addScaledVector(s, i)];
  }
};
Object.assign(g5.prototype, { enfeita: wl.prototype.enfeita, monta: wl.prototype.monta });
var bf = (a46 = 0, e = 0, t = 0) => new s0(a46, e, t), dZ = (a46) => bf(Math.sin(a46), 0, Math.cos(a46)), dz = (a46) => Math.min(1, Math.max(0, a46)), Ed = (a46) => (a46 = dz(a46), a46 * a46 * (3 - 2 * a46)), hZ = "#ff9a2a", fZ = (a46) => {
  let e = a46.visual.energia;
  if (e.toLowerCase() === hZ) return { fundo: "#d9430c", forte: "#ff7a1a", claro: "#ffc65a", luz: "#fff0d0" };
  let t = new W0(e), o = {};
  t.getHSL(o);
  let r = (n, s = o.s) => "#" + new W0().setHSL(o.h, s, n).getHexString();
  return { fundo: r(o.l * 0.62), forte: r(o.l * 0.92), claro: r(0.5 + o.l * 0.5 * 0.55), luz: r(0.93) };
};
function hz({ fx: a46, som: e, jogo: t, treme: o, para: r }) {
  a46.impactoDoCodigo = (d, f, x, M) => {
    if (a46.centelhas(d, x ? 16 : 8, [M[2], M[1], "#d5d9e0"], { f: x ? 10 : 8, t: 0.12, dir: f, d: 0.36, g: 9, alonga: 1.7 }), x) for (let R = 0; R < 3; R++) {
      let _ = f.clone().multiplyScalar(0.7).add(bf().randomDirection()).normalize();
      a46.raio(d, d.clone().addScaledVector(_, 0.6 + 0.4 * Math.random()), { cores: [M[0], M[1]], miolo: M[2], larg: 0.06, dur: 0.16 });
    }
  };
  let n = (d, f) => d.osso(f, bf()), s = (d, f) => n(d, "LeftForeArm").lerp(n(d, "LeftHand"), f), i = (d) => n(d, "LeftArm").addScaledVector(bf(Math.cos(d.raiz.rotation.y), 0, -Math.sin(d.raiz.rotation.y)), 0.13), c = (d) => n(d, "LeftHand").add(s(d, 1).sub(s(d, 0.7))), l = /* @__PURE__ */ new WeakMap(), A = (d) => {
    let f = d.visual.energia, x = l.get(d);
    return x?.e !== f && l.set(d, x = { e: f, t: fZ(d) }), x;
  }, p = (d, f) => {
    let x = A(d).t, M = s(d, Math.random());
    a46.centelhas(M, 1 + Math.round(2 * f), [x.luz, x.claro, x.forte], { f: 2.2 + 3 * f, t: 0.06, d: 0.26, g: 7, alonga: 1.4, raio: 0.06 });
  };
  function u(d, f) {
    if (/^habilidade/.test(d.acao || "")) return;
    let x = d.nat.sincronia, M = d.b, R = A(M), _ = d.sinc;
    if (d.sinc = Math.min(x.max, _ + 1), d.tSinc = x.dura, d.tEsperaH = Math.max(0, d.tEsperaH - x.corta), M.acender(R.t.forte, 0.45 + 0.2 * d.sinc, d.sinc >= x.max && _ < x.max), M.carga = Math.max(M.carga, 0.35 + 0.2 * d.sinc), f?.ferro) {
      let E = c(M);
      a46.centelhas(E, f.forte ? 12 : 7, [R.t.luz, R.t.claro, "#c9ccd2"], { f: f.forte ? 9 : 7, t: 0.1, dir: dZ(d.dir).setY(0.3), d: 0.3, g: 10, alonga: 1.6, raio: 0.06 });
    }
    if (d.sinc > _ && (e("nucleo_liga", d, { tom: 0.92 + 0.07 * d.sinc, forca: d.sinc >= x.max ? 0.9 : 0.5 }), a46.centelhas(i(M), 4, [R.t.luz, R.t.claro], { f: 3, t: 0.06, d: 0.3, g: 6, raio: 0.06 })), d.sinc >= x.max && _ < x.max) {
      let E = i(M);
      a46.clarao(E, R.t.forte, 0.55);
      for (let g = 0; g < 4; g++) p(M, 1);
    }
  }
  return { acertou: u, inicios: { transforma(d) {
    let f = d.b, x = A(f);
    e("nucleo_carga", d), d.depois(4, () => {
      if (d.acao !== "habilidade" || d.travado) return;
      let M = i(f);
      e("nucleo_liga", d), f.acender(x.t.forte, 1.1, true), f.carga = 0.7, a46.clarao(M, x.t.forte, 0.5), a46.centelhas(M, 8, [x.t.luz, x.t.claro, x.t.forte], { f: 4, t: 0.08, d: 0.35, g: 6, raio: 0.08 });
    });
  }, codigo(d) {
    let f = A(d.b), x = d.dirDash.clone().negate();
    a46.poeira(d.p, 7, 3), a46.centelhas(s(d.b, 0.6), 8, [f.t.luz, f.t.claro, f.t.forte], { f: 5, t: 0.09, d: 0.3, g: 4, dir: x, alonga: 2, raio: 0.1 }), d.b.acender(f.t.forte, 0.7);
  } }, passos: { codigo(d, f) {
    let x = A(d.b);
    d.noChao && f < 0.75 && (a46.poeira(d.p, 1, 1.2), Math.random() < 0.7 && a46.estilhaca(s(d.b, 0.8), 1, [x.t.claro, x.t.forte], { f: 1.2, g: 0, t: 0.09, d: 0.22, dir: d.dirDash.clone().negate(), alonga: 3, raio: 0.05 })), f > 0.12 && d.marcos < 1 && (d.marcos = 1, a46.fantasma(d.b, ["#241c1a", x.t.forte], 0.2, 0.42));
  } }, agarrao(d, f, x, M, { vez: R, solta: _, A: E, f: g, perto: m }) {
    let b = d.b, h = A(b), v = b.acoes.arremessar.solta, [S] = b.acoes.arremessar.acerto, L = Ed((x - 0.03) / 0.12), T = Ed((x - 0.28) / (S - 0.28)), q = Ed((x - v + 0.07) / 0.12);
    if (f.p.copy(d.p).addScaledVector(g, m - 0.1 * L - 0.14 * T + 0.1 * Ed((x - S) / 0.1)), f.p.y = 0, f.dir = Math.atan2(-g.x, -g.z), f.b.raiz.rotation.y = f.dir, b.segura = { em: { Left: ["RightArm", 0.96 * Ed(x / 0.05) * (1 - q), 0.02, 0.05, 0.05], Right: ["LeftForeArm", 0.95 * Ed(x / 0.06) * (1 - Ed((x - S - 0.03) / 0.08)), 0, 0, 0.02] } }, R(0.05, 1) && (e("servo", d), e("agarrar", d), b.acender(h.t.forte, 0.9), a46.centelhas(n(b, "LeftHand"), 6, [h.t.luz, h.t.claro], { f: 3, t: 0.07, d: 0.3, g: 8, raio: 0.06 })), R(S, 2)) {
      let D = n(b, "LeftLeg").addScaledVector(g, 0.08);
      e("forte", f), a46.impacto(D, g, true, d.nat.estilo), a46.poeira(f.p, 6, 2.2), f.perde(E * 0.45), f.b.fazer("presoBate"), f.b.brilho = 1, r(6), o(0.12), t.abalado = f;
    }
    R(v, 3) && (_(), b.carga = 0.8, f.ferir(E * 0.55, g, false, f.p.clone().add(bf(0, 1.35, 0)).addScaledVector(g, -0.4), false, { hs: 4, empurra: 2.4, resto: 22, mais: 14, alvo: "peito", arco: 1, membro: "Left" }), u(d, null));
  }, passo(d, f) {
    let x = d.b, M = d.golpe, R = d.nat.sincronia;
    if (d.sinc && (d.tSinc -= f) <= 0 && (d.sinc = 0, a46.centelhas(i(x), 3, ["#6b625c", A(x).t.fundo], { f: 1.2, t: 0.05, d: 0.35, g: 5 })), d.acao === "habilidade" && M?.treme) {
      let _ = x.tAcao, E = dz((_ - 0.06) / (M.acerto[0] - 0.06));
      if (_ > 0.06 && _ < M.acerto[0] && (x.carga = Math.max(x.carga, 0.4 + 1.1 * E), Math.random() < (0.3 + 0.6 * E) * f * 60 && p(x, E), d.tAviso = (d.tAviso || 0) - f, d.tAviso <= 0 && _ > 0.1)) {
        d.tAviso = 0.045;
        let g = A(x), m = n(x, "LeftForeArm"), b = c(x), h = () => bf(Math.random() - 0.5, Math.random() - 0.3, Math.random() - 0.5).multiplyScalar(0.24);
        a46.raio(m.add(h()), b.add(h()), { cores: [g.t.forte, g.t.claro], miolo: g.t.luz, larg: 0.035 + 0.03 * E, dur: 0.07, torto: 0.3, ramos: 1 });
      }
    } else d.sinc >= R.max && x.raiz.visible && Math.random() < 5 * f && p(x, 0.2);
  } };
}
var Co = { claro: "#fff0a8", sol: "#ffc53a", fogo: "#ff7a1e", magma: "#e8380c", cinza: "#3a3230", fuligem: "#1d1815" }, fz = ["#3b3432", "#2a2524", "#4c4341"], mZ = [["#fff3b8", 0], ["#ffcf45", 0.18], ["#ff8a1f", 0.42], ["#e8430f", 0.68], ["#7a1d0c", 0.86], ["#2a1512", 1]], gZ = ({ r: a46, g: e, b: t }) => {
  let o = Math.min(a46, e, t), r = Math.max(a46, e, t);
  return new W0(...[a46, e, t].map((n) => Math.max(n, 4e-3) ** (1.2 - 0.6 * (0.95 + 0.75 * ((n - o) / Math.max(r - o, 1e-3)) ** 0.3))));
}, gz = (a46) => {
  let e = gZ(a46);
  return new Nt().set(1, a46.r, e.r, 1, a46.g, e.g, 1, a46.b, e.b);
}, bZ = gz(new W0(Co.fogo)).invert(), vZ = "#ff9a2a", ky = new W0(), Xy = /* @__PURE__ */ new Map();
function Xs(a46) {
  let e = (a46 || Co.fogo).toLowerCase().replace(vZ, Co.fogo);
  if (Xy.has(e)) return Xy.get(e);
  let t = new W0(e);
  for (let u of "rgb") t[u] = Math.max(t[u], 4e-3);
  let o = e === Co.fogo, r = o ? new Nt() : gz(t).multiply(bZ), n = /* @__PURE__ */ new Map(), s = (u) => {
    if (o) return u;
    let d = new s0(u.r, u.g, u.b).applyMatrix3(r);
    return u.setRGB(...d.toArray().map((f) => Math.min(1, Math.max(0, f))));
  }, i = (u) => {
    if (o) return u;
    let d = n.get(u);
    return d || n.set(u, d = "#" + s(ky.set(u)).getHexString()), d;
  }, c = Math.max(t.r, t.g, t.b), l = t.b / c, A = fz.map((u) => {
    let d = ky.set(u).toArray(), f = (d[0] + d[1] + d[2]) / 3;
    return "#" + ky.setRGB(...t.toArray().map((x, M) => d[M] + ([1, 2, 5][M] * f * (0.5 + 0.7 * x / c) - d[M]) * l)).getHexString();
  }), p = { id: e, tom: r, q: i, fumo: o ? fz : A, vida: mZ.map(([u, d]) => [s(new W0(u)), d]), ...Object.fromEntries(Object.entries(Co).map(([u, d]) => [u, i(d)])) };
  return Xy.set(e, p), p;
}
var mz = (a46) => !!(a46?.nat.calor || a46?.nat.pavor || a46?.nat.brasaLatente || a46?.nat.sincronia || a46?.nat.blindagem || a46?.nat.fase), o9 = (a46) => mz(a46) ? a46 : mz(a46?.rival) ? a46.rival : null;
var Ri = (a46 = 0, e = 0, t = 0) => new s0(a46, e, t), v5 = (a46) => Ri(Math.sin(a46), 0, Math.cos(a46)), s9 = (a46) => Math.min(1, Math.max(0, a46)), $s = (a46) => (a46 = s9(a46), a46 * a46 * (3 - 2 * a46)), xZ = ["#8f8a88", "#a9a4a0", "#77726f"], MZ = 0.55, RZ = 0.9, SZ = 0.45, Td = 1, r9 = 2, n9 = 3, yZ = 5, LZ = [, "gelo_surge", "colosso_surge", "fase_surge","explosao","estala"], bz = [, "gelo_racha", "colosso_cresce", "fase_some","nucleo_liga","nucleo_liga"], i9 = class {
  constructor(e, t, o, r, det, pol, n, s) {
    let { fx: i } = s;
    Object.assign(this, { lut: e, b: t, gigante: o, vulto: r, C: n, ...s }), this.outros = [o, r,det,pol], this.corpos = [t, t, o, r,det,pol], this.guardas = [i.defesa(t, "ferro"), i.defesa(t, "geada"), i.defesa(o, "muro"), i.defesa(r, "vulto"),i.defesa(det,"ferro"),i.defesa(pol,"muro")];
    let c = i.sombra(t);
    this.sombras = [c,c,i.sombra(o),i.sombra(r),i.sombra(det),i.sombra(pol)];
    for (let l of this.outros) {
      for (let A of ["position", "rotation", "quaternion"]) Object.defineProperty(l.raiz, A, { value: t.raiz[A], configurable: true, enumerable: true });
      l.raiz.visible = false;
    }
    this.ultima = Td, this.zera();
  }
  zera() {
    this.trioQueue=[],this.azul=false,this.trioTime=0,this.crush=0,this.fire=null,this.relogio = 0, this.toques = 0, this.tToque = -9, this.t = this.dura = this.extra = this.tTroca = this.quer = 0, this.muda = this.trilha = this.passa = null, this.tSome = this.tFase = 0;
  }
  limpa() {
    let e = this.lut, t = e.codigo === this ? this.forma : 0;
    this.zera();
    for (let o of [this.b, ...this.outros]) o.medida(1);
    return t && e.assume(0, true), t;
  }
  esconde() {
    for (let e of this.guardas) e.passo(false, 1);
    for (let e of this.sombras) e(false);
    for (let e of this.outros) e.raiz.visible = false;
  }
  encarna(e, t) {
    let o = this.lut, r = this.corpos[e], n = o.b;
    if (this.guardas.forEach((s, i) => i !== e && s.passo(false, 1)), o.protege = this.guardas[e], o.sombra = this.sombras[e], r !== n) {
      r !== this.b && r.visual.energia !== this.b.visual.energia && r.vestir({ ...r.visual, energia: this.b.visual.energia }), r.zera(), r.luta = n.luta, r.pesoLuta = n.pesoLuta, r.raiz.visible = n.raiz.visible, n.raiz.visible = false;
      for (let s of this.sombras) s !== o.sombra && s(false);
      o.b = r; r.atleta=o;
    }
    r === this.b && r.empunhar(e, t);
  }
  get forma() {
    return this.lut.postura || 0;
  }
  get cores() {
    let e = Xs(this.b.roupa.energia).q;
    return ["#fff0d0", "#ffc65a", "#ff7a1a"].map(e);
  }
  toque() {
    this.toques = this.relogio - this.tToque < MZ ? this.toques + 1 : 1, this.tToque = this.relogio;
  }
  habilidade() {
    if (this.muda) return false;
    if (!(!this.forma || this.toques < 2 || this.relogio - this.tToque > RZ)) return this.podeVoltar ? (this.volte(true), true) : false;
  }
  agarrar() {
    let e = this.lut;
    if (e.defende || this.relogio - this.tToque < SZ) {
      if (this.muda) return false;
      if (!this.forma) {
        this.quer = this.seguinte(this.ultima);
        let t = e.habilidade();
        return t === true ? this.toques = 0 : this.quer = 0, t;
      }
      return this.podeVoltar ? this.tTroca > 0 ? null : (this.mude(this.seguinte(this.forma)), true) : false;
    }
  }
  seguinte(e) {
    return e % yZ + 1;
  }
  vaPara(e) {
    let t = this.lut;
    if (this.muda || this.forma === e) return false;
    if (this.forma) return !this.podeVoltar || this.tTroca > 0 ? false : (this.mude(e), true);
    this.quer = e;
    let o = t.habilidade() === true;
    return o || (this.quer = 0), o;
  }
  aquece(e, t, o) {
    if (!this.quente) {
      this.quente = true;
      for (let { raiz: r } of this.outros) {
        let n = r.visible;
        r.visible = true, e.compile(r, t, o), r.traverse((s) => {
          for (let i of [s.material].flat()) if (i) for (let c of Object.values(i)) c?.isTexture && e.initTexture(c);
        }), r.visible = n;
      }
    }
  }
  get podeVoltar() {
    let e = this.lut;
    return this.forma > 0 && !this.muda && e.solto && e.noChao && !e.pego;
  }
  vire() {
    let e = this.lut, t = this.C, o = this.quer || this.ultima;
    this.quer = 0, this.extra = e.sinc >= e.nat.sincronia.max ? t.cheio : 0, this.muda = { de: 0, para: o, t: 0, dur: t.blend }, e.sinc = e.tSinc = 0, this.som(bz[o], e), e.aoVirar?.();
  }
  mude(e) {
    let t = this.lut;
    this.toques = 0, this.tToque = -9, this.tTroca = this.C.espera, this.muda = { de: this.forma, para: e, t: 0, dur: this.C.troca, resta: this.t / this.dura }, t.pedido = null, t.defende = false, t.tVia = 0, t.b.fazer("desliga"), this.som(bz[e], t);
  }
  volte(e) {
    let t = this.lut;
    this.toques = 0, this.muda = { de: this.forma, para: 0, t: 0, dur: this.C.volta, pedido: e }, t.pedido = null, t.defende = false, t.tVia = 0, t.b.fazer("desliga"), this.som("nucleo_liga", t);
  }
  troca() {
    let e = this.lut, t = this.muda, { fx: o, C: r } = this, n = t.para, s = /^(habilidade|desliga)/.test(e.acao || "");
    t.trocou = true, t.de && this.desfaz(t.de), e.assume(n);
    let i = e.b;
    if (n) {
      let c = r.formas[n], l = c.dura + this.extra, A = n === Td;
      s && i.fazer("surge"), this.ultima = n, this.dura = l, this.t = t.de ? Math.max(1.5, l * t.resta) : l, e.tEsperaH = 0.25, e.invuln = Math.max(e.invuln, 0.12), A ? o.surgeOZero(i, c.raio) : n === r9 ? o.surgeOColosso(i, c.raio) : n>=4?codigoFx.burst(this):o.surgeOEspectro(i, c.raio), this.som(LZ[n], e), this.para(6.6), this.treme(n === r9 ? 0.3 : 0.2), i.brilho = 1, i.corBrilho = new W0(A ? "#c9effb" : this.cores[0]), this.jogo.abalado = null, this.onda(c);
    } else this.t = 0, e.tEsperaH = t.pedido ? r.recarga.pedido : r.recarga.tempo, i.acender(this.cores[2], 1.3, true), i.carga = 0.9;
    e.aoTrocar?.(n);
  }
  desfaz(e) {
    let { fx: t, lut: o } = this;
    e>=4 ? codigoFx.burst(this) : e === Td ? (t.desfazOZero(this.b, this.cores), this.som("gelo_quebra", o, { forca: 0.7 })) : e === r9 ? (t.desfazOColosso(this.gigante, this.cores), this.som("colosso_apaga", o)) : (t.desfazOEspectro(this.vulto, this.cores), this.som("fase_apaga", o));
  }
  onda(e) {
    let t = this.lut, o = t.rival;
    if (!o || o.fora || o.morto || o.invuln > 0 || t.distancia() > e.raio + t.folga) return;
    let r = o.p.clone().sub(t.p).setY(0).normalize();
    o.emp.addScaledVector(r, e.empurra), this.forma === Td && this.esfria(o);
  }
  esfria(e) {
    let t = this.C.frio;
    e.morto || (e.frio = Math.min(t.max, e.frio + 1), e.tFrio = t.dura, e.b.acender("#8fd8f5", 0.35 + 0.3 * e.frio), this.fx.nevoaFria(e.p.clone().setY(e.p.y + 1), Ri(0, 1, 0), 2, { f: 0.5, r: 0.16, raio: 0.4 }), e.frio >= t.max && this.som("gelo_estala", e, { forca: 0.7 }));
  }
  acertou(e) {
    if(this.forma>=4)return codigoFx.hit(this,e);if (this.forma !== Td) return;
    let t = this.lut.rival, o = this.C.frio;
    !t || t.morto || (t.frio >= o.max && e.forte && t.noChao && !t.voa && !(t.tDegelo > 0) ? t.congela(o.congela) : this.esfria(t));
  }
  lanca(e) {
    let t = this.lut, o = this.C.lanca, r = t.rival, n = v5(t.dir), s = t.p.clone().addScaledVector(n, 0.95).setY(0.36), i = (e.dur - e.acerto[0]) * 60, c = t.b.tAcao;
    this.som("gelo_lanca", t), this.treme(0.16), t.emp.addScaledVector(n, 3.2);
    let l = this.fx.lancaDeGelo(s, n, o.alcance, o.veloc, (A) => {
      if (!r || r.fora || r.morto) return false;
      let p = r.p.x - A.x, u = r.p.z - A.z;
      return Math.hypot(p, u) > r.nat.raio + 0.2 || r.p.y > 1.1 ? false : r.invuln > 0 ? (r.tEsquiva > 0 && r.escapou(), false) : (r.ferir(e.dano, n, true, A.clone().setY(r.p.y + 0.5), false, { ...e, resto: Math.max(8, i - (t.b.tAcao - c) * 60), alvo: "perna", estilo: "geada" }) === "acertou" && (t.conectou(e), r.frio = Math.max(r.frio, 2)), this.som("gelo_quebra", r), true);
    });
    this.trilha = this.fx.trilhaDeGelo(s, n, o.alcance, l, o.dura);
  }
  naTrilha(e) {
    let t = this.trilha;
    if (!t?.vale || e.y > 0.3) return false;
    let o = e.x - t.de.x, r = e.z - t.de.z, n = o * t.f.x + r * t.f.z;
    return n > -0.3 && n < t.L + 0.2 && Math.abs(o * t.f.z - r * t.f.x) < this.C.lanca.larga;
  }
  agarrao(e, t, o, { vez: r, solta: n, A: s, G: i, f: c, perto: l }) {
    let A = this.lut, p = this.b, u = p.acoes.arremessar, d = u.solta, f = $s((t - 0.18) / 0.4), x = $s((t - 0.7) / (d - 0.7)), M = Ri(c.z, 0, -c.x);
    e.p.copy(A.p).addScaledVector(c, l - 0.1 * $s(t / 0.16) + 0.12 * x).addScaledVector(M, 0.1 * x).setY(0.1 * Math.sin(Math.PI * x)), e.dir = Math.atan2(-c.x, -c.z) + 0.7 * x, e.b.raiz.rotation.y = e.dir, p.segura = { em: { Left: ["RightForeArm", 0.95 * $s(t / 0.05) * (1 - $s((t - d + 0.05) / 0.08)), 0, -0.02, 0], Right: ["LeftArm", 0.95 * $s(t / 0.06) * (1 - $s((t - d) / 0.08)), 0, 0.04, 0.02] } }, r(0.05, 1) && (this.som("servo", A), this.som("agarrar", A)), r(0.16, 2) && (i.gelo = 0, this.fx.geloNoBraco(e, () => A.pego || i.gelo < 1.2 ? i.gelo : -1), this.som("gelo_estala", A)), i.gelo !== void 0 && (i.gelo = f, t < d && (e.b.medo = Math.max(e.b.medo || 0, 0.7 * f), e.b.acender("#8fd8f5", 0.7 * f))), r(0.5, 3) && (this.esfria(e), e.perde(s * 0.3), e.b.fazer("presoBate"), this.som("gelo_estala", A, { tom: 1.08 })), r(0.72, 4) && (this.som("chute", A), this.fx.poeira(e.p, 8, 3), this.fx.riscoNoGelo(A.p.clone().addScaledVector(c, 0.6), M, 1.6)), r(d, 5) && (i.gelo = 2, n(), e.ferir(s * 0.7, c, true, e.p.clone().setY(0.5), false, { hs: 7, empurra: 1.5, derruba: true, alvo: "perna", estilo: "geada", final: true }) === "acertou" && (e.acao === "tombo" && e.b.deita(), this.fx.pancada(e.p.clone(), 1.5, "geada"), this.treme(0.2), e.morto || e.congela(this.C.frio.chao, true)));
  }
  sismo(e) {
    let t = this.lut, o = this.C.sismo, r = t.rival, n = t.b.osso("LeftHand", Ri()).setY(0), s = (e.dur - e.acerto[0]) * 60;
    this.som("sismo", t), this.treme(0.3), this.para(4), this.fx.impactoSismico(n, o.raio, o.veloc, (i) => {
      if (!r || r.fora || r.morto) return true;
      let c = r.p.clone().sub(n).setY(0), l = c.length();
      return l - r.nat.raio > i ? false : r.p.y > 0.5 || l - r.nat.raio > o.raio ? i >= o.raio : r.invuln > 0 ? (r.tEsquiva > 0 && r.escapou(), true) : (l < 0.05 && c.copy(v5(t.dir)), r.ferir(e.dano, c.normalize(), true, r.p.clone().setY(r.p.y + 0.4), false, { ...e, resto: Math.max(8, s - i / o.veloc * 60), alvo: "perna", estilo: "titan" }) === "acertou" && t.conectou(e), true);
    });
  }
  prensa(e, t, o, { vez: r, solta: n, A: s, G: i, f: c, perto: l }) {
    let A = this.lut, p = A.b, u = p.acoes.arremessar.solta, d = p.osso("LeftHand", Ri()), f = $s((t - 0.5) / 0.16), x = s9((t - (u - 0.13)) / 0.13);
    e.dir = Math.atan2(-c.x, -c.z), e.b.raiz.rotation.y = e.dir, r(0.02, 1) && (this.som("servo", A), this.som("agarrar", A), i.muro = this.muro() - Math.hypot(A.p.x + c.x, A.p.z + c.z) < 3.4);
    let M = e.b.osso("ContatoPescoco", Ri()).sub(e.p), R = Ri().copy(A.p).addScaledVector(c, l), _ = d.clone().sub(M).addScaledVector(c, 0.16).setY(Math.max(0, d.y - M.y - 0.04));
    if (R.lerp(_, $s((t - 0.03) / 0.16)), r(0.24, 2) && (e.b.medo = 1, this.som("servo", A, { tom: 0.9 })), r(0.46, 3) && (e.b.fazer("carregado"), A.fala("forte")), f > 0) {
      let g = p.osso("RightHand", Ri()).add(d).multiplyScalar(0.5), m = e.b.osso("Hips", Ri()).sub(e.p);
      R.lerp(g.sub(m).setY(g.y + 0.22 * e.b.nLargo), f);
    }
    let E = Ri().copy(A.p).addScaledVector(c, 1.7 + A.folga * 0.4).setY(0);
    if (x > 0 && (i.de ??= e.p.clone(), i.muro ? R.copy(i.de).addScaledVector(c, 2 * x).setY(i.de.y * (1 - 0.58 * x * x)) : R.lerpVectors(i.de, E, x).setY(i.de.y * (1 - x * x))), t < u && e.p.copy(R), r(u, 4)) {
      let g = e.p.y;
      n(), this.som("pisao", A), i.muro ? (e.p.y = Math.max(0.9, g), e.noChao = false, this.fx.poeira(A.p, 14, 4), this.treme(0.2), e.ferir(s * 0.8, c, true, e.p.clone().setY(e.p.y + 0.8), false, { hs: 6, lanca: 3.4, empurra: 23, parede: true, final: true, estilo: "titan" })) : (e.p.copy(E), e.prende(), e.ferir(s, c, true, e.p.clone().setY(0.45), false, { hs: 9, derruba: true, final: true, estilo: "titan" }), e.acao === "tombo" && e.b.deita(), e.emp.multiplyScalar(0.5), this.fx.pancada(e.p, 2.2, "titan"), this.fx.cratera(e.p, 1.7, this.cores[1]), this.treme(0.3));
    }
  }
  get foraDeFase() {
    return this.forma === n9 && (this.lut.tDash > 0 || !!this.passa);
  }
  some(e) {
    let t = this.lut;
    this.tSome = e, t.b.raiz.visible = false, this.fx.someNaFase(t.b);
  }
  vazou() {
    let e = this.lut, t = e.rival, o = this.C.fase;
    this.forma !== n9 || !t || t.fora || t.morto || (t.tVazio = o.vazio, this.fx.vazou(e.b, t.b), this.som("fase_vazia", e));
  }
  travessia(e) {
    let t = this.lut, o = this.C.travessia, r = t.rival, n = v5(t.dir), s = t.p.clone().setY(0), i = r && !r.fora && !r.morto, c = i ? Math.min(o.alcance, Math.max(o.minimo, t.distancia() + o.passa + t.folga)) : o.alcance, l = s.clone().addScaledVector(n, c), A = this.muro() - 0.5, p = Math.hypot(l.x, l.z);
    p > A && l.multiplyScalar(A / p), this.passa = { t: 0, de: s, ate: l, f: n, g: e, resta: (e.dur - e.acerto[0]) * 60, cortou: false }, t.v.set(0, 0, 0), t.emp.set(0, 0, 0), t.invuln = Math.max(t.invuln, o.tempo + 0.1), this.some(o.tempo), this.som("travessia", t), this.para(2), this.fx.fendaNoAr(s, l, o.tempo, o.espera), t.depois((o.tempo + o.espera) * 60, () => this.estoura(this.C.travessia, e, s, l));
  }
  passoTravessia(e) {
    let t = this.lut, o = this.passa, r = this.C.travessia, n = t.rival;
    if (t.morto) {
      this.passa = null;
      return;
    }
    o.t += e;
    let s = s9(o.t / r.tempo), i = o.de.distanceTo(o.ate), c = t.p.clone().lerpVectors(o.de, o.ate, s);
    if (t.p.x = c.x, t.p.z = c.z, t.v.set(0, 0, 0), t.emp.set(0, 0, 0), !o.cortou && n && !n.fora && !n.morto && this.naFenda(n, o.de, o.ate, 0.35) && n.p.clone().sub(o.de).dot(o.f) < i * s + 0.4 && (o.cortou = true, n.invuln > 0 ? n.tEsquiva > 0 && n.escapou() : n.ferir(o.g.dano * r.corte, o.f, false, n.p.clone().setY(n.p.y + 1.35), false, { ...o.g, hs: 5, derruba: false, lanca: 0, quebra: false, empurra: 0.8, resto: r.trava, mais: 0, estilo: "fase", alvo: "peito" }) === "acertou" && (t.conectou(o.g), o.pegou = true, this.som("fase_corte", t))), s >= 1) {
      this.pegou = o.pegou, this.passa = null, this.tFase = 0.25;
      let l = n && !n.fora ? n.p.clone().sub(t.p) : o.f.clone().negate();
      t.dir = Math.atan2(l.x, l.z), t.b.raiz.rotation.y = t.dir, t.b.raiz.updateMatrixWorld(true), this.fx.voltaDaFase(t.b), this.som("fase_volta", t);
    }
  }
  naFenda(e, t, o, r) {
    let n = o.clone().sub(t), s = n.length() || 1, i = e.p.clone().sub(t).setY(0), c = i.dot(n.divideScalar(s));
    return c > -0.3 && c < s + 0.3 && i.addScaledVector(n, -c).length() < e.nat.raio + r && e.p.y < 1.9;
  }
  estoura(e, t, o, r) {
    let n = this.lut, s = n.rival;
    if (this.som("fenda_estoura", n), this.treme(0.28), !s || s.fora || s.morto || !this.naFenda(s, o, r, e.larga)) return;
    if (s.invuln > 0) {
      s.tEsquiva > 0 && s.escapou();
      return;
    }
    let i = r.clone().sub(o).normalize(), c = s.p.clone().sub(o).setY(0);
    c.addScaledVector(i, -c.dot(i)), c.length() < 0.15 && c.copy(s.p).sub(n.p).setY(0), s.ferir(t.dano * (1 - e.corte), c.normalize(), true, s.p.clone().setY(s.p.y + 1.1), false, { ...t, junto: this.pegou, resto: 22, estilo: "fase", alvo: "peito", final: true }) === "acertou" && (n.conectou(t), this.para(6)), this.pegou = false;
  }
  dreno(e, t, o, { vez: r, solta: n, A: s, G: i, f: c, perto: l }) {
    let A = this.lut, p = A.b, u = this.C.dreno, d = p.acoes.arremessar.solta, f = $s((t - 0.1) / 0.2), x = v5(i.dir);
    if (e.dir = i.dir + Math.PI, e.b.raiz.rotation.y = e.dir, r(0.02, 1) && (this.som("fase_some", A), i.eu = A.p.clone(), i.ele = e.p.clone()), r(0.1, 2) && (this.some(0.2), this.fx.atravessa(e.b, x), e.b.brilho = 0.6, e.b.corBrilho = new W0(this.cores[1])), f > 0 && f < 1 && A.p.copy(i.eu).lerp(i.ele.clone().addScaledVector(x, l), f).setY(0), f >= 0.5 && (A.dir = i.dir + Math.PI, p.raiz.rotation.y = A.dir), r(0.3, 3) && (this.fx.voltaDaFase(p), this.som("agarrar", A), e.dir = i.dir + Math.PI), t < 0.3) return;
    let M = v5(A.dir);
    e.p.copy(A.p).addScaledVector(M, l).setY(0.05 * $s((t - 0.34) / 0.12) * (1 - $s((t - d + 0.06) / 0.06)));
    let R = 0.95 * $s((t - 0.3) / 0.07) * (1 - $s((t - d) / 0.08));
    p.segura = R > 0 ? { em: { Left: ["Spine2", R, 0, 0.02, -0.16], Right: ["LeftArm", R, 0, 0.05, -0.04] } } : null, r(0.38, 4) && (this.som("fase_crava", A), this.fx.drenoFantasma(e.b, p, () => A.pego && this.forma === n9), this.treme(0.13), e.b.fazer("presoBate"));
    for (let _ = 0; _ < 4; _++) if (r(0.44 + _ * 0.13, 5 + _)) {
      let E = s * u.suga / 4;
      e.perde(E, false), A.cura(E * u.cura), this.som("dreno", A, { tom: 1 + 0.04 * _ }), e.b.medo = 1, e.b.acender(this.cores[1], 0.7), p.acender(this.cores[2], 0.9), p.carga = 1;
    }
    r(d, 9) && (n(), e.ferir(s * (1 - u.suga), M, true, e.p.clone().setY(1.4), false, { hs: 7, derruba: false, tonteia: u.zonzo, empurra: 5, alvo: "peito", estilo: "fase", final: true }) === "acertou" && this.fx.pancada(e.p.clone().setY(1.2), 1.3, "fase"), this.treme(0.16), this.som("fase_corte", A));
  }
  passo(e) {
    if (!e) return;
    codigoFx.step(this,e);this.relogio += e, this.tTroca = Math.max(0, this.tTroca - e);
    let t = this.lut, o = this.muda, r = this.C.altura;
    if (o) {
      o.t += e;
      let c = s9(o.t / o.dur), l = r[o.de] + (r[o.para] - r[o.de]) * $s(c);
      !o.trocou && c >= 0.5 && this.troca(), t.b.medida(l / (t.b === this.b ? r[0] : r[this.corpos.indexOf(t.b)])), c >= 1 && (this.muda = null);
    }
    this.tFase = Math.max(0, this.tFase - e), this.passa && this.passoTravessia(e), this.tSome > 0 && (this.tSome -= e) <= 0 ? t.b.raiz.visible = true : this.forma && !t.guiado && (this.t = Math.max(0, this.t - e), (!this.t || t.rival?.morto) && this.podeVoltar && !t.defende && this.volte(false));
    let n = t.b;
    if (!this.forma || !n.raiz.visible || t.morto) return;
    let s = Math.hypot(t.v.x, t.v.z), i = this.t < 2 ? 0.45 + 0.55 * Math.abs(Math.sin(this.t * 9)) : 1;
    if(this.forma>=4)return;this.forma === Td ? this.fx.respiraFrio(n, e, (0.7 + 0.12 * s) * i) : this.forma === n9 ? this.fx.respiraFumaca(n, e, (0.8 + 0.16 * s) * i, t.golpe && t.acao !== "defesa" ? 1.6 : 1) : Math.random() < e * (0.7 + 0.5 * s) && this.fx.vapor(n.osso("LeftArm", Ri()).add(Ri(0, 0.34, 0)), Ri(0, 1, 0), 2, { f: 1.1, r: 0.05, d: 0.5, raio: 0.1, cor: xZ }), this.t < 2 && Math.random() < e * 7 && this.fx.centelhas(n.osso("LeftHand", Ri()), 2, this.cores, { f: 2.4, t: 0.06, d: 0.3, g: 6, raio: 0.08 });
  }
  cargas() {
    if (this.forma > Td) return [3, this.t / this.dura, this.forma === r9 ? !!this.lut.blindado : this.foraDeFase];
    let e = this.lut.rival?.frio || 0;
    return [e, this.dura ? this.t / this.dura : 0, e >= this.C.frio.max];
  }
};
