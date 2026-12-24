// Ferramentas para modelar corpos em blocos: volumes facetados fechados, com pesos por osso e cópia espelhada.
// Usado por corpo-blocos.mjs (lutador original) e corpo-bruto.mjs (variante Bruto).
import * as T from 'three';
import { ConvexHull } from 'three/examples/jsm/math/ConvexHull.js';
export const V = (x, y, z) => new T.Vector3(x, y, z);
const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);

/** Direção d com o "lado" do dedo voltado para o polegar: base usada para girar o polegar sem torcer. */
export function quadro(d) { const x = d.clone().normalize(), u = Z.clone().addScaledVector(x, -x.z).normalize(); return new T.Matrix4().makeBasis(x, u.clone().cross(x), u); }

/** Põe as juntas dos dedos no lugar (mão aberta) e grava o punho fechado na animação. */
export function ajustarMaos(root, MAO) {
  const no = (n) => root.listNodes().find((q) => q.getName() === 'mixamorig:' + n), mundo = (n) => new T.Matrix4().fromArray(n.getWorldMatrix()), giro = (n) => new T.Quaternion(...n.getWorldRotation());
  const P = MAO.polegar.map((q) => V(...q)), D0 = quadro(V(...MAO.aberto)), fechado = new Map();
  for (const [lado, l] of [['Left', 1], ['Right', -1]]) {
    const mao = no(lado + 'Hand'), pulso = V(...mao.getWorldTranslation());
    const poe = (n, p) => n.setTranslation(V(pulso.x + l * p.x, pulso.y + p.y, pulso.z + p.z).applyMatrix4(mundo(n.getParentNode()).invert()).toArray());
    const cadeia = (nome, pontos, giros) => {
      if (l > 0) MAO.giros[nome] = giros;
      let antes = new T.Quaternion();
      pontos.forEach((p, i) => { const n = no(`${lado}Hand${nome}${i + 1}`); poe(n, p); if (!giros[i]) return; const a = giros[i].clone(); if (l < 0) a.set(a.x, -a.y, -a.z, a.w); fechado.set(n, [antes, a]); antes = a; });
      for (const [n, [pai, a]] of fechado) if (a) fechado.set(n, [pai.clone().multiply(giro(n.getParentNode())).invert().multiply(a.clone().multiply(giro(n)))]);
    };
    for (const [nome, k, t, f, alto] of MAO.dedos) {
      let x = MAO.no, ang = 0; const pts = [V(x, alto, k * MAO.passo)], gs = [];
      for (let i = 0; i < 3; i++) { x += MAO.falanges[i] * t; pts.push(V(x, alto, k * MAO.passo)); ang -= f[i]; gs.push(new T.Quaternion().setFromAxisAngle(Z, ang * Math.PI / 180)); }
      cadeia(nome, pts, gs);
    }
    const d0 = V(...MAO.aberto).normalize(), pts = [P[0]], gs = [];
    for (let i = 0; i < 3; i++) { const d = P[i + 1].clone().sub(P[i]); pts.push(pts[i].clone().addScaledVector(d0, d.length())); gs.push(new T.Quaternion().setFromRotationMatrix(quadro(d).multiply(D0.clone().invert()))); }
    cadeia('Thumb', pts, gs);
  }
  for (const a of root.listAnimations()) for (const c of a.listChannels()) {
    const n = c.getTargetNode(); if (!fechado.has(n)) continue;
    if (c.getTargetPath() !== 'rotation') { c.dispose(); continue; }
    const o = c.getSampler().getOutput(), q = fechado.get(n)[0].toArray(); o.setArray(Float32Array.from({ length: o.getCount() * 4 }, (_, i) => q[i % 4])).setNormalized(false); fechado.delete(n);
  }
  if (fechado.size) throw new Error('dedos sem trilha na animação: ' + [...fechado.keys()].map((n) => n.getName()));
}

/** Estado e ferramentas de um corpo. `COLUNA`: alturas em que o peso do tronco passa de um osso ao outro.
 *  `estado.zona` é a zona de cor das próximas peças. `estado.folha(p, pesos)`, quando existe, leva um ponto desenhado na pose da folha de referência para a pose T. */
