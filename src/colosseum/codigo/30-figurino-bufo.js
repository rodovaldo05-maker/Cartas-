// Figurino do Arlequim. As chaves também fazem parte dos visuais salvos.
const corte21=(()=>{
 const tipos={topo:["Cabeça","Head",2.43,.38,.30],mascara:["Máscara","Head",2.34,.26,.16],colar:["Gola","Spine2",2.08,.36,.34],ombros:["Ombros","LeftArm",2.04,.53,.45],punhos:["Punhos","RightForeArm",1.44,.60,-.53],cinto:["Cinto","Hips",1.41,.43,.42],grevas:["Pernas","RightLeg",.58,.51,.44],costas:["Costas","Spine2",1.80,.76,2.73]};
 const trajes={},lista={},keys=Object.keys(tipos);
 const slots={};for(let k of keys)slots[k]={op:null,cor:null};
 const tecido=['#301923','#861128','#f3ead6','#bb9153','#cb0009'];
 function traje(nome,pal,itens=[],aura=null){
  const [pele,junta,rosto,metal,energia]=pal;
  let v={acabamento:"fosco",provoca:"propria",vitoria:"propria",pintura:{op:null,cor:null},aura:{op:aura,cor:aura?energia:null},pele,junta,rosto,metal,energia};
  for(let [i,k] of keys.entries()){
   let [op,cor]=Array.isArray(itens[i])?itens[i]:[itens[i],null];
   v[k]={op:op||null,cor:cor||null}
  }
  return trajes[nome]=v
 }
 traje('Corte',tecido);
 traje('Rei de Copas',['#301727','#c31636','#fff0d0','#f5b64d','#fd3142'],['coroa','lagrimas','renda','reais','renda','copas','guarda',null]);
 traje('Ilusionista',['#171932','#6235af','#ece7ff','#c5bccd','#bf73ff'],['cartola','monoculo','laco','leque','manopla','baralho',null,'naipes']);
 traje('Eclipse',['#211228','#a21241','#ffb588','#ed9650','#ff5227'],['chifres','mordida','plumas','espinhos','garras','corrente','esporas','manto']);
 traje('Pierrot',['#d5d1dd','#212337','#fff7f4','#b0b7ca','#ec3657'],[null,'lagrimas',['renda','#f6e9db'],null,['renda','#f6e9db'],'corrente','sinos',null]);
 traje('Lua de Prata',['#192845','#4886b4','#dcffff','#daeeff','#50eaff'],['lua','baile','plumas','reais','manopla',null,'guarda','halo']);
 traje('Ás de Espadas',['#101426','#365672','#e2ecf8','#89a4b6','#83ebff'],[['cartola','#192038'],'mordida','laco','espinhos','garras','baralho','guarda',null]);
 traje('Carnaval',['#3a134e','#0e968c','#ffdca7','#f3b742','#ff559a'],[['coroa','#ffb644'],'baile','renda','leque','renda','copas','sinos','naipes']);
 traje('Veneno',['#161a28','#398665','#c8efbb','#c1a15b','#89ff58'],[['chifres','#435045'],'monoculo','plumas',null,'garras','corrente','esporas','manto']);
 traje('Sol Poente',['#561d32','#d85826','#fff0d0','#ffd273','#ffda60'],[['lua','#ffe0a1'],'baile','laco','reais','manopla','copas','sinos','halo']);
 const abas={pele:"Veludo",junta:"Listras",rosto:"Máscara",metal:"Metais",energia:"Magia"},foco={},ossos={};
 for(const [k,[label,bone,...f]] of Object.entries(tipos)){
   if(k!=='topo')abas[k]=label;
   foco[k]=f;ossos[k]=bone
 }
 const cores=['#181627','#411937','#821b36','#d4313e','#ec8346','#eebf61','#fbedd4','#98a3c2','#475692','#7846bf','#198d92','#597d4f'];
 const paletas={"":cores,pele:['#301923','#171932','#321329','#57242d','#373241','#d5d1dd','#456573','#161a28','#17433e','#271935'],junta:['#861128','#c31636','#d85826','#f6ba61','#d3dade','#212337','#6235af','#4886b4','#0e968c','#398665'],rosto:['#f3ead6','#fff7f4','#c5bccd','#ffd796','#d9988a','#ed9dcc','#b497e5','#82c2da','#89ccac','#738299'],metal:['#bb9153','#f5b64d','#e7894e','#a9494b','#b0b7ca','#daeeff','#847799','#485167','#bface0','#649699'],energia:['#cb0009','#ff315a','#ff7026','#ffdf66','#90fa62','#25e6bd','#4fd8ff','#598dff','#bf73ff','#ffffff']};
 let rig=ea.bufo;
 Object.assign(rig,{conjuntos:trajes,abas,paletas,foco,ossos,fixos:[],brigam:[],rival:{...trajes.Ilusionista,contra:Fr,provoca:"pescoco"}});
 return {tecido,trajes,lista}
})();

