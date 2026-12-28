// A torcida da arquibancada são os próprios lutadores: uma miniatura de cada um, com o gato ao pé do Espantalho (scripts/montar-plateia.mjs). A pintura são duas fotos, de frente e de costas, jogadas na malha.
// Cada um torce do jeito dele, segue a luta com a cabeça e se agita quando a arena vibra. Quem está lutando não aparece sentado. Tudo se move no programa de vídeo, em seis blocos.
import * as T from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const PORTE = 0.8; // o tamanho deles na arquibancada, perto do que têm no ringue
/** Largura no banco, em metros, e o jeito de torcer: quanto ergue o braço esquerdo e o direito, quanto pula, quanto balança e quanto dobra o cotovelo. */
const TORCIDA = {
  original: [1.22, 1, 1, 1, 1, 0.6], bruto: [1.66, 1, 1, 0.4, 0.6, 1.1], behemoth: [2.2, 0.75, 0.75, 0.25, 0.5, 0.8], septico: [1.4, 1, 0.5, 0.6, 1.4, 0.7], peste: [1.32, 0.12, 0.7, 0.2, 0.5, 0.5], vanguarda: [1.46, 0, 1, 0.5, 0.5, 0.3],
  imperial: [1.28, 0.1, 1, 0.3, 0.4, 0.2], automato: [1.22, 1, 1, 0.3, 0.3, 1.3], cronos: [1.7, 0, 0.2, 0, 0.3, 1.6], laminar: [1.16, 0.8, 0.8, 0.7, 0.8, 0.5], lord: [1.16, 0.2, 1, 0.3, 0.4, 0.3], lobisomem: [1.2, 1, 1, 1, 1.3, 0.8],
  anubis: [1.24, 0, 0.9, 0.1, 0.3, 0.2], espantalho: [1.5, 0.9, 0.6, 0.6, 1.6, 0.7], trovao: [1.26, 1, 0.4, 0.7, 0.7, 0.5], chamas: [1.22, 1, 1, 0.8, 0.9, 0.8], eclipse: [1.36, 0.45, 0.45, 0.1, 0.3, 0.2], arauto: [1.2, 1, 1, 0.8, 0.8, 0.5],
  almas: [1.22, 0.1, 0.3, 0, 0.6, 0.8], sombra: [1.24, 0.1, 0.9, 0.2, 0.3, 0.3], kaelen: [1.12, 0, 1, 0.6, 0.6, 0.9], vael: [1.12, 0, 0.15, 0, 0.25, 1.5], gato: [0.4, 0, 0, 0.35, 0.5, 0],
}, NOMES = Object.keys(TORCIDA);

/** Quem senta em cada banco: `senta(w)` enche `w` metros e devolve [[lugar no banco, nome]]. Quem acabou de sentar vai para o fim da fila: ninguém fica ao lado de si mesmo. */
export function criarFila(rnd) {
  const fila = NOMES.filter((n) => n !== 'gato'); for (let i = fila.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [fila[i], fila[j]] = [fila[j], fila[i]]; }
  return (w) => {
    const L = []; for (let resta = w; ;) { const cabem = fila.slice(0, 7).filter((n) => TORCIDA[n][0] <= resta); if (!cabem.length) { const folga = resta / L.length; let u = -w / 2; return L.map((n) => { const l = TORCIDA[n][0] + folga; u += l; return [u - l / 2 + (rnd() - 0.5) * folga * 0.7, n]; }); } const n = cabem[Math.floor(rnd() * cabem.length)]; L.push(n); fila.splice(fila.indexOf(n), 1); fila.push(n); resta -= TORCIDA[n][0]; }
  };
}

export const carregarPlateia = async (buffer) => { const g = await new GLTFLoader().parseAsync(buffer, ''); let m; g.scene.traverse((o) => { if (o.isMesh) m = o; });
  const G = m.geometry; for (const n in G.attributes) { const a = G.attributes[n], k = a.itemSize; if (a.data) G.setAttribute(n, new T.BufferAttribute(a.array.constructor.from({ length: a.count * k }, (_, i) => a.array[Math.floor(i / k) * a.data.stride + a.offset + i % k]), k, a.normalized)); } // vêm intercalados no arquivo
  return { geo: G, folha: m.material.map, ...m.userData }; };

