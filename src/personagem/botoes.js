// Botões do jogo, recortados das folhas (scripts/botoes.py). Sete são iguais para todos; o da habilidade muda com o lutador. O raio (`habilidade`) representa a habilidade nos menus.
const imagem = (n) => require(`../../assets/personagem/botoes/${n}.webp`);
const ACOES = ['soco', 'chute', 'forte', 'defesa', 'agarrar', 'esquiva', 'pulo'], SEM_ARTE = { almas: 'sombra' }; // quem ainda não tem arte da habilidade usa a do corpo base dele
/** Endereço da imagem de uma ação, ou do raio, em 'habilidade'. */
export const botaoDe = (acao) => imagem(acao);
/** Endereço da imagem da habilidade de um lutador. O Vael, que ainda não tem a dele, usa o raio. */
export const habilidadeDe = (id) => imagem(id === 'vael' ? 'habilidade' : 'hab-' + (SEM_ARTE[id] || id));
/** Endereço do símbolo da passiva de um lutador, ou nada, em quem ainda não tem arte. */
export const passivaDe = (id) => (COM_PASSIVA.has(SEM_ARTE[id] || id) ? imagem('passiva-' + (SEM_ARTE[id] || id)) : '');
const COM_PASSIVA = new Set(['bruto', 'septico', 'vanguarda', 'automato', 'laminar', 'lobisomem', 'trovao', 'chamas', 'sombra']);
/** Endereço da imagem de uma arma da Sombra: punhos, espada e escudo, machado. */
export const armaDe = (i) => imagem('arma-' + i);

/** Põe as imagens nos botões da tela, com a habilidade de `h` (lutador). */
export function vesteBotoes(raiz, h) {
  const poe = (a, s) => { const i = raiz.querySelector(`[data-a=${a}] img`); if (i.src !== s) i.src = s; };
  for (const a of ACOES) poe(a, botaoDe(a)); poe('habilidade', habilidadeDe(h.id));
}
