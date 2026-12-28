// Materiais dos lutadores: cel-shading, contorno a tinta, pinturas, acabamentos e as matérias (madeira, pedra, metal, folha…) das peças soltas.
import * as T from 'three';

/** Cel-shading: quatro tons chapados por face. */
const TONS = new T.DataTexture(new Uint8Array([60, 118, 205, 255]), 4, 1, T.RedFormat); TONS.minFilter = TONS.magFilter = T.NearestFilter; TONS.needsUpdate = true;
/** Pinceladas da pedra: manchas angulosas que nascem de uma quina dura e somem, como na folha do Bruto. Vermelho = claro/escuro, verde = quente/frio. Repete sem emenda. */
let pinceladas;
function pintura() {
  if (pinceladas) return pinceladas;
  const N = 512, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = N; g.fillStyle = 'rgb(128,120,0)'; g.fillRect(0, 0, N, N);
  let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 120; i++) {
    const L = 40 + R() * 110, H = 20 + R() * 60, a = -1.05 + (R() - 0.5) * 1.1, x = R() * N, y = R() * N, claro = R() < 0.52, t = claro ? 175 + R() * 70 : 20 + R() * 60, q = claro ? 90 + R() * 150 : R() * 150, f = 0.22 + R() * 0.38;
    const P = [[-L / 2, -H / 2 + R() * H * 0.3], [-L * 0.1, -H / 2], [L / 2, -H / 2 + R() * H * 0.4], [L * 0.36, H / 2], [-L * 0.3, H / 2 - R() * H * 0.2]];
    for (const dx of [-N, 0, N]) for (const dy of [-N, 0, N]) { // cópias vizinhas: a textura fecha nas bordas
      g.setTransform(Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), x + dx, y + dy); const d = g.createLinearGradient(0, -H / 2, L * 0.12, H / 2); d.addColorStop(0, `rgba(${t},${q},0,${f})`); d.addColorStop(0.55, `rgba(${t},${q},0,${f * 0.6})`); d.addColorStop(1, `rgba(${t},${q},0,0)`);
      g.fillStyle = d; g.beginPath(); P.forEach((p, k) => (k ? g.lineTo(...p) : g.moveTo(...p))); g.fill();
    }
  }
  // azul = poros da pele mutada: furos redondos, de tamanhos variados, com a borda dura
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 620; i++) { const r = 1.2 + R() ** 3 * 5.5, x = R() * N, y = R() * N, a = R() * 3; g.fillStyle = `rgb(0,0,${150 + R() * 105 | 0})`; for (const dx of [-N, 0, N]) for (const dy of [-N, 0, N]) { g.beginPath(); g.ellipse(x + dx, y + dy, r, r * 0.72, a, 0, 7); g.fill(); } }
  pinceladas = new T.CanvasTexture(c); pinceladas.wrapS = pinceladas.wrapT = T.RepeatWrapping; pinceladas.anisotropy = 4; return pinceladas;
}
/** Trechos do shader que só a pedra usa: pinceladas presas ao bloco, faces de cima claras, faces de baixo em ardósia e quinas claras. */
const PEDRA = {
  cor: `vec3 pin=texture2D(uPintura,vPin*1.25).rgb;float fp=eJunta>.5?.45:1.;
    diffuseColor.rgb*=mix(1.,mix(.62,1.42,pin.r),fp)*mix(vec3(1.),mix(vec3(.9,.97,1.1),vec3(1.12,1.,.88),smoothstep(.25,.75,pin.g)),fp);`,
  luz: `vec3 nW=inverseTransformDirection(normal,viewMatrix);float plano=smoothstep(.12,1.02,.33+.38*normal.z+.62*nW.y-.14*normal.x);
    outgoingLight*=mix(BAIXO,CIMA,plano);
    float quina=smoothstep(.9,1.,li);outgoingLight=mix(outgoingLight*(1.-.3*quina*(1.-plano)),outgoingLight*1.5+.07,quina*smoothstep(.45,.9,plano));`,
};
/** Luz da madeira: clara por cima, sombra fria por baixo e quina gasta mais clara. */
const VERNIZ = `vec3 nW=inverseTransformDirection(normal,viewMatrix);float plano=smoothstep(.1,1.02,.33+.36*normal.z+.62*nW.y-.16*normal.x);outgoingLight*=mix(BAIXO,CIMA,plano);
    float quina=smoothstep(.9,1.,li);outgoingLight=mix(outgoingLight*(1.-.22*quina*(1.-plano)),outgoingLight*1.4+.06,quina*smoothstep(.4,.9,plano));`;
/** Mistura de cores por vértice (Séptico): ácido, carne, tom (0,5 = neutro; abaixo escurece; até 0,75 clareia e daí em diante vira osso) e poros. */
const MISTURA = {
  base: `float eJunta=vMix.y;diffuseColor.rgb=mix(mix(diffuseColor.rgb,uRosto,vMix.x),uJunta,eJunta);
    diffuseColor.rgb=vMix.z<.5?diffuseColor.rgb*mix(.1,1.,vMix.z*2.):mix(diffuseColor.rgb*min(2.*vMix.z,1.5),vec3(.78,.74,.52),max(0.,vMix.z*4.-3.));`,
  poros: 'float poro=smoothstep(.3,.6,texture2D(uPintura,vPin*2.6).b)*vMix.w;diffuseColor.rgb*=1.-.62*poro;',
};
/** Corpo pintado (Séptico): a folha de referência projetada na pele. Vermelho = ácido, verde = tom em escala logarítmica, azul = carne; as três cores continuam livres. */
const PINTADO = {
  folha: 'vec3 fo=mix(texture2D(uFolha,vFolha.xy).rgb,texture2D(uFolha,vFolha.zw).rgb,vFolhaK.x);float cobre=vFolhaK.y;',
  base: `float eJunta=mix(vMix.y,fo.b,cobre);vec3 corA=mix(mix(diffuseColor.rgb,uRosto,vMix.x),uJunta,vMix.y);
    corA=vMix.z<.5?corA*mix(.1,1.,vMix.z*2.):mix(corA*min(2.*vMix.z,1.5),vec3(.78,.74,.52),max(0.,vMix.z*4.-3.));
    diffuseColor.rgb=mix(corA,mix(mix(diffuseColor.rgb,uRosto,min(1.,fo.r/max(1.-fo.b,.02))),uJunta,fo.b)*min(1.75,exp2((fo.g-.5)*6.+.42)),cobre);`,
  poros: 'float poro=smoothstep(.3,.6,texture2D(uPintura,vPin*2.6).b)*vMix.w*eJunta;diffuseColor.rgb*=1.-.34*poro;',
};
/** Corpo de magma (Guerreiro das Chamas), pintado das folhas dele. Vermelho = calor (de brasa a amarelo-claro), verde = tom, azul = couro. Na mistura do vértice: [calor, couro, tom, ferro que esquenta].
 *  O calor é luz própria: soma-se depois da luz da arena. `uPressao` (o Calor da passiva) aviva as rachaduras, acende outras e deixa o ferro ao rubro. A conta de `brasa` é a mesma de scripts/folha-chamas.py. */
/** Do calor à cor do fogo: vermelho escuro, a cor da energia e, no mais quente, o tom vizinho mais claro (o amarelo, se a energia é laranja). Precisa de `uEnergia`. */
export const BRASEIRO = `vec3 brasa(float h){h=clamp(h,0.,1.);vec3 E=max(uEnergia,vec3(.004));float m=min(E.r,min(E.g,E.b)),M=max(E.r,max(E.g,E.b));return min(1.,2.2*pow(h,1.7))*pow(E,max(vec3(.05),1.2-clamp(h*2.-1.,0.,1.)*(.95+.75*pow((E-m)/max(M-m,1e-3),vec3(.3)))));}`;
/** Fogo do cabelo e dos braços: cada ponto `p` anda em ondas que sobem da raiz (parada) para a ponta (que mais se mexe). `c`: altura na chama (0 a 1) e distância da raiz; `s`: para onde sobe; `u`: relógio do fogo e Calor. */
export const ONDA = `vec3 onda(vec3 p,vec2 c,vec3 s,vec2 u){vec3 a=normalize(cross(s,vec3(.31,.17,.93))),b=cross(s,a);float x=dot(p,a)*9.,y=dot(p,b)*11.,f=c.y*19.-u.x*8.;
  return (.03+.02*u.y)*pow(c.x,1.35)*(a*(sin(f+x)+.45*sin(f*1.9-u.x*3.+y))+b*.8*(cos(f*.9+y+1.3)+.4*sin(f*2.1+x))+s*1.3*(.6*sin(f*.7+x*1.7+y)+.5*sin(u.x*12.+x*3.)));}`;
