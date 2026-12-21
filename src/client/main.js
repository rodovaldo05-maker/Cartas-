// Entrada do jogo: menus, configurações, carregamento, partida local e salas online.
import { Stage } from './render/scene.js';
import { HUD, esc } from './hud.js';
import { Input } from './input.js';
import { Audio } from './audio.js';
import { Game } from './game.js';
import { Net } from './net.js';
import { heroAssets } from './render/hero.js';
import { preloadSentinela } from './render/sentinela.js';
import { preloadDragao } from './render/dragao.js';
import { preloadTubarao } from './render/tubarao.js';
import { preloadBode } from './render/bode.js';
import { preloadEscorpiao } from './render/escorpiao.js';
import { preloadLobo } from './render/lobo.js';
import { preloadGorila } from './render/gorila.js';
import { preloadTirano } from './render/tirano.js';
import { BOSSES, BOSS_IDS, MODES } from '../shared/bosses.js';
import { CustomMenu } from './custom.js';
import { cleanLook } from '../shared/look.js';

const $ = (id) => document.getElementById(id);
const store = { get(k, d) { try { const v = localStorage.getItem('rb:' + k); return v === null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { localStorage.setItem('rb:' + k, JSON.stringify(v)); } catch { /* sem armazenamento */ } } };
const isTouch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
const settings = Object.assign({ quality: isTouch ? 'medio' : 'alto', sens: 1, vol: 0.7, music: 0.45, touch: 'auto', invert: 0, name: '', mode: 'rouba', players: 4, boss: 'aleatorio', diff: 'normal', look: null }, store.get('settings', {}));
settings.look = cleanLook(settings.look);
const save = () => store.set('settings', settings);

let screen = 'sMenu', backTo = 'sMenu';
function show(id) {
  if (screen === 'sLook' && id !== 'sLook') custom?.hide();
  for (const s of document.querySelectorAll('#screens .screen')) s.classList.toggle('on', s.id === id); screen = id;
  if (id === 'sLook') custom?.show();
}
function hideScreens() { if (screen === 'sLook') custom?.hide(); for (const s of document.querySelectorAll('#screens .screen')) s.classList.remove('on'); screen = null; }
function toast(t) { const el = $('toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => el.classList.remove('on'), 2600); }

const stage = new Stage($('view'), settings.quality);
const hud = new HUD();
const input = new Input($('view'), hud);
const audio = new Audio();
let game = null, lastCfg = null, net = null, room = null;
// ------------------------------------------------------------------ personalização
let lookFrom = 'sMenu', lookPaused = false;
const custom = new CustomMenu({ getLook: () => settings.look, onChange: (s) => { settings.look = s; save(); }, audio });
/** abre o menu de personalização (do menu principal, da pausa ou do botão do cubo na partida) */
function openLook(from) {
  audio.init(); audio.play('click');
  lookFrom = from;
  if (from === 'game') { lookPaused = !!(game && !game.net && !game.paused); if (lookPaused) game.setPaused(true); input.releaseLock(); }
  show('sLook');
}
function closeLook() {
  audio.play('click');
  if (game && game.running) game.setLook(settings.look);
  if (net) net.send({ t: 'look', look: settings.look });
  if (lookFrom === 'game') { hideScreens(); if (lookPaused) game?.setPaused(false); lookPaused = false; }
  else show(lookFrom);
}

function applySettings() {
  input.sens = settings.sens; input.invert = !!+settings.invert;
  input.setTouch(settings.touch === 'on' || (settings.touch === 'auto' && isTouch));
  audio.setVolume(settings.vol); audio.setMusic(settings.music);
  if (stage.quality !== settings.quality) stage.setQuality(settings.quality);
}
applySettings();
addEventListener('resize', () => stage.resize());

// ------------------------------------------------------------------ menus
const bossOpts = `<option value="aleatorio">Aleatória (muda a cada roubo)</option>` + BOSS_IDS.map((id) => `<option value="${id}">${BOSSES[id].emoji} ${BOSSES[id].name}</option>`).join('');
$('inBoss').innerHTML = bossOpts; $('lbBoss').innerHTML = bossOpts;
$('lbMode').innerHTML = Object.values(MODES).map((m) => `<option value="${m.id}">${m.name}</option>`).join('');
$('modes').innerHTML = Object.values(MODES).map((m) => `<button class="mode" data-m="${m.id}"><b>${m.name}</b>${m.desc}</button>`).join('');
$('bestiary').innerHTML = BOSS_IDS.map((id) => { const B = BOSSES[id]; return `<div><b>${B.emoji} ${B.name}</b><br><i>${B.title}</i><br>${B.abilities.map((a) => a.icon + ' ' + a.name).join('<br>')}<br><span style="color:#ffcf4a">Pontos fracos:</span> ${B.parts.map((p) => p.name).join(', ')}</div>`; }).join('');
const pickMode = (m) => { settings.mode = m; for (const b of document.querySelectorAll('.mode')) b.classList.toggle('on', b.dataset.m === m); $('inPlayers').disabled = m === 'duelo'; };
$('modes').addEventListener('click', (e) => { const b = e.target.closest('.mode'); if (b) { pickMode(b.dataset.m); audio.play('click'); } });
pickMode(settings.mode);
$('inName').value = settings.name; $('inNameOn').value = settings.name; $('inPlayers').value = settings.players; $('inBoss').value = settings.boss; $('inDiff').value = settings.diff;
$('setQuality').value = settings.quality; $('setSens').value = settings.sens; $('setVol').value = settings.vol; $('setMusic').value = settings.music; $('setTouch').value = settings.touch; $('setInvert').value = settings.invert;
for (const [id, k, num] of [['setQuality', 'quality'], ['setSens', 'sens', 1], ['setVol', 'vol', 1], ['setMusic', 'music', 1], ['setTouch', 'touch'], ['setInvert', 'invert']]) $(id).addEventListener('input', () => { settings[k] = num ? +$(id).value : $(id).value; save(); applySettings(); });

document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-go]'); if (!b) return;
  audio.init(); audio.play('click');
  if (b.dataset.back) backTo = b.dataset.back; else if (b.dataset.go === 'sSettings') backTo = 'sMenu';
  if (b.dataset.go === 'sMenu' && screen === 'sSettings' && backTo === 'sPause') { show('sPause'); return; }
  show(b.dataset.go);
});
document.addEventListener('pointerdown', () => audio.init(), { once: true });