const CABECALHO = `attribute vec4 parte;attribute float lugar;uniform sampler2D uLugar,uGente;uniform float uT,uAnimo,uUnidade;uniform vec2 uOlha,uFora;varying vec3 vP;varying vec4 vFolha;
void gira(inout vec2 v,vec2 c,float a){float s=sin(a),k=cos(a);v-=c;v=c+vec2(k*v.x-s*v.y,s*v.x+k*v.y);}`, MEXE = (inicio = '') => `vec4 l0=texelFetch(uLugar,ivec2(0,int(lugar)),0),l1=texelFetch(uLugar,ivec2(1,int(lugar)),0);int gi=int(l1.z);
#define G(k) texelFetch(uGente,ivec2(k,gi),0)
vec4 g0=G(0),g1=G(1),g2=G(2),g3=G(3),g4=G(4),ff=G(5),fc=G(6);vec3 p=position*uUnidade;vP=p;vFolha=vec4(ff.xy+p.xy*ff.zw,fc.xy+p.xy*fc.zw);${inicio}
float fz=l1.y,gz=clamp(uAnimo*1.5-fz*.5,0.,1.),bate=sin(uT*(5.5+fz*2.5)+fz*40.),lado=parte.x<0.?-1.:1.,br=abs(parte.x),ab=abs(parte.y);
vec4 om=lado>0.?g0:g2,co=lado>0.?g1:g3;float ergue=lado>0.?g0.w:g1.w,q=smoothstep(.2+fz*.12,.5+fz*.12,gz),sobe=q*ergue*(1.95+.32*bate);
if(br>0.){gira(p.zy,co.zy,-ab*(.16+.1*sin(uT*(.9+fz)+fz*17.)+q*.35));gira(p.xy,co.xy,lado*ab*g4.w*q*ergue*(.9-.5*bate));gira(p.xy,om.xy,lado*br*(sobe+.045*sin(uT*(1.1+fz)+fz*30.+lado)));p.z+=max(0.,(p.x-om.x)*lado)*.3*q*ergue*br;}
float sg=sin(l0.w),cg=cos(l0.w);if(parte.z>0.){vec2 ds=uOlha-l0.xz;float vo=clamp(atan(ds.x*cg-ds.y*sg,ds.x*sg+ds.y*cg),-.9,.9)*(.7+fz*.3)+.06*sin(uT*(.5+fz*.6)+fz*50.);gira(p.zy,g4.zy,-parte.z*(.17-gz*.12+.04*sin(uT*(.8+fz)+fz*20.)));gira(p.zx,g4.zx,parte.z*vo);}
p.x+=g3.w*(.012+.03*gz)*sin(uT*(1.3+fz)+fz*30.)*p.y;p.y+=gz*g2.w*max(0.,bate)*.26;p*=l1.x*(l1.w==uFora.x||l1.w==uFora.y?0.:1.);
vec3 transformed=vec3(p.x*cg+p.z*sg,p.y,p.z*cg-p.x*sg)+l0.xyz;`;

