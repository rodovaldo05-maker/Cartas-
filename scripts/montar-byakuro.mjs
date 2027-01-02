// Monta o Byakuro: prende no esqueleto as malhas que scripts/byakuro/esculpe.py traçou sobre as folhas de referência e grava o GLB.
// Uso: npm run byakuro:modelo  →  assets/colosseum/personagem-byakuro.glb
import { NodeIO } from '@gltf-transform/core';
import * as T from 'three';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { gravarEsqueleto, limparDados, limparMalhas } from './glb-blocos.mjs';
import { ajustarOssos, POSE, deMao, paraT, poseFolha, TP, CX, ESC, CHAO, PERFIL } from './byakuro/esqueleto.mjs';
const [malhas, pintura, saida] = process.argv.slice(2), dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../assets');
const arq = readFileSync(malhas), nc = arq.readUInt32LE(0), { malhas: L } = JSON.parse(arq.subarray(4, 4 + nc)), dado = arq.subarray(4 + nc), fl = ([o, n]) => new Float32Array(dado.buffer.slice(dado.byteOffset + o, dado.byteOffset + o + n * 4)), ui = ([o, n]) => new Uint32Array(dado.buffer.slice(dado.byteOffset + o, dado.byteOffset + o + n * 4));
const io = new NodeIO(), doc = await io.read(path.join(dir, 'personagem/personagem-base.glb')), root = doc.getRoot(), scene = root.listScenes()[0], skin = root.listSkins()[0];
ajustarOssos(root, doc, skin);
/** Katana na pose T: atravessada no punho direito, ponta para a frente (+z) e corte para −x. Bainha: pendurada no quadril esquerdo, corte para cima. Medidas em metros, a partir da mão. */
const PEGA = [64 / ESC, -17 / ESC, 4 / ESC], SU = new T.Vector3(.16, -.6, -.78).normalize(), SC = new T.Vector3(0, 1, 0).addScaledVector(SU, -SU.y).normalize(), KA = .309 / ESC;
{ const no = (n) => root.listNodes().find((k) => k.getName() === n), L = no('Lanca'), alvo = TP.RightHand.clone().add(new T.Vector3(CX - PEGA[0], PEGA[1], PEGA[2])); L.setTranslation(alvo.applyMatrix4(new T.Matrix4().fromArray(L.getParentNode().getWorldMatrix()).invert()).toArray()); }
const BP = root.listNodes().find((k) => k.getName() === 'Bainha').getWorldTranslation(), lanca = { mao: 'Right', ponta: (1590 - 18) * KA, guarda: (1590 - 1430) * KA, fim: -(1980 - 1590) * KA, pega: [-PEGA[0], PEGA[1], PEGA[2]], raio: .026, bainha: { pivo: BP, u: SU.toArray(), corte: SC.toArray(), s: (1590 - 1418) * KA, boca: (1590 - 1418) * KA } };
const GIRA = { Lanca: new T.Matrix4().makeBasis(new T.Vector3(0, 0, 1), new T.Vector3(1, 0, 0), new T.Vector3(0, 1, 0)), Bainha: new T.Matrix4().makeBasis(SU, SC.clone().negate(), SU.clone().cross(SC.clone().negate())) };
const joints = skin.listJoints(), J = Object.fromEntries(joints.map((j, i) => [j.getName().replace('mixamorig:', ''), i])); gravarEsqueleto(skin); limparMalhas(root);
const pose = poseFolha(J), buffer = root.listBuffers()[0], pai = joints[0].getParentNode() || scene, V = (x, y, z) => new T.Vector3(x, y, z);
const tex = doc.createTexture('pintura').setMimeType(pintura.endsWith('png') ? 'image/png' : 'image/webp').setImage(readFileSync(pintura)), materiais = {};
const ac = (tipo, a, n = false) => doc.createAccessor().setType(tipo).setArray(a).setNormalized(n).setBuffer(buffer), grupos = new Map();
for (const m of L) { const k = `${m.slot}|${m.opcao}|${m.zona}`; if (!grupos.has(k)) grupos.set(k, []); grupos.get(k).push(m); }
const nos = new Map(); let total = 0, faces = 0;
for (const [k, ms] of grupos) {
  const [slot, opcao, zona] = k.split('|'), P = [], N = [], UV = [], Q = [], W = [], I = [];
  for (const m of ms) {
    const p = fl(m.P), n = fl(m.N), uv = fl(m.UV), w = fl(m.W), idx = ui(m.I), no = m.ossos.map((o) => { if (J[o] === undefined) throw new Error('osso ' + o); return J[o]; }), q = no.length, base = P.length / 3, mao = /^mao([ED])$/.exec(m.pose), osso = /^osso:(\w+)$/.exec(m.pose)?.[1], em = osso && V(...joints[J[osso]].getWorldTranslation());
    for (let i = 0; i < p.length / 3; i++) {
      let pesos = no.map((o, j) => [o, w[i * q + j]]).filter(([, x]) => x > 0.01).sort((a, b) => b[1] - a[1]).slice(0, 4); const s = pesos.reduce((a, b) => a + b[1], 0); if (!s) throw new Error('sem peso: ' + m.nome); pesos = pesos.map(([o, x]) => [o, x / s]);
      let v, d; if (osso) { v = V(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]).divideScalar(ESC); d = V(n[i * 3], n[i * 3 + 1], n[i * 3 + 2]); if (GIRA[osso]) { v.applyMatrix4(GIRA[osso]); d.applyMatrix4(GIRA[osso]); } v.add(em); } else if (mao) { const l = mao[1] === 'E' ? 1 : -1; v = deMao(l, p[i * 3], p[i * 3 + 1], p[i * 3 + 2]); d = V(l * n[i * 3], n[i * 3 + 1], n[i * 3 + 2]); } else { v = V(p[i * 3] / ESC + CX, (CHAO - p[i * 3 + 1]) / ESC, (PERFIL - p[i * 3 + 2]) / ESC); d = V(n[i * 3], -n[i * 3 + 1], -n[i * 3 + 2]); const mw = new Map(pesos); v = pose.abre(v, mw); d = pose.abreDir(d, mw); }
      P.push(v.x, v.y, v.z); N.push(d.x, d.y, d.z); UV.push(uv[i * 2], uv[i * 2 + 1]); while (pesos.length < 4) pesos.push([0, 0]); Q.push(...pesos.map((x) => x[0])); W.push(...pesos.map((x) => x[1]));
    }
    const vira = mao && mao[1] === 'D'; for (let i = 0; i < idx.length; i += 3) I.push(base + idx[i], base + idx[i + (vira ? 2 : 1)], base + idx[i + (vira ? 1 : 2)]);
  }
  const mt = materiais[zona] ??= doc.createMaterial(zona).setBaseColorTexture(tex).setRoughnessFactor(0.7).setMetallicFactor(0.05), n = P.length / 3; total += n; faces += I.length / 3;
  const pr = doc.createPrimitive().setAttribute('POSITION', ac('VEC3', new Float32Array(P))).setAttribute('NORMAL', ac('VEC3', new Float32Array(N))).setAttribute('TEXCOORD_0', ac('VEC2', Uint16Array.from(UV, (x) => Math.round(Math.min(1, Math.max(0, x)) * 65535)), true)).setAttribute('JOINTS_0', ac('VEC4', new Uint8Array(Q))).setAttribute('WEIGHTS_0', ac('VEC4', Uint8Array.from(W, (x) => Math.round(x * 255)), true)).setIndices(ac('SCALAR', n > 65535 ? new Uint32Array(I) : new Uint16Array(I))).setMaterial(mt);
  for (let i = 0; i < n; i++) { const a = pr.getAttribute('WEIGHTS_0').getArray(); a[i * 4] += 255 - a[i * 4] - a[i * 4 + 1] - a[i * 4 + 2] - a[i * 4 + 3]; }
  const nome = slot + '_' + opcao; if (!nos.has(nome)) { const mesh = doc.createMesh(nome), no = doc.createNode(nome).setMesh(mesh).setSkin(skin).setExtras({ slot, opcao, rotulo: ms[0].rotulo || opcao }); pai.addChild(no); nos.set(nome, mesh); } nos.get(nome).addPrimitive(pr);
}
scene.setExtras({ pose: POSE, magma: 'byakuro', lanca }); limparDados(root); root.listAnimations()[0].setName('Guarda');
root.getAsset().copyright = 'Animated Character Base por J-Toastie; esqueleto e animação; corpo Byakuro novo';
await io.write(saida || path.join(dir, 'colosseum/personagem-byakuro.glb'), doc); console.log(joints.length, 'ossos,', total, 'pontos,', faces, 'faces,', [...nos.keys()].join(' '));
