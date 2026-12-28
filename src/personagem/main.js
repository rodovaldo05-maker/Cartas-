// Arena do Personagem: combate 3D em terceira pessoa, com câmera de costas, contra um rival, na torre ou em treino.
// Aqui ficam a cena, os comandos, a partida e a câmera; as telas estão em telas.js e as regras da luta, em lutador.js.
import * as T from 'three';
import { carregarModelo } from './boneco.js';
import { carregarGato, catalogoDoGato } from './gato.js';
import { criarLutador, limita, V, dirDe, difAng, amort, CUSTO, GOLPE } from './lutador.js';
import { estiloDe } from './estilos.js';
import { NATUREZAS, CORPOS, corpoDe } from './naturezas.js';
import { KITS, nomeDe, danoDe } from './golpes.js';
import { criarArena, RAIO } from './arena.js';
import { LADO, QUADROS, cabe, inteiro, trecho } from './quadros.js';
import { PODER, CORES, perfilNoPlacar } from './perfil.js';
import { criarFundo } from './fundo.js';
import { carregarPlateia } from './plateia.js';
import { criarAbertura } from './abertura.js';
import { criarFinal } from './final.js';
import { vesteBotoes, armaDe, habilidadeAgora, passivaAgora } from './botoes.js';
import { ENFEITES } from './enfeites.js';
import { criarEfeitos } from './efeitos.js';
import { criarTelas } from './telas.js';
import { criarMusica } from './musica.js';
import { criarSons } from './sons.js';
import { criarLateral, VISOES, CAMPO, maxEntre } from './visoes.js';
import { criarJogadores } from './jogadores.js';
import { desempacota } from './pacote.js';
import { dilui } from './denso.js';
import { criarCarga } from './carga.js';
import glbOriginal from '../../assets/personagem/personagem-blocos.glb';
import glbBruto from '../../assets/personagem/personagem-bruto.glb';
import glbSeptico from '../../assets/personagem/personagem-septico.glb';
import glbVanguarda from '../../assets/personagem/personagem-vanguarda.glb';
import glbLord from '../../assets/personagem/personagem-lord.glb';
import glbImperial from '../../assets/personagem/personagem-imperial.glb';
import glbAutomato from '../../assets/personagem/personagem-automato.glb';
import glbAnubis from '../../assets/personagem/personagem-anubis.glb';
import glbBehemoth from '../../assets/personagem/personagem-behemoth.glb';
import glbPeste from '../../assets/personagem/personagem-peste.glb';
import glbAlmas from '../../assets/personagem/personagem-almas.glb';
import glbEclipse from '../../assets/personagem/personagem-eclipse.glb';
import glbVael from '../../assets/personagem/personagem-vael.glb';
import glbKaelen from '../../assets/personagem/personagem-kaelen.glb';
import glbColosso from '../../assets/personagem/personagem-colosso.glb';
import glbEspectro from '../../assets/personagem/personagem-espectro.glb';
import glbArauto from '../../assets/personagem/personagem-arauto.glb';
import glbEspantalho from '../../assets/personagem/personagem-espantalho.glb';
import glbPlateia from '../../assets/personagem/personagem-plateia.glb';
import glbGato from '../../assets/personagem/personagem-gato.glb';
import glbCronos from '../../assets/personagem/personagem-cronos.glb';
import glbLaminar from '../../assets/personagem/personagem-laminar.glb';
import glbLobisomem from '../../assets/personagem/personagem-lobisomem.glb';
import glbChamas from '../../assets/personagem/personagem-chamas.glb';
import glbTrovao from '../../assets/personagem/personagem-trovao.glb';
import { criarTeto } from './teto.js';
import glbSombra from '../../assets/personagem/personagem-sombra.glb';

const $ = (s) => document.querySelector(s), corpo = document.body, carga = criarCarga(); carga.abre(); await carga.passo('Abrindo os portões…', 0.03);

// ---------- preferências e recordes ----------
const le = (k) => { try { return JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch { return {}; } }, grava = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sem armazenamento */ } };
const opcoes = { volume: 0.8, musica: 0.6, mudo: false, tremor: true, vibra: true, lento: false, entrada: true, final: true, botoes: 'm', canhoto: false, leve: false, hora: 'poente', nivel: 'guerreiro', visao: 'padrao', visao2: 'panoramica', ...le('arena-personagem-opcoes') };
if (!opcoes.volume && !('mudo' in le('arena-personagem-opcoes'))) { opcoes.mudo = true; opcoes.volume = 0.8; } // antes, calar era pôr o volume em zero
const recordes = { vitorias: 0, derrotas: 0, combo: 0, torre: {}, provas: {}, relogio: {}, ...le('arena-personagem-recordes') };
for (const id in recordes.torre) if (recordes.torre[id] >= (recordes.andares || 6)) recordes.torre[id] = CORPOS.length; recordes.andares = CORPOS.length; // a torre ganha um andar a cada corpo novo: quem chegou ao topo continua lá
if (!recordes.escala) { for (const id in recordes.relogio) recordes.relogio[id] = Math.round(recordes.relogio[id] * 40); recordes.escala = 1; } // a vida era 100 para todos; hoje passa de 7 mil

// ---------- cena ----------
const render = new T.WebGLRenderer({ canvas: $('#jogo'), antialias: true, powerPreference: 'high-performance' }); render.localClippingEnabled = true; render.debug.checkShaderErrors = !!navigator.webdriver; // conferir cada tinta trava a abertura: só nos testes
render.shadowMap.enabled = true; render.shadowMap.type = T.PCFShadowMap;
const cena = new T.Scene(), camera = new T.PerspectiveCamera(50, 1, 0.1, 400), camera2 = new T.PerspectiveCamera(50, 1, 0.1, 400); // a segunda só na tela dividida, para o jogador 2
const luzes = criarArena(cena), fx = criarEfeitos(cena, camera, render); fx.som = som; fx.clima = luzes.clima;
function medir() {
  const w = innerWidth, h = innerHeight; if (!w || !h) return;
  render.setPixelRatio(Math.min(devicePixelRatio, opcoes.leve ? 1 : 1.75)); render.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
}
addEventListener('resize', medir);

// ---------- som ----------
let audio, mestre, saida, musica, sons;
/** O navegador só libera o som depois do primeiro toque. */
function ligaSom() {
  if (audio) { if (audio.state !== 'running' && !document.hidden) audio.resume().catch(() => {}); return; }
  try {
    audio = new (window.AudioContext || window.webkitAudioContext)(); saida = audio.createGain(); mestre = audio.createGain(); musica = criarMusica(audio, saida); mestre.connect(saida); sons = criarSons(audio, mestre);
    const teto = audio.createDynamicsCompressor(), volta = audio.createGain(); Object.entries({ threshold: -4, knee: 4, ratio: 20, attack: 0.002, release: 0.14 }).forEach(([k, v]) => { teto[k].value = v; }); volta.gain.value = 0.76; saida.connect(teto).connect(volta).connect(audio.destination); // golpe por cima de música não estoura: o limitador segura, e `volta` desfaz o ganho que ele soma
    volumes();
  } catch { audio = null; }
}
function volumes() { if (!audio) return; saida.gain.value = opcoes.mudo ? 0 : 1; mestre.gain.value = opcoes.volume; musica.volume(opcoes.musica); musica.eco(!opcoes.leve); sons.leve(opcoes.leve); }
for (const e of ['pointerdown', 'keydown']) addEventListener(e, ligaSom, { capture: true });
/** A música segue a partida: o tema do menu nas telas e, na arena, o de quem está do outro lado (no treino, o do próprio lutador). Cresce com pouca vida e no round que decide; abafa na pausa, no golpe final e durante uma provocação. */
let abafo = '';
function trilha() {
  if (!audio || audio.state !== 'running') return; if (opcoes.mudo || !opcoes.musica) { if (musica.quer) musica.para(); return; }
  const dentro = /entrada|contagem|intro|luta|fim|finaliza|pausa/.test(estado), vida = Math.min(heroi.hp / heroi.nat.vida, rival.hp / rival.nat.vida), decide = alvoPts > 1 && heroi.pts === alvoPts - 1 && rival.pts === alvoPts - 1;
  musica.toca(dentro ? (treino ? heroi : rival).id : 'menu'); musica.nivelar(!dentro || (treino && !corrida) ? 1 : /entrada|contagem/.test(estado) ? 0 : treino ? 2 : 1 + (vida < 0.35) + decide);
  const a = estado === 'pausa' ? '420 0.5' : nocaute && nocaute.t < nocaute.dura + 0.5 ? '380 0.45' : dentro && (heroi.golpe?.aura || rival.golpe?.aura) ? '1100 0.6' : '16000 1'; if (a !== abafo) { abafo = a; musica.abafa(...a.split(' ').map(Number), nocaute ? 0.05 : 0.18); }
  musica.agenda(audio.currentTime + 0.4);
}
/** De que lado da tela o som vem: o de quem está à esquerda toca mais no ouvido esquerdo. */
const pLado = V(), ladoDe = (l) => { if (dividida()) return innerWidth > innerHeight ? (l === heroi ? -0.35 : 0.35) : 0; const x = pLado.copy(l.p).setY(1.2).project(camera); return Math.abs(x.z) > 1 ? 0 : Math.max(-0.55, Math.min(0.55, x.x * 0.55)); };
/** `de`: o lutador que faz o som (dá a voz, o passo e o lado); `op`: { alvo, arma, forca, tom }. */
function som(tipo, de, op) {
  if (audio && !opcoes.mudo && opcoes.volume) sons.toca(tipo, { ...op, id: de?.nat?.voz || de?.id, onde: de ? ladoDe(de) : 0 });
}

// ---------- escolhas do jogador ----------
const copia = (o) => JSON.parse(JSON.stringify(o)), CHAVE = 'arena-personagem-visual-2';
/** Um visual por natureza. O do Original continua na chave antiga, então quem já tinha um não perde. */
const chaveDe = (id) => (id === 'original' ? CHAVE : CHAVE + '-' + id), visuais = Object.fromEntries(Object.entries(NATUREZAS).map(([id, n]) => [id, { ...copia(Object.values(n.conjuntos)[0]), ...le(chaveDe(id)) }]));
const escolha = { eu: 'original', rival: 'original', ...le('arena-personagem-escolha') }; for (const q in escolha) if (!NATUREZAS[escolha[q]]) escolha[q] = 'original';
const guarda = () => { grava(chaveDe(escolha.eu), visuais[escolha.eu]); grava('arena-personagem-escolha', escolha); };
const NIVEIS = { aprendiz: { nome: 'Aprendiz', dano: 0.45, reage: 0.4, ritmo: 1.6, inteiro: 0.3, impeto: 0, esperto: 0.1 }, guerreiro: { nome: 'Guerreiro', dano: 0.7, reage: 1, ritmo: 0.9, inteiro: 0.6, impeto: 0.5, esperto: 0.6 }, mestre: { nome: 'Mestre', dano: 0.95, reage: 1.55, ritmo: 0.68, inteiro: 0.85, impeto: 1, esperto: 1 } }; // `esperto`: quanto escolhe a sequência pela situação; `dano`: quanto do golpe dele o herói sente; `reage`: guarda e esquiva; `ritmo`: pausa entre decisões; `inteiro`: sequências até o fim; `impeto`: quanto procura a briga
if (!NIVEIS[opcoes.nivel]) opcoes.nivel = 'guerreiro';

