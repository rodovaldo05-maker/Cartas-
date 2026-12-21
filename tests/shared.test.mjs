// Testes da simulação compartilhada (mundo, regras, modos). Rode com: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { World, B, ARENA } from '../src/shared/world.js';
import { Sim, TICK } from '../src/shared/sim.js';
import { BOSSES, BOSS_IDS, MODES } from '../src/shared/bosses.js';
import { encodeLook, decodeLook, cleanLook, LOOK_SLOTS, SYMBOLS } from '../src/shared/look.js';

const bots = (n) => Array.from({ length: n }, (_, i) => ({ id: 'b' + i, name: 'Bot' + i, bot: true }));
const run = (sim, secs) => { const n = Math.round(secs / TICK); for (let i = 0; i < n && !sim.over; i++) sim.step(); };

test('mundo: mesma semente gera a mesma arena; praça no nível esperado', () => {
  const a = new World({ seed: 'x' }), b = new World({ seed: 'x' });
  assert.deepEqual(Buffer.from(a.v), Buffer.from(b.v));
  assert.equal(a.heightAt(0, 0), ARENA.GROUND + 1, 'topo da praça');
  assert.ok(a.solidAt(0, ARENA.GROUND, 0));
});

test('mundo: explosão remove blocos, fica registrada e é reproduzível', () => {
  const w = new World({ seed: 'boom' }), w2 = new World({ seed: 'boom' });
  const removed = w.explode(10, ARENA.GROUND + 1, 10, 3, { record: true });
  assert.ok(removed.length > 10);
  assert.ok(w.ops.length >= 1);
  w2.replay(w.ops);
  assert.deepEqual(Buffer.from(w2.v), Buffer.from(w.v));
  assert.ok(!removed.some(([, , , bl]) => bl === B.BEDROCK), 'leito rochoso não quebra');
});

test('mundo: raio para baixo acerta o chão da praça', () => {
  const w = new World({ seed: 'ray' });
  const h = w.raycast(0.5, 30, 0.5, 0, -1, 0, 60);
  assert.ok(h);
  assert.equal(h.y, ARENA.GROUND + 1, "ponto de impacto na superfície"); assert.equal(h.ny, 1);
  const lateral = w.raycast(0.5, 30, 0.5, 1, 0, 0, 3);
  assert.equal(lateral, null, 'nada no ar');
});

test('regra principal: quem derruba a criatura vira a criatura e pontua por segundo', () => {
  const sim = new Sim({ seed: 'steal', mode: 'rouba', players: [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }], bossChoice: 'sentinela', events: false });
  sim.step();
  const boss = sim.bosses[0]; const a = sim.player('a');
  assert.equal(boss.type, 'sentinela'); assert.equal(boss.ctrl, null);
  sim.damageBoss(boss, boss.hp + 10, a, { x: boss.x, y: boss.y + 2, z: boss.z });
  assert.ok(boss.down);
  run(sim, 2);
  assert.equal(a.form, 'boss');
  assert.equal(a.steals, 1);
  const mine = sim.bossById(a.boss); assert.equal(mine.ctrl, 'a');
  const before = a.score; run(sim, 3);
  assert.ok(a.score - before >= 25, `pontuou como chefão (${a.score - before})`);
  // B derruba A e rouba a forma
  const b = sim.player('b');
  sim.damageBoss(mine, mine.hp + 10, b, { x: mine.x, y: mine.y + 2, z: mine.z });
  run(sim, 2);
  assert.equal(b.form, 'boss'); assert.equal(a.form, 'hero');
});

test('partes: pernas feridas deixam lenta, asas quebradas impedem o voo', () => {
  const sim = new Sim({ seed: 'parts', mode: 'rouba', players: [{ id: 'a', name: 'A' }], bossChoice: 'dragao', events: false });
  sim.step();
  const b = sim.bosses[0]; const a = sim.player('a');
  const v0 = sim.bossSpeed(b);
  for (const pd of BOSSES.dragao.parts.filter((p) => p.effect === 'slow')) sim.breakPart(b, pd, b.parts.find((s) => s.id === pd.id), a);
  assert.ok(sim.bossSpeed(b) < v0, 'mais lenta');
  b.flying = true;
  for (const pd of BOSSES.dragao.parts.filter((p) => p.effect === 'noFly')) sim.breakPart(b, pd, b.parts.find((s) => s.id === pd.id), a);
  assert.equal(b.flying, false);
});

