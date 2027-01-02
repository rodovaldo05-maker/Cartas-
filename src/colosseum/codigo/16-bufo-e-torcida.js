// The jester's skips are visual channels only. The gameplay root remains grounded.
function corteEspera(b,o,dt,t,r){
 const f=b.f,copy=o===b.ghost;
 const calm=nt==="luta"&&!qo&&o.pesoLuta>.7&&t.noChao&&!o.acao&&t.vel<.12&&o.andaP<.12&&o.pesoAr<.01&&
 (copy||(!b.fly&&!b.locked&&!f.acao&&f.solto&&!f.defende&&!f.tDash&&!f.agarrado&&f.mov.lengthSq()<.01&&!f.travado&&f.hp>0));
 if(!calm){
   o.corteTempo=0;o.cortePeso=0;return
 }
 o.corteTempo=(o.corteTempo||0)+dt;
 const time=o.corteTempo-.11;if(time<=0)return;
 const w=o.cortePeso=bEase(time/.26),cycle=time/.428,beat=cycle%1,phase=cycle*Math.PI;
 const s=Math.sin(phase),side=Math.tanh(2.15*s),sway=Math.sin(phase-.46),lag=Math.sin(phase-1.03);
 const squish=Math.max(0,Math.cos(phase*2)),air=Math.max(0,(beat-.16)/.68),up=air<1?4*air*(1-air):0;
 const hop=up*(.079+.017*Math.cos(phase*.5)),knee=1-squish,loose=.5+.5*Math.sin(phase*2-.6);
 function leg(sign){
   let lift=bEase((-sign*s-.05)*1.6),bend=lift*(.55+.45*knee);
   return [.006+.08*bend,.025-.32*bend,10+15*bend,4*up+36*bend,8+14*bend,hop+.335*bend];
 }
 function arm(sign){
   let open=sign*sway;
   return [49+22*open,-34+31*open+9*loose,.72+.14*open,47-12*open,32+19*lag*sign,13*open,-20+16*sign*lag]
 }
 const pose=Ty({q:[.104*side,.955-.123*squish+hop,-.037*squish],qr:[2,9*sway,-5*side],t:[6+7*squish,-19*sway,12*sway],c:[-8+9*Math.cos(phase*2-.85),15*lag,-21*lag+4*Math.sin(phase*3)],olho:.8,L:arm(1),R:arm(-1),mL:.18+.2*loose,mR:.38-.2*loose,sL:7,sR:7,pE:leg(1),pD:leg(-1)});
 for(const k in pose){let j=T0[k];if(j!==undefined)r[j]+=(pose[k]-r[j])*w}
}

