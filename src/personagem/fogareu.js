// Fogo grande do Guerreiro das Chamas: a bola que estoura e o jorro de lava que sobe do chão.
// Cada face tem uma cor só, como na folha; conforme esfria, o fogo escurece, abre buracos e vira fuligem. A conta é toda da placa de vídeo: uma bola ou um jorro são duas chamadas de desenho (o corpo e o contorno vermelho-escuro).
import * as T from 'three';

const TONS = [['#1d1210', 0], ['#5a1a0c', 0.14], ['#c62f0b', 0.32], ['#ff6f12', 0.5], ['#ffa826', 0.68], ['#ffdc6a', 0.85], ['#fff5c8', 1]].map(([c, t]) => { const k = new T.Color(c); return [`vec3(${[k.r, k.g, k.b].map((x) => x.toFixed(4))})`, t.toFixed(2)]; });
const COMUM = `uniform float uT,uFora;uniform mat3 uTom;varying vec3 vCor;varying float vFura;
vec3 tinto(vec3 c){return max(vec3(0.),uTom*c);}
vec3 coze(float h){vec3 c=${TONS[0][0]};${TONS.slice(1).map(([c, t], i) => `c=mix(c,${c},smoothstep(${TONS[i][1]},${t},h));`).join('')}return tinto(c);}
float dado(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float ruido(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(dado(i),dado(i+vec3(1,0,0)),f.x),mix(dado(i+vec3(0,1,0)),dado(i+vec3(1,1,0)),f.x),f.y),mix(mix(dado(i+vec3(0,0,1)),dado(i+vec3(1,0,1)),f.x),mix(dado(i+vec3(0,1,1)),dado(i+vec3(1,1,1)),f.x),f.y),f.z)*2.-1.;}
`;
const FRAG = `varying vec3 vCor;varying float vFura;void main(){if(vFura<0.)discard;gl_FragColor=vec4(vCor,1.);
#include <colorspace_fragment>
}`;
const sorte = (i) => { const x = Math.sin(i * 78.233 + 4.1) * 43758.5453; return x - Math.floor(x); };
const junta = (partes) => { const g = new T.BufferGeometry(); for (const [n, t] of Object.entries({ position: 3, centro: 3, lobo: 4, porte: 3 })) g.setAttribute(n, new T.Float32BufferAttribute(partes.flatMap((p) => p[n]), t)); return g; };

/** Bola em gomos: um miolo e seis lóbulos em volta, cada um com o seu atraso. `lobo`: para onde sai e quando; `porte`: raio, semente, claro ou escuro da face. */
const BOLA = junta([[0, 0.12, 0, 0.7, 4, 0], [0.62, 0.16, 0.2, 0.46, 2, 0.05], [-0.5, 0.3, 0.38, 0.5, 2, 0.02], [0.1, 0.72, -0.1, 0.48, 2, 0.09], [-0.24, -0.16, -0.6, 0.44, 2, 0.06], [0.36, -0.34, 0.46, 0.4, 2, 0.1], [-0.62, -0.28, -0.12, 0.38, 2, 0.12]].map(([x, y, z, r, det, tarda], l) => {
  const P = new T.IcosahedronGeometry(1, det).attributes.position, o = { position: Array.from(P.array), centro: [], lobo: [], porte: [] };
  for (let i = 0; i < P.count; i += 3) { const c = [0, 1, 2].map((k) => (P.array[i * 3 + k] + P.array[i * 3 + 3 + k] + P.array[i * 3 + 6 + k]) / 3), t = sorte(i + l * 91); for (let k = 0; k < 3; k++) { o.centro.push(...c); o.lobo.push(x, y, z, tarda); o.porte.push(r, l * 5.3 + 1, t); } } return o;
}));
const BOLA_V = `attribute vec3 centro,porte;attribute vec4 lobo;uniform float uK,uSemente;uniform vec3 uDir;${COMUM}
void main(){
  float k=clamp((uK-lobo.w)/(1.-lobo.w),0.,1.),s=porte.y+uSemente,abre=1.-pow(1.-min(1.,k*2.1),3.),bossa=1.+.34*ruido(position*2.1+s)+.2*ruido(position*4.7+s*1.7);
  vec3 p=position*(porte.x*abre*bossa*(1.+.16*k)+uFora*step(.02,abre))+lobo.xyz*(.3+.85*abre)+uDir*(.15*abre+.5*k)*(.5+.5*porte.x)+vec3(0.,.55*k*k,0.);
  float n=ruido(centro*3.3+s*2.),h=1.12-1.02*k+.24*n+.16*(porte.z-.5)-.3*k*max(0.,centro.y);
  vCor=uFora>0.?tinto(vec3(.21,.018,.004))*(1.-.75*smoothstep(.35,.8,k)):coze(h);vFura=.5+.5*ruido(centro*3.9+s*3.1)-1.12*smoothstep(.4,1.,k)+.04;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`;

