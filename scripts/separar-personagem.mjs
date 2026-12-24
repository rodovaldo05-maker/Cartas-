// Refaz o personagem em peças: corta o corpo por articulação e cria roupas/armaduras em slots,
// tudo preso ao MESMO esqueleto Mixamo e com a mesma animação do arquivo original.
// Uso: npm run personagem:partes  →  personagem-partes.glb e personagem-low.glb (com --low: corpo facetado, poucas faces)
//      --blocos: corpo musculoso em blocos  →  personagem-blocos.glb
import { NodeIO } from '@gltf-transform/core';
import * as T from 'three';
import { MeshoptSimplifier } from 'meshoptimizer';
import { ajustarOssos, altura, corpoBlocos, texturaArestas } from './corpo-blocos.mjs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../assets/personagem');
const BLOCOS = process.argv.includes('--blocos'); // corpo musculoso em blocos (corpo-blocos.mjs)
const LOW = BLOCOS || process.argv.includes('--low');
const DX = BLOCOS ? 0.05 : 0; // ombros mais largos no corpo em blocos
const io = new NodeIO();
const doc = await io.read(path.join(dir, 'personagem-base.glb'));
const root = doc.getRoot();
const scene = root.listScenes()[0];
const skin = root.listSkins()[0];
if (BLOCOS) ajustarOssos(root);
const H = BLOCOS ? altura : (y) => y; // altura equivalente neste corpo

/** Ossos extras, para peças que balançam: capa e rabo de cavalo. */
const EXTRAS = [['Capa1', 'mixamorig:Spine2', [0.01, 2.12, -0.19]], ['Capa2', 'Capa1', [0.01, 1.62, -0.277]], ['Capa3', 'Capa2', [0.01, 1.1, -0.365]], ['Rabo1', 'mixamorig:Head', [0.01, 2.47, -0.2]], ['Rabo2', 'Rabo1', [0.01, 2.29, -0.255]]];
const originais = skin.listJoints().length;
for (const [n, p, pos] of EXTRAS) {
  const pai = root.listNodes().find((q) => q.getName() === p), l = new T.Matrix4().fromArray(pai.getWorldMatrix()).invert().multiply(new T.Matrix4().makeTranslation(pos[0], H(pos[1]), pos[2]));
  const t = new T.Vector3(), q = new T.Quaternion(); l.decompose(t, q, new T.Vector3());
  const no = doc.createNode(n).setTranslation(t.toArray()).setRotation(q.toArray()); pai.addChild(no); skin.addJoint(no);
}
const joints = skin.listJoints();
const J = Object.fromEntries(joints.map((j, i) => [j.getName().replace('mixamorig:', ''), i]));
const V = (x, y, z) => new T.Vector3(x, y, z);
const CX = 0.01; // o modelo original está deslocado 1 cm do eixo

// ---------- 1. traz a malha para metros, de pé em T, olhando para +Z ----------
const ibm = skin.getInverseBindMatrices();
const mat = (a) => new T.Matrix4().fromArray(a);
const M = mat(joints[0].getWorldMatrix()).multiply(mat(ibm.getElement(0, [])));
const Mi = M.clone().invert();
const novo = new Float32Array(joints.length * 16);
joints.forEach((j, i) => (i < originais && !BLOCOS ? mat(ibm.getElement(i, [])).multiply(Mi) : mat(j.getWorldMatrix()).invert()).toArray(novo, i * 16));
ibm.setArray(novo);

const malha = root.listMeshes()[0];
const prim = malha.listPrimitives()[0];
const at = (n) => prim.getAttribute(n);
const NM = new T.Matrix3().getNormalMatrix(M);
const chave = (p) => `${Math.round(p.x * 2e4)},${Math.round(p.y * 2e4)},${Math.round(p.z * 2e4)}`;
const verts = [], suave = new Map();
for (let i = 0; i < at('POSITION').getCount(); i++) {
  const p = V(...at('POSITION').getElement(i, [])).applyMatrix4(M);
  const n = V(...at('NORMAL').getElement(i, [])).applyMatrix3(NM).normalize();
  const w = new Map();
  at('JOINTS_0').getElement(i, []).forEach((j, k) => { const x = at('WEIGHTS_0').getElement(i, [])[k]; if (x > 0) w.set(j, (w.get(j) || 0) + x); });
  verts.push({ p, n, w });
  const k = chave(p);
  suave.set(k, (suave.get(k) || V(0, 0, 0)).add(n));
}
for (const v of verts) v.s = suave.get(chave(v.p)).clone().normalize(); // normal suavizada, usada para inflar as roupas
const idx = prim.getIndices().getArray();
const corpo = [];
for (let i = 0; i < idx.length; i += 3) corpo.push([verts[idx[i]], verts[idx[i + 1]], verts[idx[i + 2]]]);

const esfera = (r, w, h, ...o) => new T.SphereGeometry(r, LOW ? Math.max(5, Math.round(w * 0.45)) : w, LOW ? Math.max(3, Math.round(h * 0.5)) : h, ...o);
const rosca = (R, r, a, b, ...o) => new T.TorusGeometry(R, r, LOW ? 3 : a, LOW ? Math.max(6, Math.round(b * 0.45)) : b, ...o);

const face = ([a, b, c]) => b.p.clone().sub(a.p).cross(c.p.clone().sub(a.p));
const PULSO = 1.12, FACES = 210; // faces da metade do corpo, sem a mão