export function criarKit({ J, CX, troca, COLUNA }) {
  const tris = [], estado = { zona: 'principal', folha: null }; let volumes = 0;
  const principal = (w) => [...w].sort((a, b) => b[1] - a[1])[0][0];
  const pesos = (t) => new Map(t.split(' ').map((q) => { const [n, x = 1] = q.split(':'); return [J['Left' + n] ?? J[n], +x]; }));
  const espelho = (v) => ({ ...v, p: V(2 * CX - v.p.x, v.p.y, v.p.z), w: new Map([...v.w].map(([j, x]) => [troca[j], x])) });
  const OITO = (c) => [[1, -c], [1, c], [c, 1], [-c, 1], [-1, c], [-1, -c], [-c, -1], [c, -1]];
  const DEZ = (c) => [[1, -c], [1, c], [c, 1], [0, 1.03], [-c, 1], [-1, c], [-1, -c], [-c, -1], [0, -1.03], [c, -1]]; // com vinco no meio
  const QUATRO = () => [[1, -1], [1, 1], [-1, 1], [-1, -1]];
  /** Tronco: o peso segue a altura do vértice, então as placas dobram juntas. */
  const coluna = (p) => { let i = 0; while (p.y > COLUNA[i][0]) i++; if (!i) return pesos('Hips'); const [a, n] = COLUNA[i - 1], [b, m] = COLUNA[i], k = n === m ? 0 : (p.y - a) / (b - a); return k ? new Map([[J[n], 1 - k], [J[m], k]]) : new Map([[J[n], 1]]); };
  const peso = (w, p) => (typeof w === 'function' ? w(p) : pesos(w));

  /** Guarda um volume fechado e, se for par, a cópia espelhada. */
  function guarda(peca, tag, novos, par) {
    volumes++; if (estado.folha) novos = novos.map((t) => t.map((v) => ({ ...v, p: estado.folha(v.p, v.w) })));
    for (const t of novos) { t.vol = volumes; t.osso = principal(t[0].w); t.peca = peca + (par ? 'E' : ''); t.tag = tag; t.zona = estado.zona; tris.push(t); }
    if (par) for (const t of novos) { const e = [...t].reverse().map(espelho); e.zona = estado.zona; e.peca = (/^(tronco|quadril|cabeca|cinturao|tanga|placas|cravos)$/.test(peca) ? peca : peca + 'D'); if (e.peca === peca) t.peca = peca; e.tag = tag; e.vol = -volumes; e.osso = principal(e[0].w); tris.push(e); }
  }
  /** Volume entre anéis de pontos livres (x a partir do eixo do corpo). `uv` marca as arestas para a textura de linhas. */
  function loft(peca, tag, aneis, { par = true } = {}) {
    const g = aneis.map(([pts, w]) => { const v = pts.map((q) => { const p = V(q.x + CX, q.y, q.z); return { p, w: peso(w, p) }; }), o = V(); v.forEach((q) => o.addScaledVector(q.p, 1 / v.length)); return { o, v }; });
    const novos = [], n = g[0].v.length;
    const poe = (vs, uvs, dentro) => { let t = vs.map((v, i) => ({ ...v, uv: uvs[i] })); const f = t[1].p.clone().sub(t[0].p).cross(t[2].p.clone().sub(t[0].p)); if (f.lengthSq() < 1e-14) return; if (f.dot(t[0].p.clone().add(t[1].p).add(t[2].p).divideScalar(3).sub(dentro)) < 0) t = t.reverse(); novos.push(t); };
    for (let i = 1; i < g.length; i++) for (let k = 0; k < n; k++) {
      const q = (k + 1) % n, a = g[i - 1].v[k], b = g[i - 1].v[q], c = g[i].v[q], d = g[i].v[k], m = g[i - 1].o.clone().lerp(g[i].o, 0.5);
      poe([a, b, c], [[0, 0], [1, 0], [1, 1]], m); poe([a, c, d], [[0, 0], [1, 1], [0, 1]], m);
    }
    for (const [e, viz] of [[g[0], g[1]], [g.at(-1), g.at(-2)]]) for (let k = 0; k < n; k++) poe([{ p: e.o, w: e.v[0].w }, e.v[k], e.v[(k + 1) % n]], [[0.5, 0.5], [0, 0], [1, 0]], viz.o);
    guarda(peca, tag, novos, par);
  }
  /** Volume entre anéis [centro, meia largura em U, meia altura em W, pesos]. `corte(x, y)` desloca a ponta do anel ao longo do eixo D. */
  const volume = (peca, tag, aneis, U, W, { perfil = OITO(0.5), par = true, D, corte } = {}) => loft(peca, tag, aneis.map(([c, a, b, w], i) => [perfil.map(([x, y]) => { const p = c.clone().addScaledVector(U, x * a).addScaledVector(W, y * b); return corte ? p.addScaledVector(D, corte(x, y, i)) : p; }), w]), { par });
  /** Anéis ao longo de um eixo do mundo: vertical (y), braço (x) ou pé (z). */
  const vert = (peca, tag, l, o) => volume(peca, tag, l.map(([y, x, z, a, b, w]) => [V(x, y, z), a, b, w]), X, Z, o);
  const frente = (peca, tag, l, o) => volume(peca, tag, l.map(([z, x, y, a, b, w]) => [V(x, y, z), a, b, w]), X, Y, o);
  /** Bloco chanfrado de um ponto a outro. */
  const bloco = (peca, tag, a, b, U, W, [u0, w0], [u1, w1], w, o) => { const at = (t) => a.clone().lerp(b, t); volume(peca, tag, [[a, u0 * 0.8, w0 * 0.8, w], [at(0.12), u0, w0, w], [at(0.88), u1, w1, w], [b, u1 * 0.8, w1 * 0.8, w]], U, W, o); };
  const unico = { par: false };

  /** Placa moldada: grade de pontos [x, y, z] (linhas de cima para baixo), com borda chanfrada que afunda `esp` no corpo.
   *  `meio`: as linhas começam no eixo do corpo e a outra metade é espelhada na mesma peça. */
  function placa(peca, tag, linhas, { w = coluna, esp = 0.06, bisel = 0.009, meio = false, eixo = 0 } = {}) {
    const L = linhas.map((l) => { const d = l.map((q) => V(...q)); return meio ? [...d.slice(1).reverse().map((q) => V(-q.x, q.y, q.z)), ...d] : d; }), R = L.length, C = L[0].length;
    const quads = []; for (let i = 1; i < R; i++) for (let k = 1; k < C; k++) quads.push([[i - 1, k - 1], [i - 1, k], [i, k], [i, k - 1]]);
    const at = ([i, k]) => L[i][k], nq = (q) => at(q[2]).clone().sub(at(q[0])).cross(at(q[3]).clone().sub(at(q[1])));
    let s = 0; for (const q of quads) { const m = q.reduce((a, b) => a.add(at(b)), V()).divideScalar(4); s += nq(q).dot(V(m.x, 0, m.z - eixo)); } const sinal = Math.sign(s);
    const N = L.map((l) => l.map(() => V())); for (const q of quads) { const n = nq(q).multiplyScalar(sinal); q.forEach(([i, k]) => N[i][k].add(n)); } N.flat().forEach((n) => n.normalize());
    const volta = []; for (let k = 0; k < C; k++) volta.push([0, k]); for (let i = 1; i < R; i++) volta.push([i, C - 1]); for (let k = C - 2; k >= 0; k--) volta.push([R - 1, k]); for (let i = R - 2; i > 0; i--) volta.push([i, 0]);
    const n = volta.length, fora = volta.map((q, i) => at(volta[(i + 1) % n]).clone().sub(at(volta[(i + n - 1) % n])).cross(N[q[0]][q[1]]).normalize());
    let sf = 0; volta.forEach(([i, k], j) => { const viz = at([Math.min(R - 2, Math.max(1, i)) || 0, Math.min(C - 2, Math.max(1, k)) || 0]); sf += fora[j].dot(at([i, k]).clone().sub(viz)); }); sf = Math.sign(sf) || 1;
    const vt = (p) => { const q = V(p.x + CX, p.y, p.z); return { p: q, w: peso(w, q) }; }, novos = [];
    const poe = (a, b, c, uv) => { const t = [{ ...a, uv: uv[0] }, { ...b, uv: uv[1] }, { ...c, uv: uv[2] }]; if (b.p.clone().sub(a.p).cross(c.p.clone().sub(a.p)).lengthSq() > 1e-14) novos.push(t); };
    const quad = (a, b, c, d) => { poe(a, b, c, [[0, 0], [1, 0], [1, 1]]); poe(a, c, d, [[0, 0], [1, 1], [0, 1]]); };
    const G = L.map((l) => l.map(vt)), g = ([i, k]) => G[i][k];
    for (const q of quads) { const v = q.map(g); sinal > 0 ? quad(...v) : quad(v[1], v[0], v[3], v[2]); }
    const b1 = volta.map(([i, k], j) => vt(at([i, k]).clone().addScaledVector(N[i][k], -bisel).addScaledVector(fora[j], sf * bisel))), b2 = volta.map(([i, k], j) => vt(at([i, k]).clone().addScaledVector(N[i][k], -esp).addScaledVector(fora[j], sf * bisel * 0.4)));
    const o = V(); b2.forEach((v) => o.addScaledVector(v.p, 1 / n)); const fundo = { p: o, w: b2[0].w };
    for (let j = 0; j < n; j++) { const e = (j + 1) % n, a = g(volta[j]), b = g(volta[e]), faixas = [[b, a, b1[j], b1[e]], [b1[e], b1[j], b2[j], b2[e]]]; for (const f of faixas) (sinal > 0 ? quad(...f) : quad(f[1], f[0], f[3], f[2])); sinal > 0 ? poe(b2[e], b2[j], fundo, [[0, 0], [1, 0], [0.5, 0.5]]) : poe(b2[j], b2[e], fundo, [[0, 0], [1, 0], [0.5, 0.5]]); }
    guarda(peca, tag, novos, !meio);
  }

  /** Filete de seção em losango ao longo de um caminho de pontos [ponto, meia largura]. `N` aponta para fora do corpo. */
  const filete = (pts, w, N, { par = true, alt = 0.009, fecha = false } = {}) => loft('tronco', 'fenda', pts.map(([p, l], i) => {
    const a = pts[fecha ? (i + pts.length - 2) % (pts.length - 1) : Math.max(0, i - 1)][0], b = pts[fecha ? (i + 1) % (pts.length - 1) : Math.min(pts.length - 1, i + 1)][0], u = b.clone().sub(a).cross(N).normalize();
    return [[p.clone().addScaledVector(u, l), p.clone().addScaledVector(N, alt), p.clone().addScaledVector(u, -l), p.clone().addScaledVector(N, -alt)], w];
  }), { par });
  /** Pedregulho: o casco convexo de uma nuvem de pontos. Cada ponto pode trazer o próprio peso em `p.w`. */
  function rocha(peca, tag, pontos, w, { par = true } = {}) {
    const novos = [], v = (n) => { const q = n.point; return { p: V(q.x + CX, q.y, q.z), w: peso(q.w || w, V(q.x + CX, q.y, q.z)) }; };
    for (const f of new ConvexHull().setFromPoints(pontos).faces) { const l = []; let e = f.edge; do { l.push(v(e.head())); e = e.next; } while (e !== f.edge); for (let i = 2; i < l.length; i++) novos.push([{ ...l[0], uv: [0, 0] }, { ...l[i - 1], uv: [1, 0] }, { ...l[i], uv: [1, 1] }]); }
    guarda(peca, tag, novos, par);
  }
  const osso = (a, b) => { const d = b.clone().sub(a), n = d.length(); d.normalize(); return (t, x, z) => a.clone().addScaledVector(d, t * n).add(V(x, 0, z)); };
  return { tris, estado, pesos, coluna, OITO, DEZ, QUATRO, unico, guarda, loft, volume, vert, frente, bloco, placa, filete, rocha, osso };
}

