// Ferramentas para modelar corpos em blocos: volumes facetados fechados, com pesos por osso e cópia espelhada.
// Usado por corpo-blocos.mjs (lutador original), corpo-bruto.mjs, corpo-septico.mjs, corpo-vanguarda.mjs, corpo-automato.mjs, corpo-laminar.mjs e corpo-lobisomem.mjs (variantes).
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

/** Põe os dedos no lugar quando cada mão tem desenho próprio e grava na animação o quanto eles fecham.
 *  `dedos`: { osso1: { pontos: [junta 1, 2, 3, ponta] na pose T, fecha: [graus de cada junta], eixo } }, com o nome completo sem o número ("LeftHandIndex"). */
export function porDedos(root, dedos) {
  const no = (n) => root.listNodes().find((q) => q.getName() === 'mixamorig:' + n), alvo = new Map();
  for (const [nome, { pontos, fecha, eixo }] of Object.entries(dedos)) {
    let soma = 0, antes = new T.Quaternion();
    pontos.forEach((p, i) => {
      const n = no(nome + (i + 1)); if (!n) return; const pai = n.getParentNode(); n.setTranslation(p.clone().applyMatrix4(new T.Matrix4().fromArray(pai.getWorldMatrix()).invert()).toArray()); if (i > 2) return;
      soma += fecha[i]; const a = new T.Quaternion().setFromAxisAngle(eixo, soma * Math.PI / 180), g = (q) => new T.Quaternion(...q.getWorldRotation());
      alvo.set(n, antes.clone().multiply(g(pai)).invert().multiply(a.clone().multiply(g(n)))); antes = a;
    });
  }
  for (const a of root.listAnimations()) for (const c of a.listChannels()) {
    const n = c.getTargetNode(); if (!alvo.has(n)) continue; if (c.getTargetPath() !== 'rotation') { c.dispose(); continue; }
    const o = c.getSampler().getOutput(), q = alvo.get(n).toArray(); o.setArray(Float32Array.from({ length: o.getCount() * 4 }, (_, i) => q[i % 4])).setNormalized(false); alvo.delete(n);
  }
  if (alvo.size) throw new Error('dedos sem trilha na animação: ' + [...alvo.keys()].map((n) => n.getName()));
}

/** Estado e ferramentas de um corpo. `COLUNA`: alturas em que o peso do tronco passa de um osso ao outro.
 *  `estado.zona` é a zona de cor das próximas peças. `estado.folha(p, pesos)`, quando existe, leva um ponto desenhado na pose da folha de referência para a pose T.
 *  `estado.mix(p)`, quando existe, dá a mistura de cores do vértice: [ácido, carne, tom (0,5 = neutro), poros], de 0 a 1.
 *  `estado.corta(tris)`, quando existe, recebe as faces de cada volume já com a mistura e devolve as que ficam: serve para recortar manchas de borda dura. */
