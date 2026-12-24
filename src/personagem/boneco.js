// Boneco: monta o personagem a partir das peças do GLB e anima o esqueleto.
// O movimento é todo calculado: as poses de cada lutador ficam em animacoes/, e o motor (motor.js) resolve as juntas no corpo dele.
import * as T from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as clonar } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { medir, montar, CORES } from './enfeites.js';
import { Esqueleto, Emenda, Molas, Pes, RESOLVIDOS, I, N, ehBaixo, le, passada } from './motor.js';

const RAD = Math.PI / 180;
const Q = (x = 0, y = 0, z = 0, ordem = 'XYZ') => new T.Quaternion().setFromEuler(new T.Euler(x * RAD, y * RAD, z * RAD, ordem));
const limita = T.MathUtils.clamp, mistura = T.MathUtils.lerp, suave = (x) => { x = limita(x, 0, 1); return x * x * (3 - 2 * x); };
const EIXO_Y = new T.Vector3(0, 1, 0), EIXO_Z = new T.Vector3(0, 0, 1);

export async function carregarModelo(buffer) {
  const g = await new GLTFLoader().parseAsync(buffer, ''), catalogo = {}, malhas = [], corpo = [];
  g.scene.updateMatrixWorld(true);
  g.scene.traverse((o) => { const u = o.userData; if (u.slot) { (catalogo[u.slot] ??= []).push(u); if (u.slot === 'corpo') corpo.push(o); } if (o.isSkinnedMesh) malhas.push(o); });
  for (const m of malhas) prepara(m.geometry);
  // as 15 peças do corpo viram uma malha só no jogo: menos trabalho para o celular. `rosto` guarda a zona de cor: 0 placas, 1 rosto, 2 juntas
  const { pose, garra, rodas, bocas, patina, polido, fosco, fio } = g.scene.userData;
  const pele = malhas.filter((m) => corpo.some((n) => { let q = m; while (q && q !== n) q = q.parent; return q; }));
  for (const m of pele) { let n = m; while (!n.userData.slot) n = n.parent; const G = m.geometry, N = G.attributes.normal, P = G.attributes.position, rosto = new Float32Array(N.count).fill({ junta: 2, sombra: 3 }[m.material.name] || 0); if (n.userData.opcao === 'cabeca' && !pose) for (let i = 0; i < N.count; i++) rosto[i] = P.getZ(i) > 0.12 && Math.abs(P.getX(i)) < 0.15 ? 1 : 0; G.setAttribute('rosto', new T.BufferAttribute(rosto, 1)); }
  const tudo = new T.SkinnedMesh(mergeGeometries(pele.map((m) => m.geometry)), pele[0].material); tudo.name = 'corpo_inteiro'; tudo.userData = { slot: 'corpo', opcao: 'inteiro', rotulo: 'Corpo' };
  const pai = corpo[0].parent; pai.add(tudo); tudo.bind(pele[0].skeleton, pele[0].bindMatrix); corpo.forEach((n) => n.removeFromParent());
  return { cena: g.scene, clipe: g.animations[0], catalogo, pose, garra, rodas, bocas, patina, polido, fosco, fio };
}
/** Atributos do traço: `suave` (normal média de cada bloco, para o contorno sair fechado) e `tom` (pequena variação de cor por face). */
function prepara(g) {
  const P = g.attributes.position, N = g.attributes.normal, soma = new Map(), k = (i) => `${Math.round(P.getX(i) * 5e3)},${Math.round(P.getY(i) * 5e3)},${Math.round(P.getZ(i) * 5e3)}`;
  for (let i = 0; i < P.count; i++) { const c = k(i); if (!soma.has(c)) soma.set(c, []); const l = soma.get(c), n = new T.Vector3().fromBufferAttribute(N, i); if (!l.some((q) => q.dot(n) > 0.995)) l.push(n); }
  const s = new Float32Array(P.count * 3), t = new Float32Array(P.count);
  for (let i = 0; i < P.count; i++) { const n = new T.Vector3(); for (const q of soma.get(k(i))) n.add(q); n.normalize().toArray(s, i * 3); const h = Math.sin(N.getX(i) * 91.7 + N.getY(i) * 47.3 + N.getZ(i) * 71.1) * 437.5; t[i] = h - Math.floor(h); }
  g.setAttribute('suave', new T.BufferAttribute(s, 3)); g.setAttribute('tom', new T.BufferAttribute(t, 1));
}

// ---------- gestos ----------
/** Gestos curtos somados à pose, sem interromper o golpe: a ativação de cada passiva. `s(osso, x, y, z)` gira o osso em graus, nos eixos do personagem; `k` vai de 0 a 1. */
const pico = (k, a, b, c) => (k < a ? k / a : k < b ? 1 : Math.max(0, 1 - (k - b) / (c - b)));
const GESTOS = {
  couraca: { dur: 12 / 60, f(k, s, b) { const q = pico(k, 0.16, 0.3, 1); s('Spine1', -4 * q, 0, 0); s('Head', 9 * q, 0, 0); b.incha = Math.max(b.incha, 0.06 * pico(k, 0.3, 0.55, 1)); } }, // ombros e braços crescem 6%
  escudo: { dur: 16 / 60, f(k, s) { const q = pico(k, 0.28, 0.34, 0.8); s('RightArm', 0, -26 * q, 0); s('RightForeArm', 0, 24 * q, 0); s('Spine1', 2 * q, -5 * q, 0); } }, // bate o punho na parte de dentro do escudo
  navalha: { dur: 26 / 60, f(k, s) { s('Head', 0, 0, 10 * pico(k, 0.18, 0.6, 1)); } }, // o capacete inclina para o lado
  alivio: { dur: 14 / 60, f(k, s) { const q = Math.sin(Math.min(1, k * 1.4) * Math.PI); s('LeftShoulder', 0, 0, 7 * q); s('RightShoulder', 0, 0, -7 * q); s('Spine2', -3 * q, 0, 0); } }, // tranco de alívio da caldeira
  ruptura: { dur: 14 / 60, f(k, s) { const q = (1 - k) * Math.sin(k * 40); s('RightHand', 0, 9 * q, 7 * q); s('RightForeArm', 0, 3 * q, 0); } }, // a garra vibra
};

// ---------- materiais ----------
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
  vert: '\nattribute vec2 uv1;varying vec2 vPin;', vertPos: 'vPin=uv1;', frag: '\nvarying vec2 vPin;',
  cor: `vec3 pin=texture2D(uPintura,vPin*1.25).rgb;float fp=eJunta>.5?.45:1.;
    diffuseColor.rgb*=mix(1.,mix(.62,1.42,pin.r),fp)*mix(vec3(1.),mix(vec3(.9,.97,1.1),vec3(1.12,1.,.88),smoothstep(.25,.75,pin.g)),fp);`,
  luz: `vec3 nW=inverseTransformDirection(normal,viewMatrix);float plano=smoothstep(.12,1.02,.33+.38*normal.z+.62*nW.y-.14*normal.x);
    outgoingLight*=mix(vec3(.31,.335,.4),TOPO,plano);
    #ifdef USE_MAP
    float quina=smoothstep(.9,1.,li);outgoingLight=mix(outgoingLight*(1.-.3*quina*(1.-plano)),outgoingLight*1.5+.07,quina*smoothstep(.45,.9,plano));
    #endif`,
};
/** Cerâmica (Original, roupas e armaduras soltas): sem uv de pintura, as pinceladas vêm da posição na pose de descanso; claro por cima, ardósia por baixo e quina viva. */
const CERAMICA = {
  vert: 'varying vec3 vRep;', vertPos: 'vRep=position;', frag: 'varying vec3 vRep;',
  cor: `vec3 pin=texture2D(uPintura,vRep.xy*1.15+vRep.z*vec2(.83,.41)).rgb;diffuseColor.rgb*=mix(.74,1.26,pin.r)*mix(vec3(.93,.98,1.07),vec3(1.07,1.,.93),smoothstep(.25,.75,pin.g));`,
  luz: `vec3 nW=inverseTransformDirection(normal,viewMatrix);float plano=smoothstep(.1,1.02,.33+.36*normal.z+.62*nW.y-.16*normal.x);outgoingLight*=mix(vec3(.4,.44,.52),vec3(1.5,1.52,1.52),plano);
    #ifdef USE_MAP
    float quina=smoothstep(.9,1.,li);outgoingLight=mix(outgoingLight*(1.-.22*quina*(1.-plano)),outgoingLight*1.4+.06,quina*smoothstep(.4,.9,plano));
    #endif`,
};
/** Mistura de cores por vértice (Séptico): ácido, carne, tom (0,5 = neutro; abaixo escurece; até 0,75 clareia e daí em diante vira osso) e poros. */
const MISTURA = {
  vert: 'attribute vec4 _mistura;varying vec4 vMix;', vertPos: 'vMix=_mistura;', frag: 'varying vec4 vMix;',
  base: `float eJunta=vMix.y;diffuseColor.rgb=mix(mix(diffuseColor.rgb,uRosto,vMix.x),uJunta,eJunta);
    diffuseColor.rgb=vMix.z<.5?diffuseColor.rgb*mix(.1,1.,vMix.z*2.):mix(diffuseColor.rgb*min(2.*vMix.z,1.5),vec3(.78,.74,.52),max(0.,vMix.z*4.-3.));`,
  poros: 'float poro=smoothstep(.3,.6,texture2D(uPintura,vPin*2.6).b)*vMix.w;diffuseColor.rgb*=1.-.62*poro;',
};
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
    #ifdef USE_MAP
    outgoingLight+=(diffuseColor.rgb*.9+.05)*quina*smoothstep(.35,.9,plano)*liso;
    #endif`;
