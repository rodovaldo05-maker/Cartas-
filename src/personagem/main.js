// Arena do Personagem: combate 3D em terceira pessoa, com câmera de costas, treino livre e guarda-roupa.
import * as T from 'three';
import { gunzipSync } from 'three/examples/jsm/libs/fflate.module.js';
import { carregarModelo } from './boneco.js';
import { criarLutador, limita, V, dirDe, difAng, amort, CUSTO, GOLPE } from './lutador.js';
import { NATUREZAS } from './naturezas.js';
import { KITS, nomeDe } from './golpes.js';
import { criarArena, RAIO } from './arena.js';
import { ENFEITES } from './enfeites.js';
import { criarEfeitos } from './efeitos.js';
import glbOriginal from '../../assets/personagem/personagem-blocos.glb';
import glbBruto from '../../assets/personagem/personagem-bruto.glb';
import glbSeptico from '../../assets/personagem/personagem-septico.glb';
import glbVanguarda from '../../assets/personagem/personagem-vanguarda.glb';
import glbAutomato from '../../assets/personagem/personagem-automato.glb';
import glbLaminar from '../../assets/personagem/personagem-laminar.glb';

const $ = (s) => document.querySelector(s), corpo = document.body;

// ---------- cena ----------
const render = new T.WebGLRenderer({ canvas: $('#jogo'), antialias: true, powerPreference: 'high-performance' });
render.shadowMap.enabled = true; render.shadowMap.type = T.PCFShadowMap;
const cena = new T.Scene(), camera = new T.PerspectiveCamera(50, 1, 0.1, 400);
const luzes = criarArena(cena), fx = criarEfeitos(cena, camera);
function medir() {
  const w = innerWidth, h = innerHeight; if (!w || !h) return;
  render.setPixelRatio(Math.min(devicePixelRatio, 1.75)); render.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
}
addEventListener('resize', medir); medir();

// ---------- som ----------
let audio;
function som(tipo) {
  if (!audio) return;
  const t = audio.currentTime, g = audio.createGain(); g.connect(audio.destination);
  const env = (v, d) => { g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); };
  const tom = (f1, f2, d, forma = 'sine') => { const o = audio.createOscillator(); o.type = forma; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + d); o.connect(g); o.start(t); o.stop(t + d); };
  const ruido = (f, d, q = 1) => { const b = audio.createBuffer(1, audio.sampleRate * d, audio.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; const s = audio.createBufferSource(), k = audio.createBiquadFilter(); k.type = 'bandpass'; k.frequency.setValueAtTime(f, t); k.frequency.exponentialRampToValueAtTime(f / 3, t + d); k.Q.value = q; s.buffer = b; s.connect(k).connect(g); s.start(t); };
  if (tipo === 'soco') { env(0.12, 0.14); ruido(1900, 0.14); }
  else if (tipo === 'chute') { env(0.17, 0.22); ruido(1100, 0.22); }
  else if (tipo === 'acerto') { env(0.42, 0.18); ruido(700, 0.16, 0.7); tom(190, 60, 0.18, 'triangle'); }
  else if (tipo === 'forte') { env(0.6, 0.42); ruido(480, 0.35, 0.6); tom(140, 34, 0.4, 'triangle'); }
  else if (tipo === 'pedra') { env(0.4, 0.2); ruido(320, 0.2, 1.4); tom(120, 70, 0.12, 'square'); }
  else if (tipo === 'terremoto') { env(0.75, 0.95); ruido(210, 0.95, 0.5); tom(96, 24, 0.8, 'triangle'); }
  else if (tipo === 'lodo') { env(0.5, 0.6); ruido(520, 0.6, 2.2); tom(170, 48, 0.42, 'sine'); }
  else if (tipo === 'acido') { env(0.045, 0.2); ruido(5200, 0.2, 0.7); }
  else if (tipo === 'bloqueio') { env(0.2, 0.3); tom(980, 640, 0.3, 'square'); }
  else if (tipo === 'escudo') { env(0.3, 0.55); tom(420, 300, 0.5, 'triangle'); tom(1130, 860, 0.35, 'sine'); }
  else if (tipo === 'investida') { env(0.4, 0.6); ruido(420, 0.6, 0.8); tom(70, 130, 0.5, 'sawtooth'); }
  else if (tipo === 'trombada') { env(0.75, 0.6); ruido(360, 0.4, 0.6); tom(150, 40, 0.45, 'triangle'); tom(610, 380, 0.5, 'square'); }
  else if (tipo === 'vapor') { env(0.26, 0.7); ruido(5200, 0.7, 0.4); }
  else if (tipo === 'jato') { env(0.6, 0.75); ruido(2600, 0.7, 0.4); tom(60, 190, 0.4, 'sawtooth'); }
  else if (tipo === 'pisao') { env(0.8, 0.7); ruido(300, 0.55, 0.5); tom(130, 28, 0.55, 'triangle'); }
  else if (tipo === 'pulo') { env(0.12, 0.16); tom(210, 420, 0.15); }
  else if (tipo === 'esquiva') { env(0.2, 0.25); ruido(1500, 0.25, 0.5); tom(520, 900, 0.18); }
  else if (tipo === 'carga') { env(0.2, 0.5); tom(110, 620, 0.46, 'sawtooth'); }
  else if (tipo === 'agarrar') { env(0.16, 0.16); ruido(620, 0.16, 0.6); }
  else if (tipo === 'lamina') { env(0.2, 0.16); ruido(4200, 0.14, 1.6); tom(2300, 1500, 0.12, 'triangle'); }
  else if (tipo === 'fio') { env(0.2, 0.5); tom(1800, 3400, 0.4, 'sine'); tom(2710, 4100, 0.3, 'triangle'); }
  else if (tipo === 'execucao') { env(0.7, 0.7); ruido(900, 0.4, 0.6); tom(260, 40, 0.5, 'sawtooth'); }
  else if (tipo === 'apara') { env(0.34, 0.5); tom(1500, 1220, 0.45, 'triangle'); tom(2250, 1900, 0.3, 'square'); }
  else if (tipo === 'quebra') { env(0.55, 0.6); ruido(3000, 0.45, 0.8); tom(700, 90, 0.4, 'square'); }
  else if (tipo === 'carrega') { env(0.3, 0.6); tom(330, 660, 0.4, 'triangle'); tom(990, 1320, 0.5, 'sine'); }
  else if (tipo === 'pulso') { env(0.6, 0.7); tom(220, 60, 0.6, 'sawtooth'); tom(880, 440, 0.4, 'sine'); }
  else if (tipo === 'agulha') { env(0.18, 0.2); ruido(3400, 0.16, 2); tom(900, 1700, 0.14, 'triangle'); }
  else if (tipo === 'ruptura') { env(0.45, 0.5); ruido(800, 0.45, 1.6); tom(240, 60, 0.4, 'sine'); }
  else if (tipo === 'coluna') { env(0.65, 0.8); ruido(420, 0.75, 1.2); tom(90, 210, 0.5, 'sawtooth'); }
  else if (tipo === 'gongo') { env(0.35, 1.4); tom(220, 214, 1.4); tom(331, 326, 1.4); }
}

