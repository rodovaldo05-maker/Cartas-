function y_(a46, e, t = 15) {
  if (a46.solo || !e) return false;
  if (a46.v.y -= t * e, a46.p.addScaledVector(a46.v, e), a46.r.addScaledVector(a46.w, e), a46.p.y < a46.chao && a46.v.y < 0) {
    a46.p.y = a46.chao;
    let o = -a46.v.y;
    return a46.v.y *= -0.26, a46.v.x *= 0.5, a46.v.z *= 0.5, a46.w.multiplyScalar(0.4), o < 1.3 && (a46.solo = true, a46.v.set(0, 0, 0)), o > 3 ? o : false;
  }
  return false;
}
var me0 = { portao: { de: [3.4, 1.3, 3.4], olha: [0, 2.3, -7], ate: [1.7, 0.6, 0.4], para: [0, 2, -7], dura: 3.4, f: [46, 40] }, vulto: { de: [0.7, 0.55, -1.6], olha: [0, 1.75, -9], ate: [0.4, 0.45, -3], para: [0, 1.8, -6.6], dura: 2.2, f: [36, 38] }, pes: { com: 1, de: [1.75, 0.34, 2], olha: [0, 0.34, 0.1], ate: [1.6, 0.3, 1.6], dura: 1.8, f: 36 }, frente: { com: 1, de: [1.5, 0.45, 4.7], olha: [0, 1.25, 0], ate: [1, 0.4, 3.7], para: [0, 1.32, 0], dura: 2.8, f: 40 }, flanco: { com: 1, de: [3, 0.95, -1.35], olha: [-0.1, 1.35, 0.7], ate: [3.2, 0.7, -0.5], para: [0, 1.3, 0.3], dura: 2.8, f: 46 }, grua: { com: 1, de: [0.95, 1.9, 3.7], olha: [0, 1.3, 0], ate: [0.35, 2.65, 4.3], para: [0, 1.2, 0], dura: 2.6, f: 44 }, lado: { com: 1, de: [4.3, 0.75, 0.9], olha: [0, 1.15, 0.3], ate: [3.7, 0.7, 1.5], dura: 2.6, f: 42 }, rosto: { cab: 1, de: [0.85, -0.2, 1.9], olha: [0, 0.02, 0], ate: [0.55, -0.24, 1.5], dura: 2, f: 32 }, alto: { de: [4.6, 5.8, 4.2], olha: [0, 1.1, -2.6], ate: [4, 5, 4.6], dura: 2.4, f: 50 }, gigante: { de: [1.5, 0.24, 2.6], olha: [0, 1.5, -0.4], ate: [0.45, 0.25, 3.35], para: [0, 1.95, -0.9], dura: 2.8, f: [54, 60], em: 1.2 }, heroi: { de: [1.35, 0.3, 3.3], olha: [0, 1.35, 0], ate: [1, 0.27, 2.8], para: [0, 1.4, 0], dura: 2.8, f: 46 } }, ye = (a46, e, t) => ({ t: a46, ...me0[e], ...t });
function M7(a46, e, { y: t = 0, s: o = 1, dura: r = 0.4, torto: n = 0.2 } = {}) {
  let s = [];
  return { L: s, solta(i, c, l, A = 1) {
    s.length >= e && s.shift(), s.push({ x: i, z: c, t: l, k: o * A * (0.75 + 0.5 * f0(s.length * 3 + i * 7)), g: f0(i * 13 + c * 5) * 6.28 });
  }, cresce(i, c = 1) {
    s.forEach((l, A) => me(a46, A, [l.x, t, l.z], [n * (f0(A) - 0.5), l.g, n * (f0(A + 9) - 0.5)], l.k * Ue((i - l.t) / r, 1.2) * c));
  } };
}
var H1 = (a46, e) => {
  let t = d0().copy(e).sub(a46.p0);
  return [t.dot(a46.lado), t.dot(a46.dir)];
}, R7 = (a46) => a46.lado.x < 0 ? 1 : -1, Pr = (a46, e, t = ["#8b8178", "#6b635e", "#a59a90"]) => {
  for (let o = 0; o < e; o++) a46.fx.estilhaca(a46.mundo((Math.random() - 0.5) * 4.4, 4.5 + Math.random() * 0.5, -6.3), 2, t, { f: 0.5, g: 8, t: 0.09, d: 1, cima: 0 });
};
var S7 = 1.5, y7 = 2.95, t4 = 3.12, jO = ["#8b8178", "#6b635e", "#a49a90"];
function kO(a46) {
  let { fx: e, p0: t, b: o } = a46, r = a46.estado(zn, { topo: 5 }), n = Qf(a46, ["ombro", "pulso", "peito"]), s = d0(), i = d0(), c = d0(), l = d0(), A = Np(a46, e4([0, 0], 15, 6.4, 11), { larg: 0.15 }), p = Np(a46, e4([0, 0], 15, 6.4, 11), { larg: 0.2 });
  r.uBanho.value = 0, p.sulco.visible = false, p.u.uCauda.value = 0.9, p.u.uForca.value = 0;
  let u = [], d = (D, w, C, z, P) => {
    let F = (w + 0.35 * f0(w * 3 + D)) / C * j0 + D * 1.1, U = z + (P - z) * f0(w * 7 + D * 5);
    u.push({ tipo: D, i: w, a: F, r: U, R: ee(1.25, 3.3, f0(w * 11 + D)), y: ee(0.75, 3.2, f0(w * 13 + D * 2)), t: S7 - 0.08 + 0.05 * U + 0.12 * f0(w + D * 9), v: 1.5 + 1.2 * f0(w * 5 + D), s: (D < 3 ? 0.56 : 0.8) + 0.42 * f0(w * 17 + D), f: f0(w * 19 + D) * j0, p: d0(), r3: d0(), g: d0(f0(w) - 0.5, f0(w + 4) - 0.5, f0(w + 8) - 0.5).multiplyScalar(4) });
  };
  for (let D = 0; D < 3; D++) for (let w = 0; w < 8; w++) d(D, w, 8, 1.5, 5);
  R_.forEach((D, w) => {
    for (let C = 0; C < 4; C++) d(3 + w, C, 4, 1.7, 4.4);
  });
  let f = [...[1, 2, 3].map((D) => a46.malha(S_(D), { n: 8, u: r, larg: 0.016 })), ...R_.map((D) => a46.malha(D(), { n: 4, u: r, larg: 0.014 }))], x = a46.malha(Y(Fo(0.5, 7, 3), "#15110f"), { n: u.length, u: r, larg: 0, dupla: true, sombra: false }), M = 14, R = a46.malha(S_(5), { n: M, u: r, larg: 8e-3 }), _ = Array.from({ length: M }, (D, w) => ({ p: d0(), r3: d0(), g: d0(3, 2, 4), s: 0.13 + 0.12 * f0(w), f: w / M * j0, k: f0(w * 3) })), E = false, g = 0, m = 0, b = 0, h = d0(), v = d0(), S = d0(), L = d0(), T = d0(), q = (D, w) => {
    o.osso(D, w);
    let C = w.y, [z, P] = H1(a46, w);
    return w.set(z, C - t.y, P);
  };
  return { clima: { ceu: "#5c4a52", nevoa: "#352a30", luz: "#ffc99a", sol: 0.5, hemi: "#8a7480", claro: 0.76 }, quando: [0.2, 1.2], resto: 0.7, marcos: [[0.1, () => a46.som("servo")], [0.45, () => {
    pA(o, "ombro", s), n.h.ombro = 1, a46.som("nucleo_liga"), e.clarao(s, Qr, 0.8), e.estilhaca(s, 14, Wc, { f: 3.2, g: 5, t: 0.06, d: 0.45, alonga: 1.8, raio: 0.06 }), a46.treme(0.06);
  }], [0.72, () => {
    a46.som("nucleo_carga"), n.h.pulso = 0.6;
  }], [1.05, () => {
    a46.som("servo"), p.u.uForca.value = 1.3;
  }], [S7, () => {
    for (let D of ["terremoto", "nucleo_descarga", "subgrave"]) a46.som(D);
    a46.treme(0.24), n.h.pulso = 1, q("LeftHand", s), e.clarao(o.osso("LeftHand", i), Qr, 0.9), e.poeira(t, 18, 4.5), e.pedras(t, 22, jO, { f: 5, cima: 2.4, t: 0.1, d: 0.9, g: 9, raio: 2 });
  }], [2.1, () => a46.som("zumbe")], [2.5, () => a46.som("servo")], [y7, () => {
    m = 1, a46.som("trava"), a46.som("servo"), n.h.pulso = 1.1, n.h.peito = 0.7;
    let D = o.osso("LeftHand", s);
    e.clarao(D, gc, 0.55), e.estilhaca(D, 12, Wc, { f: 3, g: 6, t: 0.05, d: 0.4, alonga: 2, raio: 0.06 }), a46.treme(0.07);
  }], [t4, () => {
    E = true, a46.som("nucleo_descarga");
    for (let D of [...u, ..._]) {
      D.p.lengthSq() === 0 && (D.p.y = 1);
      let w = Math.hypot(D.p.x, D.p.z) || 1;
      D.v3 = d0(D.p.x / w * 1.4 - D.p.z / w * 1.1, -2.6 - 1.5 * f0(D.i || 1), D.p.z / w * 1.4 + D.p.x / w * 1.1), D.fis = { p: D.p, v: D.v3, r: D.r3, w: D.g.clone().multiplyScalar(1.6), chao: 0.07 * D.s + (D.tipo === 5 ? 0.09 : 0.02), solo: false };
    }
  }], [3.5, () => {
    a46.som("terremoto"), a46.som("pedra"), a46.treme(0.26);
  }]], anda({ t: D, dt: w, relogio: C, fim: z }) {
    let P = Ge(z);
    r.uSome.value = P, A.u.uT.value = p.u.uT.value = C, A.u.uFrente.value = 9.5 * Ge(Ie((D - 0.46) / 1)) + 1e-3, A.u.uForca.value = (0.55 + 0.75 * h0(D, 1.3, 1.6) * (1 - h0(D, t4, t4 + 0.5)) + (m && !E ? 0.8 : 0)) * (1 - P), A.u.uSulco.value = 0.8 * (1 - P), p.u.uFrente.value = D < S7 ? 0.01 : (D - S7) * 7 % 11, E && (p.u.uForca.value *= Math.exp(-9 * w)), p.u.uForca.value *= 1 - P;
    for (let [B, V] of [["ombro", 0.3], ["pulso", D > 1 && !E ? 0.42 : 0.2], ["peito", 0.22]]) n.h[B] += (V * (D > 0.45 ? 1 : 0) * (1 - P) - n.h[B]) * (1 - Math.exp(-4.5 * w));
    n.passo(), w && !m && (b += w * (0.7 + 0.6 * h0(D, 1.5, 2.6)));
    let [F, U] = H1(a46, a46.cam.position), I = Math.atan2(F, U);
    for (let B of u) {
      let V = Ie((D - B.t) / 0.55), G = B.a + b * B.v - 0.7, H = Math.cos(G - I);
      if (me(x, u.indexOf(B), [Math.sin(B.a) * B.r, 0.018, Math.cos(B.a) * B.r], [0, B.f, 0], V > 0.02 && B.tipo < 3 ? B.s * 1.15 * Math.min(1, V * 6) : 0), !E && V > 0) {
        let N = Ge(V), k = ee(B.r, B.R, Ge(Ie((D - B.t - 0.15) / 0.8))), K = ee(B.a, G, h0(D, B.t + 0.1, B.t + 0.7));
        B.p.set(Math.sin(K) * k, ee(-0.12, B.y * (1 - 0.42 * Math.max(0, H)) + (m ? 0 : 0.12 * Math.sin(C * 2.4 + B.f)), 1 - (1 - N) ** 2.2), Math.cos(K) * k), m ? (B.p.x *= 1 - 0.1 * h0(D, y7, t4), B.p.z *= 1 - 0.1 * h0(D, y7, t4)) : w && B.r3.addScaledVector(B.g, w * V * 0.55);
      } else E && B.fis && y_(B.fis, w, 19) && g < 16 && (g++, a46.mundo(B.p.x, 0.05, B.p.z, s), e.poeira(s, 3, 1.6), e.pedras(s, 3, jO, { f: 2.4, cima: 1.6, t: 0.06, d: 0.6, g: 12, raio: 0.2 }), g % 5 === 1 && (a46.som(B.tipo > 2 ? "placa" : "pedra"), a46.treme(0.09)));
      me(f[B.tipo], B.i, [B.p.x, B.p.y, B.p.z], [B.r3.x, B.r3.y + B.f, B.r3.z], V > 0 ? B.s : 0);
    }
    if (q("LeftHand", h), q("LeftForeArm", v), T.copy(h).sub(v).normalize(), S.set(0, 1, 0).cross(T).normalize(), L.crossVectors(T, S), _.forEach((B, V) => {
      let G = Ie((D - 1.42 - 0.04 * V) / 0.6), H = B.f + b * 4.2;
      if (!E && G > 0) {
        let N = ee(1.5, 0.27 + 0.1 * B.k, Ge(G)) * (m ? 1 - 0.3 * h0(D, y7, t4) : 1);
        B.p.copy(v).lerp(h, -0.1 + 1.25 * ((B.k + b * 0.35) % 1)).addScaledVector(S, Math.cos(H) * N).addScaledVector(L, Math.sin(H) * N), B.p.y = ee(0, B.p.y, Ge(G)), w && !m && B.r3.addScaledVector(B.g, w);
      } else E && B.fis && y_(B.fis, w, 19);
      me(R, V, [B.p.x, B.p.y, B.p.z], [B.r3.x, B.r3.y, B.r3.z], G > 0 ? B.s * Math.min(1, G * 3) : 0);
    }), !(z || !w)) {
      if (D > 0.5 && D < t4 && Math.random() < 0.5) {
        let B = Math.random() * j0, V = 1 + Math.random() * 4;
        e.estilhaca(a46.mundo(Math.sin(B) * V, 0.05, Math.cos(B) * V, c), 1, Wc, { f: 0.4, g: -2.6, cima: 1.6, t: 0.05, d: 0.9, raio: 0.2 });
      }
      D > 1 && D < 2.9 && Math.random() < 0.3 && e.estilhaca(o.osso("LeftForeArm", c).lerp(o.osso("LeftHand", l), Math.random()), 1, [Qr, gc], { f: 1.8, g: 3, t: 0.035, d: 0.3, alonga: 2.4, raio: 0.06 });
    }
  } };
}
var L_ = ["cabeca", "peito", "bacia", "bracoE", "antebracoE", "maoE", "bracoD", "antebracoD", "maoD", "coxaE", "canelaE", "peE", "coxaD", "canelaD", "peD"], ge0 = [[/^(Neck|Head)/, 0], [/^(Spine[12]|(Left|Right)Shoulder$)/, 1], [/^(Hips|Spine)$/, 2], ...["Left", "Right"].flatMap((a46, e) => [[new RegExp(`^${a46}Arm$`), 3 + e * 3], [new RegExp(`^${a46}ForeArm$`), 4 + e * 3], [new RegExp(`^${a46}Hand`), 5 + e * 3], [new RegExp(`^${a46}UpLeg$`), 9 + e * 3], [new RegExp(`^${a46}Leg$`), 10 + e * 3], [new RegExp(`^${a46}(Foot|Toe)`), 11 + e * 3]])], __ = /* @__PURE__ */ new WeakMap(), XO = /* @__PURE__ */ new WeakMap(), KO = (a46) => {
  if (__.has(a46)) return __.get(a46);
  let e = 1;
  for (let t = a46; t; t = t.parent) {
    let o = (t.name || "").replace(/^mixamorig:?/, ""), r = ge0.find(([n]) => n.test(o));
    if (r) {
      e = r[1];
      break;
    }
  }
  return __.set(a46, e), e;
}, QO = (a46, e, t) => {
  let o = 0, r = -1;
  for (let n = 0; n < 4; n++) {
    let s = e.getComponent(t, n);
    s > r && (r = s, o = a46.getComponent(t, n));
  }
  return o;
};
function be0(a46) {
  let e = a46.geometry, t = XO.get(e);
  if (t) return t;
  let o = e.attributes.skinIndex, r = e.attributes.skinWeight, n = e.index, s = n ? n.count : o.count, i = (f) => n ? n.getX(f) : f, c = a46.skeleton.bones.map(KO), l = new Uint8Array(o.count), A = /* @__PURE__ */ new Map(), p = [], u = [], d = new Uint32Array(s);
  for (let f = 0; f < o.count; f++) l[f] = c[e.userData.dono ? e.userData.dono[f] : QO(o, r, f)];
  for (let f = 0; f < s; f += 3) {
    let x = [i(f), i(f + 1), i(f + 2)], M = x.map((_) => l[_]), R = M[0] === M[1] || M[0] === M[2] ? M[0] : M[1];
    for (let _ = 0; _ < 3; _++) {
      let E = x[_] * 16 + R, g = A.get(E);
      g === void 0 && (A.set(E, g = p.length), p.push(x[_]), u.push(R)), d[f + _] = g;
    }
  }
  t = new ue();
  for (let f in e.attributes) {
    let x = e.attributes[f], M = x.itemSize, R = x.isInterleavedBufferAttribute ? null : new x.array.constructor(p.length * M);
    if (R) p.forEach((_, E) => {
      for (let g = 0; g < M; g++) R[E * M + g] = x.array[_ * M + g];
    }), t.setAttribute(f, new et(R, M, x.normalized));
    else {
      let _ = new Float32Array(p.length * M);
      p.forEach((E, g) => {
        for (let m = 0; m < M; m++) _[g * M + m] = x.getComponent(E, m);
      }), t.setAttribute(f, new et(_, M));
    }
  }
  return t.setAttribute("pedaco", new et(new Float32Array(u), 1)), t.setIndex(new et(d, 1)), XO.set(e, t), t;
}
var $O = /* @__PURE__ */ new WeakMap(), ve0 = (a46, e) => {
  let t = $O.get(a46);
  if (!t) {
    t = new b1(), t.setIndex(a46.index);
    for (let o in a46.attributes) t.setAttribute(o, a46.attributes[o]);
    $O.set(a46, t);
  }
  return t.instanceCount = e, t;
}, xe0 = If.replace(/uSome/g, "sumido"), YO = "uniform float uDerrete,uSuga,uTorce,uVivo;uniform vec3 uPonto,uMiolo;varying float vPs;varying vec3 vInteiro;", Me0 = `{vec4 w=bindMatrix*vec4(transformed,1.);vInteiro=w.xyz;w=uPed[iP]*w;
  if(uDerrete>0.){float n=.5+.5*sin(w.x*21.+w.z*17.+w.y*3.),q=smoothstep(0.,1.,uDerrete*1.5-.5*n*(1.-uDerrete)),y=max(0.,w.y)*mix(1.,.035+.05*n,q);float esp=q*(1.-smoothstep(.0,1.1,y))*(.9+.7*n);w.y=mix(w.y,y,step(0.,w.y));w.xz=uPonto.xz+(w.xz-uPonto.xz)*(1.+esp);}
  if(uSuga>0.){vec3 d=w.xyz-uPonto;float l=length(d),k=clamp(uSuga*(1.+l*.34)-l*.34,0.,1.);k=k*k;float a=k*uTorce*(1.+.4*l),c=cos(a),s=sin(a);d.xz=mat2(c,-s,s,c)*d.xz;w.xyz=uPonto+d*(1.-k)*vec3(1.,1.+k*.6,1.);}
  transformed=(bindMatrixInverse*w).xyz;}`;
