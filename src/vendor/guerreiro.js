// Extraído sem alterações de assets/originais/RoubaBoss-laboratorio-de-movimento.html (gerador paramétrico do
// guerreiro + catálogo de movimentos + motor de poses). Só as linhas 'module.exports' viraram exportações ES.
'use strict';
/*
 * ROUBA-BOSS | Gerador paramétrico do guerreiro
 * JavaScript puro. O eixo Z aponta para cima, a frente fica em -Y.
 * Medidas do desenho em unidades locais. A saída usa metros.
 * Para trocar cores, use criarGuerreiro({cores: {'Cachecol • tangerina':'197DD2'}}).
 */
function criarGuerreiro({cores={},altura=1.8}={}) {
  const juntas=[], pecas=[], dados=[], faces=[];
  const zero=[0,0,0], rad=Math.PI/180;
  const sub=(a,b)=>a.map((v,i)=>v-b[i]);
  const add=(a,b)=>a.map((v,i)=>v+b[i]);
  const mul=(a,k)=>a.map(v=>v*k);
  const unit=a=>mul(a,1/(Math.hypot(...a)||1));
  const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u];
  const mediaZ=pts=>pts.reduce((s,p)=>s+p[1],0)/pts.length;
  function mat(nome,hex,metal=0,rugosidade=.52,luz=0) {
    const cor=(cores[nome]||hex).replace('#','');
    return {nome,rgb:cor.match(/../g).map(s=>parseInt(s,16)),metal,rugosidade,luz};
  }
  function girar([x,y,z],ang) {
    const [a,b,c]=ang.map(v=>v*rad),{cos,sin}=Math;
    [y,z]=[y*cos(a)-z*sin(a),y*sin(a)+z*cos(a)];
    [x,z]=[x*cos(b)+z*sin(b),-x*sin(b)+z*cos(b)];
    return [x*cos(c)-y*sin(c),x*sin(c)+y*cos(c),z];
  }
  function group(nome,pivo,parent=null,ang=zero){
    const j={nome,pivo,parent,ang,id:juntas.length};
    juntas.push(j);
    return j;
  }
  // Triangulação de contornos côncavos, inclusive o sorriso, a coroa e os ganchos.
  const area=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  function ordem(p){
    let soma=0;
    for(let i=0;i<p.length;i++) soma+=area(zero,p[i],p[(i+1)%p.length]);
    return soma>0?p:p.slice().reverse();
  }
  function triangular(p){
    const ids=p.map((_,i)=>i),out=[];
    while(ids.length>3){
      const ok=ids.findIndex((b,i)=>{
        const a=ids[(i+ids.length-1)%ids.length],c=ids[(i+1)%ids.length];
        if(area(p[a],p[b],p[c])<=1e-7)return false;
        if(ids.some(d=>d!==a&&d!==b&&d!==c&&area(p[a],p[b],p[d])>=0&&area(p[b],p[c],p[d])>=0&&area(p[c],p[a],p[d])>=0))return false;
        out.push([a,b,c]);return true;
      });
      if(ok<0)throw Error('Contorno inválido');
      ids.splice(ok,1);
    }
    out.push(ids);return out;
  }
  // Recuo das bordas para o chanfro. Limita a ponta nos cantos agudos.
  function recuar(p,b){
    return p.map((v,i)=>{
      const a=unit(sub(v,p[(i+p.length-1)%p.length])),c=unit(sub(p[(i+1)%p.length],v));
      const k=b/Math.max(.72,1+a[0]*c[0]+a[1]*c[1]);
      return add(v,[-(a[1]+c[1])*k,(a[0]+c[0])*k]);
    });
  }
  // Cada camada guarda uma altura e uma seção plana. Conectar as camadas gera o volume.
  function volume(nome,pos,camadas,m,b=0,ang=zero,eixo='z'){
    const inicio=faces.length,n=camadas[0][1].length;
    let [z0,p0]=camadas[0], [z1,p1]=camadas.at(-1);
    b=Math.min(b,(z1-z0)*.42);
    if(b>0) {
      camadas[0]=[z0+b,p0];camadas[camadas.length-1]=[z1-b,p1];
      camadas.unshift([z0,recuar(p0,b*.72)]);
      camadas.push([z1,recuar(p1,b*.72)]);
    }
    const curva=camadas.map(([z,p])=>p.map(([x,y])=>{
      const v=eixo==='y'?[x,-z,y]:eixo==='x'?[z,x,y]:[x,y,z];
      return add(pos,girar(v,ang));
    }));
    function face(a,b,c,d) {
      const normal=unit(cross(sub(b,a),sub(c,a)));
      const k=dados.length;
      for(const p of d?[a,b,c,d]:[a,b,c])dados.push({p,normal,m,id:P.id});
      faces.push(k,k+1,k+2);
      if(d)faces.push(k,k+2,k+3);
    }
    for(const [i,j,k] of triangular(p0)){
      face(curva[0][k],curva[0][j],curva[0][i]);
      face(curva.at(-1)[i],curva.at(-1)[j],curva.at(-1)[k]);
    }
    for(let l=1;l<curva.length;l++)for(let i=0;i<n;i++){
      const j=(i+1)%n;
      face(curva[l-1][i],curva[l-1][j],curva[l][j],curva[l][i]);
    }
    pecas.push({nome,material:m.nome,junta:P.nome,inicio,quantidade:faces.length-inicio});
  }
  function secao(w,d,c,x=0,y=0){
    const a=w/2,h=d/2;
    return [[-a+c,-h],[a-c,-h],[a,-h+c],[a,h-c],[a-c,h],[-a+c,h],[-a,h-c],[-a,-h+c]].map(p=>add(p,[x,y]));
  }
  function loft(nome,pos,perfis,m,b,ang){
    volume(nome,pos,perfis.map(([z,...medidas])=>[z,secao(...medidas)]),m,b,ang);
  }
  function box(nome,pos,[w,d,h],m,b,ang){
    b=Math.min(b,w*.38,d*.38,h*.38);
    const p=secao(w,d,b);
    volume(nome,pos,[[-h/2,p],[h/2,p]],m,b,ang);
  }
  function panel(nome,pts,y,d,m,b,ang){
    const x=pts.reduce((s,p)=>s+p[0],0)/pts.length,z=mediaZ(pts);
    const p=ordem(pts.map(q=>sub(q,[x,z])));
    volume(nome,[x,y,z],[[-d/2,p],[d/2,p]],m,b,ang,'y');
  }
  function gancho(x,pts,m,b){
    const p=ordem(pts);
    volume('Garra forjada',[x,0,0],[[-18,p],[18,p]],m,b,zero,'x');
  }
  function cyl(nome,pos,r,d,m,eixo='z',b=1,n=12){
    const p=Array.from({length:n},(_,i)=>[r*Math.cos(i*2*Math.PI/n),r*Math.sin(i*2*Math.PI/n)]);
    volume(nome,pos,[[-d/2,p],[d/2,p]],m,b,zero,eixo);
  }

  // Paleta e construção do personagem. Os sinais -1 e 1 espelham os lados.
  let skin = mat('Pele • caramelo', 'C77742');
  let skin2 = mat('Pele • mandíbula', 'AD5838');
  let ear = mat('Orelhas • interior', '8B3C27');
  let nose = mat('Nariz', 'AC4F28');
  let hc = ['301D21', '382325', '402626', '2B191E', '452B2B', '352024'].map((c,i) => mat('Cachos • ' + String(i), c, 0, 0.55));
  let ink = mat('Sobrancelha', '22151A');
  let white = mat('Esclera', 'FFF1D5');
  let tooth = mat('Sorriso', 'FFFAE8');
  let lip = mat('Boca', '54221B');
  let pup = mat('Pupila', '271316');
  let ir = mat('Olho • âmbar', 'A55215', 0.15, 0.29);
  let iris = mat('Mel', 'F9A22C', 0.1, 0.4);
  let hi = mat('Brilho', 'FFFFFF', 0, 0.25, 0.35);
  let iv = mat('Marfim', 'FFE6BE');
  let wrap = mat('Linho', 'DEC49B');
  let tape = mat('Curativo', 'FFD398');
  let nav = mat('Colete • índigo', '22253D');
  let nav2 = mat('Reforços azuis', '323550');
  let dark = mat('Tecido • sombra', '131626');
  let trou = mat('Calça • petróleo', '214344');
  let pocket = mat('Bolsos • verde', '2A4C4B');
  let deep = mat('Calça • dobras', '173335');
  let orange = mat('Cachecol • tangerina', 'F24A03');
  let light = mat('Laranja • luz', 'FF7306');
  let deepo = mat('Laranja • vinco', 'CB3706');
  let rub = mat('Sola • borracha', 'FF690A');
  let boot = mat('Botas • noite', '292538');
  let edge = mat('Botas • reforços', '39364B');
  let brown = mat('Couro', '663522');
  let brown2 = mat('Couro • aba', '925133');
  let brown3 = mat('Couro • borda', '4E291F');
  let gold = mat('Latão', 'E39A3E', 0.57, 0.34);
  let gl = mat('Luvas', '30202C');
  let gl2 = mat('Palma', '432D33');
  let metal = mat('Titânio', '9D9595', 0.67, 0.32);
  let steel = mat('Aço', '635D6C', 0.62, 0.33);
  let gun = mat('Grafite', '373341', 0.58, 0.37);
  let black = mat('Juntas', '181923', 0.38, 0.44);
  let tung = mat('Chanfros', 'CFCBC7', 0.66, 0.27);
  let cyan = mat('Energia • turquesa', '00AFC6', 0.15, 0.22, 0.76);
  let aqua = mat('Energia • anéis', '13F4FF', 0.15, 0.21, 1.2);
  let teal = mat('Isolador', '007887', 0.45, 0.35);

  let root = group('RB • Guerreiro | raiz', [0, 0, 0]);

  let hips = group('Quadril', [0, 0, 638], root);

  const spine=group('Coluna',[0,0,660],hips);
  let chest = group('Tórax', [0, 0, 735], spine);

  let head = group('Cabeça', [0, 0, 1045], chest, [2, -7, -4]);
  let P = head;
  loft('Rosto', [0, 0, 1208], [[-162, 337, 272, 34], [-137, 372, 305, 36], [118, 372, 305, 36], [158, 327, 280, 35]], skin, 6);
  for (const s of [-1, 1]) {
    box('Orelha', [s * 192, 0, 1153], [72, 80, 118], skin, 14);
    box('Concha', [s * 214, -36, 1158], [28, 12, 63], ear, 5);
    box('Lóbulo', [s * 208, -42, 1143], [19, 10, 27], skin, 4);
    P=group('Olho.'+(s>0?'E':'D'),[87*s,-155,1174],head);
    box('Olho • contorno', [s * 87, -154, 1174], [93, 8, 65], ink, 3);
    box('Olho • branco', [s * 87, -158, 1171], [87, 5, 56], white, 2);
    let x = s * 87 + 5;
    box('Íris', [x, -161, 1173], [49, 5, 58], ir, 2);
    box('Íris • base', [x, -164, 1151], [39, 3, 10], iris, 1);
    box('Pupila', [x, -165, 1180], [32, 4, 40], pup, 2);
    box('Reflexo', [x + 10, -168, 1193], [15, 3, 15], hi, 1);
    box('Reflexo pequeno', [x - 12, -167, 1158], [6, 3, 6], hi, 1);
    P=group('Sobrancelha.'+(s>0?'E':'D'),[79*s,-162,1220],head);
    panel('Sobrancelha', [[20, 1192], [135, 1214], [135, 1246], [20, 1222]].map(([a, h]) => [s * a, h]), -168, 31, ink, 3);
  }
  P=head;
  loft('Nariz', [2, -164, 1135], [[-10, 33, 25, 3], [9, 23, 19, 2]], nose, 2);
  P=group('Boca',[15,-156,1097],head);
  panel('Sorriso', [[-48, 1101], [-1, 1101], [41, 1107], [83, 1121], [80, 1108], [64, 1090], [33, 1080], [-9, 1079], [-34, 1089]], -154, 6, lip, 1.4);
  panel('Sorriso • dentes', [[-37, 1098], [0, 1097], [42, 1103], [75, 1115], [63, 1095], [32, 1085], [-8, 1084]], -158, 3, tooth, 1);
  P=head;
  box('Curativo', [-106, -156, 1109], [58, 9, 28], tape, 4, [0, -22, 0]);
  for (const d of [-1, 1]) {
    for (const j of [-1, 1]) {
      box('Curativo • ponto', [-106 + 18 * d * 0.927 - j * 2, -161, 1109 + 18 * d * 0.375 + j * 5], [2.6, 1.2, 2.6], wrap, 0.3);
    }
  }

  P = group('Cabelo', [0, 0, 1320], head);
  loft('Volume dos cachos', [0, 17, 1345], [[-86, 411, 334, 46], [50, 438, 354, 39], [114, 353, 284, 49]], hc[3], 7);
  box('Nuca', [0, 138, 1227], [330, 91, 250], hc[3], 23);
  for (const s of [-1, 1]) {
    box('Costeleta', [181 * s, -67, 1241], [40, 107, 146], hc[0], 6);
    box('Degradê', [181 * s, 75, 1200], [39, 109, 224], hc[1], 8);
    for (let j=0; j<3; j++) {
      box('Mecha lateral', [s * (191 + j * 6), -64 + j * 85, 1317 - j * 25], [84, 111, 123], hc[(j + 1) % 4], 7, [16 * s, 18 * s, 7 * s]);
    }
  }
  for (let i=0; i<5; i++) {
    box('Mecha • nuca', [(i - 2) * 71, 174, 1205 + 15 * (i % 2)], [82, 79, 157], hc[i], 7, [-17, 6 * (i - 2), 0]);
    box('Mecha • posterior', [(i - 2) * 84, 157, 1332 + 16 * (i % 2)], [101, 101, 145], hc[(i + 1) % 4], 9, [-20, 14, 9]);
  }

  let locks = [[-161, -108, 1320, 142, 128, 101, -19, -34, -8, 0],
    [-95, -125, 1386, 139, 137, 117, 14, -24, 8, 2],
    [-16, -115, 1420, 139, 142, 129, -18, 13, -12, 1],
    [79, -105, 1419, 142, 142, 125, 4, 15, 4, 2],
    [159, -99, 1360, 126, 109, 127, 18, 29, 7, 0],
    [-144, -171, 1304, 107, 95, 90, -15, -17, -14, 1],
    [-46, -173, 1342, 115, 95, 116, -26, -23, -7, 0],
    [38, -175, 1338, 110, 112, 105, -24, 23, 10, 2],
    [20, -187, 1290, 85, 74, 86, 12, 28, 5, 1],
    [109, -153, 1358, 115, 106, 89, -8, 7, -9, 0],
    [-148, 9, 1420, 117, 128, 106, 8, -16, -9, 1],
    [-45, 10, 1481, 132, 130, 126, 11, -18, 16, 2],
    [73, 18, 1474, 126, 112, 107, 9, 20, -6, 0],
    [153, 15, 1420, 116, 86, 112, 12, 35, 0, 1]];
  for (const [x, y, z, w, d, h, a, t, c, i] of locks) {
    box('Cacho esculpido', [x, y, z], [w, d, h], hc[i], 7, [a, t, c]);
  }
  for (let i=0; i<4; i++) {
    box('Cacho alto', [(i - 1.5) * 95, 110, 1412 + 24 * (i % 2)], [129, 122, 123], hc[(i + 2) % 5], 9, [18, 10 * (i - 2), 12]);
  }

  P = chest;
  loft('Colete', [0, 0, 843], [[-184, 259, 207, 37], [-115, 279, 213, 37], [47, 376, 242, 44], [110, 389, 233, 51], [151, 294, 188, 43]], nav, 6);
  box('Gola', [0, 0, 1018], [177, 153, 144], skin2, 18);
  for (const s of [-1, 1]) {
    for (const f of [-1, 1]) {
      box('Alça', [s * 129, f * 112, 907], [48, 22, 156], nav2, 5, [f * 3, s * 6, 0]);
      box('Alça • ponta', [s * 111, f * 108, 771], [42, 18, 109], dark, 4, [f * 3, s * 10, 0]);
      box('Passador', [s * 108, f * 121, 750], [50, 25, 34], nav2, 5, [0, s * 6, 0]);
    }
    box('Alça • ombro', [s * 139, 0, 967], [47, 213, 42], nav2, 6);
  }
  for (const pts of [[[-90, 903], [-42, 869], [-2, 921], [12, 901], [-8, 875], [5, 860], [-13, 837], [-73, 837]], [[23, 891], [44, 868], [89, 900], [72, 837], [0, 837], [19, 860], [6, 876]], [[-72, 826], [72, 826], [66, 811], [-66, 811]]]) {
    panel('Insígnia • coroa partida', pts, -120 - (mediaZ(pts) - 870) * 0.085, 6, iv, 1, [-5, 0, 0]);
  }

  P = group('Cachecol', [0, 0, 1003], chest);
  loft('Cachecol • base', [0, 0, 1000], [[-58, 330, 268, 57], [-10, 401, 328, 69], [52, 353, 287, 52]], deepo, 6, [0, -4, 0]);
  loft('Cachecol • volta', [0, -6, 1020], [[-25, 379, 329, 47], [21, 402, 339, 61], [41, 363, 307, 62]], orange, 5, [0, 2, 0]);
  panel('Cachecol • dobra', [[-193, 1018], [-145, 1031], [-56, 1006], [129, 1047], [186, 1031], [115, 1000], [-55, 937], [-137, 960]], -163, 59, light, 5);
  panel('Cachecol • faixa', [[-184, 1005], [-51, 976], [117, 1028], [180, 1022], [154, 1000], [-55, 919], [-149, 951]], -175, 51, orange, 6);
  box('Nó', [186, 69, 1011], [101, 138, 96], deepo, 14, [12, -21, 17]);
  box('Laço', [198, 76, 1018], [75, 146, 97], orange, 12, [14, -15, 17]);
  for (const [j, pts] of [[[194, 1023], [281, 1114], [395, 1100], [428, 1126], [507, 1112], [480, 1068], [490, 1056], [436, 1026], [334, 1049], [240, 1002]], [[206, 1011], [334, 1005], [412, 964], [489, 962], [468, 928], [486, 916], [436, 873], [374, 891], [302, 955], [210, 972]]].entries()) {

    P = group('Ponta do cachecol ' + String(j + 1), [210, 104, 1010], (j===0 ? P : P.parent));
    panel('Pano', pts, 102 + j * 17, 37, (j===0 ? orange : deepo), 5, [0, -4, 9]);
  }

  P = hips;
  loft('Cintura', [0, 0, 621], [[-43, 162, 162, 30], [-15, 280, 193, 34], [45, 290, 211, 37]], trou, 7);
  loft('Cinto', [0, 0, 684], [[-41, 325, 236, 33], [41, 306, 239, 31]], brown, 5);
  box('Fivela', [0, -133, 685], [104, 37, 96], gold, 8);
  box('Fivela • miolo', [0, -154, 685], [56, 9, 51], brown3, 5);
  for (const s of [-1, 1]) {
    box('Presilha', [s * 83, -122, 685], [24, 18, 89], brown2, 4);
    box('Presilha dorsal', [s * 100, 120, 685], [29, 21, 93], brown2, 4);
    for (let i=0; i<2; i++) {
      cyl('Rebite', [s * (70 - i * 27), 121, 683], 5, 5, gold, 'y', 0.8);
    }
  }

  P = group('Bolsa', [169, -80, 664], hips, [0, -7, 26]);
  box('Bolsa de cinto', [169, -91, 664], [101, 83, 123], brown, 9);
  box('Aba', [169, -125, 691], [110, 40, 65], brown2, 7);
  box('Trava', [169, -143, 656], [37, 15, 60], brown3, 4);
  box('Fecho', [169, -154, 657], [28, 18, 33], gold, 4);
  for (const s of [-1, 1]) {
    let side = (s===1 ? 'E' : 'D');

    let leg;
    leg = P = group('Coxa.' + side, [s * 92, 0, 606], hips, [0, -s * 16, s * 4]);
    loft('Calça • coxa', [s * 92, 0, 495], [[-123, 163, 177, 29], [-72, 185, 196, 27], [81, 166, 189, 30], [123, 139, 172, 30]], trou, 6);
    box('Dobra', [s * 92, 0, 391], [166, 180, 45], deep, 10, [0, -6 * s, 0]);

    P = group('Bolso.' + side, [s * 144, -83, 475], leg, [0, 0, s * 28]);
    let x = 144 * s;
    box('Bolso cargo', [x, -83, 458], [118, 63, 127], trou, 6);
    box('Lapela', [x, -118, 492], [128, 23, 50], pocket, 5);
    box('Botão', [x, -135, 468], [28, 14, 27], iv, 3);

    let shin;
    shin = P = group('Canela.' + side, [92 * s, 0, 371], leg, [0, s * 10, 0]);
    x = 92 * s;
    loft('Calça • canela', [x, 0, 336], [[-86, 138, 144, 22], [-25, 169, 182, 30], [34, 158, 173, 23], [70, 132, 165, 21]], trou, 6);
    box('Dobra de tecido', [x, 0, 334], [160, 177, 56], pocket, 9, [0, 7 * s, -6 * s]);
    loft('Bota • cano', [x, 0, 202], [[-104, 153, 164, 23], [88, 170, 190, 29]], boot, 6);
    for (const [i, z] of [268, 181].entries()) {
      loft('Bota • cinta', [x, 0, z], [[-21, 195 - i * 18, 208 - i * 13, 31], [21, 195 - i * 18, 208 - i * 13, 31]], edge, 4);
      box('Bota • presilha', [x + s * (95 - i * 7), -16, z], [19, 46, 32], metal, 4);
    }
    panel('Caneleira', [[x - 62, 304], [x + 62, 304], [x + 57, 238], [x + 42, 222], [x - 42, 222], [x - 57, 238]], -107, 33, iv, 6);
    box('Peito do pé', [x, -104, 184], [93, 28, 35], wrap, 5);

    P = group('Pé.' + side, [x, 0, 114], shin, [0.42, s * 6, 5 * s]);
    loft('Bota • pé', [x, -41, 94], [[-51, 201, 273, 31], [26, 198, 267, 29], [62, 159, 198, 26, 0, 28]], boot, 7);
    loft('Biqueira', [x, -126, 93], [[-42, 207, 121, 27], [23, 201, 124, 27], [50, 165, 98, 17, 0, 12]], edge, 6);
    loft('Solado', [x, -42, 40], [[-25, 219, 296, 29], [15, 221, 298, 29], [29, 208, 286, 26]], rub, 4);
    for (let j=0; j<5; j++) {
      let width = ([0, 4].includes(j) ? 184 : 215);
      box('Sola • ranhura', [x, -159 + j * 58, 16], [width, 48, 31], rub, 4);
    }
    for (const j of [-1, 0, 1]) {
      box('Sola • garra', [x + j * 58, -182, 18], [45, 21, 34], rub, 3);
    }
  }
  for (const s of [-1, 1]) {
    let side = (s===1 ? 'E' : 'D');
    let x = 216 * s;

    const ombro=group('Ombro.'+side,[s*155,0,931],chest);
    let upper;
    upper = P = group('Braço.' + side, [x, 0, 900], ombro, [-1, -s * 30, 0]);
    loft('Deltoide', [x, 0, 897], [[-93, 124, 134, 32], [-32, 158, 164, 36], [32, 146, 148, 35], [72, 88, 91, 19]], skin, 7);
    loft('Braço', [x, 0, 795], [[-94, 110, 113, 22], [-34, 136, 143, 34], [48, 132, 134, 31], [80, 97, 117, 24]], skin, 7);

    let fore;
    fore = P = group('Antebraço.' + side, [x, 0, 720], upper, [-10, s * 12, 0]);
    loft('Antebraço', [x, 0, 652], [[-89, 105, 112, 20], [23, 146, 154, 38], [73, 117, 121, 28], [104, 79, 91, 21]], skin, 5);
    if (s<0) {
      for (let j=0; j<3; j++) {
        loft('Atadura', [x, 0, 565 + j * 28], [[-18, 130 + j * 4, 145 + j * 3, 23], [18, 130 + j * 4, 145 + j * 3, 23]], (j!==1 ? iv : wrap), 4, [0, (-1) ** j * 5, 0]);
      }
    }

    let hand;
    hand = P = group('Punho.' + side, [x, 0, 550], fore, [4, s * 5, -s * 10]);
    loft('Luva • palma', [x, 0, 495], [[-51, 125, 126, 25], [27, 139, 142, 28], [62, 111, 123, 23]], gl, 6);
    box('Luva • reforço', [x, -57, 507], [118, 35, 66], gl2, 9);
    P=group('Dedos.'+side,[x,-30,494],hand);
    for (let j=0; j<4; j++) {
      let u = x + s * (j - 1.5) * 32;
      let z = 460 - [0, -3, 1, 9][j];
      box('Luva • falange', [u, -36, z + 16], [34, 83, 55], gl, 6, [6, 0, 0]);
      box('Dedo', [u, -27, z - 13], [32, 80, 41], skin, 6, [10, 0, 0]);
      box('Dedo dobrado', [u, 17, z], [31, 42, 49], skin2, 6, [-15, 0, 0]);
    }
    P=group('Polegar.'+side,[x-s*52,-35,512],hand);
    box('Polegar • base', [x - s * 59, -41, 488], [52, 64, 74], gl2, 8, [0, 19 * s, 0]);
    box('Polegar', [x - s * 52, -61, 460], [45, 53, 56], skin, 9, [-14, -28 * s, 0]);
    if (s<0) {
      continue;
    }

    P = group('Manopla • carretel', [x, 0, 658], fore, [0, 0, 51]);
    loft('Manopla • corpo', [x, 0, 655], [[-91, 166, 181, 28], [-49, 190, 204, 30], [68, 194, 201, 36], [99, 166, 174, 31]], gun, 6);
    for (const [j, z] of [568, 709].entries()) {
      loft('Aro', [x, 0, z], [[-15, 202, 217, 36], [15, 202, 217, 36]], rub, 4);
      loft('Engaste', [x, 0, z + (j ? 27 : -26)], [[-13, 194, 203, 33], [13, 194, 203, 33]], steel, 4);
      box('Placa dorsal', [x, 110, z], [89, 22, 24], metal, 3);
    }
    for (const t of [-1, 1]) {
      box('Protetor lateral', [x + t * 94, -5, 645], [43, 131, 88], iv, 8);
      box('Trilho', [x + t * 93, -13, 583], [34, 98, 35], gun, 5);
      cyl('Pino de trava', [x + t * 116, 9, 645], 17, 7, steel, 'x', 2, 8);
      cyl('Pino de trava • núcleo', [x + t * 120, 9, 645], 9, 5, gold, 'x', 1, 6);
    }
    box('Berço', [x, -104, 642], [168, 79, 131], black, 12);
    const luva=P; P=group('Bobina',[x,-148,644],luva);
    cyl('Carretel', [x, -148, 644], 34, 98, teal, 'x', 3, 32);
    for (let i=0; i<6; i++) {
      cyl('Bobina', [x + (i - 2.5) * 13, -148, 644], 45, 11, cyan, 'x', 1.8, 32);
      cyl('Ranhura de luz', [x + (i - 2.5) * 13 + 4, -148, 644], 45.25, 2, aqua, 'x', 0.5, 32);
    }
    box('Indicador da bobina',[x,-193,644],[71,3,7],aqua,1);
    for (const j of [-1, 1]) {
      P=luva;
      cyl('Flange', [x + j * 52, -146, 644], 64, 24, steel, 'x', 4, 8);
      cyl('Tampa', [x + j * 67, -146, 644], 41, 11, gun, 'x', 3, 8);
      cyl('Parafuso', [x + j * 75, -146, 644], 20, 10, tung, 'x', 2, 6);
    }
    for (const z of [582, 707]) {
      box('Armação', [x, -134, z], [139, 48, 24], steel, 4);
      box('Filete', [x, -158, z], [111, 17, 12], rub, 2);
    }
    box('Apoio', [x, -121, 546], [174, 65, 54], iv, 6);
    for (const j of [-1, 1]) {
      let xx = x + j * 50;
      box('Dobradiça', [xx, -138, 522], [52, 61, 60], gun, 8);
      cyl('Pivô', [xx, -172, 523], 25, 19, metal, 'y', 3, 8);
      cyl('Eixo', [xx, -185, 523], 12, 10, tung, 'y', 2, 6);
      cyl('Encaixe', [xx, -191, 523], 5, 3, gun, 'y', 0.6, 6);
      let old = P;

      P = group('Gancho ' + String(j), [xx, -144, 520], old);
      let pts = [[-164, 518], [-161, 472], [-200, 415], [-190, 369], [-131, 353], [-93, 381], [-88, 409], [-134, 384], [-163, 395], [-163, 411], [-124, 466], [-124, 518]];
      gancho(xx, pts, metal, 3.5);
      P = old;
    }
  }
  // Cinemática direta. Cada grupo acompanha seu pai em torno do próprio pivô.
  const eixos=[[1,0,0],[0,1,0],[0,0,1]];
  function transformar(a,v){
    return [0,1,2].map(i=>v[0]*a[i]+v[1]*a[i+4]+v[2]*a[i+8]);
  }
  function pose(tempo=0,animar=false,ajustes={}){
    const res=new Float32Array(16*juntas.length);
    const resp=animar?Math.sin(tempo*2.55):0;
    const vento=animar?Math.sin(tempo*3.3):0;
    for(const j of juntas){
      let r=j.ang.slice();
      if(j===chest)r[0]+=.85*resp;
      if(j===head){r[0]-=1.45*resp;r[2]+=animar?2.8*Math.sin(tempo*1.37):0}
      if(j.nome.startsWith('Braço.'))r[1]+=(j.nome.endsWith('E')?-1:1)*resp*1.6;
      if(j.nome.startsWith('Ponta do cachecol')){
        r[1]+=vento*(j.nome.endsWith('1')?5:3);
        r[2]+=animar?6*Math.cos(tempo*3.3+j.id):0;
      }
      if(ajustes[j.nome]) r=add(r,ajustes[j.nome]);
      const base=j.parent?res.subarray(j.parent.id*16,j.parent.id*16+16):null;
      const mover=v=>base?transformar(base,v):v;
      let offset=base?add(mover(sub(j.pivo,j.parent.pivo)),base.subarray(12,15)):j.pivo;
      if(ajustes.deslocar?.[j.nome]) offset=add(offset,mover(ajustes.deslocar[j.nome]));
      for(let k=0;k<3;k++)res.set(mover(girar(eixos[k],r)),16*j.id+k*4);
      const sc=ajustes.tamanho?.[j.nome];if(sc)for(let k=0;k<3;k++)for(let u=0;u<3;u++)res[16*j.id+4*k+u]*=sc[k];
      res.set(offset,16*j.id+12);res[16*j.id+15]=1;
    }
    return res;
  }
  const repouso=pose();
  let piso=Infinity,topo=-Infinity;
  for(const v of dados) {
    v.p=sub(v.p,juntas[v.id].pivo);
    const a=repouso.subarray(v.id*16,v.id*16+16);
    v.real=add(transformar(a,v.p),a.subarray(12,15));
    v.n=transformar(a,v.normal);
    piso=Math.min(piso,v.real[2]);topo=Math.max(topo,v.real[2]);
  }
  const escala=altura/(topo-piso);
  // Oclusão aproximada por projeções ortográficas. Executada uma única vez.
  const tam=256, buffer=new Float32Array(tam*tam),sombra=new Float32Array(dados.length);
  const proj=new Float32Array(dados.length*3);
  for(let i=0;i<14;i++){
    const z=1-2*(i+.5)/14, a=i*2.39996, d=Math.sqrt(1-z*z);
    const L=[d*Math.cos(a),d*Math.sin(a),z],X=[-Math.sin(a),Math.cos(a),0],Y=cross(L,X);
    buffer.fill(-1e6);
    for(let j=0;j<dados.length;j++){
      const p=dados[j].real,x=p[0],y=p[1],h=p[2]-780;
      proj[j*3]=(x*X[0]+y*X[1])*.13+128;
      proj[j*3+1]=(x*Y[0]+y*Y[1]+h*Y[2])*.13+128;
      proj[j*3+2]=x*L[0]+y*L[1]+h*L[2];
    }
    for(let j=0;j<faces.length;j+=3){
      const ia=faces[j]*3,ib=faces[j+1]*3,ic=faces[j+2]*3;
      const x=proj[ia],y=proj[ia+1],z0=proj[ia+2];
      const u=proj[ib]-x,v=proj[ib+1]-y,r=proj[ic]-x,s=proj[ic+1]-y;
      const det=u*s-r*v;if(det<=.0001)continue;
      const x0=Math.ceil(x+Math.min(0,u,r)),x1=x+Math.max(0,u,r);
      const y0=Math.ceil(y+Math.min(0,v,s)),y1=y+Math.max(0,v,s);
      for(let b=y0;b<=y1;b++)for(let a=x0;a<=x1;a++){
        const f=((a-x)*s-(b-y)*r)/det,g=((b-y)*u-(a-x)*v)/det;
        if(f<0||g<0||f+g>1)continue;
        const k=b*tam+a;
        buffer[k]=Math.max(buffer[k],z0+f*(proj[ib+2]-z0)+g*(proj[ic+2]-z0));
      }
    }
    for(let j=0;j<dados.length;j++){
      const n=dados[j].n,dp=n[0]*L[0]+n[1]*L[1]+n[2]*L[2];
      if(dp<=0)continue;
      const k=Math.round(proj[j*3])+tam*Math.round(proj[j*3+1]);
      const delta=buffer[k]-proj[j*3+2];
      if(delta>8/dp)sombra[j]+=dp*.18/(1+delta*.004);
    }
  }
  const nHeroi=juntas.length, totalHeroi=pecas.length, nv=dados.length;
  // A placa de treino não altera a escala nem a oclusão do corpo.
  const placa=mat('Placa','34445D',.48),aro=mat('Níquel','7085A0',.6),brasa=mat('Trava','FF8522',.12,.4,.72);
  const extra=nome=>P=group(nome,zero);
  extra('Placa móvel');
  panel('Blindagem',[[-660,-890],[-480,-1090],[420,-1090],[660,-850],[660,800],[430,1040],[-430,1040],[-660,810]],-155,210,black,24);
  for(const side of [-1,1]){
   const x=side*553;
   box('Longarina',[x,-68,-25],[106,154,1670],aro,18);
   box('Trilho',[x,14,-25],[60,18,1580],gun,7);
   for(let k=-2;k<=2;k++){
    cyl('Rebite',[x,28,k*354],26,26,metal,'y',3,6);
    cyl('Miolo',[x,44,k*354],12,8,black,'y',1,6);
   }
   for(const j of [-1,1])box('Canto',[side*438,-58,j*895-25],[112,190,273],gold,13,[0,j*side*42,0]);
   for(let k=0;k<3;k++)box('Marca',[x,30,-639+54*k],[59,10,22],brasa,2);
  }
  for(let j=0;j<7;j++){
   let z=-877+j*282;
   box('Escama',[0,-31,z],[979,58,268],placa,14);
   for(let d of [-1,1]){
    box('Rebaixo',[d*253,-1,z-26],[280,16,58],black,6);
    box('Apoio',[d*253,9,z-13],[258,33,38],aro,6);
    box('Estria',[d*253,28,z-11],[158,8,10],gold,2);
   }
   box('Junta central',[0,1,z],[58,20,242],gun,8);
  }
  for(let i=0;i<2;i++){
   extra('Encaixe '+i);
   for(let [r,d,y,c] of [[127,36,8,black],[110,25,35,aro],[90,20,53,brasa],[68,24,66,black],[40,50,94,gold],[57,25,125,steel],[32,9,140,brasa]])
    cyl('Encaixe',[0,y,0],r,d,c,'y',4,8);
   for(let j of [-1,1])box('Mira',[j*141,19,0],[32,24,16],brasa,2);
  }
  extra('Núcleo de treino');
  for(let [r,d,y,c] of [[115,42,27,black],[98,24,55,steel],[80,14,72,cyan],[59,16,82,gun],[38,18,94,aqua]])cyl('Núcleo',[0,y,0],r,d,c,'y',3,6);
  extra('Ponte da pinça');
  box('Travessa',zero,[135,59,49],steel,5);
  cyl('Elo',[0,0,29],34,43,black,'z',4,8);cyl('Luz do elo',[0,0,42],36,12,aqua,'z',2,8);
  for(let j=0;j<10;j++){
   extra('Cabo '+j);
   cyl('Cabo',zero,11,1006,teal,'z',0,8);
   for(let x of [-1,1])cyl('Fibra',[x*8,0,0],5,1006,aqua,'z',0,5);
   cyl('Anel',zero,14,70,gun,'z',0,8);
  }
  // Equipamento de treino. Origem na empunhadura, disparo pelo eixo -Y.
  const violeta=mat('Plasma • violeta','B474FF',.2,.3,1.25);
  const sol=mat('Pulso • âmbar','FFB832',.15,.3,1.15);
  const esmeralda=mat('Dardo • jade','4DFFAE',.12,.3,1.15);
  const luz=mat('Faísca','FFF9BD',0,.2,1.6);
  const corArma=[sol,aqua,esmeralda,violeta];
  for(let k=0;k<4;k++){
   const c=corArma[k],curta=k===0,besta=k===2,canhao=k===3;
   const coat=[orange,aro,brown,nav2][k];
   extra('Arma '+k);
   box('Empunhadura',[0,0,-15],[64,71,213],black,9,[-9,0,0]);
   box('Base do cabo',[0,15,-118],[83,84,27],gold,6);
   box('Câmara',[0,-68,102],[111,curta?252:334,103],gun,13);
   if(!curta)box('Cobertura',[0,-70,149],[105,curta?255:330,42],coat,8);
   for(let j of [-1,1]){
    box('Painel lateral',[j*57,-70,110],[15,179,58],black,4);
    if(!curta)for(let i=0;i<3;i++)box('Carga',[j*67,-23-i*32,110],[9,16,35],c,2,[22,0,0]);
    cyl('Fecho',[j*63,-139,108],17,13,gold,'x',2,8);
   }
   if(curta){
    cyl('Bocal',[0,-220,110],45,82,steel,'y',5,8);
    cyl('Luz',[0,-250,110],49,18,c,'y',2,8);

    cyl('Carga circular',[0,41,103],55,131,steel,'x',6,8);
    cyl('Disco',[0,41,103],32,144,c,'x',2,8);
   }else{
    box('Coronha',[-31,147,56],[86,173,76],coat,12,[-19,0,24]);
    box('Soleira',[-65,215,25],[102,39,111],black,7);
    box('Trilho',[0,-289,66],[96,234,62],steel,7);
    if(k===1){
     cyl('Mira',[0,-33,207],39,208,black,'y',5,10);
     for(const y of [-133,67])cyl('Lente',[0,y,207],32,19,c,'y',3,10);

     cyl('Cano',[0,-407,110],37,386,black,'y',2,10);
     for(let i=0;i<5;i++)cyl('Aleta',[0,-266-i*34,110],52,21,aro,'y',3,8);
     for(let y of [-565,-608])cyl('Anel',[0,y,110],46,21,c,'y',2,8);
    }else if(besta){
     box('Guia da seta',[0,-345,106],[49,260,38],gold,5);
     for(const j of [-1,1]){
      box('Arco',[j*154,-323,110],[348,43,67],gold,7,[0,0,j*24]);
      box('Lâmina',[j*333,-184,110],[184,40,48],steel,6,[0,0,j*65]);
      cyl('Roldana',[j*372,-101,110],42,75,gun,'z',3,10);
      cyl('Núcleo',[j*372,-101,110],21,89,c,'z',3,10);
     }
    }else{
     cyl('Reator',[0,-363,110],96,314,gun,'y',9,10);
     for(let i=0;i<4;i++)cyl('Bobinas',[0,-295-i*52,110],103,25,c,'y',3,10);
     for(const j of [-1,1])box('Blindagem',[j*87,-358,128],[53,283,83],coat,9);
     cyl('Boca',[0,-519,110],118,106,metal,'y',9,10);
     cyl('Íris',[0,-574,110],94,22,black,'y',2,10);
     cyl('Orbe',[0,-586,110],64,10,c,'y',1,10);
    }
   }
   extra('Tiro '+k);
   if(besta){
    cyl('Virote',zero,11,348,steel,'y',1,6);
    cyl('Ponta',[0,-160,0],28,78,c,'y',7,6);
    for(let j of [-1,1])box('Pena',[j*17,115,0],[19,92,11],c,2,[0,0,-j*16]);
   }else{
    cyl('Projétil',zero,canhao?82:25,canhao?175:150,c,'y',12,10);
    cyl('Rastro',[0,100,0],canhao?43:12,193,luz,'y',4,8);
    if(canhao)for(let j of [-1,1])cyl('Pulso',[0,j*46,0],102,10,iv,'y',2,8);
   }
  }
  for(let i=0;i<2;i++){extra('Corda '+i);cyl('Corda',zero,5,1000,esmeralda,'z',0,6)}
  extra('Ferrolho solar');
  box('Cobertura',[0,-70,155],[107,255,40],orange,8);
  box('Massa de mira',[0,-173,186],[17,23,28],iv,3);
  for(const j of [-1,1]){
   box('Alça de mira',[j*27,26,185],[17,30,25],gold,3);
   for(let k=0;k<4;k++)box('Ranhura',[j*53,33-16*k,153],[7,7,24],gun,1,[-22,0,0]);
  }
  extra('Célula solar');
  box('Soquete',zero,[70,81,76],steel,6);
  box('Acumulador',[0,0,-42],[81,89,52],sol,7);
  box('Trava',[0,0,-75],[89,96,22],black,4);
  for(let i=0;i<3;i++){
   extra('Indicador '+i);
   for(let j of [-1,1])box('Carga',[j*67,-23-i*32,110],[9,16,35],sol,2,[22,0,0]);
  }
  extra('Parede');
  box('Painel',zero,[1080,130,1570],placa,21);
  for(let i=-2;i<3;i++){
   box('Junta',[0,68,278*i],[1040,21,15],black,3);
   for(let j of [-1,1])box('Refletor',[441*j,76,278*i+52],[63,14,45],brasa,5);
  }
  extra('Alvo');
  for(let [r,d,y,c] of [[202,78,-76,gun],[187,25,-34,aro],[166,16,-20,orange],[146,23,-10,black],[114,10,3,iv],[95,12,13,deepo],[54,12,21,brasa]])
   cyl('Disco de treino',[0,y,0],r,d,c,'y',3,12);
  for(let j=0;j<4;j++){
   const a=j*Math.PI/2;
   box('Marcação',[201*Math.cos(a),-42,201*Math.sin(a)],[68,82,49],gold,5,[0,-90*j,0]);
  }
  for(let [r,d,y,c] of [[184,20,-123,aro],[158,12,-136,black],[131,9,-145,orange],[104,12,-152,nav],[65,11,-162,brasa],[40,12,-170,black]])cyl('Verso do alvo',[0,y,0],r,d,c,'y',3,12);
  extra('Clarão');
  for(let i=0;i<7;i++){
   const a=i*2*Math.PI/7;
   box('Chama',[Math.sin(a)*31,-69,Math.cos(a)*31],[15,137,15],i%2?sol:luz,2,[-27*Math.cos(a),0,27*Math.sin(a)]);
  }
  extra('Onda');
  for(let i=0;i<20;i++){
   const a=i*Math.PI/10;
   box('Arco de luz',[Math.cos(a)*166,0,Math.sin(a)*166],[8,8,43],i%4?sol:luz,1,[0,-i*18,0]);
  }
  for(let i=0;i<10;i++){extra('Faísca '+i);box('Estilhaço',zero,[12,13,82],i%3?sol:luz,2)}
  // Busto articulado do guardião de treino. A frente local aponta para +Y.
  extra('Sentinela');
  box('Nuca',[0,-175,-327],[720,561,437],gun,68);
  box('Elmo',[0,-87,35],[978,637,680],black,112);
  box('Mandíbula',[0,125,-233],[572,353,230],aro,57);
  box('Respirador',[0,302,-187],[306,110,239],black,30);
  for(let j=-2;j<=2;j++)box('Grelha',[j*51,362,-194],[21,26,132],steel,5);
  for(const j of [-1,1]){
   box('Têmpora',[j*433,68,65],[181,492,516],placa,57,[0,0,11*j]);
   box('Maxilar',[j*316,260,-161],[167,200,294],placa,37,[0,-23*j,0]);
   box('Borda',[j*327,355,-138],[55,36,176],gold,9,[0,-23*j,0]);
   cyl('Pivô',[j*524,9,30],175,73,steel,'x',16,10);
   cyl('Pivô',[j*569,9,30],103,33,gold,'x',7,10);
   cyl('Pivô',[j*589,9,30],66,17,black,'x',3,10);
   panel('Chifre',[[397,236],[592,333],[717,592],[739,265],[547,54],[434,33]].map(([x,z])=>[j*x,z]),-12,195,gold,15);
   box('Viseira',[j*204,243,119],[435,213,182],placa,35,[0,-17*j,0]);
   box('Friso',[j*198,350,72],[379,33,31],gold,5,[0,-17*j,0]);
   box('Testa',[j*207,118,271],[471,357,148],aro,35,[0,-8*j,0]);
  }
  box('Crista',[0,176,265],[161,431,314],steel,28);
  box('Selo',[0,382,198],[128,55,128],gold,13,[0,45,0]);
  box('Selo',[0,413,198],[66,23,66],aqua,6,[0,45,0]);
  extra('Olhos do gigante');
  for(let j of [-1,1]){
   box('Ótica',[j*204,291,0],[292,55,61],aqua,11,[0,-14*j,0]);
   box('Pupila',[j*131,320,-14],[47,28,57],luz,6,[0,-14*j,0]);
  }
  for(let j of [-1,1]){
   extra('Coroa '+j);
   panel('Diadema',[[0,152],[79,38],[227,136],[173,-47],[0,-47]].map(([x,z])=>[x*j,z]),0,48,sol,6);
   box('Aro',[j*84,0,-85],[165,47,35],luz,5);
   extra('Ombreira '+j);
   box('Base',zero,[800,680,742],black,92);
   box('Proteção',[0,53,160],[872,749,502],placa,71,[0,12*j,0]);
   box('Borda',[0,61,304],[883,756,99],gold,24,[0,12*j,0]);
   for(let i=0;i<3;i++)box('Filete',[0,416,-96-79*i],[534,55,35],i===0?brasa:steel,7);
  }
  for(let i=0;i<6;i++){
   extra('Escudo '+i);
   box('Fragmento',zero,[160,92,94],aro,15);
   box('Canal',[0,49,0],[126,22,26],brasa,5);
  }
  extra('Pulso de posse');
  cyl('Pulso',zero,43,85,aqua,'z',7,8);
  cyl('Centro',zero,27,112,luz,'z',4,8);
  extra('Insígnia ativa');
  for(let j of [-1,1])panel('Coroa',[[0,48],[41,0],[89,36],[72,-33],[0,-33]].map(([x,z])=>[j*x,z]),0,12,sol,2);
  extra('Carregador móvel');
  box('Pente',zero,[75,89,157],gun,8);
  for(const j of [-1,1])for(let i=0;i<3;i++)box('Nível',[j*38,-4,32-i*33],[5,42,12],aqua,1);
  box('Trava',[0,0,-81],[92,100,23],gold,5);
  extra('Módulo');const plataforma=P;
  box('Plataforma',zero,[1350,823,579],placa,27);
  box('Beirada',[0,0,275],[1370,841,78],aro,11);
  for(const j of [-1,1]){
   P=plataforma;box('Linha',[0,j*425,273],[1295,11,22],brasa,4);
   for(let k=-2;k<=2;k++)box('Ranhura',[k*228,424,12],[133,19,269],gun,10,[0,12,0]);
   extra('Dedo gigante '+j);
   for(let i=0;i<3;i++){
    box('Falange',[0,i*166-166,119],[167,145,376],aro,20);
    box('Junta',[0,i*166-166,301],[171,146,93],gold,13);
    box('Pinça',[-76*j,i*166-166,415],[294,143,142],placa,19,[0,-j*31,0]);
    box('Luz',[83*j,i*166-166,129],[12,63,147],aqua,4);
   }
   extra('Radiador '+j);
   for(let k=0;k<4;k++)box('Aleta',[0,-k*51,0],[33,24,152],k%2?aro:violeta,5);
   extra('Apoio '+j);
   box('Ombro',zero,[824,684,595],placa,42);
   box('Correia',[0,0,247],[845,704,107],steel,14);
   box('Faixa',[0,353,228],[747,20,46],brasa,5);
   for(let k=-1;k<=1;k++)box('Parafuso',[k*264,351,-32],[101,36,101],gold,13,[0,45,0]);
  }
  extra('Palma gigante');
  box('Palma',zero,[897,661,217],gun,46);
  cyl('Eixo',zero,254,341,steel,'z',14,10);
  extra('Autômato');
  box('Colete',zero,[315,252,345],placa,30);
  box('Máscara',[0,0,302],[280,248,248],steel,25);
  box('Visor',[0,129,318],[223,14,49],brasa,4);
  for(const j of [-1,1]){
   box('Braço',[j*223,0,6],[121,180,322],gun,18,[0,-j*9,0]);
   box('Perna',[j*92,0,-342],[145,179,340],steel,19);
  }
  extra('Peitoral');
  box('Placa',zero,[367,79,325],aro,21);
  cyl('Núcleo',[0,48,0],82,31,brasa,'y',4,8);
  extra('Carga de sol');
  cyl('Esfera',zero,74,118,sol,'y',12,10);
  for(let j=0;j<8;j++)box('Raio',[Math.sin(j*.785)*102,0,Math.cos(j*.785)*102],[14,24,56],luz,3,[0,j*45,0]);
  for(let i=0;i<9;i++){
   extra('Vapor '+i);box('Fumaça',zero,[43,46,58],i%2?cyan:aro,11);
   extra('Rastro '+i);cyl('Luz',zero,19,1002,i<3?luz:i<6?sol:brasa,'z',0,6);
  }
  // Formato intercalado WebGL. Posição e normal ocupam seis inteiros de 16 bits.
  const bytes=new Uint8Array(20*dados.length),shorts=new Int16Array(bytes.buffer);
  for(let i=0;i<dados.length;i++){
    const {p,normal,m,id}=dados[i];
    for(let k=0;k<3;k++){
      shorts[i*10+k]=Math.round(p[k]*16);
      shorts[i*10+3+k]=Math.round(normal[k]*32767);
    }
    bytes.set([...m.rgb,m.metal*255,m.luz*127,255*Math.max(.45,1-(sombra[i]||0)),id,m.rugosidade*255],i*20+12);
  }
  function matrizes(tempo,animar,ajustes){
    const m=pose(tempo,animar,ajustes);
    for(let i=0;i<m.length;i+=16){
      m[i+12]*=escala;m[i+13]*=escala;m[i+14]=(m[i+14]-piso)*escala;
    }
    m.fill(0,nHeroi*16);
    return m;
  }
  return {nHeroi,totalHeroi,pecas,juntas,vertices:bytes,indices:new Uint32Array(faces),matrizes,escala};
}



