// Botões do jogo, recortados das folhas (scripts/botoes.py). Sete são iguais para todos; o da habilidade muda com o lutador, e no Arauto das Sombras o da troca muda com a alma. O raio (`habilidade`) representa a habilidade nos menus.
const imagem = (n) => require(`../../assets/personagem/botoes/${n}.webp`);
const ACOES = ['soco', 'chute', 'forte', 'defesa', 'agarrar', 'esquiva', 'pulo'];
/** Endereço da imagem de uma ação, ou do raio, em 'habilidade'. */
export const botaoDe = (acao) => imagem(acao);
/** Endereço da imagem da habilidade de um lutador. */
export const habilidadeDe = (id) => imagem(id === 'kaelen' ? 'habilidade' : 'hab-' + id); // o Kaelen ainda não tem o botão dele: usa o raio, que é o da habilidade
/** O que o botão da habilidade mostra agora: com uma alma da Sombra em campo, apertar de novo troca de lugar com ela. */
export const habilidadeAgora = (h) => (h.coro?.par ? imagem('hab-almas-lugar') : habilidadeDe(h.id));
/** Quem tem a passiva colorida. Dos outros só veio a versão apagada, que serve para os dois casos. */
const COLORIDA = new Set(['original', 'vael', 'kaelen', 'almas', 'bruto', 'septico', 'vanguarda', 'automato', 'laminar', 'lobisomem', 'trovao', 'chamas', 'sombra']);
/** Endereço do símbolo da passiva de um lutador. */
export const passivaDe = (id) => imagem('passiva-' + id + (COLORIDA.has(id) ? '' : '-off'));
/** O símbolo da passiva de uma das três almas: Cadência Lunar, Peso da Sombra, Rastro Espectral. */
export const passivaDaAlma = (i) => imagem('passiva-alma-' + i);
/** O símbolo que o placar mostra: colorido enquanto a passiva está valendo (`acesa`), só o contorno enquanto espera. O Arauto das Sombras mostra a da alma no controle; o Kaelen, a da forma. */
export const passivaAgora = (h, acesa) => imagem('passiva-' + (h.coro ? 'alma-' + h.postura : h.nat.simbolo || h.id) + (acesa && (h.coro || COLORIDA.has(h.id)) ? '' : '-off'));
/** Endereço da imagem do que o botão da troca chama: uma arma da Sombra (punhos, espada e escudo, machado) ou uma alma do Arauto (Fluxo, Impacto, Sombra). */
export const armaDe = (i, alma) => imagem((alma ? 'alma-' : 'arma-') + i);

/** Põe as imagens nos botões da tela, com a habilidade de `h` (lutador). */
export function vesteBotoes(raiz, h) {
  const poe = (a, s) => { const i = raiz.querySelector(`[data-a=${a}] img`); if (i && i.src !== s) i.src = s; }; // o pulo não tem botão na tela: a arte dele só aparece nas listas de combos
  for (const a of ACOES) poe(a, botaoDe(a)); poe('habilidade', habilidadeAgora(h));
}