// ---------- escolhas do jogador ----------
const copia = (o) => JSON.parse(JSON.stringify(o)), CHAVE = 'arena-personagem-visual-2';
const le = (k) => { try { return JSON.parse(localStorage.getItem(k) || '{}'); } catch { return {}; } };
/** Um visual por natureza. O do Original continua na chave antiga, então quem já tinha um não perde. */
const chaveDe = (id) => (id === 'original' ? CHAVE : CHAVE + '-' + id), visuais = Object.fromEntries(Object.entries(NATUREZAS).map(([id, n]) => [id, { ...copia(Object.values(n.conjuntos)[0]), ...le(chaveDe(id)) }]));
const escolha = { eu: 'original', rival: 'original', ...le('arena-personagem-escolha') }; for (const q in escolha) if (!NATUREZAS[escolha[q]]) escolha[q] = 'original';
const guarda = () => { try { localStorage.setItem(chaveDe(escolha.eu), JSON.stringify(visuais[escolha.eu])); localStorage.setItem('arena-personagem-escolha', JSON.stringify(escolha)); } catch { /* sem armazenamento */ } };

// ---------- entrada ----------
const toque = matchMedia('(pointer: coarse)').matches; corpo.classList.toggle('toque', toque);
const tecla = new Set(), stick = { x: 0, y: 0 }; let defBotao = false, giro = 0;
const jogando = () => estado === 'luta';
const comando = { ...Object.fromEntries(['soco', 'chute', 'habilidade', 'agarrar', 'pulo'].map((q) => [q, () => heroi.pede(q)])), esquiva: () => heroi.pede('esquiva', direcao()) };
const MAPA = { KeyJ: 'soco', KeyK: 'chute', KeyL: 'habilidade', KeyU: 'agarrar', ShiftLeft: 'esquiva', ShiftRight: 'esquiva', Space: 'pulo' };
const acende = (a, on) => { const b = $(`#botoes [data-a=${a}]`); if (b) b.classList.toggle('on', on); };
addEventListener('keydown', (e) => {
  if (e.target.matches?.('input')) return;
  if (jogando() && /Arrow|Space/.test(e.code)) e.preventDefault();
  if (e.repeat) return; tecla.add(e.code);
  if (e.code === 'Escape' || e.code === 'KeyP') return estado === 'luta' ? pausar() : estado === 'pausa' && continuar();
  if (e.code === 'KeyQ') acende('defesa', true);
  if (jogando() && MAPA[e.code]) { comando[MAPA[e.code]](); acende(MAPA[e.code], true); }
});
const soltaTeclas = () => { tecla.clear(); defBotao = false; document.querySelectorAll('#botoes .on').forEach((b) => b.classList.remove('on')); };
addEventListener('keyup', (e) => { tecla.delete(e.code); if (MAPA[e.code]) acende(MAPA[e.code], false); if (e.code === 'KeyQ') acende('defesa', false); }); addEventListener('blur', soltaTeclas);
function direcao() {
  const t = (...c) => (c.some((k) => tecla.has(k)) ? 1 : 0);
  let x = stick.x + t('KeyD', 'ArrowRight') - t('KeyA', 'ArrowLeft'), y = stick.y + t('KeyW', 'ArrowUp') - t('KeyS', 'ArrowDown');
  const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }
  const s = Math.sin(giro), c = Math.cos(giro); return V(s * y - c * x, 0, c * y + s * x);
}
const tela = $('#jogo'); let arrasta = null, rodaMenu = 0;
const area = $('#stick'), pino = $('#stick i'); let dedo = null;
const mexe = (e) => { const r = area.getBoundingClientRect(), R = r.width * 0.36; let x = e.clientX - dedo.x, y = e.clientY - dedo.y; const l = Math.hypot(x, y) || 1, k = Math.min(1, R / l); x *= k; y *= k; pino.style.transform = `translate(${x}px,${y}px)`; const f = Math.hypot(x, y) / R; stick.x = f < 0.12 ? 0 : x / R; stick.y = f < 0.12 ? 0 : -y / R; };
tela.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse') { if (jogando()) { if (e.button === 0) comando.soco(); if (e.button === 2) defBotao = true; return; } } else if (!toque) corpo.classList.add('toque');
  const r = area.getBoundingClientRect();
  if (jogando() && e.pointerType !== 'mouse' && !dedo && e.clientX < innerWidth * 0.45 && e.clientY > innerHeight * 0.35) { const cx = r.left + r.width / 2, cy = r.top + r.height / 2, perto = Math.hypot(e.clientX - cx, e.clientY - cy) < r.width * 0.75; dedo = { id: e.pointerId, x: perto ? cx : e.clientX, y: perto ? cy : e.clientY }; mexe(e); }
  else arrasta = { id: e.pointerId, x: e.clientX };
  try { tela.setPointerCapture(e.pointerId); } catch { /* ok */ }
});
tela.addEventListener('pointermove', (e) => { if (dedo?.id === e.pointerId) mexe(e); else if (arrasta?.id === e.pointerId) { if (estado === 'visual' || estado === 'menu') rodaMenu += (e.clientX - arrasta.x) * 0.01; arrasta.x = e.clientX; } });
const larga = (e) => { if (e.button === 2) defBotao = false; if (dedo?.id === e.pointerId) { dedo = null; stick.x = stick.y = 0; pino.style.transform = ''; } if (arrasta?.id === e.pointerId) arrasta = null; };
tela.addEventListener('pointerup', larga); tela.addEventListener('pointercancel', larga);
addEventListener('contextmenu', (e) => e.preventDefault());
document.querySelectorAll('#botoes button').forEach((b) => {
  const a = b.dataset.a;
  b.addEventListener('pointerdown', (e) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch { /* ok */ } b.classList.add('on'); if (a === 'defesa') defBotao = true; else if (jogando()) comando[a](); });
  for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, () => { b.classList.remove('on'); if (a === 'defesa') defBotao = false; });
});

