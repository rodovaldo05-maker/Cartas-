// Sequências e números dos golpes de cada natureza, em quadros a 60 por segundo: preparação / impacto / retorno.
// O movimento de cada golpe (`anim`) está no arquivo do lutador, em animacoes/.

/** Um golpe: [animação, [S, A, R], dano, parada no impacto (quadros), folga ao acertar, folga ao ser defendido, efeitos].
 *  Efeitos: derruba, lanca (impulso para cima), parede (quica na borda), quebra (rompe a guarda), tonteia (segundos), empurra, recua, vapor. */
const g = (anim, saq, dano, hs, mais, menos, op = {}) => ({ anim, saq, dano, hs, mais, menos, ...op });
/** Sequências: S = soco, C = chute. Cada chave é o caminho até o golpe. H = habilidade em cadeia, A = agarrão. */
export const KITS = {
  original: {
    S: g('jab', [5, 5, 12], 5, 3, 4, -2), SS: g('cruzado', [6, 6, 16], 7, 4, 3, -3), SSS: g('uper', [10, 8, 23], 12, 6, 0, -8, { derruba: true }),
    SC: g('circular', [10, 7, 20], 10, 4, 3, -4), SSC: g('circular', [10, 7, 20], 10, 4, 3, -4), SCC: g('frontal', [10, 7, 22], 13, 6, 0, -8, { derruba: true }), SSCC: g('frontal', [10, 7, 22], 13, 6, 0, -8, { derruba: true }),
    C: g('circular', [10, 7, 20], 10, 4, 3, -4), CC: g('frontal', [10, 7, 22], 13, 6, 0, -8, { derruba: true }), CS: g('uper', [10, 8, 23], 12, 6, 0, -8, { derruba: true }),
    H: [g('habilidade', [30, 4, 26], 24, 8, 0, -10)], A: [7, 7, 16],
  },
  bruto: {
    S: g('cruzado', [14, 6, 24], 9, 6, 4, -6), SS: g('gancho', [12, 6, 26], 10, 6, 2, -8), SSS: g('marreta', [18, 8, 36], 17, 8, 0, -12, { derruba: true, tremor: 0.3 }), // Avalanche de Pedra
    SSC: g('coice', [16, 7, 32], 15, 8, 0, -10, { parede: true, empurra: 13 }), // Quebra-Costelas
    C: g('arrasto', [15, 6, 26], 10, 5, 3, -7, { alc: 0.1 }), CC: g('pisao', [18, 8, 34], 16, 8, 0, -12, { derruba: true, tremor: 0.32 }), // Fissura Baixa
    SC: g('joelhada', [13, 5, 24], 10, 5, 5, -5), SCS: g('ariete', [19, 8, 38], 18, 9, 0, -8, { quebra: true, derruba: true }), // Britadeira
    H: [g('habilidade', [24, 6, 34], 18, 8, 0, -10), g('habilidade2', [16, 8, 36], 14, 8, 0, -12, { custo: 14 })], A: [12, 6, 34],
  },
  septico: {
    S: g('rasgo', [7, 5, 16], 5, 3, 5, -2), SS: g('garraE', [8, 5, 18], 5, 3, 4, -3), SSS: g('foice', [10, 6, 20], 7, 4, 2, -5), SSSS: g('estocada', [14, 7, 28], 12, 6, 0, -9, { marcas: 2, derruba: true }), // Fúria Pestilenta
    SSC: g('ferrao', [11, 5, 22], 11, 5, 0, -6, { derruba: true, recua: 5 }), // Ferrão Dorsal
    C: g('raspa', [9, 5, 18], 7, 3, 3, -4), CS: g('rasgoSobe', [9, 5, 19], 7, 3, 4, -4), CSS: g('xis', [13, 6, 26], 11, 5, 0, -7, { tonteia: 0.75 }), // Bote Tóxico
    H: [g('habilidade', [18, 7, 24], 9, 4, 0, -8), g('habilidade2', [12, 5, 20], 3, 3, 0, -8, { custo: 10 }), g('habilidade3', [14, 6, 26], 10, 7, 0, -10, { custo: 14 })], A: [9, 6, 29],
  },
  vanguarda: {
    S: g('manopla', [9, 5, 16], 6, 4, 4, -2), SS: g('face', [10, 6, 18], 8, 5, 3, -3), SSS: g('empurrao', [13, 7, 24], 12, 6, 0, -6, { tonteia: 0.7, empurra: 5 }), // Falange de Aço
    SSC: g('bota', [12, 6, 24], 12, 6, 0, -6, { derruba: true, empurra: 12 }), // Quebra-Linha
    C: g('baixo', [10, 5, 18], 8, 3, 3, -4), CS: g('ombrada', [9, 5, 16], 8, 4, 4, -2), CSC: g('lateral', [14, 6, 26], 13, 6, 0, -8, { derruba: true }), // Avanço Marcial
    H: [g('habilidade', [14, 18, 18], 16, 6, 0, -8), g('habilidade2', [10, 6, 22], 6, 6, 0, -8, { custo: 10 })], A: [10, 8, 28],
  },
  imperial: { // Vanguarda com a lança: alcança mais e recupera mais devagar do que com o escudo
    S: g('manopla', [9, 4, 18], 6, 3, 3, -3), SS: g('face', [11, 6, 20], 8, 4, 2, -4), SSS: g('empurrao', [13, 7, 24], 11, 6, 0, -6, { tonteia: 0.7, empurra: 5 }), // Falange Imperial
    SSC: g('bota', [12, 6, 24], 12, 6, 0, -6, { derruba: true, empurra: 12 }), // Quebra-Linha
    C: g('baixo', [11, 5, 20], 8, 3, 2, -5), CS: g('ombrada', [9, 5, 17], 8, 4, 4, -3), CSC: g('lateral', [15, 6, 28], 14, 6, 0, -9, { derruba: true }), // Ceifa do Leão
    H: [g('habilidade', [14, 18, 18], 16, 6, 0, -8), g('habilidade2', [11, 6, 22], 6, 6, 0, -8, { custo: 10 })], A: [10, 8, 28],
  },
  laminar: {
    S: g('corteH', [5, 4, 11], 4, 2, 6, -1), SS: g('corteSobe', [6, 4, 12], 4, 2, 5, -2), SSS: g('corteX', [7, 5, 14], 6, 3, 4, -3), SSSS: g('corteDesce', [10, 6, 20], 11, 5, 0, -7, { derruba: true }), // Tempestade de Aço
    SSC: g('rasteira', [7, 4, 14], 6, 3, 4, -3), SSCC: g('calcanhar', [11, 6, 22], 10, 5, 0, -8, { lanca: 8.2 }), // Lâmina Giratória
    C: g('baixo', [7, 4, 14], 5, 2, 4, -2), CS: g('cruzado', [6, 4, 12], 6, 2, 5, -2), CSC: g('giro360', [9, 5, 18], 10, 4, 0, -5, { tonteia: 0.6 }), // Finta Letal
    H: [g('habilidade', [12, 14, 20], 13, 4, 0, -8), g('habilidade2', [8, 10, 16], 10, 4, 0, -8, { custo: 10 }), g('habilidade3', [10, 6, 24], 19, 7, 0, -10, { custo: 12 })], A: [8, 14, 18],
  },
  lobisomem: { // `garra`: só golpe de garra enche o Frenesi. `boca`: quanto a mandíbula abre, em graus
    S: g('rasgo', [5, 4, 12], 4, 2, 6, -1, { garra: true }), SS: g('rasgoCruzado', [6, 4, 13], 5, 2, 5, -2, { garra: true }), SSS: g('saltoX', [7, 5, 15], 7, 3, 4, -3, { garra: true, boca: 16 }), SSSS: g('mordida', [11, 6, 22], 12, 5, 0, -8, { garra: true, derruba: true, boca: 40 }), // Frenesi Lupino
    SSC: g('caudada', [9, 5, 19], 9, 4, 0, -7, { lanca: 7.4 }), // Chicote de Cauda
    C: g('patada', [7, 4, 15], 6, 2, 4, -2), CS: g('rasgoCurto', [6, 4, 12], 5, 2, 5, -2, { garra: true }), CSC: g('giro360', [10, 5, 20], 10, 4, 0, -6, { tonteia: 0.7 }), // Bote da Matilha
    H: [g('habilidade', [10, 14, 16], 12, 4, 6, -4, { garra: true, boca: 34 }), g('habilidade2', [8, 6, 16], 10, 3, 0, -6, { custo: 10 }), g('habilidade3', [12, 8, 22], 14, 6, 0, -10, { custo: 12, boca: 40 })], A: [8, 12, 20], danoA: 14,
  },
  automato: {
    S: g('pistao', [9, 5, 14], 6, 4, 5, -2), SS: g('soco2', [8, 5, 16], 7, 4, 4, -3, { bocal: 'Right' }), SSS: g('soco3', [12, 6, 22], 12, 6, 0, -7, { derruba: true, empurra: 11, vapor: true }), // Ciclo de Pistão
    SC: g('jatoPe', [10, 5, 16], 9, 4, 4, -3), SCS: g('soco3', [13, 6, 24], 12, 6, 0, -8, { lanca: 8.6, vapor: true }), // Válvula Dupla
    C: g('baixo', [10, 5, 16], 8, 3, 3, -4), CC: g('jatoPe', [11, 5, 18], 10, 4, 4, -2, { cancelaH: true }), // Caldeira em Fúria: emenda direto no jato
    H: [g('habilidade', [15, 17, 26], 14, 5, 0, -8), g('habilidade2', [8, 6, 18], 20, 7, 0, -10, { custo: 8 }), g('habilidade3', [10, 8, 20], 9, 5, 0, -8, { custo: 8 })], A: [10, 8, 30],
  },
};
/** Sequências com nome, na ordem em que aparecem na lista de golpes e nas provas de combo. H = habilidade. */
export const SEQUENCIAS = {
  original: [['SSS', 'Três Machadadas'], ['CC', 'Corta-Raiz'], ['CS', 'Broto Alto'], ['SCC', 'Galho Partido'], ['SSCC', 'Quatro Estações'], ['H', 'Raízes Vivas']],
  bruto: [['SSS', 'Avalanche de Pedra'], ['SSC', 'Quebra-Costelas'], ['CC', 'Fissura Baixa'], ['SCS', 'Britadeira'], ['HH', 'Impacto Terrestre']],
  septico: [['SSSS', 'Fúria Pestilenta'], ['SSC', 'Ferrão Dorsal'], ['CSS', 'Bote Tóxico'], ['HHH', 'Disparo de Lodo']],
  vanguarda: [['SSS', 'Falange de Aço'], ['SSC', 'Quebra-Linha'], ['CSC', 'Avanço Marcial'], ['HH', 'Investida de Escudo']],
  imperial: [['SSS', 'Falange Imperial'], ['SSC', 'Quebra-Linha'], ['CSC', 'Ceifa do Leão'], ['HH', 'Carga Imperial']],
  laminar: [['SSSS', 'Tempestade de Aço'], ['SSCC', 'Lâmina Giratória'], ['CSC', 'Finta Letal'], ['HHH', 'Dança Carmesim']],
  lobisomem: [['SSSS', 'Frenesi Lupino'], ['SSC', 'Chicote de Cauda'], ['CSC', 'Bote da Matilha'], ['HHH', 'Corrente do Abismo']],
  automato: [['SSS', 'Ciclo de Pistão'], ['SCS', 'Válvula Dupla'], ['CC', 'Caldeira em Fúria'], ['HHH', 'Jato Propulsor']],
};
/** Dano somado de uma sequência inteira. */
export const danoDe = (id, via) => { const k = KITS[id]; let s = 0; for (let i = 1; i <= via.length; i++) s += via[0] === 'H' ? k.H[i - 1].dano : k[via.slice(0, i)].dano; return s; };
/** Nome da ação de um caminho: 'SSC' → 'chute_SSC'. */
export const nomeDe = (via) => (via.at(-1) === 'S' ? 'soco_' : 'chute_') + via;