// ---------- entrada ----------
const toque = matchMedia('(pointer: coarse)').matches; corpo.classList.toggle('toque', toque);
const tecla = new Set(), stick = { x: 0, y: 0 }; let defBotao = false, forteBotao = false, defRato = false, forteRato = false;
const jogando = () => estado === 'luta' && !ensaio;
/** Com dois jogadores no mesmo aparelho, o rival é o jogador 2. */
let dupla = false;
/** A visão da luta: cada modo (um ou dois jogadores) guarda a sua. */
const visao = () => opcoes[dupla ? 'visao2' : 'visao'], plano = () => visao() === 'lateral' && /luta|intro|contagem|fim|pausa/.test(estado) && !ensaio;
/** De costas e com dois jogadores, a tela se divide: metade para cada um. */
const dividida = () => dupla && visao() === 'padrao' && /luta|intro|contagem|pausa/.test(estado);
const lutador = (j) => (j ? rival : heroi);
/** Um comando do jogador `j` (0 ou 1). Pular é só da lateral fixa, onde o direcional para cima também pula: nas outras visões não há esse comando. A defesa e o golpe forte carregado são lidos enquanto ficam presos, em `guia`; aqui a defesa só conta o toque, que é parte do comando de voltar da transformação. */
function comanda(j, q) { const l = lutador(j); if (q === 'defesa') { l.codigo?.toque(); return; } if (q === 'pulo' && !plano()) return; if (q === 'provoca') l.provocar(); else l.pede(q, q === 'esquiva' ? direcao(j) : undefined); }
const comando = Object.fromEntries(['soco', 'chute', 'forte', 'habilidade', 'agarrar', 'pulo', 'troca', 'provoca', 'esquiva'].map((q) => [q, () => comanda(Math.max(0, jogs.deToque()), q)]));
const jogs = criarJogadores({ le, grava, tecla, jogando, comanda, continuar: () => continuar(), pausar: (j) => pausar(j), avisa: (...a) => avisa(...a), temToque: () => corpo.classList.contains('toque') || toque,
  get estado() { return estado; }, get dupla() { return dupla; }, get vibrar() { return opcoes.vibra; }, dedo: { get x() { return stick.x; }, get y() { return stick.y; }, get defesa() { return defBotao; }, get forte() { return forteBotao; }, get mouse_defesa() { return defRato; }, get mouse_forte() { return forteRato; } },
  /** O controle foi usado: some com os botões da tela até alguém tocar nela. */
  usou(p) { if (ensaio && estado === 'luta' && p.novos.length) fimEnsaio(); if (!corpo.classList.contains('no-controle') && !(dupla && jogs.deToque() >= 0)) { corpo.classList.add('no-controle'); } },
  pula(apertou) { if (!/entrada|finaliza/.test(estado)) return /contagem|intro|fim/.test(estado); if (apertou) (estado === 'entrada' ? pulaEntrada : pulaFinal)(); return true; },
  aoMudar() { modo(estado); telas?.controles(); icone(); }, escolhe: (...a) => telas.escolhe(...a), menu: () => abrirMenu(),
});
const acende = (a, on) => { const b = $(`#botoes [data-a=${a}]`); if (b) b.classList.toggle('on', on); };
addEventListener('keydown', (e) => {
  if (e.target.matches?.('input') || !$('#ajustes').hidden) return; if (ensaio && estado === 'luta') fimEnsaio();
  if (jogando() && /Arrow|Space/.test(e.code)) e.preventDefault();
  if (/entrada|finaliza/.test(estado)) { if (!e.repeat) (estado === 'entrada' ? pulaEntrada : pulaFinal)(); return e.code === 'Tab' ? 0 : e.preventDefault(); }
  if (!jogando() && jogs.setas[e.code] && e.target.type !== 'range' && !/contagem|intro|fim/.test(estado)) { e.preventDefault(); jogs.anda(...jogs.setas[e.code]); return; }
  if (e.repeat) return; tecla.add(e.code);
  if (e.code === 'Escape' || e.code === 'KeyP') return estado === 'luta' ? pausar() : estado === 'pausa' ? continuar() : /vs|torre|resultado/.test(estado) ? abrirMenu() : estado === 'visual' && $('#pronto').click();
  const c = jogs.daTecla(e.code); if (c && c[0] === jogs.deToque()) acende(c[1], true); if (c && jogando()) { e.preventDefault(); comanda(...c); }
});
/** Botão voltar do Android (android/, Arena.java): faz o que o Esc faz. Devolve falso no início, onde voltar sai do jogo. */
window.__voltar = () => {
  if (!$('#ajustes').hidden) { $('#aj-fecha').click(); return true; } if (estado === 'menu') return false;
  for (const t of ['keydown', 'keyup']) dispatchEvent(new KeyboardEvent(t, { code: 'Escape' })); return true;
};
const soltaTeclas = () => { tecla.clear(); defBotao = forteBotao = defRato = forteRato = false; document.querySelectorAll('#botoes .on').forEach((b) => b.classList.remove('on')); };
addEventListener('keyup', (e) => { tecla.delete(e.code); const c = jogs.daTecla(e.code); if (c) acende(c[1], false); }); addEventListener('blur', soltaTeclas);
/** Para onde o jogador empurra o direcional, no chão da arena: "para cima" é para longe da câmera dele. Na lateral fixa só há esquerda e direita. */
function direcao(j = 0) {
  const { x, y } = jogs.crua(j); if (plano()) return V(0, 0, Math.abs(x) > 0.2 ? x : 0); const g = visao() === 'padrao' ? vistas[dividida() ? j : 0].giro : lado.yaw, s = Math.sin(g), c = Math.cos(g); return V(s * y - c * x, 0, c * y + s * x);
}
const subiu = [false, false], desceu = [false, false];
/** Passa ao lutador o que o jogador está segurando. Na lateral fixa, para cima pula e para baixo defende, como num jogo de luta. */
function guia(l, j) {
  const { x, y } = jogs.crua(j), p = plano(); l.mov.copy(direcao(j)); l.segura = !!jogs.preso(j, 'forte'); l.defende = (!l.ocupado || l.corta('defesa')) && l.noChao && (!!jogs.preso(j, 'defesa') || (p && y < -0.62 && Math.abs(x) < 0.7));
  if (p && y > 0.62) { if (!subiu[j]) { subiu[j] = true; comanda(j, 'pulo'); } } else if (y < 0.4) subiu[j] = false;
  if (p && y < -0.62) { if (!desceu[j]) { desceu[j] = true; comanda(j, 'defesa'); } } else if (y > -0.4) desceu[j] = false;
}
$('#entrada').addEventListener('pointerdown', () => (estado === 'finaliza' ? pulaFinal : pulaEntrada)());
const tela = $('#jogo'); let arrasta = null;
const area = $('#stick'), pino = $('#stick i'); let dedo = null;
const mexe = (e) => { const r = area.getBoundingClientRect(), R = r.width * 0.36; let x = e.clientX - dedo.x, y = e.clientY - dedo.y; const l = Math.hypot(x, y) || 1, k = Math.min(1, R / l); x *= k; y *= k; pino.style.transform = `translate(${x}px,${y}px)`; const f = Math.hypot(x, y) / R; stick.x = f < 0.12 ? 0 : x / R; stick.y = f < 0.12 ? 0 : -y / R; };
tela.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse') { if (jogando()) { const j = jogs.doRato(); if (j < 0) return; if (e.button === 0) comanda(j, 'soco'); if (e.button === 1) { e.preventDefault(); forteRato = true; comanda(j, 'forte'); } if (e.button === 2) { defRato = true; comanda(j, 'defesa'); } return; } } else if (!toque) corpo.classList.add('toque');
  corpo.classList.remove('no-controle'); if (jogs.deToque() < 0) return;
  const r = area.getBoundingClientRect();
  if (jogando() && e.pointerType !== 'mouse' && !dedo && (opcoes.canhoto ? e.clientX > innerWidth * 0.55 : e.clientX < innerWidth * 0.45) && e.clientY > innerHeight * 0.35) { const cx = r.left + r.width / 2, cy = r.top + r.height / 2, perto = Math.hypot(e.clientX - cx, e.clientY - cy) < r.width * 0.75; dedo = { id: e.pointerId, x: perto ? cx : e.clientX, y: perto ? cy : e.clientY }; mexe(e); }
  else arrasta = { id: e.pointerId, x: e.clientX, x0: e.clientX, y0: e.clientY, t: e.timeStamp };
  try { tela.setPointerCapture(e.pointerId); } catch { /* ok */ }
});
tela.addEventListener('pointermove', (e) => { if (dedo?.id === e.pointerId) mexe(e); else if (arrasta?.id === e.pointerId) { if (estado in PALCOS && estado !== 'vs') { const d = (e.clientX - arrasta.x) * 0.01; palco.roda += d; palco.vroda = d * 40; palco.alvo = null; } arrasta.x = e.clientX; } });
const larga = (e) => { if (e.button === 2) defRato = false; if (e.button === 1) forteRato = false; if (dedo?.id === e.pointerId) { dedo = null; stick.x = stick.y = 0; pino.style.transform = ''; } if (arrasta?.id === e.pointerId) { if (estado in PALCOS && e.type === 'pointerup' && Math.hypot(e.clientX - arrasta.x0, e.clientY - arrasta.y0) < 9 && e.timeStamp - arrasta.t < 450) tocaPalco(e.clientX, e.clientY); arrasta = null; } };
tela.addEventListener('pointerup', larga); tela.addEventListener('pointercancel', larga);
addEventListener('contextmenu', (e) => e.preventDefault());
document.querySelectorAll('#botoes button').forEach((b) => {
  const a = b.dataset.a;
  b.addEventListener('pointerdown', (e) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch { /* ok */ } b.classList.add('on'); if (a === 'defesa') { defBotao = true; if (jogando()) comanda(Math.max(0, jogs.deToque()), 'defesa'); } else if (jogando()) { if (a === 'forte') forteBotao = true; comando[a](); } });
  for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, () => { b.classList.remove('on'); if (a === 'defesa') defBotao = false; if (a === 'forte') forteBotao = false; });
});