function ZO(a46, e, { planos: t = null, miolo: o = e.b.visual.energia, topo: r = 2.3 } = {}) {
  let n = e.b, s = t ? t.length + 1 : L_.length, i = { ...ga(a46.lume, { topo: r }), uPed: { value: Array.from({ length: s }, () => new qe()) }, uPs: { value: new Float32Array(s) }, uDerrete: { value: 0 }, uSuga: { value: 0 }, uTorce: { value: 7 }, uVivo: { value: 1 }, uPonto: { value: d0() }, uMiolo: { value: new W0(o) }, uPl: { value: Array.from({ length: Math.max(1, t?.length || 0) }, () => new Oa(0, 1, 0, -99)) } };
  i.uBanho.value = 0, i.uGrao.value = 13;
  let c = new Te(), l = [], A = /* @__PURE__ */ new Map(), p = `|desfaz${s}${t ? "f" : "j"}`, u = `${B1}uniform mat4 uPed[${s}];uniform float uPs[${s}];${YO}${t ? "varying float vFatia;" : "attribute float pedaco;"}`, d = t ? "int iP=gl_InstanceID;vFatia=float(iP);" : "int iP=int(pedaco+.5);", f = `${B1}${YO}${t ? `varying float vFatia;uniform vec4 uPl[${t.length}];` : ""}`, x = t ? `float fat=0.;for(int i=0;i<${t.length};i++)fat+=step(uPl[i].w,dot(uPl[i].xyz,vInteiro));if(abs(fat-vFatia)>.5)discard;` : "", M = (T, q) => {
    T.vertexShader = T.vertexShader.replace("#include <common>", `#include <common>
${u}${q ? "attribute vec3 suave;" : ""}`).replace("void main() {", `void main() {
${d}vPs=uPs[iP];`).replace("#include <defaultnormal_vertex>", `objectNormal=mat3(uPed[iP])*objectNormal;
#include <defaultnormal_vertex>`), q && (T.vertexShader = T.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
transformed+=suave*.0095;`)), T.vertexShader = T.vertexShader.replace("#include <project_vertex>", Me0 + `
#include <project_vertex>` + Bf.replace(`#ifdef USE_INSTANCING
mu=instanceMatrix*mu;vPd+=instanceMatrix[3].xyz;
#endif`, ""));
  }, R = (T, q, D) => {
    T.fragmentShader = T.fragmentShader.replace("#include <common>", `#include <common>
` + f).replace("#include <opaque_fragment>", `${x}float sumido=max(uSome,vPs);${xe0}${q}outgoingLight=mix(outgoingLight,uLume*1.35+.12,rFio);${D}
#include <opaque_fragment>`);
  }, _ = (T, q, D, w) => {
    let C = new tn(t ? ve0(T, s) : T, q);
    return C.bindMode = "detached", C.bind(D.skeleton, D.bindMatrix), C.matrixAutoUpdate = false, C.matrix.copy(D.bindMatrix), C.frustumCulled = false, C.castShadow = w, C.userData.proprio = false, c.add(C), l.push(C), C;
  };
  n.corpo.traverse((T) => {
    if (!T.isSkinnedMesh || T.parent.isMesh) return;
    for (let P = T; P && P !== n.corpo; P = P.parent) if (!P.visible) return;
    let q = T.material, D = q.clone(), w = q.isMeshBasicMaterial, C = o7(T), z = t ? T.geometry : be0(T);
    if (D.color.copy(q.color), w || (D.side = Tt), D.onBeforeCompile = (P, F) => {
      q.onBeforeCompile(P, F), Object.assign(P.uniforms, i), M(P, false), R(P, w ? "outgoingLight=mix(outgoingLight,uTom,uTinge);" : UL, w ? "" : "if(!gl_FrontFacing)outgoingLight=mix(uMiolo*.55,uMiolo*1.25+.1,uVivo);");
    }, D.customProgramCacheKey = () => q.customProgramCacheKey() + p, _(z, D, T, !w && C !== "tracos"), !w && z.attributes.suave && !z.attributes.chama) {
      let P = new it({ color: "#0b0912", side: Pt, fog: false });
      P.onBeforeCompile = (F) => {
        Object.assign(F.uniforms, i), M(F, true), R(F, "outgoingLight=mix(outgoingLight,uTom,uTinge);", "");
      }, P.customProgramCacheKey = () => "traco" + p, _(z, P, T, false);
    }
  }), a46.raiz.add(c), n.raiz.visible = false, a46.limpa(() => {
    for (let T of A.values()) T.dispose();
  });
  let E = d0(), g = new Re(), m = new qe(), b = d0(1, 1, 1), h = d0(), v = Array.from({ length: s }, (T, q) => ({ i: q, nome: t ? "fatia" + q : L_[q], c: d0(0, 1, 0), p: d0(0, 1, 0), q: new Re(), v: d0(), w: d0(), raio: 0.12, livre: false, solo: false, s: 1, some: 0, tem: false })), S = [], L = { u: i, raiz: c, malhas: l, peca: v, congelado: false, de: (T) => v[L_.indexOf(T)], mostra(T) {
    c.visible = T;
  }, congela() {
    if (L.congelado) return L;
    if (L.congelado = true, n.raiz.updateMatrixWorld(true), t) {
      let q = Math.sin(n.raiz.rotation.y), D = Math.cos(n.raiz.rotation.y), w = n.osso("Head", E).y / 1.52;
      t.forEach(({ n: [C, z, P], d: F }, U) => {
        h.set(C * D + P * q, z, -C * q + P * D).normalize(), i.uPl.value[U].set(h.x, h.y, h.z, F * w + h.dot(E.copy(n.raiz.position)));
      });
    }
    for (let q of l) {
      let D = A.get(q.skeleton);
      D || (q.skeleton.update(), D = new tc(q.skeleton.bones, q.skeleton.boneInverses), D.boneMatrices.set(q.skeleton.boneMatrices.subarray(0, D.boneMatrices.length)), D.update = () => {
      }, A.set(q.skeleton, D)), q.skeleton = D, q.castShadow = false;
    }
    let T = v.map(() => ({ n: 0, c: d0(), a: d0(9, 9, 9), z: d0(-9, -9, -9) }));
    return n.corpo.traverse((q) => {
      if (!q.isSkinnedMesh || q.parent.isMesh || o7(q) === "tracos") return;
      for (let F = q; F && F !== n.corpo; F = F.parent) if (!F.visible) return;
      let D = q.geometry.attributes, w = D.skinIndex, C = D.skinWeight, z = Math.max(1, Math.floor(w.count / 420)), P = t ? null : q.skeleton.bones.map(KO);
      for (let F = 0; F < w.count; F += z) {
        if (h.fromBufferAttribute(D.position, F), q.applyBoneTransform(F, h), h.applyMatrix4(q.matrixWorld), !Number.isFinite(h.x)) continue;
        let U = t ? i.uPl.value.reduce((B, V) => B + (V.x * h.x + V.y * h.y + V.z * h.z >= V.w ? 1 : 0), 0) : P[q.geometry.userData.dono ? q.geometry.userData.dono[F] : QO(w, C, F)], I = T[U];
        I.n++, I.c.add(h), I.a.min(h), I.z.max(h), S.length < 900 && S.push([U, h.clone()]);
      }
    }), T.forEach((q, D) => {
      let w = v[D];
      if (!q.n) return;
      w.tem = true, w.c.copy(q.c).divideScalar(q.n), w.p.copy(w.c);
      let C = q.z.sub(q.a).toArray().sort((z, P) => z - P);
      w.raio = Ie(C[0] * 0.42, 0.05, 0.24);
    }), L;
  }, solta(T, q, D) {
    return typeof T == "string" && (T = L.de(T)), T.livre = true, T.solo = false, T.v.copy(q), D ? T.w.copy(D) : T.w.set(f0(T.i * 3 + 1) - 0.5, f0(T.i * 5 + 2) - 0.5, f0(T.i * 7 + 3) - 0.5).multiplyScalar(16), T;
  }, explode(T, { f: q = 5, cima: D = 3, dir: w = null, junto: C = 0.5, so: z = null } = {}) {
    for (let P of v) !P.tem || z && !z(P) || (h.copy(P.p).sub(T), h.y *= 0.6, h.lengthSq() < 1e-4 && h.set(0, 1, 0), h.normalize().multiplyScalar(q * (0.65 + 0.7 * f0(P.i + 3))), w && h.addScaledVector(w, q * C), h.y += D * (0.6 + 0.8 * f0(P.i * 2 + 9)), L.solta(P, h));
  }, ponto(T = d0(), q) {
    for (let D = 0; D < 12; D++) {
      let w = S[Math.floor(Math.random() * S.length)];
      if (!w) break;
      if (!(q && !q(v[w[0]]))) return T.copy(w[1]).applyMatrix4(i.uPed.value[w[0]]);
    }
    return T.copy(e.p).add(h.set(0, 1.1, 0));
  }, passo(T, q = 13) {
    for (let D of v) {
      if (D.livre && T && !D.solo) {
        D.v.y -= q * T, D.p.addScaledVector(D.v, T);
        let w = D.w.length();
        w > 0.01 && D.q.premultiply(g.setFromAxisAngle(h.copy(D.w).divideScalar(w), w * T)), D.p.y < D.raio && D.v.y < 0 && (D.p.y = D.raio, D.v.y < -1.6 ? (D.bateu = -D.v.y, D.v.y *= -0.34, D.v.x *= 0.62, D.v.z *= 0.62, D.w.multiplyScalar(0.55)) : (D.v.y = 0, D.v.x *= 0.8, D.v.z *= 0.8, D.w.multiplyScalar(0.7), Math.hypot(D.v.x, D.v.z) < 0.25 && (D.solo = true)));
      }
      i.uPs.value[D.i] = D.some, m.compose(D.p, D.q, b.setScalar(Math.max(1e-3, D.s))), i.uPed.value[D.i].copy(m).multiply(m.makeTranslation(-D.c.x, -D.c.y, -D.c.z));
    }
  } };
  return L;
}
function E_(a46, e, t, o, r) {
  let { fx: n, lut: s, rx: i, rz: c, meta: l } = a46, A = a46.lume, p = s.b, u = d0(), d = d0(), f = a46.estado("#8d80a6", { topo: 2.2 }), x = a46.estado(A, { topo: 2.2 }), M = 0.74 + t.nat.raio * 0.62, R = c - M, _ = s.porta, E = Math.atan2(a46.dir.x, a46.dir.z);
  f.uTom.value.set("#3d3a44"), f.uBanho.value = x.uBanho.value = 0, f.uSome.value = x.uSome.value = 1, f.uGrao.value = x.uGrao.value = 13;
  let g = a46.replica({ u: f, slots: /^(?!fendas)/ }), m = a46.replica({ u: f, slots: /^fendas/ });
  s.assume(2, true);
  let b = a46.replica({ u: x });
  s.assume(0, true);
  let h = j5(a46), v = [g, m, b], S = a46.veu(Fo(1.5, 13, 3, 0.3), "#0a0614", { soma: false, op: 0, ordem: 1 });
  S.position.set(i, 0.02, c);
  let L = 2, T = 0, q = 0, D = 0, w = 0, C = 0, z = 0, P = -1, F = 0;
  a46.lut0 = s.p.clone(), a46.limpa(() => {
    s.guiado = null, p.segura = null, p.cor.breu.value = 0, p.raiz.visible = true, s.sombra(true), t.b.medo = 0, s.assume(0, true), s.p.copy(a46.lut0), s.dir = Math.PI, p.raiz.rotation.y = Math.PI, p.soltar(), _?.fecha();
  });
  let U = 1 / 60, I = (X, J, n0) => Ie((X - J) / (n0 - J)), B = (X) => 1.15 * I(X, Je.anda, Je.anda + 0.25) * (1 - 0.55 * I(X, Je.gira[0] - 0.05, Je.gira[0] + 0.15)) * (1 - I(X, Je.gira[1] - 0.12, Je.ouve)) + 1.75 * I(X, Je.vai2, Je.vai2 + 0.14) * (1 - I(X, Je.chega - 0.16, Je.chega)), V = [0];
  for (let X = 1; X * U < Je.chega + 0.1; X++) V.push(V[X - 1] + B(X * U) * U);
  let G = V[V.length - 1], H = R / G, N = (X) => {
    let J = Ie(X / U, 0, V.length - 1.001), n0 = Math.floor(J);
    return (V[n0] + (V[n0 + 1] - V[n0]) * (J - n0)) * H;
  }, k = (X) => 0.2 * Math.sin((X - Je.anda) * 2.6) * h0(X, Je.anda, Je.anda + 0.5) * (1 - h0(X, Je.vai2, Je.chega)), K = [[1.9, 0.35, 0], [-1.9, 0.35, 0], [0, 0, 1.15]], W = (X) => {
    t.b.osso("Spine2", d), a46.som("almaEco"), a46.som("alma" + X), a46.som(["bebe", "esmaga", "trevas"][X]), a46.treme(0.13), n.clarao(d, A, 2.2 + 0.4 * X), n.clarao(d, "#ffffff", 0.9), n.anel(l, A, 2.4, 0.4, 0.4, { chao: true }), n.nevoa(d, 9, { f: 2.2, r: 0.24, d: 0.7, raio: 0.4, cor: A }), n.estilhaca(d, 16, [A, "#ffffff", "#3a2466"], { f: 6, t: 0.12, d: 0.5, g: 2, alonga: 2.4 }), n.fissuras(l, 1 + 0.5 * X, ["#1a1028", A, "#ffffff"], 3), t.b.brilho = 1, t.b.fazer(["dano", "dano2", "danoBarriga"][X]), t.b.medo = 0.5 + 0.25 * X, T = [0.22, 0.38, 0.5][X], w = [0.12, 0.24, 0.4][X];
  }, $ = (X) => {
    let J = X > Je.corte2 ? -10.6 - (X - Je.corte2) * 1.5 : X > Je.corte1 ? -0.7 - (X - Je.corte1) * 1.55 : c - Math.max(0, (X - Je.sai - 0.17) * 1.5), n0 = c - J;
    return [X > Je.corte1 ? 0 : 0.72 * h0(n0, 0, 0.75) * (1 - h0(n0, 1.7, 3.2)), J];
  };
  return { so: true, nome: "Casca Vazia", sai: Je.dur - 0.3, foco: () => C > Je.corte1 && C < Je.corte3 ? s.p : l, cam: [[0, [-2.4, 0.75, 2.7], [0, 1.4, 0], [-3, 0.8, 3.1], [0, 1.35, 0.7], 2.25], [2.25, [-4.9, 0.9, 2.6], [0, 1.2, 1.5], [-4.3, 0.85, 2.9], [0, 1.2, 1.9], 2.6], [Je.chega - 0.06, [-3.5, 1.45, 3.1], [0, 1.4, 3.45], [-3, 1.5, 3.15], [0, 1.46, 3.5], 2.05], [Je.saem[0] - 0.12, [-3.9, 0.7, 5], [0, 1.35, 3], [-3.4, 0.65, 4.8], [0, 1.2, 3.2], 2.1], [Je.surta, [-3.5, 0.85, 2.3], [0, 1.2, 3.7], [-3, 0.8, 2.15], [0, 1.25, 3.75], 2.55], [Je.troca + 0.08, [-2.5, 0.85, 1.9], [0, 1.2, 3.7], [-2.1, 0.8, 1.5], [0, 1.25, 3.7], 2.8, { em: "rival" }], [Je.sai, [-1.9, 0.75, 0.3], [0.2, 1.15, 3.4], [-1.7, 0.6, -1.1], [0.2, 1.2, 1.2], 2, { em: "rival" }], [Je.corte1, [-0.85, 0.5, -4.6], [0.1, 1.2, -0.4], [-0.75, 0.46, -7], [0.05, 1.25, -3.2], 2.5, { em: "reta", leva: 1.8 }], [Je.corte2, [-2.3, 0.5, -8.4], [0.1, 1.25, -11], [-1.7, 0.45, -10.4], [0, 1.45, -14.4], 2.7, { em: "reta", leva: 2.4 }], [Je.corte3, [-1.9, 1.5, 5.4], [0.2, 0.85, 1.6], [-1.5, 1.2, 5], [0.15, 0.75, 1.9], 1.7, { em: "reta", leva: 2.8 }]], marcos: [[0.38, () => {
    a46.som("alma1"), a46.som("aura");
  }], [0.68, () => a46.som("alma2")], [1.1, () => a46.som("alma0")], [Je.gira[0], () => {
    a46.som("tecido_1"), a46.som("almaEco");
  }], [Je.ouve + 0.08, () => a46.som("alma2")], [Je.ouve + 0.62, () => a46.som("tecido_1")], [Je.chega + 0.1, () => a46.som("alma2")], [Je.toca, () => {
    a46.som("tecido_1"), a46.som("trevas"), a46.osso("RightHand", d), n.nevoa(d, 4, { f: 0.6, r: 0.08, d: 0.7, cor: A }), t.b.medo = 0.7;
  }], ...Je.tapas.map((X) => [X, () => {
    a46.som("tapa_1"), t.b.molas.chuta("tt", -60), t.b.molas.chuta("hi", 90);
  }]), ...Je.saem.map((X, J) => [X, () => {
    a46.som("almaSai"), a46.osso("Spine2", d), n.clarao(d, A, 1.8), n.nevoa(d, 10, { f: 1.6, r: 0.22, d: 0.7, raio: 0.4, cor: A }), h[J].a.copia(p);
  }]), ...Je.almas.map((X, J) => [X, () => W(J)]), [Je.cai + 0.32, () => {
    a46.som("queda"), n.poeira(s.p, 10, 1.6);
  }], [Je.surta, () => {
    r.segura("possesso"), t.b.medo = 1, a46.som("susto"), a46.som("subgrave"), a46.som("convoca"), n.anel(l, A, 0.4, 3.6, 0.5, { chao: true });
  }], [Je.surta + 0.4, () => {
    a46.som("esmaga"), a46.treme(0.14), n.poeira(l, 10, 2);
  }], [Je.surta + 1.96, () => {
    a46.som("terror"), n.fissuras(l, 3, ["#1a1028", A, "#ffffff"], 3);
  }], [Je.troca - 0.2, () => {
    a46.som("convoca");
  }], [Je.troca, () => {
    q = 1, t.b.osso("Spine2", d), e.congela(), t.b.medo = 0, t.p.y = 0, g.congela(), m.raiz.visible = false, f.uSome.value = 0, a46.treme(0.26), n.clarao(d, A, 4.4), n.clarao(d, "#ffffff", 1.6), n.anel(l, A, 0.5, 6, 0.7, { chao: true }), n.racha(l, 2.4, A), n.nevoa(d, 18, { f: 3.2, r: 0.32, d: 1, abre: 1, cor: A }), a46.mundo(i, 0, c, u), s.assume(2, true), s.guiado = { x: u.x, z: u.z, dir: E + Math.PI, v: 0, luta: 0, ja: true }, p.pesoLuta = p.luta = 0, p.pes.zera(), p.molas.zera();
  }], [Je.inteiro + 0.02, () => {
    a46.som("alma2"), a46.som("terror"), p.raiz.visible = true, s.sombra(true), b.raiz.visible = false, p.acender(A, 1, true);
  }], ...Je.donos.map(([X, J]) => [X, () => {
    s.assume(J, true), a46.som("alma" + J), a46.som("almaEco"), a46.osso("Spine2", d), n.clarao(d, A, 2.4), n.nevoa(d, 8, { f: 2, r: 0.22, d: 0.6, raio: 0.4, cor: A }), n.estilhaca(d, 12, [A, "#ffffff", "#3a2466"], { f: 5, t: 0.1, d: 0.45, g: 2, alonga: 2.2 }), p.acender(A, 1, true);
  }]), [Je.donos[2][0] + 0.56, () => a46.som("tecido_1")], [Je.sai - 0.5, () => {
    _ && (_.abre(A), a46.som("portao"));
  }], [Je.cafune + 0.05, () => a46.som("tapa_1")], [Je.cafune + 0.3, () => {
    a46.som("alma2");
  }], [Je.volta[0], () => {
    a46.som("tecido_1"), a46.som("almaEco");
  }], [Je.limiar, () => {
    a46.som("alma2"), a46.som("aura");
  }], [Je.fecha, () => {
    _?.fecha(), a46.som("portao");
  }], [Je.fecha + 1.15, () => {
    if (a46.som("terremoto"), a46.treme(0.12), _) for (let X of [-2, 2]) n.poeira(d0(X, 0, _.s * 14.8), 8, 2.4);
  }]], anda({ t: X, dt: J, relogio: n0 }) {
    if (L && J && !--L) for (let a0 of v) a0.raiz.visible = false;
    if (C = X, t.emp.set(0, 0, 0), q) {
      let a0 = s.guiado, [p0, Q] = X > Je.sai ? $(X) : [i, c], [r0, o0] = $(X + 0.03), c0 = X > Je.sai, l0 = c0 ? 1.5 * Math.min(1, (X - Je.sai) / 0.35) : 0;
      a46.mundo(p0, 0, Q, u), a0.x = u.x, a0.z = u.z, a0.v = l0, a0.dir = E + Math.PI + (c0 && Math.abs(o0 - Q) < 1 && Q - o0 > 0.01 ? -Math.atan2(r0 - p0, Q - o0) : 0), p.cor.breu.value = X > Je.corte3 ? 0 : Ge((Math.abs(u.z) - 15.6) / 2);
    } else {
      let a0 = N(X), p0 = (N(X + 0.02) - N(X - 0.02)) / 0.04, Q = k(X), r0 = (k(X + 0.02) - k(X - 0.02)) / 0.04;
      a46.mundo(Q, 0, a0, u), s.guiado = { x: u.x, z: u.z, dir: E + (p0 > 0.2 ? Math.atan2(r0, p0) * 0.6 : 0), v: p0, luta: 0, alvo: t.b };
      let o0 = Je.tapas.reduce((l0, y0) => l0 + 0.17 * h0(X, y0 - 0.16, y0 - 0.07) * (1 - h0(X, y0 - 0.06, y0)), 0), c0 = h0(X, Je.toca - 0.24, Je.toca) * (1 - h0(X, Je.cai - 0.04, Je.cai + 0.2));
      p.segura = c0 > 0 ? { em: { Right: ["Neck", c0, -0.02, 0.04 + o0, 0.03] } } : null;
    }
    if (X > Je.saem[0] - 0.1 && !q && (g.raiz.visible = m.raiz.visible = true, f.uSome.value = 0, p.raiz.visible = false), f.uTinge.value += (w - f.uTinge.value) * Math.min(1, J * 7), f.uEscuro.value = 1 - 0.7 * f.uTinge.value, q && J && (p.raiz.visible = X > Je.inteiro && X < Je.corte3, X < Je.inteiro && (b.raiz.visible = true, x.uSome.value = 1 - h0(X, Je.troca + 0.1, Je.inteiro), x.uBanho.value = 0.9 * (1 - h0(X, Je.troca, Je.inteiro)))), h.forEach((a0, p0) => {
      let Q = Je.saem[p0], r0 = Je.almas[p0], o0 = Math.max(h0(X, 0.2, 0.4) * (1 - h0(X, 1.15, 1.4)), 0.8 * h0(X, Je.ouve - 0.05, Je.ouve + 0.1) * (1 - h0(X, Je.ouve + 0.55, Je.ouve + 0.7)), 0.9 * h0(X, Je.tapas[1], Je.saem[0] - 0.05) * (X < Q ? 1 : 0));
      if (X < Q) {
        let l0 = Math.floor(n0 * 12 + p0 * 5), y0 = o0, U0 = X > Je.ouve - 0.1 && X < Je.saem[0] - 1;
        a0.a.copia(p);
        let Y0 = 0.13 * y0;
        u.set((f0(l0 + p0 * 9) - 0.5) * 2 * Y0 + (U0 ? 0.2 + 0.1 * p0 : (p0 - 1) * 0.1 * y0), 0, (f0(l0 * 3 + p0) - 0.5) * 2 * Y0 - (U0 ? 0.16 : 0)), a0.p.copy(s.p).addScaledVector(a46.lado, u.x).addScaledVector(a46.dir, u.z), a0.p.y = 0;
        let x0 = y0 > 0.05 && (U0 ? p0 === 2 : true) && f0(l0 * 7 + p0 * 3) > 0.2;
        a0.b.raiz.visible = x0, a0.a.u.uSome.value = 0, a0.a.u.uAlfa.value = 0.62 * y0, a0.a.u.uClaro.value = f0(l0 + 4) > 0.8 ? 0.5 : 0, a0.b.raiz.updateMatrixWorld(true), a0.a.brilhoOlhos.opacity = y0;
        return;
      }
      if (X < r0) {
        let l0 = Ie((X - Q) / (r0 - Q)), y0 = l0 * l0 * (3 - 2 * l0) * 0.6 + l0 * 0.4, [U0, Y0, x0] = K[p0], le = (ve, J0) => {
          let Pe = 1 - ve, Se = ee(R, c, 0.5) + Y0;
          return J0.set(2 * Pe * ve * U0 + ve * ve * i, 4 * x0 * Pe * ve, Pe * Pe * (R - 0.12) + 2 * Pe * ve * Se + ve * ve * c);
        };
        le(y0, u), le(Math.min(1, y0 + 0.03), d);
        let he = Math.atan2(d.x - u.x, d.z - u.z);
        X - J < Q && (a0.b.zera(), a0.b.luta = a0.b.pesoLuta = 0.3), a0.poe(u.x, u.y, u.z, E + (d.distanceTo(u) > 1e-4 ? he : 0), 1 - 0.3 * h0(l0, 0.75, 1), Ie((l0 - 0.86) * 6), 0.9, 0.5 * (1 - l0) + 0.9 * h0(l0, 0.6, 1)), a0.vive(J, { luta: 0.3, vel: 5, alvo: null }), J && n.nevoa(a0.b.osso("Spine2", d), 1, { f: 0.5, r: 0.2, d: 0.5, cor: A });
        return;
      }
      let c0 = !q && X > Je.surta && P === p0 ? F : 0;
      if (c0 > 0) {
        let l0 = Math.floor(n0 * 14 + p0);
        a0.poe(i + (f0(l0) - 0.5) * 0.12, t.p.y, c + (f0(l0 + 5) - 0.5) * 0.12, E + Math.PI, 1, 0, 0.55 * c0, 0.5 * c0), a0.vive(J, { luta: 1, alvo: null });
      } else a0.b.raiz.visible = false;
    }), !q && X > Je.surta) {
      let a0 = X - Je.surta;
      if (t.p.y = 0.2 * h0(a0, 0, 0.22) * (1 - h0(a0, 0.3, 0.4)), F = Math.max(0, F - J * 3.4), J && (z -= J) < 0) {
        z = 0.1 + Math.random() * 0.14, P = (Math.max(0, P) + 1 + Math.floor(Math.random() * 2)) % 3, F = 1;
        let p0 = t.b.molas, Q = () => (Math.random() < 0.5 ? -1 : 1) * (0.6 + Math.random() * 0.6);
        p0.chuta("ht", 420 * Q()), p0.chuta("hg", 380 * Q()), p0.chuta("tt", 120 * Q()), p0.chuta("tg", 160 * Q()), p0.chuta("Lel", 260 * Q()), p0.chuta("Rel", 260 * Q()), Math.random() < 0.4 && a46.som("alma" + P);
      }
    }
    if (!q && X > Je.surta && (T = 0.5 + 0.4 * h0(X, Je.surta + 1.4, Je.troca)), e.passo(J), e.u.uTom.value.set("#120a22"), e.u.uTinge.value += (T - e.u.uTinge.value) * Math.min(1, J * 12), e.u.uLume.value.set(A), e.u.uBanho.value = 0.9 * T * (0.75 + 0.25 * Math.sin(n0 * 23)), q) {
      let a0 = r.apaga(X, J, Je.troca, Je.inteiro - 0.08, [A, "#3a2466", "#120a22"], { taxa: 110, sobe: 3 });
      for (let p0 of e.peca) p0.s = 1 - 0.25 * a0;
    }
    if (S.material.opacity = 0.85 * h0(X, Je.almas[0], Je.troca) * (1 - h0(X, Je.sai + 0.6, Je.sai + 1.8)), S.scale.setScalar(0.3 + 0.7 * h0(X, Je.almas[0], Je.troca)), !(!J || (D -= J) > 0)) {
      if (D = 0.04, X > Je.almas[0] && X < Je.inteiro) {
        let a0 = n0 * 5 + Math.random(), p0 = 1.5 - 0.8 * h0(X, Je.almas[0], Je.troca);
        a46.mundo(i + Math.sin(a0) * p0, 0.1 + Math.random() * 0.5, c + Math.cos(a0) * p0, u), n.nevoa(u, 1, { f: 0.5, r: 0.18, d: 0.7, sobe: 1.3, cor: A }), n.octas(u, 1, ["#221a3c", A], { f: 0.8, g: -3, t: 0.1, d: 0.8, cima: 1 });
      } else q && Math.random() < 0.55 && (a46.mundo((Math.random() - 0.5) * 0.7, 0.3 + Math.random() * 0.9, R + (Math.random() - 0.5) * 0.5, u), n.octas(u, 1, ["#8d8894", "#6b6672", "#4a4652"], { f: 0.25, g: -0.7, t: 0.028, d: 1.6, cima: 0.6 }));
      q && X > Je.sai && X < Je.fecha && Math.random() < 0.5 && n.nevoa(d0(s.p.x, 0.1, s.p.z), 1, { f: 0.4, r: 0.15, d: 0.9, sobe: 0.4, cor: "#4a3480" });
    }
  } };
}
E_.so = { clima: { ceu: "#4a3578", nevoa: "#33254f", luz: "#c3a4ff", sol: 0.95, hemi: "#9a86d0", claro: 1.1 }, quando: [0, 0.6], resto: 0.9 };
var $5 = ["#6fe6ff", "#ffc65a", "#c6cfdb"];
function T_(a46, e, t, o, r) {
  let { fx: n, lut: s, rz: i, meta: c } = a46, l = s.b, A = d0(), p = d0(), u = 0.75, d = i - (0.62 + t.nat.raio * 0.5), f = s.dir, x = 0, M = 0, R = false, _ = false, E = Math.max(1.6, t.b.osso("Head", d0()).y);
  a46.limpa(() => {
    s.guiado = null, l.segura = null, t.p.y = 0;
  });
  let g = 1 / 60, m = (S) => h0(S, 0, 0.35) * (1 - h0(S, 1.62, 1.98)), b = [0];
  for (let S = 1; S < 124; S++) b.push(b[S - 1] + m(S * g) * g);
  let h = b[123], v = (S) => {
    let L = Math.min(122.99, Math.max(0, S / g)), T = Math.floor(L);
    return u + (b[T] + (b[T + 1] - b[T]) * (L - T)) / h * (d - u);
  };
  return { so: true, nome: "Nega\xE7\xE3o de Exist\xEAncia", foco: () => x > 1.9 ? c : s.p, cam: [[0, [6, 0.5, 3.6], [0, 1.45, 2.1], [5.2, 0.5, 3.8], [0, 1.4, 2.6], 2], [2, [2.15, 1.8, d - 1.9], [0.02, 1.55, i - 0.3], [1.9, 1.66, d - 1.7], [0, E * 0.62 + 0.72, i - 0.3], 0.8, { em: "rival", leva: 1.5 }], [2.8, [2.9, 1.35, d + 0.75], [0, E * 0.45 + 0.95, d + 0.4], [2.35, 1.45, d + 0.7], [0, E * 0.45 + 0.98, d + 0.36], 1.45, { em: "rival", leva: 1.2 }], [4.25, [1.5, 1.35, d + 2.3], [0, 1.35, d - 0.1], [2, 1.1, d + 4], [0, 1.2, d - 0.2], 2, { em: "rival", leva: 1.4 }]], marcos: [[0, () => r.segura("presoJoelho")], [0.02, () => a46.som("subgrave")], [1, () => a46.som("trevas")], [2.06, () => a46.som("tecido_1")], [2.32, () => {
    a46.som("agarrar"), a46.treme(0.08), r.segura("preso"), t.b.brilho = 0.5;
  }], [2.5, () => a46.som("tecido_2")], [2.74, () => {
    a46.som("subgrave"), a46.treme(0.06);
  }], [2.8, () => {
    a46.som("olho"), a46.som("negacao"), n.olhoDoVazio(l, 1.5, 1.28), l.acender(l.visual.energia, 0.9);
  }], [3.2, () => a46.som("negacao")], [3.62, () => {
    _ = true, e.congela(), a46.som("trevas"), n.anel(r.peito(p), $5[0], 0.7, 0.1, 0.4, { lados: 40, fino: true });
  }], [4.2, () => {
    R = true, a46.som("negacao"), n.buraco(r.peito(p), 0.3, 0.35, $5[0]);
  }], [4.5, () => a46.som("tecido_1")], [4.74, () => a46.som("tecido_2")], [4.92, () => a46.som("tecido_1")]], anda({ t: S, dt: L, relogio: T }) {
    x = S, t.emp.set(0, 0, 0);
    let q = 0.32 * h0(S, 4.26, 4.6), D = v(S) - q, w = (v(S + 0.02) - v(S - 0.02)) / 0.04;
    a46.mundo(0, 0, D, A), s.guiado = { x: A.x, z: A.z, dir: f, v: S < 2 ? w : 0, luta: 0, alvo: t.b }, t.p.y = 0.36 * Ge((S - 2.36) / 0.34);
    let C = Ge((S - 2.18) / 0.13) * (R ? 1 - Ge((S - 4.2) / 0.12) : 1);
    l.segura = C > 0 ? { em: { Left: ["Neck", C, 0, 0.04, 0.13] } } : null, M = h0(S, 2.86, 3.6), e.passo(L), e.u.uTom.value.set("#14152e"), e.u.uTinge.value = M, e.u.uLume.value.set($5[0]), e.u.uBanho.value = M * (1.1 + 0.35 * Math.sin(T * 21));
    let z = r.apaga(S, L, 3.62, 4.24, $5, { taxa: 150, sobe: 1.6, f: 0.6 });
    if (_) for (let P of e.peca) P.s = ee(1, 0.96, z);
    L && S > 2.9 && S < 3.7 && Math.random() < 0.7 && n.estilhaca(r.peito(p), 1, $5, { f: 0.9, g: -1.6, t: 0.05, d: 0.7, raio: 0.4 });
  } };
}
T_.so = { clima: { ceu: "#454a63", nevoa: "#2f3246", luz: "#c6d6f2", sol: 0.72, hemi: "#868da6", claro: 0.95 }, quando: [0, 0.5], resto: 0.8 };
var Re0 = { toca: 2.08, aperta: 2.78, pulsos: [2.86, 3.14, 3.42], desfaz: 3.72, larga: 4.12, vira: 5.75, dur: 6.9 }, Ds = Re0, Se0 = `{vec3 lp=vPd*uGrao+.013,lc=floor(lp),lf=abs(fract(lp)-.5),lw=fwidth(lp);float lm=max(lw.x,max(lw.y,lw.z))+1e-5,longe=distance(vPd,uFonte),lh=fract(sin(dot(lc,vec3(12.99,78.23,37.72)))*43758.5),li=0.;
  for(int i=0;i<3;i++){float liga=step(.34,fract(sin(dot(vec3(lc[(i+1)%3],lc[(i+2)%3],floor(lp[i]+.5)),vec3(7.13,51.7,93.1)))*9137.3));li=max(li,liga*smoothstep(.3,.6,lw[i]/lm)*(1.-smoothstep(.026+lw[i]*.5,.046+lw[i]*1.5,.5-lf[i])));}
  float chega=uAbre-longe*(.85+.3*lh),on=smoothstep(0.,.04,chega);outgoingLight=mix(outgoingLight,mix(uLinha,vec3(1.,.82,.5),exp(-max(0.,chega)*7.)*.55)*(1.1+.35*uPulso),li*on);outgoingLight+=uLinha*uPulso*.16*on;}`;
function ye0(a46) {
  let e = 0, t = d0();
  for (let o of a46.malhas) {
    let r = o.skeleton.bones, n = r.findIndex((A) => /Spine2$/.test(A.name));
    if (n < 0 || o.material.side === Pt) continue;
    let s = d0().setFromMatrixPosition(o.skeleton.boneInverses[n].clone().invert()), i = o.geometry.attributes, c = i.skinIndex, l = i.skinWeight;
    for (let A = 0; A < i.position.count; A++) {
      if (t.fromBufferAttribute(i.position, A).applyMatrix4(o.bindMatrix).sub(s), Math.abs(t.x) > 0.09 || t.y < -0.1 || t.y > 0.07) continue;
      let p = 0;
      for (let u = 0; u < 4; u++) /Spine|Shoulder/.test(r[c.getComponent(A, u)].name) && (p += l.getComponent(A, u));
      p > 0.6 && (e = Math.max(e, t.z));
    }
  }
  return Ie(e, 0.08, 0.34) + 0.1;
}
function q_(a46, e, t, o, r) {
  let { fx: n, lut: s, rz: i, meta: c } = a46, l = s.b, A = d0(), p = d0(), u = d0(), d = d0(), f = 0.75, x = ye0(e), M = i - (0.75 + x), R = s.dir, _ = Qf(a46, ["ombro", "pulso", "peito"]), E = 0, g = false, m = 0.23, b = 0.25, h = l.acoes.remate;
  l.acoes.remate = { ...h, jeito(H, N, ...k) {
    h.jeito?.(H, N, ...k);
    let K = Ge(Ie((N - 1.55) / 0.5)) * (1 - Ge(Ie((N - 4.05) / 0.7)));
    if (!K) return;
    let W = b / 0.25;
    H[T0.qy] -= K * b, H[T0.qi] += K * 8 * W, H[T0.ti] += K * 6 * W, H[T0.hi] -= K * 8 * W, H[T0.Dz] -= K * 0.22, H[T0.Ez] += K * 0.12;
  } }, l.acao === h && (l.acao = l.acoes.remate), a46.limpa(() => {
    l.acoes.remate = h;
  });
  {
    let H = t.b.acoes.presoJoelho;
    t.b.acoes.ajoelhado = { ...H, jeito(N, k) {
      let K = Ge(Ie(k / 0.22));
      N[T0.qy] -= m * K;
    } };
  }
  a46.limpa(() => {
    s.guiado = null, l.segura = null, t.p.y = 0;
  });
  let v = { uFonte: { value: d0(0, 1.3, 0.1) }, uAbre: { value: 0 }, uSolta: { value: 0 }, uPulso: { value: 0 }, uLinha: { value: new W0(zn) } }, S = e.malhas[0]?.skeleton, L = S ? S.bones.findIndex((H) => /Spine2$/.test(H.name)) : -1;
  L >= 0 && v.uFonte.value.setFromMatrixPosition(S.boneInverses[L].clone().invert()).add(d0(0, 0, 0.12));
  for (let H of new Set(e.malhas.map((N) => N.material))) {
    let N = H.onBeforeCompile, k = H.customProgramCacheKey, K = H.side === Pt;
    H.onBeforeCompile = (W, $) => {
      N(W, $), Object.assign(W.uniforms, v), W.fragmentShader = W.fragmentShader.replace("#include <common>", `#include <common>
uniform vec3 uFonte,uLinha;uniform float uAbre,uSolta,uPulso;`).replace("float sumido=max(uSome,vPs);", "float sumido=max(max(uSome,vPs),clamp((uSolta-distance(vPd,uFonte))*2.2,0.,1.02));"), K || (W.fragmentShader = W.fragmentShader.replace("#include <opaque_fragment>", Se0 + `
#include <opaque_fragment>`));
    }, H.customProgramCacheKey = () => k.call(H) + "|linhas";
  }
  let T = 54, q = a46.estado(zn, { topo: 4 }), D = [...Nc[t.id], zn], w = D.map((H, N) => a46.malha(Y(ht(1, N + 3, [1, 0.9, 1], 8), H, { aceso: N === 3 ? 1 : 0, tom: 0.1, ...N === 3 && { escala: 0.75 } }), { n: T, u: q, larg: 0.012 })), C = [];
  q.uBanho.value = 0;
  for (let H of w) for (let N = 0; N < T; N++) me(H, N, [0, 0, 0], null, 0);
  let z = Np(a46, e4([0, i], 9, 2.6, 7), { larg: 0.11 });
  z.u.uForca.value = 0;
  let P = 1 / 60, F = (H) => h0(H, 0, 0.35) * (1 - h0(H, 1.6, 1.96)), U = [0];
  for (let H = 1; H < 122; H++) U.push(U[H - 1] + F(H * P) * P);
  let I = U[121], B = (H) => {
    let N = Ie(H / P, 0, 120.99), k = Math.floor(N);
    return f + (U[k] + (U[k + 1] - U[k]) * (N - k)) / I * (M - f);
  }, V = () => r.peito(p), G = (H) => {
    a46.som(H ? "nucleo_carga" : "nucleo_descarga"), a46.treme(0.07 + 0.03 * H), v.uPulso.value = 1, _.h.ombro = 0.8;
  };
  return { so: true, nome: "Sobrecarga", foco: () => E > 1.9 && E < 4.5 ? c : s.p, cam: [[0, [5.4, 0.6, 3.4], [0, 1.35, 2.1], [4.7, 0.6, 3.6], [0, 1.35, 2.5], 1.9], [1.95, [2.9, 1.45, M + 0.75], [0, 1.4, M + 0.4], [2.45, 1.5, M + 0.95], [0, 1.45, M + 0.36], 1.2, { em: "rival", leva: 1.1 }], [3.2, [2.45, 1.5, M + 0.95], [0, 1.45, M + 0.36], [3.3, 1.2, M + 0.8], [0, 1.25, M + 0.5], 1.25, { em: "rival", leva: 1 }], [4.5, [1.7, 1.25, M + 2.6], [0, 1.25, M], [1.1, 1.05, M + 3.5], [0, 1.2, M - 0.2], 2.3, { em: "rival", leva: 1.4 }]], marcos: [[0.05, () => a46.som("subgrave")], [1.2, () => a46.som("servo")], [Ds.toca, () => {
    t.b.brilho = 0.4, a46.som("placa"), a46.som("agarrar"), a46.treme(0.1), l.osso("LeftHand", A), n.estilhaca(A, 8, [gc, Qr], { f: 2.6, g: 7, t: 0.045, d: 0.35, alonga: 2, raio: 0.06 });
  }], [Ds.aperta, () => {
    pA(l, "ombro", A), n.clarao(A, Qr, 0.6), _.h.ombro = 1, a46.som("nucleo_liga");
  }], ...Ds.pulsos.map((H, N) => [H, () => G(N)]), [Ds.desfaz, () => {
    g = true, e.congela(), a46.som("nucleo_descarga"), a46.som("quebra"), a46.treme(0.2), V(), n.clarao(p, Qr, 1.6), n.clarao(p, gc, 0.7);
    for (let H = 0; H < T * D.length; H++) {
      e.ponto(u);
      let [N, k] = H1(a46, u);
      V();
      let K = u.distanceTo(p);
      C.push({ p: d0(N, u.y - a46.p0.y, k), v: d0(N * 1.1 + (f0(H) - 0.5) * 0.9, 0.5 + 1.1 * f0(H + 3), 0.55 + 0.9 * f0(H + 7)), t: Ds.desfaz + K * 0.55 + 0.12 * f0(H * 3), r: d0(f0(H) * 6, f0(H + 1) * 6, 0), w: d0(f0(H * 5) - 0.5, f0(H * 7) - 0.5, f0(H * 9) - 0.5).multiplyScalar(9), s: 0.026 + 0.026 * f0(H * 11), d: 1 + 0.7 * f0(H * 13) });
    }
  }], [4.62, () => a46.som("servo")], [4.84, () => {
    a46.som("faisca"), l.osso("LeftHand", A), n.estilhaca(A, 7, Wc, { f: 2.6, g: 8, t: 0.045, d: 0.4, alonga: 1.6, raio: 0.06 });
  }], [5.26, () => a46.som("tecido_1")], [5.5, () => a46.som("tecido_2")], [6.02, () => a46.som("servo")]], anda({ t: H, dt: N, relogio: k, fim: K }) {
    E = H, t.emp.set(0, 0, 0), H < 4.4 && (r.segura("ajoelhado"), H > 0.25 && H < 1.7 && (m = Ie(m + (t.b.osso("LeftLeg", d).y - 0.15) * N * 3, 0.14, 0.32)), H > 0.6 && H < 1.55 && (b = Ie(0.33 + (1.08 - t.b.osso("Spine2", d).y) * 0.45, 0.16, 0.42)), t.b.tAcao = H < 1.1 ? H : 1.7 - 0.6 * Math.cos((H - 1.1) * 2.2));
    let W = Ge(K || 0), $ = Ge(Ie((H - Ds.vira) / 0.75)), X = B(H) - 0.9 * h0(H, Ds.vira + 0.35, Ds.dur + 0.1), J = H < 2 ? (B(H + 0.02) - B(H - 0.02)) / 0.04 : 0;
    a46.mundo(0, 0, X, A), s.guiado = { x: A.x, z: A.z, dir: R + $ * Math.PI * 0.94, v: Math.max(0, J), luta: 0, alvo: H < Ds.larga + 0.3 ? t.b : null };
    let n0 = Ge((H - Ds.toca + 0.32) / 0.3) * (1 - Ge((H - Ds.larga) / 0.18));
    l.segura = n0 > 0 ? { em: { Left: ["Spine2", n0, 0, 0.1, x] } } : null, v.uPulso.value *= Math.exp(-6 * N);
    let g0 = 0;
    Ds.pulsos.forEach((a0, p0) => {
      let Q = (H - a0) / 0.22;
      Q > 0 && Q < 1 && (l.osso("LeftArm", d), l.osso(Q < 0.5 ? "LeftForeArm" : "LeftHand", u), Q < 0.5 ? d.lerp(u, Q * 2) : (l.osso("LeftForeArm", d), d.lerp(u, Q * 2 - 1)), N && (n.estilhaca(d, 2, [gc, Qr], { f: 0.7, g: 1, t: 0.06, d: 0.2, raio: 0.07 }), n.clarao(d, Qr, 0.16))), g0 = Math.max(g0, [0.34, 0.8, 1.7][p0] * Ge(Ie((H - a0 - 0.2) / 0.3)));
    }), v.uAbre.value = g0, v.uSolta.value = g ? 1.75 * Ie((H - Ds.desfaz) / 0.8) : 0, z.u.uT.value = k, z.u.uFrente.value = 3.6 * Ge(Ie((H - 3.3) / 0.6)), z.u.uForca.value = h0(H, 3.3, 3.4) * (1 - h0(H, 4.3, 5.1)), z.u.uSulco.value = 0.7 * (1 - W) * h0(H, 3.3, 3.4) * (1 - h0(H, 5, 6)), _.h.ombro += ((H > Ds.aperta && H < 4.3 ? 0.4 : 0.14) * (1 - W) - _.h.ombro) * (1 - Math.exp(-5 * N)), _.h.pulso += ((H > Ds.pulsos[0] && H < 4.3 ? 0.36 : 0.1) * (1 - W) - _.h.pulso) * (1 - Math.exp(-5 * N)), _.passo(), e.passo(N), e.u.uSome.value = 1.02 * h0(H, 4.2, 4.6), C.forEach((a0, p0) => {
      let Q = H - a0.t, r0 = 0;
      Q > 0 && Q < a0.d && (N && (a0.v.y -= (Q < 0.35 ? 0.4 : 5.2) * N, a0.v.multiplyScalar(Math.exp(-0.7 * N)), a0.p.addScaledVector(a0.v, N), a0.r.addScaledVector(a0.w, N), a0.p.y < a0.s && a0.v.y < 0 && (a0.p.y = a0.s, a0.v.y *= -0.3, a0.v.x *= 0.6, a0.v.z *= 0.6, a0.w.multiplyScalar(0.5))), r0 = a0.s * Math.min(1, Q * 14 + 0.4) * (1 - Ge(Ie((Q - a0.d + 0.4) / 0.4)))), me(w[p0 % D.length], Math.floor(p0 / D.length), [a0.p.x, a0.p.y, a0.p.z], [a0.r.x, a0.r.y, a0.r.z], r0);
    }), N && H > Ds.desfaz && H < 4.7 && Math.random() < 0.6 && n.estilhaca(e.ponto(u), 1, Wc, { f: 0.7, g: -1.4, t: 0.05, d: 0.7, raio: 0.2 });
  } };
}
q_.so = { clima: { ceu: "#4e434c", nevoa: "#332a30", luz: "#ffd6ac", sol: 0.62, hemi: "#8d7a80", claro: 0.85 }, quando: [0, 0.5], resto: 0.8 };
var Gi = { kaelen: "#ff9a2a", vael: "#ff2a1e", almas: "#b44cff", original: "#f0b566", espantalho: "#ff8a1c", bruto: "#ff8a35", behemoth: "#ffb42a", septico: "#b6d92e", peste: "#ff3a3a", vanguarda: "#6fd4ff", imperial: "#ffc247", automato: "#ffb04a", cronos: "#ffc44d", laminar: "#ff3b48", lord: "#ff5540", lobisomem: "#8fe6ff", anubis: "#2fe0d0", trovao: "#5f9bff", arauto: "#7f8cff", sombra: "#b48aff", chamas: "#ff9a2e", eclipse: "#ff8f1f" }, Nc = { kaelen: ["#1d1c1f", "#c4561c", "#454a52"], vael: ["#2a282b", "#d8d2d4", "#4a342e"], almas: ["#3a363e", "#d6cbc6", "#76349e"], original: ["#8a5a30", "#c98f4e", "#5a3a20"], espantalho: ["#2b2422", "#c9a24e", "#4a3525"], bruto: ["#7d7c84", "#5d5c66", "#94929a"], behemoth: ["#423c40", "#e0b886", "#963a20"], septico: ["#4d5a22", "#93a834", "#39431c"], peste: ["#2a2830", "#ded0ba", "#8f1620"], arauto: ["#312f40", "#c8703a", "#3a2884"], vanguarda: ["#7f93a8", "#a9bccd", "#4c5f76"], imperial: ["#c98a2c", "#ffdf8a", "#3d2524"], automato: ["#a5562d", "#f0b95a", "#474b54"], cronos: ["#4e4b4d", "#9a5a2d", "#232938"], laminar: ["#2a2d38", "#8a90a4", "#c9cedd"], lord: ["#2a1a22", "#8f1526", "#d8c8c0"], lobisomem: ["#2c2848", "#544c88", "#c9f6ff"], anubis: ["#26242b", "#c9994f", "#d9cfb8"], trovao: ["#1c2030", "#39405a", "#8fb0e6"], sombra: ["#17101f", "#3a2466", "#6d5a9c"], chamas: ["#4a4446", "#2e2a30", "#ff7a1e"], eclipse: ["#3a3035", "#c8963c", "#8e1c22"] }, Zf = d0(0, 1, 0);
function JO(a46, e, t, o) {
  let { T: r, fx: n, lut: s, dir: i, lado: c, p0: l, rx: A, rz: p, meta: u } = a46, d = d0(), f = d0(), x = d0(), M = new r.Quaternion(), R = Gi[t.id], _ = Nc[t.id], E = { cordas(g, m, b, h, v = 0.014) {
    let S = a46.malha(b, { n: g * m, u: h, larg: v, onde: a46.raiz }), L = d0(), T = d0(), q = d0();
    return { m: S, poe(D, w, C, z, P, F, U = 0) {
      x.copy(w).lerp(C, 0.5).add(z);
      let I = (B, V) => {
        let G = 1 - B;
        return V.set(0, 0, 0).addScaledVector(w, G * G).addScaledVector(x, 2 * G * B).addScaledVector(C, B * B);
      };
      for (let B = 0; B < m; B++) {
        let V = B / m, G = (B + 1) / m;
        I(Math.min(V, P), L), I(Math.min(G, P), T), q.copy(T).sub(L);
        let H = q.length(), N = V < P && H > 4e-3 ? F * (1.25 - 0.75 * V) * Math.min(1, (P - V) * m * 0.6 + 0.35) : 0;
        N && M.setFromUnitVectors(Zf, q.divideScalar(H)).multiply(new r.Quaternion().setFromAxisAngle(Zf, B * 0.7 + U)), me(S, D * m + B, L, null, N ? [N, H * 1.22, N] : 0, M);
      }
    } };
  }, parte(g, { n: m = 26, f: b = 7, tam: h = 3 } = {}) {
    e.congela(), n.clarao(g, R, h), n.clarao(g, "#ffffff", h * 0.45), n.pedras(g, m, _, { f: b, cima: 1.6, t: 0.13, d: 1, g: 12, raio: 0.5 }), n.estilhaca(g, m, [R, "#ffffff", R], { f: b * 1.2, g: 5, t: 0.14, d: 0.6, alonga: 2.2, raio: 0.45 });
  }, apaga(g, m, b, h, v, { taxa: S = 60, sobe: L = 2.2, f: T = 0.8 } = {}) {
    let q = h0(g, b, h);
    if (q > 0 && e.u.uLume.value.set(v[0]), e.u.uSome.value = Math.max(e.u.uSome.value, q * 1.02), m && q > 0 && q < 0.95) for (let D = S * m + Math.random(); D > 1; D--) n.estilhaca(e.ponto(d), 1, v, { f: T, g: -L, cima: 1, t: 0.09, d: 0.9, alonga: 1.3, raio: 0.06 });
    return q;
  }, peito: (g = d0()) => t.b.osso("Spine2", g), segura(g = "preso") {
    t.acao !== g && (t.tonto = 0, t.b.fazer(g), t.tonto = 99);
  } };
  return Y5[a46.A.cena](a46, e, t, o, E);
}
var $p0 = d0(0, 1.2, 0), Y5 = { vozes: E_, teto: T_, coroacao(a46, e, t, o, r) {
  let { fx: n, rx: s, rz: i, meta: c, fogo: l } = a46, A = l("#ff7a1e"), p = o.eclipse, u = d0().copy(p.onde), d = d0(s, 1.75, i), f = d0(), x = d0(), M = d0(), R = a46.estado(A, { topo: 3 }), _ = ["#5b5052", "#3b3336", "#7a6e6c"], E = 0, g = 0, m = 0, b = a46.malha(N0(Y(Fo(1.15, 9, 4), "#141012")), { u: R, larg: 0, dupla: true, sombra: false }), h = a46.malha(N0(Y(ht(0.5, 7, [1.15, 0.36, 1], 18), (v, S) => S.y > 0.45 ? "#7a6e6c" : S.y > -0.2 ? "#4a4043" : "#2a2427"), [0, 1, 2, 3].map((v) => Y(ht(0.07, v + 2), (S, L, T) => l(T % 2 ? "#ff7a1e" : "#ffc53a"), { em: [Math.sin(v * 1.7) * 0.3, 0.13, Math.cos(v * 1.7) * 0.26], aceso: 1 }))), { u: R, larg: 0.018 });
  return b.visible = h.visible = false, { nome: "Eclipse Total", cam: [[3.15, [-6.6, 0.8, 5.4], [0, 3.1, 0.6], [-6.1, 0.6, 6.4], [0, 3, 2.2], 1.2], [4.36, [-4.7, 0.8, 8.6], [0, 1.9, 2.8], [-3.5, 0.9, 7.6], [0, 1.4, 3.6], 1.95]], marcos: [[3.26, () => {
    o.solto = 1, a46.som("sol"), a46.som("zumbe"), a46.treme(0.14), t.b.fazer("gesto_susto");
  }], [3.62, () => {
    a46.som("colapsoPuxa"), r.segura(), n.poeira(c, 14, 3), n.pedras(c, 10, ["#6a5a5e", "#8b8178"], { f: 3, cima: 3, t: 0.12, d: 0.9, g: -2, raio: 1 });
  }], [3.98, () => {
    a46.som("fornalha"), a46.som("subgrave");
  }], [4.24, () => {
    g = 1, e.congela(), a46.som("esmaga"), a46.som("queima"), a46.treme(0.2), a46.mundo(...d.toArray(), f), n.clarao(f, A, 2.6), n.chama(f, 26, { f: 6, abre: 1.4, t: 0.4, d: 0.5, raio: 1 }), n.pedras(f, 12, Nc[t.id], { f: 4, cima: 1.2, t: 0.1, d: 0.8, g: 10, raio: 0.9 });
  }], [4.5, () => {
    m = 1, a46.som("colapsoPuxa");
  }], [4.66, () => {
    p.R = 0, a46.mundo(...d.toArray(), f);
    for (let v of ["colapso", "explosao", "subgrave"]) a46.som(v);
    a46.treme(0.32), n.clarao(f, "#ffffff", 5), n.clarao(f, A, 8), n.pilarSolar(c, 1.5, 5.5), n.anel(c, A, 0.8, 10, 0.8, { chao: true }), n.anel(c, l("#ffe08a"), 0.6, 7, 0.55, { chao: true, fino: true }), n.racha(c, 4, A), n.cratera(c, 2.2, A), n.pedras(c, 30, ["#3a3035", "#6a5a5e", A], { f: 9, cima: 2.4, t: 0.2, d: 1.1, g: 12, raio: 1 }), n.pedras(f, 16, Nc[t.id], { f: 7, cima: 1.6, t: 0.11, d: 1, g: 12, raio: 0.3 }), n.poeira(c, 24, 6), n.poDeCinza(f, 60, { f: 5, cima: 1, d: 1.6, raio: 0.5, t: 0.16 }), b.visible = h.visible = true;
  }], [5.3, () => {
    a46.som("graveto"), a46.som("brasaPoe");
  }]], anda({ t: v, dt: S, relogio: L, fim: T }) {
    let q = Ge(Ie((v - 3.28) / 0.62)), D = Ge(T);
    if (p.tampa = 1, v > 3.26 && !m && (p.onde.lerpVectors(u, M.copy(d).setY(ee(3.9, d.y, h0(v, 3.96, 4.22))), q), p.onde.y += 0.7 * Math.sin(q * Math.PI), p.R = ee(0.92, 1.62, h0(v, 3.7, 4.24)), p.coroa = 1.15 + 0.35 * Math.sin(L * 14) * h0(v, 3.7, 4.2)), m && v < 4.66) {
      let w = Ie((v - 4.5) / 0.15);
      p.R = 1.62 * (1 - w ** 2.4) * (1 + 0.05 * Math.sin(L * 90)), p.coroa = 1.6 - w;
    }
    if (v >= 4.66 && (p.R = 0), !g && v > 3.6 && (t.emp.set(0, 0, 0), t.p.y = 0.55 * h0(v, 3.64, 4.2) + 0.03 * Math.sin(L * 34)), e.passo(S, 0), g) {
      e.u.uTom.value.set("#120d0f"), e.u.uTinge.value = 1, e.u.uLume.value.set(A), e.u.uSome.value = 1.02;
      for (let w of e.peca) w.some = 1.02;
    }
    if (b.position.set(s, 0.032, i), b.scale.setScalar(1 + 0.12 * h0(v, 4.7, 5.6)), h.position.set(s, ee(-0.1, 0.05, Ue((v - 4.95) / 0.5, 0.6)), i), h.scale.setScalar(0.6 + 0.4 * h0(v, 4.8, 5.5)), R.uSome.value = D, R.uBanho.value = 0, !T && (E -= S, !(E > 0))) {
      if (E = 0.022, a46.mundo(p.onde.x, p.onde.y, p.onde.z, x), v > 3.6 && v < 4.6) for (let w = 0; w < 3; w++) {
        let C = Math.random() * j0, z = 1.6 + Math.random() * 1.8;
        a46.mundo(s + Math.sin(C) * z, 0.1 + Math.random() * 0.5, i + Math.cos(C) * z, f);
        let P = x.clone().sub(f), F = P.length();
        P.divideScalar(F), n.chama(f, 1, { f: 3 + F * 2, dir: P, abre: 0.08, sobe: 0, t: 0.2, d: 0.35, atrito: 0.4 }), n.poDeCinza(f, 1, { f: 3 + F * 1.6, dir: P, firme: 0.95, g: 0, d: 0.4 });
      }
      v > 4.7 && v < 6 && (n.estilhaca(a46.mundo(s + (Math.random() - 0.5) * 2.4, 2.6 + Math.random() * 1.6, i + (Math.random() - 0.5) * 2.4), 1, _, { f: 0.35, g: 0.7, cima: 0, t: 0.075, d: 1.6 }), n.brasas(a46.mundo(s + (Math.random() - 0.5) * 1.6, 0.1, i + (Math.random() - 0.5) * 1.6), 1, { d: 1.2 }));
    }
  } };
}, era(a46, e, t, o, r) {
  let { fx: n, rx: s, rz: i, meta: c } = a46, l = "#ffb42a", A = "#ffe08a", p = ["#423c40", "#625a60", "#c49a62"], u = a46.estado(l, { topo: 9 }), d = a46.estado(l, { topo: 2 }), f = d0(), x = d0(), M = a46.mundo(-4.2, 13.5, -5), R = 0, _ = a46.malha(N0(Y(ht(0.95, 3, [1, 0.95, 1], 22), (g, m, b) => b % 3 ? l : A, { aceso: 1 }), Array.from({ length: 13 }, (g, m) => {
    let b = 1 - (m + 0.5) / 13 * 2, h = m * 2.4, v = Math.sqrt(1 - b * b);
    return Y(ht(0.52, m + 2, [1, 0.9, 1], 12), m % 4 ? Gc : nr, { em: [Math.cos(h) * v * 0.86, b * 0.82, Math.sin(h) * v * 0.86], s: m });
  })), { u, larg: 0.035, onde: a46.raiz });
  _.visible = false;
  let E = a46.malha(N0(Y(ht(1.15, 5, [1.2, 0.3, 1], 20), Gc), Y(kf(), nr, { gira: [-90, 0, 20], em: [0, 0.3, 0], escala: 0.78 }), [0, 1, 2, 3, 4].map((g) => Y(we([[-0.14, 0, 0.1], [0.14, 0, 0.1], [0, 0, -0.14], [0.04, 0.5 + 0.3 * f0(g), 0]]), (m, b, h) => h % 2 ? l : A, { em: [Math.sin(g * 1.26) * 1.05, 0.05, Math.cos(g * 1.26) * 0.9], gira: [Math.cos(g * 1.26) * 26, 0, -Math.sin(g * 1.26) * 26], aceso: 0.85 }))), { u: d, larg: 0.024 });
  return E.visible = false, { nome: "Extin\xE7\xE3o em Massa", cam: [[3.2, [-6.8, 0.6, 5.8], [0, 3, 0.4], [-6.2, 0.5, 6.6], [0, 4.2, 0], 1.2], [4.38, [-4.8, 0.7, 9.2], [0, 2.4, 2.6], [-3.4, 0.9, 7.6], [0, 1.1, 3.3], 1.95]], marcos: [[3.34, () => {
    a46.som("rugeEra"), a46.som("subgrave"), a46.treme(0.2), n.anel(a46.p0, l, 0.8, 9, 0.8, { chao: true }), t.b.fazer("gesto_susto");
  }], [3.72, () => {
    _.visible = true, a46.som("sol"), n.clarao(M, l, 6);
  }], [4, () => {
    r.segura(), a46.som("subgrave");
  }], [4.5, () => {
    R = 1, _.visible = false, e.congela(), r.peito(f);
    for (let g of ["esmaga", "terremoto", "explosao", "quebra", "rugeEra"]) a46.som(g);
    a46.treme(0.3), n.clarao(f, "#ffffff", 7), n.clarao(f, l, 10), n.cratera(c, 3.6), n.racha(c, 4.4, l), n.anel(c, l, 0.8, 11, 0.9, { chao: true }), n.anel(c, A, 0.6, 8, 0.65, { chao: true, fino: true }), n.pedras(c, 40, [...p, l], { f: 11, cima: 2.4, t: 0.26, d: 1.2, g: 12, raio: 1.2 }), n.poeira(c, 30, 7), e.explode(f.setY(0.3), { f: 5, cima: 7 }), n.pedras(f, 22, Nc[t.id], { f: 7, cima: 2.2, t: 0.13, d: 1.1, g: 12, raio: 0.6 });
  }], [5.05, () => {
    a46.som("pedra"), E.visible = true;
  }], [5.4, () => a46.som("pedra")]], anda({ t: g, dt: m, relogio: b, fim: h }) {
    o.urra = h0(g, 3.28, 3.42) * (1 - h0(g, 4.7, 5.1));
    let v = Ie((g - 3.74) / 0.76);
    if (!R && g > 3.72 && (t.emp.set(0, 0, 0), f.copy(c).setY(0.9), x.copy(M).lerp(f, v ** 1.7), _.position.copy(x), _.rotation.set(b * 2.4, b * 1.7, 0), _.scale.setScalar(0.7 + 0.75 * v), m && (n.brasas?.(x, 2, { raio: 0.9 }), n.estilhaca(x, 5, [l, A, "#ff8a2a"], { f: 2.4, g: -1, t: 0.26, d: 0.7, raio: 0.9 }), n.fumaca?.(x, 1, { r: 0.45 }))), e.passo(m, 11), R) {
      let L = g - 4.5;
      e.u.uTom.value.set(L < 0.1 ? "#fff4d0" : "#c49a62"), e.u.uTinge.value = L < 0.1 ? 1 : h0(L, 0.1, 0.55) * 0.92, e.u.uLume.value.set(l), e.u.uBanho.value = 0.25 + 1.8 * Math.exp(-L * 2.2);
      for (let T of e.peca) T.some = Math.max(T.some, h0(g, 5.2 + 0.06 * (T.i % 6), 5.8 + 0.05 * (T.i % 6)) * 1.02);
    }
    let S = Ue((g - 5.05) / 0.4, 0.8);
    E.position.set(s, ee(-0.9, 0.16, S), i), E.rotation.set(0.34, 0.5, 0.06), d.uSome.value = Ge(h), d.uBanho.value = 0.25 + 0.1 * Math.sin(b * 5);
  } };
}, laboratorio(a46, e, t, o, r) {
  let { T: n, fx: s, rx: i, rz: c, meta: l } = a46, A = "#e8202c", p = ["#8f1620", "#c8303a", "#5a1018"], u = a46.estado(A, { topo: 5 }), d = a46.estado(A, { topo: 5 }), f = d0(), x = d0(), M = (T, q) => q.y > 0.5 ? "#6a6470" : q.y > -0.3 ? "#3a3642" : "#211f28", R = 1.35, _ = 3.25, E = new n.Group();
  a46.base.add(E), u.uBanho.value = 0.3;
  let g = 0, m = 0;
  W5(a46, $f(n, [[R, 0], [R, 1.9], [R * 0.94, 2.4], [R * 0.72, 2.85], [R * 0.36, 3.12], [0, _ - 0.05]], 22), "#ffc4bc", { onde: E, u, forca: 1.25, traco: 0.03 }), a46.malha(N0(Y(ot(Array.from({ length: 17 }, (T, q) => [Math.sin(q / 16 * j0) * R, 0.09, Math.cos(q / 16 * j0) * R]), () => 0.13, { N: 32, lados: 6, gomo: 0 }), M), Y(ht(0.24, 4, [1, 0.8, 1], 14), M, { em: [0, _ + 0.1, 0] }), Y(ot(Array.from({ length: 11 }, (T, q) => [Math.sin(q / 10 * j0) * 0.24, _ + 0.44 + Math.cos(q / 10 * j0) * 0.24, 0]), () => 0.055, { N: 18, lados: 5, gomo: 0 }), M)), { u, onde: E, larg: 0.024 });
  let b = a46.malha(N0(Y(new n.CylinderGeometry(R * 0.93, R * 0.93, 1, 20).translate(0, 0.5, 0), (T, q, D) => q.y > 0.7 ? "#ff5a4e" : D % 3 ? "#b5121f" : "#d81f2c", { aceso: 0.5 })), { u: d, onde: E, larg: 0, sombra: false }), h = new n.Group();
  a46.raiz.add(h);
  let v = [[0, 0], [0.085, 0.01], [0.09, 0.2], [0.045, 0.26], [0.045, 0.33], [0.06, 0.34]], S = a46.malha(N0(Y(new n.CylinderGeometry(0.075, 0.075, 1, 9).translate(0, 0.5, 0), (T, q, D) => D % 3 ? "#d81f2c" : "#ff4a42", { aceso: 0.8 })), { u: d, onde: h, larg: 0, sombra: false });
  W5(a46, $f(n, v, 10), "#ffc4bc", { onde: h, u: d, forca: 1.4, traco: 0.012 });
  let L = a46.malha(N0(Y(new n.CylinderGeometry(0.05, 0.04, 0.09, 8), "#d9c8a6")), { u: d, onde: h, larg: 8e-3 });
  return L.position.y = 0.36, h.visible = E.visible = false, { nome: "Destilado", cam: [[3.2, [-6.2, 1.4, 6.6], [0, 1.8, 2.6], [-5, 1.1, 7.2], [0, 1.7, 3.2], 1.75], [5, [-3.1, 1.2, 2.3], [0.1, 1.4, 0.5], [-1.75, 1.35, 2], [0.15, 1.5, 0.35], 1.35]], marcos: [[3.42, () => {
    a46.som("garra"), a46.som("corrente"), E.visible = true;
  }], [3.72, () => {
    g = 1, a46.som("esmaga"), a46.som("frascoSaca"), a46.treme(0.24), t.b.fazer("gesto_susto"), s.anel(l, A, 0.8, 5, 0.5, { chao: true }), s.poeira(l, 16, 4.5), s.racha(l, 2, A);
  }], [3.95, () => {
    a46.som("chiado"), a46.som("nevoaBico"), m = 1;
  }], [4.12, () => {
    r.segura();
  }], [4.42, () => {
    e.congela(), e.u.uPonto.value.copy(l), a46.som("corrosao"), a46.som("infecta"), r.peito(f), s.clarao(f, A, 3), s.estilhaca(f, 26, [A, "#ff8a7a", Gi[t.id]], { f: 2.4, g: 4, t: 0.13, d: 0.7, raio: 0.6 }), m = 2;
  }], [4.7, () => a46.som("lodo")], [5.02, () => {
    a46.som("frasco"), h.visible = true, m = 3;
  }], [5.75, () => {
    a46.som("frascoSaca"), a46.osso("LeftHand", f).y += 0.25, s.clarao(f, A, 1.1), s.anel(f, A, 0.1, 0.9, 0.4);
  }]], anda({ t: T, dt: q, relogio: D, fim: w }) {
    let C = Ie((T - 3.44) / 0.28), z = Math.max(Ge(w), 0);
    u.uSome.value = d.uSome.value = z, E.position.set(i, ee(7.5, 0, C * C) + (g ? 0.12 * Math.exp(-(T - 3.72) * 9) * Math.abs(Math.sin((T - 3.72) * 26)) : 0), c), g && t.emp.set(0, 0, 0);
    let P = h0(T, 4.3, 4.85), F = h0(T, 5.02, 5.65), U = 1.15 * P * (1 - F);
    if (b.visible = U > 0.01, b.scale.set(1, Math.max(0.01, U), 1), b.position.y = 0.04, b.rotation.y = D * 0.8, e.passo(q), m > 1 && (e.u.uDerrete.value = h0(T, 4.42, 5.02), e.u.uTom.value.set("#7a121c"), e.u.uTinge.value = 0.85 * h0(T, 4.4, 4.7), e.u.uLume.value.set(A), e.u.uBanho.value = 0.9, e.u.uSome.value = Math.max(e.u.uSome.value, h0(T, 4.8, 5.15) * 1.02)), q && m && T < 4.95) for (let B = 0; B < 3; B++) {
      let V = Math.random() * j0, G = Math.random() * R * 0.7;
      s.vapor(a46.mundo(i + Math.sin(V) * G, 0.2 + Math.random() * 2.2 * h0(T, 3.95, 4.5), c + Math.cos(V) * G, f), d0(0, 1, 0), 1, { f: 0.3, r: 0.15, d: 0.7, abre: 0.3, sobe: 0.6, cor: p });
    }
    a46.osso("LeftHand", x), x.y += 0.05, h.position.copy(x).addScaledVector(a46.dir, 0.07);
    let I = h0(T, 5.15, 5.75);
    if (S.scale.set(1, Math.max(0.01, 0.19 * I), 1), S.position.y = 0.015, L.visible = T > 5.75, q && T > 5.05 && T < 5.72) for (let B = 0; B < 5; B++) {
      let V = (D * 1.6 + B / 5) % 1;
      f.copy(l).setY(_).lerp(d0().copy(h.position).add(d0(0, 0.36, 0)), V), f.y += 1.6 * V * (1 - V), s.estilhaca(f, 1, [A, "#ff8a7a"], { f: 0.15, g: 1.5, t: 0.09, d: 0.25 });
    }
  } };
}, pararaios(a46, e, t, o, r) {
  let { fx: n, p0: s, rx: i, rz: c, meta: l } = a46, A = a46.lume, p = [A, "#d9ecff"], u = [is, "#e6d4ff"], d = o.torres, f = d0(), x = d0(), M = [[0.42, -2.1], [-2.1, -0.76], [2.1, 0.76], [-0.42, 2.1]], R = (m, b, h = {}) => n.raio(m, b, { cores: p, miolo: "#eef6ff", larg: 0.12, dur: 0.2, torto: 0.2, ramos: 2, ...h }), _ = 0, E = 0, g = 0;
  return { nome: "Sobrecarga", cam: [[3.1, [-7, 1.5, 6.6], [0, 1.9, 2.6], [-6.2, 1.1, 7.4], [0, 2, 3.2], 1.35], [4.44, [-5.4, 0.6, 8.6], [0, 2, 3], [-3.8, 0.8, 7.7], [0, 1.2, 3.4], 1.85]], marcos: [[3.2, () => {
    a46.som("terremoto"), a46.som("bobina"), a46.treme(0.2), o.cerca = 1;
  }], ...[0, 1, 2, 3].map((m) => [3.52 + 0.07 * m, () => {
    a46.som("pedra"), a46.treme(0.12);
    let b = a46.mundo(i + M[m][0], 0, c + M[m][1]);
    n.cratera(b, 1), n.poeira(b, 8, 3.6), m || t.b.fazer("gesto_susto");
  }]), [3.86, () => {
    r.segura(), a46.som("zumbe"), a46.som("bobinaCheia");
  }], [4.1, () => a46.som("carga")], [4.42, () => {
    E = 1, e.congela(), r.peito(f);
    for (let m of ["trovao", "estouro", "esmaga", "subgrave"]) a46.som(m);
    a46.treme(0.3), n.clarao(f, "#ffffff", 6), n.clarao(f, is, 9), n.anel(l, is, 0.8, 9, 0.7, { chao: true }), n.anel(l, "#d9ecff", 0.6, 6.5, 0.5, { chao: true, fino: true }), n.racha(l, 3.4, A);
    for (let m = 0; m < 4; m++) R(d.topo(m), f, { larg: 0.34, dur: 0.5, ramos: 5 }), R(d.anel(m, 2), f, { larg: 0.18, dur: 0.42, cores: u });
    R(a46.mundo(i, 8, c), f, { larg: 0.5, dur: 0.5, ramos: 5 }), n.pedras(l, 22, ["#54516a", "#7f7c94", A], { f: 9, cima: 2.2, t: 0.18, d: 1, g: 12, raio: 1 }), n.poeira(l, 20, 6);
  }], [4.66, () => {
    a46.som("trovoa"), r.peito(f);
    for (let m = 0; m < 4; m++) R(d.topo(m), f, { cores: u, larg: 0.18 });
  }], [4.98, () => {
    g = 1, a46.som("quebra"), a46.som("trovao"), a46.treme(0.24), r.peito(f), n.clarao(f, A, 5), e.explode(f.setY(0.9), { f: 5.5, cima: 4 }), n.pedras(f, 22, Nc[t.id], { f: 7, cima: 1.8, t: 0.12, d: 1, g: 12, raio: 0.6 }), n.anel(l, A, 0.6, 6, 0.5, { chao: true });
  }]], anda({ t: m, dt: b, relogio: h, fim: v }) {
    let S = Ge(v), L = Ge(h0(m, 3.2, 3.62));
    if (o.cerca) for (let T = 0; T < 4; T++) {
      let [q, D, w] = o.de[T], C = Math.sin(L * Math.PI) * 0.35;
      d.poe(T, 1 - C - 0.25 * S, 7 * (E && m > 5.1 ? 1 - h0(m, 5.1, 5.7) : 1), h, { x: ee(q, i + M[T][0], L), z: ee(D, c + M[T][1], L), tam: ee(w, 0.72, L), some: S });
    }
    if (!E && m > 3.6 && (t.emp.set(0, 0, 0), t.p.y = 0.5 * h0(m, 3.86, 4.3) + 0.02 * Math.sin(h * 60)), e.passo(b, 11), E) {
      let T = m - 4.42;
      e.u.uTom.value.set(T < 0.1 || T < 0.5 && Math.sin(h * 50) > 0.6 ? "#ffffff" : "#141024"), e.u.uTinge.value = 0.95, e.u.uLume.value.set(T % 0.2 < 0.1 ? A : is), e.u.uBanho.value = 2.2 * Math.exp(-T * 1.5) + 0.3;
      for (let q of e.peca) q.some = Math.max(q.some, g ? h0(m, 5.3 + 0.05 * (q.i % 6), 5.85 + 0.04 * (q.i % 6)) * 1.02 : 0);
    }
    if (_ -= b, !v && _ < 0 && o.cerca && m > 3.6) {
      _ = 0.045;
      let T = Math.floor(Math.random() * 4), q = [1, 3, 0, 2][T], D = Math.floor(Math.random() * 6);
      m < 5 ? (R(d.anel(T, D), d.anel(q, D, x), { larg: 0.07, dur: 0.13, ramos: 1, cores: Math.random() < 0.4 ? u : p }), Math.random() < 0.6 && (e.congelado ? e.ponto(f) : r.peito(f), R(d.topo(T), f, { larg: 0.05, dur: 0.12, ramos: 1 }))) : m < 5.7 && (e.ponto(f), n.estilhaca(f, 2, [A, is, "#ffffff"], { f: 1, g: 2, t: 0.09, d: 0.5 }), n.vapor(f, d0(0, 1, 0), 1, { f: 0.5, r: 0.14, d: 0.8, abre: 0.4, sobe: 1.1, cor: ["#3a3850", "#24222e"] }));
    }
  } };
}, floresta(a46, e, t, o, r) {
  let { fx: n, p0: s, rx: i, rz: c, meta: l, lado: A, dir: p } = a46, u = "#a6e04a", d = a46.estado(u, { topo: 6 });
  d.uBanho.value = 0.24;
  let f = (z, P) => P.y > 0.5 ? "#7a5a38" : ["#523a25", "#46301f", "#5e442c"][Math.floor(f0(z.y * 9 + z.x * 5) * 3)], x = N0(Y(we([...[0, 1, 2, 3, 4].map((z) => [Math.sin(z * 1.257) * 1.05, 0, Math.cos(z * 1.257) * 1.05]), ...[0, 1, 2, 3, 4].map((z) => [Math.sin(z * 1.257 + 0.4) * 0.86, 1, Math.cos(z * 1.257 + 0.4) * 0.86])]), f)), M = r.cordas(4, 14, x, d), R = ["LeftHand", "RightHand", "LeftFoot", "RightFoot"], _ = ["maoE", "maoD", "peE", "peD"], E = [["bracoE", "antebracoE", "maoE"], ["bracoD", "antebracoD", "maoD"], ["coxaE", "canelaE", "peE"], ["coxaD", "canelaD", "peD"]], g = [[-2.3, -0.2], [2.3, -0.2], [-1.7, 1.7], [1.7, 1.7]].map(([z, P]) => a46.mundo(i + z, -0.1, c + P)), m = R.map(() => d0()), b = R.map(() => d0()), h = 0, v = a46.estado(u, { topo: 5 });
  v.uBanho.value = 0.2;
  let S = (z, P) => P.y > 0.35 ? "#6f8f3a" : P.y > -0.2 ? "#46632a" : "#2b4420", L = [[0, -0.1, 0], [0.18, 0.8, 0.08], [-0.12, 1.7, 0.02], [0.05, 2.5, 0]], T = [Y(ot(L, (z) => 0.2 * (1 - z) ** 0.7 + 0.04, { N: 10, lados: 6, gomo: 0.12, de: 0, ate: 0.6, torce: 1.2 }), f)];
  for (let z = 0; z < 6; z++) {
    let P = z * 1.05, F = 1.3 + 0.2 * z;
    T.push(Y(ot([[0, F, 0], [Math.sin(P) * 0.4, F + 0.3, Math.cos(P) * 0.4], [Math.sin(P) * 0.85, F + 0.35, Math.cos(P) * 0.85]], (U) => 0.06 * (1 - U) + 0.012, { N: 4, lados: 4, de: 0.45, ate: 0.75 }), f)), T.push(Y(ht(0.4 - 0.02 * z, z + 3, [1.2, 0.7, 1.2], 12), S, { em: [Math.sin(P) * 0.8, F + 0.5, Math.cos(P) * 0.8], idade: 0.72 + 0.03 * z, eixo: [Math.sin(P) * 0.6, F + 0.3, Math.cos(P) * 0.6] }));
  }
  T.push(Y(ht(0.62, 9, [1.2, 0.75, 1.2], 14), S, { em: [0, 2.75, 0], idade: 0.8, eixo: [0, 2.4, 0] }));
  let q = a46.malha(N0(T), { u: v, cresce: true, larg: 0.02 });
  q.position.set(i, 0, c), q.visible = false;
  let D = 0, w = d0(), C = d0();
  return { nome: "Adubo da Mata", cam: [[3.3, [-6.4, 1.1, 1.8], [0, 1.5, 2.8], [-5.6, 1, 2.2], [0, 1.9, 3.1], 1.25], [4.55, [-4.6, 0.8, 7.4], [0, 1.5, 3.2], [-4.2, 0.7, 7], [0, 1.6, 2.8], 1.9]], marcos: [[3.6, () => {
    a46.som("raiz"), a46.som("chicote"), a46.treme(0.12);
    for (let z of g) n.poeira(z, 6, 3), n.pedras(z, 4, ["#7d6a54", "#5d4c3a"], { f: 3, cima: 2, t: 0.1, d: 0.6, g: 11 });
  }], [3.74, () => {
    r.segura(), a46.som("madeira");
  }], [4.1, () => a46.som("raiz")], [4.34, () => a46.som("madeira")], [4.58, () => {
    r.peito(w), r.parte(w, { n: 30, f: 6 }), h = 1, a46.som("rasga"), a46.som("quebra"), a46.som("estouro"), a46.treme(0.3), n.anel(w, u, 0.5, 3.6, 0.4), n.anel(l, u, 0.6, 5, 0.6, { chao: true }), n.petalas(w, 40, { cores: ["#6f9a3c", "#a6c04a", "#486d2b", "#e0c04a"], f: 5, raio: 0.6, d: 2, t: 0.11 }), E.forEach((z, P) => z.forEach((F, U) => {
      let I = e.de(F);
      C.copy(g[P]).sub(I.p).normalize(), e.solta(I, C.multiplyScalar(6 + U).add(d0(0, 2.2 - U * 0.5, 0)));
    }));
    for (let z of ["cabeca", "peito", "bacia"]) e.solta(z, d0((f0(z.length) - 0.5) * 1.5, z === "cabeca" ? 4 : 1.2, 0));
    R.forEach((z, P) => b[P].copy(m[P]));
  }], [5.05, () => {
    a46.som("raiz"), a46.som("florada"), q.visible = true, n.anel(l, u, 0.4, 2.4, 0.5, { chao: true, fino: true });
  }]], anda({ t: z, dt: P, relogio: F, fim: U }) {
    let I = h0(z, 3.6, 3.78), B = Math.max(Ge(U), h0(z, 5, 5.5)), V = 1.25 * h0(z, 3.85, 4.3);
    h || (t.p.y = V + (z > 4.2 ? 0.02 * Math.sin(F * 55) : 0), z > 3.7 && t.emp.set(0, 0, 0)), e.passo(P), d.uSome.value = B, g.forEach((G, H) => {
      h ? m[H].copy(e.de(_[H]).p) : t.b.osso(R[H], m[H]);
      let N = h ? 0.1 : 0.55 * (1 - h0(z, 4.2, 4.5));
      M.poe(H, G, m[H], C.set((G.x - l.x) * 0.3 * N, N + 0.05 * Math.sin(F * 30 + H), (G.z - l.z) * 0.3 * N), I * (h ? 1 - 0.5 * h0(z, 4.7, 5.2) : 1), 0.1);
    }), v.uCresce.value = 1.2 * h0(z, 5.05, 5.75), v.uSome.value = Ge(U), e.u.uTinge.value = 0.7 * h0(z, 4.8, 5.3), e.u.uTom.value.set("#5e442c"), r.apaga(z, P, 5.05, 5.65, [u, "#6f9a3c", "#e8f7b0"], { taxa: 70, sobe: 1.6 }), D -= P, z > 5.3 && !U && D < 0 && (D = 0.06, n.petalas(a46.mundo(i + (Math.random() - 0.5) * 2, 2.6 + Math.random(), c + (Math.random() - 0.5) * 2), 1, { cores: ["#6f9a3c", "#a6c04a", "#e0c04a"], f: 0.7, g: 1.4, d: 1.6, t: 0.09 }));
  } };
}, rochedo(a46, e, t, o, r) {
  let { fx: n, rx: s, rz: i, meta: c } = a46, l = "#ff8a35", A = ["#6f6e77", "#5c5b65", "#7f7e88", "#4e4d57"], p = (E, g) => g.y > 0.55 ? "#97959e" : A[Math.floor(f0(E.x * 7 + E.y * 5 + E.z * 3) * 4)], u = a46.estado(l, { topo: 5 });
  u.uBanho.value = 0.16, u.uGrao.value = 6;
  let d = [Y(we([[-0.5, 0, -1.2], [-0.5, 0, 1.2], [-0.42, 3.1, -0.9], [-0.42, 3.1, 0.9], [-0.1, 0, -1.2], [-0.1, 0, 1.2], [-0.1, 3, -0.9], [-0.1, 3, 0.9]]), "#ff8a35", { aceso: 1 })];
  for (let E = 0; E < 4; E++) for (let g = 0; g < 3; g++) {
    let m = E * 3 + g;
    d.push(Y(ht(0.62, m + 3, [0.95, 0.86, 1], 14), p, { em: [-0.42 + 0.1 * f0(m), 0.42 + E * 0.78, (g - 1) * (0.86 - E * 0.05) + 0.1 * (f0(m + 5) - 0.5)], s: m })), (E + g) % 2 && d.push(Y(we([[0, 0.24, 0.2], [0, 0.24, -0.2], [0, -0.24, 0.18], [0, -0.24, -0.18], [0.52 + 0.14 * f0(m), 0, 0]]), (b, h) => h.y > 0.2 ? "#b3b1ba" : "#6f6e77", { em: [0.02, 0.42 + E * 0.78, (g - 1) * 0.8] }));
  }
  let f = N0(d), x = [1, -1].map(() => {
    let E = a46.malha(f, { u, larg: 0.028 });
    return E.visible = false, E;
  }), M = d0(), R = 0, _ = 0;
  return { nome: "Mand\xEDbula de Pedra", cam: [[3.05, [-1.7, 3.2, 11.2], [0, 1.5, 3], [-1.2, 2.7, 10], [0, 1.4, 3.4], 1.2], [4.22, [-0.9, 2.5, 9.6], [0, 1.4, 3.4], [-2.6, 2.4, 10.4], [0, 1.4, 2.6], 2.1]], marcos: [[3.3, () => {
    a46.som("terremoto"), a46.som("pedra"), a46.treme(0.3);
    for (let E of [1, -1]) {
      let g = a46.mundo(s + E * 2.7, 0, i);
      n.cratera(g, 1.5), n.poeira(g, 14, 4), n.pedras(g, 10, A, { f: 5, cima: 2, t: 0.16, d: 0.8, g: 11, raio: 0.7 });
    }
  }], [3.72, () => {
    a46.som("pedra"), t.b.fazer("gesto_susto");
  }], [4.04, () => a46.som("subgrave")], [4.24, () => {
    R = 1, r.peito(M), r.parte(M, { n: 40, f: 8, tam: 4 }), a46.som("esmaga"), a46.som("quebra"), a46.som("terremoto"), a46.treme(0.3), e.explode(M.setY(1), { f: 1.5, cima: 7 });
    for (let E of e.peca) {
      E.v.x *= 0.25;
      let g = f0(E.i + 2) > 0.5 ? 1 : -1;
      E.v.addScaledVector(a46.dir, g * (2 + 3 * f0(E.i)));
    }
    n.anel(c, l, 0.8, 7.5, 0.6, { chao: true }), n.anel(c, "#fff1d0", 0.6, 5.5, 0.5, { chao: true, fino: true }), n.poeira(c, 26, 6);
  }], [4.62, () => {
    a46.som("pedra"), a46.treme(0.12);
  }], [4.86, () => {
    a46.som("pedra"), a46.treme(0.12);
  }], [5.15, () => {
    a46.som("quebra"), a46.som("pedra"), a46.treme(0.12), n.poeira(c, 20, 5);
    for (let E of [1, -1]) n.pedras(a46.mundo(s + E * 0.7, 1.4, i), 16, A, { f: 4, cima: 1.4, t: 0.2, d: 1, g: 12, raio: 0.9 });
  }]], anda({ t: E, dt: g, relogio: m, fim: b }) {
    let h = Ue((E - 3.3) / 0.42, 0.8), v = h0(E, 3.72, 4.02), S = Ie((E - 4.06) / 0.18), L = Math.max(Ge(b), h0(E, 5.3, 5.9)), T = R && E < 5.1 ? 1 : 0;
    x.forEach((q, D) => {
      let w = D ? -1 : 1, C = ee(2.5 + 0.55 * v, 0.5, S * S) + 0.9 * h0(E, 5.15, 5.5);
      q.visible = h > 0, q.position.set(s + w * C, ee(-3.3, 0, h) - 0.4 * h0(E, 5.15, 5.6), i + T * 0.05 * Math.sin(m * 38 + D * 3)), q.rotation.set(T * 0.04 * Math.sin(m * 26 + D * 3), w > 0 ? Math.PI : 0, -(0.16 * v * (1 - S) + 0.5 * h0(E, 5.15, 5.6)) * -1);
    }), u.uSome.value = L, u.uBanho.value = 0.16 + (R ? 0.7 * Math.exp(-(E - 4.24) * 4) : 0), e.passo(g), r.apaga(E, g, 5.35, 5.9, [l, "#ffd08a", "#7d7c84"]), _ -= g, T && _ < 0 && (_ = 0.04, n.pedras(a46.mundo(s + (Math.random() - 0.5) * 0.4, 0.4 + Math.random() * 2.4, i + (Math.random() - 0.5) * 1.6), 2, [...A, ...Nc[t.id]], { f: 2.6, g: 11, t: 0.1, d: 0.7 }), n.estilhaca(a46.mundo(s, 0.5 + Math.random() * 2, i + (Math.random() - 0.5) * 2), 2, ["#ffb35a", "#ff7a2a", Gi[t.id]], { f: 4, g: 6, t: 0.1, d: 0.5, alonga: 2 }));
  } };
}, pantano(a46, e, t, o, r) {
  let { fx: n, dir: s, rx: i, rz: c, meta: l } = a46, A = d0(), p = d0(), u = d0(), d = t.p.clone(), f = ["#93a834", "#4d5a22", "#d9ef6a"], x = 0, M = 0, R = 0;
  return o.baixa = 0, { nome: "Digest\xE3o do P\xE2ntano", cam: [[3.2, [-7.4, 1.4, 4.4], [0, 2.2, 2.2], [-6.8, 1, 4.2], [0, 2.6, 2.4], 1.3], [4.5, [-4.8, 1.9, 8.2], [0, 1, 3.2], [-3.9, 1.6, 7.8], [0, 0.6, 3.6], 2]], marcos: [[3.55, () => {
    x = 1, r.segura(), a46.som("garra");
  }], [3.95, () => {
    a46.som("lodo"), a46.som("subgrave");
  }], [4.14, () => a46.som("lodo")], [4.32, () => a46.som("lodo")], [4.56, () => {
    x = 0, M = 1, t.p.copy(d), t.p.y = 0, e.congela(), e.u.uPonto.value.copy(l), a46.som("esmaga"), a46.som("lodo"), a46.som("corrosao"), a46.treme(0.3);
    for (let _ = 0; _ < 4; _++) n.lodacal(l.clone().setY(0.2), d0(Math.sin(_ * 1.57), 0, Math.cos(_ * 1.57)));
    n.anel(l, "#93a834", 0.6, 5, 0.6, { chao: true }), n.clarao(l.clone().setY(0.6), "#b6d92e", 3.4), n.estilhaca(l.clone().setY(0.5), 40, f, { f: 8, cima: 2, g: 12, t: 0.2, d: 0.9, raio: 0.6 });
  }], [4.9, () => a46.som("corrosao")], [5.4, () => a46.som("lodo")]], anda({ t: _, dt: E, relogio: g }) {
    if (o.baixa = -1.75 * h0(_, 3.6, 3.95) * (1 - h0(_, 4.4, 4.54)) - 0.3 * h0(_, 4.5, 4.6) - 2.6 * h0(_, 5.15, 5.75), x && o.M) {
      a46.osso("RightHand", A).applyMatrix4(o.M), a46.osso("RightHandMiddle2", p).applyMatrix4(o.M), A.lerp(p, 0.55);
      let b = h0(_, 3.55, 3.8);
      t.p.set(ee(d.x, A.x, b), Math.max(-0.95, ee(0, A.y - 1.3, b)), ee(d.z, A.z, b)), t.dir += E * 2 * Math.sin(g * 14);
    }
    e.passo(E);
    let m = h0(_, 4.6, 5.5);
    if (e.u.uDerrete.value = m, e.u.uTom.value.set("#55662a"), e.u.uTinge.value = 0.85 * h0(_, 4.56, 5.1), e.u.uBanho.value = 0.4 * h0(_, 4.56, 4.9), e.u.uSome.value = h0(_, 5.35, 5.8) * 1.02, !!M && (R -= E, R < 0 && _ < 5.7)) {
      R = 0.03;
      let b = Math.random() * j0, h = Math.random() * 1.2;
      n.estilhaca(u.set(l.x + Math.sin(b) * h, 0.1, l.z + Math.cos(b) * h), 2, f, { f: 1.6, cima: 2, g: 8, t: 0.1, d: 0.5 }), n.vapor(u.setY(0.3 + (1 - m) * Math.random()), d0(0, 1, 0), 1, { f: 1, r: 0.24, d: 0.9, abre: 0.6, sobe: 1.2, cor: ["#6fb02e", "#4f8a24", "#8cc640"] });
    }
  } };
}, falange(a46, e, t, o, r) {
  let { fx: n, dir: s, meta: i, rz: c } = a46, l = "#6fd4ff", A = d0();
  o.marcha = 0;
  let p = (d, f, x) => () => {
    r.peito(A).setY(0.6), a46.som("def_escudo"), a46.som("esmaga"), a46.treme(0.3);
    for (let M of e.peca) M.p.y < 1.2 && e.solta(M, d0((f0(M.i * 3 + x) - 0.5) * d, f * (0.6 + f0(M.i + x)), 0).addScaledVector(s, d * (0.5 + f0(M.i * 2 + x))));
    n.anel(i, l, 0.4, 3.4, 0.4, { chao: true }), n.poeira(i, 14, 5), n.estilhaca(i.clone().setY(0.6), 16, [l, "#ffffff", Gi[t.id]], { f: 7, g: 6, t: 0.14, d: 0.5, dir: s, alonga: 2 });
  }, u = 0;
  return { nome: "Marcha da Falange", cam: [[3.3, [-6.6, 1.1, 4.4], [0, 1.6, 1.2], [-6, 1, 5.2], [0, 1.5, 2.4], 0.95], [4.25, [-6.8, 1.5, 9.4], [0, 1.5, 4], [-7.4, 1.4, 10.4], [0, 1.4, 3.6], 1.1], [5.3, [-3, 0.6, 4.4], [0, 1.45, 0.4], [-2.5, 0.6, 3.8], [0, 1.5, 0.2], 1.1]], marcos: [[3.58, () => a46.som("haste")], [3.8, () => {
    a46.som("brado"), a46.som("terremoto"), a46.treme(0.12), n.anel(a46.p0, l, 0.8, 5, 0.5, { chao: true }), t.b.fazer("gesto_susto");
  }], [3.95, () => a46.som("pisao")], [4.1, () => a46.som("pisao")], [4.22, () => a46.som("pisao")], [4.32, () => {
    r.peito(A), r.parte(A, { n: 34, f: 8, tam: 3.8 }), a46.som("def_escudo"), a46.som("quebra"), a46.som("estouro"), a46.treme(0.3), e.explode(A.clone().addScaledVector(s, -0.6), { f: 4.5, cima: 3.5, dir: s, junto: 1.1 }), n.anel(A, "#ffffff", 0.4, 3.2, 0.35), n.anel(A, l, 0.6, 4.6, 0.45);
  }], [4.56, p(5, 4, 1)], [4.84, p(5, 3.4, 5)]], anda({ t: d, dt: f }) {
    let x = Ie((d - 3.82) / 1.35);
    if (o.marcha = 9.5 * x ** 1.55, o.some = h0(d, 5, 5.45), e.passo(f), r.apaga(d, f, 5.25, 5.85, [l, "#ffffff", "#8fb3cf"], { taxa: 80, sobe: 2.6 }), u -= f, x > 0 && x < 1 && u < 0) {
      u = 0.05;
      for (let M of [-2.9, -1.5, 0, 1.5, 2.9]) n.poeira(a46.mundo(M, 0, o.marcha - 0.4 - Math.abs(M) * 0.2), 1, 2.4);
    }
  } };
}, lancas(a46, e, t, o, r) {
  let { T: n, fx: s, rx: i, rz: c, meta: l } = a46, A = "#ffc247", p = d0(), u = d0(), d = (g, m, b) => new n.RingGeometry(g, m, b).rotateX(-Math.PI / 2), f = [[1.35, 1.5, 12, A], [1.05, 1.12, 8, "#fff0c2"], [0.45, 0.55, 6, A]].map(([g, m, b, h], v) => {
    let S = a46.veu(d(g, m, b), h, { op: 0.8, ordem: 2 });
    return S.position.set(i, 0.04 + v * 0.01, c), S;
  }), x = a46.veu(new n.CylinderGeometry(1, 1, 9, 12, 1, true).translate(0, 4.5, 0), "#ffe3a0", { op: 0.16 }), M = a46.veu(new n.CylinderGeometry(0.62, 0.62, 9, 10, 1, true).translate(0, 4.5, 0), "#ffedc0", { op: 0.2 });
  for (let g of [x, M]) g.position.set(i, 0, c), g.visible = false;
  o.chuva = 4.4;
  let R = 0, _ = 0, E = (g) => () => {
    _ = 1, a46.som("aco"), a46.som(g % 2 ? "corte" : "pedra"), a46.treme(0.12), s.clarao(r.peito(p), g % 2 ? A : "#ffffff", 1.5), s.estilhaca(p, 9, [A, "#fff0c2", Gi[t.id]], { f: 6, g: 6, t: 0.13, d: 0.45, alonga: 2 });
  };
  return { nome: "Ju\xEDzo de Ouro", cam: [[3.2, [-6.8, 0.6, 5.2], [0, 2.8, 2], [-6.2, 0.5, 5.6], [0, 2.7, 2.6], 1.2], [4.38, [-3.6, 0.6, 7.6], [0, 1.9, 3.2], [-4, 0.7, 8.2], [0, 2.3, 2.8], 2]], marcos: [[3.62, () => {
    r.segura(), a46.som("aura"), s.anel(l, A, 0.4, 2.2, 0.5, { chao: true });
  }], [4.1, () => a46.som("haste")], [4.4, () => {
    a46.som("shing"), a46.som("haste");
  }], [4.5, () => {
    e.congela(), E(0)();
  }], [4.6, E(1)], [4.7, E(2)], [4.8, E(3)], [4.9, E(4)], [5, E(5)], [5.14, () => {
    a46.som("estouro"), a46.som("coro"), a46.treme(0.3), s.clarao(r.peito(p), "#ffffff", 5), s.clarao(p, A, 7), s.anel(l, A, 0.8, 8, 0.7, { chao: true }), s.anel(l, "#ffffff", 0.6, 6, 0.6, { chao: true, fino: true });
  }]], anda({ t: g, dt: m, relogio: b, fim: h }) {
    let v = h0(g, 3.6, 4) * (1 - Ge(h)), S = h0(g, 5.1, 5.18) * (1 - h0(g, 5.6, 5.95));
    e.congelado || (t.p.y = 0.85 * h0(g, 3.66, 4.25) + 0.03 * Math.sin(b * 5)), _ = Math.max(0, _ - m * 9), e.raiz.position.set(0.05 * _ * Math.sin(b * 90), -0.03 * _, 0.05 * _ * Math.cos(b * 80)), e.passo(m), f.forEach((L, T) => {
      L.scale.setScalar(Math.max(1e-3, v)), L.rotation.y += m * [0.6, -0.9, 1.4][T];
    }), x.visible = M.visible = S > 0.01, x.scale.set(S * (1.5 + 0.1 * Math.sin(b * 30)), 1, S * 1.5), M.scale.set(S * 1.15, 1, S * 1.15), e.u.uTom.value.set("#fff3cf"), e.u.uTinge.value = h0(g, 5.02, 5.16), e.u.uLume.value.set(A), o.some = h0(g, 5.2, 5.7), r.apaga(g, m, 5.22, 5.9, [A, "#fff0c2", "#ffffff"], { taxa: 170, sobe: 5, f: 0.5 }), R -= m;
  } };
}, expresso(a46, e, t, o, r) {
  let { fx: n, lut: s, dir: i, p0: c, rz: l, meta: A } = a46, p = d0(), u = Nc[t.id];
  o.trem = 0;
  let d = d0(), f = 0, x = 0, M = 0, R = 3.42;
  return { nome: "\xDAltima Parada", cam: [[3.05, [-5.4, 0.8, 6.4], [0, 1.9, 0.6], [-5.8, 0.7, 7.6], [0, 1.9, 1.6], 1], [4.02, [-6.4, 1.3, 9.6], [0, 1.7, 3.6], [-6.6, 1.6, 11], [0, 2.4, 5.2], 1.5], [5.5, [-9.4, 1.1, 6.6], [-1, 2.3, 3.2], [-8.4, 0.9, 6.4], [-1.8, 1.7, 3.2], 1.1]], marcos: [[3.28, () => {
    a46.som("apito"), a46.som("vapor"), a46.treme(0.08);
  }], [3.5, () => {
    a46.som("trem"), a46.som("vapor");
    for (let _ of [1, -1]) n.vapor(a46.mundo(_ * 1.3, 0.7, -2.6), d0(a46.lado.x * _, 0.2, a46.lado.z * _), 12, { f: 5, r: 0.3, d: 0.9, abre: 0.4, atrito: 3, cor: ["#ffffff", "#e8e4de", "#cfc9c4"] });
    t.b.fazer("gesto_susto");
  }], [3.64, () => {
    a46.som("pulo"), f = 1, s.noChao = true, n.poeira(c, 12);
  }], [4.06, () => {
    r.peito(p), r.parte(p, { n: 40, f: 10, tam: 4 }), a46.som("esmaga"), a46.som("aco"), a46.som("quebra"), a46.som("estouro"), a46.treme(0.3), e.explode(p.clone().addScaledVector(i, -0.7).setY(0.5), { f: 6, cima: 6, dir: i, junto: 1.25 });
    for (let _ of e.peca) _.v.addScaledVector(a46.lado, (f0(_.i * 5) - 0.5) * 9);
    n.anel(p, "#ffb04a", 0.6, 4.6, 0.4), n.anel(A, "#fff1d0", 0.8, 6, 0.5, { chao: true }), n.poeira(A, 18, 6);
  }], [4.3, () => {
    a46.som("pisao"), a46.treme(0.12);
  }], [4.45, () => {
    a46.som("freio");
  }], [4.92, () => {
    a46.som("apito");
  }], [5.6, () => {
    a46.som("vapor"), f = 2, M = s.p.y, d.copy(s.p), s.dir += 0.9;
  }], [5.98, () => {
    a46.som("pisao"), a46.treme(0.12), n.poeira(s.p, 14, 4), f = 3, s.p.y = 0;
  }]], anda({ t: _, dt: E, relogio: g }) {
    let m = Ie((_ - 3.5) / 1.7);
    o.trem = 11.2 * (m < 0.36 ? 1.42 * (m / 0.36) ** 2 * 0.36 : 1 - (1 - 1.42 * 0.36) * (1 - (m - 0.36) / 0.64) ** 1.9), o.corre = m > 0 && m < 1, e.passo(E);
    let b = o.z !== void 0 ? o.z - 4.5 : 0;
    if (f === 1) {
      let h = Ie((_ - 3.64) / 0.66), v = h < 1 ? 4.9 * Math.sin(Math.PI * Math.min(1, h * 0.5 + 0.02)) * (h < 0.62, 1) - Math.max(0, h - 0.55) ** 2 * 7.3 : R, S = h0(_, 4.12, 4.3);
      s.p.copy(c).addScaledVector(i, Math.max(0, b) * S).setY(h < 1 ? Math.max(v, h > 0.8 ? R : 0) : R + 0.02 * Math.sin(g * 31));
    } else if (f === 2) {
      let h = Ie((_ - 5.6) / 0.38);
      s.p.copy(d).addScaledVector(a46.lado, -3 * h).setY(M * (1 - h * h) + 2.6 * h * (1 - h));
    }
    if (r.apaga(_, E, 5.1, 5.8, ["#ffb04a", "#ff7a2a", "#fff1d0"], { sobe: 1.8 }), x -= E, o.corre && x < 0) {
      x = 0.02;
      for (let h of [1, -1]) n.estilhaca(a46.mundo(h * 0.95, 0.12, o.z - 1.6), 2, ["#fff1d0", "#ffb35a", "#ff7a2a"], { f: 5, g: 8, cima: 1, t: 0.1, d: 0.4, alonga: 2.6, dir: i.clone().negate() });
      n.poeira(a46.mundo((Math.random() - 0.5) * 2.4, 0, o.z - 2), 1, 3);
    }
  } };
}, relogio(a46, e, t, o, r) {
  let { T: n, fx: s, b: i, rx: c, rz: l, meta: A } = a46, p = ["#ffc44d", "#ff9226", "#ffe6a0"], u = d0(), d = d0(), f = d0(), x = (v, S, L, T) => {
    let q = a46.veu(v.rotateX(-Math.PI / 2), S, { op: L, ordem: 3 });
    return q.position.set(c, T, l), q;
  }, M = a46.veu(new n.CircleGeometry(1.95, 40).rotateX(-Math.PI / 2), "#120d12", { soma: false, op: 0.6, ordem: 2 }), R = x(new n.RingGeometry(1.84, 1.98, 48), p[0], 0.95, 0.045), _ = x(new n.RingGeometry(1.2, 1.24, 40), p[1], 0.8, 0.045), E = a46.veus(new n.PlaneGeometry(0.1, 0.34).rotateX(-Math.PI / 2), p[0], 12, { op: 0.95, ordem: 3 }), g = [[0.13, 1.6, p[2]], [0.17, 1.05, p[0]]].map(([v, S, L]) => x(new n.PlaneGeometry(v, S).translate(0, S / 2 - 0.15, 0), L, 1, 0.055));
  M.position.set(c, 0.03, l), o.some = 0;
  let m = 0, b = 0, h = 0;
  return { nome: "D\xEDvida Quitada", cam: [[3.1, [-5.6, 0.8, 5.6], [0, 2.3, 1.2], [-5.9, 0.7, 6.2], [0, 2.1, 1.9], 1.1], [4.2, [-4.6, 0.7, 7.4], [0, 1.6, 2.6], [-4.9, 0.9, 6.6], [0, 1.6, 2], 1.45], [5.65, [-1.7, 0.5, 3], [0, 1.7, 0], [-1.4, 0.55, 2.7], [0, 1.75, 0], 1]], marcos: [[3.4, () => {
    a46.som("terror"), a46.som("trava"), s.anel(A, p[0], 0.4, 2.4, 0.45, { chao: true }), t.b.fazer("gesto_susto");
  }], [3.62, () => {
    r.segura(), a46.som("rebobina");
  }], [4.1, () => a46.som("rebobina")], [4.42, () => {
    h = 1, e.congela(), a46.som("bolso"), a46.som("estouro"), a46.treme(0.26), r.peito(u), s.clarao(u, p[0], 4.4), s.clarao(u, "#ffffff", 2), s.quadros(u, 46, { f: 9, g: 4, t: 0.14, d: 0.9, raio: 0.6 }), s.anel(A, p[0], 0.8, 6.5, 0.6, { chao: true }), s.mostrador(a46.p0, 2.6, 1.4, { voltas: -4 });
  }], [4.7, () => a46.som("suga")], [5.2, () => a46.som("dreno")], [5.72, () => {
    a46.som("bolso"), a46.som("subgrave"), a46.treme(0.14), i.osso("LeftHand", u), s.clarao(u, p[0], 1.6), s.quadros(u, 16, { f: 4, g: 3, t: 0.08, d: 0.7 }), s.lentes(i, 0.09, "#ffe6a0");
  }]], anda({ t: v, dt: S, relogio: L, fim: T }) {
    let q = Ue((v - 3.36) / 0.4, 1.1) * (1 - h0(v, 5.5, 5.85)) * (1 - Ge(T)), D = -(2 + 16 * h0(v, 3.6, 4.4)) * (1 - h0(v, 5.4, 5.7));
    b += D * S;
    for (let w of [M, R, _, ...g]) w.scale.setScalar(Math.max(1e-3, q));
    M.scale.y = 1, g[0].rotation.y = -b, g[1].rotation.y = -b * 0.3 + 1;
    for (let w = 0; w < 12; w++) {
      let C = w / 12 * j0;
      me(E, w, [c + Math.sin(C) * 1.55 * q, 0.05, l + Math.cos(C) * 1.55 * q], [0, C, 0], Math.max(0, q) * (w % 3 ? 0.7 : 1.15));
    }
    if (e.congelado || (t.p.y = 0.55 * h0(v, 3.6, 4.3) + 0.02 * Math.sin(L * 26) * h0(v, 3.7, 4.3)), e.passo(S), e.u.uTom.value.set("#8f6430"), e.u.uTinge.value = 0.62 * h0(v, 3.7, 4.42), e.u.uGrao.value = 6.5, e.u.uLume.value.set(p[0]), e.u.uBanho.value = 0.5 * h0(v, 3.7, 4.4), !!h) {
      for (e.u.uSome.value = 1.02 * h0(v, 4.5, 5.55), o.some = h0(v, 5.5, 5.95), i.osso("LeftHand", d), m += S * 150 * h0(v, 4.45, 4.7) * (1 - h0(v, 5.4, 5.62)); m > 1; ) {
        m--, e.ponto(u);
        let w = f.copy(d).sub(u).length();
        s.quadros(u, 1, { f: w / 0.5, g: 0, dir: f.divideScalar(w), cima: 0, t: 0.105, d: 0.56, raio: 0.05, firme: 0.97 });
      }
      S && v < 5.6 && Math.random() < 14 * S && (e.ponto(u), f.copy(d).sub(u).normalize(), s.fitas(u, f, 1, { f: 5, d: 0.9, cauda: 0.4, larg: 0.13, sobe: 0.2, curva: 0.2 }));
    }
  } };
}, balanca(a46, e, t, o, r) {
  let { T: n, fx: s, b: i, dir: c, lado: l, rx: A, rz: p, meta: u } = a46, d = ["#e2bf78", "#f4dfa6", "#c9994f", "#ffe9b0"], f = d0(), x = d0(), M = d0(), R = d0().copy(l).multiplyScalar(-1).addScaledVector(c, 0.35).setY(0.42).normalize(), _ = a46.estado("#ff6a78", { topo: 6 }), E = a46.malha(KL().coracao, { u: _, larg: 0.02, onde: a46.raiz, sombra: false }), g = d0(), m = d0(), b = [-0.56 * 5.7, (0.93 - 0.36 + 0.135) * 5.7, -3.5];
  E.visible = false, _.uBanho.value = 0.5, o.some = 0, o.coracao = 0, o.pesa = -0.45, o.luz = 0;
  let h = 0, v = 0;
  return { nome: "Veredito de Ma\u2019at", cam: [[3.05, [-2.6, 0.7, 7.6], [0, 1.5, 3.4], [-3, 0.6, 7.9], [0, 2.3, 1.5], 1], [3.95, [2.3, 0.6, 5.2], [-0.4, 3.1, -3.5], [2, 0.55, 5.6], [-0.6, 2.9, -3.5], 0.7], [4.66, [-4.6, 0.8, 7.2], [0.2, 1.4, 2.4], [-5.2, 1, 7.6], [0.2, 1.7, 1.8], 1.2], [5.72, [1.5, 0.45, 2.9], [0, 1.75, 0], [1.25, 0.5, 2.6], [0, 1.85, 0], 0.9]], marcos: [[3.1, () => {
    a46.som("terror"), a46.som("areia"), s.seloNoChao(u, 1.7, 1.7), s.anel(u, Gi.anubis, 0.4, 2.4, 0.45, { chao: true }), t.b.fazer("gesto_susto");
  }], [3.36, () => {
    r.segura(), a46.som("suga"), s.acorrenta(t.b, 1.4), a46.som("correntes");
  }], [3.5, () => {
    r.peito(g), a46.som("ruptura"), s.clarao(g, "#ff6a78", 1.8), s.estilhaca(g, 14, ["#ff6a78", "#ffd0c8", Gi.anubis], { f: 4, t: 0.1, d: 0.5 });
  }], [4.1, () => {
    o.coracao = 1, o.pesa = 1, o.luz = 0.5, a46.som("correntes"), a46.som("peso"), a46.treme(0.16), s.clarao(a46.mundo(...b, f), "#ff6a78", 2.2);
  }], [4.74, () => {
    v = 1, e.congela();
    let S = i.osso("LeftHand", f).setY(0);
    a46.som("esmaga"), a46.som("raioSol"), a46.som("estouro"), a46.treme(0.34), s.anel(S, Gi.anubis, 0.4, 8, 0.7, { chao: true }), s.seloNoChao(a46.p0, 3.2, 1.6), s.sentenca(u, 1.3, 1), o.luz = 1;
  }], [4.95, () => {
    a46.som("areia"), a46.som("nevoa");
  }], [5.3, () => a46.som("areia")], [5.75, () => a46.som("coro")]], anda({ t: S, dt: L, relogio: T, fim: q }) {
    let D = h0(S, 3.55, 4.1), w = Ge(q);
    if (e.congelado || (t.p.y = 0.12 * h0(S, 3.5, 4) + 0.015 * Math.sin(T * 30) * h0(S, 3.5, 3.9), S > 3.3 && t.emp.set(0, 0, 0)), e.passo(L), E.visible = S > 3.5 && S < 4.1, E.visible) {
      a46.mundo(...b, m), m.y += 0.1, f.copy(g).lerp(m, D), f.y += 1.5 * Math.sin(D * Math.PI);
      let C = ee(0.9, 5.7 * 1.1, D ** 1.6) * (1 + 0.1 * Math.max(0, Math.sin(T * 14)));
      E.scale.setScalar(C), E.position.copy(f), E.position.y -= (0.135 - 0.36) * C, E.rotation.y = a46.lut.dir + T * 1.6 * (1 - D), L && s.graos(f, 3, { f: 1, g: 2, d: 0.6, t: 0.07, cores: ["#ff6a78", "#ffc0b8", "#f4d58a"], raio: 0.2 });
    }
    if (o.luz = Math.max(0, o.luz - L * 0.8), e.u.uTom.value.set("#d9b06a"), e.u.uTinge.value = v ? 0.94 * h0(S, 4.74, 4.92) : 0, e.u.uGrao.value = 13, e.u.uLume.value.set("#ffe2a0"), e.u.uBanho.value = 0.25, !!v) {
      for (e.u.uSome.value = 1.02 * h0(S, 4.95, 5.95), h += L * 260 * h0(S, 4.9, 5.1) * (1 - h0(S, 5.8, 6)); h > 1; ) h--, e.ponto(f), s.graos(f, 2, { f: 4.6, g: -0.8, dir: M.copy(R).addScaledVector(l, 0.3 * Math.sin(h * 7)).normalize(), cima: 0.35, d: 1.3, t: 0.062, raio: 0.1, cores: d });
      L && S > 4.9 && S < 5.8 && Math.random() < L * 22 && (e.ponto(f), s.poDeAreia(f, R, 1, { f: 2.6, r: 0.24, d: 0.8, sobe: 0.8 }));
    }
  } };
}, milharal(a46, e, t, o, r) {
  let { T: n, fx: s, b: i, rx: c, rz: l, meta: A } = a46, p = a46.lume, u = 26, d = s.bandoDeCorvos(u), f = a46.estado(p, { topo: 2 }), x = d0(), M = d0(), R = a46.malha(yO(), { u: f, larg: 0.013 }), _ = ["#d9b45c", "#f0d58c", "#8f6a2c", "#b98d3e"];
  a46.raiz.add(d.g), d.u.uBanho.value = 0.07, R.position.set(c, -2, l), R.visible = false, f.uBanho.value = 0.18, o.some = 0;
  let E = 0, g = 0, m = 0;
  return { nome: "Mais Um no Milharal", cam: [[3.05, [-5.4, 0.8, 7.2], [0, 1.9, 1.4], [-4.8, 0.7, 6.6], [0, 1.6, 2.4], 1.15], [4.2, [-3.4, 0.9, 7.6], [0, 1.25, 3.6], [-2.9, 0.8, 7], [0, 1.15, 3.6], 1.35], [5.5, [1.75, 0.5, 3], [0.15, 0.85, 0.1], [1.4, 0.45, 2.6], [0.2, 0.75, 0.15], 1.5]], marcos: [[3.5, () => {
    a46.som("corvos"), a46.som("pavor"), a46.treme(0.14), s.clarao(i.osso("LeftHand", x), p, 0.8), t.b.fazer("gesto_susto");
  }], [3.86, () => {
    a46.som("corvos"), a46.som("nevoa"), r.segura(), s.penas(r.peito(x), 20, { f: 4, raio: 0.7, d: 1.4, t: 0.12 });
  }], [4.24, () => {
    a46.som("palha"), a46.som("brasaSobe");
  }], [4.36, () => {
    g = 1, e.congela();
  }], [4.7, () => {
    a46.som("palha"), a46.som("corvos");
  }], [5.08, () => {
    R.visible = true, a46.som("madeira"), a46.som("corda"), a46.som("pancada"), a46.treme(0.2), s.anel(A, p, 0.4, 3.6, 0.5, { chao: true }), s.poeira(A, 12, 3.4), s.palhinha(A.clone().setY(0.3), 40, { f: 4, cima: 2.2, raio: 0.4, d: 1.2, t: 0.11, cores: _ }), s.penas(A.clone().setY(1.2), 24, { f: 5, cima: 2, raio: 0.6, d: 1.6, t: 0.12 });
  }], [5.55, () => a46.som("gatoMia")], [6, () => a46.som("gatoRonrona")]], anda({ t: b, dt: h, relogio: v, fim: S }) {
    let L = Ge(S);
    m += h, e.passo(h), b > 3.4 && t.emp.set(0, 0, 0);
    let T = h0(b, 5, 5.7);
    for (let D = 0; D < u; D++) {
      let w = 3.45 + D * 0.018, C = Ge((b - w) / 0.5), z = 5.6 + 0.7 * f0(D), P = (f0(D + 3) - 0.5) * 7, F = -4.2 + f0(D + 9) * 1.4, U = D / u * j0 * 3 + m * (5.4 + 1.6 * f0(D + 1)), I = (0.62 + 0.62 * f0(D + 5)) * (1 + 3.6 * T), B = 0.3 + 1.75 * (D / u) + 0.16 * Math.sin(v * 5 + D) + 5.2 * T * (0.7 + 0.6 * f0(D + 11));
      a46.mundo(ee(P, c + Math.sin(U) * I, C), ee(z, B, C) + 0.7 * Math.sin(C * Math.PI), ee(F, l + Math.cos(U) * I, C), x), d.poe(D, x, a46.lut.dir + (C < 0.8 ? Math.atan2(c - P, l - F) : U + Math.PI / 2), b > w ? (0.95 + 0.4 * f0(D)) * (1 - h0(b, 5.5, 6)) * (1 - L) : 0, m * (3.4 + f0(D)) + D * 0.3, -0.5 * C, C < 0.8 ? 0.4 : -0.35 * T);
    }
    if (d.pronto(), e.u.uTom.value.set("#2a211c"), e.u.uTinge.value = 0.92 * h0(b, 3.95, 4.45), e.u.uGrao.value = 9, e.u.uLume.value.set("#ff9a2e"), e.u.uBanho.value = 0.6 * h0(b, 4, 4.4), g) for (e.u.uSome.value = 1.02 * h0(b, 4.42, 5.2), E += h * 230 * h0(b, 4.4, 4.6) * (1 - h0(b, 5.05, 5.25)); E > 1; ) E--, e.ponto(x), Math.random() < 0.55 ? s.palhinha(x, 1, { f: 2.2, cima: 1.6, g: 3, raio: 0.1, d: 1.2, t: 0.085, cores: _ }) : s.estilhaca(x, 1, ["#ffb14a", p, "#3a2f2a"], { f: 1.6, g: -2.2, cima: 1, t: 0.09, d: 0.9 });
    let q = Ue(h0(b, 5.08, 5.4), 2);
    R.position.y = ee(-1.3, -0.02, h0(b, 5.02, 5.2)), R.scale.setScalar(1.36 * (0.7 + 0.3 * q)), R.rotation.set(0.06 * Math.exp(-(b - 5.1) * 3) * Math.sin(b * 30), -0.35, 0.05 * Math.sin(v * 1.6)), f.uSome.value = L;
  } };
}, cortes: Object.assign((a46, e, t, o, r) => {
  let { T: n, fx: s, lut: i, dir: c, lado: l, meta: A } = a46, p = "#ff3b48", u = d0(), d = d0(), f = a46.veus(new n.OctahedronGeometry(1).scale(1, 1, 0.35), "#ffffff", 4, { onde: a46.raiz, ordem: 7 }), x = a46.veus(new n.OctahedronGeometry(1).scale(1, 1, 0.35), p, 4, { onde: a46.raiz, ordem: 6, op: 0.8 }), M = [], R = new n.Quaternion(), _ = 0, E = 0;
  return { nome: "Corte Atrasado", cam: [[3, [-2.5, 1.3, -3.4], [0.1, 1.45, 0.6], [-2.2, 1.3, -3.1], [0.1, 1.45, 0.8], 1.3], [4.3, [-3.4, 1, 6.6], [0, 1.2, 3.1], [-3, 1, 6.9], [0, 1, 3], 2]], marcos: [[3, () => {
    i.dir += Math.PI;
  }], [3.6, () => {
    a46.som("zumbe");
  }], [4.18, () => a46.som("trava")], [4.3, () => {
    _ = 1, e.congela(), a46.som("shing"), a46.som("corte");
    let g = e.u.uPl.value;
    r.peito(d);
    for (let m = 0; m < 4; m++) {
      let b = d0(g[m].x, g[m].y, g[m].z), h = t.p.clone();
      h.y = g[m].w / Math.max(0.2, b.y) - (b.x * t.p.x + b.z * t.p.z) / Math.max(0.2, b.y);
      let v = d0(0, 1, 0).cross(b).cross(b);
      v.lengthSq() < 1e-4 ? v.copy(l) : v.normalize(), M.push({ p: h, d: v, desce: v.y < 0 ? v.clone() : v.clone().negate() });
    }
  }], [4.42, () => {
    a46.som("shing"), a46.treme(0.12), s.estilhaca(r.peito(d), 24, [p, "#ffffff", Gi[t.id]], { f: 5, g: 3, t: 0.13, d: 0.5, alonga: 2.6, raio: 0.5 });
  }], [5.02, () => {
    E = 1, a46.som("quebra"), a46.som("estouro"), a46.treme(0.3), e.peca.forEach((g, m) => e.solta(g, g.v.set(0, 0.3, 0).addScaledVector(M[Math.max(0, m - 1)].desce, m ? 1.6 : 0.2), d0(f0(m) - 0.5, f0(m + 4) - 0.5, f0(m + 8) - 0.5).multiplyScalar(5))), s.clarao(r.peito(d), p, 2.6), s.anel(A, p, 0.5, 4, 0.5, { chao: true }), s.pedras(d, 20, Nc[t.id], { f: 4, cima: 1, t: 0.1, d: 0.9, g: 12, raio: 0.5 });
  }]], anda({ t: g, dt: m, fim: b }) {
    for (let h = 0; h < 4; h++) {
      let v = M[h], S = _ ? Ie((g - 4.3 - 0.035 * h) / 0.06) : 0, L = S * (1 - h0(g, 4.5, 4.75));
      if (v) {
        R.setFromUnitVectors(Zf, v.d);
        for (let [T, q] of [[f, 0.012], [x, 0.036]]) me(T, h, u.copy(v.p), null, L > 0.01 ? [q * L, 1.5 * S, q * L] : 0, R);
      } else for (let T of [f, x]) me(T, h, [0, -9, 0], null, 0);
    }
    if (_ && !E) {
      let h = Ie((g - 4.46) / 0.56), v = 0.34 * h * h;
      e.peca.forEach((S, L) => {
        S.p.copy(S.c);
        for (let T = 0; T < L; T++) S.p.addScaledVector(M[T].desce, v * (0.6 + 0.4 * T));
      });
    }
    e.passo(m), e.u.uLume.value.set(p), r.apaga(g, m, 5.3, 5.9, [p, "#ffffff", "#8a90a4"], { taxa: 90 });
  } };
}, { planos: [{ n: [0.34, 1, 0.1], d: 0.52 }, { n: [-0.42, 1, -0.08], d: 0.92 }, { n: [0.52, 1, 0.12], d: 1.24 }, { n: [-0.3, 1, 0.1], d: 1.52 }] }), higanbana(a46, e, t, o, r) {
  let { T: n, fx: s, rx: i, rz: c, meta: l } = a46, A = "#ff5540", p = a46.estado(A, { topo: 4 }), u = d0(), d = new n.Quaternion(), f = new n.Quaternion();
  p.uBanho.value = 0.16, p.uGrao.value = 6;
  let x = new n.Group();
  x.position.set(i, 0, c), a46.base.add(x);
  let M = a46.malha(N0(Hp(3.1, 0.86, 0.9, 9, Nf)), { n: 6, u: p, larg: 0.026, onde: x }), R = a46.malha(N0(Hp(2.7, 0.74, 0.8, 8, Nf)), { n: 6, u: p, larg: 0.024, onde: x }), _ = a46.malha(N0(Hp(3.15, 0.92, -1.5, 9, Nf)), { n: 6, u: p, larg: 0.026, onde: x }), E = a46.malha(N0(Hp(2.9, 0.86, -1.4, 8, Nf)), { n: 6, u: p, larg: 0.024, onde: x }), g = a46.malha(N0(Y(ot([[0, 0, 0], [0, 0.8, 0.1], [0, 1.5, 0.5]], (h) => 0.024 - 0.012 * h, { N: 6, lados: 4, gomo: 0 }), "#ff7a52", { aceso: 0.35 }), Y(new n.OctahedronGeometry(1), "#ffd9a0", { escala: [0.05, 0.1, 0.05], em: [0, 1.52, 0.52], aceso: 0.85 })), { n: 9, u: p, larg: 0.01, onde: x }), m = 0, b = 0;
  return { nome: "Flor de um S\xF3", cam: [[3.2, [-6.2, 0.9, 4.6], [0, 1.7, 2.4], [-5.4, 0.8, 5], [0, 1.5, 2.8], 1.4], [4.58, [-4.2, 0.9, 8], [0, 1.4, 3], [-3.8, 0.8, 7.4], [0, 1.5, 2.8], 1.9]], marcos: [[3.5, () => {
    a46.som("florada"), a46.som("raiz"), a46.treme(0.12), r.segura(), s.racha(l, 1.4, A), s.petalas(l.clone().setY(0.3), 26, { f: 3.6 });
  }], [4.02, () => {
    a46.som("petalas"), a46.som("esmaga"), a46.treme(0.12), s.anel(l, A, 0.6, 3, 0.4, { chao: true });
  }], [4.24, () => {
    a46.som("subgrave");
  }], [4.44, () => {
    a46.som("subgrave");
  }], [4.6, () => {
    m = 1, e.congela(), a46.som("trava"), a46.som("estouro"), a46.som("florada"), a46.som("coro"), a46.treme(0.3);
    let h = l.clone().setY(1.3);
    s.clarao(h, A, 4.6), s.clarao(h, "#ffffff", 2), s.petalas(h, 110, { f: 8, raio: 0.9, d: 2.4, t: 0.13 }), s.anel(h, A, 0.6, 4.6, 0.45), s.anel(l, A, 0.8, 7, 0.7, { chao: true }), e.u.uSome.value = 0.35;
  }]], anda({ t: h, dt: v, relogio: S, vivo: L, fim: T }) {
    let q = h0(h, 3.5, 3.8), D = h0(h, 3.72, 4.04), w = Ue((h - 4.6) / 0.4, 1.4), C = m ? 0 : 0.09 * (Math.exp(-((h - 4.24) ** 2) * 260) + Math.exp(-((h - 4.44) ** 2) * 260)), z = Ge(T), P = 0.03 * Math.sin(S * 1.7);
    p.uSome.value = z, e.passo(v), !m && h > 3.55 && (t.p.y = 0.35 * D), x.visible = q > 0.01, x.scale.set(q * (1 - C), q * (1 + C * 0.6), q * (1 - C));
    let F = ee(0.2, 1.12, w) + P, U = ee(0.7, 1.7, w);
    if (_.visible = E.visible = !m, M.visible = R.visible = !!m, !m) for (let I = 0; I < 6; I++) for (let [B, V, G, H] of [[_, 0, 1, 0.66], [E, j0 / 12, 0.9, 0.56]]) {
      let N = I / 6 * j0 + V;
      d.setFromAxisAngle(Zf, N + 0.5 * (1 - D)).multiply(f.setFromAxisAngle(u.set(1, 0, 0), ee(1.55, 0.42 * G, D) + P)), me(B, I, [Math.sin(N) * H, -0.05, Math.cos(N) * H], null, 1, d);
    }
    if (m) for (let I = 0; I < 6; I++) for (let [B, V, G, H] of [[M, 0, 1, 0.62], [R, j0 / 12, 0.88, 0.5]]) {
      let N = I / 6 * j0 + V, k = H * ee(1, 0.45, w);
      d.setFromAxisAngle(Zf, N).multiply(f.setFromAxisAngle(u.set(1, 0, 0), F * G)), me(B, I, [Math.sin(N) * k, -0.05, Math.cos(N) * k], null, [ee(1, 0.82, w), 1, U], d);
    }
    for (let I = 0; I < 9; I++) {
      let B = I / 9 * j0;
      d.setFromAxisAngle(Zf, B).multiply(f.setFromAxisAngle(u.set(1, 0, 0), 0.34 + 0.04 * Math.sin(S * 2.2 + I))), me(g, I, [0, 0, 0], null, w > 0.02 ? 1.1 * w : 0, d);
    }
    if (e.u.uTom.value.set("#c21a30"), e.u.uTinge.value = 0.9 * h0(h, 4, 4.5), m) for (e.u.uSome.value = 0.35 + 0.7 * h0(h, 4.6, 5.05), b -= v; b < 0 && L; ) b += h < 5.1 ? 0.012 : 0.05, h < 5.1 ? s.petalas(e.ponto(u), 1, { f: 2.6, g: 0.6, d: 1.8, t: 0.12, cima: 1 }) : s.petalas(a46.mundo(i + (Math.random() - 0.5) * 3, 2 + Math.random() * 1.6, c + (Math.random() - 0.5) * 3, u), 1, { f: 0.8, g: 1, d: 2, t: 0.1 });
  } };
}, alcateia(a46, e, t, o, r) {
  let { fx: n, rx: s, rz: i, meta: c, dir: l, lado: A } = a46, p = "#8fe6ff", u = d0(), d = d0(), f = [["bracoE", "antebracoE", "maoE"], ["bracoD", "antebracoD", "maoD"], ["coxaE", "canelaE", "peE"], ["cabeca"], ["peito", "bacia", "coxaD", "canelaD", "peD"]], x = 0;
  o.saltos = [[3.62, -1.9, -1.7, 3.1, 2.4], [3.88, 2.1, 1.3, -3.6, -1.6], [4.12, -3.2, -2.4, 3.2, -0.6], [4.32, 3.2, -2, -4.6, 0.2], [4.52, 0.4, -4.6, 1.5, 3.6]].map(([R, _, E, g, m]) => ({ t: R, x0: s + _, z0: i + E, x1: s + g, z1: i + m, d: 0.42 }));
  let M = (R) => () => {
    let _ = o.saltos[R];
    d.copy(A).multiplyScalar(_.x1 - _.x0).addScaledVector(l, _.z1 - _.z0).normalize(), e.congelado || r.parte(r.peito(u), { n: 16, f: 6, tam: 2 });
    for (let E of f[R]) {
      let g = e.de(E);
      e.solta(g, u.copy(d).multiplyScalar(6 + 2 * f0(g.i)).setY(2 + 2 * f0(g.i + 3))), g.morre = o.saltos[R].t + 0.5, u.copy(g.p);
    }
    a46.som("garra"), a46.som(R % 2 ? "mordida" : "bote"), R > 2 && a46.som("quebra"), a46.treme(R === 4 ? 0.3 : 0.12), n.clarao(u, p, R === 4 ? 3.6 : 1.7), n.estilhaca(u, 22, [p, "#ffffff", "#ff7ae0", Gi[t.id]], { f: 8, g: 5, t: 0.16, d: 0.5, dir: d, alonga: 2.2, raio: 0.3 }), n.nevoa(u, 8, { f: 2.4, r: 0.24, d: 0.7, dir: d, abre: 1, cor: p }), n.pedras(u, 8, Nc[t.id], { f: 5, cima: 1.2, t: 0.1, d: 0.8, g: 12 }), R === 4 && (a46.som("estouro"), n.anel(c, p, 0.6, 6, 0.6, { chao: true }));
  };
  return { nome: "Banquete de Luar", cam: [[3.3, [-6, 0.9, 5.6], [0, 1.3, 2.9], [-5.2, 0.8, 6], [0, 1.2, 3.1], 1.15], [4.5, [-3, 0.9, 9.4], [0, 1.5, 2.6], [-2.7, 0.8, 8.8], [0, 1.4, 2.8], 0.75], [5.05, [-2.3, 0.5, 3.7], [0, 1.9, -0.2], [-1.9, 0.45, 3.2], [0, 2.05, -0.2], 1.4]], marcos: [[3.6, () => a46.som("rosnado")], ...o.saltos.map((R, _) => [R.t + 0.21, M(_)]), [4.92, () => {
    a46.som("uivo_longo"), n.uivo(a46.b);
  }], [5.2, () => n.uivo(a46.b)], [5.48, () => n.uivo(a46.b)]], anda({ t: R, dt: _, relogio: E }) {
    e.passo(_), e.congelado && R < 4.72 ? e.raiz.position.set(0.02 * Math.sin(E * 60), 0, 0.02 * Math.cos(E * 53)) : e.raiz.position.set(0, 0, 0);
    for (let g of e.peca) g.morre && (g.some = Ie((R - g.morre) / 0.5) * 1.02);
    if (e.u.uLume.value.set(p), x -= _, e.congelado && R < 5.4 && x < 0) {
      x = 0.03;
      let g = e.peca.filter((m) => m.morre && m.some < 1);
      if (g.length) {
        let m = g[Math.floor(Math.random() * g.length)];
        n.nevoa(u.copy(m.p), 1, { f: 0.4, r: 0.16, d: 0.7, sobe: 1.6, cor: p });
      }
    }
  } };
}, tempestade(a46, e, t, o, r) {
  let { fx: n, rx: s, rz: i, meta: c, p0: l } = a46, A = a46.lume, p = d0(), u = [A, "#d9ecff"];
  o.avanca = 0, o.ergue = 0;
  let d = 0, f = 0, x = 0, M = (_, E, g = {}) => n.raio(_, E, { cores: u, larg: 0.16, dur: 0.26, torto: 0.2, ramos: 3, ...g }), R = (_, E) => a46.mundo(s + _, 7.4, i + E);
  return { nome: "Martelo do C\xE9u", cam: [[3.1, [-6.6, 0.5, 5.4], [0, 2.8, 1.8], [-6, 0.5, 6], [0, 3, 2.4], 1.15], [4.24, [-5.4, 0.7, 8.4], [0, 1.9, 3], [-3.9, 0.8, 7.6], [0, 1.3, 3.2], 1.9]], marcos: [[3.42, () => {
    a46.som("zumbe"), a46.som("manoplas");
  }], [3.8, () => {
    a46.som("trovao"), M(R(-1.4, -0.6), a46.mundo(s - 1.8, 0, i - 0.5)), t.b.fazer("gesto_susto");
  }], [4, () => {
    a46.som("estala"), M(R(1.6, 0.8), a46.mundo(s + 1.9, 0, i + 0.9));
  }], [4.28, () => {
    d = 1, e.congela(), a46.som("trovao"), a46.som("terremoto"), a46.som("esmaga"), a46.som("estouro"), a46.treme(0.3), r.peito(p), n.clarao(p, "#ffffff", 6), n.clarao(p, A, 9), n.anel(c, A, 0.8, 8.5, 0.6, { chao: true }), n.anel(c, "#ffffff", 0.6, 6.5, 0.5, { chao: true, fino: true }), n.racha(c, 3.4, A), n.pedras(c, 26, ["#7d7c84", "#5d5c66", "#94929a"], { f: 9, cima: 2.2, t: 0.2, d: 1, g: 12, raio: 1.2 }), n.poeira(c, 24, 6);
    for (let _ = 0; _ < 6; _++) {
      let E = _ / 6 * j0;
      M(R(Math.sin(E) * 0.8, Math.cos(E) * 0.8), c.clone().setY(0.2 + _ * 0.3), { larg: 0.3, dur: 0.3 + _ * 0.05, ramos: 4 }), M(c.clone().setY(0.2), a46.mundo(s + Math.sin(E) * 4, 0.1, i + Math.cos(E) * 4), { larg: 0.14, dur: 0.4, chao: true });
    }
  }], [4.62, () => {
    a46.som("trovoa"), M(R(0, 0), r.peito(p), { larg: 0.24 });
  }], [5.12, () => {
    x = 1, a46.som("quebra"), a46.som("nevoa"), e.peca.forEach((_) => e.solta(_, d0((f0(_.i) - 0.5) * 1.4, 0.2, (f0(_.i + 5) - 0.5) * 1.4), d0(f0(_.i) - 0.5, 0, f0(_.i + 9) - 0.5).multiplyScalar(4))), n.poeira(c, 14, 3);
  }]], anda({ t: _, dt: E, relogio: g }) {
    if (o.ergue = 1.1 * h0(_, 3.3, 3.8) * (1 - h0(_, 4.12, 4.28)) + 3.4 * h0(_, 4.75, 5.3), o.avanca = 2.55 * h0(_, 3.3, 4), e.passo(E, 9), d) {
      let m = _ - 4.28;
      if (e.u.uTom.value.set(m < 0.12 ? "#ffffff" : "#07080e"), e.u.uTinge.value = m < 0.12 ? 1 : 0.94, e.u.uLume.value.set(A), e.u.uBanho.value = 2.2 * Math.exp(-m * 1.6) + 0.3 * Math.max(0, Math.sin(g * 23)), x) for (let b of e.peca) b.some = Math.max(b.some, h0(_, 5.25 + 0.05 * (b.i % 5), 5.75 + 0.03 * (b.i % 5)) * 1.02);
    }
    f -= E, d && _ < 5.6 && f < 0 && (f = 0.07, e.ponto(p), _ < 5.1 && M(p.clone(), e.ponto(d0()), { larg: 0.05, dur: 0.12, ramos: 1, torto: 0.4 }), n.estilhaca(p, 1, ["#2a2d38", A, "#ffffff"], { f: 0.6, g: -1.8, cima: 1, t: 0.08, d: 0.9 }), n.vapor(p, d0(0, 1, 0), 1, { f: 0.7, r: 0.16, d: 0.9, abre: 0.5, sobe: 1.3, cor: ["#3a3d48", "#24262e", "#54586a"] }));
  } };
}, vulcao(a46, e, t, o, r) {
  let { fx: n, rx: s, rz: i, meta: c, fogo: l } = a46, A = l("#ff7a1e"), p = Gi[t.id], u = Nc[t.id], d = a46.estado(A, { topo: 9 }), f = a46.estado(A, { topo: 3 }), x = d0(), M = d0(), R = d0();
  d.uBanho.value = 0.3;
  let _ = 0, E = 0, g = a46.malha(o_(1.05, 7, 12, l), { u: d, larg: 0.035, onde: a46.raiz }), m = a46.malha(N0(Y(Fo(1.7, 11, 5), (S) => l(f0(S.x * 5 + S.z * 3) > 0.5 ? "#ff9a26" : "#ffc53a"), { aceso: 1 })), { u: f, larg: 0, dupla: true, sombra: false }), b = a46.malha(N0(Y(Fo(1.95, 11, 5), "#2a1a16")), { u: f, larg: 0, dupla: true, sombra: false }), h = n.colunaDeFogo(a46.base), v = a46.mundo(0, 5.4, -4.5);
  return m.position.set(s, 0.045, i), b.position.set(s, 0.03, i), g.visible = false, { nome: "Cora\xE7\xE3o da Montanha", cam: [[3.3, [-6.6, 0.7, 5.6], [0, 2.4, 0.6], [-6, 0.6, 6.4], [0, 3.6, 0.4], 1.05], [4.36, [-4.8, 0.7, 8.6], [0, 2.1, 2.6], [-3.6, 0.7, 7.8], [0, 1.6, 2.4], 1.95]], marcos: [[3.5, () => {
    a46.som("geiser"), a46.som("terremoto"), a46.treme(0.24), t.b.fazer("gesto_susto"), n.racha(c, 2.6, A), n.pedras(c, 14, ["#4a4446", "#39343a", "#5a5254"], { f: 4, cima: 2, t: 0.13, d: 0.8, g: 12, raio: 1 });
    for (let S = 0; S < 9; S++) {
      let L = S / 9 * j0;
      n.chama(a46.mundo(s + Math.sin(L) * 1.5, 0.08, i + Math.cos(L) * 1.5), 3, { f: 2.8, t: 0.26, d: 0.6 });
    }
  }], [3.72, () => {
    a46.som("supernova"), a46.treme(0.2), n.explode(v, 2.2), g.visible = true;
  }], [3.9, () => {
    r.segura(), a46.som("sol");
  }], [4.2, () => a46.som("subgrave")], [4.46, () => {
    _ = 1, g.visible = false, e.congela(), r.peito(x), a46.som("esmaga"), a46.som("explosao"), a46.som("supernova"), a46.treme(0.3), n.catastrofe(c, 3.4), n.clarao(x, p, 4), n.anel(c, A, 0.8, 9, 0.7, { chao: true }), n.pedras(c, 34, ["#4a4446", "#39343a", A, l("#ffc53a")], { f: 10, cima: 2.4, t: 0.24, d: 1.1, g: 12, raio: 1.1 }), e.explode(x.setY(0.4), { f: 6.5, cima: 6 }), n.pedras(x, 20, u, { f: 7, cima: 2, t: 0.12, d: 1, g: 12, raio: 0.6 }), n.poeira(c, 24, 6);
  }], [4.75, () => a46.som("geiser")], [5.15, () => {
    a46.som("queima"), a46.som("fornalha");
  }]], anda({ t: S, dt: L, relogio: T, fim: q }) {
    let D = Ue((S - 3.48) / 0.4, 0.8), w = Math.max(Ge(q), h0(S, 5.6, 6.2)), C = Ie((S - 3.74) / 0.72), z = h0(S, 4.46, 4.6) * (1 - h0(S, 5.3, 6));
    f.uSome.value = w;
    for (let P of [m, b]) P.visible = S > 3.48, P.scale.set(Math.max(0.01, D) * (1 + 0.3 * h0(S, 4.46, 4.6)), 1, Math.max(0.01, D) * (1 + 0.3 * h0(S, 4.46, 4.6)));
    if (_ || (t.p.y = -0.3 * h0(S, 3.6, 4.2), S > 3.5 && t.emp.set(0, 0, 0), C > 0 && (R.copy(M), M.copy(v).lerp(x.copy(c).setY(1.1), C * (0.75 + 0.25 * C)), M.y += 4 * 2.7 * C * (1 - C), g.position.copy(M), g.rotation.set(T * 3, T * 2.2, 0), g.scale.setScalar(0.55 + 0.45 * h0(C, 0, 0.35)), L && (n.chama(M, 5, { f: 1.6, abre: 0.9, t: 0.6, d: 0.6, raio: 0.8 }), n.brasas(M, 2, { raio: 0.9 }), n.fumaca(M, 1, { r: 0.4 })))), e.passo(L, 10), _) {
      let P = S - 4.46;
      e.u.uTom.value.set(P < 0.1 ? l("#fff0b8") : "#1d1512"), e.u.uTinge.value = P < 0.1 ? 1 : 0.86, e.u.uLume.value.set(A), e.u.uBanho.value = 0.5 + 1.8 * Math.exp(-P * 1.8);
      for (let F of e.peca) F.some = Math.max(F.some, h0(S, 4.95 + 0.07 * (F.i % 6), 5.6 + 0.05 * (F.i % 6)) * 1.02);
    }
    if (h.poe([s, 0, i], 1.25 * z, (4.6 + 0.4 * Math.sin(T * 15)) * z, L), E -= L, S > 3.5 && S < 5.9 && E < 0) {
      E = 0.035;
      let P = Math.random() * j0, F = Math.random() * 1.6;
      n.chama(a46.mundo(s + Math.sin(P) * F, 0.08, i + Math.cos(P) * F), 1, { f: 1.4, t: 0.24, d: 0.6 }), !_ && S > 3.7 && n.queima(t.b, 1), _ && S < 5.5 && (e.ponto(x), n.chama(x, 1, { f: 0.7, t: 0.16, d: 0.5 }), n.brasas(x, 2, { d: 1.2 }), n.cinzas(x, 1));
    }
  } };
}, vulto(a46, e, t, o, r) {
  let { T: n, fx: s, rx: i, rz: c, meta: l } = a46, A = a46.lume, p = a46.estado(A, { topo: 3 }), u = d0(), d = d0(), f = d0();
  p.uBanho.value = 0.9, o.avanca = 0;
  let x = N0(Y(we([...[0, 1, 2, 3].map((L) => [Math.sin(L * 1.571) * 1, 0, Math.cos(L * 1.571) * 1]), ...[0, 1, 2, 3].map((L) => [Math.sin(L * 1.571 + 0.5) * 0.84, 1, Math.cos(L * 1.571 + 0.5) * 0.84])]), "#17101f", { tom: 0.25 })), M = r.cordas(5, 13, x, p), R = ["LeftHand", "RightHand", "LeftLeg", "RightLeg", "Spine1"], _ = R.map((L, T) => {
    let q = T / 5 * j0 + 0.5;
    return a46.mundo(i + Math.sin(q) * 1.15, -0.15, c + Math.cos(q) * 1.15);
  }), E = R.map(() => d0()), g = a46.veu(new n.CircleGeometry(1, 26).rotateX(-Math.PI / 2), "#020104", { soma: false, ordem: 2 }), m = a46.veu(new n.RingGeometry(0.96, 1.1, 26).rotateX(-Math.PI / 2), A, { op: 0.8, ordem: 3 }), b = [0, 1, 2].map((L) => a46.veu(new n.RingGeometry(0.3 + L * 0.22, 0.34 + L * 0.22, 18, 1, 0, 3.6).rotateX(-Math.PI / 2), L % 2 ? A : "#5a3a9c", { op: 0.55, ordem: 3 }));
  g.position.set(i, 0.035, c), m.position.set(i, 0.04, c), b.forEach((L, T) => L.position.set(i, 0.045 + T * 4e-3, c));
  let h = a46.malha(N0(Y(we([[0.24, -0.2, 0.12], [-0.24, -0.2, 0.12], [0, -0.2, -0.26], [0.14, 0.8, 0.1], [-0.14, 0.8, 0.1], [0, 0.8, -0.14], [0, 1.9, 0.3]]), "#1d1428", { tom: 0.25 })), { n: 13, u: p, larg: 0.022 }), v = 0, S = 0;
  return { nome: "Boca do Abismo", cam: [[3.2, [-6.4, 0.8, 5], [0, 2, 2.4], [-5.8, 0.7, 5.6], [0, 2, 3], 1.4], [4.6, [-5.4, 2.3, 9.4], [0, 1.9, 3.2], [-4.4, 1.9, 8.8], [0, 1.2, 3.2], 1.9]], marcos: [[3.6, () => {
    a46.som("veu"), a46.som("nevoa"), r.segura(), s.fissuras?.(l, 1.8, ["#1a1028", A, "#ffffff"], 2.2);
  }], [3.72, () => {
    a46.som("chicote"), a46.treme(0.08);
  }], [4.1, () => a46.som("subgrave")], [4.62, () => {
    v = 1, e.congela(), e.u.uPonto.value.copy(l).setY(-0.5), a46.som("trevas"), a46.som("suga"), a46.treme(0.12), s.anel(l, A, 2.6, 0.4, 0.45, { chao: true });
  }], [5.14, () => {
    a46.som("mordida"), a46.som("esmaga"), a46.som("estouro"), a46.treme(0.3), s.clarao(l.clone().setY(0.8), A, 3.6), s.anel(l, A, 0.5, 6.5, 0.6, { chao: true }), s.anel(l, "#ffffff", 0.4, 4.6, 0.5, { chao: true, fino: true }), s.estilhaca(l.clone().setY(1.2), 30, [A, "#ffffff", Gi[t.id]], { f: 7, cima: 1.6, g: 6, t: 0.16, d: 0.7, alonga: 2 }), s.nevoa(l.clone().setY(0.8), 16, { f: 3, r: 0.3, d: 0.9, abre: 1, cor: A });
  }]], anda({ t: L, dt: T, relogio: q, fim: D }) {
    let w = Ue((L - 3.6) / 0.35, 1.2), C = Math.max(Ge(D), h0(L, 5.45, 5.9)), z = w * (1.25 + 0.55 * h0(L, 4.5, 4.7)) * (1 - 0.35 * h0(L, 5.1, 5.18)) * (1 - C), P = h0(L, 4.7, 5.05);
    o.avanca = 1.5 * h0(L, 3.4, 3.9) * (1 - h0(L, 5, 5.6)), e.congelado || (t.p.y = 1.5 * h0(L, 3.75, 4.4) + 0.03 * Math.sin(q * 6)), e.passo(T), g.scale.setScalar(Math.max(1e-3, z)), m.scale.setScalar(Math.max(1e-3, z)), b.forEach((F, U) => {
      F.scale.setScalar(Math.max(1e-3, z)), F.rotation.y -= T * (3 - U * 0.7) * (1 + 3 * v);
    }), R.forEach((F, U) => {
      e.congelado ? E[U].lerp(_[U], 1 - Math.exp(-6 * T)) : t.b.osso(F, E[U]), M.poe(U, _[U], E[U], u.set((_[U].x - l.x) * 0.7, 0.35, (_[U].z - l.z) * 0.7), h0(L, 3.62, 3.82) * (1 - P), 0.075, q * 2);
    }), e.u.uSuga.value = L < 4.62 ? 0 : Ie((L - 4.62) / 0.52) ** 1.4, e.u.uTom.value.set("#0b0714"), e.u.uTinge.value = 0.85 * h0(L, 4.5, 4.95), e.u.uBanho.value = 0.9 * h0(L, 4.4, 4.8), e.u.uLume.value.set(A), L > 5.14 && (e.u.uSome.value = 1.02), p.uSome.value = C;
    for (let F = 0; F < 13; F++) {
      let U = F / 13 * j0, I = Ue((L - 4.44 - 0.012 * F) / 0.18) * (1 - C), B = h0(L, 5.02, 5.14), V = 1.72 * (1 - 0.3 * B);
      me(h, F, [i + Math.sin(U) * V, -0.05 - 0.3 * h0(L, 5.4, 5.8), c + Math.cos(U) * V], [ee(-0.34, 0.86, B), U + Math.PI, 0], [I * (0.85 + 0.3 * f0(F)), I * (0.8 + 0.3 * f0(F + 5)), I]);
    }
    if (S -= T, v && L < 5.12 && S < 0) {
      S = 0.015;
      let F = Math.random() * j0, U = 2 + Math.random() * 2;
      d.set(l.x + Math.sin(F) * U, 0.3 + Math.random() * 2, l.z + Math.cos(F) * U), f.copy(l).sub(d).normalize(), s.estilhaca(d, 1, [A, "#ffffff", "#3a2466"], { f: 8, g: 0, dir: f, t: 0.1, d: 0.32, alonga: 3, raio: 0.05 });
    }
  } };
} };
Y5.sincronia = q_;
var w_ = { vulto: aO, tempestade: oO, pantano: rO, falange: nO, lancas: sO, rochedo: iO, floresta: cO, cortes: AO, higanbana: uO, alcateia: hO, expresso: fO, vulcao: gO, relogio: xO, balanca: MO, milharal: LO, era: TO, laboratorio: wO, pararaios: CO, coroacao: zO, vozes: PO, teto: UO, sincronia: kO }, eI = (a46, e) => (t) => {
  let o = t.mata = {}, r = t.lut.rival, n = Y5[a46].so, s = n ? { ...n, marcos: [], anda() {
  } } : w_[a46](t), i = ZO(t, r, { miolo: Gi[r.id], planos: Y5[a46].planos }), c = JO(t, i, r, o);
  return e(c), { ...s, marcos: [...s.marcos, ...c.marcos].sort((l, A) => l[0] - A[0]), anda(l) {
    c.anda(l), s.anda(l);
  } };
};
var ca = (a46 = 0, e = 0, t = 0) => new s0(a46, e, t), cs = ca(0, 1, 0), Ql = Math.PI * 2, _7 = (a46, e = 0, t = 1) => Math.min(t, Math.max(e, a46)), ls = (a46) => (a46 = _7(a46), a46 * a46 * (3 - 2 * a46)), Mr = (a46, e) => a46 + Math.random() * (e - a46), Le0 = ca(0.34, 0.72, 0.6).normalize(), Jf = (a46, e = [0.024, 0.017, 0.048], t = 1) => {
  a46.index && (a46 = a46.toNonIndexed());
  let o = a46.attributes.position, r = new Float32Array(o.count * 3), n = ca(), s = ca(), i = ca();
  for (let c = 0; c < o.count; c += 3) {
    n.fromBufferAttribute(o, c), s.fromBufferAttribute(o, c + 1).sub(n), i.fromBufferAttribute(o, c + 2).sub(n);
    let l = s.cross(i).normalize().dot(Le0), A = (l > 0.6 ? 2.3 : l > 0.15 ? 1.5 : l > -0.4 ? 1 : 0.7) * t * (0.92 + c % 9 * 0.02);
    for (let p = 0; p < 3; p++) r.set(e.map((u) => u * A), (c + p) * 3);
  }
  a46.setAttribute("color", new et(r, 3));
  for (let c of ["uv", "normal"]) a46.deleteAttribute(c);
  return a46;
}, tI = (a46, e) => {
  let t = a46.clone();
  t.computeBoundingBox();
  let o = t.boundingBox.getCenter(ca()), r = t.boundingBox.getSize(ca());
  return t.translate(-o.x, -o.y, -o.z), t.scale(1 + e / Math.max(0.05, r.x / 2), 1 + e / Math.max(0.05, r.y / 2), 1 + e / Math.max(0.05, r.z / 2)), t.translate(o.x, o.y, o.z), t;
}, _e0 = (() => {
  let a46 = (r, n, s, i, c, l) => {
    let A = new Ss(r, n, s);
    return A.translate(i, c, l), A;
  }, e = [-0.09, -0.03, 0.03, 0.09].map((r, n) => a46(0.056, 0.13, 0.1, r, 0.02 - Math.abs(n - 1.4) * 8e-3, 0.1)), t = new Zn(0.12, 0.62, 5, 1);
  t.rotateX(-Math.PI / 2), t.translate(0, 0, -0.36);
  let o = a46(0.05, 0.05, 0.13, 0.1, -0.055, 0.1);
  return Jf(bi([a46(0.24, 0.17, 0.17, 0, 0, 0), ...e, o].map((r) => r.toNonIndexed()).concat(t.toNonIndexed())));
})(), Ee0 = Jf(new vo(1, 1)), Te0 = (() => {
  let a46 = new Ma(1, 0);
  a46.scale(0.1, 0.1, 0.42), a46.translate(0, 0, 0.36);
  let e = new Zn(0.055, 1.5, 5, 1);
  e.rotateX(-Math.PI / 2), e.translate(0, 0, -0.62);
  let t = [1, -1].map((o) => {
    let r = new Zn(0.045, 0.36, 4, 1);
    return r.rotateX(-Math.PI / 2 - 0), r.rotateY(-o * 0.5), r.translate(o * 0.13, 0, 0.02), r;
  });
  return Jf(bi([a46, e, ...t].map((o) => o.index ? o.toNonIndexed() : o)));
})(), L7 = (() => {
  let a46 = new Zn(0.17, 1, 4, 2);
  a46.translate(0, 0.5, 0);
  let e = a46.attributes.position;
  for (let t = 0; t < e.count; t++) {
    let o = e.getY(t);
    e.setX(t, e.getX(t) + 0.13 * o * o);
  }
  return Jf(a46);
})(), qe0 = (() => {
  let a46 = [[0, 0], [0.16, 0.5], [0.1, 1], [-0.2, 1.42], [-0.42, 1.5]], e = [0.15, 0.13, 0.1, 0.06, 3e-3], t = [], o = (r, n) => {
    let s = n / 5 * Ql;
    return [a46[r][0] + Math.cos(s) * e[r], a46[r][1], Math.sin(s) * e[r]];
  };
  for (let r = 0; r < 4; r++) for (let n = 0; n < 5; n++) {
    let s = o(r, n), i = o(r, (n + 1) % 5), c = o(r + 1, n), l = o(r + 1, (n + 1) % 5);
    t.push(...s, ...c, ...i, ...i, ...c, ...l);
  }
  return Jf(new ue().setAttribute("position", new Z0(t, 3)));
})(), aI = (() => {
  let a46 = new on(1, 11), e = a46.attributes.position;
  for (let t = 1; t < e.count; t++) {
    let o = 1 + 0.16 * Math.sin((t - 1) % 11 * 2.3);
    e.setXY(t, e.getX(t) * o, e.getY(t) * o);
  }
  return a46.rotateX(-Math.PI / 2);
})();
function oI({ cena: a46, camera: e, nasce: t, veu: o, luz: r, estilhaca: n, octas: s, pedras: i, clarao: c, anel: l, escurece: A }) {
  let p = new qe(), u = new Re(), d = new Re(), f = ca(), x = ca(), M = ca(), R = new W0(), _ = new qe().makeScale(0, 0, 0), E = (W, $, X = ca()) => (W.osso($, X), X), g = (W) => {
    let $ = W.cor.energia.value, X = "#" + $.getHexString();
    return ["#" + $.clone().multiplyScalar(0.3).getHexString(), X, "#" + $.clone().lerp(R.set("#ffffff"), 0.62).getHexString()];
  }, m = (W) => o({ vertexColors: true, depthWrite: true, ...W }), b = (W, $ = 0.9) => o({ color: W, side: Pt, opacity: $ }), h = (W, $, X = 0.03) => {
    let J = new Te(), n0 = new k0(W, m()), g0 = new k0(W.userData.casca ??= tI(W, X), b($));
    return n0.renderOrder = 5, g0.renderOrder = 4, n0.frustumCulled = g0.frustumCulled = false, J.add(g0, n0), J.userData.op = (a0) => {
      n0.material.opacity = a0, g0.material.opacity = 0.9 * a0;
    }, J;
  }, v = 170, S = (() => {
    let W = new vo(1, 1), $ = W.attributes.position;
    for (let X = 0; X < $.count; X++) {
      let J = $.getX(X), n0 = $.getY(X), g0 = $.getZ(X), a0 = 1 + 0.2 * Math.sin(J * 5.3 + n0 * 4.1) * Math.cos(g0 * 4.7 - J * 3.1) + 0.1 * Math.sin(n0 * 9 + g0 * 5);
      $.setXYZ(X, J * a0, n0 * a0 * 0.82, g0 * a0);
    }
    return Jf(W, [0.012, 9e-3, 0.022], 1);
  })(), L = new xt(S, new it({ vertexColors: true, transparent: true, opacity: 0.6, depthWrite: false, fog: false }), v), T = new xt(S.clone().deleteAttribute("color"), new it({ side: Pt, transparent: true, opacity: 0.3, depthWrite: false, fog: false }), v), q = Array.from({ length: v }, () => ({ p: ca(), v: ca(), eixo: ca(), vida: 0, d: 1, r: 1, a: 0, w: 0, sobe: 0, atrito: 2 })), D = 0;
  for (let W of [L, T]) {
    W.frustumCulled = false, W.userData.proprio = true;
    for (let $ = 0; $ < v; $++) W.setMatrixAt($, _), W.setColorAt($, R.set("#ffffff"));
    a46.add(W);
  }
  L.renderOrder = 3, T.renderOrder = 2;
  function w(W, $, { f: X = 1, r: J = 0.2, d: n0 = 0.7, raio: g0 = 0.12, dir: a0 = null, abre: p0 = 0.7, sobe: Q = 0.5, atrito: r0 = 2.2, cor: o0 = "#8a3cf0" } = {}) {
    for (let c0 = 0; c0 < $; c0++) {
      let l0 = D = (D + 1) % v, y0 = q[l0];
      y0.v.randomDirection().multiplyScalar(a0 ? p0 * 0.5 : p0), a0 && y0.v.add(a0), y0.v.multiplyScalar(X * Mr(0.5, 1.2)), y0.p.randomDirection().multiplyScalar(g0 * Math.random()).add(W), y0.eixo.randomDirection(), y0.a = Math.random() * 6, y0.w = Mr(-2, 2), y0.vida = y0.d = n0 * Mr(0.65, 1.25), y0.r = J * Mr(0.55, 1.35), y0.sobe = Q, y0.atrito = r0, L.setColorAt(l0, R.setScalar(Mr(0.45, 1.15))), T.setColorAt(l0, R.set(o0)), L.instanceColor.needsUpdate = T.instanceColor.needsUpdate = true;
    }
  }
  function C(W) {
    let $ = false;
    q.forEach((X, J) => {
      if (X.vida <= 0) return;
      $ = true, X.vida -= W, X.v.multiplyScalar(Math.exp(-X.atrito * W)), X.v.y += X.sobe * W, X.p.addScaledVector(X.v, W), X.p.y < X.r * 0.4 && (X.p.y = X.r * 0.4), X.a += X.w * W;
      let n0 = 1 - Math.max(0, X.vida / X.d), g0 = X.vida <= 0 ? 0 : X.r * Math.min(1, 0.4 + n0 * 4) * (n0 < 0.4 ? 1 + n0 * 0.5 : 1.2 * Math.sqrt(Math.max(0, 1 - (n0 - 0.4) / 0.6))), a0 = X.v.length(), p0 = 1.25 + Math.min(0.9, a0 * 0.4), Q = 0.86 - 0.25 * n0;
      u.setFromUnitVectors(M.set(1, 0, 0), a0 > 0.05 ? x.copy(X.v).divideScalar(a0) : x.copy(X.eixo)).multiply(d.setFromAxisAngle(M, X.a)), L.setMatrixAt(J, p.compose(X.p, u, f.set(g0 * p0, g0 * Q, g0 * Q))), T.setMatrixAt(J, p.compose(X.p, u, f.set(g0 ? g0 * p0 + 0.02 : 0, g0 ? g0 * Q + 0.012 : 0, g0 ? g0 * Q + 0.012 : 0)));
    }), $ && (L.instanceMatrix.needsUpdate = T.instanceMatrix.needsUpdate = true);
  }
  let z = () => {
    for (let W of q) W.vida = Math.min(W.vida, 1e-3);
    C(0.01);
  }, P = (W, $, X, J) => {
    s(W, $, ["#241a3d", "#3a2466", X[1]], { f: 4.5, t: 0.075, d: 0.55, g: 5, ...J }), n(W, Math.ceil($ * 0.7), [X[1], X[2], "#ffffff"], { f: 6, t: 0.12, d: 0.36, g: 2, alonga: 2, ...J });
  };
  function F(W, $ = 13, X = 5) {
    let J = (y0) => {
      let U0 = new ue();
      if (U0.setAttribute("position", new et(new Float32Array($ * X * 18), 3)), y0) {
        let Y0 = new Float32Array($ * X * 18);
        for (let x0 = 0; x0 < $; x0++) for (let le = 0; le < X; le++) {
          let he = [2.6, 1.7, 0.9, 0.7, 1.3][(le + x0 % 2) % 5] * (0.85 + 0.3 * ((x0 * 7 + le * 3) % 5) / 5);
          for (let ve = 0; ve < 6; ve++) Y0.set([0.024 * he, 0.017 * he, 0.05 * he], (x0 * X + le) * 18 + ve * 3);
        }
        U0.setAttribute("color", new et(Y0, 3));
      }
      return U0;
    }, n0 = J(true), g0 = J(false), a0 = new Te(), p0 = new k0(n0, m()), Q = new k0(g0, b(W, 0.85));
    p0.renderOrder = 5, Q.renderOrder = 4, p0.frustumCulled = Q.frustumCulled = false, p0.userData.proprio = Q.userData.proprio = true, a0.add(Q, p0);
    let r0 = [0, 1].map(() => Array.from({ length: $ + 1 }, () => Array.from({ length: X }, () => ca()))), o0 = ca(), c0 = ca(), l0 = ca();
    return { o: a0, op(y0) {
      p0.material.opacity = y0, Q.material.opacity = 0.85 * y0;
    }, poe(y0, U0, Y0 = 0.022) {
      o0.set(0, 0, 0);
      for (let x0 = 0; x0 <= $; x0++) {
        l0.copy(y0[Math.min($, x0 + 1)]).sub(y0[Math.max(0, x0 - 1)]).normalize(), x0 ? o0.addScaledVector(l0, -o0.dot(l0)).normalize() : o0.crossVectors(l0, Math.abs(l0.y) > 0.9 ? f.set(1, 0, 0) : cs).normalize(), c0.crossVectors(l0, o0);
        let le = U0(x0 / $);
        for (let he = 0; he < X; he++) {
          let ve = (he + x0 % 2 * 0.5) / X * Ql, J0 = Math.cos(ve), Pe = Math.sin(ve);
          for (let [Se, re] of [[0, le], [1, le ? le + Y0 : 0]]) r0[Se][x0][he].copy(y0[x0]).addScaledVector(o0, J0 * re).addScaledVector(c0, Pe * re);
        }
      }
      [n0, g0].forEach((x0, le) => {
        let he = x0.attributes.position, ve = 0, J0 = (Se) => he.setXYZ(ve++, Se.x, Se.y, Se.z), Pe = r0[le];
        for (let Se = 0; Se < $; Se++) for (let re = 0; re < X; re++) {
          let M0 = Pe[Se][re], i0 = Pe[Se][(re + 1) % X], P0 = Pe[Se + 1][re], xe = Pe[Se + 1][(re + 1) % X];
          J0(M0), J0(i0), J0(P0), J0(i0), J0(xe), J0(P0);
        }
        he.needsUpdate = true;
      });
    } };
  }
  let U = (W) => Array.from({ length: W + 1 }, () => ca());
  function I(W, $, X, J = 2.4) {
    let n0 = [], g0 = [], a0 = (y0, U0, Y0, x0, le, he) => {
      let ve = he ? 4 : 7, J0 = 0;
      for (let Pe = 0; Pe < ve; Pe++) {
        let Se = y0 + Math.cos(Y0) * x0 / ve, re = U0 + Math.sin(Y0) * x0 / ve, M0 = le * (1 - (Pe + 1) / ve) + 2e-3, i0 = le * (1 - Pe / ve), P0 = -Math.sin(Y0), xe = Math.cos(Y0);
        for (let [pe, Le] of [[n0, 0], [g0, 0.035]]) pe.push(y0 + P0 * (i0 + Le), 0, U0 + xe * (i0 + Le), y0 - P0 * (i0 + Le), 0, U0 - xe * (i0 + Le), Se + P0 * (M0 + Le * 0.6), 0, re + xe * (M0 + Le * 0.6), Se + P0 * (M0 + Le * 0.6), 0, re + xe * (M0 + Le * 0.6), y0 - P0 * (i0 + Le), 0, U0 - xe * (i0 + Le), Se - P0 * (M0 + Le * 0.6), 0, re - xe * (M0 + Le * 0.6));
        y0 = Se, U0 = re, J0++, Y0 += Mr(-0.5, 0.5), !he && J0 > 1 && Math.random() < 0.55 && a0(y0, U0, Y0 + (Math.random() < 0.5 ? 0.8 : -0.8), x0 * Mr(0.25, 0.42), M0 * 0.8, 1);
      }
    }, p0 = Math.round(5 + $ * 1.6), Q = Math.random() * 6;
    for (let y0 = 0; y0 < p0; y0++) a0(0, 0, Q + (y0 + Mr(-0.25, 0.25)) / p0 * Ql, $ * Mr(0.65, 1.1), 0.055 + $ * 0.022, 0);
    let r0 = (y0) => new ue().setAttribute("position", new Z0(y0, 3)), o0 = new Te(), c0 = new k0(r0(n0), o({ color: "#07060d" })), l0 = new k0(r0(g0), r({ color: X[1] }));
    l0.position.y = 2e-3, c0.position.y = 8e-3, c0.renderOrder = 2, l0.renderOrder = 1, c0.userData.proprio = l0.userData.proprio = true, o0.add(l0, c0), o0.position.set(W.x, 0.032, W.z), t(o0, J, (y0) => {
      let U0 = Math.min(1, y0 * J / 0.12), Y0 = 1 - ls((y0 - 0.62) / 0.38);
      o0.scale.set(U0, 1, U0), c0.material.opacity = 0.95 * Y0, l0.material.opacity = (y0 < 0.06 ? 1 : 0.55 + 0.25 * Math.sin(y0 * J * 11)) * Y0;
    });
  }
  function B(W, $, X, J) {
    let n0 = new xt(L7, m(), W), g0 = new xt(L7.userData.casca ??= tI(L7, 0.05), b($), W), a0 = Array.from({ length: W }, (r0, o0) => J(o0)), p0 = new Ia(), Q = new Te();
    n0.frustumCulled = g0.frustumCulled = false, n0.renderOrder = 5, g0.renderOrder = 4, Q.add(g0, n0), t(Q, X, (r0) => {
      let o0 = r0 * X;
      a0.forEach((c0, l0) => {
        let y0 = (o0 - c0.quando) / 0.09, U0 = y0 <= 0 ? 0 : Math.min(1, y0) * (1 + 0.25 * Math.sin(_7(y0 / 2) * Math.PI)) * (1 - ls((o0 - c0.quando - (c0.fica ?? 0.22)) / 0.2)), Y0 = Math.max(1e-4, U0);
        p.compose(c0.p, u.setFromEuler(p0.set(0, c0.gira, -(c0.tomba || 0), "YXZ")), f.set(c0.h * (0.6 + 0.4 * U0) * (U0 ? 1 : 0) + 1e-4, c0.h * Y0, c0.h * (0.6 + 0.4 * U0) * (U0 ? 1 : 0) + 1e-4)), n0.setMatrixAt(l0, p), g0.setMatrixAt(l0, p);
      }), n0.instanceMatrix.needsUpdate = g0.instanceMatrix.needsUpdate = true;
    });
  }
  let V = (W) => ca(Math.sin(W), 0, Math.cos(W)), G = (W, $) => W.quaternion.setFromUnitVectors(f.set(0, 0, 1), $), H = { punho(W, $, X, J) {
    let n0 = h(_e0, J[1]), g0 = $.clone().addScaledVector(cs, 0.02), a0 = X.clone().addScaledVector($, 0.08);
    G(n0, $), t(n0, 0.24, (p0) => {
      let Q = 1 - (1 - p0) ** 2.4;
      n0.position.copy(a0).addScaledVector(g0, 0.95 * Q), n0.scale.setScalar(1.05 + 0.75 * Q), n0.userData.op(1 - ls((p0 - 0.55) / 0.45));
    }), w(X, 3, { f: 1.4, r: 0.12, d: 0.4, dir: $, cor: J[1] }), n(X, 4, [J[1], J[2]], { f: 5, t: 0.1, d: 0.26, g: 0, dir: $, alonga: 2.2 });
  }, chicote(W, $, X, J, n0) {
    let g0 = n0.membro === "Right" ? -1 : 1, a0 = 2.35, p0 = F(J[1], 15, 5), Q = U(15), r0 = ca(), o0 = false;
    t(p0.o, 0.34, (c0, l0) => {
      let y0 = W.b.raiz.rotation.y;
      W.b.osso(n0.membro + "Hand", r0);
      let U0 = ls(c0 / 0.3), Y0 = 1 - ls((c0 - 0.68) / 0.32);
      for (let x0 = 0; x0 <= 15; x0++) {
        let le = x0 / 15, he = le * 0.34, ve = ls((c0 - he * 0.5) / 0.55), J0 = y0 + g0 * (1.25 - 2.3 * ve + le * 0.35 * (1 - ve)), Pe = a0 * le * U0;
        Q[x0].set(r0.x + Math.sin(J0) * Pe, r0.y - 0.12 * le + 0.16 * Math.sin(le * 7 - c0 * 16) * le * (1 - 0.5 * c0), r0.z + Math.cos(J0) * Pe);
      }
      p0.poe(Q, (x0) => 0.062 * (1 - x0) ** 0.7 * Y0 + (x0 > 0.9 && x0 < 1 ? 0.02 : 0)), p0.op(Math.min(1, Y0 * 1.4)), !o0 && c0 > 0.42 && l0 && (o0 = true, c(Q[15], J[1], 0.7), P(Q[15], 6, J, { f: 5 }));
    });
  }, estouro(W, $, X, J) {
    let n0 = X.clone().addScaledVector($, 0.15), g0 = 15, a0 = new Te(), p0 = ca().crossVectors(cs, $), Q = [];
    for (let r0 = 0; r0 < g0; r0++) {
      let o0 = r0 / g0 * Ql + r0 % 2 * 0.3, c0 = r0 % 3 === 0 ? 0.35 : 0.85 + r0 % 2 * 0.3, l0 = $.clone().addScaledVector(p0, Math.cos(o0) * c0).addScaledVector(cs, Math.sin(o0) * c0).normalize(), y0 = h(L7, J[1], 0.05);
      y0.quaternion.setFromUnitVectors(cs, l0), y0.position.copy(n0).addScaledVector(l0, 0.1), y0.userData.h = Mr(0.8, 1.35) * (r0 % 3 === 0 ? 1.25 : 1), a0.add(y0), Q.push(y0);
    }
    t(a0, 0.3, (r0) => {
      let o0 = 1 - (1 - Math.min(1, r0 / 0.35)) ** 3;
      for (let c0 of Q) c0.scale.set(0.75 * (1 - r0 * 0.7), Math.max(1e-3, c0.userData.h * o0), 0.75 * (1 - r0 * 0.7)), c0.userData.op(1 - ls((r0 - 0.45) / 0.55));
    }), c(n0, J[1], 1.5), c(n0, "#ffffff", 0.6), l(n0, J[1], 0.2, 1.7, 0.34), l(n0, J[2], 0.1, 1.2, 0.26, { fino: true, lados: 8 }), P(n0, 12, J, { dir: $, f: 7 }), w(n0, 10, { f: 3.4, r: 0.26, d: 0.6, dir: $, abre: 1.1, atrito: 3.4, cor: J[1] });
  }, mar\u00E9(W, $, X, J) {
    let n0 = W.b.raiz.rotation.y, g0 = W.p;
    B(13, J[1], 0.55, (a0) => {
      let p0 = a0 / 12, Q = n0 + 1.15 - 2 * p0, r0 = 1.75 + a0 % 2 * 0.25;
      return { p: ca(g0.x + Math.sin(Q) * r0, 0, g0.z + Math.cos(Q) * r0), h: 0.34 + 0.24 * Math.sin(p0 * Math.PI) + a0 % 3 * 0.06, quando: p0 * 0.09, tomba: 0.5, gira: Q - Math.PI / 2, fica: 0.12 };
    }), w(X.clone().setY(0.15), 6, { f: 2, r: 0.2, d: 0.5, raio: 0.5, cor: J[1] });
  }, p\u00E9(W, $, X, J) {
    w(X, 5, { f: 2, r: 0.16, d: 0.45, dir: $, cor: J[1] }), P(X, 5, J, { dir: $ }), l(X, J[1], 0.1, 0.8, 0.26, { fino: true });
  }, garra(W, $, X, J) {
    let n0 = W.rival, g0 = W.distancia(), a0 = (n0 && !n0.fora && g0 < 3.4 ? n0.p.clone() : W.p.clone().addScaledVector($, 1.6)).setY(0), p0 = new Te(), Q = [0, 1, 2, 3, 4].map((r0) => {
      let o0 = h(qe0, J[1], 0.05), c0 = r0 / 5 * Ql + 0.4;
      return o0.rotation.y = -c0, o0.userData.g = c0, p0.add(o0), o0;
    });
    p0.position.copy(a0), t(p0, 0.56, (r0) => {
      let o0 = 1 - (1 - Math.min(1, r0 / 0.3)) ** 3, c0 = ls((r0 - 0.62) / 0.38), l0 = ls((r0 - 0.18) / 0.3);
      for (let y0 of Q) {
        let U0 = 0.95 - 0.35 * l0;
        y0.position.set(Math.cos(y0.userData.g) * U0, -1.6 * (1 - o0) - 0.9 * c0, Math.sin(y0.userData.g) * U0), y0.rotation.z = -0.25 + 0.4 * l0, y0.scale.set(1.15, 1.3, 1.15), y0.userData.op(1 - c0);
      }
    }), I(a0, 1.25, J, 1.3), w(a0.clone().setY(0.2), 9, { f: 2.2, r: 0.26, d: 0.6, dir: cs, raio: 0.6, cor: J[1] }), P(a0.clone().setY(0.3), 9, J, { dir: cs, f: 6 });
  }, lan\u00E7a() {
  }, implode(W, $, X, J) {
    let n0 = X.clone().addScaledVector($, 0.22), g0 = h(Ee0, J[1], 0.06);
    g0.position.copy(n0), t(g0, 0.3, (a0) => {
      g0.scale.setScalar(Math.max(1e-3, a0 < 0.45 ? 0.62 * (1 - 0.75 * ls(a0 / 0.45)) : 0.16 + 0.5 * ls((a0 - 0.45) / 0.2))), g0.rotation.set(a0 * 5, a0 * 8, 0), g0.userData.op(a0 < 0.55 ? 0.92 : 0.92 * (1 - (a0 - 0.55) / 0.45));
    }), l(n0, J[1], 1.3, 0.2, 0.2), l(n0, J[2], 0.2, 1.3, 0.34, { fino: true }), c(n0, J[1], 1.1), w(n0, 8, { f: 2.6, r: 0.18, d: 0.5, atrito: 3.4, cor: J[1] }), P(n0, 8, J, {});
  }, escudo(W, $, X, J) {
    let n0 = X.clone().addScaledVector($, 0.35).setY(Math.max(1, X.y));
    for (let [g0, a0, p0, Q] of [[0.35, 1.2, 0.3, J[1]], [0.2, 0.85, 0.24, J[2]]]) {
      let r0 = new k0(new no(0.78, 1, 4, 1), r({ color: Q }));
      r0.scale.set(0.8, 1.2, 1), r0.rotation.y = Math.atan2($.x, $.z), r0.position.copy(n0), r0.renderOrder = 6, t(r0, p0, (o0) => {
        let c0 = g0 + (a0 - g0) * (1 - (1 - o0) ** 2);
        r0.scale.set(c0 * 0.78, c0 * 1.15, 1), r0.position.copy(n0).addScaledVector($, 0.35 * o0), r0.material.opacity = (1 - o0) ** 1.2;
      });
    }
    c(n0, J[1], 1), P(n0, 10, J, { dir: $, f: 6.5, raio: 0.3 }), w(n0, 5, { f: 2.6, r: 0.2, d: 0.45, dir: $, raio: 0.3, cor: J[1] });
  }, cristal(W, $, X, J) {
    let n0 = ca(), g0 = ca();
    if (!W.b.lanca) return;
    W.b.gume("Right", n0, g0);
    let a0 = g0.clone().sub(n0).normalize(), p0 = g0.clone().addScaledVector(a0, 0.65), Q = new k0(new Ma(1, 0), r({ color: J[1] })), r0 = new k0(Q.geometry, r({ color: "#ffffff" }));
    r0.scale.set(0.4, 0.96, 0.4), Q.add(r0), Q.quaternion.setFromUnitVectors(cs, a0), Q.renderOrder = 6;
    let o0 = n0.clone().lerp(p0, 0.55), c0 = n0.distanceTo(p0) * 0.55;
    t(Q, 0.22, (l0) => {
      Q.position.copy(o0).addScaledVector(a0, 0.3 * l0), Q.scale.set(0.09 * (1 - l0), c0 * (0.8 + 0.3 * l0), 0.09 * (1 - l0)), Q.material.opacity = r0.material.opacity = 1 - l0 * l0;
    }), P(g0, 8, J, { dir: a0, f: 6 }), c(g0, J[1], 0.9);
  }, onda(W, $, X, J) {
    let n0 = W.b.raiz.rotation.y, g0 = W.p.clone(), a0 = 4, p0 = 11;
    B(a0 * p0, J[1], 0.85, (r0) => {
      let o0 = Math.floor(r0 / p0), c0 = r0 % p0 / (p0 - 1) * 2 - 1, l0 = n0 + c0 * (1.05 - o0 * 0.06) + o0 % 2 * 0.08, y0 = 1.9 + o0 * 0.72;
      return { p: ca(g0.x + Math.sin(l0) * y0, 0, g0.z + Math.cos(l0) * y0), h: (1.05 - o0 * 0.13) * (1 - 0.45 * Math.abs(c0)) * Mr(0.8, 1.15), quando: o0 * 0.045 + Math.abs(c0) * 0.03, tomba: 0.62, gira: l0 - Math.PI / 2, fica: 0.16 };
    });
    let Q = g0.clone().addScaledVector($, 1.6);
    l(Q, J[1], 0.6, 3.6, 0.45, { chao: true });
    for (let r0 = 0; r0 < 9; r0++) {
      let o0 = n0 + (r0 / 8 * 2 - 1);
      w(ca(g0.x + Math.sin(o0) * 2, 0.3, g0.z + Math.cos(o0) * 2), 1, { f: 3.6, r: 0.3, d: 0.6, dir: ca(Math.sin(o0), 0.1, Math.cos(o0)), atrito: 3, cor: J[1] });
    }
  }, racha(W, $, X, J) {
    let n0 = W.p.clone().addScaledVector($, 2.15 + W.folga * 0.3).setY(0);
    I(n0, 2.1, J), B(9, J[1], 0.7, (g0) => {
      let a0 = g0 / 9 * Ql, p0 = 0.75 + g0 % 2 * 0.4;
      return { p: ca(n0.x + Math.cos(a0) * p0, 0, n0.z + Math.sin(a0) * p0), h: Mr(0.55, 1), quando: 0.02 + g0 % 2 * 0.04, tomba: 0.5, gira: -a0, fica: 0.2 };
    }), w(n0.clone().setY(0.25), 10, { f: 3, r: 0.32, d: 0.7, raio: 0.6, atrito: 2.8, cor: J[1] }), i(n0.clone().setY(0.2), 9, ["#3a3644", "#23202c", "#565062"], { f: 7, cima: 2.4, t: 0.15, d: 0.8, g: 15, raio: 0.4 }), P(n0.clone().setY(0.3), 9, J, { dir: cs, f: 7 });
  }, queda(W, $, X, J) {
    let n0 = W.p.clone().addScaledVector($, 0.75).setY(0);
    I(n0, 1.6, J, 1.8), B(11, J[1], 0.62, (g0) => {
      let a0 = g0 / 11 * Ql, p0 = 1 + g0 % 2 * 0.3;
      return { p: ca(n0.x + Math.cos(a0) * p0, 0, n0.z + Math.sin(a0) * p0), h: Mr(0.6, 0.95), quando: 0.01 + g0 % 3 * 0.025, tomba: 0.75, gira: -a0, fica: 0.16 };
    }), w(n0.clone().setY(0.25), 10, { f: 2.8, r: 0.28, d: 0.6, raio: 0.5, atrito: 2.8, cor: J[1] });
  } };
  function N(W, $, X) {
    let J = ca(), n0 = V(W.dir), g0 = X.membro;
    g0 === "Ambos" ? (E(W.b, "LeftHand", x), E(W.b, "RightHand", M), J.copy(x).add(M).multiplyScalar(0.5)) : g0 === "Pe" ? E(W.b, (X.lado || "Left") + "ToeBase", J) : g0 === "Haste" || g0 === "Cabo" ? E(W.b, "RightHand", J) : E(W.b, g0 + "Hand", J), H[$]?.(W, n0, J, g(W.b), X);
  }
  function k(W, $, X, J = 0.36, n0 = false) {
    let g0 = F(X[1], 10, 5), a0 = U(10), p0 = [$ + "Shoulder", $ + "Arm", $ + "ForeArm", $ + "Hand"], Q = p0.map(() => ca()), r0 = new rn(Q);
    t(g0.o, J, (o0, c0) => {
      p0.forEach((Y0, x0) => W.osso(Y0, Q[x0])), Q[0].addScaledVector(cs, 0.12), Q[1].addScaledVector(cs, 0.1);
      let l0 = n0 ? 1 - o0 : o0, y0 = ls(l0 * 1.7), U0 = ls((l0 - 0.42) / 0.58);
      for (let Y0 = 0; Y0 <= 10; Y0++) {
        let x0 = Math.min(0.999, U0 + (y0 - U0) * Y0 / 10);
        r0.getPoint(x0, a0[Y0]), a0[Y0].x += Math.sin(x0 * 12 + o0 * 14) * 0.035, a0[Y0].y += Math.cos(x0 * 10 + o0 * 12) * 0.035;
      }
      g0.poe(a0, (Y0) => y0 - U0 < 0.02 ? 0 : 0.115 * Math.sin(Math.PI * _7(Y0 * 0.94 + 0.05)) ** 0.7), g0.op(1 - ls((o0 - 0.8) / 0.2)), c0 && Math.random() < 0.6 && w(a0[8], 1, { f: 0.7, r: 0.1, d: 0.35, cor: X[1] });
    });
  }
  let K = (W, $ = Math.random()) => {
    let X = ca(), J = ca();
    return W.lanca ? (W.haste(X, J), X.lerp(J, $)) : E(W, Math.random() < 0.5 ? "LeftHand" : "RightHand");
  };
  return { nevoa: w, passoNevoa: C, limpaNevoa: z, cristais: P, fissuras: I, espinhosDeSombra: B, tentaculo: F, tonsDe: g, veu: N, veuComeca(W, $) {
    let X = g(W.b);
    if ($.veu === "lan\xE7a") {
      k(W.b, "Left", X, 0.3);
      return;
    }
    let J = $.membro;
    if (J === "Left" || J === "Right" || J === "Ambos") for (let n0 of J === "Ambos" ? ["Left", "Right"] : [J]) w(E(W.b, n0 + "Hand"), 2, { f: 0.5, r: 0.1, d: 0.35, cor: X[1] });
  }, troca(W, $, X, J = false) {
    let n0 = g(W), g0 = E(W, "Spine2"), a0 = V(W.raiz.rotation.y);
    g0.addScaledVector(a0, 0.28), J || (c(g0, n0[1], 0.85), l(g0, n0[1], 0.12, 0.95, 0.34), l(g0, n0[2], 0.08, 0.62, 0.26, { fino: true, lados: 8 }), l(W.raiz.position, n0[1], 0.3, 1.5, 0.36, { chao: true, fino: true }));
    for (let r0 of ["Left", "Right"]) k(W, r0, n0, J ? 0.26 : 0.36, $ === 0);
    let p0 = 0, Q = new Te();
    t(Q, 0.2, (r0, o0) => {
      if (o0) {
        for (; p0 < 9 * r0; ) {
          p0++;
          let c0 = K(W, p0 / 9);
          w(c0, $ ? 2 : 1, { f: 0.9, r: 0.15, d: 0.42, cor: n0[1] }), $ && P(c0, 2, n0, { f: 2.6, t: 0.06 });
        }
        if ($ === 1 && Math.random() < 0.7) {
          let c0 = E(W, "LeftForeArm").addScaledVector(a0, 0.15);
          w(c0.add(ca(Mr(-0.4, 0.4), Mr(-0.5, 0.5), 0)), 1, { f: 0.8, r: 0.17, d: 0.4, cor: n0[1] });
        }
      }
    });
  }, desarma(W) {
    let $ = g(W);
    if (W.lanca) for (let X = 0; X < 9; X++) {
      let J = K(W, X / 8);
      w(J, 1, { f: 0.8, r: 0.2, d: 0.55, cor: $[1] }), X % 2 && P(J, 1, $, { f: 2, t: 0.055 });
    }
    W.armado === 1 && w(E(W, "LeftForeArm"), 6, { f: 0.9, r: 0.24, d: 0.55, raio: 0.4, cor: $[1] });
  }, manto(W, $, X, J) {
    if (W.tManto = (W.tManto ?? 0) - $ * (1 + 7 * J), W.tManto > 0) return;
    W.tManto = 0.16;
    let n0 = V(W.raiz.rotation.y), g0 = Math.random() < 0.35, a0 = E(W, g0 ? Math.random() < 0.5 ? "LeftArm" : "RightArm" : "Hips");
    g0 ? a0.add(ca(0, 0.12, 0)) : a0.add(ca(Mr(-0.45, 0.45), -Mr(0.45, 0.75), Mr(-0.45, 0.45))).addScaledVector(n0, -0.25), w(a0, 1, { f: 0.35, r: 0.075 + 0.06 * J, d: 0.75, dir: n0.negate(), cor: g(W)[1], sobe: 0.7 });
  }, lancaDeSombra(W, $, X, J, n0, g0, a0) {
    let p0 = ["#3b2466", "#a94cff", "#efe2ff"], Q = h(Te0, p0[1], 0.035), r0 = X / J, o0 = ca();
    G(Q, $);
    let c0 = false, l0 = 0;
    return c(W, p0[1], 0.9 * n0), l(W, p0[2], 0.15, 0.9 * n0, 0.24, { fino: true }), t(Q, r0 + 0.12, (U0, Y0) => {
      let x0 = U0 * (r0 + 0.12), le = Math.min(X, x0 * J);
      if (c0) {
        Q.visible = false;
        return;
      }
      if (o0.copy(W).addScaledVector($, le), Q.position.copy(o0), Q.scale.setScalar(n0 * (0.7 + 0.5 * _7(U0 * 6))), Q.rotateZ(Y0 * 16), Q.userData.op(1 - ls((x0 - r0) / 0.12)), !!Y0) {
        le - l0 > 0.28 && (l0 = le, w(o0.clone().addScaledVector($, -0.7 * n0), 1, { f: 0.5, r: 0.13 * n0, d: 0.4, cor: p0[1] }), n(o0, 1, [p0[1], p0[2]], { f: 1.4, g: 0, t: 0.08, d: 0.3 }));
        for (let he = 0; he < 3; he++) if (x.copy(o0).addScaledVector($, -J * Y0 * he / 3 + 0.35 * n0), le < X && a0(x)) {
          c0 = true, c(x, p0[1], 1.4 * n0), P(x, 14, p0, { dir: $, f: 7 }), w(x, 9, { f: 2.6, r: 0.24 * n0, d: 0.6, dir: $, abre: 1.4, atrito: 3, cor: p0[1] }), l(x, p0[1], 0.2, 1.4 * n0, 0.32);
          return;
        }
        le >= X && !c0 && (c0 = true, w(o0, 5, { f: 1, r: 0.16, d: 0.45, cor: p0[1] }));
      }
    });
  }, gavinhas(W, $, X) {
    let J = g(W), n0 = [[1, 0.24, 0.35, 0], [-1, 0.24, 0.35, 1.6], [1, -0.25, 0.95, 3.1], [-1, -0.25, 0.95, 4.7]].map(([o0, c0, l0, y0]) => ({ l: o0, y: c0, h: l0, fase: y0, x: F(J[1], 18, 5), pts: U(18) })), g0 = new Te(), a0 = ca(), p0 = ca(), Q = ca(), r0 = ca();
    for (let o0 of n0) g0.add(o0.x.o);
    t(g0, X + 0.16, (o0, c0) => {
      let l0 = o0 * (X + 0.16), y0 = ls(l0 / 0.15), U0 = ls((l0 - X) / 0.16);
      E(W, "Spine2", a0), Q.copy(V(W.raiz.rotation.y)), r0.crossVectors(cs, Q), E($, "Spine1", p0);
      let Y0 = $.raio || 0.66;
      for (let x0 of n0) {
        for (let le = 0; le <= 18; le++) {
          let he = le / 18 * y0, ve = x0.pts[le];
          if (he < 0.55) {
            let J0 = he / 0.55, Pe = J0 * J0 * (3 - 2 * J0);
            ve.copy(a0).addScaledVector(Q, -0.24 - 0.5 * Math.sin(J0 * Math.PI) * (1 - J0)).addScaledVector(r0, x0.l * (0.16 + 0.95 * Math.sin(J0 * Math.PI) ** 0.8)).addScaledVector(cs, x0.y + 0.35 * Math.sin(J0 * Math.PI) * Math.sign(x0.y)), x.copy(p0).addScaledVector(r0, x0.l * Y0 * 0.7).addScaledVector(cs, 0.55 - x0.h), ve.lerp(x, Pe * Pe);
          } else {
            let J0 = (he - 0.55) / 0.45, Pe = x0.l * (Math.PI / 2 - J0 * 5.2), Se = Y0 * (0.7 - 0.06 * J0);
            ve.copy(p0).addScaledVector(r0, Math.sin(Pe) * Se).addScaledVector(Q, -Math.cos(Pe) * Se).addScaledVector(cs, 0.55 - x0.h - J0 * 0.32);
          }
          ve.x += Math.sin(l0 * 13 + le * 0.7 + x0.fase) * 0.03, ve.y += Math.cos(l0 * 11 + le * 0.6 + x0.fase) * 0.035, U0 && ve.addScaledVector(a0.clone().sub(ve), U0 * 0.8);
        }
        x0.x.poe(x0.pts, (le) => (0.095 - 0.07 * le) * (1 - U0)), x0.x.op(1 - U0);
      }
      c0 && Math.random() < 0.8 && w(p0.clone().add(ca(Mr(-0.4, 0.4), Mr(-0.5, 0.6), Mr(-0.4, 0.4))), 1, { f: 0.7, r: 0.14, d: 0.45, cor: J[1] });
    });
  }, mancha(W, $, X, J) {
    let n0 = g(W), g0 = new Te(), a0 = new k0(aI, o({ color: "#0b0814" })), p0 = new k0(aI, o({ color: n0[1] }));
    p0.scale.setScalar(1.09), a0.position.y = 0.012, a0.renderOrder = 3, p0.renderOrder = 2, g0.add(p0, a0), g0.position.set($.x, 0.03, $.z), g0.rotation.y = Math.random() * Ql, t(g0, J, (Q) => g0.scale.setScalar(Math.max(1e-3, X * Math.sin(Math.min(1, Q * 1.15 + 0.12) * Math.PI) ** 0.6))), w($.clone().setY(0.15), 2, { f: 0.7, r: 0.2, d: 0.6, raio: X * 0.6, cor: n0[1] });
  }, juntaSombra(W, $) {
    let X = g(W), J = W.raiz.position, n0 = new Te(), g0 = 0;
    l(J, X[1], 2.6, 0.4, $, { chao: true });
    for (let a0 of ["Left", "Right"]) k(W, a0, X, $ + 0.08);
    t(n0, $, (a0, p0) => {
      if (p0) for (; g0 < 26 * a0; ) {
        g0++;
        let Q = g0 * 0.9, r0 = 1.5 * (1 - a0) + 0.45;
        w(ca(J.x + Math.cos(Q) * r0, 0.1 + a0 * 1.4, J.z + Math.sin(Q) * r0), 1, { f: 1.8, r: 0.2, d: 0.42, dir: ca(-Math.sin(Q), 0.7, Math.cos(Q)), abre: 0.2, cor: X[1] }), g0 % 3 === 0 && P(ca(J.x + Math.cos(Q) * r0, 0.2, J.z + Math.sin(Q) * r0), 1, X, { f: 2, dir: cs, g: -2 });
      }
    });
  }, desfaz(W) {
    let $ = g(W);
    for (let [X, J] of [["Head", 3], ["Spine2", 5], ["Hips", 4], ["LeftArm", 2], ["RightArm", 2], ["LeftLeg", 3], ["RightLeg", 3]]) w(E(W, X), J, { f: 1.2, r: 0.27, d: 0.55, raio: 0.22, cor: $[1] });
    l(W.raiz.position, $[1], 0.3, 1.5, 0.34, { chao: true }), P(E(W, "Spine2"), 7, $, { f: 4 });
  }, refazSombra(W) {
    let $ = g(W), X = E(W, "Spine2");
    for (let J of ["Head", "Spine2", "Hips", "LeftLeg", "RightLeg"]) w(E(W, J), 2, { f: 1.6, r: 0.22, d: 0.4, raio: 0.2, cor: $[1] });
    l(X, $[1], 1.2, 0.3, 0.24, { fino: true });
  }, abismo(W, $, X) {
    let J = ["#3b2466", "#a94cff", "#efe2ff"], n0 = Math.atan2($.x, $.z);
    A(0.5, 0.26), I(W, X * 1.1, J, 3.4), I(W, X * 0.7, J, 3), c(W.clone().setY(0.5), J[1], 3.2), c(W.clone().setY(0.5), "#ffffff", 1.4);
    for (let [g0, a0, p0] of [[X, 0.42, false], [X * 1.4, 0.6, true], [X * 0.6, 0.3, false]]) l(W, J[1], 0.4, g0, a0, { chao: true, fino: p0 });
    B(34, J[1], 1.25, (g0) => {
      let a0 = g0 < 14 ? 0 : 1, p0 = a0 ? 20 : 14, Q = n0 + (g0 - (a0 ? 14 : 0)) / p0 * Ql, r0 = X * (a0 ? 0.82 : 0.4) * Mr(0.9, 1.1);
      return { p: ca(W.x + Math.sin(Q) * r0, 0, W.z + Math.cos(Q) * r0), h: (a0 ? 1.15 : 1.9) * Mr(0.8, 1.2), quando: a0 * 0.07 + Math.random() * 0.03, tomba: a0 ? 0.55 : 0.28, gira: Q - Math.PI / 2, fica: 0.42 };
    });
    for (let g0 = 0; g0 < 20; g0++) {
      let a0 = Math.random() * Ql, p0 = Math.random() * X * 0.8;
      w(ca(W.x + Math.cos(a0) * p0, 0.2, W.z + Math.sin(a0) * p0), 1, { f: 3.6, r: 0.42, d: 1, dir: ca(Math.cos(a0) * 0.5, 1, Math.sin(a0) * 0.5), atrito: 2, cor: J[1] });
    }
    P(W.clone().setY(0.4), 30, J, { f: 9, dir: cs, firme: 0.4, d: 0.8 }), i(W.clone().setY(0.2), 20, ["#3a3644", "#23202c", "#565062"], { f: 9, cima: 2.6, t: 0.2, d: 1, g: 15, raio: 0.7 });
  } };
}
