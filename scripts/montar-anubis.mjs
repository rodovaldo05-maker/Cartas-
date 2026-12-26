// Monta Anúbis, o traje do Lobisomem (corpo-anubis.mjs), no mesmo esqueleto Mixamo, com ossos a mais para a mandíbula, as orelhas, os brincos, as abas e a nuca do nemes, o pano central, o saiote e o bastão.
// Uso: npm run personagem:modelo  →  assets/personagem/personagem-anubis.glb
import { NodeIO } from '@gltf-transform/core';
import * as T from 'three';
import { ajustarOssos, corpoAnubis, lanca, POSE } from './corpo-anubis.mjs';
import { criarGravador, gravarEsqueleto, limparDados, limparMalhas } from './glb-blocos.mjs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../assets/personagem'), io = new NodeIO();
const doc = await io.read(path.join(dir, 'personagem-base.glb')), root = doc.getRoot(), scene = root.listScenes()[0], skin = root.listSkins()[0], CX = 0.01;
const no = (n) => root.listNodes().find((q) => q.getName() === n);
ajustarOssos(root, doc, skin);
const joints = skin.listJoints(), J = Object.fromEntries(joints.map((j, i) => [j.getName().replace('mixamorig:', ''), i])), troca = gravarEsqueleto(skin);
const onde = (n) => new T.Vector3(...no('mixamorig:Left' + n).getWorldTranslation());
const { corpo, equipamento, tracos } = corpoAnubis({ J, CX, onde, troca });

limparMalhas(root);
const EQUIPA = [['nemes', 'listrado', 'Nemes real', true], ['colar', 'wesekh', 'Colar wesekh', 'rosto'], ['ombreira', 'escaravelho', 'Ombreira da gema', 'rosto'], ['bracal', 'folha', 'Braçal da gema', 'rosto'], ['faixas', 'mumia', 'Faixas de múmia', 'junta'], ['cinturao', 'losango', 'Cinturão da gema', 'rosto'], ['saiote', 'linho', 'Saiote de linho', true], ['tabardo', 'ankh', 'Pano do ankh', true], ['grevas', 'losango', 'Caneleiras de ouro', 'rosto'], ['lanca', 'tahtib', 'Bastão de Ma\'at', true]];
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
for (const [slot, opcao, rotulo, pele] of EQUIPA) grava(slot, opcao, rotulo, zonas([...equipamento, ...tracos].filter((t) => t.peca === slot)), { pele });
const soltas = [...new Set(corpo.map((t) => t.peca))].filter((p) => !/^(cabeca|tronco|quadril|(braco|antebraco|mao|coxa|canela|pe)[ED]|fendas)$/.test(p)); if (soltas.length) throw new Error('peças sem dono: ' + soltas);

/** `pose`: parado no menu, como na folha. `imperio`: matéria do corpo. `lanca`: medidas da lança a partir da mão esquerda, em metros. */
scene.setExtras({ pose: POSE, imperio: true, lanca });
limparDados(root); root.listAnimations()[0].setName('Guarda');
root.getAsset().copyright = 'Animated Character Base por J-Toastie; esqueleto e animação; corpo de Anúbis em blocos novo';
await io.write(path.join(dir, 'personagem-anubis.glb'), doc);
console.log(resumo.join('\n')); console.log('Anúbis:', corpo.length + equipamento.length, 'faces e', tracos.length, 'de traço');