// ---------- adversário ----------
const ia = { nivel: NIVEIS.guerreiro, t: 0, faz: 'chega', lado: 1, plano: '', cadeia: 0, medo: 0, hp: 1, visto: 0, guardou: 0, avanca: false, ultimo: '' }, BOTAO = { S: 'soco', C: 'chute', F: 'forte' };
/** De qual lista de golpes ele está usando: a do corpo ou, em quem troca de arma, a da arma que tem na mão. */
const kitDe = (l) => l.nat.kit || l.id;
/** As sequências de cada lista, da raiz até a ponta, com o último golpe de cada uma. */
const ROTAS = {}, rotasDe = (id) => (ROTAS[id] ??= Object.keys(KITS[id]).filter((v) => /^[SCF]+$/.test(v) && !['S', 'C', 'F'].some((q) => KITS[id][v + q])).map((v) => ({ v, fim: KITS[id][v], dano: danoDe(id, v) })));
/** Quanto uma sequência serve agora: contra a guarda, a que a rompe; com o herói perto da borda, a que o joga contra ela; no ar, as rápidas; tonto, as fortes; perto do fim, a que fecha a luta. */
function valor({ v, fim, dano }, h, d) {
  let p = 1; const borda = Math.hypot(h.p.x + d.x * 3.4, h.p.z + d.z * 3.4) > (jogo.raio || RAIO); if (h.defende || h.tBloq > 0 || ia.guardou > 0.4) p *= fim.quebra ? 6 : v.length < 3 ? 1.3 : 0.6;
  if (borda) p *= fim.parede ? 5 : fim.empurra >= 7 ? 2.4 : 1; if (h.voa) p *= v[0] === 'S' ? 3 : 0.4; if (h.tonto > 0) p *= v[0] === 'F' ? 3 : dano / 1200; if (h.hp < dano * 0.75) p *= 2.2; if (v === ia.ultimo) p *= 0.2; return 1 + (p - 1) * ia.nivel.esperto;
}
/** Sorteia uma sequência com peso pela situação. `inicio`: só as que começam assim, para trocar de caminho no meio. */
function escolheRota(id, h, d, inicio = '') { const l = rotasDe(id).filter((r) => r.v.startsWith(inicio) && r.v.length > inicio.length), w = l.map((r) => valor(r, h, d)); let s = Math.random() * w.reduce((a, b) => a + b, 0); return l[w.findIndex((x) => (s -= x) <= 0)] || l[0]; }
function sorteiaPlano(id, h = heroi, d = V(0, 0, 1)) { const { v } = escolheRota(id, h, d); ia.ultimo = v; ia.carrega = v[0] === 'F' && (h.tonto > 0.5 || h.defende || Math.random() < 0.25); return Math.random() < ia.nivel.inteiro ? v : v.slice(0, 1 + Math.floor(Math.random() * v.length)); }
/** Temperamento de cada corpo: quanto demora entre decisões, quanto devolve depois de bloquear e quanto o golpe dele pesa quando é o rival. O Bruto é lento e não recua; o Vanguarda vive do contra-ataque. */
const TEMPERAMENTO = { kaelen: [0.9, 0.7, 1.05], vael: [0.9, 0.95, 0.95], almas: [1.05, 0.7, 1.05], eclipse: [1.2, 0.7, 0.92], original: [0.85, 0.6, 1.15], espantalho: [0.95, 0.7, 0.98], bruto: [1.7, 0.3, 0.72], behemoth: [1.6, 0.4, 0.74], septico: [1, 0.45, 1], peste: [1.15, 0.7, 0.96], vanguarda: [0.75, 0.95, 1.12], imperial: [0.8, 0.85, 1.08], automato: [0.85, 0.5, 1.08], cronos: [1.35, 0.75, 0.86], laminar: [1, 0.6, 1], lord: [0.9, 0.7, 1.1], lobisomem: [1.05, 0.5, 1], anubis: [1.1, 0.85, 1], trovao: [0.9, 0.6, 1], arauto: [0.8, 0.9, 1.1], sombra: [0.95, 0.6, 1.05], chamas: [1, 0.5, 1] };
/** Quem tem mais de uma arma escolhe pela distância e pela situação: a lança dos punhos de longe, o machado contra a guarda e a meia distância, a espada quando apanha. No meio do combo, às vezes passa para outra e segue a sequência. */
function trocaDeArma(e, h, L, d, dt, { livre, ameaca }) {
  ia.arma = (ia.arma ?? 1.5) - dt; const N = ia.nivel, i = e.postura;
  if (ia.faz === 'bate' && ia.passo > 0 && ia.passo < ia.plano.length && e.ligou && e.via.length === ia.passo && e.via !== ia.mudouEm) { // uma chance por golpe que pegou
    if (e.b.tAcao < e.golpe?.acerto?.[1]) return; ia.mudouEm = e.via; if (Math.random() < 0.18 + 0.4 * N.esperto) { const j = h.defende || h.tonto > 0 ? 2 : (i + 1 + (Math.random() < 0.35 ? 1 : 0)) % 3; if (j !== i && e.trocar(j)) { const r = escolheRota(kitDe(e), h, d, e.via); if (r) ia.plano = r.v; ia.arma = 1.6; } } return;
  } if (!e.via || ia.passo === 0) ia.mudouEm = '';
  if (e.tAparo > 0 && Math.random() < N.esperto * 0.25) { e.trocar(2); return; } if (!livre || ameaca || ia.arma > 0) return;
  const quer = ia.medo > 0.45 ? 1 : h.defende || ia.guardou > 0.4 ? 2 : L > 4.4 ? 0 : L > 2.7 ? (Math.random() < 0.6 ? 2 : 1) : Math.floor(Math.random() * 3); ia.arma = (1.4 + Math.random() * 1.8) * N.ritmo; if (quer !== i && Math.random() < 0.35 + 0.5 * N.esperto) e.trocar(quer);
  else if (i === 0 && L > 3.2 && L < 6 && Math.random() < 0.3 + 0.35 * N.impeto) { e.bater('forte'); ia.t = 0.5; }
}
function pensar(dt) {
  const e = rival, h = heroi, N = ia.nivel, [calma, troco] = TEMPERAMENTO[e.id]; e.foco = true; e.mov.set(0, 0, 0); if (e.morto || h.morto || estado !== 'luta') { e.defende = false; return; }
  const d = h.p.clone().sub(e.p).setY(0), L = d.length(); d.normalize(); ia.t -= dt; if (h.acao === 'tombo') ia.caiu = true; if (h.acao === 'tombo' && L < 3.6 && /^gesto/.test(e.acao || '')) e.b.soltar(); const longa = (e.nat.haste || 0) * 0.85, ameaca = GOLPE.test(h.acao || '') && h.b.tAcao > 0.06 && L < 3 + e.folga + (h.nat.haste || 0) * 0.9; // `longa`: quanto a lâmina dele alcança além do punho
  // quem apanha fica mais arisco por um tempo; cada golpe do herói é uma ameaça nova
  if (e.hp < ia.hp) ia.medo = Math.min(1, ia.medo + (ia.hp - e.hp) / e.nat.vida * 2.8); ia.hp = e.hp; ia.medo *= Math.exp(-0.16 * dt); ia.guardou += ((h.defende ? 1 : 0) - ia.guardou) * amort(1.2, dt); if (h.b.tAcao < ia.visto) ia.viu = false; ia.visto = h.b.tAcao;
  // diante da flor gigante do Laminar Lord ele recua, e só volta quando a coragem volta
  if (e.medo > 0) { if (!ia.temeu) { ia.temeu = true; ia.medo = 1; ia.faz = 'recua'; ia.t = 2.6 - 0.8 * N.reage; ia.avanca = ia.pula = false; ia.plano = ''; } } else ia.temeu = false;
  const arisco = N.reage * (1 + ia.medo), livre = !e.ocupado, perto = L < 2.7 + e.folga + longa;
  if (livre && !ia.livre && perto) { const s = Math.random(), k = Math.min(0.75, arisco * 0.3); if (s < k * 0.5) e.esquivar(ia.lado > 0 ? V(-d.z, 0, d.x) : d.clone().negate()); else if (s < k) { ia.faz = 'defende'; ia.t = 0.55; } else ia.t = Math.min(ia.t, 0.12 * N.ritmo); } ia.livre = livre; // acabou de se soltar
  if (e.tBloq > 0) ia.barrou = true; else if (ia.barrou) { ia.barrou = false; if (perto && livre && Math.random() < troco * N.reage) { ia.faz = 'bate'; ia.plano = sorteiaPlano(kitDe(e), h, d); ia.passo = 0; ia.t = 1.2; } } // bloqueou: contra-ataca
  if (ameaca && !e.ocupado && !ia.viu) { ia.viu = true; const s = Math.random(); const [guarda, foge] = e.nat.baluarte ? [0.5, 0.55] : e.nat.vapor || e.nat.navalha || e.nat.petala || e.nat.frenesi ? [0.18, 0.5] : [0.34, 0.44]; if (s < Math.min(0.72, guarda * arisco)) { ia.faz = 'defende'; ia.t = 0.7; if (Math.random() < 0.8) e.foraGuarda = 0; } else if (s < Math.min(0.86, foge * arisco)) e.esquivar(d.clone().negate()); } else if (!h.acao) ia.viu = false; // poucas vezes ele ergue a guarda na hora exata de aparar
  if (h.acao === 'habilidade' && h.b.tAcao > (h.nat.investida || h.nat.jato || h.nat.vulto || h.nat.bote ? 0.14 : 0.32) && !e.ocupado && !ia.saiu) { ia.saiu = true; if (Math.random() < 0.4 * N.reage) e.esquivar(V(-d.z, 0, d.x).multiplyScalar(ia.lado)); } else if (h.acao !== 'habilidade') ia.saiu = false;
  if (e.cadeia && e.cadeia !== ia.cadeia) { ia.cadeia = e.cadeia; if (Math.random() < 0.55) ia.emenda = 0.12 + Math.random() * 0.12; } else if (!e.cadeia && !/^habilidade/.test(e.acao || '')) ia.cadeia = 0; // continua a habilidade em cadeia
  if (ia.emenda > 0) { ia.emenda -= dt; if (ia.emenda <= 0) e.pede('habilidade'); }
  if (ia.t <= 0) {
    ia.lado = Math.random() < 0.5 ? -1 : 1; const s = Math.random();
    const { convoca, cone, poca, investida, jato, vulto, bote, cacada, jardim, arsenal, canhao, julga, colapso, ruptura, destila } = e.nat, base = e.codigo && !e.postura, zero = e.codigo && e.postura === 1, colosso = e.codigo && e.postura === 2, espectro = !!e.nat.fase, reta = base ? 7 : espectro ? e.codigo.C.travessia.alcance - 0.8 : zero ? e.codigo.C.lanca.alcance - 0.6 : colosso ? e.codigo.C.sismo.raio : destila ? destila.alcance - 1 : ruptura ? ruptura.alcance - 1 : colapso ? colapso.puxao - 0.6 : julga ? julga.alcance : arsenal ? arsenal.alcance + 0.6 : jardim ? jardim.raio - 0.4 : cacada ? cacada.alcance + 0.8 : investida ? investida.veloc * investida.dura : jato ? jato.alcance + 1 : vulto ? vulto.alcance : bote ? bote.alcance + 0.8 : 99, pode = e.en >= e.custoH && !(e.tEsperaH > 0) && (!e.nat.volta || (L < e.nat.volta.alcance - 0.6 && (e.levou.reduce((n, x) => n + x.d, 0) > e.nat.vida * 0.1 || Math.random() < 0.35))) && (!julga || e.peso >= 4 || Math.random() < 0.2) && (!colapso || e.zonas.length > 1 || Math.random() < 0.45); ia.atravessa = Math.random() < 0.4;
    if (L > 4.6) { ia.faz = s < 0.28 && pode && !poca && (!cone || L < cone.alcance - 0.4) && L < reta ? 'habilidade' : 'chega'; ia.t = 0.8; } else if (L > 2.3 + e.folga + longa) { ia.faz = (base || zero || colosso || espectro || destila || ruptura || convoca || cone || cacada || jardim || arsenal || canhao || julga || colapso || investida || jato || vulto || bote || (poca && L < 3.6)) && pode && L < (base || zero || colosso || espectro ? reta : 99) && s < (base ? 0.6 : zero ? 0.32 : colosso || espectro ? 0.45 : colapso && e.zonas.length > 1 ? 0.5 : 0.24) ? 'habilidade' : s < 0.55 + 0.33 * N.impeto ? 'chega' : 'rodeia'; ia.t = 0.4 + Math.random() * 0.5; }
    else { ia.faz = (base || colosso || espectro || destila || ruptura || poca || cacada || jardim || arsenal || julga || colapso) && pode && Math.random() < (base ? 0.1 + 0.08 * e.sinc : 0.2) ? 'habilidade' : h.defende && s < 0.45 ? 'agarra' : s < 0.55 + 0.2 * N.impeto ? 'bate' : s < 0.68 + 0.16 * N.impeto ? 'agarra' : s < 0.8 + 0.09 * N.impeto ? 'recua' : s < 0.93 ? 'rodeia' : 'defende'; ia.t = ia.faz === 'bate' ? 1 + Math.random() * 0.7 : 0.6; if (ia.faz === 'bate') { ia.plano = sorteiaPlano(kitDe(e), h, d); ia.passo = 0; } }
    if (ia.faz === 'recua' && h.zonas.some((z) => !z.fim && z.p.distanceTo(e.p) < z.raio + 0.7) && Math.random() < N.esperto) ia.faz = 'rodeia'; // em cima da brasa do Eclipse, quem sabe não anda para trás
    ia.avanca = ia.faz === 'chega' && L > 3 + e.folga && L < 7 && Math.random() < 0.12 + 0.3 * N.impeto; ia.pula = ia.faz === 'chega' && !ia.avanca && L < 4.6 && Math.random() < 0.05 + 0.1 * N.impeto; // às vezes chega correndo com o golpe forte, ou pulando
    ia.t *= N.ritmo * calma; if (L > 3.4 && ia.caiu && Math.random() < 0.5) { ia.faz = 'para'; ia.t = 1.3; e.provocar(); if (e.golpe?.aura) ia.t = e.golpe.dur + 0.1; } ia.caiu = false; // depois de derrubar, às vezes provoca
    if (e.codigo?.forma && Math.random() < (colosso ? (L > 5.5 ? 0.3 : 0) : L < 2.8 + e.folga ? 0.14 : 0)) e.codigo.vaPara(colosso ? (Math.random() < 0.5 ? 1 : 3) : Math.random() < 0.65 ? 2 : espectro ? 1 : 3); // de longe o Zero desliza e o Espectro atravessa; de perto quem manda é o Colosso
    if (ia.faz === 'habilidade') { if (base) e.codigo.vaPara(L > 4.5 ? (Math.random() < 0.5 ? 1 : 3) : 1 + Math.floor(Math.random() * 3)); else e.habilidade(); } if (ia.faz === 'agarra') e.agarrar();
  }
  e.defende = ia.faz === 'defende' && !e.ocupado;
  const lado = V(-d.z, 0, d.x).multiplyScalar(ia.lado);
  if (ia.faz === 'chega') { if (L > 1.7 + e.folga + longa) e.mov.copy(d).multiplyScalar(L > 5 ? 0.85 : 0.5 + 0.25 * N.impeto); if (L < 2.1 + e.folga + longa) ia.t = Math.min(ia.t, 0.25 * N.ritmo * calma); } else if (ia.faz === 'rodeia') e.mov.copy(lado).multiplyScalar(0.4).addScaledVector(d, L > 3.4 ? 0.2 : 0); else if (ia.faz === 'recua') e.mov.copy(d).multiplyScalar(-0.45);
  // poça de lodo do herói: sai de dentro dela, contorna pela borda ou, quando está com coragem, pula por cima
  for (const q of fx.pocas) {
    if (q.dono === e || !q.raio || !e.noChao) continue; const o = e.p.clone().sub(q.p).setY(0), D = o.length() || 1, vai = e.mov.lengthSq() > 0.01; o.divideScalar(D);
    if (D < q.raio + 0.15) { if (ia.atravessa && vai && !e.ocupado) e.pular(); else e.mov.addScaledVector(o, 1).clampLength(0, 1); } else if (vai && D < q.raio + 0.7 && e.mov.dot(o) < 0) { if (ia.atravessa && !e.ocupado) { e.mov.setLength(0.9); e.pular(); } else { const m = e.mov.length(); e.mov.addScaledVector(o, -e.mov.dot(o)); if (e.mov.lengthSq() < 0.01) e.mov.set(-o.z, 0, o.x).multiplyScalar(ia.lado); e.mov.setLength(m); } }
  }
  if (e.coro?.par && (ameaca ? Math.random() < 6 * dt * N.esperto : L < 3 && Math.random() < 0.5 * dt)) e.pede('habilidade'); // a Sombra some debaixo do golpe e sai onde a alma estava
  if (e.nat.troca) trocaDeArma(e, h, L, d, dt, { livre, ameaca });
  // entradas: a investida correndo, o ataque no pulo e o golpe que sai da esquiva
  if (ia.avanca && ia.faz === 'chega') { e.mov.copy(d); ia.t = Math.max(ia.t, 0.2); if (e.correndo && L < 4.2 + e.folga) { ia.avanca = false; e.bater('forte'); ia.t = 0.4; } }
  if (ia.pula && ia.faz === 'chega') { e.mov.copy(d); if (L < 3.7 + e.folga && !e.ocupado && e.noChao) { ia.pula = false; e.pular(); ia.noAr = Math.random() < 0.55 ? 'forte' : 'chute'; } }
  if (ia.noAr && (e.noChao || e.travado) && e.vy <= 0) ia.noAr = null; else if (ia.noAr && e.vy < 2.6) { e.bater(ia.noAr); ia.noAr = null; }
  if (e.tSaiu > 0.2 && !ia.voltou) { ia.voltou = true; if (L < 4.6 && Math.random() < 0.3 * N.reage) e.bater('forte'); } else if (e.tSaiu <= 0) ia.voltou = false;
  e.segura = !!ia.carrega && e.via === 'F' && !ameaca && (h.tonto > 0 || h.defende || ia.guardou > 0.3 || L > 2.4 + e.folga || e.forca < 0.5);
  // cumpre o plano golpe a golpe; se o herói ergueu a guarda ou saiu do chão, troca de caminho; se errou o último, às vezes desiste
  if (ia.faz === 'bate' && ia.passo < ia.plano.length) { if (ia.passo && e.brecha && !ia.trocou && (h.defende || h.tBloq > 0 || h.voa) && Math.random() < N.esperto) { ia.trocou = true; const r = escolheRota(kitDe(e), h, d, ia.plano.slice(0, ia.passo)); if (r) ia.plano = r.v; } const q = BOTAO[ia.plano[ia.passo]]; if (ia.passo === 0) ia.trocou = false; if (ia.passo === 0) { if (!e.ocupado && e.bater(q)) ia.passo = 1; } else if (GOLPE.test(e.acao || '') && e.via === ia.plano.slice(0, ia.passo)) { if (e.brecha) { if (!e.ligou && Math.random() < 0.4) ia.passo = 9; else if (e.bater(q)) { ia.passo++; ia.t = Math.max(ia.t, 0.5); } } } else if (!e.ocupado) ia.passo = 9; }
}

