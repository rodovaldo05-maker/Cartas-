// A tela de carregamento. Ela mora no index.html e no style.css e aparece antes de qualquer script; aqui ela só recebe o andamento de verdade: o retrato acende quando o lutador fica pronto.
// Tem três jeitos: a abertura do jogo, os dois retratos frente a frente antes de uma luta (`luta`) e um aviso pequeno ao vestir alguém pela primeira vez (`mini`).
// Tudo o que se mexe nela é `transform` ou `opacity`: continua andando mesmo com o jogo ocupado montando um corpo.
import { NATUREZAS } from './naturezas.js';
import { perfil } from './perfil.js';

const $ = (s) => document.querySelector(s), DICAS = [
  'Defender no instante do golpe é um aparo: ele deixa o rival aberto.', 'O agarrão passa pela guarda. A esquiva escapa do agarrão.', 'Segure o golpe forte para carregar. Cheio, ele quebra a guarda.',
  'A barra de baixo é a energia: bater e aparar enchem, a habilidade gasta.', 'Cada lutador tem a própria sequência de golpes. As provas do treino ensinam todas.', 'Provocar até o fim rende energia, se ninguém interromper.',
  'Dois jogadores no mesmo aparelho: ligue um controle e abra o Duelo.', 'Golpes seguidos ferem cada vez menos. Varie as sequências.', 'No guarda-roupa, cada corpo tem peças, pinturas e auras só dele.'];
/** Deixa a tela se desenhar antes do próximo trabalho pesado. */
export const respira = () => new Promise((r) => { let foi = false; const vai = () => { if (!foi) { foi = true; r(); } }; requestAnimationFrame(() => setTimeout(vai)); setTimeout(vai, 120); }); // com a página escondida não há quadro: o relógio resolve

export function criarCarga() {
  const e = $('#carrega'), fila = $('#cg-fila'), diz = $('#cg-diz'), barra = $('#cg-barra'), dica = $('#cg-dica'), caras = {}; let n = Math.floor(Math.random() * DICAS.length), roda = 0;
  const novaDica = () => { if (e.classList.contains('falhou')) return; dica.textContent = DICAS[n++ % DICAS.length]; }, abre = (jeito) => { e.className = jeito; e.hidden = false; if (jeito !== 'mini') novaDica(); }, enche = (k, s = 0.3) => { barra.style.transition = `transform ${s}s ease-out`; barra.style.transform = `scaleX(${k})`; };
  return {
    respira,
    /** Abertura do jogo. */
    abre() { abre(''); roda = setInterval(novaDica, 4200); },
    /** Os retratos de quem vai aparecer primeiro, apagados até o corpo ficar pronto. */
    quem(ids) { fila.replaceChildren(...ids.map((id) => { const c = caras[id] = document.createElement('span'); c.append(perfil(id)); return c; })); },
    /** `k` de 0 a 1; `s` = em quantos segundos a barra chega lá. */
    async passo(texto, k, s) { diz.textContent = texto; enche(k, s); await respira(); },
    pronto(id) { caras[id]?.classList.add('on'); },
    async some() { clearInterval(roda); enche(1, 0.12); await respira(); e.classList.add('sai'); setTimeout(() => { if (e.classList.contains('sai')) { e.hidden = true; fila.replaceChildren(); } }, 380); },
    /** Os dois frente a frente, antes de a luta começar. */
    async luta(eu, ele, texto) { abre('luta'); fila.replaceChildren(...[eu, ele].map((id, i) => { const c = document.createElement('span'), b = document.createElement('b'); b.textContent = NATUREZAS[id].nome; c.className = 'on' + (i ? ' ele' : ''); c.append(perfil(id), b); return c; })); enche(0, 0); diz.textContent = texto; await respira(); enche(0.9, 1.6); await respira(); },
    async mini(id) { abre('mini'); diz.textContent = `Chamando ${NATUREZAS[id].nome}…`; await respira(); },
  };
}
