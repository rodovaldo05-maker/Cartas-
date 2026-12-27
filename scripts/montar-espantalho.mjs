// Monta o Espantalho das Cinzas, o traje do Cerne (corpo-espantalho.mjs), no mesmo esqueleto Mixamo, com ossos a mais para o queixo, a cartola e as quatro bordas da aba, a palha, as pontas de corda, o saiote e a capa.
// Uso: npm run personagem:modelo  →  assets/personagem/personagem-espantalho.glb
// A pintura vem das folhas de referência (scripts/folha-espantalho.py); com FOLHA=arquivo, só grava as faces para ela ser refeita.
import { NodeIO } from '@gltf-transform/core';
import * as T from 'three';
import { ajustarOssos, corpoEspantalho, POSE } from './corpo-espantalho.mjs';
import { criarGravador, gravarEsqueleto, limparDados, limparMalhas } from './glb-blocos.mjs';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../assets/personagem'), io = new NodeIO();
const doc = await io.read(path.join(dir, 'personagem-base.glb')), root = doc.getRoot(), scene = root.listScenes()[0], skin = root.listSkins()[0], CX = 0.01;
const no = (n) => root.listNodes().find((q) => q.getName() === n);
ajustarOssos(root, doc, skin);
const joints = skin.listJoints(), J = Object.fromEntries(joints.map((j, i) => [j.getName().replace('mixamorig:', ''), i])), troca = gravarEsqueleto(skin);
const onde = (n) => new T.Vector3(...no('mixamorig:Left' + n).getWorldTranslation()), mapa = path.join(dir, 'folhas/espantalho.json'), folha = !process.env.FOLHA && existsSync(mapa) ? JSON.parse(readFileSync(mapa, 'utf8')) : null;
const { corpo, equipamento, tracos } = corpoEspantalho({ J, CX, onde, troca, folha });
if (process.env.FOLHA) process.exit(0);

limparMalhas(root);
const EQUIPA = [['cartola', 'chifres', 'Cartola de chifres'], ['colar', 'estopa', 'Gola de estopa e nó'], ['cruz', 'corda', 'Cordas cruzadas'], ['ombreira', 'espigoes', 'Ombreira de espigões'], ['bracal', 'tabuas', 'Braçais de tábuas'], ['cinturao', 'corda', 'Cinto de corda e laço'], ['saiote', 'estopa', 'Saiote rasgado'], ['grevas', 'espigoes', 'Grevas de espigões'], ['capa', 'cinzas', 'Capa das cinzas']];
const pintura = folha && doc.createTexture('folha').setMimeType('image/webp').setImage(readFileSync(path.join(dir, 'folhas/espantalho.webp')));
const { grava, resumo } = await criarGravador({ doc, skin, pintura, pai: joints[0].getParentNode() || scene, blocos: ['corpo', ...EQUIPA.map((e) => e[0])] });
const COR = { principal: '#45403d', tinta: '#0b0c13' };
const zonas = (tris) => Object.fromEntries(Object.keys(COR).map((z) => [z, { tris: tris.filter((t) => t.zona === z), cor: COR[z] }]).filter(([, z]) => z.tris.length));
const peca = (id, rotulo) => grava('corpo', id, rotulo, zonas(corpo.filter((t) => t.peca === id)));
peca('cabeca', 'Cabeça'); peca('tronco', 'Tronco'); peca('quadril', 'Quadril'); peca('coldre', 'Coldre'); peca('revolver', 'Revólver dos Pesadelos');
for (const [s, o, a] of [['E', 'esquerdo', 'esquerda'], ['D', 'direito', 'direita']]) {
  peca('braco' + s, 'Braço ' + o); peca('antebraco' + s, 'Antebraço ' + o); peca('mao' + s, 'Mão ' + a);
  peca('coxa' + s, 'Coxa ' + a); peca('canela' + s, 'Canela ' + a); peca('pe' + s, 'Pé ' + o);
}
grava('tracos', 'corpo', 'Traço', zonas(tracos.filter((t) => t.peca === 'tracos'))); // linhas de tinta entre os blocos do corpo
for (const [slot, opcao, rotulo] of EQUIPA) grava(slot, opcao, rotulo, zonas([...equipamento, ...tracos].filter((t) => t.peca === slot)), { pele: true });
const soltas = [...new Set(corpo.map((t) => t.peca))].filter((p) => !/^(cabeca|tronco|quadril|coldre|revolver|(braco|antebraco|mao|coxa|canela|pe)[ED])$/.test(p)); if (soltas.length) throw new Error('peças sem dono: ' + soltas);

/** `pose`: parado no menu, como na folha. `magma`: matéria do corpo (estopa, madeira, palha e brasa pintadas da folha). */
scene.setExtras({ pose: POSE, magma: 'estopa' });
limparDados(root); root.listAnimations()[0].setName('Guarda');
root.getAsset().copyright = 'Animated Character Base por J-Toastie; esqueleto e animação; corpo Espantalho das Cinzas em blocos novo';
await io.write(path.join(dir, 'personagem-espantalho.glb'), doc);
console.log(resumo.join('\n')); console.log('Espantalho:', corpo.length + equipamento.length, 'faces e', tracos.length, 'de traço');
