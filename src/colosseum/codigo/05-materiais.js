var qv = new cr(new Uint8Array([60, 118, 205, 255]), 4, 1, x1);
qv.minFilter = qv.magFilter = fo;
qv.needsUpdate = true;
var vd;
function tQ() {
  if (vd) return vd;
  let a46 = 512, e = document.createElement("canvas"), t = e.getContext("2d");
  e.width = e.height = a46, t.fillStyle = "rgb(128,120,0)", t.fillRect(0, 0, a46, a46);
  let o = 7, r = () => (o = o * 16807 % 2147483647) / 2147483647;
  for (let n = 0; n < 120; n++) {
    let s = 40 + r() * 110, i = 20 + r() * 60, c = -1.05 + (r() - 0.5) * 1.1, l = r() * a46, A = r() * a46, p = r() < 0.52, u = p ? 175 + r() * 70 : 20 + r() * 60, d = p ? 90 + r() * 150 : r() * 150, f = 0.22 + r() * 0.38, x = [[-s / 2, -i / 2 + r() * i * 0.3], [-s * 0.1, -i / 2], [s / 2, -i / 2 + r() * i * 0.4], [s * 0.36, i / 2], [-s * 0.3, i / 2 - r() * i * 0.2]];
    for (let M of [-a46, 0, a46]) for (let R of [-a46, 0, a46]) {
      t.setTransform(Math.cos(c), Math.sin(c), -Math.sin(c), Math.cos(c), l + M, A + R);
      let _ = t.createLinearGradient(0, -i / 2, s * 0.12, i / 2);
      _.addColorStop(0, `rgba(${u},${d},0,${f})`), _.addColorStop(0.55, `rgba(${u},${d},0,${f * 0.6})`), _.addColorStop(1, `rgba(${u},${d},0,0)`), t.fillStyle = _, t.beginPath(), x.forEach((E, g) => g ? t.lineTo(...E) : t.moveTo(...E)), t.fill();
    }
  }
  t.setTransform(1, 0, 0, 1, 0, 0), t.globalCompositeOperation = "lighter";
  for (let n = 0; n < 620; n++) {
    let s = 1.2 + r() ** 3 * 5.5, i = r() * a46, c = r() * a46, l = r() * 3;
    t.fillStyle = `rgb(0,0,${150 + r() * 105 | 0})`;
    for (let A of [-a46, 0, a46]) for (let p of [-a46, 0, a46]) t.beginPath(), t.ellipse(i + A, c + p, s, s * 0.72, l, 0, 7), t.fill();
  }
  return vd = new mi(e), vd.wrapS = vd.wrapT = In, vd.anisotropy = 4, vd;
}
var py = { cor: `vec3 pin=texture2D(uPintura,vPin*1.25).rgb;float fp=eJunta>.5?.45:1.;
    diffuseColor.rgb*=mix(1.,mix(.62,1.42,pin.r),fp)*mix(vec3(1.),mix(vec3(.9,.97,1.1),vec3(1.12,1.,.88),smoothstep(.25,.75,pin.g)),fp);`, luz: `vec3 nW=inverseTransformDirection(normal,viewMatrix);float plano=smoothstep(.12,1.02,.33+.38*normal.z+.62*nW.y-.14*normal.x);
    outgoingLight*=mix(BAIXO,CIMA,plano);
    float quina=smoothstep(.9,1.,li);outgoingLight=mix(outgoingLight*(1.-.3*quina*(1.-plano)),outgoingLight*1.5+.07,quina*smoothstep(.45,.9,plano));` }, aQ = `vec3 nW=inverseTransformDirection(normal,viewMatrix);float plano=smoothstep(.1,1.02,.33+.36*normal.z+.62*nW.y-.16*normal.x);outgoingLight*=mix(BAIXO,CIMA,plano);
    float quina=smoothstep(.9,1.,li);outgoingLight=mix(outgoingLight*(1.-.22*quina*(1.-plano)),outgoingLight*1.4+.06,quina*smoothstep(.4,.9,plano));`, pD = { base: `float eJunta=vMix.y;diffuseColor.rgb=mix(mix(diffuseColor.rgb,uRosto,vMix.x),uJunta,eJunta);
    diffuseColor.rgb=vMix.z<.5?diffuseColor.rgb*mix(.1,1.,vMix.z*2.):mix(diffuseColor.rgb*min(2.*vMix.z,1.5),vec3(.78,.74,.52),max(0.,vMix.z*4.-3.));`, poros: "float poro=smoothstep(.3,.6,texture2D(uPintura,vPin*2.6).b)*vMix.w;diffuseColor.rgb*=1.-.62*poro;" }, uy = { folha: "vec3 fo=mix(texture2D(uFolha,vFolha.xy).rgb,texture2D(uFolha,vFolha.zw).rgb,vFolhaK.x);float cobre=vFolhaK.y;", base: `float eJunta=mix(vMix.y,fo.b,cobre);vec3 corA=mix(mix(diffuseColor.rgb,uRosto,vMix.x),uJunta,vMix.y);
    corA=vMix.z<.5?corA*mix(.1,1.,vMix.z*2.):mix(corA*min(2.*vMix.z,1.5),vec3(.78,.74,.52),max(0.,vMix.z*4.-3.));
    diffuseColor.rgb=mix(corA,mix(mix(diffuseColor.rgb,uRosto,min(1.,fo.r/max(1.-fo.b,.02))),uJunta,fo.b)*min(1.75,exp2((fo.g-.5)*6.+.42)),cobre);`, poros: "float poro=smoothstep(.3,.6,texture2D(uPintura,vPin*2.6).b)*vMix.w*eJunta;diffuseColor.rgb*=1.-.34*poro;" }, fy = "vec3 brasa(float h){h=clamp(h,0.,1.);vec3 E=max(uEnergia,vec3(.004));float m=min(E.r,min(E.g,E.b)),M=max(E.r,max(E.g,E.b));return min(1.,2.2*pow(h,1.7))*pow(E,max(vec3(.05),1.2-clamp(h*2.-1.,0.,1.)*(.95+.75*pow((E-m)/max(M-m,1e-3),vec3(.3)))));}", my = `vec3 onda(vec3 p,vec2 c,vec3 s,vec2 u){vec3 a=normalize(cross(s,vec3(.31,.17,.93))),b=cross(s,a);float x=dot(p,a)*9.,y=dot(p,b)*11.,f=c.y*19.-u.x*8.;
  return (.03+.02*u.y)*pow(c.x,1.35)*(a*(sin(f+x)+.45*sin(f*1.9-u.x*3.+y))+b*.8*(cos(f*.9+y+1.3)+.4*sin(f*2.1+x))+s*1.3*(.6*sin(f*.7+x*1.7+y)+.5*sin(u.x*12.+x*3.)));}`, uD = { vert: "transformed+=onda(position,chama,sobe,uChama.xy);", cor: "calor=clamp(calor+smoothstep(.05,.4,calor)*(.09*sin(vChama.y*24.-uChama.x*9.+vTom*5.)+.08*sin(uChama.x*(4.+5.*vTom)+vTom*43.)+.07*uChama.y),0.,1.);diffuseColor.rgb*=uEnergia*.5+.35;" }, of = { frag: `uniform float uPressao;uniform vec4 uChama;${fy}`, folha: `vec3 fo=mix(texture2D(uFolha,vFolha.xy).rgb,texture2D(uFolha,vFolha.zw).rgb,vFolhaK.x);float cobre=vFolhaK.y,fenda=0.;
    if(uPressao>.01){float ld=log2(max(1.,length(fwidth(vFolha.xy*vec2(textureSize(uFolha,0)))))),bo=clamp(3.4-ld,.9,3.2),vao=mix(texture2D(uFolha,vFolha.xy,bo).g,texture2D(uFolha,vFolha.zw,bo).g,vFolhaK.x)-fo.g;fenda=smoothstep(.03,.12,vao)*cobre*(1.-fo.b);}`, nua: "vec3 fo=vec3(0.);float cobre=0.,fenda=0.;", base: `float eJunta=mix(vMix.y,fo.b,cobre),calor=mix(vMix.x,fo.r,cobre);
    float tm=mix(exp2((vMix.z-.5)*4.),min(2.6,exp2((fo.g-.5)*6.+.3)),cobre),claro=smoothstep(.95,1.7,tm)*(1.-eJunta);vec3 bor=uRosto*dot(diffuseColor.rgb,vec3(.3,.59,.11))/max(.02,dot(uRosto,vec3(.3,.59,.11)));
    diffuseColor.rgb=mix(mix(diffuseColor.rgb,bor,claro),uJunta,eJunta)*tm;`, luz: `
float qc=calor*(1.+.24*uPressao+.05*sin(uChama.x*2.3+vRep.y*6.+vRep.x*4.))+vMix.w*uPressao*uPressao*(.34+.16*topo)*(1.-step(.3,calor));qc+=fenda*uPressao*(.2+.36*uPressao)*(1.-smoothstep(.15,.4,calor))*(.84+.16*sin(uChama.x*3.1+vRep.y*9.));
    vec3 lume=brasa(qc)*(1.+.22*uPressao*uPressao*(.5+.5*sin(uChama.x*7.)));outgoingLight=mix(outgoingLight*vec3(.52,.55,.62),min(outgoingLight,diffuseColor.rgb*.85),smoothstep(.18,.45,calor))+lume;` }, Bn = { folha: of.folha.replace("vec3 fo=", "vec4 fo=").replaceAll(".rgb", "").replace("(1.-fo.b)", "smoothstep(.1,.4,fo.b)").replaceAll("vFolhaK.x", "smoothstep(.4,.6,vFolhaK.x)"), nua: "vec4 fo=vec4(0.);float cobre=0.,fenda=0.;", base: `float mt=clamp(vMix.y,0.,1.),mad=mix(1.-abs(2.*mt-1.),fo.b,cobre),eJunta=mix(max(0.,2.*mt-1.),clamp(fo.a*2.-1.,0.,1.),cobre),calor=max(vMix.x,fo.r*cobre);float tm=exp2((vMix.z-.5)*4.)*mix(1.,min(3.4,exp2((fo.g-.5)*6.-.04)),cobre);
    diffuseColor.rgb=(diffuseColor.rgb*max(0.,1.-mad-eJunta)+uRosto*mad+uJunta*eJunta)*tm;`, luz: of.luz.replace("vec3(.52,.55,.62)", "vec3(.8,.82,.88)") }, Tl = { estopa: Bn, fossil: { ...Bn, folha: Bn.folha.replace("smoothstep(.1,.4,fo.b)", "(1.-smoothstep(.1,.4,fo.b))*(1.-.8*smoothstep(.52,.66,fo.a))"), luz: Bn.luz.replace("(.34+.16*topo)", "(.05+.04*topo)").replace("vec3(.8,.82,.88)", "vec3(.92,.93,.98)") }, peste: { ...Bn, luz: Bn.luz.replace("vec3(.8,.82,.88)", "vec3(.9,.92,1.)") }, tempestade: { ...Bn, folha: Bn.folha.replace("smoothstep(.1,.4,fo.b)", "0."), base: Bn.base.replace("max(vMix.x,fo.r*cobre)", "vMix.x").replace("float tm=", "float vio=clamp(4.*mad*eJunta,0.,1.);vio*=vio;if(vMix.w>.55)calor*=mix(.1,1.,smoothstep(vMix.w*10.-6.35,vMix.w*10.-6.05,uPressao*3.));float tm=").replace("uJunta*eJunta)*tm", "uJunta*eJunta)*(1.-vio)*tm+vec3(uJunta.r*3.2+.1,uJunta.g*.5,uJunta.b*2.2)*vio*tm"), luz: Bn.luz.replace("vec3(.8,.82,.88)", "vec3(.9,.93,1.02)") }, eclipse: { ...Bn, folha: Bn.folha.replace("smoothstep(.1,.4,fo.b)", "(1.-smoothstep(.1,.4,fo.b))"), luz: Bn.luz.replace("vec3(.8,.82,.88)", "vec3(.9,.9,.96)") } };
Tl.almas = { ...Bn, folha: Bn.folha.replace("smoothstep(.1,.4,fo.b)", "0."), base: Bn.base.replace("max(vMix.x,fo.r*cobre)", "vMix.x").replace("float tm=", "float vio=max(clamp((mad+eJunta-1.2)/.6,0.,1.),(1.-cobre)*step(abs(mt-.75),.1));float tm=").replace("uJunta*eJunta)*tm", "uJunta*eJunta)*(1.-vio)*tm+vec3(.115,.068,.052)*vio*tm"), luz: Bn.luz.replace("vec3(.8,.82,.88)", "vec3(.92,.9,1.)") };
Tl.vael = { folha: "vec4 fo=mix(texture2D(uFolha,vFolha.xy),texture2D(uFolha,vFolha.zw),smoothstep(.4,.6,vFolhaK.x));float cobre=smoothstep(.5,.9,vFolhaK.y),fenda=0.;", nua: "vec4 fo=vec4(0.);float cobre=0.,fenda=0.;", base: `float mt=clamp(vMix.y,0.,1.),solto=step(.15,mt)*step(mt,.4),eJunta=smoothstep(.7,.9,mt),mad=step(.4,mt)*(1.-eJunta),calor=max(vMix.x,cobre*clamp(fo.a*2.-1.,0.,1.));float tm=exp2((vMix.z-.5)*4.);
    vec3 cf=pow(fo.rgb,vec3(2.2)),alvo=diffuseColor.rgb*(1.-mad-eJunta)+uRosto*mad+uJunta*eJunta,ref=mix(mix(vec3(.0168,.0144,.0168),vec3(.76,.735,.75),solto),vec3(.0685,.0343,.0273),eJunta);float claro=smoothstep(.09,.24,dot(cf,vec3(.21,.72,.07)))*(1.-solto);
    diffuseColor.rgb=mix(alvo,cf*mix(clamp(alvo/ref,0.,30.),uRosto/vec3(.62,.578,.552),claro),cobre)*tm*mix(1.,mix(.7,1.,max(claro,max(solto,max(mad,eJunta)))),cobre);`, luz: "vec3 rz=outgoingLight/max(diffuseColor.rgb,vec3(.003));outgoingLight=diffuseColor.rgb*mix(rz,vec3(dot(rz,vec3(.3,.59,.11))),.62);" + Bn.luz.replace("vec3(.8,.82,.88)", "vec3(.94,.95,1.)") };