// ---------- 2. corte por planos (interpola posição, normal e pesos) ----------
const mix = (a, b, t) => {
  const w = new Map();
  for (const [j, x] of a.w) w.set(j, x * (1 - t));
  for (const [j, x] of b.w) w.set(j, (w.get(j) || 0) + x * t);
  return { p: a.p.clone().lerp(b.p, t), n: a.n.clone().lerp(b.n, t).normalize(), s: a.s.clone().lerp(b.s, t), w }; // s fica sem normalizar: assim camadas de roupa nunca se cruzam
};
function corta(tris, d) { // mantém onde d(p) >= 0
  const out = [];
  for (const t of tris) {
    const k = t.map((v) => d(v.p));
    if (k.every((x) => x >= -1e-6)) { out.push(t); continue; }
    if (k.every((x) => x <= 1e-6)) continue;
    const poly = [];
    for (let i = 0; i < 3; i++) {
      const j = (i + 1) % 3;
      if (k[i] >= 0) poly.push(t[i]);
      if ((k[i] > 0 && k[j] < 0) || (k[i] < 0 && k[j] > 0)) {
        // sempre interpola no mesmo sentido, para os dois lados do corte coincidirem
        poly.push(k[i] < k[j] ? mix(t[i], t[j], k[i] / (k[i] - k[j])) : mix(t[j], t[i], k[j] / (k[j] - k[i])));
      }
    }
    for (let i = 2; i < poly.length; i++) out.push(Object.assign([poly[0], poly[i - 1], poly[i]], { tag: t.tag }));
  }
  return out;
}
/** Caixa: {x:[a,b], y:[a,b], z:[a,b], lado:±1}. Com `lado`, x é a distância ao eixo daquele lado. */
function regiao({ x, y, z, lado, tags }, tris = corpo) {
  if (BLOCOS && tags) { tris = tris.filter((t) => tags.includes(t.tag)); if (!lado) x = null; }
  const eixo = (f, [a, b]) => {
    if (a > -9) tris = corta(tris, (p) => f(p) - a);
    if (b < 9) tris = corta(tris, (p) => b - f(p));
  };
  if (x) eixo(lado ? (p) => (p.x - CX) * lado : (p) => p.x - CX, x);
  if (y) eixo((p) => p.y, y.map(H));
  if (z) eixo((p) => p.z, z);
  return tris;
}
const junta = (...r) => r.flatMap((q) => regiao(q));


