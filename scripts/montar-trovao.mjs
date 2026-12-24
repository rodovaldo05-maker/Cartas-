// Monta o Punho do Trovão Negro (corpo-trovao.mjs) no mesmo esqueleto Mixamo, com ossos a mais para a capa, o tabardo, as tassetas e a crista.
// Uso: npm run personagem:modelo  →  assets/personagem/personagem-trovao.glb
import { NodeIO } from '@gltf-transform/core';
import * as T from 'three';
import { ajustarOssos, corpoTrovao, POSE } from './corpo-trovao.mjs';
import { criarGravador, gravarEsqueleto, limparDados, limparMalhas } from './glb-blocos.mjs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../assets/personagem'), io = new NodeIO();
const doc = await io.read(path.join(dir, 'personagem-base.glb')), root = doc.getRoot(), scene = root.listScenes()[0], skin = root.listSkins()[0], CX = 0.01;
const no = (n) => root.listNodes().find((q) => q.getName() === n);
ajustarOssos(root, doc, skin);
const joints = skin.listJoints(), J = Object.fromEntries(joints.map((j, i) => [j.getName().replace('mixamorig:', ''), i])), troca = gravarEsqueleto(skin);
const onde = (n) => new T.Vector3(...no('mixamorig:Left' + n).getWorldTranslation());
const { corpo, equipamento, tracos } = corpoTrovao({ J, CX, onde, troca });

limparMalhas(root);
const EQUIPA = [['crina', 'laminas', 'Crista de lâminas', 'pano'], ['ombreira', 'caveira', 'Caveira do ombro', true], ['cinturao', 'adaga', 'Adaga do cinto', true], ['placas', 'tassetas', 'Tassetas', true], ['tabardo', 'chamas', 'Tabardo de chamas', 'pano'], ['capa', 'rasgada', 'Capa rasgada', 'pano'], ['joelheiras', 'cunha', 'Joelheiras em cunha', true]];
const { grava, resumo } = await criarGravador({ doc, skin, pai: joints[0].getParentNode() || scene, blocos: ['corpo', ...EQUIPA.map((e) => e[0])] });
const COR = { principal: '#77777a', tinta: '#0b0c13' }, tudo = [...corpo, ...equipamento];
const zonas = (tris, cor) => Object.fromEntries(Object.keys(COR).map((z) => [z, { tris: tris.filter((t) => t.zona === z), cor: (z === 'principal' && cor) || COR[z] }]).filter(([, z]) => z.tris.length));
const peca = (id, rotulo) => grava('corpo', id, rotulo, zonas(corpo.filter((t) => t.peca === id)));
peca('cabeca', 'Cabeça'); peca('tronco', 'Tronco'); peca('quadril', 'Quadril');
for (const [s, o, a] of [['E', 'esquerdo', 'esquerda'], ['D', 'direito', 'direita']]) {
  peca('braco' + s, 'Braço ' + o); peca('antebraco' + s, 'Antebraço ' + o); peca('mao' + s, 'Mão ' + a);
  peca('coxa' + s, 'Coxa ' + a); peca('canela' + s, 'Canela ' + a); peca('pe' + s, 'Pé ' + o);
}
grava('tracos', 'corpo', 'Traço', zonas(tracos.filter((t) => t.peca === 'tracos'))); // linhas de tinta entre os blocos do corpo
grava('fendas', 'corpo', 'Veias de raio', zonas(tudo.filter((t) => t.peca === 'fendas')));
for (const [slot, opcao, rotulo, pele] of EQUIPA) grava(slot, opcao, rotulo, zonas([...equipamento, ...tracos].filter((t) => t.peca === slot)), pele ? { pele } : {});
const soltas = [...new Set(corpo.map((t) => t.peca))].filter((p) => !/^(cabeca|tronco|quadril|(braco|antebraco|mao|coxa|canela|pe)[ED]|fendas)$/.test(p)); if (soltas.length) throw new Error('peças sem dono: ' + soltas);

/** `pose`: parado no menu, como na folha. `imperio`: matéria do corpo; 'aco' = as molduras brilham frias, em vez de douradas. */
scene.setExtras({ pose: POSE, imperio: 'aco' });
limparDados(root); root.listAnimations()[0].setName('Guarda');
root.getAsset().copyright = 'Animated Character Base por J-Toastie; esqueleto e animação; corpo Punho do Trovão Negro em blocos novo';
await io.write(path.join(dir, 'personagem-trovao.glb'), doc);
console.log(resumo.join('\n')); console.log('Trovão:', corpo.length + equipamento.length, 'faces e', tracos.length, 'de traço');