// ---------- adversário ----------
const ia = { t: 0, faz: 'chega', lado: 1, plano: '', cadeia: 0 };
/** Sequência inteira ou cortada no meio, sorteada entre as da natureza. */
const sorteiaPlano = (id) => { const f = Object.keys(KITS[id]).filter((k) => /^[SC]+$/.test(k) && !['S', 'C'].some((q) => KITS[id][k + q])), p = f[Math.floor(Math.random() * f.length)]; return Math.random() < 0.55 ? p : p.slice(0, 1 + Math.floor(Math.random() * p.length)); };
function pensar(dt) {
  const e = rival, h = heroi; e.foco = true; e.mov.set(0, 0, 0); if (e.morto || h.morto || estado !== 'luta') { e.defende = false; return; }
  const d = h.p.clone().sub(e.p).setY(0), L = d.length(); d.normalize(); ia.t -= dt; const ameaca = GOLPE.test(h.acao || '') && h.b.tAcao > 0.06 && L < 3 + e.folga;
  if (ameaca && !e.ocupado && !ia.viu) { ia.viu = true; const s = Math.random(); const [guarda, foge] = e.nat.baluarte ? [0.5, 0.55] : e.nat.vapor || e.nat.navalha ? [0.18, 0.5] : [0.34, 0.44]; if (s < guarda) { ia.faz = 'defende'; ia.t = 0.7; if (Math.random() < 0.8) e.foraGuarda = 0; } else if (s < foge) e.esquivar(d.clone().negate()); } else if (!h.acao) ia.viu = false; // poucas vezes ele ergue a guarda na hora exata de aparar
  if (h.acao === 'habilidade' && h.b.tAcao > (h.nat.investida || h.nat.jato || h.nat.vulto ? 0.16 : 0.32) && !e.ocupado && !ia.saiu) { ia.saiu = true; if (Math.random() < 0.4) e.esquivar(V(-d.z, 0, d.x).multiplyScalar(ia.lado)); } else if (h.acao !== 'habilidade') ia.saiu = false;
  if (e.cadeia && e.cadeia !== ia.cadeia) { ia.cadeia = e.cadeia; if (Math.random() < 0.55) ia.emenda = 0.12 + Math.random() * 0.12; } else if (!e.cadeia && !/^habilidade/.test(e.acao || '')) ia.cadeia = 0; // continua a habilidade em cadeia
  if (ia.emenda > 0) { ia.emenda -= dt; if (ia.emenda <= 0) e.pede('habilidade'); }
  if (ia.t <= 0) {
    ia.lado = Math.random() < 0.5 ? -1 : 1; const s = Math.random();
    const { cone, poca, investida, jato, vulto } = e.nat, reta = investida ? investida.veloc * investida.dura : jato ? jato.alcance + 1 : vulto ? vulto.alcance : 99, pode = e.en >= CUSTO.habilidade; ia.atravessa = Math.random() < 0.4;
    if (L > 4.6) { ia.faz = s < 0.28 && pode && !poca && (!cone || L < cone.alcance - 0.4) && L < reta ? 'habilidade' : 'chega'; ia.t = 0.8; } else if (L > 2.3 + e.folga) { ia.faz = (cone || investida || jato || vulto || (poca && L < 3.6)) && pode && s < 0.24 ? 'habilidade' : s < 0.62 ? 'chega' : 'rodeia'; ia.t = 0.4 + Math.random() * 0.5; }
    else { ia.faz = poca && pode && Math.random() < 0.2 ? 'habilidade' : h.defende && s < 0.45 ? 'agarra' : s < 0.6 ? 'bate' : s < 0.68 ? 'agarra' : s < 0.8 ? 'recua' : s < 0.92 ? 'rodeia' : 'defende'; ia.t = ia.faz === 'bate' ? 1 + Math.random() * 0.7 : 0.6; if (ia.faz === 'bate') { ia.plano = sorteiaPlano(e.id); ia.passo = 0; } }
    if (ia.faz === 'habilidade') e.habilidade(); if (ia.faz === 'agarra') e.agarrar();
  }
  e.defende = ia.faz === 'defende' && !e.ocupado;
  const lado = V(-d.z, 0, d.x).multiplyScalar(ia.lado);
  if (ia.faz === 'chega' && L > 1.7 + e.folga) e.mov.copy(d).multiplyScalar(L > 5 ? 0.85 : 0.5); else if (ia.faz === 'rodeia') e.mov.copy(lado).multiplyScalar(0.4).addScaledVector(d, L > 3.4 ? 0.2 : 0); else if (ia.faz === 'recua') e.mov.copy(d).multiplyScalar(-0.45);
  // poça de lodo do herói: sai de dentro dela, contorna pela borda ou, quando está com coragem, pula por cima
  for (const q of fx.pocas) {
    if (q.dono === e || !q.raio || !e.noChao) continue; const o = e.p.clone().sub(q.p).setY(0), D = o.length() || 1, vai = e.mov.lengthSq() > 0.01; o.divideScalar(D);
    if (D < q.raio + 0.15) { if (ia.atravessa && vai && !e.ocupado) e.pular(); else e.mov.addScaledVector(o, 1).clampLength(0, 1); } else if (vai && D < q.raio + 0.7 && e.mov.dot(o) < 0) { if (ia.atravessa && !e.ocupado) { e.mov.setLength(0.9); e.pular(); } else { const m = e.mov.length(); e.mov.addScaledVector(o, -e.mov.dot(o)); if (e.mov.lengthSq() < 0.01) e.mov.set(-o.z, 0, o.x).multiplyScalar(ia.lado); e.mov.setLength(m); } }
  }
  // cumpre o plano golpe a golpe; se errou o último, às vezes desiste
  if (ia.faz === 'bate' && ia.passo < ia.plano.length) { const q = ia.plano[ia.passo] === 'S' ? 'soco' : 'chute'; if (ia.passo === 0) { if (!e.ocupado && e.bater(q)) ia.passo = 1; } else if (GOLPE.test(e.acao || '') && e.via === ia.plano.slice(0, ia.passo)) { if (e.brecha) { if (!e.ligou && Math.random() < 0.4) ia.passo = 9; else if (e.bater(q)) { ia.passo++; ia.t = Math.max(ia.t, 0.5); } } } else if (!e.ocupado) ia.passo = 9; }
}

