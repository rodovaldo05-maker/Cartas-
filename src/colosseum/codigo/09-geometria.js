var e7 = class extends ue {
  constructor(e = []) {
    super();
    let t = [], o = [], n = new Z9().setFromPoints(e).faces;
    for (let s = 0; s < n.length; s++) {
      let i = n[s], c = i.edge;
      do {
        let l = c.head().point;
        t.push(l.x, l.y, l.z), o.push(i.normal.x, i.normal.y, i.normal.z), c = c.next;
      } while (c !== i.edge);
    }
    this.setAttribute("position", new Z0(t, 3)), this.setAttribute("normal", new Z0(o, 3));
  }
};
var d0 = (a46 = 0, e = 0, t = 0) => new s0(a46, e, t), j0 = Math.PI * 2, VL = Math.PI / 180, R20 = d0(0, 1, 0), Ie = (a46, e = 0, t = 1) => Math.min(t, Math.max(e, a46)), Ge = (a46) => (a46 = Ie(a46), a46 * a46 * (3 - 2 * a46)), ee = (a46, e, t) => a46 + (e - a46) * t, h0 = (a46, e, t) => Ge((a46 - e) / (t - e)), Ue = (a46, e = 1.7) => a46 <= 0 ? 0 : (a46 = Ie(a46), 1 + (e + 1) * (a46 - 1) ** 3 + e * (a46 - 1) ** 2), f0 = (a46) => {
  let e = Math.sin(a46 * 127.1 + 11.7) * 43758.5453;
  return e - Math.floor(e);
}, Pp = new W0(), o00 = new Ia(), t7 = new qe(), S20 = new Re();
function Y(a46, e, { em: t, gira: o, escala: r, matriz: n, aceso: s = 0, tom: i = 0.14, idade: c = -1, eixo: l = null, s: A = 1 } = {}) {
  let p = a46.index ? a46.toNonIndexed() : a46.clone();
  r && p.scale(...Array.isArray(r) ? r : [r, r, r]), o && p.applyMatrix4(t7.makeRotationFromEuler(o00.set(o[0] * VL, o[1] * VL, o[2] * VL, "YXZ"))), t && p.translate(...t), n && p.applyMatrix4(n);
  let u = p.attributes.position, d = u.count, f = new Float32Array(d * 3), x = new Float32Array(d * 3), M = new Float32Array(d).fill(s), R = p.attributes.idade?.array ?? new Float32Array(d).fill(c), _ = p.attributes.eixo?.array ?? new Float32Array(d * 3), E = d0(), g = d0(), m = d0(), b = d0(), h = d0();
  if (l && !p.attributes.eixo) for (let S = 0; S < d; S++) _.set(l, S * 3);
  for (let S = 0, L = 0; S < d; S += 3, L++) {
    if (E.fromBufferAttribute(u, S), g.fromBufferAttribute(u, S + 1), m.fromBufferAttribute(u, S + 2), b.copy(E).add(g).add(m).divideScalar(3), h.copy(g).sub(E).cross(m.sub(E)).normalize(), Pp.set("#fff"), typeof e == "function") {
      let T = e(b, h, L, Pp);
      T && Pp.set(T);
    } else Pp.set(e);
    Pp.multiplyScalar(1 + (f0(L * 1.7 + A * 13) - 0.5) * 2 * i);
    for (let T = S; T < S + 3; T++) f.set([h.x, h.y, h.z], T * 3), x.set([Pp.r, Pp.g, Pp.b], T * 3);
  }
  let v = new ue();
  for (let [S, L, T] of [["position", u.array, 3], ["normal", f, 3], ["color", x, 3], ["aceso", M, 1], ["idade", R, 1], ["eixo", _, 3]]) v.setAttribute(S, new et(new Float32Array(L), T));
  return v;
}
function N0(...a46) {
  a46 = a46.flat(9);
  let e = new ue();
  for (let [i, c] of [["position", 3], ["normal", 3], ["color", 3], ["aceso", 1], ["idade", 1], ["eixo", 3]]) {
    let l = new Float32Array(a46.reduce((p, u) => p + u.attributes[i].array.length, 0)), A = 0;
    for (let p of a46) l.set(p.attributes[i].array, A), A += p.attributes[i].array.length;
    e.setAttribute(i, new et(l, c));
  }
  a46.forEach((i) => i.dispose());
  let t = e.attributes.position.array, o = e.attributes.normal.array, r = /* @__PURE__ */ new Map(), n = new Float32Array(t.length), s = (i) => Math.round(t[i] * 400) + "," + Math.round(t[i + 1] * 400) + "," + Math.round(t[i + 2] * 400);
  for (let i = 0; i < t.length; i += 3) {
    let c = s(i), l = r.get(c);
    l ? (l[0] += o[i], l[1] += o[i + 1], l[2] += o[i + 2]) : r.set(c, [o[i], o[i + 1], o[i + 2]]);
  }
  for (let i = 0; i < t.length; i += 3) {
    let c = r.get(s(i)), l = Math.hypot(...c) || 1;
    n[i] = c[0] / l, n[i + 1] = c[1] / l, n[i + 2] = c[2] / l;
  }
  return e.setAttribute("suave", new et(n, 3)), e;
}
var we = (a46) => new e7(a46.map((e) => e.isVector3 ? e : d0(...e)));
function ht(a46, e = 1, t = [1, 1, 1], o = 16) {
  let r = [];
  for (let n = 0; n < o; n++) {
    let s = 1 - (n + 0.5) / o * 2, i = n * 2.39996 + e, c = Math.sqrt(1 - s * s), l = a46 * (0.78 + 0.34 * f0(n + e * 31));
    r.push([Math.cos(i) * c * l * t[0], s * l * t[1], Math.sin(i) * c * l * t[2]]);
  }
  return we(r);
}
function Fe(a46, e, t, o = 0.08, r = 1, n = 0) {
  let s = [], i = r * 31, c = () => (f0(i++) - 0.5) * 2 * n;
  a46 /= 2, e /= 2, t /= 2;
  for (let l of [-1, 1]) for (let A of [-1, 1]) for (let p of [-1, 1]) {
    let u = c(), d = c(), f = c();
    s.push([l * a46 + u, A * (e - o) + d, p * (t - o) + f], [l * (a46 - o) + u, A * e + d, p * (t - o) + f], [l * (a46 - o) + u, A * (e - o) + d, p * t + f]);
  }
  return we(s);
}
function ot(a46, e, { N: t = 10, lados: o = 6, gomo: r = 0.08, de: n = 0, ate: s = 1, achata: i = 1, torce: c = 0 } = {}) {
  let l = new rn(a46.map((R) => R.isVector3 ? R : d0(...R))), A = [], p = d0(), u = [], d = [], f = [];
  for (let R = 0; R <= t; R++) {
    let _ = R / t, E = l.getPoint(_), g = l.getTangent(_).normalize();
    R || p.copy(Math.abs(g.x) < 0.9 ? d0(1, 0, 0) : d0(0, 0, 1)), p.addScaledVector(g, -p.dot(g)).normalize();
    let m = g.clone().cross(p), b = Math.max(2e-3, e(_)) * (1 + (R % 2 ? r : -r));
    A.push({ p: E, t: ee(n, s, _), v: Array.from({ length: o }, (h, v) => {
      let S = (v + 0.5 * (R % 2)) / o * j0 + c * _;
      return E.clone().addScaledVector(p, Math.cos(S) * b).addScaledVector(m, Math.sin(S) * b * i);
    }) });
  }
  let x = (...R) => {
    for (let [_, E] of R) {
      let g = A[_].v[(E + o) % o], m = A[_].p;
      u.push(g.x, g.y, g.z), d.push(A[_].t), f.push(m.x, m.y, m.z);
    }
  };
  for (let R = 0; R < t; R++) for (let _ = 0; _ < o; _++) x([R, _], [R, _ + 1], [R + 1, _]), x([R, _ + 1], [R + 1, _ + 1], [R + 1, _]);
  for (let R = 1; R < o - 1; R++) x([0, 0], [0, R + 1], [0, R]), x([t, 0], [t, R], [t, R + 1]);
  let M = new ue();
  return M.setAttribute("position", new Z0(u, 3)), M.setAttribute("idade", new Z0(d, 1)), M.setAttribute("eixo", new Z0(f, 3)), M.userData.curva = l, M;
}
function ao(a46, e = 0.1, t = 0.03) {
  let o = new xn(a46.map((n) => new Ve(...n)));
  return new P2(o, { depth: Math.max(1e-3, e - t * 2), bevelEnabled: t > 0, bevelThickness: t, bevelSize: t, bevelOffset: -t, bevelSegments: 1, steps: 1 }).translate(0, 0, -e / 2 + t);
}
function Fo(a46, e = 11, t = 1, o = 0.24) {
  let r = new xn(), n = e * 5, s = (i) => {
    let c = i / n * j0, l = a46 * (1 + o * Math.sin(c * e / 2 + t) * (0.5 + f0((i / 5 | 0) + t * 7)) + o * 0.6 * Math.sin(c * 3 + t * 2));
    return [Math.sin(c) * l, Math.cos(c) * l];
  };
  for (let i = 0; i < n; i++) r[i ? "lineTo" : "moveTo"](...s(i));
  return new Sc(r).rotateX(-Math.PI / 2);
}
function Fp(a46, e, t, o = 0.2, r = 16) {
  let n = Array.from({ length: r + 1 }, (i, c) => {
    let l = c / r, A = ee(e, t, l) * (0.8 + 0.4 * f0(c * 3 + 1)), p = Math.sin(l * 8) * o * Math.sin(l * Math.PI);
    return [l * a46, p + A, p - A];
  }), s = [];
  for (let i = 0; i < r; i++) {
    let [c, l, A] = n[i], [p, u, d] = n[i + 1];
    s.push(l, 0, c, A, 0, c, u, 0, p, A, 0, c, d, 0, p, u, 0, p);
  }
  return new ue().setAttribute("position", new Z0(s, 3));
}
var a7 = new cr(new Uint8Array([78, 136, 210, 255]), 4, 1, x1);
a7.minFilter = a7.magFilter = fo;
a7.needsUpdate = true;
var ga = (a46, { topo: e = 4 } = {}) => ({ uSome: { value: 0 }, uLume: { value: new W0(a46) }, uBanho: { value: 0.5 }, uCresce: { value: 99 }, uEscuro: { value: 1 }, uTopo: { value: e }, uTom: { value: new W0("#000") }, uTinge: { value: 0 }, uGrao: { value: 7 } }), B1 = "uniform float uSome,uBanho,uCresce,uEscuro,uTopo,uTinge,uGrao;uniform vec3 uLume,uTom;varying vec3 vPd;varying float vAltP;", If = "float rGrao=fract(sin(dot(floor(vPd*uGrao+.013),vec3(12.9898,78.233,37.719)))*43758.5453),rCorte=rGrao*.6+clamp(vAltP,0.,1.)*.4;if(uSome>0.&&rCorte<uSome*1.02)discard;float rFio=uSome>0.?1.-smoothstep(0.,.09,rCorte-uSome*1.02):0.;", Bf = `
vPd=position;{vec4 mu=vec4(transformed,1.);
#ifdef USE_INSTANCING
mu=instanceMatrix*mu;vPd+=instanceMatrix[3].xyz;
#endif
vAltP=(modelMatrix*mu).y/uTopo;}`, CF = "float viva=idade<0.?1.:smoothstep(idade,idade+.16,uCresce);transformed=mix(eixo,transformed,viva);";
function Zo(a46, { cresce: e = false, dupla: t = false } = {}) {
  let o = new Er({ vertexColors: true, gradientMap: a7, side: t ? Tt : Gr });
  return o.onBeforeCompile = (r) => {
    Object.assign(r.uniforms, a46), r.vertexShader = r.vertexShader.replace("#include <common>", `#include <common>
${B1}attribute float aceso;varying float vAceso;${e ? "attribute float idade;attribute vec3 eixo;" : ""}`).replace("#include <begin_vertex>", `#include <begin_vertex>
vAceso=aceso;${e ? CF : ""}`).replace("#include <project_vertex>", "#include <project_vertex>" + Bf), r.fragmentShader = r.fragmentShader.replace("#include <common>", `#include <common>
${B1}varying float vAceso;`).replace("#include <opaque_fragment>", `${If}vec3 nW=inverseTransformDirection(normal,viewMatrix);float bd=1.-abs(dot(normalize(vViewPosition),normal));
      outgoingLight*=mix(vec3(.46,.47,.58),vec3(1.42,1.38,1.28),smoothstep(-.95,1.,nW.y*.74+normal.z*.36))*uEscuro;outgoingLight+=uLume*uBanho*(.55*smoothstep(.5,.95,bd)+.42*smoothstep(.05,-.9,nW.y));
      outgoingLight=mix(outgoingLight,uTom,uTinge);outgoingLight=mix(outgoingLight,diffuseColor.rgb,vAceso);outgoingLight=mix(outgoingLight,uLume*1.35+.12,rFio);
#include <opaque_fragment>`);
  }, o.customProgramCacheKey = () => "cel" + e, o;
}
function zr(a46, e = 0.025, { cresce: t = false, cor: o = "#0b0912" } = {}) {
  let r = new it({ color: o, side: Pt, fog: false }), n = e.toFixed(4);
  return r.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, a46), s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>
