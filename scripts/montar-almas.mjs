// Monta o Arauto das Sombras (corpo-almas.mjs), o traje do Guerreiro das Sombras: três corpos no mesmo esqueleto Mixamo e no mesmo arquivo. Cada peça leva `alma` (0 Fluxo, 1 Impacto, 2 Sombra); no jogo só aparece a da alma no controle.
// Uso: npm run personagem:modelo  →  assets/personagem/personagem-almas.glb
// Pintura: FOLHA=/tmp/f.json node scripts/montar-almas.mjs && python3 scripts/folha-pintura.py almas /tmp/f.json && node scripts/montar-almas.mjs
import { NodeIO } from '@gltf-transform/core';
import * as T from 'three';
import { criarGravador, gravarEsqueleto, limparDados, limparMalhas } from './glb-blocos.mjs';
import { ALMAS, POSE, ajustarOssos, criarAlma } from './corpo-almas.mjs';
import { existsSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../assets/personagem'), doc = await new NodeIO().read(path.join(dir, 'personagem-base.glb')), root = doc.getRoot(), scene = root.listScenes()[0], skin = root.listSkins()[0], CX = 0.01;
ajustarOssos(root, doc, skin);
const joints = skin.listJoints(), J = Object.fromEntries(joints.map((j, i) => [j.getName().replace('mixamorig:', ''), i])), troca = gravarEsqueleto(skin), F = process.env.FOLHA;
if (F) { // as faces das três, cada uma na sua folha, num arquivo só
  const L = ALMAS.map((a, i) => { criarAlma(a, F + i)({ J, CX, troca }); const x = JSON.parse(readFileSync(F + i, 'utf8')); unlinkSync(F + i); return x; }), junta = (k) => Object.assign({}, ...L.map((x) => x[k]));
  writeFileSync(F, JSON.stringify({ ...L[0], fora: junta('fora'), escala: junta('escala'), so: junta('so'), folhas: L.flatMap((x) => x.folhas) })); process.exit(0);
}
const mapa = path.join(dir, 'folhas/almas.json'), folha = existsSync(mapa) ? JSON.parse(readFileSync(mapa, 'utf8')) : null, feitas = ALMAS.map((a) => criarAlma(a)({ J, CX, troca, folha }));
limparMalhas(root);
const EQUIPA = [['ombreira', 'Placas do ombro'], ['manto', 'Capa, xale e cachecol'], ['cinto', 'Cinto da lua'], ['cordao', 'Cordão de seda'], ['saiote', 'Túnica, saiote e tassetas'], ['bracal', 'Braçais de aço'], ['joelheira', 'Joelheiras e tornozeleiras']];
const pintura = folha && doc.createTexture('folha').setMimeType('image/webp').setImage(readFileSync(path.join(dir, 'folhas/almas.webp'))), { grava } = await criarGravador({ doc, skin, pintura, pai: joints[0].getParentNode() || scene, blocos: ['corpo', ...EQUIPA.map((e) => e[0])] });
const COR = { principal: '#3a363e', tinta: '#0b0c13' }, zonas = (l) => Object.fromEntries(Object.keys(COR).map((z) => [z, { tris: l.filter((t) => t.zona === z), cor: COR[z] }]).filter(([, z]) => z.tris.length));
for (const [alma, { corpo, equipamento, tracos }] of feitas.entries()) {
  grava('corpo', 'inteiro', 'Corpo', zonas(corpo), { alma }); const l = tracos.filter((t) => t.peca === 'tracos'); if (l.length) grava('tracos', 'corpo', 'Traço', zonas(l), { alma });
  for (const [slot, rotulo] of EQUIPA) { const q = [...equipamento, ...tracos].filter((t) => t.peca === slot); if (q.length) grava(slot, 'traje', rotulo, zonas(q), { pele: true, alma }); }
  console.log(ALMAS[alma] + ':', corpo.length + equipamento.length, 'faces e', tracos.length, 'de traço');
}
scene.setExtras({ pose: POSE, magma: 'almas' }); limparDados(root); root.listAnimations()[0].setName('Guarda');
root.getAsset().copyright = 'Animated Character Base por J-Toastie; esqueleto e animação; corpo Arauto das Sombras em blocos novo';
await new NodeIO().write(path.join(dir, 'personagem-almas.glb'), doc);