/** Guarda em cada vértice da mão a posição com o punho fechado, usada no cálculo da sombra: é como a mão aparece quase sempre. */
export function fecharMaos(tris, { J, onde, MAO }) {
  const giro = new Map();
  for (const [n, qs] of Object.entries(MAO.giros)) {
    const q = [1, 2, 3, 4].map((i) => onde(`Hand${n}${i}`)); let c = q[0].clone();
    qs.forEach((a, i) => { giro.set(J[`LeftHand${n}${i + 1}`], [q[i], a, c]); c = q[i + 1].clone().sub(q[i]).applyQuaternion(a).add(c); });
  }
  for (const t of tris) if (t.peca === 'maoE') t.forEach((v, i) => { const f = V(); for (const [j, x] of v.w) { const g = giro.get(j); f.addScaledVector(g ? v.p.clone().sub(g[0]).applyQuaternion(g[1]).add(g[2]) : v.p, x); } t[i] = { ...v, f }; });
}

/** Junta as faces quase no mesmo plano numa faceta só (uma normal, um tom) e marca na textura de linhas apenas as quinas entre facetas. */
export function facetar(tris, grau = 15) {
  const k = (p) => `${Math.round(p.x * 4e3)},${Math.round(p.y * 4e3)},${Math.round(p.z * 4e3)}`, lados = new Map(), lim = Math.cos(grau * Math.PI / 180);
  const nome = (t, i) => { const a = k(t[i].p), b = k(t[(i + 1) % 3].p); return t.vol + '|' + (a < b ? a + '|' + b : b + '|' + a); };
  for (const t of tris) { t.area = t[1].p.clone().sub(t[0].p).cross(t[2].p.clone().sub(t[0].p)); t.n = t.area.clone().normalize(); for (let i = 0; i < 3; i++) { const c = nome(t, i); if (!lados.has(c)) lados.set(c, []); lados.get(c).push(t); } }
  const grupo = new Map();
  for (const t of [...tris].sort((a, b) => b.area.lengthSq() - a.area.lengthSq())) {
    if (grupo.has(t)) continue; const g = { s: t.area.clone(), n: t.n.clone() }, fila = [t]; grupo.set(t, g);
    while (fila.length) { const q = fila.pop(); for (let i = 0; i < 3; i++) for (const o of lados.get(nome(q, i))) if (!grupo.has(o) && o.n.dot(g.n) > lim) { grupo.set(o, g); g.n.copy(g.s.add(o.area)).normalize(); fila.push(o); } }
  }
  for (const t of tris) {
    const g = grupo.get(t), dobra = [0, 1, 2].map((i) => { const v = lados.get(nome(t, i)).filter((q) => q !== t); return !v.length ? 0.5 : v.some((q) => grupo.get(q) !== g) ? Math.min(...v.map((q) => grupo.get(q).n.dot(g.n))) : 2; }), viva = dobra.map((d) => d < 2);
    if (viva.every(Boolean)) viva[dobra.indexOf(Math.max(...dobra))] = false; // três quinas não cabem na textura: some a mais suave
    const uv = [[0.5, 0.5], [0.5, 0.5], [0.5, 0.5]], q = viva.filter(Boolean).length;
    if (q === 1) { const i = viva.indexOf(true); uv[i] = [0, 0]; uv[(i + 1) % 3] = [1, 0]; } else if (q === 2) { const i = (viva.indexOf(false) + 2) % 3; uv[i] = [0, 0]; uv[(i + 1) % 3] = [1, 0]; uv[(i + 2) % 3] = [0, 1]; }
    for (let i = 0; i < 3; i++) t[i] = { ...t[i], uv: uv[i] }; t.nf = g.n;
  }
}

