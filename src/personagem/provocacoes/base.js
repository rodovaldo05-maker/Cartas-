// O que as provocações têm em comum: a tinta das peças (a mesma luz em tons dos lutadores, contorno e sumiço em blocos), peças que crescem do pé à ponta,
// a réplica viva do próprio lutador em qualquer tamanho, e o relógio que segue o gesto dele. Cada cena mora no seu arquivo e nasce sempre do que o lutador faz.
import * as T from 'three';
import { ConvexGeometry } from 'three/examples/jsm/geometries/ConvexGeometry.js';
import { paleta } from '../brasa.js';

export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), TAU = Math.PI * 2, RAD = Math.PI / 180, Y = V(0, 1, 0);
export const limita = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), suave = (x) => { x = limita(x); return x * x * (3 - 2 * x); }, passa = (a, b, k) => a + (b - a) * k;
/** Quanto do caminho entre os segundos `a` e `b` já foi andado. */
export const vai = (t, a, b) => suave((t - a) / (b - a));
/** Passa do ponto e volta. */
export const mola = (x, k = 1.7) => { if (x <= 0) return 0; x = limita(x); return 1 + (k + 1) * (x - 1) ** 3 + k * (x - 1) ** 2; };
/** Acaso repetível. */
export const sorte = (i) => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

