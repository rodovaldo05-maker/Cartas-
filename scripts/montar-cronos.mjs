// Monta o Don Cronos (corpo-cronos.mjs) no mesmo esqueleto Mixamo, com ossos a mais para o sobretudo, a gravata, o chapéu, os pistões, os discos que giram e o charuto.
// Uso: npm run personagem:modelo  →  assets/personagem/personagem-cronos.glb
import { NodeIO } from '@gltf-transform/core';
import * as T from 'three';
import { ajustarOssos, BOCAS, PONTAS, corpoCronos, POSE } from './corpo-cronos.mjs';
import { criarGravador, gravarEsqueleto, limparDados, limparMalhas } from './glb-blocos.mjs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../assets/personagem'), io = new NodeIO();
const doc = await io.read(path.join(dir, 'personagem-base.glb')), root = doc.getRoot(), scene = root.listScenes()[0], skin = root.listSkins()[0], CX = 0.01;
const no = (n) => root.listNodes().find((q) => q.getName() === n);
const rodas = ajustarOssos(root, doc, skin);
const joints = skin.listJoints(), J = Object.fromEntries(joints.map((j, i) => [j.getName().replace('mixamorig:', ''), i])), troca = gravarEsqueleto(skin);
const onde = (n) => new T.Vector3(...no('mixamorig:Left' + n).getWorldTranslation());
const { corpo, equipamento, tracos, luzes } = corpoCronos({ J, CX, onde, troca });

limparMalhas(root);
const EQUIPA = [['chapeu', 'fedora', 'Fedora', 'pano'], ['ombreiras', 'basalto', 'Ombreiras de basalto', true], ['sobretudo', 'alfaiate', 'Sobretudo de alta-costura', 'pano'], ['gravata', 'seda', 'Gravata de seda', 'pano'], ['charuto', 'brasa', 'Charuto', true]];
const { grava, resumo } = await criarGravador({ doc, skin, pai: joints[0].getParentNode() || scene, blocos: ['corpo', 'fendas', ...EQUIPA.map((e) => e[0])] });
const COR = { principal: '#4a474b', olho: '#ffa53a', tinta: '#0b0c13' };
const zonas = (tris, cor) => Object.fromEntries(Object.keys(COR).map((z) => [z, { tris: tris.filter((t) => t.zona === z), cor: (z === 'principal' && cor) || COR[z] }]).filter(([, z]) => z.tris.length));
const peca = (id, rotulo) => grava('corpo', id, rotulo, zonas(corpo.filter((t) => t.peca === id)));
peca('cabeca', 'Cabeça'); peca('tronco', 'Tronco'); peca('quadril', 'Quadril');
for (const [s, o, a] of [['E', 'esquerdo', 'esquerda'], ['D', 'direito', 'direita']]) {
  peca('braco' + s, 'Braço ' + o); peca('antebraco' + s, 'Antebraço ' + o); peca('mao' + s, 'Mão ' + a);
  peca('coxa' + s, 'Coxa ' + a); peca('canela' + s, 'Canela ' + a); peca('pe' + s, 'Pé ' + o);
}
grava('tracos', 'corpo', 'Traço', zonas(tracos.filter((t) => t.peca === 'tracos'))); // linhas de tinta entre os blocos do corpo
grava('fendas', 'luzes', 'Olhos', zonas(luzes)); // acesos na cor da energia
for (const [slot, opcao, rotulo, pele] of EQUIPA) grava(slot, opcao, rotulo, zonas([...equipamento, ...tracos].filter((t) => t.peca === slot)), pele ? { pele } : {});
const soltas = [...new Set(corpo.map((t) => t.peca))].filter((p) => !/^(cabeca|tronco|quadril|(braco|antebraco|mao|coxa|canela|pe)[ED])$/.test(p)); if (soltas.length) throw new Error('peças sem dono: ' + soltas);

/** `pose`: parado no menu. `imperio: 'terno'`: matéria do corpo (materiais.js, TERNO). `rodas`: eixo e velocidade dos discos. `bocas`: por onde sai a fumaça. `charuto`: as duas pontas dele, a partir do osso. */
scene.setExtras({ pose: POSE, imperio: 'terno', rodas, bocas: BOCAS, charuto: PONTAS });
limparDados(root); root.listAnimations()[0].setName('Guarda');
root.getAsset().copyright = 'Animated Character Base por J-Toastie; esqueleto e animação; corpo Don Cronos em blocos novo';
await io.write(path.join(dir, 'personagem-cronos.glb'), doc);
console.log(resumo.join('\n')); console.log('Cronos:', corpo.length + equipamento.length, 'faces e', tracos.length, 'de traço');
