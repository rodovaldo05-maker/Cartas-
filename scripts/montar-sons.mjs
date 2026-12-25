// Monta o banco de sons da arena (src/personagem/sons/banco.bin + banco.json) a partir de gravações CC0:
//   npm game-sound-effects (Kenney, OpenGameArt e Freesound) e npm @fastmotion/sfx (SFX Kit by Wyzowl).
// Uso: node scripts/montar-sons.mjs <pasta sounds do game-sound-effects> <pasta sounds do @fastmotion/sfx>      (precisa do ffmpeg)
// Cada gravação vira mono, 32 kHz, sem silêncio nas pontas e com o mesmo pico de volume; as receitas (sons.js) é que dosam.
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const [G, F] = process.argv.slice(2); if (!F) throw new Error('faltam as duas pastas de gravações');
const HZ = 32000, nn = (a, ...n) => n.map((i) => `${a}_00${i}`), num = (a, ...n) => n.map((i) => `${a}${i}`);
const I = (...a) => a.flat().map((x) => 'impact-sounds/' + x), O = (...a) => a.flat().map((x) => 'opengameart/' + x), R = (...a) => a.flat().map((x) => 'rpg-audio/' + x), C = (...a) => a.flat().map((x) => 'sci-fi-sounds/' + x), W = (...a) => a.flat().map((x) => '*' + x);
/** grupo: [gravações, duração máxima em segundos]. Uma gravação pode ser [nome, começo, duração]. */
const GRUPOS = {
  // corpo contra corpo
  soco: [I(nn('impactPunch_medium', 0, 1, 2, 3, 4)), 0.3], murro: [I(nn('impactPunch_heavy', 0, 1, 2, 3, 4)), 0.42], tapa: [[...O('slap-1', 'chop_food-1', 'chop_food-2'), ...R('chop')], 0.24],
  estalo: [W('impacts/impact-light-hard', 'impacts/impact-medium-hard', 'impacts/impact-heavy-hard', 'impacts/impact-medium-firm'), 0.25], baque: [[...I(nn('impactSoft_heavy', 0, 1, 2)), ...W('impacts/impact-deep-firm')], 0.6], fundo: [[...W('booms-and-bass/boom-hit-strong', 'impacts/impact-deep-hard'), ...C('lowFrequency_explosion_001')], 1],
  // matérias
  madeira: [[...I(nn('impactPlank_medium', 0, 1, 3)), ...O('wood_chop-2', 'wood_chop-4')], 0.3], tronco: [[['opengameart/wood_chop-1', 0, 0.7], ...O('wood_chop-3', 'wood_chop-5'), ...I('impactWood_medium_001')], 0.7], racha: [O('twig_snap-1', 'twig_snap-2'), 0.5], range: [R('creak1', 'creak2', 'creak3'), 0.75],
  pedra: [[...I(nn('impactMining', 0, 1, 2, 3)), ...O('ground_slam-2', 'ground_slam-3', 'ground_slam-5')], 0.5], rocha: [[...C('explosionCrunch_000'), ...O('ground_slam-1', 'ground_slam-4'), ...W('cinematic-hits/cinematic-slam-big')], 1.5],
  metal: [I(nn('impactPlate_medium', 0, 2), nn('impactPlate_light', 0, 2, 3)), 0.4], placa: [I(nn('impactPlate_heavy', 0, 1, 2)), 0.5], fio: [[...I(nn('impactMetal_light', 0, 1, 2, 3)), ...O('clang-4', 'hammer-5')], 0.35], sino: [[...I('impactBell_heavy_000', 'impactBell_heavy_002'), ...O('clang-1', 'clang-3')], 1.3],
  vidro: [I(nn('impactGlass_light', 0, 2), nn('impactGlass_medium', 0, 2)), 0.35], cristal: [O('ice-2', 'ice-4', 'ice-3'), 0.9], gosma: [O(num('squish-', 1, 2, 3, 4, 5)), 0.35], lodo: [O('splash-4', 'bubbles-2', 'bubbles-3', 'bubbles-5', 'splash-5'), 0.55], bolha: [[['opengameart/bubbles-1', 3.3, 0.9], 'sci-fi-sounds/slime_000'], 0.9],
  // ar e lâmina
  vento: [W('whooshes/whoosh-fast-hard', 'whooshes/whoosh-fast-medium', 'swishes-and-zips/swish-hard', 'swishes-and-zips/zip-out-hard'), 0.26], ventao: [W('whooshes/whoosh-medium-hard', 'whooshes/whoosh-slow-hard'), 0.9], corte: [R('knifeSlice', 'knifeSlice2', 'drawKnife1'), 0.4], saque: [[...R('drawKnife2', 'drawKnife3'), 'opengameart/whoosh-4'], 0.6], chicote: [O('whip-1'), 0.55],
  // elementos
  explode: [[...C('explosionCrunch_001', 'explosionCrunch_003'), ['opengameart/gunshot-3', 0, 1.1]], 1.4], trovao: [['*cinematic-hits/cinematic-thunder-big', ['*cinematic-hits/cinematic-thunder-massive', 0.2, 2.6], ['opengameart/thunder-1', 0.4, 2.6]], 2.4], raio: [[['opengameart/electric-1', 0.2, 0.3], ['opengameart/electric-1', 1.4, 0.26], ['opengameart/electric-1', 2.3, 0.34], ['opengameart/electric-1', 3.1, 0.4]], 0.4], zumbido: [[['opengameart/electric-1', 2.6, 1.3]], 1.3],
  vapor: [O('hiss-1', 'hiss-2', 'hiss-4', 'spray-1'), 0.7], jato: [O('spray-2'), 1.3], apito: [O('steam_whistle-2'), 2.1], folhas: [O('leaves-1', 'leaves-3', 'leaves-5'), 0.9], brilho: [W('shimmers/shimmer-medium-bright', 'shimmers/shimmer-medium-sparkle', 'shimmers/shimmer-short-sparkle', 'shimmers/shimmer-medium-soft'), 0.95], magia: [O('magic-1', 'magic-3', 'magic-4'), 1.5], portal: [O('portal-1', 'portal-2', 'portal-4'), 0.8], campo: [C('forceField_000', 'forceField_001', 'forceField_003'), 0.6], some: [W('appear-and-vanish/appear-poof', 'appear-and-vanish/appear-dissolve'), 0.8], sobe: [W('reverse-whooshes/reverse-whoosh-medium-strong', 'risers-and-fallers/riser-1s-strong'), 1.1], chupa: [W('reverse-whooshes/reverse-whoosh-short-strong'), 0.4],
  // roupa, passos, correntes
  tecido: [R('cloth1', 'cloth2', 'cloth3', 'cloth4'), 0.4], passo: [I(nn('footstep_concrete', 0, 1, 2, 3, 4)), 0.12], couro: [R(num('footstep0', 0, 2, 4, 6), 'dropLeather'), 0.3], corrente: [O('chain-2', 'chain-3', 'chain-4'), 0.5], correntao: [O('chain-1'), 1.6],
  // vozes
  rugido: [O('roar-1', 'roar-2', 'roar-3'), 1.7], ronco: [O('roar-4', 'roar-5'), 0.7], grunhe: [[['opengameart/zombie-5', 0, 0.34], ['opengameart/zombie-3', 0, 0.3], ['opengameart/roar-4', 0, 0.34], ['opengameart/roar-5', 0.12, 0.36]], 0.4], zumbi: [O('zombie-3', 'zombie-4', 'zombie-5'), 0.7], agonia: [O('zombie-1', 'zombie-2'), 1.5], latido: [O('dog-1', 'dog-3', 'dog-4', 'dog-5'), 0.28], folego: [O('breath-1', 'breath-2'), 0.38], ofega: [[['opengameart/breath-3', 0.1, 0.55]], 0.55], riso: [O('laugh-1'), 1.8], coracao: [O('heartbeat-1'), 0.9],
  // arena
  portao: [R('doorOpen_2', 'doorOpen_1'), 1.3], bate: [R('doorClose_2', 'doorClose_4'), 0.5], tambor: [[...O('drum-3', 'drum-4', 'drum-5')], 0.9], tambao: [W('cinematic-hits/cinematic-drum-big', 'cinematic-hits/cinematic-metal-big'), 1.7], torcida: [[['opengameart/crowd-1', 8, 3.4], ['opengameart/applause-1', 9.6, 3]], 3.4], clique: [[...R('metalLatch'), ...W('mechanical/mechanical-switch-heavy')], 0.16]
};
const ff = (a, input) => new Promise((ok, erro) => { const p = spawn('ffmpeg', ['-v', 'error', ...a]), sai = []; let e = ''; p.stdout.on('data', (d) => sai.push(d)); p.stderr.on('data', (d) => { e += d; }); p.on('close', (c) => (c ? erro(new Error(e)) : ok(Buffer.concat(sai)))); p.stdin.on('error', () => {}); p.stdin.end(input); });
const GRAVES = new Set(['baque', 'fundo', 'coracao', 'campo']);
/** Corta o silêncio, iguala o pico, arredonda as pontas e devolve o mp3 e a duração. */
async function trata(x, max, grupo) {
  const [nome, de = 0, dura = max] = [].concat(x), arq = nome[0] === '*' ? path.join(F, nome.slice(1) + '.flac') : path.join(G, nome + '.mp3');
  const cru = await ff(['-ss', String(de), '-t', String(dura + 0.5), '-i', arq, '-ac', '1', '-ar', String(HZ), '-f', 'f32le', '-']), d = new Float32Array(cru.buffer.slice(cru.byteOffset, cru.byteOffset + (cru.length & ~3)));
  if (!GRAVES.has(grupo)) { // gravação quase só de grave não sai no alto-falante de um celular: segura o grave até o resto aparecer (o peso vem da camada `~` das receitas)
    const k = 1 - Math.exp(-2 * Math.PI * 320 / HZ), lo = new Float32Array(d.length); let y = 0, z = 0, tudo = 0, alto = 0; for (let i = 0; i < d.length; i++) { y += (d[i] - y) * k; z += (y - z) * k; lo[i] = z; tudo += d[i] ** 2; alto += (d[i] - z) ** 2; }
    const f = Math.min(1, Math.max(0.16, 1.5 * Math.sqrt(alto / tudo) - 0.1)); if (f < 1) for (let i = 0; i < d.length; i++) d[i] = d[i] - lo[i] * (1 - f);
  }
  let pico = 0, q = 0; const J = HZ / 100; for (let i = 0; i + J < d.length; i += J / 2) { let s = 0; for (let k = 0; k < J; k++) s += d[i + k] ** 2; pico = Math.max(pico, Math.sqrt(s / J)); } for (const v of d) q = Math.max(q, Math.abs(v));
  const lim = q * 0.02; let a = 0; while (Math.abs(d[a]) < lim) a++; a = Math.max(0, a - 32); let b = Math.min(d.length, a + Math.round(dura * HZ)); while (b > a + 800 && Math.abs(d[b - 1]) < lim * 0.5) b--;
  const g = Math.min(0.3 / pico, 0.97 / q), o = new Float32Array(b - a), some = Math.min(o.length * 0.3, 0.05 * HZ), entra = de ? 200 : 16; for (let i = 0; i < o.length; i++) o[i] = d[a + i] * g * Math.min(1, i / entra, (o.length - i) / some);
  return [await ff(['-f', 'f32le', '-ar', String(HZ), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-q:a', '5', '-map_metadata', '-1', '-id3v2_version', '0', '-f', 'mp3', '-'], Buffer.from(o.buffer)), o.length / HZ];
}
const fila = Object.entries(GRUPOS).flatMap(([grupo, [lista, max]]) => lista.map((x) => ({ grupo, x, max }))); let vez = 0;
await Promise.all(Array.from({ length: 8 }, async () => { while (vez < fila.length) { const q = fila[vez++]; q.feito = await trata(q.x, q.max, q.grupo); } }));
const partes = [], indice = {}; let onde = 0, segundos = 0;
for (const { grupo, feito: [mp3, t] } of fila) { (indice[grupo] ??= []).push([onde, mp3.length]); partes.push(mp3); onde += mp3.length; segundos += t; }
const sai = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../src/personagem/sons'); mkdirSync(sai, { recursive: true });
writeFileSync(path.join(sai, 'banco.bin'), Buffer.concat(partes)); writeFileSync(path.join(sai, 'banco.json'), JSON.stringify(indice));
console.log(Object.keys(indice).length, 'grupos,', partes.length, 'gravações,', segundos.toFixed(0), 's,', (onde / 1024).toFixed(0), 'KB');
