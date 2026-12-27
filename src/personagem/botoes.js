// Botões de ação de cada lutador, recortados das folhas de kit (scripts/botoes.py). Quem não tem folha, e as ações que não vieram nela (forte, pulo e troca), ficam com o botão desenhado no index.html.
const imagem = (n) => require(`../../assets/personagem/botoes/${n}.webp`);
const ACOES = ['chute', 'habilidade', 'defesa', 'soco', 'agarrar', 'esquiva'], KITS = ['lobisomem', 'automato', 'vanguarda', 'septico', 'bruto', 'laminar', 'imperial', 'lord', 'trovao', 'sombra0', 'sombra1', 'sombra2', 'chamas'], DE = { eclipse: 'chamas', almas: 'sombra', espantalho: 'original', cronos: 'automato', anubis: 'lobisomem', behemoth: 'bruto', peste: 'septico', arauto: 'trovao' }; // o traje que ainda não tem folha própria usa os botões do corpo dele
const prontas = new Map(); // já abertas: a troca de arma não pisca
const pega = (n) => { if (!prontas.has(n)) { const i = new Image(); i.src = imagem(n); i.decode?.().catch(() => {}); prontas.set(n, i); } return prontas.get(n).src; };

/** Veste os botões com o kit de `h` (lutador). Quem troca de arma tem um kit por postura. */
export function vesteBotoes(raiz, h) {
  const n = h.nat.posturas?.length, kit = n ? (DE[h.id] || h.id) + h.postura : DE[h.id] || h.id, tem = KITS.includes(kit); raiz.dataset.kit = tem ? kit : '';
  for (const a of ACOES) { const b = raiz.querySelector(`[data-a=${a}]`), i = b.querySelector('img'); b.classList.toggle('kit', tem); if (tem) { const s = pega(`${kit}-${a}`); if (i.src !== s) i.src = s; } }
  for (let k = 0; k < n; k++) for (const a of ACOES) pega(`${DE[h.id] || h.id}${k}-${a}`);
}
