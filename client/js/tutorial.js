// Treino: (1) tutorial prático em 5 situações montadas no motor oficial; (2) dicas contextuais num duelo real
// contra a IA iniciante.
import { h, sleep } from './ui.js';
import { applyAction } from '../../shared/engine/index.js';
import { aiStep } from '../../shared/ai/ai.js';
import { LESSONS, lessonOppAction } from '../../shared/tutorial/lessons.js';
import { LocalDuel } from './local.js';
import { settings } from './store.js';

export { LESSONS };

/** duelo de lição: mesmo controlador local, estado montado pela lição e rival roteirizado */
export class LessonDuel extends LocalDuel {
  constructor(lesson, decks) {
    super({ deckMe: decks[0], deckAI: decks[1], nameMe: settings.get('playerName') || 'Você', nameAI: 'Rival do treino', level: 'iniciante', format: 'classico', first: 0 });
    this.lesson = lesson; this.st = lesson.setup(); this.recorded = true; this.noMetrics = true; this.state = 'play';
  }
  async emit(initial) {
    await super.emit(initial);
    if (this.state !== 'play') return;
    if (this.lesson.done(this.st)) { this.state = 'done'; this.onLesson?.('done'); }
    else if (this.lesson.failed(this.st)) { this.state = 'failed'; this.onLesson?.('failed'); }
  }
  async pump() {
    if (this.busy) return; this.busy = true;
    try {
      while (!this.closed && !this.st.result && this.state === 'play') {
        const p = this.st.prompt ? this.st.prompt.player : this.st.active;
        if (p === this.me) break;
        await sleep((this.st.prompt ? 350 : 700) / Math.max(0.25, settings.get('animSpeed') || 1));
        if (this.closed) break;
        const a = lessonOppAction(this.lesson, this.st);
        const ok = a ? applyAction(this.st, 1, a).ok : aiStep(this.ai, this.st, 1);
        if (!ok) break;
        await this.emit();
      }
    } finally { this.busy = false; }
  }
}

const TUT_CSS = `.tut-box{position:absolute;z-index:31;left:14px;top:50%;transform:translateY(-50%);width:min(320px,30vw);background:linear-gradient(180deg,#3a2b16,#1f160a);border:1px solid #f2d48f;border-radius:14px;padding:12px 14px;box-shadow:0 10px 40px rgba(0,0,0,.7);font-size:.95rem;line-height:1.35;animation:pop .3s ease both}.tut-box b{color:#ffe1a0}.tut-box .tt{font:700 .8rem Cinzel,serif;color:#f2d48f;letter-spacing:.1em;margin-bottom:6px}.tut-box button{margin-top:8px;margin-right:6px}.tut-box.ok{border-color:#7dffaa;box-shadow:0 0 30px rgba(125,255,170,.35)}.tut-box.bad{border-color:#ff8a7a}.tut-box .tut-res{font:700 1rem Cinzel,serif;margin:6px 0}.tut-box.ok .tut-res{color:#9dffbf}.tut-box.bad .tut-res{color:#ffb3a3}.tut-dots{display:flex;gap:4px;margin-bottom:6px}.tut-dots i{width:18px;height:4px;border-radius:2px;background:rgba(242,212,143,.25)}.tut-dots i.on{background:#f2d48f}
.tut-min{position:absolute;top:6px;right:8px;background:none;border:0;color:#f2d48f;font-size:1rem;cursor:pointer;margin:0!important}.tut-box.min>*:not(.tt):not(.tut-min){display:none}.tut-box.min{width:auto;padding-right:34px}
@media (max-height:520px){.tut-box{top:auto;bottom:6px;transform:none;left:6px;width:min(300px,34vw);font-size:.74rem;padding:8px 10px;max-height:calc(100vh - 12px);overflow:auto}}`;

