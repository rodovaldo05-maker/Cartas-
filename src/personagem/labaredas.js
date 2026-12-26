// Fogo vivo do Guerreiro das Chamas. O cabelo ondula da raiz para a ponta (a conta está no material: ver FOGO, em materiais.js) e dele, do antebraço e da mão nascem línguas que sobem, afinam e se soltam.
// Aqui ficam as línguas: tudo é calculado na placa de vídeo a partir do relógio do fogo, uma chamada de desenho por fogueira.
import * as T from 'three';
import { BRASEIRO, ONDA } from './materiais.js';

const sorte = (i) => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
/** Língua de um metro, cinco lados, barriga embaixo e ponta fina. `dado`: altura média da face (a cor é chapada por face, como na folha) e o claro ou escuro dela. */
const FORMA = (() => {
  const N = 5, A = [[0.34, 0], [1, 0.17], [0.8, 0.42], [0.42, 0.7], [0, 1]], P = [], D = [], at = (i, j) => { const [r, y] = A[i], a = (j + (i % 2) * 0.5) / N * Math.PI * 2; return [Math.cos(a) * r, y, Math.sin(a) * r]; };
  const tri = (a, b, c, t) => { P.push(...a, ...b, ...c); const m = (a[1] + b[1] + c[1]) / 3; for (let k = 0; k < 3; k++) D.push(m, t); };
  for (let i = 0; i < 4; i++) for (let j = 0; j < N; j++) { const t = [0.02, -0.07, 0.07, -0.1, 0][(i * 2 + j) % 5]; tri(at(i, j), at(i + 1, j), at(i, j + 1), t); if (i < 3) tri(at(i, j + 1), at(i + 1, j), at(i + 1, j + 1), t - 0.04); }
  return { P: new T.Float32BufferAttribute(P, 3), D: new T.Float32BufferAttribute(D, 2) };
})();
const VERT = `attribute vec2 dado;attribute vec3 raiz,rumo;attribute vec4 jeito;attribute vec2 alto;uniform vec4 uChama;uniform vec3 uCima,uSobe;uniform float uForca;varying float vH;${ONDA}
float ruido(float x){return fract(sin(x)*43758.5453);}
void main(){
  float s=abs(jeito.z)*(1.+.45*uChama.y)*uForca,c=uChama.x/jeito.y+jeito.x,k=fract(c),n=floor(c)*7.31+jeito.x*91.7,v=position.y,g=jeito.w+uChama.x*1.4,voo=length(rumo);
  vec3 pe=raiz+onda(raiz,alto,uSobe,uChama.xy),ac=vec3(ruido(n),ruido(n+1.7),ruido(n+3.9))-.5,cima=normalize(mix(rumo/voo,uCima,jeito.z<0.?1.:voo<.9?.4:.5+.45*k)),ea=normalize(cross(cima,vec3(.31,.17,.93))),eb=cross(cima,ea);
  vec2 r=mat2(cos(g),sin(g),-sin(g),cos(g))*position.xz;vec3 p;
  if(jeito.z<0.){ // brasa solta: um caco que sobe rodando
    float a=jeito.w+uChama.x*2.6+k*3.;p=raiz+cima*(k*(.42+.2*ac.y)+(v-.4)*s*1.5)+(ea*(r.x*s+cos(a)*(.02+.07*k))+eb*(r.y*s+sin(a)*(.02+.07*k)))*smoothstep(0.,.08,k)+ac*.07;
    p=mix(raiz+cima*(k*(.42+.2*ac.y))+ac*.07+(ea*cos(a)+eb*sin(a))*(.02+.07*k),p,(1.-k*k)*smoothstep(0.,.08,k));vH=.86-.36*k;
  }else if(voo<.9){ // ponta presa: cresce, balança e volta a encolher, com o pé sempre dentro da massa
    float e=pow(sin(k*3.1416),.7),L=s*(.3+.7*e)*(1.+.3*ac.y),on=v*3.6-uChama.x*8.+jeito.w;
    p=pe+vec3(ac.x,0.,ac.z)*s*.3+cima*v*L+(ea*r.x+eb*r.y)*s*.27*(.35+.65*e)+(ea*sin(on)+eb*cos(on*.83+1.))*s*.14*v*v;vH=.8-.3*dado.x+dado.y+.12*uChama.y;
  }else{ // língua: cresce presa, estica, fecha embaixo e se solta (a lasca, que voa mais longe, só engrossa depois de solta)
    float cresce=smoothstep(0.,.34,k),solta=smoothstep(.46,1.,k),L=s*(.3+.7*cresce)*(1.+.35*ac.y)*(1.-.6*solta),W=s*.25*cresce*(1.-solta*solta)*mix(1.,smoothstep(-.05,.35,v),solta)*mix(1.,.2+.8*smoothstep(0.,.5,solta),step(1.5,voo)),on=v*4.6-uChama.x*10.+jeito.w;
    p=pe+vec3(ac.x,ac.y*.4,ac.z)*s*.4+cima*(s*.95*solta*solta*voo+v*L)+(ea*r.x+eb*r.y)*W+(ea*sin(on)+eb*cos(on*.83+1.))*s*.17*v*(.4+.7*k);vH=max(.47,.97-.46*dado.x-.4*k*k+dado.y+.05*uChama.y);
  }
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`;
const FRAG = `uniform vec3 uEnergia;varying float vH;${BRASEIRO}void main(){gl_FragColor=vec4(brasa(vH),1.);
#include <colorspace_fragment>
}`;