/** `lugares`: [x, y, z, giro, nome, sorte] de cada um. Devolve { monta, lutam, vibra, leve, passo }. */
export function criarPlateia(cena, lugares, { tons, neutro }) {
  const u = { uT: { value: 0 }, uAnimo: { value: 0.12 }, uOlha: { value: new T.Vector2() }, uFora: { value: new T.Vector2(-1, -1) }, uUnidade: { value: 1 }, uLugar: { value: null }, uGente: { value: null }, uFolha: { value: null } }, calma = 0.12, blocos = []; let pico = 0, metade = false;
  const tabela = (l, n) => { const t = new T.DataTexture(new Float32Array(l * n * 4), l, n, T.RGBAFormat, T.FloatType); t.needsUpdate = true; return t; }, corta = () => { for (const b of blocos) b.geo.setDrawRange(0, metade ? b.meio : Infinity); };
  const veste = (m, nome, inicio, muda) => { const era = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { era?.call(m, s, r); Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + CABECALHO).replace('#include <begin_vertex>', MEXE(inicio)); muda?.(s); }; m.customProgramCacheKey = () => nome; return m; };
  const corpo = neutro(new T.MeshToonMaterial({ gradientMap: tons }), 0.14); corpo.flatShading = true;
  veste(corpo, 'plateia', '', (s) => {
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uFolha;varying vec3 vP;varying vec4 vFolha;').replace('#include <map_fragment>', `vec3 nP=normalize(cross(dFdx(vP),dFdy(vP)));float borra=mix(-.7,2.4,smoothstep(.6,.95,1.-abs(nP.z)));vec3 tF=texture2D(uFolha,vFolha.xy,borra).rgb,tC=texture2D(uFolha,vFolha.zw,borra).rgb,tinta=nP.z<-.12?tC:tF;diffuseColor.rgb*=tinta*1.15;`)
      .replace('#include <opaque_fragment>', `float mx=max(tinta.r,max(tinta.g,tinta.b)),mn=min(tinta.r,min(tinta.g,tinta.b));outgoingLight+=tinta*smoothstep(.5,.85,mx)*smoothstep(.45,.85,(mx-mn)/mx)*.55;\n#include <opaque_fragment>`); // brasas, olhos e runas têm luz própria
  });
  const traco = veste(new T.MeshBasicMaterial({ color: '#1d1820', side: T.BackSide }), 'plateia-traco', 'p+=normal*.017;');
  return {
    /** Põe a torcida nos lugares: `m` é o que `carregarPlateia` devolveu. */
    monta({ geo: molde, folha, unidade, lista }) {
      molde.computeVertexNormals(); const P = molde.attributes.position, J = molde.attributes._parte, I = molde.index, quem = new Map(lista.map((g, i) => [g[0], i])), gente = tabela(7, lista.length), onde = tabela(2, lugares.length);
      lista.forEach(([n, , , , , e, f], i) => { const j = TORCIDA[n].slice(1); e.forEach((v, k) => gente.image.data.set([...v, j[k]], (i * 7 + k) * 4)); f.forEach((v, k) => gente.image.data.set(v, (i * 7 + 5 + k) * 4)); });
      lugares.forEach(([x, y, z, a, n, c], i) => onde.image.data.set([x, y, z, a, PORTE * (0.96 + 0.08 * c), c, quem.get(n), quem.get(n === 'gato' ? 'espantalho' : n)], i * 8));
      folha.flipY = false; folha.anisotropy = 4; u.uLugar.value = onde; u.uGente.value = gente; u.uFolha.value = folha; u.uUnidade.value = unidade; this.quem = quem;
      // três blocos por lance: os que ficam fora da vista não são desenhados. Ordem embaralhada, para a metade que sobra no modo leve ficar espalhada
      for (const s of [-1, 1]) for (const k of [-1, 0, 1]) {
        const L = lugares.map((l, i) => [l, i, lista[quem.get(l[4])]]).filter(([[x, , z]]) => x * s > 0 && Math.round(T.MathUtils.clamp(z / 9, -1, 1)) === k).sort(([a], [b]) => a[5] - b[5]), nv = L.reduce((n, [, , g]) => n + g[2], 0), ni = L.reduce((n, [, , g]) => n + g[4], 0);
        const p = new Int16Array(nv * 3), q = new Int8Array(nv * 4), nm = new Float32Array(nv * 3), lu = new Uint16Array(nv), idx = new Uint32Array(ni), geo = new T.BufferGeometry(), caixa = new T.Box3(), v = new T.Vector3(); let a = 0, b = 0, meio = 0;
        L.forEach(([[x, y, z], i, [, v0, n, i0, m]], ordem) => { p.set(P.array.subarray(v0 * 3, (v0 + n) * 3), a * 3); q.set(J.array.subarray(v0 * 4, (v0 + n) * 4), a * 4); nm.set(molde.attributes.normal.array.subarray(v0 * 3, (v0 + n) * 3), a * 3); lu.fill(i, a, a + n); for (let t = 0; t < m; t++) idx[b + t] = I.array[i0 + t] + a; a += n; b += m; if (ordem < L.length / 2) meio = b; caixa.expandByPoint(v.set(x, y, z)); });
        geo.setAttribute('position', new T.BufferAttribute(p, 3)).setAttribute('parte', new T.BufferAttribute(q, 4, true)).setAttribute('normal', new T.BufferAttribute(nm, 3)).setAttribute('lugar', new T.BufferAttribute(lu, 1)).setIndex(new T.BufferAttribute(idx, 1)); caixa.max.y += 2.8; geo.boundingSphere = caixa.expandByScalar(1.4).getBoundingSphere(new T.Sphere());
        cena.add(new T.Mesh(geo, corpo), new T.Mesh(geo, traco)); blocos.push({ geo, meio });
      }
      corta();
    },
    /** Quem está no ringue some da arquibancada. */
    lutam(a, b) { if (this.quem) u.uFora.value.set(this.quem.get(a) ?? -1, this.quem.get(b) ?? -1); },
    /** Levanta a torcida: `v` de 0 a 1, e ela sossega sozinha. */
    vibra(v) { pico = Math.max(pico, v); }, leve(sim) { metade = sim; corta(); },
    /** `foco`: para onde a luta foi; as cabeças vão atrás, com um pouco de atraso. */
    passo(dt, t, foco) { pico *= Math.exp(-0.55 * dt); u.uAnimo.value += (Math.max(calma, pico) - u.uAnimo.value) * (1 - Math.exp(-5 * dt)); u.uT.value = t; if (foco) { const k = 1 - Math.exp(-3 * dt), o = u.uOlha.value; o.x += (foco.x - o.x) * k; o.y += (foco.z - o.y) * k; } },
  };
}