/** Na malha acesa: a onda e, na cor, faixas mais quentes que correm pelas faces. */
const FOGO = {
  vert: 'transformed+=onda(position,chama,sobe,uChama.xy);',
  cor: 'calor=clamp(calor+smoothstep(.05,.4,calor)*(.09*sin(vChama.y*24.-uChama.x*9.+vTom*5.)+.08*sin(uChama.x*(4.+5.*vTom)+vTom*43.)+.07*uChama.y),0.,1.);diffuseColor.rgb*=uEnergia*.5+.35;',
};
const MAGMA = {
  frag: `uniform float uPressao;uniform vec4 uChama;${BRASEIRO}`,
  // `fenda`: as linhas escuras entre as facetas da folha (mais escuras que a vizinhança). Frias, são só sombra; com o Calor, acendem
  folha: `vec3 fo=mix(texture2D(uFolha,vFolha.xy).rgb,texture2D(uFolha,vFolha.zw).rgb,vFolhaK.x);float cobre=vFolhaK.y,fenda=0.;
    if(uPressao>.01){float ld=log2(max(1.,length(fwidth(vFolha.xy*vec2(textureSize(uFolha,0)))))),bo=clamp(3.4-ld,.9,3.2),vao=mix(texture2D(uFolha,vFolha.xy,bo).g,texture2D(uFolha,vFolha.zw,bo).g,vFolhaK.x)-fo.g;fenda=smoothstep(.03,.12,vao)*cobre*(1.-fo.b);}`, nua: 'vec3 fo=vec3(0.);float cobre=0.,fenda=0.;', // `nua`: malha sem pintura (as correntes)
  base: `float eJunta=mix(vMix.y,fo.b,cobre),calor=mix(vMix.x,fo.r,cobre);
    float tm=mix(exp2((vMix.z-.5)*4.),min(2.6,exp2((fo.g-.5)*6.+.3)),cobre),claro=smoothstep(.95,1.7,tm)*(1.-eJunta);vec3 bor=uRosto*dot(diffuseColor.rgb,vec3(.3,.59,.11))/max(.02,dot(uRosto,vec3(.3,.59,.11)));
    diffuseColor.rgb=mix(mix(diffuseColor.rgb,bor,claro),uJunta,eJunta)*tm;`,
  // o que está em brasa mostra a cor da folha, sem a luz da arena por cima: senão o vermelho das pontas vira salmão
  luz: `\nfloat qc=calor*(1.+.24*uPressao+.05*sin(uChama.x*2.3+vRep.y*6.+vRep.x*4.))+vMix.w*uPressao*uPressao*(.34+.16*topo)*(1.-step(.3,calor));qc+=fenda*uPressao*(.2+.36*uPressao)*(1.-smoothstep(.15,.4,calor))*(.84+.16*sin(uChama.x*3.1+vRep.y*9.));
    vec3 lume=brasa(qc)*(1.+.22*uPressao*uPressao*(.5+.5*sin(uChama.x*7.)));outgoingLight=mix(outgoingLight*vec3(.52,.55,.62),min(outgoingLight,diffuseColor.rgb*.85),smoothstep(.18,.45,calor))+lume;`, // o sol da arena é alaranjado e forte: sem o desconto, o carvão da folha vira areia
};
/** Corpo de espantalho, pintado das folhas dele com as mesmas contas do magma, mas com três matérias: estopa preta (a cor principal), madeira (`uRosto`: azul da pintura) e palha ou corda (`uJunta`: alfa da pintura, de 0,5 a 1).
 *  O segundo canal da mistura do vértice anda de uma à outra: 0 estopa, 0,5 madeira, 1 palha. `uPressao` (o Pavor do rival) aviva as brasas e acende as fendas da madeira. */
const ESTOPA = {
  folha: MAGMA.folha.replace('vec3 fo=', 'vec4 fo=').replaceAll('.rgb', '').replace('(1.-fo.b)', 'smoothstep(.1,.4,fo.b)').replaceAll('vFolhaK.x', 'smoothstep(.4,.6,vFolhaK.x)') /* a passagem de uma vista à outra é curta: o desenho não sai em dobro */, nua: 'vec4 fo=vec4(0.);float cobre=0.,fenda=0.;',
  base: `float mt=clamp(vMix.y,0.,1.),mad=mix(1.-abs(2.*mt-1.),fo.b,cobre),eJunta=mix(max(0.,2.*mt-1.),clamp(fo.a*2.-1.,0.,1.),cobre),calor=max(vMix.x,fo.r*cobre);float tm=exp2((vMix.z-.5)*4.)*mix(1.,min(3.4,exp2((fo.g-.5)*6.-.04)),cobre);
    diffuseColor.rgb=(diffuseColor.rgb*max(0.,1.-mad-eJunta)+uRosto*mad+uJunta*eJunta)*tm;`,
  luz: MAGMA.luz.replace('vec3(.52,.55,.62)', 'vec3(.8,.82,.88)'),
};
/** Os outros corpos de três matérias tiradas da folha: basalto, osso e fibra (Behemoth); pano, osso e couro (Doutor da Peste); aço, cobre e índigo (Arauto). A cor principal, `uRosto` e `uJunta`, nessa ordem. `fenda`: em que matéria as fendas acendem com a passiva. */
const TRES = { estopa: ESTOPA, fossil: { ...ESTOPA, folha: ESTOPA.folha.replace('smoothstep(.1,.4,fo.b)', '(1.-smoothstep(.1,.4,fo.b))*(1.-.8*smoothstep(.52,.66,fo.a))'), luz: ESTOPA.luz.replace('(.34+.16*topo)', '(.05+.04*topo)').replace('vec3(.8,.82,.88)', 'vec3(.92,.93,.98)') }, peste: { ...ESTOPA, luz: ESTOPA.luz.replace('vec3(.8,.82,.88)', 'vec3(.9,.92,1.)') }, tempestade: { ...ESTOPA, folha: ESTOPA.folha.replace('smoothstep(.1,.4,fo.b)', '0.'), base: ESTOPA.base.replace('max(vMix.x,fo.r*cobre)', 'vMix.x').replace('float tm=', 'float vio=clamp(4.*mad*eJunta,0.,1.);vio*=vio;if(vMix.w>.55)calor*=mix(.1,1.,smoothstep(vMix.w*10.-6.35,vMix.w*10.-6.05,uPressao*3.));float tm=').replace('uJunta*eJunta)*tm', 'uJunta*eJunta)*(1.-vio)*tm+vec3(uJunta.r*3.2+.1,uJunta.g*.5,uJunta.b*2.2)*vio*tm') /* `vMix.w` de 0,6 a 0,8: segmento da manopla, que acende com a 1ª, a 2ª ou a 3ª carga (uPressao = cargas ÷ 3) */, luz: ESTOPA.luz.replace('vec3(.8,.82,.88)', 'vec3(.9,.93,1.02)') }, eclipse: { ...ESTOPA, folha: ESTOPA.folha.replace('smoothstep(.1,.4,fo.b)', '(1.-smoothstep(.1,.4,fo.b))'), luz: ESTOPA.luz.replace('vec3(.8,.82,.88)', 'vec3(.9,.9,.96)') } };
/** Arauto das Sombras: grafite, marfim e violeta. Marfim e violeta inteiros no mesmo ponto são couro, que tem cor própria. */
TRES.almas = { ...ESTOPA, folha: ESTOPA.folha.replace('smoothstep(.1,.4,fo.b)', '0.'), base: ESTOPA.base.replace('max(vMix.x,fo.r*cobre)', 'vMix.x').replace('float tm=', 'float vio=max(clamp((mad+eJunta-1.2)/.6,0.,1.),(1.-cobre)*step(abs(mt-.75),.1));float tm=').replace('uJunta*eJunta)*tm', 'uJunta*eJunta)*(1.-vio)*tm+vec3(.115,.068,.052)*vio*tm'), luz: ESTOPA.luz.replace('vec3(.8,.82,.88)', 'vec3(.92,.9,1.)') };
/** Vael: a cor sai inteira da folha (vermelho, verde e azul do atlas; no alfa, de 0,5 a 1, o que acende). As cores do jogo entram como razão entre a escolhida e a de fábrica: `vMix.y` 0 é pano (o bordado, claro, segue `uRosto`), 0,3 cabelo e prata soltos (a cor da peça), 0,5 prata e osso do corpo, 1 pele. */
TRES.vael = {
  folha: 'vec4 fo=mix(texture2D(uFolha,vFolha.xy),texture2D(uFolha,vFolha.zw),smoothstep(.4,.6,vFolhaK.x));float cobre=smoothstep(.5,.9,vFolhaK.y),fenda=0.;', nua: 'vec4 fo=vec4(0.);float cobre=0.,fenda=0.;',
  base: `float mt=clamp(vMix.y,0.,1.),solto=step(.15,mt)*step(mt,.4),eJunta=smoothstep(.7,.9,mt),mad=step(.4,mt)*(1.-eJunta),calor=max(vMix.x,cobre*clamp(fo.a*2.-1.,0.,1.));float tm=exp2((vMix.z-.5)*4.);
    vec3 cf=pow(fo.rgb,vec3(2.2)),alvo=diffuseColor.rgb*(1.-mad-eJunta)+uRosto*mad+uJunta*eJunta,ref=mix(mix(vec3(.0168,.0144,.0168),vec3(.76,.735,.75),solto),vec3(.0685,.0343,.0273),eJunta);float claro=smoothstep(.09,.24,dot(cf,vec3(.21,.72,.07)))*(1.-solto);
    diffuseColor.rgb=mix(alvo,cf*mix(clamp(alvo/ref,0.,30.),uRosto/vec3(.62,.578,.552),claro),cobre)*tm*mix(1.,mix(.7,1.,max(claro,max(solto,max(mad,eJunta)))),cobre);`,
  luz: 'vec3 rz=outgoingLight/max(diffuseColor.rgb,vec3(.003));outgoingLight=diffuseColor.rgb*mix(rz,vec3(dot(rz,vec3(.3,.59,.11))),.62);' /* cabelo branco e pele cinza: a luz laranja e a sombra azul da arena entram pela metade */ + ESTOPA.luz.replace('vec3(.8,.82,.88)', 'vec3(.94,.95,1.)'),
};
/** Kaelen: a cor também sai inteira da folha, e o segundo canal da mistura diz qual cor do visual cada parte segue, como razão entre a escolhida e a de fábrica: 0 camiseta, 0,1 cabelo, 0,2 ferro, 0,3 o rosto preto (nenhuma), 0,4 jaqueta, 0,5 o gelo da forma Zero (nenhuma), 0,6 pele, 0,8 calça, 1 tênis (só o couro laranja segue a jaqueta).
 *  O que acende não soma com a cor da folha: vira brasa inteira, do laranja ao branco, e segue a cor da energia. Os mesmos números estão em scripts/corpo-kaelen.mjs (`M`). */