// ---------- partida ----------
const jogo = { tremor: 0, tTremor: 0, parada: 0, abalado: null, treino: false, heroi: null, dano: 0.7 };
let estado = 'menu', tipo = 'luta', combo2 = 0, tCombo2 = 0, treino = false, andar = 0, round = 1, alvoPts = 2, relogio = 0, combo = 0, tCombo = 0, heroi, rival, telas, fila = [], ensaio = null, corrida = null, conta = {}, vencedor = null;
/** Cena de entrada em andamento ({ lista, i, l, t }), golpe final em câmera lenta ({ t, dura, decide, perde }) e o último par que se apresentou. */
let nocaute = null, vence = null;
const TCOMBO = 2, ANDARES = CORPOS.length, treinoOp = { get on() { return treino; }, rival: 'parado' };
const depois = (s, f) => fila.push({ s, f });
const avisa = (t, s = 1.1) => { const a = $('#aviso'); a.textContent = t; a.classList.toggle('longo', t.length > 13); a.classList.add('on'); clearTimeout(avisa.t); avisa.t = setTimeout(() => a.classList.remove('on'), s * 1000); };
/** No guarda-roupa, na aba do gato, ele fica sozinho no palco: 'senta', 'empe' ou nada, para voltar ao lado do dono. */
function soGato(como) { const g = heroi?.gato; if (!g || (g.sozinho || null) === (como || null)) return; const era = g.sozinho; g.sozinho = como || null; heroi.b.raiz.visible = !como; if (!como) g.junto(heroi); else if (!era) { g.tIdeia = 2.5; g.passo(0, heroi); } }
function modo(e) { if (e === 'visual') heroi.codigo?.limpa(); if (e !== 'visual') soGato(null); jogo.vitrine = e === 'vs'; estado = e; corpo.className = [corpo.classList.contains('toque') ? 'toque' : '', treino ? 'treino' : '', 'bt-' + opcoes.botoes, opcoes.canhoto ? 'canhoto' : '', opcoes.mudo ? 'calado' : '', corpo.classList.contains('no-controle') && !(dupla && jogs.deToque() >= 0) ? 'no-controle' : '', dupla || visao() !== 'padrao' ? 'placar' : '', dupla ? 'dupla' : '', dupla && jogs.deToque() < 0 ? 'sem-toque' : '', e].join(' '); corpo.classList.toggle('dividida', dividida()); jogo.raio = visao() === 'padrao' || !/luta|intro|contagem|fim|pausa/.test(e) ? 0 : CAMPO; if (/luta|intro|contagem/.test(e)) quem(); if (e !== 'luta') soltaTeclas(); if (!/luta|intro|fim/.test(e)) $('#aviso').classList.remove('on'); if (!/luta|fim|pausa/.test(e)) nocaute = vence = null; if (!/entrada|finaliza/.test(e)) $('#entrada').className = ''; if (e !== 'finaliza') final.para(); if (e !== 'contagem') $('#conta').className = ''; if (!/entrada|contagem/.test(e)) abertura.fecha(); jogo.abertura = e === 'entrada'; }
/** Põe as preferências em prática. */
function aplicaOpcoes() { volumes(); luzes.hora(opcoes.hora); luzes.leve(opcoes.leve); medir(); modo(estado); }
/** Os nomes embaixo das barras, nas visões de lado e com dois jogadores. */
function quem() { [heroi, rival].forEach((l, i) => { $('#quem' + i).textContent = (dupla ? `J${i + 1} ` : '') + ((i && rival.apelido) || l.nat.nome); }); }
function pontos() { [heroi, rival, rival].forEach((l, i) => { $('#pts' + i).innerHTML = treino || alvoPts < 2 ? '' : [0, 1].map((k) => `<i class="${l.pts > k ? 'v' : ''}"></i>`).join(''); }); }
/** Troca de cena sem corte: o último quadro fica por cima e se desfaz enquanto a cena nova já corre por baixo. */
function funde(f) { const q = $('#funde'); desenha(); q.width = innerWidth; q.height = innerHeight; q.getContext('2d').drawImage(render.domElement, 0, 0, q.width, q.height); q.className = ''; void q.offsetWidth; q.className = 'vai'; depois(0, () => { f(); corte = true; }); }
let corte = false;
/** A cinemática de antes da luta (abertura.js): aqui, só os números da contagem, que aparecem por cima da cena. Um toque pula para a contagem. */
const abertura = criarAbertura({ luzes, fx, som, treme: (n) => fx.treme(n), dupla: () => [heroi, rival], retrato: () => camera.aspect < 1, avisos: {
  conta(n) { if (estado !== 'contagem') { prepara(); modo('contagem'); } const e = $('#conta'); $('#conta b').textContent = n; e.className = ''; void e.offsetWidth; e.className = 'on'; },
  fim: lutem,
} });
const semCombo = () => { combo = combo2 = 0; };
function abreLuta() { fila = []; fx.limpa(); ensaio = null; jogo.parada = jogo.tremor = jogo.tTremor = 0; semCombo(); modo('entrada'); $('#entrada').className = 'on'; abertura.comeca(); corte = true; pulando = false; }
function pulaEntrada() { if (estado !== 'entrada' || pulando || abertura.t < 0.25) return; pulando = true; funde(() => { pulando = false; if (estado === 'entrada') { fx.limpa(); abertura.pula(); } }); }
let pulando = false;
/** Zera o que é de cada round: combo, cabeça do rival e direção da câmera. */
function prepara() { semCombo(); lado.corta(); ia.t = 0.8; ia.faz = 'chega'; ia.emenda = 0; ia.passo = 9; ia.caiu = ia.barrou = ia.livre = false; ia.medo = 0; ia.hp = rival.hp; vistas[0].giro = heroi.dir; vistas[1].giro = rival.dir; pontos(); }
function lutem() { modo('luta'); som('gongo'); if (!treino) avisa('Lute!', 0.7); }
function comecarRound() {
  fila = []; fx.limpa(); ensaio = null; jogo.parada = jogo.tremor = jogo.tTremor = 0; const x = visao() === 'lateral' ? 0 : 1; heroi.nasce(x, -3, 0); rival.nasce(-0.6 * x, 3, Math.PI); heroi.encara(99); rival.encara(99);
  prepara(); modo('intro');
  avisa(treino ? 'Treino' : tipo === 'torre' ? andar + 1 + 'º andar' : 'Round ' + round, 1.2); depois(treino ? 0.6 : 1.4, lutem);
}
/** Comemoração de quem venceu: a marca registrada ou o gesto escolhido no guarda-roupa. */
const festeja = (l) => { l.codigo?.limpa(); const v = l.b.visual.vitoria; l.b.fazer(!v || v === 'propria' ? 'vitoria' : 'gesto_' + v); };
function fimRound() {
  const g = heroi.morto ? (rival.morto ? null : rival) : heroi; modo('fim'); vence = g; nocaute = { t: 0, dura: !g || g.pts + 1 >= alvoPts ? 1.15 : 0.5, perde: g ? g.rival : rival, lado: 0 }; jogo.parada = Math.min(jogo.parada, 0.02); som('nocaute'); luzes.vibra(1); { const e = $('#nocaute'); e.className = ''; void e.offsetWidth; e.className = nocaute.dura > 1 ? 'vai final' : 'vai'; } for (const q of fx.pocas) q.fim = true; if (g) { g.pts++; g.defende = false; } som('gongo'); pontos();
  if (!g) avisa('Empate', 1.6); semCombo(); const decide = g?.pts >= alvoPts, cena = decide && !g.morto && opcoes.final; nocaute.cena = cena; /* fica nos dois até a finalização começar */ if (!cena) depois(0.9, () => { if (!g || g.morto) return; if (!decide && g.nat.ruptura && g.rival.selado > 0) devolveTeto(g); else festeja(g); });
  depois(cena ? 2.1 : 2.9, () => { if (cena) funde(() => abreFinal(g)); else if (decide) funde(() => { nocaute.perde.b.raiz.visible = false; fimPartida(g); }); else funde(() => { round++; comecarRound(); }); });
}
/** Entre os rounds, quem trancou a vida máxima do outro a devolve: a câmera fecha no rosto, o olho pulsa, ele baixa o queixo e as correntes da barra arrebentam. */
function devolveTeto(g) {
  const r = g.rival, i = r === heroi ? 0 : 1; nocaute.rosto = true; g.b.fazer('quebraTeto'); som('olho', g); fx.olhoDoVazio(g.b, 1.4, 0.24);
  depois(0.55, () => { barraTeto.parte(i); fx.parteCorrente(r.b.osso('Head', V())); som('elosPartem', g); r.selado = 0; }); for (let k = 1; k <= 8; k++) depois(1.1 + k * 0.05, () => { r.hp = r.nat.vida * k / 8; });
}
/** A finalização: quem ganhou provoca e a cena dele destrói o outro (final.js). Um toque pula para o resultado. */
const final = criarFinal({ fx, luzes, som, festeja, retrato: () => camera.aspect < 1, meia: () => Math.atan(Math.tan(camera.fov * Math.PI / 360) * camera.aspect), avisos: {
  fim: (g) => fimPartida(g), sai: (g) => pulando || terminaFinal(g),
} });
function abreFinal(g) { fila = []; for (const l of [heroi, rival]) l.codigo?.limpa(); fx.limpa(); jogo.parada = jogo.tremor = jogo.tTremor = 0; semCombo(); modo('finaliza'); $('#entrada').className = 'on'; final.comeca(g, g.rival); corte = true; pulando = false; }
function pulaFinal() { if (estado !== 'finaliza' || pulando || final.t < 0.25) return; terminaFinal(final.vencedor); }
function terminaFinal(g) { pulando = true; funde(() => { pulando = false; if (estado === 'finaliza') { fx.limpa(); g.p.y = 0; if (g.final?.sai) festeja(g); fimPartida(g); } }); }
const milhar = (n) => Math.round(n).toLocaleString('pt-BR');
const relogioDe = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
function fimPartida(g) {
  if (dupla) return fimDupla(g);
  const venceu = g === heroi, id = escolha.eu, novoCombo = conta.maior > recordes.combo; vencedor = g; if (venceu) recordes.vitorias++; else recordes.derrotas++; if (novoCombo) recordes.combo = conta.maior;
  let titulo = venceu ? 'Vitória' : 'Derrota', sub = `${NATUREZAS[escolha.eu].nome} contra ${rival.apelido || rival.nat.nome}`; const de = () => abrirMenu();
  let botoes = [[venceu ? 'Outra vez' : 'Revanche', () => iniciar(tipo, andar)], ['Trocar rival', () => { abrirMenu(); $('#lutar').click(); }], ['Início', de]];
  if (tipo === 'torre') {
    const corpo = corpoDe(id), feitos = recordes.torre[corpo] || 0, topo = venceu && andar === ANDARES - 1; if (venceu && andar >= feitos) recordes.torre[corpo] = andar + 1; sub = venceu ? `${andar + 1}º andar vencido.` : `Você caiu no ${andar + 1}º andar.`;
    if (topo) { titulo = 'Topo da Torre'; sub = feitos < ANDARES ? 'O acabamento Ouro está liberado no visual.' : 'A torre é sua de novo.'; som('estrela'); }
    botoes = [venceu && !topo ? ['Próximo andar', () => iniciar('torre', andar + 1)] : [venceu ? 'Outra vez' : 'Tentar de novo', () => iniciar('torre', andar)], ['Torre', () => { abrirMenu(); $('#torre-b').click(); }], ['Início', de]]; if (topo && feitos < ANDARES) botoes.unshift(['Vestir ouro', () => { visuais[id].acabamento = 'ouro'; heroi.b.vestir(visuais[id]); guarda(); abrirMenu(); $('#visual').click(); }]);
  }
  grava('arena-personagem-recordes', recordes); telas.resultado({ venceu, titulo, sub, dados: [['Dano', milhar(conta.dano)], ['Maior combo', 'x' + conta.maior + (novoCombo ? ' recorde' : ''), novoCombo], ['Aparos', conta.aparos], ['Tempo', relogioDe(conta.tempo)]], botoes });
  noResultado(venceu);
}
function noResultado(venceu) { Object.assign(palco, { roda: 0, vroda: 0, gira: false, y: 1.35, z: 1, alvo: 0.35 }); modo('resultado'); if (musica?.quer) musica.fecha(venceu); }
/** Dois jogadores: não conta para os recordes, e o placar de vitórias continua enquanto eles seguirem na revanche. */
function fimDupla(g) {
  const j = g === heroi ? 0 : 1; vencedor = g; serie[j]++; telas.resultado({ venceu: true, titulo: `Jogador ${j + 1} venceu`, sub: `${g.nat.nome} contra ${g.rival.nat.nome}`, dados: [['Vitórias', `${serie[0]} a ${serie[1]}`], ['Tempo', relogioDe(conta.tempo)], ['Maior combo (J1)', 'x' + conta.maior], ['Maior combo (J2)', 'x' + conta.maior2]], botoes: [['Revanche', () => iniciar('dupla')], ['Trocar lutadores', () => { abrirMenu(); $('#dupla-b').click(); }], ['Início', () => abrirMenu()]] });
  noResultado(true);
}
let serie = [0, 0];
/** Os andares da torre: um para cada um dos outros corpos e, no topo, a sombra de quem está subindo. */
function andares(id) {
  const sombra = { ...copia(NATUREZAS[id].rival), pele: '#2b2838', rosto: '#443c55', junta: '#1c1926', energia: '#b48aff', acabamento: 'neon', aura: { op: 'brasas', cor: null } }, ids = CORPOS, i = ids.indexOf(corpoDe(id));
  return [...Array.from({ length: ids.length - 1 }, (_, k) => ids[(i + 1 + k) % ids.length]).map((x) => ({ id: x, nome: NATUREZAS[x].nome, visual: NATUREZAS[x].rival })), { id, nome: 'Sua sombra', visual: sombra, sombra: true }];
}
const mede = (k, a, b) => a + (b - a) * k, nivelDoAndar = (n) => { const k = n / (ANDARES - 1), { aprendiz: a, mestre: m } = NIVEIS; return Object.fromEntries(['dano', 'reage', 'ritmo', 'inteiro', 'impeto', 'esperto'].map((q) => [q, mede(k, a[q], m[q])])); };
/** `t`: 'luta' (melhor de três), 'torre' (um round no andar `n`) ou 'treino'. */
function iniciar(t, n = 0) {
  icone();
  ligaSom(); if (corpo.classList.contains('toque')) { try { document.documentElement.requestFullscreen?.()?.then(() => screen.orientation?.lock?.('landscape')).catch(() => {}); } catch { /* sem tela cheia */ } }
  const id = t === 'torre' ? andares(escolha.eu)[n].id : escolha.rival; if (modelos[id] && (vistos.has('arena') && vistos.has(id) || window.__arena?.congela)) return comeca(t, n); carga.luta(escolha.eu, id, t === 'treino' ? 'Preparando o treino…' : t === 'torre' ? `Andar ${n + 1}…` : 'Abrindo as portas…').then(async () => { await acorda(id); comeca(t, n); await carga.respira(); await carga.respira(); vistos.add('arena').add(id); carga.some(); });
}
/** Quem já apareceu na tela: o corpo está montado e as tintas dele estão prontas. */
const vistos = new Set(), modelos = {};
/** Faz `f`, que põe `id` em cena. Se é a primeira vez dele, avisa antes que vai demorar um pouco. */
function comCarga(id, f) { if (modelos[id] && (vistos.has(id) || window.__arena?.congela)) return f(); carga.mini(id).then(async () => { await acorda(id); f(); vistos.add(id); await carga.respira(); await carga.respira(); carga.some(); }); }
function comeca(t, n) {
  tipo = t; andar = n; dupla = t === 'dupla'; treino = jogo.treino = t === 'treino'; alvoPts = t === 'torre' ? 1 : 2; const a = t === 'torre' ? andares(escolha.eu)[n] : { id: escolha.rival, visual: NATUREZAS[escolha.rival].rival }; rival.vira(a.id, a.visual); rival.apelido = a.nome;
  ia.nivel = t === 'torre' ? nivelDoAndar(n) : NIVEIS[opcoes.nivel]; jogo.dano = dupla ? 1 : ia.nivel.dano * (treino ? 1 : TEMPERAMENTO[a.id][2]); round = 1; heroi.pts = rival.pts = 0; conta = { dano: 0, maior: 0, maior2: 0, aparos: 0, tempo: 0 }; corrida = null; heroi.b.raiz.visible = rival.b.raiz.visible = true; if (treino) { treinoOp.rival = 'parado'; telas.provas(); }
  fx.prepara(); for (const l of [heroi, rival]) l.codigo?.aquece(render, camera, cena); if (treino || !opcoes.entrada) comecarRound(); else abreLuta();
}
function abrirMenu(txt) {
  dupla = false; serie = [0, 0]; treino = jogo.treino = false; ensaio = corrida = null; fila = []; fx.limpa(); jogo.parada = jogo.tremor = 0; rival.vira(escolha.rival, NATUREZAS[escolha.rival].rival); rival.apelido = null; Object.assign(palco, { roda: 0, vroda: 0, gira: false, y: 1.35, z: 1, alvo: null }); modo('menu'); noPalco(heroi);
  telas.inicio(txt || (recordes.vitorias ? `${recordes.vitorias} ${recordes.vitorias > 1 ? 'vitórias' : 'vitória'}, maior combo x${recordes.combo}` : 'Escolha um lutador.'));
}
/** Deixa só um dos dois no palco, na pose de repouso. */
function noPalco(l) { const o = l === heroi ? rival : heroi; l.nasce(0, -0.8, 0); l.dir = 0; l.foco = false; l.b.raiz.visible = true; o.nasce(0, -9, 0); o.b.raiz.visible = false; l.b.fazer('pose'); }
function troca(quem, id) { escolha[quem] = id; guarda(); if (quem === 'eu') { heroi.vira(id, visuais[id]); if (estado === 'vs') noDuelo(); else noPalco(heroi); icone(); } else { rival.vira(id, NATUREZAS[id].rival); if (estado === 'vs') noDuelo(); else rival.b.raiz.visible = false; } }
/** Os dois frente a frente, na tela de escolha do rival. Cada um tem a sua metade da tela e a sua câmera (`duelo` em quadros.js). */
function noDuelo() { heroi.nasce(-3, 0, Math.PI / 2); rival.nasce(3, 0, -Math.PI / 2); heroi.b.raiz.visible = rival.b.raiz.visible = true; heroi.foco = rival.foco = true; }
function pausar(j = 0) { modo('pausa'); telas.pausa(j); }
function continuar() { modo('luta'); }
$('#pausa').onclick = () => estado === 'luta' && pausar();
/** Os botões da tela, com a habilidade do lutador, e, em quem troca de arma, o botão da troca, que mostra a próxima. */
/** Trocar para uma visão de lado no meio da luta traz os dois para a área menor. */
function prendeEm() { if (jogo.raio) for (const l of [heroi, rival]) { const d = Math.hypot(l.p.x, l.p.z); if (d > jogo.raio) { l.p.x *= jogo.raio / d; l.p.z *= jogo.raio / d; } } }
const icone = () => { const h = lutador(jogs.deToque() === 1 ? 1 : 0); if (!h) return; vesteBotoes($('#botoes'), h); const n = h.nat, b = $('#botoes [data-a=troca]'); b.hidden = !n.troca; if (n.troca) { const i = (h.postura + 1) % n.posturas.length; b.querySelector('img').src = armaDe(i, h.coro); b.querySelector('span').textContent = h.coro ? 'Trocar' : n.posturas[i].postura; b.dataset.vai = i; } };

