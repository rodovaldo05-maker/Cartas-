var jo = { vitorias: 0, derrotas: 0, combo: 0, torre: {}, provas: {}, relogio: {}, ...P4("arena-personagem-recordes") };
for (let a46 in jo.torre) jo.torre[a46] >= (jo.andares || 6) && (jo.torre[a46] = n2.length);
jo.andares = n2.length;
if (!jo.escala) {
  for (let a46 in jo.relogio) jo.relogio[a46] = Math.round(jo.relogio[a46] * 40);
  jo.escala = 1;
}
var uo = new V3({ canvas: ta("#jogo"), antialias: true, powerPreference: "high-performance" });
uo.localClippingEnabled = true;
uo.debug.checkShaderErrors = !!navigator.webdriver;
uo.shadowMap.enabled = true;
uo.shadowMap.type = tp;
var si = new $u(), Br = new ar(50, 1, 0.1, 400), Um = new ar(50, 1, 0.1, 400), yu = OI(si), stageWorld=si.children.filter(o=>!o.isLight), er = mI(si, Br, uo);
er.som = vn;
er.clima = yu.clima;
function dW() {
  let a46 = innerWidth, e = innerHeight;
  !a46 || !e || (uo.setPixelRatio(Math.min(devicePixelRatio, $a.leve ? 1 : 1.75)), uo.setSize(a46, e, false), Br.aspect = a46 / e, Br.updateProjectionMatrix());
}
addEventListener("resize", dW);
var bn, uM, W8, c1, xM;
function ET() {
  if (bn) {
    bn.state !== "running" && !document.hidden && bn.resume().catch(() => {
    });
    return;
  }
  try {
    bn = new (window.AudioContext || window.webkitAudioContext)(), W8 = bn.createGain(), uM = bn.createGain(), c1 = AG(bn, W8), uM.connect(W8), xM = lT(bn, uM);
    let a46 = bn.createDynamicsCompressor(), e = bn.createGain();
    Object.entries({ threshold: -4, knee: 4, ratio: 20, attack: 2e-3, release: 0.14 }).forEach(([t, o]) => {
      a46[t].value = o;
    }), e.gain.value = 0.76, W8.connect(a46).connect(e).connect(bn.destination), hW();
  } catch {
    bn = null;
  }
}
function hW() {
  bn && (W8.gain.value = $a.mudo ? 0 : 1, uM.gain.value = $a.volume, c1.volume($a.musica), c1.eco(!$a.leve), xM.leve($a.leve));
}
for (let a46 of ["pointerdown", "keydown"]) addEventListener(a46, ET, { capture: true });
var YG = "";
function Qn0() {
  if (!bn || bn.state !== "running") return;
  if ($a.mudo || !$a.musica) {
    c1.quer && c1.para();
    return;
  }
  let a46 = /entrada|contagem|intro|luta|fim|finaliza|pausa/.test(nt), e = Math.min(_e.hp / _e.nat.vida, Oe.hp / Oe.nat.vida), t = w4 > 1 && _e.pts === w4 - 1 && Oe.pts === w4 - 1;
  c1.toca(a46 ? (Yn ? _e : Oe).id : "menu"), c1.nivelar(!a46 || Yn && !ni ? 1 : /entrada|contagem/.test(nt) ? 0 : Yn ? 2 : 1 + (e < 0.35) + t);
  let o = nt === "pausa" ? "420 0.5" : xc && xc.t < xc.dura + 0.5 ? "380 0.45" : a46 && (_e.golpe?.aura || Oe.golpe?.aura) ? "1100 0.6" : "16000 1";
  o !== YG && (YG = o, c1.abafa(...o.split(" ").map(Number), xc ? 0.05 : 0.18)), c1.agenda(bn.currentTime + 0.4);
}
var Zn0 = de(), Jn0 = (a46) => {
  if ($8()) return innerWidth > innerHeight ? a46 === _e ? -0.35 : 0.35 : 0;
  let e = Zn0.copy(a46.p).setY(1.2).project(Br);
  return Math.abs(e.z) > 1 ? 0 : Math.max(-0.55, Math.min(0.55, e.x * 0.55));
};
function vn(a46, e, t) {
  bn && !$a.mudo && $a.volume && xM.toca(a46, { ...t, id: e?.nat?.voz || e?.id, onde: e ? Jn0(e) : 0 });
}
var mM = (a46) => JSON.parse(JSON.stringify(a46)), KG = "arena-personagem-visual-2", fW = (a46) => a46 === "original" ? KG : KG + "-" + a46, zA = Object.fromEntries(Object.entries(ea).map(([a46, e]) => [a46, { ...mM(Object.values(e.conjuntos)[0]), ...P4(fW(a46)) }])), Io = { eu: "original", rival: "original", ...P4("arena-personagem-escolha") };
for (let a46 in Io) ea[Io[a46]] || (Io[a46] = "original");
var TT = () => {
  CA(fW(Io.eu), zA[Io.eu]), CA("arena-personagem-escolha", Io);
}, X8 = { aprendiz: { nome: "Aprendiz", dano: 0.45, reage: 0.4, ritmo: 1.6, inteiro: 0.3, impeto: 0, esperto: 0.1 }, guerreiro: { nome: "Guerreiro", dano: 0.7, reage: 1, ritmo: 0.9, inteiro: 0.6, impeto: 0.5, esperto: 0.6 }, mestre: { nome: "Mestre", dano: 0.95, reage: 1.55, ritmo: 0.68, inteiro: 0.85, impeto: 1, esperto: 1 } };
X8[$a.nivel] || ($a.nivel = "guerreiro");
var qT = matchMedia("(pointer: coarse)").matches;
$n.classList.toggle("toque", qT);
var MM = /* @__PURE__ */ new Set(), Hm = { x: 0, y: 0 }, gM = false, bM = false, RM = false, SM = false, x2 = () => nt === "luta" && !qo, yr = false, Mc = () => $a[yr ? "visao2" : "visao"], Ru = () => Mc() === "lateral" && /luta|intro|contagem|fim|pausa/.test(nt) && !qo, $8 = () => yr && Mc() === "padrao" && /luta|intro|contagem|pausa/.test(nt), wT = (a46) => a46 ? Oe : _e;
function M2(a46, e) {
  let t = wT(a46);
  if (e === "defesa") {
    t.codigo?.toque();
    return;
  }
  e === "pulo" && !Ru() || (e === "provoca" ? t.provocar() : t.pede(e, e === "esquiva" ? vW(a46) : void 0));
}
var mW = Object.fromEntries(["soco", "chute", "forte", "habilidade", "agarrar", "pulo", "troca", "provoca", "esquiva"].map((a46) => [a46, () => M2(Math.max(0, sr.deToque()), a46)])), sr = vG({ le: P4, grava: CA, tecla: MM, jogando: x2, comanda: M2, continuar: () => IT(), pausar: (a46) => TM(a46), avisa: (...a46) => PA(...a46), temToque: () => $n.classList.contains("toque") || qT, get estado() {
  return nt;
}, get dupla() {
  return yr;
}, get vibrar() {
  return $a.vibra;
}, dedo: { get x() {
  return Hm.x;
}, get y() {
  return Hm.y;
}, get defesa() {
  return gM;
}, get forte() {
  return bM;
}, get mouse_defesa() {
  return RM;
}, get mouse_forte() {
  return SM;
} }, usou(a46) {
  qo && nt === "luta" && a46.novos.length && Wm(), !$n.classList.contains("no-controle") && !(yr && sr.deToque() >= 0) && $n.classList.add("no-controle");
}, pula(a46) {
  return /entrada|finaliza/.test(nt) ? (a46 && (nt === "entrada" ? zT : PT)(), true) : /contagem|intro|fim/.test(nt);
}, aoMudar() {
  ii(nt), ci?.controles(), OA();
}, escolhe: (...a46) => ci.escolhe(...a46), menu: () => rl() }), gW = (a46, e) => {
  let t = ta(`#botoes [data-a=${a46}]`);
  t && t.classList.toggle("on", e);
};
addEventListener("keydown", (a46) => {
  if (a46.target.matches?.("input") || !ta("#ajustes").hidden) return;
  if (qo && nt === "luta" && Wm(), x2() && /Arrow|Space/.test(a46.code) && a46.preventDefault(), /entrada|finaliza/.test(nt)) return a46.repeat || (nt === "entrada" ? zT : PT)(), a46.code === "Tab" ? 0 : a46.preventDefault();
  if (!x2() && sr.setas[a46.code] && a46.target.type !== "range" && !/contagem|intro|fim/.test(nt)) {
    a46.preventDefault(), sr.anda(...sr.setas[a46.code]);
    return;
  }
  if (a46.repeat) return;
  if (MM.add(a46.code), a46.code === "Escape" || a46.code === "KeyP") return nt === "luta" ? TM() : nt === "pausa" ? IT() : /vs|torre|resultado/.test(nt) ? rl() : nt === "visual" && ta("#pronto").click();
  let e = sr.daTecla(a46.code);
  e && e[0] === sr.deToque() && gW(e[1], true), e && x2() && (a46.preventDefault(), M2(...e));
});
window.__voltar = () => {
  if (!ta("#ajustes").hidden) return ta("#aj-fecha").click(), true;
  if (nt === "menu") return false;
  for (let a46 of ["keydown", "keyup"]) dispatchEvent(new KeyboardEvent(a46, { code: "Escape" }));
  return true;
};
var bW = () => {
  MM.clear(), gM = bM = RM = SM = false, document.querySelectorAll("#botoes .on").forEach((a46) => a46.classList.remove("on"));
};
addEventListener("keyup", (a46) => {
  MM.delete(a46.code);
  let e = sr.daTecla(a46.code);
  e && gW(e[1], false);
});
addEventListener("blur", bW);
function vW(a46 = 0) {
  let { x: e, y: t } = sr.crua(a46);
  if (Ru()) return de(0, 0, Math.abs(e) > 0.2 ? e : 0);
  let o = Mc() === "padrao" ? v2[$8() ? a46 : 0].giro : Su.yaw, r = Math.sin(o), n = Math.cos(o);
  return de(r * t - n * e, 0, n * t + r * e);
}
var gT = [false, false], bT = [false, false];
function QG(a46, e) {
  let { x: t, y: o } = sr.crua(e), r = Ru();
  if(a46.buf)a46.buf.alt=r?o:0;a46.mov.copy(vW(e)), a46.segura = !!sr.preso(e, "forte"), a46.defende = (!a46.ocupado || a46.corta("defesa")) && a46.noChao && (!!sr.preso(e, "defesa") || r && o < -0.62 && Math.abs(t) < 0.7), r && o > 0.62 ? gT[e] || (gT[e] = true, M2(e, "pulo")) : o < 0.4 && (gT[e] = false), r && o < -0.62 ? bT[e] || (bT[e] = true, M2(e, "defesa")) : o > -0.4 && (bT[e] = false);
}
ta("#entrada").addEventListener("pointerdown", () => (nt === "finaliza" ? PT : zT)());
var j8 = ta("#jogo"), b2 = null, xW = ta("#stick"), MW = ta("#stick i"), C4 = null, RW = (a46) => {
  let e = xW.getBoundingClientRect(), t = e.width * 0.36, o = a46.clientX - C4.x, r = a46.clientY - C4.y, n = Math.hypot(o, r) || 1, s = Math.min(1, t / n);
  o *= s, r *= s, MW.style.transform = `translate(${o}px,${r}px)`;
  let i = Math.hypot(o, r) / t;
  Hm.x = i < 0.12 ? 0 : o / t, Hm.y = i < 0.12 ? 0 : -r / t;
};
j8.addEventListener("pointerdown", (a46) => {
  if (a46.pointerType === "mouse") {
    if (x2()) {
      let t = sr.doRato();
      if (t < 0) return;
      a46.button === 0 && M2(t, "soco"), a46.button === 1 && (a46.preventDefault(), SM = true, M2(t, "forte")), a46.button === 2 && (RM = true, M2(t, "defesa"));
      return;
    }
  } else qT || $n.classList.add("toque");
  if ($n.classList.remove("no-controle"), sr.deToque() < 0) return;
  let e = xW.getBoundingClientRect();
  if (x2() && a46.pointerType !== "mouse" && !C4 && ($a.canhoto ? a46.clientX > innerWidth * 0.55 : a46.clientX < innerWidth * 0.45) && a46.clientY > innerHeight * 0.35) {
    let t = e.left + e.width / 2, o = e.top + e.height / 2, r = Math.hypot(a46.clientX - t, a46.clientY - o) < e.width * 0.75;
    C4 = { id: a46.pointerId, x: r ? t : a46.clientX, y: r ? o : a46.clientY }, RW(a46);
  } else b2 = { id: a46.pointerId, x: a46.clientX, x0: a46.clientX, y0: a46.clientY, t: a46.timeStamp };
  try {
    j8.setPointerCapture(a46.pointerId);
  } catch {
  }
});
j8.addEventListener("pointermove", (a46) => {
  if (C4?.id === a46.pointerId) RW(a46);
  else if (b2?.id === a46.pointerId) {
    if (nt in l1 && nt !== "vs") {
      let e = (a46.clientX - b2.x) * 0.01;
      hs.roda += e, hs.vroda = e * 40, hs.alvo = null;
    }
    b2.x = a46.clientX;
  }
});
var SW = (a46) => {
  a46.button === 2 && (RM = false), a46.button === 1 && (SM = false), C4?.id === a46.pointerId && (C4 = null, Hm.x = Hm.y = 0, MW.style.transform = ""), b2?.id === a46.pointerId && (nt in l1 && a46.type === "pointerup" && Math.hypot(a46.clientX - b2.x0, a46.clientY - b2.y0) < 9 && a46.timeStamp - b2.t < 450 && bs0(a46.clientX, a46.clientY), b2 = null);
};
j8.addEventListener("pointerup", SW);
j8.addEventListener("pointercancel", SW);
addEventListener("contextmenu", (a46) => a46.preventDefault());
document.querySelectorAll("#botoes button").forEach((a46) => {
  let e = a46.dataset.a;
  a46.addEventListener("pointerdown", (t) => {
    t.preventDefault();
    try {
      a46.setPointerCapture(t.pointerId);
    } catch {
    }
    if(e==="habilidade"){
  let vf=wT(Math.max(0,sr.deToque()))?.buf;
  if(x2()&&vf?.time&&!vf.fly){vf.aim=true;a46.vf=vf;a46.classList.add("on");return}
  }
  a46.classList.add("on"), e === "defesa" ? (gM = true, x2() && M2(Math.max(0, sr.deToque()), "defesa")) : x2() && (e === "forte" && (bM = true), mW[e]());
  });
  for (let t of ["pointerup", "pointercancel"]) a46.addEventListener(t, () => {
    if(a46.vf){const b=a46.vf;a46.vf=null;if(b.aim&&t==="pointerup"&&x2()&&b.time&&!b.fly)b.warp();b.aim=false}
    a46.classList.remove("on"), e === "defesa" && (gM = false), e === "forte" && (bM = false);
  });
});
var Ae = { nivel: X8.guerreiro, t: 0, faz: "chega", lado: 1, plano: "", cadeia: 0, medo: 0, hp: 1, visto: 0, guardou: 0, avanca: false, ultimo: "" }, yW = { S: "soco", C: "chute", F: "forte" }, dM = (a46) => a46.nat.kit || a46.id, es0 = {}, ts0 = (a46) => es0[a46] ??= Object.keys(Ea[a46]).filter((e) => /^[SCF]+$/.test(e) && !["S", "C", "F"].some((t) => Ea[a46][e + t])).map((e) => ({ v: e, fim: Ea[a46][e], dano: vf(a46, e) }));
function as0({ v: a46, fim: e, dano: t }, o, r) {
  let n = 1, s = Math.hypot(o.p.x + r.x * 3.4, o.p.z + r.z * 3.4) > (Fa.raio || Jo);
  return (o.defende || o.tBloq > 0 || Ae.guardou > 0.4) && (n *= e.quebra ? 6 : a46.length < 3 ? 1.3 : 0.6), s && (n *= e.parede ? 5 : e.empurra >= 7 ? 2.4 : 1), o.voa && (n *= a46[0] === "S" ? 3 : 0.4), o.tonto > 0 && (n *= a46[0] === "F" ? 3 : t / 1200), o.hp < t * 0.75 && (n *= 2.2), a46 === Ae.ultimo && (n *= 0.2), 1 + (n - 1) * Ae.nivel.esperto;
}
function CT(a46, e, t, o = "") {
  let r = ts0(a46).filter((i) => i.v.startsWith(o) && i.v.length > o.length), n = r.map((i) => as0(i, e, t)), s = Math.random() * n.reduce((i, c) => i + c, 0);
  return r[n.findIndex((i) => (s -= i) <= 0)] || r[0];
}
function ZG(a46, e = _e, t = de(0, 0, 1)) {
  let { v: o } = CT(a46, e, t);
  return Ae.ultimo = o, Ae.carrega = o[0] === "F" && (e.tonto > 0.5 || e.defende || Math.random() < 0.25), Math.random() < Ae.nivel.inteiro ? o : o.slice(0, 1 + Math.floor(Math.random() * o.length));
}
var LW = { bufo:[.98,.88,1],byakuro:[.96,.72,1.02],kaelen: [0.9, 0.7, 1.05], vael: [0.9, 0.95, 0.95], almas: [1.05, 0.7, 1.05], eclipse: [1.2, 0.7, 0.92], original: [0.85, 0.6, 1.15], espantalho: [0.95, 0.7, 0.98], bruto: [1.7, 0.3, 0.72], behemoth: [1.6, 0.4, 0.74], septico: [1, 0.45, 1], peste: [1.15, 0.7, 0.96], vanguarda: [0.75, 0.95, 1.12], imperial: [0.8, 0.85, 1.08], automato: [0.85, 0.5, 1.08], cronos: [1.35, 0.75, 0.86], laminar: [1, 0.6, 1], lord: [0.9, 0.7, 1.1], lobisomem: [1.05, 0.5, 1], anubis: [1.1, 0.85, 1], trovao: [0.9, 0.6, 1], arauto: [0.8, 0.9, 1.1], sombra: [0.95, 0.6, 1.05], chamas: [1, 0.5, 1] };
function os0(a46, e, t, o, r, { livre: n, ameaca: s }) {
  Ae.arma = (Ae.arma ?? 1.5) - r;
  let i = Ae.nivel, c = a46.postura;
  if (Ae.faz === "bate" && Ae.passo > 0 && Ae.passo < Ae.plano.length && a46.ligou && a46.via.length === Ae.passo && a46.via !== Ae.mudouEm) {
    if (a46.b.tAcao < a46.golpe?.acerto?.[1]) return;
    if (Ae.mudouEm = a46.via, Math.random() < 0.18 + 0.4 * i.esperto) {
      let A = e.defende || e.tonto > 0 ? 2 : (c + 1 + (Math.random() < 0.35 ? 1 : 0)) % 3;
      if (A !== c && a46.trocar(A)) {
        let p = CT(dM(a46), e, o, a46.via);
        p && (Ae.plano = p.v), Ae.arma = 1.6;
      }
    }
    return;
  }
  if ((!a46.via || Ae.passo === 0) && (Ae.mudouEm = ""), a46.tAparo > 0 && Math.random() < i.esperto * 0.25) {
    a46.trocar(2);
    return;
  }
  if (!n || s || Ae.arma > 0) return;
  let l = Ae.medo > 0.45 ? 1 : e.defende || Ae.guardou > 0.4 ? 2 : t > 4.4 ? 0 : t > 2.7 ? Math.random() < 0.6 ? 2 : 1 : Math.floor(Math.random() * 3);
  Ae.arma = (1.4 + Math.random() * 1.8) * i.ritmo, l !== c && Math.random() < 0.35 + 0.5 * i.esperto ? a46.trocar(l) : c === 0 && t > 3.2 && t < 6 && Math.random() < 0.3 + 0.35 * i.impeto && (a46.bater("forte"), Ae.t = 0.5);
}
function JG(a46) {
  let e = Oe, t = _e, o = Ae.nivel, [r, n] = LW[e.id];
  if (e.foco = true, e.mov.set(0, 0, 0), e.morto || t.morto || nt !== "luta") {
    e.defende = false;
    return;
  }
  if(t.buf?.isca&&t.buf.atraiIA(e,a46,o))return;
  let s = t.p.clone().sub(e.p).setY(0), i = s.length();
  if(e.buf?.fly){e.defende=false;e.mov.copy(s).normalize();if(e.buf.flight<1.17||i<.55){if(i<2.6)e.habilidade();else e.trocar()}return}
  if(e.buf?.time&&i<2.6&&e.buf.can()&&Math.random()<.66*a46){if(!e.buf.swap())e.habilidade()}
  s.normalize(), Ae.t -= a46, t.acao === "tombo" && (Ae.caiu = true), t.acao === "tombo" && i < 3.6 && /^gesto/.test(e.acao || "") && e.b.soltar();
  let c = (e.nat.haste || 0) * 0.85, l = ai.test(t.acao || "") && t.b.tAcao > 0.06 && i < 3 + e.folga + (t.nat.haste || 0) * 0.9;
  e.hp < Ae.hp && (Ae.medo = Math.min(1, Ae.medo + (Ae.hp - e.hp) / e.nat.vida * 2.8)), Ae.hp = e.hp, Ae.medo *= Math.exp(-0.16 * a46), Ae.guardou += ((t.defende ? 1 : 0) - Ae.guardou) * Ga(1.2, a46), t.b.tAcao < Ae.visto && (Ae.viu = false), Ae.visto = t.b.tAcao, e.medo > 0 ? Ae.temeu || (Ae.temeu = true, Ae.medo = 1, Ae.faz = "recua", Ae.t = 2.6 - 0.8 * o.reage, Ae.avanca = Ae.pula = false, Ae.plano = "") : Ae.temeu = false;
  let A = o.reage * (1 + Ae.medo), p = !e.ocupado, u = i < 2.7 + e.folga + c;
  if (p && !Ae.livre && u) {
    let f = Math.random(), x = Math.min(0.75, A * 0.3);
    f < x * 0.5 ? e.esquivar(Ae.lado > 0 ? de(-s.z, 0, s.x) : s.clone().negate()) : f < x ? (Ae.faz = "defende", Ae.t = 0.55) : Ae.t = Math.min(Ae.t, 0.12 * o.ritmo);
  }
  if (Ae.livre = p, e.tBloq > 0 ? Ae.barrou = true : Ae.barrou && (Ae.barrou = false, u && p && Math.random() < n * o.reage && (Ae.faz = "bate", Ae.plano = ZG(dM(e), t, s), Ae.passo = 0, Ae.t = 1.2)), l && !e.ocupado && !Ae.viu) {
    Ae.viu = true;
    let f = Math.random(), [x, M] = e.nat.baluarte ? [0.5, 0.55] : e.nat.vapor || e.nat.navalha || e.nat.petala || e.nat.frenesi ? [0.18, 0.5] : [0.34, 0.44];
    f < Math.min(0.72, x * A) ? (Ae.faz = "defende", Ae.t = 0.7, Math.random() < 0.8 && (e.foraGuarda = 0)) : f < Math.min(0.86, M * A) && e.esquivar(s.clone().negate());
  } else t.acao || (Ae.viu = false);
  if (t.acao === "habilidade" && t.b.tAcao > (t.nat.investida || t.nat.jato || t.nat.vulto || t.nat.bote ? 0.14 : 0.32) && !e.ocupado && !Ae.saiu ? (Ae.saiu = true, Math.random() < 0.4 * o.reage && e.esquivar(de(-s.z, 0, s.x).multiplyScalar(Ae.lado))) : t.acao !== "habilidade" && (Ae.saiu = false), e.cadeia && e.cadeia !== Ae.cadeia ? (Ae.cadeia = e.cadeia, Math.random() < 0.55 && (Ae.emenda = 0.12 + Math.random() * 0.12)) : !e.cadeia && !/^habilidade/.test(e.acao || "") && (Ae.cadeia = 0), Ae.emenda > 0 && (Ae.emenda -= a46, Ae.emenda <= 0 && e.pede("habilidade")), Ae.t <= 0) {
    Ae.lado = Math.random() < 0.5 ? -1 : 1;
    let f = Math.random(), { convoca: x, cone: M, poca: R, investida: _, jato: E, vulto: g, bote: m, cacada: b, jardim: h, arsenal: v, canhao: S, julga: L, colapso: T, ruptura: q, destila: D } = e.nat, w = e.codigo && !e.postura, C = e.codigo && e.postura === 1, z = e.codigo && e.postura === 2, P = !!e.nat.fase, F = w ? 7 : P ? e.codigo.C.travessia.alcance - 0.8 : C ? e.codigo.C.lanca.alcance - 0.6 : z ? e.codigo.C.sismo.raio : D ? D.alcance - 1 : q ? q.alcance - 1 : T ? T.puxao - 0.6 : L ? L.alcance : v ? v.alcance + 0.6 : h ? h.raio - 0.4 : b ? b.alcance + 0.8 : _ ? _.veloc * _.dura : E ? E.alcance + 1 : g ? g.alcance : m ? m.alcance + 0.8 : 99, U = e.en >= e.custoH && !(e.tEsperaH > 0) && (!e.nat.volta || i < e.nat.volta.alcance - 0.6 && (e.levou.reduce((I, B) => I + B.d, 0) > e.nat.vida * 0.1 || Math.random() < 0.35)) && (!L || e.peso >= 4 || Math.random() < 0.2) && (!T || e.zonas.length > 1 || Math.random() < 0.45);
    Ae.atravessa = Math.random() < 0.4, i > 4.6 ? (Ae.faz = f < 0.28 && U && !R && (!M || i < M.alcance - 0.4) && i < F ? "habilidade" : "chega", Ae.t = 0.8) : i > 2.3 + e.folga + c ? (Ae.faz = (w || C || z || P || D || q || x || M || b || h || v || S || L || T || _ || E || g || m || R && i < 3.6) && U && i < (w || C || z || P ? F : 99) && f < (w ? 0.6 : C ? 0.32 : z || P ? 0.45 : T && e.zonas.length > 1 ? 0.5 : 0.24) ? "habilidade" : f < 0.55 + 0.33 * o.impeto ? "chega" : "rodeia", Ae.t = 0.4 + Math.random() * 0.5) : (Ae.faz = (w || z || P || D || q || R || b || h || v || L || T) && U && Math.random() < (w ? 0.1 + 0.08 * e.sinc : 0.2) ? "habilidade" : t.defende && f < 0.45 ? "agarra" : f < 0.55 + 0.2 * o.impeto ? "bate" : f < 0.68 + 0.16 * o.impeto ? "agarra" : f < 0.8 + 0.09 * o.impeto ? "recua" : f < 0.93 ? "rodeia" : "defende", Ae.t = Ae.faz === "bate" ? 1 + Math.random() * 0.7 : 0.6, Ae.faz === "bate" && (Ae.plano = ZG(dM(e), t, s), Ae.passo = 0)), Ae.faz === "recua" && t.zonas.some((I) => !I.fim && I.p.distanceTo(e.p) < I.raio + 0.7) && Math.random() < o.esperto && (Ae.faz = "rodeia"), Ae.avanca = Ae.faz === "chega" && i > 3 + e.folga && i < 7 && Math.random() < 0.12 + 0.3 * o.impeto, Ae.pula = Ae.faz === "chega" && !Ae.avanca && i < 4.6 && Math.random() < 0.05 + 0.1 * o.impeto, Ae.t *= o.ritmo * r, i > 3.4 && Ae.caiu && Math.random() < 0.5 && (Ae.faz = "para", Ae.t = 1.3, e.provocar(), e.golpe?.aura && (Ae.t = e.golpe.dur + 0.1)), Ae.caiu = false, e.codigo?.forma && Math.random() < (z ? i > 5.5 ? 0.3 : 0 : i < 2.8 + e.folga ? 0.14 : 0) && e.codigo.vaPara(z ? Math.random() < 0.5 ? 1 : 3 : Math.random() < 0.65 ? 2 : P ? 1 : 3), Ae.faz === "habilidade" && (w ? e.codigo.vaPara(i > 4.5 ? Math.random() < 0.5 ? 1 : 3 : 1 + Math.floor(Math.random() * 3)) : e.habilidade()), Ae.faz === "agarra" && e.agarrar();
  }
  e.defende = Ae.faz === "defende" && !e.ocupado;
  let d = de(-s.z, 0, s.x).multiplyScalar(Ae.lado);
  Ae.faz === "chega" ? (i > 1.7 + e.folga + c && e.mov.copy(s).multiplyScalar(i > 5 ? 0.85 : 0.5 + 0.25 * o.impeto), i < 2.1 + e.folga + c && (Ae.t = Math.min(Ae.t, 0.25 * o.ritmo * r))) : Ae.faz === "rodeia" ? e.mov.copy(d).multiplyScalar(0.4).addScaledVector(s, i > 3.4 ? 0.2 : 0) : Ae.faz === "recua" && e.mov.copy(s).multiplyScalar(-0.45);
  for (let f of er.pocas) {
    if (f.dono === e || !f.raio || !e.noChao) continue;
    let x = e.p.clone().sub(f.p).setY(0), M = x.length() || 1, R = e.mov.lengthSq() > 0.01;
    if (x.divideScalar(M), M < f.raio + 0.15) Ae.atravessa && R && !e.ocupado ? e.pular() : e.mov.addScaledVector(x, 1).clampLength(0, 1);
    else if (R && M < f.raio + 0.7 && e.mov.dot(x) < 0) if (Ae.atravessa && !e.ocupado) e.mov.setLength(0.9), e.pular();
    else {
      let _ = e.mov.length();
      e.mov.addScaledVector(x, -e.mov.dot(x)), e.mov.lengthSq() < 0.01 && e.mov.set(-x.z, 0, x.x).multiplyScalar(Ae.lado), e.mov.setLength(_);
    }
  }
  if (e.coro?.par && (l ? Math.random() < 6 * a46 * o.esperto : i < 3 && Math.random() < 0.5 * a46) && e.pede("habilidade"), e.nat.troca && os0(e, t, i, s, a46, { livre: p, ameaca: l }), Ae.avanca && Ae.faz === "chega" && (e.mov.copy(s), Ae.t = Math.max(Ae.t, 0.2), e.correndo && i < 4.2 + e.folga && (Ae.avanca = false, e.bater("forte"), Ae.t = 0.4)), Ae.pula && Ae.faz === "chega" && (e.mov.copy(s), i < 3.7 + e.folga && !e.ocupado && e.noChao && (Ae.pula = false, e.pular(), Ae.noAr = Math.random() < 0.55 ? "forte" : "chute")), Ae.noAr && (e.noChao || e.travado) && e.vy <= 0 ? Ae.noAr = null : Ae.noAr && e.vy < 2.6 && (e.bater(Ae.noAr), Ae.noAr = null), e.tSaiu > 0.2 && !Ae.voltou ? (Ae.voltou = true, i < 4.6 && Math.random() < 0.3 * o.reage && e.bater("forte")) : e.tSaiu <= 0 && (Ae.voltou = false), e.segura = !!Ae.carrega && e.via === "F" && !l && (t.tonto > 0 || t.defende || Ae.guardou > 0.3 || i > 2.4 + e.folga || e.forca < 0.5), Ae.faz === "bate" && Ae.passo < Ae.plano.length) {
    if (Ae.passo && e.brecha && !Ae.trocou && (t.defende || t.tBloq > 0 || t.voa) && Math.random() < o.esperto) {
      Ae.trocou = true;
      let x = CT(dM(e), t, s, Ae.plano.slice(0, Ae.passo));
      x && (Ae.plano = x.v);
    }
    let f = yW[Ae.plano[Ae.passo]];
    Ae.passo === 0 && (Ae.trocou = false), Ae.passo === 0 ? !e.ocupado && e.bater(f) && (Ae.passo = 1) : ai.test(e.acao || "") && e.via === Ae.plano.slice(0, Ae.passo) ? e.brecha && (!e.ligou && Math.random() < 0.4 ? Ae.passo = 9 : e.bater(f) && (Ae.passo++, Ae.t = Math.max(Ae.t, 0.5))) : e.ocupado || (Ae.passo = 9);
  }
}
var Fa = { tremor: 0, tTremor: 0, parada: 0, abalado: null, treino: false, heroi: null, dano: 0.7 }, nt = "menu", vM = "luta", k8 = 0, MT = 0, Yn = false, g2 = 0, DT = 1, w4 = 2, Fm = 0, Lu = 0, RT = 0, _e, Oe, ci, D4 = [], qo = null, ni = null, fs = {}, yM = null, xc = null, Om = null, ST = 2, N8 = n2.length, LM = { get on() {
  return Yn;
}, rival: "parado" }, Gm = (a46, e) => D4.push({ s: a46, f: e }), PA = (a46, e = 1.1) => {
  let t = ta("#aviso");
  t.textContent = a46, t.classList.toggle("longo", a46.length > 13), t.classList.add("on"), clearTimeout(PA.t), PA.t = setTimeout(() => t.classList.remove("on"), e * 1e3);
};
function _W(a46) {
  let e = _e?.gato;
  if (!e || (e.sozinho || null) === (a46 || null)) return;
  let t = e.sozinho;
  e.sozinho = a46 || null, _e.b.raiz.visible = !a46, a46 ? t || (e.tIdeia = 2.5, e.passo(0, _e)) : e.junto(_e);
}
function ii(a46) { if(a46==="torre"||a46==="resultado")q4=true;
  a46 === "visual" && _e.codigo?.limpa(), a46 !== "visual" && _W(null), Fa.vitrine = a46 === "vs", nt = a46, $n.className = [$n.classList.contains("toque") ? "toque" : "", Yn ? "treino" : "",$a.leve?"light9":"", "bt-" + $a.botoes, $a.canhoto ? "canhoto" : "", $a.mudo ? "calado" : "", $n.classList.contains("no-controle") && !(yr && sr.deToque() >= 0) ? "no-controle" : "", yr || Mc() !== "padrao" || (!Yn && innerWidth>innerHeight*1.4) ? "placar" : "", yr ? "dupla" : "", yr && sr.deToque() < 0 ? "sem-toque" : "", a46].join(" "), $n.classList.toggle("dividida", $8()), Fa.raio = Mc() === "padrao" || !/luta|intro|contagem|fim|pausa/.test(a46) ? 0 : pT, /luta|intro|contagem/.test(a46) && rs0(), a46 !== "luta" && bW(), /luta|intro|fim/.test(a46) || ta("#aviso").classList.remove("on"), /luta|fim|pausa/.test(a46) || (xc = Om = null), /entrada|finaliza/.test(a46) || (ta("#entrada").className = ""), a46 !== "finaliza" && FA.para(), a46 !== "contagem" && (ta("#conta").className = ""), /entrada|contagem/.test(a46) || Ki.fecha(), Fa.abertura = a46 === "entrada";
}
function EW() {
  hW(), yu.hora($a.hora), yu.leve($a.leve), dW(), ii(nt);
}
function rs0() {
  [_e, Oe].forEach((a46, e) => {
    ta("#quem" + e).textContent = (yr ? `J${e + 1} ` : "") + (e && Oe.apelido || (a46.codigo&&a46.postura?(ea.kaelen?.posturas?.[a46.postura]?.postura||a46.nat.nome):a46.nat.nome));
  });
}
function TW() {
  [_e, Oe, Oe].forEach((a46, e) => {
    ta("#pts" + e).innerHTML = Yn || w4 < 2 ? "" : [0, 1].map((t) => `<i class="${a46.pts > t ? "v" : ""}"></i>`).join("");
  });
}
function Im(a46) {
  let e = ta("#funde");
  VT(), e.width = innerWidth, e.height = innerHeight, e.getContext("2d").drawImage(uo.domElement, 0, 0, e.width, e.height), e.className = "", e.offsetWidth, e.className = "vai", Gm(0, () => {
    a46(), q4 = true;
  });
}
var q4 = false, Ki = AV({ luzes: yu, fx: er, som: vn, treme: (a46) => er.treme(a46), dupla: () => [_e, Oe], retrato: () => Br.aspect < 1, avisos: { conta(a46) {
  nt !== "contagem" && (qW(), ii("contagem"),extra11.intro());
  let e = ta("#conta");
  ta("#conta b").textContent = a46, e.className = "", e.offsetWidth, e.className = "on";
}, fim: wW } }), _M = () => {
  Lu = k8 = 0;
};
function ns0() {
  D4 = [], er.limpa(), qo = null, Fa.parada = Fa.tremor = Fa.tTremor = 0, _M(), ii("entrada"), ta("#entrada").className = "on", Ki.comeca(), q4 = true, DA = false;
}
function zT() {
  nt !== "entrada" || DA || Ki.t < 0.25 || (DA = true, Im(() => {
    DA = false, nt === "entrada" && (er.limpa(), Ki.pula());
  }));
}
var DA = false;
function qW() {
  _M(), Su.corta(), Ae.t = 0.8, Ae.faz = "chega", Ae.emenda = 0, Ae.passo = 9, Ae.caiu = Ae.barrou = Ae.livre = false, Ae.medo = 0, Ae.hp = Oe.hp, v2[0].giro = _e.dir, v2[1].giro = Oe.dir, TW();
}
function wW() {
  ii("luta"), vn("gongo"), Yn || PA("Lute!", 0.7);
}
function CW() {
  D4 = [], er.limpa(), qo = null, Fa.parada = Fa.tremor = Fa.tTremor = 0;
  let a46 = Mc() === "lateral" ? 0 : 1;
  _e.nasce(a46, -3, 0), Oe.nasce(-0.6 * a46, 3, Math.PI), _e.encara(99), Oe.encara(99), qW(), ii("intro"), PA(Yn ? "Treino" : vM === "torre" ? g2 + 1 + "\xBA andar" : "Round " + DT, 1.2), Gm(Yn ? .6 : extra11.intro(),wW);
}
var Y8 = (a46) => {
  a46.codigo?.limpa();
  let e = extra11?.pose(a46)||a46.b.visual.vitoria;
  a46.b.fazer(!e || e === "propria" ? "vitoria" : "gesto_" + e);
};
function ss0() {
  let a46 = _e.morto ? Oe.morto ? null : Oe : _e;
  ii("fim"), Om = a46, xc = { t: 0, dura: !a46 || a46.pts + 1 >= w4 ? 1.15 : 0.5, perde: a46 ? a46.rival : Oe, lado: 0 }, Fa.parada = Math.min(Fa.parada, 0.02), vn("nocaute"), yu.vibra(1);
  {
    let o = ta("#nocaute");
    o.className = "", o.offsetWidth, o.className = xc.dura > 1 ? "vai final" : "vai";
  }
  for (let o of er.pocas) o.fim = true;
  a46 && (a46.pts++, a46.defende = false), vn("gongo"), TW(), a46 || PA("Empate", 1.6), _M();
  let e = a46?.pts >= w4, t = e && !a46.morto && $a.final;
  xc.cena = t, t || Gm(0.9, () => {
    !a46 || a46.morto || (!e && a46.nat.ruptura && a46.rival.selado > 0 ? is0(a46) : Y8(a46));
  }), Gm(t ? 2.1 : 2.9, () => {
    Im(t ? () => DW(a46) : e ? () => {
      xc.perde.b.raiz.visible = false, FT(a46);
    } : () => {
      DT++, CW();
    });
  });
}
function is0(a46) {
  let e = a46.rival, t = e === _e ? 0 : 1;
  xc.rosto = true, a46.b.fazer("quebraTeto"), vn("olho", a46), er.olhoDoVazio(a46.b, 1.4, 0.24), Gm(0.55, () => {
    HW.parte(t), er.parteCorrente(e.b.osso("Head", de())), vn("elosPartem", a46), e.selado = 0;
  });
  for (let o = 1; o <= 8; o++) Gm(1.1 + o * 0.05, () => {
    e.hp = e.nat.vida * o / 8;
  });
}
var FA = uV({ fx: er, luzes: yu, som: vn, festeja: Y8, retrato: () => Br.aspect < 1, meia: () => Math.atan(Math.tan(Br.fov * Math.PI / 360) * Br.aspect), avisos: { fim: (a46) => FT(a46), sai: (a46) => DA || zW(a46) } });
function DW(a46) {
  D4 = [];
  for (let e of [_e, Oe]) e.codigo?.limpa();
  er.limpa(), Fa.parada = Fa.tremor = Fa.tTremor = 0, _M(), ii("finaliza"), ta("#entrada").className = "on", FA.comeca(a46, a46.rival), q4 = true, DA = false;
}
function PT() {
  nt !== "finaliza" || DA || FA.t < 0.25 || zW(FA.vencedor);
}
function zW(a46) {
  DA = true, Im(() => {
    DA = false, nt === "finaliza" && (er.limpa(), a46.p.y = 0, a46.final?.sai && Y8(a46), FT(a46));
  });
}
var zm = (a46) => Math.round(a46).toLocaleString("pt-BR"), PW = (a46) => Math.floor(a46 / 60) + ":" + String(Math.floor(a46 % 60)).padStart(2, "0");
function FT(a46) {
  if (yr) return cs0(a46);
  let e = a46 === _e, t = Io.eu, o = fs.maior > jo.combo;
  yM = a46, e ? jo.vitorias++ : jo.derrotas++, o && (jo.combo = fs.maior);
  let r = e ? "Vit\xF3ria" : "Derrota", n = `${ea[Io.eu].nome} contra ${Oe.apelido || Oe.nat.nome}`, s = () => rl(), i = [[e ? "Outra vez" : "Revanche", () => Bm(vM, g2)], ["Trocar rival", () => {
    rl(), ta("#lutar").click();
  }], ["In\xEDcio", s]];
  if (vM === "torre") {
    let c = Yc(t), l = jo.torre[c] || 0, A = e && g2 === N8 - 1;
    e && g2 >= l && (jo.torre[c] = g2 + 1), n = e ? `${g2 + 1}\xBA andar vencido.` : `Voc\xEA caiu no ${g2 + 1}\xBA andar.`, A && (r = "Topo da Torre", n = l < N8 ? "O acabamento Ouro est\xE1 liberado no visual." : "A torre \xE9 sua de novo.", vn("estrela")), i = [e && !A ? ["Pr\xF3ximo andar", () => Bm("torre", g2 + 1)] : [e ? "Outra vez" : "Tentar de novo", () => Bm("torre", g2)], ["Torre", () => {
      rl(), ta("#torre-b").click();
    }], ["In\xEDcio", s]], A && l < N8 && i.unshift(["Vestir ouro", () => {
      zA[t].acabamento = "ouro", _e.b.vestir(zA[t]), TT(), rl(), ta("#visual").click();
    }]);
  }
  CA("arena-personagem-recordes", jo), ci.resultado({ venceu: e, titulo: r, sub: n, dados: [["Dano", zm(fs.dano)], ["Maior combo", "x" + fs.maior + (o ? " recorde" : ""), o], ["Aparos", fs.aparos], ["Tempo", PW(fs.tempo)]], botoes: i }), FW(e);
}
function FW(a46) {extra11.reward(a46);
  Object.assign(hs, { roda: 0, vroda: 0, gira: false, y: 1.35, z: 1, alvo: 0.35 }), ii("resultado"), c1?.quer && c1.fecha(a46);
}
function cs0(a46) {
  let e = a46 === _e ? 0 : 1;
  yM = a46, hM[e]++, ci.resultado({ venceu: true, titulo: `Jogador ${e + 1} venceu`, sub: `${a46.nat.nome} contra ${a46.rival.nat.nome}`, dados: [["Vit\xF3rias", `${hM[0]} a ${hM[1]}`], ["Tempo", PW(fs.tempo)], ["Maior combo (J1)", "x" + fs.maior], ["Maior combo (J2)", "x" + fs.maior2]], botoes: [["Revanche", () => Bm("dupla")], ["Trocar lutadores", () => {
    rl(), ta("#dupla-b").click();
  }], ["In\xEDcio", () => rl()]] }), FW(true);
}
var hM = [0, 0];
function OT(a46) {
  let e = { ...mM(ea[a46].rival), pele: "#2b2838", rosto: "#443c55", junta: "#1c1926", energia: "#b48aff", acabamento: "neon", aura: { op: "brasas", cor: null } }, t = n2, o = t.indexOf(Yc(a46));
  return [...Array.from({ length: t.length - 1 }, (r, n) => t[(o + 1 + n) % t.length]).map((r) => ({ id: r, nome: ea[r].nome, visual: ea[r].rival })), { id: a46, nome: "Sua sombra", visual: e, sombra: true }];
}
var ls0 = (a46, e, t) => e + (t - e) * a46, As0 = (a46) => {
  let e = a46 / (N8 - 1), { aprendiz: t, mestre: o } = X8;
  return Object.fromEntries(["dano", "reage", "ritmo", "inteiro", "impeto", "esperto"].map((r) => [r, ls0(e, t[r], o[r])]));
};
function Bm(a46, e = 0) {
  if (OA(), ET(), $n.classList.contains("toque")) try {
    document.documentElement.requestFullscreen?.()?.then(() => screen.orientation?.lock?.("landscape")).catch(() => {
    });
  } catch {
  }
  let t = a46 === "torre" ? OT(Io.eu)[e].id : Io.rival;
  if (z4[t] && (Vm.has("arena") && Vm.has(t) || window.__arena?.congela)) return tW(a46, e);
  Fs.luta(Io.eu, t, a46 === "treino" ? "Preparando o treino\u2026" : a46 === "torre" ? `Andar ${e + 1}\u2026` : "Abrindo as portas\u2026").then(async () => {
    await qM(t), tW(a46, e), await Fs.respira(), await Fs.respira(), Vm.add("arena").add(t), Fs.some();
  });
}
var Vm = /* @__PURE__ */ new Set(), z4 = {};
function eW(a46, e) {
  if (z4[a46] && (Vm.has(a46) || window.__arena?.congela)) return e();
  Fs.mini(a46).then(async () => {
    await qM(a46), e(), Vm.add(a46), await Fs.respira(), await Fs.respira(), Fs.some();
  });
}
function tW(a46, e) {extra11.start();
  vM = a46, g2 = e, yr = a46 === "dupla", Yn = Fa.treino = a46 === "treino", w4 = a46 === "torre" ? 1 : 2;
  let t = a46 === "torre" ? OT(Io.eu)[e] : { id: Io.rival, visual: ea[Io.rival].rival };
  Oe.vira(t.id, t.visual), Oe.apelido = t.nome, Ae.nivel = a46 === "torre" ? As0(e) : X8[$a.nivel], Fa.dano = yr ? 1 : Ae.nivel.dano * (Yn ? 1 : LW[t.id][2]), DT = 1, _e.pts = Oe.pts = 0, fs = { dano: 0, maior: 0, maior2: 0, aparos: 0, tempo: 0 }, ni = null, _e.b.raiz.visible = Oe.b.raiz.visible = true, Yn && (LM.rival = "parado", ci.provas()), er.prepara();
  for (let o of [_e, Oe]) o.codigo?.aquece(uo, Br, si);
  Yn || !$a.entrada || !gB[_e.id] || !gB[Oe.id] ? CW() : ns0();
}
function rl(a46) {
  yr = false, hM = [0, 0], Yn = Fa.treino = false, qo = ni = null, D4 = [], er.limpa(), Fa.parada = Fa.tremor = 0, Oe.vira(Io.rival, ea[Io.rival].rival), Oe.apelido = null, Object.assign(hs, { roda: 0, vroda: 0, gira: false, y: 1.35, z: 1, alvo: null }), ii("menu"), EM(_e), ci.inicio(a46 || (jo.vitorias ? `${jo.vitorias} ${jo.vitorias > 1 ? "vit\xF3rias" : "vit\xF3ria"}, maior combo x${jo.combo}` : "Escolha um lutador."));
}
function EM(a46) {
  let e = a46 === _e ? Oe : _e;
  a46.nasce(0, -0.8, 0), a46.dir = 0, a46.foco = false, a46.b.raiz.visible = true, e.nasce(0, -9, 0), e.b.raiz.visible = false, a46.b.fazer("pose");
}
function ps0(a46, e) {
  Io[a46] = e, TT(), a46 === "eu" ? (_e.vira(e, zA[e]), nt === "vs" ? yT() : EM(_e), OA()) : (Oe.vira(e, ea[e].rival), nt === "vs" ? yT() : Oe.b.raiz.visible = false);
}
function yT() {
  _e.nasce(-3, 0, Math.PI / 2), Oe.nasce(3, 0, -Math.PI / 2), _e.b.raiz.visible = Oe.b.raiz.visible = true, _e.foco = Oe.foco = true;
}
function TM(a46 = 0) {
  ii("pausa"), ci.pausa(a46);
}
function IT() {
  ii("luta");
}
ta("#pausa").onclick = () => nt === "luta" && TM();
function us0() {
  if (Fa.raio) for (let a46 of [_e, Oe]) {
    let e = Math.hypot(a46.p.x, a46.p.z);
    e > Fa.raio && (a46.p.x *= Fa.raio / e, a46.p.z *= Fa.raio / e);
  }
}
var OA = () => {
  let a46 = wT(sr.deToque() === 1 ? 1 : 0);
  if (!a46) return;
  WU(ta("#botoes"), a46);let hKey=ta("#botoes [data-a=habilidade]");hKey.classList.toggle("batCorte",!!a46.buf);hKey.style.backgroundImage="";let hs=hKey.querySelector("span");if(hs)hs.textContent=a46.buf?"Enxame":"Habilidade";ta("#botoes [data-a=troca]").classList.remove("vazio","elo");
  let e = a46.nat, t = ta("#botoes [data-a=troca]");
  t.classList.toggle("batCorte",!!a46.buf);if (t.hidden = !e.troca&&!a46.buf?.time, a46.buf){t.querySelector("img").src=bufOn[4];t.querySelector("span").textContent="Voar";}else if(e.troca){
    let o = (a46.postura + 1) % e.posturas.length;
    t.querySelector("img").src = GU(o, a46.coro), t.querySelector("span").textContent = a46.coro ? "Trocar" : e.posturas[o].postura, t.dataset.vai = o;
  }
};
function OW(a46, e = 0) {
  qo && Wm();
  let t = nt === "menu", o = (_e.buf&&a46==="H"?1.46:1.7) + (_e.nat.raio + ea[Io.rival].raio - 1.28) + ({ D: 2.9, P: 1.3, E: 0.3 }[a46[0]] || 0), r = t ? -0.8 : 0;
  if (t) _e.nasce(-o / 2, r, Math.PI / 2), Oe.nasce(o / 2, r, -Math.PI / 2);
  else {
    let s = Mc() === "padrao" ? v2[0].giro : Su.yaw - Math.PI / 2, i = lt(s);
    _e.nasce(-i.x * o / 2, -i.z * o / 2, s), Oe.nasce(i.x * o / 2, i.z * o / 2, s + Math.PI);
  }
  let n = false;
  _e.codigo ? (e || _e.codigo.limpa(), n = e, n && (_e.tEsperaH = 0)) : _e.nat.posturas && (_e.assume(e, true), OA()), Oe.b.raiz.visible = true, qo = { via: a46, i: 0, t: -0.45, fim: 0, menu: t, vira: n, mov: de() }, Lu = 0;
}
function Wm() {
  let { menu: a46, virou: e } = qo;
  qo = null, Lu = 0, _e.buf?.reset(),er.limpa(), a46 && nt === "menu" ? EM(_e) : e && _e.postura && (_e.codigo.podeVoltar ? _e.codigo.volte(true) : _e.codigo.limpa());
}
function ds0(a46) {
  let e = qo, t = _e, o = e.via.length, r = e.via[e.i];
  if (e.t += a46, t.en = 100, e.t < 0) return;
  if (e.vira) {
    Oe.invuln = Math.max(Oe.invuln, 0.1), t.postura === e.vira && !t.codigo.muda && t.solto ? (e.vira = false, e.virou = true, t.tEsperaH = 0, e.t = -0.25) : t.solto && t.codigo.vaPara(e.vira), e.t > 3 && Wm();
    return;
  }
  let n = /[DPE]/.test(e.via[0]) ? 1 : 0, s = lt(t.dir);
  e.mov.set(0, 0, 0), e.i >= o ? t.acao || (e.fim += a46) : r === "H" ? (e.i ? t.cadeia === e.i && (t.jato ? t.jato.t > 0.2 : t.b.tAcao > 0.2 || !t.acao) : t.solto) ? t.habilidade() && e.i++ : e.i && !t.acao && (e.fim += a46) : r === "T" ? t.trocar() ? e.i++ : !t.acao && !t.tVia && (e.fim += a46) : r === "D" ? (e.mov.copy(s), t.correndo && t.distancia() < 3.9 + t.folga && e.i++) : r === "P" ? t.noChao ? t.solto && t.pular() : t.vy < 2.6 && e.i++ : r === "E" ? e.saiu ? t.tDash > a46 && t.p.distanceTo(e.de) > 1 ? t.tDash = 1e-3 : t.tDash <= 0 && e.i++ : (e.saiu = t.esquivar(de(s.x * -0.55 + s.z, 0, s.z * -0.55 - s.x)) === true, e.de = t.p.clone()) : (e.i > n ? (t.brecha || e.via[e.i - 1] === "T" && t.solto && t.tVia > 0) && t.via === e.via.slice(0, e.i).replaceAll("T", "") : t.solto) ? (e.via[0] === "D" && e.mov.copy(s), t.bater(yW[r]) && e.i++) : e.i > n && !t.acao && (e.fim += a46), (e.fim > 0.75 || e.t > 8) && Wm();
}
function hs0() {
  if (ni) {
    ni = null, ci.provas();
    return;
  }
  ni = { t: 30, dano: 0 }, LM.rival = "parado", qo && Wm(), ci.provas(), PA("30 segundos!", 0.9), vn("gongo");
}
function fs0(a46) {
  if (ni.t -= a46, ta("#pv-tempo").textContent = `${Math.max(0, Math.ceil(ni.t))} s: ${zm(ni.dano)}`, ni.t > 0) return;
  let e = Io.eu, t = Math.round(ni.dano), o = jo.relogio[e] || 0;
  ni = null, ta("#pv-tempo").textContent = "30 s", vn("gongo"), t > o && (jo.relogio[e] = t, CA("arena-personagem-recordes", jo), vn("estrela")), PA(t > o ? `Recorde: ${zm(t)} de dano` : `${zm(t)} de dano (recorde ${zm(o)})`, 2.4);
}
var l1 = { menu: "#menu .palco", vs: "#vs .palco", torre: "#torre .palco", visual: "#roupas .palco", resultado: "#resultado .palco" }, hs = { roda: 0, vroda: 0, gira: false, y: 1.35, z: 1, alvo: null, py: 1.35, pz: 1, dx: 0, dy: 0 }, _u = () => nt === "torre" ? Oe : nt === "resultado" ? yM : _e, LT = (a46) => (a46.project(Br), { x: (a46.x + 1) / 2 * innerWidth, y: (1 - a46.y) / 2 * innerHeight }), ms0 = (() => {
  let a46 = new Te(), e = (n, s, i, c) => {
    let l = new k0(new no(n, s, 6, 1).rotateX(-Math.PI / 2), new it({ transparent: true, opacity: i, depthWrite: false, fog: false }));
    return l.position.y = c, a46.add(l), l;
  }, t = e(0, 1.34, 0.5, 0.012), o = e(1.3, 1.38, 1, 0.016), r = e(1.56, 1.59, 0.55, 0.014);
  return t.material.color.set("#1d1e3c"), si.add(a46), (n) => {
    let s = _u();
    if (a46.visible = /menu|visual|torre/.test(nt) && !qo && !document.querySelector("#lounge[open]"), !!a46.visible) {
      a46.position.set(s.p.x, 0, s.p.z), r.rotation.y = n * 0.25;
      for (let i of [o, r]) i.material.color.set(nt === "visual" ? s.b.visual.energia || l4[s.id] : l4[s.id]);
    }
  };
})(), Pm = [dE(si), dE(si)];
function gs0(a46) {
  let e = nt === "vs";
  if (!(nt in l1) || qo || Yi > 0.02) {
    Pm.forEach((o) => o.some());
    return;
  }
  let t = e ? _e : _u();
  Pm[0].mostra(t.p, Br, um[t.id], a46), e ? Pm[1].mostra(Oe.p, Um, um[Oe.id], a46) : Pm[1].some();
}
var V8 = 0, aW = 0;
function bs0(a46, e) {
  let t = _u(), o = de(), r = (t.b.osso("Head", o), LT(o)), n = LT(t.p.clone()), s = n.y - r.y;
  Math.abs(a46 - n.x) > s * 0.42 || e < r.y - s * 0.2 || e > n.y + s * 0.08 || (ta("#dica")?.classList.add("foi"), IW(a46 < n.x ? -1 : 1, (n.y - e) / s));
}
function IW(a46 = 1, e = 0.7) {
  let t = _e.gato;
  if (t?.sozinho && nt === "visual") {
    t.empe = false, t.faz(["mia", "ronrona", "coca"][Math.floor(Math.random() * 3)]), vn("gatoMia", { p: t.pos });
    return;
  }
  if (qo || nt === "vs") return;
  let o = _u(), r = o.b;
  V8 = Fm - aW < 0.9 ? V8 + 1 : 1, aW = Fm;
  let n = o.p.clone().setY(0.2 + e * 2);
  if (er.anel(n, r.cor.energia.value, 0.2, 0.85, 0.35), er.estilhaca(n, 7, ["#" + r.cor.energia.value.getHexString(), "#ffffff"], { f: 3.4, t: 0.09, d: 0.45, g: 4 }), o.tonto > 0) return;
  if (V8 >= 6) {
    V8 = 0, o.tonto = 1.7, r.fazer("atordoado"), er.atordoa(o), vn("quebra");
    return;
  }
  if (V8 > 1) {
    r.sente(a46 * 0.8, -1, 0.75, e > 0.75 ? "cabeca" : e > 0.35 ? "barriga" : "perna"), vn("bloqueio");
    return;
  }
  let s = ["propria", "chamar", "peito", "reverencia", "gargalhada", "pescoco", "punho"], i = Object.keys(o.kit).filter((c) => /^E?[SCF]+$/.test(c));
  Math.random() < 0.5 ? (r.fazer("gesto_" + s[Math.floor(Math.random() * s.length)]), vn("provoca")) : o.golpear(i[Math.floor(Math.random() * i.length)]);
}
var BW = { a: 2.16, r: 7.8, y: 0.85, mira: 1.95 }, s1 = BW, Yi = 0, Mu = 0, i1 = 0, Dm = 50, U8 = 0, vT = false, H8 = de(0, 2, 8), xT = de(0, 1.4, 0), v2 = [0, 1].map(() => ({ giro: 0, zoom: 0, desvia: 0, abre: 0, p: de(), o: de(), seco: true })), Su = gG();
function oW(a46, e, t, o, r, n) {
  let s = cu[e.nat.quadro || e.id].luta, i = a46.quadro ??= { ...s };
  for (let R in s) i[R] += (s[R] - i[R]) * (a46.seco ? 1 : Ga(5, o));
  let c = !t.morto, l = Math.hypot(t.p.x - e.p.x, t.p.z - e.p.z);
  c && l > 0.8 && !e.pego && !t.pego && (a46.giro += Vt(Z1(Math.atan2(t.p.x - e.p.x, t.p.z - e.p.z), a46.giro) * Ga(l < 2 ? 3 : 5, o), -4.6 * o, 4.6 * o)), a46.zoom += ((c ? l < 3.5 ? -0.42 * Vt((3.5 - l) / 2, 0, 1) : l < 8 ? (l - 3.5) * 0.17 : 0.77 + Math.min(l - 8, 9) * 0.24 : 0.3) - a46.zoom) * Ga(5, o);
  let A = r ? Math.asin(Vt((0.68 * 0.554 * n * (6.8 + a46.zoom + 0.93 * l) + 0.35 * i.lado) / Math.max(l, 0.1), 0, 0.99)) : 0;
  a46.desvia += ((c ? r ? Math.min(A, 0.3 + i.abre * 1.6 + 0.36 * (1 - Vt((l - 1.4) / 4, 0, 1))) : 0.36 + i.abre + 0.26 * (1 - Vt((l - 1.4) / 3, 0, 1)) : 0.1) - a46.desvia) * Ga(4, o);
  let p = lt(a46.giro + a46.desvia), u = de(-p.z, 0, p.x), d = (r ? 6.8 * (0.5 + i.D / 8.4) : i.D) + a46.zoom * (r ? 1.2 : 1), f = e.p.clone().add(de(0, 1.42 - e.p.y * 0.4, 0)).addScaledVector(u, r ? 0.35 * i.lado : i.lado), x = f.clone().addScaledVector(p, -d);
  x.y += i.sobe + (r ? 0.75 : 0), f.y -= r ? 0.3 : 0.18, f.addScaledVector(p, 3);
  let M = 0;
  if (r) {
    let R = Math.hypot(x.x - e.p.x, x.z - e.p.z);
    _T(x), M = Vt(1.25 * (1 - Math.hypot(x.x - e.p.x, x.z - e.p.z) / R), 0, 1);
  }
  return a46.abre += (M - a46.abre) * Ga(8, o), a46.abre > 5e-3 && f.lerp(de(e.p.x, 1.05, e.p.z).lerp(de(t.p.x, 1.05, t.p.z), c ? Vt(0.7 / Math.max(l, 0.1), 0.12, 0.34) : 0), a46.abre), { p: x, o: f, D: d, l: u, L: l };
}
function rW() {
  let a46 = ta(l1.vs).getBoundingClientRect(), e = Math.max(a46.top, ta("#vs > header").getBoundingClientRect().bottom - 10), t = Math.max(innerHeight * 0.42, a46.bottom - e);
  return { h: t / innerHeight, dy: 0.5 - (e + t / 2) / innerHeight };
}
function nW(a46, e, t, o) {
  let r = cu[a46.id].duelo, { d: n, lente: s } = zB(r.alto, 1.5, r.lente, t * 0.96, 0.9, o), i = a46.dir + e * r.a;
  return { Q: r, lente: s, p: de(a46.p.x + Math.sin(i) * n, r.cam, a46.p.z + Math.cos(i) * n), o: de(a46.p.x, r.mira, a46.p.z) };
}
var sW = () => $n.classList.contains("toque") && !/no-controle|sem-toque/.test($n.className), _T = (a46) => {
  let e = Math.hypot(a46.x, a46.z);
  return e > Jo + 1.6 && (a46.x *= (Jo + 1.6) / e, a46.z *= (Jo + 1.6) / e), a46;
};
let harvestCam17=0;
function BT(a46) {
  let e = $8(), t = nt === "vs", o = innerWidth, r = innerHeight, n = t ? o / 2 / r : e ? o < r ? o / (r / 2) : o / 2 / r : o / r, s = n < (e ? 0.8 : 1), i = Mc() !== "padrao" && /luta|intro|contagem|fim|pausa/.test(nt), c, l, A = 9, p = 0, u = 0, d = 0, f = /entrada|contagem/.test(nt) ? Ki.lente : !s || nt in l1 ? 50 : 58;
  {
    let _ = nt in l1 ? nt === "vs" ? null : _u() : _e, E = _?.nat.terror, g = !i && !e && _?.golpe?.aura && _.b.tAcao > 0.2 && _.b.tAcao < E.solta + (nt in l1 ? 1.5 : 0.42);
    g && (s1 = { ...BW, ...E.cam }), Yi += ((g ? 1 : 0) - Yi) * Ga(g ? 3.4 : 6, a46), Yi < 2e-3 && (Yi = 0);
  }
  if (nt === "finaliza" && FA.fase) [c, l] = FA.camera(), A = 40, Yi = 0;
  else if (nt === "entrada") [c, l] = Ki.camera(), A = 40, Ki.cortou() && (q4 = true);
  else if (nt in l1) {
    let _ = ta(l1[nt]).getBoundingClientRect(), E = hs, g = nt === "menu" ? 20 : 0, m = Math.max(60, _.height - g) / r, b = Math.max(60, _.width) / o;
    if (A = 7, p = 0.5 - (_.left + _.width / 2) / o, u = 0.5 - (_.top + (_.height - g) / 2) / r, t) {
      let h = rW(), v = nW(_e, -1, h.h, n);
      c = v.p, l = v.o, p = 0, u = h.dy, f = v.lente, d = v.Q.tomba || 0;
    } else if (qo) {
      let h = c8(3.1, 4.4, 50, m * 0.92, b, n);
      c = de((_e.p.x + Oe.p.x) / 2, 1.4, -0.8 + h), l = c.clone().setZ(-0.8).setY(1.35);
    } else {
      let h = _u(), v = cu[h.id], S = nt === "resultado" ? v.vitoria : nt === "torre" ? { ...v.palco, topo: Math.max(v.palco.topo, v.vitoria.topo) } : v.palco, L = nt === "visual";
      E.gira && (E.roda += a46 * 0.7), E.vroda *= Math.exp(-3.2 * a46), b2 || (E.roda += E.vroda * a46), E.alvo !== null && (E.roda += Math.atan2(Math.sin(-E.alvo - E.roda), Math.cos(-E.alvo - E.roda)) * Ga(5, a46)), E.py += (E.y - E.py) * Ga(6, a46), E.pz += (E.z - E.pz) * Ga(6, a46);
      let T, q, D, w = h.dir - E.roda;if(nt==="menu"&&!$a.leve&&!lowMotion9.matches&&!b2)w+=.42*Math.pow(Math.max(0,1-(performance.now()-selected9)/520),3);
      if (L) {
        let C = Vt(E.pz * 2 - 1, 0, 1), z = Math.max(0, S.topo - 2.95) * C;
        T = E.py + z / 2, D = T + 0.05, q = c8(2.95 + z, 2.15, 50, m * 0.92, b, n) * E.pz;
      } else ({ d: q, y: T, lente: f } = l8(S, S.lente, m * 0.94, b, n)), D = S.cam, w += S.a ?? CB, d = S.tomba || 0;
      if (Yi) {
        let C = Yi * Yi * (3 - 2 * Yi);
        w += Z1(h.dir + s1.a - Math.PI, w) * C, q += (s1.r * Vt(0.98 / m, 1, 1.3) - q) * C, D += (s1.y - D) * C, T += (s1.mira - T) * C, d *= 1 - C, A = 7 + 12 * C;
      }
      q = Math.min(q, 12.5), c = de(h.p.x + Math.sin(w) * q, D, h.p.z + Math.cos(w) * q), l = de(h.p.x, T, h.p.z);
    }
  } else {
    if (q4 && Su.corta(), i) [c, l] = Su.passo(Mc(), _e, Oe, a46, { aspecto: n, livre: sW() && !s ? 0.74 : 1, gigante: !!(_e.golpe?.aura || Oe.golpe?.aura) }), A = 22, f = Su.lente, sW() && !s && nt !== "fim" && (p = $a.canhoto ? -0.09 : 0.09);
    else {
      let g = v2[0], m = oW(g, _e, Oe, a46, s, n), { D: b, l: h, L: v } = m;
      if ({ p: c, o: l } = m, f += 21 * g.abre, Yi) {
        let S = Yi * Yi * (3 - 2 * Yi), L = g.giro + g.desvia + (s ? s1.a + 0.34 : s1.a) * S, T = lt(L), q = b + ((s ? s1.r * 1.2 : s1.r) - b) * S, D = _e.p.clone().addScaledVector(h, cu[_e.id].luta.lado * (s ? 0.35 : 1) * (1 - S)).addScaledVector(T, -q);
        D.y = c.y + (s1.y - c.y) * S, c.lerp(D, Math.min(1, S * 6)), l.lerp(_e.p.clone().addScaledVector(lt(_e.dir), Oe.morto ? 0 : s ? Vt(v * (s1.foco || 0.16), 0, 2.4) : Vt(v * 0.32, 0, 1.9)).setY(s1.mira), S), A = 9 + 14 * Math.min(1, S * 6);
      }
    }
    A = bkCam.passo(a46, [_e, Oe], c, l, A, s);
    let _ = nt === "fim" ? xc : null, E = _ && (_.cena || _.t < _.dura + 0.3);
    if (Mu += ((E ? 1 : 0) - Mu) * Ga(E ? 11 : 4, a46), i1 += ((_ && !E && Om && !Om.morto ? 1 : 0) - i1) * Ga(3.2, a46), _) {
      let g = _.perde, m = g.rival, b = g.p.clone().sub(m.p).setY(0), h = b.length() || 1, v = h > 4, S = v ? g.p.clone() : g.p.clone().add(m.p).multiplyScalar(0.5);
      b.multiplyScalar(1 / h), _.lado ||= (H8.x - S.x) * b.z - (H8.z - S.z) * b.x > 0 ? 1 : -1, i && (f += (50 - f) * Math.min(1, Mu + i1));
      let L = de(b.z, 0, -b.x).multiplyScalar(_.lado).addScaledVector(b, 0.5 - 0.3 * _.t).normalize(), T = (s ? 6.9 : 3.3) + (v ? 0.6 : h * 0.42), q = S.clone().setY(0).addScaledVector(L, T);
      if (q.y = 0.8, c.lerp(q, Mu), l.lerp(S.setY(1.15 + Vt(g.p.y, 0, 2) * 0.5), Mu), A = Math.max(i ? 22 * (1 - Mu) : 0, 9 + 7 * Mu), i1 > 2e-3) {
        let D = Om, w = cu[D.id].vitoria, C = D.dir + (0.75 + 0.3 * Math.abs(w.a)) * _.lado, { d: z, y: P, lente: F } = l8(w, w.lente, 0.86, 0.9, n);
        if (f += (F - f) * i1, d = (w.tomba || 0) * i1, _.rosto) {
          let U = D.b.osso("Head", de()), I = D.dir + 0.42, B = s ? 3 : 2.1;
          c.lerp(de(U.x + Math.sin(I) * B, U.y + 0.04, U.z + Math.cos(I) * B), i1), l.lerp(U.setY(U.y - 0.06), i1), A = 9 + 5 * i1;
        } else c.lerp(de(D.p.x + Math.sin(C) * z, w.cam, D.p.z + Math.cos(C) * z), i1), l.lerp(de(D.p.x, P, D.p.z), i1);
      }
    }
    _T(c), nt === "contagem" && (Ki.camera([c, l]), A = 40);
  }
  if(nt==="luta"&&!e&&!lowMotion9.matches){
    let caster=_e.nat.colhe&&_e.acao==="habilidade"?_e:Oe.nat.colhe&&Oe.acao==="habilidade"?Oe:null;
    let target=caster?Z5(caster.b.tAcao/.23)*(1-Z5((caster.b.tAcao-.71)/.33)):0;
    harvestCam17+=(target-harvestCam17)*Ga(target>harvestCam17?14:7,a46);
    if(harvestCam17>.001){f+=f*(i?.224:.186)*harvestCam17;l=l.clone();l.y+=.34*harvestCam17}
  }else if(nt!=="pausa")harvestCam17=0;
  if(extra11)f-=extra11.zoom();q4 && (q4 = false, H8.copy(c), xT.copy(l), hs.dx = p, hs.dy = u, Mu = i1 = 0, Dm = f, U8 = d, v2[1].seco = true), H8.lerp(c, Ga(A, a46)), xT.lerp(l, Ga(A + 3, a46)), Br.position.copy(H8), hs.dx += (p - hs.dx) * Ga(9, a46), hs.dy += (u - hs.dy) * Ga(9, a46);
  let x = 0, M = 0;
  if (Fa.tTremor > 0) {
    if (Fa.tTremor -= a46, $a.tremor) {
      let _ = Math.random() * 6.283;
      x = Math.cos(_) * Fa.tremor, M = Math.sin(_) * Fa.tremor;
    }
  } else Fa.tremor = 0;
  Dm = i || nt in l1 ? Dm + (f - Dm) * Ga(nt === "contagem" ? 1.9 : i ? 9 : 7, a46) : f, U8 += (d - U8) * Ga(7, a46);
  let R = n * r;
  if (Br.fov = Dm, Br.setViewOffset(R, r, hs.dx * R + x, hs.dy * r + M, R, r), Br.lookAt(xT), Math.abs(U8) > 1e-4 && Br.rotateZ(U8), Br.updateMatrixWorld(), t) {
    let _ = v2[1], E = nW(Oe, 1, rW().h, n), g = Um, m = Ga(A, a46);
    (_.seco || !vT) && (_.seco = false, _.p.copy(E.p), _.o.copy(E.o), _.lente = E.lente, _.tombo = -(E.Q.tomba || 0)), _.p.lerp(E.p, m), _.o.lerp(E.o, Ga(A + 3, a46)), _.lente += (E.lente - _.lente) * m, _.tombo += (-(E.Q.tomba || 0) - _.tombo) * m, g.position.copy(_.p), g.fov = _.lente, g.setViewOffset(R, r, 0, hs.dy * r, R, r), g.lookAt(_.o), g.rotateZ(_.tombo), g.updateMatrixWorld();
  }
  if (e) {
    let _ = v2[1], E = oW(_, Oe, _e, a46, s, n), g = nt === "contagem" ? 40 : 9, m = Um;
    _T(E.p), nt === "contagem" && Ki.camera([E.p, E.o]), (_.seco || !vT) && (_.seco = false, _.p.copy(E.p), _.o.copy(E.o)), _.p.lerp(E.p, Ga(g, a46)), _.o.lerp(E.o, Ga(g + 3, a46)), m.position.copy(_.p), m.fov = Dm + 21 * (_.abre - v2[0].abre), m.setViewOffset(R, r, x, M, R, r), m.lookAt(_.o), m.updateMatrixWorld();
  }
  vT = e || t;
}
const blossomImg=new Image(), blossomTex=new mi(blossomImg), stageVisible=[];
blossomTex.colorSpace="srgb";blossomImg.onload=()=>blossomTex.needsUpdate=true;
blossomImg.src=document.querySelector(".vista9").src;
var terrace13
function build13(){
 const root=new Te()
 si.add(root);root.position.z=-.8;root.rotation.y=-.5
 let seed=1328
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const box=(x,y,z,w,h,d,c,a=0)=>ji(new Ss(w,h,d),c,x,y,z,a)
 const blob=(x,y,z,w,h,d,c)=>ji(new vo(1,0).scale(w,h,d),c,x,y,z,rand()*6)
 const pole=(x,y,z,r,R,h,c,angle=0,n=8)=>ji(new Kt(r,R,h,n),c,x,y,z,angle)
 const mesh=(g,m)=>{let item=new k0(g,m);root.add(item);return item}
 function tree(x,z,h){
 const sign=x>0?1:-1
 function limb(a,b,r,s){
 let v=new s0(...a),dir=new s0(...b).sub(v),p=v.addScaledVector(dir,.5)
 ji(new Kt(s,r,dir.length(),7).applyQuaternion(new Re().setFromUnitVectors(new s0(0,1,0),dir.normalize())),'#452232',p.x,p.y,p.z)
 }
 let n=[x+sign*.32,h*.48,z]
 limb([x,-.5,z],n,.46,.27)
 for(let i=0;i<5;i++){
 let q=i*2.4,a=[n[0]+Math.cos(q)*1.1,h*(.54+i*.065),z+Math.sin(q)],b=[x+Math.cos(q)*2.45,h*(.77+i*.079),z+Math.sin(q)*2]
 limb(n,a,.21,.13);limb(a,b,.13,.055)
 for(let k=0;k<7;k++){
 let t=k*2.4,r=rand()*1.65
 blob(b[0]+r*Math.sin(t),b[1]+k*.135,b[2]+r*Math.cos(t),1.08+rand()*.76,.51+rand()*.42,1.6,['#902a58','#bd4160','#df5370','#f47792','#ff95a1','#ffb2ad','#ffd0ba'][k])
 }
 }
 }
 function tower(x,z,h){
 for(let i=0;i<4;i++){
 let w=h*(.32-i*.04),y=h*(.06+i*.205)
 box(x,y,z,w,h*.21,w,'#683143')
 for(let j=-1;j<=1;j++)box(x+j*w*.29,y,z+w*.506,w*.14,h*.09,.05,'#ffb258')
 pole(x,y+h*.135,z,w*.27,w*1.17,h*.118,'#392e4c',.785,4)
 pole(x,y+h*.084,z,w*1.13,w*1.18,h*.016,'#ce7341',.785,4)
 }
 pole(x,h*.945,z,.008,.19,h*.24,'#633348')
 }
 const landscape=Mt0(()=>{
 for(let side of [-1,1])for(let i=0;i<104;i++){let h=rand(),x=2.2+rand()*3.1,z=-3.8+rand()*1.8;blob(x*side,3.3+1.5*h+.23*Math.sin(x*3),z,.24+rand()*.5,.15+rand()*.2,.4,["#c33967","#f56991","#ffb0ba","#ffced0"][Math.floor(h*4)])}
 for(let i=0;i<42;i++){
 let a=i*2.4,r=31+rand()*30
 blob(Math.sin(a)*r,-3,Math.cos(a)*r,11,5+rand()*9,10,i%2?'#a96476':'#825472')
 }
 for(let i=0;i<17;i++){
 let a=i*2.4,r=15+rand()*11
 blob(Math.sin(a)*r,-3,Math.cos(a)*r,7,3+rand()*3.8,6,'#613856')
 }
 tower(-7,-16,6.7);tower(12,-15,8);tower(-16,3,9);tower(4,19,8)
 for(let [x,z,h] of [[-4,-4,4.6],[4,-4.5,4.8],[10,2,6],[-10,1,6],[-6,9,6],[5,10,6],[-10,-11,4.2],[9,-10,4.2]])tree(x,z,h)
 for(let i=0;i<36;i++){
 let a=i*Math.PI/18,r=6.55,s=Math.sin(a),c=Math.cos(a)
 function beam(y,w,h,d,color,da=0){box(Math.sin(a+da)*r,y,Math.cos(a+da)*r,w,h,d,color,a+da)}
 beam(.37,.14,.94,.14,'#652339')
 beam(.83,.19,.1,.19,'#ed9a44')
 beam(.61,1.18,.095,.11,'#ad392d',Math.PI/36)
 beam(.22,1.18,.09,.1,'#943333',Math.PI/36)
 if(i%3===2){
 let x=s*r,z=c*r
 pole(x,1,z,.12,.24,.47,'#34253c')
 box(x,1.39,z,.32,.45,.32,'#ffb038',a)
 box(x,1.39,z,.335,.32,.335,'#fff298',a)
 pole(x,1.74,z,.06,.47,.26,'#30283a',a+.785,4)
 pole(x,1.9,z,.04,.085,.18,'#ffae46')
 }
 }
 for(let i=0;i<180;i++){
 let a=rand()*6.28,r=1.46+rand()*5
 blob(Math.sin(a)*r,.008,Math.cos(a)*r,.04,.007,.024,i%2?'#f98ea4':'#ffbfac')
 }
 })
 // Com a tela em pé a câmera recua para trás da cerca: o que fica entre ela e o lutador não é desenhado.
 const recuo={value:0},paisagem=mesh(landscape,new it({vertexColors:true}))
 paisagem.material.onBeforeCompile=s=>{
 s.uniforms.uRecuo=recuo
 s.vertexShader='varying float vFundo;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvFundo=-mvPosition.z;')
 s.fragmentShader='varying float vFundo;uniform float uRecuo;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>','if(vFundo<uRecuo)discard;\n#include <clipping_planes_fragment>')
 }
 paisagem.onBeforeRender=(r,s,cam)=>{let d=Math.hypot(cam.position.x-root.position.x,cam.position.z-root.position.z);recuo.value=d>5.6?d-2.2:0}
 const ground=mesh(new _o(15,15).rotateX(-Math.PI/2),new JA({map:floor11.material.map,color:0xffc3ac}))
 ground.geometry.attributes.uv.array.forEach((x,i,v)=>v[i]=x*2.45)
 ground.position.y=-.014;ground.receiveShadow=true
 for(let radius of [4.67])mesh(new no(radius,radius+.024,80).rotateX(-Math.PI/2),new it({color:0xf7b856})).position.y=-.005
 const sky=mesh(new fl(94,48,32),new it({side:Pt,fog:false,depthWrite:false,vertexColors:true}))
 let pos=sky.geometry.attributes.position,cols=[]
 for(let i=0;i<pos.count;i++){
 let y=pos.getY(i)/94
 let color=new W0(0xffdb90).lerp(new W0(0xfb8577),Math.min(1,Math.max(0,y*5))).lerp(new W0(0x492e67),Math.max(0,Math.min(1,(y-.12)*2.5)))
 cols.push(color.r,color.g,color.b)
 }
 sky.geometry.setAttribute('color',new et(new Float32Array(cols),3));sky.renderOrder=-5
 let sun=mesh(new fl(2.4,32,16),new it({color:0xfff2b6,fog:false}));sun.position.set(10,8,-36)
 let g=new ue(),arr=new Float32Array(88*9)
 g.setAttribute('position',new et(arr,3))
 let petals=mesh(g,new it({color:0xffc1cb,side:2}));petals.frustumCulled=false
 let fog=new Xu(0xffb886,7,47)
 return function(){
 for(let item of Pm){item.grupo.material.uniforms.uForca.value=.14;item.grupo.material.uniforms.uLuz.value=.12}let t=performance.now()*.001,old=si.fog
 root.visible=true;si.fog=fog
 petals.visible=!$a.leve
 if(petals.visible)for(let i=0;i<88;i++){
 let a=i*2.4+t*.09,r=2+i%6,x=r*Math.sin(a)+Math.sin(i+t)*.4,y=6-(i*.727+t*.43)%6,z=r*Math.cos(a),d=Math.cos(i+t*3)*.035
 arr.set([x-d,y,z-.02,x+d,y+.025,z+.02,x+.03,y-.021,z],i*9)
 }
 g.attributes.position.needsUpdate=true
 let saved=Br.position.clone(),rot=Br.quaternion.clone()
 if(nt==='menu'&&!$a.leve&&!hs.gira){
 let a=.075*Math.sin(.39*t),axis=new s0(0,1,0)
 Br.position.z+=.8;Br.position.applyAxisAngle(axis,a);Br.position.z-=.8;Br.rotateOnWorldAxis(axis,a)
 }
 for(let obj of stageWorld)if(obj.visible){obj.visible=false;stageVisible.push(obj)}
 try{renderStage()}finally{
 root.visible=false;si.fog=old;Br.position.copy(saved);Br.quaternion.copy(rot)
 for(let obj of stageVisible)obj.visible=true;stageVisible.length=0
 }
 }
}
function VT(){
 if(!["menu","vs","visual","torre","resultado"].includes(nt)||qo)return renderStage()
 if(!terrace13)terrace13=build13()
 terrace13()
}
function renderStage() {
  let a46 = nt === "vs";
  if (!a46 && !$8()) {
    uo.render(si, Br);
    return;
  }
  let e = innerWidth, t = innerHeight, o = Math.round(e / 2), r = Math.round(t / 2), n = uo.shadowMap.autoUpdate;
  if (uo.setScissorTest(true), (e < t && !a46 ? [[Br, 0, 0, e, r], [Um, 0, r, e, t - r]] : [[Br, 0, 0, o, t], [Um, o, 0, e - o, t]]).forEach(([s, ...i], c) => {
    a46 && si.background===blossomTex && (blossomTex.repeat.x*=c?1:.5,blossomTex.offset.x+=c?blossomTex.repeat.x:0),uo.setViewport(...i), uo.setScissor(...i), uo.shadowMap.autoUpdate = n && !c, a46 && (_e.b.raiz.visible = Pm[0].grupo.visible = !c, Oe.b.raiz.visible = Pm[1].grupo.visible = !!c, _e.gato && (_e.gato.raiz.visible = !c), Oe.gato && (Oe.gato.raiz.visible = !!c)), uo.render(si, s);
  }), a46) {
    _e.b.raiz.visible = Oe.b.raiz.visible = true;
    for (let s of [_e, Oe]) s.gato && (s.gato.raiz.visible = true);
  }
  uo.shadowMap.autoUpdate = n, uo.setScissorTest(false), uo.setViewport(0, 0, e, t);
}
var vs0 = new ar(26, 1, 0.1, 60), xs0 = new W0();
function VW(a46, e, { y: t = 1.35, d: o = 6.6, a: r = 0.45, fov: n = 26, fundo: s = "#23244a", gato: i = null } = {}) {
  let c = i === "so" && _e.gato, l = i && _e.gato, A = _e.b, p = a46.width, u = a46.height, d = uo.getPixelRatio(), f = A.roupa || A.visual, x = si.children.filter((h) => h.visible && h !== A.raiz && !(l && h === l.raiz) && !h.isLight), [M, R] = [si.background, uo.shadowMap.autoUpdate], _ = c ? c.raiz : A.raiz, E = _.rotation.y + r, g = _.position, m = vs0, b = A.raiz.visible;
  if (e !== f && A.vestir(e), x.forEach((h) => {
    h.visible = false;
  }), A.raiz.visible = !c, l) for (let h of l.vivos) h.peca.mostra && h.f(h.o, l.t, l, 0, h);
  si.background = xs0.set(s), uo.shadowMap.autoUpdate = false, m.fov = n, m.aspect = p / u, m.position.set(g.x + Math.sin(E) * o, g.y + t + 0.12, g.z + Math.cos(E) * o), m.lookAt(g.x, g.y + t, g.z), m.updateProjectionMatrix(), uo.setViewport(0, 0, p / d, u / d), uo.setScissor(0, 0, p / d, u / d), uo.setScissorTest(true), uo.render(si, m), a46.getContext("2d").drawImage(uo.domElement, 0, uo.domElement.height - u, p, u, 0, 0, p, u), uo.setScissorTest(false), uo.setViewport(0, 0, innerWidth, innerHeight), uo.shadowMap.autoUpdate = R, si.background = M, A.raiz.visible = b, x.forEach((h) => {
    h.visible = true;
  }), e !== f && A.vestir(f);
}
function UW(a46) {
  if (nt === "pausa") return;
  if (Fa.parada > 0) {
    let p = Math.min(Fa.parada, a46);
    Fa.parada -= p, a46 -= p;
    let u = Fa.abalado?.b;
    if (Fa.parada > 1e-6) {
      u && (u.vibra = u.vibra > 0 ? -0.03 : 0.03, u.corpo.position.x = u.vibra);
      return;
    }
    if (Fa.parada = 0, u && (u.corpo.position.x = 0), a46 < 1e-5) return;
  }
  Oe.focoClone=null;desfazContato(_e.b);desfazContato(Oe.b);
  for (let p of D4.splice(0)) p.s -= a46, p.s <= 0 ? p.f() : D4.push(p);
  let e = /entrada|contagem/.test(nt);
  e && Ki.passo(a46), nt === "finaliza" && FA.passo(a46), qo && ds0(a46);
  let t = /entrada|contagem|luta|intro|fim|finaliza|vs/.test(nt) || !!qo, o = /menu|visual|torre|resultado/.test(nt) && !qo;
  if (x2() ? QG(_e, 0) : (_e.mov.copy(qo ? qo.mov : e ? Ki.mov(_e) : de()), _e.segura = _e.defende = false), _e.foco = t, Yn || qo) {
    let p = qo ? "parado" : LM.rival;
    p === "luta" ? JG(a46) : (Oe.mov.set(0, 0, 0), Oe.foco = true, Oe.defende = p === "defende" && !Oe.ocupado, p === "defende" && Oe.eras < -1.5 && (Oe.en = Math.min(100, Oe.en + 60 * a46))), Oe.eras < -1.5 && !Oe.marcas && !Oe.poca && (Oe.hp = Math.min(Oe.teto, Oe.hp + Oe.nat.vida * 0.4 * a46)), Oe.eras < -4 && (Oe.selado = 0);
    let u = Oe.nat.vida * (ni ? 0.7 : 0.25);
    Oe.hp < u && (Oe.hp = u, Oe.selado = Math.min(Oe.selado, Oe.nat.vida - u)), _e.en = Math.min(100, _e.en + 14 * a46), p === "luta" && _e.hp < _e.nat.vida * 0.3 && (_e.hp = _e.teto);
  } else yr ? (Oe.foco = t, x2() ? QG(Oe, 1) : (Oe.mov.set(0, 0, 0), Oe.segura = Oe.defende = false)) : JG(a46);
  e && Oe.mov.copy(Ki.mov(Oe)), Ru() && !yr && Ms0(Oe, a46);
  let r = Oe.hp;
  _e.passo(a46), Oe.passo(a46), _e.aura.passo(a46, _e), Oe.aura.passo(a46, Oe);
  seguraGarganta(_e,Oe);seguraGarganta(Oe,_e);
  let n = Math.max(0, r - Oe.hp);
  if (nt === "luta" && (fs.tempo += a46, fs.dano += n, ni && !qo && (ni.dano += n, fs0(a46))), o) {
    let p = _u();
    if (p && !p.morto && !p.tonto && !p.b.acao && (nt === "resultado" ? (p.descanso = (p.descanso || 0) + a46) > 1.6 && (p.descanso = 0, Y8(p)) : p.b.fazer("pose")), p && nt !== "resultado") {
      let u = p.acao === "pose" ? Ga(5, a46) : 0;
      p.p.x -= p.p.x * u, p.p.z += (-0.8 - p.p.z) * u, p.dir += Z1(0, p.dir) * u;
    }
  }
  Ru() && Rs0(a46);
  let s = Oe.p.clone().sub(_e.p);
  s.y = 0;
  let i = s.length();
  i < 1e-3 && (s.set(0, 0, 1e-3 * (_e.dir > 1.57 || _e.dir < -1.57 ? -1 : 1)), i = 1e-3);
  let c = _e.nat.raio + Oe.nat.raio - Math.max(_e.junto, Oe.junto), l = (p) => p.buf?.fly || p.codigo?.foraDeFase, A = Math.max(_e.codigo?.tFase || 0, Oe.codigo?.tFase || 0);
  i < c && !l(_e) && !l(Oe) && !(Ru() && (_e.tDash > 0 || Oe.tDash > 0)) && Math.abs(Oe.p.y - _e.p.y) < (Ru() ? 1.05 : 1.8) && !Oe.morto && !_e.morto && !_e.guiado && !Oe.guiado && !_e.pego && !Oe.pego && !_e.vulto && !Oe.vulto && (s.multiplyScalar((c - i) / i / 2 * (Ru() && Math.abs(Oe.p.y - _e.p.y) > 0.05 ? 0.22 : A > 0 ? 0.24 : 1)), Oe.p.add(s), _e.p.sub(s)), nt === "luta" && !Yn && (_e.morto || Oe.morto) && ss0(), RT -= a46, RT <= 0 && Lu && (Lu = 0), MT -= a46, MT <= 0 && k8 && (k8 = 0), ci.passo(a46);
}
function Ms0(a46, e) {
  let t = a46.mov;
  Math.abs(t.x) > 0.05 && Math.abs(t.z) < 0.25 && (t.z = Math.sin(Fm * 2.3) * Math.abs(t.x) * 0.9), t.x = 0;
}
function Rs0(a46) {
  let e = mG(innerWidth / innerHeight), [t, o] = _e.p.z < Oe.p.z ? [_e, Oe] : [Oe, _e];
  for (let n of [_e, Oe]) n.tDash > 0 && Math.abs(n.dirDash.x) > 0.01 && n.dirDash.set(0, 0, Math.sign(Math.abs(n.dirDash.z) > 0.3 ? n.dirDash.z : n.p.z - n.rival.p.z) || 1), n.p.x -= n.p.x * Ga(nt === "luta" ? 26 : 5, a46), n.v.x = n.emp.x = 0;
  let r = o.p.z - t.p.z - e;
  if (r > 0) {
    let n = Math.max(0, -(t.v.z + t.emp.z)) + 0.01, s = Math.max(0, o.v.z + o.emp.z) + 0.01, i = n / (n + s);
    t.p.z += r * i, o.p.z -= r * (1 - i);
  }
}
var pM = (a46, e) => {
  ta(a46).style.transform = `scaleX(${Vt(e, 0, 1)})`;
}, G8 = [100, 100], iW = [100, 100], cW = ["0", "0"], lW = ["0", "0"], AW = ["", ""], pW = [null, null], T4 = de(), Ss0 = (a46) => {
  let e = a46.nat;
  return a46.buf?[a46.buf.mark,a46.buf.life/6,a46.buf.mark>=3]:a46.postura && a46.codigo ? a46.codigo.cargas() : e.sincronia ? [a46.sinc, a46.sinc ? a46.tSinc / e.sincronia.dura : 0, a46.sinc >= e.sincronia.max] : e.nega ? [a46.tNega > 0 ? Math.floor(3 * (1 - a46.tNega / a46.tNegaMax)) : 3, a46.tNega > 0 ? 1 - a46.tNega / a46.tNegaMax : 1, !(a46.tNega > 0)] : e.harmonia ? [a46.harmonia, a46.harmonia ? a46.tHarmonia / e.harmonia.dura : 0, a46.harmonia >= e.harmonia.max] : a46.coro ? [a46.coro.minhas.length, a46.coro.minhas.length ? Math.max(...a46.coro.minhas.map((t) => 1 - t.t / t.dura)) : 0, !!a46.coro.par] : e.aneis ? [Math.floor(a46.aneis / 2), a46.aneis ? a46.tAnel / e.aneis.dura : 0, a46.aneis >= e.aneis.max] : e.brasaLatente ? [a46.zonas.length, a46.zonas.length ? Math.max(0, 1 - Math.min(...a46.zonas.map((t) => t.t)) / e.brasaLatente.dura) : 0, a46.zonas.length >= e.brasaLatente.max] : e.impeto ? [Math.ceil(a46.impeto / 2 - 0.01), a46.impeto / e.impeto.max, a46.impeto >= e.impeto.max] : e.infecta ? [Math.ceil((a46.rival?.infeccao || 0) * 0.75 - 0.01), (a46.rival?.tInfeccao || 0) / e.infecta.dura, a46.rival?.infeccao >= e.infecta.max] : e.capacitor ? [a46.reserva, a46.reserva / e.capacitor.max, a46.reserva >= e.capacitor.max] : e.pavor ? [Math.ceil((a46.rival?.pavor || 0) * 0.6), (a46.rival?.tPavor || 0) / e.pavor.dura, a46.rival?.pavor >= e.pavor.max] : e.peso ? [Math.min(3, Math.ceil(a46.peso / e.peso.max * 3 - 0.35)), a46.peso / e.peso.max, a46.peso >= e.peso.max] : e.calor ? [a46.tNova > 0 ? 3 : Math.floor(a46.calor / 33.4), a46.tNova > 0 ? a46.tNova / e.calor.nova : a46.calor / 100, a46.tNova > 0] : e.vapor ? [a46.pressao, a46.tPressao / e.vapor.dura, a46.pressao >= e.vapor.max] : e.petala ? [Math.ceil((a46.rival?.petalas || 0) * 0.6), (a46.rival?.tPetala || 0) / e.petala.dura, a46.rival?.petalas >= e.petala.avisa] : e.fenda ? [a46.rival?.fendas || 0, (a46.rival?.tFenda || 0) / e.fenda.dura, a46.rival?.fendas >= e.fenda.max] : e.baluarte ? [a46.carregado ? 3 : a46.blocos, a46.carregado || a46.blocos ? 1 : 0, a46.carregado] : e.navalha ? [a46.navalha >= e.navalha.max ? 3 : Math.min(3, a46.fios % e.navalha.cada || (a46.navalha ? 3 : 0)), a46.tFio / ST, a46.navalha > 0] : e.frenesi ? [a46.frenesi, a46.frenesi / e.frenesi.max, a46.frenesi >= e.frenesi.max] : e.troca ? [a46.postura + 1, a46.tAparo > 0 ? 1 : 1 - a46.tTroca / (e.troca.espera / 60), a46.embalo > 0 || a46.tAparo > 0] : e.presenca ? [a46.rival?.intimidado > 0 ? 3 : 0, (a46.rival?.intimidado || 0) / e.presenca.dura, a46.rival?.intimidado > 0] : e.condutor ? [a46.raios, a46.raios ? a46.tRaio / e.condutor.dura : 0, a46.eletrico] : [0, 0, false];
}, ys0 = (a46, e) => {
  let t = a46.nat;
  return t.foto==="detona"?!!a46.codigo?.fire:t.foto==="polar"?a46.tEsperaH<=0:a46.buf?!!a46.buf.mark:a46.codigo && a46.postura ? true : t.nega ? !(a46.tNega > 0) : a46.coro ? !t.harmonia || a46.harmonia > 0 : t.acido ? a46.rival?.marcas > 0 : t.troca ? a46.embalo > 0 || a46.tAparo > 0 : a46.id === "bruto" || e > 0;
}, Ls0 = ["hp1", "at1", "en1", "fi1", "ac1", "pr1", "pt1"].map((a46) => [a46, a46 + "b"]), HW = XG();
function _s0(a46) {
  let e = a46.cadeia, t = ta("#botoes [data-a=habilidade]");
  t.classList.toggle("vazio", a46.tEsperaH > 0 || a46.en < (e ? a46.kit.H[e].custo : a46.custoH));
  {
    let o = a46.tEsperaH > 0 && !a46.coro?.par ? "" + Math.ceil(a46.tEsperaH) : "";
    (t.dataset.espera || "") !== o && (o ? t.dataset.espera = o : delete t.dataset.espera);
  }
  if (t.classList.toggle("elo", !!a46.coro?.par || e > 0 && a46.en >= (a46.kit.H[e]?.custo ?? 99)), a46.coro || a46.codigo) {
    a46.coro?.par && t.classList.remove("vazio");
    let o = mE(a46), r = t.querySelector("img");
    r.src !== o && (r.src = o);
  }
  t.classList.toggle("ready10",!t.classList.contains("vazio"));
  if (ta("#botoes [data-a=esquiva]").classList.toggle("vazio", a46.en < nx.esquiva), ta("#botoes [data-a=forte]").classList.toggle("elo", a46.forca >= 1), a46.nat.troca) {
    let o = ta("#botoes [data-a=troca]");
    +o.dataset.vai !== (a46.postura + 1) % 3 && OA(), o.classList.toggle("vazio", a46.tTroca > 0 && a46.tAparo <= 0), o.classList.toggle("elo", a46.tAparo > 0);
  }
}
const hit10=[0,1].map(i=>{
 const label=document.createElement("div");label.className="counter10"+(i?" right":"");label.hidden=true;ta("#hud").append(label);
 return {label,bar:ta(i?"#vidab":"#hud .vida"),time:0,window:0,hold:0,life:0}
});
function message10(i,reply){
 if(nt!=="luta"||Yn)return;
 let h=hit10[i],el=h.label;h.window=reply?0:.85;h.time=1.05;
 el.textContent=reply?"Contra-ataque":"Aparo perfeito";el.classList.toggle("reply10",reply);
 el.hidden=false;
 if(!$a.leve&&!lowMotion9.matches)el.animate([{transform:"translateY(5px)",opacity:.3},{transform:"none",opacity:1}],{duration:145})
}
function follow10(i){
 if(hit10[i].window>0)message10(i,true);
 hit10[1-i].window=0
}
const readouts=[0,1].map(n=>{const label=document.createElement("span");label.className="meterPct side"+n;ta("#hud").append(label);return label});
const chains=[0,1].map(i=>{let el=document.createElement("div");el.className="chain"+(i?" right":"");el.hidden=true;el.innerHTML="<b></b> golpes";ta("#hud").append(el);return el});
function chain(el,v){if(el.lastScore===v)return;el.lastScore=v;el.hidden=v<2;el.classList.toggle("big10",v>=5);if(v>=2){el.firstChild.textContent=v;if(!$a.leve&&!lowMotion9.matches)el.animate([{transform:"scale(1.24)"},{transform:"scale(1)"}],{duration:150})}}
function Es0(a46) {
 chain(chains[0],Lu);chain(chains[1],k8);
  if ($n.classList.contains("placar")) for (let [r, n] of Ls0) {
    let s = ta("#" + r), i = ta("#" + n), c = s.style.transform, l = s.getAttribute("class");
    i.style.transform !== c && (i.style.transform = c), l !== i.getAttribute("class") && i.setAttribute("class", l);
  }
  if ([_e, Oe].forEach((r, n) => {
    let s = r.nat.foto || r.id; if(AW[n]!==s && r.codigo)ta("#quem"+n).textContent=(yr?"J"+(n+1)+" ":"")+(r.postura?(ea.kaelen?.posturas?.[r.postura]?.postura||r.nat.nome):r.nat.nome);
    AW[n] !== s && (sV(ta("#cara" + n), AW[n] = s), ta("#hud").style.setProperty("--en" + n, l4[s]));
    let i = r.hp / r.nat.vida * 100;
    const sign=hit10[n],live=nt==="luta";
    if(live){
      if(sign.time>0){
        sign.time-=a46;sign.window-=a46;
        sign.label.classList.toggle("lower10",!chains[n].hidden);
        if(sign.time<=0)sign.label.hidden=true;
      }
      if(i<sign.life)sign.hold=.14;else sign.hold=Math.max(0,sign.hold-a46);
    }else if(nt!=="pausa"){
      sign.time=sign.window=sign.hold=0;if(!sign.label.hidden)sign.label.hidden=true
    }
    sign.life=i;
    const ready=!!r.coro?.par||(r.tEsperaH<=0&&r.en>=(r.cadeia?r.kit.H[r.cadeia]?.custo:r.custoH));
    if(ready!==sign.ready){sign.ready=ready;sign.bar.classList.toggle("ready10",ready)}

    const value=Math.max(0,Math.ceil(i)),pct=readouts[n];
    if(pct.prev!==value){pct.prev=value;pct.textContent=value+"%";pct.classList.toggle("critical",value<=25);ta(n?"#vidab":"#hud .vida").classList.toggle("danger",value<=25)}
    if (G8[n] = i > G8[n] ? i : G8[n] + (i - G8[n]) * Ga(4, sign.hold>0?0:a46), pM("#hp" + n, i / 100), iW[n] !== (r.firmeza | 0)) {
      iW[n] = r.firmeza | 0;
      let x = ta("#fi" + n);
      x.style.transform = `scaleX(${r.firmeza / 100})`, x.classList.toggle("on", r.firmeza < 99);
    }
    pM("#at" + n, G8[n] / 100), HW.passo(n, r, a46), pM("#en" + n, r.en / 100);
    let c = r.marcas + (r.poca ? "+" : "");
    if (cW[n] !== c) {
      cW[n] = c;
      let x = ta("#ac" + n);
      x.className = "acido n" + r.marcas, ta("#hp" + n).classList.toggle("corroi", r.marcas > 0 || !!r.poca);
    }
    let [l, A, p] = Ss0(r), u = ys0(r, l), d = HU(r, u);
    let xPass=ta("#pas"+n),statusPass=r.buf?(+!!r.buf.mark+2*!!r.buf.dash+4*!!r.buf.sale):-1;
 if(xPass.corteState!==statusPass){
   xPass.corteState=statusPass;
   if(!xPass.corteExtras&&r.buf){
     xPass.corteExtras=[1,2].map(idx=>{let im=document.createElement("img");im.className="passiva extraCorte";im.alt=idx===1?"Riso Fora de Hora":"Último Aplauso";im.style.setProperty("--ind",idx);xPass.after(im);return im})
   }
   xPass.classList.toggle("sinalCorte",!!r.buf);
   for(const id of (n?["pts2","ac1b"]:["pts0","ac0"]))ta("#"+id).classList.toggle("bufDesloca",!!r.buf);
   xPass.alt=r.buf?"Marca do Banquete":"";
   xPass.corteExtras?.forEach((im,j)=>{
     im.hidden=!r.buf;
     if(!r.buf)return;
     let idx=j+1,active=!!(statusPass&(1<<idx));
     im.src=(active?bufOn:bufOff)[idx];im.classList.toggle("acesa",active)
   })
 }
    if (pW[n] !== d + u) {
      pW[n] = d + u;
      let x = ta("#pas" + n);
      x.hidden = false, x.src = d, x.classList.toggle("acesa", u);
    }
    let f = r.id + l + p + "|" + Math.ceil(A * 80);
    lW[n] !== f && (lW[n] = f, ta("#pr" + n).setAttribute("class", `pressao ${r.nat.estilo} n${l}${p ? " cheio" : ""}`), pM("#pt" + n, A));
  }), _s0(wT(sr.deToque() === 1 ? 1 : 0)), $n.classList.contains("placar")) return;
  Oe.b.osso("Head", T4), T4.y += Oe.nat.peso ? 1.12 : 0.52, T4.project(Br);
  let e = ta("#alvo"), t = T4.z > 1 || Math.abs(T4.x) > 1.1, o = nt === "fim" && xc?.rosto && Oe !== Om;
  e.style.opacity = o ? 1 : t || !/luta|intro/.test(nt) ? 0 : 1, e.style.transform = o ? `translate(${innerWidth / 2}px,${innerHeight * 0.84}px) translate(-50%,-100%) scale(2.3)` : `translate(${((T4.x + 1) / 2 * innerWidth).toFixed(1)}px,${(Math.max(0.03, (1 - T4.y) / 2) * innerHeight).toFixed(1)}px) translate(-50%,-100%)`;
}
function Ts0(a46) {
  let e = xc;
  if (!e || nt !== "fim") return 1;
  e.t += a46;
  let t = Vt((e.t - e.dura) / 0.4, 0, 1);
  return 0.16 + 0.1 * Vt(e.t / e.dura, 0, 1) + 0.74 * t * t * (3 - 2 * t);
}
function GW(a46) {
  let e = ($a.lento && !/entrada|contagem/.test(nt) && !(nt in l1 && !qo) ? a46 * 0.25 : a46) * Ts0(a46), t = Fa.parada > 0;
  UW(e);
  let o = _e.volta || Oe.volta, r = o?.parado ? Math.max(0.05, 1 - o.t * 6) : 1;
  er.telaParada(!!o?.parado), er.passo(nt === "pausa" ? 0 : (t ? e * 0.35 : e) * r, Jo + 1), BT(a46);
}
var uW = performance.now(), qs0 = de();
function WW(a46) {
  requestAnimationFrame(WW);
  let e = Math.min(0.05, (a46 - uW) / 1e3);
  uW = a46, Fm += e, sr.passo(e), window.__arena?.congela ? BT(e) : GW(e), yu(Fm, nt === "finaliza" ? FA.foco() : /entrada|contagem/.test(nt) ? Ki.foco() : nt in l1 && !qo && nt !== "vs" ? _u().p : yr || nt === "vs" || Mc() !== "padrao" ? qs0.copy(_e.p).add(Oe.p).multiplyScalar(0.5) : _e.p, yr || Mc() !== "padrao" ? _e.p.distanceTo(Oe.p) / 2 + 3 : 0), ms0(Fm), gs0(e), Es0(e), Qn0(), extra11 ? extra11.draw(e) : VT();
}
addEventListener("visibilitychange", () => {
  document.hidden && nt === "luta" && TM(), document.hidden ? bn?.suspend().catch(() => {
  }) : bn && ET();
});
var fM = async (a46, e = ez) => {
  let t = document.getElementById("m-" + a46), o = lM(t.textContent);
  return t.remove(), e(MG(o));
}, NW = { bufo:"personagem-bufo",byakuro:"personagem-byakuro",kaelen: OG, vael: FG, original: SG, espantalho: UG, bruto: yG, behemoth: CG, septico: LG, peste: DG, vanguarda: _G, imperial: TG, automato: qG, cronos: GG, laminar: WG, lord: EG, lobisomem: NG, anubis: wG, trovao: kG, arauto: VG, sombra: $G, chamas: jG, eclipse: PG, almas: zG }, ws0 = {};
function qM(a46) {
  return ws0[a46] ??= Promise.all([fM(NW[a46]), ...a46 === "kaelen" ? [fM(IG),fM(BG),fM("personagem-detona"),fM("personagem-polar")] : []]).then(([e, t, o, detona, polar]) => {
    t && Object.assign(z4, { colosso: t, espectro: o,detona,polar });
    let r = e.catalogo, n = e.enfeites = JE[a46];
    ea[a46].gato && Object.assign(r, Az());
    for (let s in n) (r[s] ??= []).push(...n[s].map((i) => ({ slot: s, opcao: i.op, rotulo: i.rotulo })));
    z4[a46] = e, zA[a46] && jW(a46, zA[a46]);
  });
}
{
  let a46 = [.../* @__PURE__ */ new Set([Io.eu, Io.rival])];
  Fs.quem(a46);
  for (let [e, t] of a46.entries()) await Fs.passo(`Acordando ${ea[t].nome}\u2026`, 0.3 + 0.24 * e), await qM(t), Fs.pronto(t);
}
function jW(a46, e) {
  if(a46==="bufo"&&("laminas" in e||!e.metal)&&e.junta==="#291829")e.junta="#861128";
  let t = Object.values(ea[a46].conjuntos)[0], o = z4[a46].catalogo, r = a46 === "original" && ("elmo" in e || "metal" in e);
  for (let n of Object.keys(e)) {
    if (!(n in t)) {
      delete e[n];
      continue;
    }
    let s = e[n];
    !s || typeof s != "object" || n === "aura" || n === "pintura" || (r && (s.cor = null), s.op && !o[n]?.some((i) => i.opcao === s.op) && Object.assign(s, mM(t[n])));
  }
  if (r) for (let n of ["pele", "rosto", "junta"]) e[n] = t[n];
  return Object.assign(e, { ...mM(t), ...e });
}
await Fs.passo("Montando a arena\u2026", 0.86);
var kW = qB({ cena: si, fx: er, som: vn, jogo: Fa, modelos: z4, gato: await fM(HG, lz) });
_e = new kW(Io.eu, zA[Io.eu]);
Oe = new kW(Io.rival, ea[Io.rival].rival);
OA();
_e.rival = Oe;
Oe.rival = _e;
Fa.heroi = _e;
function XW(a46, e) {
  let t = a46 ? ++k8 : ++Lu;
  if (a46 ? MT = ST : RT = ST, nt === "luta") {
    let o = a46 ? "maior2" : "maior";
    fs[o] = Math.max(fs[o] || 0, t);
  }
}
var $W = (a46, e) => {
  sr.vibra(a46, e?.forte ? 0.25 : 0, e?.forte ? 0.5 : 0.35, e?.forte ? 120 : 60), sr.vibra(1 - a46, e?.forte ? 1 : 0.4, 0.6, e?.forte ? 260 : 130);
};
_e.aoEnxame=()=>{if(Yn&&!qo&&nt==="luta")ci.acertou("H")};
_e.aoAcertar = (a46) => {follow10(0);
  if (XW(0, a46), $W(0, a46), Yn) {
    let e = /^habilidade(\d?)/.exec(_e.acao || "");
    if(!_e.buf||a46?.via&&a46.via!=="clone")ci.acertou(a46?.via || "H".repeat(e ? +(e[1] || 1) : _e.etapa + 1));
  }
  $a.vibra && $n.classList.contains("toque") && !$n.classList.contains("no-controle") && navigator.vibrate?.(a46?.forte ? 35 : 14);
};
Oe.aoAcertar = (a46) => {follow10(1);
  yr && XW(1, a46), $W(1, a46);
};
Oe.aoTrocar = () => yr && OA();
Oe.semEnergia = () => {
  if (!yr) return;
  let a46 = ta("#vidab");
  a46.classList.remove("falta"), a46.offsetWidth, a46.classList.add("falta");
};
_e.aoTrocar = (a46) => {
  OA(), ci.trocou(a46);
};
_e.aoVirar = () => {
  Yn && ci.acertou("H");
};
Oe.aoAparar = () => message10(1,false);
_e.aoAparar = () => {message10(0,false);
  fs.aparos = (fs.aparos || 0) + 1;
};
_e.semEnergia = () => {
  let a46 = ta(".vida");
  a46.classList.remove("falta"), a46.offsetWidth, a46.classList.add("falta");
};
ci = sG({ get heroi() {
  return _e;
}, get rival() {
  return Oe;
}, get vencedor() {
  return yM;
}, get estado() {
  return nt;
}, get combo() {
  return Lu;
}, get combo2() {
  return k8;
}, escolha: Io, visuais: zA, modelos: z4, atualiza: jW, opcoes: $a, recordes: jo, NIVEIS: X8, ANDARES: N8, palco: hs, le: P4, grava: CA, guarda: TT, som: vn, modo: ii, iniciar: Bm, comCarga: eW, abrirMenu: rl, continuar: IT, troca: ps0, andares: OT, avisa: PA, ensaia: OW, cutuca: IW, soGato: _W, fotografa: VW, naTela: LT, vetor: () => de(), milhar: zm, treino: LM, ensaiando: () => !!qo, relogio: hs0, toque: () => $n.classList.contains("toque"), salvaOpcoes: () => {document.body.classList.toggle("light9",!!$a.leve);
  CA("arena-personagem-opcoes", $a), EW();
}, salvaRecordes: () => CA("arena-personagem-recordes", jo), jogs: sr, VISOES: fG, get dupla() {
  return yr;
}, visao: Mc, poeVisao(a46) {
  $a[yr ? "visao2" : "visao"] = a46, CA("arena-personagem-opcoes", $a), Su.corta(), ii(nt), /luta|pausa/.test(nt) && us0();
}, duelo: (a46 = false) => {
  yr = a46, a46 && sr.arruma(), ii("vs"), yT();
}, arma: (a46) => !_e.nat.posturas || _e.postura === a46 || _e.codigo ? false : (_e.coro && _e.coro.descola(_e.postura), _e.assume(a46), _e.coro ? er.trocaAlma(_e.b, a46) : er.troca(_e.b, a46), nt !== "luta" && _e.b.fazer("pose"), OA(), true), gesto: (a46) => {
  _e.b.fazer("gesto_" + a46), vn("provoca");
}, mostraAndar: (a46) => eW(a46.id, () => {
  nt === "torre" && (Oe.vira(a46.id, a46.visual), EM(Oe), Oe.b.fazer(Oe.b.acoes.gesto_vitoria ? "gesto_vitoria" : "gesto_propria"));
}) });
EW();
rl();
await Fs.passo("Acendendo as tochas\u2026", 0.98, 1.8);
WW(performance.now());
Vm.add(Io.eu);
await Fs.some();
var extra11=(()=>{
const people={},$=s=>document.querySelector(s);
`original|Tenta me arrancar do chão.
espantalho|Até os corvos estão rindo.
bruto|Quebra essa guarda!
behemoth|Cuidado com a avalanche.
septico|Já sentiu o gosto?
peste|Tenho seu diagnóstico.
vanguarda|Mostre sua estratégia.
imperial|De joelhos!
automato|Erro de cálculo.
cronos|Seu tempo acabou.
laminar|Sua guarda tem uma falha.
lord|Conheça minha lâmina.
lobisomem|Ouvi seu medo.
anubis|Sua alma pesa demais.
trovao|Tente acompanhar!
arauto|Vou devolver em dobro.
sombra|Escolha sua arma.
almas|Ouça os que caíram.
chamas|Aqueceu o bastante?
eclipse|Apague a última luz.
vael|Olhe para o vazio.
kaelen|Ainda tenho outra forma.
zero|Do zero, outra vez.
colosso|Aguenta o impacto?
espectro|Acerte se puder.
bufo|Cadê os aplausos?
byakuro|Minha espada já escolheu.
detona|Começou a contagem!
polar|Congele aí.`.split('\n').forEach((line,i)=>{let [id,call]=line.split('|');people[id]={id,call,i}})
let data={gold:0,win:0,combo:0,parry:0,seen:0,got:[],own:[0],wear:0,stage:0},key='afternoon11'
try{Object.assign(data,JSON.parse(localStorage.getItem(key)))}catch{}
function save(){document.body.dataset.tint=data.wear;try{localStorage.setItem(key,JSON.stringify(data))}catch{}}
const profiles=r=>people[r.nat.foto]||people[r.id]||people.original
const feuds=[
['original','espantalho','Uma faísca e a floresta acaba.','Nem toda raiz teme o fogo.'],
['bruto','behemoth','Quem vai rachar primeiro?','A arena.'],
['sombra','almas','Quantas almas você roubou?','Ainda falta a sua.'],
['vael','kaelen','O vazio devora todas as formas.','Então vou criar outra.'],
['chamas','trovao','O fogo chega primeiro.','Só depois do relâmpago.'],
['laminar','lord','Você me ensinou esse corte.','Mas guardei a defesa.'],
['anubis','vael','Até o vazio será julgado.','Pese o que não existe.'],
['vanguarda','imperial','Não sirvo mais à coroa.','Então defenda sua liberdade.'],
['peste','septico','Achei a cura.','Já sofri mutação.'],
['automato','cronos','Seu relógio atrasou.','Eu decido a hora.'],
['arauto','eclipse','Sua luz está sumindo.','A tempestade também passa.'],
['bufo','lobisomem','Quer buscar a bolinha?','Corra.'],
['byakuro','lord','Uma mão basta.','Então perca a outra.']]
function line(a,b){let f=feuds.find(x=>a!==b&&x.slice(0,2).includes(a)&&x.slice(0,2).includes(b));return f&&f[f[0]===a?2:3]}