TRES.kaelen = {
  frag: 'uniform vec3 uPano,uCarne;',
  vert: 'if(_mistura.w>.01){vec4 fr=projectionMatrix*vec4(mvPosition.xyz+vec3(0.,0.,.085*_mistura.w),1.);gl_Position.z=fr.z/fr.w*gl_Position.w;}', // a saia da jaqueta, vista de fora, fica na frente da coxa que encosta nela no chute e na corrida
  folha: 'vec4 fo=mix(texture2D(uFolha,vFolha.xy),texture2D(uFolha,vFolha.zw),smoothstep(.4,.6,vFolhaK.x));float cobre=smoothstep(.5,.9,vFolhaK.y);', nua: 'vec4 fo=vec4(0.);float cobre=0.;',
  base: `float mt=clamp(vMix.y,0.,1.),kCb=step(.05,mt)*step(mt,.15),kFe=step(.15,mt)*step(mt,.25),kBr=step(.25,mt)*step(mt,.35),kJa=step(.35,mt)*step(mt,.45),kGe=step(.45,mt)*step(mt,.55),kPe=step(.55,mt)*step(mt,.7),kCa=step(.7,mt)*step(mt,.9),kTe=step(.9,mt),eJunta=kPe,calor=max(vMix.x,cobre*clamp(fo.a*2.-1.,0.,1.)),tm=exp2((vMix.z-.5)*4.);
    vec3 cf=pow(fo.rgb,vec3(2.2)),ref=vec3(.0123,.0116,.0137),alvo=diffuseColor.rgb;ref=mix(ref,vec3(.0953,.0409,.0232),kCb);ref=mix(ref,vec3(.0595,.061,.0673),kFe);alvo=mix(alvo,uRosto,kFe);ref=mix(ref,vec3(.552,.0931,.0116),max(kJa,kTe));alvo=mix(alvo,uJunta,kTe);ref=mix(ref,vec3(.708,.376,.209),kPe);alvo=mix(alvo,uCarne,kPe);ref=mix(ref,vec3(.0666,.0976,.14),kCa);alvo=mix(alvo,uPano,kCa);
    float mx=max(cf.r,max(cf.g,cf.b));cf=max(cf,mx*mix(vec3(.8)*(1.-step(.05,mt))*(1.-smoothstep(.006,.02,mx)),vec3(.9,.36,.2),kCb)); /* o escuro da folha não vira vermelho vivo */ float vivo=mix(1.,smoothstep(.55,.8,(mx-min(cf.r,min(cf.g,cf.b)))/max(mx,.004)),kTe);vec3 rz_=mix(vec3(1.),clamp(alvo/ref,0.,30.),(1.-kBr)*(1.-kGe)*vivo);
    float mn=min(cf.r,min(cf.g,cf.b)),clarao=smoothstep(.45,.75,(mx-mn)/max(mx,.004))*(kFe+1.-step(.05,mt))*cobre;cf=mix(cf,(vec3(mn)+(mx-mn)*uEnergia/max(.05,max(uEnergia.r,max(uEnergia.g,uEnergia.b))))/max(rz_,vec3(.02)),clarao); // o clarão em volta do que acende segue a cor da energia
    float outra=smoothstep(.04,.12,distance(normalize(alvo+1e-4),normalize(ref)))*(kJa+kTe*vivo);vec3 pint=mix(cf*rz_,alvo*dot(cf,vec3(.3,.59,.11))/dot(ref,vec3(.3,.59,.11)),outra); // pano laranja tingido de outra cor: da folha fica só o claro e escuro
    diffuseColor.rgb=mix(mix(alvo,vec3(.0066,.0046,.0038),kBr),pint,cobre)*tm;`,
  luz: `\nvec3 rz=outgoingLight/max(diffuseColor.rgb,vec3(.003));outgoingLight=diffuseColor.rgb*mix(rz,vec3(dot(rz,vec3(.3,.59,.11))),.78);float vi=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),pl=smoothstep(-.75,-.35,normal.y)*(1.-smoothstep(.25,.7,normal.y))*(1.-step(.1,calor))*kBr;outgoingLight+=pl*(vec3(.05,.0225,.0135)*smoothstep(.4,.5,vi)+vec3(.085,.036,.021)*smoothstep(.62,.72,vi)); /* o rosto preto do Kaelen: o plano que vira para o lado pega o marrom do estudo, em dois degraus */ float qc=calor*(1.+.1*uPressao+.035*sin(uChama.x*2.3+vRep.y*6.+vRep.x*4.)),kq=smoothstep(.2,.5,calor);outgoingLight=mix(outgoingLight,diffuseColor.rgb*(.62+.5*dot(rz,vec3(.3,.59,.11)))+vec3(.16,.36,.5)*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.4),kGe); /* gelo: a luz atravessa, então a sombra é clara, e a beira pega o frio */ vec3 lume=mix(mix(brasa(qc),vec3(1.,.97,.88),.85*smoothstep(.93,1.,calor)),vec3(.93,.98,1.),kGe)*(1.+.2*uPressao*uPressao*(.5+.5*sin(uChama.x*7.)));outgoingLight=mix(outgoingLight*mix(vec3(.94,.95,1.),vec3(.5),kBr),lume,kq);`,
};
/** Colosso: a cor da folha inteira, sem nada para tingir; só a brasa segue a cor da energia. O segundo canal da mistura diz como a luz pega: 0 pano e couro, 0,2 ferro, 0,6 pele (`M`, em scripts/corpo-colosso.mjs). */
TRES.colosso = {
  folha: TRES.kaelen.folha, nua: TRES.kaelen.nua,
  base: `float mt=clamp(vMix.y,0.,1.),eJunta=step(.5,mt),kFe=step(.1,mt)*(1.-eJunta),calor=max(vMix.x,cobre*clamp(fo.a*2.-1.,0.,1.)),tm=exp2((vMix.z-.5)*4.);vec3 cf=pow(fo.rgb,vec3(2.2));
    float mx=max(cf.r,max(cf.g,cf.b)),mn=min(cf.r,min(cf.g,cf.b)),clarao=smoothstep(.45,.75,(mx-mn)/max(mx,.004))*kFe*cobre;cf=mix(cf,vec3(mn)+(mx-mn)*uEnergia/max(.05,max(uEnergia.r,max(uEnergia.g,uEnergia.b))),clarao);diffuseColor.rgb=mix(diffuseColor.rgb,cf,cobre)*tm;`,
  luz: `\nvec3 rz=outgoingLight/max(diffuseColor.rgb,vec3(.003));outgoingLight=diffuseColor.rgb*mix(rz,vec3(dot(rz,vec3(.3,.59,.11))),.7);float qc=calor*(1.+.1*uPressao+.035*sin(uChama.x*2.3+vRep.y*6.+vRep.x*4.)),kq=smoothstep(.2,.5,calor);vec3 lume=mix(brasa(qc),vec3(1.,.97,.88),.85*smoothstep(.93,1.,calor))*(1.+.25*uPressao*uPressao*(.5+.5*sin(uChama.x*7.)));outgoingLight=mix(outgoingLight*vec3(.96,.96,1.),lume,kq);`,
};
/** Espectro: as mesmas contas do Colosso, com o pano frio na sombra e um fio de luz violeta na beira. */
TRES.espectro = { ...TRES.colosso, luz: TRES.colosso.luz.replace('vec3(.96,.96,1.)', 'vec3(.97,.95,1.04)') };
/** Corpos pintados da folha com luz própria por cima (a mistura do vértice é [calor, matéria, tom, brasa]). */
export const PINTADA = /^(magma|estopa|fossil|peste|tempestade|eclipse|almas|vael|kaelen|colosso|espectro)$/;
/** Mapa da pátina (Autômato de Vapor): manchas pintadas, com a borda esfarrapada. Vermelho = azinhavre, verde = cobre, azul = pinceladas claras e escuras. Repete sem emenda.
 *  Cada canal guarda a posição do ponto na fila: a mistura do vértice vira a área coberta. */
