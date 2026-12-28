// Acerta o volume das receitas de som (NIVEL, em src/personagem/sons.js): toca cada uma fora do jogo, mede o quanto dela o alto-falante de um celular
// consegue tocar (acima de 300 Hz, no trecho mais forte) e corrige até chegar ao alvo do tipo. Uso: node scripts/medir-sons.mjs [--grava] [--so=regex]: `--so` mede e grava só esses,   (precisa do playwright)
import * as esbuild from 'esbuild';
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), { chromium } = createRequire(import.meta.url)('playwright'), LOTES = 4, grava = process.argv.includes('--grava'), so = process.argv.find((a) => a.startsWith('--so='))?.slice(5), quais = new RegExp(so || '');
/** Alvo em dB: quanto mais perto de zero, mais alto. O primeiro que casar vale. */
const ALVO = [
  [/^passocolosso$/, -27], [/^(sismo|colosso_surge)$/, -11.5], [/^colosso_cresce$/, -18], [/^colosso_apaga$/, -18.5], [/^voz_fortekaelen$/, -18], [/^voz_dorkaelen$/, -19.5], [/^voz_caikaelen$/, -16], [/^passokaelen$/, -32.5], [/^nucleo_liga$/, -18], [/^nucleo_carga$/, -19], [/^nucleo_descarga$/, -11.5], [/^servo$/, -23], [/^faisca$/, -20], [/^punhoFerro$/, -21.5],
  [/^tiro$/, -10.5], [/^(sacaArma|guardaArma|corda|foice|range|gatoBufa)$/, -19], [/^(pavor|corvos|gatoMia)$/, -20], [/^(palha|lareira|gatilho|brasaSobe)$/, -21.5], [/^(gatoRonrona|gatoSino)$/, -24],
  [/^passo(bruto|behemoth|automato|cronos|chamas|anubis)/, -28], [/^passo(laminar|lord|sombra)/, -34], [/^passo/, -31], [/^voz_golpe/, -20], [/^voz_forte/, -16], [/^voz_dor/, -18], [/^voz_cai/, -14.5], [/^voz_grito/, -14], [/^materia/, -16.5], [/^arma/, -15.5],
  [/^(soco|chute|punhoVeu)$/, -24], [/^(haste|lamina|garra|katana|espada|lancaVeu|corte)$/, -21], [/^(machado|chicote)$/, -18], [/^agarrar$/, -21],
  [/^(alma[012]|almaSai|almaEco|harmonia|bebe)$/, -19], [/^(convoca|almaQuebra)$/, -15.5], [/^(tecido_|tapa_)/, -23],
  [/^acerto$/, -14], [/^forte$/, -10.5], [/^(nocaute|trovao)$/, -9.5], [/^(trombada|esmaga|empala|execucao|quebra|estouro|terremoto|pisao|florada|ruptura)$/, -11.5], [/^(rasga|mordida|aco|jato|trovoa|leao|pulso|coluna)$/, -13], [/^pedra$/, -16], [/^subgrave$/, -20],
  [/^(explosao|supernova|feixe|geiser)$/, -11.5], [/^cospe$/, -14], [/^(chama|queima|cinzas)$/, -19], [/^sol$/, -18],
  [/^def_veu$/, -17], [/^def_|^bloqueio$/, -14.5], [/^escudo$/, -17], [/^apara$/, -12], [/^(acido)$/, -26], [/^(corrosao|lodo|fio|petalas|embainha|troca|trava|vapor|nevoa|veu|estala|carrega|suga|manoplas|agulha)$/, -17], [/^(saca|shing|dreno|trevas|zumbe|rosnado|bote|investida|terror|brado|coro)$/, -15],
  [/^(pulo|levanta)$/, -24], [/^(pouso|esquiva)$/, -20.5], [/^queda$/, -13.5], [/^(carga|aura)$/, -20], [/^(raiz|madeira|portao)$/, -15.5], [/^(uivo|uivo_longo|alcateia|apito|trem)$/, -13.5], [/^freio$/, -17], [/^(conta|gongo)$/, -14], [/^(provoca|susto)$/, -20], [/^estrela$/, -18], [/^(toque|tique)$/, -28], [/^(intimida|bolso)$/, -17], [/^(rebobina)$/, -15], [/^ambar$/, -19], [/^abre$/, -26], [/./, -16]
], alvoDe = (k) => ALVO.find(([r]) => r.test(k))[1] - 2;
// numa página vazia, só com os sons: sem a arena desenhando ao lado, a medida é rápida
const js = (await esbuild.build({ stdin: { contents: "import { criarSons } from './src/personagem/sons.js'; window.__arena = { criarSons };", resolveDir: raiz }, bundle: true, format: 'iife', write: false, loader: { '.bin': 'binary' } })).outputFiles[0].text;
const b = await chromium.launch(), paginas = await Promise.all(Array.from({ length: LOTES }, async () => { const p = await b.newPage(); await p.addScriptTag({ content: js }); return p; }));
const chaves = await paginas[0].evaluate(() => { const c = new OfflineAudioContext(1, 100, 44100); return window.__arena.criarSons(c, c.destination).chaves(); });
const niveis = Object.fromEntries((await Promise.all(paginas.map((p, i) => p.evaluate(async (lista) => {
  const A = window.__arena, H = 44100, HZ = 44100, c0 = new OfflineAudioContext(1, 100, HZ), S0 = A.criarSons(c0, c0.destination); if (!(await S0.abre)) throw new Error('o navegador não abriu: ' + Object.entries(S0.banco).filter(([, l]) => !l.length).map(([g]) => g)); const sai = [];
  const mede = async (k, nivel) => { const c = new OfflineAudioContext(1, H * 1.6, HZ), S = A.criarSons(c, c.destination, S0.banco); if (nivel !== undefined) S.NIVEL[k] = nivel; S.prova(k); const d = (await c.startRendering()).getChannelData(0), J = 2205, a = Math.exp(-2 * Math.PI * 300 / HZ), e = new Float32Array(d.length); let x1 = 0, y = 0, pico = 0, m = 0; for (let i = 0; i < d.length; i++) { y = a * (y + d[i] - x1); x1 = d[i]; e[i] = y * y; pico = Math.max(pico, Math.abs(d[i])); } for (let i = 0; i + J < d.length; i += 551) { let s = 0; for (let q = 0; q < J; q++) s += e[i + q]; m = Math.max(m, s / J); } return [10 * Math.log10(m + 1e-9), pico]; };
  const media = async (k, n) => { let s = 0, p = 0; for (let i = 0; i < 5; i++) { const [v, q] = await mede(k, n); s += v / 5; p = Math.max(p, q); } return [s, p]; };
  for (const [k, alvo] of lista) { const [antes, pico] = await media(k); let n = S0.NIVEL[k] ?? 1, v = antes; for (let i = 0; i < 3 && Math.abs(v - alvo) > 0.6; i++) { n = Math.min(3, Math.max(0.05, n * 10 ** ((alvo - v) / 20))); v = (await media(k, n))[0]; } sai.push([k, { alvo, antes, pico, n, v }]); }
  return sai;
}, chaves.filter((k) => quais.test(k)).filter((_, q) => q % LOTES === i).map((k) => [k, alvoDe(k)]))))).flat()); await b.close();
const longe = Object.entries(niveis).filter(([, q]) => Math.abs((grava ? q.v : q.antes) - q.alvo) > 2); for (const [k, q] of longe) console.log(k.padEnd(20), 'alvo', q.alvo, 'antes', q.antes.toFixed(1), 'agora', q.v.toFixed(1), 'nível', q.n.toFixed(2)); console.log(Object.keys(niveis).length, 'sons,', longe.length, 'longe do alvo; pico mais alto', Math.max(...Object.values(niveis).map((q) => q.pico)).toFixed(2));
if (grava) { const arq = path.join(raiz, 'src/personagem/sons.js'), s = readFileSync(arq, 'utf8'), velho = Function('return ' + s.match(/const NIVEL = (\{.*\});/)[1])(), txt = 'const NIVEL = { ' + chaves.filter((k) => niveis[k] || k in velho).map((k) => `${/^\w+$/.test(k) ? k : `'${k}'`}: ${niveis[k] ? +niveis[k].n.toFixed(2) : velho[k]}`).join(', ') + ' };'; writeFileSync(arq, s.replace(/const NIVEL = \{.*\};/, () => txt)); }