/** Pinturas do corpo: desenhos calculados na pose T, por cima da cor das placas. A última acende com a cor da energia. A ordem é a do shader. */
export const PINTURAS = [['faixas', 'Faixas de corrida'], ['tigre', 'Tigrado'], ['metade', 'Meio a meio'], ['desgaste', 'Pontas gastas'], ['colmeia', 'Colmeia'], ['camuflagem', 'Camuflagem'], ['luvas', 'Luvas e botas'], ['veios', 'Veios de energia']];
export const ACABAMENTOS = [['fosco', 'Fosco'], ['polido', 'Polido'], ['perolado', 'Perolado'], ['neon', 'Neon'], ['ouro', 'Ouro da Torre']];
export const COR_PINTURA = '#e8ecf2';
const PADRAO = `varying vec3 vP0;uniform float uPadrao,uAcabado;uniform vec3 uTinta2,uEnergia;uniform sampler2D uPintura;
  float padrao(vec3 p){float x=p.x-.01,a=abs(x);vec2 q=vec2(p.x+p.z*.6,p.y+p.z*.3);float n=texture2D(uPintura,q*.62).r;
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
const TINTA = new T.MeshBasicMaterial({ color: 0x0b0c13, side: T.DoubleSide, fog: false });
TINTA.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'float dist=-(modelViewMatrix*vec4(0.,1.3,0.,1.)).z;vec3 transformed=position+normal*clamp(dist*.0017,.0055,.02);').replace('#include <project_vertex>', '#include <project_vertex>\nvec4 frente=projectionMatrix*vec4(mvPosition.xyz+vec3(0.,0.,.003),1.);gl_Position.z=frente.z/frente.w*gl_Position.w;'); };
TINTA.customProgramCacheKey = () => 'linha';
/** Luz de contorno: quente do lado do sol, fria do outro, mais forte nos ombros e nas costas. */
function tinta(m, zona, c) {
  const a = m.material, r = new T.MeshToonMaterial({ color: a.color, map: a.map, vertexColors: !!m.geometry.attributes.color, gradientMap: TONS, side: a.map ? T.FrontSide : T.DoubleSide });
  if (r.map) r.map.anisotropy = 8;
  const rosto = !!m.geometry.attributes.rosto, pedra = !!c.relevo.value, mix = pedra && !!m.geometry.attributes._mistura, patina = mix && c.patina, polido = mix && c.polido, fosco = mix && c.fosco;
  r.onBeforeCompile = (s) => {
    s.uniforms.uPadrao = c.padrao; s.uniforms.uTinta2 = c.tinta2; s.uniforms.uAcabado = c.acabado; s.uniforms.uEnergia = c.energia; s.uniforms.uFrio = c.frio; s.uniforms.uQuente = c.quente; s.uniforms.uRosto = c.rosto; s.uniforms.uSombra = c.sombra; s.uniforms.uJunta = c.junta; s.uniforms.uAceso = c.aceso; s.uniforms.uAcende = c.acende; s.uniforms.uAcendeK = c.acendeK; s.uniforms.uOnda = c.onda; s.uniforms.uPintura = { value: pintura() }; if (patina) { s.uniforms.uPatina = { value: manchas() }; s.uniforms.uPressao = c.pressao; }
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute float tom;varying float vTom,vAlt;varying vec3 vP0;${rosto ? 'attribute float rosto;' : ''}varying float vRosto;${pedra ? PEDRA.vert : CERAMICA.vert}${mix ? MISTURA.vert : ''}`).replace('#include <begin_vertex>', `#include <begin_vertex>\nvTom=tom;vAlt=position.y;vP0=position;vRosto=${rosto ? 'rosto' : '0.'};${pedra ? PEDRA.vertPos : CERAMICA.vertPos}${mix ? MISTURA.vertPos : ''}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + PADRAO + 'varying float vTom,vRosto,vAlt;uniform vec3 uFrio,uQuente,uRosto,uSombra,uJunta,uAcende;uniform float uAceso,uAcendeK,uOnda;' + (pedra ? PEDRA.frag : CERAMICA.frag) + (mix ? MISTURA.frag : '') + (patina ? PATINA.frag : ''))
      .replace('#include <map_fragment>', `#ifdef USE_MAP\nfloat li=texture2D(map,vMapUv).r;${patina ? PATINA.base : mix ? MISTURA.base : 'float eJunta=step(1.5,vRosto)*step(vRosto,2.5);diffuseColor.rgb=mix(mix(diffuseColor.rgb,uRosto,step(.5,vRosto)),uJunta,eJunta);diffuseColor.rgb*=1.-.86*step(2.5,vRosto);'}${pedra ? PEDRA.cor + (polido ? PRATA : mix && !patina ? MISTURA.poros : '') : CERAMICA.cor}\n#endif\ndiffuseColor.rgb*=${pedra ? '.86+.28*vTom' : '.9+.18*vTom'};
float pinta=0.;if(uPadrao>.5){pinta=padrao(vP0);
#ifdef USE_MAP
pinta*=1.-eJunta;
#endif
if(uPadrao<7.5)diffuseColor.rgb=mix(diffuseColor.rgb,uTinta2*(.72+.3*vTom)*mix(.82,1.12,texture2D(uPintura,vP0.xy*1.15+vP0.z*vec2(.83,.41)).r),pinta);}`)
      .replace('#include <opaque_fragment>', `vec3 V0=normalize(vViewPosition);float borda=1.-abs(dot(V0,normal)),topo=clamp(normal.y*.75+.4,0.,1.);
        float lado=0.;
        #if NUM_DIR_LIGHTS > 0
        lado=smoothstep(-.15,.35,dot(normalize(normal.xz+1e-4),normalize(directionalLights[0].direction.xz+1e-4)));
        #endif
        ${pedra ? PEDRA.luz.replace('vec3(.31,.335,.4)', fosco ? 'vec3(.5,.495,.54)' : 'vec3(.31,.335,.4)').replace('TOPO', fosco ? 'vec3(1.62,1.59,1.53)' : patina ? 'vec3(1.5,1.45,1.36)' : polido ? 'vec3(1.46,1.46,1.44)' : mix ? 'vec3(1.72,1.7,1.55)' : 'vec3(1.95,1.88,1.76)') + (patina ? PATINA.luz : polido ? POLIDO : '') : CERAMICA.luz}
        outgoingLight+=diffuseColor.rgb*${fosco ? 'vec3(.14,.15,.22)' : 'uSombra'}*(1.-topo);
        #ifdef USE_MAP
        outgoingLight=mix(outgoingLight,vec3(1.35,.4,.06),.85*uAceso*eJunta);
        if(uAcendeK>.001){float faixaA=uOnda<0.?1.:exp(-pow((vAlt-uOnda)/.22,2.));outgoingLight=mix(outgoingLight,uAcende*(.75+.45*topo),uAcendeK*faixaA*${mix ? 'smoothstep(.25,.7,vMix.x)' : 'step(.5,vRosto)*step(vRosto,1.5)'});}
        #endif
        outgoingLight+=mix(uFrio,uQuente,lado)*smoothstep(.42,.86,borda)*${fosco ? '.26*topo*(1.-.7*vMix.y)' : patina ? '.42*topo*(1.-.6*vMix.y)' : polido ? '.3*topo*(1.-.7*vMix.y)' : mix ? '.8*topo*(1.-.7*vMix.y)' : pedra ? '.8*topo' : '.55*topo'}; // a carne do Séptico é fosca: quase não pega a luz de contorno
        if(uPadrao>7.5)outgoingLight=mix(outgoingLight,uEnergia*1.25+.12,pinta);
        if(uAcabado>.5){${ACABADO}}
        #include <opaque_fragment>`);
  };
  r.customProgramCacheKey = () => 'tinta' + rosto + pedra + mix + !!patina + !!polido + !!fosco; // o texto do shader muda com `rosto` e com a pedra
  return r;
}
/** Contorno a tinta: casca invertida. `forte` fica recuada e só aparece na silhueta; a fina marca a divisão das placas. */
const traco = (min, k, max, recuo, cor = 0x0c0e18) => {
  const m = new T.MeshBasicMaterial({ color: cor, side: T.BackSide, fog: false });
  m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 suave;').replace('#include <begin_vertex>', `float dist=-(modelViewMatrix*vec4(0.,1.3,0.,1.)).z;vec3 transformed=position+suave*clamp(dist*${k},${min},${max});`).replace('#include <project_vertex>', `#include <project_vertex>\nvec4 atras=projectionMatrix*vec4(mvPosition.xyz-vec3(0.,0.,${recuo}),1.);gl_Position.z=atras.z/atras.w*gl_Position.w;`); };
  m.customProgramCacheKey = () => 'traco' + [min, k, max, recuo]; return m;
};
const TRACO_FINO = traco('.004', '.0013', '.016', '.0'), TRACO_FORTE = traco('.0085', '.0034', '.038', '.3');
/** Halo das fendas: casca macia somada à cena. */
function halo(c, raio) {
  const m = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false });
  m.onBeforeCompile = (s) => { s.uniforms.uEnergia = c.energia; s.uniforms.uForca = c.forca;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 suave;varying vec3 vS,vP;').replace('#include <begin_vertex>', `vec3 transformed=position+suave*${raio};`).replace('#include <beginnormal_vertex>', 'vec3 objectNormal=suave;').replace('#include <fog_vertex>', '#include <fog_vertex>\nvec3 oN=suave;\n#ifdef USE_SKINNING\noN=(skinMatrix*vec4(oN,0.)).xyz;\n#endif\nvS=normalize(normalMatrix*oN);vP=mvPosition.xyz;');
    s.vertexShader = s.vertexShader.replace('#include <skinbase_vertex>', '#include <skinbase_vertex>').replace('#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )', '#if 1');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vS,vP;uniform vec3 uEnergia;uniform float uForca;').replace('#include <opaque_fragment>', 'float q=max(0.,dot(normalize(vS),normalize(-vP)));gl_FragColor=vec4(uEnergia*pow(q,2.)*.5*uForca,1.);'); };
  m.customProgramCacheKey = () => 'halo' + raio; return m;
}

