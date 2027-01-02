var VG = "personagem-arauto";
var UG = "personagem-espantalho";
var HG = "personagem-gato";
var GG = "personagem-cronos";
var WG = "personagem-laminar";
var NG = "personagem-lobisomem";
var jG = "personagem-chamas";
var kG = "personagem-trovao";
var $n0 = "http://www.w3.org/2000/svg", Xn = (a46, e = {}, ...t) => {
  let o = document.createElementNS($n0, a46);
  for (let r in e) o.setAttribute(r, e[r]);
  return o.append(...t), o;
}, Yn0 = (a46, e, t) => Math.min(t, Math.max(e, a46));
function mT(a46, e) {
  let t = document.getElementById(a46), o = t.parentNode, r = o.ownerSVGElement, { x: n, y: s, w: i, h: c, tomba: l, s: A, espelho: p } = e, u = "tt" + a46, d = c * 0.62;
  r.querySelector("defs").append(Xn("pattern", { id: u + "h", width: d, height: d, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" }, Xn("path", { d: `M0 0H${d}V${d}H0Z`, fill: "#14152e" }), Xn("path", { d: `M0 0H${d * 0.42}V${d}H0Z`, fill: "#ffc65a" })), Xn("pattern", { id: u + "e", x: 0, y: s, width: c * 0.94, height: c, patternUnits: "userSpaceOnUse" }, ...[["#0c0c1c", 0.26], ["#c6cfdb", 0.13]].map(([m, b]) => Xn("g", { fill: "none", stroke: m, "stroke-width": c * b }, Xn("rect", { x: c * 0.05, y: c * 0.34, width: c * 0.56, height: c * 0.32, rx: c * 0.16 }), Xn("path", { d: `M${c * 0.52} ${c * 0.5}H${c * 1.06}M${-c * 0.06} ${c * 0.5}H${c * 0.12}` })))));
  let f = Xn("path", { fill: `url(#${u}h)` }), x = Xn("path", { fill: `url(#${u}e)` }), M = Xn("path", { fill: "none", stroke: "#c6cfdb", "stroke-width": c * 0.09 }), R = Xn("g", { class: "teto" }, f, x, M);
  o.insertBefore(R, o.querySelector(".luz"));
  let _ = Xn("g", { class: "cadeado" }, Xn("g", {}, Xn("path", { d: "M-6 -2V-8A6 6 0 0 1 6 -8V-2", fill: "none", stroke: "#0c0c1c", "stroke-width": 6.4 }), Xn("path", { d: "M-6 -2V-8A6 6 0 0 1 6 -8V-2", fill: "none", stroke: "#c6cfdb", "stroke-width": 3.2 }), Xn("path", { d: "M-10 -3H10V9L6 13H-6L-10 9Z", fill: "#ffc65a", stroke: "#0c0c1c", "stroke-width": 1.8 }), Xn("path", { d: "M-10 -3H10V0H-10Z", fill: "#fff0bf" }), Xn("path", { d: "M0 2.4A2.3 2.3 0 0 1 1.2 6.4L1.9 10H-1.9L-1.2 6.4A2.3 2.3 0 0 1 0 2.4Z", fill: "#14152e" })));
  r.append(_), r.classList.add("comteto");
  let E = -1, g = false;
  return { poe(m, b, h) {
    if (Math.abs(m - E) > 4e-4) {
      E = m;
      let v = n + i * (1 - m), S = n + i + l, L = m < 4e-3, T = `M${v - l / 2} ${s}H${S}V${s + c}H${v + l / 2}Z`;
      R.style.display = _.style.display = L ? "none" : "", f.setAttribute("d", T), x.setAttribute("d", T), M.setAttribute("d", `M${v - l / 2} ${s}L${v + l / 2} ${s + c}`), _.setAttribute("transform", `translate(${Yn0(n + i * (1 - b), n + 11 * A, n + i - 6 * A)} ${s + c / 2 - A}) scale(${A})`), r.classList.toggle("trancada", !L);
    }
    g !== h && (g = h, r.classList.toggle("nega", h));
  }, bate(m) {
    _.classList.remove("bate"), R.classList.remove("parte"), _.classList.remove("parte"), _.getBoundingClientRect(), m && (_.classList.add(m), m === "parte" && R.classList.add("parte"));
  } };
}
function XG() {
  let a46 = { x: 130, y: 40, w: 501, h: 30, tomba: 28, s: 1.75 }, e = [[mT("hp0", a46)], [mT("hp1b", { ...a46, espelho: true }), mT("hp1", { x: 0, y: 4, w: 214, h: 10, tomba: 8, s: 1.35 })]], t = [0, 1].map(() => ({ k: 0, alvo: 0, parte: 0 }));
  return { passo(o, r, n) {
    let s = t[o], i = r.selado / r.nat.vida;
    if (s.parte > 0) {
      if (s.parte -= n, s.parte <= 0) {
        s.k = s.alvo = 0;
        for (let c of e[o]) c.bate("");
      }
    } else {
      if (i > s.alvo + 1e-3) for (let c of e[o]) c.bate("bate");
      i < s.alvo - 1e-3 && (s.k = i), s.alvo = i, s.k += (i - s.k) * (1 - Math.exp(-9 * n)), Math.abs(i - s.k) < 5e-4 && (s.k = i);
    }
    for (let c of e[o]) c.poe(s.k, s.alvo, r.tNegado > 0);
  }, parte(o) {
    if (!(t[o].k < 4e-3)) {
      t[o].parte = 0.6;
      for (let r of e[o]) r.bate("parte");
    }
  } };
}
var $G = "personagem-sombra";
var ta = (a46) => document.querySelector(a46), $n = document.body, Fs = RG();
Fs.abre();
await Fs.passo("Abrindo os port\xF5es\u2026", 0.03);
var P4 = (a46) => {
  try {
    return JSON.parse(localStorage.getItem(a46) || "{}") || {};
  } catch {
    return {};
  }
}, CA = (a46, e) => {
  try {
    localStorage.setItem(a46, JSON.stringify(e));
  } catch {
  }
}, $a = { volume: 0.8, musica: 0.6, mudo: false, tremor: true, vibra: true, lento: false, entrada: true, final: true, botoes: "m", canhoto: false, leve: false, hora: "poente", nivel: "guerreiro", visao: "padrao", visao2: "panoramica", ...P4("arena-personagem-opcoes") };
!$a.volume && !("mudo" in P4("arena-personagem-opcoes")) && ($a.mudo = true, $a.volume = 0.8);
