// Refaz o personagem em peças: corta o corpo por articulação e cria roupas/armaduras em slots,
// tudo preso ao MESMO esqueleto Mixamo e com a mesma animação do arquivo original.
// Uso: npm run personagem:partes  →  assets/personagem/personagem-partes.glb
import { NodeIO } from '@gltf-transform/core';
import * as T from 'three';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../assets/personagem');
const io = new NodeIO();
const doc = await io.read(path.join(dir, 'personagem-base.glb'));
const root = doc.getRoot();
const scene = root.listScenes()[0];
const skin = root.listSkins()[0];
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
joints.forEach((_, i) => mat(ibm.getElement(i, [])).multiply(Mi).toArray(novo, i * 16));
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

// ---------- 2. corte por planos (interpola posição, normal e pesos) ----------
const mix = (a, b, t) => {
  const w = new Map();
  for (const [j, x] of a.w) w.set(j, x * (1 - t));
  for (const [j, x] of b.w) w.set(j, (w.get(j) || 0) + x * t);
  return { p: a.p.clone().lerp(b.p, t), n: a.n.clone().lerp(b.n, t).normalize(), s: a.s.clone().lerp(b.s, t).normalize(), w };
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
    for (let i = 2; i < poly.length; i++) out.push([poly[0], poly[i - 1], poly[i]]);
  }
  return out;
}
/** Caixa: {x:[a,b], y:[a,b], z:[a,b], lado:±1}. Com `lado`, x é a distância ao eixo daquele lado. */
function regiao({ x, y, z, lado }, tris = corpo) {
  const eixo = (f, [a, b]) => {
    if (a > -9) tris = corta(tris, (p) => f(p) - a);
    if (b < 9) tris = corta(tris, (p) => b - f(p));
  };
  if (x) eixo(lado ? (p) => (p.x - CX) * lado : (p) => p.x - CX, x);
  if (y) eixo((p) => p.y, y);
  if (z) eixo((p) => p.z, z);
  return tris;
}
const junta = (...r) => r.flatMap((q) => regiao(q));