export class Boneco {
  constructor(modelo, visual, acoes) {
    this.modelo = modelo; this.acoes = acoes; this.armadura = 0;
    this.raiz = new T.Group();       // posição e direção no mundo
    this.corpo = clonar(modelo.cena); // ajustes de altura e queda
    this.raiz.add(this.corpo);
    this.pecas = {}; this.brilho = 0; this.carga = 0;
    this.cor = { frio: { value: new T.Color(0.3, 0.52, 0.66) }, quente: { value: new T.Color(1, 0.74, 0.46) }, rosto: { value: new T.Color() }, sombra: { value: new T.Color(0.02, 0.2, 0.3) }, energia: { value: new T.Color('#35e0ff') }, forca: { value: 1 }, junta: { value: new T.Color('#9a5f46') }, relevo: { value: modelo.pose ? 1 : 0 }, aceso: { value: 0 }, acende: { value: new T.Color('#46e4ff') }, acendeK: { value: 0 }, onda: { value: -1 }, patina: modelo.patina, polido: modelo.polido, fosco: modelo.fosco, padrao: { value: 0 }, tinta2: { value: new T.Color(COR_PINTURA) }, acabado: { value: 0 }, pressao: { value: 0 } };
    const malhas = [];
    this.corpo.traverse((o) => { if (o.isSkinnedMesh) malhas.push(o); });
    const esqueleto = this.esqueleto = malhas.find((m) => m.userData.slot === 'corpo').skeleton;
    for (const m of malhas) {
      m.bind(esqueleto, m.bindMatrix); // um esqueleto só para todas as peças
      let no = m; while (!no.userData.slot) no = no.parent;
      const { slot, opcao } = no.userData, zona = m.material.name, padrao = m.material.color.clone();
      const filha = (mat, ordem = 0) => { const c = new T.SkinnedMesh(m.geometry, mat); c.frustumCulled = false; c.renderOrder = ordem; c.bind(esqueleto, m.bindMatrix); m.add(c); return c; };
      m.frustumCulled = false;
      if (slot === 'fendas') { m.material = new T.MeshBasicMaterial({ fog: false }); filha(halo(this.cor, modelo.patina ? '.009' : '.02'), 2); }
      else if (zona === 'tinta') m.material = TINTA;
      else { m.material = tinta(m, zona, this.cor); m.castShadow = m.receiveShadow = true; filha(TRACO_FINO); if (slot !== 'capa') filha(TRACO_FORTE); }
      const peca = ((this.pecas[slot] ??= {})[opcao] ??= { nos: [], zonas: {}, info: no.userData });
      peca.nos.push(no); peca.zonas[zona] = { mat: m.material, padrao };
    }
    if (modelo.pose) this.acoes = { ...acoes, pose: { dur: Infinity, folha: Object.fromEntries(Object.entries(modelo.pose).map(([n, q]) => [n, new T.Quaternion(...q)])) } }; // parado no menu: a pose da folha de referência
    // ossos: guarda a pose T e as conversões para girar cada osso nos eixos do personagem
    this.ossos = {}; this.corpo.updateMatrixWorld(true);
    this.corpo.traverse((o) => {
      if (!/^(mixamorig|Capa\d|Rabo\d|Pano[FT])/.test(o.name)) return;
      const n = o.name.replace(/^mixamorig:?/, ''), pai = o.parent.getWorldQuaternion(new T.Quaternion());
      this.ossos[n] = { o, pre: pai.clone().invert(), pos: pai.multiply(o.quaternion), alvo: new T.Quaternion(), aberto: o.quaternion.clone() };
    });
    this.lista = Object.entries(this.ossos); this.pressao = 0;
    this.rodas = Object.entries(modelo.rodas || {}).map(([n, [x, y, z, v]]) => { const o = this.corpo.getObjectByName(n); return { o, eixo: new T.Vector3(x, y, z), v, a: Math.random() * 6, aberto: o.quaternion.clone() }; }); this.giroRodas = 0; // engrenagens das juntas
    const agulha = this.corpo.getObjectByName('Ponteiro'); this.agulha = agulha && { o: agulha, aberto: agulha.quaternion.clone() };
    this.sk = new Esqueleto(Object.fromEntries(['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', ...['Left', 'Right'].flatMap((l) => ['Shoulder', 'Arm', 'ForeArm', 'Hand', 'UpLeg', 'Leg', 'Foot', 'ToeBase'].map((n) => l + n))].map((n) => [n, this.ossos[n].o.getWorldPosition(new T.Vector3())])), modelo.volume ??= volumes(malhas.find((m) => m.userData.slot === 'corpo'), esqueleto));
    modelo.dedos ??= alcances(malhas.find((m) => m.userData.slot === 'corpo'), esqueleto, this.sk); for (const l of ['Left', 'Right']) this.sk.braco[l].ponta = modelo.dedos[l];
    if (!modelo.medidas) {
      const e = malhas.find((m) => { let n = m; while (n && !n.userData.slot) n = n.parent; return n?.userData.slot === 'escudo'; }); // o meio da face do escudo, para o brasão
      if (e) {
        const p = e.geometry.attributes.position, I = e.geometry.index, m = {}, a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(); // a maior chapa virada para fora
        for (let i = 0; i < I.count; i += 3) { a.fromBufferAttribute(p, I.getX(i)); b.fromBufferAttribute(p, I.getX(i + 1)); c.fromBufferAttribute(p, I.getX(i + 2)); const g = a.clone().add(b).add(c).divideScalar(3), n = b.sub(a).cross(c.sub(a)), s = n.length(); if (n.y < 0.5 * s) continue; n.divideScalar(s); const k = m[n.toArray().map((x) => x.toFixed(1))] ??= { s: 0, g: new T.Vector3(), n: new T.Vector3() }; k.s += s; k.g.addScaledVector(g, s); k.n.addScaledVector(n, s); }
        const f = Object.values(m).sort((x, y) => y.s - x.s)[0]; this.sk.escudoFace = { o: f.g.divideScalar(f.s), n: f.n.normalize() };
      }
      modelo.medidas = medir(malhas.find((m) => m.userData.slot === 'corpo'), esqueleto, this.sk);
    }
    this.vivos = [];
    this.estilo = this.acoes.estilo; this.sk.fixo = this.estilo.fixo; this.sk.escudo = this.estilo.escudo; this.canais = new Float32Array(N); this.gait = new Float32Array(N); this.emenda = new Emenda(); this.molas = new Molas(); this.pes = new Pes(); this.quer = { Left: {}, Right: {} }; this.miras = {}; this.lider = 0; this.raio = 0.64; this.nLargo = 1;
    const trilhas = modelo.clipe.tracks.filter((t) => t.name.endsWith('.quaternion')).map((t) => ({ osso: this.ossos[t.name.split('.')[0].replace(/^mixamorig:?/, '')], f: t.createInterpolant() })).filter((t) => t.osso);
    for (const { osso, f } of trilhas) osso.fechado = new T.Quaternion().fromArray(f.evaluate(0)); // da animação do arquivo só interessam os dedos: o punho fechado
    this.solas = ['LeftFoot', 'LeftToeBase', 'LeftToe_End', 'RightFoot', 'RightToeBase', 'RightToe_End'].map((n) => { const o = this.ossos[n].o; return { o, y: Math.max(0, o.getWorldPosition(new T.Vector3()).y) + (/Foot/.test(n) || modelo.pose ? 0 : 0.02) }; });
    this.dedos = this.lista.filter(([n]) => /Hand(Index|Middle|Ring|Pinky|Thumb)[123]$/.test(n)).map(([n, o]) => [o, n.startsWith('Left') ? 'Left' : 'Right']); for (const [o] of this.dedos) o.fechado ??= o.aberto;
    this.pano = { x: 6, vx: 0, z: 0, vz: 0 }; this.giroAntes = 0;
    this.tique = null; this.incha = 0; this.erica = 0; this.giroCorpo = 0; this.recuo = 0;
    const solto = (n) => { const o = this.corpo.getObjectByName(n); return o && { o, aberto: o.quaternion.clone(), eixo: new T.Vector3(1, 0, 0).applyQuaternion(o.getWorldQuaternion(new T.Quaternion()).invert()) }; }; // osso que balança em volta do eixo lateral do personagem
    this.tassetas = ['Left', 'Right'].map((l) => { const t = solto(l + 'Tasseta'); return t && { ...t, l, a: 0 }; }).filter(Boolean); this.espinhos = ['Espinhos1', 'Espinhos2', 'Espinhos3'].map(solto).filter(Boolean);
    this.fio = modelo.fio && Object.fromEntries(['Left', 'Right'].map((l) => { const o = this.corpo.getObjectByName(l + 'Lamina'), m = o.matrixWorld.clone().invert(); return [l, { o, p: modelo.fio[l].map((k) => new T.Vector3(...k).applyMatrix4(m)) }]; })); // o fio de cada lâmina: base, meio e ponta
    this.canos = ['Left', 'Right'].map((l) => this.corpo.getObjectByName(l + 'Cano')).filter(Boolean).map((o, i) => ({ l: i ? -1 : 1, ...solto(o.name) })); this.tombo = 0; // escapamentos: inclinam para trás no impulso
    this.bocas = modelo.bocas && modelo.bocas.canos.map(([x, y, z, a, b, c], i) => { const o = this.canos[i].o, m = o.matrixWorld.clone().invert(); return { o, p: new T.Vector3(x, y, z).applyMatrix4(m), d: new T.Vector3(a, b, c).transformDirection(m) }; }); // por onde sai o vapor
    this.t = Math.random() * 9; this.fase = 0; this.vel = 0; this.angulo = 0; this.pesoAr = 0; this.pesoAcao = 0; this.andaP = 0; this.trocou = 0; this.volta = 0; this.cambota = 0;
    this.acao = null; this.tAcao = 0; this.ritmo = 1; this.luta = 0; this.pesoLuta = 0;
    this.vestir(visual);
  }