let retalhos;
function manchas() {
  if (retalhos) return retalhos;
  const N = 256, d = new Uint8Array(N * N * 4); let s = 23; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, suaviza = (t) => t * t * (3 - 2 * t);
  const ruido = (gx, gy) => { const G = Array.from({ length: gx * gy }, R); return (u, w) => { const x = u * gx, y = w * gy, i = Math.floor(x), j = Math.floor(y), a = suaviza(x - i), b = suaviza(y - j), p = (m, n) => G[((n % gy) + gy) % gy * gx + ((m % gx) + gx) % gx]; return (p(i, j) * (1 - a) + p(i + 1, j) * a) * (1 - b) + (p(i, j + 1) * (1 - a) + p(i + 1, j + 1) * a) * b; }; };
  [[[5, 4, 1], [13, 9, 0.5], [44, 18, 0.24]], [[6, 5, 1], [15, 11, 0.5], [40, 20, 0.22]], [[9, 5, 1], [26, 10, 0.7], [64, 22, 0.35]]].forEach((oitavas, c) => {
    const f = oitavas.map(([x, y, p]) => [ruido(x, y), p]), v = new Float32Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) v[y * N + x] = f.reduce((t, [g, p]) => t + g((x + 0.5) / N, (y + 0.5) / N) * p, 0);
    const fila = Array.from(v.keys()).sort((a, b) => v[a] - v[b]); fila.forEach((k, i) => { d[k * 4 + c] = i / fila.length * 255; });
  });
  for (let i = 3; i < d.length; i += 4) d[i] = 255;
  retalhos = new T.DataTexture(d, N, N); retalhos.wrapS = retalhos.wrapT = T.RepeatWrapping; retalhos.magFilter = T.LinearFilter; retalhos.minFilter = T.LinearMipmapLinearFilter; retalhos.generateMipmaps = true; retalhos.anisotropy = 4; retalhos.needsUpdate = true; return retalhos;
}
/** Mistura por vértice do Autômato: azinhavre, ferro, tom (como no Séptico) e cobre. O metal ganha dois degraus de brilho. */
const PATINA = {
  frag: 'uniform sampler2D uPatina;uniform float uPressao;',
  base: `float eJunta=vMix.y;vec3 pt=texture2D(uPatina,vPin*vec2(1.5,1.15)).rgb;float cob=smoothstep(-.07,.05,vMix.w-pt.g),ver=smoothstep(-.09,.05,vMix.x-pt.r);
    diffuseColor.rgb*=mix(vec3(1.),vec3(.8,.62,.5),cob*.7);diffuseColor.rgb=mix(diffuseColor.rgb,uRosto,ver*(.42+.4*pt.b))*(.86+.26*pt.b);diffuseColor.rgb=mix(diffuseColor.rgb,uJunta,eJunta);
    diffuseColor.rgb=vMix.z<.5?diffuseColor.rgb*mix(.1,1.,vMix.z*2.):mix(diffuseColor.rgb*min(2.*vMix.z,1.5),vec3(.92,.78,.56),max(0.,vMix.z*4.-3.));`,
  luz: `\nfloat esp=dot(normal,normalize(vec3(-.3,.42,.85)));outgoingLight*=mix(1.,mix(.74,1.1,smoothstep(-.1,.95,esp)),1.-eJunta);outgoingLight+=diffuseColor.rgb*(.26*smoothstep(.78,.86,esp)+.4*smoothstep(.945,.965,esp))*(1.-.75*eJunta)*vec3(1.15,1.06,.86);
    float face=step(.9,vMix.z);outgoingLight=mix(outgoingLight,mix(vec3(1.02,.84,.62),vec3(1.35,.46,.1),uPressao*.8)*(.8+.2*topo),face*.9);`,
};
/** Aço polido (Laminar): dois degraus de brilho voltados para a câmera, sombra mais funda embaixo e quinas bem claras. A malha e o carmesim quase não brilham. O quarto canal da mistura vira prata. */
const PRATA = '\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(.4,.41,.45)*(.7+.6*vMix.z),vMix.w);', POLIDO = `\nfloat esp=dot(normal,normalize(vec3(-.28,.4,.87))),liso=(1.-eJunta)*(1.-.55*vMix.x);outgoingLight*=mix(1.,mix(.7,1.1,smoothstep(-.1,.95,esp)),liso);outgoingLight+=diffuseColor.rgb*(.3*smoothstep(.8,.86,esp)+.5*smoothstep(.95,.965,esp))*liso;
    outgoingLight+=(diffuseColor.rgb*.9+.05)*quina*smoothstep(.35,.9,plano)*liso;`;
/** Pelo do Lobisomem. A mistura do vértice é [marca, ventre, tom, matéria]. Marca: até 0,3 tinge de violeta fosco (garras, ponta da cauda); de 0,6 a 1 acende, do violeta ao magenta.
 *  Matéria: 0 pelo, 0,25 pedra lisa (jade), 0,5 metal com brilho em degraus, 0,75 carne (pelo ventre: 0 forro da orelha, 0,33 língua, 0,66 nariz e gengiva, 1 dente), 1 aceso na própria cor (núcleo da máscara, olhos). */
const PELO = {
  base: `float eJunta=vMix.y*step(vMix.w,.1),mMar=smoothstep(.5,.6,vMix.x),mPed=step(.12,vMix.w)*step(vMix.w,.38),mMet=step(.38,vMix.w)*step(vMix.w,.62),mAce=step(.87,vMix.w);
    diffuseColor.rgb=mix(diffuseColor.rgb,uJunta,vMix.y);diffuseColor.rgb=mix(diffuseColor.rgb,vMix.y<.17?vec3(.27,.17,.18):vMix.y<.5?vec3(.4,.1,.13):vMix.y<.84?vec3(.03,.028,.04):vec3(.84,.77,.64),step(.62,vMix.w)*(1.-mAce));
    diffuseColor.rgb=mix(diffuseColor.rgb,uEnergia*vec3(.46,.5,.7)+vec3(.035),smoothstep(0.,.3,vMix.x)*(1.-mMar)*.86);
    diffuseColor.rgb*=vMix.z<.5?mix(.1,1.,vMix.z*2.):vMix.z*2.;`,
  luz: `\nfloat esp=dot(normal,normalize(vec3(-.28,.4,.87)));outgoingLight*=mix(1.,mix(.66,1.08,smoothstep(-.1,.95,esp)),mMet);outgoingLight+=diffuseColor.rgb*(.4*smoothstep(.76,.83,esp)+.7*smoothstep(.93,.955,esp))*mMet*vec3(1.1,1.02,.86)+(diffuseColor.rgb*.8+.04)*quina*smoothstep(.35,.9,plano)*mMet;
    outgoingLight+=diffuseColor.rgb*(.2*smoothstep(.72,.8,esp)+.3*smoothstep(.93,.95,esp))*mPed;
    outgoingLight=mix(outgoingLight,mix(uEnergia*vec3(.32,.3,.46),mix(uEnergia,vec3(1.,.16,.9),.36)*.94,smoothstep(.6,.98,vMix.x))*(.86+.2*topo),mMar);
    outgoingLight=mix(outgoingLight,diffuseColor.rgb*(.72+.36*smoothstep(-.2,.8,esp))+vec3(.3)*smoothstep(.9,.93,esp),mAce);`,
};
/** Vanguarda Imperial. A mistura do vértice é [força, relevo, tom, matéria]. Matéria: 0 placa (cor da peça), 0,1 ouro na cor da peça, 0,2 ouro do corpo, 0,33 pele à mostra, 0,4 couro do corpo, 0,5 couro na cor da peça, 0,6 pano na cor da peça, 0,7 pano do corpo, 0,8 prata, 0,86 pedra verde, 0,93 olho aceso (laranja que vira a cor da energia conforme `uPressao`), 1 aceso.
 *  Força: no pano e na prata, o quanto escurece; no aceso, o quanto brilha (e o tom acima de 0,5 esquenta o miolo). Relevo: detalhe miúdo, com contorno mais fino (boneco.js). Metal ganha brilho em degraus; couro, pele e pano são foscos.
 *  Corpo com `aco` (Punho do Trovão Negro): as molduras brilham frias, e o aceso parte de um azul fundo e sobe com as cargas (`uPressao`). */
const IMPERIO = {
  frag: 'uniform vec3 uPano,uCarne;uniform float uPressao;',
  base: `float mt=vMix.w,mOu=step(.05,mt)*step(mt,.3),mPa=step(.55,mt)*step(mt,.75),mGe=step(.83,mt)*step(mt,.9),mAc=step(.9,mt),eJunta=max(step(.3,mt)*step(mt,.55),mPa);
    if(mt>.05&&mt<.09)diffuseColor.rgb=vec3(.44,.235,.065);else if(mt>.15&&mt<.3)diffuseColor.rgb=uRosto;else if(mt>.3&&mt<.36)diffuseColor.rgb=uCarne;else if(mt>.35&&mt<.45)diffuseColor.rgb=uJunta;else if(mt>.65&&mt<.75)diffuseColor.rgb=uPano;else if(mt>.75&&mt<.83)diffuseColor.rgb=mix(vec3(.4,.41,.44),vec3(.03,.034,.04),vMix.x);else if(mt>.83&&mt<.9)diffuseColor.rgb=vec3(.008,.13,.052);
    diffuseColor.rgb=mix(diffuseColor.rgb,BREU,smoothstep(.04,.96,vMix.x)*mPa);diffuseColor.rgb*=vMix.z<.5?mix(.14,1.,vMix.z*2.):mix(1.,1.75,vMix.z*2.-1.);`,
  luz: `vec3 nW=inverseTransformDirection(normal,viewMatrix);float plano=smoothstep(.12,1.02,.33+.38*normal.z+.62*nW.y-.14*normal.x),metal=1.-eJunta;outgoingLight*=mix(BAIXO,CIMA,plano);
    float quina=smoothstep(.9,1.,li),esp=dot(normal,normalize(vec3(-.28,.4,.87)));outgoingLight=mix(outgoingLight*(1.-.26*quina*(1.-plano)),outgoingLight*1.45+.05,quina*smoothstep(.45,.9,plano)*mix(.12,.3+.5*mOu,metal));
    outgoingLight*=mix(1.,mix(.7,1.08,smoothstep(-.1,.95,esp)),metal);outgoingLight+=diffuseColor.rgb*(.26*smoothstep(.78,.85,esp)+.46*smoothstep(.945,.965,esp))*metal*mix(vec3(1.),vec3(1.2,1.04,.76),mOu*OURO);
    outgoingLight+=vec3(.1,.5,.26)*(.2*smoothstep(.6,.72,esp)+1.2*smoothstep(.94,.955,esp))*mGe;
    outgoingLight=mix(outgoingLight,(mt<.96?mix(vec3(1.25,.2,.015)*(.7+.6*vMix.z)+vec3(0.,.5,.06)*max(0.,vMix.z-.5),uEnergia*1.25+.1,smoothstep(.04,.6,uPressao)):ACESO)*(.86+.2*topo)+(mt<.96?vec3(0.):vec3(.5,.62,.3)*smoothstep(.5,.95,vMix.z)),mAc);`,
};
/** Matéria do Don Cronos: metal grafite, cobre, pedra e pano marmoreados, borracha, camisa, terno, fita, couro e luz. A mistura é [força, relevo, tom, matéria]: 0 metal na cor da peça, .1 cobre (uRosto), .2 pedra, .3 cabos (uJunta), .4 camisa (uCarne), .5 pano na cor da peça,
 *  .6 pano marmoreado na cor da peça, .7 pano do terno (uPano), .8 fita clara (sai da camisa), .9 couro do sapato, 1 aceso. Força: na pedra e no pano marmoreado, quanto dos veios aparece; no pano liso, quanto escurece; no aceso, quanto brilha. */
