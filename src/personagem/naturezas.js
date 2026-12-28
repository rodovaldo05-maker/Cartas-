// Naturezas: as variantes jogáveis. Cada uma tem corpo próprio, uma passiva, uma ativa, jeito de lutar e cores.
// Para criar outra: um GLB no mesmo esqueleto, uma entrada aqui, o kit dela em golpes.js e, se a ativa for nova, o efeito em lutador.js (tabela ATIVAS).
// Campos: `estilo` = material dos arcos e impactos; `guarda` = { reduz (parte do dano barrada), aparo (quadros em que aparar é possível), folga (quadros de vantagem ao aparar) };
// `esquiva` = { quadros, dist (m), livre (quadros invulnerável), encara (não vira as costas), cancela (corta o retorno dos golpes) }; `agarra` = tipo de agarrão;
// `efeitos` = etapas da habilidade em cadeia; `abre` = etapas que liberam a seguinte sozinhas (as outras dependem de acertar).
import { criarAcoes } from './animacoes/comum.js';
import original_ from './animacoes/original.js';
import bruto_ from './animacoes/bruto.js';
import septico_ from './animacoes/septico.js';
import vanguarda_ from './animacoes/vanguarda.js';
import imperial_ from './animacoes/imperial.js';
import automato_ from './animacoes/automato.js';
import cronos_ from './animacoes/cronos.js';
import { AMBAR } from './tempo.js';
import laminar_ from './animacoes/laminar.js';
import lord_ from './animacoes/lord.js';
import lobisomem_ from './animacoes/lobisomem.js';
import anubis_ from './animacoes/anubis.js';
import behemoth_ from './animacoes/behemoth.js';
import peste_ from './animacoes/peste.js';
import arauto_ from './animacoes/arauto.js';
import espantalho_ from './animacoes/espantalho.js';
import trovao_ from './animacoes/trovao.js';
import chamas_ from './animacoes/chamas.js';
import eclipse_ from './animacoes/eclipse.js';
import { fluxo, impacto, umbra } from './animacoes/almas.js';
import sombra_ from './animacoes/sombra.js';
import sombraEspada_ from './animacoes/sombra-espada.js';
import sombraMachado_ from './animacoes/sombra-machado.js';
import vael_ from './animacoes/vael.js';
import { kaelen } from './natureza-kaelen.js';
import { KITS } from './golpes.js';
import { COR } from './efeitos.js';
import { BRASA } from './brasa.js';

/** Monta um visual: cada slot vira { op, cor }; as cores soltas (pele, junta…) ficam na raiz. `slot: null` tira a peça que viria de fábrica. */
const vis = (slots, cores) => (o = {}) => ({ acabamento: 'fosco', provoca: 'propria', vitoria: 'propria', ...Object.fromEntries(Object.entries({ ...slots, ...EXTRAS }).map(([s, op]) => [s, { op: null, cor: null, ...(o[s] ? { op: o[s][0], cor: o[s][1] || null } : op && o[s] !== null ? { op } : {}) }])), ...cores, ...Object.fromEntries(Object.entries(o).filter(([, v]) => typeof v === 'string')) });
/** Slots que todo corpo tem: enfeites (enfeites.js), pintura do corpo e efeitos. */
const EXTRAS = { topo: null, dorso: null, flanco: null, emblema: null, pintura: null, aura: null };
const QUENTE = ['#8a4660', '#ffb070', '#2a0f1c']; // luz de contorno do adversário

const original = vis({ mascara: null, peito: null, ombros: null, bracos: null, cintura: null, pernas: null, pes: null }, { pele: '#dcb98a', rosto: '#735845', junta: '#80553a', energia: COR.energia });
const septico = vis({ cinturao: 'aco', tanga: 'tasseta', placas: 'saiote', cravos: 'cristais' }, { pele: '#474f3b', rosto: '#8fa63c', junta: '#54413c', energia: '#f6e01c' });
const bruto = vis({ cinturao: 'pedra', tanga: 'dupla', placas: 'duplas', cravos: 'piramide' }, { pele: '#50555c', rosto: '#5f6266', junta: '#85533f', energia: '#ff9a45' });

const vanguarda = vis({ escudo: 'torre', frisos: 'bronze', cinturao: 'fivelas', placas: 'tassetas', joelheiras: 'facetadas' }, { pele: '#435265', rosto: '#715b48', junta: '#34312d', energia: '#6fe6ff' });

const imperial = vis({ lanca: 'imperial', capa: 'imperial', penacho: 'leque', ombreiras: 'leao', cinturao: 'leao', saiote: 'tiras', placas: 'tassetas', joelheiras: 'leoes' }, { pele: '#2d3238', rosto: '#a08350', junta: '#453029', energia: '#ff9234', pano: '#561b25' });

const automato = vis({ canos: 'escapamentos', engrenagens: 'dentadas', alcas: 'couro' }, { pele: '#7d6142', rosto: '#647c6c', junta: '#474541', energia: '#ff9d30' });

const cronos = vis({ chapeu: 'fedora', ombreiras: 'basalto', sobretudo: 'alfaiate', gravata: 'seda', charuto: 'brasa' }, { pele: '#4e4b4d', rosto: '#9a5a2d', junta: '#262529', energia: '#ff9226', pano: '#232938', carne: '#c9c1b6' });

const laminar = vis({ laminas: 'gemeas', ombreiras: 'pontas', placas: 'duplas', aletas: 'grevas' }, { pele: '#424148', rosto: '#5f2629', junta: '#2d2221', energia: '#ff4a4f' });

const lord = vis({ chifres: 'oni', flor: 'lotus', ombreiras: 'petala', cinturao: 'oni', placas: 'tassetas', saiote: 'panos', joelheiras: 'lord', katana: 'demoniaca' }, { pele: '#8d939c', rosto: '#7a2422', junta: '#3f2f2a', energia: '#ff4a1c', pano: '#5e1a1f' });

const lobisomem = vis({ mascara: 'nucleo', coleira: 'espinhos', algemas: 'jade', cinto: 'tanga', tornozeleiras: 'bronze', orelhas: null, cauda: null }, { pele: '#48446a', rosto: '#998058', junta: '#8a8aa6', energia: '#b440ff', nucleo: '#3fe0e4' });

const anubis = vis({ nemes: 'listrado', colar: 'wesekh', ombreira: 'escaravelho', bracal: 'folha', faixas: 'mumia', cinturao: 'losango', saiote: 'linho', tabardo: 'ankh', grevas: 'losango', lanca: 'tahtib' }, { pele: '#b3aea4', rosto: '#a07a48', junta: '#64564a', energia: '#2fe0d0', pano: '#3a3452', carne: '#38373e' });

/** O gato do Espantalho entra no visual dele, em chaves que começam com `g` (as peças estão em enfeites/gato.js): `{ Cabeca: [op, cor], Pelo: [pelagem, cor], Mancha: cor, Brasa: cor }`; sem dizer nada, ele vem com o sino e o peitoral de estopa. */
const gato = (o = {}) => Object.fromEntries(['Cabeca', 'Rosto', 'Pescoco', 'Peito', 'Costas', 'Cauda', 'Patas', 'Pelo', 'Mancha', 'Brasa'].map((s) => { const q = o[s] === undefined ? [{ Pescoco: 'sino', Peito: 'estopa' }[s]] : /Mancha|Brasa/.test(s) ? [null, o[s]] : o[s] || []; return ['g' + s, { op: q[0] || null, cor: q[1] || null }]; }));
const espantalho_v = vis({ cartola: 'chifres', colar: 'estopa', cruz: 'corda', ombreira: 'espigoes', bracal: 'tabuas', cinturao: 'corda', saiote: 'estopa', grevas: 'espigoes', capa: 'cinzas' }, { pele: '#40413d', rosto: '#7d3b12', junta: '#ac8e5f', energia: '#ff7a1e' }), espantalho = (o = {}) => ({ ...espantalho_v(o), ...gato(o.gato) });

const behemoth = vis({ ombreira: 'amonita', bracal: 'fossil', colar: null, cinturao: null, tanga: null }, { pele: '#423c40', rosto: '#e0b886', junta: '#963a20', energia: '#ffb428' });
const peste = vis({ cartola: 'boticario', colar: 'penas', cruz: 'marfim', ombreira: 'espigoes', bracal: 'faixas', cinturao: 'frascos', saiote: 'sobretudo' }, { pele: '#363339', rosto: '#ded0ba', junta: '#b01018', energia: '#ff2c1e' });
const arauto = vis({ cachecol: 'indigo', ombreira: 'laminas', bracal: 'bobina', faixa: 'raio', costas: 'gerador', grevas: 'bobina' }, { pele: '#312f40', rosto: '#d67a3e', junta: '#3a2884', energia: '#3d90ff' });

const trovao = vis({ crina: 'laminas', ombreira: 'caveira', cinturao: 'adaga', placas: 'tassetas', tabardo: 'chamas', capa: 'rasgada', joelheiras: 'cunha' }, { pele: '#505967', rosto: '#566070', junta: '#312f2f', energia: '#4aa0ff', pano: '#28467e', carne: '#e6b496' });

const almas = vis({ ombreira: 'traje', manto: 'traje', cinto: 'traje', cordao: 'traje', saiote: 'traje', bracal: 'traje', joelheira: 'traje', topo: null, costas: null }, { pele: '#3a363e', rosto: '#d6cbc6', junta: '#76349e', energia: '#b44cff' });
const sombra = vis({ capuz: 'manto', ombreiras: 'aro', cinturao: 'vertice', placas: 'tassetas', tabardo: 'estandarte', saiote: 'rasgado', joelheiras: 'bloco', espada: 'sombra', escudo: 'sombra', machado: 'sombra' }, { pele: '#343d4b', rosto: '#8494a8', junta: '#282c37', energia: '#a850ff', pano: '#1e2631', carne: '#c6d8ec' });

const chamas = vis({ crista: 'fogo', ombreiras: 'cranio', cinturao: 'bola', tanga: 'rasgada', placas: 'saiote', correntes: 'ferro' }, { pele: '#56504f', rosto: '#8f8a88', junta: '#704a36', energia: '#ff7a1e' });
const eclipse = vis({ eclipse: 'sol', coroa: 'chamas', halo: 'ouro', ombreira: 'dragao', argola: 'runas', bracal: 'correntes', cinto: 'solar', faixa: 'carmesim', tassetas: 'basalto', joelheira: 'losango' }, { pele: '#3a3035', rosto: '#d9a441', junta: '#8e1c22', energia: '#ff7a1e' });

const vael = vis({ cabelo: 'juba', brincos: 'cones', broche: 'estrela', colar: 'corrente', casaco: 'bordado', corrente: 'pendulo', aneis: 'runas', topo: null, ombreira: null, punhos: null, cinto: null, costas: null, joelheira: null }, { pele: '#232023', rosto: '#cfc8c4', junta: '#4a342e', energia: '#ff2a1e', carne: '#e2dfe1' });

/** Cores de energia de quem não tem uma lista própria. */
export const ENERGIAS = ['#6fe6ff', '#ff9a45', '#ffd76a', '#ff5a4f', '#a8ff7a', '#b48aff', '#ff8ad0', '#ffffff'];