// Os mapas mantêm a arte original. As cores do traje são uniformes por lutador.
function pano21(b,m,zona){
 const o=b.cor,cores=b.cores21??={vel:{value:new W0()},metal:{value:new W0()},mudar:{value:new Float32Array(4)}};
 const face=zona==='07Mascara',pano=!!m.map;
 m.customProgramCacheKey=()=>face?"corte-face21":pano?"corte-mapa21":"corte-base21";
 m.onBeforeCompile=g=>{
  Object.assign(g.uniforms,{uPadrao:o.padrao,uPintura:{value:pQ()},uTinta2:o.tinta2,uAcabado:o.acabado,uEnergia:o.energia,uMascara21:o.rosto,uVel21:cores.vel,uLista21:o.junta,uFio21:cores.metal,uMudar21:cores.mudar});
  g.vertexShader=g.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vP0;").replace("#include <begin_vertex>","#include <begin_vertex>\nvP0=position;");
  g.fragmentShader=g.fragmentShader.replace("#include <common>","#include <common>\n"+lQ+`
   uniform vec3 uMascara21,uVel21,uLista21,uFio21;
   uniform vec4 uMudar21;
  `).replace("#include <color_fragment>",`#include <color_fragment>
    vec3 corBase21=diffuseColor.rgb/max(diffuse,vec3(.0001));
    vec3 c21=sqrt(max(vec3(0.),corBase21));
    float valor21=max(max(c21.r,c21.g),c21.b);
    float risco21=0.;
    ${face?`
    float marfim21=smoothstep(.055,.50,valor21);
    corBase21=mix(corBase21,corBase21*uMascara21*vec3(1.11,1.19,1.4),uMudar21.z*marfim21);
    `:`
    float fio21=smoothstep(.018,.12,c21.g-c21.b)*smoothstep(.23,.54,c21.r);
    float lista21=smoothstep(.027,.188,c21.r-max(c21.g,c21.b))*smoothstep(.14,.37,valor21)*(1.-fio21);
    float sombra21=smoothstep(.018,.105,valor21)*(1.-smoothstep(.31,.70,valor21))*(1.-fio21)*(1.-lista21);
    float v21=valor21*valor21;
    corBase21=mix(corBase21,uVel21*(.055+min(v21*10.5,1.41)),uMudar21.x*sombra21);
    corBase21=mix(corBase21,uLista21*(.025+min(v21*3.85,1.65)),uMudar21.y*lista21);
    corBase21=mix(corBase21,uFio21*(.06+v21*1.86),uMudar21.w*fio21);
    if(uPadrao>.5){
      risco21=padrao(vP0)*(1.-fio21)*smoothstep(.033,.12,valor21);
      if(uPadrao<7.5)corBase21=mix(corBase21,uTinta2*(.08+min(1.1,valor21*1.58)),risco21*.82);
    }
    `}
    diffuseColor.rgb=corBase21*diffuse;
  `).replace("#include <emissivemap_fragment>",pano?"totalEmissiveRadiance*=corBase21;":"#include <emissivemap_fragment>").replace("#include <opaque_fragment>",`
    if (uPadrao>7.5)outgoingLight=mix(outgoingLight,uEnergia*1.18+.075,risco21);
    ${face?'':`if (uAcabado>.5){float borda=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);${AQ}}`}
    #include <opaque_fragment>`);
 }
}
function veste21(b,e){
 const a=b.cores21;if(!a)return;
 a.vel.value.set(e.pele);a.metal.value.set(e.metal||"#bb9153");
 ['pele','junta','rosto','metal'].forEach((k,i)=>a.mudar.value[i]=+(e[k]!==corte21.tecido[i]));
 const corpo=b.corpoInteiro,modelo=b.modelo,inteira=modelo.inteira21??=corpo.geometry;
 let sem=e.topo?.op==="cartola"||e.topo?.op==="chifres";
 if(sem&&!modelo.curta21){
   const g=new ue(),idx=inteira.index.array,bones=modelo.medidas.nomes,donos=inteira.userData.dono,ids=[];
   for(let k=0;k<idx.length;k+=3){
    if(/^Gorro/.test(bones[donos[idx[k]]]))continue;
    ids.push(idx[k],idx[k+1],idx[k+2]);
   }
   for(const [key,v] of Object.entries(inteira.attributes))g.setAttribute(key,v);
   g.setIndex(ids);g.userData=inteira.userData;modelo.curta21=g;
 }
 for(const obj of [corpo,...corpo.children])if(obj.isSkinnedMesh&&(obj.geometry===inteira||obj.geometry===modelo.curta21))obj.geometry=sem?modelo.curta21:inteira
}
// Um único material por peça, inclusive quando mistura tecido, metal e pedras.
function junta21(s){
 const keys=["principal","metal","energia","preto","papel","pano","couro"],parts=[],ranges=[];
 let offset=0;
 for(let [k,partes] of Object.entries(s)){
  for(let obj of partes){parts.push(obj);ranges.push([offset,offset+=obj.P.length/3,keys.indexOf(k)])}
 }
 const g=ZK(parts),id=new Float32Array(offset);
 for(let [x,y,n]of ranges)id.fill(n,x,y);
 g.setAttribute('tecido21',new et(id,1));
 return {zonas:[{zona:'principal',g}],vivas:[]}
}
function joia21(b){
 const m=new Er({color:0xffffff,gradientMap:qv,side:Gr});
 m.customProgramCacheKey=()=>'corte-peca21';
 m.onBeforeCompile=g=>{
  Object.assign(g.uniforms,{uMetal:b.cores21.metal,uEnergia:b.cor.energia,uAcabado:b.cor.acabado,uFriso:b.cor.junta,uBase:b.cores21.vel,uBreu:b.cor.breu});
  g.vertexShader=g.vertexShader.replace("#include <common>","#include <common>\nattribute float tecido21; varying float vTecido21;").replace("#include <begin_vertex>","#include <begin_vertex>\nvTecido21=tecido21;");
  g.fragmentShader=g.fragmentShader.replace("#include <common>",`#include <common>
  varying float vTecido21;uniform vec3 uMetal,uEnergia,uFriso,uBase;uniform float uAcabado,uBreu;`)
   .replace("#include <color_fragment>",`#include <color_fragment>
    float z21=vTecido21;
    vec3 d21=z21<.5?diffuse:z21<1.5?uMetal:z21<2.5?uEnergia:z21<3.5?vec3(.009,.005,.018):z21<4.5?vec3(.91,.80,.63):z21<5.5?uFriso:uBase;
    diffuseColor.rgb=d21;
   `).replace("#include <opaque_fragment>",`
    float borda=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
    float r21=dot(normal,normalize(vec3(-.25,.62,.85)));
    outgoingLight=outgoingLight*.85+d21*(.35+.22*smoothstep(.5,.94,borda));
    outgoingLight+=smoothstep(.78,1.,r21)*(.025+d21*.21);
    if(z21>.5&&z21<1.5)outgoingLight+=.42*smoothstep(.80,.91,r21)*vec3(1.,.87,.60);
    if(z21>1.5&&z21<2.5)outgoingLight+=uEnergia*.74+.45*smoothstep(.69,.92,r21);
    if(uAcabado>.5&&z21<1.5){${AQ}}
    outgoingLight*=1.-.95*uBreu;
    #include <opaque_fragment>`);
 }
 return m
}