${B1}attribute vec3 suave;${t ? "attribute float idade;attribute vec3 eixo;" : ""}`).replace("#include <begin_vertex>", `#include <begin_vertex>
${t ? CF + `transformed+=suave*${n}*step(.02,viva);` : `transformed+=suave*${n};`}`).replace("#include <project_vertex>", "#include <project_vertex>" + Bf), s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
` + B1).replace("#include <opaque_fragment>", If.replaceAll("uSome*1.02", "min(1.02,uSome*1.8)") + `outgoingLight=mix(outgoingLight,uLume,rFio);
#include <opaque_fragment>`);
  }, r.customProgramCacheKey = () => "contorno" + t + n, r;
}
var r00 = new qe(), wF = /* @__PURE__ */ new WeakMap(), o7 = (a46) => {
  for (; a46 && !a46.userData.slot; ) a46 = a46.parent;
  return a46?.userData.slot;
};
function n00(a46, e, t) {
  let o = a46.geometry, r = wF.get(o);
  if (r || wF.set(o, r = {}), r[e] !== void 0) return r[e];
  let n = o.attributes.skinIndex, s = o.attributes.skinWeight, i = o.index, c = a46.skeleton.bones.map((f) => t.test(f.name.replace(/^mixamorig:?/, ""))), l = (f) => {
    if (o.userData.dono) return c[o.userData.dono[f]];
    let x = 0, M = -1;
    for (let R = 0; R < 4; R++) {
      let _ = s.getComponent(f, R);
      _ > M && (M = _, x = n.getComponent(f, R));
    }
    return c[x];
  }, A = [], p = i ? i.count : n.count, u = (f) => i ? i.getX(f) : f;
  for (let f = 0; f < p; f += 3) {
    let x = u(f), M = u(f + 1), R = u(f + 2);
    l(x) && l(M) && l(R) && A.push(x, M, R);
  }
  if (!A.length) return r[e] = null;
  let d = new ue();
  for (let f in o.attributes) d.setAttribute(f, o.attributes[f]);
  return d.setIndex(A), r[e] = d;
}
var UL = "{vec3 nW=inverseTransformDirection(normal,viewMatrix);float bd=1.-abs(dot(normalize(vViewPosition),normal));outgoingLight=mix(outgoingLight*uEscuro,uTom,uTinge)+uLume*uBanho*(.75*smoothstep(.52,.95,bd)+.3*smoothstep(.1,-.9,nW.y));}";
function s00(a46, e, { ossos: t = null, slots: o = null, parado: r = false, traco: n = true, ordem: s = 0, n: i = 0, sombra: c = true } = {}) {
  let l = new Te(), A = new qe(), p = [], u = /* @__PURE__ */ new Map();
  l.matrixAutoUpdate = false, r && a46.raiz.updateMatrixWorld(true);
  let d = (M) => {
    let R = u.get(M);
    return R || (M.update(), R = new tc(M.bones, M.boneInverses), R.boneMatrices.set(M.boneMatrices.subarray(0, R.boneMatrices.length)), R.update = () => {
    }, u.set(M, R)), R;
  }, f = (M) => r ? d(M) : M, x = (M, R, _, E) => {
    let g = new tn(M, R);
    return g.bindMode = "detached", g.bind(f(_.skeleton), _.bindMatrix), g.matrixAutoUpdate = false, g.matrix.copy(_.bindMatrix), g.frustumCulled = false, g.renderOrder = E, i && (g.isInstancedMesh = true, g.count = i, g.instanceMatrix = new Lo(new Float32Array(i * 16), 16), g.instanceColor = g.morphTexture = null, g.userData.inv = _.bindMatrix.clone().invert(), g.dispose = () => g.dispatchEvent({ type: "dispose" })), l.add(g), p.push(g), g;
  };
  return a46.corpo.traverse((M) => {
    if (!M.isSkinnedMesh || M.parent.isMesh) return;
    for (let h = M; h && h !== a46.corpo; h = h.parent) if (!h.visible) return;
    let R = o7(M);
    if (o && !o.test(R) || R === "tracos" && !n) return;
    let _ = t ? n00(M, t.source, t) : M.geometry;
    if (!_) return;
    let E = M.material, g = E.clone(), m = E.isMeshBasicMaterial;
    g.color.copy(E.color), g.onBeforeCompile = (h, v) => {
      E.onBeforeCompile(h, v), Object.assign(h.uniforms, e), h.vertexShader = h.vertexShader.replace("#include <common>", `#include <common>
` + B1).replace("#include <project_vertex>", "#include <project_vertex>" + Bf), h.fragmentShader = h.fragmentShader.replace("#include <common>", `#include <common>
` + B1).replace("#include <opaque_fragment>", If + (m ? "outgoingLight=mix(outgoingLight,uTom,uTinge);" : UL) + `outgoingLight=mix(outgoingLight,uLume*1.35+.12,rFio);
#include <opaque_fragment>`);
    }, g.customProgramCacheKey = () => E.customProgramCacheKey() + "|replica";
    let b = x(_, g, M, s);
    if (b.castShadow = !m && c, !m && n && _.attributes.suave && !_.attributes.chama) {
      let h = new it({ color: "#0b0912", side: Pt, fog: false });
      h.onBeforeCompile = (v) => {
        Object.assign(v.uniforms, e), v.vertexShader = v.vertexShader.replace("#include <common>", `#include <common>
${B1}attribute vec3 suave;`).replace("#include <begin_vertex>", `#include <begin_vertex>
transformed+=suave*.0095;`).replace("#include <project_vertex>", "#include <project_vertex>" + Bf), v.fragmentShader = v.fragmentShader.replace("#include <common>", `#include <common>
` + B1).replace("#include <opaque_fragment>", If + `outgoingLight=mix(outgoingLight,uTom,uTinge);
#include <opaque_fragment>`);
      }, h.customProgramCacheKey = () => "replica-traco", x(_, h, M, s);
    }
  }), { raiz: l, M: A, malhas: p, congela() {
    a46.raiz.updateMatrixWorld(true);
    for (let M of p) M.skeleton = d(M.skeleton);
  }, poe(M) {
    A.copy(M), l.matrix.copy(M), l.matrixWorldNeedsUpdate = true;
  }, poeN(M, R) {
    for (let _ of p) r00.copy(_.userData.inv).multiply(R).multiply(_.matrix).toArray(_.instanceMatrix.array, M * 16), _.instanceMatrix.needsUpdate = true;
  }, solta() {
    for (let M of u.values()) M.dispose();
  } };
}
var Xl = (a46, e, t, o = 0, r = new qe()) => r.makeTranslation(-a46.x, -a46.y, -a46.z).premultiply(t7.makeScale(t, t, t)).premultiply(t7.makeRotationY(o)).premultiply(t7.makeTranslation(e.x, e.y, e.z));
function HL({ cena: a46, vivos: e, fx: t, ceu: o }) {
  return function(n, s, i) {
    let c = n.b, l = new Te(), A = new Te(), p = d0(Math.sin(n.dir), 0, Math.cos(n.dir)), u = (s.casa || n.p).clone().setY(0), d = c.visual.energia, f = ga(d);
    A.position.copy(u), A.rotation.y = n.dir, l.add(A), A.updateMatrixWorld(true);
    let x = [], M = { T: It, fx: t, lut: n, b: c, A: s, raiz: l, base: A, fogo: n.nat.calor || n.nat.brasaLatente ? Xs(d).q : (S) => S, cam: t.camera, dir: p, lado: d0(p.z, 0, -p.x), p0: u, lume: d, u: f, estado: ga, cor: c.visual, malha(S, { larg: L = 0.025, cresce: T = false, dupla: q = false, u: D = f, onde: w = A, n: C = 0, sombra: z = true } = {}) {
      let P = C ? new xt(S, Zo(D, { cresce: T, dupla: q }), C) : new k0(S, Zo(D, { cresce: T, dupla: q }));
      if (P.userData.proprio = true, P.castShadow = z, P.frustumCulled = false, L) {
        let F = C ? new xt(S, zr(D, L, { cresce: T }), C) : new k0(S, zr(D, L, { cresce: T }));
        C && (F.instanceMatrix = P.instanceMatrix), F.frustumCulled = false, P.add(F);
      }
      return w.add(P), P;
    }, veu(S, L, { soma: T = true, op: q = 1, onde: D = A, ordem: w = 4, ...C } = {}) {
      let z = new k0(S, new it({ color: L, transparent: true, opacity: q, depthWrite: false, side: Tt, forceSinglePass: true, fog: false, blending: T ? Wr : es, ...C }));
      return z.userData.proprio = true, z.frustumCulled = false, z.renderOrder = w, D.add(z), z;
    }, veus(S, L, T, { soma: q = true, op: D = 1, onde: w = A, ordem: C = 4 } = {}) {
      let z = new xt(S, new it({ color: L, transparent: true, opacity: D, depthWrite: false, side: Tt, forceSinglePass: true, fog: false, blending: q ? Wr : es }), T);
      return z.instanceMatrix.array.fill(0), z.userData.proprio = true, z.frustumCulled = false, z.renderOrder = C, w.add(z), z;
    }, replica(S) {
      let L = s00(c, S?.u || f, S);
      return (S?.onde || l).add(L.raiz), x.push(() => L.solta()), L;
    }, mundo: (S, L, T, q = d0()) => q.set(S, L, T).applyMatrix4(A.matrixWorld), osso: (S, L = d0()) => c.osso(S, L), limpa: (S) => x.push(S), som: (S) => t.som?.(S), treme: (S) => t.treme?.(S), alvo(S = d0()) {
      let L = n.rival;
      return L && !L.morto && L.b.raiz.visible && L.p.distanceTo(u) < 13 && !s.sozinho ? S.copy(L.p).setY(0) : S.copy(u).addScaledVector(p, 4);
    } };
    M.meta = M.alvo(d0()), M.rx = M.meta.clone().sub(u).dot(M.lado), M.rz = M.meta.clone().sub(u).dot(p), t.tinge(n);
    let R = i(M), _ = [...R.marcos || []], E = 0, g = 0, m = 0, b = 0, h = 1, v = { o: l, t: 0, dur: 60, fim: () => x.splice(0).forEach((S) => S()) };
    return v.solta = v.fim, v.anda = (S, L) => {
      if (!L) {
        E && o(R.clima, E);
        return;
      }
      g += L;
      let T = s.hora?.(), q = !b && (s.hora ? T !== null : n.golpe?.aura);
      if (q ? m = s.hora ? T : c.tAcao : b || (b = 1e-6, h = s.hora ? 1 : 2.1), q && m > s.solta && (b = 1e-6), b && (b += L * h / (R.resto || 0.75)), b >= 1) {
        v.dur = 0;
        return;
      }
      for (t.tinge(n), l.visible = true; !b && _.length && m >= _[0][0]; ) _.shift()[1]();
      E = R.clima ? Ie(h0(m, ...R.quando || [s.cresce, s.abre]) * (1 - b)) : 0, E && o(R.clima, E), R.anda({ t: m, dt: L, relogio: g, vivo: !b, fim: b, cortada: h > 1 });
    }, l.visible = false, a46.add(l), e.push(v), v;
  };
}
var Wd = new aa(), me = (a46, e, t, o, r, n) => {
  Wd.position.set(...t.isVector3 ? [t.x, t.y, t.z] : t), n ? Wd.quaternion.copy(n) : Wd.rotation.set(...o || [0, 0, 0], "YXZ"), Array.isArray(r) ? Wd.scale.set(...r.map((s) => Math.abs(s) < 1e-4 ? 1e-4 : s)) : Wd.scale.setScalar(Math.max(1e-4, r ?? 1)), Wd.updateMatrix(), a46.setMatrixAt(e, Wd.matrix), a46.instanceMatrix.needsUpdate = true;
};
var Op = d0(0, 1, 0), Ip = "#8fe0ff", Nd = ["#eafaff", "#aee4f7", "#6fbfe4", "#3b7fb0"], lA = (a46, e) => e.y > 0.55 ? "#a8dcff" : e.y > 0 ? ["#79c2f8", "#62b2f2", "#92d2fd"][Math.floor(f0(a46.x * 7 + a46.y * 5 + a46.z * 3) * 3)] : ["#4a93de", "#3a7dcc"][Math.floor(f0(a46.y * 9 + a46.x) * 2)], i00 = {}, kd = (a46, e) => i00[a46] ??= e(), jd = (a46, e, t = 1) => {
  let o = [];
  for (let r = 0; r < 6; r++) {
    let n = (r + 0.3 * f0(t + r)) / 6 * j0, s = a46 * (0.82 + 0.3 * f0(t * 3 + r));
    o.push([Math.cos(n) * s * 0.72, -0.04, Math.sin(n) * s * 0.72], [Math.cos(n) * s, e * (0.42 + 0.2 * f0(t * 5 + r)), Math.sin(n) * s]);
  }
  return o.push([a46 * (f0(t * 7) - 0.5) * 0.9, e, a46 * (f0(t * 11) - 0.5) * 0.9]), we(o);
}, DF = (a46, e, t, o = 1, r = 6) => {
  let n = [[0, 0, -e], [0, 0, t]];
  for (let s = 0; s < r; s++) {
    let i = (s + 0.35 * f0(o + s)) / r * j0, c = a46 * (0.8 + 0.4 * f0(o * 3 + s));
    n.push([Math.cos(i) * c, Math.sin(i) * c, (f0(o * 5 + s) - 0.5) * a46 * 2.2]);
  }
  return we(n);
}, zF = () => kd("lanca", () => {
  let a46 = [Y(DF(0.15, 0.85, 1.05, 2, 7), lA)];
  for (let e = 0; e < 5; e++) {
    let t = e / 5 * j0 + 0.4;
    a46.push(Y(DF(0.055, 0.42, 0.2, e + 4, 5), lA, { gira: [Math.sin(t) * 24, -Math.cos(t) * 24, 0], em: [Math.cos(t) * 0.15, Math.sin(t) * 0.15, -0.28] }));
  }
  return N0(a46);
}), PF = () => kd("trilha", () => {
  let a46 = [], t = (r, n) => [n * (0.36 + 0.46 * f0(r * 3 + (n > 0 ? 1 : 2))) * (r ? r < 17 ? 1 : 0.3 : 0.5), (r + (r && r < 17 ? 0.7 * (f0(r * 11 + n) - 0.5) : 0)) / 17 * 8], o = 0;
  for (let r = 0; r < 17; r++) {
    let [n, s, i, c] = [t(r, -1), t(r, 1), t(r + 1, 1), t(r + 1, -1)], l = (f0(r * 5) - 0.5) * 0.55, A = (r + 0.3 + 0.4 * f0(r * 13)) / 17 * 8, p = r / 17 * 0.84, u = (f) => Y(we(f.flatMap(([x, M]) => [[x, 0, M], [x * 0.96, 0.03 + 0.025 * f0(o++), M]])), (x, M) => M.y > 0.5 ? ["#8accfb", "#77bff6", "#64b1ef", "#9ad6ff"][o % 4] : "#4a93de", { idade: p, eixo: [l, 0, A] }), d = [l, A];
    a46.push(u([n, s, d]), u([s, i, d]), u([i, c, d]), u([c, n, d]));
  }
  for (let r = 0; r < 22; r++) {
    let n = r % 2 ? 1 : -1, s = 0.3 + r / 22 * 7.6, i = [n * (0.6 + 0.14 * f0(r * 7)), 0, s];
    a46.push(Y(jd(0.05 + 0.03 * f0(r), 0.15 + 0.2 * f0(r * 3), r), lA, { gira: [22 * (f0(r) - 0.2), 0, -n * (14 + 26 * f0(r * 9))], em: i, idade: s / 8 * 0.84, eixo: i }));
  }
  return N0(a46);
}), FF = () => kd("casca", () => {
  let a46 = [];
  for (let e = 0; e < 15; e++) {
    let t = e < 9 ? 0 : 1, o = (t ? (e - 9 + 0.5) / 6 : e / 9) * j0 + 0.3 * f0(e), r = t ? 0.66 : 0.82, n = t ? 1.05 + 0.4 * f0(e * 3) : 0.55 + 0.45 * f0(e * 5), s = [Math.sin(o) * r, 0, Math.cos(o) * r];
    a46.push(Y(jd(t ? 0.24 : 0.2, n, e + 2), lA, { gira: [Math.cos(o) * (t ? 5 : 16), 0, -Math.sin(o) * (t ? 5 : 16)], em: s, idade: t * 0.3 + 0.3 * f0(e), eixo: s }));
  }
  return N0(a46);
}), OF = () => kd("coroa", () => {
  let a46 = [];
  for (let e = 0; e < 26; e++) {
    let t = e % 2, o = e / 26 * j0 + 0.12 * f0(e), r = t ? 0.62 : 0.94, n = [Math.sin(o) * r, 0, Math.cos(o) * r];
    a46.push(Y(jd(0.055 + 0.03 * f0(e), (t ? 0.2 : 0.3) + 0.16 * f0(e * 3), e), lA, { gira: [Math.cos(o) * 38, 0, -Math.sin(o) * 38], em: n, idade: t ? 0.1 : 0.5, eixo: n }));
  }
  return N0(a46);
}), IF = () => kd("escudo", () => {
  let a46 = [[0, 0, 0.62, 0.17], [-0.24, -0.04, 0.5, 0.15], [0.24, -0.02, 0.52, 0.15], [-0.42, -0.16, 0.36, 0.12], [0.42, -0.14, 0.34, 0.12]].map(([e, t, o, r], n) => Y(jd(r, o * 2, n + 3), lA, { escala: [1, 1, 0.42], gira: [-4, e * 40, -e * 34], em: [e, t - o * 0.95, 0.05 - 0.34 * e * e], idade: 0.1 + 0.9 * Math.abs(e), eixo: [e * 0.4, t - o * 0.8, 0] }));
  return N0(a46);
}), BF = (a46) => kd("lasca" + a46, () => N0(Y(jd(0.07, 0.2 + 0.05 * a46, a46 + 5), lA), Y(jd(0.05, 0.15, a46 + 9), lA, { gira: [12, 0, 34], em: [0.04, 0, 0.02] }), Y(jd(0.045, 0.13, a46 + 13), lA, { gira: [-16, 0, -36], em: [-0.04, 0, 0] })));
function VF({ cena: a46, nasce: e, estilhaca: t, pedras: o, clarao: r, racha: n, fx: s }) {
  let i = (m, b, h, v = false) => {
    let S = new k0(m, Zo(b, { cresce: v })), L = new k0(m, zr(b, h, { cresce: v, cor: "#12283c" }));
    return S.castShadow = true, S.frustumCulled = L.frustumCulled = false, S.add(L), S;
  }, c = (m, b, h) => o(m, b, ["#c6eeff", "#93d6f4", "#7ccbf0", "#3f8cc0"], { f: 5, cima: 1.8, g: 13, t: 0.09, d: 0.7, raio: 0.25, ...h }), l = (m, b, h) => t(m, b, [Nd[0], Nd[1], "#ffffff"], { f: 2.4, g: 2.4, t: 0.055, d: 0.6, raio: 0.2, ...h }), p = new _o(2, 2), u = new Lo(new Float32Array(130), 1), d = new Lo(new Float32Array(130), 1);
  p.setAttribute("forca", u), p.setAttribute("giro", d);
  let f = new xt(p, new Wa({ transparent: true, depthWrite: false, vertexShader: "attribute float forca,giro;varying vec2 vP;varying float vF,vG;void main(){vP=position.xy;vF=forca;vG=giro;float s=length(instanceMatrix[0].xyz);vec4 c=modelViewMatrix*vec4(instanceMatrix[3].xyz,1.);c.xy+=position.xy*vec2(1.35,.8)*s;gl_Position=projectionMatrix*c;}", fragmentShader: `varying vec2 vP;varying float vF,vG;void main(){float a=atan(vP.y,vP.x),r=length(vP)*(1.+.13*sin(a*3.+vG)+.09*sin(a*5.-vG*1.7));float k=max(0.,1.-r);k=k*k*(3.-2.*k);gl_FragColor=vec4(mix(vec3(.55,.8,.95),vec3(.92,.98,1.),k),k*vF);if(gl_FragColor.a<.004)discard;
#include <colorspace_fragment>
}` }), 130);
  f.frustumCulled = false, f.renderOrder = 3, f.userData.proprio = true, a46.add(f);
  let x = Array.from({ length: 130 }, () => ({ p: d0(), v: d0(), vida: 0, d: 1, r: 1, a: 0, w: 0, sobe: 0, atrito: 2 })), M = new qe(), R = 0;
  M.makeScale(0, 0, 0);
  for (let m = 0; m < 130; m++) f.setMatrixAt(m, M);
  let _ = (m, b, h, { f: v = 0.35, r: S = 0.1, d: L = 0.8, abre: T = 0.5, sobe: q = -0.25, atrito: D = 1.4, raio: w = 0.05 } = {}) => {
    for (let C = 0; C < h; C++) {
      let z = x[R = (R + 1) % 130];
      z.v.randomDirection().multiplyScalar(T).add(b).multiplyScalar(v * (0.55 + Math.random() * 0.7)), z.p.randomDirection().multiplyScalar(w * Math.random()).add(m), z.a = Math.random() * 6, z.w = (Math.random() - 0.5) * 2.4, z.vida = z.d = L * (0.7 + Math.random() * 0.6), z.r = S * (1.3 + Math.random() * 1.2), z.sobe = q, z.atrito = D;
    }
  };
  function E(m) {
    let b = false;
    x.forEach((h, v) => {
      if (h.vida <= 0) return;
      b = true, h.vida -= m, h.v.multiplyScalar(Math.exp(-h.atrito * m)), h.v.y += h.sobe * m, h.p.addScaledVector(h.v, m), h.p.y = Math.max(h.p.y, h.r * 0.3), h.a += h.w * m;
      let S = 1 - Math.max(0, h.vida / h.d), L = h.vida <= 0 ? 0 : h.r * (0.55 + 0.75 * S);
      f.setMatrixAt(v, M.makeScale(L, L, L).setPosition(h.p)), u.setX(v, 0.62 * Math.min(1, S * 6) * (1 - S)), d.setX(v, h.a);
    }), b && (f.instanceMatrix.needsUpdate = u.needsUpdate = d.needsUpdate = true);
  }
  let g = d0();
  return { cacosDeGelo: c, poDeGelo: l, nevoaFria: _, passoGelo: E, limpaGelo() {
    for (let m of x) m.vida = Math.min(m.vida, 1e-3);
    E(0.01);
  }, impactoDoGelo(m, b, h) {
    c(m, h ? 11 : 5, { f: h ? 7.5 : 5, dir: b, t: h ? 0.11 : 0.08 }), l(m, h ? 12 : 6, { f: h ? 6 : 4, dir: b, alonga: 1.6 }), _(m, b, h ? 3 : 1, { f: 1.6, r: h ? 0.17 : 0.11, d: 0.5 });
  }, pancadaDeGelo(m, b) {
    s.coroaDeGelo(m, b * 0.8, 0.5, 0.7), c(d0(m.x, 0.12, m.z), 12, { f: 6, cima: 2.8, raio: b * 0.3 });
  }, coroaDeGelo(m, b, h = 0.35, v = 1) {
    let S = ga(Ip, { topo: 0.9 }), L = i(OF(), S, 0.016, true), T = h + 0.45;
    return L.position.set(m.x, 0, m.z), L.rotation.y = Math.random() * j0, e(L, T, (q) => {
      let D = q * T, w = 0.5 + 0.5 * Ge(D / 0.16);
      L.scale.set(b * w, b * v, b * w), S.uCresce.value = 1.3 * Ie(D / 0.16), S.uSome.value = Ie((D - h) / 0.45);
    }), L;
  }, lancaDeGelo(m, b, h, v, S) {
    let L = ga(Ip, { topo: 3 }), T = i(zF(), L, 0.026), q = h / v, D = d0(), w = { d: 0, feito: false };
    T.quaternion.setFromUnitVectors(d0(0, 0, 1), b), L.uBanho.value = 0.7;
    let C = 0, z = (P) => {
      w.feito = true, T.visible = false, r(D, Nd[1], P ? 1.5 : 0.7), c(D, P ? 24 : 12, { f: P ? 8 : 4.5, dir: b, t: 0.13, cima: 2 }), l(D, 14, { f: 6, dir: b }), _(D, b, P ? 7 : 3, { f: 1.8, r: 0.24, d: 0.7 });
    };
    return e(T, q + 0.05, (P, F) => {
      if (w.feito) return;
      let U = P * (q + 0.05), I = w.d;
      if (w.d = Math.min(h, U * v), T.scale.setScalar(0.5 + 0.75 * Ge(U / 0.09)), T.rotateZ(F * 9), !F) {
        D.copy(m), T.position.copy(D);
        return;
      }
      for (; C < w.d; ) g.copy(m).addScaledVector(b, C).setY(0.08), c(g, 2, { f: 3, cima: 2.4, t: 0.07, d: 0.5, raio: 0.35 }), C % 0.9 < 0.45 && _(g, Op, 1, { f: 0.5, r: 0.2, d: 0.8 }), C += 0.45;
      for (let B = I; ; B = Math.min(w.d, B + 0.35)) {
        if (D.copy(m).addScaledVector(b, B), S(D)) {
          z(true);
          return;
        }
        if (B >= w.d) break;
      }
      T.position.copy(D), w.d >= h && z(false);
    }), w;
  }, trilhaDeGelo(m, b, h, v, S) {
    let L = ga(Ip, { topo: 0.5 }), T = i(PF(), L, 0.014, true), q = S + 0.7, D = { de: m.clone().setY(0), f: b.clone(), L: 0, vale: true };
    T.position.set(m.x, 4e-3, m.z), T.rotation.y = Math.atan2(b.x, b.z), T.scale.set(1, 1, h / 8), L.uBanho.value = 0.35, L.uCresce.value = 0;
    let w = 0;
    return e(T, q, (C, z) => {
      let P = C * q;
      D.L = Math.max(D.L, Math.min(h, v.d)), L.uCresce.value += (D.L / h * 1.02 - L.uCresce.value) * Math.min(1, z * 24), L.uSome.value = Ie((P - S) / 0.7), D.vale = P < S, z && D.vale && (w -= z) <= 0 && (w = 0.3, _(g.copy(D.de).addScaledVector(D.f, Math.random() * D.L).setY(0.1), Op, 1, { f: 0.2, r: 0.16, d: 1 }));
    }, () => {
      D.vale = false;
    }), D;
  }, cascaDeGelo(m, b, h = false) {
    let v = ga(Ip, { topo: 1.8 }), S = i(FF(), v, 0.02, true), L = m.nat.raio * (h ? 1.55 : 1.02), T = h ? 0.46 : 1.22 * (m.b.sk.P.Head.y / 1.66), q = (P) => h ? (m.b.osso("Hips", P), m.b.osso("Spine2", g), P.lerp(g, 0.4).setY(0)) : P.copy(m.p), D = q(d0());
    S.position.copy(D), S.rotation.y = Math.random() * j0, S.scale.set(L, T, L), v.uBanho.value = 0.6;
    let w = 0, C = false, z = e(S, 6, (P, F) => {
      if (w += F, v.uCresce.value = 1.3 * Ie(w / 0.13), C) {
        S.visible = false;
        return;
      }
      if (S.position.copy(q(D)), F && Math.random() < F * 5 && _(g.copy(D).setY(D.y + Math.random() * T), Op, 1, { f: 0.2, r: 0.14, raio: 0.5 }), !b()) {
        C = true, S.visible = false;
        let U = D.clone().setY(D.y + 0.8 * T);
        c(U, 30, { f: 6.5, raio: L * 0.9, t: 0.14, d: 0.9 }), l(U, 18, { f: 4, raio: L }), _(U, Op, 5, { f: 1.2, r: 0.26, raio: L }), r(U, Nd[1], 1.2);
      }
    });
    return c(D.clone().setY(0.1), 10, { f: 4, cima: 3, raio: L }), n(D.clone().setY(0.02), L * 1.5, Nd[2]), z;
  }, geloNoBraco(m, b) {
    let h = m.b, v = [["LeftHand", null, 0], ["LeftForeArm", "LeftHand", 0.72], ["LeftForeArm", "LeftHand", 0.36], ["LeftForeArm", null, 0], ["LeftArm", "LeftForeArm", 0.6], ["LeftArm", "LeftForeArm", 0.24], ["LeftArm", null, 0], ["Spine2", "LeftArm", 0.55]], S = new Te(), L = ga(Ip, { topo: 4 }), T = v.map((z, P) => {
      let F = i(BF(P % 3), L, 9e-3);
      return F.castShadow = false, S.add(F), F;
    }), q = d0(), D = d0(), w = false;
    return e(S, 3, (z, P) => {
      if (w) {
        S.visible = false;
        return;
      }
      let F = b();
      if (F < 0) {
        w = true;
        for (let U of T) U.visible && c(U.position, 3, { f: 4, t: 0.08 });
        S.visible = false;
        return;
      }
      v.forEach(([U, I, B], V) => {
        let G = T[V], H = Ue(Ie(F * (T.length + 1.4) - V, 0, 1));
        G.visible = H > 0.02, h.osso(U, q), I && q.lerp(h.osso(I, D), B), G.visible && !G.userData.on && P && (G.userData.on = true, l(q, 3, { f: 1.6 }));
        let N = V * 2.4 + 0.6;
        D.set(Math.cos(N), 0.9, Math.sin(N)).normalize(), G.position.copy(q).addScaledVector(D, 0.02), G.quaternion.setFromUnitVectors(Op, D), G.scale.setScalar(Math.max(1e-3, H * (V > 5 ? 1.5 : 1.15)));
      });
    });
  }, respiraFrio(m, b, h = 1) {
    Math.random() < b * 5 * h && (m.osso("RightForeArm", g), g.lerp(m.osso("RightHand", d0()), Math.random()), _(g, Op, 1, { f: 0.18, r: 0.085, d: 0.9, sobe: -0.4 })), Math.random() < b * 2.6 * h && (m.osso(Math.random() < 0.65 ? "RightArm" : "LeftArm", g), g.y += 0.1, _(g, Op, 1, { f: 0.2, r: 0.1, d: 1, sobe: -0.3 })), Math.random() < b * 3 * h && (m.osso("RightHand", g), l(g, 1, { f: 0.5, g: 1.6, t: 0.04, d: 0.8, raio: 0.1 }));
  }, riscoNoGelo(m, b, h = 0.7) {
    let v = ga(Ip, { topo: 0.3 }), S = kd("risco", () => N0(Y(we([[0, 0, -0.5], [0, 0, 0.5], [0.05, 0, 0.1], [-0.05, 0, -0.1], [0, 0.03, 0]]), "#8ed3f7"))), L = i(S, v, 8e-3);
    L.castShadow = false, L.position.set(m.x, 6e-3, m.z), L.rotation.y = Math.atan2(b.x, b.z), e(L, 0.9, (T) => {
      L.scale.set(1.1, 1, h * Ge(T * 8)), v.uSome.value = Ie((T - 0.45) / 0.55);
    });
  }, surgeOZero(m, b) {
    let h = m.raiz.position, v = d0(h.x, h.y + 1.1, h.z);
    r(v, Nd[1], 2.1), s.coroaDeGelo(h, b * 0.72, 0.4), n(d0(h.x, 0.02, h.z), b * 0.6, Nd[2]);
    for (let [S, L] of [["Head", 3], ["LeftArm", 4], ["RightArm", 5], ["Spine1", 5], ["RightForeArm", 5], ["LeftUpLeg", 3], ["RightUpLeg", 3]]) m.osso(S, g), c(g, L, { f: 6, t: 0.13, dir: d0(g.x - h.x, 0.3, g.z - h.z).normalize(), d: 0.7, raio: 0.12 });
    l(v, 26, { f: 6.5, raio: 0.5, t: 0.07 });
    for (let S = 0; S < 9; S++) {
      let L = S / 9 * j0;
      _(d0(h.x + Math.sin(L) * 0.5, 0.25, h.z + Math.cos(L) * 0.5), d0(Math.sin(L), 0.1, Math.cos(L)), 1, { f: 4, r: 0.3, d: 0.7, atrito: 3, sobe: 0 });
    }
  }, desfazOZero(m, b) {
    let h = m.raiz.position, v = d0(h.x, h.y + 1.1, h.z);
    r(v, b[1], 1.1), c(v, 22, { f: 3, raio: 0.5, cima: 0.6, t: 0.12 }), _(v, Op, 4, { f: 0.8, r: 0.2, raio: 0.4 }), m.osso("LeftHand", g), s.centelhas(g, 14, b, { f: 5, t: 0.1, d: 0.35, g: 6, raio: 0.1 }), s.centelhas(v, 16, b, { f: 6, t: 0.09, d: 0.4, g: 5, raio: 0.45 });
  }, escudoDeGelo() {
    let m = ga(Ip, { topo: 9 }), b = i(IF(), m, 0.016, true);
    return b.visible = false, b.castShadow = false, a46.add(b), { m: b, u: m, k: 0 };
  }, amostraGelo: () => {
    let m = ga(Ip);
    return [i(zF(), m, 0.026), i(IF(), m, 0.016, true), i(PF(), m, 0.014, true), i(OF(), m, 0.016, true), i(FF(), m, 0.02, true), i(BF(0), m, 9e-3)];
  } };
}