// ---------- demonstração de golpes e desafio do relógio ----------
/** Mostra uma sequência inteira no rival, que fica parado. No início, a câmera vai para o lado; no treino, os dois se ajeitam na arena. D, P e E no começo: correndo, no pulo e saindo da esquiva. */
function ensaia(via, postura = 0) {
  if (ensaio) fimEnsaio(); const menu = estado === 'menu', L = 1.7 + (heroi.nat.raio + NATUREZAS[escolha.rival].raio - 1.28) + ({ D: 2.9, P: 1.3, E: 0.3 }[via[0]] || 0), z = menu ? -0.8 : 0; if (menu) { heroi.nasce(-L / 2, z, Math.PI / 2); rival.nasce(L / 2, z, -Math.PI / 2); } else { const g = visao() === 'padrao' ? vistas[0].giro : lado.yaw - Math.PI / 2, f = dirDe(g); heroi.nasce(-f.x * L / 2, -f.z * L / 2, g); rival.nasce(f.x * L / 2, f.z * L / 2, g + Math.PI); }
  let vira = false; if (heroi.codigo) { if (!postura) heroi.codigo.limpa(); vira = postura; if (vira) heroi.tEsperaH = 0; } else if (heroi.nat.posturas) { heroi.assume(postura, true); icone(); } rival.b.raiz.visible = true; ensaio = { via, i: 0, t: -0.45, fim: 0, menu, vira, mov: V() }; combo = 0; // `vira`: o golpe é da outra forma, e ele se transforma antes, na frente de todos
}
function fimEnsaio() { const { menu, virou } = ensaio; ensaio = null; combo = 0; fx.limpa(); if (menu && estado === 'menu') noPalco(heroi); else if (virou && heroi.postura) { if (heroi.codigo.podeVoltar) heroi.codigo.volte(true); else heroi.codigo.limpa(); } }
function passoEnsaio(dt) {
  const e = ensaio, h = heroi, n = e.via.length, q = e.via[e.i]; e.t += dt; h.en = 100; if (e.t < 0) return;
  if (e.vira) { rival.invuln = Math.max(rival.invuln, 0.1); if (h.postura === e.vira && !h.codigo.muda && h.solto) { e.vira = false; e.virou = true; h.tEsperaH = 0; e.t = -0.25; } else if (h.solto) h.codigo.vaPara(e.vira); if (e.t > 3) fimEnsaio(); return; }
  const antes = /[DPE]/.test(e.via[0]) ? 1 : 0, f = dirDe(h.dir); e.mov.set(0, 0, 0);
  if (e.i >= n) { if (!h.acao) e.fim += dt; } else if (q === 'H') { if (e.i ? h.cadeia === e.i && (h.jato ? h.jato.t > 0.2 : h.b.tAcao > 0.2 || !h.acao) : h.solto) { if (h.habilidade()) e.i++; } else if (e.i && !h.acao) e.fim += dt; }
  else if (q === 'T') { if (h.trocar()) e.i++; else if (!h.acao && !h.tVia) e.fim += dt; }
  else if (q === 'D') { e.mov.copy(f); if (h.correndo && h.distancia() < 3.9 + h.folga) e.i++; } else if (q === 'P') { if (h.noChao) { if (h.solto) h.pular(); } else if (h.vy < 2.6) e.i++; } else if (q === 'E') { if (!e.saiu) { e.saiu = h.esquivar(V(f.x * -0.55 + f.z, 0, f.z * -0.55 - f.x)) === true; e.de = h.p.clone(); } else if (h.tDash > dt && h.p.distanceTo(e.de) > 1) h.tDash = 0.001; // a esquiva inteira iria longe demais para mostrar o golpe
 else if (h.tDash <= 0) e.i++; }
  else if (e.i > antes ? (h.brecha || (e.via[e.i - 1] === 'T' && h.solto && h.tVia > 0)) && h.via === e.via.slice(0, e.i).replaceAll('T', '') : h.solto) { if (e.via[0] === 'D') e.mov.copy(f); if (h.bater(BOTAO[q])) e.i++; } else if (e.i > antes && !h.acao) e.fim += dt;
  if (e.fim > 0.75 || e.t > 8) fimEnsaio();
}
/** Trinta segundos para tirar o máximo de vida do rival parado. */
function relogioDeDano() { if (corrida) { corrida = null; telas.provas(); return; } corrida = { t: 30, dano: 0 }; treinoOp.rival = 'parado'; if (ensaio) fimEnsaio(); telas.provas(); avisa('30 segundos!', 0.9); som('gongo'); }
function passoRelogio(dt) {
  corrida.t -= dt; $('#pv-tempo').textContent = `${Math.max(0, Math.ceil(corrida.t))} s: ${milhar(corrida.dano)}`; if (corrida.t > 0) return;
  const id = escolha.eu, n = Math.round(corrida.dano), antes = recordes.relogio[id] || 0; corrida = null; $('#pv-tempo').textContent = '30 s'; som('gongo'); if (n > antes) { recordes.relogio[id] = n; grava('arena-personagem-recordes', recordes); som('estrela'); } avisa(n > antes ? `Recorde: ${milhar(n)} de dano` : `${milhar(n)} de dano (recorde ${milhar(antes)})`, 2.4);
}

// ---------- palco das telas ----------
const PALCOS = { menu: '#menu .palco', vs: '#vs .palco', torre: '#torre .palco', visual: '#roupas .palco', resultado: '#resultado .palco' }, palco = { roda: 0, vroda: 0, gira: false, y: 1.35, z: 1, alvo: null, py: 1.35, pz: 1, dx: 0, dy: 0 };
const ator = () => (estado === 'torre' ? rival : estado === 'resultado' ? vencedor : heroi), naTela = (p) => { p.project(camera); return { x: (p.x + 1) / 2 * innerWidth, y: (1 - p.y) / 2 * innerHeight }; };
const chaoPalco = (() => { // plataforma hexagonal rente ao chão, com a borda na cor de energia de quem está em cima
  const g = new T.Group(), m = (r0, r1, op, y) => { const o = new T.Mesh(new T.RingGeometry(r0, r1, 6, 1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ transparent: true, opacity: op, depthWrite: false, fog: false })); o.position.y = y; g.add(o); return o; }, placa = m(0, 1.34, 0.5, 0.012), borda = m(1.3, 1.38, 1, 0.016), fora = m(1.56, 1.59, 0.55, 0.014); placa.material.color.set('#1d1e3c'); cena.add(g);
  return (t) => { const a = ator(); g.visible = (/menu|visual|torre/.test(estado) && !ensaio); if (!g.visible) return; g.position.set(a.p.x, 0, a.p.z); fora.rotation.y = t * 0.25; for (const o of [borda, fora]) o.material.color.set(estado === 'visual' ? a.b.visual.energia || PODER[a.id] : PODER[a.id]); };
})();
/** Atrás de cada lutador, nas telas de menu, a luz com as cores dele (fundo.js). Na tela do rival, uma para cada metade. */
const fundos = [criarFundo(cena), criarFundo(cena)];
function noFundo(dt) {
  const duelo = estado === 'vs'; if (!(estado in PALCOS) || ensaio || mostra > 0.02) { fundos.forEach((c) => c.some()); return; }
  const a = duelo ? heroi : ator(); fundos[0].mostra(a.p, camera, CORES[a.id], dt); if (duelo) fundos[1].mostra(rival.p, camera2, CORES[rival.id], dt); else fundos[1].some();
}
let toques = 0, tToque = 0;
function tocaPalco(x, y) {
  const a = ator(), p = V(), topo = (a.b.osso('Head', p), naTela(p)), pe = naTela(a.p.clone()), h = pe.y - topo.y; if (Math.abs(x - pe.x) > h * 0.42 || y < topo.y - h * 0.2 || y > pe.y + h * 0.08) return;
  $('#dica')?.classList.add('foi'); cutuca(x < pe.x ? -1 : 1, (pe.y - y) / h);
}
/** O lutador reage ao toque: um gesto, um golpe ou, com insistência, fica tonto. */
function cutuca(lado = 1, alto = 0.7) {
  const g = heroi.gato; if (g?.sozinho && estado === 'visual') { g.empe = false; g.faz(['mia', 'ronrona', 'coca'][Math.floor(Math.random() * 3)]); som('gatoMia', { p: g.pos }); return; }
  if (ensaio || estado === 'vs') return; const a = ator(), b = a.b; toques = relogio - tToque < 0.9 ? toques + 1 : 1; tToque = relogio;
  const p = a.p.clone().setY(0.2 + alto * 2); fx.anel(p, b.cor.energia.value, 0.2, 0.85, 0.35); fx.estilhaca(p, 7, ['#' + b.cor.energia.value.getHexString(), '#ffffff'], { f: 3.4, t: 0.09, d: 0.45, g: 4 });
  if (a.tonto > 0) return; if (toques >= 6) { toques = 0; a.tonto = 1.7; b.fazer('atordoado'); fx.atordoa(a); som('quebra'); return; }
  if (toques > 1) { b.sente(lado * 0.8, -1, 0.75, alto > 0.75 ? 'cabeca' : alto > 0.35 ? 'barriga' : 'perna'); som('bloqueio'); return; }
  const gestos = ['propria', 'chamar', 'peito', 'reverencia', 'gargalhada', 'pescoco', 'punho'], golpes = Object.keys(a.kit).filter((k) => /^E?[SCF]+$/.test(k)); if (Math.random() < 0.5) { b.fazer('gesto_' + gestos[Math.floor(Math.random() * gestos.length)]); som('provoca'); } else a.golpear(golpes[Math.floor(Math.random() * golpes.length)]);
}