  /** visual = { slot: { op: id|null, cor: '#hex'|null }, metal, pele, rosto, energia: '#hex' } */
  vestir(visual) {
    this.visual = visual; const c = this.cor; for (const slot in this.modelo.enfeites || {}) if (visual[slot]?.op) this.enfeita(slot, visual[slot].op);
    c.padrao.value = Math.max(0, PINTURAS.findIndex((p) => p[0] === visual.pintura?.op) + 1); c.tinta2.value.set(visual.pintura?.cor || COR_PINTURA); c.acabado.value = Math.max(0, ACABAMENTOS.findIndex((p) => p[0] === visual.acabamento));
    c.rosto.value.set(visual.rosto || visual.pele); if (visual.energia) c.energia.value.set(visual.energia); if (visual.junta) c.junta.value.set(visual.junta);
    if (visual.contra) { c.frio.value.set(visual.contra[0]); c.quente.value.set(visual.contra[1]); c.sombra.value.set(visual.contra[2]); }
    for (const [slot, ops] of Object.entries(this.pecas)) for (const [id, p] of Object.entries(ops)) {
      const v = visual[slot] || {};
      let mostra = slot === 'corpo' || slot === 'tracos' || v.op === id;
      if (slot === 'cabelo' && visual.elmo?.op) mostra = false; // elmo cobre o cabelo
      if (slot === 'fendas') mostra = !visual.peito?.op && !visual.pernas?.op; // a roupa cobre as fendas
      p.nos.forEach((n) => { n.visible = mostra; }); p.mostra = mostra;
      for (const [zona, z] of Object.entries(p.zonas)) {
        if (zona === 'tinta') continue;
        const cor = slot === 'corpo' ? visual.pele : slot === 'fendas' ? visual.energia : zona === 'principal' ? v.cor || (p.info.pele && visual[p.info.pele === true ? 'pele' : p.info.pele]) : zona === 'pano' ? v.cor : zona === 'energia' ? visual.energia : zona === 'metal' && !p.info.enfeite ? visual.metal : null;
        z.mat.color.copy(cor ? new T.Color(cor) : z.padrao); if (zona === 'energia') z.mat.color.lerp(CLARO, 0.3);
        if (slot === 'fendas') this.miolo = { mat: z.mat, base: z.mat.color.clone() };
      }
    }
  }

