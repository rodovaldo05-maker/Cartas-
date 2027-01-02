var dx = /^(Spine|Hips|Neck)/, br0 = /^(Spine[12]?|(Left|Right)Shoulder)$/, a30 = y(0, 0, -1), XU = "#e6d5ab", $U = "#55525c", vr0 = "#8a6a44", u2 = { osso: XU, corda: vr0, metal: $U, couro: "#6b3f28", folha: "#6f8a3c", musgo: "#5f7a34" }, bE = (a46, e, t, o, r = 0.12) => B0([O(a46, e, -t * 0.12), O(a46, e, t * 0.4), O(O(a46, e, t), _0, t * r)], [o, o * 0.82, 2e-3], { n: 5 }), kU = (a46, e, t, o, r) => B0(Be(26, 0, 1, (n) => {
  let s = n * H0 * 4.4, i = r * 0.74 * (1 - n) ** 0.8;
  return O(O(O(a46, e, Math.cos(s) * i), t, Math.sin(s) * i), o, r * 0.16 * n);
}), (n) => r * (0.29 * (1 - n) ** 0.85 + 0.03), { n: 6 }), hx = (a46, e, t, o = 0) => {
  let r = a46.sobre(y(a46.cx + e, t, -0.2), e0(e * 0.9, 0.55, -1), br0);
  return { p: O(r.p, r.n, o), n: r.n };
}, YU = { topo: [{ op: "argola", rotulo: "Argola no focinho", de: "metal", cor: "#c98a3c", cores: u2, faz(a46) {
  let e = a46.sobre(y(a46.cx, 1.985, 0.4), _0, /^(Head|Mandibula)$/).p, t = a46.em("Head", { em: O(e, _0, 0.012), anima: (o, r, n) => {
    let s = Math.min(1, n.vel / 5);
    o.rotation.set(-0.25 - s * 0.35 + Math.sin(r * (2 + s * 7)) * (0.05 + s * 0.12), 0, 0);
  } });
  t.principal(Ze(y(0, -0.075, 0.018), _0, 0.082, 0.017, 14, 6)), t.metal(pt(y(0.05, -0.012, 0.014), 0.026, 1), pt(y(-0.05, -0.012, 0.014), 0.026, 1));
} }, { op: "penas", rotulo: "Penacho de ca\xE7a", de: "pano", cor: "#a8321e", cores: { ...u2, segunda: "#1f1c22" }, faz(a46) {
  let e = y(a46.cx, 2.33, 0.735), t = e0(0, 1, 0.1), o = a46.em("Head"), r = a46.volta(e, t, 10, { serve: /^Head$/, folga: 0.012, R: 0.16 });
  for (let n of [-0.03, 0, 0.03]) o.corda(B0(r.map((s) => O(s, t, n)), 0.016, { n: 5, fecha: true }));
  $0((n) => {
    let s = a46.em("Head", { em: O(e, q0, n * 0.075), anima: (i, c, l) => {
      let A = Math.min(1, l.vel / 5);
      i.rotation.set(-A * 0.4 + Math.sin(c * 1.7 + n) * 0.05, 0, n * Math.sin(c * 1.3) * 0.04);
    } });
    [[0.4, 0.05, 0.45], [0.36, 0.046, 0.85], [0.28, 0.042, 1.25]].forEach(([i, c, l], A) => {
      let p = e0(n * Math.sin(l), Math.cos(l), -0.22), u = p.clone().cross(e0(0, 0.2, 1)).normalize(), d = [[-c * 0.3, 0], [c * 0.3, 0], [c, i * 0.42], [c * 0.75, i * 0.78], [0, i], [-c * 0.75, i * 0.78], [-c, i * 0.42]], f = y(0, 0, -0.018 * A);
      s.principal(u0(f, u, p, d, 0.012, 4e-3)), s.segunda(u0(O(f, p, i * 0.7), u, p, d.map(([x, M]) => [x * 0.8, M * 0.32]), 0.018, 3e-3)), s.corda(ct(f, O(f, p, i * 0.7), 6e-3, 3e-3, 4));
    }), s.osso(bE(y(n * 0.01, -0.03, 0.02), e0(n * 0.3, -1, 0.1), 0.11, 0.018));
  });
} }], dorso: [{ op: "geodo", rotulo: "Geodo de \xE2mbar", de: "cristal", cor: "#ffb52a", cores: u2, faz(a46) {
  let e = a46.em("Spine2"), t = xa(7);
  $0((o) => {
    for (let [r, n, s] of [[0.24, 2.42, 0.3], [0.36, 2.26, 0.36], [0.22, 2.2, 0.22], [0.42, 2.06, 0.24], [0.27, 2, 0.27]]) {
      let { p: i, n: c } = hx(a46, o * r, n, -0.03), l = e0(c.x * 0.8 + o * 0.12, c.y + 0.35, c.z);
      e.principal(xo(i, l, s, 0.062 + s * 0.1, 6));
      for (let A = 0; A < 2; A++) {
        let p = e0(l.x + (t() - 0.5) * 1.1, l.y + (t() - 0.5) * 0.7, l.z + (t() - 0.5) * 0.7);
        e.principal(xo(i, p, s * (0.42 + 0.2 * t()), 0.04, 5));
      }
      e.corpo(Na(i, 0.085, r * 100 + n, 0.6));
    }
  });
} }, { op: "jardim", rotulo: "Jardim perdido", de: "folha", cor: "#7d9a3e", cores: { ...u2, segunda: "#c4412a", osso: "#efe2c4" }, faz(a46) {
  let e = a46.em("Spine2"), t = xa(3);
  $0((o) => {
    for (let [i, c, l] of [[0.26, 2.4, 0.13], [0.4, 2.26, 0.12], [0.24, 2.14, 0.11], [0.38, 2, 0.09]]) {
      let { p: A, n: p } = hx(a46, o * i, c, -0.015);
      e.musgo(Na(A, l, i * 31 + c * 7 + o, 0.55));
    }
    let r = hx(a46, o * 0.31, 2.36, 0.02), n = a46.em("Spine2", { em: r.p, anima: (i, c, l) => {
      let A = Math.min(1, l.vel / 5);
      i.rotation.set(-A * 0.25 + Math.sin(c * 1.5 + o) * 0.05, 0, Math.sin(c * 1.1 + o * 2) * 0.05);
    } });
    for (let i = 0; i < 7; i++) {
      let c = i / 7 * H0 * 2 + o, l = 0.26 + 0.07 * (i % 2), A = e0(Math.sin(c) * 0.75 + o * 0.2, 0.75, Math.cos(c) * 0.75 - 0.2), p = y(A.x, 0, A.z).normalize(), u = O(y(), A, l * 0.55), d = O(O(y(), p, l * 0.95), j, l * 0.42), f = p.clone().cross(j);
      for (let [x, M, R] of [[y(), u, 0.036], [u, d, 0.03]]) {
        let _ = M.clone().sub(x), E = _.length();
        n.principal(u0(x, f, _.normalize(), G3(E * 1.08, R), 8e-3, 2e-3));
      }
    }
    let s = hx(a46, o * 0.42, 2.12, 0);
    for (let [i, c, l, A] of [[0, 0, 0.13, 0.06], [0.07, -0.05, 0.09, 0.042], [-0.05, 0.05, 0.07, 0.034]]) {
      let p = O(O(s.p, q0, o * i), j, c), u = e0(s.n.x * 0.5, 1, s.n.z * 0.5);
      e.osso(b0(O(p, u, -0.03), u, [[0, 0], [A * 0.42, 0], [A * 0.32, l], [0, l]], 6)), e.segunda(b0(O(p, u, l - 0.045), u, [[0, 4e-3], [A, 0], [A * 0.86, A * 0.45], [A * 0.4, A * 0.78], [0, A * 0.84]], 8));
    }
  });
} }], colar: [{ op: "presas", rotulo: "Colar de presas", de: "osso", cor: XU, cores: u2, faz(a46) {
  let e = a46.em("Spine2"), t = Be(15, -1, 1, (o) => {
    let r = o * 0.44, n = 1.8 + 0.27 * Math.abs(o) ** 1.7;
    return O(a46.sobre(y(a46.cx + r, n, 0.1), e0(o * 0.4, 0.05, 1), /^(Spine|(Left|Right)Shoulder)/).p, _0, 0.022);
  });
  e.corda(Ta(t, 0.021)), t.forEach((o, r) => {
    if (r === 7 || r < 1 || r > 13) return;
    let n = r / 7 - 1, s = a46.em("Spine2", { em: O(o, j, -0.012), anima: (i, c, l) => {
      let A = Math.min(1, l.vel / 5);
      i.rotation.set(-A * 0.3 - Math.abs(Math.sin(c * 3 + r)) * A * 0.2, 0, Math.sin(c * 1.6 + r) * 0.04);
    } });
    s.principal(bE(y(0, 0, 0.012), e0(n * 0.15, -1, 0.06), 0.13 + 0.07 * (1 - Math.abs(n)), 0.026)), s.corda(Ze(y(0, 2e-3, 4e-3), q0, 0.026, 9e-3, 7, 4));
  }), e.principal(kU(O(t[7], y(0, -0.05, 0.03), 1), q0, j, _0, 0.1));
} }], cinturao: [{ op: "cacada", rotulo: "Cinto de ca\xE7ada", de: "couro", cor: "#6b3f28", cores: u2, faz(a46) {
  let e = a46.em("Hips"), t = y(a46.cx, 1.3, -0.08), o = a46.volta(t, j, 18, { serve: dx, folga: 0.02 }), r = Math.max(...o.map((n) => n.z));
  e.principal(tt(o, t, j, [[-0.055, -0.012], [-0.06, 0.016], [0.06, 0.016], [0.055, -0.012]])), e.corda(...[-0.045, 0.045].map((n) => B0(o.map((s) => {
    let i = s.clone().sub(t).setY(0).normalize();
    return O(O(s, j, n), i, 0.018);
  }), 0.01, { n: 5, fecha: true }))), e.osso(kU(y(a46.cx, 1.3, r + 0.04), q0, j, _0, 0.13));
  for (let n of [-1.2, -0.75, 0.75, 1.2, 2.3, -2.3]) {
    let s = y(Math.sin(n), 0, Math.cos(n)), i = O(a46.sobre(y(a46.cx, 1.25, -0.05), s, dx).p, s, 0.04), c = a46.em("Hips", { em: i, anima: Ft(s.z, n, s.x) });
    c.corda(ct(y(0, 0.02, 0), y(0, -0.04, 0), 0.01, 0.01, 4)), c.osso(bE(y(0, -0.04, 0), e0(0, -1, 0), 0.15, 0.027));
  }
} }], tanga: [{ op: "pele", rotulo: "Tanga de pele", de: "couro", cor: "#7a4a2c", cores: u2, faz(a46) {
  let e = xa(9);
  for (let r of [1, -1]) for (let [n, s, i] of r > 0 ? [[-0.1, 0.42, 0.13], [0.1, 0.36, 0.13], [0, 0.52, 0.16]] : [[-0.13, 0.46, 0.16], [0.13, 0.42, 0.16], [0, 0.56, 0.18]]) {
    let c = a46.sobre(y(a46.cx + n, 1.17, -0.08), y(0, 0, r), dx).p.add(y(0, 0, r * (0.03 + (n ? 0 : 0.026)))), l = a46.em("Hips", { em: c, anima: Ft(r, n * 8 + r) }), A = 5, p = Be(A, 1, -1, (u, d) => [u * i * (1 - 0.15 * Math.abs(u)), -s * (0.82 + 0.2 * e()) + (d % 2 ? 0.07 : 0)]);
    l.principal(u0(y(), y(r, 0, 0), j, [[-i * 0.8, 0.03], [i * 0.8, 0.03], [i, -s * 0.45], ...p, [-i, -s * 0.45]], 0.016, 5e-3)), n || l.corda(...[-0.1, -0.2, -0.3].map((u) => B0([y(-0.045, u - 0.02, r * 0.016), y(0.045, u + 0.02, r * 0.016)], 7e-3, { n: 4 })), B0([y(0, -0.05, r * 0.014), y(0, -0.36, r * 0.014)], 6e-3, { n: 4 }));
  }
  let t = y(a46.cx, 1.19, -0.08), o = a46.volta(t, j, 16, { serve: dx, folga: 0.022 });
  a46.em("Hips").corda(Ta([...o, o[0]], 0.022));
} }], ombreira: [{ op: "menir", rotulo: "Menires gravados", de: "corpo", cores: u2, faz(a46) {
  $0((e, t) => {
    let o = a46.em(t + "Shoulder"), r = a46.r[t + "Arm"];
    for (let [n, s, i, c, l] of [[-0.2, 0.32, 0.2, -0.1, 1], [-0.04, 0.42, 0.24, 0.1, 2], [0.1, 0.28, 0.19, 0.3, 3]]) {
      let A = a46.sobre(y(r.x + e * n, r.y, r.z), j, new RegExp(`${t}(Arm|Shoulder)|Spine2`)).p, p = e0(e * c, 1, -0.12), u = e0(0.12 * e, 0, 1), d = O(A, p, s * 0.36);
      if (o.principal(H2(d, u, p.clone().addScaledVector(u, -p.dot(u)).normalize(), i, s, 0.1, l * 3 + e)), o.musgo(Na(O(A, j, 0), 0.075, l + e * 5, 0.5)), l === 2) {
        let f = e0(e, -e * c * e, 0).multiplyScalar(1), x = O(d, f, 0.062);
        o.energia(u0(O(x, p, 0.02), u, p, [[-0.05, -0.02], [-0.02, -0.02], [0, 0.05], [0.02, -0.02], [0.05, -0.02], [0.012, 0.1], [-0.012, 0.1]], 0.014, 2e-3), u0(O(x, p, -0.06), u, p, [[-0.05, -0.012], [0.05, -0.012], [0.05, 0.012], [-0.05, 0.012]], 0.014, 2e-3));
      }
    }
  });
} }, { op: "cristais", rotulo: "Coroas de \xE2mbar", de: "cristal", cor: "#ffb52a", cores: u2, faz(a46) {
  $0((e, t) => {
    let o = a46.em(t + "Ombreira"), r = a46.r[t + "Arm"], n = xa(5 + e);
    for (let [s, i, c] of [[0, -0.12, 0.3], [0.06, 0.12, 0.27], [0.16, 0, 0.42], [0.28, -0.13, 0.28], [0.32, 0.11, 0.24], [0.4, 0, 0.2]]) {
      let l = a46.sobre(y(r.x + e * s, r.y, r.z + i), e0(e * 0.1, 1, i * 1.5), new RegExp(`${t}(Arm|Shoulder)|Spine2`)).p, A = e0(e * (s - 0.05) * 1.7, 1, i * 2.6);
      o.principal(xo(O(l, A, -0.05), A, c, 0.05 + c * 0.09, 6)), o.corpo(Na(l, 0.09, s * 50 + i * 9 + e, 0.55));
    }
  });
} }], bracal: [{ op: "grilhao", rotulo: "Grilh\xF5es partidos", de: "metal", cor: $U, cores: u2, faz(a46) {
  $0((e, t) => {
    let o = new RegExp(`^${t}ForeArm$`), r = a46.em(t + "ForeArm"), n = a46.r[t + "ForeArm"], s = a46.r[t + "Hand"];
    for (let A of [0.42, 0.78]) {
      let p = n.clone().lerp(s, A), u = a46.volta(p, q0, 14, { serve: o, folga: 0.018, R: 0.6 });
      r.principal(tt(u, p, q0, [[-0.05, -0.012], [-0.05, 0.026], [-0.034, 0.036], [0.034, 0.036], [0.05, 0.026], [0.05, -0.012]])), u.forEach((d, f) => {
        if (f % 2) return;
        let x = d.clone().sub(p).normalize();
        r.osso(b0(O(d, x, 0.03), x, [[0, 0], [0.024, 0], [0.016, 0.02], [0, 0.024]], 6));
      });
    }
    let i = n.clone().lerp(s, 0.6), c = a46.sobre(i, e0(0, -0.2, 1), o, 0.7).p, l = null;
    for (let A = 0; A < 4; A++) {
      let p = a46.em(t + "ForeArm", { em: l ? y(0, 0, 0.088) : O(c, _0, 0.01), pai: l, anima: (u, d, f) => {
        let x = Math.min(1, f.vel / 5);
        u.rotation.set((A ? -0.05 : -0.12) + Math.sin(d * (2 + x * 6) - A * 0.7 + e) * (0.08 + x * 0.22), Math.sin(d * 1.7 + A) * 0.12, 0);
      } });
      p.principal(Ze(y(0, 0, 0.044), A % 2 ? q0 : j, 0.046, 0.0145, 8, 5)), l = p;
    }
  });
} }] };
var p8 = /^(Spine|Hips|Neck)/, QU = "#e2d6bd", ZU = "#b98a45", xr0 = "#4a3226", J1 = { osso: QU, metal: ZU, couro: xr0, papel: "#d9cba6", segunda: "#7c1620", corda: "#8f7a58" }, fx = (a46, e = 2.49) => a46.em("Cartola", { em: y(a46.cx, e, 0.02), anima: (t, o, r) => {
  let n = Math.min(1, r.vel / 5.5);
  t.rotation.set(-0.03 - n * 0.05, 0, 0.03 + Math.sin(o * 1.1) * 0.01);
} }), mx = (a46, e, t, o = 1) => Be(a46, 0, H0 * 2 * (a46 - 1) / a46, (r) => y(Math.sin(r) * e, t, Math.cos(r) * e * o)), vE = (a46, e, t, o, r = 0.016) => $t((n, s) => {
  let i = -n * H0 * 2, c = e + (t(i) - e) * s;
  return y(Math.sin(i) * c, o(i) * s * s, Math.cos(i) * c);
}, a46, 4, r), Mr0 = (a46, e, t, o) => [b0(a46, e, [[0, 0], [t, 0], [t, o * 0.72], [t * 0.5, o * 0.86], [t * 0.5, o * 0.94], [0, o * 0.94]], 7)], gx = (a46, e, t, o = 0.02) => O(a46.sobre(y(a46.cx + e, t, 0), _0, p8).p, _0, o), JU = { cartola: [{ op: "ossos", rotulo: "Cartola de ossos", de: "pano", cor: "#2b2930", cores: J1, faz(a46) {
  let e = fx(a46);
  e.principal(vE(24, 0.12, (t) => 0.262 + 0.02 * Math.cos(t * 2), (t) => 0.026 * Math.sin(t) ** 2 - 0.018 * Math.cos(t) ** 2), b0(y(), j, [[0.166, 0], [0.156, 0.06], [0.15, 0.2], [0.165, 0.335], [0.172, 0.36], [0.156, 0.372], [0, 0.366]], 14)), e.segunda(tt(mx(14, 0.161, 0.045), y(0, 0.045, 0), j, [[-0.032, -8e-3], [-0.032, 8e-3], [0.032, 4e-3], [0.032, -0.01]]));
  for (let t = 0; t < 12; t++) {
    let o = t / 12 * H0 * 2 + 0.26, r = y(Math.sin(o), 0, Math.cos(o)), n = O(y(0, 0.045, 0), r, 0.172), s = 0.026;
    e.osso(ct(O(n, j, -s), O(n, j, s), 65e-4, 65e-4, 5), ...[-1, 1].flatMap((i) => {
      let c = r.clone().cross(j);
      return [-1, 1].map((l) => pt(O(O(n, j, i * s), c, l * 7e-3), 98e-4, 0));
    }));
  }
  e.osso(...[0.14, 0.2, 0.26].map((t) => b0(y(0, t, 0.147), e0(0, 0, 1), [[0, 0], [0.016, 0], [0.013, 0.012], [0, 0.013]], 7))), e.preto(u0(y(0.16, 0.05, -0.02), e0(0, 0, 1), e0(0.42, 1, -0.3), qr(0.36, 0.036), 0.01, 3e-3), u0(y(0.164, 0.045, 0.02), e0(0.1, 0, 1), e0(0.62, 1, -0.05), qr(0.27, 0.03), 0.01, 3e-3)), e.energia(pt(y(0.176, 0.052, 0), 0.021, 1));
} }, { op: "larga", rotulo: "Chap\xE9u de m\xE9dico", de: "couro", cor: "#2f2a2c", cores: J1, faz(a46) {
  let e = fx(a46);
  e.principal(vE(26, 0.12, (t) => 0.36 + 0.015 * Math.sin(t * 3 + 1), (t) => -0.03 - 0.02 * Math.sin(t * 2 + 0.6) + 0.02 * Math.cos(t), 0.018), b0(y(), j, [[0.168, 0], [0.166, 0.07], [0.148, 0.12], [0.08, 0.146], [0, 0.148]], 13)), e.couro(tt(mx(13, 0.169, 0.034), y(0, 0.034, 0), j, [[-0.022, -8e-3], [-0.022, 9e-3], [0.022, 8e-3], [0.022, -0.01]])), e.metal(B0([y(-0.036, 4e-3, 0.186), y(0.036, 4e-3, 0.186), y(0.036, 0.066, 0.181), y(-0.036, 0.066, 0.181)], 75e-4, { n: 4, fecha: true }), ct(y(0, 0.036, 0.184), y(0.04, 0.036, 0.188), 5e-3, 5e-3, 4));
} }, { op: "tricornio", rotulo: "Tric\xF3rnio", de: "pano", cor: "#26303c", cores: J1, faz(a46) {
  let e = fx(a46), t = (i) => 0.2 + 0.105 * Math.max(0, Math.cos(i * 3)) ** 1.6, o = (i) => 0.15 * (1 - Math.max(0, Math.cos(i * 3)) ** 0.8) + 0.02;
  e.principal($t((i, c) => {
    let l = -i * H0 * 2, A = 0.13 + (t(l) - 0.13) * Math.sin(c * H0 / 2) ** 0.7;
    return y(Math.sin(l) * A, o(l) * c ** 1.8 - 4e-3, Math.cos(l) * A);
  }, 36, 5, 0.016), b0(y(), j, [[0.166, 0], [0.16, 0.07], [0.12, 0.125], [0.05, 0.146], [0, 0.148]], 12)), e.metal(B0(Be(36, 0, H0 * 2 * 35 / 36, (i) => y(Math.sin(i) * (t(i) + 2e-3), o(i) + 2e-3, Math.cos(i) * (t(i) + 2e-3))), 85e-4, { n: 4, fecha: true }));
  let r = y(Math.sin(H0 / 3) * 0.212, 0.1, Math.cos(H0 / 3) * 0.212), n = e0(Math.sin(H0 / 3), -0.1, Math.cos(H0 / 3)), s = j.clone().cross(n).normalize();
  e.osso(Tr(r, s, j, 0.022, 0.09, 0.014, 3e-3), Tr(O(r, j, 0.014), s, j, 0.064, 0.021, 0.014, 3e-3));
} }, { op: "coco", rotulo: "Coco com lentes", de: "pano", cor: "#2a2529", cores: J1, faz(a46) {
  let e = fx(a46);
  e.principal(vE(24, 0.12, () => 0.226, (t) => 0.034 * Math.sin(t) ** 2 - 0.012 * Math.cos(t) ** 2), b0(y(), j, [[0.168, 0], [0.172, 0.07], [0.158, 0.13], [0.12, 0.178], [0.06, 0.2], [0, 0.205]], 14)), e.couro(tt(mx(14, 0.171, 0.045), y(0, 0.045, 0), j, [[-0.018, -8e-3], [-0.018, 9e-3], [0.018, 9e-3], [0.018, -8e-3]])), $0((t) => {
    let o = e0(t * 0.42, 0.12, 1), r = y(t * 0.062, 0.052, 0.158);
    e.metal(b0(r, o, [[0, 0], [0.046, 0], [0.05, 0.02], [0.044, 0.044], [0.034, 0.044], [0.034, 0.03], [0, 0.03]], 10)), e.energia(b0(O(r, o, 0.028), o, [[0, 0], [0.034, 0], [0.022, 0.012], [0, 0.015]], 9));
    for (let n = 0; n < 5; n++) {
      let s = n / 5 * H0 * 2, [i, c] = [j.clone().cross(o).normalize(), j];
      e.preto(pt(O(O(O(r, o, 0.044), i, Math.cos(s) * 0.04), c, Math.sin(s) * 0.04), 55e-4, 0));
    }
  }), e.metal(ct(y(-0.022, 0.054, 0.19), y(0.022, 0.054, 0.19), 75e-4, 75e-4, 5));
} }], cruz: [{ op: "relogio", rotulo: "Rel\xF3gio de \xF3bitos", de: "metal", cor: ZU, cores: J1, faz(a46) {
  let e = gx(a46, 0.06, 2.03, 0.034), t = a46.em("Cruz", { em: y(e.x, e.y + 0.075, e.z), anima: (s, i, c) => {
    let l = Math.min(1, c.vel / 5);
    s.rotation.set(-l * 0.35 - 0.02, 0, Math.sin(i * (1.5 + l * 5)) * (0.05 + l * 0.1));
  } }), o = y(0, -0.075, 0);
  t.principal(b0(O(o, _0, -0.014), _0, [[0, 0], [0.062, 0], [0.068, 0.012], [0.062, 0.026], [0.054, 0.026], [0.054, 0.018], [0, 0.018]], 14), b0(y(0, -0.012, 0), j, [[0, 0], [0.013, 0], [0.013, 0.014], [0, 0.016]], 6), Ze(y(0, 0.016, 0), _0, 0.016, 45e-4, 8, 4)), t.papel(b0(O(o, _0, 2e-3), _0, [[0, 0], [0.053, 0], [0.053, 4e-3], [0, 4e-3]], 14));
  for (let s = 0; s < 12; s++) {
    let i = s / 12 * H0 * 2;
    t.preto(Tr(y(Math.sin(i) * 0.043, o.y + Math.cos(i) * 0.043, 8e-3), e0(Math.cos(i), -Math.sin(i), 0), e0(Math.sin(i), Math.cos(i), 0), 4e-3, s % 3 ? 8e-3 : 0.014, 3e-3, 5e-4));
  }
  a46.em("Cruz", { pai: t, em: y(0, o.y, 0.011), anima: (s, i) => s.rotation.set(0, 0, Math.floor(i) * 0.5236 + 0.5236 * Math.min(1, i % 1 * 9)) }).energia(u0(y(0, 0, 0), q0, j, [[-5e-3, -0.012], [5e-3, -0.012], [25e-4, 0.036], [0, 0.042], [-25e-4, 0.036]], 4e-3, 5e-4));
  let n = gx(a46, -0.13, 1.98, 0.02);
  a46.em("Spine2").principal(Ca(y(e.x - 2e-3, e.y + 0.092, e.z), n, 11, 0.0105, 34e-4, 0.075));
} }, { op: "relicario", rotulo: "Relic\xE1rio carmim", de: "osso", cor: QU, cores: J1, faz(a46) {
  let e = gx(a46, 0.05, 2.02, 0.045), t = a46.em("Cruz", { em: y(e.x, e.y + 0.1, e.z), anima: (o, r, n) => {
    let s = Math.min(1, n.vel / 5);
    o.rotation.set(-s * 0.3, 0, Math.sin(r * (1.4 + s * 5)) * (0.04 + s * 0.1));
  } });
  t.energia(b0(y(0, -0.155, 0), j, [[0, 0], [0.03, 0.022], [0.038, 0.05], [0.024, 0.088], [0, 0.125]], 7)), t.principal(...Be(4, 0.4, 0.4 + H0 * 1.5, (o) => {
    let r = y(Math.sin(o), 0, Math.cos(o));
    return B0([y(0, -0.028, 0), O(y(0, -0.05, 0), r, 0.034), O(y(0, -0.105, 0), r, 0.05), O(y(0, -0.158, 0), r, 0.026)], [0.013, 0.012, 9e-3, 2e-3], { n: 5, liso: 2 });
  }), b0(y(0, -0.036, 0), j, [[0, 0], [0.022, 4e-3], [0.017, 0.024], [0, 0.03]], 7)), t.metal(Ze(y(0, 4e-3, 0), _0, 0.013, 4e-3, 8, 4)), $0((o) => a46.em("Spine2").metal(Ca(y(e.x, e.y + 0.108, e.z), gx(a46, 0.02 + o * 0.13, 2.15, 0.03), 6, 95e-4, 32e-4, 0.01)));
} }], ombreira: [{ op: "corvo", rotulo: "Corvo de estima\xE7\xE3o", de: "pano", cor: Dc, cores: { ...J1, metal: "#c79a45" }, faz(a46) {
  let e = a46.r.LeftArm, t = a46.sobre(y(e.x + 0.1, e.y, e.z + 0.02), j, /Left(Arm|Shoulder)|Spine2/);
  KU(a46), df(a46, "LeftOmbreira", O(t.p, j, 0.07), 0.5, 1.35, true);
} }, { op: "couro", rotulo: "Ombreiras de couro", de: "couro", cor: "#3d2c28", cores: J1, faz(a46) {
  KU(a46);
} }], dorso: [{ op: "alambique", rotulo: "Alambique de viagem", de: "metal", cor: "#a8683a", cores: J1, faz(a46) {
  let e = a46.sobre(y(a46.cx, 1.86, -0.1), y(0, 0, -1), p8).p.z, t = a46.em("Spine2"), o = e - 0.17;
  t.principal(b0(y(a46.cx, 1.56, o), j, [[0, 0], [0.1, 5e-3], [0.135, 0.05], [0.14, 0.15], [0.105, 0.215], [0.05, 0.25], [0.04, 0.31], [0.062, 0.33], [0, 0.345]], 12), B0([y(a46.cx, 1.9, o), y(a46.cx + 0.03, 1.98, o), y(a46.cx + 0.13, 1.97, o), y(a46.cx + 0.2, 1.88, o)], [0.022, 0.02, 0.016, 0.014], { n: 6, liso: 3 }), B0(Be(30, 0, 1, (r) => y(a46.cx + 0.2 + Math.cos(r * H0 * 8) * 0.042, 1.88 - 0.26 * r, o + Math.sin(r * H0 * 8) * 0.042)), 0.0125, { n: 5 })), t.couro(...[1.62, 1.74].map((r) => {
    let n = y(a46.cx, r, o);
    return tt(mx(12, 0.142, 0).map((s) => s.add(n)), n, j, [[-0.014, -6e-3], [-0.014, 9e-3], [0.014, 9e-3], [0.014, -6e-3]]);
  }), Tr(y(a46.cx, 1.74, e - 0.03), q0, j, 0.3, 0.42, 0.03, 8e-3)), t.energia(b0(y(a46.cx, 1.66, o - 0.128), y(0, 0, -1), [[0, 0], [0.052, 0], [0.05, 0.016], [0, 0.03]], 10), ...Mr0(y(a46.cx + 0.2, 1.5, o), j, 0.036, 0.12)), t.osso(Ze(y(a46.cx, 1.66, o - 0.142), _0, 0.056, 0.011, 12, 5)), t.preto(ct(y(a46.cx + 0.2, 1.615, o), y(a46.cx + 0.2, 1.64, o), 0.02, 0.018, 6)), $0((r) => t.couro(B0([y(a46.cx + r * 0.13, 1.93, e - 0.02), y(a46.cx + r * 0.17, 2.12, e + 0.02)], 0.014, { n: 4 })));
} }, { op: "caixao", rotulo: "Caix\xE3o a tiracolo", de: "madeira", cor: "#4a2f22", cores: J1, faz(a46) {
  let e = a46.sobre(y(a46.cx, 1.8, -0.1), y(0, 0, -1), p8).p.z, t = a46.em("Spine2"), o = e0(0.42, 1, 0), r = e0(-1, 0.42, 0), n = y(a46.cx, 1.8, e - 0.09), s = [[-0.1, -0.4], [0.1, -0.4], [0.16, 0.18], [0.1, 0.38], [-0.1, 0.38], [-0.16, 0.18]];
  t.principal(u0(n, r, o, s, 0.12, 0.012), u0(O(n, _0, -0.072), r, o, s.map(([i, c]) => [i * 0.86, c * 0.93]), 0.03, 8e-3)), t.osso(Tr(O(O(n, _0, -0.094), o, 0.02), r, o, 0.03, 0.3, 0.018, 4e-3), Tr(O(O(n, _0, -0.094), o, 0.08), r, o, 0.15, 0.03, 0.018, 4e-3)), t.metal(...[[-0.105, 0.17], [0.105, 0.17], [-0.07, -0.33], [0.07, -0.33], [-0.07, 0.31], [0.07, 0.31]].map(([i, c]) => b0(O(O(O(n, r, i), o, c), _0, -0.086), y(0, 0, -1), [[0, 0], [0.014, 0], [9e-3, 0.012], [0, 0.014]], 6))), t.couro(...[-0.2, 0.14].map((i) => Tr(O(O(n, o, i), _0, 0.01), r, o, i < 0 ? 0.29 : 0.335, 0.034, 0.2, 6e-3)));
} }], cinturao: [{ op: "grimorio", rotulo: "Cinto do tratado", de: "couro", cor: "#4a3226", cores: { ...J1, segunda: "#6e1a22" }, faz(a46) {
  let e = a46.em("Hips"), t = y(a46.cx, 1.56, 0.02), o = a46.volta(t, j, 18, { serve: p8, folga: 0.065 }), r = Math.max(...o.map((s) => s.z));
  e.principal(tt(o, t, j, [[-0.03, -0.01], [-0.03, 0.012], [0.03, 0.012], [0.03, -0.01]])), e.metal(B0([y(a46.cx - 0.042, 1.522, r + 0.018), y(a46.cx + 0.042, 1.522, r + 0.018), y(a46.cx + 0.042, 1.598, r + 0.018), y(a46.cx - 0.042, 1.598, r + 0.018)], 8e-3, { n: 4, fecha: true }));
  let n = (s) => {
    let i = y(Math.sin(s), 0, Math.cos(s));
    return [a46.em("Hips", { em: O(a46.sobre(y(a46.cx, 1.53, 0.02), i, p8).p, i, 0.075), anima: Ft(i.z, s, i.x) }), i, i.clone().cross(j).negate()];
  };
  {
    let [s, i, c] = n(1.15), l = O(y(0, -0.15, 0), i, 0.035);
    s.segunda(Tr(O(l, i, 0.03), c, j, 0.15, 0.2, 0.012, 3e-3), Tr(O(l, i, -0.03), c, j, 0.15, 0.2, 0.012, 3e-3), Tr(O(l, c, -0.074), i, j, 0.07, 0.2, 0.012, 3e-3)), s.papel(Tr(O(l, c, 4e-3), c, j, 0.132, 0.18, 0.05, 2e-3)), s.metal(...[-0.055, 0.055].map((A) => Tr(O(O(l, j, A), c, 0.03), c, j, 0.09, 0.016, 0.078, 3e-3))), s.energia(u0(O(l, i, 0.038), c, j, [[0, 0.036], [0.024, 0], [0, -0.036], [-0.024, 0]], 0.01, 2e-3)), s.principal(...[-1, 1].map((A) => Tr(O(y(0, -0.028, 0).add(O(y(), i, 0.03)), c, A * 0.045), c, j, 0.018, 0.08, 0.012, 3e-3)));
  }
  {
    let [s, i, c] = n(-1.05);
    s.metal(Ze(y(0, -0.05, 0).add(O(y(), i, 0.012)), i, 0.042, 6e-3, 12, 4), ...[-0.5, 0, 0.45].flatMap((l, A) => {
      let p = e0(c.x * l, -1, c.z * l), u = O(O(y(0, -0.05, 0), p, 0.042), i, 0.012 + A * 8e-3), d = 0.12 + 0.02 * A, f = O(u, p, d), x = p.clone().cross(i);
      return [Ze(O(u, p, 0.016), i, 0.018, 55e-4, 8, 4), ct(O(u, p, 0.032), f, 55e-4, 55e-4, 4), Tr(O(O(f, p, -0.01), x, 0.013), x, p, 0.026, 0.01, 7e-3, 1e-3), Tr(O(O(f, p, -0.03), x, 0.01), x, p, 0.02, 9e-3, 7e-3, 1e-3)];
    }));
  }
} }] };
function KU(a46) {
  $0((e, t) => {
    let o = a46.em(t + "Ombreira"), r = a46.r[t + "Arm"], n = new RegExp(`${t}(Arm|Shoulder)|Spine2`);
    [[-0.02, 0.09], [0.07, 0.08], [0.15, 0.07]].forEach(([s, i], c) => {
      let l = Be(9, -1.35, 1.35, (A) => {
        let p = y(0, Math.cos(A), Math.sin(A));
        return O(a46.sobre(y(r.x + e * s, r.y, r.z), p, n, 0.45).p, p, 0.052 - c * 0.012);
      });
      if (o.couro($t((A, p) => {
        let u = A * 8, d = Math.min(7, Math.floor(u)), f = l[d].clone().lerp(l[d + 1], u - d);
        return e > 0 ? O(O(f, q0, i * (1 - p) - i * 0.2), j, -0.028 * (1 - p)) : O(O(f, q0, -i * p + i * 0.2), j, -0.028 * p);
      }, 8, 2, 0.014)), c < 2) for (let A of [1, 4, 7]) {
        let p = l[A].clone().sub(y(r.x + e * s, r.y, r.z)).normalize();
        o.metal(b0(O(O(l[A], q0, e * i * 0.5), j, -0.012), p, [[0, 0], [0.012, 0], [8e-3, 0.012], [0, 0.014]], 6));
      }
    });
  });
}
var xE = /^(Spine|Hips|Neck)/, vx = "#d67a3e", Rr0 = "#4a4862";
var xA = { metal: vx, segunda: "#3a2884", papel: "#f1ece0", corda: "#d8c08a", couro: "#2a2838" }, bx = (a46, e) => [[-e * 0.5, 0], [e * 0.35, a46 * 0.02], [e * 0.05, a46 * 0.34], [e * 0.75, a46 * 0.38], [e * 0.1, a46], [e * 0.02, a46 * 0.56], [-e * 0.62, a46 * 0.5]], eH = (a46, e, t, o = 1) => [0, 1, 2, 3].map((r) => u0(y(0, (-0.03 - r * 0.052) * o, 0).addScaledVector(e, (r % 2 ? 0.022 : -0.022) * o).addScaledVector(t, 4e-3 * r), e, e0(e.x * (r % 2 ? 0.25 : -0.25), 1, e.z * (r % 2 ? 0.25 : -0.25)), [[-0.03, -0.034], [0.03, -0.034], [0.03, 0.034], [-0.03, 0.034]].map((n) => n.map((s) => s * o)), 6e-3, 1e-3)), tH = { topo: [{ op: "crescente", rotulo: "Lua de cobre", de: "metal", cor: vx, cores: xA, faz(a46) {
  let e = O(a46.sobre(y(a46.cx, 2.66, 0), e0(0, 0.35, 1), /^Head$/).p, _0, 0.012), t = a46.em("Head"), o = e0(0, 1, -0.16), r = 14, n = [...Be(r, -2.05, 2.05, (s) => [Math.sin(s) * 0.2, 0.2 - Math.cos(s) * 0.2]), ...Be(r, 1.9, -1.9, (s) => [Math.sin(s) * 0.168, 0.232 - Math.cos(s) * 0.168])];
  t.principal(u0(e, q0, o, n, 0.018, 4e-3)), t.metal(b0(O(e, o, 0.012), _0, [[0, -0.01], [0.034, -6e-3], [0.034, 0.012], [0.022, 0.022], [0, 0.022]], 8)), t.energia(b0(O(e, o, 0.012), _0, [[0, 0.016], [0.021, 0.018], [0.012, 0.034], [0, 0.036]], 6));
} }, { op: "chifres", rotulo: "Chifres de oni", de: "metal", cor: Rr0, cores: xA, faz(a46) {
  $0((e) => {
    let t = a46.sobre(y(a46.cx + e * 0.08, 2.62, 0.06), e0(e * 0.7, 0.8, 0.45), /^Head$/).p, o = a46.em("Head"), r = [O(t, e0(e * 0.7, 0.8, 0.45), -0.03), y(t.x + e * 0.075, t.y + 0.085, t.z + 0.045), y(t.x + e * 0.1, t.y + 0.2, t.z + 0.05), y(t.x + e * 0.065, t.y + 0.315, t.z + 0.03)];
    o.principal(B0(r, [0.04, 0.034, 0.024, 0.012], { n: 7, liso: 4 })), o.energia(b0(r[3], e0(-e * 0.4, 1, -0.2), [[0.012, -0.01], [0.013, 0.01], [0, 0.07]], 6));
    for (let [n, s] of [[1, 0.038], [2, 0.029]]) {
      let i = r[n + 1].clone().sub(r[n - 1]).normalize();
      o.metal(Ze(r[n], i, s, 9e-3, 9, 5), Ze(O(r[n], i, 0.024), i, s * 0.93, 7e-3, 9, 5));
    }
  });
} }, { op: "penacho", rotulo: "Penacho de raio", de: "cristal", cor: "#5aa8ff", cores: xA, faz(a46) {
  for (let e = 0; e < 5; e++) {
    let t = 0.5 - e * 0.42, o = e0(0, Math.cos(t), Math.sin(t)), r = a46.sobre(y(a46.cx, 2.58, 0.02), o, /^Head$/).p, n = 0.12 + 0.045 * e, s = a46.em("Head", { em: r, anima: (c, l, A) => {
      let p = Math.min(1, A.vel / 5);
      c.rotation.set(-p * 0.12 + Math.sin(l * 9 + e * 1.7) * 0.025, 0, Math.sin(l * 13 + e) * 0.03);
    } }), i = e0(0, o.y, o.z - 0.55);
    s.principal(u0(O(y(), i, -0.015), i.clone().cross(q0).negate(), i, bx(n, 0.075), 0.016, 3e-3)), s.metal(b0(O(y(), o, -0.02), o, [[0, 0], [0.024, 0], [0.018, 0.03], [0, 0.034]], 6));
  }
} }], costas: [{ op: "tambores", rotulo: "Tambores do trov\xE3o", de: "metal", cor: vx, cores: { ...xA, segunda: "#8a2434" }, faz(a46) {
  let e = y(a46.cx, 2.3, -0.36), t = a46.em("Spine2"), o = 0.47;
  t.couro(ct(y(a46.cx, 2.12, -0.24), y(a46.cx, 2.12, -0.38), 0.03, 0.026, 7), B0([y(a46.cx - 0.2, 1.95, -0.38), y(a46.cx, 2.12, -0.385), y(a46.cx + 0.2, 1.95, -0.38)], 0.018, { n: 5 })), t.principal(B0(Be(26, -2.45, 2.45, (r) => y(e.x + Math.sin(r) * o, e.y + Math.cos(r) * o, e.z)), 0.017, { n: 6 })), Be(7, -2.3, 2.3, (r, n) => {
    let s = y(e.x + Math.sin(r) * o, e.y + Math.cos(r) * o, e.z), i = a46.em("Spine2", { em: s, anima: (c, l, A) => {
      let p = Math.max(0, Math.sin(l * 2.2 - n * 0.55)) ** 12;
      c.scale?.setScalar?.(1 + p * 0.07);
    } });
    i.segunda(b0(y(0, 0, -0.055), _0, [[0.062, 0], [0.082, 0.02], [0.088, 0.055], [0.082, 0.09], [0.062, 0.11]], 11)), i.papel(...[1, -1].map((c) => b0(y(0, 0, c * 0.05), y(0, 0, c), [[0, 0], [0.064, 0], [0.062, 8e-3], [0, 9e-3]], 11))), i.principal(...[-0.052, 0.052].map((c) => Ze(y(0, 0, c), _0, 0.067, 85e-4, 11, 5))), i.energia(...[1, -1].flatMap((c) => [0, 1, 2].map((l) => {
      let A = l / 3 * H0 * 2, p = e0(Math.sin(A), Math.cos(A), 0);
      return u0(O(O(y(0, 0, c * 0.06), p, 0.016), p.clone().cross(_0), 0), p.clone().cross(y(0, 0, c)).negate(), p, [[-0.011, 0], [0.011, 0], [0.016, 0.016], [-4e-3, 0.034], [2e-3, 0.014]], 6e-3, 1e-3);
    })));
  });
} }, { op: "asas", rotulo: "Asas de descarga", de: "cristal", cor: "#4f9bff", cores: xA, faz(a46) {
  let e = a46.em("Spine2");
  e.metal(b0(y(a46.cx, 2.12, -0.3), y(0, 0, -1), [[0, -0.05], [0.1, -0.05], [0.11, 0], [0.085, 0.035], [0, 0.045]], 10)), e.energia(u0(y(a46.cx, 2.05, -0.353), y(-1, 0, 0), j, bx(0.14, 0.06), 0.014, 2e-3)), $0((t) => [[1.05, 0.52], [0.62, 0.6], [0.14, 0.5], [-0.32, 0.36]].forEach(([o, r], n) => {
    let s = a46.em("Spine2", { em: y(a46.cx + t * 0.075, 2.17 - n * 0.04, -0.33 - 0.012 * n), anima: (l, A, p) => {
      let u = Math.min(1, p.vel / 5.5);
      l.rotation.set(0, t * (0.35 + u * 0.28 + Math.sin(A * 1.6 + n * 0.6) * 0.04), -t * (0.05 * n * u) + Math.sin(A * 11 + n * 2) * 8e-3);
    } }), i = e0(t * Math.cos(o), Math.sin(o), 0), c = e0(-t * Math.sin(o) * -1, t * Math.cos(o) * t * -1, 0);
    s.principal(u0(y(), c, i, bx(r, 0.13), 0.016, 4e-3)), s.metal(b0(O(y(), i, -0.02), i, [[0, 0], [0.026, 0], [0.034, 0.03], [0.02, 0.075], [0, 0.08]], 6));
  }));
} }], ombreira: [{ op: "sode", rotulo: "Sode laqueado", de: "pano", cor: "#3a2884", cores: { ...xA, segunda: "#d8c08a" }, faz(a46) {
  $0((e, t) => {
    let o = a46.em(t + "Arm"), r = a46.r[t + "Arm"], n = new RegExp(`${t}(Arm|Shoulder)|Spine2`);
    [0, 1, 2, 3].forEach((s) => {
      let i = -0.03 + s * 0.078, c = y(r.x + e * i, r.y, r.z), l = Be(9, -1.2, 1.2, (p) => {
        let u = y(0, Math.cos(p), Math.sin(p));
        return O(a46.sobre(c, u, n, 0.45).p, u, 0.04 + 6e-3 * (3 - s));
      }), A = 0.105;
      o.principal($t((p, u) => {
        let d = p * 8, f = Math.min(7, Math.floor(d)), x = l[f].clone().lerp(l[f + 1], d - f), M = e > 0 ? 1 - u : u;
        return O(O(x, q0, e * A * M), j, 0.012 * M);
      }, 8, 1, 0.014)), o.metal(B0(l.map((p) => O(O(p, q0, e * A), j, 0.012)), 8e-3, { n: 4 })), s && o.segunda(...[1, 3, 5, 7].map((p) => {
        let u = l[p].clone().sub(c).normalize();
        return B0([O(O(l[p], q0, e * 0.012), u, 0.012), O(O(l[p], q0, e * 0.075), u, 0.017)], 65e-4, { n: 4 });
      }));
    });
  });
} }, { op: "tesla", rotulo: "Bobinas de Tesla", de: "metal", cor: vx, cores: xA, faz(a46) {
  $0((e, t) => {
    let o = a46.em(t + "Shoulder"), r = a46.r[t + "Arm"], n = new RegExp(`${t}(Arm|Shoulder)|Spine2`);
    [[-0.05, 0.2, 1], [0.06, 0.13, 0.78]].forEach(([s, i, c]) => {
      let l = e0(e * 0.3 + e * s, 1, -0.12), A = O(a46.sobre(y(r.x + e * s, r.y, r.z), j, n).p, l, -0.015);
      o.couro(b0(A, l, [[0, 0], [0.085 * c, 0], [0.075 * c, 0.035], [0.034 * c, 0.05], [0.026 * c, i + 0.03], [0, i + 0.03]], 8));
      for (let p = 0; p < 4; p++) o.principal(Ze(O(A, l, 0.06 + p * i * 0.2), l, (0.05 - p * 5e-3) * c, 0.0125 * c, 11, 5));
      o.metal(Ze(O(A, l, i + 0.015), l, 0.05 * c, 0.016 * c, 12, 6)), o.energia(pt(O(A, l, i + 0.045), 0.036 * c, 1));
    });
  });
} }], cachecol: [{ op: "shimenawa", rotulo: "Corda sagrada", de: "corda", cor: "#d8c08a", cores: xA, faz(a46) {
  let e = y(a46.cx, 2.36, -0.01), t = a46.volta(e, e0(0, 1, 0.22), 16, { serve: /^(Neck|Spine2|Head)$/, folga: 0.035, R: 0.4 });
  a46.em("Spine2").principal(...[0, 1, 2].map((n) => B0(t.flatMap((s, i) => [0, 1, 2].map((c) => {
    let l = t[(i + 1) % 16], A = s.clone().lerp(l, c / 3), p = A.clone().sub(e).normalize(), u = (i * 3 + c) / 48 * H0 * 2 * 9 + n * H0 * 2 / 3;
    return O(O(A, p, Math.cos(u) * 0.02), j, Math.sin(u) * 0.02);
  })), 0.0235, { n: 5, fecha: true }))), t.map((n, s) => [n, s]).filter(([n]) => n.z > 0.02 && Math.abs(n.x - a46.cx) < 0.2).sort((n, s) => n[0].x - s[0].x).map(([n]) => n).forEach((n, s) => {
    let i = y(n.x - a46.cx, 0, n.z).normalize();
    a46.em("Spine2", { em: O(O(n, j, -0.03), i, 0.02), anima: (l, A, p) => {
      let u = Math.min(1, p.vel / 5);
      l.rotation.set(-u * 0.5 + Math.sin(A * (2 + u * 6) + s) * (0.06 + u * 0.12) - 0.08, 0, Math.sin(A * 1.7 + s * 2) * 0.05);
    } }).papel(...eH(4, e0(i.z, 0, -i.x), i, 0.72));
  });
} }], faixa: [{ op: "obi", rotulo: "Obi com papel sagrado", de: "pano", cor: "#e8e2d4", cores: { ...xA, segunda: "#3a2884" }, faz(a46) {
  let e = y(a46.cx, 1.68, 0.01), t = a46.volta(e, j, 18, { serve: xE, folga: 0.016 }), o = Math.max(...t.map((s) => s.z)), r = a46.em("Hips");
  r.principal(tt(t, e, j, [[-0.07, -0.01], [-0.074, 0.014], [0.07, 0.012], [0.066, -0.01]]));
  let n = t.map((s) => O(s, s.clone().sub(e).setY(0).normalize(), 0.03));
  r.corda(Ta([...n, n[0]], 0.022)), r.metal(b0(y(a46.cx, 1.68, o + 0.03), _0, [[0, 0], [0.05, 0], [0.054, 0.018], [0.036, 0.03], [0, 0.03]], 8)), r.energia(u0(y(a46.cx, 1.645, o + 0.063), q0, j, bx(0.075, 0.034), 0.01, 2e-3));
  for (let s of [-0.85, -0.42, 0.42, 0.85]) {
    let i = y(Math.sin(s), 0, Math.cos(s)), c = O(a46.sobre(y(a46.cx, 1.62, 0.01), i, xE).p, i, 0.05);
    a46.em("Hips", { em: c, anima: Ft(i.z, s * 3, i.x) }).papel(...eH(4, y(i.z, 0, -i.x), i, 1.05));
  }
  for (let [s, i, c] of [[1, 0, 0.62], [-1, -0.05, 0.5], [-1, 0.06, 0.6]]) {
    let l = a46.sobre(y(a46.cx + i, 1.6, 0), y(0, 0, s), xE).p.add(y(0, 0, s * 0.03)), A = a46.em("Hips", { em: l, anima: Ft(s, i * 20 + s) });
    A.segunda(u0(y(), y(s, 0, 0), j, [[-0.055, 0.02], [0.055, 0.02], [0.075, -c * 0.94], [0, -c], [-0.075, -c * 0.94]], 0.01, 2e-3)), A.principal(u0(y(0, 0, s * 3e-3), y(s, 0, 0), j, [[-0.068, -c * 0.8], [0.068, -c * 0.8], [0.07, -c * 0.86], [-0.07, -c * 0.86]], 0.013, 1e-3));
  }
} }] };
var el = /^(Spine|Hips|Neck)/, d4 = y(0, 0, -1), nH = /^Head$/, ME = "#b08a4c", MA = "#4b484b", RE = "#26232c", SE = "#4a3328", sH = /UpLeg|Hips/, aH = /^(Spine|Hips)|UpLeg/, mn = { segunda: "@rosto:.62", corpo: "@pele:.6", junta: "@junta:.7" }, h4 = (a46, e, t, o = 0.014, r = "segunda") => a46[r](b0(e, t, [[0, 0], [o, 0], [o * 0.7, o * 0.7], [0, o * 0.85]], 6)), iH = (a46, e) => [[-0.5 * e, 0], [0.5 * e, 0], [e, 0.26 * a46], [0.62 * e, 0.56 * a46], [0.16 * e, a46], [-0.16 * e, 0.68 * a46], [-0.5 * e, 0.78 * a46], [-0.94 * e, 0.36 * a46]], d8 = (a46, e, t, o, r, n = 0.02) => u0(a46, e, t, iH(o, r), n, 4e-3), oH = (a46, e, t, o, r, n = 0, s = 3, i = 0) => {
  let c = a46.em(e, { em: t, anima: (l, A, p) => {
    let u = p.pressao || 0;
    l.scale.set(1 + 0.08 * Math.sin(A * 9 + n), 1 + 0.16 * Math.sin(A * 11.3 + n * 2) + u * 0.35, 1 + 0.08 * Math.cos(A * 8.1 + n)), l.rotation.set(0, Math.sin(A * 2.3 + n) * 0.3, i);
  } });
  for (let l = 0; l < s; l++) {
    let A = l / s * H0 + n, p = y(Math.cos(A), 0, Math.sin(A));
    c.energia(d8(O(y(), p, (l % 2 ? 1 : -1) * r * 0.16), p, j, o * (1 - 0.16 * l), r));
  }
  return c;
}, Qc = (a46, e, t) => {
  let o = a46.r[e + "Arm"], r = new RegExp(`Spine2|${e}(Arm|Shoulder)`);
  return { o, S: r, P: (n, s, i = 0) => {
    let c = y(o.x + t * n, o.y, o.z), l = y(0, Math.cos(s), Math.sin(s));
    return O(c, l, Math.max(0.06, a46.sobre(c, l, r, 0.45).p.sub(c).dot(l)) + i);
  }, N: (n, s = 0.35) => e0(t * s, Math.cos(n), Math.sin(n)) };
}, Zc = (a46, e, t, o, r, n, s, i = 0.024, c = 6) => {
  let l = Be(c + 1, -r, r, (p) => p * e);
  return { g: $t((p, u) => {
    let d = Math.min(c, Math.round(p * c));
    return a46.P(t + (o - t) * u, l[d], n + (s - n) * u - (d === 0 || d === c ? 0.012 : 0));
  }, c, 2, i), beira: l.map((p) => a46.P(o, p, s + 4e-3)) };
}, yE = (a46, e, t = "corpo") => {
  let o = a46.r[e + "Arm"].x, r = new RegExp(`^${e}(Arm|Shoulder)$`);
  a46.casca(t, (n, s, i) => r.test(i) && Math.abs(n.x - a46.cx) < Math.abs(o - a46.cx) + 0.19 && n.y > 1.93, 0.013);
}, u8 = 1.05, rH = (a46, e, t = -0.1, o = 0.02) => {
  let r = a46.m.cab;
  return a46.sobre(y(r.x + e * 0.02, r.y + t, r.c + o), e0(e, 0.1, 0), nH).p;
}, Sr0 = (a46, e, t, o, r, n, s = 9e-3) => {
  for (let i = 0; i + 1 < n.length; i++) {
    let c = O(O(O(e, t, n[i][0]), o, n[i][1]), r, 2e-3), l = O(O(O(e, t, n[i + 1][0]), o, n[i + 1][1]), r, 2e-3);
    a46.energia(ct(c, l, s, s * 0.7, 4));
  }
}, RA = (a46, e, t, o, r) => y(a46.cx + e, t, o * (r + Math.max(...[1.47, 1.42, 1.37, 1.31, 1.25].map((n) => o * a46.sobre(y(a46.cx + e, n, 0), y(0, 0, o), sH).p.z)))), cH = { topo: [{ op: "chifres", rotulo: "Chifres de obsidiana", de: "cristal", cor: RE, cores: mn, faz(a46) {
  let e = a46.em("Head");
  $0((t) => {
    let o = rH(a46, t, -0.09, -0.01), r = [y(-t * 0.03, 0, 0), y(t * 0.085, 0.02, -0.02), y(t * 0.175, 0.1, -0.055), y(t * 0.19, 0.225, -0.05), y(t * 0.125, 0.345, 0)].map((n) => n.add(o));
    e.principal(B0(r, [0.05, 0.05, 0.04, 0.025, 1e-3], { n: 5, liso: 2 })), e.segunda(b0(O(r[0], e0(t, 0.1, 0), 0.02), e0(t, 0.12, -0.05), [[0.02, 0], [0.066, 2e-3], [0.07, 0.034], [0.05, 0.05], [0.02, 0.05]], 7));
    for (let [n, s] of [[1, 0.35], [2, 0.1], [2, 0.75]]) {
      let i = r[n].clone().lerp(r[n + 1], s), c = r[n + 1].clone().sub(r[n]);
      e.energia(Ze(i, c, 0.047 - n * 4e-3 - s * 0.012, 75e-4, 7));
    }
  });
} }, { op: "coroa", rotulo: "Coroa de ferro em brasa", de: "metal", cor: MA, cores: mn, faz(a46) {
  let e = a46.m.cab, t = a46.em("Head"), o = e0(0, 1, -0.2), r = y(e.x, e.y - 0.135, e.c - 0.01), n = 12, s = a46.volta(r, o, n, { serve: nH, folga: 0.026, giro: 0.5 });
  t.principal(tt(s, r, o, [[-0.026, -0.012], [-0.026, 0.014], [0.026, 0.022], [0.026, -0.012]])), s.forEach((i, c) => {
    let l = i.clone().sub(r), A = l.addScaledVector(o, -l.dot(o)).normalize(), p = o.clone().cross(A).normalize(), u = c % 2 ? 0.085 : 0.17, d = e0(A.x * 0.5, 1, A.z * 0.5 - 0.1);
    t.principal(u0(O(i, A, 8e-3), p, d, [[-0.03, -0.014], [0.03, -0.014], [0.022, u * 0.45], [0, u], [-0.022, u * 0.45]], 0.02, 6e-3)), c % 2 === 0 ? t.energia(u0(O(i, A, 0.026), p, o, Dt(0.014, 4), 0.012, 2e-3)) : h4(t, O(i, A, 0.022), A, 0.011);
  });
} }, { op: "halo", rotulo: "Halo do sol", de: "metal", cor: ME, cores: mn, faz(a46) {
  let e = a46.m.cab, t = y(e.x, e.y + 0.02, e.t - 0.15);
  a46.em("Head").segunda(ct(y(e.x, e.y - 0.2, e.t + 0.02), y(t.x, t.y - 0.2, t.z), 0.018, 0.014, 5));
  let r = a46.em("Head", { em: t, anima: (n, s, i) => {
    n.rotation.z = s * (0.25 + (i.pressao || 0) * 0.8);
  } });
  r.principal(Ze(y(), _0, 0.2, 0.017, 18), Ze(y(), _0, 0.27, 9e-3, 18));
  for (let n = 0; n < 12; n++) {
    let s = n / 12 * H0 * 2, i = y(Math.cos(s), Math.sin(s), 0), c = y(-i.y, i.x, 0), l = n % 2 ? 0.1 : 0.17;
    r.principal(u0(O(y(), i, 0.205), c, i, [[-0.022, 0], [0.022, 0], [0.028, l * 0.3], [0, l], [-0.028, l * 0.3]], 0.014, 4e-3)), n % 2 && r.energia(u0(O(y(), i, 0.236), c, i, Nr(0.02, 4, 0.5), 0.022, 3e-3));
  }
} }, { op: "carneiro", rotulo: "Chifres de carneiro", cor: "@pele:.8", cores: mn, faz(a46) {
  let e = a46.em("Head");
  $0((t) => {
    let o = rH(a46, t, -0.1, -0.03), r = 0.142, n = 0.3, s = o.clone().add(y(t * 0.015, -Math.sin(n) * r + 0.03, -Math.cos(n) * r)), i = Be(12, 0, 1, (l) => {
      let A = n + l * 5.5, p = r - l * 0.062;
      return y(s.x + t * (-0.03 + 0.2 * l ** 0.5), s.y + Math.sin(A) * p, s.z + Math.cos(A) * p);
    }), c = i.map((l, A) => 0.06 * (1 - (A / 11) ** 1.7) + 2e-3);
    e.principal(B0(i, c, { n: 6 })), e.segunda(b0(O(o, q0, -t * 0.03), e0(t, 0.35, 0.1), [[0.02, 0], [0.07, 0], [0.074, 0.035], [0.05, 0.052], [0.02, 0.052]], 8));
    for (let l of [1, 3, 5, 7]) e.energia(Ze(i[l].clone().lerp(i[l + 1], 0.5), i[l + 1].clone().sub(i[l]), (c[l] + c[l + 1]) / 2 + 2e-3, 72e-4, 7));
    for (let l of [2, 4, 6, 8]) e.segunda(Ze(i[l].clone().lerp(i[l + 1], 0.2), i[l + 1].clone().sub(i[l]), c[l] + 1e-3, 85e-4, 7));
  });
} }], ombreiras: [{ op: "vulcao", rotulo: "Ombreiras de vulc\xE3o", cor: "@pele:.8", cores: mn, faz(a46) {
  $0((e, t) => {
    yE(a46, t);
    let o = Qc(a46, t, e), r = a46.naPele(o.S, false, o.P(0, 0), e * u8), n = Zc(o, e, -0.13, 0.2, 1.35, 0.03, 0.036), s = xa(3 + e);
    r.segunda(n.g), r.junta(B0(n.beira, 0.011, { n: 4 }));
    let i = o.P(0.01, 0, 0), c = e0(e * 0.24, 1, 0), [l, A] = Xt(c), p = e > 0 ? 0.17 : 0.12, u = e > 0 ? 0.16 : 0.13;
    r.principal(b0(O(i, c, -0.03), c, [[0, 0], [u, 0], [u * 0.82, p * 0.35], [u * 0.62, p * 0.75], [u * 0.42, p], [u * 0.3, p * 0.93], [0, p * 0.7]], 8)), r.energia(b0(O(i, c, p * 0.62 - 0.03), c, [[0, 0], [u * 0.33, 0], [u * 0.31, p * 0.26], [0, p * 0.3]], 7));
    for (let f = 0; f < 4; f++) {
      let x = f / 4 * H0 * 2 + 0.5, M = (R) => y().addScaledVector(l, Math.cos(x + R)).addScaledVector(A, Math.sin(x + R));
      r.energia(B0([[0.43, 1, 0], [0.64, 0.72, 0.12], [0.82, 0.36, -0.06], [0.97, 0.06, 0.05]].map(([R, _, E]) => O(O(O(i, c, -0.03 + p * _), M(E), u * R), c, 4e-3)), [0.016, 0.013, 0.013, 8e-3], { n: 4 }));
    }
    for (let f = 0; f < 6; f++) {
      let x = -1.05 + f * 0.42, M = o.P(0.14 + s() * 0.03, x, 0.034);
      r.principal(xo(O(M, o.N(x, 0.8), -0.02), o.N(x, 0.8 + s() * 0.3), 0.09 + s() * 0.06, 0.03, 5));
    }
    let d = o.P(0, 0);
    oH(a46, t + "Arm", O(i, c, p * 0.72).sub(d).applyAxisAngle(_0, e * u8).add(d), e > 0 ? 0.2 : 0.14, 0.055, e, 3, e * (u8 + 0.1));
  });
} }, { op: "obsidiana", rotulo: "Cacos de obsidiana", de: "metal", cor: RE, cores: mn, faz(a46) {
  $0((e, t) => {
    yE(a46, t);
    let o = Qc(a46, t, e), r = a46.naPele(o.S, false, o.P(0, 0), e * u8), n = Zc(o, e, -0.13, 0.19, 1.35, 0.026, 0.034), s = xa(8 + e), i = e > 0 ? 1 : 0.76;
    r.segunda(n.g), r.energia(B0(n.beira, 85e-4, { n: 4 }));
    for (let [c, l, A, p] of [[0, 0, 0.33, 0.055], [0.05, 0.5, 0.26, 0.048], [0.05, -0.5, 0.27, 0.048], [-0.06, 0.46, 0.2, 0.04], [-0.06, -0.46, 0.21, 0.04], [0.12, 0.12, 0.22, 0.044], [0.12, 0.95, 0.17, 0.038], [0.12, -0.95, 0.17, 0.038]]) {
      let u = e0(e * (0.3 + c * 4), Math.cos(l), Math.sin(l) + (s() - 0.5) * 0.2), d = O(o.P(c, l, 0.01), u, -0.03);
      r.principal(xo(d, u, A * i, p * i, 5));
    }
  });
} }, { op: "placas", rotulo: "Placas de ferro em brasa", de: "metal", cor: MA, cores: mn, faz(a46) {
  $0((e, t) => {
    yE(a46, t);
    let o = Qc(a46, t, e), r = a46.naPele(o.S, false, o.P(0.12, 0), 0), n = a46.naPele(o.S, false, o.P(0, 0), e * u8);
    for (let [u, d, f] of [[0.13, 0.24, 0.016], [0.05, 0.16, 0.038]]) {
      let x = Zc(o, e, u, d, 1.75, f, f + 0.016, 0.02, 8);
      r.principal(x.g), r.energia(B0(x.beira, 65e-4, { n: 4 }));
    }
    let s = o.P(-0.01, 0, -0.075), i = e0(e * 0.3, 1, 0), c = 0.185, [l, A] = Xt(i), p = [[0.99, 0], [1.02, 0.1], [0.94, 0.42], [0.68, 0.76], [0.32, 0.95], [0, 1]].map(([u, d]) => [u * c, d * c]);
    n.principal(b0(s, i, p, 9)), n.segunda(b0(O(s, i, -0.012), i, [[c * 0.9, 0], [c * 1.09, 0], [c * 1.1, 0.03], [c * 0.98, 0.036]], 9)), n.energia(Ze(O(s, i, c * 0.44), i, c * 0.945, 75e-4, 9));
    for (let u = 0; u < 9; u++) {
      let d = (u + 0.5) / 9 * H0 * 2, f = y().addScaledVector(l, Math.cos(d)).addScaledVector(A, Math.sin(d));
      h4(n, O(O(s, f, c * 1.06), i, 4e-3), f, 0.011);
    }
    for (let [u, d, f] of [[0, 1, 0.13], [0.62, 0.86, 0.1], [-0.62, 0.86, 0.1]]) {
      let x = i.clone().multiplyScalar(Math.cos(u)).addScaledVector(_0, Math.sin(u)).normalize();
      n.segunda(b0(O(s, x, c * d - 0.012), x, [[0, 0], [0.036, 0], [0.021, f * 0.45], [0, f]], 5));
    }
  });
} }], dorso: [{ op: "asas", rotulo: "Asas de brasa", de: "metal", cor: MA, cores: mn, faz(a46) {
  let e = a46.sobre(y(a46.cx, 2, -0.2), d4, el).p, t = a46.em("Spine2");
  t.principal(u0(O(e, d4, 0.014), q0, j, Dt(0.1, 6), 0.05, 0.012)), t.energia(u0(O(e, d4, 0.044), q0, j, Dt(0.045, 6), 0.016, 3e-3)), $0((o) => {
    let r = y(a46.cx + o * 0.1, 2.02, e.z - 0.03), n = a46.em("Spine2", { em: r, anima: (i, c, l) => {
      let A = Math.min(1, l.vel / 6), p = l.pressao || 0;
      i.rotation.set(0, o * (0.5 - p * 0.14 + A * 0.3 + Math.sin(c * 1.7) * 0.06), o * (Math.sin(c * 1.7 + 0.6) * 0.05 - A * 0.12 + p * 0.12));
    } }), s = [y(), y(o * 0.2, 0.24, -0.03), y(o * 0.46, 0.34, -0.05), y(o * 0.72, 0.26, -0.05)];
    n.principal(B0(s, [0.036, 0.032, 0.025, 6e-3], { n: 5, liso: 2 }));
    for (let i of [1, 2]) n.principal(pt(s[i], 0.044, 0));
    for (let [i, c, l, A] of [[0.99, 0.42, 0.055, 0.95], [0.82, 0.54, 0.064, 0.62], [0.64, 0.58, 0.068, 0.34], [0.47, 0.52, 0.066, 0.12], [0.31, 0.42, 0.06, -0.04]]) {
      let p = i * 3, u = Math.min(2, Math.floor(p)), d = s[u].clone().lerp(s[u + 1], p - u), f = e0(o * A, -1, 0), x = y(-f.y, f.x, 0).multiplyScalar(o), M = a46.em("Spine2", { em: d, pai: n, anima: (R, _, E) => {
        let g = E.pressao || 0;
        R.scale.set(1, 1 + 0.07 * Math.sin(_ * 8.5 + i * 9) + g * 0.16, 1), R.rotation.z = o * Math.sin(_ * 3.1 + i * 7) * 0.045;
      } });
      M.energia(d8(y(), x, f, c, l, 0.016)), M.principal(u0(O(y(0, 0, 0), f, -0.02), x, f, [[-l * 0.55, 0], [l * 0.55, 0], [l * 0.6, c * 0.14], [0, c * 0.3], [-l * 0.6, c * 0.14]], 0.03, 6e-3));
    }
  });
} }, { op: "chamines", rotulo: "Chamin\xE9s de lava", cor: "@pele:.8", cores: mn, faz(a46) {
  let e = a46.sobre(y(a46.cx, 2.04, -0.2), d4, el).p, t = a46.em("Spine2"), o = e.z - 0.05;
  t.segunda(u0(y(a46.cx, 2.03, o + 0.02), q0, j, [[-0.2, -0.17], [0.2, -0.17], [0.25, 0.04], [0.16, 0.17], [-0.16, 0.17], [-0.25, 0.04]], 0.09, 0.02)), Sr0(t, y(a46.cx, 2, o - 0.026), q0, j, d4, [[-0.12, -0.12], [-0.03, -0.03], [0.03, -0.07], [0.12, 0.05], [0.08, 0.13]], 0.011);
  for (let [r, n, s, i, c] of [[-0.17, 2.1, 0.34, 0.075, -0.4], [0.17, 2.1, 0.4, 0.082, 0.36], [0, 2.14, 0.24, 0.062, 0.02]]) {
    let l = y(a46.cx + r, n, o - 0.04), A = e0(c, 1, -0.62);
    t.principal(b0(O(l, A, -0.06), A, [[0, 0], [i * 1.15, 0], [i * 0.95, s * 0.4], [i * 0.78, s * 0.8], [i * 0.92, s * 0.86], [i * 0.86, s], [i * 0.5, s], [i * 0.46, s * 0.86], [0, s * 0.84]], 7)), t.energia(b0(O(l, A, -0.06 + s * 0.85), A, [[0, 0], [i * 0.48, 0], [i * 0.44, s * 0.08], [0, s * 0.1]], 7), Ze(O(l, A, s * 0.3), A, i * 0.98, 9e-3, 8)), oH(a46, "Spine2", O(l, A, s * 0.88 - 0.02), 0.2, i * 0.6, r * 9, 3);
  }
} }, { op: "ancora", rotulo: "Bola de ferro", de: "metal", cor: MA, cores: { ...mn, metal: "#6b6462" }, faz(a46) {
  let e = a46.em("Spine2"), t = a46.sobre(y(a46.cx, 1.96, -0.2), d4, el).p, o = O(t, d4, 0.15);
  e.principal(b0(O(o, j, -0.17), j, [[0, 0], [0.1, 0.026], [0.155, 0.09], [0.175, 0.17], [0.155, 0.25], [0.1, 0.314], [0, 0.34]], 9));
  for (let r of [e0(0, 0.2, -1), e0(1, 0.1, -0.35), e0(-1, 0.1, -0.35), e0(0.6, 0.85, -0.5), e0(-0.6, 0.85, -0.5), e0(0.55, -0.8, -0.6), e0(-0.55, -0.8, -0.6)]) e.segunda(b0(O(o, r, 0.155), r, [[0, 0], [0.036, 0], [0.02, 0.05], [0, 0.105]], 5));
  for (let r of [e0(0.9, 1, 0), e0(-0.9, 1, 0)]) {
    let n = a46.volta(y(a46.cx, 1.98, 0), r, 26, { serve: /^Spine/, folga: 0.018 });
    e.metal(Mo(n, 0.047, 0.015, 85e-4, { fecha: true }));
  }
  e.metal(Ze(y(a46.cx, o.y + 0.17, o.z), q0, 0.034, 0.011, 8));
} }], cinturao: [{ op: "sol", rotulo: "Fivela do sol", de: "metal", cor: ME, cores: { ...mn, couro: SE }, faz(a46) {
  let e = a46.em("Hips"), t = 1.545, o = y(a46.cx, t, 0.01), r = a46.volta(o, j, 16, { serve: el, folga: 0.014 });
  e.couro(tt(r, o, j, [[-0.052, -6e-3], [-0.052, 0.016], [0.052, 0.016], [0.052, -6e-3]]));
  let n = a46.sobre(y(a46.cx, t, 0.2), _0, el).p.add(y(0, 0, 0.034));
  e.principal(u0(n, q0, j, Nr(0.15, 12, 0.72), 0.03, 0.01), b0(O(n, _0, 6e-3), _0, [[0, 0], [0.094, 0], [0.086, 0.024], [0.07, 0.03], [0, 0.03]], 12)), e.energia(b0(O(n, _0, 0.03), _0, [[0, 0], [0.062, 0], [0.05, 0.018], [0, 0.026]], 8)), r.forEach((s, i) => {
    let c = y(s.x - a46.cx, 0, s.z).normalize();
    c.z > 0.7 || i % 2 || e.principal(u0(O(s, c, 0.024), j.clone().cross(c), j, Dt(0.036, 6), 0.02, 6e-3));
  });
} }, { op: "cranio", rotulo: "Cr\xE2nio de lava", de: "osso", cor: "#8d8078", cores: { ...mn, couro: SE, preto: "#0f0c0f" }, faz(a46) {
  let e = a46.em("Hips"), t = 1.545, o = y(a46.cx, t, 0.01), r = a46.volta(o, j, 16, { serve: el, folga: 0.014 });
  e.couro(tt(r, o, j, [[-0.05, -6e-3], [-0.05, 0.016], [0.05, 0.016], [0.05, -6e-3]]));
  let n = a46.sobre(y(a46.cx, t, 0.2), _0, el).p.add(y(0, 0, 0.03)), s = 0.13, i = (c, l, A, p, u, d) => e[d](u0(n.clone().add(y(c * s, l * s, A * s)), q0, j, p.map(([f, x]) => [f * s, x * s]), u * s, 0.05 * s));
  i(0, 0.25, 0.05, [[-0.5, 0.75], [0.5, 0.75], [0.82, 0.35], [0.7, -0.2], [0.34, -0.46], [-0.34, -0.46], [-0.7, -0.2], [-0.82, 0.35]], 0.5, "principal"), i(0, 0.58, 0.3, [[-0.4, 0.3], [0.4, 0.3], [0.56, -0.12], [0, -0.3], [-0.56, -0.12]], 0.2, "principal"), i(0, -0.5, 0.1, [[-0.36, 0.2], [0.36, 0.2], [0.28, -0.16], [0.1, -0.3], [-0.1, -0.3], [-0.28, -0.16]], 0.34, "segunda"), i(0, -0.14, 0.33, [[-0.1, -0.1], [0.1, -0.1], [0, 0.14]], 0.08, "energia");
  for (let c of [1, -1]) i(c * 0.35, 0.24, 0.3, [[-0.2, -0.02], [0, -0.17], [0.22, 0.04], [0.2, 0.18], [-0.15, 0.08]].map(([l, A]) => [l * c, A]), 0.12, "energia"), e.principal(B0([y(c * 0.55, 0.7, 0.05), y(c * 1, 0.85, 0.12), y(c * 1.15, 1.3, 0.28)].map((l) => l.multiplyScalar(s).add(n)), [0.2 * s, 0.15 * s, 0.01 * s], { n: 5, liso: 2 }));
  for (let c of [-0.24, -0.08, 0.08, 0.24]) e.principal(Bo(n.clone().add(y(c * s, -0.3 * s, 0.32 * s)), y(0, -1, 0.05), 0.26 * s, 0.075 * s, 4));
} }, { op: "correntes", rotulo: "Correntes na cintura", de: "metal", cor: MA, cores: mn, faz(a46) {
  let e = a46.em("Hips");
  for (let [o, r, n] of [[1.575, 0.026, 0.07], [1.52, 0.032, -0.1]]) {
    let s = a46.volta(y(a46.cx, o, 0), e0(n, 1, 0), 20, { serve: el, folga: r });
    e.principal(Mo(s, 0.047, 0.0155, 88e-4, { fecha: true }));
  }
  let t = a46.sobre(y(a46.cx, 1.545, 0.2), _0, el).p.add(y(0, 0, 0.05));
  e.segunda(u0(t, q0, j, Dt(0.078, 6), 0.036, 0.01)), e.energia(u0(t.clone().add(y(0, 0, 0.022)), q0, j, Dt(0.04, 6), 0.014, 3e-3));
  for (let [o, r] of [[0.7, 6], [-0.7, 5], [1.35, 4], [-1.35, 3]]) {
    let n = y(Math.sin(o), 0, Math.cos(o)), s = a46.sobre(y(a46.cx, 1.53, 0), n, aH).p.addScaledVector(n, 0.05), i = a46.em("Hips", { em: s, anima: Ft(n.z, o, n.x) });
    i.principal(...Ca(y(0, 0.01, 0), y(0, -r * 0.056, 0), r, 0.0135, 88e-4)), i.energia(b0(y(0, -r * 0.056 - 0.075, 0), j, [[0, 0], [0.02, 0.03], [0.016, 0.055], [0, 0.075]], 5));
  }
} }], tanga: [{ op: "labaredas", rotulo: "Tabardo de labaredas", de: "pano", cor: "#5a1f1a", cores: { ...mn, segunda: ME }, faz(a46) {
  for (let e of [1, -1]) {
    let t = y(0, 0, e), o = RA(a46, 0, 1.47, e, 0.022);
    for (let l of [-0.13, 0.13]) o.z = e * Math.max(e * o.z, e * RA(a46, l, 1.47, e, 0.022).z);
    let r = null, n = 4, s = e > 0 ? 0.52 : 0.6, i = s / n, c = y(e, 0, 0);
    for (let l = 0; l < n; l++) {
      let A = a46.em("Hips", { em: l ? y(0, -i, 0) : o, pai: r, anima: l ? (f, x, M) => {
        let R = Math.min(1, M.vel / 6);
        f.rotation.x = e * Math.sin(x * (1.7 + R * 5) - l * 0.8) * (0.035 + R * 0.1);
      } : Ft(e, 0) }), p = 0.165 - l * 8e-3, u = 0.165 - (l + 1) * 8e-3, d = l === n - 1;
      if (r = A, A.principal(u0(y(), c, j, [[-p, 6e-3], [-u, -i], ...d ? [[-u * 0.72, -i - 0.09], [-u * 0.42, -i - 0.01], [-0.012, -i - 0.15], [u * 0.4, -i - 0.02], [u * 0.7, -i - 0.1]] : [], [u, -i], [p, 6e-3]].reverse(), 0.014, 3e-3)), $0((f) => A.segunda(u0(y(0, 0, e * 4e-3), c, j, [[f * p, 4e-3], [f * (p - 0.018), 4e-3], [f * (u - 0.018), -i], [f * u, -i]][f > 0 ? "reverse" : "slice"](), 0.018, 2e-3))), l === 2) for (let [f, x, M] of [[-0.062, 0.13, 0.03], [0.062, 0.14, 0.03], [0, 0.21, 0.042]]) A.energia(d8(y(f, -i * 0.95, e * 0.01), c, j, x, M, 0.012));
      l === 3 && A.segunda(u0(y(0, 0, e * 8e-3), c, j, [[-0.1, -0.012], [0.1, -0.012], [0.1, 0.012], [-0.1, 0.012]], 0.014, 3e-3));
    }
  }
} }, { op: "elos", rotulo: "Cortina de correntes", de: "metal", cor: MA, cores: mn, faz(a46) {
  let e = a46.em("Hips"), t = y(a46.cx, 1.475, 0.01), o = a46.volta(t, j, 16, { serve: el, folga: 0.02 });
  e.principal(tt(o, t, j, [[-0.018, -6e-3], [-0.018, 0.014], [0.018, 0.014], [0.018, -6e-3]]));
  for (let r of [1, -1]) for (let n = -3; n <= 3; n++) {
    let s = e0(n * 0.1, 0, r), i = RA(a46, n * 0.056, 1.46, r, 0.02), c = 8 - Math.abs(n), l = a46.em("Hips", { em: i, anima: Ft(r, n) });
    l.principal(...Ca(y(0, 0.01, 0), y(0, -c * 0.05, 0), c, 0.0125, 82e-4)), n % 2 === 0 ? l.energia(b0(y(0, -c * 0.05 - 0.09, 0), j, [[0, 0], [0.024, 0.04], [0.018, 0.07], [0, 0.09]], 5)) : l.segunda(b0(y(0, -c * 0.05 - 0.07, 0), j, [[0, 0], [0.018, 0.045], [0.012, 0.07], [0, 0.07]], 4));
  }
} }], placas: [{ op: "obsidiana", rotulo: "Escamas de obsidiana", de: "metal", cor: RE, cores: mn, faz(a46) {
  $0((e, t) => {
    let o = a46.em(t + "UpLeg"), r = a46.r[t + "UpLeg"].x;
    for (let n = 0; n < 4; n++) for (let s = 0; s < 6; s++) {
      let i = -0.85 + (s + n % 2 * 0.5) / 5.5 * 2.2, c = 1.1 + n * 0.095, l = y(Math.cos(i) * e, 0, Math.sin(i)), A = a46.sobre(y(r, c, 0.01), l, sH).p.addScaledVector(l, 0.014 + n * 8e-3), p = e0(l.x * 0.16, -1, l.z * 0.16), u = p.clone().cross(l).normalize();
      o[(s + n) % 4 ? "principal" : "segunda"](u0(A, u, p, [[-0.05, -0.02], [0.05, -0.02], [0.056, 0.05], [0, 0.13], [-0.056, 0.05]], 0.018, 7e-3)), (s * 2 + n) % 5 === 0 && o.energia(u0(O(O(A, l, 0.011), p, 0.03), u, p, [[-7e-3, -0.03], [7e-3, -0.03], [0, 0.05]], 8e-3, 1e-3));
    }
  });
} }, { op: "laminas", rotulo: "Tassetas de ferro", de: "metal", cor: MA, cores: mn, faz(a46) {
  let e = y(a46.cx, 1.475, 0.01), t = a46.em("Hips"), o = a46.volta(e, j, 16, { serve: el, folga: 0.012 });
  t.segunda(tt(o, e, j, [[-0.022, -6e-3], [-0.022, 0.018], [0.022, 0.018], [0.022, -6e-3]])), $0((r, n) => {
    let s = a46.em(n + "UpLeg");
    for (let [i, c, l] of [[0.55, 0.31, 0.078], [1.12, 0.36, 0.088], [1.72, 0.34, 0.084]]) {
      let A = y(Math.sin(i) * r, 0, Math.cos(i)), p = a46.sobre(e.clone().add(y(0, -0.03, 0)), A, aH).p.addScaledVector(A, 0.034), u = j.clone().cross(A), d = Math.min(0.34, a46.rampa(p, A, c, /Hips|UpLeg/)) + 0.04, f = e0(-A.x * d, 1, -A.z * d), x = (M, R) => O(O(p, f, M), A, R);
      for (let M = 0; M < 3; M++) {
        let R = -M * c * 0.3, _ = l * (1 + M * 0.08);
        s.principal(u0(x(R, 0.018 - M * 8e-3), u, f, [[-_, -c * 0.36], [-_ * 0.4, -c * 0.42], [0, -c * (M === 2 ? 0.55 : 0.44)], [_ * 0.4, -c * 0.42], [_, -c * 0.36], [_, 0.012], [-_, 0.012]], 0.018, 5e-3)), M < 2 && s.energia(u0(x(R - c * 0.4, 0.02 - M * 8e-3), u, f, [[-_ * 0.8, 0], [_ * 0.8, 0], [_ * 0.8, 7e-3], [-_ * 0.8, 7e-3]], 0.014, 1e-3));
      }
      h4(s, x(-0.03, 0.03), A, 0.014);
    }
  });
} }], correntes: [{ op: "rubro", rotulo: "Correntes ao rubro", de: "metal", cor: MA, cores: mn, faz(a46) {
  let e = a46.em("Spine2");
  for (let o of [e0(0.85, 1, 0.05), e0(-0.85, 1, -0.05)]) {
    let r = a46.volta(y(a46.cx, 1.98, 0), o, 24, { serve: /^Spine/, folga: 0.026 });
    Mo(r, 0.058, 0.02, 0.0115, { fecha: true }).forEach((n, s) => e[s % 4 === 1 ? "energia" : "principal"](n));
  }
  let t = a46.sobre(y(a46.cx, 1.98, 0.1), _0, /^Spine/).p.add(y(0, 0, 0.05));
  e.segunda(u0(t, q0, j, Dt(0.066, 6), 0.036, 0.01)), e.energia(u0(O(t, _0, 0.02), q0, j, Dt(0.034, 6), 0.014, 3e-3));
} }, { op: "amuletos", rotulo: "Colar de brasas", de: "osso", cor: "#b8aa92", cores: { ...mn, couro: SE }, faz(a46) {
  let e = a46.em("Spine2"), t = /^(Spine|Neck)|Shoulder/, o = Be(15, -1.25, 1.25, (n) => {
    let s = a46.cx + Math.sin(n) * 0.2, i = 2.2 - (Math.cos(n) - 0.3) * 0.22;
    return a46.sobre(y(s, i, 0.05), _0, t, 0.5).p.add(y(0, 0, 0.02));
  });
  e.couro(B0(o, 95e-4, { n: 5 })), o.forEach((n, s) => {
    if (s === 7 || s < 1 || s > 13) return;
    let i = 0.055 + (7 - Math.abs(s - 7)) * 7e-3;
    e.principal(b0(O(n, j, -4e-3), e0((s - 7) * 0.05, -1, 0.14), [[0, 0], [0.016, 4e-3], [0.013, i * 0.5], [0, i]], 5));
  });
  let r = a46.em("Spine2", { em: o[7], anima: (n, s, i) => {
    let c = Math.min(1, i.vel / 6);
    n.rotation.set(-0.06 + Math.sin(s * (2 + c * 6)) * (0.03 + c * 0.08), 0, Math.sin(s * 1.6) * 0.05);
  } });
  r.principal(Ze(y(0, -0.02, 0.012), q0, 0.018, 6e-3, 6)), r.segunda(b0(y(0, -0.15, 0.024), j, [[0, 0], [0.05, 0.03], [0.056, 0.062], [0.04, 0.1], [0.014, 0.12], [0, 0.12]], 6)), r.energia(u0(y(0, -0.088, 0.064), q0, j, iH(0.075, 0.026).map(([n, s]) => [n, s - 0.034]), 0.04, 4e-3));
} }, { op: "grilhoes", rotulo: "Grilh\xF5es partidos", de: "metal", cor: MA, cores: mn, faz(a46) {
  $0((e, t) => {
    let o = a46.r[t + "ForeArm"], r = a46.r[t + "Hand"], n = o.clone().lerp(r, 0.8), s = r.clone().sub(o).normalize(), i = a46.em(t + "ForeArm"), c = a46.volta(n, s, 10, { serve: new RegExp(`${t}(ForeArm|Hand)`), folga: 0.016 });
    i.principal(tt(c, n, s, [[-0.044, -6e-3], [-0.044, 0.018], [0.044, 0.018], [0.044, -6e-3]])), i.energia(tt(c, n, s, [[-7e-3, 0.016], [-7e-3, 0.024], [7e-3, 0.024], [7e-3, 0.016]])), c.forEach((p, u) => {
      if (u % 2) return;
      let d = p.clone().sub(n);
      d.addScaledVector(s, -d.dot(s)).normalize();
      for (let f of [-0.028, 0.028]) h4(i, O(O(p, d, 0.016), s, f), d, 0.01);
    });
    let l = a46.sobre(n, e0(0, -0.3, -1), new RegExp(`${t}(ForeArm|Hand)`)).p, A = a46.em(t + "ForeArm", { em: l, anima: (p, u, d) => {
      let f = Math.min(1, d.vel / 6);
      p.rotation.set(-0.3 - f * 0.4 + Math.sin(u * (2.2 + f * 5) + e) * (0.08 + f * 0.16), 0, Math.sin(u * 1.7 + e) * 0.1);
    } });
    A.principal(...Ca(y(0, 0, -0.03), y(0, -0.02, -0.29), 6, 0.0145, 92e-4)), A.energia(Ze(y(0, -0.022, -0.31), q0, 0.02, 9e-3, 6));
  });
} }] };
var fm = y(0, 0, -1), d2 = "#c07c2c", lH = "#4b484b", xx = /^(Spine|Hips|Neck)/, yr0 = /UpLeg|Hips/, Jc = { preto: "#120d0f", segunda: "@rosto:.8", corpo: "@pele:.7", junta: "@junta:.8", metal: d2 }, Mx = (a46, e) => [[-e * 0.62, 0], [e * 0.62, 0], [e, a46 * 0.3], [0, a46], [-e, a46 * 0.3]], AH = (a46) => y(a46.cx, 2.56, -0.335), LE = (a46, e, t, o, r, n, s, i, c = 20) => u0(a46, e, t, [...Be(c, 0, 1, (l) => {
  let A = o + (r - o) * l;
  return [Math.sin(A) * s(l), Math.cos(A) * s(l)];
}), ...Be(c, 1, 0, (l) => {
  let A = o + (r - o) * l;
  return [Math.sin(A) * n(l), Math.cos(A) * n(l)];
})].reverse(), i, 4e-3), Rx = (a46, e, t, o, r, n, s, i, c = 12) => {
  let l = y(a46.r[e + "Hand"].x - t * (o + r) / 2, a46.r[e + "Hand"].y, a46.r[e + "Hand"].z), A = (r - o) / 2, p = a46.volta(l, q0, c, { serve: new RegExp(`${e}(ForeArm|Hand$)`), folga: n });
  return i[s](tt(p, l, q0, [[-A, -8e-3], [-A, 0.018], [A, 0.018], [A, -8e-3]])), { c: l, v: p };
}, pH = { halo: [{ op: "lua", rotulo: "Lua de ouro", de: "metal", cor: d2, cores: Jc, faz(a46) {
  let e = AH(a46), t = a46.em("Halo"), o = H0 * 0.79;
  t.principal(LE(e, q0, j, H0 - o, H0 + o, (r) => 0.3 - 0.115 * Math.sin(r * H0) ** 0.8, () => 0.31, 0.024, 26)), t.segunda(LE(O(e, _0, 6e-3), q0, j, H0 - o * 0.82, H0 + o * 0.82, (r) => 0.282 - 0.02 * Math.sin(r * H0), () => 0.292, 0.026, 22)), t.principal(ct(y(a46.cx, 2.36, -0.2), y(a46.cx, 2.34, -0.34), 0.017, 0.014, 5));
  for (let r of [-1.5, -1, -0.5, 0, 0.5, 1, 1.5]) {
    let n = H0 + r, s = 0.3 - 0.056 * Math.cos(r * 0.62), i = y(e.x + Math.sin(n) * s, e.y + Math.cos(n) * s, e.z + 0.012);
    t.energia(b0(i, _0, [[0, -2e-3], [0.019 - Math.abs(r) * 4e-3, 0], [0.011, 0.016], [0, 0.02]], 6));
  }
  for (let r of [1, -1]) {
    let n = H0 + r * o, s = y(e.x + Math.sin(n) * 0.305, e.y + Math.cos(n) * 0.305, e.z), i = a46.em("Halo", { em: s, anima: Ft(-1, r, 0) });
    i.metal(...Ca(y(0, 8e-3, 0), y(0, -0.075, 0), 3, 9e-3, 5e-3)), i.energia(b0(y(0, -0.13, 0), j, [[0, 0], [0.018, 0.024], [0.012, 0.048], [0, 0.056]], 5));
  }
} }, { op: "lancas", rotulo: "Leque de lan\xE7as", de: "metal", cor: d2, cores: Jc, faz(a46) {
  let e = AH(a46), t = a46.em("Halo");
  t.segunda(LE(e, q0, j, -2, 2, () => 0.165, () => 0.2, 0.026, 18)), t.principal(ct(y(a46.cx, 2.4, -0.2), y(a46.cx, 2.38, -0.345), 0.018, 0.014, 5), ct(y(a46.cx, 2.38, -0.335), y(a46.cx, 2.38, -0.336).add(y(0, 0, 0)), 0.014, 0.014, 5)), t.principal(B0(Be(7, 1.95, 2 * H0 - 1.95, (o) => y(e.x + Math.sin(o) * 0.182, e.y + Math.cos(o) * 0.182, e.z)), 0.013, { n: 5 })), Be(9, -1.78, 1.78, (o, r) => {
    let n = e0(Math.sin(o), Math.cos(o), 0), s = y(n.y, -n.x, 0), i = r === 4 ? 0.36 : r % 2 ? 0.2 : 0.29, c = a46.em("Halo", { em: O(e, n, 0.18), anima: (l, A, p) => {
      let u = p.halo || 0;
      l.scale.set(1, 1 + u * 0.22 + 0.02 * Math.sin(A * 2.2 + r), 1);
    } });
    c.principal(ct(y(), O(y(), n, i * 0.62), 0.011, 9e-3, 5), u0(O(y(), n, i * 0.55), s, n, Mx(i * 0.45, 0.032), 0.016, 4e-3)), c.energia(u0(O(O(y(), n, i * 0.62), _0, 7e-3), s, n, Mx(i * 0.26, 0.013), 0.012, 1e-3)), c.metal(b0(O(y(), n, i * 0.5), n, [[0, 0], [0.022, 4e-3], [0.022, 0.018], [0, 0.022]], 6));
  });
} }], ombreira: [{ op: "sois", rotulo: "S\xF3is g\xEAmeos", de: "metal", cor: d2, cores: Jc, faz(a46) {
  $0((e, t) => {
    let o = Qc(a46, t, e), r = a46.naPele(o.S, false, o.P(0.1, 0), 0), n = Zc(o, e, 0.04, 0.17, 1.5, 0.012, 0.03, 0.02, 8);
    r.corpo(n.g), r.principal(B0(n.beira, 0.01, { n: 4 }));
    let s = a46.em(t + "Shoulder"), i = e0(e * 0.62, 0.72, 0.3), c = O(o.P(0.03, 0.12, 0), i, 0), [l, A] = Xt(i), p = 0.125;
    s.corpo(b0(O(c, i, -0.05), i, [[0, 0], [p * 0.9, 0], [p * 1.02, 0.05], [0, 0.055]], 12));
    for (let u = 0; u < 12; u++) {
      let d = u / 12 * H0 * 2, f = y().addScaledVector(l, Math.cos(d)).addScaledVector(A, Math.sin(d)), x = f.clone().addScaledVector(i, 0.16).normalize();
      s.principal(u0(O(O(c, i, 8e-3), f, p * 0.92), x.clone().cross(i).normalize(), x, Mx(u % 2 ? 0.055 : 0.105, 0.021), 0.018, 5e-3));
    }
    s.principal(b0(c, i, [[0, 0], [p, 0], [p * 1.02, 0.018], [p * 0.86, 0.034], [p * 0.6, 0.03], [0, 0.03]], 14)), s.energia(b0(O(c, i, 0.026), i, [[0, 0], [p * 0.6, 0], [p * 0.58, 0.012], [0, 0.013]], 14)), s.preto(b0(O(c, i, 0.03), i, [[0, 0], [p * 0.46, 0], [p * 0.4, 0.022], [p * 0.2, 0.034], [0, 0.037]], 12));
  });
} }, { op: "lamina", rotulo: "L\xE2minas do poente", de: "metal", cor: lH, cores: Jc, faz(a46) {
  $0((e, t) => {
    let o = Qc(a46, t, e), r = a46.naPele(o.S, false, o.P(0.1, 0), 0), n = Zc(o, e, 0.02, 0.17, 1.6, 0.014, 0.032, 0.02, 8);
    r.principal(n.g), r.metal(B0(n.beira, 8e-3, { n: 4 }));
    let s = a46.em(t + "Shoulder");
    for (let [i, c, l, A] of [[5e-3, 0.34, 0.075, 0], [-0.05, 0.27, 0.064, 0.075], [-0.05, 0.27, 0.064, -0.075]]) {
      let p = o.P(i, A * 5, -0.02), u = e0(e * 0.3, 1, A * 3), d = y(u.y * e * 0.6, -u.x * e * 0.6, -0.8).normalize(), f = [[-l, 0], [l * 0.7, 0], [l * 1.15, c * 0.32], [l * 0.95, c * 0.66], [l * 0.1, c], [l * 0.28, c * 0.62], [l * 0.1, c * 0.34], [-l * 0.7, c * 0.2]];
      s.principal(u0(p, d, u, f, 0.026, 6e-3)), s.energia(B0([[l * 0.7, 0.02], [l * 1.15, c * 0.32], [l * 0.95, c * 0.66], [l * 0.1, c]].map(([x, M]) => O(O(p, d, x), u, M)), [4e-3, 55e-4, 5e-3, 15e-4], { n: 4, liso: 2 })), s.metal(b0(O(O(p, u, 0.05), d.clone().cross(u).normalize(), 0.014), d.clone().cross(u).normalize(), [[0, 0], [0.026, 0], [0.018, 0.014], [0, 0.017]], 7));
    }
  });
} }], argola: [{ op: "serpente", rotulo: "Serpente de ouro", de: "metal", cor: d2, cores: Jc, faz(a46) {
  let e = "Right", o = a46.r[e + "Arm"], r = y(o.x + -1 * 0.24, o.y, o.z), n = new RegExp(`^${e}(Arm|ForeArm)$`), s = a46.naPele(n), i = 34, c = Be(i, 0, 1, (x) => {
    let M = -0.7 + x * H0 * 4.3, R = y(r.x + -1 * (x - 0.5) * 0.17, r.y, r.z), _ = y(0, Math.cos(M), Math.sin(M));
    return O(a46.sobre(R, _, n, 0.45).p, _, 0.012);
  });
  s.principal(B0(c, (x) => 6e-3 + 0.014 * Math.min(1, x * 4), { n: 6 }));
  let l = c[0].clone(), A = c[i - 1], p = A.clone().sub(y(A.x, r.y, r.z)).normalize(), u = O(A, p, 0.028).add(y(-1 * 0.012, 0, 0)), d = e0(-1 * 0.8, p.y * 0.6, p.z * 0.6 + 0.3), [f] = Xt(d, p);
  s.principal(b0(O(u, d, -0.03), d, [[0, 0], [0.017, 4e-3], [0.03, 0.03], [0.021, 0.062], [0, 0.078]], 6));
  for (let x of [1, -1]) s.energia(pt(O(O(O(u, d, 0.016), f, 0.017), f.clone().cross(d).normalize(), x * 0.016), 75e-4));
  for (let x = 6; x < i - 3; x += 4) s.energia(pt(O(c[x], c[x].clone().sub(y(c[x].x, r.y, r.z)).normalize(), 0.018), 65e-4));
  s.metal(pt(l, 9e-3));
} }], bracal: [{ op: "grilhoes", rotulo: "Grilh\xF5es do templo", de: "metal", cor: d2, cores: Jc, faz(a46) {
  $0((e, t) => {
    let o = a46.em(t + "ForeArm");
    for (let [s, i] of [[0.055, 0.12], [0.2, 0.26]]) {
      let { c, v: l } = Rx(a46, t, e, s, i, 0.014, "principal", o);
      for (let A of [-1, 1]) o.segunda(B0(l.map((p) => O(O(p, q0, A * (i - s) / 2), p.clone().sub(c).setX(0).normalize(), 0.013)), 95e-4, { n: 4, fecha: true }));
      l.forEach((A, p) => {
        if (p % 3 === 0) {
          let u = A.clone().sub(c).setX(0).normalize();
          o.energia(b0(O(A, u, 0.016), u, [[0, 0], [0.013, 0], [8e-3, 9e-3], [0, 0.012]], 5));
        }
      });
    }
    let r = y(a46.r[t + "Hand"].x - e * 0.088, a46.r[t + "Hand"].y, a46.r[t + "Hand"].z), n = a46.sobre(r, e0(0, -1, -0.35), new RegExp(t + "ForeArm|" + t + "Hand$")).p;
    o.metal(Ze(O(n, j, -0.04), q0, 0.024, 8e-3, 8)), o.metal(...Ca(O(n, j, -0.06), O(n, j, -0.21).add(y(0, 0, -0.02)), 4, 0.0165, 85e-4));
  });
} }, { op: "garras", rotulo: "Bra\xE7ais de garra", de: "metal", cor: lH, cores: Jc, faz(a46) {
  $0((e, t) => {
    let o = a46.em(t + "ForeArm"), { c: r } = Rx(a46, t, e, 0.05, 0.2, 0.012, "principal", o), n = new RegExp(t + "ForeArm");
    Rx(a46, t, e, 0.045, 0.066, 0.02, "metal", o), Rx(a46, t, e, 0.185, 0.206, 0.02, "metal", o);
    for (let [s, i] of [[0, 0.1], [1, 0.75], [2, 1.4]]) {
      let c = y(0, Math.cos(i), -Math.sin(i)), l = a46.sobre(y(r.x - e * (s - 1) * 0.02, r.y, r.z), c, n).p, A = [O(l, c, 0.012), O(l, c, 0.075).add(y(-e * 0.055, 0, 0)), O(l, c, 0.095).add(y(-e * 0.15, 0, 0)), O(l, c, 0.075).add(y(-e * 0.235, 0, 0))];
      o.principal(B0(A, [0.028, 0.026, 0.017, 2e-3], { n: 5, liso: 2, achata: 1 })), o.energia(Ze(A[1], A[2].clone().sub(A[0]), 0.027, 6e-3, 7)), o.metal(b0(O(l, c, 4e-3), c, [[0, 0], [0.038, 0], [0.034, 0.018], [0, 0.02]], 7));
    }
  });
} }], cinto: [{ op: "mascara", rotulo: "Rosto do sol", de: "metal", cor: d2, cores: { ...Jc, couro: "#3a2622", preto: "#120d0f" }, faz(a46) {
  let e = a46.em("Hips"), t = 1.6, o = y(a46.cx, t, 0.01), r = a46.volta(o, j, 18, { serve: xx, folga: 0.014 });
  e.couro(tt(r, o, j, [[-0.05, -6e-3], [-0.05, 0.016], [0.05, 0.016], [0.05, -6e-3]]));
  for (let i of [-0.047, 0.047]) e.principal(B0(r.map((c) => O(O(c, j, i), y(c.x - o.x, 0, c.z - o.z).normalize(), 0.014)), 9e-3, { n: 4, fecha: true }));
  let n = a46.sobre(y(a46.cx, t, 0.2), _0, xx).p.add(y(0, 0, 0.04)), s = (i, c, l = 0) => n.clone().add(y(i, c, l));
  e.principal(u0(n, q0, j, Nr(0.165, 14, 0.7), 0.026, 8e-3)), e.segunda(b0(O(n, _0, 8e-3), _0, [[0, 0], [0.1, 0], [0.093, 0.02], [0.07, 0.034], [0, 0.04]], 14)), e.principal(u0(s(0, 2e-3, 0.052), q0, j, [[-0.011, -0.022], [0.011, -0.022], [7e-3, 0.05], [-7e-3, 0.05]], 0.018, 4e-3));
  for (let i of [1, -1]) e.principal(B0([s(i * 0.012, 0.045, 0.047), s(i * 0.036, 0.054, 0.045), s(i * 0.064, 0.038, 0.036)], [65e-4, 7e-3, 4e-3], { n: 4 })), e.energia(B0([s(i * 0.017, 0.014, 0.048), s(i * 0.036, 4e-3, 0.048), s(i * 0.057, 0.014, 0.04)], [3e-3, 65e-4, 3e-3], { n: 4 }));
  e.energia(B0([s(-0.03, -0.042, 0.044), s(0, -0.05, 0.05), s(0.03, -0.042, 0.044)], [3e-3, 65e-4, 3e-3], { n: 4 })), r.forEach((i, c) => {
    let l = y(i.x - a46.cx, 0, i.z).normalize();
    l.z > 0.62 || c % 2 || (e.principal(u0(O(i, l, 0.022), j.clone().cross(l), j, Nr(0.034, 8, 0.6), 0.014, 4e-3)), e.energia(b0(O(i, l, 0.03), l, [[0, 0], [0.012, 0], [7e-3, 8e-3], [0, 0.01]], 6)));
  });
} }], faixa: [{ op: "estola", rotulo: "Estola do sacerdote", de: "pano", cor: "#8e1c22", cores: { ...Jc, segunda: d2 }, faz(a46) {
  let e = a46.em("Hips"), t = y(a46.cx, 1.49, 0.01), o = a46.volta(t, j, 18, { serve: xx, folga: 0.022 });
  e.principal(tt(o, t, j, [[-0.034, -6e-3], [-0.03, 0.02], [0.03, 0.02], [0.034, -6e-3]]));
  for (let r of [1, -1]) {
    let n = RA(a46, 0, 1.47, r, 0.028);
    for (let u of [-0.1, 0.1]) n.z = r * Math.max(r * n.z, r * RA(a46, u, 1.47, r, 0.028).z);
    let s = null, i = 5, c = r > 0 ? 0.72 : 0.8, l = c / i, A = y(r, 0, 0), p = (u) => 0.105 + u * 9e-3;
    for (let u = 0; u < i; u++) {
      let d = a46.em("Hips", { em: u ? y(0, -l, 0) : n, pai: s, anima: u ? (R, _, E) => {
        let g = Math.min(1, E.vel / 6);
        R.rotation.x = r * Math.sin(_ * (1.6 + g * 4.6) - u * 0.8) * (0.03 + g * 0.09);
      } : Ft(r, r) }), f = p(u), x = p(u + 1), M = u === i - 1;
      s = d, d.principal(u0(y(), A, j, [[-f, 6e-3], [-x, -l], ...M ? [[0, -l - 0.08]] : [], [x, -l], [f, 6e-3]].reverse(), 0.014, 3e-3)), $0((R) => d.segunda(u0(y(0, 0, r * 4e-3), A, j, [[R * f, 4e-3], [R * (f - 0.016), 4e-3], [R * (x - 0.016), -l], [R * x, -l]][R > 0 ? "reverse" : "slice"](), 0.018, 2e-3))), u === 2 && (d.segunda(u0(y(0, -l * 0.5, r * 9e-3), A, j, Nr(0.082, 12, 0.6), 0.012, 2e-3)), d.preto(b0(y(0, -l * 0.5, r * 0.014), y(0, 0, r), [[0, 0], [0.036, 0], [0.032, 7e-3], [0, 9e-3]], 12)), d.energia(Ze(y(0, -l * 0.5, r * 0.017), _0, 0.038, 5e-3, 14))), M && d.segunda(u0(y(0, -l * 0.55, r * 8e-3), A, j, [[-x + 0.012, -0.012], [x - 0.012, -0.012], [x - 0.012, 0.012], [-x + 0.012, 0.012]], 0.014, 3e-3), u0(y(0, -l, r * 8e-3), A, j, [[-x, 0.012], [0, -0.09], [x, 0.012], [x - 0.02, 0.018], [0, -0.062], [-x + 0.02, 0.018]], 0.014, 2e-3));
    }
  }
} }], tassetas: [{ op: "penas", rotulo: "Penas de basalto", de: "metal", cor: "#3a3236", cores: Jc, faz(a46) {
  $0((e, t) => {
    let o = a46.em(t + "UpLeg"), r = a46.r[t + "UpLeg"].x;
    for (let n = 0; n < 3; n++) for (let s = 0; s < 5; s++) {
      let i = -0.75 + (s + n % 2 * 0.5) / 4.5 * 1.95, c = 1.14 + n * 0.115, l = y(Math.cos(i) * e, 0, Math.sin(i)), A = a46.sobre(y(r, c, 0.01), l, yr0).p.addScaledVector(l, 0.014 + n * 0.01), p = e0(l.x * 0.14, -1, l.z * 0.14), u = p.clone().cross(l).normalize(), d = 0.17;
      o.principal(u0(A, u, p, [[-0.034, -0.03], [0.034, -0.03], [0.052, d * 0.36], [0.036, d * 0.74], [0, d], [-0.036, d * 0.74], [-0.052, d * 0.36]], 0.016, 6e-3)), o.metal(B0([O(O(A, l, 0.013), p, -0.02), O(O(A, l, 0.013), p, d * 0.6)], [6e-3, 3e-3], { n: 4 })), (n === 0 || (s + n) % 2) && o.energia(u0(O(O(A, l, 9e-3), p, d * 0.8), u, p, [[-0.014, -0.02], [0.014, -0.02], [0, 0.026]], 8e-3, 1e-3));
    }
  });
} }], joelheira: [{ op: "sol", rotulo: "Sol nascente", de: "metal", cor: d2, cores: Jc, faz(a46) {
  $0((e, t) => {
    let o = a46.r[t + "Leg"], r = new RegExp(`${t}(Leg|UpLeg)$`), n = e0(e * 0.12, 0, 1), s = a46.sobre(y(o.x, o.y + 0, o.z), n, r).p.addScaledVector(n, 0.02), i = a46.em(t + "Leg"), c = j.clone().cross(n).normalize(), l = j, A = (p, u, d = 0) => O(O(O(s, c, p), l, u), n, d);
    i.corpo(u0(A(0, -0.02, -4e-3), c, l, [[-0.085, 0.03], [-0.06, -0.09], [0, -0.17], [0.06, -0.09], [0.085, 0.03]], 0.028, 9e-3)), Be(7, -1.4, 1.4, (p, u) => {
      let d = y().addScaledVector(c, Math.sin(p)).addScaledVector(l, Math.cos(p)), f = c.clone().multiplyScalar(Math.cos(p)).addScaledVector(l, -Math.sin(p));
      i.principal(u0(O(A(0, 0, 8e-3 - 0.014 * Math.cos(p)), d, 0.055), f, d, Mx(u % 2 ? 0.05 : 0.085, 0.017), 0.015, 4e-3));
    }), i.principal(b0(A(0, 0, 4e-3), n, [[0, 0], [0.066, 0], [0.064, 0.022], [0.046, 0.036], [0, 0.04]], 12)), i.energia(b0(A(0, 0, 0.036), n, [[0, 0], [0.036, 0], [0.026, 0.014], [0, 0.02]], 8)), i.metal(u0(A(0, -0.085, 0.014), c, l, [[-0.012, 0.03], [0, -0.055], [0.012, 0.03]], 0.012, 2e-3));
  });
} }], costas: [{ op: "incensarios", rotulo: "Incens\xE1rios", de: "metal", cor: d2, cores: Jc, faz(a46) {
  let e = a46.sobre(y(a46.cx, 2, -0.2), fm, xx).p, t = a46.em("Spine2");
  t.corpo(u0(O(e, fm, 0.012), q0, j, [[-0.1, -0.09], [0.1, -0.09], [0.13, 0.05], [0, 0.13], [-0.13, 0.05]], 0.05, 0.012)), t.principal(u0(O(e, fm, 0.044), q0, j, Nr(0.075, 12, 0.6), 0.016, 4e-3)), t.energia(b0(O(e, fm, 0.05), fm, [[0, 0], [0.026, 0], [0.018, 0.012], [0, 0.016]], 8)), $0((o) => {
    let r = [O(e, fm, 0.03).add(y(o * 0.07, 0.03, 0)), y(a46.cx + o * 0.26, 2.22, e.z - 0.15), y(a46.cx + o * 0.5, 2.46, e.z - 0.2), y(a46.cx + o * 0.66, 2.44, e.z - 0.18), y(a46.cx + o * 0.69, 2.35, e.z - 0.17)];
    t.principal(B0(r, [0.022, 0.02, 0.017, 0.014, 0.012], { n: 6, liso: 3 })), t.principal(pt(r[4], 0.02));
    let n = a46.em("Spine2", { em: r[4], anima: (l, A, p) => {
      let u = Math.min(1, p.vel / 5.5);
      l.rotation.set(-u * 0.5 + Math.sin(A * (1.5 + u * 4) + o) * (0.09 + u * 0.1), 0, Math.sin(A * 1.2 + o * 2) * 0.09);
    } });
    n.metal(...Ca(y(0, 0, 0), y(0, -0.15, 0), 4, 0.0135, 7e-3));
    let s = y(0, -0.37, 0), i = 0.075;
    n.principal(b0(O(s, j, 0.15), j, [[0, 0], [i * 0.95, 0], [i * 0.7, 0.03], [i * 0.3, 0.055], [0, 0.075]], 8), b0(s, j, [[0, -0.045], [0.014, -0.03], [i * 0.6, 0], [i, 0.05], [i * 0.94, 0.062], [0, 0.062]], 8));
    for (let l = 0; l < 6; l++) {
      let A = l / 6 * H0 * 2;
      n.principal(ct(y(Math.cos(A) * i * 0.92, s.y + 0.055, Math.sin(A) * i * 0.92), y(Math.cos(A) * i * 0.86, s.y + 0.155, Math.sin(A) * i * 0.86), 65e-4, 65e-4, 4));
    }
    n.energia(b0(O(s, j, 0.055), j, [[0, 0], [i * 0.7, 0], [i * 0.52, 0.035], [0, 0.055]], 7));
    let c = a46.em("Spine2", { em: O(s, j, 0.08), pai: n, anima: (l, A, p) => l.scale.set(1, 1 + 0.2 * Math.sin(A * 10 + o) + (p.pressao || 0) * 0.12, 1) });
    for (let l = 0; l < 3; l++) {
      let A = l / 3 * H0, p = y(Math.cos(A), 0, Math.sin(A));
      c.energia(d8(y(), p, j, 0.075, 0.02, 8e-3));
    }
  });
} }] };
var h8 = "#5f6470", Lr0 = "#d9a441", jn = /^(Spine|Hips|Neck)/, Sx = y(0, 0, -1), _r0 = (a46) => new RegExp(`^${a46}Hand`), uH = (a46, e, t, o, r, n, s, i = "cristal") => {
  let c = xa(s), [l, A] = Xt(t);
  a46[i](xo(O(e, t, -0.03), t, r, n, 6));
  for (let p = 0; p < o; p++) {
    let u = p / o * H0 * 2 + c(), d = t.clone().addScaledVector(l, Math.cos(u) * (0.45 + c() * 0.35)).addScaledVector(A, Math.sin(u) * (0.45 + c() * 0.35)).normalize(), f = 0.5 + c() * 0.32;
    a46[i](xo(O(O(O(e, t, -0.03), l, Math.cos(u) * n * 0.9), A, Math.sin(u) * n * 0.9), d, r * f, n * (0.62 + c() * 0.2), 5));
  }
}, f8 = (a46, e, t, o, r, n, s) => {
  let i = xa(s), [c, l] = Xt(t);
  for (let A = 0; A < r; A++) {
    let p = (A + i() * 0.5) / r * H0 * 2;
    a46.principal(Na(O(O(e, c, Math.cos(p) * o), l, Math.sin(p) * o), n * (0.8 + i() * 0.5), s + A, 0.8));
  }
}, yx = (a46) => (e) => y(e.x - a46, 0, e.z).normalize(), dH = (a46, e, t, o, r) => {
  let n = xa(r), [s, i] = Xt(e), c = t.map(([u, d], f) => Array.from({ length: o }, (x, M) => {
    let R = (M + f % 2 * 0.5) / o * H0 * 2, _ = u * (1 + (n() - 0.5) * 0.14);
    return O(O(O(a46, e, d * (1 + (n() - 0.5) * 0.1)), s, Math.cos(R) * _), i, Math.sin(R) * _);
  })), l = [];
  for (let u = 1; u < c.length; u++) for (let d = 0; d < o; d++) {
    let f = (d + 1) % o, x = c[u - 1], M = c[u];
    u % 2 ? l.push([x[d], x[f], M[d]], [x[f], M[f], M[d]]) : l.push([x[d], x[f], M[f]], [x[d], M[f], M[d]]);
  }
  let A = O(a46, e, t.at(-1)[1]), p = [...l];
  for (let u = 0; u < o; u++) {
    let d = (u + 1) % o;
    p.push([c.at(-1)[u], c.at(-1)[d], A], [c[0][d], c[0][u], a46]);
  }
  return { forma: Qh(p), tris: l };
}, hH = (a46, e, t, o, r, n, s) => {
  let i = xa(s), c = Be(5, 0, 1, (l) => [(i() - 0.5) * 0.05 * l, 0.02 - l * r]);
  return _l(a46, e, t.clone().addScaledVector(o, 0.45), o.clone().cross(t), cp(c, [n * 1.25, n * 0.75, n * 1.1]), 7e-3);
}, fH = (a46, e, t) => (o, r) => {
  let n = (r * 0.32 + e) % 1;
  o.position.set(a46.x + Math.sin(r * 0.9 + e * 9) * 0.05 * n, a46.y + n * t, a46.z - n * 0.12), o.scale.setScalar(Math.max(0.01, Math.sin(n * H0) ** 0.7)), o.rotation.y = r * 0.4 + e * 6;
}, gH = { topo: [{ op: "coroa", rotulo: "Coroa de cristais", de: "cristal", faz(a46) {
  let e = a46.m.cab, t = a46.em("Head"), o = y(e.x, e.y - 0.1, e.c), r = a46.volta(o, j, 9, { serve: /^Head$/, folga: -0.012 });
  r.forEach((n, s) => {
    let i = y(n.x - o.x, 0, n.z - o.z).normalize(), c = Math.max(0, i.z), l = Math.max(0, -i.z), A = 0.19 + c * 0.1 + l * 0.05 + s % 2 * 0.05;
    t.principal(xo(n, e0(i.x * 0.36, 1, i.z * 0.36), A, 0.042 + s % 2 * 8e-3, 6));
  }), r.forEach((n, s) => {
    let i = y(n.x - o.x, 0, n.z - o.z).normalize();
    t.corpo(Na(O(n, i, 8e-3), 0.044, s + 3, 0.8));
  });
} }, { op: "carneiro", rotulo: "Chifres de pedra", cor: "@rosto", faz(a46) {
  let e = a46.m.cab, t = a46.em("Head");
  $0((o) => {
    let n = y(e.x + o * (e.w + 0.02), e.y - 0.105, e.c + 0), s = Be(17, 0, 1, (i) => {
      let c = H0 * 0.62 + i * H0 * 2.05, l = 0.138 * (1 - i * 0.5);
      return y(n.x + o * (0.02 + i * 0.15), n.y + Math.sin(c) * l, n.z + Math.cos(c) * l);
    });
    s.unshift(y(e.x + o * 0.05, e.y - 0.05, e.c - 0.05)), t.principal(B0(s, (i) => 0.06 * (1 - i) ** 0.7 * (Math.round(i * 17) % 2 ? 1.1 : 0.88) + 4e-3, { n: 6 })), t.corpo(Na(y(e.x + o * 0.085, e.y - 0.055, e.c - 0.05), 0.075, 5 + o, 0.8));
  });
} }, { op: "cratera", rotulo: "Cratera", faz(a46) {
  let e = a46.m.cab, t = a46.em("Head"), o = y(e.x, e.y - 0.075, e.c - 0.01), r = dH(o, j, [[0.15, 0], [0.142, 0.045], [0.102, 0.12], [0.08, 0.165], [0.05, 0.13]], 9, 6);
  t.principal(r.forma), t.energia(b0(O(o, j, 0.118), j, [[0, 0], [0.062, 0], [0.06, 0.02], [0, 0.022]], 9, 0.2));
  for (let [s, [i, c]] of [[0.35, 0.12], [1.7, 0.075], [2.7, 0.1], [4.1, 0.12], [5.4, 0.08]].entries()) {
    let l = y(Math.sin(i), 0, Math.cos(i));
    t.energia(...hH(r.tris, O(O(o, j, 0.15), l, 0.09), l, j, c, 0.03, s + 3));
  }
  f8(t, O(o, j, 0.012), j, 0.135, 8, 0.036, 4);
  let n = y(o.x, o.y + 0.17, o.z);
  for (let s = 0; s < 3; s++) a46.em("Head", { em: n.clone(), anima: fH(n, s / 3, 0.32) }).papel(Na(y(), 0.042, s + 2));
}, cores: { papel: "#b9b1b8" } }, { op: "broto", rotulo: "Musgo e broto", de: "limo", faz(a46) {
  let e = a46.m.cab;
  a46.casca("principal", (n, s, i) => i === "Head" && n.y > e.y - 0.2 && s.y > -0.3, 0.016);
  let t = y(e.x - 0.03, e.y - 0.01, e.c);
  a46.em("Head", { em: t, anima: fd(2, 0.8) }).folha(B0([y(), y(0.014, 0.08, 0), y(-4e-3, 0.16, 0)], [0.022, 0.015, 0.011]), Ls(y(-4e-3, 0.15, 0), e0(0.85, 0.62, 0.1), e0(-0.5, 1, 0.1), 0.18, 0.062, 0.014), Ls(y(-4e-3, 0.15, 0), e0(-0.85, 0.45, 0), e0(0.4, 1, 0.1), 0.15, 0.054, 0.014));
  let r = a46.em("Head");
  for (let [n, s, i] of [[0.09, 0.05, 0], [0.05, -0.09, 1], [-0.1, -0.04, 2]]) {
    let c = a46.sobre(y(e.x + n, e.y, e.c + s), j, /^Head$/).p;
    for (let l = 0; l < 5; l++) {
      let A = l / 5 * H0 * 2 + i;
      r.papel(Ls(O(c, j, 0.03), e0(Math.cos(A), 0.35, Math.sin(A)), j, 0.04, 0.015, 6e-3));
    }
    r.metal(pt(O(c, j, 0.036), 0.012));
  }
  for (let [n, s, i] of [[0, 0, 0.085], [0.085, 0.045, 0.055], [0.05, -0.09, 0.06], [-0.095, -0.03, 0.062], [-0.05, 0.09, 0.05]]) {
    let c = a46.sobre(y(e.x + n, e.y, e.c + s), j, /^Head$/).p;
    r.musgo(Na(O(c, j, -0.016), i, 30 + i * 900, 0.6));
  }
}, cores: { metal: "#f0b83c", papel: "#f3ead6" } }, { op: "dolmen", rotulo: "D\xF3lmen", faz(a46) {
  let e = a46.m.cab, t = a46.em("Head"), o = e.y - 0.05, r = e.c - 0.015;
  for (let [n, s] of [[-0.072, 3], [0.076, 8]]) t.principal(H2(y(e.x + n, o + 0.07, r), e0(1, 0, s * 0.03), e0(n * 0.6, 1, 0), 0.078, 0.18, 0.1, s, 0.014));
  t.principal(H2(y(e.x + 4e-3, o + 0.182, r), q0, _0, 0.31, 0.2, 0.056, 12, 0.016)), t.energia(...vi(y(e.x - 0.074, o + 0.085, r + 0.054), q0, j, 0.036, 0), ...vi(y(e.x + 0.077, o + 0.085, r + 0.054), q0, j, 0.036, 2)), f8(t, y(e.x, o + 0.022, r), j, 0.108, 7, 0.032, 9), t.musgo(Na(y(e.x + 0.075, o + 0.214, r - 0.02), 0.048, 3, 0.38), Na(y(e.x - 0.09, o + 0.212, r + 0.04), 0.036, 5, 0.38));
} }], dorso: [{ op: "geodo", rotulo: "Geodo partido", faz(a46) {
  let e = a46.em("Spine2"), t = e0(0.06, 0.26, -1), o = O(a46.sobre(y(a46.cx, 2.12, -0.2), Sx, jn).p, t, -0.05);
  e.principal(b0(o, t, [[0, -0.02], [0.2, 0], [0.262, 0.05], [0.262, 0.105], [0.218, 0.13], [0.165, 0.075], [0, 0.05]], 9, 0.3)), e.segunda(b0(O(o, t, 0.03), t, [[0.212, 0.108], [0.166, 0.055], [0, 0.03], [0, 0.026], [0.2, 0.07]], 9, 0.3)), uH(e, O(o, t, 0.06), t, 6, 0.25, 0.05, 7);
  let [r, n] = Xt(t);
  for (let s = 0; s < 9; s++) {
    let i = s / 9 * H0 * 2 + 0.5;
    e.cristal(xo(O(O(O(o, t, 0.055), r, Math.cos(i) * 0.14), n, Math.sin(i) * 0.14), t.clone().addScaledVector(r, -Math.cos(i) * 0.2).addScaledVector(n, -Math.sin(i) * 0.2).normalize(), 0.09 + s % 3 * 0.024, 0.026, 5));
  }
  f8(e, O(o, t, 0.03), t, 0.245, 8, 0.055, 15);
} }, { op: "obeliscos", rotulo: "Menires", faz(a46) {
  let e = a46.em("Spine2");
  [[0, 0.78, 0, 0.105, 0], [0.235, 0.6, 0.26, 0.09, 1], [-0.235, 0.62, -0.26, 0.092, 2]].forEach(([t, o, r, n, s], i) => {
    let c = a46.sobre(y(a46.cx + t, 2, -0.2), Sx, jn).p, l = e0(r, 1, -0.3), A = O(c, l, -0.1).add(y(0, 0, -0.035)), p = e0(1, -r, 0), u = p.clone().cross(l).normalize();
    e.principal(mH(A, p, l, n, o, i + 4));
    let d = u.z < 0 ? u : u.negate();
    e.energia(...vi(O(O(A, l, o * 0.68), d, n * 0.66), p, l, 0.075, s), ...vi(O(O(A, l, o * 0.4), d, n * 0.72), p, l, 0.06, s + 2)), f8(e, O(A, l, 0.03), l, n * 1.02, 5, 0.05, 20 + i);
  });
} }, { op: "vulcao", rotulo: "Vulc\xE3o", faz(a46) {
  let e = a46.em("Spine2"), t = e0(0, 0.72, -0.8), o = a46.sobre(y(a46.cx, 2.1, -0.2), Sx, jn).p, r = O(o, t, -0.1), n = dH(r, t, [[0.3, 0], [0.27, 0.08], [0.2, 0.19], [0.135, 0.33], [0.105, 0.36], [0.07, 0.3]], 10, 12);
  e.principal(n.forma), e.energia(b0(O(r, t, 0.29), t, [[0, 0], [0.088, 0], [0.084, 0.026], [0, 0.03]], 10, 0.1));
  let [s, i] = Xt(t);
  for (let [l, [A, p]] of [[0.2, 0.3], [1.3, 0.2], [2.4, 0.32], [3.4, 0.2], [4.4, 0.28], [5.5, 0.17]].entries()) {
    let u = s.clone().multiplyScalar(Math.cos(A)).addScaledVector(i, Math.sin(A));
    e.energia(...hH(n.tris, O(O(r, t, 0.34), u, 0.125), u, t, p, 0.045, l + 20));
  }
  f8(e, O(r, t, 0.05), t, 0.28, 8, 0.07, 30);
  let c = O(r, t, 0.4);
  for (let l = 0; l < 4; l++) a46.em("Spine2", { em: c.clone(), anima: fH(c, l / 4, 0.5) }).papel(Na(y(), 0.075, l + 5));
}, cores: { papel: "#b9b1b8" } }, { op: "fossil", rotulo: "F\xF3ssil gigante", de: "osso", cor: "#c2b390", faz(a46) {
  let e = a46.em("Spine2"), t = [2.27, 1.94].map((c) => {
    let l = Math.min(...[-0.17, 0.17].map((A) => a46.sobre(y(a46.cx + A, c, -0.2), Sx, jn).p.z));
    return y(a46.cx, c, l);
  }), o = t[0].clone().sub(t[1]).normalize(), r = y(0, -o.z, o.y).negate(), n = t[0].clone().lerp(t[1], 0.5).addScaledVector(r, 0.012), s = 46, i = (c, l, A) => O(O(O(n, q0, c), o, l), r, A);
  e.corpo(H2(n, q0, o, 0.58, 0.56, 0.05, 6, 0.02)), e.principal(B0(Be(s, 0, 1, (c) => {
    let l = -0.6 + c * H0 * 5.2, A = 0.222 * (1 - c) ** 0.9 + 0.01;
    return i(Math.cos(l) * A, Math.sin(l) * A, 0.03 + 0.03 * c);
  }), (c) => (0.062 * (1 - c) ** 0.75 + 0.011) * (Math.round(c * (s - 1)) % 2 ? 1.08 : 0.86), { n: 6 }));
  for (let [c, l, A] of [[-0.25, 0.22, 3], [0.26, -0.18, 5], [0.22, 0.24, 7], [-0.22, -0.24, 9]]) e.corpo(Na(i(c, l, 0), 0.062, A, 0.8));
} }, { op: "jardim", rotulo: "Jardim de pedra", de: "limo", cores: { papel: "#f3ead6", metal: "#f0b83c" }, faz(a46) {
  a46.casca("principal", (s, i, c) => /^(Spine2|LeftArm|RightArm|Neck)$/.test(c) && Math.abs(s.x - a46.cx) < 0.62 && (i.y > 0.25 && s.y > 2.1 || s.z < -0.1 && s.y > 1.95), 0.02);
  let e = a46.em("Spine2"), t = xa(5), o = /Spine2|Neck/, r = (s, i) => a46.sobre(y(a46.cx + s, 2.4, i), j, o, 0.5).p, n = r(0.2, -0.2);
  [[0.11, 0.6, 0], [0.085, 0.62, 0.1], [0.06, 0.66, 0.175], [0.038, 0.8, 0.235]].forEach(([s, i, c], l) => e.corpo(Na(y(n.x + l % 2 * 0.012, n.y + 0.035 + c, n.z), s, 40 + l, i)));
  for (let [s, i, c] of [[-0.2, -0.16, 1], [-0.08, -0.26, 2], [0.06, -0.22, 3], [-0.27, -0.05, 4], [0.3, -0.08, 5]]) {
    let l = r(s, i);
    for (let A = 0; A < 6; A++) {
      let p = t() * 6, u = e0(Math.cos(p) * 0.4, 1, Math.sin(p) * 0.4);
      e.folha(u0(l, u.clone().cross(_0).normalize(), u, [[-0.011, -0.02], [0.011, -0.02], [7e-3, 0.09], [0, 0.13 + t() * 0.07], [-6e-3, 0.09]], 8e-3, 0));
    }
    if (c % 2) {
      let A = O(l, j, 0.15);
      e.folha(B0([l, A], 6e-3, { n: 3 }));
      for (let p = 0; p < 6; p++) {
        let u = p / 6 * H0 * 2;
        e.papel(Ls(A, e0(Math.cos(u), 0.3, Math.sin(u)), j, 0.055, 0.019, 6e-3));
      }
      e.metal(pt(O(A, j, 8e-3), 0.017));
    }
  }
} }], flanco: [{ op: "espigoes", rotulo: "Rocha lascada", faz(a46) {
  $0((e, t) => {
    let o = a46.em(t + "Shoulder"), r = a46.r[t + "Arm"], n = new RegExp(`Spine2|${t}Arm`);
    for (let [s, i, c, l, A, p] of [[-0.03, -0.02, 0.3, 0.42, 0.09, 1], [0.05, 0.09, 0.75, 0.27, 0.07, 2], [0.05, -0.13, 0.7, 0.31, 0.074, 3], [-0.13, -0.05, 0.02, 0.27, 0.066, 4]]) {
      let u = a46.sobre(y(r.x + e * s, r.y, r.z + i), j, n).p, d = e0(e * c, 1, i * 2.2);
      o.principal(mH(O(u, d, -0.07), Xt(d)[0], d, A, l + 0.07, p + 9 + e));
    }
  });
} }, { op: "cristais", rotulo: "Cristais nos ombros", de: "cristal", faz(a46) {
  $0((e, t) => {
    let o = a46.r[t + "Arm"], r = new RegExp(`Spine2|${t}Arm`), n = a46.sobre(y(o.x + e * 0.03, o.y, o.z), j, r).p, s = a46.naPele(r, false, n);
    uH(s, n, e0(-e * 0.32, 1, -0.1), 5, 0.3, 0.056, 11 + e, "principal");
    let i = y(n.x, n.y - 0.01, n.z);
    for (let c = 0; c < 6; c++) {
      let l = c / 6 * H0 * 2;
      s.corpo(Na(y(i.x + Math.cos(l) * 0.12, i.y - Math.abs(Math.cos(l)) * 0.035, i.z + Math.sin(l) * 0.12), 0.055, 50 + c, 0.75));
    }
  });
} }, { op: "pilhas", rotulo: "Pedras empilhadas", cor: "@rosto", faz(a46) {
  $0((e, t) => {
    let o = a46.em(t + "Shoulder"), r = a46.r[t + "Arm"], n = a46.sobre(y(r.x - e * 0.02, r.y, r.z), j, new RegExp(`Spine2|${t}Arm`)).p, s = n.y - 0.01;
    (e > 0 ? [[0.135, 0.5], [0.1, 0.58], [0.074, 0.6], [0.045, 0.8]] : [[0.14, 0.52], [0.095, 0.7], [0.06, 0.75]]).forEach(([c, l], A) => {
      s += c * l * 0.86, o.principal(Na(y(n.x + (A % 2 ? 0.014 : -8e-3), s, n.z + (A % 2 ? -0.01 : 0.01)), c, 60 + A * 3 + e, l)), s += c * l * 0.78;
    }), o.musgo(Na(y(n.x + e * 0.06, n.y + 0.02, n.z + 0.08), 0.06, 70 + e, 0.5), Na(y(n.x - e * 0.07, n.y + 0.03, n.z - 0.07), 0.05, 73 + e, 0.5));
  });
} }, { op: "grilhoes", rotulo: "Correntes de ferro", de: "metal", cor: h8, faz(a46) {
  let e = a46.em("Spine2"), t = (r, n, s) => {
    let i = s ? y(0, 0, s) : n > 2.2 ? j : y(Math.sign(r), 0, 0), c = a46.sobre(y(a46.cx + r, n, n > 2.2 && !s ? -0.03 : 0), i, /Spine|Neck/).p;
    return O(c, i, 0.034);
  };
  $0((r) => {
    let n = [[0.25, 2.3, 0], [0.2, 2.16, 1], [0.1, 2.05, 1], [-0.02, 1.95, 1], [-0.15, 1.85, 1], [-0.27, 1.77, 1], [-0.36, 1.75, 0], [-0.27, 1.78, -1], [-0.12, 1.9, -1], [0.02, 2.03, -1], [0.16, 2.17, -1]].map(([s, i, c]) => O(t(r * s, i, c), _0, (r > 0 ? 0.022 : 0) * c));
    e.principal(...Mo(n, 0.078, 0.03, 0.0135, { fecha: true, fora: (s) => y(s.x - a46.cx, 0, s.z).normalize() }));
  });
  let o = a46.sobre(y(a46.cx, 1.97, 0), _0, jn).p;
  e.principal(b0(O(o, _0, 0.036), _0, [[0, 0], [0.095, 0], [0.088, 0.034], [0.04, 0.05], [0, 0.052]], 8)), e.energia(u0(O(o, _0, 0.09), q0, j, Dt(0.026, 6), 0.012, 2e-3));
} }], cinturao: [{ op: "corrente", rotulo: "Corrente com cadeado", de: "metal", cor: h8, faz(a46) {
  let e = a46.em("Hips"), t = y(a46.cx, 1.51, 0.02), o = a46.volta(t, j, 16, { serve: jn, folga: 0.04 });
  e.principal(...Mo(o, 0.1, 0.038, 0.0175, { fecha: true, fora: yx(a46.cx) }));
  let r = a46.volta(y(a46.cx, 1.42, 0.02), j, 16, { serve: jn, folga: 0.05 }).filter((s) => s.z > 0.06);
  e.principal(...Mo(r.sort((s, i) => s.x - i.x).map((s, i, c) => O(s, j, -0.05 * Math.sin(i / (c.length - 1) * H0))), 0.09, 0.034, 0.016, { fora: yx(a46.cx) }));
  let n = a46.sobre(y(a46.cx, 1.47, 0.2), _0, jn).p.add(y(0, 0, 0.085));
  e.principal(B0(Be(7, 0, H0, (s) => y(n.x + Math.cos(s) * 0.052, n.y + 0.05 + Math.sin(s) * 0.07, n.z)), 0.017)), e.metal(u0(y(n.x, n.y - 0.01, n.z), q0, j, [[-0.09, -0.08], [-0.05, -0.1], [0.05, -0.1], [0.09, -0.08], [0.09, 0.05], [0.07, 0.066], [-0.07, 0.066], [-0.09, 0.05]], 0.05, 0.014)), e.energia(u0(y(n.x, n.y - 0.012, n.z + 0.036), q0, j, [[-0.012, -0.045], [0.012, -0.045], [9e-3, 0], [0.018, 0.016], [0, 0.034], [-0.018, 0.016], [-9e-3, 0]], 0.012, 2e-3));
}, cores: { metal: "#a07c3c" } }, { op: "campeao", rotulo: "Cintur\xE3o de campe\xE3o", de: "metal", cor: Lr0, cores: { couro: "#4a332c" }, faz(a46) {
  let e = a46.em("Hips"), t = y(a46.cx, 1.49, 0.02), o = a46.volta(t, j, 16, { serve: jn, folga: 0.02 });
  e.couro(tt(o, t, j, [[-0.09, -0.01], [-0.09, 0.022], [0.09, 0.022], [0.09, -0.01]]));
  let r = a46.sobre(y(a46.cx, 1.49, 0.2), _0, jn).p.add(y(0, 0, 0.05));
  e.principal(u0(r, q0, j, [[-0.17, -0.06], [-0.11, -0.13], [0.11, -0.13], [0.17, -0.06], [0.17, 0.06], [0.11, 0.13], [0.04, 0.12], [0, 0.155], [-0.04, 0.12], [-0.11, 0.13], [-0.17, 0.06]], 0.036, 0.016), u0(O(r, _0, 0.036), q0, j, Nr(0.092, 5, 0.46), 0.022, 8e-3)), e.cristal(b0(O(r, _0, 0.05), _0, [[0, 0], [0.03, 4e-3], [0.02, 0.024], [0, 0.03]], 6));
  for (let [n, s] of o.entries()) {
    let i = yx(a46.cx)(s);
    i.z > 0.75 || n % 2 || e.principal(u0(O(s, i, 0.032), j.clone().cross(i), j, Dt(0.07, 6), 0.022, 0.01));
  }
} }, { op: "magma", rotulo: "Cinto de magma", de: "lava", faz(a46) {
  let e = a46.em("Hips"), t = y(a46.cx, 1.5, 0.02), o = 11, r = a46.volta(t, j, o, { serve: jn, folga: 0.028, giro: 0.25 });
  r.forEach((n, s) => {
    let i = r[(s + 1) % o], c = n.clone().lerp(i, 0.5), l = yx(a46.cx)(c), A = n.distanceTo(i), p = l.z > 0.9 ? 0.27 : 0.17 + s % 3 * 0.02;
    e.principal(H2(O(c, j, s % 2 * 0.014 - (l.z > 0.9 ? 0.02 : 0)), j.clone().cross(l), j, A * 1.02, p, 0.055, 80 + s, 0.02));
  }), e.energia(tt(a46.volta(t, j, o, { serve: jn, folga: 4e-3, giro: 0.25 }), t, j, [[-0.05, 0], [-0.05, 0.026], [0.05, 0.026], [0.05, 0]]));
} }], tanga: [{ op: "lajes", rotulo: "Lajes penduradas", cores: { metal: h8 }, faz(a46) {
  let e = a46.em("Hips"), t = y(a46.cx, 1.42, 0.02), o = a46.volta(t, j, 14, { serve: jn, folga: 0.022 });
  e.metal(tt(o, t, j, [[-0.026, -0.01], [-0.026, 0.014], [0.026, 0.014], [0.026, -0.01]]));
  for (let r of [1, -1]) for (let [n, s, i, c] of [[-0.135, 0.3, 0.115, 1], [0, 0.42, 0.14, 2], [0.135, 0.33, 0.115, 3]]) {
    let l = a46.sobre(y(a46.cx + n, 1.4, r * 0.1), y(0, 0, r), jn).p.add(y(0, 0, r * 0.055)), A = a46.em("Hips", { em: l, anima: Ft(r, n * 8 + r) }), p = e0(0, 1, -r * 0.1);
    A.principal(H2(O(y(), p, -s / 2 - 0.03), q0, p, i, s, 0.042, c + (r > 0 ? 90 : 95), 0.014)), A.metal(b0(O(y(0, 0, r * 0.02), p, -0.07), y(0, 0, r), [[0, 0], [0.022, 0], [0.017, 0.016], [0, 0.018]], 6), B0(Be(6, 0, H0 * 1.99, (u) => y(Math.cos(u) * 0.03, 5e-3 + Math.sin(u) * 0.036, 0)), 9e-3, { fecha: true, n: 4 })), n === 0 && A.energia(...vi(O(y(0, 0, r * 0.036), p, -0.23), y(r, 0, 0), p, 0.07, r > 0 ? 3 : 1));
  }
} }, { op: "cortina", rotulo: "Cortina de correntes", de: "metal", cor: h8, faz(a46) {
  let e = a46.em("Hips"), t = y(a46.cx, 1.42, 0.02);
  e.principal(tt(a46.volta(t, j, 14, { serve: jn, folga: 0.022 }), t, j, [[-0.03, -0.01], [-0.03, 0.016], [0.03, 0.016], [0.03, -0.01]]));
  for (let o of [1, -1]) {
    let r = a46.em("Hips", { em: y(a46.cx, 1.4, a46.sobre(y(a46.cx, 1.4, o * 0.1), y(0, 0, o), jn).p.z + o * 0.05), anima: Ft(o, o) });
    for (let [n, s] of [[-0.18, 0.2], [-0.11, 0.3], [-0.04, 0.38], [0.04, 0.38], [0.11, 0.3], [0.18, 0.2]]) {
      let i = -o * Math.abs(n) * 0.3;
      r.principal(...Mo([y(n, 0, i), y(n, -s / 2, i + o * 0.012), y(n, -s, i)], 0.056, 0.021, 98e-4, { fora: () => y(0, 0, o) }), b0(y(n, -s - 0.01, i), y(0, -1, 0), [[0, 0], [0.018, 0], [0.026, 0.03], [0, 0.07]], 6));
    }
  }
} }, { op: "hera", rotulo: "Hera e musgo", de: "folha", cor: "#6f8f45", cores: { madeira: "#5f5136" }, faz(a46) {
  let e = a46.em("Hips"), t = y(a46.cx, 1.43, 0.02), o = a46.volta(t, j, 14, { serve: jn, folga: 0.022 }), r = xa(8);
  e.madeira(B0(o, 0.022, { fecha: true, liso: 2 })), e.musgo(...o.filter((n, s) => s % 2).map((n, s) => Na(n, 0.052, 100 + s, 0.7)));
  for (let n of [1, -1]) for (let [s, i] of [[-0.17, 0.26], [-0.085, 0.4], [0, 0.47], [0.085, 0.37], [0.17, 0.28]]) {
    let c = a46.sobre(y(a46.cx + s, 1.4, n * 0.1), y(0, 0, n), jn).p.add(y(0, 0, n * 0.04)), l = a46.em("Hips", { em: c, anima: Ft(n, s * 20) });
    l.madeira(B0([y(), y(0.015, -i / 2, n * 0.02), y(-0.01, -i, 0)], [0.011, 8e-3, 4e-3], { n: 4 }));
    for (let A = 0.03; A < i; A += 0.062) for (let p of [1, -1]) l.principal(Ls(y(6e-3, -A, n * 0.012), e0(p, -0.75, n * (0.2 + r() * 0.3)), y(0, 0, n), 0.09 + r() * 0.02, 0.034, 8e-3));
  }
} }], placas: [{ op: "degraus", rotulo: "Lajes em degraus", faz(a46) {
  $0((e, t) => {
    let o = new RegExp(`^${t}UpLeg$`), r = a46.r[t + "UpLeg"].x, n = (s, i) => a46.sobre(y(r, s, i), y(e, 0, 0), o).p;
    for (let [s, i, c, l] of [[1, 0.19, 0.24, 0], [1.13, 0.2, 0.28, 1], [1.26, 0.2, 0.3, 2]]) {
      let A = n(s, 0.02), p = n(s + i * 0.42, 0.02).sub(n(s - i * 0.42, 0.02)).normalize(), u = n(s, 0.02 + c * 0.35).sub(n(s, 0.02 - c * 0.35)).normalize(), d = u.clone().cross(p).normalize();
      d.x * e < 0 && d.negate(), a46.naPele(o, false, A).principal(H2(O(A, d, 0.012 + l * 0.017), u, p, c, i, 0.05, 110 + l + e, 0.018));
    }
  });
} }, { op: "cristais", rotulo: "Cristais no quadril", de: "cristal", faz(a46) {
  $0((e, t) => {
    let o = a46.em(t + "UpLeg");
    for (let [r, n, s, i] of [[1.25, 0.04, 0.24, 0.05], [1.16, -0.06, 0.19, 0.042], [1.17, 0.13, 0.17, 0.038], [1.33, -0.03, 0.16, 0.036], [1.06, 0.05, 0.14, 0.032]]) {
      let c = a46.sobre(y(a46.r[t + "UpLeg"].x, r, n), y(e, 0, 0), /UpLeg|Hips/).p;
      o.principal(xo(y(c.x - e * 0.03, r, n), e0(e, 0.45, (n - 0.03) * 3), s, i, 6)), o.corpo(Na(y(c.x, r - 0.02, n + 0.03), 0.045, r * 100 + e, 0.8));
    }
  });
} }], cravos: [{ op: "cristais", rotulo: "Cravos de cristal", de: "cristal", faz(a46) {
  $0((e, t) => {
    let o = a46.em(t + "Hand");
    for (let [r, n, s] of [[1.63, 0.02, 0.17], [1.65, -0.06, 0.2], [1.64, -0.14, 0.17], [1.52, -0.02, 0.13], [1.52, -0.11, 0.13]]) {
      let i = a46.sobre(y(a46.cx + e * r, 2.17, n), j, _r0(t)).p;
      o.principal(xo(O(i, j, -0.03), e0(e * 0.45, 1, (n + 0.06) * 2), s, 0.034, 6));
    }
  });
} }, { op: "ferro", rotulo: "Soqueiras de ferro", de: "metal", cor: h8, faz(a46) {
  $0((e, t) => {
    let o = a46.em(t + "Hand"), r = new RegExp(`^${t}Hand($|Index|Middle|Ring|Pinky)`), n = y(a46.cx + e * 1.44, 2.165, -0.06), s = y(a46.cx + e * 1.61, 2.165, -0.06);
    o.principal(tt(a46.volta(n, q0, 10, { serve: r, folga: 4e-3 }), n, q0, [[-0.034, 4e-3], [-0.034, 0.03], [-0.02, 0.04], [0.02, 0.04], [0.034, 0.03], [0.034, 4e-3]]));
    let i = a46.volta(s, q0, 16, { serve: r, folga: 4e-3 }).map((p) => ({ p, e: p.clone().sub(s).setX(0).normalize() })).filter((p) => p.e.y > 0.12).sort((p, u) => p.p.z - u.p.z), c = (p) => i.map(({ p: u, e: d }) => [u.z + d.z * p, u.y + d.y * p]);
    o.principal(u0(y(s.x, 0, 0), _0, j, [...c(0.04), ...c(2e-3).reverse()], 0.085, 8e-3));
    let l = i[0].p.z, A = i[i.length - 1].p.z;
    for (let p of [0.14, 0.38, 0.62, 0.86]) {
      let u = l + (A - l) * p, d = a46.sobre(y(s.x, 2.165, u), j, r).p;
      o.principal(b0(O(d, j, 0.034), e0(e * 0.25, 1, (p - 0.5) * 0.5), [[0, 0], [0.03, 0], [0.024, 0.026], [0, 0.066]], 5));
    }
  });
} }, { op: "magma", rotulo: "Punhos de magma", cor: "@rosto", faz(a46) {
  let e = [[[1.69, 0.03], [1.6, 0], [1.52, 0.035], [1.42, 0.015], [1.31, 0.05], [1.18, 0.02]], [[1.69, 0.1], [1.61, 0.085], [1.54, 0.115], [1.45, 0.08], [1.36, 0.115], [1.25, 0.09]], [[1.68, -0.05], [1.58, -0.04], [1.5, -0.01]], [[1.52, 0.035], [1.49, 0.07], [1.45, 0.08]], [[1.31, 0.05], [1.29, 0.085], [1.25, 0.09]], [[1.42, 0.015], [1.38, -0.03], [1.28, -0.05]], [[1.18, 0.02], [1.13, 0.05], [1.05, 0.04]], [[1.54, 0.115], [1.52, 0.15], [1.44, 0.17]]];
  $0((t, o) => {
    let r = new RegExp(`^${o}(ForeArm|Hand)`), n = a46.tela(r), s = a46.naPele(r, true), i = y(a46.cx, 2.2, 0);
    for (let [c, l] of [[j, 0], [y(0, 0.35, 1), 0.02], [y(0, 0.35, -1), -0.03]]) for (let [A, p] of e.entries()) {
      if (c !== j && A > 3) continue;
      let u = c === j ? 1 : 0.75;
      s.cristal(..._l(n, c === j ? i : y(a46.cx, 2.2, -0.06), c, q0, cp(p.map(([d, f]) => [t * (d + l), f * u - (c === j ? 0 : 0.06)]), [0.015, 0.0115, 4e-3]), 4e-3, true));
    }
    for (let c of [-0.13, -0.075, -0.02, 0.03]) {
      let l = y(a46.cx + t * 1.62, 2.16, c), A = a46.sobre(y(a46.cx + t * 1.6, 2.17, c), j, r).p;
      s.principal(Na(O(A, j, -4e-3), 0.034, 40 + c * 100, 0.75)), s.cristal(..._l(n, l, y(t, 0.3, 0), _0, cp([[0, 0.07], [0.012, 0.03], [-8e-3, -0.02], [4e-3, -0.07]], [0.013, 0.01, 4e-3]), 4e-3, true));
    }
  });
} }] };
function mH(a46, e, t, o, r, n) {
  let s = xa(n), i = t.clone().cross(e).normalize(), c = 6, l = [], A = (u, d, f) => Array.from({ length: c }, (x, M) => {
    let R = M / c * H0 * 2, _ = o * d * (0.86 + (M * 7 + n) % 4 * 0.075), E = Math.cos(R);
    return O(O(O(a46, t, u + f * E * o), e, E * _), i, Math.sin(R) * _ * 0.72);
  }), p = [A(0, 1.05, 0), A(r * 0.35, 1.08, 0), A(r * 0.78, 0.86, 0.1), A(r * 0.93, 0.62, 0.8 + s() * 0.6)];
  for (let u = 1; u < p.length; u++) for (let d = 0; d < c; d++) {
    let f = p[u - 1][d], x = p[u - 1][(d + 1) % c], M = p[u][(d + 1) % c], R = p[u][d];
    l.push(...f, ...x, ...M, ...f, ...M, ...R);
  }
  for (let [u, d] of [[p[0], 0], [p.at(-1), r * 0.96]]) {
    let f = O(a46, t, d);
    for (let x = 0; x < c; x++) l.push(...f, ...u[x], ...u[(x + 1) % c]);
  }
  return yv(l);
}
var zs = /^(Spine|Hips|Neck)/, Lx = y(0, 0, -1), _x = "#cbbd92", _E = "#a5487a", m8 = (a46, e, t, o, r, n = 5) => B0([O(a46, e, -r * 0.6), O(a46, e, o * 0.42), O(O(a46, e, o * 0.76), t, o * 0.13), O(O(a46, e, o), t, o * 0.36)], [r, r * 0.82, r * 0.45, 2e-3], { n, liso: 2 }), Ex = (a46, e, t, o, r, n = 0.3, s = 0.24, i = 0.022) => {
  let c = e.clone().cross(t).normalize();
  return $t((l, A) => {
    let p = (l - 0.5) * 2, u = o * (1 - 0.16 * A * A) * 0.5, d = r * A * (1 - s * Math.abs(p) ** 1.6 * A);
    return O(O(O(a46, c, p * u), e, d), t, (1 - p * p) * o * n * (0.75 + 0.35 * Math.sin(A * H0)));
  }, 4, 3, i);
}, bH = (a46, e, t, o, r, n, s = "principal") => {
  let i = t.clone().add(n).normalize(), c = O(O(e, t, o * 0.5), n, o * 0.12), l = O(c, i, o * 0.5);
  a46.papel(B0([O(e, t, -0.02), c, l], [r * 0.36, r * 0.24, r * 0.27])), a46[s](b0(O(l, i, -r * 0.26), i, [[r * 0.2, r * 0.12], [r, 0], [r * 0.94, r * 0.16], [r * 0.66, r * 0.5], [r * 0.28, r * 0.68], [0, r * 0.7]], 9)), a46.papel(b0(O(l, i, -r * 0.24), i, [[r * 0.24, r * 0.1], [r * 0.93, 4e-3]], 9));
  let [A, p] = Xt(i);
  for (let u = 0; u < 5; u++) {
    let d = u * 1.27 + r * 40, f = u % 2 ? 0.76 : 0.5;
    a46.energia(pt(O(O(O(l, i, r * (u % 2 ? 0.14 : 0.33)), A, Math.cos(d) * r * f), p, Math.sin(d) * r * f), r * 0.12));
  }
}, vH = (a46, e = 0.06) => (t, o) => {
  t.scale.setScalar(1 + Math.sin(o * 2.6 + a46) * e + Math.max(0, Math.sin(o * 5.2 + a46)) * e * 0.6);
}, xH = { topo: [{ op: "besouro", rotulo: "Chifre de besouro", cor: "@rosto", faz(a46) {
  let e = a46.m.cab, t = a46.em("Head"), o = /^Head$/, r = a46.sobre(y(e.x, e.y - 0.035, e.c + 0.07), e0(0, 1, 0.6), o).p, n = [O(r, e0(0, 1, 0.6), -0.045), r.clone().add(y(0, 0.055, 0.045)), r.clone().add(y(0, 0.135, 0.058)), r.clone().add(y(0, 0.205, 0.03))];
  t.principal(B0(n, [0.066, 0.05, 0.036, 0.028], { n: 6, liso: 2 }), b0(O(r, e0(0, 1, 0.6), -0.02), e0(0, 1, 0.6), [[0, 0], [0.085, 0], [0.066, 0.03], [0, 0.04]], 7)), $0((s) => {
    t.principal(B0([n[3].clone().add(y(0, -0.015, 0)), n[3].clone().add(y(s * 0.042, 0.035, 0)), n[3].clone().add(y(s * 0.06, 0.075, 0.045))], [0.028, 0.02, 3e-3], { liso: 2 })), t.principal(m8(a46.sobre(y(e.x + s * 0.085, e.y - 0.04, e.c), e0(s * 0.6, 1, 0), o).p, e0(s * 0.8, 1, -0.3), y(0, 0, 1), 0.085, 0.025));
  });
  for (let s of [0.3, 0.72]) t.junta(Ze(n[1].clone().lerp(n[2], s), e0(0, 1, 0.16), 0.04, 9e-3, 7));
  t.principal(m8(a46.sobre(y(e.x, e.y - 0.13, e.f), _0, o).p, e0(0, 0.5, 1), j, 0.08, 0.025));
} }, { op: "antenas", rotulo: "Antenas de mariposa", cor: "@rosto", cores: { folha: "#b9a95a" }, faz(a46) {
  let e = a46.m.cab;
  $0((t) => {
    let o = a46.sobre(y(e.x + t * 0.06, e.y, e.c + 0.03), j, /^Head$/).p, r = a46.em("Head", { em: o, anima: (s, i, c) => {
      let l = Math.min(1, c.vel / 6);
      s.rotation.set(-l * 0.5 + Math.sin(i * 2.1 + t) * 0.08, 0, Math.sin(i * 1.7 + t * 2) * 0.07);
    } }), n = [y(0, -0.02, 0), y(t * 0.04, 0.09, 0.02), y(t * 0.105, 0.19, 0.06), y(t * 0.185, 0.25, 0.13), y(t * 0.26, 0.262, 0.21)];
    r.principal(B0(n, [0.024, 0.018, 0.014, 0.01, 4e-3], { liso: 2 }));
    for (let s = 0; s < 11; s++) {
      let i = 0.16 + s / 11 * 0.8, c = i * 4, l = Math.min(3, Math.floor(c)), A = n[l].clone().lerp(n[l + 1], c - l), p = n[l + 1].clone().sub(n[l]).normalize(), u = p.clone().cross(e0(0, 0.5, -1)).normalize(), d = 0.09 * Math.sin(H0 * Math.min(1, i * 0.95)) ** 0.7;
      for (let f of [1, -1]) {
        let x = u.clone().multiplyScalar(f).addScaledVector(p, 0.55).normalize();
        r.principal(u0(A, x.clone().cross(e0(0, 0.6, -1)).normalize(), x, [[-9e-3, 0], [9e-3, 0], [5e-3, d], [-3e-3, d]], 8e-3, 0));
      }
    }
  });
} }, { op: "olhos", rotulo: "Olhos de aranha", cor: "@pele", faz(a46) {
  let e = a46.m.cab, t = a46.em("Head");
  $0((o) => {
    for (let [r, n, s] of [[0.044, 0.03, 0.025], [0.106, 0.05, 0.017], [0.05, -0.034, 0.015], [0.112, -8e-3, 0.013]]) {
      let i = a46.sobre(y(e.x + o * r, e.y - 0.09 + n, e.f - 0.02), e0(o * r * 3, 0.65, 1), /^Head$/), c = i.n;
      t.principal(b0(O(i.p, c, -0.012), c, [[0, 0], [s * 1.95, 0], [s * 1.6, 0.022], [s * 0.8, 0.026], [0, 0.02]], 7)), t.energia(b0(O(i.p, c, 6e-3), c, [[0, 0], [s, 0], [s * 0.82, s * 0.5], [0, s * 0.85]], 6));
    }
  });
} }, { op: "barbatana", rotulo: "Crista de membrana", cor: "@rosto", cores: { membrana: "#c2b444" }, faz(a46) {
  let e = a46.m.cab, t = a46.em("Head"), o = 6, r = [], n = [];
  for (let s = 0; s < o; s++) {
    let i = s / (o - 1), c = 0.72 - i * 1.75, l = e0(0, Math.cos(c), Math.sin(c)), A = a46.sobre(y(e.x, e.y - 0.13, e.c), l, /^(Head|Neck)$/).p, p = 0.12 + 0.17 * Math.sin(H0 * (0.12 + i * 0.78)), u = e0(0, Math.cos(c - 0.32), Math.sin(c - 0.32));
    r.push(O(A, l, -0.02)), n.push(O(A, u, p)), t.principal(B0([r[s], O(A, u, p * 0.55), n[s]], [0.024, 0.016, 4e-3]));
  }
  for (let s = 0; s < o - 1; s++) {
    let i = n[s].clone().lerp(n[s + 1], 0.5).lerp(r[s].clone().lerp(r[s + 1], 0.5), 0.26), c = (l) => $t((A, p) => {
      let u = r[s].clone().lerp(r[s + 1], A), d = A < 0.5 ? n[s].clone().lerp(i, A * 2) : i.clone().lerp(n[s + 1], A * 2 - 1);
      return u.lerp(d, p * 0.97).add(y(l, 0, 0));
    }, 2, 2, 8e-3);
    t.membrana(c(4e-3));
  }
} }, { op: "fungo", rotulo: "Chap\xE9u de fungo", de: "pano", cor: _E, cores: { papel: "#e4d8b4" }, faz(a46) {
  let e = a46.m.cab, t = a46.em("Head"), o = y(e.x, e.y - 0.085, e.c - 0.015), r = e0(0.05, 1, -0.14), n = 0.245;
  t.principal(b0(o, r, [[n * 0.55, 0.03], [n * 0.94, -0.012], [n, 0.012], [n * 0.95, 0.055], [n * 0.76, 0.115], [n * 0.42, 0.158], [0, 0.17]], 11)), t.papel(b0(O(o, r, -6e-3), r, [[0.05, 0.05], [n * 0.93, -8e-3]], 11));
  let [s, i] = Xt(r);
  for (let [c, l, A, p] of [[0.3, 0.76, 0.108, 0.03], [1.4, 0.88, 0.07, 0.024], [2.5, 0.72, 0.116, 0.032], [3.6, 0.9, 0.062, 0.022], [4.5, 0.74, 0.112, 0.029], [5.6, 0.86, 0.076, 0.024], [0.9, 0.36, 0.16, 0.024], [3.9, 0.34, 0.16, 0.027]]) t.energia(pt(O(O(O(o, r, A), s, Math.cos(c) * l * n), i, Math.sin(c) * l * n), p));
  for (let c = 0; c < 7; c++) {
    let l = c / 7 * H0 * 2 + 0.3, A = O(O(o, s, Math.cos(l) * n * 0.92), i, Math.sin(l) * n * 0.92);
    t.papel(B0([A, A.clone().add(y(0, -0.032 - c % 3 * 0.018, 0))], [9e-3, 4e-3], { n: 4 }));
  }
} }], dorso: [{ op: "cogumelos", rotulo: "Col\xF4nia de fungos", de: "pano", cor: _E, cores: { papel: "#e4d8b4" }, faz(a46) {
  let e = a46.em("Spine2");
  for (let [t, o, r, n, s] of [[0.13, 2.36, 0.24, 0.125, 1], [-0.14, 2.38, 0.19, 0.105, -1], [0.22, 2.2, 0.15, 0.08, 1], [-0.24, 2.22, 0.14, 0.078, -1], [0.05, 2.18, 0.13, 0.066, 1], [-0.1, 2.08, 0.1, 0.055, -1], [0.16, 2.04, 0.09, 0.05, 1]]) {
    let i = a46.sobre(y(a46.cx + t, o, -0.2), e0(t, 0.45, -1), zs);
    bH(e, i.p, e0(t * 1.2, 0.8, -1), r, n, y(s * 0.12, 0.62, 0));
  }
  a46.casca("limo", (t, o, r) => /^(Spine[12]|Neck)$/.test(r) && t.z < -0.06 && t.y > 1.9 && Math.abs(t.x - a46.cx) < 0.36, 0.014);
} }, { op: "asas", rotulo: "Asas de lib\xE9lula", de: "membrana", cor: "#aeb879", faz(a46) {
  let e = a46.sobre(y(a46.cx, 2.24, -0.2), Lx, zs).p;
  a46.em("Spine2").corpo(Na(y(a46.cx, 2.24, e.z - 0.01), 0.085, 4, 0.9));
  let t = (o, r) => [[0, -r * 0.12], [o * 0.2, -r * 0.42], [o * 0.62, -r * 0.6], [o * 0.92, -r * 0.42], [o, -r * 0.02], [o * 0.93, r * 0.3], [o * 0.6, r * 0.4], [o * 0.24, r * 0.26], [0, r * 0.12]];
  $0((o) => {
    for (let [r, n, s, i] of [[0.62, 0.86, 0.25, 0], [-0.08, 0.7, 0.21, 1.4]]) {
      let c = a46.em("Spine2", { em: y(a46.cx + o * 0.05, 2.25 - i * 0.05, e.z - 0.04), anima: (d, f, x) => {
        let M = Math.min(1, x.vel / 6), R = 0.05 + x.pesoAr * 0.5 + M * 0.1;
        d.rotation.y = o * (0.42 - M * 0.2 + Math.sin(f * (x.pesoAr > 0.2 ? 38 : 5) + i) * R);
      } }), l = e0(o * Math.cos(r), Math.sin(r), 0), A = e0(-o * Math.sin(r), Math.cos(r), 0), p = t(n, s), u = o > 0 ? p : p.map(([d, f]) => [d, f]).reverse();
      c.principal(u0(y(), l, A, u, 8e-3, 0)), c.corpo(B0([y(), O(O(y(), l, n * 0.5), A, s * 0.36), O(O(y(), l, n * 0.93), A, s * 0.28), O(y(), l, n)], [0.02, 0.014, 8e-3, 3e-3], { n: 4 })), c.corpo(B0([y(), O(O(y(), l, n * 0.5), A, -s * 0.08), O(O(y(), l, n * 0.9), A, -s * 0.2)], [0.012, 7e-3, 3e-3], { n: 4 })), c.energia(pt(O(O(y(), l, n * 0.84), A, s * 0.12), 0.026));
    }
  });
} }, { op: "cauda", rotulo: "Cauda de escorpi\xE3o", faz(a46) {
  let e = a46.sobre(y(a46.cx, 1.62, -0.1), Lx, zs).p, t = null, o = 10, r = [[0.15, 0.115], [0.17, 0.112], [0.175, 0.106], [0.175, 0.099], [0.17, 0.092], [0.165, 0.085], [0.155, 0.078], [0.145, 0.071], [0.13, 0.064], [0.1, 0.075]], n = [1.3, -0.24, -0.24, -0.24, -0.22, -0.24, -0.32, -0.42, -0.52, -0.55];
  for (let s = 0; s < o; s++) {
    let [i, c] = r[s], l = -n[s], A = a46.em("Hips", { em: s ? y(0, r[s - 1][0], 0) : y(a46.cx, 1.6, e.z + 0.02), pai: t, anima: (p, u, d) => {
      let f = Math.min(1, d.vel / 6);
      p.rotation.set(l + Math.sin(u * 1.6 - s * 0.5) * 0.045 + f * 0.05 * (s ? 1 : -1), 0, Math.sin(u * 1.2 - s * 0.55) * (s ? 0.05 : 0.04) + (s ? 0.02 : -0.24));
    } });
    t = A, s < o - 1 ? (A.junta(b0(y(0, -0.015, 0), j, [[0, 0], [c * 0.66, 0], [c * 0.66, 0.05], [0, 0.05]], 7)), A.principal(b0(y(0, 0.012, 0), j, [[0, 0], [c * 0.8, 0], [c * 1.02, i * 0.42], [c * 0.95, i * 0.8], [c * 0.6, i * 0.94], [0, i * 0.94]], 7, 0.45)), A.segunda(Bo(y(0, i * 0.55, -c * 0.8), e0(0, 0.7, -1), c * 0.75, c * 0.3, 4))) : (A.energia(Na(y(0, 0.07, 0), 0.075, 5, 1.12)), A.principal(b0(y(0, -0.01, 0), j, [[0, 0], [0.05, 0], [0.066, 0.04], [0.04, 0.05], [0, 0.05]], 7)), A.segunda(B0([y(0, 0.11, 0), y(0, 0.19, 0), y(0, 0.26, 0.05), y(0, 0.29, 0.14)], [0.044, 0.034, 0.018, 2e-3], { liso: 2 })));
  }
} }, { op: "elitros", rotulo: "Carapa\xE7a de besouro", cor: "@rosto", faz(a46) {
  let e = a46.em("Spine2"), t = 2.43, o = 0.84, r = 9, n = Array.from({ length: r }, (u, d) => Math.min(...[-0.2, -0.1, 0, 0.1, 0.2].map((f) => a46.sobre(y(a46.cx + f * (1 - d / r * 0.35), t - d / (r - 1) * o, -0.05), Lx, zs).p.z))), s = n.map((u, d) => ((n[d - 1] ?? u) + u * 2 + (n[d + 1] ?? u)) / 4), i = (u) => {
    let d = Math.min(r - 1.001, Math.max(0, u * (r - 1))), f = Math.floor(d);
    return Math.min(s[f], n[f]) * (1 - d + f) + Math.min(s[f + 1], n[f + 1]) * (d - f);
  }, c = i(0.1), l = (u) => 0.31 * Math.sin(H0 * (0.19 + u * 0.66)) ** 0.75, A = (u, d, f) => {
    let x = l(f) * Math.sin(d), M = 0.105 * Math.cos(d) * Math.sin(H0 * (0.12 + f * 0.76)) ** 0.7, R = Math.min(1, Math.abs(x) / 0.3) ** 2 * 0.07;
    return y(u * (x + 6e-3), 0.03 - f * o, i(f) - c - 0.018 - M + R);
  };
  $0((u) => {
    let d = a46.em("Spine2", { em: y(a46.cx + u * 0.012, t, c), anima: (f, x, M) => {
      f.rotation.set(-M.pesoAr * 0.35, 0, u * (0.012 + Math.min(1, M.vel / 6) * 0.05 + M.pesoAr * 0.55 + Math.sin(x * 1.6) * 8e-3));
    } });
    d.principal($t((f, x) => A(u, f * H0 * 0.5, x), 4, 7, 0.024));
    for (let [f, x, M] of [[0.28, 0.5, 0.044], [0.5, 0.72, 0.036], [0.68, 0.46, 0.032]]) {
      let R = A(u, x, f), _ = A(u, x + 0.1, f).sub(R).normalize(), E = A(u, x, f - 0.05).sub(R).normalize(), g = _.clone().cross(E).normalize();
      g.z > 0 && g.negate(), d.energia(u0(O(R, g, 4e-3), _, _.clone().cross(g).normalize(), Dt(M, 6), 0.012, 2e-3));
    }
  });
  let p = a46.sobre(y(a46.cx, 2.46, -0.1), e0(0, 0.8, -0.6), zs).p;
  e.corpo(Ex(O(p, e0(0, 0.8, -0.6), 0).add(y(0, 0.03, 0.06)), e0(0, -0.7, -0.75), e0(0, 0.8, -0.6), 0.4, 0.2, 0.16, 0.3, 0.026));
} }, { op: "patas", rotulo: "Patas de aranha", faz(a46) {
  let e = a46.sobre(y(a46.cx, 2.16, -0.2), Lx, zs).p;
  a46.em("Spine2").segunda(Na(y(a46.cx, 2.16, e.z - 5e-3), 0.12, 3, 1.1)), $0((t) => {
    for (let [o, r, n, s] of [[2.22, 0.75, 1, 0], [2.1, 0.1, 0.9, 1.3]]) {
      let i = a46.em("Spine2", { em: y(a46.cx + t * 0.07, o, e.z - 0.04), anima: (A, p, u) => {
        let d = Math.min(1, u.vel / 6);
        A.rotation.set(Math.sin(p * (2 + d * 7) + s) * (0.05 + d * 0.1), t * Math.sin(p * (1.6 + d * 7) + s) * 0.08, t * Math.sin(p * 1.9 + s * 2) * 0.06);
      } }), c = [y(), y(t * 0.2 * n, (0.06 + r * 0.26) * n, -0.16 * n), y(t * 0.46 * n, (0.1 + r * 0.5) * n, -0.1 * n), y(t * 0.68 * n, (-0.18 + r * 0.42) * n, 0.02), y(t * 0.75 * n, (-0.52 + r * 0.4) * n, 0.12)], l = [0.042, 0.036, 0.03, 0.024];
      for (let A = 0; A < 4; A++) {
        let p = c[A], u = c[A + 1], d = u.clone().sub(p), f = d.length();
        d.normalize(), i.principal(A < 3 ? b0(p, d, [[0, 0], [l[A] * 0.7, 0], [l[A] * 1.2, f * 0.3], [l[A] * 0.95, f * 0.8], [l[A] * 0.6, f], [0, f]], 5) : Bo(p, d, f, l[A] * 1.1, 5)), A && i.junta(pt(p, l[A] * 1.12)), A < 3 && i.segunda(Bo(O(p, d, f * 0.42), d.clone().cross(_0).multiplyScalar(-t).addScaledVector(d, 0.5).normalize(), 0.055, 0.014, 4));
      }
    }
  });
} }, { op: "ninho", rotulo: "Ninho de ovos", de: "membrana", cor: "#c4b268", faz(a46) {
  let e = a46.em("Spine2");
  for (let [t, [o, r, n]] of [[0, 2.26, 0.135], [0.17, 2.18, 0.105], [-0.17, 2.2, 0.11], [0.08, 2.05, 0.1], [-0.09, 2.04, 0.095], [0.13, 2.36, 0.085], [-0.13, 2.38, 0.08], [0, 1.93, 0.07]].entries()) {
    let s = a46.sobre(y(a46.cx + o, r, -0.2), e0(o, 0.2, -1), zs), i = O(s.p, e0(o, 0.3, -1), n * 0.45);
    a46.em("Spine2", { em: i, anima: vH(t * 1.7, 0.035) }).principal(b0(O(y(), e0(o, 0.6, -1), -n), e0(o, 0.6, -1), [[0, 0], [n * 0.62, n * 0.18], [n * 0.95, n * 0.8], [n * 0.82, n * 1.4], [n * 0.42, n * 1.95], [0, n * 2.1]], 8)), e.junta(B0([O(s.p, q0, n), O(s.p, e0(o, 0.1, -1), n * 0.1).add(y(0, n * 0.95, 0)), O(s.p, q0, -n), O(s.p, e0(o, 0.1, -1), n * 0.1).add(y(0, -n * 0.95, 0))], 0.026, { fecha: true, liso: 2 }));
  }
} }], flanco: [{ op: "esporoes", rotulo: "Espor\xF5es", cor: "@rosto", faz(a46) {
  $0((e, t) => {
    let o = a46.em(t + "Shoulder"), r = a46.r[t + "Arm"], n = new RegExp(`Spine2|${t}Arm`);
    for (let [s, i, c, l, A] of [[-0.06, -0.02, 0.55, 0.36, 0.062], [0.03, 0.08, 0.95, 0.24, 0.048], [0.02, -0.11, 0.9, 0.27, 0.05], [-0.14, -0.1, 0.2, 0.22, 0.045]]) {
      let p = a46.sobre(y(r.x + e * s, r.y, r.z + i), j, n).p, u = e0(e * c, 1, i * 2.5);
      o.principal(m8(p, u, e0(-e * 0.5, 1, -0.3), l, A)), o.corpo(b0(O(p, u, -0.03), u, [[0, 0], [A * 1.6, 0], [A * 1.2, 0.045], [0, 0.05]], 7));
    }
  });
} }, { op: "bolsas", rotulo: "Bolsas de \xE1cido", de: "membrana", cor: "#b7ad3c", faz(a46) {
  $0((e, t) => {
    let o = a46.r[t + "Arm"], r = new RegExp(`Spine2|${t}Arm`), n = a46.em(t + "Shoulder");
    for (let [s, [i, c, l]] of [[-0.05, -0.01, 0.13], [0.04, 0.1, 0.085], [0.03, -0.13, 0.095]].entries()) {
      let A = a46.sobre(y(o.x + e * i, o.y, o.z + c), j, r).p, p = a46.em(t + "Shoulder", { em: A, anima: vH(s * 2 + e, 0.05) }), u = e0(e * 0.35, 1, c * 2);
      p.principal(b0(O(y(), u, -l * 0.3), u, [[0, 0], [l * 0.7, 0], [l, l * 0.55], [l * 0.86, l * 1.05], [l * 0.4, l * 1.42], [0, l * 1.5]], 8)), p.energia(pt(O(y(), u, l * 1.22), l * 0.2)), n.junta(B0(Be(7, 0, H0 * 1.99, (d) => {
        let [f, x] = Xt(u);
        return O(O(A, f, Math.cos(d) * l * 0.86), x, Math.sin(d) * l * 0.86);
      }), 0.03, { fecha: true }));
    }
  });
} }, { op: "carapaca", rotulo: "Ombreiras de carapa\xE7a", cor: "@rosto", faz(a46) {
  $0((e, t) => {
    let o = a46.em(t + "Arm"), r = a46.r[t + "Arm"], n = new RegExp(`Spine2|${t}Arm`);
    for (let [s, i, c, l] of [[0.12, 0.27, 0.13, 0.012], [0.02, 0.32, 0.16, 0.034], [-0.09, 0.35, 0.18, 0.056]]) {
      let A = a46.sobre(y(r.x + e * s, r.y, r.z), j, n).p;
      o.principal(Ex(y(A.x, A.y + l - 0.075, r.z), e0(e, 0.02, 0), j, i, c, 0.36, 0.34, 0.028));
    }
    o.principal(m8(y(r.x - e * 0.02, a46.m.ombro.y + 0.06, r.z), e0(e * 0.5, 1, 0), e0(-e, 0.4, 0), 0.19, 0.045));
  });
} }], cinturao: [{ op: "centopeia", rotulo: "Centopeia", cor: "@rosto", faz(a46) {
  let e = a46.em("Hips"), t = y(a46.cx, 1.54, 0.03), o = 26, r = a46.volta(t, e0(0, 1, 0.02), o, { serve: zs, folga: 4e-3 }), n = Math.round(o * 0.25) % o, s = Array.from({ length: o - 2 }, (u, d) => r.map((f) => f)[(r.reduce((f, x, M) => x.z > r[f].z ? M : f, 0) + 2 + d) % o]);
  s.forEach((u, d) => {
    let f = s[Math.min(d + 1, s.length - 1)], x = s[Math.max(0, d - 1)], M = f.clone().sub(x).normalize(), R = y(u.x - a46.cx, 0, u.z - 0.03).normalize(), _ = R.clone().cross(M).normalize(), E = Math.min(1, 0.55 + d / 6) * (d > o - 5 ? 0.92 : 1);
    e.principal(u0(O(u, R, 0.018), M, _, [[-0.034, -0.04 * E], [0.03, -0.047 * E], [0.03, 0.047 * E], [-0.034, 0.04 * E]], 0.03, 0.01));
    for (let g of [1, -1]) e.junta(B0([O(u, _, g * 0.04 * E), O(O(O(u, _, g * 0.085 * E), R, 0.03), M, 0.01), O(O(O(u, _, g * 0.115 * E), R, 4e-3), M, -0.012)], [0.011, 8e-3, 2e-3], { n: 4 }));
  });
  let i = s.at(-1), c = y(i.x - a46.cx, 0, i.z).normalize(), l = i.clone().sub(s.at(-2)).normalize(), A = c.clone().cross(l).normalize(), p = O(O(i, l, 0.058), c, 0.028);
  e.principal(u0(p, l, A, [[-0.045, -0.046], [0.02, -0.05], [0.052, -0.02], [0.052, 0.02], [0.02, 0.05], [-0.045, 0.046]], 0.044, 0.014));
  for (let u of [1, -1]) e.energia(pt(O(O(O(p, A, u * 0.026), l, 0.022), c, 0.03), 0.013)), e.junta(B0([O(O(p, l, 0.045), A, u * 0.03), O(O(p, l, 0.09), A, u * 0.036), O(O(p, l, 0.105), A, u * 8e-3)], [0.013, 0.01, 2e-3], { n: 4 })), e.principal(B0([O(O(p, A, u * 0.03), c, 0.02), O(O(O(p, A, u * 0.09), l, 0.05), c, 0.05), O(O(O(p, A, u * 0.14), l, 0.13), c, 0.05)], [7e-3, 5e-3, 2e-3], { n: 4 }));
} }, { op: "mandibula", rotulo: "Mand\xEDbula", de: "osso", cor: _x, faz(a46) {
  let e = a46.em("Hips"), t = y(a46.cx, 1.53, 0.02), o = a46.volta(t, j, 14, { serve: zs, folga: 0.016 });
  e.couro(tt(o, t, j, [[-0.045, -6e-3], [-0.045, 0.018], [0.045, 0.018], [0.045, -6e-3]]));
  let r = a46.sobre(y(a46.cx, 1.53, 0.2), _0, zs).p.add(y(0, 0, 0.034));
  for (let n of [1, -1]) {
    e.principal(B0(Be(7, -1, 1, (s) => y(r.x + s * 0.15, r.y + n * (0.062 - Math.abs(s) ** 2.4 * 0.05), r.z + 0.03 - s * s * 0.055)), (s) => 0.028 - Math.abs(s - 0.5) * 0.016, { n: 6 }));
    for (let s = 0; s < 6; s++) {
      let i = (s - 2.5) / 3;
      e.principal(Bo(y(r.x + i * 0.13, r.y + n * (0.045 - Math.abs(i) ** 2.4 * 0.04), r.z + 0.036 - i * i * 0.05), y(0, -n, 0), s === 0 || s === 5 || s === 2 ? 0.066 : 0.05, 0.015, 4));
    }
  }
  $0((n) => e.principal(Na(y(r.x + n * 0.158, r.y, r.z - 0.018), 0.036, 3 + n, 1.3)));
} }, { op: "tendoes", rotulo: "Tend\xF5es", cor: "@junta", cores: { osso: _x }, faz(a46) {
  let e = a46.em("Hips");
  for (let [t, o, r] of [[1.6, -4e-3, 0.024], [1.54, 4e-3, 0.031], [1.475, -2e-3, 0.026]]) {
    let n = y(a46.cx, t, 0.02), s = a46.volta(n, e0(t > 1.55 ? 0.05 : -0.05, 1, 0), 13, { serve: zs, folga: o });
    e.principal(B0(s, (i) => r * (1 + 0.28 * Math.sin(i * H0 * 26)), { fecha: true, liso: 2, n: 6 }));
  }
  a46.volta(y(a46.cx, 1.54, 0.02), j, 8, { serve: zs, folga: 0.038, giro: 0.5 }).forEach((t) => {
    let o = y(t.x - a46.cx, 0, t.z).normalize();
    e.osso(B0([t.clone().add(y(0, 0.085, 0)), O(t, o, 0.02).add(y(0, 0.04, 0)), O(t, o, 0.026).add(y(0, -0.05, 0)), O(t, o, 0.04).add(y(0, -0.12, 0))], [0.01, 0.02, 0.018, 2e-3]));
  });
} }], tanga: [{ op: "membrana", rotulo: "Saia de membrana", de: "membrana", cor: "#a08a3e", faz(a46) {
  a46.em("Hips").junta(B0(a46.volta(y(a46.cx, 1.47, 0.02), j, 14, { serve: zs, folga: 4e-3 }), 0.021, { fecha: true, liso: 2 }));
  for (let t of [1, -1]) {
    let o = y(a46.cx, 1.46, a46.sobre(y(a46.cx, 1.44, t * 0.1), y(0, 0, t), zs).p.z + t * 0.045), r = a46.em("Hips", { em: o, anima: Ft(t, t) }), n = [0.27, 0.43, 0.34, 0.5, 0.33, 0.4, 0.25], s = n.length, i = (l) => (l / (s - 1) - 0.5) * 0.36, c = (l) => -t * l * l * 0.9;
    for (let l = 0; l < s; l++) r.corpo(B0([y(i(l) * 0.8, 0.01, c(i(l))), y(i(l), -n[l] * 0.5, c(i(l)) + t * 0.018), y(i(l) * 1.12, -n[l], c(i(l)))], [0.017, 0.011, 2e-3], { n: 4 }));
    for (let l = 0; l < s - 1; l++) r.principal($t((A, p) => {
      let u = i(l) + (i(l + 1) - i(l)) * A, d = n[l] + (n[l + 1] - n[l]) * A - 0.13 * Math.sin(H0 * A);
      return y(u * (0.8 + 0.32 * p), -d * p * 0.97, c(u) + t * 0.016 * Math.sin(H0 * p));
    }, 2, 3, 7e-3));
  }
} }, { op: "tentaculos", rotulo: "Tent\xE1culos", cor: "@junta", cores: { papel: "#d8c69a" }, faz(a46) {
  a46.em("Hips").principal(B0(a46.volta(y(a46.cx, 1.47, 0.02), j, 14, { serve: zs, folga: 2e-3 }), 0.03, { fecha: true, liso: 2 }));
  for (let t of [1, -1]) for (let [o, r, n] of [[-0.12, 0.36, 0], [0, 0.5, 1.6], [0.12, 0.4, 3]]) {
    let s = a46.sobre(y(a46.cx + o, 1.44, t * 0.1), y(0, 0, t), zs).p.add(y(0, 0, t * 0.03)), i = a46.em("Hips", { em: s, anima: Ft(t, n) }), c = a46.em("Hips", { pai: i, em: y(0, -r * 0.5, t * 0.02), anima: (l, A, p) => {
      let u = Math.min(1, p.vel / 6);
      l.rotation.set(Math.sin(A * 2.2 + n) * 0.16 + t * u * 0.2, 0, Math.sin(A * 1.7 + n * 2) * 0.2);
    } });
    i.principal(B0([y(0, 0.02, 0), y(0.01, -r * 0.25, t * 0.02), y(0, -r * 0.52, t * 0.02)], [0.05, 0.044, 0.034], { n: 6, liso: 2 })), c.principal(B0([y(0, 0.01, 0), y(0, -r * 0.24, 0), y(o > 0 ? 0.03 : -0.03, -r * 0.42, t * 0.03), y(o > 0 ? 0.085 : -0.085, -r * 0.46, t * 0.05)], [0.034, 0.025, 0.015, 3e-3], { n: 6, liso: 2 }));
    for (let l = 0; l < 4; l++) i.papel(b0(y(4e-3, -0.03 - l * r * 0.125, t * (0.045 - l * 2e-3)), y(0, 0, t), [[0, 0], [0.018 - l * 2e-3, 0], [0.013, 0.01], [0, 7e-3]], 6));
  }
} }], placas: [{ op: "escamas", rotulo: "Escamas", cor: "@rosto", faz(a46) {
  $0((e, t) => {
    let o = a46.em(t + "UpLeg"), r = a46.r[t + "UpLeg"].x;
    for (let [n, s, i] of [[1.05, 4e-3, 1], [1.15, 0.014, 0], [1.25, 0.024, 1], [1.35, 0.034, 0]]) for (let c of i ? [-0.7, 0, 0.7] : [-1.05, -0.35, 0.35, 1.05]) {
      let l = y(Math.cos(c) * e, 0, Math.sin(c)), A = a46.sobre(y(r, n, 0.03), l, /UpLeg|Hips/);
      o.principal(Ex(y(A.p.x, n + 0.075, A.p.z).addScaledVector(l, s - 0.016), e0(l.x * 0.24, -1, l.z * 0.24), l, 0.145, 0.165, 0.2, 0.5, 0.018));
    }
  });
} }, { op: "patas", rotulo: "Patas de louva-a-deus", cor: "@rosto", cores: { osso: _x }, faz(a46) {
  $0((e, t) => {
    let o = a46.r[t + "UpLeg"].x, r = a46.sobre(y(o, 1.45, 0), y(e, 0, 0), /Hips|UpLeg|Spine/).p;
    a46.em("Hips").corpo(Ex(y(r.x - e * 0.02, 1.53, 0), e0(e * 0.32, -1, 0), y(e, 0.2, 0), 0.2, 0.17, 0.26, 0.45, 0.022));
    let s = new RegExp(`^${t}UpLeg$`), i = a46.naPele(s, false, a46.sobre(y(o, 1.25, -0.03), y(e, 0, 0), s).p), c = y(e * Math.max(r.x * e, a46.sobre(y(o, 1.27, -0.02), y(e, 0, 0), s).p.x * e) + e * 0.034, 1.42, 0), l = [y(0, 0, 0), y(e * 0.02, -0.33, -0.085), y(e * 0.045, -0.075, 0.135), y(e * 0.035, -0.19, 0.225)].map((d) => d.add(c)), A = (d, f, x, M, R = "principal") => {
      let _ = f.clone().sub(d), E = _.length();
      return i[R](b0(d, _, [[0, 0], [x * 0.55, 4e-3], [x, E * M], [x * 0.82, E * 0.72], [x * 0.5, E - 4e-3], [0, E]], 6)), _.normalize();
    }, p = A(l[0], l[1], 0.055, 0.32), u = A(l[1], l[2], 0.036, 0.4, "corpo");
    i.junta(pt(l[0], 0.036), pt(l[1], 0.038), pt(l[2], 0.028)), i.osso(B0([l[2], l[2].clone().lerp(l[3], 0.5).add(y(0, 0.03, 0.02)), l[3]], [0.026, 0.019, 2e-3], { liso: 2 }));
    for (let d = 0; d < 5; d++) i.osso(Bo(O(l[0], p, 0.08 + d * 0.045).add(y(0, 0, 0.03)), e0(0, 0.25, 1), 0.052 - d * 4e-3, 0.013, 4));
    for (let d = 0; d < 4; d++) i.osso(Bo(O(l[1], u, 0.1 + d * 0.045).add(y(0, 0.01, 0.022)), e0(0, -0.35, 1), 0.036, 0.011, 4));
  });
} }], cravos: [{ op: "ossos", rotulo: "Espinhos de osso", de: "osso", cor: _x, faz(a46) {
  $0((e, t) => {
    let o = new RegExp(`^${t}(Arm|ForeArm)$`), r = e < 0;
    for (let [n, s, i, c, l] of [["Arm", 0.66, 0, 0.15, 0.036], ["Arm", 0.78, -0.05, 0.12, 0.03], ["ForeArm", 1, -0.02, r ? 0.24 : 0.17, 0.042], ["ForeArm", 1.12, -0.04, r ? 0.27 : 0.15, 0.042], ["ForeArm", 1.24, -0.02, r ? 0.23 : 0.12, 0.036], ["ForeArm", 1.35, -0.03, r ? 0.17 : 0.09, 0.03]]) {
      let A = a46.sobre(y(a46.cx + e * s, 2.18, i), j, o).p;
      a46.em(t + n).principal(m8(A, e0(-e * 0.35, 1, 0), y(-e, 0, 0), c, l));
    }
  });
} }, { op: "pustulas", rotulo: "P\xFAstulas", cor: "@junta", faz(a46) {
  $0((e, t) => {
    let o = new RegExp(`^${t}(Arm|ForeArm)$`), r = xa(e > 0 ? 4 : 9), n = e < 0 ? 15 : 9;
    for (let s = 0; s < n; s++) {
      let i = 0.6 + (s + r() * 0.6) / n * 0.82, c = (r() - 0.5) * 2.7, l = y(0, Math.cos(c), Math.sin(c)), A = a46.sobre(y(a46.cx + e * i, 2.19, -0.02), l, o), p = (0.022 + r() * 0.026) * (e < 0 ? 1.15 : 1), u = a46.em(t + (i > 0.9 ? "ForeArm" : "Arm"));
      u.principal(b0(O(A.p, A.n, -0.012), A.n, [[0, 0], [p * 1.55, 0], [p * 1.2, p * 0.8], [p * 0.7, p], [0, p * 0.9]], 7)), u.energia(pt(O(A.p, A.n, p * 0.45), p * 0.78));
    }
  });
} }, { op: "fungos", rotulo: "Fungos nos bra\xE7os", de: "pano", cor: _E, cores: { papel: "#e4d8b4" }, faz(a46) {
  $0((e, t) => {
    let o = new RegExp(`^${t}(Arm|ForeArm)$`);
    for (let [r, n, s, i] of [[0.68, -0.3, 0.07, 0.055], [0.8, 0.35, 0.06, 0.045], [1.02, -0.2, 0.09, 0.066], [1.12, 0.45, 0.06, 0.046], [1.22, -0.45, 0.07, 0.052], [1.32, 0.1, 0.06, 0.044]]) {
      let c = y(0, Math.cos(n), Math.sin(n)), l = a46.sobre(y(a46.cx + e * r, 2.19, -0.02), c, o);
      bH(a46.em(t + (r > 0.9 ? "ForeArm" : "Arm")), l.p, c, s, i, y(-e * 0.75, 0, 0));
    }
  });
} }] };
var e1 = /^(Spine|Hips|Neck)/, f4 = y(0, 0, -1), MH = "#8e2f35", Tx = "#5c4030", h2 = (a46, e, t, o = 0.014, r = "segunda") => a46[r](b0(e, t, [[0, 0], [o, 0], [o * 0.7, o * 0.7], [0, o * 0.85]], 6)), m4 = (a46, e, t, o, r, n, s = 0.02, i = 8e-3) => {
  let c = t.clone().cross(o).normalize(), l = r.reduce((A, [p, u]) => [A[0] + p / r.length, A[1] + u / r.length], [0, 0]);
  a46.segunda(u0(e, t, o, r, n, i)), a46.principal(u0(O(e, c, n * 0.5), t, o, r.map(([A, p]) => {
    let u = A - l[0], d = p - l[1], f = Math.hypot(u, d) || 1, x = Math.max(0.2, 1 - s / f);
    return [l[0] + u * x, l[1] + d * x];
  }), n * 0.8, i));
}, RH = (a46, e, t, o, r, n, s = "principal") => {
  let i = t.clone().cross(o).normalize();
  a46[s](u0(e, i, t, qr(r, n), 0.012, 4e-3));
}, EE = (a46, e, t, o, r, n) => {
  let s = (c, l, A) => O(O(O(e, t, c * n), o, l * n), r, A * n), i = (c, l, A, p, u, d) => a46[d](u0(s(c, l, A), t, o, p.map(([f, x]) => [f * n, x * n]), u * n, 0.045 * n));
  for (let c = 0; c < 12; c++) {
    let l = c / 12 * H0 * 2 + 0.26, A = t.clone().multiplyScalar(Math.cos(l)).addScaledVector(o, Math.sin(l)), p = 0.62 + (Math.sin(l) < -0.5 ? 0.16 : 0) + c % 2 * 0.1;
    a46[c % 2 ? "principal" : "segunda"](u0(O(O(s(0, 0.02, 0.06 + c % 2 * 0.08), A, 0.36 * n), r, 0), A.clone().cross(r).normalize(), A, [[-0.2 * n, 0], [0.2 * n, 0], [0.15 * n, p * 0.55 * n], [0, p * n], [-0.15 * n, p * 0.55 * n]], 0.13 * n, 0.04 * n));
  }
  i(0, 0.06, 0.24, [[-0.36, 0.46], [0.36, 0.46], [0.54, 0.16], [0.42, -0.3], [0.2, -0.6], [-0.2, -0.6], [-0.42, -0.3], [-0.54, 0.16]], 0.3, "segunda"), i(0, 0.12, 0.45, [[-0.09, 0.38], [0.09, 0.38], [0.17, -0.3], [-0.17, -0.3]], 0.22, "segunda"), i(0, -0.32, 0.45, [[-0.3, 0.14], [0.3, 0.14], [0.24, -0.1], [-0.24, -0.1]], 0.26, "segunda"), i(0, -0.17, 0.6, [[-0.15, 0.07], [0.15, 0.07], [0, -0.1]], 0.12, "junta"), i(0, -0.47, 0.42, [[-0.2, 0.05], [0.2, 0.05], [0.14, -0.07], [-0.14, -0.07]], 0.12, "junta");
  for (let c of [1, -1]) i(c * 0.26, 0.2, 0.42, [[-0.15, -0.02 + (c < 0 ? 0.07 : 0)], [0.15, -0.02 + (c > 0 ? 0.07 : 0)], [0.15, 0.12], [-0.15, 0.12]], 0.1, "principal"), i(c * 0.25, 0.1, 0.41, [[-0.08, -0.03], [0.08, -0.03], [0.09, 0.04], [-0.09, 0.04]], 0.04, "energia"), i(c * 0.42, 0.5, 0.26, Dt(0.14, 5), 0.16, "segunda"), a46.osso(Bo(s(c * 0.17, -0.4, 0.55), o.clone().negate(), 0.2 * n, 0.055 * n, 4));
}, SH = { topo: [{ op: "penacho", rotulo: "Penacho", de: "pano", cor: MH, faz(a46) {
  let e = a46.m.cab, t = 13, o = /^Head$/, r = a46.em("Head"), n = [];
  for (let s = 0; s < t; s++) {
    let i = s / (t - 1), c = 0.9 - i * 2.2, l = e0(0, Math.cos(c), Math.sin(c)), A = a46.sobre(y(e.x, e.y - 0.15, e.c), l, o).p, p = 0.12 + 0.085 * Math.sin(H0 * Math.min(1, i * 0.9 + 0.12)), u = e0(0, Math.cos(c - 0.14), Math.sin(c - 0.14));
    n.push(O(A, l, 0.012)), r.principal(u0(O(A, l, 0.03), q0, u, [[-0.024, 0], [0.024, 0], [0.032, p * 0.8], [0.015, p + s % 2 * 0.018], [-0.01, p * 0.93], [-0.029, p * 0.86]], 0.042, 5e-3));
  }
  r.segunda(B0(n, 0.03, { n: 6, achata: 0.7 }));
  for (let s of [0, 6, 12]) h2(r, O(n[s], q0, 0.028), q0, 0.016);
} }, { op: "alado", rotulo: "Elmo alado", faz(a46) {
  let e = a46.m.cab, t = a46.em("Head");
  $0((o) => {
    let r = a46.sobre(y(e.x + o * 0.05, e.y - 0.15, e.c), y(o, 0, 0), /^Head$/).p, n = e0(o, 0, 0.25);
    t.segunda(b0(O(r, q0, -o * 0.01), y(o, 0, 0), [[0, 0], [0.062, 0], [0.05, 0.024], [0, 0.03]], 8)), [[0.05, 0.4, 0.05], [0.28, 0.37, 0.048], [0.54, 0.32, 0.045], [0.82, 0.26, 0.04], [1.12, 0.2, 0.036]].forEach(([s, i, c], l) => RH(t, O(r, q0, o * (0.02 + l * 8e-3)), e0(o * (0.34 + l * 0.05), Math.cos(s), -Math.sin(s)), n, i, c, l % 2 ? "segunda" : "principal")), t.cristal(b0(O(r, q0, o * 0.058), y(o, 0, 0), [[0, 0], [0.024, 0], [0.014, 0.018], [0, 0.022]], 6));
  });
} }, { op: "chifres", rotulo: "Chifres de guerra", de: "osso", cor: "#d8cda8", faz(a46) {
  let e = a46.m.cab, t = a46.em("Head");
  $0((o) => {
    let r = a46.sobre(y(e.x + o * 0.04, e.y - 0.1, e.c), e0(o, 0.25, 0), /^Head$/).p, n = [O(r, q0, -o * 0.02), r.clone().add(y(o * 0.1, 5e-3, 0)), r.clone().add(y(o * 0.2, 0.06, 0.01)), r.clone().add(y(o * 0.24, 0.18, 0.04)), r.clone().add(y(o * 0.19, 0.31, 0.08))];
    t.principal(B0(n, [0.056, 0.05, 0.041, 0.027, 2e-3], { n: 6, liso: 2 }));
    for (let [s, i] of [[1, 0.064], [2, 0.052]]) t.segunda(Ze(n[s].clone().lerp(n[s + 1], -0.25), n[s + 1].clone().sub(n[s - 1]).normalize(), i, 0.014, 7));
    t.segunda(b0(O(r, q0, -o * 0.02), e0(o, 0.1, 0), [[0, 0], [0.078, 0], [0.068, 0.034], [0, 0.036]], 7));
  });
} }, { op: "ameias", rotulo: "Coroa de ameias", faz(a46) {
  let e = a46.m.cab, t = a46.em("Head"), o = y(e.x, e.y - 0.075, e.c), r = 8, n = a46.volta(o, j, r, { serve: /^Head$/, folga: 0.022, giro: 0.5 });
  t.segunda(tt(n, o, j, [[-0.036, -0.02], [-0.036, 0.014], [-0.01, 0.022], [0.01, 0.022], [0.026, 0.012], [0.026, -0.02]])), t.principal(tt(n, o, j, [[0.02, -0.034], [0.02, 8e-3], [0.1, 0.022], [0.1, -0.02]])), n.forEach((s, i) => {
    let c = n[(i + 1) % r], l = s.clone().lerp(c, 0.5), A = y(l.x - o.x, 0, l.z - o.z).normalize(), p = s.distanceTo(c) * 0.33;
    t.principal(u0(y(l.x, o.y + 0.13, l.z).addScaledVector(A, 2e-3), j.clone().cross(A), j, [[-p, -0.04], [p, -0.04], [p, 0.044], [-p, 0.044]], 0.044, 8e-3)), i % 2 === 0 && t.energia(u0(y(l.x, o.y + 0.058, l.z).addScaledVector(A, 0.026), j.clone().cross(A), j, [[-0.01, -0.024], [0.01, -0.024], [0.01, 0.014], [0, 0.028], [-0.01, 0.014]], 0.012, 0));
  });
} }, { op: "crina", rotulo: "Crina solta", de: "pano", cor: "#d9c9a3", cores: { papel: "#b0986a" }, faz(a46) {
  let e = a46.m.cab, t = a46.sobre(y(e.x, e.y, e.c - 0.03), j, /^Head$/).p;
  a46.em("Head").segunda(b0(O(t, j, -0.02), e0(0, 1, -0.3), [[0, 0], [0.05, 0], [0.036, 0.07], [0.046, 0.1], [0.03, 0.13], [0, 0.13]], 8));
  let r = null, n = O(t, e0(0, 1, -0.3), 0.1), s = 0.125, i = [[0, 0, 1], [0.95, 0.15, 0.8], [-0.95, 0.15, 0.9], [0.5, 0.8, 1.1], [-0.5, 0.8, 0.95], [0.55, -0.75, 0.75], [-0.55, -0.75, 1.05]];
  for (let c = 0; c < 5; c++) {
    let l = a46.em("Head", { em: c ? y(0, 0, -s) : n, pai: r, anima: (d, f, x) => {
      let M = Math.min(1, x.vel / 6);
      d.rotation.set((c ? -0.44 + M * 0.3 : 0.7 - M * 0.25) + Math.sin(f * (2.2 + M * 5) - c * 0.7) * (0.05 + M * 0.07), Math.sin(f * 1.6 - c * 0.6) * 0.07, 0);
    } }), A = [0.022, 0.044, 0.052, 0.05, 0.046][c], p = [0.044, 0.052, 0.05, 0.046, 0.05][c], u = c === 4;
    r = l, i.forEach(([d, f, x], M) => {
      let R = u ? s * x * 1.3 : s * 1.04;
      l[M % 3 === 2 ? "papel" : "principal"](B0([y(d * A, f * A, 0.01), y(d * (A + p) * 0.51, f * (A + p) * 0.51, -R * 0.5), y(d * p, f * p, -R)], [A * 0.46 + 4e-3, 0.023, u ? 1e-3 : 0.022], { n: 4 }));
    });
  }
} }], dorso: [{ op: "estandarte", rotulo: "Estandarte", de: "pano", cor: MH, cores: { madeira: "#6b4a33" }, faz(a46) {
  let e = a46.sobre(y(a46.cx + 0.17, 2.1, -0.2), f4, e1).p, t = a46.em("Spine2"), o = a46.cx + 0.17, r = e.z - 0.05, n = y(o, 3.32, r);
  t.corpo(u0(y(o, 2.02, e.z - 0.015), q0, j, Dt(0.1, 8), 0.05, 0.012));
  for (let A of [2.1, 1.93]) t.segunda(Ze(y(o, A, r), j, 0.034, 0.013, 7));
  t.couro(ct(y(o, 1.78, r), n, 0.021, 0.018, 7)), t.segunda(b0(n, j, [[0, 0], [0.03, 0], [0.02, 0.03], [0.044, 0.08], [0, 0.23]], 4), ct(y(o - 0.25, 3.2, r), y(o + 0.25, 3.2, r), 0.014, 0.014, 6), pt(y(o - 0.25, 3.2, r), 0.026), pt(y(o + 0.25, 3.2, r), 0.026));
  let s = null, i = 4, c = 0.185, l = 0.21;
  for (let A = 0; A < i; A++) {
    let p = a46.em("Spine2", { em: A ? y(0, -c, 0) : y(o, 3.185, r - 0.016), pai: s, anima: (d, f, x) => {
      let M = Math.min(1, x.vel / 6);
      d.rotation.set((A ? 0.05 : 0.16) * M + Math.sin(f * (2 + M * 5) - A * 0.9) * (0.05 + M * 0.09) * (A ? 1 : 0.5) + x.pesoAr * 0.12, 0, Math.sin(f * 1.3 - A) * 0.015);
    } });
    s = p;
    let u = A === i - 1 ? [[-l, 4e-3], [l, 4e-3], [l, -c * 1.1], [l * 0.5, -c * 0.5], [0, -c * 1.35], [-l * 0.5, -c * 0.5], [-l, -c * 1.1]] : [[-l, 4e-3], [l, 4e-3], [l, -c - 4e-3], [-l, -c - 4e-3]];
    if (p.principal(u0(y(), q0, j, u.reverse(), 0.012, 0)), $0((d) => p.segunda(u0(y(d * (l - 0.016), -c / 2, 0), q0, j, [[-0.014, -c / 2], [0.014, -c / 2], [0.014, c / 2], [-0.014, c / 2]], 0.022, 0))), A === 1) for (let d of [1, -1]) p.segunda(u0(y(0, -c * 0.62, d * 0.01), q0, j, Nr(0.105, 8, 0.5), 0.01, 2e-3));
  }
} }, { op: "lancas", rotulo: "Lan\xE7as cruzadas", de: "metal", cor: "#b9c1ca", cores: { madeira: "#6b4a33" }, faz(a46) {
  let e = a46.em("Spine2"), t = a46.sobre(y(a46.cx, 2.12, -0.2), f4, e1).p, o = y(a46.cx, 2.12, t.z - 0.06);
  $0((r) => {
    let n = e0(r * 0.56, 1, -0.05), s = O(o, _0, r * 0.026 - 0.01), i = O(s, n, -0.62), c = O(s, n, 0.86);
    e.couro(ct(i, c, 0.021, 0.019, 7)), e.segunda(b0(O(i, n, -0.01), n.clone().negate(), [[0, 0], [0.026, 0], [0.018, 0.05], [0, 0.1]], 6), b0(O(c, n, -0.05), n, [[0, 0], [0.026, 0], [0.034, 0.03], [0.022, 0.07], [0, 0.08]], 6));
    let l = n.clone().cross(_0).normalize();
    e.principal(u0(O(c, n, 0.01), l, n, [[-0.02, 0], [0.02, 0], [0.066, 0.09], [0.04, 0.19], [0, 0.33], [-0.04, 0.19], [-0.066, 0.09]], 0.02, 9e-3)), e.pano(u0(O(c, n, -0.11), l, n, [[-0.034, -0.07], [-0.012, -0.045], [0.012, -0.08], [0.036, -0.04], [0.028, 0.045], [-0.028, 0.045]], 0.05, 4e-3));
  }), m4(e, O(o, _0, 0.028), q0.clone().negate(), j, Dt(0.14, 6), 0.05, 0.024), e.cristal(b0(O(o, _0, -0.03), f4, [[0, 0], [0.046, 4e-3], [0.032, 0.03], [0, 0.038]], 6));
} }, { op: "gerador", rotulo: "Gerador de campo", faz(a46) {
  let e = a46.em("Spine2"), t = a46.sobre(y(a46.cx, 2.12, -0.2), f4, e1).p, o = y(a46.cx, 2.13, t.z - 0.05), r = q0.clone().negate();
  m4(e, o, r, j, [[-0.2, -0.2], [0.2, -0.2], [0.25, -0.08], [0.25, 0.12], [0.16, 0.24], [-0.16, 0.24], [-0.25, 0.12], [-0.25, -0.08]], 0.11, 0.028, 0.016), e.junta(b0(O(o, _0, -0.09), f4, [[0, 0], [0.128, 0], [0.118, 0.03], [0.085, 0.034], [0.08, 0.016], [0, 0.014]], 12)), e.energia(u0(O(o, _0, -0.112), r, j, Dt(0.072, 6), 0.012, 0)), $0((n) => {
    for (let s of [0.03, -0.05, -0.13]) e.junta(u0(y(o.x + n * 0.178, o.y + s, o.z - 0.086), r, j, [[-0.028, -0.016], [0.028, -0.016], [0.028, 0.016], [-0.028, 0.016]], 0.014, 3e-3));
    e.segunda(B0([y(o.x + n * 0.19, o.y + 0.15, o.z - 0.02), y(o.x + n * 0.3, o.y + 0.24, o.z - 0.02), y(o.x + n * 0.3, o.y + 0.1, o.z + 0.1)], 0.024, { n: 7, liso: 3 }));
  });
  for (let [n, [s, i]] of [[0, 0.3], [2.09, 0.3], [4.19, 0.3]].entries()) {
    let c = a46.em("Spine2", { em: y(o.x, o.y + 0.02, o.z - 0.12), anima: (l, A, p) => {
      let u = A * (0.7 + p.carga * 3) + s;
      l.position.set(o.x + Math.cos(u) * i, o.y + 0.02 + Math.sin(u) * i, o.z - 0.13 + Math.sin(A * 2 + n) * 0.015), l.rotation.z = u * 0.5;
    } });
    c.energia(u0(y(), r, j, Dt(0.062, 6), 0.012, 0)), c.principal(B0(Be(6, 0, H0 * 5 / 3, (l) => y(Math.cos(l + H0 / 6) * 0.08, Math.sin(l + H0 / 6) * 0.08, 0)), 0.012, { fecha: true, n: 4 }));
  }
} }, { op: "espadao", rotulo: "Espad\xE3o", de: "metal", cor: "#bcc5cf", cores: { couro: Tx }, faz(a46) {
  let e = a46.em("Spine2"), t = a46.sobre(y(a46.cx, 2.12, -0.2), f4, e1).p, o = e0(0.5, -1, 0), r = y(a46.cx - 0.06, 2.2, t.z - 0.07), n = o.clone().cross(_0).normalize(), s = O(r, o, -0.38);
  e.principal(u0(s, n, o, [[-0.075, 0], [0.075, 0], [0.08, 0.16], [0.066, 0.2], [0.066, 1.02], [0, 1.2], [-0.066, 1.02], [-0.066, 0.2], [-0.08, 0.16]], 0.024, 0.012)), e.energia(u0(O(O(s, o, 0.5), _0, -0.022), n, o, [[-0.01, -0.28], [0.01, -0.28], [0.01, 0.34], [0, 0.4], [-0.01, 0.34]], 8e-3, 0), u0(O(O(s, o, 0.5), _0, 0.022), n, o, [[-0.01, -0.28], [0.01, -0.28], [0.01, 0.34], [0, 0.4], [-0.01, 0.34]], 8e-3, 0)), e.segunda(u0(s, n, o, [[-0.18, -0.05], [-0.06, -0.034], [0.06, -0.034], [0.18, -0.05], [0.2, 0.01], [0.06, 0.03], [-0.06, 0.03], [-0.2, 0.01]], 0.05, 0.012), b0(O(s, o, -0.3), o.clone().negate(), [[0, 0], [0.026, 0], [0.042, 0.03], [0.03, 0.062], [0, 0.072]], 7)), e.couro(ct(O(s, o, -0.03), O(s, o, -0.31), 0.023, 0.021, 7)), e.junta(...[-0.09, -0.16, -0.23].map((i) => Ze(O(s, o, i), o, 0.024, 7e-3, 7))), m4(e, O(O(r, o, 0.1), _0, 0.045), n, o, [[-0.11, -0.06], [0.11, -0.06], [0.11, 0.06], [-0.11, 0.06]], 0.03, 0.016), e.couro(tt([[-0.1, -0.03], [0.1, -0.03], [0.1, 0.04], [-0.1, 0.04]].map(([i, c]) => O(O(O(r, o, 0.1), n, i), _0, c)), O(r, o, 0.1), o, [[-0.03, 0], [-0.03, 0.012], [0.03, 0.012], [0.03, 0]]));
} }, { op: "martelo", rotulo: "Martelo de guerra", cores: { couro: Tx }, faz(a46) {
  let e = a46.em("Spine2"), t = a46.sobre(y(a46.cx, 2.12, -0.2), f4, e1).p, o = e0(-0.42, 1, 0), r = y(a46.cx, 2.12, t.z - 0.08), n = O(r, o, -0.62), s = O(r, o, 0.56), i = o.clone().cross(_0).normalize();
  e.couro(ct(n, s, 0.025, 0.025, 7)), e.junta(...[-0.45, -0.36, -0.27].map((c) => Ze(O(r, o, c), o, 0.027, 8e-3, 7))), e.segunda(b0(n, o.clone().negate(), [[0, 0], [0.034, 0], [0.04, 0.03], [0, 0.07]], 7)), e.principal(b0(O(O(s, o, 0.02), i, -0.22), i, [[0, 0], [0.1, 0], [0.118, 0.03], [0.118, 0.07], [0.08, 0.1], [0.08, 0.34], [0.118, 0.37], [0.118, 0.41], [0.1, 0.44], [0, 0.44]], 8, H0 / 8)), e.segunda(b0(O(O(s, o, 0.02), i, -0.05), i, [[0.07, 0], [0.098, 5e-3], [0.098, 0.095], [0.07, 0.1]], 8, H0 / 8), b0(O(s, o, 0.09), o, [[0, 0], [0.034, 0], [0.024, 0.04], [0, 0.12]], 6)), e.energia(...vi(O(O(s, o, 0.02), _0, -0.096), i, o, 0.036, 2)), m4(e, O(r, _0, 0.05), q0.clone().negate(), j, Dt(0.1, 8), 0.04, 0.018);
} }], flanco: [{ op: "cravos", rotulo: "Cravos de a\xE7o", faz(a46) {
  $0((e, t) => {
    let o = a46.r[t + "Arm"], r = new RegExp(`Spine2|${t}Arm`);
    for (let [n, s, i, c] of [[-0.04, 0, 0.25, 0.05], [0.04, 0.11, 0.18, 0.042], [0.05, -0.12, 0.18, 0.042], [0.11, -0.01, 0.17, 0.04]]) {
      let l = a46.sobre(y(o.x + e * n, o.y, o.z + s), j, r).p, A = e0(e * (0.35 + n * 2.6), 1, s * 2.6), p = a46.naPele(r, false, l, e * 0.75);
      p.segunda(b0(O(l, A, -0.03), A, [[0, 0], [c * 1.55, 0], [c * 1.5, 0.04], [c * 1.1, 0.056], [0, 0.056]], 6)), p.principal(Bo(O(l, A, 0.02), A, i, c, 4));
    }
  });
} }, { op: "asas", rotulo: "Ombreiras de \xE1guia", faz(a46) {
  $0((e, t) => {
    let o = a46.r[t + "Arm"], r = new RegExp(`Spine2|${t}Arm`), n = a46.sobre(y(o.x - e * 0.05, o.y, o.z), j, r).p, s = a46.naPele(r, false, n, e * 0.95);
    for (let i = 0; i < 6; i++) {
      let c = -0.2 + i * 0.27, l = 0.4 - i * 0.035;
      RH(s, y(n.x + e * (0.02 + i * 0.022), n.y - 0.01 - i * 0.012, n.z - 0.03 - i * 0.012), e0(e * (0.42 + i * 0.17), Math.cos(c) * 0.95, -0.28 - i * 0.12), e0(e * 0.7, 0.3, 0.8), l, 0.052, i % 2 ? "segunda" : "principal");
    }
    s.segunda(b0(y(n.x, n.y - 0.03, n.z - 0.02), e0(e * 0.4, 1, 0), [[0, 0], [0.1, 0], [0.085, 0.045], [0.04, 0.07], [0, 0.074]], 8)), s.cristal(b0(y(n.x + e * 0.026, n.y + 0.036, n.z - 0.02), e0(e * 0.4, 1, 0), [[0, 0], [0.028, 4e-3], [0.018, 0.024], [0, 0.03]], 6));
  });
} }, { op: "gola", rotulo: "Gola blindada", faz(a46) {
  let e = a46.em("Spine2");
  $0((t, o) => {
    let r = a46.cx + t * 0.3;
    for (let [n, s, i] of [[0.55, 0.13, 0], [-0.05, 0.17, 0.018], [-0.7, 0.18, 0]]) {
      let c = y(r - t * Math.abs(n) * 0.055, 0, -0.03 + n * 0.2), l = a46.sobre(y(c.x, 2.3, c.z), j, /Spine2|Arm/, 0.5).p, A = e0(t, 0.12, n * 0.9), p = j.clone().cross(A).normalize(), u = e0(t * 0.42, 1, n * 0.3);
      m4(e, O(l, A, i).add(y(0, s * 0.42, 0)), p, u, [[-0.085, -s * 0.56], [0.085, -s * 0.56], [0.08, s * 0.3], [0.03, s * 0.52], [-0.03, s * 0.52], [-0.08, s * 0.3]], 0.022, 0.018), h2(e, O(O(l, A, i + 0.03), u, s * 0.06), A, 0.014);
    }
  });
} }], emblema: [{ op: "sol", rotulo: "Sol", faz(a46) {
  let e = a46.m.escudo, t = a46.em("LeftForeArm");
  t.segunda(u0(e.p(0, 0, 0), e.u, e.v, Nr(0.24, 12, 0.56), 0.024, 8e-3), b0(e.p(0, 0, 0.012), e.n, [[0, 0], [0.12, 0], [0.105, 0.03], [0.05, 0.05], [0, 0.054]], 10)), t.energia(u0(e.p(0, 0, 0.062), e.u, e.v, Dt(0.036, 6), 0.012, 2e-3));
} }, { op: "leao", rotulo: "Le\xE3o", faz(a46) {
  let e = a46.m.escudo, t = a46.em("LeftForeArm");
  EE(t, e.p(-0.02, 0, 0), e.v.clone().negate(), e.u.clone().negate(), e.n, 0.21);
} }, { op: "ponta", rotulo: "Espor\xE3o", faz(a46) {
  let e = a46.m.escudo, t = a46.em("LeftForeArm");
  t.segunda(b0(e.p(0, 0, -0.01), e.n, [[0, 0], [0.16, 0], [0.145, 0.034], [0.09, 0.056], [0, 0.058]], 8)), t.principal(b0(e.p(0, 0, 0.04), e.n, [[0, 0], [0.074, 0], [0.056, 0.07], [0.03, 0.2], [0, 0.32]], 4));
  for (let o = 0; o < 8; o++) {
    let r = o / 8 * H0 * 2 + 0.2;
    h2(t, e.p(Math.cos(r) * 0.122, Math.sin(r) * 0.122, 0.036), e.n, 0.015, "principal");
  }
} }, { op: "garras", rotulo: "Tr\xEAs garras", faz(a46) {
  let e = a46.m.escudo, t = a46.em("LeftForeArm"), o = e.u.clone().addScaledVector(e.v, 0.4).normalize(), r = o.clone().cross(e.n).normalize();
  for (let n of [-0.09, 0, 0.09]) t.energia(u0(O(e.p(0, 0, 4e-3), r, n), r, o, [[-4e-3, -0.22], [0.024, -0.09], [0.022, 0.08], [2e-3, 0.24], [-0.02, 0.09], [-0.022, -0.08]].map(([s, i]) => [s, i * (n ? 0.86 : 1.06)]), 0.014, 0));
} }, { op: "runa", rotulo: "Runa de energia", faz(a46) {
  let e = a46.m.escudo, t = a46.em("LeftForeArm"), o = e.u.clone().negate(), r = o.clone().cross(e.n).normalize();
  t.junta(u0(e.p(0, 0, 0), r, o, Dt(0.21, 6), 0.02, 8e-3)), t.segunda(B0(Be(6, 0, H0 * 5 / 3, (n) => O(O(e.p(0, 0, 0.012), r, Math.cos(n + H0 / 6) * 0.215), o, Math.sin(n + H0 / 6) * 0.215)), 0.018, { fecha: true, n: 4 })), t.energia(...vi(e.p(0, 0, 0.018), r, o, 0.12, 0));
} }], escudo: [{ op: "redondo", rotulo: "Escudo redondo", faz(a46) {
  let e = a46.m.escudo, t = a46.em("LeftForeArm"), o = 0.5, r = 16;
  t.principal(b0(e.p(0.02, 0, -0.1), e.n, [[0, -0.02], [o * 0.94, -0.03], [o, 0], [o * 0.95, 0.02], [o * 0.62, 0.06], [0.2, 0.082], [0, 0.084]], r)), t.segunda(b0(e.p(0.02, 0, -0.1), e.n, [[o * 0.9, -0.04], [o * 1.05, -0.03], [o * 1.07, 0.014], [o * 0.99, 0.036], [o * 0.89, 0.03]], r), b0(e.p(0.02, 0, -0.1), e.n, [[0.23, 0.06], [0.29, 0.064], [0.285, 0.088], [0.235, 0.094]], r));
  for (let n = 0; n < 12; n++) {
    let s = n / 12 * H0 * 2;
    h2(t, e.p(0.02 + Math.cos(s) * o * 0.98, Math.sin(s) * o * 0.98, -0.066), e.n, 0.019, "junta");
  }
  t.junta(ct(e.p(-0.18, 0, -0.14), e.p(0.24, 0, -0.14), 0.04, 0.04, 6));
} }, { op: "pipa", rotulo: "Escudo em gota", faz(a46) {
  let e = a46.m.escudo, t = a46.em("LeftForeArm"), o = [[-0.46, 0], [-0.43, 0.2], [-0.3, 0.34], [-0.1, 0.38], [0.16, 0.33], [0.42, 0.21], [0.74, 0]], r = [...o, ...o.slice(1, -1).reverse().map(([d, f]) => [d, -f])], n = (d, f) => -0.09 + 0.09 * (1 - (f / 0.38) ** 2) - Math.max(0, d - 0.2) * 0.1, s = (d) => r.map(([f, x]) => e.p(f * d + 0.02 * (1 - d), x * d, n(f * d, x * d))), i = [1, 0.62, 0.3], c = [], l = i.map(s), A = e.p(0.02, 0, 4e-3), p = r.length;
  for (let d = 0; d < 2; d++) for (let f = 0; f < p; f++) {
    let x = l[d][f], M = l[d][(f + 1) % p], R = l[d + 1][(f + 1) % p], _ = l[d + 1][f];
    c.push(x, M, R, x, R, _);
  }
  for (let d = 0; d < p; d++) c.push(l[2][d], l[2][(d + 1) % p], A);
  let u = c.map((d) => d.clone().addScaledVector(e.n, -0.045));
  t.principal(Er0(c, u)), t.segunda(B0(l[0].map((d) => d.clone().addScaledVector(e.n, -0.02)), 0.034, { fecha: true, n: 5 }), B0([e.p(-0.44, 0, 6e-3), e.p(-0.2, 0, 0.018)], 0.02, { n: 5 }), B0([e.p(0.3, 0, 2e-3), e.p(0.7, 0, -0.05)], 0.02, { n: 5 })), r.forEach(([d, f]) => h2(t, e.p(d * 0.9, f * 0.88, n(d * 0.9, f * 0.88) + 2e-3), e.n, 0.016, "junta")), t.junta(ct(e.p(-0.18, 0, -0.14), e.p(0.24, 0, -0.14), 0.04, 0.04, 6));
} }], frisos: [{ op: "laminas", rotulo: "L\xE2minas em camadas", faz(a46) {
  $0((e, t) => {
    let o = a46.r[t + "Arm"], r = new RegExp(`Spine2|${t}Arm`), n = 7;
    for (let [s, i, c, l] of [[0.125, 0.11, 4e-3, 1.1], [0.045, 0.115, 0.018, 1.15], [-0.04, 0.12, 0.032, 1.15]]) {
      let A = (f, x) => {
        let M = y(0, Math.cos(f), Math.sin(f)), R = (E) => a46.sobre(y(o.x + e * E, o.y, o.z), M, r).p.sub(y(o.x + e * E, o.y, o.z)).dot(M), _ = s + x * i;
        return O(y(o.x + e * _, o.y, o.z), M, Math.max(R(_), (R(_ - 0.03) + R(_ + 0.03)) / 2) + c + 0.012 + x * 0.012);
      }, p = Be(n, -l, l, (f) => f), u = a46.naPele(r, false, A(0, 0.5)), d = p.map((f) => [A(f, 0), A(f, 1)]);
      for (let f = 0; f < n - 1; f++) u.principal($t((x, M) => d[f][0].clone().lerp(d[f + 1][0], x).lerp(d[f][1].clone().lerp(d[f + 1][1], x), M), 1, 1, 0.022));
      u.segunda(B0(d.map((f) => f[1].clone()), 0.0155, { n: 4 }));
      for (let f of [1, 3, 5]) {
        let x = d[f][0].clone().lerp(d[f][1], 0.55);
        h2(u, x, y(0, x.y - o.y, x.z - o.z).normalize(), 0.015);
      }
    }
  });
} }, { op: "leao", rotulo: "Ombreiras de le\xE3o", faz(a46) {
  $0((e, t) => {
    let o = a46.r[t + "Arm"], r = new RegExp(`Spine2|${t}Arm`), n = a46.sobre(y(o.x + e * 0.07, o.y, o.z + 0.02), e0(e * 0.25, 1, 0.3), r), s = a46.naPele(r, false, n.p), i = e0(e * 0.3, 1, 0.42), c = e0(-e, 0.3, 0).addScaledVector(i, -e0(-e, 0.3, 0).dot(i)).normalize(), l = c.clone().cross(i);
    s.segunda(b0(O(n.p, i, -0.075), i, [[0, 0], [0.165, 0], [0.15, 0.07], [0.12, 0.09], [0, 0.092]], 12)), EE(s, O(n.p, i, 4e-3), l, c, i, 0.14);
  });
} }], joelheiras: [{ op: "espigao", rotulo: "Joelheiras com espig\xE3o", faz(a46) {
  $0((e, t) => {
    let o = a46.em(t + "Leg"), r = a46.sobre(y(a46.r[t + "Leg"].x, 0.86, 0), _0, /Leg$/).p, n = e0(0, 0.24, 1);
    m4(o, O(r, _0, 0.012), q0, j, [[-0.075, -0.09], [0, -0.13], [0.075, -0.09], [0.09, 0.03], [0.05, 0.1], [-0.05, 0.1], [-0.09, 0.03]], 0.04, 0.02, 0.012), o.principal(b0(O(r, _0, 0.034), n, [[0, 0], [0.052, 0], [0.034, 0.05], [0.016, 0.11], [0, 0.18]], 4));
  });
} }, { op: "broqueis", rotulo: "Broqu\xE9is nos joelhos", faz(a46) {
  $0((e, t) => {
    let o = a46.em(t + "Leg"), r = a46.sobre(y(a46.r[t + "Leg"].x, 0.86, 0), _0, /Leg$/).p;
    o.principal(b0(O(r, _0, -4e-3), _0, [[0, 0], [0.105, 0], [0.1, 0.02], [0.06, 0.042], [0, 0.05]], 10)), o.segunda(b0(O(r, _0, -8e-3), _0, [[0.092, 0], [0.12, 2e-3], [0.12, 0.022], [0.092, 0.032]], 10), b0(O(r, _0, 0.036), _0, [[0, 0], [0.036, 0], [0.026, 0.024], [0, 0.034]], 8)), o.principal(u0(O(r, y(0, -1, 0), 0.15).add(y(0, 0, -4e-3)), q0, j, [[-0.05, 0.05], [0.05, 0.05], [0.04, -0.09], [0, -0.13], [-0.04, -0.09]], 0.03, 0.01));
  });
} }], cinturao: [{ op: "campeao", rotulo: "Cintur\xE3o do le\xE3o", cores: { couro: Tx }, faz(a46) {
  let e = a46.em("Hips"), t = y(a46.cx, 1.62, 0.01), o = a46.volta(t, j, 16, { serve: e1, folga: 4e-3 });
  e.couro(tt(o, t, j, [[-0.052, -6e-3], [-0.052, 0.018], [0.052, 0.018], [0.052, -6e-3]]));
  let r = a46.sobre(y(a46.cx, 1.62, 0.2), _0, e1).p.add(y(0, 0, 0.02));
  m4(e, r, q0, j, Dt(0.112, 8), 0.034, 0.018, 0.012), EE(e, O(r, _0, 0.02), q0, j, _0, 0.076), o.forEach((n, s) => {
    let i = y(n.x - a46.cx, 0, n.z).normalize();
    i.z > 0.7 || s % 2 || (e.segunda(u0(O(n, i, 0.026), j.clone().cross(i), j, Dt(0.046, 6), 0.02, 8e-3)), h2(e, O(n, i, 0.042), i, 0.014, "principal"));
  });
} }, { op: "bolsas", rotulo: "Cinto de campanha", de: "couro", cor: Tx, faz(a46) {
  let e = a46.em("Hips"), t = y(a46.cx, 1.6, 0.01), o = a46.volta(t, j, 16, { serve: e1, folga: 4e-3 });
  e.principal(tt(o, t, j, [[-0.036, -6e-3], [-0.036, 0.018], [0.036, 0.018], [0.036, -6e-3]]));
  let r = a46.sobre(y(a46.cx, 1.6, 0.2), _0, e1).p.add(y(0, 0, 0.024));
  e.segunda(B0([[-0.055, -0.045], [0.055, -0.045], [0.055, 0.045], [-0.055, 0.045]].map(([n, s]) => y(r.x + n, r.y + s, r.z)), 0.014, { fecha: true, n: 4 }), ct(y(r.x, r.y, r.z + 6e-3), y(r.x + 0.055, r.y, r.z + 0.01), 9e-3, 9e-3, 4));
  for (let [n, s, i] of [[0.72, 0.05, 0.12], [-0.72, 0.05, 0.12], [1.35, 0.06, 0.15], [-1.35, 0.06, 0.15], [2.5, 0.075, 0.13], [-2.5, 0.075, 0.13]]) {
    let c = y(Math.sin(n), 0, Math.cos(n)), l = a46.sobre(y(a46.cx, 1.6, 0.01), c, e1).p, A = j.clone().cross(c), p = a46.em("Hips", { em: l, anima: Ft(c.z, n, c.x) }), u = y();
    p.principal(u0(O(u, c, 0.05).add(y(0, -0.035, 0)), A, j, [[-s, -i / 2], [s, -i / 2], [s, i / 2], [-s, i / 2]], 0.05, 0.012), u0(O(u, c, 0.088).add(y(0, 0, 0)), A, j, [[-s * 1.05, 0.036], [-s * 0.6, -0.04], [s * 0.6, -0.04], [s * 1.05, 0.036]], 0.014, 4e-3)), h2(p, O(u, c, 0.096).add(y(0, -0.024, 0)), c, 0.013);
  }
} }], placas: [{ op: "tiras", rotulo: "Saiote de tiras", de: "couro", cor: "#6d2f2c", faz(a46) {
  let e = y(a46.cx, 1.53, 0.01), t = a46.em("Hips"), o = a46.volta(e, j, 16, { serve: e1, folga: 8e-3 });
  t.segunda(tt(o, e, j, [[-0.02, -6e-3], [-0.02, 0.018], [0.02, 0.018], [0.02, -6e-3]])), a46.volta(e, j, 16, { serve: e1, folga: 0.02, giro: 0.5 }).forEach((r, n) => {
    let s = y(r.x - a46.cx, 0, r.z).normalize(), i = j.clone().cross(s), c = a46.em("Hips", { em: r, anima: Ft(s.z, n, s.x) }), l = 0.33 - Math.abs(s.x) * 0.04, A = a46.rampa(r, s, l, /Hips/) + 0.03, p = e0(-s.x * A, 1, -s.z * A);
    c.principal(u0(y(), i, p, [[-0.042, -l], [0.042, -l], [0.044, 0.014], [-0.044, 0.014]], 0.014, 4e-3)), c.segunda(u0(O(y(), p, -l), i, p, [[-0.046, -0.02], [0, -0.05], [0.046, -0.02], [0.046, 0.036], [-0.046, 0.036]], 0.022, 5e-3));
    for (let u of [0.08, 0.17]) h2(c, O(O(y(), p, -u), s, 0.01), s, 0.015);
  });
} }, { op: "faldas", rotulo: "Faldas de a\xE7o", faz(a46) {
  $0((e, t) => {
    let o = a46.em(t + "UpLeg"), r = a46.r[t + "UpLeg"].x;
    for (let [n, s, i] of [[1.16, 4e-3, 0.13], [1.27, 0.018, 0.13], [1.38, 0.032, 0.14]]) {
      let c = (p, u) => {
        let d = y(Math.cos(p) * e, 0, Math.sin(p));
        return a46.sobre(y(r, Math.min(1.36, n), 0.01), d, /UpLeg|Hips/).p.setY(n - (u - 0.5) * i).addScaledVector(d, s + 0.014 + u * 0.026);
      }, A = Be(6, -1.25, 1.35, (p) => p).map((p) => [c(p, 0), c(p, 1)]);
      for (let p = 0; p < 5; p++) o.principal($t((u, d) => A[p][0].clone().lerp(A[p + 1][0], u).lerp(A[p][1].clone().lerp(A[p + 1][1], u), d), 1, 1, 0.022));
      o.segunda(B0(A.map((p) => p[1].clone()), 0.016, { n: 4 })), h2(o, A[2][0].clone().lerp(A[3][1], 0.45).addScaledVector(q0, e * 0.012), y(e, 0, 0), 0.016);
    }
  });
} }] };
function Er0(a46, e) {
  let t = [];
  for (let o = 0; o < a46.length; o += 3) t.push(a46[o], a46[o + 1], a46[o + 2], e[o], e[o + 2], e[o + 1]);
  return yv(t.flatMap((o) => [o.x, o.y, o.z]));
}
var Au = /^(Spine|Hips|Neck)/, Rr = y(0, 0, -1), TE = "#6b4632", Tr0 = "#322f3a", g4 = "#7a2f2c", g8 = "#e9dcb8", b4 = (a46, e, t, o = 0.013, r = "junta") => a46[r](b0(e, t, [[0, 0], [o, 0], [o * 0.7, o * 0.7], [0, o * 0.85]], 6)), t1 = (a46, e, t, o, r = 0) => {
  let [n, s] = Xt(e);
  return Array.from({ length: t }, (i, c) => {
    let l = c / t * H0 * 2 + r;
    return O(O(a46, n, Math.cos(l) * o), s, Math.sin(l) * o);
  });
}, qr0 = (a46, e, t, o, r = 10, n = 2) => {
  let s = t.clone().sub(e), i = s.length();
  s.normalize(), a46.principal(b0(e, s, [[0, -o * 0.28], [o * 0.6, -o * 0.2], [o, 0], [o, i], [o * 0.6, i + o * 0.2], [0, i + o * 0.28]], r));
  for (let c = 0; c < n; c++) {
    let l = O(e, s, i * (n > 1 ? 0.1 + 0.8 * c / (n - 1) : 0.5));
    a46.segunda(b0(O(l, s, -0.018), s, [[o * 0.9, 0], [o * 1.08, 0], [o * 1.08, 0.036], [o * 0.9, 0.036]], r));
    for (let A of t1(l, s, r, o * 1.05, H0 / r)) b4(a46, A, A.clone().sub(l).normalize(), 0.012);
  }
}, qE = (a46, e, t, o, r = 5, n = "principal", s = 0.016) => {
  a46[n](Ze(e, t, o, s, 12));
  for (let i of t1(e, t, r, o)) a46[n](ct(e, i, s * 0.62, s * 0.62, 4));
  a46.segunda(b0(O(e, t, -s * 1.2), t, [[0, 0], [o * 0.26, 0], [o * 0.2, s * 2.4], [0, s * 2.8]], 7));
}, wE = (a46, e, t, o, r = 8, n = 0.03) => {
  a46.segunda(b0(O(e, t, -n), t, [[0, 0], [o * 1.12, 0], [o * 1.16, n], [o * 1.06, n * 1.7], [o * 0.94, n * 1.7], [o * 0.94, n], [0, n]], 12)), a46.papel(b0(O(e, t, n * 0.02), t, [[0, 0], [o * 0.95, 0], [o * 0.95, 4e-3], [0, 5e-3]], 12));
  for (let s of t1(O(e, t, 7e-3), t, r, o * 0.78)) {
    let i = s.clone().sub(O(e, t, 7e-3)).normalize();
    a46.junta(u0(s, i.clone().cross(t), i, [[-o * 0.035, -o * 0.1], [o * 0.035, -o * 0.1], [o * 0.035, o * 0.1], [-o * 0.035, o * 0.1]], 4e-3, 0));
  }
}, qx = (a46, e, t, o, r, n = "pano") => {
  a46[n](u0(e, t, o, [[-r * 0.09, -r * 0.24], [r * 0.09, -r * 0.24], [r * 0.07, r * 0.5], [0, r], [-r * 0.07, r * 0.5]], 6e-3, 0));
}, yH = (a46, e, t, o, r, n, s = "principal") => {
  let [i, c] = Xt(t);
  for (let l = 0; l < o; l++) {
    let A = l / o * H0 * 2, p = i.clone().multiplyScalar(Math.cos(A)).addScaledVector(c, Math.sin(A)), u = t.clone().cross(p);
    a46[s]($t((d, f) => {
      let x = n * (0.4 + 1.1 * Math.sin(H0 * (0.12 + f * 0.72))), M = (d - 0.5) * x, R = 0.75 - f * 0.5;
      return O(O(O(e, p, r * (0.1 + 0.9 * f)), u, M * Math.cos(R)), t, M * Math.sin(R));
    }, 1, 4, 0.012));
  }
  a46.segunda(b0(O(e, t, -0.03), t, [[0, 0], [r * 0.13, 0], [r * 0.13, 0.05], [r * 0.06, 0.09], [0, 0.1]], 8));
}, wr0 = (a46, e = 0) => (t, o, r, n) => {
  t.userData.a = (t.userData.a || 0) + (n || 0) * (a46 + r.vel * a46 * 0.35 + r.pesoAr * e + r.pressao * a46 * 0.5), t.rotation.z = t.userData.a;
}, LH = { topo: [{ op: "cartola", rotulo: "Cartola", de: "pano", cor: Tr0, cores: { couro: g4 }, faz(a46) {
  let e = a46.m.cab, t = a46.em("Head"), o = y(e.x + 0.015, e.y - 0.055, e.c - 0.01), r = e0(0.1, 1, -0.13), n = 0.165, s = (p) => O(o, r, p);
  t.principal(b0(o, r, [[0, -0.012], [n * 0.9, -0.012], [n * 1.5, 6e-3], [n * 1.62, 0.026], [n * 1.5, 0.026], [n * 1.02, 0.014], [n * 0.95, 0.06], [n * 0.92, 0.2], [n * 1.08, 0.36], [n * 1.03, 0.372], [0, 0.366]], 12)), t.couro(b0(s(0.026), r, [[n * 0.9, 0], [n * 1.03, 0], [n * 0.985, 0.062], [n * 0.9, 0.062]], 12));
  let i = e0(0.12, 0.13, 1), c = O(s(0.066), i, n * 0.98), [l, A] = [j.clone().cross(i).normalize(), i.clone().cross(j.clone().cross(i).normalize())];
  t.metal(Lv(O(c, l, 0.085), l, A, 0.054, 8, 0.02), Lv(O(O(c, l, 0.03), A, 0.05), l, A, 0.036, 7, 0.02));
  for (let p of [1, -1]) {
    let u = O(s(0.072), e0(p * 0.42, 0.1, 1), n * 1.02), d = e0(p * 0.3, 0.12, 1);
    p < 0 && (t.metal(b0(O(u, d, -0.02), d, [[0, 0], [0.052, 0], [0.05, 0.05], [0.04, 0.054], [0.036, 0.04], [0, 0.04]], 9)), t.energia(b0(O(u, d, 0.021), d, [[0, 0], [0.037, 0], [0.026, 9e-3], [0, 0.012]], 9)));
  }
} }, { op: "chamine", rotulo: "Chamin\xE9 de locomotiva", faz(a46) {
  let e = a46.m.cab, t = a46.em("Head"), o = y(e.x, e.y - 0.05, e.c - 0.02), r = e0(0, 1, -0.06), n = (i) => O(o, r, i);
  t.principal(b0(o, r, [[0, 0], [0.12, 0], [0.115, 0.03], [0.078, 0.06], [0.07, 0.17], [0.13, 0.29], [0.155, 0.3], [0.155, 0.33], [0.1, 0.335], [0.085, 0.29], [0, 0.29]], 10)), t.segunda(b0(n(0.29), r, [[0.12, 0], [0.168, 4e-3], [0.168, 0.034], [0.12, 0.036]], 10), b0(n(0.15), r, [[0.06, 0], [0.084, 0], [0.088, 0.026], [0.06, 0.03]], 10)), t.energia(b0(n(0.3), r, [[0, 0], [0.09, 0], [0.09, 8e-3], [0, 0.01]], 10));
  for (let i of t1(n(0.03), r, 8, 0.108)) b4(t, i, e0(i.x - o.x, 0.5, i.z - o.z), 0.014);
  a46.em("Head", { em: O(n(0.345), y(0, 0, -1), 0.145), anima: (i, c, l) => {
    i.rotation.x = -0.1 - (0.5 + 0.5 * Math.sin(c * 7)) * (0.1 + l.pressao * 0.2) - l.pesoAcao * 0.35;
  } }).segunda(b0(y(0, 0, 0.145), j, [[0, 0], [0.15, 0], [0.14, 0.02], [0.05, 0.036], [0, 0.038]], 10), pt(y(0, 0.046, 0.145), 0.02));
} }, { op: "farol", rotulo: "Farol", cores: { couro: TE }, faz(a46) {
  let e = a46.m.cab, t = a46.em("Head"), o = e.y - 0.078, r = /^Head$/, n = a46.volta(y(e.x, o, e.c), e0(0, 1, -0.12), 14, { serve: r, folga: 6e-3 });
  t.couro(tt(n, y(e.x, o, e.c), e0(0, 1, -0.12), [[-0.026, -4e-3], [-0.026, 0.012], [0.026, 0.012], [0.026, -4e-3]]));
  let s = a46.sobre(y(e.x, o, e.c), _0, r).p, i = e0(0, 0.1, 1), c = (l) => O(s, i, l);
  t.segunda(u0(c(0.012), q0, j, Dt(0.066, 8), 0.03, 8e-3)), t.principal(b0(c(0.02), i, [[0, 0], [0.04, 0], [0.052, 0.016], [0.08, 0.075], [0.085, 0.11], [0.075, 0.11], [0.069, 0.09], [0, 0.09]], 10)), t.segunda(b0(c(0.112), i, [[0.07, 0], [0.093, 0], [0.093, 0.02], [0.07, 0.02]], 10)), t.energia(b0(c(0.106), i, [[0, 0], [0.072, 0], [0.05, 0.018], [0, 0.026]], 10)), t.principal($t((l, A) => {
    let p = 0.35 + l * (H0 - 0.7), u = 0.093;
    return O(O(O(c(0.12 + A * 0.062), q0, Math.cos(p) * u), j, Math.sin(p) * u), y(0, -1, 0), A * 0.012);
  }, 5, 1, 0.01)), t.segunda(B0([c(0.05).add(y(0.045, -0.03, 0)), c(0.02).add(y(0.1, -0.02, -0.04)), a46.sobre(y(e.x, o - 0.02, e.c), q0, r).p], 0.014, { n: 5, liso: 2 }));
  for (let l of t1(c(0.121), i, 6, 0.0815)) b4(t, l, i, 0.01);
} }, { op: "tesla", rotulo: "Bobinas de Tesla", cores: { corda: "#b5653a" }, faz(a46) {
  let e = a46.m.cab, t = a46.em("Head");
  $0((o) => {
    let r = a46.sobre(y(e.x + o * 0.085, e.y, e.c - 0.02), e0(o * 0.45, 1, 0), /^Head$/).p, n = e0(o * 0.42, 1, -0.06), s = (c) => O(r, n, c);
    t.principal(b0(s(-0.02), n, [[0, 0], [0.054, 0], [0.046, 0.04], [0, 0.044]], 8)), t.junta(ct(s(0), s(0.21), 0.018, 0.016, 6));
    for (let c = 0; c < 6; c++) t.corda(Ze(s(0.045 + c * 0.022), n, 0.034 - c * 14e-4, 0.012, 9));
    t.segunda(b0(s(0.185), n, [[0, 0], [0.03, 0], [0.062, 0.014], [0.062, 0.028], [0.03, 0.04], [0, 0.04]], 9)), t.metal(pt(s(0.25), 0.034));
    let i = a46.em("Head", { em: s(0.25), anima: (c, l) => {
      let A = Math.sin(l * 23 + o * 2) * Math.sin(l * 7.3 + o);
      c.scale.setScalar(A > 0.1 ? 0.8 + A * 0.5 : 1e-3), c.rotation.set(Math.floor(l * 14) * 1.7, Math.floor(l * 14) * 2.3, 0);
    } });
    for (let c = 0; c < 5; c++) {
      let l = c * 1.257, A = e0(Math.cos(l), Math.sin(l * 2) * 0.7, Math.sin(l));
      i.energia(B0([O(y(), A, 0.03), O(y(), A, 0.055).add(y(0.012, 0.014, -8e-3)), O(y(), A, 0.074).add(y(-0.012, 6e-3, 0.01)), O(y(), A, 0.11)], [8e-3, 7e-3, 5e-3, 1e-3], { n: 3 }));
    }
  });
} }, { op: "coroa", rotulo: "Coroa de engrenagem", faz(a46) {
  let e = a46.m.cab, t = y(e.x, e.y - 0.062, e.c - 0.01), o = e.w + 0.022;
  a46.em("Head").junta(b0(y(t.x, t.y - 0.03, t.z), j, [[o - 0.08, 0], [o - 0.012, 0], [o - 0.012, 0.024], [o - 0.08, 0.024]], 14));
  let r = a46.em("Head", { em: t, anima: (n, s, i) => {
    n.userData.a = s * 0.5 + i.fase * 0.15, n.rotation.y = n.userData.a;
  } });
  r.principal(b0(y(0, -0.012, 0), j, [[o - 0.05, 0], [o, 0], [o + 6e-3, 0.05], [o - 0.01, 0.062], [o - 0.05, 0.062]], 16));
  for (let n = 0; n < 10; n++) {
    let s = n / 10 * H0 * 2, i = y(Math.cos(s), 0, Math.sin(s)), c = y(-Math.sin(s), 0, Math.cos(s));
    r.principal(u0(O(y(0, 0.02, 0), i, o + 0.013), c, j, [[-0.028, -0.024], [0.028, -0.024], [0.021, 0.028], [-0.021, 0.028]], 0.038, 7e-3)), n % 2 === 0 && (r.segunda(u0(O(y(0, 0.04, 0), i, o - 0.02), c, j, [[-0.028, 0], [0.028, 0], [0.015, 0.08], [0, 0.11], [-0.015, 0.08]], 0.022, 6e-3)), r.energia(u0(O(y(0, 0.086, 0), i, o - 4e-3), c, j, Dt(0.015, 4), 0.01, 0)));
  }
} }, { op: "helice", rotulo: "H\xE9lice", cores: { pano: g4, couro: TE }, faz(a46) {
  let e = a46.m.cab, t = a46.em("Head"), o = y(e.x, e.y - 0.015, e.c - 0.02);
  t.segunda(b0(O(o, j, -0.04), j, [[0, 0], [0.13, 0], [0.12, 0.04], [0.07, 0.064], [0, 0.07]], 10)), t.junta(ct(o, O(o, j, 0.16), 0.02, 0.014, 6)), t.principal(pt(O(o, j, 0.05), 0.034));
  let r = a46.em("Head", { em: O(o, j, 0.165), anima: (n, s, i, c) => {
    n.userData.a = (n.userData.a || 0) + (c || 0) * (2.2 + i.vel * 2.4 + i.pesoAr * 26 + i.pesoAcao * 8), n.rotation.y = n.userData.a;
  } });
  yH(r, y(), j, 3, 0.27, 0.088, "pano");
} }], dorso: [{ op: "corda", rotulo: "Chave de corda", faz(a46) {
  let e = a46.sobre(y(a46.cx, 2.12, -0.2), Rr, Au).p, t = y(a46.cx, 2.12, e.z - 0.02), o = a46.em("Spine2");
  o.segunda(b0(O(t, _0, 0.03), Rr, [[0, 0], [0.11, 0], [0.1, 0.034], [0.06, 0.05], [0, 0.05]], 10));
  for (let n of t1(O(t, _0, 4e-3), Rr, 6, 0.08)) b4(o, n, Rr, 0.013);
  let r = a46.em("Spine2", { em: t, anima: wr0(0.45, 4) });
  r.principal(ct(y(), y(0, 0, -0.27), 0.034, 0.03, 8), b0(y(0, 0, -0.225), Rr, [[0, 0], [0.056, 0], [0.056, 0.06], [0, 0.068]], 8));
  for (let n of [1, -1]) r.principal(B0(Be(11, 0, H0 * 2 - 0.571, (s) => y(n * (0.2 - Math.cos(s) * 0.13), Math.sin(s) * 0.17, -0.256)), 0.036, { fecha: true, n: 6 })), r.principal(ct(y(n * 0.03, 0, -0.256), y(n * 0.09, 0, -0.256), 0.042, 0.038, 6));
} }, { op: "helices", rotulo: "Motor de dirig\xEDvel", cores: { madeira: "#8a5a38" }, faz(a46) {
  let e = a46.sobre(y(a46.cx, 2.1, -0.2), Rr, Au).p, t = y(a46.cx, 2.1, e.z - 0.09), o = a46.em("Spine2");
  o.principal(u0(O(t, _0, 0.03), q0.clone().negate(), j, Dt(0.17, 8), 0.12, 0.03)), o.segunda(b0(O(t, _0, -0.03), Rr, [[0, 0], [0.09, 0], [0.076, 0.03], [0, 0.036]], 9)), o.energia(u0(O(t, _0, -0.066), q0.clone().negate(), j, Dt(0.036, 6), 8e-3, 0)), $0((r) => {
    let n = y(a46.cx + r * 0.46, 2.3, t.z - 0.02);
    o.segunda(B0([O(t, q0, r * 0.12), y(a46.cx + r * 0.32, 2.16, t.z - 0.01), n], [0.032, 0.028, 0.028], { liso: 2 })), o.junta(B0([t.clone().add(y(r * 0.1, 0.1, 0)), y(a46.cx + r * 0.3, 2.3, t.z), n], 0.012, { n: 5, liso: 2 })), o.principal(b0(O(n, _0, 0.09), Rr, [[0, 0], [0.05, 0.02], [0.066, 0.08], [0.056, 0.17], [0, 0.18]], 9));
    let s = a46.em("Spine2", { em: O(n, _0, -0.11), anima: (i, c, l, A) => {
      i.userData.a = (i.userData.a || 0) + (A || 0) * r * (3 + l.vel * 3 + l.pesoAr * 30 + l.pesoAcao * 8), i.rotation.z = i.userData.a;
    } });
    yH(s, y(), Rr, 4, 0.24, 0.09, "couro"), o.segunda(Ze(O(n, _0, -0.11), _0, 0.262, 0.016, 14));
    for (let i of t1(O(n, _0, -0.03), _0, 3, 0.262, 0.52)) o.junta(ct(O(n, _0, -0.03), O(i, _0, -0.08), 0.01, 0.01, 4));
  });
} }, { op: "caldeira", rotulo: "Caldeira", cores: { papel: g8, pano: g4 }, faz(a46) {
  let e = a46.sobre(y(a46.cx, 2.05, -0.2), Rr, Au).p, t = e.z - 0.17, o = a46.em("Spine2");
  qr0(o, y(a46.cx, 1.78, t), y(a46.cx, 2.34, t), 0.21, 12, 3);
  let r = (A, p, u = 0.215) => y(a46.cx + Math.sin(A) * u, p, t - Math.cos(A) * u), s = ((A) => y(Math.sin(A), 0, -Math.cos(A)))(0), i = q0.clone().negate();
  o.segunda(u0(r(0, 1.94, 0.205), i, j, [[-0.1, -0.075], [0.1, -0.075], [0.1, 0.05], [0.06, 0.09], [-0.06, 0.09], [-0.1, 0.05]], 0.05, 0.01));
  for (let A = 0; A < 4; A++) o.energia(u0(r(0, 1.892 + A * 0.03, 0.232), i, j, [[-0.074, -75e-4], [0.074, -75e-4], [0.074, 75e-4], [-0.074, 75e-4]], 0.01, 0));
  wE(o, r(0, 2.2, 0.222), s, 0.068, 8, 0.024);
  let c = a46.em("Spine2", { em: r(0, 2.2, 0.232), anima: (A, p, u) => {
    A.rotation.z = 1.9 - u.pressao * 1.1 - u.pesoAcao * 0.4 + Math.sin(p * 9) * 0.06;
  } });
  qx(c, y(), i, j, 0.05), $0((A) => {
    o.segunda(B0([r(A * 1.15, 2.26), r(A * 1.15, 2.26, 0.3), r(A * 1.3, 2.1, 0.32), r(A * 1.3, 1.92, 0.3), r(A * 1.3, 1.9)], 0.024, { n: 7, liso: 2 })), qE(a46.em("Spine2", { em: r(A * 1.3, 2.02, 0.345), anima: (p, u) => {
      p.rotation.x = Math.sin(u * 0.7 + A) * 1.5;
    } }), y(), q0, 0.05, 4, "pano", 0.01);
  });
  let l = y(a46.cx + 0.06, 2.38, t);
  o.principal(b0(l, j, [[0, 0], [0.066, 0], [0.056, 0.06], [0.052, 0.22], [0.082, 0.3], [0.082, 0.33], [0.05, 0.33], [0.044, 0.29], [0, 0.29]], 9)), o.energia(b0(O(l, j, 0.295), j, [[0, 0], [0.046, 0], [0, 8e-3]], 9)), o.segunda(b0(y(a46.cx - 0.1, 2.38, t), j, [[0, 0], [0.04, 0], [0.04, 0.05], [0.026, 0.07], [0.03, 0.11], [0, 0.13]], 8));
} }, { op: "asas", rotulo: "Asas de ornit\xF3ptero", cores: { pano: "#d9c39a" }, faz(a46) {
  let e = a46.sobre(y(a46.cx, 2.14, -0.2), Rr, Au).p, t = a46.em("Spine2"), o = e.z - 0.09;
  t.principal(u0(y(a46.cx, 2.12, o + 0.03), q0.clone().negate(), j, [[-0.09, -0.17], [0.09, -0.17], [0.12, 0.05], [0.08, 0.17], [-0.08, 0.17], [-0.12, 0.05]], 0.1, 0.02)), $0((r) => {
    t.segunda(Lv(y(a46.cx + r * 0.05, 2.18, o - 0.035), q0.clone().negate(), j, 0.07, 9, 0.02));
    let n = a46.em("Spine2", { em: y(a46.cx + r * 0.09, 2.2, o - 0.02), anima: (A, p, u) => {
      let d = Math.min(1, u.vel / 6);
      A.rotation.set(0, r * (0.5 - u.pesoAr * 0.35 + d * 0.18), r * (-0.12 + u.pesoAr * (0.35 + Math.sin(p * 15) * 0.35) + Math.sin(p * 1.5) * 0.03));
    } }), s = y(), i = y(r * 0.36, 0.3, -0.02), c = [[0.92, 0.36], [0.94, 0.08], [0.82, -0.18], [0.62, -0.36], [0.36, -0.42]].map(([A, p], u) => y(r * A, p, -0.02 + u * 0.012));
    n.principal(B0([s, i], [0.03, 0.024], { n: 6 })), n.segunda(pt(i, 0.04), pt(s, 0.045)), c.forEach((A, p) => n.principal(B0([i, i.clone().lerp(A, 0.55).add(y(0, 0.03 - p * 6e-3, 0)), A], [0.02, 0.014, 6e-3], { n: 5, liso: 2 })));
    let l = [...c, y(r * 0.1, -0.3, 0.04)];
    for (let A = 0; A < 5; A++) n.pano($t((p, u) => {
      let d = l[A].clone().lerp(l[A + 1], p), f = 1 - 0.16 * Math.sin(H0 * p) * u;
      return (A === 4 ? i.clone().lerp(s, p * 0.95) : i).clone().lerp(d, u * 0.97 * f).add(y(0, 0, 0.018 * Math.sin(H0 * p) * u));
    }, 2, 2, 7e-3));
    n.junta(B0([s, y(r * 0.24, -0.02, -0.03), i.clone().lerp(c[2], 0.5)], 0.011, { n: 5 }));
  });
} }, { op: "relogio", rotulo: "Rel\xF3gio de p\xEAndulo", de: "madeira", cor: "#6a4230", cores: { papel: g8, metal: "#c79a4a" }, faz(a46) {
  let e = a46.sobre(y(a46.cx, 2.05, -0.2), Rr, Au).p, t = e.z - 0.11, o = a46.em("Spine2"), r = q0.clone().negate(), n = y(a46.cx, 2.26, t - 0.106);
  o.principal(u0(y(a46.cx, 2.02, t), r, j, [[-0.2, -0.36], [0.2, -0.36], [0.2, 0.3], [0.25, 0.32], [0.25, 0.37], [0, 0.52], [-0.25, 0.37], [-0.25, 0.32], [-0.2, 0.3]], 0.15, 0.014)), o.metal(b0(y(a46.cx, 2.53, t), j, [[0, 0], [0.03, 0], [0.02, 0.03], [0.036, 0.06], [0, 0.12]], 7)), $0((i) => o.metal(b0(y(a46.cx + i * 0.22, 2.39, t), j, [[0, 0], [0.024, 0], [0.028, 0.04], [0, 0.08]], 6))), o.metal(b0(O(n, _0, 0.02), Rr, [[0.13, 0], [0.165, 0], [0.165, 0.03], [0.15, 0.04], [0.13, 0.03]], 14)), o.papel(b0(O(n, _0, 0.012), Rr, [[0, 0], [0.142, 0], [0.142, 0.012], [0, 0.014]], 14));
  for (let [i, c] of t1(O(n, _0, -4e-3), Rr, 12, 0.115).entries()) {
    let l = c.clone().sub(O(n, _0, -4e-3)).normalize();
    o.junta(u0(c, l.clone().cross(Rr), l, [[-6e-3, -0.014], [6e-3, -0.014], [6e-3, 0.014], [-6e-3, 0.014]].map(([A, p]) => [A * (i % 3 ? 0.8 : 1.5), p]), 4e-3, 0));
  }
  for (let [i, c, l] of [[0.1, 1, 0.012], [0.07, 0.083, 0.018]]) qx(a46.em("Spine2", { em: O(n, _0, -l), anima: (A, p) => {
    A.rotation.z = p * c;
  } }), y(), r, j, i, "junta");
  o.junta(u0(y(a46.cx, 1.86, t - 0.087), r, j, [[-0.13, -0.17], [0.13, -0.17], [0.13, 0.17], [-0.13, 0.17]], 0.014, 0)), o.metal(B0([[-0.135, -0.175], [0.135, -0.175], [0.135, 0.175], [-0.135, 0.175]].map(([i, c]) => y(a46.cx + i, 1.86 + c, t - 0.094)), 0.014, { fecha: true, n: 4 }));
  let s = a46.em("Spine2", { em: y(a46.cx, 2.02, t - 0.112), anima: (i, c) => {
    i.rotation.z = Math.sin(c * 3.1) * 0.3;
  } });
  s.metal(ct(y(), y(0, -0.23, 0), 7e-3, 7e-3, 4), b0(y(0, -0.24, 0.012), Rr, [[0, 0], [0.046, 0], [0.036, 0.02], [0, 0.028]], 10)), s.energia(b0(y(0, -0.24, -0.016), Rr, [[0, 0], [0.018, 0], [0, 0.01]], 7));
} }], flanco: [{ op: "lampioes", rotulo: "Lampi\xF5es", faz(a46) {
  $0((e, t) => {
    let o = a46.r[t + "Arm"], r = new RegExp(`Spine2|${t}Arm`), n = a46.sobre(y(o.x - e * 0.02, o.y, o.z), j, r).p, s = a46.em(t + "Shoulder"), i = (c) => O(n, j, c);
    s.segunda(b0(i(-0.03), j, [[0, 0], [0.075, 0], [0.066, 0.04], [0.03, 0.06], [0.022, 0.12], [0.05, 0.14], [0.066, 0.155], [0, 0.155]], 8)), s.energia(b0(i(0.127), j, [[0, 0], [0.04, 0], [0.062, 0.12], [0, 0.12]], 6));
    for (let c of [0, 1, 2, 3, 4, 5]) {
      let l = c / 6 * H0 * 2, A = (p, u) => y(n.x + Math.cos(l) * p, n.y + u, n.z + Math.sin(l) * p);
      s.principal(ct(A(0.05, 0.12), A(0.074, 0.254), 9e-3, 9e-3, 4));
    }
    s.principal(b0(i(0.245), j, [[0, 0], [0.094, 0], [0.09, 0.016], [0.05, 0.07], [0.026, 0.084], [0.026, 0.11], [0, 0.115]], 6)), s.segunda(Ze(i(0.385), q0, 0.03, 9e-3, 8));
  });
} }, { op: "valvulas", rotulo: "V\xE1lvulas", cores: { pano: g4 }, faz(a46) {
  $0((e, t) => {
    let o = a46.r[t + "Arm"], r = new RegExp(`Spine2|${t}Arm`), n = a46.sobre(y(o.x - e * 0.01, o.y, o.z), j, r).p, s = a46.em(t + "Shoulder"), i = e0(e * 0.42, 1, 0.1), c = (A) => O(n, i, A);
    s.principal(b0(c(-0.05), i, [[0, 0], [0.07, 0], [0.07, 0.05], [0.044, 0.07], [0.044, 0.12], [0.06, 0.14], [0.06, 0.165], [0, 0.17]], 8)), s.junta(ct(c(0.1), c(0.2), 0.015, 0.013, 6)), s.segunda(B0([c(0.03), c(0.03).add(y(0, 0.01, -0.12)), c(-0.02).add(y(-e * 0.03, -0.02, -0.21)), c(-0.16).add(y(-e * 0.05, -0.06, -0.24))], 0.03, { n: 7, liso: 2 }));
    for (let A of t1(c(5e-3), i, 6, 0.058)) b4(s, A, i, 0.012);
    let l = a46.em(t + "Shoulder", { em: c(0.19), anima: (A, p, u) => {
      A.quaternion.setFromAxisAngle(i, Math.sin(p * 0.6 + e) * 2.2 + u.fase * 0.2);
    } });
    qE(l, y(), i, 0.105, 5, "pano", 0.017);
  });
} }, { op: "chamines", rotulo: "Chamin\xE9s", faz(a46) {
  $0((e, t) => {
    let o = a46.r[t + "Arm"], r = new RegExp(`Spine2|${t}Arm`), n = a46.em(t + "Shoulder");
    for (let [s, i, c, l] of [[-0.07, -0.05, 0.36, 0.048], [0.02, 0.05, 0.27, 0.042], [0.06, -0.09, 0.2, 0.04]]) {
      let A = a46.sobre(y(o.x + e * s, o.y, o.z + i), j, r).p, p = e0(e * (0.1 + s), 1, -0.12), u = (d) => O(A, p, d);
      n.principal(b0(u(-0.05), p, [[0, 0], [l, 0], [l * 0.92, c * 0.95], [l * 1.35, c + 0.02], [l * 1.35, c + 0.05], [l * 0.9, c + 0.05], [l * 0.8, c], [0, c]], 8)), n.segunda(b0(u(c * 0.42), p, [[l * 0.8, 0], [l * 1.22, 0], [l * 1.22, 0.03], [l * 0.8, 0.03]], 8), b0(u(-0.03), p, [[0, 0], [l * 1.6, 0], [l * 1.3, 0.04], [0, 0.044]], 8)), n.energia(b0(u(c - 0.046), p, [[0, 0], [l * 0.84, 0], [0, 0.01]], 8));
    }
  });
} }, { op: "gramofone", rotulo: "Gramofone", cores: { madeira: "#6a4230", metal: "#c79a4a" }, faz(a46) {
  let e = a46.r.RightArm, t = a46.sobre(y(e.x + 0.03, e.y, e.z), j, /Spine2|RightArm/).p, o = a46.em("RightShoulder"), r = (c) => O(t, j, c);
  o.madeira(u0(r(0.01), q0, _0, [[-0.1, -0.1], [0.1, -0.1], [0.1, 0.1], [-0.1, 0.1]], 0.07, 0.01)), o.metal(ct(y(t.x - 0.1, t.y + 0.01, t.z), y(t.x - 0.15, t.y + 0.01, t.z), 8e-3, 8e-3, 5), ct(y(t.x - 0.15, t.y + 0.01, t.z), y(t.x - 0.15, t.y - 0.05, t.z), 8e-3, 8e-3, 5));
  let n = a46.em("RightShoulder", { em: r(0.052), anima: (c, l) => {
    c.rotation.y = -l * 3;
  } });
  n.junta(b0(y(), j, [[0, 0], [0.09, 0], [0.09, 0.012], [0, 0.012]], 12)), n.pano(b0(y(0, 0.012, 0), j, [[0, 0], [0.032, 0], [0.032, 4e-3], [0, 4e-3]], 8)), n.metal(u0(y(0.055, 0.0145, 0), q0, _0, [[-0.024, -4e-3], [0.024, -4e-3], [0.024, 4e-3], [-0.024, 4e-3]], 4e-3, 0));
  let s = [y(0.06, 0.075, -0.05), y(0.07, 0.17, -0.11), y(0.01, 0.27, -0.12), y(-0.08, 0.31, -0.02), y(-0.17, 0.31, 0.13)].map((c) => c.add(t));
  o.metal(B0(s, [0.014, 0.02, 0.03, 0.05, 0.075], { n: 8, liso: 2 }));
  let i = s[4].clone().sub(s[3]).normalize();
  o.principal(b0(O(s[4], i, -0.02), i, [[0.07, 0], [0.105, 0.06], [0.17, 0.11], [0.225, 0.125], [0.22, 0.137], [0.16, 0.124], [0.09, 0.075], [0.05, 0.01], [0, 0]], 9));
} }], canos: [{ op: "orgao", rotulo: "Tubos de \xF3rg\xE3o", faz(a46) {
  $0((e, t) => {
    let o = a46.em(t + "Cano"), r = a46.sobre(y(a46.cx + e * 0.16, 2.1, -0.2), Rr, Au).p.z - 0.045;
    for (let [n, s, i, c] of [[0.085, 0, 0.88, 0.036], [0.155, 0.012, 0.74, 0.036], [0.222, 0.024, 0.61, 0.034], [0.285, 0.05, 0.48, 0.032]]) {
      let l = y(a46.cx + e * n, 1.88 + s, r), A = e0(e * 0.06, 1, -0.16), p = (u) => O(l, A, u);
      o.principal(b0(l, A, [[0, 0], [c * 0.4, 0], [c, 0.09], [c, i], [c * 0.74, i], [c * 0.7, i - 0.02], [0, i - 0.02]], 8)), o.segunda(b0(p(i - 0.05), A, [[c * 0.8, 0], [c * 1.18, 0], [c * 1.18, 0.024], [c * 0.8, 0.024]], 8)), o.junta(u0(O(p(0.13), Rr, c * 0.93), q0.clone().negate(), A, [[-c * 0.55, 0], [c * 0.55, 0], [c * 0.4, 0.045], [-c * 0.4, 0.045]], 0.012, 0)), o.energia(b0(p(i - 0.022), A, [[0, 0], [c * 0.72, 0], [0, 6e-3]], 8));
    }
    for (let n of [2.02, 2.28]) o.segunda(B0([y(a46.cx + e * 0.04, n, r - 0.04 - (n - 1.9) * 0.16), y(a46.cx + e * 0.31, n, r - 0.04 - (n - 1.9) * 0.16)], 0.016, { n: 5 }));
  });
} }, { op: "cornetas", rotulo: "Cornetas", faz(a46) {
  $0((e, t) => {
    let o = a46.em(t + "Cano"), r = a46.sobre(y(a46.cx + e * 0.16, 2.1, -0.2), Rr, Au).p.z - 0.05, n = [y(a46.cx + e * 0.13, 1.9, r + 0.02), y(a46.cx + e * 0.14, 2.1, r - 0.01), y(a46.cx + e * 0.18, 2.32, r - 0.01), y(a46.cx + e * 0.225, 2.47, r - 0.05)], s = e0(e * 0.52, 0.62, -0.59);
    o.segunda(b0(n[0].clone().add(y(0, -0.03, 0)), j, [[0, 0], [0.05, 0], [0.055, 0.06], [0.036, 0.09], [0, 0.09]], 8)), o.principal(B0(n, [0.034, 0.036, 0.042, 0.056], { n: 8, liso: 2 }), b0(O(n[3], s, -0.02), s, [[0.052, 0], [0.07, 0.05], [0.125, 0.1], [0.165, 0.118], [0.16, 0.13], [0.11, 0.112], [0.056, 0.06], [0.034, 0.02], [0, 0.02]], 10)), o.segunda(b0(O(n[3], s, 0.094), s, [[0.146, 0], [0.174, 0.02], [0.17, 0.036], [0.146, 0.034]], 10)), o.energia(b0(O(n[3], s, 0.012), s, [[0, 0], [0.044, 0], [0, 0.01]], 8));
    for (let i of [2.06, 2.14, 2.22]) o.segunda(b0(y(a46.cx + e * (0.14 + (i - 2.06) * 0.18), i, r - 0.03), Rr, [[0, 0], [0.02, 0], [0.02, 0.03], [0.026, 0.034], [0.026, 0.046], [0, 0.048]], 7));
  });
} }, { op: "turbinas", rotulo: "Turbinas", faz(a46) {
  $0((e, t) => {
    let o = a46.em(t + "Cano"), r = a46.sobre(y(a46.cx + e * 0.16, 2.1, -0.2), Rr, Au).p.z, n = e0(e * 0.22, 0.86, -0.42), s = y(a46.cx + e * 0.17, 2.06, r - 0.09), i = (c) => O(s, n, c);
    o.segunda(u0(y(a46.cx + e * 0.165, 2.12, r - 0.01), q0.clone().negate(), j, Dt(0.09, 6), 0.06, 0.012)), o.principal(b0(i(-0.16), n, [[0, 0], [0.05, 0.02], [0.096, 0.1], [0.108, 0.24], [0.1, 0.42], [0.112, 0.52], [0.09, 0.525], [0.078, 0.45], [0, 0.45]], 10)), o.segunda(b0(i(0.32), n, [[0.09, 0], [0.126, 4e-3], [0.13, 0.036], [0.09, 0.044]], 10), b0(i(-0.02), n, [[0.09, 0], [0.12, 0], [0.12, 0.03], [0.09, 0.03]], 10)), o.energia(b0(i(0.292), n, [[0, 0], [0.082, 0], [0.04, 0.03], [0, 0.05]], 10));
    for (let c of t1(i(0.12), n, 5, 0.1, 0.4)) {
      let l = c.clone().sub(i(0.12)).normalize();
      o.segunda(u0(c, l, n, [[-0.01, -0.09], [0.036, -0.05], [0.036, 0.08], [-0.01, 0.12]], 0.012, 3e-3));
    }
    for (let c of t1(i(0.34), n, 8, 0.126)) b4(o, c, c.clone().sub(i(0.34)).normalize(), 0.011);
  });
} }], engrenagens: [{ op: "volantes", rotulo: "Volantes", faz(a46) {
  CE(a46, (e, t, o, r, n) => {
    qE(e, O(t, o, 0.022), o, r * 1.05, n === "Cotovelo" ? 4 : 6, "principal", 0.015);
  });
} }, { op: "serras", rotulo: "Serras", de: "metal", cor: "#b9c1ca", faz(a46) {
  CE(a46, (e, t, o, r) => {
    let [n, s] = Xt(o);
    e.principal(u0(O(t, o, 0.016), n, s, Nr(r * 1.22, 14, 0.8), 0.012, 3e-3)), e.segunda(b0(O(t, o, 0.018), o, [[0, 0], [r * 0.46, 0], [r * 0.4, 0.014], [r * 0.18, 0.02], [r * 0.14, 0.034], [0, 0.036]], 8));
    for (let i of t1(O(t, o, 0.03), o, 4, r * 0.3)) b4(e, i, o, r * 0.07);
  });
} }, { op: "relogios", rotulo: "Mostradores", cores: { papel: g8, pano: g4 }, faz(a46) {
  CE(a46, (e, t, o, r, n, s) => {
    let i = a46.em(s + { Ombro: "Arm", Cotovelo: "ForeArm", Ante: "ForeArm", Quadril: "UpLeg" }[n]);
    wE(i, O(t, o, 0.022), o, r * 0.95, 8, 0.026);
    let [c, l] = Xt(o);
    qx(e, O(t, o, 0.034), c, l, r * 0.72), e.segunda(b0(O(t, o, 0.034), o, [[0, 0], [r * 0.14, 0], [0, 0.012]], 6));
  });
} }], alcas: [{ op: "bandoleira", rotulo: "Bandoleira de frascos", de: "couro", cor: TE, faz(a46) {
  let e = a46.em("Spine2"), t = y(a46.cx, 2, 0), o = e0(0.72, 1, 0), r = a46.volta(t, o, 20, { serve: /^(Spine|Hips|Neck|Left(Arm|Shoulder))/, folga: 0.014 });
  e.principal(tt(r, t, o, [[-0.034, -6e-3], [-0.034, 0.014], [0.034, 0.014], [0.034, -6e-3]]));
  let n = r.map((s, i) => ({ p: s, i })).filter(({ p: s }) => s.z > 0.12).sort((s, i) => s.p.x - i.p.x);
  for (let s = 0; s < 5; s++) {
    let i = (s + 0.7) / 5.4 * (n.length - 1), c = n[Math.floor(i)].p, l = n[Math.min(n.length - 1, Math.floor(i) + 1)].p, A = c.clone().lerp(l, i % 1), p = y(A.x - a46.cx, 0, A.z * 1.6).normalize(), u = O(A, p, 0.035), d = o;
    e.energia(b0(O(u, d, -0.045), d, [[0, 0], [0.018, 0], [0.021, 0.012], [0.021, 0.06], [0.01, 0.075], [0, 0.075]], 7)), e.segunda(b0(O(u, d, 0.028), d, [[0, 0], [0.013, 0], [0.013, 0.02], [0.018, 0.022], [0.018, 0.034], [0, 0.036]], 7), b0(O(u, d, -0.05), d, [[0, 0], [0.023, 0], [0.024, 0.016], [0, 0.016]], 7)), e.principal(B0([O(u, d.clone().cross(p), 0.03), O(u, p, 0.026), O(u, d.clone().cross(p), -0.03)], 8e-3, { n: 4 }));
  }
} }, { op: "corrente", rotulo: "Rel\xF3gio de bolso", de: "metal", cor: "#c79a4a", cores: { papel: g8, pano: g4, segunda: "#c79a4a" }, faz(a46) {
  let e = a46.em("Spine2"), t = /^(Spine|Hips|Neck)/, o = (s, i, c = 0.016) => a46.sobre(y(a46.cx + s, i, 0.1), e0(s * 0.6, i > 2.22 ? 0.6 : 0, 1), t).p.add(y(0, 0, c)), r = Be(13, -1, 1, (s) => o(s * 0.19, 1.98 + Math.abs(s) ** 1.7 * 0.27));
  e.principal(...Mo(r, 0.034, 0.02, 65e-4, { fora: () => _0 }));
  let n = o(0, 1.9, 0.045);
  e.principal(Ze(y(n.x, 1.975, n.z - 6e-3), _0, 0.016, 6e-3, 8), b0(y(n.x, 1.948, n.z - 6e-3), j, [[0, 0], [0.012, 0], [0.016, 0.016], [0, 0.018]], 7)), wE(e, y(n.x, 1.88, n.z), _0, 0.068, 12, 0.022);
  for (let [s, i, c] of [[0.054, 1.05, 0.014], [0.036, 0.09, 0.02]]) qx(a46.em("Spine2", { em: y(n.x, 1.88, n.z + c), anima: (l, A) => {
    l.rotation.z = -A * i;
  } }), y(), q0, j, s, "junta");
} }, { op: "gravata", rotulo: "Gravata-borboleta", de: "pano", cor: g4, cores: { papel: g8 }, faz(a46) {
  let e = a46.em("Spine2"), t = a46.sobre(y(a46.cx, 2.2, 0.1), e0(0, 0.35, 1), /^(Spine|Neck)/).p.add(y(0, 0.012, 0.03));
  $0((o) => {
    e.principal($t((r, n) => {
      let s = 0.02 + n * 0.15, i = 0.03 + n * 0.062 - Math.sin(H0 * n) * 6e-3;
      return y(t.x + o * s, t.y + (r - 0.5) * 2 * i, t.z + 0.016 * Math.sin(r * H0 * 2) * (1 - n * 0.4) - n * 0.03);
    }, 4, 2, 0.022)), e.papel($t((r, n) => {
      let s = 0.03 + n * 0.14;
      return y(t.x + o * s, t.y + 0.05 + n * 0.045 - r * 0.05 + r * n * 0.04, t.z - 0.03 - n * 0.05);
    }, 1, 1, 0.01));
  }), e.principal(u0(O(t, _0, 6e-3), q0, j, Dt(0.034, 6), 0.04, 0.01)), e.segunda(b0(O(t, _0, 0.022), _0, [[0, 0], [0.016, 0], [0, 0.014]], 6));
} }] };
function CE(a46, e) {
  let t = { Ombro: [0.326, 2.274, -0.082, 0.085, [0.418, 0.899, -0.132], -1], Cotovelo: [0.797, 2.228, -0.069, 0.058, [0.064, 0.996, -0.063], -1], Ante: [1, 2.253, -0.073, 0.082, [0.176, 0.982, 0.073], 1], Quadril: [0.296, 1.401, 0.061, 0.078, [0.998, 0, 0.06], 1] };
  $0((o, r) => {
    for (let [n, [s, i, c, l, A, p]] of Object.entries(t)) {
      let u = a46.em(`${r}Roda${n}`), d = y(a46.cx + o * (s - 0.01), i, c), f = e0(o * A[0] * p, A[1], A[2]);
      u.segunda(b0(O(d, f, -0.05), f, [[0, 0], [l * 0.4, 0], [l * 0.34, 0.066], [0, 0.066]], 8)), e(u, d, f, l, n, r);
    }
  });
}
var SA = /^(Spine|Hips|Neck)/, f2 = y(0, 0, -1), ki = "#929cab", pu = "#8a2430", DE = "#26242c", zE = "#b48d3e", Cr0 = "#b79a5c", m2 = (a46, e, t, o, r, n = 0, s = 0.012) => {
  let c = [], l = [];
  for (let A = 0; A <= 7; A++) {
    let p = A / 7, u = n * o * p * p;
    c.push([u + r * 0.5 * (1 - p ** 5 * 0.9), o * (p - 0.06 * p ** 6)]), l.push([u - r * 0.5 * (1 - p ** 2.4 * 0.94), o * p]);
  }
  return u0(a46, t, e, [...c, ...l.reverse()], s, s * 0.45);
}, PE = (a46, e, t, o, r, n, s, i = "principal") => {
  let c = t.clone().sub(e), l = c.length();
  c.normalize();
  let A = l / s;
  for (let p = 0; p < s; p++) {
    let u = O(e, c, A * (p + 0.5));
    a46[i](u0(u, r.clone().cross(o), r, [[-A * 0.47, -n * 0.5], [A * 0.47, -n * 0.5], [A * 0.47, n * 0.38], [A * 0.25, n * 0.5], [-A * 0.25, n * 0.5], [-A * 0.47, n * 0.38]], 0.02, 0)), a46.corda(ct(O(O(u, o, 0.013), r, -n * 0.16), O(O(u, o, 0.013), r, n * 0.24), 55e-4, 55e-4, 3));
  }
}, Dr0 = (a46, e = 0.015) => (t, o) => {
  t.position.y = (t.userData.y ??= t.position.y) + Math.sin(o * 1.9 + a46) * e, t.rotation.set(Math.sin(o * 1.3 + a46) * 0.1, Math.sin(o * 0.9 + a46 * 2) * 0.16, 0);
}, _H = { topo: [{ op: "oni", rotulo: "Chifres de oni", cor: "@rosto", cores: { pano: "#d9d3c6" }, faz(a46) {
  let e = a46.m.cab, t = a46.em("Head"), o = /^Head$/;
  $0((n) => {
    let s = a46.sobre(y(e.x + n * 0.075, e.y - 0.1, e.c), e0(n * 0.35, 0.55, 1), o).p, i = [O(s, _0, -0.03), s.clone().add(y(n * 0.045, 0.06, 0.05)), s.clone().add(y(n * 0.085, 0.16, 0.06)), s.clone().add(y(n * 0.07, 0.29, 0))];
    t.principal(B0(i, [0.04, 0.036, 0.024, 2e-3], { n: 6, liso: 2 })), t.segunda(Ze(i[1].clone().lerp(i[0], 0.25), i[1].clone().sub(i[0]).normalize(), 0.043, 0.01, 7));
    let c = a46.sobre(y(e.x + n * 0.055, e.y - 0.3, e.c), e0(n * 0.35, -0.1, 1), o).p;
    t.osso(B0([O(c, _0, -0.012), c.clone().add(y(n * 8e-3, 0.026, 0.026)), c.clone().add(y(n * 0.016, 0.08, 0.022))], [0.017, 0.013, 1e-3], { n: 5 }));
  });
  let r = a46.sobre(y(e.x, e.y - 0.02, e.c - 0.06), e0(0, 1, -0.5), o).p;
  for (let n = 0; n < 9; n++) {
    let s = (n - 4) / 4, i = a46.em("Head", { em: r.clone().add(y(s * 0.1, -0.02 - Math.abs(s) * 0.05, -0.02)), anima: (l, A, p) => {
      let u = Math.min(1, p.vel / 6);
      l.rotation.set(-u * 0.55 + Math.sin(A * (2 + u * 6) + n * 0.7) * (0.04 + u * 0.07), 0, Math.sin(A * 1.7 + n) * 0.04);
    } }), c = 0.4 - Math.abs(s) * 0.09;
    i.pano($t((l, A) => y(s * 0.05 * A + (l - 0.5) * 0.055 * (1 - A * A), 0.03 * Math.sin(A * H0) - c * A, -0.045 * Math.sin(A * H0 * 0.8) - 0.05 * A), 1, 3, 0.016));
  }
} }, { op: "crescente", rotulo: "Lua crescente", de: "metal", cor: zE, cores: { corda: pu }, faz(a46) {
  let e = a46.m.cab, t = a46.em("Head"), o = a46.sobre(y(e.x, e.y - 0.075, e.c), e0(0, 0.35, 1), /^Head$/).p, r = y(e.x, o.y + 0.128, o.z + 0.026), n = 0.178, s = [];
  for (let i = 0; i <= 14; i++) {
    let c = -H0 / 2 + (i / 14 - 0.5) * H0 * 1.42;
    s.push([Math.cos(c) * n, Math.sin(c) * n]);
  }
  for (let i = 14; i >= 0; i--) {
    let c = -H0 / 2 + (i / 14 - 0.5) * H0 * 1.36;
    s.push([Math.cos(c) * n * 0.8, Math.sin(c) * n * 0.8 + n * 0.24]);
  }
  t.principal(u0(r, q0, e0(0, 1, -0.12), s, 0.016, 6e-3)), t.segunda(u0(y(e.x, o.y + 5e-3, o.z + 0.014), q0, e0(0, 1, -0.3), [[-0.05, -0.05], [0.05, -0.05], [0.036, 0.05], [-0.036, 0.05]], 0.05, 0.01)), t.cristal(b0(y(e.x, o.y + 8e-3, o.z + 0.044), e0(0, 0.2, 1), [[0, 0], [0.024, 0], [0.014, 0.016], [0, 0.02]], 6));
  for (let [i, c, l] of [[e.y - 0.24, 0.016, 0.062], [e.y - 0.29, 0.042, 0.062], [e.y - 0.34, 0.068, 0.062]]) {
    let A = a46.volta(y(e.x, i, e.c - 0.02), j, 20, { serve: /^(Head|Neck)$/, folga: c }).filter((p) => p.z < e.c + 0.04).sort((p, u) => p.x - u.x);
    for (let p = 0; p < A.length - 1; p++) {
      let u = y((A[p].x + A[p + 1].x) / 2 - e.x, 0, (A[p].z + A[p + 1].z) / 2 - e.c).normalize(), d = e0(-u.x * 0.42, 1, -u.z * 0.42);
      PE(t, A[p], A[p + 1], u, d, l, 2, "corpo");
    }
  }
} }, { op: "rabo", rotulo: "Rabo de cavalo", de: "pano", cor: DE, cores: { corda: pu }, faz(a46) {
  let e = a46.m.cab, t = a46.sobre(y(e.x, e.y - 0.03, e.c - 0.04), e0(0, 1, -0.55), /^Head$/).p, o = e0(0, 0.72, -0.7), r = a46.em("Head");
  r.segunda(b0(O(t, o, -0.03), o, [[0, 0], [0.056, 0], [0.044, 0.05], [0.034, 0.07], [0, 0.07]], 8));
  for (let l of [0.046, 0.064, 0.082]) r.corda(Ze(O(t, o, l), o, 0.036, 0.01, 8));
  let n = null, s = 0.108, i = 6, c = [[0, 0, 1], [0.95, 0.15, 0.75], [-0.95, 0.15, 0.95], [0.5, 0.8, 1.15], [-0.5, 0.8, 0.9], [0.55, -0.75, 0.7], [-0.55, -0.75, 1.05]];
  for (let l = 0; l < i; l++) {
    let A = a46.em("Head", { em: l ? y(0, 0, -s) : O(t, o, 0.07), pai: n, anima: (f, x, M) => {
      let R = Math.min(1, M.vel / 6);
      f.rotation.set((l ? -0.36 + R * 0.27 + (l > 3 ? 0.16 : 0) : 0.62 - R * 0.2) + M.pesoAr * (l ? 0.14 : 0.2) + Math.sin(x * (2 + R * 6) - l * 0.7) * (0.05 + R * 0.08), Math.sin(x * 1.5 - l * 0.6) * 0.08, 0);
    } }), p = [0.024, 0.042, 0.048, 0.046, 0.042, 0.04][l], u = [0.042, 0.048, 0.046, 0.042, 0.04, 0.046][l], d = l === i - 1;
    n = A, c.forEach(([f, x, M], R) => {
      let _ = d ? s * M * 1.35 : s * 1.05;
      A[R % 3 === 2 ? "junta" : "principal"](B0([y(f * p, x * p, 0.012), y(f * (p + u) * 0.51, x * (p + u) * 0.51, -_ * 0.5), y(f * u, x * u, -_)], [p * 0.44 + 4e-3, 0.0215, d ? 1e-3 : 0.021], { n: 4 }));
    });
  }
} }, { op: "aureola", rotulo: "Aur\xE9ola de l\xE2minas", de: "metal", cor: ki, faz(a46) {
  let e = a46.m.cab, t = a46.em("Head", { em: y(e.x, e.y - 0.1, e.t - 0.13), anima: (r, n, s, i) => {
    r.userData.a = (r.userData.a || 0) + (i || 0) * (0.35 + s.vel * 0.12 + s.pesoAcao * 3), r.rotation.z = r.userData.a;
  } }), o = 10;
  t.energia(Ze(y(), _0, 0.2, 75e-4, 20));
  for (let r = 0; r < o; r++) {
    let n = r / o * H0 * 2, s = y(Math.cos(n), Math.sin(n), 0), i = y(-Math.sin(n), Math.cos(n), 0), c = r % 2 ? 0.13 : 0.2;
    t.principal(u0(O(y(), s, 0.225), i, s, [[0, -0.024], [0.022, 0.03], [0.012, c * 0.7], [0, c], [-0.022, 0.03]], 0.012, 5e-3));
  }
} }, { op: "navalhas", rotulo: "Crista de navalhas", de: "metal", cor: ki, faz(a46) {
  let e = a46.m.cab, t = a46.em("Head"), o = 7, r = [];
  for (let n = 0; n < o; n++) {
    let s = n / (o - 1), i = 0.55 - s * 1.9, c = e0(0, Math.cos(i), Math.sin(i)), l = a46.sobre(y(e.x, e.y - 0.16, e.c), c, /^Head$/).p, A = e0(0, Math.cos(i - 0.62), Math.sin(i - 0.62)), p = 0.11 + 0.17 * Math.sin(H0 * (0.2 + s * 0.6));
    r.push(O(l, c, 4e-3)), t.principal(m2(O(l, c, -0.015), A, e0(0, Math.sin(i - 0.62), -Math.cos(i - 0.62)).negate(), p, 0.062, -0.22, 0.014));
  }
  t.segunda(B0(r, 0.024, { n: 6, achata: 0.7 })), t.energia(...r.slice(0, -1).map((n, s) => ct(O(n.clone().lerp(r[s + 1], 0.24), e0(0, 1, 0), 0.018), O(n.clone().lerp(r[s + 1], 0.76), e0(0, 1, 0), 0.018), 65e-4, 65e-4, 4)));
} }, { op: "kasa", rotulo: "Chap\xE9u de ronin", de: "madeira", cor: Cr0, cores: { corda: pu }, faz(a46) {
  let e = a46.m.cab, t = a46.em("Head"), o = y(e.x, e.y - 0.052, e.c - 0.015), r = e0(0.04, 1, -0.1), n = 0.345, s = (l) => O(o, r, l);
  t.principal(b0(o, r, [[n * 0.42, 0.07], [n, -4e-3], [n * 1.01, 0.01], [n * 0.66, 0.082], [n * 0.3, 0.155], [0, 0.212]], 14));
  let [i, c] = Xt(r);
  for (let l = 0; l < 14; l++) {
    let A = l / 14 * H0 * 2, p = (u, d) => O(O(s(d), i, Math.cos(A) * u), c, Math.sin(A) * u);
    t.junta(B0([p(0.02, 0.212), p(n * 0.3, 0.159), p(n * 0.66, 0.086), p(n * 0.99, 0.012)], 55e-4, { n: 3 }));
  }
  t.junta(B0(Be(18, 0, H0 * 2 * 17 / 18, (l) => O(O(s(6e-3), i, Math.cos(l) * n), c, Math.sin(l) * n)), 0.012, { fecha: true, n: 5 })), t.corda(b0(s(0.197), r, [[0, 0], [0.034, 0], [0.024, 0.024], [0, 0.032]], 7)), $0((l) => t.corda(Ta([a46.sobre(y(e.x, e.y - 0.09, e.c), e0(l, 0, 0.2), /^Head$/).p.add(y(l * 6e-3, 0.05, 0)), a46.sobre(y(e.x, e.y - 0.17, e.c), e0(l, 0, 0.35), /^Head$/).p.add(y(l * 6e-3, 0, 0)), a46.sobre(y(e.x, e.y - 0.26, e.c), e0(l, 0, 0.45), /^Head$/).p.add(y(l * 7e-3, 0, 0)), a46.sobre(y(e.x, e.y - 0.36, e.c), e0(l * 0.25, -0.35, 1), /^(Head|Neck)$/).p.add(y(0, -4e-3, 0.012))], 9e-3)));
} }], dorso: [{ op: "espadas", rotulo: "Espadas cruzadas", cores: { couro: pu, metal: zE }, faz(a46) {
  let e = a46.em("Spine2"), t = a46.sobre(y(a46.cx, 2, -0.2), f2, SA).p;
  $0((r) => {
    let n = e0(r * 0.62, 1, -0.04), s = y(a46.cx, 2, t.z - 0.055 - (r > 0 ? 0 : 0.05)), i = (d) => O(s, n, d), c = n.clone().cross(_0).normalize(), l = (d) => O(i(d), c, -r * 0.05 * (1 - ((d + 0.14) / 0.6) ** 2)), A = [-0.72, -0.5, -0.25, 0.02, 0.3].map(l), p = A[4].clone().sub(A[3]).normalize();
    e.principal(B0(A, 0.032, { n: 6, liso: 2, achata: 0.7 })), e.segunda(b0(O(A[0], A[1].clone().sub(A[0]).normalize(), 0.04), A[0].clone().sub(A[1]).normalize(), [[0, 0], [0.036, 0], [0.034, 0.05], [0, 0.062]], 6), b0(l(-0.02), p, [[0, 0], [0.041, 0], [0.041, 0.03], [0, 0.03]], 6)), e.metal(u0(O(A[4], p, 0.012), c, _0, Dt(0.062, 8), 0.014, 4e-3));
    let u = (d) => O(A[4], p, 0.02 + d);
    e.junta(ct(u(0), u(0.27), 0.023, 0.021, 6));
    for (let d = 0; d < 5; d++) for (let f of [1, -1]) e.couro(ct(O(u(0.02 + d * 0.05), c, f * 0.021).add(y(0, 0, -0.012)), O(u(0.07 + d * 0.05), c, -f * 0.021).add(y(0, 0, -0.012)), 75e-4, 75e-4, 4));
    e.metal(b0(u(0.262), p, [[0, 0], [0.026, 0], [0.024, 0.022], [0, 0.028]], 6)), e.couro(Ze(l(-0.02), p, 0.046, 0.012, 7));
  });
  let o = y(a46.cx, 1.95, t.z - 0.02);
  e.segunda(u0(o, q0.clone().negate(), j, Dt(0.09, 6), 0.06, 0.012));
} }, { op: "leque", rotulo: "Leque de l\xE2minas", de: "metal", cor: ki, faz(a46) {
  let e = a46.sobre(y(a46.cx, 2.04, -0.2), f2, SA).p, t = e.z - 0.09;
  a46.em("Spine2").segunda(b0(y(a46.cx, 2.04, e.z + 0.02), f2, [[0, 0], [0.08, 0], [0.066, 0.05], [0.03, 0.07], [0, 0.07]], 8)).energia(b0(y(a46.cx, 2.04, e.z - 0.044), f2, [[0, 0], [0.026, 0], [0, 0.02]], 6));
  for (let o = 0; o < 8; o++) {
    let r = (o - 3.5) / 3.5, n = a46.em("Spine2", { em: y(a46.cx, 2.04, t - 0.02 - Math.abs(r) * 0.03), anima: (i, c, l) => {
      let A = Math.min(1, l.vel / 6), p = 1.12 - A * 0.2 + l.pesoAcao * 0.12 + l.pesoAr * 0.18;
      i.rotation.set(-A * 0.3, 0, -r * p + Math.sin(c * 1.4 + o * 0.8) * 0.018);
    } }), s = 0.5 - Math.abs(r) * 0.06;
    n.principal(u0(y(0, 0.2, 0), q0, j, [[-0.012, -0.02], [0.012, -0.02], [0.042, 0.11], [0.034, s * 0.72], [0, s], [-0.034, s * 0.72], [-0.042, 0.11]], 0.014, 6e-3)), n.energia(u0(y(0, 0.34, -0.012), q0, j, [[-5e-3, -0.05], [5e-3, -0.05], [5e-3, 0.12], [0, 0.16], [-5e-3, 0.12]], 6e-3, 0));
  }
} }, { op: "cachecol", rotulo: "Cachecol", de: "pano", cor: pu, faz(a46) {
  let e = y(a46.cx, 2.2, a46.m.pescoco), t = a46.em("Spine2");
  for (let [r, n, s, i] of [[2.155, 0.05, 0.036, 0.16], [2.215, 0.045, 0.026, 0.06]]) t.principal(B0(a46.volta(y(e.x, r, e.z), e0(0, 1, i), 14, { serve: /^Neck$/, folga: s, R: 0.3 }), (c) => n * (1 + 0.14 * Math.sin(c * 31)), { fecha: true, liso: 1, n: 6 }));
  let o = a46.sobre(y(e.x + 0.06, 2.12, e.z), f2, SA).p;
  t.principal(pt(y(e.x + 0.06, 2.2, Math.min(e.z - 0.13, o.z)), 0.05)), $0((r) => {
    let n = null, s = 0.16, i = r > 0 ? 6 : 5;
    for (let c = 0; c < i; c++) {
      let l = a46.em("Spine2", { em: c ? y(0, -s, 0) : y(e.x + 0.06 + r * 0.02, 2.19, Math.min(e.z - 0.15, o.z - 0.02)), pai: n, anima: (d, f, x) => {
        let M = Math.min(1, x.vel / 5.5);
        d.rotation.set((c ? M * 0.03 : 0.2 + M * 1) + x.pesoAr * (c ? 0.05 : 0.35) + Math.sin(f * (1.8 + M * 7) - c * 0.95 + r) * (0.05 + M * 0.17), 0, (c ? 0 : r * 0.14) + Math.sin(f * 1.3 - c * 0.7 + r * 2) * 0.05);
      } });
      n = l;
      let A = 0.05 + c * 8e-3, p = 0.05 + (c + 1) * 8e-3, u = c === i - 1;
      l.principal(u0(y(), q0, j, u ? [[-A, 0.012], [-p, -s * 0.8], [0, -s * 0.55], [p, -s * 1.05], [A, 0.012]] : [[-A, 0.012], [-p, -s], [p, -s], [A, 0.012]], 0.016, 3e-3)), u && l.segunda(u0(y(0, -0.03, 0), q0, j, [[-A * 1.02, 0.01], [-A * 1.06, -0.012], [A * 1.06, -0.012], [A * 1.02, 0.01]], 0.02, 1e-3));
    }
  });
} }, { op: "asas", rotulo: "Asas de navalha", de: "metal", cor: ki, faz(a46) {
  let e = a46.sobre(y(a46.cx, 2.05, -0.2), f2, SA).p, t = a46.em("Spine2");
  $0((o) => {
    t.segunda(b0(y(a46.cx + o * 0.09, 2.08, e.z + 0.02), e0(o * 0.35, 0.1, -1), [[0, 0], [0.066, 0], [0.056, 0.06], [0, 0.076]], 7));
    let r = y(a46.cx + o * 0.1, 2.08, e.z - 0.05), n = (c, l, A) => ({ v: Math.min(1, A.vel / 6), a: A.pesoAr, q: Math.sin(l * 1.5) }), s = a46.em("Spine2", { em: r, anima: (c, l, A) => {
      let { v: p, a: u, q: d } = n(c, l, A);
      c.rotation.set(0, o * (0.62 - u * 0.5 - p * 0.05), o * (-0.05 + u * 0.35 - p * 0.12 + d * 0.025 + u * Math.sin(l * 14) * 0.16));
    } }), i = y(o * 0.3, 0.26, 0);
    s.corpo(B0([y(), i], [0.032, 0.026], { n: 6, achata: 0.6 })), s.segunda(pt(i, 0.042)), s.energia(pt(O(i, _0, -0.03), 0.02));
    for (let c = 0; c < 7; c++) {
      let l = 0.62 - c * 0.36, A = 0.62 - c * 0.055, p = e0(o * Math.cos(l), Math.sin(l), 0), u = i.clone().lerp(y(o * 0.12, 0.1, 0), Math.max(0, c - 3) / 4);
      s.principal(m2(O(u, p, 0.02).add(y(0, 0, c * 9e-3)), p, y(o * Math.sin(l), -Math.cos(l), 0), A, 0.082, 0.1, 0.011));
    }
    s.corpo(m2(i.clone().add(y(0, 0, -0.014)), e0(o * 0.35, 1, 0), y(o, -0.35, 0).normalize(), 0.2, 0.06, 0.25, 0.018));
  });
} }, { op: "shuriken", rotulo: "Shuriken gigante", de: "metal", cor: "#59606d", cores: { segunda: ki }, faz(a46) {
  let e = a46.sobre(y(a46.cx, 2, -0.2), f2, SA).p, t = a46.em("Spine2", { em: y(a46.cx, 2, e.z - 0.075), anima: (o, r, n, s) => {
    o.userData.a = (o.userData.a ?? 0.4) + (s || 0) * (n.vel * 0.9 + n.pesoAcao * 9 + n.pesoAr * 7), o.rotation.z = o.userData.a;
  } });
  a46.em("Spine2").junta(b0(y(a46.cx, 2, e.z + 0.02), f2, [[0, 0], [0.09, 0], [0.074, 0.05], [0, 0.06]], 8));
  for (let o = 0; o < 4; o++) {
    let r = o * H0 / 2, n = y(Math.cos(r), Math.sin(r), 0), s = y(-Math.sin(r), Math.cos(r), 0);
    t.principal(u0(y(), s, n, [[-0.1, 0.06], [0.1, 0.06], [0.125, 0.17], [0.05, 0.33], [-0.035, 0.52], [-0.06, 0.3], [-0.1, 0.17]], 0.022, 8e-3)), t.segunda(u0(y(0, 0, 0), s, n, [[0.132, 0.17], [0.056, 0.335], [-0.036, 0.54], [0.03, 0.33], [0.1, 0.17]], 0.018, 4e-3)), t.energia(u0(O(y(0, 0, -0.022), n, 0.17), s, n, [[-0.016, -0.03], [0.016, -0.03], [0.012, 0.05], [0, 0.09], [-0.012, 0.05]], 6e-3, 0));
  }
  t.principal(u0(y(), q0, j, Dt(0.125, 8), 0.034, 0.01)), t.segunda(Ze(y(0, 0, -0.022), _0, 0.06, 0.014, 10));
} }], flanco: [{ op: "penas", rotulo: "Penas de a\xE7o", de: "metal", cor: ki, faz(a46) {
  $0((e, t) => {
    let o = a46.em(t + "Shoulder"), r = a46.r[t + "Arm"], n = a46.sobre(y(r.x - e * 0.04, r.y, r.z), j, new RegExp(`Spine2|${t}Arm`)).p;
    o.segunda(b0(y(n.x, n.y - 0.03, n.z), e0(e * 0.3, 1, 0), [[0, 0], [0.08, 0], [0.062, 0.05], [0, 0.066]], 7));
    for (let s = 0; s < 7; s++) {
      let i = s / 6, c = e0(e * (0.5 + i * 0.55), 0.95 - i * 0.75, -0.3 - i * 0.35), l = e0(e * 0.45, 0.35, 0.8);
      o[s % 3 === 1 ? "segunda" : "principal"](u0(y(n.x + e * (0.01 + i * 0.06), n.y + 0.02 - i * 0.03, n.z + 0.03 - i * 0.05), c.clone().cross(l).normalize(), c, qr(0.34 - i * 0.1, 0.046), 0.011, 4e-3));
    }
    o.energia(b0(y(n.x + e * 0.01, n.y + 0.024, n.z), e0(e * 0.3, 1, 0.1), [[0, 0], [0.022, 0], [0, 0.02]], 6));
  });
} }, { op: "cristais", rotulo: "Estilha\xE7os", de: "cristal", cor: "@energia", faz(a46) {
  $0((e, t) => {
    let o = a46.r[t + "Arm"], r = new RegExp(`Spine2|${t}Arm`), n = a46.sobre(y(o.x + e * 0.02, o.y, o.z), j, r).p, s = a46.naPele(r, false, n, e * 0.55);
    for (let [i, [c, l, A, p, u]] of [[0.02, 0, 0.27, 0.04, 0.12], [0.07, 0.055, 0.19, 0.032, 0.5], [0.075, -0.06, 0.21, 0.034, 0.55], [-0.035, 0.05, 0.15, 0.027, -0.25], [-0.03, -0.065, 0.17, 0.029, -0.2]].entries()) {
      let d = a46.sobre(y(o.x + e * c, o.y, o.z + l), j, r).p, f = e0(e * u, 1, l * 5);
      s.principal(xo(O(d, f, -0.035), f, A, p, 4)), s.junta(b0(O(d, f, -0.024), f, [[0, 0], [p * 1.5, 0], [p * 1.15, 0.03], [0, 0.034]], 5));
    }
    for (let [i, [c, l, A]] of [[0.13, 0.2, 0.05], [0.02, 0.31, -0.05]].entries()) {
      let p = a46.em(t + "Shoulder", { em: y(n.x + e * c, n.y + l, n.z + A), anima: Dr0(i * 1.9 + e, 0.012) }), u = e0(e * 0.3, 1, 0);
      p.principal(xo(y(), u, 0.07, 0.018, 4), Bo(y(), u.clone().negate(), 0.04, 0.018, 4));
    }
  });
} }, { op: "kunai", rotulo: "Kunais", de: "metal", cor: ki, cores: { couro: DE, corda: pu }, faz(a46) {
  $0((e, t) => {
    let o = a46.r[t + "Arm"], r = a46.em(t + "Shoulder"), n = new RegExp(`Spine2|${t}Arm`);
    for (let [s, i] of [-0.13, -0.045, 0.04].entries()) {
      let c = a46.sobre(y(o.x - e * 0.05, o.y, o.z + i), j, n).p, l = e0(e * 0.36, 1, -0.42 + s * 0.06), A = (u) => O(c, l, u), p = l.clone().cross(e0(e, 0, 0.3)).normalize();
      r.couro(u0(A(0.02), p, l, [[-0.034, -0.07], [0.034, -0.07], [0.036, 0.05], [-0.036, 0.05]], 0.03, 6e-3)), r.principal(u0(A(0.05), p, l, [[-0.03, 0], [0.03, 0], [0.014, 0.06], [-0.014, 0.06]], 0.014, 4e-3)), r.corda(ct(A(0.09), A(0.2), 0.013, 0.012, 6)), r.principal(Ze(A(0.225), l.clone().cross(p), 0.024, 75e-4, 8));
    }
  });
} }], ombreiras: [{ op: "sode", rotulo: "Sode", cor: "@rosto", cores: { corda: "#d8cdb0" }, faz(a46) {
  $0((e, t) => {
    let o = a46.r[t + "Arm"], r = new RegExp(`^${t}Arm$`), n = 4, s = 0.98, i = (l, A, p) => {
      let u = y(0, Math.cos(A), Math.sin(A)), d = y(o.x + e * l, o.y, o.z), f = Math.max(...[-0.03, 0, 0.03].map((x) => {
        let M = y(o.x + e * (l + x), o.y, o.z);
        return a46.sobre(M, u, r).p.sub(M).dot(u);
      }));
      return O(d, u, f + p);
    };
    for (let l = 0; l < 4; l++) {
      let A = 0.03 + l * 0.066, p = 0.02 + (3 - l) * 6e-3, u = Be(n, -s, s, (f) => i(A, f, p)), d = a46.naPele(r, false, i(A, 0, 0));
      for (let f = 0; f < n - 1; f++) {
        let x = u[f].clone().lerp(u[f + 1], 0.5), M = y(0, x.y - o.y, x.z - o.z).normalize(), R = e0(-e, M.y * 0.1, M.z * 0.1), _ = R.clone().addScaledVector(M, -R.dot(M)).normalize();
        PE(d, e > 0 ? u[f + 1] : u[f], e > 0 ? u[f] : u[f + 1], M, _, 0.085, 2);
      }
    }
    let c = Be(7, -s * 0.98, s * 0.98, (l) => i(-0.012, l, 0.03));
    a46.naPele(r, false, i(-0.012, 0, 0)).segunda(B0(c, 0.019, { n: 5, achata: 0.8 }));
  });
} }, { op: "escamas", rotulo: "Escamas afiadas", cor: "@pele", faz(a46) {
  $0((e, t) => {
    let o = a46.r[t + "Arm"], r = new RegExp(`Spine2|${t}Arm`);
    for (let [n, s, i] of [[0.14, 0, 1], [0.075, 0.01, 0], [0.01, 0.02, 1], [-0.05, 0.03, 0]]) for (let c of i ? [-0.95, 0, 0.95] : [-1.35, -0.47, 0.47, 1.35]) {
      let l = y(0, Math.cos(c), Math.sin(c)), A = a46.sobre(y(o.x + e * n, o.y, o.z), l, r).p, p = e0(e, l.y * 0.16, l.z * 0.16), u = p.clone().cross(l).normalize();
      a46.naPele(r, false, A)[i ? "principal" : "segunda"](u0(O(A, l, s + 6e-3), u, p, [[-0.047, -0.045], [0.047, -0.045], [0.05, 0.022], [0, 0.1], [-0.05, 0.022]], 0.014, 6e-3));
    }
  });
} }, { op: "foices", rotulo: "Foices", de: "metal", cor: ki, faz(a46) {
  $0((e, t) => {
    let o = a46.em(t + "Shoulder"), r = a46.r[t + "Arm"], n = new RegExp(`Spine2|${t}Arm`), s = a46.sobre(y(r.x, r.y, r.z), j, n).p;
    o.segunda($t((i, c) => {
      let l = (i - 0.5) * 2.4, A = 0.15;
      return y(s.x + e * (-0.09 + c * 0.16), s.y - A + 0.03 + Math.cos(l) * A - c * 0.02, s.z + Math.sin(l) * A);
    }, 5, 1, 0.024));
    for (let [i, c] of [[0.075, 0.27], [-0.02, 0.36], [-0.115, 0.29]]) {
      let l = y(s.x + e * 0.01, s.y + 0.015 - Math.abs(i) * 0.2, s.z + i);
      o.principal(m2(l, e0(e * 0.75, 0.8, i * 0.8), e0(-e * 0.8, 0.75, 0), c, 0.075, 0.34, 0.013));
    }
    o.energia(u0(y(s.x - e * 0.01, s.y + 0.045, s.z - 0.02), q0, e0(0, 0.1, 1), [[-0.012, -0.1], [0.012, -0.1], [0.012, 0.1], [-0.012, 0.1]], 8e-3, 0));
  });
} }], placas: [{ op: "kusazuri", rotulo: "Kusazuri", cor: "@rosto", cores: { corda: "#d8cdb0" }, faz(a46) {
  let e = a46.volta(y(a46.cx, 1.46, 0), j, 14, { serve: SA, folga: 0.02 });
  a46.em("Hips").segunda(tt(e, y(a46.cx, 1.46, 0), j, [[-0.022, -8e-3], [-0.022, 0.016], [0.022, 0.016], [0.022, -8e-3]]));
  for (let t of [0, 0.95, -0.95, 1.9, -1.9, H0]) {
    let o = y(Math.sin(t), 0, Math.cos(t)), r = a46.sobre(y(a46.cx, 1.42, 0), o, /Hips|UpLeg/).p, n = a46.em("Hips", { em: y(r.x, 1.45, r.z).addScaledVector(o, 0.012), anima: Ft(o.z, t, o.x) }), s = j.clone().cross(o);
    for (let i = 0; i < 4; i++) {
      let c = 0.072 + i * 6e-3, l = -0.045 - i * 0.068, A = O(y(0, l, 0), o, 0.012 + i * 0.012), p = e0(o.x, 0.2, o.z);
      PE(n, O(A, s, -c), O(A, s, c), p, e0(-o.x * 0.2, 1, -o.z * 0.2), 0.08, 3);
    }
  }
} }, { op: "navalhas", rotulo: "Saia de navalhas", de: "metal", cor: ki, faz(a46) {
  let e = y(a46.cx, 1.46, 0), t = a46.volta(e, j, 14, { serve: SA, folga: 0.018 });
  a46.em("Hips").segunda(tt(t, e, j, [[-0.026, -8e-3], [-0.026, 0.02], [0.026, 0.02], [0.026, -8e-3]]));
  for (let o = 0; o < 12; o++) {
    let r = (o + 0.5) / 12 * H0 * 2, n = y(Math.sin(r), 0, Math.cos(r)), s = a46.sobre(e, n, /Hips|UpLeg/).p, i = 0.32 + o % 2 * 0.08, c = a46.em("Hips", { em: y(s.x, 1.45, s.z).addScaledVector(n, 0.022), anima: Ft(n.z, o, n.x) }), l = e0(n.x * 0.08, -1, n.z * 0.08), A = j.clone().cross(n);
    c.principal(m2(y(), l, A, i, 0.074, 0.06, 0.012)), c.junta(b0(O(y(0, -0.012, 0), n, 6e-3), n, [[0, 0], [0.02, 0], [0.013, 0.014], [0, 0.016]], 6));
  }
} }, { op: "hakama", rotulo: "Hakama curto", de: "pano", cor: DE, cores: { corda: pu }, faz(a46) {
  let e = a46.em("Hips");
  for (let [o, r] of [[1.485, 0.012], [1.455, 0.018]]) e.corda(B0(a46.volta(y(a46.cx, o, 0), j, 14, { serve: SA, folga: r }), 0.02, { fecha: true, liso: 1, n: 5 }));
  let t = a46.sobre(y(a46.cx, 1.47, 0), _0, SA).p.add(y(0, 0, 0.04));
  e.corda(pt(t, 0.028)), $0((o) => a46.em("Hips", { em: t.clone(), anima: Ft(1, o) }).corda(B0([y(), y(o * 0.03, -0.08, 0.014), y(o * 0.045, -0.2, 0.01)], [0.014, 0.012, 9e-3], { n: 5, liso: 2 }))), $0((o, r) => {
    let n = new RegExp(`^${r}UpLeg$`), s = new RegExp(`^(Hips|${r}UpLeg)$`), i = 22, c = 5, l = 1.465, A = 0.97, p = a46.naPele(s, true), u = (M) => a46.r[r + "UpLeg"].clone().lerp(a46.r[r + "Leg"], Math.min(1, Math.max(0, (a46.r[r + "UpLeg"].y - (l + (A - l) * M)) / (a46.r[r + "UpLeg"].y - a46.r[r + "Leg"].y)))).setY(l + (A - l) * M), d = Array.from({ length: c + 1 }, (M, R) => {
      let _ = R / c, E = u(_);
      return Array.from({ length: i }, (g, m) => {
        let b = m / i * H0 * 2, h = y(Math.cos(b) * o, 0, Math.sin(b)), v = a46.sobre(E, h, h.x * o > -0.25 && _ < 0.45 ? s : n).p.sub(E).dot(h);
        return Math.min(0.24, Math.max(0.05, v));
      });
    }), f = d.map((M) => M.map((R, _) => Math.max(M[_], (M[(_ + 1) % i] + M[(_ + i - 1) % i]) / 2, (M[(_ + 2) % i] + M[(_ + i - 2) % i]) / 2 - 4e-3))), x = (M, R) => {
      let _ = Math.min(c - 1, Math.floor(R * c)), E = R * c - _, g = (M % i + i) % i, m = M / i * H0 * 2, b = Math.max(0, -Math.cos(m)), h = f[_][g] * (1 - E) + f[_ + 1][g] * E + 0.01 + R * 0.05 * (1 - b * 0.75) + (M % 2 ? 0.016 * (0.3 + R) : 0);
      return O(u(R), y(Math.cos(m) * o, 0, Math.sin(m)), h);
    };
    p.principal($t((M, R) => x(Math.round(M * i), R), i, c, 9e-3)), p.segunda($t((M, R) => {
      let _ = x(Math.round(M * i), 0.945 + R * 0.055), E = u(1).setY(_.y);
      return O(_, _.clone().sub(E).normalize(), 6e-3);
    }, i, 1, 0.012));
  });
} }], aletas: [{ op: "foices", rotulo: "Foices nas pernas", de: "metal", cor: ki, faz(a46) {
  $0((e, t) => {
    let o = a46.em(t + "Leg"), r = a46.r[t + "Leg"].x, n = new RegExp(`${t}Leg`), s = a46.sobre(y(r, 0.5, -0.02), e0(e * 0.45, 0, -1), n).p;
    o.segunda(u0(s, e0(-1, 0, -e * 0.45), j, [[-0.045, -0.1], [0.045, -0.1], [0.055, 0.08], [0, 0.12], [-0.055, 0.08]], 0.04, 0.01));
    for (let [i, c, l] of [[0.05, 0.27, 0.42], [-0.05, 0.2, 0.18]]) o.principal(m2(y(s.x, s.y + i - 0.02, s.z + 0.01), e0(e * 0.42, l, -0.85), e0(e * 0.2, 0.85, l), c, 0.075, 0.3, 0.013));
    o.energia(b0(O(s, e0(e * 0.45, 0, -1), 0.026), e0(e * 0.45, 0, -1), [[0, 0], [0.02, 0], [0, 0.016]], 6));
  });
} }, { op: "escamas", rotulo: "Grevas de escamas", cor: "@rosto", faz(a46) {
  $0((e, t) => {
    let o = a46.em(t + "Leg"), r = a46.r[t + "Leg"].x, n = new RegExp(`${t}Leg`);
    for (let [s, i, c] of [[0.36, 0, 0], [0.45, 0.012, 1], [0.54, 0.024, 0], [0.63, 0.036, 1]]) for (let l of c ? [-0.55, 0.55] : [-1.05, 0, 1.05]) {
      let A = y(Math.sin(l), 0, Math.cos(l)), p = a46.sobre(y(r, s, -0.01), A, n).p, u = e0(A.x * 0.2, -1, A.z * 0.2);
      o[c ? "segunda" : "principal"](u0(O(p, A, i + 4e-3), A.clone().cross(u).negate(), u, [[-0.05, -0.05], [0.05, -0.05], [0.054, 0.03], [0, 0.105], [-0.054, 0.03]], 0.014, 6e-3));
    }
  });
} }, { op: "esporas", rotulo: "Esporas", de: "metal", cor: ki, faz(a46) {
  $0((e, t) => {
    let o = a46.em(t + "Foot"), r = a46.r[t + "Foot"], n = new RegExp(`${t}(Foot|Toe)`), s = a46.sobre(y(r.x, 0.13, r.z), f2, n).p;
    o.segunda(b0(O(s, _0, 0.03), f2, [[0, 0], [0.05, 0], [0.036, 0.05], [0, 0.06]], 7)), o.principal(m2(O(s, _0, 5e-3), e0(0, 0.35, -1), e0(0, 1, 0.35), 0.27, 0.07, 0.4, 0.014), m2(s.clone().add(y(e * 0.03, -0.03, 0.01)), e0(e * 0.45, 0.1, -1), e0(0, 1, 0.1), 0.16, 0.05, 0.35, 0.012), m2(s.clone().add(y(-e * 0.03, -0.03, 0.01)), e0(-e * 0.45, 0.1, -1), e0(0, 1, 0.1), 0.16, 0.05, 0.35, 0.012));
    let i = a46.em(t + "Leg"), c = a46.volta(y(a46.r[t + "Leg"].x, 0.3, r.z), j, 10, { serve: new RegExp(`${t}Leg`), folga: 8e-3, R: 0.3 });
    i.segunda(tt(c, y(a46.r[t + "Leg"].x, 0.3, r.z), j, [[-0.022, -6e-3], [-0.022, 0.014], [0.022, 0.014], [0.022, -6e-3]]));
  });
} }], laminas: [{ op: "katanas", rotulo: "Katanas", de: "metal", cor: ki, cores: { corda: pu, papel: zE }, faz(a46) {
  FE(a46, (e, t, o) => {
    e.principal(m2(t(-0.12, 0), o, _0, 0.7, 0.056, 0.035, 0.012)), e.papel(u0(t(-0.13, 0), _0, o.clone().cross(_0), Dt(0.062, 8), 0.018, 4e-3)), e.junta(ct(t(-0.36, 0), t(-0.14, 0), 0.024, 0.024, 6));
    for (let r of [-0.33, -0.27, -0.21]) e.corda(Ze(t(r, 0), o, 0.026, 0.01, 7));
    e.energia(u0(t(0.12, -0.012, 9e-3), _0, o, [[-4e-3, -0.18], [4e-3, -0.18], [7e-3, 0.2], [0, 0.28], [-3e-3, 0.2]], 6e-3, 0));
  });
} }, { op: "serras", rotulo: "L\xE2minas serrilhadas", de: "metal", cor: ki, faz(a46) {
  FE(a46, (e, t, o) => {
    let r = [];
    for (let s = 0; s < 8; s++) {
      let i = -0.2 + s / 8 * 0.62;
      r.push([0.05 - s * 2e-3, i], [0.082 - s * 4e-3, i + 0.05]);
    }
    e.principal(u0(t(0, 0), _0, o, [...r, [0.03, 0.46], [0, 0.57], [-0.05, 0.36], [-0.06, 0.05], [-0.05, -0.26], [0.03, -0.26]], 0.014, 4e-3)), e.segunda(u0(t(-0.1, -0.016, 4e-3), _0, o, [[-0.05, -0.2], [0.03, -0.2], [0.04, 0.1], [-0.01, 0.2], [-0.055, 0.1]], 0.03, 8e-3)), e.energia(u0(t(0.2, -0.015, 9e-3), _0, o, [[-7e-3, -0.1], [7e-3, -0.1], [7e-3, 0.12], [0, 0.18], [-7e-3, 0.12]], 6e-3, 0));
  });
} }, { op: "luas", rotulo: "Meias-luas", de: "metal", cor: ki, faz(a46) {
  FE(a46, (e, t, o) => {
    let r = Be(13, -1, 1, (s) => [0.155 * (1 - s * s) - 0.03, 0.15 + s * 0.42]), n = Be(9, 0.94, -0.94, (s) => [0.062 * (1 - s * s) - 0.034, 0.15 + s * 0.41]);
    e.principal(u0(t(0, 0), _0, o, [...r, ...n], 0.014, 5e-3)), e.segunda(u0(t(-0.02, -4e-3), _0, o, [[-0.05, -0.16], [0.03, -0.16], [0.05, 0.06], [0.03, 0.16], [-0.05, 0.12]], 0.034, 8e-3)), e.energia(u0(t(-0.02, -4e-3, 0.022), _0, o, [[-0.01, -0.09], [0.01, -0.09], [0.01, 0.07], [0, 0.1], [-0.01, 0.07]], 8e-3, 0));
  });
} }] };
function FE(a46, e) {
  $0((t, o) => {
    let r = e0(t, -0.207, 0), n = e0(t * 0.207, 1, 0), s = y(a46.cx + t * 1.093, 2.133, -0.108);
    e(a46.em(o + "Lamina"), (i, c, l = 0) => O(O(O(s, r, i), _0, c), n, l), r, t);
  });
}
var v4 = /^(Spine|Hips|Neck)/, b8 = /^(Spine|Juba)/, uu = y(0, 0, -1), bc = y(0, -1, 0), v8 = "#d6c9bb", x8 = "#5b5a68", du = "#8e2436", wx = "#5a2f2c", M8 = "@rosto", R8 = "@nucleo", zr0 = "#17131f";
function zx(a46, e) {
  let t = a46.m, o = t.nomes.indexOf(e), r = y(), n = 0;
  for (let s = 0; s < t.dono.length; s++) if (t.dono[s] === o) {
    for (let i = 0; i < 9; i += 3) r.add(y(t.faces[s * 9 + i], t.faces[s * 9 + i + 1], t.faces[s * 9 + i + 2]));
    n += 3;
  }
  return r.divideScalar(n || 1);
}
function yA(a46, e, t) {
  let o = a46.m, r = o.nomes.indexOf(e), n = y(), s = y(), i = -1 / 0;
  for (let c = 0; c < o.dono.length; c++) if (o.dono[c] === r) for (let l = 0; l < 9; l += 3) n.set(o.faces[c * 9 + l], o.faces[c * 9 + l + 1], o.faces[c * 9 + l + 2]), n.dot(t) > i && (i = n.dot(t), s.copy(n));
  return s;
}
var Pr0 = y(), M4 = y(), gm = new Re(), GE = new Re(), mm = (a46 = 0.2, e = 2.4, t = 0.16) => (o, r, n, s) => {
  let i = o.userData, c = o.getWorldPosition(Pr0);
  if (M4.copy(c).y -= a46, (!i.X || i.X.distanceTo(M4) > 1.4) && (i.X = M4.clone(), i.V = y()), s > 0) {
    let l = 2 * H0 * e, A = Math.ceil(s / 0.01), p = s / A;
    for (let u = 0; u < A; u++) i.V.addScaledVector(M4, l * l * p).addScaledVector(i.X, -l * l * p).multiplyScalar(Math.exp(-2 * t * l * p)), i.X.addScaledVector(i.V, p);
  }
  o.quaternion.setFromUnitVectors(bc, M4.copy(i.X).sub(c).normalize().applyQuaternion(o.parent.getWorldQuaternion(gm).invert()));
}, Fr0 = (a46, e = 0.014) => (t, o) => {
  t.position.y = (t.userData.y ??= t.position.y) + Math.sin(o * 2 + a46) * e, t.rotation.set(Math.sin(o * 1.3 + a46) * 0.12, Math.sin(o * 0.9 + a46 * 2) * 0.3, 0);
}, OE = (a46) => (e, t, o) => {
  let r = 7 + o.pesoLuta * 3;
  e.scale.set(1 + Math.sin(t * r + a46 * 2.1) * 0.08, 1 + Math.sin(t * r * 0.8 + a46) * 0.16 + Math.sin(t * r * 1.7 + a46 * 3) * 0.07, 1 + Math.cos(t * r + a46) * 0.08), e.rotation.set(-Math.min(1, o.vel / 6) * 0.5 + Math.sin(t * 3.1 + a46) * 0.08, 0, Math.sin(t * 2.3 + a46 * 1.4) * 0.1);
};
var Or0 = (a46, e) => (t, o, r) => {
  let n = Math.min(1, r.vel / 5.5), s = M4.copy(bc).applyQuaternion((t.userData.raiz ??= a46 ? t.parent.userData.raiz : t.parent).getWorldQuaternion(gm).invert()), i = Math.atan2(-s.z, -s.y), c = Math.max(e[a46], Math.min(1.1, i)) + n * 0.5 + r.pesoAr * 0.25, l = a46 ? t.parent.userData : null;
  t.userData.abre = c, t.rotation.set(c - (l && l.abre || 0) + Math.sin(o * (1.7 + n * 6) - a46 * 0.9) * (0.025 + n * 0.07), 0, Math.sin(o * 1.2 - a46 * 0.6) * 0.03);
}, EH = (a46, e, t) => (o, r, n, s) => {
  let i = o.parent.getWorldQuaternion(gm).invert().multiply(n.raiz.getWorldQuaternion(GE));
  o.position.copy(M4.copy(e).setY(e.y + Math.sin(r * 1.3) * 0.015).applyQuaternion(i)).add(a46), o.quaternion.copy(i), t?.(o, r);
}, x4 = (a46, e, t, o, r = y(), n = 5) => B0([O(a46, e, -o * 0.5), O(O(a46, e, t * 0.45), r, t * 0.06), O(O(a46, e, t), r, t * 0.3)], [o, o * 0.72, 1e-3], { n, liso: 2 }), TH = (a46, e, t, o, r, n, s = "osso") => {
  let i = (l, A, p) => O(O(O(e, t, l * n), o, A * n), r, p * n), c = (l, A, p, u, d, f) => a46[f](u0(i(l, A, p), t, o, u.map(([x, M]) => [x * n, M * n]), d * n, 0.05 * n));
  c(0, 0.3, 0.02, [[-0.36, 0.62], [0.36, 0.62], [0.62, 0.3], [0.56, -0.12], [0.24, -0.34], [-0.24, -0.34], [-0.56, -0.12], [-0.62, 0.3]], 0.62, s), c(0, -0.36, 0.2, [[-0.3, 0.42], [0.3, 0.42], [0.2, -0.46], [0.1, -0.56], [-0.1, -0.56], [-0.2, -0.46]], 0.5, s), c(0, -0.1, 0.46, [[-0.08, 0.5], [0.08, 0.5], [0.12, -0.6], [-0.12, -0.6]], 0.16, s);
  for (let l of [1, -1]) c(l * 0.27, 0.24, 0.33, [[-0.15, -0.05], [0, -0.15], [0.16, 0.02], [0.13, 0.15], [-0.11, 0.09]].map(([A, p]) => [A * l, p]), 0.08, "preto"), c(l * 0.27, 0.23, 0.38, [[-0.05, -0.04], [0.06, 0.01], [0.04, 0.06], [-0.05, 0.03]].map(([A, p]) => [A * l, p]), 0.04, "cristal"), a46[s](Bo(i(l * 0.15, -0.72, 0.3), o.clone().negate(), 0.36 * n, 0.075 * n, 4), Bo(i(l * 0.24, -0.4, 0.2), o.clone().negate(), 0.2 * n, 0.055 * n, 4));
  c(0, -0.78, 0.5, [[-0.09, 0.08], [0.09, 0.08], [0, -0.06]], 0.06, "preto");
}, Cx = e0(0, 0.86, 0.51), IE = (a46, e = 0.25, t = 0.27, o = 0) => {
  let r = y(a46.cx, 2.345, -0.02).addScaledVector(Cx, o), n = _0.clone().addScaledVector(Cx, -_0.dot(Cx)).normalize();
  return { c: r, P: (s) => O(O(r, q0, Math.sin(s) * e), n, Math.cos(s) * t), N: (s) => y().addScaledVector(q0, Math.sin(s) / e).addScaledVector(n, Math.cos(s) / t).normalize(), v: Cx };
}, qH = (a46, e, t, o, r = 0.052, n = 0.021, s = 78e-4, i = "metal") => {
  let c = a46.em(e, { em: t, anima: mm(o * r * 0.8) });
  return c[i](Mo([y(0, 0.01, 0), y(0, -o * r, 0)], r, n, s, { fora: () => _0 })), c;
}, hu = (a46, e, t, o, r, n, s, i = "principal", c = 10, l = 0.012) => {
  let A = a46.volta(t, o, c, { serve: r, folga: l, R: 0.34 });
  return e[i](tt(A, t, o, [[-n, -0.012], [-n, s * 0.7], [-n * 0.55, s], [n * 0.55, s], [n, s * 0.7], [n, -0.012]])), A;
}, Ir0 = (a46, e, t, o) => {
  let n = [[a46, 0.012]];
  for (let s = 0; s <= 5; s++) {
    let i = e * (1 - s / 5 * 2), c = Math.abs(Math.sin(o * 3.7 + s * 2.3));
    n.push([i, -t * (s % 2 ? 0.74 + c * 0.12 : 0.88 + c * 0.14)]);
  }
  return n.push([-a46, 0.012]), n.reverse();
}, BE = (a46, e, t) => {
  let o = a46.r[t + "Arm"], r = new RegExp(`Spine2|${t}(Arm|Shoulder)`), n = (s, i) => {
    let c = y(o.x + e * s, o.y, o.z), l = y(0, Math.cos(i), Math.sin(i));
    return Math.max(0.05, a46.sobre(c, l, r, 0.45).p.sub(c).dot(l));
  };
  return { S: r, raio: n, P: (s, i, c = 0) => y(o.x + e * s, o.y, o.z).addScaledVector(y(0, Math.cos(i), Math.sin(i)), n(s, i) + c) };
}, VE = (a46, e, t, o, r, n, s = 0.02, i = 10, c = 3) => {
  let l = (x, M, R, _) => R + (_ - R) * x / M, A = Array.from({ length: c + 1 }, (x, M) => Array.from({ length: i + 1 }, (R, _) => a46.raio(l(M, c, t, o), l(_, i, -r, r))));
  for (let x = 0; x < 3; x++) A = A.map((M, R) => M.map((_, E) => {
    let g = [M[E - 1], M[E + 1], A[R - 1]?.[E], A[R + 1]?.[E]].filter((m) => m);
    return Math.max(_ * 0.985, (_ + g.reduce((m, b) => m + b, 0)) / (g.length + 1));
  }));
  let p = a46.P(0, 0).setY(0), u = a46.P(0, 0).y - a46.raio(0, 0), d = a46.P(0, 0).z;
  return $t((x, M) => {
    let R = Math.round(x * i), _ = Math.round(M * c), E = l(R, i, -r, r) * e, g = A[_][e > 0 ? R : i - R] + n - (_ === 0 || _ === c ? 8e-3 : 0) - (R === 0 || R === i ? 0.012 : 0);
    return y(p.x + e * l(_, c, t, o), u + Math.cos(E) * g, d + Math.sin(E) * g);
  }, i, c, s);
}, Br0 = (a46, e, t, o, r, n = 1) => {
  let s = e.clone().cross(t).normalize();
  return u0(a46, s, e, [[-r, 0], [r, 0], [r * 1.12, o * 0.42], [r * 0.55, o * 0.72], [r * 0.15 * n, o], [-r * 0.45, o * 0.66], [-r * 1.05, o * 0.4]], 0.026, 8e-3);
}, kn = { preto: zr0, cristal: R8 }, wH = { topo: [{ op: "chifres", rotulo: "Chifres do abismo", de: "osso", cor: "#4a4358", cores: { ...kn, segunda: "@rosto" }, faz(a46) {
  let e = a46.m.cab, t = a46.em("Head");
  $0((o) => {
    let r = e0(o * 0.3, 1, -0.25), n = y(e.x + o * 0.08, 2.605, -0.03), s = [O(n, r, -0.05), n.clone().add(y(o * 0.03, 0.07, -0.02)), n.clone().add(y(o * 0.1, 0.17, -0.07)), n.clone().add(y(o * 0.15, 0.28, -0.17)), n.clone().add(y(o * 0.11, 0.42, -0.22))];
    t.principal(B0(s, [0.054, 0.049, 0.04, 0.028, 2e-3], { n: 6, liso: 2 })), t.segunda(b0(O(n, r, 0), r, [[0, 0], [0.07, 0], [0.062, 0.034], [0, 0.038]], 7));
    let i = new rn(s);
    for (let [c, l] of [[0.36, 0.049], [0.5, 0.042], [0.64, 0.033]]) t.cristal(Ze(i.getPoint(c), i.getTangent(c), l, 65e-4, 8));
  });
} }, { op: "fogo", rotulo: "Fogo-f\xE1tuo", de: "cristal", cor: R8, faz(a46) {
  let e = a46.m.cab, t = 7, o = 0.19;
  for (let n = 0; n < t; n++) {
    let s = n / t * H0 * 2, i = y(e.x + Math.sin(s) * o, 2.9 + n % 2 * 0.05, 0 + Math.cos(s) * o), c = n % 2 ? 0.1 : 0.15, l = a46.em("Head", { em: i, anima: (A, p, u, d) => {
      let f = p * 0.55 + s;
      OE(n)(A, p, u), A.position.set(e.x + Math.sin(f) * o, i.y + Math.sin(p * 2.2 + n * 1.7) * 0.018, Math.cos(f) * o);
    } });
    l.principal(b0(y(0, -c * 0.36, 0), j, [[0, 0], [c * 0.2, c * 0.14], [c * 0.24, c * 0.36], [c * 0.12, c * 0.78], [0, c * 1.25]], 5)), l.energia(b0(y(0, -c * 0.2, 0), j, [[0, 0], [c * 0.1, c * 0.14], [0, c * 0.6]], 4));
  }
  a46.em("Head", { em: y(e.x, 2.8, 0), anima: (n, s) => {
    n.rotation.y = -s * 0.4;
  } }).energia(B0(Be(18, 0, H0 * 2 * 17 / 18, (n) => y(Math.sin(n) * o, 0, Math.cos(n) * o)), 55e-4, { fecha: true, n: 4 }));
} }, { op: "coroa", rotulo: "Coroa partida", de: "corpo", cor: M8, cores: kn, faz(a46) {
  let e = a46.m.cab, t = e0(-0.1, 1, -0.16), [o, r] = Xt(t), n = y(e.x - 4e-3, 2.735, -0.015), s = a46.em("Head"), i = 11, c = 0.15, l = (p, u, d = 0) => O(O(O(n, o, Math.cos(p) * (c + d)), r, Math.sin(p) * (c + d)), t, u), A = Array.from({ length: i }, (p, u) => l(u / i * H0 * 2, 0));
  s.principal(tt(A, n, t, [[-0.03, -0.014], [-0.03, 0.014], [0.03, 0.018], [0.03, -0.012]])), s.junta(tt(A, n, t, [[-0.041, -8e-3], [-0.041, 0.022], [-0.026, 0.022], [-0.026, -8e-3]]));
  for (let p = 0; p < i; p++) {
    let u = (p + 0.5) / i * H0 * 2, d = y().addScaledVector(o, Math.cos(u)).addScaledVector(r, Math.sin(u)), f = p === 3 || p === 4, x = f ? 0.04 : p % 2 ? 0.1 : 0.17;
    s.principal(u0(l(u, 0.02, 2e-3), t.clone().cross(d).negate(), O(t, d, 0.16).normalize(), f ? [[-0.038, 0], [0.038, 0], [0.016, x], [-8e-3, x * 0.4], [-0.028, x * 0.9]] : [[-0.038, 0], [0.038, 0], [0.018, x * 0.45], [0, x], [-0.018, x * 0.45]], 0.012, 4e-3)), !f && p % 2 === 0 && s.cristal(b0(l(u, 4e-3, 0.012), d, [[0, 0], [0.019, 0], [0.011, 0.013], [0, 0.017]], 5));
  }
  for (let [p, [u, d, f]] of [[1.95, 0.15, 0.06], [2.45, 0.21, 0.04], [2.2, 0.26, 0.09]].entries()) a46.em("Head", { em: l(u, d, f), anima: Fr0(p * 1.7, 0.01) }).principal(u0(y(), o, t, [[-0.025, -0.017], [0.022, -0.028], [6e-3, 0.036]], 0.016, 3e-3));
} }, { op: "crista", rotulo: "Crista de cristal", de: "cristal", cor: "@energia", faz(a46) {
  let e = a46.m.cab, t = a46.em("Head"), o = /^Head$/, r = 8;
  for (let n = 0; n < r; n++) {
    let s = n / (r - 1), i = 0.52 - s * 1.75, c = e0(0, Math.cos(i), Math.sin(i)), l = a46.sobre(y(e.x, 2.48, 0.06), c, o).p, A = 0.12 + 0.15 * Math.sin(H0 * (0.16 + s * 0.62)), p = e0(0, Math.cos(i - 0.5), Math.sin(i - 0.5));
    t.principal(xo(O(l, c, -0.045 - 0.05 * s).addScaledVector(p, -0.04 * s), p, A + 0.05 * s, 0.032, 5)), $0((u) => {
      n % 2 && t.principal(xo(O(l, c, -0.04 - 0.05 * s).add(y(u * 0.03, 0, 0)), e0(u * 0.42, p.y, p.z), A * 0.62, 0.02, 4));
    });
  }
} }], orelhas: [{ op: "argolas", rotulo: "Argolas", de: "corpo", cor: M8, cores: kn, faz(a46) {
  $0((e, t) => {
    let o = t + "Orelha", r = zx(a46, o), n = yA(a46, o, j), s = yA(a46, o, bc), i = n.clone().sub(s).normalize(), c = a46.em(o), l = new RegExp("^" + o + "$");
    for (let [u, d] of [[0.3, 0.046], [0.5, 0.038], [0.68, 0.029]]) {
      let f = s.clone().lerp(n, u).setX(r.x), x = a46.sobre(f, y(e, 0, 0), l).p;
      c.principal(Ze(O(x, q0, e * d * 0.3), e0(0, 0.35, 1), d, 95e-4, 9));
    }
    let A = a46.sobre(s.clone().lerp(n, 0.3).setX(r.x), y(e, 0, 0), l).p.add(y(e * 0.012, -0.03, 0)), p = a46.em(o, { em: A, anima: mm(0.12, 2.6) });
    p.principal(ct(y(), y(0, -0.07, 0), 6e-3, 6e-3, 4)), p.cristal(xo(y(0, -0.06, 0), bc, 0.115, 0.027, 5));
  });
} }, { op: "pontas", rotulo: "Pontas de ouro", de: "corpo", cor: M8, faz(a46) {
  let e = yA(a46, "LeftOrelha", j).y, t = yA(a46, "LeftOrelha", bc).y, o = e - t;
  a46.casca("principal", (r, n, s) => /Orelha$/.test(s) && r.y > e - o * 0.42, 7e-3), $0((r, n) => {
    let s = n + "Orelha", i = a46.em(s), c = yA(a46, s, j), l = zx(a46, s), A = O(c.clone().lerp(y(l.x, t, l.z), 0.44), j, 0), p = a46.volta(A, j, 8, { serve: new RegExp("^" + s + "$"), folga: 6e-3, R: 0.2 });
    i.segunda(tt(p, A, j, [[-9e-3, -4e-3], [-9e-3, 7e-3], [9e-3, 7e-3], [9e-3, -4e-3]])), i.principal(Bo(O(c, j, -0.02), j, 0.055, 0.011, 4));
  });
} }, { op: "penas", rotulo: "Penas", de: "pano", cor: du, cores: { ...kn, papel: "#e6dcc4", corda: "#d7b46a" }, faz(a46) {
  $0((e, t) => {
    let o = t + "Orelha", r = new RegExp("^" + o + "$"), n = zx(a46, o), s = yA(a46, o, j), i = yA(a46, o, bc), c = a46.sobre(i.clone().lerp(s, 0.3).setX(n.x), y(e, 0, 0), r).p.add(y(e * 8e-3, 0, 0));
    a46.em(o).corda(pt(c, 0.026)), [[0.3, 0.046, 0.03, "principal"], [0.17, 0.028, 0.075, "papel"], [0.22, 0.036, -0.05, "principal"]].forEach(([l, A, p, u], d) => {
      let f = a46.em(o, { em: c.clone().add(y(e * 4e-3 * d, -4e-3, p * 0.4)), anima: mm(l * 0.8, 1.9 + d * 0.3, 0.14) });
      f.corda(ct(y(), y(0, -0.035, p * 0.5), 4e-3, 4e-3, 4)), f[u](u0(y(0, -0.025, p * 0.5), e0(0, 0, 1), e0(0, -1, p * 3), qr(l, A), 8e-3, 2e-3));
    });
  });
} }], coleira: [{ op: "guizo", rotulo: "Coleira de guizo", de: "couro", cor: du, cores: { metal: "#d9a94a", ...kn }, faz(a46) {
  let e = a46.em("Coleira"), t = IE(a46, 0.232, 0.262), o = 18, r = Array.from({ length: o }, (c, l) => t.P(l / o * H0 * 2));
  e.principal(tt(r, t.c, t.v, [[-0.036, -0.014], [-0.036, 0.014], [0.036, 0.014], [0.036, -0.014]]));
  for (let c = 0; c < 9; c++) {
    let l = (c + 0.5) / 9 * H0 * 2;
    e.metal(b0(O(t.P(l), t.N(l), 0.012), t.N(l), [[0, 0], [0.015, 0], [0.01, 0.012], [0, 0.014]], 6));
  }
  let n = t.P(0), s = a46.em("Corrente1", { serve: null });
  e.metal(Ze(O(n, t.N(0), 0.018).add(y(0, -0.02, 0)), q0, 0.022, 75e-4, 8));
  let i = y(a46.cx, 2.075, 0.285);
  s.metal(b0(O(i, j, 0.062), bc, [[0, 0], [0.026, 4e-3], [0.052, 0.032], [0.06, 0.066], [0.054, 0.1], [0.028, 0.124], [0, 0.128]], 10), Ze(O(i, j, 2e-3), j, 0.06, 8e-3, 10), Ze(O(i, j, 0.07), q0, 0.015, 6e-3, 7)), s.preto(u0(O(i, _0, 0.053).add(y(0, -0.028, 0)), q0, j, [[-0.034, -6e-3], [0.034, -6e-3], [0.034, 6e-3], [-0.034, 6e-3]], 0.014, 0), b0(O(i, _0, 0.05).add(y(0, -0.044, -8e-3)), e0(0, -0.5, 1), [[0, 0], [0.011, 0], [0, 8e-3]], 6));
} }, { op: "presas", rotulo: "Colar de presas", de: "osso", cor: v8, cores: { ...kn, corda: "#6d4a37" }, faz(a46) {
  let e = IE(a46, 0.24, 0.27, -0.02), t = 18, o = a46.em("Coleira"), r = Array.from({ length: t }, (i, c) => e.P(c / t * H0 * 2));
  o.corda(Ta(r, 0.0135, { fecha: true, liso: 1 }));
  for (let i = -4; i <= 4; i++) {
    let c = i * 0.27, l = O(e.P(c), e.N(c), 8e-3), A = 0.15 - Math.abs(i) * 0.017;
    o.principal(x4(l, e0(e.N(c).x * 0.32, -1, 0.3 + e.N(c).z * 0.1), A, 0.021 - Math.abs(i) * 14e-4, y(-e.N(c).x * 0.6, 0, -0.5))), o.corda(b0(O(l, j, 4e-3), bc, [[0, 0], [0.02, 0], [0.021, 0.018], [0, 0.02]], 6));
  }
  let n = e.P(0), s = a46.em("Corrente1");
  s.cristal(xo(y(n.x, 2.085, n.z + 0.018), bc, 0.1, 0.022, 5)), s.segunda(b0(y(n.x, 2.1, n.z + 0.018), bc, [[0, 0], [0.024, 0], [0.026, 0.026], [0, 0.028]], 6));
} }, { op: "orbita", rotulo: "Anel do abismo", de: "cristal", cor: R8, faz(a46) {
  let e = IE(a46, 0.3, 0.32), t = 10, o = e.v, r = a46.em("Coleira", { em: e.c, anima: (s, i, c, l) => {
    s.userData.a = (s.userData.a || 0) + (l || 0) * (0.7 + c.furia * 2.4 + c.pesoAcao * 1.2), s.quaternion.setFromAxisAngle(o, s.userData.a);
  } }), n = (s, i = 0) => e.P(s).addScaledVector(e.N(s), i).sub(e.c);
  for (let s = 0; s < t; s++) {
    let i = s / t * H0 * 2, c = e.N(i), l = o.clone().cross(c);
    r.principal(u0(n(i), l, o, s % 2 ? [[-0.032, -0.022], [0.032, -0.022], [0, 0.046]] : [[-0.026, 0], [0, -0.05], [0.026, 0], [0, 0.05]], 0.016, 6e-3));
  }
  r.energia(B0(Be(24, 0, H0 * 2 * 23 / 24, (s) => n(s, -0.014)), 6e-3, { fecha: true, n: 4 }));
} }], dorso: [{ op: "asas", rotulo: "Asas de morcego", de: "membrana", cor: "#5a2f6e", cores: { osso: "#3b3452", ...kn }, faz(a46) {
  $0((e) => {
    let t = a46.sobre(y(a46.cx + e * 0.13, 2.13, -0.2), uu, b8).p.add(y(0, 0, -0.012)), o = (l, A, p) => {
      let u = Math.min(1, p.vel / 6), d = p.pesoAr;
      l.rotation.set(0, e * (0.5 - d * 0.4 + u * 0.25), e * (0.02 + d * 0.3 - u * 0.2 + Math.sin(A * 1.4) * 0.03 + d * Math.sin(A * 13) * 0.18)), GE.copy(l.parent.getWorldQuaternion(gm).invert()).multiply(p.raiz.getWorldQuaternion(gm)), l.quaternion.premultiply(gm.identity().slerp(GE, 0.68));
    }, r = a46.em("Spine2", { em: t, anima: o }), n = y(e * 0.27, 0.27, 0);
    a46.em("Spine2").corpo(b0(O(t, _0, 0.03), e0(e * 0.4, 0.1, -1), [[0, 0], [0.056, 0], [0.042, 0.05], [0, 0.06]], 7)), r.osso(B0([y(), y(e * 0.12, 0.17, 0), n], [0.034, 0.026, 0.024], { n: 6, liso: 2 }), pt(n, 0.032), x4(n, e0(-e * 0.2, 1, 0.1), 0.12, 0.018, y(e * 0.4, 0, 0)));
    let s = [[0.95, 0.26], [0.92, -0.12], [0.68, -0.42], [0.4, -0.52]].map(([l, A]) => y(e * l, A, 0));
    for (let l of s) {
      let A = n.clone().lerp(l, 0.55).add(y(e * 0.03, 0.05, 0));
      r.osso(B0([n, A, l], [0.017, 0.013, 3e-3], { n: 5, liso: 2 }));
    }
    let i = y(e * 0.03, -0.3, 0), c = [...s, i];
    for (let l = 0; l < c.length - 1; l++) {
      let A = c[l], p = c[l + 1], u = l === c.length - 2 ? y(e * 0.02, 0.02, 0) : n;
      r.principal($t((d, f) => {
        let x = A.clone().lerp(p, d), R = n.clone().lerp(u, d).lerp(x, f * (1 - 0.24 * Math.sin(H0 * d)));
        return R.z += 0.03 * Math.sin(H0 * d) * f, R;
      }, 4, 3, 7e-3));
    }
    r.energia(B0([y(e * 0.09, 0.13, -0.034), y(e * 0.19, 0.225, -0.03)], [6e-3, 4e-3], { n: 4 }));
  });
} }, { op: "capa", rotulo: "Capa rasgada", de: "pano", cor: du, cores: { corda: "#d7b46a", segunda: "#5f1a28" }, faz(a46) {
  let e = a46.em("Spine2"), t = /^(Spine|Juba|Neck|Hips)/, o = (l, A) => a46.sobre(y(a46.cx + l, A, -0.02), uu, t).p.z, r = [0.04, -0.22, 0.1, -0.3, 0.02, -0.16, 0.08, -0.26, 0], n = 3, s = 0.29, i = 2.27, c = (l, A) => Math.min(...[-0.05, 0, 0.05].flatMap((p) => [-0.04, 0.04].map((u) => o(l + p, A + u))));
  $0((l) => {
    let A = l * 0.13, p = [0, 1, 2, 3].map((M) => c(A, i - M * s) - 0.022), u = [0, 1, 2].map((M) => M > 1 ? -1.15 : -Math.atan2(p[M + 1] - p[M], s)), d = null;
    for (let M = 0; M < n; M++) {
      let R = 0.15 + M * 0.018, _ = a46.em("Spine2", { em: M ? y(l * 0.016, -s, 0.012) : y(a46.cx + A, i, p[0]), pai: d, anima: Or0(M, u) }), E = 8, g = (m, b) => {
        let h = Math.round(m * E), v = 1 + 0.22 * (M === n - 1 ? 0.4 : 1) * b + r[(h + M * 3 + (l > 0 ? 0 : 4)) % 9] * b * (M === n - 1 ? 1.5 : 0.8), S = (m - 0.5) * -2;
        return y(S * R * (1 + 0.1 * b) + l * 0.016 * b, 0.012 - b * s * v, (h % 2 ? 0.02 : -0.014) * (0.35 + 0.65 * b) + S * S * 0.05);
      };
      d = _, _[M === 1 ? "segunda" : "principal"]($t(g, E, 1, 0.012));
    }
    let f = a46.sobre(y(a46.cx + l * 0.15, 2.17, 0), _0, v4).p, x = a46.sobre(y(a46.cx + l * 0.2, 2.24, 0), e0(0, 0.6, 0.8), /^(Spine|Neck|Left|Right)/).p.add(y(0, 0.016, 0.016));
    e.corda(b0(O(f, _0, 0.012), _0, [[0, 0], [0.036, 0], [0.028, 0.018], [0, 0.024]], 7)), e.principal(B0([O(f, _0, 4e-3), x, y(a46.cx + l * 0.235, 2.33, -0.08), y(a46.cx + l * 0.2, 2.34, Math.min(-0.2, p[0] * 0.75)), y(a46.cx + l * 0.1, 2.31, p[0] - 6e-3), y(a46.cx - l * 0.02, 2.3, p[0] - 0.012)], [0.022, 0.034, 0.045, 0.052, 0.05, 0.046], { n: 6, liso: 2 }));
  });
} }, { op: "lua", rotulo: "Lua cheia", de: "cristal", cor: "#cfd6ee", cores: { segunda: "#8c93b8" }, faz(a46) {
  let e = a46.sobre(y(a46.cx, 2.1, -0.2), uu, b8).p, t = y(a46.cx, 2.42, e.z - 0.17), o = 0.32, r = y(0, 0.42, -0.2), n = a46.em("Spine2", { em: t, anima: EH(e, r) });
  n.principal(b0(y(0, 0, 0.02), uu, [[0, 0], [o * 0.95, 0], [o, 0.018], [o * 0.93, 0.036], [0, 0.044]], 16));
  for (let [c, l, A] of [[-0.12, 0.1, 0.075], [0.11, 0.16, 0.045], [0.05, -0.09, 0.1], [-0.16, -0.12, 0.05], [0.2, -0.02, 0.04], [-0.02, 0.23, 0.035]]) for (let [p, u] of [[-0.022, uu], [0.018, _0]]) n.segunda(b0(y(c, l, p), u, [[0, 0], [A, 0], [A * 0.88, 7e-3], [A * 0.6, 2e-3], [0, 2e-3]], 7));
  let i = a46.em("Spine2", { em: t, anima: EH(e, r, (c, l) => c.rotateZ(-l * 0.2)) });
  i.energia(Ze(y(), _0, o + 0.045, 6e-3, 26));
  for (let c = 0; c < 6; c++) {
    let l = c / 6 * H0 * 2, A = y(Math.cos(l), Math.sin(l), 0);
    i.energia(u0(O(y(), A, o + 0.045), y(-A.y, A.x, 0), A, [[-0.014, 0], [0, -0.03], [0.014, 0], [0, 0.05]], 0.01, 0));
  }
} }, { op: "flechas", rotulo: "Flechas de ca\xE7ador", de: "madeira", cor: "#8a6a48", cores: { metal: "#8d929e", pano: du }, faz(a46) {
  for (let [e, t, o, r, n, s] of [[-0.12, 2.12, -0.35, 0.5, 0.5, 0], [0.1, 2.17, 0.3, 0.72, 0.56, 0.4], [0.02, 1.98, 0.08, 0.2, 0.44, 1], [-0.17, 1.92, -0.6, 0.12, 0.38, 1.7], [0.17, 1.95, 0.55, 0.3, 0.32, 2.3]]) {
    let i = e0(o, r, -1), c = a46.sobre(y(a46.cx + e, t, -0.15), uu, b8).p, l = a46.em("Spine2"), A = n < 0.35;
    if (l.principal(ct(O(c, i, -0.05), O(c, i, n), 0.0105, 0.0105, 6)), l.junta(b0(O(c, i, -4e-3), i, [[0, 0], [0.028, 0], [0.012, 0.016], [0, 0.018]], 5)), A) {
      l.principal(Bo(O(c, i, n), i, 0.035, 0.0105, 3));
      continue;
    }
    let [p, u] = Xt(i);
    for (let d = 0; d < 3; d++) {
      let f = s + d / 3 * H0 * 2, x = y().addScaledVector(p, Math.cos(f)).addScaledVector(u, Math.sin(f));
      l.pano(u0(O(O(c, i, n - 0.135), x, 8e-3), x, i, [[0, 0], [0.042, 0.03], [0.042, 0.13], [0, 0.105]], 6e-3, 0));
    }
    l.metal(b0(O(c, i, n), i, [[0, 0], [0.013, 0], [0.011, 0.016], [0, 0.018]], 6));
  }
} }, { op: "cristais", rotulo: "Espinhos do abismo", de: "cristal", cor: "@energia", cores: { segunda: R8 }, faz(a46) {
  let e = a46.em("Spine2"), t = a46.em("Spine1");
  for (let [o, [r, n, s]] of [[2.36, 0.24, 0.75], [2.24, 0.34, 0.62], [2.1, 0.38, 0.45], [1.96, 0.3, 0.32], [1.82, 0.22, 0.2]].entries()) {
    let i = a46.sobre(y(a46.cx, r, -0.1), uu, b8).p, c = e0(0, s, -1), l = o > 3 ? t : e;
    l.principal(xo(O(i, c, -0.05), c, n, 0.042, 5)), $0((A) => {
      let p = a46.sobre(y(a46.cx + A * 0.085, r - 0.05, -0.1), uu, b8).p, u = e0(A * 0.62, s * 0.9, -1);
      l[o % 2 ? "segunda" : "principal"](xo(O(p, u, -0.04), u, n * 0.6, 0.028, 4));
    });
  }
} }], flanco: [{ op: "caveiras", rotulo: "Ombreiras de caveira", de: "osso", cor: v8, cores: { ...kn, segunda: "@rosto", couro: wx }, faz(a46) {
  $0((e, t) => {
    let o = BE(a46, e, t), r = o.P(0.02, 0), n = a46.naPele(o.S, false, r, e * 0.5);
    n.couro(VE(o, e, 0.03, 0.17, 1.5, 8e-3, 0.016)), n.segunda(VE(o, e, -0.1, 0.09, 1.35, 0.026, 0.022));
    for (let A of [-1.05, 1.05]) n.segunda(b0(o.P(0.03, A, 0.03), y(0, Math.cos(A), Math.sin(A)), [[0, 0], [0.024, 0], [0.018, 0.016], [0, 0.022]], 6));
    let s = e0(e * 0.72, 0.69, 0.12), i = e0(-e * 0.69, 0.72, 0), c = i.addScaledVector(s, -i.dot(s)).normalize(), l = o.P(0.02, 0, 0.05);
    TH(n, l, c.clone().cross(s), c, s, 0.155, "principal"), $0((A) => n.principal(x4(O(l, c, 0.06).add(y(0, 0, A * 0.085)), e0(-e * 0.15, 1, A * 0.75), 0.2, 0.027, y(e * 0.7, 0, 0))));
  });
} }, { op: "espinhos", rotulo: "Ombreiras de espinhos", de: "corpo", cor: M8, cores: { ...kn, segunda: "@pele" }, faz(a46) {
  $0((e, t) => {
    let o = BE(a46, e, t), r = o.P(0.02, 0), n = a46.naPele(o.S, false, r, e * 0.5);
    for (let [i, c, l, A] of [[0.09, 0.2, 1.2, 0.012], [0.02, 0.125, 1.4, 0.026], [-0.1, 0.055, 1.5, 0.042]]) n.principal(VE(o, e, i, c, l, A, 0.02));
    for (let [i, c, l, A] of [[-0.03, -0.95, 0.15, 0.03], [-0.03, -0.32, 0.22, 0.036], [-0.03, 0.32, 0.22, 0.036], [-0.03, 0.95, 0.15, 0.03], [0.09, -0.6, 0.12, 0.026], [0.09, 0, 0.15, 0.03], [0.09, 0.6, 0.12, 0.026]]) {
      let p = e0(e * (i > 0 ? 0.42 : 0.12), Math.cos(c), Math.sin(c)), u = o.P(i, c, i > 0 ? 0.022 : 0.038);
      n.principal(b0(O(u, p, -0.012), p, [[0, 0], [A * 1.35, 0], [A * 1.2, 0.022], [0, 0.026]], 6), x4(u, p, l, A, y(e * 0.5, 0, 0), 5));
    }
    let s = e0(e * 0.2, 1, 0);
    n.cristal(b0(o.P(0.03, 0, 0.034), s, [[0, 0], [0.026, 0], [0.016, 0.02], [0, 0.028]], 4));
  });
} }, { op: "manto", rotulo: "Manto de pelo", cor: "#8c83a0", cores: { segunda: "#665e80", corda: "@rosto" }, faz(a46) {
  $0((e, t) => {
    let o = BE(a46, e, t), r = o.P(0.02, 0), n = a46.naPele(o.S, false, r, e * 0.4);
    for (let [c, l] of [0.1, 0.045, -0.01, -0.065, -0.115].entries()) for (let A = 0, p = 7 + c % 2; A < p; A++) {
      let u = (A / (p - 1) - 0.5) * 3.1, d = y(0, Math.cos(u), Math.sin(u)), f = e0(e, d.y * 0.18 - 0.12, d.z * 0.3), x = 0.86 + Math.abs(Math.sin(A * 2.7 + c * 1.3)) * 0.34;
      n[(A + c) % 2 ? "principal" : "segunda"](Br0(O(o.P(l, u, 0.012 + c * 0.011), f, -0.05), f, d, (0.19 - c * 8e-3) * x, 0.05, A % 2 ? 1 : -1));
    }
    let s = e0(0, 0.45, 0.9), i = o.P(-0.1, 1.1, 0.062);
    n.corda(b0(i, s, [[0, 0], [0.036, 0], [0.028, 0.018], [0, 0.024]], 6));
  });
} }], algemas: [{ op: "grilhoes", rotulo: "Grilh\xF5es partidos", de: "metal", cor: x8, cores: { metal: x8, ...kn }, faz(a46) {
  UE(a46, (e, t, o, r, n) => {
    hu(a46, e, t, q0, o, 0.05, 0.034);
    for (let c of [-0.042, 0.042]) hu(a46, e, O(t, q0, c), q0, o, 0.011, 0.045);
    let s = a46.sobre(t, e0(0, -1, 0.2), o).p.add(y(0, -0.04, 0));
    e.principal(Ze(s, q0, 0.022, 8e-3, 8)), qH(a46, n + "ForeArm", s.clone().add(y(0, -0.012, 0)), n === "Left" ? 5 : 3);
    let i = a46.sobre(t, e0(0, 0.3, 1), o).p.add(y(0, 0.01, 0.036));
    e.cristal(b0(i, e0(0, 0.3, 1), [[0, 0], [0.017, 0], [0, 0.012]], 4));
  });
} }, { op: "faixas", rotulo: "Faixas de luta", de: "pano", cor: "#cfc4ae", cores: { segunda: du }, faz(a46) {
  UE(a46, (e, t, o, r, n) => {
    for (let i = 0; i < 6; i++) {
      let c = r * (0.055 - i * 0.036), l = e0(1, i % 2 ? 0.14 : -0.12, 0.08);
      hu(a46, e, y(t.x + c, t.y, t.z), l, o, 0.021, 8e-3 + i % 2 * 5e-3, i === 5 ? "segunda" : "principal", 10, 4e-3);
    }
    let s = a46.sobre(y(t.x - r * 0.125, t.y, t.z), e0(0, -0.4, -1), o).p;
    e.segunda(pt(s, 0.021));
    for (let [i, c, l] of [[0.24, 0.02, 0], [0.18, -0.018, 1]]) a46.em(n + "ForeArm", { em: s.clone(), anima: mm(i * 0.8, 1.7 + l * 0.4, 0.13) }).segunda(u0(y(0, 0, c * 0.6), e0(0.5, 0, 0.8), e0(0, -1, c * 4), [[-0.013, 0], [0.013, 0], [0.021, i * 0.94], [3e-3, i * 0.8], [-0.02, i]], 8e-3, 1e-3));
  });
} }, { op: "presas", rotulo: "Bra\xE7ais de presas", de: "osso", cor: v8, cores: { ...kn, couro: wx }, faz(a46) {
  UE(a46, (e, t, o, r) => {
    for (let [n, s, i] of [[0.03, 0.12, 0.012], [-0.055, 0.15, 0.013], [-0.14, 0.17, 0.014]]) {
      let c = y(t.x + r * n, t.y, t.z);
      hu(a46, e, c, q0, o, 0.026, i, "couro", 10, 4e-3);
      for (let l of [-0.7, 0, 0.7]) {
        let A = e0(0, Math.cos(l), Math.sin(l)), p = a46.sobre(c, A, o).p;
        e.principal(x4(O(p, A, 0.012), e0(-r * 0.55, A.y, A.z), s * (l ? 0.72 : 1), 0.018, y(-r, 0, 0)));
      }
    }
  });
} }], cinto: [{ op: "trapos", rotulo: "Trapos", de: "pano", cor: "#5a4a58", cores: { corda: "#b7925c", segunda: du }, faz(a46) {
  let e = y(a46.cx, 1.55, 0), t = a46.em("Hips");
  for (let [r, n] of [[1.565, 0.014], [1.535, 0.018]]) t.corda(Ta(a46.volta(y(e.x, r, 0), j, 16, { serve: v4, folga: n }), 0.016, { fecha: true, liso: 1 }));
  for (let [r, [n, s, i, c]] of [[0, 0.085, 0.1, 0.42], [0.72, 0.07, 0.08, 0.32], [-0.72, 0.07, 0.085, 0.36], [1.45, 0.065, 0.075, 0.25], [-1.45, 0.065, 0.075, 0.28]].entries()) {
    let l = y(Math.sin(n), 0, Math.cos(n)), A = a46.sobre(y(e.x, 1.54, 0), l, /^(Hips|Spine|\w+UpLeg)/).p, p = j.clone().cross(l);
    a46.em("Hips", { em: y(A.x, 1.535, A.z).addScaledVector(l, r ? 0.02 : 0.03), anima: Ft(l.z, r * 1.7, l.x) })[r % 2 ? "segunda" : "principal"](u0(y(), p, j, Ir0(s, i, c, r + 1), 0.01, 2e-3));
  }
  let o = a46.sobre(y(e.x + 0.09, 1.55, 0), _0, v4).p.add(y(0, 0, 0.034));
  t.corda(pt(o, 0.028)), $0((r) => a46.em("Hips", { em: o.clone(), anima: Ft(1, r) }).corda(B0([y(), y(r * 0.022, -0.07, 0.012), y(r * 0.03, -0.17, 8e-3)], [0.011, 0.01, 0.013], { n: 5, liso: 2 })));
} }, { op: "ossos", rotulo: "Cinto de ossos", de: "osso", cor: v8, cores: { ...kn, couro: wx }, faz(a46) {
  let e = y(a46.cx, 1.55, 0), t = a46.em("Hips");
  t.couro(tt(a46.volta(e, j, 16, { serve: v4, folga: 0.012 }), e, j, [[-0.03, -0.01], [-0.03, 0.012], [0.03, 0.012], [0.03, -0.01]]));
  let o = a46.sobre(e, _0, v4).p;
  TH(t, o.clone().add(y(0, -5e-3, 0.045)), q0, e0(0, 1, 0.12), e0(0, -0.12, 1), 0.105, "principal");
  for (let [r, [n, s]] of [[0.62, 0.2], [-0.62, 0.17], [1.05, 0.15], [-1.05, 0.2], [1.5, 0.18], [-1.5, 0.14]].entries()) {
    let i = y(Math.sin(n), 0, Math.cos(n)), c = a46.sobre(e, i, /^(Hips|Spine)/).p, l = a46.em("Hips", { em: y(c.x, 1.53, c.z).addScaledVector(i, 0.026), anima: Ft(i.z, r * 1.3, i.x) }), A = 0.014;
    l.couro(ct(y(0, 6e-3, 0), y(0, -0.05, 0), 6e-3, 6e-3, 4)), r % 2 ? l.principal(x4(y(0, -0.045, 0), bc, s * 0.8, 0.02, i.clone().multiplyScalar(-0.3))) : l.principal(ct(y(0, -0.06, 0), y(0, -s, 0), A * 0.8, A * 0.8, 6), pt(y(0.012, -0.058, 0), A * 1.25), pt(y(-0.012, -0.058, 0), A * 1.25), pt(y(0.012, -s, 0), A * 1.25), pt(y(-0.012, -s, 0), A * 1.25));
  }
} }, { op: "correntes", rotulo: "Correntes na cintura", de: "metal", cor: x8, cores: { ...kn, metal: "#b58a3e" }, faz(a46) {
  let e = y(a46.cx, 1.55, 0), t = a46.em("Hips");
  for (let [n, s, i] of [[1.575, 0.02, 0.07], [1.525, 0.026, -0.12]]) {
    let c = a46.volta(y(e.x, n, 0), e0(i, 1, 0), 18, { serve: v4, folga: s });
    t.principal(Mo(c, 0.058, 0.02, 85e-4, { fecha: true, fora: (l) => y(l.x - e.x, 0, l.z).normalize() }));
  }
  let o = a46.sobre(y(e.x + 0.1, 1.53, 0), e0(0.35, 0, 1), v4).p.addScaledVector(e0(0.35, 0, 1), 0.045), r = a46.em("Hips", { em: o, anima: Ft(1, 0.6) });
  r.metal(u0(y(0, -0.095, 4e-3), q0, j, [[-0.046, -0.044], [0.046, -0.044], [0.052, 0.03], [0.034, 0.044], [-0.034, 0.044], [-0.052, 0.03]], 0.034, 8e-3)), r.principal(B0([y(-0.026, -0.052, 4e-3), y(-0.026, -0.012, 4e-3), y(0, 0.01, 4e-3), y(0.026, -0.012, 4e-3), y(0.026, -0.052, 4e-3)], 88e-4, { n: 5, liso: 2 })), r.preto(b0(y(0, -0.086, 0.026), _0, [[0, 0], [0.012, 0], [0.011, 5e-3], [0, 5e-3]], 7), u0(y(0, -0.106, 0.028), q0, j, [[-5e-3, -0.016], [5e-3, -0.016], [4e-3, 0.018], [-4e-3, 0.018]], 6e-3, 0));
  for (let [n, s] of [[-0.8, 5], [-1.15, 3]]) {
    let i = y(Math.sin(n), 0, Math.cos(n)), c = a46.sobre(y(e.x, 1.53, 0), i, /^(Hips|Spine)/).p.addScaledVector(i, 0.034);
    a46.em("Hips", { em: c, anima: Ft(i.z, n, i.x) }).principal(Mo([y(0, 0.01, 0), y(0, -s * 0.056, 0)], 0.056, 0.021, 85e-4, { fora: () => i }));
  }
} }], tornozeleiras: [{ op: "grilhoes", rotulo: "Grilh\xF5es nos p\xE9s", de: "metal", cor: x8, cores: { metal: x8, ...kn }, faz(a46) {
  HE(a46, (e, t, o, r, n, s) => {
    let i = t(0.42);
    hu(a46, e, i, o, r, 0.05, 0.034);
    for (let A of [0.33, 0.51]) hu(a46, e, t(A), o, r, 0.011, 0.045);
    let c = e0(n, 0, 0.25), l = a46.sobre(i, c, r).p.addScaledVector(c, 0.05);
    e.principal(Ze(l, q0, 0.021, 8e-3, 8)), qH(a46, s + "Foot", l.clone().add(y(n * 4e-3, -0.012, 0)), s === "Left" ? 3 : 2);
  });
} }, { op: "faixas", rotulo: "Faixas nas canelas", de: "pano", cor: "#cfc4ae", cores: { segunda: du }, faz(a46) {
  HE(a46, (e, t, o, r, n, s) => {
    for (let l = 0; l < 7; l++) hu(a46, e, t(0.17 + l * 0.085), e0(o.x + (l % 2 ? 0.1 : -0.1), o.y, o.z + (l % 2 ? 0.1 : -0.06)), r, 0.024, 8e-3 + l % 2 * 5e-3, l === 0 ? "segunda" : "principal", 10, 4e-3);
    let i = e0(n, 0, -0.6), c = a46.sobre(t(0.17), i, r).p;
    e.segunda(pt(c, 0.02));
    for (let [l, A] of [[0.17, 0], [0.13, 1]]) a46.em(s + "Foot", { em: c.clone().addScaledVector(i, 8e-3 + A * 0.012), anima: mm(l * 0.8, 1.9 + A * 0.4, 0.14) }).segunda(u0(y(), e0(0.6, 0, 0.8), bc, [[-0.012, 0], [0.012, 0], [0.019, l * 0.94], [2e-3, l * 0.8], [-0.018, l]], 8e-3, 1e-3));
  });
} }, { op: "esporoes", rotulo: "Espor\xF5es de osso", de: "osso", cor: v8, cores: { couro: wx, ...kn }, faz(a46) {
  HE(a46, (e, t, o, r) => {
    for (let [n, s] of [[0.24, 0.17], [0.5, 0.13]]) {
      let i = t(n);
      hu(a46, e, i, o, r, 0.026, 0.013, "couro", 10, 4e-3);
      for (let c of [-0.75, 0, 0.75]) {
        let l = e0(Math.sin(c), 0.1, -Math.cos(c)), A = a46.sobre(i, l, r).p;
        e.principal(x4(O(A, l, 0.01), e0(l.x * 0.9, 0.55, l.z), s * (c ? 0.7 : 1), 0.02, j));
      }
    }
  });
} }], cauda: [{ op: "aneis", rotulo: "Argolas na cauda", de: "corpo", cor: M8, cores: kn, faz(a46) {
  Dx(a46, (e, t, o) => {
    for (let [r, n] of [[2, 0.5], [3, 0.35], [4, 0.2]]) {
      let s = e(r, n), i = t(r), c = a46.em("Cauda" + r), l = o(s, i, 12, 8e-3).map((A) => A.lerp(s, 0.05));
      c.principal(tt(l, s, i, [[-0.024, -0.02], [-0.024, 0.012], [0, 0.02], [0.024, 0.012], [0.024, -0.02]]));
      for (let A of [0, 3, 6, 9]) c.cristal(b0(O(l[A], l[A].clone().sub(s).normalize(), 0.014), l[A].clone().sub(s).normalize(), [[0, 0], [0.015, 0], [0, 0.016]], 4));
    }
  });
} }, { op: "foice", rotulo: "L\xE2mina na cauda", de: "metal", cor: "#a7a3bd", cores: { ...kn, segunda: "@rosto" }, faz(a46) {
  Dx(a46, (e, t, o) => {
    let r = t(5), n = e(5, 0.45), s = a46.em("Cauda5"), i = yA(a46, "Cauda5", r), c = o(n, r, 10, 0.01), l = j.clone().addScaledVector(q0, 1.3).addScaledVector(r, -j.dot(r) - 1.3 * q0.dot(r)).normalize();
    s.segunda(tt(c, n, r, [[-0.03, -0.02], [-0.03, 0.014], [0.03, 0.02], [0.03, -0.02]]));
    let A = O(i, r, -0.07);
    s.segunda(b0(O(A, r, -0.03), r, [[0, 0], [0.05, 0], [0.034, 0.07], [0, 0.08]], 6));
    let p = Be(9, 0, 1, (d) => [0.03 + 0.1 * Math.sin(d * 1.5) - d * d * 0.2, d * 0.44]), u = Be(9, 1, 0, (d) => [-0.045 + 0.03 * Math.sin(d * 2) - d * d * 0.17, d * 0.43]);
    s.principal(u0(A, l, r, [...p, ...u], 0.016, 6e-3)), s.energia(u0(O(A, r.clone().cross(l), 0), l, r, [[0, 0.07], [0.012, 0.08], [0.014, 0.2], [0, 0.25], [-6e-3, 0.2]], 0.032, 0));
  });
} }, { op: "chama", rotulo: "Cauda em chamas", de: "cristal", cor: R8, cores: { segunda: "@energia" }, faz(a46) {
  Dx(a46, (e, t) => {
    [[4, 0.35, 0.8], [4, 0.75, 1], [5, 0.2, 1.1], [5, 0.55, 1.25], [5, 0.9, 1.3]].forEach(([s, i, c], l) => {
      let A = t(s), [p, u] = Xt(A);
      for (let d = 0; d < 4; d++) {
        let f = d / 4 * H0 * 2 + l * 0.8, x = y().addScaledVector(p, Math.cos(f)).addScaledVector(u, Math.sin(f)), M = O(e(s, i), x, 0.055), R = 0.13 * c * (d % 2 ? 1 : 0.72), _ = O(A, x, 0.5).normalize();
        a46.em("Cauda" + s, { em: M, anima: OE(l + d * 1.3) })[(d + l) % 3 ? "principal" : "segunda"](b0(O(y(), _, -0.03), _, [[0, 0], [R * 0.22, R * 0.2], [R * 0.24, R * 0.45], [R * 0.1, R * 0.95], [0, R * 1.45]], 5));
      }
    });
    let r = t(5), n = yA(a46, "Cauda5", r);
    a46.em("Cauda5", { em: O(n, r, -0.06), anima: OE(9) }).principal(b0(y(), r, [[0, 0], [0.045, 0.05], [0.04, 0.11], [0.016, 0.2], [0, 0.29]], 5));
  });
} }, { op: "laco", rotulo: "La\xE7o", de: "pano", cor: du, cores: { metal: "#d9a94a", ...kn }, faz(a46) {
  Dx(a46, (e, t, o) => {
    let r = e(1, 0.72), n = t(1), s = a46.em("Cauda1"), i = o(r, n, 12, 6e-3).map((p) => p.lerp(r, 0.12));
    s.principal(tt(i, r, n, [[-0.03, -0.02], [-0.03, 0.012], [0.03, 0.012], [0.03, -0.02]]));
    let c = j.clone().addScaledVector(n, -j.dot(n)).normalize(), l = c.clone().cross(n), A = a46.sobre(r, c, /^Cauda/, 0.4).p.addScaledVector(c, 0.03);
    $0((p) => {
      let u = (d, f, x) => O(O(O(A, l, p * d), c, f), n, x);
      s.principal(B0([u(0, 0.012, 0), u(0.075, 0.095, 0.012), u(0.175, 0.105, 0.014), u(0.2, 0.045, 4e-3), u(0.12, -2e-3, -0.012), u(0.02, 0, 0)], [0.02, 0.05, 0.056, 0.052, 0.046, 0.02], { n: 6, liso: 2, achata: 0.32 })), a46.em("Cauda1", { em: O(A, l, p * 0.012), anima: mm(0.18, 1.9, 0.14) }).principal(u0(y(), e0(1, 0, 0.3), bc, [[-0.018, 0], [0.018, 0], [0.032, 0.2], [p * 4e-3, 0.165], [-0.03, 0.2]], 0.01, 2e-3));
    }), s.metal(b0(O(A, c, 8e-3), c, [[0, 0], [0.03, 0], [0.034, 0.02], [0.018, 0.036], [0, 0.038]], 8));
  });
} }] };
function UE(a46, e) {
  $0((t, o) => {
    let r = a46.r[o + "Hand"];
    e(a46.em(o + "ForeArm"), y(r.x - t * 0.085, r.y, r.z), new RegExp(`^${o}(ForeArm|Hand)$`), t, o);
  });
}
function HE(a46, e) {
  $0((t, o) => {
    let r = a46.r[o + "ToeBase"], n = a46.r[o + "Foot"], s = y(r.x, 0.1, (r.z + n.z) / 2 - 0.02), i = y(n.x, n.y, n.z).sub(s), c = new RegExp(`^${o}(Foot|Leg)$`);
    e(a46.em(o + "Foot"), (l) => O(s, i, l), i.clone().normalize(), c, t, o);
  });
}
function Dx(a46, e) {
  let t = [1, 2, 3, 4, 5].map((r) => zx(a46, "Cauda" + r)), o = (r) => t[Math.min(4, r)].clone().sub(t[Math.min(4, r) - 1]).normalize();
  e((r, n) => {
    let s = t[Math.min(4, r)].distanceTo(t[Math.min(4, r) - 1]);
    return O(t[r - 1], o(r), (n - 0.5) * s);
  }, o, (r, n, s, i) => a46.volta(r, n, s, { serve: /^Cauda/, folga: i, R: 0.32 }));
}
var a1 = /^(Spine|Hips|Neck)/, Px = y(0, 0, -1), S8 = /^Head$/, y8 = "#3a2c26", R4 = "#a98146", WE = "#5b616c", CH = "#28467e", L8 = (a46, e, t, o = 0.014, r = "segunda") => a46[r](b0(e, t, [[0, 0], [o, 0], [o * 0.7, o * 0.7], [0, o * 0.85]], 6)), tl = (a46, e) => [[-0.1 * e, 0], [0.62 * e, 0.5 * a46], [0.1 * e, 0.46 * a46], [0.5 * e, a46], [-0.62 * e, 0.42 * a46], [-0.06 * e, 0.47 * a46]], Vr0 = (a46) => a46.map(([e, t]) => [-e, t]).reverse(), Ur0 = (a46, e) => a46.map(([t, o]) => [t, o - e]), Hr0 = (a46, e, t, o, r, n, s, i = 0.03) => {
  a46.segunda(u0(e, t, o, Ur0(tl(r, n), 0), i, 0.01)), a46.energia(u0(O(O(e, o, r * 0.09), s, i * 0.5 + 4e-3), t, o, tl(r * 0.8, n * 0.62), 8e-3, 2e-3));
}, DH = (a46, e, t, o, r, n = 1) => {
  let s = e.clone().cross(t).normalize();
  return u0(a46, s, e, [[-r, 0], [r, 0], [r * 1.1, o * 0.42], [r * 0.5, o * 0.74], [r * 0.2 * n, o], [-r * 0.5, o * 0.66], [-r * 1.05, o * 0.4]], 0.024, 7e-3);
}, Gr0 = (a46) => {
  let [e, t] = Xt(a46);
  return [e, t];
}, NE = (a46, e = "Left", t = 1) => {
  let o = a46.r[e + "Arm"], r = new RegExp(`Spine2|${e}(Arm|Shoulder)`);
  return { o, S: r, P: (n, s, i = 0) => {
    let c = y(o.x + t * n, o.y, o.z), l = y(0, Math.cos(s), Math.sin(s));
    return O(c, l, Math.max(0.06, a46.sobre(c, l, r, 0.45).p.sub(c).dot(l)) + i);
  }, N: (n, s = 0.35) => e0(t * s, Math.cos(n), Math.sin(n)) };
}, Fx = (a46, e, t, o, r, n, s, i = 0.024, c = 6) => {
  let l = Be(c + 1, -r, r, (p) => p * e);
  return { g: $t((p, u) => {
    let d = Math.min(c, Math.round(p * c));
    return a46.P(t + (o - t) * u, l[d], n + (s - n) * u - (d === 0 || d === c ? 0.012 : 0));
  }, c, 2, i), beira: l.map((p) => a46.P(o, p, s + 4e-3)) };
}, zH = { crina: [{ op: "coriscos", rotulo: "Crista de coriscos", de: "corpo", cor: "@rosto", faz(a46) {
  let e = a46.m.cab, t = a46.em("Head");
  t.junta(B0(Be(9, 1.05, -1.5, (o) => {
    let r = e0(0, Math.cos(o), Math.sin(o));
    return O(a46.sobre(y(e.x, e.y - 0.16, e.c), r, S8).p, r, 4e-3);
  }), 0.018, { n: 5 }));
  for (let [o, r, n] of [[0.86, 0.17, 0.05], [0.44, 0.25, 0.066], [0, 0.32, 0.078], [-0.46, 0.29, 0.074], [-0.92, 0.22, 0.062], [-1.36, 0.15, 0.05]]) {
    let s = e0(0, Math.cos(o), Math.sin(o)), i = a46.sobre(y(e.x, e.y - 0.16, e.c), s, S8).p, c = e0(0, Math.cos(o - 0.42), Math.sin(o - 0.42)), l = c.clone().cross(q0).normalize();
    Hr0(t, O(i, s, -0.012), l, c, r, n, q0, 0.03), t.energia(u0(O(O(O(i, s, -0.012), c, r * 0.09), q0, -0.019), l, c, tl(r * 0.8, n * 0.62), 8e-3, 2e-3));
  }
} }, { op: "touro", rotulo: "Chifres de touro", de: "osso", cor: "#cfc3a2", cores: { segunda: WE }, faz(a46) {
  let e = a46.m.cab, t = a46.em("Head");
  $0((o) => {
    let r = a46.sobre(y(e.x + o * 0.03, e.y - 0.12, e.c), e0(o, 0.34, 0), S8).p, n = [y(-o * 0.02, 0, 0), y(o * 0.12, 0.012, 0), y(o * 0.225, 0.07, 0.03), y(o * 0.26, 0.18, 0.085), y(o * 0.215, 0.285, 0.14)].map((s) => s.add(r));
    t.principal(B0(n, [0.06, 0.056, 0.044, 0.028, 2e-3], { n: 6, liso: 3 })), t.segunda(b0(O(n[0], e0(o, 0.05, 0), 0), e0(o, 0.08, 0), [[0.03, 0], [0.074, 4e-3], [0.078, 0.04], [0.064, 0.056], [0.03, 0.056]], 8), Ze(n[2].clone().lerp(n[1], 0.45), n[2].clone().sub(n[1]), 0.05, 0.012, 8));
  });
} }, { op: "rabo", rotulo: "Rabo de guerra", de: "pano", cor: CH, cores: { segunda: R4 }, faz(a46) {
  let e = a46.m.cab, t = a46.sobre(y(e.x, e.y - 0.05, e.c - 0.05), e0(0, 1, -0.45), S8).p, o = e0(0, 0.8, -0.6);
  a46.em("Head").segunda(b0(O(t, o, -0.02), o, [[0, 0], [0.056, 0], [0.044, 0.035], [0.05, 0.062], [0.036, 0.09], [0, 0.09]], 8));
  let n = O(t, o, 0.06), s = 0.12, i = 6, c = null;
  for (let l = 0; l < i; l++) {
    let A = a46.em("Head", { em: l ? y(0, 0, -s) : n, pai: c, anima: (f, x, M) => {
      let R = Math.min(1, M.vel / 6);
      f.rotation.set((l ? -0.36 + R * 0.24 : 0.62 - R * 0.3) + Math.sin(x * (2.1 + R * 5) - l * 0.65) * (0.05 + R * 0.07), Math.sin(x * 1.5 - l * 0.55) * 0.08, 0);
    } }), p = [0.026, 0.05, 0.056, 0.052, 0.044, 0.03][l], u = [0.05, 0.056, 0.052, 0.044, 0.03, 0.01][l], d = l === i - 1;
    c = A;
    for (let f = 0; f < 6; f++) {
      let x = f / 6 * H0 * 2, M = Math.cos(x), R = Math.sin(x);
      A.principal(B0([y(M * p, R * p, 0.012), y(M * (p + u) * 0.52, R * (p + u) * 0.52, -s * 0.52), y(M * u, R * u, -(d ? s * (1 + f % 3 * 0.2) : s * 1.05))], [p * 0.5 + 6e-3, 0.024, d ? 1e-3 : u * 0.5 + 4e-3], { n: 4 }));
    }
    l === 2 && A.segunda(Ze(y(0, 0, -0.02), _0, 0.062, 0.014, 8));
  }
} }, { op: "coroa", rotulo: "Coroa de ferro", de: "metal", cor: WE, faz(a46) {
  let e = a46.m.cab, t = a46.em("Head"), o = y(e.x, e.y - 0.085, e.c), r = 10, n = a46.volta(o, e0(0, 1, -0.12), r, { serve: S8, folga: 0.016, giro: 0.5 }), s = e0(0, 1, -0.12);
  t.principal(tt(n, o, s, [[-0.034, -0.012], [-0.034, 0.016], [0.03, 0.022], [0.03, -0.012]])), n.forEach((i, c) => {
    let l = i.clone().sub(o).addScaledVector(s, -i.clone().sub(o).dot(s)).normalize(), A = s.clone().cross(l).normalize(), p = c % 2 ? 0.12 : 0.2, u = e0(l.x * 0.34, 1, l.z * 0.34);
    t.principal(u0(O(i, l, 6e-3), A, u, [[-0.034, -0.02], [0.034, -0.02], [0.02, p * 0.5], [0, p], [-0.02, p * 0.5]], 0.02, 6e-3)), c % 2 ? L8(t, O(i, l, 0.02), l, 0.012) : t.energia(u0(O(O(i, l, 0.024), s, 0), A, s, Dt(0.017, 4), 0.012, 2e-3));
  });
} }], ombreira: [{ op: "bobina", rotulo: "Bobina de raio", cores: { metal: "#b5743c" }, faz(a46) {
  let e = NE(a46), t = a46.naPele(e.S, false, e.P(0.02, 0), 0.7), o = Fx(e, 1, -0.09, 0.2, 1.3, 0.022, 0.034), r = Fx(e, 1, -0.12, 0.1, 1.1, 0.052, 0.058), n = e.P(0.01, 0, 0.05), s = e0(0.42, 1, 0);
  t.principal(o.g), t.segunda(r.g), t.junta(B0(o.beira, 0.013, { n: 4 }), B0(r.beira, 0.011, { n: 4 })), t.segunda(b0(O(n, s, -0.02), s, [[0, 0], [0.09, 0], [0.084, 0.035], [0.05, 0.05], [0, 0.05]], 8)), t.junta(ct(n, O(n, s, 0.25), 0.034, 0.03, 7));
  for (let c = 0; c < 6; c++) t.metal(Ze(O(n, s, 0.055 + c * 0.026), s, 0.05 - c * 26e-4, 0.0115, 9));
  t.segunda(b0(O(n, s, 0.215), s, [[0, 0], [0.05, 0], [0.058, 0.014], [0.05, 0.028], [0, 0.03]], 8));
  let i = O(n, s, 0.305);
  t.energia(b0(O(i, s, -0.052), s, [[0, 0], [0.042, 0.026], [0.056, 0.052], [0.042, 0.078], [0, 0.108]], 6));
  for (let c of [0, 2.1, 4.2]) {
    let [l, A] = Gr0(s), p = y().addScaledVector(l, Math.cos(c)).addScaledVector(A, Math.sin(c));
    t.segunda(B0([O(O(n, s, 0.22), p, 0.045), O(O(n, s, 0.3), p, 0.085), O(O(n, s, 0.36), p, 0.05)], [0.012, 0.011, 3e-3], { n: 4 }));
  }
} }, { op: "laminas", rotulo: "Ombreira de l\xE2minas", faz(a46) {
  let e = NE(a46), t = a46.naPele(e.S, false, e.P(0.02, 0), 0.7);
  for (let [o, r, n, s] of [[0.08, 0.27, 0.016, "segunda"], [-0.02, 0.18, 0.046, "principal"], [-0.12, 0.08, 0.076, "segunda"]]) {
    let i = Fx(e, 1, o, r, 1.35, n, n + 0.022);
    t[s](i.g), t.junta(B0(i.beira, 95e-4, { n: 4 }));
  }
  for (let [o, r] of [[-0.85, 0.17], [-0.43, 0.25], [0, 0.31], [0.43, 0.25], [0.85, 0.17]]) {
    let n = e.P(-0.04, o, 0.084), s = e0(0.6, Math.cos(o), Math.sin(o));
    t.principal(b0(n, s, [[0, 0], [0.042, 0], [0.026, r * 0.45], [0, r]], 4));
  }
  t.energia(u0(e.P(0.09, 0.42, 0.07), e0(0, -Math.sin(0.42), Math.cos(0.42)), e0(1, -0.3, 0), tl(0.15, 0.07), 0.012, 2e-3));
} }, { op: "pele", rotulo: "Pele de lobo", cor: "#565b69", cores: { osso: "#cfc3a2", couro: y8 }, faz(a46) {
  let e = NE(a46), t = xa(4), o = a46.naPele(e.S, false, e.P(0.02, 0), 0.7);
  o.junta(Fx(e, 1, -0.1, 0.24, 1.35, 0.014, 0.02).g);
  for (let r = 0; r < 5; r++) for (let n = 0; n < 9; n++) {
    let s = -1.4 + (n + r % 2 * 0.5) / 8 * 2.8, i = 0.18 - r * 0.07, c = e.P(i, s, 0.026 + r * 0.01), l = e.N(s, 0.1), A = e0(0.95, -0.12 * Math.cos(s), Math.sin(s) * 0.35).addScaledVector(l, 0.12);
    o[(n + r) % 3 ? "principal" : "segunda"](DH(c, A.normalize(), l, 0.17 + t() * 0.06, 0.05, t() < 0.5 ? 1 : -1));
  }
  for (let [r, n] of [[0.95, 0.09], [0.72, 0.11], [0.5, 0.09]]) o.osso(B0([e.P(-0.05, r, 0.07), e.P(-0.02, r + 0.12, 0.12), e.P(0.03, r + 0.3, 0.08 + n * 0.3)], [0.024, 0.017, 1e-3], { n: 5, liso: 2 }));
} }], capa: [{ op: "tambores", rotulo: "Tambores do trov\xE3o", de: "madeira", cor: "#5a3b2c", cores: { osso: "#d9cfb4", metal: R4 }, faz(a46) {
  let e = a46.sobre(y(a46.cx, 2.16, -0.2), Px, a1).p, t = y(a46.cx, 2.3, e.z - 0.16), o = a46.em("Spine2"), r = 0.62;
  o.segunda(u0(y(a46.cx, 2.16, e.z - 0.02), q0, j, Dt(0.12, 6), 0.05, 0.012)), o.metal(ct(y(a46.cx, 2.16, e.z - 0.03), y(a46.cx, 2.2, t.z), 0.03, 0.026, 6), ct(y(a46.cx, 2.2, t.z), y(a46.cx, t.y + r, t.z), 0.016, 0.013, 5), ct(y(a46.cx, 2.2, t.z), O(t, e0(0.87, -0.2, 0), r), 0.014, 0.011, 5), ct(y(a46.cx, 2.2, t.z), O(t, e0(-0.87, -0.2, 0), r), 0.014, 0.011, 5));
  let n = Be(27, -0.62, H0 + 0.62, (s) => y(t.x + Math.cos(s) * r, t.y + Math.sin(s) * r, t.z));
  o.metal(B0(n, 0.019, { n: 5 })), Be(7, -0.52, H0 + 0.52, (s) => s).forEach((s, i) => {
    let c = y(t.x + Math.cos(s) * r, t.y + Math.sin(s) * r, t.z), l = a46.em("Spine2", { em: c, anima: (A, p, u) => {
      let d = Math.max(0, Math.sin(p * (3 + u.pressao * 3) - i * 0.9)) ** 8;
      A.scale.set(1 + d * 0.05, 1 + d * 0.05, 1 + d * 0.16);
    } });
    l.principal(b0(y(0, 0, -0.07), _0, [[0, 0], [0.076, 0], [0.098, 0.035], [0.102, 0.07], [0.098, 0.105], [0.076, 0.14], [0, 0.14]], 10)), l.osso(b0(y(0, 0, 0.066), _0, [[0, 0], [0.076, 0], [0.07, 8e-3], [0, 0.01]], 10), b0(y(0, 0, -0.066), Px, [[0, 0], [0.076, 0], [0, 8e-3]], 10)), l.metal(Ze(y(0, 0, 0.05), _0, 0.09, 0.011, 10), Ze(y(0, 0, -0.05), _0, 0.09, 0.011, 10)), l.energia(u0(y(0, -0.052, 0.08), q0, j, tl(0.104, 0.05), 6e-3, 1e-3));
  });
} }, { op: "martelo", rotulo: "Martelo do trov\xE3o", cores: { couro: y8, metal: R4 }, faz(a46) {
  let e = a46.em("Spine2"), t = a46.sobre(y(a46.cx, 2.12, -0.2), Px, a1).p, o = e0(-0.5, 1, 0), r = y(a46.cx + 0.02, 2.1, t.z - 0.11), n = O(r, o, -0.62), s = O(r, o, 0.5), i = o.clone().cross(_0).normalize(), c = _0.clone();
  e.couro(ct(n, s, 0.027, 0.027, 7)), e.metal(...[-0.52, -0.44, -0.36, -0.28].map((l) => Ze(O(r, o, l), o, 0.029, 75e-4, 7)), b0(n, o.clone().negate(), [[0, 0], [0.036, 0], [0.044, 0.026], [0.02, 0.05], [0, 0.05]], 7)), e.principal(u0(s, i, o, [[-0.23, -0.11], [-0.18, -0.13], [0.18, -0.13], [0.23, -0.11], [0.23, 0.11], [0.18, 0.13], [-0.18, 0.13], [-0.23, 0.11]], 0.17, 0.02)), e.segunda(u0(s, i, o, [[-0.07, -0.15], [0.07, -0.15], [0.07, 0.15], [-0.07, 0.15]], 0.215, 0.01));
  for (let l of [1, -1]) e.segunda(u0(O(s, i, l * 0.215), c, o, [[-0.11, -0.13], [0.11, -0.13], [0.11, 0.13], [-0.11, 0.13]], 0.05, 0.012));
  for (let l of [1, -1]) e.energia(u0(O(O(s, _0, l * 0.112), o, -0.1), i, o, l > 0 ? tl(0.2, 0.085) : Vr0(tl(0.2, 0.085)), 0.01, 2e-3));
  e.metal(b0(O(s, o, 0.15), o, [[0, 0], [0.05, 0], [0.036, 0.04], [0, 0.09]], 4)), e.couro(tt(a46.volta(y(a46.cx, 2.1, 0), e0(0.75, 1, 0), 16, { serve: /^Spine/, folga: 0.012 }), y(a46.cx, 2.1, 0), e0(0.75, 1, 0), [[-0.026, 0], [-0.026, 0.014], [0.026, 0.014], [0.026, 0]]));
} }, { op: "condutores", rotulo: "Condutores duplos", cores: { metal: "#b5743c" }, faz(a46) {
  let e = a46.em("Spine2"), t = a46.sobre(y(a46.cx, 2.1, -0.2), Px, a1).p, o = t.z - 0.05;
  e.principal(u0(y(a46.cx, 2.1, o + 0.02), q0, j, [[-0.19, -0.2], [0.19, -0.2], [0.24, 0.02], [0.17, 0.2], [-0.17, 0.2], [-0.24, 0.02]], 0.09, 0.016)), e.energia(u0(y(a46.cx, 2, o - 0.034), q0.clone().negate(), j, tl(0.22, 0.11), 0.01, 2e-3)), $0((r) => {
    let n = y(a46.cx + r * 0.15, 2.2, o - 0.05), s = e0(r * 0.34, 1, -0.22);
    e.segunda(b0(O(n, s, -0.06), s, [[0, 0], [0.066, 0], [0.066, 0.06], [0.044, 0.085], [0, 0.085]], 8)), e.junta(ct(n, O(n, s, 0.44), 0.026, 0.02, 6));
    for (let i = 0; i < 8; i++) e.metal(Ze(O(n, s, 0.06 + i * 0.036), s, 0.046 - i * 22e-4, 0.0115, 8));
    e.segunda(b0(O(n, s, 0.36), s, [[0, 0], [0.044, 0], [0.05, 0.014], [0.034, 0.03], [0, 0.03]], 8)), a46.em("Spine2", { em: O(n, s, 0.46), anima: (i, c, l) => {
      i.rotation.y = r * c * (1.4 + l.pressao * 2), i.scale.setScalar(1 + 0.07 * Math.sin(c * 8 + r) + l.pressao * 0.08);
    } }).energia(b0(y(0, -0.055, 0), j, [[0, 0], [0.034, 0.024], [0.05, 0.055], [0.034, 0.086], [0, 0.11]], 6));
  });
} }, { op: "peles", rotulo: "Manto de peles", cor: "#565b69", cores: { segunda: "#3d414d", metal: R4, couro: y8 }, faz(a46) {
  let e = a46.em("Spine2"), t = xa(9), o = /Spine2|Neck|Shoulder/;
  for (let s = 0; s < 4; s++) {
    let i = 13 + s * 2;
    for (let c = 0; c < i; c++) {
      let l = -2.3 + (c + s % 2 * 0.5) / (i - 1) * 4.6, A = y(Math.sin(l), 0, -Math.cos(l)), p = 0.17 + s * 0.045, u = y(a46.cx + A.x * p * 1.2, 0, -0.03 + A.z * p), d = a46.sobre(y(u.x, 2.2, u.z), j, o, 0.5).p.y, f = y(u.x, Math.min(2.42, d) + 0.03 - s * 4e-3, u.z), x = e0(A.x, -0.75 - s * 0.35, A.z), M = e0(A.x * 0.6, 1, A.z * 0.6);
      e[(c * 2 + s) % 3 ? "principal" : "segunda"](DH(f, x, M, 0.135 + t() * 0.05, 0.043, t() < 0.5 ? 1 : -1));
    }
  }
  $0((s) => {
    let i = a46.sobre(y(a46.cx + s * 0.2, 2.16, 0.1), _0, /Spine/).p;
    e.metal(b0(O(i, _0, 4e-3), _0, [[0, 0], [0.044, 0], [0.036, 0.018], [0.014, 0.026], [0, 0.026]], 6)), e.energia(u0(O(i, _0, 0.032), q0, j, Dt(0.013, 4), 0.01, 1e-3));
  });
  let r = a46.sobre(y(a46.cx + 0.2, 2.16, 0.1), _0, /Spine/).p, n = a46.sobre(y(a46.cx - 0.2, 2.16, 0.1), _0, /Spine/).p;
  e.metal(...Ca(O(r, _0, 0.03), O(n, _0, 0.03), 11, 0.015, 62e-4, 0.05));
} }], cinturao: [{ op: "campeao", rotulo: "Cintur\xE3o de campe\xE3o", de: "metal", cor: R4, cores: { couro: y8 }, faz(a46) {
  let e = a46.em("Hips"), t = 1.56, o = y(a46.cx, t, 0.01), r = a46.volta(o, j, 16, { serve: a1, folga: 0.01 });
  e.couro(tt(r, o, j, [[-0.056, -6e-3], [-0.056, 0.016], [0.056, 0.016], [0.056, -6e-3]]));
  let n = a46.sobre(y(a46.cx, t, 0.2), _0, a1).p.add(y(0, 0, 0.03));
  e.principal(u0(n, q0, j, [[-0.17, -0.04], [-0.09, -0.115], [0.09, -0.115], [0.17, -0.04], [0.17, 0.05], [0.09, 0.115], [-0.09, 0.115], [-0.17, 0.05]], 0.04, 0.014)), e.segunda(u0(O(n, _0, 0.02), q0, j, Dt(0.094, 8), 0.026, 8e-3)), e.energia(u0(O(n, _0, 0.042).add(y(0, -0.068, 0)), q0, j, tl(0.136, 0.066), 0.012, 2e-3)), $0((s) => L8(e, y(n.x + s * 0.134, n.y, n.z + 0.03), _0, 0.017)), r.forEach((s, i) => {
    let c = y(s.x - a46.cx, 0, s.z).normalize();
    c.z > 0.6 || c.z < -0.45 || i % 2 || (e.principal(u0(O(s, c, 0.026), j.clone().cross(c), j, Dt(0.05, 6), 0.022, 8e-3)), L8(e, O(s, c, 0.042), c, 0.014));
  });
} }, { op: "correntes", rotulo: "Correntes na cintura", de: "metal", cor: WE, cores: { metal: R4 }, faz(a46) {
  let e = a46.em("Hips");
  for (let [o, r, n] of [[1.585, 0.024, 0.08], [1.53, 0.03, -0.1]]) {
    let s = e0(n, 1, 0), i = a46.volta(y(a46.cx, o, 0), s, 20, { serve: a1, folga: (c) => c.z < -0.3 ? 6e-3 : r });
    i.forEach((c, l) => e.principal(...Ca(c, i[(l + 1) % i.length], 1, 0.013, 85e-4)));
  }
  let t = a46.sobre(y(a46.cx, 1.55, 0.2), _0, a1).p.add(y(0, 0, 0.045));
  e.metal(u0(t, q0, j, Dt(0.07, 6), 0.034, 0.01)), e.energia(u0(t.clone().add(y(0, -0.042, 0.022)), q0, j, tl(0.084, 0.042), 0.01, 2e-3));
  for (let [o, r] of [[0.95, 5], [-0.95, 4], [1.5, 3]]) {
    let n = y(Math.sin(o), 0, Math.cos(o)), s = a46.sobre(y(a46.cx, 1.54, 0), n, a1).p.addScaledVector(n, 0.04);
    a46.em("Hips", { em: s, anima: Ft(n.z, o, n.x) }).principal(...Ca(y(0, 0.01, 0), y(0, -r * 0.058, 0), r, 0.013, 85e-4));
  }
} }], tabardo: [{ op: "faixa", rotulo: "Faixa de lutador", cor: CH, de: "pano", cores: { segunda: R4 }, faz(a46) {
  let e = y(a46.cx, 1.47, 0.01), t = a46.em("Hips"), o = a46.volta(e, j, 16, { serve: a1, folga: 0.014 });
  t.principal(tt(o, e, j, [[-0.05, 0], [-0.044, 0.02], [0, 0.026], [0.044, 0.02], [0.05, 0]]));
  let r = e0(0.45, 0, 1), n = a46.sobre(y(a46.cx, 1.47, 0), r, a1).p.addScaledVector(r, 0.045);
  t.principal(b0(O(n, r, -0.02), r, [[0, 0], [0.05, 4e-3], [0.056, 0.028], [0.034, 0.05], [0, 0.054]], 7));
  for (let [s, i, c, l] of [[-0.024, 0.46, 0.05, 1], [0.036, 0.36, 0.046, -1]]) {
    let A = null, p = 4, u = i / p;
    for (let d = 0; d < p; d++) {
      let f = a46.em("Hips", { em: d ? y(0, -u, 0) : n.clone().add(y(s, -0.02, 8e-3)), pai: A, anima: d ? (_, E, g) => {
        let m = Math.min(1, g.vel / 6);
        _.rotation.set(Math.sin(E * (1.8 + m * 5) - d * 0.8) * (0.05 + m * 0.12), 0, l * 0.03);
      } : Ft(1, s * 20) }), x = c * (1 + d * 0.09), M = c * (1 + (d + 1) * 0.09), R = d === p - 1;
      A = f, f.principal(u0(y(), q0, j, [[-x, 6e-3], [-M, -u], ...R ? [[-M * 0.4, -u - 0.03], [0, -u + 0.02], [M * 0.4, -u - 0.05]] : [], [M, -u], [x, 6e-3]].reverse(), 0.012, 2e-3)), R && f.segunda(u0(y(0, -u * 0.62, 4e-3), q0, j, [[-M, -0.012], [M, -0.012], [M, 0.012], [-M, 0.012]], 0.016, 2e-3));
    }
  }
} }, { op: "couro", rotulo: "Saiote de couro", de: "couro", cor: y8, cores: { segunda: "@rosto" }, faz(a46) {
  let e = y(a46.cx, 1.49, 0.01), t = a46.em("Hips"), o = a46.volta(e, j, 16, { serve: a1, folga: 0.01 });
  t.segunda(tt(o, e, j, [[-0.02, -6e-3], [-0.02, 0.018], [0.02, 0.018], [0.02, -6e-3]])), a46.volta(e, j, 16, { serve: a1, folga: 0.022, giro: 0.5 }).forEach((r, n) => {
    let s = y(r.x - a46.cx, 0, r.z).normalize();
    if (Math.abs(s.x) > 0.82 || s.z < 0) return;
    let i = j.clone().cross(s), c = a46.em("Hips", { em: r, anima: Ft(s.z, n, s.x) }), l = 0.36 - Math.abs(s.x) * 0.06, A = a46.rampa(r, s, l, /Hips/) + 0.03, p = e0(-s.x * A, 1, -s.z * A);
    c.principal(u0(y(), i, p, [[-0.043, -l], [0.043, -l], [0.045, 0.014], [-0.045, 0.014]], 0.014, 4e-3)), c.segunda(u0(O(y(), p, -l), i, p, [[-0.047, -0.01], [0, -0.055], [0.047, -0.01], [0.047, 0.036], [-0.047, 0.036]], 0.022, 5e-3));
    for (let u of [0.09, 0.19]) L8(c, O(O(y(), p, -u), s, 0.01), s, 0.015);
  });
} }], placas: [{ op: "escamas", rotulo: "Escamas de a\xE7o", faz(a46) {
  $0((e, t) => {
    let o = a46.em(t + "UpLeg"), r = a46.r[t + "UpLeg"].x;
    for (let n = 0; n < 4; n++) for (let s = 0; s < 5; s++) {
      let i = -0.62 + (s + n % 2 * 0.5) / 4.5 * 1.9, c = 1.15 + n * 0.085, l = y(Math.cos(i) * e, 0, Math.sin(i)), A = a46.sobre(y(r, c, 0.01), l, /UpLeg|Hips/).p.addScaledVector(l, 0.012 + n * 7e-3), p = e0(l.x * 0.14, -1, l.z * 0.14), u = p.clone().cross(l).normalize();
      o[(s + n) % 3 ? "principal" : "segunda"](u0(A, u, p, [[-0.05, -0.02], [0.05, -0.02], [0.054, 0.05], [0, 0.115], [-0.054, 0.05]], 0.016, 6e-3));
    }
  });
} }], joelheiras: [{ op: "caveiras", rotulo: "Caveiras nos joelhos", de: "osso", cor: "#8d96a6", cores: { preto: "#0d1018" }, faz(a46) {
  $0((e, t) => {
    let o = a46.em(t + "Leg"), r = O(a46.sobre(y(a46.r[t + "Leg"].x, a46.r[t + "Leg"].y, 0), _0, /Leg$/).p, _0, 0.012), n = 0.105, s = (i, c, l, A, p, u) => o[u](u0(r.clone().add(y(i * n, c * n, l * n)), q0, j, A.map(([d, f]) => [d * n, f * n]), p * n, 0.05 * n));
    s(0, 0.3, 0.05, [[-0.5, 0.75], [0.5, 0.75], [0.8, 0.35], [0.7, -0.2], [0.34, -0.46], [-0.34, -0.46], [-0.7, -0.2], [-0.8, 0.35]], 0.5, "principal"), s(0, 0.62, 0.3, [[-0.4, 0.3], [0.4, 0.3], [0.56, -0.12], [0, -0.3], [-0.56, -0.12]], 0.2, "principal"), s(0, -0.62, 0.12, [[-0.4, 0.3], [0.4, 0.3], [0.32, -0.3], [0.12, -0.5], [-0.12, -0.5], [-0.32, -0.3]], 0.36, "principal"), s(0, -0.1, 0.33, [[-0.1, -0.1], [0.1, -0.1], [0, 0.14]], 0.08, "preto");
    for (let i of [1, -1]) s(i * 0.33, 0.24, 0.3, [[-0.22, -0.02], [0, -0.2], [0.24, 0.04], [0.2, 0.2], [-0.16, 0.1]].map(([c, l]) => [c * i, l]), 0.1, "preto"), s(i * 0.33, 0.23, 0.38, [[-0.07, -0.05], [0.08, 0], [0.05, 0.08], [-0.07, 0.04]].map(([c, l]) => [c * i, l]), 0.04, "energia"), o.principal(B0([y(i * 0.42, 0.9, 0.1), y(i * 0.72, 1.25, 0.16), y(i * 0.62, 1.75, 0.32)].map((c) => c.multiplyScalar(n).add(r)), [0.19 * n, 0.15 * n, 0.01 * n], { n: 5, liso: 2 }));
    for (let i of [-0.24, -0.08, 0.08, 0.24]) o.principal(Bo(r.clone().add(y(i * n, -0.36 * n, 0.3 * n)), y(0, -1, 0.1), 0.2 * n, 0.06 * n, 4));
  });
} }, { op: "esporoes", rotulo: "Joelheiras de espor\xE3o", faz(a46) {
  $0((e, t) => {
    let o = a46.em(t + "Leg"), r = O(a46.sobre(y(a46.r[t + "Leg"].x, a46.r[t + "Leg"].y, 0), _0, /Leg$/).p, _0, 0.01), n = e0(0, 0.3, 1);
    o.principal(u0(r, q0, j, [[-0.085, -0.09], [0, -0.15], [0.085, -0.09], [0.1, 0.03], [0.055, 0.12], [-0.055, 0.12], [-0.1, 0.03]], 0.04, 0.014)), o.segunda(b0(O(r, _0, 0.02), n, [[0, 0], [0.056, 0], [0.038, 0.05], [0.017, 0.14], [0, 0.22]], 4)), o.energia(u0(O(r, _0, 0.026).add(y(0, -0.12, 0)), q0, j, tl(0.08, 0.036), 0.01, 2e-3));
    for (let s of [-0.066, 0.066]) L8(o, r.clone().add(y(s, 0.03, 0.026)), _0, 0.013);
  });
} }] };
var oi = /^(Spine|Hips|Neck)/, S4 = y(0, 0, -1), Fn = "@rosto";
var PH = "#1d1c28", jE = "#cfcbd8", y4 = "#2b2430", Ox = (a46, e, t, o = 0) => {
  let r = e * H0 / 180, n = t * H0 / 180, s = y(Math.sin(n) * Math.cos(r), Math.sin(r), Math.cos(n) * Math.cos(r));
  return { d: s, p: y(a46.cx + s.x * 0.185, 2.425 + s.y * 0.175, 0 + s.z * 0.215).addScaledVector(s, o) };
}, Ix = (() => {
  let a46 = (t, o, r) => y(-1.265 - t, 2.005 + o, -0.086 + r), e = y(-1, 0, 0);
  return { P: a46, U: e, lamina: (t, o, r = 6e-3, n = 0) => u0(a46(0, 0, n), e, _0, t, o, r), cabo: (t, o, r, n = r, s = 7) => ct(a46(0, 0, t), a46(0, 0, o), r, n, s) };
})(), kE = (a46, e, t, o, r, n = "osso") => {
  let s = o.clone().cross(t).normalize(), i = (c, l, A) => O(O(O(e, t, c * r), s, l * r), o, A * r);
  a46[n](u0(i(0, 0.18, 0), t, s, [[-0.42, -0.42], [0.42, -0.42], [0.74, -0.1], [0.72, 0.4], [0.4, 0.78], [-0.4, 0.78], [-0.72, 0.4], [-0.74, -0.1]].map((c) => c.map((l) => l * r)), r * 0.62, r * 0.14), u0(i(0, -0.46, 0.06), t, s, [[-0.34, -0.3], [0.34, -0.3], [0.42, 0.14], [-0.42, 0.14]].map((c) => c.map((l) => l * r)), r * 0.5, r * 0.07));
  for (let c of [1, -1]) a46.preto(u0(i(0.34 * c, 0.1, 0.44), t, s, [[-0.2, -0.13], [0.12, -0.2], [0.24, 0.1], [-0.12, 0.2]].map(([l, A]) => [l * r * c, A * r]).sort(() => 0), r * 0.05, 1e-3)), a46.energia(u0(i(0.33 * c, 0.09, 0.48), t, s, [[-0.09, -0.05], [0.09, -0.05], [0.07, 0.06], [-0.07, 0.06]].map(([l, A]) => [l * r, A * r]), r * 0.05, 0));
  return a46.preto(u0(i(0, -0.16, 0.44), t, s, [[-0.09, -0.08], [0.09, -0.08], [0, 0.12]].map((c) => c.map((l) => l * r)), r * 0.05, 0), ...[-0.22, -0.07, 0.07, 0.22].map((c) => u0(i(c, -0.52, 0.34), t, s, [[-0.012, -0.16], [0.012, -0.16], [0.012, 0.12], [-0.012, 0.12]].map((l) => l.map((A) => A * r * 1.5)), r * 0.06, 0))), i;
}, Bx = (a46, e, t) => {
  let o = a46.r[t + "Arm"], r = new RegExp(`Spine2|${t}(Arm|Shoulder)`);
  return { o, S: r, P: (s, i, c = 0) => {
    let l = y(o.x + e * i, o.y, o.z), A = y(0, Math.cos(s), Math.sin(s));
    return O(l, A, Math.max(0.1, a46.sobre(l, A, r, 0.45).p.sub(l).dot(A)) + c);
  }, N: (s, i = 0.35) => e0(e * i, Math.cos(s), Math.sin(s)) };
}, Vx = (a46, e, t, o, r, n, s = 0.024, i = 7) => {
  let c = (l, A) => {
    let p = (l * 2 - 1) * o;
    return a46.P(p, e + (t - e) * A, r + (n - r) * A - (l < 0.02 || l > 0.98 ? 0.014 : 0));
  };
  return { g: $t(c, i, 2, s), beira: Be(i + 1, 0, 1, (l) => O(c(l, 1), a46.N((l * 2 - 1) * o), 4e-3)) };
}, FH = { topo: [{ op: "chifres", rotulo: "Chifres do ceifador", cor: Fn, cores: { segunda: "@pele" }, faz(a46) {
  let e = a46.em("Head");
  $0((t) => {
    let { p: o, d: r } = Ox(a46, 40, 62 * t, -0.02), n = [o, O(o, e0(t * 0.9, 0.55, -0.1), 0.09), O(o, e0(t * 0.8, 1, -0.55), 0.21), O(o, e0(t * 0.35, 1, -0.75), 0.35), O(o, e0(-t * 0.12, 1, -0.62), 0.47)];
    e.principal(B0(n, [0.05, 0.047, 0.037, 0.022, 2e-3], { n: 6, liso: 3 })), e.segunda(b0(O(o, r, -0.012), r, [[0, 0], [0.072, 0], [0.066, 0.03], [0.05, 0.04], [0, 0.04]], 7));
    let s = n[1].clone().lerp(n[2], 0.35), i = n[2].clone().sub(n[1]).normalize();
    e.energia(Ze(s, i, 0.045, 7e-3, 7), Ze(n[2].clone().lerp(n[3], 0.25), n[3].clone().sub(n[2]).normalize(), 0.034, 6e-3, 7));
  });
} }, { op: "coroa", rotulo: "Coroa de l\xE2minas", cor: Fn, faz(a46) {
  let e = a46.em("Head"), t = 12, o = y(a46.cx, 2.5, -5e-3), r = e0(0, 1, -0.16), n = Be(t + 1, 0, H0 * 2, (s) => y(a46.cx + Math.sin(s) * 0.186, 2.5 + Math.cos(s) * 0.036, Math.cos(s) * 0.205 - 5e-3)).slice(0, t);
  e.segunda(tt(n, o, r, [[-0.022, -0.012], [-0.022, 0.014], [0.022, 0.02], [0.022, -0.012]])), n.forEach((s, i) => {
    let c = s.clone().sub(o).setY(0).normalize(), l = i === 0 ? 0.26 : i % 2 ? 0.12 : 0.18, A = e0(c.x * 0.28, 1, c.z * 0.28 - 0.1), p = j.clone().cross(c).normalize();
    e.principal(u0(O(O(s, c, 0.014), A, 0.012), p, A, [[-0.026, 0], [0.026, 0], [0.03, l * 0.42], [0, l], [-0.03, l * 0.42]], 0.012, 6e-3)), i % 2 === 0 && e.energia(u0(O(O(s, c, 0.026), A, 0.016), p, A, [[-9e-3, 0], [9e-3, 0], [8e-3, l * 0.4], [0, l * 0.62], [-8e-3, l * 0.4]], 0.01, 0));
  });
} }, { op: "aureola", rotulo: "Aur\xE9ola partida", cor: Fn, faz(a46) {
  let e = y(a46.cx, 2.56, -0.3), t = a46.em("Head", { em: e, anima: (o, r) => {
    o.rotation.z = Math.sin(r * 0.5) * 0.14, o.position.y = e.y + Math.sin(r * 1.4) * 0.012;
  } });
  for (let [o, r] of [[-0.5, 0.85], [1.05, 2.1], [2.35, 3.55], [3.8, 5.5]]) {
    let s = Be(5, o, r, (i) => y(Math.cos(i) * 0.36, Math.sin(i) * 0.36, 0));
    t.principal(B0(s, [6e-3, 0.022, 0.024, 0.02, 5e-3], { n: 4 })), t.energia(B0(s.map((i) => i.clone().multiplyScalar(0.885)), [2e-3, 9e-3, 0.01, 9e-3, 2e-3], { n: 4 }));
  }
  for (let o = 0; o < 9; o++) {
    let r = o / 9 * H0 * 2 + 0.2, n = e0(Math.cos(r), Math.sin(r), 0), s = o % 3 ? 0.09 : 0.16;
    t.principal(u0(O(y(), n, 0.395), n.clone().cross(_0), n, [[-0.02, 0], [0.02, 0], [0, s]], 0.01, 4e-3));
  }
} }, { op: "veuPrata", rotulo: "Diadema da lua", cor: Fn, faz(a46) {
  let e = a46.em("Head"), t = Be(9, -78, 78, (i) => Ox(a46, 22 - Math.abs(i) * 0.08, i, 0.012).p);
  e.principal(B0(t, [8e-3, 0.013, 0.016, 0.02, 0.016, 0.013, 8e-3], { n: 4 }));
  let { p: o, d: r } = Ox(a46, 27, 0, 0.012), n = j.clone().addScaledVector(r, -r.y).normalize(), s = n.clone().cross(r);
  e.principal(u0(O(o, r, 0.012), s, n, [...Be(9, H0 - 0.55, H0 * 2 + 0.55, (i) => [Math.cos(i) * 0.085, Math.sin(i) * 0.085 + 0.07]), ...Be(7, H0 * 2 + 0.3, H0 - 0.3, (i) => [Math.cos(i) * 0.069, Math.sin(i) * 0.069 + 0.094])], 0.014, 4e-3)), e.energia(xo(O(O(o, r, 0.012), n, 0.03), n, 0.085, 0.018, 4)), $0((i) => {
    let c = Ox(a46, 24, 78 * i, 0.014);
    e.energia(xo(c.p, y(0, -1, 0), 0.09, 0.013, 4));
  });
} }], dorso: [{ op: "asas", rotulo: "Asas de sombra", de: "pano", cor: "@pano", cores: { segunda: "@rosto" }, faz(a46) {
  $0((e) => {
    let t = a46.sobre(y(a46.cx + e * 0.13, 2.08, -0.2), S4, oi).p, o = a46.em("Spine2", { em: O(t, S4, 0.02), anima: (n, s, i) => {
      let c = Math.min(1, i.vel / 6), l = Math.sin(s * (1.7 + c * 4)) * (0.07 + c * 0.05);
      n.rotation.set(0.1 + c * 0.4, e * (-0.18 + c * 0.52 + l), e * (l * 0.5 - c * 0.1));
    } }), r = [y(0, 0, 0), y(e * 0.2, 0.2, -0.13), y(e * 0.52, 0.42, -0.2), y(e * 0.86, 0.4, -0.2)];
    o.segunda(B0(r, [0.034, 0.03, 0.024, 4e-3], { n: 5, liso: 2 })), o.energia(Ze(r[1], r[2].clone().sub(r[1]).normalize(), 0.036, 7e-3, 6));
    for (let n = 0; n < 7; n++) {
      let s = n / 6, i = s < 0.4 ? r[1].clone().lerp(r[2], s / 0.4) : r[2].clone().lerp(r[3], (s - 0.4) / 0.6), c = -0.12 + s * 1.12, l = e0(e * Math.sin(c), -Math.cos(c), -0.1), A = 0.6 + 0.34 * Math.sin(s * H0 * 0.85), p = y(0, 0, 1).cross(l).normalize();
      o.principal(u0(O(i, _0, -0.012 * n), p, l, [[-0.062, -0.02], [0.062, -0.02], [0.082, A * 0.4], [0.05, A * 0.72], [0.066, A * 0.8], [0, A], [-0.045, A * 0.86], [-0.032, A * 0.74], [-0.082, A * 0.45]], 0.012, 4e-3)), n % 2 === 0 && o.energia(u0(O(O(i, _0, -0.012 * n - 0.012), l, A * 0.12), p, l, [[-7e-3, 0], [7e-3, 0], [4e-3, A * 0.6], [-4e-3, A * 0.6]], 0.012, 0));
    }
  });
} }, { op: "foices", rotulo: "Foices cruzadas", cor: Fn, cores: { couro: y4 }, faz(a46) {
  let e = a46.sobre(y(a46.cx, 2.02, -0.2), S4, oi).p, t = a46.em("Spine2");
  t.segunda(u0(y(a46.cx, 2.02, e.z - 0.02), q0, j, Dt(0.1, 6), 0.05, 0.012)), $0((o) => {
    let r = e.z - 0.075 - (o > 0 ? 0 : 0.045), n = e0(o * 0.62, 1, 0), s = y(a46.cx, 2.02, r), i = O(s, n, -0.82), c = O(s, n, 0.62), l = n.clone().cross(_0).normalize().multiplyScalar(o);
    t.couro(ct(i, c, 0.018, 0.018, 6)), t.segunda(b0(i, n.clone().negate(), [[0, 0], [0.026, 0], [0.02, 0.05], [0, 0.1]], 6), ct(O(c, n, -0.09), O(c, n, 0.03), 0.028, 0.028, 6));
    let A = [[-0.03, -0.03], [0.16, 0.02], [0.33, -0.04], [0.48, -0.2], [0.31, -0.12], [0.16, -0.09], [-0.03, -0.1]];
    t.principal(u0(c, l, n, o > 0 ? A : A.map((p) => p), 0.014, 7e-3)), t.energia(u0(O(c, _0, -4e-3), l, n, [[0.03, -0.055], [0.16, -0.035], [0.3, -0.08], [0.17, -0.055]], 0.026, 0));
  });
} }, { op: "laminas", rotulo: "L\xE2minas flutuantes", cor: "@pele", faz(a46) {
  let e = a46.sobre(y(a46.cx, 2.1, -0.2), S4, oi).p.z - 0.16;
  for (let t = 0; t < 7; t++) {
    let o = (t / 6 - 0.5) * 2.5, r = e0(Math.sin(o), Math.cos(o), 0), n = y(a46.cx + r.x * 0.48, 2.06 + r.y * 0.42, e - 0.03 * Math.abs(t - 3)), s = 0.36 - Math.abs(t - 3) * 0.03, i = r.clone().cross(_0), c = a46.em("Spine2", { em: n, anima: (l, A, p) => {
      let u = Math.min(1, p.vel / 6);
      l.position.copy(n).addScaledVector(r, Math.sin(A * 1.9 + t * 0.9) * 0.03 + p.carga * 0.05), l.rotation.set(u * 0.5, Math.sin(A * 1.2 + t) * 0.25, 0);
    } });
    c.principal(u0(y(), i, r, [[-0.03, -0.1], [0, -0.16], [0.03, -0.1], [0.05, s * 0.32], [0.022, s * 0.62], [0, s], [-0.034, s * 0.55], [-0.05, s * 0.28]], 0.016, 9e-3)), c.energia(u0(y(), i, r, [[-9e-3, -0.08], [9e-3, -0.08], [0.012, s * 0.3], [0, s * 0.72], [-0.012, s * 0.3]], 0.038, 0));
  }
} }, { op: "manto", rotulo: "Manto do v\xE9u", de: "pano", cor: "@pano", cores: { segunda: "@rosto" }, faz(a46) {
  let t = a46.em("Spine2"), o = xa(5);
  $0((r) => {
    let n = a46.sobre(y(a46.cx + r * 0.27, 2.2, -0.1), e0(0, 0.4, -1), /Spine2|Shoulder|Arm/).p;
    t.segunda(b0(O(n, S4, 0), e0(0, 0.4, -1), [[0, 0], [0.056, 0], [0.05, 0.022], [0.02, 0.034], [0, 0.034]], 6)), t.energia(b0(O(n, e0(0, 0.4, -1), 0.03), e0(0, 0.4, -1), [[0, 0], [0.018, 0], [0, 0.024]], 4));
  });
  for (let r = 0; r < 5; r++) {
    let n = (r - 2) * 0.125, s = a46.sobre(y(a46.cx + n, 2.2 - 0.02 - Math.abs(n) * 0.1, -0.2), S4, /Spine2|Shoulder|Arm/).p, i = O(s, S4, 0.02), c = 3, l = [0.42, 0.44, 0.34 + 0.12 * o()], A = null;
    for (let p = 0; p < c; p++) {
      let u = a46.em("Spine2", { em: p ? y(0, -l[p - 1], 0) : i, pai: A, anima: (x, M, R) => {
        let _ = Math.min(1, R.vel / 5.5);
        x.rotation.set((p ? 0.03 : 0.16) + _ * (p ? 0.24 : 0.5) + Math.sin(M * (1.6 + _ * 5) - p * 0.8 + r * 0.5) * (0.03 + _ * 0.05), 0, n * (p ? 0.04 : 0.22) + Math.sin(M * 1.1 + r) * 0.015);
      } }), d = 0.074 + p * 8e-3, f = l[p];
      u.principal(u0(y(0, 0, -4e-3 * (r % 2)), q0, y(0, -1, 0), p < c - 1 ? [[-d, -0.012], [d, -0.012], [d + 8e-3, f], [-d - 8e-3, f]] : [[-d, -0.012], [d, -0.012], [d + 6e-3, f * 0.42], [d * 0.55, f * (0.7 + 0.3 * o())], [d * 0.3, f * 0.56], [-d * 0.1, f * (0.85 + 0.35 * o())], [-d * 0.42, f * 0.62], [-d - 4e-3, f * (0.6 + 0.4 * o())]], 9e-3, 3e-3)), A = u;
    }
  }
} }], flanco: [{ op: "corvo", rotulo: "Corvo do v\xE9u", de: "pano", cor: PH, cores: { metal: "#5a5668" }, faz(a46) {
  let e = Bx(a46, 1, "Left"), t = e.P(-0.1, 0.12, 0.105), o = a46.em("LeftShoulder", { em: t, anima: (n, s) => {
    n.rotation.set(Math.sin(s * 0.9) * 0.05, 0.35 + Math.sin(s * 0.37) * 0.18, 0);
  } });
  o.principal(b0(y(0, 0.07, -0.055), e0(0, 0.35, 1), [[0, -0.05], [0.036, -0.02], [0.056, 0.04], [0.05, 0.1], [0.026, 0.145], [0, 0.155]], 6), u0(y(0, 0.06, -0.07), q0, e0(0, -0.35, -1), [[-0.024, 0], [0.024, 0], [0.036, 0.13], [0.012, 0.115], [0, 0.145], [-0.012, 0.115], [-0.036, 0.13]], 0.012, 3e-3)), o.metal(...[1, -1].flatMap((n) => [ct(y(n * 0.022, 0.05, -5e-3), y(n * 0.024, 0, 0), 5e-3, 5e-3, 4), ...[-0.5, 0, 0.5].map((s) => ct(y(n * 0.024, 2e-3, 0), y(n * 0.024 + Math.sin(s) * 0.028, -4e-3, Math.cos(s) * 0.03), 5e-3, 2e-3, 4))])), $0((n) => {
    o.principal(...[0, 1, 2].map((s) => u0(y(n * (0.048 + s * 4e-3), 0.1 - s * 0.012, 0.03 - s * 0.02), e0(0, 0.8, 0.5), e0(n * 0.06, -0.38, -1), qr(0.17 - s * 0.012, 0.03), 8e-3, 3e-3)));
  });
  let r = a46.em("LeftShoulder", { pai: o, em: y(0, 0.128, 0.07), anima: (n, s) => {
    let i = Math.sin(s * 0.8) > 0.2 ? 0.7 : -0.45;
    n.rotation.y += (i - n.rotation.y) * 0.16, n.rotation.x = Math.sin(s * 2.3) * 0.07;
  } });
  r.principal(b0(y(0, -0.02, -0.03), e0(0, 0.35, 1), [[0, 0], [0.034, 0.012], [0.038, 0.04], [0.024, 0.07], [0, 0.076]], 6)), r.metal(b0(y(0, 2e-3, 0.034), e0(0, -0.18, 1), [[0, 0], [0.015, 0], [0.011, 0.03], [0, 0.066]], 4)), r.energia(...[1, -1].map((n) => b0(y(n * 0.027, 0.01, 0.022), e0(n, 0.2, 0.3), [[0, 0], [85e-4, 0], [0, 7e-3]], 5)));
} }, { op: "correntes", rotulo: "Correntes do abismo", de: "metal", cor: "#6d7484", faz(a46) {
  let e = a46.em("Spine2"), t = a46.sobre(y(a46.cx, 1.92, 0.2), _0, oi).p.add(y(0, 0, 0.05));
  $0((o) => {
    let r = a46.sobre(y(a46.cx + o * 0.22, 2.16, 0.05), e0(0, 0.8, 0.6), /Spine2|Shoulder|Neck/).p.add(y(0, 0.02, 0.02)), n = Be(9, 0, 1, (c) => {
      let l = r.clone().lerp(t, c), A = a46.sobre(y(l.x, l.y, 0.2), _0, oi);
      return y(l.x, l.y, Math.max(l.z - 0.02, A.p.z + 0.022));
    });
    e.principal(...Mo(n, 0.036, 0.017, 62e-4));
    let s = a46.sobre(y(a46.cx - o * 0.2, 1.66, 0.12), e0(-o * 0.4, 0, 1), oi).p, i = Be(7, 0, 1, (c) => {
      let l = t.clone().lerp(s, c), A = a46.sobre(y(l.x, l.y, 0.2), _0, oi);
      return y(l.x, l.y, A.p.z + 0.022);
    });
    e.principal(...Mo(i, 0.036, 0.017, 62e-4));
  }), e.segunda(u0(t, q0, j, Dt(0.055, 6), 0.03, 8e-3)), e.energia(u0(O(t, _0, 0.022), q0, j, [[0, -0.034], [0.018, 0], [0, 0.034], [-0.018, 0]], 0.012, 2e-3));
} }], ombreiras: [{ op: "cranios", rotulo: "Ombreiras de caveira", cor: Fn, cores: { osso: jE, segunda: "@pele" }, faz(a46) {
  $0((e, t) => {
    let o = Bx(a46, e, t), r = a46.naPele(o.S, false, o.P(0, 0.02), 0.7 * e), n = Vx(o, -0.08, 0.21, 1.3, 0.05, 0.03), s = Vx(o, -0.12, 0.07, 1.1, 0.078, 0.07);
    r.segunda(n.g, s.g), r.principal(B0(n.beira, 0.015, { n: 4 }), B0(s.beira, 0.013, { n: 4 }));
    let i = o.N(0.35, 0.75), c = O(o.P(0.35, 0.09, 0.05), i, 0.02), l = j.clone().cross(i).normalize();
    kE(r, c, l, i, 0.105);
    for (let [A, p] of [[-0.75, 0.13], [-0.25, 0.17], [0.95, 0.13]]) r.principal(Bo(o.P(A, -0.06, 0.06), o.N(A, 0.1), p, 0.024, 4));
  });
} }, { op: "cristais", rotulo: "Ombreiras de cristal", cor: "@pele", cores: { segunda: Fn }, faz(a46) {
  $0((e, t) => {
    let o = Bx(a46, e, t), r = a46.naPele(o.S, false, o.P(0, 0.02), 0.7 * e), n = xa(e > 0 ? 3 : 8), s = Vx(o, -0.1, 0.22, 1.3, 0.05, 0.028);
    r.principal(s.g), r.segunda(B0(s.beira, 0.015, { n: 4 }));
    for (let [i, c, l, A] of [[0, -0.02, 0.34, 0.052], [-0.5, 0, 0.24, 0.042], [0.5, 0.01, 0.25, 0.042], [0.2, 0.11, 0.17, 0.034], [-0.28, 0.12, 0.15, 0.032], [-0.92, 0.02, 0.15, 0.03], [0.9, 0.03, 0.15, 0.03]]) r.cristal(xo(o.P(i, c, 0.02), e0(e * (0.25 + c * 3), Math.cos(i * 0.8), Math.sin(i * 0.8) - 0.06 + n() * 0.1), l, A, 5));
  });
} }, { op: "penas", rotulo: "Penas de corvo", de: "pano", cor: PH, cores: { segunda: Fn }, faz(a46) {
  $0((e, t) => {
    let o = Bx(a46, e, t), r = a46.naPele(o.S, false, o.P(0, 0.02), 0.7 * e), n = xa(e > 0 ? 11 : 6);
    r.junta(Vx(o, -0.1, 0.2, 1.35, 0.03, 0.026).g);
    for (let i = 0; i < 5; i++) for (let c = 0; c < 8; c++) {
      let l = -1.4 + (c + i % 2 * 0.5) / 7.5 * 2.8, A = 0.14 - i * 0.062, p = o.P(l, A, 0.036 + i * 0.013), u = o.N(l, 0.12), d = e0(e * 1, -0.16 * Math.cos(l), -0.16 * Math.sin(l)).addScaledVector(u, -0.12 + i * 0.05).normalize();
      r[(c * 3 + i) % 7 ? "principal" : "preto"](u0(p, d.clone().cross(u).normalize(), d, qr(0.15 + n() * 0.04, 0.034), 8e-3, 3e-3));
    }
    let s = Be(9, -1.2, 1.2, (i) => o.P(i, -0.1, 0.085));
    r.segunda(B0(s, 0.014, { n: 4 })), r.energia(b0(o.P(0, -0.09, 0.09), o.N(0, 0.1), [[0, 0], [0.028, 6e-3], [0.018, 0.026], [0, 0.036]], 6));
  });
} }], cinturao: [{ op: "caveira", rotulo: "Fivela de caveira", de: "couro", cor: y4, cores: { osso: jE, segunda: Fn }, faz(a46) {
  let e = a46.em("Hips"), t = 1.5, o = y(a46.cx, t, 0.01), r = a46.volta(o, j, 16, { serve: oi, folga: 0.012 });
  e.principal(tt(r, o, j, [[-0.05, -6e-3], [-0.05, 0.016], [0.05, 0.016], [0.05, -6e-3]]));
  let n = a46.sobre(y(a46.cx, t, 0.2), _0, oi).p.add(y(0, 0, 0.045));
  e.segunda(u0(O(n, _0, -0.02), q0, j, [[-0.14, 0], [-0.08, -0.08], [0.08, -0.08], [0.14, 0], [0.08, 0.08], [-0.08, 0.08]], 0.02, 8e-3)), kE(e, O(n, _0, 6e-3), q0, _0, 0.08), $0((s) => {
    for (let i of [0.55, 0.95, 1.35]) {
      let c = e0(Math.sin(i) * s, 0, Math.cos(i)), l = a46.sobre(y(a46.cx, t, 0.01), c, oi).p;
      e.segunda(b0(O(l, c, 0.012), c, [[0, 0], [0.024, 0], [0.018, 0.014], [0, 0.03]], 4));
    }
  });
} }, { op: "lanterna", rotulo: "Lanterna das almas", de: "couro", cor: y4, cores: { metal: "#7d8494", segunda: Fn }, faz(a46) {
  let e = a46.em("Hips"), t = 1.5, o = y(a46.cx, t, 0.01), r = a46.volta(o, j, 16, { serve: oi, folga: 0.012 });
  e.principal(tt(r, o, j, [[-0.044, -6e-3], [-0.044, 0.016], [0.044, 0.016], [0.044, -6e-3]]));
  let n = a46.sobre(y(a46.cx, t, 0.2), _0, oi).p.add(y(0, 0, 0.026));
  e.segunda(u0(n, q0, j, Dt(0.066, 6), 0.024, 8e-3)), e.energia(u0(O(n, _0, 0.018), q0, j, [[0, -0.034], [0.02, 0], [0, 0.034], [-0.02, 0]], 0.01, 2e-3));
  let s = e0(0.62, 0, 0.78), i = a46.sobre(y(a46.cx, t, 0.01), s, oi).p, c = y(a46.cx + 0.36, t + 0.02, 0.29), l = a46.em("Hips", { em: c, anima: Ft(s.z, 0.4, s.x) });
  e.metal(B0([i, y(i.x + 0.06, t + 0.07, i.z + 0.05), y(c.x - 0.03, t + 0.09, c.z - 0.02), y(c.x + 0.015, t + 0.055, c.z + 5e-3), c], 95e-4, { n: 5, liso: 2 }), b0(i, s, [[0, 0], [0.034, 0], [0.028, 0.02], [0, 0.026]], 6)), l.metal(...Ca(y(0, 0, 0), y(0, -0.09, 0), 3, 0.014, 55e-4), b0(y(0, -0.15, 0), j, [[0.056, 0], [0.062, 0.012], [0.02, 0.052], [0, 0.056]], 6), b0(y(0, -0.27, 0), j, [[0, 0], [0.036, 0], [0.056, 0.014], [0.056, 0.028], [0, 0.028]], 6), ...Be(6, 0, H0 * 5 / 3, (A) => ct(y(Math.cos(A) * 0.05, -0.245, Math.sin(A) * 0.05), y(Math.cos(A) * 0.05, -0.148, Math.sin(A) * 0.05), 5e-3, 5e-3, 4))), l.energia(b0(y(0, -0.24, 0), j, [[0, 0], [0.024, 0.014], [0.029, 0.036], [0.014, 0.066], [0, 0.086]], 5));
} }], tabardo: [{ op: "tiras", rotulo: "Tiras de feiti\xE7o", de: "pano", cor: "@pano", cores: { segunda: Fn }, faz(a46) {
  for (let [t, o, r, n] of [[0, 0.58, 0.056, 0], [-0.125, 0.44, 0.045, 1.4], [0.125, 0.46, 0.045, 2.6]]) {
    let s = e0(t * 1.2, 0, 1), i = a46.sobre(y(a46.cx + t, 1.43, 0.1), s, oi).p.addScaledVector(s, 0.03), c = a46.em("Hips", { em: i, anima: Ft(s.z, n, s.x) }), l = j.clone().cross(s).normalize(), A = e0(s.x * 0.05, -1, s.z * 0.05), p = l.clone().cross(A).normalize().multiplyScalar(-1);
    c.principal(u0(y(), l, A, [[-r, 0], [r, 0], [r * 0.95, o * 0.8], [r * 0.4, o], [0, o * 0.88], [-r * 0.5, o * 0.97], [-r * 0.95, o * 0.78]], 0.01, 3e-3)), c.segunda(u0(y(0, 0, 0), l, A, [[-r - 8e-3, -0.022], [r + 8e-3, -0.022], [r + 8e-3, 0.02], [-r - 8e-3, 0.02]], 0.024, 6e-3));
    for (let u = 0; u < 3; u++) c.energia(...vi(O(O(y(), A, o * (0.2 + u * 0.2)), s, 8e-3), l.clone().negate(), A.clone().negate(), r * 1.05, u + Math.round(n), 0.13, 8e-3));
  }
} }, { op: "penduricalhos", rotulo: "Correntes e l\xE2minas", de: "metal", cor: "#6d7484", cores: { segunda: Fn }, faz(a46) {
  [-0.15, -0.075, 0, 0.075, 0.15].forEach((t, o) => {
    let r = e0(t * 1.2, 0, 1), n = a46.sobre(y(a46.cx + t, 1.44, 0.1), r, oi).p.addScaledVector(r, 0.035), s = a46.em("Hips", { em: n, anima: Ft(r.z, o * 0.8, r.x) }), i = 0.3 - Math.abs(o - 2) * 0.05;
    s.principal(...Ca(y(), y(0, -i, 0), Math.round(i / 0.034), 0.0155, 58e-4));
    let c = j.clone().cross(r).normalize();
    s.segunda(u0(y(0, -i, 0), c, y(0, -1, 0), [[-0.016, 0], [0.016, 0], [0.03, 0.05], [0, 0.17], [-0.03, 0.05]], 0.01, 5e-3)), o % 2 === 0 && s.energia(u0(y(0, -i - 0.03, 0), c, y(0, -1, 0), [[0, 0], [8e-3, 0.03], [0, 0.09], [-8e-3, 0.03]], 0.026, 0));
  });
} }], joelheiras: [{ op: "laminas", rotulo: "Joelheiras de l\xE2mina", cor: Fn, cores: { segunda: "@pele" }, faz(a46) {
  $0((e, t) => {
    let o = a46.r[t + "Leg"], r = new RegExp(`${t}(Up)?Leg`), n = a46.sobre(y(o.x, o.y - 0.01, o.z), _0, r).p, s = a46.em(t + "Leg");
    s.segunda(u0(O(n, _0, 6e-3), q0, j, [[-0.075, -0.05], [0, -0.13], [0.075, -0.05], [0.085, 0.04], [0, 0.1], [-0.085, 0.04]], 0.034, 0.012));
    for (let [i, c, l] of [[0, 0.22, 0], [0.05, 0.14, 0.42], [-0.05, 0.14, -0.42]]) s.principal(u0(y(n.x + i, n.y + 0.02, n.z + 0.035), e0(Math.cos(l), -Math.sin(l), 0), e0(Math.sin(l), Math.cos(l), 0.42), QC(c, 0.026), 0.012, 6e-3));
    s.energia(u0(y(n.x, n.y - 0.01, n.z + 0.036), q0, j, [[0, -0.05], [0.02, 0], [0, 0.03], [-0.02, 0]], 0.014, 2e-3));
  });
} }, { op: "cranio", rotulo: "Joelheiras de caveira", cor: "@pele", cores: { osso: jE }, faz(a46) {
  $0((e, t) => {
    let o = a46.r[t + "Leg"], r = new RegExp(`${t}(Up)?Leg`), n = a46.sobre(y(o.x, o.y, o.z), _0, r).p, s = a46.em(t + "Leg");
    s.principal(u0(O(n, _0, -4e-3), q0, j, [[-0.08, -0.06], [0, -0.15], [0.08, -0.06], [0.09, 0.05], [0.05, 0.11], [-0.05, 0.11], [-0.09, 0.05]], 0.03, 0.012)), kE(s, y(n.x, n.y, n.z + 0.03), q0, _0, 0.076);
  });
} }], espada: [{ op: "lua", rotulo: "L\xE2mina da lua negra", cor: "@pele", cores: { segunda: Fn, couro: y4 }, faz(a46) {
  let e = a46.em("Lanca"), { P: t, lamina: o, cabo: r } = Ix;
  e.principal(o([[-0.045, 0.13], [0.052, 0.13], [0.078, 0.36], [0.112, 0.62], [0.118, 0.86], [0.082, 1.1], [-0.02, 1.296], [0.012, 1.08], [0.02, 0.86], [0, 0.62], [-0.03, 0.36]], 0.018, 0.01)), e.segunda(o([[0.05, 0.16], [0.084, 0.36], [0.119, 0.62], [0.126, 0.87], [0.088, 1.115], [-0.02, 1.296], [0.066, 1.09], [0.098, 0.86], [0.09, 0.62], [0.058, 0.37]], 8e-3, 4e-3)), e.energia(o([[-6e-3, 0.19], [0.012, 0.19], [0.036, 0.62], [0.05, 0.9], [0.024, 0.9], [0.02, 0.62]], 0.044, 0)), e.couro(r(-0.2, 0.1, 0.021, 0.021)), e.segunda(o([...Be(9, 0.15, H0 - 0.15, (n) => [Math.cos(n) * 0.17, 0.07 + Math.sin(n) * 0.085]), ...Be(7, H0 - 0.35, 0.35, (n) => [Math.cos(n) * 0.12, 0.075 + Math.sin(n) * 0.045])], 0.032, 8e-3), b0(t(0, 0, -0.19), y(0, 0, -1), [[0, 0], [0.03, 0], [0.034, 0.03], [0.018, 0.06], [0, 0.07]], 6)), e.energia(b0(t(0, 0.018, 0.135), j, [[0, 0], [0.022, 0], [0, 0.016]], 4), b0(t(0, -0.018, 0.135), y(0, -1, 0), [[0, 0], [0.022, 0], [0, 0.016]], 4));
} }, { op: "estilhaco", rotulo: "Estilha\xE7o do v\xE9u", de: "cristal", cor: "@energia", cores: { segunda: Fn, couro: y4 }, faz(a46) {
  let e = a46.em("Lanca"), { P: t, lamina: o, cabo: r } = Ix;
  e.principal(o([[-0.05, 0.12], [0.05, 0.12], [0.07, 0.4], [0.034, 0.47], [0.062, 0.76], [0.03, 0.84], [0.04, 1.06], [0, 1.296], [-0.045, 1], [-0.02, 0.9], [-0.066, 0.62], [-0.032, 0.54], [-0.07, 0.3]], 0.024, 0.014)), e.preto(o([[-0.012, 0.12], [0.012, 0.12], [0.015, 0.5], [0, 0.98], [-0.015, 0.5]], 0.056, 2e-3));
  for (let [n, s, i] of [[0.1, 0.5, 1], [-0.1, 0.34, -1]]) e.principal(xo(t(n, 0, s - 0.3), e0(-i * 0.3, 0, 1), 0.24, 0.026, 4));
  e.segunda(o([[-0.16, 0.05], [-0.06, 0.075], [0, 0.05], [0.06, 0.075], [0.16, 0.05], [0.19, 0.12], [0.07, 0.125], [-0.07, 0.125], [-0.19, 0.12]], 0.036, 9e-3), b0(t(0, 0, -0.2), y(0, 0, -1), [[0, 0], [0.028, 0], [0.024, 0.03], [0, 0.07]], 5)), e.couro(r(-0.21, 0.07, 0.021, 0.021));
} }], escudo: [{ op: "esquife", rotulo: "Tampa do esquife", cor: "@pele", cores: { segunda: Fn, preto: "#0b0a11" }, faz(a46) {
  let e = a46.m.escudo, t = a46.em("Escudo"), o = [[-0.2, -0.62], [0.2, -0.62], [0.35, -0.26], [0.19, 0.72], [-0.19, 0.72], [-0.35, -0.26]], r = (s, i = 0) => o.map(([c, l]) => [c * s, (l - 0.05) * (1 - (1 - s) * 0.55) + 0.05 + i]), n = (s, i, c, l = 0.01) => u0(e.p(0, 0, i), e.v, e.u, s, c, l);
  t.segunda(n(r(1), -0.01, 0.034, 0.012)), t.preto(n(r(0.92), -0.036, 0.016, 6e-3)), t.principal(n(r(0.84), 0.016, 0.032, 0.012)), t.segunda(n([[-0.026, -0.44], [0.026, -0.44], [0.034, -0.2], [0.17, -0.17], [0.17, -0.11], [0.034, -0.09], [0.022, 0.5], [0, 0.56], [-0.022, 0.5], [-0.034, -0.09], [-0.17, -0.11], [-0.17, -0.17], [-0.034, -0.2]], 0.04, 0.016, 6e-3)), t.energia(n([[0, -0.24], [0.034, -0.14], [0, -0.04], [-0.034, -0.14]], 0.054, 0.014, 4e-3), n([[-5e-3, 0.02], [5e-3, 0.02], [3e-3, 0.46], [-3e-3, 0.46]], 0.051, 6e-3, 0));
  for (let [s, i] of o) t.segunda(b0(e.p(i * 0.93 + 3e-3, s * 0.92, 8e-3), e.n, [[0, 0], [0.022, 0], [0.014, 0.022], [0, 0.03]], 5));
} }, { op: "eclipse", rotulo: "Escudo do eclipse", cor: "@pele", cores: { segunda: Fn, preto: "#0b0a11" }, faz(a46) {
  let e = a46.m.escudo, t = a46.em("Escudo"), o = (s, i, c, l = 8e-3, A = 0) => u0(e.p(A, 0, i), e.v, e.u, s, c, l), r = 0.42, n = (s, i = 14) => Be(i + 1, 0, H0 * 2, (c) => [Math.cos(c) * s, Math.sin(c) * s]).slice(0, i);
  t.preto(o(n(r * 0.94), -0.024, 0.016, 6e-3)), t.principal(o(n(r), 0, 0.034, 0.012), o(n(r * 0.66, 10), 0.028, 0.03, 0.014)), t.segunda(o([...Be(15, -0.5, H0 + 0.5, (s) => [Math.cos(s) * (r + 0.05), -Math.sin(s) * (r + 0.05)]), ...Be(13, H0 + 0.36, -0.36, (s) => [Math.cos(s) * r * 0.86, -Math.sin(s) * r * 0.86 + 0.07])], 0.024, 0.036, 0.01));
  for (let s = 0; s < 7; s++) {
    let i = H0 * (0.12 + s / 6 * 0.76), c = e.v.clone().multiplyScalar(Math.cos(i)).addScaledVector(e.u, -Math.sin(i)), l = s === 3 ? 0.24 : 0.15;
    t.segunda(u0(O(e.p(0, 0, 0.012), c, r + 0.03), c.clone().cross(e.n), c, [[-0.032, 0], [0.032, 0], [0, l]], 0.018, 6e-3));
  }
  $0((s) => t.segunda(u0(O(e.p(0.02, s * 0.1, 0), e.u, r * 0.75), e.v, e0(e.u.x, e.u.y, e.u.z).addScaledVector(e.v, s * 0.18).normalize(), [[-0.05, 0], [0.05, 0], [0, 0.32]], 0.02, 8e-3))), t.energia(o(n(0.085, 8), 0.05, 0.03, 0.012), ...Be(6, 0.3, H0 * 2 - 0.75, (s) => o([[-6e-3, 0.12], [6e-3, 0.12], [2e-3, 0.24], [-2e-3, 0.24]].map(([i, c]) => [i * Math.cos(s) - c * Math.sin(s), i * Math.sin(s) + c * Math.cos(s)]), 0.046, 0.012, 0)));
} }], machado: [{ op: "foice", rotulo: "Foice do ceifador", cor: "@pele", cores: { segunda: Fn, couro: y4 }, faz(a46) {
  let e = a46.em("Lanca"), { P: t, lamina: o, cabo: r } = Ix;
  e.junta(r(-1.46, 0.9, 0.027, 0.025, 7)), e.couro(r(-0.16, 0.16, 0.033, 0.033), r(-0.78, -0.5, 0.033, 0.033)), e.segunda(...[-1.3, -0.84, -0.44, 0.2, 0.5].map((n) => b0(t(0, 0, n), _0, [[0, 0], [0.037, 0], [0.041, 0.02], [0.037, 0.04], [0, 0.04]], 7)), b0(t(0, 0, -1.44), y(0, 0, -1), [[0, 0], [0.036, 0], [0.03, 0.03], [0, 0.12]], 5)), e.principal(o([[-0.05, 0.98], [0.12, 1.02], [0.34, 0.98], [0.54, 0.84], [0.68, 0.6], [0.72, 0.36], [0.6, 0.56], [0.46, 0.7], [0.3, 0.79], [0.14, 0.8], [-0.05, 0.76]], 0.018, 0.012)), e.segunda(o([[0.72, 0.36], [0.6, 0.56], [0.46, 0.7], [0.3, 0.79], [0.14, 0.8], [0.14, 0.835], [0.31, 0.825], [0.48, 0.735], [0.625, 0.58]], 8e-3, 4e-3)), e.energia(o([[0.04, 0.9], [0.2, 0.925], [0.36, 0.895], [0.52, 0.775], [0.6, 0.65], [0.5, 0.755], [0.35, 0.865], [0.2, 0.895]], 0.045, 0)), e.segunda(o([[0.042, 0.7], [0.06, 0.84], [0.075, 1.02], [0.03, 1.06], [0, 1.24], [-0.034, 1.05], [-0.12, 1.02], [-0.27, 0.86], [-0.13, 0.91], [-0.058, 0.85], [-0.042, 0.7]], 0.05, 0.012)), e.energia(...[1, -1].map((n) => b0(t(-0.01, 0.034 * n, 0.9), y(0, n, 0), [[0, 0], [0.032, 0], [0.024, 0.014], [0, 0.026]], 5)));
} }, { op: "cristal", rotulo: "Machado de cristal", de: "cristal", cor: "@energia", cores: { segunda: Fn, couro: y4 }, faz(a46) {
  let e = a46.em("Lanca"), { P: t, lamina: o, cabo: r } = Ix;
  e.junta(r(-1.46, 0.86, 0.028, 0.027, 7)), e.couro(r(-0.16, 0.16, 0.034, 0.034), r(-0.78, -0.5, 0.034, 0.034)), e.segunda(...[-1.26, -0.84, -0.44, 0.22].map((n) => b0(t(0, 0, n), _0, [[0, 0], [0.038, 0], [0.042, 0.02], [0.038, 0.04], [0, 0.04]], 7)), b0(t(0, 0, -1.44), y(0, 0, -1), [[0, 0], [0.036, 0], [0.03, 0.03], [0, 0.12]], 5), o([[-0.045, 0.36], [0.05, 0.36], [0.085, 0.5], [0.085, 0.66], [0.04, 0.78], [-0.04, 0.78], [-0.07, 0.66], [-0.07, 0.5]], 0.07, 0.014));
  for (let [n, s, i, c] of [[0.86, 0.36, 0.062, 0.72], [1.16, 0.43, 0.074, 0.65], [1.46, 0.46, 0.08, 0.57], [1.78, 0.42, 0.072, 0.49], [2.12, 0.33, 0.058, 0.42], [-1.45, 0.26, 0.05, 0.6], [-1.95, 0.17, 0.036, 0.5], [-0.95, 0.16, 0.036, 0.69], [0.02, 0.36, 0.042, 0.72]]) e.principal(xo(t(Math.sin(n) * 0.05, 0, c), e0(-Math.sin(n), 0, Math.cos(n)), s, i, 5));
  e.energia(...[1, -1].map((n) => b0(t(0.01, 0.045 * n, 0.57), y(0, n, 0), [[0, 0], [0.034, 0], [0.024, 0.016], [0, 0.028]], 5)));
} }] };
var us = /^(Spine|Hips|Neck)/, UH = /^(Hips|Spine)$/, Wr0 = /^(Head|Mandibula)$/, bm = y(0, 0, -1), bo = { segunda: "@rosto", junta: "@junta", corda: u5, metal: X2, couro: _d, osso: vp, folha: p5 }, OH = (a46, e = 2.43, t = 0.05, o = 0.02) => a46.em("Head", { em: y(a46.cx, e, o), anima: (r, n, s) => {
  let i = s.gato?.ninho || 0;
  r.rotation.set(-0.05, 0, t * (1 - i) - 0.42 * i + Math.sin(n * 1.1) * 8e-3), r.position.set(a46.cx + 0.03 * i, e + 0.012 * i, o);
} }), IH = (a46, e, t, o = 0) => Be(a46, 0, H0 * 2 * (a46 - 1) / a46, (r) => y(Math.sin(r + o) * e, t, Math.cos(r + o) * e)), $E = (a46, e, t, o, r = 0.01) => {
  let n = y(0, 0, o);
  return O(a46.sobre(y(a46.cx + e, t, 0), n, us).p, n, r);
}, _8 = (a46, e, [t, o], [r, n], s, i) => Be(s, 0, 1, (c) => $E(a46, t + (r - t) * c, o + (n - o) * c, e, i)), Ux = (a46, e, t, o) => $t((r, n) => {
  let s = Math.min(a46.length - 2, Math.floor(n * (a46.length - 1))), i = a46[s].clone().lerp(a46[s + 1], n * (a46.length - 1) - s), c = a46[s + 1].clone().sub(a46[s]).normalize(), l = c.cross(y(0, 0, e)).normalize();
  return O(i, l, (r - 0.5) * t);
}, 1, a46.length - 1, o), BH = (a46, e, t, o, r = 0.2) => {
  for (let s = 0; s < e; s++) {
    let i = (s / (e - 1) - 0.5) * 0.52, c = O(a46.sobre(y(a46.cx + i, 2.17 - Math.abs(i) * 0.1, -0.2), bm, /Spine2|Shoulder|Arm/).p, bm, 0.022), l = null;
    t.forEach((A, p) => {
      let u = a46.em("Spine2", { em: p ? y(0, -t[p - 1], 0) : c, pai: l, anima: (d, f, x) => {
        let M = Math.min(1, x.vel / 5.5);
        d.rotation.set((p ? 0.03 : 0.17) + M * (p ? 0.22 : 0.48) + Math.sin(f * (1.6 + M * 5) - p * 0.8 + s * 0.5) * (0.03 + M * 0.05), 0, i * (p ? 0.05 : r) + Math.sin(f * 1.1 + s) * 0.015);
      } });
      o(u, s, p, 0.52 / (e - 1) / 2 + 0.014 + p * 0.01, A, p === t.length - 1), l = u;
    });
  }
}, Hx = (a46, e, t, o) => e.forEach((r, n) => {
  let s = y(Math.sin(r), 0, Math.cos(r)), i = O(a46.sobre(y(a46.cx, t, 0), s, UH).p, s, 0.024);
  o(a46.em("Hips", { em: i, anima: Ft(s.z, r, s.x) }), s, y(s.z, 0, -s.x), n, r);
}), XE = [-0.75, -0.38, 0, 0.38, 0.75, 1.2, 1.6, 2, 2.45, 2.85, 3.25, 3.65, 4.05], Gx = (a46, e, t, o = 0.014) => {
  let r = y(a46.cx, e, 0.01), n = a46.volta(r, j, 18, { serve: us, folga: o });
  return { c: r, v: n, g: tt(n, r, j, t), f: Math.max(...n.map((s) => s.z)) };
}, LA = (a46, e, t, o, r, n, s = 0.2) => a46.volta(e, t, r, { serve: o, folga: n, R: s }), VH = (a46, e, t, o) => [b0(a46, e, [[0, 0], [t, 0], [t, o * 0.62], [t * 0.86, o * 0.66]], 6), b0(O(a46, e, o * 0.64), e, [[t * 0.82, 0], [t * 0.7, o * 0.18], [0, o * 0.36]], 6)], Wx = (a46, e = "Right") => {
  let t = a46.r[e + "Arm"], o = e === "Left" ? 1 : -1, r = a46.em(e + "Arm"), n = xa(5), s = new RegExp(`${e}(Arm|Shoulder)|Spine2`);
  for (let [i, c, l] of [[-0.05, 15, 0.17], [0.03, 13, 0.15]]) for (let A = 0; A < c; A++) {
    let p = (A / (c - 1) * 2 - 1) * 1.75, u = y(t.x - o * i, t.y, t.z), d = y(0, Math.cos(p), Math.sin(p)), f = a46.sobre(u, d, s, 0.45).p;
    r.corda(b0(O(f, d, 4e-3), e0(o, d.y * (0.25 + 0.3 * n()), d.z * (0.25 + 0.3 * n())), [[9e-3, -0.05], [95e-4, 0], [7e-3, l * 0.6], [0, l * (0.8 + 0.4 * n())]], 3));
  }
}, HH = { cartola: [{ op: "bruxo", rotulo: "Chap\xE9u de feiticeiro", de: "pano", cor: "#2c2438", cores: { ...bo, metal: Xr, segunda: "#5a3a24" }, faz(a46) {
  let e = OH(a46), t = 12, o = (n) => 0.35 + 0.03 * Math.sin(n * 3 + 1), r = (n) => -0.035 + 0.035 * Math.sin(n * 2 + 0.6);
  e.principal($t((n, s) => {
    let i = -n * H0 * 2, c = 0.13 + (o(i) - 0.13) * s;
    return y(Math.sin(i) * c, 0.02 + (r(i) - 0.02) * s * s, Math.cos(i) * c);
  }, t * 2, 3, 0.02), B0([y(0, 0, 0), y(0, 0.13, -4e-3), y(0.018, 0.25, -0.02), y(0.05, 0.35, -0.06), y(0.045, 0.4, -0.15), y(0.01, 0.4, -0.235)], [0.172, 0.135, 0.1, 0.066, 0.04, 2e-3], { n: 9 })), e.couro(tt(IH(9, 0.172, 0.035), y(0, 0.035, 0), j, [[-0.026, -0.01], [-0.026, 0.012], [0.026, 0], [0.026, -0.02]])), e.metal(u0(y(0, 0.036, 0.186), q0, e0(0, 1, -0.28), [[-0.045, -0.038], [0.045, -0.038], [0.045, 0.038], [-0.045, 0.038]], 0.016, 5e-3)), e.energia(u0(y(0, 0.036, 0.197), q0, e0(0, 1, -0.28), [[-0.024, -0.018], [0.024, -0.018], [0.024, 0.018], [-0.024, 0.018]], 0.01, 1e-3)), e.segunda(u0(y(0.095, 0.16, 0.088), e0(0.68, 0.05, -0.72), e0(-0.18, 1, -0.2), [[-0.038, -0.035], [0.034, -0.04], [0.04, 0.03], [-0.03, 0.038]], 0.014, 3e-3));
  for (let n of [-0.03, -0.01, 0.012, 0.032]) e.corda(ct(y(0.095 + n * 0.68, 0.19, 0.098 - n * 0.72), y(0.092 + n * 0.68, 0.215, 0.09 - n * 0.72), 45e-4, 45e-4, 4));
} }, { op: "palha", rotulo: "Chap\xE9u de palha desfiado", de: "corda", cor: uf, cores: { ...bo, pano: "#7a2a20", couro: Dc }, faz(a46) {
  let e = OH(a46, 2.425, 0.07), t = xa(12), o = 12;
  e.principal($t((r, n) => {
    let s = -r * H0 * 2, i = 0.13 + 0.2 * n;
    return y(Math.sin(s) * i, 0.03 - 0.055 * n * n + 0.012 * Math.sin(s * 3), Math.cos(s) * i);
  }, o * 2, 3, 0.02), b0(y(0, 0, 0), j, [[0.166, 0], [0.16, 0.1], [0.128, 0.165], [0.05, 0.2], [0, 0.2]], o));
  for (let r = 0; r < 46; r++) {
    let n = r / 46 * H0 * 2 + t() * 0.12, s = y(Math.sin(n), 0, Math.cos(n));
    e.principal(b0(y(s.x * 0.31, -0.02 + 0.012 * Math.sin(n * 3), s.z * 0.31), e0(s.x, -0.3 + t() * 0.45, s.z), [[9e-3, 0], [7e-3, 0.04], [0, 0.07 + t() * 0.06]], 3));
  }
  for (let r = 0; r < 9; r++) e.principal(b0(y(0.03 * Math.sin(r * 2.1), 0.185, 0.03 * Math.cos(r * 2.1)), e0(Math.sin(r * 2.1) * 0.7, 1, Math.cos(r * 2.1) * 0.7), [[8e-3, 0], [6e-3, 0.05], [0, 0.09 + t() * 0.05]], 3));
  e.pano(tt(IH(12, 0.166, 0.05), y(0, 0.05, 0), j, [[-0.024, -6e-3], [-0.024, 0.01], [0.024, 8e-3], [0.024, -8e-3]])), e.couro(u0(y(0.15, 0.05, 0.09), e0(0.5, 0, 0.86).cross(j).negate(), e0(0.45, 1, -0.35), qr(0.26, 0.036), 0.01, 3e-3), u0(y(0.158, 0.045, 0.07), e0(0.5, 0, 0.86).cross(j).negate(), e0(0.75, 0.75, -0.5), qr(0.19, 0.03), 0.01, 3e-3)), e.energia(pt(y(0.153, 0.055, 0.088), 0.02, 0));
} }, { op: "abobora", rotulo: "Cabe\xE7a de ab\xF3bora", de: "pano", cor: Cl, cores: bo, faz(a46) {
  let e = a46.em("Head"), t = $2(y(a46.cx, 2.4, 0.028), 0.262, { n: 9, alto: 0.84, grande: 1.06, boca: -0.27 });
  e.principal(t.casca), e.energia(t.cara), e.preto(t.fundo), e.folha(t.talo, B0(Be(12, 0, 1, (o) => y(a46.cx + 0.05 + 0.13 * o + 0.03 * Math.cos(o * 13), 2.615 - 0.05 * o + 0.03 * Math.sin(o * 13), 0.04 + 0.06 * o)), [0.011, 9e-3, 3e-3], { n: 4 }), u0(y(a46.cx - 0.03, 2.606, 0.06), e0(1, 0, 0.5), e0(-0.6, -0.12, 1), [[-0.02, 0], [0.02, 0], [0.075, 0.05], [0.05, 0.09], [0.066, 0.13], [0, 0.17], [-0.066, 0.13], [-0.05, 0.09], [-0.075, 0.05]], 0.012, 2e-3)), e.corda(...Be(20, 0, H0 * 1.9, (o) => {
    let r = y(Math.sin(o), 0, Math.cos(o));
    return b0(y(a46.cx + r.x * 0.125, 2.245, 0.02 + r.z * 0.115), e0(r.x * 0.75, -1, r.z * 0.75), [[9e-3, -0.02], [7e-3, 0.05], [0, 0.1 + 0.03 * Math.sin(o * 7)]], 3);
  }));
} }, { op: "galhos", rotulo: "Coroa de galhos", de: "madeira", cor: "#3b2a20", cores: { ...bo, pano: Dc }, faz(a46) {
  let e = a46.em("Head"), t = y(a46.cx, 2.445, 0.02), o = a46.volta(t, j, 14, { serve: Wr0, folga: 0.012, R: 0.4 }), r = xa(21);
  for (let n of [0, 1]) e.principal(B0(o.map((s, i) => O(s, j, 0.016 * Math.sin(i * 1.35 + n * H0))), 0.0165, { n: 5, fecha: true, liso: 2 }));
  o.forEach((n, s) => {
    let i = n.clone().sub(t).normalize(), c = 0.12 + (s % 3 ? 0.03 : 0.12) + r() * 0.04, l = e0(i.x * 0.35, 1, i.z * 0.35), A = O(n, l, c * 0.55), p = O(O(n, l, c), i, 0.02 + r() * 0.03);
    if (e.principal(B0([n, O(A, i, 0.014), p], [0.015, 0.011, 1e-3], { n: 4 })), s % 3 === 0) {
      let u = i.clone().cross(j);
      e.principal(B0([A, O(O(A, u, 0.03), j, 0.035), O(O(A, u, 0.036), j, 0.08)], [9e-3, 6e-3, 1e-3], { n: 4 }), B0([O(A, j, -0.02), O(O(A, u, -0.03), j, 0.02)], [8e-3, 1e-3], { n: 4 }));
    } else s % 3 === 1 && e.energia(pt(O(n, i, 0.018), 0.018, 0));
  }), $0((n) => [0, 1, 2].forEach((s) => e.pano(u0(y(a46.cx + n * 0.155, 2.45, -0.01 - s * 0.03), e0(0, 0.35, 1), e0(n * (0.55 + s * 0.15), 0.75 - s * 0.2, -0.5), qr(0.23 - s * 0.025, 0.032), 9e-3, 3e-3))));
} }, { op: "carneiro", rotulo: "Caveira de carneiro", de: "osso", cor: vp, cores: { ...bo, segunda: "#4a3a30" }, faz(a46) {
  let e = a46.em("Head"), t = (r, n, s) => y(a46.cx + r, n, s), o = (r, n, s) => u0(t(0, 2.5, n), q0, e0(0, 0.6, -0.8), r, s, 0.014);
  e.principal(o([[-0.07, -0.13], [0.07, -0.13], [0.13, -0.03], [0.145, 0.07], [0.09, 0.15], [-0.09, 0.15], [-0.145, 0.07], [-0.13, -0.03]], 0.09, 0.07), u0(t(0, 2.448, 0.232), q0, e0(0, 0.72, -0.69), [[-0.026, -0.07], [0.026, -0.07], [0.052, 0], [0.058, 0.07], [-0.058, 0.07], [-0.052, 0]], 0.046, 0.012)), $0((r) => {
    e.preto(u0(t(r * 0.077, 2.497, 0.158), q0, e0(0, 0.6, -0.8), [[-0.03, -0.02], [0.03, -0.024], [0.034, 0.02], [-0.02, 0.026]], 0.03, 2e-3)), e.energia(u0(t(r * 0.077, 2.503, 0.168), q0, e0(0, 0.6, -0.8), [[-0.012, -7e-3], [0.012, -7e-3], [0.012, 7e-3], [-0.012, 7e-3]], 0.03, 1e-3));
    let n = Be(15, 0, 1, (s) => {
      let i = 1.5 + s * 5.4, c = 0.125 * (1 - s * 0.55);
      return t(r * (0.2 + 0.1 * s + 0.02 * Math.sin(s * 3)), 2.475 + Math.sin(i) * c, -5e-3 - Math.cos(i) * c);
    });
    e.segunda(B0([t(r * 0.09, 2.56, -0.01), ...n], [0.05, 0.05, 0.049, 0.048, 0.046, 0.044, 0.042, 0.039, 0.036, 0.032, 0.028, 0.024, 0.019, 0.014, 8e-3, 1e-3], { n: 6 })), [2, 4, 6, 8].forEach((s) => e.principal(Ze(n[s], n[s + 1].clone().sub(n[s - 1]), 0.047 - s * 12e-4, 65e-4, 6)));
  });
} }], colar: [{ op: "cachecol", rotulo: "Cachecol esfarrapado", de: "pano", cor: "#6e2a1c", cores: { ...bo, segunda: "#8f5a30" }, faz(a46) {
  let e = y(a46.cx, 2.2, -5e-3), t = e0(0, 1, 0.18), o = 16, r = a46.volta(e, t, o, { serve: /^(Neck|Spine2|Head)$/, folga: 0.028, R: 0.3 }).map((s) => {
    let i = s.clone().sub(e), c = Math.min(0.175, Math.max(0.12, i.length()));
    return O(e, i.normalize(), c);
  }), n = a46.em("Neck");
  for (let [s, i, c] of [[0.032, 0.041, 0], [-0.026, 0.047, 2]]) r.forEach((l, A) => {
    let p = r[(A + 1) % o], u = O(l, t, s), d = O(p, t, s);
    n[(A + c) % 5 ? "principal" : "segunda"](ct(O(u, d.clone().sub(u), -0.08), O(d, d.clone().sub(u), 0.08), i, i, 7));
  });
  for (let [s, i, c, l] of [[0.085, 0.165, 0.5, 0], [0.13, 0.15, 0.36, 1.3]]) {
    let A = null, p = 3, u = c / p, d = y(a46.cx + s, 2.15, 0);
    d.z = Math.max(i, a46.sobre(y(d.x, 1.98, 0), _0, us).p.z + 0.02);
    for (let f = 0; f < p; f++) {
      let x = a46.em("Spine2", { em: f ? y(0, -u, 0) : d, pai: A, anima: (R, _, E) => {
        let g = Math.min(1, E.vel / 5);
        R.rotation.set((f ? 0.03 : -0.05) + Math.sin(_ * (1.7 + g * 5) + l - f * 0.8) * (0.025 + g * 0.07) * (f ? 1 : 0.6), 0, Math.sin(_ * 1.2 + l - f) * 0.03);
      } }), M = 0.043 + f * 5e-3;
      if (x[f === 1 ? "segunda" : "principal"](u0(y(0, 0, f * 2e-3), q0, y(0, -1, 0), [[-M, -0.01], [M, -0.01], [M + 4e-3, u], [-M - 4e-3, u]], 0.022, 6e-3)), f === p - 1) for (let R = 0; R < 7; R++) x.principal(b0(y((R - 3) * 0.0155, -u + 6e-3, 0), e0((R - 3) * 0.05, -1, 0), [[75e-4, 0], [6e-3, 0.04], [0, 0.07 + 0.02 * Math.sin(R * 2)]], 3));
      A = x;
    }
  }
} }, { op: "penas", rotulo: "Gola de penas", de: "pano", cor: Dc, cores: bo, faz(a46) {
  let e = a46.em("Spine2"), t = xa(3), o = /^(Neck|Spine2|LeftShoulder|RightShoulder|LeftArm|RightArm)$/;
  for (let [n, s, i, c, l] of [[22, 2.105, 0.19, 0.19, 0.62], [20, 2.14, 0.17, 0.15, 0.42], [17, 2.175, 0.14, 0.115, 0.1]]) for (let A = 0; A < n; A++) {
    let p = A / n * H0 * 2 + t() * 0.1, u = y(Math.sin(p), 0, Math.cos(p)), d = Math.max(0, -u.z), f = y(a46.cx + u.x * c * 1.15, s, -0.02 + u.z * c), x = a46.sobre(f, e0(u.x * 0.3, 1, u.z * 0.7), o, 0.5), M = O(x.p, x.n, 0.01), R = e0(u.x * 1.1, -l + d * 0.9 + x.n.y * -0.2, u.z * (1 + d * 0.2)), _ = R.clone().cross(y(0, 1, 0)).normalize();
    e.principal(u0(M, _, R, qr(i * (0.85 + 0.3 * t()), 0.034), 0.01, 3e-3));
  }
  let r = O(a46.sobre(y(a46.cx, 2.09, 0), _0, us).p, _0, 0.035);
  e.metal(u0(r, q0, j, Dt(0.036, 6), 0.024, 6e-3)), e.energia(u0(O(r, _0, 0.013), q0, j, [[0, -0.024], [0.014, 0], [0, 0.024], [-0.014, 0]], 0.012, 1e-3));
} }, { op: "aboborinhas", rotulo: "Colar de aboborinhas", de: "pano", cor: Cl, cores: bo, faz(a46) {
  let e = Be(13, -1, 1, (r) => {
    let n = Math.sin(r * 1.45) * 0.2, s = 2.21 - 0.2 * Math.cos(r * 1.5) ** 1.2 - 0.02, i = a46.sobre(y(a46.cx + n, s, 0), e0(n * 0.8, 0.25, 1), /^(Spine2|Neck|LeftShoulder|RightShoulder)$/);
    return O(i.p, e0(n, 0.2, 1), 0.014);
  }), t = a46.em("Spine2"), o = Be(5, 1, -1, (r) => y(a46.cx + r * 0.12, 2.235, -0.1 - 0.045 * (1 - r * r)));
  t.corda(Ta([...e, ...o], 0.0125, { fecha: true, n: 5, liso: 2 })), [2, 4, 6, 8, 10].forEach((r, n) => {
    let s = r === 6, i = a46.em("Spine2", { em: O(e[r], _0, 0.012), anima: (A, p, u) => {
      let d = Math.min(1, u.vel / 5);
      A.rotation.set(Math.sin(p * (2 + d * 6) + n) * (0.05 + d * 0.13), 0, Math.sin(p * 1.6 + n) * 0.06);
    } });
    if (n % 2) {
      i.osso(b0(y(0, 0.012, 4e-3), y(0, -1, 0), [[0, 0], [0.013, 4e-3], [0.017, 0.022], [9e-3, 0.055], [0, 0.085]], 5));
      return;
    }
    let c = s ? 0.062 : 0.043, l = $2(y(0, -c * 1.15, c * 0.55), c, { n: 7, grande: 1.2 });
    i.principal(l.casca), i.energia(l.cara), i.preto(l.fundo), i.folha(l.talo);
  });
} }], cruz: [{ op: "correntes", rotulo: "Correntes cruzadas", de: "metal", cor: "#6a6870", cores: bo, faz(a46) {
  let e = a46.naPele(us, true);
  $0((r) => {
    for (let n of [1, -1]) e.principal(...Mo(_8(a46, n, [r * 0.2, 2.13], [-r * 0.21, 1.64], 13, 0.02), 0.04, 0.0185, 68e-4));
  });
  let t = $E(a46, 0, 1.885, 1, 0.034), o = a46.naPele(us, false, t);
  o.segunda(b0(t, _0, [[0, 0], [0.058, 0], [0.05, 0.022], [0, 0.022]], 8)), o.preto(u0(O(t, _0, 0.022), q0, j, [[-0.012, -0.03], [0.012, -0.03], [7e-3, 4e-3], [0.014, 0.02], [0, 0.032], [-0.014, 0.02], [-7e-3, 4e-3]], 8e-3, 0)), o.energia(u0(O(t, _0, 0.024), q0, j, [[-5e-3, -0.022], [5e-3, -0.022], [4e-3, 0.02], [-4e-3, 0.02]], 0.01, 0));
} }, { op: "bandoleira", rotulo: "Bandoleira de pesadelos", de: "couro", cor: _d, cores: { ...bo, metal: Xr }, faz(a46) {
  let e = _8(a46, 1, [0.2, 2.13], [-0.2, 1.62], 13, 6e-3), t = _8(a46, -1, [0.2, 2.13], [-0.2, 1.62], 9, 6e-3);
  a46.naPele(us, true).principal(Ux(e, 1, 0.075, 0.016), Ux(t, -1, 0.075, 0.016));
  let r = a46.sobre(y(a46.cx + 0.2, 2.1, -0.02), j, /Spine2|Left/).p;
  a46.em("Spine2").principal(B0([e[0], O(r, j, 0.012), t[0]], 0.022, { n: 4, achata: 0.5 }));
  for (let n = 1; n < 12; n++) {
    let s = e[n], i = e[Math.min(12, n + 1)].clone().sub(e[n - 1]).normalize(), c = i.clone().cross(_0).normalize(), l = c.y > 0 ? c : c.clone().negate(), A = a46.naPele(us, false, s), [p, u] = VH(O(O(s, l, -0.045), _0, 0.024), l, 0.0125, 0.105);
    A.metal(p), A.energia(u), A.couro(ct(O(O(s, i, -0.017), _0, 0.026), O(O(s, i, 0.017), _0, 0.026), 0.015, 0.015, 5));
  }
} }, { op: "suspensorios", rotulo: "Suspens\xF3rios de lavrador", de: "couro", cor: "#6e4327", cores: { ...bo, metal: Xr }, faz(a46) {
  let e = a46.naPele(us, true);
  $0((r) => {
    let n = _8(a46, 1, [r * 0.16, 2.14], [r * 0.115, 1.6], 11, 6e-3), s = _8(a46, -1, [r * 0.16, 2.14], [-r * 0.1, 1.6], 11, 6e-3), i = a46.sobre(y(a46.cx + r * 0.16, 2.1, -0.02), j, /Spine2|Shoulder|Neck/).p;
    e.principal(Ux(n, 1, 0.052, 0.013), Ux(s, -1, 0.052, 0.013)), a46.em("Spine2").principal(B0([n[0], O(i, j, 0.01), s[0]], 0.02, { n: 4, achata: 0.5 }));
    for (let [c, l] of [[3, 0.034], [9, 0.026]]) {
      let A = O(n[c], _0, 0.016), p = a46.naPele(us, false, A);
      p.metal(c === 3 ? u0(A, q0, j, [[-l, -l], [l, -l], [l, l], [-l, l]], 0.012, 4e-3) : b0(A, _0, [[0, 0], [l, 0], [l * 0.8, 0.012], [0, 0.014]], 8)), c === 3 && p.energia(u0(O(A, _0, 7e-3), q0, j, [[-l * 0.5, -l * 0.5], [l * 0.5, -l * 0.5], [l * 0.5, l * 0.5], [-l * 0.5, l * 0.5]], 6e-3, 0));
    }
  });
  let t = $E(a46, 0, 1.98, 1, 0.012);
  a46.naPele(us, false, t).segunda(u0(t, q0, j, [[-0.12, -0.02], [0.12, -0.02], [0.12, 0.02], [-0.12, 0.02]], 0.014, 4e-3));
} }], ombreira: [{ op: "corvo", rotulo: "Corvo de estima\xE7\xE3o", de: "pano", cor: Dc, cores: { ...bo, metal: "#6a6058" }, faz(a46) {
  let e = a46.r.LeftArm, t = /Left(Arm|Shoulder)|Spine2/, o = (n, s) => {
    let i = (n * 2 - 1) * (0.62 + 0.12 * Math.sin(s * 9)), c = y(e.x - 0.13 + s * 0.17, e.y - 0.02, e.z), l = y(0, Math.cos(i), Math.sin(i));
    return O(a46.sobre(c, l, t, 0.45).p, l, 0.014);
  };
  a46.naPele(t, true).couro($t(o, 5, 3, 0.012));
  for (let [n, s] of [[0.1, 0.12], [0.9, 0.12], [0.1, 0.88], [0.9, 0.88]]) a46.naPele(t, false, o(n, s)).metal(pt(O(o(n, s), j, 0.014), 0.011, 0));
  df(a46, "LeftShoulder", O(o(0.5, 0.42), j, 0.014), 0.3, 1.25), Wx(a46, "Left"), Wx(a46);
} }, { op: "abobora", rotulo: "Ombreira de ab\xF3bora", de: "pano", cor: Cl, cores: bo, faz(a46) {
  let e = a46.r.LeftArm, t = a46.em("LeftShoulder"), o = $2(y(e.x - 0.02, e.y - 5e-3, e.z + 0.012), 0.205, { n: 9, alto: 0.86, de: -0.28, ate: 1, frente: e0(0.72, 0, 0.69), grande: 0.95, boca: -0, cara: false });
  t.principal(o.casca), t.folha(o.talo);
  let r = e0(0.72, 0.16, 0.69), n = j.clone().cross(r).normalize(), s = r.clone().cross(n), i = y(e.x - 0.02, e.y - 5e-3, e.z + 0.012), c = (l, A, p) => {
    let u = i.clone().addScaledVector(n, l).addScaledVector(s, A), d = Math.sqrt(Math.max(0, 0.205 ** 2 - l * l - A * A)) * 0.93;
    t.energia(u0(O(u, r, d), n.clone().addScaledVector(r, -l / 0.24).normalize(), s, p, 0.03, 1e-3));
  };
  for (let l of [1, -1]) c(l * 0.07, 0.075, [[-0.034, -0.02], [0.034, -0.026], [0.03 * l, 0.036]]);
  c(0, 5e-3, [[-0.085, 0.024], [-0.05, 4e-3], [-0.025, 0.012], [0, -4e-3], [0.025, 0.012], [0.05, 4e-3], [0.085, 0.024], [0.05, -0.036], [0.02, -0.022], [0, -0.04], [-0.02, -0.022], [-0.05, -0.036]]), Wx(a46);
} }, { op: "foices", rotulo: "Ombreira de foices", de: "metal", cor: X2, cores: { ...bo, segunda: "#8f8c94" }, faz(a46) {
  let e = a46.r.LeftArm, t = /Left(Arm|Shoulder)|Spine2/, o = a46.em("LeftShoulder");
  for (let r = 2; r >= 0; r--) {
    let n = (l, A) => {
      let p = (l * 2 - 1) * (1.35 - r * 0.1), u = y(e.x - 0.1 + (r + A * 1.15) * 0.095, e.y - 0.02, e.z), d = y(0, Math.cos(p), Math.sin(p));
      return O(a46.sobre(u, d, t, 0.45).p, d, 0.05 - r * 0.013 + 0.012 * A);
    };
    o.principal($t(n, 8, 1, 0.018));
    let s = n(0.5, 0.5), i = e0(0.25 + r * 0.2, 1, 0), c = e0(1, 0, 0);
    o.segunda(u0(O(s, j, -0.01), c, i, [[-0.035, 0], [0.035, 0], [0.05, 0.08], [0.1, 0.16], [0.18, 0.2], [0.07, 0.205], [0, 0.15], [-0.03, 0.07]].map(([l, A]) => [l * (1 - r * 0.12), A * (1 - r * 0.12)]), 0.016, 7e-3)), o.energia(B0(Be(7, 0.08, 0.92, (l) => O(n(l, 1), y(0, Math.cos((l * 2 - 1) * 1.3), Math.sin((l * 2 - 1) * 1.3)), 0.012)), 55e-4, { n: 4 }));
  }
  Wx(a46);
} }], bracal: [{ op: "faixas", rotulo: "Faixas de estopa", de: "pano", cor: "#8a7a5c", cores: bo, faz(a46) {
  $0((e, t) => {
    let o = a46.r[t + "ForeArm"], r = a46.em(t + "ForeArm"), n = new RegExp(`^${t}ForeArm$`);
    for (let c = 0; c < 6; c++) {
      let l = y(o.x + e * (0.05 + c * 0.049), o.y, o.z), A = e0(e, c % 2 ? 0.22 : -0.16, c % 2 ? -0.12 : 0.2), p = LA(a46, l, A, n, 10, 8e-3 + c % 2 * 4e-3);
      r[c === 3 ? "segunda" : "principal"](tt(p, l, A, [[-0.035, -4e-3], [-0.035, 9e-3], [0.035, 9e-3], [0.035, -4e-3]]));
    }
    let s = y(o.x + e * 0.33, o.y - 0.05, o.z - 0.02);
    a46.em(t + "ForeArm", { em: s, anima: hf(e) }).principal(u0(y(0, -0.07, 0), q0, j, [[-0.02, -0.08], [-4e-3, -0.06], [0.02, -0.09], [0.017, 0.08], [-0.017, 0.08]], 8e-3, 2e-3));
  });
} }, { op: "ferro", rotulo: "Bra\xE7ais de ferro", de: "metal", cor: X2, cores: { ...bo, segunda: Xr }, faz(a46) {
  $0((e, t) => {
    let o = a46.r[t + "ForeArm"], r = a46.em(t + "ForeArm"), n = new RegExp(`^${t}ForeArm$`), s = (c) => y(o.x + e * c, o.y, o.z), i = [0.06, 0.17, 0.3].map((c) => LA(a46, s(c), q0, n, 10, 0.014));
    r.principal($t((c, l) => {
      let A = Math.min(1, Math.floor(l * 2)), p = l * 2 - A, u = Math.floor(c * 10) % 10, d = c * 10 - Math.floor(c * 10), f = (x) => x[u].clone().lerp(x[(u + 1) % 10], d);
      return f(i[A]).lerp(f(i[A + 1]), p);
    }, 10, 2, 0.014));
    for (let c of [0.055, 0.31]) r.segunda(tt(LA(a46, s(c), q0, n, 10, 0.022), s(c), q0, [[-0.014, -6e-3], [-0.014, 0.012], [0.014, 0.012], [0.014, -6e-3]]));
    for (let [c, l] of [[0.13, 0.06], [0.2, 0.075], [0.265, 0.055]]) {
      let A = e0(0, 0.35, -1), p = a46.sobre(s(c), A, n, 0.4).p;
      t === "Right" && r.principal(b0(O(p, A, 0.018), A, [[0, 0], [0.024, 0], [0.018, 0.02], [0, l + 0.02]], 5)), r.energia(b0(O(a46.sobre(s(c), j, n, 0.4).p, j, 0.024), j, [[0, 0], [0.012, 0], [8e-3, 8e-3], [0, 9e-3]], 6));
    }
  });
} }, { op: "palha", rotulo: "Punhos de palha", de: "corda", cor: uf, cores: bo, faz(a46) {
  $0((e, t) => {
    let o = a46.r[t + "ForeArm"], r = a46.em(t + "ForeArm"), n = new RegExp(`^${t}ForeArm$`), s = xa(6 + e);
    for (let [i, c, l, A] of [[0.3, e, 22, 0.14], [0.07, -e, 16, 0.1]]) {
      let p = y(o.x + e * i, o.y, o.z);
      LA(a46, p, q0, n, l, 4e-3).forEach((d) => {
        let f = d.clone().sub(p).normalize();
        r.principal(b0(d, e0(c, f.y * (0.12 + 0.36 * s()), f.z * (0.12 + 0.36 * s())), [[95e-4, -0.05], [0.0105, 0], [75e-4, A * 0.6], [0, A * (0.8 + 0.4 * s())]], 3));
      }), r.corda(B0(LA(a46, p, q0, n, 10, 0.012), 0.012, { n: 5, fecha: true, liso: 2 }), B0(LA(a46, y(p.x - c * 0.026, p.y, p.z), q0, n, 10, 0.012), 0.012, { n: 5, fecha: true, liso: 2 }));
    }
  });
} }], cinturao: [{ op: "cartucheira", rotulo: "Cartucheira", de: "couro", cor: _d, cores: { ...bo, metal: Xr }, faz(a46) {
  let e = a46.em("Hips"), t = Gx(a46, 1.53, [[-0.04, -6e-3], [-0.04, 0.016], [0.04, 0.016], [0.04, -6e-3]]);
  e.principal(t.g);
  for (let r = 0; r < 18; r++) {
    let n = 0.32 + r * 0.13, s = y(Math.sin(n), 0, Math.cos(n)), i = O(a46.sobre(y(a46.cx, 1.53, 0), s, us).p, s, 0.045), [c, l] = VH(y(i.x, 1.482, i.z), j, 0.0125, 0.1);
    e.metal(c), e.energia(l);
  }
  let o = y(a46.cx, 1.53, t.f + 0.02);
  e.metal(u0(o, q0, j, [[-0.062, -0.05], [0.062, -0.05], [0.062, 0.05], [-0.062, 0.05]], 0.02, 7e-3)), e.preto(u0(O(o, _0, 0.01), q0, j, [[-0.038, -0.028], [0.038, -0.028], [0.038, 0.028], [-0.038, 0.028]], 0.01, 0)), e.energia(u0(O(o, _0, 0.016), q0, j, [[-5e-3, -0.02], [5e-3, -0.02], [5e-3, 0.02], [-5e-3, 0.02]], 6e-3, 0));
} }, { op: "fivela", rotulo: "Fivela de ab\xF3bora", de: "pano", cor: Cl, cores: { ...bo, metal: Xr }, faz(a46) {
  let e = a46.em("Hips"), t = Gx(a46, 1.53, [[-0.034, -6e-3], [-0.034, 0.016], [0.034, 0.016], [0.034, -6e-3]]), o = $2(y(a46.cx, 1.53, t.f - 0.012), 0.088, { n: 8, grande: 1.15 });
  e.couro(t.g), e.principal(o.casca), e.energia(o.cara), e.preto(o.fundo), e.folha(o.talo);
  for (let r of [0.95, 1.35, 2.3, 2.9]) {
    let n = y(Math.sin(r), 0, Math.cos(r)), s = O(a46.sobre(y(a46.cx, 1.53, 0), n, us).p, n, 0.03);
    e.metal(b0(s, n, [[0, 0], [0.016, 0], [0.01, 0.01], [0, 0.011]], 6));
  }
  Hx(a46, [0.9], 1.5, (r) => {
    r.couro(u0(y(0, -0.075, 0.022), q0, j, [[-0.05, -0.055], [0.05, -0.055], [0.058, 0.02], [0.045, 0.06], [-0.045, 0.06], [-0.058, 0.02]], 0.055, 0.014), u0(y(0, -0.045, 0.054), q0, j, [[-0.05, -0.012], [0, -0.035], [0.05, -0.012], [0.046, 0.034], [-0.046, 0.034]], 0.012, 3e-3)), r.metal(pt(y(0, -0.072, 0.062), 0.011, 0)), r.corda(...d5(y(0, -0.02, 0.02), j, 8, 0.07, 6e-3, 0.5, 9));
  });
} }, { op: "lamparina", rotulo: "Corrente com lamparina", de: "metal", cor: "#6a6870", cores: { ...bo, segunda: Xr }, faz(a46) {
  let e = a46.em("Hips"), t = y(a46.cx, 1.535, 0.01), o = a46.volta(t, j, 28, { serve: us, folga: 0.018 });
  e.couro(Gx(a46, 1.535, [[-0.022, -6e-3], [-0.022, 0.01], [0.022, 0.01], [0.022, -6e-3]], 6e-3).g), e.principal(...Mo([...o, o[0]], 0.042, 0.02, 75e-4));
  let r = e0(0.8, 0, 0.6), n = O(a46.sobre(y(a46.cx, 1.5, 0), r, UH).p, r, 0.075), s = a46.em("Hips", { em: n, anima: Ft(r.z, 0.4, r.x) }), i = 6;
  e.principal(B0([O(n, r, -0.075).add(y(0, 0.03, 0)), y(n.x, n.y + 0.03, n.z), n], 9e-3, { n: 4 })), s.principal(...Ca(y(), y(0, -0.075, 0), 3, 0.013, 5e-3)), s.segunda(b0(y(0, -0.13, 0), j, [[0.052, 0], [0.058, 0.01], [0.022, 0.045], [0, 0.056]], i), b0(y(0, -0.255, 0), j, [[0, 0], [0.038, 0], [0.054, 0.014], [0.054, 0.026], [0, 0.026]], i), ...Be(i, 0, H0 * 2 * (i - 1) / i, (c) => ct(y(Math.cos(c) * 0.047, -0.23, Math.sin(c) * 0.047), y(Math.cos(c) * 0.047, -0.128, Math.sin(c) * 0.047), 5e-3, 5e-3, 4))), s.energia(b0(y(0, -0.226, 0), j, [[0, 0], [0.024, 0.012], [0.029, 0.034], [0.013, 0.064], [0, 0.088]], 5));
} }], saiote: [{ op: "retalhos", rotulo: "Saiote de retalhos", de: "pano", cor: "#5a3324", cores: { ...bo, segunda: "#8a5a2e", papel: "#4a4638" }, faz(a46) {
  Hx(a46, XE, 1.49, (e, t, o, r) => {
    let s = 0.26 + 0.05 * Math.sin(r * 2.3), i = ["principal", "segunda", "papel"][r % 3];
    e[i](u0(y(), o, y(0, -1, 0), [[-0.062 * 0.85, -0.03], [0.062 * 0.85, -0.03], [0.062, s * 0.8], [0.062 * 0.4, s], [0, s * 0.84], [-0.062 * 0.45, s * 1.05], [-0.062, s * 0.78]], 0.013, 3e-3));
    let c = s * 0.42;
    r % 2 === 0 && e[["segunda", "papel", "principal"][r % 3]](u0(O(y(0, -c, 0), t, 9e-3), o, y(0, -1, 0), [[-0.03, -0.028], [0.028, -0.032], [0.032, 0.026], [-0.026, 0.032]], 8e-3, 2e-3));
    for (let l of [-0.024, 0, 0.024]) e.corda(ct(O(O(y(0, -c + 0.02, 0), t, 0.014), o, l), O(O(y(0, -c + 0.045, 0), t, 0.01), o, l), 42e-4, 42e-4, 4));
  });
} }, { op: "palha", rotulo: "Saiote de palha", de: "corda", cor: uf, cores: bo, faz(a46) {
  let e = xa(14);
  a46.em("Hips").corda(B0(Gx(a46, 1.495, [[0, 0], [0.01, 0], [0, 0.01]], 0.02).v, 0.016, { n: 5, fecha: true, liso: 2 })), Hx(a46, XE, 1.49, (t, o, r) => {
    for (let n = 0; n < 9; n++) {
      let s = (n - 4) * 0.0135, i = 0.24 + e() * 0.1;
      t.principal(b0(O(O(y(0, 0.012, 0), r, s), o, n % 2 * 0.01), e0(r.x * s * 1.6 + o.x * 0.04, -1, r.z * s * 1.6 + o.z * 0.04), [[0, -0.02], [85e-4, 0], [85e-4, i * 0.7], [0, i]], 3));
    }
  });
} }, { op: "penas", rotulo: "Saiote de penas", de: "pano", cor: Dc, cores: { ...bo, segunda: "#3a3440" }, faz(a46) {
  Hx(a46, XE, 1.49, (e, t, o, r) => {
    for (let [n, s, i, c] of [[-0.036, 0.3, "principal", -0.08], [0.036, 0.27, "principal", 0.08], [0, 0.2, "segunda", 0]]) e[i](u0(O(O(y(0, 0.015, 0), o, n), t, n ? 0 : 0.012), o, y(o.x * c, -1, o.z * c).normalize(), qr(s + 0.03 * Math.sin(r * 1.9), 0.042), 0.011, 3e-3));
    r % 2 === 0 && e.energia(pt(O(y(0, 0, 0), t, 0.024), 0.012, 0));
  });
} }], grevas: [{ op: "botas", rotulo: "Botas de cano alto", de: "couro", cor: "#4a2f22", cores: { ...bo, metal: Xr }, faz(a46) {
  a46.casca("principal", (e, t, o) => /(Leg|Foot)$/.test(o) && !/Up/.test(o) && e.y < 0.72 && e.y > 0.2, 0.018), $0((e, t) => {
    let o = a46.em(t + "Leg"), r = new RegExp(`^${t}(Leg|UpLeg)$`), n = a46.r[t + "Leg"].x, s = (i) => y(n, i, 0);
    o.principal(tt(LA(a46, s(0.7), j, r, 12, 0.018, 0.25), s(0.7), j, [[-0.06, -4e-3], [-0.055, 0.014], [0.05, 0.036], [0.058, 0.012]]));
    for (let i of [0.36, 0.5]) {
      let c = LA(a46, s(i), j, r, 12, 0.02, 0.25);
      o.segunda(tt(c, s(i), j, [[-0.019, -4e-3], [-0.019, 0.011], [0.019, 0.011], [0.019, -4e-3]]));
      let l = y(n + e * 0.02, i, Math.max(...c.map((A) => A.z)) + 0.012);
      o.metal(u0(l, q0, j, [[-0.028, -0.024], [0.028, -0.024], [0.028, 0.024], [-0.028, 0.024]], 0.012, 4e-3)), o.energia(u0(O(l, _0, 7e-3), q0, j, [[-0.012, -9e-3], [0.012, -9e-3], [0.012, 9e-3], [-0.012, 9e-3]], 6e-3, 0));
    }
  });
} }, { op: "ferro", rotulo: "Grevas de ferro", de: "metal", cor: X2, cores: { ...bo, segunda: Xr }, faz(a46) {
  $0((e, t) => {
    let o = a46.em(t + "Leg"), r = new RegExp(`^${t}(Leg|UpLeg)$`), n = a46.r[t + "Leg"].x, s = (c, l, A, p) => (u, d) => {
      let f = (u * 2 - 1) * A, x = c + (l - c) * d - 0.03 * Math.cos(f) * d, M = y(Math.sin(f), 0, Math.cos(f));
      return O(a46.sobre(y(n, x, 0), M, r, 0.4).p, M, p);
    };
    [[0.42, 0.24, 1.35, 0.016], [0.59, 0.4, 1.45, 0.024], [0.78, 0.57, 1.5, 0.032]].forEach(([c, l, A, p]) => {
      let u = s(c, l, A, p);
      o.principal($t(u, 8, 2, 0.014)), o.segunda(B0(Be(9, 0, 1, (d) => O(u(d, 1), y(Math.sin((d * 2 - 1) * A), 0, Math.cos((d * 2 - 1) * A)), 0.01)), 75e-4, { n: 4 }));
    });
    let i = O(a46.sobre(y(n, 0.8, 0), _0, r, 0.4).p, _0, 0.035);
    o.principal(b0(i, e0(0, 0.2, 1), [[0.066, -0.02], [0.062, 0.012], [0.03, 0.04], [0, 0.085]], 6)), o.energia(Ze(O(i, _0, 0.016), e0(0, 0.2, 1), 0.058, 6e-3, 8));
  });
} }, { op: "ossos", rotulo: "Caneleiras de osso", de: "osso", cor: vp, cores: bo, faz(a46) {
  $0((e, t) => {
    let o = a46.em(t + "Leg"), r = new RegExp(`^${t}(Leg|UpLeg)$`), n = a46.r[t + "Leg"].x;
    for (let i of [-0.75, -0.25, 0.25, 0.75]) {
      let c = y(Math.sin(i), 0, Math.cos(i)), l = [0.7, 0.55, 0.42, 0.29].map((A) => O(a46.sobre(y(n, A, 0), c, r, 0.4).p, c, 0.016));
      o.principal(B0(l, [0.023, 0.017, 0.016, 0.021], { n: 6 }), pt(O(l[0], c.clone().cross(j), 0.012), 0.024, 0), pt(O(l[0], c.clone().cross(j), -0.012), 0.024, 0), pt(l[3], 0.024, 0));
    }
    for (let i of [0.62, 0.38]) for (let c of [-0.012, 0.012]) o.corda(B0(LA(a46, y(n, i + c, 0), j, r, 12, (l) => l.z > 0.3 ? 0.036 : 0.01, 0.25), 0.0105, { n: 5, fecha: true, liso: 2 }));
    let s = O(a46.sobre(y(n, 0.8, 0), _0, r, 0.4).p, _0, 0.022);
    o.principal(u0(s, q0, e0(0, 1, -0.15), [[-0.032, -0.055], [0.032, -0.055], [0.06, 0], [0.05, 0.05], [-0.05, 0.05], [-0.06, 0]], 0.045, 0.014)), $0((i) => {
      o.preto(u0(O(y(s.x + i * 0.024, s.y + 6e-3, s.z), _0, 0.022), q0, j, [[-0.013, -0.012], [0.013, -0.014], [0.012, 0.012], [-0.01, 0.014]], 8e-3, 0)), o.energia(pt(O(y(s.x + i * 0.024, s.y + 6e-3, s.z), _0, 0.026), 6e-3, 0));
    });
  });
} }], capa: [{ op: "penas", rotulo: "Manto de penas", de: "pano", cor: Dc, cores: { ...bo, segunda: "#37323f" }, faz(a46) {
  let e = xa(17);
  BH(a46, 6, [0.4, 0.42, 0.34], (o, r, n, s, i, c) => {
    o.preto(u0(y(0, 0, 0.012), q0, y(0, -1, 0), [[-s, -0.01], [s, -0.01], [s, i * (c ? 0.55 : 1)], [-s, i * (c ? 0.55 : 1)]], 6e-3, 1e-3));
    for (let l = 0; l < 3; l++) for (let A of [-1, 1]) {
      let p = i * l / 3 + (A > 0 ? 0.03 : 0), u = 0.24 + e() * 0.05 + (c && l === 2 ? 0.1 : 0);
      o[(r + l + n + (A > 0)) % 4 ? "principal" : "segunda"](u0(y(A * s * 0.5, -p, -6e-3 - 4e-3 * (2 - l) - (A > 0 ? 3e-3 : 0)), e0(1, 0, A * 0.12), e0(A * 0.05 + (e() - 0.5) * 0.12, -1, -0.035), qr(u, s * 0.72), 8e-3, 2e-3));
    }
  });
  let t = a46.em("Spine2");
  $0((o) => {
    let r = a46.sobre(y(a46.cx + o * 0.2, 2.18, -0.05), e0(0, 1, -0.6), /Spine2|Shoulder|Neck/).p;
    t.metal(b0(O(r, j, 4e-3), e0(0, 1, -0.6), [[0, 0], [0.036, 0], [0.028, 0.016], [0, 0.018]], 6)), t.energia(b0(O(r, e0(0, 1, -0.6), 0.018), e0(0, 1, -0.6), [[0, 0], [0.014, 0], [0, 0.016]], 4));
  });
} }, { op: "retalhos", rotulo: "Capa de retalhos", de: "pano", cor: "#5b3322", cores: { ...bo, segunda: "#8a5a2e", papel: "#494535" }, faz(a46) {
  let e = xa(23);
  BH(a46, 5, [0.42, 0.42, 0.36], (r, n, s, i, c, l) => {
    let A = ["principal", "segunda", "papel"], p = A[(n * 2 + s) % 3], u = i + 0.01;
    r[p](u0(y(0, 0, -4e-3 * (n % 2)), q0, y(0, -1, 0), l ? [[-i, -0.012], [i, -0.012], [u, c * 0.55], [i * 0.5, c * (0.8 + 0.25 * e())], [i * 0.22, c * 0.62], [-i * 0.15, c * (0.85 + 0.3 * e())], [-i * 0.5, c * 0.66], [-u, c * (0.75 + 0.3 * e())]] : [[-i, -0.012], [i, -0.012], [u, c], [-u, c]], 0.011, 3e-3));
    for (let d of [-0.6, -0.2, 0.2, 0.6]) r.corda(ct(y(d * i - 4e-3, 0.02, -0.012), y(d * i + 4e-3, -0.024, -0.012), 5e-3, 5e-3, 4));
    if ((n + s) % 2) {
      let d = c * (0.35 + 0.2 * e()), f = (e() - 0.5) * 0.5;
      r[A[(n * 2 + s + 1) % 3]](u0(y((e() - 0.5) * 0.03, -d, -0.013), e0(1, f, 0), e0(-f, 1, 0), [[-0.042, -0.036], [0.038, -0.042], [0.044, 0.034], [-0.036, 0.042]], 8e-3, 2e-3)), r.corda(...[-0.026, 0, 0.026].map((x) => ct(y(x, -d + 0.028, -0.02), y(x, -d + 0.056, -0.012), 42e-4, 42e-4, 4)));
    }
    if (l) for (let d of [-0.7, -0.35, 0.1, 0.5]) r.corda(b0(y(d * i, -c * 0.6, 0), e0(d * 0.1, -1, 0), [[5e-3, 0], [4e-3, 0.06], [0, 0.12]], 3));
  });
  let t = a46.em("Spine2"), o = Be(9, -1, 1, (r) => a46.sobre(y(a46.cx + r * 0.25, 2.17 - Math.abs(r) * 0.02, -0.2), e0(0, 0.35, -1), /Spine2|Shoulder|Arm/).p).map((r) => O(r, e0(0, 0.35, -1), 0.022));
  t.corda(Ta(o, 0.019, { n: 6 })), $0((r) => t.energia(pt(O(o[r > 0 ? 8 : 0], e0(r, 0.4, -0.4), 0.012), 0.024, 0)));
} }], dorso: [{ op: "cruz", rotulo: "Estaca do milharal", de: "madeira", cor: "#5a4330", cores: bo, faz(a46) {
  let e = a46.sobre(y(a46.cx, 2, -0.2), bm, us).p.z - 0.115, t = a46.em("Spine2");
  t.principal(dd(y(a46.cx, 1.55, e - 0.055), e0(0, 1, 0.05), 1.12, 0.042, 7), dd(y(a46.cx - 0.5, 2.2, e - 0.09), e0(1, 0.05, 0), 1, 0.036, 7)), t.cerne(b0(y(a46.cx, 2.665, e), e0(0, 1, 0.05), [[0.041, 0], [0.026, 0.05], [0, 0.11]], 7));
  for (let o of [0.7, -0.7]) for (let r of [-0.016, 0.016]) {
    let n = e0(Math.sin(o), Math.cos(o), 0), s = n.clone().cross(_0);
    t.corda(B0(Be(10, 0, H0 * 1.8, (i) => O(O(O(y(a46.cx, 2.225, e - 0.068), s, Math.cos(i) * 0.068), _0, Math.sin(i) * 0.075), n, r)), 0.0115, { n: 5, fecha: true, liso: 2 }));
  }
  $0((o) => {
    let r = y(a46.cx + o * 0.44, 2.2 + o * 0.022, e - 0.09);
    t.corda(...d5(r, y(o, 0, 0), 14, 0.2, 75e-4, 0.4, 6 + o), B0(Be(8, 0, H0 * 1.75, (n) => y(r.x + o * 0.01, r.y + Math.cos(n) * 0.043, r.z + Math.sin(n) * 0.043)), 0.0115, { n: 5, fecha: true }));
  }), t.energia(pt(y(a46.cx, 2.225, e - 0.142), 0.024, 0));
} }, { op: "foice", rotulo: "Foice da colheita", de: "metal", cor: "#8f8c94", cores: { ...bo, segunda: "#4a3626" }, faz(a46) {
  let e = a46.sobre(y(a46.cx, 2, -0.2), bm, us).p.z - 0.15, t = a46.em("Spine2"), o = y(a46.cx - 0.34, 1.52, e - 0.05), r = y(a46.cx + 0.36, 2.62, e + 0), n = r.clone().sub(o).normalize(), s = n.clone().cross(_0).normalize(), i = (A, p = 0) => O(o.clone().lerp(r, A), s, p);
  t.segunda(B0([i(0), i(0.25, 0.022), i(0.55, -0.012), i(0.8, 0.012), i(1.02)], [0.024, 0.021, 0.021, 0.022, 0.025], { n: 6, liso: 2 }), B0([i(0.42), O(i(0.42), s, 0.07), O(i(0.45), s, 0.12)], [0.015, 0.013, 0.013], { n: 5 })), t.corda(...[0.93, 0.955, 0.98].map((A) => Ze(i(A), n, 0.031, 0.01, 7)));
  let c = e0(-1, 0.2, -0.05), l = e0(0.2, 1, 0);
  harvest16((v,d,col,fire)=>{const geo=u0(i(.985),c,l,v.map(([x,y])=>[x*.71,(y-1.064)*.71]),d*.71,0);if(fire)t.energia(geo);else if(col==="#bd7940"||col==="#ae7956")t.corda(geo);else if(d===.05||d===.028)t.principal(geo);else t.segunda(geo)}); t.couro(B0([y(a46.cx - 0.06, 2.02, e + 0.07), i(0.45, -0.03).add(y(0, 0, -0.03)), y(a46.cx + 0.07, 2.1, e + 0.07)], 0.016, { n: 5, liso: 2 }));
} }, { op: "asas", rotulo: "Asas de corvo", de: "pano", cor: Dc, cores: { ...bo, segunda: "#37323f" }, faz(a46) {
  $0((e) => {
    let t = a46.sobre(y(a46.cx + e * 0.12, 2.1, -0.2), bm, us).p, o = a46.em("Spine2", { em: O(t, bm, 0.07), anima: (s, i, c) => {
      let l = Math.min(1, c.vel / 6), A = c.gato?.ninho && e < 0 ? c.gato.ninho : 0, p = Math.sin(i * (1.6 + l * 5)) * (0.06 + l * 0.07);
      s.rotation.set(0.1 + l * 0.35, e * (-0.48 + l * 0.6 + p) - A * 0.7, e * (p * 0.5 - l * 0.1) - A * 0.25);
    } }), r = [y(), y(e * 0.22, 0.17, -0.12), y(e * 0.52, 0.3, -0.2), y(e * 0.84, 0.24, -0.2)];
    o.principal(B0(r, [0.045, 0.042, 0.032, 8e-3], { n: 6, liso: 2 }));
    let n = (s) => s < 0.4 ? r[1].clone().lerp(r[2], s / 0.4) : r[2].clone().lerp(r[3], (s - 0.4) / 0.6);
    for (let [s, i, c, l, A] of [[11, 0.72, 0, 0.056, "principal"], [9, 0.4, -0.022, 0.05, "segunda"], [8, 0.2, -0.04, 0.044, "principal"]]) for (let p = 0; p < s; p++) {
      let u = p / (s - 1), d = -0.18 + u * 1.2, f = e0(e * Math.sin(d), -Math.cos(d), -0.08), x = i * (0.74 + 0.36 * Math.sin(u * H0 * 0.8)), M = y(0, 0, 1).cross(f).normalize();
      o[A](u0(O(n(u), _0, c - 35e-4 * p), M, f, qr(x, l), 0.01, 3e-3));
    }
  });
} }] };
var Nr0 = y(0, 0, -1), fu = "@rosto", jr0 = "#15121c", E8 = "#4a4658", Ps = /^(Spine|Hips|Neck)/, GH = /UpLeg|Hips/, ri = { preto: jr0, segunda: "@pele:.75", corpo: "@pele:.7", junta: "@junta:.85", metal: E8, pano: "@junta", osso: "@rosto" }, T8 = (a46, e = 0, t = 0.42, o = 11) => {
  let n = Be(o, -2.35, 2.35, (A) => [Math.cos(H0 + A) * a46, Math.sin(H0 + A) * a46]), s = n[0], i = Be(o - 2, 2.35 * 0.86, -2.35 * 0.86, (A) => [t * a46 + Math.cos(H0 + A) * a46 * 0.8, Math.sin(H0 + A) * a46 * 0.8]), c = Math.cos(e), l = Math.sin(e);
  return s && [...n, ...i].map(([A, p]) => [A * c - p * l, A * l + p * c]);
}, Nx = (a46, e, t, o, r, n = "principal", s = j) => {
  let i = s.clone().addScaledVector(t, -s.dot(t)).normalize(), c = i.clone().cross(t);
  a46[n](u0(O(e, t, 8e-3), c, i, T8(o, r), 0.014, 5e-3)), a46.energia(u0(O(e, t, 0.019), c, i, T8(o * 0.88, r, 0.3).map(([l, A]) => [l * 0.98, A * 0.98]), 4e-3, 0));
}, jx = (a46, e, t, o, r, n, s, i, c = 12) => {
  let l = y(a46.r[e + "Hand"].x - t * (o + r) / 2, a46.r[e + "Hand"].y, a46.r[e + "Hand"].z), A = (r - o) / 2, p = a46.volta(l, q0, c, { serve: new RegExp(`${e}(ForeArm|Hand$)`), folga: n });
  return i[s](tt(p, l, q0, [[-A, -8e-3], [-A, 0.016], [A, 0.016], [A, -8e-3]])), { c: l, v: p };
}, WH = (a46, e, t, o, r, n, s, i) => {
  let c = o / n, l = null;
  for (let A = 0; A < n; A++) {
    let p = a46.em("Hips", { em: A ? y(0, -c, 0) : e, pai: l, anima: A ? (u, d, f) => {
      let x = Math.min(1, f.vel / 6), M = Math.sin(d * (1.7 + x * 4.8) - A * 0.9 + s) * (0.035 + x * 0.1);
      u.rotation.set(t.z * M, 0, -t.x * M);
    } : Ft(t.z, s, t.x) });
    l = p, i(p, A, c, r(A / n), r((A + 1) / n), j.clone().cross(t).normalize());
  }
}, kr0 = (a46, e, t = 0.026, o = 0.13) => {
  a46.principal(pt(y(0, e, 0), t * 0.9)), a46.metal(b0(y(0, e - t * 1.5, 0), j, [[0, 0], [t * 0.86, 0], [t * 0.86, t * 0.6], [0, t * 0.6]], 7)), a46.principal(b0(y(0, e - t * 1.4 - o, 0), j, [[0, 0], [t * 1.25, 0], [t * 1.05, o * 0.5], [t * 0.74, o], [0, o]], 7));
}, NH = { ombreira: [{ op: "luas", rotulo: "Luas de osso", de: "osso", cor: fu, cores: ri, faz(a46) {
  $0((e, t) => {
    let o = Qc(a46, t, e), r = a46.naPele(o.S, false, o.P(0.1, 0), 0);
    for (let [p, u, d, f, x, M] of [[0.1, 0.2, 1.25, 8e-3, 0.024, "segunda"], [0.03, 0.14, 1.4, 0.022, 0.044, "segunda"], [-0.05, 0.07, 1.5, 0.036, 0.062, "principal"]]) {
      let R = Zc(o, e, p, u, d, f, x, 0.018, 8);
      r[M](R.g), r.metal(B0(R.beira, 75e-4, { n: 4 }));
    }
    let n = r, s = o.P(0.03, 0, 0.062), i = e0(-e * 0.3, 1, 0), c = _0.clone(), l = 0.12;
    n.metal(b0(O(s, i, -0.03), i, [[0, 0], [0.042, 0], [0.034, 0.03], [0, 0.036]], 7));
    let A = O(s, i, l * 0.92);
    n.principal(u0(A, c, i, T8(l, H0 / 2, 0.4), 0.026, 8e-3));
    for (let p of [1, -1]) n.energia(u0(O(A, c.clone().cross(i), p * 0.018), c, i, T8(l * 0.86, H0 / 2, 0.28), 4e-3, 0));
  });
} }, { op: "cacos", rotulo: "Cacos do vazio", de: "metal", cor: E8, cores: ri, faz(a46) {
  $0((e, t) => {
    let o = Qc(a46, t, e), r = a46.naPele(o.S, false, o.P(0.1, 0), 0), n = Zc(o, e, 0, 0.18, 1.45, 0.012, 0.034, 0.02, 8), s = xa(e > 0 ? 7 : 9);
    r.segunda(n.g), r.energia(B0(n.beira, 5e-3, { n: 4 }));
    let i = a46.em(t + "Shoulder");
    for (let [c, l, A, p, u] of [[0.05, 0.05, 0.3, 0.052, 0], [-0.02, 0.5, 0.2, 0.042, 1], [-0.02, -0.5, 0.22, 0.044, 0], [0.12, 0.45, 0.15, 0.036, 0], [0.12, -0.42, 0.17, 0.038, 1]]) {
      let d = o.P(c, l, 4e-3), f = e0(e * (0.42 + c * 3.4), 1, l * 0.9);
      i[u ? "cristal" : "principal"](b0(d, f, [[0, 0], [p * 0.8, 0], [p, A * 0.34], [p * 0.52, A * 0.74], [0, A]], 5, s() * 3));
    }
  });
} }], manto: [{ op: "contas", rotulo: "Contas das tr\xEAs almas", de: "osso", cor: fu, cores: ri, faz(a46) {
  let t = (s) => 2.13 - 0.13 * (1 + Math.cos(s)) * 0.5 * (Math.cos(s) > 0 ? 1.35 : 0.6), o = Be(31, 0, 2 * H0, (s) => {
    let i = y(Math.sin(s), 0, Math.cos(s)), c = a46.sobre(y(a46.cx, t(s), -0.03), i, Ps).p, l = 0.2 + 0.03 * Math.abs(Math.sin(s)), A = y(a46.cx + i.x * l, c.y, -0.03 + i.z * l);
    return c.distanceTo(y(a46.cx, c.y, -0.03)) > 0.12 && Math.abs(i.z) > 0.5 ? c : A;
  }).slice(0, 30);
  o.forEach((s, i) => {
    let c = i / 30 * 2 * H0, l = e0(Math.sin(c), 0.25, Math.cos(c)), A = a46.naPele(Ps, false, s), p = O(s, l, 0.024), u = o[(i + 1) % 30].clone().sub(o[(i + 30 - 1) % 30]).normalize(), d = i === 0 || i === 2 || i === 28, f = d ? 0.033 : 0.024;
    if (A[d ? "energia" : i % 5 === 0 ? "segunda" : "principal"](b0(O(p, u, -f), u, [[0, 0], [f * 0.7, f * 0.25], [f, f], [f * 0.7, f * 1.75], [0, f * 2]], 6)), d) for (let x of [-1, 1]) A.metal(Ze(O(p, u, x * f * 0.85), u, f * 0.62, 65e-4, 7));
  });
  let r = O(o[0], _0, 0.03), n = a46.em("Spine2", { em: O(r, j, -0.02), anima: (s, i, c) => {
    let l = Math.min(1, c.vel / 6);
    s.rotation.set(-l * 0.35 + Math.sin(i * (1.6 + l * 4)) * (0.04 + l * 0.07), 0, Math.sin(i * 1.3) * 0.06);
  } });
  n.metal(...Ca(y(0, -0.015, 8e-3), y(0, -0.075, 8e-3), 3, 0.011, 55e-4)), Nx(n, y(0, -0.135, 8e-3), _0, 0.056, 0.5);
} }, { op: "penas", rotulo: "Gola de penas noturnas", de: "pano", cor: "#221d2e", cores: ri, faz(a46) {
  let e = /Spine2|Neck|Shoulder/, t = (o, r, n, s, i, c, l, A, p) => {
    o[A](u0(r, n, s, [[-l * 0.4, -0.03], [l * 0.4, -0.03], [l, c * 0.3], [l * 0.86, c * 0.7], [l * 0.2, c], [-l * 0.3, c * 0.86], [-l * 0.95, c * 0.62], [-l, c * 0.3]], 0.012, 4e-3)), o[p](B0([O(O(r, i, 0.012), s, -0.02), O(O(r, i, 0.012), s, c * 0.62)], [55e-4, 2e-3], { n: 4 }));
  };
  for (let o of [1, -1]) for (let [r, n, s, i, c, l] of [[0, 2, 6, 0.22, 0.046, 0.2], [1, 2.075, 7, 0.19, 0.043, 0.225], [2, 2.14, 6, 0.15, 0.04, 0.17]]) for (let A = 0; A < s; A++) {
    let p = (A / (s - 1) * 2 - 1) * l, u = a46.sobre(y(a46.cx + p, n - 0.05 * Math.abs(p / l) * (r === 2 ? 0 : -1), 0), y(0, 0, o), Ps).p, d = e0(p * 1.5, -1, o * 0.07), f = e0(p * 0.6, 0.1, o), x = d.clone().cross(f).normalize(), M = a46.naPele(Ps, false, u);
    t(M, O(u, f, 0.02 + r * 0.013), x, d, f, i * (1.12 - 0.3 * Math.abs(p / l)), c, (A + r) % 3 ? "principal" : "segunda", r === 2 ? "energia" : "metal");
  }
  for (let [o, r, n] of [[0, 13, 0.15], [1, 12, 0.11]]) for (let s = 0; s < r; s++) {
    let i = (s + o * 0.5) / 13 * 2 * H0, c = y(Math.sin(i), 0, Math.cos(i));
    if (c.z > 0.8) continue;
    let l = y(a46.cx + c.x * (0.165 + o * 0.02), 2.2, -0.035 + c.z * (0.15 + o * 0.02)), A = e0(c.x * 0.75, 0.75 - 0.3 * Math.abs(c.x), c.z * 0.6), p = e0(c.x, -0.75, c.z).negate(), u = a46.em("Spine2");
    t(u, l, A.clone().cross(p).normalize(), A, p.negate(), n * (1 - 0.25 * c.z), 0.036, o ? "segunda" : "principal", o ? "metal" : "energia");
  }
} }], topo: [{ op: "chifres", rotulo: "Chifres da minguante", de: "osso", cor: fu, cores: ri, faz(a46) {
  let e = a46.em("Head"), t = 2.545;
  $0((o) => {
    let r = a46.sobre(y(a46.cx + o * 0.06, t, -0.02), e0(o, 0.45, 0.1), /Head/).p, n = [O(r, q0, -o * 0.02), r.clone().add(y(o * 0.075, 0.035, 0)), r.clone().add(y(o * 0.125, 0.13, -0.012)), r.clone().add(y(o * 0.11, 0.235, -0.03)), r.clone().add(y(o * 0.045, 0.32, -0.05))];
    e.principal(B0(n, [0.03, 0.03, 0.025, 0.016, 2e-3], { n: 6, liso: 3 })), e.metal(b0(O(r, q0, o * 0), e0(o, 0.4, 0), [[0, -0.01], [0.042, -0.01], [0.04, 0.02], [0.03, 0.03], [0, 0.03]], 8));
    for (let s of [1, 2]) {
      let i = n[s + 1].clone().sub(n[s - 1]).normalize();
      e.energia(Ze(n[s], i, 0.0275 - s * 15e-4, 45e-4, 8));
    }
  });
} }, { op: "diadema", rotulo: "Diadema minguante", de: "osso", cor: fu, cores: ri, faz(a46) {
  let e = a46.em("Head"), t = y(a46.cx, 2.5, -0.01), o = e0(0, 1, -0.24), r = a46.volta(t, o, 16, { serve: /Head/, folga: 8e-3 });
  e.metal(tt(r, t, o, [[-0.011, -4e-3], [-0.011, 0.011], [0.011, 0.011], [0.011, -4e-3]]));
  let n = a46.sobre(y(a46.cx, 2.53, 0), e0(0, 0.24, 1), /Head/).p, s = e0(0, 0.24, 1);
  Nx(e, O(O(n, s, 0.012), j, 0.06), s, 0.085, H0 / 2), e.energia(b0(O(n, s, 0.02), s, [[0, 0], [0.018, 0], [0.011, 0.012], [0, 0.016]], 5)), $0((i) => {
    let c = a46.sobre(y(a46.cx, 2.485, 0.03), e0(i, 0, 0.5), /Head/).p, l = a46.em("Head", { em: O(c, e0(i, 0, 0.5), 0.014), anima: (A, p, u) => {
      let d = Math.min(1, u.vel / 6);
      A.rotation.set(-d * 0.4 + Math.sin(p * (1.8 + d * 4) + i) * (0.05 + d * 0.08), 0, i * 0.06 + Math.sin(p * 1.4 + i) * 0.05);
    } });
    for (let A = 0; A < 4; A++) l[A === 3 ? "energia" : "principal"](pt(y(0, -0.018 - A * 0.029, 0), A === 3 ? 0.015 : 0.0115));
    l.metal(ct(y(), y(0, -0.1, 0), 35e-4, 35e-4, 4));
  });
} }], cinto: [{ op: "fases", rotulo: "Fases da lua", de: "osso", cor: fu, cores: { ...ri, couro: "#2a2230" }, faz(a46) {
  let e = a46.naPele(Ps, true), t = 1.585, o = y(a46.cx, t, 0.01), r = a46.volta(o, j, 20, { serve: Ps, folga: 0.012 });
  e.couro(tt(r, o, j, [[-0.046, -6e-3], [-0.046, 0.014], [0.046, 0.014], [0.046, -6e-3]]));
  for (let s of [-0.043, 0.043]) e.metal(B0(r.map((i) => O(O(i, j, s), y(i.x - o.x, 0, i.z - o.z).normalize(), 0.012)), 75e-4, { n: 4, fecha: true }));
  let n = 8;
  for (let s = 0; s < n; s++) {
    let i = s / n * 2 * H0, c = y(Math.sin(i), 0, Math.cos(i)), l = a46.sobre(o, c, Ps).p, A = a46.naPele(Ps, false, l), p = O(l, c, 0.028), u = s ? 0.041 : 0.07;
    A.preto(b0(p, c, [[0, 0], [u * 1.18, 0], [u * 1.1, 0.014], [0, 0.016]], 12)), s === 4 ? A.principal(b0(O(p, c, 0.012), c, [[0, 0], [u, 0], [u * 0.8, 0.012], [0, 0.017]], 12)) : Nx(A, O(p, c, 0.012), c, u * 0.94, s < 4 ? 0 : H0), s || A.energia(Ze(O(p, c, 0.012), c, u * 1.14, 6e-3, 14));
  }
} }], cordao: [{ op: "lanterna", rotulo: "Lanterna de tr\xEAs chamas", de: "metal", cor: E8, cores: ri, faz(a46) {
  let t = e0(1, 0, 0.42), o = O(a46.sobre(y(a46.cx, 1.56, 0.02), t, Ps).p, t, 0.045), r = a46.em("Hips", { em: o, anima: Ft(t.z, 1.2, t.x) }), n = -0.3, s = 0.066;
  r.principal(Ze(y(0, -4e-3, 0), q0, 0.02, 7e-3, 8), ...Ca(y(0, -0.02, 0), y(0, -0.115, 0), 4, 0.014, 65e-4)), r.principal(b0(y(0, n + 0.13, 0), j, [[0, 0], [s * 1.05, 0], [s * 0.8, 0.02], [s * 0.3, 0.045], [0, 0.056]], 6), b0(y(0, n - 0.035, 0), j, [[0, -0.045], [0.013, -0.03], [s * 0.7, -0.01], [s * 1.05, 8e-3], [s, 0.022], [0, 0.022]], 6));
  for (let i = 0; i < 6; i++) {
    let c = i / 6 * 2 * H0;
    r.osso(ct(y(Math.cos(c) * s * 0.92, n - 0.015, Math.sin(c) * s * 0.92), y(Math.cos(c) * s * 0.92, n + 0.132, Math.sin(c) * s * 0.92), 55e-4, 55e-4, 4));
  }
  for (let i = 0; i < 3; i++) a46.em("Hips", { em: y(0, n + 0.03, 0), pai: r, anima: (l, A) => {
    let p = A * (1.6 + i * 0.35) + i * 2.1;
    l.position.set(Math.cos(p) * 0.026, n + 0.03 + Math.sin(A * 2.7 + i * 2) * 0.017, Math.sin(p) * 0.026), l.scale.setScalar(0.85 + 0.2 * Math.sin(A * 6 + i * 3));
  } }).energia(b0(y(0, -0.02, 0), j, [[0, 0], [0.017, 0.014], [0.012, 0.034], [0, 0.062]], 5));
} }, { op: "borlas", rotulo: "Tr\xEAs borlas de seda", de: "pano", cor: "@junta", cores: ri, faz(a46) {
  let e = e0(0.55, 0, 1), t = a46.sobre(y(a46.cx, 1.55, 0.02), e, Ps).p, o = a46.naPele(Ps, false, t), r = j.clone().cross(e).normalize();
  for (let [n, s] of [[-0.028, 0], [0.028, 0], [0, -0.03]]) o.principal(Ze(O(O(O(t, e, 0.03), r, n), j, s), e, 0.026, 95e-4, 8, 5));
  o.metal(b0(O(t, e, 0.034), e, [[0, 0], [0.019, 0], [0.012, 0.012], [0, 0.015]], 6));
  for (let [n, s] of [[-1, 0.2], [0, 0.32], [1, 0.25]]) {
    let i = a46.em("Hips", { em: O(O(t, e, 0.034 + 6e-3 * n), r, n * 0.034), anima: Ft(e.z, n * 1.3, e.x) });
    i.principal(Ta([y(), y(n * 0.012, -s * 0.5, 4e-3), y(0, -s, 0)], 85e-4)), i.energia(pt(y(0, -s * 0.52, 6e-3), 0.014));
    let c = a46.em("Hips", { em: y(0, -s, 0), pai: i, anima: (l, A, p) => {
      let u = Math.min(1, p.vel / 6);
      l.rotation.set(Math.sin(A * (2 + u * 5) + n) * (0.08 + u * 0.16), 0, Math.sin(A * 1.5 + n * 2) * 0.07);
    } });
    kr0(c, -0.012);
  }
} }], saiote: [{ op: "selos", rotulo: "Selos de papel", de: "papel", cor: "#e6dccb", cores: ri, faz(a46) {
  let e = y(a46.cx, 1.485, 0.01), t = a46.volta(e, j, 20, { serve: Ps, folga: 0.016 });
  a46.naPele(Ps, true).junta(B0(t, 0.013, { n: 5, fecha: true }));
  let r = 11;
  for (let n = 0; n < r; n++) {
    let s = (n + 0.5) / r * 2 * H0, i = y(Math.sin(s), 0, Math.cos(s)), c = Math.abs(i.z) > 0.6 ? Math.sign(i.z) : 0, l = c ? y(a46.cx + i.x * 0.2, 1.47, RA(a46, i.x * 0.2, 1.47, c, 0.03).z) : O(a46.sobre(y(a46.cx, 1.44, 0.01), i, GH).p, i, 0.045).setY(1.47), A = c ? e0(i.x * 0.35, 0, c) : i, p = [0.5, 0.38, 0.44, 0.34][n % 4];
    WH(a46, l, A, p, () => 0.052, 3, n * 1.7, (u, d, f, x, M, R) => {
      let _ = d === 2;
      u.principal(u0(y(), R, j, [[-x, 4e-3], [-x, -f], ..._ ? [[0, -f - 0.035]] : [], [x, -f], [x, 4e-3]].reverse(), 7e-3, 15e-4)), u.junta(u0(y(0, -f * 0.5, 0).addScaledVector(A, 4e-3), R, j, [[-x * 0.94, -f * 0.5], [-x * 0.8, -f * 0.5], [-x * 0.8, f * 0.5], [-x * 0.94, f * 0.5]], 5e-3, 0), u0(y(0, -f * 0.5, 0).addScaledVector(A, 4e-3), R, j, [[x * 0.8, -f * 0.5], [x * 0.94, -f * 0.5], [x * 0.94, f * 0.5], [x * 0.8, f * 0.5]], 5e-3, 0)), u[d === 1 ? "energia" : "preto"](vi(y(0, -f * 0.5, 0).addScaledVector(A, 6e-3), R, j, 0.05, n + d, 0.13, 4e-3));
    });
  }
} }, { op: "escamas", rotulo: "Saiote de l\xE2minas", de: "metal", cor: E8, cores: ri, faz(a46) {
  for (let [r, n, s, i] of [[0, 1, 0.1, 0.52], [0, -1, 0.11, 0.56], [1, 0.12, 0.115, 0.42], [-1, 0.12, 0.115, 0.42]]) {
    let c = e0(r, 0, n), l = r ? O(a46.sobre(y(a46.cx, 1.44, 0.01), c, GH).p, c, 0.04).setY(1.47) : RA(a46, 0, 1.47, n, 0.036);
    WH(a46, l, c, i, (A) => s * (1 - 0.24 * A), 4, r + n * 2, (A, p, u, d, f, x) => {
      A.principal(u0(y(0, 0, 0).addScaledVector(c, 4e-3 * (3 - p)), x, j, [[-d, 0.03], [-d * 1.02, -u * 0.6], [0, -u * 1.32], [d * 1.02, -u * 0.6], [d, 0.03]].reverse(), 0.014, 5e-3)), A.segunda(B0([O(O(y(0, -u * 0.6, 0), x, -d * 1.02), c, 0.018), O(y(0, -u * 1.3, 0), c, 0.018), O(O(y(0, -u * 0.6, 0), x, d * 1.02), c, 0.018)], 55e-4, { n: 4 })), p === 1 && Nx(A, y(0, -u * 0.35, 0).addScaledVector(c, 0.018), c, 0.036, 0.4, "osso"), p === 3 && A.energia(u0(y(0, -u * 0.7, 0).addScaledVector(c, 0.012), x, j, [[-0.012, 0.04], [0, -0.05], [0.012, 0.04]], 6e-3, 1e-3));
      for (let M of [1, -1]) h4(A, O(O(y(0, 5e-3, 0), x, M * d * 0.74), c, 0.018), c, 9e-3, "osso");
    });
  }
  let e = y(a46.cx, 1.485, 0.01), t = a46.volta(e, j, 20, { serve: Ps, folga: 0.022 });
  a46.naPele(Ps, true).junta(B0(t, 0.015, { n: 5, fecha: true }));
} }], bracal: [{ op: "foices", rotulo: "Bra\xE7ais de foice", de: "metal", cor: E8, cores: ri, faz(a46) {
  $0((e, t) => {
    let o = a46.em(t + "ForeArm"), { c: r } = jx(a46, t, e, 0.05, 0.22, 0.01, "segunda", o);
    jx(a46, t, e, 0.04, 0.062, 0.018, "osso", o), jx(a46, t, e, 0.208, 0.23, 0.018, "osso", o);
    let n = new RegExp(t + "ForeArm"), s = e0(0, 1, -0.35), i = a46.sobre(r, s, n).p, c = 0.15, l = O(O(i, s, 0.03), q0, -e * 0.03), A = y(e, 0, 0), p = A.clone().cross(s);
    o.metal(u0(O(l, s, -4e-3), A, s, [[-0.05, -0.03], [0.05, -0.03], [0.034, 0.02], [-0.034, 0.02]], 0.04, 6e-3));
    let u = [[0.11, 0], [0.02, 0.035], [-0.09, 0.05], [-0.2, 0.035], [-0.3, -0.012], [-0.215, 0.075], [-0.1, 0.105], [0, 0.09], [0.08, 0.05]].reverse();
    o.principal(u0(O(l, s, 0.012), A, s, u, 0.016, 5e-3)), o.energia(B0([[0.09, 0.044], [0, 0.092], [-0.1, 0.107], [-0.215, 0.077], [-0.3, -0.01]].map(([d, f]) => O(O(O(l, s, 0.014), A, d), s, f)), [3e-3, 55e-4, 55e-4, 45e-4, 1e-3], { n: 4, liso: 2 })), c && p && h4(o, O(l, s, 0.012).addScaledVector(p, 0.02), p, 0.012, "osso");
  });
} }, { op: "rosario", rotulo: "Correntes de reza", de: "osso", cor: fu, cores: ri, faz(a46) {
  $0((e, t) => {
    let o = new RegExp(`${t}(ForeArm|Hand$)`), r = a46.r[t + "Hand"], n = 60, s = a46.em(t + "ForeArm");
    Be(n, 0, 1, (A) => {
      let p = A * H0 * 6, u = y(r.x - e * (0.05 + A * 0.2), r.y, r.z), d = y(0, Math.cos(p), Math.sin(p));
      return { p: O(a46.sobre(u, d, o, 0.4).p, d, 0.011), e: d };
    }).forEach(({ p: A }, p) => s[p % 10 === 5 ? "energia" : "principal"](pt(A, p % 10 === 5 ? 0.0165 : 0.0128))), jx(a46, t, e, 0.02, 0.05, 8e-3, "metal", s);
    let c = y(r.x - e * 0.06, r.y, r.z), l = a46.sobre(c, e0(0, -1, -0.3), o).p;
    s.metal(...Ca(O(l, j, -0.01), O(l, j, -0.075), 3, 0.012, 6e-3)), s.papel(u0(O(l, j, -0.15), q0, j, [[-0.026, -0.075], [0.026, -0.075], [0.026, 0.07], [-0.026, 0.07]], 7e-3, 15e-4));
    for (let A of [1, -1]) s.preto(vi(O(O(l, j, -0.15), _0, A * 5e-3), y(A, 0, 0), j, 0.042, 2, 0.13, 3e-3));
  });
} }], joelheira: [{ op: "minguante", rotulo: "Joelhos minguantes", de: "osso", cor: fu, cores: ri, faz(a46) {
  $0((e, t) => {
    let o = a46.r[t + "Leg"], r = new RegExp(`${t}(Leg|UpLeg)$`), n = e0(e * 0.1, 0, 1), s = O(a46.sobre(y(o.x, o.y - 0.02, o.z), n, r).p, n, 4e-3), i = a46.em(t + "Leg"), c = j.clone().cross(n).normalize(), l = (A, p, u = 0) => O(O(O(s, c, A), j, p), n, u);
    i.segunda(u0(l(0, -0.03, -2e-3), c, j, [[-0.078, 0.04], [-0.068, -0.05], [0, -0.17], [0.068, -0.05], [0.078, 0.04]], 0.024, 8e-3)), i.metal(u0(l(0, -0.09, 0.016), c, j, [[-0.026, 0.06], [0, -0.08], [0.026, 0.06]], 0.012, 4e-3)), i.principal(u0(l(0, 0.03, 0.02), c, j, T8(0.098, H0 / 2, 0.36), 0.02, 7e-3)), i.energia(b0(l(0, 0.035, 0.018), n, [[0, 0], [0.026, 0], [0.018, 0.014], [0, 0.02]], 6));
  });
} }], costas: [{ op: "fogos", rotulo: "Fogos das almas", de: "osso", cor: fu, cores: ri, faz(a46) {
  let e = a46.sobre(y(a46.cx, 2.06, -0.2), Nr0, Ps).p;
  for (let [t, o, r] of [[0, -0.42, 0.27], [1, 0, 0.6], [2, 0.42, 0.27]]) {
    let n = y(a46.cx + o, e.y + r, e.z - 0.3), s = a46.em("Spine2", { em: n, anima: (c, l, A) => {
      let p = Math.min(1, A.vel / 6);
      c.position.set(n.x + Math.sin(l * 0.9 + t * 2.1) * 0.05, n.y + Math.sin(l * 1.7 + t * 1.4) * 0.045, n.z - p * 0.22 + Math.cos(l * 1.1 + t) * 0.04), c.rotation.y = Math.sin(l * 0.8 + t) * 0.25;
    } });
    s.energia(b0(y(0, -0.07, -0.02), j, [[0, 0], [0.056, 0.036], [0.066, 0.08], [0.036, 0.15], [0.02, 0.21], [0, 0.29]], 6));
    let i = a46.em("Spine2", { em: y(0, 0.02, -0.02), pai: s, anima: (c, l) => {
      c.scale.set(1 + 0.12 * Math.sin(l * 7 + t * 2), 1 + 0.2 * Math.sin(l * 5.3 + t), 1);
    } });
    for (let c of [1, -1]) i.energia(u0(y(c * 0.045, 0, 0), q0, j, [[-0.016, -0.02], [0.016, -0.02], [c * 0.03, 0.06], [c * 0.012, 0.12]], 0.02, 3e-3));
    s.principal(u0(y(0, 5e-3, 0.05), q0, j, [[-0.03, -0.062], [0.03, -0.062], [0.056, -0.01], [0.05, 0.045], [0, 0.066], [-0.05, 0.045], [-0.056, -0.01]], 0.022, 8e-3));
    for (let c of [1, -1]) s.preto(u0(y(c * 0.023, 0.012, 0.067), q0, j, t === 1 ? [[-0.013, -6e-3], [0.013, -6e-3], [0.013, 7e-3], [-0.013, 7e-3]] : t ? [[-0.013, c * 6e-3], [0, -6e-3], [0.013, -c * 6e-3], [0, 9e-3]] : Be(7, 0, 2 * H0 * 6 / 7, (l) => [Math.cos(l) * 0.012, Math.sin(l) * 0.012]), 6e-3, 0));
    s.preto(u0(y(0, -0.03, 0.067), q0, j, t === 1 ? [[-0.02, -0.012], [0.02, -0.012], [0.02, 4e-3], [-0.02, 4e-3]] : [[-0.018, -3e-3], [0.018, -3e-3], [0.018, 3e-3], [-0.018, 3e-3]], 6e-3, 0));
  }
} }] };