export function criarKit({ J, CX, troca, COLUNA }) {
  const tris = [], estado = { zona: 'principal', folha: null, mix: null, corta: null }; let volumes = 0;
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
    volumes++; if (estado.mix) novos = novos.map((t) => t.map((v) => (v.mix ? v : { ...v, mix: estado.mix(v.p) }))); if (estado.corta) novos = estado.corta(novos, tag, peca); if (estado.folha) novos = novos.map((t) => t.map((v) => ({ ...v, s: v.p, p: estado.folha(v.p, v.w) })));
    for (const t of novos) { t.vol = volumes; t.osso = principal(t[0].w); t.peca = peca + (par ? 'E' : ''); t.tag = tag; t.zona = estado.zona; tris.push(t); }
    if (par) for (const t of novos) { const e = [...t].reverse().map(espelho); e.zona = estado.zona; e.peca = (/^(tronco|quadril|cabeca|cinturao|tanga|placas|cravos|frisos|joelheiras|engrenagens|canos|alcas|laminas|ombreiras|aletas|cauda|cara|pelame|crista|mascara|elmo|mcranio|mlua|mrubra|coleira|algemas|cinto|tornozeleiras)$/.test(peca) ? peca : peca + 'D'); if (e.peca === peca) t.peca = peca; e.tag = tag; e.vol = -volumes; e.osso = principal(e[0].w); tris.push(e); }
  }
  /** `cinta`: correia ou manga em que um anel fica dentro do outro quase na mesma altura. Aí o sentido das faces vem do conjunto, e não do meio de cada par de anéis.
   *  Volume entre anéis de pontos livres (x a partir do eixo do corpo). `uv` marca as arestas para a textura de linhas; `u` é a coluna do anel, usada nos recortes. */
  function loft(peca, tag, aneis, { par = true, cinta = false } = {}) {
    const g = aneis.map(([pts, w]) => { const v = pts.map((q) => { const p = V(q.x + CX, q.y, q.z); return q.mix ? { p, w: peso(w, p), mix: q.mix } : { p, w: peso(w, p) }; }), o = V(); v.forEach((q) => o.addScaledVector(q.p, 1 / v.length)); return { o, v }; });
    const novos = [], n = g[0].v.length; let soma = 0;
    const poe = (vs, uvs, dentro, k) => { let t = vs.map((v, i) => (k === undefined ? { ...v, uv: uvs[i] } : { ...v, uv: uvs[i], u: k + uvs[i][0] })); const f = t[1].p.clone().sub(t[0].p).cross(t[2].p.clone().sub(t[0].p)); if (f.lengthSq() < 1e-14) return; const fora = f.dot(t[0].p.clone().add(t[1].p).add(t[2].p).divideScalar(3).sub(dentro)); if (cinta) soma += fora; else if (fora < 0) t = t.reverse(); novos.push(t); };
    for (let i = 1; i < g.length; i++) for (let k = 0; k < n; k++) {
      const q = (k + 1) % n, a = g[i - 1].v[k], b = g[i - 1].v[q], c = g[i].v[q], d = g[i].v[k], m = g[i - 1].o.clone().lerp(g[i].o, 0.5);
      poe([a, b, c], [[0, 0], [1, 0], [1, 1]], m, k); poe([a, c, d], [[0, 0], [1, 1], [0, 1]], m, k);
    }
    if (cinta) { for (const [e, u] of [[g[0], 1], [g.at(-1), 0]]) for (let k = 0; k < n; k++) { const q = (k + 1) % n; poe([{ p: e.o, w: e.v[0].w }, e.v[u ? q : k], e.v[u ? k : q]], [[0.5, 0.5], [0, 0], [1, 0]], e.o); } if (soma < 0) novos.forEach((t) => t.reverse()); } else for (const [e, viz] of [[g[0], g[1]], [g.at(-1), g.at(-2)]]) for (let k = 0; k < n; k++) poe([{ p: e.o, w: e.v[0].w }, e.v[k], e.v[(k + 1) % n]], [[0.5, 0.5], [0, 0], [1, 0]], viz.o);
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
   *  `meio`: as linhas começam no eixo do corpo e a outra metade é espelhada na mesma peça. `borda`: mistura de cores do chanfro (friso).
   *  `centro` e `eixo`: x e z do miolo do membro que a placa cobre; dizem para que lado fica o lado de fora.
   *  `oca`: por dentro acompanha a curva, com `esp` de espessura (gola, aba); sem isso o fundo é um leque até o miolo. `forro`: mistura de cores do lado de dentro. */
  function placa(peca, tag, linhas, { w = coluna, esp = 0.06, bisel = 0.009, meio = false, eixo = 0, centro = 0, par = !meio, borda = null, oca = false, forro = null } = {}) {
    const L = linhas.map((l) => { const d = l.map((q) => V(...q)); return meio ? [...d.slice(1).reverse().map((q) => V(-q.x, q.y, q.z)), ...d] : d; }), R = L.length, C = L[0].length;
    const quads = []; for (let i = 1; i < R; i++) for (let k = 1; k < C; k++) quads.push([[i - 1, k - 1], [i - 1, k], [i, k], [i, k - 1]]);
    const at = ([i, k]) => L[i][k], nq = (q) => at(q[2]).clone().sub(at(q[0])).cross(at(q[3]).clone().sub(at(q[1])));
    let s = 0; for (const q of quads) { const m = q.reduce((a, b) => a.add(at(b)), V()).divideScalar(4); s += nq(q).dot(V(m.x - centro, 0, m.z - eixo)); } const sinal = Math.sign(s);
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
    for (let j = 0; j < n; j++) { const e = (j + 1) % n, a = g(volta[j]), b = g(volta[e]), friso = (v) => (borda ? { ...v, mix: typeof borda === 'function' ? borda(v.p) : borda } : v), faixas = [[b, a, b1[j], b1[e]].map(friso), [b1[e], b1[j], b2[j], b2[e]]]; for (const f of faixas) (sinal > 0 ? quad(...f) : quad(f[1], f[0], f[3], f[2])); if (oca) continue; sinal > 0 ? poe(b2[e], b2[j], fundo, [[0, 0], [1, 0], [0.5, 0.5]]) : poe(b2[j], b2[e], fundo, [[0, 0], [1, 0], [0.5, 0.5]]); }
    if (oca) {
      const na = new Map(volta.map((q, j) => [q.join(), j])), D = L.map((l, i) => l.map((p, k) => { const j = na.get(i + ',' + k), v = j === undefined ? vt(p.clone().addScaledVector(N[i][k], -esp)) : b2[j]; return forro ? { ...v, mix: forro } : v; }));
      for (const q of quads) { const v = q.map(([i, k]) => D[i][k]); sinal > 0 ? quad(v[1], v[0], v[3], v[2]) : quad(...v); }
    }
    guarda(peca, tag, novos, par);
  }

  /** Tubo que se fecha em volta de um contorno (moldura, argola): uma seção de pontos [x, y, z] por vértice do contorno, todas com o mesmo número de pontos. */
  function moldura(peca, tag, secoes, w, { par = true } = {}) {
    const g = secoes.map((s) => { const v = s.map((q) => { const p = V(q.x + CX, q.y, q.z); return { p, w: peso(q.w || w, p), ...(q.mix ? { mix: q.mix } : {}) }; }), o = V(); v.forEach((q) => o.addScaledVector(q.p, 1 / v.length)); return { o, v }; }), novos = [];
    const poe = (vs, uvs, dentro) => { let t = vs.map((v, i) => ({ ...v, uv: uvs[i] })); const f = t[1].p.clone().sub(t[0].p).cross(t[2].p.clone().sub(t[0].p)); if (f.lengthSq() < 1e-14) return; if (f.dot(t[0].p.clone().add(t[1].p).add(t[2].p).divideScalar(3).sub(dentro)) < 0) t = t.reverse(); novos.push(t); };
    g.forEach((A, i) => { const B = g[(i + 1) % g.length], m = A.o.clone().lerp(B.o, 0.5), n = A.v.length; for (let k = 0; k < n; k++) { const q = (k + 1) % n; poe([A.v[k], A.v[q], B.v[q]], [[0, 0], [1, 0], [1, 1]], m); poe([A.v[k], B.v[q], B.v[k]], [[0, 0], [1, 1], [0, 1]], m); } });
    guarda(peca, tag, novos, par);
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
  /** Bloco traçado face a face, como na folha: `pontos` é { nome: [x, y, z] (com `w` próprio se precisar) } e cada face é um texto com os nomes em volta dela.
   *  Um número no fim da face ("A B C +.1") clareia ou escurece só aquela faceta, como nas pinceladas da folha, e mantém a quina em volta dela; `@.8` troca a primeira cor da mistura (ácido, bronze) só naquela faceta.
   *  O sentido das faces se acerta sozinho pelas arestas em comum, e as bocas que ficarem abertas são fechadas: `funda` > 0 afunda o fecho para dentro do bloco (membro oco); < 0 leva o fecho para trás (casca encostada no corpo). `furo` vale para as bocas menores: um buraco no meio da casca. */
  function malha(peca, tag, pontos, faces, w, { par = true, funda = 0.03, furo = funda, frente = null, raiz = false, avesso = null } = {}) { // `avesso`: cor dos fechos, para a fenda entre duas chapas ficar escura. `raiz`: ao virar uma face, mantém o primeiro ponto como raiz do leque, para os dois lados saírem iguais. `frente`: para chapas, o lado que fica à vista; os fechos recuam para o outro
    const P = Object.fromEntries(Object.entries(pontos).map(([n, q]) => { const p = V(q.x + CX, q.y, q.z); return [n, { p, w: peso(q.w || w, p) }]; })), tom = faces.map((f) => +(f.match(/ ([+-][\d.]+)/) || [0, 0])[1]), cor1 = faces.map((f) => (f.match(/ @([\d.]+)/) || [])[1]), L = faces.map((f) => f.replace(/ [+@-][\d.]+/g, '').split(' ')), arestas = new Map(), nome = (a, b) => (a < b ? a + ' ' + b : b + ' ' + a);
    L.forEach((f, i) => f.forEach((a, k) => { if (!P[a]) throw new Error(`${tag}: falta o ponto ${a}`); const c = nome(a, f[(k + 1) % f.length]); if (!arestas.has(c)) arestas.set(c, []); arestas.get(c).push(i); }));
    for (const [c, l] of arestas) if (l.length > 2) throw new Error(`${tag}: aresta ${c} em ${l.length} faces`);
    const tem = (f, a, b) => f.some((q, k) => q === a && f[(k + 1) % f.length] === b), visto = new Set([0]), fila = [0];
    while (fila.length) { const i = fila.pop(), f = L[i]; f.forEach((a, k) => { const b = f[(k + 1) % f.length]; for (const o of arestas.get(nome(a, b))) if (!visto.has(o)) { if (tem(L[o], a, b)) L[o] = raiz ? [L[o][0], ...L[o].slice(1).reverse()] : L[o].reverse(); visto.add(o); fila.push(o); } }); }
    if (visto.size !== L.length) throw new Error(`${tag}: ${L.length - visto.size} faces soltas`);
    const viz = new Map(); for (const [c, l] of arestas) if (l.length === 1) { const [a, b] = c.split(' '), f = L[l[0]]; tem(f, a, b) ? viz.set(b, a) : viz.set(a, b); }
    const meio = Object.values(P).reduce((o, q) => o.add(q.p), V()).divideScalar(Object.keys(P).length), fechos = [];
    for (let n = 0; viz.size; n++) { const volta = []; let a = viz.keys().next().value; while (viz.has(a)) { volta.push(a); const b = viz.get(a); viz.delete(a); a = b; } const o = volta.reduce((s, q) => s.add(P[q].p), V()).divideScalar(volta.length), fora = V(); volta.forEach((q, i) => fora.add(P[q].p.clone().sub(o).cross(P[volta[(i + 1) % volta.length]].p.clone().sub(o)))); fechos.push([o, fora.normalize(), volta.length]); P['_' + n] = { p: o, w: P[volta[0]].w }; volta.forEach((q, i) => L.push(['_' + n, q, volta[(i + 1) % volta.length]])); }
    const pinta = (q, k) => { if (avesso && k >= faces.length) return { ...q, mix: avesso }; if (!(tom[k] || cor1[k]) || !estado.mix) return q; const m = q.mix || estado.mix(q.p); return { ...q, ton: tom[k] + 9 * (cor1[k] ?? 0), mix: [cor1[k] === undefined ? m[0] : +cor1[k], m[1], m[2] + tom[k], m[3]] }; };
    let novos = L.flatMap((f, k) => f.slice(2).map((c, i) => [{ ...P[f[0]], uv: [0, 0] }, { ...P[f[i + 1]], uv: [1, 0] }, { ...P[c], uv: [1, 1] }].map((q) => pinta(q, k)))), vol = 0;
    for (const [a, b, c] of novos) vol += a.p.clone().sub(meio).dot(b.p.clone().sub(meio).cross(c.p.clone().sub(meio)));
    const maior = Math.max(...fechos.map((f) => f[2])); let achou = false; if (!frente) for (const [o, fora, n] of fechos) { const k = n === maior && !achou ? (achou = true, funda) : furo; o.addScaledVector(fora, vol < 0 ? k : -k); } // o ponto é o mesmo em todas as faces do fecho
    if (frente) { const F = V(...frente).normalize(), n = V(); for (const f of L.slice(0, faces.length)) for (let i = 2; i < f.length; i++) n.add(P[f[i - 1]].p.clone().sub(P[f[0]].p).cross(P[f[i]].p.clone().sub(P[f[0]].p))); vol = n.dot(F); for (const [o, , n] of fechos) o.addScaledVector(F, -Math.abs(n === maior ? funda : furo)); }
    if (vol < 0) novos = novos.map((t) => t.reverse()); guarda(peca, tag, novos.filter(([a, b, c]) => b.p.clone().sub(a.p).cross(c.p.clone().sub(a.p)).lengthSq() > 1e-14), par);
  }
  /** Encosta um ponto na superfície já desenhada: raio que vem de fora, na direção contrária a `n`. Pontos na pose da folha, com x a partir do eixo do corpo. */
  function pousa(p, n, serve = () => true) {
    const d = n.clone().normalize(), raio = new T.Ray(V(p.x + CX, p.y, p.z).addScaledVector(d, 0.8), d.clone().negate()), hit = V(); let m = Infinity, sai = null;
    for (const t of tris) if (serve(t)) { const [a, b, c] = t.map((v) => v.s || v.p); if (raio.intersectTriangle(a, b, c, false, hit)) { const q = hit.distanceTo(raio.origin); if (q < m && q < 1.4) { m = q; sai = hit.clone(); } } }
    return sai ? sai.add(V(-CX, 0, 0)) : null;
  }
  const osso = (a, b) => { const d = b.clone().sub(a), n = d.length(); d.normalize(); return (t, x, z) => a.clone().addScaledVector(d, t * n).add(V(x, 0, z)); };
  return { tris, estado, pesos, coluna, OITO, DEZ, QUATRO, unico, guarda, loft, volume, vert, frente, bloco, placa, moldura, filete, rocha, malha, pousa, osso };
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

/** Faces em números corridos, para testar raios depressa: [a, b - a, c - a] por face. */
const soltas = (faces) => { const F = new Float64Array(faces.length * 9); faces.forEach(([a, b, c], i) => F.set([a.x, a.y, a.z, b.x - a.x, b.y - a.y, b.z - a.z, c.x - a.x, c.y - a.y, c.z - a.z], i * 9)); return F; };
/** Distância do raio até a face `i` de `F`, ou -1 quando não acerta. */
function raioFace(F, i, ox, oy, oz, x, y, z) {
  const k = i * 9, e1 = F[k + 3], e2 = F[k + 4], e3 = F[k + 5], f1 = F[k + 6], f2 = F[k + 7], f3 = F[k + 8], p1 = y * f3 - z * f2, p2 = z * f1 - x * f3, p3 = x * f2 - y * f1, det = e1 * p1 + e2 * p2 + e3 * p3; if (det > -1e-14 && det < 1e-14) return -1;
  const s1 = ox - F[k], s2 = oy - F[k + 1], s3 = oz - F[k + 2], u = (s1 * p1 + s2 * p2 + s3 * p3) / det; if (u < 0 || u > 1) return -1;
  const q1 = s2 * e3 - s3 * e2, q2 = s3 * e1 - s1 * e3, q3 = s1 * e2 - s2 * e1, v = (x * q1 + y * q2 + z * q3) / det; if (v < 0 || u + v > 1) return -1;
  const t = (f1 * q1 + f2 * q2 + f3 * q3) / det; return t < 0 ? -1 : t;
}

/** Junta as faces quase no mesmo plano numa faceta só (uma normal, um tom) e marca na textura de linhas apenas as quinas entre facetas. */
export function facetar(tris, grau = 15) {
  const k = (p) => `${Math.round(p.x * 4e3)},${Math.round(p.y * 4e3)},${Math.round(p.z * 4e3)}`, lados = new Map(), lim = Math.cos(grau * Math.PI / 180);
  const nome = (t, i) => { const a = k(t[i].p), b = k(t[(i + 1) % 3].p); return t.vol + '|' + (a < b ? a + '|' + b : b + '|' + a); };
  for (const t of tris) { const [a, b, c] = t.map((v) => v.f || v.p); t.area = b.clone().sub(a).cross(c.clone().sub(a)); t.n = t.area.clone().normalize(); for (let i = 0; i < 3; i++) { const c = nome(t, i); if (!lados.has(c)) lados.set(c, []); lados.get(c).push(t); } }
  const grupo = new Map();
  for (const t of [...tris].sort((a, b) => b.area.lengthSq() - a.area.lengthSq())) {
    if (grupo.has(t)) continue; const g = { s: t.area.clone(), n: t.n.clone() }, fila = [t]; grupo.set(t, g);
    while (fila.length) { const q = fila.pop(); for (let i = 0; i < 3; i++) for (const o of lados.get(nome(q, i))) if (!grupo.has(o) && o[0].ton === t[0].ton && o.n.dot(g.n) > lim) { grupo.set(o, g); g.n.copy(g.s.add(o.area)).normalize(); fila.push(o); } }
  }
  for (const t of tris) {
    const g = grupo.get(t), dobra = [0, 1, 2].map((i) => { const v = lados.get(nome(t, i)).filter((q) => q !== t); return !v.length ? 0.5 : v.some((q) => grupo.get(q) !== g) ? Math.min(...v.map((q) => grupo.get(q).n.dot(g.n))) : 2; }), viva = dobra.map((d) => d < 2);
    if (viva.every(Boolean)) viva[dobra.indexOf(Math.max(...dobra))] = false; // três quinas não cabem na textura: some a mais suave
    const uv = [[0.5, 0.5], [0.5, 0.5], [0.5, 0.5]], q = viva.filter(Boolean).length;
    if (q === 1) { const i = viva.indexOf(true); uv[i] = [0, 0]; uv[(i + 1) % 3] = [1, 0]; } else if (q === 2) { const i = (viva.indexOf(false) + 2) % 3; uv[i] = [0, 0]; uv[(i + 1) % 3] = [1, 0]; uv[(i + 2) % 3] = [0, 1]; }
    for (let i = 0; i < 3; i++) t[i] = { ...t[i], uv: uv[i] }; t.nf = g.n;
  }
}

/** Superfícies torneadas (cúpulas, canos, discos): a normal de cada vértice vira a média das faces vizinhas até `grau`, e só as quinas mais vivas que isso levam risco. Vem depois de `facetar`.
 *  `serve(face)`: falso deixa a face chapada; um texto separa grupos do mesmo bloco, e entre dois grupos a quina fica viva. */
export function alisar(tris, serve, grau = 38) {
  const lim = Math.cos(grau * Math.PI / 180), k = (t, i) => { const p = t[i].p; return `${t.vol}|${serve(t)}|${Math.round(p.x * 4e3)},${Math.round(p.y * 4e3)},${Math.round(p.z * 4e3)}`; }, cantos = new Map(), lisas = tris.filter(serve);
  for (const t of lisas) { t.ar = t[1].p.clone().sub(t[0].p).cross(t[2].p.clone().sub(t[0].p)); t.nl = t.ar.clone().normalize(); for (let i = 0; i < 3; i++) { const c = k(t, i); if (!cantos.has(c)) cantos.set(c, []); cantos.get(c).push(t); } }
  for (const t of lisas) {
    const ks = [0, 1, 2].map((i) => k(t, i)), viva = [0, 1, 2].map((i) => { const v = cantos.get(ks[i]).filter((q) => q !== t && cantos.get(ks[(i + 1) % 3]).includes(q)); return !v.length || v.some((q) => q.nl.dot(t.nl) < lim); });
    if (viva.every(Boolean)) viva[0] = false; const uv = [[0.5, 0.5], [0.5, 0.5], [0.5, 0.5]], n = viva.filter(Boolean).length;
    if (n === 1) { const i = viva.indexOf(true); uv[i] = [0, 0]; uv[(i + 1) % 3] = [1, 0]; } else if (n === 2) { const i = (viva.indexOf(false) + 2) % 3; uv[i] = [0, 0]; uv[(i + 1) % 3] = [1, 0]; uv[(i + 2) % 3] = [0, 1]; }
    t.novo = [0, 1, 2].map((i) => { const m = V(); for (const q of cantos.get(ks[i])) if (q.nl.dot(t.nl) >= lim) m.add(q.ar); return { nt: m.normalize(), uv: uv[i] }; });
  }
  for (const t of lisas) for (let i = 0; i < 3; i++) t[i] = { ...t[i], ...t.novo[i] };
}

/** Punho fechado: a matriz que leva cada osso dos dedos da mão aberta (pose T) para o punho, nos dois lados. */
export function matrizesPunho({ J, onde, MAO, CX, troca }) {
  const M = new Map(), esp = new T.Matrix4().makeScale(-1, 1, 1).setPosition(2 * CX, 0, 0);
  for (const [n, qs] of Object.entries(MAO.giros)) {
    const q = [1, 2, 3, 4].map((i) => onde(`Hand${n}${i}`)); let c = q[0].clone();
    qs.forEach((a, i) => { const j = J[`LeftHand${n}${i + 1}`], m = new T.Matrix4().makeRotationFromQuaternion(a); m.setPosition(c.clone().sub(q[i].clone().applyMatrix4(m))); M.set(j, m); M.set(troca[j], esp.clone().multiply(m).multiply(esp)); c = q[i + 1].clone().sub(q[i]).applyQuaternion(a).add(c); });
  }
  return M;
}
/** Leva pontos e direções entre a pose T e uma pose dada por uma matriz para cada osso (`M`: Map de índice para Matrix4). */
export function criarPose(M) {
  const I = new T.Matrix4(), mistura = (w) => { const e = new Array(16).fill(0); let s = 0; for (const x of w.values()) s += x; for (const [j, x] of w) (M.get(j) || I).elements.forEach((k, i) => { e[i] += k * x / s; }); return new T.Matrix4().fromArray(e); };
  return {
    /** Da pose para a pose T. */
    abre: (p, w) => p.clone().applyMatrix4(mistura(w).invert()),
    /** O mesmo para direções, para a normal sair certa depois da pele. */
    abreDir: (d, w) => d.clone().applyMatrix3(new T.Matrix3().setFromMatrix4(mistura(w)).invert()).normalize(),
    /** Guarda em `f` a posição de cada vértice nesta pose. */
    marca: (tris, serve = () => true) => { for (const t of tris) if (serve(t)) t.forEach((v, i) => { t[i] = { ...v, f: v.p.clone().applyMatrix4(mistura(v.w)) }; }); },
  };
}

/** Traço a tinta na linha em que dois blocos se encontram, como na folha de referência. Devolve um cordão de faces por encontro:
 *  cada vértice fica sobre a linha e a normal aponta para onde o cordão cresce; a largura é dada no jogo, conforme a distância.
 *  `junto(a, b)`: se os dois blocos podem levar traço entre si; `largura(a, b)`: 1 é o traço normal. */
export function tracar(tris, { slot = () => null, junto = () => true, largura = () => 1, abreDir = (d) => d.clone() } = {}) {
  const em = (v) => v.f || v.p, raio = new T.Ray(), hit = V(), D = V(0.577, 0.601, 0.553).normalize(), vols = new Map();
  const L = tris.map((t) => { const ps = t.map(em), b = new T.Box3().setFromPoints(ps), n = ps[1].clone().sub(ps[0]).cross(ps[2].clone().sub(ps[0])).normalize(); if (!vols.has(t.vol)) vols.set(t.vol, { b: new T.Box3(), t: [] }); const q = vols.get(t.vol); q.b.union(b); q.t.push(ps); return { t, ps, b, n }; }).filter((q) => q.n.lengthSq() > 0.5).sort((a, b) => a.b.min.x - b.b.min.x);
  for (const q of vols.values()) q.F = soltas(q.t);
  const dentro = (p) => { for (const q of vols.values()) { if (!q.b.containsPoint(p)) continue; let n = 0; for (let i = 0; i < q.t.length; i++) if (raioFace(q.F, i, p.x, p.y, p.z, D.x, D.y, D.z) >= 0) n++; if (n % 2) return true; } return false; };
  const fura = (a, b, [p, q, r], l) => { const d = b.clone().sub(a), n = d.length(); raio.set(a, d.divideScalar(n)); if (raio.intersectTriangle(p, q, r, false, hit) && hit.distanceTo(a) <= n) l.push(hit.clone()); };
  const ordem = (t) => (t.zona === 'principal' ? 0 : 1e6) + Math.abs(t.vol) + (t.vol < 0 ? 0.5 : 0), segs = [], pontas = new Map();
  for (let i = 0; i < L.length; i++) for (let k = i + 1; k < L.length && L[k].b.min.x <= L[i].b.max.x; k++) {
    let A = L[i], B = L[k]; if (A.t.vol === B.t.vol || !A.b.intersectsBox(B.b) || A.n.dot(B.n) > 0.985 || !junto(A.t, B.t)) continue;
    if (ordem(A.t) > ordem(B.t)) [A, B] = [B, A]; if (A.t.zona === 'junta' || A.t.zona === 'sombra') continue; // argila com argila não leva traço
    const l = []; for (let e = 0; e < 3; e++) { fura(A.ps[e], A.ps[(e + 1) % 3], B.ps, l); fura(B.ps[e], B.ps[(e + 1) % 3], A.ps, l); }
    if (l.length < 2) continue; let a = l[0], b = l[1], m = 0; for (const p of l) for (const q of l) { const d = p.distanceTo(q); if (d > m) { m = d; a = p; b = q; } } if (m < 0.0006) continue;
    const u = b.clone().sub(a).normalize(), dA = u.clone().cross(A.n), dB = u.clone().cross(B.n); if (dA.dot(B.n) < 0) dA.negate(); if (dB.dot(A.n) < 0) dB.negate(); // cada lado foge do outro bloco
    const alto = dA.clone().add(dB).normalize(); if (![0.2, 0.5, 0.8].some((x) => !dentro(a.clone().lerp(b, x).addScaledVector(alto, 0.004)))) continue;
    // pontas em comum dividem a mesma direção: o traço sai contínuo nas quinas
    const chave = (p) => `${A.t.vol}|${B.t.vol}|${Math.round(p.x * 1500)},${Math.round(p.y * 1500)},${Math.round(p.z * 1500)}`, ka = chave(a), kb = chave(b); if (ka === kb && m < 0.002) continue;
    for (const [c, p] of [[ka, a], [kb, b]]) { if (!pontas.has(c)) pontas.set(c, { p, A, dA: V(), dB: V() }); const q = pontas.get(c); q.dA.add(dA); q.dB.add(dB); }
    segs.push({ A, B, ka, kb, m });
  }
  // risco solto e curto não é divisão de bloco: sai
  const pai = new Map(), raiz = (k) => { while (pai.has(k)) k = pai.get(k); return k; }, soma = new Map();
  for (const { ka, kb } of segs) { const a = raiz(ka), b = raiz(kb); if (a !== b) pai.set(a, b); }
  for (const { ka, m } of segs) { const r = raiz(ka); soma.set(r, (soma.get(r) || 0) + m); }
  for (const q of pontas.values()) { q.dA.normalize(); q.dB.normalize(); }
  // trechos seguidos quase em linha reta viram um só: a malha do traço fica bem mais leve sem mudar o desenho
  { const liga = new Map(), par = (q) => `${q.A.t.vol}|${q.B.t.vol}`; for (const q of segs) for (const k of [q.ka, q.kb]) { if (!liga.has(k)) liga.set(k, new Set()); liga.get(k).add(q); }
    let mudou = true; while (mudou) { mudou = false; for (const [k, l] of liga) { if (l.size !== 2) continue; const [a, b] = [...l]; if (par(a) !== par(b)) continue; const p = pontas.get(k), ea = a.ka === k ? a.kb : a.ka, eb = b.ka === k ? b.kb : b.ka; if (ea === eb) continue; const pa = pontas.get(ea), pb = pontas.get(eb), u = pb.p.clone().sub(pa.p), n = u.length(); if (n < 1e-6) continue; u.divideScalar(n);
      const v = p.p.clone().sub(pa.p), alt = v.addScaledVector(u, -v.dot(u)).length(); if (alt > 0.0009 || pa.dA.dot(p.dA) < 0.93 || pb.dA.dot(p.dA) < 0.93 || pa.dB.dot(p.dB) < 0.93 || pb.dB.dot(p.dB) < 0.93) continue;
      const c = a.m > b.m ? a : b, o = c === a ? b : a; c.ka = ea; c.kb = eb; c.m = a.m + b.m; o.some = true; liga.delete(k); liga.get(ea).delete(o); liga.get(eb).delete(o); liga.get(ea).add(c); liga.get(eb).add(c); mudou = true; } } }
  const bari = V(), sai = [];
  for (const { A, B, ka, kb, some } of segs) {
    if (some || soma.get(raiz(ka)) < 0.035) continue; const lg = largura(A.t, B.t);
    const vert = ({ p, A: { t, ps } }, d) => { T.Triangle.getBarycoord(p, ...ps, bari); const w = new Map(), q = V(); [bari.x, bari.y, bari.z].forEach((x, j) => { q.addScaledVector(t[j].p, x); for (const [o, y] of t[j].w) w.set(o, (w.get(o) || 0) + Math.max(0, x) * y); }); return { p: q, w, nt: abreDir(d, w).multiplyScalar(lg), uv: [0.5, 0.5], ao: 1 }; };
    const a = pontas.get(ka), b = pontas.get(kb), q = [vert(a, a.dA), vert(b, b.dA), vert(b, b.dB), vert(a, a.dB)], s = slot(A.t, B.t) || slot(B.t, A.t);
    for (const f of [[q[0], q[1], q[2]], [q[0], q[2], q[3]]]) { f.zona = 'tinta'; f.peca = s || 'tracos'; sai.push(f); }
  }
  return sai;
}

/** Coordenada das pinceladas (textura que se repete): cada faceta é projetada de frente, na pose da folha, e pega um trecho diferente. 1 = um metro.
 *  `enrola(face)`: blocos em que a textura dá a volta como um rótulo, sem mudar de trecho a cada faceta. */
export function pincelar(tris, pose, enrola = () => false) {
  const trecho = new Map(); let s = 11; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, copia = tris.map((t) => Object.assign([...t], { peca: t.peca })); pose.marca(copia);
  const volumes = new Map(); tris.forEach((t, i) => { if (!enrola(t)) return; if (!volumes.has(t.vol)) volumes.set(t.vol, { b: new T.Box3(), x: R(), y: R() }); copia[i].forEach((v) => volumes.get(t.vol).b.expandByPoint(v.f)); });
  tris.forEach((t, i) => {
    const g0 = volumes.get(t.vol); if (g0 && enrola(t)) { // rótulo: ângulo em volta do eixo vertical do bloco, com a emenda atrás
      const c = g0.b.getCenter(V()), s = g0.b.getSize(V()), raio = (s.x + s.z) / 4, a0 = Math.atan2(copia[i][0].f.x - c.x, copia[i][0].f.z - c.z);
      copia[i].forEach(({ f }, k) => { let a = Math.atan2(f.x - c.x, f.z - c.z); if (a - a0 > Math.PI) a -= 2 * Math.PI; if (a - a0 < -Math.PI) a += 2 * Math.PI; t[k] = { ...t[k], tinta: [a * raio + g0.x, f.y + g0.y] }; }); return;
    }
    const p = copia[i].map((v) => v.f), n = p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0])); if (!trecho.has(t.nf)) trecho.set(t.nf, { x: R(), y: R(), n: V(), e: null }); const g = trecho.get(t.nf);
    if (!g.e) { const a = [Math.abs(n.x), Math.abs(n.y), Math.abs(n.z)]; g.e = a[0] >= a[1] && a[0] >= a[2] ? ['z', 'y'] : a[1] >= a[2] ? ['x', 'z'] : ['x', 'y']; }
    p.forEach((q, k) => { t[k] = { ...t[k], tinta: [q[g.e[0]] + g.x, q[g.e[1]] + g.y] }; });
  });
}