Tl.kaelen = { frag: "uniform vec3 uPano,uCarne;", vert: "if(_mistura.w>.01){vec4 fr=projectionMatrix*vec4(mvPosition.xyz+vec3(0.,0.,.085*_mistura.w),1.);gl_Position.z=fr.z/fr.w*gl_Position.w;}", folha: "vec4 fo=mix(texture2D(uFolha,vFolha.xy),texture2D(uFolha,vFolha.zw),smoothstep(.4,.6,vFolhaK.x));float cobre=smoothstep(.5,.9,vFolhaK.y);", nua: "vec4 fo=vec4(0.);float cobre=0.;", base: `float mt=clamp(vMix.y,0.,1.),kCb=step(.05,mt)*step(mt,.15),kFe=step(.15,mt)*step(mt,.25),kBr=step(.25,mt)*step(mt,.35),kJa=step(.35,mt)*step(mt,.45),kGe=step(.45,mt)*step(mt,.55),kPe=step(.55,mt)*step(mt,.7),kCa=step(.7,mt)*step(mt,.9),kTe=step(.9,mt),eJunta=kPe,calor=max(vMix.x,cobre*clamp(fo.a*2.-1.,0.,1.)),tm=exp2((vMix.z-.5)*4.);
    vec3 cf=pow(fo.rgb,vec3(2.2)),ref=vec3(.0123,.0116,.0137),alvo=diffuseColor.rgb;ref=mix(ref,vec3(.0953,.0409,.0232),kCb);ref=mix(ref,vec3(.0595,.061,.0673),kFe);alvo=mix(alvo,uRosto,kFe);ref=mix(ref,vec3(.552,.0931,.0116),max(kJa,kTe));alvo=mix(alvo,uJunta,kTe);ref=mix(ref,vec3(.708,.376,.209),kPe);alvo=mix(alvo,uCarne,kPe);ref=mix(ref,vec3(.0666,.0976,.14),kCa);alvo=mix(alvo,uPano,kCa);
    float mx=max(cf.r,max(cf.g,cf.b));cf=max(cf,mx*mix(vec3(.8)*(1.-step(.05,mt))*(1.-smoothstep(.006,.02,mx)),vec3(.9,.36,.2),kCb)); /* o escuro da folha n\xE3o vira vermelho vivo */ float vivo=mix(1.,smoothstep(.55,.8,(mx-min(cf.r,min(cf.g,cf.b)))/max(mx,.004)),kTe);vec3 rz_=mix(vec3(1.),clamp(alvo/ref,0.,30.),(1.-kBr)*(1.-kGe)*vivo);
    float mn=min(cf.r,min(cf.g,cf.b)),clarao=smoothstep(.45,.75,(mx-mn)/max(mx,.004))*(kFe+1.-step(.05,mt))*cobre;cf=mix(cf,(vec3(mn)+(mx-mn)*uEnergia/max(.05,max(uEnergia.r,max(uEnergia.g,uEnergia.b))))/max(rz_,vec3(.02)),clarao); // o clar\xE3o em volta do que acende segue a cor da energia
    float outra=smoothstep(.04,.12,distance(normalize(alvo+1e-4),normalize(ref)))*(kJa+kTe*vivo);vec3 pint=mix(cf*rz_,alvo*dot(cf,vec3(.3,.59,.11))/dot(ref,vec3(.3,.59,.11)),outra); // pano laranja tingido de outra cor: da folha fica s\xF3 o claro e escuro
    diffuseColor.rgb=mix(mix(alvo,vec3(.0066,.0046,.0038),kBr),pint,cobre)*tm;`, luz: `
vec3 rz=outgoingLight/max(diffuseColor.rgb,vec3(.003));outgoingLight=diffuseColor.rgb*mix(rz,vec3(dot(rz,vec3(.3,.59,.11))),.78);float vi=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),pl=smoothstep(-.75,-.35,normal.y)*(1.-smoothstep(.25,.7,normal.y))*(1.-step(.1,calor))*kBr;outgoingLight+=pl*(vec3(.05,.0225,.0135)*smoothstep(.4,.5,vi)+vec3(.085,.036,.021)*smoothstep(.62,.72,vi)); /* o rosto preto do Kaelen: o plano que vira para o lado pega o marrom do estudo, em dois degraus */ float qc=calor*(1.+.1*uPressao+.035*sin(uChama.x*2.3+vRep.y*6.+vRep.x*4.)),kq=smoothstep(.2,.5,calor);outgoingLight=mix(outgoingLight,diffuseColor.rgb*(.62+.5*dot(rz,vec3(.3,.59,.11)))+vec3(.16,.36,.5)*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.4),kGe); /* gelo: a luz atravessa, ent\xE3o a sombra \xE9 clara, e a beira pega o frio */ vec3 lume=mix(mix(brasa(qc),vec3(1.,.97,.88),.85*smoothstep(.93,1.,calor)),vec3(.93,.98,1.),kGe)*(1.+.2*uPressao*uPressao*(.5+.5*sin(uChama.x*7.)));outgoingLight=mix(outgoingLight*mix(vec3(.94,.95,1.),vec3(.5),kBr),lume,kq);` };
Tl.colosso = { folha: Tl.kaelen.folha, nua: Tl.kaelen.nua, base: `float mt=clamp(vMix.y,0.,1.),eJunta=step(.5,mt),kFe=step(.1,mt)*(1.-eJunta),calor=max(vMix.x,cobre*clamp(fo.a*2.-1.,0.,1.)),tm=exp2((vMix.z-.5)*4.);vec3 cf=pow(fo.rgb,vec3(2.2));
    float mx=max(cf.r,max(cf.g,cf.b)),mn=min(cf.r,min(cf.g,cf.b)),clarao=smoothstep(.45,.75,(mx-mn)/max(mx,.004))*kFe*cobre;cf=mix(cf,vec3(mn)+(mx-mn)*uEnergia/max(.05,max(uEnergia.r,max(uEnergia.g,uEnergia.b))),clarao);diffuseColor.rgb=mix(diffuseColor.rgb,cf,cobre)*tm;`, luz: `
vec3 rz=outgoingLight/max(diffuseColor.rgb,vec3(.003));outgoingLight=diffuseColor.rgb*mix(rz,vec3(dot(rz,vec3(.3,.59,.11))),.7);float qc=calor*(1.+.1*uPressao+.035*sin(uChama.x*2.3+vRep.y*6.+vRep.x*4.)),kq=smoothstep(.2,.5,calor);vec3 lume=mix(brasa(qc),vec3(1.,.97,.88),.85*smoothstep(.93,1.,calor))*(1.+.25*uPressao*uPressao*(.5+.5*sin(uChama.x*7.)));outgoingLight=mix(outgoingLight*vec3(.96,.96,1.),lume,kq);` };
Tl.espectro = { ...Tl.colosso, luz: Tl.colosso.luz.replace("vec3(.96,.96,1.)", "vec3(.97,.95,1.04)") };
var dD = /^(magma|estopa|fossil|peste|tempestade|eclipse|almas|vael|kaelen|colosso|espectro)$/, S1;
function oQ() {
  if (S1) return S1;
  let a46 = 256, e = new Uint8Array(a46 * a46 * 4), t = 23, o = () => (t = t * 16807 % 2147483647) / 2147483647, r = (s) => s * s * (3 - 2 * s), n = (s, i) => {
    let c = Array.from({ length: s * i }, o);
    return (l, A) => {
      let p = l * s, u = A * i, d = Math.floor(p), f = Math.floor(u), x = r(p - d), M = r(u - f), R = (_, E) => c[(E % i + i) % i * s + (_ % s + s) % s];
      return (R(d, f) * (1 - x) + R(d + 1, f) * x) * (1 - M) + (R(d, f + 1) * (1 - x) + R(d + 1, f + 1) * x) * M;
    };
  };
  [[[5, 4, 1], [13, 9, 0.5], [44, 18, 0.24]], [[6, 5, 1], [15, 11, 0.5], [40, 20, 0.22]], [[9, 5, 1], [26, 10, 0.7], [64, 22, 0.35]]].forEach((s, i) => {
    let c = s.map(([p, u, d]) => [n(p, u), d]), l = new Float32Array(a46 * a46);
    for (let p = 0; p < a46; p++) for (let u = 0; u < a46; u++) l[p * a46 + u] = c.reduce((d, [f, x]) => d + f((u + 0.5) / a46, (p + 0.5) / a46) * x, 0);
    let A = Array.from(l.keys()).sort((p, u) => l[p] - l[u]);
    A.forEach((p, u) => {
      e[p * 4 + i] = u / A.length * 255;
    });
  });
  for (let s = 3; s < e.length; s += 4) e[s] = 255;
  return S1 = new cr(e, a46, a46), S1.wrapS = S1.wrapT = In, S1.magFilter = Qa, S1.minFilter = Sn, S1.generateMipmaps = true, S1.anisotropy = 4, S1.needsUpdate = true, S1;
}
var dy = { frag: "uniform sampler2D uPatina;uniform float uPressao;", base: `float eJunta=vMix.y;vec3 pt=texture2D(uPatina,vPin*vec2(1.5,1.15)).rgb;float cob=smoothstep(-.07,.05,vMix.w-pt.g),ver=smoothstep(-.09,.05,vMix.x-pt.r);
    diffuseColor.rgb*=mix(vec3(1.),vec3(.8,.62,.5),cob*.7);diffuseColor.rgb=mix(diffuseColor.rgb,uRosto,ver*(.42+.4*pt.b))*(.86+.26*pt.b);diffuseColor.rgb=mix(diffuseColor.rgb,uJunta,eJunta);
    diffuseColor.rgb=vMix.z<.5?diffuseColor.rgb*mix(.1,1.,vMix.z*2.):mix(diffuseColor.rgb*min(2.*vMix.z,1.5),vec3(.92,.78,.56),max(0.,vMix.z*4.-3.));`, luz: `
float esp=dot(normal,normalize(vec3(-.3,.42,.85)));outgoingLight*=mix(1.,mix(.74,1.1,smoothstep(-.1,.95,esp)),1.-eJunta);outgoingLight+=diffuseColor.rgb*(.26*smoothstep(.78,.86,esp)+.4*smoothstep(.945,.965,esp))*(1.-.75*eJunta)*vec3(1.15,1.06,.86);
    float face=step(.9,vMix.z);outgoingLight=mix(outgoingLight,mix(vec3(1.02,.84,.62),vec3(1.35,.46,.1),uPressao*.8)*(.8+.2*topo),face*.9);` }, rQ = `
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.4,.41,.45)*(.7+.6*vMix.z),vMix.w);`, nQ = `
float esp=dot(normal,normalize(vec3(-.28,.4,.87))),liso=(1.-eJunta)*(1.-.55*vMix.x);outgoingLight*=mix(1.,mix(.7,1.1,smoothstep(-.1,.95,esp)),liso);outgoingLight+=diffuseColor.rgb*(.3*smoothstep(.8,.86,esp)+.5*smoothstep(.95,.965,esp))*liso;
    outgoingLight+=(diffuseColor.rgb*.9+.05)*quina*smoothstep(.35,.9,plano)*liso;`, hD = { base: `float eJunta=vMix.y*step(vMix.w,.1),mMar=smoothstep(.5,.6,vMix.x),mPed=step(.12,vMix.w)*step(vMix.w,.38),mMet=step(.38,vMix.w)*step(vMix.w,.62),mAce=step(.87,vMix.w);
    diffuseColor.rgb=mix(diffuseColor.rgb,uJunta,vMix.y);diffuseColor.rgb=mix(diffuseColor.rgb,vMix.y<.17?vec3(.27,.17,.18):vMix.y<.5?vec3(.4,.1,.13):vMix.y<.84?vec3(.03,.028,.04):vec3(.84,.77,.64),step(.62,vMix.w)*(1.-mAce));
    diffuseColor.rgb=mix(diffuseColor.rgb,uEnergia*vec3(.46,.5,.7)+vec3(.035),smoothstep(0.,.3,vMix.x)*(1.-mMar)*.86);
    diffuseColor.rgb*=vMix.z<.5?mix(.1,1.,vMix.z*2.):vMix.z*2.;`, luz: `
float esp=dot(normal,normalize(vec3(-.28,.4,.87)));outgoingLight*=mix(1.,mix(.66,1.08,smoothstep(-.1,.95,esp)),mMet);outgoingLight+=diffuseColor.rgb*(.4*smoothstep(.76,.83,esp)+.7*smoothstep(.93,.955,esp))*mMet*vec3(1.1,1.02,.86)+(diffuseColor.rgb*.8+.04)*quina*smoothstep(.35,.9,plano)*mMet;
    outgoingLight+=diffuseColor.rgb*(.2*smoothstep(.72,.8,esp)+.3*smoothstep(.93,.95,esp))*mPed;
    outgoingLight=mix(outgoingLight,mix(uEnergia*vec3(.32,.3,.46),mix(uEnergia,vec3(1.,.16,.9),.36)*.94,smoothstep(.6,.98,vMix.x))*(.86+.2*topo),mMar);
    outgoingLight=mix(outgoingLight,diffuseColor.rgb*(.72+.36*smoothstep(-.2,.8,esp))+vec3(.3)*smoothstep(.9,.93,esp),mAce);` }, sQ = { frag: "uniform vec3 uPano,uCarne;uniform float uPressao;", base: `float mt=vMix.w,mOu=step(.05,mt)*step(mt,.3),mPa=step(.55,mt)*step(mt,.75),mGe=step(.83,mt)*step(mt,.9),mAc=step(.9,mt),eJunta=max(step(.3,mt)*step(mt,.55),mPa);
    if(mt>.05&&mt<.09)diffuseColor.rgb=vec3(.44,.235,.065);else if(mt>.15&&mt<.3)diffuseColor.rgb=uRosto;else if(mt>.3&&mt<.36)diffuseColor.rgb=uCarne;else if(mt>.35&&mt<.45)diffuseColor.rgb=uJunta;else if(mt>.65&&mt<.75)diffuseColor.rgb=uPano;else if(mt>.75&&mt<.83)diffuseColor.rgb=mix(vec3(.4,.41,.44),vec3(.03,.034,.04),vMix.x);else if(mt>.83&&mt<.9)diffuseColor.rgb=vec3(.008,.13,.052);
    diffuseColor.rgb=mix(diffuseColor.rgb,BREU,smoothstep(.04,.96,vMix.x)*mPa);diffuseColor.rgb*=vMix.z<.5?mix(.14,1.,vMix.z*2.):mix(1.,1.75,vMix.z*2.-1.);`, luz: `vec3 nW=inverseTransformDirection(normal,viewMatrix);float plano=smoothstep(.12,1.02,.33+.38*normal.z+.62*nW.y-.14*normal.x),metal=1.-eJunta;outgoingLight*=mix(BAIXO,CIMA,plano);
    float quina=smoothstep(.9,1.,li),esp=dot(normal,normalize(vec3(-.28,.4,.87)));outgoingLight=mix(outgoingLight*(1.-.26*quina*(1.-plano)),outgoingLight*1.45+.05,quina*smoothstep(.45,.9,plano)*mix(.12,.3+.5*mOu,metal));
    outgoingLight*=mix(1.,mix(.7,1.08,smoothstep(-.1,.95,esp)),metal);outgoingLight+=diffuseColor.rgb*(.26*smoothstep(.78,.85,esp)+.46*smoothstep(.945,.965,esp))*metal*mix(vec3(1.),vec3(1.2,1.04,.76),mOu*OURO);
    outgoingLight+=vec3(.1,.5,.26)*(.2*smoothstep(.6,.72,esp)+1.2*smoothstep(.94,.955,esp))*mGe;
    outgoingLight=mix(outgoingLight,(mt<.96?mix(vec3(1.25,.2,.015)*(.7+.6*vMix.z)+vec3(0.,.5,.06)*max(0.,vMix.z-.5),uEnergia*1.25+.1,smoothstep(.04,.6,uPressao)):ACESO)*(.86+.2*topo)+(mt<.96?vec3(0.):vec3(.5,.62,.3)*smoothstep(.5,.95,vMix.z)),mAc);` }, iQ = { frag: "uniform vec3 uPano,uCarne;uniform float uPressao;uniform sampler2D uMarmore;", base: `float mt=vMix.w,mCo=step(.05,mt)*step(mt,.15),mPe=step(.15,mt)*step(mt,.25),mMa=step(.55,mt)*step(mt,.65),mSa=step(.85,mt)*step(mt,.95),mAc=step(.95,mt),mPl=step(.45,mt)*step(mt,.75)*(1.-mMa),eJunta=max(step(.25,mt)*step(mt,.95),mPe*.6);
    vec3 mm=texture2D(uMarmore,vPin).rgb;float mar=mPe+mMa,lg=smoothstep(.3,.72,mm.b),wv=mix(mix(.012,.15,lg),mix(.07,.36,lg),mMa)*smoothstep(0.,.8,vMix.x),af=fwidth(mm.r)*.7+.008,veia=(1.-smoothstep(wv-af,wv+af,mm.r))*mar*smoothstep(.05,.35,vMix.x),tin=(1.-smoothstep(wv+.02-af,wv+.035+af,mm.r))*mar*smoothstep(.05,.35,vMix.x);
    if(mCo>.5)diffuseColor.rgb=uRosto;else if(mPe>.5)diffuseColor.rgb=mix(uPano*(.8+.75*mm.g),diffuseColor.rgb*(.72+.5*mm.g),smoothstep(.5,.62,vMix.z+(mm.g-.5)*.26));else if(mt>.25&&mt<.35)diffuseColor.rgb=uJunta;else if(mt>.35&&mt<.45)diffuseColor.rgb=uCarne;else if(mMa>.5)diffuseColor.rgb*=mix(1.,.38+.34*mm.g,smoothstep(.1,.6,vMix.x));else if(mt>.65&&mt<.75)diffuseColor.rgb=uPano;else if(mt>.75&&mt<.85)diffuseColor.rgb=uCarne*.36;else if(mSa>.5)diffuseColor.rgb=vec3(.05,.022,.021);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.007,.007,.012),smoothstep(.04,.96,vMix.x)*mPl);diffuseColor.rgb*=vMix.z<.5?mix(.14,1.,vMix.z*2.):mix(1.,1.75,vMix.z*2.-1.);
    vec3 cVe=mix(uRosto,uCarne*.52,.62)*mix(.82,.6,mMa);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.34,tin);diffuseColor.rgb=mix(diffuseColor.rgb,cVe*(.8+.4*mm.g),veia);float mOu=max(mCo,veia);`, luz: `vec3 nW=inverseTransformDirection(normal,viewMatrix);float plano=smoothstep(.12,1.02,.33+.38*normal.z+.62*nW.y-.14*normal.x),metal=1.-eJunta;outgoingLight*=mix(BAIXO,CIMA,plano);
    float quina=smoothstep(.9,1.,li),esp=dot(normal,normalize(vec3(-.28,.4,.87)));outgoingLight=mix(outgoingLight*(1.-.26*quina*(1.-plano)),outgoingLight*1.45+.04,quina*smoothstep(.45,.9,plano)*mix(.1+.2*mPe,.34+.3*mCo,metal));
    outgoingLight*=mix(1.,mix(.72,1.08,smoothstep(-.1,.95,esp)),metal);outgoingLight+=diffuseColor.rgb*(.24*smoothstep(.78,.85,esp)+.42*smoothstep(.945,.965,esp))*max(metal*(1.-mPe),mSa)*mix(vec3(1.),vec3(1.2,1.04,.76),mCo);
    outgoingLight=mix(outgoingLight,mix(vec3(.14,.05,.02),uEnergia*(.94+.2*topo)+vec3(.24,.2,.1)*(1.-quina),vMix.x),mAc);` }, y1;
