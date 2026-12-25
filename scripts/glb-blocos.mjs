// Gravação dos personagens em GLB: cada peça é um nó `slot_opcao`, preso ao esqueleto, com um material por zona.
import * as T from 'three';
import { texturaArestas } from './kit-blocos.mjs';

export const chave = (p) => `${Math.round(p.x * 2e4)},${Math.round(p.y * 2e4)},${Math.round(p.z * 2e4)}`;
export const face = ([a, b, c]) => b.p.clone().sub(a.p).cross(c.p.clone().sub(a.p));

/** Grava a pose atual dos ossos como pose de descanso e devolve, para cada osso, o índice do par espelhado. */
export function gravarEsqueleto(skin) {
  const joints = skin.listJoints(), novo = new Float32Array(joints.length * 16);
  joints.forEach((j, i) => new T.Matrix4().fromArray(j.getWorldMatrix()).invert().toArray(novo, i * 16));
  skin.getInverseBindMatrices().setArray(novo);
  return joints.map((j) => { const n = j.getName(); return joints.findIndex((q) => q.getName() === (/Left/.test(n) ? n.replace('Left', 'Right') : n.replace('Right', 'Left'))); });
}
/** Tira do documento as malhas e os materiais do modelo base. */
export function limparMalhas(root) {
  root.listNodes().filter((n) => n.getMesh()).forEach((n) => n.dispose());
  root.listMeshes().forEach((m) => { m.listPrimitives().forEach((p) => p.dispose()); m.dispose(); }); root.listMaterials().forEach((m) => m.dispose());
}
/** Tira os dados que ficaram sem uso. */
export const limparDados = (root) => root.listAccessors().forEach((a) => { if (a.listParents().filter((q) => q !== root).length === 0) a.dispose(); });

/** `pintura`: textura da folha de referência já separada em couro, ácido, carne e tom.
 *  `blocos`: slots gravados com a textura de arestas e a sombra por vértice (os demais são roupa lisa). */
export async function criarGravador({ doc, skin, pai, blocos = ['corpo'], pintura = null }) {
  const buffer = doc.getRoot().listBuffers()[0], materiais = {}, resumo = [];
  const arestas = doc.createTexture('arestas').setMimeType('image/png').setImage(await texturaArestas());
  const material = (n, cor, metal = 0) => (materiais[n + cor] ??= doc.createMaterial(n).setBaseColorFactor([...new T.Color(cor).toArray(), 1]).setRoughnessFactor(metal ? 0.4 : 0.85).setMetallicFactor(metal));
  const PADRAO = { principal: '#3b5aa0', metal: '#d8a94a', detalhe: '#6b4226' };
  function grava(slot, opcao, rotulo, zonas, extras = {}) {
    const mesh = doc.createMesh(`${slot}_${opcao}`), linhas = blocos.includes(slot);
    let n = 0;
    for (const [zona, { tris, cor }] of Object.entries(zonas)) {
      const mapa = new Map(), P = [], N = [], Q = [], W = [], I = [], TX = [], AO = [], PI = [], MI = [], VE = [], FO = [], FK = [];
      for (const t of tris) { const n = t.nf || face(t).normalize(); for (const u of t) {
        const v = { ...u, n: u.nt || n };
        const k = chave(v.p) + '|' + v.n.toArray().map((x) => Math.round(x * 100)).join() + (linhas ? u.uv + '|' + u.ao : '') + (u.tinta || '') + (u.mix ? '|' + u.mix.map((x) => Math.round(x * 255)) : '') + (u.veio ? '|' + u.veio.map((x) => Math.round(x * 2000)) : '') + (u.folha ? '|' + [...u.folha, ...u.folhaK].map((x) => Math.round(x * 8000)) : '');
        if (!mapa.has(k)) {
          mapa.set(k, mapa.size);
          if (u.tinta) PI.push(...u.tinta); if (u.mix) MI.push(...u.mix); if (u.veio) VE.push(...u.veio); if (u.folha) { FO.push(...u.folha); FK.push(...u.folhaK); } if (linhas) { TX.push(...u.uv); AO.push(u.ao, u.ao, u.ao, 1); }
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
      if (PI.length) pr.setAttribute('TEXCOORD_1', ac('VEC2', new Float32Array(PI)));
      if (MI.length) pr.setAttribute('_MISTURA', curto('VEC4', MI, 255));
      if (FO.length) { pr.setAttribute('_FOLHA', curto('VEC4', FO, 65535)); pr.setAttribute('_FOLHAK', curto('VEC2', FK, 255)); if (pintura) mt.setEmissiveTexture(pintura); } // pedaço da folha pintada (de frente e de lado) e o peso de cada um
      if (VE.length) pr.setAttribute('_VEIO', ac('VEC4', new Float32Array(VE)));
      mesh.addPrimitive(pr
        .setAttribute('POSITION', ac('VEC3', new Float32Array(P))).setAttribute('NORMAL', ac('VEC3', new Float32Array(N)))
        .setAttribute('JOINTS_0', ac('VEC4', new Uint8Array(Q))).setAttribute('WEIGHTS_0', curto('VEC4', W, 65535))
        .setIndices(ac('SCALAR', I.length > 65535 ? new Uint32Array(I) : new Uint16Array(I))).setMaterial(mt));
    }
    const node = doc.createNode(`${slot}_${opcao}`).setMesh(mesh).setSkin(skin).setExtras({ slot, opcao, rotulo, ...extras });
    pai.addChild(node);
    resumo.push(`${slot.padEnd(8)} ${opcao.padEnd(14)} ${n | 0} tri`);
  }
  return { grava, resumo };
}
