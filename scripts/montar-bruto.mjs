// Monta a variante Bruto: corpo próprio (corpo-bruto.mjs) no mesmo esqueleto Mixamo, com o equipamento em peças separadas.
// Uso: npm run personagem:modelo  →  assets/personagem/personagem-bruto.glb
import { NodeIO } from '@gltf-transform/core';
import * as T from 'three';
import { ajustarOssos, corpoBruto, POSE } from './corpo-bruto.mjs';
import { criarGravador, gravarEsqueleto, limparDados, limparMalhas } from './glb-blocos.mjs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../assets/personagem'), io = new NodeIO();
const doc = await io.read(path.join(dir, 'personagem-base.glb')), root = doc.getRoot(), scene = root.listScenes()[0], skin = root.listSkins()[0], CX = 0.01;
const V = (x, y, z) => new T.Vector3(x, y, z), no = (n) => root.listNodes().find((q) => q.getName() === n);
ajustarOssos(root);
// ossos extras: a tanga balança na frente e atrás
const quadril = V(...no('mixamorig:Hips').getWorldTranslation());
for (const [n, y, z] of [['PanoF', 0.02, 0.31], ['PanoT', 0.06, -0.24]]) {
  const pai = no('mixamorig:Hips'), l = new T.Matrix4().fromArray(pai.getWorldMatrix()).invert().multiply(new T.Matrix4().makeTranslation(CX, quadril.y - y, z)), t = V(), q = new T.Quaternion(); l.decompose(t, q, V());
  const o = doc.createNode(n).setTranslation(t.toArray()).setRotation(q.toArray()); pai.addChild(o); skin.addJoint(o);
}
const joints = skin.listJoints(), J = Object.fromEntries(joints.map((j, i) => [j.getName().replace('mixamorig:', ''), i])), troca = gravarEsqueleto(skin);
const onde = (n) => V(...no('mixamorig:Left' + n).getWorldTranslation());
const { corpo, equipamento, tracos } = corpoBruto({ J, CX, onde, troca });

limparMalhas(root);
const { grava, resumo } = await criarGravador({ doc, skin, pai: joints[0].getParentNode() || scene, blocos: ['corpo', 'cinturao', 'tanga', 'placas', 'cravos'] });
const COR = { principal: '#535355', junta: '#85533f', pano: '#5a504a', sombra: '#141218', tinta: '#0b0c13' };
const zonas = (tris) => Object.fromEntries(Object.keys(COR).map((z) => [z, { tris: tris.filter((t) => t.zona === z), cor: COR[z] }]).filter(([, z]) => z.tris.length));
const peca = (id, rotulo) => grava('corpo', id, rotulo, zonas(corpo.filter((t) => t.peca === id)));
peca('cabeca', 'Cabeça'); peca('tronco', 'Tronco'); peca('quadril', 'Quadril');
for (const [s, o, a] of [['E', 'esquerdo', 'esquerda'], ['D', 'direito', 'direita']]) {
  peca('braco' + s, 'Braço ' + o); peca('antebraco' + s, 'Antebraço ' + o); peca('mao' + s, 'Mão ' + a);
  peca('coxa' + s, 'Coxa ' + a); peca('canela' + s, 'Canela ' + a); peca('pe' + s, 'Pé ' + o);
}
grava('tracos', 'corpo', 'Traço', zonas(tracos.filter((t) => t.peca === 'tracos'))); // linhas de tinta entre os blocos do corpo
const equipa = (slot, opcao, rotulo) => grava(slot, opcao, rotulo, zonas([...equipamento, ...tracos].filter((t) => t.peca === slot)), { pele: true });
equipa('cinturao', 'pedra', 'Cinturão de pedra'); equipa('tanga', 'dupla', 'Tanga dupla'); equipa('placas', 'duplas', 'Placas duplas'); equipa('cravos', 'piramide', 'Pirâmides');

/** `pose`: parado no menu, como na folha. `fosco`: pedra sem brilho, com sombra neutra. */
scene.setExtras({ pose: POSE, fosco: true });
limparDados(root); root.listAnimations()[0].setName('Guarda');
root.getAsset().copyright = 'Animated Character Base por J-Toastie; esqueleto e animação; corpo Bruto em blocos novo';
await io.write(path.join(dir, 'personagem-bruto.glb'), doc);
console.log(resumo.join('\n')); console.log('Bruto:', corpo.length + equipamento.length, 'faces e', tracos.length, 'de traço');