// ---------- escultura ----------
const c1 = new T.Color(), E1 = new T.Euler(), M1 = new T.Matrix4(), Q1 = new T.Quaternion();
/** Uma peça pintada face a face. `cor`: '#hex' ou f(centro, normal, i, c). `aceso`: 0 pega a luz da arena, 1 brilha na própria cor. `idade` e `eixo`: em que ponto do crescimento a peça aparece e de onde ela abre. */
export function peca(geo, cor, { em, gira, escala, matriz, aceso = 0, tom = 0.14, idade = -1, eixo = null, s = 1 } = {}) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone(); if (escala) g.scale(...(Array.isArray(escala) ? escala : [escala, escala, escala])); if (gira) g.applyMatrix4(M1.makeRotationFromEuler(E1.set(gira[0] * RAD, gira[1] * RAD, gira[2] * RAD, 'YXZ'))); if (em) g.translate(...em); if (matriz) g.applyMatrix4(matriz);
  const P = g.attributes.position, n = P.count, N = new Float32Array(n * 3), C = new Float32Array(n * 3), A = new Float32Array(n).fill(aceso), I = g.attributes.idade?.array ?? new Float32Array(n).fill(idade), X = g.attributes.eixo?.array ?? new Float32Array(n * 3), a = V(), b = V(), d = V(), m = V(), q = V();
  if (eixo && !g.attributes.eixo) for (let i = 0; i < n; i++) X.set(eixo, i * 3);
  for (let i = 0, f = 0; i < n; i += 3, f++) {
    a.fromBufferAttribute(P, i); b.fromBufferAttribute(P, i + 1); d.fromBufferAttribute(P, i + 2); m.copy(a).add(b).add(d).divideScalar(3); q.copy(b).sub(a).cross(d.sub(a)).normalize(); c1.set('#fff'); if (typeof cor === 'function') { const r = cor(m, q, f, c1); if (r) c1.set(r); } else c1.set(cor);
    c1.multiplyScalar(1 + (sorte(f * 1.7 + s * 13) - 0.5) * 2 * tom); for (let j = i; j < i + 3; j++) { N.set([q.x, q.y, q.z], j * 3); C.set([c1.r, c1.g, c1.b], j * 3); }
  }
  const o = new T.BufferGeometry(); for (const [k, l, w] of [['position', P.array, 3], ['normal', N, 3], ['color', C, 3], ['aceso', A, 1], ['idade', I, 1], ['eixo', X, 3]]) o.setAttribute(k, new T.BufferAttribute(new Float32Array(l), w)); return o;
}
/** Junta as peças numa malha só, com a normal macia de cada canto (é por ela que o contorno a tinta incha sem abrir nas quinas). */
export function junta(...l) {
  l = l.flat(9); const g = new T.BufferGeometry(); for (const [k, w] of [['position', 3], ['normal', 3], ['color', 3], ['aceso', 1], ['idade', 1], ['eixo', 3]]) { const a = new Float32Array(l.reduce((s, x) => s + x.attributes[k].array.length, 0)); let p = 0; for (const x of l) { a.set(x.attributes[k].array, p); p += x.attributes[k].array.length; } g.setAttribute(k, new T.BufferAttribute(a, w)); } l.forEach((x) => x.dispose());
  const P = g.attributes.position.array, N = g.attributes.normal.array, soma = new Map(), S = new Float32Array(P.length), k = (i) => Math.round(P[i] * 400) + ',' + Math.round(P[i + 1] * 400) + ',' + Math.round(P[i + 2] * 400); for (let i = 0; i < P.length; i += 3) { const q = k(i), s = soma.get(q); if (s) { s[0] += N[i]; s[1] += N[i + 1]; s[2] += N[i + 2]; } else soma.set(q, [N[i], N[i + 1], N[i + 2]]); }
  for (let i = 0; i < P.length; i += 3) { const s = soma.get(k(i)), r = Math.hypot(...s) || 1; S[i] = s[0] / r; S[i + 1] = s[1] / r; S[i + 2] = s[2] / r; } g.setAttribute('suave', new T.BufferAttribute(S, 3)); return g;
}
/** O menor volume que embrulha os pontos. */
export const casco = (pts) => new ConvexGeometry(pts.map((p) => (p.isVector3 ? p : V(...p))));
/** Pedra lascada de raio `r`. */
export function rocha(r, s = 1, achata = [1, 1, 1], n = 16) { const P = []; for (let i = 0; i < n; i++) { const y = 1 - (i + 0.5) / n * 2, a = i * 2.39996 + s, q = Math.sqrt(1 - y * y), k = r * (0.78 + 0.34 * sorte(i + s * 31)); P.push([Math.cos(a) * q * k * achata[0], y * k * achata[1], Math.sin(a) * q * k * achata[2]]); } return casco(P); }
/** Caixa de cantos quebrados. */
export function bloco(w, h, d, b = 0.08, s = 1, torto = 0) { const P = []; let n = s * 31; const j = () => (sorte(n++) - 0.5) * 2 * torto; w /= 2; h /= 2; d /= 2; for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) { const a = j(), c = j(), e = j(); P.push([x * w + a, y * (h - b) + c, z * (d - b) + e], [x * (w - b) + a, y * h + c, z * (d - b) + e], [x * (w - b) + a, y * (h - b) + c, z * d + e]); } return casco(P); }
/** Tubo por uma curva; `r(t)` é o raio do pé (0) à ponta (1). Leva a idade de cada anel, de `de` a `ate`, para crescer do pé à ponta. */
export function ramo(pts, r, { N = 10, lados = 6, gomo = 0.08, de = 0, ate = 1, achata = 1, torce = 0 } = {}) {
  const c = new T.CatmullRomCurve3(pts.map((q) => (q.isVector3 ? q : V(...q)))), A = [], u = V(), P = [], I = [], X = [];
  for (let i = 0; i <= N; i++) { const t = i / N, p = c.getPoint(t), d = c.getTangent(t).normalize(); if (!i) u.copy(Math.abs(d.x) < 0.9 ? V(1, 0, 0) : V(0, 0, 1)); u.addScaledVector(d, -u.dot(d)).normalize(); const w = d.clone().cross(u), x = Math.max(0.002, r(t)) * (1 + (i % 2 ? gomo : -gomo)); A.push({ p, t: passa(de, ate, t), v: Array.from({ length: lados }, (_, j) => { const a = (j + 0.5 * (i % 2)) / lados * TAU + torce * t; return p.clone().addScaledVector(u, Math.cos(a) * x).addScaledVector(w, Math.sin(a) * x * achata); }) }); }
  const tri = (...l) => { for (const [i, j] of l) { const v = A[i].v[(j + lados) % lados], p = A[i].p; P.push(v.x, v.y, v.z); I.push(A[i].t); X.push(p.x, p.y, p.z); } };
  for (let i = 0; i < N; i++) for (let j = 0; j < lados; j++) { tri([i, j], [i, j + 1], [i + 1, j]); tri([i, j + 1], [i + 1, j + 1], [i + 1, j]); } for (let j = 1; j < lados - 1; j++) { tri([0, 0], [0, j + 1], [0, j]); tri([N, 0], [N, j], [N, j + 1]); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('idade', new T.Float32BufferAttribute(I, 1)); g.setAttribute('eixo', new T.Float32BufferAttribute(X, 3)); g.userData.curva = c; return g;
}
/** Chapa recortada em [x, y], com espessura e bisel. */
export function chapa(pts, fundo = 0.1, bisel = 0.03) { const s = new T.Shape(pts.map((p) => new T.Vector2(...p))), g = new T.ExtrudeGeometry(s, { depth: Math.max(0.001, fundo - bisel * 2), bevelEnabled: bisel > 0, bevelThickness: bisel, bevelSize: bisel, bevelOffset: -bisel, bevelSegments: 1, steps: 1 }); return g.translate(0, 0, -fundo / 2 + bisel); }

/** Mancha chata no chão, de raio perto de `r`, com `n` lobos redondos. */
export function mancha(r, n = 11, s = 1, funda = 0.24) { const S = new T.Shape(), N = n * 5, at = (i) => { const a = i / N * TAU, k = r * (1 + funda * Math.sin(a * n / 2 + s) * (0.5 + sorte((i / 5 | 0) + s * 7)) + funda * 0.6 * Math.sin(a * 3 + s * 2)); return [Math.sin(a) * k, Math.cos(a) * k]; }; for (let i = 0; i < N; i++) S[i ? 'lineTo' : 'moveTo'](...at(i)); return new T.ShapeGeometry(S).rotateX(-Math.PI / 2); }
/** Língua chata que corre `longe` metros no eixo z, de meia largura `l0` a `l1`, serpenteando. */
export function trilha(longe, l0, l1, onda = 0.2, N = 16) { const f = Array.from({ length: N + 1 }, (_, i) => { const t = i / N, l = passa(l0, l1, t) * (0.8 + 0.4 * sorte(i * 3 + 1)), s = Math.sin(t * 8) * onda * Math.sin(t * Math.PI); return [t * longe, s + l, s - l]; }), F = []; for (let i = 0; i < N; i++) { const [a, b, c] = f[i], [d, e, g] = f[i + 1]; F.push(b, 0, a, c, 0, a, e, 0, d, c, 0, a, g, 0, d, e, 0, d); } return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(F, 3)); }