// ---------- câmera ----------
/** Câmera das provocações: ângulo a partir das costas dele, distância, altura da câmera e do ponto para onde olha. Cada lutador muda o que precisar em `terror.cam`; `foco`: no celular em pé, quanto do caminho até o rival a mira anda. */
const TELA = { a: 2.16, r: 7.8, y: 0.85, mira: 1.95 }; let cena3 = TELA;
let mostra = 0, cena1 = 0, cena2 = 0, lente = 50, tombo = 0, eraDividida = false; const posCam = V(0, 2, 8), olho = V(0, 1.4, 0);
/** A câmera de costas de cada jogador: direção, abertura e desvio. A segunda só anda com a tela dividida. */
const vistas = [0, 1].map(() => ({ giro: 0, zoom: 0, desvia: 0, abre: 0, p: V(), o: V(), seco: true })), lado = criarLateral();
/** Atrás do lutador `h`, por cima do ombro, olhando para o rival `r`. */
function costas(v, h, r, dt, retrato, asp) {
  const A = QUADROS[h.nat.quadro || h.id].luta, Q = (v.quadro ??= { ...A }); for (const n in A) Q[n] += (A[n] - Q[n]) * (v.seco ? 1 : amort(5, dt)); // o Colosso é bem maior: a câmera recua e sobe sem pular
  const vivo = !r.morto, L = Math.hypot(r.p.x - h.p.x, r.p.z - h.p.z); if (vivo && L > 0.8 && !h.pego && !r.pego) v.giro += limita(difAng(Math.atan2(r.p.x - h.p.x, r.p.z - h.p.z), v.giro) * amort(L < 2 ? 3 : 5, dt), -4.6 * dt, 4.6 * dt); // com teto: num arremesso para o outro lado, a câmera dá a volta sem chicotear
  // de perto a câmera entra na briga; de longe, abre para caberem os dois
  v.zoom += ((vivo ? (L < 3.5 ? -0.42 * limita((3.5 - L) / 2, 0, 1) : L < 8 ? (L - 3.5) * 0.17 : 0.77 + Math.min(L - 8, 9) * 0.24) : 0.3) - v.zoom) * amort(5, dt); // 0,08 por quadro
  const cabeu = retrato ? Math.asin(limita((0.68 * 0.554 * asp * (6.8 + v.zoom + 0.93 * L) + 0.35 * Q.lado) / Math.max(L, 0.1), 0, 0.99)) : 0; // em pé: até onde dá para abrir sem o rival sair pelo lado (0,554 = meia lente de 58°)
  v.desvia += ((vivo ? (retrato ? Math.min(cabeu, 0.3 + Q.abre * 1.6 + 0.36 * (1 - limita((L - 1.4) / 4, 0, 1))) : 0.36 + Q.abre + 0.26 * (1 - limita((L - 1.4) / 3, 0, 1))) : 0.1) - v.desvia) * amort(4, dt);
  const f = dirDe(v.giro + v.desvia), l = V(-f.z, 0, f.x), D = (retrato ? 6.8 * (0.5 + Q.D / 8.4) : Q.D) + v.zoom * (retrato ? 1.2 : 1), o = h.p.clone().add(V(0, 1.42 - h.p.y * 0.4, 0)).addScaledVector(l, retrato ? 0.35 * Q.lado : Q.lado), p = o.clone().addScaledVector(f, -D); p.y += Q.sobe + (retrato ? 0.75 : 0); o.y -= retrato ? 0.3 : 0.18; // em pé a tela é estreita: a câmera sobe e vai mais para o lado, para o corpo não tapar o rival
  o.addScaledVector(f, 3); let abre = 0;
  if (retrato) { const antes = Math.hypot(p.x - h.p.x, p.z - h.p.z); dentroDoMuro(p); abre = limita(1.25 * (1 - Math.hypot(p.x - h.p.x, p.z - h.p.z) / antes), 0, 1); }
  v.abre += (abre - v.abre) * amort(8, dt); if (v.abre > 0.005) o.lerp(V(h.p.x, 1.05, h.p.z).lerp(V(r.p.x, 1.05, r.p.z), vivo ? limita(0.7 / Math.max(L, 0.1), 0.12, 0.34) : 0), v.abre); // em pé, encostado no muro, a câmera não recua: olha para o meio dos dois e abre a lente
  return { p, o, D, l, L };
}
/** O que sobra na tela do rival entre o título e os nomes. */
function espacoDuelo() { const r = $(PALCOS.vs).getBoundingClientRect(), alto = Math.max(r.top, $('#vs > header').getBoundingClientRect().bottom - 10), h = Math.max(innerHeight * 0.42, r.bottom - alto); return { h: h / innerHeight, dy: 0.5 - (alto + h / 2) / innerHeight }; } // com pouco espaço, os nomes passam por cima das pernas
/** A câmera de um dos dois na tela do rival: da cintura para cima, virado para o outro. `s`: -1 à esquerda da tela, 1 à direita. */
function doDuelo(l, s, h, asp) { const Q = QUADROS[l.id].duelo, { d, lente } = trecho(Q.alto, 1.5, Q.lente, h * 0.96, 0.9, asp), a = l.dir + s * Q.a; return { Q, lente, p: V(l.p.x + Math.sin(a) * d, Q.cam, l.p.z + Math.cos(a) * d), o: V(l.p.x, Q.mira, l.p.z) }; }
/** Os botões da tela estão à vista? */
const comBotoes = () => corpo.classList.contains('toque') && !/no-controle|sem-toque/.test(corpo.className);
const dentroDoMuro = (p) => { const q = Math.hypot(p.x, p.z); if (q > RAIO + 1.6) { p.x *= (RAIO + 1.6) / q; p.z *= (RAIO + 1.6) / q; } return p; };
function filmar(dt) {
  const div = dividida(), duelo = estado === 'vs', W = innerWidth, H = innerHeight, aspecto = duelo ? W / 2 / H : div ? (W < H ? W / (H / 2) : W / 2 / H) : W / H, retrato = aspecto < (div ? 0.8 : 1), deLado = visao() !== 'padrao' && /luta|intro|contagem|fim|pausa/.test(estado); let p, o, k = 9, dx = 0, dy = 0, tomba = 0, alvoLente = /entrada|contagem/.test(estado) ? abertura.lente : !retrato || estado in PALCOS ? 50 : 58;
  { const a = estado in PALCOS ? (estado === 'vs' ? null : ator()) : heroi, T_ = a?.nat.terror, sim = !deLado && !div && a?.golpe?.aura && a.b.tAcao > 0.2 && a.b.tAcao < T_.solta + (estado in PALCOS ? 1.5 : 0.42); if (sim) cena3 = { ...TELA, ...T_.cam }; mostra += ((sim ? 1 : 0) - mostra) * amort(sim ? 3.4 : 6, dt); if (mostra < 0.002) mostra = 0; } // a cena da provocação começa: a câmera dá a volta para mostrar
  if (estado === 'finaliza' && final.fase) { [p, o] = final.camera(); k = 40; mostra = 0;
  } else if (estado === 'entrada') { [p, o] = abertura.camera(); k = 40; if (abertura.cortou()) corte = true;
  } else if (estado in PALCOS) {
    // cada lutador com o seu enquadramento (quadros.js), no espaço livre entre os painéis da tela
    const r = $(PALCOS[estado]).getBoundingClientRect(), q = palco, dica = estado === 'menu' ? 20 : 0, h = Math.max(60, r.height - dica) / H, w = Math.max(60, r.width) / W; k = 7; dx = 0.5 - (r.left + r.width / 2) / W; dy = 0.5 - (r.top + (r.height - dica) / 2) / H; // a dica do toque fica embaixo dos pés
    if (duelo) { const e = espacoDuelo(), c = doDuelo(heroi, -1, e.h, aspecto); p = c.p; o = c.o; dx = 0; dy = e.dy; alvoLente = c.lente; tomba = c.Q.tomba || 0; }
    else if (ensaio) { const d = cabe(3.1, 4.4, 50, h * 0.92, w, aspecto); p = V((heroi.p.x + rival.p.x) / 2, 1.4, -0.8 + d); o = p.clone().setZ(-0.8).setY(1.35); }
    else {
      const A = ator(), T = QUADROS[A.id], Q = estado === 'resultado' ? T.vitoria : estado === 'torre' ? { ...T.palco, topo: Math.max(T.palco.topo, T.vitoria.topo) } : T.palco, roupa = estado === 'visual'; if (q.gira) q.roda += dt * 0.7; q.vroda *= Math.exp(-3.2 * dt); if (!arrasta) q.roda += q.vroda * dt; if (q.alvo !== null) q.roda += Math.atan2(Math.sin(-q.alvo - q.roda), Math.cos(-q.alvo - q.roda)) * amort(5, dt);
      q.py += (q.y - q.py) * amort(6, dt); q.pz += (q.z - q.pz) * amort(6, dt); let y, d, cam, a = A.dir - q.roda;
      if (roupa) { const todo = limita(q.pz * 2 - 1, 0, 1), mais = Math.max(0, Q.topo - 2.95) * todo; y = q.py + mais / 2; cam = y + 0.05; d = cabe(2.95 + mais, 2.15, 50, h * 0.92, w, aspecto) * q.pz; } // no guarda-roupa a câmera fica neutra, para comparar as peças; de corpo inteiro, só cuida de não cortar a arma
      else { ({ d, y, lente: alvoLente } = inteiro(Q, Q.lente, h * 0.94, w, aspecto)); cam = Q.cam; a += Q.a ?? LADO; tomba = Q.tomba || 0; }
      if (mostra) { const m = mostra * mostra * (3 - 2 * mostra); a += difAng(A.dir + cena3.a - Math.PI, a) * m; d += (cena3.r * limita(0.98 / h, 1, 1.3) - d) * m; cam += (cena3.y - cam) * m; y += (cena3.mira - y) * m; tomba *= 1 - m; k = 7 + 12 * m; } // a provocação enche a arena: vale a câmera que ela tem na luta
      d = Math.min(d, 12.5); p = V(A.p.x + Math.sin(a) * d, cam, A.p.z + Math.cos(a) * d); o = V(A.p.x, y, A.p.z);
    }
  } else {
    if (corte) lado.corta();
    if (deLado) { [p, o] = lado.passo(visao(), heroi, rival, dt, { aspecto, livre: comBotoes() && !retrato ? 0.74 : 1, gigante: !!(heroi.golpe?.aura || rival.golpe?.aura) }); k = 22; alvoLente = lado.lente; if (comBotoes() && !retrato && estado !== 'fim') dx = opcoes.canhoto ? -0.09 : 0.09; }
    else {
      const v = vistas[0], c = costas(v, heroi, rival, dt, retrato, aspecto), { D, l, L } = c; ({ p, o } = c); alvoLente += 21 * v.abre;
      if (mostra) { const w = mostra * mostra * (3 - 2 * mostra), g = v.giro + v.desvia + (retrato ? cena3.a + 0.34 : cena3.a) * w, x = dirDe(g), R = D + ((retrato ? cena3.r * 1.2 : cena3.r) - D) * w, a = heroi.p.clone().addScaledVector(l, QUADROS[heroi.id].luta.lado * (retrato ? 0.35 : 1) * (1 - w)).addScaledVector(x, -R); a.y = p.y + (cena3.y - p.y) * w; p.lerp(a, Math.min(1, w * 6)); o.lerp(heroi.p.clone().addScaledVector(dirDe(heroi.dir), rival.morto ? 0 : retrato ? limita(L * (cena3.foco || 0.16), 0, 2.4) : limita(L * 0.32, 0, 1.9)).setY(cena3.mira), w); k = 9 + 14 * Math.min(1, w * 6); }
    }
    // golpe final: a câmera sai de onde estava e pega os dois de lado, de perto; depois, mostra quem venceu
    const n = estado === 'fim' ? nocaute : null, perto = n && (n.cena || n.t < n.dura + 0.3); cena1 += ((perto ? 1 : 0) - cena1) * amort(perto ? 11 : 4, dt); cena2 += ((n && !perto && vence && !vence.morto ? 1 : 0) - cena2) * amort(3.2, dt);
    if (n) {
      const m = n.perde, g = m.rival, e = m.p.clone().sub(g.p).setY(0), E = e.length() || 1, longe = E > 4, c = longe ? m.p.clone() : m.p.clone().add(g.p).multiplyScalar(0.5); e.multiplyScalar(1 / E); n.lado ||= (posCam.x - c.x) * e.z - (posCam.z - c.z) * e.x > 0 ? 1 : -1; if (deLado) alvoLente += (50 - alvoLente) * Math.min(1, cena1 + cena2);
      const x = V(e.z, 0, -e.x).multiplyScalar(n.lado).addScaledVector(e, 0.5 - 0.3 * n.t).normalize(), R = (retrato ? 6.9 : 3.3) + (longe ? 0.6 : E * 0.42), a = c.clone().setY(0).addScaledVector(x, R); a.y = 0.8; p.lerp(a, cena1); o.lerp(c.setY(1.15 + limita(m.p.y, 0, 2) * 0.5), cena1); k = Math.max(deLado ? 22 * (1 - cena1) : 0, 9 + 7 * cena1);
      if (cena2 > 0.002) { const v = vence, Q = QUADROS[v.id].vitoria, b = v.dir + (0.75 + 0.3 * Math.abs(Q.a)) * n.lado, { d: D2, y: Y2, lente: L2 } = inteiro(Q, Q.lente, 0.86, 0.9, aspecto); alvoLente += (L2 - alvoLente) * cena2; tomba = (Q.tomba || 0) * cena2; if (n.rosto) { const c = v.b.osso('Head', V()), a = v.dir + 0.42, d = retrato ? 3 : 2.1; p.lerp(V(c.x + Math.sin(a) * d, c.y + 0.04, c.z + Math.cos(a) * d), cena2); o.lerp(c.setY(c.y - 0.06), cena2); k = 9 + 5 * cena2; } else { p.lerp(V(v.p.x + Math.sin(b) * D2, Q.cam, v.p.z + Math.cos(b) * D2), cena2); o.lerp(V(v.p.x, Y2, v.p.z), cena2); } }
    }
    dentroDoMuro(p); if (estado === 'contagem') { abertura.camera([p, o]); k = 40; } // a câmera da cena vai virando a da luta
  }
  if (corte) { corte = false; posCam.copy(p); olho.copy(o); palco.dx = dx; palco.dy = dy; cena1 = cena2 = 0; lente = alvoLente; tombo = tomba; vistas[1].seco = true; }
  posCam.lerp(p, amort(k, dt)); olho.lerp(o, amort(k + 3, dt)); camera.position.copy(posCam); palco.dx += (dx - palco.dx) * amort(9, dt); palco.dy += (dy - palco.dy) * amort(9, dt);
  let sx = 0, sy = 0; if (jogo.tTremor > 0) { jogo.tTremor -= dt; if (opcoes.tremor) { const a = Math.random() * 6.283; sx = Math.cos(a) * jogo.tremor; sy = Math.sin(a) * jogo.tremor; } } else jogo.tremor = 0;
  lente = deLado || estado in PALCOS ? lente + (alvoLente - lente) * amort(estado === 'contagem' ? 1.9 : deLado ? 9 : 7, dt) : alvoLente; tombo += (tomba - tombo) * amort(7, dt); const w = aspecto * H; camera.fov = lente; camera.setViewOffset(w, H, palco.dx * w + sx, palco.dy * H + sy, w, H); /* a proporção sai daqui: com a tela dividida, a da metade */ camera.lookAt(olho); if (Math.abs(tombo) > 1e-4) camera.rotateZ(tombo); camera.updateMatrixWorld();
  if (duelo) { // a metade do rival
    const v = vistas[1], c = doDuelo(rival, 1, espacoDuelo().h, aspecto), C = camera2, q = amort(k, dt); if (v.seco || !eraDividida) { v.seco = false; v.p.copy(c.p); v.o.copy(c.o); v.lente = c.lente; v.tombo = -(c.Q.tomba || 0); }
    v.p.lerp(c.p, q); v.o.lerp(c.o, amort(k + 3, dt)); v.lente += (c.lente - v.lente) * q; v.tombo += (-(c.Q.tomba || 0) - v.tombo) * q; C.position.copy(v.p); C.fov = v.lente; C.setViewOffset(w, H, 0, palco.dy * H, w, H); C.lookAt(v.o); C.rotateZ(v.tombo); C.updateMatrixWorld();
  }
  if (div) { // a metade do jogador 2
    const v = vistas[1], c = costas(v, rival, heroi, dt, retrato, aspecto), q = estado === 'contagem' ? 40 : 9, C = camera2; dentroDoMuro(c.p); if (estado === 'contagem') abertura.camera([c.p, c.o]); if (v.seco || !eraDividida) { v.seco = false; v.p.copy(c.p); v.o.copy(c.o); }
    v.p.lerp(c.p, amort(q, dt)); v.o.lerp(c.o, amort(q + 3, dt)); C.position.copy(v.p); C.fov = lente + 21 * (v.abre - vistas[0].abre); C.setViewOffset(w, H, sx, sy, w, H); C.lookAt(v.o); C.updateMatrixWorld();
  } eraDividida = div || duelo;
}
/** Desenha a cena: numa tela só ou, com a tela dividida, uma metade para cada câmera: lado a lado no celular deitado; em pé, o jogador 1 embaixo. A sombra é calculada uma vez. */
function desenha() {
  const duelo = estado === 'vs'; if (!duelo && !dividida()) { render.render(cena, camera); return; } const W = innerWidth, H = innerHeight, m = Math.round(W / 2), n = Math.round(H / 2), auto = render.shadowMap.autoUpdate; render.setScissorTest(true);
  (W < H && !duelo ? [[camera, 0, 0, W, n], [camera2, 0, n, W, H - n]] : [[camera, 0, 0, m, H], [camera2, m, 0, W - m, H]]).forEach(([c, ...q], i) => { render.setViewport(...q); render.setScissor(...q); render.shadowMap.autoUpdate = auto && !i; if (duelo) { heroi.b.raiz.visible = fundos[0].grupo.visible = !i; rival.b.raiz.visible = fundos[1].grupo.visible = !!i; if (heroi.gato) heroi.gato.raiz.visible = !i; if (rival.gato) rival.gato.raiz.visible = !!i; } render.render(cena, c); }); if (duelo) { heroi.b.raiz.visible = rival.b.raiz.visible = true; for (const l of [heroi, rival]) if (l.gato) l.gato.raiz.visible = true; } // na tela do rival, um não aparece na metade do outro
  render.shadowMap.autoUpdate = auto; render.setScissorTest(false); render.setViewport(0, 0, W, H);
}

