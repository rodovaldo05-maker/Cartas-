// Monta a variante Séptico: corpo próprio e assimétrico (corpo-septico.mjs) no mesmo esqueleto Mixamo, com o equipamento em peças separadas.
// Uso: npm run personagem:modelo  →  assets/personagem/personagem-septico.glb
import { NodeIO } from '@gltf-transform/core';
import * as T from 'three';
import { ajustarOssos, BOCA, corpoSeptico, POSE } from './corpo-septico.mjs';
import { criarGravador, gravarEsqueleto, limparDados, limparMalhas } from './glb-blocos.mjs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { existsSync, readFileSync } from 'node:fs';

const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../assets/personagem'), io = new NodeIO();
const doc = await io.read(path.join(dir, 'personagem-base.glb')), root = doc.getRoot(), scene = root.listScenes()[0], skin = root.listSkins()[0], CX = 0.01;
const V = (x, y, z) => new T.Vector3(x, y, z), no = (n) => root.listNodes().find((q) => q.getName() === n);
ajustarOssos(root);
// ossos extras: a tanga balança na frente e atrás
const quadril = V(...no('mixamorig:Hips').getWorldTranslation());
for (const [n, y, z] of [['PanoF', 0.1, 0.27], ['PanoT', 0.08, -0.22]]) {
  const pai = no('mixamorig:Hips'), l = new T.Matrix4().fromArray(pai.getWorldMatrix()).invert().multiply(new T.Matrix4().makeTranslation(CX, quadril.y - y, z)), t = V(), q = new T.Quaternion(); l.decompose(t, q, V());
  const o = doc.createNode(n).setTranslation(t.toArray()).setRotation(q.toArray()); pai.addChild(o); skin.addJoint(o);
}
// e três ossos para os espinhos das costas, que eriçam quando ele prepara o ácido
for (const [n, pai, y, z] of [['Espinhos1', 'Spine2', 2.3, -0.2], ['Espinhos2', 'Spine2', 2.06, -0.28], ['Espinhos3', 'Spine1', 1.78, -0.24]]) {
  const p = no('mixamorig:' + pai), l = new T.Matrix4().fromArray(p.getWorldMatrix()).invert().multiply(new T.Matrix4().makeTranslation(CX, y, z)), t = V(), q = new T.Quaternion(); l.decompose(t, q, V());
  const o = doc.createNode(n).setTranslation(t.toArray()).setRotation(q.toArray()); p.addChild(o); skin.addJoint(o);
}
// a mandíbula: abre quando ele urra, ataca ou apanha
{ const p = no('mixamorig:Head'), l = new T.Matrix4().fromArray(p.getWorldMatrix()).invert().multiply(new T.Matrix4().makeTranslation(CX, BOCA.y, BOCA.z)), t = V(), q = new T.Quaternion(); l.decompose(t, q, V()); const o = doc.createNode('Mandibula').setTranslation(t.toArray()).setRotation(q.toArray()); p.addChild(o); skin.addJoint(o); }
const joints = skin.listJoints(), J = Object.fromEntries(joints.map((j, i) => [j.getName().replace('mixamorig:', ''), i])), troca = gravarEsqueleto(skin);
const onde = (n) => V(...no('mixamorig:Left' + n).getWorldTranslation());
// a pintura vem da folha de referência (scripts/folha-septico.py); com FOLHA=arquivo, só grava as faces para ela ser refeita
const mapa = path.join(dir, 'folhas/septico.json'), folha = !process.env.FOLHA && existsSync(mapa) ? JSON.parse(readFileSync(mapa, 'utf8')) : null;
const { corpo, equipamento, tracos, olhos } = corpoSeptico({ J, CX, onde, troca, folha });

const TRONCO = new Set(['Spine', 'Spine1', 'Spine2', 'Neck'].map((n) => J[n])), doDorso = (t) => t.tag === 'coluna' || (t.peca === 'cravos' && t.every((v) => [...v.w.keys()].every((j) => TRONCO.has(j))));
let espinhos = 0; for (const t of [...corpo, ...equipamento, ...tracos]) if (doDorso(t)) { const y = (t[0].p.y + t[1].p.y + t[2].p.y) / 3, w = new Map([[J[y > 2.18 ? 'Espinhos1' : y > 1.92 ? 'Espinhos2' : 'Espinhos3'], 1]]); for (let i = 0; i < 3; i++) t[i] = { ...t[i], w }; espinhos++; }
if (!espinhos) throw new Error('nenhum espinho nas costas');

limparMalhas(root);
const pintura = folha && doc.createTexture('folha').setMimeType('image/webp').setImage(readFileSync(path.join(dir, 'folhas/septico.webp')));
const { grava, resumo } = await criarGravador({ doc, skin, pintura, pai: joints[0].getParentNode() || scene, blocos: ['corpo', 'cinturao', 'tanga', 'placas', 'cravos'] });
const COR = { principal: '#444c3a', junta: '#54413c', sombra: '#141218', tinta: '#0b0c13', olho: '#f4ff5a' }, ACO = '#2b2c2e';
const zonas = (tris, cor) => Object.fromEntries(Object.keys(COR).map((z) => [z, { tris: tris.filter((t) => t.zona === z), cor: (z === 'principal' && cor) || COR[z] }]).filter(([, z]) => z.tris.length));
const peca = (id, rotulo) => grava('corpo', id, rotulo, zonas(corpo.filter((t) => t.peca === id)));
peca('cabeca', 'Cabeça'); peca('tronco', 'Tronco'); peca('quadril', 'Quadril');
for (const [s, o, a] of [['E', 'esquerdo', 'esquerda'], ['D', 'direito', 'direita']]) {
  peca('braco' + s, 'Braço ' + o); peca('antebraco' + s, 'Antebraço ' + o); peca('mao' + s, 'Mão ' + a);
  peca('coxa' + s, 'Coxa ' + a); peca('canela' + s, 'Canela ' + a); peca('pe' + s, 'Pé ' + o);
}
grava('tracos', 'corpo', 'Traço', zonas(tracos.filter((t) => t.peca === 'tracos'))); // linhas de tinta entre os blocos do corpo
const equipa = (slot, opcao, rotulo, cor, extras) => grava(slot, opcao, rotulo, zonas([...equipamento, ...tracos].filter((t) => t.peca === slot), cor), extras);
grava('fendas', 'olhos', 'Olhos', zonas(olhos)); // acesos na cor da energia
equipa('cinturao', 'aco', 'Cinto de aço', ACO); equipa('tanga', 'tasseta', 'Tasseta em camadas', ACO); equipa('placas', 'saiote', 'Saiote triplo', ACO); equipa('cravos', 'cristais', 'Cristais ácidos', '#898e36', { pele: 'rosto' });

scene.setExtras({ pose: POSE, fosco: true, garra: 'RightHandIndex4' }); // a pose da folha de referência: parado, no menu; e a ponta da garra, que é quem bate
limparDados(root); root.listAnimations()[0].setName('Guarda');
root.getAsset().copyright = 'Animated Character Base por J-Toastie; esqueleto e animação; corpo Séptico em blocos novo';
await io.write(path.join(dir, 'personagem-septico.glb'), doc);
console.log(resumo.join('\n')); console.log('Séptico:', corpo.length + equipamento.length, 'faces e', tracos.length, 'de traço');