// ---------- partida ----------
const jogo = { tremor: 0, parada: 0, abalado: null, treino: false, heroi: null };
let estado = 'menu', treino = false, round = 1, relogio = 0, combo = 0, tCombo = 0, lento = false, heroi, rival, fila = [];
const TCOMBO = 2;
const depois = (s, f) => fila.push({ s, f });
const avisa = (t, s = 1.1) => { const a = $('#aviso'); a.textContent = t; a.classList.add('on'); clearTimeout(avisa.t); avisa.t = setTimeout(() => a.classList.remove('on'), s * 1000); };
function modo(e) { estado = e; corpo.className = [corpo.classList.contains('toque') ? 'toque' : '', treino ? 'treino' : '', e === 'pausa' ? 'menu pausado' : e].join(' '); if (e !== 'luta') soltaTeclas(); }
function pontos() { [heroi, rival].forEach((l, i) => { $('#pts' + i).innerHTML = treino ? '' : [0, 1].map((k) => `<i class="${l.pts > k ? 'v' : ''}"></i>`).join(''); }); }
function comecarRound() {
  fila = []; fx.limpa(); jogo.parada = jogo.tremor = 0; heroi.nasce(1, -3, 0); rival.nasce(-0.6, 3, Math.PI); heroi.encara(99); rival.encara(99);
  combo = 0; ia.t = 0.8; ia.faz = 'chega'; ia.emenda = 0; ia.passo = 9; giro = heroi.dir; pontos(); modo('intro');
  avisa(treino ? 'Treino livre' : 'Round ' + round, 1.2); depois(treino ? 0.6 : 1.4, () => { modo('luta'); som('gongo'); if (!treino) avisa('Lute!', 0.7); });
}
function fimRound() {
  const g = heroi.morto ? (rival.morto ? null : rival) : heroi; modo('fim'); for (const q of fx.pocas) q.fim = true; if (g) { g.pts++; g.defende = false; } som('gongo'); pontos();
  avisa(!g ? 'Empate' : 'K.O.', 1.4); depois(0.9, () => g && !g.morto && g.b.fazer('vitoria'));
  depois(3.4, () => { if (g?.pts >= 2) { avisa(g === heroi ? 'Vitória' : 'Derrota', 2); depois(2.4, () => { heroi.pts = rival.pts = 0; round = 1; abrirMenu(g === heroi ? 'Você venceu. Quer lutar de novo?' : 'Não foi desta vez. Tente de novo.'); }); } else { round++; comecarRound(); } });
}
function iniciar(t) {
  try { audio ??= new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch { audio = null; }
  if (corpo.classList.contains('toque')) { try { document.documentElement.requestFullscreen?.()?.then(() => screen.orientation?.lock?.('landscape')).catch(() => {}); } catch { /* sem tela cheia */ } }
  treino = jogo.treino = t; round = 1; heroi.pts = rival.pts = 0; rival.b.raiz.visible = true; comecarRound();
}
function abrirMenu(txt) { treino = jogo.treino = false; modo('menu'); $('#sub').textContent = txt; $('#lutar').textContent = 'Lutar'; rodaMenu = 0; desenhaEscolha(); heroi.nasce(0, 0, -0.8); heroi.foco = false; rival.b.raiz.visible = false; heroi.b.fazer('pose'); rival.nasce(0, -9, 0); }
function pausar() { modo('pausa'); $('#sub').textContent = 'Jogo pausado.'; $('#lutar').textContent = 'Continuar'; }
function continuar() { modo('luta'); }
$('#lutar').onclick = () => (estado === 'pausa' ? continuar() : iniciar(false));
$('#treino').onclick = () => iniciar(true); $('#pausa').onclick = () => jogando() && pausar();
$('#lento').onchange = (e) => { lento = e.target.checked; };
/** Seleção de natureza, para o jogador e para o adversário, com a passiva e a ativa de quem o jogador escolheu. */
function desenhaEscolha() {
  for (const [quem, id] of [['eu', '#eu'], ['rival', '#outro']]) $(id).replaceChildren(...Object.entries(NATUREZAS).map(([n, o]) => { const b = document.createElement('button'); b.textContent = o.nome; b.setAttribute('aria-pressed', escolha[quem] === n); b.onclick = () => { escolha[quem] = n; guarda(); if (quem === 'eu') { heroi.vira(n, visuais[n]); heroi.nasce(0, 0, -0.8); heroi.b.fazer('pose'); aba = 'pele'; } else { rival.vira(n, NATUREZAS[n].rival); rival.nasce(0, -9, 0); rival.b.raiz.visible = false; } icone(); desenhaEscolha(); }; return b; }));
  const n = NATUREZAS[escolha.eu], linha = (t, [nome, txt]) => { const d = document.createElement('div'), a = document.createElement('dt'), b = document.createElement('dd'), c = document.createElement('b'); a.textContent = t; c.textContent = nome; b.append(c, ': ' + txt); d.append(a, b); return d; };
  $('#tipo').textContent = `${n.tipo}. ${n.resumo}`; $('#dons').replaceChildren(...[['Passiva', n.passiva], ['Ativa', n.ativa]].filter(([, x]) => x).map(([t, x]) => linha(t, x)));
}
const icone = () => $('#botoes [data-a=habilidade] use').setAttribute('href', '#i-' + NATUREZAS[escolha.eu].icone);
let volta = 'menu';
$('#visual').onclick = () => { volta = estado; rodaMenu = 0; modo('visual'); desenhaRoupas(); };
$('#pronto').onclick = () => { modo(volta); };

// ---------- guarda-roupa ----------
let aba = 'pele';
function botao(txt, on, f, cor) { const b = document.createElement('button'); b.setAttribute('aria-pressed', on); if (cor) { b.style.background = cor; b.setAttribute('aria-label', 'Cor ' + cor); } else b.textContent = txt; b.onclick = () => { f(); heroi.b.vestir(visuais[escolha.eu]); guarda(); desenhaRoupas(); }; return b; }
function desenhaRoupas() {
  const rola = ['#conjuntos', '#abas'].map((q) => [$(q), $(q).scrollLeft]);
  const id = escolha.eu, nat = NATUREZAS[id], visual = visuais[id], catalogo = modelos[id].catalogo, v = visual[aba], simples = typeof v === 'string', atual = simples ? v : v.cor;
  $('#conjuntos').replaceChildren(...Object.entries(nat.conjuntos).map(([n, c]) => botao(n, JSON.stringify(c) === JSON.stringify(visual), () => { visuais[id] = copia(c); })));
  $('#abas').replaceChildren(...Object.entries(nat.abas).map(([id, n]) => botao(n, id === aba, () => { aba = id; })));
  $('#opcoes').replaceChildren(...(simples ? [] : [...(nat.fixos?.includes(aba) ? [] : [{ opcao: null, rotulo: 'Nada' }]), ...catalogo[aba]].map((o) => botao(o.rotulo, v.op === o.opcao, () => { v.op = o.opcao; }))));
  const muda = (c) => { if (simples) visual[aba] = c; else v.cor = c; };
  const cores = (nat.paletas[aba] || nat.paletas['']).map((c) => botao('', c === atual, () => muda(c), c));
  const l = document.createElement('label'), i = document.createElement('input'); i.type = 'color'; i.id = 'cor-livre'; i.value = atual || '#888888'; i.oninput = () => { muda(i.value); heroi.b.vestir(visual); }; i.onchange = () => { guarda(); desenhaRoupas(); }; l.append(i, 'Outra cor');
  $('#cores').replaceChildren(...(simples || v.op ? [...cores, l] : []));
  rola.forEach(([e, x]) => { e.scrollLeft = x; });
}

// ---------- câmera de costas ----------
let desvia = 0; const posCam = V(0, 2, 8), olho = V(0, 1.4, 0);
function filmar(dt) {
  const retrato = camera.aspect < 1; let p, o, k = 9, desvio = [0, 0];
  if (estado === 'menu' || estado === 'visual') {
    const d = retrato ? 8 : 5.4, a = heroi.dir - rodaMenu + (estado === 'menu' ? 0.5 : 0.2); p = heroi.p.clone().add(V(Math.sin(a) * d, 1.35, Math.cos(a) * d)); o = heroi.p.clone().add(V(0, 1.35, 0)); k = 6;
    desvio = retrato ? [0, estado === 'menu' ? 0.2 : 0.23] : [estado === 'menu' ? -Math.max(0.19, Math.min(0.3, 190 / innerWidth)) : Math.min(0.25, 200 / innerWidth), 0];
  } else {
    const r = rival, vivo = !r.morto, L = Math.hypot(r.p.x - heroi.p.x, r.p.z - heroi.p.z);
    if (vivo && L > 0.8 && !heroi.pego && !r.pego) giro += difAng(Math.atan2(r.p.x - heroi.p.x, r.p.z - heroi.p.z), giro) * amort(L < 2 ? 3 : 5, dt);
    desvia += ((vivo ? (retrato ? 0.16 : 0.36 + 0.26 * (1 - limita((L - 1.4) / 3, 0, 1))) : 0.1) - desvia) * amort(4, dt);
    const f = dirDe(giro + desvia), lado = V(-f.z, 0, f.x), D = (retrato ? 6.6 : 3.85) + limita(L - 3, 0, 5) * 0.16;
    o = heroi.p.clone().add(V(0, 1.42 - heroi.p.y * 0.4, 0)).addScaledVector(lado, retrato ? 0.35 : 0.95); p = o.clone().addScaledVector(f, -D); p.y += 0.62; o.addScaledVector(f, 3);
    const q = Math.hypot(p.x, p.z); if (q > RAIO + 1.6) { p.x *= (RAIO + 1.6) / q; p.z *= (RAIO + 1.6) / q; }
  }
  posCam.lerp(p, amort(k, dt)); olho.lerp(o, amort(k + 3, dt)); camera.position.copy(posCam);
  if (jogo.tremor > 0.001) { camera.position.add(V(Math.random() - 0.5, Math.random() - 0.5, 0).multiplyScalar(jogo.tremor)); jogo.tremor *= Math.exp(-9 * dt); }
  camera.fov = retrato ? 58 : 50; camera.setViewOffset(innerWidth, innerHeight, desvio[0] * innerWidth, desvio[1] * innerHeight, innerWidth, innerHeight); camera.lookAt(olho);
}

// ---------- laço ----------
function passo(dt) {
  if (estado === 'pausa') return;
  // parada no impacto: os dois congelam pelos quadros do golpe, e quem apanhou vibra
  if (jogo.parada > 0) { const k = Math.min(jogo.parada, dt); jogo.parada -= k; dt -= k; const b = jogo.abalado?.b; if (jogo.parada > 1e-6) { if (b) { b.vibra = b.vibra > 0 ? -0.03 : 0.03; b.corpo.position.x = b.vibra; } return; } jogo.parada = 0; if (b) b.corpo.position.x = 0; if (dt < 1e-5) return; }
  for (const f of fila.splice(0)) { f.s -= dt; if (f.s <= 0) f.f(); else fila.push(f); }
  const lutando = /luta|intro|fim/.test(estado);
  heroi.mov.copy(jogando() ? direcao() : V()); heroi.foco = lutando; heroi.defende = jogando() && !heroi.ocupado && heroi.noChao && (defBotao || tecla.has('KeyQ'));
  if (treino) { rival.mov.set(0, 0, 0); rival.foco = true; rival.defende = false; if (rival.eras < -1.5 && !rival.marcas && !rival.poca) rival.hp = Math.min(100, rival.hp + 40 * dt); if (rival.hp < 25) rival.hp = 25; heroi.en = Math.min(100, heroi.en + 14 * dt); } else pensar(dt);
  heroi.passo(dt); rival.passo(dt);
  const d = rival.p.clone().sub(heroi.p); d.y = 0; const L = d.length() || 1, MIN = heroi.nat.raio + rival.nat.raio; if (L < MIN && Math.abs(rival.p.y - heroi.p.y) < 1.8 && !rival.morto && !heroi.morto && !heroi.pego && !rival.pego && !heroi.vulto && !rival.vulto) { d.multiplyScalar((MIN - L) / L / 2); rival.p.add(d); heroi.p.sub(d); }
  if (estado === 'luta' && !treino && (heroi.morto || rival.morto)) fimRound();
  tCombo -= dt; if (tCombo <= 0 && combo) { combo = 0; $('#combo').classList.remove('on'); }
}
const ESC = (id, x) => { $(id).style.transform = `scaleX(${limita(x, 0, 1)})`; }, atraso = [100, 100], acidos = ['0', '0'], cargas = ['0', '0'], tp = V();
/** Contador de cada passiva, em três hexágonos: [acesos, tempo que resta (0 a 1), completo]. */
const cargasDe = (l) => { const k = l.nat; return k.vapor ? [l.pressao, l.tPressao / k.vapor.dura, l.pressao >= k.vapor.max] : k.baluarte ? [l.carregado ? 3 : l.blocos, l.carregado || l.blocos ? 1 : 0, l.carregado] : k.navalha ? [l.navalha >= k.navalha.max ? 3 : Math.min(3, l.fios % k.navalha.cada || (l.navalha ? 3 : 0)), l.tFio / TCOMBO, l.navalha > 0] : [0, 0, false]; };
function hud(dt) {
  [heroi, rival].forEach((l, i) => { atraso[i] = l.hp > atraso[i] ? l.hp : atraso[i] + (l.hp - atraso[i]) * amort(3, dt); ESC('#hp' + i, l.hp / 100); ESC('#at' + i, atraso[i] / 100); ESC('#en' + i, l.en / 100); const k = l.marcas + (l.poca ? '+' : ''); if (acidos[i] !== k) { acidos[i] = k; const e = $('#ac' + i); e.className = 'acido n' + l.marcas; $('#hp' + i).classList.toggle('corroi', l.marcas > 0 || !!l.poca); } const [n, resta, cheio] = cargasDe(l), u = l.id + n + cheio + '|' + Math.ceil(resta * 80); if (cargas[i] !== u) { cargas[i] = u; $('#pr' + i).setAttribute('class', `pressao ${l.nat.estilo} n${n}${cheio ? ' cheio' : ''}`); ESC('#pt' + i, resta); } });
  ESC('#tc', combo ? tCombo / TCOMBO : 0); const elo = heroi.cadeia, bh = $('#botoes [data-a=habilidade]'); bh.classList.toggle('vazio', heroi.en < (elo ? heroi.kit.H[elo].custo : CUSTO.habilidade)); bh.classList.toggle('elo', elo > 0 && heroi.en >= (heroi.kit.H[elo]?.custo ?? 99)); $('#botoes [data-a=esquiva]').classList.toggle('vazio', heroi.en < CUSTO.esquiva);
  rival.b.osso('Head', tp); tp.y += 0.52; tp.project(camera); const a = $('#alvo'), some = tp.z > 1 || Math.abs(tp.x) > 1.1; a.style.opacity = some || !/luta|intro/.test(estado) ? 0 : 1; a.style.transform = `translate(${((tp.x + 1) / 2 * innerWidth).toFixed(1)}px,${(Math.max(0.03, (1 - tp.y) / 2) * innerHeight).toFixed(1)}px) translate(-50%,-100%)`;
}
let antes = performance.now();
function quadro(agora) {
  requestAnimationFrame(quadro);
  const dt = Math.min(0.05, (agora - antes) / 1000); antes = agora; relogio += dt;
  const ds = lento && !/menu|visual/.test(estado) ? dt * 0.25 : dt, preso = jogo.parada > 0;
  if (!window.__arena.congela) { passo(ds); fx.passo(estado === 'pausa' ? 0 : preso ? ds * 0.35 : ds, RAIO + 1); } filmar(dt); luzes(relogio, heroi.p); hud(dt); render.render(cena, camera);
}
addEventListener('visibilitychange', () => { if (document.hidden && estado === 'luta') pausar(); });

/** Os modelos vêm compactados (gzip). Navegador sem DecompressionStream abre pela biblioteca. */
const abre = async (z) => carregarModelo(typeof DecompressionStream === 'function' ? await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : gunzipSync(z).buffer);
const modelos = Object.fromEntries(await Promise.all(Object.entries({ original: glbOriginal, bruto: glbBruto, septico: glbSeptico, vanguarda: glbVanguarda, automato: glbAutomato, laminar: glbLaminar }).map(async ([id, g]) => [id, await abre(g)])));
for (const id in modelos) { const e = modelos[id].enfeites = ENFEITES[id]; for (const s in e) modelos[id].catalogo[s] = e[s].map((d) => ({ slot: s, opcao: d.op, rotulo: d.rotulo })); }
const Lutador = criarLutador({ cena, fx, som, jogo, modelos }); heroi = new Lutador(escolha.eu, visuais[escolha.eu]); rival = new Lutador(escolha.rival, NATUREZAS[escolha.rival].rival); icone();
heroi.rival = rival; rival.rival = heroi; jogo.heroi = heroi;
heroi.aoAcertar = () => { combo++; tCombo = TCOMBO; const c = $('#combo'); $('#cn').textContent = 'x' + combo; c.classList.toggle('on', combo > 1); c.classList.remove('bate'); void c.offsetWidth; c.classList.add('bate'); };
heroi.semEnergia = () => { const e = $('.vida'); e.classList.remove('falta'); void e.offsetWidth; e.classList.add('falta'); };
abrirMenu('Vença dois rounds contra o adversário ou treine os golpes sem revide.');
requestAnimationFrame(quadro);
window.__arena = { enfeites: ENFEITES, heroi, rival, jogo, escolha, NATUREZAS, KITS, nomeDe, visuais, ia, passo, fx, filmar, comando, camera, render, cena, get combo() { return combo; }, get estado() { return estado; } }; // usado nos testes