  /** Monta um enfeite na primeira vez em que ele é usado; daí em diante é uma peça como as outras. */
  enfeita(slot, op) {
    const def = this.modelo.enfeites[slot].find((d) => d.op === op); if (!def || this.pecas[slot]?.[op]) return;
    const zonas = {}, ossos = this.esqueleto.bones, cor = { ...CORES, ...(def.cor ? { principal: def.cor } : {}), ...(def.metal ? { metal: def.metal } : {}), ...(def.pano ? { pano: def.pano } : {}) };
    const osso = (n) => { const i = ossos.findIndex((b) => b.name.replace(/^mixamorig:?/, '') === n); return { o: ossos[i], inversa: this.esqueleto.boneInverses[i] }; };
    const malha = (zona, geo) => {
      prepara(geo); const z = zonas[zona] ??= { mat: null, padrao: new T.Color(cor[zona]) }; let m;
      if (zona === 'energia') { m = new T.Mesh(geo, z.mat ??= new T.MeshBasicMaterial({ fog: false })); const h = new T.Mesh(geo, halo(this.cor, '.022')); h.renderOrder = 2; m.add(h, new T.Mesh(geo, TRACO_FINO)); }
      else { m = new T.Mesh(geo, z.mat ??= tinta({ material: new T.MeshBasicMaterial({ color: cor[zona] }), geometry: geo }, zona, { ...this.cor, relevo: { value: 0 }, padrao: { value: 0 } })); m.castShadow = m.receiveShadow = true; m.add(new T.Mesh(geo, TRACO_FINO), new T.Mesh(geo, TRACO_FORTE)); }
      return m;
    };
    const { nos, vivos } = montar(def, this.modelo.medidas, osso, malha), info = { slot, opcao: op, rotulo: def.rotulo, enfeite: true, pele: def.pele ?? !def.cor };
    const peca = (this.pecas[slot] ??= {})[op] = { nos, zonas, info, vivos }; for (const v of vivos) this.vivos.push({ ...v, peca });
  }

  fazer(nome, ritmo = 1) {
    const a = this.acoes[nome]; if (!a) throw new Error('sem ação: ' + nome);
    this.acao = a; this.nomeAcao = nome; this.tAcao = a.comeca || 0; this.ritmo = ritmo; this.saindo = false; this.freou = false; this.salpico = false;
    this.trocou = a.rapido || (a.cronometrado ? limita(3 / a.acerto[0], 15, 55) : 22);
  }
  soltar() { if (!this.saindo) this.trocou = 12; this.saindo = true; }
  /** Gesto curto somado ao que ele estiver fazendo. */
  gesto(nome) { this.tique = { ...GESTOS[nome], t: 0 }; }
  /** Acende a zona de destaque (bronze, ácido, carmesim) por um instante. `onda`: o brilho sobe da lombar à nuca. */
  acender(cor, k = 1, onda = false) { this.cor.acende.value.set(cor); this.cor.acendeK.value = k; this.ondaT = onda ? 0 : null; this.cor.onda.value = onda ? 1.2 : -1; }
  /** Volta ao zero sem emenda: usado quando o lutador aparece em outro lugar. */
  zera() { Object.assign(this, { acao: null, nomeAcao: null, pesoAcao: 0, saindo: false, brilho: 0, carga: 0, tique: null, incha: 0, erica: 0, tombo: 0, acendeFixo: false, lado: 0, segura: null, vel: 0, pesoAr: 0, noAr: false, freou: false, andaP: 0, trocou: 0, volta: 0, cambota: 0 }); this.emenda.zera(); this.molas.zera(); this.pes.zera(); this.cor.acendeK.value = 0; }
  /** Já caiu: o tombo recomeça do instante em que as costas batem no chão. */
  deita() { this.tAcao = Math.max(this.tAcao, this.acao?.bate || 0); this.molas.chuta('qy', -1.1); this.molas.chuta('hi', 90); }

  /** O corpo sente a pancada. `x`, `z`: sentido dela nos eixos do personagem (−1 a 1); `f`: força; `alto`: 'cabeca' | 'barriga' | 'perna'. */
  sente(x, z, f, alto) {
    const m = this.molas, k = f / (this.estilo.massa || 1);
    if (alto === 'perna') { m.chuta('qt', x * 90 * k); m.chuta('qy', -0.9 * k); m.chuta('tt', -x * 120 * k); m.chuta('ti', 60 * k); }
    else if (alto === 'barriga') { m.chuta('ti', 170 * k * (z < 0 ? 1 : -1)); m.chuta('hi', 120 * k); m.chuta('qz', z * 0.7 * k); m.chuta('tg', x * 110 * k); m.chuta('Lel', -160 * k); m.chuta('Rel', -160 * k); }
    else { m.chuta('hi', (z < 0 ? -230 : 200) * k); m.chuta('hg', x * 260 * k); m.chuta('ht', -x * 190 * k); m.chuta('ti', z * 110 * k); m.chuta('tg', x * 120 * k); m.chuta('Lel', 120 * k); m.chuta('Rel', 90 * k); }
  }

  /** Voltas completas do corpo: `giro` em volta de si mesmo e `mortal` por cima da cabeça. Terminam de frente para o alvo; se o golpe é interrompido no meio, o que faltava se desfaz. */
  voltas(dt) {
    const a = this.acao && !this.saindo ? this.acao : null, t = this.tAcao, TAU = Math.PI * 2, resto = (x) => { x = Math.atan2(Math.sin(x), Math.cos(x)) * Math.exp(-15 * dt); return Math.abs(x) < 0.01 ? 0 : x; };
    if (a?.giro && a.cronometrado) { const x = limita(t / (a.acerto[0] * 1.04), 0, 1), k = x < 0.2 ? 0 : (x - 0.2) / 0.8; this.volta = TAU * k * k * (3 - 2 * k) * Math.sign(a.giro); } else if (a?.girando) this.volta = TAU * suave((t - a.girando[0]) / (a.girando[1] - a.girando[0])); else this.volta = resto(this.volta);
    if (a?.mortal) this.cambota = TAU * suave((t - a.janela[0]) / (a.janela[1] - a.janela[0])) * Math.sign(a.mortal); else this.cambota = resto(this.cambota);
    if (Math.abs(this.volta) > TAU - 1e-4) this.volta = 0; if (Math.abs(this.cambota) > TAU - 1e-4) this.cambota = 0;
  }

