// O tutorial prático usa o motor oficial: cada lição precisa ser resolvível só com ações legais,
// e as janelas de resposta nunca podem ser puladas automaticamente quando existe reação legal.
import test from 'node:test';
import assert from 'node:assert/strict';
import { legalActions, applyAction, viewFor } from '../shared/engine/index.js';
import { LESSONS, lessonOppAction } from '../shared/tutorial/lessons.js';

const L = (id) => LESSONS.find((x) => x.id === id);
function act(st, p, f) { const a = legalActions(st, p).find(f); assert.ok(a, 'ação não encontrada'); const r = applyAction(st, p, a); assert.ok(r.ok, r.error); }
function answer(st, value) { const r = applyAction(st, st.prompt.player, { type: 'answer', promptId: st.prompt.id, value }); assert.ok(r.ok, r.error); }
/** deixa o rival roteirizado agir até a vez voltar ao jogador 0 (ou até surgir uma decisão dele) */
function runOpp(lesson, st, max = 60) {
  while (max-- > 0 && !st.result) {
    const who = st.prompt ? st.prompt.player : st.active;
    if (who === 0) return;
    const a = lessonOppAction(lesson, st); assert.ok(a, 'rival sem ação');
    const r = applyAction(st, 1, a); assert.ok(r.ok, r.error);
  }
}
function selectFirst(st) { while (st.prompt && st.prompt.player === 0 && st.prompt.kind === 'select') answer(st, { values: st.prompt.options.slice(0, st.prompt.min ?? 1).map((o) => o.v) }); }

test('tutorial: são 5 lições e todas começam no turno do jogador, sem decisão pendente', () => {
  assert.equal(LESSONS.length, 5);
  for (const l of LESSONS) { const st = l.setup(); assert.equal(st.active, 0); assert.equal(st.prompt, null); assert.ok(!l.done(st), l.id + ' já começa resolvida'); assert.ok(!l.failed(st), l.id + ' já começa falha'); }
});

test('tutorial 1 — invocar', () => {
  const l = L('invocar'), st = l.setup();
  act(st, 0, (a) => a.type === 'summon' && a.uid === st.tut.roger && a.pos === 'atk'); selectFirst(st);
  assert.ok(l.done(st));
});

test('tutorial 2 — atacar (sem janela de resposta quando o rival não tem reação legal)', () => {
  const l = L('atacar'), st = l.setup();
  act(st, 0, (a) => a.type === 'nextPhase' && a.to === 'battle');
  act(st, 0, (a) => a.type === 'attack' && a.uid === st.tut.att && a.target === st.tut.tgt);
  assert.ok(!st.prompt || st.prompt.player !== 1, 'o rival sem cartas não deve ser consultado');
  while (st.prompt && st.prompt.player === 0) answer(st, { pass: true });
  assert.ok(l.done(st));
});

test('tutorial 3 — defender: mudar para defesa salva o Carlão', () => {
  const l = L('defender'), st = l.setup();
  act(st, 0, (a) => a.type === 'changePos' && a.uid === st.tut.me);
  act(st, 0, (a) => a.type === 'endTurn');
  runOpp(l, st);
  while (st.prompt && st.prompt.player === 0) { answer(st, st.prompt.kind === 'respond' ? { pass: true } : { values: st.prompt.options.slice(0, 1).map((o) => o.v) }); runOpp(l, st); }
  assert.ok(st.tut.attacked, 'o rival atacou');
  assert.ok(l.done(st)); assert.ok(!l.failed(st));
  assert.ok(st.players[1].pv < 8000, 'quem atacou perdeu PV');
});

test('tutorial 3 — sem mudar de posição a lição falha (o resultado não é forçado)', () => {
  const l = L('defender'), st = l.setup();
  act(st, 0, (a) => a.type === 'endTurn');
  runOpp(l, st);
  while (st.prompt && st.prompt.player === 0) { answer(st, { pass: true }); runOpp(l, st); }
  assert.ok(l.failed(st));
});

test('tutorial 4 — armadilha: a janela de resposta aparece com só a carta elegível e não é pulada', () => {
  const l = L('armadilha'), st = l.setup();
  act(st, 0, (a) => a.type === 'endTurn');
  runOpp(l, st);
  assert.ok(st.prompt && st.prompt.player === 0 && st.prompt.kind === 'respond', 'janela de resposta para o defensor');
  const v = viewFor(st, 0);
  assert.deepEqual(v.prompt.options.map((o) => o.uid), [st.tut.trap], 'só a armadilha elegível é oferecida');
  answer(st, { v: v.prompt.options[0].v });
  runOpp(l, st);
  while (st.prompt && st.prompt.player === 0) { answer(st, st.prompt.kind === 'respond' ? { pass: true } : { values: st.prompt.options.slice(0, st.prompt.min ?? 1).map((o) => o.v) }); runOpp(l, st); }
  assert.ok(l.done(st));
});

test('tutorial 5 — combo: Armadura do Assassino permite invocar o Executor sem tributos', () => {
  const l = L('combo'), st = l.setup();
  act(st, 0, (a) => a.type === 'activate' && legalActions(st, 0).length && st.cards[a.uid].id === '073');
  selectFirst(st);
  while (st.prompt && st.prompt.player === 0) answer(st, st.prompt.kind === 'respond' ? { pass: true } : { yes: true });
  selectFirst(st);
  act(st, 0, (a) => a.type === 'summon' && a.uid === st.tut.exec && a.alt === 'roger073');
  selectFirst(st);
  while (st.prompt && st.prompt.player === 0) answer(st, { pass: true });
  assert.ok(l.done(st));
});
