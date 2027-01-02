let dialog=document.createElement('dialog'),banner=document.createElement('div'),note=document.createElement('div')
dialog.id='lounge';banner.id='cinema11';note.id='call11';document.body.append(dialog,banner,note)
let tab=4,index=0,timer,clock=0,begin=-9,winTime=0,photos=["@@arte/126.webp@@", "@@arte/127.webp@@", "@@arte/128.webp@@"],skins=['Original','Aura de jade','Aura rubi','Aura imperial'],colors=['#fff','#48ffe8','#ff406d','#ffd232']
function button(k,label,c=''){return '<button data-op="'+k+'" class="'+c+'">'+label+'</button>'}
function hero(){return profiles(_e).id}

function orders(){return [['Primeira vitória','Vença uma partida',data.win,1,30],['Sequência','Faça um combo de 3 golpes',data.combo,3,25],['Guarda firme','Apare dois ataques',data.parry,2,35],['Explorador','Complete lutas nas três arenas',[1,2,4].filter(n=>n&data.seen).length,3,60],['Invencível','Vença três partidas',data.win,3,20],['Do dia','Conclua duas lutas hoje',data.plays,2,25]]}
function paint(){daily();
let content='',a=hero(),list=orders()
if(tab===3){
content='<section class="view11" style="background-image:linear-gradient(transparent 45%,#09081af2),url('+photos[index]+')">'+button('prev','‹')+'<div><small>0'+(index+1)+' / 03　 •　'+times11[index]+'</small><strong>'+courtNames11[index]+'</strong></div>'+button('next','›')+'</section><footer>'+button('random','Aleatória a cada luta',data.stage===-1?'hot':'')+button('pick','Escolher arena','hot')+'</footer>'


}else if(tab===4){content=journal()}else if(tab===1){
content='<section class="list11">'+list.map(([title,goal,val,max,cost],i)=>'<div><strong>'+title+'</strong><span>'+goal+'</span><b>'+Math.min(val,max)+' / '+max+'</b>'+button('take'+i,data.got.includes(i)?'Servido':'+'+cost+' Grãos',!data.got.includes(i)&&val>=max?'hot':'locked')+'</div>').join('')+'</section>'
}else content='<section class="list11">'+skins.map((v,i)=>'<div><img style="filter:drop-shadow(0 0 5px '+colors[i]+')" src="'+nV[a]+'"><strong style="color:'+colors[i]+'">'+v+'</strong><span>Retrato e xícara</span>'+button('wear'+i,i===data.wear?'Em uso':data.own.includes(i)?'Equipar':i*40+' Grãos',i===data.wear?'':data.own.includes(i)||data.gold>=i*40?'hot':'locked')+'</div>').join('')+'</section>'
dialog.innerHTML='<nav>'+(tab===3?'<strong>Cenários</strong>':[[4,'Carreira'],[1,'Desafios'],[2,'Visuais']].map(([j,v])=>button('tab'+j,v,tab===j?'hot':'')).join(''))+'<b>'+data.gold+' Grãos</b>'+button('close','×')+'</nav>'+content



}
function step(d){if(tab===3){index=(index+d+3)%3;paint()}}
function open(t){tab=t;index=data.stage<0?arena11:data.stage;paint();dialog.showModal()}
function update(){document.querySelectorAll('.stage11').forEach(el=>el.innerText='Arena  ›  '+(courtNames11[data.stage]||'Aleatória'));save()}
$('#career15').onclick=()=>open(4)
for(let id of ['#vs','#torre']){let el=document.createElement('button');el.className='stage11';el.onclick=()=>open(3);$(id).append(el)}
update()
dialog.onclick=e=>{
let k=e.target.dataset.op;if(!k)return
let i=Number(k.slice(-1))
if(k==='close')return dialog.close()
if(k==='prev'||k==='next')return step(k==='prev'?-1:1)
if(k==='pick'||k==='random'){data.stage=k==='pick'?index:-1;update();return dialog.close()}
if(k.startsWith('tab'))tab=i





if(k.startsWith('pose')&&i<level(_e.id))data.styles[_e.id]=i




if(k.startsWith('take')){let [,,v,m,c]=orders()[i];if(v>=m&&!data.got.includes(i)){data.gold+=c;data.got.push(i)}}
if(k.startsWith('wear')){if(!data.own.includes(i)&&data.gold>=40*i){data.gold-=40*i;data.own.push(i)}if(data.own.includes(i))data.wear=i}
save();paint()}
let x
dialog.ontouchstart=e=>x=e.touches[0].clientX
dialog.ontouchend=e=>{let d=e.changedTouches[0].clientX-x;if(Math.abs(d)>55&&tab===3){e.preventDefault();step(d<0?1:-1)}}
window.addEventListener('keydown',e=>{if(dialog.open){e.stopImmediatePropagation();if(e.key==='Escape')dialog.close();if(e.key.startsWith('Arrow'))step(e.key==='ArrowLeft'?-1:1)}},true)
function intro(){
if(!$a.entrada||DT!==1)return 1.4
for(let r of [_e,Oe])if(!gB[r.id]&&r.b.acoes.entrada)r.b.fazer("entrada")
let a=profiles(_e),b=profiles(Oe)
begin=clock;banner.innerHTML='<div>'+courtNames11[arena11]+'</div><div>'+_e.nat.nome+'　“'+(line(a.id,b.id)||a.call)+'”　　 '+Oe.nat.nome+'　“'+(line(b.id,a.id)||(a.id===b.id?"Conheço esse truque.":b.call))+'”</div>'
banner.className='';void banner.offsetHeight;banner.className='roll11';return 2.7
}
function reward(w){
winTime=clock;record(w)
let gain=w?20:5
data.gold+=gain;data.win+=+w;data.seen|=1<<arena11;data.combo=Math.max(data.combo,fs.maior,fs.maior2||0);data.parry+=fs.aparos;save()
$('#r-winner').insertAdjacentHTML('beforeend','<span style="color:#ffca21">　+'+gain+' Grãos</span>')
}
function taunt(r){note.innerText=r.nat.nome+'　“'+profiles(r).call+'”';note.hidden=false;clearTimeout(timer);timer=setTimeout(()=>note.hidden=true,1550)}
const cup=new Te(),v=()=>new s0(),pos=b=>b.getWorldPosition(v()),q=b=>b.getWorldQuaternion(b.quaternion.clone())
function part(g,c,y,x=0){let m=new k0(g,new JA({color:c}));cup.add(m);m.position.set(x,y,0);return m}
part(new Kt(.092,.089,.024,18),0x531c18,-.008)
let porcelain=part(new Kt(.098,.071,.145,18),0xfff6df,0)
part(new Kt(.101,.101,.014,18),0xffae11,.07)
part(new Kt(.091,.091,.004,18),0x401604,.079)
part(new Mn(.056,.014,6,16),0xffbb33,0,-.105)
cup.visible=false;si.add(cup)
let restore=[]
function keep(b){restore.push([b,b.quaternion.clone()])}
function aim(b,c,t){
 let origin=pos(b),d=pos(c).sub(origin).normalize(),to=t.clone().sub(origin).normalize()
 keep(b);b.quaternion.copy(q(b.parent).invert().multiply(q(b).setFromUnitVectors(d,to)).multiply(q(b)))
}
function sip(r,t){
 const bones=r.b.ossos,h=bones.Head?.o,u=bones.RightArm?.o,f=bones.RightForeArm?.o,w=bones.RightHand?.o
 if(!h||!u||!f||!w)return
 let amount=(1-Math.cos(Math.min(1,t/1.4)*Math.PI))*.5*(.5+.5*Math.cos(Math.max(0,t-1.4)*1.55))
 let dir=lt(r.dir).clone(),side=v().set(-dir.z,0,dir.x),a=pos(u),L=pos(f).distanceTo(a),R=pos(w).distanceTo(pos(f)),size=Math.min(1.35,(L+R)/.68)
 if(L*R<1e-6)return
 let at=pos(h).addScaledVector(dir,(.36-.14*amount)*size).addScaledVector(side,.14*(1-amount)*size)
 at.y+=(-.36+.32*amount)*size
 let goal=at.clone().addScaledVector(side,.17*size);goal.y-=.06*size
 let axis=goal.clone().sub(a),D=Math.min(axis.length(),L+R-.0001),along=(D*D+L*L-R*R)/(2*D)
 axis.normalize()
 let bias=side.clone().multiplyScalar(.68);bias.y=-1;bias.addScaledVector(axis,-bias.dot(axis)).normalize()
 aim(u,f,a.addScaledVector(axis,along).addScaledVector(bias,Math.sqrt(Math.max(0,L*L-along*along))))
 aim(f,w,goal)
 cup.visible=true;cup.scale.setScalar(size);cup.rotation.set(-.52*amount,r.dir,0,'YXZ');cup.position.copy(at).add(pos(w).sub(goal))
 porcelain.material.color.set(colors[data.wear])
}
Object.assign(data,{xp:data.xp||{},history:data.history||[],styles:data.styles||{}})
if(Array.isArray(data.decorOwned))data.gold+=[1,2].reduce((sum,id)=>sum+(data.decorOwned.includes(id)?id*30:0),0)
for(let key of ['decorOwned','decor','guests','talked','friends'])delete data[key]
save()
function daily(){
 let d=new Date(),k=d.toDateString()
 if(data.day!==k){data.day=k;data.got=data.got.filter(i=>i!==5);data.plays=0;data.daily=false;}
}
daily()
function level(id){return Math.min(10,1+Math.floor((data.xp[id]||0)/100))}
function rank(id){let n=level(id);return n>=8?'Lenda':n>=5?'Campeão':n>=3?'Veterano':'Aprendiz'}
function record(w){
 daily()
 let id=_e.id
 data.plays++;data.xp[id]=(data.xp[id]||0)+(w?50:20)+Math.min(20,fs.maior*2)
 data.history.unshift([_e.nat.nome,Oe.nat.nome,arena11,w,fs.maior,Math.floor(fs.tempo)])
 data.history.length=Math.min(12,data.history.length)
}





