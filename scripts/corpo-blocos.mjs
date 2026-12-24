// Corpo "em blocos": cada músculo é um volume facetado fechado, preso ao esqueleto Mixamo.
// Medidas em metros na pose T; x é contado a partir do eixo do corpo. Só o lado esquerdo é descrito.
import * as T from 'three';
const V = (x, y, z) => new T.Vector3(x, y, z);
const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);

/** Altura no corpo original → altura neste corpo (pernas mais longas, tronco e cabeça mais curtos). */
const ALTURAS = [[-9, -9], [0, 0], [0.13, 0.15], [0.17, 0.225], [0.265, 0.325], [0.725, 0.855], [1.333, 1.483], [1.565, 1.715], [1.937, 2.068], [2.13, 2.276], [2.2, 2.345], [2.6, 2.685], [9, 9.085]];
export function altura(y) { let i = 1; while (y > ALTURAS[i][0]) i++; const [a, b] = ALTURAS[i - 1], [c, d] = ALTURAS[i]; return b + (y - a) / (c - a) * (d - b); }

/** Ajusta os comprimentos dos ossos para as proporções deste corpo. As rotações da animação não mudam. */
export function ajustarOssos(root) {
  const alonga = (n, d) => { const t = n.getTranslation(); n.setTranslation(t.map((x) => x * (1 + d / Math.hypot(...t)))); };
  const poeMundo = (n, p) => n.setTranslation(V(...p).applyMatrix4(new T.Matrix4().fromArray(n.getParentNode().getWorldMatrix()).invert()).toArray());
  for (const n of root.listNodes()) {
    const nome = n.getName().replace('mixamorig:', ''), t = n.getTranslation();
    if (nome === 'Hips') n.setTranslation([t[0], t[1] + 0.15, t[2]]);
    else if (/^Spine[12]$/.test(nome)) n.setTranslation(t.map((x) => x * 0.95));
    else if (nome === 'Neck') { n.setTranslation(t.map((x) => x * 0.95)); alonga(n, 0.02); }
    else if (/^(Left|Right)Leg$/.test(nome)) alonga(n, 0.02);
    else if (/^(Left|Right)Foot$/.test(nome)) alonga(n, 0.13);
    else if (/^(Left|Right)Shoulder$/.test(nome)) n.setTranslation([t[0], t[1] - 0.055, t[2]]);
    else if (/^(Left|Right)Arm$/.test(nome)) poeMundo(n, [0.01 + (nome[0] === 'L' ? 1 : -1) * 0.385, 2.1, -0.065]); // ombros largos e um pouco para trás
    else if (/^(Left|Right)Hand$/.test(nome)) alonga(n, -0.045);
  }
  for (const a of root.listAnimations()) for (const c of a.listChannels()) if (c.getTargetPath() === 'translation' && /Hips/.test(c.getTargetNode().getName())) {
    const o = c.getSampler().getOutput(), v = o.getArray().slice(); for (let i = 1; i < v.length; i += 3) v[i] += 0.15; o.setArray(v);
  }
  ajustarMaos(root);
}

/** Medidas da mão em metros, a partir do pulso: x ao longo do braço, y para as costas da mão, z para o lado do polegar. */
export const MAO = {
  no: 0.158, dorso: 0.06, passo: 0.048, falanges: [0.084, 0.084, 0.064], // ossos na face de cima do dedo: ele dobra como dobradiça
  dedos: [['Index', 1.5, 1, [45, 48, 106], 0.046], ['Middle', 0.5, 1.03, [45, 48, 106], 0.053], ['Ring', -0.5, 1.02, [45, 48, 106], 0.053], ['Pinky', -1.5, 0.98, [45, 48, 106], 0.046]], // nome, posição, tamanho, ângulos do punho, altura nas costas da mão
  polegar: [[0.008, -0.028, 0.05], [0.06, -0.08, 0.08], [0.112, -0.107, 0.085], [0.161, -0.112, 0.078]], aberto: [0.62, -0.28, 0.73],
  giros: {}, // rotação de cada falange (mão esquerda) da mão aberta para o punho fechado
  vao: [0.15, -0.06, 0], // centro do buraco do punho, por onde passa o cabo da arma
};
/** Direção d com o "lado" do dedo voltado para o polegar: base usada para girar o polegar sem torcer. */
export function quadro(d) { const x = d.clone().normalize(), u = Z.clone().addScaledVector(x, -x.z).normalize(); return new T.Matrix4().makeBasis(x, u.clone().cross(x), u); }

