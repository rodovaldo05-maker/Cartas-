function JH(a46, e, t, o, r, n = false) {
  let s = (c, l) => O(O(e, t, c), j, l), i = r * 0.13;
  if (n) {
    a46.segunda(u0(s(0, 0), t, j, [[-i * 0.36, -r * 0.3], [i * 0.36, -r * 0.3], [i * 0.42, -i * 1.1], [i * 1.05, -i * 0.4], [i * 0.95, i * 0.7], [i * 0.42, i * 0.95], [i * 0.4, i * 0.05], [-i * 0.4, -i * 0.1], [-i * 0.5, i * 0.85], [-i, i * 0.5], [-i * 0.95, -i * 0.5], [-i * 0.42, -i * 1.1]], 0.014, 4e-3), u0(s(0, -r * 0.62), t, j, [[-i * 0.34, -r * 0.36], [i * 0.34, -r * 0.36], [i * 0.34, r * 0.36], [-i * 0.34, r * 0.36]], 0.01, 3e-3));
    return;
  }
  a46.segunda(Ze(s(0, -i * 0.8), o, i * 0.62, i * 0.24, 10, 5), u0(s(0, -r * 0.5), t, j, [[-i * 0.3, -r * 0.34], [i * 0.3, -r * 0.34], [i * 0.34, r * 0.32], [-i * 0.34, r * 0.32]], 0.01, 3e-3), u0(s(0, -r * 0.9), t, j, [[i * 0.36, r * 0.09], [-i * 0.36, r * 0.09], [-i * 1, i * 0.2], [-i * 0.9, -i * 0.8], [-i * 0.42, -i * 0.9], [-i * 0.4, 0], [i * 0.4, 0], [i * 0.5, -i * 0.8], [i, -i * 0.5], [i * 0.95, i * 0.4]], 0.014, 4e-3));
}
function aG(a46, e = "corpo", t = 1.355) {
  let r = /^(Hips|Spine)|UpLeg/, n = [1.5, 1.455, 1.405, t], s = n.map((u, d) => a46.volta(y(a46.cx, u, 0.01), j, 28, { serve: r, folga: [5e-3, 0.011, 0.015, 0.02][d] }));
  for (let u = 0; u < 28; u++) for (let d = 1; d < 4; d++) {
    let f = y(a46.cx, n[d], 0.01), x = s[d][u].clone().sub(f), M = s[d - 1][u].clone().sub(y(a46.cx, n[d - 1], 0.01)), R = Math.max(x.length(), M.length() * 0.985);
    s[d][u].copy(O(f, x.normalize(), R));
  }
  let i = [], c = (u, d) => s[u][(d + 28) % 28], l = (...u) => u.forEach((d) => i.push(d.x, d.y, d.z)), A = s[3].map((u) => O(u, y(u.x - a46.cx, 0, u.z - 0.01).normalize(), -0.012));
  s.push(A);
  for (let u = 1; u < 5; u++) for (let d = 0; d < 28; d++) l(c(u - 1, d), c(u, d), c(u, d + 1), c(u - 1, d), c(u, d + 1), c(u - 1, d + 1));
  let p = new ue();
  p.setAttribute("position", new Z0(i, 3)), p.userData.folha = true, a46.naPele(/^(Hips|Spine)/, true)[e](p);
}
function ZE(a46, e, t, o, r) {
  let n = a46.m, s = n.malha.geometry, i = s.index, c = s.attributes.position, l = s.attributes.skinIndex, A = s.attributes.skinWeight, p = n.lisas ??= /* @__PURE__ */ new Map(), u = (g) => [g.x, g.y, g.z].map((m) => Math.round(m * 4e3)).join(), d = { P: [], C: [], J: [], W: [] }, f = (g) => o.map((m) => m(g));
  if (!p.size) for (let g = 0; g < i.count; g += 3) {
    let [m, b, h] = [0, 1, 2].map((S) => y().fromBufferAttribute(c, i.getX(g + S))), v = b.clone().sub(m).cross(h.clone().sub(m));
    for (let S of [m, b, h]) {
      let L = u(S);
      (p.get(L) || p.set(L, y()).get(L)).add(v);
    }
  }
  let x = (g) => {
    let m = y().fromBufferAttribute(c, g), b = /* @__PURE__ */ new Map();
    for (let v = 0; v < 4; v++) {
      let S = A.getComponent(g, v);
      S > 0 && b.set(l.getComponent(g, v), S);
    }
    let h = p.get(u(m)).clone();
    return m.y < 1.62 && (h.y = 0), { p: m, n: h.normalize(), w: b, d: f(m), b: [] };
  }, M = (g, m, b, h) => {
    let v = /* @__PURE__ */ new Map();
    for (let [L, T] of g.w) v.set(L, T * (1 - b));
    for (let [L, T] of m.w) v.set(L, (v.get(L) || 0) + T * b);
    let S = g.p.clone().lerp(m.p, b);
    return { p: S, n: g.n.clone().lerp(m.n, b), w: v, d: h ? g.d.map((L, T) => L + (m.d[T] - L) * b) : f(S), b: g.b.filter((L) => m.b.includes(L)) };
  }, R = (g, m) => {
    d.P.push(g.p.x + g.n.x * m, g.p.y + g.n.y * m, g.p.z + g.n.z * m), d.C.push(g.p.y, g.p.z, g.p.x, 0.3);
    let b = [...g.w].sort((v, S) => S[1] - v[1]).slice(0, 4), h = b.reduce((v, S) => v + S[1], 0);
    for (let v = 0; v < 4; v++) d.J.push(b[v]?.[0] || 0), d.W.push((b[v]?.[1] || 0) / h);
  }, _ = (g, m) => {
    let b = g.p.distanceTo(m.p);
    return b > 0.075 && g.d.some((h, v) => h < 0 != m.d[v] < 0 || Math.min(Math.abs(h), Math.abs(m.d[v])) < b * 0.25) && !g.d.some((h, v) => Math.max(h, m.d[v]) < -b);
  }, E = (g, m = 4) => {
    let b = g.map((S, L) => _(S, g[(L + 1) % 3])), h = b.filter(Boolean).length;
    if (h && m) {
      let S = h === 3 ? 0 : h === 1 ? b.indexOf(true) : (b.indexOf(false) + 1) % 3, [L, T, q] = [g[S], g[(S + 1) % 3], g[(S + 2) % 3]], D = M(L, T, 0.5);
      if (h === 1) {
        E([L, D, q], m - 1), E([D, T, q], m - 1);
        return;
      }
      let w = M(T, q, 0.5);
      if (h === 2) {
        E([D, T, w], m - 1), E([L, D, w], m - 1), E([L, w, q], m - 1);
        return;
      }
      let C = M(q, L, 0.5);
      for (let z of [[L, D, C], [D, T, w], [C, w, q], [D, w, C]]) E(z, m - 1);
      return;
    }
    let v = g;
    if (o.forEach((S, L) => {
      let T = [];
      v.forEach((q, D) => {
        let w = v[(D + 1) % v.length], C = q.d[L], z = w.d[L];
        if (C >= 0 && T.push(z < 0 && C === 0 ? { ...q, b: [...q.b, L] } : q), C >= 0 != z >= 0 && C !== 0) {
          let P = M(q, w, C / (C - z), true);
          P.d[L] = 0, P.b.push(L), T.push(P);
        }
      }), v = T;
    }), !(v.length < 3)) {
      for (let S = 2; S < v.length; S++) for (let L of [v[0], v[S - 1], v[S]]) R(L, r(L.p));
      v.forEach((S, L) => {
        let T = v[(L + 1) % v.length];
        if (!S.b.some((w) => T.b.includes(w))) return;
        let q = r(S.p), D = r(T.p);
        R(T, D), R(S, q), R(S, -3e-3), R(T, D), R(S, -3e-3), R(T, -3e-3);
      });
    }
  };
  for (let g = 0, m = 0; g < i.count; g += 3, m++) t.test(n.nomes[n.dono[m]]) && E([0, 1, 2].map((b) => x(i.getX(g + b))));
  a46.pronta(e, d);
}
function Kr0(a46) {
  let e = /^(Spine|Hips|Neck)/, t = (c) => 0.196 + 0.03 * (1 - Jx(c, 1.44, 1.62)) - 0.075 * Jx(c, 2.03, 2.12), o = (c) => 0.012 + 0.016 * (1 - Jx(c.y, 1.45, 1.66)), r = (c, l) => (A) => c(A) - l, n = [(c) => Math.max(Math.abs(c.x - a46.cx) - t(c.y), -1.4 * c.z), (c) => Math.hypot(c.x - a46.cx, c.z + 0.035) - 0.118, (c) => {
    let l = c.x - a46.cx;
    return Math.max((l > 0 ? 0.225 : 0.25) - Math.abs(l), Math.hypot(c.z + 0.075, (c.y - 2) * 0.92) - (l > 0 ? 0.185 : 0.165));
  }, (c) => c.y - 1.452];
  ZE(a46, "principal", e, n.map((c) => r(c, 0.011)), o), n.forEach((c) => ZE(a46, "preto", e, [...n, (l) => 0.017 - c(l)], (l) => o(l) + 6e-3));
  for (let c of [1.6, 1.665]) ZE(a46, "papel", e, [r(n[0], 0.016), (l) => l.y - c + 0.015, (l) => c + 0.015 - l.y], (l) => o(l) + 35e-4);
  let s = a46.naPele(/^Spine/, false, y(a46.cx, 1.92, -0.24)), i = (c, l) => O(a46.sobre(y(a46.cx + c, l, 0), Sr, _4).p, Sr, 0.019);
  for (let c of [1, -1]) s.papel(B0([[0, 1.82], [c * 0.066, 1.886], [c * 0.066, 1.932], [c * 0.03, 1.97]].map(([l, A]) => i(l, A)), 95e-4, { n: 4 }));
  s.papel(B0([i(0, 2), i(0, 1.94), i(0, 1.88)], 95e-4, { n: 4 })), aG(a46, "corpo", 1.375);
}
function Qr0(a46) {
  aM(a46, "couro", [-1]);
  let { p: e, z: t } = oM(a46), o = a46.em("Spine2"), r = y(a46.cx - 0.2, 2.13, t - 0.047), n = y(0.36, -0.86, 0).normalize(), s = y(-n.y, n.x, 0), i = (A, p, u = 0) => O(O(O(r, n, p), s, A), Sr, u), c = (A) => A;
  {
    let { P: A, N: p } = rM(a46, [[-0.085, 1.665, 0, 0, 0, -1], [-0.05, 1.685, 0, 0, 0, -1], [-0.02, 1.715, 0, 0, 0, -1]], 5, 0.016);
    a46.naPele(_4, true).couro(al(A, p, 0.036, 9e-3));
  }
  o.metal(u0(e(-0.055, 1.86, 8e-3), r1, j, Dt(0.075), 0.024, 6e-3));
  for (let A of [0.2, 0.42]) o.couro(u0(i(0, A, -4e-3), s, n, [[-0.072, -0.021], [0.074, -0.021], [0.074, 0.021], [-0.072, 0.021]], 0.05, 6e-3)), Sm(o, i(0.05, A, 0.026), Sr, 0.01);
  o.principal(u0(i(0, 0), s, n, c([[-0.046, 0], [0.05, 0], [0.056, 0.13], [0.047, 0.145], [0.06, 0.3], [0.05, 0.318], [0.062, 0.48], [0.054, 0.5], [0.06, 0.62], [-0.02, 0.8], [-0.05, 0.72]]), 0.016, 4e-3)), o.segunda(u0(i(-0.028, 0.36), s, n, [[-0.032, -0.34], [6e-3, -0.34], [6e-3, 0.3], [-0.022, 0.38], [-0.032, 0.33]], 0.026, 4e-3)), o.energia(u0(i(0.012, 0.36), s, n, [[-35e-4, -0.32], [35e-4, -0.32], [35e-4, 0.24], [0, 0.27], [-35e-4, 0.24]], 0.02, 1e-3));
  for (let A of [0.07, 0.31, 0.53, 0.64]) Sm(o, i(-0.026, A, 0.014), Sr, 85e-4, "metal");
  o.metal(u0(i(0, -0.014), s, n, [[-0.085, -0.012], [-0.06, -0.022], [0.06, -0.022], [0.098, 4e-3], [0.088, 0.022], [-0.075, 0.016]], 0.036, 6e-3)), o.couro(B0([i(0, -0.03), i(0, -0.2)], (A) => 0.0165 + 2e-3 * (Math.round(A * 10) % 2), { n: 6, liso: 10, achata: 0.8 })), o.metal(b0(i(0, -0.195), n.clone().negate(), [[0, 0], [0.024, 0], [0.024, 0.026], [0.014, 0.034], [0, 0.034]], 6)), a46.em("Spine2", { em: i(0, -0.222), anima: Mm({ L: 0.1, n: Sr, min: 0.05, vento: 2 }) }).junta(u0(y(0, -0.062, 0), q0, j, [[-0.011, 0.06], [0.011, 0.06], [0.017, -0.05], [4e-3, -0.036], [-0.01, -0.062]], 4e-3, 1e-3));
}
function Zr0(a46) {
  aM(a46, "preto");
  let { z: e } = oM(a46), t = a46.em("Spine2"), o = y(a46.cx, 1.79, e - 0.034), r = -0.13, n = y(Math.sin(r), Math.cos(r), 0), s = y(n.y, -n.x, 0), i = 0.37, c = (f) => 0.075 * Jx(Math.abs(f), 0.62, 1) ** 1.3, l = (f) => 0.092 * Math.sqrt(Math.max(0.03, 1 - Math.max(0, (Math.abs(f) - 0.74) / 0.27) ** 2)), A = (f, x, M = 0) => O(O(O(o, n, x * i), s, f * l(x)), Sr, M + c(x) + 0.012 * f * f), p = 14, u = (f) => (x, M) => A(1 - 2 * x, M * 2 - 1, f);
  t.principal($t(u(6e-3), 5, p, 8e-3)), t.preto($t((f, x) => u(-75e-4)(1 - f, x), 5, p, 6e-3));
  let d = (f, x, M, R, _, E = 0.0105, g = 0) => t[_]($t((m, b) => A(M + (R - M) * (1 - m), f + (x - f) * b + g * m, E), 3, 3, 4e-3));
  d(-0.36, -0.22, -0.97, 0.97, "papel", 0.0105, 0.12), d(-0.12, -0.06, -0.97, 0.97, "papel", 0.0105, 0.12), d(0.06, 0.34, -0.12, 0.12, "papel"), d(0.14, 0.26, -0.55, 0.55, "papel", 0.0112);
  for (let f of [0.5, -0.5]) {
    for (let x of [-0.3, 0.3]) for (let M of [-0.05, 0.05]) Sm(t, A(x, f + M, 85e-4), Sr, 5e-3);
    t.metal(u0(A(0, f, 0.016), s, n, [[-0.028, -0.036], [0.028, -0.036], [0.028, 0.036], [-0.028, 0.036]], 0.012, 3e-3), u0(A(0, f, 0.032), s, n, [[-0.05, -0.012], [0.05, -0.012], [0.05, 0.012], [-0.05, 0.012]], 0.022, 5e-3));
    for (let x of [1, -1]) {
      let M = O(O(A(0, f), s, x * 0.05), Sr, 0.04), R = s.clone().multiplyScalar(x);
      t.junta(b0(M, R, [[0, 0], [0.024, 0], [0.028, 6e-3], [0.028, 0.028], [0.024, 0.034], [0, 0.034]], 10)), t.segunda(b0(O(M, R, 0.033), R, [[0, 0], [0.011, 0], [9e-3, 4e-3], [0, 4e-3]], 6));
    }
  }
  for (let [f, x] of [[1.992, 0.146], [1.66, 0.17]]) {
    let { P: M, N: R } = rM(a46, [-1, -0.5, 0, 0.5, 1].map((E) => [E * x, f, 0, 0, 0, -1]), 10, 0.014);
    a46.naPele(_4, true).preto(al(M, R, 0.036, 9e-3));
    let _ = -Math.tan(r) * (1.79 - f);
    t.couro(u0(y(a46.cx + _, f, e - 0.012), r1, j, [[-0.05, -0.02], [0.05, -0.02], [0.05, 0.02], [-0.05, 0.02]], 0.05, 4e-3));
  }
}
var JE = { original: jU, espantalho: HH, bruto: gH, behemoth: YU, septico: xH, peste: JU, vanguarda: SH, imperial: {}, automato: LH, cronos: {}, laminar: _H, lord: {}, lobisomem: wH, anubis: {}, trovao: zH, arauto: tH, sombra: FH, chamas: cH, eclipse: pH, almas: NH, vael: kH, kaelen: tG };
var nM = Object.keys(ea), rt = (a46) => document.querySelector(a46), EA = (a46) => JSON.parse(JSON.stringify(a46)), eT = (a46, e) => JSON.stringify(a46) === JSON.stringify(e), $i = (a46) => a46[Math.floor(Math.random() * a46.length)], We = (a46, e = {}, ...t) => {
  let o = document.createElement(a46);
  for (let [r, n] of Object.entries(e)) n != null && (r === "class" ? o.className = n : /-|role/.test(r) ? o.setAttribute(r, n) : o[r] = n);
  return o.append(...t.flat().filter((r) => r != null && r !== false)), o;
}, oG = "http://www.w3.org/2000/svg", ol = (a46, e = "") => {
  if (a46 === "soco") return Lm(a46, e);
  let t = document.createElementNS(oG, "svg"), o = document.createElementNS(oG, "use");
  return t.setAttribute("viewBox", "0 0 64 64"), t.setAttribute("aria-hidden", "true"), e && t.setAttribute("class", e), o.setAttribute("href", "#i-" + a46), t.append(o), t;
}, ym = (a46, e) => {
  let [t, o, r] = um[e];
  for (let [n, s] of [["--pod", l4[e]], ["--f1", t], ["--f2", o], ["--m", r]]) a46.style.setProperty(n, s);
}, tT = (a46, e, t, o) => We("button", { "aria-pressed": t, onclick: o }, ol(a46), We("span", {}, e)), vu = (a46, ...e) => a46.replaceChildren(...e.flat().filter(Boolean)), rG = (a46, e = 0) => [...a46].map((t, o) => We("i", { class: "ficha " + t + (o < e ? " feita" : ""), title: nG[t] }, Jr0[t] || Lm({ S: "soco", C: "chute", F: "forte", P: "pulo", E: "esquiva", H: "habilidade" }[t]))), Jr0 = { D: "Corre", T: "Troca" }, Lm = (a46, e = "", t = Ax(a46)) => We("img", { src: t, alt: "", draggable: false, class: e }), nG = { S: "Soco", C: "Chute", F: "Golpe forte", H: "Habilidade", D: "Correndo", P: "No pulo (s\xF3 na Lateral fixa)", E: "Depois da esquiva", T: "Troca de arma" }, sM = (a46) => ea[a46].posturas?.map((e) => ({ kit: e.kit, nome: e.postura })) || [{ kit: a46, nome: "" }], xu = (a46) => sM(a46).flatMap(({ kit: e }, t) => Ez[e].map(([o, r]) => ({ v: o, nome: r, kit: e, i: t }))), en0 = (a46, e) => qz(a46, e).map(([t, o]) => i8[t].golpes[o]).filter(Boolean).join(" \xB7 "), z8 = { gCabeca: [0.6, 0.23, 0.45], gRosto: [0.54, 0.19, 0.4], gPescoco: [0.46, 0.21, 0.4], gPeito: [0.36, 0.24, 0.45], gCostas: [0.42, 0.33, 2.3], gCauda: [0.4, 0.34, 2.2], gPatas: [0.3, 0.3, 0.7], gPelo: [0.38, 0.33, 0.75], cartola: [2.5, 0.75, 0.45], cachecol: [1.95, 0.75, 2.5], faixa: [0.95, 0.85, 2.7], costas: [1.75, 0.7, 2.8], cruz: [1.7, 0.62, 0.35], ombreira: [2, 0.62, 0.75], capa: [1.5, 1, 2.6], nemes: [2.52, 0.62, 0.45], colar: [1.95, 0.55, 0.35], bracal: [1.3, 0.7, -0.7], faixas: [1.45, 0.75, 0.7], grevas: [0.55, 0.65, 0.45], topo: [2.38, 0.66, 0.45], crista: [2.42, 0.66, 0.45], correntes: [1.8, 0.7, 0.4], mascara: [2.25, 0.42, 0.4], rosto: [2.2, 0.5, 0.35], capuz: [2.3, 0.48, 0.4], tabardo: [0.95, 0.75, 0.3], saiote: [0.95, 0.85, 1.1], espada: [0.95, 0.95, -0.7], machado: [1.5, 1.15, -0.4], orelhas: [2.4, 0.5, 0.55], coleira: [2.05, 0.6, 0.35], algemas: [1.3, 0.7, -0.7], cinto: [1.4, 0.65, 0.35], tornozeleiras: [0.4, 0.6, 0.5], cauda: [1, 0.9, 2.5], dorso: [1.75, 0.78, 2.75], canos: [1.75, 0.7, 2.6], flanco: [1.95, 0.68, 0.6], ombros: [1.95, 0.6, 0.55], ombreiras: [1.95, 0.6, 0.55], frisos: [1.95, 0.6, 0.55], alcas: [1.8, 0.6, 0.3], peito: [1.75, 0.6, 0.35], bracos: [1.35, 0.7, -0.7], engrenagens: [1.45, 0.75, 0.7], cravos: [1.1, 0.75, -0.6], laminas: [1.2, 0.85, 0.75], escudo: [1.25, 0.85, 0.85], emblema: [1.25, 0.7, 0.95], cintura: [1.15, 0.6, 0.35], cinturao: [1.2, 0.6, 0.35], tanga: [1, 0.65, 0.3], placas: [1, 0.65, 0.6], pernas: [0.75, 0.7, 0.4], joelheiras: [0.7, 0.55, 0.45], aletas: [0.6, 0.6, 0.6], pes: [0.35, 0.5, 0.5], brincos: [2.28, 0.42, 0.75], broche: [2.07, 0.36, 0.2], casaco: [1.1, 1.15, 0.45], corrente: [1.45, 0.5, 0.4], aneis: [1.15, 0.5, -0.5], punhos: [1.3, 0.62, -0.5] }, tn0 = { nemes: "Head", colar: "Spine2", bracal: "RightForeArm", faixas: "LeftArm", grevas: "RightLeg", topo: "Head", crista: "Head", correntes: "Spine2", mascara: "Head", orelhas: "Head", capuz: "Head", tabardo: "Hips", saiote: "Hips", espada: "RightHand", machado: "RightHand", coleira: "Spine2", algemas: "RightForeArm", cinto: "Hips", tornozeleiras: "RightFoot", cauda: "Cauda3", dorso: "RightArm", canos: "RightArm", flanco: "LeftArm", ombros: "LeftArm", ombreiras: "LeftArm", frisos: "LeftArm", peito: "Spine2", alcas: "Spine2", bracos: "RightForeArm", laminas: "RightForeArm", engrenagens: "RightForeArm", cravos: "RightHand", escudo: "LeftHand", emblema: "LeftHand", cintura: "Hips", cinturao: "Hips", tanga: "Hips", placas: "LeftUpLeg", pernas: "LeftUpLeg", joelheiras: "RightLeg", aletas: "RightLeg", pes: "RightFoot", brincos: "LeftBrinco", broche: "Gravata", casaco: "LeftAbaF2", corrente: "Corrente2", aneis: "RightHand", punhos: "LeftForeArm" }, an0 = /^g(Costas|Cauda|Patas|Pelo)$/, aT = { topo: "Cabe\xE7a", dorso: "Costas", flanco: "Ombros", emblema: "Bras\xE3o" }, on0 = (() => {
  let a46 = ["For\xE7a", "Velocidade", "Defesa", "Alcance"], e = Object.fromEntries(nM.map((t) => {
    let o = ea[t], r = o.posturas || [o], n = sM(t).flatMap(({ kit: i }) => Object.entries(Ea[i])).filter(([i]) => /^[SCF]+$/.test(i)).map(([, i]) => i), s = (i) => n.reduce((c, l) => c + i(l), 0) / n.length;
    return [t, [s((i) => i.dano) + Ea[t].H.reduce((i, c) => i + c.dano, 0) * 0.08, r.reduce((i, c) => i + c.velocidade, 0) / r.length * 20 / s((i) => i.saq[0] + i.saq[2] * 0.4), o.vida / 12e3 + o.mitiga * 2 + (o.armadura ? 0.1 : 0), 2 + Math.max(...r.map((i) => i.alcance + (i.haste || 0) + (i.foice || 0) * 0.65 + (i.bala ? 0.2 : 0))) + ((o.garra || 0) + (o.lamina || 0)) * 0.7]];
  }));
  return Object.fromEntries(nM.map((t) => [t, a46.map((o, r) => {
    let n = nM.map((c) => e[c][r]), s = Math.min(...n), i = Math.max(...n);
    return [o, Math.round(3 + 7 * (e[t][r] - s) / (i - s))];
  })]));
})();
function sG(a46) {
  let { som: e, opcoes: t, recordes: o } = a46, r = () => a46.escolha.eu, n = () => ea[r()], s = () => a46.visuais[r()], i = (w0, D0 = "toque") => (X0) => {
    e(D0), w0(X0);
  }, c = "perfil", l = "", A = 0, p = (w0) => xu(w0).filter(({ v: D0, kit: X0 }) => o.provas[X0]?.includes(D0)).length, u = (w0) => o.torre[Yc(w0)] || 0, d = (w0) => u(w0) >= a46.ANDARES;
  function f(w0, D0, X0, L0 = ea[w0].nome) {
    return We("button", { class: "retrato" + (d(w0) ? " ouro" : ""), "aria-pressed": D0, "aria-label": L0, onclick: X0 }, dm(w0), We("span", {}, L0.split(" ").pop()));
  }
  let x = {}, M = (w0) => (x[Yc(w0)] = w0, w0), R = (w0) => x[w0] || w0;
  function _(w0, D0, X0) {
    let L0 = I7(D0);
    w0.hidden = L0.length < 2, w0.replaceChildren(...L0.length < 2 ? [] : L0.map((K0) => We("button", { textContent: ea[K0].traje, "aria-pressed": K0 === D0, onclick: i(() => K0 !== D0 && X0(K0)) })));
  }
  function E(w0) {
    w0 && (rt("#sub").textContent = w0);
    let D0 = M(r()), X0 = n(), L0 = (ge) => a46.comCarga(ge, () => {
      ge !== r() && (a46.troca("eu", ge), E()), a46.cutuca();
    });
    if (ym(document.body, D0), D0 !== l) {
      l = D0;selected9=performance.now();
      let ge = rt("#ficha");
      ge.classList.remove("troca"), ge.offsetWidth, ge.classList.add("troca");
    }
    rt("#nome").textContent = X0.nome, rt("#nome").classList.toggle("longo", X0.nome.length > (I7(D0).length > 1 ? 8 : 11)), rt("#emblema").src = px(D0), rt("#q-torre").textContent = `${Math.min(u(D0), a46.ANDARES)}/${a46.ANDARES}`, rt("#q-treino").textContent = `${p(D0)}/${xu(D0).length}`, rt("#apelido").textContent = X0.apelido || "", rt("#tipo").textContent = X0.tipo, rt("#elenco").replaceChildren(...n2.map((ge) => f(R(ge), ge === Yc(D0), i(() => L0(R(ge)))))), _(rt("#trajes"), D0, L0), rt("#guias").replaceChildren(...[["perfil", "Perfil", "perfil"], ["golpes", "Golpes", "soco"]].map(([ge, be, ke]) => tT(ke, be, ge === c, i(() => {
      c = ge, E();
    })))), rt("#menu").classList.toggle("lista", c === "golpes");
    let K0 = rt("#folha");
    if (K0.scrollTop = 0, c === "golpes") return K0.replaceChildren(g(D0, (ge, be) => a46.ensaia(ge, be)), We("p", { class: "nota" }, "Toque num golpe para ver."));
    let Q0 = (ge, be, ke, Ne, icone) => be && We("div", { class: "dom" + (Ne ? " ativa" : "") }, ke ? ol(ke) : Lm("", ge === "Passiva" ? "solta" : "", ge === "Passiva" ? (icone||VU(D0)) : Ax("habilidade")), Ne && Lm("", "arte", Ne), We("em", {}, ge), We("h3", {}, be[0]), We("p", {}, be[1][0].toUpperCase() + be[1].slice(1))), ne = (ge, be) => (be.posturas?.[0].propria && ge.append(We("ul", { class: "das-almas" }, be.posturas.map((ke, Ne) => We("li", {}, Lm("", "", UU(Ne)), ke.propria)))), ge);
    K0.replaceChildren(We("dl", { class: "barras" }, on0[D0].map(([ge, be]) => We("div", {}, We("dt", {}, ge), We("dd", { role: "img", "aria-label": be + " de 10" }, Array.from({ length: 10 }, (ke, Ne) => {
      let ce = We("i", { class: Ne < be ? "v" : "" });
      return ce.style.setProperty("--v", Ne), ce;
    })), We("b", { "aria-hidden": "true" }, String(be))))), ...[Q0("Estilo de luta", [uE(D0).nome, uE(D0).texto], "soco"), ...(D0==="bufo"?[
 Q0("Passiva",["Marca do Banquete","O último corte de garras marca o rival por 6 s. Cada marca aumenta a cura da mordida em 60, até três marcas."],"",null,bufOn[0]),
 Q0("Passiva",["Riso Fora de Hora","Após uma esquiva perfeita, use Soco em até 0,75 s para avançar e recuperar 4 de energia. Recarga de 4 s."],"",null,bufOn[1]),
 Q0("Passiva",["Último Aplauso","Abaixo de 25% de vida, o próximo Enxame custa 25 de energia. Ativa uma vez por rodada."],"",null,bufOn[2])
 ]:[ne(Q0("Passiva", X0.passiva, ""), X0)]), Q0("Habilidade", X0.ativa, "", px(D0))].filter(Boolean), We("dl", { class: "feitos" }, [["Torre", `${Math.min(u(D0), a46.ANDARES)}/${a46.ANDARES}`], ["Combos", `${p(D0)}/${xu(D0).length}`], ["30 s", a46.milhar(o.relogio[D0] || 0)]].map(([ge, be]) => We("div", {}, We("dt", {}, ge), We("dd", {}, String(be))))));
    for(const item of K0.querySelectorAll(".dom")){
      item.tabIndex=0;item.setAttribute("role","button");item.setAttribute("aria-expanded","false");
      item.onclick=()=>{const show=item.getAttribute("aria-expanded")!=="true";for(const other of K0.querySelectorAll(".dom"))other.setAttribute("aria-expanded","false");item.setAttribute("aria-expanded",String(show));if(show){K0.scrollTop+=item.getBoundingClientRect().top-K0.getBoundingClientRect().top-5}};
      item.onkeydown=ev=>{if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();item.click()}}
    }
  }
  function g(w0, D0, X0 = 0) {
    let L0 = sM(w0), K0 = We("div", { class: "golpeario" });
    A >= L0.length && (A = 0);
    let Q0 = (be) => We("ul", { class: "golpes" }, xu(w0).filter((ke) => ke.i === be).map(({ v: ke, nome: Ne, kit: ce, i: Xe }) => {
      let yt = o.provas[ce]?.includes(ke), st = a46.milhar(vf(ce, ke)), Bt = en0(ce, ke), zt = [We("span", { class: "gn" }, Ne, yt && ol("estrela", "est")), Bt && We("span", { class: "gt" }, Bt), We("span", { class: "gf" }, rG(ke)), vf(ce, ke) > 0 && We("span", { class: "gd" }, st)];
      return We("li", {}, D0 ? We("button", { "aria-label": `${Ne}: ${[...ke].map((Ya) => nG[Ya].toLowerCase()).join(", ")}.${Bt ? ` T\xE9cnicas: ${Bt.replaceAll(" \xB7 ", ", ")}.` : ""} ${vf(ce, ke) > 0 ? ` Dano ${st}` : ""}`, onclick: i(() => D0(ke, Xe)) }, zt) : We("div", {}, zt));
    })), ne = (be) => We("p", { class: "escola" }, We("b", {}, i8[be].nome), We("span", {}, i8[be].texto));
    if (ea[w0].codigo) {
      let be = (ce, Xe) => We("p", { class: "como" }, ...ce.map((yt) => Lm(yt)), We("span", {}, Xe)), ke = ["defesa", "agarrar"], Ne = () => be(["defesa", "defesa", "habilidade"], "volta \xE0 base");
      return vu(K0, ...[X0, ...L0.keys()].filter((ce, Xe, yt) => yt.indexOf(ce) === Xe).flatMap((ce) => [We("h3", { class: "forma" }, ["Na base", "Transformado no Zero", "Transformado no Colosso", "Transformado no Espectro","Transformado no Detona","Transformado no Polar"][ce]), ...[[be(["habilidade"], "transforma no Zero, ou na \xFAltima forma usada"), be(ke, "transforma na forma seguinte")], [be(ke, "vira o Colosso"), Ne()], [be(ke, "vira o Espectro"), Ne()], [be(ke,"vira o Detona"),Ne()],[be(ke,"vira o Polar"),Ne()],[be(ke, "vira o Zero"), Ne()]][ce], ne(L0[ce].kit), Q0(ce)])), K0;
    }
    let ge = () => vu(K0, L0.length > 1 && We("div", { class: "seg armas", role: "group", "aria-label": "Arma" }, L0.map((be, ke) => We("button", { textContent: be.nome, "aria-pressed": ke === A, onclick: i(() => {
      A = ke, ge(), D0 && a46.arma(ke);
    }) }))), ne(L0[A].kit), Q0(A));
    return ge(), K0;
  }
  rt("#lutar").onclick = i(() => {
    a46.duelo(), m = 1, T();
  }, "abre"), rt("#dupla-b").onclick = i(() => {
    a46.duelo(true), b.fill(false), m = /^pad/.test(a46.jogs.fontes[0] || "") ? 1 : 0, T();
  }, "abre"), rt("#torre-b").onclick = i(() => {
    a46.modo("torre"), z();
  }, "abre"), rt("#treino").onclick = () => a46.iniciar("treino"), rt("#visual").onclick = i(() => o0("menu"), "abre");
  let m = 1, b = [false, false], h = (w0) => w0 ? a46.escolha.rival : r(), v = (w0, D0) => a46.comCarga(M(D0), () => {
    a46.troca(w0 ? "rival" : "eu", M(D0)), b[w0] = false, T(), (w0 ? a46.rival : a46.heroi).provocar();
  }), S = () => "Vis\xE3o: " + a46.VISOES.find(([w0]) => w0 === a46.visao())[1].toLowerCase(), L = () => {
    let w0 = a46.VISOES.map(([D0]) => D0);
    a46.poeVisao(w0[(w0.indexOf(a46.visao()) + 1) % w0.length]), rt("#vs-visao").textContent = rt("#p-visao").textContent = S();
  };
  rt("#vs-visao").onclick = rt("#p-visao").onclick = i(L);
  for (let w0 of [0, 1]) {
    let [D0, X0] = rt("#lado" + w0).children;
    D0.onclick = i(() => {
      m = w0, T();
    }), X0.onclick = i(() => {
      a46.jogs.troca(w0), b.fill(false), T();
    });
  }
  function T() {
    let w0 = a46.dupla, D0 = M(a46.escolha.rival), X0 = w0 ? m : 1;
    for (let [ne, ge, be] of [["eu", r(), 0], ["ou", D0, 1]]) ym(rt("#lado" + be), ge), rt("#vs").style.setProperty("--pod" + be, l4[ge]), rt("#vs-" + ne).textContent = ea[ge].nome, rt(`#vs-${ne}-t`).textContent = ea[ge].apelido || ea[ge].tipo;
    let L0 = (ne) => v(X0, ne), K0 = w0 && a46.jogs.fontes.some((ne) => !ne);
    rt("#vs-t").textContent = w0 ? "Dois jogadores" : "Escolha o rival", rt("#vs").classList.toggle("dois", w0), rt("#niveis").hidden = w0, rt("#vs-visao").textContent = S();
    for (let ne of [0, 1]) {
      let ge = rt("#lado" + ne), [be, ke] = ge.children, Ne = a46.jogs.fontes[ne];
      be.disabled = !w0, ge.classList.toggle("vez", w0 && m === ne), ge.classList.toggle("pronto", w0 && b[ne]), ke.hidden = !w0, ke.classList.toggle("falta", !Ne), ke.replaceChildren(We("b", {}, "J" + (ne + 1)), b[ne] ? "Pronto" : a46.jogs.nomeDa(Ne)), ke.setAttribute("aria-label", `Jogador ${ne + 1} usa: ${a46.jogs.nomeDa(Ne)}. Trocar`);
    }
    let Q0 = rt("#vs-nota");
    Q0.hidden = !K0, K0 && (Q0.textContent = a46.jogs.controles.bloqueado ? "Esta p\xE1gina n\xE3o deixa ler controles. Abra o arquivo do jogo direto no navegador." : "Ligue o controle por Bluetooth (no PS4, segure Share e PS at\xE9 a luz piscar) e aperte um bot\xE3o dele."), ym(document.body, r()), _(rt("#vs-trajes"), h(X0), L0), rt("#rivais").replaceChildren(...n2.map((ne) => {
      let ge = f(R(ne), ne === Yc(h(X0)), i(() => L0(R(ne))));
      if (w0) for (let be of [0, 1]) Yc(h(be)) === ne && ge.classList.add("j" + be);
      return ge;
    }), We("button", { class: "retrato surpresa", "aria-label": w0 ? "Sortear" : "Sortear o rival", onclick: i(() => L0($i(nM.filter((ne) => ne !== h(X0))))) }, We("i", { class: "perfil" }, We("b"), ol("dado")), We("span", {}, "Sortear"))), rt("#niveis").replaceChildren(...Object.entries(a46.NIVEIS).map(([ne, ge]) => We("button", { textContent: ge.nome, "aria-pressed": ne === t.nivel, onclick: i(() => {
      t.nivel = ne, a46.salvaOpcoes(), T();
    }) })));
  }
  rt("#comecar").onclick = () => {
    if (!a46.dupla) return a46.iniciar("luta");
    let w0 = a46.jogs.fontes.findIndex((D0) => !D0);
    if (w0 >= 0) {
      e("quebra"), a46.avisa(`Falta o controle do jogador ${w0 + 1}`, 1.8);
      return;
    }
    a46.iniciar("dupla");
  };
  function q(w0, D0, X0) {
    let L0 = a46.jogs.fontes.indexOf(w0.fonte);
    if (X0.includes(1)) return L0 >= 0 && b[L0] ? (b[L0] = false, e("toque"), T()) : (e("toque"), a46.abrirMenu()), true;
    if (X0.includes(3)) return e("toque"), L(), true;
    if (L0 < 0) return true;
    let K0 = (Q0, ne) => {
      let ge = Q0.indexOf(h(L0));
      return Q0[(Math.max(0, ge) + ne + Q0.length) % Q0.length];
    };
    if (D0?.[0] && !b[L0]) {
      e("toque"), m = L0;
      let Q0 = n2.map(R), ne = n2.indexOf(Yc(h(L0)));
      v(L0, Q0[(ne + D0[0] + Q0.length) % Q0.length]);
    }
    if ((X0.includes(4) || X0.includes(5) || D0?.[1]) && !b[L0]) {
      let Q0 = I7(h(L0));
      Q0.length > 1 && (e("toque"), m = L0, v(L0, K0(Q0, X0.includes(4) || D0?.[1] < 0 ? -1 : 1)));
    }
    return (X0.includes(0) || X0.includes(9)) && (b[L0] = true, e("estrela"), T(), (X0.includes(9) || a46.jogs.fontes.every((Q0, ne) => b[ne] || !/^pad/.test(Q0 || "")) && a46.jogs.fontes.every((Q0) => /^pad/.test(Q0 || ""))) && rt("#comecar").click()), true;
  }
  function D() {
    a46.estado === "vs" && T(), rt("#ajustes").hidden || N(true);
  }
  document.querySelectorAll(".volta").forEach((w0) => {
    w0.onclick = i(() => a46.abrirMenu());
  });
  let w = { 7: "Sete", 8: "Oito", 9: "Nove", 10: "Dez" }, C = 0;
  function z(w0) {
    let D0 = r(), X0 = Math.min(u(D0), a46.ANDARES), L0 = Math.min(X0, a46.ANDARES - 1);
    C = w0 ?? L0;
    let K0 = a46.andares(D0);
    rt("#tower-progress").replaceChildren(We("span",{},X0+" / "+a46.ANDARES+" andares"),We("div",{"aria-hidden":"true"},K0.map((_,j)=>We("i",{class:j<X0?"done":j===X0?"next":""}))));
    rt("#torre-txt").textContent = X0 >= a46.ANDARES ? `${ea[D0].nome} chegou ao topo. Repita o andar que quiser.` : `${w[a46.ANDARES] || a46.ANDARES} rivais, cada um mais forte. Vencer o \xFAltimo libera o acabamento Ouro.`, rt("#andares").replaceChildren(...K0.map((Q0, ne) => We("li", {}, We("button", { class: (ne < X0 ? "feito" : "") + (ne > X0 ? " fechado" : ""), disabled: ne > X0, "aria-pressed": ne === C, onclick: i(() => z(ne)) }, We("b", {}, String(ne + 1)), dm(Q0.id, Q0.sombra), We("span", {}, Q0.nome), ne < X0 ? ol("estrela", "est") : ne > X0 ? ol("cadeado") : null))).reverse()), ym(rt("#torre .painel"), K0[C].id), rt("#subir").textContent = `Lutar no ${C + 1}\xBA andar`, a46.mostraAndar(K0[C]), rt("#andares [aria-pressed=true]").scrollIntoView({ block: "nearest" });
  }
  rt("#subir").onclick = () => a46.iniciar("torre", C);
  function P({ venceu: w0, titulo: D0, sub: X0, dados: L0, botoes: K0 }) {
    const champ=a46.vencedor;
    rt("#r-winner").replaceChildren(dm(champ.nat.foto||champ.id),We("span",{},"Vencedor · "+champ.nat.nome));
    rt("#r-titulo").classList.toggle("long",D0.length>10);
    ym(rt("#resultado"), a46.vencedor.id), rt("#resultado").classList.toggle("perdeu", !w0), rt("#r-titulo").textContent = D0, rt("#r-sub").textContent = X0, rt("#r-dados").replaceChildren(...L0.map(([Q0, ne, ge]) => We("div", { class: ge ? "marca" : "" }, We("dt", {}, Q0), We("dd", {}, ne)))), rt("#r-acoes").replaceChildren(...K0.map(([Q0, ne], ge) => We("button", { class: ge ? "" : "forte", textContent: Q0, onclick: i(ne) })));
  }
  function F(w0 = 0) {
    let D0 = w0 ? a46.rival : a46.heroi;
    A = D0.postura, rt("#p-de").textContent = a46.dupla ? `Golpes do jogador ${w0 + 1}: ${D0.nat.nome}` : "Golpes", rt("#p-visual").hidden = a46.dupla, rt("#p-visao").textContent = S(), rt("#p-golpes").replaceChildren(g(D0.id, null, D0.postura)), rt("#p-golpes").scrollTop = 0;
    ym(rt("#pausado .painel"),D0.id);
    rt("#p-de").replaceChildren(dm(D0.nat.foto||D0.id),We("span",{},(a46.dupla?"J"+(w0+1)+" · ":"")+"Golpes de "+D0.nat.nome));
    for(const [key,icon] of [["continuar","vai"],["p-ajustes","ajuste"],["p-visual","roupa"],["p-visao","camera"],["p-sair","volta"]]){
      const btn=rt("#"+key);if(!btn.querySelector("svg"))btn.prepend(ol(icon))
    }
  }
  rt("#continuar").onclick = () => a46.continuar(), rt("#p-sair").onclick = i(() => a46.abrirMenu()), rt("#p-visual").onclick = i(() => o0("pausa"), "abre"), rt("#p-ajustes").onclick = rt("#ajustar").onclick = i(() => N(true), "abre");
  let U = (w0, D0, X0) => We("div", { class: "opcao" }, We("span", {}, w0), We("div", { class: "seg", role: "group", "aria-label": w0 }, X0.map(([L0, K0]) => We("button", { textContent: K0, "aria-pressed": t[D0] === L0, onclick: i(() => {
    t[D0] = L0, a46.salvaOpcoes(), N(true);
  }) })))), I = (w0, D0, X0) => We("label", { class: "opcao" }, We("span", {}, w0), We("input", { type: "checkbox", id: X0, checked: t[D0], onchange: (L0) => {
    t[D0] = L0.target.checked, a46.salvaOpcoes(), e("toque");
  } })), B = { soco: "Soco", chute: "Chute", forte: "Golpe forte (segure)", habilidade: "Habilidade", defesa: "Defesa (segure)", esquiva: "Esquiva", pulo: "Pulo (Lateral fixa)", agarrar: "Agarrar", troca: "Trocar de arma ou de alma", provoca: "Provocar", pausa: "Pausar" }, V = null;
  function G() {
    let w0 = a46.jogs.controles, D0 = w0.lista, X0 = w0.bloqueado || !w0.existe ? "Esta p\xE1gina n\xE3o deixa ler controles. Abra o arquivo do jogo direto no navegador." : D0.length ? D0.map((L0) => a46.jogs.nomeDa(L0.fonte)).join(", ") + ". Toque numa a\xE7\xE3o e aperte o bot\xE3o que quer para ela." : "Ligue o controle por Bluetooth nas configura\xE7\xF5es do aparelho (no PS4, segure Share e PS at\xE9 a luz piscar) e aperte um bot\xE3o dele aqui.";
    return [We("h3", {}, "Controle"), We("p", { class: "nota" }, X0), We("div", { id: "botoes-c" }, Object.entries(B).map(([L0, K0]) => We("button", { disabled: !D0.length, "aria-pressed": V === L0, onclick: i(() => {
      V = L0, w0.escuta((Q0) => {
        V = null, a46.jogs.remapeia(L0, Q0), e("estrela"), N(true);
      }), N(true);
    }) }, We("b", {}, V === L0 ? "\u2026" : a46.jogs.sinal(L0)), K0))), We("button", { class: "corte", textContent: "Bot\xF5es de f\xE1brica", onclick: i(() => {
      V = null, w0.escuta(null), a46.jogs.padrao(), N(true);
    }) })];
  }
  let H = "som";
  function N(w0) {
    w0 || (V = null, a46.jogs.controles.escuta(null));
    let D0 = rt("#ajustes"), X0 = D0.hidden;
    if (D0.hidden = !w0, !w0) {
      rt(document.body.classList.contains("pausa") ? "#p-ajustes" : "#ajustar").focus({ preventScroll: true });
      return;
    }
    let L0 = rt("#aj-corpo"), K0 = L0.scrollTop, Q0 = (be) => {be.style.setProperty("--v", be.value + "%");if(be.nextElementSibling)be.nextElementSibling.textContent=be.value+"%"}, ne = (be, ke) => {
      let Ne = We("input", { type: "range", min: 0, max: 100, value: t[ke] * 100, "aria-label": be, oninput: (ce) => {
        Q0(Ne), t[ke] = ce.target.value / 100, t.mudo = false, a46.salvaOpcoes();
      }, onchange: () => e("toque") });
      return Q0(Ne), We("div", { class: "opcao" }, We("span", {}, be), Ne,We("b",{class:"level"},Ne.value+"%"));
    }, ge = { som: ["Som", "som", () => [ne("M\xFAsica", "musica"), ne("Efeitos", "volume"), We("h3", {}, "Cr\xE9ditos dos sons"), We("p", { class: "creditos" }, "\u201COculus Audio Pack 01\u201D, Oculus VR, LLC (CC BY), recortado e tratado. Earshot, de Leon Lin (MIT). Kenney, SFX Kit da Wyzowl e autores do OpenGameArt e do Freesound: qubodup, rubberduck, craigsmith, felix.blume, wilhellboy, Ben Jaszczak (Free Firearm Sound Library), BenjaminNelan, OwlishMedia, brunoboselli, tranzfusion, lolamadeus, utsuru, JappeHallunken e Pixel-boy (CC0).")]], imagem: ["Imagem", "camera", () => [U("Hora do dia", "hora", Object.entries(i2).map(([be, ke]) => [be, ke.nome])), U("Qualidade", "leve", [[false, "Completa"], [true, "Leve"]]), I("Tremor da tela", "tremor", "tremor"), I("C\xE2mera lenta", "lento", "lento")]], luta: ["Luta", "soco", () => [U("Vis\xE3o da luta", "visao", a46.VISOES), U("Vis\xE3o com dois jogadores", "visao2", a46.VISOES), I("Entrada dos lutadores", "entrada", "cena-entrada"), I("Finaliza\xE7\xE3o", "final", "cena-final")]], comandos: ["Comandos", "controle", () => [...a46.toque() ? [U("Bot\xF5es na tela", "botoes", [["p", "Pequenos"], ["m", "M\xE9dios"], ["g", "Grandes"]]), I("Controles para canhoto", "canhoto", "canhoto"), ...navigator.vibrate ? [I("Vibrar nos golpes", "vibra", "vibra")] : []] : [], ...G(), ...a46.toque() ? [] : [We("h3", {}, "Teclado"), We("dl", { id: "teclas" }, [["W A S D", "mover"], ["J ou clique", "soco"], ["K", "chute"], ["I ou bot\xE3o do meio", "golpe forte (segure para carregar)"], ["L", "habilidade"], ["U", "agarrar"], ["Q ou bot\xE3o direito", "defesa"], ["Shift", "esquiva"], ["Espa\xE7o", "pular (s\xF3 na Lateral fixa)"], ["E", "trocar de arma (Sombra)"], ["L", "transformar (Kaelen)"], ["Q, Q, L", "voltar da transforma\xE7\xE3o (Kaelen)"], ["T", "provocar"], ["P ou Esc", "pausar"], ["Setas e 1 a 9", "jogador 2, no teclado num\xE9rico"]].map(([be, ke]) => We("div", {}, We("dt", {}, be), We("dd", {}, ke))))]]] };
    rt("#aj-guias").replaceChildren(...Object.entries(ge).map(([be, [ke, Ne]]) => tT(Ne, ke, be === H, i(() => {
      be !== H && (H = be, V = null, a46.jogs.controles.escuta(null), L0.scrollTop = 0), N(true);
    })))), L0.replaceChildren(...ge[H][2]()), L0.scrollTop = K0, X0 && rt("#aj-fecha").focus({ preventScroll: true });
  }
  rt("#aj-fecha").onclick = i(() => N(false)), rt("#ajustes").addEventListener("pointerdown", (w0) => {
    w0.target.id === "ajustes" && N(false);
  }), rt("#ajustes").addEventListener("keydown", (w0) => {
    if (w0.code === "Escape" && (w0.stopPropagation(), N(false)), w0.key !== "Tab") return;
    let D0 = [...rt("#ajustes").querySelectorAll("button,input")], X0 = D0.indexOf(document.activeElement);
    (w0.shiftKey ? X0 <= 0 : X0 === D0.length - 1) && (w0.preventDefault(), D0[w0.shiftKey ? D0.length - 1 : 0].focus());
  }), rt("#mudo").onclick = () => {
    t.mudo = !t.mudo, a46.salvaOpcoes(), e("toque");
  };
  let k = "conjuntos", K = "topo", W = "gPelo", $ = "menu", X = [], J = [], n0 = [], g0 = /* @__PURE__ */ new Map(), a0 = 3, p0 = () => "arena-personagem-cabides-" + r(), Q = () => {
    let w0 = a46.le(p0());
    return Array.from({ length: a0 }, (D0, X0) => w0[X0] ? a46.atualiza(r(), w0[X0]) : null);
  }, r0 = () => {
    let w0 = n(), D0 = s(), X0 = Object.keys(w0.abas).filter((K0) => typeof D0[K0] != "string"), L0 = a46.modelos[r()].catalogo;
    return [...Object.keys(aT).filter((K0) => L0[K0]).map((K0) => [K0, aT[K0]]), ...X0.map((K0) => [K0, w0.abas[K0]])];
  };
  function o0(w0) {
    $ = w0, X = [], a46.palco.roda = a46.palco.vroda = 0, a46.palco.gira = false, a46.modo("visual"), k = "conjuntos", J0(true);
  }
  function c0(w0, D0) {
    let X0 = (K0) => K0.split(":")[0], L0 = (K0) => {
      let [Q0, ne] = K0.split(":");
      return w0[Q0]?.op && (!ne || w0[Q0].op === ne);
    };
    for (let [K0, Q0] of n().brigam || []) L0(K0) && L0(Q0) && (w0[X0(X0(Q0) === D0 ? K0 : Q0)].op = null);
  }
  function l0(w0, D0) {
    let X0 = EA(s());
    w0(s()), !eT(X0, s()) && (X.push(X0), X.length > 40 && X.shift(), y0(), D0 && Y0(D0), J0());
  }
  let y0 = () => {
    a46.heroi.b.vestir(s()), a46.guarda();
  }, U0 = 0, Y0 = (w0) => {
    let [D0, X0, L0] = n().foco?.[w0] || z8[w0] || [1.35, 1, 0.35];
    Object.assign(a46.palco, { y: D0, z: w0?.[0] === "g" && w0 in b5 || w0 === "gPelo" ? Math.max(X0, 0.29) : X0, alvo: L0 }), a46.arma({ espada: 1, escudo: 1, machado: 2 }[w0] || 0) && (U0 = 0.7);
  };
  function x0(w0, D0, X0, L0, K0) {
    let Q0 = We("input", { type: "color", value: X0 || "#888888", "aria-label": "Outra cor para " + w0.toLowerCase(), oninput: (ne) => {
      L0(s(), ne.target.value), a46.heroi.b.vestir(s());
    }, onchange: () => {
      a46.guarda(), J0();
    } });
    return Q0.onpointerdown = () => X.push(EA(s())), We("div", { class: "cores" }, We("span", {}, w0), We("div", { class: "amostras" }, K0 && We("button", { class: "cor padrao", "aria-pressed": !X0, "aria-label": "Cor de f\xE1brica", onclick: i(() => l0((ne) => L0(ne, null))) }, ol("nada")), D0.map((ne) => {
      let ge = We("button", { class: "cor", "aria-pressed": ne === X0, "aria-label": "Cor " + ne, onclick: i(() => l0((be) => L0(be, ne))) });
      return ge.style.setProperty("--cor", ne), ge;
    }), We("label", { class: "livre", title: "Outra cor" }, Q0)));
  }
  function le(w0, D0, X0, L0, K0, Q0) {
    let ne = We("canvas", { width: 132, height: 132 }), [ge, be, ke, Ne] = K0, ce = r() + be + "|" + ke + JSON.stringify(L0), Xe = We("button", { class: "carta", "aria-pressed": D0, onclick: i(X0) }, L0 ? ne : We("i", { class: "vazio" }, ol(Q0 || "nada")), We("span", {}, w0));
    return L0 && (g0.has(ce) ? (ne.getContext("2d").drawImage(g0.get(ce), 0, 0), ne.classList.add("ok")) : J.push({ c: ne, v: L0, chave: ce, foco: { y: ge, d: 6.7 * be, a: ke, gato: Ne, fundo: um[r()][1] } })), Xe;
  }
  let he = (w0) => {
    let D0 = EA(s());
    return w0(D0), D0;
  }, ve = (w0) => {
    for (let D0 of ["aura"]) w0[D0] = { op: null, cor: null };
    return w0;
  };
  function J0(w0) {
    let D0 = r(), X0 = n(), L0 = s(), K0 = a46.modelos[D0].catalogo, Q0 = rt("#armario"), ne = w0 ? 0 : Q0.scrollTop, ge = rt("#abas")?.scrollLeft || 0;
    const slots18=r0(); if(!slots18.length && k==="pecas")k="conjuntos"; J = [], slots18.some(([Ne]) => Ne === K) || (K = slots18[0]?.[0] || null), k === "gato" && !X0.gato && (k = "conjuntos"), rt("#grupos").replaceChildren(...[["conjuntos", "Conjuntos", "roupa"], ["pecas", "Pe\xE7as", "peca"], ["cores", "Cores", "cor"], ["pintura", "Pintura", "pincel"], ["extras", "Extras", "aura"], ...X0.gato ? [["gato", "Gato", "gato"]] : []].filter(([id])=>id!=="pecas"||slots18.length).map(([Ne, ce, Xe]) => tT(Xe, ce, Ne === k, i(() => {
      k = Ne, Y0(Ne === "pecas" ? K : Ne === "gato" ? W : null), J0(true);
    })))), rt("#grupos").classList.toggle("seis", !!X0.gato), a46.soGato(k === "gato" ? an0.test(W) ? "empe" : "senta" : null), ym(document.body, D0), rt("#desfazer").disabled = !X.length;
    let be = [1.35, 1, 0.45, X0.gato && "junto"], ke = (Ne) => X0.paletas[Ne] || (Ne === "energia" ? r4 : X0.paletas[""]);
    if (w0 && !/^(pecas|gato)$/.test(k) && Y0(null), k === "conjuntos") {
      let Ne = Q(), ce = We("div", { class: "seg", role: "group", "aria-label": "Traje" });
      _(ce, D0, (Xe) => {
        X = [], a46.comCarga(M(Xe), () => {
          a46.troca("eu", M(Xe)), e("abre"), J0(true);
        });
      }), vu(Q0, !ce.hidden && [We("h3", {}, "Traje"), ce, We("h3", {}, "Conjuntos")], We("div", { class: "cartas" }, Object.entries(X0.conjuntos).map(([Xe, yt]) => le(Xe, eT(yt, L0), () => l0(() => {
        a46.visuais[D0] = EA(yt);
      }), ve(EA(yt)), be))), We("h3", {}, "Meus visuais"), We("div", { class: "cartas" }, Ne.map((Xe, yt) => {
        let st = "Visual " + (yt + 1), Bt = () => {
          Ne[yt] = EA(s()), a46.grava(p0(), Object.fromEntries(Ne.map((zt, Ya) => [Ya, zt]))), e("estrela"), J0();
        };
        return We("div", { class: "cabide" }, le(Xe ? st : "Guardar aqui", !!Xe && eT(Xe, L0), Xe ? () => l0(() => {
          a46.visuais[D0] = { ...EA(L0), ...EA(Xe) };
        }) : Bt, Xe && ve(EA(Xe)), be, "guarda"), Xe && We("button", { class: "quadrado", "aria-label": `Guardar o visual atual no lugar do ${st.toLowerCase()}`, onclick: Bt }, ol("guarda")));
      })));
    } else if (k === "pecas") {
      let Ne = r0(), ce = L0[K], Xe = [...X0.fixos?.includes(K) ? [] : [{ opcao: null, rotulo: "Nada" }], ...K0[K], ...X0.sem?.[K] ? [{ opcao: null, rotulo: X0.sem[K] }] : []], yt = X0.foco?.[K] || z8[K] || be, st = K0[K].find((Bt) => Bt.opcao === ce.op);
      vu(Q0, We("div", { class: "linha", id: "abas" }, Ne.map(([Bt, zt]) => We("button", { textContent: zt, "aria-pressed": Bt === K, onclick: i(() => {
        K = Bt, Y0(Bt), J0();
      }) }))), We("div", { class: "cartas", id: "opcoes" }, Xe.map((Bt) => le(Bt.rotulo, ce.op === Bt.opcao, () => l0((zt) => {
        zt[K].op = Bt.opcao, c0(zt, K);
      }, K), Bt.opcao && ve(he((zt) => {
        zt[K].op = Bt.opcao;
      })), yt))), ce.op && x0("Cor da pe\xE7a", ke(K), ce.cor, (Bt, zt) => {
        Bt[K].cor = zt;
      }, true));
    } else if (k === "gato") {
      let Ne = W, ce = L0[Ne], Xe = Ne === "gPelo", yt = [z8[Ne][0], z8[Ne][1] * 0.74, z8[Ne][2], "so"], st = (zt) => X0.paletas[zt] || X0.paletas.gPeca, Bt = (zt) => {
        for (let [Ya, Eu] of Object.entries(zt)) Ya[0] !== "g" && Eu && typeof Eu == "object" && (zt[Ya] = { op: null, cor: null });
        return zt;
      };
      vu(Q0, We("div", { class: "linha", id: "abas" }, Object.entries({ gPelo: "Pelo", ...b5 }).map(([zt, Ya]) => We("button", { textContent: Ya, "aria-pressed": zt === Ne, onclick: i(() => {
        W = zt, Y0(zt), J0();
      }) }))), We("div", { class: "cartas", id: "opcoes" }, [{ opcao: null, rotulo: Xe ? "Liso" : "Nada" }, ...K0[Ne]].map((zt) => le(zt.rotulo, ce.op === zt.opcao, () => l0((Ya) => {
        Ya[Ne].op = zt.opcao;
      }, Ne), (Xe || zt.opcao) && Bt(he((Ya) => {
        Ya[Ne].op = zt.opcao;
      })), yt))), ...Xe ? [x0("Cor do pelo", st("gPelo"), ce.cor, (zt, Ya) => {
        zt.gPelo.cor = Ya;
      }, true), ce.op && x0("Cor das manchas", st("gMancha"), L0.gMancha.cor, (zt, Ya) => {
        zt.gMancha.cor = Ya;
      }, true), x0("Cor do fogo", r4, L0.gBrasa.cor, (zt, Ya) => {
        zt.gBrasa.cor = Ya;
      }, true)] : [ce.op && !/^(sino|estopa)$/.test(ce.op) && x0("Cor da pe\xE7a", st("gPeca"), ce.cor, (zt, Ya) => {
        zt[Ne].cor = Ya;
      }, true)]);
    } else if (k === "cores") vu(Q0, ...Object.entries({ ...X0.abas, metal: L0.metal ? X0.abas.metal || "Metais" : void 0 }).filter(([Ne, ce]) => ce && typeof L0[Ne] == "string").map(([Ne, ce]) => x0(ce, ke(Ne), L0[Ne], (Xe, yt) => {
      Xe[Ne] = yt;
    })));
    else if (k === "pintura") {
      let Ne = L0.pintura, ce = d(D0);
      vu(Q0, We("div", { class: "cartas" }, [[null, "Liso"], ...j3].map(([Xe, yt]) => le(yt, Ne.op === Xe, () => l0((st) => {
        st.pintura.op = Xe;
      }), ve(he((st) => {
        st.pintura.op = Xe;
      })), be))), Ne.op && Ne.op !== "veios" && x0("Cor da pintura", [rf, "#e0a03a", "#c0392b", "#2f6d88", "#3f7a4a", "#6b4a8a", "#23242c", "#e58ab0"], Ne.cor || rf, (Xe, yt) => {
        Xe.pintura.cor = yt;
      }), We("h3", {}, "Acabamento"), We("div", { class: "cartas" }, k3.map(([Xe, yt]) => {
        let st = Xe === "ouro" && !ce, Bt = le(yt, L0.acabamento === Xe, st ? () => a46.avisa("Ven\xE7a a Torre com " + X0.nome, 1.6) : () => l0((zt) => {
          zt.acabamento = Xe;
        }), ve(he((zt) => {
          zt.acabamento = Xe;
        })), be);
        return st && (Bt.classList.add("presa"), Bt.append(ol("cadeado", "cad"))), Bt;
      })));
    } else {
      let Ne = (ce) => We("div", { class: "linha" }, h9.map(([Xe, yt]) => We("button", { textContent: Xe === "propria" && ce === "provoca" && X0.terror ? X0.terror.nome : yt, "aria-pressed": L0[ce] === Xe, onclick: i(() => {
        l0((st) => {
          st[ce] = Xe;
        }), a46.gesto(ce === "vitoria" && Xe === "propria" ? "vitoria" : Xe);
      }) })));
      vu(Q0, We("h3", {}, "Aura"), We("div", { class: "linha" }, [[null, "Nenhuma"], ...eE].map(([ce, Xe]) => We("button", { textContent: Xe, "aria-pressed": L0.aura.op === ce, onclick: i(() => l0((yt) => {
        yt.aura.op = ce;
      })) }))), L0.aura.op && x0("Cor da aura", r4, L0.aura.cor, (ce, Xe) => {
        ce.aura.cor = Xe;
      }, true), We("h3", {}, "Provoca\xE7\xE3o"), Ne("provoca"), We("p", { class: "nota" }, D0==="bufo" ? (L0.provoca==="propria" ? "O Arlequim transforma as cartas em morcegos. Complete a provocação para ganhar 15 de energia." : "Complete a provocação para ganhar energia.") : X0.terror ? `${X0.terror.nome}: uma figura gigante se ergue atr\xE1s dele, rende o dobro de energia e amedronta quem estiver por perto.` : "Na luta, provocar at\xE9 o fim rende energia."), We("h3", {}, "Comemora\xE7\xE3o"), Ne("vitoria"));
    }
    Q0.scrollTop = ne, rt("#abas") && (rt("#abas").scrollLeft = ge), Pe();
  }
  function Pe() {
    let w0 = {};
    if (k === "pecas") for (let [D0, X0] of r0()) (w0[n().ossos?.[D0] || tn0[D0] || "Hips"] ??= []).push([D0, X0]);
    n0 = Object.entries(w0).map(([D0, X0]) => ({ osso: D0, b: We("button", { class: X0.some(([L0]) => L0 === K) ? "on" : "", title: X0.map(([, L0]) => L0).join(", "), tabIndex: -1, onclick: i(() => {
      let L0 = X0.findIndex(([K0]) => K0 === K);
      K = X0[(L0 + 1) % X0.length][0], Y0(K), J0();
    }) }) })), rt("#pontos").replaceChildren(...n0.map((D0) => D0.b));
  }
  function Se() {
    let w0 = n(), D0 = a46.modelos[r()].catalogo, X0 = (L0) => Math.random() < L0;
    l0((L0) => {
      if (w0.gato) {
        let K0 = w0.paletas;
        for (let Q0 of ["gPelo", ...Object.keys(b5)]) L0[Q0] = { op: X0(Q0 === "gPelo" ? 0.7 : 0.5) ? $i(D0[Q0]).opcao : null, cor: X0(Q0 === "gPelo" ? 0.7 : 0.3) ? $i(K0[Q0] || K0.gPeca) : null };
        if (L0.gMancha = { op: null, cor: X0(0.7) ? $i(K0.gMancha) : null }, L0.gBrasa = { op: null, cor: X0(0.4) ? $i(r4) : null }, k === "gato") return;
      }
      for (let K0 of Object.keys(w0.abas)) typeof L0[K0] == "string" && (L0[K0] = $i(w0.paletas[K0] || (K0 === "energia" ? r4 : w0.paletas[""])));
      for (let [K0] of r0()) {
        let Q0 = w0.fixos?.includes(K0), ne = K0 in aT;
        L0[K0] = { op: Q0 || X0(ne ? 0.45 : 0.6) ? $i(D0[K0]).opcao : null, cor: X0(0.3) ? $i(w0.paletas[K0] || w0.paletas[""]) : null };
      }
      c0(L0), L0.pintura = { op: X0(0.55) ? $i(j3)[0] : null, cor: $i([...(w0.paletas.pele||[]), ...r4]) }, L0.acabamento = $i(k3.filter(([K0]) => K0 !== "ouro" || d(r())))[0], L0.aura = { op: X0(0.4) ? $i(eE)[0] : null, cor: null }, L0.provoca = $i(h9)[0], L0.vitoria = $i(h9)[0];
    }), a46.cutuca();
  }
  rt("#sortear").onclick = i(Se, "abre"), rt("#desfazer").onclick = i(() => {
    X.length && (a46.visuais[r()] = X.pop(), y0(), J0());
  }), rt("#girar").onclick = i((w0) => {
    a46.palco.gira = !a46.palco.gira, w0.currentTarget.setAttribute("aria-pressed", a46.palco.gira);
  }), rt("#testar").onclick = () => a46.iniciar("treino"), rt("#testar").hidden = false, rt("#pronto").onclick = i(() => {
    a46.modo($), $ === "menu" && E();
  });
  let re = { n: 0, feitos: 0, tempo: null }, M0 = () => {
    let w0 = xu(r());
    return w0[re.n % w0.length];
  };
  function i0() {
    let { v: w0, nome: D0, kit: X0, i: L0 } = M0(), K0 = o.provas[X0]?.includes(w0), Q0 = n().posturas;
    rt("#pv-nome").replaceChildren(D0, ...K0 ? [ol("estrela", "est")] : []);
    let ne = [n().codigo ? a46.heroi.postura !== L0 && ["Volte \xE0 base: Defesa, Defesa, Habilidade", "Vire o Zero: " + (a46.heroi.postura ? "Defesa + Agarrar" : "Habilidade"), "Vire o Colosso: Defesa + Agarrar", "Vire o Espectro: Defesa + Agarrar" + (a46.heroi.postura === 1 ? ", duas vezes" : ""),"Vire o Detona com Defesa + Agarrar","Vire o Polar com Defesa + Agarrar"][L0] : Q0 && "Come\xE7a com: " + Q0[L0].postura, w0[0] === "P" && t.visao !== "lateral" && "S\xF3 na vis\xE3o Lateral fixa"].filter(Boolean).join(" \xB7 ");
    rt("#pv-arma").textContent = ne, rt("#pv-arma").hidden = !ne, rt("#pv-fichas").replaceChildren(...rG(w0, re.feitos)), rt("#pv-rival").textContent = "Rival: " + { parado: "parado", defende: "defende", luta: "luta" }[a46.treino.rival];
  }
  let P0 = (w0) => {
    let D0 = xu(r()).length;
    re.n = (re.n + w0 + D0) % D0, re.feitos = 0, a46.arma(M0().i), i0();
  };
  rt("#pv-ant").onclick = i(() => P0(-1)), rt("#pv-prox").onclick = i(() => P0(1)), rt("#pv-ver").onclick = i(() => {
    let { v: w0, i: D0 } = M0();
    a46.ensaia(w0, D0);
  }), rt("#pv-rival").onclick = i(() => {
    let w0 = ["parado", "defende", "luta"];
    a46.treino.rival = w0[(w0.indexOf(a46.treino.rival) + 1) % 3], i0();
  }), rt("#pv-tempo").onclick = i(() => a46.relogio());
  function xe(w0) {
    let { v: D0, nome: X0, kit: L0, i: K0 } = M0(), Q0 = D0.replaceAll("T", ""), ne = 0;
    if (Q0.startsWith(w0)) {
      let ke = w0.length;
      for (; ke > 0; ) D0[ne++] !== "T" && ke--;
      let Ne = (K0 + (D0.slice(0, ne).match(/T/g) || []).length) % sM(r()).length;
      (L0 !== r() || n().posturas) && a46.heroi.postura !== Ne && (ne = 0);
    }
    if (ne === re.feitos || (re.feitos = ne, i0(), ne < D0.length || a46.ensaiando())) return;
    let ge = o.provas[L0] ??= [];
    !ge.includes(D0) && (ge.push(D0), a46.salvaRecordes()), e("estrela"), re.tempo = 1.2;
  }
  function pe(w0) {
    if (!a46.treino.on || a46.estado !== "luta" || a46.ensaiando()) return;
    let { v: D0 } = M0();
    D0[re.feitos] === "T" ? re.feitos++ : !re.tempo && M0().i !== w0 && !(n().codigo && !w0) && (re.n = xu(r()).findIndex((X0) => X0.i === w0), re.feitos = 0), i0();
  }
  rt("#provoca").onclick = () => a46.heroi.provocar();
  let Le = a46.vetor();
  function ze(w0) {
    if (a46.estado === "visual") {
      if ((U0 -= w0) <= 0 && J.length) {
        let X0 = J.shift();
        a46.fotografa(X0.c, X0.v, X0.foco);
        let L0 = We("canvas", { width: 132, height: 132 });
        L0.getContext("2d").drawImage(X0.c, 0, 0), g0.set(X0.chave, L0), g0.size > 160 && g0.delete(g0.keys().next().value), X0.c.classList.add("ok");
      }
      let D0 = n0.length && rt("#roupas .palco").getBoundingClientRect();
      for (let { osso: X0, b: L0 } of n0) {
        a46.heroi.b.osso(X0, Le), X0 === "RightArm" && (Le.y += 0.3);
        let K0 = a46.naTela(Le);
        L0.style.transform = `translate(${K0.x.toFixed(1)}px,${K0.y.toFixed(1)}px)`, L0.style.visibility = K0.y > D0.top + 4 && K0.y < D0.bottom - 4 && K0.x > D0.left && K0.x < D0.right ? "" : "hidden";
      }
    }
    a46.estado === "luta" && a46.treino.on && (re.tempo > 0 ? (re.tempo -= w0, re.tempo <= 0 && P0(1)) : re.feitos && !a46.heroi.acao && !a46.heroi.cadeia && !a46.combo && (re.feitos = 0, n().posturas && a46.arma(M0().i), i0()));
  }
  return { inicio: E, rivais: T, controles: D, escolhe: q, torre: z, resultado: P, pausa: F, provas: () => {
    re.feitos = 0, re.tempo = null, re.n %= xu(r()).length, a46.arma(M0().i), i0();
  }, acertou: xe, trocou: pe, passo: ze, ajustes: N, fechaAjustes: () => {
    rt("#ajustes").hidden || N(false);
  } };
}