// ---------- tinta ----------
const TONS = new T.DataTexture(new Uint8Array([78, 136, 210, 255]), 4, 1, T.RedFormat); TONS.minFilter = TONS.magFilter = T.NearestFilter; TONS.needsUpdate = true;
/** O que uma peça sabe fazer enquanto vive. some: 0 inteira a 1 desfeita, em blocos, de baixo para cima; cresce: até que idade já brotou; banho: força da luz da energia nas beiradas; escuro: 1 à luz do dia. */
export const estado = (lume, { topo = 4 } = {}) => ({ uSome: { value: 0 }, uLume: { value: new T.Color(lume) }, uBanho: { value: 0.5 }, uCresce: { value: 99 }, uEscuro: { value: 1 }, uTopo: { value: topo }, uTom: { value: new T.Color('#000') }, uTinge: { value: 0 }, uGrao: { value: 7 } });
export const NOS = 'uniform float uSome,uBanho,uCresce,uEscuro,uTopo,uTinge,uGrao;uniform vec3 uLume,uTom;varying vec3 vPd;varying float vAltP;', SOME = 'float rGrao=fract(sin(dot(floor(vPd*uGrao+.013),vec3(12.9898,78.233,37.719)))*43758.5453),rCorte=rGrao*.6+clamp(vAltP,0.,1.)*.4;if(uSome>0.&&rCorte<uSome*1.02)discard;float rFio=uSome>0.?1.-smoothstep(0.,.09,rCorte-uSome*1.02):0.;';
export const ONDE = '\nvPd=position;{vec4 mu=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nmu=instanceMatrix*mu;vPd+=instanceMatrix[3].xyz;\n#endif\nvAltP=(modelMatrix*mu).y/uTopo;}', BROTA = 'float viva=idade<0.?1.:smoothstep(idade,idade+.16,uCresce);transformed=mix(eixo,transformed,viva);';
/** Material das peças: quatro tons, faces de cima claras, de baixo frias, e a energia da cena nas beiradas. */
export function cel(u, { cresce = false, dupla = false } = {}) {
  const m = new T.MeshToonMaterial({ vertexColors: true, gradientMap: TONS, side: dupla ? T.DoubleSide : T.FrontSide });
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${NOS}attribute float aceso;varying float vAceso;${cresce ? 'attribute float idade;attribute vec3 eixo;' : ''}`).replace('#include <begin_vertex>', `#include <begin_vertex>\nvAceso=aceso;${cresce ? BROTA : ''}`).replace('#include <project_vertex>', '#include <project_vertex>' + ONDE);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${NOS}varying float vAceso;`).replace('#include <opaque_fragment>', `${SOME}vec3 nW=inverseTransformDirection(normal,viewMatrix);float bd=1.-abs(dot(normalize(vViewPosition),normal));
      outgoingLight*=mix(vec3(.46,.47,.58),vec3(1.42,1.38,1.28),smoothstep(-.95,1.,nW.y*.74+normal.z*.36))*uEscuro;outgoingLight+=uLume*uBanho*(.55*smoothstep(.5,.95,bd)+.42*smoothstep(.05,-.9,nW.y));
      outgoingLight=mix(outgoingLight,uTom,uTinge);outgoingLight=mix(outgoingLight,diffuseColor.rgb,vAceso);outgoingLight=mix(outgoingLight,uLume*1.35+.12,rFio);\n#include <opaque_fragment>`); };
  m.customProgramCacheKey = () => 'cel' + cresce; return m;
}
/** Contorno a tinta da mesma peça. Some antes dela: senão o avesso preto aparece pelos buracos. */
export function contorno(u, larg = 0.025, { cresce = false, cor = '#0b0912' } = {}) {
  const m = new T.MeshBasicMaterial({ color: cor, side: T.BackSide, fog: false }), l = larg.toFixed(4);
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${NOS}attribute vec3 suave;${cresce ? 'attribute float idade;attribute vec3 eixo;' : ''}`).replace('#include <begin_vertex>', `#include <begin_vertex>\n${cresce ? BROTA + `transformed+=suave*${l}*step(.02,viva);` : `transformed+=suave*${l};`}`).replace('#include <project_vertex>', '#include <project_vertex>' + ONDE);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + NOS).replace('#include <opaque_fragment>', SOME.replaceAll('uSome*1.02', 'min(1.02,uSome*1.8)') + 'outgoingLight=mix(outgoingLight,uLume,rFio);\n#include <opaque_fragment>'); };
  m.customProgramCacheKey = () => 'contorno' + cresce + l; return m;
}