// ---------- fotos ----------
const camFoto = new T.PerspectiveCamera(26, 1, 0.1, 60), fundoFoto = new T.Color();
/** Fotografa o herói com outro visual num canto da tela e copia para `quadro`, antes de o jogo desenhar por cima. */
function fotografa(quadro, visual, { y = 1.35, d = 6.6, a = 0.45, fov = 26, fundo = '#23244a', gato = null } = {}) { // `gato`: 'so' = só ele, sem o dono; 'junto' = os dois
  const G = gato === 'so' && heroi.gato, junto = gato && heroi.gato, b = heroi.b, W = quadro.width, H = quadro.height, pr = render.getPixelRatio(), atual = b.roupa || b.visual, some = cena.children.filter((o) => o.visible && o !== b.raiz && !(junto && o === junto.raiz) && !o.isLight), [fu, sombra] = [cena.background, render.shadowMap.autoUpdate], de = G ? G.raiz : b.raiz, g = de.rotation.y + a, p = de.position, c = camFoto, via = b.raiz.visible;
  if (visual !== atual) b.vestir(visual); some.forEach((o) => { o.visible = false; }); b.raiz.visible = !G; if (junto) for (const e of junto.vivos) if (e.peca.mostra) e.f(e.o, junto.t, junto, 0, e); cena.background = fundoFoto.set(fundo); render.shadowMap.autoUpdate = false;
  c.fov = fov; c.aspect = W / H; c.position.set(p.x + Math.sin(g) * d, p.y + y + 0.12, p.z + Math.cos(g) * d); c.lookAt(p.x, p.y + y, p.z); c.updateProjectionMatrix();
  render.setViewport(0, 0, W / pr, H / pr); render.setScissor(0, 0, W / pr, H / pr); render.setScissorTest(true); render.render(cena, c);
  quadro.getContext('2d').drawImage(render.domElement, 0, render.domElement.height - H, W, H, 0, 0, W, H);
  render.setScissorTest(false); render.setViewport(0, 0, innerWidth, innerHeight); render.shadowMap.autoUpdate = sombra; cena.background = fu; b.raiz.visible = via; some.forEach((o) => { o.visible = true; }); if (visual !== atual) b.vestir(atual);
}

// ---------- laço ----------
function passo(dt) {
  if (estado === 'pausa') return;
  // parada no impacto: os dois congelam pelos quadros do golpe, e quem apanhou vibra
  if (jogo.parada > 0) { const k = Math.min(jogo.parada, dt); jogo.parada -= k; dt -= k; const b = jogo.abalado?.b; if (jogo.parada > 1e-6) { if (b) { b.vibra = b.vibra > 0 ? -0.03 : 0.03; b.corpo.position.x = b.vibra; } return; } jogo.parada = 0; if (b) b.corpo.position.x = 0; if (dt < 1e-5) return; }
  for (const f of fila.splice(0)) { f.s -= dt; if (f.s <= 0) f.f(); else fila.push(f); }
  const cena0 = /entrada|contagem/.test(estado); if (cena0) abertura.passo(dt); if (estado === 'finaliza') final.passo(dt);
  if (ensaio) passoEnsaio(dt); const lutando = /entrada|contagem|luta|intro|fim|finaliza|vs/.test(estado) || !!ensaio, solo = /menu|visual|torre|resultado/.test(estado) && !ensaio;
  if (jogando()) guia(heroi, 0); else { heroi.mov.copy(ensaio ? ensaio.mov : cena0 ? abertura.mov(heroi) : V()); heroi.segura = heroi.defende = false; } heroi.foco = lutando;
  if (treino || ensaio) {
    const modoR = ensaio ? 'parado' : treinoOp.rival; if (modoR === 'luta') pensar(dt); else { rival.mov.set(0, 0, 0); rival.foco = true; rival.defende = modoR === 'defende' && !rival.ocupado; if (modoR === 'defende' && rival.eras < -1.5) rival.en = Math.min(100, rival.en + 60 * dt); }
    if (rival.eras < -1.5 && !rival.marcas && !rival.poca) rival.hp = Math.min(rival.teto, rival.hp + rival.nat.vida * 0.4 * dt); if (rival.eras < -4) rival.selado = 0; const piso = rival.nat.vida * (corrida ? 0.7 : 0.25); if (rival.hp < piso) { rival.hp = piso; rival.selado = Math.min(rival.selado, rival.nat.vida - piso); } heroi.en = Math.min(100, heroi.en + 14 * dt); if (modoR === 'luta' && heroi.hp < heroi.nat.vida * 0.3) heroi.hp = heroi.teto;
  } else if (dupla) { rival.foco = lutando; if (jogando()) guia(rival, 1); else { rival.mov.set(0, 0, 0); rival.segura = rival.defende = false; } } else pensar(dt); if (cena0) rival.mov.copy(abertura.mov(rival)); if (plano() && !dupla) naLinha(rival, dt);
  const vida = rival.hp; heroi.passo(dt); rival.passo(dt); heroi.aura.passo(dt, heroi); rival.aura.passo(dt, rival); const dano = Math.max(0, vida - rival.hp);
  if (estado === 'luta') { conta.tempo += dt; conta.dano += dano; if (corrida && !ensaio) { corrida.dano += dano; passoRelogio(dt); } }
  if (solo) { const a = ator(); if (a && !a.morto && !a.tonto && !a.b.acao) { if (estado === 'resultado') { if ((a.descanso = (a.descanso || 0) + dt) > 1.6) { a.descanso = 0; festeja(a); } } else a.b.fazer('pose'); } if (a && estado !== 'resultado') { const v = a.acao === 'pose' ? amort(5, dt) : 0; a.p.x -= a.p.x * v; a.p.z += (-0.8 - a.p.z) * v; a.dir += difAng(0, a.dir) * v; } }
  if (plano()) prendeNaLinha(dt);
  const d = rival.p.clone().sub(heroi.p); d.y = 0; let L = d.length(); if (L < 1e-3) { d.set(0, 0, 1e-3 * (heroi.dir > 1.57 || heroi.dir < -1.57 ? -1 : 1)); L = 1e-3; } const MIN = heroi.nat.raio + rival.nat.raio - Math.max(heroi.junto, rival.junto); const some = (l) => l.codigo?.foraDeFase, saindo = Math.max(heroi.codigo?.tFase || 0, rival.codigo?.tFase || 0); /* um corpo fora de fase passa por dentro do outro; parou dentro dele, os dois se afastam sem tranco */ if (L < MIN && !some(heroi) && !some(rival) && !(plano() && (heroi.tDash > 0 || rival.tDash > 0)) && Math.abs(rival.p.y - heroi.p.y) < (plano() ? 1.05 : 1.8) && !rival.morto && !heroi.morto && !heroi.guiado && !rival.guiado && !heroi.pego && !rival.pego && !heroi.vulto && !rival.vulto) { d.multiplyScalar((MIN - L) / L / 2 * (plano() && Math.abs(rival.p.y - heroi.p.y) > 0.05 ? 0.22 : saindo > 0 ? 0.24 : 1)); rival.p.add(d); heroi.p.sub(d); }
  if (estado === 'luta' && !treino && (heroi.morto || rival.morto)) fimRound();
  tCombo -= dt; if (tCombo <= 0 && combo) combo = 0; tCombo2 -= dt; if (tCombo2 <= 0 && combo2) combo2 = 0; telas.passo(dt);
}
/** Lateral fixa: quem o computador controla também só anda na linha. Em vez de rodear, ele avança e recua. */
function naLinha(l, dt) { const m = l.mov; if (Math.abs(m.x) > 0.05 && Math.abs(m.z) < 0.25) m.z = Math.sin(relogio * 2.3) * Math.abs(m.x) * 0.9; m.x = 0; }
/** Lateral fixa: os dois ficam na mesma linha e a borda da tela segura quem tenta se afastar demais. */
function prendeNaLinha(dt) {
  const M = maxEntre(innerWidth / innerHeight), [a, b] = heroi.p.z < rival.p.z ? [heroi, rival] : [rival, heroi]; for (const l of [heroi, rival]) { if (l.tDash > 0 && Math.abs(l.dirDash.x) > 0.01) l.dirDash.set(0, 0, Math.sign(Math.abs(l.dirDash.z) > 0.3 ? l.dirDash.z : l.p.z - l.rival.p.z) || 1); l.p.x -= l.p.x * amort(estado === 'luta' ? 26 : 5, dt); l.v.x = l.emp.x = 0; }
  const sobra = b.p.z - a.p.z - M; if (sobra > 0) { const fa = Math.max(0, -(a.v.z + a.emp.z)) + 0.01, fb = Math.max(0, b.v.z + b.emp.z) + 0.01, k = fa / (fa + fb); a.p.z += sobra * k; b.p.z -= sobra * (1 - k); }
}
const ESC = (id, x) => { $(id).style.transform = `scaleX(${limita(x, 0, 1)})`; }, atraso = [100, 100], firmes = [100, 100], acidos = ['0', '0'], cargas = ['0', '0'], caras = ['', ''], passivas = [null, null], tp = V();
/** Contador de cada passiva, em três hexágonos: [acesos, tempo que resta (0 a 1), completo]. */
const cargasDe = (l) => { const k = l.nat; return l.postura && l.codigo ? l.codigo.cargas() : k.sincronia ? [l.sinc, l.sinc ? l.tSinc / k.sincronia.dura : 0, l.sinc >= k.sincronia.max] : k.nega ? [l.tNega > 0 ? Math.floor(3 * (1 - l.tNega / l.tNegaMax)) : 3, l.tNega > 0 ? 1 - l.tNega / l.tNegaMax : 1, !(l.tNega > 0)] : k.harmonia ? [l.harmonia, l.harmonia ? l.tHarmonia / k.harmonia.dura : 0, l.harmonia >= k.harmonia.max] : l.coro ? [l.coro.minhas.length, l.coro.minhas.length ? Math.max(...l.coro.minhas.map((a) => 1 - a.t / a.dura)) : 0, !!l.coro.par] : k.aneis ? [Math.floor(l.aneis / 2), l.aneis ? l.tAnel / k.aneis.dura : 0, l.aneis >= k.aneis.max] : k.brasaLatente ? [l.zonas.length, l.zonas.length ? Math.max(0, 1 - Math.min(...l.zonas.map((z) => z.t)) / k.brasaLatente.dura) : 0, l.zonas.length >= k.brasaLatente.max] : k.impeto ? [Math.ceil(l.impeto / 2 - 0.01), l.impeto / k.impeto.max, l.impeto >= k.impeto.max] : k.infecta ? [Math.ceil((l.rival?.infeccao || 0) * 0.75 - 0.01), (l.rival?.tInfeccao || 0) / k.infecta.dura, l.rival?.infeccao >= k.infecta.max] : k.capacitor ? [l.reserva, l.reserva / k.capacitor.max, l.reserva >= k.capacitor.max] : k.pavor ? [Math.ceil((l.rival?.pavor || 0) * 0.6), (l.rival?.tPavor || 0) / k.pavor.dura, l.rival?.pavor >= k.pavor.max] : k.peso ? [Math.min(3, Math.ceil(l.peso / k.peso.max * 3 - 0.35)), l.peso / k.peso.max, l.peso >= k.peso.max] : k.calor ? [l.tNova > 0 ? 3 : Math.floor(l.calor / 33.4), l.tNova > 0 ? l.tNova / k.calor.nova : l.calor / 100, l.tNova > 0] : k.vapor ? [l.pressao, l.tPressao / k.vapor.dura, l.pressao >= k.vapor.max] : k.petala ? [Math.ceil((l.rival?.petalas || 0) * 0.6), (l.rival?.tPetala || 0) / k.petala.dura, l.rival?.petalas >= k.petala.avisa] : k.fenda ? [l.rival?.fendas || 0, (l.rival?.tFenda || 0) / k.fenda.dura, l.rival?.fendas >= k.fenda.max] : k.baluarte ? [l.carregado ? 3 : l.blocos, l.carregado || l.blocos ? 1 : 0, l.carregado] : k.navalha ? [l.navalha >= k.navalha.max ? 3 : Math.min(3, l.fios % k.navalha.cada || (l.navalha ? 3 : 0)), l.tFio / TCOMBO, l.navalha > 0] : k.frenesi ? [l.frenesi, l.frenesi / k.frenesi.max, l.frenesi >= k.frenesi.max] : k.troca ? [l.postura + 1, l.tAparo > 0 ? 1 : 1 - l.tTroca / (k.troca.espera / 60), l.embalo > 0 || l.tAparo > 0] : k.presenca ? [l.rival?.intimidado > 0 ? 3 : 0, (l.rival?.intimidado || 0) / k.presenca.dura, l.rival?.intimidado > 0] : k.condutor ? [l.raios, l.raios ? l.tRaio / k.condutor.dura : 0, l.eletrico] : [0, 0, false]; };
/** A passiva está valendo agora? `n`: as cargas dela. A do Bruto e as da alma de Impacto e de Sombra valem sempre; a do Séptico, enquanto o rival tem ácido; a da Sombra, logo depois de trocar de arma. */
const passivaAcesa = (l, n) => { const k = l.nat; return l.codigo && l.postura ? true : k.nega ? !(l.tNega > 0) : l.coro ? !k.harmonia || l.harmonia > 0 : k.acido ? l.rival?.marcas > 0 : k.troca ? l.embalo > 0 || l.tAparo > 0 : l.id === 'bruto' || n > 0; };
/** As barras do alto à direita repetem as do rival, que nas outras visões ficam em cima da cabeça dele. */
const ESPELHO = ['hp1', 'at1', 'en1', 'fi1', 'ac1', 'pr1', 'pt1'].map((n) => [n, n + 'b']);
const barraTeto = criarTeto();
/** O estado dos botões da tela: energia que falta, elo que pode sair, arma da vez. */
function botoesDe(h) { const elo = h.cadeia, bh = $('#botoes [data-a=habilidade]'); bh.classList.toggle('vazio', h.tEsperaH > 0 || h.en < (elo ? h.kit.H[elo].custo : h.custoH)); { const e = h.tEsperaH > 0 && !h.coro?.par ? '' + Math.ceil(h.tEsperaH) : ''; if ((bh.dataset.espera || '') !== e) { if (e) bh.dataset.espera = e; else delete bh.dataset.espera; } } bh.classList.toggle('elo', !!h.coro?.par || (elo > 0 && h.en >= (h.kit.H[elo]?.custo ?? 99))); if (h.coro) { if (h.coro.par) bh.classList.remove('vazio'); const s = habilidadeAgora(h), i = bh.querySelector('img'); if (i.src !== s) i.src = s; } $('#botoes [data-a=esquiva]').classList.toggle('vazio', h.en < CUSTO.esquiva); $('#botoes [data-a=forte]').classList.toggle('elo', h.forca >= 1); if (h.nat.troca) { const b = $('#botoes [data-a=troca]'); if (+b.dataset.vai !== (h.postura + 1) % 3) icone(); b.classList.toggle('vazio', h.tTroca > 0 && h.tAparo <= 0); b.classList.toggle('elo', h.tAparo > 0); } }
function hud(dt) {
  if (corpo.classList.contains('placar')) for (const [n, m] of ESPELHO) { const a = $('#' + n), b = $('#' + m), t = a.style.transform, c = a.getAttribute('class'); if (b.style.transform !== t) b.style.transform = t; if (c !== b.getAttribute('class')) b.setAttribute('class', c); }
  [heroi, rival].forEach((l, i) => { const cara = l.nat.foto || l.id; if (caras[i] !== cara) { perfilNoPlacar($('#cara' + i), caras[i] = cara); $('#hud').style.setProperty('--en' + i, PODER[cara]); }  const vida = l.hp / l.nat.vida * 100; atraso[i] = vida > atraso[i] ? vida : atraso[i] + (vida - atraso[i]) * amort(3, dt); ESC('#hp' + i, vida / 100); if (firmes[i] !== (l.firmeza | 0)) { firmes[i] = l.firmeza | 0; const f = $('#fi' + i); f.style.transform = `scaleX(${l.firmeza / 100})`; f.classList.toggle('on', l.firmeza < 99); } ESC('#at' + i, atraso[i] / 100); barraTeto.passo(i, l, dt); ESC('#en' + i, l.en / 100); const k = l.marcas + (l.poca ? '+' : ''); if (acidos[i] !== k) { acidos[i] = k; const e = $('#ac' + i); e.className = 'acido n' + l.marcas; $('#hp' + i).classList.toggle('corroi', l.marcas > 0 || !!l.poca); } const [n, resta, cheio] = cargasDe(l), acesa = passivaAcesa(l, n), s = passivaAgora(l, acesa); if (passivas[i] !== s + acesa) { passivas[i] = s + acesa; const e = $('#pas' + i); e.hidden = false; e.src = s; e.classList.toggle('acesa', acesa); } const u = l.id + n + cheio + '|' + Math.ceil(resta * 80); if (cargas[i] !== u) { cargas[i] = u; $('#pr' + i).setAttribute('class', `pressao ${l.nat.estilo} n${n}${cheio ? ' cheio' : ''}`); ESC('#pt' + i, resta); } });
  botoesDe(lutador(jogs.deToque() === 1 ? 1 : 0)); if (corpo.classList.contains('placar')) return;
  rival.b.osso('Head', tp); tp.y += rival.nat.peso ? 1.12 : 0.52; tp.project(camera); const a = $('#alvo'), some = tp.z > 1 || Math.abs(tp.x) > 1.1; const solta = estado === 'fim' && nocaute?.rosto && rival !== vence; a.style.opacity = solta ? 1 : some || !/luta|intro/.test(estado) ? 0 : 1; a.style.transform = solta ? `translate(${innerWidth / 2}px,${innerHeight * 0.84}px) translate(-50%,-100%) scale(2.3)` : `translate(${((tp.x + 1) / 2 * innerWidth).toFixed(1)}px,${(Math.max(0.03, (1 - tp.y) / 2) * innerHeight).toFixed(1)}px) translate(-50%,-100%)`;
}
/** Golpe final: o tempo quase para no impacto e volta ao normal aos poucos. No último round demora mais. */
function cameraLenta(dt) { const n = nocaute; if (!n || estado !== 'fim') return 1; n.t += dt; const x = limita((n.t - n.dura) / 0.4, 0, 1); return 0.16 + 0.1 * limita(n.t / n.dura, 0, 1) + 0.74 * x * x * (3 - 2 * x); }
/** Um quadro de jogo, com a câmera lenta do treino e a do golpe final. A câmera anda sempre no tempo normal. */
function avanca(dt) {
  const ds = (opcoes.lento && !/entrada|contagem/.test(estado) && !(estado in PALCOS && !ensaio) ? dt * 0.25 : dt) * cameraLenta(dt), preso = jogo.parada > 0;
  passo(ds); const tp = heroi.volta || rival.volta, tempo = tp?.parado ? Math.max(0.05, 1 - tp.t * 6) : 1; fx.telaParada(!!tp?.parado); fx.passo(estado === 'pausa' ? 0 : (preso ? ds * 0.35 : ds) * tempo, RAIO + 1); filmar(dt);
}
let antes = performance.now(); const entre = V();
function quadro(agora) {
  requestAnimationFrame(quadro);
  const dt = Math.min(0.05, (agora - antes) / 1000); antes = agora; relogio += dt;
  jogs.passo(dt); if (!window.__arena?.congela) avanca(dt); else filmar(dt); luzes.plateia.lutam(heroi.id, rival.id); luzes(relogio, estado === 'finaliza' ? final.foco() : /entrada|contagem/.test(estado) ? abertura.foco() : estado in PALCOS && !ensaio && estado !== 'vs' ? ator().p : dupla || estado === 'vs' || visao() !== 'padrao' ? entre.copy(heroi.p).add(rival.p).multiplyScalar(0.5) : heroi.p, dupla || visao() !== 'padrao' ? heroi.p.distanceTo(rival.p) / 2 + 3 : 0); chaoPalco(relogio); noFundo(dt); hud(dt); trilha(); desenha();
}
addEventListener('visibilitychange', () => { if (document.hidden && estado === 'luta') pausar(); if (document.hidden) audio?.suspend().catch(() => {}); else if (audio) ligaSom(); });