const TERNO = {
  frag: 'uniform vec3 uPano,uCarne;uniform float uPressao;uniform sampler2D uMarmore;',
  base: `float mt=vMix.w,mCo=step(.05,mt)*step(mt,.15),mPe=step(.15,mt)*step(mt,.25),mMa=step(.55,mt)*step(mt,.65),mSa=step(.85,mt)*step(mt,.95),mAc=step(.95,mt),mPl=step(.45,mt)*step(mt,.75)*(1.-mMa),eJunta=max(step(.25,mt)*step(mt,.95),mPe*.6);
    vec3 mm=texture2D(uMarmore,vPin).rgb;float mar=mPe+mMa,lg=smoothstep(.3,.72,mm.b),wv=mix(mix(.012,.15,lg),mix(.07,.36,lg),mMa)*smoothstep(0.,.8,vMix.x),af=fwidth(mm.r)*.7+.008,veia=(1.-smoothstep(wv-af,wv+af,mm.r))*mar*smoothstep(.05,.35,vMix.x),tin=(1.-smoothstep(wv+.02-af,wv+.035+af,mm.r))*mar*smoothstep(.05,.35,vMix.x);
    if(mCo>.5)diffuseColor.rgb=uRosto;else if(mPe>.5)diffuseColor.rgb=mix(uPano*(.8+.75*mm.g),diffuseColor.rgb*(.72+.5*mm.g),smoothstep(.5,.62,vMix.z+(mm.g-.5)*.26));else if(mt>.25&&mt<.35)diffuseColor.rgb=uJunta;else if(mt>.35&&mt<.45)diffuseColor.rgb=uCarne;else if(mMa>.5)diffuseColor.rgb*=mix(1.,.38+.34*mm.g,smoothstep(.1,.6,vMix.x));else if(mt>.65&&mt<.75)diffuseColor.rgb=uPano;else if(mt>.75&&mt<.85)diffuseColor.rgb=uCarne*.36;else if(mSa>.5)diffuseColor.rgb=vec3(.05,.022,.021);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.007,.007,.012),smoothstep(.04,.96,vMix.x)*mPl);diffuseColor.rgb*=vMix.z<.5?mix(.14,1.,vMix.z*2.):mix(1.,1.75,vMix.z*2.-1.);
    vec3 cVe=mix(uRosto,uCarne*.52,.62)*mix(.82,.6,mMa);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.34,tin);diffuseColor.rgb=mix(diffuseColor.rgb,cVe*(.8+.4*mm.g),veia);float mOu=max(mCo,veia);`,
  luz: `vec3 nW=inverseTransformDirection(normal,viewMatrix);float plano=smoothstep(.12,1.02,.33+.38*normal.z+.62*nW.y-.14*normal.x),metal=1.-eJunta;outgoingLight*=mix(BAIXO,CIMA,plano);
    float quina=smoothstep(.9,1.,li),esp=dot(normal,normalize(vec3(-.28,.4,.87)));outgoingLight=mix(outgoingLight*(1.-.26*quina*(1.-plano)),outgoingLight*1.45+.04,quina*smoothstep(.45,.9,plano)*mix(.1+.2*mPe,.34+.3*mCo,metal));
    outgoingLight*=mix(1.,mix(.72,1.08,smoothstep(-.1,.95,esp)),metal);outgoingLight+=diffuseColor.rgb*(.24*smoothstep(.78,.85,esp)+.42*smoothstep(.945,.965,esp))*max(metal*(1.-mPe),mSa)*mix(vec3(1.),vec3(1.2,1.04,.76),mCo);
    outgoingLight=mix(outgoingLight,mix(vec3(.14,.05,.02),uEnergia*(.94+.2*topo)+vec3(.24,.2,.1)*(1.-quina),vMix.x),mAc);`,
};
/** Mapa do mármore: vermelho = distância até o veio (0 no meio dele, 1 no miolo da célula), verde = tom sorteado da célula com manchas de pincel, azul = onde o veio engrossa. As células têm cantos arredondados. Repete sem emenda. */
let marmore;
function mapaMarmore() {
  if (marmore) return marmore;
  const N = 384, C = 7, d = new Uint8Array(N * N * 4); let s = 77; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, suaviza = (t) => t * t * (3 - 2 * t);
  const ruido = (g) => { const G = Array.from({ length: g * g }, R); return (u, w) => { const x = u * g, y = w * g, i = Math.floor(x), j = Math.floor(y), a = suaviza(x - i), b = suaviza(y - j), p = (m, n) => G[(n % g) * g + (m % g)]; return (p(i, j) * (1 - a) + p(i + 1, j) * a) * (1 - b) + (p(i, j + 1) * (1 - a) + p(i + 1, j + 1) * a) * b; }; };
  const pts = Array.from({ length: C * C }, () => [0.1 + R() * 0.8, 0.1 + R() * 0.8, R()]), grossa = ruido(5), torta = [ruido(11), ruido(11)], pincel = ruido(18), V = new Float32Array(27);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = (x + 0.5) / N, w = (y + 0.5) / N, fx = u * C + (torta[0](u, w) - 0.5) * 0.5, fy = w * C + (torta[1](u, w) - 0.5) * 0.5, i = Math.floor(fx), j = Math.floor(fy); let d1 = 9, q = 0, n = 0;
    for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const p = pts[((j + b + C) % C) * C + (i + a + C) % C], X = a + p[0] - (fx - i), Y = b + p[1] - (fy - j), D = X * X + Y * Y; V[n++] = X; V[n++] = Y; V[n++] = p[2]; if (D < d1) { d1 = D; q = n - 3; } }
    let e = 0; for (n = 0; n < 27; n += 3) if (n !== q) { const X = V[n] - V[q], Y = V[n + 1] - V[q + 1], L = Math.hypot(X, Y), m = ((V[n] + V[q]) * X + (V[n + 1] + V[q + 1]) * Y) / 2 / L; e += Math.exp(-m * 16); } // média suave das distâncias às divisas: arredonda os cantos
    d.set([Math.min(1, Math.max(0, -Math.log(e) / 16 + 0.03) * 2.2) * 255, (V[q + 2] * 0.6 + pincel(u, w) * 0.4) * 255, grossa(u, w) * 255, 255], (y * N + x) * 4);
  }
  marmore = new T.DataTexture(d, N, N); marmore.wrapS = marmore.wrapT = T.RepeatWrapping; marmore.magFilter = T.LinearFilter; marmore.minFilter = T.LinearMipmapLinearFilter; marmore.generateMipmaps = true; marmore.anisotropy = 4; marmore.needsUpdate = true; return marmore;
}
/** Pinturas do corpo: desenhos calculados na pose T, por cima da cor das placas. A última acende com a cor da energia. A ordem é a do shader. */
export const PINTURAS = [['faixas', 'Faixas de corrida'], ['tigre', 'Tigrado'], ['metade', 'Meio a meio'], ['desgaste', 'Pontas gastas'], ['colmeia', 'Colmeia'], ['camuflagem', 'Camuflagem'], ['luvas', 'Luvas e botas'], ['veios', 'Veios de energia']];
export const ACABAMENTOS = [['fosco', 'Fosco'], ['polido', 'Polido'], ['perolado', 'Perolado'], ['neon', 'Neon'], ['ouro', 'Ouro da Torre']];
/** Pelagens do gato do Espantalho. */
export const PELAGENS = [['frajola', 'Frajola'], ['tigrado', 'Tigrado'], ['siames', 'Siamês'], ['malhado', 'Malhado'], ['pintado', 'Pintado']];
export const COR_PINTURA = '#e8ecf2';
const PADRAO = `varying vec3 vP0;uniform float uPadrao,uAcabado;uniform vec3 uTinta2,uEnergia;uniform sampler2D uPintura;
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
  `;
/** Acabamentos: 1 polido (degraus de brilho), 2 perolado (a cor muda com o ângulo), 3 neon (borda acesa), 4 ouro (prêmio da Torre). */
const ACABADO = `float ref=dot(normal,normalize(vec3(-.3,.42,.85)));
  if(uAcabado<1.5)outgoingLight=outgoingLight*mix(.72,1.08,smoothstep(-.1,.9,ref))+(diffuseColor.rgb*.7+.1)*(.32*smoothstep(.8,.86,ref)+.6*smoothstep(.945,.965,ref));
  else if(uAcabado<2.5)outgoingLight=mix(outgoingLight,outgoingLight*(.75+.75*cos(6.2832*(borda*1.15+vec3(0.,.33,.67))))+vec3(.06),.72*smoothstep(.02,.6,borda))+.16*smoothstep(.9,.93,ref);
  else if(uAcabado<3.5)outgoingLight=outgoingLight*.62+uEnergia*(.95*smoothstep(.45,.85,borda)+.05);
  else{float l=dot(outgoingLight,vec3(.3,.59,.11));outgoingLight=mix(mix(vec3(.13,.05,.02),vec3(.62,.3,.06),smoothstep(.0,.16,l)),vec3(1.,.72,.22),smoothstep(.12,.55,l))+vec3(1.,.9,.6)*(.18*smoothstep(.8,.86,ref)+.5*smoothstep(.945,.965,ref));}`;
