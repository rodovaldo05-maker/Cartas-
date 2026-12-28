// O que os corpos pintados da folha têm em comum na montagem: esqueleto, peças do corpo, equipamento e a pintura (scripts/folha-pintura.py).
// Com FOLHA=arquivo, só grava as faces em cada vista da folha, para a pintura ser refeita.
import { NodeIO } from '@gltf-transform/core';
import * as T from 'three';
import { criarGravador, gravarEsqueleto, limparDados, limparMalhas } from './glb-blocos.mjs';
import { existsSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const MEMBROS = [['E', 'esquerdo', 'esquerda'], ['D', 'direito', 'direita']].flatMap(([s, o, a]) => [['braco', 'Braço ' + o], ['antebraco', 'Antebraço ' + o], ['mao', 'Mão ' + a], ['coxa', 'Coxa ' + a], ['canela', 'Canela ' + a], ['pe', 'Pé ' + o]].map(([p, r]) => [p + s, r]));
/** `corpo(…)`: função que esculpe; `EQUIPA`: [espaço, opção de fábrica, nome]; `pecas`: outras peças do corpo; `cor`: a cor principal; `extras`: o que a cena leva para o jogo além da pose.
 *  `formas`: outros corpos no mesmo esqueleto e no mesmo arquivo (as transformações). Cada peça leva `alma` (0 é o primeiro corpo) e no jogo só aparece a da forma em uso. */
export async function monta({ id, nome, ajustarOssos, POSE, corpo: esculpe, formas = [], EQUIPA, pecas = [], cor, extras }) {
  const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../assets/personagem'), io = new NodeIO();
  const doc = await io.read(path.join(dir, 'personagem-base.glb')), root = doc.getRoot(), scene = root.listScenes()[0], skin = root.listSkins()[0], CX = 0.01, no = (n) => root.listNodes().find((q) => q.getName() === n);
  ajustarOssos(root, doc, skin);
  const joints = skin.listJoints(), J = Object.fromEntries(joints.map((j, i) => [j.getName().replace('mixamorig:', ''), i])), troca = gravarEsqueleto(skin);
  const onde = (n) => new T.Vector3(...no('mixamorig:Left' + n).getWorldTranslation()), mapa = path.join(dir, `folhas/${id}.json`), folha = !process.env.FOLHA && existsSync(mapa) ? JSON.parse(readFileSync(mapa, 'utf8')) : null;
  const F = process.env.FOLHA, dado = { J, CX, onde, troca, folha };
  if (F) { // as faces de todos os corpos num arquivo só, cada um com as folhas dele
    esculpe(dado); if (!formas.length) return; const le = (f) => JSON.parse(readFileSync(f, 'utf8')), L = [le(F), ...formas.map((f, i) => { f({ ...dado, faces: F + i }); const x = le(F + i); unlinkSync(F + i); return x; })];
    for (const k of ['fora', 'escala', 'come', 'cores']) L[0][k] = Object.assign({}, ...L.map((x) => x[k])); L[0].folhas = L.flatMap((x) => x.folhas); writeFileSync(F, JSON.stringify(L[0])); return;
  }
  const { corpo, equipamento, tracos } = esculpe(dado), outros = formas.map((f) => f(dado));
  limparMalhas(root);
  const pintura = folha && doc.createTexture('folha').setMimeType('image/webp').setImage(readFileSync(path.join(dir, `folhas/${id}.webp`)));
  const { grava, resumo } = await criarGravador({ doc, skin, pintura, pai: joints[0].getParentNode() || scene, blocos: ['corpo', ...EQUIPA.map((e) => e[0])] });
  const COR = { principal: cor, tinta: '#0b0c13' }, zonas = (tris) => Object.fromEntries(Object.keys(COR).map((z) => [z, { tris: tris.filter((t) => t.zona === z), cor: COR[z] }]).filter(([, z]) => z.tris.length)), todas = [['cabeca', 'Cabeça'], ['tronco', 'Tronco'], ['quadril', 'Quadril'], ...pecas, ...MEMBROS];
  [{ corpo, tracos }, ...outros].forEach((c, alma) => { const dela = outros.length ? { alma } : {};
    for (const [p, r] of todas) { const l = c.corpo.filter((t) => t.peca === p); if (l.length) grava('corpo', p, r, zonas(l), dela); }
    const linhas = c.tracos.filter((t) => t.peca === 'tracos'); if (linhas.length) grava('tracos', 'corpo', 'Traço', zonas(linhas), dela); // linhas de tinta entre os blocos do corpo
  });
  for (const [slot, opcao, rotulo, pele = true, propria = null] of EQUIPA) { const z = zonas([...equipamento, ...tracos].filter((t) => t.peca === slot)); if (propria && z.principal) z.principal.cor = propria; grava(slot, opcao, rotulo, z, { pele, ...(outros.length ? { alma: 0 } : {}) }); } // `pele`: qual cor do visual a peça segue quando não tem a sua; `propria`: a de fábrica, para a que não segue nenhuma
  const nomes = new Set(todas.map((p) => p[0])), soltas = [...new Set([corpo, ...outros.map((c) => c.corpo)].flat().map((t) => t.peca))].filter((p) => !nomes.has(p)); if (soltas.length) throw new Error('peças sem dono: ' + soltas);
  scene.setExtras({ pose: POSE, ...extras }); // `pose`: parado no menu, como na folha
  limparDados(root); root.listAnimations()[0].setName('Guarda');
  root.getAsset().copyright = `Animated Character Base por J-Toastie; esqueleto e animação; corpo ${nome} em blocos novo`;
  await io.write(path.join(dir, `personagem-${id}.glb`), doc);
  console.log(resumo.join('\n')); console.log(nome + ':', corpo.length + equipamento.length, 'faces e', tracos.length, 'de traço', ...outros.map((c) => `+ ${c.corpo.length} e ${c.tracos.length}`));
}