test('todas as criaturas têm partes com efeito e três habilidades', () => {
  assert.equal(BOSS_IDS.length, 8);
  for (const id of BOSS_IDS) {
    const D = BOSSES[id];
    assert.equal(D.abilities.length, 3, id);
    assert.ok(D.parts.length >= 3, id);
    for (const p of D.parts) assert.ok(['slow', 'noFly', 'weak', 'disable', 'stun'].includes(p.effect), `${id}.${p.id}`);
  }
});

for (const mode of Object.keys(MODES)) {
  test(`modo ${mode}: partida com bots roda sem erro e termina com resultado`, () => {
    const n = mode === 'duelo' ? 2 : 4;
    const sim = new Sim({ seed: 'modo-' + mode, mode, players: bots(n), difficulty: 'normal' });
    const limit = mode === 'sobrevivencia' ? 150 : 310;
    run(sim, limit);
    if (mode === 'sobrevivencia') { assert.ok(sim.wave >= 2, `chegou à onda ${sim.wave}`); sim.endMatch(); }
    assert.ok(sim.over, 'terminou');
    assert.ok(sim.result && sim.result.rank.length === n);
    for (const p of sim.players) assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.z), 'posições válidas');
  });
}

test('snapshot compacto (menos de 8 KB com 8 jogadores)', () => {
  const sim = new Sim({ seed: 'snap', mode: 'rouba', players: bots(8) });
  run(sim, 20);
  const s = JSON.stringify(sim.snapshot(sim.world.ops.length));
  assert.ok(s.length < 8000, `${s.length} bytes`);
  const parsed = JSON.parse(s); assert.equal(parsed.pl.length, 8);
});

test('evento aleatório começa a cada minuto', () => {
  const sim = new Sim({ seed: 'ev', mode: 'rouba', players: bots(4) });
  const seen = new Set(); for (let i = 0; i < Math.round(130 / TICK); i++) { sim.step(); if (sim.event) seen.add(sim.event.id); }
  assert.ok(seen.size >= 2, `eventos vistos: ${[...seen]}`);
});

test('visual: codifica e decodifica cores e símbolo; rejeita lixo', () => {
  const L = decodeLook('');
  assert.equal(L.colors.length, LOOK_SLOTS.length); assert.ok(L.colors.every((c) => c === null)); assert.equal(L.symbol, 0);
  L.colors[0] = 'abcdef'; L.colors[2] = 'FF0000'; L.symbol = SYMBOLS.length - 1;
  const s = encodeLook(L);
  assert.deepEqual(decodeLook(s), { colors: L.colors.map((c) => c && c.toUpperCase()), symbol: SYMBOLS.length - 1 });
  assert.equal(cleanLook('<img onerror=1>'), encodeLook(decodeLook('')));
  assert.equal(cleanLook(123), null);
  assert.equal(decodeLook('GGGGGG.12345:99').symbol, 0);
});

test('agachar: fica baixo, anda mais devagar e o visual vai no estado', () => {
  const sim = new Sim({ seed: 'agacha', mode: 'rouba', players: [{ id: 'me', name: 'Eu', look: '-.-.1F8FFF.-.-.-.-.-.-.-:2' }, ...bots(1)], bossChoice: 'gorila' });
  run(sim, 2);
  const me = sim.player('me');
  sim.setInput('me', { mx: 1, mz: 0, crouch: true }); run(sim, 1);
  assert.ok(me.crouch, 'agachado no chão');
  const slow = Math.hypot(me.vx, me.vz);
  sim.setInput('me', { mx: 1, mz: 0, crouch: false }); run(sim, 1);
  assert.ok(!me.crouch);
  assert.ok(slow < Math.hypot(me.vx, me.vz) * 0.6, `agachado ${slow.toFixed(2)} vs em pé ${Math.hypot(me.vx, me.vz).toFixed(2)}`);
  const snap = sim.snapshot(0).pl.find((p) => p.id === 'me');
  assert.equal(snap.lk, '-.-.1F8FFF.-.-.-.-.-.-.-:2');
});
