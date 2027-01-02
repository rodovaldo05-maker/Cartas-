function MG(a46) {
  let e = new DataView(a46.buffer, a46.byteOffset), t = xG(a46, 8, new Uint8Array(e.getUint32(0, true))), o = new DataView(t.buffer, t.byteOffset).getUint32(0, true), { j: r, n, a: s, r: i } = JSON.parse(new TextDecoder().decode(t.subarray(4, 4 + o))), c = new TextEncoder().encode(JSON.stringify(r)), l = c.length + 3 & -4, A = n + 3 & -4, p = new ArrayBuffer(28 + l + A), u = new DataView(p), d = new Uint8Array(p), f = 28 + l, x = 4 + o;
  [1179937895, 2, p.byteLength, l, 1313821514].forEach((M, R) => u.setUint32(R * 4, M, true)), d.fill(32, 20, 20 + l), d.set(c, 20), u.setUint32(20 + l, A, true), u.setUint32(24 + l, 5130562, true);
  for (let [M, R, _, E, g, m] of s) {
    let b = m ? 4 : g;
    for (let h = 0; h < E; h++) {
      let v = f + M + h * g, S = 0;
      if (b === 1) for (let L = 0; L < _; L++, v += R) d[v] = S = S + t[x + L] & 255;
      else {
        let L = x + _, T = L + _, q = T + _;
        for (let D = 0; D < _; D++, v += R) {
          let w = b === 4 ? t[x + D] | t[L + D] << 8 | t[T + D] << 16 | t[q + D] << 24 : t[x + D] | t[L + D] << 8;
          S = S + (w >>> 1 ^ -(w & 1)) | 0, m ? u.setFloat32(v, S / m, true) : b === 4 ? u.setInt32(v, S, true) : u.setUint16(v, S & 65535, true);
        }
      }
      x += _ * b;
    }
  }
  x = 8 + e.getUint32(4, true);
  for (let [M, R] of i) d.set(a46.subarray(x, x + R), f + M), x += R;
  return p;
}
var B8 = (a46) => document.querySelector(a46), fT = ["Defender no instante do golpe \xE9 um aparo: ele deixa o rival aberto.", "O agarr\xE3o passa pela guarda. A esquiva escapa do agarr\xE3o.", "Segure o golpe forte para carregar. Cheio, ele quebra a guarda.", "A barra de baixo \xE9 a energia: bater e aparar enchem, a habilidade gasta.", "Cada lutador tem a pr\xF3pria sequ\xEAncia de golpes. As provas do treino ensinam todas.", "Provocar at\xE9 o fim rende energia, se ningu\xE9m interromper.", "Dois jogadores no mesmo aparelho: ligue um controle e abra o Duelo.", "Golpes seguidos ferem cada vez menos. Varie as sequ\xEAncias.", "No guarda-roupa, cada corpo tem pe\xE7as, pinturas e auras s\xF3 dele."], Cm = () => new Promise((a46) => {
  let e = false, t = () => {
    e || (e = true, a46());
  };
  requestAnimationFrame(() => setTimeout(t)), setTimeout(t, 120);
});
document.querySelector("#title9").src=document.querySelector(".cg-marca img").src; const lowMotion9=matchMedia("(prefers-reduced-motion: reduce)");let selected9=0;function RG() {
  let a46 = B8("#carrega"), e = B8("#cg-fila"), t = B8("#cg-diz"), o = B8("#cg-barra"), r = B8("#cg-dica"), n = {}, s = Math.floor(Math.random() * fT.length), i = 0, c = () => {
    a46.classList.contains("falhou") || (r.textContent = fT[s++ % fT.length]);
  }, l = (p) => {
    a46.className = p, a46.hidden = false, p !== "mini" && c();
  }, A = (p, u = 0.3) => {
    o.style.transition = `transform ${u}s ease-out`, o.style.transform = `scaleX(${p})`;
  };
  return { respira: Cm, abre() {
    l(""), i = setInterval(c, 4200);
  }, quem(p) {
    e.replaceChildren(...p.map((u) => {
      let d = n[u] = document.createElement("span");
      return d.append(dm(u)), d;
    }));
  }, async passo(p, u, d) {
    t.textContent = p, A(u, d), await Cm();
  }, pronto(p) {
    n[p]?.classList.add("on");
  }, async some() {
    clearInterval(i), A(1, 0.12), await Cm(), a46.classList.add("sai"), setTimeout(() => {
      a46.classList.contains("sai") && (a46.hidden = true, e.replaceChildren());
    }, 380);
  }, async luta(p, u, d) {
    l("luta"), e.replaceChildren(...[p, u].map((f, x) => {
      let M = document.createElement("span"), R = document.createElement("b");
      return R.textContent = ea[f].nome, M.className = "on" + (x ? " ele" : ""), M.append(dm(f), R), M;
    })), A(0, 0), t.textContent = d, await Cm(), A(0.9, 1.6), await Cm();
  }, async mini(p) {
    l("mini"), t.textContent = `Chamando ${ea[p].nome}\u2026`, await Cm();
  } };
}
var SG = "personagem-blocos";
var yG = "personagem-bruto";
var LG = "personagem-septico";
var _G = "personagem-vanguarda";
var EG = "personagem-lord";
var TG = "personagem-imperial";
var qG = "personagem-automato";
var wG = "personagem-anubis";
var CG = "personagem-behemoth";
var DG = "personagem-peste";
var zG = "personagem-almas";
var PG = "personagem-eclipse";
var FG = "personagem-vael";
var OG = "personagem-kaelen";
var IG = "personagem-colosso";
var BG = "personagem-espectro";cu.bufo={...cu.laminar,palco:{...cu.laminar.palco,topo:3.04,larg:1.68}};
