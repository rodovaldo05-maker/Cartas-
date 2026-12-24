// Monta a variante Vanguarda: armadura de aço (corpo-vanguarda.mjs) no mesmo esqueleto Mixamo, com o escudo e o equipamento em peças separadas.
// Uso: npm run personagem:modelo  →  assets/personagem/personagem-vanguarda.glb
import { NodeIO } from '@gltf-transform/core';
import * as T from 'three';
import { ajustarOssos, corpoVanguarda, POSE } from './corpo-vanguarda.mjs';
import { criarGravador, gravarEsqueleto, limparDados, limparMalhas } from './glb-blocos.mjs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../assets/personagem'), io = new NodeIO();
const doc = await io.read(path.join(dir, 'personagem-base.glb')), root = doc.getRoot(), scene = root.listScenes()[0], skin = root.listSkins()[0], CX = 0.01;
const V = (x, y, z) => new T.Vector3(x, y, z), no = (n) => root.listNodes().find((q) => q.getName() === n);
ajustarOssos(root);
const joints = skin.listJoints(), J = Object.fromEntries(joints.map((j, i) => [j.getName().replace('mixamorig:', ''), i])), troca = gravarEsqueleto(skin);
const onde = (n) => V(...no('mixamorig:Left' + n).getWorldTranslation());
const { corpo, equipamento, tracos } = corpoVanguarda({ J, CX, onde, troca });

limparMalhas(root);
const { grava, resumo } = await criarGravador({ doc, skin, pai: joints[0].getParentNode() || scene, blocos: ['corpo', 'escudo', 'cinturao', 'placas', 'frisos', 'joelheiras'] });
const COR = { principal: '#435265', junta: '#34312d', tinta: '#0b0c13' }, BRONZE = '#715b48';
const zonas = (tris, cores = COR) => Object.fromEntries(Object.keys(COR).map((z) => [z, { tris: tris.filter((t) => t.zona === z), cor: cores[z] }]).filter(([, z]) => z.tris.length));
const peca = (id, rotulo) => grava('corpo', id, rotulo, zonas(corpo.filter((t) => t.peca === id)));
peca('cabeca', 'Cabeça'); peca('tronco', 'Tronco'); peca('quadril', 'Quadril');
for (const [s, o, a] of [['E', 'esquerdo', 'esquerda'], ['D', 'direito', 'direita']]) {
  peca('braco' + s, 'Braço ' + o); peca('antebraco' + s, 'Antebraço ' + o); peca('mao' + s, 'Mão ' + a);
  peca('coxa' + s, 'Coxa ' + a); peca('canela' + s, 'Canela ' + a); peca('pe' + s, 'Pé ' + o);
}
grava('tracos', 'corpo', 'Traço', zonas(tracos.filter((t) => t.peca === 'tracos'))); // linhas de tinta entre os blocos do corpo
/** Nas peças de aço a cor própria pinta a chapa; nas que são só de bronze, pinta o bronze. */
const equipa = (slot, opcao, rotulo, bronze = false) => {
  const tris = [...equipamento, ...tracos].filter((t) => t.peca === slot); if (bronze) for (const t of tris) for (const v of t) if (v.mix) v.mix = [0, ...v.mix.slice(1)];
  return grava(slot, opcao, rotulo, zonas(tris, bronze ? { ...COR, principal: BRONZE } : COR), { pele: bronze ? 'rosto' : true });
};
equipa('escudo', 'torre', 'Escudo'); equipa('placas', 'tassetas', 'Tassetas com moldura');
equipa('frisos', 'bronze', 'Arcos e parafusos', true); equipa('cinturao', 'fivelas', 'Cinto com fivelas', true); equipa('joelheiras', 'facetadas', 'Joelheiras facetadas', true);

scene.setExtras({ pose: POSE, fosco: true }); // a pose da folha de referência: parado, no menu
limparDados(root); root.listAnimations()[0].setName('Guarda');
root.getAsset().copyright = 'Animated Character Base por J-Toastie; esqueleto e animação; corpo Vanguarda em blocos novo';
await io.write(path.join(dir, 'personagem-vanguarda.glb'), doc);
console.log(resumo.join('\n')); console.log('Vanguarda:', corpo.length + equipamento.length, 'faces e', tracos.length, 'de traço');