// Laboratório do Guerreiro | um quadro de referência = 1/60 s.
// Os ciclos são periódicos. As ações incluem entrada e saída próprias.
const catalogo=[
 ['Transições fluidas',[
 ['runShot','Corrida para disparo',72,'0 Corrida|12 Sacar|25 Alinhar|34 Disparo|42 Acerto|54 Desacelerar'],
 ['runGuard','Corrida para guarda',50,'0 Passadas|12 Frear|23 Plantar pés|33 Fechar guarda'],
 ['guardAttack','Guarda para ataque',44,'0 Proteger|9 Girar|17 Avançar|22 Direto|30 Recolher'],
 ['dodgeCounter','Esquiva e contra-ataque',55,'0 Ler|6 Esquivar|17 Firmar|28 Cruzado|38 Recuperar'],
 ['landRun','Pouso para corrida',54,'0 Descer|8 Contato|13 Absorver|20 Impulso|30 Correr']]],
 ['Combate avançado',[
 ['power','Soco carregado',56,'0 Base|8 Armar|23 Carga máxima|28 Soco|34 Recuo|47 Retomar'],
 ['elbow','Cotovelada',32,'0 Cobrir|6 Fechar braço|12 Cotovelo|17 Passar|25 Voltar'],
 ['headbutt','Cabeçada',34,'0 Guarda|7 Recuar|13 Testa|18 Recolher|26 Equilíbrio'],
 ['sweep','Rasteira',46,'0 Abaixar|10 Pivô|19 Varrer|26 Recolher|35 Subir'],
 ['airSpin','Chute giratório aéreo',60,'0 Flexão|10 Salto|17 Giro|26 Impacto|36 Recolher|44 Pouso'],
 ['runPunch','Soco em corrida',48,'0 Correr|10 Armar|19 Soco|25 Retrair|36 Passada'],
 ['parryKick','Contra-ataque com chute',49,'0 Guarda|8 Desviar|14 Recolher|23 Chutar|33 Apoiar'],
 ['throw','Agarrar e arremessar',67,'0 Avançar|12 Agarrar|24 Erguer|34 Girar|39 Soltar|53 Queda'],
 ['breaker','Quebra de armadura',57,'0 Medir|12 Armar|21 Perfurar|25 Romper|41 Recuar'],
 ['finisher','Finalização de manopla',74,'0 Trava|12 Puxar|24 Elevar|32 Golpear|46 Onda|61 Recuperar']]],
 ['Arsenal em movimento',[
 ['jumpShot','Tiro no salto',66,'0 Preparar|10 Saltar|26 Disparar|34 Impacto|45 Pousar|53 Amortecer'],
 ['evadeShot','Tiro na esquiva',54,'0 Carga|7 Desviar|16 Disparar|24 Impacto|37 Repor base'],
 ['movingShot','Tiro em corrida',80,'0 Avançar|14 Mirar|21 Tiro|37 Tiro|53 Tiro|64 Baixar'],
 ['sunBlast','Tiro solar carregado',78,'0 Sacar|14 Canalizar|36 Carga máxima|41 Liberar|49 Impacto|57 Estabilizar'],
 ['mag','Recarga do fuzil',65,'0 Virar|10 Liberar|21 Extrair|29 Repor|39 Travar|54 Alinhar'],
 ['reloadBow','Recarga da besta',72,'0 Baixar|10 Puxar corda|30 Trava|38 Buscar dardo|53 Encaixar|65 Mirar'],
 ['cool','Resfriar canhão',90,'0 Calor|12 Abrir aletas|23 Ventilar|55 Resfriar|70 Fechar'],
 ['switch','Troca rápida de armas',52,'0 Fuzil|8 Recolher|19 Guardar|23 Sacar pistola|36 Apoio|44 Mirar'],
 ['inspect','Inspecionar pistola',105,'0 Erguer|22 Girar|40 Conferir carga|59 Outro lado|82 Retornar'],
 ['stock','Golpe de coronha',44,'0 Preparar|11 Inverter|18 Impacto|24 Recolher|36 Alinhar']]],
 ['Parkour',[
 ['slide','Deslizamento',59,'0 Correr|10 Abaixar|21 Estender|36 Atrito|47 Levantar'],
 ['wallRun','Corrida na parede',70,'0 Corrida|10 Impulso|19 Primeiro apoio|33 Segundo apoio|47 Soltar|58 Pousar'],
 ['wallJump','Salto na parede',57,'0 Impulso|12 Parede|18 Empurrar|32 Ápice|46 Amortecer'],
 ['ledge','Agarrar borda',46,'0 Aproximar|8 Saltar|18 Agarrar|27 Balanço|39 Estabilizar'],
 ['vaultUp','Subir na borda',66,'0 Pendurado|10 Puxar|25 Peito|34 Joelho|46 Subir|60 Apoio'],
 ['vault','Saltar obstáculo',54,'0 Passada|9 Impulso|19 Apoiar|26 Transpor|37 Pousar|45 Continuar'],
 ['backflip','Mortal para trás',59,'0 Carga|9 Saltar|22 Inverter|33 Estender|41 Pousar|49 Equilíbrio'],
 ['doubleJump','Salto duplo',80,'0 Carga|9 Impulso|26 Ápice|34 Novo impulso|51 Ápice|68 Pousar'],
 ['trip','Tropeço na corrida',45,'0 Correr|10 Prender pé|16 Desequilibrar|24 Mãos|35 Retomar'],
 ['balance','Recuperar equilíbrio',62,'0 Inclinar|11 Abrir braços|22 Passo|35 Compensar|50 Estabilizar']]],
 ['Duelo com o gigante',[
 ['bossRun','Correr sobre o gigante',72,'0 Apoio|16 Passada|32 Ombro|48 Inclinação|64 Frear'],
 ['bossClimb','Escalar em movimento',75,'0 Fixar|12 Subir|28 Mão|40 Pé|54 Nova trava|66 Firmar'],
 ['bossHang','Pendurado por uma mão',84,'0 Soltar pés|15 Balanço|36 Ponto baixo|57 Retorno|73 Reagarrar'],
 ['bossLeap','Salto entre placas',66,'0 Comprimir|12 Soltar|30 Ápice|48 Prender|58 Absorver'],
 ['gripped','Agarrado pelo chefão',64,'0 Alerta|10 Cercar|21 Apertar|32 Suspender|48 Resistir'],
 ['freeGrip','Escapar da mão',70,'0 Preso|12 Forçar|23 Repelir|32 Sair|51 Aterrissar|59 Recuperar'],
 ['rip','Arrancar armadura',62,'0 Procurar|13 Agarrar|26 Forçar|34 Soltar|43 Arremessar|54 Recuar'],
 ['bossEnd','Finalização montada',72,'0 Trava|10 Direto|23 Puxar|39 Golpe final|45 Ruptura|58 Apagar']]],
 ['Corpo e personalidade',[
 ['pant','Respiração ofegante',90,'0 Curvar|12 Inspirar|25 Expirar|49 Inspirar|68 Expirar'],
 ['limp','Caminhar ferido',68,'0 Apoio forte|16 Arrastar|32 Apoio curto|44 Poupar perna|58 Retomar'],
 ['exhaust','Exaustão',101,'0 Ceder|18 Curvar|35 Joelhos|59 Respirar|83 Tentar levantar'],
 ['taunt','Provocação',95,'0 Encarar|16 Convidar|34 Chamar|52 Repetir|74 Recuar'],
 ['win','Vitória',118,'0 Fôlego|18 Carga|31 Erguer|48 Pousar|62 Celebrar|99 Relaxar'],
 ['defeat','Derrota de joelhos',88,'0 Ceder|19 Primeiro joelho|34 Segundo joelho|48 Baixar cabeça|68 Repouso'],
 ['scarf','Ajustar cachecol',81,'0 Olhar|17 Segurar|29 Puxar|43 Ajeitar|60 Soltar']]],

 ['Manopla e escalada',[
 ['chain','Sequência completa',270,'0 Mira|32 Lançamento|53 Trava|65 Puxão|94 Chegada|112 Escalada|148 Golpe|170 Sacode|202 Soltura|254 Pouso'],
 ['aim','Mira',32,'0 Preparação|9 Alinhar o braço|23 Fixar o alvo'],
 ['fire','Lançamento',22,'0 Preparar|4 Abrir pinça|7 Disparo|10 Recuo|14 Voo|21 Contato'],
 ['miss','Falha e recolhimento',64,'0 Preparar|7 Disparo|21 Erro|26 Recolher|43 Encaixe|48 Retorno'],
 ['lock','Trava',14,'0 Contato|3 Fechar pinça|6 Esticar cabo|12 Tensão'],
 ['pull','Puxão',30,'0 Ombro|2 Peito|4 Quadril|6 Botas|16 Tração|25 Preparar solas'],
 ['wall','Chegada à placa',19,'0 Contato|6 Amortecer|12 Firmar as mãos|18 Apoio'],
 ['climb','Escalada',36,'0 Buscar apoio|9 Mão direita|18 Mover pinça|27 Travar e subir'],
 ['mounted','Golpe montado',22,'0 Preparar|4 Armar|8 Impacto|11 Recuo|17 Apoio'],
 ['mountCombo','Combo montado',70,'0 Armar|8 Direto|18 Recolher|28 Cruzado|40 Preparar|53 Martelo|63 Apoio'],
 ['shake','Resistir ao sacode',62,'0 Preparação|5 Aviso|20 Firmar botas|32 Pico|42 Estabilizar'],
 ['release','Soltura e pouso',95,'0 Aviso|27 Soltar|41 Voo|60 Queda|79 Pouso|86 Amortecer']]],
 ['Gigante e posse',[
 ['shatter','Quebra da placa',40,'0 Preparar|4 Armar|8 Romper|17 Recuo|29 Fragmentos'],
 ['steal','Roubo do chefão',54,'0 Coroa|10 Lançar|21 Travar|22 Puxar|34 Transferir|42 Posse|49 Despertar'],
 ['eject','Ejeção em altura',55,'0 Perder a coroa|5 Ruptura|12 Soltar|26 Voo|40 Queda'],
 ['escape','Ejeção e rolamento',118,'0 Sobrecarga|5 Ruptura|12 Soltar|29 Voo|64 Pouso|77 Ombro|93 Apoio|102 Retomada']]],
 ['Manopla no ar',[
 ['airhook','Disparo aéreo',65,'0 Mirar|7 Lançar|21 Contato|33 Puxar|52 Aproximar|62 Apoio'],
 ['hang','Balanço no cabo',88,'0 Suspensão|22 Esquerda|44 Centro|66 Direita'],
 ['relock','Nova ancoragem',66,'0 Soltar|8 Recolher|16 Nova mira|23 Disparar|37 Prender|49 Puxar|65 Chegar']]],
 ['Corpo a corpo',[
 ['combo','Combo de quatro golpes',114,'0 Direto|5 Contato|18 Cruzado|26 Contato|42 Giro|52 Chute|72 Quebra-coroa|88 Impacto|101 Recuperação'],
 ['jab','Direto de direita',18,'0 Guarda|2 Avanço|5 Contato|8 Retração|15 Guarda'],
 ['metal','Cruzado de metal',24,'0 Torção|5 Pivô|8 Impacto|12 Retorno|21 Guarda'],
 ['kick','Chute de giro',30,'0 Base|4 Giro|8 Extensão|10 Contato|15 Recolher|23 Apoio'],
 ['smash','Quebra-coroa',42,'0 Base|7 Erguer|13 Descer|16 Impacto|21 Absorção|32 Retomada'],
 ['upper','Gancho ascendente',28,'0 Flexão|6 Arranque|10 Contato|14 Elevação|21 Retorno'],
 ['knee','Joelhada',26,'0 Transferir peso|6 Impulso|10 Contato|14 Recolher|22 Apoio'],
 ['jumpkick','Chute aéreo',44,'0 Carga|8 Decolagem|15 Armar|19 Contato|25 Recolher|34 Pouso'],
 ['counter','Desvio e contra-ataque',38,'0 Guarda|6 Desvio|12 Avanço|16 Contato|21 Retorno']]],
 ['Pistola solar',[
 ['solarCycle','Pistola solar • ciclo',138,'0 Saque|13 Apoio|24 Primeiro tiro|36 Segundo tiro|52 Destravar|68 Retirar célula|81 Encaixar|96 Mirar|104 Disparo|122 Guardar'],
 ['solarDraw','Saque',21,'0 Cintura|7 Erguer|13 Juntar as mãos|20 Alinhar'],
 ['solarAim','Mira sustentada',100,'0 Mira|25 Inspirar|50 Estável|75 Expirar'],
 ['pistol','Pistola solar',44,'0 Preparar|9 Mirar|15 Disparo|23 Impacto|29 Baixar'],
 ['double','Disparo duplo',60,'0 Erguer|13 Primeiro tiro|21 Impacto|27 Segundo tiro|35 Impacto|46 Retorno'],
 ['solarLow','Tiro agachado',65,'0 Base|12 Abaixar|24 Estabilizar|29 Disparo|37 Impacto|46 Subir'],
 ['solarStep','Passo e disparo',66,'0 Impulso|9 Abertura|18 Firmar|23 Disparo|31 Impacto|40 Reunir os pés|56 Retorno'],
 ['solarLoad','Recarga solar',52,'0 Virar|9 Destravar|18 Retirar célula|25 Energizar|32 Encaixar|38 Travar|49 Mirar'],
 ['solarStore','Guardar pistola',21,'0 Mira|7 Soltar apoio|13 Baixar|20 Cintura']]],
 ['Armas à distância',[
 ['burst','Rajada de fuzil',62,'0 Empunhar|12 Alinhar|18 Disparo 1|27 Disparo 2|36 Disparo 3|42 Último impacto|48 Baixar'],
 ['bolt','Besta de energia',66,'0 Erguer|12 Tensionar|24 Mira|29 Disparo|43 Impacto|52 Retorno'],
 ['plasma','Canhão de plasma',80,'0 Empunhar|12 Carregar|32 Carga total|37 Disparo|41 Recuo|50 Impacto|61 Retorno']]],
 ['Defesa',[
 ['guard','Guarda',84,'0 Base|21 Pressão à frente|42 Centro|63 Apoio atrás'],
 ['guardHigh','Guarda contra gigante',96,'0 Guarda|9 Olhar para cima|23 Inclinação|42 Proteção|61 Retomada'],
 ['guardBlock','Bloqueio alto',52,'0 Guarda|4 Fechamento|11 Impacto|15 Recuo|21 Apoio|32 Retomada'],
 ['guardParry','Desvio com a manopla',46,'0 Guarda|6 Leitura|11 Interceptação|19 Desvio|24 Retomada']]],
 ['Deslocamento em guarda',[
 ['sideE','Guarda à esquerda',36,'0 Base|1 Abrir|15 Transferir|18 Aproximar|33 Base'],
 ['sideD','Guarda à direita',36,'0 Base|1 Abrir|15 Transferir|18 Aproximar|33 Base']]],
 ['Impacto e recuperação',[
 ['breakGuard','Quebra de guarda',35,'0 Contato|6 Abrir cotovelo|10 Apoio|15 Recuperar'],
 ['hurt','Dano leve',10,'0 Contato|2 Ombro|5 Recompor'],
 ['hurtBig','Dano forte',25,'0 Contato|5 Torção|10 Apoio|13 Recompor'],
 ['wallStop','Freada na parede',36,'0 Chegar|9 Apoiar a mão|15 Amortecer|25 Recuar'],
 ['wallHit','Contra a parede',60,'0 Impacto|6 Proteger|13 Deslizar|24 Giro|38 Levantar'],
 ['knockout','Nocaute',50,'0 Destravar|4 Apagar bobina|12 Ceder|26 Cair|33 Repouso'],
 ['stand','Levantar do chão',55,'0 No chão|7 Virar|25 Apoiar a mão|30 Joelho|44 Impulso'],
 ['drop','Queda de manopla',48,'0 Suspensão|7 Erguer|12 Descer|19 Impacto|26 Retomar']]],
 ['Expressões',[
 ['scan','Explorar',54,'0 Repouso|9 Olhar|18 Sorrir|33 Retomar'],
 ['sight','Concentração',54,'0 Explorar|9 Focar|18 Mirar|33 Relaxar'],
 ['strain','Sob tensão',54,'0 Preparar|9 Contrair|18 Travar|33 Soltar'],
 ['smile','Acerto limpo',54,'0 Foco|9 Sobrancelha|18 Sorriso|33 Retomar']]],
 ['Passadas',[
 ['run','Corrida',32,'0 Apoio direito|4 Compressão|8 Impulso|11 Voo|16 Apoio esquerdo|20 Compressão|24 Impulso|27 Voo'],
 ['walk','Caminhada',48,'0 Calcanhar direito|6 Transferência|12 Passagem|18 Elevação|24 Calcanhar esquerdo|30 Transferência|36 Passagem|42 Elevação'],
 ['sprint','Disparada',26,'0 Contato|4 Impulso|8 Suspensão|13 Contato|17 Impulso|21 Suspensão'],
 ['back','Recuo',44,'0 Passo direito|12 Transferência|22 Passo esquerdo|34 Transferência'],
 ['left','Passo à esquerda',40,'0 Abertura|10 Apoio|20 Aproximação|30 Troca de base'],
 ['right','Passo à direita',40,'0 Abertura|10 Apoio|20 Aproximação|30 Troca de base']]],
 ['Transições',[
 ['start','Arrancada',44,'0 Inclinação|5 Impulso|12 Primeira passada|28 Segunda passada'],
 ['stop','Frenagem',36,'0 Corrida|8 Pé à frente|13 Desaceleração|24 Equilíbrio'],
 ['turn','Virada de 180°',38,'0 Freada|6 Antecipação|10 Pivô|19 Troca de pé|24 Nova direção|30 Arranque'],
 ['roll','Rolamento',54,'0 Preparação|9 Recolhimento|13 Ombro direito|21 Costas|29 Apoio|36 Retomada']]],
 ['No ar',[
 ['jump','Salto completo',70,'0 Preparação|5 Extensão|10 Decolagem|32 Ápice|45 Queda|54 Contato|60 Amortecimento'],
 ['rise','Impulso e subida',32,'0 Preparação|5 Extensão|10 Decolagem|25 Suspensão'],
 ['fall','Queda livre',36,'0 Suspensão|9 Aceleração|26 Preparar os pés'],
 ['land','Pouso leve',23,'0 Descida|8 Contato|12 Flexão|18 Retomada'],
 ['hard','Pouso pesado',44,'0 Descida|12 Contato|18 Absorção|26 Recuperação|37 Guarda']]],
 ['Esquivas',[
 ['dF','Avanço baixo',30,'0 Carga|3 Impulso|12 Freada|18 Recuperação'],
 ['dB','Salto para trás',30,'0 Carga|3 Impulso|11 Extensão|15 Contato|19 Equilíbrio'],
 ['dL','Esquiva à esquerda',30,'0 Carga|3 Desvio|12 Apoio externo|18 Retomada'],
 ['dR','Esquiva à direita',30,'0 Carga|3 Desvio|12 Apoio externo|18 Retomada'],
 ['dA','Esquiva aérea',32,'0 Suspensão|5 Impulso|14 Giro|21 Queda']]],
 ['Em repouso',[
 ['idle','Respiração',150,'0 Repouso|38 Inspiração|75 Expiração|112 Olhar'],
 ['check','Inspecionar a manopla',190,'0 Erguer a manopla|35 Conferir bobina|65 Primeiro toque|88 Segundo toque|109 Abrir ganchos|146 Relaxar'],
 ['rest','Alongamento',164,'0 Soltar ombros|32 Inclinar à direita|73 Inclinar à esquerda|112 Esticar|140 Retorno'],
 ['base','Pose original',1,'0 Referência']]]
];
const clips=catalogo.flatMap(([grupo,lista])=>lista.map(([id,nome,n,etapas])=>({
 grupo,id,nome,n,ciclo:grupo==='Passadas'||['idle','guard','pant','limp','solarAim','hang','sideE','sideD'].includes(id),
 marcos:etapas.split('|').map(item=>[parseInt(item),item.slice(item.indexOf(' ')+1)])
})));
function criarMovimento(hero){
 const rad=Math.PI/180, tau=2*Math.PI,{sin,cos,max,min,sqrt,hypot,atan2,acos}=Math;
 const clamp=x=>min(1,max(0,x)),mix=(a,b,t)=>a+(b-a)*t;
 const S=x=>clamp(x)**2*(3-2*clamp(x));
 const joints=Object.fromEntries(hero.juntas.map(j=>[j.nome,j]));
 const ind=n=>joints[n].id*16;
 const raw=new Int16Array(hero.vertices.buffer),geo=hero.vertices;
 const soles={D:[],E:[]},extremos=hero.juntas.map(()=>[]);
 // Amostras dos extremos reais das peças para o rolamento, mãos e sola.
 const hull=hero.juntas.map(()=>new Map());
 for(let i=0;i<geo.length;i+=20){
   const idx=geo[i+18],p=[raw[i/2],raw[i/2+1],raw[i/2+2]].map(x=>x*hero.escala/16);
   for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++){
     let k=x*9+y*3+z;if(k===0)continue;
     const d=p[0]*x+p[1]*y+p[2]*z;
     if(!hull[idx].has(k)||hull[idx].get(k)[0]<d)hull[idx].set(k,[d,p]);
   }
 }
 for(let j=0;j<hull.length;j++)extremos[j]=[...new Set([...hull[j].values()].map(r=>r[1]))];
 for(const s of ['D','E'])soles[s]=extremos[joints['Pé.'+s].id];
 function low(m,name){
  let i=ind(name),v=Infinity;
  for(const p of extremos[i/16])v=min(v,m[i+14]+p[0]*m[i+2]+p[1]*m[i+6]+p[2]*m[i+10]);
  return v;
 }
 const alturaQuadril=hero.matrizes(0,false)[ind("Quadril")+14]/hero.escala;
 function amostrar(clip,f,fight=null,options={}){
  let extraHeight=0,liftKick=null;
  const id=clip.id,n=clip.n, u=f/n,ph=u*tau;
  const ramp=(a,b)=>S((f-a)/(b-a)),env=(a,b,c,d)=>ramp(a,b)*(1-ramp(c,d)),wave=(a,b)=>sin(Math.PI*clamp((f-a)/(b-a)));
  let q={deslocar:{},tamanho:{}},foot={},manual=false;
  const rot=(name,...v)=>q[name]=v;
  const abs=(name,...v)=>q[name]=v.map((x,k)=>x-joints[name].ang[k]);
  const arm=(s,upper,elbow,out=16,twist=0,hand=0,open=.08)=>{
    let sign=s==='E'?1:-1;
    abs('Braço.'+s,upper,-sign*out,twist);
    abs('Antebraço.'+s,-elbow,sign*4,0);
    abs('Punho.'+s,hand,sign*3,-sign*5);
    rot('Dedos.'+s,-51*open,0,0);rot('Polegar.'+s,-21*open,sign*23*open,-15*sign*open);
  };
  function leg(s,hip,knee,angle,out=8){
   const sign=s==='E'?1:-1;
   abs('Coxa.'+s,hip,-sign*out,sign*5);abs('Canela.'+s,knee,0,0);abs('Pé.'+s,angle-hip-knee,sign*out,0);
  }
  // Unidades do desenho, antes da conversão para metros. Altura nominal 1,80 m.
  let advance=0,squat=22, sway=0, rise=0, tilt=3, lean=0,twist=0,look=0,headTilt=0,hipTurn=0;
  let yaw=0,pitch=0,roll=0,drift=0,dx=0,dy=0,effort=.1,flutter=ph,air=false,scaleView=1,focusZ=.9,face=0;
  const mark=(side,x,y,z=0,angle=0)=>foot[side]={x,y,z,angle};
  mark('D',-164,-24);mark('E',164,24);
  arm('D',3,18,20);arm('E',6,20,25);
  if(clip.grupo==='Em repouso'){
   const b=sin(ph),calm=id==='idle';
   squat=18-6*b;sway=12*b;
   tilt=2+2*b;lean=-1.8*b;twist=3*sin(ph);
   look=calm?12*env(74,105,118,148):0;
   headTilt=-1.8*b;flutter=ph*2;
   arm('D',5+3*b,16+2*b,21,0,0,.32);arm('E',6-2*b,18+3*b,25);
   if(id==='check'){
     const up=env(0,40,132,182),reach=env(33,56,93,124),tap=wave(57,73)+wave(80,96);
     headTilt=26*up;look=18*up;twist=-8*up;face=up;
     arm('E',4-51*up,18+39*up,22-12*up,-42*up,-8*up);
     arm('D',4-65*reach,18+29*reach+22*tap,18-19*reach,46*reach,24*tap,.6*reach);
     const open=env(102,116,133,151);
     rot('Gancho -1',0,27*open,0);rot('Gancho 1',0,-27*open,0);rot('Bobina',720*ramp(57,132),0,0);
   }
   if(id==='rest'){
     const k=wave(10,63)-wave(63,113),stretch=wave(100,164);
     rot('Cabeça',8*Math.abs(k)-13*stretch,k*22,0);
     lean=6*k;tilt=-11*stretch;headTilt=-11*stretch;
     for(let s of [-1,1]){let side=s>0?'E':'D';arm(side,5-8*stretch,17+20*stretch,20+114*stretch,0,5,.9*stretch);q.deslocar['Ombro.'+side]=[0,0,17*s*k+22*stretch]}
   }
  }
  // Passada com apoio linear no solo e recuperação por arco.
  function stride(time,mode,weight=1){
   const walk=['walk','back','left','right'].includes(mode),side=mode==='left'?1:mode==='right'?-1:0;
   const speed=mode==='sprint',back=mode==='back',K=walk?.615:speed?.29:.35;
   const half=side?91:walk?147:speed?231:198;
   const forward=side?0:back?-1:1;
   let p=time*tau,c=cos(p);
   dx+=side*2*half*time/K;dy-=forward*2*half*time/K;
   let lift=walk?0:(speed?71:52)*max(0,sin(2*p-3.06))**2;
   const bounce=(walk?10:19)*cos(2*p+2.2);
   squat=mix(squat,(walk?36:64)+bounce-lift,weight);
   sway=mix(sway,-(walk?24:14)*sin(p+1.1),weight);
   tilt=mix(tilt,(walk?4:speed?22:14)+2*sin(2*p),weight);
   twist=mix(twist,forward*c*(walk?11:20),weight);hipTurn=-forward*c*(walk?6:9)*weight;
   lean=mix(lean,side*9+sin(p)*3,weight);
   flutter=p*2;effort=mix(effort,walk?.48:1,weight);
   face=walk?.28:.92;
   for(const s of [-1,1]){
     const name=s>0?'E':'D', t=(time+(s>0?.5:0)+10)%1;
     const r=clamp((t-K)/(1-K)),arc=sin(Math.PI*r);
     let stride=t<K?half*(1-2*t/K):half*(2*S(r)-1);
     if(!walk)stride+=arc*(speed?152:116)*(2*r-1);
     const liftFoot=t<K?0:arc*(walk?78:speed?253:194)*(walk?1:1.45-r*.95);
     const tiltFoot=t<K?(walk?-9:0)*max(0,1-t/.13)+19*clamp((t-K+.125)/.125):19*(1-r)+(walk?13:49)*arc-(walk?9:0)*r;
     const width=side?221:walk?135:124;
     mark(name,mix(foot[name].x,s*width+side*stride,weight),mix(foot[name].y,-forward*stride,weight),liftFoot*weight,tiltFoot*weight);
     const swing=cos(t*tau-.38)*forward; // mesmo lado da perna avançada recua
     arm(name,mix(5,(walk?5:16)+swing*(walk?20:speed?55:46)*(s>0?.8:1),weight),
       mix(20,(walk?28:75)-swing*(walk?12:22),weight),side?24:17,side?(-s*20):0,0,walk?.27:.06);
   }
  }
  if(clip.grupo==='Passadas')stride(u,id);
  if(id==='start'){
   let k=ramp(2,15);stride((f-12)/32,'run',k);
   dy=-(max(0,f-5)**2)*.43 - 7*f;tilt+=17*env(0,6,10,25);squat+=83*env(0,5,6,15);
   lean+=-6*wave(0,16);
  }
  if(id==='stop'){
   const k=1-ramp(0,13),brake=env(3,10,14,33);
   stride(f/32,'run',k);
   dy=-420*(1-(1-clamp(f/22))**2);tilt-=18*brake;twist+=22*brake;
   squat+=96*brake;foot.D.y-=214*brake;foot.E.y+=104*brake;foot.D.angle-=13*brake;
   arm('E',-42*brake,18,25+12*brake);arm('D',41*brake,29,23+18*brake,0,0,.74*brake);
  }
  if(id==='turn'){
   yaw=180*ramp(6,25);look=41*wave(0,18)-12*wave(20,31);twist=31*wave(1,19)-16*wave(21,36);
   squat=38+84*wave(0,28);tilt=11+8*wave(22,38);lean=-12*wave(3,28);
   mark('D',-135,-42,119*wave(8,23));mark('E',150,54,91*wave(21,37));
   dy=390*(2*u-1)**2-390;effort=.85;
   arm('D',-33,50,34,25);arm('E',25,38,32,-7);face=1;
  }


  // Voo balístico independente da taxa de atualização.
  if(['jump','rise','fall','land','hard'].includes(id)){
    let heavy=id==='hard',edge=heavy?12:8;
    const jf=id==='fall'?32+f*22/36:id==='land'||heavy?54+(f-edge):f;
    const phase=clamp((jf-10)/44),height=id==='fall'?1-phase:4*phase*(1-phase);
    let flight=sin(Math.PI*phase),enter=S(phase*4),exit=S((1-phase)*5);
    const crouch=id==='jump'||id==='rise'?wave(0,10):0;
    const on=heavy||id==='land'?edge:54;
    const hit=env(on,on+(heavy?6:4),on+(heavy?9:4),n);
    rise=height*(heavy?1090:600);
    if(['land','hard'].includes(id))rise=(heavy?780:260)*(1-clamp(f/edge)**2);
    squat=16+121*crouch+(heavy?261:108)*hit;
    tilt=3+26*crouch+6*flight+(heavy?49:23)*hit;
    lean=heavy?-13*hit:4*flight;headTilt=-11*flight-14*hit;
    const up=(1-enter)*S((jf-5)/12)+enter*exit;
    const extend=enter*exit;
    mark('D',-160,-36-169*extend,241*extend,21*extend);
    mark('E',154,24+114*extend,104*extend,41*extend);
    arm('D',5+34*crouch-111*up+56*flight-66*hit,21+19*flight,21+40*enter*exit-12*hit,0,0,.85);
    arm('E',4+33*crouch-92*up+91*flight+19*hit,18+47*extend,25+38*flight,0,0,.35);
    if(heavy)arm('D',4-60*hit,14,27-24*hit,-7,19*hit,.98);
    scaleView=heavy?.66:.75;focusZ=heavy?1.31:1.2;air=phase>0&&phase<1;effort=.7;face=.73;flutter=jf*.18;
  }
  if(id==='roll'){
   const k=ramp(5,40),curl=env(1,11,30,48);
   manual=true;pitch=360*k;roll=-31*sin(k*Math.PI*2);yaw=-14*wave(2,38);
   squat=65+147*curl;tilt=9+29*curl;headTilt=29*curl;
   leg('D',-28-89*curl,44+82*curl,18*curl,9);
   leg('E',-22-72*curl,38+85*curl,31*curl,15);
   arm('D',5-100*curl,15+72*curl,16,28*curl,0,.76*curl);
   arm('E',9-28*curl,22+91*curl,26,-37*curl);
   dy=-2080*k;effort=.82;face=1;
  }
  if(id[0]==='d'&&id.length===2){
   const side=id==='dL'?1:id==='dR'?-1:0,back=id==='dB',sky=id==='dA',v=back?-1:side?0:1;
   const leanIn=env(0,4,11,19),thrust=wave(3,16),shift=ramp(3,16),drop=wave(12,27);
   squat=34+63*wave(0,8)+79*leanIn+68*drop;
   tilt=7+v*25*leanIn+10*drop;lean=side*24*leanIn;twist=23*leanIn*(side||v);
   dx=side*970*shift;dy=-v*1110*shift;
   rise=sky?237+220*wave(0,32):back?182*wave(3,15):0;
   for(let s of [-1,1]){
    const lead=side?s===side:s===-v;
    const split=lead?wave(2,15):wave(6,21);
    const open=lead?1:-1;
    mark(s>0?'E':'D',s*155+side*open*split*144,-v*open*split*232,split*(sky?185:lead?85:48),split*(lead?-5:34));
   }
   if(sky){yaw=65*wave(0,32);roll=-35*wave(0,32);scaleView=.79;focusZ=1.1;air=true}
   arm('D',4+leanIn*(side||v)*57,28+19*thrust,21+30*leanIn,0,0,.74);
   arm('E',4-leanIn*(side||v)*38,32+45*thrust,28+17*leanIn);
   effort=1;face=1;
  }
  if(clip.grupo==='Defesa'||['sideE','sideD','hurt','hurtBig','breakGuard'].includes(id)){
   // A base é comum. Os dois gestos começam e terminam no quadro zero da guarda.
   const active=id==='guard',block=id==='guardBlock',parry=id==='guardParry';
   const phase=active?ph:0;
   const load=sin(phase),breath=sin(phase-.45)+sin(.45),pulse=sin(phase*2);
   const cover=block?env(4,10,21,44):0;
   const upward=id==='guardHigh'?env(2,21,61,85):0;
   const high=id==='guardHigh'?env(9,34,63,93):0;
   const stepBack=block?env(12,21,33,44):0;
   const liftBack=block?wave(12,21)**2+wave(33,44)**2:0;
   const shock=block?env(11,14,15,25):0;
   const brace=block?env(10,17,18,38):0;
   const intercept=parry?env(2,11,12,20):0;
   const sweep=parry?env(11,19,20,38):0;
   const recover=parry?wave(19,40)**2:block?wave(22,46)**2:0;
   mark('D',-174-14*stepBack,145+91*stepBack,34*liftBack);mark('E',166,-178);
   foot.D.yaw=-28;foot.E.yaw=4;
   squat=90+9*pulse+17*cover+36*brace+17*stepBack+10*high+12*intercept+21*sweep-5*recover;
   sway=23*load-9*cover-24*stepBack+29*liftBack-8*high-21*intercept-35*sweep;
   advance=-25*load-10*cover+47*brace+31*stepBack-23*high-31*intercept+12*sweep;
   hipTurn=-10-2*load-4*cover+4*brace-5*intercept+6*sweep;
   twist=-10-2*load-5*cover+4*shock-6*intercept+10*sweep;
   tilt=9+1.25*breath-15*high+3*cover-5*shock+2*sweep;
   lean=-1.5+1.6*load-3*cover-4*intercept-6*sweep;
   look=-1+2.7*(sin(phase+.63)-sin(.63))+1.5*sweep;headTilt=3-14*upward+.55*pulse+3*cover-2*shock;
   face=1;effort=.34+.15*high+.28*sweep+.46*shock;flutter=phase+1.8*high+1.6*brace+1.8*sweep+2*recover;
   // Mão direita junto ao queixo, cotovelo acompanhando a caixa torácica.
   q.deslocar['Ombro.D']=[-8,-60-8*cover-9*intercept,27+3*breath+8*cover+9*high];
   arm('D',-69-2*pulse-6*cover-3*intercept,73-2*breath-2*cover-6*high,15,34+2*load+cover-2*intercept-7*sweep,5,0);
   // A bobina fica virada para fora. A manopla intercepta antes de desviar.
   q.deslocar['Ombro.E']=[0,-32-8*load-27*cover+8*shock-22*intercept,26+4*breath+10*high+18*cover+9*intercept];
   arm('E',-65-5*load-7*high-17*cover+5*shock-20*intercept-6*sweep+3*recover,
      95-16*high+3*load+3*pulse-2*cover+2*shock-21*intercept-15*sweep,
      16-8*cover+2*load+5*sweep,26+4*load-17*cover-18*intercept+10*sweep,1-6*cover-4*sweep,0);
   abs('Manopla • carretel',0,0,143+6*load+15*high+26*cover+19*intercept-24*sweep);
   for(const j of [-1,1])rot('Gancho '+j,-4*cover-7*shock,-j*(3*cover+6*sweep),0);
  }
  if(id==='sideE'||id==='sideD'){
   const side=id==='sideE'?1:-1,first=ramp(1,15),second=ramp(18,33);
   dx=side*194*ramp(2,34);
   for(let i=0;i<2;i++){
    const s=i?-side:side,key=s>0?'E':'D';
    mark(key,(s>0?166:-174)+side*194*(i?second:first)-dx,s>0?-178:145,
      42*wave(i?18:1,i?33:15)**2);foot[key].yaw=s>0?4:-28;
   }
   squat+=22*sin(ph)**2;lean+=side*3*sin(ph);sway=side*28*sin(ph);
   look+=side*6*wave(0,n);flutter=ph;
  }
  if(['breakGuard','hurt','hurtBig'].includes(id)){
   const big=id==='hurtBig',broken=id==='breakGuard',snap=big?5:broken?6:2;
   const power=env(0,snap,snap+1,n-1),stumble=big||broken?env(1,10,13,n-1):0;
   const amp=power*(big?1:broken?.86:.34),spread=broken?env(1,7,15,33):0;
   const catchStep=big||broken?wave(1,10)**2+wave(13,n-1)**2:0;
   mark('D',-174-116*stumble,145+134*stumble,64*catchStep);foot.D.yaw=-28-24*stumble;
   squat+=87*stumble-38*amp;advance=103*stumble;sway=-92*stumble;
   hipTurn+=20*stumble;twist+=amp*(broken?-25:35);lean-=14*amp;
   tilt-=32*amp-14*stumble;headTilt-=18*amp;look+=amp*16;
   arm('D',-69+63*amp,73-29*amp,15+52*amp,34-28*amp,5,.75*amp);
   arm('E',-65+53*amp-51*spread,95-44*amp,16+62*spread+16*amp,26-37*amp,1,.48*amp);
   abs('Manopla • carretel',0,0,143-51*amp);flutter=amp*5;effort+=.52*amp;
   q.deslocar['Ombro.D']=[-8,-60+80*amp,27-18*amp];
   q.deslocar['Ombro.E']=[0,-32+65*spread,26+29*spread];
  }
  if(id==='wallHit'||id==='wallStop'){
   const back=id==='wallHit',brace=back?env(0,6,25,49):env(0,9,15,34);
   const slide=back?env(6,24,30,57):wave(6,24)*.29,turn=back?env(23,38,41,59):0;
   squat=55+240*slide;tilt=5+(back?-16:11)*brace+22*turn;
   advance=(back?53:-49)*brace;twist=turn*43+11*brace;hipTurn=turn*17;
   lean=-18*turn;headTilt=20*slide;face=brace;look=-14*turn;effort=brace;
   mark('E',195,-122-149*slide,0,-17*slide);mark('D',-175,36-184*slide,0,-13*slide);
   arm('D',-37-(back?43:60)*brace,49+(back?31:-34)*brace,21-8*brace,21*brace,0,.94*brace);
   arm('E',-30-38*brace,38+48*brace,23+16*turn,24*brace);abs('Manopla • carretel',0,0,132);
  }
  if(id==='knockout'||id==='stand'){
   const up=id==='stand',sink=up?1:ramp(2,19),flat=up?1:ramp(11,33);
   const limp=up?1-ramp(10,44):ramp(0,24),shock=up?0:wave(0,13);
   manual=true;pitch=-92*flat;roll=-9*flat;
   tilt=6+23*(sink-flat)-8*flat;headTilt=14*flat+18*shock;twist=0;
   leg('D',-31-39*sink+57*flat,48+61*sink-94*flat,0,13);
   leg('E',-29-48*sink+69*flat,46+64*sink-103*flat,0,9);
   arm('D',-36+34*limp,65-49*limp,21+42*limp,11*shock,0,.89*limp);
   arm('E',-36+62*shock+32*limp,67-43*limp,23+23*limp,6*shock,0,.81*limp);
   abs('Manopla • carretel',0,0,113-53*limp);
   for(const j of [-1,1])rot('Gancho '+j,0,-j*24*(up?1-ramp(29,41):ramp(0,4)),0);
   face=1-limp;effort=.12+.45*shock;flutter=limp*3;
   focusZ=.848-.44*flat;scaleView=.93-.17*flat;dy=458*flat;
  }
  if(id==='stand'){
   const k=ramp(6,25),press=1-ramp(31,52);
   manual=f<25;pitch=-92*(1-k);roll=-9*(1-k)-42*wave(0,23)**2;
   twist=27*wave(0,25)**2;tilt=-2*(1-k)+k*(3+49*press);lean=-13*press*k;
   headTilt=14*(1-k)-14*press*k;effort=.1+.58*press*k;dy=458*(1-k);
   if(manual){
    for(const [side,x,y] of [['D',-78.38,18.38],['E',-63.05,-16.85]]){
     const d=side==='D',sign=d?-1:1;
     abs('Coxa.'+side,mix(d?-13:-8,x,k)-23*wave(0,25)**2,mix(d?13:-9,y,k),sign*5*(1-k));
     abs('Canela.'+side,mix(d?15:7,d?127.45:128.36,k),0,0);
     abs('Pé.'+side,-(d?2:-1)*(1-k)-k*(x+(d?127.45:128.36)),-y*k+sign*(d?13:9)*(1-k),0);
    }
   }
   squat=16+261*press;focusZ=.87-.42*(1-k)-.20*k*press;scaleView=.97-.22*(1-k);
   arm('D',mix(-2,4-60*press,k),16-k,63*(1-k)+(27-24*press)*k,-7*k,19*press*k,.89*(1-k)+.98*k);
   arm('E',-4+27*k,24+9*k,46-19*k,0,0,.81);abs('Manopla • carretel',0,0,60+53*k);
  }
  if(id==='drop'){
   const high=env(0,7,9,18),slam=env(10,19,26,47),air=1-ramp(12,19);
   rise=940*(1-clamp(f/19)**2);squat=37+139*slam;tilt=10-21*high+48*slam;
   lean=16*slam;twist=32*high-25*slam;headTilt=21*high-22*slam;
   mark('E',156,-48,172*air,32*air);mark('D',-191,92,93*air,25*air);
   arm('E',-70-93*high+16*slam,53-31*high-41*slam,21-17*slam,13*high);
   arm('D',-28+66*high+54*slam,57-32*high,31+36*slam,8);
   abs('Manopla • carretel',0,0,125-89*slam);
   effort=.84;face=1;flutter=f*.21;scaleView=.94-.35*air;focusZ=.89+.55*air;
  }
  if(clip.grupo==='Expressões'){
   const w=env(3,18,33,51),scan=id==='scan',strain=id==='strain',smile=id==='smile';
   face=scan?0:smile?1-w:w;headTilt=w*(scan?-5:strain?14:smile?-7:-12);
   look=(scan?24:smile?-8:16)*w;twist=look*.37;lean=(smile?8:strain?-9:2)*w;
   arm('E',-33-30*face,39+45*face,24,8);arm('D',-19-34*face,26+42*face,19,24);
  }
  if(fight){
   const {move:t,p,prep:w,drive:d,after:b,aim:g,kickback:k,kind}=fight;
   // Base única para permitir a volta à guarda ao final de cada ação.
   const l=t==='metal',heavy=t==='smash',up=t==='upper',knee=t==='knee';
   const spinKick=t==='kick',airKick=t==='jumpkick',parry=t==='counter';
   const u=(a,b)=>S((p-a)/(b-a)),wave=(a,b)=>sin(Math.PI*clamp((p-a)/(b-a)))**2;
   const counter=parry?u(0,6)*(1-u(7,15)):0;
   face=1;effort=.34+.44*(d+w*.5);flutter=3.6*d+1.8*w+1.2*b;
   mark('D',-174,145);mark('E',166,-178);foot.D.yaw=-28;foot.E.yaw=4;
   squat=90;sway=0;advance=0;hipTurn=-10;twist=-10;tilt=9;lean=-1.5;look=-1;headTilt=3;
   let D=[-69,73,15,34,5,0],E=[-65,95,16,26,1,0],plate=143;
   let right=[-8,-60,27],left=[0,-32,26];
   if(kind!==undefined){
    const long=kind!==0;
    hipTurn+=(long?1:17)*g;twist+=(long?-3:18)*g;lean-=3*g;
    tilt+=4*g-(kind===3?14:5)*k;headTilt-=4*g;
    advance-=39*g-42*k;squat+=18*g+28*k;
    right=[-8,-42-22*g+28*k,15+18*g];
    left=[0,-20-32*g,16*g];
    E=[-30-10*g,43+11*g,25,13,0,0];plate=95+30*g;
    if(long){left=[-27,-72-25*g-16*k,-14+33*g];tilt-=4*g};
    if(!long){
     const {down,breath,follow,step,shift,reload}=fight;
     hipTurn=-12+5*g;twist=-9+16*g-5*reload-3*follow;
     lean=-1.5-4*g+4*reload;headTilt=3-1.5*g+13*reload;look=-1-4*g-7*reload;
     advance=-34*g+36*follow+37*down;squat=86+28*g+152*down+13*follow+4*breath;
     tilt=8+5*g+6*down-4*follow-5*reload;
     right=[-8+22*g,-33-62*g+16*follow,8+24*g];left=[-25,-45-78*g,8+16*g];
     if(step){
      const a=u(3,17),b=u(30,46);dx=263*shift;
      mark('E',166+263*a-dx,-178,63*wave(3,17));mark('D',-174+263*b-dx,145,47*wave(30,46));
      foot.D.yaw=-28;foot.E.yaw=4;sway=52*(a-b);squat+=15*(a-b);
     }
    }
    if(t==='evadeShot'){
     const dodge=env(1,12,18,39);squat+=128*dodge;lean+=22*dodge;tilt+=7*dodge;
     sway+=66*dodge;mark('E',166+394*u(1,13)-dx,-178,95*wave(1,13));
    }
    if(t==='jumpShot'){
     const hop=clamp((p-10)/35),air=4*hop*(1-hop);rise=467*air;
     squat+=102*(wave(0,10)+wave(45,58));focusZ=1.14;scaleView=.71;
     mark('D',-145,87-185*air,184*air,12*air);mark('E',166,-155+221*air,58*air,38*air);
    }
    if(t==='sunBlast'){squat+=42*env(9,33,42,55);tilt-=9*k}
    effort=.26+.63*k;flutter=2*g+3*k;
   }else if(spinKick||airKick||knee){
    const chamber=airKick?u(7,15)*(1-u(23,34)):knee?u(2,9)*(1-u(14,23)):u(1,8)*(1-u(16,25));
    const spin=spinKick?360*u(0,11):0;
    hipTurn+=spin+10*chamber;twist+=spinKick?23*wave(1,12)-14*b:16*chamber;
    look+=spin+(spinKick?38*wave(0,10):0);
    tilt-=chamber*(knee?12:25);lean+=15*chamber;
    sway+=chamber*(airKick?35:133);advance-=chamber*127;
    const lift=airKick?wave(7,35):0;
    squat+=airKick?94*wave(0,11)+81*wave(30,43):25*w-35*d;
    rise+=470*lift;focusZ=.9+.23*lift;scaleView=1-.20*lift;
    D=[-69+65*chamber,73-38*chamber,15+39*chamber,34-27*chamber,5,0];
    E=[-65+54*chamber,95-55*chamber,16+39*chamber,26-18*chamber,1,0];
    plate-=48*chamber;
    fight.leg={chamber,airKick,knee,lift,spin};
    foot.E.yaw+=spin-25*chamber;
   }else if(heavy){
    const raise=u(0,11)*(1-u(12,17)),down=u(12,18)*(1-u(23,40));
    squat+=53*wave(0,9)-43*raise+174*down;
    advance+=39*raise-88*down;tilt+=33*down-26*raise;
    hipTurn+=11*raise-8*down;twist+=9*raise-6*down;
    headTilt+=17*down;lean+=7*raise-5*down;
    D=[-69-53*raise+22*down,73-35*raise-28*down,15+14*raise,34+11*raise,5,.3*raise];
    E=[-65-78*raise+17*down,95-69*raise-77*down,16+15*raise,26-10*raise,1,0];
    left=[0,-32-54*down,26+58*raise];plate-=52*raise+47*down;
    mark('D',-174-55*wave(0,41),145,28*(wave(0,7)+wave(33,41)));
   }else if(l){
    hipTurn+=22*w-23*d;twist+=17*w-15*d;tilt+=5*d;
    advance+=34*w-100*d;sway+=25*w-53*d;squat+=34*w+15*d;
    foot.E.yaw-=34*d;foot.E.angle=-12*d;
    left=[0,-32+72*w-61*d,26-22*w+23*d];
    E=[-65+41*w-30*d,95-34*w-71*d,16+27*w+2*d,26+8*w-6*d,1,0];
    D=[-69-3*d,73+3*d,15,34+21*d-12*w,5,0];plate+=17*d-48*w;
   }else{
    const thrust=up?u(5,11)*(1-u(14,26)):d;
    hipTurn+=-11*w+32*d;twist+=-10*w+24*d-9*counter;
    advance+=26*w-94*d;lean-=3*d+7*counter;tilt+=5*w+(up?-13:4)*d;
    squat+=(up?117:34)*w+(up?-43:14)*d+30*counter;
    sway+=-43*w+44*d-46*counter;
    const step=u(0,5)*(1-u(fight.end-7,fight.end));
    mark('D',-174+24*step,145-113*step,25*(wave(0,5)+wave(fight.end-7,fight.end)));
    right=[-8,-60+39*w-39*thrust,27-37*w+25*thrust];
    D=[-69+21*w-(up?37:27)*thrust,73-8*w-(up?25:59)*thrust,15-10*thrust,34-47*thrust,5-7*d,0];
    E=[-65+24*d-14*counter,95-12*d-16*counter,16+10*d,26-42*d+15*counter,1,0];
    plate+=11*counter-19*d;
   }
   arm('D',...D);arm('E',...E);abs('Manopla • carretel',0,0,plate);
   q.deslocar['Ombro.D']=right;q.deslocar['Ombro.E']=left;
  }
  // V6 • gestos e curvas de força. Todas as fases são consultáveis sem histórico.
  if(avancados[id]){
   const [at,part]=avancados[id],legHit=part==='Pé.D',big=id==='power'||id==='finisher'||id==='breaker';
   const pre=env(0,at*.53,at-(big?7:5),at),hit=env(at-(big?7:5),at,at+2,at+(big?16:10));
   const after=wave(at+2,n-2)**2,left=id==='breaker'||id==='finisher',dir=left?-1:1;
   squat=81+pre*61+after*46;advance=pre*49-hit*99;sway=dir*(-34*pre+61*hit);
   twist=-5+dir*(30*hit-26*pre);hipTurn=-6+dir*(22*hit-13*pre);
   tilt=9+10*pre+7*hit;lean=-4*dir*hit;face=1;flutter=f*.26;effort=.38+.62*hit;
   mark('D',-174,130-116*hit,19*wave(at-7,at)**2);mark('E',170,-172);
   arm('D',-65+69*pre-32*hit,76-64*hit,16+17*pre,26-26*hit,4);
   arm('E',-62+28*hit,82-17*pre,19+10*hit,19);
   q.deslocar['Ombro.D']=[0,-45-68*hit+64*pre,20+34*hit];
   q.deslocar['Ombro.E']=[0,-38+43*hit,29];
   abs('Manopla • carretel',0,0,143-28*pre);
   if(left){
    const overhead=id==='finisher';
    arm('D',-63-32*pre+39*hit,74-44*pre,14+26*hit,25,1,.63*pre);
    arm('E',-65+(overhead?-88:62)*pre-(overhead?-11:29)*hit,87-39*pre-74*hit,17+21*pre,21-21*hit);
    q.deslocar['Ombro.D']=[0,-41,22];q.deslocar['Ombro.E']=[0,-49+31*pre-61*hit,28+74*pre];
    abs('Manopla • carretel',0,0,144-58*hit);
    if(overhead){tilt+=42*hit-29*pre;rise=248*wave(11,32)**2;squat+=176*hit;focusZ=1.02;scaleView=.82}
   }
   if(id==='elbow'){
    arm('D',-57+23*pre-48*hit,103+26*hit,26+32*pre,47+46*hit,-12);
    twist+=23*hit;tilt+=3*hit;
   }
   if(id==='headbutt'){
    tilt=7-24*pre+39*hit;headTilt=4-18*pre+37*hit;
    twist=-6;hipTurn=0;arm('D',-53+52*hit,72-38*hit,28,20);
    arm('E',-37+55*hit,65-26*hit,28,14);squat+=42*hit;
   }
   if(legHit){
    const sweep=id==='sweep',air=id==='airSpin',p=env(at-13,at-6,at+3,at+13);
    const jump=air?clamp((f-10)/34):0;
    rise=air?4*jump*(1-jump)*586:0;
    yaw=air?360*ramp(9,26)+18*wave(26,42):sweep?-77*pre+46*hit:0;
    twist=23*pre-18*hit;hipTurn=7*pre+13*hit;tilt=8-(sweep?27:36)*p;
    lean=17*p;look=-16*hit;headTilt=16*p;
    squat=77+(sweep?221:33)*p+(air?114*(wave(0,10)+wave(44,56)):0);
    arm('D',-63+108*p,69-44*p,21+52*p,15);
    arm('E',-56+38*p-24*pre,86-44*p,18+41*p,11);
    mark('E',151,-49,air?133*p:0,air?51*p:0);
    mark('D',-149,-46,136*p,18*p);
    if(air){focusZ=1.17;scaleView=.72}
    liftKick={p,hit,sweep};
   }
   if(id==='throw'){
    const grab=env(0,12,30,41),heave=env(12,28,32,43);
    tilt=7+29*grab-52*heave+21*hit;twist=-21*grab+49*hit;hipTurn=-13*grab+29*hit;
    squat=75+115*grab-157*heave;headTilt=-12*heave;
    for(let s of ['D','E'])arm(s,-35-51*grab-44*heave-71*hit,52-32*grab-32*hit,18-8*grab,s==='D'?15:-15,0,.76*hit);
    scaleView=.72;focusZ=1.18;
   }
  }
  if(clip.grupo==='Parkour'){
   face=.77;effort=.86;flutter=f*.27;tilt=11;squat=58;
   const side=id==='wallRun'||id==='wallJump',ledge=id==='ledge'||id==='vaultUp';
   if(id==='slide'){
    const k=env(4,18,35,54);stride(f/32,'run',1-k);
    dy=-1460*(1-(1-u)**2);squat+=241*k;tilt-=35*k;lean-=22*k;
    mark('D',-207,-93-299*k,0,-26*k);mark('E',185,112+48*k,0,34*k);
    arm('D',-15-55*k,48-37*k,22,13);arm('E',7+16*k,32-23*k,26+15*k);
   }else if(side){
    const run=id==='wallRun',p=env(3,run?18:12,run?41:18,run?56:33);
    const j=clamp((f-(run?7:1))/(run?51:45)),jump=4*j*(1-j);
    stride(f/(run?28:36),'run',run?1:1-p);
    rise=(run?442:619)*jump;lean=-27*p;twist=12*p;
    squat+=104*wave(run?58:46,run?68:56);
    arm('E',-39-46*p,53-24*p,29+25*p,-33,0,.7);
    if(!run){arm('D',-41+84*p,22,28+44*p);yaw=-76*ramp(15,34);dx=535*p-403*ramp(18,42)}
    focusZ=1.19;scaleView=.69;
   }else if(ledge){
    const up=id==='vaultUp',hang=up?1-ramp(9,42):ramp(0,18),k=up?ramp(0,49):0;
    const j=up?0:wave(6,23),pull=up?env(3,22,35,53):wave(18,40);
    rise=up?349+736*k:349*hang+98*j-14*pull;advance=46*hang-468*k;
    tilt=6-13*hang+37*pull;headTilt=-18*hang;squat=42+116*pull;
    for(let s of ['E','D'])arm(s,-29-125*hang-32*pull,18+39*pull,22-15*hang,0,0,.43);
    mark('D',-148,-29-169*pull-468*k,up?265*pull:77*hang,21*hang);
    mark('E',158,105*hang-468*k,38*hang,36*hang);
    focusZ=1.36;scaleView=.607;
   }else if(id==='vault'){
    const t=clamp((f-9)/28),j=4*t*(1-t),curl=env(9,18,28,39);
    dy=-2320*u;rise=519*j;tilt=12+42*curl;lean=-30*curl;twist=27*curl;
    squat=51+79*(wave(0,9)+wave(37,48));mark('D',-172,-124,224*curl,34*curl);mark('E',170,88,177*curl,58*curl);
    arm('D',-59,13,19-13*curl,0,5,.94);arm('E',21+46*curl,31,27+32*curl);
    scaleView=.68;focusZ=1.19;
   }else if(id==='backflip'){
    const j=clamp((f-9)/32),curl=env(9,17,29,40),dip=wave(0,9)+wave(41,55);
    manual=true;pitch=-360*ramp(8,41);tilt=5+24*curl+23*dip;headTilt=10*curl;
    for(const s of ['E','D']){leg(s,-21-95*curl-45*dip,37+92*curl+67*dip,3+24*curl,13);
     arm(s,6+27*dip-122*wave(4,43),23+68*curl,23+13*dip)}
    extraHeight=4*j*(1-j)*1.04;dy=993*ramp(6,47);scaleView=.548;focusZ=1.44;
   }else if(id==='doubleJump'){
    const a=clamp((f-9)/25),b=clamp((f-34)/34),j=4*a*(1-a),k=4*b*(1-b);
    rise=316*(a-b)+469*j+811*k;squat=45+79*(wave(0,9)+wave(68,79));
    tilt=8-16*k+22*wave(26,38);twist=29*(j-k);
    arm('D',-16-109*j+45*k,35,23+45*k);arm('E',-20-119*k+34*j,24,24+33*j);
    mark('D',-167,-108,208*j+86*k,32*j);mark('E',171,51,96*j+217*k,44*k);
    focusZ=1.45;scaleView=.56;
   }else if(id==='trip'){
    const p=env(6,19,24,43);stride(f/32,'run',1-p);dy=-1140*ramp(0,44);
    tilt+=64*p;headTilt=-23*p;squat+=192*p;lean=-14*p;
    mark('D',-142,164,0,43*p);mark('E',139,233,164*p,51*p);
    for(let s of ['D','E'])arm(s,-73,14,17,0,0,.96);
   }else{
    const fall=wave(0,32)-.54*wave(29,60),p=env(0,13,35,61);
    lean=30*fall;sway=118*fall;tilt=6+9*p;
    mark('E',165+142*p,0,65*(wave(0,13)+wave(35,61)));
    arm('D',-17,22,22+61*p+15*fall);arm('E',-9,24,25+56*p-21*fall);
   }
  }
  if(clip.grupo==='Corpo e personalidade'){
   const b=sin(ph),t=env(0,17,n-21,n);
   effort=.31;flutter=ph*2;
   if(id==='pant'||id==='exhaust'){
    const tired=id==='exhaust',bend=tired?ramp(0,36)-.37*ramp(79,100):.78;
    const breath=sin(ph*2)*.77+.23*sin(ph*4);
    squat=42+89*bend+13*breath;tilt=14+35*bend+6*breath;lean=5*bend;
    headTilt=17*bend-9*breath;arm('D',-39-12*bend,20,17);arm('E',-38,16,25);face=.64;
    for(const s of ['D','E'])q.deslocar['Ombro.'+s]=[0,0,-18*bend+11*breath];
   }else if(id==='limp'){
    stride(u,'walk');tilt+=13;lean=-11+6*b;squat+=49+31*b;headTilt=8;
    arm('D',-22,82,15,51);arm('E',5+8*b,14,22);face=.83;effort=.17;
    foot.D.z*=.32;foot.D.angle*=.42;
   }else if(id==='taunt'){
    const curl=wave(22,42)**2+wave(43,64)**2;twist=22*t;look=-5*t;lean=-6*t;headTilt=-9*t;
    arm('D',-13-64*t,17+44*t+23*curl,22,17*t,-27*t+34*curl,.89*t-.71*curl);
    arm('E',12,21+51*t,28,-17*t);sway=-53*t;
   }else if(id==='win'){
    const j=clamp((f-20)/28),jump=4*j*(1-j),v=env(16,32,88,115);
    rise=388*jump;squat=28+97*(wave(8,20)+wave(48,62));tilt=3-16*v;headTilt=-11*v;
    arm('D',-18-133*v,27+39*wave(54,87),19+15*v);arm('E',8-104*v,18+48*v,26+34*v);
    focusZ=1.14;scaleView=.74;effort=.7;flutter=f*.23;
   }else if(id==='defeat'){
    const sink=ramp(4,34),bow=ramp(33,68);squat=36+238*sink;tilt=4+29*bow;headTilt=26*bow;
    mark('E',156,271*ramp(13,34),0,67*sink);mark('D',-153,271*ramp(3,19),0,67*sink);
    arm('D',-11-21*bow,11,17,0,0,.73);arm('E',-7-27*bow,14,24);face=.8;focusZ=.79;
   }else{
    const pull=wave(17,47);twist=-12*t;headTilt=11*t;look=18*t;
    arm('D',-14-56*t,28+71*t,23,43*t,0,.6*(1-t));
    arm('E',-11,21+19*t,19);rot('Cachecol',0,6*pull,-13*pull);
    q.deslocar.Cachecol=[-28*pull,-18*pull,0];
   }
  }
  if(['hurt','hurtBig','breakGuard'].includes(id)&&options.direction){
   const v=options.direction,w=wave(0,n-1),side=v==='left'?1:v==='right'?-1:0;
   lean+=side*24*w;twist+=side*31*w;sway+=side*80*w;look-=side*26*w;
   if(v==='back'){tilt+=45*w;advance-=97*w;headTilt+=16*w}
  }
  if(id!=='base'){
   const angle=yaw*rad;
   abs('Quadril',pitch,roll,yaw+hipTurn);
   abs('Coluna',tilt*.38,lean*.43,twist*.32);
   abs('Tórax',tilt*.62,lean*.57,twist*.68);
   abs('Cabeça',-tilt*.74+headTilt,-4-lean*.55,look-twist*.68-hipTurn);
   if(!q.deslocar['Ombro.E'])q.deslocar['Ombro.E']=[0,0,-9+4*sin(flutter)];
   q.deslocar.Quadril=[sway*cos(angle),sway*sin(angle)+advance,-squat+rise];
   const blink=clip.grupo==='Defesa'||fight?.kind===0?1:1-.96*wave(clip.ciclo?n*.69:999,clip.ciclo?n*.69+min(n*.14,7):1006);
   for(const s of [-1,1]){
    const letter=s>0?'E':'D';
    q.tamanho['Olho.'+letter]=[1,1,blink*(1-.13*face)];
    rot('Sobrancelha.'+letter,0,-6*face*s,0);
    q.deslocar['Sobrancelha.'+letter]=[0,0,-3*face];
    rot('Ombro.'+letter,0,0,-twist*.18);
   }
   q.tamanho.Boca=[1-.21*face,1,1-.48*face];
   rot('Cabelo',1.7*effort*sin(flutter-1),lean*.05,0);
   rot('Bolsa',sin(flutter-.7)*8*effort,lean*.2,-6*effort*cos(flutter));
   for(let j=1;j<=2;j++)rot('Ponta do cachecol '+j,2*sin(flutter), (4+8*effort)*sin(flutter-j*.77)+.29*tilt, 42*effort+7*sin(flutter-j));
  }
  if(clip.grupo==='Expressões'){
   const w=env(3,18,33,51);
   if(id==='smile')q.deslocar['Sobrancelha.D']=[0,0,19*w];
   if(id==='strain'){q.tamanho.Boca=[1,1,1+.2*w];rot('Boca',0,11*w,0)}
   if(id==='sight')q.tamanho.Boca=[.83,1,1-.89*w];
   for(const s of ['E','D'])q.tamanho['Olho.'+s][2]*=1-(id==='scan'?.92*wave(38,44):id==='strain'?.57*w:id==='sight'?.29*w:0);
  }
  if(id==='knockout'||id==='stand'){
   for(const s of ['D','E'])q.tamanho['Olho.'+s][2]=.05+.85*(id==='stand'?ramp(1,9):1-ramp(3,11));
  }
  // Ajustar o quadril ao alcance das pernas antes de resolver os joelhos.
  if(id!=='base'&&!manual){
   const L=235,R=257, offset=alturaQuadril;
   let hip=offset-squat;
   const targets=[];
   for(const sign of [-1,1]){
    const letter=sign>0?'E':'D',a=foot[letter],alpha=rad*a.angle;
    const toe=min(...soles[letter].map(p=>(p[2]*cos(alpha)+p[1]*sin(alpha))/hero.escala));
    let x=a.x-sway,y=a.y-advance;
    const turn=rad*hipTurn;
    const X=x*cos(turn)+y*sin(turn)-sign*92,Y=-x*sin(turn)+y*cos(turn);
    const reach=sqrt(max(0,(L+R-.8)**2-X*X-Y*Y));
    const ank=a.z-toe;
    if(!(fight?.leg?.chamber>0&&sign<0))hip=min(hip,ank+32+reach);
    targets.push({X,Y,ank,letter});
   }
   q.deslocar.Quadril[2]=hip-offset+rise;
   for(const {X,Y,ank,letter} of targets){
    const H=hip-32-ank, vertical=hypot(H,X), dist=hypot(vertical,Y);
    const bend=acos(max(-1,min(1,(dist*dist-L*L-R*R)/(2*L*R))));
    const hipFlex=atan2(Y,vertical)-atan2(R*sin(bend),L+R*cos(bend));
    abs('Coxa.'+letter,hipFlex/rad,-atan2(X,H)/rad,0);
    abs('Canela.'+letter,bend/rad,0,0);abs('Pé.'+letter,0,0,0);
   }
  }
  const m=hero.matrizes(0,false,id==='base'?{}:q);
  if(!manual&&id!=='base'){
   for(const side of ['D','E']){

    const k=ind('Pé.'+side),ax=foot[side].angle*rad,az=(yaw+(foot[side].yaw||0))*rad;
    const sx=sin(ax),cx=cos(ax),sz=sin(az),cz=cos(az);
    m.set([cz,sz,0,0,-sz*cx,cz*cx,sx,0,sz*sx,-cz*sx,cx,0],k);
   }
  }
  if(fight?.leg)chute(m,fight);
  if(liftKick){
   const {p,hit,sweep}=liftKick,K=kit(m),R=spin(yaw*rad);
   const place=plus(K.pos('Coxa.D'),apply(R,[-.06,-.205-.334*hit,sweep?-.205:.024+.185*hit]));
   const goal=blend(K.pos('Pé.D'),place,p);
   if(sweep)goal[2]=mix(goal[2],.147,hit);
   if(p>.001)ajustarPerna(m,'D',goal,apply(R,[-.41,-.68,.87]),girar(K.axes('Pé.D'),compose(R,rx(sweep?-.12:-.92*hit)),p));
  }
  let floor=Infinity;
  for(let j=0;j<hero.nHeroi;j++)floor=min(floor,low(m,hero.juntas[j].nome));
  // Durante o rolamento até os cantos do cabelo e das botas podem ser o suporte.
  if(manual){
   for(let i=0;i<geo.length;i+=20){
    if(geo[i+18]>=hero.nHeroi)continue;
    const k=geo[i+18]*16,p=i/2;
    floor=min(floor,m[k+14]+hero.escala/16*(raw[p]*m[k+2]+raw[p+1]*m[k+6]+raw[p+2]*m[k+10]));
   }
  }
  let corr=manual?-floor+extraHeight:max(0,-floor);
  for(let i=14;i<m.length;i+=16)m[i]+=corr;
  if(id==='stand'||id==='knockout')m[ind('Bobina')+15]=.015+.985*(id==='stand'?ramp(23,43):1-ramp(4,15));
  if(id==='wallStop'||id==='wallHit'){
   const back=id==='wallHit',{put,pos,axes,ik}=kit(m),s=hero.escala;
   put('Parede',back?[0,.50,.91]:[0,-.784,.91],spin(back?Math.PI:0));
   if(!back){
    const w=env(1,9,16,31),p=blend(pos('Punho.D'),[-.239,-.543,1.003],w);
    const wrist=ik('Braço.D','Antebraço.D','Punho.D',p,[-.6,.13,-1],180*s,170*s);
    const A=rx(-1.5);
    put('Punho.D',wrist,A);
    for(const name of ['Dedos.D','Polegar.D']){
     const j=joints[name];put(name,plus(wrist,apply(A,mul(sub(j.pivo,j.parent.pivo),s))),A);
    }
   }
  }
  if(id==='drop'){

   if(f>=19&&f<27){
    const p=kit(m).pos('Gancho 1');impact(m,[p[0],p[1],.029],f-19,1.78,rx(Math.PI/2));
   }
  }
  const contacts=['D','E'].map(s=>low(m,'Pé.'+s)<.007);
  return {m,dx:dx*hero.escala,dy:dy*hero.escala,contacts,scaleView,focusZ,floor:floor+corr};
 }
 // Nos trechos de apoio, deslocar a grade pelo inverso do pé de base.
 // A tabela permite inspeção em qualquer ordem, inclusive de trás para a frente.
 const pistas=new Map();
 function pista(clip){
   const out=[[0,0]];
   let old=amostrar(clip,0);
   for(let i=1;i<=clip.n;i++){
     const f=amostrar(clip,i);
     const apoios=[0,1].filter(k=>old.contacts[k]&&f.contacts[k]);
     const des=[f.dx-old.dx,f.dy-old.dy];
     if(apoios.length){
       let apoio=apoios[0];
       if(clip.id==='turn'&&i<20&&apoios.includes(1))apoio=1;
       if(clip.id==='start'&&apoios.includes(1))apoio=1;
       const k=ind(apoio?'Pé.E':'Pé.D')+12;
       for(let j=0;j<2;j++)des[j]=old.m[k+j]-f.m[k+j];
     }
     out.push(des.map((x,k)=>out[i-1][k]+x));old=f;
   }
   return out;
 }
 // Os recortes usam o mesmo relógio de 60 quadros da execução completa.
 const cortes={shatter:148,steal:148,eject:190,escape:190,airhook:32,hang:66,relock:16,chain:0,aim:0,fire:32,miss:32,lock:53,pull:65,wall:94,climb:112,mounted:148,mountCombo:148,shake:170,release:175};
 const plus=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]);
 const mul=(a,k)=>a.map(x=>x*k),len=a=>hypot(...a),unit=a=>mul(a,1/(len(a)||1));
 const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u];
 const blend=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k));
 const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],identity=[X,Y,Z];
 const spin=a=>[[cos(a),sin(a),0],[-sin(a),cos(a),0],Z];
 const rx=a=>[X,[0,cos(a),sin(a)],[0,-sin(a),cos(a)]];
 const ry=a=>[[cos(a),0,-sin(a)],Y,[sin(a),0,cos(a)]];
 const apply=(r,v)=>[0,1,2].map(i=>r[0][i]*v[0]+r[1][i]*v[1]+r[2][i]*v[2]);
 const compose=(a,b)=>b.map(v=>apply(a,v));
 function orient(z,ref=X){
  z=unit(z);let y=unit(cross(z,ref));
  if(len(y)<.5)y=unit(cross(z,Y));
  return [cross(y,z),y,z];
 }
 function kit(m){
  const vec=k=>[m[k],m[k+1],m[k+2]],pos=n=>vec(ind(n)+12),axes=n=>[0,4,8].map(k=>vec(ind(n)+k));
  const put=(n,p,R=identity)=>{
   const i=ind(n);
   R.forEach((v,j)=>m.set(v,i+4*j));m.set(p,i+12);m[i+15]=1;
  };
  // Cinemática inversa de dois segmentos, com um plano de flexão por membro.
  function ik(a,b,c,target,pole,l1,l2,leg=false){
   const p=pos(a),v=sub(target,p),e=unit(v),d=max(.04,min(len(v),l1+l2-.00001));
   const u=(l1*l1-l2*l2+d*d)/(2*d),side=unit(cross(cross(e,pole),e));
   const elbow=plus(plus(p,mul(e,u)),mul(side,sqrt(max(0,l1*l1-u*u))));
   const tip=plus(p,mul(e,d)),axis=mul(unit(cross(e,side)),leg?-1:1);
   put(a,p,orient(sub(p,elbow),axis));put(b,elbow,orient(sub(elbow,tip),axis));put(c,tip,axes(b));
   return tip;
  }
  return {put,axes,pos,vec,ik};
 }
 const strikes={
  jab:[5,7,'Dedos.D'],metal:[8,11,'Gancho 1'],kick:[10,14,'Pé.D'],smash:[16,20,'Gancho 1'],
  upper:[10,12,'Dedos.D'],knee:[10,13,'Canela.D'],jumpkick:[19,22,'Pé.D'],counter:[16,19,'Dedos.D']
 };
 const origens=new Map();
 const arsenal={jumpShot:[0,[26],8],evadeShot:[0,[16],8],movingShot:[0,[21,37,53],8],sunBlast:[0,[41],8],solarCycle:[0,[24,36,104],8],solarDraw:[0,[],8],solarAim:[0,[],8],solarLow:[0,[29],8],solarStep:[0,[23],8],solarLoad:[0,[],8],solarStore:[0,[],8],pistol:[0,[15],8],double:[0,[13,27],8],burst:[1,[18,27,36],6],bolt:[2,[29],14],plasma:[3,[37],13]};
 function golpe(clip,f){
  const seg=clip.id==='combo'?(f<18?['jab',0]:f<42?['metal',18]:f<72?['kick',42]:['smash',72]):[clip.id,0];
  const [move,offset]=seg,p=f-offset,end=clips.find(x=>x.id===move).n-1;
  const r=(a,b)=>S((p-a)/(b-a));
  if(arsenal[move]){
   const [kind,shots,travel]=arsenal[move],last=shots.at(-1);
   if(kind===0){
    const loop=move==='solarCycle',hold=move==='solarAim',load=move==='solarLoad';
    const h=load?p:loop?p-49:-100,step=move==='solarStep'||move==='evadeShot';
    const aim=load||hold?1:move==='solarDraw'?r(0,20):move==='solarStore'?1-r(0,20):
      r(0,loop?19:min(15,shots[0]-3))*(1-r(loop?117:move==='solarStep'?47:last+11,end));
    const kickback=shots.reduce((v,t)=>v+r(t,t+2)*(1-r(t+2,t+9)),0);
    const follow=shots.reduce((v,t)=>v+r(t+1,t+4)*(1-r(t+4,t+10)),0);
    return {move,p,end,kind,shots,travel,aim,kickback,follow,prep:0,drive:0,after:0,
     h,reload:S(h/11)*(1-S((h-34)/15)),down:move==='solarLow'?r(2,21)*(1-r(42,61)):0,
     breath:hold?sin(tau*p/clip.n):0,step,shift:step?r(4,45):0};
   }
   const aim=r(1,shots[0]-3)*(1-r(last+travel+3,end));
   const kickback=shots.reduce((v,t)=>v+r(t,t+2)*(1-r(t+2,t+(kind===3?14:8))),0);
   return {move,p,end,kind,shots,travel,aim,kickback,prep:0,drive:0,after:0};
  }
  const [start,stop,limb]=strikes[move];
  const prep=r(move==='counter'?8:0,start*.65+(move==='counter'?1:0))*(1-r(start*.55,start));
  const drive=r(start-(move==='smash'?5:move==='jumpkick'?6:4),start)*(1-r(stop,end-2));
  return {move,p,end,start,stop,limb,prep,drive,after:r(stop,stop+4)*(1-r(stop+4,end))};
 }
 function tracao(clip,f,opt){
  const id=clip.id,boss=clip.grupo==='Gigante e posse',steal=id==='steal',hang=id==='hang',rel=id==='relock',sky=rel||id==='airhook';
  const F=cortes[id]+(id==='mountCombo'?21*f/69:steal?.055*f:hang?0:rel&&f>49?49+1.85*(f-49):f),erro=id==='miss',T=erro?min(F,51):F;
  const r=(a,b,t=T)=>S((t-a)/(b-a)),bell=(a,b,t=T)=>sin(Math.PI*clamp((t-a)/(b-a)))**2;
  const win=(a,b,c,d,t=T)=>r(a,b,t)*(1-r(c,d,t));
  const al=win(0,29,75,94,F)*(erro?1-r(77,95,F):1),recoil=bell(39,46);
  const fly=r(69,94),wall=r(78,94),beat=bell(94,108),up=.32*r(112,148);
  const multi=id==='mountCombo',local=steal?-99:multi?f:T-148;
  const num=multi?(f<18?0:f<40?1:2):0,center=[8,28,53][num],punch=local-center;
  const hit=win(-4,0,2,7,punch),wind=win(num===2?-13:-8,-4,-4,0,punch);
  const snap=bell(1,9,punch),load=win(-7,-3,-3,0,punch);
  const brace=win(-8,-3,4,9,punch);
  const warning=win(175,198,204,227);
  const release=id==='shake'?500:202+(opt.timing||0),released=T>=release;
  const dt=max(0,T-release),free=r(0,10,dt),land=r(233,254),damp=bell(254,268),stuck=wall*(1-free);
  // Todos os apoios são pontos locais no mesmo referencial móvel.
  function plate(t){
   const sh=win(177,197,197,203,t)*-.115+win(197,206,206,222,t)*.18-.05*bell(217,231,t);
   const move=opt.surface==='turn'?sin(t*.047):0;
   const p=[.21*move+sh,-2.35+.09*bell(194,210,t),2.05+(opt.surface==='down'?.46-.82*r(21,224,t):0)+.14*bell(194,210,t)-.08*bell(207,222,t)];
   if(id==="escape")p[2]-=.73;
   const A=spin(.38*move+sh*.93);return {p,A,world:v=>plus(p,apply(A,v))};
  }
  const pl=plate(T),hold=released?plate(release):pl,W=hold.world;
  const take=steal?r(10,21,f):0,tug=steal?win(21,33,39,50,f):0;
  const fixed=blend(W([.30,.224,.50+.32*r(130,139)]),W([-.122,.184,.317]),take);
  const force=opt.timing===-9?.48:opt.timing===10?.26:1;
  const air=clamp(dt/(254-release)),origin=W([0,.44,.03]);
  const end=[origin[0]+.26+.76*force,origin[1]+.85+1.07*force,.64];
  const airHip=blend(origin,end,air);
  airHip[2]+=4*air*(1-air)*(.71+.53*force)-.135*damp;
  const loading=win(56,65,65,75);
  const base=W([.035*sin(r(112,148)*tau)-.035*warning,.46-.035*bell(112,132)-.055*beat+.105*brace+.028*wind-.024*hit+.024*snap-.028*warning,
                -.29+up-.09*beat-.065*warning+.024*hit+.032*wind-.016*snap]);
  const hip=blend([-.026+.045*al,.04*al+.06*recoil,.625-.04*al-.03*recoil-.06*loading],base,fly);
  hip[2]+=.16*bell(70,94);
  if(steal)hip.splice(0,3,...plus(hip,apply(hold.A,[.038*tug,.13*tug,-.056*tug])));
  const swing=hang?sin(tau*f/clip.n):0;
  if(hang)hip.splice(0,3,...W([.85*swing,.875,-1.11+.31*swing*swing]));
  if(sky)hip[2]+=(.49+.56*bell(16,65))*(1-fly);
  if(released)hip.splice(0,3,...blend(base,airHip,free));
  const tilt=5-13*tug-15*al-5*loading-12*bell(69,94)+5*beat-9*brace-4*wind-3*snap+3*warning*stuck-13*bell(0,32,dt)+15*damp;
  const turn=-12+18*swing-6*al+13*r(67,94)-24*wind+10*hit-7*snap+10*warning*stuck-21*bell(4,43,dt);
  const rot=hold.A,angle=Math.atan2(rot[0][1],rot[0][0])*stuck;
  const q={'Quadril':[0,0,turn*.36+angle/rad],'Coluna':[tilt*.4,0,turn*.28],
   'Tórax':[tilt*.6,-3*al,turn*.36],'Cabeça':[-tilt*.68-18*r(0,10)*(erro?1-r(69,95,F):1-free)+5*warning*stuck,2,-turn*.76],
   'Cabelo':[3*recoil-8*beat+8*damp,0,0],'Bolsa':[13*sin(F*.18),0,5],
   'Ponta do cachecol 1':[8*sin(F*.2),17*cos(F*.15),22+45*bell(64,99)+35*bell(0,46,dt)],
   'Ponta do cachecol 2':[12*sin(F*.2-1),13*cos(F*.16),15+52*bell(65,101)+44*bell(2,48,dt)],
   deslocar:{'Ombro.D':[0,-22*bell(112,132)+40*wind-9*hit,78*bell(112,132)+22*hit+32*load],'Ombro.E':[0,-45*al+28*recoil-56*bell(65,79),24*al+32*bell(65,84)]},tamanho:{Boca:[.72,1,.38]}};
  for(const [s,j] of [['D',-1],['E',1]]){
   q['Sobrancelha.'+s]=[0,-7*j,0];q.tamanho['Olho.'+s]=[1,1,.84-.65*(beat+damp+bell(200,206))];
   q['Dedos.'+s]=[-(s==='D'?30*al+32*bell(112,121)+24*free*(1-land):4),0,0];
  }
  const m=hero.matrizes(0,false,q),s=hero.escala;
  const {put,axes,pos,vec,ik}=kit(m);
  const shift=sub(hip,pos('Quadril'));
  for(let i=0;i<hero.nHeroi;i++)m.set(plus(vec(i*16+12),shift),i*16+12);
  const footHold=[];
  for(const [side,j] of [['D',-1],['E',1]]){
   const leg=side==='D',k=leg?r(139,148):r(121,130),lift=leg?bell(139,148):bell(121,130);
   let target=blend([j*.192,leg?.15:-.19,114*s],plus(hip,[j*.205,-.09,-.402]),r(71,79));
   if(sky||hang)target=blend(plus(hip,[j*.186+.22*swing,j*.15,-.31-.081*j-.05*swing*j]),target,wall);
   const mount=W([j*.241,.166+.128*lift,(leg?-.53:-.62)+.32*k+.068*lift]);
   target=blend(target,mount,wall);
   if(released){
    const flight=plus(hip,[j*.225,j*.19,-.29-.105*j*bell(5,37,dt)]);
    target=blend(target,flight,free);target=blend(target,[end[0]+j*.214,end[1]-j*.129,114*s],land);
   }
   const pole=blend([j*.33,-1,.12],apply(rot,[j*.83,-.62,.77]),stuck);
   const tip=ik('Coxa.'+side,'Canela.'+side,'Pé.'+side,target,pole,235*s,257*s,true);
   put('Pé.'+side,tip,compose(spin(angle-j*.13*(1-stuck)),rx(-Math.PI*.5*stuck+.42*bell(72,93)+.5*free*(1-land))));
   footHold.push(stuck>.99&&lift<.05&&len(sub(tip,mount))<.008);
  }
  const freeD=plus(hip,[-.21,-.28,.26]);
  let R=blend(freeD,plus(pos('Braço.D'),[-.13,.06,-.354]),al);
  R=blend(R,plus(pos('Braço.D'),[-.19,.21,-.21]),bell(65,95));
  let grasp=W([-.263,.19+.13*bell(112,121)+.44*wind+.18*snap,.18+.32*r(112,121)+.05*bell(112,121)+[-.20,-.09,.18][num]*wind-.048*snap]);
  grasp=plus(grasp,apply(rot,[[-.12,-.25,-.07][num]*wind,0,0]));
  grasp=blend(grasp,W([-.122,.289-.027*r(-.2,2,punch),.291]),hit);
  grasp=blend(grasp,W([-.208,.195,.553]),warning);
  R=blend(R,grasp,r(80,96));
  if(released)R=blend(R,blend(plus(pos('Braço.D'),[-.31,.015,.15-.32*air]),freeD,land),free);
  const right=ik('Braço.D','Antebraço.D','Punho.D',R,apply(spin(angle),[-.55-.7*wind,.23,-1+.81*wind]),180*s,170*s);
  put('Punho.D',right,compose(spin(angle),rx(-1.39-.95*(1-al)*(1-stuck)+.98*al+.53*bell(62,90)-.18*hit-.46*wind)));
  const sh=pos('Braço.E'),dir=unit(sub(fixed,sh)),reach=.402-.043*recoil-.052*loading-.068*bell(31,39);
  let E=blend(plus(hip,[.203,-.337,.269]),plus(sh,mul(dir,reach)),al);
  if(!erro)E=blend(E,plus(sh,mul(dir,.402)),r(68,80));
  const carry=bell(130,139);
  E=blend(E,W([.284,.278+.051*carry,.323+.32*r(130,139)+.029*carry-.09*beat-.08*warning]),r(82,94));
  if(released)E=blend(E,blend(plus(sh,[.19,-.22,.21-.426*air]),plus(hip,[.205,-.36,.25]),land),free);
  if(steal)E=blend(E,plus(sh,mul(dir,.398-.15*tug)),take);
  const wrist=ik('Braço.E','Antebraço.E','Punho.E',E,apply(spin(angle),[.62,.4,-1]),180*s,170*s);
  const elbow=pos('Antebraço.E'),fore=orient(sub(elbow,wrist),apply(spin(angle),X));
  put('Antebraço.E',elbow,fore);put('Punho.E',wrist,fore);
  const sleeve=compose(fore,spin(1.06+.32*stuck));
  const cuff=plus(elbow,apply(fore,[0,0,-62*s]));
  put('Manopla • carretel',cuff,sleeve);
  const socket=plus(cuff,apply(sleeve,[0,-144*s,-138*s]));
  put('Bobina',plus(cuff,apply(sleeve,[0,-148*s,-14*s])),compose(sleeve,rx(.78*(F-39)*win(35,39,92,99,F))));
  for(const side of ['D','E'])for(const key of ['Dedos.','Polegar.']){
   const name=key+side,j=joints[name],hand='Punho.'+side,A=axes(hand);
   put(name,plus(pos(hand),apply(A,mul(sub(j.pivo,j.parent.pivo),s))),compose(A,rx((q[name]?.[0]||0)*rad)));
  }
  put('Placa móvel',pl.p,pl.A);
  for(let i=0;i<2;i++)put('Encaixe '+i,pl.world([.30,0,.50+.32*i]),pl.A);
  put('Núcleo de treino',pl.world([-.122,-.027*hit*r(-.2,2,punch),.317]),pl.A);
  const out=clamp((F-39)/14),back=erro?r(58,75,F):r(0,14,dt);
  const flight=steal?(1-.67*bell(10,21,f))*(1-r(42,49,f)):rel&&f<=10?1-r(0,10,f):out*(1-back);
  const destination=rel&&f<=10?W([-.58,.16,.82]):erro?plus(fixed,[.72,.13,-.28-.25*r(53,68,F)]):plus(fixed,apply(rot,[0,.27*carry,0]));
  const head=blend(socket,destination,flight);
  head[2]+=.07*sin(Math.PI*out)-.155*sin(Math.PI*back);
  const claw=compose(rot,rx(-Math.PI/2));
  const clawR=orient(blend(sleeve[2],claw[2],flight),blend(sleeve[0],claw[0],flight));
  const open=erro?win(36,39,68,75,F):win(36,39,53,57)+win(129,132,138,141)+win(-1,2,10,14,T-release);
  for(const j of [-1,1])put('Gancho '+j,plus(head,mul(clawR[0],j*50*s)),compose(clawR,ry(-j*.38*open)));
  const locked=(!steal||f<10||f>=21&&f<42)&&!erro&&T>=56&&!released&&!(T>129&&T<141);
  const sag=.14*(1-r(55,65))+.06*carry+.1*back;
  if(flight>.0001){
   put('Ponte da pinça',head,clawR);
   let start=socket;
   for(let j=0;j<10;j++){
    const x=(j+1)/10,p=blend(socket,head,x);
    p[2]-=4*x*(1-x)*sag*flight;
    const v=sub(p,start),A=orient(v);A[2]=mul(A[2],len(v)/(1000*s));
    put('Cabo '+j,blend(start,p,.5),A);start=p;
   }
  }
  m[ind('Bobina')+15]=1+win(36,39,44,50,F)*2+(locked?1+.85*cos(.49*T):0)+hit*2;
  m[ind('Encaixe '+(T<135?0:1))+15]=locked?2.6:1;
  m[ind('Núcleo de treino')+15]=1+hit*5;
  let floor=Infinity;
  for(let j=0;j<hero.nHeroi;j++)floor=min(floor,low(m,hero.juntas[j].nome));
  if(floor<0){
   for(let i=0;i<hero.nHeroi;i++)m[16*i+14]-=floor;
   floor=0;
  }
  if(punch>=0&&punch<8)impact(m,W([-.122,.134,.317]),punch,num===2?1.45:1,rot);
  const contacts=['D','E'].map((k,i)=>footHold[i]||low(m,'Pé.'+k)<.007);
  if(boss){
   const u=(a,b)=>r(a,b,f),fracture=id==='shatter',lost=id==='eject'||id==='escape';
   const eyes=steal?u(42,49):lost?1-u(5,12):0,split=lost?u(2,16):1-u(22,33);
   const pulse=steal?bell(0,18,f)+bell(31,47,f):0;
   const nod=steal?u(39,53):lost?1-u(1,16):0;
   const mask=pl.world([-.19,-.194,1.55+.077*nod]);
   const M=compose(pl.A,compose(spin(.16-.42*nod),rx(-.21+.31*nod)));
   const point=v=>plus(mask,apply(M,v));
   put('Sentinela',mask,M);
   if(eyes>.001){
    put('Olhos do gigante',point([0,0,-.055]),[M[0],M[1],mul(M[2],eyes)]);
    m[ind('Olhos do gigante')+15]=1+4*eyes;
   }
   for(let j of [-1,1]){
    put('Ombreira '+j,pl.world([j*1.03,-.275,.626+.159*nod*j]),compose(pl.A,ry(.23*j-.32*nod)));
    if(!fracture&&(!lost||f<22)){
     const c=lost?1-u(14,22):1;
     put('Coroa '+j,point([j*(.006+.183*split),.301,.643+.069*split]),compose(M,ry(-j*split*.49)).map(v=>mul(v,c)));
     m[ind('Coroa '+j)+15]=1+3*pulse;
    }
   }
   if(steal){
    const chest=axes('Tórax');
    put('Insígnia ativa',plus(pos('Tórax'),apply(chest,[0,-.153,.153])),chest);
    m[ind('Insígnia ativa')+15]=1+pulse*4;m[ind('Bobina')+15]=1+4*pulse;
    if(f>=34&&f<42){
     const p=blend(socket,head,(f-34)/8);
     put('Pulso de posse',p,orient(sub(head,socket)).map(v=>mul(v,1.6)));
     for(let j=0;j<10;j++)m[ind('Cabo '+j)+15]=1+4*u(34+j*.7,35+j*.7);
    }
    m[ind('Núcleo de treino')+15]=1+4*u(31,42);
    if(f>=42)footHold.fill(false);
    if(f>=42)contacts.fill(false);
    if(f>=42)impact(m,pl.world([-.122,.197,.317]),f-42,1.27,pl.A);
   }
   if(fracture){
    for(let i=0;i<6;i++){
     const th=i*tau/6+.32,x=(clamp((f-8)/28)),dist=.192+(.68+.15*cos(6.1*i))*x;
     const p=pl.world([-.122+dist*cos(th),.057+.79*x,.317+dist*sin(th)+.22*x-1.1*x*x]);
     if(f<36)put('Escudo '+i,p,compose(pl.A,compose(ry(-th+1.57+x*4),rx(x*6))).map(v=>mul(v,1-u(29,36))));
    }
    if(f>=8)impact(m,pl.world([-.122,.169,.317]),f-8,1.42,pl.A);
   }
   if(lost&&f>=5&&f<13)impact(m,point([0,.31,.611]),f-5,1.1,M);
   if(id==='escape'&&f>=64){
    const rd=amostrar(clips.find(c=>c.id==='roll'),f-64),v=u(64,69);
    const delta=plus(end,[rd.dy*.74,-rd.dy*.46,-end[2]]);
    // Aterrar já alinhado com o sentido da cambalhota.
    const A=spin(.98*v);
    for(let i=0;i<hero.nHeroi;i++){
     const k=i*16;
     for(const off of [0,4,8,12]){
      let pt=apply(A,Array.from(rd.m.slice(k+off,k+off+3)));
      if(off===12)pt=plus(pt,delta);
      m.set(blend(vec(k+off),pt,v),k+off);
     }
    }
    hip.splice(0,3,...pos('Quadril'));contacts.splice(0,2,...rd.contacts);floor=rd.floor;
   }
   const view=steal?u(30,49):lost?1-u(0,24):.05;
   const center=blend(plus(hip,[0,-.12,id==='escape'&&f>64?.22:.26]),point([0,.142,.072]),view);
   const scale=steal?.72+.24*view:fracture?.79:.68+.11*view-.20*bell(7,64,f);
   const state=steal?(f>=42?'Em posse':f>=34?'Transferência':f>=21?'Puxão':'Conexão'):fracture?(f>=8?'Placa rompida':'Acoplado'):f<12?'Ruptura':f<64?'Ejeção':'Rolamento';
   return {m,dx:0,dy:0,contacts,hip,camera:center,angle:steal?2.1+.92*view:2.42+.52*view,scaleView:scale,focusZ:center[2],floor,plate:pl,status:state,locked,head,anchor:fixed,flight,footHold};
  }
  if(sky||hang){
   const camera=blend(hip,fixed,hang?.39:.45);camera[2]+=.04;
   return {m,dx:0,dy:0,contacts,scaleView:hang?.65:.55+.19*wall,focusZ:camera[2],camera,floor,status:hang?'Pendurado':locked?'Presa':rel&&f<10?'Recolhendo':'No ar',locked,flight,head,socket,footHold,hip,plate:pl,anchor:fixed,angle:hang?2.94:2.01};
  }
  const camera=blend([.065,-1.11,1.57],plus(hip,[0,-.125,.165]),r(69,104));
  const scale=mix(.475,.90,r(69,104))-.29*bell(0,59,dt);
  if(id==='mounted'||multi){camera[2]+=.10;camera[1]-=.08;}
  const status=erro&&F>=53&&F<58?'Falhou':back>0&&back<1?'Recolhendo':locked?'Presa':carry>0?'Mudando apoio':flight>.001?'Livre':open>0?'Aberta':'No punho';
  return {m,dx:0,dy:0,contacts,scaleView:scale*((id==="mounted"||multi)?1.19:1),focusZ:camera[2],camera,floor,status,locked,flight,head,socket,footHold,hip,hit,warning,plate:pl,anchor:fixed};
 }
 function chute(m,op){
  const {put,pos,axes,ik}=kit(m),s=hero.escala;
  const {chamber:c,knee,lift,spin:angle}=op.leg,d=op.drive;
  const yaw=spin(angle*rad);
  if(c>0){
   const hip=pos('Coxa.D');
   const goal=knee?[-.06,-.14,.017]:[-.10,-.17-.30*d,.01+.31*d];
   const reach=plus(hip,apply(yaw,goal));
   const toe=blend([-.174*1.159,.145*1.159,.132+lift*.54],reach,c);
   toe[2]+=.12*sin(c*Math.PI);
   const tip=ik('Coxa.D','Canela.D','Pé.D',toe,apply(yaw,[-.24,-.94,.96]),235*s,257*s,true);
   put('Pé.D',tip,compose(spin((-28*(1-c)+angle)*rad),rx((knee?.37:-.87*d)*c)));
   const j=joints['Bolso.D'],A=axes('Coxa.D');
   put(j.nome,plus(hip,apply(A,mul(sub(j.pivo,j.parent.pivo),s))),compose(A,spin(-28*rad)));
  }
 }
 function impact(m,at,age,size,A=identity){
  if(age<0||age>=8)return;
  const {put}=kit(m),x=age/8;
  const ring=compose(A,ry(x*.8));
  put('Onda',at,ring.map(v=>mul(v,(.52+1.47*sqrt(x))*size*(1-.86*S((x-.58)/.42)))));
  for(let i=0;i<10;i++){
   const a=tau*i/10+.26*sin(7*i),v=apply(A,[cos(a),.18+.2*cos(i*5),sin(a)]);
   const p=plus(at,mul(v,(.066+(.36+.13*sin(3*i))*x)*size));p[2]-=.084*x*x;
   put('Faísca '+i,p,orient(v).map(w=>mul(w,(1-x)*size*1.65)));
  }
 }
 // Posição extrema no eixo do ataque calculada com os vértices da pose de contato.
 const impacts=new Map();
 function contact(move){
  if(impacts.has(move))return impacts.get(move);
  const clip=clips.find(c=>c.id===move),[t,,limb]=strikes[move];
  const d=amostrar(clip,t,golpe(clip,t)),K=kit(d.m);
  const names=limb==='Gancho 1'?[limb,'Gancho -1','Dedos.E']:limb==='Canela.D'?[limb,'Coxa.D']:[limb];
  let points=[];
  for(const name of names){
   const A=K.axes(name),p=K.pos(name);
   for(const v of extremos[ind(name)/16])points.push(plus(p,apply(A,v)));
  }
  const near=min(...points.map(p=>p[1]));
  points=points.filter(p=>p[1]<near+.04);
  const center=mul(points.reduce(plus,[0,0,0]),1/points.length);
  center[1]=near;impacts.set(move,center);return center;
 }
 function combate(clip,f,d,o,opt){
  const {m}=d,{put,pos,axes,ik}=kit(m),s=hero.escala;
  const {move,p,kind,shots,travel,aim,kickback:k}=o;
  const r=(a,b)=>S((p-a)/(b-a)),miss=opt.target==='miss',visible=opt.target!=='none';
  let target,age,size=1,bullet=null;
  if(kind===undefined){
   target=contact(move).slice();age=p-o.start;
   size=move==='smash'?1.55:move==='metal'||move==='kick'?1.25:.89;
   d.center=[0,-.325,d.focusZ];d.angle=move==='metal'||move==='smash'?1.1:-1.08;
   d.scaleView*=.924;
   if(clip.id==='combo'){
    d.angle=1.13;
    const seq=['jab','metal','kick','smash'],i=seq.indexOf(move);
    if(i&&o.p<4)target=blend(contact(seq[i-1]),target,r(0,4));
   }
  }else{
   const recoil=[.206,.108,.135,.33][kind]*k,armed=kind!==0;
   const launch=[261,619,480,591][kind]*s;
   const rest=armed?[-.134,-.391,.866]:[-.106,-.571,.994-.172*o.down-.005*o.breath];
   let grip=plus(blend(armed?[-.146,-.331,.776]:[-.368,-.246,.704],rest,aim),[0,.032*k,.016*k]);
   let rot=compose(spin(-.17*(1-aim)),rx(.41*(1-aim)-recoil));
   const support=[.113,.016,-.064];
   if(!armed){
    const {reload:l,follow}=o;
    const raise=sin(Math.PI*aim);
    rot=compose(spin(-.23*(1-aim)+.30*l),compose(rx(1.06*(1-aim)-recoil-.18*l),ry(.18*l)));
    grip=blend([-.365,-.194,.695],rest,aim);
    grip=plus(grip,[-.059*raise+.004*l,.072*l+.033*k+.012*follow,.093*raise-.075*l+.016*k]);
    // Manter os punhos em contato durante o recuo.
    for(let j=0;j<4;j++)for(let [side,v] of [['D',[0,.072,0]],['E',support]]){
     if(side==='E'&&aim<.96)continue;
     const vec=sub(plus(grip,apply(rot,v)),pos('Braço.'+side));
     grip=sub(grip,mul(unit(vec),max(0,len(vec)-348*s)));
    }
   }
   if(move==='jumpShot'||move==='evadeShot'||move==='sunBlast'){
    const jump=move==='jumpShot';
    if(jump)grip[2]+=.52*4*clamp((p-10)/35)*(1-clamp((p-10)/35));
    if(move==='evadeShot'){grip[2]-=.113*r(1,12)*(1-r(18,39));grip[0]+=.09*r(1,12)*(1-r(18,39))}
    for(let i=0;i<6;i++)for(let [side,v] of [['D',[0,.072,0]],['E',support]]){
     if(side==='E'&&aim<.96)continue;
     const vec=sub(plus(grip,apply(rot,v)),pos('Braço.'+side));
     grip=sub(grip,mul(unit(vec),max(0,len(vec)-348*s)));
    }
   }
   const onGun=v=>plus(grip,apply(rot,v));
   const ray=onGun([0,-launch,.11*1000*s]);
   let start=plus(rest,[0,-launch,110*s]);
   if(!armed){
    const {h,reload:l}=o;
    const eject=S((h-10)/10)*(1-S((h-25)/7)),spark=S((h-19)/6);
    const cell=[.046*eject,.019+.026*eject,-.119-.118*eject];
    put('Célula solar',onGun(cell),rot);
    m[ind('Célula solar')+15]=1+eject*(.4+3*spark);
    put('Ferrolho solar',onGun([0,.063*k+.036*l,0]),rot);
    const used=h>=31?shots.filter(x=>x>80&&p>x).length:shots.filter(x=>p>x).length;
    const count=h>=9&&h<31?0:move==='solarLoad'&&h<9?1:3-used;
    for(let i=0;i<count;i++)put('Indicador '+i,grip,rot);
    if(shots.length){
     const at=shots.filter(t=>t<=p).at(-1)??shots[0];
     // Amostrar a boca no quadro de saída, inclusive em passos laterais.
     if(p===at)start=ray;
     else {
      const key=move+':'+at;
      if(!origens.has(key))origens.set(key,bruta(clip,at,{}).muzzle);
      start=origens.get(key);
     }
    }
   }
   target=[start[0],-2.56,start[2]];
   if(kind===1)put('Carregador móvel',onGun([0,-135*s,-2*s]),compose(rot,rx(-.26)));
   if(move==='sunBlast'){
    const glow=r(11,39)*(1-r(41,45));
    if(glow>0)put('Carga de sol',ray,compose(rot,ry(.22*p)).map(v=>mul(v,glow*1.48)));
   }
   const charge=kind===3?r(12,34)*(1-r(37,40)):0;
   put('Arma '+kind,grip,rot);m[ind('Arma '+kind)+15]=1+charge*4+2*k;
   const right=ik('Braço.D','Antebraço.D','Punho.D',onGun([0,.072,0]),[-.47,.12,-1],180*s,170*s);
   put('Punho.D',right,compose(rot,rx(-Math.PI/2)));
   {
    const {h}=o;
    const targetE=armed?onGun([.146,-.094,-.045]):blend([.255,-.31,.876],
     blend(onGun(support),plus(pos('Célula solar'),[.10,.013,-.037]),S((h-3)/7)*(1-S((h-32)/8))),S((aim-.32)/.65));
    const w=ik('Braço.E','Antebraço.E','Punho.E',targetE,[.65,.08,-1],180*s,170*s);
    const elbow=pos('Antebraço.E'),A=orient(sub(elbow,w)),B=compose(A,spin(1.46));
    put('Antebraço.E',elbow,A);
    put('Punho.E',w,armed?compose(rot,compose(spin(-1.21),rx(-Math.PI/2))):
     compose(spin(-1.15-.37*o.reload),rx(-1.44)));
    const base=plus(elbow,apply(A,[0,0,-62*s]));
    put('Manopla • carretel',base,B);
    put('Bobina',plus(base,apply(B,[0,-148*s,-14*s])),B);
    for(let j of [-1,1])put('Gancho '+j,plus(base,apply(B,[j*50*s,-144*s,-138*s])),B);
   }
   for(const side of ['D','E'])for(const name of ['Dedos.'+side,'Polegar.'+side]){
    const hand='Punho.'+side,j=joints[name];
    put(name,plus(pos(hand),apply(axes(hand),mul(sub(j.pivo,j.parent.pivo),s))),axes(hand));
   }
   const last=shots.filter(t=>p>=t).at(-1),dt=last===undefined?-100:p-last;
   age=p-(shots.filter(t=>p>=t+travel).at(-1)??999)-travel;
   if(0<=dt&&dt<2.7&&kind!==2){
    put('Clarão',ray,rot.map(v=>mul(v,(1-dt/2.7)*(kind===3?1.85:1.18))));
   }
   if(kind===2){
    const tension=r(10,26)*(1-r(28,30));
    const cord=onGun([0,-.41+.332*tension,110*s]);
    for(let i=0;i<2;i++){
     const anchor=onGun([(i*2-1)*372*s,-101*s,110*s]);
     const v=sub(cord,anchor),A=orient(v);A[2]=mul(A[2],len(v)/(1000*s));
     put('Corda '+i,blend(anchor,cord,.5),A);
    }
    if(dt<0)put('Tiro 2',onGun([0,-.37+.13*tension,110*s]),rot);
   }
   if(charge>0)put('Tiro 3',ray,rot.map(v=>mul(v,charge*.74)));
   if(dt>=0&&dt<travel+(miss?5:0)){
    const t=dt/travel;
    bullet=blend(start,target,t);
    if(kind===2)bullet[2]+=.48*t*(1-t);
    put('Tiro '+kind,bullet,rx(kind===2?-.26*(1-2*t):0).map(v=>mul(v,move==='sunBlast'?2.35:1)));
   }
   size=move==='sunBlast'?1.91:[.91,.73,1.05,1.66][kind];
   if(!armed&&(!shots.length||!visible)){
    d.center=[-.025,-.212,.924];d.angle=-1.19+.16*o.reload;
    d.scaleView=1.01;d.muzzle=ray;d.projectile=bullet;d.close=1;
    d.label=o.reload>.3?'Recarga':k>.1?'Recuo':aim>.96?'Em mira':aim>.3?'Empunhando':'Baixa';
    return d;
   }else{
   d.center=[-.08,-1.285,.95];d.angle=-1.08;
   d.scaleView=.578;d.muzzle=ray;d.projectile=bullet;
   }
  }
  const pulse=age>=0&&age<9&&!miss?sin(Math.PI*age/9):0;
  if(miss){target[0]+=.46;target[2]+=.36;target[1]-=.21;}
  if(visible){
   put('Alvo',plus(target,[0,-.031-.129*pulse*size,.045*pulse]),rx(-.31*pulse));
   m[ind('Alvo')+15]=1+5*pulse;
   if(!miss)impact(m,target,age,size);
  }
  d.target=target;d.contact=age>=0&&age<3&&!miss&&visible;
  d.label=o.reload>.3?'Recarga':!visible?'Livre':d.contact?'Acerto':miss&&age>=0?'Erro':bullet?'Em voo':age>=3?(o.aim>.96?'Em mira':'Retorno'):'Preparação';
  return d;
 }
 function bruta(clip,f,opt={}){
  const id=clip.id;
  if(clip.grupo==='Transições fluidas'){
   const d=montarTroca(id,f,opt);
   if(!d.label)d.label=clip.marcos.filter(x=>x[0]<=f).at(-1)[1];
   return d;
  }
  if(clip.grupo==='Duelo com o gigante')return gigante(clip,f,opt);
  if(clip.grupo==='Arsenal em movimento'&&!(id in arsenal))return armas(clip,f,opt);
  if(avancados[id]||['Parkour','Corpo e personalidade'].includes(clip.grupo))return corpo(clip,f,opt);
  if(clip.id==='combo'||clip.id in strikes||clip.id in arsenal){
   const op=golpe(clip,f),d=amostrar(clip,f,op);
   combate(clip,f,d,op,opt);
   if(id==='movingShot'){sobrepor(d,'run',f);corrigirTiro(d,f,op.shots,op.travel,clip,opt)}
   if(id==='jumpShot'){d.focusZ=1.14;d.center[2]=1.14;d.scaleView=min(.72,d.scaleView)}
   return d;
  }
  if(clip.id in cortes)return tracao(clip,f,opt);
  const m=amostrar(clip,f,null,opt);
  if(clip.id==='wallStop'||clip.id==='wallHit'||clip.id==='drop'){
   m.angle=clip.id==='wallStop'?-1.49:clip.id==='wallHit'?-1.11:1.21;
   m.center=[0,clip.id==='wallStop'?-.18:0,m.focusZ];m.label=clip.nome;
  }
  if(clip.grupo==='Expressões'){
   const p=kit(m.m).pos('Cabeça');m.center=plus(p,[0,0,.207]);m.angle=.26;m.scaleView=2.03;m.label='Rosto';
  }
  if(['start','turn','roll','dB','dF','dL','dR'].includes(clip.id)){
    if(!pistas.has(clip.id))pistas.set(clip.id,pista(clip));
    const tr=pistas.get(clip.id),k=min(clip.n-1,Math.floor(f));
    m.dx=mix(tr[k][0],tr[k+1][0],f-k);
    m.dy=mix(tr[k][1],tr[k+1][1],f-k);
  }
  return m;
 }
 // V6 • interpolação no arco mais curto, com comprimentos preservados no espaço do pai.
 const lista=Object.fromEntries(clips.map(c=>[c.id,c]));
 const avancados={power:[28,'Dedos.D'],elbow:[12,'Antebraço.D'],headbutt:[13,'Cabeça'],
   sweep:[19,'Pé.D'],airSpin:[26,'Pé.D'],runPunch:[19,'Dedos.D'],parryKick:[23,'Pé.D'],
   throw:[39,'Punho.D'],breaker:[21,'Gancho 1'],finisher:[32,'Gancho 1']};
 const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
 const inverse=(A,v)=>A.map(axis=>dot(unit(axis),v));
 function quaternion(A){
  const [[a,d,g],[b,e,h],[c,f,i]]=A.map(unit),t=a+e+i;
  if(t>0)return unit([h-f,c-g,d-b,1+t]);
  if(a>=e&&a>=i)return unit([1+a-e-i,b+d,c+g,h-f]);
  if(e>=i)return unit([b+d,1-a+e-i,f+h,c-g]);
  return unit([c+g,f+h,1-a-e+i,d-b]);
 }
 function girar(A,B,k){
  const q=quaternion(A),r=quaternion(B),n=dot(q,r),angle=acos(min(1,Math.abs(n)));
  const l=n<0?mul(r,-1):r;
  const [x,y,z,w]=unit(angle<.001?blend(q,l,k):plus(mul(q,sin((1-k)*angle)),mul(l,sin(k*angle))));
  const out=[[1-2*y*y-2*z*z,2*(x*y+z*w),2*(x*z-y*w)],
    [2*(x*y-z*w),1-2*x*x-2*z*z,2*(y*z+x*w)],
    [2*(x*z+y*w),2*(y*z-x*w),1-2*x*x-2*y*y]];
  return out.map((v,i)=>mul(v,mix(len(A[i]),len(B[i]),k)));
 }
 function mesclar(a,b,k){
  if(k<=0)return {...a,m:a.m.slice()};
  if(k>=1)return {...b,m:b.m.slice()};
  const d={...b,m:b.m.slice()},M=kit(d.m),L=kit(a.m),R=kit(b.m);
  for(const j of hero.juntas){
   const name=j.nome,h=j.id*16,aa=a.m[h+15],bb=b.m[h+15];
   if(!aa&&!bb)continue;
   const A=L.axes(name),B=R.axes(name);
   let p=aa?L.pos(name):R.pos(name),q=bb?R.pos(name):p;
   let point=blend(p,q,k);
   const parent=j.parent?.nome;
   if(parent&&aa&&bb&&!name.startsWith('Gancho')){
    const rel=(K,pos)=>inverse(K.axes(parent),sub(pos,K.pos(parent)));
    const l=rel(L,p),r=rel(R,q);
    point=plus(M.pos(parent),apply(M.axes(parent).map(unit),blend(l,r,k)));
   }
   let axes=aa&&bb?girar(A,B,k):(aa?A:B).map(x=>mul(x,aa?1-k:k));
   if(j.id>=hero.nHeroi&&(!aa||!bb)){
    const source=aa?L:R;
    if(/^(Arma|Ferrolho|Indicador|Célula|Carregador|Corda|Radiador)/.test(name)){
     const wrist='Punho.D',offset=inverse(source.axes(wrist),sub(point,source.pos(wrist)));
     point=plus(M.pos(wrist),apply(M.axes(wrist),offset));
    }
   }
   M.put(name,point,axes);d.m[h+15]=mix(aa,bb,k);
  }
  for(const key of ['dx','dy','focusZ','scaleView','floor'])d[key]=mix(a[key]||0,b[key]||0,k);
  if(a.hip||b.hip)d.hip=M.pos('Quadril');
  if(!a.camera&&!b.camera){
   const floor=min(...hero.juntas.slice(0,hero.nHeroi).map(j=>low(d.m,j.nome)));
   const correction=d.floor-floor;
   if(Math.abs(correction)>.0001)for(let i=0;i<d.m.length;i+=16)if(d.m[i+15])d.m[i+14]+=correction;
   d.contacts=['D','E'].map(s=>low(d.m,'Pé.'+s)<.007);
  }
  if(a.center&&b.center)d.center=blend(a.center,b.center,k);
  return d;
 }
 function ajustarPerna(m,side,target,pole,A){
  const {pos,ik,put,axes}=kit(m),s=hero.escala,upper='Coxa.'+side;
  const tip=ik(upper,'Canela.'+side,'Pé.'+side,target,pole,235*s,257*s,true);
  put('Pé.'+side,tip,A);
  const pocket=joints['Bolso.'+side],R=axes(upper);
  put(pocket.nome,plus(pos(upper),apply(R,mul(sub(pocket.pivo,pocket.parent.pivo),s))),R);
 }
 function apoiar(m,side,target,w=1){
  const {pos,ik,put,axes}=kit(m),s=hero.escala,sign=side==='D'?-1:1;
  const hand='Punho.'+side,fore='Antebraço.'+side,old=axes(hand);
  const wrist=ik('Braço.'+side,fore,hand,blend(pos(hand),target,w),[sign*.74,.4,-1],180*s,170*s);
  const R=axes(fore);put(hand,wrist,girar(old,R,w));
  for(const key of ['Dedos.','Polegar.']){
   const j=joints[key+side],A=axes(hand);put(j.nome,plus(wrist,apply(A,mul(sub(j.pivo,j.parent.pivo),s))),A);
  }
  if(sign>0){
   const A=orient(sub(pos(fore),wrist)),B=compose(A,spin(1.32));
   const cuff=plus(pos(fore),apply(A,[0,0,-62*s]));put(fore,pos(fore),A);
   put('Manopla • carretel',cuff,B);put('Bobina',plus(cuff,apply(B,[0,-148*s,-14*s])),B);
   for(let j of [-1,1])put('Gancho '+j,plus(cuff,apply(B,[j*50*s,-144*s,-138*s])),B);
  }
  return wrist;
 }
 function mover(d,off,A=identity){
  const K=kit(d.m);
  for(let j of hero.juntas.slice(0,hero.nHeroi)){
   const i=j.id*16,v=d.m[i+15];K.put(j.nome,plus(off,apply(A,K.pos(j.nome))),compose(A,K.axes(j.nome)));d.m[i+15]=v;
  }
 }
 function sobrepor(d,gait,f,weight=1){
  const c=lista[gait],walk=amostrar(c,f),K=kit(d.m),W=kit(walk.m);
  const base=K.pos('Quadril'),delta=mul(sub(W.pos('Quadril'),base),weight);
  // As pernas seguem a hierarquia inteira mesmo no último meio passo.
  const lower=weight===1?W:kit(mesclar(d,walk,weight).m);
  const lift=lower.pos('Quadril')[2]-base[2];
  delta[2]=lift;
  for(const j of hero.juntas){
   const name=j.nome,i=j.id*16;
   if(!d.m[i+15])continue;
   if(/^(Coxa|Bolso|Canela|Pé)\./.test(name)||name==='Quadril'){
    K.put(name,lower.pos(name),lower.axes(name));
   }else if(!/^(Alvo|Onda|Faísca|Tiro|Autômato|Escudo|Peitoral)/.test(name))d.m.set(plus(K.pos(name),delta),i+12);
  }
  d.dx=walk.dx;d.dy=walk.dy;d.floor=mix(d.floor,walk.floor,weight);
  d.contacts=['D','E'].map(s=>low(d.m,'Pé.'+s)<.007);
  if(d.muzzle)d.muzzle=plus(d.muzzle,delta);
  return delta;
 }
 function terreno(d,angle){
  const A=rx(-angle),K=kit(d.m),s=hero.escala;
  const goals=[];let down=0;
  for(const [j,side] of [[-1,'D'],[1,'E']]){
   const foot='Pé.'+side,p=K.pos(foot),target=apply(A,p),v=sub(target,K.pos('Coxa.'+side));
   down=max(down,-v[2]-sqrt(max(0,(491*s)**2-v[0]**2-v[1]**2)));
   goals.push([side,target,[j*.15,-1,.1],compose(A,K.axes(foot))]);
  }
  for(let i=0;i<d.m.length;i+=16)if(d.m[i+15])d.m[i+14]-=down;
  for(const goal of goals)ajustarPerna(d.m,...goal);
  d.slope=-Math.tan(angle);
 }
 function montarTroca(id,f,opt){
  const play=(name,p)=>bruta(lista[name],max(0,min(lista[name].n-1,p)),opt);
  const s=(a,b)=>S((f-a)/(b-a));
  const join=(a,b,lo,hi)=>mesclar(a,b,s(lo,hi));
  let d,angle=-1.13;
  if(id==='runGuard'){
   const run=play('run',f%32),stop=play('stop',f-11),guard=play('guard',f-33);
   d=join(join(run,stop,10,20),guard,21,34);d.dy=-1.14*(1-(1-clamp(f/28))**2);
  }else if(id==='guardAttack'||id==='dodgeCounter'){
   const dodge=id==='dodgeCounter',at=dodge?20:17,first=play(dodge?'dL':'guard',f),last=play(dodge?'metal':'jab',f-at);
   d=join(join(first,last,at-8,at),play('guard',f-(dodge?44:35)),dodge?37:30,dodge?46:37);
   if(dodge){angle=1.08;d.dx=play('dL',min(f,23)).dx}
  }else if(id==='landRun'){
   d=join(play('land',f),play('run',(max(0,f-16))%32),12,25);
   d.dy=-.041*max(0,f-16);d.focusZ=.97;
  }else{
   const shot=play('pistol',f-19),run=play('run',f%32);
   sobrepor(shot,'run',f,1-s(47,65));
   d=join(run,shot,10,21);d.dy=-.041*(min(47,f)+min(18,max(0,f-47))*(1-.5*clamp((f-47)/18)));
   d.center=[0,-.29,.9];d.close=1;d.scaleView=.96;d.angle=-1.26;
   corrigirTiro(d,f,[34],8,lista.runShot,opt);
   return d;
  }
  d.center=[0,-.16,d.focusZ];d.angle=angle;d.scaleView=.92;
  return d;
 }
 function corrigirTiro(d,f,shots,delay,c,opt){
  if(!d.muzzle||!d.projectile)return;
  const at=shots.filter(t=>t<=f).at(-1);if(at===undefined)return;
  const key=c.id+'_'+at+'_'+(opt.gait||'');
  if(!origens.has(key))origens.set(key,(f===at?d:bruta(c,at,opt)).muzzle);
  const start=origens.get(key),K=kit(d.m),id='Tiro 0';
  d.projectile=blend(start,[start[0],-2.56,d.target?.[2]??start[2]],(f-at)/delay);
  K.put(id,d.projectile,K.axes(id));
 }
 function armas(c,f,opt){
  const id=c.id,s=(a,b)=>S((f-a)/(b-a)),win=(a,b,g,h)=>s(a,b)*(1-s(g,h));
  const swap=id==='switch',kind=swap?(f<21?1:0):({mag:1,reloadBow:2,cool:3,inspect:0,stock:1})[id];
  const op=golpe(lista[kind?'burst':'solarAim'],0);
  const lowering=swap?(f<21?s(4,20):1-s(21,40)):0;
  Object.assign(op,{move:id,p:f,end:c.n-1,shots:[],travel:8,kind,aim:1-lowering,kickback:0,breath:0,down:0,follow:0,reload:0,h:-100});
  const d=amostrar(c,f,op),K=kit(d.m),m=d.m;
  combate(c,f,d,op,{target:'none'});
  const name='Arma '+kind,p=K.pos(name),R=K.axes(name),l=win(0,15,c.n-18,c.n-1);
  const inspect=id==='inspect',stock=id==='stock',hit=win(11,18,21,34);
  let rot=compose(spin((inspect?.68:stock?2.76:.22)*l),compose(rx((inspect?-.45:stock?-.09:.23)*l),ry(inspect?1.12*sin(f*.078)*l:.36*l)));
  let grip=plus(p,[(inspect?.043:.014)*l,inspect?.064*l:stock?.10*l-.19*hit:.032*l,inspect?.022*l:stock?.09*hit:-.028*l]);
  if(swap){rot=compose(spin(-.45*lowering),rx(1.29*lowering));grip=blend(p,[-.35,-.126,.655],lowering)}
  const goal=plus(grip,apply(rot,[0,.072,0])),w=apoiar(m,'D',goal);
  grip=sub(w,apply(rot,[0,.072,0]));
  const local=v=>plus(grip,apply(rot,v)),k=swap?1-.98*win(15,20,21,26):1;
  for(const j of hero.juntas.slice(hero.nHeroi)){
   const i=j.id*16;if(!m[i+15])continue;
   const pos=local(mul(inverse(R,sub(K.pos(j.nome),p)),k));
   const B=K.axes(j.nome).map(v=>mul(apply(rot,inverse(R,v)),k));
   K.put(j.nome,pos,B);
  }
  const hand=compose(rot,rx(-Math.PI/2));K.put('Punho.D',w,hand);
  for(const key of ['Dedos.D','Polegar.D']){const j=joints[key];K.put(key,plus(w,apply(hand,mul(sub(j.pivo,j.parent.pivo),hero.escala))),hand)}
  let support=local(kind?[.146,-.094,-.045]:[.113,.016,-.064]);
  if(id==='mag'){
   const out=win(10,22,30,39);
   const cell=local([.094*out,-.156+.059*out,-.002-.203*out]);
   K.put('Carregador móvel',cell,compose(rot,rx(-.26-.41*out)));
   support=plus(cell,[.104,.067,-.019]);
   const touch=win(8,12,40,47);support=blend(local([.146,-.094,-.045]),support,touch);
  }
  if(id==='reloadBow'){
   const pull=s(8,31),seat=s(37,53),near=local([0,-.402+.326*pull,.127]);
   for(let j of [-1,1]){
    const tip=local([j*.431,-.117,.127]),A=orient(sub(tip,near));
    A[2]=mul(A[2],len(sub(tip,near))/(1000*hero.escala));
    K.put('Corda '+(j===1?1:0),blend(tip,near,.5),A);
   }
   const tip=local([.259*(1-seat),-.24,.127+.126*(1-seat)]);
   if(f>=36)K.put('Tiro 2',tip,rot.map(v=>mul(v,s(36,41))));
   else m.fill(0,ind('Tiro 2'),ind('Tiro 2')+16);
   support=blend(support,plus(near,[.081,.059,-.012]),win(1,8,29,36));
   support=blend(support,plus(tip,[.081,.057,-.021]),win(30,38,54,64));
  }
  if(id==='cool'){
   const v=win(10,21,64,80);
   for(let j of [-1,1])K.put('Radiador '+j,local([j*(.115+.066*v),-.286,.199+.049*v]),compose(rot,ry(j*.72*v)));
   m[ind(name)+15]=1+3*(1-s(13,64));
   for(let i=0;i<9&&v>.01;i++){
    const u=((f+4*i)%24)/24;
    K.put('Vapor '+i,local([(-1)**i*(.14+.18*u),-.26-.19*(i%4)/4,.26+.35*u]),spin(f*.2+i).map(t=>mul(t,v*(1-u)*1.53)));
   }
  }
  if(stock){
   const point=local([-.075,.277,.033]),age=f-18;
   if(f===18)impacts.set('stock',point);
   if(!impacts.has('stock'))armas(c,18,{target:'none'});
   const target=impacts.get('stock');
   if(opt.target!=='none'){
    K.put('Alvo',plus(target,[opt.target==='miss'?.44:0,-.048-.12*win(18,21,23,32),0]));
    if(opt.target!=='miss')impact(m,target,age,1.03);
   }
   d.contact=age>=0&&age<3&&opt.target!=='none'&&opt.target!=='miss';d.target=target;
  }
  if(swap)support=blend(support,[.223,-.31,.82],lowering);
  apoiar(m,'E',support);
  d.muzzle=local([0,-[261,619,480,591][kind]*hero.escala,.127]);d.close=1;
  d.center=[0,-.31,.94];d.scaleView=.91;d.angle=inspect?-1.01:-1.31;d.label=c.marcos.filter(v=>v[0]<=f).at(-1)[1];
  return d;
 }
 function corpo(c,f,opt){
  const id=c.id,d=amostrar(c,f,null,opt),m=d.m,K=kit(m);
  const s=(a,b)=>S((f-a)/(b-a)),wave=(a,b)=>sin(Math.PI*clamp((f-a)/(b-a)));
  const win=(a,b,e,g)=>s(a,b)*(1-s(e,g));
  if(avancados[id]){
   const [at,part]=avancados[id],dt=f-at,visible=opt.target!=='none',ok=visible&&opt.target!=='miss';
   if(id==='runPunch')sobrepor(d,'run',f);
   if(id==='parryKick'&&f<14){
    const parry=amostrar(lista.guardParry,f*1.21);
    const merged=mesclar(parry,d,s(7,14));m.set(merged.m);d.contacts=merged.contacts;
   }
   if(id==='power'||id==='finisher')m[ind(id==='power'?'Punho.D':'Bobina')+15]=1+win(5,at-4,at,at+6)*5;
   if(!impacts.has(id)&&dt!==0)corpo(c,at,{target:'none'});
   if(!dt){
    const at=K.pos(part),axes=K.axes(part);
    const vs=extremos[ind(part)/16].map(v=>plus(at,apply(axes,v)));
    const tip=vs.sort((a,b)=>a[1]-b[1])[0];impacts.set(id,tip);
   }
   let target=impacts.get(id).slice();
   if(!ok)target[0]+=.54;
   d.center=[0,-.32,d.focusZ];d.angle=['breaker','finisher','parryKick'].includes(id)?1.11:-1.15;
   d.scaleView*=.89;d.label=dt<0?'Preparo':dt<4&&ok?'Contato':'Retorno';d.target=target;d.contact=ok&&dt>=0&&dt<4;
   if(id==='throw'){
    const hold=blend(K.pos('Punho.D'),K.pos('Punho.E'),.5),k=clamp(dt/14);
    const opponent=blend([0,-.859,.61],plus(hold,[0,-.16,.035]),s(1,12));
    const start=plus(target,[.22,-.19,.035]);
    if(dt>0)opponent.splice(0,3,...blend(start,[.45,-1.65,.241],k));
    opponent[2]+=.73*4*k*(1-k);
    if(visible)K.put('Autômato',ok?opponent:[.6,-1,.63],compose(spin(.52*s(27,42)),rx(1.58*k)));
    if(ok)impact(m,[.45,-1.65,.035],f-53,1.52,rx(1.57));
    d.center=[.08,-.61,1.02];d.scaleView=.65;
   }else if(visible){
    K.put(id==='breaker'?'Peitoral':'Alvo',plus(target,[0,-.061-.19*wave(at,at+12),0]));
    if(ok)impact(m,target,dt,['power','breaker','finisher'].includes(id)?1.55:.94);
    if(id==='breaker'&&ok&&dt>=0){
     m.fill(0,ind('Peitoral'),ind('Peitoral')+16);fragmentos(m,target,dt);
    }
   }
   if(id==='finisher')impact(m,[target[0],target[1],.028],f-46,1.65,rx(1.57));
  }
  if(c.grupo==='Parkour'){
   d.angle=-1.23;d.center=[0,-.11,d.focusZ];
   if(id==='wallRun'||id==='wallJump'){
    const run=id==='wallRun',p=win(3,run?18:12,run?41:18,run?56:33);
    const x=.95-.494*p+.55*(run?0:s(18,41));
    K.put('Parede',[x,.23*sin(f*.086),1.14],spin(1.57).map((v,i)=>mul(v,i===0?1.82:1.34)));
    d.angle=-.92;
    for(const [j,side] of [[1,'E'],[-1,'D']]){
     const t=run?(f-13)/25+(j<0?.5:0):.23,phase=t-Math.floor(t),k=p*(run?winStep(phase):j<0?0:1);
     const foot='Pé.'+side;
     if(k>0)ajustarPerna(m,side,blend(K.pos(foot),[x-.238,(phase-.28)*.76,K.pos('Quadril')[2]-.25],k),[.3,-1,.52],girar(K.axes(foot),ry(-Math.PI/2),k));
    }
    function winStep(t){return S(t/.18)*(1-S((t-.52)/.38))}
   }else if(id==='ledge'||id==='vaultUp'){
    const up=id==='vaultUp',k=up?s(0,49):0,reach=up?1-s(20,45):s(1,18);
    const z=up?1.621-.364*k:1.621;
    const y=-.352-.17*(1-reach)*(1-k);
    K.put('Módulo',[0,y-.498,z-.363],[X,Y,Z]);
    for(const [j,side] of [[-1,'D'],[1,'E']])apoiar(m,side,[.239*j,y+.105,z+.013],reach);
    d.center=[0,-.27,d.focusZ+.36*k];d.angle=-1.54;
    if(up&&f>=49)d.contacts=[true,true];
   }else if(id==='vault'){
    const y=-1.324-d.dy;K.put('Módulo',[0,y,.419],[X,mul(Y,.56),Z]);
    apoiar(m,'D',[-.244,y+.042,.888],win(9,19,24,33));
   }else if(id==='doubleJump'||id==='backflip'){
    const at=id==='doubleJump'?34:41;
    impact(m,[0,0,id==='doubleJump'?.385:.031],f-at,1.29,rx(1.57));
   }else if(id==='slide'){
    for(let i=0;i<8;i++){
     const u=(f+2*i)%14/14,w=win(7,18,35,51);
     K.put('Vapor '+i,[.17*(-1)**i,.16+.54*u,.05+.16*u],spin(i+u).map(v=>mul(v,w*(1-u))));
    }
   }
  }
  if(id==='scarf'){
   const neck=K.pos('Cachecol');apoiar(m,'D',plus(neck,[-.169,-.19,.01]),win(1,17,51,65));
  }
  if(id==='defeat'){
   const k=s(4,34);
   for(let j of [-1,1]){
    const side=j>0?'E':'D',ankle='Pé.'+side;
    ajustarPerna(m,side,blend(K.pos(ankle),[j*.171,.302,.255],k),[j*.17,-.77,-1],girar(K.axes(ankle),rx(1.33),k));
   }
  }
  return d;
 }
 function fragmentos(m,point,t){
  if(t<0||t>24)return;
  const K=kit(m),u=t/24;
  for(let i=0;i<6;i++){
   const th=tau*i/6,x=.1+.63*u;
   const p=plus(point,[x*cos(th),.148*u,x*sin(th)+.25*u-.59*u*u]);p[2]=max(.06,p[2]);
   K.put('Escudo '+i,p,compose(rx(u*4),ry(th+6*u)).map(v=>mul(v,1-S((u-.71)/.29))));
  }
 }
 function gigante(c,f,opt){
  const id=c.id,s=(a,b)=>S((f-a)/(b-a)),wave=(a,b)=>sin(Math.PI*clamp((f-a)/(b-a)));
  const win=(a,b,e,g)=>s(a,b)*(1-s(e,g)),grip=id==='gripped'||id==='freeGrip';
  const run=id==='bossRun',leap=id==='bossLeap',hang=id==='bossHang',climb=id==='bossClimb';
  const rip=id==='rip',final=id==='bossEnd';
  let d,center,A,head,angle=2.19,scale=.69;
  if(run||leap||grip){
   const free=id==='freeGrip',k=free?1-s(24,41):s(22,37),jump=leap?wave(12,48):free?wave(26,51):0;
   const tx=leap?-1.03+2.06*s(12,48):run?-.74+1.48*s(0,71):free?1.09*s(27,53):0;
   const rise=grip?.55*k+.42*jump:1.56+.11*sin(f*.084)+(leap?.66*jump:0);
   const squeeze=free?1-s(13,28):s(5,21);
   d=run?amostrar(lista.run,f):leap?amostrar(lista.jump,4+f*.93):amostrar(lista.guardHigh,f*.9);
   const K=kit(d.m),rot=spin(run||leap?1.57:0);
   if(grip){
    for(let j of [-1,1])apoiar(d.m,j>0?'E':'D',[j*(.269+.19*(1-squeeze)),-.152,1.26+.065*sin(.38*f+j)],.86*squeeze);
   }
   const up=grip?rise+.32*(free?1-s(33,51):s(1,12)):rise;
   mover(d,[tx,0,up],rot);
   const deck=1.56+.11*sin(f*.084);
   if(!grip)for(let j of [-1,1])K.put('Apoio '+j,[j*(leap?1.03:.49),0,deck-.348],identity);
   else{
    const base=[-.14*(free?s(27,50):1-s(0,17)),.067,.232+.55*k];
    K.put('Palma gigante',base);
    for(let j of [-1,1])K.put('Dedo gigante '+j,plus(base,[j*(.386+.28*(1-squeeze)),0,.39]),compose(ry(j*.68*(1-squeeze)),[X,Y,mul(Z,1.85)] ));
    if(free)impact(d.m,[.23,0,1.43],f-23,1.43);
   }
   d.contacts=d.contacts.map(v=>v&&(grip?up<.006:jump<.001));
   head=[-.47,1.27,grip?1.86:2.27];A=spin(Math.PI+.23*sin(f*.067));angle=grip?-.49:.95;
   center=[tx*.8,0,up+.86];scale=grip?.69:leap?.53:.66;
   d.floor+=up;
  }else{
   const n=climb?106+f*.55:final?148+.23*f:rip?148+.03*f:148;
   d=tracao(lista.chain,n,{surface:opt.surface==='fixed'?'turn':opt.surface});
   const K=kit(d.m),W=d.plate.world;A=d.plate.A;
   if(hang){
    const k=win(0,13,63,83),swing=sin(f*tau/84);
    const p=K.pos('Punho.E'),B=compose(ry(.55*swing*k),rx(.16*k));
    mover(d,sub(p,apply(B,p)),B);
    for(const [j,side] of [[-1,'D'],[1,'E']]){
     const goal=plus(K.pos('Quadril'),[j*.19+.22*swing,-.08,-.416+j*.104*swing]);
     ajustarPerna(d.m,side,blend(K.pos('Pé.'+side),goal,k),[j*.25,-1,.28],girar(K.axes('Pé.'+side),rx(.39),k));
    }
    apoiar(d.m,'D',plus(K.pos('Braço.D'),[-.26,.04,-.294]),k);
    if(k>.15)d.contacts=[false,false];
    d.hip=K.pos('Quadril');
    const cuff=K.pos('Manopla • carretel'),socket=plus(cuff,apply(K.axes('Manopla • carretel'),[0,-.167,-.16]));
    for(let i=0;i<10;i++){
     const B=orient(sub(d.anchor,socket));B[2]=mul(B[2],len(sub(d.anchor,socket))/(1000*hero.escala));
     K.put('Cabo '+i,blend(socket,d.anchor,(i+.5)/10),B);
    }
    for(const j of [-1,1])K.put('Gancho '+j,plus(d.anchor,mul(A[0],j*.058)),compose(A,rx(-1.57)));
   }
   if(rip){
    const target=W([-.20,.173,.372]),pull=win(16,34,37,43);
    const wrist=apoiar(d.m,'D',plus(target,apply(A,[-.158*pull,.51*pull,.12*pull])),win(0,12,38,54));
    const plate=blend(target,plus(wrist,[0,-.102,0]),s(12,25));
    const t=clamp((f-37)/23);plate[0]-=1.62*t;plate[1]+=.49*t;plate[2]+=.31*t-1.66*t*t;
    K.put('Peitoral',plate,compose(A,ry(6*t+.34*pull)));impact(d.m,target,f-34,1.09,A);
   }
   if(final){
    const point=W([-.122,.223,.317]),wind=win(14,28,33,39);
    apoiar(d.m,'D',plus(point,apply(A,[-.187*wind,.073+.582*wind,.41*wind])),win(13,22,42,56));
    if(f>=39){impact(d.m,point,f-39,1.68,A);fragmentos(d.m,point,f-39);d.m[ind('Núcleo de treino')+15]=.01}
   }
   head=W([-.45,-.14,1.53]);center=plus(d.hip,[0,-.099,.18]);scale=hang?.73:.79;angle=final||rip?-2.01:2.27;
   d.status=c.marcos.filter(v=>v[0]<=f).at(-1)[1];d.camera=center;
  }
  const K=kit(d.m),down=final?s(40,64):0;
  A=compose(A,rx(-.074+.075*sin(.15*f)-.41*down));head[2]-=.28*down;
  K.put('Sentinela',head,A);
  if(down<.99)K.put('Olhos do gigante',plus(head,apply(A,[0,0,-.055])),[A[0],A[1],mul(A[2],1-down)]);
  if(!d.camera)d.center=center;d.angle=angle;d.scaleView=scale;d.focusZ=center[2];d.label=c.marcos.filter(v=>v[0]<=f).at(-1)[1];return d;
 }
 // Amortecimento discreto em passos fixos. A cache torna a busca inversa reproduzível.
 const memoria=new Map();
 function inercia(c,f,d){
  const key=c.id;
  if(!memoria.has(key))memoria.set(key,[]);
  const a=memoria.get(key),limit=min(c.n,Math.ceil(f));
  function one(frame){
   const k=kit(frame.m),chest=k.axes('Tórax')[2];
   return [...k.pos('Cabeça'),frame.dx||0,frame.dy||0,chest[1]];
  }
  for(let i=a.length;i<=limit;i++){
   const p=one(bruta(c,i,{})),last=a[i-1],old=a[i-2];
   const v=last?sub(p,last.p):[0,0,0,0,0,0];
   const acceleration=old?sub(v,last.v):v;
   const force=max(-29,min(35,-254*acceleration[2]-258*v[4]+65*v[5]+124*acceleration[1]));
   const velocity=.78*(last?.velocity||0)+.18*(force-(last?.x||0));
   a.push({p,v,velocity,x:(last?.x||0)+velocity});
  }
  const off=mix(a[Math.floor(f)].x,a[limit].x,f%1)*(c.ciclo?sin(Math.PI*f/c.n)**2:1);
  const K=kit(d.m);
  for(const [name,factor] of [['Cabelo',-.21],['Ponta do cachecol 1',1.13],['Ponta do cachecol 2',.82]]){
   K.put(name,K.pos(name),compose(K.axes(name),rx(off*rad*factor)));
  }
 }
 const rastros={jab:[5,'Dedos.D'],metal:[8,'Gancho 1'],kick:[10,'Pé.D'],smash:[16,'Gancho 1'],upper:[10,'Dedos.D'],knee:[10,'Canela.D'],jumpkick:[19,'Pé.D'],counter:[16,'Dedos.D'],drop:[19,'Gancho 1'],bossEnd:[39,'Dedos.D'],...avancados};
 const declive=c=>['Passadas','Deslocamento em guarda','Defesa','Em repouso'].includes(c.grupo)&&c.id!=='base';
 const permitirPassada=c=>['jab','power','elbow','metal','pistol','double','burst','solarAim','solarLoad','sunBlast','guard'].includes(c.id);
 function assentar(d){
  const z=min(...hero.juntas.slice(0,hero.nHeroi).map(j=>low(d.m,j.nome)));
  if(z<0)for(let j=0;j<hero.nHeroi;j++)d.m[j*16+14]-=z;
  d.floor=max(0,z);
  d.contacts=['D','E'].map(side=>low(d.m,'Pé.'+side)<.007);
 }
 function calcular(c,f,opt={}){
  f=max(0,min(c.n,f));const d=bruta(c,f,opt),K=kit(d.m);
  if(['defeat','wallRun','wallJump','sweep','parryKick','backflip','airSpin','trip','finisher'].includes(c.id))assentar(d);
  if(opt.gait&&permitirPassada(c)&&['run','walk','sprint'].includes(opt.gait)){
   const delta=sobrepor(d,opt.gait,f);d.layer=opt.gait;
   if(d.projectile&&arsenal[c.id]){
    const [kind,shots,travel]=arsenal[c.id],at=shots.filter(x=>x<=f).at(-1);
    if(at!==undefined){
     const src=bruta(c,at,{});sobrepor(src,opt.gait,at);
     const v=(f-at)/travel;
     const point=blend(src.muzzle,[src.muzzle[0],-2.56,src.muzzle[2]],v);
     d.projectile=point;K.put('Tiro '+kind,point,K.axes('Tiro '+kind));
    }
   }
   if(!arsenal[c.id])for(const j of hero.juntas.slice(hero.nHeroi)){
    if(/^(Alvo|Onda|Faísca)/.test(j.nome)&&d.m[j.id*16+15])d.m.set(plus(K.pos(j.nome),delta),j.id*16+12);
   }
  }
  if(opt.slope&&declive(c))terreno(d,Number(opt.slope)*rad);
  if(opt.physics&&c.id!=='base')inercia(c,f,d);
  if(opt.trails&&rastros[c.id]){
   const [at,part]=rastros[c.id];
   if(f>=at-6&&f<at+8){
    let point=K.pos(part);
    for(let i=0;i<9;i++){
     const sample=bruta(c,max(0,f-.68*(i+1)),opt);
     if(d.layer)sobrepor(sample,d.layer,max(0,f-.68*(i+1)));
     const p=kit(sample.m).pos(part),v=sub(point,p);
     const weight=sin(Math.PI*(f-at+6)/14)*(1-i/10);
     if(len(v)>.001){
      const R=orient(v);K.put('Rastro '+i,blend(point,p,.5),[mul(R[0],weight),mul(R[1],weight),mul(R[2],len(v)/(1000*hero.escala))]);
     }
     point=p;
    }
   }
  }
  if(opt.trails===false)for(const j of hero.juntas)if(/^(Onda|Faísca)/.test(j.nome))d.m.fill(0,j.id*16,j.id*16+16);
  return d;
 }
 return {calcular,mesclar,permitirPassada,declive,ind,low};
}
export { criarGuerreiro, criarMovimento, catalogo, clips };