// ---------- versão low poly: simplifica metade do corpo, espelha e refaz as mãos em blocos ----------
if (LOW && !BLOCOS) {
  await MeshoptSimplifier.ready;
  const meio = corta(corta(corpo, (p) => p.x - CX), (p) => PULSO - (p.y > 1.7 ? p.x - CX : 0));
  const mapa = new Map(), vs = [], I = [];
  for (const t of meio) for (const v of t) { const k = chave(v.p); if (!mapa.has(k)) { mapa.set(k, vs.length); vs.push(v); } I.push(mapa.get(k)); }
  const P = new Float32Array(vs.flatMap((v) => v.p.toArray()));
  const [R] = MeshoptSimplifier.simplify(new Uint32Array(I), P, 3, FACES * 3, 1);
  const troca = joints.map((j) => { const n = j.getName(); return joints.findIndex((q) => q.getName() === (/Left/.test(n) ? n.replace('Left', 'Right') : n.replace('Right', 'Left'))); });
  const espelho = (v) => ({ ...v, p: V(2 * CX - v.p.x, v.p.y, v.p.z), w: new Map([...v.w].map(([j, x]) => [troca[j], x])) });
  // na linha do meio os pesos precisam ser iguais dos dois lados
  const simetrico = (v) => { if (Math.abs(v.p.x - CX) > 1e-4) return v; const w = new Map(); for (const [j, x] of v.w) for (const q of [j, troca[j]]) w.set(q, (w.get(q) || 0) + x / 2); return { ...v, p: V(CX, v.p.y, v.p.z), w }; };
  const E = vs.map(simetrico), D = E.map(espelho);
  corpo.length = 0;
  for (let i = 0; i < R.length; i += 3) { const [a, b, c] = [R[i], R[i + 1], R[i + 2]]; corpo.push([E[a], E[b], E[c]], [D[c], D[b], D[a]]); }
  // mão: palma costurada no antebraço + 5 dedos, cada um com os seus 3 ossos
  const onde = (n) => V(...root.listNodes().find((q) => q.getName() === 'mixamorig:Left' + n).getWorldTranslation());
  const pesos = (o) => new Map(Object.entries(o).map(([k, x]) => [J['Left' + k], x]));
  const mao = [];
  const costura = (A, B, centro) => { // liga dois anéis com números diferentes de pontos, por ângulo
    const ang = (v) => Math.atan2(v.p.y - centro.y, v.p.z - centro.z), a = [...A].sort((x, y) => ang(x) - ang(y)), b = [...B].sort((x, y) => ang(x) - ang(y));
    const poe = (x, y, z) => { const t = [x, y, z], n = face(t), m = x.p.clone().add(y.p).add(z.p).divideScalar(3).sub(centro).setX(0); mao.push(n.dot(m) < 0 ? [z, y, x] : t); };
    let i = 0, k = 0;
    while (i < a.length || k < b.length) {
      const pa = i < a.length ? ang(a[(i + 1) % a.length]) + (i + 1 >= a.length ? 7 : 0) : Infinity, pb = k < b.length ? ang(b[(k + 1) % b.length]) + (k + 1 >= b.length ? 7 : 0) : Infinity;
      if (pa <= pb) { poe(a[i % a.length], a[(i + 1) % a.length], b[k % b.length]); i++; } else { poe(a[i % a.length], b[(k + 1) % b.length], b[k % b.length]); k++; }
    }
  };
  const usados = new Set(R), borda = [...new Set([...usados].map((q) => E[q]).filter((v) => v.p.y > 1.7 && Math.abs(v.p.x - CX - PULSO) < 2e-3))];
  borda.forEach((v) => v.p.setX(CX + PULSO));
  const anel = (x, y, h, z, l, w) => [[-1, 0], [-0.6, 1], [0.6, 1], [1, 0], [0.6, -1], [-0.6, -1]].map(([a, b]) => ({ p: V(CX + x, y + b * h, z + a * l), w: pesos(w) }));
  const an = [anel(1.18, 2.012, 0.03, 0.002, 0.066, { Hand: 1 }), anel(1.335, 2.008, 0.026, 0.004, 0.092, { Hand: 1 })];
  costura(borda, an[0], V(CX + 1.12, 2.015, 0)); costura(an[0], an[1], V(CX + 1.2, 2.01, 0.003));
  for (let i = 1; i < 5; i++) { const t = [an[1][0], an[1][i], an[1][i + 1]]; mao.push(face(t).x < 0 ? t.reverse() : t); }
  const dedo = (nome, r) => { // tubo de 4 lados com um anel em cada junta
    const q = [1, 2, 3, 4].map((i) => onde(`Hand${nome}${i}`)); q[0].lerp(q[1], nome === 'Thumb' ? -0.35 : -0.2);
    const pe = [{ Hand: 0.5, [`Hand${nome}1`]: 0.5 }, { [`Hand${nome}1`]: 0.5, [`Hand${nome}2`]: 0.5 }, { [`Hand${nome}2`]: 0.5, [`Hand${nome}3`]: 0.5 }, { [`Hand${nome}3`]: 1 }];
    const g = q.map((c, i) => {
      const d = q[Math.min(i + 1, 3)].clone().sub(q[Math.max(i - 1, 0)]).normalize(), lado = d.clone().cross(V(0, 1, 0)).normalize(), cima = lado.clone().cross(d), k = r * [1, 1, 0.9, 0.62][i];
      return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => ({ p: c.clone().addScaledVector(lado, a * k).addScaledVector(cima, b * k), w: pesos(pe[i]) }));
    });
    const fecha = (a, b, c, d, fora) => { for (const t of [[a, b, c], [a, c, d]]) { const m = t[0].p.clone().add(t[1].p).add(t[2].p).divideScalar(3).sub(fora); mao.push(face(t).dot(m) < 0 ? t.reverse() : t); } };
    for (let i = 1; i < 4; i++) for (let k = 0; k < 4; k++) fecha(g[i - 1][k], g[i - 1][(k + 1) % 4], g[i][(k + 1) % 4], g[i][k], q[i - 1].clone().lerp(q[i], 0.5));
    fecha(...g[3], q[2]);
  };
  dedo('Index', 0.02); dedo('Middle', 0.021); dedo('Ring', 0.02); dedo('Pinky', 0.017); dedo('Thumb', 0.023);
  corpo.push(...mao, ...mao.map(([a, b, c]) => [c, b, a].map(espelho)));
  // corpo e roupa precisam dobrar nos mesmos lugares: insere os cortes das peças antes de tudo
  const planos = BLOCOS ? [] : [[1, 0.725], [1, 0.16], [1, 1.2], [1, 1.5], [0, 0.27], [0, 0.645]];
  for (const [eixo, c] of planos) for (const l of eixo ? [1] : [1, -1]) {
    const d = (p) => (eixo ? p.y - c : p.y < 1.72 ? 1 : (p.x - CX) * l - c);
    corpo.splice(0, corpo.length, ...corpo.flatMap((t) => (!eixo && t.some((v) => v.p.y < 1.72) ? [t] : [...corta([t], d), ...corta([t], (p) => -d(p))])));
  }
}
if (BLOCOS) {
  const troca = joints.map((j) => { const n = j.getName(); return joints.findIndex((q) => q.getName() === (/Left/.test(n) ? n.replace('Left', 'Right') : n.replace('Right', 'Left'))); });
  const onde = (n) => V(...root.listNodes().find((q) => q.getName() === 'mixamorig:Left' + n).getWorldTranslation());
  corpo.splice(0, corpo.length, ...corpoBlocos({ J, CX, onde, troca }));
}
if (LOW) {
  // normais: suavizada (para inflar roupas) a partir das faces; a facetada sai na gravação
  const soma = new Map();
  for (const t of corpo) { const n = face(t); for (const v of t) soma.set(chave(v.p), (soma.get(chave(v.p)) || V(0, 0, 0)).add(n)); }
  for (const t of corpo) t.forEach((v, i) => { const s = soma.get(chave(v.p)).clone().normalize(); t[i] = { ...v, s, n: s }; });
}