(()=>{
 // Partes em espaço de repouso da malha. tD faz a ligação aos ossos e o cache.
 const P='principal',M='metal',E='energia',B='preto',W='papel',R='pano',V='couro';
 const list=corte21.lista,PI=Math.PI,TAU=2*PI,{sin,cos}=Math;
 const add=(slot,op,rotulo,cor,faz)=>(list[slot]??=[]).push({op,rotulo,cor,faz,corte21:true,de:'metal'});
 const pair=(f)=>{for(let s of [-1,1])f(s,s>0?'Left':'Right')};
 function mesh(rows){
  const xyz=[],put=(...v)=>v.forEach(p=>xyz.push(...p)),L=rows[0].length;
  for(let r=1;r<rows.length;r++){
   const a=rows[r-1],b=rows[r];
   for(let i=0;i<L;i++){let j=(i+1)%L;put(a[i],a[j],b[j],b[j],b[i],a[i])}
  }
  const a=rows[0],b=rows[rows.length-1];
  for(let i=1;i<L-1;i++)put(a[0],a[i+1],a[i],b[0],b[i],b[i+1]);
  return new ue().setAttribute("position",new et(new Float32Array(xyz),3))
 }
 const circle=(n,fn)=>Array.from({length:n},(_,i)=>fn(TAU*i/n,i));
 function tier(o,k,x,z,sections,n=12){
  o[k](mesh(sections.map(([h,a,b=a,dx=0,dz=0])=>circle(n,t=>[x+dx+sin(t)*a,h,z+dz+cos(t)*b]))))
 }
 function bead(o,k,[x,h,z],a,b=a,c=a,n=7){
  tier(o,k,x,z,[[h-b,.001,.001],[h-b*.5,a*.8,c*.8],[h,a,c],[h+b*.52,a*.82,c*.82],[h+b,.001,.001]],n)
 }
 function rod(o,k,pts,thick,n=6,close=false){o[k](B0(pts.map(a=>de(...a)),thick,{n,fecha:close}))}
 function band(o,k,x,h,z,rx,rz,wire,n=14){rod(o,k,circle(n,t=>[x+rx*sin(t),h,z+rz*cos(t)]),wire,5,true)}
 function slab(o,k,pts,d=.012){
  o[k](mesh([pts.map(([x,h,z])=>[x,h,z-d]),pts]))
 }
 function blade(o,k,base,tip,w,depth=.023){
  const [x,h,z]=base,[a,b,c]=tip,L=Math.max(.0001,Math.hypot(a-x,b-h)),dx=(h-b)*w/L,dy=(a-x)*w/L;
  let loop=(f,s)=>[[x+(a-x)*f+dx*s,h+(b-h)*f+dy*s,z+(c-z)*f],[x+(a-x)*f,h+(b-h)*f,z+(c-z)*f+depth*s],[x+(a-x)*f-dx*s,h+(b-h)*f-dy*s,z+(c-z)*f],[x+(a-x)*f,h+(b-h)*f,z+(c-z)*f-depth*s]];
  o[k](mesh([loop(0,.42),loop(.32,1),loop(.69,.62),loop(1,.018)]))
 }
 function gem(o,k,x,h,z,w,r,d=.022){
  const level=(pt,s)=>[[x,h+r*s,pt],[x+w*s,h,pt],[x,h-r*s,pt],[x-w*s,h,pt]];
  o[k](mesh([level(z-d,.73),level(z,1),level(z+d,.32)]))
 }
 function heart(o,k,x,h,z,r){
  const p=[[0,-.94],[-.8,-.07],[-.97,.42],[-.74,.82],[-.32,.85],[0,.57],[.32,.85],[.74,.82],[.97,.42],[.8,-.07]];
  const row=(dz,f)=>p.map(([a,b])=>[x+a*r*f,h+b*r*f,z+dz*r]);
  o[k](mesh([row(-.24,.68),row(0,1),row(.21,.74)]))
 }
 function card(o,x,h,z,w,a,k=E,back=false,face=P){
  const v=(u,f,d)=>[x+w*(u*cos(a)-f*sin(a)),h+w*(u*sin(a)+f*cos(a)),z+(back?-1:1)*w*d],
  rect=(u,f,d)=>[v(-u,-f,d),v(u,-f,d),v(u,f,d),v(-u,f,d)];
  o[M](mesh([rect(.52,.78,-.035),rect(.52,.78,.035)]));
  o[face](mesh([rect(.456,.71,.032),rect(.456,.71,.060)]));
  let mark=(u,f,size)=>[v(u,f+size,.061),v(u+size*.72,f,.061),v(u,f-size,.061),v(u-size*.72,f,.061)];
  for(const [u,f,r] of [[0,0,.34],[-.315,.51,.092],[.315,-.51,.092]]){
   const loop=mark(u,f,r);
   o[k](mesh([loop,loop.map(([x,h,z])=>[x,h,z+w*(back?-.024:.024)])]))
  }
 }
 add('topo','coroa','Coroa de Copas','@metal',ctx=>{
  const o=ctx.em('Head');
  tier(o,P,0,.012,[[2.536,.127,.135],[2.562,.142,.143],[2.606,.149,.148]],14);
  band(o,B,0,2.563,.012,.142,.143,.007);band(o,M,0,2.541,.012,.134,.139,.009);
  for(let i=0;i<8;i++){
   const a=i*PI/4,H=i%2?.137:.199,r=.176,u=sin(a),v=cos(a),
    p=[.142*u,2.58,.012+.142*v],q=[r*u,2.58+H,.012+r*v];
   rod(o,P,[p,[.16*u,2.632,.012+.16*v],q],[.062,.044,.004],5);
   bead(o,E,q,.013,.018,.013);
   bead(o,R,[.164*u,2.604,.012+.164*v],.015,.028,.015)
  }
  heart(o,B,0,2.631,.209,.061);heart(o,E,0,2.633,.223,.046);
 });
 add('topo','cartola','Cartola de Ás','@pele',ctx=>{
  const o=ctx.em('Head');
  tier(o,P,0,-.008,[[2.53,.232,.208],[2.551,.233,.207],[2.562,.141,.136],[2.63,.141,.134],[2.807,.164,.154,-.022,-.02],[2.832,.154,.151,-.024,-.024]],16);
  band(o,M,0,2.549,-.008,.233,.208,.0065,16);
  tier(o,R,0,-.008,[[2.56,.145,.142],[2.627,.148,.14]],16);
  band(o,M,-.023,2.815,-.03,.164,.156,.008,16);
  card(o,.086,2.683,.122,.095,-.33,B,false,W);card(o,.038,2.669,.147,.095,.13,E,false,W);
  gem(o,M,.035,2.598,.155,.036,.043);gem(o,E,.035,2.598,.17,.02,.027,.012)
 });
 add('topo','chifres','Chifres do eclipse','#442534',ctx=>{
  const o=ctx.em('Head');
  pair(s=>{
   let pts=[[.081*s,2.535,.012],[.178*s,2.594,.015],[.251*s,2.70,-.037],[.24*s,2.804,-.102],[.197*s,2.854,-.157]];
   rod(o,P,pts,[.076,.065,.045,.022,.001],8);
   for(let i=1;i<4;i++){let b=pts[i],a=pts[i-1],w=[0,.069,.051,.027][i];rod(o,M,[a.map((x,j)=>x*.14+b[j]*.86),b],[w+.006,w],8)}
   blade(o,P,[0,2.537,.127],[s*.183,2.653,.032],.046)
  });
  gem(o,M,0,2.567,.13,.046,.081);gem(o,E,0,2.569,.154,.023,.05,.014)
 });
 add('topo','lua','Diadema lunar','@metal',ctx=>{
  const o=ctx.em('Head');
  rod(o,P,[[-.125,2.755,.119],[-.121,2.66,.128],[-.073,2.595,.139],[0,2.566,.143],[.073,2.595,.139],[.121,2.66,.128],[.125,2.755,.119]],[.002,.021,.039,.044,.039,.021,.002],7);
  gem(o,E,0,2.663,.154,.026,.057);
  pair(s=>{for(let i=0;i<3;i++)blade(o,i===1?M:P,[s*.083,2.547+i*.016,.113],[s*(.29-i*.044),2.62+i*.064,.036],.026,.014)});
 });
 // As peças de rosto seguem o relevo da máscara sem cobrir o sorriso.
 add('mascara','baile','Máscara de baile','@junta',ctx=>{
  const o=ctx.em('Head');
  pair(s=>{
   const path=[[.004,2.427,.167],[.044,2.46,.161],[.104,2.483,.113],[.17,2.538,.093],[.122,2.429,.11],[.059,2.414,.154],[.026,2.406,.164]].map(([x,h,z])=>[s*x,h,z]);
   slab(o,P,path,.013);
   const eye=[[.021,2.426,.174],[.084,2.46,.14],[.064,2.429,.157],[.041,2.421,.171]].map(([x,h,z])=>[s*x,h,z]);slab(o,B,eye,.012);
   rod(o,M,[path[0],path[1],path[2],path[3]],.005,5);
   blade(o,P,[s*.091,2.442,.122],[s*.172,2.472,.079],.019,.012)
  });gem(o,M,0,2.446,.17,.014,.028,.007)
 });
 add('mascara','lagrimas','Lágrimas de rubi','@junta',ctx=>{
  let o=ctx.em('Head');
  pair(s=>{let u=s*.081;
    gem(o,M,u,2.398,.13,.014,.037,.009);gem(o,P,u,2.398,.14,.01,.028,.006);
    rod(o,P,[[s*.018,2.438,.159],[s*.066,2.477,.147],[s*.112,2.497,.105]],[.004,.012,.002],5);
    bead(o,M,[u,2.35,.134],.009)
  })
 });
 add('mascara','monoculo','Monóculo','@metal',ctx=>{
  const o=ctx.em('Head');
  rod(o,P,circle(14,t=>[-.054+.047*sin(t),2.44+.047*cos(t),.16+.014*sin(t)]),.007,6,true);
  rod(o,P,[[-.097,2.441,.143],[-.116,2.425,.105],[-.128,2.417,.045]],.008);
  for(let i=0;i<9;i++)bead(o,M,[-.107-i*.002,2.424-i*.014,.102-i*.003],.006);
  gem(o,E,-.123,2.286,.077,.013,.035,.01)
 });
 add('mascara','mordida','Fera da corte','#463b56',ctx=>{
  const o=ctx.em('Head');
  pair(s=>{
   blade(o,P,[s*.012,2.448,.172],[s*.155,2.529,.061],.028,.013);
   blade(o,P,[s*.083,2.414,.141],[s*.111,2.336,.094],.024,.011);
   blade(o,M,[s*.078,2.389,.143],[s*.061,2.303,.138],.012,.009);
   rod(o,E,[[s*.026,2.421,.171],[s*.066,2.444,.158],[s*.084,2.46,.13]],[.002,.008,.002]);
  });gem(o,M,0,2.465,.161,.013,.033,.01)
 });
 function frill(o,k,n,a,b,coord){
   const row=(r,f)=>circle(n*2,(t,i)=>coord(t,r,((i%2)*2-1)*f));
   o[k](mesh([row(a,.002),row(b*.98,.026),row(b,.026),row(a+.002,.004)]))
 }
 add('colar','renda','Gola de renda','#f7ead4',ctx=>{
   let o=ctx.em('Spine2');
   frill(o,P,16,.08,.242,(t,r,d)=>[r*sin(t),2.21+d+.04*(r/.24)-.049*cos(t),r*cos(t)*.88]);
   band(o,M,0,2.21,0,.146,.138,.012);
   gem(o,M,0,2.157,.208,.067,.072,.017);
   heart(o,E,0,2.158,.229,.046);
 });
 add('colar','laco','Laço de gala','@junta',ctx=>{
   let o=ctx.em('Spine2');
   pair(s=>{
    let a=[[s*.01,2.179,.192],[s*.136,2.247,.148],[s*.151,2.196,.152],[s*.126,2.102,.148],[s*.01,2.147,.192]];
    slab(o,P,a,.048);rod(o,M,a.slice(1,4),.006);
    blade(o,P,[s*.017,2.164,.19],[s*.104,2.014,.175],.036,.015)
   });gem(o,M,0,2.17,.2,.052,.044,.022);gem(o,E,0,2.17,.223,.027,.026,.014)
 });
 add('colar','plumas','Gola de corvo','@pele',ctx=>{
  const o=ctx.em('Spine2');
  for(let i=0;i<16;i++){
   let a=TAU*i/16,x=sin(a),z=cos(a),l=1-Math.max(0,z),r=.23+.07*l;
   blade(o,i%3?P:R,[x*.112,2.151,z*.115],[x*r,2.141+.217*l+(i%2)*.04,z*r],.064,.044)
  }
  pair(s=>rod(o,M,[[.19*s,2.211,.092],[.099*s,2.117,.179],[0,2.072,.202]],.011));
  gem(o,P,0,2.126,.208,.044,.082);gem(o,E,0,2.128,.227,.024,.05,.013)
 });
 add('ombros','reais','Dragonas reais','@metal',ctx=>pair((s,n)=>{
  const o=ctx.em(n+'Arm'),x=s*.307;
  tier(o,P,x,0,[[2.177,.169,.151],[2.213,.165,.155],[2.265,.1,.106],[2.281,.049,.053]],10);
  band(o,M,x,2.183,0,.17,.155,.012);
  for(let i=0;i<11;i++){
   const t=PI*i/10;
   let a=[x+.155*s*sin(t),2.174,.144*cos(t)],b=[a[0]+s*sin(t)*.025,2.099-.043*sin(t),a[2]+.028*cos(t)];
   rod(o,i%3?P:M,[a,b],[.012,.019],5)
  }
  gem(o,E,x,2.22,.154,.045,.043,.017)
 }));
 add('ombros','espinhos','Ombreiras de espinhos','@pele',ctx=>pair((s,n)=>{
  let o=ctx.em(n+'Arm'),x=s*.317;
  tier(o,P,x,0,[[2.092,.16,.12,.042*s],[2.18,.208,.163],[2.269,.174,.104], [2.284,.06,.03]],8);
  band(o,M,x,2.182,0,.204,.164,.011,8);
  for(let i=-1;i<=1;i++){
   let a=[s*(.32+.09*i),2.212,.075*i],b=[s*(.407+.139*i),2.464-.084*Math.abs(i),.136*i];
   rod(o,P,[a,b],[.076,.002]);rod(o,M,[a,a.map((v,j)=>v*.8+b[j]*.2)],[.08,.068])
  }
  gem(o,M,x,2.169,.154,.056,.08,.014);gem(o,E,x,2.169,.17,.031,.053,.011)
 }));
 add('ombros','leque','Dragonas de cartas','#fbe7c2',ctx=>pair((s,n)=>{
  const o=ctx.em(n+'Arm');
  for(let i=0;i<3;i++)card(o,s*(.242+i*.071),2.227-.025*i,.086+i*.025,.134,-s*(.26+i*.4),i%2?B:E);
  rod(o,M,[[s*.175,2.192,.12],[s*.31,2.136,.158],[s*.441,2.11,.119]],.018)
 }));
 function cuff(o,s,x,r,t,k=P){
  const cols=[[-t*.5,r*.99],[-t*.32,r],[t*.42,r],[t*.5,r*.91]];
  o[k](mesh(cols.map(([f,a])=>circle(10,v=>[s*(x+f),2.119+a*cos(v),.008+.98*a*sin(v)]))))
 }
 add('punhos','renda','Punhos de renda','#f9e8ce',ctx=>pair((s,n)=>{
  const o=ctx.em(n+'ForeArm');
  cuff(o,s,.9,.092,.082,M);
  frill(o,P,11,.069,.151,(t,r,f)=>[s*(.906+.63*(r-.066)+f),2.119+r*cos(t),.01+r*sin(t)]);
  bead(o,E,[s*.902,2.117,.104],.025);
 }));
 add('punhos','manopla','Manoplas da guarda','@pele',ctx=>pair((s,n)=>{
  const o=ctx.em(n+'ForeArm');
  cuff(o,s,.804,.124,.262);
  for(let x of [.683,.789,.919])cuff(o,s,x,.132,.025,M);
  gem(o,M,.795*s,2.119,.141,.106,.061,.016);gem(o,E,.795*s,2.119,.158,.074,.03,.011)
 }));
 add('punhos','garras','Garras do conde','@metal',ctx=>pair((s,n)=>{
  const o=ctx.em(n+'ForeArm');
  cuff(o,s,.838,.125,.162,V);cuff(o,s,.907,.123,.044,M);
  for(let i=0;i<3;i++){
   let x=s*(.771+i*.068);
   blade(o,P,[x,2.194,.014],[x-.125*s,2.427-.042*i,.018],.043,.031)
  }
  gem(o,P,.827*s,2.132,.138,.055,.067);gem(o,E,.827*s,2.132,.16,.022,.041,.016)
 }));
 function strap(o){
   tier(o,V,0,0,[[1.458,.233,.17],[1.547,.22,.166]]);
   band(o,M,0,1.461,0,.239,.177,.01);band(o,M,0,1.551,0,.224,.171,.009)
 }
 add('cinto','copas','Fivela de Copas','@junta',ctx=>{
  let o=ctx.em('Hips');strap(o);
  pair(s=>{for(let i=1;i<4;i++)gem(o,M,.062*i*s,1.505,.19-.014*i,.023,.036,.01)});
  heart(o,M,0,1.502,.187,.083);heart(o,P,0,1.502,.211,.064);
 });
 add('cinto','baralho','Porta-cartas','#f4dbbb',ctx=>{
  let o=ctx.em('Hips');strap(o);
  pair(s=>{
   for(let i=0;i<3;i++)card(o,s*(.123+.039*i),1.459-.024*i,.186-i*.014,.126,-s*(.09+i*.34),i===1?E:B);
   rod(o,V,[[.061*s,1.429,.209],[.228*s,1.365,.181]],.021,5)
  });gem(o,M,0,1.5,.187,.063,.064);gem(o,E,0,1.5,.213,.03,.032)
 });
 add('cinto','corrente','Correntes do baile','@metal',ctx=>{
  let o=ctx.em('Hips');strap(o);
  pair(s=>{
   for(let i=0;i<2;i++)o[P](Ca(de(s*.018,1.51,.191),de(s*.231,1.5,.124),10,.016,.0065,.11+.068*i));
   gem(o,M,.207*s,1.418,.141,.034,.084);gem(o,E,.207*s,1.417,.162,.016,.047,.01)
  });gem(o,P,0,1.487,.192,.052,.083)
 });
 add('grevas','guarda','Grevas da guarda','@pele',ctx=>pair((s,n)=>{
  let o=ctx.em(n+'Leg'),x=.112*s;
  tier(o,P,x,0,[[.287,.074,.089],[.375,.076,.082],[.687,.093,.094],[.84,.103,.108],[.958,.114,.113]],9);
  for(let [y,r] of [[.32,.09],[.694,.098],[.915,.114]])band(o,M,x,y,0,r,r,.012,10);
  gem(o,M,x,.806,.101,.09,.221,.03);gem(o,P,x,.815,.133,.07,.18,.017);gem(o,E,x,.876,.154,.027,.057,.015)
 }));
 add('grevas','esporas','Esporas aladas','@metal',ctx=>pair((s,n)=>{
  const o=ctx.em(n+'Leg'),x=.112*s;
  tier(o,V,x,0,[[.316,.082,.087],[.46,.079,.083],[.5,.096,.098]]);
  band(o,M,x,.48,0,.092,.092,.014);
  for(let i=0;i<3;i++)blade(o,P,[s*.177,.35,.01],[s*(.222+.033*i),.675-i*.075,-.11-i*.039],.043,.022);
  gem(o,E,.148*s,.417,.087,.028,.055,.014)
 }));
 add('grevas','sinos','Guizos de cena','@junta',ctx=>pair((s,n)=>{
  let o=ctx.em(n+'Leg'),x=.112*s;
  tier(o,P,x,0,[[.301,.111,.1],[.424,.134,.125],[.465,.084,.089]],10);band(o,M,x,.442,0,.114,.115,.017);
  for(let i=0;i<4;i++){
   let a=(i-1)*PI/2;
   bead(o,M,xtr(.308),.033);bead(o,B,xtr(.274),.01);
   function xtr(h){return [x+.097*sin(a),h,.099*cos(a)]}
  }
 }));
 add('costas','naipes','Leque de naipes','#f6e8d4',ctx=>{
  const o=ctx.em('Spine2');
  pair(s=>{
   for(let i=0;i<4;i++){
    let t=.51+.365*i,x=s*sin(t)*.549,h=2.021+.508*cos(t),z=-.269-.035*i;
    rod(o,M,[[s*.093,2.00,-.178],[x,h,z]],.025);
    card(o,x,h,z,.25,-s*t,(i+(s<0))%2?E:B,true);
    card(o,x,h,z+.019,.25,-s*t,(i+(s<0))%2?E:B)
   }
  });
  gem(o,M,0,2,-.285,.146,.219,.062);
  gem(o,E,0,2,-.361,.095,.143,.045)
 });
 add('costas','manto','Asas de vampiro','@junta',ctx=>{
  const o=ctx.em('Spine2');
  pair(s=>{
   const p=(x,h,z)=>[s*x,h,z],a=p(.065,1.965,-.155),b=p(.342,2.206,-.34),c=p(.652,2.433,-.381),
   arc=[p(.86,2.067,-.403),p(.804,2.014,-.442),p(.706,1.884,-.455),p(.648,1.733,-.49),p(.567,1.813,-.493),p(.411,1.735,-.475),p(.278,1.564,-.426),p(.194,1.746,-.342),a];
   for(let i=0;i<arc.length-1;i++)slab(o,P,[c,arc[i],arc[i+1]],.018);
   slab(o,P,[a,b,c],.023);
   rod(o,B,[a,b,c,arc[0]],[.071,.055,.046,.009],7);
   rod(o,M,[a.map((x,i)=>i===2?x-.051:x),b.map((x,i)=>i===2?x-.051:x),c.map((x,i)=>i===2?x-.044:x)],[.022,.019,.011]);
   for(let i of [3,6,8])rod(o,B,[c,arc[i]],[.03,.007],5);
   rod(o,B,arc,.011,5);
   blade(o,M,c,p(.63,2.564,-.388),.037,.024);
   bead(o,E,c,.052,.05,.061)
  })
 });
 add('costas','halo','Halo de ouros','@metal',ctx=>{
  const o=ctx.em("Spine2"),z=-.349;
  for(let a of [-1,1]){
    rod(o,V,[[a*.102,1.958,-.145],[a*.24,1.772,z],[a*.38,1.905,z]],.035)
  }
  const around=(r,t,f=0)=>[r*sin(t),2.246+r*cos(t),z+f];
  rod(o,P,circle(36,t=>around(.594,t)),.019,6,true);
  rod(o,M,circle(36,t=>around(.526,t)),.008,5,true);
  for(let i=0;i<12;i++){
   let t=i*PI/6,r=i%3===0?.708:.656;
   slab(o,P,[around(.489,t,.011),around(.585,t-.079,.011),around(r,t,.011),around(.585,t+.079,.011)],.032);
   if(!(i%2))bead(o,E,around(.59,t),.026,.032,.037)
  }
 });
})();

JE.bufo=corte21.lista;i8.bufo={...i8.laminar,nome:"Capoeira e garras",texto:"Provoque com a ginga e mude de lado com o enxame. A mordida consome até três marcas.",golpes:{...i8.laminar.golpes,cruzado:"garras em arco",corteH:"corte de garra",corteSobe:"garra ascendente",corteX:"garras cruzadas",cartas:"duas adagas de sombra",pinca:"corte duplo",falcao:"garras em mergulho"}};um.bufo=["#a00b32","#1d0917","#f0c483"];Gi.bufo=l4.bufo="#ff3554";nV.bufo="@@arte/123.webp@@";

i8.kaelen_detona={...i8.trovao,nome:"Boxe peek-a-boo e kickboxing",texto:"Guarda fechada, esquivas curtas e ganchos por dentro. Combine o direto com os chutes de canela."};
i8.kaelen_polar={...i8.almas_impacto,nome:"Muay Thai",texto:"Atraia para o clinche, encaixe cotoveladas e joelhadas e abra espaço com o teep."};
nV.detona="@@arte/124.webp@@";l4.detona='#ff902d';
nV.polar="@@arte/125.webp@@";l4.polar='#76caff';