/** Linha de tinta entre os blocos: o cordão cresce com a distância para não sumir de longe. */
export const TINTA = new T.MeshBasicMaterial({ color: 0x0b0c13, side: T.DoubleSide, fog: false });
TINTA.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'float dist=-(modelViewMatrix*vec4(0.,1.3,0.,1.)).z;vec3 transformed=position+normal*clamp(dist*.0017,.0055,.02);').replace('#include <project_vertex>', '#include <project_vertex>\nvec4 frente=projectionMatrix*vec4(mvPosition.xyz+vec3(0.,0.,.003),1.);gl_Position.z=frente.z/frente.w*gl_Position.w;'); };
TINTA.customProgramCacheKey = () => 'linha';
/** Mapa da madeira: vermelho = placas da casca (0 na fenda, 1 no meio da placa), verde = manchas largas, azul = fibras finas ao longo do veio. Repete sem emenda. */
let lenho;
function mapaMadeira() {
  if (lenho) return lenho;
  const N = 256, d = new Uint8Array(N * N * 4); let s = 41; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, suaviza = (t) => t * t * (3 - 2 * t);
  const ruido = (gx, gy) => { const G = Array.from({ length: gx * gy }, R); return (u, w) => { const x = u * gx, y = w * gy, i = Math.floor(x), j = Math.floor(y), a = suaviza(x - i), b = suaviza(y - j), p = (m, n) => G[(n % gy) * gx + (m % gx)]; return (p(i, j) * (1 - a) + p(i + 1, j) * a) * (1 - b) + (p(i, j + 1) * (1 - a) + p(i + 1, j + 1) * a) * b; }; };
  const C = 7, pts = Array.from({ length: C * C }, () => [R(), R()]), larga = [ruido(4, 4), ruido(9, 9), ruido(26, 26)], fina = [ruido(3, 64), ruido(7, 110)];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = (x + 0.5) / N, w = (y + 0.5) / N, fx = u * C, fy = w * C, i = Math.floor(fx), j = Math.floor(fy); let d1 = 9, d2 = 9;
    for (let n = -1; n < 2; n++) for (let m = -1; m < 2; m++) { const p = pts[((j + n + C) % C) * C + (i + m + C) % C], q = Math.hypot(i + m + p[0] - fx, j + n + p[1] - fy); if (q < d1) { d2 = d1; d1 = q; } else d2 = Math.min(d2, q); }
    d.set([Math.min(1, (d2 - d1) * 1.6) * 255, (larga[0](u, w) * 0.55 + larga[1](u, w) * 0.3 + larga[2](u, w) * 0.15) * 255, (fina[0](u, w) * 0.6 + fina[1](u, w) * 0.4) * 255, 255], (y * N + x) * 4);
  }
  lenho = new T.DataTexture(d, N, N); lenho.wrapS = lenho.wrapT = T.RepeatWrapping; lenho.magFilter = T.LinearFilter; lenho.minFilter = T.LinearMipmapLinearFilter; lenho.generateMipmaps = true; lenho.anisotropy = 4; lenho.needsUpdate = true; return lenho;
}
/** Madeira: anéis de crescimento cortados pelo bloco. `vVeio` = (ao longo do veio, dois eixos a partir do miolo da tora, sorteio do bloco), em metros. `vMix` = casca, cerne, tom.
 *  Na lateral os anéis viram veios em chama; no topo da tora, círculos. A casca cobre por área, com a borda esfarrapada. */