/** Jorro: um miolo grosso e dez línguas em volta, cada uma com a sua altura. `centro`.y: altura da face na língua; `lobo`: ângulo, distância do eixo, altura, semente; `porte`: grossura, volta em torno da língua, claro ou escuro. */
const JORRO = junta([[0, 0, 0.72, 0.42], ...Array.from({ length: 11 }, (_, i) => [i * 2.399, 0.24 + 0.4 * sorte(i), i < 3 ? 1 - 0.1 * i : 0.4 + 0.42 * sorte(i + 20), 0.22 + 0.12 * sorte(i + 40)])].map(([a, d, alt, larg], l) => {
  const N = l ? 5 : 8, L = 8, o = { position: [], centro: [], lobo: [], porte: [] }, at = (i, j) => { const q = (j + (i % 2) * 0.5) / N * Math.PI * 2; return [Math.cos(q), i / L, Math.sin(q)]; };
  for (let i = 0; i < L; i++) for (let j = 0; j < N; j++) [[at(i, j), at(i + 1, j), at(i, j + 1)], [at(i, j + 1), at(i + 1, j), at(i + 1, j + 1)]].forEach((t, k) => { const c = [0, 1, 2].map((n) => (t[0][n] + t[1][n] + t[2][n]) / 3), s = sorte(l * 50 + i * 11 + j * 3 + k); for (const v of t) { o.position.push(...v); o.centro.push(...c); o.lobo.push(a, d, alt, l * 1.7 + 0.6); o.porte.push(larg, 0, s); } }); return o;
}));
const JORRO_V = `attribute vec3 centro,porte;attribute vec4 lobo;uniform float uSobe,uSome,uRaio,uAlto;${COMUM}
void main(){
  float v=position.y,s=lobo.w,sobe=clamp(uSobe*1.35-.35*fract(s*3.7),0.,1.),A=uAlto*lobo.z*sobe*(.88+.16*sin(uT*21.+s*9.))*(.3+.7*uSome);
  float o=v*(4.5+fract(s*5.1)*3.)-uT*15.+s*4.,d=lobo.y*uRaio*(1.-.75*smoothstep(0.,.5,v)+.95*v*v),W=porte.x*uRaio*(.95*pow(1.-v,.75)+.55*exp(-v*9.))*(1.+.26*sin(v*10.-uT*24.+s*5.)+.12*ruido(vec3(position.xz*2.,v*6.-uT*7.)+s))*(.35+.65*uSome)+uFora*uRaio*(1.-v*.6);
  vec3 p=vec3(cos(lobo.x)*d,v*A,sin(lobo.x)*d)+vec3(sin(o),0.,cos(o*.87+1.3))*uRaio*.34*v*(1.-.3*v)+vec3(position.x,0.,position.z)*W;
  float c=centro.y,n=ruido(vec3(centro.xz*1.6,c*7.-uT*6.)+s),h=1.02-.66*pow(c,.8)*(.6+.4*lobo.z)+.17*n+.16*(porte.z-.5)-.5*(1.-uSome);
  vCor=uFora>0.?tinto(vec3(.21,.018,.004)):coze(h);vFura=.62+.5*ruido(vec3(centro.xz*2.6,c*5.-uT*5.)+s*2.)-.5*smoothstep(.7,1.,c)-1.1*smoothstep(.55,0.,uSome);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`;
/** Corpo e contorno com os mesmos números, menos `uFora` (quanto o contorno sobra). */
const casal = (g, vert, uniforms, fora) => { const o = new T.Group(); for (const f of [0, fora]) { const m = new T.Mesh(g, new T.ShaderMaterial({ vertexShader: vert, fragmentShader: FRAG, uniforms: { ...uniforms, uFora: { value: f } }, side: f ? T.BackSide : T.DoubleSide })); m.frustumCulled = false; m.renderOrder = f ? 2 : 3; o.add(m); } return o; };
const u = (value) => ({ value }), LARANJA = new T.Matrix3(); // `tom`, em todos: a troca de cor da paleta (brasa.js); sem ela, o laranja da folha
/** `poe(k, dt)`: k vai de 0 (nasce) a 1 (virou fuligem). `dir`: para onde o golpe empurra a bola. */
export function bolaDeFogo(R, dir = null, tom = LARANJA) { const U = { uTom: u(tom), uT: u(0), uK: u(0), uSemente: u(Math.random() * 40), uDir: u(dir ? dir.clone() : new T.Vector3()) }, g = casal(BOLA, BOLA_V, U, 0.07); g.scale.setScalar(R); return { g, poe(k, dt) { U.uK.value = k; U.uT.value += dt; } }; }
/** `poe(raio, alto, sobe, some, dt)`: `sobe` de 0 a 1 enquanto brota; `some` de 1 a 0 enquanto afunda. */
export function jorroDeLava(tom = LARANJA) { const U = { uTom: u(tom), uT: u(Math.random() * 9), uSobe: u(1), uSome: u(1), uRaio: u(1), uAlto: u(1) }, g = casal(JORRO, JORRO_V, U, 0.075); g.rotation.y = Math.random() * 6.28; return { g, poe(raio, alto, sobe, some, dt) { U.uRaio.value = raio; U.uAlto.value = alto; U.uSobe.value = sobe; U.uSome.value = some; U.uT.value += dt; } }; }

