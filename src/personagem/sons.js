// Os sons da luta: só gravações de verdade (pancadas, madeira, pedra, aço, água, vapor, trovão, gente e fera). Nada aqui é sintetizado.
// Cada receita diz quais gravações tocam juntas, com que força, em que tom e com que atraso. A regra é soar limpo: uma gravação principal e no máximo duas de apoio,
// perto do tom em que foram gravadas, quase sem eco. O golpe que acerta soma uma gravação da matéria de quem apanhou e uma da arma de quem bateu. A arquibancada não faz barulho.
import bruto from './sons/banco.bin';
import indice from './sons/banco.json';

/** Camada: [grupo, força, tom, atraso, { corta, alta, eco, dur, fixo }]. `~` é um grave que cai, só para o que é enorme: ['~', força, de, até, segundos, atraso]. */
const ruina = { eco: 0.3 }, abafado = { corta: 900, eco: 0.3 };
const RECEITAS = {
  // golpes no ar
  soco: [['vento', 0.8, 1.04]], chute: [['vento', 0.9, 0.94]], punhoVeu: [['vento', 0.8, 0.9]], haste: [['ventao', 0.8, 1.05]], katana: [['corte', 0.8, 1.02]], lamina: [['corte', 0.8, 1.1]], garra: [['corte', 0.8, 0.96]], espada: [['corte', 0.8, 0.94], ['ventao', 0.35, 1]], machado: [['ventao', 0.9, 0.9]], lancaVeu: [['ventao', 0.8, 1.08]], chicote: [['chicote', 0.85, 1]], agarrar: [['tecido', 0.8, 1]],
  // pancadas (a matéria e a arma entram por cima)
  acerto: [['soco', 0.95, 1]], forte: [['murro', 1, 0.97], ['corpo', 0.6, 1]], trombada: [['murro', 0.9, 0.94], ['placa', 0.6, 0.95]], esmaga: [['murro', 0.9, 0.92], ['pedra', 0.7, 0.92, 0.02], ['cascalho', 0.5, 0.95, 0.12]],
  empala: [['corte', 0.6, 0.95], ['murro', 0.9, 0.95, 0.03]], mordida: [['ronco', 0.7, 1], ['tapa', 0.7, 0.95, 0.06]], rasga: [['corte', 0.7, 0.96], ['tapa', 0.6, 1, 0.03], ['tecido', 0.4, 1, 0.05]],
  // chão, pedra, explosão
  pedra: [['pedra', 0.9, 0.96]], terremoto: [['estrondo', 0.9, 0.9, 0, ruina], ['cascalho', 0.5, 0.92, 0.14], ['~', 0.4, 70, 30, 0.7]], pisao: [['pedra', 0.9, 0.9], ['corpo', 0.8, 0.9], ['cascalho', 0.35, 0.95, 0.08]],
  estouro: [['explode', 0.85, 0.96]], execucao: [['corte', 0.7, 0.95], ['murro', 0.9, 0.95, 0.03], ['explode', 0.5, 0.9, 0.05]], ruptura: [['lodo', 0.8, 0.94], ['gosma', 0.6, 0.95]], quebra: [['vidro', 0.85, 0.96], ['placa', 0.6, 0.95]], pulso: [['sopro', 0.9, 0.96], ['corpo', 0.5, 0.95]], coluna: [['jato', 0.7, 0.96], ['estrondo', 0.5, 0.95]],
  subgrave: [['estrondo', 0.7, 0.9, 0, abafado], ['~', 0.4, 58, 30, 0.8]],
  // toxina
  lodo: [['lodo', 0.9, 0.95], ['gosma', 0.45, 0.96]], acido: [['bolha', 0.7, 1.05, 0, { dur: 0.35 }]], corrosao: [['bolha', 0.7, 1], ['vapor', 0.3, 1, 0.05, { dur: 0.6 }]],
  // defesas: cada uma da sua matéria
  def_raizes: [['madeira', 0.95, 0.98]], def_membrana: [['lodo', 0.7, 0.96, 0, { dur: 0.4 }], ['soco', 0.5, 0.92]], def_pedra: [['pedra', 0.95, 0.96]], def_manoplas: [['placa', 0.8, 1.04], ['raio', 0.25, 1, 0.02]], def_latao: [['placa', 0.9, 0.94]], def_laminas: [['fio', 0.9, 1.04]], def_haste: [['aco', 0.9, 0.96, 0, { dur: 0.5 }]], def_katana: [['fio', 0.95, 0.97]], def_jade: [['madeira', 0.7, 1.05], ['corrente', 0.45, 1, 0.02, { dur: 0.35 }]],
  def_escudo: [['placa', 0.95, 0.94], ['metal', 0.5, 0.95]], escudo: [['metal', 0.8, 0.95]], def_veu: [['sopro', 0.7, 0.94, 0, { dur: 0.5 }], ['soco', 0.6, 0.92]], def_fogo: [['sopro', 0.8, 0.95, 0, { dur: 0.5 }], ['soco', 0.6, 0.92], ['graveto', 0.35, 1, 0.04]], bloqueio: [['soco', 0.8, 0.94]], apara: [['aco', 0.95, 1.03]], manoplas: [['placa', 0.95, 0.96], ['metal', 0.6, 0.96, 0.02]], trava: [['trava', 0.9, 0.98]],
  // lâminas e pétalas
  shing: [['saque', 0.85, 1.03], ['fio', 0.2, 1.04, 0.12]], saca: [['saque', 0.9, 0.98]], embainha: [['saque', 0.55, 0.94], ['trava', 0.6, 0.96, 0.2]], corte: [['corte', 0.8, 1.03]], fio: [['fio', 0.8, 1.02]], aco: [['aco', 0.8, 0.95], ['pedra', 0.6, 0.96]], petalas: [['folhas', 0.8, 1.03, 0, { dur: 0.7 }]], florada: [['folhas', 0.8, 0.97], ['sopro', 0.6, 0.95]],
  // fogo e lava
  chama: [['ventao', 0.7, 0.95], ['sopro', 0.35, 0.97]], explosao: [['explode', 0.9, 0.95], ['estrondo', 0.4, 0.95, 0.03, abafado]], geiser: [['explode', 0.6, 0.93], ['jato', 0.7, 0.93, 0.03], ['cascalho', 0.35, 0.95, 0.12]], cospe: [['rosna', 0.6, 0.95, 0, { dur: 0.5 }], ['sopro', 0.8, 0.95, 0.06], ['bolha', 0.45, 0.95, 0.06, { dur: 0.5 }]],
  sol: [['sobe', 0.8, 0.94], ['estrondo', 0.45, 0.9, 0.1, abafado]], feixe: [['explode', 0.8, 0.92], ['jato', 0.9, 0.92, 0.04, ruina]], supernova: [['explode', 1, 0.92, 0, ruina], ['estrondo', 0.7, 0.92, 0.03, ruina], ['~', 0.4, 64, 28, 0.8]], cinzas: [['sopro', 0.7, 1.02], ['folhas', 0.4, 0.97]],
  corrente: [['corrente', 0.9, 0.98]], fornalha: [['sopro', 0.8, 0.92], ['estrondo', 0.5, 0.92, 0.05, abafado], ['graveto', 0.4, 0.95, 0.1]], queima: [['graveto', 0.6, 1.04], ['sopro', 0.35, 1]],
  // energia, raio, vapor, sombra
  carga: [['sobe', 0.8, 1]], carrega: [['sobe', 0.6, 1.05], ['brilho', 0.35, 1, 0.3]], fagulha: [['raio', 0.6, 1.02]], agulha: [['vento', 0.8, 1.08]], estala: [['raio', 0.8, 1]], zumbe: [['faisca', 0.7, 0.96]], trovoa: [['raio', 0.6, 0.97], ['trovao', 0.55, 1.04, 0.05, { dur: 1.2 }]], trovao: [['trovao', 1, 0.97, 0, ruina], ['raio', 0.5, 0.96]],
  vapor: [['vapor', 0.8, 0.97]], jato: [['jato', 0.9, 0.95]], nevoa: [['sopro', 0.7, 0.97]], trevas: [['sopro', 0.8, 0.92, 0, { corta: 1600, eco: 0.3 }], ['estrondo', 0.4, 0.92, 0.05, abafado]], veu: [['tecido', 0.8, 0.93], ['sopro', 0.5, 0.94, 0.05, { corta: 1800 }]], troca: [['saque', 0.7, 0.95, 0.06], ['tecido', 0.7, 0.97]], suga: [['chupa', 0.8, 1]], dreno: [['chupa', 0.9, 0.93]],
  // movimento
  pulo: [['tecido', 0.7, 1.02]], pouso: [['chao', 0.8, 1]], queda: [['corpo', 0.95, 0.96], ['chao', 0.6, 0.95, 0.05]], levanta: [['tecido', 0.7, 0.96]], esquiva: [['ventao', 0.6, 1.06], ['tecido', 0.4, 1.03]], investida: [['ventao', 0.9, 0.93]], bote: [['ronco', 0.6, 1], ['ventao', 0.7, 1]],
  // feras e máquinas
  leao: [['rugido', 0.95, 0.96]], uivo: [['rugido', 0.95, 1.05, 0, ruina]], uivo_longo: [['rugido', 1, 1.03, 0, ruina]], rosnado: [['rosna', 0.9, 0.97]], alcateia: [['rosna', 0.9, 0.95], ['rugido', 0.6, 1.05, 0.35, ruina]], brado: [['timpano', 0.8, 1], ['placa', 0.6, 0.95]], coro: [['gongo', 0.8, 0.97]],
  raiz: [['lasca', 0.7, 0.94], ['folhas', 0.4, 0.96, 0.08]], madeira: [['madeira', 0.8, 0.94], ['graveto', 0.45, 0.96, 0.1]], apito: [['apito', 0.7, 1]], trem: [['locomotiva', 0.9, 1], ['buzina', 0.5, 1, 0.1]], freio: [['jato', 0.8, 1], ['metal', 0.5, 0.94]],
  // cena
  provoca: [['tecido', 0.7, 0.97]], aura: [['sopro', 0.7, 0.92, 0, { corta: 2600 }]], terror: [['estrondo', 0.8, 0.9, 0, abafado], ['timpano', 0.6, 0.94]], susto: [['ofega', 0.6, 1.03, 0, { dur: 0.5 }]], nocaute: [['murro', 1, 0.93], ['estrondo', 0.7, 0.93, 0.02, ruina], ['timpano', 0.5, 0.94]],
  portao: [['arrasta', 0.8, 0.93], ['arrasta', 0.7, 0.92, 0.5], ['bate', 0.9, 0.92, 1.04, ruina]], conta: [['timpano', 0.9, 1]], toque: [['clique', 0.7, 1]], abre: [['clique', 0.8, 0.95]], estrela: [['timpano', 0.6, 1.05], ['brilho', 0.35, 1, 0.05]], gongo: [['gongo', 0.95, 1]]
};
/** O que soa por cima da pancada: a matéria de quem apanhou. */
const MATERIA = { original: [['madeira', 0.7, 1]], bruto: [['pedra', 0.7, 0.94]], septico: [['gosma', 0.7, 0.96]], vanguarda: [['metal', 0.6, 1]], imperial: [['metal', 0.6, 0.95]], automato: [['placa', 0.6, 1]], laminar: [['metal', 0.4, 1.08]], lord: [['metal', 0.4, 1.02]], lobisomem: [['tapa', 0.5, 0.93]], trovao: [['tapa', 0.5, 0.95]], sombra: [['tecido', 0.6, 0.96]], chamas: [['pedra', 0.6, 1]] };
/** E a arma de quem bateu. */
const ARMA = { corte: [['corte', 0.6, 0.98]], haste: [['aco', 0.4, 1, 0, { dur: 0.35 }]], lamina: [['corte', 0.6, 1.08]], garra: [['corte', 0.6, 0.94]] };
/** A voz de cada um: esforço no golpe forte, dor na pancada forte, queda e grito. Golpe leve não tem voz. A madeira estala, a máquina solta vapor e a sombra só sopra: nenhuma delas fala. */
const gente = (tom) => ({ forte: [['esforco', 0.7, tom]], dor: [['dor', 0.7, tom]], cai: [['morte', 0.8, tom]] });
const VOZES = {
  original: { dor: [['graveto', 0.7, 0.96]], cai: [['lasca', 0.8, 0.94]] }, bruto: { ...gente(0.9), grito: [['rugido', 0.95, 0.93]] }, septico: { forte: [['ronco', 0.7, 0.96]], dor: [['dor', 0.7, 0.93]], cai: [['morte', 0.8, 0.92], ['bolha', 0.5, 0.96, 0.3]], grito: [['rugido', 0.9, 0.95]] }, vanguarda: gente(1), imperial: gente(0.96),
  automato: { forte: [['vapor', 0.7, 1, 0, { dur: 0.5 }]], dor: [['placa', 0.6, 1.04]], cai: [['jato', 0.8, 0.95], ['placa', 0.7, 0.93]], grito: [['apito', 0.7, 1]] }, laminar: gente(1.05), lord: gente(0.98),
  lobisomem: { forte: [['ronco', 0.8, 1.02]], dor: [['rosna', 0.7, 1.04, 0, { dur: 0.6 }]], cai: [['rugido', 0.8, 1.03]], grito: [['rugido', 1, 1]] }, trovao: { ...gente(0.93), grito: [['rugido', 0.95, 0.96]] }, sombra: { forte: [['sopro', 0.6, 0.97, 0, { dur: 0.5 }]], dor: [['tecido', 0.7, 0.94]], cai: [['sopro', 0.8, 0.94, 0, { eco: 0.3 }]] }, chamas: { ...gente(0.95), grito: [['rugido', 0.95, 0.98]] }
};
/** O passo: uma gravação do piso certo para cada pé. */
const PASSOS = { original: [['passomadeira', 0.8, 0.98]], bruto: [['passoterra', 0.8, 0.92], ['corpo', 0.35, 0.96]], septico: [['passoterra', 0.7, 0.96]], vanguarda: [['passometal', 0.7, 1.02]], imperial: [['passometal', 0.7, 0.97]], automato: [['passometal', 0.8, 0.92]], laminar: [['passo', 0.6, 1.05]], lord: [['passo', 0.6, 1]], lobisomem: [['passo', 0.7, 0.94]], trovao: [['passoduro', 0.8, 0.95]], sombra: [['passo', 0.5, 0.97]], chamas: [['passoterra', 0.75, 0.95]] };
/** Acerto fino de volume, medido tocando cada receita fora do jogo (scripts/medir-sons.mjs). */
const NIVEL = { soco: 0.28, chute: 0.23, punhoVeu: 0.28, haste: 0.25, katana: 0.3, lamina: 0.3, garra: 0.27, espada: 0.27, machado: 0.32, lancaVeu: 0.29, chicote: 0.23, agarrar: 0.18, acerto: 1.77, forte: 3, trombada: 2.36, esmaga: 2.4, empala: 1.07, mordida: 0.65, rasga: 0.69, pedra: 2.94, terremoto: 1, pisao: 3, estouro: 1.62, execucao: 0.9, ruptura: 1.97, quebra: 1.09, pulso: 3, coluna: 0.52, subgrave: 0.48, lodo: 0.84, acido: 0.31, corrosao: 0.55, def_raizes: 1.95, def_membrana: 2.06, def_pedra: 3, def_manoplas: 1.41, def_latao: 1.52, def_laminas: 0.8, def_haste: 0.92, def_katana: 0.67, def_jade: 1.58, def_escudo: 1.29, escudo: 1.11, def_veu: 1.48, def_fogo: 1.8, bloqueio: 1.85, apara: 0.79, manoplas: 0.83, trava: 1.06, shing: 0.8, saca: 0.5, embainha: 0.5, corte: 0.29, fio: 0.63, aco: 0.9, petalas: 0.49, florada: 1.09, chama: 0.32, explosao: 1.35, geiser: 0.59, cospe: 1.09, sol: 0.2, feixe: 0.55, supernova: 1, cinzas: 0.46, corrente: 0.4, fornalha: 0.78, queima: 0.96, carga: 0.18, carrega: 0.36, fagulha: 0.49, agulha: 0.62, estala: 0.37, zumbe: 0.4, trovoa: 0.63, trovao: 1, vapor: 0.42, jato: 0.42, nevoa: 1.46, trevas: 1.2, veu: 0.28, troca: 0.27, suga: 0.27, dreno: 0.31, pulo: 0.15, pouso: 0.41, queda: 1.24, levanta: 0.15, esquiva: 0.27, investida: 0.5, bote: 0.44, leao: 1.09, uivo: 1.06, uivo_longo: 1, rosnado: 0.38, alcateia: 0.42, brado: 0.82, coro: 0.55, raiz: 0.62, madeira: 1.83, apito: 0.48, trem: 0.58, freio: 0.28, provoca: 0.23, aura: 1, terror: 0.63, susto: 0.34, nocaute: 1.93, portao: 0.53, conta: 0.82, toque: 1.55, abre: 1.37, estrela: 0.56, gongo: 0.53, materiaoriginal: 1.95, materiabruto: 3, materiaseptico: 0.79, materiavanguarda: 1.65, materiaimperial: 1.45, materiaautomato: 1.9, materialaminar: 2.69, materialord: 2.45, materialobisomem: 1.27, materiatrovao: 1.19, materiasombra: 0.46, materiachamas: 3, armacorte: 0.7, armahaste: 1.81, armalamina: 0.62, armagarra: 0.67, passooriginal: 0.36, passobruto: 0.31, passoseptico: 0.24, passovanguarda: 0.17, passoimperial: 0.19, passoautomato: 0.22, passolaminar: 0.33, passolord: 0.31, passolobisomem: 0.37, passotrovao: 0.2, passosombra: 0.37, passochamas: 0.24, voz_dororiginal: 1.41, voz_caioriginal: 0.52, voz_fortebruto: 0.41, voz_dorbruto: 0.36, voz_caibruto: 0.4, voz_gritobruto: 0.87, voz_forteseptico: 0.58, voz_dorseptico: 0.34, voz_caiseptico: 0.39, voz_gritoseptico: 0.9, voz_fortevanguarda: 0.41, voz_dorvanguarda: 0.35, voz_caivanguarda: 0.37, voz_forteimperial: 0.39, voz_dorimperial: 0.34, voz_caiimperial: 0.38, voz_forteautomato: 0.59, voz_dorautomato: 1.55, voz_caiautomato: 0.38, voz_gritoautomato: 0.46, voz_fortelaminar: 0.41, voz_dorlaminar: 0.35, voz_cailaminar: 0.39, voz_fortelord: 0.36, voz_dorlord: 0.35, voz_cailord: 0.38, voz_fortelobisomem: 0.54, voz_dorlobisomem: 1, voz_cailobisomem: 0.91, voz_gritolobisomem: 0.74, voz_fortetrovao: 0.46, voz_dortrovao: 0.33, voz_caitrovao: 0.39, voz_gritotrovao: 1, voz_fortesombra: 3, voz_dorsombra: 0.31, voz_caisombra: 2.63, voz_fortechamas: 0.33, voz_dorchamas: 0.28, voz_caichamas: 0.33, voz_gritochamas: 0.85 };
const POUCO = 0.028, VEZES = 34;
/** `aberto`: um banco já aberto por outra mesa (as gravações servem para as duas). */
export function criarSons(ctx, saida, aberto) {
  const banco = aberto || {}, vivos = new Set(), ultimo = {}, sorteio = {}; let pronto = false, leve = false;
  // mesa: um compressor leve segura a pancada mais forte; o eco é o da ruína de pedra e quase não aparece
  const mesa = ctx.createGain(), aperta = ctx.createDynamicsCompressor(), ganho = ctx.createGain(), eco = ctx.createGain(), sala = ctx.createConvolver(), claro = ctx.createBiquadFilter();
  Object.entries({ threshold: -8, knee: 8, ratio: 4, attack: 0.002, release: 0.14 }).forEach(([k, v]) => { aperta[k].value = v; });
  // teto: segura os picos de um golpe forte com várias camadas; o que ainda passar é arredondado em vez de estalar
  const teto = ctx.createDynamicsCompressor(), solta = ctx.createGain(), macio = ctx.createWaveShaper(); Object.entries({ threshold: -5, knee: 2, ratio: 20, attack: 0.001, release: 0.07 }).forEach(([k, v]) => { teto[k].value = v; }); solta.gain.value = 0.46; // a curva cobre de −2 a 2: 0,46 na entrada vale 0,92
  macio.curve = Float32Array.from({ length: 2049 }, (_, i) => { const x = i / 512 - 2, a = Math.abs(x); return Math.sign(x) * (a < 0.7 ? a : 0.7 + 0.28 * Math.tanh((a - 0.7) / 0.28)); });
  mesa.gain.value = 1.5; ganho.gain.value = 1.1;
  const n = Math.round(ctx.sampleRate * 1.15), ir = ctx.createBuffer(2, n, ctx.sampleRate); let semente = 7; const acaso = () => (semente = (semente * 16807) % 2147483647) / 1073741823.5 - 1;
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { const t = i / ctx.sampleRate, k = Math.exp(-t * 14); y += (acaso() - y) * (0.16 + 0.5 * k); d[i] = t < 0.012 ? 0 : y * Math.exp(-t * 5.2) * 0.5; } for (const [t, v] of [[0.019, 0.5], [0.031, 0.42], [0.047, 0.34], [0.071, 0.24]]) d[Math.round((t + c * 0.004) * ctx.sampleRate)] += v; }
  sala.normalize = true; sala.buffer = ir; claro.type = 'highpass'; claro.frequency.value = 180; mesa.connect(aperta).connect(ganho).connect(teto).connect(solta).connect(macio).connect(saida); eco.gain.value = 0.7; eco.connect(claro).connect(sala).connect(aperta);
  const cru = bruto.buffer.slice(bruto.byteOffset, bruto.byteOffset + bruto.byteLength);
  const abre = aberto ? Promise.resolve(pronto = true) : (async () => { // abre as gravações em segundo plano; até lá, silêncio
    for (const [g, lista] of Object.entries(indice)) banco[g] = (await Promise.all(lista.map(([a, l]) => new Promise((ok) => { try { const p = ctx.decodeAudioData(cru.slice(a, a + l), (b) => ok(b), () => ok(null)); p?.catch?.(() => ok(null)); } catch { ok(null); } })))).filter(Boolean).map((b) => { const d = b.getChannelData(0); let i = 0; while (i < d.length - 1 && Math.abs(d[i]) < 0.006) i++; return { b, de: Math.max(0, i - 24) / b.sampleRate }; }); // o mp3 traz um silêncio na frente: pula
    pronto = Object.values(banco).every((l) => l.length); return pronto;
  })();
  const vai = (no, f) => { vivos.add(no); no.onended = () => { vivos.delete(no); f?.disconnect(); }; };
  function camada(c, t0, { forca, tom, onde }) {
    const quando = (x) => t0 + (x || 0), g = ctx.createGain(); let fora = g; if (onde && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = onde; g.connect(p); fora = p; } fora.connect(mesa);
    if (c[0] === '~') { const [, v, de, ate, d, a] = c, t = quando(a), o = ctx.createOscillator(); o.frequency.setValueAtTime(de * tom, t); o.frequency.exponentialRampToValueAtTime(ate * tom, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * 0.55 * forca, t + 0.006); g.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(g); o.start(t); o.stop(t + d + 0.02); vai(o, fora); return; }
    const [grupo, v, k = 1, a = 0, { corta, alta, eco: E = 0.04, fixo, dur } = {}] = c, lista = banco[grupo]; if (!lista?.length) return; let i = Math.floor(Math.random() * lista.length); if (lista.length > 1 && i === sorteio[grupo]) i = (i + 1) % lista.length; sorteio[grupo] = i; // nunca a mesma gravação duas vezes seguidas
    const s = ctx.createBufferSource(), t = quando(a); s.buffer = lista[i].b; s.playbackRate.value = k * (1 + (tom - 1) * 0.5) * (fixo ? 1 : 0.97 + Math.random() * 0.06); let no = s; for (const [tipo, f] of [['lowpass', corta], ['highpass', alta]]) if (f) { const q = ctx.createBiquadFilter(); q.type = tipo; q.frequency.value = f; q.Q.value = 0.8; no = no.connect(q); }
    g.gain.value = v * forca * (0.9 + Math.random() * 0.2); no.connect(g); if (!leve && E) { const e = ctx.createGain(); e.gain.value = E; fora.connect(e).connect(eco); } s.start(t, lista[i].de); if (dur) { g.gain.setTargetAtTime(0, t + dur * 0.55, dur * 0.18); s.stop(t + dur * 1.6); } vai(s, fora);
  }
  function toca(lista, chave, { forca = 1, tom = 1, onde = 0 } = {}) {
    if (!pronto || !lista) return false; const t = ctx.currentTime; if (t - (ultimo[chave] ?? -1) < POUCO) return true; ultimo[chave] = t; const corte = vivos.size > VEZES * 2 ? 0.6 : vivos.size > VEZES || leve ? 0.3 : 0; forca *= NIVEL[chave] ?? 1; // muita coisa tocando: ficam as camadas que mais aparecem
    for (const c of lista) if (c === lista[0] || c[1] >= corte) camada(c, t + 0.002, { forca, tom, onde }); return true;
  }
  /** Todas as listas, pelo nome que têm em NIVEL. */
  const TODAS = { ...RECEITAS }; for (const [pre, tab] of [['materia', MATERIA], ['arma', ARMA], ['passo', PASSOS]]) for (const id in tab) TODAS[pre + id] = tab[id]; for (const id in VOZES) for (const q in VOZES[id]) TODAS['voz_' + q + id] = VOZES[id][q];
  return {
    chaves: () => Object.keys(TODAS), prova: (chave) => toca(TODAS[chave], chave),
    RECEITAS, VOZES, PASSOS, MATERIA, ARMA, abre, mesa, banco, NIVEL, get pronto() { return pronto; }, get vivos() { return vivos.size; }, leve(v) { leve = v; },
    /** `op`: { id, alvo, arma, onde, forca, tom }. `voz_…` e `passo` pedem `id`; as pancadas aceitam `alvo` (a matéria) e `arma`. */
    toca(tipo, op = {}) {
      if (tipo.startsWith('voz_') && op.id) return toca(VOZES[op.id]?.[tipo.slice(4)], tipo + op.id, op); if (tipo === 'passo') return toca(PASSOS[op.id], tipo + op.id, op);
      const r = RECEITAS[tipo] || TODAS[tipo]; if (!r) return false; if (!toca(r, tipo, op)) return false; if (op.alvo) toca(MATERIA[op.alvo], 'materia' + op.alvo, op); if (op.arma) toca(ARMA[op.arma], 'arma' + op.arma, op); return true;
    }
  };
}
