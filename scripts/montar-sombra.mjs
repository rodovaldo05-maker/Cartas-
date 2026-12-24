// Monta o Guerreiro das Sombras (corpo-sombra.mjs) no mesmo esqueleto Mixamo, com ossos a mais para o saiote, o pano da frente, as tassetas, a arma da mão direita e o escudo.
// Uso: npm run personagem:modelo  →  assets/personagem/personagem-sombra.glb
import { NodeIO } from '@gltf-transform/core';
import * as T from 'three';
import { ajustarOssos, armas, corpoSombra, POSE } from './corpo-sombra.mjs';
import { criarGravador, gravarEsqueleto, limparDados, limparMalhas } from './glb-blocos.mjs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../assets/personagem'), io = new NodeIO();
const doc = await io.read(path.join(dir, 'personagem-base.glb')), root = doc.getRoot(), scene = root.listScenes()[0], skin = root.listSkins()[0], CX = 0.01;
const no = (n) => root.listNodes().find((q) => q.getName() === n);
ajustarOssos(root, doc, skin);
const joints = skin.listJoints(), J = Object.fromEntries(joints.map((j, i) => [j.getName().replace('mixamorig:', ''), i])), troca = gravarEsqueleto(skin);
const onde = (n) => new T.Vector3(...no('mixamorig:Left' + n).getWorldTranslation());
const { corpo, equipamento, tracos } = corpoSombra({ J, CX, onde, troca });

limparMalhas(root);
const EQUIPA = [['capuz', 'manto', 'Capuz do véu', 'pano'], ['ombreiras', 'aro', 'Ombreiras de aro', true], ['cinturao', 'vertice', 'Cinto em V', true], ['placas', 'tassetas', 'Tassetas em lamelas', true], ['tabardo', 'estandarte', 'Panos do véu', 'pano'], ['saiote', 'rasgado', 'Saiote de sombra', 'pano'], ['joelheiras', 'bloco', 'Joelheiras em V', true], ['espada', 'sombra', 'Espada de sombra', true], ['escudo', 'sombra', 'Escudo de sombra', true], ['machado', 'sombra', 'Machado de sombra', true]];
const { grava, resumo } = await criarGravador({ doc, skin, pai: joints[0].getParentNode() || scene, blocos: ['corpo', ...EQUIPA.map((e) => e[0])] });
const COR = { principal: '#5c5d66', tinta: '#0b0c13' };
const zonas = (tris, cor) => Object.fromEntries(Object.keys(COR).map((z) => [z, { tris: tris.filter((t) => t.zona === z), cor: (z === 'principal' && cor) || COR[z] }]).filter(([, z]) => z.tris.length));
const peca = (id, rotulo) => grava('corpo', id, rotulo, zonas(corpo.filter((t) => t.peca === id)));
peca('cabeca', 'Cabeça'); peca('tronco', 'Tronco'); peca('quadril', 'Quadril');
for (const [s, o, a] of [['E', 'esquerdo', 'esquerda'], ['D', 'direito', 'direita']]) {
  peca('braco' + s, 'Braço ' + o); peca('antebraco' + s, 'Antebraço ' + o); peca('mao' + s, 'Mão ' + a);
  peca('coxa' + s, 'Coxa ' + a); peca('canela' + s, 'Canela ' + a); peca('pe' + s, 'Pé ' + o);
}
grava('tracos', 'corpo', 'Traço', zonas(tracos.filter((t) => t.peca === 'tracos'))); // linhas de tinta entre os blocos do corpo
for (const [slot, opcao, rotulo, pele] of EQUIPA) grava(slot, opcao, rotulo, zonas([...equipamento, ...tracos].filter((t) => t.peca === slot)), pele ? { pele } : {});
const soltas = [...new Set(corpo.map((t) => t.peca))].filter((p) => !/^(cabeca|tronco|quadril|(braco|antebraco|mao|coxa|canela|pe)[ED])$/.test(p)); if (soltas.length) throw new Error('peças sem dono: ' + soltas);

/** `pose`: parado no menu, como na folha. `imperio`: matéria do corpo; 'aco' = as molduras brilham frias, em vez de douradas. `kits`: medidas das armas, a partir da mão direita, em metros. */
scene.setExtras({ pose: POSE, imperio: 'aco', kits: armas });
limparDados(root); root.listAnimations()[0].setName('Guarda');
root.getAsset().copyright = 'Animated Character Base por J-Toastie; esqueleto e animação; corpo Guerreiro das Sombras em blocos novo';
await io.write(path.join(dir, 'personagem-sombra.glb'), doc);
console.log(resumo.join('\n')); console.log('Sombra:', corpo.length + equipamento.length, 'faces e', tracos.length, 'de traço');
