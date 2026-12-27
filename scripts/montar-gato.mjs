// Monta o Gato de Brasa, companheiro do Espantalho das Cinzas (corpo-gato.mjs), com esqueleto próprio de 36 ossos, sentado como na folha.
// Uso: npm run personagem:modelo  →  assets/personagem/personagem-gato.glb. A pintura vem da folha de referência (scripts/folha-espantalho.py gato); com FOLHA=arquivo, só grava as faces para ela ser refeita.
import { Document, NodeIO } from '@gltf-transform/core';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { corpoGato, OSSOS, ponto } from './corpo-gato.mjs';
import { criarGravador, gravarEsqueleto, limparDados } from './glb-blocos.mjs';

const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../assets/personagem'), doc = new Document(), root = doc.getRoot(), buffer = doc.createBuffer(), scene = doc.createScene('Gato');
const nos = {}; for (const [n, [q, pai]] of Object.entries(OSSOS)) { const a = ponto(q), b = pai ? ponto(OSSOS[pai][0]) : [0, 0, 0]; nos[n] = doc.createNode(n).setTranslation(a.map((x, i) => x - b[i])); (pai ? nos[pai] : scene).addChild(nos[n]); }
const skin = doc.createSkin('Gato').setSkeleton(nos.Raiz).setInverseBindMatrices(doc.createAccessor().setType('MAT4').setArray(new Float32Array(Object.keys(nos).length * 16)).setBuffer(buffer)); for (const n of Object.values(nos)) skin.addJoint(n);
const J = Object.fromEntries(Object.keys(nos).map((n, i) => [n, i])), troca = gravarEsqueleto(skin), mapa = path.join(dir, 'folhas/gato.json'), folha = !process.env.FOLHA && existsSync(mapa) ? JSON.parse(readFileSync(mapa, 'utf8')) : null;
const tris = corpoGato({ J, troca, folha }); if (process.env.FOLHA) process.exit(0);
const pintura = folha && doc.createTexture('folha').setMimeType('image/webp').setImage(readFileSync(path.join(dir, 'folhas/gato.webp'))), { grava } = await criarGravador({ doc, skin, pintura, pai: scene, blocos: ['corpo', 'chamas', 'gPescoco', 'gPeito', 'topete', 'dorso'] }), chamas = tris.filter((t) => t.peca === 'chamas'), corpo = tris.filter((t) => t.peca !== 'chamas');
// o corpo e, à parte, o que se tira no guarda-roupa: a coleira com o sino, o peitoral e as chamas que um chapéu ou uma manta cobrem
for (const [slot, opcao, rotulo, l] of [['corpo', 'gato', 'Gato de Brasa', corpo.filter((t) => !t.slot)], ['gPescoco', 'sino', 'Coleira com sino', corpo.filter((t) => t.slot === 'gPescoco')], ['gPeito', 'estopa', 'Peitoral de estopa', corpo.filter((t) => t.slot === 'gPeito')], ...['chamas', 'topete', 'dorso'].map((s) => [s, 'brasa', 'Chamas', chamas.filter((t) => (t.slot || 'chamas') === s)])]) grava(slot, opcao, rotulo, { principal: { tris: l, cor: '#3d3b3c' } });
limparDados(root); root.getAsset().copyright = 'Gato de Brasa: esqueleto e corpo em blocos próprios';
await new NodeIO().write(path.join(dir, 'personagem-gato.glb'), doc); console.log('Gato:', corpo.length, 'faces e', chamas.length, 'de chama');