/** Tira as faces totalmente dentro de outro bloco do mesmo osso: nunca aparecem. */
export function esconder(tris, cobre = () => true) { // `cobre(bloco, face)`: falso quando o bloco pode sair de cena e não deve furar o que está atrás
  const g = new Map(); for (const t of tris) { if (!g.has(t.vol)) g.set(t.vol, { t: [], b: new T.Box3() }); const q = g.get(t.vol); q.t.push(t); t.forEach((v) => q.b.expandByPoint(v.p)); }
  for (const q of g.values()) q.F = soltas(q.t.map((t) => t.map((v) => v.p))); const D = V(0.577, 0.601, 0.553).normalize();
  const dentro = (p, q) => { if (!q.b.containsPoint(p)) return false; let n = 0; for (let i = 0; i < q.t.length; i++) if (raioFace(q.F, i, p.x, p.y, p.z, D.x, D.y, D.z) >= 0) n++; return n % 2 === 1; };
  const some = tris.filter((t) => { const ps = [...t.map((v) => v.p), t[0].p.clone().add(t[1].p).add(t[2].p).divideScalar(3)]; for (const [k, q] of g) if (k !== t.vol && cobre(q.t[0], t) && q.t[0].osso === t.osso && t.every((v) => (v.w.get(t.osso) || 0) > 0.6) && ps.every((p) => dentro(p, q))) return true; return false; });
  const fora = new Set(some); tris.splice(0, tris.length, ...tris.filter((t) => !fora.has(t)));
}