  /** e = { vel, angulo (direção do passo em relação à frente), noChao, vy, vmax, alvo (boneco do rival), chao } */
  atualizar(dt, e) {
    this.t += dt; const s = this, c = s.canais, E = s.estilo, A = s.acoes, sk = s.sk;
    s.vel += (e.vel - s.vel) * Math.min(1, dt * 14);
    let da = e.angulo - s.angulo; da = Math.atan2(Math.sin(da), Math.cos(da)); s.angulo += da * Math.min(1, dt * 13);
    if (s.noAr && e.noChao) { const q = limita(-(s.vyAntes || 0) / 9, 0, 1.4); s.molas.chuta('qy', -2.6 * q); s.molas.chuta('ti', 130 * q); s.trocou ||= 18; } s.noAr = !e.noChao; s.vyAntes = e.vy;
    s.pesoAr += ((e.noChao ? 0 : 1) - s.pesoAr) * Math.min(1, dt * (e.noChao ? 22 : 18)); if (s.pesoAr < 0.004) s.pesoAr = 0;
    s.pesoLuta += (s.luta - s.pesoLuta) * Math.min(1, dt * 7);

    if (s.acao) { s.tAcao += dt * s.ritmo; if (s.tAcao >= s.acao.dur && !s.saindo) { s.saindo = true; s.trocou = 13; } } // antes de tudo: a emenda precisa saber para qual pose vai
    // 1. parado: entre a postura relaxada e a guarda, respirando
    for (let i = 0; i < N; i++) c[i] = mistura(A.parado[i], A.guarda[i], s.pesoLuta);
    // a ação só ocupa o corpo todo se não puder andar junto com ela
    const ativa = s.acao && !s.saindo ? s.acao : null, inteira = ativa && !ativa.anda;
    // 2. passos
    const quer = inteira && !ativa.corre ? 0 : suave((s.vel - 0.25) / 0.7) * (1 - s.pesoAr); s.andaP += (quer - s.andaP) * Math.min(1, dt * 15); const anda = s.andaP < 0.01 ? 0 : s.andaP, corre = limita((s.vel - 1.9) / ((e.vmax || 6) * 0.94 - 1.9), 0, 1); s.corre = corre * anda;
    E.respira?.(c, s.t, (1 - anda * 0.85) * (inteira ? 0.25 : 1), s);
    const P = E.passada, passo = sk.L * mistura(P.curta, P.longa, corre) * (1 - 0.3 * Math.abs(Math.sin(s.angulo)) - (Math.cos(s.angulo) < -0.2 ? 0.14 : 0)); if (anda) { s.fase = (s.fase + dt * Math.max(s.vel, 0.5) / passo * Math.PI * 2) % (Math.PI * 2); } else s.fase = s.lider || 0;
    let gd = null; if (anda) {
      const g = s.gait; g.set(c); gd = passada(g, sk, P, { passo: passo / sk.L, ang: s.angulo, fase: s.fase, corre, guarda: c }); const fr = Math.max(0, Math.cos(s.angulo)), solta = corre * fr * (ativa?.anda ? 0 : 1);
      P.bracos(g, gd, { corre, fr, solta, guarda: c, t: s.t }); for (let i = 0; i < N; i++) if (!ativa || ehBaixo(i) || ativa.corre) c[i] = mistura(c[i], g[i], anda);
    }
    // 3. ar
    if (s.pesoAr > 0 && !inteira) { const cai = limita(0.5 - e.vy / 8, 0, 1); for (let i = 0; i < N; i++) if (!ativa || ehBaixo(i)) c[i] = mistura(c[i], mistura(A.sobe[i], A.desce[i], cai), s.pesoAr); }
    // 4. ação
    if (s.acao) {
      s.pesoAcao += ((s.saindo ? 0 : 1) - s.pesoAcao) * Math.min(1, dt * (s.saindo ? 10 : 30)); if (s.saindo && s.pesoAcao < 0.02) { s.acao = null; s.pesoAcao = 0; }
      else if (!s.saindo && s.acao.curva) {
        const a = s.acao, l = a.laco, t = l && s.tAcao > l[1] ? l[0] + (s.tAcao - l[0]) % (l[1] - l[0]) : s.tAcao, g = le(a.curva, t, a.atraso, s.gait), livre = a.anda ? 1 - Math.max(anda, s.pesoAr) : 1;
        for (let i = 0; i < N; i++) c[i] = ehBaixo(i) ? mistura(c[i], g[i], a.corre ? 1 - anda : livre) : g[i];
        if (a.anda && anda) c[I.qy] -= Math.max(0, A.guarda[I.qy] - g[I.qy]) * anda;
        // golpe pesado: a sobra do movimento balança o corpo quando ele freia
        if (a.cronometrado && !s.freou && s.tAcao >= a.acerto[0]) { s.freou = true; const f = (a.forte ? 1 : 0.45) * (E.sobra ?? 1); s.molas.chuta('qy', -0.5 * f); s.molas.chuta('ti', 34 * f); s.molas.chuta('hi', -40 * f); }
      }
    }
    // 5. emenda com a pose anterior e molas
    if (s.trocou) { s.emenda.troca(c, s.trocou); s.trocou = 0; } s.emenda.passo(dt, c); s.molas.passo(dt, c, E.mola?.[0], E.mola?.[1]); c[I.qt] += (s.lado || 0) * 40; c[I.tt] += (s.lado || 0) * 26;

    // 6. pés: cada um fica onde pisou
    s.voltas(dt); const volta = s.volta, ry = s.raiz.rotation.y + volta, co = Math.cos(ry), si = Math.sin(ry), px = s.raiz.position.x, pz = s.raiz.position.z, solo = -s.raiz.position.y, solta = s.pesoAr > 0.02 || anda > 0.35 || !!volta || !!s.cambota || (inteira && s.acao.solto) || s.raiz.position.y > 0.02;
    for (const [l, k, sg] of [['Left', 'E', 1], ['Right', 'D', -1]]) { const p = sk.pisa(c, l, v), q = s.quer[l]; q.x = px + p.x * co + p.z * si; q.z = pz - p.x * si + p.z * co; q.a = ry / RAD + sg * c[I[k + 'a']]; q.livre = solta || c[I[k + 'w']] > 0.03 || c[I[k + 'y']] > 0.03; }
    const bate = inteira && s.acao.cronometrado; s.pes.passo(dt, s.quer, { limite: (bate || inteira ? 0.07 : 0.13) * sk.L, T: bate ? 0.085 / Math.max(1, s.ritmo) : E.passoT || 0.17, alto: bate ? 0.07 : E.passoAlto || 0.12 }); if (s.pes.pisou) s.lider = s.pes.pisou === 'Left' ? 0 : Math.PI;
    const plantado = {}; for (const l of ['Left', 'Right']) { const f = s.pes.p[l]; if (f.livre > 0.99) continue; const q = s.quer[l], x = mistura(f.x, q.x, f.livre) - px, z = mistura(f.z, q.z, f.livre) - pz; plantado[l] = { x: x * co - z * si, z: x * si + z * co, y: f.y, a: f.a - ry / RAD }; }

    // 7. olhos no rival; o golpe vai até o corpo dele
    let olhar = null; const r = e.alvo, membros = [sk.braco.Left, sk.braco.Right, sk.perna.Left, sk.perna.Right]; for (const m of membros) m.quer = 0;
    if (r) {
      const b = r.sk.P.Head, dest = pa.copy(b).applyQuaternion(r.raiz.quaternion).add(r.raiz.position), eu = pb.copy(sk.P.Head).applyAxisAngle(EIXO_Y, ry).add(s.raiz.position); olhar = pc.copy(dest).sub(eu).applyAxisAngle(EIXO_Y, -ry); if (olhar.lengthSq() < 0.04) olhar = null;
      if (bate && s.acao.alvo && s.acao.membro && s.acao.mira !== false) {
        const a = s.acao, [t0, t1] = a.acerto, t = s.tAcao, km = t < t0 ? suave((t - t0 * 0.62) / (t0 * 0.38)) : t < t1 ? 1 : 1 - suave((t - t1) / 0.12);
        if (km > 0.01) for (const l of a.membro === 'Ambos' ? ['Left', 'Right'] : a.membro === 'Pe' ? [a.lado] : /Left|Right/.test(a.membro) ? [a.membro] : []) {
          const pe = a.membro === 'Pe', lim = pe ? sk.perna[l] : sk.braco[l], de = sk.P[l + (pe ? 'UpLeg' : 'Arm')], m = (s.miras[l] ??= new T.Vector3()); m.copy(r.sk.P[{ cabeca: 'Head', peito: 'Spine2', barriga: 'Spine', perna: 'LeftLeg', ombros: l === 'Left' ? 'RightArm' : 'LeftArm' }[a.alvo]]).applyQuaternion(r.raiz.quaternion).add(r.raiz.position).sub(s.raiz.position).applyAxisAngle(EIXO_Y, -ry);
          if (a.alvo === 'cabeca') m.y += 0.06; const d = Math.hypot(m.x - de.x, m.z - de.z) || 1, para = r.raio * (a.alvo === 'cabeca' ? 0.62 : 0.8) + (!pe && E.ponta?.[l] || 0); if (d > lim.L * 1.55 || m.z < 0.1) continue;
          const alcance = Math.min(d - para, lim.L * 0.97) / d; m.x = de.x + (m.x - de.x) * alcance; m.z = de.z + (m.z - de.z) * alcance; if (Math.abs(m.y - de.y) > lim.L * 0.75) m.y = de.y + Math.sign(m.y - de.y) * lim.L * 0.75;
          if (a.arco && !a.reto) { const at = pe ? sk.pes[l] : sk.maos[l]; m.x = at.x; m.z = at.z; } // golpe em arco: só acerta a altura
          lim.mira = m; lim.quer = km * (a.arco && !a.reto ? 0.7 : 0.85);
        }
      }
      if (s.segura) for (const l of s.acao?.maos ? [s.acao.maos === 'L' ? 'Left' : 'Right'] : ['Left', 'Right']) { const m = (s.miras[l] ??= new T.Vector3()); m.copy(r.sk.P[l === 'Left' ? 'RightArm' : 'LeftArm']); m.y += s.segura.y || 0; m.applyQuaternion(r.raiz.quaternion).add(r.raiz.position).sub(s.raiz.position).applyAxisAngle(EIXO_Y, -ry); sk.braco[l].mira = m; sk.braco[l].quer = s.segura.k ?? 0.8; } // agarrão: as mãos ficam nos ombros dele
    }
    for (const m of membros) { m.km = (m.km || 0) + (m.quer - (m.km || 0)) * Math.min(1, dt * (m.quer > (m.km || 0) ? 45 : 22)); if (m.km < 0.01) m.km = 0; if (!m.km) m.mira = null; } // solta aos poucos: a mão não salta do ombro dele
    sk.resolve(c, { olhar, plantado, chao: s.cambota ? -9 : solo });
    for (const n of RESOLVIDOS) { const o = s.ossos[n]; if (o) o.alvo.copy(o.pre).multiply(sk.local(n, tmp)).multiply(o.pos); }

    // 8. por cima: pose da folha de referência (no menu), dedos, gestos e o que balança
    const folha = ativa?.folha; s.pesoFolha = folha ? (s.pesoFolha ?? 1) + (1 - (s.pesoFolha ?? 1)) * Math.min(1, dt * 9) : Math.max(0, (s.pesoFolha || 0) - dt * 7); if (folha) s.folha = folha;
    if (s.pesoFolha > 0.002) { const w = suave(s.pesoFolha); for (const n in s.folha) { const o = s.ossos[n]; if (o && !/Hand.+\d$/.test(n)) o.alvo.slerp(q2.copy(o.pre).multiply(s.folha[n]).multiply(o.pos), w); } const o = Math.sin(s.t * 1.7); s.soma('Spine1', Q(-0.9 * o * w)); s.soma('Head', Q(0.7 * o * w)); s.soma('LeftShoulder', Q(0, 0, 1.1 * o * w)); s.soma('RightShoulder', Q(0, 0, -1.1 * o * w)); }
    for (const [o, l] of s.dedos) o.alvo.copy(o.fechado).slerp(o.aberto, limita(1 - c[I[(l === 'Left' ? 'L' : 'R') + 'm']] + (l === 'Right' ? s.garra || 0 : 0) * 0.5, 0, 1)); s.garra = 0;
    s.incha = Math.max(0, s.incha - dt * 0.4); if (s.tique) { s.tique.t += dt; const k = s.tique.t / s.tique.dur; if (k >= 1) s.tique = null; else s.tique.f(k, (n, x, y, z) => s.soma(n, Q(x, y, z)), s); }
    s.balancar(dt, e);
    for (const [, o] of s.lista) o.o.quaternion.copy(o.alvo);
    if (s.incha > 0 || s.inchado) { s.inchado = s.incha > 0; for (const l of ['LeftArm', 'RightArm']) s.ossos[l].o.scale.setScalar(1 + s.incha); }
    // espinhos dorsais: eriçam 12% na preparação das habilidades de ácido e respiram com o corpo
    if (s.espinhos.length) { s.ericado = (s.ericado || 0) + (s.erica - (s.ericado || 0)) * Math.min(1, dt * 14); s.espinhos.forEach((q, i) => { q.o.scale.setScalar(1 + s.ericado * 0.12 + Math.sin(s.t * 3.4 - i * 0.7) * 0.008); q.o.quaternion.copy(q.aberto).multiply(tmp.setFromAxisAngle(q.eixo, -s.ericado * (3 + i * 2) * RAD)); }); }
    // escapamentos: inclinam para trás no impulso
    if (s.canos.length) { s.inclina = (s.inclina || 0) + (s.tombo - (s.inclina || 0)) * Math.min(1, dt * 16); for (const q of s.canos) q.o.quaternion.copy(q.aberto).multiply(tmp.setFromAxisAngle(q.eixo, -(s.inclina * 5 + Math.sin(s.t * 31) * 0.35 * Math.min(1, s.giroRodas / 4)) * RAD)); }
    if (s.ondaT != null) { s.ondaT += dt; s.cor.onda.value = 1.2 + s.ondaT * 5.2; if (s.ondaT > 0.34) { s.ondaT = null; s.cor.acendeK.value = 0; s.cor.onda.value = -1; } } else if (!s.acendeFixo) s.cor.acendeK.value *= Math.exp(-5 * dt);

    // engrenagens: devagar no repouso; aceleram com o passo, o golpe e a pressão
    if (s.rodas.length) { s.giroRodas += (0.7 + s.vel * 0.55 + s.pesoAcao * (s.nomeAcao === 'pose' ? 0 : 5) + s.pressao * 1.6 - s.giroRodas) * Math.min(1, dt * 7); for (const q of s.rodas) { q.a += dt * q.v * s.giroRodas; q.o.quaternion.copy(q.aberto).multiply(tmp.setFromAxisAngle(q.eixo, q.a)); } }
    if (s.agulha) { const c = s.cor.pressao; c.value += (s.pressao / 3 - c.value) * Math.min(1, dt * 8); s.agulha.o.quaternion.copy(s.agulha.aberto).multiply(tmp.setFromAxisAngle(EIXO_Z, -c.value * 2.6 - Math.sin(s.t * (9 + c.value * 30)) * (0.02 + c.value * 0.07))); } // o ponteiro sobe com a pressão e treme

    for (const e of s.vivos) if (e.peca.mostra) e.f(e.o, s.t, s, dt); // enfeites que balançam, giram e flutuam

    // 9. a bacia vai para o lugar dela; na pose da folha, o pé mais baixo encosta no chão
    s.corpo.rotation.set(s.cambota, volta, 0, 'YXZ'); s.corpo.position.copy(sk.P.Hips).applyAxisAngle(EIXO_Y, volta).sub(v.copy(sk.r.Hips).applyEuler(s.corpo.rotation)); if (s.pesoFolha > 0.002) s.corpo.position.lerp(v.set(0, s.yFolha || 0, 0), suave(s.pesoFolha));
    s.raiz.updateMatrixWorld(true);
    if (s.pesoFolha > 0.99) { let baixo = Infinity; for (const p of s.solas) baixo = Math.min(baixo, v.setFromMatrixPosition(p.o.matrixWorld).y - s.raiz.position.y - p.y); s.yFolha = (s.yFolha || 0) - baixo; s.corpo.position.y -= baixo; s.raiz.updateMatrixWorld(true); }

    // clarão ao levar dano; as fendas pulsam e acendem com a carga
    s.brilho = Math.max(0, s.brilho - dt * 9); s.carga = Math.max(0, s.carga - dt * 2.2);
    const clarao = s.corBrilho || BRANCO, forca = 0.85 + Math.sin(s.t * 2.6) * 0.15 + s.carga * 1.6; s.cor.forca.value = forca;
    s.cor.aceso.value += (s.armadura - s.cor.aceso.value) * Math.min(1, dt * 14);
    if (s.miolo) s.miolo.mat.color.copy(s.miolo.base).lerp(CLARO, (s.modelo.pose ? 0.12 : 0.45) + Math.min(0.45, s.carga * 0.45));
    if (s.brilho > 0 || s.aceso) { s.aceso = s.brilho > 0; for (const ops of Object.values(s.pecas)) for (const p of Object.values(ops)) if (p.mostra) for (const m of Object.values(p.zonas)) m.mat.emissive?.copy(clarao).multiplyScalar(s.brilho * 0.2); }
  }