/** Tira as faces totalmente dentro de outro bloco do mesmo osso: nunca aparecem. */
export function esconder(tris) {
  const g = new Map(); for (const t of tris) { if (!g.has(t.vol)) g.set(t.vol, { t: [], b: new T.Box3() }); const q = g.get(t.vol); q.t.push(t); t.forEach((v) => q.b.expandByPoint(v.p)); }
  const raio = new T.Ray(), hit = V(), D = V(0.577, 0.601, 0.553).normalize();
  const dentro = (p, q) => { if (!q.b.containsPoint(p)) return false; raio.set(p, D); let n = 0; for (const t of q.t) if (raio.intersectTriangle(t[0].p, t[1].p, t[2].p, false, hit)) n++; return n % 2 === 1; };
  const some = tris.filter((t) => { const ps = [...t.map((v) => v.p), t[0].p.clone().add(t[1].p).add(t[2].p).divideScalar(3)]; for (const [k, q] of g) if (k !== t.vol && q.t[0].osso === t.osso && t.every((v) => (v.w.get(t.osso) || 0) > 0.6) && ps.every((p) => dentro(p, q))) return true; return false; });
  const fora = new Set(some); tris.splice(0, tris.length, ...tris.filter((t) => !fora.has(t)));
}

/** Sombra de contato: escurece os vértices perto (ou dentro) de outros blocos. Vai para a cor de vértice do GLB. */
export function sombrear(tris) {
  const cache = new Map(), em = (v) => v.f || v.p;
  const caixas = []; for (let i = 0; i < tris.length; i += 12) { const g = tris.slice(i, i + 12), b = new T.Box3(); g.forEach((t) => t.forEach((v) => b.expandByPoint(em(v)))); caixas.push({ g, b }); }
  const dirs = []; for (let i = 0; i < 40; i++) { const y = 1 - (i + 0.5) / 20, r = Math.sqrt(1 - y * y), a = i * 2.39996; dirs.push(V(Math.cos(a) * r, y, Math.sin(a) * r)); }
  const ALC = 0.11, raio = new T.Ray(), hit = V();
  for (const t of tris) {
    const normal = (p) => p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0])).normalize(), r0 = normal(t.map((v) => v.p)), ps = t.map(em), n = normal(ps), m = ps[0].clone().add(ps[1]).add(ps[2]).divideScalar(3);
    for (let i = 0; i < 3; i++) {
      const v = t[i], k = [Math.abs(v.p.x - 0.01), v.p.y, v.p.z, Math.abs(r0.x), r0.y, r0.z].map((q) => Math.round(q * 400)).join();
      if (!cache.has(k)) {
        const o = ps[i].clone().lerp(m, 0.12).addScaledVector(n, 0.003), perto = new T.Box3(o.clone().subScalar(ALC), o.clone().addScalar(ALC)), alvo = caixas.filter((c) => c.b.intersectsBox(perto)).flatMap((c) => c.g);
        let s = 0, w = 0;
        for (const d of dirs) { const c = d.dot(n); if (c <= 0.05) continue; w += c; raio.set(o, d); let menor = ALC; for (const q of alvo) { if (raio.intersectTriangle(em(q[0]), em(q[1]), em(q[2]), false, hit)) menor = Math.min(menor, hit.distanceTo(o)); } s += c * (1 - menor / ALC); }
        cache.set(k, 1 - 0.62 * Math.min(1, s / w * 1.2));
      }
      t[i] = { ...v, ao: cache.get(k) };
    }
  }
}

/** PNG 64×64 em tons de cinza: miolo um pouco mais escuro, borda clara (as linhas das arestas). */
export async function texturaArestas() {
  const { deflateSync, crc32 } = await import('node:zlib'), N = 64, raw = Buffer.alloc(N * (N + 1));
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const d = Math.min(x, y, N - 1 - x, N - 1 - y); raw[y * (N + 1) + x + 1] = d < 1 ? 255 : d < 2 ? 248 : 234; }
  const parte = (t, d) => { const c = Buffer.concat([Buffer.from(t), d]), l = Buffer.alloc(4), f = Buffer.alloc(4); l.writeUInt32BE(d.length); f.writeUInt32BE(crc32(c)); return Buffer.concat([l, c, f]); };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(N, 0); ih.writeUInt32BE(N, 4); ih[8] = 8;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), parte('IHDR', ih), parte('IDAT', deflateSync(raw)), parte('IEND', Buffer.alloc(0))]);
}