/** Sombra de contato: escurece os vértices perto (ou dentro) de outros blocos. Vai para a cor de vértice do GLB. */
/** `alvos`: as faces que recebem a sombra; `tris`: tudo o que tapa a luz. */
export function sombrear(tris, alvos = tris) {
  const cache = new Map(), em = (v) => v.f || v.p;
  const caixas = []; for (let i = 0; i < tris.length; i += 12) { const g = tris.slice(i, i + 12).map((t) => { const p = t.map(em); return { F: soltas([p]), b: new T.Box3().setFromPoints(p) }; }), b = new T.Box3(); g.forEach((q) => b.union(q.b)); caixas.push({ g, b }); }
  const dirs = [], RAIOS = +process.env.RAIOS || 40; for (let i = 0; i < RAIOS; i++) { const y = 1 - (i + 0.5) / RAIOS * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996; dirs.push(V(Math.cos(a) * r, y, Math.sin(a) * r)); }
  const ALC = 0.11;
  for (const t of alvos) {
    const normal = (p) => p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0])).normalize(), r0 = normal(t.map((v) => v.p)), ps = t.map(em), n = normal(ps), m = ps[0].clone().add(ps[1]).add(ps[2]).divideScalar(3);
    for (let i = 0; i < 3; i++) {
      const v = t[i], k = [Math.abs(v.p.x - 0.01), v.p.y, v.p.z, Math.abs(r0.x), r0.y, r0.z].map((q) => Math.round(q * 400)).join();
      if (!cache.has(k)) {
        const o = ps[i].clone().lerp(m, 0.12).addScaledVector(n, 0.003), perto = new T.Box3(o.clone().subScalar(ALC), o.clone().addScalar(ALC)), alvo = caixas.filter((c) => c.b.intersectsBox(perto)).flatMap((c) => c.g.filter((q) => q.b.intersectsBox(perto))), F = new Float64Array(alvo.length * 9); alvo.forEach((q, j) => F.set(q.F, j * 9));
        let s = 0, w = 0;
        for (const d of dirs) { const c = d.dot(n); if (c <= 0.05) continue; w += c; let menor = ALC; for (let j = 0; j < alvo.length; j++) { const l = raioFace(F, j, o.x, o.y, o.z, d.x, d.y, d.z); if (l >= 0 && l < menor) menor = l; } s += c * (1 - menor / ALC); }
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
