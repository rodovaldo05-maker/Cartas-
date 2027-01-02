var AM = { KeyJ: "soco", KeyK: "chute", KeyI: "forte", KeyL: "habilidade", KeyU: "agarrar", ShiftLeft: "esquiva", Space: "pulo", KeyE: "troca", KeyT: "provoca", KeyQ: "defesa" }, hT = { Numpad1: "soco", Numpad2: "chute", Numpad3: "forte", Numpad4: "agarrar", Numpad5: "habilidade", Numpad6: "defesa", Numpad0: "pulo", NumpadDecimal: "esquiva", Numpad7: "troca", Numpad9: "provoca" };
var Sn0 = { ArrowUp: [0, 1], ArrowDown: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
function vG(a46) {
  let e = { ...dT, ...a46.le("arena-personagem-controle") }, t = ["tela", null], o = (w) => document.querySelector(w), r = (w, C) => a46.dupla ? t[w] === C : w === 0, n = (w) => a46.dupla ? t.indexOf(w.fonte) : 0, s = (w) => c.lista.findIndex((C) => C.fonte === w) + 1, i = (w) => w === "tela" ? "Tela" : w === "teclado" ? "Teclado" : w === "setas" ? "Teclado num\xE9rico" : w ? `${c.lista.find((C) => C.fonte === w)?.nome || "Controle"}${c.lista.length > 1 ? " " + s(w) : ""}` : "Sem controle", c = bG({ mapa: e, aoLigar(w) {
    a46.usou(w), a46.dupla && A(w), a46.avisa(a46.dupla && n(w) >= 0 ? `Jogador ${n(w) + 1}: ${w.nome.toLowerCase()}` : w.nome + " ligado", 1.3), a46.aoMudar();
  }, aoDesligar(w) {
    let C = t.indexOf(w.fonte);
    a46.dupla && C >= 0 && (t[C] = null, l = C), a46.jogando() && (!a46.dupla || C >= 0) && a46.pausar(0), a46.avisa(a46.dupla && C >= 0 ? `Controle do jogador ${C + 1} desligou` : w.nome + " desligado", 1.8), a46.aoMudar();
  } }), l = -1;
  function A(w) {
    if (t.includes(w.fonte)) return;
    let C = l >= 0 && !t[l] ? l : t[1] ? t[0] ? /^pad/.test(t[1]) ? /^pad/.test(t[0]) ? -1 : 0 : 1 : 0 : 1;
    C >= 0 && (t[C] = w.fonte), l = -1;
  }
  let p = () => [...a46.temToque() ? ["tela"] : [], ...a46.temToque() ? [] : ["teclado", "setas"], ...c.lista.map((w) => w.fonte)];
  function u() {
    let w = c.lista.map((z) => z.fonte), C = a46.temToque() ? "tela" : "teclado";
    [t[0], t[1]] = w.length > 1 ? [w[0], w[1]] : [C, w[0] || (a46.temToque() ? null : "setas")], l = -1;
  }
  function d(w) {
    let C = p(), z = C.indexOf(t[w]), P = C[(z + 1) % C.length], F = 1 - w;
    P !== void 0 && (t[F] === P && (t[F] = t[w]), t[w] = P, a46.aoMudar());
  }
  let f = (...w) => w.some((C) => a46.tecla.has(C)) ? 1 : 0, x = (w) => c.lista.filter((C) => n(C) === w);
  function M(w) {
    let C = 0, z = 0;
    r(w, "tela") && (C += a46.dedo.x, z += a46.dedo.y), r(w, "teclado") && (C += f("KeyD") - f("KeyA"), z += f("KeyW") - f("KeyS")), (a46.dupla ? t[w] === "setas" : w === 0) && (C += f("ArrowRight") - f("ArrowLeft"), z += f("ArrowUp") - f("ArrowDown"));
    for (let F of x(w)) C += F.x, z += F.y;
    let P = Math.hypot(C, z);
    return P > 1 ? { x: C / P, y: z / P } : { x: C, y: z };
  }
  let R = (w, C) => r(w, "tela") && a46.dedo[C] || r(w, "teclado") && (a46.dedo["mouse_" + C] || Object.keys(AM).some((z) => AM[z] === C && a46.tecla.has(z))) || a46.dupla && t[w] === "setas" && Object.keys(hT).some((z) => hT[z] === C && a46.tecla.has(z)) || x(w).some((z) => z.preso(C));
  function _(w) {
    if (!a46.dupla) {
      let C = AM[w] || w === "ShiftRight" && "esquiva";
      return C ? [0, C] : null;
    }
    for (let [C, z] of [["teclado", AM], ["setas", hT]]) if (z[w] && t.includes(C)) return [t.indexOf(C), z[w]];
    return null;
  }
  let E = null, g = () => o("#ajustes").hidden ? [...document.querySelectorAll(".tela")].find((w) => w.offsetParent !== null || getComputedStyle(w).display !== "none") : o("#ajustes"), m = (w) => {
    let C = w.getBoundingClientRect();
    return { x: C.left + C.width / 2, y: C.top + C.height / 2, w: C.width, h: C.height };
  }, b = () => {
    let w = g();
    if (!w) return [];
    let C = [...w.querySelectorAll("button,input")];
    return w.id === "menu" && C.push(...document.querySelectorAll("#cantos button")), C.filter((z) => !z.disabled && z.tabIndex >= 0 && z.getClientRects().length);
  };
  function h(w) {
    w && (w.focus({ preventScroll: true }), w.scrollIntoView({ block: "nearest", inline: "nearest" }), E = m(w));
  }
  let v = (w, C) => w.map((z) => {
    let P = m(z);
    return [Math.hypot(P.x - C.x, P.y - C.y), z];
  }).sort((z, P) => z[0] - P[0])[0]?.[1], S = () => {
    let w = b(), C = document.activeElement;
    return w.includes(C) ? C : E && E.tela === g()?.id ? v(w, E) : null;
  };
  function L(w, C) {
    let z = b(), P = S();
    if (!P) {
      h(z.find((B) => B.classList.contains("forte")) || z[0]), E && (E.tela = g()?.id);
      return;
    }
    if (P.type === "range" && w) {
      P.value = +P.value + w * 10, P.dispatchEvent(new Event("input")), P.dispatchEvent(new Event("change"));
      return;
    }
    let F = m(P), U = null, I = 1 / 0;
    for (let B of z) {
      if (B === P) continue;
      let V = m(B), G = V.x - F.x, H = F.y - V.y, N = G * w + H * C, k = Math.max(0, Math.abs(w ? G : H) - (w ? F.w + V.w : F.h + V.h) / 2), K = Math.max(0, Math.abs(w ? H : G) - (w ? F.h + V.h : F.w + V.w) / 2 + 4);
      if (N < 6) continue;
      let W = k + K * 2.4 + Math.abs(w ? H : G) * 0.15 + N * 0.05;
      W < I && (I = W, U = B);
    }
    h(U || P), E && (E.tela = g()?.id);
  }
  let T = () => {
    let w = S();
    if (!w) {
      L(0, -1);
      return;
    }
    document.activeElement !== w && w.focus({ preventScroll: true });
    let C = m(w);
    w.click(), E = { ...C, tela: g()?.id };
  };
  function q() {
    if (!o("#ajustes").hidden) return o("#aj-fecha").click();
    if (a46.estado === "pausa") return a46.continuar();
    if (a46.estado === "visual") return o("#pronto").click();
    g()?.querySelector(".volta")?.click(), a46.estado === "resultado" && a46.menu();
  }
  function D(w, C) {
    let z = Math.abs(w.x) > 0.55 && Math.abs(w.x) >= Math.abs(w.y) ? Math.sign(w.x) : 0, P = !z && Math.abs(w.y) > 0.55 ? Math.sign(w.y) : 0, F = z + "," + P;
    return !z && !P ? (w.rumo = "", null) : w.rumo !== F ? (w.rumo = F, w.tRumo = 0.36, [z, P]) : (w.tRumo -= C) <= 0 ? (w.tRumo = 0.13, [z, P]) : null;
  }
  return { fontes: t, mapa: e, controles: c, nomeDa: i, arruma: u, troca: d, crua: M, preso: R, daTecla: _, anda: L, sinal: (w) => (c.lista[0] || { sinal: (C) => ["\u2715", "\u25CB", "\u25A1", "\u25B3", "L1", "R1", "L2", "R2", "Share", "Options", "L3", "R3"][C] || "B" + C }).sinal(e[w]), deToque: () => a46.dupla ? t.indexOf("tela") : 0, doRato: () => a46.dupla ? t.indexOf("teclado") : 0, setas: Sn0, remapeia(w, C) {
    let z = Object.keys(e).find((P) => e[P] === C);
    z && (e[z] = e[w]), e[w] = C, a46.grava("arena-personagem-controle", e);
  }, padrao() {
    Object.assign(e, dT), a46.grava("arena-personagem-controle", e);
  }, vibra(w, C, z, P) {
    if (a46.vibrar) for (let F of x(w)) c.vibra(F, C, z, P);
  }, passo(w) {
    c.passo();
    for (let C of c.lista) {
      (C.novos.length || Math.hypot(C.x, C.y) > 0.5) && a46.usou(C);
      let z = n(C), P = C.novos;
      if (a46.jogando()) {
        if (z < 0) continue;
        for (let U in e) P.includes(e[U]) && (U === "pausa" ? a46.pausar(z) : a46.comanda(z, U));
        continue;
      }
      if (a46.pula(P.some((U) => U < 4 || U === e.pausa)) || !g()) continue;
      let F = D(C, w);
      a46.estado === "vs" && a46.dupla && o("#ajustes").hidden && a46.escolhe(C, F, P) || (F && L(...F), P.includes(0) && T(), P.includes(1) && q(), P.includes(e.pausa) && a46.estado === "pausa" && o("#ajustes").hidden && a46.continuar());
    }
    E?.tela && document.activeElement === document.body && document.body.classList.contains("no-controle") && g()?.id === E.tela && S()?.focus({ preventScroll: true });
  } };
}
function xG(a46, e, t) {
  let o = new Uint16Array(1846).fill(1024), r = t.length, n = 768, s = 780, i = 792, c = 804, l = 816, A = 828, p = 840, u = 1096, d = 1211, f = 1227, x = 1501, M = -1 >>> 0, R = 0, _ = 0, E = 0, g = 1, m = 1, b = 1, h = 1;
  e++;
  for (let q = 0; q < 4; q++) R = (R << 8 | a46[e++]) >>> 0;
  let v = (q) => {
    let D = o[q], w = (M >>> 11) * D, C;
    return R < w ? (M = w, o[q] = D + (2048 - D >> 5), C = 0) : (M -= w, R -= w, o[q] = D - (D >> 5), C = 1), M < 16777216 && (M = M << 8 >>> 0, R = (R << 8 | a46[e++]) >>> 0), C;
  }, S = (q, D) => {
    let w = 1;
    for (let C = 0; C < D; C++) w = w << 1 | v(q + w);
    return w - (1 << D);
  }, L = (q, D) => {
    let w = 1, C = 0;
    for (let z = 0; z < D; z++) {
      let P = v(q + w);
      w = w << 1 | P, C |= P << z;
    }
    return C;
  }, T = (q) => v(q) ? v(q + 1) ? 16 + S(q + 18, 8) : 8 + S(q + 10, 3) : S(q + 2, 3);
  for (; _ < r; ) {
    if (!v(n + E)) {
      let D = 1;
      if (E >= 7) {
        let w = t[_ - g], C = true;
        for (; D < 256 && C; ) {
          let z = w >> 7 & 1;
          w <<= 1;
          let P = v((1 + z << 8) + D);
          D = D << 1 | P, C = z === P;
        }
      }
      for (; D < 256; ) D = D << 1 | v(D);
      t[_++] = D, E = E < 4 ? 0 : E < 10 ? E - 3 : E - 6;
      continue;
    }
    let q;
    if (v(s + E)) {
      if (v(i + E)) {
        let D;
        v(c + E) ? (v(l + E) ? (D = h, h = b) : D = b, b = m) : D = m, m = g, g = D;
      } else if (!v(A + E)) {
        E = E < 7 ? 9 : 11, t[_] = t[_ - g], _++;
        continue;
      }
      q = T(x) + 2, E = E < 7 ? 8 : 11;
    } else {
      h = b, b = m, m = g, q = T(f) + 2, E = E < 7 ? 7 : 10;
      let D = S(p + (Math.min(q - 2, 3) << 6), 6), w = D;
      if (D > 3) {
        let C = (D >> 1) - 1;
        if (w = (2 | D & 1) << C, D < 14) w += L(u + w - D, C);
        else {
          let z = 0;
          for (let P = C - 4; P; P--) {
            M >>>= 1;
            let F = 0;
            R >= M && (R -= M, F = 1), M < 16777216 && (M = M << 8 >>> 0, R = (R << 8 | a46[e++]) >>> 0), z = z << 1 | F;
          }
          w = w + z * 16 + L(d, 4);
        }
      }
      g = w + 1;
    }
    if (g > _) throw new Error("modelo corrompido");
    for (let D = _ - g, w = Math.min(r, _ + q); _ < w; ) t[_++] = t[D++];
  }
  return t;
}
