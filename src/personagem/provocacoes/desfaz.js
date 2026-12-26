// O corpo do perdedor nas finalizações. Uma cópia dele, com a mesma roupa e a mesma luz, acompanha a pose até o instante do golpe; dali em diante a pose congela
// e o corpo pode se partir (pelas juntas ou em fatias), voar, quicar no chão, derreter, ser tragado por um ponto ou sumir em cinza. Por dentro não há carne: só a energia dele.
import * as T from 'three';
import { V, limita, passa, sorte, estado, slotDe, NOS, ONDE, SOME, NORMAL } from './base.js';

/** Em que pedaço cada osso cai. Osso que não está aqui (capa, cauda, cabelo) vai com o primeiro antepassado que estiver. */
export const PEDACOS = ['cabeca', 'peito', 'bacia', 'bracoE', 'antebracoE', 'maoE', 'bracoD', 'antebracoD', 'maoD', 'coxaE', 'canelaE', 'peE', 'coxaD', 'canelaD', 'peD'];
const REGRAS = [[/^(Neck|Head)/, 0], [/^(Spine[12]|(Left|Right)Shoulder$)/, 1], [/^(Hips|Spine)$/, 2], ...['Left', 'Right'].flatMap((l, i) => [[new RegExp(`^${l}Arm$`), 3 + i * 3], [new RegExp(`^${l}ForeArm$`), 4 + i * 3], [new RegExp(`^${l}Hand`), 5 + i * 3], [new RegExp(`^${l}UpLeg$`), 9 + i * 3], [new RegExp(`^${l}Leg$`), 10 + i * 3], [new RegExp(`^${l}(Foot|Toe)`), 11 + i * 3]])];
const DONOS = new WeakMap(), PARTIDAS = new WeakMap();
const donoDe = (o) => { if (DONOS.has(o)) return DONOS.get(o); let r = 1; for (let q = o; q; q = q.parent) { const n = (q.name || '').replace(/^mixamorig:?/, ''), a = REGRAS.find(([e]) => e.test(n)); if (a) { r = a[1]; break; } } DONOS.set(o, r); return r; };
const pesado = (J, W, v) => { let k = 0, w = -1; for (let i = 0; i < 4; i++) { const x = W.getComponent(v, i); if (x > w) { w = x; k = J.getComponent(v, i); } } return k; };
/** A mesma geometria com um número por vértice: o pedaço a que o triângulo pertence. Vértice na divisa é repetido, um para cada lado. Fica guardada. */
function partida(m) {
  const g = m.geometry; let r = PARTIDAS.get(g); if (r) return r; const J = g.attributes.skinIndex, W = g.attributes.skinWeight, I = g.index, n = I ? I.count : J.count, de = (i) => (I ? I.getX(i) : i), B = m.skeleton.bones.map(donoDe), D = new Uint8Array(J.count), novo = new Map(), origem = [], quem = [], ids = new Uint32Array(n); for (let i = 0; i < J.count; i++) D[i] = B[g.userData.dono ? g.userData.dono[i] : pesado(J, W, i)];
  for (let i = 0; i < n; i += 3) { const v = [de(i), de(i + 1), de(i + 2)], d = v.map((x) => D[x]), q = d[0] === d[1] || d[0] === d[2] ? d[0] : d[1]; for (let k = 0; k < 3; k++) { const c = v[k] * 16 + q; let x = novo.get(c); if (x === undefined) { novo.set(c, x = origem.length); origem.push(v[k]); quem.push(q); } ids[i + k] = x; } }
  r = new T.BufferGeometry(); for (const k in g.attributes) { const a = g.attributes[k], t = a.itemSize, L = a.isInterleavedBufferAttribute ? null : new a.array.constructor(origem.length * t); if (L) { origem.forEach((v, i) => { for (let j = 0; j < t; j++) L[i * t + j] = a.array[v * t + j]; }); r.setAttribute(k, new T.BufferAttribute(L, t, a.normalized)); } else { const F = new Float32Array(origem.length * t); origem.forEach((v, i) => { for (let j = 0; j < t; j++) F[i * t + j] = a.getComponent(v, j); }); r.setAttribute(k, new T.BufferAttribute(F, t)); } }
  r.setAttribute('pedaco', new T.BufferAttribute(new Float32Array(quem), 1)); r.setIndex(new T.BufferAttribute(ids, 1)); PARTIDAS.set(g, r); return r;
}
/** A mesma geometria desenhada `n` vezes, uma por fatia (o número da cópia é o da fatia). Sem matriz por cópia: ela gastaria quatro dos dezesseis atributos que a placa aceita, e o corpo em chamas já usa quase todos. */
const FATIADAS = new WeakMap(), fatiada = (g, n) => { let r = FATIADAS.get(g); if (!r) { r = new T.InstancedBufferGeometry(); r.setIndex(g.index); for (const k in g.attributes) r.setAttribute(k, g.attributes[k]); FATIADAS.set(g, r); } r.instanceCount = n; return r; };