// ---------- réplica ----------
const M2 = new T.Matrix4(), PARTES = new WeakMap(); export const slotDe = (m) => { while (m && !m.userData.slot) m = m.parent; return m?.userData.slot; };
/** Só os triângulos presos a certos ossos (a mão e o antebraço, por exemplo). Fica guardado: a mesma parte serve para sempre. */
function parte(m, chave, quais) {
  const g = m.geometry; let l = PARTES.get(g); if (!l) PARTES.set(g, l = {}); if (l[chave] !== undefined) return l[chave]; const J = g.attributes.skinIndex, W = g.attributes.skinWeight, I = g.index, B = m.skeleton.bones.map((b) => quais.test(b.name.replace(/^mixamorig:?/, ''))), dono = (v) => { if (g.userData.dono) return B[g.userData.dono[v]]; let k = 0, w = -1; for (let i = 0; i < 4; i++) { const x = W.getComponent(v, i); if (x > w) { w = x; k = J.getComponent(v, i); } } return B[k]; }, L = [];
  const total = I ? I.count : J.count, de = (i) => (I ? I.getX(i) : i); for (let i = 0; i < total; i += 3) { const a = de(i), b = de(i + 1), c = de(i + 2); if (dono(a) && dono(b) && dono(c)) L.push(a, b, c); } if (!L.length) return l[chave] = null; const o = new T.BufferGeometry(); for (const n in g.attributes) o.setAttribute(n, g.attributes[n]); o.setIndex(L); return l[chave] = o;
}
export const NORMAL = `{vec3 nW=inverseTransformDirection(normal,viewMatrix);float bd=1.-abs(dot(normalize(vViewPosition),normal));outgoingLight=mix(outgoingLight*uEscuro,uTom,uTinge)+uLume*uBanho*(.75*smoothstep(.52,.95,bd)+.3*smoothstep(.1,-.9,nW.y));}`;
/** O próprio lutador outra vez, com a roupa e a luz dele, em qualquer lugar e tamanho. `matriz` diz para onde vai cada ponto do mundo. `ossos`: expressão com os ossos que entram (sem ela, o corpo todo). `parado`: guarda a pose deste instante em vez de seguir a dele. `n`: quantas cópias de uma vez, todas no mesmo compasso (aí a conta de cada uma vai em `poeN`). */
export function replica(b, u, { ossos = null, slots = null, parado = false, traco = true, ordem = 0, n = 0, sombra = true } = {}) {
  const raiz = new T.Group(), M = new T.Matrix4(), malhas = [], fotos = new Map(); raiz.matrixAutoUpdate = false; if (parado) b.raiz.updateMatrixWorld(true);
  // cachecol, capa e outros panos têm esqueleto próprio, com mais ossos: cada malha leva o dela. `parado`: uma foto do esqueleto como está agora
  const foto = (sk0) => { let sk = fotos.get(sk0); if (!sk) { sk0.update(); sk = new T.Skeleton(sk0.bones, sk0.boneInverses); sk.boneMatrices.set(sk0.boneMatrices.subarray(0, sk.boneMatrices.length)); sk.update = () => {}; fotos.set(sk0, sk); } return sk; }, doMesmo = (sk0) => (parado ? foto(sk0) : sk0);
  const veste = (g, mat, m, ord) => { const c = new T.SkinnedMesh(g, mat); c.bindMode = 'detached'; c.bind(doMesmo(m.skeleton), m.bindMatrix); c.matrixAutoUpdate = false; c.matrix.copy(m.bindMatrix); c.frustumCulled = false; c.renderOrder = ord; if (n) { c.isInstancedMesh = true; c.count = n; c.instanceMatrix = new T.InstancedBufferAttribute(new Float32Array(n * 16), 16); c.instanceColor = c.morphTexture = null; c.userData.inv = m.bindMatrix.clone().invert(); c.dispose = () => c.dispatchEvent({ type: 'dispose' }); } raiz.add(c); malhas.push(c); return c; };
  b.corpo.traverse((m) => {
    if (!m.isSkinnedMesh || m.parent.isMesh) return; for (let q = m; q && q !== b.corpo; q = q.parent) if (!q.visible) return; const slot = slotDe(m); if (slots && !slots.test(slot)) return; if (slot === 'tracos' && !traco) return;
    const g = ossos ? parte(m, ossos.source, ossos) : m.geometry; if (!g) return; const de = m.material, r = de.clone(), liso = de.isMeshBasicMaterial; r.color.copy(de.color);
    r.onBeforeCompile = (s, re) => { de.onBeforeCompile(s, re); Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + NOS).replace('#include <project_vertex>', '#include <project_vertex>' + ONDE); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + NOS).replace('#include <opaque_fragment>', SOME + (liso ? 'outgoingLight=mix(outgoingLight,uTom,uTinge);' : NORMAL) + 'outgoingLight=mix(outgoingLight,uLume*1.35+.12,rFio);\n#include <opaque_fragment>'); };
    r.customProgramCacheKey = () => de.customProgramCacheKey() + '|replica'; const c = veste(g, r, m, ordem); c.castShadow = !liso && sombra;
    if (!liso && traco && g.attributes.suave && !g.attributes.chama) { const t = new T.MeshBasicMaterial({ color: '#0b0912', side: T.BackSide, fog: false }); t.onBeforeCompile = (s) => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${NOS}attribute vec3 suave;`).replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed+=suave*.0095;').replace('#include <project_vertex>', '#include <project_vertex>' + ONDE); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + NOS).replace('#include <opaque_fragment>', SOME + 'outgoingLight=mix(outgoingLight,uTom,uTinge);\n#include <opaque_fragment>'); }; t.customProgramCacheKey = () => 'replica-traco'; veste(g, t, m, ordem); }
  });
  return { raiz, M, malhas, /** Guarda a pose deste instante: daqui em diante a cópia não segue mais o corpo. */ congela() { b.raiz.updateMatrixWorld(true); for (const c of malhas) c.skeleton = foto(c.skeleton); }, /** Leva a réplica para `m`, a conta que transforma o mundo dele no da cópia. */ poe(m) { M.copy(m); raiz.matrix.copy(m); raiz.matrixWorldNeedsUpdate = true; }, poeN(i, m) { for (const c of malhas) { M2.copy(c.userData.inv).multiply(m).multiply(c.matrix).toArray(c.instanceMatrix.array, i * 16); c.instanceMatrix.needsUpdate = true; } }, solta() { for (const sk of fotos.values()) sk.dispose(); } };
}
/** Conta da réplica: aumenta `s` vezes em volta de `de` e leva esse ponto para `para`, girando `giro` em volta do eixo vertical. */
export const amplia = (de, para, s, giro = 0, m = new T.Matrix4()) => m.makeTranslation(-de.x, -de.y, -de.z).premultiply(M1.makeScale(s, s, s)).premultiply(M1.makeRotationY(giro)).premultiply(M1.makeTranslation(para.x, para.y, para.z));

// ---------- a cena ----------
/** Monta o que cada provocação recebe para trabalhar. `fx`: os efeitos do jogo; `ceu`: função que muda o clima da arena. `A.hora`: o relógio de quem não segue um gesto (as chegadas); null quando acabou. */
export function criarCena({ cena, vivos, fx, ceu }) {
  /** Roda `faz(P)` e segue o gesto do lutador até ele acabar ou ser cortado. */
  return function provoca(lut, A, faz) {
    const b = lut.b, raiz = new T.Group(), base = new T.Group(), dir = V(Math.sin(lut.dir), 0, Math.cos(lut.dir)), p0 = (A.casa || lut.p).clone().setY(0), lume = b.visual.energia, u = estado(lume); base.position.copy(p0); base.rotation.y = lut.dir; raiz.add(base); base.updateMatrixWorld(true);
    const limpa = [], P = { T, fx, lut, b, A, raiz, base, /** Uma cor da folha na paleta do fogo dele. */ fogo: lut.nat.calor || lut.nat.brasaLatente ? paleta(lume).q : (c) => c, cam: fx.camera, dir, lado: V(dir.z, 0, -dir.x), p0, lume, u, estado, cor: b.visual,
      /** Peça com contorno. `op`: { larg, cresce, dupla, u, onde, n (quantas cópias) } */
      malha(g, { larg = 0.025, cresce = false, dupla = false, u: q = u, onde = base, n = 0, sombra = true } = {}) { const m = n ? new T.InstancedMesh(g, cel(q, { cresce, dupla }), n) : new T.Mesh(g, cel(q, { cresce, dupla })); m.userData.proprio = true; m.castShadow = sombra; m.frustumCulled = false; if (larg) { const t = n ? new T.InstancedMesh(g, contorno(q, larg, { cresce }), n) : new T.Mesh(g, contorno(q, larg, { cresce })); if (n) t.instanceMatrix = m.instanceMatrix; t.frustumCulled = false; m.add(t); } onde.add(m); return m; },
      /** Chapa de luz ou de sombra, sem volume. */
      veu(g, cor, { soma = true, op = 1, onde = base, ordem = 4, ...mais } = {}) { const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: cor, transparent: true, opacity: op, depthWrite: false, side: T.DoubleSide, forceSinglePass: true, fog: false, blending: soma ? T.AdditiveBlending : T.NormalBlending, ...mais })); m.userData.proprio = true; m.frustumCulled = false; m.renderOrder = ordem; onde.add(m); return m; },
      /** A mesma chapa muitas vezes; a matriz de cada uma vai com `poe`. */
      veus(g, cor, n, { soma = true, op = 1, onde = base, ordem = 4 } = {}) { const m = new T.InstancedMesh(g, new T.MeshBasicMaterial({ color: cor, transparent: true, opacity: op, depthWrite: false, side: T.DoubleSide, forceSinglePass: true, fog: false, blending: soma ? T.AdditiveBlending : T.NormalBlending }), n); m.instanceMatrix.array.fill(0); m.userData.proprio = true; m.frustumCulled = false; m.renderOrder = ordem; onde.add(m); return m; },
      replica(op) { const r = replica(b, op?.u || u, op); (op?.onde || raiz).add(r.raiz); limpa.push(() => r.solta()); return r; },
      /** De coordenadas da cena (x para o lado, z para a frente dele) para o mundo. */
      mundo: (x, y, z, v = V()) => v.set(x, y, z).applyMatrix4(base.matrixWorld), osso: (n, v = V()) => b.osso(n, v), limpa: (f) => limpa.push(f), som: (s) => fx.som?.(s), treme: (n) => fx.treme?.(n),
      /** Onde o rival está; sem rival por perto (no menu), 4 m à frente. */
      alvo(v = V()) { const r = lut.rival; return r && !r.morto && r.b.raiz.visible && r.p.distanceTo(p0) < 13 && !A.sozinho ? v.copy(r.p).setY(0) : v.copy(p0).addScaledVector(dir, 4); } };
    /* `meta`: o ponto do rival no mundo; `rx` e `rz`, o mesmo ponto nas coordenadas da cena. */ P.meta = P.alvo(V()); P.rx = P.meta.clone().sub(p0).dot(P.lado); P.rz = P.meta.clone().sub(p0).dot(dir);
    fx.tinge(lut); const c = faz(P), pend = [...(c.marcos || [])]; let peso = 0, relogio = 0, t = 0, fim = 0, pressa = 1; const reg = { o: raiz, t: 0, dur: 60, fim: () => limpa.splice(0).forEach((f) => f()) }; reg.solta = reg.fim;
    reg.anda = (_, dt) => {
      if (!dt) { if (peso) ceu(c.clima, peso); return; } relogio += dt; const h = A.hora?.(), vivo = !fim && (A.hora ? h !== null : lut.golpe?.aura); if (vivo) t = A.hora ? h : b.tAcao; else if (!fim) { fim = 1e-6; pressa = A.hora ? 1 : 2.1; } if (vivo && t > A.solta) fim = 1e-6; if (fim) fim += dt * pressa / (c.resto || 0.75); if (fim >= 1) { reg.dur = 0; return; }
      fx.tinge(lut); raiz.visible = true; while (!fim && pend.length && t >= pend[0][0]) pend.shift()[1](); peso = c.clima ? limita(vai(t, ...(c.quando || [A.cresce, A.abre])) * (1 - fim)) : 0; if (peso) ceu(c.clima, peso); c.anda({ t, dt, relogio, vivo: !fim, fim, cortada: pressa > 1 });
    };
    raiz.visible = false; cena.add(raiz); vivos.push(reg); return reg;
  };
}
/** Escreve a matriz da cópia `i` de uma fileira. */
const O = new T.Object3D(); export const poe = (m, i, p, r, s, q) => { O.position.set(...(p.isVector3 ? [p.x, p.y, p.z] : p)); if (q) O.quaternion.copy(q); else O.rotation.set(...(r || [0, 0, 0]), 'YXZ'); if (Array.isArray(s)) O.scale.set(...s.map((x) => (Math.abs(x) < 1e-4 ? 1e-4 : x))); else O.scale.setScalar(Math.max(1e-4, s ?? 1)); O.updateMatrix(); m.setMatrixAt(i, O.matrix); m.instanceMatrix.needsUpdate = true; };