function cQ() {
  if (y1) return y1;
  let a46 = 384, e = 7, t = new Uint8Array(a46 * a46 * 4), o = 77, r = () => (o = o * 16807 % 2147483647) / 2147483647, n = (u) => u * u * (3 - 2 * u), s = (u) => {
    let d = Array.from({ length: u * u }, r);
    return (f, x) => {
      let M = f * u, R = x * u, _ = Math.floor(M), E = Math.floor(R), g = n(M - _), m = n(R - E), b = (h, v) => d[v % u * u + h % u];
      return (b(_, E) * (1 - g) + b(_ + 1, E) * g) * (1 - m) + (b(_, E + 1) * (1 - g) + b(_ + 1, E + 1) * g) * m;
    };
  }, i = Array.from({ length: e * e }, () => [0.1 + r() * 0.8, 0.1 + r() * 0.8, r()]), c = s(5), l = [s(11), s(11)], A = s(18), p = new Float32Array(27);
  for (let u = 0; u < a46; u++) for (let d = 0; d < a46; d++) {
    let f = (d + 0.5) / a46, x = (u + 0.5) / a46, M = f * e + (l[0](f, x) - 0.5) * 0.5, R = x * e + (l[1](f, x) - 0.5) * 0.5, _ = Math.floor(M), E = Math.floor(R), g = 9, m = 0, b = 0;
    for (let v = -1; v < 2; v++) for (let S = -1; S < 2; S++) {
      let L = i[(E + v + e) % e * e + (_ + S + e) % e], T = S + L[0] - (M - _), q = v + L[1] - (R - E), D = T * T + q * q;
      p[b++] = T, p[b++] = q, p[b++] = L[2], D < g && (g = D, m = b - 3);
    }
    let h = 0;
    for (b = 0; b < 27; b += 3) if (b !== m) {
      let v = p[b] - p[m], S = p[b + 1] - p[m + 1], L = Math.hypot(v, S), T = ((p[b] + p[m]) * v + (p[b + 1] + p[m + 1]) * S) / 2 / L;
      h += Math.exp(-T * 16);
    }
    t.set([Math.min(1, Math.max(0, -Math.log(h) / 16 + 0.03) * 2.2) * 255, (p[m + 2] * 0.6 + A(f, x) * 0.4) * 255, c(f, x) * 255, 255], (u * a46 + d) * 4);
  }
  return y1 = new cr(t, a46, a46), y1.wrapS = y1.wrapT = In, y1.magFilter = Qa, y1.minFilter = Sn, y1.generateMipmaps = true, y1.anisotropy = 4, y1.needsUpdate = true, y1;
}
var j3 = [["faixas", "Faixas de corrida"], ["tigre", "Tigrado"], ["metade", "Meio a meio"], ["desgaste", "Pontas gastas"], ["colmeia", "Colmeia"], ["camuflagem", "Camuflagem"], ["luvas", "Luvas e botas"], ["veios", "Veios de energia"]], k3 = [["fosco", "Fosco"], ["polido", "Polido"], ["perolado", "Perolado"], ["neon", "Neon"], ["ouro", "Ouro da Torre"]], gy = [["frajola", "Frajola"], ["tigrado", "Tigrado"], ["siames", "Siam\xEAs"], ["malhado", "Malhado"], ["pintado", "Pintado"]], rf = "#e8ecf2", lQ = `varying vec3 vP0;uniform float uPadrao,uAcabado;uniform vec3 uTinta2,uEnergia;uniform sampler2D uPintura;
  float padrao(vec3 p){float x=p.x-.01,a=abs(x);vec2 q=vec2(p.x+p.z*.6,p.y+p.z*.3);float n=texture2D(uPintura,q*.62).r;
    if(uPadrao>8.5){float m=n-.5,g=abs(p.x); // pelagens do gato, medidas nele sentado
      if(uPadrao<9.5)return max(max(step(p.y,.105+m*.06)*step(-.3,p.z),step(.25+.35*abs(p.x)+m*.05,p.z)*step(p.y,.6)),max(step(.3,p.z)*step(p.y,.79-g*.7+m*.03)*step(.6,p.y),step(p.z,-.3)*step(.24,p.y)));
      if(uPadrao<10.5){float l=sin((p.z<-.27?p.y*1.4-p.x:p.y>.62?p.y*.55-g*1.1+p.z*.4:p.z*.75-p.y*.75-g*.3)*70.+m*5.);return step(.25,l)*step(p.y>.62?.72:.09,p.y)*step(p.z,p.y>.62?.4:.24);}
      if(uPadrao<11.5)return 1.-max(max(step(p.y,.15+m*.05),step(p.z,-.3)),step(.68,p.y)*max(step(.335-m*.05,p.z),step(.945+m*.03,p.y)));
      if(uPadrao<12.5)return step(.12,texture2D(uPintura,q*1.05+.31).r-.42);
      vec2 u=q*9.,f=floor(u);float d=9.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){vec2 c=f+vec2(float(i),float(j)),h=fract(sin(vec2(dot(c,vec2(127.1,311.7)),dot(c,vec2(269.5,183.3))))*43758.5)*.7+.15;d=min(d,length(c+h-u));}return step(d,.3)*step(.14,d+step(.6,fract(f.x*.37+f.y*.61)));}
    if(uPadrao<1.5)return a<.46?step(.02,a)*step(a,.075):step(abs(p.z+.075),.03);
    if(uPadrao<2.5)return step(.34,sin((p.y-a*.42+(n-.5)*.16)*34.));
    if(uPadrao<3.5)return step(0.,x);
    if(uPadrao<4.5){float h=a>.46?1.-(a-.46)/.85:p.y/1.9;return step(h,.36+(n-.5)*.75);}
    if(uPadrao<5.5){vec2 s=vec2(1.,1.7320508),u=q*9.,b=mod(u,s)-.5*s,c=mod(u+.5*s,s)-.5*s,g=abs(dot(b,b)<dot(c,c)?b:c);return step(.41,max(dot(g,vec2(.5,.8660254)),g.x));}
    if(uPadrao<6.5)return step(.54,n);
    if(uPadrao<7.5)return max(step(.84,a),step(p.y,.66)*step(a,.5));
    vec2 g=q*5.2+(n-.5)*.7,f=floor(g);float d1=9.,d2=9.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){vec2 c=f+vec2(float(i),float(j)),h=fract(sin(vec2(dot(c,vec2(127.1,311.7)),dot(c,vec2(269.5,183.3))))*43758.5);float d=length(c+h-g);if(d<d1){d2=d1;d1=d;}else d2=min(d2,d);}return 1.-smoothstep(.02,.07,d2-d1);}
  `, AQ = `float ref=dot(normal,normalize(vec3(-.3,.42,.85)));
  if(uAcabado<1.5)outgoingLight=outgoingLight*mix(.72,1.08,smoothstep(-.1,.9,ref))+(diffuseColor.rgb*.7+.1)*(.32*smoothstep(.8,.86,ref)+.6*smoothstep(.945,.965,ref));
  else if(uAcabado<2.5)outgoingLight=mix(outgoingLight,outgoingLight*(.75+.75*cos(6.2832*(borda*1.15+vec3(0.,.33,.67))))+vec3(.06),.72*smoothstep(.02,.6,borda))+.16*smoothstep(.9,.93,ref);
  else if(uAcabado<3.5)outgoingLight=outgoingLight*.62+uEnergia*(.95*smoothstep(.45,.85,borda)+.05);
  else{float l=dot(outgoingLight,vec3(.3,.59,.11));outgoingLight=mix(mix(vec3(.13,.05,.02),vec3(.62,.3,.06),smoothstep(.0,.16,l)),vec3(1.,.72,.22),smoothstep(.12,.55,l))+vec3(1.,.9,.6)*(.18*smoothstep(.8,.86,ref)+.5*smoothstep(.945,.965,ref));}`, X3 = new it({ color: 723987, side: Tt, fog: false });
