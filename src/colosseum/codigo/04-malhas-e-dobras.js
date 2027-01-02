function VK(a46, e, t) {
  let o = e.attributes, r = new Hr();
  if (o.POSITION !== void 0) {
    let i = t.json.accessors[o.POSITION], c = i.min, l = i.max;
    if (c !== void 0 && l !== void 0) {
      if (r.set(new s0(c[0], c[1], c[2]), new s0(l[0], l[1], l[2])), i.normalized) {
        let A = ty(Yh[i.componentType]);
        r.min.multiplyScalar(A), r.max.multiplyScalar(A);
      }
    } else {
      console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");
      return;
    }
  } else return;
  let n = e.targets;
  if (n !== void 0) {
    let i = new s0(), c = new s0();
    for (let l = 0, A = n.length; l < A; l++) {
      let p = n[l];
      if (p.POSITION !== void 0) {
        let u = t.json.accessors[p.POSITION], d = u.min, f = u.max;
        if (d !== void 0 && f !== void 0) {
          if (c.setX(Math.max(Math.abs(d[0]), Math.abs(f[0]))), c.setY(Math.max(Math.abs(d[1]), Math.abs(f[1]))), c.setZ(Math.max(Math.abs(d[2]), Math.abs(f[2]))), u.normalized) {
            let x = ty(Yh[u.componentType]);
            c.multiplyScalar(x);
          }
          i.max(c);
        } else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");
      }
    }
    r.expandByVector(i);
  }
  a46.boundingBox = r;
  let s = new _r();
  r.getCenter(s.center), s.radius = r.min.distanceTo(r.max) / 2, a46.boundingSphere = s;
}
function XC(a46, e, t) {
  let o = e.attributes, r = [];
  function n(s, i) {
    return t.getDependency("accessor", s).then(function(c) {
      a46.setAttribute(i, c);
    });
  }
  for (let s in o) {
    let i = ey[s] || s.toLowerCase();
    i in a46.attributes || r.push(n(o[s], i));
  }
  if (e.indices !== void 0 && !a46.index) {
    let s = t.getDependency("accessor", e.indices).then(function(i) {
      a46.setIndex(i);
    });
    r.push(s);
  }
  return La.workingColorSpace !== Ms && "COLOR_0" in o && console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${La.workingColorSpace}" not supported.`), Ll(a46, e), VK(a46, e, t), Promise.all(r).then(function() {
    return e.targets !== void 0 ? PK(a46, e.targets, t) : a46;
  });
}
var H0 = Math.PI, q0 = new s0(1, 0, 0), j = new s0(0, 1, 0), _0 = new s0(0, 0, 1), y = (a46 = 0, e = 0, t = 0) => new s0(a46, e, t), e0 = (a46, e, t) => y(a46, e, t).normalize(), O = (a46, e, t) => a46.clone().addScaledVector(e, t), Be = (a46, e, t, o) => Array.from({ length: a46 }, (r, n) => o(e + (t - e) * (a46 === 1 ? 0.5 : n / (a46 - 1)), n)), $0 = (a46) => {
  a46(1, "Left"), a46(-1, "Right");
}, xa = (a46) => {
  let e = a46 * 7919 + 13;
  return () => (e = e * 16807 % 2147483647) / 2147483647;
};
function Xt(a46, e = Math.abs(a46.y) > 0.9 * a46.length() ? _0 : j) {
  let t = a46.clone().normalize(), o = e.clone().addScaledVector(t, -e.dot(t)).normalize();
  return [o, t.clone().cross(o), t];
}
var KC = (a46, e, t, o) => (a46.userData.veio = { o: e, d: t.clone().normalize(), e: o }, a46), UK = new Re();
function b0(a46, e, t, o = 6, r = 0) {
  let n = e.clone().normalize();
  return KC(new td(t.map(([s, i]) => new Ve(Math.max(s, 1e-4), i)), o).rotateY(r).applyQuaternion(UK.setFromUnitVectors(j, n)).translate(a46.x, a46.y, a46.z), a46, n);
}
var ct = (a46, e, t, o = t, r = 6) => {
  let n = e.clone().sub(a46), s = n.length();
  return b0(a46, n, [[0, 0], [t, 0], [o, s], [0, s]], r);
}, Bo = (a46, e, t, o, r = 5) => b0(a46, e, [[0, 0], [o, 0], [0, t]], r), xo = (a46, e, t, o, r = 5) => b0(a46, e, [[0, 0], [o * 0.72, 0], [o, t * 0.62], [o * 0.5, t * 0.86], [0, t]], r), pt = (a46, e, t = 0) => new vo(e, t).translate(a46.x, a46.y, a46.z), Tr = (a46, e, t, o, r, n, s = 8e-3) => u0(a46, e, t, [[-o / 2, -r / 2], [o / 2, -r / 2], [o / 2, r / 2], [-o / 2, r / 2]], n, s);
function Na(a46, e, t = 1, o = 1) {
  let r = new vo(1, 1), n = r.attributes.position, s = xa(t), i = /* @__PURE__ */ new Map();
  for (let c = 0; c < n.count; c++) {
    let l = [n.getX(c), n.getY(c), n.getZ(c)].map((p) => Math.round(p * 50)).join();
    i.has(l) || i.set(l, 0.8 + s() * 0.32);
    let A = i.get(l) * e;
    n.setXYZ(c, n.getX(c) * A + a46.x, n.getY(c) * A * o + a46.y, n.getZ(c) * A + a46.z);
  }
  return r;
}
function u0(a46, e, t, o, r = 0.03, n = 8e-3) {
  let s = e.clone().cross(t).normalize(), i = e.clone().normalize(), c = s.clone().cross(i), l = new xn(o.map(([p, u]) => new Ve(p, u))), A = new P2(l, { depth: r, bevelEnabled: n > 0, bevelThickness: n, bevelSize: n, bevelSegments: 1, steps: 1 }).translate(0, 0, -r / 2);
  return KC(A.applyMatrix4(new qe().makeBasis(i, c, s).setPosition(a46)), a46, c, i);
}
function $t(a46, e, t, o = 0.02) {
  let r = [], n = [], s = (u, d) => a46(u / e, d / t), i = (u, d) => {
    let f = s(Math.min(e, u + 1), d).sub(s(Math.max(0, u - 1), d)), x = s(u, Math.min(t, d + 1)).sub(s(u, Math.max(0, d - 1)));
    return f.cross(x).normalize();
  };
  for (let u of [0, 1]) for (let d = 0; d <= t; d++) for (let f = 0; f <= e; f++) r.push(...s(f, d).addScaledVector(i(f, d), u ? -o : 0));
  let c = (e + 1) * (t + 1), l = (u, d, f) => f * c + d * (e + 1) + u;
  for (let u = 0; u < t; u++) for (let d = 0; d < e; d++) n.push(l(d, u, 0), l(d + 1, u, 0), l(d + 1, u + 1, 0), l(d, u, 0), l(d + 1, u + 1, 0), l(d, u + 1, 0)), n.push(l(d, u, 1), l(d + 1, u + 1, 1), l(d + 1, u, 1), l(d, u, 1), l(d, u + 1, 1), l(d + 1, u + 1, 1));
  let A = (u) => {
    for (let d = 1; d < u.length; d++) {
      let [f, x] = u[d - 1], [M, R] = u[d];
      n.push(l(M, R, 0), l(f, x, 0), l(f, x, 1), l(M, R, 0), l(f, x, 1), l(M, R, 1));
    }
  };
  A([...Array(e + 1).keys()].map((u) => [u, 0])), A([...Array(t + 1).keys()].map((u) => [e, u])), A([...Array(e + 1).keys()].map((u) => [e - u, t])), A([...Array(t + 1).keys()].map((u) => [0, t - u]));
  let p = new ue();
  return p.setAttribute("position", new Z0(r, 3)), p.setIndex(n), p;
}
function B0(a46, e, { n: t = 5, fecha: o = false, liso: r = 0, achata: n = 1 } = {}) {
  if (r) {
    let x = new rn(a46, o), M = (a46.length - (o ? 0 : 1)) * r;
    a46 = Array.from({ length: M + (o ? 0 : 1) }, (R, _) => x.getPoint(_ / M));
  }
  let s = a46.length, i = typeof e == "function" ? e : (x) => {
    if (!Array.isArray(e)) return e;
    let M = x * (e.length - 1), R = Math.min(e.length - 2, Math.floor(M));
    return e[R] + (e[R + 1] - e[R]) * (M - R);
  }, c = [], l = null, A = 0;
  for (let x = 0; x <= s - (o ? 0 : 1); x++) {
    let M = a46[x % s], R = a46[o ? (x - 1 + s) % s : Math.max(0, x - 1)], _ = a46[o ? (x + 1) % s : Math.min(s - 1, x + 1)], E = _.clone().sub(R).normalize();
    x && (A += M.distanceTo(a46[x - 1])), l = (l || Xt(E)[0]).clone().addScaledVector(E, -(l || Xt(E)[0]).dot(E)).normalize();
    let g = E.clone().cross(l), m = Math.max(15e-4, i(x / (s - (o ? 0 : 1))));
    c.push(Array.from({ length: t }, (b, h) => {
      let v = h / t * H0 * 2, S = Math.cos(v) * m, L = Math.sin(v) * m * n;
      return [O(O(M, l, S), g, L), [A, S, L, 0]];
    }));
  }
  let p = [], u = [], d = (...x) => x.forEach(([M, R]) => {
    p.push(M.x, M.y, M.z), u.push(...R);
  });
  for (let x = 1; x < c.length; x++) for (let M = 0; M < t; M++) {
    let R = c[x - 1][M], _ = c[x - 1][(M + 1) % t], E = c[x][(M + 1) % t], g = c[x][M];
    d(R, _, E, R, E, g);
  }
  if (!o) for (let [x, M, R] of [[c[0], true, a46[0]], [c.at(-1), false, a46[s - 1]]]) {
    let _ = [R, [x[0][1][0], 0, 0, 0]];
    for (let E = 0; E < t; E++) {
      let g = (E + 1) % t;
      M ? d(_, x[g], x[E]) : d(_, x[E], x[g]);
    }
  }
  let f = new ue();
  return f.setAttribute("position", new Z0(p, 3)), f.setAttribute("_veio", new Z0(u, 4)), f;
}
var yv = (a46) => {
  let e = new ue();
  return e.setAttribute("position", new Z0(a46, 3)), e;
}, Ze = (a46, e, t, o, r = 6, n = 4) => {
  let [s, i] = Xt(e);
  return B0(Array.from({ length: r }, (c, l) => {
    let A = (l + 0.5) / r * H0 * 2;
    return O(O(a46, s, Math.cos(A) * t), i, Math.sin(A) * t);
  }), o, { n, fecha: true });
};
function tt(a46, e, t, o) {
  let r = a46.length, n = a46.map((A) => A.clone().sub(e).addScaledVector(t, -A.clone().sub(e).dot(t)).normalize()), s = [], i = o.length, c = (A, p) => O(O(a46[A % r], t, o[p][0]), n[A % r], o[p][1]);
  for (let A = 0; A < r; A++) for (let p = 0; p < i; p++) {
    let u = (p + 1) % i, d = c(A, p), f = c(A + 1, p), x = c(A + 1, u), M = c(A, u);
    s.push(...d, ...f, ...x, ...d, ...x, ...M);
  }
  let l = new ue();
  return l.setAttribute("position", new Z0(s, 3)), l;
}
var dd = (a46, e, t, o, r = 9) => {
  let n = e.clone().normalize(), s = b0(a46, n, [[0, 0], [o * 0.94, 0], [o, t * 0.06], [o * 0.98, t * 0.94], [o * 0.92, t], [0, t]], r);
  return s.userData.veio.centro = true, s;
}, QC = (a46, e) => [[-e, 0], [e, 0], [e * 1.1, a46 * 0.72], [0, a46], [-e * 0.55, a46 * 0.8]], G3 = (a46, e) => [[-e * 0.18, 0], [e * 0.18, 0], [e * 0.9, a46 * 0.26], [e, a46 * 0.48], [e * 0.62, a46 * 0.78], [0, a46], [-e * 0.62, a46 * 0.78], [-e, a46 * 0.48], [-e * 0.9, a46 * 0.26]], qr = (a46, e) => [[-e * 0.4, 0], [e * 0.4, 0], [e, a46 * 0.34], [e * 0.7, a46 * 0.72], [0, a46], [-e * 0.7, a46 * 0.72], [-e, a46 * 0.34]], Nr = (a46, e = 6, t = 0.5) => Array.from({ length: e * 2 }, (o, r) => {
  let n = r / e * H0 + H0 / 2, s = r % 2 ? a46 * t : a46;
  return [Math.cos(n) * s, Math.sin(n) * s];
}), Dt = (a46, e = 6) => Array.from({ length: e }, (t, o) => [Math.cos(o / e * 2 * H0 + H0 / 6) * a46, Math.sin(o / e * 2 * H0 + H0 / 6) * a46]), Lv = (a46, e, t, o, r = 8, n = 0.03) => u0(a46, e, t, Array.from({ length: r * 4 }, (s, i) => {
  let c = (i + 0.5) / (r * 4) * H0 * 2, l = i % 4 < 2 ? o : o * 0.78;
  return [Math.cos(c) * l, Math.sin(c) * l];
}), n, 5e-3);
function oy(a46, e, t, o) {
  let r = [];
  for (let n of [1, -1]) for (let s of t) {
    let i = s.split(" ").map((c) => {
      let l = e[c];
      if (!l) throw new Error("ponto " + c);
      return y(a46 + n * l.x, l.y, l.z);
    });
    for (let c of i.length > 3 ? [[0, 1, 2], [0, 2, 3]] : [[0, 1, 2]]) {
      let [l, A, p] = c.map((f) => i[f].clone()), u = l.clone().add(A).add(p).divideScalar(3), d = A.clone().sub(l).cross(p.clone().sub(l));
      r.push(d.dot(u.clone().sub(o(u))) < 0 ? [l, p, A] : [l, A, p]);
    }
  }
  return { tris: r, casca: (n = 0.02) => HK(r, n) };
}
var Sv = (a46) => [a46.x, a46.y, a46.z].map((e) => Math.round(e * 2e3)).join();
function HK(a46, e) {
  let t = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), r = [];
  for (let [c, l, A] of a46) {
    let p = l.clone().sub(c).cross(A.clone().sub(c)).normalize();
    for (let u of [c, l, A]) {
      let d = Sv(u);
      (t.get(d) || t.set(d, y()).get(d)).add(p);
    }
  }
  let n = (c) => O(c, t.get(Sv(c)).clone().normalize(), -e), s = (...c) => c.forEach((l) => r.push(l.x, l.y, l.z));
  for (let [c, l, A] of a46) {
    s(c, l, A, n(c), n(A), n(l));
    for (let [p, u] of [[c, l], [l, A], [A, c]]) {
      let d = Sv(p), f = Sv(u);
      o.has(f + "|" + d) ? o.delete(f + "|" + d) : o.set(d + "|" + f, [p, u]);
    }
  }
  for (let [c, l] of o.values()) s(l, c, n(c), l, n(c), n(l));
  let i = new ue();
  return i.setAttribute("position", new Z0(r, 3)), i;
}
var Qh = (a46) => {
  let e = new ue();
  return e.setAttribute("position", new Z0(a46.flat().flatMap((t) => [t.x, t.y, t.z]), 3)), e;
};
function _l(a46, e, t, o, r, n = 35e-4, s = false) {
  let i = t.clone().normalize(), c = o.clone().addScaledVector(i, -o.dot(i)).normalize(), l = i.clone().cross(c), A = [], p = (M) => {
    let R = M.x - e.x, _ = M.y - e.y, E = M.z - e.z;
    return [R * c.x + _ * c.y + E * c.z, R * l.x + _ * l.y + E * l.z];
  }, u = 1e9, d = -1e9, f = 1e9, x = -1e9;
  for (let [M, R] of r) u = Math.min(u, M), d = Math.max(d, M), f = Math.min(f, R), x = Math.max(x, R);
  for (let [M, R, _] of a46) {
    let E = p(M), g = p(R), m = p(_);
    if (Math.max(E[0], g[0], m[0]) < u || Math.min(E[0], g[0], m[0]) > d || Math.max(E[1], g[1], m[1]) < f || Math.min(E[1], g[1], m[1]) > x) continue;
    let b = R.clone().sub(M).cross(_.clone().sub(M)).normalize();
    if (b.dot(i) < 0.12) continue;
    let h = [E, g, m], v = r;
    for (let C = 0; C < 3 && v.length; C++) {
      let [z, P] = h[C], [F, U] = h[(C + 1) % 3], I = ([V, G]) => (F - z) * (G - P) - (U - P) * (V - z), B = [];
      v.forEach((V, G) => {
        let H = v[(G + 1) % v.length], N = I(V), k = I(H);
        if (N >= 0 && B.push(V), N >= 0 != k >= 0) {
          let K = N / (N - k);
          B.push([V[0] + (H[0] - V[0]) * K, V[1] + (H[1] - V[1]) * K]);
        }
      }), v = B;
    }
    if (v = v.filter((C, z) => Math.hypot(C[0] - v[(z + 1) % v.length][0], C[1] - v[(z + 1) % v.length][1]) > 1e-4), v.length < 3) continue;
    let S = 0;
    if (v.forEach((C, z) => {
      let P = v[(z + 1) % v.length];
      S += C[0] * P[1] - P[0] * C[1];
    }), Math.abs(S) < 4e-6) continue;
    S < 0 && v.reverse();
    let L = ([C, z], P) => {
      let F = e.clone().addScaledVector(c, C).addScaledVector(l, z), U = M.clone().sub(F).dot(b) / i.dot(b);
      return F.addScaledVector(i, U).addScaledVector(b, P);
    }, T = [], q = (...C) => C.forEach((z) => T.push(z.x, z.y, z.z));
    for (let [C, z, P] of hi.triangulateShape(v.map(([F, U]) => new Ve(F, U)), [])) (v[z][0] - v[C][0]) * (v[P][1] - v[C][1]) < (v[z][1] - v[C][1]) * (v[P][0] - v[C][0]) && ([z, P] = [P, z]), q(L(v[C], n), L(v[z], n), L(v[P], n)), s || q(L(v[C], -4e-3), L(v[P], -4e-3), L(v[z], -4e-3));
    let D = (C, z) => s && h.some(([P, F], U) => {
      let [I, B] = h[(U + 1) % 3], V = Math.hypot(I - P, B - F) || 1;
      return [C, z].every((G) => Math.abs((I - P) * (G[1] - F) - (B - F) * (G[0] - P)) < V * 2e-5);
    });
    v.forEach((C, z) => {
      let P = v[(z + 1) % v.length];
      s !== "tinta" && !D(C, P) && q(L(C, n), L(C, -4e-3), L(P, -4e-3), L(C, n), L(P, -4e-3), L(P, n));
    });
    let w = new ue();
    w.setAttribute("position", new Z0(T, 3)), w.userData.folha = true, A.push(w);
  }
  return A;
}
function cp(a46, e) {
  let t = a46.length, o = (s) => s < 0.5 ? e[0] + (e[1] - e[0]) * s * 2 : e[1] + (e[2] - e[1]) * (s * 2 - 1), r = [], n = [];
  return a46.forEach((s, i) => {
    let c = a46[Math.max(0, i - 1)], l = a46[Math.min(t - 1, i + 1)], A = l[0] - c[0], p = l[1] - c[1], u = Math.hypot(A, p) || 1, d = o(i / (t - 1)) / 2;
    r.push([s[0] - p / u * d, s[1] + A / u * d]), n.unshift([s[0] + p / u * d, s[1] - A / u * d]);
  }), [...r, ...n];
}
var Ls = (a46, e, t, o, r, n = 8e-3) => {
  let s = e.clone().normalize(), i = s.clone().cross(t).normalize();
  return u0(a46, i, s, G3(o, r * 1.06), n + 5e-3, 0);
};
function Ca(a46, e, t, o, r, n = 0) {
  let s = (c) => O(a46.clone().lerp(e, c), j, -n * 4 * c * (1 - c)), i = [];
  for (let c = 0; c < t; c++) {
    let l = s((c + 0.5) / t), A = s((c + 1) / t).sub(s(c / t)), p = A.length(), [u, d, f] = Xt(A), x = c % 2 ? u : d;
    i.push(B0([[-0.62, 0], [-0.4, 0.5], [0.4, 0.5], [0.62, 0], [0.4, -0.5], [-0.4, -0.5]].map(([M, R]) => O(O(l, f, M * p * 1.15), x, R * o * 2)), r, { n: 4, fecha: true }));
  }
  return i;
}
var Ta = (a46, e, t = {}) => B0(a46, e, { n: 6, liso: 3, ...t });
function Mo(a46, e, t, o, { fecha: r = false, fora: n = null } = {}) {
  let s = new rn(a46, r), i = Math.max(2, Math.round(s.getLength() / e)), c = [];
  for (let l = 0; l < i; l++) {
    let A = (l + 0.5) / i, p = s.getPointAt(A), u = s.getTangentAt(A).normalize(), d = n ? n(p) : Xt(u)[0], f = d.clone().addScaledVector(u, -d.dot(u)).normalize(), x = u.clone().cross(f), M = l % 2 ? f : x;
    c.push(B0([[-0.66, 0], [-0.42, 0.5], [0.42, 0.5], [0.66, 0], [0.42, -0.5], [-0.42, -0.5]].map(([R, _]) => O(O(p, u, R * e * 1.12), M, _ * t * 2)), o, { n: 4, fecha: true }));
  }
  return c;
}
function H2(a46, e, t, o, r, n = 0.05, s = 1, i = 0.014) {
  let c = xa(s), l = () => 0.1 + c() * 0.24, A = o / 2, p = r / 2, u = Math.min(o, r), d = [];
  for (let [f, x] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    let M = l() * u, R = l() * u, _ = [f * A, x * (p - R)], E = [f * (A - M), x * p];
    d.push(...f * x > 0 ? [E, _].reverse() : [E, _]);
  }
  return u0(a46, e, t, d.map(([f, x]) => [f, x]).sort((f, x) => Math.atan2(f[1] / p, f[0] / A) - Math.atan2(x[1] / p, x[0] / A)), n, i);
}
var YC = [[[0, -1, 0, 1], [0, 1, 0.7, 0.4], [0, 0.35, 0.7, -0.25]], [[-0.45, -1, -0.45, 1], [0.45, -1, 0.45, 1], [-0.45, 0.35, 0.45, -0.35]], [[0, -1, 0, 1], [0, 0.1, 0.65, 0.95], [0, 0.1, -0.65, 0.95]], [[0, -1, 0, 0.1], [0, 0.1, 0.55, 0.55], [0.55, 0.55, 0, 1], [0, 1, -0.55, 0.55], [-0.55, 0.55, 0, 0.1]], [[-0.4, -1, -0.4, 1], [-0.4, 0, 0.5, 0.9], [-0.4, 0, 0.5, -0.9]]], vi = (a46, e, t, o, r = 0, n = 0.12, s = 0.012) => YC[r % YC.length].map(([i, c, l, A]) => {
  let p = O(O(a46, e, (i + l) / 2 * o), t, (c + A) / 2 * o), u = y().addScaledVector(e, l - i).addScaledVector(t, A - c), d = u.length() * o / 2 + n * o * 0.5;
  return u.normalize(), u0(p, u.clone().cross(e.clone().cross(t)).normalize(), u, [[-n * o, -d], [n * o, -d], [n * o, d], [-n * o, d]], s, 0);
}), hd = (a46, e, t, o, r, n, s, i = "folha") => {
  let c = xa(s), [l, A] = Xt(t);
  for (let p = 0; p < o; p++) {
    let u = p / o * H0 * 2 + c(), d = t.clone().multiplyScalar(0.55 + c() * 0.5).addScaledVector(l, Math.cos(u)).addScaledVector(A, Math.sin(u)).normalize(), f = 0.8 + c() * 0.4;
    a46[i](Ls(e, d, t.clone().addScaledVector(d, -0.6), r * f, n * f));
  }
}, fd = (a46, e = 1, t = 0) => (o, r, n) => {
  let s = Math.min(1, n.vel / 5.5);
  o.rotation.set(t - s * 0.3 * e + Math.sin(r * (1.6 + s * 5) + a46) * (0.045 + s * 0.05) * e, 0, Math.sin(r * 1.25 + a46 * 1.7) * 0.05 * e);
};
function Ft(a46, e = 0, t = 0) {
  let o = y(t, 0, a46 || (t ? 0 : 1)).normalize(), r = o.clone().cross(j), n = (s, i, c, l, A) => {
    let p = Math.min(1, c.vel / 5.5), u = Math.max(0, (o.z < 0 ? 0.3 : 0) * p) + Math.sin(i * (2 + p * 6) + e) * (0.03 + p * 0.05), d = c.desvia(s, A, o, r, u);
    A.a = d > (A.a || 0) ? d : (A.a || 0) + (d - (A.a || 0)) * Math.min(1, l * 14), s.quaternion.setFromAxisAngle(r, A.a);
  };
  return n.cai = o, n;
}
var GK = { casca: "casca", cerne: "cerne", madeira: "madeira", segunda: "corpo", junta: "corpo", corpo: "corpo", preto: "couro" }, ny = { casca: "@rosto", cerne: "@junta", madeira: "@pele", corpo: "@pele", segunda: "@rosto", junta: "@junta", energia: "@energia", cristal: "@energia", lava: "@pele", metal: "#9aa2ad", folha: "#6f9a45", musgo: "#66883c", limo: "#6b8f3e", corda: "#c2a06a", pano: "#7a5a48", couro: "#5a3f30", osso: "#cfc3a2", papel: "#f1ece0", membrana: "#a9b36a", preto: "#17131f" }, WK = ["principal", ...Object.keys(ny)], NK = (a46) => ({ casca: "@rosto", cerne: "@junta" })[a46] || ny[a46] || "@pele", sy = (a46, e) => e === "principal" ? a46.de || "corpo" : GK[e] || e;
function _v(a46, e, t, o) {
  let r = e === "principal" ? o || a46.cor || NK(a46.de) : a46.cores?.[e] || ny[e];
  if (r[0] !== "@") return r;
  let [n, s] = r.slice(1).split(":"), i = t[n] || t.pele;
  return s ? "#" + i.slice(1).match(/../g).map((c) => Math.round(Math.min(255, parseInt(c, 16) * s)).toString(16).padStart(2, "0")).join("") : i;
}
function iy(a46, e, t) {
  let o = a46.geometry, r = o.attributes.position, n = e.bones.map((_) => _.name.replace(/^mixamorig:?/, "")), s = t.cx, i = t.r, c = {}, l = o.userData.dono, A = (_, E, g, m) => {
    let b = c[_] ??= [9, -9, 9, -9, 9, -9];
    b[0] = Math.min(b[0], E), b[1] = Math.max(b[1], E), b[2] = Math.min(b[2], g), b[3] = Math.max(b[3], g), b[4] = Math.min(b[4], m), b[5] = Math.max(b[5], m);
  };
  for (let _ = 0; _ < r.count; _++) {
    let E = n[l[_]], g = r.getX(_) - s, m = r.getY(_), b = r.getZ(_);
    E === "Head" && m > i.Head.y + 0.05 && A("cab", g, m, b), E === "Spine2" && Math.abs(g) < 0.1 && m < i.Neck.y - 0.02 && A("costas", g, m, b), E === "Hips" && Math.abs(g) < 0.12 && A("quadril", g, m, b), /^Left(Arm|Shoulder)$/.test(E) && Math.abs(g - (i.LeftArm.x - s)) < 0.07 && A("ombro", g, m, b), E === "LeftForeArm" && g > i.LeftHand.x - s - 0.2 && A("pulso", g, m, b);
  }
  let p = c.cab, u = c.costas, d = c.ombro || [0, 0, 0, i.LeftArm.y + 0.13, 0, 0], f = c.pulso || [0, 0, i.LeftHand.y - 0.08, i.LeftHand.y + 0.08, i.LeftHand.z - 0.08, i.LeftHand.z + 0.08], x = o.index, M = new Float32Array(x.count * 3), R = new Uint8Array(x.count / 3);
  for (let _ = 0; _ < x.count; _++) {
    let E = x.getX(_);
    M[_ * 3] = r.getX(E), M[_ * 3 + 1] = r.getY(E), M[_ * 3 + 2] = r.getZ(E), _ % 3 === 0 && (R[_ / 3] = l[E]);
  }
  return { cx: s, r: i, nomes: n, malha: a46, faces: M, dono: R, cab: { x: s, y: p[3], y0: i.Head.y, f: p[5], t: p[4], c: (p[4] + p[5]) / 2, w: Math.max(0.1, (p[1] - p[0]) / 2) }, costas: { x: s, y: (i.Spine2.y + i.Neck.y) / 2, z: u[4] }, quadril: { x: s, y: i.Hips.y, z: c.quadril?.[4] ?? -0.2 }, pescoco: i.Neck.z, ombro: { x: i.LeftArm.x - s + 0.02, y: Math.min(d[3], i.LeftArm.y + 0.17) - 0.02, z: i.LeftArm.z }, pulso: { x: i.LeftHand.x - s, y: (f[2] + f[3]) / 2, z: (f[4] + f[5]) / 2, r: Math.max(0.07, Math.min(Math.max(f[3] - f[2], f[5] - f[4]) / 2, 0.26)) }, escudo: t.escudoFace ? kK(t.escudoFace) : null, pernas: ["Left", "Right"].flatMap((_) => [["UpLeg", "Leg"], ["Leg", "Foot"]].map(([E, g]) => jK(_ + E, i[_ + E], i[_ + g], r, l, n))) };
}
var md = 7, _n = 12;
function jK(a46, e, t, o, r, n) {
  let s = t.clone().sub(e), i = s.length();
  s.divideScalar(i);
  let [c, l] = Xt(s, new s0(0, 0, 1)), A = new Float32Array(md * _n), p = y(), u = n.indexOf(a46);
  for (let f = 0; f < o.count; f++) {
    if (r[f] !== u) continue;
    p.fromBufferAttribute(o, f).sub(e);
    let x = p.dot(s) / i, M = p.dot(c), R = p.dot(l), _ = Math.min(md - 1, Math.max(0, Math.floor((x + 0.1) / 1.2 * md))) * _n + Math.floor((Math.atan2(R, M) / H0 / 2 + 1) * _n + 0.5) % _n;
    A[_] = Math.max(A[_], Math.hypot(M, R));
  }
  let d = A.slice();
  for (let f = 0; f < md; f++) for (let x = 0; x < _n; x++) {
    let M = A[f * _n + x];
    M || (M = Math.max(A[f * _n + (x + 1) % _n], A[f * _n + (x + _n - 1) % _n], A[Math.max(0, f - 1) * _n + x], A[Math.min(md - 1, f + 1) * _n + x])), d[f * _n + x] = M;
  }
  return { osso: a46, a: e, d: s, u: c, w: l, L: i, R: d };
}
function JC(a46, e) {
  let t = e.x - a46.a.x, o = e.y - a46.a.y, r = e.z - a46.a.z, n = (t * a46.d.x + o * a46.d.y + r * a46.d.z) / a46.L;
  if (n < -0.1 || n > 1.1) return -1;
  let s = t * a46.u.x + o * a46.u.y + r * a46.u.z, i = t * a46.w.x + o * a46.w.y + r * a46.w.z, c = Math.min(md - 1, Math.floor((n + 0.1) / 1.2 * md)), l = (Math.atan2(i, s) / H0 / 2 + 1) * _n, A = Math.floor(l) % _n, p = l - Math.floor(l);
  return a46.R[c * _n + A] * (1 - p) + a46.R[c * _n + (A + 1) % _n] * p - Math.hypot(s, i);
}
function kK({ o: a46, n: e }) {
  let t = y(1, 0, 0).addScaledVector(e, -e.x).normalize(), o = t.clone().cross(e), r = a46.clone().addScaledVector(e, 0.05);
  return { o: r, n: e, u: t, v: o, p: (n, s, i) => r.clone().addScaledVector(t, n).addScaledVector(o, s).addScaledVector(e, i) };
}
function ry(a46, e, t, o) {
  let r = a46.faces, n = a46.dono, s = a46.nomes.map((A) => !o || o.test(A)), i = 1 / 0, c = -1;
  for (let A = 0, p = 0; A < r.length; A += 9, p++) {
    if (!s[n[p]]) continue;
    let u = r[A], d = r[A + 1], f = r[A + 2], x = r[A + 3] - u, M = r[A + 4] - d, R = r[A + 5] - f, _ = r[A + 6] - u, E = r[A + 7] - d, g = r[A + 8] - f, m = t.y * g - t.z * E, b = t.z * _ - t.x * g, h = t.x * E - t.y * _, v = x * m + M * b + R * h;
    if (Math.abs(v) < 1e-12) continue;
    let S = 1 / v, L = e.x - u, T = e.y - d, q = e.z - f, D = (L * m + T * b + q * h) * S;
    if (D < 0 || D > 1) continue;
    let w = T * R - q * M, C = q * x - L * R, z = L * M - T * x, P = (t.x * w + t.y * C + t.z * z) * S;
    if (P < 0 || D + P > 1) continue;
    let F = (_ * w + E * C + g * z) * S;
    F > 0 && F < i && (i = F, c = A);
  }
  if (c < 0) return null;
  let l = y(r[c + 3] - r[c], r[c + 4] - r[c + 1], r[c + 5] - r[c + 2]).cross(y(r[c + 6] - r[c], r[c + 7] - r[c + 1], r[c + 8] - r[c + 2])).normalize();
  return { t: i, p: O(e, t, i), n: l.dot(t) > 0 ? l.negate() : l };
}
var Zh = 0.06;
function XK(a46) {
  if (a46.grade) return a46.grade;
  let e = a46.faces, t = /* @__PURE__ */ new Map(), o = (r) => Math.floor(r / Zh);
  for (let r = 0; r < e.length; r += 9) {
    let n = [0, 1, 2].map((s) => [Math.min(e[r + s], e[r + 3 + s], e[r + 6 + s]), Math.max(e[r + s], e[r + 3 + s], e[r + 6 + s])]);
    for (let s = o(n[0][0]); s <= o(n[0][1]); s++) for (let i = o(n[1][0]); i <= o(n[1][1]); i++) for (let c = o(n[2][0]); c <= o(n[2][1]); c++) {
      let l = s + "," + i + "," + c;
      (t.get(l) || t.set(l, []).get(l)).push(r);
    }
  }
  return a46.grade = t;
}
var lp = new Is(), gd = y(), ZC = y();
function eD(a46, e, t, o = 5) {
  let r = XK(a46), n = a46.faces, s = a46.dono, i = [e.x, e.y, e.z].map((u) => Math.floor(u / Zh)), c = 1 / 0, l = -1, A = /* @__PURE__ */ new Set(), p = Math.min(...[e.x, e.y, e.z].map((u, d) => Math.min(u / Zh - i[d], i[d] + 1 - u / Zh))) * Zh;
  for (let u = 0; u <= o && !(u && c < (u - 1) * Zh + p); u++) for (let d = -u; d <= u; d++) for (let f = -u; f <= u; f++) for (let x = -u; x <= u; x++) {
    if (Math.max(Math.abs(d), Math.abs(f), Math.abs(x)) !== u) continue;
    let M = r.get(i[0] + d + "," + (i[1] + f) + "," + (i[2] + x));
    if (M) for (let R of M) {
      if (A.has(R) || (A.add(R), t && !t.test(a46.nomes[s[R / 9]]))) continue;
      lp.a.fromArray(n, R), lp.b.fromArray(n, R + 3), lp.c.fromArray(n, R + 6), lp.closestPointToPoint(e, gd);
      let _ = gd.distanceTo(e);
      _ < c && (c = _, l = R, ZC.copy(gd));
    }
  }
  return l < 0 ? null : { d: c, i: l, p: ZC.clone() };
}
function $K(a46, e, t, o, r, n = /* @__PURE__ */ new Map()) {
  let s = e.P.length / 3, i = a46.malha.geometry.attributes, c = a46.malha.geometry.index;
  e.J = new Uint8Array(s * 4), e.W = new Float32Array(s * 4);
  let l = (d) => {
    let f = eD(a46, d, o);
    if (!f) return null;
    let x = /* @__PURE__ */ new Map(), M = [0, 1, 2].map((m) => c.getX(f.i / 3 + m)), R = a46.faces;
    lp.a.fromArray(R, f.i), lp.b.fromArray(R, f.i + 3), lp.c.fromArray(R, f.i + 6), lp.getBarycoord(f.p, gd);
    let _ = [gd.x, gd.y, gd.z];
    M.forEach((m, b) => {
      for (let h = 0; h < 4; h++) {
        let v = i.skinWeight.getComponent(m, h) * Math.max(0, _[b]);
        v > 1e-4 && x.set(i.skinIndex.getComponent(m, h), (x.get(i.skinIndex.getComponent(m, h)) || 0) + v);
      }
    });
    let E = [...x].sort((m, b) => b[1] - m[1]).slice(0, 4), g = E.reduce((m, b) => m + b[1], 0) || 1;
    return { d: f.d, l: E.map(([m, b]) => [m, b / g]) };
  }, A = (d, f) => f.forEach(([x, M], R) => {
    e.J[d * 4 + R] = x, e.W[d * 4 + R] = M;
  });
  if (t) {
    for (let d = 0; d < s; d++) {
      let f = cy(e.P, d * 3), x = n.get(f);
      if (x || n.set(f, x = l(y().fromArray(e.P, d * 3))), !x) return false;
      A(d, x.l);
    }
    return true;
  }
  let p = r ? l(r) : null, u = Math.max(1, Math.floor(s / 24));
  if (!p) for (let d = 0; d < s; d += u) {
    let f = l(y().fromArray(e.P, d * 3));
    f && (!p || f.d < p.d) && (p = f);
  }
  if (!p) return false;
  for (let d = 0; d < s; d++) A(d, p.l);
  return true;
}
function YK(a46) {
  let e = a46.anima.cai, t = y().crossVectors(j, e).normalize(), o = Object.values(a46.partes).flat(), r = y(), n = /* @__PURE__ */ new Map(), s = 0, i = 0, c = [];
  for (let l of o) {
    let A = l.attributes.position;
    for (let p = 0; p < A.count; p++) r.fromBufferAttribute(A, p), c.push([-r.y, r.dot(t), r.dot(e)]), s = Math.max(s, -r.y), i = Math.max(i, Math.abs(r.dot(t)));
  }
  for (let [l, A, p] of c) {
    if (l < s * 0.34) continue;
    let u = Math.min(4, Math.floor(l / s * 5)) + "|" + Math.round(A / (i || 1)), d = n.get(u);
    (!d || p < d[2]) && n.set(u, [l, A, p]);
  }
  return [...n.values()].map(([l, A, p]) => y(0, -l, 0).addScaledVector(t, A).addScaledVector(e, p));
}
function tD(a46, e) {
  let t = [], o = {}, r = (l) => {
    for (let A of WK) l[A] = (...p) => ((l.partes[A] ??= []).push(...p.flat(9)), l);
    return l;
  }, n = { m: e, r: e.r, cx: e.cx, em(l, { em: A = null, pai: p = null, anima: u = null, cola: d = null, serve: f = null, ancora: x = null, gira: M = 0 } = {}) {
    let R = r({ preso: l, onde: A, pai: p, anima: u, cola: d, serve: f, ancora: x, gira: M, partes: {} });
    return t.push(R), R;
  }, naPele(l = null, A = false, p = null, u = 0) {
    return this.em("Hips", { cola: A ? "mole" : "dura", serve: l, ancora: p, gira: u });
  }, perto(l, A) {
    return eD(e, l, A)?.p || l.clone();
  }, sobre(l, A, p, u = 0.9) {
    let d = A.clone().normalize();
    return ry(e, O(l, d, u), d.clone().negate(), p) || { p: l.clone(), n: d };
  }, volta(l, A, p, { serve: u = null, folga: d = 0.01, giro: f = 0, convexo: x = true, R: M = 0.7 } = {}) {
    let [R, _] = Xt(A), E = Array.from({ length: p }, (h, v) => {
      let S = (v + f) / p * H0 * 2;
      return y().addScaledVector(R, Math.cos(S)).addScaledVector(_, Math.sin(S));
    }), g = E.map((h) => {
      let v = ry(e, O(l, h, M), h.clone().negate(), u);
      return v ? M - v.t : null;
    }), m = g.filter((h) => h > 0), b = m.length ? m.reduce((h, v) => h + v, 0) / m.length : M * 0.3;
    if (g = g.map((h) => h > 0 ? h : b), x) for (let h = 0; h < 6; h++) g = g.map((v, S) => {
      let L = v;
      for (let T = 1; T < p / 4; T++) {
        let q = g[(S + T) % p], D = g[(S - T + p) % p], w = T / p * H0 * 2;
        L = Math.max(L, q * D * Math.sin(2 * w) / ((q + D) * Math.sin(w)));
      }
      return L;
    });
    return E.map((h, v) => O(l, h, g[v] + (typeof d == "function" ? d(h) : d)));
  }, casca(l, A, p = 0.02) {
    (o[l] ??= []).push(JK(e, A, p));
  }, pronta(l, A) {
    (o[l] ??= []).push(A);
  }, rampa(l, A, p, u = /^(Hips|Spine)/, d = 0.012) {
    let f = 0;
    for (let x = 1; x <= 6; x++) {
      let M = p * x / 6, R = ry(e, y(l.x + A.x * 0.7, l.y - M, l.z + A.z * 0.7), A.clone().negate(), u);
      R && (f = Math.max(f, (R.p.clone().sub(l).setY(0).dot(A) + d) / M));
    }
    return Math.min(0.7, f);
  }, tela(l) {
    let A = e.malha.geometry, p = A.index, u = A.attributes.position, d = [];
    for (let f = 0, x = 0; f < p.count; f += 3, x++) l.test(e.nomes[e.dono[x]]) && d.push([0, 1, 2].map((M) => y().fromBufferAttribute(u, p.getX(f + M))));
    return d;
  }, entre(l, A, p) {
    return e.r[l].clone().lerp(e.r[A], p);
  } };
  a46.faz(n);
  let s = {}, i = t.filter((l) => l.anima || l.pai), c = (l, A) => {
    let p = l.P.length / 3;
    l.J = new Uint8Array(p * 4), l.W = new Float32Array(p * 4);
    for (let u = 0; u < p; u++) l.J[u * 4] = A, l.W[u * 4] = 1;
    return l;
  };
  for (let [l, A] of Object.entries(o)) (s[l] ??= []).push(...A);
  for (let l of t) {
    let A = i.indexOf(l), p = A < 0 ? e.nomes.indexOf(l.preso) : e.nomes.length + A;
    for (let [u, d] of Object.entries(l.partes)) (s[u] ??= []).push(...d.map((f) => {
      if (l.gira) {
        let M = l.ancora;
        f.translate(-M.x, -M.y, -M.z).rotateZ(l.gira).translate(M.x, M.y, M.z);
      }
      let x = KK(f, A < 0 ? l.onde : null);
      return l.cola && $K(e, x, l.cola === "mole", l.serve, l.ancora, l.feito ??= /* @__PURE__ */ new Map()) ? x : c(x, p);
    }));
  }
  if(a46.corte21)return junta21(s);
  return { zonas: Object.entries(s).map(([l, A]) => ({ zona: l, g: ZK(A) })), vivas: i.map((l) => ({ osso: l.preso, onde: l.onde, pai: l.pai ? i.indexOf(l.pai) : -1, anima: l.anima, avesso: l.anima?.cai && !l.pai ? YK(l) : null })) };
}
var wo = y(), El = y(), Jh = y();
function KK(a46, e) {
  let t = a46.userData.veio, o = a46.userData.folha;
  a46.index && (a46 = a46.toNonIndexed());
  let r = a46.attributes.position, n = a46.attributes._veio, s = [], i = [], c = 0, l = y();
  for (let u = 0; u < r.count; u++) l.add(wo.fromBufferAttribute(r, u));
  l.divideScalar(r.count);
  for (let u = 0; u < r.count; u += 3) wo.fromBufferAttribute(r, u).sub(l), El.fromBufferAttribute(r, u + 1).sub(l), Jh.fromBufferAttribute(r, u + 2).sub(l), c += wo.dot(El.cross(Jh));
  let A = Math.abs(Math.sin(l.x * 91.7 + l.y * 47.3 + l.z * 71.1) * 437.5) % 1, p = n ? null : QK(r, l, t, A);
  for (let u = 0; u < r.count; u += 3) {
    let d = c < 0 && !o ? [u, u + 2, u + 1] : [u, u + 1, u + 2];
    if (wo.fromBufferAttribute(r, d[0]), El.fromBufferAttribute(r, d[1]).sub(wo), Jh.fromBufferAttribute(r, d[2]).sub(wo), !(El.cross(Jh).lengthSq() < 1e-13)) for (let f of d) wo.fromBufferAttribute(r, f), n ? i.push(n.getX(f), n.getY(f), n.getZ(f), A) : (El.copy(wo).sub(p.o), i.push(El.dot(p.d), El.dot(p.u), El.dot(p.w), A)), e && wo.add(e), s.push(wo.x, wo.y, wo.z);
  }
  return { P: s, C: i };
}
function QK(a46, e, t, o) {
  if (t) {
    let c = t.e ? t.e.clone() : Xt(t.d)[0], l = t.d.clone().cross(c), A = t.o;
    return !t.centro && !t.e && (A = O(O(A, c, (o - 0.5) * 0.16), l, 0.05 + o * 0.06)), { o: A, d: t.d, u: c, w: l };
  }
  let r = [0, 0, 0, 0, 0, 0];
  for (let c = 0; c < a46.count; c++) wo.fromBufferAttribute(a46, c).sub(e), r[0] += wo.x * wo.x, r[1] += wo.y * wo.y, r[2] += wo.z * wo.z, r[3] += wo.x * wo.y, r[4] += wo.x * wo.z, r[5] += wo.y * wo.z;
  let n = y(r[0] + 1e-6, r[1] + 2e-6, r[2]);
  for (let c = 0; c < 12; c++) n.set(r[0] * n.x + r[3] * n.y + r[4] * n.z, r[3] * n.x + r[1] * n.y + r[5] * n.z, r[4] * n.x + r[5] * n.y + r[2] * n.z).normalize();
  let [s, i] = Xt(n);
  return { o: O(e, s, 0.05 + o * 0.08), d: n, u: s, w: i };
}
var cy = (a46, e) => `${Math.round(a46[e] * 4e3)},${Math.round(a46[e + 1] * 4e3)},${Math.round(a46[e + 2] * 4e3)}`;
function ZK(a46) {
  let e = a46.reduce((d, f) => d + f.P.length / 3, 0), t = new Float32Array(e * 3), o = new Float32Array(e * 4), r = new Float32Array(e * 3), n = new Float32Array(e * 3), s = new Float32Array(e * 3), i = new Float32Array(e), c = a46[0].J && new Uint8Array(e * 4), l = c && new Float32Array(e * 4), A = 0;
  for (let d of a46) {
    let f = d.P.length / 3, x = /* @__PURE__ */ new Map(), M = /* @__PURE__ */ new Map(), R = [];
    for (let _ = 0; _ < f; _ += 3) {
      let E = _ * 3;
      wo.fromArray(d.P, E), El.fromArray(d.P, E + 3).sub(wo), Jh.fromArray(d.P, E + 6).sub(wo);
      let g = El.clone().cross(Jh).normalize();
      R.push(g);
      let m = [0, 3, 6].map((b) => cy(d.P, E + b));
      m.forEach((b, h) => {
        let v = x.get(b) || x.set(b, []).get(b);
        v.some((T) => T.dot(g) > 0.995) || v.push(g);
        let S = m[(h + 1) % 3], L = b < S ? b + "|" + S : S + "|" + b;
        (M.get(L) || M.set(L, []).get(L)).push(g);
      }), R[R.length - 1].ks = m;
    }
    for (let _ = 0; _ < f; _ += 3) {
      let E = R[_ / 3], g = _ * 3, m = E.ks, b = Math.sin(E.x * 91.7 + E.y * 47.3 + E.z * 71.1) * 437.5, h = [0, 3, 6].map((T) => y().fromArray(d.P, g + T)), v = h[1].clone().sub(h[0]).cross(h[2].clone().sub(h[0])).length(), S = [0, 1, 2].map((T) => {
        let q = m[T], D = m[(T + 1) % 3], w = M.get(q < D ? q + "|" + D : D + "|" + q);
        return w.length < 2 || w.some((C) => C.dot(E) < 0.93);
      }), L = [0, 1, 2].map((T) => v / Math.max(1e-5, h[(T + 1) % 3].distanceTo(h[T])));
      for (let T = 0; T < 3; T++) {
        let q = A + _ + T;
        h[T].toArray(t, q * 3), E.toArray(r, q * 3);
        let D = y();
        for (let w of x.get(m[T])) D.add(w);
        D.normalize().toArray(n, q * 3), i[q] = b - Math.floor(b);
        for (let w = 0; w < 3; w++) s[q * 3 + w] = S[w] ? T === (w + 2) % 3 ? L[w] : 0 : 9;
      }
    }
    o.set(d.C, A * 4), c && (c.set(d.J, A * 4), l.set(d.W, A * 4)), A += f;
  }
  let p = new ue(), u = (d, f, x) => p.setAttribute(d, new et(f, x));
  return u("position", t, 3), u("normal", r, 3), u("suave", n, 3), u("aresta", s, 3), u("tom", i, 1), u("_veio", o, 4), c && (u("skinIndex", c, 4), u("skinWeight", l, 4)), p;
}
function JK(a46, e, t) {
  let o = a46.malha.geometry, r = o.index, n = o.attributes, s = [], i = [], c = [], l = [], A = /* @__PURE__ */ new Map(), p = typeof t == "function" ? t : () => t, u = (f, x) => {
    let M = y().fromBufferAttribute(n.position, f), R = y().fromBufferAttribute(n.suave, f), _ = x ? O(M, R, p(M)) : O(M, R, -6e-3);
    return { i: f, p: M, q: _ };
  }, d = (f) => {
    s.push(f.q.x, f.q.y, f.q.z);
    for (let x = 0; x < 4; x++) i.push(n._veio ? n._veio.getComponent(f.i, x) : x < 3 ? f.p.getComponent((x + 1) % 3) : 0.3), c.push(n.skinIndex.getComponent(f.i, x)), l.push(n.skinWeight.getComponent(f.i, x));
  };
  for (let f = 0, x = 0; f < r.count; f += 3, x++) {
    let M = [0, 1, 2].map((g) => u(r.getX(f + g), true)), R = M[0].p.clone().add(M[1].p).add(M[2].p).divideScalar(3), _ = M[1].p.clone().sub(M[0].p).cross(M[2].p.clone().sub(M[0].p)).normalize();
    if (!e(R, _, a46.nomes[a46.dono[x]])) continue;
    M.forEach(d);
    let E = M.map((g) => cy(g.p.toArray(), 0));
    for (let g = 0; g < 3; g++) {
      let m = E[g], b = E[(g + 1) % 3];
      A.has(b + "|" + m) ? A.delete(b + "|" + m) : A.set(m + "|" + b, [M[g], M[(g + 1) % 3]]);
    }
  }
  for (let [f, x] of A.values()) {
    let M = u(f.i, false), R = u(x.i, false);
    for (let _ of [x, f, M, x, M, R]) d(_);
  }
  return { P: s, C: i, J: c, W: l };
}
var R1 = 0.3245, N3 = 2255, tf = (a46, e, t) => a46 + (e - a46) * t, bd = Aa.clamp, pp = (a46, e, t) => {
  let o = bd((a46 - e) / (t - e), 0, 1);
  return o * o * (3 - 2 * o);
}, Eo = (a46, e, t) => y(0.01 + a46 * R1 / 400, (938 - (e - 685) * R1) / 400, (78 - (2475 - t) * R1) / 400), Ap = (a46) => [(a46.x - 0.01) * 400 / R1, 685 + (938 - a46.y * 400) / R1, 2475 - (78 - a46.z * 400) / R1], sD = (a46, e) => {
  let t = 0;
  for (; t < a46.length - 2 && e > a46[t + 1][0]; ) t++;
  let o = bd((e - a46[t][0]) / (a46[t + 1][0] - a46[t][0]), 0, 1);
  return [1, 2, 3].map((r) => tf(a46[t][r], a46[t + 1][r], o));
}, Ev = 2.35, Ns = (a46, e, t, o = 0) => {
  let [r, n, s] = sD(a46, e), i = (n + s) / 2, c = Math.sin(t), l = Math.cos(t), A = 2 / Ev;
  return [(r + o) * Math.sign(c) * Math.abs(c) ** A, e, i + ((n - s) / 2 + o) * Math.sign(l) * Math.abs(l) ** A];
}, iD = (a46, [e, t, o]) => {
  let [r, n, s] = sD(a46, t), i = (n + s) / 2;
  return [((Math.abs(e) / r) ** Ev + (Math.abs(o - i) / ((n - s) / 2)) ** Ev) ** (1 / Ev), i];
}, ly = (a46, e, t = () => 0) => (o) => {
  let r = Math.atan2(o[0], o[2] - N3), n = e(r), s = a46[0][0] + 16;
  o[1] < 470 && (o[1] = 470 - (470 - o[1]) * (470 - s) / 160);
  let i = pp(o[1], n, n + 62);
  if (i >= 1) return o;
  let [c, l] = iD(a46, o), A = tf(Math.min(1, (0.955 + t(r)) / c), 1, i);
  return [o[0] * A, o[1], l + (o[2] - l) * A, i];
}, Ay = (a46, e, t, o = 46, r = false) => (n) => {
  let s = Math.atan2(n[0], n[2] - N3), i = r && Math.abs(s) > 2.3 && n[1] > e(s) ? 1 : 1 - pp(Math.abs(n[1] - e(s)), t, t + o);
  if (!i) return n;
  let [c, l] = iD(a46, n), A = tf(1, Math.min(1, 0.97 / c), i);
  return [n[0] * A, n[1], l + (n[2] - l) * A, 1 - i];
};
function cD(a46) {
  let e = a46.attributes.position, t = a46.index, o = new Float32Array(e.count * 3), r = a46.attributes.suave, n = y(), s = y(), i = y(), c = /* @__PURE__ */ new Map(), l = (u) => [e.getX(u), e.getY(u), e.getZ(u)].map((d) => Math.round(d * 5e3)).join();
  for (let u = 0; u < t.count; u += 3) {
    let d = [0, 1, 2].map((f) => t.getX(u + f));
    n.fromBufferAttribute(e, d[0]), s.fromBufferAttribute(e, d[1]).sub(n), i.fromBufferAttribute(e, d[2]).sub(n), s.cross(i);
    for (let f of d) o[f * 3] += s.x, o[f * 3 + 1] += s.y, o[f * 3 + 2] += s.z;
  }
  let A = new et(o, 3);
  for (let u = 0; u < e.count; u++) {
    n.fromBufferAttribute(A, u), n.lengthSq() < 1e-16 && n.set(0, 1, 0), n.normalize(), A.setXYZ(u, n.x, n.y, n.z);
    let d = l(u);
    (c.get(d) || c.set(d, y()).get(d)).add(n);
  }
  let p = new Float32Array(e.count * 3);
  for (let u = 0; u < e.count; u++) s.copy(c.get(l(u))).normalize().multiplyScalar(Math.hypot(r.getX(u), r.getY(u), r.getZ(u))), s.toArray(p, u * 3);
  return a46.setAttribute("normal", A), a46.setAttribute("suave", new et(p, 3)), a46;
}
function lD(a46, e) {
  let t = a46.clone(), o = t.attributes.position, r = t.attributes.skinWeight;
  for (let n = 0; n < o.count; n++) {
    let s = e(Ap(y().fromBufferAttribute(o, n))), i = Eo(s[0], s[1], s[2]);
    if (o.setXYZ(n, i.x, i.y, i.z), s[3] < 1) for (let c = 1; c < 4; c++) {
      let l = r.getComponent(n, c);
      r.setComponent(n, 0, r.getComponent(n, 0) + l * (1 - s[3])), r.setComponent(n, c, l * s[3]);
    }
  }
  return cD(t);
}
var ef = [[[56, 436, 2157], [56, 453, 2121], [52, 478, 2099], [49, 490, 2088], [43, 512, 2064]], [[24, 459, 2136], [19, 488, 2099], [12, 528, 2080], [9, 544, 2070], [2, 566, 2043]], [[-22, 517, 2119], [-33, 554, 2085], [-35, 593, 2077], [-33, 612, 2076], [-28, 649, 2076]], [[138, 476, 2320], [170, 485, 2281], [176, 506, 2249], [172, 533, 2197], [166, 549, 2160]], [[154, 540, 2245], [171, 560, 2218], [170, 580, 2188], [150, 598, 2159], [120, 614, 2130]], [[-159, 525, 2246], [-176, 550, 2219], [-174, 578, 2194], [-158, 598, 2168], [-135, 612, 2140]], [[-156, 532, 2312], [-174, 564, 2296], [-169, 596, 2274], [-162, 615, 2250], [-158, 628, 2224]], [[102, 528, 2139], [126, 563, 2124], [128, 587, 2125], [118, 623, 2132], [108, 646, 2138]], [[-84, 528, 2121], [-112, 563, 2109], [-118, 587, 2116], [-111, 619, 2127], [-104, 640, 2134]], [[96, 455, 2314], [146, 458, 2281], [176, 481, 2280], [190, 510, 2275], [196, 538, 2270]], [[102, 467, 2374], [154, 482, 2336], [178, 530, 2310], [188, 555, 2303], [217, 564, 2292]], [[98, 485, 2396], [145, 513, 2374], [166, 565, 2341], [174, 595, 2324], [198, 626, 2304]], [[86, 500, 2415], [126, 528, 2423], [139, 580, 2412], [134, 617, 2394], [112, 676, 2380]], [[75, 515, 2423], [106, 541, 2454], [111, 576, 2459], [108, 593, 2452], [95, 621, 2446]], [[-132, 535, 2348], [-177, 562, 2332], [-197, 589, 2322], [-200, 611, 2314], [-198, 630, 2308]], [[-115, 504, 2373], [-177, 524, 2345], [-198, 542, 2338], [-217, 575, 2326], [-225, 599, 2318]], [[-11, 456, 2389], [-80, 448, 2413], [-156, 487, 2377], [-203, 511, 2353], [-253, 496, 2332]], [[13, 419, 2273], [-49, 390, 2313], [-115, 406, 2338], [-155, 420, 2342], [-198, 390, 2330]], [[-15, 476, 2406], [-82, 484, 2430], [-146, 531, 2389], [-181, 571, 2358], [-214, 612, 2336]], [[8, 486, 2435], [-52, 507, 2441], [-110, 561, 2410], [-157, 611, 2373], [-194, 645, 2350]], [[22, 500, 2439], [-30, 524, 2468], [-72, 567, 2466], [-90, 596, 2455], [-104, 636, 2440]], [[36, 508, 2439], [-5, 536, 2479], [-26, 567, 2487], [-40, 617, 2479], [-40, 648, 2470]], [[42, 549, 2443], [38, 576, 2470], [28, 614, 2469], [25, 632, 2466], [21, 668, 2458]], [[44, 514, 2439], [20, 550, 2478], [0, 604, 2489], [-6, 641, 2480], [6, 700, 2456]], [[23, 445, 2311], [6, 411, 2362], [-27, 403, 2409], [-64, 404, 2441], [-98, 384, 2466]], [[19, 472, 2377], [1, 458, 2429], [-46, 474, 2477], [-82, 482, 2498], [-116, 465, 2520]], [[25, 497, 2412], [6, 502, 2462], [-33, 531, 2491], [-57, 544, 2504], [-88, 532, 2532]], [[82, 443, 2185], [69, 393, 2193], [16, 368, 2230], [-44, 366, 2284], [-78, 326, 2322]], [[89, 452, 2156], [108, 414, 2151], [109, 381, 2159], [103, 367, 2167], [78, 343, 2193]], [[100, 454, 2155], [119, 431, 2141], [136, 416, 2122], [145, 414, 2113], [160, 418, 2094]]], aD = { lado: ef[10], fina: ef[13], larga: ef[19], topete: ef[27], espeto: ef[28] }, oD = (a46) => new rn(a46.map((e) => Eo(...e)), false, "centripetal"), rD = (a46) => Eo(0, bd(a46, 440, 620), N3), nD = (a46, e, t = 24) => Array.from({ length: t + 1 }, (r, n) => {
  let s = n / t, i = a46.getPoint(s), c = a46.getTangent(s), l = e(s, i);
  return l.addScaledVector(c, -l.dot(c)).normalize(), { u: s, p: i, t: c, f: l, s: c.clone().cross(l) };
}), eQ = (a46, e) => {
  let t = bd(e, 0, 1) * (a46.length - 1), o = Math.min(a46.length - 2, Math.floor(t)), r = t - o, n = a46[o], s = a46[o + 1], i = (c) => n[c].clone().lerp(s[c], r);
  return { p: i("p"), t: i("t").normalize(), f: i("f").normalize(), s: i("s").normalize() };
}, W3 = class {
  constructor(e, t) {
    this.g = e, this.m = t;
    let o = e.attributes.position, r = e.index, n = new Int32Array(o.count).map((A, p) => p), s = (A) => {
      for (; n[A] !== A; ) A = n[A] = n[n[A]];
      return A;
    }, i = /* @__PURE__ */ new Map();
    for (let A = 0; A < o.count; A++) {
      let p = [o.getX(A), o.getY(A), o.getZ(A)].map((u) => Math.round(u * 2e4)).join();
      i.has(p) ? n[s(A)] = s(i.get(p)) : i.set(p, A);
    }
    for (let A = 0; A < r.count; A += 3) for (let p of [1, 2]) n[s(r.getX(A + p))] = s(r.getX(A));
    let c = /* @__PURE__ */ new Map();
    for (let A = 0; A < r.count; A++) {
      let p = r.getX(A), u = s(p), d = c.get(u) || c.set(u, { I: [], v: /* @__PURE__ */ new Map() }).get(u);
      d.v.has(p) || d.v.set(p, d.v.size), d.I.push(d.v.get(p));
    }
    this.partes = [...c.values()].map((A) => ({ I: A.I, v: [...A.v.keys()] }));
    for (let A of this.partes) A.P = A.v.map((p) => y().fromBufferAttribute(o, p));
    this.partes.sort((A, p) => p.I.length - A.I.length);
    let l = (A) => Math.max(...A.P.map((p) => Ap(p)[1]));
    this.volume = this.partes[0], this.raspa = this.partes.find((A) => l(A) > 780), this.forro = this.partes.find((A) => A !== this.volume && A !== this.raspa), this.saida = [], this.moldes = {};
  }
  acha(e) {
    let t = Eo(...e[0]), o = Eo(...e.at(-1)), r = (n, s) => Math.min(...n.P.map((i) => i.distanceTo(s)));
    return this.partes.filter((n) => n !== this.volume && n !== this.raspa && n !== this.forro).map((n) => [r(n, t) + r(n, o) * 1.5, n]).sort((n, s) => n[0] - s[0])[0][1];
  }
  poe(e, t) {
    return this.saida.push({ q: e, v: e.P.map((o, r) => t(o, r)) }), this;
  }
  fica(...e) {
    for (let t of e) this.poe(this.acha(ef[t]), (o) => ({ p: o }));
    return this;
  }
  pele(e, t, o) {
    let r = e * H0 / 180, n = t * H0 / 180;
    return this.para(y(Math.sin(n), Math.sin(r) * Math.cos(n), Math.cos(r) * Math.cos(n)), o);
  }
  perto(e, t) {
    return this.para(Eo(...e).sub(Eo(0, 560, 2280)).normalize(), t);
  }
  para(e, t) {
    let o = Eo(0, 560, 2280);
    return Ap(o.addScaledVector(e, (this.osso(o, e) ?? 0.12) + t * R1 / 400));
  }
  osso(e, t) {
    let o = this.pele3 ??= (() => {
      let { faces: c, dono: l, nomes: A } = this.m, p = [];
      for (let u = 0; u * 9 < c.length; u++) if (/^(Head|Neck)$/.test(A[l[u]])) {
        let [d, f, x, M, R, _, E, g, m] = c.subarray(u * 9, u * 9 + 9);
        p.push(d, f, x, M - d, R - f, _ - x, E - d, g - f, m - x);
      }
      return new Float32Array(p);
    })(), { x: r, y: n, z: s } = t, i = null;
    for (let c = 0; c < o.length; c += 9) {
      let l = o[c + 3], A = o[c + 4], p = o[c + 5], u = o[c + 6], d = o[c + 7], f = o[c + 8], x = n * f - s * d, M = s * u - r * f, R = r * d - n * u, _ = l * x + A * M + p * R;
      if (Math.abs(_) < 1e-12) continue;
      let E = e.x - o[c], g = e.y - o[c + 1], m = e.z - o[c + 2], b = (E * x + g * M + m * R) / _;
      if (b < -0.01 || b > 1.01) continue;
      let h = g * p - m * A, v = m * l - E * p, S = E * A - g * l, L = (r * h + n * v + s * S) / _;
      if (L < -0.01 || b + L > 1.01) continue;
      let T = (u * h + d * v + f * S) / _;
      T > 0 && T < 0.6 && T > (i ?? 0) && (i = T);
    }
    return i;
  }
  rente(e, t, o) {
    let r = ([c, l]) => {
      let A = c * H0 / 180, p = l * H0 / 180;
      return y(Math.sin(p), Math.sin(A) * Math.cos(p), Math.cos(A) * Math.cos(p));
    }, n = r(e), s = r(t), i = n.angleTo(s);
    return o.map((c, l) => {
      let A = l / (o.length - 1);
      return this.para(n.clone().multiplyScalar(Math.sin((1 - A) * i)).addScaledVector(s, Math.sin(A * i)).normalize(), c);
    });
  }
  nuca() {
    return this.poe(this.raspa, (e) => ({ p: e }));
  }
  mecha(e, t, { k: o = 1, g: r = 1, n = null, osso: s = null, forca: i = 0.85, espelha: c = false, tom: l = 0 } = {}) {
    let A = this.moldes[e] ??= (() => {
      let u = this.acha(aD[e]), d = nD(oD(aD[e]), (x, M) => M.clone().sub(rD(Ap(M)[1]))), f = u.P.map((x) => {
        let M = d[0], R = 9;
        for (let g of d) {
          let m = g.p.distanceTo(x);
          m < R && (R = m, M = g);
        }
        let _ = x.clone().sub(M.p), E = _.dot(M.t);
        return { u: M.u, t: E, f: _.dot(M.f), s: _.dot(M.s) };
      });
      return { q: u, v: f };
    })(), p = nD(oD(t), n || ((u, d) => d.clone().sub(rD(Ap(d)[1]))));
    return this.poe(A.q, (u, d) => {
      let { u: f, t: x, f: M, s: R } = A.v[d], _ = eQ(p, f);
      return { p: _.p.addScaledVector(_.t, bd(x, -0.01, 0.01)).addScaledVector(_.f, M * r).addScaledVector(_.s, R * o * (c ? -1 : 1)), osso: s, w: s ? i * pp(f, 0.15, 0.9) : 0, tom: l, vira: c };
    });
  }
  capa(e, t = 5, o = true) {
    let r = this.volume, n = this.g.attributes._folha, s = [9, -9, 9, -9];
    for (let p of this.forro.v) {
      let u = n.getX(p), d = n.getY(p);
      s[0] = Math.min(s[0], u), s[1] = Math.max(s[1], u), s[2] = Math.min(s[2], d), s[3] = Math.max(s[3], d);
    }
    let i = r.P.map((p) => {
      let u = Ap(p), d = e(...u), f = Eo(0, bd(u[1], 470, 640), N3 - 10), x = p.clone().sub(f), M = x.length();
      return d < 1 && (x.divideScalar(M), p = f.addScaledVector(x, Math.min(M, tf((this.osso(f, x) ?? M) + t * R1 / 400, M, d)))), { p, k: d };
    }), c = (p, u) => {
      let d = [...new Set(p)], f = new Map(d.map((x, M) => [x, M]));
      this.saida.push({ q: { I: p.map((x) => f.get(x)), v: d.map((x) => r.v[x]) }, v: d.map((x) => u(i[x])) });
    }, l = [], A = [];
    for (let p = 0; p < r.I.length; p += 3) {
      let u = r.I.slice(p, p + 3);
      (o && Math.min(...u.map((d) => i[d].k)) < 0.35 ? l : A).push(...u);
    }
    return l.length && c(l, ({ p }) => {
      let [u, d, f] = Ap(p);
      return { p, uv: [tf(s[0], s[1], 0.05 + 0.9 * Math.abs(Math.atan2(u, f - N3)) / H0), tf(s[2], s[3], bd((d - 440) / 250, 0.05, 0.95))] };
    }), c(A, ({ p }) => ({ p })), this;
  }
  fecha(e) {
    let t = this.g.attributes, o = this.saida.reduce((l, A) => l + A.v.length, 0), r = new ue(), n = [], s = (l) => e.findIndex((A) => A.name.replace(/^mixamorig:?/, "") === l), i = s("Head"), c = 0;
    for (let [l, A] of Object.entries(t)) {
      let p = A.itemSize, u = new (l === "position" ? Float32Array : (A.data || A).array.constructor)(o * p), d = 0;
      for (let { q: f, v: x } of this.saida) f.v.forEach((M, R) => {
        let _ = x[R];
        for (let E = 0; E < p; E++) {
          let g = A.data ? A.data.array[M * A.data.stride + A.offset + E] : A.array[M * p + E];
          l === "position" && (g = _.p.getComponent(E)), _.osso !== void 0 && l === "skinIndex" && (g = E === 0 ? i : E === 1 && _.osso ? s(_.osso) : 0), _.osso !== void 0 && l === "skinWeight" && (g = (E === 0 ? 1 - _.w : E === 1 ? _.w : 0) * (A.normalized ? 65535 : 1)), l === "_mistura" && E === 2 && _.tom && (g += _.tom * (A.normalized ? 255 : 1)), l === "_folha" && _.uv && (g = _.uv[E % 2] * (A.normalized ? 65535 : 1)), u[d++] = g;
        }
      });
      r.setAttribute(l, new et(u, p, A.normalized));
    }
    for (let { q: l, v: A } of this.saida) {
      for (let p = 0; p < l.I.length; p += 3) {
        let [u, d, f] = [l.I[p], l.I[p + 1], l.I[p + 2]];
        n.push(c + u, c + (A[0].vira ? f : d), c + (A[0].vira ? d : f));
      }
      c += A.length;
    }
    return r.setIndex(n), cD(r);
  }
}, AD = { raspado: (a46, e, t) => {
  let o = new W3(a46, e).nuca();
  o.capa((r, n, s) => {
    let i = Math.atan2(r, s - 2262), c = 486 + 9 * Math.sin(i * 11) + 60 * pp(s, 2330, 2410);
    return 1 - pp(n, c, c + 16);
  }), o.fica(9, 10, 12, 13, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29);
  for (let [r, n, s] of [[[[92, 440, 2250], [140, 446, 2210], [172, 474, 2180], [176, 510, 2166], [166, 540, 2150]], 1, "CabeloD1"], [[[84, 438, 2200], [116, 446, 2140], [134, 476, 2106], [132, 514, 2094], [120, 548, 2084]], 1, "CabeloF1"], [[[50, 432, 2180], [60, 446, 2116], [64, 480, 2084], [56, 520, 2074], [36, 556, 2062]], 1.05, "CabeloF1"], [[[0, 432, 2180], [-14, 446, 2112], [-20, 482, 2080], [-22, 524, 2072], [-34, 566, 2058]], 1.05, "CabeloF1"], [[[-50, 434, 2190], [-88, 446, 2130], [-106, 478, 2096], [-110, 516, 2086], [-98, 554, 2076]], 1, "CabeloF1"], [[[-80, 438, 2240], [-136, 448, 2190], [-162, 478, 2158], [-168, 516, 2146], [-160, 548, 2130]], 1, "CabeloC1"], [[[-90, 440, 2310], [-150, 456, 2270], [-178, 488, 2246], [-184, 524, 2232], [-180, 556, 2214]], 1, "CabeloC1"]]) o.mecha("lado", r, { osso: s, k: n, forca: 0.7, espelha: r[4][0] < 0 });
  return o.fecha(t);
}, moicano: (a46, e, t) => {
  let o = new W3(a46, e).nuca();
  return o.capa((n, s) => 0.8 * (1 - pp(Math.abs(n + 4), 40, 74)) * (1 - pp(s, 560, 640))), o.fica(24, 25, 26), [[52, 20, 86, 1], [66, 34, 100, -1], [82, 42, 108, 1], [98, 46, 108, -1], [114, 48, 102, 1], [130, 46, 92, -1], [146, 42, 78, 1], [162, 36, 62, -1]].forEach(([n, s, i, c], l) => {
    let A = l < 2 ? "CabeloE1" : l < 5 ? "CabeloA1" : "CabeloF1";
    for (let p of [1, -1, 0]) o.mecha("topete", [[0, 40, 0], [0.22, 42, 0.42], [0.5, 34, 0.76], [0.78, 20, 0.92], [1.12, p === c ? 44 : 6, p === c ? 0.95 : 1.28]].map(([u, d, f]) => {
      let x = o.pele(n + s * u + (p > 0 ? 0 : p ? 8 : 4), 0, i * f * (p ? 1 : 1.16));
      return [p ? p * d : c * 26 * u * u, x[1], x[2]];
    }), { n: p ? () => y(p, 0.5, 0) : null, k: p ? 1 : 1.15, g: 0.9, osso: A, forca: 0.5, espelha: (p || c) < 0 });
  }), o.fecha(t);
}, preso: (a46, e, t) => {
  let o = new W3(a46, e).nuca();
  o.capa((d, f) => 0.3 * (1 - 0.7 * pp(f, 560, 660)), 5, false);
  let r = [142, 0];
  for (let d of [1, -1]) for (let [f, x, M, R] of [[24, 6, 1, 17], [25, 24, 1.02, 16], [25, 42, 1.02, 15], [18, 58, 1, 14], [2, 70, 1, 13], [-24, 78, 0.95, 11], [-160, 72, 0.95, 12], [-172, 48, 1, 13], [-176, 22, 1, 13]]) o.mecha("larga", o.rente([f, d * x], r, [2, R - 4, R, R + 2, R + 4]), { k: M, g: 0.62, espelha: d < 0 });
  for (let [d, f] of [[[[72, 492, 2398], [98, 535, 2404], [116, 592, 2390], [120, 654, 2372], [106, 708, 2366]], 1.05], [[[-76, 494, 2398], [-102, 536, 2404], [-118, 586, 2390], [-122, 636, 2374], [-110, 682, 2368]], 1], [[[24, 486, 2404], [34, 536, 2430], [30, 592, 2440], [16, 646, 2440]], 0.85]]) o.mecha("fina", d.map((x, M) => o.perto(x, M ? 24 - M * 3 : 4)), { osso: "CabeloE1", forca: 0.4, k: f, g: 1.3, espelha: d[0][0] < 0 });
  let n = [0, 438, 2110], s = 50, i = y(0, 0.72, -0.7).normalize(), c = y(1, 0, 0), l = i.clone().cross(c), A = Eo(...n), p = (d, f, x) => Ap(A.clone().addScaledVector(i, -Math.cos(f) * x * R1 / 400).addScaledVector(c, Math.cos(d) * Math.sin(f) * x * R1 / 400).addScaledVector(l, Math.sin(d) * Math.sin(f) * x * R1 / 400)), u = (d, f) => f.clone().sub(A);
  for (let d = 0; d < 7; d++) {
    let f = d / 7 * 2 * H0;
    o.mecha("larga", [0.25, 0.8, 1.35, 1.9, 2.5].map((x, M) => p(f + M * 0.28, x, s + (M === 4 ? 4 : 0))), { k: 1.02, g: 0.8, n: u, osso: "CabeloF1", forca: 0.16 });
  }
  for (let [d, f] of [[0.4, 1], [2.4, 1.15], [4.4, 1.1]]) o.mecha("espeto", [p(d, 2.2, s * 0.8), p(d + 0.1, 2.3, s * 1.1), p(d + 0.3, 2.2, s * (1.15 + 0.3 * f)), p(d + 0.6, 2, s * (1.2 + 0.6 * f))], { k: 1.3, g: 1.2, n: u, osso: "CabeloF1", forca: 0.3 });
  for (let d = 0; d < 3; d++) o.mecha("larga", [0, 0.7, 1.4, 2.1, 2.8].map((f) => p(f + d * 2.1, 0.62, s * 0.9)), { k: 0.42, g: 0.8, n: u, tom: -0.35 });
  return o.fecha(t);
} };
