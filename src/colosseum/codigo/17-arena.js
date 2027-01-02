function gt0() {
  let e = 1024 / (K_ / 2), t = document.createElement("canvas");
  t.width = t.height = 1024;
  let o = t.getContext("2d");
  for (let n = 0; n < 1024 / e; n++) for (let s = 0; s < 1024 / e; s++) {
    let i = n * e, c = s * e + (n % 2 ? e / 2 : 0), l = fa(-7, 7), A = 3.5, p = (x) => `rgb(${116 + l + x},${115 + l + x},${114 + l + x})`, u = Pn() < 0.3, d = Pn() < 0.55, f = Array.from({ length: 8 }, Pn);
    for (let x of [0, -1024]) {
      let M = c + x;
      if (o.fillStyle = "#3b3b40", o.fillRect(M, i, e + 0.5, e), o.fillStyle = p(0), o.beginPath(), o.moveTo(M + A + 5, i + A), o.lineTo(M + e - A - 3, i + A), o.lineTo(M + e - A, i + A + 6), o.lineTo(M + e - A, i + e - A - 4), o.lineTo(M + e - A - 7, i + e - A), o.lineTo(M + A, i + e - A), o.lineTo(M + A, i + A + 4), o.closePath(), o.fill(), o.save(), o.clip(), o.strokeStyle = p(24), o.lineWidth = 5, o.beginPath(), o.moveTo(M + A, i + e), o.lineTo(M + A, i + A), o.lineTo(M + e, i + A), o.stroke(), o.strokeStyle = p(-20), o.beginPath(), o.moveTo(M, i + e - A), o.lineTo(M + e - A, i + e - A), o.lineTo(M + e - A, i), o.stroke(), d && (o.fillStyle = p(f[0] < 0.5 ? 7 : -7), o.globalAlpha = 0.6, o.beginPath(), o.moveTo(M + e * 0.12, i + e * (0.2 + 0.6 * f[1])), o.lineTo(M + e * (0.4 + 0.3 * f[2]), i + 12), o.lineTo(M + e * 0.86, i + e * (0.4 + 0.5 * f[3])), o.closePath(), o.fill(), o.globalAlpha = 1), u) {
        o.strokeStyle = "#4a494c", o.lineWidth = 2.5, o.beginPath();
        let R = M + e * (0.2 + 0.3 * f[4]), _ = i + 6;
        o.moveTo(R, _);
        for (let E = 0; E < 4; E++) R += e * (0.02 + 0.13 * f[E + 3]), _ += e * 0.16, o.lineTo(R, _);
        o.stroke();
      }
      o.restore();
    }
  }
  stone12(o);let r = new mi(t);
  return r.colorSpace = Xo, r.wrapS = r.wrapT = In, r.anisotropy = 8, r;
}
var G7 = (a46, e = 0.55) => (a46.onBeforeCompile = (t) => {
  t.fragmentShader = t.fragmentShader.replace("#include <opaque_fragment>", `float cz=dot(outgoingLight,vec3(.3,.59,.11));outgoingLight=mix(outgoingLight,cz*vec3(.985,1.,1.045),${e.toFixed(2)});
#include <opaque_fragment>`);
}, a46.customProgramCacheKey = () => "neutro" + e, a46), j7 = null, PI = [], bt0 = new qe(), vt0 = new Ia(), xt0 = new Re();
function ji(a46, e, t, o, r, n = 0, s = 0, i = 0, c = true) {
  a46.applyMatrix4(bt0.compose(new s0(t, o, r), xt0.setFromEuler(vt0.set(s, n, i, "YXZ")), new s0(1, 1, 1)));
  let l = a46.index ? a46.toNonIndexed() : a46;
  l.deleteAttribute("uv"), l.computeVertexNormals();
  let A = l.attributes.position, p = l.attributes.normal, u = /* @__PURE__ */ new Map(), d = (_) => [A.getX(_), A.getY(_), A.getZ(_)].map((E) => Math.round(E * 200)).join(), f = new Float32Array(A.count * 3), x = new Float32Array(A.count * 3), M = new W0(e), R = new s0();
  for (let _ = 0; _ < A.count; _++) {
    let E = d(_);
    u.has(E) || u.set(E, new s0()), u.get(E).add(R.fromBufferAttribute(p, _));
  }
  for (let _ = 0; _ < A.count; _ += 3) {
    let E = fa(0.9, 1.08) + p.getY(_) * 0.08;
    for (let g = 0; g < 3; g++) {
      let m = c ? 0.68 + 0.32 * Kc(-0.1, 1.4, A.getY(_ + g)) : 1;
      f.set([M.r * E * m, M.g * E * m, M.b * E * m], (_ + g) * 3), R.copy(u.get(d(_ + g))).normalize().toArray(x, (_ + g) * 3);
    }
  }
  l.setAttribute("color", new et(f, 3)), l.setAttribute("suave", new et(x, 3)), (j7 || (c ? PI : FI)).push(l);
}
var Mt0 = (a46) => {
  j7 = [], a46();
  let e = bi(j7);
  return j7 = null, e;
}, FI = [], Rt0 = ["#8a8a8a", "#74767c", "#98948c", "#80807f"], j1 = () => Rt0[Math.floor(Pn() * 4)];
function lm(a46, e, t = 0, o = 0) {
  let r = [], n = [], s = Pn() * 6;
  e.forEach(([p, u], d) => {
    for (let f = 0; f < a46; f++) {
      let x = s + f / a46 * 2 * c2, M = u * (1 + fa(-t, t)), R = Math.cos(x) * M, _ = Math.sin(x) * M;
      r.push(R, p + (d >= e.length - 2 ? R * o : 0) + fa(-t, t) * u * 0.4 * (d ? 1 : 0), _);
    }
  });
  for (let p = 1; p < e.length; p++) for (let u = 0; u < a46; u++) {
    let d = (u + 1) % a46, f = (p - 1) * a46 + u, x = (p - 1) * a46 + d, M = p * a46 + d, R = p * a46 + u;
    n.push(f, M, x, f, R, M);
  }
  let i = r.length / 3, c = (e.length - 1) * a46, l = 0;
  for (let p = 0; p < a46; p++) l += r[(c + p) * 3 + 1] / a46;
  r.push(0, l, 0);
  for (let p = 0; p < a46; p++) n.push(c + p, i, c + (p + 1) % a46);
  let A = new ue();
  return A.setAttribute("position", new Z0(r, 3)), A.setIndex(n), A;
}
function Ni(a46, e, t, o = 0.03) {
  let r = new Ss(a46, e, t).translate(0, e / 2, 0), n = r.attributes.position, s = /* @__PURE__ */ new Map();
  for (let i = 0; i < n.count; i++) {
    let c = [n.getX(i), n.getY(i), n.getZ(i)].map((A) => A.toFixed(2)).join();
    s.has(c) || s.set(c, [fa(-o, o), fa(-o, o), fa(-o, o)]);
    let l = s.get(c);
    n.setXYZ(i, n.getX(i) + l[0], n.getY(i) + l[1], n.getZ(i) + l[2]);
  }
  return r;
}
var St0 = (a46) => {
  let e = new vo(a46, 0), t = e.attributes.position, o = /* @__PURE__ */ new Map();
  for (let r = 0; r < t.count; r++) {
    let n = [t.getX(r), t.getY(r), t.getZ(r)].map((i) => i.toFixed(2)).join();
    o.has(n) || o.set(n, fa(0.72, 1.18));
    let s = o.get(n);
    t.setXYZ(r, t.getX(r) * s, t.getY(r) * s * 0.72, t.getZ(r) * s);
  }
  return e;
};
function DI(a46, e, t, o) {
  ji(Ni(2.7, 0.4, 2.7, 0.05), j1(), a46, 0, e, fa(-0.06, 0.06)), ji(Ni(2.2, 0.32, 2.2, 0.04), j1(), a46, 0.4, e, fa(-0.06, 0.06)), ji(lm(8, [[0, 0.92], [0.12, 1], [0.24, 0.97], [0.32, 0.82]]), j1(), a46, 0.72, e);
  let r = 1;
  for (let n = 0; n < t; n++) {
    let s = fa(1.05, 1.5), i = n === t - 1 && !o, c = 0.76 - n * 0.022;
    ji(lm(8, [[0, c * 0.94], [0.07, c], [s - 0.07, c * 0.99], [s, c * 0.93]], i ? 0.05 : 0.012, i ? fa(0.35, 0.7) : 0), j1(), a46 + fa(-0.03, 0.03), r, e + fa(-0.03, 0.03), fa(0, 6)), r += s;
  }
  return o && (ji(lm(8, [[0, 0.68], [0.12, 0.8], [0.34, 1.04], [0.42, 1.04]]), j1(), a46, r, e), ji(Ni(2.25, 0.4, 2.25, 0.06), j1(), a46, r + 0.42, e, fa(-0.1, 0.1)), r += 0.76), r;
}
function yt0(a46, e, t, o, r) {
  let n = Math.sin(t), s = Math.cos(t), i = 0;
  for (let c = 0; c < r; c++) {
    let A = -o / 2 + (c % 2 ? 0.45 : 0), p = o / 2 - c * fa(0.2, 0.75);
    for (; A < p; ) {
      let u = Math.min(fa(0.85, 1.3), o);
      ji(Ni(u - 0.03, 0.52 - 0.02, 0.78 + fa(-0.05, 0.05), 0.025), j1(), a46 + (A + u / 2) * s, i, e - (A + u / 2) * n, t + fa(-0.02, 0.02)), A += u;
    }
    i += 0.52;
  }
}
function zI(a46, e, t) {
  let o = Math.sin(t), r = Math.cos(t), n = (s, i, c, l = 0) => ji(c, j1(), a46 + s * r, i, e - s * o, t, 0, l);
  for (let s of [-1, 1]) {
    for (let i = 0; i < 5; i++) n(s * 2.05, i * 0.66, Ni(1.15 + (i ? 0 : 0.3), 0.64, 1.2 + (i ? 0 : 0.2), 0.03));
    n(s * 2.05, 3.3, Ni(1.45, 0.26, 1.45, 0.03));
  }
  for (let s = 0; s <= 8; s++) {
    let i = s / 8 * c2, c = 1.9;
    n(Math.cos(i) * c, 3.56 + Math.sin(i) * c - 0.32, Ni(0.68, 0.72, 1.1, 0.03), i - c2 / 2);
  }
  for (let s = 0; s < 4; s++) n(-2.1 + s * 1.12, 5.85 + (s === 0 ? -0.2 : 0), Ni(1.08, 0.5, 1.35, 0.05), fa(-0.03, 0.03));
  n(-1.6, 6.35, Ni(1.3, 0.42, 1.2, 0.06), 0.05), n(-2.35, 4.4, Ni(0.9, 1.4, 1.1, 0.05)), n(2.4, 4.3, Ni(0.8, 0.8, 1.1, 0.08));
}
var courts11=[],courtNames11=['Jardim de Akari','Ruínas do Sol','Santuário Lunar'],times11=['aurora','poente','noite'],floor11,arena11=0;
function scenery11(scene,f,ground){
 floor11=ground;
 for(let theme=0;theme<3;theme++){
 let geo=Mt0(()=>{
 const box=(x,y,z,w,h,d,color,rot=0)=>ji(new Ss(w,h,d),color,x,y,z,rot)
 const rock=(x,y,z,w,h,d,col)=>ji(new vo(1,0).scale(w,h,d),col,x,y,z)
 for(let j=0;j<32;j++){
 let a=j*Math.PI/16,s=Math.sin(a),c=Math.cos(a),r=15.5;
 if(j%16===0||j%16===1||j%16===15)continue;
 const beam=(rise,w,h,d,color,offset=0)=>box((r+offset)*s,rise,(r+offset)*c,w,h,d,color,a)
 beam(.22,3.12,.44,.68,['#533340','#975330','#203653'][theme])
 beam(.47,3.16,.09,.75,['#ffb568','#ffc367','#60d6fc'][theme])
 if(theme===0){
 beam(.89,3.12,.14,.15,'#a42c27');beam(1.14,.23,1.4,.23,'#5c2430');beam(1.9,.32,.13,.32,'#d89646')
 if(j%3===0){
  beam(1.77,.58,.88,.58,'#ffc577',-.15);beam(2.3,.94,.18,.94,'#28203a',-.15)
  let x=s*21,z=c*21
  ji(new Kt(.31,.78,6,7),'#492839',x,2.8,z,a,0,.16);
  for(let n of [-1,1])ji(new Kt(.14,.32,4,6),'#4d2a38',x+n*1.45*c,4.5,z-n*1.45*s,a,0,-n*.94);
  for(let m=0;m<12;m++){
    let t=m*2.4+j,R=1.65+m%4
    rock(x+Math.sin(t)*R,5.8+Math.sin(m*3+j)*.6+(m%3)*.87,z+Math.cos(t)*R,3,1.6,2.6,['#fb98ad','#df6581','#ffb7bf','#cf5975'][m%4])
  }
  rock(x,8.1,z,4.3,1.95,4,'#ffc3ce')
 }
 }else if(theme===1){
 let h=j%4===0?8:j%2===0?6:3
 beam(h/2,1.15,h,1.18,'#af7550',2);beam(h,1.65,.48,1.6,'#d9a06b',2)
 beam(1.1,1.85,2.2,1.9,'#744031',2)
 if(j%4===0){beam(5,.9,4,.15,'#b91e2d',1.3);beam(3.12,1,.3,.21,'#ffca48',1.3)}
 if(j%2===0)rock(26*s,2,26*c,5,5+(j%5),4,'#864c3c')
 }else{
 const h=2+j%5
 ji(new Kt(.03,1,h+3,5),'#446dad',s*20,h*.49,c*20,a,0,Math.sin(j)*.42)
 beam(1,1,2,1,'#183458');beam(2,.95,.12,.95,'#83efff')
 if(j%3===0){ji(new vo(1,0).scale(.74,1.65,.74),'#52deff',s*r,3.05,c*r,a);beam(5,.22,.23,.22,'#dffaff')}
 }
 }
 for(let j=0;j<24;j++){
 let a=Math.PI*j/12
 box(12.77*Math.sin(a),.021,12.77*Math.cos(a),j%3?.16:.42,.025,j%3?.66:1.05,['#a93f54','#ae5e29','#428dbe'][theme],a)
 }
 })
 let mesh=new k0(geo,f);mesh.visible=theme===0;mesh.receiveShadow=true;scene.add(mesh);courts11.push(mesh)
 }
}
function court11(idx){
 arena11=idx;courts11.forEach((m,j)=>m.visible=idx===j)
 floor11.material.color.set(['#ffe4d3','#ffbf84','#92bbef'][idx])
 yu.hora(times11[idx])
}