// ---------- 3. geradores de geometria ----------
/** Roupa: cópia inflada de uma região do corpo, com a borda dobrada para dentro. Deforma junto com o corpo. */
function casca(tris, esp) {
  const extra = LOW ? 0.01 : 0, e = typeof esp === 'function' ? (p) => esp(p) + extra : () => esp + extra;
  const fora = new Map();
  const infla = (v) => {
    const k = chave(v.p);
    if (!fora.has(k)) fora.set(k, { ...v, k, p: v.p.clone().addScaledVector(v.s, e(v.p)), n: v.s.clone().normalize(), i: v.p.clone().addScaledVector(v.s, -0.004) });
    return fora.get(k);
  };
  const out = [], arestas = new Map();
  for (const t of tris) {
    const [a, b, c] = t.map(infla);
    if (a === b || b === c || a === c) continue;
    out.push([a, b, c]);
    for (const [p, q] of [[a, b], [b, c], [c, a]]) {
      if (arestas.has(q.k + '|' + p.k)) arestas.delete(q.k + '|' + p.k); else arestas.set(p.k + '|' + q.k, [p, q]);
    }
  }
  for (const [a, b] of arestas.values()) {
    const n = b.p.clone().sub(a.p).cross(a.i.clone().sub(a.p)).negate().normalize();
    const A = { ...a, n }, B = { ...b, n }, Ai = { ...a, p: a.i, n }, Bi = { ...b, p: b.i, n };
    out.push([B, A, Ai], [B, Ai, Bi]);
  }
  return out;
}
/** Peça rígida presa a um osso (ou a vários, com pesos fixos ou por função do ponto). */
function peca(geo, m, pesos) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  if (m) g.applyMatrix4(m);
  const P = g.attributes.position, N = g.attributes.normal, out = [];
  const w = (p) => { const o = typeof pesos === 'function' ? pesos(p) : typeof pesos === 'string' ? { [pesos]: 1 } : pesos; return new Map(Object.entries(o).filter(([, x]) => x > 0).map(([k, x]) => [J[k], x])); };
  for (let i = 0; i < P.count; i += 3) out.push([0, 1, 2].map((k) => { const p = V().fromBufferAttribute(P, i + k), pw = w(p); p.y = H(p.y); return { p, n: V().fromBufferAttribute(N, i + k).normalize(), w: pw }; }));
  return out;
}
/** Matriz: posição, direção do eixo Y local e escala. */
const pose = (p, y = V(0, 1, 0), s = V(1, 1, 1)) => new T.Matrix4().compose(p, new T.Quaternion().setFromUnitVectors(V(0, 1, 0), y.clone().normalize()), s);
const base = (p, x, y, z) => new T.Matrix4().makeBasis(x, y, z).setPosition(p);
const cone = (r, h, seg = 8) => new T.ConeGeometry(r, h, seg).translate(0, h / 2, 0);
const nome = (l) => (l > 0 ? 'Left' : 'Right');
const lados = (f) => [1, -1].flatMap(f);
/** Sol da armadura: disco com raios, olhando para `z`. */
function sol(c, z, r, osso) {
  const q = new T.Quaternion().setFromUnitVectors(V(0, 0, 1), z.clone().normalize());
  const m = new T.Matrix4().compose(c, q, V(1, 1, 1));
  const raios = Array.from({ length: 12 }, (_, i) => {
    const a = i * Math.PI / 6, h = i % 2 ? r * 0.55 : r;
    return peca(new T.ConeGeometry(r * 0.15, h, 4).scale(1, 1, 0.5).translate(0, r * 0.45 + h / 2, 0).rotateZ(a), m, osso);
  }).flat();
  return { ouro: [...raios, ...peca(rosca(r * 0.48, r * 0.1, 6, 20), m, osso)], gema: peca(esfera(r * 0.42, 14, 8).scale(1, 1, 0.5), m, osso) };
}