const MADEIRA = {
  base: `vec4 g=vVeio;float eJunta=vMix.y;vec2 mc=vec2(g.x+g.w,g.y+g.z*.7);
    float mn=clamp((texture2D(uMadeira,mc*vec2(1.1,2.1)).g-.5)*2.3+.5,0.,1.),ml=texture2D(uMadeira,mc*vec2(.55,.8)+.3).g,fi=texture2D(uMadeira,mc*vec2(.7,1.9)).b;
    float an=(length(g.yz*vec2(1.,1.12))+(ml-.5)*.085)*50.+g.w*9.,la=fwidth(an),tr=abs(fract(an)-.5)*2.,gr=.8-.28*texture2D(uMadeira,mc*.9+.6).g+(fi-.5)*.3;
    float anel=mix(smoothstep(gr-la,gr+la,tr),.24,smoothstep(.5,1.3,la));
    vec3 lisa=mix(diffuseColor.rgb,uJunta,eJunta);lisa*=mix(vec3(1.04,1.03,1.),vec3(.66,.56,.47),anel*mix(1.,.6,eJunta))*(.88+.24*fi)*mix(1.06,.9,smoothstep(.46,.54,ml));
    float cm=vMix.x-mn*.8-.1,cob=smoothstep(-.012,.012,cm);vec2 cv=mc*vec2(.8,3.6);float pl=texture2D(uMadeira,cv).r,pf=texture2D(uMadeira,mc*vec2(2.1,7.5)+.4).r;
    vec3 cas=uRosto*(pl<.13?.3:pl<.34?.7:pf<.16?.78:1.12)*(.84+.32*mn);
    lisa*=1.-.42*smoothstep(-.09,0.,cm);cas=mix(cas,uRosto*1.5+.08,1.-smoothstep(.0,.035,cm));
    diffuseColor.rgb=mix(lisa,cas,cob);diffuseColor.rgb*=vMix.z<.5?mix(.1,1.,vMix.z*2.):vMix.z*2.;`,
  cor: 'vec3 pin=texture2D(uPintura,vRep.xy*1.15+vRep.z*vec2(.83,.41)).rgb;diffuseColor.rgb*=mix(.82,1.18,pin.r);',
};
/** Matérias das peças soltas. Cada uma: `cor` (desenho da superfície, com `g` = eixos da peça) e, se preciso, `luz` própria por cima da luz do corpo. */
const LISA = 'vec3 pin=texture2D(uPintura,vRep.xy*1.3+vRep.z*vec2(.83,.41)).rgb;diffuseColor.rgb*=mix(.86,1.14,pin.r);';
const BRILHA = '\nfloat esp=dot(normal,normalize(vec3(-.28,.4,.87)));outgoingLight*=mix(.68,1.1,smoothstep(-.1,.95,esp));outgoingLight+=diffuseColor.rgb*(.34*smoothstep(.78,.85,esp)+.6*smoothstep(.94,.96,esp))+(diffuseColor.rgb*.7+.05)*quina*smoothstep(.35,.9,plano);';
const MATERIAS = {
  metal: { cor: LISA, luz: BRILHA },
  corda: { cor: `${LISA}vec4 g=vVeio;float tw=fract(g.x*30.+atan(g.z,g.y)*.318+g.w*5.),tw2=abs(tw-.5)*2.;diffuseColor.rgb*=mix(.42,1.12,smoothstep(.95,.55,tw2))*(.9+.2*step(.5,tw));` },
  folha: { cor: `vec4 g=vVeio;float mn=texture2D(uMadeira,vec2(g.x+g.w,g.y)*2.4).g,nv=abs(g.y);diffuseColor.rgb*=(.8+.42*mn)*mix(1.,1.32,1.-smoothstep(.003,.006,nv))*(1.-.2*step(.8,fract((g.x-nv*.9)*26.)));`, luz: '\noutgoingLight=mix(outgoingLight,diffuseColor.rgb*(.78+.5*topo),.45);' },
  /** Musgo e copa: tufos chapados, mais claros por cima. */
  musgo: { cor: 'float mn=texture2D(uMadeira,vRep.xy*2.6+vRep.z*vec2(1.9,1.3)).g,mf=texture2D(uMadeira,vRep.xy*4.1+vRep.z*2.7).r;diffuseColor.rgb*=(mn>.54?1.22:mn>.44?1.:.76)*(mf<.16?.72:1.);', luz: '\noutgoingLight=mix(outgoingLight,diffuseColor.rgb*(.66+.6*topo),.4);' },
  /** Limo: musgo que cobre só parte da superfície, com a borda esfarrapada (sem contorno a tinta). */
  limo: { cor: 'float cl=texture2D(uMadeira,vRep.xy*1.5+vRep.z*vec2(1.1,.8)).g-.5;if(cl<0.)discard;float mn=texture2D(uMadeira,vRep.xy*2.6+vRep.z*vec2(1.9,1.3)).g,mf=texture2D(uMadeira,vRep.xy*4.1+vRep.z*2.7).r;diffuseColor.rgb*=(mn>.54?1.22:mn>.44?1.:.76)*(mf<.16?.72:1.)*(cl<.012?.55:1.);', luz: '\noutgoingLight=mix(outgoingLight,diffuseColor.rgb*(.66+.6*topo),.4);' },
  pano: { cor: LISA + 'diffuseColor.rgb*=.93+.14*step(.5,fract(vRep.y*9.+pin.g*2.));' },
  couro: { cor: LISA + 'diffuseColor.rgb*=.8+.4*texture2D(uMadeira,vRep.xy*3.1+vRep.z*1.7).g;' },
  osso: { cor: `${LISA}vec4 g=vVeio;float fi=texture2D(uMadeira,vec2(g.x+g.w,g.y+g.z*.7)*vec2(1.1,2.6)).b;diffuseColor.rgb*=fi>.62?.8:1.04;` },
  papel: { cor: 'diffuseColor.rgb*=.96;', luz: '\noutgoingLight=max(outgoingLight,diffuseColor.rgb*.62);' },
  /** Cristal: facetas chapadas, clarão por dentro que cresce até a ponta e borda acesa. */
  cristal: { cor: '', luz: `\nfloat fc=dot(normal,normalize(vec3(-.35,.5,.79))),dn=clamp(vVeio.x*1.6+.45,0.,1.);outgoingLight=diffuseColor.rgb*mix(.34,1.12,smoothstep(-.35,.75,fc))*(.7+.6*dn)+vec3(1.)*.5*step(.9,fc)+diffuseColor.rgb*.75*pow(borda,2.)+(diffuseColor.rgb*.4+.35)*quina*.55;` },
  /** Rocha rachada com brilho por dentro. */
  lava: { cor: LISA, luz: '\nvec2 lv=vRep.xy*1.35+vRep.z*vec2(.9,.6);float fe=texture2D(uMadeira,lv).r,fq=texture2D(uMadeira,lv*.6+.3).g;fe=1.-smoothstep(.05,.13,fe+.09*step(fq,.42));outgoingLight=mix(outgoingLight*(1.-.35*smoothstep(.3,.1,texture2D(uMadeira,lv).r)),uEnergia*1.2+.08,fe);' },
  /** Asa de inseto: película clara com nervuras. */
  membrana: { cor: 'float nv=texture2D(uMadeira,vec2(vVeio.x*1.3+vVeio.w,(vVeio.y+vVeio.z)*2.3)).r;diffuseColor.rgb*=nv<.14?.34:.85+.4*nv;', luz: '\noutgoingLight=mix(outgoingLight,diffuseColor.rgb*(.85+.4*topo),.55);' },
};
/** Luz de cada corpo: tom das faces de baixo, das de cima, e força da luz de contorno. As peças soltas usam a luz do corpo que as veste. */
const LUZ = {
  madeira: { baixo: '.5,.49,.53', cima: '1.5,1.49,1.44', borda: '.5*topo*(1.-.4*vMix.y)' },
  pedra: { baixo: '.31,.335,.4', cima: '1.72,1.7,1.55', borda: '.8*topo*(1.-.7*vMix.y)' },
  quitina: { baixo: '.31,.335,.4', cima: '1.72,1.7,1.55', borda: '.8*topo*(1.-.7*vMix.y)' }, // a carne do Séptico é fosca: quase não pega a luz de contorno
  pintado: { baixo: '.74,.76,.8', cima: '1.6,1.62,1.5', borda: '.3*topo*(1.-.6*eJunta)' }, // a luz da folha já vem pintada: a do jogo só acompanha
  magma: { baixo: '.72,.72,.8', cima: '1.5,1.5,1.44', borda: '.3*topo*(1.-.6*eJunta)*(1.-smoothstep(.1,.5,calor))' },
  estopa: { baixo: '.8,.78,.82', cima: '1.42,1.4,1.34', borda: '.07*topo*(1.-.5*eJunta)*(1.-smoothstep(.1,.5,calor))' },
  fossil: { baixo: '.7,.69,.74', cima: '1.5,1.48,1.42', borda: '.16*topo*(1.-.5*eJunta)*(1.-smoothstep(.1,.5,calor))' },
  peste: { baixo: '.74,.73,.8', cima: '1.44,1.42,1.38', borda: '.14*topo*(1.-.5*eJunta)*(1.-smoothstep(.1,.5,calor))' },
  tempestade: { baixo: '.66,.68,.76', cima: '1.4,1.5,1.62', borda: '.2*topo*(1.-.5*eJunta)*(1.-smoothstep(.1,.5,calor))' },
  almas: { baixo: '.68,.66,.76', cima: '1.46,1.44,1.54', borda: '.22*topo*(1.-.5*eJunta)*(1.-smoothstep(.1,.5,calor))' },
  kaelen: { baixo: '.72,.71,.75', cima: '1.3,1.29,1.28', borda: '.16*topo*(1.-.5*eJunta)*(1.-.9*kBr)*(1.-smoothstep(.1,.5,calor))' },
  colosso: { baixo: '.7,.68,.74', cima: '1.34,1.32,1.28', borda: '.18*topo*(1.-smoothstep(.1,.5,calor))' },
  espectro: { baixo: '.86,.82,.96', cima: '1.72,1.66,1.74', borda: 'vec3(.2,.17,.27)*topo*(1.-smoothstep(.1,.5,calor))' },
  vael: { baixo: '.72,.71,.76', cima: '1.44,1.42,1.42', borda: '.16*topo*(1.-.5*eJunta)*(1.-smoothstep(.1,.5,calor))' },
  eclipse: { baixo: '.68,.66,.72', cima: '1.5,1.46,1.42', borda: '.2*topo*(1.-.5*eJunta)*(1.-smoothstep(.1,.5,calor))' },
  aco: { baixo: '.5,.495,.54', cima: '1.62,1.59,1.53', borda: '.26*topo*(1.-.7*vMix.y)' },
  latao: { baixo: '.31,.335,.4', cima: '1.5,1.45,1.36', borda: '.42*topo*(1.-.6*vMix.y)' },
  lamina: { baixo: '.31,.335,.4', cima: '1.46,1.46,1.44', borda: '.3*topo*(1.-.7*vMix.y)' },
  imperio: { baixo: '.46,.45,.5', cima: '1.66,1.62,1.54', borda: '.24*topo*(1.-.7*eJunta)' },
  terno: { baixo: '.52,.52,.62', cima: '1.62,1.58,1.5', borda: '.26*topo*(1.-.5*eJunta)' },
  pelo: { baixo: '.5,.44,.55', cima: '1.46,1.42,1.5', borda: '.26*topo*(1.-.55*vMix.y)*(1.-smoothstep(.4,.6,vMix.x))' },
};
/** Mistura fixa das peças soltas feitas da matéria do corpo. */
const SOLTA = { madeira: '0.,0.,.5,0.', casca: '1.,0.,.5,0.', cerne: '0.,1.,.5,0.', pedra: '0.,0.,.5,0.', quitina: '0.,0.,.5,0.', aco: '0.,0.,.5,0.', latao: '.36,0.,.5,.3', lamina: '0.,0.,.5,0.', imperio: '0.,0.,.5,0.', terno: '0.,0.,.5,0.', pelo: '0.,0.,.5,0.', magma: '0.,0.,.5,0.', estopa: '0.,.5,.5,0.', fossil: '0.,0.,.5,0.', peste: '0.,0.,.5,0.', tempestade: '0.,0.,.5,0.', eclipse: '0.,0.,.5,0.', almas: '0.,0.,.5,0.', kaelen: '0.,0.,.5,0.', colosso: '0.,0.,.5,0.', vael: '0.,.5,.5,0.' };
/** Material de um lutador. `c.corpo`: matéria do corpo dele. `materia`: numa peça solta, do que ela é feita ('corpo' = igual ao corpo). */
export function tinta(m, zona, c, materia = null) {
  const a = m.material, solta = !!materia, r = new T.MeshToonMaterial({ color: a.color, map: a.map, vertexColors: !!m.geometry.attributes.color, gradientMap: TONS, side: a.map || solta && !/folha|pano|membrana|papel/.test(materia) ? T.FrontSide : T.DoubleSide });
  if (r.map) r.map.anisotropy = 8;
  const pintada = !solta && a.emissiveMap && !!m.geometry.attributes._folha; if (pintada) { a.emissiveMap.colorSpace = T.NoColorSpace; a.emissiveMap.anisotropy = 8; a.emissiveMap.needsUpdate = true; }
  const magma = !solta && PINTADA.test(c.corpo), BR = TRES[c.corpo] || MAGMA, vivo = magma && !!m.geometry.attributes.chama, L = pintada && !magma ? LUZ.pintado : solta && PINTADA.test(c.corpo) ? LUZ.pedra : LUZ[c.corpo], de = materia === 'corpo' ? c.corpo : /^(casca|cerne)$/.test(materia) ? 'madeira' : solta ? (LUZ[materia] ? materia : null) : c.corpo, M = de ? null : MATERIAS[materia]; // `de`: matéria de corpo que esta peça repete
  const lenhosa = de === 'madeira', rochosa = de && !lenhosa, patina = de === 'latao', polido = de === 'lamina', peludo = de === 'pelo', terno = de === 'terno', imperio = terno || de === 'imperio', fosco = /^(aco|imperio|terno)$/.test(c.corpo), DE = terno ? TERNO : IMPERIO, mix = rochosa && (solta || !!m.geometry.attributes._mistura), rosto = !!m.geometry.attributes.rosto;
  const fixa = solta && `vMix=vec4(${SOLTA[materia === 'corpo' ? de : materia] || SOLTA.pedra});`, veio = lenhosa || solta;
  r.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uPadrao: solta ? ZERO : c.padrao, uTinta2: c.tinta2, uAcabado: c.acabado, uEnergia: c.energia, uFrio: c.frio, uQuente: c.quente, uRosto: c.rosto, uSombra: c.sombra, uJunta: c.junta, uAceso: c.aceso, uAcende: c.acende, uAcendeK: c.acendeK, uOnda: c.onda, uBreu: c.breu, uPintura: { value: pintura() }, uMadeira: { value: mapaMadeira() } });
    if (pintada) s.uniforms.uFolha = { value: a.emissiveMap }; if (magma) { s.uniforms.uPressao = c.pressao; s.uniforms.uChama = c.chama; if (c.corpo === 'kaelen') { s.uniforms.uPano = c.pano; s.uniforms.uCarne = c.carne; } }
    if (patina) { s.uniforms.uPatina = { value: manchas() }; s.uniforms.uPressao = c.pressao; }
    if (imperio) { s.uniforms.uPano = c.pano; s.uniforms.uCarne = c.carne; s.uniforms.uPressao = c.pressao; if (terno) s.uniforms.uMarmore = { value: mapaMarmore() }; }
    const at = `attribute float tom;varying float vTom,vAlt,vRosto;varying vec3 vP0,vRep;varying vec4 vMix;${rosto ? 'attribute float rosto;' : ''}${rochosa ? `varying vec2 vPin;${solta ? '' : 'attribute vec2 uv1;'}` : ''}${!solta && (mix || lenhosa) ? 'attribute vec4 _mistura;' : ''}${veio ? `attribute vec4 _veio;varying vec4 vVeio;` : ''}${solta ? 'attribute vec3 aresta;varying vec3 vAre;' : ''}${pintada ? 'attribute vec4 _folha;attribute vec2 _folhak;varying vec4 vFolha;varying vec2 vFolhaK;' : ''}${vivo ? 'attribute vec2 chama;attribute vec3 sobe;uniform vec4 uChama;varying vec2 vChama;' + ONDA : ''}`;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + at).replace('#include <begin_vertex>', `#include <begin_vertex>
      vTom=tom;vAlt=position.y;vP0=vRep=position;vRosto=${rosto ? 'rosto' : '0.'};${fixa || (mix || lenhosa ? 'vMix=_mistura;' : 'vMix=vec4(0.,0.,.5,0.);')}${rochosa ? (solta ? 'vPin=position.xy*1.1+position.z*vec2(.83,.41);' : 'vPin=uv1;') : ''}${veio ? 'vVeio=_veio;' : ''}${solta ? 'vAre=aresta;' : ''}${pintada ? 'vFolha=_folha;vFolhaK=_folhak;' : ''}${vivo ? 'vChama=chama;' + FOGO.vert : ''}`); if (magma && BR.vert) s.vertexShader = s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n' + BR.vert);
    const base = lenhosa ? (solta ? 'vec3 corP=diffuseColor.rgb;' + MADEIRA.base.replace(/uRosto|uJunta/g, 'corP') : MADEIRA.base) : patina ? PATINA.base : peludo ? PELO.base : imperio ? DE.base.replace('BREU', c.aco ? 'vec3(.027,.036,.062)' : 'vec3(.016,.017,.017)') : magma ? (pintada ? BR.folha : BR.nua) + BR.base + (vivo ? FOGO.cor : '') : pintada ? PINTADO.folha + PINTADO.base : mix ? MISTURA.base : solta ? 'float eJunta=0.;' : 'float eJunta=step(1.5,vRosto)*step(vRosto,2.5);diffuseColor.rgb=mix(mix(diffuseColor.rgb,uRosto,step(.5,vRosto)),uJunta,eJunta);diffuseColor.rgb*=1.-.86*step(2.5,vRosto);';
    const cor = lenhosa ? MADEIRA.cor : pintada ? `vec3 antes=diffuseColor.rgb;${PEDRA.cor}diffuseColor.rgb=mix(diffuseColor.rgb,antes,cobre*.9);${magma ? '' : PINTADO.poros}` : rochosa ? PEDRA.cor + (polido ? PRATA : mix && !patina && !peludo && !imperio && !magma ? MISTURA.poros : '') : M.cor;
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${PADRAO}varying float vTom,vRosto,vAlt;varying vec3 vRep;varying vec4 vMix;uniform vec3 uFrio,uQuente,uRosto,uSombra,uJunta,uAcende;uniform float uAceso,uAcendeK,uOnda,uBreu;uniform sampler2D uMadeira;${rochosa ? 'varying vec2 vPin;' : ''}${veio ? 'varying vec4 vVeio;' : ''}${solta ? 'varying vec3 vAre;' : ''}${pintada ? 'varying vec4 vFolha;varying vec2 vFolhaK;uniform sampler2D uFolha;' : ''}${patina ? PATINA.frag : imperio ? DE.frag : magma ? (vivo ? 'varying vec2 vChama;' : '') + MAGMA.frag + (BR.frag && BR !== MAGMA ? BR.frag : '') : ''}`)
      .replace('#include <map_fragment>', `${solta ? 'float mq=min(vAre.x,min(vAre.y,vAre.z)),li=mix(.918,1.,1.-smoothstep(.0025,.006,mq));' : pintada ? 'float li=mix(texture2D(map,vMapUv).r,.93,vFolhaK.y);' : 'float li=texture2D(map,vMapUv).r;'}${base}${cor}
