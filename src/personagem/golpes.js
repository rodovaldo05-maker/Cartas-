// Sequências e números dos golpes de cada natureza, em quadros a 60 por segundo: preparação / impacto / retorno.
// O movimento de cada golpe (`anim`) está no arquivo do lutador, em animacoes/.

/** Um golpe: [animação, [S, A, R], dano, parada no impacto (quadros), folga ao acertar, folga ao ser defendido, efeitos].
 *  Efeitos: derruba, lanca (impulso para cima), parede (quica na borda), quebra (rompe a guarda), tonteia (segundos), empurra, recua, vapor. */
const g = (anim, saq, dano, hs, mais, menos, op = {}) => ({ anim, saq, dano, hs, mais, menos, ...op });
/** Sequências: S = soco, C = chute. Cada chave é o caminho até o golpe. H = habilidade em cadeia, A = agarrão. */
export const KITS = {
  original: {
    S: g('jab', [5, 5, 12], 205, 3, 4, -2), SS: g('cruzado', [6, 6, 16], 285, 4, 3, -3), SSS: g('uper', [10, 8, 23], 490, 6, 0, -8, { derruba: true }),
    SC: g('circular', [10, 7, 20], 410, 4, 3, -4), SSC: g('circular', [10, 7, 20], 410, 4, 3, -4), SCC: g('frontal', [10, 7, 22], 535, 6, 0, -8, { derruba: true }), SSCC: g('frontal', [10, 7, 22], 535, 6, 0, -8, { derruba: true }),
    C: g('circular', [10, 7, 20], 410, 4, 3, -4), CC: g('frontal', [10, 7, 22], 535, 6, 0, -8, { derruba: true }), CS: g('uper', [10, 8, 23], 490, 6, 0, -8, { derruba: true }),
    H: [g('habilidade', [30, 4, 26], 985, 8, 0, -10)], A: [7, 7, 16], danoA: 760,
  },
  bruto: {
    S: g('cruzado', [9, 5, 18], 310, 6, 4, -6), SS: g('gancho', [12, 6, 26], 345, 6, 2, -8), SSS: g('marreta', [18, 8, 36], 585, 8, 0, -12, { derruba: true }), // Avalanche de Pedra
    SSC: g('coice', [16, 7, 32], 515, 8, 0, -10, { parede: true, empurra: 13 }), // Quebra-Costelas
    C: g('arrasto', [15, 6, 26], 345, 5, 3, -7, { alc: 0.1 }), CC: g('pisao', [18, 8, 34], 550, 8, 0, -12, { derruba: true }), // Fissura Baixa
    SC: g('joelhada', [13, 5, 24], 345, 5, 5, -5), SCS: g('ariete', [19, 8, 38], 620, 9, 0, -8, { quebra: true, derruba: true }), // Britadeira
    H: [g('habilidade', [24, 6, 34], 620, 8, 0, -10), g('habilidade2', [16, 8, 36], 480, 8, 0, -12, { custo: 14 }), g('habilidade3', [20, 8, 40], 690, 9, 0, -14, { custo: 16 })], A: [12, 6, 34], danoA: 940,
  },
  septico: {
    S: g('rasgo', [7, 5, 15], 190, 3, 5, -2), SS: g('garraE', [8, 5, 18], 190, 3, 4, -3), SSS: g('foice', [10, 6, 20], 260, 4, 2, -5), SSSS: g('estocada', [14, 7, 28], 450, 6, 0, -9, { marcas: 2, derruba: true }), // Fúria Pestilenta
    SSC: g('ferrao', [11, 5, 22], 410, 5, 0, -6, { derruba: true, recua: 5 }), // Ferrão Dorsal
    C: g('raspa', [9, 5, 18], 260, 3, 3, -4), CS: g('rasgoSobe', [9, 5, 19], 260, 3, 4, -4), CSS: g('xis', [13, 6, 26], 410, 5, 0, -7, { tonteia: 0.75 }), // Bote Tóxico
    H: [g('habilidade', [18, 7, 24], 340, 4, 0, -8), g('habilidade2', [12, 5, 20], 110, 3, 0, -8, { custo: 10 }), g('habilidade3', [14, 6, 26], 375, 7, 0, -10, { custo: 14 })], A: [9, 6, 29], danoA: 660,
  },
  vanguarda: {
    S: g('manopla', [8, 4, 15], 230, 4, 4, -2), SS: g('face', [10, 6, 18], 305, 5, 3, -3), SSS: g('empurrao', [13, 7, 24], 455, 6, 0, -6, { tonteia: 0.7, empurra: 5 }), // Falange de Aço
    SSC: g('bota', [12, 6, 24], 455, 6, 0, -6, { derruba: true, empurra: 12 }), // Quebra-Linha
    C: g('baixo', [10, 5, 18], 305, 3, 3, -4), CS: g('ombrada', [9, 5, 16], 305, 4, 4, -2), CSC: g('lateral', [14, 6, 26], 495, 6, 0, -8, { derruba: true }), // Avanço Marcial
    H: [g('habilidade', [14, 18, 18], 610, 6, 0, -8), g('habilidade2', [10, 6, 22], 230, 6, 0, -8, { custo: 10 }), g('habilidade3', [14, 6, 28], 560, 9, 0, -12, { custo: 14 })], A: [10, 8, 28], danoA: 700,
  },
  imperial: { // Vanguarda com a lança. `reta`: estocada, o golpe que explode as runas. `armadura`: quadro a partir do qual golpes leves não o interrompem. `fura`: parte do dano que passa pela guarda. `afasta`: empurra o alvo até esta distância
    S: g('manopla', [9, 5, 14], 480, 4, 4, -3, { armadura: 6 }), SS: g('face', [11, 6, 16], 520, 4, 3, -4), SSS: g('estocadaAlta', [13, 6, 20], 680, 6, 0, -7, { derruba: true, armadura: 8, fura: 0.4 }), // Falange Imperial
    C: g('bota', [12, 5, 18], 540, 5, 3, -4, { afasta: 3.1, derruba: false }), SSC: g('bota', [12, 5, 18], 540, 6, 0, -6, { derruba: true, empurra: 12 }), // Quebra-Linha
    CS: g('baixo', [11, 6, 18], 500, 4, 4, -5), CSC: g('lateral', [15, 6, 26], 700, 6, 0, -9, { derruba: true }), // Ceifa do Leão
    H: [g('habilidade', [20, 76, 30], 1650, 6, 0, -12, { armadura: 8 })], A: [16, 6, 28], danoA: 980,
  },
  laminar: {
    S: g('corteH', [5, 4, 10], 200, 2, 6, -1), SS: g('corteSobe', [6, 4, 12], 200, 2, 5, -2), SSS: g('corteX', [7, 5, 14], 300, 3, 4, -3), SSSS: g('corteDesce', [10, 6, 20], 550, 5, 0, -7, { derruba: true }), // Tempestade de Aço
    SSC: g('rasteira', [7, 4, 14], 300, 3, 4, -3), SSCC: g('calcanhar', [11, 6, 22], 500, 5, 0, -8, { lanca: 8.2 }), // Lâmina Giratória
    C: g('baixo', [7, 4, 14], 250, 2, 4, -2), CS: g('cruzado', [6, 4, 12], 300, 2, 5, -2), CSC: g('giro360', [9, 5, 18], 500, 4, 0, -5, { tonteia: 0.6 }), // Finta Letal
    H: [g('habilidade', [12, 14, 20], 650, 4, 0, -8), g('habilidade2', [8, 10, 16], 500, 4, 0, -8, { custo: 10 }), g('habilidade3', [10, 6, 24], 950, 7, 0, -10, { custo: 12 })], A: [8, 14, 18], danoA: 720,
  },
  lord: { // Laminar com uma katana só. `reta`: a estocada vai até o corpo do rival
    S: g('corteSobe', [5, 4, 10], 320, 3, 6, -1), SS: g('corteDuplo', [6, 5, 11], 360, 3, 5, -2), SSS: g('vortice', [8, 7, 14], 440, 4, 4, -4), SSSS: g('estocada', [9, 5, 18], 510, 6, 0, -8, { derruba: true, empurra: 8 }), // Florada de Aço
    SSC: g('danca', [8, 5, 14], 410, 4, 0, -6, { lanca: 8.2, alc: -0.15 }), // Pétala ao Vento
    C: g('danca', [8, 5, 14], 410, 4, 0, -6, { lanca: 8.2, alc: -0.15 }), CS: g('corteDuplo', [6, 5, 11], 360, 3, 5, -3), CSS: g('estocada', [9, 5, 18], 510, 6, 0, -8, { derruba: true, empurra: 8 }), // Dança da Flor
    H: [g('habilidade', [14, 62, 24], 1580, 6, 0, -12)], A: [12, 6, 20], danoA: 840,
  },
  lobisomem: { // `garra`: só golpe de garra enche o Frenesi. `boca`: quanto a mandíbula abre, em graus
    S: g('rasgo', [5, 4, 12], 170, 2, 6, -1, { garra: true }), SS: g('rasgoCruzado', [6, 4, 13], 215, 2, 5, -2, { garra: true }), SSS: g('saltoX', [7, 5, 15], 300, 3, 4, -3, { garra: true, boca: 16 }), SSSS: g('mordida', [11, 6, 22], 515, 5, 0, -8, { garra: true, derruba: true, boca: 40 }), // Frenesi Lupino
    SSC: g('caudada', [9, 5, 19], 385, 4, 0, -7, { lanca: 7.4 }), // Chicote de Cauda
    C: g('patada', [7, 4, 15], 260, 2, 4, -2), CS: g('rasgoCurto', [6, 4, 12], 215, 2, 5, -2, { garra: true }), CSC: g('giro360', [10, 5, 20], 430, 4, 0, -6, { tonteia: 0.7 }), // Bote da Matilha
    H: [g('habilidade', [10, 14, 16], 515, 4, 6, -4, { garra: true, boca: 34 }), g('habilidade2', [8, 6, 16], 430, 3, 0, -6, { custo: 10 }), g('habilidade3', [12, 8, 22], 600, 6, 0, -10, { custo: 12, boca: 40 })], A: [8, 12, 20], danoA: 660,
  },
  automato: {
    S: g('pistao', [7, 4, 14], 265, 4, 5, -2), SS: g('soco2', [8, 5, 16], 310, 4, 4, -3, { bocal: 'Right' }), SSS: g('soco3', [12, 6, 22], 530, 6, 0, -7, { derruba: true, empurra: 11, vapor: true }), // Ciclo de Pistão
    SC: g('jatoPe', [10, 5, 16], 395, 4, 4, -3), SCS: g('soco3', [13, 6, 24], 530, 6, 0, -8, { lanca: 8.6, vapor: true }), // Válvula Dupla
    C: g('baixo', [10, 5, 16], 350, 3, 3, -4), CC: g('jatoPe', [11, 5, 18], 440, 4, 4, -2, { cancelaH: true }), // Caldeira em Fúria: emenda direto no jato
    H: [g('habilidade', [15, 17, 26], 615, 5, 0, -8), g('habilidade2', [8, 6, 18], 880, 7, 0, -10, { custo: 8 }), g('habilidade3', [10, 8, 20], 395, 5, 0, -8, { custo: 8 })], A: [10, 8, 30], danoA: 700,
  },
};
/** Sequências com nome, na ordem em que aparecem na lista de golpes e nas provas de combo. H = habilidade. */
export const SEQUENCIAS = {
  original: [['SSS', 'Três Machadadas'], ['CC', 'Corta-Raiz'], ['CS', 'Broto Alto'], ['SCC', 'Galho Partido'], ['SSCC', 'Quatro Estações'], ['H', 'Raízes Vivas']],
  bruto: [['SSS', 'Avalanche de Pedra'], ['SSC', 'Quebra-Costelas'], ['CC', 'Fissura Baixa'], ['SCS', 'Britadeira'], ['HHH', 'Impacto Terrestre']],
  septico: [['SSSS', 'Fúria Pestilenta'], ['SSC', 'Ferrão Dorsal'], ['CSS', 'Bote Tóxico'], ['HHH', 'Disparo de Lodo']],
  vanguarda: [['SSS', 'Falange de Aço'], ['SSC', 'Quebra-Linha'], ['CSC', 'Avanço Marcial'], ['HHH', 'Investida de Escudo']],
  imperial: [['SSS', 'Falange Imperial'], ['SSC', 'Quebra-Linha'], ['CSC', 'Ceifa do Leão'], ['H', 'Lança Caçadora de Demônios']],
  laminar: [['SSSS', 'Tempestade de Aço'], ['SSCC', 'Lâmina Giratória'], ['CSC', 'Finta Letal'], ['HHH', 'Dança Carmesim']],
  lord: [['SSSS', 'Florada de Aço'], ['SSC', 'Pétala ao Vento'], ['CSS', 'Dança da Flor'], ['H', 'Jardim do Lord Demônio']],
  lobisomem: [['SSSS', 'Frenesi Lupino'], ['SSC', 'Chicote de Cauda'], ['CSC', 'Bote da Matilha'], ['HHH', 'Corrente do Abismo']],
  automato: [['SSS', 'Ciclo de Pistão'], ['SCS', 'Válvula Dupla'], ['CC', 'Caldeira em Fúria'], ['HHH', 'Jato Propulsor']],
};
/** Dano somado de uma sequência inteira. */
export const danoDe = (id, via) => { const k = KITS[id]; let s = 0; for (let i = 1; i <= via.length; i++) s += via[0] === 'H' ? k.H[i - 1].dano : k[via.slice(0, i)].dano; return s; };
/** Nome da ação de um caminho: 'SSC' → 'chute_SSC'. */
export const nomeDe = (via) => (via.at(-1) === 'S' ? 'soco_' : 'chute_') + via;
