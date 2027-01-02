// Point on the cervical chain, separate from the bones carrying the skin.
function addCollar(b){
 const neck=b.ossos.Neck?.o,head=b.ossos.Head?.o;
 if(!head)return;
 const mount=neck||b.ossos.Spine2.o,tip=new pl();
 tip.name="ContatoPescoco";
 tip.position.copy(mount.worldToLocal(head.getWorldPosition(new s0()))).multiplyScalar(neck?.46:.84);
 mount.add(tip);b.contatoPescoco=tip;
}
const alcanceVertical={
 // Body catches need an opponent launched by a blow. Sweeps and planted locks stay on the ground.
 giro:.96,extincao:1.55,injeta:.64,inocula:.71,empala:1.32,descarga:.82,cobranca:.86,
 presa:.89,mumia:1.95,marionete:1.48,choque:1.12,fornalha:1.84,eclipse:2.12,suprema:1.55,
 seda:1.14,demolicao:1.06,abraco:1.25,veu:1.66,pulso:.92,chaveGelo:.67,tectonica:1.54,
 drenoFantasma:1.36,agarraCodigo:.94,mordida:1.24
};
const apanhaPulo=new Set(['mumia','eclipse','fornalha','marionete','suprema','veu','tectonica','drenoFantasma','empala']);
function pegaAltura(f,v,dy){
 if(v.morto||v.invuln>0||v.agarrado||v.pego||v.buf?.fly||v.codigo?.foraDeFase||/preso|carregado|tombo/.test(v.acao||''))return false;
 if(v.noChao&&!v.voa)return dy<=1.6;
 const kind=f.nat.agarra,lim=kind==='agarraCodigo'&&f.postura===5?1.76:alcanceVertical[kind];
 if(!lim||!v.voa&&!apanhaPulo.has(kind)&&!(kind==='agarraCodigo'&&f.postura===5))return false;
 const lift=f.b.sk.r.Neck.y-2.26,body=v.b.sk.r.Hips.y-1.4;
 return dy<=Math.max(.35,lim+Vt(lift*.35-body*.3,-.23,.31));
}
function acolheAlvo(f,v){
 if(v.noChao&&!v.voa)return;
 const g=f.pegada;
 g.inicioAr=v.p.clone();g.centro.y=0;g.vInicial=Vt(v.vy,-7,5);
 g.tempoAr=Vt(.13+g.inicioAr.y*.079,.14,.29);
 v.voa=false;v.noChao=true;v.vy=v.malabares=v.tParede=v.tBloq=0;v.v.set(0,0,0);
 v.preso=0;v.caca=null;v.b.lado=0;
}
function conduzAlvo(f,t,dt){
 const g=f.pegada,v=f.vitima;
 if(g.inicioAr)v.p.y=g.anterior??0;
 f.passoAgarrao(t,dt);
 if(f.pego&&g.inicioAr&&t<g.tempoAr){
   g.anterior=v.p.y;
   const u=t/g.tempoAr,w=u*u*(3-2*u);
   v.p.y=Math.max(0,(g.inicioAr.y*(1-w)+g.vInicial*t*(1-u)**2)+w*g.anterior);
   if(t<.105){let y=v.p.y;v.p.lerp(g.inicioAr,1-bEase(t/.105));v.p.y=y}
 }else g.inicioAr=null;
}
function cervical(f){
 const o=f.b,s=o.segura,em=s?.em;
 if(f.acao==="remate"&&nt==="finaliza"){
   if(em?.Left?.[0]==="Neck")return ["Left",em.Left[1]];
   if(em?.Right?.[0]==="Neck")return ["Right",em.Right[1]];
 }
 if(!f.pego||f.acao!=="arremessar")return null;
 const t=o.tAcao,d=o.acoes.arremessar.solta;
 switch(f.nat.agarra){
  case "mordida":return ["Left",bEase((t-.19)/.16)*(1-bEase((t-.76)/.17)),-1];
  case "demolicao":return ["Both",bEase(t/.105)*(1-bEase((t-d+.21)/.16))];
  case "abraco":return ["Both",bEase((t-.48)/.09)*(1-bEase((t-.61)/.17)),-1];
  case "tectonica":return ["Left",bEase(t/.15)*(1-bEase((t-.43)/.12))];
  case "marionete":return ["Left",bEase((t-.16)/.1)*(1-bEase((t-.66)/.14))];
  case "inocula":return ["Left",bEase((t-.76)/.14)*(1-bEase((t-1.24)/.13)),-1];
 }
 return null;
}
function alvoCervical(v,side,modo,back){
 const b=v.b,center=b.contatoPescoco.getWorldPosition(new s0());
 const radius=Vt(b.sk.r.Neck.y*.051,.088,.185);
 const signed=side==="Left"?1:-1;
 return center.add(new s0(-signed*(modo==="Both"?.89:.27)*radius*back,0,back*radius*(modo==="Both"?.53:1)).applyQuaternion(b.raiz.quaternion))
}
const poseAntes=new WeakMap();
function desfazContato(o){
 const saved=poseAntes.get(o);if(!saved)return;
 for(let [bone,q] of saved)bone.quaternion.copy(q);
 poseAntes.delete(o);o.dobraMeias();o.raiz.updateMatrixWorld(true);
}
function giraContato(o,j,delta,w){
 const parent=j.parent.getWorldQuaternion(new Re()),q=j.quaternion;
 let list=poseAntes.get(o);if(!list)poseAntes.set(o,list=[]);list.push([j,q.clone()]);
 const next=parent.clone().invert().multiply(delta).multiply(parent).multiply(q);
 q.slerp(next,w);j.updateWorldMatrix(false,true)
}
function pontoPalma(o,side){
 let pos=n=>o.ossos[side+n].o.getWorldPosition(new s0());
 let wrist=pos("Hand"),digit=o.ossos[side+"HandMiddle1"];
 return digit?wrist.lerp(pos("HandMiddle1"),.68):wrist;
}
function seguraGarganta(f,v){
 const o=f.b,b=v.b,link=cervical(f);
 o.contatoAtual=null;
 if(!link||!b.contatoPescoco||link[1]<=.001||f.morto||v.fora)return;
 let [mode,w,back=1]=link;
 o.raiz.updateMatrixWorld(true);b.raiz.updateMatrixWorld(true);
 const hands=mode==="Both"?["Left","Right"]:[mode];
 // When the arm is at its limit, share the residual reach with the upper trunk.
 // Rotate about the lower spine rather than stretching the wrist or sliding the feet.
 let need=0;
 for(let side of hands){
  const at=n=>o.ossos[side+n].o.getWorldPosition(new s0()),A=at("Arm"),B=at("ForeArm"),C=at("Hand");
  const reach=A.distanceTo(B)+B.distanceTo(C)+C.distanceTo(pontoPalma(o,side));
  need=Math.max(need,A.distanceTo(alvoCervical(v,side,mode,back))-reach+.014)
 }
 if(need>0&&f.nat.agarra!=="tectonica"){
  let away=o.raiz.position.clone().sub(b.raiz.position).setY(0).normalize();
  for(let [body,axis,part] of [[b,away,.63],[o,away.clone().negate(),.49]]){
    let pivot=body.ossos.Spine.o,center=pivot.getWorldPosition(new s0());
    let delta=body.contatoPescoco.getWorldPosition(new s0()).sub(center);
    let target=delta.clone().addScaledVector(axis,Math.min(.19,need*part));
    giraContato(body,pivot,new Re().setFromUnitVectors(delta.normalize(),target.normalize()),w)
  }
 }
 let metrics=o.contatoAtual=[];
 for(let side of hands){
  const joint=s=>o.ossos[side+s].o,pos=s=>joint(s).getWorldPosition(new s0());
  const target=alvoCervical(v,side,mode,back);
  const arm=joint("Arm"),elbow=joint("ForeArm"),hand=joint("Hand");
  const A=pos("Arm"),B=pos("ForeArm"),C=pos("Hand"),P=pontoPalma(o,side);
  let upper=A.distanceTo(B),lower=B.distanceTo(C),palm=P.sub(C),dir=target.clone().sub(A).normalize();
  const orient=hand.getWorldQuaternion(new Re());
  let bend=new Re().setFromUnitVectors(palm.clone().normalize(),dir);
  bend=new Re().slerp(bend,Vt((target.distanceTo(A)-upper-lower+.21)/.22,.36,1));
  const wanted=target.clone().sub(palm.applyQuaternion(bend)),axis=wanted.clone().sub(A).normalize();
  let d=Vt(wanted.distanceTo(A),Math.abs(upper-lower)+.004,(upper+lower)*.998);
  let x=(upper*upper-lower*lower+d*d)/(2*d),z=Math.sqrt(Math.max(0,upper*upper-x*x));
  let pole=B.clone().sub(A);pole.addScaledVector(axis,-axis.dot(pole));
  const normal=new s0(side==="Left"?.41:-.41,-.91,-.18).applyQuaternion(o.raiz.quaternion);
  normal.addScaledVector(axis,-normal.dot(axis));pole.addScaledVector(normal,.12).normalize();
  let mid=A.clone().addScaledVector(axis,x).addScaledVector(pole,z),end=A.clone().addScaledVector(axis,d);
  const aim=(bone,p,q)=>giraContato(o,bone,new Re().setFromUnitVectors(p.normalize(),q.normalize()),w);
  aim(arm,B.sub(A),mid.sub(A));
  const pivot=pos("ForeArm");
  aim(elbow,pos("Hand").sub(pivot),end.sub(pivot));
  giraContato(o,hand,bend.multiply(orient).multiply(hand.getWorldQuaternion(new Re()).invert()),w);
  metrics.push({side,w,erro:pontoPalma(o,side).distanceTo(target),altura:target.y,dist:target.distanceTo(A),max:upper+lower+palm.length()});
 }
 o.dobraMeias();o.raiz.updateMatrixWorld(true);
}
// Adjust pelvis and spine through the existing leg solver so boots stay grounded.
function alinhaPostura(o,r){
 const f=o.atleta;if(!f||f.b!==o||!f.rival)return;
 const link=cervical(f.rival),ataque=cervical(f);
 if(!link&&!ataque)return;
 const self=!!ataque,a=self?f:f.rival,v=self?f.rival:f;
 const [side,w,back=1]=ataque||link;
 const type=a.acao==="remate"?"cena":a.nat.agarra;
 if(w<.001||type==="tectonica"||type==="mordida")return;
 const b=v.b.sk,A=a.b.sk,tall=b.r.Neck.y-A.r.LeftArm.y;
 const lift=Math.max(0,v.p.y-a.p.y),gap=Vt((tall+lift-.2)/.92,0,1);
 const lerp=(key,value,weight=w)=>{let j=T0[key];r[j]+=(value-r[j])*weight};
 if(!self){
   const h=Vt(tall+lift-.345,0,b.L*.48);
   lerp('qy',Math.max(.43,Math.min(r[T0.qy],.95-h/b.L)));
   const inclinacao=back*(type==='inocula'?13:10+6*gap);
   lerp('qi',inclinacao*.35);
   lerp('ti',inclinacao*.65);
   lerp('qz',back*.036);
   lerp('hi',-inclinacao*.64);
 }else{
   const high=Vt(tall-.15,0,1);
   lerp('qy',.90+.079*high,.9*w);
   lerp('qi',6+5*(1-high),.73*w);
   lerp('ti',8+3*(1-high),.77*w);
   lerp('qz',.08,.87*w);
   if(type==="inocula"){lerp("qg",0);lerp("tg",22)}
 }
}
function impulsoVertical(a){
 const d=a.distancia()-a.folga,normal=d>1.3?6:2,v=a.rival;
 if(!v?.voa||!alcanceVertical[a.nat.agarra]||d>2.96||d<1.62||v.invuln>0)return normal;
 // A short step on a confirmed launch. The contact frame still checks actual distance.
 let reach=1.75+(a.nat.braco||0),dt=a.b.acoes.agarrar.acerto[0];
 let gap=d-reach+.14+Math.min(.23,v.emp.length()*.08);
 return Math.max(normal,Math.min(11.9,gap*8/(1-Math.exp(-8*dt))));
}

var YW = Object.defineProperty;
var HT = (a46) => (e) => {
  var t = a46[e];
  if (t) return t();
  throw new Error("Module not found in bundle: " + e);
};
var bt = (a46, e) => () => {
  try {
    return e || a46((e = { exports: {} }).exports, e), e.exports;
  } catch (t) {
    throw e = 0, t;
  }
}, KW = (a46, e) => {
  for (var t in e) YW(a46, t, { get: e[t], enumerable: true });
};