  /** Soma uma rotação, nos eixos do personagem, ao que o osso já ia fazer. */
  soma(n, q) { const o = this.ossos[n]; if (o) o.alvo.premultiply(q2.copy(o.pre).multiply(q).multiply(tmp.copy(o.pre).invert())); }
  /** Capa e rabo de cavalo: molas que ficam para trás no movimento, abrem no giro e sobem na queda. */
  balancar(dt, e) {
    const p = this.pano, h = Math.min(dt, 0.033), ry = this.raiz.rotation.y, g = Math.atan2(Math.sin(ry - this.giroAntes), Math.cos(ry - this.giroAntes)) / Math.max(dt, 0.001); this.giroAntes = ry;
    const ax = limita(5 + e.vel * Math.cos(e.angulo) * 5.5 + (e.noChao ? 0 : -e.vy * 5) + Math.sin(this.t * 2.1) * 2, 0, 75), az = limita(g * 3 - e.vel * Math.sin(e.angulo) * 3, -30, 30);
    p.vx += ((ax - p.x) * 70 - p.vx * 9) * h; p.x = limita(p.x + p.vx * h, 0, 80); p.vz += ((az - p.z) * 60 - p.vz * 8) * h; p.z += p.vz * h;
    const onda = Math.sin(this.t * 7) * Math.min(4, e.vel);
    for (const [n, x, z] of [['Capa1', 0.5, 0.35], ['Capa2', 0.32, 0.4], ['Capa3', 0.25, 0.45], ['Rabo1', 0.5, 0.6], ['Rabo2', 0.4, 0.6]]) {
      const o = this.ossos[n]; if (o) o.alvo.copy(o.pre).multiply(Q(Math.max(0, p.x * x + (n === 'Capa1' ? 0 : onda)), 0, p.z * z)).multiply(o.pos);
    }
    // tanga: cai reta, mas a coxa que sobe empurra o pano para a frente (ou para trás)
    const { PanoF, PanoT } = this.ossos; if (!PanoF && !this.tassetas.length) return;
    const coxa = (n) => { const o = this.ossos[n]; v.set(0, -1, 0).applyQuaternion(tmp.copy(o.pre).invert().multiply(o.alvo).multiply(q2.copy(o.pos).invert())); return Math.atan2(v.z, -v.y) / RAD; };
    const a = coxa('LeftUpLeg'), b = coxa('RightUpLeg');
    for (const q of this.tassetas) { const alvo = Math.max(0, (q.l === 'Left' ? a : b) * 0.8 - 5) + p.x * 0.12; q.a += (alvo - q.a) * Math.min(1, dt * 18); q.o.quaternion.copy(q.aberto).multiply(tmp.setFromAxisAngle(q.eixo, -q.a * RAD)); } // cada tasseta sobe com a coxa do seu lado
    if (!PanoF) return; const f = Math.max(0, Math.max(a, b) * 0.92 - 6), t = Math.max(0, -Math.min(a, b) * 0.9 - 4 + p.x * 0.35), k = Math.min(1, dt * 22);
    p.f = (p.f || 0) + (f - (p.f || 0)) * k; p.t = (p.t || 0) + (t - (p.t || 0)) * k;
    PanoF.alvo.copy(PanoF.pre).multiply(Q(-p.f - onda * 0.5, 0, p.z * 0.3)).multiply(PanoF.pos); PanoT.alvo.copy(PanoT.pre).multiply(Q(p.t + onda * 0.5, 0, p.z * 0.3)).multiply(PanoT.pos);
  }