X3.onBeforeCompile = (a46) => {
  a46.vertexShader = a46.vertexShader.replace("#include <begin_vertex>", "float dist=-(modelViewMatrix*vec4(0.,1.3,0.,1.)).z;vec3 transformed=position+normal*clamp(dist*.0017,.0055,.02);").replace("#include <project_vertex>", `#include <project_vertex>
vec4 frente=projectionMatrix*vec4(mvPosition.xyz+vec3(0.,0.,.003),1.);gl_Position.z=frente.z/frente.w*gl_Position.w;`);
};
X3.customProgramCacheKey = () => "linha";
var L1;
function pQ() {
  if (L1) return L1;
  let a46 = 256, e = new Uint8Array(a46 * a46 * 4), t = 41, o = () => (t = t * 16807 % 2147483647) / 2147483647, r = (A) => A * A * (3 - 2 * A), n = (A, p) => {
    let u = Array.from({ length: A * p }, o);
    return (d, f) => {
      let x = d * A, M = f * p, R = Math.floor(x), _ = Math.floor(M), E = r(x - R), g = r(M - _), m = (b, h) => u[h % p * A + b % A];
      return (m(R, _) * (1 - E) + m(R + 1, _) * E) * (1 - g) + (m(R, _ + 1) * (1 - E) + m(R + 1, _ + 1) * E) * g;
    };
  }, s = 7, i = Array.from({ length: s * s }, () => [o(), o()]), c = [n(4, 4), n(9, 9), n(26, 26)], l = [n(3, 64), n(7, 110)];
  for (let A = 0; A < a46; A++) for (let p = 0; p < a46; p++) {
    let u = (p + 0.5) / a46, d = (A + 0.5) / a46, f = u * s, x = d * s, M = Math.floor(f), R = Math.floor(x), _ = 9, E = 9;
    for (let g = -1; g < 2; g++) for (let m = -1; m < 2; m++) {
      let b = i[(R + g + s) % s * s + (M + m + s) % s], h = Math.hypot(M + m + b[0] - f, R + g + b[1] - x);
      h < _ ? (E = _, _ = h) : E = Math.min(E, h);
    }
    e.set([Math.min(1, (E - _) * 1.6) * 255, (c[0](u, d) * 0.55 + c[1](u, d) * 0.3 + c[2](u, d) * 0.15) * 255, (l[0](u, d) * 0.6 + l[1](u, d) * 0.4) * 255, 255], (A * a46 + p) * 4);
  }
  return L1 = new cr(e, a46, a46), L1.wrapS = L1.wrapT = In, L1.magFilter = Qa, L1.minFilter = Sn, L1.generateMipmaps = true, L1.anisotropy = 4, L1.needsUpdate = true, L1;
}
var hy = { base: `vec4 g=vVeio;float eJunta=vMix.y;vec2 mc=vec2(g.x+g.w,g.y+g.z*.7);
    float mn=clamp((texture2D(uMadeira,mc*vec2(1.1,2.1)).g-.5)*2.3+.5,0.,1.),ml=texture2D(uMadeira,mc*vec2(.55,.8)+.3).g,fi=texture2D(uMadeira,mc*vec2(.7,1.9)).b;
    float an=(length(g.yz*vec2(1.,1.12))+(ml-.5)*.085)*50.+g.w*9.,la=fwidth(an),tr=abs(fract(an)-.5)*2.,gr=.8-.28*texture2D(uMadeira,mc*.9+.6).g+(fi-.5)*.3;
    float anel=mix(smoothstep(gr-la,gr+la,tr),.24,smoothstep(.5,1.3,la));
    vec3 lisa=mix(diffuseColor.rgb,uJunta,eJunta);lisa*=mix(vec3(1.04,1.03,1.),vec3(.66,.56,.47),anel*mix(1.,.6,eJunta))*(.88+.24*fi)*mix(1.06,.9,smoothstep(.46,.54,ml));
    float cm=vMix.x-mn*.8-.1,cob=smoothstep(-.012,.012,cm);vec2 cv=mc*vec2(.8,3.6);float pl=texture2D(uMadeira,cv).r,pf=texture2D(uMadeira,mc*vec2(2.1,7.5)+.4).r;
    vec3 cas=uRosto*(pl<.13?.3:pl<.34?.7:pf<.16?.78:1.12)*(.84+.32*mn);
    lisa*=1.-.42*smoothstep(-.09,0.,cm);cas=mix(cas,uRosto*1.5+.08,1.-smoothstep(.0,.035,cm));
    diffuseColor.rgb=mix(lisa,cas,cob);diffuseColor.rgb*=vMix.z<.5?mix(.1,1.,vMix.z*2.):vMix.z*2.;`, cor: "vec3 pin=texture2D(uPintura,vRep.xy*1.15+vRep.z*vec2(.83,.41)).rgb;diffuseColor.rgb*=mix(.82,1.18,pin.r);" }, af = "vec3 pin=texture2D(uPintura,vRep.xy*1.3+vRep.z*vec2(.83,.41)).rgb;diffuseColor.rgb*=mix(.86,1.14,pin.r);", uQ = `
float esp=dot(normal,normalize(vec3(-.28,.4,.87)));outgoingLight*=mix(.68,1.1,smoothstep(-.1,.95,esp));outgoingLight+=diffuseColor.rgb*(.34*smoothstep(.78,.85,esp)+.6*smoothstep(.94,.96,esp))+(diffuseColor.rgb*.7+.05)*quina*smoothstep(.35,.9,plano);`, dQ = { metal: { cor: af, luz: uQ }, corda: { cor: `${af}vec4 g=vVeio;float tw=fract(g.x*30.+atan(g.z,g.y)*.318+g.w*5.),tw2=abs(tw-.5)*2.;diffuseColor.rgb*=mix(.42,1.12,smoothstep(.95,.55,tw2))*(.9+.2*step(.5,tw));` }, folha: { cor: "vec4 g=vVeio;float mn=texture2D(uMadeira,vec2(g.x+g.w,g.y)*2.4).g,nv=abs(g.y);diffuseColor.rgb*=(.8+.42*mn)*mix(1.,1.32,1.-smoothstep(.003,.006,nv))*(1.-.2*step(.8,fract((g.x-nv*.9)*26.)));", luz: `
outgoingLight=mix(outgoingLight,diffuseColor.rgb*(.78+.5*topo),.45);` }, musgo: { cor: "float mn=texture2D(uMadeira,vRep.xy*2.6+vRep.z*vec2(1.9,1.3)).g,mf=texture2D(uMadeira,vRep.xy*4.1+vRep.z*2.7).r;diffuseColor.rgb*=(mn>.54?1.22:mn>.44?1.:.76)*(mf<.16?.72:1.);", luz: `
outgoingLight=mix(outgoingLight,diffuseColor.rgb*(.66+.6*topo),.4);` }, limo: { cor: "float cl=texture2D(uMadeira,vRep.xy*1.5+vRep.z*vec2(1.1,.8)).g-.5;if(cl<0.)discard;float mn=texture2D(uMadeira,vRep.xy*2.6+vRep.z*vec2(1.9,1.3)).g,mf=texture2D(uMadeira,vRep.xy*4.1+vRep.z*2.7).r;diffuseColor.rgb*=(mn>.54?1.22:mn>.44?1.:.76)*(mf<.16?.72:1.)*(cl<.012?.55:1.);", luz: `
outgoingLight=mix(outgoingLight,diffuseColor.rgb*(.66+.6*topo),.4);` }, pano: { cor: af + "diffuseColor.rgb*=.93+.14*step(.5,fract(vRep.y*9.+pin.g*2.));" }, couro: { cor: af + "diffuseColor.rgb*=.8+.4*texture2D(uMadeira,vRep.xy*3.1+vRep.z*1.7).g;" }, osso: { cor: `${af}vec4 g=vVeio;float fi=texture2D(uMadeira,vec2(g.x+g.w,g.y+g.z*.7)*vec2(1.1,2.6)).b;diffuseColor.rgb*=fi>.62?.8:1.04;` }, papel: { cor: "diffuseColor.rgb*=.96;", luz: `
outgoingLight=max(outgoingLight,diffuseColor.rgb*.62);` }, cristal: { cor: "", luz: `
float fc=dot(normal,normalize(vec3(-.35,.5,.79))),dn=clamp(vVeio.x*1.6+.45,0.,1.);outgoingLight=diffuseColor.rgb*mix(.34,1.12,smoothstep(-.35,.75,fc))*(.7+.6*dn)+vec3(1.)*.5*step(.9,fc)+diffuseColor.rgb*.75*pow(borda,2.)+(diffuseColor.rgb*.4+.35)*quina*.55;` }, lava: { cor: af, luz: `
vec2 lv=vRep.xy*1.35+vRep.z*vec2(.9,.6);float fe=texture2D(uMadeira,lv).r,fq=texture2D(uMadeira,lv*.6+.3).g;fe=1.-smoothstep(.05,.13,fe+.09*step(fq,.42));outgoingLight=mix(outgoingLight*(1.-.35*smoothstep(.3,.1,texture2D(uMadeira,lv).r)),uEnergia*1.2+.08,fe);` }, membrana: { cor: "float nv=texture2D(uMadeira,vec2(vVeio.x*1.3+vVeio.w,(vVeio.y+vVeio.z)*2.3)).r;diffuseColor.rgb*=nv<.14?.34:.85+.4*nv;", luz: `
outgoingLight=mix(outgoingLight,diffuseColor.rgb*(.85+.4*topo),.55);` } }, Tv = { madeira: { baixo: ".5,.49,.53", cima: "1.5,1.49,1.44", borda: ".5*topo*(1.-.4*vMix.y)" }, pedra: { baixo: ".31,.335,.4", cima: "1.72,1.7,1.55", borda: ".8*topo*(1.-.7*vMix.y)" }, quitina: { baixo: ".31,.335,.4", cima: "1.72,1.7,1.55", borda: ".8*topo*(1.-.7*vMix.y)" }, pintado: { baixo: ".74,.76,.8", cima: "1.6,1.62,1.5", borda: ".3*topo*(1.-.6*eJunta)" }, magma: { baixo: ".72,.72,.8", cima: "1.5,1.5,1.44", borda: ".3*topo*(1.-.6*eJunta)*(1.-smoothstep(.1,.5,calor))" }, estopa: { baixo: ".8,.78,.82", cima: "1.42,1.4,1.34", borda: ".07*topo*(1.-.5*eJunta)*(1.-smoothstep(.1,.5,calor))" }, fossil: { baixo: ".7,.69,.74", cima: "1.5,1.48,1.42", borda: ".16*topo*(1.-.5*eJunta)*(1.-smoothstep(.1,.5,calor))" }, peste: { baixo: ".74,.73,.8", cima: "1.44,1.42,1.38", borda: ".14*topo*(1.-.5*eJunta)*(1.-smoothstep(.1,.5,calor))" }, tempestade: { baixo: ".66,.68,.76", cima: "1.4,1.5,1.62", borda: ".2*topo*(1.-.5*eJunta)*(1.-smoothstep(.1,.5,calor))" }, almas: { baixo: ".68,.66,.76", cima: "1.46,1.44,1.54", borda: ".22*topo*(1.-.5*eJunta)*(1.-smoothstep(.1,.5,calor))" }, kaelen: { baixo: ".72,.71,.75", cima: "1.3,1.29,1.28", borda: ".16*topo*(1.-.5*eJunta)*(1.-.9*kBr)*(1.-smoothstep(.1,.5,calor))" }, colosso: { baixo: ".7,.68,.74", cima: "1.34,1.32,1.28", borda: ".18*topo*(1.-smoothstep(.1,.5,calor))" }, espectro: { baixo: ".86,.82,.96", cima: "1.72,1.66,1.74", borda: "vec3(.2,.17,.27)*topo*(1.-smoothstep(.1,.5,calor))" }, vael: { baixo: ".72,.71,.76", cima: "1.44,1.42,1.42", borda: ".16*topo*(1.-.5*eJunta)*(1.-smoothstep(.1,.5,calor))" }, eclipse: { baixo: ".68,.66,.72", cima: "1.5,1.46,1.42", borda: ".2*topo*(1.-.5*eJunta)*(1.-smoothstep(.1,.5,calor))" }, aco: { baixo: ".5,.495,.54", cima: "1.62,1.59,1.53", borda: ".26*topo*(1.-.7*vMix.y)" }, latao: { baixo: ".31,.335,.4", cima: "1.5,1.45,1.36", borda: ".42*topo*(1.-.6*vMix.y)" }, lamina: { baixo: ".31,.335,.4", cima: "1.46,1.46,1.44", borda: ".3*topo*(1.-.7*vMix.y)" }, imperio: { baixo: ".46,.45,.5", cima: "1.66,1.62,1.54", borda: ".24*topo*(1.-.7*eJunta)" }, terno: { baixo: ".52,.52,.62", cima: "1.62,1.58,1.5", borda: ".26*topo*(1.-.5*eJunta)" }, pelo: { baixo: ".5,.44,.55", cima: "1.46,1.42,1.5", borda: ".26*topo*(1.-.55*vMix.y)*(1.-smoothstep(.4,.6,vMix.x))" } }, fD = { madeira: "0.,0.,.5,0.", casca: "1.,0.,.5,0.", cerne: "0.,1.,.5,0.", pedra: "0.,0.,.5,0.", quitina: "0.,0.,.5,0.", aco: "0.,0.,.5,0.", latao: ".36,0.,.5,.3", lamina: "0.,0.,.5,0.", imperio: "0.,0.,.5,0.", terno: "0.,0.,.5,0.", pelo: "0.,0.,.5,0.", magma: "0.,0.,.5,0.", estopa: "0.,.5,.5,0.", fossil: "0.,0.,.5,0.", peste: "0.,0.,.5,0.", tempestade: "0.,0.,.5,0.", eclipse: "0.,0.,.5,0.", almas: "0.,0.,.5,0.", kaelen: "0.,0.,.5,0.", colosso: "0.,0.,.5,0.", vael: "0.,.5,.5,0." };
function $3(a46, e, t, o = null) {
  let r = a46.material, n = !!o, s = new Er({ color: r.color, map: r.map, vertexColors: !!a46.geometry.attributes.color, gradientMap: qv, side: r.map || n && !/folha|pano|membrana|papel/.test(o) ? Gr : Tt });
  s.map && (s.map.anisotropy = 8);
  let i = !n && r.emissiveMap && !!a46.geometry.attributes._folha;
  i && (r.emissiveMap.colorSpace = _c, r.emissiveMap.anisotropy = 8, r.emissiveMap.needsUpdate = true);
  let c = !n && dD.test(t.corpo), l = Tl[t.corpo] || of, A = c && !!a46.geometry.attributes.chama, p = i && !c ? Tv.pintado : n && dD.test(t.corpo) ? Tv.pedra : Tv[t.corpo], u = o === "corpo" ? t.corpo : /^(casca|cerne)$/.test(o) ? "madeira" : n ? Tv[o] ? o : null : t.corpo, d = u ? null : dQ[o], f = u === "madeira", x = u && !f, M = u === "latao", R = u === "lamina", _ = u === "pelo", E = u === "terno", g = E || u === "imperio", m = /^(aco|imperio|terno)$/.test(t.corpo), b = E ? iQ : sQ, h = x && (n || !!a46.geometry.attributes._mistura), v = !!a46.geometry.attributes.rosto, S = n && `vMix=vec4(${fD[o === "corpo" ? u : o] || fD.pedra});`, L = f || n;
  return s.onBeforeCompile = (T) => {
    Object.assign(T.uniforms, { uPadrao: n ? hQ : t.padrao, uTinta2: t.tinta2, uAcabado: t.acabado, uEnergia: t.energia, uFrio: t.frio, uQuente: t.quente, uRosto: t.rosto, uSombra: t.sombra, uJunta: t.junta, uAceso: t.aceso, uAcende: t.acende, uAcendeK: t.acendeK, uOnda: t.onda, uBreu: t.breu, uPintura: { value: tQ() }, uMadeira: { value: pQ() } }), i && (T.uniforms.uFolha = { value: r.emissiveMap }), c && (T.uniforms.uPressao = t.pressao, T.uniforms.uChama = t.chama, t.corpo === "kaelen" && (T.uniforms.uPano = t.pano, T.uniforms.uCarne = t.carne)), M && (T.uniforms.uPatina = { value: oQ() }, T.uniforms.uPressao = t.pressao), g && (T.uniforms.uPano = t.pano, T.uniforms.uCarne = t.carne, T.uniforms.uPressao = t.pressao, E && (T.uniforms.uMarmore = { value: cQ() }));
    let q = `attribute float tom;varying float vTom,vAlt,vRosto;varying vec3 vP0,vRep;varying vec4 vMix;${v ? "attribute float rosto;" : ""}${x ? `varying vec2 vPin;${n ? "" : "attribute vec2 uv1;"}` : ""}${!n && (h || f) ? "attribute vec4 _mistura;" : ""}${L ? "attribute vec4 _veio;varying vec4 vVeio;" : ""}${n ? "attribute vec3 aresta;varying vec3 vAre;" : ""}${i ? "attribute vec4 _folha;attribute vec2 _folhak;varying vec4 vFolha;varying vec2 vFolhaK;" : ""}${A ? "attribute vec2 chama;attribute vec3 sobe;uniform vec4 uChama;varying vec2 vChama;" + my : ""}`;
    T.vertexShader = T.vertexShader.replace("#include <common>", `#include <common>
` + q).replace("#include <begin_vertex>", `#include <begin_vertex>
      vTom=tom;vAlt=position.y;vP0=vRep=position;vRosto=${v ? "rosto" : "0."};${S || (h || f ? "vMix=_mistura;" : "vMix=vec4(0.,0.,.5,0.);")}${x ? n ? "vPin=position.xy*1.1+position.z*vec2(.83,.41);" : "vPin=uv1;" : ""}${L ? "vVeio=_veio;" : ""}${n ? "vAre=aresta;" : ""}${i ? "vFolha=_folha;vFolhaK=_folhak;" : ""}${A ? "vChama=chama;" + uD.vert : ""}`), c && l.vert && (T.vertexShader = T.vertexShader.replace("#include <project_vertex>", `#include <project_vertex>
` + l.vert));
    let D = f ? n ? "vec3 corP=diffuseColor.rgb;" + hy.base.replace(/uRosto|uJunta/g, "corP") : hy.base : M ? dy.base : _ ? hD.base : g ? b.base.replace("BREU", t.aco ? "vec3(.027,.036,.062)" : "vec3(.016,.017,.017)") : c ? (i ? l.folha : l.nua) + l.base + (A ? uD.cor : "") : i ? uy.folha + uy.base : h ? pD.base : n ? "float eJunta=0.;" : "float eJunta=step(1.5,vRosto)*step(vRosto,2.5);diffuseColor.rgb=mix(mix(diffuseColor.rgb,uRosto,step(.5,vRosto)),uJunta,eJunta);diffuseColor.rgb*=1.-.86*step(2.5,vRosto);", w = f ? hy.cor : i ? `vec3 antes=diffuseColor.rgb;${py.cor}diffuseColor.rgb=mix(diffuseColor.rgb,antes,cobre*.9);${c ? "" : uy.poros}` : x ? py.cor + (R ? rQ : h && !M && !_ && !g && !c ? pD.poros : "") : d.cor;
    T.fragmentShader = T.fragmentShader.replace("#include <common>", `#include <common>
${lQ}varying float vTom,vRosto,vAlt;varying vec3 vRep;varying vec4 vMix;uniform vec3 uFrio,uQuente,uRosto,uSombra,uJunta,uAcende;uniform float uAceso,uAcendeK,uOnda,uBreu;uniform sampler2D uMadeira;${x ? "varying vec2 vPin;" : ""}${L ? "varying vec4 vVeio;" : ""}${n ? "varying vec3 vAre;" : ""}${i ? "varying vec4 vFolha;varying vec2 vFolhaK;uniform sampler2D uFolha;" : ""}${M ? dy.frag : g ? b.frag : c ? (A ? "varying vec2 vChama;" : "") + of.frag + (l.frag && l !== of ? l.frag : "") : ""}`).replace("#include <map_fragment>", `${n ? "float mq=min(vAre.x,min(vAre.y,vAre.z)),li=mix(.918,1.,1.-smoothstep(.0025,.006,mq));" : i ? "float li=mix(texture2D(map,vMapUv).r,.93,vFolhaK.y);" : "float li=texture2D(map,vMapUv).r;"}${D}${w}
diffuseColor.rgb*=${f ? ".93+.14*vTom" : i ? ".94+.12*vTom" : x ? ".86+.28*vTom" : ".9+.18*vTom"};
float pinta=0.;if(uPadrao>.5){pinta=padrao(vP0)*(1.-eJunta);if(uPadrao<7.5||uPadrao>8.5)diffuseColor.rgb=mix(diffuseColor.rgb,uTinta2*(.72+.3*vTom)*mix(.82,1.12,texture2D(uPintura,vP0.xy*1.15+vP0.z*vec2(.83,.41)).r)${f ? "*(1.-.3*anel)" : l !== of && i ? "*clamp(tm,.3,1.7)" : ""},pinta);}`).replace("#include <opaque_fragment>", `vec3 V0=normalize(vViewPosition);float borda=1.-abs(dot(V0,normal)),topo=clamp(normal.y*.75+.4,0.,1.);
        float lado=0.;
        #if NUM_DIR_LIGHTS > 0
        lado=smoothstep(-.15,.35,dot(normalize(normal.xz+1e-4),normalize(directionalLights[0].direction.xz+1e-4)));
        #endif
        ${(t.corpo === "madeira" ? aQ : g ? b.luz : py.luz).replace("BAIXO", `vec3(${p.baixo})`).replace("CIMA", `vec3(${p.cima})`).replace("OURO", t.aco ? "step(mt,.09)" : "1.").replace("ACESO", t.aco ? "mix(uEnergia*vec3(.16,.18,.26),uEnergia*1.05+.08,clamp(vMix.x*(.12+1.8*uPressao),0.,1.15))*mix(.62,1.3,plano)" : "mix(vec3(.12,.045,.02),uEnergia*1.05+.08,vMix.x)")}${M ? dy.luz : R ? nQ : _ ? hD.luz : ""}
        outgoingLight+=diffuseColor.rgb*${m ? "vec3(.14,.15,.22)" : _ ? "mix(vec3(.13,.08,.2),uSombra,.2)" : t.corpo === "madeira" ? "mix(vec3(.1,.11,.2),uSombra,.3)" : "uSombra"}*(1.-topo);
        ${t.corpo === "fossil" ? "outgoingLight+=uEnergia*uAceso*.3*smoothstep(.72,1.,borda);" : c ? "outgoingLight+=uEnergia*uAceso*(.62*smoothstep(.45,.95,borda)+.08*eJunta);" : g ? `outgoingLight+=${t.aco ? "uEnergia*1.1" : "vec3(1.15,.62,.14)"}*uAceso*(${t.aco ? ".35*smoothstep(.72,1.,borda)" : ".5*smoothstep(.4,.95,borda)+.4*mOu"});` : "outgoingLight=mix(outgoingLight,vec3(1.35,.4,.06),.85*uAceso*eJunta);"}
        ${n ? "" : `if(uAcendeK>.001){float faixaA=uOnda<0.?1.:exp(-pow((vAlt-uOnda)/.22,2.));outgoingLight=mix(outgoingLight,uAcende*(.75+.45*topo),uAcendeK*faixaA*${f ? "anel*(1.-cob)" : t.aco ? "clamp(smoothstep(.25,.7,vMix.x)+.45*smoothstep(.66,1.,borda),0.,1.)*.85" : g ? "mOu*.75" : c ? "smoothstep(.2,.6,calor)*.8" : "smoothstep(.25,.7,vMix.x)"});}`}
        ${t.corpo === "quitina" ? "outgoingLight*=vec3(.84,1.07,1.12);" : ""}
        outgoingLight+=mix(uFrio,uQuente,lado)*smoothstep(.42,.86,borda)*${p.borda};${c ? l.luz : d?.luz || ""}
        if(uPadrao>7.5&&uPadrao<8.5)outgoingLight=mix(outgoingLight,uEnergia*1.25+.12,pinta);
        if(uAcabado>.5){${d && o !== "metal" ? "" : AQ}}
        if(uBreu>.001)outgoingLight=mix(outgoingLight,outgoingLight*.007+uEnergia*.22*smoothstep(.66,.98,borda)${c ? "*.4+lume" : ""},uBreu);
        #include <opaque_fragment>`);
  }, s.customProgramCacheKey = () => ["tinta", t.corpo, t.aco, o, v, h, i, A].join(), s;
}
var hQ = { value: 0 }, wv = (a46, e, t, o, r = 790040) => {
  let n = new it({ color: r, side: Pt, fog: false });
  return n.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>
attribute vec3 suave;`).replace("#include <begin_vertex>", `float dist=-(modelViewMatrix*vec4(0.,1.3,0.,1.)).z;vec3 transformed=position+suave*clamp(dist*${e},${a46},${t});`).replace("#include <project_vertex>", `#include <project_vertex>
vec4 atras=projectionMatrix*vec4(mvPosition.xyz-vec3(0.,0.,${o}),1.);gl_Position.z=atras.z/atras.w*gl_Position.w;`);
  }, n.customProgramCacheKey = () => "traco" + [a46, e, t, o], n;
}, nf = wv(".004", ".0013", ".016", ".0"), Y3 = wv(".0085", ".0034", ".038", ".3"), mD = wv(".0016", ".0007", ".008", ".0", 5919846), gD = wv(".0018", ".0007", ".007", ".0", 1182216), panoBk = wv(".004", ".0013", ".016", ".09");
function by(a46, e) {
  let t = new it({ color: 16777215, transparent: true, depthWrite: false, blending: Wr, fog: false });
  return t.onBeforeCompile = (o) => {
    o.uniforms.uEnergia = a46.energia, o.uniforms.uForca = a46.forca, o.vertexShader = o.vertexShader.replace("#include <common>", `#include <common>
attribute vec3 suave;varying vec3 vS,vP;`).replace("#include <begin_vertex>", `vec3 transformed=position+suave*${e};`).replace("#include <beginnormal_vertex>", "vec3 objectNormal=suave;").replace("#include <fog_vertex>", `#include <fog_vertex>
vec3 oN=suave;
#ifdef USE_SKINNING
oN=(skinMatrix*vec4(oN,0.)).xyz;
#endif
vS=normalize(normalMatrix*oN);vP=mvPosition.xyz;`), o.vertexShader = o.vertexShader.replace("#include <skinbase_vertex>", "#include <skinbase_vertex>").replace("#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )", "#if 1"), o.fragmentShader = o.fragmentShader.replace("#include <common>", `#include <common>
varying vec3 vS,vP;uniform vec3 uEnergia;uniform float uForca;`).replace("#include <opaque_fragment>", "float q=max(0.,dot(normalize(vS),normalize(-vP)));gl_FragColor=vec4(uEnergia*pow(q,2.)*.5*uForca,1.);");
  }, t.customProgramCacheKey = () => "halo" + e, t;
}
var vy = (a46) => {
  let e = Math.sin(a46 * 127.1 + 11.7) * 43758.5453;
  return e - Math.floor(e);
}, bD = (() => {
  let e = [[0.34, 0], [1, 0.17], [0.8, 0.42], [0.42, 0.7], [0, 1]], t = [], o = [], r = (s, i) => {
    let [c, l] = e[s], A = (i + s % 2 * 0.5) / 5 * Math.PI * 2;
    return [Math.cos(A) * c, l, Math.sin(A) * c];
  }, n = (s, i, c, l) => {
    t.push(...s, ...i, ...c);
    let A = (s[1] + i[1] + c[1]) / 3;
    for (let p = 0; p < 3; p++) o.push(A, l);
  };
  for (let s = 0; s < 4; s++) for (let i = 0; i < 5; i++) {
    let c = [0.02, -0.07, 0.07, -0.1, 0][(s * 2 + i) % 5];
    n(r(s, i), r(s + 1, i), r(s, i + 1), c), s < 3 && n(r(s, i + 1), r(s + 1, i), r(s + 1, i + 1), c - 0.04);
  }
  return { P: new Z0(t, 3), D: new Z0(o, 2) };
})(), fQ = `attribute vec2 dado;attribute vec3 raiz,rumo;attribute vec4 jeito;attribute vec2 alto;uniform vec4 uChama;uniform vec3 uCima,uSobe;uniform float uForca;varying float vH;${my}
float ruido(float x){return fract(sin(x)*43758.5453);}
void main(){
  float s=abs(jeito.z)*(1.+.45*uChama.y)*uForca,c=uChama.x/jeito.y+jeito.x,k=fract(c),n=floor(c)*7.31+jeito.x*91.7,v=position.y,g=jeito.w+uChama.x*1.4,voo=length(rumo);
  vec3 pe=raiz+onda(raiz,alto,uSobe,uChama.xy),ac=vec3(ruido(n),ruido(n+1.7),ruido(n+3.9))-.5,cima=normalize(mix(rumo/voo,uCima,jeito.z<0.?1.:voo<.9?.4:.5+.45*k)),ea=normalize(cross(cima,vec3(.31,.17,.93))),eb=cross(cima,ea);
  vec2 r=mat2(cos(g),sin(g),-sin(g),cos(g))*position.xz;vec3 p;
  if(jeito.z<0.){ // brasa solta: um caco que sobe rodando
    float a=jeito.w+uChama.x*2.6+k*3.;p=raiz+cima*(k*(.42+.2*ac.y)+(v-.4)*s*1.5)+(ea*(r.x*s+cos(a)*(.02+.07*k))+eb*(r.y*s+sin(a)*(.02+.07*k)))*smoothstep(0.,.08,k)+ac*.07;
    p=mix(raiz+cima*(k*(.42+.2*ac.y))+ac*.07+(ea*cos(a)+eb*sin(a))*(.02+.07*k),p,(1.-k*k)*smoothstep(0.,.08,k));vH=.86-.36*k;
  }else if(voo<.9){ // ponta presa: cresce, balan\xE7a e volta a encolher, com o p\xE9 sempre dentro da massa
    float e=pow(sin(k*3.1416),.7),L=s*(.3+.7*e)*(1.+.3*ac.y),on=v*3.6-uChama.x*8.+jeito.w;
    p=pe+vec3(ac.x,0.,ac.z)*s*.3+cima*v*L+(ea*r.x+eb*r.y)*s*.27*(.35+.65*e)+(ea*sin(on)+eb*cos(on*.83+1.))*s*.14*v*v;vH=.8-.3*dado.x+dado.y+.12*uChama.y;
  }else{ // l\xEDngua: cresce presa, estica, fecha embaixo e se solta (a lasca, que voa mais longe, s\xF3 engrossa depois de solta)
    float cresce=smoothstep(0.,.34,k),solta=smoothstep(.46,1.,k),L=s*(.3+.7*cresce)*(1.+.35*ac.y)*(1.-.6*solta),W=s*.25*cresce*(1.-solta*solta)*mix(1.,smoothstep(-.05,.35,v),solta)*mix(1.,.2+.8*smoothstep(0.,.5,solta),step(1.5,voo)),on=v*4.6-uChama.x*10.+jeito.w;
    p=pe+vec3(ac.x,ac.y*.4,ac.z)*s*.4+cima*(s*.95*solta*solta*voo+v*L)+(ea*r.x+eb*r.y)*W+(ea*sin(on)+eb*cos(on*.83+1.))*s*.17*v*(.4+.7*k);vH=max(.47,.97-.46*dado.x-.4*k*k+dado.y+.05*uChama.y);
  }
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`, mQ = `uniform vec3 uEnergia;varying float vH;${fy}void main(){gl_FragColor=vec4(brasa(vH),1.);
#include <colorspace_fragment>
}`, up = class {
  constructor(e, t, o, r, n) {
    let s = r.length, i = this.g = new b1(), c = new Float32Array(s * 3), l = new Float32Array(s * 3), A = new Float32Array(s * 4), p = new Float32Array(s * 2);
    r.forEach(({ p: d, rumo: f, t: x, d: M, c: R, fase: _, brasa: E }, g) => {
      d.toArray(c, g * 3), R && p.set(R, g * 2), f.toArray(l, g * 3), A.set([(_ ?? g * 0.618 + vy(g) * 0.12) % 1, M * (0.85 + 0.3 * vy(g + 40)), (E ? -1 : 1) * x, vy(g + 80) * 6.283], g * 4);
    }), i.setAttribute("position", bD.P), i.setAttribute("dado", bD.D), i.setAttribute("raiz", new Lo(c, 3)), i.setAttribute("rumo", new Lo(l, 3)), i.setAttribute("jeito", new Lo(A, 4)), i.setAttribute("alto", new Lo(p, 2)), i.instanceCount = s, this.cima = new s0(0, 1, 0), this.forca = { value: 1 };
    let u = this.malha = new k0(i, new Wa({ vertexShader: fQ, fragmentShader: mQ, uniforms: { uChama: o.chama, uEnergia: o.energia, uCima: { value: this.cima }, uSobe: { value: n }, uForca: this.forca }, side: Tt }));
    u.name = "fogueira", u.frustumCulled = false, u.matrixAutoUpdate = false, u.matrix.copy(t), e.add(u);
  }
};
function xy(a46, e, t) {
  let o = a46.attributes.position, r = a46.attributes.skinIndex, n = a46.attributes.skinWeight, s = o.count, i = new Float32Array(s * 2), c = new Float32Array(s * 3), l = new s0(), A = new Uint8Array(s), p = t.map(() => [1 / 0, -1 / 0]), u = new Float32Array(s);
  for (let f = 0; f < s; f++) {
    let x = 0;
    for (let R = 0; R < 4; R++) if (n.getComponent(f, R) > 0) {
      let _ = t.findIndex((E) => E.de.test(e[r.getComponent(f, R)].name));
      _ >= 0 && (x = _);
    }
    A[f] = x;
    let M = u[f] = l.fromBufferAttribute(o, f).dot(t[x].cima);
    p[x][0] = Math.min(p[x][0], M), p[x][1] = Math.max(p[x][1], M);
  }
  let d = t.map(() => []);
  for (let f = 0; f < s; f++) {
    let x = A[f], [M, R] = p[x], _ = (u[f] - M) / Math.max(1e-4, R - M);
    i[f * 2] = _, i[f * 2 + 1] = u[f] - M, t[x].cima.toArray(c, f * 3);
    let E = 0;
    for (let g = 1; g < 4; g++) n.getComponent(f, g) > n.getComponent(f, E) && (E = g);
    d[x].push({ p: l.fromBufferAttribute(o, f).clone(), h: _, c: [_, u[f] - M], osso: e[r.getComponent(f, E)].name.replace(/^mixamorig:?/, "") });
  }
  return a46.setAttribute("chama", new et(i, 2)), a46.setAttribute("sobe", new et(c, 3)), d;
}
function vD(a46, e, t, o, r = () => true) {
  let n = a46.filter((i) => i.h >= t && i.h <= o && r(i)), s = [];
  if (!n.length) return s;
  for (s.push(n[Math.floor(n.length * 0.37)]); s.length < e; ) {
    let i = null, c = -1;
    for (let l of n) {
      let A = Math.min(...s.map((p) => p.p.distanceToSquared(l.p)));
      A > c && (c = A, i = l);
    }
    if (c < 1e-6) break;
    s.push(i);
  }
  return s;
}
var Ba = Math.PI / 180, Ao = Aa.clamp, Ar = Aa.lerp, W2 = (a46) => (a46 = Ao(a46, 0, 1), a46 * a46 * (3 - 2 * a46)), oa = (a46 = 0, e = 0, t = 0) => new s0(a46, e, t), Cv = oa(1), My = oa(0, 1), sf = oa(0, 0, 1), gQ = ["az", "el", "r", "c", "g", "p", "d", "f", "m", "s", "w", "cx", "cz"], bQ = ["x", "z", "y", "a", "p", "j", "w", "az", "el", "r", "pt", "t"], vQ = ["la", "le", "lg", "lp", "lw", "lR", "ld", "lb", "lx", "ls", "lt", "lo", "lv"], N2 = ["qx", "qy", "qz", "qi", "qg", "qt", "ti", "tg", "tt", "hi", "hg", "ht", "olho", ...["L", "R"].flatMap((a46) => gQ.map((e) => a46 + e)), ...vQ, ...["E", "D"].flatMap((a46) => bQ.map((e) => a46 + e))], T0 = Object.fromEntries(N2.map((a46, e) => [a46, e])), pr = N2.length, xD = N2.map((a46) => a46[0] === "q" ? "quadril" : /^t/.test(a46) ? "tronco" : /^h|olho/.test(a46) ? "cabeca" : /^[Ll]/.test(a46) ? "Left" : a46[0] === "R" ? "Right" : "pes"), Ry = T0.la, xQ = N2.map((a46) => /^(q|E|D)/.test(a46));
function Ty(a46, e = "L") {
  let t = {}, o = (r, n, s = "") => n && r.forEach((i, c) => {
    n[c] !== void 0 && (t[s + i] = n[c]);
  });
  o(["qx", "qy", "qz"], a46.q), o(["qi", "qg", "qt"], a46.qr), o(["ti", "tg", "tt"], a46.t), o(["hi", "hg", "ht"], a46.c), a46.olho !== void 0 && (t.olho = a46.olho);
  for (let r of ["L", "R"]) {
    let n = a46[r];
    Array.isArray(n) ? (o(["az", "el", "r", "c", "g", "p", "d"], n, r), t[r + "w"] = 0, r !== e ? t.lR = t.lo = 0 : t.lb = t.ls = 0) : n?.haste !== void 0 ? (t.lR = 1, t.lo = 0, t.ld = n.haste, n.c !== void 0 && (t[r + "c"] = n.c)) : n?.boca ? (t.lR = 0, t.lo = n.boca, n.c !== void 0 && (t[r + "c"] = n.c)) : n?.cabo !== void 0 ? (t.lb = 1, t.ls = 0, t.lx = n.cabo, n.c !== void 0 && (t[r + "c"] = n.c)) : n && (r !== e && (t.lR = 0), t[r + "w"] = 1, t[r + "cx"] = n.chao[0], t[r + "cz"] = n.chao[1], n.c !== void 0 && (t[r + "c"] = n.c)), a46["m" + r] !== void 0 && (t[r + "m"] = a46["m" + r]), a46["f" + r] !== void 0 && (t[r + "f"] = a46["f" + r]), a46["s" + r] !== void 0 && (t[r + "s"] = a46["s" + r]), a46["d" + r] !== void 0 ? t["dedos" + r] = a46["d" + r] : a46["m" + r] !== void 0 && (t["dedos" + r] = null);
  }
  a46.lan ? (o(["la", "le", "lg", "lp"], a46.lan), t.lw = 1) : a46.lan === null && (t.lw = 0), (a46.lan || a46.enfia !== void 0) && (t.lt = a46.enfia || 0), a46.bainha && (t.ls = 1, t.lb = 0), a46.saya !== void 0 && (t.lv = a46.saya);
  for (let [r, n] of [["pE", "E"], ["pD", "D"]]) {
    let s = a46[r];
    Array.isArray(s) ? (o(["x", "z", "a", "p", "j", "y"], s, n), t[n + "w"] = 0, s[5] === void 0 && (t[n + "y"] = 0), s[3] === void 0 && (t[n + "p"] = 0)) : s && (t[n + "w"] = 1, o(["az", "el", "r"], s.ar, n), t[n + "pt"] = s.ponta ?? 20, t[n + "t"] = s.dedos || 0, s.j !== void 0 && (t[n + "j"] = s.j));
  }
  return t;
}
var Af = Ty({ q: [0, 0.97, 0], qr: [0, 0, 0], t: [0, 0, 0], c: [0, 0, 0], olho: 1, L: [12, -78, 0.93, 20, 20, 0], R: [12, -78, 0.93, 20, 20, 0], mL: 1, mR: 1, fL: 0, fR: 0, sL: 0, sR: 0, pE: [0.02, 0, 8, 0, 4], pD: [0.02, 0, 8, 0, 4] });
for (let a46 of ["E", "D"]) Object.assign(Af, { [a46 + "az"]: 0, [a46 + "el"]: -60, [a46 + "r"]: 0.8, [a46 + "pt"]: 20 });
for (let a46 of ["L", "R"]) Object.assign(Af, { [a46 + "cx"]: 0.3, [a46 + "cz"]: 0.3 });
Object.assign(Af, { la: 0, le: 80, lg: 0, lp: 0, lw: 0, lR: 0, ld: 0.6, lb: 0, lx: 0, ls: 0, lt: 0, lo: 0, lv: 0 });
function qy(a46, e = Af) {
  let t = new Float32Array(pr);
  for (let o = 0; o < pr; o++) t[o] = a46[N2[o]] ?? e[N2[o]] ?? Af[N2[o]] ?? 0;
  return t;
}
function wy(a46, e, t) {
  let o = a46.map((p) => p[0]), r = o.length, n = a46.map((p) => p[1]), s = a46.map((p) => !!p[2]), i = Array.from({ length: r }, () => new Float32Array(pr));
  for (let p = 0; p < pr; p++) {
    let u = N2[p], d = u.slice(1), f = u[0], x = f === "E" || f === "D", M = f === "L" || f === "R", R = x && /^(az|el|r|pt)$/.test(d) ? 1 : x && /^(x|z|y|a|p)$/.test(d) ? 0 : M && /^(cx|cz)$/.test(d) ? 1 : M && /^(az|el|r)$/.test(d) ? 0 : null;
    for (let _ = 0; _ < r; _++) {
      let E = n[_][u];
      if (E === void 0 && R !== null && (n[_][f + "w"] ?? 0) !== R) for (let g = 1; g < r && E === void 0; g++) for (let m of [_ + g, _ - g]) E === void 0 && n[m] && (n[m][f + "w"] ?? 0) === R && (E = n[m][u] ?? e[u]);
      if (E === void 0 && f === "R" && /^(az|el|r|g|p|c)$/.test(d) && n[_].lR === 1) for (let g = 1; g < r && E === void 0; g++) for (let m of [_ + g, _ - g]) E === void 0 && n[m]?.lR === 0 && (E = n[m][u]);
      i[_][p] = E ?? e[u] ?? Af[u] ?? 0;
    }
  }
  let c = i.map(() => new Float32Array(pr)), l = i.map(() => new Float32Array(pr));
  for (let p = 0; p < pr; p++) for (let u = 0; u < r; u++) {
    let d = u ? (i[u][p] - i[u - 1][p]) / Math.max(1e-4, o[u] - o[u - 1]) : 0, f = u < r - 1 ? (i[u + 1][p] - i[u][p]) / Math.max(1e-4, o[u + 1] - o[u]) : 0, x = d * f > 0 ? 2 * d * f / (d + f) : 0;
    c[u][p] = s[u] ? d * 1.25 : x, l[u][p] = s[u] ? x * 0.4 : x;
  }
  let A = n.map((p) => ["L", "R"].map((u) => p["dedos" + u] === void 0 ? e["dedos" + u] ?? null : p["dedos" + u]));
  return { ts: o, val: i, ent: c, sai: l, n: r, guarda: t, dedos: A };
}
var ED = (a46, e) => {
  let t = 0;
  for (; t < a46.n - 1 && e > a46.ts[t]; ) t++;
  return a46.dedos[t];
};
function Cy(a46, e, t, o) {
  let r = 0, n = NaN, s = 1, i = 0, c, l, A, p, u, d, f = null;
  for (let x = 0; x < pr; x++) {
    if (xD[x] !== f) {
      f = xD[x];
      let M = Ao(e - (t?.[f] || 0), a46.ts[0], a46.ts[a46.n - 1]);
      if (M !== n) {
        for (n = M, r = 0; r < a46.n - 2 && M >= a46.ts[r + 1]; ) r++;
        let R = Math.min(r + 1, a46.n - 1);
        s = Math.max(1e-4, a46.ts[R] - a46.ts[r]), i = R === r ? 0 : (M - a46.ts[r]) / s;
        let _ = i * i, E = _ * i;
        A = 2 * E - 3 * _ + 1, p = -2 * E + 3 * _, u = E - 2 * _ + i, d = E - _, c = r, l = R;
      }
    }
    o[x] = a46.val[c][x] * A + a46.val[l][x] * p + (a46.sai[c][x] * u + a46.ent[l][x] * d) * s;
  }
  return o;
}
var a5 = { Spine: "Hips", Spine1: "Spine", Spine2: "Spine1", Neck: "Spine2", Head: "Neck" };
for (let a46 of ["Left", "Right"]) Object.assign(a5, { [a46 + "Shoulder"]: "Spine2", [a46 + "Arm"]: a46 + "Shoulder", [a46 + "ForeArm"]: a46 + "Arm", [a46 + "Hand"]: a46 + "ForeArm", [a46 + "UpLeg"]: "Hips", [a46 + "Leg"]: a46 + "UpLeg", [a46 + "Foot"]: a46 + "Leg", [a46 + "ToeBase"]: a46 + "Foot" });
var MQ = new Ia(), _1 = (a46, e, t, o) => a46.setFromEuler(MQ.set(e * Ba, t * Ba, o * Ba, "YXZ")), t5 = new qe(), ts = oa(), Ey = oa(), dp = (a46, e, t) => (ts.copy(t).addScaledVector(e, -t.dot(e)).normalize(), Ey.crossVectors(e, ts), a46.setFromRotationMatrix(t5.makeBasis(e, ts, Ey))), K3 = new Re(), zv = class {
  constructor(e, t = {}) {
    let o = (s) => e[s].clone();
    this.r = Object.fromEntries(Object.keys(e).map((s) => [s, o(s)]));
    let r = this.r, n = (s, i) => r[s].distanceTo(r[i]);
    this.cx = r.Hips.x, this.volume = t, this.W = {}, this.P = {};
    for (let s of ["Hips", ...Object.keys(a5)]) this.W[s] = new Re(), this.P[s] = oa();
    this.perna = {}, this.braco = {};
    for (let [s, i] of [["Left", 1], ["Right", -1]]) {
      let c = r[s + "ForeArm"].clone().sub(r[s + "Arm"]).normalize(), l = r[s + "Hand"].clone().sub(r[s + "ForeArm"]).normalize(), A = oa(0, -i, 0), p = n(s + "Arm", s + "ForeArm"), u = n(s + "ForeArm", s + "Hand");
      this.braco[s] = { a: p, b: u, L: p + u, eixo: l.clone(), iu: dp(new Re(), c, A).clone().invert(), if: dp(new Re(), l, A).clone().invert() };
      let d = r[s + "Leg"].clone().sub(r[s + "UpLeg"]).normalize(), f = r[s + "Foot"].clone().sub(r[s + "Leg"]).normalize(), x = n(s + "UpLeg", s + "Leg"), M = n(s + "Leg", s + "Foot");
      this.perna[s] = { a: x, b: M, L: x + M, ic: dp(new Re(), d, Cv).clone().invert(), it: dp(new Re(), f, Cv).clone().invert(), bola: r[s + "ToeBase"].clone().sub(r[s + "Foot"]), x0: (r[s + "UpLeg"].x - this.cx) * i };
    }
    this.L = this.perna.Left.L, this.tornozelo = r.LeftFoot.y, this.bacia = r.Hips.y - r.LeftUpLeg.y, this.pata = this.tornozelo > 0.35, this.zq = r.LeftUpLeg.z - (this.pata ? 0.14 : 0), this.pes = { Left: oa(), Right: oa() }, this.maos = { Left: oa(), Right: oa() }, this.cot = { Left: oa(), Right: oa() }, this.alcanca = 0, this.quadril = oa();
  }
  pisa(e, t, o) {
    let r = t === "Left" ? "E" : "D", n = t === "Left" ? 1 : -1, s = this.L;
    return o.set(this.cx + n * (this.perna[t].x0 + e[T0[r + "x"]] * s), this.tornozelo + e[T0[r + "y"]] * s, this.zq + e[T0[r + "z"]] * s);
  }
  resolve(e, { olhar: t, plantado: o = {}, chao: r = 0 } = {}) {
    let { r: n, W: s, P: i, L: c } = this, l = jr, A = (M) => e[T0[M]];
    _1(s.Hips, A("qi"), A("qg"), A("qt")), i.Hips.set(this.cx + A("qx") * c, this.tornozelo * (this.pata ? 0.2 + 0.8 * W2(A("qy") / 0.42) : 1) + A("qy") * c + this.bacia, n.Hips.z + A("qz") * c);
    for (let [M, R, _] of [["Left", "E", 1], ["Right", "D", -1]]) {
      let E = this.pes[M], g = A(R + "w"), m = o[M];
      this.pisa(e, M, E);
      let b = _ * A(R + "a");
      m && (E.x = m.x, E.z = m.z, E.y += m.y || 0, b = m.a);
      let h = this.perna[M], v = A(R + "p") - (this.pata ? Ao((0.86 - A("qy")) * 110, 0, 34) : 0), S = v >= 0 || this.pata ? Ly.copy(h.bola) : Ly.set(0, -this.tornozelo, -0.085);
      _1(G2, 0, b, 0), _1(yy[M], v, b, 0), v && (Q3.copy(S).applyQuaternion(G2), E.add(Q3).sub(Q3.copy(S).applyQuaternion(yy[M]))), h.w = g, h.giro = b, h.pi = v;
    }
    for (let M = 0; M < 2; M++) {
      let R = 0;
      for (let _ of ["Left", "Right"]) {
        let E = this.perna[_], g = Ly.copy(n[_ + "UpLeg"]).sub(n.Hips).applyQuaternion(s.Hips).add(i.Hips), m = E.L * 0.995, b = this.pes[_].x - g.x, h = this.pes[_].z - g.z, v = Math.sqrt(Math.max(0.02, m * m - b * b - h * h));
        R = Math.max(R, (g.y - this.pes[_].y - v) * (1 - E.w));
      }
      if (R <= 0) break;
      i.Hips.y -= R;
    }
    let p = A("ti"), u = A("tg"), d = A("tt");
    for (let [M, R] of [["Spine", 0.3], ["Spine1", 0.65], ["Spine2", 1]]) s[M].copy(s.Hips).multiply(_1(l, p * R, u * R, d * R)), this.junta(M);
    {
      let M = 0;
      for (let R of this.formas()) R.osso !== "Head" && (ts.set(0, 1, 0).applyQuaternion(Sy.copy(R.q).invert()), M = Math.max(M, r - (R.c.y - Math.hypot(ts.x * R.r[0], ts.y * R.r[1], ts.z * R.r[2]))));
      if (M > 0) {
        i.Hips.y += M;
        for (let R of ["Spine", "Spine1", "Spine2"]) this.junta(R);
      }
    }
    let f = t || sf;
    _1(G2, -Math.asin(Ao(f.y / (f.length() || 1), -1, 1)) / Ba, Math.atan2(f.x, f.z) / Ba, 0), l.copy(s.Spine2).invert().multiply(G2);
    let x = 2 * Math.acos(Ao(Math.abs(l.w), 0, 1)) / Ba;
    l.w < 0 && l.set(-l.x, -l.y, -l.z, -l.w), l.slerp(K3, 1 - A("olho") * Math.min(1, 62 / Math.max(1, x)) * W2((158 - x) / 60)), l.multiply(_1(G2, A("hi"), A("hg"), A("ht"))), l.w < 0 && l.set(-l.x, -l.y, -l.z, -l.w), x = 2 * Math.acos(Ao(l.w, 0, 1)) / Ba, x > 72 && l.slerp(K3, 1 - 72 / x), this.junta("Neck"), s.Neck.copy(s.Spine2).multiply(G2.copy(K3).slerp(l, 0.4)), this.junta("Head"), s.Head.copy(s.Spine2).multiply(l), this.lanca ? this.empunha(e, r) : (this.mao(e, "Left", "L", 1, r), this.mao(e, "Right", "R", -1, r)), this.pe(e, "Left", "E", 1, r), this.pe(e, "Right", "D", -1, r);
  }
  junta(e) {
    let t = a5[e];
    return this.P[e].copy(this.r[e]).sub(this.r[t]).applyQuaternion(this.W[t]).add(this.P[t]);
  }
  mao(e, t, o, r, n) {
    let { W: s, P: i } = this, c = this.braco[t], l = (W) => e[T0[o + W]], A = l("az"), p = l("el"), u = Ao(l("r"), 0.3, 0.985), d = Math.cos(Ao(A, -90, 180) * Ba) * Math.cos(p * Ba), f = 15 * W2((u - 0.72) / 0.26) * Math.max(0, d) - 13 * Math.max(0, -d), x = l("s") + Math.max(0, p - 12) * 0.3 - Math.max(0, -p - 62) * 0.12;
    this.junta(t + "Shoulder"), s[t + "Shoulder"].copy(s.Spine2).multiply(_1(jr, 0, -r * f, r * x));
    let M = this.junta(t + "Arm"), R = r * A * Ba, _ = p * Ba, E = Math.cos(_), g = Math.sin(_), m = Q3.set(Math.sin(R) * E, g, Math.cos(R) * E), b = cf.set(Math.sin(R) * g, -E, Math.cos(R) * g), h = Z3.set(r * Math.cos(R), 0, -r * Math.sin(R)), v = l("f"), S = l("c") * Ba, L = lf.copy(b).multiplyScalar(Math.cos(S)).addScaledVector(h, Math.sin(S));
    v > 1e-3 && (jr.copy(K3).slerp(s.Spine2, v), m.applyQuaternion(jr), L.applyQuaternion(jr));
    let T = c.mais || 0, q = c.a + T, D = c.L + T, w = this.maos[t].copy(m).multiplyScalar(u * D).add(M), C = l("w");
    C > 1e-3 && (xd.set(this.cx + r * l("cx") * this.L, n + 0.13, l("cz") * this.L), w.lerp(xd, C)), c.mira && w.lerp(c.mira, c.km), c.haste && w.lerp(c.haste, c.kh), this.desvia(w, 0.1), c.bolso && c.kb > 1e-3 && w.lerp(xd.copy(c.bolso).applyQuaternion(s.Hips).add(i.Hips), c.kb), w.y < n + 0.1 && (w.y = n + 0.1);
    let z = w.distanceTo(M), P = Math.max(Math.abs(q - c.b) + 0.02, D * 0.27), F = D * 0.985;
    m.copy(w).sub(M).divideScalar(z || 1), (z > F || z < P) && (z = Ao(z, P, F), w.copy(M).addScaledVector(m, z)), L.addScaledVector(m, -L.dot(m)), L.lengthSq() < 1e-6 && L.copy(h).addScaledVector(m, -h.dot(m)), L.normalize();
    let U = Ao((q * q + z * z - c.b * c.b) / (2 * q * z), -1, 1), I = Math.sqrt(1 - U * U), B = this.cot[t];
    for (let W = 0; W < 4 && (B.copy(M).addScaledVector(m, U * q).addScaledVector(L, I * q), !!this.dentro(B, 0.03)); W++) L.applyAxisAngle(m, r * (m.dot(sf) >= 0 ? 1 : -1) * 0.22);
    let V = xd.copy(B).sub(M).normalize(), G = MD.copy(w).sub(B).normalize(), H = _y.crossVectors(L, m).normalize();
    dp(s[t + "Arm"], V, H).multiply(c.iu), i[t + "ForeArm"].copy(B), dp(s[t + "ForeArm"], G, H).multiply(c.if), i[t + "Hand"].copy(w), c.reto?.copy(s[t + "ForeArm"]);
    let N = r * l("g") * Ba;
    if (this.escudo === t) {
      let W = cf.copy(H).multiplyScalar(-r), $ = Z3.set(r * Math.sin(l("g") * Ba), 0.02, Math.cos(l("g") * Ba));
      v > 1e-3 && $.applyQuaternion(jr.copy(K3).slerp(s.Spine2, v)), $.addScaledVector(G, -$.dot(G)), W.addScaledVector(G, -W.dot(G)), $.lengthSq() > 0.01 && (N = Math.atan2(lf.crossVectors(W, $).dot(G), W.dot($)));
    } else this.palma && (N = r * this.rola(G, H, r, l("g")) * Ba);
    if (C > 1e-3 && this.escudo !== t) {
      let W = cf.copy(H).multiplyScalar(r), $ = Z3.set(0, -0.6, -0.8);
      $.addScaledVector(G, -$.dot(G)), $.lengthSq() > 0.01 && (N += C * ((X) => Math.atan2(Math.sin(X), Math.cos(X)))(Math.atan2(lf.crossVectors(W, $).dot(G), W.dot($)) - N));
    }
    let k = _y.copy(H).applyAxisAngle(G, N), K = l("d");
    s[t + "Hand"].copy(s[t + "ForeArm"]).premultiply(jr.setFromAxisAngle(G, N)), K && s[t + "Hand"].premultiply(jr.setFromAxisAngle(lf.crossVectors(G, k), r * K * Ba)), s[t + "Hand"].premultiply(jr.setFromAxisAngle(k, l("p") * Ba)), s[t + "ForeArm"].premultiply(jr.setFromAxisAngle(G, N * (this.fixo?.[t] ?? 0.55))), this.lanca?.mao !== t && this.deita(t, n, l("m"));
  }
  empunha(e, t) {
    let { W: o, P: r } = this, n = this.lanca, s = n.mao, i = s === "Left" ? "Right" : "Left", c = s === "Left" ? 1 : -1, l = -c, A = s + "Hand", p = i + "Hand", u = (w) => e[T0[w]], d = this.braco[i], f = n.u, x = Ao(u("lR"), 0, 1), M = Ao(u("lw"), 0, 1), R = u("la") * Ba, _ = (u("le") + (n.foge || 0)) * Ba, E = n.bainha, g = E ? Ao(u("lb"), 0, 1) : 0, m = E ? Ao(u("lo"), 0, 1) : 0, b = (w, C, z) => z.set(C * n.pega[0], n.pega[1], n.pega[2]).applyQuaternion(o[w + "Hand"]), h = 0;
    E && this.saya(u("lv"));
    if (n.fora) this.lanca = n.fora, this.saya(u("lv")), this.lanca = n;
    let v = this.braco[s];
    if (g > 1e-3 ? (v.kh = g, (v.haste ??= oa()).copy(E.P).addScaledVector(E.U, -E.s - u("lx"))) : E && (v.haste = null), this.mao(e, s, s[0], c, t), g > 1e-3) for (let w = 0; w < 2; w++) this.agarra(s, c, E.U), v.haste.copy(E.P).addScaledVector(E.U, -E.s - u("lx")).sub(b(s, c, hp)), this.mao(e, s, s[0], c, t);
    if (E && (n.solta = Ao(u("ls"), 0, 1), n.presa && (n.solta = Math.max(n.solta, 1 - g ** 8)), n.dentro = Math.max(n.solta, g) > 0.6, n.solta > 0 && E.livre.copy(o[A])), f.set(Math.sin(R) * Math.cos(_), Math.sin(_), Math.cos(R) * Math.cos(_)), M < 0.999 && (wr.copy(sf).applyQuaternion(o[A]), wr.dot(f) < -0.9 && wr.addScaledVector(Cv, 0.3), f.multiplyScalar(M).addScaledVector(wr, 1 - M).normalize()), n.km && n.alvo) {
      if (n.so) {
        let w = Ao(n.alvo.y, -0.75, 0.75), C = Math.hypot(f.x, f.z) || 1, z = Math.sqrt(1 - w * w) / C;
        wr.set(f.x * z, w, f.z * z);
      } else wr.copy(n.alvo);
      wr.dot(f) > 0.2 && f.lerp(wr, n.km).normalize();
    }
    let S = Math.max(0.02, r[A].y - t - 0.05), L = Math.min(u("lp") + (n.folga || 0), n.teto ?? 9), T = () => {
      f.y > 0.02 ? L = Math.max(L, Math.min(n.sobe, n.fim - S / f.y)) : f.y < -0.02 && (L = Math.max(-n.desce, Math.min(L, S / -f.y - n.ponta)));
      let w = f.y > 0 ? S / Math.max(0.05, n.fim - L) : S / Math.max(0.05, n.ponta - (n.fura || 0) + L);
      if (Math.abs(f.y) > w) {
        let C = Math.hypot(f.x, f.z), z = Math.sqrt(Math.max(0, 1 - w * w));
        C < 1e-3 ? (f.x = 0, f.z = z) : (f.x *= z / C, f.z *= z / C), f.y = Math.sign(f.y) * w;
      }
    };
    if (E) {
      let w = n.dt || 0.016666666666666666, C = hp, z = (F) => (this.agarra(s, c, F), b(s, c, n.G).add(r[A]), C.copy(E.P).sub(n.G).length() - E.s + E.boca1), P = z(g > 0.5 || n.enf > 0.5 ? E.fio : f);
      if (n.solta > 0.5 || g > 0.6 ? n.sai = 1 : n.sai = Math.max(0, (n.sai || 0) - w * (P > n.ponta * 0.8 ? 16 : 6)), h = Math.max(n.sai, Ao(u("lt"), 0, 1), g), n.enf = h, h > 1e-3) {
        for (let U = 0; U < 3; U++) C.lengthSq() < 0.01 && C.copy(E.U), E.fio.copy(C).normalize(), P = z(E.fio);
        E.fio.copy(C).normalize();
        let F = h * (1 - n.solta * (1 - g)) * W2((n.ponta + 0.12 - P) / 0.12);
        f.lerp(E.fio, h).normalize(), this.alinha(f, F, F * Ao((P - n.ponta * 0.55) * 0.5, 0, 0.15));
      }
    }
    h < 0.5 && T(), this.agarra(s, c, f);
    let q = n.G, D = (w, C, z) => z.set(C * n.pega[0], n.pega[1], n.pega[2]).applyQuaternion(o[w + "Hand"]).add(r[w + "Hand"]);
    if (D(s, c, q), x > 1e-3) {
      let w = u("ld");
      d.haste ??= oa(), d.kh = x, J3.copy(q).addScaledVector(f, -w), d.haste.copy(J3), this.mao(e, i, i[0], l, t), Dv.copy(o[p]), this.agarra(i, l, f);
      for (let C = 0; C < 2; C++) d.haste.set(l * n.pega[0], n.pega[1], n.pega[2]).applyQuaternion(o[p]).negate().add(J3), this.mao(e, i, i[0], l, t), Dv.copy(o[p]), this.agarra(i, l, f);
      D(i, l, hp), wr.copy(q).sub(hp).multiplyScalar(Math.sign(w)), wr.lengthSq() > 0.01 && (f.lerp(wr.normalize(), x).normalize(), T(), this.agarra(s, c, f), this.agarra(i, l, f), D(s, c, q)), x < 0.999 && (Dv.slerp(o[p], x), o[p].copy(Dv));
    } else d.haste = null, this.mao(e, i, i[0], l, t);
    if (m > 1e-3) {
      let w = yQ.copy(r[p]);
      RD.copy(o[p]), d.haste ??= oa(), d.kh = 1;
      let C = RQ.copy(E.boca).addScaledVector(E.Us, 0.06), z = SQ.copy(E.Us).negate();
      d.haste.copy(C), this.mao(e, i, i[0], l, t);
      for (let P = 0; P < 2; P++) this.agarra(i, l, z), d.haste.copy(C).sub(b(i, l, hp)), this.mao(e, i, i[0], l, t);
      this.agarra(i, l, z), m < 0.999 && (SD.copy(o[p]), d.haste.copy(w).lerp(r[p], m), this.mao(e, i, i[0], l, t), this.agarra(i, l, z), o[p].copy(RD).slerp(SD, m)), x < 1e-3 && (d.haste = null);
    }
    if (E && n.solta > 0 && o[A].slerp(E.livre, n.solta), n.corte) {
      this.viraCorte(f, R, u("lg"), M, h, E), n.p = L;
      return;
    }
    wr.copy(My).addScaledVector(sf, -Math.sign(f.y || 1) * f.y * f.y).cross(f).normalize().applyAxisAngle(f, u("lg") * Ba), o.Lanca.setFromRotationMatrix(t5.makeBasis(wr, J3.crossVectors(f, wr), f)), n.p = L;
  }
  viraCorte(e, t, o, r, n = 0, s = null) {
    let i = this.lanca, c = this.W, l = Math.sqrt(Math.max(0, 1 - e.y * e.y)), A = J3.set(Math.sin(t) * e.y, -l, Math.cos(t) * e.y);
    r < 0.999 && A.multiplyScalar(r).addScaledVector(hp.set(i.mao === "Left" ? 1 : -1, 0, 0).applyQuaternion(c[i.mao + "Hand"]), 1 - r), A.addScaledVector(e, -A.dot(e)).normalize().applyAxisAngle(e, o * Ba), n > 0 && (A.lerp(s.C, n), A.addScaledVector(e, -A.dot(e)), A.lengthSq() < 1e-4 && A.copy(s.C), A.normalize());
    let p = i.dt || 1 / 60;
    if (i.antes) {
      let u = hp.copy(e).sub(i.antes).divideScalar(p);
      u.addScaledVector(e, -u.dot(e));
      let d = u.length();
      i.rumo.lerp(d > 1e-4 ? u.divideScalar(d) : A, Math.min(1, p * 40)), i.pressa += (W2((d - 5) / 7) * (1 - n) - i.pressa) * Math.min(1, p * 30), i.pressa > 0.01 && i.rumo.lengthSq() > 0.05 && A.lerp(wr.copy(i.rumo).normalize(), i.pressa), A.addScaledVector(e, -A.dot(e)), A.lengthSq() < 1e-4 && A.copy(i.rumo).addScaledVector(e, -i.rumo.dot(e)), A.normalize();
    }
    (i.antes ??= oa()).copy(e), wr.copy(A).multiplyScalar(i.mao === "Left" ? 1 : -1), c.Lanca.setFromRotationMatrix(t5.makeBasis(wr, hp.crossVectors(e, wr), e));
  }
  saya(e) {
    let t = this.lanca.bainha, { W: o, P: r } = this;
    t.g.copy(o.Hips).multiply(_1(G2, e, 0, 0)), t.P.copy(t.pivo).sub(this.r.Hips).applyQuaternion(o.Hips).add(r.Hips), t.U.copy(t.u).applyQuaternion(t.g), t.C.copy(t.corte).applyQuaternion(t.g), this.alinha(t.U, 0, 0);
  }
  alinha(e, t, o) {
    let r = this.lanca.bainha, n = Math.acos(Ao(r.U.dot(e), -1, 1)) / Ba;
    r.Us.copy(r.U), t > 1e-3 && r.Us.lerp(e, t * Math.min(1, 75 / Math.max(1, n))).normalize(), wr.copy(r.C).addScaledVector(r.Us, -r.C.dot(r.Us)).normalize().negate(), r.recua = o, r.boca.copy(r.P).addScaledVector(r.Us, r.boca1 - r.s + o), this.W.Bainha.setFromRotationMatrix(t5.makeBasis(wr, yD.crossVectors(r.Us, wr), r.Us)).multiply(r.base);
  }
  agarra(e, t, o) {
    let { W: r, P: n } = this, s = this.braco[e], i = wr.copy(n[e + "Hand"]).sub(n[e + "ForeArm"]).normalize(), c = yD.copy(i).addScaledVector(LD.set(-t * 0.5, 0.5, 0.2), 0.22);
    c.addScaledVector(o, -c.dot(o)), c.lengthSq() < 1e-4 && c.set(-t, 0, 0).addScaledVector(o, t * o.x), c.normalize();
    let l = Math.atan2(i.dot(o), Math.max(1e-3, i.dot(c))), A = Ao(l, -0.61, 0.61), p = Ao(l - A, -0.52, 0.52), u = Ao(l - p, -1.05, 1.05), d = LD.copy(c).multiplyScalar(Math.cos(u)).addScaledVector(o, Math.sin(u)).multiplyScalar(t), f = LQ.copy(c).multiplyScalar(-Math.sin(u)).addScaledVector(o, Math.cos(u)), x = r[e + "Hand"].setFromRotationMatrix(t5.makeBasis(d, _Q.crossVectors(f, d), f));
    jr.copy(s.reto).invert().multiply(x);
    let M = 2 * Math.atan2(jr.x * s.eixo.x + jr.y * s.eixo.y + jr.z * s.eixo.z, jr.w);
    M = Math.atan2(Math.sin(M), Math.cos(M)), s.torce = M / Ba, r[e + "ForeArm"].copy(s.reto).multiply(jr.setFromAxisAngle(s.eixo, M * 0.6));
  }
  arma(e) {
    let t = e.mao || "Left", o = t === "Left";
    if (this.lanca = { mao: t, corte: !o, rumo: oa(), pressa: 0, foge: 0, ponta: e.ponta, guarda: e.guarda, fim: -e.fim, pega: [Math.abs(e.pega[0]), e.pega[1], e.pega[2]], u: oa(0, 1), G: oa(), p: 0, km: 0, sobe: o ? 0.6 : 0, desce: o ? 1 : 0 }, this.W.Lanca = new Re(), e.bainha) {
      let { pivo: r, u: n, corte: s, s: i, boca: c } = e.bainha, l = oa(...s).negate(), A = oa(...n);
      this.lanca.bainha = { pivo: oa(...r), u: A, corte: oa(...s), s: i, boca1: c, boca: oa(), fio: oa(...n), P: oa(), U: oa(), Us: oa(), C: oa(), g: new Re(), livre: new Re(), recua: 0, base: new Re().setFromRotationMatrix(new qe().makeBasis(l, A.clone().cross(l), A)).invert() }, this.W.Bainha = new Re();
    }
    for (let r of ["Left", "Right"]) this.braco[r].reto = new Re();
  }
  rola(e, t, o, r) {
    let n = e.y * Math.abs(e.y), s = cf.set(0, 1 - Math.abs(n), 0).addScaledVector(sf, -n);
    s.addScaledVector(e, -s.dot(e)).normalize();
    let i = Z3.crossVectors(e, s).multiplyScalar(o).applyAxisAngle(e, o * r * Ba), c = cf.copy(t).multiplyScalar(o), l = o * Math.atan2(lf.crossVectors(c, i).dot(e), c.dot(i)) / Ba;
    return Ao(l < -135 ? l + 360 : l, -72, 86);
  }
  deita(e, t, o) {
    let r = this.braco[e], n = this.P[e + "Hand"], s = ts.copy(r.eixo).applyQuaternion(this.W[e + "Hand"]), i = (r.ponta || 0.3) * (1 - 0.45 * o), c = Ao((t + 0.05 - n.y) / i + (i > 0.5 ? 0.3 : 0.1), -1, 0.8);
    if (s.y >= c) return;
    let l = Ey.set(s.x, 0, s.z + 0.3);
    l.lengthSq() < 1e-3 && l.set(0, 0, 1), l.normalize().multiplyScalar(Math.sqrt(1 - c * c)), l.y = c, this.W[e + "Hand"].premultiply(jr.setFromUnitVectors(s, l));
  }
  pe(e, t, o, r, n) {
    let { W: s, P: i } = this, c = this.perna[t], l = (C) => e[T0[o + C]], A = this.junta(t + "UpLeg"), p = this.pes[t], u = c.w, d = r * l("az") * Ba, f = l("el") * Ba, x = Q3;
    if (u > 1e-3) {
      x.set(Math.sin(d) * Math.cos(f), Math.sin(f), Math.cos(d) * Math.cos(f)).multiplyScalar(Ao(l("r"), 0.3, 0.995) * c.L).add(A), c.mira && x.lerp(c.mira, c.km);
      let C = n + this.tornozelo * (1 - (this.pata ? 0.45 + 0.33 * W2((l("el") + 50) / 30) : 0.45) * u);
      p.lerp(x, u), p.y < C && (p.y = C);
    }
    let M = p.distanceTo(A), R = Math.max(Math.abs(c.a - c.b) + 0.02, c.L * 0.3), _ = c.L * 0.997;
    x.copy(p).sub(A).divideScalar(M || 1), (M > _ || M < R) && (M = Ao(M, R, _), p.copy(A).addScaledVector(x, M));
    let E = cf.copy(sf).applyQuaternion(s.Hips).applyQuaternion(jr.setFromUnitVectors(xd.copy(My).negate().applyQuaternion(s.Hips), x)), g = l("j"), m = Z3.set(Math.sin(c.giro * Ba), 0, Math.cos(c.giro * Ba)), b = lf.copy(E).multiplyScalar(0.55 + 0.45 * u).addScaledVector(m, 0.65 * (1 - u));
    b.addScaledVector(xd.copy(Cv).applyQuaternion(s.Hips), r * Math.tan(Ao(g, -70, 70) * Ba)), b.addScaledVector(x, -b.dot(x)), b.lengthSq() < 1e-4 && (b.copy(My).applyQuaternion(s.Hips), b.addScaledVector(x, -b.dot(x))), b.normalize();
    let h = Ao((c.a * c.a + M * M - c.b * c.b) / (2 * c.a * M), -1, 1), v = Math.sqrt(1 - h * h), S = i[t + "Leg"].copy(A).addScaledVector(x, h * c.a).addScaledVector(b, v * c.a), L = xd.copy(S).sub(A).normalize(), T = MD.copy(p).sub(S).normalize(), q = _y.crossVectors(b, x).normalize();
    dp(s[t + "UpLeg"], L, q).multiply(c.ic), dp(s[t + "Leg"], T, q).multiply(c.it), i[t + "Foot"].copy(p);
    let D = s[t + "Foot"].copy(yy[t]), w = s[t + "ToeBase"];
    _1(w, c.pi > 0 ? c.pi * 0.2 : this.pata ? 0 : c.pi, c.giro, 0), u > 1e-3 && (jr.copy(s[t + "Leg"]).multiply(_1(G2, l("pt") - (this.pata ? 22 : 0), 0, 0)), D.slerp(jr, u), w.slerp(jr.multiply(_1(G2, (this.pata ? 24 : 6) - l("t"), 0, 0)), u));
  }
  dentro(e, t) {
    for (let o of this.formas()) if (ts.copy(e).sub(o.c).applyQuaternion(Sy.copy(o.q).invert()), (ts.x / (o.r[0] + t)) ** 2 + (ts.y / (o.r[1] + t)) ** 2 + (ts.z / (o.r[2] + t)) ** 2 < 1) return true;
    return false;
  }
  desvia(e, t) {
    for (let o of this.formas()) {
      ts.copy(e).sub(o.c).applyQuaternion(Sy.copy(o.q).invert());
      let r = Math.sqrt((ts.x / (o.r[0] + t)) ** 2 + (ts.y / (o.r[1] + t)) ** 2 + (ts.z / (o.r[2] + t)) ** 2);
      r < 1 && r > 0.02 && e.copy(ts.divideScalar(r).applyQuaternion(o.q)).add(o.c);
    }
  }
  formas() {
    let e = this.f ??= Object.entries(this.volume).map(([t, [o, r, n]]) => ({ n: t, osso: o, r, c0: oa(...n).sub(this.r[o]), c: oa(), q: this.W[o] }));
    for (let t of e) t.c.copy(t.c0).applyQuaternion(t.q).add(this.P[t.osso]);
    return e;
  }
  local(e, t) {
    let o = e === "Lanca" ? this.lanca.mao + "Hand" : e === "Bainha" ? "Hips" : a5[e];
    return o ? t.copy(this.W[o]).invert().multiply(this.W[e]) : t.copy(this.W[e]);
  }
}, TD = ["Hips", ...Object.keys(a5)], jr = new Re(), G2 = new Re(), Sy = new Re(), yy = { Left: new Re(), Right: new Re() }, Ly = oa(), Q3 = oa(), cf = oa(), Z3 = oa(), lf = oa(), xd = oa(), MD = oa(), _y = oa(), Dv = new Re(), RD = new Re(), SD = new Re(), RQ = oa(), SQ = oa(), yQ = oa(), wr = oa(), J3 = oa(), hp = oa(), yD = oa(), LD = oa(), LQ = oa(), _Q = oa(), e5 = (a46, ...e) => {
  let t = 0;
  for (; t < e.length - 2 && a46 > e[t + 1][0]; ) t++;
  return Ar(e[t][1], e[t + 1][1], W2((a46 - e[t][0]) / (e[t + 1][0] - e[t][0])));
};