// ---------- 4. gravação ----------
const buffer = root.listBuffers()[0];
const materiais = {};
const arestas = BLOCOS ? doc.createTexture('arestas').setMimeType('image/png').setImage(await texturaArestas()) : null;
const material = (n, cor, metal = 0) => (materiais[n + cor] ??= doc.createMaterial(n).setBaseColorFactor([...new T.Color(cor).toArray(), 1]).setRoughnessFactor(metal ? 0.4 : 0.85).setMetallicFactor(metal));
const PADRAO = { principal: '#3b5aa0', metal: '#d8a94a', detalhe: '#6b4226' };
const pai = joints[0].getParentNode() || scene;
const resumo = [];
function grava(slot, opcao, rotulo, zonas, extras = {}) {
  const mesh = doc.createMesh(`${slot}_${opcao}`);
  let n = 0;
  for (const [zona, { tris, cor }] of Object.entries(zonas)) {
    const mapa = new Map(), P = [], N = [], Q = [], W = [], I = [], TX = [], AO = [], linhas = BLOCOS && slot === 'corpo';
    for (const t of tris) { const plano = LOW && face(t).normalize(); for (const u of t) {
      const v = LOW ? { ...u, n: plano } : u;
      const k = chave(v.p) + '|' + v.n.toArray().map((x) => Math.round(x * 100)).join() + (linhas ? u.uv + '|' + u.ao : '');
      if (!mapa.has(k)) {
        mapa.set(k, mapa.size);
        if (linhas) { TX.push(...u.uv); AO.push(u.ao, u.ao, u.ao, 1); }
        P.push(...v.p.toArray()); N.push(...v.n.toArray());
        const w = [...v.w].sort((a, b) => b[1] - a[1]).slice(0, 4);
        const s = w.reduce((a, b) => a + b[1], 0);
        while (w.length < 4) w.push([0, 0]);
        Q.push(...w.map((x) => x[0])); W.push(...w.map((x) => x[1] / s));
      }
      I.push(mapa.get(k));
    } }
    n += I.length / 3;
    const ac = (tipo, a) => doc.createAccessor().setType(tipo).setArray(a).setBuffer(buffer);
    const curto = (tipo, a, max) => ac(tipo, (max > 255 ? Uint16Array : Uint8Array).from(a, (x) => Math.round(x * max))).setNormalized(true);
    const mt = material(zona, cor || PADRAO[zona], zona === 'metal' ? 0.6 : 0), pr = doc.createPrimitive();
    if (linhas) { pr.setAttribute('TEXCOORD_0', curto('VEC2', TX, 255)); pr.setAttribute('COLOR_0', curto('VEC4', AO, 255)); mt.setBaseColorTexture(arestas); }
    mesh.addPrimitive(pr
      .setAttribute('POSITION', ac('VEC3', new Float32Array(P))).setAttribute('NORMAL', ac('VEC3', new Float32Array(N)))
      .setAttribute('JOINTS_0', ac('VEC4', new Uint8Array(Q))).setAttribute('WEIGHTS_0', BLOCOS ? curto('VEC4', W, 65535) : ac('VEC4', new Float32Array(W)))
      .setIndices(ac('SCALAR', new Uint16Array(I))).setMaterial(mt));
  }
  const node = doc.createNode(`${slot}_${opcao}`).setMesh(mesh).setSkin(skin).setExtras({ slot, opcao, rotulo, ...extras });
  pai.addChild(node);
  resumo.push(`${slot.padEnd(8)} ${opcao.padEnd(14)} ${n | 0} tri`);
}
const so = (tris, cor) => ({ principal: { tris, cor } });

// remove a malha única original
root.listNodes().filter((n) => n.getMesh()).forEach((n) => n.dispose());
malha.dispose(); prim.dispose(); root.listMaterials().forEach((m) => m.dispose());

// ---------- 5. corpo em 15 peças ----------
const OMBRO = 0.27, COTOVELO = 0.645, PUNHO = 1.12, AXILA = 1.72, PESCOCO = 2.2, CINTURA = 1.5, VIRILHA = 1.2, JOELHO = 0.725, TORNOZELO = 0.16;
const pele = BLOCOS ? '#c9a78f' : '#c98f68';
const pecaCorpo = (id, ...r) => (BLOCOS ? corpo.filter((t) => t.peca === id) : junta(...r));
grava('corpo', 'cabeca', 'Cabeça', so(pecaCorpo('cabeca', { x: [-OMBRO, OMBRO], y: [PESCOCO, 9] }), pele));
grava('corpo', 'tronco', 'Tronco', so(pecaCorpo('tronco', { x: [-OMBRO, OMBRO], y: [AXILA, PESCOCO] }, { y: [CINTURA, AXILA] }), pele));
grava('corpo', 'quadril', 'Quadril', so(pecaCorpo('quadril', { y: [VIRILHA, CINTURA] }), pele));
for (const lado of [1, -1]) {
  const s = lado > 0 ? 'E' : 'D', t = lado > 0 ? 'esquerdo' : 'direito', f = lado > 0 ? 'esquerda' : 'direita';
  const braco = (id, r, x) => grava('corpo', id + s, r, so(pecaCorpo(id + s, { x, y: [AXILA, 9], lado }), pele));
  const perna = (id, r, y) => grava('corpo', id + s, r, so(pecaCorpo(id + s, { x: [0, 9], y, lado }), pele));
  braco('braco', 'Braço ' + t, [OMBRO, COTOVELO]); braco('antebraco', 'Antebraço ' + t, [COTOVELO, PUNHO]); braco('mao', 'Mão ' + f, [PUNHO, 9]);
  perna('coxa', 'Coxa ' + f, [JOELHO, VIRILHA]); perna('canela', 'Canela ' + f, [TORNOZELO, JOELHO]); perna('pe', 'Pé ' + t, [-9, TORNOZELO]);
}

// ---------- 6. guarda-roupa ----------
// medidas das peças rígidas em cada corpo
const K = BLOCOS ? { rosto: 0.245, visor: 0.27, crista: 0.255, frente: 0.262, costas: -0.225, ox: 0.375, oy: 2.04, or: 1.14, capa: -0.05, saiaX: 0.05, saiaZ: 0.03, fivela: 0.235, arma: [-1.265, 1.89, 0.02] }
  : { rosto: 0.215, visor: 0.255, crista: 0.235, frente: 0.232, costas: -0.2, ox: 0.33, oy: 2.075, or: 1, capa: 0, saiaX: 0, saiaZ: 0, fivela: LOW ? 0.255 : 0.22, arma: [-1.235, 1.955, 0.02] };