/** Sol: bola que ferve. `poe(raio, dt)`. A casca ondula sem parar, com veios mais escuros correndo por cima. */
const SOL = (() => { const P = new T.IcosahedronGeometry(1, 7).attributes.position, c = [], t = []; for (let i = 0; i < P.count; i += 3) { const m = [0, 1, 2].map((k) => (P.array[i * 3 + k] + P.array[i * 3 + 3 + k] + P.array[i * 3 + 6 + k]) / 3), d = sorte(i); for (let k = 0; k < 3; k++) { c.push(...m); t.push(d); } } return new T.BufferGeometry().setAttribute('position', P).setAttribute('centro', new T.Float32BufferAttribute(c, 3)).setAttribute('tom', new T.Float32BufferAttribute(t, 1)); })();
const SOL_V = `attribute vec3 centro;attribute float tom;${COMUM}
void main(){
  float pico=max(0.,ruido(position*3.4+vec3(0.,-uT*5.,uT*2.)));vec3 p=position*(1.+.1*ruido(position*2.+uT*3.)+.34*pico*pico+uFora);
  float veio=abs(ruido(centro*2.6+vec3(uT*1.6,-uT*2.2,0.)));vCor=uFora>0.?tinto(vec3(.42,.045,.006)):coze(.56+.42*smoothstep(.02,.34,veio)+.1*(tom-.5));vFura=1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`;
export function solVivo(tom = LARANJA) { const U = { uTom: u(tom), uT: u(Math.random() * 9) }, g = casal(SOL, SOL_V, U, 0.13); return { g, poe(R, dt) { g.scale.setScalar(Math.max(1e-4, R)); U.uT.value += dt; } }; }

/** Feixe: quatro camadas em volta do mesmo eixo (+z), do miolo branco à borda vermelho-escura. As de fora só mostram o avesso, para as de dentro aparecerem. A borda de cada uma é um rio de labaredas correndo para longe. */
const TUBO = (() => { const L = 44, N = 11, P = [], c = [], t = [], at = (i, j) => { const a = (j + (i % 2) * 0.5) / N * Math.PI * 2; return [Math.cos(a), Math.sin(a), i / L]; }; for (let i = 0; i < L; i++) for (let j = 0; j < N; j++) [[at(i, j), at(i, j + 1), at(i + 1, j)], [at(i, j + 1), at(i + 1, j + 1), at(i + 1, j)]].forEach((f, k) => { const m = [0, 1, 2].map((n) => (f[0][n] + f[1][n] + f[2][n]) / 3), d = sorte(i * 31 + j * 2 + k); for (const v of f) { P.push(...v); c.push(...m); t.push(d); } }); return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(P, 3)).setAttribute('centro', new T.Float32BufferAttribute(c, 3)).setAttribute('tom', new T.Float32BufferAttribute(t, 1)); })();
const TUBO_V = `attribute vec3 centro;attribute float tom;uniform float uRaio,uLongo;uniform vec4 uCamada;${COMUM}
void main(){
  float z=position.z*uLongo,s=uCamada.w,on=ruido(vec3(position.xy*1.5,z*1.5-uT*20.)+s),dente=max(0.,ruido(vec3(position.xy*2.3,z*2.6-uT*27.)+s*2.));
  float r=uRaio*(uCamada.x*(1.+.1*on)+uCamada.z*(.35*on+dente*1.5))*(1.+.1*sin(z*1.9-uT*24.))*mix(.72,1.,smoothstep(0.,.9,z));
  float cz=centro.z*uLongo;vCor=coze(uCamada.y+.16*ruido(vec3(centro.xy*1.6,cz*1.6-uT*20.)+s)+.09*(tom-.5));vFura=1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position.xy*r,z,1.);
}`;
/** `poe(raio, longo, dt)`. */
export function feixeDeFogo(tom = LARANJA) {
  const U = { uTom: u(tom), uT: u(0), uRaio: u(0), uLongo: u(1) }, g = new T.Group(); [[0.5, 1.02, 0.05, 0, T.FrontSide], [0.74, 0.76, 0.12, 3, T.BackSide], [0.94, 0.52, 0.22, 7, T.BackSide], [1.06, 0.27, 0.3, 7, T.BackSide]].forEach(([r, h, d, s, side], i) => { const m = new T.Mesh(TUBO, new T.ShaderMaterial({ vertexShader: TUBO_V, fragmentShader: FRAG, uniforms: { ...U, uFora: u(0), uCamada: u(new T.Vector4(r, h, d, s)) }, side })); m.renderOrder = 5 - i; m.frustumCulled = false; g.add(m); });
  return { g, poe(raio, longo, dt) { U.uRaio.value = raio; U.uLongo.value = longo; U.uT.value += dt; } };
}
