// Como cada lutador se defende. Quem usa magia ergue um escudo feito da matéria dele: o Cerne tece raízes, o Séptico sopra uma bolha de ácido, o Guerreiro das Sombras puxa o próprio manto para a frente, o Guerreiro das Chamas gira um redemoinho de fogo e cinzas, o Anúbis põe a areia para rodar em volta do bastão.
// Quem luta corpo a corpo recebe a pancada no próprio corpo (pedra, latão, braceletes) ou na arma (escudo, lâminas, haste da lança): aí o efeito nasce onde o golpe bate.
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { tubo, FOLHA } from './enfeites/formas.js';
import { linguas } from './fogo.js';
import { paleta } from './brasa.js';
import { cel, contorno, estado } from './balanca.js';
import { peca, junta } from './provocacoes/base.js';
import { solNegro } from './eclipse.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), amort = (k, dt) => 1 - Math.exp(-k * dt), limita = (x) => Math.min(1, Math.max(0, x)), suave = (x) => { x = limita(x); return x * x * (3 - 2 * x); };
const TINTA = '#0c0e18', BRANCO = new T.Color('#ffffff');

/** Some com o que ainda não brotou: `cresce` diz em que altura do crescimento (0 a 1) cada ponto aparece. */
const brota = (m, uK) => {
  m.onBeforeCompile = (s) => { s.uniforms.uK = uK; s.vertexShader = 'attribute float cresce;varying float vCresce;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvCresce=cresce;'); s.fragmentShader = 'uniform float uK;varying float vCresce;\n' + s.fragmentShader.replace('void main() {', 'void main() {\nif(vCresce>uK)discard;'); };
  m.customProgramCacheKey = () => 'brota'; return m;
};
/** Um tom por face, para o volume aparecer mesmo sem luz forte. */
const tons = (g, cor, [cima, meio, baixo] = [1.35, 1, 0.68]) => { const P = g.attributes.position, C = new Float32Array(P.count * 3), N = new Float32Array(P.count * 3), a = V(), b = V(), d = V(), c = new T.Color(); for (let i = 0; i < P.count; i += 3) { a.fromBufferAttribute(P, i); b.fromBufferAttribute(P, i + 1).sub(a); d.fromBufferAttribute(P, i + 2).sub(a); b.cross(d).normalize(); c.set(cor).multiplyScalar((b.y > 0.3 ? cima : b.y > -0.35 ? meio : baixo) * (0.9 + (i * 7 % 5) * 0.05)); for (let k = 0; k < 3; k++) { c.toArray(C, (i + k) * 3); b.toArray(N, (i + k) * 3); } } g.setAttribute('color', new T.BufferAttribute(C, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); return g; };
const so = (g, nomes) => { for (const n of Object.keys(g.attributes)) if (!nomes.includes(n)) g.deleteAttribute(n); return g; };

// ---------- Escudo de Raízes (Cerne) ----------
/** Um broquel em forma de folha: duas raízes mestras sobem do chão e se cruzam no alto, a do meio serpenteia e quatro ramos trançam a malha. Entre elas, a seiva fecha o vão. */
const RAIZES = (() => {
  let feito; return () => {
    if (feito) return feito;
    const M = (l) => l.map(([x, y, z]) => V(-x, y, z)), A = [[0.16, -0.3, 0.72], [0.36, 0.1, 0.88], [0.68, 0.62, 0.8], [0.77, 1.18, 0.74], [0.6, 1.72, 0.83], [0.24, 2.14, 0.96], [-0.1, 2.42, 1.0]], B = [[0.14, -0.3, 0.82], [0.4, 0.14, 0.98], [0.66, 0.72, 0.86], [0.74, 1.26, 0.78], [0.52, 1.82, 0.9], [0.14, 2.16, 1.06], [-0.2, 2.34, 1.02]];
    const R = [ // [caminho, grossuras, tom, nasce, termina]
      [A.map((p) => V(...p)), [0.12, 0.115, 0.1, 0.09, 0.075, 0.05, 0.006], '#5d4637', 0, 0.8], [M(B), [0.125, 0.115, 0.1, 0.085, 0.07, 0.045, 0.006], '#54402f', 0, 0.86],
      [[V(0.02, -0.3, 0.9), V(0.09, 0.32, 1.04), V(-0.1, 0.86, 1.1), V(0.1, 1.42, 1.09), V(-0.05, 1.88, 1.05), V(0.05, 2.12, 1.0)], [0.105, 0.095, 0.08, 0.066, 0.045, 0.006], '#6a5140', 0, 0.72],
      [[V(0.66, 0.6, 0.82), V(0.26, 0.86, 1.06), V(-0.2, 1.02, 1.14), V(-0.73, 1.24, 0.82)], [0.05, 0.052, 0.046, 0.016], '#4c392e', 0.36, 0.78], [[V(-0.64, 0.62, 0.86), V(-0.24, 0.72, 1.12), V(0.24, 0.62, 1.1), V(0.6, 0.42, 0.9)], [0.048, 0.05, 0.04, 0.012], '#60493a', 0.34, 0.7],
      [[V(0.77, 1.16, 0.77), V(0.3, 1.24, 1.12), V(-0.16, 1.52, 1.1), V(-0.62, 1.74, 0.84)], [0.046, 0.048, 0.042, 0.014], '#513c30', 0.5, 0.92], [[V(-0.74, 1.24, 0.8), V(-0.28, 1.36, 1.13), V(0.2, 1.68, 1.08), V(0.52, 1.84, 0.86)], [0.042, 0.044, 0.038, 0.012], '#6a5140', 0.54, 0.96],
    ];
    const nasce = (g, pts, a, b) => { const linha = new T.CatmullRomCurve3(pts), am = linha.getPoints(28), P = g.attributes.position, C = new Float32Array(P.count), p = V(); for (let i = 0; i < P.count; i++) { p.fromBufferAttribute(P, i); let k = 0, m = 9; am.forEach((q, j) => { const d = q.distanceToSquared(p); if (d < m) { m = d; k = j; } }); C[i] = a + (b - a) * k / 28; } g.setAttribute('cresce', new T.BufferAttribute(C, 1)); return g; };
    const pele = [], traco = [], seiva = [];
    for (const [pts, r, cor, a, b] of R) {
      pele.push(so(nasce(tons(tubo(pts, r, { liso: 2, n: 6 }), cor), pts, a, b), ['position', 'normal', 'color', 'cresce'])); traco.push(so(nasce(tubo(pts, r.map((x) => x + 0.026), { liso: 2, n: 6 }), pts, a, b), ['position', 'cresce']));
      const f = pts.map((p, i) => p.clone().add(V(0, 0, r[i] * 0.72))); if (r[0] > 0.09) seiva.push(so(nasce(tubo(f, r.map((x) => x * 0.34), { liso: 2, n: 4 }), f, a, b), ['position', 'cresce'])); // a seiva acesa numa fenda da casca
    }
    const FO = [[0.73, 1.42, 0.8, 1.1, 0.3], [-0.7, 1.5, 0.86, -1.2, 0.26], [-0.12, 2.38, 1.02, -0.5, 0.28], [0.12, 2.3, 1.06, 0.4, 0.24], [0.62, 0.5, 0.9, 1.9, 0.22], [-0.66, 0.8, 0.92, -1.8, 0.24], [0.02, 1.6, 1.16, 0.2, 0.16]], P = [], C = [], K = [], c = new T.Color();
    FO.forEach(([x, y, z, g, L], j) => { const f = FOLHA(L, L * 0.3), co = Math.cos(g), si = Math.sin(g), em = ([a, b], d = 0) => [x + a * co + b * si, y - a * si + b * co, z + d + b * 0.25]; for (let i = 0; i < f.length; i++) { P.push(...em([0, L * 0.45], 0.05), ...em(f[i]), ...em(f[(i + 1) % f.length])); c.set(i < f.length / 2 ? '#8fbf4f' : '#6a9440'); for (let k = 0; k < 3; k++) { C.push(c.r, c.g, c.b); K.push(0.62 + j * 0.05); } } });
    const folhas = new T.BufferGeometry(); folhas.setAttribute('position', new T.Float32BufferAttribute(P, 3)); folhas.setAttribute('color', new T.Float32BufferAttribute(C, 3)); folhas.setAttribute('normal', new T.Float32BufferAttribute(P.map((_, i) => [0, 0.55, 0.83][i % 3]), 3)); folhas.setAttribute('cresce', new T.Float32BufferAttribute(K, 1));
    // a película de seiva: a mesma folha, em facetas
    const L = 7, W = 4, meia = [0.2, 0.56, 0.7, 0.72, 0.6, 0.36, 0.04], em = (i, j) => { const y = 0.12 + i * 0.36, x = (j / W * 2 - 1) * meia[i]; return V(x, y, 1.0 - x * x * 0.42 + ((i + j) % 2) * 0.03); }, F = [], FC = [], FK = [];
    for (let i = 0; i < L - 1; i++) for (let j = 0; j < W; j++) { const q = [em(i, j), em(i, j + 1), em(i + 1, j + 1), em(i + 1, j)]; for (const t of (i + j) % 2 ? [[0, 1, 2], [0, 2, 3]] : [[0, 1, 3], [1, 2, 3]]) { const b = 0.45 + ((i * 5 + j * 3 + t[1]) % 4) * 0.2; for (const k of t) { F.push(q[k].x, q[k].y, q[k].z); FC.push(b, b, b); FK.push(0.45 + i * 0.09); } } }
    const filme = new T.BufferGeometry(); filme.setAttribute('position', new T.Float32BufferAttribute(F, 3)); filme.setAttribute('color', new T.Float32BufferAttribute(FC, 3)); filme.setAttribute('cresce', new T.Float32BufferAttribute(FK, 1));
    return (feito = { pele: mergeGeometries(pele), traco: mergeGeometries(traco), seiva: mergeGeometries(seiva), folhas, filme });
  };
})();

export function criarDefesas(fx, COR) {
  const p = V(), q = V(), r = V(), MADEIRA = ['#6a5140', '#8a6a4c', '#4c392e'], FOLHAS = ['#8fbf4f', '#6f9a45'], LODOS = [COR.acido, COR.bile, COR.lodo], luz = (op) => new T.MeshBasicMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, forceSinglePass: true, blending: T.AdditiveBlending, fog: false, ...op });

  /** Magia do Cerne. */
  function raizes(b) {
    const G = RAIZES(), o = new T.Group(), uK = { value: 0 }, cor = b.cor.energia.value, pele = brota(new T.MeshToonMaterial({ vertexColors: true, emissive: '#2a1608', emissiveIntensity: 0.5, side: T.DoubleSide }), uK), folha = brota(new T.MeshToonMaterial({ vertexColors: true, emissive: '#1d2a0c', side: T.DoubleSide }), uK), traco = brota(new T.MeshBasicMaterial({ color: TINTA, side: T.BackSide, fog: false }), uK), seiva = brota(new T.MeshBasicMaterial({ color: cor, fog: false }), uK), filme = brota(luz({ color: cor, vertexColors: true, opacity: 0 }), uK);
    const M = [new T.Mesh(G.pele, pele), new T.Mesh(G.traco, traco), new T.Mesh(G.seiva, seiva), new T.Mesh(G.folhas, folha), new T.Mesh(G.filme, filme)]; M[0].castShadow = true; M[4].renderOrder = 3; for (const m of M) m.frustumCulled = false; o.add(...M); o.visible = false; b.raiz.add(o);
    let k = 0, pulso = 0, on = false; const onde = (y = 1.2) => o.localToWorld(p.set(0, y, 1.05));
    return {
      passo(liga, dt) {
        if (liga && !on && dt) { b.raiz.updateMatrixWorld(true); const c = onde(0.1); fx.pedras(c, 5, MADEIRA, { f: 3, cima: 2.4, t: 0.08, d: 0.6 }); fx.anel(c.setY(0.05), COR.energia, 0.3, 1.15, 0.3, { chao: true }); } on = liga;
        k = liga ? Math.min(1, k + dt / 0.17) : Math.max(0, k - dt / 0.14); pulso *= Math.exp(-7 * dt); o.visible = k > 0.01; if (!o.visible) return; uK.value = k * 1.02; seiva.color.copy(cor).lerp(BRANCO, 0.12 + pulso * 0.7); filme.color.copy(cor); filme.opacity = 0.24 * k + pulso * 0.6;
        const x = liga ? 1 : suave(k * 1.2), t = b.t * 1.8; o.scale.set((0.9 + 0.1 * k) * (1 + pulso * 0.05), 0.35 + 0.65 * x + pulso * 0.02, 1 - pulso * 0.09); o.position.y = -0.4 * (1 - x); o.rotation.set(pulso * -0.05, Math.sin(t) * 0.012, Math.sin(t * 0.7) * 0.01);
      },
      bate(P, dir, d, forte) { pulso = 1; const c = onde(); fx.anel(c, COR.energia, 0.2, forte ? 1.3 : 1, 0.3, { fino: true }); fx.pedras(c, forte ? 7 : 4, MADEIRA, { f: 4, t: 0.08, dir: q.copy(dir).negate(), d: 0.6, g: 12, raio: 0.3 }); fx.estilhaca(c, 7, [COR.energia, COR.gelo, ...FOLHAS], { f: 4.4, t: 0.12, dir: q, d: 0.5, g: 4, alonga: 0.8, raio: 0.3 }); },
      apara(P, dir) { pulso = 1.6; const c = onde(); fx.estilhaca(c, 14, [...FOLHAS, COR.energia, COR.gelo], { f: 6.5, t: 0.14, dir: q.copy(dir).negate(), d: 0.7, g: 2, raio: 0.45 }); },
      quebra(P, dir) { k = 0; const c = onde(); fx.pedras(c, 22, MADEIRA, { f: 6.5, cima: 1.2, t: 0.16, d: 0.9, g: 13, dir, raio: 0.7, firme: 0.35 }); fx.estilhaca(c, 24, [...FOLHAS, COR.energia, COR.gelo], { f: 7, t: 0.18, dir, d: 0.8, g: 5, raio: 0.7, firme: 0.35 }); },
    };
  }

  /** Magia do Séptico: uma bolha de ácido grosso, presa entre a garra e o chão. Incha, treme quando apanha e estoura. */
  function membrana(b) {
    const A = 5, S = 16, RX = 0.86, RY = 1.02, base = [], o = new T.Group(), sorte = (i) => { const h = Math.sin(i * 91.7 + 3.1) * 437.5; return h - Math.floor(h); }; let k = 0, vk = 0, pulso = 0, on = false, gota = 0;
    for (let a = 0; a <= A; a++) for (let s = 0; s < S; s++) { const f = a / A, g = s / S * Math.PI * 2 + (a % 2) * Math.PI / S, bo = a === A ? 1 + (sorte(s) - 0.5) * 0.14 : 1; base.push(V(Math.cos(g) * RX * f * bo, Math.sin(g) * RY * f * bo, 0.4 * Math.cos(f * Math.PI / 2))); }
    const T3 = [], cores = [], c = new T.Color(), PELE = [['#e6f27c', 0.16], ['#c9dc48', 0.22], ['#a9bd36', 0.32], ['#7f942d', 0.5], ['#4d5c18', 0.8]]; for (let a = 0; a < A; a++) for (let s = 0; s < S; s++) { const i = (x, y) => x * S + (y + S) % S, u = a % 2, F = [[i(a, s), i(a + 1, s), i(a + 1, s + 1)], [i(a, s), i(a + 1, s + 1), i(a, s + 1)]], F2 = [[i(a, s), i(a + 1, s), i(a, s + 1)], [i(a, s + 1), i(a + 1, s), i(a + 1, s + 1)]]; for (const t of u ? F2 : F) { if (!a && t.filter((x) => x < S).length > 1) continue; T3.push(...t); const [h, op] = PELE[a], tom = 0.88 + sorte(T3.length) * 0.24; c.set(h).multiplyScalar(tom); for (let n = 0; n < 3; n++) cores.push(c.r, c.g, c.b, op); } }
    const g = new T.BufferGeometry(), pos = new T.BufferAttribute(new Float32Array(T3.length * 3), 3); g.setAttribute('position', pos); g.setAttribute('color', new T.Float32BufferAttribute(cores, 4)); const bolha = new T.Mesh(g, luz({ vertexColors: true, blending: T.NormalBlending }));
    const aro = new T.Mesh(new T.BufferGeometry(), new T.MeshToonMaterial({ color: '#7d8c2b', emissive: '#2c3417', side: T.DoubleSide })), tinta = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: TINTA, side: T.BackSide, fog: false })), AN = 5, PA = new T.BufferAttribute(new Float32Array(S * AN * 6 * 3), 3), PT = PA.clone(); aro.geometry.setAttribute('position', PA); tinta.geometry.setAttribute('position', PT); aro.geometry.setAttribute('normal', new T.BufferAttribute(new Float32Array(PA.array.length), 3)); const grosso = Array.from({ length: S }, (_, s) => 0.05 + sorte(s + 40) * 0.05);
    const olho = new T.IcosahedronGeometry(1, 0), bolhas = Array.from({ length: 9 }, (_, i) => { const m = new T.Mesh(olho, new T.MeshBasicMaterial({ color: ['#e6f27c', '#c4d650', '#93a836'][i % 3], transparent: true, opacity: 0.85, fog: false })); m.userData = { a: sorte(i + 9) * 1.4 - 0.7, f: sorte(i + 21), v: 0.25 + sorte(i + 33) * 0.35, s: 0.03 + sorte(i + 5) * 0.045 }; m.renderOrder = 4; o.add(m); return m; });
    o.add(tinta, aro, bolha); bolha.renderOrder = 3; for (const m of [bolha, aro, tinta]) m.frustumCulled = false; o.position.set(-0.06, 1.24, 0.72); o.visible = false; b.raiz.add(o); const pts = base.map((x) => x.clone()), volta = (A - 0) * S, onde = () => o.localToWorld(p.set(0, 0.1, 0.4));
    const anel = (at, e) => { const C2 = []; for (let s = 0; s < S; s++) { const c0 = pts[volta + s], f = q.copy(c0).setZ(0).normalize(), R = grosso[s] * (1 + 0.15 * Math.sin(b.t * 3 + s)) + e; C2.push(Array.from({ length: AN }, (_, n) => { const a = n / AN * Math.PI * 2; return V(c0.x + f.x * Math.cos(a) * R, c0.y + f.y * Math.cos(a) * R, c0.z + Math.sin(a) * R); })); } let i = 0; const poe = (x) => at.setXYZ(i++, x.x, x.y, x.z); for (let s = 0; s < S; s++) for (let n = 0; n < AN; n++) { const a = C2[s][n], d = C2[(s + 1) % S][n], e2 = C2[(s + 1) % S][(n + 1) % AN], h = C2[s][(n + 1) % AN]; poe(a); poe(d); poe(e2); poe(a); poe(e2); poe(h); } at.needsUpdate = true; };
    return {
      passo(liga, dt) {
        if (liga && !on && dt) { b.osso(b.modelo.garra || 'RightHand', p); fx.goteja(p, 8); } on = liga; const h = Math.min(dt, 0.033); vk += ((liga ? 1 : 0) - k) * (liga ? 520 : 420) * h - vk * (liga ? 25 : 40) * h; k = Math.max(0, k + vk * h); pulso *= Math.exp(-5 * dt); o.visible = liga || k > 0.03; if (!o.visible) return;
        const t = b.t; for (let i = 0; i < base.length; i++) { const x = base[i], a = (i / S) | 0, f = a / A, onda = Math.sin(t * 2.6 + i * 1.7) * 0.012 + Math.sin(t * 5 + f * 6) * 0.01, soco = pulso * Math.sin(f * 7 - (1 - pulso) * 16) * 0.11 * (1 - f * 0.4); pts[i].set(x.x * (1 + onda + soco * 0.3), x.y * (1 - onda) - (x.y < 0 ? 0.06 * f * Math.max(0, Math.sin(t * 1.7 + i)) : 0), x.z + soco - pulso * 0.16 * (1 - f)); }
        T3.forEach((i, n) => pos.setXYZ(n, pts[i].x, pts[i].y, pts[i].z)); pos.needsUpdate = true; anel(PA, 0); anel(PT, 0.018); aro.geometry.computeVertexNormals(); bolha.material.opacity = Math.min(1, 0.9 + pulso * 0.3); bolha.material.color.setScalar(1 + pulso * 0.6);
        for (const m of bolhas) { const u = m.userData, f = (t * u.v + u.f) % 1, y = f * 1.7 - 0.85, x = u.a * (1 - Math.abs(y) * 0.5) + Math.sin(t * 2 + u.f * 9) * 0.03; m.position.set(x, y, 0.4 * Math.sqrt(Math.max(0, 1 - (x / RX) ** 2 - (y / RY) ** 2)) + 0.01); m.scale.setScalar(u.s * (f < 0.1 ? f * 10 : f > 0.93 ? (1 - f) * 14 : 1)); }
        o.scale.set(Math.max(0.01, k), Math.max(0.01, k * (2 - Math.min(1.4, k)) * 0.5 + k * 0.5), Math.max(0.01, k)); if (!dt) return; gota -= dt; if (gota <= 0) { gota = 0.16; const s = 9 + ((t * 7) | 0) % 6; o.localToWorld(q.copy(pts[volta + s])); fx.estilhaca(q, 1, LODOS, { f: 0.4, g: 8, t: 0.1, d: 0.6, raio: 0.04, cima: 0 }); }
      },
      bate(P, dir, d, forte) { pulso = 1; const c = onde(); fx.anel(c, COR.acido, 0.2, forte ? 1.25 : 0.95, 0.34, { fino: true }); fx.estilhaca(c, forte ? 18 : 11, LODOS, { f: 5, t: 0.14, dir: q.copy(dir).negate(), d: 0.6, g: 11, alonga: 0.9, raio: 0.25 }); },
      apara(P, dir) { pulso = 1.4; fx.estilhaca(onde(), 20, LODOS, { f: 7.5, t: 0.16, dir: q.copy(dir).negate(), d: 0.6, g: 9, alonga: 1.6, raio: 0.3 }); },
      quebra(P, dir) { k = vk = 0; const c = onde(); fx.anel(c, COR.bile, 0.4, 1.7, 0.36); fx.estilhaca(c, 40, LODOS, { f: 7.5, t: 0.2, dir, d: 0.8, g: 11, raio: 0.7, firme: 0.3, alonga: 0.7 }); },
    };
  }

  /** Barreira de Sombra: a massa do manto sai das costas, dá a volta pelos dois lados e se fecha na frente dele num escudo vivo de barra rasgada. Duas gavinhas o prendem aos ombros. */
  function veu(b) {
    const C = 8, L = 7, base = [], T3 = [], cores = [], c = new T.Color(), sorte = (i) => { const h = Math.sin(i * 73.1 + 1.7) * 517.3; return h - Math.floor(h); }, meia = [0.4, 0.68, 0.88, 0.95, 0.92, 0.84, 0.76, 0.7], alto = [2.18, 2.02, 1.74, 1.42, 1.08, 0.74, 0.42, 0.12];
    // cada ponto guarda o ângulo em volta dele (0 = à frente), a altura e a distância; fechado, o véu fica todo nas costas
    for (let i = 0; i <= L; i++) for (let j = 0; j <= C; j++) { const u = j / C * 2 - 1, dente = i === L ? (j % 2 ? 0.3 : -0.03) * (0.55 + 0.9 * sorte(j)) : i === 0 ? (j % 2 ? -0.07 : 0.05 + (j === 4 ? 0.2 : 0)) : 0; base.push({ a: u * meia[i] * 1.02, y: alto[i] + dente + 0.07 * Math.cos(u * 2.6), r: 1.04 + ((i + j) % 2) * 0.045 - 0.1 * u * u, u, i }); }
    const id = (i, j) => i * (C + 1) + j; for (let i = 0; i < L; i++) for (let j = 0; j < C; j++) for (const F of (i + j) % 2 ? [[id(i, j), id(i + 1, j), id(i + 1, j + 1)], [id(i, j), id(i + 1, j + 1), id(i, j + 1)]] : [[id(i, j), id(i + 1, j), id(i, j + 1)], [id(i, j + 1), id(i + 1, j), id(i + 1, j + 1)]]) {
      T3.push(...F); const u = F.reduce((n, x) => n + Math.abs(base[x].u), 0) / 3, v = F.reduce((n, x) => n + base[x].i, 0) / 3 / L, meio = Math.hypot(u, (v - 0.42) * 1.7), tom = 0.55 + 0.9 * sorte(T3.length); c.setRGB(0.02, 0.012, 0.045).multiplyScalar(tom); for (let n = 0; n < 3; n++) cores.push(c.r, c.g, c.b, 0.46 + 0.48 * suave((meio - 0.12) / 0.7)); // no meio dá para ver a máscara por trás
    }
    const o = new T.Group(), P1 = new T.BufferAttribute(new Float32Array(T3.length * 3), 3), g1 = new T.BufferGeometry().setAttribute('position', P1).setAttribute('color', new T.Float32BufferAttribute(cores, 4)), pano = new T.Mesh(g1, luz({ vertexColors: true, blending: T.NormalBlending })), energia = b.cor.energia.value; pano.renderOrder = 4; pano.frustumCulled = false; o.add(pano);
    // a beirada acesa e as veias: tubos finos por cima do pano
    const volta = []; for (let j = 0; j <= C; j++) volta.push(id(0, j)); for (let i = 1; i <= L; i++) volta.push(id(i, C)); for (let j = C - 1; j >= 0; j--) volta.push(id(L, j)); for (let i = L - 1; i >= 0; i--) volta.push(id(i, 0)); const veias = [[id(1, 4), id(2, 3), id(3, 4), id(4, 5), id(5, 4)], [id(3, 4), id(3, 2), id(4, 1)], [id(3, 4), id(2, 6), id(3, 7)]];
    const fios = [volta, ...veias].map((l, k) => { const m = new T.Mesh(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array((l.length - 1) * 18), 3)), luz({ color: energia, opacity: 0.9 })); m.renderOrder = 5; m.frustumCulled = false; o.add(m); return { l, m, larg: k ? 0.011 : 0.02 }; });
    const cristal = new T.Mesh(new T.OctahedronGeometry(1, 0), luz({ color: energia })), nucleo = new T.Mesh(cristal.geometry, new T.MeshBasicMaterial({ color: '#efe2ff', fog: false })); nucleo.scale.setScalar(0.5); cristal.add(nucleo); cristal.renderOrder = 6; o.add(cristal);
    const tiras = [1, -1].map((s) => ({ s, x: fx.tentaculo(energia, 10, 5), pts: Array.from({ length: 11 }, () => V()) })); for (const f of tiras) o.add(f.x.o); o.visible = false; b.raiz.add(o);
    const pts = base.map(() => V()); let k = 0, pulso = 0, on = false, solta = 0; const onde = (y = 1.35) => b.raiz.localToWorld(p.set(0, y, 1.08)), tinta = () => ['#241a3d', '#' + energia.getHexString(), '#efe2ff'];
    return {
      passo(liga, dt) {
        if (liga && !on && dt) { for (const l of ['LeftArm', 'RightArm']) { b.osso(l, q); fx.nevoa(q.addScaledVector(frente(b), -0.25), 3, { f: 1, r: 0.2, d: 0.4, cor: tinta()[1] }); } } on = liga;
        k = liga ? Math.min(1, k + dt / 0.2) : Math.max(0, k - dt / 0.16); pulso *= Math.exp(-6 * dt); o.visible = k > 0.01; if (!o.visible) return; const t = b.t, h = 1 - (1 - k) ** 2;
        base.forEach((x, n) => { const abre = suave(h * 1.5 - Math.abs(x.u) * 0.5), lado = x.u === 0 ? (x.i % 2 ? 1 : -1) * 0.02 : x.u, a = x.a * abre + Math.sign(lado) * (Math.PI - Math.abs(x.a) * 0.6) * (1 - abre), on2 = Math.sin(t * 2.3 + n * 0.9) * 0.018 + Math.sin(t * 4.1 - x.i * 1.1) * 0.02 * (x.i / L), soco = pulso * Math.sin(x.i * 1.3 + Math.abs(x.u) * 4 - (1 - pulso) * 14) * 0.09, r = (x.r + on2 + soco - pulso * 0.12 * (1 - Math.abs(x.u))) * (0.42 + 0.58 * abre), y = x.y + (x.i > 4 ? 0.05 * Math.sin(t * 3 + n * 2.1) : 0.012 * Math.sin(t * 2 + n)); pts[n].set(Math.sin(a) * r, y * (0.75 + 0.25 * abre) + 0.3 * (1 - abre), Math.cos(a) * r - 0.02); });
        T3.forEach((i, n) => P1.setXYZ(n, pts[i].x, pts[i].y, pts[i].z)); P1.needsUpdate = true; pano.material.opacity = Math.min(1, h * 1.1); pano.material.color.setScalar(1 + pulso * 2.4);
        for (const { l, m, larg } of fios) { const P = m.geometry.attributes.position; let n = 0; const w = larg * (1 + pulso * 1.6); for (let i = 0; i < l.length - 1; i++) { const a = pts[l[i]], d = pts[l[i + 1]], x = r.copy(d).sub(a), L2 = Math.hypot(x.x, x.y) || 1, nx = -x.y / L2 * w, ny = x.x / L2 * w, z = 0.012; P.setXYZ(n++, a.x + nx, a.y + ny, a.z + z); P.setXYZ(n++, a.x - nx, a.y - ny, a.z + z); P.setXYZ(n++, d.x + nx, d.y + ny, d.z + z); P.setXYZ(n++, d.x + nx, d.y + ny, d.z + z); P.setXYZ(n++, a.x - nx, a.y - ny, a.z + z); P.setXYZ(n++, d.x - nx, d.y - ny, d.z + z); } P.needsUpdate = true; m.material.opacity = (0.72 + 0.2 * Math.sin(t * 5) + pulso) * h; m.material.color.copy(energia).lerp(BRANCO, Math.min(0.8, pulso * 0.6)); }
        cristal.position.copy(pts[id(3, 4)]); cristal.position.z += 0.05; const s = h * (1 + 0.08 * Math.sin(t * 6) + pulso * 0.5); cristal.scale.set(0.055 * s + 1e-4, 0.12 * s + 1e-4, 0.05 * s + 1e-4); cristal.material.color.copy(energia);
        for (const f of tiras) { b.osso(f.s > 0 ? 'LeftShoulder' : 'RightShoulder', q); b.raiz.worldToLocal(q); q.y += 0.1; q.z -= 0.2; const fim = pts[id(2, f.s > 0 ? C : 0)]; for (let i = 0; i <= 10; i++) { const u = i / 10, v = f.pts[i].copy(q).lerp(fim, u), arco = Math.sin(u * Math.PI); v.x += f.s * arco * 0.3; v.y += arco * 0.16 + Math.sin(t * 5 + i + f.s) * 0.02; v.z -= arco * 0.1; } f.x.poe(f.pts, (u) => (0.075 - 0.045 * u) * h); f.x.op(h); }
        if (dt && (solta -= dt) <= 0) { solta = 0.12; const n = id(L, Math.floor(Math.random() * (C + 1))); b.raiz.localToWorld(q.copy(pts[n])); fx.nevoa(q, 1, { f: 0.4, r: 0.12, d: 0.5, cor: tinta()[1], sobe: 0.2 }); }
      },
      bate(P, dir, d, forte) { pulso = 1; const e = onde(), T_ = tinta(); fx.anel(e, T_[1], 0.2, forte ? 1.35 : 1, 0.32, { fino: true }); fx.cristais(e, forte ? 9 : 5, T_, { dir: q.copy(dir).negate(), f: 5, raio: 0.25 }); fx.nevoa(e, forte ? 6 : 3, { f: 2, r: 0.2, d: 0.45, dir: q, cor: T_[1], atrito: 3 }); },
      // o aparo: a sombra engole a pancada e devolve um clarão
      apara(P, dir) { pulso = 2; const e = onde(), T_ = tinta(); fx.veu({ b, dir: b.raiz.rotation.y }, 'implode', { membro: 'Ambos' }); fx.clarao(e, T_[1], 2); fx.anel(e, T_[1], 1.8, 0.2, 0.24); fx.cristais(e, 14, T_, { dir: q.copy(dir).negate(), f: 8 }); },
      quebra(P, dir) { k = 0; const e = onde(), T_ = tinta(); fx.nevoa(e, 18, { f: 3.4, r: 0.32, d: 0.8, raio: 0.6, dir, cor: T_[1], atrito: 2.4 }); fx.cristais(e, 26, T_, { dir, f: 7.5, raio: 0.6, firme: 0.3 }); fx.anel(e, T_[1], 0.4, 1.8, 0.4); },
    };
  }

  /** Barreira Pirotécnica: labaredas e cinzas em redemoinho na frente dos braços cruzados. Três voltas de fogo que correm para o centro, uma casca translúcida e a fuligem por fora. */
  function fogo(b) {
    const N = 54, M = 30, o = new T.Group(), chama = linguas(N), fria = new T.Color(), cinza = new T.InstancedMesh(new T.TetrahedronGeometry(1, 0), new T.MeshBasicMaterial({ color: '#2a211e', fog: false }), M), O = new T.Object3D(), c = new T.Color(); let QUENTES, minha = null; chama.frustumCulled = cinza.frustumCulled = false; chama.renderOrder = 4; cinza.renderOrder = 4;
    // a casca: calota facetada, clara na borda e quase vazia no meio (dá para ver o rosto dele)
    const casca = (() => { const A = 12, F = [0.18, 0.55, 0.82, 1.02], P = [], C = [], at = (i, j) => { const a = (j + (i % 2) * 0.5) / A * Math.PI * 2, r = F[i]; return [Math.cos(a) * r, Math.sin(a) * r, -0.34 * r * r]; }, op = [0.04, 0.12, 0.3, 0.62], tom = [[1, 0.75, 0.3], [1, 0.6, 0.16], [1, 0.42, 0.08], [0.95, 0.24, 0.03]]; for (let i = 0; i < 3; i++) for (let j = 0; j < A; j++) for (const T3 of [[[i, j], [i + 1, j], [i + 1, j + 1]], [[i, j], [i + 1, j + 1], [i, j + 1]]]) for (const [x, y] of T3) { P.push(...at(x, y)); C.push(...tom[x], op[x] * (0.8 + 0.4 * ((j * 7 + i * 3) % 5) / 5)); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 4)); return new T.Mesh(g, luz({ vertexColors: true })); })(); casca.renderOrder = 3; casca.frustumCulled = false;
    // a cor do fogo dele, refeita quando muda no guarda-roupa
    const CRUA = casca.geometry.attributes.color.array.slice(), cores = () => { const A = paleta(b.visual.energia); if (A === minha) return A; minha = A; QUENTES = ['#fff0a8', '#ffc53a', '#ff8a1f', '#f2500f', '#b52408'].map((x) => new T.Color(A.q(x))); const C = casca.geometry.attributes.color, v = V(); for (let i = 0; i < C.count; i++) { v.fromArray(CRUA, i * 4).applyMatrix3(A.tom).max(V()).toArray(C.array, i * 4); } C.needsUpdate = true; return A; };
    o.add(casca, chama, cinza); o.position.set(0, 1.42, 0.86); o.visible = false; b.raiz.add(o); let k = 0, pulso = 0, on = false, solta = 0; const onde = () => b.raiz.localToWorld(p.set(0, 1.42, 0.95));
    return {
      passo(liga, dt) {
        if (liga && !on && dt) { const e = onde(); fx.chama(e, 14, { f: 3, abre: 1, t: 0.24, d: 0.36, raio: 0.3 }); fx.anel(e, cores().fogo, 0.2, 1.3, 0.26); } on = liga;
        k = liga ? Math.min(1, k + dt / 0.16) : Math.max(0, k - dt / 0.14); pulso *= Math.exp(-6 * dt); o.visible = k > 0.01; if (!o.visible) return; cores(); const t = b.t, h = 1 - (1 - k) ** 2, R = 1.0 * h * (1 + 0.16 * pulso);
        for (let i = 0; i < N; i++) { // cada volta entra numa espiral: nasce fora, corre para dentro e some
          const v = i % 3, f = (i / N * 3 + t * (0.5 + 0.12 * v)) % 1, a = i * 2.39996 + t * (5.2 - v * 0.7) + f * 2.6, r = R * (1.06 - 0.62 * f), s = (0.2 + 0.1 * Math.sin(i * 7.3)) * Math.sin(Math.PI * Math.min(1, f * 1.15 + 0.06)) * h * (1 + 0.5 * pulso); O.position.set(Math.cos(a) * r, Math.sin(a) * r, -0.34 * r * r + 0.06 * Math.sin(i + t * 9)); O.rotation.set(0, 0, a + 0.42); O.scale.set(s * 0.95, s * 1.75, s * 0.7); O.updateMatrix(); chama.setMatrixAt(i, O.matrix); const u = f * 1.2 + (i % 5) * 0.12, n = Math.max(0, 3.4 - u * 3.2); const l = Math.min(4, Math.floor(n)), br = Math.min(0.7, pulso * 0.5); chama.pinta(i, c.copy(QUENTES[l]).lerp(BRANCO, br), fria.copy(QUENTES[Math.min(4, l + 1)]).lerp(BRANCO, br * 0.5));
        }
        for (let i = 0; i < M; i++) { const a = i * 1.7 + t * (7 + i % 3), r = R * (0.95 + 0.26 * Math.abs(Math.sin(i * 3.1 + t))), s = (0.03 + 0.03 * Math.abs(Math.sin(i * 5.3))) * h; O.position.set(Math.cos(a) * r, Math.sin(a) * r, -0.3 * r * r + 0.12 * Math.sin(i * 2 + t * 5)); O.rotation.set(t * 5 + i, t * 4, i); O.scale.setScalar(s); O.updateMatrix(); cinza.setMatrixAt(i, O.matrix); }
        chama.instanceMatrix.needsUpdate = cinza.instanceMatrix.needsUpdate = true; casca.scale.set(R, R, h); casca.rotation.z = -t * 2.2; casca.material.opacity = (0.75 + 0.12 * Math.sin(t * 17) + pulso * 0.6) * h;
        if (dt && (solta -= dt) <= 0) { solta = 0.05; const a = Math.random() * 6.28; b.raiz.localToWorld(q.set(Math.cos(a) * R, 1.42 + Math.sin(a) * R, 0.6)); fx.brasas(q, 1, { f: 0.8 }); if (Math.random() < 0.4) fx.cinzas(q, 1, { f: 0.8 }); }
      },
      bate(P, dir, d, forte) { pulso = 1; const e = onde(), f = q.copy(dir).negate().clone(); fx.anel(e, cores().sol, 0.2, forte ? 1.4 : 1.05, 0.3); fx.chama(e, forte ? 14 : 8, { f: 3.6, dir: f, abre: 0.9, t: 0.22, d: 0.36, atrito: 4 }); fx.cinzas(e, forte ? 8 : 4, { f: 3, dir: f }); fx.brasas(e, 6, { f: 3.6, dir: f }); },
      apara(P, dir) { pulso = 2.2; const e = onde(); fx.anel(e, cores().claro, 1.7, 0.2, 0.2); fx.chama(e, 22, { f: 6, dir: q.copy(dir).negate().clone(), abre: 0.8, t: 0.3, d: 0.42, atrito: 4 }); },
      quebra(P, dir) { k = 0; const e = onde(); fx.cinzas(e, 26, { f: 5, dir, raio: 0.6 }); fx.chama(e, 24, { f: 6, dir, abre: 1, t: 0.26, d: 0.5 }); fx.fumaca(e, 6, { f: 2.4, dir, r: 0.26 }); fx.anel(e, cores().magma, 0.4, 1.8, 0.4); },
    };
  }

  // ---------- corpo e arma: nada na frente dele; quem fala é o material que recebe a pancada ----------
  /** Entre os dois antebraços, um pouco à frente: é ali que o golpe bate. */
  const nosBracos = (b, dir, t = 0.55) => { p.set(0, 0, 0); for (const l of ['Left', 'Right']) { b.osso(l + 'ForeArm', q); b.osso(l + 'Hand', r); p.add(q.lerp(r, t)); } return p.multiplyScalar(0.5).addScaledVector(dir, -0.2); };
  /** Muralha de Corda do Espantalho: a corda sobe das mangas e se enrola nos dois antebraços cruzados, e uma terceira dá a volta por trás e fecha o xis. Onde a pancada bate, a brasa aparece por dentro. */
  function cordas(b) {
    const FIO = ['#b7965f', '#8f7142', '#cba974'], espira = (voltas, R, r, N = 58) => { const pts = Array.from({ length: N + 1 }, (_, i) => { const t = i / N, a = t * voltas * Math.PI * 2, k = R * (1 - 0.2 * t); return V(Math.cos(a) * k, t, Math.sin(a) * k); }); return tubo(pts, r, { n: 5 }); }, braco = junta(peca(espira(4.6, 0.155, 0.03), (m, n, f) => FIO[(f >> 3) % 3], { idade: -1 })), nos = [];
    const u = estado(fx.tinta('#ff7a1e'), { topo: 9 }), geo = (g) => { const P = g.attributes.position, I = g.attributes.idade; for (let i = 0; i < P.count; i++) I.setX(i, Math.max(0, P.getY(i)) * 0.8); g.attributes.eixo.array.set(P.array); return g; }; geo(braco);
    const pele = cel(u, { cresce: true, dupla: true }), risco = contorno(u, 0.012, { cresce: true }), faz = () => { const m = new T.Mesh(braco, pele), t = new T.Mesh(braco, risco); m.add(t); m.frustumCulled = t.frustumCulled = false; m.visible = false; m.userData.proprio = true; b.raiz.add(m); nos.push(m); return m; }, E = faz(), D = faz(); let k = 0, pulso = 0, on = false, tb = 0; const inv = new T.Matrix4(), y = V(), x = V(), z = V(), meio = () => { b.osso('LeftForeArm', p); b.osso('RightForeArm', q); p.lerp(q, 0.5); return p.addScaledVector(frente(b), 0.2).clone(); };
    const veste = (m, cot, mao) => { b.osso(cot, p); b.osso(mao, q); inv.copy(b.raiz.matrixWorld).invert(); p.applyMatrix4(inv); q.applyMatrix4(inv); y.subVectors(q, p); const L = y.length(); y.normalize(); x.set(0, 0, 1).addScaledVector(y, -y.z).normalize(); z.crossVectors(x, y); m.matrixAutoUpdate = false; m.matrix.makeBasis(x, y.multiplyScalar(L * 0.92), z).setPosition(p.addScaledVector(y, 0.06)); m.matrixWorldNeedsUpdate = true; };
    return {
      passo(liga, dt) {
        if (liga && !on && dt) { const c = meio(); fx.corda((v) => b.osso('LeftHand', v), (v) => b.osso('RightForeArm', v), 0.42, (t) => t / 0.12, () => on, { larg: 0.03, onda: 0.5 }); fx.corda((v) => b.osso('RightHand', v), (v) => b.osso('LeftForeArm', v), 0.42, (t) => t / 0.12, () => on, { larg: 0.03, onda: 0.5 }); fx.palhinha(c, 5, { f: 1.8 }); } on = liga;
        k = liga ? Math.min(1, k + dt / 0.16) : Math.max(0, k - dt / 0.14); pulso *= Math.exp(-6 * dt); for (const m of nos) m.visible = k > 0.02; if (k <= 0.02) return; u.uCresce.value = k * 1.1; u.uBanho.value = 0.35 + pulso * 1.6; u.uLume.value.set(fx.tinta(pulso > 0.6 ? '#ffd05a' : '#ff7a1e')); veste(E, 'LeftForeArm', 'LeftHand'); veste(D, 'RightForeArm', 'RightHand');
        if (dt && on && (tb -= dt) <= 0) { tb = 0.09; b.osso(Math.random() < 0.5 ? 'LeftHand' : 'RightHand', q); fx.brasas(q, 1, { f: 0.5, raio: 0.12, d: 0.7, t: 0.04 }); }
      },
      bate(P, dir, d, forte) { pulso = 1; const c = meio(), f = fora(dir); fx.anel(c, fx.tinta('#ff7a1e'), 0.18, forte ? 1.05 : 0.8, 0.28); fx.brasas(c, forte ? 12 : 7, { f: 4.6, dir: f, d: 0.5 }); fx.palhinha(c, forte ? 9 : 5, { f: 4, dir: f, cores: FIO }); fx.chama(c, forte ? 5 : 3, { f: 2.4, dir: f, t: 0.12, d: 0.3 }); },
      apara(P, dir) { pulso = 2; const c = meio(), f = fora(dir); fx.clarao(c, fx.tinta('#ffb52e'), 1.2); fx.penas(c, 9, { f: 4.4, dir: f }); fx.palhinha(c, 10, { f: 6, dir: f, cores: FIO }); fx.explode(c, 0.45, f, { cinza: 1 }); },
      quebra(P, dir) { k = 0; const c = meio(); fx.palhinha(c, 26, { f: 6.4, dir, firme: 0.3, raio: 0.4, cores: FIO }); fx.brasas(c, 16, { f: 5, dir, firme: 0.3 }); fx.cinzas(c, 8, { f: 2.6, raio: 0.4 }); fx.anel(c, fx.tinta('#ff7a1e'), 0.3, 1.6, 0.4); },
    };
  }

  /** Orbe do Eclipse: um sol negro pequeno na frente das palmas e, em volta dele, uma cúpula de calor que o halo projeta. A borda queima; o meio deixa ver o lutador. */
  function orbe(b) {
    const u = { uK: { value: 0 }, uT: { value: 0 }, uP: { value: 0 }, uTom: { value: null } }, g = new T.Group(), casca = new T.Mesh(new T.IcosahedronGeometry(1, 5), new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: T.FrontSide, vertexShader: 'varying vec3 vP,vN,vV;void main(){vP=position;vec4 m=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',
      fragmentShader: `uniform float uK,uT,uP;uniform mat3 uTom;varying vec3 vP,vN,vV;
void main(){float corte=vP.z-(.92-1.02*uK);if(corte<0.)discard;float f=pow(1.-abs(dot(normalize(vN),normalize(vV))),2.4),a=atan(vP.y,vP.x),r=length(vP.xy),raio=smoothstep(.62,.8,abs(sin(a*4.+uT*.35)))*smoothstep(.3,.95,r),onda=.5+.5*sin(r*17.-uT*5.),o=.05+.62*f+.2*raio+.07*onda+uP*(.3*onda+.1);
if(corte<.035)o=.95;o=floor(o*7.+.5)/7.;vec3 c=mix(vec3(.72,.07,.006),vec3(1.,.33,.03),smoothstep(.05,.5,o));c=mix(c,vec3(1.,.82,.42),smoothstep(.55,.95,o));gl_FragColor=vec4(max(vec3(0.),uTom*c),clamp(o,0.,.92));
#include <colorspace_fragment>
}` })); casca.scale.set(0.86, 1.04, 0.62); casca.renderOrder = 5; casca.userData.proprio = true; const nucleo = new T.Group(); let S = null, cor = '', k = 0, pulso = 0, on = false, solta = 0; g.add(casca, nucleo); g.position.set(0, 1.28, 0.34); g.visible = false; b.raiz.add(g); const onde = () => g.localToWorld(p.set(0, 0.06, 0.66)).clone();
    return {
      passo(liga, dt) {
        const e = fx.tinta('#ff7a1e'); if (e !== cor) { cor = e; if (S) nucleo.remove(S.g); S = solNegro(fx.tinta, { n: 14 }); nucleo.add(S.g); u.uTom.value = fx.tomDoFogo(); } if (liga && !on && dt) { fx.brasas(onde(), 8, { f: 2.6, raio: 0.4 }); b.carga = 0.9; } on = liga;
        k = liga ? Math.min(1, k + dt / 0.12) : Math.max(0, k - dt / 0.12); pulso *= Math.exp(-6 * dt); g.visible = k > 0.02; if (!g.visible) return; u.uK.value = suave(k); u.uT.value += dt; u.uP.value = pulso; b.osso('LeftHand', p); b.osso('RightHand', q); p.lerp(q, 0.5).addScaledVector(frente(b), 0.2); g.worldToLocal(p); nucleo.position.lerp(p, 0.6); S.poe(0.13 * suave(k) * (1 + 0.5 * pulso), dt, { coroa: 0.9 + 0.8 * pulso, luz: 0.7 });
        if (dt && on && (solta -= dt) <= 0) { solta = 0.12; const a = Math.random() * 6.283; fx.brasas(g.localToWorld(q.set(Math.cos(a) * 0.84, Math.sin(a) * 1, 0.05)).clone(), 1, { f: 0.5, d: 0.7, t: 0.045 }); }
      },
      bate(P, dir, d, forte) { pulso = forte ? 1 : 0.7; const c = onde(), f = fora(dir); fx.poDeCinza(c, forte ? 10 : 6, { f: 3.4, dir: f, d: 0.5 }); fx.brasas(c, forte ? 12 : 7, { f: 4.4, dir: f, d: 0.5 }); fx.chama(c, forte ? 6 : 4, { f: 3, dir: f, t: 0.15, d: 0.3 }); },
      apara(P, dir) { pulso = 1.6; const c = onde(), f = fora(dir); fx.clarao(c, fx.tinta('#ffc53a'), 1.4); fx.chama(c, 12, { f: 5, dir: f, abre: 0.7, t: 0.22, d: 0.4 }); fx.poDeCinza(c, 12, { f: 5, dir: f }); },
      quebra(P, dir) { k = 0; const c = onde(); fx.explode(c, 0.8, dir); fx.poDeCinza(c, 24, { f: 5, dir, raio: 0.6, d: 0.9 }); fx.anel(c, fx.tinta('#ff6a14'), 0.4, 1.8, 0.4); },
    };
  }

  const fora = (dir) => V(-dir.x, 0.25, -dir.z).normalize();
  /** Aviso de guarda armada: um brilho curto no lugar onde ele vai receber o golpe. Dura o tempo do aparo. */
  const arma = (faz) => { let on = false; return (liga, dt) => { if (liga && !on && dt) faz(); on = liga; }; };
  const frente = (b) => V(Math.sin(b.raiz.rotation.y), 0, Math.cos(b.raiz.rotation.y));

  const TIPOS = {
    cordas, orbe,
    raizes, membrana, veu, fogo,
    /** Bruto: os antebraços de pedra fechados na frente do rosto. */
    pedra: (b) => ({
      passo: arma(() => { const c = nosBracos(b, frente(b).negate()); fx.pedras(c, 5, ['#8a837e', COR.rocha], { f: 2.2, t: 0.07, d: 0.5, g: 12, raio: 0.35 }); fx.poeira(b.raiz.position, 6, 2); b.acender(COR.argila, 0.8); }),
      bate(P, dir, d, forte) { const c = nosBracos(b, dir), f = fora(dir); fx.anel(c, COR.argila, 0.18, forte ? 1.1 : 0.8, 0.28); fx.pedras(c, forte ? 12 : 7, ['#8a837e', COR.rocha, '#a59a90', COR.argila], { f: 5, t: 0.1, dir: f, d: 0.6, g: 14, raio: 0.3 }); fx.estilhaca(c, 6, [COR.argila, '#ffb27a'], { f: 5, t: 0.1, dir: f, d: 0.35, g: 6, alonga: 1.6 }); b.acender(COR.argila, 1); },
      apara(P, dir) { const c = nosBracos(b, dir); fx.pedras(c, 12, ['#8a837e', COR.argila, '#a59a90'], { f: 7, t: 0.11, dir: fora(dir), d: 0.6, g: 12, raio: 0.3 }); b.gesto('couraca'); },
      quebra(P, dir) { const c = nosBracos(b, dir); fx.pedras(c, 26, ['#8a837e', COR.rocha, '#a59a90', COR.argila], { f: 7, t: 0.17, dir, d: 0.9, g: 13, raio: 0.5, firme: 0.3 }); fx.anel(c, COR.argila, 0.3, 1.6, 0.4); },
    }),
    /** Behemoth: a Carapaça Ancestral. Manoplas e ombreiras fecham na frente do rosto e o âmbar das amonitas acende por dentro. */
    carapaca: (b) => { const T_ = () => fx.tonsAgora(), conchas = (r) => { for (const l of ['LeftArm', 'RightArm']) { b.osso(l, q); fx.anel(q.clone().setY(q.y + 0.12), T_().e, 0.42 * r, 0.12, 0.26, { fino: true, lados: 8 }); } }; return {
      passo: arma(() => { const c = nosBracos(b, frente(b).negate()); fx.lascas(c, 4, { f: 2.2, raio: 0.35 }); fx.poeira(b.raiz.position, 9, 2.6); conchas(1); b.acender(T_().e, 0.9); }),
      bate(P, dir, d, forte) { const c = nosBracos(b, dir), f = fora(dir); fx.anel(c, T_().e, 0.18, forte ? 1.2 : 0.85, 0.28); fx.lascas(c, forte ? 9 : 5, { dir: f }); fx.pedras(c, forte ? 12 : 7, ['#4a4347', '#5d5457', '#6b4a38'], { f: 5, t: 0.11, dir: f, d: 0.6, g: 14, raio: 0.35 }); fx.estilhaca(c, 7, T_().l, { f: 5.5, t: 0.1, dir: f, d: 0.35, g: 5, alonga: 1.6 }); b.acender(T_().e, 1); },
      apara(P, dir) { const c = nosBracos(b, dir); conchas(1.8); fx.lascas(c, 14, { f: 7, dir: fora(dir) }); fx.estilhaca(c, 14, T_().l, { f: 8, t: 0.12, dir: fora(dir), d: 0.4, g: 3, alonga: 2 }); fx.anel(b.raiz.position, T_().e, 0.5, 2, 0.4, { chao: true }); b.gesto('couraca'); },
      quebra(P, dir) { const c = nosBracos(b, dir); fx.lascas(c, 20, { f: 7, dir, raio: 0.5, firme: 0.3 }); fx.pedras(c, 20, ['#4a4347', '#5d5457', '#2a2628'], { f: 7, t: 0.17, dir, d: 0.9, g: 13, raio: 0.5, firme: 0.3 }); fx.anel(c, T_().e, 0.3, 1.6, 0.4); },
    }; },
    /** Doutor da Peste: o Mantra de Quarentena. O sobretudo se fecha, os antebraços se cruzam e uma névoa escura gira rente ao corpo. */
    quarentena: (b) => { const T_ = () => fx.tonsAgora(); let solta = 0, g = 0; const pronto = arma(() => { const c = nosBracos(b, frente(b).negate()); fx.fumo(c, V(0, 1, 0), 6, { f: 1.4, raio: 0.45, r: 0.18, d: 0.6 }); b.osso('Head', q); fx.anel(q.clone(), T_().e, 0.6, 0.15, 0.24, { fino: true }); b.carga = 0.8; }); return {
      passo(liga, dt) { pronto(liga, dt); if (!liga || !dt) return; g += dt * 5.5; if ((solta -= dt) <= 0) { solta = 0.055; const p0 = b.raiz.position; fx.fumo(q.set(p0.x + Math.sin(g) * 0.62, p0.y + 0.55 + 0.45 * (1 + Math.sin(g * 0.37)), p0.z + Math.cos(g) * 0.62), V(Math.cos(g), 0.2, -Math.sin(g)), 1, { f: 0.9, r: 0.13, d: 0.45, raio: 0.05, abre: 0.2 }); } },
      bate(P, dir, d, forte) { const c = nosBracos(b, dir), f = fora(dir); fx.anel(c, T_().e, 0.18, forte ? 1.05 : 0.8, 0.28); fx.fumo(c, f, forte ? 6 : 4, { f: 2.4, r: 0.15, d: 0.45 }); fx.estilhaca(c, forte ? 12 : 7, [T_().e, T_().claro, '#e8d2a8'], { f: 5.5, t: 0.09, dir: f, d: 0.4, g: 8 }); },
      apara(P, dir) { const c = nosBracos(b, dir); fx.fumo(c, fora(dir), 11, { f: 4, r: 0.2, d: 0.6, raio: 0.3 }); fx.estilhaca(c, 18, T_().l, { f: 8, t: 0.1, dir: fora(dir), d: 0.45, g: 4, alonga: 2 }); fx.anel(c, T_().e, 1.6, 0.2, 0.26); },
      quebra(P, dir) { const c = nosBracos(b, dir); fx.fumo(c, dir, 16, { f: 3.6, r: 0.24, d: 0.8, raio: 0.5 }); fx.cacosDeVidro(c, 10, { f: 6, dir }); fx.estilhaca(c, 18, T_().l, { f: 6, t: 0.12, dir, d: 0.6, g: 9 }); fx.anel(c, T_().e, 0.3, 1.6, 0.4); },
    }; },
    /** Arauto da Tempestade: a mão da frente intercepta, a de trás guarda o queixo, e um arco curto fecha o caminho entre as duas manoplas. */
    intercepta: (b) => { const T_ = () => fx.tonsAgora(), mao = (l, v) => { b.osso(l + 'ForeArm', q); b.osso(l + 'Hand', v); return v.lerp(q, 0.25); }, liga2 = (larg, dur, n = 1) => { for (let i = 0; i < n; i++) fx.arcoDaBobina(mao('Left', V()), mao('Right', V()), { larg, dur, torto: 0.32, segue: (x, y) => { mao('Left', x); mao('Right', y); } }); }; let solta = 0; const pronto = arma(() => { liga2(0.05, 0.2, 2); fx.clarao(mao('Left', V()), T_().alvo, 0.5); }); return {
      passo(liga, dt) { pronto(liga, dt); if (liga && dt && (solta -= dt) <= 0) { solta = 0.12 + Math.random() * 0.14; liga2(0.028, 0.12); } },
      bate(P, dir, d, forte) { const c = nosBracos(b, dir, 0.8), f = fora(dir); liga2(0.06, 0.18, forte ? 2 : 1); fx.anel(c, T_().e, 0.18, forte ? 1.05 : 0.78, 0.26); fx.centelhas(c, forte ? 18 : 11, ['#ffffff', '#ffb06a', '#d67a3e', T_().claro], { f: 8, t: 0.11, dir: f, d: 0.35, g: 9, alonga: 1.5, raio: 0.14 }); },
      apara(P, dir) { const c = mao('Left', V()); liga2(0.08, 0.24, 2); fx.centelhas(c, 18, ['#ffffff', '#ffb06a', T_().claro], { f: 10, t: 0.12, dir: fora(dir), d: 0.38, g: 5, alonga: 2.2 }); },
      quebra(P, dir) { const c = nosBracos(b, dir, 0.8); for (let i = 0; i < 6; i++) fx.arcoDaBobina(c, c.clone().add(V().randomDirection().multiplyScalar(1.1)), { larg: 0.06, dur: 0.26, ramos: 1 }); fx.centelhas(c, 24, ['#ffffff', '#ffb06a', '#d67a3e'], { f: 9, t: 0.14, dir, d: 0.5, g: 9, alonga: 1.3, firme: 0.3 }); fx.anel(c, T_().e, 0.3, 1.6, 0.38); },
    }; },
    /** Arauto das Sombras: a Guarda de Manopla. Uma luva de luz com cara de armadura fecha em volta de cada antebraço, e a pancada morre nela. */
    manopla: (b) => {
      const e = b.cor.energia.value, casca = new T.CylinderGeometry(0.115, 0.085, 1, 6, 1, true).rotateX(Math.PI / 2), aro = new T.TorusGeometry(0.1, 0.011, 4, 6), L = ['Left', 'Right'].map((l) => { const o = new T.Group(), c = new T.Mesh(casca, luz({ color: e, opacity: 0.4 })), d = new T.Mesh(casca, new T.MeshBasicMaterial({ color: '#efe2ff', wireframe: true, transparent: true, opacity: 0.5, fog: false, depthWrite: false })), aros = [-0.46, 0.1, 0.46].map((z, i) => { const a = new T.Mesh(aro, luz({ color: i === 1 ? '#efe2ff' : e, opacity: 0.9 })); a.position.z = z; a.scale.setScalar(1.18 - 0.24 * (0.46 - z)); return a; }); c.renderOrder = 4; o.add(c, d, ...aros); o.visible = false; b.raiz.add(o); return { l, o, c, d, aros }; });
      let k = 0, pulso = 0, on = false; const cores = () => fx.tonsDe(b);
      return {
        passo(liga, dt) {
          if (liga && !on && dt) { const c = nosBracos(b, frente(b).negate()); fx.clarao(c, e, 0.6); fx.estilhaca(c, 6, cores(), { f: 2.6, t: 0.08, d: 0.35, g: 0, raio: 0.3 }); } on = liga; k = liga ? Math.min(1, k + dt / 0.1) : Math.max(0, k - dt / 0.14); pulso *= Math.exp(-7 * dt);
          for (const m of L) { m.o.visible = k > 0.01; if (!m.o.visible) continue; b.osso(m.l + 'ForeArm', q); b.osso(m.l + 'Hand', r); b.raiz.worldToLocal(q); b.raiz.worldToLocal(r); m.o.position.copy(q).lerp(r, 0.62); m.o.quaternion.setFromUnitVectors(p.set(0, 0, 1), r.sub(q).normalize()); const g = (0.7 + 0.3 * k) * (1 + 0.35 * pulso); m.o.scale.set(g, g, 0.3 * k + 0.02); m.c.material.opacity = (0.34 + 0.06 * Math.sin(b.t * 7) + 0.6 * pulso) * k; m.d.material.opacity = (0.4 + pulso) * k; for (const a of m.aros) a.material.opacity = 0.9 * k; }
        },
        bate(P, dir, d, forte) { pulso = 1; const c = nosBracos(b, dir), f = fora(dir); fx.clarao(c, e, forte ? 1.1 : 0.7); fx.estilhaca(c, forte ? 14 : 8, [...cores(), '#ffffff'], { f: 6, t: 0.1, dir: f, d: 0.36, g: 4, alonga: 1.7 }); fx.centelhas(c, forte ? 8 : 4, ['#ffffff', '#d9c6ff'], { f: 7, t: 0.1, dir: f, d: 0.3, g: 9, alonga: 1.4, raio: 0.15 }); },
        apara(P, dir) { pulso = 2; const c = nosBracos(b, dir); fx.clarao(c, e, 1.9); fx.estilhaca(c, 22, [...cores(), '#ffffff'], { f: 8, t: 0.12, dir: fora(dir), d: 0.45, g: 3, alonga: 2 }); },
        quebra(P, dir) { k = 0; const c = nosBracos(b, dir); fx.estilhaca(c, 26, [...cores(), '#ffffff'], { f: 7, t: 0.15, dir, d: 0.7, g: 9, raio: 0.4 }); fx.anel(c, e, 0.3, 1.6, 0.4); },
      };
    },
    /** Autômato: braçadeiras de latão fechadas, com a caldeira soprando por elas. */
    latao: (b) => { const jato = (n, f) => { for (const [l, s] of [['Left', 1], ['Right', -1]]) { b.osso(l + 'ForeArm', q); fx.vapor(q, frente(b).applyAxisAngle(V(0, 1, 0), s * 1.5).setY(-0.35), n, { f, r: 0.075, d: 0.42, abre: 0.3, atrito: 3, quente: 0.25 }); } }; let solta = 0; const pronto = arma(() => { jato(3, 3); b.gesto('alivio'); }); return {
      passo(liga, dt) { pronto(liga, dt); if (liga && dt && (solta -= dt) <= 0) { solta = 0.11; jato(1, 1.9); } }, // sai pelos cotovelos, para os lados: não tapa os braços
      bate(P, dir, d, forte) { const c = nosBracos(b, dir), f = fora(dir); fx.anel(c, COR.ambar, 0.18, forte ? 1.05 : 0.8, 0.28, { lados: 8 }); fx.centelhas(c, forte ? 16 : 10, ['#fff3d2', COR.ambar, COR.brasa, '#d8a24a'], { f: 7, t: 0.12, dir: f, d: 0.35, g: 9, alonga: 1.3, raio: 0.2 }); jato(forte ? 4 : 2, 4); },
      apara(P, dir) { const c = nosBracos(b, dir); fx.vapor(c, fora(dir), 9, { f: 5, r: 0.14, d: 0.6, abre: 0.5, atrito: 3.2, quente: 0.4 }); fx.centelhas(c, 14, ['#fff3d2', COR.ambar], { f: 9, t: 0.13, dir: fora(dir), d: 0.35, g: 6, alonga: 1.8 }); },
      quebra(P, dir) { const c = nosBracos(b, dir); fx.vapor(c, dir, 16, { f: 4, r: 0.18, d: 0.8, abre: 1, atrito: 2.4, quente: 0.6, raio: 0.3 }); fx.centelhas(c, 22, ['#fff3d2', COR.ambar, COR.brasa], { f: 8, t: 0.15, dir, d: 0.5, g: 10, alonga: 1, firme: 0.3 }); },
    }; },
    /** Don Cronos: a Guarda de Chapelaria. Os antebraços gigantes deitados um sobre o outro; a pancada arranca lascas de basalto e âmbar, e o aparo trava as lentes no golpe e solta a fumaça. */
    chapelaria: (b) => { const BASALTO = ['#5a5552', '#3a3836', '#767069']; return {
      passo: arma(() => { const c = nosBracos(b, frente(b).negate()); fx.pedras(c, 4, BASALTO, { f: 2, t: 0.07, d: 0.5, g: 12, raio: 0.4 }); fx.quadros(c, 5, { f: 1.8, g: 2, t: 0.06, d: 0.5, raio: 0.45 }); b.gesto('aba'); }),
      bate(P, dir, d, forte) { const c = nosBracos(b, dir), f = fora(dir); fx.anel(c, '#ffb23a', 0.18, forte ? 1.15 : 0.85, 0.28, { lados: 8 }); fx.pedras(c, forte ? 11 : 6, BASALTO, { f: 5, t: 0.1, dir: f, d: 0.6, g: 14, raio: 0.35 }); fx.quadros(c, forte ? 12 : 7, { f: 4.6, g: 8, t: 0.08, dir: f, d: 0.55, raio: 0.35 }); fx.centelhas(c, 6, ['#fff3d2', COR.ambar], { f: 7, t: 0.1, dir: f, d: 0.3, g: 9, alonga: 1.3, raio: 0.2 }); },
      apara(P, dir) { const c = nosBracos(b, dir); fx.lentes(b, 0.16, '#ffd9a0'); fx.baforada(b, 1.4); fx.quadros(c, 16, { f: 6.5, g: 4, t: 0.09, dir: fora(dir), d: 0.6, raio: 0.3 }); fx.mostrador(b.raiz.position, 1.5, 0.6, { voltas: 0.5 }); b.gesto('aba'); },
      quebra(P, dir) { const c = nosBracos(b, dir); fx.pedras(c, 22, BASALTO, { f: 7, t: 0.16, dir, d: 0.9, g: 13, raio: 0.5, firme: 0.3 }); fx.quadros(c, 18, { f: 6, g: 8, t: 0.11, d: 0.8, raio: 0.5 }); fx.anel(c, '#ffb23a', 0.3, 1.6, 0.4); },
    }; },
    /** Kaelen: o antebraço de ferro em pé. A pancada bate na chapa, as linhas acendem de ponta a ponta e a faísca escorre do cotovelo para o chão. */
    ferro: (b) => { const Q = (h) => paleta(b.visual.energia).q(h), LASCA = ['#e9edf4', '#9aa0aa', '#5a5f69'], fogo = () => [Q('#fff0d0'), Q('#ffc65a'), b.visual.energia], ponto = (k) => { b.osso('LeftForeArm', q); return b.osso('LeftHand', V()).lerp(q, 1 - k); }, corre = (n, op) => { for (let i = 0; i < n; i++) fx.centelhas(ponto((i + 0.5) / n), 1, fogo(), { f: 2.4, t: 0.06, d: 0.3, g: 7, raio: 0.04, ...op }); }; let pinga = 0; const pronto = arma(() => { corre(5); b.acender(b.visual.energia, 0.8); }); return {
      passo(liga, dt) { pronto(liga, dt); if (liga && dt && b.carga > 0.4 && (pinga -= dt) <= 0) { pinga = 0.05; fx.centelhas(ponto(0), 1, fogo(), { f: 0.7, t: 0.055, d: 0.45, g: 8, cima: -0.6, raio: 0.03 }); } },
      bate(P, dir, d, forte) { const c = ponto(0.55).addScaledVector(dir, -0.08), f = fora(dir); b.acender(b.visual.energia, forte ? 1.4 : 1); fx.clarao(c, Q('#ffc65a'), forte ? 0.8 : 0.55); fx.centelhas(c, forte ? 20 : 12, [...fogo(), '#ffffff'], { f: 9, t: 0.11, dir: f, d: 0.4, g: 11, alonga: 1.7, raio: 0.1 }); fx.estilhaca(c, forte ? 5 : 2, LASCA, { f: 4.5, t: 0.07, dir: f, d: 0.45, g: 12, raio: 0.1 }); corre(forte ? 6 : 3); },
      apara(P, dir) { const c = ponto(0.7).addScaledVector(dir, -0.06), s = V(-dir.z, 0.35, dir.x); b.acender(Q('#ffc65a'), 1.6); fx.clarao(c, Q('#fff0d0'), 0.95); fx.centelhas(c, 22, [...fogo(), '#ffffff'], { f: 12, t: 0.12, dir: s.addScaledVector(fora(dir), 0.5).normalize(), firme: 0.8, d: 0.36, g: 6, alonga: 2.4, raio: 0.08 }); }, // sai toda para um lado: o ferro desviou o golpe
      quebra(P, dir) { const c = ponto(0.5); fx.estilhaca(c, 16, LASCA, { f: 7, t: 0.12, dir, d: 0.7, g: 11, raio: 0.25 }); fx.centelhas(c, 24, [...fogo(), '#ffffff'], { f: 9, t: 0.13, dir, d: 0.55, g: 10, alonga: 1.2, firme: 0.3 }); corre(6, { f: 4 }); },
    }; },
    /** Colosso: o braço de ferro inteiro atravessado na frente do corpo, com os pés cravados. A pancada morre no ferro e desce para o chão: o piso solta poeira debaixo dele. */
    muro: (b) => { const D = TIPOS.ferro(b), chao = (n, f) => { for (const l of ['Left', 'Right']) { b.osso(l + 'Foot', q); fx.poeira(q, n, f); } }, crava = arma(() => chao(4, 2.2)); return {
      passo(liga, dt) { D.passo(liga, dt); crava(liga, dt); },
      bate(P, dir, d, forte) { D.bate(P, dir, d, forte); chao(forte ? 5 : 2, forte ? 3 : 1.8); if (forte) fx.pedras(nosBracos(b, dir), 5, ['#8d8582', '#5d5753', '#a59a90'], { f: 4, t: 0.09, dir: fora(dir), d: 0.55, g: 14, raio: 0.3 }); },
      apara(P, dir) { D.apara(P, dir); chao(6, 3.4); fx.racha(b.raiz.position.clone().setY(0.02), 1.1, b.visual.energia); },
      quebra(P, dir) { D.quebra(P, dir); chao(8, 4); },
    }; },
    /** Espectro: não segura nada. O corpo escurece, vira vulto, e a pancada atravessa: a fumaça sai pelas costas e ele continua de pé. Rompida a guarda, ele volta a ser de carne na hora errada. */
    vulto: (b) => { let sai = 0; const peito = () => b.osso('Spine2', V()), brasa = () => [paleta(b.visual.energia).q('#ffc65a'), b.visual.energia], atras = (dir, n, f) => { const p = peito(); fx.fiapos(p.addScaledVector(dir, 0.15), n, { f, r: 0.24, d: 0.55, raio: 0.22, dir, abre: 0.45, atrito: 3.2 }); }, pronto = arma(() => fx.fiapos(peito(), 6, { f: 0.8, r: 0.22, d: 0.6, raio: 0.4, abre: 0.8 })); return {
      passo(liga, dt) { pronto(liga, dt); const B = b.cor.breu, quer = liga && b.raiz.visible ? 0.72 : 0; if (dt >= 1) B.value = 0; else B.value += (quer - B.value) * Math.min(1, dt * (quer ? 18 : 10)); if (B.value < 0.004) B.value = 0; if (liga && dt && (sai -= dt) <= 0) { sai = 0.09; fx.fiapos(peito().setY(b.raiz.position.y + 0.4 + 1.3 * Math.random()), 1, { f: 0.5, r: 0.2, d: 0.6, raio: 0.3, abre: 0.6 }); } },
      bate(P, dir, d, forte) { atras(dir, forte ? 11 : 6, forte ? 5 : 3.6); fx.fantasma(b, ['#77747f', b.visual.energia], 0.24, forte ? 0.5 : 0.36); fx.centelhas(peito().addScaledVector(dir, 0.3), forte ? 12 : 6, brasa(), { f: 6, t: 0.09, dir, d: 0.32, g: 6, alonga: 1.6, raio: 0.15 }); },
      apara(P, dir) { atras(dir, 14, 5.4); fx.fantasma(b, ['#a5a1ac', b.visual.energia], 0.34, 0.6); const m = b.osso('RightHand', V()); fx.clarao(m, brasa()[0], 0.8); fx.centelhas(m, 16, [...brasa(), '#ffffff'], { f: 9, t: 0.1, dir: V(-dir.z, 0.35, dir.x), firme: 0.7, d: 0.34, g: 5, alonga: 2.2 }); },
      quebra(P, dir) { b.cor.breu.value = 0; atras(dir, 20, 5); fx.centelhas(peito(), 22, [...brasa(), '#ffffff'], { f: 9, t: 0.12, dir, d: 0.5, g: 9, firme: 0.3 }); },
    }; },
    /** Zero: lâminas de gelo se abrem em leque na frente do antebraço. A pancada tira lascas delas; rompida a guarda, o escudo inteiro se parte. */
    geada: (b) => { const E = fx.escudoDeGelo(), m = E.m; let treme = 0, fechado = 0; const poe = () => { const f = frente(b); m.position.copy(nosBracos(b, f.clone().negate(), 0.9)).addScaledVector(f, 0.16 - 0.1 * treme); m.rotation.set(0.1 * treme, Math.atan2(f.x, f.z), 0.05 * treme * Math.sin(b.t * 70), 'YXZ'); }, pronto = arma(() => { poe(); fx.nevoaFria(m.position, frente(b), 3, { f: 0.8, r: 0.16, raio: 0.3 }); fx.poDeGelo(m.position, 8, { f: 2 }); }), onde = (dir) => (m.visible ? m.position : nosBracos(b, dir, 0.9)).clone(); return {
      passo(liga, dt) { fechado = Math.max(0, fechado - dt); const quer = liga && !fechado && b.raiz.visible ? 1 : 0; E.k += (quer - E.k) * Math.min(1, dt * (quer ? 24 : 14)); treme *= Math.exp(-11 * dt); m.visible = E.k > 0.03; if (m.visible) { poe(); E.u.uCresce.value = 1.25 * E.k; E.u.uBanho.value = 0.45 + 0.6 * treme; } pronto(liga, dt); },
      bate(P, dir, d, forte) { treme = forte ? 1 : 0.6; const c = onde(dir), f = fora(dir); fx.cacosDeGelo(c, forte ? 13 : 6, { f: 5.5, dir: f, t: 0.09, raio: 0.35 }); fx.poDeGelo(c, forte ? 14 : 8, { f: 5, dir: f, alonga: 1.6 }); fx.clarao(c, '#c9effb', forte ? 0.8 : 0.55); },
      apara(P, dir) { treme = 1; const c = onde(dir), f = fora(dir); fx.clarao(c, '#ffffff', 1); fx.cacosDeGelo(c, 14, { f: 8, dir: f, firme: 0.6, t: 0.1 }); fx.nevoaFria(c, f, 5, { f: 2.4, r: 0.2, atrito: 3 }); },
      quebra(P, dir) { const c = onde(dir); fechado = 0.7; E.k = 0; m.visible = false; fx.cacosDeGelo(c, 34, { f: 7.5, dir, firme: 0.3, t: 0.16, d: 0.95, raio: 0.45 }); fx.poDeGelo(c, 20, { f: 6, raio: 0.4 }); fx.nevoaFria(c, dir, 6, { f: 2, r: 0.26, raio: 0.4 }); },
    }; },
    /** Vael: a palma livre, aberta. O golpe chega nela e não continua; no aparo, some. */
    palma: (b) => { const mao = (dir) => b.osso('RightHand', V()).addScaledVector(dir, -0.16); return {
      passo: arma(() => fx.anel(mao(frente(b).negate()), '#c6cfdb', 0.5, 0.12, 0.2, { lados: 40, fino: true })),
      bate(P, dir, d, forte) { const c = mao(dir); fx.buraco(c, forte ? 0.55 : 0.4, 0.26); fx.estilhaca(c, forte ? 9 : 5, ['#c6cfdb', '#ffffff', '#5a6070'], { f: 4.5, g: 5, t: 0.09, dir: fora(dir), d: 0.35, alonga: 1.8, raio: 0.1 }); },
      apara(P, dir) { const c = mao(dir); fx.buraco(c, 0.95, 0.4, '#ffffff'); fx.olhoDoVazio(b, 1); fx.estilhaca(c, 14, ['#ffffff', '#c6cfdb', '#ff3a2a'], { f: 7, g: 2, t: 0.11, dir: fora(dir), d: 0.4, alonga: 2.4, raio: 0.1 }); },
      quebra(P, dir) { const c = mao(dir); fx.anel(c, '#ff3a2a', 0.2, 1.4, 0.36, { lados: 40 }); fx.estilhaca(c, 22, ['#c6cfdb', '#ffffff', '#ff3a2a', '#232023'], { f: 7, g: 6, t: 0.14, dir, d: 0.6, raio: 0.3 }); },
    }; },
    /** Trovão: as duas manoplas fechadas no tronco, e a estática corre de uma para a outra. */
    manoplas: (b) => { const C2 = [COR.cobalto, COR.raio], punho = (l, v) => { b.osso(l + 'ForeArm', q); b.osso(l + 'Hand', v); return v.lerp(q, 0.2); }, liga2 = (larg, dur, n = 1) => { for (let i = 0; i < n; i++) { const a = punho('Left', V()), c = punho('Right', V()); fx.raio(a, c, { cores: C2, larg, dur, torto: 0.34, segue: (x, y) => { punho('Left', x); punho('Right', y); } }); } }; let solta = 0; const pronto = arma(() => { liga2(0.06, 0.24, 2); fx.clarao(nosBracos(b, frente(b).negate(), 0.8), COR.cobalto, 0.6); }); return {
      passo(liga, dt) { pronto(liga, dt); if (liga && dt && (solta -= dt) <= 0) { solta = 0.1 + Math.random() * 0.12; liga2(0.032, 0.13); } },
      bate(P, dir, d, forte) { const c = nosBracos(b, dir, 0.8), f = fora(dir); liga2(0.07, 0.2, forte ? 3 : 2); fx.anel(c, COR.cobalto, 0.18, forte ? 1.1 : 0.8, 0.28); fx.centelhas(c, forte ? 18 : 11, ['#ffffff', COR.raio, COR.cobalto], { f: 8, t: 0.12, dir: f, d: 0.35, g: 8, alonga: 1.5, raio: 0.15 }); for (let i = 0; i < 2; i++) fx.raio(c, c.clone().add(V().randomDirection().multiplyScalar(0.7)), { cores: C2, larg: 0.045, dur: 0.18 }); },
      apara(P, dir) { liga2(0.09, 0.26, 3); fx.centelhas(nosBracos(b, dir, 0.8), 16, ['#ffffff', COR.raio], { f: 10, t: 0.13, dir: fora(dir), d: 0.38, g: 5, alonga: 2.2 }); },
      quebra(P, dir) { const c = nosBracos(b, dir, 0.8); for (let i = 0; i < 6; i++) fx.raio(c, c.clone().add(V().randomDirection().multiplyScalar(1.1)), { cores: C2, larg: 0.07, dur: 0.28, ramos: 1 }); fx.centelhas(c, 24, ['#ffffff', COR.raio, COR.cobalto], { f: 9, t: 0.15, dir, d: 0.5, g: 9, alonga: 1.3, firme: 0.3 }); fx.anel(c, COR.cobalto, 0.3, 1.6, 0.38); },
    }; },
    /** Lobisomem: os braceletes de jade cruzados. O éter só aparece onde o golpe encosta. */
    jade: (b) => ({
      passo: arma(() => fx.braceletes(b)),
      bate(P, dir, d, forte) { const c = nosBracos(b, dir, 0.8), f = fora(dir); fx.triangulo(c, COR.nucleo, 0.2, forte ? 1.05 : 0.8, 0.3); fx.triangulo(c, COR.eter, 0.12, forte ? 0.8 : 0.6, 0.36, true); fx.estilhaca(c, 9, ['#8fc7ae', '#5f9e88', COR.nucleo, '#d6f3e4'], { f: 5.5, t: 0.12, dir: f, d: 0.45, g: 7, alonga: 0.8, raio: 0.2 }); fx.octas(c, 4, [COR.eter, COR.magenta], { f: 3.6, t: 0.05, dir: f, d: 0.6, g: 0 }); },
      apara(P, dir) { const c = nosBracos(b, dir, 0.8); fx.braceletes(b); fx.estilhaca(c, 14, [COR.eter, COR.magenta, COR.nucleo], { f: 8, t: 0.14, dir: fora(dir), d: 0.4, g: 1, alonga: 2.4 }); },
      quebra(P, dir) { const c = nosBracos(b, dir, 0.8); fx.estilhaca(c, 26, ['#8fc7ae', '#5f9e88', COR.eter, COR.magenta], { f: 7.5, t: 0.17, dir, d: 0.7, g: 7, raio: 0.4, firme: 0.3 }); fx.triangulo(c, COR.magenta, 0.4, 1.6, 0.4); },
    }),
    /** Laminar: as duas lâminas cruzadas em X. */
    laminas: (b) => { const x = (l) => { const de = V(), ate = V(); b.gume(l, de, ate); return [de, ate]; }, cruz = (dir) => { const [a, c] = x('Left'), [d, e] = x('Right'); return p.copy(a).add(c).add(d).add(e).multiplyScalar(0.25).addScaledVector(dir, -0.08); }, fio = (cor, dur = 0.2) => { for (const l of ['Left', 'Right']) { const [a, c] = x(l); fx.risco(a, c, cor, dur); } }; return {
      passo: arma(() => { fio('#ffffff'); }),
      bate(P, dir, d, forte) { const c = cruz(dir), f = fora(dir); fio(forte ? COR.carmesim : COR.prata, 0.16); fx.clarao(c, '#ffffff', forte ? 0.8 : 0.55); fx.centelhas(c, forte ? 24 : 15, ['#ffffff', '#fff3d2', COR.forte, COR.carmesim], { f: 9.5, t: 0.12, dir: f, d: 0.38, g: 9, alonga: 1.8, raio: 0.1 }); },
      apara(P, dir) { const c = cruz(dir); fio('#ffffff', 0.26); fx.centelhas(c, 20, ['#ffffff', COR.carmesim, COR.prata], { f: 11, t: 0.13, dir: fora(dir), d: 0.4, g: 5, alonga: 2.4 }); },
      quebra(P, dir) { const c = cruz(dir); fx.centelhas(c, 26, ['#ffffff', '#fff3d2', COR.carmesim], { f: 10, t: 0.15, dir, d: 0.5, g: 9, alonga: 1.6, firme: 0.3 }); fx.anel(c, COR.carmesim, 0.3, 1.6, 0.36, { fino: true }); },
    }; },
    /** Laminar Lord: a katana em pé na frente do rosto. O golpe bate na lâmina e solta pétalas; no aparo, quem se solta é ele. */
    katana: (b) => { const fio = (cor, dur = 0.2) => { const a = V(), c = V(); b.gume('Right', a, c); fx.risco(a, c, cor, dur); return p.copy(a).lerp(c, 0.45); }; return {
      passo: arma(() => { fio('#ffffff', 0.24); b.osso('Lotus', q); fx.petalas(q, 5, { f: 1.6, raio: 0.2 }); }),
      bate(P, dir, d, forte) { const c = fio(forte ? COR.carmesim : COR.prata, 0.18).addScaledVector(dir, -0.08), f = fora(dir); fx.clarao(c, '#ffffff', forte ? 0.8 : 0.55); fx.centelhas(c, forte ? 18 : 11, ['#ffffff', '#fff3d2', COR.carmesim], { f: 9, t: 0.12, dir: f, d: 0.36, g: 9, alonga: 1.8, raio: 0.1 }); fx.petalas(c, forte ? 10 : 6, { f: 3.6, dir: f, raio: 0.2 }); },
      apara(P, dir) { const c = fio('#ffffff', 0.3); fx.centelhas(c, 14, ['#ffffff', COR.carmesim, COR.prata], { f: 11, t: 0.13, dir: fora(dir), d: 0.4, g: 5, alonga: 2.4 }); },
      quebra(P, dir) { const c = fio(COR.carmesim); fx.centelhas(c, 20, ['#ffffff', '#fff3d2', COR.carmesim], { f: 10, t: 0.15, dir, d: 0.5, g: 9, alonga: 1.6, firme: 0.3 }); fx.petalas(c, 22, { f: 5, dir, raio: 0.4 }); fx.anel(c, COR.carmesim, 0.3, 1.6, 0.36, { fino: true }); },
    }; },
    /** Vanguarda: o escudo de aço, com o corpo encolhido atrás dele. */
    escudo: (b) => { const face = () => { b.osso('LeftHand', p); b.osso('LeftForeArm', q); return p.lerp(q, 0.5).addScaledVector(frente(b), 0.26); }; return {
      passo: arma(() => { const f = frente(b), c = face(); fx.placa(c, f, COR.aco, 0.42, 0.62, 0.16); fx.poeira(b.raiz.position, 5, 1.8); }),
      bate(P, dir, d, forte) { const c = face(), f = fora(dir); fx.placa(c, fora(dir).setY(0).normalize(), COR.energia, 0.2, forte ? 0.95 : 0.75, 0.24); fx.centelhas(c, forte ? 20 : 12, ['#fff3d2', COR.aco, '#d9e6f5', COR.forte], { f: 8, t: 0.12, dir: f, d: 0.35, g: 9, alonga: 1.3, raio: 0.15 }); },
      apara(P, dir) { const c = face(); fx.centelhas(c, 20, ['#fff3d2', COR.aco, COR.gelo], { f: 10, t: 0.13, dir: fora(dir), d: 0.4, g: 6, alonga: 2 }); },
      quebra(P, dir) { const c = face(); fx.centelhas(c, 28, ['#fff3d2', COR.aco, '#d9e6f5'], { f: 9, t: 0.16, dir, d: 0.6, g: 10, firme: 0.3 }); fx.anel(c, COR.aco, 0.3, 1.6, 0.4); },
    }; },
    /** Vanguarda Imperial: a haste da lança atravessada, segura com as duas mãos. */
    haste: (b) => { const pontas = () => { const a = V(), c = V(); b.haste(a, c); return [a, c]; }, meio = (dir) => { b.osso('LeftHand', p); b.osso('RightHand', q); return p.lerp(q, 0.5).addScaledVector(dir, -0.12); }; return {
      passo: arma(() => { const [a, c] = pontas(); fx.risco(a, c, COR.forte, 0.22); fx.poeira(b.raiz.position, 5, 1.8); b.carga = 0.6; }),
      bate(P, dir, d, forte) { const [a, e] = pontas(), c = meio(dir), f = fora(dir); fx.risco(a, e, forte ? COR.claro : COR.forte, 0.18); fx.anel(c, COR.golpe, 0.16, forte ? 1 : 0.75, 0.26); fx.centelhas(c, forte ? 22 : 13, ['#fff3d2', COR.forte, COR.golpe, '#ffffff'], { f: 8.5, t: 0.12, dir: f, d: 0.38, g: 9, alonga: 1.5, raio: 0.15 }); },
      apara(P, dir) { const [a, e] = pontas(); fx.risco(a, e, '#ffffff', 0.3); fx.centelhas(meio(dir), 22, ['#ffffff', COR.forte, COR.claro], { f: 10.5, t: 0.13, dir: fora(dir), d: 0.42, g: 6, alonga: 2.2 }); },
      quebra(P, dir) { const c = meio(dir); fx.centelhas(c, 28, ['#fff3d2', COR.forte, COR.golpe], { f: 9, t: 0.16, dir, d: 0.6, g: 10, firme: 0.3 }); fx.anel(c, COR.forte, 0.3, 1.6, 0.4); },
    }; },
    /** Anúbis: o bastão de pé diante do corpo, seguro pelas duas mãos, e a areia fina que gira em volta dele. */
    maat: (b) => { const roda = fx.orbitaDeAreia(), meio = (v) => { b.osso('LeftHand', p); b.osso('RightHand', q); return v.copy(p).lerp(q, 0.5); }, x = V(), linha = () => { const a = V(), c = V(); b.haste(a, c); return [a, c]; }, liga = arma(() => { const [a, c] = linha(); fx.risco(a, c, '#2fe0d0', 0.24); fx.graos(b.raiz.position.clone().setY(0.1), 12, { f: 2.4, cima: 1.2 }); }); return {
      passo(on, dt) { liga(on, dt); roda.passo(on, dt, meio, frente(b)); },
      bate(P, dir, d, forte) { const c = meio(x).clone().addScaledVector(dir, -0.2), f = fora(dir), [a, e] = linha(); roda.bate(); fx.risco(a, e, forte ? '#eafffb' : '#2fe0d0', 0.18); fx.graos(c, forte ? 26 : 16, { f: 4.6, dir: f, cima: 0.5, d: 0.5 }); fx.anel(c, '#2fe0d0', 0.2, forte ? 1.1 : 0.8, 0.28); fx.centelhas(c, forte ? 10 : 6, ['#fff3d2', '#f4d58a', '#2fe0d0'], { f: 7.5, t: 0.11, dir: f, d: 0.34, g: 8, alonga: 1.5, raio: 0.12 }); },
      apara(P, dir) { const c = meio(x).clone(), [a, e] = linha(); roda.bate(); fx.risco(a, e, '#ffffff', 0.3); fx.graos(c, 34, { f: 7, dir: fora(dir), cima: 0.4, d: 0.6 }); fx.poDeAreia(c, fora(dir), 10, { f: 4, r: 0.08, d: 0.38, atrito: 3.6 }); fx.placa(c, fora(dir).setY(0).normalize(), '#2fe0d0', 0.3, 1.1, 0.3); },
      quebra(P, dir) { const c = meio(x).clone(); fx.graos(c, 44, { f: 6, cima: 0.8, raio: 0.5, d: 0.8 }); fx.poDeAreia(c, dir, 14, { f: 3.2, r: 0.11, d: 0.5 }); fx.anel(c, '#2fe0d0', 0.3, 1.7, 0.4); },
    }; },
  };
  return (b, tipo) => TIPOS[tipo](b);
}