const CORTADO = SOME.replace(/uSome/g, 'sumido'), N0 = 'uniform float uDerrete,uSuga,uTorce,uVivo;uniform vec3 uPonto,uMiolo;varying float vPs;varying vec3 vInteiro;';
/** No mundo: leva o ponto para onde o pedaço dele está, derrete e traga. */
const MOVE = `{vec4 w=bindMatrix*vec4(transformed,1.);vInteiro=w.xyz;w=uPed[iP]*w;
  if(uDerrete>0.){float n=.5+.5*sin(w.x*21.+w.z*17.+w.y*3.),q=smoothstep(0.,1.,uDerrete*1.5-.5*n*(1.-uDerrete)),y=max(0.,w.y)*mix(1.,.035+.05*n,q);float esp=q*(1.-smoothstep(.0,1.1,y))*(.9+.7*n);w.y=mix(w.y,y,step(0.,w.y));w.xz=uPonto.xz+(w.xz-uPonto.xz)*(1.+esp);}
  if(uSuga>0.){vec3 d=w.xyz-uPonto;float l=length(d),k=clamp(uSuga*(1.+l*.34)-l*.34,0.,1.);k=k*k;float a=k*uTorce*(1.+.4*l),c=cos(a),s=sin(a);d.xz=mat2(c,-s,s,c)*d.xz;w.xyz=uPonto+d*(1.-k)*vec3(1.,1.+k*.6,1.);}
  transformed=(bindMatrixInverse*w).xyz;}`;

