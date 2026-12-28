// Enfeites de cada corpo: peças facetadas montadas pelo jogo (não estão no GLB). Cada uma é { op, rotulo, faz(k) } e, se preciso:
// `de` = matéria da zona principal (madeira, casca, metal, folha, corda, osso, cristal…; sem nada, a mesma do corpo); `cor` = cor de fábrica dela (sem nada, acompanha o corpo); `cores` = cores das outras zonas.
// `faz` recebe o ajudante `k` (montagem.js), que mede o corpo, apoia a peça na superfície dele e prende cada forma a um osso.
import original from './enfeites/madeira.js';
import behemoth from './enfeites/behemoth.js';
import peste from './enfeites/peste.js';
import arauto from './enfeites/arauto.js';
import eclipse from './enfeites/eclipse.js';
import bruto from './enfeites/bruto.js';
import septico from './enfeites/septico.js';
import vanguarda from './enfeites/vanguarda.js';
import automato from './enfeites/automato.js';
import laminar from './enfeites/laminar.js';
import lobisomem from './enfeites/lobisomem.js';
import trovao from './enfeites/trovao.js';
import sombra from './enfeites/sombra.js';
import chamas from './enfeites/chamas.js';
import espantalho from './enfeites/espantalho.js';
import almas from './enfeites/almas.js';
import vael from './enfeites/vael.js';
import kaelen from './enfeites/kaelen.js';

export const ENFEITES = { original, espantalho, bruto, behemoth, septico, peste, vanguarda, imperial: {}, automato, cronos: {}, laminar, lord: {}, lobisomem, anubis: {}, trovao, arauto, sombra, chamas, eclipse, almas, vael, kaelen };
