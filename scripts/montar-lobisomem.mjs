// Monta a variante Lobisomem Espectral: corpo de lobo (corpo-lobisomem.mjs) no mesmo esqueleto Mixamo, com ossos a mais para a mandíbula, as orelhas, a juba, a coleira com a corrente e a cauda.
// Uso: npm run personagem:modelo  →  assets/personagem/personagem-lobisomem.glb
import { NodeIO } from '@gltf-transform/core';
import { ajustarOssos, corpoLobisomem, POSE } from './corpo-lobisomem.mjs';
import { criarGravador, gravarEsqueleto, limparDados, limparMalhas } from './glb-blocos.mjs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../assets/personagem'), io = new NodeIO();
const doc = await io.read(path.join(dir, 'personagem-base.glb')), root = doc.getRoot(), scene = root.listScenes()[0], skin = root.listSkins()[0], CX = 0.01;
ajustarOssos(root, doc, skin);
const joints = skin.listJoints(), J = Object.fromEntries(joints.map((j, i) => [j.getName().replace('mixamorig:', ''), i])), troca = gravarEsqueleto(skin);
const { corpo, equipamento, tracos } = corpoLobisomem({ J, CX, troca });

/** Tamanho da cabeça no corpo: ela foi esculpida grande, no estudo, e entra na proporção da folha pelo osso. Orelhas, mandíbula, máscaras e enfeites da cabeça vão junto; a coleira aperta um pouco para acompanhar. */
const TAMANHO = { Head: 0.78, LeftOrelha: 1.12, RightOrelha: 1.12, Coleira: 0.9 };
for (const [n, e] of Object.entries(TAMANHO)) joints[J[n]].setScale([e, e, e]);

limparMalhas(root);
const EQUIPA = [['mascara', 'nucleo', 'Máscara do Núcleo'], ['mascara', 'elmo', 'Elmo do Núcleo'], ['mascara', 'cranio', 'Crânio de lobo'], ['mascara', 'lua', 'Máscara de prata'], ['mascara', 'rubra', 'Máscara rubra'], ['coleira', 'espinhos', 'Coleira de espinhos'], ['algemas', 'jade', 'Algemas de jade'], ['cinto', 'tanga', 'Cinto e tanga'], ['tornozeleiras', 'bronze', 'Tornozeleiras de bronze']];
const { grava, resumo } = await criarGravador({ doc, skin, pai: joints[0].getParentNode() || scene, blocos: ['corpo', 'cara', 'pelame', 'crista', ...EQUIPA.map((e) => e[0])] });
const COR = { principal: '#4a4460', nucleo: '#3fe6ea', detalhe: '#56728c', tinta: '#0b0c13' }, PECA = { elmo: 'elmo', cranio: 'mcranio', lua: 'mlua', rubra: 'mrubra' }, DE = { cranio: '#d6c9bb', lua: '#8890b0', rubra: '#a02c38', algemas: '#7fb3a8', tornozeleiras: '#998058' }, DETALHE = { rubra: '#e0b356', tornozeleiras: '#1f7a80', mascara: '#2f8a90' };
const zonas = (tris, cor, detalhe) => Object.fromEntries(Object.keys(COR).map((z) => [z, { tris: tris.filter((t) => t.zona === z), cor: (z === 'principal' && cor) || (z === 'detalhe' && detalhe) || COR[z] }]).filter(([, z]) => z.tris.length));
for (const [id, rotulo] of [['cara', 'Cara'], ['pelame', 'Orelhas e topete'], ['crista', 'Alto da juba']]) grava(id, 'lobo', rotulo, zonas([...corpo, ...tracos].filter((t) => t.peca === id)), { pele: true }); // saem de cena quando a máscara cobre
const peca = (id, rotulo) => grava('corpo', id, rotulo, zonas(corpo.filter((t) => t.peca === id)));
peca('cabeca', 'Cabeça');  peca('tronco', 'Tronco'); peca('quadril', 'Quadril'); peca('cauda', 'Cauda');
for (const [s, o, a] of [['E', 'esquerdo', 'esquerda'], ['D', 'direito', 'direita']]) {
  peca('braco' + s, 'Braço ' + o); peca('antebraco' + s, 'Antebraço ' + o); peca('mao' + s, 'Mão ' + a);
  peca('coxa' + s, 'Coxa ' + a); peca('canela' + s, 'Canela ' + a); peca('pe' + s, 'Pé ' + o);
}
grava('tracos', 'corpo', 'Traço', zonas(tracos.filter((t) => t.peca === 'tracos'))); // linhas de tinta entre os blocos do corpo
for (const [slot, opcao, rotulo] of EQUIPA) grava(slot, opcao, rotulo, zonas([...equipamento, ...tracos].filter((t) => t.peca === (PECA[opcao] || slot)), DE[opcao] || DE[slot], DETALHE[opcao] || DETALHE[slot]), slot === 'algemas' ? {} : { ...(!DE[opcao] && { pele: 'rosto' }), ...(slot === 'mascara' && { tapa: opcao === 'elmo' ? ['cara', 'pelame', 'crista', 'orelhas'] : ['cara'] }) });

/** `pose`: parado no menu, como na folha. `pelo`: matéria do corpo. */
scene.setExtras({ pose: POSE, pelo: true });
limparDados(root); root.listAnimations()[0].setName('Guarda');
root.getAsset().copyright = 'Animated Character Base por J-Toastie; esqueleto e animação; corpo Lobisomem Espectral em blocos novo';
await io.write(path.join(dir, 'personagem-lobisomem.glb'), doc);
console.log(resumo.join('\n')); console.log('Lobisomem:', corpo.length + equipamento.length, 'faces e', tracos.length, 'de traço');
