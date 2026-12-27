// Foto de perfil de cada lutador, na moldura dele. As fotos são tiradas por scripts/retratos.mjs; o fundo e a cor da moldura estão aqui, e o desenho dela, em `.perfil` no style.css.
import original from '../../assets/personagem/retratos/original.webp';
import bruto from '../../assets/personagem/retratos/bruto.webp';
import septico from '../../assets/personagem/retratos/septico.webp';
import vanguarda from '../../assets/personagem/retratos/vanguarda.webp';
import imperial from '../../assets/personagem/retratos/imperial.webp';
import automato from '../../assets/personagem/retratos/automato.webp';
import cronos from '../../assets/personagem/retratos/cronos.webp';
import laminar from '../../assets/personagem/retratos/laminar.webp';
import lord from '../../assets/personagem/retratos/lord.webp';
import lobisomem from '../../assets/personagem/retratos/lobisomem.webp';
import anubis from '../../assets/personagem/retratos/anubis.webp';
import trovao from '../../assets/personagem/retratos/trovao.webp';
import chamas from '../../assets/personagem/retratos/chamas.webp';
import behemoth from '../../assets/personagem/retratos/behemoth.webp';
import peste from '../../assets/personagem/retratos/peste.webp';
import eclipse from '../../assets/personagem/retratos/eclipse.webp';
import vael from '../../assets/personagem/retratos/vael.webp';
import almas from '../../assets/personagem/retratos/almas.webp';
import arauto from '../../assets/personagem/retratos/arauto.webp';
import espantalho from '../../assets/personagem/retratos/espantalho.webp';
import sombra from '../../assets/personagem/retratos/sombra.webp';

const FOTO = { original, espantalho, bruto, behemoth, septico, peste, vanguarda, imperial, automato, cronos, laminar, lord, lobisomem, anubis, trovao, arauto, sombra, almas, chamas, eclipse, vael };
/** Fundo (claro no alto, escuro embaixo) e moldura. */
export const CORES = {
  original: ['#58ab63', '#123a30', '#a6e08a'], espantalho: ['#d9762c', '#241a1c', '#ffb14a'], bruto: ['#e8843a', '#5a2212', '#ffb36b'], behemoth: ['#d99a3c', '#35201c', '#ffcf6b'], septico: ['#d3e04c', '#4d5c12', '#e9f27a'], peste: ['#c22a30', '#17141a', '#efe0c4'], vanguarda: ['#b8e0f7', '#3f74a8', '#c8e4f6'],
  imperial: ['#c9402f', '#4a1012', '#ffcf6b'], automato: ['#46b3a2', '#123c44', '#e0a95a'], cronos: ['#c9b9a0', '#3a3540', '#ffb44a'], laminar: ['#e2465e', '#4e0d22', '#ff8b9b'], lord: ['#f394b0', '#7a1f3e', '#ffd0dc'],
  lobisomem: ['#56d6cc', '#134a5a', '#c79bff'], anubis: ['#d8a94e', '#3a2616', '#4fe6d6'], trovao: ['#5a96ff', '#16265e', '#9cc2ff'], arauto: ['#6a5cff', '#1a1838', '#f0a05a'], vael: ['#c6cfdb', '#14152e', '#ff3a2a'], almas: ['#8e5ad8', '#1a1024', '#e8dcc8'], sombra: ['#a368f5', '#2c1258', '#cfa9ff'], eclipse: ['#c9962e', '#2a1210', '#ff8a2a'], chamas: ['#a1301a', '#260c10', '#ffc46a'],
};
/** Cor da barra de energia: a do poder de cada um. */
export const PODER = {
  original: '#4fd873', almas: '#c06cff', vael: '#e6ecf6', eclipse: '#ff8f1f', espantalho: '#ff8a1c', bruto: '#ff6a1f', behemoth: '#ffb52a', septico: '#c4f21c', peste: '#ff2438', vanguarda: '#a6e6ff', imperial: '#ffe04a', automato: '#ffab33', cronos: '#ffc44d', laminar: '#ff3547', lord: '#ff74ad', lobisomem: '#2fe6cf', anubis: '#1fd6c4', trovao: '#3f97ff', arauto: '#7a6cff', sombra: '#a452ff', chamas: '#ff8c0a',
}; // seiva, lava, ácido, aço, ouro, vapor quente, tempo (âmbar dourado), corte, pétalas, espírito, turquesa sagrado, raio, sombra e fogo
/** A foto na moldura hexagonal. `sombra`: só o vulto (o último andar da torre). */
export function perfil(id, sombra) {
  const i = document.createElement('i'), b = document.createElement('b'), f = new Image(), [a, e, m] = CORES[id]; i.className = 'perfil' + (sombra ? ' vulto' : ''); i.style = `--f1:${a};--f2:${e};--m:${m}`; f.src = FOTO[id]; f.alt = ''; f.draggable = false; i.append(b, f); return i;
}
/** A foto no hexágono do placar. `g`: o grupo `.cara` do SVG. */
export function perfilNoPlacar(g, id) {
  const [a, e, m] = CORES[id], h = 'M75 17 125.2 46V104L75 133 24.8 104V46Z'; g.style.setProperty('--m', m); g.innerHTML = `<path fill="${e}" d="${h}"/><path fill="${a}" d="M75 17 125.2 46V60L24.8 90V46Z"/><image href="${FOTO[id]}" x="24.8" y="17" width="100.4" height="116" clip-path="url(#cl)"/><path class="aro" d="${h}"/>`;
}
