// Treino guiado: dicas contextuais sobre o duelo real contra a IA iniciante.
import { h } from './ui.js';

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
