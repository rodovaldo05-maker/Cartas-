// Monta o corpo de madeira (Cerne): blocos de corpo-blocos.mjs presos ao esqueleto Mixamo, com a animação do modelo base.
// As peças de vestir não estão no arquivo: são montadas pelo jogo, em src/personagem/enfeites/madeira.js.
// Uso: npm run personagem:modelo  →  assets/personagem/personagem-blocos.glb
import { NodeIO } from '@gltf-transform/core';
import * as T from 'three';
import { ajustarOssos, corpoBlocos } from './corpo-blocos.mjs';
import { criarGravador, gravarEsqueleto, limparDados, limparMalhas } from './glb-blocos.mjs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../assets/personagem');
const io = new NodeIO(), doc = await io.read(path.join(dir, 'personagem-base.glb')), root = doc.getRoot(), scene = root.listScenes()[0], skin = root.listSkins()[0];
ajustarOssos(root);
const joints = skin.listJoints(), J = Object.fromEntries(joints.map((j, i) => [j.getName().replace('mixamorig:', ''), i]));
const CX = 0.01; // o modelo base está deslocado 1 cm do eixo

const troca = gravarEsqueleto(skin); // a pose de descanso
const onde = (n) => new T.Vector3(...root.listNodes().find((q) => q.getName() === 'mixamorig:Left' + n).getWorldTranslation());
const corpo = corpoBlocos({ J, CX, onde, troca });

limparMalhas(root); // tira a malha do modelo base
const { grava, resumo } = await criarGravador({ doc, skin, pai: joints[0].getParentNode() || scene });
const peca = (id, rotulo) => grava('corpo', id, rotulo, { principal: { cor: '#c9a37a', tris: corpo.filter((t) => t.peca === id) } });
peca('cabeca', 'Cabeça'); peca('tronco', 'Tronco'); peca('quadril', 'Quadril');
for (const [s, o, a] of [['E', 'esquerdo', 'esquerda'], ['D', 'direito', 'direita']]) {
  peca('braco' + s, 'Braço ' + o); peca('antebraco' + s, 'Antebraço ' + o); peca('mao' + s, 'Mão ' + a);
  peca('coxa' + s, 'Coxa ' + a); peca('canela' + s, 'Canela ' + a); peca('pe' + s, 'Pé ' + o);
}
grava('fendas', 'energia', 'Fendas de seiva', { brilho: { tris: corpo.fendas, cor: '#35e0ff' } });

limparDados(root);
root.listAnimations()[0].setName('Guarda');
root.getAsset().copyright = 'Animated Character Base por J-Toastie; esqueleto e animação; corpo em blocos novo';
await io.write(path.join(dir, 'personagem-blocos.glb'), doc);
console.log(resumo.join('\n'));
console.log('corpo:', corpo.length, 'faces antes dos cortes');