for (let a46 of Object.values(ea)) a46.posturas && (a46.posturas = a46.posturas.map((e, t) => gI({ ...a46, ...e, guarda: { ...a46.guarda, ...e.guarda } }, () => a46.acoes.posturas[t])));
function gI(a46, e) {
  return Object.defineProperty(a46, "acoes", { configurable: true, enumerable: false, get() {
    let t = e();
    return t.posturas && (t.posturas[0] = t), Object.defineProperty(a46, "acoes", { value: t, writable: true }), t;
  } });
}
for (let a46 of Object.values(ea)) gI(a46, a46.acoes);
var n2 = Object.keys(ea).filter((a46) => !ea[a46].skinDe), Yc = (a46) => ea[a46].skinDe || a46, I7 = (a46) => Object.keys(ea).filter((e) => Yc(e) === Yc(a46)).sort((e, t) => !!ea[e].skinDe - !!ea[t].skinDe);
var SI = Math.PI, s2 = 0.99, lt0 = 0.34, At0 = 0.4, bI = 0, N_ = 1, j_ = 2;
var vI = 9, k_ = ["#f0c6a0", "#dca47a", "#bd8058", "#925c3e", "#66402c", "#e8b48e"], xI = ["#2b201f", "#4b3024", "#7b4b2c", "#b98c50", "#712f20", "#8f8b8a", "#ddd8d0"], MI = ["#8a6f5c", "#6f5a66", "#5c6680", "#9a8462", "#77604f", "#66707a", "#8f5f52", "#a8987c"], yI = [{ olho: [21, 9, 0], sob: [6.5, 3], boca: [27, -1], iris: "#4a3020" }, { olho: [19, 8, 2], sob: [8, 6], boca: [30, -3], iris: "#2f4a50", cicatriz: 1 }, { olho: [22, 10, 1], sob: [5.5, 1.5], boca: [28, 4], iris: "#3a2618", rala: 1 }, { olho: [18, 7.5, -1], sob: [7, 2.5], boca: [25, -1], iris: "#3c4a3a", velho: 1 }, { olho: [23, 12, 2], sob: [4, 2.5], boca: [20, 3], iris: "#3f5a3c", moca: 1 }, { olho: [22, 11, 3], sob: [4.5, 4], boca: [19, -1], iris: "#3a2618", moca: 1, pintura: 1 }, { olho: [24, 12, 1.5], sob: [3.8, 1], boca: [21, 4], iris: "#32505e", moca: 1, sardas: 1 }, { olho: [20, 8.5, 0], sob: [4, 1.5], boca: [21, 2], iris: "#4a3a2a", moca: 1, velho: 1 }];
function pt0() {
  let e = document.createElement("canvas");
  e.width = 1024, e.height = 512;
  let t = e.getContext("2d"), o = "#20161a", r = (i, c) => {
    t.fillStyle = c, t.beginPath(), i.forEach(([l, A], p) => p ? t.lineTo(l, A) : t.moveTo(l, A)), t.closePath(), t.fill();
  }, n = (i, c, l = o) => {
    t.strokeStyle = l, t.lineWidth = c, t.lineCap = t.lineJoin = "round", t.beginPath(), i.forEach(([A, p], u) => u ? t.lineTo(A, p) : t.moveTo(A, p)), t.stroke();
  };
  yI.forEach((i, c) => [0, 1, 2].forEach((l) => {
    t.save(), t.translate(c * 128, l * 128), t.beginPath(), t.rect(2, 2, 124, 124), t.clip();
    let A = 66, p = l === 2, [u, d, f] = i.olho, x = i.velho ? "#8b8583" : "#2a1c1a";
    for (let m of [-1, 1]) {
      t.save(), t.translate(64 + m * 22, A), t.scale(m, 1);
      let b = p ? d * 1.12 : d, h = u / 2;
      if (r([[-h - 5, -9], [h + 5, -11], [h + 7, 1], [h - 2, 8], [-h - 1, 6]], "#5a2b2350"), r([[2, 16], [h + 11, 9], [h + 9, 24], [6, 33]], i.moca ? "#c2503f3c" : "#7a382a30"), l === 1) n([[-h, 0], [-h * 0.3, b * 0.42], [h * 0.5, b * 0.36], [h + 2, -f]], 3.4);
      else {
        let T = [[-h, 2], [-h * 0.4, -b * 0.5], [h * 0.45, -b * 0.55 - f * 0.4], [h, -f], [h * 0.4, b * 0.45], [-h * 0.45, b * 0.48]];
        r(T, "#f2eadd"), t.save(), t.beginPath(), T.forEach(([q, D], w) => w ? t.lineTo(q, D) : t.moveTo(q, D)), t.clip(), t.fillStyle = i.iris, t.beginPath(), t.arc(0.5, -0.5, b * 0.52, 0, 7), t.fill(), t.fillStyle = "#120c0e", t.beginPath(), t.arc(0.5, -0.5, b * 0.27, 0, 7), t.fill(), t.fillStyle = "#fff", t.fillRect(m * -1.6 - 0.6, -b * 0.36, 2.4, 2.4), t.restore(), n([[-h, 2], [-h * 0.4, -b * 0.5], [h * 0.45, -b * 0.55 - f * 0.4], [h + (i.moca ? 3.5 : 1), -f - (i.moca ? 2 : 0)]], i.moca ? 4 : 3.4), n([[h * 0.7, b * 0.3], [-h * 0.4, b * 0.52]], 1.4, "#3a2020b0");
      }
      let [v, S] = i.sob, L = -b * 0.5 - (p ? 12 : 9);
      if (r([[-h - 2, L + S * 0.6 + v * 0.5], [-h - 1, L + S * 0.6 - v * 0.5], [h * 0.4, L - S * 0.6 - v * 0.6], [h + 5, L - S * 0.2 + 1], [h * 0.4, L - S * 0.5 + v * 0.35]], x), i.velho && (n([[-h + 2, b + 4], [h * 0.6, b + 3]], 1.6, "#5a2b2390"), n([[h + 5, -2], [h + 11, -5]], 1.6, "#5a2b2390"), n([[h + 5, 3], [h + 11, 5]], 1.6, "#5a2b2390")), i.pintura) for (let T of [0, 1]) r([[4 + T * 9, 13], [8 + T * 9, 12], [7 + T * 9, 26 - T * 3]], "#a8332cd0");
      if (i.sardas) for (let [T, q] of [[-2, 13], [4, 11], [9, 14], [3, 17]]) t.fillStyle = "#7a3a2490", t.fillRect(T, q, 2.2, 2.2);
      n([[-15.5, 26], [-13, 29.5]], 2, "#3a2020c0"), t.restore();
    }
    i.velho && (n([[42, 34], [64, 32], [86, 34]], 1.6, "#5a2b2380"), n([[46, 27], [64, 25.5], [82, 27]], 1.4, "#5a2b2360")), i.rala && r([[26, 86], [40, 92], [50, 97], [78, 97], [88, 92], [102, 86], [94, 114], [74, 127], [54, 127], [34, 114]], "#2a1c1a4a");
    let [M, R] = i.boca, _ = M / 2, E = 104, g = i.moca ? "#9c3a36" : "#8a4438";
    p ? (r([[64 - _ * 0.9, E - 5], [64, E - 8], [64 + _ * 0.9, E - 5], [64 + _ * 0.62, E + 9], [64, E + 13], [64 - _ * 0.62, E + 9]], o), r([[64 - _ * 0.7, E - 4], [64, E - 6], [64 + _ * 0.7, E - 4], [64 + _ * 0.6, E], [64 - _ * 0.6, E]], "#efe6d6"), r([[64 - _ * 0.4, E + 7], [64, E + 4], [64 + _ * 0.4, E + 7], [64, E + 11]], "#b2473f")) : (r([[64 - _ * 0.7, E], [60, E - 3.4], [64, E - 2.4], [68, E - 3.4], [64 + _ * 0.7, E], [64 + _ * 0.4, E + 5.5], [64 - _ * 0.4, E + 5.5]], g + (i.moca ? "e0" : "80")), n([[64 - _, E - R], [64 - _ * 0.4, E + 0.6], [64 + _ * 0.4, E + 0.6], [64 + _, E - R]], 2.6), n([[59, E + 9.5], [69, E + 9.5]], 1.6, "#5a2b2370")), i.cicatriz && (n([[92, 44], [84, 62], [87, 84]], 3, "#e9b7a0c0"), n([[90, 45], [82.5, 62], [85, 83]], 1.2, "#7a2f28")), t.restore();
  }));
  let s = new mi(e);
  return s.colorSpace = Xo, s.anisotropy = 4, s;
}
var B7 = [[-0.2, 0.15, 0.1, 0.17], [-0.03, 0.13, 0.1, 0.14], [0, 0.062, 0.128, 0.04], [0.055, 0.112, 0.146, 0.1], [0.15, 0.15, 0.152, 0.155], [0.25, 0.163, 0.15, 0.176], [0.335, 0.14, 0.124, 0.152], [0.4, 0.062, 0.05, 0.07]], V7 = [-27, 27, 62, 97, 137, 180, -137, -97, -62], ut0 = [27, 62, 97, 137, 180], U7 = (a46, e, t = 0) => {
  let o = 1;
  for (; o < B7.length - 1 && B7[o][0] < e; ) o++;
  let r = B7[o - 1], n = B7[o], s = Aa.clamp((e - r[0]) / (n[0] - r[0]), 0, 1), i = (A) => r[A] + (n[A] - r[A]) * s + t, c = a46 * SI / 180, l = Math.cos(c);
  return [Math.sin(c) * i(1), s2 + e, l * i(l > 0 ? 2 : 3)];
};
function dt0() {
  let a46 = [], e = [], t = [], o = [], r = [], n = new W0(), s = 0, i = (E, g, m, { z: b = bI, tipo: h = 0, cab: v = 0, br: S = 0, tom: L = "#fff", k: T = 1, rosto: q = false }) => {
    n.set(L).multiplyScalar(T);
    for (let D of [E, g, m]) a46.push(...D), e.push(n.r, n.g, n.b), o.push(S, b, h, v), q ? t.push(D[0] / lt0 + 0.5, (D[1] - s2) / At0) : t.push(-1, -1);
  }, c = (E, g, m, b, h) => {
    i(E, g, m, h), i(E, m, b, h);
  }, l = (E = 1) => {
    let g = a46.length / 3, m = /* @__PURE__ */ new Map(), b = (v) => new s0(a46[v * 3], a46[v * 3 + 1], a46[v * 3 + 2]), h = (v) => v.toArray().map((S) => Math.round(S * 500)).join();
    for (let v = s; v < g; v += 3) {
      let S = b(v), L = b(v + 1).sub(S).cross(b(v + 2).sub(S));
      for (let T = 0; T < 3; T++) {
        let q = h(b(v + T));
        m.set(q, (m.get(q) || new s0()).add(L));
      }
    }
    for (let v = s; v < g; v++) r.push(...m.get(h(b(v))).clone().normalize().multiplyScalar(E).toArray());
    s = g;
  }, A = (E, g, m = 3) => {
    let b = E[0].length;
    for (let v = 0; v + 1 < E.length; v++) for (let S = 0; S < b; S++) {
      let L = (S + 1) % b;
      c(E[v][S], E[v][L], E[v + 1][L], E[v + 1][S], typeof g == "function" ? g(v, S) : g);
    }
    let h = (v, S, L) => {
      for (let T = 1; T + 1 < b; T++) S ? i(v[0], v[T + 1], v[T], L) : i(v[0], v[T], v[T + 1], L);
    };
    m & 1 && h(E[0], true, typeof g == "function" ? g(0, 0) : g), m & 2 && h(E.at(-1), false, typeof g == "function" ? g(E.length - 2, 0) : g);
  }, p = (E, g, m, b = 1, h = 0) => Array.from({ length: E }, (v, S) => {
    let L = (S + h) / E * 2 * SI;
    return [Math.sin(L) * m, g, Math.cos(L) * m * b];
  });
  A([p(8, 0, 0.27), p(8, 0.47, 0.2, 0.9), p(8, 0.53, 0.2, 0.9), p(8, 0.8, 0.255, 0.74), p(8, 0.9, 0.19, 0.72), p(8, 0.955, 0.115, 0.9)], (E) => ({ k: [0.8, 0.52, 1, 1, 0.72][E] }), 2), l(), A([p(6, 0.9, 0.082), p(6, s2 + 0.07, 0.07)], { z: N_, k: 0.78 }, 0), l();
  for (let E of [-1, 1]) {
    let g = E * -0.22, m = Math.cos(g), b = Math.sin(g), h = (S) => S.map(([L, T, q]) => [L * m - T * b + E * 0.24, L * b + T * m + 0.8, q]), v = (S, L) => h(p(5, S, L));
    A([v(0, 0.078), v(0.38, 0.062)], { br: E, k: 0.94 }), A([v(0.37, 0.042), v(0.44, 0.048), v(0.52, 0.062), v(0.6, 0.034)], { br: E, z: N_ }), l();
  }
  let u = { z: N_, cab: 1 }, d = (E, g = 0) => V7.map((m) => U7(m, E, g));
  A([0, 0.055, 0.15, 0.25, 0.335, 0.4].map((E) => d(E)), (E, g) => ({ ...u, rosto: g < 3 || g > 6 })), l();
  {
    let E = (v, S, L) => [v, s2 + S, L], g = E(0, 0.212, 0.142), m = E(0, 0.122, 0.19), b = E(-0.03, 0.112, 0.136), h = E(0.03, 0.112, 0.136);
    i(g, b, m, { ...u, k: 0.94 }), i(g, m, h, u), i(b, h, m, { ...u, k: 0.72 }), l(0.4);
  }
  for (let E of [-1, 1]) {
    let g = (T, q, D) => [E * T, s2 + q, D], m = g(0.146, 0.215, 0.014), b = g(0.182, 0.222, -0.03), h = g(0.176, 0.15, -0.022), v = g(0.144, 0.125, 0.01), S = g(0.14, 0.17, -0.05), L = (T, q, D, w = u) => E > 0 ? i(T, q, D, w) : i(T, D, q, w);
    L(m, v, h, { ...u, k: 0.86 }), L(m, h, b, { ...u, k: 0.86 }), L(b, h, S), L(m, b, S), L(h, v, S), l();
  }
  let f = (E, g, m, b, { z: h = j_, d: v = 0, niveis: S = 4, fecho: L = 0.03 } = {}) => {
    let T = (z, P) => z[ut0.indexOf(Math.abs(P))], q = (z, P, F) => {
      let U = T(g, z), I = T(m, z);
      return U7(z, U + (I - U) * F, b * (F > 0.99 && I > 0.39 ? 0.6 : 1) + (P % 2 ? v : -v) * (1 - F * 0.6));
    }, D = [];
    for (let z = 0; z < S; z++) D.push(V7.map((P, F) => q(P, F, z / (S - 1))));
    let w = m[4] > 0.39, C = (z) => V7.map((P) => U7(P, T(z, P), -0.01));
    w && D.push(V7.map((z) => {
      let [P, , F] = U7(z, 0.4, 0);
      return [P * 0.5, s2 + 0.4 + L + b * 0.4, F * 0.5];
    })), A([C(g), ...D, ...w ? [] : [C(m)]], (z, P) => ({ z: h, tipo: E, cab: 1, k: z ? P % 2 ? 1 : 0.84 : 0.6 }), w ? 2 : 0), l();
  }, x = [0.4, 0.4, 0.4, 0.4, 0.4], M = (E, g) => {
    let m = g.map(([h, v, S]) => new s0(h, s2 + v, S)), b = m.reduce((h, v) => h.add(v), new s0()).multiplyScalar(0.25);
    [[0, 1, 3, 1], [1, 2, 3, 0.84], [2, 0, 3, 0.76], [0, 1, 2, 0.94]].forEach(([h, v, S, L]) => {
      let [T, q, D] = [m[h], m[v], m[S]], w = q.clone().sub(T).cross(D.clone().sub(T)).dot(T.clone().sub(b)) > 0;
      i(T.toArray(), (w ? q : D).toArray(), (w ? D : q).toArray(), { z: j_, tipo: E, cab: 1, k: L });
    });
  }, R = (E, g, m, b, h, v = j_) => {
    let S = new vo(h, 0).attributes.position, L = (T) => [S.getX(T) + g, S.getY(T) + s2 + m, S.getZ(T) + b];
    for (let T = 0; T < S.count; T += 3) i(L(T), L(T + 1), L(T + 2), { z: v, tipo: E, cab: 1, k: 0.8 + T % 4 * 0.07 });
    l();
  };
  f(1, [0.315, 0.255, 0.19, 0.08, 0.06], x, 0.024, { d: 6e-3 });
  for (let [E, g, m] of [[-0.082, -0.035, 0.262], [-0.02, 0.03, 0.285], [0.055, 0.045, 0.27]]) M(1, [[E - 0.052, 0.335, 0.142], [E + 0.052, 0.335, 0.146], [E, 0.4, 0.09], [E + g, m, 0.176]]);
  l(0.3), f(2, [0.325, 0.2, -0.09, -0.16, -0.19], x, 0.03, { d: 8e-3, niveis: 5 }), f(3, [0.325, 0.27, 0.19, 0.07, 0.03], x, 0.016), R(3, 0, 0.4, -0.13, 0.085), f(4, [0.33, 0.13, -0.05, -0.13, -0.16], x, 0.042, { z: bI, niveis: 5, fecho: 0.05 }), f(5, [0.32, 0.25, 0.13, 0.05, 0.03], x, 0.062, { d: 0.014, fecho: 0.075 }), f(vI, [-0.05, -0.01, 0.06, 0.1, 0.1], [0.045, 0.1, 0.21, 0.1, 0.1], 0.02, { niveis: 3 });
  for (let E of [-1, 1]) {
    let g = [[0, 0.098, 0.17], [0, 0.126, 0.162], [E * 0.034, 0.112, 0.162], [E * 0.078, 0.064, 0.15]];
    M(vI, g);
  }
  l(0.3);
  let _ = new ue();
  for (let [E, g, m] of [["position", a46, 3], ["color", e, 3], ["uv", t, 2], ["traje", o, 4], ["suave", r, 3]]) _.setAttribute(E, new Z0(g, m));
  return GC(_, 1e-4);
}
var ht0 = "attribute vec4 traje,jeito;attribute vec3 suave;uniform float uT,uAnimo;uniform vec2 uOlha;", RI = (a46 = "") => `#include <begin_vertex>
float fz=fract(sin(dot(instanceMatrix[3].xz,vec2(12.98,78.23)))*43758.5),gz=clamp(uAnimo*1.5-fz*.5,0.,1.);
${a46}
float usa=traje.z<.5?1.:traje.z>8.5?step(9.5,jeito.w):step(abs(traje.z-jeito.x),.5);transformed=mix(vec3(0.,1.15,0.),transformed,usa);
if(traje.w>.5){vec2 ds=uOlha-instanceMatrix[3].xz;float vo=clamp(atan(dot(instanceMatrix[0].xz,ds),dot(instanceMatrix[2].xz,ds)),-1.,1.)*(.75+fz*.25)+.07*sin(uT*(.5+fz*.6)+fz*50.),ab=.1+.05*sin(uT*(.8+fz)+fz*20.)-gz*.16;transformed.y-=${s2 + 0.04};
transformed.yz=mat2(cos(ab),sin(ab),-sin(ab),cos(ab))*transformed.yz*vec2(1.,1.);transformed.xz=mat2(cos(vo),-sin(vo),sin(vo),cos(vo))*transformed.xz;transformed.y+=${s2 + 0.04};}
float br=traje.x,ub=.5+.5*sin(uT*(5.5+fz*2.5)+fz*40.),gi=br*(1.-gz*smoothstep(.1,.6,ub+gz*.4))*2.6;vec2 om=vec2(br*.24,.8);if(br!=0.){transformed.xy=om+mat2(cos(gi),-sin(gi),sin(gi),cos(gi))*(transformed.xy-om);float ax=transformed.x-om.x;transformed.x-=ax*.45*gz;transformed.z+=abs(ax)*.8*gz;}transformed.y+=gz*max(0.,sin(uT*(5.5+fz*2.5)+fz*40.))*.2;transformed.x+=(.02+.05*gz)*sin(uT*(1.3+fz)+fz*30.)*transformed.y;`;
function LI(a46, e, { tons: t, neutro: o }) {
  let r = { uT: { value: 0 }, uAnimo: { value: 0.15 }, uOlha: { value: new Ve() }, uRosto: { value: pt0() }, uPele: { value: k_.map((_) => new W0(_)) }, uFio: { value: xI.map((_) => new W0(_)) } }, n = dt0(), s = (_, E, g) => {
    let m = _.onBeforeCompile;
    return _.onBeforeCompile = (b, h) => {
      m?.call(_, b, h), Object.assign(b.uniforms, r), b.vertexShader = b.vertexShader.replace("#include <common>", `#include <common>
` + ht0), g(b);
    }, _.customProgramCacheKey = () => E, _;
  }, i = o(new Er({ vertexColors: true, gradientMap: t }), 0.24);
  i.flatShading = true, s(i, "plateia", (_) => {
    _.vertexShader = _.vertexShader.replace("#include <common>", `#include <common>
uniform vec3 uPele[${k_.length}],uFio[${xI.length}];varying vec2 vRosto;`).replace("#include <begin_vertex>", RI() + `
vColor.rgb=color.rgb*(traje.y<.5?instanceColor.rgb:traje.y<1.5?uPele[int(jeito.z+.5)]:traje.y<2.5?uFio[int(mod(jeito.w,10.)+.5)]:vec3(1.));
float cara=gz>.3?2.:step(fract(uT*(.19+fz*.12)+fz*9.),.035);vRosto=uv.x<-.5?vec2(.5,.02):vec2((jeito.y+clamp(uv.x,.01,.99))/8.,1.-(cara+1.-clamp(uv.y,.01,.99))/4.);`), _.fragmentShader = _.fragmentShader.replace("#include <common>", `#include <common>
uniform sampler2D uRosto;varying vec2 vRosto;`).replace("#include <map_fragment>", "vec4 ro=texture2D(uRosto,vRosto);").replace("#include <color_fragment>", `#include <color_fragment>
diffuseColor.rgb=mix(diffuseColor.rgb,ro.rgb,ro.a);`);
  });
  let c = s(new it({ color: "#1d1820", side: Pt }), "plateia-traco", (_) => {
    _.vertexShader = _.vertexShader.replace("#include <begin_vertex>", RI("transformed+=suave*(traje.w>.5?.013:.018);"));
  }), l = new qe(), A = new Re(), p = new s0(0, 1, 0), u = new W0(), d = (_, E) => {
    let g = Math.sin(_ * 917.3 + E * 53.7) * 43758.5;
    return g - Math.floor(g);
  }, f = (_, E) => _[Math.floor(E * _.length)], x = [-1, 1].flatMap((_) => [-1, 0, 1].map((E) => {
    let g = e.filter(([S, , L]) => S * _ > 0 && Math.round(Aa.clamp(L / 9, -1, 1)) === E).sort((S, L) => S[5] - L[5]), m = new ue();
    m.setIndex(n.index);
    for (let S in n.attributes) m.setAttribute(S, n.attributes[S]);
    let b = new Float32Array(g.length * 4), h = new xt(m, i, g.length), v = new xt(m, c, g.length);
    return v.instanceMatrix = h.instanceMatrix, g.forEach(([S, L, T, q, D, w], C) => {
      h.setMatrixAt(C, l.compose(new s0(S, L, T), A.setFromAxisAngle(p, q), new s0(D, D, D))), h.setColorAt(C, u.set(MI[Math.floor(w * 97) % MI.length]));
      let z = Math.floor(d(w, 1) * 8), { moca: P, velho: F } = yI[z], U = Math.floor(d(w, 2) * k_.length), I = F ? 5 + Math.floor(d(w, 3) * 2) : U > 2 ? Math.floor(d(w, 3) * 2) : Math.floor(d(w, 3) * 5), B = f(P ? F ? [3, 4, 3, 2] : [2, 2, 3, 5, 4, 2] : F ? [0, 0, 1, 4] : [1, 1, 1, 5, 0, 4], d(w, 4)), V = !P && d(w, 5) < (F ? 0.75 : 0.42);
      b.set([B, z, U, I + (V ? 10 : 0)], C * 4);
    }), m.setAttribute("jeito", new Lo(b, 4)), h.computeBoundingSphere(), v.computeBoundingSphere(), a46.add(h, v), { n: g.length, gente: h, contorno: v };
  })), M = 0.12, R = 0;
  return { vibra(_) {
    R = Math.max(R, _);
  }, leve(_) {
    for (let { n: E, gente: g, contorno: m } of x) g.count = m.count = _ ? E >> 1 : E;
  }, passo(_, E, g) {
    if (R *= Math.exp(-0.55 * _), r.uAnimo.value += (Math.max(M, R) - r.uAnimo.value) * (1 - Math.exp(-5 * _)), r.uT.value = E, g) {
      let m = 1 - Math.exp(-3 * _), b = r.uOlha.value;
      b.x += (g.x - b.x) * m, b.y += (g.z - b.y) * m;
    }
  } };
}
var EI = 16.9, im = 5, nm = 17.3, n4 = 1.25, ft0 = 0.62, TI = 1.45, X_ = 9, H7 = 0.19, sm = 4.4, cm = 4.9, s4 = Math.PI, _I = (a46) => TI + ft0 * a46, $_ = (a46, e) => [Math.sin(a46) * e, Math.cos(a46) * e], mt0 = (a46) => Math.min(im, [2, 4, 5, 5, 5, 5, 5, 4, 3][a46]);
function qI({ poe: a46, bloco: e, prisma: t, coluna: o, pedra: r, entre: n, rnd: s }) {
  let i = [];
  for (let c of [-1, 1]) {
    let l = (A, p, u, d, f = r(), x = 0, M = 0) => a46(d, f, A * c, p, c * (EI + u), (c > 0 ? 0 : s4) + M, 0, x);
    for (let A of [-1, 1]) {
      l(A * 3.2, 0, 0, e(2.4, 0.5, 2.5, 0.04), "#6d6f76");
      for (let p = 0; p < 6; p++) l(A * 3.2, 0.5 + p * 0.74, 0, e(p % 2 ? 1.86 : 2.08, 0.73, p % 2 ? 1.9 : 2.1, 0.035));
      l(A * 3.2, 4.92, -0.05, e(2.4, 0.34, 2.4, 0.04), "#a09c94"), l(A * 3.25, 0, 3.6, e(1.7, 5.2, 5.2, 0.06));
      for (let [p, u, d] of [[5.1, 3.3, 0.5], [6.5, 2.4, 0.7], [7.9, 1.5, 0.6]]) l(A * p, 0, d + 0.2, e(1.5, u + n(-0.25, 0.25), 1.2, 0.06), r(), 0, A * c * -0.05);
    }
    for (let A = 0; A < 5; A++) {
      let p = (A - 2) * 1.02, u = A === 2;
      l(p, cm - (u ? 0.16 : 0), u ? -0.22 : -0.02, e(u ? 1.06 : 1, u ? 1.3 : 1.02, 2 + (u ? 0.2 : 0), 0.03), u ? "#a8a297" : r());
    }
    for (let A = 0; A < 6; A++) l(-3.25 + A * 1.3, 5.92, 0.05, e(1.28, 0.6 + n(0, 0.12), 1.9, 0.05));
    for (let [A, p] of [[-3.1, 0.7], [-1.9, 0.95], [1.4, 0.9], [2.6, 0.55]]) l(A, 6.55, 0.1, e(1.2, p, 1.6, 0.07));
    l(0, 5.2, 3.6, e(8.2, 0.75, 5.4, 0.06)), l(0, 7.3, -0.95, t(6, [[0, 0.98], [0.16, 0.98], [0.3, 0.72]]).rotateX(-s4 / 2), "#b08a45"), l(0, 7.3, -1.16, t(6, [[0, 0.46], [0.14, 0.4]]).rotateX(-s4 / 2), "#3a3d4c"), l(0, 6.5, 0.2, e(2, 1.75, 1.4, 0.05));
  }
  return i;
}
function wI({ cena: a46, poe: e, junta: t, bloco: o, prisma: r, tons: n, mr: s, mt: i, neutro: c }, l) {
  let A = t(() => {
    for (let R = 0; R < 4; R++) e(o(0.53, cm - 0.08 - R % 2 * 0.03, 0.2, 0.012), R % 2 ? "#5a4234" : "#66493a", 0.28 + R * 0.545, 0.03, 0);
    for (let R of [0.55, 2.3, 4.05]) {
      e(o(2.16, 0.3, 0.28, 0.012), "#3d404d", 1.1, R, 0);
      for (let _ = 0; _ < 5; _++) e(new Ma(0.085, 0), "#8d8470", 0.26 + _ * 0.42, R + 0.15, -0.16);
    }
    e(o(0.2, cm - 0.1, 0.27, 0.012), "#3d404d", 0.1, 0.03, 0), e(new Mn(0.2, 0.045, 4, 7), "#b08a45", 1.86, 1.95, -0.2);
  }), p = new it({ color: "#0d0c17", side: Pt, fog: false }), u = new Ss(sm - 0.1, cm + 0.1, 5.6).translate(0, cm / 2, 3.1);
  u.setIndex([...u.index.array].slice(0, 30));
  let d = (() => {
    let R = new no(1e-3, 1, 40, 14), _ = R.attributes.position, E = new Float32Array(_.count * 3);
    for (let g = 0; g < _.count; g++) {
      let m = Math.max(0, 1 - Math.hypot(_.getX(g), _.getY(g)));
      E.fill(1.15 * m ** 1.5, g * 3, g * 3 + 3), _.setXY(g, Math.max(0.1 - sm / 2, Math.min(sm / 2 - 0.1, _.getX(g) * 2.45)), _.getY(g) * 3.1);
    }
    return R.setAttribute("color", new et(E, 3)), R.translate(0, cm / 2 - 0.75, 0);
  })(), f = (() => {
    let R = new ue(), _ = [], E = [], g = 6;
    for (let m = 0; m < g; m++) {
      let b = (v, S) => [(v / g - 0.5) * (sm - 0.3 + (3.4 + sm) * S / 7.4 * 0.62), 0.03, -S], h = (v, S) => (1 - S / 7.4) ** 1.4 * (1 - Math.abs(v / g - 0.5) * 1.5);
      for (let [v, S] of [[0, 1.2], [1.2, 2.6], [2.6, 4.2], [4.2, 5.8], [5.8, 7.4]]) {
        let L = [b(m, v), b(m + 1, v), b(m + 1, S), b(m, S)], T = [h(m, v), h(m + 1, v), h(m + 1, S), h(m, S)];
        for (let q of [0, 1, 2, 0, 2, 3]) _.push(...L[q]), E.push(T[q], T[q], T[q]);
      }
    }
    return R.setAttribute("position", new Z0(_, 3)), R.setAttribute("color", new Z0(E, 3)), R;
  })(), x = [-1, 1].map((R) => {
    let _ = new Te();
    _.position.z = R * EI, _.rotation.y = R > 0 ? 0 : s4, a46.add(_);
    let E = (q, D, w) => {
      let C = new k0(q, new it({ vertexColors: true, transparent: true, opacity: 0, blending: Wr, depthWrite: false, side: Tt, forceSinglePass: true, fog: false }));
      return C.position.z = D, C.userData.op = w, C.visible = false, _.add(C), C;
    }, g = [E(d, 5.6, 0.95), E(f, -0.4, 0.5)], m = new k0(u, p);
    m.visible = false, _.add(m);
    let b = [-1, 1].map((q) => {
      let D = new Te();
      D.position.set(q * sm / 2, 0, -0.72);
      for (let w of [s, i]) {
        let C = new k0(A, w);
        q > 0 && (C.rotation.y = s4), D.add(C);
      }
      return _.add(D), D;
    }), h = 0, v = 0, S = 0, L = 0, T = { s: R, get aberta() {
      return h;
    }, get quer() {
      return v;
    }, abre(q) {
      v = 1, L = 1;
      for (let D of g) D.material.color.set(q);
    }, fecha() {
      v = 0, L = 0;
    }, luz(q) {
      L = q;
    }, fechada() {
      v = h = L = S = 0, T.passo(0, 0);
    }, passo(q, D) {
      h += Math.sign(v - h) * Math.min(Math.abs(v - h), q / (v ? 0.95 : 1.3)), S += (L - S) * (1 - Math.exp(-4 * q));
      let w = v ? 1 - (1 - h) ** 2.6 : h * h * (3 - 2 * h), C = v && h > 0.86 && h < 1 ? Math.sin((h - 0.86) * 45) * 0.02 : 0;
      m.visible = h > 0 || S > 0.01, b.forEach((z, P) => {
        z.rotation.y = (P ? 1 : -1) * -(1.92 * w + C);
      });
      for (let z of g) z.material.opacity = z.userData.op * S * Math.min(1, h * 1.6) * (0.93 + 0.07 * Math.sin(D * 9 + R)), z.visible = z.material.opacity > 4e-3;
    } };
    return T;
  }), M = {vibra(){},leve(){},passo(){}};
  return { portas: x, vibra: M.vibra, leve: M.leve, passo(R, _, E) {
    M.passo(R, _, E);
    for (let g of x) g.passo(R, _);
  } };
}
var Jo = 13.7, Y_ = new s0(-0.86, 0.62, 0.3).normalize(), W7 = 11, Pn = () => (W7 = W7 * 16807 % 2147483647, W7 / 2147483647), fa = (a46, e) => a46 + Pn() * (e - a46), c2 = Math.PI;
var Kc = (a46, e, t) => Aa.smoothstep(t, a46, e);
function N7(a46, e) {
  let t = Float64Array.from({ length: a46 * e }, Pn), o = (n) => n * n * (3 - 2 * n), r = (n, s) => t[n % a46 + Math.min(s, e - 1) * a46];
  return (n, s) => {
    let i = n * a46, c = Aa.clamp(s, 0, 0.999) * (e - 1), l = Math.floor(i), A = Math.floor(c), p = o(i - l), u = o(c - A);
    return (r(l, A) * (1 - p) + r(l + 1, A) * p) * (1 - u) + (r(l, A + 1) * (1 - p) + r(l + 1, A + 1) * p) * u;
  };
}
var i2 = { poente: { nome: "P\xF4r do sol", faixas: [[252, 190, 112], [226, 128, 88], [122, 78, 102], [60, 52, 96], [28, 30, 72]], astro: [255, 206, 132], nuvens: [[146, 86, 96], [80, 62, 102], [244, 156, 100], [126, 84, 110]], nevoa: "#8c7a86", luz: ["#ffcf98", 3.1], ceu: ["#a4aee0", "#7c6a56", 1.3], bruma: ["#c9a3a2", "#a08ea6"] }, noite: { nome: "Noite de lua", faixas: [[74, 104, 150], [50, 72, 122], [36, 48, 94], [22, 30, 70], [9, 12, 38]], astro: [150, 184, 236], nuvens: [[46, 58, 98], [28, 36, 72], [92, 120, 168], [48, 62, 106]], nevoa: "#3b4668", luz: ["#cddaff", 2.7], ceu: ["#a9b3e6", "#6a6472", 1.45], bruma: ["#7f93bd", "#6d78a8"], estrelas: true }, aurora: { nome: "Amanhecer", faixas: [[255, 220, 190], [246, 176, 170], [186, 152, 196], [118, 142, 206], [72, 104, 180]], astro: [255, 232, 190], nuvens: [[206, 150, 170], [140, 140, 196], [255, 206, 176], [196, 176, 214]], nevoa: "#b3a0b2", luz: ["#ffe2c4", 2.9], ceu: ["#c8d4ff", "#94887f", 1.5], bruma: ["#f0d2cc", "#c9bbd6"] } };
function CI({ faixas: a46, astro: e, nuvens: t, estrelas: o }) {
  let s = document.createElement("canvas");
  s.width = 1024, s.height = 384;
  let i = s.getContext("2d"), c = i.createImageData(1024, 384), l = c.data, A = [0, 0, 0], p = (R, _, E) => {
    R[0] += (_[0] - R[0]) * E, R[1] += (_[1] - R[1]) * E, R[2] += (_[2] - R[2]) * E;
  }, u = N7(7, 12), d = N7(17, 30), f = N7(41, 70), x = Math.atan2(Y_.z, -Y_.x) / (2 * c2);
  for (let R = 0; R < 384; R++) for (let _ = 0; _ < 1024; _++) {
    let E = _ / 1024, g = 1 - R / 384, m = Math.abs(((E - x) % 1 + 1.5) % 1 - 0.5) * 2;
    m = 1 - Math.min(1, m);
    let b = 0.72 + 0.28 * m;
    A[0] = a46[0][0], A[1] = a46[0][1], A[2] = a46[0][2], p(A, a46[1], Kc(0, 0.14 * b, g)), p(A, a46[2], Kc(0.1 * b, 0.36 * b, g)), p(A, a46[3], Kc(0.26, 0.52, g)), p(A, a46[4], Kc(0.45, 0.9, g)), p(A, e, Kc(0.72, 1, m) * (1 - Kc(0, 0.2, g)) * 0.75);
    let h = u(E, g * 1.25) * 0.55 + d(E, g * 1.15) * 0.3 + f(E, g) * 0.15, v = Kc(0.5, 0.56, h), S = Kc(0.58, 0.63, h), L = 1 - Kc(0.62, 0.92, g), T = Kc(0.03, 0.12, g);
    p(A, g < 0.3 ? t[0] : t[1], v * 0.5 * L * T), p(A, g < 0.34 ? t[2] : t[3], S * 0.42 * L * T * (0.45 + 0.55 * m));
    let q = (R * 1024 + _) * 4;
    l[q] = A[0], l[q + 1] = A[1], l[q + 2] = A[2], l[q + 3] = 255;
  }
  if (i.putImageData(c, 0, 0), o) for (let R = 0; R < 260; R++) {
    let _ = Pn() * 1024, E = Pn() * 384 * 0.72, g = Pn() < 0.12 ? 2 : 1;
    i.fillStyle = `rgba(226,236,255,${(0.25 + Pn() * 0.65) * (1 - E / 384)})`, i.fillRect(_, E, g, g);
  }
  let M = new mi(s);
  return M.colorSpace = Xo, M.wrapS = In, M;
}
var K_ = 8;
function stone12(o){
 let seed=6217,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 o.save()
 for(let j=0;j<20000;j++){
 let x=rand()*1024,y=rand()*1024
 o.fillStyle=rand()<.5?'#16122320':'#ffebc61a';o.fillRect(x,y,rand()*5+1,rand()*2+1)
 }
 for(let j=0;j<38;j++){
 let x=rand()*1024,y=rand()*1024
 o.save();o.translate(x,y);o.rotate(rand()*6)
 for(let i=0;i<3;i++){
 o.fillStyle='#211b2945';o.beginPath();o.moveTo(0,i*7);o.lineTo(34+rand()*40,i*7-10);o.lineTo(8,i*7+3);o.fill()
 }
 o.restore()
 }
 o.restore()
}
function world12(){
 const decor=new Te();si.add(decor)
 const make=(geo,mat)=>{let m=new k0(geo,mat);decor.add(m);return m}
 let tex=document.createElement('canvas');tex.width=tex.height=1024
 let c=tex.getContext('2d');c.translate(512,512)
 function circle(r,w){c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.lineWidth=w;c.stroke()}
 c.strokeStyle='#271825';circle(459,24);circle(300,6)
 c.strokeStyle='#ffd376';circle(471,3);circle(446,4);circle(289,3);circle(300,2)
 for(let i=0;i<48;i++){
 c.rotate(Math.PI/24);c.fillStyle='#ffe1a0';c.fillRect(-2,451,4,i%4?8:16)
 if(i%4===0){c.beginPath();c.moveTo(0,308);c.lineTo(-14,383);c.lineTo(0,437);c.lineTo(14,383);c.closePath();c.stroke();c.fillRect(-3,352,6,40)}
 }
 c.rotate(-.42);c.fillStyle='#301b29';c.beginPath();c.ellipse(0,0,110,182,0,0,7);c.fill();c.lineWidth=7;c.stroke();c.beginPath();c.moveTo(0,-175);c.bezierCurveTo(-125,0,120,-15,0,175);c.stroke()
 let sealTex=new mi(tex);sealTex.colorSpace='srgb';sealTex.needsUpdate=true
 let seal=make(new _o(9,9).rotateX(-Math.PI/2),new it({map:sealTex,transparent:true,opacity:.62,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}))
 seal.position.y=.012
 sealTex.anisotropy=4
 const cloth=document.createElement('canvas');cloth.width=128;cloth.height=320
 let pen=cloth.getContext('2d'),flagTex=new mi(cloth);flagTex.colorSpace='srgb'
 const flags=[]
 for(let i of [2,6,10,14,18,22,26,30]){
 let angle=i*Math.PI/16,x=Math.sin(angle)*14.9,z=Math.cos(angle)*14.9
 let pole=make(new Kt(.045,.08,5.7,6),new JA({color:0x4a2c20}));pole.position.set(x,2.85,z)
 let flag=make(new _o(1.16,3.05,4,10),new it({side:2,map:flagTex}))
 flag.position.set(x,4.03,z);flag.rotation.y=angle;flags.push(flag)
 }
 let count=96,verts=new Float32Array(count*9),geo=new ue()
 geo.setAttribute('position',new et(verts,3))
 let petals=make(geo,new it({side:2,color:0xffabc8}));petals.frustumCulled=false
 let light12=new (si.children.find(o=>o.isDirectionalLight)?.constructor||Te)()
 if(light12.isLight){light12.position.set(-2,3,-2);si.add(light12)}
 let last=-1,prev=-1
 return t=>{
 decor.visible=['entrada','intro','contagem','luta','fim','finaliza','pausa'].includes(nt)
 if(light12.isLight){light12.visible=nt==='menu'||nt==='vs'||nt==='resultado';light12.intensity=1.4;light12.color.set(l4[_e.id]||'#ffc772')}
 if(!decor.visible)return
 if(prev!==arena11){
 prev=arena11
 petals.material.color.set([0xffb3d1,0xffc35e,0x9beaff][prev])
 pen.fillStyle=['#902343','#8e2514','#213583'][prev];pen.fillRect(0,0,128,320)
 pen.strokeStyle='#fbbe54';pen.lineWidth=5;pen.strokeRect(7,8,114,295);pen.drawImage(tex,4,76,120,120)
 pen.beginPath();pen.moveTo(64,197);pen.lineTo(64,263);pen.stroke();flagTex.needsUpdate=true
 seal.material.color.set([0xffefce,0xffce82,0x8bdfff][prev])
 }
 petals.visible=!$a.leve
 if(nt==='pausa'||t-last<($a.leve?.085:.033))return
 last=t
 flags.forEach((m,k)=>{
 let p=m.geometry.attributes.position
 for(let j=0;j<p.count;j++){let y=j/5|0,x=j%5;p.setZ(j,y*.024*Math.sin(4*t+k-y*.75+x*.5));p.setY(j,1.525-y*.305+(y===10?Math.abs(2-x)*.18:0))}
 p.needsUpdate=true
 })
 if(!petals.visible)return
 for(let j=0;j<count;j++){
 let a=j*2.399+t*.057,r=3+j*47%123*.09,x=Math.sin(a)*r+Math.sin(t+j)*.25,z=Math.cos(a)*r,y=8-(j*.397+t*(.6+j%4*.18))%8
 if(arena11)y=8-y
 let d=arena11?.024:.047,b=Math.sin(t*4+j)*d,k=j*9
 verts.set([x-b,y,z-d,x+b,y+d,z+d,x+d,y-d,z],k)
 }
 geo.attributes.position.needsUpdate=true
 }
}

