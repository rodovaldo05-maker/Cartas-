var p4 = (a46 = 0, e = 0, t = 0) => new s0(a46, e, t), Va0 = Aa.clamp, Ua0 = (a46) => (a46 = Va0(a46, 0, 1), a46 * a46 * (3 - 2 * a46)), cx = -2.2, lx = 1.8, Ha0 = 2.9, pV = [[0, [-2.7, 0.75, 3.4], [0, 1.35, 0.1], [-2, 0.7, 2.9], [0, 1.55, 0], 1.5], [1.42, [-8.6, 0.7, 5.8], [0, 2.5, 0.8], [-7.6, 0.6, 5.4], [0, 2.3, 1], 1.9]];
function uV({ fx: a46, luzes: e, som: t, retrato: o, meia: r, festeja: n, avisos: s }) {
  let i = null, c = null, l = 0, A = 0, p = 0, u = "", d = 0, f = false, x = sx(), M = p4(), R = p4(), _ = p4(), E = () => i.final ? i.final.so ? i.final.cam : [...pV, ...i.final.cam] : pV, g = ([T, q, D], w = p4()) => w.set(M.x + T, q, M.z + D);
  function m(T, q) {
    let D = (G, H) => Math.atan2(G - T.x, H - T.z), w = (G) => Math.atan2(Math.sin(G), Math.cos(G)), C = D(q.x, q.z), z = w(D(M.x, M.z) - C), P = w(D(M.x, M.z + lx - cx) - C);
    if (Math.max(Math.abs(z), Math.abs(P)) > 0.62) return;
    let F = Math.hypot(M.x - T.x, M.z + (lx - cx) / 2 - T.z), U = Math.abs(z - P) / 2 + 1.15 / F, I = r(), B = C + (z + P) / 2, V = Math.hypot(q.x - T.x, q.z - T.z);
    if (q.x = T.x + Math.sin(B) * V, q.z = T.z + Math.cos(B) * V, U > I) {
      let G = F * Math.min(0.7, Math.tan(U) / Math.tan(I) - 1);
      T.x -= Math.sin(B) * G, T.z -= Math.cos(B) * G;
    }
  }
  let b = ([T, q, D, w, C, z]) => () => {
    let P = (A - T) / z, F = P < 0 ? 0.1 * (Math.exp(P) - 1) : P < 1 ? P * 0.55 + 0.45 * Ua0(P) : 1 + 0.55 * 0.4 * (1 - Math.exp((1 - P) / 0.4)), U = g(D).lerp(g(C, _), F), I = g(q).lerp(g(w, R), F);
    return o() && (I.sub(U).multiplyScalar(1.42).add(U).setY(Math.max(0.5, I.y)), m(I, U)), I.y = Math.max(0.3, I.y), { p: I, o: U, f: 0 };
  }, h = 0, v = () => {
    let T = o(), q = cu[i.id].vitoria, D = h + q.a + (q.a < 0 ? -0.22 : 0.22) * (1 - A4(p / 4)), { d: w, y: C } = l8(q, T ? 58 : 50, 0.86, 0.9, Math.tan(r()) / Math.tan((T ? 29 : 25) * Math.PI / 180), true);
    return { p: p4(i.p.x + Math.sin(D) * w, q.cam, i.p.z + Math.cos(D) * w), o: p4(i.p.x, C, i.p.z), f: 0 };
  }, S = { rival: () => g([0, 0, lx - cx]), reta: null }, L = () => {
    let T = E()[d + 1];
    if (!T || A < T[0] - 1.7) return;
    let q = b(T), D = T[6] || {}, w = D.em ? S[D.em] : () => M, C = D.leva || A8(x.olha(), q(), w?.(), [0.9, 1.7]);
    A >= T[0] - C * 0.55 && (d++, x.vai(q, C, { centro: w }));
  };
  return { get fase() {
    return u;
  }, get t() {
    return l;
  }, get vencedor() {
    return i;
  }, comeca(T, q) {
    i = T, c = q, i.nasce(0, cx, 0), c.nasce(0, lx, Math.PI), M.copy(i.p), c.tonto = 99, c.b.fazer("atordoado"), c.b.tAcao = 0.3, i.rematar(e.portas[0]), f = false, u = "golpe", l = A = 0, d = 0, x.zera(() => b(E()[0])()), e.vibra(1);
  }, para() {
    u = "";
  }, foco: () => u === "pose" ? i.p : i.final?.foco?.() || p4(0, 0, 0), passo(T) {
    if (u) if (x.passo(T), u === "golpe") {
      if (i.acao === "remate") l = i.b.tAcao, i.final?.sai && l > i.final.sai && !f && (f = true, c.morto = true, s.sai(i)), A = l;
      else if (i.final?.sai) f || (f = true, c.morto = true, s.sai(i));
      else if (l > 1) {
        u = "pose", l = p = 0, h = i.dir, c.morto = true, c.b.raiz.visible = false, i.p.y = 0, n(i), x.vai(v, A8(x.olha(), v(), i.p, [1.8, 2.5]), { centro: () => i.p }), e.vibra(1);
        return;
      } else l += T, A += T;
      L();
    } else l += T, p += T, A += T, l > Ha0 && (u = "", s.fim(i));
  }, camera() {
    let T = x.olha();
    return [T.p, T.o];
  } };
}
var dr0 = HT({ "../../assets/personagem/botoes/agarrar.webp": () => dV(), "../../assets/personagem/botoes/alma-0.webp": () => hV(), "../../assets/personagem/botoes/alma-1.webp": () => fV(), "../../assets/personagem/botoes/alma-2.webp": () => mV(), "../../assets/personagem/botoes/arma-0.webp": () => gV(), "../../assets/personagem/botoes/arma-1.webp": () => bV(), "../../assets/personagem/botoes/arma-2.webp": () => vV(), "../../assets/personagem/botoes/chute.webp": () => xV(), "../../assets/personagem/botoes/defesa.webp": () => MV(), "../../assets/personagem/botoes/esquiva.webp": () => RV(), "../../assets/personagem/botoes/forte.webp": () => SV(), "../../assets/personagem/botoes/hab-almas-lugar.webp": () => yV(), "../../assets/personagem/botoes/hab-almas.webp": () => LV(), "../../assets/personagem/botoes/hab-anubis.webp": () => _V(), "../../assets/personagem/botoes/hab-arauto.webp": () => EV(), "../../assets/personagem/botoes/hab-automato.webp": () => TV(), "../../assets/personagem/botoes/hab-behemoth.webp": () => qV(), "../../assets/personagem/botoes/hab-bruto.webp": () => wV(), "../../assets/personagem/botoes/hab-chamas.webp": () => CV(), "../../assets/personagem/botoes/hab-cronos.webp": () => DV(), "../../assets/personagem/botoes/hab-eclipse.webp": () => zV(), "../../assets/personagem/botoes/hab-espantalho.webp": () => PV(), "../../assets/personagem/botoes/hab-imperial.webp": () => FV(), "../../assets/personagem/botoes/hab-laminar.webp": () => OV(), "../../assets/personagem/botoes/hab-lobisomem.webp": () => IV(), "../../assets/personagem/botoes/hab-lord.webp": () => BV(), "../../assets/personagem/botoes/hab-original.webp": () => VV(), "../../assets/personagem/botoes/hab-peste.webp": () => UV(), "../../assets/personagem/botoes/hab-septico.webp": () => HV(), "../../assets/personagem/botoes/hab-sombra.webp": () => GV(), "../../assets/personagem/botoes/hab-trovao.webp": () => WV(), "../../assets/personagem/botoes/hab-vael.webp": () => NV(), "../../assets/personagem/botoes/hab-vanguarda.webp": () => jV(), "../../assets/personagem/botoes/habilidade.webp": () => kV(), "../../assets/personagem/botoes/passiva-alma-0-off.webp": () => XV(), "../../assets/personagem/botoes/passiva-alma-0.webp": () => $V(), "../../assets/personagem/botoes/passiva-alma-1-off.webp": () => YV(), "../../assets/personagem/botoes/passiva-alma-1.webp": () => KV(), "../../assets/personagem/botoes/passiva-alma-2-off.webp": () => QV(), "../../assets/personagem/botoes/passiva-alma-2.webp": () => ZV(), "../../assets/personagem/botoes/passiva-almas-off.webp": () => JV(), "../../assets/personagem/botoes/passiva-almas.webp": () => eU(), "../../assets/personagem/botoes/passiva-anubis-off.webp": () => tU(), "../../assets/personagem/botoes/passiva-arauto-off.webp": () => aU(), "../../assets/personagem/botoes/passiva-automato-off.webp": () => oU(), "../../assets/personagem/botoes/passiva-automato.webp": () => rU(), "../../assets/personagem/botoes/passiva-behemoth-off.webp": () => nU(), "../../assets/personagem/botoes/passiva-bruto-off.webp": () => sU(), "../../assets/personagem/botoes/passiva-bruto.webp": () => iU(), "../../assets/personagem/botoes/passiva-chamas-off.webp": () => cU(), "../../assets/personagem/botoes/passiva-chamas.webp": () => lU(), "../../assets/personagem/botoes/passiva-cronos-off.webp": () => AU(), "../../assets/personagem/botoes/passiva-eclipse-off.webp": () => pU(), "../../assets/personagem/botoes/passiva-espantalho-off.webp": () => uU(), "../../assets/personagem/botoes/passiva-imperial-off.webp": () => dU(), "../../assets/personagem/botoes/passiva-kaelen-off.webp": () => hU(), "../../assets/personagem/botoes/passiva-kaelen.webp": () => fU(), "../../assets/personagem/botoes/passiva-laminar-off.webp": () => mU(), "../../assets/personagem/botoes/passiva-laminar.webp": () => gU(), "../../assets/personagem/botoes/passiva-lobisomem-off.webp": () => bU(), "../../assets/personagem/botoes/passiva-lobisomem.webp": () => vU(), "../../assets/personagem/botoes/passiva-lord-off.webp": () => xU(), "../../assets/personagem/botoes/passiva-original-off.webp": () => MU(), "../../assets/personagem/botoes/passiva-original.webp": () => RU(), "../../assets/personagem/botoes/passiva-peste-off.webp": () => SU(), "../../assets/personagem/botoes/passiva-septico-off.webp": () => yU(), "../../assets/personagem/botoes/passiva-septico.webp": () => LU(), "../../assets/personagem/botoes/passiva-sombra-off.webp": () => _U(), "../../assets/personagem/botoes/passiva-sombra.webp": () => EU(), "../../assets/personagem/botoes/passiva-trovao-off.webp": () => TU(), "../../assets/personagem/botoes/passiva-trovao.webp": () => qU(), "../../assets/personagem/botoes/passiva-vael-off.webp": () => wU(), "../../assets/personagem/botoes/passiva-vael.webp": () => CU(), "../../assets/personagem/botoes/passiva-vanguarda-off.webp": () => DU(), "../../assets/personagem/botoes/passiva-vanguarda.webp": () => zU(), "../../assets/personagem/botoes/passiva-zero-off.webp": () => PU(), "../../assets/personagem/botoes/passiva-zero.webp": () => FU(), "../../assets/personagem/botoes/pulo.webp": () => OU(), "../../assets/personagem/botoes/soco.webp": () => IU() });
var u4 = (a46) => dr0(`../../assets/personagem/botoes/${a46}.webp`), hr0 = ["soco", "chute", "forte", "defesa", "agarrar", "esquiva", "pulo"], Ax = (a46) => u4(a46), px = (a46) => a46==="bufo"?bufoBat:a46==="byakuro"?u4("hab-laminar"):u4(a46 === "kaelen" ? "habilidade" : "hab-" + a46), mE = (a46) => a46.nat?.foto==="detona"?kaArt.dh:a46.nat?.foto==="polar"?kaArt.ph:a46.coro?.par ? u4("hab-almas-lugar") : px(a46.id), BU = /* @__PURE__ */ new Set(["original", "vael", "kaelen", "almas", "bruto", "septico", "vanguarda", "automato", "laminar", "lobisomem", "trovao", "chamas", "sombra"]), VU = (a46) => a46==="bufo"?bufoHeart:a46==="byakuro"?u4("passiva-laminar"):u4("passiva-" + a46 + (BU.has(a46) ? "" : "-off")), UU = (a46) => u4("passiva-alma-" + a46), HU = (a46, e) => a46.nat.foto==="detona"?(e?kaArt.d:kaArt.do):a46.nat.foto==="polar"?(e?kaArt.p:kaArt.po):a46.id==="bufo"?(e?bufoHeart:bufOff[0]):a46.id==="byakuro"?u4("passiva-laminar"+(e?"":"-off")):u4("passiva-" + (a46.coro ? "alma-" + a46.postura : a46.nat.simbolo || a46.id) + (e && (a46.coro || BU.has(a46.id)) ? "" : "-off")), GU = (a46, e) => u4((e ? "alma-" : "arma-") + a46);
function WU(a46, e) {
  let t = (o, r) => {
    let n = a46.querySelector(`[data-a=${o}] img`);
    n && n.src !== r && (n.src = r);
  };
  for (let o of hr0) t(o, Ax(o));
  t("habilidade", mE(e));
}
var fr0 = (a46, e) => [...a46].sort((t, o) => Math.atan2(t.x - e.x, -(t.z - e.z)) - Math.atan2(o.x - e.x, -(o.z - e.z))), NU = "#d8b46a", mr0 = "#c9a76c", gE = "#6d737c", ux = "#b23a35";
var gr0 = "#ece4d2", Ir = /^(Spine|Hips|Neck)/, jU = { topo: [{ op: "galhada", rotulo: "Galhada", de: "casca", faz(a46) {
  let e = a46.m.cab, t = a46.em("Head");
  $0((o) => {
    let r = y(e.x + o * 0.085, e.y - 0.045, e.c - 0.02), n = [r, y(r.x + o * 0.1, r.y + 0.12, r.z - 0.02), y(r.x + o * 0.21, r.y + 0.25, r.z - 0.05), y(r.x + o * 0.24, r.y + 0.42, r.z - 0.02)];
    t.principal(B0(n, [0.042, 0.035, 0.026, 6e-3], { liso: 2 }));
    for (let [s, i, c] of [[1, e0(o * 0.35, 1, 0.55), 0.17], [2, e0(o * 1, 0.62, 0.1), 0.19], [2, e0(-o * 0.25, 1, -0.45), 0.15]]) {
      let l = n[s], A = O(l, i, c);
      t.principal(B0([l, O(O(l, i, c * 0.5), q0, o * 0.018), A], [0.025, 0.018, 4e-3])), hd(t, O(l, i, c * 0.82), i, 3, 0.085, 0.026, s * 7 + c * 90 + o);
    }
    hd(t, n[3], e0(o * 0.2, 1, 0.2), 4, 0.1, 0.03, 5 + o), t.cerne(b0(r.clone().add(y(-o * 0.01, -0.02, 0)), e0(o * 0.4, 1, 0), [[0, 0], [0.058, 0], [0.05, 0.045], [0, 0.05]], 7));
  });
} }, { op: "copa", rotulo: "Copa de \xE1rvore", de: "musgo", faz(a46) {
  let e = a46.m.cab, t = a46.em("Head", { em: y(e.x, e.y - 0.06, e.c), anima: fd(0, 0.35) });
  for (let [o, r, n, s, i] of [[0, 0.13, -0.01, 0.165, 3], [0.14, 0.06, 0.02, 0.12, 5], [-0.14, 0.07, 0, 0.125, 8], [0.03, 0.06, -0.15, 0.135, 9], [-0.06, 0.05, 0.13, 0.1, 12], [0.09, 0.2, -0.05, 0.1, 14], [-0.09, 0.19, 0.03, 0.095, 21], [0.13, -0.04, -0.12, 0.085, 23], [-0.13, -0.05, -0.12, 0.085, 27]]) t.principal(Na(y(o, r, n), s, i, 0.86));
  hd(t, y(0.02, 0.28, 0), j, 5, 0.1, 0.032, 4), hd(t, y(-0.2, 0.1, 0.05), e0(-1, 0.4, 0.3), 4, 0.09, 0.028, 6), hd(t, y(0.2, 0.09, 0.05), e0(1, 0.4, 0.3), 4, 0.09, 0.028, 8);
} }, { op: "coroa", rotulo: "Coroa de lascas", de: "madeira", faz(a46) {
  let e = a46.m.cab, t = a46.em("Head"), o = e.y - 0.1, r = a46.volta(y(e.x, o, e.c), j, 12, { serve: /^Head$/, folga: 1e-3 });
  t.cerne(tt(r, y(e.x, o, e.c), j, [[-0.02, 0], [-0.02, 0.018], [0.02, 0.02], [0.022, 0]])), r.forEach((s, i) => {
    let c = Math.max(0, (s.z - e.c) / 0.17), l = (i % 2 ? 0.1 : 0.17) + c * 0.07, A = y(s.x - e.x, 0, s.z - e.c).normalize(), p = e0(A.x * 0.13, 1, A.z * 0.13);
    t.principal(u0(O(O(s, j, -0.03), A, 4e-3), p.clone().cross(A).normalize(), p, [[-0.034, 0], [0.034, 0], [0.026, l * 0.6], [i % 3 ? 8e-3 : -0.012, l], [-0.03, l * 0.66]], 0.02, 7e-3));
  });
  let n = e.f;
  t.cristal(b0(y(e.x, o, n + 0.012), _0, [[0, 0], [0.028, 4e-3], [0.017, 0.022], [0, 0.026]], 6));
} }, { op: "broto", rotulo: "Broto", de: "folha", faz(a46) {
  let e = a46.m.cab, t = y(e.x + 0.02, e.y - 0.02, e.c - 0.01), o = a46.em("Head", { em: t, anima: (r, n, s) => {
    r.rotation.set(Math.sin(n * 1.4) * 0.1 - Math.min(1, s.vel / 6) * 0.5, 0, Math.sin(n * 1.1) * 0.13);
  } });
  o.folha(B0([y(), y(0.012, 0.075, 0), y(-4e-3, 0.15, 4e-3)], [0.02, 0.014, 0.011])), o.principal(Ls(y(-4e-3, 0.14, 0), e0(0.85, 0.6, 0.1), e0(-0.5, 1, 0.1), 0.17, 0.058, 0.014), Ls(y(-4e-3, 0.14, 0), e0(-0.85, 0.42, 0), e0(0.4, 1, 0.1), 0.14, 0.05, 0.014)), a46.em("Head").cerne(b0(t.clone().add(y(0, -0.02, 0)), j, [[0, 0], [0.045, 0], [0.035, 0.03], [0, 0.034]], 7));
} }, { op: "chapeu", rotulo: "Chap\xE9u de palha", de: "corda", cor: NU, faz(a46) {
  let e = a46.m.cab, t = a46.em("Head"), o = y(e.x, e.y - 0.055, e.c - 0.01), r = 0.365, n = 12, s = (A, p) => y(Math.cos(A) * p * r, (1 - p) * 0.27 - p * p * 0.02, Math.sin(A) * p * r).add(o);
  for (let A = 0; A < n; A++) {
    let p = A / n * H0 * 2, u = (A + 1) / n * H0 * 2;
    for (let [d, f, x] of [[0.02, 0.36, 0.012], [0.33, 0.7, 6e-3], [0.67, 1, 0]]) t.principal($t((M, R) => s(p + (u - p) * M, d + (f - d) * R).add(y(0, x, 0)), 1, 2, 0.016));
  }
  t.principal(B0(Array.from({ length: 16 }, (A, p) => s(p / 16 * H0 * 2, 1)), 0.014, { fecha: true, n: 5 })), t.pano(tt(a46.volta(y(e.x, e.y - 0.1, e.c), j, 10, { serve: /^Head$/, folga: 8e-3 }), y(e.x, e.y - 0.1, e.c), j, [[-0.03, 0], [-0.03, 0.012], [0.02, 0.012], [0.02, 0]])), t.cerne(pt(s(0, 0).add(y(0, 0.01, 0)), 0.026));
  let i = /^Head$/, c = [-0.07, -0.16, -0.25, -0.32], l = (A) => c.map((p) => {
    let u = e0(A, 0, 0.32);
    return O(a46.sobre(y(e.x, e.y + p, e.c + 0.075), u, i).p, u, 6e-3);
  });
  t.pano(Ta([...l(-1), O(a46.sobre(y(e.x, e.y - 0.2, e.c + 0.1), y(0, -1, 0), i).p, j, -8e-3), ...l(1).reverse()], 85e-4, { n: 5 }));
}, cores: { pano: ux } }], mascara: [{ op: "olhos", rotulo: "Olhos de seiva", de: "cerne", faz(a46) {
  let e = a46.m.cab, t = a46.em("Head"), o = e.y - 0.15, r = (s, i) => a46.sobre(y(e.x + s, i, e.f), _0, /^Head$/).p;
  $0((s) => {
    let i = r(s * 0.066, o), c = e0(1, 0.34 * s, -0.12 * s), l = (A) => s > 0 ? A : A.map(([p, u]) => [-p, u]).reverse();
    t.principal(u0(O(i, _0, -3e-3), c, j, l([[-0.05, -0.022], [0.03, -0.03], [0.054, 2e-3], [0.05, 0.022], [-0.05, 0.02]]), 0.016, 5e-3)), t.energia(u0(O(i, _0, 7e-3), c, j, l([[-0.034, -0.01], [0.02, -0.016], [0.038, 4e-3], [0.034, 0.01], [-0.036, 8e-3]]), 0.012, 2e-3));
  });
  let n = r(0, e.y - 0.262);
  t.principal(u0(O(n, _0, -2e-3), q0, j, [[-0.062, 2e-3], [-0.05, -8e-3], [-0.012, -6e-3], [0, -0.013], [0.012, -6e-3], [0.05, -8e-3], [0.062, 2e-3], [0.04, 5e-3], [-0.04, 5e-3]], 0.012, 2e-3));
} }, { op: "totem", rotulo: "Totem", de: "madeira", cores: { pano: ux, papel: gr0 }, faz(a46) {
  let e = a46.m.cab, t = a46.em("Head"), o = e.f + 4e-3, r = y(e.x, e.y - 0.19, o), n = q0, s = j;
  t.principal(u0(r, n, s, [[-0.135, 0.15], [-0.15, 0.02], [-0.128, -0.13], [-0.07, -0.175], [0.07, -0.175], [0.128, -0.13], [0.15, 0.02], [0.135, 0.15], [0.05, 0.176], [-0.05, 0.176]].map(([i, c]) => [i * 0.97, c]), 0.035, 0.012), u0(y(e.x, e.y - 0.19, e.f - 0.062), n, s, [[-0.133, 0.14], [-0.148, 0.02], [-0.128, -0.12], [-0.07, -0.162], [0.07, -0.162], [0.128, -0.12], [0.148, 0.02], [0.133, 0.14], [0.05, 0.17], [-0.05, 0.17]], 0.1, 0.01)), $0((i) => {
    t.cerne(u0(y(e.x + i * 0.068, e.y - 0.115, o + 0.028), e0(i, 0.32, 0), e0(-i * 0.32, 1, 0), [[-0.062, -0.018], [0.07, -0.018], [0.075, 0.02], [-0.06, 0.026]], 0.034, 8e-3)), t.pano(u0(y(e.x + i * 0.066, e.y - 0.162, o + 0.018), q0, j, Dt(0.036, 8), 0.018, 4e-3)), t.energia(u0(y(e.x + i * 0.066, e.y - 0.162, o + 0.03), q0, j, Dt(0.018, 6), 0.012, 3e-3)), t.pano(u0(y(e.x + i * 0.112, e.y - 0.235, o + 0.018), q0, j, [[-0.014, -0.045], [0.014, -0.03], [0.014, 0.03], [-0.014, 0.022]], 0.012, 3e-3));
  }), t.principal(u0(y(e.x, e.y - 0.185, o + 0.036), q0, j, [[-0.024, 0.05], [0.024, 0.05], [0.04, -0.04], [-0.04, -0.04]], 0.05, 0.014)), t.cerne(u0(y(e.x, e.y - 0.294, o + 0.02), q0, j, [[-0.085, 0.024], [0.085, 0.024], [0.07, -0.034], [-0.07, -0.034]], 0.02, 5e-3));
  for (let i = 0; i < 6; i++) t.papel(u0(y(e.x - 0.065 + i * 0.026, e.y - 0.284 - i % 2 * 0.024, o + 0.034), q0, j, i % 2 ? [[-0.011, -0.016], [0.011, -0.016], [0, 0.016]] : [[-0.011, 0.014], [0, -0.018], [0.011, 0.014]], 0.012, 2e-3));
} }, { op: "raposa", rotulo: "Raposa", de: "papel", cor: "#f3eadb", cores: { pano: ux, metal: "#e0ac45", cerne: "#2a2026" }, faz(a46) {
  let e = a46.m.cab, t = a46.em("Head"), o = (M, R, _) => y(M, e.y + R, e.f + _), r = (M) => y(e.x, e.y - 0.2, Math.min(M.z - 0.05, e.f + 0.09)), n = oy(e.x, { a0: o(0, 0.018, -0.07), a1: o(0.072, 0.014, -0.075), a2: o(0.132, -0.03, -0.1), b0: o(0, -0.055, 0.026), b1: o(0.064, -0.05, 0.016), b2: o(0.136, -0.082, -0.03), s1: o(0.17, -0.098, -0.115), c0: o(0, -0.12, 0.05), c1: o(0.036, -0.13, 0.044), c2: o(0.088, -0.112, 0.026), d2: o(0.142, -0.145, -0.012), d3: o(0.222, -0.176, -0.118), d4: o(0.166, -0.2, -0.07), d5: o(0.21, -0.272, -0.112), e1: o(0.06, -0.185, 0.05), e2: o(0.122, -0.238, -4e-3), e3: o(0.15, -0.262, -0.06), e4: o(0.142, -0.335, -0.075), m0: o(0, -0.158, 0.13), m1: o(0.03, -0.17, 0.118), n0: o(0, -0.186, 0.205), n1: o(0.022, -0.196, 0.196), l0: o(0, -0.232, 0.19), l1: o(0.03, -0.232, 0.166), l2: o(0.062, -0.236, 0.076), k0: o(0, -0.262, 0.155), k1: o(0.03, -0.27, 0.12), k2: o(0.07, -0.3, 0.03), k3: o(0, -0.325, 0.045), k4: o(0.09, -0.318, -0.04), k5: o(0, -0.348, -0.02) }, ["a0 a1 b1 b0", "a1 a2 b2 b1", "a2 s1 b2", "b0 b1 c1 c0", "b1 c2 c1", "b1 b2 c2", "b2 d2 c2", "b2 s1 d2", "s1 d3 d2", "d2 d3 d4", "d2 d4 e2", "d4 d5 e2", "d5 e3 e2", "e3 e4 e2", "c2 d2 e1", "c1 c2 e1", "d2 e2 e1", "c0 c1 m1 m0", "c1 e1 m1", "m0 m1 n1 n0", "m1 l1 n1", "m1 e1 l2 l1", "e1 e2 l2", "n0 n1 l1 l0", "l0 l1 k1 k0", "l1 l2 k2 k1", "l2 e2 k2", "e2 e4 k2", "e4 k4 k2", "k0 k1 k3", "k1 k2 k3", "k2 k4 k5 k3"], r);
  t.principal(n.casca(0.02));
  let s = o(0, -0.13, 0).setX(e.x), i = o(0, -0.192, 0.2).setX(e.x);
  t.cerne(u0(i, q0, e0(0, 1, 0.25), [[-9e-3, -0.015], [9e-3, -0.015], [0.022, 3e-3], [0.013, 0.012], [-0.013, 0.012], [-0.022, 3e-3]], 0.022, 5e-3));
  let c = _0, l = (M, R, _ = c, E = s, g) => t[M](..._l(n.tris, E, _, q0, R, g, "tinta")), A = (M, R) => M > 0 ? R : R.map(([_, E]) => [-_, E]).reverse();
  l("pano", [[0, 0.112], [0.011, 0.082], [0.03, 0.098], [0.021, 0.056], [0, 0.03], [-0.021, 0.056], [-0.03, 0.098], [-0.011, 0.082]]), l("metal", [[0, 0.076], [85e-4, 0.06], [0, 0.044], [-85e-4, 0.06]], c, s, 6e-3), $0((M) => {
    let R = e0(M * 0.75, 0, 0.66), _ = o(0, -0.13, 0).setX(e.x + M * 0.1), E = (C) => C.map(([z, P]) => [M * z, P]);
    l("pano", A(M, [[0.026, -0.024], [0.05, -0.03], [0.09, -0.012], [0.122, 0.022], [0.15, 0.06], [0.112, 0.046], [0.078, 0.03], [0.05, 0.012], [0.034, -4e-3]])), l("cerne", A(M, [[0.03, -0.02], [0.054, -0.026], [0.09, -0.011], [0.122, 0.028], [0.078, 0.0245], [0.047, 8e-3]]), c, s, 6e-3), l("energia", A(M, [[0.043, -0.013], [0.057, -0.015], [0.08, -3e-3], [0.097, 0.014], [0.076, 0.011], [0.055, 2e-3]]), c, s, 85e-4), l("pano", A(M, cp([[0.052, 0.034], [0.082, 0.056], [0.108, 0.07]], [6e-3, 0.016, 4e-3])));
    for (let [C, z, P, F] of [[0, -0.062, 0.066, -0.05], [-4e-3, -0.09, 0.064, -0.094], [-0.012, -0.116, 0.044, -0.136]]) l("pano", cp(E([[C, z], [(C + P) / 2, (z + F) / 2 - 8e-3], [P, F]]), [4e-3, 0.0125, 3e-3]), R, _);
    l("cerne", cp(E([[-0.176, -0.096], [-0.13, -0.105], [-0.082, -0.11], [-0.042, -0.106], [-0.012, -0.086]]), [9e-3, 0.013, 4e-3]), R, _, 5e-3);
    let g = o(0.034, 8e-3, -0.068), m = o(0.148, -0.05, -0.098), b = o(0.142, 0.196, -0.125), h = o(0.098, 0.04, -0.125), v = o(0.098, -0.02, -0.215), S = oy(e.x, { a: g, b: m, t: b, r: h, d: v }, ["a r t", "r b t", "a b r", "a t d", "t b d", "a d b"], (C) => o(0.1, 0.03, -0.14).setX(e.x + Math.sign(C.x - e.x) * 0.1)), L = S.tris.filter(([C]) => (C.x - e.x) * M > 0);
    t.principal(Qh(L));
    let T = o(0, 0, 0).setX(e.x + M * 0.1), q = (C, z, P, F) => t[C](..._l(L, T, _0, q0, A(M, z), P, F));
    q("pano", [[-0.044, 0.016], [0.034, -0.026], [0.038, 0.05], [0.036, 0.138], [-4e-3, 0.092]], 35e-4, "tinta"), q("cerne", [[0.02, 0.145], [0.046, 0.13], [0.06, 0.21], [0.03, 0.205]], 5e-3);
    let D = o(0.166, -0.125, -0.112).setX(e.x + M * 0.166), w = a46.em("Head", { em: D, anima: fd(M * 2, 0.5) });
    t.pano(Ze(D, q0, 0.017, 8e-3)), w.pano(Ta([y(0, -0.012, 0), y(M * 0.012, -0.07, 6e-3), y(M * 0.01, -0.13, 0)], 75e-4, { n: 5 }), b0(y(M * 0.01, -0.175, 0), y(0, -1, 0), [[0, 0], [0.013, 2e-3], [0.023, 0.085], [0, 0.088]], 7)), w.metal(pt(y(M * 0.01, -0.152, 0), 0.027, 1), Ze(y(M * 0.01, -0.152, 0), j, 0.028, 45e-4, 8));
  });
  let p = y(e.x, e.y - 0.135, e.c), u = a46.volta(p, j, 16, { serve: /^Head$/, folga: 8e-3 }).filter((M) => M.z < e.f - 0.1).sort((M, R) => M.x - R.x), d = u.filter((M) => M.z < e.c - 0.05);
  t.pano(Ta([o(-0.166, -0.125, -0.112).setX(e.x - 0.166), ...fr0(u, p), o(0, -0.125, -0.112).setX(e.x + 0.166)], 0.011, { liso: 1 }));
  let f = Math.min(...d.map((M) => M.z)) - 0.014, x = y(e.x, e.y - 0.135, f);
  t.pano(pt(x, 0.024, 1)), $0((M) => {
    t.pano(B0([x, O(x, e0(M, 0.45, -0.3), 0.055), O(x, e0(M, -0.1, -0.35), 0.085), O(x, e0(M, -0.7, -0.25), 0.04)], 95e-4, { fecha: true, liso: 2, n: 5 }));
    let R = a46.em("Head", { em: x, anima: fd(M + 4, 0.9) });
    R.pano(Ta([y(M * 8e-3, -0.01, -4e-3), y(M * 0.024, -0.09, -0.014), y(M * 0.03, -0.17 - M * 0.02, -6e-3)], 85e-4, { n: 5 }), b0(y(M * 0.03, -0.165 - M * 0.02, -6e-3), y(0, -1, 0), [[0, 0], [0.012, 3e-3], [0.022, 0.075], [0, 0.078]], 7)), R.metal(b0(y(M * 0.03, -0.155 - M * 0.02, -6e-3), y(0, -1, 0), [[0, 0], [0.014, 0], [0.014, 0.016], [0, 0.016]], 7));
  });
} }, { op: "barba", rotulo: "Barba de musgo", de: "musgo", faz(a46) {
  let e = a46.m.cab, t = a46.em("Head", { em: y(e.x, e.y - 0.25, e.f), anima: (n, s, i) => {
    n.rotation.x = Math.sin(s * 1.5) * 0.025 + Math.min(1, i.vel / 6) * 0.12;
  } });
  for (let [n, s, i, c, l] of [[0, -0.05, 0.02, 0.075, 2], [0.075, -0.02, 0, 0.065, 4], [-0.075, -0.02, 0, 0.065, 6], [0.045, -0.115, 0.03, 0.062, 8], [-0.045, -0.115, 0.03, 0.062, 10], [0, -0.175, 0.045, 0.055, 12], [0, -0.235, 0.05, 0.034, 14], [0.12, 0.045, -0.05, 0.045, 16], [-0.12, 0.045, -0.05, 0.045, 18]]) t.principal(Na(y(n, s, i), c, l, 1.15));
  let o = a46.em("Head"), r = (n, s) => a46.sobre(y(e.x + n, s, e.f), _0, /^Head$/).p;
  $0((n) => {
    o.principal(Na(r(n * 0.045, e.y - 0.228).add(y(0, 0, 8e-3)), 0.034, 20 + n, 0.62), Na(r(n * 0.085, e.y - 0.236).add(y(0, 0, 2e-3)), 0.03, 24 + n, 0.62), Na(r(n * 0.068, e.y - 0.098).add(y(0, 0, 4e-3)), 0.034, 28 + n, 0.45)), o.energia(u0(O(r(n * 0.066, e.y - 0.145), _0, 2e-3), q0, j, Dt(0.017, 6), 0.012, 3e-3));
  }), o.cerne(u0(O(r(0, e.y - 0.185), _0, 0.014), q0, j, [[-0.02, 0.045], [0.02, 0.045], [0.032, -0.03], [-0.032, -0.03]], 0.034, 0.011));
} }], peito: [{ op: "casca", rotulo: "Casca grossa", de: "casca", faz(a46) {
  a46.casca("principal", (t, o, r) => /^(Spine[12]?|LeftShoulder|RightShoulder)$/.test(r) && t.y > 1.93 && t.y < 2.19 && Math.abs(t.x - a46.cx) > 0.02 && (t.z > 0.06 ? Math.abs(t.x - a46.cx) < 0.3 : t.z < -0.11 && Math.abs(t.x - a46.cx) > 0.06 && Math.abs(t.x - a46.cx) < 0.32), (t) => 0.026 + 0.012 * Math.sin(t.x * 31 + t.y * 17));
  let e = a46.em("Spine2");
  $0((t) => {
    let o = (r, n) => a46.sobre(y(a46.cx + t * r, n, 0.2), _0, Ir).p;
    e.corda(Ta([o(0.035, 2.17), o(-0.035, 2.12)].map((r) => O(r, _0, 0.036)), 0.011), Ta([o(0.035, 2.08), o(-0.035, 2.03)].map((r) => O(r, _0, 0.036)), 0.011));
  });
} }, { op: "tabuas", rotulo: "Peitoral de t\xE1buas", de: "madeira", faz(a46) {
  let e = y(a46.cx, 2.06, -0.02), t = a46.em("Spine2"), o = 14, r = a46.volta(y(a46.cx, 2.13, -0.02), j, o, { serve: Ir, folga: 0.03 }), n = a46.volta(y(a46.cx, 1.9, -0.02), j, o, { serve: Ir, folga: 0.034 });
  r.forEach((s, i) => {
    let c = n[i], l = y(s.x - a46.cx, 0, s.z + 0.02).normalize(), A = Math.abs(l.x) > 0.93, p = c.clone().sub(s), u = p.length() * (A ? 0.62 : 1), d = A ? c.clone().addScaledVector(p, -0.62) : s, f = j.clone().cross(l).normalize(), x = p.clone().negate().normalize(), M = 0.066, R = i * 37 % 5 * 8e-3;
    if (t.principal(u0(O(d, p.clone().normalize(), u / 2), f, x, [[-M, -u / 2 - 0.02 - R], [M, -u / 2 - 0.012 - R], [M, u / 2 + R], [M * 0.6, u / 2 + 0.018 + R], [-M * 0.7, u / 2 + 0.012 + R], [-M, u / 2 + R]], 0.026, 8e-3)), !A) for (let _ of [-0.28, 0.3]) t.cerne(b0(O(O(d, p.clone().normalize(), u * (0.5 + _)), l, 0.012), l, [[0, 0], [0.012, 0], [9e-3, 9e-3], [0, 0.01]], 6));
  });
  for (let s of [2.075, 1.945]) t.corda(Ta(a46.volta(y(a46.cx, s, -0.02), j, 12, { serve: Ir, folga: 0.058 }), 0.014, { fecha: true, liso: 2 }));
  $0((s) => {
    let i = a46.sobre(y(a46.cx + s * 0.16, 2.2, 0.2), _0, Ir).p, c = y(a46.cx + s * 0.17, 2.29, -0.03), l = a46.sobre(y(a46.cx + s * 0.16, 2.17, -0.2), y(0, 0, -1), Ir).p;
    t.corda(Ta([O(i, _0, 0.034).add(y(0, -0.06, 0)), O(i, _0, 0.02), a46.sobre(c, j, /Spine2|Shoulder|Neck/).p.add(y(0, 0.016, 0)), O(l, _0, -0.03)], 0.014));
  });
} }, { op: "cipos", rotulo: "Cip\xF3s cruzados", de: "folha", cores: { cristal: "@energia", madeira: "#7d6a3c" }, faz(a46) {
  let e = a46.naPele(/Spine|Neck|Shoulder/), t = a46.naPele(/Spine|Neck|Shoulder/, true);
  $0((r) => {
    let n = [[0.2, 2.26, 0], [0.14, 2.19, 1], [0.05, 2.1, 1], [-0.05, 2.01, 1], [-0.17, 1.92, 1], [-0.28, 1.86, 0], [-0.17, 1.92, -1], [-0.05, 2.02, -1], [0.06, 2.12, -1], [0.15, 2.21, -1]].map(([s, i, c]) => {
      let l = y(a46.cx + r * s, i, -0.02), A = c ? y(0, 0, c) : s > 0 ? j : y(-r, 0, 0);
      return O(a46.sobre(l, A, /Spine|Neck|Shoulder/).p, A, 0.014 + (r > 0 ? 0.012 : 0));
    });
    t.madeira(B0(n, 0.017, { fecha: true, liso: 3, n: 5 })), n.forEach((s, i) => {
      if (i === 0 || i === 5 || Math.abs(s.x - a46.cx) < 0.09) return;
      let c = i < 5 ? 1 : -1;
      for (let l of [1, -1]) e.principal(Ls(s, e0(l * 0.7, -0.35 + i % 2 * 0.7, c * 0.5), y(0, 0.2, c), 0.095, 0.031));
    });
  });
  let o = a46.sobre(y(a46.cx, 2.055, 0.2), _0, Ir).p.add(y(0, 0, 0.032));
  for (let r = 0; r < 6; r++) {
    let n = r / 6 * H0 * 2;
    e.papel(Ls(o, e0(Math.cos(n), Math.sin(n), 0.42), _0, 0.1, 0.04, 0.01));
  }
  e.cristal(b0(o, _0, [[0, 4e-3], [0.034, 0.012], [0.024, 0.04], [0, 0.048]], 6));
  for (let r of [0.3, 1.9, 4]) e.principal(Ls(O(o, _0, -0.012), e0(Math.cos(r), Math.sin(r), 0.25), _0, 0.14, 0.045));
} }, { op: "contas", rotulo: "Colar de contas", de: "cerne", cores: { cristal: "@energia" }, faz(a46) {
  let e = a46.naPele(/Spine2|Neck|Shoulder/), t = 15;
  Be(t, -1, 1, (r, n) => {
    let s = r * H0 * 0.94, i = Math.sin(s) * 0.2, c = Math.cos(s), l = 2.2 - c * 0.11 + (c < 0 ? 0.04 : 0), A = e0(Math.sin(s) * 0.5, 0.35, c), p = a46.sobre(y(a46.cx + i, l, c * 0.1), A, /Spine2|Neck|Shoulder/);
    (n % 2 ? e.madeira : e.principal)(pt(O(p.p, A, 0.026), n === (t - 1) / 2 ? 0.046 : 0.036, 1));
  });
  let o = a46.sobre(y(a46.cx, 2.045, 0.2), _0, Ir).p.add(y(0, 0.03, 0.05));
  e.casca(b0(o, y(0, -1, 0.12), [[0, -0.024], [0.044, -0.018], [0.05, 0.024], [0, 0.028]], 8)), e.cristal(b0(o, y(0, -1, 0.12), [[0.04, 0.02], [0.04, 0.056], [0.02, 0.092], [0, 0.108]], 7));
} }], ombros: [{ op: "cascas", rotulo: "Escamas de casca", de: "casca", faz(a46) {
  $0((e, t) => {
    let o = a46.naPele(new RegExp(`^${t}(Arm|Shoulder)$`)), r = a46.r[t + "Arm"];
    for (let [n, s, i, c] of [[0.115, 0.115, 0.13, 4e-3], [0.04, 0.135, 0.145, 0.018], [-0.035, 0.135, 0.145, 0.034]]) for (let l of [-1, 0, 1]) {
      let A = l * 0.86, p = y(0, Math.cos(A), Math.sin(A)), u = a46.sobre(y(r.x + e * n, r.y, r.z), p, new RegExp(`^${t}(Arm|Shoulder)$`)), d = e0(e, 0.07 * Math.cos(A), 0.07 * Math.sin(A));
      o.principal(u0(O(u.p, p, c), d.clone().cross(p).normalize(), d, [[-s * 0.5, -0.03], [s * 0.5, -0.03], [s * 0.52, i * 0.62], [s * 0.2, i * (l ? 0.86 : 1)], [-s * 0.1, i * 0.8], [-s * 0.5, i * 0.66]], 0.024, 8e-3));
    }
  });
} }, { op: "toras", rotulo: "Rodelas de tronco", de: "madeira", faz(a46) {
  $0((e, t) => {
    let o = a46.r[t + "Arm"], r = new RegExp(`^${t}(Arm|Shoulder)$`), n = e0(-e * 0.2, 1, 0), s = a46.sobre(y(o.x + e * 0.045, o.y, o.z), n, r).p, i = O(s, n, -0.034), c = a46.naPele(r, false, s), l = a46.naPele(r, true);
    c.principal(dd(i, n, 0.074, 0.122, 11)), c.casca(b0(O(i, n, -4e-3), n, [[0.116, 0], [0.142, 6e-3], [0.146, 0.062], [0.122, 0.07]], 11));
    let [A, p] = Xt(n);
    for (let u = 0; u < 3; u++) {
      let d = u * 2.1 + 0.6, f = A.clone().multiplyScalar(Math.cos(d)).addScaledVector(p, Math.sin(d));
      c.cristal(u0(O(O(i, n, 0.078), f, 0.066), n.clone().cross(f).normalize(), f, [[-5e-3, -0.036], [5e-3, -0.036], [8e-3, 0.032], [0, 0.048], [-8e-3, 0.028]], 8e-3, 2e-3));
    }
    for (let u of [-0.05, 0.05]) l.corda(Ta(a46.volta(y(o.x + e * (0.045 + u), o.y, o.z), q0, 10, { serve: r, folga: 4e-3 }), 0.012, { fecha: true, liso: 2 }));
  });
} }, { op: "orelhas", rotulo: "Orelhas-de-pau", de: "pano", cor: "#b5622f", cores: { papel: "#f0dfc0", couro: "#8a4526" }, faz(a46) {
  $0((e, t) => {
    let o = a46.r[t + "Arm"], r = new RegExp(`^${t}(Arm|Shoulder)$`), n = y(-e, 0, 0);
    for (let [s, i, c] of [[-0.075, 0.05, 0.165], [0.02, -0.42, 0.14], [0.05, 0.5, 0.115], [0.125, 0.02, 0.11]]) {
      let l = y(0, Math.cos(i), Math.sin(i)), A = a46.naPele(r, false, a46.sobre(y(o.x + e * s, o.y, o.z), l, r).p), p = O(a46.sobre(y(o.x + e * s, o.y, o.z), l, r).p, l, -0.02), u = (d) => $t((f, x) => {
        let M = (f - 0.5) * H0 * 0.96, R = x * (d.length - 1), _ = Math.min(d.length - 2, Math.floor(R)), E = R - _, g = (d[_][0] + (d[_ + 1][0] - d[_][0]) * E) * c * (1 + Math.sin(f * 23) * 0.05), m = d[_][1] + (d[_ + 1][1] - d[_][1]) * E;
        return O(O(O(p, l, Math.cos(M) * g), l.clone().cross(n), Math.sin(M) * g), n, m * c);
      }, 7, d.length - 1, 0.014);
      A.principal(u([[0.02, 0.4], [0.5, 0.33], [0.94, 0.085]])), A.couro(u([[0.46, 0.355], [0.62, 0.275]])), A.papel(u([[0.93, 0.082], [1, 0.03], [0.97, -0.02]]), u([[0.96, -0.018], [0.4, 0.02], [0.02, 0.05]]));
    }
  });
} }, { op: "galhos", rotulo: "Galhos quebrados", de: "casca", faz(a46) {
  $0((e, t) => {
    let o = a46.r[t + "Arm"];
    for (let [r, n, s, i, c, l] of [[0.35, 1, 0.1, 0.3, 0.05, 1], [0.95, 0.75, -0.25, 0.25, 0.045, 0], [0.25, 0.85, -0.75, 0.22, 0.04, 0], [0.7, 0.7, 0.7, 0.19, 0.036, 1]]) {
      let A = a46.naPele(new RegExp(`^${t}(Arm|Shoulder)$`), false, y(o.x + e * r * 0.12, o.y + 0.14, o.z + s * 0.08)), p = e0(e * (r * 0.62 - n * 0.72), n * 0.62 + r * 0.72, s), u = y(o.x + e * (0.02 + r * 0.07), o.y + 0.08, o.z + s * 0.06), d = O(O(u, p, i), q0, e * 0.02);
      A.principal(B0([u, O(O(u, p, i * 0.55), j, 0.015), d], [c, c * 0.8, c * 0.62])), A.madeira(u0(d, Xt(p)[0], p, [[-c * 0.5, -0.02], [c * 0.5, -0.02], [c * 0.3, 0.035], [0, 0.012], [-c * 0.28, 0.058]], c * 0.8, 3e-3)), l && hd(A, O(u, p, i * 0.6), e0(e * 0.8, 0.8, s), 3, 0.09, 0.028, i * 100 + e);
    }
  });
} }], bracos: [{ op: "cordas", rotulo: "Punhos de corda", de: "corda", cor: mr0, faz(a46) {
  $0((e, t) => {
    let o = a46.r[t + "ForeArm"], r = a46.r[t + "Hand"], n = r.clone().sub(o).normalize(), s = new RegExp(`^${t}(ForeArm|Hand)$`), i = a46.em(t + "ForeArm");
    for (let A = 0; A < 6; A++) {
      let p = o.clone().lerp(r, 0.42 + A * 0.076), u = n.clone().add(y(0, A % 2 ? 0.16 : -0.1, 0)).normalize();
      i.principal(Ta(a46.volta(p, u, 9, { serve: s, folga: 8e-3 }), 0.018, { fecha: true, liso: 2 }));
    }
    let c = a46.em(t + "Hand"), l = (A, p) => Ta(a46.volta(O(r, q0, e * A), q0, 8, { serve: new RegExp(`^${t}Hand$`), folga: 4e-3 }), p, { fecha: true, liso: 2 });
    c.principal(l(0.055, 0.015), l(0.085, 0.015), l(0.115, 0.014));
  });
} }, { op: "aduelas", rotulo: "Bra\xE7ais de barril", de: "madeira", cores: { metal: gE }, faz(a46) {
  $0((e, t) => {
    let o = a46.r[t + "ForeArm"], r = a46.r[t + "Hand"], n = r.clone().sub(o).normalize(), s = new RegExp(`^${t}ForeArm$`), i = a46.em(t + "ForeArm"), c = 9, l = o.clone().lerp(r, 0.27), A = o.clone().lerp(r, 0.5), p = o.clone().lerp(r, 0.76), u = a46.volta(l, n, c, { serve: s, folga: 8e-3 }), d = a46.volta(A, n, c, { serve: s, folga: 0.022 }), f = a46.volta(p, n, c, { serve: s, folga: 0.016 });
    for (let x = 0; x < c; x++) {
      let M = (x + 1) % c, R = [[u, l], [d, A], [f, p]].map(([E]) => [E[x].clone().lerp(E[M], 0.04), E[x].clone().lerp(E[M], 0.96)]), _ = x * 7 % 4 * 7e-3;
      R[0].forEach((E) => E.addScaledVector(n, -_)), R[2].forEach((E) => E.addScaledVector(n, _)), i.principal($t((E, g) => {
        let m = g * 2, b = Math.min(1, Math.floor(m)), h = m - b;
        return R[b][0].clone().lerp(R[b][1], E).lerp(R[b + 1][0].clone().lerp(R[b + 1][1], E), h);
      }, 1, 2, 0.022));
    }
    for (let x of [0.33, 0.69]) {
      let M = o.clone().lerp(r, x), R = a46.volta(M, n, c, { serve: s, folga: x < 0.5 ? 0.016 : 0.022 });
      i.metal(tt(R, M, n, [[-0.02, -4e-3], [-0.02, 0.012], [0.02, 0.012], [0.02, -4e-3]]));
    }
  });
} }, { op: "cipo", rotulo: "Cip\xF3 com espinhos", de: "folha", cores: { madeira: "#6d7a3a", osso: "#c9b48a" }, faz(a46) {
  $0((e, t) => {
    let o = a46.r[t + "ForeArm"], r = a46.r[t + "Hand"], n = r.clone().sub(o).normalize(), s = new RegExp(`^${t}(ForeArm|Hand)$`), i = a46.em(t + "ForeArm"), c = 8, l = [0.12, 0.3, 0.5, 0.7, 0.9].map((p) => a46.volta(o.clone().lerp(r, p), n, c, { serve: s, folga: 0.012 })), A = [];
    for (let p = 0; p <= 26; p++) {
      let u = p / 26 * 4, d = Math.min(3, Math.floor(u)), f = u - d;
      A.push(l[d][p % c].clone().lerp(l[d + 1][p % c], f));
    }
    i.madeira(B0(A, (p) => 0.017 - p * 7e-3, { liso: 2 })), A.forEach((p, u) => {
      if (u % 2 || u < 2) return;
      let d = o.clone().addScaledVector(n, p.clone().sub(o).dot(n)), f = p.clone().sub(d).normalize();
      u % 4 ? i.osso(Bo(O(p, f, 6e-3), f, 0.05, 0.014, 4)) : i.principal(Ls(p, f.clone().multiplyScalar(0.5).addScaledVector(n, u % 8 ? 0.8 : -0.8), f, 0.1, 0.034));
    });
  });
} }], cintura: [{ op: "corda", rotulo: "Corda sagrada", de: "corda", cor: "#d3b984", cores: { papel: "#f4efe2" }, faz(a46) {
  let e = y(a46.cx, 1.56, 0), t = a46.volta(e, j, 14, { serve: Ir, folga: 0.01 }), o = a46.em("Hips");
  o.principal(Ta(t, 0.035, { fecha: true, liso: 2, n: 7 }));
  let r = a46.sobre(y(a46.cx, 1.55, 0.2), _0, Ir).p.add(y(0, 0, 0.036));
  o.principal(Ta([r.clone().add(y(-0.07, 0.01, -0.01)), r.clone().add(y(0, 0.035, 0.02)), r.clone().add(y(0.07, 5e-3, -0.01)), r.clone().add(y(0.01, -0.035, 0.015))], 0.034, { fecha: true, liso: 2 }));
  let n = [[-0.03, 0], [0.028, 0], [0.028, -0.075], [0.052, -0.075], [0.03, -0.155], [0.056, -0.155], [0, -0.25], [4e-3, -0.17], [-0.022, -0.17], [-2e-3, -0.09], [-0.03, -0.09]];
  for (let [s, i, c] of [[0.13, 1, 1], [-0.13, 1, 1], [0.14, -1, -1], [-0.14, -1, -1]]) {
    let l = a46.sobre(y(a46.cx + s, 1.54, i * 0.2), y(0, 0, i), Ir).p.add(y(0, 0, i * 0.036));
    a46.em("Hips", { em: l, anima: Ft(c, s * 9) }).papel(u0(y(), y(Math.sign(s), 0, 0), j, n, 7e-3, 0));
  }
  $0((s) => {
    a46.em("Hips", { em: r.clone().add(y(s * 0.03, -0.03, 0.01)), anima: Ft(1, s) }).principal(Ta([y(), y(s * 0.015, -0.08, 6e-3), y(s * 0.02, -0.17, 0)], [0.024, 0.022, 0.024]), b0(y(s * 0.02, -0.165, 0), y(0, -1, 0), [[0, 0], [0.028, 4e-3], [0.04, 0.08], [0, 0.085]], 7));
  });
} }, { op: "folhas", rotulo: "Saia de folhas", de: "folha", faz(a46) {
  let e = y(a46.cx, 1.54, 0), t = a46.em("Hips"), o = a46.volta(e, j, 14, { serve: Ir, folga: 0.02 });
  t.madeira(B0(o, 0.018, { fecha: true, liso: 2 }));
  for (let [r, n, s, i, c] of [[13, -5e-3, 0.27, 0.062, 0.012], [14, 0.012, 0.18, 0.052, 0.034]]) a46.volta(e, j, r, { serve: Ir, folga: c, giro: 0.5 }).forEach((l, A) => {
    let p = y(l.x - a46.cx, 0, l.z).normalize(), u = a46.em("Hips", { em: l.clone().add(y(0, n, 0)), anima: Ft(p.z, A, p.x) }), d = 0.88 + A * 5 % 4 * 0.08;
    u.principal(Ls(y(), e0(p.x * 0.16, -1, p.z * 0.16), p, s * d, i, 0.012));
  });
}, cores: { madeira: "#6d5a34" } }, { op: "ripas", rotulo: "Saiote de ripas", de: "madeira", cores: { metal: gE }, faz(a46) {
  let e = y(a46.cx, 1.555, 0), t = a46.em("Hips"), o = a46.volta(e, j, 14, { serve: Ir, folga: 0.014 });
  t.metal(tt(o, e, j, [[-0.028, -4e-3], [-0.028, 0.014], [0.028, 0.014], [0.028, -4e-3]]));
  let r = a46.sobre(y(a46.cx, 1.555, 0.2), _0, Ir).p;
  t.cerne(b0(O(r, _0, 0.02), _0, [[0, 0], [0.062, 0], [0.054, 0.022], [0, 0.026]], 8)), a46.volta(e, j, 14, { serve: Ir, folga: 0.018, giro: 0.5 }).forEach((n, s) => {
    let i = y(n.x - a46.cx, 0, n.z).normalize(), c = a46.em("Hips", { em: n.clone().add(y(0, -0.024, 0)), anima: Ft(i.z, s, i.x) }), l = 0.23 + s * 3 % 4 * 0.022 - Math.abs(i.x) * 0.03, A = a46.rampa(n, i, l, /Hips/) + 0.03, p = e0(-i.x * A, 1, -i.z * A);
    c.principal(u0(y(), j.clone().cross(i).normalize(), p, [[-0.044, -l], [0.03, -l - 0.014], [0.044, -l + 0.01], [0.044, 0.02], [-0.044, 0.02]], 0.022, 7e-3)), c.corda(b0(y(0, -0.03, 0).addScaledVector(i, 0.01), i, [[0, 0], [0.013, 0], [0.01, 0.012], [0, 0.013]], 6));
  });
} }], pernas: [{ op: "casca", rotulo: "Casca nas pernas", de: "casca", faz(a46) {
  a46.casca("principal", (e, t, o) => {
    let r = Math.abs(e.x - a46.cx), n = e.y;
    return /UpLeg$/.test(o) && n > 0.98 && n < 1.42 && (t.x * Math.sign(e.x - a46.cx) > -0.35 || t.z > 0.5) || /Leg$/.test(o) && n < 0.72 && n > 0.26 && t.z > -0.3 && r > 0.05;
  }, (e) => 0.022 + 0.01 * Math.sin(e.y * 37 + e.x * 11)), $0((e, t) => {
    let o = a46.em(t + "Leg"), r = a46.r[t + "Foot"].clone().sub(a46.r[t + "Leg"]).normalize();
    for (let n of [0.24, 0.62]) {
      let s = a46.entre(t + "Leg", t + "Foot", n);
      o.corda(Ta(a46.volta(s, r, 10, { serve: new RegExp(`^${t}Leg$`), folga: (i) => i.z > -0.35 ? 0.024 : 5e-3 }), 0.0125, { fecha: true, liso: 2 }));
    }
  });
} }, { op: "bambu", rotulo: "Caneleiras de bambu", de: "madeira", cor: "#a8b45c", faz(a46) {
  $0((e, t) => {
    let o = (r, n, s, i, c, l, A, p, u) => {
      let d = a46.em(r), f = a46.entre(n, s, i), x = a46.entre(n, s, c), M = x.clone().sub(f).normalize(), R = _0.clone().addScaledVector(M, -M.z).normalize(), _ = M.clone().cross(R);
      Be(l, -A, A, (E, g) => {
        let m = R.clone().multiplyScalar(Math.cos(E)).addScaledVector(_, Math.sin(E) * e), b = O(a46.sobre(f, m, p).p, m, u), h = O(a46.sobre(x, m, p).p, m, u), v = b.distanceTo(h), S = h.clone().sub(b).normalize(), L = b.clone().lerp(h, 0.5), T = Math.max(0, a46.sobre(L, m, p).p.sub(L).dot(m));
        b.addScaledVector(m, T), h.addScaledVector(m, T);
        let q = 0.027, D = v + g % 2 * 0.03;
        d.principal(b0(b, S, [[0, 0], [q * 0.8, 0], [q, 0.012], [q * 0.94, D * 0.3], [q * 1.14, D * 0.325], [q * 0.94, D * 0.35], [q * 0.94, D * 0.66], [q * 1.14, D * 0.685], [q * 0.94, D * 0.71], [q, D - 0.01], [0, D]], 5));
      });
      for (let E of [0.18, 0.8]) {
        let g = f.clone().lerp(x, E);
        d.corda(Ta(a46.volta(g, M, 12, { serve: p, folga: (m) => 8e-3 + (u + 0.026) * Math.min(1, Math.max(0, m.dot(R) * 2 + 0.1)), convexo: false }), 0.011, { fecha: true, liso: 2 }));
      }
    };
    o(t + "Leg", t + "Leg", t + "Foot", 0.2, 0.7, 5, 0.98, new RegExp(`^${t}Leg$`), 0.022), o(t + "UpLeg", t + "UpLeg", t + "Leg", 0.36, 0.74, 5, 0.86, new RegExp(`^${t}UpLeg$`), 0.022);
  });
} }, { op: "musgo", rotulo: "Musgo e cogumelos", de: "limo", cores: { pano: "#c8553d", papel: "#f3e7cc" }, faz(a46) {
  a46.casca("principal", (e, t, o) => /(UpLeg|Leg)$/.test(o) && e.y > 0.2 && e.y < 1.4, (e) => 0.013 + 7e-3 * Math.abs(Math.sin(e.y * 41 + e.z * 23))), $0((e, t) => {
    for (let [o, r, n, s, i, c] of [["UpLeg", "UpLeg", "Leg", 0.4, 0.068, e0(e, 0.3, 0.35)], ["UpLeg", "UpLeg", "Leg", 0.55, 0.048, e0(e * 0.7, 0.3, 0.8)], ["UpLeg", "UpLeg", "Leg", 0.52, 0.04, e0(e, 0.3, -0.5)], ["Leg", "Leg", "Foot", 0.28, 0.058, e0(e, 0.3, -0.2)], ["Leg", "Leg", "Foot", 0.44, 0.04, e0(e * 0.9, 0.3, 0.4)]]) {
      let l = a46.em(t + o), A = a46.entre(t + r, t + n, s), p = a46.sobre(A, y(c.x, 0, c.z).normalize(), new RegExp(`^${t}${o}$`)).p, u = e0(c.x, 1.1, c.z), d = O(p, u, i * 1.5);
      l.papel(B0([O(p, c, -0.01), O(p, u, i * 0.7), d], [i * 0.4, i * 0.32, i * 0.3])), l.pano(b0(O(d, u, -i * 0.2), u, [[0, 4e-3], [i, 0], [i * 0.82, i * 0.5], [i * 0.4, i * 0.8], [0, i * 0.88]], 8));
      for (let f = 0; f < 4; f++) {
        let [x, M] = Xt(u), R = f * 1.6 + 0.4;
        l.papel(pt(O(O(O(d, u, i * 0.36), x, Math.cos(R) * i * 0.62), M, Math.sin(R) * i * 0.62), i * 0.13));
      }
    }
  });
} }], pes: [{ op: "raizes", rotulo: "P\xE9s de raiz", de: "casca", faz(a46) {
  $0((e, t) => {
    let o = a46.r[t + "Foot"], r = o.x, n = a46.naPele(new RegExp(`^${t}(Leg|Foot|ToeBase)$`), true), s = a46.em(t + "ToeBase"), i = new RegExp(`^${t}(Leg|Foot|ToeBase)$`), c = (l, A, p, u = 0.012) => {
      let d = y(l, 0, p).normalize();
      return O(a46.sobre(y(r, A, 0.02), d, i).p, d, u);
    };
    for (let [l, A, p] of [[0.55, 0.3, 0.05], [-0.55, 0.3, 0.048], [1.5, 0.23, 0.046], [-1.5, 0.22, 0.042], [2.5, 0.21, 0.044], [-2.5, 0.21, 0.044]]) {
      let u = [Math.sin(l) * e, Math.cos(l)], d = c(u[0], 0.42, u[1], 2e-3), f = c(u[0], 0.25, u[1]), x = c(u[0], 0.12, u[1]), M = y(x.x + u[0] * 0.05, 0.03, x.z + u[1] * 0.05), R = y(r + u[0] * A * 1, 0.012, 0.02 + u[1] * A * (u[1] > 0.5 ? 1.55 : 1));
      n.principal(B0([d, f, x, M, R], [p * 0.3, p * 0.85, p, p * 0.85, p * 0.16], { liso: 2 }));
    }
    for (let [l, A] of [[0.06, 0.2], [-0.04, 0.22], [-0.11, 0.16]]) {
      let p = a46.sobre(y(r + e * l, 0.1, 0.16), j, /Foot|Toe/, 0.4).p;
      s.principal(B0([O(p, j, -4e-3), y(r + e * l * 1.2, 0.09, 0.3), y(r + e * l * 1.6, 0.012, 0.24 + A)], [0.03, 0.03, 6e-3], { liso: 2 }));
    }
  });
} }, { op: "sandalias", rotulo: "Sand\xE1lias de palha", de: "corda", cor: NU, cores: { pano: ux }, faz(a46) {
  $0((e, t) => {
    let o = a46.r[t + "Foot"].x, r = a46.em(t + "Foot"), n = a46.em(t + "ToeBase"), s = new RegExp(`^${t}(Leg|Foot|ToeBase)$`), i = (p, u, d, f) => Array.from({ length: 5 }, (x, M) => {
      let R = M / 4, _ = p + (u - p) * R, E = d + (f - d) * R;
      return B0([y(o - E, 0.022, _), y(o, 0.022, _ + 0.012), y(o + E, 0.022, _)], 0.024, { n: 5 });
    });
    r.principal(...i(-0.15, 0.1, 0.12, 0.142)), n.principal(...i(0.155, 0.385, 0.146, 0.1));
    for (let p of [0.2, 0.26, 0.33, 0.4]) {
      let u = y(a46.entre(t + "Leg", t + "Foot", (0.855 - p) / 0.756).x, p, -2e-3);
      a46.naPele(new RegExp(`^${t}(Leg|Foot)$`), true).principal(Ta(a46.volta(u, e0(0.06 * e, 1, p % 0.12 > 0.06 ? 0.1 : -0.08), 10, { serve: new RegExp(`^${t}(Leg|Foot)$`), folga: 1e-3 }), 0.0125, { fecha: true, liso: 2 }));
    }
    let c = new RegExp(`^${t}(Foot|Toe)`), l = (p, u, d = 0.014) => O(a46.sobre(y(o + p, 0.05, u), e0(p * 2, 1, 0), c, 0.3).p, e0(p * 2, 1, 0), d), A = (p) => {
      let u = y(o, 0.045, p);
      return Array.from({ length: 9 }, (d, f) => {
        let x = (f / 8 - 0.5) * H0 * 0.98, M = y(Math.sin(x), Math.cos(x), 0);
        return O(a46.sobre(u, M, c, 0.35).p, M, 0.011);
      });
    };
    for (let p of [1, -1]) a46.naPele(c, true).pano(Ta([a46.sobre(y(o, 0.05, 0.02), y(p, 0, 0), c).p.add(y(p * 0.012, 0, 0)), l(p * 0.075, 0.09), l(p * 0.035, 0.145), l(0, 0.2)], 0.0145));
    a46.naPele(c, true).pano(Ta(A(0.235), 0.0145));
  });
} }, { op: "cepos", rotulo: "Botas de cepo", de: "casca", faz(a46) {
  a46.casca("principal", (e, t, o) => /(Leg|Foot|ToeBase)$/.test(o) && e.y < 0.4 && !/UpLeg/.test(o), (e) => e.y < 0.03 ? 4e-3 : 0.026 + 8e-3 * Math.sin(e.z * 40 + e.x * 23)), $0((e, t) => {
    let o = a46.em(t + "Leg"), r = y(a46.entre(t + "Leg", t + "Foot", 0.6).x, 0.4, -4e-3);
    a46.volta(r, j, 10, { serve: new RegExp(`^${t}(Leg|Foot)$`), folga: 0.012 }).forEach((s, i) => {
      let c = y(s.x - r.x, 0, s.z - r.z).normalize(), l = 0.05 + i * 3 % 4 * 0.022;
      o.madeira(u0(s, j.clone().cross(c).normalize(), e0(c.x * 0.3, 1, c.z * 0.3), [[-0.034, -0.05], [0.034, -0.05], [0.028, l * 0.5], [6e-3, l], [-0.026, l * 0.6]], 0.02, 6e-3));
    });
  });
} }], dorso: [{ op: "arvore", rotulo: "Arvorezinha", de: "musgo", cores: { pano: "#d8553d" }, faz(a46) {
  let e = a46.m.costas, t = a46.em("Spine2"), o = y(e.x + 0.02, e.y - 0.02, e.z - 0.01);
  for (let [s, i] of [[-0.14, -0.1], [0.13, -0.14], [0.02, -0.24], [-0.1, 0.09], [0.13, 0.06]]) {
    let c = a46.sobre(y(e.x + s, e.y + i, -0.2), y(0, 0, -1), Ir).p;
    t.casca(B0([o.clone().add(y(0, 0, -0.03)), o.clone().lerp(c, 0.55).add(y(0, 0, -0.045)), c], [0.045, 0.028, 8e-3], { liso: 2 }));
  }
  let r = a46.em("Spine2", { em: o.clone().add(y(0, 0, -0.03)), anima: fd(1, 0.55) }), n = [y(), y(-0.03, 0.14, -0.1), y(0.04, 0.32, -0.14), y(-0.01, 0.52, -0.13)];
  r.casca(B0(n, [0.055, 0.042, 0.032, 0.018], { liso: 2 }), B0([n[1], y(-0.16, 0.27, -0.13), y(-0.21, 0.36, -0.12)], [0.028, 0.02, 0.01]), B0([n[2], y(0.17, 0.42, -0.12), y(0.23, 0.48, -0.1)], [0.024, 0.018, 0.01]));
  for (let [s, i, c, l, A] of [[-0.02, 0.62, -0.13, 0.17, 3], [0.12, 0.6, -0.1, 0.12, 5], [-0.14, 0.58, -0.17, 0.12, 7], [0.26, 0.5, -0.1, 0.105, 9], [-0.24, 0.4, -0.12, 0.115, 11], [0.02, 0.74, -0.12, 0.1, 15]]) r.principal(Na(y(s, i, c), l, A, 0.72));
  for (let [s, i, c] of [[0.1, 0.53, -0.21], [-0.2, 0.34, -0.21], [-0.08, 0.6, -0.27], [0.27, 0.44, -0.18], [0, 0.55, 0.02]]) r.pano(pt(y(s, i, c), 0.027, 1));
} }, { op: "machado", rotulo: "Machado cravado", de: "metal", cor: "#a9b0b8", faz(a46) {
  let e = a46.sobre(y(a46.cx + 0.13, 2.1, -0.2), y(0, 0, -1), Ir).p, t = a46.em("Spine2"), o = e0(0.06, 0.3, -1), r = e0(0.66, 0.9, 0.2), n = o.clone().cross(r).normalize(), s = O(e, o, -0.03);
  t.principal(u0(O(s, o, 0.1), r, o, [[-0.17, -0.09], [-0.03, -0.1], [0.13, -0.09], [0.075, 0.01], [0.07, 0.13], [-0.07, 0.13], [-0.08, 0.01]], 0.042, 0.013));
  let i = O(s, o, 0.145);
  t.madeira(B0([O(i, r, -0.1), O(i, r, 0.12), O(O(i, r, 0.36), o, 0.03), O(O(i, r, 0.6), o, 0.02)], [0.024, 0.024, 0.021, 0.027], { liso: 2, n: 6 })), t.couro(B0([O(O(i, r, 0.42), o, 0.03), O(O(i, r, 0.55), o, 0.024)], 0.03, { n: 6 }));
  for (let [c, l] of [[-0.1, 0.03], [0.1, 0.02], [0.02, -0.07], [-0.03, 0.08]]) t.cristal(u0(O(O(e, r, c * 0.8), n, l * 0.8).add(y(0, 0, -8e-3)), e0(c, l, 0).cross(_0).normalize(), e0(c, l, 0), [[-0.01, -0.03], [0.01, -0.03], [0, 0.07]], 0.012, 2e-3));
} }, { op: "lenha", rotulo: "Feixe de lenha", de: "madeira", faz(a46) {
  let e = a46.m.costas, t = a46.em("Spine2"), o = e0(1, 0.22, 0), r = y(e.x, e.y - 0.08, e.z - 0.1), [n, s] = Xt(o);
  [[0, 0, 0.62], [0.115, 0.01, 0.56], [-0.115, 0, 0.6], [0.06, -0.1, 0.52], [-0.055, -0.1, 0.58], [0.06, 0.095, 0.5], [-0.06, 0.09, 0.54]].forEach(([i, c, l], A) => {
    let p = O(O(O(r, n, i), s, c), o, -l / 2 + (A % 3 - 1) * 0.03), u = 0.052 + A % 3 * 4e-3;
    t.principal(dd(p, o, l, u * 0.93, 7)), t.casca(b0(O(p, o, 0.012), o, [[u * 0.8, 0], [u * 1.04, 0], [u * 1.04, l - 0.024], [u * 0.8, l - 0.024]], 7));
  });
  for (let i of [-0.15, 0.15]) t.corda(Ta(Array.from({ length: 10 }, (c, l) => {
    let A = l / 10 * H0 * 2;
    return O(O(O(r, o, i), n, Math.cos(A) * 0.186), s, Math.sin(A) * 0.17);
  }), 0.015, { fecha: true, liso: 2 }));
  $0((i) => {
    let c = a46.sobre(y(a46.cx + i * 0.16, 2.1, 0.2), _0, Ir).p, l = a46.sobre(y(a46.cx + i * 0.17, 2.3, -0.03), j, /Spine2|Shoulder|Neck/).p;
    t.corda(Ta([O(r, o, i * 0.15).add(y(0, 0.15, 0.02)), l.clone().add(y(0, 0.014, 0)), O(c, _0, 0.014), a46.sobre(y(a46.cx + i * 0.26, 1.98, 0), y(i, 0, 0), Ir).p.add(y(i * 0.012, 0, 0)), O(r, o, i * 0.16).add(y(0, -0.14, 0.04))], 0.014));
  });
} }, { op: "asas", rotulo: "Asas de folha", de: "folha", faz(a46) {
  let e = a46.m.costas;
  a46.em("Spine2").casca(b0(y(e.x, e.y, e.z + 0.01), y(0, 0, -1), [[0, 0], [0.09, 0], [0.07, 0.05], [0, 0.06]], 7)), $0((t) => {
    let o = a46.em("Spine2", { em: y(e.x + t * 0.06, e.y + 0.02, e.z - 0.035), anima: (n, s, i) => {
      n.rotation.y = t * (0.42 - Math.min(1, i.vel / 6) * 0.42 + Math.sin(s * 1.8) * 0.06 - i.pesoAr * 0.35), n.rotation.z = t * (Math.sin(s * 1.8 + 0.6) * 0.03 + i.pesoAr * 0.16);
    } }), r = [y(), y(t * 0.16, 0.16, -0.05), y(t * 0.34, 0.36, -0.07), y(t * 0.5, 0.6, -0.05)];
    o.casca(B0(r, [0.034, 0.028, 0.02, 6e-3], { liso: 2 }));
    for (let [n, s, i] of [[0.98, 70, 0.3], [0.8, 32, 0.36], [0.62, 6, 0.38], [0.42, -20, 0.36], [0.2, -48, 0.3]]) {
      let c = n * 3, l = Math.min(2, Math.floor(c)), A = r[l].clone().lerp(r[l + 1], c - l), p = s * H0 / 180;
      o.principal(Ls(A, e0(t * Math.cos(p), Math.sin(p), -0.12), y(0, 0.1, -1), i, i * 0.27, 0.014));
    }
  });
} }, { op: "rodela", rotulo: "Escudo de tronco", de: "madeira", cores: { metal: gE }, faz(a46) {
  let e = a46.m.costas, t = a46.em("Spine2"), o = e0(0, 0.06, -1), r = y(e.x, e.y - 0.07, e.z + 4e-3), n = 0.3;
  t.principal(dd(r, o, 0.055, n, 14)), t.casca(b0(O(r, o, 4e-3), o, [[n * 0.97, 0], [n * 1.09, 4e-3], [n * 1.1, 0.044], [n * 0.99, 0.05]], 14)), t.metal(b0(O(r, o, 0.052), o, [[0, 0], [0.075, 0], [0.06, 0.022], [0.03, 0.036], [0, 0.038]], 8));
  let [s, i] = Xt(o);
  for (let c = 0; c < 5; c++) {
    let l = c * 1.257 + 0.5, A = s.clone().multiplyScalar(Math.cos(l)).addScaledVector(i, Math.sin(l));
    t.cristal(u0(O(O(r, o, 0.057), A, 0.2), o.clone().cross(A).normalize(), A, [[-8e-3, -0.1], [8e-3, -0.1], [0.013, 0.05], [0, 0.11], [-0.012, 0.04]], 8e-3, 2e-3));
  }
  $0((c) => {
    let l = a46.sobre(y(a46.cx + c * 0.16, 2.1, 0.2), _0, Ir).p, A = a46.sobre(y(a46.cx + c * 0.17, 2.3, -0.03), j, /Spine2|Shoulder|Neck/).p;
    t.couro(Ta([y(e.x + c * 0.17, e.y + 0.1, e.z), A.clone().add(y(0, 0.012, 0)), O(l, _0, 0.012), a46.sobre(y(a46.cx + c * 0.26, 1.98, 0), y(c, 0, 0), Ir).p.add(y(c * 0.01, 0, 0)), y(e.x + c * 0.18, e.y - 0.24, e.z + 0.02)], 0.018, { achata: 0.5 }));
  });
} }] };