const cab = V(CX, 2.4, 0.03);
// cabelo
const couro = junta({ tags: ['cabeca'], x: [-0.25, 0.25], y: [2.46, 9] }, { tags: ['cabeca'], x: [-0.25, 0.25], y: [2.28, 2.46], z: [-9, 0.03] });
grava('cabelo', 'curto', 'Curto', so(casca(couro, 0.028), '#2b1c14'));
grava('cabelo', 'moicano', 'Moicano', so(Array.from({ length: 9 }, (_, i) => {
  const a = -0.95 + i * 0.32, d = V(0, Math.cos(a), -Math.sin(a));
  return peca(cone(0.055, 0.2, 6).scale(0.6, 1, 1.2), pose(cab.clone().addScaledVector(d, 0.14), d), 'Head');
}).flat(), '#b8322a'));
grava('cabelo', 'rabo', 'Rabo de cavalo', { principal: { cor: '#2b1c14', tris: [...casca(couro, 0.03),
  ...peca(esfera(0.075, 10, 8), pose(V(CX, 2.5, -0.17)), 'Head'),
  ...peca(new T.CapsuleGeometry(0.06, 0.34, LOW ? 1 : 4, LOW ? 5 : 8), pose(V(CX, 2.28, -0.26), V(0, 1, 0.28)), (p) => { const k = T.MathUtils.smoothstep(2.38 - p.y, 0, 0.16); return { Rabo1: 1 - k, Rabo2: k }; })] },
metal: { tris: peca(rosca(0.06, 0.018, 6, 12).rotateX(Math.PI / 2), pose(V(CX, 2.47, -0.21), V(0, 1, 0.4)), 'Head') } });

// elmos
const aberto = junta({ tags: ['cabeca'], x: [-0.25, 0.25], y: [2.47, 9] }, { tags: ['cabeca'], x: [-0.25, 0.25], y: [2.25, 2.47], z: [-9, 0.09] });
grava('elmo', 'sol', 'Elmo do Sol', { principal: { tris: casca(aberto, 0.045) },
  metal: { tris: [...casca(regiao({ tags: ['cabeca'], x: [-0.25, 0.25], y: [2.45, 2.49] }), 0.06),
    ...peca(rosca(K.crista, 0.035, 6, 20, 2.3).rotateY(Math.PI / 2).rotateX(-0.35), pose(cab), 'Head'),
    ...sol(V(CX, 2.49, K.visor), V(0, 0.15, 1), 0.07, 'Head').ouro] } });
const chifre = (l) => peca(new T.TubeGeometry(new T.CatmullRomCurve3([V(0.12, 0.08, 0), V(0.25, 0.13, 0.02), V(0.31, 0.26, 0.04), V(0.27, 0.42, 0.07)].map((p) => p.setX(p.x * l))), LOW ? 5 : 10, 0.035, LOW ? 4 : 7), pose(cab), 'Head')
  .map((t) => t.map((v) => { const k = T.MathUtils.clamp((v.p.y - cab.y - 0.08) / 0.34, 0, 1), c = V(cab.x + l * 0.29, v.p.y, cab.z + 0.05); return { ...v, p: v.p.clone().lerp(c, k ** 2 * 0.85) }; }));
grava('elmo', 'chifres', 'Elmo de chifres', { principal: { cor: '#2c2a33', tris: casca(regiao({ tags: ['cabeca'], x: [-0.25, 0.25], y: [2.24, 9] }), 0.04) },
  metal: { tris: lados(chifre), cor: '#8c2b2b' },
  brilho: { cor: '#ff3b22', tris: lados((l) => peca(new T.BoxGeometry(0.075, 0.02, 0.05).rotateZ(l * 0.3), pose(V(CX + l * 0.062, 2.42, K.rosto)), 'Head')) } });

// tronco
const tunica = junta({ x: [-0.42, 0.42], y: BLOCOS ? [1.36, 9] : [AXILA, 2.17], tags: ['tronco', 'ombro'] }, ...(BLOCOS ? [] : [{ y: [1.36, AXILA] }]));
grava('peito', 'tunica', 'Túnica', so(casca(tunica, 0.018), '#8a3a34'));
const placa = junta({ x: [-0.27, 0.27], y: [BLOCOS ? 1.49 : AXILA, BLOCOS ? 9 : 2.15], tags: ['tronco'] }, ...(BLOCOS ? [] : [{ y: [1.49, AXILA] }]));
const costas = sol(V(CX, 1.93, K.costas), V(0, 0, -1), 0.15, 'Spine2'), frente = sol(V(CX, 1.93, K.frente), V(0, 0.1, 1), 0.085, 'Spine2');
grava('peito', 'couraca', 'Couraça do Sol', { principal: { tris: casca(placa, 0.04) },
  metal: { tris: [...casca(regiao({ y: [1.49, 1.54], tags: ['tronco'] }), 0.05), ...casca(regiao({ x: [-0.2, 0.2], y: BLOCOS ? [2.1, 2.16] : [2.11, 2.17], tags: ['pescoco'] }), BLOCOS ? 0.03 : 0.055), ...costas.ouro, ...frente.ouro] },
  detalhe: { cor: '#b9cdea', tris: [...costas.gema, ...frente.gema] } });

