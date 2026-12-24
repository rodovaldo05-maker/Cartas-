// Monta a variante Autômato de Vapor: corpo de latão (corpo-automato.mjs) no mesmo esqueleto Mixamo, com ossos a mais para as engrenagens, a agulha do manômetro e os escapamentos.
// Uso: npm run personagem:modelo  →  assets/personagem/personagem-automato.glb
import { NodeIO } from '@gltf-transform/core';
import * as T from 'three';
import { ajustarOssos, BOCAS, corpoAutomato, POSE } from './corpo-automato.mjs';
import { criarGravador, gravarEsqueleto, limparDados, limparMalhas } from './glb-blocos.mjs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../assets/personagem'), io = new NodeIO();
const doc = await io.read(path.join(dir, 'personagem-base.glb')), root = doc.getRoot(), scene = root.listScenes()[0], skin = root.listSkins()[0], CX = 0.01;
const V = (x, y, z) => new T.Vector3(x, y, z), no = (n) => root.listNodes().find((q) => q.getName() === n);
const rodas = ajustarOssos(root, doc, skin);
const joints = skin.listJoints(), J = Object.fromEntries(joints.map((j, i) => [j.getName().replace('mixamorig:', ''), i])), troca = gravarEsqueleto(skin);
const onde = (n) => V(...no('mixamorig:Left' + n).getWorldTranslation());
const { corpo, equipamento, tracos, luzes } = corpoAutomato({ J, CX, onde, troca });

limparMalhas(root);
const { grava, resumo } = await criarGravador({ doc, skin, pai: joints[0].getParentNode() || scene, blocos: ['corpo', 'fendas', 'engrenagens', 'canos', 'alcas'] });
const COR = { principal: '#8f6a38', junta: '#35353a', metal: '#8f6a38', olho: '#ffb648', tinta: '#0b0c13' }, COURO = '#6a3a2c';
const zonas = (tris, cor) => Object.fromEntries(Object.keys(COR).map((z) => [z, { tris: tris.filter((t) => t.zona === z), cor: (z === 'principal' && cor) || COR[z] }]).filter(([, z]) => z.tris.length));
const peca = (id, rotulo) => grava('corpo', id, rotulo, zonas(corpo.filter((t) => t.peca === id)));
peca('cabeca', 'Cabeça'); peca('tronco', 'Tronco'); peca('quadril', 'Quadril');
for (const [s, o, a] of [['E', 'esquerdo', 'esquerda'], ['D', 'direito', 'direita']]) {
  peca('braco' + s, 'Braço ' + o); peca('antebraco' + s, 'Antebraço ' + o); peca('mao' + s, 'Mão ' + a);
  peca('coxa' + s, 'Coxa ' + a); peca('canela' + s, 'Canela ' + a); peca('pe' + s, 'Pé ' + o);
}
grava('tracos', 'corpo', 'Traço', zonas(tracos.filter((t) => t.peca === 'tracos'))); // linhas de tinta entre os blocos do corpo
grava('fendas', 'luzes', 'Olhos e manômetros', zonas(luzes)); // acesos na cor da energia
const equipa = (slot, opcao, rotulo, cor, extras) => grava(slot, opcao, rotulo, zonas([...equipamento, ...tracos].filter((t) => t.peca === slot), cor), extras);
equipa('canos', 'escapamentos', 'Escapamentos', null, { pele: true }); equipa('engrenagens', 'dentadas', 'Engrenagens', null, { pele: true }); equipa('alcas', 'couro', 'Alças de couro', COURO);

/** `pose`: parado no menu, como na folha. `rodas`: eixo e velocidade de cada engrenagem. `bocas`: por onde sai o vapor. `patina`: manchas de azinhavre e cobre. */
scene.setExtras({ pose: POSE, rodas, bocas: BOCAS, patina: true });
limparDados(root); root.listAnimations()[0].setName('Guarda');
root.getAsset().copyright = 'Animated Character Base por J-Toastie; esqueleto e animação; corpo Autômato de Vapor em blocos novo';
await io.write(path.join(dir, 'personagem-automato.glb'), doc);
console.log(resumo.join('\n')); console.log('Autômato:', corpo.length + equipamento.length, 'faces e', tracos.length, 'de traço');