// Em celular: tela cheia + travar deitado (precisa do toque do jogador; falhas são ignoradas).
function goLandscape() {
  if (!input.touch) return;
  const el = document.documentElement;
  const fs = el.requestFullscreen ? el.requestFullscreen({ navigationUI: 'hide' }) : null;
  Promise.resolve(fs).catch(() => {}).then(() => window.screen.orientation?.lock?.('landscape')).catch(() => {});
}
$('rotateOk').onclick = () => $('rotateHint').classList.add('off');
$('btnStart').onclick = () => {
  goLandscape();
  settings.name = $('inName').value.trim().slice(0, 14); settings.players = +$('inPlayers').value; settings.boss = $('inBoss').value; settings.diff = $('inDiff').value; save();
  startLocal({ mode: settings.mode, players: settings.players, boss: settings.boss, difficulty: settings.diff, name: settings.name || 'Você' });
};
async function loading() {
  show('sLoading');
  const steps = [['Gerando o guerreiro do laboratório…', () => heroAssets()], ['Erguendo a Sentinela…', () => preloadSentinela()], ['Chamando o Dragão Celestial…', () => preloadDragao()], ['Atraindo o Tubarão Sombrio…', () => preloadTubarao()], ['Invocando o Bode Gravitacional…', () => preloadBode()], ['Desenterrando o Escorpião Imperial…', () => preloadEscorpiao()], ['Uivando para o Lobo Lunar…', () => preloadLobo()], ['Acordando o Gorila Vulcânico…', () => preloadGorila()], ['Despertando o Tirano Ancestral…', () => preloadTirano()]];
  for (let i = 0; i < steps.length; i++) { $('loadText').textContent = steps[i][0]; $('loadFill').style.width = `${(i / steps.length) * 100}%`; await new Promise((r) => setTimeout(r, 30)); steps[i][1](); }
  $('loadFill').style.width = '100%'; await new Promise((r) => setTimeout(r, 60));
}
function ensureGame() { if (!game) game = new Game({ stage, hud, input, audio, settings, onEnd }); return game; }
async function startLocal(cfg) {
  audio.init(); lastCfg = cfg;
  await loading();
  ensureGame().startLocal(cfg);
  hideScreens();
  if (!input.touch) toast('Clique na tela para mirar com o mouse • Esc pausa');
}
function onEnd(result, myId) {
  if (!result) return;
  input.releaseLock(); input.enabled = false;
  $('endTitle').textContent = result.title;
  const duel = game && game.lastSnap && game.lastSnap.mode === 'duelo';
  $('endTable').innerHTML = `<tr><th>#</th><th>Jogador</th><th>Pontos</th>${duel ? '<th>Rodadas</th>' : ''}<th>Tempo como chefão</th><th>Roubos</th><th>Derrubadas</th><th>Quedas</th><th>Dano em criaturas</th></tr>` +
    result.rank.map((r, i) => `<tr class="${r.id === myId ? 'me' : ''}"><td>${i + 1}</td><td><span style="color:${r.color}">●</span> ${esc(r.name)}</td><td>${r.score}</td>${duel ? `<td>${r.duel}</td>` : ''}<td>${r.bossTime}s</td><td>${r.steals}</td><td>${r.kills}</td><td>${r.deaths}</td><td>${r.dmg}</td></tr>`).join('');
  show('sEnd');
}
$('btnAgain').onclick = () => { if (net) { show('sOnline'); game?.stop(); return; } game?.stop(); startLocal(lastCfg); };
$('btnEndMenu').onclick = () => { game?.stop(); leaveRoom(); show('sMenu'); };
$('btnLook').onclick = () => openLook('sMenu');
$('btnCube').onclick = () => { if (game && game.running && !screen) openLook('game'); };
$('btnLock').onclick = () => { if (game && game.running) game.toggleLock(); };
$('btnLookPause').onclick = () => openLook('sPause');
$('lkBack').onclick = () => closeLook();
$('btnResume').onclick = () => { hideScreens(); game?.setPaused(false); };
$('btnQuit').onclick = () => { game?.stop(); leaveRoom(); show('sMenu'); };
$('btnPause').onclick = () => togglePause();
$('btnBoard').onclick = () => $('board').classList.toggle('show');
input.onPause = () => togglePause();
input.onBoard = (on) => $('board').classList.toggle('show', on);
function togglePause() {
  if (!game || !game.running) return;
  if (screen === 'sPause') { hideScreens(); game.setPaused(false); }
  else if (!screen) { show('sPause'); game.setPaused(true); }
}
document.addEventListener('visibilitychange', () => { if (document.hidden && game && game.running && !screen && !game.net) { show('sPause'); game.setPaused(true); } });