  /** Trecho do punho ou do pé que bate, no mundo: de `a` (junta) até `b` (ponta). */
  membro(n, a, b) {
    if (n === 'Ambos') n = 'Right';
    if (/Joelho$/.test(n)) { const l = n.startsWith('Left') ? 'Left' : 'Right'; this.osso(l + 'UpLeg', a); this.osso(l + 'Leg', b); a.lerp(b, 0.6); return; }
    if (/Pe$/.test(n)) { const l = n.startsWith('Left') ? 'Left' : 'Right'; this.osso(l + 'Leg', a); this.osso(l + 'ToeBase', b); a.lerp(b, 0.62); b.lerp(a, -0.25); return; }
    if (n === 'Right' && this.modelo.garra) { this.osso('RightHand', a); this.osso(this.modelo.garra, b); b.lerp(a, -0.35); return; }
    this.osso(n + 'ForeArm', a); this.osso(n + 'Hand', b); const x = b.clone().sub(a); a.addScaledVector(x, 0.55); b.addScaledVector(x, 0.45);
  }
  /** Trecho da lâmina de um lado, no mundo: da base (`a`) à ponta (`b`). */
  gume(l, a, b) { const f = this.fio[l], m = f.o.matrixWorld; a.copy(f.p[0]).applyMatrix4(m); b.copy(f.p[2]).applyMatrix4(m); }
  /** Boca de escapamento, no mundo: posição em `p` e sentido do vapor em `d`. */
  boca(b, p, d) { const m = b.o.matrixWorld; p.copy(b.p).applyMatrix4(m); d.copy(b.d).transformDirection(m); return p; }
  osso(n, alvo) { return alvo.setFromMatrixPosition(this.ossos[n].o.matrixWorld); }
}
/** Caixas de colisão do próprio corpo, medidas na malha: peito, barriga e cabeça. As mãos e os cotovelos não entram nelas. */
function volumes(malha, esqueleto) {
  const G = malha.geometry, P = G.attributes.position, J = G.attributes.skinIndex, W = G.attributes.skinWeight, nomes = esqueleto.bones.map((b) => b.name.replace(/^mixamorig:?/, '')), de = { Spine2: 'Spine2', Spine1: 'Spine1', Spine: 'Spine1', Hips: 'Hips', Head: 'Head' }, cx = {};
  for (let i = 0; i < P.count; i++) { let k = 0, m = 0; for (let j = 0; j < 4; j++) { const w = W.getComponent(i, j); if (w > m) { m = w; k = J.getComponent(i, j); } } const n = de[nomes[k]]; if (!n) continue; const b = cx[n] ??= [9, -9, 9, -9, 9, -9], p = [P.getX(i), P.getY(i), P.getZ(i)]; p.forEach((x, a) => { b[a * 2] = Math.min(b[a * 2], x); b[a * 2 + 1] = Math.max(b[a * 2 + 1], x); }); }
  return Object.fromEntries(Object.entries(cx).map(([n, b]) => [n, [n, [0, 1, 2].map((a) => (b[a * 2 + 1] - b[a * 2]) / 2 * (n === 'Head' ? 0.95 : a === 1 ? 1 : 0.92)), [0, 1, 2].map((a) => (b[a * 2 + 1] + b[a * 2]) / 2)]]));
}
/** Quanto a mão aberta (ou a garra) passa do punho, medido na malha. */
function alcances(malha, esqueleto, sk) {
  const G = malha.geometry, P = G.attributes.position, J = G.attributes.skinIndex, W = G.attributes.skinWeight, nomes = esqueleto.bones.map((b) => b.name.replace(/^mixamorig:?/, '')), r = { Left: 0.2, Right: 0.2 }, p = new T.Vector3();
  for (let i = 0; i < P.count; i++) { let k = 0, m = 0; for (let j = 0; j < 4; j++) { const w = W.getComponent(i, j); if (w > m) { m = w; k = J.getComponent(i, j); } } const l = /^(Left|Right)Hand/.exec(nomes[k])?.[1]; if (l) r[l] = Math.max(r[l], p.fromBufferAttribute(P, i).sub(sk.r[l + 'Hand']).dot(sk.braco[l].eixo)); }
  return r;
}
const tmp = new T.Quaternion(), q2 = new T.Quaternion(), v = new T.Vector3(), pa = new T.Vector3(), pb = new T.Vector3(), pc = new T.Vector3(), pt = new T.Vector3(), BRANCO = new T.Color(1, 0.75, 0.6), CLARO = new T.Color(1, 1, 1);