/** Uma fogueira presa a um osso. `raizes`: lista de { p, rumo, t, d, c?, brasa? } no espaço em que o corpo foi montado: onde nasce, para onde sai (o comprimento diz quanto sobe depois de solta; menor que 0,9, nunca se solta), tamanho (m), duração (s) e o lugar dela na chama da malha (a raiz ondula junto; `sobe` é para onde essa chama sobe). */
export class Fogueira {
  constructor(osso, inversa, cor, raizes, sobe) {
    const n = raizes.length, g = this.g = new T.InstancedBufferGeometry(), R = new Float32Array(n * 3), S = new Float32Array(n * 3), J = new Float32Array(n * 4), A = new Float32Array(n * 2);
    raizes.forEach(({ p, rumo, t, d, c, fase, brasa }, i) => { p.toArray(R, i * 3); if (c) A.set(c, i * 2); rumo.toArray(S, i * 3); J.set([(fase ?? i * 0.618 + sorte(i) * 0.12) % 1, d * (0.85 + 0.3 * sorte(i + 40)), (brasa ? -1 : 1) * t, sorte(i + 80) * 6.283], i * 4); });
    g.setAttribute('position', FORMA.P); g.setAttribute('dado', FORMA.D); g.setAttribute('raiz', new T.InstancedBufferAttribute(R, 3)); g.setAttribute('rumo', new T.InstancedBufferAttribute(S, 3)); g.setAttribute('jeito', new T.InstancedBufferAttribute(J, 4)); g.setAttribute('alto', new T.InstancedBufferAttribute(A, 2)); g.instanceCount = n;
    this.cima = new T.Vector3(0, 1, 0); this.forca = { value: 1 };
    const m = this.malha = new T.Mesh(g, new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { uChama: cor.chama, uEnergia: cor.energia, uCima: { value: this.cima }, uSobe: { value: sobe }, uForca: this.forca }, side: T.DoubleSide }));
    m.name = 'fogueira'; m.frustumCulled = false; m.matrixAutoUpdate = false; m.matrix.copy(inversa); osso.add(m);
  }
}

/** Mede a chama de cada ponto da malha do cabelo: `chama` = altura (0 na raiz, 1 na ponta) e distância da raiz em metros; `sobe` = para onde ela sobe. `grupos`: { de(nome do osso), cima } na ordem em que são tentados. */
export function medeChama(g, ossos, grupos) {
  const P = g.attributes.position, I = g.attributes.skinIndex, W = g.attributes.skinWeight, n = P.count, C = new Float32Array(n * 2), S = new Float32Array(n * 3), p = new T.Vector3(), quem = new Uint8Array(n), lim = grupos.map(() => [Infinity, -Infinity]), alt = new Float32Array(n);
  for (let i = 0; i < n; i++) { let k = 0; for (let j = 0; j < 4; j++) if (W.getComponent(i, j) > 0) { const q = grupos.findIndex((x) => x.de.test(ossos[I.getComponent(i, j)].name)); if (q >= 0) k = q; } quem[i] = k; const a = alt[i] = p.fromBufferAttribute(P, i).dot(grupos[k].cima); lim[k][0] = Math.min(lim[k][0], a); lim[k][1] = Math.max(lim[k][1], a); }
  const pontos = grupos.map(() => []);
  for (let i = 0; i < n; i++) { const k = quem[i], [a, b] = lim[k], h = (alt[i] - a) / Math.max(1e-4, b - a); C[i * 2] = h; C[i * 2 + 1] = alt[i] - a; grupos[k].cima.toArray(S, i * 3); let j = 0; for (let q = 1; q < 4; q++) if (W.getComponent(i, q) > W.getComponent(i, j)) j = q; pontos[k].push({ p: p.fromBufferAttribute(P, i).clone(), h, c: [h, alt[i] - a], osso: ossos[I.getComponent(i, j)].name.replace(/^mixamorig:?/, '') }); }
  g.setAttribute('chama', new T.BufferAttribute(C, 2)); g.setAttribute('sobe', new T.BufferAttribute(S, 3)); return pontos;
}
/** Escolhe `n` pontos bem espalhados entre os de altura `de`–`ate`. */
export function espalha(pontos, n, de, ate, vale = () => true) {
  const L = pontos.filter((q) => q.h >= de && q.h <= ate && vale(q)), r = []; if (!L.length) return r; r.push(L[Math.floor(L.length * 0.37)]);
  while (r.length < n) { let m = null, d = -1; for (const q of L) { const x = Math.min(...r.map((o) => o.p.distanceToSquared(q.p))); if (x > d) { d = x; m = q; } } if (d < 1e-6) break; r.push(m); } return r;
}
