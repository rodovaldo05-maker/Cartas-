// Monta a skin Vanguarda Imperial (corpo-imperial.mjs) no mesmo esqueleto Mixamo, com ossos a mais para a capa, o penacho, o saiote, as tassetas, a lança e a corrente dela.
// Uso: npm run personagem:modelo  →  assets/personagem/personagem-imperial.glb
import { NodeIO } from '@gltf-transform/core';
import * as T from 'three';
import { ajustarOssos, corpoImperial, lanca, POSE } from './corpo-imperial.mjs';
import { criarGravador, gravarEsqueleto, limparDados, limparMalhas } from './glb-blocos.mjs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../assets/personagem'), io = new NodeIO();
const doc = await io.read(path.join(dir, 'personagem-base.glb')), root = doc.getRoot(), scene = root.listScenes()[0], skin = root.listSkins()[0], CX = 0.01;
const no = (n) => root.listNodes().find((q) => q.getName() === n);
ajustarOssos(root, doc, skin);
const joints = skin.listJoints(), J = Object.fromEntries(joints.map((j, i) => [j.getName().replace('mixamorig:', ''), i])), troca = gravarEsqueleto(skin);
const onde = (n) => new T.Vector3(...no('mixamorig:Left' + n).getWorldTranslation());
const { corpo, equipamento, tracos } = corpoImperial({ J, CX, onde, troca });

limparMalhas(root);
const EQUIPA = [['ombreiras', 'leao', 'Leão e asa', 'rosto'], ['placas', 'tassetas', 'Tassetas de ouro', true], ['cinturao', 'leao', 'Cinto do leão', 'junta'], ['saiote', 'tiras', 'Saiote de tiras', 'junta'], ['joelheiras', 'leoes', 'Joelheiras de leão', 'rosto'], ['penacho', 'leque', 'Penacho rubro', 'pano'], ['capa', 'imperial', 'Capa imperial', 'pano'], ['lanca', 'imperial', 'Lança do Império', true]];
const { grava, resumo } = await criarGravador({ doc, skin, pai: joints[0].getParentNode() || scene, blocos: ['corpo', ...EQUIPA.map((e) => e[0])] });
const COR = { principal: '#3a3c42', tinta: '#0b0c13' }, tudo = [...corpo, ...equipamento];
const zonas = (tris, cor) => Object.fromEntries(Object.keys(COR).map((z) => [z, { tris: tris.filter((t) => t.zona === z), cor: (z === 'principal' && cor) || COR[z] }]).filter(([, z]) => z.tris.length));
const peca = (id, rotulo) => grava('corpo', id, rotulo, zonas(corpo.filter((t) => t.peca === id)));
peca('cabeca', 'Cabeça'); peca('tronco', 'Tronco'); peca('quadril', 'Quadril');
for (const [s, o, a] of [['E', 'esquerdo', 'esquerda'], ['D', 'direito', 'direita']]) {
  peca('braco' + s, 'Braço ' + o); peca('antebraco' + s, 'Antebraço ' + o); peca('mao' + s, 'Mão ' + a);
  peca('coxa' + s, 'Coxa ' + a); peca('canela' + s, 'Canela ' + a); peca('pe' + s, 'Pé ' + o);
}
grava('tracos', 'corpo', 'Traço', zonas(tracos.filter((t) => t.peca === 'tracos'))); // linhas de tinta entre os blocos do corpo
grava('fendas', 'corpo', 'Runas e fendas', zonas(tudo.filter((t) => t.peca === 'fendas')));
for (const [slot, opcao, rotulo, pele] of EQUIPA) grava(slot, opcao, rotulo, zonas([...equipamento, ...tracos].filter((t) => t.peca === slot)), { pele });
const soltas = [...new Set(corpo.map((t) => t.peca))].filter((p) => !/^(cabeca|tronco|quadril|(braco|antebraco|mao|coxa|canela|pe)[ED]|fendas)$/.test(p)); if (soltas.length) throw new Error('peças sem dono: ' + soltas);

/** `pose`: parado no menu, como na folha. `imperio`: matéria do corpo. `lanca`: medidas da lança a partir da mão esquerda, em metros. */
scene.setExtras({ pose: POSE, imperio: true, lanca });
limparDados(root); root.listAnimations()[0].setName('Guarda');
root.getAsset().copyright = 'Animated Character Base por J-Toastie; esqueleto e animação; corpo Vanguarda Imperial em blocos novo';
await io.write(path.join(dir, 'personagem-imperial.glb'), doc);
console.log(resumo.join('\n')); console.log('Imperial:', corpo.length + equipamento.length, 'faces e', tracos.length, 'de traço');