// ---------- 3. geradores de geometria ----------
/** Roupa: cópia inflada de uma região do corpo, com a borda dobrada para dentro. Deforma junto com o corpo. */
function casca(tris, esp) {
  const e = typeof esp === 'function' ? esp : () => esp;
  const fora = new Map();
  const infla = (v) => {
    const k = chave(v.p);
    if (!fora.has(k)) fora.set(k, { ...v, k, p: v.p.clone().addScaledVector(v.s, e(v.p)), n: v.s, i: v.p.clone().addScaledVector(v.s, -0.004) });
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
  for (let i = 0; i < P.count; i += 3) out.push([0, 1, 2].map((k) => { const p = V().fromBufferAttribute(P, i + k); return { p, n: V().fromBufferAttribute(N, i + k).normalize(), w: w(p) }; }));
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
  return { ouro: [...raios, ...peca(new T.TorusGeometry(r * 0.48, r * 0.1, 6, 20), m, osso)], gema: peca(new T.SphereGeometry(r * 0.42, 14, 8).scale(1, 1, 0.5), m, osso) };
}

// ---------- 4. gravação ----------
const buffer = root.listBuffers()[0];
const materiais = {};
const material = (n, cor, metal = 0) => (materiais[n + cor] ??= doc.createMaterial(n).setBaseColorFactor([...new T.Color(cor).toArray(), 1]).setRoughnessFactor(metal ? 0.4 : 0.85).setMetallicFactor(metal));
const PADRAO = { principal: '#3b5aa0', metal: '#d8a94a', detalhe: '#6b4226' };
const pai = joints[0].getParentNode() || scene;
const resumo = [];
function grava(slot, opcao, rotulo, zonas, extras = {}) {
  const mesh = doc.createMesh(`${slot}_${opcao}`);
  let n = 0;
  for (const [zona, { tris, cor }] of Object.entries(zonas)) {
    const mapa = new Map(), P = [], N = [], Q = [], W = [], I = [];
    for (const t of tris) for (const v of t) {
      const k = chave(v.p) + '|' + v.n.toArray().map((x) => Math.round(x * 100)).join();
      if (!mapa.has(k)) {
        mapa.set(k, mapa.size);
        P.push(...v.p.toArray()); N.push(...v.n.toArray());
        const w = [...v.w].sort((a, b) => b[1] - a[1]).slice(0, 4);
        const s = w.reduce((a, b) => a + b[1], 0);
        while (w.length < 4) w.push([0, 0]);
        Q.push(...w.map((x) => x[0])); W.push(...w.map((x) => x[1] / s));
      }
      I.push(mapa.get(k));
    }
    n += I.length / 3;
    const ac = (tipo, a) => doc.createAccessor().setType(tipo).setArray(a).setBuffer(buffer);
    mesh.addPrimitive(doc.createPrimitive()
      .setAttribute('POSITION', ac('VEC3', new Float32Array(P))).setAttribute('NORMAL', ac('VEC3', new Float32Array(N)))
      .setAttribute('JOINTS_0', ac('VEC4', new Uint8Array(Q))).setAttribute('WEIGHTS_0', ac('VEC4', new Float32Array(W)))
      .setIndices(ac('SCALAR', new Uint16Array(I))).setMaterial(material(zona, cor || PADRAO[zona], zona === 'metal' ? 0.6 : 0)));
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
const pele = '#c98f68';
grava('corpo', 'cabeca', 'Cabeça', so(regiao({ x: [-OMBRO, OMBRO], y: [PESCOCO, 9] }), pele));
grava('corpo', 'tronco', 'Tronco', so(junta({ x: [-OMBRO, OMBRO], y: [AXILA, PESCOCO] }, { y: [CINTURA, AXILA] }), pele));
grava('corpo', 'quadril', 'Quadril', so(regiao({ y: [VIRILHA, CINTURA] }), pele));
for (const lado of [1, -1]) {
  const s = lado > 0 ? 'E' : 'D', t = lado > 0 ? 'esquerdo' : 'direito', f = lado > 0 ? 'esquerda' : 'direita';
  const braco = (id, r, x) => grava('corpo', id + s, r, so(regiao({ x, y: [AXILA, 9], lado }), pele));
  const perna = (id, r, y) => grava('corpo', id + s, r, so(regiao({ x: [0, 9], y, lado }), pele));
  braco('braco', 'Braço ' + t, [OMBRO, COTOVELO]); braco('antebraco', 'Antebraço ' + t, [COTOVELO, PUNHO]); braco('mao', 'Mão ' + f, [PUNHO, 9]);
  perna('coxa', 'Coxa ' + f, [JOELHO, VIRILHA]); perna('canela', 'Canela ' + f, [TORNOZELO, JOELHO]); perna('pe', 'Pé ' + t, [-9, TORNOZELO]);
}

// ---------- 6. guarda-roupa ----------
const cab = V(CX, 2.4, 0.03);
// cabelo
const couro = junta({ x: [-0.25, 0.25], y: [2.46, 9] }, { x: [-0.25, 0.25], y: [2.28, 2.46], z: [-9, 0.03] });
grava('cabelo', 'curto', 'Curto', so(casca(couro, 0.028), '#2b1c14'));
grava('cabelo', 'moicano', 'Moicano', so(Array.from({ length: 9 }, (_, i) => {
  const a = -0.95 + i * 0.32, d = V(0, Math.cos(a), -Math.sin(a));
  return peca(cone(0.055, 0.2, 6).scale(0.6, 1, 1.2), pose(cab.clone().addScaledVector(d, 0.14), d), 'Head');
}).flat(), '#b8322a'));
grava('cabelo', 'rabo', 'Rabo de cavalo', { principal: { cor: '#2b1c14', tris: [...casca(couro, 0.03),
  ...peca(new T.SphereGeometry(0.075, 10, 8), pose(V(CX, 2.5, -0.17)), 'Head'),
  ...peca(new T.CapsuleGeometry(0.06, 0.34, 4, 8), pose(V(CX, 2.28, -0.26), V(0, 1, 0.28)), 'Head')] },
metal: { tris: peca(new T.TorusGeometry(0.06, 0.018, 6, 12).rotateX(Math.PI / 2), pose(V(CX, 2.47, -0.21), V(0, 1, 0.4)), 'Head') } });

// elmos
const aberto = junta({ x: [-0.25, 0.25], y: [2.47, 9] }, { x: [-0.25, 0.25], y: [2.25, 2.47], z: [-9, 0.09] });
grava('elmo', 'sol', 'Elmo do Sol', { principal: { tris: casca(aberto, 0.045) },
  metal: { tris: [...casca(regiao({ x: [-0.25, 0.25], y: [2.45, 2.49] }), 0.06),
    ...peca(new T.TorusGeometry(0.235, 0.035, 6, 20, 2.3).rotateY(Math.PI / 2).rotateX(-0.35), pose(cab), 'Head'),
    ...sol(V(CX, 2.49, 0.255), V(0, 0.15, 1), 0.07, 'Head').ouro] } });
const chifre = (l) => peca(new T.TubeGeometry(new T.CatmullRomCurve3([V(0.12, 0.08, 0), V(0.25, 0.13, 0.02), V(0.31, 0.26, 0.04), V(0.27, 0.42, 0.07)].map((p) => p.setX(p.x * l))), 10, 0.035, 7), pose(cab), 'Head')
  .map((t) => t.map((v) => { const k = T.MathUtils.clamp((v.p.y - cab.y - 0.08) / 0.34, 0, 1), c = V(cab.x + l * 0.29, v.p.y, cab.z + 0.05); return { ...v, p: v.p.clone().lerp(c, k ** 2 * 0.85) }; }));
grava('elmo', 'chifres', 'Elmo de chifres', { principal: { cor: '#2c2a33', tris: casca(regiao({ x: [-0.25, 0.25], y: [2.24, 9] }), 0.04) },
  metal: { tris: lados(chifre), cor: '#8c2b2b' },
  brilho: { cor: '#ff3b22', tris: lados((l) => peca(new T.BoxGeometry(0.075, 0.02, 0.05).rotateZ(l * 0.3), pose(V(CX + l * 0.062, 2.42, 0.215)), 'Head')) } });

// tronco
const tunica = junta({ x: [-0.42, 0.42], y: [AXILA, 2.17] }, { y: [1.36, AXILA] });
grava('peito', 'tunica', 'Túnica', so(casca(tunica, 0.018), '#8a3a34'));
const placa = junta({ x: [-0.27, 0.27], y: [AXILA, 2.15] }, { y: [1.49, AXILA] });
const costas = sol(V(CX, 1.93, -0.2), V(0, 0, -1), 0.15, 'Spine2'), frente = sol(V(CX, 1.93, 0.232), V(0, 0.1, 1), 0.085, 'Spine2');
grava('peito', 'couraca', 'Couraça do Sol', { principal: { tris: casca(placa, 0.04) },
  metal: { tris: [...casca(regiao({ y: [1.49, 1.54] }), 0.05), ...casca(regiao({ x: [-0.2, 0.2], y: [2.11, 2.17] }), 0.055), ...costas.ouro, ...frente.ouro] },
  detalhe: { cor: '#b9cdea', tris: [...costas.gema, ...frente.gema] } });

// ombreiras
const domo = (l, r) => peca(new T.SphereGeometry(r, 16, 7, 0, Math.PI * 2, 0, 1.75).scale(1, 0.82, 1.05), pose(V(CX + l * 0.33, 2.075, -0.02), V(l * 0.55, 1, 0)), { [nome(l) + 'Arm']: 0.55, [nome(l) + 'Shoulder']: 0.45 });
const aro = (l, r) => peca(new T.TorusGeometry(r, 0.018, 6, 20).rotateX(Math.PI / 2).scale(1, 1, 1.05), pose(V(CX + l * 0.33, 2.075, -0.02), V(l * 0.55, 1, 0)), { [nome(l) + 'Arm']: 0.55, [nome(l) + 'Shoulder']: 0.45 });
grava('ombros', 'redondas', 'Ombreiras', { principal: { tris: lados((l) => domo(l, 0.175)) }, metal: { tris: lados((l) => [...aro(l, 0.18), ...peca(new T.SphereGeometry(0.045, 10, 6), pose(V(CX + l * 0.41, 2.2, -0.02)), { [nome(l) + 'Arm']: 0.55, [nome(l) + 'Shoulder']: 0.45 })]) } });
grava('ombros', 'espinhos', 'Com espinhos', { principal: { cor: '#2c2a33', tris: lados((l) => domo(l, 0.18)) },
  metal: { cor: '#8c2b2b', tris: lados((l) => [...aro(l, 0.185), ...[-0.6, 0, 0.6].flatMap((a) => { const d = V(l * 0.6, 1, a); return peca(cone(0.045, 0.2, 6), pose(V(CX + l * 0.33, 2.075, -0.02).addScaledVector(d.clone().normalize(), 0.13), d), { [nome(l) + 'Arm']: 0.55, [nome(l) + 'Shoulder']: 0.45 }); })]) } });

// braços
const faixaBraco = (a, b) => (l) => regiao({ x: [a, b], y: [AXILA, 9], lado: l });
grava('bracos', 'bracadeiras', 'Braçadeiras', { principal: { tris: lados((l) => casca(faixaBraco(0.72, 1.08)(l), 0.028)) },
  metal: { tris: lados((l) => [...casca(faixaBraco(0.7, 0.74)(l), 0.036), ...casca(faixaBraco(1.06, 1.1)(l), 0.034)]) } });
grava('bracos', 'luvas', 'Luvas', { principal: { cor: '#6b4226', tris: lados((l) => casca(faixaBraco(1.0, 9)(l), (p) => 0.009 + 0.02 * T.MathUtils.clamp((1.12 - Math.abs(p.x - CX)) / 0.1, 0, 1))) } });

// cintura
const cinto = casca(regiao({ y: [1.4, 1.5] }), 0.035);
const fivela = peca(new T.BoxGeometry(0.13, 0.12, 0.05), pose(V(CX, 1.45, 0.22)), 'Hips');
grava('cintura', 'cinto', 'Cinto', { principal: { cor: '#6b4226', tris: cinto }, metal: { tris: fivela } });
const pesoSaia = (p) => {
  const k = T.MathUtils.smoothstep(1.42 - p.y, 0, 0.24) * 0.92, x = T.MathUtils.smoothstep(p.x - CX, -0.13, 0.13);
  return { Hips: 1 - k, LeftUpLeg: k * x, RightUpLeg: k * (1 - x) };
};
const saia = (y0, y1, a0, a1, folga) => {
  const g = new T.CylinderGeometry(1, 1, 1, 28, 5, true, a0, a1 - a0), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) {
    const k = 0.5 - P.getY(i), r = 1 + k * 0.6 + Math.cos(Math.atan2(P.getX(i), P.getZ(i)) * 9) * 0.025 * k;
    P.setXYZ(i, CX + P.getX(i) * (0.25 + folga) * r, y0 + (y1 - y0) * k, 0.015 + P.getZ(i) * (0.225 + folga) * r);
  }
  g.computeVertexNormals();
  const f = peca(g, null, pesoSaia); // frente e verso
  return [...f, ...f.map(([a, b, c]) => [c, b, a].map((v) => ({ ...v, n: v.n.clone().negate(), p: v.p.clone().addScaledVector(v.n, -0.008) })))];
};
grava('cintura', 'saiote', 'Saiote', { principal: { tris: saia(1.46, 0.92, 0, Math.PI * 2, 0) }, detalhe: { tris: cinto },
  metal: { tris: [...fivela, ...saia(1.44, 0.8, -0.38, 0.38, 0.045)] } });

// pernas e pés
grava('pernas', 'calca', 'Calça', so(casca(regiao({ y: [0.28, 1.46] }), 0.016), '#4a3a2e'));
grava('pernas', 'short', 'Bermuda', so(casca(regiao({ y: [0.86, 1.46] }), 0.024), '#5b5f6b'));
const sola = (p) => (p.y < 0.03 ? 0.012 : 0.024);
grava('pes', 'botas', 'Botas', { principal: { cor: '#5a3622', tris: casca(regiao({ y: [-9, 0.46] }), sola) }, detalhe: { cor: '#8a5a38', tris: casca(regiao({ y: [0.42, 0.48] }), 0.036) } });
grava('pes', 'grevas', 'Grevas', { principal: { tris: casca(regiao({ y: [-9, 0.62] }), sola) },
  metal: { tris: [...casca(regiao({ y: [0.58, 0.64] }), 0.036), ...casca(regiao({ y: [0.13, 0.17] }), 0.034),
    ...lados((l) => peca(new T.SphereGeometry(0.085, 12, 8).scale(1, 1.15, 0.7), pose(V(CX + l * 0.2, 0.735, 0.085)), { [nome(l) + 'UpLeg']: 0.5, [nome(l) + 'Leg']: 0.5 }))] } });

// capa
{
  const g = new T.PlaneGeometry(1, 1, 10, 12), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) {
    const u = P.getX(i) * 2, k = 0.5 - P.getY(i);
    P.setXYZ(i, CX + u * (0.24 + k * 0.2), 2.14 - k * 1.55, -0.19 - k * 0.26 + 0.05 * u * u + Math.cos(u * 7) * 0.025 * k);
  }
  g.computeVertexNormals();
  const w = (p) => { const k = T.MathUtils.smoothstep(2.1 - p.y, 0, 0.75); return { Spine2: 1 - k, Hips: k }; };
  const a = peca(g, null, w);
  grava('capa', 'longa', 'Capa longa', { principal: { cor: '#8c2f35', tris: [...a, ...a.map(([x, y, z]) => [z, y, x].map((v) => ({ ...v, n: v.n.clone().negate(), p: v.p.clone().addScaledVector(v.n, -0.01) })))] },
    metal: { tris: lados((l) => peca(new T.SphereGeometry(0.045, 10, 6), pose(V(CX + l * 0.2, 2.13, -0.17)), 'Spine2')) } });
}

// armas na mão direita: o eixo Y da arma cruza a palma
{
  const d = V(-0.42, 0, 0.91).normalize(), x = V(0.91, 0, 0.42).normalize(), c = V(CX - 1.235, 1.955, 0.02);
  const m = base(c, x, d, x.clone().cross(d));
  const arma = (id, r, z, comp) => grava('arma', id, r, z, { base: c.clone().addScaledVector(d, 0.2).toArray(), ponta: c.clone().addScaledVector(d, comp).toArray() });
  const p = (g) => peca(g, m, 'RightHand');
  const cabo = (a, b, r = 0.022) => p(new T.CylinderGeometry(r, r, b - a, 8).translate(0, (a + b) / 2, 0));
  const forma = new T.Shape([[-0.055, 0.13], [0.055, 0.13], [0.045, 0.4], [0.055, 0.85], [0, 1.12], [-0.055, 0.85], [-0.045, 0.4]].map((q) => new T.Vector2(...q)));
  const lamina = new T.ExtrudeGeometry(forma, { depth: 0.012, bevelEnabled: true, bevelSize: 0.014, bevelThickness: 0.012, bevelSegments: 1 }).translate(0, 0, -0.006);
  arma('espada', 'Espada', { principal: { cor: '#c9d6e4', tris: p(lamina) }, detalhe: { tris: cabo(-0.14, 0.1) },
    metal: { tris: [...p(new T.BoxGeometry(0.3, 0.045, 0.05).translate(0, 0.115, 0)), ...lados((l) => p(new T.SphereGeometry(0.035, 8, 6).translate(l * 0.15, 0.125, 0))), ...p(new T.SphereGeometry(0.042, 10, 8).translate(0, -0.16, 0))] } }, 1.12);
  const gume = new T.Shape(); gume.moveTo(0.02, 0.72); gume.lineTo(0.2, 0.62); gume.quadraticCurveTo(0.34, 0.82, 0.2, 1.04); gume.lineTo(0.02, 0.92);
  arma('machado', 'Machado', { principal: { cor: '#c9d6e4', tris: lados((l) => p(new T.ExtrudeGeometry(gume, { depth: 0.014, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.012, bevelSegments: 1 }).translate(0, 0, -0.007).rotateY(l > 0 ? 0 : Math.PI))) },
    detalhe: { tris: cabo(-0.25, 1.0, 0.025) }, metal: { tris: [...cabo(0.7, 0.94, 0.042), ...p(cone(0.04, 0.16).translate(0, 0.98, 0))] } }, 1.05);
}

// limpa dados que sobraram da malha única
root.listAccessors().forEach((a) => { if (a.listParents().filter((q) => q !== root).length === 0) a.dispose(); });
root.listAnimations()[0].setName('Guarda');
root.getAsset().copyright = 'Animated Character Base por J-Toastie; dividido em peças e com guarda-roupa adicionado';
await io.write(path.join(dir, 'personagem-partes.glb'), doc);
console.log(resumo.join('\n'));
