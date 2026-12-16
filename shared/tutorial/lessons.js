// Tutorial prático: 5 situações curtas montadas no próprio motor (regras oficiais, sem atalhos).
// Cada lição prepara um estado, diz o objetivo, roteiriza o adversário (quando ele precisa agir) e verifica
// sucesso ou falha olhando só o estado do duelo. Usado pelo cliente (client/js/tutorial.js) e pelos testes.
import { createDuel, legalActions, decks } from '../engine/index.js';
import { newInstance, moveCard, C, fieldUnits } from '../engine/core.js';

const deck = (id) => decks.decks.find((d) => d.id === id).cards;

function base(seed) {
  const st = createDuel({ decks: [deck('oficial_roger_classico'), deck('oficial_carlao_classico')], names: ['Você', 'Rival do treino'], seed: 'tutorial-' + seed, first: 0, format: 'classico', mode: 'offline' });
  st.turn = 3; st.active = 0; st.phase = 'main1';
  for (const p of [0, 1]) { // mãos vazias: só as cartas da lição
    const P = st.players[p];
    for (const u of P.hand) { const c = C(st, u); c.zone = 'deck'; c.faceUp = false; P.deck.push(u); }
    P.hand = [];
  }
  st.tut = {};
  return st;
}
function hand(st, p, id) { const uid = newInstance(st, id, p); const c = C(st, uid); c.zone = 'hand'; st.players[p].hand.push(uid); return c; }
function field(st, p, id, { pos = 'atk', slot } = {}) {
  const uid = newInstance(st, id, p); moveCard(st, uid, 'combat', { faceUp: true, pos, ctrl: p, slot });
  const c = C(st, uid); c.enterTurn = st.turn - 2; return c;
}
function setCard(st, p, id) {
  const uid = newInstance(st, id, p); moveCard(st, uid, 'support', { faceUp: false, ctrl: p });
  const c = C(st, uid); c.setTurn = st.turn - 1; return c;
}
const zoneOf = (st, uid) => st.cards[uid]?.zone ?? null;

/** roteiro do rival: entra na batalha, ataca o alvo indicado uma vez e encerra o turno; passa nas janelas */
function scriptedAttack(attKey, tgtKey) {
  return (st, legal) => {
    const pr = st.prompt;
    if (pr && pr.player === 1) {
      if (pr.kind === 'respond') return { type: 'answer', promptId: pr.id, value: { pass: true } };
      if (pr.kind === 'yesno') return { type: 'answer', promptId: pr.id, value: { yes: false } };
      if (pr.kind === 'select') return { type: 'answer', promptId: pr.id, value: { values: pr.options.slice(0, pr.min ?? 1).map((o) => o.v) } };
      if (pr.kind === 'order') return { type: 'answer', promptId: pr.id, value: { values: pr.options.map((o) => o.v) } };
    }
    if (!st.tut.attacked) {
      const atk = legal.find((a) => a.type === 'attack' && a.uid === st.tut[attKey] && a.target === st.tut[tgtKey]);
      if (atk) { st.tut.attacked = true; return atk; }
      const toBattle = legal.find((a) => a.type === 'nextPhase' && a.to === 'battle');
      if (toBattle) return toBattle;
    }
    return legal.find((a) => a.type === 'endTurn') || null;
  };
}

export const LESSONS = [
  {
    id: 'invocar', title: 'Invocar um combatente',
    goal: 'Toque no <b>Roger — Assassino das Sombras</b> na sua mão e escolha <b>Invocar em ataque</b>. Nível 1–4 não pede tributo; você tem 1 invocação normal por turno.',
    setup() { const st = base(1); st.tut.roger = hand(st, 0, '001').uid; hand(st, 0, '004'); return st; },
    done: (st) => zoneOf(st, st.tut.roger) === 'combat' && C(st, st.tut.roger).faceUp,
    failed: (st) => st.active !== 0,
    failText: 'O turno acabou antes da invocação. Tente de novo: a invocação é feita no momento <b>Jogar</b>.',
  },
  {
    id: 'atacar', title: 'Atacar',
    goal: 'Seu combatente tem ATK maior que o do rival. Toque em <b>Batalhar ⚔</b>, depois no seu combatente, em <b>Atacar</b> e no alvo destacado. A prévia mostra o resultado com os valores públicos.',
    setup() { const st = base(2); st.tut.att = field(st, 0, '108').uid; st.tut.tgt = field(st, 1, '113').uid; return st; },
    done: (st) => zoneOf(st, st.tut.tgt) !== 'combat',
    failed: (st) => st.active !== 0 || st.phase === 'main2' || st.phase === 'end',
    failText: 'A batalha passou sem o ataque. Tente de novo e ataque antes de sair da batalha.',
  },
  {
    id: 'defender', title: 'Defender',
    goal: 'O rival tem um atacante de <b>ATK 1900</b>. Seu Carlão tem só ATK 1200, mas <b>DEF 2100</b>. Toque nele, escolha <b>Mudar para defesa</b> e depois <b>Encerrar turno</b>. Ataque contra defesa maior não destrói e quem atacou perde a diferença em PV.',
    setup() { const st = base(3); st.tut.me = field(st, 0, '007').uid; st.tut.foe = field(st, 1, '108').uid; return st; },
    opp: scriptedAttack('foe', 'me'),
    done: (st) => st.tut.attacked && zoneOf(st, st.tut.me) === 'combat' && st.active === 0,
    failed: (st) => zoneOf(st, st.tut.me) !== 'combat',
    failText: 'Em ataque, ATK 1200 perde para 1900. Tente de novo e mude o Carlão para defesa antes de encerrar o turno.',
  },
  {
    id: 'armadilha', title: 'Armadilha',
    goal: 'Você deixou a armadilha <b>Roger — Emboscada Fantasma</b> virada. Encerre o turno. Quando o rival atacar o seu Roger, aparecerá a janela de resposta com <b>só a carta que pode reagir</b> destacada: ative-a.',
    setup() { const st = base(4); st.tut.me = field(st, 0, '001').uid; st.tut.trap = setCard(st, 0, '003').uid; st.tut.foe = field(st, 1, '009').uid; return st; },
    opp: scriptedAttack('foe', 'me'),
    done: (st) => zoneOf(st, st.tut.trap) !== 'support' && zoneOf(st, st.tut.me) === 'hand',
    failed: (st) => zoneOf(st, st.tut.me) === 'grave' || (st.tut.attacked && st.active === 0 && zoneOf(st, st.tut.trap) === 'support'),
    failText: 'O ataque passou sem a armadilha. Tente de novo e, na janela de resposta, toque na Emboscada Fantasma.',
  },
  {
    id: 'combo', title: 'Combo',
    goal: 'Combo do Roger: ative a <b>Armadura do Assassino</b> equipando o Roger em campo. Com ela equipada, o <b>Roger — Executor Demoníaco</b> (nível 7) pode ser invocado <b>sem tributos</b>: toque nele e escolha a invocação pela Armadura.',
    setup() { const st = base(5); st.tut.roger = field(st, 0, '001').uid; hand(st, 0, '073'); st.tut.exec = hand(st, 0, '002').uid; return st; },
    done: (st) => zoneOf(st, st.tut.exec) === 'combat',
    failed: (st) => st.active !== 0,
    failText: 'O turno acabou antes do combo. Tente de novo: primeiro a Armadura, depois o Executor.',
  },
];

/** ação do rival na lição (roteiro) ou null para a IA decidir */
export function lessonOppAction(lesson, st) { return lesson.opp ? lesson.opp(st, legalActions(st, 1)) : null; }
export { fieldUnits };