/** `r`: o lutador que será desfeito. `op.planos`: fatias em vez de juntas, cada plano { n: [x, y, z], d } em coordenadas do corpo (y a partir do chão, z para a frente dele). `op.miolo`: a cor de dentro. */
export function desfaz(P, r, { planos = null, miolo = r.b.visual.energia, topo = 2.3 } = {}) {
  const b = r.b, N = planos ? planos.length + 1 : PEDACOS.length, u = { ...estado(P.lume, { topo }), uPed: { value: Array.from({ length: N }, () => new T.Matrix4()) }, uPs: { value: new Float32Array(N) }, uDerrete: { value: 0 }, uSuga: { value: 0 }, uTorce: { value: 7 }, uVivo: { value: 1 }, uPonto: { value: V() }, uMiolo: { value: new T.Color(miolo) }, uPl: { value: Array.from({ length: Math.max(1, planos?.length || 0) }, () => new T.Vector4(0, 1, 0, -99)) } };
  u.uBanho.value = 0; u.uGrao.value = 13; const raiz = new T.Group(), malhas = [], fotos = new Map(), chave = `|desfaz${N}${planos ? 'f' : 'j'}`;
  const vNos = `${NOS}uniform mat4 uPed[${N}];uniform float uPs[${N}];${N0}${planos ? 'varying float vFatia;' : 'attribute float pedaco;'}`, iP = planos ? 'int iP=gl_InstanceID;vFatia=float(iP);' : 'int iP=int(pedaco+.5);', fNos = `${NOS}${N0}${planos ? `varying float vFatia;uniform vec4 uPl[${planos.length}];` : ''}`, corta = planos ? `float fat=0.;for(int i=0;i<${planos.length};i++)fat+=step(uPl[i].w,dot(uPl[i].xyz,vInteiro));if(abs(fat-vFatia)>.5)discard;` : '';
  const vert = (s, incha) => { s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${vNos}${incha ? 'attribute vec3 suave;' : ''}`).replace('void main() {', `void main() {\n${iP}vPs=uPs[iP];`).replace('#include <defaultnormal_vertex>', 'objectNormal=mat3(uPed[iP])*objectNormal;\n#include <defaultnormal_vertex>'); if (incha) s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed+=suave*.0095;'); s.vertexShader = s.vertexShader.replace('#include <project_vertex>', MOVE + '\n#include <project_vertex>' + ONDE.replace('#ifdef USE_INSTANCING\nmu=instanceMatrix*mu;vPd+=instanceMatrix[3].xyz;\n#endif', '')); };
  const frag = (s, meio, fim) => { s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + fNos).replace('#include <opaque_fragment>', `${corta}float sumido=max(uSome,vPs);${CORTADO}${meio}outgoingLight=mix(outgoingLight,uLume*1.35+.12,rFio);${fim}\n#include <opaque_fragment>`); };
  const veste = (g, mat, m, sombra) => { const c = new T.SkinnedMesh(planos ? fatiada(g, N) : g, mat); c.bindMode = 'detached'; c.bind(m.skeleton, m.bindMatrix); c.matrixAutoUpdate = false; c.matrix.copy(m.bindMatrix); c.frustumCulled = false; c.castShadow = sombra; c.userData.proprio = false; raiz.add(c); malhas.push(c); return c; };
  b.corpo.traverse((m) => {
    if (!m.isSkinnedMesh || m.parent.isMesh) return; for (let q = m; q && q !== b.corpo; q = q.parent) if (!q.visible) return; const de = m.material, x = de.clone(), liso = de.isMeshBasicMaterial, slot = slotDe(m), g = planos ? m.geometry : partida(m); x.color.copy(de.color); if (!liso) x.side = T.DoubleSide;
    x.onBeforeCompile = (s, re) => { de.onBeforeCompile(s, re); Object.assign(s.uniforms, u); vert(s, false); frag(s, liso ? 'outgoingLight=mix(outgoingLight,uTom,uTinge);' : NORMAL, liso ? '' : 'if(!gl_FrontFacing)outgoingLight=mix(uMiolo*.55,uMiolo*1.25+.1,uVivo);'); }; x.customProgramCacheKey = () => de.customProgramCacheKey() + chave; veste(g, x, m, !liso && slot !== 'tracos');
    if (!liso && g.attributes.suave && !g.attributes.chama) { const t = new T.MeshBasicMaterial({ color: '#0b0912', side: T.BackSide, fog: false }); t.onBeforeCompile = (s) => { Object.assign(s.uniforms, u); vert(s, true); frag(s, 'outgoingLight=mix(outgoingLight,uTom,uTinge);', ''); }; t.customProgramCacheKey = () => 'traco' + chave; veste(g, t, m, false); }
  });
  P.raiz.add(raiz); b.raiz.visible = false; P.limpa(() => { for (const f of fotos.values()) f.dispose(); });
  const c0 = V(), q0 = new T.Quaternion(), m0 = new T.Matrix4(), e0 = V(1, 1, 1), t0 = V(), peca = Array.from({ length: N }, (_, i) => ({ i, nome: planos ? 'fatia' + i : PEDACOS[i], c: V(0, 1, 0), p: V(0, 1, 0), q: new T.Quaternion(), v: V(), w: V(), raio: 0.12, livre: false, solo: false, s: 1, some: 0, tem: false })), pontos = [];
  const D = {
    u, raiz, malhas, peca, congelado: false, /** Um pedaço pelo nome. */ de: (n) => peca[PEDACOS.indexOf(n)],
    mostra(v) { raiz.visible = v; },
    /** Tira a foto da pose: daqui em diante o corpo não segue mais o lutador. Acha o centro e o tamanho de cada pedaço. */
    congela() {
      if (D.congelado) return D; D.congelado = true; b.raiz.updateMatrixWorld(true);
      if (planos) { const s = Math.sin(b.raiz.rotation.y), c = Math.cos(b.raiz.rotation.y); const alto = b.osso('Head', c0).y / 1.52; planos.forEach(({ n: [x, y, z], d }, i) => { t0.set(x * c + z * s, y, -x * s + z * c).normalize(); u.uPl.value[i].set(t0.x, t0.y, t0.z, d * alto + t0.dot(c0.copy(b.raiz.position))); }); }
      for (const m of malhas) { let f = fotos.get(m.skeleton); if (!f) { m.skeleton.update(); f = new T.Skeleton(m.skeleton.bones, m.skeleton.boneInverses); f.boneMatrices.set(m.skeleton.boneMatrices.subarray(0, f.boneMatrices.length)); f.update = () => {}; fotos.set(m.skeleton, f); } m.skeleton = f; m.castShadow = false; }
      const soma = peca.map(() => ({ n: 0, c: V(), a: V(9, 9, 9), z: V(-9, -9, -9) })); b.corpo.traverse((m) => {
        if (!m.isSkinnedMesh || m.parent.isMesh || slotDe(m) === 'tracos') return; for (let q = m; q && q !== b.corpo; q = q.parent) if (!q.visible) return; const A = m.geometry.attributes, J = A.skinIndex, W = A.skinWeight, passo = Math.max(1, Math.floor(J.count / 420)), B = planos ? null : m.skeleton.bones.map(donoDe);
        for (let i = 0; i < J.count; i += passo) { t0.fromBufferAttribute(A.position, i); m.applyBoneTransform(i, t0); t0.applyMatrix4(m.matrixWorld); if (!Number.isFinite(t0.x)) continue; const k = planos ? u.uPl.value.reduce((s, p) => s + (p.x * t0.x + p.y * t0.y + p.z * t0.z >= p.w ? 1 : 0), 0) : B[m.geometry.userData.dono ? m.geometry.userData.dono[i] : pesado(J, W, i)], s = soma[k]; s.n++; s.c.add(t0); s.a.min(t0); s.z.max(t0); if (pontos.length < 900) pontos.push([k, t0.clone()]); }
      });
      soma.forEach((s, i) => { const q = peca[i]; if (!s.n) return; q.tem = true; q.c.copy(s.c).divideScalar(s.n); q.p.copy(q.c); const d = s.z.sub(s.a).toArray().sort((x, y) => x - y); q.raio = limita(d[0] * 0.42, 0.05, 0.24); }); return D;
    },
    /** Solta um pedaço com velocidade `v` (m/s) e giro `w` (rad/s em cada eixo). */
    solta(q, v, w) { if (typeof q === 'string') q = D.de(q); q.livre = true; q.solo = false; q.v.copy(v); if (w) q.w.copy(w); else q.w.set(sorte(q.i * 3 + 1) - 0.5, sorte(q.i * 5 + 2) - 0.5, sorte(q.i * 7 + 3) - 0.5).multiplyScalar(16); return q; },
    /** Todos os pedaços para fora de `de`. */
    explode(de, { f = 5, cima = 3, dir = null, junto = 0.5, so = null } = {}) { for (const q of peca) { if (!q.tem || (so && !so(q))) continue; t0.copy(q.p).sub(de); t0.y *= 0.6; if (t0.lengthSq() < 1e-4) t0.set(0, 1, 0); t0.normalize().multiplyScalar(f * (0.65 + 0.7 * sorte(q.i + 3))); if (dir) t0.addScaledVector(dir, f * junto); t0.y += cima * (0.6 + 0.8 * sorte(q.i * 2 + 9)); D.solta(q, t0); } },
    /** Um ponto qualquer da superfície, onde ele está agora. `so`: só destes pedaços. */
    ponto(v = V(), so) { for (let k = 0; k < 12; k++) { const x = pontos[Math.floor(Math.random() * pontos.length)]; if (!x) break; if (so && !so(peca[x[0]])) continue; return v.copy(x[1]).applyMatrix4(u.uPed.value[x[0]]); } return v.copy(r.p).add(t0.set(0, 1.1, 0)); },
    passo(dt, g = 13) {
      for (const q of peca) {
        if (q.livre && dt) { if (!q.solo) { q.v.y -= g * dt; q.p.addScaledVector(q.v, dt); const w = q.w.length(); if (w > 0.01) q.q.premultiply(q0.setFromAxisAngle(t0.copy(q.w).divideScalar(w), w * dt)); if (q.p.y < q.raio && q.v.y < 0) { q.p.y = q.raio; if (q.v.y < -1.6) { q.bateu = -q.v.y; q.v.y *= -0.34; q.v.x *= 0.62; q.v.z *= 0.62; q.w.multiplyScalar(0.55); } else { q.v.y = 0; q.v.x *= 0.8; q.v.z *= 0.8; q.w.multiplyScalar(0.7); if (Math.hypot(q.v.x, q.v.z) < 0.25) q.solo = true; } } } }
        u.uPs.value[q.i] = q.some; m0.compose(q.p, q.q, e0.setScalar(Math.max(1e-3, q.s))); u.uPed.value[q.i].copy(m0).multiply(m0.makeTranslation(-q.c.x, -q.c.y, -q.c.z));
      }
    },
  };
  return D;
}
export { limita, passa };
