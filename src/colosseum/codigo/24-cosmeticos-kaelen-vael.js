var Xi = "#a3abb9", vm = "#d29a3c", mu = /^(Spine|Hips|Neck)/, ds = { preto: "#14131a", metal: Xi, segunda: "#8d95a4", couro: "#1c1a20", corpo: "@pele", pano: "@pele:.85" }, kx = (a46, e, t, o, r = "principal") => {
  let n = t.clone().cross(j).normalize(), s = O(e, j, -o * 1.02), i = (c, l, A = 0) => O(O(O(s, t, c * o), j, l * o), n, A * o);
  a46.metal(B0([i(-0.3, 0.3), i(-0.3, 0.68), i(-0.18, 0.93), i(0.18, 0.93), i(0.3, 0.68), i(0.3, 0.3)], o * 0.085, { n: 5 })), a46[r](Tr(s, t, j, o, o * 0.84, o * 0.42, o * 0.08), Tr(i(0, 0.31), t, j, o * 1.1, o * 0.13, o * 0.5, o * 0.03), Tr(i(0, -0.31), t, j, o * 1.1, o * 0.13, o * 0.5, o * 0.03));
  for (let c of [1, -1]) a46.preto(b0(i(0, 0.07, 0.27 * c), n.clone().multiplyScalar(c), [[0, 0], [o * 0.13, 0], [o * 0.12, o * 0.07], [0, o * 0.075]], 8), u0(i(0, -0.08, 0.3 * c), t, j, [[-o * 0.045, -o * 0.15], [o * 0.045, -o * 0.15], [o * 0.03, o * 0.12], [-o * 0.03, o * 0.12]], o * 0.07, 1e-3));
}, YE = (a46, e, t, o, r = "principal") => {
  let n = t.clone().cross(j).normalize(), s = o * 0.17, i = O(e, j, -s), c = (l, A) => O(O(i, t, l), j, A);
  a46[r](Ze(i, n, s * 0.78, s * 0.2, 10, 5), ...[-1, 0, 1].map((l) => b0(c(Math.sin(l * 1.25) * s * 1.08, Math.cos(l * 1.25) * s * 1.08), e0(0, 1, 0), [[0, -s * 0.2], [s * 0.2, 0], [0, s * 0.24]], 5)), ct(c(0, -s * 0.8), c(0, -o + s), o * 0.035, o * 0.032, 6), b0(c(0, -s * 1.05), j, [[0, -o * 0.03], [o * 0.065, -o * 0.02], [o * 0.065, o * 0.02], [0, o * 0.03]], 7), u0(c(0, -o + s), t, j, [[0, 0], [o * 0.17, 0], [o * 0.17, o * 0.07], [o * 0.1, o * 0.07], [o * 0.1, o * 0.11], [o * 0.17, o * 0.11], [o * 0.17, o * 0.2], [0, o * 0.2]], o * 0.04, 2e-3)), a46.energia(pt(i, s * 0.3));
}, jH = (a46, e, t, o, r, n) => {
  let s = a46.r[e + "Hand"], i = y(s.x - t * (o + r) / 2, s.y, s.z);
  return { c: i, m: (r - o) / 2, v: a46.volta(i, q0, 12, { serve: new RegExp(`${e}(ForeArm|Hand$)`), folga: n }) };
}, q8 = (a46, e, t, o = 0.012) => a46.sobre(y(a46.cx + e, t, 0), _0, mu).p.add(y(0, 0, o)), kH = { brincos: [{ op: "chaves", rotulo: "Chaves de cofre", de: "metal", cor: Xi, cores: ds, faz(a46) {
  $0((e, t) => {
    let o = a46.em("Head", { em: y(a46.cx + e * 0.13, 2.327, 0.018), anima: Ft(1, e, 0) });
    o.metal(Ze(y(0, -8e-3, 0), q0, 0.011, 35e-4, 8)), YE(o, y(0, -0.018, 0), _0, 0.105);
  });
} }, { op: "luas", rotulo: "Luas minguantes", de: "metal", cor: Xi, cores: ds, faz(a46) {
  $0((e) => {
    let t = a46.em("Head", { em: y(a46.cx + e * 0.13, 2.327, 0.018), anima: Ft(1, e, 0) }), o = y(0, -0.05, 0), r = [...Be(11, -2.35, 2.35, (n) => [Math.sin(n) * 0.031, -Math.cos(n) * 0.031]), ...Be(9, 2, -2, (n) => [Math.sin(n) * 0.024, 0.0105 - Math.cos(n) * 0.024])];
    t.metal(Ze(y(0, -6e-3, 0), q0, 0.01, 35e-4, 8)), t.principal(u0(o, _0, j, r, 9e-3, 2e-3)), t.metal(...Ca(y(0, -0.014, 0), y(0, -0.04, 0), 2, 5e-3, 24e-4)), t.energia(b0(y(0, -0.058, 0), j, [[0, 0], [9e-3, 0.01], [0, 0.024]], 5));
  });
} }], broche: [{ op: "cadeado", rotulo: "Cadeado no colarinho", de: "metal", cor: vm, cores: ds, faz(a46) {
  let e = a46.em("Spine2");
  kx(e, q8(a46, 0, 2.115, 0.02), q0, 0.062);
} }, { op: "olho", rotulo: "Olho aberto", de: "metal", cor: Xi, cores: ds, faz(a46) {
  let e = a46.em("Spine2"), t = q8(a46, 0, 2.075, 0.012), o = [[-0.058, 0], [-0.03, -0.024], [0, -0.032], [0.03, -0.024], [0.058, 0], [0.03, 0.024], [0, 0.032], [-0.03, 0.024]];
  e.principal(u0(t, q0, j, o, 0.018, 5e-3), ...Be(5, -0.9, 0.9, (r) => u0(O(t, e0(Math.sin(r) * 1.3, Math.cos(r), 0), 0.036), e0(Math.cos(r), -Math.sin(r), 0), e0(Math.sin(r), Math.cos(r), 0), [[-6e-3, 0], [6e-3, 0], [0, 0.03]], 0.01, 2e-3))), e.preto(u0(O(t, _0, 9e-3), q0, j, o.map(([r, n]) => [r * 0.76, n * 0.72]), 0.01, 2e-3)), e.energia(b0(O(t, _0, 0.012), _0, [[0, 0], [0.018, 0], [0.012, 0.01], [0, 0.013]], 8));
} }], colar: [{ op: "chave", rotulo: "Chave mestra", de: "metal", cor: vm, cores: ds, faz(a46) {
  let e = a46.em("Spine2"), t = Be(9, -1, 1, (r) => q8(a46, 0.115 * r, 1.92 + 0.15 * r * r, 0.017));
  e.metal(...Mo(t, 0.019, 75e-4, 36e-4));
  let o = a46.em("Spine2", { em: t[4].clone().add(y(0, -6e-3, 6e-3)), anima: Ft(1, 0, 0) });
  YE(o, y(), q0, 0.15);
} }, { op: "tres", rotulo: "Tr\xEAs voltas", de: "metal", cor: Xi, cores: ds, faz(a46) {
  let e = a46.em("Spine2");
  [[0.1, 1.985, 0.1], [0.118, 1.93, 0.14], [0.134, 1.865, 0.19]].forEach(([t, o, r], n) => {
    let s = Be(11, -1, 1, (c) => q8(a46, t * c, o + r * c * c, 0.014 + n * 4e-3));
    e.principal(...Mo(s, 0.017 + n * 3e-3, 65e-4 + n * 12e-4, 32e-4 + n * 5e-4));
    let i = s[5].clone().add(y(0, -0.02, 8e-3));
    n < 2 ? e.metal(u0(i, q0, j, Nr(0.018, 4, 0.35), 8e-3, 2e-3)) : e.energia(b0(O(i, j, -0.022), j, [[0, 0], [0.013, 0.018], [0, 0.04]], 6));
  });
} }], corrente: [{ op: "chaveiro", rotulo: "Molho de chaves", de: "metal", cor: Xi, cores: ds, faz(a46) {
  let e = a46.sobre(y(0.06, 1.5, 0.05), _0, mu).p.add(y(0, 0, 0.02)), t = a46.sobre(y(0.17, 1.49, 0.05), e0(0.5, 0, 1), mu).p.add(y(0.015, 0, 0.02)), o = a46.em("Hips");
  o.metal(...Ca(e, t, 7, 0.011, 45e-4, 0.05)), o.principal(Ze(O(t, j, -0.03), _0, 0.028, 6e-3, 12)), [[-0.35, 0.16], [0.05, 0.19], [0.42, 0.14]].forEach(([r, n], s) => {
    let i = a46.em("Hips", { em: t.clone().add(y(r * 0.05, -0.054, 4e-3 + s * 6e-3)), anima: (c, l, A) => {
      let p = Math.min(1, A.vel / 5.5);
      c.rotation.set(-0.12 - p * 0.3 + Math.sin(l * (1.8 + p * 6) + s) * (0.04 + p * 0.12), 0, r * 0.5 + Math.sin(l * 1.5 + s * 2) * 0.05);
    } });
    YE(i, y(), q0, n, s === 1 ? "principal" : "segunda");
  });
} }, { op: "relogio", rotulo: "Rel\xF3gio parado", de: "metal", cor: vm, cores: { ...ds, papel: "#ece6d6" }, faz(a46) {
  let e = a46.sobre(y(0.05, 1.56, 0.05), _0, mu).p.add(y(0, 0, 0.02)), t = a46.sobre(y(0.15, 1.47, 0.05), e0(0.4, 0, 1), mu).p.add(y(0.01, 0, 0.022));
  a46.em("Hips").principal(...Ca(e, t, 8, 0.01, 42e-4, 0.045));
  let r = a46.em("Hips", { em: t, anima: Ft(1, 0, 0) }), n = y(0, -0.075, 6e-3), s = 0.047;
  r.principal(...Ca(y(), y(0, -0.02, 3e-3), 1, 8e-3, 4e-3), b0(O(n, _0, -0.012), _0, [[0, 0], [s * 0.8, 0], [s, 8e-3], [s, 0.018], [s * 0.84, 0.026], [s * 0.84, 0.02], [0, 0.02]], 14), b0(O(n, j, s), j, [[0, -4e-3], [9e-3, 0], [0.011, 0.01], [0, 0.014]], 7)), r.papel(b0(O(n, _0, 8e-3), _0, [[0, 0], [s * 0.82, 0], [0, 2e-3]], 14)), r.preto(...Be(12, 0, 2 * H0 * 11 / 12, (i) => ct(O(O(n, e0(Math.sin(i), Math.cos(i), 0), s * 0.62), _0, 0.011), O(O(n, e0(Math.sin(i), Math.cos(i), 0), s * 0.75), _0, 0.011), 17e-4, 17e-4, 4)), ct(O(n, _0, 0.013), O(n, _0, 0.013).add(y(0, s * 0.6, 0)), 26e-4, 15e-4, 4)), r.energia(ct(O(n, _0, 0.014), O(n, _0, 0.014).add(y(2e-3, s * 0.4, 0)), 32e-4, 2e-3, 4), pt(O(n, _0, 0.014), 5e-3));
} }], topo: [{ op: "diadema", rotulo: "Diadema de estrela", de: "metal", cor: Xi, cores: ds, faz(a46) {
  let e = a46.em("Head"), t = Be(13, -1.25, 1.25, (o) => {
    let r = e0(Math.sin(o), 0.12, Math.cos(o));
    return a46.sobre(y(a46.cx, 2.492 + 0.03 * (1 - Math.cos(o)), -0.01), r, /^Head$/, 0.5).p.addScaledVector(r, 0.012 + 0.012 * Math.max(0, 1 - Math.abs(o) * 3));
  });
  e.principal(B0(t, (o) => 45e-4 + 3e-3 * Math.sin(o * H0), { n: 5, liso: 2 })), t.forEach((o, r) => {
    let n = Math.abs(r - 6);
    if (n > 4) return;
    let s = -1.25 + r * 2.5 / 12, i = e0(Math.sin(s), 0.25, Math.cos(s)), c = j.clone().cross(i).normalize(), l = i.clone().cross(c);
    r === 6 ? (e.principal(u0(O(o, l, 0.02), c, l, Array.from({ length: 16 }, (A, p) => {
      let u = p / 16 * 2 * H0 + H0 / 2, d = p % 2 ? 0.013 : p % 4 ? 0.026 : p === 0 ? 0.066 : 0.042;
      return [Math.cos(u) * d, Math.sin(u) * d];
    }), 0.012, 3e-3)), e.energia(b0(O(O(o, l, 0.02), i, 5e-3), i, [[0, 0], [0.011, 0], [7e-3, 7e-3], [0, 9e-3]], 7))) : e.principal(b0(o, e0(l.x + c.x * (r - 6) * 0.06, l.y, l.z), [[0, -8e-3], [7e-3, 0], [0, 0.044 - n * 7e-3]], 4));
  });
} }, { op: "chifres", rotulo: "Hastes de prata", de: "metal", cor: Xi, cores: ds, faz(a46) {
  $0((e) => {
    let t = e0(e * 0.62, 0.85, 0.1), o = a46.sobre(y(a46.cx + e * 0.045, 2.56, -0.01), t, /^Head$/, 0.5).p, r = a46.em("Head"), n = [O(o, t, -0.03), y(o.x + e * 0.055, o.y + 0.055, o.z - 0.03), y(o.x + e * 0.085, o.y + 0.13, o.z - 0.1), y(o.x + e * 0.06, o.y + 0.2, o.z - 0.17)];
    r.principal(B0(n, [0.022, 0.02, 0.014, 25e-4], { n: 6, liso: 3 }));
    for (let i of [1, 2]) {
      let c = n[i + 1].clone().sub(n[i - 1]).normalize();
      r.metal(Ze(n[i], c, 0.021 - i * 3e-3, 55e-4, 9, 5)), r.energia(Ze(O(n[i], c, 0.014), c, 0.018 - i * 3e-3, 35e-4, 9, 4));
    }
    let s = a46.em("Head", { em: n[2].clone().add(y(0, -0.018, 0)), anima: Ft(-1, e, 0) });
    s.metal(...Ca(y(), y(0, -0.06, 0), 4, 6e-3, 28e-4)), s.principal(b0(y(0, -0.095, 0), j, [[0, 0], [9e-3, 0.02], [0, 0.036]], 5));
  });
} }], ombreira: [{ op: "dragonas", rotulo: "Dragonas de corrente", de: "metal", cor: Xi, cores: ds, faz(a46) {
  $0((e, t) => {
    let o = Qc(a46, t, e), r = a46.naPele(o.S, false, o.P(0.08, 0), 0), n = Zc(o, e, -0.05, 0.12, 0.95, 0.014, 0.028, 0.018, 8);
    r.pano(n.g), r.principal(B0(n.beira, 9e-3, { n: 5 }));
    let s = o.P(-0.02, 0, 0.034), i = o.N(0, 0.02), [c, l] = Xt(i, _0);
    r.principal(u0(s, c, l, Nr(0.062, 8, 0.45), 0.014, 4e-3)), r.energia(b0(O(s, i, 6e-3), i, [[0, 0], [0.017, 0], [0.01, 0.01], [0, 0.013]], 7)), n.beira.forEach((A, p) => {
      if (p % 2 && p !== 3 && p !== 5) return;
      let u = 0.1 + 0.03 * Math.cos((p - 4) * 0.5), d = a46.em(t + "Arm", { em: A, anima: (f, x, M) => {
        let R = Math.min(1, M.vel / 5.5);
        f.rotation.set(Math.sin(x * (1.6 + R * 5) + p * 0.7) * (0.05 + R * 0.16), 0, e * 1.2 + Math.sin(x * 1.3 + p) * 0.05);
      } });
      d.principal(...Ca(y(0, 0, 0), y(0, -u, 0), 5, 85e-4, 4e-3)), d.metal(b0(y(0, -u - 0.03, 0), j, [[0, 0], [0.01, 0.014], [6e-3, 0.03], [0, 0.034]], 5));
    });
  });
} }, { op: "estrelas", rotulo: "Espig\xF5es de estrela", de: "metal", cor: "#8d95a4", cores: { ...ds, segunda: Xi }, faz(a46) {
  $0((e, t) => {
    let o = Qc(a46, t, e), r = a46.naPele(o.S, false, o.P(0.08, 0), 0), n = Zc(o, e, 0, 0.15, 1.15, 0.014, 0.034, 0.02, 8);
    r.pano(n.g), r.principal(B0(n.beira, 0.01, { n: 5 }));
    for (let [s, i] of [[-0.75, 0.1], [0, 0.15], [0.75, 0.1]]) {
      let c = o.N(s * e, -0.05), l = o.P(0.03, s * e, 0.02);
      r.principal(b0(O(l, c, -0.012), c, [[0, 0], [0.036, 0], [0.03, 0.02], [0.017, 0.028], [0, i]], 4)), r.energia(Ze(O(l, c, 0.02), c, 0.023, 5e-3, 8, 4));
    }
  });
} }], punhos: [{ op: "grilhoes", rotulo: "Grilh\xF5es abertos", de: "metal", cor: Xi, cores: { ...ds, segunda: vm }, faz(a46) {
  $0((e, t) => {
    let o = a46.em(t + "ForeArm"), { c: r, m: n, v: s } = jH(a46, t, e, 0.07, 0.135, 0.012);
    o.principal(tt(s, r, q0, [[-n, -6e-3], [-n, 0.014], [n, 0.014], [n, -6e-3]]));
    for (let l of [-1, 1]) o.principal(B0(s.map((A) => O(O(A, q0, l * n), A.clone().sub(r).setX(0).normalize(), 0.01)), 8e-3, { n: 5, fecha: true }));
    let i = a46.sobre(r, e0(0, -0.3, -1), new RegExp(`${t}(ForeArm|Hand$)`)).p.add(y(0, 0, -0.026));
    o.principal(Ze(i, q0, 0.02, 6e-3, 9));
    let c = a46.em(t + "ForeArm", { em: i.clone().add(y(0, 0, -0.018)), anima: (l, A, p) => {
      let u = Math.min(1, p.vel / 5.5);
      l.rotation.set(0.5, 0, e * 1.35 + Math.sin(A * (1.7 + u * 5) + e) * (0.08 + u * 0.2));
    } });
    c.principal(...Ca(y(), y(0, -0.12, 0), 5, 0.0115, 55e-4)), e < 0 && kx(c, y(0, -0.115, 0), q0, 0.046, "segunda");
  });
} }, { op: "renda", rotulo: "Punhos de estrela", de: "metal", cor: Xi, cores: ds, faz(a46) {
  $0((e, t) => {
    let o = a46.em(t + "ForeArm"), { c: r, m: n, v: s } = jH(a46, t, e, 0.05, 0.19, 0.01);
    o.pano(tt(s, r, q0, [[-n, -6e-3], [-n, 0.012], [n, 0.012], [n, -6e-3]]));
    for (let i of [-1, 1]) o.principal(B0(s.map((c) => O(O(c, q0, i * n), c.clone().sub(r).setX(0).normalize(), 8e-3)), 7e-3, { n: 5, fecha: true }));
    s.forEach((i, c) => {
      if (c % 2) return;
      let l = i.clone().sub(r).setX(0).normalize();
      o.principal(u0(O(i, l, 0.014), q0, q0.clone().cross(l).negate(), Nr(0.034, 4, 0.34), 0.012, 3e-3)), o.energia(b0(O(i, l, 0.018), l, [[0, 0], [9e-3, 0], [0, 9e-3]], 5));
    });
  });
} }], cinto: [{ op: "fecho", rotulo: "Cinto de fecho", de: "metal", cor: vm, cores: ds, faz(a46) {
  let t = y(a46.cx, 1.555, 0.02), o = a46.volta(t, j, 20, { serve: mu, folga: 0.012 }), r = a46.em("Hips");
  r.couro(tt(o, t, j, [[-0.03, -4e-3], [-0.03, 0.012], [0.03, 0.012], [0.03, -4e-3]]));
  for (let n of [-0.028, 0.028]) r.metal(B0(o.map((s) => O(O(s, j, n), y(s.x - t.x, 0, s.z - t.z).normalize(), 0.012)), 45e-4, { n: 4, fecha: true }));
  kx(r, a46.sobre(y(a46.cx, 1.555, 0.1), _0, mu).p.add(y(0, 0.062, 0.036)), q0, 0.082), o.forEach((n, s) => {
    let i = y(n.x - t.x, 0, n.z - t.z).normalize();
    i.z > 0.9 || r.metal(b0(O(n, i, 0.012), i, [[0, 0], [0.012, 0], [6e-3, 0.01], [0, 0.012]], 4));
  });
} }], costas: [{ op: "xis", rotulo: "Correntes em X", de: "metal", cor: Xi, cores: { ...ds, segunda: vm }, faz(a46) {
  let e = a46.em("Spine2");
  for (let t of [1, -1]) for (let o of [1, -1]) {
    let r = Be(9, -1, 1, (n) => {
      let s = t * n * 0.19, i = 1.84 + n * 0.2;
      return a46.sobre(y(a46.cx + s, i, 0), y(0, 0, o), mu).p.add(y(0, 0, o * (0.018 + (t > 0 ? 0.01 : 0))));
    });
    e.principal(...Mo(r, 0.036, 0.0145, 68e-4));
  }
  kx(e, q8(a46, 0, 1.885, 0.045), q0, 0.085, "segunda");
} }], joelheira: [{ op: "estrela", rotulo: "Estrela de guarda", de: "metal", cor: Xi, cores: ds, faz(a46) {
  $0((e, t) => {
    let o = a46.r[t + "Leg"], r = new RegExp(`${t}(Leg|UpLeg)$`), n = e0(e * 0.1, 0, 1), s = a46.sobre(o.clone(), n, r).p.addScaledVector(n, 0.018), i = a46.em(t + "Leg"), c = j.clone().cross(n).normalize();
    i.pano(u0(O(s, j, -0.02), c, j, [[-0.062, 0.035], [-0.045, -0.07], [0, -0.13], [0.045, -0.07], [0.062, 0.035], [0, 0.075]], 0.024, 8e-3)), i.principal(u0(O(s, n, 0.014), c, j, Array.from({ length: 16 }, (l, A) => {
      let p = A / 16 * 2 * H0 + H0 / 2, u = A % 2 ? 0.02 : A % 4 ? 0.04 : 0.066;
      return [Math.cos(p) * u, Math.sin(p) * u * 1.15];
    }), 0.016, 4e-3)), i.energia(b0(O(s, n, 0.022), n, [[0, 0], [0.015, 0], [9e-3, 0.01], [0, 0.013]], 7));
  });
} }] };
var Sr = y(0, 0, -1), Zx = "#4d5058", eG = "#8d939f", _4 = /^Spine/, gn = { preto: "#141317", metal: Zx, segunda: eG, couro: "#4a3426", pano: "@junta", corpo: "@pele:.6", junta: "@junta", papel: "#d8cfbf", corda: "#8a7554" }, Jx = (a46, e, t) => {
  let o = Math.min(1, Math.max(0, (a46 - e) / (t - e)));
  return o * o * (3 - 2 * o);
}, tM = (a46, e) => {
  let t = new rn(a46);
  return Array.from({ length: e + 1 }, (o, r) => t.getPoint(r / e));
}, Xx = new Re(), XH = new Re(), $x = y(), $H = y(), o1 = y(), Xr0 = y(), w8 = y(0, -1, 0), Mm = ({ L: a46 = 0.12, f: e = 2.6, z: t = 0.2, lim: o = 62, prumo: r = 0.9, vento: n = 1, n: s = null, min: i = 0.02 } = {}) => (c, l, A, p, u) => {
  c.parent.updateWorldMatrix(true, false), c.parent.getWorldQuaternion(Xx), $x.copy(c.position).applyMatrix4(c.parent.matrixWorld), $H.copy(w8).applyQuaternion(Xx);
  let d = u.mola ??= { X: y(1e3, 0, 0), v: y(), fase: Math.random() * 9 }, f = 0.03 + 0.05 * Math.min(1, A.vel / 5.5);
  if (o1.copy($H).multiplyScalar(1 - r).addScaledVector(w8, r), o1.x += Math.sin(l * 1.9 + d.fase) * f * n, o1.z += Math.cos(l * 1.4 + d.fase) * f * n, o1.normalize().multiplyScalar(a46).add($x), d.X.distanceToSquared(o1) > 0.6) d.X.copy(o1), d.v.set(0, 0, 0);
  else if (p > 0) {
    let R = Math.min(p, 0.04), _ = 2 * H0 * e, E = Math.ceil(R / 8e-3), g = R / E;
    for (let m = 0; m < E; m++) d.v.addScaledVector(Xr0.copy(o1).sub(d.X), _ * _ * g).multiplyScalar(Math.exp(-2 * t * _ * g)), d.X.addScaledVector(d.v, g);
  }
  if (o1.copy(d.X).sub($x).normalize().applyQuaternion(XH.copy(Xx).invert()), s) {
    let R = o1.dot(s);
    R < i && o1.addScaledVector(s, i - R).normalize();
  }
  let x = w8.angleTo(o1), M = o * H0 / 180;
  c.quaternion.setFromUnitVectors(w8, o1), x > M && c.quaternion.slerp(XH.identity(), 1 - M / x), d.X.copy(w8).applyQuaternion(c.quaternion).applyQuaternion(Xx).multiplyScalar(a46).add($x);
}, al = (a46, e, t, o = 7e-3, r = () => 1) => {
  let n = [], s = a46.length, i = a46.map((p, u) => {
    let d = a46[Math.min(s - 1, u + 1)].clone().sub(a46[Math.max(0, u - 1)]).normalize(), f = d.clone().cross(e[u]).normalize(), x = f.clone().cross(d), M = t / 2 * r(u / (s - 1));
    return [O(p, f, -M), O(p, f, M), O(O(p, f, M * 0.9), x, o), O(O(p, f, -M * 0.9), x, o)];
  }), c = (...p) => p.forEach((u) => n.push(u.x, u.y, u.z));
  for (let p = 1; p < s; p++) for (let u = 0; u < 4; u++) {
    let d = (u + 1) % 4;
    c(i[p - 1][u], i[p - 1][d], i[p][d], i[p - 1][u], i[p][d], i[p][u]);
  }
  c(i[0][0], i[0][2], i[0][1], i[0][0], i[0][3], i[0][2]);
  let l = i[s - 1];
  c(l[0], l[1], l[2], l[0], l[2], l[3]);
  let A = new ue();
  return A.setAttribute("position", new Z0(n, 3)), A;
}, rM = (a46, e, t, o, r = _4) => {
  let n = tM(e.map((l) => y(a46.cx + l[0], l[1], l[2])), t), s = tM(e.map((l) => e0(l[3], l[4], l[5])), t), i = [], c = [];
  return n.forEach((l, A) => {
    let p = s[A].normalize(), u = a46.sobre(l, p, r, 0.6);
    i.push(O(u.p, p, o)), c.push(p);
  }), { P: i, N: c };
}, Yx = (a46, e, t, o, r = j, n = "metal") => {
  let s = r.clone().addScaledVector(t, -r.dot(t)).normalize(), i = s.clone().cross(t);
  a46[n](u0(e, i, s, Dt(o), o * 0.4, o * 0.1)), a46.energia(u0(O(e, t, o * 0.3), i, s, Dt(o * 0.66), o * 0.12, 0)), a46.preto(u0(O(e, t, o * 0.36), i, s, [[-o * 0.09, -o * 0.4], [o * 0.09, -o * 0.4], [o * 0.09, o * 0.4], [-o * 0.09, o * 0.4]], o * 0.06, 0), u0(O(e, t, o * 0.36), i, s, [[o * 0.12, 0], [o * 0.36, o * 0.36], [o * 0.2, o * 0.4], [0, o * 0.06], [o * 0.2, -o * 0.4], [o * 0.36, -o * 0.36]], o * 0.06, 0));
}, Sm = (a46, e, t, o, r = "segunda") => a46[r](b0(e, t, [[0, 0], [o, 0], [o, o * 0.5], [o * 0.6, o * 0.7], [0, o * 0.7]], 6)), $r0 = [[0.13, 2, 0, 0, 0.1, -1], [0.15, 2.09, 0, 0, 0.55, -1], [0.165, 2.1, -0.05, 0, 1, -0.1], [0.178, 2.08, 0, 0.1, 0.7, 1], [0.206, 1.98, 0, 0.12, 0.05, 1], [0.226, 1.87, 0, 0.3, 0, 1], [0.236, 1.77, 0, 0.85, 0, 0.8], [0.22, 1.7, -0.02, 1, 0, 0], [0.17, 1.665, -0.03, 0.7, 0, -0.8], [0.13, 1.655, 0, 0.1, 0, -1], [0.075, 1.668, 0, 0, 0, -1]], aM = (a46, e = "couro", t = [1, -1]) => {
  let o = a46.naPele(_4, true);
  for (let r of t) {
    let { P: n, N: s } = rM(a46, $r0.map((p) => [r * p[0], p[1], p[2], r * p[3], p[4], p[5]]), 30, 0.017);
    o[e](al(n, s, 0.036, 9e-3));
    let i = 14, c = a46.naPele(_4, false, n[i]), l = n[i + 1].clone().sub(n[i - 1]).normalize(), A = l.clone().cross(s[i]);
    c.segunda(u0(O(n[i], s[i], 0.011), A, l, [[-0.026, -0.016], [0.026, -0.016], [0.026, 0.016], [-0.026, 0.016]], 9e-3, 3e-3)), c.preto(u0(O(n[i], s[i], 0.017), A, l, [[-0.015, -7e-3], [0.015, -7e-3], [0.015, 7e-3], [-0.015, 7e-3]], 4e-3, 1e-3));
  }
}, oM = (a46) => {
  let e = Math.min(...[1.72, 1.82, 1.92, 2].flatMap((t) => [-0.1, 0, 0.1].map((o) => a46.sobre(y(a46.cx + o, t, 0), Sr, _4).p.z))) - 0.012;
  return { z: e, p: (t, o, r = 0) => y(a46.cx + t, o, e - r) };
}, r1 = y(-1, 0, 0), KE = (a46, e) => ({ op: a46, rotulo: e, de: "corpo", cor: "#573828", corte: AD[a46], faz() {
} }), YH = (a46, e, t, o) => {
  let r = a46.r[e], n = (s) => y(0, Math.cos(s), Math.sin(s));
  return { o: r, q: n, P: (s, i, c = 0) => {
    let l = y(r.x + t * s, r.y, r.z), A = a46.sobre(l, n(i), o, 0.5);
    return O(l, n(i), Math.max(0.03, A.p.clone().sub(l).dot(n(i))) + c);
  } };
}, KH = /^LeftArm$/, QH = /^LeftForeArm$/, gu = [[392, 26, 2300, 2222], [401, 76, 2354, 2180], [420, 116, 2404, 2142], [456, 144, 2440, 2112], [498, 158, 2460, 2098], [540, 164, 2468, 2090], [660, 166, 2470, 2088]], C8 = [[356, 22, 2262, 2186], [366, 76, 2324, 2142], [388, 116, 2386, 2108], [424, 145, 2432, 2082], [474, 161, 2460, 2070], [532, 167, 2472, 2074], [590, 169, 2474, 2084], [680, 168, 2472, 2098]], bu = [[430, 104, 2396, 2168], [460, 128, 2418, 2146], [500, 143, 2443, 2126], [540, 151, 2454, 2113], [575, 154, 2460, 2105], [620, 152, 2461, 2106], [660, 150, 2458, 2114]], L4 = (a46) => 580 - 14 * Math.cos(a46), D8 = (a46) => 602 - 20 * Math.cos(a46), Kx = (a46) => 556 - 20 * Math.cos(a46), Qx = (a46) => 556 - 14 * Math.cos(a46), _A = 0.3245 / 400, eM = (a46, e = null) => {
  let t = [], o = a46[0].length, r = (...s) => s.forEach((i) => t.push(i.x, i.y, i.z));
  if (e) for (let s = 0; s < o; s++) r(e, a46[0][s], a46[0][(s + 1) % o]);
  for (let s = 1; s < a46.length; s++) for (let i = 0; i < o; i++) {
    let c = (i + 1) % o;
    r(a46[s - 1][i], a46[s][i], a46[s][c], a46[s - 1][i], a46[s][c], a46[s - 1][c]);
  }
  let n = new ue();
  return n.setAttribute("position", new Z0(t, 3)), n.userData.folha = true, n;
}, Rm = (a46, e) => Array.from({ length: a46 }, (t, o) => e(o / a46 * 2 * H0, o)), ZH = (a46, e, t, o, r = () => 0) => {
  let n = a46[0][0], s = Array.from({ length: o }, (i, c) => Rm(t, (l, A) => {
    let p = (c + 1) / o;
    return Eo(...Ns(a46, n + (e(l) - n) * (1 - Math.cos(p * H0 / 2)), l, r(A)));
  }));
  for (let [i, c] of [[1, -9], [-26, -11]]) s.push(Rm(t, (l) => Eo(...Ns(a46, e(l) + i, l, c))));
  return eM(s, Eo(0, n - 5, (a46[0][2] + a46[0][3]) / 2));
}, xm = (a46, e, t, o, r, n) => {
  let s = Be(r + 1, t, o, (c) => Eo(...Ns(a46, e(c), c, n))), i = Be(r + 1, t, o, (c) => Eo(...Ns(a46, e(c), c, n + 40)).sub(Eo(...Ns(a46, e(c), c, n))).normalize());
  return { P: s, N: i };
}, Yr0 = (a46, e, t, o, r, n) => {
  let s = e.y, i = e.z, c = 0;
  return Array.from({ length: o }, () => {
    let l = a46.sobre(y(e.x, s - t * 0.92, 0), Sr, n).p.z - r, A = Math.atan2(Math.max(0, i - l), t * 0.92), p = Math.sin(A - c);
    return s -= t * Math.cos(A), i -= t * Math.sin(A), c = A, p;
  });
}, QE = (a46, e, t, o, r, { fora: n = Sr, zona: s = "principal", min: i = 0.12, gomos: c = 3, f: l = 2.3, esp: A = 7e-3, bico: p = true } = {}) => {
  let u = null, d = j.clone().cross(n).normalize();
  for (let f = 0; f < c; f++) {
    let x = a46.em(e, { em: f ? y(0, -r, 0) : t, pai: u, anima: Mm({ L: r, f: l - f * 0.25, z: 0.24, lim: 110, prumo: 0.96, vento: 1.8, n: f && !Array.isArray(i) ? null : n, min: i[f] ?? i }) }), M = o * (0.8 + 0.2 * f), R = o * (0.8 + 0.2 * (f + 1)), _ = f === c - 1;
    u = x, x[s](u0(y(0, -r / 2, 0), d, j, _ && p ? [[-R / 2, -r * 0.62], [R * 0.1, -r * 0.36], [R / 2, -r * 0.7], [M / 2, r * 0.54], [-M / 2, r * 0.54]] : [[-R / 2, -r * 0.54], [R / 2, -r * 0.54], [M / 2, r * 0.54], [-M / 2, r * 0.54]], A, 1e-3));
  }
  return u;
}, tG = { cabelo: [KE("raspado", "Raspado dos lados"), KE("moicano", "Moicano curto"), KE("preso", "Preso no alto")], topo: [{ op: "bone", rotulo: "Bon\xE9 para tr\xE1s", de: "pano", cor: "@junta", cores: { ...gn, pano: "@junta:.62" }, aperta: ly(gu, L4), faz(a46) {
  let e = a46.em("Head"), t = 0.56, o = (s) => {
    let i = Math.atan2(Math.sin(s), Math.cos(s)) / t;
    return L4(s) - (Math.abs(i) < 1 ? 64 * Math.sqrt(1 - i * i) : 0);
  };
  e.principal(ZH(gu, o, 44, 6));
  {
    let { P: s, N: i } = xm(gu, (A) => L4(A) - 9, -0.64, 0.64, 8, 2);
    e.preto(al(s, i, 0.0165, 4e-3));
    let { P: c, N: l } = xm(gu, (A) => L4(A) - 9, 0.12, 0.3, 2, 6);
    e.segunda(al(c, l, 0.02, 4e-3));
  }
  for (let s of [0.9, 1.75, 2.62, -0.9, -1.75, -2.62]) e.pano(B0(Be(7, 0, 1, (i) => Eo(...Ns(gu, 392 + (L4(s) - 394) * (1 - Math.cos((0.12 + 0.88 * i) * H0 / 2)), s, 1))), 22e-4, { n: 4 }));
  e.pano(b0(Eo(0, 390, 2262), j, [[0, 0], [0.013, 0], [0.011, 6e-3], [0, 8e-3]], 8));
  {
    let { P: s, N: i } = xm(gu, (c) => L4(c) - 6, t + 0.02, 2 * H0 - t - 0.02, 26, 1);
    e.pano(al(s, i, 0.011, 3e-3));
  }
  let r = (s) => (i, c) => {
    let l = i * 2 - 1, A = H0 - l * 1.02, p = 104 * Math.sqrt(Math.max(0, 1 - Math.abs(l) ** 2.6)), [u, d, f] = Ns(gu, L4(A) - 5, A, -5);
    return Eo(u * (1 + 0.05 * c), d + s + c * p * 0.36 + 17 * l * l * c, f - p * c);
  };
  e.principal($t(r(0), 12, 4, 45e-4)), e.pano(B0(Be(13, 0, 1, (s) => O(r(2)(s, 1), j, 0)), 35e-4, { n: 4 }));
  let n = Eo(...Ns(gu, 508, H0, 2));
  Yx(e, n, e0(0, 0.22, -1), 0.023);
} }, { op: "gorro", rotulo: "Gorro", de: "pano", cor: "#3a3f4a", cores: { ...gn, pano: "@junta" }, aperta: ly(C8, D8), faz(a46) {
  let e = a46.em("Head"), t = 52, o = [[-72, 1], [-66, 9], [-36, 11.5], [-7, 10.5], [0, 5], [-3, -9]];
  e.principal(ZH(C8, (i) => D8(i) - 34, t, 6, (i) => i % 2 ? 1.6 : -1.6)), e.principal(eM(o.map(([i, c]) => Rm(t, (l, A) => Eo(...Ns(C8, D8(l) + i, l, c + (c > 6 ? A % 2 ? 2 : -2 : 0)))))));
  let r = 0.62, n = Eo(...Ns(C8, D8(r) - 34, r, 13)), s = Eo(...Ns(C8, D8(r) - 34, r, 30)).sub(n).normalize();
  e.pano(u0(n, j.clone().cross(s), j, [[-0.021, -0.016], [0.021, -0.016], [0.021, 0.016], [-0.021, 0.016]], 5e-3, 15e-4)), e.energia(u0(O(n, s, 4e-3), j.clone().cross(s), j, Dt(95e-4), 3e-3, 0));
} }, { op: "solda", rotulo: "\xD3culos de solda", de: "metal", cor: "#6a6f7a", cores: { ...gn, cristal: "#1f4a3c" }, aperta: Ay(bu, Kx, 44, 34, true), faz(a46) {
  let e = a46.em("Head"), { P: t, N: o } = xm(bu, Kx, 0.62, 2 * H0 - 0.62, 30, 1);
  e.couro(al(t, o, 0.026, 6e-3));
  {
    let { P: s, N: i } = xm(bu, Kx, 2.55, 2.8, 2, 7);
    e.segunda(al(s, i, 0.032, 5e-3));
  }
  let r = (s) => Eo(s * 55, 534, 2452), n = (s) => e0(s * 0.3, 0.2, 1);
  for (let s of [1, -1]) {
    let i = r(s), c = n(s), l = (p, u) => [p * _A, u * _A];
    e.preto(b0(i, c, [l(0, -14), l(48, -16), l(52, 0), l(48, 10), l(0, 10)], 14)), e.principal(b0(i, c, [l(0, 8), l(45, 8), l(46, 30), l(42, 36), l(35, 36), l(34, 29), l(0, 29)], 14)), e.cristal(b0(O(i, c, 29 * _A), c, [l(0, 0), l(34, 0), l(20, 5), l(0, 7)], 14));
    for (let p = 0; p < 4; p++) {
      let [u, d] = Xt(c), f = p / 4 * 2 * H0 + 0.4;
      Sm(e, O(O(O(i, c, 20 * _A), u, Math.cos(f) * 45 * _A), d, Math.sin(f) * 45 * _A), y().addScaledVector(u, Math.cos(f)).addScaledVector(d, Math.sin(f)), 5e-3);
    }
    let A = Eo(...Ns(bu, Kx(s * 0.66), s * 0.66, 5));
    e.metal(u0(A.clone().lerp(O(i, q0, s * 44 * _A), 0.45), e0(s * 0.6, 0, -1), j, [[-0.02, -0.011], [0.02, -0.011], [0.02, 0.011], [-0.02, 0.011]], 7e-3, 2e-3));
  }
  e.metal(B0([O(r(1), n(1), 14 * _A).add(y(-0.03, 0, 0)), Eo(0, 526, 2482), O(r(-1), n(-1), 14 * _A).add(y(0.03, 0, 0))], 65e-4, { n: 5, liso: 3 }));
} }, { op: "bandana", rotulo: "Bandana", de: "pano", cor: "@junta", cores: { ...gn, papel: "#e2d8c4" }, aperta: Ay(bu, Qx, 38, 34, true), faz(a46) {
  let e = a46.em("Head"), t = 36;
  e.principal(eM([[-36, -5], [-32, 3], [-12, 8], [0, 5], [12, 9], [31, 5], [35, -5]].map(([r, n]) => Rm(t, (s) => Eo(...Ns(bu, Qx(s) + r * (0.86 + 0.14 * Math.cos(s)) + 5 * Math.sin(s * 2.5 + r) * 0.4, s, n))))));
  {
    let { P: r, N: n } = xm(bu, (s) => Qx(s) + 1, -H0 + 0.2, H0 - 0.2, 30, 6.5);
    e.papel(al(r, n, 75e-4, 25e-4));
  }
  let o = Eo(...Ns(bu, Qx(H0), H0, 10));
  e.principal(b0(O(o, q0, -0.021), q0, [[0, 0], [0.013, 2e-3], [0.019, 0.014], [0.019, 0.028], [0.013, 0.04], [0, 0.042]], 8));
  for (let r of [1, -1]) e.principal(B0([O(o, q0, r * 0.012), O(O(o, q0, r * 0.045), j, 0.018), O(O(o, q0, r * 0.058), j, 4e-3).add(y(0, 0, -6e-3)), O(O(o, q0, r * 0.038), j, -0.012)], [7e-3, 0.013, 0.013, 6e-3], { n: 5, liso: 2, achata: 0.6 }));
  for (let r of [1, -1]) QE(a46, "Head", O(O(o, q0, r * 0.022), Sr, 0.014).add(y(0, -8e-3, 0)), 0.03, r > 0 ? 0.062 : 0.05, { min: 0.3 });
} }], pescoco: [{ op: "placa", rotulo: "Corrente com placa", de: "metal", cor: "#b9bfca", cores: gn, faz(a46) {
  let e = [[0, 2.17, 0, 0, 0.35, -1], [0.07, 2.185, -0.05, 0.6, 0.7, -0.7], [0.115, 2.175, -0.01, 0.75, 1, 0.1], [0.105, 2.14, 0.02, 0.45, 0.8, 0.75], [0.058, 2.108, 0, 0.16, 0.45, 1], [0, 2.075, 0, 0, 0.45, 1]], t = [...e, ...e.slice(1, -1).reverse().map(([c, l, A, p, u, d]) => [-c, l, A, -p, u, d])], o = /^(Spine2|Neck)$/, { P: r } = rM(a46, [...t, e[0]], 40, 7e-3, o), n = a46.naPele(o, true);
  r.pop(), n.principal(...Mo(r, 0.017, 42e-4, 21e-4, { fecha: true, fora: (c) => c.clone().sub(y(a46.cx, 2.12, -0.02)).normalize() }));
  let s = r.reduce((c, l) => l.z > 0 && l.y < c.y ? l : c, y(0, 9, 0)).clone().add(y(0, -6e-3, 4e-3));
  a46.naPele(o, false, s).principal(Ze(s, q0, 75e-4, 2e-3, 8));
  for (let [c, l, A, p] of [[4e-3, 0.05, 0, 2.6], [-6e-3, 0.05, 0.16, 2.2]]) {
    let u = a46.em("Spine2", { em: s.clone().add(y(c, -4e-3, A ? 5e-3 : 0)), anima: Mm({ L: l, f: p, z: 0.14, n: _0, min: 0.5, vento: 0.5, lim: 75 }) }), d = y(Math.cos(A), Math.sin(A), 0), f = y(-Math.sin(A), Math.cos(A), 0), x = y(0, -0.026, 0);
    u.principal(u0(x, d, f, [[-0.0125, -0.017], [-8e-3, -0.0215], [8e-3, -0.0215], [0.0125, -0.017], [0.0125, 0.017], [8e-3, 0.0215], [-8e-3, 0.0215], [-0.0125, 0.017]], 4e-3, 12e-4)), A && u.energia(u0(x.clone().add(y(0, -2e-3, 32e-4)), d, f, Dt(72e-4), 2e-3, 0));
  }
} }, { op: "fone", rotulo: "Fone no pesco\xE7o", de: "metal", cor: Zx, cores: gn, faz(a46) {
  let e = a46.naPele(/^(Spine2|Neck)$/, false, y(a46.cx, 2.19, -0.12)), t = [[0.121, 2.188, 0.05], [0.133, 2.206, -5e-3], [0.124, 2.214, -0.07], [0.078, 2.212, -0.122], [0, 2.206, -0.142]], o = tM([...t, ...t.slice(0, -1).reverse().map(([n, s, i]) => [-n, s, i])].map(([n, s, i]) => y(a46.cx + n, s, i)), 24), r = o.map((n) => y(n.x - a46.cx, 0.1, n.z + 0.02).normalize());
  e.principal(al(o, r, 0.026, 8e-3)), e.preto(al(o.slice(7, 18).map((n, s) => O(n, r[s + 7], -0.011)), r.slice(7, 18), 0.03, 0.014));
  for (let n of [1, -1]) {
    let s = y(a46.cx + n * 0.112, 2.158, 0.085), i = e0(n * 0.72, 0.28, 0.62), [c, l] = Xt(i);
    e.preto(b0(O(s, i, -0.024), i, [[0, 0], [0.034, 0], [0.045, 7e-3], [0.045, 0.02], [0.038, 0.026], [0, 0.026]], 16)), e.principal(b0(s, i, [[0, 0], [0.043, 0], [0.044, 0.01], [0.037, 0.02], [0.027, 0.022], [0.026, 0.017], [0, 0.017]], 16)), e.junta(B0(Rm(16, (A) => O(O(O(s, i, 0.0185), c, Math.cos(A) * 0.0225), l, Math.sin(A) * 0.0225)), 3e-3, { n: 4, fecha: true })), e.preto(b0(O(s, i, 0.0165), i, [[0, 0], [0.018, 0], [0.015, 5e-3], [0, 6e-3]], 6)), e.energia(u0(O(s, i, 0.0232), c, l, Dt(75e-4), 3e-3, 0)), e.segunda(B0([y(a46.cx + n * 0.122, 2.19, 0.046), O(O(s, i, 6e-3), j, 0.046), O(O(s, i, 0.012), j, 0.028)], 65e-4, { n: 5, liso: 2 }));
  }
} }, { op: "cachecol", rotulo: "Cachecol", de: "pano", cor: "@junta", cores: { ...gn, papel: "@junta:.6" }, faz(a46) {
  let e = a46.naPele(/^(Spine2|Neck)$/, true);
  for (let [r, n, s, i, c] of [[0.124, 2.166, 0.022, 0.034, 0], [0.112, 2.2, 0.03, 0.026, 0.7]]) e.principal(B0(Rm(26, (l) => y(a46.cx + Math.sin(l) * r, n + 0.012 * Math.sin(l) ** 2 - s * Math.cos(l) + 4e-3 * Math.sin(l * 3 + c), -0.02 + Math.cos(l) * (r - 6e-3))), (l) => i * (1 + 0.1 * Math.sin(l * 2 * H0 * 5 + c)), { n: 7, fecha: true, achata: 1 }));
  let t = y(a46.cx + 0.05, 2.17, -0.178), o = /^(Spine\d?|Hips|Neck)$/;
  e.principal(b0(O(t, q0, -0.026), q0, [[0, 0], [0.02, 2e-3], [0.029, 0.018], [0.029, 0.036], [0.02, 0.05], [0, 0.052]], 8));
  for (let [r, n, s] of [[0.014, 0.125, 0.082], [-0.02, 0.1, 0.074]]) {
    let i = t.clone().add(y(r, -0.012, -0.024 - r * 0.5)), c = QE(a46, "Spine2", i, s, n, { min: Yr0(a46, i, n, 3, r > 0 ? 0.03 : 0.018, o), f: 1.9, esp: 0.011, bico: false });
    for (let l = 0; l < 5; l++) c.papel(u0(y((l - 2) * s * 0.25, -n * 0.66, 0), q0, j, [[-s * 0.07, -n * 0.13], [s * 0.07, -n * 0.13], [s * 0.09, n * 0.14], [-s * 0.09, n * 0.14]], 8e-3, 1e-3));
  }
} }], jaqueta: [{ op: "colete", rotulo: "Colete aberto", de: "pano", cor: "@junta:.8", cores: gn, faz(a46) {
  Kr0(a46);
} }, { op: "cinto", rotulo: "Cinto de ferramentas", de: "couro", cor: "#5a3d2a", cores: gn, faz(a46) {
  aG(a46);
  let e = y(a46.cx, 1.455, 0.01), t = a46.volta(e, j, 24, { serve: /^(Hips|Spine)/, folga: 0.02 }), o = a46.em("Hips");
  o.principal(tt(t, e, j, [[-0.026, -6e-3], [-0.026, 0.011], [0.026, 0.011], [0.026, -6e-3]]));
  let r = (n, s = 1.455, i = 0.034) => {
    let c = y(Math.sin(n), 0, Math.cos(n));
    return { n: c, u: j.clone().cross(c), p: O(a46.sobre(y(a46.cx, s, 0.01), c, /^(Hips|Spine)/).p, c, i) };
  };
  {
    let { p: n, n: s } = r(0);
    Yx(o, n, s, 0.042);
  }
  for (let [n, s, i] of [[-0.72, 0.082, 0.1], [2.45, 0.1, 0.11], [-2.45, 0.1, 0.11]]) {
    let { p: c, n: l, u: A } = r(n, 1.455, 0.036), p = a46.em("Hips", { em: O(c, j, 0.02), anima: Math.abs(n) < 1.5 ? Ft(l.z, n, l.x) : null }), u = (d, f, x) => y().addScaledVector(A, d).add(y(0, f, 0)).addScaledVector(l, x);
    p.principal(u0(u(0, -i / 2, 6e-3), A, j, [[-s / 2, -i / 2 + 0.012], [-s / 2 + 0.014, -i / 2], [s / 2 - 0.014, -i / 2], [s / 2, -i / 2 + 0.012], [s / 2, i / 2], [-s / 2, i / 2]], 0.036, 7e-3)), p.couro(u0(u(0, -i * 0.2, 0.03), A, j, [[-s / 2 - 4e-3, i * 0.22], [-s / 2 - 4e-3, -i * 0.14], [0, -i * 0.3], [s / 2 + 4e-3, -i * 0.14], [s / 2 + 4e-3, i * 0.22]], 9e-3, 4e-3)), p.segunda(b0(u(0, -i * 0.36, 0.034), l, [[0, 0], [9e-3, 0], [6e-3, 6e-3], [0, 7e-3]], 6));
  }
  {
    let { p: n, n: s, u: i } = r(1.05, 1.455, 0.032), c = a46.em("Hips", { em: n, anima: Ft(s.z, 1.1, s.x) });
    JH(c, y(0, -0.015, 0), i, s, 0.23);
  }
  {
    let { p: n, n: s } = r(-1.32, 1.455, 0.03), i = r(-2.05, 1.455, 0.03);
    a46.em("Hips").segunda(Ze(O(n, j, -0.028), s, 0.014, 4e-3, 8), ...Ca(O(n, j, -0.044), O(i.p, j, -0.03), 9, 95e-4, 36e-4, 0.05));
  }
} }], costas: [{ op: "mochila", rotulo: "Mochila de ferramentas", de: "pano", cor: "#6b5a3c", cores: { ...gn, pano: "#4a3f2e" }, faz(a46) {
  aM(a46);
  let { p: e } = oM(a46), t = a46.em("Spine2"), o = 1.84, r = (s, i, c = 0.035) => [[-s + c, -i], [s - c, -i], [s, -i + c], [s, i - c], [s - c, i], [-s + c, i], [-s, i - c], [-s, -i + c]];
  t.principal(u0(e(0, o, 0.055), r1, j, r(0.142, 0.172), 0.062, 0.022)), t.pano(u0(e(0, o + 0.128, 0.076), r1, j, r(0.15, 0.062, 0.028), 0.09, 0.014)), t.principal(u0(e(0, o - 0.066, 0.122), r1, j, r(0.1, 0.078, 0.022), 0.034, 0.012));
  for (let s of [1, -1]) t.principal(u0(e(s * 0.165, o - 0.075, 0.055), _0, j, r(0.034, 0.068, 0.018), 0.02, 0.01)), t.couro(u0(e(s * 0.066, o + 0.02, 0.112), r1, j, r(0.011, 0.15, 3e-3), 0.014, 3e-3)), t.segunda(u0(e(s * 0.066, o + 0.052, 0.128), r1, j, r(0.019, 0.014, 4e-3), 0.01, 3e-3));
  Yx(t, e(0, o - 0.066, 0.158), Sr, 0.037), t.couro(B0([e(-0.03, o + 0.18, 0.05), e(-0.024, o + 0.222, 0.05), e(0.024, o + 0.222, 0.05), e(0.03, o + 0.18, 0.05)], 9e-3, { n: 5 })), JH(t, e(-0.11, o + 0.275, 0.07), _0, q0, 0.22, true), t.segunda(ct(e(0.105, o + 0.14, 0.06), e(0.118, o + 0.3, 0.06), 0.012, 0.012, 7)), t.metal(b0(e(0.117, o + 0.285, 0.06), e0(0.08, 1, 0), [[0, 0], [0.018, 0], [0.018, 0.026], [0.012, 0.03], [0, 0.03]], 7)), t.junta(b0(e(0.186, o - 0.1, 0.055), j, [[0, 0], [0.028, 0], [0.03, 0.01], [0.03, 0.12], [0.018, 0.14], [0.018, 0.158], [0, 0.158]], 8)), t.metal(b0(e(0.186, o + 0.052, 0.055), j, [[0, 0], [0.021, 0], [0.021, 0.018], [0, 0.02]], 8));
  let n = a46.em("Spine2", { em: e(-0.06, o - 0.15, 0.15), anima: Mm({ L: 0.1, n: Sr, min: 0 }) });
  n.segunda(...Ca(y(), y(0, -0.045, 0), 3, 8e-3, 34e-4)), n.energia(u0(y(0, -0.07, 0), r1, j, Dt(0.019), 0.01, 2e-3));
} }, { op: "radiador", rotulo: "Dissipador de calor", de: "metal", cor: Zx, cores: gn, faz(a46) {
  aM(a46, "preto");
  let { p: e } = oM(a46), t = a46.em("Spine2"), o = 1.86;
  t.principal(u0(e(0, o, 0.03), r1, j, [[-0.1, -0.2], [0.1, -0.2], [0.135, -0.15], [0.135, 0.13], [0.1, 0.185], [-0.1, 0.185], [-0.135, 0.13], [-0.135, -0.15]], 0.034, 8e-3)), t.preto(u0(e(0, o - 0.01, 0.05), r1, j, [[-0.108, -0.16], [0.108, -0.16], [0.108, 0.14], [-0.108, 0.14]], 0.014, 2e-3));
  for (let s = 0; s < 9; s++) {
    let i = -0.096 + s * 0.024;
    if (Math.abs(i) < 0.09) for (let [c, l] of [[-0.158, -0.098], [0.088, 0.138]]) t.segunda(u0(e(i, o - 0.01 + (c + l) / 2, 0.066), _0, j, [[-0.014, -(l - c) / 2], [0.014, -(l - c) / 2], [0.014, (l - c) / 2], [-0.014, (l - c) / 2]], 8e-3, 1e-3));
  }
  for (let s of [1, -1]) for (let i = 0; i < 5; i++) t.segunda(u0(e(s * 0.105, o - 0.072 + i * 0.034, 0.062), _0, r1, [[-0.016, -0.018], [0.016, -0.018], [0.016, 0.018], [-0.016, 0.018]], 9e-3, 1e-3));
  let r = e(0, o - 5e-3, 0.056);
  t.energia(b0(r, Sr, [[0, 0], [0.072, 0], [0, 4e-3]], 14)), t.principal(b0(r, Sr, [[0.076, 0], [0.09, 0], [0.09, 0.03], [0.084, 0.034], [0.076, 0.03], [0.076, 0]], 16));
  let n = a46.em("Spine2", { em: O(r, Sr, 0.014), anima: (s, i, c, l, A) => {
    A.giro = (A.giro || 0) + l * (5 + 9 * (c.cor.pressao.value || 0) + 7 * Math.min(1, c.vel / 5.5)), s.rotation.z = A.giro;
  } });
  for (let s = 0; s < 6; s++) {
    let i = s / 6 * 2 * H0, c = y(Math.cos(i), Math.sin(i), 0), l = y(-Math.sin(i), Math.cos(i), 0.55).normalize();
    n.segunda(u0(O(y(), c, 0.042), l, c, [[-0.012, -0.03], [0.012, -0.03], [0.024, 0.028], [-0.012, 0.028]], 4e-3, 1e-3));
  }
  n.metal(b0(y(0, 0, 4e-3), Sr, [[0, 0], [0.018, 0], [0.016, 0.014], [0, 0.018]], 8));
  for (let s of [0.3, 0.3 + H0 / 2]) t.principal(Tr(O(r, Sr, 0.034), y(Math.cos(s), Math.sin(s), 0), y(-Math.sin(s), Math.cos(s), 0), 0.17, 7e-3, 6e-3, 1e-3));
  for (let [s, i] of [[0.115, 0.165], [-0.115, 0.165], [0.115, -0.175], [-0.115, -0.175]]) Sm(t, e(s * 0.86, o + i * 0.98, 0.05), Sr, 0.011);
  for (let s of [1, -1]) {
    let i = e(s * 0.075, o + 0.17, 0.045), c = e(s * 0.1, o + 0.265, 0.08);
    t.metal(B0([i, O(i, j, 0.045), c], [0.021, 0.021, 0.024], { n: 8, liso: 3 })), t.energia(b0(O(c, e0(s * 0.2, 1, -0.4), -4e-3), e0(s * 0.2, 1, -0.4), [[0, 0], [0.018, 0], [0, 7e-3]], 8));
  }
  for (let s of [1, -1]) {
    for (let i of [0, 0.03]) t.preto(B0([e(s * 0.118, o + 0.1 - i, 0.034), e(s * (0.172 - i * 0.5), o + 0.095 - i, 0.036), e(s * (0.184 - i * 0.8), o, 0.036), e(s * (0.172 - i * 0.5), o - 0.115 + i, 0.036), e(s * 0.118, o - 0.12 + i, 0.034)], 0.0105, { n: 6, liso: 3 }));
    t.segunda(u0(e(s * 0.172, o - 8e-3, 0.038), r1, j, [[-0.026, -0.013], [0.026, -0.013], [0.026, 0.013], [-0.026, 0.013]], 0.034, 4e-3));
  }
} }, { op: "espada", rotulo: "Espada de sucata", de: "metal", cor: "#7d8390", cores: gn, faz(a46) {
  Qr0(a46);
} }, { op: "skate", rotulo: "Skate remendado", de: "corpo", cor: "@junta", cores: gn, faz(a46) {
  Zr0(a46);
} }], braco: [{ op: "pano", rotulo: "Pano amarrado", de: "pano", cor: "@junta", cores: gn, faz(a46) {
  let e = a46.em("LeftArm"), t = a46.r.LeftArm, o = y(t.x + 0.243, t.y, t.z), r = a46.volta(o, q0, 28, { serve: KH, folga: 4e-3 }), n = (l) => l.clone().sub(o).setX(0).normalize();
  e.principal(eM([[-0.036, 0], [-0.032, 7e-3], [-0.012, 0.012], [-2e-3, 7e-3], [0.012, 0.013], [0.031, 7e-3], [0.036, 0]].map(([l, A], p) => r.map((u, d) => O(O(u, q0, l + 6e-3 * Math.sin(d / 28 * 4 * H0 + p * 0.5)), n(u), A)))));
  let s = y(0, 0.1, -1).normalize(), i = r.reduce((l, A) => A.clone().sub(o).normalize().dot(s) > l.clone().sub(o).normalize().dot(s) ? A : l), c = O(i, s, 0.012);
  e.principal(b0(O(c, j, -0.02), j, [[0, 0], [0.012, 2e-3], [0.018, 0.013], [0.018, 0.027], [0.012, 0.038], [0, 0.04]], 8));
  for (let l of [1, -1]) QE(a46, "LeftArm", O(O(c, j, l * 0.012), s, 0.012), 0.034, l > 0 ? 0.062 : 0.05, { fora: s, min: 0.12 });
} }, { op: "corrente", rotulo: "Corrente enrolada", de: "metal", cor: eG, cores: gn, faz(a46) {
  let e = a46.em("LeftArm"), t = a46.r.LeftArm, o = KH, r = y(t.x + 0.24, t.y, t.z), n = a46.volta(r, q0, 40, { serve: o, folga: 7e-3 }), s = Be(79, 0, 2.4, (A) => {
    let p = A % 1 * 40, u = Math.floor(p);
    return n[u % 40].clone().lerp(n[(u + 1) % 40], p - u).setX(t.x + 0.198 + 0.034 * A);
  });
  e.principal(...Mo(s, 0.03, 72e-4, 34e-4, { fora: (A) => A.clone().sub(r).setX(0).normalize() }));
  let i = s.at(-1), c = i.clone().sub(r).setX(0).normalize(), l = null;
  for (let A = 0; A < 2; A++) {
    let u = a46.em("LeftArm", { em: A ? y(0, -0.06, 0) : O(i, c, 6e-3), pai: l, anima: Mm({ L: 0.06, f: 2.8 + A * 0.3, z: 0.16, lim: 120, prumo: 1, n: A ? null : c, min: 0.1 }) });
    l = u, u.principal(...Ca(y(), y(0, -0.06, 0), 2, 0.0135, 56e-4)), A && u.segunda(B0([y(0, -0.06, 0), y(0, -0.06 - 0.022, 0), y(0.016, -0.06 - 0.04, 0), y(0.03, -0.06 - 0.024, 0), y(0.026, -0.06 - 0.01, 0)], [5e-3, 6e-3, 6e-3, 5e-3, 2e-3], { n: 5, liso: 2 }));
  }
} }, { op: "tubos", rotulo: "Mangueiras de press\xE3o", de: "corpo", cor: "#26262b", cores: gn, faz(a46) {
  let e = YH(a46, "LeftForeArm", 1, QH), t = a46.em("LeftForeArm");
  for (let [o, r, n] of [[-1.02, 0.0115, 0.075], [-1.36, 0.0135, 0.05], [-1.72, 0.0115, 0.075]]) {
    let s = [[n, -2e-3], [n + 0.03, 0.012], [0.16, 0.02], [0.24, 0.022], [0.305, 0.014], [0.335, -4e-3]].map(([c, l]) => e.P(c, o + 0.14 * Math.sin((c - 0.05) * 11), l + r * 0.7)), i = tM(s, 34);
    t.principal(B0(i, (c) => r * (1 + 0.13 * (Math.round(c * 34) % 2)), { n: 7 }));
    for (let [c, l] of [[3, 5], [29, 31]]) t.metal(B0(i.slice(c, l + 1), r * 1.45, { n: 8 }));
    for (let c of [6, 28]) t.pano(B0(i.slice(c, c + 2), r * 1.32, { n: 8 }));
  }
} }, { op: "lamina", rotulo: "L\xE2mina do cotovelo", de: "metal", cor: Zx, cores: gn, faz(a46) {
  let e = YH(a46, "LeftForeArm", 1, QH), t = -1.3, o = e.q(t), r = e.P(0.13, t, 4e-3), n = a46.em("LeftForeArm");
  n.segunda(u0(r, q0, o, [[0.17, -4e-3], [0.13, 0.03], [0.05, 0.056], [-0.05, 0.07], [-0.15, 0.072], [-0.25, 0.06], [-0.35, 0.03], [-0.25, 0.034], [-0.16, 0.026], [-0.1, 6e-3]], 8e-3, 35e-4)), n.principal(u0(r, q0, o, [[0.15, -0.012], [0.12, 0.014], [0.04, 0.034], [-0.05, 0.044], [-0.14, 0.044], [-0.21, 0.034], [-0.15, 0.022], [-0.09, -0.012]], 0.02, 6e-3)), n.energia(...[1, -1].map((s) => u0(O(r, y().crossVectors(q0, o), s * 0.0102), q0, o, [[0.09, 0.012], [0, 0.03], [-0.1, 0.033], [0, 0.022]], 3e-3, 0)));
  for (let s of [0.07, -0.05]) for (let i of [1, -1]) Sm(n, O(O(r, q0, s), y().crossVectors(q0, o), i * 0.01), y().crossVectors(q0, o).multiplyScalar(i), 6e-3);
} }], punho: [{ op: "faixa", rotulo: "Bandagem de luta", de: "papel", cor: "#cfc4ae", cores: gn, faz(a46) {
  let e = /^Right(ForeArm|Hand)$/, t = a46.r.RightHand, o = a46.em("RightForeArm"), r = a46.em("RightHand");
  for (let i = 0; i < 6; i++) {
    let c = 0.018 + i * 0.03, l = y(t.x + c, t.y, t.z), A = e0(1, 0.16 * (i % 2 ? 1 : -1), 0.1), p = a46.volta(l, A, 14, { serve: e, folga: 3e-3 + 22e-4 * (i % 2) });
    o[i === 4 ? "segunda" : "principal"](tt(p, l, A, [[-0.018, -4e-3], [-0.017, 6e-3], [0.017, 6e-3], [0.018, -4e-3]]));
  }
  for (let [i, c] of [[-0.026, 0.12], [-0.058, -0.14]]) {
    let l = y(t.x + i, t.y - 4e-3, t.z + 8e-3), A = e0(1, 0, c), p = a46.volta(l, A, 14, { serve: /^RightHand$/, folga: 35e-4, R: 0.12 });
    r.principal(tt(p, l, A, [[-0.017, -4e-3], [-0.016, 55e-4], [0.016, 55e-4], [0.017, -4e-3]]));
  }
  let n = a46.sobre(y(t.x + 0.14, t.y, t.z), e0(0, -0.5, -1), e, 0.4).p, s = null;
  for (let i = 0; i < 2; i++) {
    let l = a46.em("RightForeArm", { em: i ? y(0, -0.075, 0) : O(n, e0(0, -0.5, -1), 6e-3), pai: s, anima: Mm({ L: 0.075, f: i ? 2.2 : 2.6, z: 0.26, lim: 120, prumo: 1, vento: 2 }) });
    s = l, l.principal(u0(y(0, -0.075 / 2, 0), q0, j, i ? [[-0.013, -0.075 / 2 - 0.012], [2e-3, -0.075 / 2 + 4e-3], [0.012, -0.075 / 2 - 4e-3], [0.014, 0.075 / 2], [-0.014, 0.075 / 2]] : [[-0.014, -0.075 / 2], [0.014, -0.075 / 2], [0.013, 0.075 / 2], [-0.013, 0.075 / 2]], 35e-4, 1e-3));
  }
} }, { op: "munhequeira", rotulo: "Munhequeira", de: "pano", cor: "@junta", cores: gn, faz(a46) {
  let e = /^Right(ForeArm|Hand)$/, t = a46.r.RightHand, o = y(t.x + 0.066, t.y, t.z), r = a46.volta(o, q0, 16, { serve: e, folga: 2e-3 }), n = a46.em("RightForeArm");
  n.principal(tt(r, o, q0, [[-0.042, -4e-3], [-0.043, 8e-3], [-0.036, 0.013], [0.036, 0.014], [0.044, 9e-3], [0.043, -4e-3]]));
  for (let i of [-0.022, 0.024]) n.preto(tt(r, y(o.x, o.y, o.z), q0, [[i - 5e-3, 0.01], [i - 4e-3, 0.0155], [i + 4e-3, 0.0155], [i + 5e-3, 0.01]]));
  let s = a46.sobre(o, j, e, 0.4).p;
  Yx(n, O(s, j, 0.015), j, 0.02, q0);
} }, { op: "luva", rotulo: "Luva sem dedos", de: "couro", cor: "#33291f", cores: gn, faz(a46) {
  let e = a46.r.RightHand, t = /^Right(ForeArm|Hand)$/;
  a46.casca("principal", (c, l, A) => /^Right(Hand|ForeArm)$/.test(A) && c.x < e.x + 0.045 && c.x > e.x - 0.098, 65e-4);
  let o = y(e.x + 0.034, e.y, e.z), r = a46.volta(o, q0, 14, { serve: t, folga: 7e-3 }), n = a46.em("RightForeArm");
  n.principal(tt(r, o, q0, [[-0.014, -6e-3], [-0.014, 8e-3], [0.014, 8e-3], [0.014, -6e-3]])), n.junta(tt(r, o, q0, [[-6e-3, 4e-3], [-6e-3, 0.0105], [6e-3, 0.0105], [6e-3, 4e-3]]));
  let s = a46.em("RightHand"), i = a46.sobre(y(e.x - 0.05, e.y, e.z), j, /^RightHand$/, 0.3).p;
  s.metal(u0(O(i, j, 9e-3), q0, Sr, [[-0.028, -0.032], [0.022, -0.028], [0.022, 0.028], [-0.028, 0.032]], 9e-3, 3e-3)), s.energia(u0(O(i, j, 0.0155), q0, Sr, [[-0.02, -4e-3], [0.014, -4e-3], [0.014, 4e-3], [-0.02, 4e-3]], 4e-3, 0));
} }] };