/** Os modelos vêm compactados (scripts/pacote.mjs), cada um numa etiqueta de texto da página, fora do código: `t` é o nome dela. Navegador sem DecompressionStream abre pela biblioteca. */
const abre = async (t, le = carregarModelo) => { const e = document.getElementById('m-' + t), z = dilui(e.textContent); e.remove(); return le(desempacota(z)); };
/** Só abre o corpo de quem vai aparecer: os outros esperam a primeira vez que alguém os chama. `acorda(id)` pode ser pedida quantas vezes for. */
const GLB = { kaelen: glbKaelen, vael: glbVael, original: glbOriginal, espantalho: glbEspantalho, bruto: glbBruto, behemoth: glbBehemoth, septico: glbSeptico, peste: glbPeste, vanguarda: glbVanguarda, imperial: glbImperial, automato: glbAutomato, cronos: glbCronos, laminar: glbLaminar, lord: glbLord, lobisomem: glbLobisomem, anubis: glbAnubis, trovao: glbTrovao, arauto: glbArauto, sombra: glbSombra, chamas: glbChamas, eclipse: glbEclipse, almas: glbAlmas }, pedidos = {};
function acorda(id) {
  return pedidos[id] ??= Promise.all([abre(GLB[id]), ...(id === 'kaelen' ? [abre(glbColosso), abre(glbEspectro)] : [])]).then(([m, colosso, espectro]) => { if (colosso) Object.assign(modelos, { colosso, espectro }); /* os corpos das outras formas dele: vêm junto, e ninguém os escolhe */ const c = m.catalogo, e = m.enfeites = ENFEITES[id]; if (NATUREZAS[id].gato) Object.assign(c, catalogoDoGato()); for (const s in e) (c[s] ??= []).push(...e[s].map((d) => ({ slot: s, opcao: d.op, rotulo: d.rotulo }))); modelos[id] = m; if (visuais[id]) atualiza(id, visuais[id]); });
}
{ const L = [...new Set([escolha.eu, escolha.rival])]; carga.quem(L); for (const [i, id] of L.entries()) { await carga.passo(`Acordando ${NATUREZAS[id].nome}…`, 0.3 + 0.24 * i); await acorda(id); carga.pronto(id); } }
/** Visual guardado por uma versão anterior: tira as peças que não existem mais; no corpo base, que era de metal, as cores antigas viram madeira. */
function atualiza(id, v) {
  const base = Object.values(NATUREZAS[id].conjuntos)[0], c = modelos[id].catalogo, antigo = id === 'original' && ('elmo' in v || 'metal' in v);
  for (const k of Object.keys(v)) { if (!(k in base)) { delete v[k]; continue; } const p = v[k]; if (!p || typeof p !== 'object') continue; if (k === 'aura' || k === 'pintura') continue; if (antigo) p.cor = null; if (p.op && !c[k]?.some((o) => o.opcao === p.op)) Object.assign(p, copia(base[k])); }
  if (antigo) for (const k of ['pele', 'rosto', 'junta']) v[k] = base[k]; return Object.assign(v, { ...copia(base), ...v });
}
await carga.passo('Montando a arena…', 0.86); luzes.plateia.monta(await abre(glbPlateia, carregarPlateia)); const Lutador = criarLutador({ cena, fx, som, jogo, modelos, gato: await abre(glbGato, carregarGato) }); heroi = new Lutador(escolha.eu, visuais[escolha.eu]); rival = new Lutador(escolha.rival, NATUREZAS[escolha.rival].rival); icone();
heroi.rival = rival; rival.rival = heroi; jogo.heroi = heroi;
/** Golpe que pegou: sobe o combo de quem bateu, que só aparece no resultado, e treme o controle dos dois, mais o de quem apanhou. */
function acertou(j, g) {
  const n = j ? ++combo2 : ++combo; if (j) tCombo2 = TCOMBO; else tCombo = TCOMBO; if (estado === 'luta') { const m = j ? 'maior2' : 'maior'; conta[m] = Math.max(conta[m] || 0, n); }
}
const treme2 = (j, g) => { jogs.vibra(j, g?.forte ? 0.25 : 0, g?.forte ? 0.5 : 0.35, g?.forte ? 120 : 60); jogs.vibra(1 - j, g?.forte ? 1 : 0.4, 0.6, g?.forte ? 260 : 130); };
heroi.aoAcertar = (g) => {
  acertou(0, g); treme2(0, g); if (treino) { const h = /^habilidade(\d?)/.exec(heroi.acao || ''); telas.acertou(g?.via || 'H'.repeat(h ? +(h[1] || 1) : heroi.etapa + 1)); } if (opcoes.vibra && corpo.classList.contains('toque') && !corpo.classList.contains('no-controle')) navigator.vibrate?.(g?.forte ? 35 : 14);
};
rival.aoAcertar = (g) => { if (dupla) acertou(1, g); treme2(1, g); };
rival.aoTrocar = () => dupla && icone(); rival.semEnergia = () => { if (!dupla) return; const e = $('#vidab'); e.classList.remove('falta'); void e.offsetWidth; e.classList.add('falta'); };
heroi.aoTrocar = (i) => { icone(); telas.trocou(i); }; heroi.aoVirar = () => { if (treino) telas.acertou('H'); }; // a prova da transformação
heroi.aoAparar = () => { conta.aparos = (conta.aparos || 0) + 1; };
heroi.semEnergia = () => { const e = $('.vida'); e.classList.remove('falta'); void e.offsetWidth; e.classList.add('falta'); };
telas = criarTelas({
  get heroi() { return heroi; }, get rival() { return rival; }, get vencedor() { return vencedor; }, get estado() { return estado; }, get combo() { return combo; }, get combo2() { return combo2; }, escolha, visuais, modelos, atualiza, opcoes, recordes, NIVEIS, ANDARES, palco, le, grava, guarda, som, modo, iniciar, comCarga, abrirMenu, continuar, troca, andares, avisa, ensaia, cutuca, soGato, fotografa, naTela, vetor: () => V(),
  milhar, treino: treinoOp, ensaiando: () => !!ensaio, relogio: relogioDeDano, toque: () => corpo.classList.contains('toque'), salvaOpcoes: () => { grava('arena-personagem-opcoes', opcoes); aplicaOpcoes(); }, salvaRecordes: () => grava('arena-personagem-recordes', recordes),
  jogs, VISOES, get dupla() { return dupla; }, visao, poeVisao(v) { opcoes[dupla ? 'visao2' : 'visao'] = v; grava('arena-personagem-opcoes', opcoes); lado.corta(); modo(estado); if (/luta|pausa/.test(estado)) prendeEm(); },
  duelo: (dois = false) => { dupla = dois; if (dois) jogs.arruma(); modo('vs'); noDuelo(); }, arma: (i) => { if (!heroi.nat.posturas || heroi.postura === i) return false; if (heroi.codigo) return false; if (heroi.coro) heroi.coro.descola(heroi.postura); heroi.assume(i); if (heroi.coro) fx.trocaAlma(heroi.b, i); else fx.troca(heroi.b, i); if (estado !== 'luta') heroi.b.fazer('pose'); icone(); return true; }, gesto: (k) => { heroi.b.fazer('gesto_' + k); som('provoca'); }, mostraAndar: (a) => comCarga(a.id, () => { if (estado !== 'torre') return; rival.vira(a.id, a.visual); noPalco(rival); rival.b.fazer(rival.b.acoes.gesto_vitoria ? 'gesto_vitoria' : 'gesto_propria'); }),
});
aplicaOpcoes(); abrirMenu(); await carga.passo('Acendendo as tochas…', 0.98, 1.8); quadro(performance.now()); vistos.add(escolha.eu); await carga.some(); // o primeiro quadro prepara as tintas e é o mais lento: sai por trás da tela
window.__arena = { todos: async () => { for (const id in GLB) await acorda(id); }, criarSons, get sons() { return sons; }, som, jogs, vistas, lado, camera2, comanda, desenha, visao, abertura, final, abreFinal, festeja, funde, get estado_() { return estado; }, get musica() { return musica; }, get audio() { return audio; }, luzes, enfeites: ENFEITES, fotografa, heroi, rival, jogo, escolha, NATUREZAS, KITS, nomeDe, visuais, ia, passo, avanca, fx, filmar, comando, camera, render, cena, get combo() { return combo; }, get estado() { return estado; }, get ensaio() { return ensaio; }, get conta() { return conta; }, iniciar, abrirMenu, ensaia, opcoes, recordes, palco, telas }; // usado nos testes