export const NATUREZAS = {
  original: {
    traje: 'Carvalho', nome: 'Cerne', apelido: 'Coração de Carvalho', tipo: 'Madeira · Equilíbrio',
    passiva: ['Anéis de Carvalho', 'cada golpe que entra e cada golpe defendido engrossa a casca: até três Anéis, que fazem brotar galhos no corpo dele e tiram até 15% do dano que ele leva. Com os três, o próximo golpe pesado ou a habilidade solta a Florada: raízes estouram no rival (240 de dano a mais e passo lento) e a seiva devolve 400 de vida ao Cerne. Oito segundos sem trocar golpes e os Anéis se fecham.'],
    ativa: ['Raízes Vivas', 'espalma o chão e as raízes correm até 9 metros atrás do rival. Se o pegam, enrolam-se nas pernas dele e o prendem; então o Cerne se levanta com o punho erguido, e um punho gigante de carvalho rompe o piso e joga o rival para o alto. São 1.040 de dano. Pular ou esquivar na hora escapa.'],
    efeitos: ['raizes'], carga: ['#a6e04a', '#8a6a4c', '#e9ffc0'], vida: 9600, mitiga: 0.12, velocidade: 1, armadura: false, raio: 0.64, alcance: 0,
    aneis: { max: 6, dura: 8, casca: 0.025, florada: 240, cura: 400 }, // meio Anel por golpe; segundos sem trocar golpes até sumirem; parte do dano que cada meio Anel tira; dano e cura da Florada
    raizes: { alcance: 9, prende: 0.62, primeiro: 0.27, lanca: 10.5, erra: 1.35 }, // metros; segundos entre a palma no chão e o punho; parte do dano da pegada; impulso para cima; quanto o rival pode ter andado e ainda ser pego
    terror: { nome: 'A Mata Acorda', cena: 'floresta', lume: '#a6e04a', cam: { r: 10.2, y: 0.8, mira: 2.6 }, crava: 0.42, cresce: 0.5, abre: 1.56, solta: 3.7, energia: 34, raio: 9, dura: 4.5, lento: 0.72, fraco: 0.85 }, // a provocação, como a do Laminar Lord
    estilo: 'fogo', guarda: { com: 'raizes', reduz: 0.93, sobe: 6, aparo: 6, folga: 10 }, esquiva: { quadros: 20, dist: 3.5, livre: 16, solta: true }, agarra: 'varre',
    acoes: () => criarAcoes(original_, KITS.original),
    conjuntos: {
      Carvalho: original(),
      Bétula: original({ pele: '#e2d3b8', rosto: '#d9d3c6', junta: '#8a6a4c' }),
      Nogueira: original({ pele: '#8f6242', rosto: '#33261f', junta: '#4a2f22' }),
      Ébano: original({ pele: '#4b3b36', rosto: '#241d1c', junta: '#8a5a38', energia: '#ffcf5a' }),
      Primavera: original({ pele: '#e2cba0', rosto: '#7d6350', energia: '#ff9ac4', topo: ['copa', '#e58ab0'], peito: ['cipos'], cintura: ['folhas'], pernas: ['musgo'], aura: ['folhas', '#ffb3d0'], provoca: 'reverencia' }),
      Outono: original({ pele: '#c08a56', rosto: '#54382c', junta: '#8a4f2e', energia: '#ffb84a', topo: ['galhada'], ombros: ['orelhas'], cintura: ['folhas', '#c9702c'], pes: ['raizes'], dorso: ['asas', '#d08a35'], aura: ['folhas', '#e07a3a'] }),
      Totem: original({ mascara: ['totem'], peito: ['contas'], ombros: ['cascas'], cintura: ['ripas'], bracos: ['cordas'], pes: ['cepos'], provoca: 'peito' }),
      Andarilho: original({ pele: '#d8b98c', rosto: '#5b4a3e', topo: ['chapeu'], mascara: ['olhos'], bracos: ['cordas'], cintura: ['corda'], pernas: ['bambu'], pes: ['sandalias'], dorso: ['lenha'], provoca: 'reverencia' }),
      Tanoeiro: original({ pele: '#b5794a', rosto: '#4a3428', junta: '#5a3a28', energia: '#ffc45a', peito: ['tabuas'], bracos: ['aduelas'], cintura: ['ripas'], dorso: ['rodela'], ombros: ['toras'] }),
      Raposa: original({ pele: '#e2d3b8', rosto: '#8a5a40', junta: '#a34a35', energia: '#4fe3ff', mascara: ['raposa'], peito: ['contas'], bracos: ['cordas', '#b23a35'], cintura: ['corda'], pes: ['sandalias'], aura: ['folhas', '#ffb070'], provoca: 'chamar' }),
      Ancião: original({ pele: '#a8a08c', rosto: '#4d5a3c', junta: '#5d6b4a', energia: '#a8ff7a', topo: ['coroa'], mascara: ['barba'], ombros: ['galhos'], pernas: ['musgo'], pes: ['raizes'], dorso: ['arvore'], provoca: 'pescoco' }),
    },
    rival: { ...original({ pele: '#8c4a2f', rosto: '#33201b', junta: '#c0703c', energia: '#ffa13d', topo: ['coroa'], ombros: ['cascas'], provoca: 'chamar' }), contra: QUENTE },
    abas: { pele: 'Madeira', rosto: 'Casca', junta: 'Juntas', energia: 'Seiva', mascara: 'Máscara', peito: 'Peito', ombros: 'Ombros', bracos: 'Braços', cintura: 'Cintura', pernas: 'Pernas', pes: 'Pés' },
    paletas: {
      pele: ['#dcb98a', '#e2d3b8', '#b98452', '#8f6242', '#9c4f34', '#4b3b36', '#a8a08c', '#c98a5a'], rosto: ['#735845', '#d9d3c6', '#33261f', '#6b5a44', '#4d5a3c', '#7a3f2c', '#8a8478'], junta: ['#80553a', '#4a2f22', '#8a6a4c', '#33241f', '#a8623a', '#5d6b4a'],
      energia: ['#46e4ff', '#5cffd0', '#a8ff7a', '#ffc53d', '#ff8a3a', '#d58aff', '#ffffff'], '': ['#dcb98a', '#735845', '#80553a', '#e2d3b8', '#6f9a45', '#a33f35', '#c9a04e', '#3f6f7a'],
    },
  },
  bruto: {
    traje: 'Rocha', nome: 'Bruto', apelido: 'Punho da Montanha', tipo: 'Impacto · Rocha',
    passiva: ['Massa Inercial', 'golpes leves não o interrompem enquanto ele ataca, e ferem só 60%. Anda 15% mais devagar.'],
    ativa: ['Impacto Terrestre', 'um soco em martelo ergue um cone de espinhos de pedra, que lança e derruba. De novo: arranca uma laje e a explode para a frente. Mais uma vez: os dois punhos descem e a pedra se levanta em toda a volta.'],
    efeitos: ['impacto', 'laje', 'desaba'], abre: [0, 1], carga: [COR.argila, COR.golpe, COR.rocha], vida: 12400, mitiga: 0.18, cancela: { SS: 'agarrar' }, velocidade: 0.85, armadura: true, raio: 0.78, alcance: 0.14,
    cone: { alcance: 6.4, abertura: 0.62, empurra: 6, lanca: 9 }, desaba: { alcance: 3.6 },
    terror: { nome: 'Arranca-Montanha', cena: 'rochedo', cam: { r: 9.6, y: 0.7, mira: 2.4 }, crava: 0.4, cresce: 0.5, abre: 1.5, solta: 3.7, energia: 34, raio: 9, dura: 4.5, lento: 0.72, fraco: 0.85 }, // a provocação, como a do Laminar Lord
    estilo: 'pedra', guarda: { com: 'pedra', reduz: 0.94, sobe: 8, aparo: 6, folga: 12, cor: COR.argila }, esquiva: { quadros: 22, dist: 2.7, livre: 6, encara: true, efeito: 'arrasta' }, agarra: 'giro',
    acoes: () => criarAcoes(bruto_, KITS.bruto),
    conjuntos: {
      Rocha: bruto(),
      Basalto: bruto({ pele: '#45464f', junta: '#c2542c' }),
      Arenito: bruto({ pele: '#93826c', junta: '#a04a2c' }),
      Mármore: bruto({ pele: '#b9b6b0', junta: '#8a5a46' }),
      'Rei da Montanha': bruto({ pele: '#565b66', junta: '#5a4a6a', energia: '#8ad0ff', topo: ['coroa'], dorso: ['geodo'], flanco: ['cristais'], cinturao: ['campeao'], placas: ['cristais'], cravos: ['cristais'] }),
      Vulcão: bruto({ pele: '#3f3d42', rosto: '#4a4648', junta: '#c2542c', energia: '#ff8a3a', topo: ['cratera'], dorso: ['vulcao'], cinturao: ['magma'], tanga: ['lajes'], placas: ['degraus'], cravos: ['magma'], pintura: ['veios'], aura: ['brasas'] }),
      Jardim: bruto({ pele: '#7b8074', junta: '#5d4a38', energia: '#a8ff7a', topo: ['broto'], dorso: ['jardim'], flanco: ['pilhas'], tanga: ['hera'], aura: ['folhas', '#8fc25a'], provoca: 'pescoco' }),
      Ancestral: bruto({ pele: '#8a7f6e', rosto: '#a3967f', junta: '#6b4a34', energia: '#7ff0e0', topo: ['dolmen'], dorso: ['obeliscos'], flanco: ['espigoes'], tanga: ['lajes'], placas: ['degraus'], provoca: 'reverencia' }),
      Acorrentado: bruto({ pele: '#5d5552', rosto: '#7a6d66', junta: '#7d3b34', energia: '#ff6a4a', topo: ['carneiro'], dorso: ['fossil'], flanco: ['grilhoes'], cinturao: ['corrente'], tanga: ['cortina'], cravos: ['ferro'], provoca: 'peito' }),
    },
    rival: { ...bruto({ pele: '#5b4742', junta: '#cf6a30', topo: ['carneiro'], flanco: ['espigoes'], provoca: 'peito' }), contra: QUENTE },
    abas: { pele: 'Pedra', junta: 'Argila', energia: 'Brilho', cinturao: 'Cinturão', tanga: 'Tanga', placas: 'Quadril', cravos: 'Punhos' },
    paletas: {
      pele: ['#5c5a5b', '#45464f', '#93826c', '#b9b6b0', '#5f6b72', '#7a5c50', '#5d6656', '#2f3038'], junta: ['#9a5f46', '#c2542c', '#a04a2c', '#8a5a46', '#c98a3f', '#7d3b34', '#5f7f98'],
      tanga: ['#5a504a', '#3d3a40', '#7a3f2e', '#8c6a3f', '#4a5a4c', '#2f4a5f'], '': ['#5c5a5b', '#45464f', '#8f8780', '#b98a4a', '#8a5a46', '#2f3038', '#b9b6b0'],
    },
  },
  behemoth: { // o mesmo colosso do Bruto, só que de uma era em que a pedra ainda era bicho: basalto, osso fossilizado e o chifre à frente
    skinDe: 'bruto', traje: 'Fóssil', nome: 'Behemoth', apelido: 'Ancestral', tipo: 'Impacto · Pressão',
    passiva: ['Instinto Primordial', 'correr, investir e esquivar em quatro apoios juntam Ímpeto, até 6 cargas. Cada carga soma 4,5% de dano, e os golpes pesados estilhaçam o chão. Parado, o Ímpeto se perde aos poucos.'],
    ativa: ['Investida Jurássica', 'desaba nos quatro membros e dispara em linha reta com o chifre abaixado. Rompe a guarda, arremessa quem encontrar, e nada o interrompe no caminho. Cada carga de Ímpeto aumenta o dano. Espera de 14 s.'],
    efeitos: ['jurassica'], carga: ['#ffb428', '#ffe08a', '#6b3a24'], brilho: ['#ffb428', '#ffe08a', '#fff3cf'], vida: 12200, mitiga: 0.17, esperaH: 14, escala: [1, 0.85, 0.71, 0.59, 0.47, 0.34], cancela: { SS: 'agarrar' }, velocidade: 0.9, armadura: true, raio: 0.78, alcance: 0.14,
    quatro: { veloc: 1.38, longe: 3.4, embala: 0.42 }, // corrida em quatro apoios: velocidade, distância mínima até o rival e segundos correndo reto até ele cair nas mãos
    impeto: { max: 6, dano: 0.045, metros: 2.3, dura: 2.6, perde: 1.1, apara: 2, esquiva: 1 }, // cargas; dano a mais por carga; metros de corrida por carga; segundos parado até começar a perder; segundos entre uma perda e outra; quanto o bloqueio perfeito e a esquiva rendem
    jurassica: { veloc: 13.5, dura: 0.92, contato: 1.5, largura: 1.15, cheio: 1.5, empurra: 17 }, // m/s; segundos no máximo; onde o chifre pega; largura do caminho; dano com o Ímpeto cheio (vezes); empurrão
    terror: { nome: 'A Era Acorda', cena: 'era', lume: '#ffb42a', brilho: '#ffe08a', cam: { r: 11.4, y: 0.7, mira: 3 }, crava: 0.42, cresce: 0.4, abre: 1.5, solta: 3, energia: 34, raio: 9, dura: 4.5, lento: 0.72, fraco: 0.85 }, // a provocação, como a do Laminar Lord
    estilo: 'fossil', guarda: { com: 'carapaca', reduz: 0.78, sobe: 7, aparo: 6, folga: 12, cor: '#ffc45a' }, esquiva: { quadros: 23, dist: 3.4, livre: 10, encara: true, efeito: 'galope' }, agarra: 'extincao', braco: 0.8,
    acoes: () => criarAcoes(behemoth_, KITS.behemoth),
    conjuntos: {
      Fóssil: behemoth(),
      Âmbar: behemoth({ ombreira: ['cristais', null], dorso: ['geodo', null], pele: '#4a3a2a', rosto: '#f0c878', junta: '#a8541c', energia: '#ffd23a' }),
      Glacial: behemoth({ dorso: ['geodo', '#9fe4ff'], bracal: ['grilhao', '#6a7a8a'], pele: '#3c4a5a', rosto: '#d8e6ee', junta: '#4a6a8a', energia: '#7ad8ff', acabamento: 'perolado' }),
      Turfa: behemoth({ dorso: ['jardim', null], ombreira: ['menir', null], pele: '#2f3a2e', rosto: '#c0b088', junta: '#5a6a2a', energia: '#c8ff4a' }),
      Obsidiana: behemoth({ ombreira: ['cristais', '#c86aff'], colar: ['presas', '#b8b0c4'], pele: '#1f1c24', rosto: '#8a8494', junta: '#5a2a6a', energia: '#c86aff', acabamento: 'polido' }),
      'Cinza Vulcânica': behemoth({ bracal: ['grilhao', null], topo: ['argola', '#8a5a3a'], tanga: ['pele', '#4a3028'], pele: '#55504e', rosto: '#e6d8c4', junta: '#a02a1a', energia: '#ff5a1e', pintura: ['desgaste', '#2a2424'], aura: ['brasas'] }),
      Calcário: behemoth({ colar: ['presas', null], cinturao: ['cacada', null], tanga: ['pele', null], topo: ['penas', null], pele: '#a89c88', rosto: '#f0e6d0', junta: '#8a5a3a', energia: '#ffb428' }),
    },
    rival: { ...behemoth({ pele: '#3a2c2c', rosto: '#c89a7a', junta: '#7a1c1c', energia: '#ff4a2a' }), contra: QUENTE },
    abas: { pele: 'Basalto', rosto: 'Osso', junta: 'Músculo', energia: 'Âmbar', ombreira: 'Ombros', bracal: 'Braços', colar: 'Colar', cinturao: 'Cinto', tanga: 'Tanga' },
    paletas: {
      pele: ['#423c40', '#1f1c24', '#4a3a2a', '#3c4a5a', '#2f3a2e', '#55504e', '#a89c88', '#3a2c2c'], rosto: ['#e0b886', '#f0e6d0', '#f0c878', '#d8e6ee', '#c0b088', '#8a8494', '#c89a7a', '#7a5a42'], junta: ['#963a20', '#a8541c', '#7a1c1c', '#4a6a8a', '#5a6a2a', '#5a2a6a', '#8a5a3a', '#3a2c2c'],
      energia: ['#ffb428', '#ffd23a', '#ff5a1e', '#7ad8ff', '#c8ff4a', '#c86aff', '#ff4a6a', '#ffffff'], '': ['#e0b886', '#423c40', '#963a20', '#f0e6d0', '#7a5a42', '#3c4a5a', '#5a6a2a', '#1f1c24'],
    },
  },
  septico: {
    traje: 'Pântano', nome: 'Séptico', apelido: 'Garra do Pântano', tipo: 'Bio · Ácido',
    passiva: ['Toque Corrosivo', 'golpes marcam o alvo com ácido por 3 segundos: ele perde 1,8% da vida por segundo, e a defesa cai 10%. Na terceira marca, o ácido estoura.'],
    ativa: ['Disparo de Lodo', 'a garra varre a frente e deixa uma poça que fere e atrasa. De novo: três agulhas dorsais. Se acertarem, mais uma vez: uma coluna de veneno sob o alvo.'],
    efeitos: ['lodo', 'agulhas', 'coluna'], abre: [0], carga: [COR.acido, COR.bile, COR.lodo], vida: 8900, mitiga: 0.1, cancela: { SS: 'habilidade' }, velocidade: 1, armadura: false, raio: 0.7, alcance: 0.04,
    garra: 0.4, // alcance a mais dos golpes do braço direito
    acido: { max: 3, dura: 3, ritmo: 0.5, dano: 0.018, defesa: 0.1, ruptura: 90 }, // cada golpe soma uma marca (até `max`) e renova a duração; com marca, o alvo perde `dano` da vida máxima por segundo, de `ritmo` em `ritmo`; a última estoura
    varredura: { alcance: 3, abertura: 1.25 },
    poca: { dist: 2.2, raio: 1.6, dura: 4, dano: 30, ritmo: 0.5, lento: 0.75 },
    terror: { nome: 'Garra do Pântano', cena: 'pantano', lume: '#c4d650', cam: { r: 9.6, y: 0.8, mira: 2.4 }, crava: 0.42, cresce: 0.4, abre: 1.5, solta: 3.72, energia: 34, raio: 9, dura: 4.5, lento: 0.72, fraco: 0.85 }, // a provocação, como a do Laminar Lord
    estilo: 'acido', guarda: { com: 'membrana', reduz: 0.93, sobe: 7, aparo: 5, folga: 10, reflete: 0.05, cor: COR.bile }, esquiva: { quadros: 19, dist: 3.5, livre: 16, efeito: 'desliza' }, agarra: 'injeta',
    acoes: () => criarAcoes(septico_, KITS.septico),
    conjuntos: {
      Tóxico: septico(),
      Pântano: septico({ pele: '#2f3f39', rosto: '#617f33', junta: '#4a3a48', energia: '#b8ff4a' }),
      Enxofre: septico({ pele: '#5b5138', rosto: '#ab8f1f', junta: '#6a3f34', energia: '#ffcf3a' }),
      Peste: septico({ pele: '#45414e', rosto: '#8f8a3c', junta: '#6b2f4a', energia: '#ffe45c' }),
      Escaravelho: septico({ pele: '#23343f', rosto: '#3f7f8a', junta: '#3a3048', energia: '#7ff0ff', topo: ['besouro'], dorso: ['elitros'], flanco: ['carapaca'], placas: ['escamas'], acabamento: 'perolado' }),
      Fungo: septico({ pele: '#4d5230', rosto: '#8a7a34', junta: '#6a4a5a', energia: '#c8ff5a', topo: ['fungo'], dorso: ['cogumelos'], cravos: ['fungos'], cinturao: ['tendoes'], tanga: ['tentaculos'], placas: null, aura: ['vapor', '#b8d060'], provoca: 'gargalhada' }),
      Vespa: septico({ pele: '#2f2c2a', rosto: '#d0a020', junta: '#4a3428', energia: '#ffd23a', topo: ['antenas'], dorso: ['asas'], flanco: ['esporoes'], cinturao: ['centopeia'], placas: ['patas'], pintura: ['tigre', '#1f1c1a'] }),
      Escorpião: septico({ pele: '#5e4630', rosto: '#b0763a', junta: '#5a2f2a', energia: '#ffb03a', dorso: ['cauda'], flanco: ['carapaca'], cinturao: ['mandibula'], tanga: ['membrana', '#a5713e'], cravos: ['ossos'], provoca: 'chamar' }),
      Viúva: septico({ pele: '#33303c', rosto: '#5a4a6a', junta: '#7a2f45', energia: '#ff5a7a', topo: ['olhos'], dorso: ['patas'], flanco: ['bolsas', '#a34a66'], cinturao: ['mandibula'], tanga: ['membrana', '#6a4a6a'], cravos: ['pustulas'], provoca: 'pescoco' }),
    },
    rival: { ...septico({ pele: '#5a4636', rosto: '#a8782a', junta: '#6e2f35', energia: '#ffb03a', dorso: ['cauda'], flanco: ['esporoes'], provoca: 'gargalhada' }), contra: QUENTE },
    abas: { pele: 'Couro', rosto: 'Ácido', junta: 'Carne', energia: 'Olhos', cinturao: 'Cinto', tanga: 'Tanga', placas: 'Quadril', cravos: 'Braços' },
    paletas: {
      pele: ['#3c473b', '#2f3f39', '#5b5138', '#45414e', '#3f4a52', '#5a4636', '#2c312b', '#6d7360'], rosto: ['#787e38', '#617f33', '#ab8f1f', '#8f8a3c', '#4f9a6a', '#a8782a', '#b0b48a'], junta: ['#56433f', '#4a3a48', '#6a3f34', '#6b2f4a', '#6e2f35', '#3d3a40'],
      energia: ['#f6e01c', '#b8ff4a', '#ffcf3a', '#7ff0ff', '#ff8a3a', '#ffffff'], cravos: ['#787e38', '#617f33', '#ab8f1f', '#4f9a6a', '#a8782a', '#7d6aa0'], '': ['#2b2c2e', '#4a4f57', '#5c4630', '#6b5a3a', '#3b3044', '#8b8f96'],
    },
  },
  peste: { // a toxina do Séptico nas mãos de quem a estudou: o médico que trata todo mundo como doente
    skinDe: 'septico', traje: 'Médico', nome: 'Doutor', apelido: 'Da Peste', tipo: 'Controle · Alquimia',
    passiva: ['Triagem Carmim', 'a garra, o agarrão e os frascos aplicam Infecção, até 4 cargas por 9 s. Cada carga baixa a defesa do rival e queima a vida dele aos poucos. Na Destilação Rubra, cada carga vira uma seringa a mais, e com as 4 o final é muito mais forte.'],
    ativa: ['Destilação Rubra', 'esmaga um frasco na garra e solta um bando de corvos da praga. Quem eles pegam é erguido e deitado no ar, como numa mesa de operação: seringas gigantes descem uma a uma, puxam a vida dele e estouram juntas quando o Doutor fecha o punho. São 2 seringas, mais 1 por carga de Infecção, e cada uma devolve um pouco de vida a ele. Dá para esquivar do bando ou defendê-lo. Espera de 14 s.'],
    efeitos: ['destila'], carga: ['#ff2438', '#ff8a7a', '#5a0c14'], brilho: ['#ff2438', '#ff6a5a', '#ffe0d2'], vida: 10600, mitiga: 0.13, esperaH: 14, escala: [1, 0.85, 0.72, 0.6, 0.49, 0.32], cancela: { SS: 'habilidade' }, velocidade: 1.01, armadura: false, raio: 0.64, alcance: 0.1,
    garra: 0.22, // alcance a mais da garra
    infecta: { max: 4, dura: 9, ritmo: 0.5, dano: 0.0024, defesa: 0.035 }, // cargas; segundos; de quanto em quanto queima; quanto da vida cada carga tira por segundo; quanto cada carga baixa a defesa
    destila: { alcance: 8.5, parte: 0.15, final: 0.4, seringas: 2, porCarga: 95, detona: 520, cura: 45, voo: 5, porMetro: 1.9, ergue: 1.1, monta: 24, ritmo: 7, fecha: 15 }, // até onde o bando vai (m); quanto do dano é dos corvos e quanto é do estouro (o resto se divide entre as seringas); seringas sem Infecção; dano a mais por carga e com as 4; vida que cada seringa devolve; quadros do voo, fixos e por metro; altura em que o rival fica; quadros até a primeira seringa, entre uma e outra, e da última ao estouro
    terror: { nome: 'A Consulta', cena: 'laboratorio', lume: '#ff3a3a', brilho: '#ffd2c2', cam: { r: 10.4, y: 0.7, mira: 2.8 }, crava: 0.6, cresce: 0.5, abre: 1.3, solta: 3.4, energia: 34, raio: 9, dura: 4.5, lento: 0.72, fraco: 0.85 }, // a provocação, como a do Laminar Lord
    estilo: 'peste', guarda: { com: 'quarentena', reduz: 0.73, sobe: 6, aparo: 6, folga: 12, cor: '#ff5a5a', recua: 5 }, esquiva: { quadros: 22, dist: 3.5, livre: 12, encara: true, efeito: 'bico' }, agarra: 'inocula', braco: 0.9,
    acoes: () => criarAcoes(peste_, KITS.peste),
    conjuntos: {
      Médico: peste(),
      Boticário: peste({ dorso: ['alambique', null], cartola: ['larga', '#4a3a2c'], cinturao: ['grimorio', '#5a4028'], pele: '#4a3a2c', rosto: '#e6d2a0', junta: '#3f6a4a', energia: '#7dff6a' }),
      Marselha: peste({ cartola: ['tricornio', '#2c3444'], cruz: ['relogio', null], pele: '#2c3444', rosto: '#e8e2d4', junta: '#2f5a8a', energia: '#5ac8ff' }),
      'Peste Branca': peste({ cartola: ['larga', '#a89f92'], cruz: ['relicario', null], ombreira: ['couro', '#8a7f74'], pele: '#c4beb4', rosto: '#8a7f74', junta: '#8f1620', energia: '#ff3a3a' }),
      Belladona: peste({ cartola: ['coco', '#3a2a44'], cruz: ['relicario', null], cinturao: ['grimorio', '#4a2f52'], pele: '#33283c', rosto: '#d8c4d8', junta: '#7a2a8a', energia: '#d06aff', acabamento: 'perolado' }),
      Luto: peste({ cartola: ['ossos', null], ombreira: ['corvo', null], dorso: ['caixao', '#2a2226'], pele: '#1a191d', rosto: '#6d666c', junta: '#3a3036', energia: '#ff2c1e' }),
      Cobre: peste({ cartola: ['coco', '#4a3a30'], cruz: ['relogio', '#c8794a'], dorso: ['alambique', '#c8794a'], pele: '#3a302c', rosto: '#c8794a', junta: '#6a2a1c', energia: '#ffae3a', pintura: ['desgaste', '#2f5a4a'] }),
    },
    rival: { ...peste({ pele: '#2f2226', rosto: '#c8a890', junta: '#7a5a1c', energia: '#ffb02e' }), contra: QUENTE },
    abas: { pele: 'Couro', rosto: 'Marfim', junta: 'Carmim', energia: 'Lentes', cartola: 'Cartola', colar: 'Gola', cruz: 'Peito', ombreira: 'Ombro', bracal: 'Braços', cinturao: 'Cinto', saiote: 'Sobretudo' },
    paletas: {
      pele: ['#363339', '#1a191d', '#4a3a2c', '#2c3444', '#33283c', '#c4beb4', '#3a302c', '#2f3a34'], rosto: ['#ded0ba', '#e8e2d4', '#e6d2a0', '#c8794a', '#8a7f74', '#6d666c', '#d8c4d8', '#c8a890'], junta: ['#b01018', '#8f1620', '#2f5a8a', '#3f6a4a', '#7a2a8a', '#7a5a1c', '#3a3036', '#6a2a1c'],
      energia: ['#ff2c1e', '#ffae3a', '#7dff6a', '#5ac8ff', '#d06aff', '#ff5aa0', '#fff0b0', '#ffffff'], '': ['#363339', '#ded0ba', '#b01018', '#1a191d', '#c8794a', '#2f5a8a', '#3f6a4a', '#7a2a8a'],
    },
  },
  vanguarda: {
    traje: 'Escudo',
    nome: 'Vanguarda', apelido: 'Muralha de Aço', tipo: 'Defesa · Metal',
    passiva: ['Baluarte', 'o escudo barra 95% do dano, e cada golpe absorvido vira energia. A cada 3 bloqueios ele carrega, e o próximo golpe de escudo rompe a guarda.'],
    ativa: ['Investida de Escudo', 'corre em linha reta com o escudo à frente, atropela e atordoa o primeiro inimigo que atingir. Na batida, de novo: um pulso hexagonal que atordoa outra vez. Para fechar: uma muralha de luz que varre a frente e joga o rival contra a borda.'],
    efeitos: ['investida', 'pulso', 'veredito'], abre: [1], carga: [COR.energia, COR.gelo], vida: 11800, mitiga: 0.22, cancela: { SS: 'defesa' }, velocidade: 1, armadura: false, raio: 0.74, alcance: 0.06,
    veredito: { alcance: 4.2 }, baluarte: { energia: 0.03 }, // cada ponto de dano do golpe bloqueado vira `energia`
    investida: { veloc: 21, dura: 0.3, contato: 1.55, largura: 0.35, empurra: 9, atropela: 0.1, atordoa: 1.5 },
    pulso: { alcance: 3.4, atordoa: 30 }, // `atordoa`: quadros livres depois que ele mesmo se recupera
    terror: { nome: 'Falange de Aço', cena: 'falange', cam: { r: 9.8, y: 1.1, mira: 2.05 }, crava: 0.32, cresce: 0.3, abre: 1.5, solta: 3.72, energia: 34, raio: 9, dura: 4.5, lento: 0.72, fraco: 0.85 }, // a provocação, como a do Laminar Lord
    estilo: 'aco', guarda: { com: 'escudo', reduz: 0.95, sobe: 5, aparo: 8, folga: 12, cor: COR.aco }, esquiva: { quadros: 20, dist: 2.6, livre: 12, encara: true }, agarra: 'prensa',
    fixos: ['escudo'], // faz parte do braço: dá para mudar a cor, não para tirar
    acoes: () => criarAcoes(vanguarda_, KITS.vanguarda),
    conjuntos: {
      Sentinela: vanguarda(),
      Legião: vanguarda({ pele: '#363e4c', rosto: '#a37f45', junta: '#33312f' }),
      Ferrugem: vanguarda({ pele: '#6b7077', rosto: '#8a583e', junta: '#3a3735' }),
      Pátina: vanguarda({ pele: '#35565b', rosto: '#8f8455', junta: '#3f403c' }),
      Centurião: vanguarda({ pele: '#6d4a42', rosto: '#b98d4a', junta: '#2f2a2a', energia: '#ffcf5a', topo: ['penacho'], dorso: ['estandarte'], emblema: ['sol'], escudo: ['torre', '#7a3530'], placas: ['tiras'], cinturao: null, joelheiras: ['broqueis'], provoca: 'peito' }),
      Valquíria: vanguarda({ pele: '#8595a6', rosto: '#c9b27a', junta: '#3a4250', energia: '#9fe8ff', topo: ['alado'], dorso: ['lancas'], flanco: ['asas'], emblema: ['runa'], escudo: ['redondo'], placas: ['faldas'], acabamento: 'polido', aura: ['runas'] }),
      Leão: vanguarda({ pele: '#59483c', rosto: '#d0a04a', junta: '#332a26', energia: '#ffd76a', topo: ['crina', '#b5763a'], dorso: ['espadao'], frisos: ['leao'], emblema: ['leao'], cinturao: ['campeao'], joelheiras: ['broqueis'], provoca: 'gargalhada' }),
      Fortaleza: vanguarda({ pele: '#6b7077', rosto: '#8c8f96', junta: '#2b2f36', energia: '#ff9a45', topo: ['ameias'], dorso: ['gerador'], frisos: ['laminas'], flanco: ['gola'], cinturao: ['bolsas'], placas: ['faldas'], joelheiras: ['espigao'] }),
      Nórdico: vanguarda({ pele: '#4a5a66', rosto: '#8a7a5c', junta: '#3a332c', energia: '#8ad8ff', topo: ['chifres'], dorso: ['martelo'], flanco: ['cravos'], escudo: ['pipa', '#5b3a38'], emblema: ['garras'], cinturao: ['bolsas'], joelheiras: ['espigao'], provoca: 'chamar' }),
    },
    rival: { ...vanguarda({ pele: '#713d36', rosto: '#a87a42', junta: '#3d322e', energia: '#ffa13d', topo: ['chifres'], flanco: ['cravos'], emblema: ['garras'], provoca: 'peito' }), contra: QUENTE },
    abas: { pele: 'Aço', rosto: 'Bronze', junta: 'Ferro', energia: 'Energia', escudo: 'Escudo', frisos: 'Ombreiras', joelheiras: 'Joelhos', cinturao: 'Cinturão', placas: 'Saiote' },
    paletas: {
      pele: ['#3a557b', '#363e4c', '#6b7077', '#35565b', '#8595a6', '#4b4f6b', '#6d4a42', '#2c3036'], junta: ['#46433f', '#33312f', '#3a3735', '#5a5148', '#2b2f36', '#5c4438'],
      ...Object.fromEntries(['rosto', 'frisos', 'joelheiras', 'cinturao'].map((s) => [s, ['#756a5e', '#a37f45', '#8a583e', '#8f8455', '#7b7f86', '#5e4a3a', '#a9a294']])), '': ['#3a557b', '#363e4c', '#6b7077', '#35565b', '#8595a6', '#6d4a42', '#d3d5d2'],
    },
  },
  imperial: { // o mesmo Vanguarda com outra armadura: troca o escudo por uma lança
    skinDe: 'vanguarda', traje: 'Lança', nome: 'Vanguarda Imperial', apelido: 'Deus da Guerra', tipo: 'Alcance · Lança',
    passiva: ['Imposição Imperial', 'acertar com a ponta da lança, a 2,6 m ou mais, crava uma Fenda Rúnica e devolve 15 de energia. Com três fendas, a próxima estocada explode as runas: 4% da vida do alvo e um empurrão.'],
    ativa: ['Lança Caçadora de Demônios', 'três empalamentos em avanço, um salto e a lança cravada no chão, com uma onda carmesim e dourada em volta. Golpes leves não o interrompem. Custa 60 de energia.'],
    efeitos: ['cacada'], carga: [COR.golpe, COR.forte, COR.carmesim], brilho: [COR.golpe, COR.forte, COR.claro], vida: 12200, mitiga: 0.1, custoH: 60, escala: [1, 0.85, 0.72, 0.6, 0.5, 0.35], velocidade: 0.92, armadura: false, raio: 0.74, alcance: 0.06,
    haste: 1.3, // alcance a mais dos golpes com a lâmina
    fenda: { perto: 2.6, longe: 3.7, max: 3, dura: 9, energia: 15, dano: 0.04 }, // distância que conta como ponta; marcas; segundos até sumirem; energia por acerto; parte da vida do alvo na explosão
    cacada: { alcance: 3.4, passo: 1.1, salto: 2.3, raio: 3.3 },
    terror: { nome: 'Mil Lanças do Império', cena: 'lancas', cam: { r: 10.8, y: 0.6, mira: 3.1 }, crava: 0.4, cresce: 0.5, abre: 1.52, solta: 3.78, energia: 34, raio: 9, dura: 4.5, lento: 0.72, fraco: 0.85 }, // a provocação, como a do Laminar Lord
    estilo: 'aco', guarda: { com: 'haste', reduz: 0.93, sobe: 6, aparo: 6, folga: 12, cor: COR.forte, contra: true }, esquiva: { quadros: 21, dist: 2.7, livre: 10, encara: true }, agarra: 'empala', braco: 0.75, // `contra`: aparar já devolve uma estocada; `braco`: alcance a mais do agarrão
    fixos: ['lanca'], // está sempre na mão
    acoes: () => criarAcoes(imperial_, KITS.imperial),
    conjuntos: {
      Imperador: imperial(),
      Pretoriano: imperial({ pele: '#23262d', rosto: '#8f9299', junta: '#2f2b2c', energia: '#6fe6ff', pano: '#5a2a7a' }),
      Marfim: imperial({ pele: '#b9b2a4', rosto: '#b08a3e', junta: '#5a4334', energia: '#ffc24a', pano: '#a32a2e' }),
      Bronze: imperial({ pele: '#4b3a30', rosto: '#a8703c', junta: '#3a2a22', energia: '#ff8a3a', pano: '#2f4a3a' }),
      Netuno: imperial({ pele: '#2f4654', rosto: '#7fa39a', junta: '#33302e', energia: '#5cf0d8', pano: '#1f3f7a' }),
      Triunfo: imperial({ pele: '#7a2a2c', rosto: '#c9a04c', junta: '#3a2422', energia: '#ffd76a', pano: '#e0d8c8', acabamento: 'polido', provoca: 'peito' }),
      Sombra: imperial({ pele: '#1f1e26', rosto: '#4a4454', junta: '#221f26', energia: '#ff4a5f', pano: '#2a1220', acabamento: 'fosco', aura: ['brasas'] }),
    },
    rival: { ...imperial({ pele: '#4a2c2c', rosto: '#a87a42', junta: '#33262a', energia: '#ff7a3a', pano: '#23202e', provoca: 'peito' }), contra: QUENTE },
    abas: { pele: 'Aço', rosto: 'Ouro', junta: 'Couro', energia: 'Runas', pano: 'Pano', capa: 'Capa', penacho: 'Penacho', lanca: 'Lança', ombreiras: 'Ombreiras', cinturao: 'Cinturão', saiote: 'Saiote', placas: 'Tassetas', joelheiras: 'Joelhos' },
    paletas: {
      pele: ['#2d3238', '#23262d', '#b9b2a4', '#4b3a30', '#2f4654', '#7a2a2c', '#6b7077', '#1f1e26'], rosto: ['#a08350', '#8f9299', '#c9a04c', '#a8703c', '#7fa39a', '#4a4454', '#d9d4c8'], junta: ['#453029', '#2f2b2c', '#5a4334', '#3a2422', '#33302e', '#5c4438'],
      pano: ['#561b25', '#a32a2e', '#5a2a7a', '#1f3f7a', '#2f4a3a', '#23202e', '#b5763a', '#e0d8c8'], ...Object.fromEntries(['capa', 'penacho'].map((s) => [s, ['#561b25', '#a32a2e', '#5a2a7a', '#1f3f7a', '#2f4a3a', '#23202e', '#b5763a', '#e0d8c8']])),
      '': ['#a08350', '#8f9299', '#c9a04c', '#a8703c', '#7fa39a', '#4a4454', '#2d3238'],
    },
  },
  automato: {
    traje: 'Vapor', nome: 'Autômato', apelido: 'Coração de Caldeira', tipo: 'Vapor · Agilidade e Alcance',
    passiva: ['Pressão Constante', 'cada esquiva bem-sucedida ou golpe de vapor sobe um nível no manômetro: ataques 10% mais rápidos por 4 segundos, até 3 níveis.'],
    ativa: ['Jato Propulsor', 'uma explosão de vapor nas costas o lança pelo ar, e o pisão na queda joga os inimigos para o alto. No ar, de novo: queda vertical, bem mais forte. Se acertar, mais uma vez: vapor escaldante em volta.'],
    efeitos: ['jato', 'mergulho', 'alivio'], carga: [COR.ambar, COR.brasa, COR.vapor], vida: 9500, mitiga: 0.12, cancela: { SSS: 'chute' }, velocidade: 1.08, armadura: false, raio: 0.7, alcance: 0.2, // garras compridas: todo golpe chega um pouco mais longe
    vapor: { ritmo: 0.1, dura: 4, max: 3 }, // cada esquiva que escapa de um golpe, e cada golpe de vapor que acerta, soma `ritmo` à velocidade dos socos e chutes (até `max`) e renova a duração
    jato: { alcance: 6.5, minimo: 1.6, dura: 0.42, altura: 2.6, raio: 2.2, dano: 615, lanca: 9.4 }, // `dano`: queda simples; `lanca`: impulso para cima de quem é atingido
    alivio: { raio: 3.1 },
    terror: { nome: 'Expresso das Caldeiras', cena: 'expresso', cam: { r: 10.4, y: 0.8, mira: 2.5 }, crava: 0.38, cresce: 0.5, abre: 1.5, solta: 3.7, energia: 34, raio: 9, dura: 4.5, lento: 0.72, fraco: 0.85 }, // a provocação, como a do Laminar Lord
    estilo: 'vapor', guarda: { com: 'latao', reduz: 0.93, sobe: 7, aparo: 5, folga: 10, cor: COR.ambar }, esquiva: { quadros: 19, dist: 3.7, livre: 15, encara: true, efeito: 'vapor' }, agarra: 'descarga',
    acoes: () => criarAcoes(automato_, KITS.automato),
    conjuntos: {
      Latão: automato(),
      Cobre: automato({ pele: '#7d4a33', rosto: '#5f8a80', junta: '#3f3b3a' }),
      Chumbo: automato({ pele: '#5c6068', rosto: '#8a5a3c', junta: '#2e2f33' }),
      Azinhavre: automato({ pele: '#5c7a68', rosto: '#8a6b3f', junta: '#3b403d' }),
      Cavalheiro: automato({ pele: '#8a6b3f', rosto: '#3f4a5c', junta: '#2e2f33', energia: '#ffe2a0', topo: ['cartola'], dorso: ['corda'], flanco: ['lampioes'], alcas: ['gravata'], engrenagens: ['relogios'], acabamento: 'polido', provoca: 'reverencia' }),
      Aviador: automato({ pele: '#6b7a5c', rosto: '#a0703a', junta: '#3a3634', topo: ['farol'], dorso: ['asas'], canos: ['turbinas'], alcas: ['bandoleira'], pintura: ['faixas', '#e6dcc0'], provoca: 'chamar' }),
      Locomotiva: automato({ pele: '#4a4d52', rosto: '#8f3a2e', junta: '#2a2a2c', energia: '#ffb03a', topo: ['chamine'], dorso: ['caldeira'], flanco: ['valvulas'], canos: null, engrenagens: ['volantes'], provoca: 'peito' }),
      Maestro: automato({ pele: '#7a5236', rosto: '#a8843f', junta: '#3a302a', energia: '#ffd27a', topo: ['coroa'], canos: ['orgao'], flanco: ['gramofone'], alcas: ['corrente'], engrenagens: ['volantes'], acabamento: 'polido', provoca: 'reverencia' }),
      Relojoeiro: automato({ pele: '#93763f', rosto: '#5a3f33', junta: '#33302e', energia: '#fff0b0', topo: ['helice'], dorso: ['relogio'], canos: null, alcas: ['corrente'], engrenagens: ['relogios'] }),
      Tesla: automato({ pele: '#59606c', rosto: '#a8663a', junta: '#2b2e35', energia: '#9fd8ff', topo: ['tesla'], dorso: ['helices'], canos: ['cornetas'], flanco: ['chamines'], alcas: ['bandoleira'], engrenagens: ['serras'], provoca: 'gargalhada' }),
    },
    rival: { ...automato({ pele: '#7a3f2c', rosto: '#8d7638', junta: '#3a2e2c', topo: ['cartola'], flanco: ['chamines'], engrenagens: ['serras'], provoca: 'chamar' }), contra: QUENTE },
    abas: { pele: 'Metal', rosto: 'Pátina', junta: 'Juntas', energia: 'Luz', engrenagens: 'Engrenagens', canos: 'Escapamentos', alcas: 'Peito' },
    paletas: {
      pele: ['#7d6142', '#7d4a33', '#a08444', '#5c6068', '#5c7a68', '#6d5a48', '#8d8a80', '#3a3634'], rosto: ['#647c6c', '#5f8a80', '#7fa08a', '#8a6b3f', '#8a5a3c', '#54706e', '#6f6a4a'], junta: ['#474541', '#2e2f33', '#3f3b3a', '#5a4a3a', '#4b4f56', '#6a6258'],
      energia: ['#ff9d30', '#ffd27a', '#ff6a2a', '#46e4ff', '#9dff8a', '#fff1b8'], alcas: ['#6a3a2c', '#3d2a22', '#8a5a3a', '#4a4238', '#5b2f36', '#2f3a34'], '': ['#7d6142', '#7d4a33', '#a08444', '#5c6068', '#5c7a68', '#8d8a80', '#3a3634'],
    },
  },
  cronos: { // o traje do Autômato: corpo de Cerne, ombros e braços de Bruto, tudo dentro de um terno
    skinDe: 'automato', traje: 'Terno', nome: 'Don Cronos', apelido: 'O Agente do Tempo', tipo: 'Tempo · Pesado, controla o ritmo',
    passiva: ['Presença Intimidadora', 'quem chega a menos de 4 metros, ou leva um golpe pesado ou um aparo dele, fica Intimidado por 4 segundos: causa 12% menos dano e recupera energia 20% mais devagar.'],
    ativa: ['Volta Temporal', 'estala os dedos e o tempo para num raio de 9 metros: o rival fica congelado, sem poder fazer nada, enquanto ele chega andando, bate três vezes de lados diferentes, vira as costas e ajeita o chapéu. Quando estala os dedos de novo, os três golpes caem de uma vez: 960 de dano, e o rival voa. Os ponteiros também correm para trás no corpo dele: recupera 40% do dano dos últimos 10 segundos e se livra de ácido, fogo, sangramento e medo. Só escapa quem esquivar no estalo. Espera de 22 segundos.'],
    efeitos: ['volta'], carga: AMBAR, vida: 11400, mitiga: 0.135, escala: [1, 0.86, 0.72, 0.6, 0.48, 0.34], custoH: 60, esperaH: 22, velocidade: 0.92, armadura: false, raio: 0.7, alcance: 0.2,
    presenca: { raio: 4, dura: 4, fraco: 0.12, cansa: 0.2 }, // `fraco`: dano a menos do Intimidado; `cansa`: energia a menos
    desdem: { espera: 2.4, longe: 2.5, caiu: ['desdem_ombro', 'desdem_cinza', 'desdem_vem'], tedio: ['desdem_cinza', 'desdem_horas', 'desdem_vem'] }, // os gestos de desprezo: quando o rival cai e quando ele se cansa de esperar (s), só com o rival a mais de `longe` metros
    volta: { segundos: 10, cura: 0.4, alcance: 9, dano: 960, guardado: 0.6, fim: 1.98 }, // quanto do passado ele guarda e que parte do dano volta; metros da parada; dano dos três golpes juntos; parte dele em quem estava de guarda; segundos até o tempo andar de novo
    terror: { nome: 'Hora Marcada', cena: 'relogio', cam: { r: 10.4, y: 0.8, mira: 2.7 }, crava: 0.8, cresce: 0.9, abre: 1.96, solta: 4.3, energia: 34, raio: 9, dura: 4.5, lento: 0.72, fraco: 0.85 },
    estilo: 'tempo', guarda: { com: 'chapelaria', reduz: 0.75, sobe: 6, aparo: 6, folga: 10, rende: 15, cor: AMBAR[0] }, esquiva: { quadros: 22, dist: 3.5, livre: 13, encara: true, efeito: 'fumaca' }, agarra: 'cobranca',
    acoes: () => criarAcoes(cronos_, KITS.cronos),
    conjuntos: {
      'Terno Carvão': cronos(),
      'Risca Fina': cronos({ pele: '#5d5a58', rosto: '#a8763c', junta: '#2b2a2c', pano: '#3b3d46', carne: '#e6e0d2', gravata: ['seda', '#7a2430'], chapeu: ['fedora', '#2b2c33'] }),
      Marfim: cronos({ pele: '#6a635c', rosto: '#b08038', junta: '#3a332e', energia: '#ffb23a', pano: '#cdc3ae', carne: '#2b2830', gravata: ['seda', '#8f2f2c'], chapeu: ['fedora', '#d8cfba'] }),
      Bordô: cronos({ pele: '#453f45', rosto: '#a8643a', junta: '#2a2226', energia: '#ffa03a', pano: '#4c1a26', carne: '#d8cdbd', gravata: ['seda', '#1f1c24'] }),
      'Meia-Noite': cronos({ pele: '#33323c', rosto: '#6d7486', junta: '#1d1e26', energia: '#7fc4ff', pano: '#141726', carne: '#aab2c6', gravata: ['seda', '#3a4a7a'], charuto: ['brasa', '#3a3444'] }),
      Safira: cronos({ pele: '#4a4c55', rosto: '#a87c3c', junta: '#26272e', energia: '#ffc44d', pano: '#1f3466', carne: '#dcd8d0', gravata: ['seda', '#b5863a'] }),
      Esmeralda: cronos({ pele: '#4b4a44', rosto: '#a07a3a', junta: '#282a26', energia: '#ffcf5a', pano: '#1f3a30', carne: '#ddd6c2', gravata: ['seda', '#8a6a2c'], ombreiras: ['basalto', '#55584e'] }),
      'Relógio de Ouro': cronos({ pele: '#2f2c2c', rosto: '#c9963c', junta: '#3a2c1c', energia: '#ffe08a', pano: '#1c1a1e', carne: '#e8d6a4', gravata: ['seda', '#c9963c'], acabamento: 'polido', aura: ['brasas'] }),
    },
    rival: { ...cronos({ pele: '#3d3638', rosto: '#8a4a34', junta: '#231f22', energia: '#ff6a2a', pano: '#2c1a20', carne: '#b8aca0', gravata: ['seda', '#6a1c22'] }), contra: QUENTE },
    abas: { pele: 'Basalto', rosto: 'Cobre', junta: 'Juntas', energia: 'Âmbar', pano: 'Terno', carne: 'Camisa', chapeu: 'Chapéu', gravata: 'Gravata', sobretudo: 'Sobretudo', ombreiras: 'Ombreiras', charuto: 'Charuto' },
    paletas: {
      pele: ['#4e4b4d', '#5d5a58', '#33323c', '#453f45', '#6a635c', '#4b4a44', '#3d3638', '#7a7470'], rosto: ['#9a5a2d', '#a8763c', '#c9963c', '#6d7486', '#8a4a34', '#8d8a86', '#5a6f66'], junta: ['#262529', '#3a332e', '#1d1e26', '#3a2c1c', '#2a2226', '#4a4a50'],
      energia: ['#ff9226', '#ffc44d', '#ffe08a', '#ff6a2a', '#7fc4ff', '#9dff8a', '#ff5a6a'], carne: ['#c9c1b6', '#e6e0d2', '#2b2830', '#aab2c6', '#e8d6a4', '#8f2f2c', '#3a4a6a'],
      ...Object.fromEntries(['pano', 'chapeu', 'sobretudo'].map((s) => [s, ['#232938', '#3b3d46', '#cdc3ae', '#4c1a26', '#141726', '#1f3466', '#1f3a30', '#1c1a1e', '#5a4632']])), gravata: ['#1f2433', '#7a2430', '#8f2f2c', '#3a4a7a', '#b5863a', '#8a6a2c', '#c9963c', '#1f1c24', '#d8d2c6'],
      '': ['#4e4b4d', '#5d5a58', '#9a5a2d', '#c9963c', '#33323c', '#6a635c', '#232938'],
    },
  },
  laminar: {
    traje: 'Lâminas',
    nome: 'Laminar', apelido: 'Fio Carmesim', tipo: 'Corte · Velocidade',
    passiva: ['Fio de Navalha', 'a cada 4 golpes sem perder o combo, ataca 15% mais rápido (até 2 vezes) e os cortes fazem sangrar.'],
    ativa: ['Dança Carmesim', 'atravessa o alvo com um corte em X e para às costas dele. De novo: gira e corta na volta. Mais uma vez: salta, crava as lâminas no chão, e o corte explode.'],
    efeitos: ['sombra', 'retorno', 'execucao'], abre: [0, 1], carga: [COR.carmesim, COR.prata], vida: 7600, mitiga: 0.08, cancela: { SSS: 'esquiva' }, velocidade: 1.12, armadura: false, raio: 0.62, alcance: 0,
    lamina: 0.35, // alcance a mais dos golpes com lâmina
    navalha: { cada: 4, max: 2, ritmo: 0.15, sangra: 3, ritmoSangra: 0.5, danoSangra: 35 }, // a cada `cada` golpes seguidos soma `ritmo` à velocidade; `sangra`: segundos de sangramento
    vulto: { alcance: 4.6 }, execucao: { raio: 2.3, espera: 8 }, // `espera`: quadros entre a queda e a explosão
    terror: { nome: 'Seis Cortes Mudos', cena: 'cortes', cam: { r: 9.2, y: 0.9, mira: 1.75, foco: 0.55 }, crava: 0.3, cresce: 0.3, abre: 2.02, solta: 3.66, energia: 34, raio: 9, dura: 4.5, lento: 0.72, fraco: 0.85 }, // a provocação, como a do Laminar Lord
    estilo: 'lamina', guarda: { com: 'laminas', reduz: 0.92, sobe: 6, aparo: 6, folga: 14, cor: COR.carmesim }, esquiva: { quadros: 16, dist: 4, livre: 13, cancela: true, efeito: 'sombras' }, agarra: 'volta',
    acoes: () => criarAcoes(laminar_, KITS.laminar),
    fixos: ['laminas'], // fazem parte do antebraço: dá para mudar a cor, não para tirar
    conjuntos: {
      Carmesim: laminar(),
      Prata: laminar({ pele: '#7f8590', rosto: '#39404e', junta: '#24262c', energia: '#9fe8ff' }),
      Ônix: laminar({ pele: '#2b2c33', rosto: '#7d6a3a', junta: '#1f1d1c', energia: '#ffcf5a' }),
      Índigo: laminar({ pele: '#474b5c', rosto: '#37407a', junta: '#26262f', energia: '#8aa8ff' }),
      Oni: laminar({ pele: '#2b2c33', rosto: '#8a2b30', junta: '#1f1d1c', energia: '#ff5a3a', topo: ['oni'], dorso: ['espadas'], ombreiras: ['foices'], placas: ['navalhas'], aletas: ['foices'], laminas: ['serras'], pintura: ['tigre', '#5f1f24'], aura: ['brasas'], provoca: 'gargalhada' }),
      Serafim: laminar({ pele: '#a3a7ae', rosto: '#c9ced8', junta: '#3a3440', energia: '#ffd76a', topo: ['aureola'], dorso: ['asas'], flanco: ['cristais'], ombreiras: ['escamas'], aletas: ['escamas'], laminas: ['luas'], acabamento: 'perolado', aura: ['estilhacos'] }),
      Xogum: laminar({ pele: '#34343c', rosto: '#7a2530', junta: '#1f1c1c', energia: '#ffcf5a', topo: ['crescente'], dorso: ['espadas'], ombreiras: ['sode'], placas: ['kusazuri'], aletas: ['escamas'], laminas: ['katanas'], provoca: 'peito' }),
      Ronin: laminar({ pele: '#4b4742', rosto: '#5c5a4a', junta: '#2a2624', energia: '#c8e07a', topo: ['kasa'], dorso: ['cachecol', '#5a6a4a'], ombreiras: null, placas: ['hakama', '#2f3a3a'], aletas: null, laminas: ['katanas'], provoca: 'reverencia' }),
      Ninja: laminar({ pele: '#2f3440', rosto: '#3d4a6b', junta: '#1c1e26', energia: '#8ad0ff', topo: ['rabo'], dorso: ['shuriken'], flanco: ['kunai'], ombreiras: ['escamas'], placas: ['hakama'], aletas: ['esporas'], provoca: 'pescoco' }),
      Pavão: laminar({ pele: '#2c4a55', rosto: '#2f7a72', junta: '#1f2a33', energia: '#6affd0', topo: ['navalhas', '#4f9a94'], dorso: ['leque', '#4f9a94'], flanco: ['penas', '#4f9a94'], placas: ['navalhas', '#4f9a94'], aletas: ['foices', '#4f9a94'], acabamento: 'perolado' }),
    },
    rival: { ...laminar({ pele: '#5b4138', rosto: '#a4562b', junta: '#33241f', energia: '#ffa13d', topo: ['navalhas'], dorso: ['cachecol'], aletas: ['foices'], provoca: 'pescoco' }), contra: QUENTE },
    abas: { pele: 'Aço', rosto: 'Placas', junta: 'Malha', energia: 'Energia', laminas: 'Lâminas', ombreiras: 'Ombreiras', placas: 'Saiote', aletas: 'Pernas' },
    paletas: {
      pele: ['#424148', '#2b2c33', '#7f8590', '#474b5c', '#5b4138', '#4a5550', '#6a6470', '#a3a7ae'], rosto: ['#5f2629', '#8a2b30', '#39404e', '#37407a', '#7d6a3a', '#a4562b', '#2f5a56', '#5a3560'], junta: ['#2d2221', '#24262c', '#1f1d1c', '#33241f', '#3a3440', '#2a332f'],
      '': ['#424148', '#5f2629', '#8a2b30', '#7f8590', '#2b2c33', '#a3a7ae', '#7d6a3a'],
    },
  },
  lord: { // o mesmo Laminar com armadura de demônio: troca as duas lâminas por uma katana
    skinDe: 'laminar', traje: 'Katana', nome: 'Laminar Lord', apelido: 'Demônio das Flores', tipo: 'Corte · Precisão',
    passiva: ['Desabrochar Carmesim', 'cada corte da katana deixa uma Pétala Maldita, até 5. Com cinco, ou ao usar a habilidade, elas explodem juntas: 5% da vida do alvo em sangramento.'],
    ativa: ['Jardim do Lord Demônio', 'crava a katana, e uma tempestade de pétalas fecha o alvo. Cinco cortes que ninguém vê, e a flor carmesim desabrocha e explode embaixo dele. Custa 60 de energia.'],
    efeitos: ['jardim'], carga: [COR.carmesim, '#ffd9d2'], brilho: [COR.carmesim, '#ff5a52', '#ffe9e4'], vida: 8100, mitiga: 0.08, custoH: 60, escala: [1, 0.88, 0.76, 0.65, 0.52, 0.42, 0.3], velocidade: 1.28, armadura: false, raio: 0.62, alcance: 0,
    haste: 0.24, // alcance a mais dos golpes com a katana
    terror: { nome: 'Florada do Terror', cena: 'higanbana', lume: '#ff4a3a', cam: { r: 9.8, y: 0.7, mira: 2.55 }, crava: 0.46, cresce: 0.5, abre: 1.36, solta: 3.62, energia: 34, raio: 9, dura: 4.5, lento: 0.72, fraco: 0.85 }, // a provocação: quando a katana crava, o botão nasce, a flor abre e solta as pétalas (s); energia que rende até o fim; até onde assusta; por quanto tempo, quanto o rival anda e quanto do golpe dele sobra
    petala: { max: 5, avisa: 4, dura: 9, dano: 0.05, trava: 16 }, // quantas explodem; a partir de quantas a flor do peito pulsa; segundos até caírem; parte da vida do alvo; quadros em que ele fica preso
    jardim: { raio: 4.2, fecha: 9, saca: 20, passo: 6, guarda: 46, abre: 58, corte: 0.1, final: 0.45, flor: 2.6 }, // raio da tempestade; quadros de cada momento; parte do dano em cada corte e na flor
    estilo: 'flor', guarda: { com: 'katana', reduz: 0.92, sobe: 6, aparo: 7, folga: 12, some: 6, cor: COR.carmesim }, esquiva: { quadros: 16, dist: 4.5, livre: 12, cancela: true, efeito: 'petalas' }, agarra: 'lotus', braco: 0.55, // `some`: quadros desfeito em pétalas depois do aparo
    fixos: ['katana', 'flor'], // a katana e a lótus fazem parte dele
    acoes: () => criarAcoes(lord_, KITS.lord),
    conjuntos: {
      Demônio: lord(),
      Sakura: lord({ pele: '#a59a9f', rosto: '#a8486a', junta: '#4a3438', energia: '#ff5c9a', pano: '#7a2f52' }),
      Ônix: lord({ pele: '#24252c', rosto: '#7a2422', junta: '#1d1a1b', energia: '#ff3a24', pano: '#2a1114', aura: ['brasas'] }),
      Lírio: lord({ pele: '#b9b7ad', rosto: '#9a7a35', junta: '#4a3b2e', energia: '#ffc24a', pano: '#d8d0c0', acabamento: 'polido' }),
      Glicínia: lord({ pele: '#7c7a92', rosto: '#4f3a86', junta: '#2f2a3a', energia: '#b06aff', pano: '#3a2a66' }),
      'Lótus Azul': lord({ pele: '#8a98a6', rosto: '#2a4f7a', junta: '#2a3038', energia: '#4ac8ff', pano: '#1f3658', acabamento: 'perolado' }),
      Outono: lord({ pele: '#8a7a68', rosto: '#a0481f', junta: '#3f2f26', energia: '#ffa024', pano: '#6a2c18' }),
    },
    rival: { ...lord({ pele: '#5a3c3a', rosto: '#a8632e', junta: '#33262a', energia: '#ff8a2a', pano: '#231a26' }), contra: QUENTE },
    abas: { pele: 'Armadura', rosto: 'Laca', junta: 'Couro', energia: 'Flor', pano: 'Pano', chifres: 'Chifres', katana: 'Katana', ombreiras: 'Ombreiras', cinturao: 'Cinto', saiote: 'Panos', placas: 'Tassetas', joelheiras: 'Joelhos' },
    paletas: {
      pele: ['#8d939c', '#b9b7ad', '#24252c', '#5a3c3a', '#8a98a6', '#a59a9f', '#8a7a68', '#7c7a92'], rosto: ['#7a2422', '#a8486a', '#9a7a35', '#4f3a86', '#2a4f7a', '#a0481f', '#2f5a48', '#33323a'], junta: ['#3f2f2a', '#1d1a1b', '#4a3b2e', '#2f2a3a', '#33262a', '#2a3038'],
      energia: ['#ff4a1c', '#ff5c9a', '#ffc24a', '#b06aff', '#4ac8ff', '#7affa0', '#ff2a3a', '#ffffff'], pano: ['#5e1a1f', '#7a2f52', '#2a1114', '#3a2a66', '#1f3658', '#d8d0c0', '#6a2c18', '#2f4a3a'], chifres: ['#8b7a76', '#3a2f30', '#7a2422', '#b9b2a4', '#9a7a35', '#4f3a86'],
      '': ['#8d939c', '#7a2422', '#24252c', '#9a7a35', '#b9b7ad', '#4f3a86', '#2a4f7a'],
    },
  },
  lobisomem: {
    traje: 'Fera', nome: 'Lobisomem', apelido: 'Uivo do Abismo', tipo: 'Fera · Éter',
    passiva: ['Fúria Acorrentada', 'cada garra que acerta enche o Frenesi, até 3 cargas. Cheio, o próximo golpe fere 25% mais e devolve 6% da vida.'],
    ativa: ['Corrente do Abismo', 'salta em arco baixo e rasga o rival. Se tocar nele, de novo: gira no ar e chuta com os dois pés. Mais uma vez: crava as garras no chão, e um pulso suga vida e o joga longe.'],
    efeitos: ['bote', 'fenda', 'dreno'], abre: [1], carga: [COR.eter, COR.nucleo], vida: 9100, mitiga: 0.1, velocidade: 1.12, armadura: false, raio: 0.64, alcance: 0.05,
    frenesi: { max: 3, forca: 0.25, cura: 0.06 }, // cargas; dano a mais do golpe faminto; vida que ele devolve
    bote: { alcance: 4.4, alto: 0.7, gira: 0.95 }, dreno: { raio: 2.7, cura: 0.05 }, presa: { cura: 0.04 }, // `alto` e `gira`: altura do salto e do chute duplo, em metros
    terror: { nome: 'Lua do Abismo', cena: 'alcateia', cam: { r: 9.6, y: 0.7, mira: 2.4 }, crava: 0.42, cresce: 0.5, abre: 1.56, solta: 3.72, energia: 34, raio: 9, dura: 4.5, lento: 0.72, fraco: 0.85 }, // a provocação, como a do Laminar Lord
    estilo: 'eter', guarda: { com: 'jade', reduz: 0.92, sobe: 6, aparo: 6, folga: 10, cor: COR.nucleo }, esquiva: { quadros: 18, dist: 4, livre: 14, cancela: true, efeito: 'espectro' }, agarra: 'presa',
    acoes: () => criarAcoes(lobisomem_, KITS.lobisomem),
    fixos: ['mascara'], sem: { mascara: 'Rosto descoberto' }, // faz parte dele: nos conjuntos e no sorteio vai sempre com uma; só fica sem se a pessoa escolher
    conjuntos: {
      Espectral: lobisomem(),
      Prateado: lobisomem({ pele: '#7c7f92', rosto: '#8f96a6', junta: '#b9b6c4', energia: '#8ab8ff', nucleo: '#d6f0ff' }),
      Ébano: lobisomem({ pele: '#2f2e38', rosto: '#a3834a', junta: '#6d6878', energia: '#ffb04a', nucleo: '#ffe08a', mascara: ['elmo'] }),
      Glacial: lobisomem({ pele: '#4b6078', rosto: '#7f8d99', junta: '#a9b8c6', energia: '#6fe6ff', nucleo: '#c8fbff' }),
      'Lua Cheia': lobisomem({ pele: '#555a78', rosto: '#8890a8', junta: '#aeb0c6', energia: '#9fb8ff', nucleo: '#bff4ff', mascara: ['lua'], dorso: ['lua'], coleira: ['orbita'], algemas: ['jade', '#8f9ab4'], cauda: ['chama'], aura: ['estilhacos'], acabamento: 'perolado' }),
      'Capa Rubra': lobisomem({ pele: '#574a52', rosto: '#a3854e', junta: '#a8979a', energia: '#ff6a78', nucleo: '#ffd9a0', dorso: ['capa'], coleira: ['guizo'], algemas: ['faixas'], cinto: ['trapos', '#7a2230'], tornozeleiras: ['faixas'], cauda: ['laco'], provoca: 'reverencia' }),
      Ossário: lobisomem({ pele: '#3f403f', rosto: '#8c8468', junta: '#83807a', energia: '#8dff9a', nucleo: '#a8ffb8', mascara: ['cranio'], flanco: ['caveiras'], coleira: ['presas'], algemas: ['presas'], cinto: ['ossos'], tornozeleiras: ['esporoes'], provoca: 'pescoco' }),
      Abismo: lobisomem({ pele: '#352d55', rosto: '#6f5a86', junta: '#7a6d9c', energia: '#d24bff', nucleo: '#7affea', topo: ['chifres'], dorso: ['asas'], flanco: ['espinhos'], cauda: ['foice'], pintura: ['veios'], aura: ['brasas'], provoca: 'gargalhada' }),
      'Rei Caído': lobisomem({ pele: '#4a3f58', rosto: '#ab8a4c', junta: '#97889a', energia: '#ffcf5a', nucleo: '#ff8a5a', topo: ['coroa'], flanco: ['manto'], orelhas: ['argolas'], cauda: ['aneis'], provoca: 'peito' }),
      Prisioneiro: lobisomem({ pele: '#474c55', rosto: '#73707a', junta: '#918f98', energia: '#ff7a4a', nucleo: '#ffc06a', dorso: ['flechas'], algemas: ['grilhoes'], cinto: ['correntes'], tornozeleiras: ['grilhoes'], orelhas: ['penas'], pintura: ['desgaste', '#6a6470'] }),
      Rubro: lobisomem({ pele: '#3b2f3c', rosto: '#a37a3f', junta: '#85707a', energia: '#ff4a5f', nucleo: '#ffd76a', mascara: ['rubra'], topo: ['crista'], dorso: ['cristais'], orelhas: ['pontas'], cinto: ['trapos', '#7a2230'], tornozeleiras: ['esporoes'], provoca: 'pescoco' }),
    },
    rival: { ...lobisomem({ pele: '#5e3d37', rosto: '#b07a3c', junta: '#a07a68', energia: '#ff8a3a', nucleo: '#ffd06a', dorso: ['cristais'], orelhas: ['pontas'], provoca: 'pescoco' }), contra: QUENTE },
    abas: { pele: 'Pelo', rosto: 'Ouro', junta: 'Ventre', energia: 'Marcas', nucleo: 'Núcleo', mascara: 'Máscara', coleira: 'Coleira', algemas: 'Algemas', cinto: 'Cinto', tornozeleiras: 'Tornozelos', orelhas: 'Orelhas', cauda: 'Cauda' },
    paletas: {
      pele: ['#48446a', '#2f2e38', '#7c7f92', '#4b6078', '#5e3d37', '#574a52', '#3f4a42', '#a59a94'], rosto: ['#998058', '#8f96a6', '#a3834a', '#6f5a86', '#b07a3c', '#73707a', '#5a7a74', '#8a3a40'], junta: ['#8a8aa6', '#b9b6c4', '#6d6878', '#a9b8c6', '#a07a68', '#83807a'],
      energia: ['#b440ff', '#ff4ad8', '#6fe6ff', '#ff4a5f', '#ff9a45', '#ffd76a', '#8dff9a', '#8ab8ff'], nucleo: ['#3fe0e4', '#c8fbff', '#a8ffb8', '#ffe08a', '#ff8a5a', '#ff8ad0', '#b48aff', '#ffffff'],
      '': ['#998058', '#8f96a6', '#5b5a68', '#d6c9bb', '#8e2436', '#4f7f80', '#48446a', '#2f2e38'],
    },
  },
  anubis: { // o oposto do Lobisomem no mesmo corpo de fera: frio, medido, luta com o bastão e guarda cada golpe que leva para cobrar depois
    skinDe: 'lobisomem', traje: 'Juiz', nome: 'Anúbis', apelido: 'O Julgador das Almas', tipo: 'Areia · Controle',
    passiva: ['Peso do Coração', 'uma balança flutua sobre ele. Cada golpe que o rival acerta põe 1 de Peso nela, até 10, e cada Peso faz os golpes dele ferirem 4% mais. Com 10, atravessam 30% da defesa e prendem areia nos pés do rival, que anda mais devagar.'],
    ativa: ['Julgamento', 'crava o bastão no chão: a Balança de Ma’at se ergue e correntes de areia prendem o rival por 1,8 s. Se houver Peso, um raio turquesa desce do céu e gasta todo ele: 12% mais dano por Peso. Espera de 14 s.'],
    efeitos: ['julgamento'], carga: ['#2fe0d0', '#f4d58a', '#c9994f'], brilho: ['#2fe0d0', '#f4d58a', '#eafffb'], vida: 10200, mitiga: 0.12, esperaH: 14, escala: [1, 0.88, 0.76, 0.64, 0.52, 0.35], velocidade: 1.05, armadura: false, raio: 0.64, alcance: 0.05,
    haste: 1.15, // alcance a mais dos golpes com o bastão
    peso: { max: 10, dano: 0.04, fura: 0.3, lento: 0.6, areia: 2.4 }, // cargas; dano a mais por carga; parte da defesa que some com todas; passo do rival com areia nos pés, e por quantos segundos
    julga: { alcance: 9.5, veloz: 26, preso: 1.8, espera: 36, porPeso: 0.12, raio: 1.5 }, // até onde a areia corre (m) e a que velocidade (m/s); segundos preso; quadros entre as correntes e a sentença; dano a mais por Peso; raio da coluna
    terror: { nome: 'Veredito de Ma’at', cena: 'balanca', lume: '#35ead9', brilho: '#f0b84a', cam: { r: 11.4, y: 0.6, mira: 3.2 }, crava: 0.86, cresce: 0.7, abre: 2.1, solta: 4.4, energia: 34, raio: 9, dura: 4.5, lento: 0.72, fraco: 0.85 }, // a provocação, como a do Laminar Lord
    estilo: 'areia', guarda: { com: 'maat', reduz: 0.7, sobe: 6, aparo: 6, folga: 14, cor: '#2fe0d0', cega: 0.5 }, esquiva: { quadros: 22, dist: 3.7, livre: 14, encara: true, efeito: 'areia' }, agarra: 'mumia', braco: 1.25, // `cega`: o aparo joga areia nos olhos do atacante (s)
    fixos: ['lanca'],
    acoes: () => criarAcoes(anubis_, KITS.anubis),
    conjuntos: {
      Julgador: anubis(),
      Osíris: anubis({ pele: '#d8d2c2', rosto: '#a88a4a', junta: '#6a6a4e', energia: '#58e07a', pano: '#1f4a3a', carne: '#2f4a3c' }),
      Set: anubis({ pele: '#a48c78', rosto: '#a85a34', junta: '#4e3a34', energia: '#ff5a3c', pano: '#6a1f22', carne: '#42282a' }),
      Hórus: anubis({ pele: '#e2dccb', rosto: '#c49a42', junta: '#5a4a3a', energia: '#ffc23a', pano: '#1f3f7a', carne: '#4a3e34' }),
      Alabastro: anubis({ pele: '#cbbfa6', rosto: '#b08a4a', junta: '#7a6a58', energia: '#4ad0ff', pano: '#2a5a66', carne: '#a8a296', acabamento: 'perolado' }),
      'Lua de Khonsu': anubis({ pele: '#9aa2b4', rosto: '#8e98a8', junta: '#474a5a', energia: '#a9c8ff', pano: '#28305a', carne: '#2c3040' }),
      Faraó: anubis({ pele: '#efe6d2', rosto: '#d0a23c', junta: '#5c4634', energia: '#35ead9', pano: '#7a2430', carne: '#2a282c', acabamento: 'polido', provoca: 'peito' }),
      'Tumba Selada': anubis({ pele: '#77705f', rosto: '#6a5a3c', junta: '#4a4236', energia: '#b9f04a', pano: '#33382c', carne: '#2c2c2a', pintura: ['desgaste', '#5a5240'], aura: ['estilhacos'] }),
    },
    rival: { ...anubis({ pele: '#a48c78', rosto: '#a85a34', junta: '#4e3a34', energia: '#ff6a3c', pano: '#5a1f2a', carne: '#40282a', provoca: 'peito' }), contra: QUENTE },
    abas: { pele: 'Linho', rosto: 'Ouro', junta: 'Faixas', energia: 'Olhos', pano: 'Listras', carne: 'Pele', nemes: 'Nemes', colar: 'Colar', ombreira: 'Ombreira', bracal: 'Braçal', faixas: 'Ataduras', cinturao: 'Cinturão', saiote: 'Saiote', tabardo: 'Pano', grevas: 'Caneleiras', lanca: 'Bastão' },
    paletas: {
      pele: ['#b3aea4', '#e2dccb', '#d8d2c2', '#cbbfa6', '#a48c78', '#9aa2b4', '#77705f', '#4a4648'], rosto: ['#a07a48', '#c49a42', '#d0a23c', '#a88a4a', '#a85a34', '#8e98a8', '#6a5a3c'], junta: ['#64564a', '#7a6a58', '#5c4634', '#4e3a34', '#6a6a4e', '#474a5a', '#b0a48e'],
      energia: ['#2fe0d0', '#4ad0ff', '#58e07a', '#ffc23a', '#ff5a3c', '#a9c8ff', '#b9f04a', '#d88aff'], pano: ['#3a3452', '#1f3f7a', '#2a5a66', '#1f4a3a', '#7a2430', '#6a1f22', '#28305a', '#8a6a2c'], carne: ['#38373e', '#2a282c', '#42282a', '#2f4a3c', '#2c3040', '#4a3e34', '#6a625a', '#a8a296'],
      '': ['#a07a48', '#c49a42', '#a85a34', '#8e98a8', '#b3aea4', '#3a3452', '#38373e', '#64564a'],
    },
  },
  espantalho: { // o mesmo tronco do Cerne depois do incêndio: vestido de estopa, cruel com quem luta e só carinho com o gato dele
    skinDe: 'original', traje: 'Espantalho', nome: 'Espantalho', apelido: 'Das Cinzas', tipo: 'Medo · Invocação',
    passiva: ['Corvo e Brasa', 'golpes fortes, bloqueios perfeitos e os avanços do Gato de Brasa põem Pavor no rival, até 5 cargas por 10 s. Cada carga atrasa a guarda dele, faz a queimadura doer mais e deixa as balas do revólver 18% mais fortes.'],
    ativa: ['Colheita de Cinzas', 'ergue a mão em brasa e o Gato corre em arco à frente dele, varrendo tudo com chamas; um instante depois o chão explode. Gasta todo o Pavor: cada carga aumenta o dano, o atordoamento e o empurrão. Espera de 15 s.'],
    efeitos: ['colheita'], carga: ['#ff7a1e', '#ffc53a', '#5a3a22'], brilho: ['#ff7a1e', '#ffc53a', '#fff0b8'], vida: 10400, mitiga: 0.12, esperaH: 15, escala: [1, 0.86, 0.73, 0.61, 0.5, 0.33], velocidade: 1.03, armadura: false, raio: 0.64, alcance: 0.1,
    foice: 0.95, // alcance a mais dos golpes com a foice conjurada
    pavor: { max: 5, dura: 10, guarda: 0.12, queima: 0.1, bala: 0.18, fogo: { dura: 3, ritmo: 0.5, queima: 0.0036 } }, // cargas; segundos até passarem; quanto cada uma atrasa a guarda, aumenta a queimadura e aumenta a bala; a queimadura dos golpes fortes e do gato
    gato: { espera: 5.5, dano: 190, chance: 1 }, // segundos entre um avanço e outro; dano da patada
    bala: { alcance: 13, veloc: 40 }, // até onde a bala vai (m) e a que velocidade (m/s)
    colhe: { raio: 2.7, dura: 0.42, espera: 32, estouro: 3.1, passada: 0.34, porPavor: 0.09, tonto: 0.3, maisTonto: 0.17, empurra: 7, maisEmpurra: 2 }, // arco do gato (m, s); quadros até a explosão e o raio dela; parte do dano na passada; o que cada carga acrescenta
    terror: { nome: 'Noite no Milharal', cena: 'milharal', lume: '#ff8a2a', brilho: '#ffc53a', cam: { r: 11, y: 0.7, mira: 3 }, crava: 0.9, cresce: 0.8, abre: 2, solta: 4.5, energia: 34, raio: 9, dura: 4.5, lento: 0.72, fraco: 0.85 }, // a provocação, como a do Laminar Lord
    estilo: 'palha', guarda: { com: 'cordas', reduz: 0.72, sobe: 6, aparo: 6, folga: 14, cor: '#ff9a3a', sopra: 9 }, esquiva: { quadros: 22, dist: 3.3, livre: 12, encara: true, efeito: 'palha' }, agarra: 'marionete', braco: 0.5,
    desdem: { espera: 2.6, longe: 2.6, caiu: ['desdem_ve', 'desdem_palmas', 'desdem_colo'], tedio: ['desdem_colo', 'desdem_ombro', 'desdem_perna', 'desdem_afago', 'desdem_sorri', 'desdem_palmas'], ofendido: ['desdem_sorri', 'desdem_ve'] }, // os gestos dele: cruel com o rival, carinhoso com o gato
    acoes: () => criarAcoes(espantalho_, KITS.espantalho),
    conjuntos: {
      Cinzas: espantalho(),
      Milharal: espantalho({ pele: '#6a5a3a', rosto: '#a86a2c', junta: '#e0bf72', energia: '#ffb52e' }),
      'Noite das Bruxas': espantalho({ pele: '#3a2f4c', rosto: '#b8501a', junta: '#8a7a9a', energia: '#8dff3a' }),
      'Fogo-Fátuo': espantalho({ pele: '#33443f', rosto: '#4c5a48', junta: '#a3ae8c', energia: '#3affc8' }),
      Geada: espantalho({ pele: '#48525f', rosto: '#6a7484', junta: '#c4ccd4', energia: '#5ac8ff', acabamento: 'perolado' }),
      Luto: espantalho({ pele: '#1d1c20', rosto: '#33242a', junta: '#6d6468', energia: '#ff3a4a', provoca: 'pescoco' }),
      'Corvo Branco': espantalho({ pele: '#c9c4b8', rosto: '#8a8478', junta: '#ded2b4', energia: '#ff9a3a', aura: ['folhas', '#e9e2d2'] }),
      'Celeiro Queimado': espantalho({ pele: '#352a26', rosto: '#5a2414', junta: '#7d5a38', energia: '#ff5a1e', pintura: ['desgaste', '#7a3a1c'], aura: ['brasas'] }),
      // daqui em diante, conjuntos com as peças novas; o gato se veste no mesmo tema
      'Rei Abóbora': espantalho({ pele: '#4a3a28', rosto: '#8a4a1a', junta: '#d2ac62', energia: '#ffa02e', cartola: ['abobora'], colar: ['cachecol', '#5a6a34'], cruz: null, ombreira: ['abobora'], bracal: ['palha'], cinturao: ['fivela'], saiote: ['palha'], grevas: ['botas'], capa: ['retalhos'], gato: { Cabeca: ['abobora'], Pescoco: ['lanterna'], Cauda: ['lanterna'], Pelo: ['tigrado'] } }),
      'Senhor dos Corvos': espantalho({ pele: '#26262c', rosto: '#4a2f24', junta: '#8a7a62', energia: '#ff6a2a', cartola: ['galhos'], colar: ['penas'], cruz: null, ombreira: ['corvo'], bracal: ['faixas', '#5a5248'], saiote: ['penas'], grevas: ['ossos'], capa: ['penas'], dorso: ['asas'], aura: ['folhas', '#2a2832'], gato: { Rosto: ['corvo'], Costas: ['corvo'], Pescoco: ['espinhos'], Peito: null } }),
      Pistoleiro: espantalho({ pele: '#4a4034', rosto: '#7a4a24', junta: '#b8965a', energia: '#ff8a1e', colar: ['cachecol'], cruz: ['bandoleira'], bracal: ['faixas'], cinturao: ['cartucheira'], grevas: ['botas'], gato: { Cabeca: ['cartola'], Rosto: ['monoculo'], Pescoco: ['gravata'], Patas: ['botas'] } }),
      Feiticeiro: espantalho({ pele: '#2f2a3c', rosto: '#5a3a5c', junta: '#a08a9c', energia: '#b86aff', cartola: ['bruxo'], colar: ['aboborinhas', '#7a4a9a'], cruz: null, ombreira: ['corvo'], bracal: ['faixas', '#6a5a7a'], cinturao: ['lamparina'], saiote: ['retalhos', '#3a2c4a'], grevas: ['botas', '#2f2430'], capa: ['retalhos', '#3a2c4a'], gato: { Cabeca: ['bruxa'], Costas: ['asas', '#4a2c5a'], Pescoco: ['lanterna', '#7a4a9a'], Peito: null, Patas: ['botas', '#2f2430'] } }),
      Ceifador: espantalho({ pele: '#1f1e22', rosto: '#3a2226', junta: '#7a7068', energia: '#ff3a2e', provoca: 'pescoco', cartola: ['carneiro'], cruz: ['correntes'], ombreira: ['foices'], bracal: ['ferro'], cinturao: ['lamparina'], grevas: ['ferro'], dorso: ['foice'], gato: { Cabeca: ['chifres'], Pescoco: ['espinhos'], Peito: ['costelas'], Costas: ['espinha'], Patas: ['garras'] } }),
      Lavrador: espantalho({ pele: '#5a5038', rosto: '#9a6a34', junta: '#e0bf72', energia: '#ffb52e', cartola: ['palha'], colar: ['cachecol', '#8a2f22'], cruz: ['suspensorios'], bracal: ['palha'], cinturao: ['fivela'], saiote: ['retalhos'], capa: null, dorso: ['cruz'], gato: { Cabeca: ['palha'], Costas: ['manta'], Pescoco: ['cachecol'], Patas: ['faixas'], Pelo: ['siames'] } }),
    },
    rival: { ...espantalho({ gato: { Cabeca: ['chifres'], Pescoco: ['espinhos'] }, pele: '#2c2630', rosto: '#6a2a3a', junta: '#8c7a6a', energia: '#ff4a2e', provoca: 'pescoco' }), contra: QUENTE },
    abas: { pele: 'Estopa', rosto: 'Madeira', junta: 'Palha', energia: 'Brasa', cartola: 'Cabeça', colar: 'Gola', cruz: 'Peito', ombreira: 'Ombros', bracal: 'Braços', cinturao: 'Cinto', saiote: 'Saiote', grevas: 'Pernas', capa: 'Capa' },
    paletas: {
      gPelo: ['#3d3b3c', '#17161a', '#8a5226', '#b5651d', '#6d6a72', '#c9bda6', '#4c3a55', '#33443f'], gMancha: ['#d8cdb8', '#a8642a', '#17161a', '#7d746c', '#e9e2d2', '#b8501a', '#48525f', '#cdbb98'], gPeca: ['#2f2320', '#8a2424', '#c79a45', '#4c4a50', '#c96a1e', '#33264a', '#d2ac62', '#cdbf9f'],
      pele: ['#40413d', '#1d1c20', '#352a26', '#6a5a3a', '#3a2f4c', '#33443f', '#48525f', '#c9c4b8'], rosto: ['#7d3b12', '#a86a2c', '#5a2414', '#b8501a', '#33242a', '#4c5a48', '#6a7484', '#8a8478'], junta: ['#ac8e5f', '#e0bf72', '#7d5a38', '#ded2b4', '#8a7a9a', '#a3ae8c', '#c4ccd4', '#6d6468'],
      energia: ['#ff7a1e', '#ffb52e', '#ff5a1e', '#ff3a4a', '#8dff3a', '#3affc8', '#5ac8ff', '#c07aff'], '': ['#ac8e5f', '#7d3b12', '#40413d', '#e0bf72', '#5a2414', '#3a2f4c', '#c9c4b8', '#6d6468'],
    },
  },
  trovao: {
    traje: 'Punho Negro', nome: 'Trovão', apelido: 'Punho Negro', tipo: 'Impacto · Raio',
    passiva: ['Condutor do Abismo', 'soco pesado ou emendado guarda uma Carga do Trovão nas manoplas, até 3. Com as três, o próximo soco ou a habilidade solta o raio negro: 18% mais dano, e o rival trava por mais tempo.'],
    ativa: ['Punho do Trovão Negro', 'junta a energia nas duas manoplas, atravessa a arena e crava um soco colossal: um pilar de raio negro sobe e se espalha pelo chão. Depois que arma o golpe, nada o interrompe. Custa 60 de energia.'],
    efeitos: ['trovoada'], carga: [COR.cobalto, COR.raio], brilho: [COR.cobalto, COR.raio, '#ffffff'], vida: 10600, mitiga: 0.13, custoH: 60, escala: [1, 0.86, 0.74, 0.62, 0.5, 0.34], cancela: { SS: 'esquiva' }, velocidade: 1.02, armadura: false, raio: 0.7, alcance: 0.05,
    condutor: { max: 3, dura: 12, dano: 0.18, trava: 6 }, // cargas; segundos até se perderem; dano a mais da descarga; quadros a mais que o rival fica travado
    trovoada: { alcance: 5, corre: 10, soco: 11, pilar: 17, raio: 3.4, parte: 0.45, cheio: 1920 }, // até onde o avanço chega (m); quadros da corrida, do punho e do pilar; raio da onda; parte do dano no punho (o resto é do pilar); dano com as três cargas
    terror: { nome: 'Punhos da Tempestade', cena: 'tempestade', cam: { r: 10.6, y: 0.6, mira: 3.1 }, crava: 0.38, cresce: 0.25, abre: 1.56, solta: 3.4, energia: 34, raio: 9, dura: 4.5, lento: 0.72, fraco: 0.85 }, // a provocação, como a do Laminar Lord
    estilo: 'trovao', guarda: { com: 'manoplas', reduz: 0.93, sobe: 6, aparo: 6, folga: 11, cor: COR.raio, choca: 6.5 }, esquiva: { quadros: 17, dist: 4.1, livre: 10, efeito: 'raio' }, agarra: 'choque', // `choca`: o aparo solta a estática e empurra quem bateu
    acoes: () => criarAcoes(trovao_, KITS.trovao),
    conjuntos: {
      Trovão: trovao(),
      Tempestade: trovao({ pele: '#3c4250', rosto: '#7d8798', junta: '#262a33', energia: '#7ac8ff', pano: '#1c2a4a', crina: ['coriscos'], ombreira: ['bobina'], capa: ['condutores'], joelheiras: ['esporoes'], aura: ['raios'] }),
      Bronze: trovao({ pele: '#4a4038', rosto: '#9a7244', junta: '#33281f', energia: '#ffb648', pano: '#5a2a1c', crina: ['touro'], capa: ['martelo'], cinturao: ['campeao'], tabardo: ['couro'] }),
      Abismo: trovao({ pele: '#2a2833', rosto: '#453f58', junta: '#1e1b26', energia: '#a45cff', pano: '#33205a', crina: ['coriscos'], ombreira: ['laminas'], placas: ['escamas'], joelheiras: ['esporoes'], aura: ['brasas'] }),
      Marfim: trovao({ pele: '#a49f95', rosto: '#8d8778', junta: '#4a4038', energia: '#5fd0ff', pano: '#2f5d86', acabamento: 'polido', crina: ['coroa', '#b08a4c'], ombreira: ['pele'], capa: ['peles'], cinturao: ['campeao'] }),
      Carrasco: trovao({ pele: '#33343a', rosto: '#5a3a3a', junta: '#241f1f', energia: '#ff4a4a', pano: '#5c1a20', crina: ['touro', '#4a3f3c'], ombreira: ['laminas'], cinturao: ['correntes'], tabardo: ['couro'], joelheiras: ['caveiras'], provoca: 'pescoco' }),
      Jade: trovao({ pele: '#46534e', rosto: '#6f8a72', junta: '#2a302c', energia: '#5cffb0', pano: '#1f4a3a', crina: ['rabo', '#1f4a3a'], capa: ['tambores'], tabardo: ['faixa'], placas: ['escamas'] }),
    },
    rival: { ...trovao({ pele: '#584038', rosto: '#7d5a40', junta: '#33262a', energia: '#ff9a3a', pano: '#6a2a1a', crina: ['touro'], ombreira: ['pele', '#5a4236'], cinturao: ['correntes'], provoca: 'peito' }), contra: QUENTE },
    abas: { pele: 'Aço', rosto: 'Bordas', junta: 'Couro', energia: 'Raio', pano: 'Pano', carne: 'Pele', crina: 'Crista', ombreira: 'Ombreira', capa: 'Capa', tabardo: 'Tabardo', cinturao: 'Cinto', placas: 'Tassetas', joelheiras: 'Joelhos' },
    paletas: {
      pele: ['#505967', '#3c4250', '#2a2833', '#4a4038', '#a49f95', '#33343a', '#46534e', '#584038'], rosto: ['#566070', '#7d8798', '#9a7244', '#453f58', '#8d8778', '#5a3a3a', '#6f8a72', '#33353c'], junta: ['#312f2f', '#262a33', '#33281f', '#4a4038', '#241f1f', '#2a302c'],
      energia: ['#4aa0ff', '#7ac8ff', '#a45cff', '#ff4a4a', '#ffb648', '#5cffb0', '#ff5cc8', '#ffffff'], carne: ['#e6b496', '#f0c8ac', '#c98f6a', '#a06a48', '#7a4c34', '#54362a', '#8f9aa8', '#7a8a6a'],
      ...Object.fromEntries(['pano', 'capa', 'crina', 'tabardo'].map((s) => [s, ['#28467e', '#1c2a4a', '#5c1a20', '#33205a', '#1f4a3a', '#5a2a1c', '#d8d2c4', '#26262c']])),
      '': ['#505967', '#7d8798', '#9a7244', '#33343a', '#a49f95', '#5a3a3a', '#28467e'],
    },
  },
  chamas: {
    traje: 'Magma', nome: 'Chamas', apelido: 'Guerreiro das Chamas', tipo: 'Fogo · Pugilista',
    passiva: ['Ignição Acanista', 'cada ataque que entra acumula Calor, até 100%, e as rachaduras do corpo acendem com ele. Cheio, explode a Supernova por 6 s: 20% mais dano, os golpes estouram em volta e deixam o rival queimando (1,5% da vida por segundo, por 3 s).'],
    ativa: ['Catástrofe Solar: Canhão de Supernova', 'recua os braços, faz crescer uma bola de fogo gigante entre as mãos e a dispara num feixe que atravessa a arena: doze golpes e uma explosão no fim. Depois que arma o golpe, nada o interrompe. Custa 60 de energia.'],
    efeitos: ['canhao'], carga: [BRASA.fogo, BRASA.sol], brilho: [BRASA.magma, BRASA.fogo, BRASA.sol], vida: 9800, mitiga: 0.12, custoH: 60, escala: [1, 0.84, 0.7, 0.58, 0.48, 0.3], cancela: { SS: 'esquiva' }, velocidade: 1.12, armadura: false, raio: 0.7, alcance: 0.05,
    calor: { golpe: 9, forte: 14, magia: 2.5, nova: 6, dano: 0.2, area: 0.6, queima: 0.015, dura: 3, ritmo: 0.5 }, // Calor por golpe leve, pesado e por golpe da habilidade; segundos da Supernova; dano a mais nela; quanto os golpes alcançam a mais (m); parte da vida que queima por segundo, por quantos segundos e de quanto em quanto
    canhao: { sai: 4, fim: 66, golpes: 12, cada: 4.9, parte: 0.6, larg: 0.85, mira: 2.2, raio: 3.1 }, // quadros em que o feixe sai e acaba; golpes e de quantos em quantos quadros; parte do dano no feixe (o resto é da explosão); meia largura; quanto ele acompanha o rival; raio da explosão
    terror: { nome: 'O Vulcão Desperta', cena: 'vulcao', cam: { r: 10.6, y: 0.6, mira: 3.1 }, crava: 0.42, cresce: 0.3, abre: 2.2, solta: 3.6, energia: 34, raio: 9, dura: 4.5, lento: 0.72, fraco: 0.85 }, // a provocação, como a do Laminar Lord
    estilo: 'chamas', guarda: { com: 'fogo', reduz: 0.7, sobe: 6, aparo: 6, folga: 11, cor: BRASA.sol, explode: 420, sopra: 11 }, esquiva: { quadros: 23, dist: 4.4, livre: 15, efeito: 'cinzas' }, agarra: 'fornalha', braco: 0.75, // `explode` e `sopra`: dano e empurrão da explosão do aparo; `braco`: até onde as correntes chegam a mais (m)
    acoes: () => criarAcoes(chamas_, KITS.chamas),
    conjuntos: {
      Chamas: chamas(),
      Obsidiana: chamas({ pele: '#35333c', rosto: '#7a7482', junta: '#3a2f33', energia: '#ff4a1c', acabamento: 'polido', topo: ['chifres'], ombreiras: ['obsidiana'], placas: ['obsidiana'], cinturao: ['cranio'], aura: ['estilhacos', '#3d3846'] }),
      Vulcão: chamas({ pele: '#5a4038', rosto: '#8a5a48', junta: '#5a1f1a', energia: '#ff9416', ombreiras: ['vulcao'], dorso: ['chamines'], correntes: ['rubro'], tanga: ['elos'], aura: ['brasas'], provoca: 'peito' }),
      Solar: chamas({ pele: '#7a6a52', rosto: '#b08a4c', junta: '#7a5a3a', energia: '#ffdc5e', acabamento: 'polido', topo: ['halo'], ombreiras: ['placas', '#b08a4c'], cinturao: ['sol'], tanga: ['labaredas'], placas: ['laminas', '#8a6a3a'], aura: ['brilho'], vitoria: 'punho' }),
      'Fogo-Fátuo': chamas({ pele: '#4a5262', rosto: '#8a96ae', junta: '#2c3a4a', energia: '#4ab4ff', topo: ['carneiro'], dorso: ['asas'], correntes: ['grilhoes'], tanga: ['labaredas', '#1f3350'], aura: ['fatuo'] }),
      Cinzas: chamas({ pele: '#a49a8c', rosto: '#c4b8a4', junta: '#7a6a50', energia: '#ff9a4a', topo: ['coroa', '#6b6462'], dorso: ['ancora'], correntes: ['amuletos'], cinturao: ['correntes'], aura: ['cinza'], provoca: 'pescoco' }),
      Profano: chamas({ pele: '#40344a', rosto: '#7a6590', junta: '#3a2a4a', energia: '#c45cff', topo: ['chifres', '#1d1626'], ombreiras: ['placas'], cinturao: ['cranio'], tanga: ['labaredas', '#3a1a4a'], placas: ['obsidiana'], correntes: ['rubro'], aura: ['runas'] }),
    },
    fixos: ['crista'], // o cabelo é o fogo dele: dá para mudar a cor, não para apagar
    rival: { ...chamas({ pele: '#4a4a56', rosto: '#8a8ea0', junta: '#4a4458', energia: '#4ab4ff' }), contra: QUENTE },
    abas: { pele: 'Rocha', rosto: 'Bordas', junta: 'Couro', energia: 'Fogo', crista: 'Cabelo', ombreiras: 'Ombreiras', correntes: 'Correntes', cinturao: 'Cinto', tanga: 'Tabardo', placas: 'Saiote' },
    paletas: {
      pele: ['#56504f', '#3a3739', '#2b2a30', '#5a4038', '#6e6a68', '#a49a8c', '#3c4a4a', '#4a4a56'], rosto: ['#8f8a88', '#6b6462', '#b08a4c', '#8a5a48', '#c4b8a4', '#8a8ea0', '#7f9a90', '#5a4a58'], junta: ['#704a36', '#4a3328', '#2f2a2c', '#5a1f1a', '#7a6a50', '#4a4458'],
      energia: ['#ff7a1e', '#ff4a1c', '#ffb02e', '#4ab4ff', '#6dff8a', '#c45cff', '#ff5ca0', '#ffffff'],
      ...Object.fromEntries(['tanga', 'placas'].map((s) => [s, ['#704a36', '#4a3328', '#5a1f1a', '#2f2a2c', '#6a5a40', '#2c3a4a', '#3a2a4a', '#8a7a64']])),
      '': ['#56504f', '#8f8a88', '#3a3739', '#b08a4c', '#704a36', '#8a5a48', '#2b2a30'],
    },
  },
  eclipse: { // o fogo do Chamas sem a pressa dele: não persegue, cerca. Quem foge dele foge por cima da brasa
    skinDe: 'chamas', traje: 'Eclipse', nome: 'Arauto do Eclipse', apelido: 'Eclipse Solar', tipo: 'Zona de Brasa · Cerco',
    passiva: ['Brasa Latente', 'os golpes pesados e as esquivas deixam zonas de brasa no chão por 5 s, até 3 de uma vez. Quem recua, pula ou usa a esquiva em cima de uma delas a detona: um pilar solar interrompe a fuga, fere e atrasa. O halo brilha mais a cada zona.'],
    ativa: ['Colapso Solar', 'ergue o eclipse do peito acima da cabeça, e o sol negro puxa tudo o que estiver a até 10 metros: o rival é arrastado para debaixo dele, junto com as zonas. Então o sol cai e estoura em volta, num pilar de fogo de 3,4 metros de raio: 760 de dano, mais 22% por zona, até 1.260. Defender segura metade do puxão; só a esquiva escapa dele. Depois do sexto quadro nada o interrompe. Recarrega em 15 s.'],
    efeitos: ['colapso'], carga: ['#ff7a1e', '#ffc53a', '#d9a441'], brilho: ['#e8380c', '#ff7a1e', '#ffe0a0'], vida: 10100, mitiga: 0.135, custoH: 33, esperaH: 15, escala: [1, 0.86, 0.74, 0.62, 0.5, 0.34], cancela: { SS: 'habilidade' }, velocidade: 0.98, armadura: false, raio: 0.72, alcance: 0.1,
    brasaLatente: { max: 3, dura: 5, arma: 0.25, espera: 0.4, passo: 1, dano: 260, lento: 0.6, lerdo: 1.1, esquiva: 0.85, apara: 1, castigo: 130 }, // zonas; segundos no chão, até armar e entre uma detonação e outra; velocidade (m/s) de quem recua que já a detona; dano; quanto e por quantos segundos atrasa; raio da que a esquiva e o aparo deixam; dano do aparo
    colapso: { junta: 34, cai: 7, puxao: 10, raio: 3.4, maisRaio: 0.3, porZona: 0.22, puxa: 11, alto: 3.1, frente: 1.9, lanca: 7.5, empurra: 6, mais: 2 }, // quadros em que o sol puxa e em que ele cai; metros de onde ele puxa, do estouro e a mais por zona; parte do dano a mais por zona; velocidade do puxão (m/s); altura do sol e distância à frente; impulso para cima; empurrão, e a mais por zona
    terror: { nome: 'Coroação do Sol Negro', cena: 'coroacao', cam: { r: 10.6, y: 0.6, mira: 3.1 }, crava: 0.5, cresce: 0.3, abre: 2.7, solta: 3.9, energia: 34, raio: 9, dura: 4.5, lento: 0.72, fraco: 0.85 }, // a provocação, como a do Laminar Lord
    estilo: 'eclipse', guarda: { com: 'orbe', reduz: 0.74, sobe: 6, aparo: 6, folga: 11, cor: BRASA.sol }, esquiva: { quadros: 22, dist: 4.1, livre: 11, encara: true, efeito: 'cinza' }, agarra: 'eclipse', braco: 1.2,
    acoes: () => criarAcoes(eclipse_, KITS.eclipse),
    conjuntos: {
      Eclipse: eclipse(),
      'Lua de Sangue': eclipse({ pele: '#2a2226', rosto: '#b8742e', junta: '#5a0e16', energia: '#ff3a24', halo: ['lua', '#c8502e'], ombreira: ['lamina'], faixa: ['estola', '#7a1018'], tassetas: ['penas'], aura: ['brasas'] }),
      'Rei Sol': eclipse({ pele: '#6a5640', rosto: '#f0c860', junta: '#8a5a24', energia: '#ffc24a', acabamento: 'polido', halo: ['lancas'], ombreira: ['sois'], cinto: ['mascara'], joelheira: ['sol'], faixa: ['estola', '#e8dcc0'], aura: ['brilho'] }),
      'Coroa Fria': eclipse({ pele: '#2e3444', rosto: '#c4ccd8', junta: '#24406a', energia: '#4ab4ff', halo: ['lua'], bracal: ['garras'], joelheira: ['sol'], tassetas: ['penas'], aura: ['fatuo'] }),
      Templo: eclipse({ pele: '#4a4a40', rosto: '#b88a3e', junta: '#7a4a1e', energia: '#ff9a2e', costas: ['incensarios'], argola: ['serpente'], faixa: ['estola', '#a8501e'], cinto: ['mascara'], bracal: ['grilhoes'], aura: ['cinza'] }),
      'Sol Negro': eclipse({ pele: '#1d1a20', rosto: '#6a5a7a', junta: '#2a1a3a', energia: '#c45cff', acabamento: 'polido', halo: ['lancas'], ombreira: ['lamina'], bracal: ['garras'], argola: ['serpente'], tassetas: ['penas'], aura: ['estilhacos', '#3d3050'] }),
      Marfim: eclipse({ pele: '#c8bca4', rosto: '#c08a3a', junta: '#7a1f24', energia: '#ff7a1e', ombreira: ['sois'], costas: ['incensarios'], joelheira: ['sol'], bracal: ['grilhoes'] }),
    },
    fixos: ['coroa', 'eclipse'], // o fogo da cabeça e o sol do peito são ele: mudam de cor, não saem
    rival: { ...eclipse({ pele: '#2e3444', rosto: '#c4ccd8', junta: '#24406a', energia: '#4ab4ff' }), contra: QUENTE },
    abas: { pele: 'Basalto', rosto: 'Ouro', junta: 'Pano', energia: 'Fogo', coroa: 'Coroa', eclipse: 'Eclipse', halo: 'Halo', ombreira: 'Ombros', argola: 'Argola', bracal: 'Braçais', cinto: 'Cinto', faixa: 'Faixa', tassetas: 'Quadril', joelheira: 'Joelhos', costas: 'Costas' },
    paletas: {
      pele: ['#3a3035', '#1d1a20', '#2e3444', '#6a5640', '#4a4a40', '#c8bca4', '#2a2226', '#54484a'], rosto: ['#d9a441', '#f0c860', '#c4ccd8', '#b8742e', '#b88a3e', '#c08a3a', '#6a5a7a', '#8a8078'], junta: ['#8e1c22', '#5a0e16', '#24406a', '#8a5a24', '#2a1a3a', '#1f4a3a', '#e8dcc0', '#2a2830'],
      energia: ['#ff7a1e', '#ff3a24', '#ffc24a', '#4ab4ff', '#6dff8a', '#c45cff', '#ff5ca0', '#ffffff'], '': ['#d9a441', '#3a3035', '#8e1c22', '#c4ccd8', '#b8742e', '#24406a', '#e8dcc0', '#1d1a20'],
    },
  },
  arauto: { // o raio do Trovão nas mãos de um técnico: menos força, mais hora certa
    skinDe: 'trovao', traje: 'Tempestade', nome: 'Arauto', apelido: 'Da Tempestade', tipo: 'Pressão · Contra-ataque',
    passiva: ['Capacitor', 'escapar de um golpe na esquiva guarda 1 carga; bloqueio perfeito guarda 2, até 3. Cada ataque só rende uma vez, e esquivar do nada não rende. As bobinas dos dois braços acendem do pulso ao cotovelo.'],
    ativa: ['Curto-Circuito', 'avança em linha reta, atravessa projéteis e descarrega tudo num soco: 620, 830, 1040 ou 1250 de dano, conforme as cargas. Interrompido antes de arrancar, ele não perde nada.'],
    efeitos: ['curto'], carga: ['#3d90ff', '#7a6cff', '#e8f4ff'], brilho: ['#3d90ff', '#9a7cff', '#ffffff'], vida: 10400, mitiga: 0.125, custoH: 30, escala: [1, 0.86, 0.74, 0.62, 0.5, 0.34], cancela: { SS: 'habilidade' }, velocidade: 1.08, armadura: false, raio: 0.66, alcance: 0.06,
    capacitor: { max: 3, esquiva: 1, apara: 2, trava: 16 }, // cargas; quanto a esquiva e o aparo rendem; quadros que o atacante fica travado no aparo
    curto: { gasta: 5, ate: 11, alcance: 5.2, danos: [620, 830, 1040, 1250] }, // quadro em que as cargas são gastas e o avanço começa; quadro em que ele acaba; metros; dano por carga
    terror: { nome: 'Para-Raios Vivo', cena: 'pararaios', cam: { r: 10.6, y: 0.6, mira: 3.1 }, crava: 0.86, cresce: 0.25, abre: 1.5, solta: 2.8, energia: 34, raio: 9, dura: 4.5, lento: 0.72, fraco: 0.85 }, // a provocação, como a do Laminar Lord
    estilo: 'tempestade', guarda: { com: 'intercepta', reduz: 0.8, sobe: 5, aparo: 4, folga: 12, cor: '#6aa8ff' }, esquiva: { quadros: 18, dist: 3.6, livre: 11, encara: true, efeito: 'arco' }, agarra: 'suprema', braco: 0.55,
    acoes: () => criarAcoes(arauto_, KITS.arauto),
    conjuntos: {
      Tempestade: arauto(),
      Cobalto: arauto({ topo: ['penacho', null], costas: ['asas', null], pele: '#26344a', rosto: '#a8b4c4', junta: '#1f3a8a', energia: '#5ac8ff' }),
      Tesla: arauto({ ombreira: ['tesla', '#e0a050'], topo: ['chifres', null], pele: '#2f2a38', rosto: '#e0a050', junta: '#5a1f7a', energia: '#c86aff' }),
      'Fio de Ouro': arauto({ topo: ['crescente', '#e8c05a'], ombreira: ['sode', '#7a1f24'], pele: '#4a4238', rosto: '#e8c05a', junta: '#7a1f24', energia: '#ffd23a', acabamento: 'polido' }),
      Pátina: arauto({ costas: ['tambores', '#5aa08a'], cachecol: ['shimenawa', null], pele: '#34403c', rosto: '#5aa08a', junta: '#2a4a5a', energia: '#5cffc8', pintura: ['desgaste', '#c8703a'] }),
      'Curto Vermelho': arauto({ topo: ['chifres', '#3a2a30'], costas: ['asas', '#ff4a4a'], pele: '#28242c', rosto: '#8a4a3a', junta: '#6a1020', energia: '#ff4a4a' }),
      Cerâmica: arauto({ cachecol: ['shimenawa', null], faixa: ['obi', null], costas: ['tambores', null], ombreira: ['sode', '#c8c4ba'], pele: '#c8c4ba', rosto: '#b87a4a', junta: '#3a2884', energia: '#3d90ff' }),
    },
    rival: { ...arauto({ pele: '#3a2a26', rosto: '#c88a4a', junta: '#7a2a14', energia: '#ff9a2e' }), contra: QUENTE },
    abas: { pele: 'Aço', rosto: 'Cobre', junta: 'Pano', energia: 'Raio', cachecol: 'Cachecol', ombreira: 'Ombros', bracal: 'Manoplas', faixa: 'Faixa', costas: 'Costas', grevas: 'Pernas' },
    paletas: {
      pele: ['#312f40', '#26344a', '#4a4238', '#34403c', '#28242c', '#c8c4ba', '#3a2a26', '#505967'], rosto: ['#d67a3e', '#e8c05a', '#a8b4c4', '#e0a050', '#5aa08a', '#8a4a3a', '#b87a4a', '#6a6478'], junta: ['#3a2884', '#1f3a8a', '#5a1f7a', '#7a1f24', '#2a4a5a', '#6a1020', '#1f4a3a', '#2a2830'],
      energia: ['#3d90ff', '#5ac8ff', '#c86aff', '#ffd23a', '#5cffc8', '#ff4a4a', '#ff9a2e', '#ffffff'], '': ['#3a2884', '#d67a3e', '#312f40', '#1f3a8a', '#7a1f24', '#e8c05a', '#2a4a5a', '#c8c4ba'],
    },
  },
  almas: { // três donos para o mesmo corpo. Cada alma tem o seu corpo, os seus golpes e a sua passiva, e só vale a de quem está no controle
    skinDe: 'sombra', traje: 'Três Almas', nome: 'Arauto das Sombras', apelido: 'Múltiplas Almas', tipo: 'Três Almas · Sombra',
    passiva: ['Três Almas', 'a tecla E (ou o botão Troca) muda a alma no controle, até no fim de um golpe ou de uma esquiva, e só vale a passiva dela. Fluxo, Cadência Lunar: golpes em círculo juntam até 3 de Harmonia, que apressa a esquiva e a guarda e engole projéteis fracos. Impacto, Peso da Sombra: chutes e golpes fortes esmagam 25% mais a guarda, doem 12% mais em quem está armando um golpe, e ele mal é empurrado. Sombra, Rastro Espectral: cada esquiva certeira adianta a Convocação em 0,8 s e nenhum projétil o pega no meio do passo.'],
    ativa: ['Convocação de Almas', 'duas almas saem do corpo e lutam como quem está no controle. As do Fluxo rodeiam o rival e repetem o terceiro golpe da sequência; as do Impacto avançam com joelhada e cruzado; as da Sombra vão para as costas dele, e apertar de novo troca de lugar com a mais próxima, de graça. Golpes do rival as desfazem, e elas só obedecem à alma que as chamou.'],
    efeitos: ['convoca'], convoca: { fluxo: { dura: 6, vidas: 2, espera: 99, eco: 0.3 }, impacto: { dura: 5.5, vidas: 3, espera: 1.7, dano: 185, resiste: 0.2 }, sombra: { dura: 6.5, vidas: 1, espera: 1.9, dano: 125, troca: 2 } }, carga: [COR.abismo, COR.eter], brilho: [COR.abismo, COR.eter, '#efe2ff'], vida: 10250, mitiga: 0.13, custoH: 33, esperaH: 12, escala: [1, 0.86, 0.73, 0.61, 0.49, 0.33], cancela: { SS: 'esquiva' }, armadura: false, raio: 0.7,
    posturas: [
      { postura: 'Fluxo', kit: 'almas', velocidade: 1.04, alcance: 0, mitiga: 0.13, agarra: 'seda', propria: 'Cadência Lunar', harmonia: { max: 3, dura: 6 } }, // DEF 78
      { postura: 'Impacto', kit: 'almas_impacto', velocidade: 0.98, alcance: 0, mitiga: 0.16, agarra: 'demolicao', propria: 'Peso da Sombra', esmaga: { chip: 1.25, contra: 1.12, empurra: 0.7 } }, // DEF 84
      { postura: 'Sombra', kit: 'almas_umbra', velocidade: 1.16, alcance: 0, mitiga: 0.08, agarra: 'abraco', propria: 'Rastro Espectral', rastro: { corta: 0.8 } }, // DEF 68
    ],
    troca: { espera: 84, embalo: 0.1, janela: 0.5, brinde: 10 },
    terror: { nome: 'As Três Vozes', cena: 'vozes', cam: { r: 10.8, y: 0.6, mira: 3.1 }, crava: 0.42, cresce: 0.3, abre: 1.5, solta: 3.85, energia: 34, raio: 9, dura: 4.5, lento: 0.72, fraco: 0.85 },
    estilo: 'sombra', velocidade: 1.04, alcance: 0, guarda: { com: 'manopla', reduz: 0.72, sobe: 6, aparo: 6, folga: 11, cor: COR.eter }, esquiva: { quadros: 22, dist: 4.2, livre: 12, efeito: 'veu' }, agarra: 'seda', braco: 0.2,
    acoes: () => Object.assign(criarAcoes(fluxo, KITS.almas), { posturas: [null, criarAcoes(impacto, KITS.almas_impacto), criarAcoes(umbra, KITS.almas_umbra)] }),
    conjuntos: {
      Almas: almas(),
      'Lua de Osso': almas({ pele: '#332e36', rosto: '#ece2d2', junta: '#5a2a86', energia: '#c79bff', topo: ['diadema'], ombreira: ['luas'], manto: ['contas'], cinto: ['fases'], bracal: ['rosario'], joelheira: ['minguante'], aura: ['runas'] }),
      Exorcista: almas({ pele: '#2c2a30', rosto: '#ddd2bc', junta: '#a02a34', energia: '#ff5a4a', saiote: ['selos'], bracal: ['rosario'], cordao: ['borlas'], manto: ['contas'], costas: ['fogos'], topo: ['diadema'] }),
      Corvo: almas({ pele: '#25232c', rosto: '#8f8a9a', junta: '#3a2f6a', energia: '#8f7bff', manto: ['penas'], topo: ['chifres'], ombreira: ['cacos'], bracal: ['foices'], saiote: ['escamas'], aura: ['cinza'] }),
      'Eclipse Frio': almas({ pele: '#28323c', rosto: '#c4d4dc', junta: '#1f5a7a', energia: '#54e0ff', ombreira: ['luas'], cinto: ['fases'], cordao: ['lanterna'], saiote: ['escamas'], joelheira: ['minguante'], bracal: ['foices'], aura: ['fatuo'] }),
      'Templo de Jade': almas({ pele: '#2c3832', rosto: '#dfe2c8', junta: '#2a6a4a', energia: '#5cffb0', manto: ['contas'], cordao: ['borlas'], saiote: ['selos'], cinto: ['fases'], costas: ['fogos'], topo: ['diadema'] }),
      'Rei dos Mortos': almas({ pele: '#3a3024', rosto: '#e0b862', junta: '#5a1f2a', energia: '#ffc24a', acabamento: 'polido', topo: ['chifres'], ombreira: ['luas'], manto: ['penas', '#2a1c1e'], cinto: ['fases'], saiote: ['escamas', '#6a4a24'], joelheira: ['minguante'], cordao: ['lanterna', '#7a5a2a'], aura: ['brilho'] }),
    },
    rival: { ...almas({ pele: '#4a3834', rosto: '#e0c8a0', junta: '#8a3a1e', energia: '#ff8a3a' }), contra: QUENTE },
    abas: { pele: 'Tecido', rosto: 'Marfim', junta: 'Seda', energia: 'Almas', ombreira: 'Ombros', manto: 'Manto', cinto: 'Cinto', cordao: 'Cordão', saiote: 'Saiote', bracal: 'Braçais', joelheira: 'Joelhos', topo: 'Capuz', costas: 'Costas' },
    paletas: {
      pele: ['#3a363e', '#25232c', '#332e36', '#28323c', '#2c3832', '#3a3024', '#4a3834', '#5a5866'], rosto: ['#d6cbc6', '#ece2d2', '#c4d4dc', '#dfe2c8', '#e0b862', '#8f8a9a', '#b0897a', '#ddd2bc'], junta: ['#76349e', '#5a2a86', '#3a2f6a', '#1f5a7a', '#2a6a4a', '#a02a34', '#5a1f2a', '#8a3a1e'],
      energia: ['#b44cff', '#c79bff', '#8f7bff', '#54e0ff', '#5cffb0', '#ffc24a', '#ff5a4a', '#ffffff'], '': ['#d6cbc6', '#4a4658', '#221d2e', '#76349e', '#e0b862', '#c4d4dc', '#a02a34', '#e6dccb'],
    },
  },
  sombra: {
    traje: 'Manto', nome: 'Sombra', apelido: 'Guerreiro das Sombras', tipo: 'Versátil · Sombra',
    passiva: ['Arsenal das Sombras', 'a tecla E (ou o botão Troca) muda de arma na hora, até no fim de um golpe, e a sequência continua com a arma nova. Trocar no meio de um combo deixa o próximo golpe 10% mais rápido.'],
    ativa: ['Arsenal do Abismo', 'dois socos e um estouro de magia, investida de escudo com corte que sobe, e o machado gigante que racha o chão: as três armas em um golpe só. Depois que arma, nada o interrompe. Custa 60 de energia.'],
    efeitos: ['arsenal'], carga: [COR.abismo, COR.eter], brilho: [COR.abismo, COR.eter, '#efe2ff'], vida: 10400, mitiga: 0.13, custoH: 60, escala: [1, 0.86, 0.74, 0.62, 0.5, 0.32], cancela: { SS: 'esquiva' }, armadura: false, raio: 0.7,
    // As três posturas do manto. O que está aqui passa por cima do que vale para ele inteiro. `haste`: o quanto a arma chega além do punho; `voz`: o som dos golpes com a arma e com o corpo
    posturas: [
      { postura: 'Punhos', kit: 'sombra', velocidade: 1.18, alcance: 0, voz: { corpo: 'punhoVeu' } },
      { postura: 'Espada', kit: 'sombra_espada', velocidade: 1.02, alcance: 0.1, haste: 0.55, mitiga: 0.17, voz: { haste: 'espada', corpo: 'chute' }, guarda: { reduz: 0.955, folga: 14, sobe: 5 } },
      { postura: 'Machado', kit: 'sombra_machado', velocidade: 0.9, alcance: 0.1, haste: 1.05, voz: { haste: 'machado', corpo: 'chute' } },
    ],
    troca: { espera: 18, embalo: 0.1, janela: 0.5, brinde: 10 }, // quadros até poder trocar de novo; velocidade a mais do primeiro golpe quando a troca é no combo; segundos depois do aparo em que a troca é de graça, e os quadros de vantagem que ela rende
    arsenal: { socos: [0, 9], estouro: 20, escudo: 37, corte: 48, machado: 76, alcance: 5.2, raio: 3, parte: [0.09, 0.09, 0.18, 0.16, 0.18, 0.3], gigante: 1.75 }, // quadros de cada impacto, contados do fim da preparação; até onde ele persegue (m); raio das rachaduras; parte do dano de cada um; tamanho do machado
    terror: { nome: 'A Outra Metade', cena: 'vulto', cam: { r: 10.4, y: 0.6, mira: 2.95 }, crava: 0.42, cresce: 0.3, abre: 1.5, solta: 3.3, energia: 34, raio: 9, dura: 4.5, lento: 0.72, fraco: 0.85 }, // a provocação, como a do Laminar Lord
    estilo: 'sombra', velocidade: 1.18, alcance: 0, guarda: { com: 'veu', reduz: 0.944, sobe: 6, aparo: 6, folga: 11, cor: COR.eter, rende: 10 }, esquiva: { quadros: 17, dist: 4.2, livre: 11, efeito: 'veu' }, agarra: 'veu', braco: 0.5, // `rende`: energia que o aparo devolve
    acoes: () => Object.assign(criarAcoes(sombra_, KITS.sombra), { posturas: [null, criarAcoes(sombraEspada_, KITS.sombra_espada), criarAcoes(sombraMachado_, KITS.sombra_machado)] }),
    fixos: ['capuz', 'espada', 'escudo', 'machado'], // o capuz carrega os adornos da cabeça, e as armas são moldadas por ele: dá para trocar a forma e a cor, não para tirar
    conjuntos: {
      Sombra: sombra(),
      Obsidiana: sombra({ pele: '#23262e', rosto: '#4d5566', junta: '#1c1e26', energia: '#7a5cff', pano: '#15171f', carne: '#8f9db4', acabamento: 'polido', topo: ['aureola'], dorso: ['laminas'], ombreiras: ['cristais'], cinturao: ['lanterna'], espada: ['estilhaco'], escudo: ['esquife'], machado: ['cristal'], aura: ['estilhacos'] }),
      Marfim: sombra({ pele: '#a29c92', rosto: '#7d7466', junta: '#4a443c', energia: '#ffb648', pano: '#6b5a48', carne: '#f2ead8', topo: ['coroa', '#b08a4c'], flanco: ['correntes', '#b08a4c'], ombreiras: ['cranios', '#b08a4c'], cinturao: ['caveira'], joelheiras: ['cranio'], machado: ['foice'], provoca: 'peito' }),
      Carmesim: sombra({ pele: '#3a2a30', rosto: '#8f7076', junta: '#241a1f', energia: '#ff3f5a', pano: '#4a1420', carne: '#f0d8d4', topo: ['chifres'], dorso: ['foices'], cinturao: ['caveira'], tabardo: ['tiras'], joelheiras: ['laminas'], espada: ['lua'], machado: ['foice'], aura: ['brasas'] }),
      Abissal: sombra({ pele: '#24404a', rosto: '#7fa0a6', junta: '#18272e', energia: '#3fe6d0', pano: '#123038', carne: '#c8f0ea', topo: ['veuPrata'], cinturao: ['lanterna'], tabardo: ['tiras'], ombreiras: ['cristais'], escudo: ['eclipse'], espada: ['lua'], aura: ['raios'] }),
      Ouro: sombra({ pele: '#3b352c', rosto: '#b8924e', junta: '#29231c', energia: '#ffd24a', pano: '#2a2418', carne: '#f4dfae', topo: ['coroa'], dorso: ['manto'], escudo: ['eclipse'], joelheiras: ['laminas'], tabardo: ['penduricalhos', '#8a6a34'], acabamento: 'polido', vitoria: 'bracos' }),
      Espectro: sombra({ pele: '#5a6580', rosto: '#b4c0d8', junta: '#3a4258', energia: '#7ac8ff', pano: '#3a4766', carne: '#eaf4ff', acabamento: 'perolado', dorso: ['asas'], topo: ['veuPrata'], espada: ['estilhaco'], machado: ['cristal'], escudo: ['eclipse'], tabardo: ['penduricalhos'], aura: ['runas'] }),
    },
    rival: { ...sombra({ pele: '#4a3834', rosto: '#a07a54', junta: '#2c2220', energia: '#ff8a3a', pano: '#4a2018', carne: '#f0dcc0', ombreiras: ['penas'], flanco: ['corvo'], cinturao: ['caveira'], tabardo: ['penduricalhos'], machado: ['foice'] }), contra: QUENTE },
    abas: { pele: 'Aço', rosto: 'Bordas', junta: 'Couro', energia: 'Sombra', pano: 'Pano', carne: 'Máscara', capuz: 'Capuz', ombreiras: 'Ombreiras', tabardo: 'Tabardo', saiote: 'Saiote', cinturao: 'Cinto', placas: 'Tassetas', joelheiras: 'Joelhos', espada: 'Espada', escudo: 'Escudo', machado: 'Machado' },
    paletas: {
      pele: ['#343d4b', '#23262e', '#3a2a30', '#24404a', '#3b352c', '#5a6580', '#a29c92', '#4a3834'], rosto: ['#8494a8', '#4d5566', '#b8924e', '#8f7076', '#7fa0a6', '#b4c0d8', '#a07a54', '#7d7466'], junta: ['#282c37', '#1c1e26', '#241a1f', '#18272e', '#29231c', '#4a443c'],
      energia: ['#a850ff', '#7a5cff', '#ff4ad8', '#ff3f5a', '#ffb648', '#3fe6d0', '#7ac8ff', '#ffffff'], carne: ['#c6d8ec', '#f2ead8', '#8f9db4', '#f0d8d4', '#f4dfae', '#c8f0ea', '#3a3f4c', '#a08ac0'],
      ...Object.fromEntries(['pano', 'capuz', 'tabardo', 'saiote'].map((s) => [s, ['#1e2631', '#15171f', '#4a1420', '#123038', '#2a2418', '#3a4766', '#6b5a48', '#3a2060']])),
      '': ['#343d4b', '#8494a8', '#23262e', '#b8924e', '#a29c92', '#8f7076', '#3a2060'],
    },
  },
};
// Quem luta com mais de uma arma: cada postura é a natureza inteira com o que ela muda por cima
NATUREZAS.kaelen = kaelen({ vis, QUENTE }); // natureza-kaelen.js
NATUREZAS.vael = { // corpo próprio, sem variante: o duelista que nega
  nome: 'Vael', apelido: 'Senhor do Vazio', tipo: 'Vazio · Nega vida, bônus e habilidades',
  passiva: ['Negação Parcial', 'aperte a defesa no instante em que há algo para negar: ele se livra de um efeito ruim, tira um bônus do rival ou cancela a habilidade que o rival está começando. A janela é de 0,16 segundo; acertou, espera 5 segundos. Errou, espera 1,4, mas a defesa vale igual. Às vezes, a cada segundo, ele nega sozinho.'],
  ativa: ['Ruptura de Teto', 'puxa uma corrente do céu, fere e fecha um cadeado em cima da vida que o rival tem naquele instante. Até o fim do round, cura nenhuma passa dali. Usar de novo tranca mais embaixo. O dano é 10% menor que o de uma habilidade comum.'],
  efeitos: ['ruptura'], carga: ['#c6cfdb', '#ff2a1e'], vida: 9800, mitiga: 0.105, escala: [1, 0.9, 0.78, 0.66, 0.54, 0.4], custoH: 45, esperaH: 9, velocidade: 0.98, armadura: false, raio: 0.6, alcance: 0.12,
  nega: { janela: 0.16, espera: 5, erra: 1.4, chance: 0.08, cada: 1, interna: 15 }, // segundos: a janela da defesa, a espera ao acertar e ao errar; o acaso: chance a cada `cada` s, e quanto ele descansa depois
  ruptura: { alcance: 13 }, // até onde a corrente alcança (m); o dano (900) está em ./golpes.js
  desdem: { espera: 2.8, longe: 2.4, caiu: ['desdem_gravata', 'desdem_levanta', 'desdem_unhas'], tedio: ['desdem_unhas', 'desdem_gravata'], ofendido: ['desdem_gravata'] },
  terror: { nome: 'Teto Baixo', cena: 'teto', cam: { r: 9.6, y: 0.8, mira: 2.6 }, crava: 0.02, cresce: 0.02, abre: 2.02, solta: 3.9, energia: 34, raio: 9, dura: 4.5, lento: 0.74, fraco: 0.85 },
  estilo: 'vazio', guarda: { com: 'palma', reduz: 0.7, sobe: 5, aparo: 7, folga: 12, rende: 16, cor: '#ff3a2a' }, esquiva: { quadros: 21, dist: 3.7, livre: 13, encara: true, efeito: 'vazio' }, agarra: 'colapsa',
  acoes: () => criarAcoes(vael_, KITS.vael),
  conjuntos: {
    'Senhor do Vazio': vael(),
    'Meia-Noite': vael({ pele: '#1c2036', rosto: '#c9d0dc', carne: '#cfd8ea', energia: '#5ab4ff', brincos: ['luas'], ombreira: ['dragonas'], broche: ['olho'], colar: ['tres'] }),
    'Vinho Velho': vael({ pele: '#3d1620', rosto: '#d2c4b8', carne: '#ece2d6', energia: '#ff5a3a', corrente: ['relogio'], colar: ['chave'], broche: ['cadeado'] }),
    Carcereiro: vael({ pele: '#2b2a30', rosto: '#c4bfbc', carne: '#d5d3d8', energia: '#ffb23a', brincos: ['chaves'], corrente: ['chaveiro'], costas: ['xis'], punhos: ['grilhoes'], cinto: ['fecho'], joelheira: ['estrela'] }),
    'Marfim e Ferro': vael({ pele: '#b9b1a2', rosto: '#dcd4c6', carne: '#2a2730', energia: '#ff2a1e', ombreira: ['dragonas', '#c9963c'], topo: ['diadema', '#c9963c'], cinto: ['fecho'] }),
    'Cinza de Luto': vael({ pele: '#4c4a50', rosto: '#bdb8b6', carne: '#d5d3d8', energia: '#c9a0ff', topo: ['chifres'], punhos: ['renda'], brincos: ['luas'] }),
    'Verde Absinto': vael({ pele: '#1e2f28', rosto: '#cfcab8', carne: '#e6e6d6', energia: '#8dff5a', corrente: ['relogio'], broche: ['olho', '#c9963c'], punhos: ['renda', '#c9963c'] }),
    'Cadeado de Ouro': vael({ pele: '#1b191c', rosto: '#e0cfa2', carne: '#f0e3bd', energia: '#ffc65a', acabamento: 'polido', ombreira: ['estrelas', '#c9963c'], topo: ['diadema', '#d8a94e'], colar: ['chave'], costas: ['xis', '#c9963c'], joelheira: ['estrela', '#c9963c'], cinto: ['fecho'] }),
  },
  rival: { ...vael({ pele: '#2a1a1e', rosto: '#bfb4ae', carne: '#c9c2c4', energia: '#ff6a2a' }), contra: QUENTE },
  fixos: ['cabelo'], sem: { cabelo: 'Careca' }, // no sorteio e nos conjuntos vai sempre com a juba; careca, só se a pessoa escolher
  abas: { pele: 'Casaco', rosto: 'Osso', junta: 'Pele', energia: 'Olho', carne: 'Juba', cabelo: 'Cabelo', brincos: 'Brincos', broche: 'Broche', colar: 'Colar', casaco: 'Barra do casaco', corrente: 'Corrente', aneis: 'Anéis', topo: 'Cabeça', ombreira: 'Ombros', punhos: 'Punhos', cinto: 'Cinto', costas: 'Peito e costas', joelheira: 'Joelhos' },
  paletas: {
    pele: ['#232023', '#1c2036', '#3d1620', '#b9b1a2', '#4c4a50', '#1e2f28', '#1b191c', '#2f2a44'], rosto: ['#cfc8c4', '#c9d0dc', '#d2c4b8', '#dcd4c6', '#bdb8b6', '#e0cfa2', '#8f8a94'], junta: ['#4a342e', '#6b4a36', '#8a6248', '#b98a6a', '#d9b292', '#33262a', '#3a3f52'],
    energia: ['#ff2a1e', '#ff6a2a', '#ffc65a', '#5ab4ff', '#6fe6ff', '#c9a0ff', '#8dff5a', '#ffffff'], carne: ['#e2dfe1', '#cfd8ea', '#ece2d6', '#2a2730', '#d5d3d8', '#f0e3bd', '#a83a3a', '#6d6a8c'],
    '': ['#c9c5c8', '#8f8a94', '#d29a3c', '#4a342e', '#232023', '#5a1a20', '#2a3a6a'],
  },
};
for (const n of Object.values(NATUREZAS)) if (n.posturas) n.posturas = n.posturas.map((p, i) => tardia({ ...n, ...p, guarda: { ...n.guarda, ...p.guarda } }, () => n.acoes.posturas[i]));
/** Os golpes de cada um só são montados quando ele entra em cena: fazer os de todos atrasava a abertura do jogo. */
function tardia(n, faz) { return Object.defineProperty(n, 'acoes', { configurable: true, enumerable: false, get() { const a = faz(); if (a.posturas) a.posturas[0] = a; Object.defineProperty(n, 'acoes', { value: a, writable: true }); return a; } }); }
for (const n of Object.values(NATUREZAS)) tardia(n, n.acoes);
/** Corpos do elenco. Uma skin (`skinDe`) é o mesmo lutador com outra armadura e outra arma: tem golpes próprios e aparece como traje do corpo dela. */
export const CORPOS = Object.keys(NATUREZAS).filter((id) => !NATUREZAS[id].skinDe);
export const corpoDe = (id) => NATUREZAS[id].skinDe || id;
export const trajesDe = (id) => Object.keys(NATUREZAS).filter((x) => corpoDe(x) === corpoDe(id)).sort((a, b) => !!NATUREZAS[a].skinDe - !!NATUREZAS[b].skinDe); // o traje original vem primeiro