function journal(){
 let id=_e.id,l=level(id),xp=data.xp[id]||0
 return '<section class="journal"><div><strong>'+_e.nat.nome+' • '+rank(id)+'</strong><p>Maestria '+l+' / 10　 ·　'+xp+' XP</p><progress max="100" value="'+(l===10?100:xp%100)+'"></progress><p>Pose de vitória</p>'+['Padrão','Punho','Reverência','Desafio'].map((x,i)=>button('pose'+i,i+1>l?'Nv. '+(i+1)+' · '+x:x,(data.styles[id]||0)===i?'hot':i+1>l?'locked':'')).join('')+'</div><div><strong>Últimas lutas</strong>'+(data.history.map(([a,b,m,w,c,t])=>'<p><b>'+(w?'Vitória':'Derrota')+'</b>　'+a+' × '+b+'<br>'+courtNames11[m]+' · '+t+' s · Combo ×'+c+'</p>').join('')||'<p>Complete uma partida para registrar o resultado.</p>')+'</div></section>'
}





























































































































































































































































































let animateWorld=world12(),impact=-4,force=0,drag=new WeakMap(),dust=new WeakMap(),lastHit=-5
let cool=$('#botoes [data-a=habilidade]'),dial=document.createElement('i')
dial.className='dial12';cool.append(dial)
function hit(r,m,h,v){
 if(nt!=='luta'||!v)return
 let ht=(v.y-r.p.y)/Math.max(.5,r.b.osso('Head',new s0()).y-r.p.y)
 let f=Math.min(1,.18+m/1000+(h?.32:0))
 drag.set(r,{t:clock,ht,f})
 if(clock-lastHit>.065||h){lastHit=clock;er.poeira(r.p,h?7:3,h?2.1:1)}
 if(h||m>550||r.hp<=m){impact=clock;force=r.hp<=m?1:f}
}
function combat(dt){
 animateWorld(clock)
 if(nt!=='luta')return
 let wait=_e.tEsperaH||0
 dial.hidden=!(wait>0&&!_e.coro?.par)
 if(!dial.hidden)dial.style.setProperty('--arc',360*(1-Math.min(1,wait/(_e.nat.esperaH||wait)))+'deg')
 for(let r of [_e,Oe]){
 if(!r.morto&&r.noChao&&r.mov?.lengthSq?.()>.24&&clock-(dust.get(r)||0)>.24&&!$a.leve){dust.set(r,clock);er.poeira(r.p,2,.8)}
 let fx=drag.get(r)
 if(!fx||clock-fx.t>.26||r.morto)continue
 let k=fx.f*Math.sin((clock-fx.t)*Math.PI/.26)
 let b=r.b.ossos[fx.ht>.8?'Head':fx.ht>.49?'Spine2':'Spine']?.o
 if(b){keep(b);b.rotateX(k*(fx.ht>.8?-.29:.21));b.rotateZ(k*(r===_e?1:-1)*.09)}
 }
}
function zoom12(){
 if(nt!=='luta'||$a.leve||yr||clock-impact>.38||clock-impact<0)return 0
 return Math.sin(Math.PI*(clock-impact)/.38)*force*4.8
}
function draw(dt){
 clock+=dt
 try{
 combat(dt);
 if(nt==='resultado'&&yM&&clock-winTime>.8)sip(yM,clock-winTime-.8)
 else if(['luta','menu','vs','intro'].includes(nt))for(let r of [_e,Oe]){
 if(!r.b.raiz.visible||r.morto||r.acao||r.defende||r.tonto||r.vaidade||r.mov?.lengthSq?.()>.01)continue
 let i=profiles(r).i,t=clock*(1.7+i*.034)+i*1.8,low=nt==='luta'&&r.hp<r.teto*.26,beat=Math.sin(low?clock*5:t),gesture=Math.pow(.5+.5*Math.cos(t*.52),5)
 function turn(name,x,y=0,z=0){let b=r.b.ossos[name]?.o;if(!b)return;keep(b);b.rotateX(x);b.rotateY(y);b.rotateZ(z)}
 turn('Spine2',low?.17+.072*beat:.023*beat,low?0:.045*Math.sin(t*.56))
 turn('Head',low?.22+.08*beat:.045*beat,gesture*(i%2?-.17:.17),low?.09:.04*Math.sin(t*.7))
 if(low){turn('Mandibula',.13+.1*beat);turn('LeftArm',.15);turn('RightArm',.15)}
 else turn(['RightForeArm','LeftForeArm','LeftShoulder','RightShoulder','Neck'][i%5],.11*gesture,gesture*.09,gesture*(i%2?.08:-.08))
 }
 VT()
 }finally{cup.visible=false;for(let [b,q] of restore)b.quaternion.copy(q);restore.length=0}
}
return {draw,intro,taunt,reward,hit,pose:r=>r===_e?['','punho','reverencia','chamar'][data.styles[r.id]||0]:'',start(){court11(data.stage<0?Math.floor(Math.random()*3):data.stage)},zoom(){return ['intro','contagem'].includes(nt)&&!$a.leve?Math.max(0,1-(clock-begin)/2.4)*9:zoom12()}}
})()
;
window.__arena = { todos: async () => {
  for (let a46 in NW) await qM(a46);
}, criarSons: lT, get sons() {
  return xM;
}, som: vn, jogs: sr, vistas: v2, lado: Su, camera2: Um, comanda: M2, desenha: VT, visao: Mc, abertura: Ki, final: FA, abreFinal: DW, festeja: Y8, funde: Im, get estado_() {
  return nt;
}, get musica() {
  return c1;
}, get audio() {
  return bn;
}, luzes: yu, enfeites: JE, fotografa: VW, heroi: _e, rival: Oe, jogo: Fa, escolha: Io, NATUREZAS: ea, KITS: Ea, nomeDe: K2, visuais: zA, ia: Ae, passo: UW, avanca: GW, fx: er, filmar: BT, comando: mW, camera: Br, render: uo, cena: si, get combo() {
  return Lu;
}, get estado() {
  return nt;
}, get ensaio() {
  return qo;
}, get conta() {
  return fs;
}, iniciar: Bm, abrirMenu: rl, ensaia: OW, opcoes: $a, recordes: jo, palco: hs, telas: ci };