/** liga a caixa de instruções de uma lição à arena; onNext/onRetry/onExit vêm da tela */
export function mountLesson(arena, duel, i, { onNext, onRetry, onExit }) {
  const L = LESSONS[i];
  arena.el.append(h('style', {}, TUT_CSS));
  const box = h('div', { class: 'tut-box' });
  const dots = () => h('div', { class: 'tut-dots' }, ...LESSONS.map((_, j) => h('i', { class: j <= i ? 'on' : '' })));
  const draw = (state) => {
    box.className = 'tut-box' + (state === 'done' ? ' ok' : state === 'failed' ? ' bad' : '');  // resultado sempre aparece aberto
    box.innerHTML = '';
    box.append(h('button', { class: 'tut-min', title: 'Ocultar/mostrar instruções', 'aria-label': 'Ocultar ou mostrar instruções', onclick: () => box.classList.toggle('min') }, box.classList.contains('min') ? '▸' : '▾'), dots(), h('div', { class: 'tt' }, `TUTORIAL ${i + 1}/${LESSONS.length} · ${L.title.toUpperCase()}`));
    if (state === 'done') {
      box.append(h('div', { class: 'tut-res' }, '✔ Muito bem!'), h('div', { html: i + 1 < LESSONS.length ? 'Situação concluída. Vamos para a próxima.' : 'Você concluiu o tutorial prático. Agora é hora de um duelo de verdade contra a IA.' }),
        h('button', { class: 'btn small primary', onclick: onNext }, i + 1 < LESSONS.length ? 'Próxima situação' : 'Concluir'), h('button', { class: 'btn small', onclick: onRetry }, 'Repetir'));
    } else if (state === 'failed') {
      box.append(h('div', { class: 'tut-res' }, 'Quase!'), h('div', { html: L.failText }), h('button', { class: 'btn small primary', onclick: onRetry }, 'Tentar de novo'), h('button', { class: 'btn small', onclick: onExit }, 'Sair'));
    } else {
      box.append(h('div', { html: L.goal }), h('button', { class: 'btn small', onclick: onRetry }, 'Recomeçar'), h('button', { class: 'btn small ghost', onclick: onExit }, 'Sair'));
    }
  };
  draw('play');
  arena.el.append(box);
  duel.onLesson = (state) => setTimeout(() => draw(state), 500);
}

const TIPS = [
  { id: 'start', when: (v) => v.turn === 1 && v.active === 0 && v.phase === 'main1', text: 'Este é o seu turno. Clique em uma carta da sua mão brilhando para ver as ações. Comece invocando um combatente de nível 1–4 em <b>ataque</b>.' },
  { id: 'summoned', when: (v) => v.players[0].combat.some(Boolean) && v.turn === 1, text: 'Ótimo! Combatentes mostram ATK, DEF e HP ao vivo. Você também pode <b>posicionar</b> armadilhas viradas nas zonas de suporte. Quem começa não batalha no 1º turno: clique em <b>Encerrar turno</b>.' },
  { id: 'opp', when: (v) => v.active === 1, text: 'Turno da IA. Fique atento às <b>janelas de resposta</b>: quando puder reagir, uma barra aparece no centro. Enter passa.' },
  { id: 'battle', when: (v) => v.turn >= 3 && v.active === 0 && v.phase === 'main1', text: 'Novo turno: você comprou uma carta. Prepare o campo e depois clique em <b>Batalha ⚔</b>.' },
  { id: 'attack', when: (v) => v.phase === 'battle' && v.active === 0, text: 'Na batalha, clique em um combatente seu em ataque e escolha <b>Atacar</b>. Depois clique no alvo destacado em vermelho (ou ataque direto se o adversário não tiver unidades).' },
  { id: 'respond', when: (v) => v.prompt?.kind === 'respond', text: 'Janela de resposta! Você pode ativar uma armadilha ou habilidade rápida agora, ou <b>Passar</b>. O último elo da corrente resolve primeiro.' },
  { id: 'select', when: (v) => v.prompt?.kind === 'select', text: 'Escolha: clique nas cartas destacadas (no tabuleiro ou na lista) e confirme.' },
  { id: 'hp', when: (v) => v.players.some((p) => p.combat.some((c) => c && c.hp !== undefined && c.hp < c.maxHp)), text: 'Quando nenhum combatente é destruído, o defensor sofre <b>pressão individual</b> no HP. HP zero destrói a carta.' },
  { id: 'detail', when: (v) => v.turn >= 5, text: 'Dica: passe o mouse sobre qualquer carta para ler a ficha completa à direita; botão direito amplia.' },
];

export function startTutorial(arena) {
  const seen = new Set();
  const box = h('div', { class: 'tut-box' });
  const style = h('style', {}, `.tut-box{position:absolute;z-index:31;left:14px;top:50%;transform:translateY(-50%);width:min(300px,30vw);background:linear-gradient(180deg,#3a2b16,#1f160a);border:1px solid #f2d48f;border-radius:14px;padding:12px 14px;box-shadow:0 10px 40px rgba(0,0,0,.7);font-size:.95rem;line-height:1.35;animation:pop .3s ease both}.tut-box b{color:#ffe1a0}.tut-box .tt{font:700 .8rem Cinzel,serif;color:#f2d48f;letter-spacing:.1em;margin-bottom:6px}.tut-box button{margin-top:8px}`);
  arena.el.append(style);
  const orig = arena.render.bind(arena);
  arena.render = (v) => {
    orig(v);
    const tip = TIPS.find((t) => !seen.has(t.id) && t.when(v));
    if (tip) {
      seen.add(tip.id);
      box.innerHTML = `<div class="tt">TREINO GUIADO</div><div>${tip.text}</div>`;
      box.append(h('button', { class: 'btn small', onclick: () => box.remove() }, 'Entendi'));
      if (!box.isConnected) arena.el.append(box);
    }
  };
  if (arena.view) arena.render(arena.view);
}