// ombreiras
const domo = (l, r) => peca(esfera(r * K.or, 16, 7, 0, Math.PI * 2, 0, 1.75).scale(1, 0.82, 1.05), pose(V(CX + l * K.ox, K.oy, -0.02), V(l * 0.55, 1, 0)), { [nome(l) + 'Arm']: 0.55, [nome(l) + 'Shoulder']: 0.45 });
const aro = (l, r) => peca(rosca(r * K.or, 0.018, 6, 20).rotateX(Math.PI / 2).scale(1, 1, 1.05), pose(V(CX + l * K.ox, K.oy, -0.02), V(l * 0.55, 1, 0)), { [nome(l) + 'Arm']: 0.55, [nome(l) + 'Shoulder']: 0.45 });
grava('ombros', 'redondas', 'Ombreiras', { principal: { tris: lados((l) => domo(l, 0.175)) }, metal: { tris: lados((l) => [...aro(l, 0.18), ...peca(esfera(0.045, 10, 6), pose(V(CX + l * (K.ox + 0.08 * K.or), K.oy + 0.125 * K.or, -0.02)), { [nome(l) + 'Arm']: 0.55, [nome(l) + 'Shoulder']: 0.45 })]) } });
grava('ombros', 'espinhos', 'Com espinhos', { principal: { cor: '#2c2a33', tris: lados((l) => domo(l, 0.18)) },
  metal: { cor: '#8c2b2b', tris: lados((l) => [...aro(l, 0.185), ...[-0.6, 0, 0.6].flatMap((a) => { const d = V(l * 0.6, 1, a); return peca(cone(0.045, 0.2, 6), pose(V(CX + l * K.ox, K.oy, -0.02).addScaledVector(d.clone().normalize(), 0.13 * K.or), d), { [nome(l) + 'Arm']: 0.55, [nome(l) + 'Shoulder']: 0.45 }); })]) } });

// braços
const faixaBraco = (a, b) => (l) => regiao({ x: [a + DX, b + DX], y: [AXILA, 9], lado: l, tags: ['antebraco', 'punho', 'mao', 'dedo'] });
grava('bracos', 'bracadeiras', 'Braçadeiras', { principal: { tris: lados((l) => casca(faixaBraco(0.72, 1.08)(l), 0.028)) },
  metal: { tris: lados((l) => [...casca(faixaBraco(0.7, 0.74)(l), 0.036), ...casca(faixaBraco(1.06, 1.1)(l), 0.034)]) } });
grava('bracos', 'luvas', 'Luvas', { principal: { cor: '#6b4226', tris: lados((l) => casca(faixaBraco(1.0, 9)(l), (p) => 0.009 + 0.02 * T.MathUtils.clamp((1.12 + DX - Math.abs(p.x - CX)) / 0.1, 0, 1))) } });

// cintura
const cinto = casca(regiao({ y: [1.4, 1.5], tags: ['tronco', 'quadril', 'faixa'] }), BLOCOS ? 0.012 : LOW ? 0.055 : 0.035);
const fivela = peca(new T.BoxGeometry(0.13, 0.12, 0.05), pose(V(CX, 1.45, K.fivela)), 'Hips');
grava('cintura', 'cinto', 'Cinto', { principal: { cor: '#6b4226', tris: cinto }, metal: { tris: fivela } });
const pesoSaia = (p) => {
  const k = T.MathUtils.smoothstep(1.42 - p.y, 0, 0.24) * 0.92, x = T.MathUtils.smoothstep(p.x - CX, -0.13, 0.13);
  return { Hips: 1 - k, LeftUpLeg: k * x, RightUpLeg: k * (1 - x) };
};
const saia = (y0, y1, a0, a1, folga) => {
  const g = new T.CylinderGeometry(1, 1, 1, LOW ? 10 : 28, LOW ? 2 : 5, true, a0, a1 - a0), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) {
    const k = 0.5 - P.getY(i), r = 1 + k * 0.6 + Math.cos(Math.atan2(P.getX(i), P.getZ(i)) * 9) * 0.025 * k;
    P.setXYZ(i, CX + P.getX(i) * (0.25 + K.saiaX + folga) * r, y0 + (y1 - y0) * k, 0.015 + P.getZ(i) * (0.225 + K.saiaZ + folga) * r);
  }
  g.computeVertexNormals();
  const f = peca(g, null, pesoSaia); // frente e verso
  return [...f, ...f.map(([a, b, c]) => [c, b, a].map((v) => ({ ...v, n: v.n.clone().negate(), p: v.p.clone().addScaledVector(v.n, -0.008) })))];
};
grava('cintura', 'saiote', 'Saiote', { principal: { tris: saia(LOW ? 1.42 : 1.46, 0.92, 0, Math.PI * 2, LOW ? 0.025 : 0) }, detalhe: { tris: cinto },
  metal: { tris: [...fivela, ...saia(1.44, 0.8, -0.38, 0.38, LOW ? 0.095 : 0.045)] } });

// pernas e pés
grava('pernas', 'calca', 'Calça', so(casca(regiao({ y: [LOW ? 0.16 : 0.28, 1.46], tags: ['quadril', 'faixa', 'coxa', 'joelho', 'canela'] }), 0.016), '#4a3a2e'));
grava('pernas', 'short', 'Bermuda', so(casca(regiao({ y: [0.86, 1.46], tags: ['quadril', 'faixa', 'coxa', 'joelho', 'canela'] }), 0.024), '#5b5f6b'));
const sola = (p) => (p.y < 0.03 ? 0.012 : 0.024);
grava('pes', 'botas', 'Botas', { principal: { cor: '#5a3622', tris: casca(regiao({ y: [-9, 0.46] }), sola) }, detalhe: { cor: '#8a5a38', tris: casca(regiao({ y: [0.42, 0.48] }), 0.036) } });
grava('pes', 'grevas', 'Grevas', { principal: { tris: casca(regiao({ y: [-9, 0.62] }), sola) },
  metal: { tris: [...casca(regiao({ y: [0.58, 0.64] }), 0.036), ...casca(regiao({ y: [0.13, 0.17] }), 0.034),
    ...lados((l) => peca(esfera(LOW ? 0.1 : 0.085, 12, 8).scale(1, 1.15, 0.7), pose(V(CX + l * 0.2, 0.735, BLOCOS ? 0.115 : LOW ? 0.105 : 0.085)), { [nome(l) + 'UpLeg']: 0.5, [nome(l) + 'Leg']: 0.5 }))] } });