/** Põe as juntas dos dedos no lugar (mão aberta) e grava o punho fechado na animação. */
function ajustarMaos(root) {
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

// ---------- medidas traçadas sobre a folha de três vistas (2000 px de largura, 378 px por metro) ----------
const ESC = 378, fx = (x) => (x - 426) / ESC, fy = (y) => (1070 - y) / ESC; // vista de frente → x (lado esquerdo do corpo) e altura

export function corpoBlocos({ J, CX, onde, troca }) {
  const tris = []; let volumes = 0;
  const principal = (w) => [...w].sort((a, b) => b[1] - a[1])[0][0];
  const pesos = (t) => new Map(t.split(' ').map((q) => { const [n, x = 1] = q.split(':'); return [J['Left' + n] ?? J[n], +x]; }));
  const espelho = (v) => ({ ...v, p: V(2 * CX - v.p.x, v.p.y, v.p.z), w: new Map([...v.w].map(([j, x]) => [troca[j], x])) });
  const OITO = (c) => [[1, -c], [1, c], [c, 1], [-c, 1], [-1, c], [-1, -c], [-c, -1], [c, -1]];
  const DEZ = (c) => [[1, -c], [1, c], [c, 1], [0, 1.03], [-c, 1], [-1, c], [-1, -c], [-c, -1], [0, -1.03], [c, -1]]; // com vinco no meio
  const QUATRO = () => [[1, -1], [1, 1], [-1, 1], [-1, -1]];
  /** Tronco: o peso segue a altura do vértice, então as placas dobram juntas. */
  const COLUNA = [[1.6, 'Hips'], [1.72, 'Spine'], [1.87, 'Spine1'], [2.01, 'Spine2'], [9, 'Spine2']];
  const coluna = (p) => { let i = 0; while (p.y > COLUNA[i][0]) i++; if (!i) return pesos('Hips'); const [a, n] = COLUNA[i - 1], [b, m] = COLUNA[i], k = n === m ? 0 : (p.y - a) / (b - a); return k ? new Map([[J[n], 1 - k], [J[m], k]]) : new Map([[J[n], 1]]); };
  const peso = (w, p) => (typeof w === 'function' ? w(p) : pesos(w));

  /** Guarda um volume fechado e, se for par, a cópia espelhada. */
  function guarda(peca, tag, novos, par) {
    volumes++;
    for (const t of novos) { t.vol = volumes; t.osso = principal(t[0].w); t.peca = peca + (par ? 'E' : ''); t.tag = tag; tris.push(t); }
    if (par) for (const t of novos) { const e = [...t].reverse().map(espelho); e.peca = (/^(tronco|quadril|cabeca)$/.test(peca) ? peca : peca + 'D'); if (e.peca === peca) t.peca = peca; e.tag = tag; e.vol = -volumes; e.osso = principal(e[0].w); tris.push(e); }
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

  // ---------- cabeça: crânio fundo, rosto plano que desce até o queixo e orelhas em bloco ----------
  const cabeca = (y, l, f, t) => [[[l, -0.42], [l, 0.62], [l * 0.6, 1], [0, 1.02], [-l * 0.6, 1], [-l, 0.62], [-l, -0.42], [-l * 0.55, -1], [0, -1.02], [l * 0.55, -1]].map(([x, z]) => V(x, y, (f + t) / 2 + z * (f - t) / 2)), 'Head'];
  loft('cabeca', 'cabeca', [cabeca(fy(159), 0.098, 0.15, -0.108), cabeca(fy(151), 0.12, 0.17, -0.13), cabeca(fy(116), 0.131, 0.186, -0.14), cabeca(fy(88), 0.131, 0.185, -0.134), cabeca(fy(72), 0.112, 0.143, -0.098), cabeca(fy(63), 0.074, 0.08, -0.056)], unico);
  const rosto = (yf, ym, yt, l, f, t) => [[[l, yt, t], [l, ym, f - 0.05], [l * 0.6, yf, f], [0, yf - 0.004, f + 0.003], [-l * 0.6, yf, f], [-l, ym, f - 0.05], [-l, yt, t]].map(([x, y, z]) => V(x, y, z)), 'Head'];
  loft('cabeca', 'cabeca', [rosto(fy(71), fy(74), fy(76), 0.108, 0.152, 0.03), rosto(fy(86), fy(86), fy(86), 0.128, 0.193, 0.03), rosto(fy(119), fy(119), fy(119), 0.1335, 0.2, 0.03), rosto(fy(159), fy(159), fy(159), 0.124, 0.194, 0.036), rosto(fy(188), fy(184), fy(178), 0.112, 0.185, 0.046), rosto(fy(198), fy(190), fy(183), 0.096, 0.17, 0.056)], unico);
  bloco('cabeca', 'orelha', V(0.112, fy(135), 0.01), V(0.16, fy(135), 0.008), Z, Y, [0.06, 0.066], [0.055, 0.06], 'Head', { perfil: OITO(0.8) });

  // ---------- pescoço, com os dois tendões em V ----------
  const pescoco = (p) => { const k = T.MathUtils.smoothstep(p.y, fy(232), fy(160)); return new Map([[J.Spine2, Math.max(0, 1 - 2 * k)], [J.Neck, 1 - Math.abs(2 * k - 1)], [J.Head, Math.max(0, 2 * k - 1)]].filter(([, x]) => x > 0.001)); };
  vert('tronco', 'pescoco', [[fy(262), 0, -0.05, 0.16, 0.13, pescoco], [fy(228), 0, -0.035, 0.122, 0.112, pescoco], [fy(200), 0, -0.02, 0.1, 0.1, pescoco], [fy(165), 0, -0.02, 0.094, 0.088, pescoco], [fy(146), 0, -0.022, 0.09, 0.08, pescoco]], { perfil: DEZ(0.5), par: false });
  volume('tronco', 'pescoco', [[V(0.086, fy(178), 0.012), 0.026, 0.034, pescoco], [V(0.074, fy(203), 0.05), 0.027, 0.034, pescoco], [V(0.045, fy(230), 0.088), 0.024, 0.03, pescoco], [V(0.026, fy(247), 0.102), 0.018, 0.022, pescoco]], X, Z, { perfil: OITO(0.45) });

  // ---------- tronco: miolo ----------
  const miolo = [[fy(512), 0.165, 0.17, -0.12], [fy(470), 0.184, 0.18, -0.138], [fy(430), 0.188, 0.18, -0.134], [fy(396), 0.2, 0.188, -0.15], [fy(368), 0.25, 0.196, -0.178], [fy(335), 0.284, 0.19, -0.2], [fy(295), 0.29, 0.17, -0.205], [fy(258), 0.262, 0.1, -0.186], [fy(236), 0.2, 0.05, -0.15]];
  vert('tronco', 'tronco', miolo.map(([y, a, f, t]) => [y, 0, (f + t) / 2, a, (f - t) / 2.03, coluna]), { perfil: [[1, -0.5], [1, 0.25], [0.4, 0.97], [0, 1], [-0.4, 0.97], [-1, 0.25], [-1, -0.5], [-0.52, -1], [0, -1.03], [0.52, -1]], par: false });
  /** Profundidade das costas em cada altura (tirada da vista de lado): [y, z na coluna, meia largura]. */
  const DORSO = [[184, -0.108, 0.13], [200, -0.128, 0.17], [220, -0.166, 0.24], [240, -0.192, 0.3], [260, -0.212, 0.33], [300, -0.23, 0.335], [350, -0.218, 0.32], [385, -0.182, 0.29], [415, -0.152, 0.25]];
  const dorso = (x, y, alto = 0) => { let i = 1; while (i < DORSO.length - 1 && y > DORSO[i][0]) i++; const [a, za, la] = DORSO[i - 1], [b, zb, lb] = DORSO[i], k = T.MathUtils.clamp((y - a) / (b - a), 0, 1), z = za + (zb - za) * k, l = la + (lb - la) * k; return [x, fy(y), -0.03 + (z + 0.03) * Math.max(0.12, 1 - (x / l) ** 2.4) ** 0.5 - alto]; };
  const chapa = (linhas, alto, op) => placa('tronco', 'tronco', linhas.map((l) => l.map(([x, y, a = 0]) => dorso(x, y, alto + a))), op);
  // trapézio: do pescoço ao ombro numa peça só, com crista em cima, frente até a clavícula e costas até a escápula
  const trapezio = (l, w) => [l.map((q) => V(q[0], fy(q[1]), q[2])), w];
  loft('tronco', 'tronco', [
    trapezio([[0.1, 176, -0.034], [0.03, 192, -0.13], [0.05, 224, -0.184], [0.04, 240, -0.05], [0.05, 238, 0.08], [0.092, 206, 0.045]], pescoco),
    trapezio([[0.158, 202, -0.05], [0.115, 217, -0.162], [0.12, 254, -0.215], [0.11, 265, -0.05], [0.13, 241, 0.09], [0.146, 218, 0.03]], 'Spine2:.9 Neck:.1'),
    trapezio([[0.226, 221, -0.062], [0.2, 233, -0.165], [0.2, 253, -0.205], [0.2, 275, -0.05], [0.21, 242, 0.06], [0.216, 227, 0.006]], 'Spine2:.8 Shoulder:.2'),
    trapezio([[0.3, 239, -0.068], [0.288, 247, -0.13], [0.284, 258, -0.158], [0.28, 285, -0.06], [0.3, 252, 0.02], [0.3, 243, -0.02]], 'Spine2:.45 Shoulder:.55'),
  ]);
  // clavícula: filete entre o trapézio e o peitoral
  volume('tronco', 'tronco', [[V(0.02, fy(250), 0.092), 0.022, 0.024, 'Spine2'], [V(0.12, fy(244), 0.08), 0.027, 0.028, 'Spine2'], [V(0.25, fy(246), 0.026), 0.026, 0.026, 'Spine2:.7 Shoulder:.3']], Z, Y, { perfil: OITO(0.5) });
  // peitoral
  const peito = (p) => { const k = T.MathUtils.clamp((Math.abs(p.x - CX) - 0.2) / 0.1, 0, 1) * 0.35; return k ? new Map([[J.Spine2, 1 - k], [J.LeftShoulder, k]]) : pesos('Spine2'); };
  placa('tronco', 'tronco', [
    [[0.014, fy(249), 0.118], [0.1, fy(247), 0.128], [0.185, fy(249), 0.106], [0.246, fy(259), 0.05]],
    [[0.007, fy(273), 0.2], [0.1, fy(272), 0.22], [0.192, fy(273), 0.188], [0.272, fy(277), 0.074]],
    [[0.007, fy(313), 0.244], [0.1, fy(314), 0.27], [0.195, fy(314), 0.232], [0.283, fy(311), 0.084]],
    [[0.02, fy(336), 0.2], [0.09, fy(341), 0.216], [0.19, fy(341), 0.184], [0.258, fy(328), 0.068]],
  ], { w: peito, esp: 0.1, bisel: 0.012 });
  // abdômen: arco com abas e três gomos
  placa('tronco', 'tronco', [[[0, fy(330), 0.215], [fx(446), fy(337), 0.222], [fx(476), fy(341), 0.2]], [[0, fy(343), 0.25], [fx(448), fy(344), 0.248], [fx(476), fy(347), 0.21]], [[0, fy(373), 0.248], [fx(446), fy(373), 0.244], [fx(465), fy(374), 0.222]]], { meio: true, esp: 0.06 });
  placa('tronco', 'tronco', [[[fx(467), fy(340), 0.214], [fx(488), fy(351), 0.194], [fx(504), fy(366), 0.152]], [[fx(471), fy(358), 0.23], [fx(484), fy(370), 0.208], [fx(497), fy(382), 0.166]], [[fx(467), fy(375), 0.222], [fx(477), fy(386), 0.206], [fx(488), fy(398), 0.172]]], { esp: 0.075 });
  placa('tronco', 'tronco', [[[fx(496), fy(341), 0.156], [fx(513), fy(345), 0.12], [fx(529), fy(350), 0.05]], [[fx(508), fy(363), 0.152], [fx(519), fy(368), 0.116], [fx(529), fy(372), 0.05]], [[fx(500), fy(386), 0.142], [fx(508), fy(396), 0.108], [fx(516), fy(397), 0.05]]], { esp: 0.06 });
  const gomo = (y0, y1, a0, a1, z0, z1) => placa('tronco', 'tronco', [[[0, fy(y0), z0], [a0 * 0.55, fy(y0), z0 - 0.002], [a0, fy(y0), z0 - 0.02]], [[0, fy(y1), z1], [a1 * 0.55, fy(y1), z1 - 0.002], [a1, fy(y1), z1 - 0.02]]], { meio: true, esp: 0.05, bisel: 0.01 });
  gomo(379, 414, 0.104, 0.09, 0.232, 0.236); gomo(421, 453, 0.09, 0.08, 0.224, 0.228); gomo(460, 492, 0.079, 0.07, 0.216, 0.218);
  // costas: placas centrais até a cintura, losango da nuca, escápulas em pentágono, dorsais em ponta e lombar lisa
  const sulco = -0.014;
  chapa([[[0, 247, sulco], [0.05, 233, -0.006], [0.116, 257]], [[0, 285, sulco], [0.06, 285, 0.004], [0.126, 286]], [[0, 317, sulco], [0.058, 317, 0.004], [0.122, 318]], [[0, 350, sulco], [0.034, 350], [0.07, 350]], [[0, 386, sulco], [0.011, 386, -0.004], [0.026, 385, -0.004]]], 0.012, { meio: true, esp: 0.05, bisel: 0.008 });
  placa('tronco', 'pescoco', [[[0, fy(177), -0.112], [0.006, fy(177), -0.112]], [[0, fy(217), -0.184], [0.056, fy(220), -0.182]], [[0, fy(248), -0.214], [0.006, fy(248), -0.214]]], { meio: true, w: pescoco, esp: 0.05, bisel: 0.007 });
  chapa([[[0.13, 262], [0.2, 258], [0.268, 252]], [[0.139, 286], [0.212, 286, 0.006], [0.302, 280]], [[0.135, 312], [0.212, 312, 0.006], [0.306, 299]], [[0.165, 325], [0.2, 331], [0.262, 315]]], 0.024, { esp: 0.06, bisel: 0.01 });
  chapa([[[0.122, 328], [0.19, 341], [0.258, 324], [0.316, 306]], [[0.088, 352], [0.17, 360, 0.006], [0.25, 352, 0.004], [0.316, 340]], [[0.042, 386], [0.13, 390, 0.004], [0.212, 384, 0.004], [0.284, 372]], [[0.09, 399], [0.158, 416], [0.196, 404], [0.232, 394]]], 0.01, { esp: 0.05, bisel: 0.009 });

  // ---------- quadril ----------
  vert('quadril', 'quadril', [[fy(590), 0, 0.02, 0.05, 0.07, 'Hips'], [fy(565), 0, 0.02, 0.12, 0.115, 'Hips'], [fy(530), 0, 0.02, 0.18, 0.15, 'Hips'], [fy(495), 0, 0.022, 0.196, 0.165, 'Hips'], [fy(462), 0, 0.022, 0.19, 0.165, 'Hips']], { perfil: DEZ(0.52), par: false });
  // faixa: dá a volta por trás e desce na frente até a placa
  const faixa = [[0, -0.186, 455, 498], [0.115, -0.18, 455, 498], [0.2, -0.108, 455, 498], [0.236, 0.01, 455, 499], [0.224, 0.108, 455, 503], [0.156, 0.192, 456, 512], [0.082, 0.226, 487, 526]];
  placa('quadril', 'faixa', [faixa.map(([x, z, a]) => [x, fy(a), z]), faixa.map(([x, z, a, b]) => [x * 1.012, fy((a + b) / 2), z * 1.012]), faixa.map(([x, z, , b]) => [x, fy(b), z])], { meio: true, w: 'Hips', esp: 0.045, bisel: 0.01 });
  placa('quadril', 'faixa', [[[0, fy(487), 0.248], [0.042, fy(487), 0.247], [0.083, fy(487), 0.232]], [[0, fy(528), 0.252], [0.043, fy(528), 0.25], [0.086, fy(527), 0.23]], [[0, fy(562), 0.226], [0.03, fy(562), 0.224], [0.056, fy(561), 0.206]], [[0, fy(585), 0.176], [0.02, fy(585), 0.174], [0.036, fy(583), 0.162]]], { meio: true, w: 'Hips', esp: 0.09, bisel: 0.011 });
  const gluteo = (p) => { const k = 0.45 * T.MathUtils.clamp((fy(520) - p.y) / 0.16, 0, 1) * T.MathUtils.clamp(Math.abs(p.x - CX) / 0.08, 0, 1); return k ? new Map([[J.Hips, 1 - k], [J[p.x < CX ? 'RightUpLeg' : 'LeftUpLeg'], k]]) : pesos('Hips'); };
  placa('quadril', 'quadril', [
    [[0, fy(484), -0.126], [0.07, fy(484), -0.132], [0.15, fy(484), -0.092]],
    [[0, fy(526), -0.164], [0.082, fy(526), -0.198], [0.186, fy(524), -0.148]],
    [[0, fy(556), -0.156], [0.084, fy(560), -0.194], [0.188, fy(556), -0.14]],
    [[0, fy(576), -0.112], [0.074, fy(587), -0.128], [0.125, fy(578), -0.104]]], { meio: true, w: gluteo, esp: 0.09, bisel: 0.012 });

  // ---------- pernas (medidas a partir das juntas) ----------
  const Q = onde('UpLeg'), Jo = onde('Leg'), To = onde('Foot'); for (const p of [Q, Jo, To]) p.x -= CX;
  const osso = (a, b) => { const d = b.clone().sub(a), n = d.length(); d.normalize(); return (t, x, z) => a.clone().addScaledVector(d, t * n).add(V(x, 0, z)); };
  const cx = osso(Q, Jo), ca = osso(Jo, To);
  volume('coxa', 'coxa', [[cx(-0.01, -0.01, 0.016), 0.07, 0.09, 'Hips:.5 UpLeg:.5'], [cx(0.06, -0.008, 0.024), 0.098, 0.116, 'UpLeg:.6 Hips:.4'], [cx(0.16, -0.01, 0.03), 0.116, 0.132, 'UpLeg:.85 Hips:.15'], [cx(0.24, -0.012, 0.032), 0.108, 0.126, 'UpLeg']], X, Z, { perfil: DEZ(0.44) });
  volume('coxa', 'coxa', [[cx(0.12, -0.01, 0.032), 0.104, 0.12, 'UpLeg:.8 Hips:.2'], [cx(0.15, -0.012, 0.032), 0.126, 0.142, 'UpLeg:.85 Hips:.15'], [cx(0.32, -0.018, 0.034), 0.143, 0.158, 'UpLeg'], [cx(0.48, -0.022, 0.036), 0.149, 0.164, 'UpLeg'], [cx(0.65, -0.014, 0.034), 0.136, 0.152, 'UpLeg'], [cx(0.84, -0.004, 0.014), 0.104, 0.114, 'UpLeg'], [cx(0.95, 0, 0), 0.08, 0.082, 'UpLeg:.7 Leg:.3']], X, Z, { perfil: DEZ(0.44), D: Y, corte: (x, y, i) => (i === 5 ? -Math.abs(x) * 0.03 + 0.02 : i < 2 ? (x < 0 ? x * 0.06 : x * 0.02) : 0) });
  const kn = (y, x, z) => V(Jo.x + x, y, Jo.z + z), joe = 'UpLeg:.5 Leg:.5';
  volume('canela', 'joelho', [[kn(fy(704), 0, 0.086), 0.05, 0.042, 'UpLeg:.6 Leg:.4'], [kn(fy(722), 0, 0.094), 0.073, 0.062, joe], [kn(fy(750), 0, 0.1), 0.074, 0.066, joe], [kn(fy(798), 0, 0.066), 0.046, 0.042, 'UpLeg:.3 Leg:.7']], X, Z, { perfil: OITO(0.55) });
  volume('canela', 'joelho', [[kn(fy(752), -0.09, -0.008), 0.054, 0.038, joe], [kn(fy(752), -0.08, -0.008), 0.066, 0.05, joe], [kn(fy(752), 0.08, -0.008), 0.066, 0.05, joe], [kn(fy(752), 0.09, -0.008), 0.054, 0.038, joe]], Z, Y, { perfil: OITO(0.62) });
  volume('canela', 'joelho', [[kn(fy(690), 0, -0.076), 0.05, 0.034, 'UpLeg'], [kn(fy(704), 0, -0.078), 0.06, 0.038, 'UpLeg:.8 Leg:.2'], [kn(fy(738), 0, -0.078), 0.056, 0.038, joe], [kn(fy(772), 0, -0.09), 0.04, 0.036, 'Leg:.8 UpLeg:.2']], X, Z, { perfil: OITO(0.6) });
  volume('canela', 'canela', [[ca(0, 0, -0.01), 0.07, 0.07, joe], [ca(0.3, 0, -0.02), 0.09, 0.09, 'Leg'], [ca(0.52, 0, -0.024), 0.088, 0.09, 'Leg'], [ca(0.67, 0, -0.018), 0.08, 0.083, 'Leg'], [ca(0.86, 0, -0.006), 0.075, 0.079, 'Leg'], [ca(1.02, 0, 0), 0.068, 0.072, 'Leg:.6 Foot:.4']], X, Z, { perfil: DEZ(0.46) });
  volume('canela', 'canela', [[ca(0.005, 0, -0.006), 0.078, 0.07, 'Leg:.7 UpLeg:.3'], [ca(0.13, 0, -0.034), 0.12, 0.112, 'Leg'], [ca(0.26, 0, -0.044), 0.145, 0.138, 'Leg'], [ca(0.35, -0.002, -0.046), 0.143, 0.138, 'Leg'], [ca(0.5, -0.002, -0.034), 0.101, 0.108, 'Leg']], X, Z, { perfil: DEZ(0.46), D: Y, corte: (x, y, i) => (i === 4 && y < -0.9 && Math.abs(x) < 0.1 ? 0.028 : i === 3 && x < 0 ? -0.018 : i === 2 && x < 0 ? -0.012 : 0) }); // panturrilha termina em degrau, com o V atrás
  // botas: tornozeleira inclinada, calcanhar, peito do pé, biqueira e sola grossa em duas partes
  const pe = (z, x, y, a, b, w) => [V(To.x + x, y, To.z + z), a, b, w], B = OITO(0.62), SO = OITO(0.78), fr = (tag, l, p) => volume('pe', tag, l, X, Y, { perfil: p });
  volume('pe', 'pe', [[V(To.x, 0.196, To.z + 0.004), 0.09, 0.096, 'Leg:.6 Foot:.4'], [V(To.x, 0.212, To.z + 0.004), 0.11, 0.12, 'Leg:.7 Foot:.3'], [V(To.x - 0.002, 0.302, To.z + 0.002), 0.095, 0.1, 'Leg:.9 Foot:.1'], [V(To.x - 0.002, 0.317, To.z + 0.002), 0.08, 0.084, 'Leg']], X, Z, { perfil: OITO(0.55), D: Y, corte: (x, y, i) => (i < 2 ? y * 0.02 : y * 0.016) });
  fr('pe', [pe(-0.122, 0, 0.118, 0.08, 0.075, 'Foot'), pe(-0.104, 0, 0.122, 0.096, 0.096, 'Foot'), pe(0.0, 0.002, 0.13, 0.1, 0.105, 'Foot'), pe(0.09, 0.004, 0.126, 0.102, 0.098, 'Foot'), pe(0.2, 0.008, 0.095, 0.1, 0.062, 'Foot:.6 ToeBase:.4')], B);
  fr('pe', [pe(0.06, 0.004, 0.142, 0.092, 0.084, 'Foot'), pe(0.075, 0.004, 0.142, 0.11, 0.099, 'Foot'), pe(0.17, 0.007, 0.116, 0.114, 0.08, 'Foot'), pe(0.184, 0.008, 0.108, 0.1, 0.068, 'Foot')], B);
  fr('pe', [pe(0.14, 0.007, 0.11, 0.092, 0.064, 'Foot'), pe(0.165, 0.008, 0.112, 0.11, 0.076, 'Foot'), pe(0.235, 0.012, 0.103, 0.115, 0.066, 'Foot:.4 ToeBase:.6'), pe(0.32, 0.014, 0.088, 0.1, 0.05, 'ToeBase'), pe(0.35, 0.014, 0.074, 0.076, 0.034, 'ToeBase')], B);
  fr('pe', [pe(0.09, 0.006, 0.048, 0.108, 0.036, 'Foot'), pe(0.105, 0.007, 0.048, 0.127, 0.048, 'Foot'), pe(0.225, 0.012, 0.048, 0.136, 0.048, 'Foot:.4 ToeBase:.6'), pe(0.335, 0.015, 0.048, 0.118, 0.048, 'ToeBase'), pe(0.382, 0.015, 0.046, 0.08, 0.038, 'ToeBase')], SO);
  fr('pe', [pe(-0.152, 0, 0.046, 0.08, 0.038, 'Foot'), pe(-0.128, 0, 0.048, 0.108, 0.048, 'Foot'), pe(0.065, 0.004, 0.048, 0.114, 0.048, 'Foot'), pe(0.085, 0.005, 0.046, 0.096, 0.036, 'Foot')], SO);

  // ---------- braços (medidas a partir das juntas, na pose T) ----------
  const O = onde('Arm'), C = onde('ForeArm'), H = onde('Hand'); for (const p of [O, C, H]) p.x -= CX;
  const br = osso(O, C), an = osso(C, H), up = C.x - O.x, ant = H.x - C.x, braco = (peca, tag, f, comp, l, op) => volume(peca, tag, l.map(([x, y, z, a, b, w]) => [f(x / comp, 0, z).add(V(0, y, 0)), a, b, w]), Z, Y, op);
  braco('braco', 'ombro', br, up, [[-0.15, -0.034, 0, 0.074, 0.062, 'Shoulder:.5 Arm:.5'], [-0.108, -0.016, 0, 0.126, 0.112, 'Arm:.6 Shoulder:.4'], [-0.025, -0.002, 0, 0.154, 0.138, 'Arm:.8 Shoulder:.2'], [0.05, -0.004, -0.002, 0.154, 0.136, 'Arm'], [0.108, -0.012, -0.004, 0.132, 0.118, 'Arm'], [0.136, -0.018, -0.004, 0.096, 0.084, 'Arm']], { perfil: OITO(0.46), D: X, corte: (x, y, i) => (i > 2 ? y * 0.026 : 0) });
  braco('braco', 'braco', br, up, [[0.05, -0.016, 0, 0.08, 0.07, 'Arm'], [0.13, -0.012, -0.004, 0.118, 0.092, 'Arm'], [0.21, -0.012, -0.004, 0.128, 0.1, 'Arm'], [0.285, -0.018, 0, 0.114, 0.094, 'Arm'], [0.345, -0.024, 0.008, 0.086, 0.072, 'Arm:.8 ForeArm:.2'], [0.385, -0.02, 0.006, 0.058, 0.052, 'Arm:.5 ForeArm:.5']], { perfil: OITO(0.46) });
  volume('braco', 'braco', [[br(0.83, 0.016, -0.09), 0.032, 0.022, 'Arm:.8 ForeArm:.2'], [br(0.88, 0.018, -0.098), 0.043, 0.032, 'Arm:.6 ForeArm:.4'], [an(0.045, 0.022, -0.106), 0.043, 0.032, 'Arm:.4 ForeArm:.6'], [an(0.09, 0.024, -0.102), 0.03, 0.022, 'Arm:.2 ForeArm:.8']].map(([p, ...l]) => [p.add(V(0, 0.018, 0)), ...l]), Y, Z, { perfil: OITO(0.72) }); // cotovelo
  braco('antebraco', 'antebraco', an, ant, [[-0.075, 0.0, 0, 0.05, 0.05, 'Arm:.4 ForeArm:.6'], [-0.02, 0.022, 0, 0.088, 0.094, 'ForeArm'], [0.04, 0.034, 0, 0.106, 0.122, 'ForeArm'], [0.14, 0.03, 0, 0.112, 0.12, 'ForeArm'], [0.225, 0.016, 0, 0.09, 0.09, 'ForeArm'], [0.3, 0.004, 0, 0.071, 0.054, 'ForeArm'], [ant - 0.02, 0, 0, 0.064, 0.05, 'ForeArm:.7 Hand:.3'], [ant + 0.02, 0, 0, 0.056, 0.046, 'ForeArm:.4 Hand:.6']], { perfil: OITO(0.46) });
  const pu = (t) => an(t / ant, 0, 0); bloco('antebraco', 'punho', pu(ant - 0.104), pu(ant - 0.014), Z, Y, [0.084, 0.076], [0.09, 0.081], 'ForeArm:.3 Hand:.7', { perfil: OITO(0.6) });
  // mão: palma e cinco dedos, com um anel em cada junta. Nos quatro dedos o osso passa pela face de cima, então o punho fecha com quinas vivas
  const m = (x, y, z) => V(H.x + x, H.y + y, H.z + z), Do = MAO.dorso, no = MAO.no;
  volume('mao', 'mao', [[m(-0.045, 0.002, 0), 0.066, 0.052, 'Hand:.6 ForeArm:.4'], [m(0, 0.004, 0), 0.074, 0.053, 'Hand'], [m(0.09, 0.008, 0), 0.085, 0.054, 'Hand'], [m(no + 0.004, Do - 0.045, 0), 0.097, 0.046, 'Hand']], Z, Y, { perfil: [[1, -0.9], [1, 0.45], [0.8, 1], [-0.8, 1], [-1, 0.45], [-1, -0.9], [-0.9, -1], [0.9, -1]], D: X, corte: (x, y, i) => (i === 3 ? (y - 1) * 0.013 : 0) });
  // base do polegar: fecha o espaço entre a palma e o polegar, e deixa só o vão do indicador
  volume('mao', 'mao', [[m(0.04, -0.04, -0.01), 0.04, 0.02, 'Hand'], [m(0.042, -0.05, 0.04), 0.046, 0.034, 'Hand'], [m(0.044, -0.056, 0.078), 0.042, 0.03, 'Hand']], X, Y, { perfil: [[-1, 0.8], [0.95, 0.8], [0.8, -0.25], [0.25, -1], [-0.45, -0.8]] });
  for (const [n] of MAO.dedos) {
    const t = [0.066, 0.066, 0.06, 0.052], j = (i) => { const p = onde(`Hand${n}${i + 1}`); return V(p.x - CX, p.y - t[i] / 2, p.z); };
    const aneis = t.map((e, i) => [j(i), 0.0214 - (i === 3 ? 0.002 : 0), e / 2, i ? (i < 3 ? `Hand${n}${i}:.5 Hand${n}${i + 1}:.5` : `Hand${n}3`) : `Hand:.5 Hand${n}1:.5`]);
    aneis.unshift([aneis[0][0].clone().add(V(-0.04, -0.006, 0)), 0.016, 0.022, 'Hand']); // raiz dentro da palma: sem fresta quando o dedo dobra
    volume('mao', 'dedo', aneis, Z, Y, { perfil: QUATRO() });
  }
  const D = V(...MAO.aberto).normalize(), M = quadro(D), U = V().setFromMatrixColumn(M, 2), W = V().setFromMatrixColumn(M, 1);
  volume('mao', 'dedo', [[0.036, 0.042], [0.037, 0.041], [0.035, 0.038], [0.029, 0.03]].map(([a, b], i) => { const p = onde(`HandThumb${i + 1}`); p.x -= CX; return [p, a, b, ['Hand:.5 HandThumb1:.5', 'HandThumb1:.5 HandThumb2:.5', 'HandThumb2:.5 HandThumb3:.5', 'HandThumb3'][i]]; }), U, W, { perfil: OITO(0.74) });
  esconder(tris);
  // a sombra da mão é calculada com o punho fechado, que é como ela aparece quase sempre
  const giro = new Map();
  for (const [n, qs] of Object.entries(MAO.giros)) {
    const q = [1, 2, 3, 4].map((i) => onde(`Hand${n}${i}`)); let c = q[0].clone();
    qs.forEach((a, i) => { giro.set(J[`LeftHand${n}${i + 1}`], [q[i], a, c]); c = q[i + 1].clone().sub(q[i]).applyQuaternion(a).add(c); });
  }
  for (const t of tris) if (t.peca === 'maoE') t.forEach((v, i) => { const f = V(); for (const [j, x] of v.w) { const g = giro.get(j); f.addScaledVector(g ? v.p.clone().sub(g[0]).applyQuaternion(g[1]).add(g[2]) : v.p, x); } t[i] = { ...v, f }; });
  sombrear(tris);

  // ---------- fendas de energia: filetes que brilham na coluna, cotovelos, antebraços e joelhos ----------
  const n0 = tris.length;
  /** Filete de seção em losango ao longo de um caminho de pontos [ponto, meia largura]. `N` aponta para fora do corpo. */
  const filete = (pts, w, N, { par = true, alt = 0.009, fecha = false } = {}) => loft('tronco', 'fenda', pts.map(([p, l], i) => {
    const a = pts[fecha ? (i + pts.length - 2) % (pts.length - 1) : Math.max(0, i - 1)][0], b = pts[fecha ? (i + 1) % (pts.length - 1) : Math.min(pts.length - 1, i + 1)][0], u = b.clone().sub(a).cross(N).normalize();
    return [[p.clone().addScaledVector(u, l), p.clone().addScaledVector(N, alt), p.clone().addScaledVector(u, -l), p.clone().addScaledVector(N, -alt)], w];
  }), { par });
  const tras = V(0, 0, -1), nas = (x, y, alto) => V(...dorso(x, y, alto));
  filete([[nas(0, 256, 0.004), 0.001], [nas(0, 280, 0.004), 0.0045], [nas(0, 330, 0.004), 0.005], [nas(0, 372, 0.004), 0.005], [nas(0, 384, 0.006), 0.009], [V(0, fy(393), -0.176), 0.017], [V(0, fy(402), -0.166), 0.009], [V(0, fy(420), -0.148), 0.005], [V(0, fy(452), -0.146), 0.001]], coluna, tras, { par: false });
  filete([[V(0.006, fy(394), -0.17), 0.005], [V(0.05, fy(404), -0.163), 0.004], [V(0.1, fy(418), -0.151), 0.001]], coluna, tras);
  const cot = (t, y) => br(0.9 + t, 0, -0.098).add(V(0, 0.018 + y, 0)), hexa = [[-0.2, 0], [-0.1, 0.056], [0.2, 0.056], [0.33, 0], [0.2, -0.056], [-0.1, -0.056], [-0.2, 0]];
  filete(hexa.map(([t, y]) => [cot(t, y), 0.0045]), 'Arm:.5 ForeArm:.5', tras, { fecha: true, alt: 0.016 });
  filete([[an(0.5, 0, -0.092).add(V(0, 0.03, 0)), 0.002], [an(0.6, 0, -0.082).add(V(0, 0.028, 0)), 0.007], [an(0.72, 0, -0.072).add(V(0, 0.024, 0)), 0.002]], 'ForeArm', tras, { alt: 0.012 });
  for (const l of [1, -1]) filete([[kn(fy(694), l * 0.062, -0.094), 0.003], [kn(fy(735), l * 0.064, -0.094), 0.005], [kn(fy(770), l * 0.046, -0.112), 0.003]], joe, tras, { alt: 0.012 });
  filete([[kn(fy(716), 0.079, 0.082), 0.003], [kn(fy(742), 0.08, 0.052), 0.007], [kn(fy(774), 0.07, 0.036), 0.003]], joe, V(1, 0, 0), { alt: 0.01 }); // lado de fora do joelho
  filete([[V(0, fy(262), 0.13), 0.002], [V(0, fy(290), 0.176), 0.006], [V(0, fy(318), 0.192), 0.002]], 'Spine2', V(0, 0, 1), { par: false, alt: 0.02 }); // entre os peitorais
  tris.fendas = tris.splice(n0);
  return tris;
}

/** Tira as faces totalmente dentro de outro bloco do mesmo osso: nunca aparecem. */
function esconder(tris) {
  const g = new Map(); for (const t of tris) { if (!g.has(t.vol)) g.set(t.vol, { t: [], b: new T.Box3() }); const q = g.get(t.vol); q.t.push(t); t.forEach((v) => q.b.expandByPoint(v.p)); }
  const raio = new T.Ray(), hit = V(), D = V(0.577, 0.601, 0.553).normalize();
  const dentro = (p, q) => { if (!q.b.containsPoint(p)) return false; raio.set(p, D); let n = 0; for (const t of q.t) if (raio.intersectTriangle(t[0].p, t[1].p, t[2].p, false, hit)) n++; return n % 2 === 1; };
  const some = tris.filter((t) => { const ps = [...t.map((v) => v.p), t[0].p.clone().add(t[1].p).add(t[2].p).divideScalar(3)]; for (const [k, q] of g) if (k !== t.vol && q.t[0].osso === t.osso && t.every((v) => (v.w.get(t.osso) || 0) > 0.6) && ps.every((p) => dentro(p, q))) return true; return false; });
  const fora = new Set(some); tris.splice(0, tris.length, ...tris.filter((t) => !fora.has(t)));
}

/** Sombra de contato: escurece os vértices perto (ou dentro) de outros blocos. Vai para a cor de vértice do GLB. */
function sombrear(tris) {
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