diffuseColor.rgb*=${lenhosa ? '.93+.14*vTom' : pintada ? '.94+.12*vTom' : rochosa ? '.86+.28*vTom' : '.9+.18*vTom'};
float pinta=0.;if(uPadrao>.5){pinta=padrao(vP0)*(1.-eJunta);if(uPadrao<7.5||uPadrao>8.5)diffuseColor.rgb=mix(diffuseColor.rgb,uTinta2*(.72+.3*vTom)*mix(.82,1.12,texture2D(uPintura,vP0.xy*1.15+vP0.z*vec2(.83,.41)).r)${lenhosa ? '*(1.-.3*anel)' : BR !== MAGMA && pintada ? '*clamp(tm,.3,1.7)' : ''},pinta);}`)
      .replace('#include <opaque_fragment>', `vec3 V0=normalize(vViewPosition);float borda=1.-abs(dot(V0,normal)),topo=clamp(normal.y*.75+.4,0.,1.);
        float lado=0.;
        #if NUM_DIR_LIGHTS > 0
        lado=smoothstep(-.15,.35,dot(normalize(normal.xz+1e-4),normalize(directionalLights[0].direction.xz+1e-4)));
        #endif
        ${(c.corpo === 'madeira' ? VERNIZ : imperio ? DE.luz : PEDRA.luz).replace('BAIXO', `vec3(${L.baixo})`).replace('CIMA', `vec3(${L.cima})`).replace('OURO', c.aco ? 'step(mt,.09)' : '1.').replace('ACESO', c.aco ? 'mix(uEnergia*vec3(.16,.18,.26),uEnergia*1.05+.08,clamp(vMix.x*(.12+1.8*uPressao),0.,1.15))*mix(.62,1.3,plano)' : 'mix(vec3(.12,.045,.02),uEnergia*1.05+.08,vMix.x)')}${patina ? PATINA.luz : polido ? POLIDO : peludo ? PELO.luz : ''}
        outgoingLight+=diffuseColor.rgb*${fosco ? 'vec3(.14,.15,.22)' : peludo ? 'mix(vec3(.13,.08,.2),uSombra,.2)' : c.corpo === 'madeira' ? 'mix(vec3(.1,.11,.2),uSombra,.3)' : 'uSombra'}*(1.-topo);
        ${c.corpo === 'fossil' ? 'outgoingLight+=uEnergia*uAceso*.3*smoothstep(.72,1.,borda);' : magma ? 'outgoingLight+=uEnergia*uAceso*(.62*smoothstep(.45,.95,borda)+.08*eJunta);' : imperio ? `outgoingLight+=${c.aco ? 'uEnergia*1.1' : 'vec3(1.15,.62,.14)'}*uAceso*(${c.aco ? '.35*smoothstep(.72,1.,borda)' : '.5*smoothstep(.4,.95,borda)+.4*mOu'});` : 'outgoingLight=mix(outgoingLight,vec3(1.35,.4,.06),.85*uAceso*eJunta);'}
        ${solta ? '' : `if(uAcendeK>.001){float faixaA=uOnda<0.?1.:exp(-pow((vAlt-uOnda)/.22,2.));outgoingLight=mix(outgoingLight,uAcende*(.75+.45*topo),uAcendeK*faixaA*${lenhosa ? 'anel*(1.-cob)' : c.aco ? 'clamp(smoothstep(.25,.7,vMix.x)+.45*smoothstep(.66,1.,borda),0.,1.)*.85' : imperio ? 'mOu*.75' : magma ? 'smoothstep(.2,.6,calor)*.8' : 'smoothstep(.25,.7,vMix.x)'});}`}
        ${c.corpo === 'quitina' ? 'outgoingLight*=vec3(.84,1.07,1.12);' : '' /* o sol da arena é alaranjado: sem isto o verde da folha vira mostarda */}
        outgoingLight+=mix(uFrio,uQuente,lado)*smoothstep(.42,.86,borda)*${L.borda};${magma ? BR.luz : M?.luz || ''}
        if(uPadrao>7.5&&uPadrao<8.5)outgoingLight=mix(outgoingLight,uEnergia*1.25+.12,pinta);
        if(uAcabado>.5){${M && materia !== 'metal' ? '' : ACABADO}}
        if(uBreu>.001)outgoingLight=mix(outgoingLight,outgoingLight*.007+uEnergia*.22*smoothstep(.66,.98,borda)${magma ? '*.4+lume' : ''},uBreu);
        #include <opaque_fragment>`);
  };
  r.customProgramCacheKey = () => ['tinta', c.corpo, c.aco, materia, rosto, mix, pintada, vivo].join(); // o texto do shader muda com a matéria do corpo e a da peça
  return r;
}
const ZERO = { value: 0 };
/** Contorno a tinta: casca invertida. `forte` fica recuada e só aparece na silhueta; a fina marca a divisão das placas. */
const traco = (min, k, max, recuo, cor = 0x0c0e18) => {
  const m = new T.MeshBasicMaterial({ color: cor, side: T.BackSide, fog: false });
  m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 suave;').replace('#include <begin_vertex>', `float dist=-(modelViewMatrix*vec4(0.,1.3,0.,1.)).z;vec3 transformed=position+suave*clamp(dist*${k},${min},${max});`).replace('#include <project_vertex>', `#include <project_vertex>\nvec4 atras=projectionMatrix*vec4(mvPosition.xyz-vec3(0.,0.,${recuo}),1.);gl_Position.z=atras.z/atras.w*gl_Position.w;`); };
  m.customProgramCacheKey = () => 'traco' + [min, k, max, recuo]; return m;
};
export const TRACO_FINO = traco('.004', '.0013', '.016', '.0'), TRACO_FORTE = traco('.0085', '.0034', '.038', '.3');
/** Entre as mechas do cabelo branco o risco é cinza e fino, como na folha; o preto fica só na silhueta. */
export const TRACO_CABELO = traco('.0016', '.0007', '.008', '.0', 0x5a5466), TRACO_CABELO_ESCURO = traco('.0018', '.0007', '.007', '.0', 0x120a08);
/** Halo das fendas: casca macia somada à cena. */
export function halo(c, raio) {
  const m = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false });
  m.onBeforeCompile = (s) => { s.uniforms.uEnergia = c.energia; s.uniforms.uForca = c.forca;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 suave;varying vec3 vS,vP;').replace('#include <begin_vertex>', `vec3 transformed=position+suave*${raio};`).replace('#include <beginnormal_vertex>', 'vec3 objectNormal=suave;').replace('#include <fog_vertex>', '#include <fog_vertex>\nvec3 oN=suave;\n#ifdef USE_SKINNING\noN=(skinMatrix*vec4(oN,0.)).xyz;\n#endif\nvS=normalize(normalMatrix*oN);vP=mvPosition.xyz;');
    s.vertexShader = s.vertexShader.replace('#include <skinbase_vertex>', '#include <skinbase_vertex>').replace('#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )', '#if 1');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vS,vP;uniform vec3 uEnergia;uniform float uForca;').replace('#include <opaque_fragment>', 'float q=max(0.,dot(normalize(vS),normalize(-vP)));gl_FragColor=vec4(uEnergia*pow(q,2.)*.5*uForca,1.);'); };
  m.customProgramCacheKey = () => 'halo' + raio; return m;
}
