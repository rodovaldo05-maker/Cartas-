// Monta o banco de sons da arena (src/personagem/sons/banco.bin + banco.json) a partir de gravações livres, de quatro pacotes do npm:
//   G  game-sound-effects           (Kenney, OpenGameArt e Freesound, CC0)                      pasta public/sounds
//   F  @fastmotion/sfx              (SFX Kit by Wyzowl, CC0)                                    pasta sounds
//   A  @adatechnology/game-audio    (CC0 e, onde o README diz, CC-BY: Oculus Audio Pack 01)     pasta assets/sfx
//   E  @storytype/sounds-earshot    (Leon Lin, MIT)                                             pasta files
// Uso: node scripts/montar-sons.mjs <G> <F> <A> <E>      (precisa do ffmpeg)
// Cada gravação vira mono, 32 kHz, sem silêncio nas pontas e com o mesmo pico de volume; as receitas (sons.js) é que dosam.
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const PASTA = Object.fromEntries('GFAE'.split('').map((k, i) => [k, process.argv[2 + i]])); if (!PASTA.E) throw new Error('faltam as quatro pastas de gravações');
const HZ = 32000, FIM = { G: '.mp3', F: '.flac', A: '.ogg', E: '.mp3' }, dois = (n) => String(n).padStart(2, '0');
/** `s('A:personagem/kick_hit_', 1, 3)` -> as gravações 01 e 03 daquele nome. */
const s = (nome, ...n) => n.map((i) => nome + (nome.startsWith('A:') ? dois(i) : nome.includes('impact-sounds/') ? '00' + i : i));
/** grupo: [gravações, duração máxima em segundos]. Uma gravação pode ser [nome, começo, duração]. */
const GRUPOS = {
  // corpo contra corpo
  soco: [[...s('A:personagem/punch_hit_alt_', 1, 5, 7, 8, 9), ...s('A:personagem/punch_hit_body_', 4, 5)], 0.4], murro: [[...s('A:personagem/kick_hit_', 1, 3), ...s('A:personagem/punch_hit_body_', 1, 2), ...s('G:impact-sounds/impactPunch_heavy_', 1, 3)], 0.6], tapa: [['A:personagem/punch_hit_face_02', 'G:opengameart/slap-1'], 0.35],
  corpo: [s('A:personagem/body_fall_', 1, 2, 3, 4), 0.55], chao: [[...s('A:personagem/land_dirt_', 1, 2), 'A:personagem/land_concrete_01'], 0.7],
  // matérias
  madeira: [s('A:impactos/wood_hit_close_', 9, 10, 13, 14), 0.4], graveto: [s('A:impactos/crack_close_', 3, 4, 7), 0.32], lasca: [['A:impactos/wood_splinter_heavy_01', ...s('A:impactos/wood_splinter_medium_', 1, 2, 3)], 1.5],
  pedra: [s('A:impactos/masonry_blunt_close_', 1, 2, 3, 4), 0.6], cascalho: [[...s('A:impactos/rubble_falling_close_', 3, 5, 9), 'A:impactos/gravel_hit_close_22', 'E:break-rock'], 0.95],
  metal: [[...s('G:impact-sounds/impactPlate_light_', 1, 3), ...s('G:impact-sounds/impactPlate_medium_', 1, 3)], 0.5], placa: [s('G:impact-sounds/impactPlate_heavy_', 0, 2, 4), 0.55], aco: [['A:impactos/clang_01', 'A:impactos/clang_05', 'E:sword-cut', ...s('A:personagem/blunt_hit_metal_', 1, 5)], 0.75], fio: [s('G:impact-sounds/impactMetal_light_', 0, 1, 3), 0.45],
  vidro: [s('A:impactos/glass_shatter_close_', 4, 7, 8), 0.85], gosma: [['A:impactos/flesh_fruit_splat_close_02', 'G:opengameart/squish-3', 'G:opengameart/squish-4'], 0.36], lodo: [s('A:ambiente/water_splash_', 2, 3, 5, 11, 12), 1], bolha: [[['G:opengameart/bubbles-1', 0.4, 0.9], ['G:opengameart/bubbles-1', 1.7, 0.9], ['G:opengameart/bubbles-1', 3.3, 0.9]], 0.9], corrente: [[['E:chain-rattle', 0, 0.75], 'G:opengameart/chain-3'], 0.75],
  // ar e lâmina
  vento: [s('A:personagem/swing_whoosh_alt_', 7, 14, 15, 17, 18, 21, 22), 0.42], ventao: [[...s('A:personagem/swing_whoosh_alt_', 29, 33, 40, 43), 'F:whooshes/whoosh-medium-soft'], 0.75], corte: [[...s('A:personagem/swing_whoosh_alt_', 19, 25, 26, 36, 42), 'E:swing-blade'], 0.42], saque: [s('A:personagem/knife_draw_', 2, 3), 0.5], chicote: [['G:opengameart/whip-1'], 0.55],
  // elementos
  explode: [[...s('A:explosoes-fogo/explosion_small_bang_', 1, 4, 10), 'A:explosoes-fogo/explosion_grenade_05'], 1.4], estrondo: [[['A:explosoes-fogo/explosion_big_05', 0, 2.6], ['A:explosoes-fogo/explosion_grenade_04', 0, 2], ['A:explosoes-fogo/explosion_grenade_06', 0, 2.1]], 2.6], trovao: [[['E:thunder-crack', 0, 3.2], ['A:explosoes-fogo/explosion_big_02', 0, 3.2], ['A:explosoes-fogo/explosion_grenade_02', 0, 3]], 3.2],
  raio: [[['G:opengameart/electric-1', 0.2, 0.3], ['G:opengameart/electric-1', 1.4, 0.26], ['G:opengameart/electric-1', 2.3, 0.34], ['G:opengameart/electric-1', 3.1, 0.4]], 0.4], faisca: [[['G:opengameart/electric-1', 2.6, 1.3]], 1.3], vapor: [[['A:veiculos/air_brake_05', 0, 1], ['A:explosoes-fogo/fire_extinguish_01', 0.1, 1.1], ['G:opengameart/spray-2', 0, 1]], 1.1], jato: [[['A:veiculos/air_brake_05', 0, 2.2]], 2.2],
  apito: [[['G:opengameart/steam_whistle-1', 0, 2]], 2], buzina: [[['E:train-horn', 0, 2.6]], 2.6], locomotiva: [[['E:steam_engine-chuff', 0, 3]], 3], folhas: [[['G:opengameart/leaves-2', 0, 1.5], ['G:opengameart/leaves-4', 0, 1.4]], 1.5], brilho: [['F:shimmers/shimmer-short-sparkle', 'F:shimmers/shimmer-medium-sparkle'], 0.9],
  sopro: [['E:fire-whoosh', 'E:pro_whoosh_big-swell', 'F:booms-and-bass/bass-rumble-short'], 1.3], sobe: [['F:risers-and-fallers/riser-1s-strong', 'F:risers-and-fallers/riser-1s-soft'], 1.1], chupa: [['F:reverse-whooshes/reverse-whoosh-medium-strong', 'F:reverse-whooshes/reverse-whoosh-long-strong'], 1.2],
  // roupa e passos
  tecido: [s('A:personagem/cloth_rustle_', 1, 2, 4), 0.6], passo: [s('A:personagem/footstep_concrete_walk_', 1, 2, 3, 4, 5), 0.24], passoduro: [s('A:personagem/footstep_hard_alt_', 5, 6, 8, 9), 0.34], passometal: [s('A:personagem/footstep_metal_walk_', 2, 3, 5), 0.36], passoterra: [s('A:personagem/footstep_dirt_walk_', 1, 2, 3, 4, 5), 0.45], passomadeira: [s('A:personagem/footstep_wood_walk_', 1, 3, 4, 5), 0.25],
  // vozes: gente de verdade (Oculus Audio Pack) e fera de verdade
  esforco: [[...s('A:personagem/player_effort_', 1, 3, 4), 'A:personagem/player_hurt_male_05'], 0.6], dor: [s('A:personagem/player_hurt_male_', 1, 3, 5, 6), 0.7], morte: [s('A:personagem/player_death_male_', 1, 2, 5), 1.8], rugido: [['A:personagem/zombie_death_02', 'A:personagem/zombie_creature_02'], 2.6], rosna: [[['G:opengameart/cat-3', 0, 2]], 2], ronco: [['G:opengameart/roar-5', 'A:personagem/zombie_groan_07'], 0.8], ofega: [[['A:personagem/player_breath_run_04', 0, 1.4]], 1.4],
  // arena
  arrasta: [s('A:impactos/concrete_block_drag_close_', 5, 6, 7), 1.15], bate: [['A:itens-portas/door_slam_wood_04', 'E:slam-title'], 0.5], tambor: [[['E:frame_drum-deep', 0, 1.2]], 1.2], timpano: [[['E:timpani-hit', 0, 2.4]], 2.4], gongo: [[['E:gong-hit', 0, 4.2]], 4.2], clique: [['G:ui-audio/click1', 'G:ui-audio/click3'], 0.12], trava: [['G:rpg-audio/metalLatch', 'G:ui-audio/switch1'], 0.28],
  // Espantalho: o revólver .38 e o couro do coldre, o gato, os corvos, a corda, a madeira que range e a lareira
  revolver: [s('A:armas/revolver_38_357_close_', 1, 2, 3, 4), 0.5], revolverlonge: [s('A:armas/revolver_38_357_far_', 1, 3), 1.5], cilindro: [s('A:armas/cylinder_open_light_', 1, 2, 4), 0.35], couro: [['G:rpg-audio/handleSmallLeather', 'G:rpg-audio/handleSmallLeather2', 'G:rpg-audio/dropLeather'], 0.35],
  mia: [['E:cat-meow', 'G:opengameart/cat-1'], 1.4], bufa: [['E:cat-hiss'], 0.8], ronrona: [['E:cat-purr'], 2.8], sino: [['G:opengameart/bell-2'], 0.32], corvo: [[['E:crow-caw', 0, 0.6], ['E:crow-caw', 0.7, 0.7], 'G:opengameart/crow-1'], 0.7],
  corda: [['E:whoosh-rope'], 0.6], range: [s('G:rpg-audio/creak', 1, 2, 3), 0.8], estalo: [s('A:explosoes-fogo/fire_pop_', 1, 2, 3), 0.5], acende: [s('A:explosoes-fogo/fire_ignite_', 1, 2, 3), 1.1], crepita: [s('A:explosoes-fogo/fire_crackle_', 1, 3, 5), 1.4]
};
const ff = (a, input) => new Promise((ok, erro) => { const p = spawn('ffmpeg', ['-v', 'error', ...a]), sai = []; let e = ''; p.stdout.on('data', (d) => sai.push(d)); p.stderr.on('data', (d) => { e += d; }); p.on('close', (c) => (c ? erro(new Error(e)) : ok(Buffer.concat(sai)))); p.stdin.on('error', () => {}); p.stdin.end(input); });
const GRAVES = new Set(['timpano', 'gongo', 'tambor', 'esforco', 'dor', 'morte', 'rugido', 'rosna', 'ronco']);
/** Corta o silêncio, iguala o pico, arredonda as pontas e devolve o mp3 e a duração. */
async function trata(x, max, grupo) {
  const [nome, de = 0, dura = max] = [].concat(x), arq = path.join(PASTA[nome[0]], nome.slice(2) + FIM[nome[0]]);
  const cru = await ff(['-ss', String(de), '-t', String(dura + 0.5), '-i', arq, '-ac', '1', '-ar', String(HZ), '-f', 'f32le', '-']), d = new Float32Array(cru.buffer.slice(cru.byteOffset, cru.byteOffset + (cru.length & ~3)));
  if (!GRAVES.has(grupo)) { // gravação quase só de grave não sai no alto-falante de um celular: segura o grave até o resto aparecer (no máximo até a metade: mais do que isso a pancada fica oca)
    const k = 1 - Math.exp(-2 * Math.PI * 320 / HZ), lo = new Float32Array(d.length); let y = 0, z = 0, tudo = 0, alto = 0; for (let i = 0; i < d.length; i++) { y += (d[i] - y) * k; z += (y - z) * k; lo[i] = z; tudo += d[i] ** 2; alto += (d[i] - z) ** 2; }
    const f = Math.min(1, Math.max(0.5, 1.5 * Math.sqrt(alto / tudo) - 0.1)); if (f < 1) for (let i = 0; i < d.length; i++) d[i] = d[i] - lo[i] * (1 - f);
  }
  let pico = 0, q = 0; const J = HZ / 100; for (let i = 0; i + J < d.length; i += J / 2) { let s = 0; for (let k = 0; k < J; k++) s += d[i + k] ** 2; pico = Math.max(pico, Math.sqrt(s / J)); } for (const v of d) q = Math.max(q, Math.abs(v));
  const lim = q * 0.02; let a = 0; while (Math.abs(d[a]) < lim) a++; a = Math.max(0, a - 32); let b = Math.min(d.length, a + Math.round(dura * HZ)); while (b > a + 800 && Math.abs(d[b - 1]) < lim * 0.5) b--;
  const g = Math.min(0.3 / pico, 0.97 / q), o = new Float32Array(b - a), some = Math.min(o.length * 0.35, (dura > 1.2 ? 0.4 : 0.07) * HZ), entra = de ? 200 : 16; for (let i = 0; i < o.length; i++) o[i] = d[a + i] * g * Math.min(1, i / entra, (o.length - i) / some);
  return [await ff(['-f', 'f32le', '-ar', String(HZ), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-q:a', '4', '-map_metadata', '-1', '-id3v2_version', '0', '-f', 'mp3', '-'], Buffer.from(o.buffer)), o.length / HZ];
}
const fila = Object.entries(GRUPOS).flatMap(([grupo, [lista, max]]) => lista.map((x) => ({ grupo, x, max }))); let vez = 0;
await Promise.all(Array.from({ length: 8 }, async () => { while (vez < fila.length) { const q = fila[vez++]; q.feito = await trata(q.x, q.max, q.grupo); } }));
const partes = [], indice = {}; let onde = 0, segundos = 0;
for (const { grupo, feito: [mp3, t] } of fila) { (indice[grupo] ??= []).push([onde, mp3.length]); partes.push(mp3); onde += mp3.length; segundos += t; }
const sai = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../src/personagem/sons'); mkdirSync(sai, { recursive: true });
writeFileSync(path.join(sai, 'banco.bin'), Buffer.concat(partes)); writeFileSync(path.join(sai, 'banco.json'), JSON.stringify(indice));
console.log(Object.keys(indice).length, 'grupos,', partes.length, 'gravações,', segundos.toFixed(0), 's,', (onde / 1024).toFixed(0), 'KB');