// ------------------------------------------------------------------ online
function lobbyCfg() { return { mode: $('lbMode').value, boss: $('lbBoss').value, players: +$('lbPlayers').value, difficulty: $('lbDiff').value }; }
async function connect() {
  if (net) return net;
  net = new Net();
  net.onRoom = (m) => { room = m; renderLobby(); };
  net.onError = (msg) => { toast(msg); $('lobbyMsg').textContent = msg; };
  net.onClose = () => { if (game && game.net) { toast('Conexão perdida.'); game.stop(); show('sMenu'); } net = null; room = null; $('lobby').hidden = true; };
  net.onStart = async (m) => { await loading(); ensureGame().startOnline(net, m); hideScreens(); if (!input.touch) toast('Clique na tela para mirar com o mouse'); };
  try { await net.connect(); } catch (e) { net = null; toast('Servidor online indisponível. Rode "npm start" e abra o endereço do servidor.'); throw e; }
  return net;
}
function nameOn() { const n = $('inNameOn').value.trim().slice(0, 14) || 'Guerreiro'; settings.name = n; save(); return n; }
$('btnCreate').onclick = async () => { audio.init(); try { (await connect()).send({ t: 'create', name: nameOn(), cfg: lobbyCfg(), look: settings.look }); } catch { /* aviso já mostrado */ } };
$('btnJoin').onclick = async () => { audio.init(); goLandscape(); const code = $('inCode').value.trim().toUpperCase(); if (code.length < 4) { toast('Digite o código da sala.'); return; } try { (await connect()).send({ t: 'join', code, name: nameOn(), look: settings.look }); } catch { /* aviso já mostrado */ } };
$('btnLeave').onclick = () => leaveRoom();
$('btnLobbyStart').onclick = () => { goLandscape(); net?.send({ t: 'start' }); };
$('btnCopy').onclick = () => { const url = `${location.origin}${location.pathname}?sala=${room?.code}`; navigator.clipboard?.writeText(url).then(() => toast('Convite copiado!'), () => toast(url)); };
for (const id of ['lbMode', 'lbBoss', 'lbPlayers', 'lbDiff']) $(id).addEventListener('change', () => { if (room && room.host === room.you) net?.send({ t: 'cfg', cfg: lobbyCfg() }); });
function leaveRoom() { if (net) { net.send({ t: 'leave' }); net.close(); } net = null; room = null; $('lobby').hidden = true; }
function renderLobby() {
  if (!room) return;
  $('lobby').hidden = false; $('lobbyCode').textContent = room.code;
  $('lobbyList').innerHTML = room.players.map((p) => `<li class="${p.id === room.host ? 'host' : ''}">${esc(p.name)}${p.id === room.you ? ' (você)' : ''}</li>`).join('') + (room.cfg.players > room.players.length ? `<li style="opacity:.6">+${room.cfg.players - room.players.length} bot(s)</li>` : '');
  const host = room.host === room.you;
  for (const id of ['lbMode', 'lbBoss', 'lbPlayers', 'lbDiff']) $(id).disabled = !host;
  $('lbMode').value = room.cfg.mode; $('lbBoss').value = room.cfg.boss; $('lbPlayers').value = room.cfg.players; $('lbDiff').value = room.cfg.difficulty;
  $('btnLobbyStart').hidden = !host;
  $('lobbyMsg').textContent = host ? 'Você é o anfitrião: escolha o modo e comece quando todos entrarem.' : 'Aguardando o anfitrião começar…';
}
// convite por link: ?sala=ABCD
const qs = new URLSearchParams(location.search);
if (qs.get('sala')) { $('inCode').value = qs.get('sala').toUpperCase().slice(0, 5); show('sOnline'); }
else show('sMenu');
// modo de teste automatizado: ?auto=modo&n=4 inicia direto
if (qs.get('auto')) startLocal({ mode: qs.get('auto'), players: +(qs.get('n') || 4), boss: qs.get('boss') || 'aleatorio', difficulty: 'normal', name: 'Você' });
if ('serviceWorker' in navigator && location.protocol.startsWith('http') && !qs.get('auto')) navigator.serviceWorker.register('sw.js').catch(() => {});
window.__rb = { get game() { return game; }, stage, settings };