// capa
{
  const g = new T.PlaneGeometry(1, 1, LOW ? 4 : 10, LOW ? 4 : 12), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) {
    const u = P.getX(i) * 2, k = 0.5 - P.getY(i);
    P.setXYZ(i, CX + u * (0.24 + k * 0.2), 2.14 - k * 1.55, -0.19 + K.capa - k * 0.26 + 0.05 * u * u + Math.cos(u * 7) * 0.025 * k);
  }
  g.computeVertexNormals();
  const w = (p) => { const k = T.MathUtils.clamp((2.12 - p.y) / 0.5, 0, 2.6), h = (c) => Math.max(0, 1 - Math.abs(k - c)); return { Spine2: h(0) * 0.6, Capa1: h(0) * 0.4 + h(1) * 0.5, Capa2: h(1) * 0.5 + h(2) * 0.4, Capa3: h(2) * 0.6 + (k > 2 ? 1 - h(2) : 0) }; };
  const a = peca(g, null, w);
  grava('capa', 'longa', 'Capa longa', { principal: { cor: '#8c2f35', tris: [...a, ...a.map(([x, y, z]) => [z, y, x].map((v) => ({ ...v, n: v.n.clone().negate(), p: v.p.clone().addScaledVector(v.n, -0.01) })))] },
    metal: { tris: lados((l) => peca(esfera(0.045, 10, 6), pose(V(CX + l * 0.2, 2.13, -0.17 + K.capa)), 'Spine2')) } });
}

// armas na mão direita: o eixo Y da arma cruza a palma
{
  const d = V(-0.42, 0, 0.91).normalize(), x = V(0.91, 0, 0.42).normalize(), c = V(CX + K.arma[0], K.arma[1], K.arma[2]);
  const m = base(c, x, d, x.clone().cross(d));
  const arma = (id, r, z, comp) => grava('arma', id, r, z, { base: c.clone().addScaledVector(d, 0.2).setY(H(c.y)).toArray(), ponta: c.clone().addScaledVector(d, comp).setY(H(c.y)).toArray() });
  const p = (g) => peca(g, m, 'RightHand');
  const cabo = (a, b, r = 0.022) => p(new T.CylinderGeometry(r, r, b - a, 8).translate(0, (a + b) / 2, 0));
  const forma = new T.Shape([[-0.055, 0.13], [0.055, 0.13], [0.045, 0.4], [0.055, 0.85], [0, 1.12], [-0.055, 0.85], [-0.045, 0.4]].map((q) => new T.Vector2(...q)));
  const lamina = new T.ExtrudeGeometry(forma, { depth: 0.012, bevelEnabled: true, bevelSize: 0.014, bevelThickness: 0.012, bevelSegments: 1 }).translate(0, 0, -0.006);
  arma('espada', 'Espada', { principal: { cor: '#c9d6e4', tris: p(lamina) }, detalhe: { tris: cabo(-0.14, 0.1) },
    metal: { tris: [...p(new T.BoxGeometry(0.3, 0.045, 0.05).translate(0, 0.115, 0)), ...lados((l) => p(esfera(0.035, 8, 6).translate(l * 0.15, 0.125, 0))), ...p(esfera(0.042, 10, 8).translate(0, -0.16, 0))] } }, 1.12);
  const gume = new T.Shape(); gume.moveTo(0.02, 0.72); gume.lineTo(0.2, 0.62); gume.quadraticCurveTo(0.34, 0.82, 0.2, 1.04); gume.lineTo(0.02, 0.92);
  arma('machado', 'Machado', { principal: { cor: '#c9d6e4', tris: lados((l) => p(new T.ExtrudeGeometry(gume, { depth: 0.014, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.012, bevelSegments: 1 }).translate(0, 0, -0.007).rotateY(l > 0 ? 0 : Math.PI))) },
    detalhe: { tris: cabo(-0.25, 1.0, 0.025) }, metal: { tris: [...cabo(0.7, 0.94, 0.042), ...p(cone(0.04, 0.16).translate(0, 0.98, 0))] } }, 1.05);
}

// limpa dados que sobraram da malha única
root.listAccessors().forEach((a) => { if (a.listParents().filter((q) => q !== root).length === 0) a.dispose(); });
root.listAnimations()[0].setName('Guarda');
root.getAsset().copyright = 'Animated Character Base por J-Toastie; dividido em peças e com guarda-roupa adicionado';
await io.write(path.join(dir, BLOCOS ? 'personagem-blocos.glb' : LOW ? 'personagem-low.glb' : 'personagem-partes.glb'), doc);
console.log(resumo.join('\n'));
console.log('corpo:', corpo.length, 'faces antes dos cortes');
