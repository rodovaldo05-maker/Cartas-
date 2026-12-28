// Sequências e números dos golpes de cada natureza, em quadros a 60 por segundo: preparação / impacto / retorno.
// O movimento de cada golpe (`anim`) está no arquivo do lutador, em animacoes/.

/** Um golpe: [animação, [S, A, R], dano, parada no impacto (quadros), folga ao acertar, folga ao ser defendido, efeitos].
 *  Efeitos: derruba, lanca (impulso para cima), parede (quica na borda), quebra (rompe a guarda), tonteia (segundos), empurra, recua, vapor, desequilibra. */
const g = (anim, saq, dano, hs, mais, menos, op = {}) => ({ anim, saq, dano, hs, mais, menos, ...op });
/** Sequências: S = soco, C = chute. Cada chave é o caminho até o golpe. H = habilidade em cadeia, A = agarrão. */
import { KIT_KAELEN, KIT_ZERO, KIT_COLOSSO, KIT_ESPECTRO, SEQUENCIAS_KAELEN, SEQUENCIAS_ZERO, SEQUENCIAS_COLOSSO, SEQUENCIAS_ESPECTRO } from './golpes-kaelen.js';
export const KITS = {
  kaelen: KIT_KAELEN, kaelen_zero: KIT_ZERO, kaelen_colosso: KIT_COLOSSO, kaelen_espectro: KIT_ESPECTRO,
  original: {
    S: g('jab', [5, 5, 12], 205, 3, 4, -2), SS: g('cruzado', [6, 6, 16], 285, 4, 3, -3), SSS: g('cutelo', [10, 7, 23], 490, 6, 0, -8, { derruba: true }),
    SC: g('circular', [10, 7, 20], 410, 4, 3, -4), SSC: g('circular', [10, 7, 20], 410, 4, 3, -4), SCC: g('frontal', [10, 7, 22], 535, 6, 0, -8, { derruba: true }), SSCC: g('frontal', [10, 7, 22], 535, 6, 0, -8, { derruba: true }),
    C: g('circular', [10, 7, 20], 410, 4, 3, -4), CC: g('frontal', [10, 7, 22], 535, 6, 0, -8, { derruba: true }), CS: g('uper', [10, 8, 23], 490, 6, 0, -8, { derruba: true }),
    // >>> forte
    F: g('machado', [15, 6, 24], 590, 7, 5, -8, { carrega: true, derruba: false }), FF: g('tronco', [15, 6, 26], 520, 6, 0, -9, { parede: true, empurra: 12 }), // Machado e Tronco
    SF: g('cotovelo', [13, 6, 22], 430, 5, 0, -6, { tonteia: 0.7 }), SSF: g('raizes', [22, 6, 26], 620, 6, 0, -10, { lanca: 8.4 }), // Três Raízes
    CF: g('tronco', [16, 6, 26], 540, 6, 0, -9, { parede: true, empurra: 12 }), SCF: g('joelho', [13, 6, 26], 520, 6, 0, -9, { quebra: true, derruba: true }), // Galho Quebrado
    DF: g('joelho', [16, 7, 26], 560, 6, 0, -9, { avanca: 9.5, derruba: true, empurra: 9 }), EF: g('rasteira', [11, 5, 22], 380, 4, 0, -8, { avanca: 9, derruba: true }),
    PC: g('voadora', [7, 9, 14], 330, 4, 6, -2), PF: g('mergulho', [14, 6, 26], 560, 7, 0, -10, { derruba: true }), PCF: g('mergulho', [12, 6, 26], 480, 7, 0, -10, { derruba: true }),
    // <<<
    H: [g('habilidade', [17, 6, 50], 1040, 8, 0, -10, { armadura: 8 })], A: [7, 7, 16], danoA: 760,
  },
  bruto: {
    S: g('cruzado', [9, 5, 18], 310, 6, 4, -6), SS: g('gancho', [12, 6, 26], 345, 6, 2, -8), SSS: g('marreta', [18, 8, 36], 585, 8, 0, -12, { derruba: true }), // Avalanche de Pedra
    SSC: g('coice', [16, 7, 32], 515, 8, 0, -10, { parede: true, empurra: 13 }), // Quebra-Costelas
    C: g('arrasto', [15, 6, 26], 345, 5, 3, -7, { alc: 0.1 }), CC: g('pisao', [18, 8, 34], 550, 8, 0, -12, { derruba: true }), // Fissura Baixa
    SC: g('joelhada', [13, 5, 24], 345, 5, 5, -5), SCS: g('ariete', [19, 8, 38], 620, 9, 0, -8, { quebra: true, derruba: true }), // Britadeira
    // >>> forte
    F: g('desenterra', [20, 7, 32], 640, 8, 0, -12, { carrega: true, lanca: 7.6 }), SF: g('cabecada', [14, 5, 28], 480, 7, 0, -8, { tonteia: 0.8 }), // Testa de Pedra
    SSF: g('palmas', [17, 6, 32], 560, 8, 0, -9, { quebra: true, derruba: true, empurra: 11 }), CF: g('moinho', [21, 8, 36], 610, 8, 0, -12, { derruba: true, empurra: 9 }), // Moinho de Rocha
    SCF: g('desenterra', [17, 7, 32], 560, 8, 0, -12, { lanca: 8.4 }), DF: g('estouro', [17, 7, 32], 660, 9, 0, -10, { avanca: 8, parede: true, empurra: 14 }), // Estouro da Manada
    EF: g('palmas', [13, 6, 30], 480, 7, 0, -8, { avanca: 8, quebra: true, derruba: true, empurra: 8 }), PC: g('pedregulho', [9, 9, 22], 430, 6, 4, -4, { derruba: true, empurra: 8 }), PF: g('cometa', [16, 7, 36], 690, 9, 0, -14, { derruba: true }), PCF: g('cometa', [14, 7, 36], 600, 9, 0, -14, { derruba: true }),
    // <<<
    H: [g('habilidade', [24, 6, 34], 620, 8, 0, -10), g('habilidade2', [16, 8, 36], 480, 8, 0, -12, { custo: 14 }), g('habilidade3', [20, 8, 40], 690, 9, 0, -14, { custo: 16 })], A: [12, 6, 34], danoA: 940,
  },
  septico: {
    S: g('rasgo', [7, 5, 15], 190, 3, 5, -2), SS: g('garraE', [8, 5, 18], 190, 3, 4, -3), SSS: g('foice', [10, 6, 20], 260, 4, 2, -5), SSSS: g('estocada', [14, 7, 28], 450, 6, 0, -9, { marcas: 2, derruba: true }), // Fúria Pestilenta
    SSC: g('ferrao', [11, 5, 22], 410, 5, 0, -6, { derruba: true, recua: 5 }), // Ferrão Dorsal
    C: g('raspa', [9, 5, 18], 260, 3, 3, -4), CS: g('rasgoSobe', [9, 5, 19], 260, 3, 4, -4), CSS: g('xis', [13, 6, 26], 410, 5, 0, -7, { tonteia: 0.75 }), // Bote Tóxico
    // >>> forte
    F: g('arado', [16, 6, 26], 520, 6, 0, -9, { carrega: true, lanca: 7.4 }), SF: g('dupla', [17, 6, 26], 470, 5, 0, -8, { marcas: 2, tonteia: 0.6 }), // Dupla Infecção
    SSF: g('ciclone', [19, 6, 28], 540, 6, 0, -9, { marcas: 2, derruba: true, empurra: 8 }), CF: g('tesoura', [13, 6, 26], 400, 4, 0, -8, { derruba: true }), // Tesoura de Brejo
    CSF: g('ciclone', [18, 6, 28], 500, 6, 0, -9, { quebra: true, derruba: true }), DF: g('bote', [15, 7, 26], 500, 6, 0, -9, { avanca: 9.5, marcas: 2, derruba: true }), // Bote Rastejante
    EF: g('ferrao', [11, 5, 24], 410, 5, 0, -8, { avanca: 9, derruba: true, recua: 4 }), PC: g('voadora', [7, 9, 14], 280, 4, 6, -2), PF: g('cravada', [14, 6, 28], 520, 7, 0, -10, { marcas: 2, derruba: true }), PCF: g('cravada', [12, 6, 28], 450, 7, 0, -10, { derruba: true }),
    // <<<
    H: [g('habilidade', [18, 7, 24], 340, 4, 0, -8), g('habilidade2', [12, 5, 20], 110, 3, 0, -8, { custo: 10 }), g('habilidade3', [14, 6, 26], 375, 7, 0, -10, { custo: 14 })], A: [9, 6, 29], danoA: 660,
  },
  vanguarda: {
    S: g('manopla', [8, 4, 15], 230, 4, 4, -2), SS: g('borda', [9, 5, 17], 305, 5, 3, -3, { perto: 0.05 }), SSS: g('empurrao', [13, 7, 24], 455, 6, 0, -6, { tonteia: 0.7, empurra: 5 }), // Falange de Aço
    SSC: g('bota', [12, 6, 24], 455, 6, 0, -6, { derruba: true, empurra: 12 }), // Quebra-Linha
    C: g('baixo', [10, 5, 18], 305, 3, 3, -4), CS: g('ombrada', [9, 5, 16], 305, 4, 4, -2), CSC: g('lateral', [14, 6, 26], 495, 6, 0, -8, { derruba: true }), // Avanço Marcial
    CC: g('joelho', [10, 5, 18], 345, 4, 4, -4, { perto: 0.16 }), CCS: g('borda', [9, 5, 17], 330, 5, 6, -4, { perto: 0.05, empurra: 1.6 }), CCSC: g('bota', [11, 6, 24], 470, 6, 0, -7, { derruba: true, empurra: 11 }), // Porta de Bronze
    SC: g('baixo', [10, 5, 18], 300, 3, 3, -4), SCS: g('face', [10, 6, 20], 420, 6, 0, -6, { tonteia: 0.6, empurra: 4 }), // Muralha Viva
    // >>> forte
    F: g('giroEscudo', [17, 6, 26], 560, 7, 4, -6, { carrega: true, derruba: false, empurra: 5 }), FF: g('prensa', [18, 6, 28], 500, 7, 0, -8, { parede: true, empurra: 12 }), // Portas Fechadas
    SF: g('gancho', [12, 6, 24], 440, 6, 0, -8, { lanca: 7.8 }), SSF: g('prensa', [18, 6, 28], 590, 7, 0, -8, { parede: true, empurra: 13 }), // Muro que Avança
    CF: g('sentenca', [15, 6, 26], 520, 7, 0, -9, { quebra: true, derruba: true }), CSF: g('giroEscudo', [16, 6, 26], 520, 7, 0, -7, { tonteia: 0.8 }), // Portão Giratório
    DF: g('carga', [16, 8, 28], 600, 8, 0, -8, { avanca: 8.8, parede: true, empurra: 13 }), EF: g('face', [10, 6, 20], 380, 5, 0, -5, { avanca: 9, tonteia: 0.6 }),
    PC: g('voadora', [8, 9, 16], 330, 4, 6, -2), PF: g('bigorna', [15, 6, 30], 600, 8, 0, -11, { derruba: true }), PCF: g('bigorna', [13, 6, 30], 510, 8, 0, -11, { derruba: true }),
    // <<<
    H: [g('habilidade', [14, 18, 18], 610, 6, 0, -8), g('habilidade2', [10, 6, 22], 230, 6, 0, -8, { custo: 10 }), g('habilidade3', [14, 6, 28], 560, 9, 0, -12, { custo: 14 })], A: [10, 8, 28], danoA: 700,
  },
  imperial: { // Vanguarda com a lança. `reta`: estocada, o golpe que explode as runas. `armadura`: quadro a partir do qual golpes leves não o interrompem. `fura`: parte do dano que passa pela guarda. `afasta`: empurra o alvo até esta distância
    S: g('manopla', [9, 5, 14], 480, 4, 4, -3, { armadura: 6 }), SS: g('face', [11, 6, 16], 520, 4, 3, -4), SSS: g('estocadaAlta', [13, 6, 20], 680, 6, 0, -7, { derruba: true, armadura: 8, fura: 0.4 }), // Falange Imperial
    C: g('bota', [12, 5, 18], 540, 5, 3, -4, { afasta: 3.1, derruba: false }), SSC: g('bota', [12, 5, 18], 540, 6, 0, -6, { derruba: true, empurra: 12 }), // Quebra-Linha
    CS: g('baixo', [11, 6, 18], 500, 4, 4, -5), CSC: g('lateral', [15, 6, 26], 700, 6, 0, -9, { derruba: true }), // Ceifa do Leão
    CC: g('umaMao', [13, 6, 22], 620, 6, 0, -7, { derruba: true, fura: 0.3, empurra: 7 }), SC: g('baixo', [11, 6, 18], 460, 4, 4, -5), SCS: g('face', [11, 6, 18], 520, 4, 3, -5), SCSS: g('estocadaAlta', [13, 6, 20], 640, 6, 0, -8, { derruba: true, fura: 0.4 }), // Presa do Leão
    // >>> forte
    F: g('arremate', [18, 6, 28], 700, 7, 0, -10, { carrega: true, armadura: 10, derruba: true }), SF: g('cabo', [12, 5, 22], 460, 6, 0, -6, { tonteia: 0.75 }), // Cabo do Leão
    SSF: g('rajada', [24, 6, 26], 740, 6, 0, -9, { fura: 0.35, derruba: true, empurra: 9 }), CF: g('roda', [19, 6, 28], 660, 6, 0, -9, { derruba: true, empurra: 6 }), // Roda Solar
    CSF: g('cabo', [12, 5, 22], 440, 6, 0, -7, { lanca: 7.8 }), DF: g('cavalaria', [16, 8, 28], 720, 7, 0, -10, { avanca: 9, armadura: 8, parede: true, empurra: 13 }), // Carga da Cavalaria
    EF: g('estocadaAlta', [12, 6, 22], 520, 6, 0, -8, { avanca: 8.5, derruba: true }), PC: g('voadora', [8, 9, 16], 420, 4, 6, -3), PF: g('cravar', [15, 6, 30], 680, 8, 0, -11, { derruba: true, empala: true }), PCF: g('cravar', [13, 6, 30], 580, 8, 0, -11, { derruba: true }),
    // <<<
    H: [g('habilidade', [20, 76, 30], 1650, 6, 0, -12, { armadura: 8 })], A: [16, 6, 28], danoA: 980,
  },
  laminar: {
    S: g('corteH', [5, 4, 10], 200, 2, 6, -1), SS: g('corteSobe', [6, 4, 12], 200, 2, 5, -2), SSS: g('corteX', [7, 5, 14], 300, 3, 4, -3), SSSS: g('corteDesce', [10, 6, 20], 550, 5, 0, -7, { derruba: true }), // Tempestade de Aço
    SSC: g('rasteira', [7, 4, 14], 300, 3, 4, -3), SSCC: g('calcanhar', [11, 6, 22], 500, 5, 0, -8, { lanca: 8.2 }), // Lâmina Giratória
    C: g('baixo', [7, 4, 14], 250, 2, 4, -2), CS: g('cruzado', [6, 4, 12], 300, 2, 5, -2), CSC: g('giro360', [9, 5, 18], 500, 4, 0, -5, { tonteia: 0.6 }), // Finta Letal
    CC: g('queixada', [7, 4, 14], 270, 3, 4, -3), CCC: g('meiaLua', [11, 6, 20], 480, 5, 0, -7, { derruba: true }), // Roda de Navalha
    SC: g('bencao', [8, 4, 15], 270, 3, 4, -3), SCC: g('giro360', [9, 5, 18], 470, 5, 0, -6, { derruba: true }), // Volta do Mundo
    // >>> forte
    F: g('guilhotina', [14, 6, 22], 500, 5, 0, -7, { carrega: true, derruba: true }), SF: g('pinca', [10, 5, 20], 380, 4, 0, -5, { tonteia: 0.65 }), // Pinça de Prata
    SSF: g('helice', [22, 6, 24], 560, 5, 0, -9, { lanca: 8.4 }), CF: g('meiaLua', [14, 6, 22], 440, 5, 0, -8, { derruba: true }), // Meia-Lua
    CSF: g('pinca', [10, 5, 20], 420, 5, 0, -6, { quebra: true, derruba: true }), DF: g('risco', [13, 6, 22], 500, 5, 0, -7, { avanca: 12, derruba: true, empurra: 6 }), // Risco Carmesim
    EF: g('risco', [10, 6, 20], 380, 4, 4, -5, { avanca: 12, derruba: false }), PC: g('voadora', [6, 9, 12], 280, 3, 6, -2), PF: g('falcao', [12, 6, 22], 480, 6, 0, -8, { derruba: true }), PCF: g('falcao', [10, 6, 22], 420, 6, 0, -8, { derruba: true }),
    // <<<
    H: [g('habilidade', [12, 14, 20], 650, 4, 0, -8), g('habilidade2', [8, 10, 16], 500, 4, 0, -8, { custo: 10 }), g('habilidade3', [10, 6, 24], 950, 7, 0, -10, { custo: 12 })], A: [8, 14, 18], danoA: 720,
  },
  lord: { // Laminar com uma katana só. `reta`: a estocada vai até o corpo do rival
    S: g('corteSobe', [5, 4, 10], 320, 3, 6, -1), SS: g('corteDuplo', [6, 5, 11], 360, 3, 5, -2), SSS: g('vortice', [8, 7, 14], 440, 4, 4, -4), SSSS: g('estocada', [9, 5, 18], 510, 6, 0, -8, { derruba: true, empurra: 8 }), // Florada de Aço
    SSC: g('danca', [8, 5, 14], 410, 4, 0, -6, { lanca: 8.2, alc: -0.15 }), // Pétala ao Vento
    C: g('danca', [8, 5, 14], 410, 4, 0, -6, { lanca: 8.2, alc: -0.15 }), CS: g('corteDuplo', [6, 5, 11], 360, 3, 5, -3), CSS: g('estocada', [9, 5, 18], 510, 6, 0, -8, { derruba: true, empurra: 8 }), // Dança da Flor
    SC: g('geri', [8, 4, 15], 290, 3, 4, -3), SCS: g('waki', [9, 5, 15], 400, 4, 4, -4), SCSS: g('estocada', [9, 5, 18], 490, 6, 0, -8, { derruba: true, empurra: 8 }), // Vento do Monte
    // >>> forte
    F: g('iai', [18, 5, 24], 560, 6, 0, -8, { carrega: true, corta: true, derruba: true, empurra: 6 }), SF: g('punho', [10, 5, 18], 330, 5, 0, -5, { tonteia: 0.65 }), // Punho do Lótus
    SSF: g('petalas', [22, 6, 24], 540, 5, 0, -9, { corta: true, lanca: 8.4 }), CF: g('florCai', [14, 6, 24], 470, 6, 0, -8, { corta: true, derruba: true }), // Queda da Flor
    CSF: g('florCai', [14, 6, 24], 470, 6, 0, -8, { corta: true, quebra: true, derruba: true }), DF: g('travessia', [13, 6, 22], 500, 6, 0, -7, { avanca: 12.5, corta: true, derruba: true }), // Travessia
    EF: g('travessia', [10, 6, 20], 390, 5, 4, -5, { avanca: 12.5, corta: true, derruba: false }), PC: g('voadora', [6, 9, 12], 280, 3, 6, -2), PF: g('lua', [13, 6, 24], 500, 7, 0, -9, { corta: true, derruba: true }), PCF: g('lua', [11, 6, 24], 430, 7, 0, -9, { corta: true, derruba: true }),
    // <<<
    H: [g('habilidade', [14, 62, 24], 1580, 6, 0, -12)], A: [12, 6, 20], danoA: 840,
  },
  lobisomem: { // `garra`: só golpe de garra enche o Frenesi. `boca`: quanto a mandíbula abre, em graus
    S: g('rasgo', [5, 4, 12], 170, 2, 6, -1, { garra: true }), SS: g('rasgoCruzado', [6, 4, 13], 215, 2, 5, -2, { garra: true }), SSS: g('saltoX', [7, 5, 15], 300, 3, 4, -3, { garra: true, boca: 16 }), SSSS: g('mordida', [11, 6, 22], 515, 5, 0, -8, { garra: true, derruba: true, boca: 40 }), // Frenesi Lupino
    SSC: g('caudada', [9, 5, 19], 385, 4, 0, -7, { lanca: 7.4 }), // Chicote de Cauda
    C: g('patada', [7, 4, 15], 260, 2, 4, -2), CS: g('rasgoCurto', [6, 4, 12], 215, 2, 5, -2, { garra: true }), CSC: g('giro360', [10, 5, 20], 430, 4, 0, -6, { tonteia: 0.7 }), // Bote da Matilha
    // >>> forte
    F: g('dilacera', [15, 6, 24], 500, 5, 0, -8, { garra: true, carrega: true, lanca: 7.8, boca: 30 }), SF: g('rasgaMorde', [18, 6, 22], 440, 5, 0, -7, { garra: true, tonteia: 0.65, boca: 40 }), // Rasga e Morde
    SSF: g('matilha', [24, 6, 24], 540, 5, 0, -8, { garra: true, parede: true, empurra: 13, boca: 26 }), CF: g('luaCheia', [17, 6, 24], 480, 6, 0, -9, { derruba: true }), // Lua Cheia
    CSF: g('luaCheia', [17, 6, 24], 480, 6, 0, -9, { quebra: true, derruba: true }), DF: g('cacada', [14, 7, 24], 500, 6, 0, -8, { avanca: 11, garra: true, derruba: true, boca: 40 }), // Caçada
    EF: g('caudada', [10, 5, 20], 380, 4, 0, -7, { avanca: 9, lanca: 7.2 }), PC: g('voadora', [6, 9, 12], 280, 3, 6, -2, { boca: 20 }), PF: g('eclipse', [13, 6, 24], 500, 6, 0, -9, { garra: true, derruba: true, boca: 36 }), PCF: g('eclipse', [11, 6, 24], 430, 6, 0, -9, { garra: true, derruba: true, boca: 36 }),
    // <<<
    H: [g('habilidade', [10, 14, 16], 515, 4, 6, -4, { garra: true, boca: 34 }), g('habilidade2', [8, 6, 16], 430, 3, 0, -6, { custo: 10 }), g('habilidade3', [12, 8, 22], 600, 6, 0, -10, { custo: 12, boca: 40 })], A: [8, 12, 20], danoA: 660,
  },
  anubis: { // bastão tahtib: quase todo golpe é de haste. `pesa`: põe Peso no coração do rival, mesmo sem ele ter batido · `ceifa`: areia que corta junto com a perna
    S: g('ponta', [7, 3, 11], 320, 3, 4, -2), SS: g('guardaGira', [9, 4, 13], 380, 4, 4, -3), SSS: g('esmaga', [12, 5, 16], 540, 6, 0, -7, { derruba: true }), // Estocada de Ponta, Giro de Guarda, Golpe Descendente
    C: g('rasteira', [9, 4, 14], 390, 5, 0, -6, { lanca: 5.8, ceifa: true }), SSC: g('rasteira', [9, 4, 14], 390, 5, 0, -6, { lanca: 5.8, ceifa: true }), // Rasteira de Areia
    SC: g('varre', [10, 4, 14], 360, 4, 4, -4), SCS: g('ergue', [12, 5, 18], 460, 5, 0, -7, { lanca: 7.6 }), // Voo do Ba
    CC: g('sola', [11, 5, 16], 400, 5, 3, -4, { afasta: 2.9, derruba: false }), CS: g('giroAlto', [10, 5, 14], 380, 4, 4, -3), CSS: g('esmaga', [12, 5, 16], 520, 6, 0, -7, { derruba: true }), // Livro dos Mortos
    // >>> forte
    F: g('pena', [14, 6, 18], 720, 8, 0, -9, { carrega: true, derruba: true, empurra: 13, pesa: 1 }), SF: g('contrapeso', [13, 5, 19], 460, 6, 0, -6, { tonteia: 0.75 }), // A Pena da Verdade, Contrapeso
    SSF: g('khamsin', [24, 6, 24], 660, 6, 0, -8, { derruba: true, empurra: 9 }), CF: g('redemoinho', [15, 6, 24], 600, 6, 0, -8, { derruba: true, empurra: 6 }), // Khamsin, Redemoinho do Nilo
    CSF: g('ergue', [12, 5, 20], 440, 6, 0, -7, { lanca: 7.8 }), DF: g('marcha', [15, 7, 24], 620, 7, 0, -9, { avanca: 8.8, parede: true, empurra: 12 }), // Marcha dos Mortos
    EF: g('longa', [11, 5, 20], 440, 5, 0, -7, { avanca: 8.4, derruba: true }), PC: g('voadora', [7, 9, 15], 350, 4, 6, -3), PF: g('sentenca', [14, 6, 28], 600, 8, 0, -10, { derruba: true }), PCF: g('sentenca', [12, 6, 28], 510, 8, 0, -10, { derruba: true }),
    // <<<
    H: [g('habilidade', [26, 6, 26], 650, 6, 0, -12, { armadura: 10 })], A: [12, 6, 26], danoA: 880,
  },
  espantalho: { // Espantalho das Cinzas. `foice`: a foice de brasa aparece na mão direita durante o golpe; `vira`: quanto a lâmina gira em volta do cabo, em graus (0 = para onde a palma olha) · `tiros`: [quadro, parte do dano] de cada bala · `varre`: rastro de cinza rente ao chão · `estoura`: faísca que detona na mão
    S: g('chicote', [7, 4, 11], 350, 3, 4, -2, { empurra: 2 }), SS: g('gancho', [9, 5, 14], 430, 4, 4, -3, { empurra: 2.2 }), SSS: g('detona', [12, 6, 17], 590, 6, 0, -7, { derruba: true, empurra: 9, estoura: true }), // Chicotada de Manga, Gancho de Madeira Queimada, Detonação de Faísca
    C: g('rasteira', [9, 4, 14], 400, 4, 5, -4, { desequilibra: true, varre: true, empurra: 1.4 }), CC: g('pendulo', [10, 5, 15], 410, 4, 5, -4, { empurra: 1.8 }), CCS: g('detona', [12, 6, 18], 540, 6, 0, -7, { derruba: true, empurra: 9, estoura: true }), // Rasteira de Palha, Pé de Vento
    CS: g('garra', [8, 5, 14], 390, 4, 4, -3, { empurra: 2 }), CSS: g('ergue', [12, 5, 19], 520, 6, 0, -7, { lanca: 7.4, estoura: true }), // Nó Cego
    SC: g('rasteira', [9, 4, 14], 380, 4, 5, -4, { desequilibra: true, varre: true, empurra: 1.4 }), SCS: g('ergue', [12, 5, 19], 500, 6, 0, -7, { lanca: 7.4, estoura: true }), SCC: g('pendulo', [10, 5, 15], 400, 4, 5, -4, { empurra: 1.8 }), SCCC: g('tamanco', [12, 6, 20], 520, 6, 0, -7, { derruba: true, empurra: 8 }), // Milharal em Chamas, Boneco de Corda
    SSC: g('pendulo', [10, 5, 15], 410, 4, 5, -4, { empurra: 1.8 }), SSCC: g('tamanco', [12, 6, 20], 530, 6, 0, -7, { derruba: true, empurra: 8 }), // Tamanco
    // >>> forte
    F: g('foice', [14, 6, 19], 760, 7, 0, -8, { carrega: true, foice: true, vira: 90, derruba: false, empurra: 11, alc: 0.1 }), FF: g('rodaFoice', [17, 6, 26], 620, 7, 0, -9, { foice: true, vira: 90, derruba: true, empurra: 11 }), // Foice do Espantalho, Segunda Colheita
    SF: g('sussurro', [13, 5, 20], 430, 6, 0, -6, { tonteia: 0.75 }), CF: g('ceifaRasa', [15, 6, 24], 580, 6, 0, -8, { foice: true, vira: 45, varre: true, derruba: true, empurra: 5 }), CSF: g('rodaFoice', [17, 6, 26], 640, 7, 0, -9, { foice: true, vira: 90, derruba: true, empurra: 12 }), // Sussurro, Colheita Rasa, Roda da Foice
    SSF: g('saca', [15, 5, 17], 480, 5, 6, -5, { tiros: [[15, 1]], derruba: false, empurra: 3 }), SSFF: g('tiro', [9, 5, 17], 440, 5, 7, -5, { tiros: [[9, 1]], derruba: false, empurra: 3 }), SSFFF: g('tambor', [13, 22, 30], 900, 4, 0, -9, { tiros: [[13, 0.15], [18, 0.15], [23, 0.15], [28, 0.15], [34, 0.4]], derruba: true, empurra: 11, parede: true }), SSFS: g('coronha', [10, 5, 20], 470, 7, 0, -6, { tonteia: 0.8 }), SSFFS: g('coronha', [10, 5, 20], 470, 7, 0, -6, { tonteia: 0.8 }), // Bala de Pesadelo, Tambor de Pesadelos, Coronhada
    DF: g('arrastaFoice', [16, 7, 25], 660, 7, 0, -9, { foice: true, avanca: 9.4, derruba: true, empurra: 10 }), EF: g('costas', [11, 5, 21], 520, 5, 0, -6, { tiros: [[11, 1]], tonteia: 0.55 }), // Vento no Milharal, Tiro pelas Costas
    PC: g('voadora', [7, 9, 14], 340, 4, 6, -2), PF: g('corvo', [14, 6, 27], 600, 8, 0, -10, { foice: true, derruba: true }), PCF: g('corvo', [12, 6, 27], 510, 8, 0, -10, { foice: true, derruba: true }), // Corvo que Desce
    // <<<
    H: [g('habilidade', [18, 20, 26], 720, 6, 0, -12, { armadura: 8 })], A: [13, 6, 26], danoA: 890,
  },
  trovao: { // Punho do Trovão Negro. `hiper`: a partir do quadro de `armadura`, nem golpe pesado o interrompe. `desequilibra`: gasta a firmeza de quem defende e trava quem está recuando
    S: g('direto', [7, 4, 12], 410, 4, 4, -2), SS: g('cruzadoE', [9, 5, 14], 490, 5, 4, -4), SSS: g('uper', [12, 6, 19], 640, 6, 0, -8, { lanca: 6.6 }), // Três Trovões
    C: g('joelhada', [10, 5, 15], 480, 5, 4, -3, { desequilibra: true }), CS: g('cruzadoE', [9, 5, 14], 490, 5, 4, -4), CSS: g('uper', [12, 6, 20], 600, 6, 0, -8, { derruba: true }), // Quebra-Postura
    SC: g('joelhada', [10, 5, 15], 460, 5, 4, -3, { desequilibra: true }), SSC: g('caveira', [14, 6, 24], 620, 7, 0, -8, { parede: true, empurra: 13 }), // Encontrão da Caveira
    // >>> forte
    F: g('martelo', [18, 6, 28], 720, 7, 0, -10, { carrega: true, derruba: true }), SF: g('reverso', [15, 5, 24], 480, 6, 0, -7, { tonteia: 0.75 }), // Punho Reverso
    SSF: g('rajada', [26, 6, 26], 780, 7, 0, -9, { parede: true, empurra: 13 }), CF: g('sobremao', [16, 6, 26], 620, 7, 0, -9, { quebra: true, derruba: true }), // Sobremão
    SCF: g('sobremao', [15, 6, 26], 580, 7, 0, -9, { derruba: true }), CSF: g('caveira', [15, 6, 26], 600, 7, 0, -9, { quebra: true, tonteia: 0.8 }), // Chifrada
    DF: g('cadente', [16, 7, 26], 700, 7, 0, -9, { avanca: 9.8, derruba: true, empurra: 10 }), EF: g('figado', [10, 6, 22], 500, 6, 0, -6, { avanca: 12.6, tonteia: 0.6 }), // Punho Cadente, Troco Relâmpago
    PC: g('voadora', [8, 9, 15], 400, 4, 6, -2), PF: g('queda_raio', [15, 6, 30], 680, 8, 0, -11, { derruba: true }), PCF: g('queda_raio', [13, 6, 30], 580, 8, 0, -11, { derruba: true }), // Queda do Raio
    // <<<
    H: [g('habilidade', [18, 26, 30], 1680, 8, 0, -12, { armadura: 7, hiper: true })], A: [14, 6, 26], danoA: 920,
  },
  behemoth: { // Behemoth Ancestral. Danos e quadros da ficha; cada carga de Ímpeto soma ao dano (naturezas.js). O chute não derruba: treme o chão e abre a sequência
    S: g('direto', [9, 5, 14], 490, 5, 4, -4), SS: g('gancho', [12, 6, 17], 580, 6, 4, -6), SSS: g('cratera', [15, 7, 21], 730, 8, 0, -10, { derruba: true }), // Era do Gelo
    C: g('pisao', [11, 5, 16], 470, 5, 5, -5, { desequilibra: true }), CS: g('gancho', [12, 6, 17], 560, 6, 4, -6), CSS: g('chifrada', [16, 7, 24], 720, 8, 0, -10, { lanca: 7.2 }), // Presa da Terra
    CC: g('baiana', [15, 6, 26], 600, 7, 0, -9, { derruba: true, alc: 0.2 }), SC: g('joelhada', [11, 5, 17], 480, 5, 5, -5), SCS: g('varal', [14, 6, 22], 640, 7, 0, -8, { derruba: true, empurra: 7 }), SSC: g('baiana', [14, 6, 26], 620, 7, 0, -9, { derruba: true, alc: 0.2 }), // Queda do Mamute, Varal de Pedra
    // >>> forte
    F: g('amonita', [16, 7, 22], 860, 9, 0, -12, { carrega: true, derruba: true, armadura: 5, hiper: true }), SF: g('cranio', [13, 5, 22], 560, 7, 0, -7, { tonteia: 0.8 }), // Marreta de Amonita, Testa de Osso
    SSF: g('tenaz', [16, 6, 26], 700, 8, 0, -9, { quebra: true, tonteia: 0.6 }), CF: g('chifrada', [17, 7, 26], 720, 8, 0, -10, { lanca: 7.8 }), // Concha Partida, Chifre que Desperta
    CSF: g('britadeira', [30, 6, 26], 860, 8, 0, -10, { derruba: true, armadura: 10 }), SCF: g('britadeira', [28, 6, 26], 820, 8, 0, -10, { derruba: true, armadura: 10 }), // Chuva de Meteoros
    DF: g('carga', [16, 7, 24], 740, 9, 0, -9, { avanca: 9.4, parede: true, empurra: 14 }), EF: g('cranio', [11, 5, 22], 520, 7, 0, -7, { avanca: 9, tonteia: 0.6 }), // Estouro da Manada Fóssil, Osso Duro
    PC: g('voadora', [9, 9, 18], 470, 5, 5, -4), PF: g('meteoro', [15, 7, 32], 780, 9, 0, -13, { derruba: true }), PCF: g('meteoro', [13, 7, 32], 660, 9, 0, -13, { derruba: true }), // Queda do Meteoro
    // <<<
    H: [g('habilidade', [11, 60, 22], 900, 9, 0, -10, { armadura: 4, hiper: true })], A: [14, 6, 30], danoA: 980,
  },
  peste: { // Doutor da Peste. `infecta`: cargas de Infecção que o golpe aplica (sem dizer, os de garra aplicam uma) · `espirra`: o reagente espirra do corte
    S: g('chicote', [7, 4, 11], 360, 3, 5, -1, { infecta: 0 }), SS: g('rasgo', [9, 5, 13], 440, 4, 4, -3), SSS: g('estocada', [12, 6, 17], 600, 6, 0, -7, { alc: 0.35, derruba: true }), // Incisão, Corte, Exame
    C: g('rasteira', [9, 4, 14], 410, 4, 5, -3, { quebraAlta: true }), CS: g('rasgo', [9, 5, 14], 430, 4, 4, -3), CSS: g('incisao', [17, 6, 20], 640, 6, 0, -7, { derruba: true }), // Autópsia
    CC: g('chasse', [11, 5, 17], 440, 4, 4, -4, { empurra: 5 }), SC: g('chasse', [11, 5, 17], 440, 4, 4, -4), SCC: g('fouette', [12, 6, 20], 560, 6, 0, -7, { derruba: true }), SSC: g('fouette', [12, 6, 20], 560, 6, 0, -7, { derruba: true }), // Boas Maneiras
    // >>> forte
    F: g('secaveias', [14, 6, 18], 770, 7, 0, -8, { carrega: true, derruba: true, espirra: true, alc: 0.25 }), SF: g('cutelada', [14, 6, 22], 560, 6, 0, -7, { tonteia: 0.7 }), // Seca-Veias, Tampa do Caixão
    SSF: g('bisturi', [25, 6, 22], 720, 6, 0, -8, { derruba: true, alc: 0.35 }), CF: g('sangria', [14, 6, 22], 560, 6, 0, -7, { derruba: true, quebraAlta: true }), // Três Bisturis, Sangria
    CSF: g('incisao', [18, 6, 22], 680, 6, 0, -8, { quebra: true, derruba: true, espirra: true }), DF: g('flecha', [15, 7, 22], 640, 7, 0, -8, { avanca: 10.4, derruba: true, empurra: 9 }), // Incisão em Cruz, Flecha
    EF: g('estocada', [10, 6, 20], 560, 6, 0, -6, { avanca: 8.6, tonteia: 0.6, alc: 0.35 }), PC: g('voadora', [8, 9, 15], 390, 4, 6, -2), PF: g('corvo', [14, 6, 28], 640, 7, 0, -10, { derruba: true }), PCF: g('corvo', [12, 6, 28], 540, 7, 0, -10, { derruba: true }), // Resposta do Médico, Queda do Corvo
    // <<<
    H: [g('habilidade', [20, 100, 24], 800, 7, 0, -8)], A: [13, 6, 26], danoA: 900, // o meio dura o que a operação durar: `passoConsulta` corta o resto
  },
  arauto: { // Arauto da Tempestade. A Habilidade usa os quadros da ficha: 5 de preparação, 6 de avanço, 3 de impacto e 18 de volta
    S: g('jabe', [5, 4, 9], 330, 3, 6, 0), SS: g('cruzado', [8, 4, 13], 430, 4, 5, -2), SSS: g('corrente', [18, 6, 18], 700, 6, 0, -7, { empurra: 9, derruba: true }), // Três na Linha
    C: g('para', [8, 5, 13], 390, 4, 5, -2, { desequilibra: true }), CC: g('estalo', [10, 5, 16], 460, 5, 4, -4), CCC: g('giro', [14, 6, 22], 640, 7, 0, -8, { derruba: true, empurra: 10 }), // Caminho mais Curto
    CS: g('reverso', [8, 5, 13], 420, 4, 5, -3), CSS: g('uper', [12, 6, 19], 600, 6, 0, -8, { lanca: 6.4 }), SC: g('joelhada', [10, 5, 15], 450, 5, 4, -3), SSC: g('lateral', [12, 6, 19], 610, 7, 0, -7, { derruba: true, empurra: 11 }), SCS: g('cotovelada', [11, 5, 18], 560, 6, 0, -6, { tonteia: 0.6 }), // Fio Terra, Coice de Bobina, Curto na Nuca
    // >>> forte
    F: g('polegada', [16, 5, 20], 740, 8, 0, -7, { carrega: true, parede: true, empurra: 14 }), SF: g('reverso', [10, 5, 18], 500, 6, 0, -5, { tonteia: 0.7 }), // Uma Polegada, Estalo Reverso
    SSF: g('gancho', [12, 6, 20], 620, 7, 0, -7, { derruba: true }), CF: g('martelo', [15, 6, 24], 660, 7, 0, -9, { quebra: true, derruba: true }), SCF: g('sobremao', [14, 6, 23], 620, 7, 0, -8, { derruba: true }), CSF: g('corrente', [19, 6, 20], 740, 7, 0, -8, { quebra: true, derruba: true }), // Bobina Partida, Martelo da Bobina, Arco Voltaico, Corrente Alternada
    DF: g('relampago', [15, 6, 21], 640, 7, 0, -7, { avanca: 11, derruba: true, empurra: 9 }), EF: g('relampago', [9, 6, 20], 540, 6, 0, -5, { avanca: 11.6, tonteia: 0.6 }), // Passo de Relâmpago, Interceptação
    PC: g('voadora', [8, 9, 14], 400, 4, 6, -2), PF: g('pararaios', [14, 6, 28], 660, 8, 0, -10, { derruba: true }), PCF: g('pararaios', [12, 6, 28], 560, 8, 0, -10, { derruba: true }), // Para-Raios
    // <<<
    H: [g('habilidade', [11, 3, 18], 1250, 7, 0, -8)], A: [6, 2, 22], danoA: 936,
  },
  eclipse: { // Arauto do Eclipse Solar. `zona`: raio da poça de Brasa Latente que o golpe deixa no pé do rival ao conectar (os que batem no chão deixam mesmo no vazio)
    S: g('chicote', [8, 4, 12], 350, 4, 5, -2, { empurra: 1.6 }), SS: g('palma', [10, 5, 14], 420, 4, 4, -3, { empurra: 2.2 }), SSS: g('selo', [13, 6, 17], 560, 7, 0, -6, { zona: 0.95, tonteia: 0.55, empurra: 1.4 }), // Golpes Rúnicos de Magma
    C: g('varredura', [10, 4, 15], 410, 4, 5, -4, { zona: 0.7, varre: true, desequilibra: true, empurra: 1.4 }), CC: g('sola', [11, 5, 17], 430, 5, 3, -5, { empurra: 4.5 }), CCC: g('giro', [14, 6, 22], 600, 7, 0, -8, { derruba: true, empurra: 11 }), // Cerco Solar
    CS: g('ceifa', [11, 5, 17], 440, 5, 4, -4, { empurra: 1.8 }), CSS: g('aurora', [12, 6, 20], 560, 6, 0, -8, { lanca: 7 }), // Aurora Negra
    SC: g('joelho', [10, 5, 15], 420, 5, 5, -4, { empurra: 1.4 }), SSC: g('sola', [11, 5, 18], 500, 6, 0, -6, { derruba: true, empurra: 12 }), SCS: g('cotovelo', [11, 5, 18], 500, 6, 0, -6, { tonteia: 0.65 }), // Porta de Basalto, Penumbra
    // >>> forte
    F: g('coroa', [15, 6, 20], 760, 9, 0, -9, { carrega: true, zona: 1.45, derruba: true }), SF: g('cruz', [13, 6, 20], 500, 6, 0, -6, { tonteia: 0.7 }), // Coroa de Eclipse, Cruz de Correntes
    SSF: g('moinho', [22, 6, 24], 700, 7, 0, -9, { zona: 0.95, derruba: true }), CF: g('grilhao', [14, 6, 22], 520, 6, 0, -8, { derruba: true, varre: true }), // Moinho do Eclipse, Grilhão Baixo
    SCF: g('corrente', [18, 6, 22], 600, 6, 0, -8, { alc: 0.95, parede: true, empurra: 11 }), CSF: g('coroa', [15, 6, 23], 680, 8, 0, -9, { quebra: true, derruba: true, zona: 1.1 }), // Corrente Solar, Peso do Sol
    DF: g('marcha', [16, 7, 24], 620, 7, 0, -9, { avanca: 9, derruba: true, empurra: 8 }), EF: g('palma', [9, 5, 19], 480, 6, 0, -6, { avanca: 8.6, tonteia: 0.6 }), // Marcha do Sol Negro, Resposta de Cinza
    PC: g('voadora', [8, 9, 16], 420, 5, 6, -3), PF: g('poente', [15, 6, 28], 680, 8, 0, -11, { derruba: true, zona: 1.2 }), PCF: g('poente', [13, 6, 28], 580, 8, 0, -11, { derruba: true, zona: 1 }), // Poente
    // <<<
    H: [g('habilidade', [14, 42, 26], 760, 9, 0, -8, { armadura: 6, hiper: true })], A: [13, 8, 24], danoA: 870,
  },
  chamas: { // Guerreiro das Chamas. `jorra`: labaredas que o golpe solta (fogo.js). `geiser`: a coluna de lava que sobe do chão na frente dele
    // socos e chutes leves empurram pouco e deixam o rival de pé: qualquer um emenda no outro. Só o fim da sequência derruba, ergue ou joga longe
    S: g('gancho', [6, 4, 11], 340, 4, 5, -2, { empurra: 2 }), SS: g('cruzado', [7, 5, 13], 400, 4, 5, -3, { empurra: 2.2 }), SSS: g('impacto', [11, 6, 16], 580, 7, 0, -6, { alc: 0.3, derruba: true, empurra: 13, jorra: 'estouro' }), // Punhos de Lava
    C: g('pata', [9, 5, 14], 400, 4, 6, -3, { empurra: 1.6, jorra: 'canela' }), CC: g('troca', [9, 5, 15], 400, 4, 6, -4, { empurra: 1.8, jorra: 'canela' }), CCC: g('meiaLua', [12, 6, 20], 520, 6, 0, -7, { derruba: true, empurra: 9, jorra: 'rastro' }), // Erupção de Pata, Roda de Fogo
    CS: g('gancho', [7, 4, 13], 340, 4, 5, -3, { empurra: 2 }), CSS: g('uper', [11, 6, 19], 540, 6, 0, -8, { lanca: 7.4, jorra: 'coluna' }), CSC: g('joelho', [9, 5, 16], 420, 5, 6, -4, { empurra: 1.6, jorra: 'canela' }), CSCS: g('impacto', [11, 6, 18], 540, 7, 0, -7, { alc: 0.3, derruba: true, empurra: 13, jorra: 'estouro' }), // Boca do Vulcão, Clinche de Magma
    CCS: g('cruzado', [7, 5, 14], 380, 4, 5, -3, { empurra: 2.2 }), CCSS: g('uper', [11, 6, 20], 500, 6, 0, -8, { lanca: 7, jorra: 'coluna' }), CCSC: g('meiaLua', [12, 6, 20], 500, 6, 0, -7, { derruba: true, empurra: 9, jorra: 'rastro' }),
    SC: g('canela', [9, 5, 15], 400, 4, 6, -4, { empurra: 1.6, jorra: 'canela' }), SCC: g('troca', [9, 5, 16], 400, 4, 6, -4, { empurra: 1.8, jorra: 'canela' }), SCCC: g('meiaLua', [12, 6, 20], 500, 6, 0, -7, { derruba: true, empurra: 9, jorra: 'rastro' }),
    SCS: g('gancho', [7, 4, 13], 340, 4, 5, -3, { empurra: 2 }), SCSS: g('impacto', [11, 6, 18], 540, 7, 0, -7, { alc: 0.3, derruba: true, empurra: 13, jorra: 'estouro' }), SCSC: g('joelho', [9, 5, 18], 440, 6, 0, -5, { lanca: 6.4, jorra: 'coluna' }),
    SSC: g('troca', [9, 5, 15], 400, 4, 6, -4, { empurra: 1.8, jorra: 'canela' }), SSCC: g('anel', [12, 6, 21], 540, 7, 0, -7, { parede: true, empurra: 12, jorra: 'estouro' }), SSCS: g('cruzado', [7, 5, 14], 380, 4, 5, -3, { empurra: 2.2 }), SSCSS: g('uper', [11, 6, 20], 500, 6, 0, -8, { lanca: 7, jorra: 'coluna' }), // Anel de Brasa, Dança do Vulcão
    // >>> forte
    F: g('marreta', [17, 6, 26], 660, 7, 0, -9, { carrega: true, derruba: true, jorra: 'fenda' }), SF: g('cotovelo', [13, 5, 22], 440, 6, 0, -6, { tonteia: 0.75 }), // Cotovelo em Brasa
    SSF: g('metralha', [26, 6, 25], 720, 6, 0, -9, { alc: 0.2, parede: true, empurra: 13, jorra: 'estouro' }), CF: g('mordida', [15, 6, 25], 560, 7, 0, -9, { quebra: true, derruba: true, empurra: 8, jorra: 'cranio' }), // Mordida do Crânio
    SCF: g('marreta', [15, 6, 26], 560, 7, 0, -9, { derruba: true, jorra: 'fenda' }), CSF: g('mordida', [15, 6, 26], 540, 7, 0, -9, { quebra: true, tonteia: 0.8, jorra: 'cranio' }), // Rosnado de Lava
    DF: g('meteoro', [15, 7, 25], 640, 7, 0, -8, { avanca: 11, derruba: true, empurra: 10, jorra: 'estouro' }), EF: g('renasce', [9, 6, 21], 460, 5, 0, -6, { avanca: 13, lanca: 7, jorra: 'coluna' }), // Meteoro Rasante, Fênix
    PC: g('voadora', [7, 9, 14], 350, 4, 6, -2), PF: g('queda_sol', [14, 6, 28], 620, 8, 0, -10, { derruba: true, jorra: 'fenda' }), PCF: g('queda_sol', [12, 6, 28], 530, 8, 0, -10, { derruba: true, jorra: 'fenda' }), // Queda do Sol
    // <<<
    H: [g('habilidade', [22, 74, 28], 1820, 5, 0, -12, { armadura: 6, hiper: true })], A: [14, 6, 26], danoA: 920,
  },
  // Arauto das Sombras: uma tabela por alma, com os mesmos caminhos. Os quadros e os danos dos cinco golpes de base são os da ficha dele.
  almas: { // Fluxo: tai chi e baguazhang
    S: g('palma', [7, 4, 11], 330, 3, 4, -1, { alc: 0.15 }), SS: g('chicote', [9, 4, 13], 400, 4, 4, -2, { alc: 0.3 }), SSS: g('nuvem', [12, 5, 15], 540, 6, 0, -4, { alc: 0.25, derruba: true, empurra: 12 }), // Mãos de Nuvem
    C: g('baixo', [9, 4, 13], 380, 4, 3, -3), CC: g('lotus', [12, 5, 18], 470, 5, 0, -6, { derruba: true }), CS: g('chicote', [9, 4, 13], 400, 4, 4, -2, { alc: 0.3 }), CSS: g('nuvem', [12, 5, 15], 520, 6, 0, -4, { alc: 0.25, derruba: true, empurra: 12 }), // Rio que Volta
    SC: g('baixo', [9, 4, 13], 380, 4, 3, -3), SSC: g('serpente', [11, 6, 19], 460, 5, 0, -7, { lanca: 8.2 }), SCS: g('palma', [7, 4, 11], 330, 3, 4, -1, { alc: 0.2 }), SCSS: g('roda', [22, 6, 20], 610, 6, 0, -7, { alc: 0.3, derruba: true, empurra: 10 }), // Oito Palmas
    // >>> forte
    F: g('espiral', [13, 6, 18], 700, 6, 0, -5, { carrega: true, derruba: true, alc: 0.25, empurra: 11 }), SF: g('encosto', [13, 5, 20], 450, 6, 0, -6, { tonteia: 0.7 }), // Encosto da Montanha
    SSF: g('roda', [22, 6, 20], 630, 6, 0, -8, { alc: 0.3, derruba: true, empurra: 11 }), CF: g('garca', [13, 6, 20], 480, 5, 0, -7, { alc: 0.25, quebra: true, derruba: true }), // Asas da Garça
    SCF: g('serpente', [13, 6, 21], 440, 5, 0, -8, { lanca: 7.8 }), CSF: g('encosto', [14, 5, 22], 470, 6, 0, -8, { quebra: true, tonteia: 0.75 }), // Porta que Cede
    DF: g('espiral', [13, 6, 20], 560, 6, 0, -7, { avanca: 11, derruba: true, empurra: 9 }), EF: g('garca', [10, 6, 20], 420, 5, 0, -5, { avanca: 12, tonteia: 0.6 }), // Passo de Seda, Troco da Garça
    PC: g('voadora', [6, 9, 13], 320, 3, 6, -2), PF: g('mergulho', [13, 6, 25], 540, 7, 0, -9, { derruba: true }), PCF: g('mergulho', [11, 6, 25], 460, 7, 0, -9, { derruba: true }), // Lua no Poço
    // <<<
    H: [g('habilidade', [10, 6, 20], 0, 0, 0, 0)], A: [12, 6, 26], danoA: 840,
  },
  almas_impacto: { // Impacto: muay thai
    S: g('jab', [7, 4, 12], 380, 4, 4, -2, { alc: 0.1 }), SS: g('cotovelo', [10, 5, 15], 470, 5, 3, -3, { alc: 0.1 }), SSS: g('cruzado', [13, 6, 19], 640, 7, 0, -6, { derruba: true, empurra: 9 }), // Três Ossos
    C: g('joelho', [10, 5, 15], 450, 5, 3, -3), CC: g('canela', [13, 5, 20], 520, 6, 0, -6, { derruba: true }), CS: g('cotovelo', [10, 5, 15], 450, 5, 3, -3, { alc: 0.1 }), CSS: g('cruzado', [13, 6, 19], 620, 7, 0, -6, { derruba: true, empurra: 9 }), // Sem Fôlego
    SC: g('canela', [11, 5, 17], 440, 5, 3, -4), SSC: g('uper', [12, 6, 21], 500, 6, 0, -8, { lanca: 8 }), SCS: g('cotovelo', [10, 5, 15], 450, 5, 3, -3, { alc: 0.1 }), SCSS: g('clinche', [26, 6, 24], 700, 7, 0, -9, { alc: 0.2, derruba: true }), // Abraço do Ringue
    // >>> forte
    F: g('martelo', [14, 7, 21], 820, 8, 0, -7, { carrega: true, quebra: true, derruba: true }), SF: g('ombrada', [13, 5, 21], 500, 6, 0, -6, { tonteia: 0.75 }), // Gancho no Fígado
    SSF: g('clinche', [26, 6, 24], 720, 7, 0, -10, { alc: 0.2, derruba: true }), CF: g('canelaAlta', [15, 6, 24], 590, 7, 0, -8, { derruba: true, empurra: 9 }), // Canela na Têmpora
    SCF: g('uper', [14, 6, 23], 480, 6, 0, -9, { lanca: 7.8 }), CSF: g('machado', [16, 6, 25], 560, 7, 0, -9, { quebra: true, tonteia: 0.75 }), // Calcanhar que Cai
    DF: g('joelhoVoa', [15, 7, 24], 640, 7, 0, -9, { avanca: 11, derruba: true, empurra: 9 }), EF: g('teep', [11, 6, 21], 460, 5, 0, -6, { avanca: 8, parede: true, empurra: 11 }), // Joelho Voador, Porta na Cara
    PC: g('voadora', [7, 9, 14], 360, 4, 6, -2), PF: g('mergulho', [14, 6, 27], 610, 8, 0, -10, { derruba: true }), PCF: g('mergulho', [12, 6, 27], 520, 8, 0, -10, { derruba: true }), // Cotovelo do Céu
    // <<<
    H: [g('habilidade', [10, 6, 20], 0, 0, 0, 0)], A: [14, 6, 28], danoA: 960,
  },
  almas_umbra: { // Sombra: ninjutsu
    S: g('dedos', [5, 3, 9], 300, 3, 4, -1, { alc: 0.2 }), SS: g('faca', [7, 3, 11], 370, 3, 4, -1, { alc: 0.2 }), SSS: g('armada', [10, 4, 14], 500, 5, 0, -4, { alc: 0.2, derruba: true, empurra: 9 }), // Três Cortes sem Faca
    C: g('tabi', [8, 3, 12], 360, 3, 3, -2, { alc: 0.2 }), CC: g('compasso', [11, 5, 17], 440, 5, 0, -6, { alc: 0.3, derruba: true }), CS: g('faca', [7, 3, 11], 370, 3, 4, -1, { alc: 0.2 }), CSS: g('armada', [10, 4, 14], 480, 5, 0, -4, { alc: 0.2, derruba: true, empurra: 9 }), // Vento por Baixo da Porta
    SC: g('tabi', [8, 3, 12], 350, 3, 3, -2, { alc: 0.2 }), SSC: g('sobe', [10, 5, 18], 430, 5, 0, -7, { alc: 0.15, lanca: 8.4 }), SCS: g('dedos', [5, 3, 9], 300, 3, 4, -1, { alc: 0.25 }), SCSS: g('agulhas', [24, 5, 20], 580, 6, 0, -8, { alc: 0.4, derruba: true, empurra: 9 }), // Cem Agulhas
    // >>> forte
    F: g('fantasma', [12, 5, 16], 680, 6, 0, -5, { carrega: true, derruba: true, alc: 0.5, empurra: 10 }), SF: g('lateral', [12, 5, 19], 420, 5, 0, -5, { alc: 0.3, tonteia: 0.7 }), // Calcanhar no Escuro
    SSF: g('agulhas', [24, 5, 20], 600, 6, 0, -8, { alc: 0.4, derruba: true, empurra: 9 }), CF: g('queixada', [13, 5, 20], 460, 5, 0, -7, { alc: 0.2, derruba: true }), // Meia-Volta do Vulto
    SCF: g('sobe', [12, 5, 20], 420, 5, 0, -8, { alc: 0.15, lanca: 7.8 }), CSF: g('machado', [14, 5, 22], 450, 6, 0, -8, { quebra: true, tonteia: 0.75 }), // Telha Solta
    DF: g('voa', [12, 7, 20], 540, 6, 0, -7, { avanca: 14, derruba: true, empurra: 9 }), EF: g('emboscada', [8, 5, 18], 410, 5, 0, -4, { avanca: 14, tonteia: 0.6 }), // Passo sem Dono, Emboscada
    PC: g('voadora', [6, 9, 12], 310, 3, 6, -2), PF: g('mergulho', [12, 6, 24], 520, 7, 0, -9, { derruba: true }), PCF: g('mergulho', [10, 6, 24], 440, 7, 0, -9, { derruba: true }), // Cai do Teto
    // <<<
    H: [g('habilidade', [10, 6, 20], 0, 0, 0, 0)], A: [11, 6, 25], danoA: 860,
  },
  // Guerreiro das Sombras: uma tabela por arma, com os mesmos caminhos, para a sequência continuar quando ele troca no meio. `dardo`: em vez de bater com a mão, solta uma lança de sombra que voa até `alcance` metros. `recuo`: quanto empurra quem defende
  sombra: { // Punhos e magia
    S: g('jab', [6, 4, 11], 340, 3, 5, -1, { alc: 0.22 }), SS: g('chicote', [8, 5, 13], 390, 4, 4, -2, { alc: 0.5 }), SSS: g('impacto', [10, 6, 16], 510, 6, 0, -5, { alc: 0.3, derruba: true, empurra: 14 }), // Três Véus
    C: g('rasteira', [9, 5, 14], 410, 4, 3, -3), CC: g('meiaLua', [10, 5, 18], 430, 5, 0, -6, { derruba: true }), CS: g('chicote', [8, 5, 13], 390, 4, 4, -2, { alc: 0.5 }), CSS: g('impacto', [10, 6, 17], 490, 6, 0, -6, { alc: 0.3, derruba: true, empurra: 14 }), // Maré Escura
    SC: g('rasteira', [9, 5, 14], 390, 4, 3, -3), SSC: g('garra', [11, 6, 20], 450, 5, 0, -7, { lanca: 8.3 }), // Garra que Sobe
    // >>> forte
    F: g('lancaVeu', [16, 5, 22], 540, 5, 0, -6, { carrega: true, derruba: true, dardo: { alcance: 6, veloc: 24, tam: 1 } }), SF: g('estalo', [12, 5, 21], 430, 6, 0, -6, { tonteia: 0.72 }), // Estalo do Véu
    SSF: g('rajada', [23, 6, 22], 620, 6, 0, -8, { alc: 0.4, parede: true, empurra: 13 }), CF: g('garra', [13, 6, 22], 460, 5, 0, -8, { lanca: 7.8 }), // Garra que Sobe
    SCF: g('garra', [13, 6, 22], 430, 5, 0, -8, { lanca: 7.6 }), CSF: g('estalo', [14, 5, 23], 460, 6, 0, -8, { quebra: true, tonteia: 0.75 }), // Véu Partido
    DF: g('cometa', [13, 6, 22], 540, 6, 0, -7, { avanca: 12, derruba: true, empurra: 9 }), EF: g('emboscada', [9, 6, 20], 410, 5, 0, -5, { avanca: 13, tonteia: 0.6 }), // Cometa Negro, Emboscada
    PC: g('voadora', [6, 9, 13], 320, 3, 6, -2), PF: g('chuva', [13, 6, 25], 530, 7, 0, -9, { derruba: true }), PCF: g('chuva', [11, 6, 25], 450, 7, 0, -9, { derruba: true }), // Queda do Véu
    // <<<
    H: [g('habilidade', [16, 88, 24], 1690, 6, 0, -12, { armadura: 7, hiper: true })], A: [14, 6, 26], danoA: 890,
  },
  sombra_espada: { // Espada e escudo
    S: g('corte', [8, 5, 13], 430, 4, 4, -2), SS: g('bate', [10, 5, 15], 450, 5, 4, -1, { desequilibra: true }), SSS: g('estocada', [11, 6, 17], 560, 6, 0, -6, { derruba: true, empurra: 9 }), // Muralha Negra
    C: g('avanco', [10, 5, 15], 460, 5, 3, -3, { empurra: 5 }), CC: g('aro', [12, 5, 20], 470, 6, 0, -6, { derruba: true }), CS: g('corte', [8, 5, 13], 430, 4, 4, -2), CSS: g('estocada', [11, 6, 18], 540, 6, 0, -6, { derruba: true, empurra: 9 }), // Marcha do Eclipse
    SC: g('avanco', [10, 5, 15], 440, 5, 3, -3, { empurra: 5 }), SSC: g('ascende', [11, 6, 20], 500, 5, 0, -7, { lanca: 8.2 }), // Corte Ascendente
    SCS: g('molinete', [10, 5, 16], 440, 5, 4, -4), SCSS: g('estocada', [11, 6, 18], 520, 6, 0, -7, { derruba: true, empurra: 9 }), // Roda da Coroa
    // >>> forte
    F: g('giro', [17, 6, 25], 640, 7, 0, -9, { carrega: true, derruba: true, empurra: 8 }), SF: g('aro', [13, 5, 22], 470, 6, 0, -6, { tonteia: 0.75 }), // Aro do Véu
    SSF: g('triplo', [25, 6, 25], 720, 6, 0, -9, { derruba: true }), CF: g('eclipse', [16, 6, 26], 600, 7, 0, -9, { quebra: true, derruba: true }), // Lâmina do Eclipse
    SCF: g('eclipse', [15, 6, 26], 560, 7, 0, -9, { derruba: true }), CSF: g('aro', [14, 5, 23], 480, 6, 0, -8, { quebra: true, tonteia: 0.8 }), // Portão Fechado
    DF: g('investida', [15, 7, 24], 620, 7, 0, -7, { avanca: 10, parede: true, empurra: 13 }), EF: g('troco', [9, 6, 20], 480, 5, 0, -5, { avanca: 12.6, tonteia: 0.6 }), // Investida do Véu, Troco Escuro
    PC: g('voadora', [7, 9, 14], 380, 4, 6, -2), PF: g('crava', [14, 6, 28], 610, 8, 0, -10, { derruba: true }), PCF: g('crava', [12, 6, 28], 520, 8, 0, -10, { derruba: true }), // Lâmina Cravada
    // <<<
    H: [g('habilidade', [16, 88, 24], 1690, 6, 0, -12, { armadura: 7, hiper: true })], A: [14, 6, 26], danoA: 890,
  },
  sombra_machado: { // Machado de guerra: lento e comprido. Do quadro 8 em diante, golpe leve não o para. Tudo pesa, mas só o fim de cada sequência derruba
    S: g('varre', [13, 7, 20], 620, 6, 4, -4, { derruba: false, armadura: 8, recuo: 12 }), SS: g('talho', [15, 7, 22], 710, 7, 4, -5, { derruba: false, armadura: 8, recuo: 10, desequilibra: true }), SSS: g('onda', [16, 8, 24], 760, 8, 0, -7, { armadura: 8, recuo: 15, derruba: true, empurra: 12, alc: 0.35 }), // Ceifa das Sombras
    C: g('empurrao', [11, 5, 17], 480, 5, 6, -4, { derruba: false, empurra: 6, recuo: 12 }), CC: g('ceifa', [15, 7, 24], 600, 7, 0, -8, { armadura: 8, recuo: 12, derruba: true }), CS: g('talho', [15, 7, 22], 690, 7, 4, -5, { derruba: false, armadura: 8, recuo: 10, desequilibra: true }), CSS: g('onda', [16, 8, 25], 740, 8, 0, -8, { armadura: 8, recuo: 15, derruba: true, empurra: 12, alc: 0.35 }), // Lua Negra
    SC: g('empurrao', [11, 5, 17], 460, 5, 3, -4, { derruba: false, empurra: 8, recuo: 12 }), SSC: g('gancho', [15, 7, 25], 640, 7, 0, -8, { armadura: 8, recuo: 10, lanca: 8 }), // Gancho do Abismo
    SCS: g('demi', [11, 6, 18], 480, 5, 3, -4, { recuo: 10, tonteia: 0.35 }), SCSS: g('engancha', [15, 7, 25], 680, 7, 0, -8, { armadura: 8, recuo: 10, derruba: true, empurra: 2 }), // Barba do Carrasco
    // >>> forte
    F: g('racha', [22, 7, 30], 860, 9, 0, -10, { carrega: true, armadura: 8, recuo: 14, derruba: true }), SF: g('cabo', [12, 5, 22], 470, 6, 0, -6, { tonteia: 0.75 }), // Cabo do Carrasco
    SSF: g('moinho', [30, 8, 28], 900, 8, 0, -9, { armadura: 8, recuo: 14, parede: true, empurra: 14 }), CF: g('ceifa', [17, 7, 27], 680, 7, 0, -9, { armadura: 8, recuo: 12, derruba: true }), // Ceifa Rasa
    SCF: g('ceifa', [16, 7, 27], 640, 7, 0, -9, { armadura: 8, recuo: 12, derruba: true }), CSF: g('racha', [20, 7, 30], 740, 9, 0, -10, { armadura: 8, quebra: true, derruba: true }), // Racha-Guarda
    DF: g('salto', [18, 7, 30], 800, 9, 0, -9, { avanca: 9.4, armadura: 8, recuo: 14, derruba: true, empurra: 9 }), EF: g('cabo', [10, 6, 22], 450, 6, 0, -6, { avanca: 12, tonteia: 0.6 }), // Salto do Carrasco, Troco do Cabo
    PC: g('voadora', [8, 9, 16], 420, 5, 6, -3), PF: g('tomba', [16, 6, 32], 780, 9, 0, -12, { derruba: true }), PCF: g('tomba', [14, 6, 32], 660, 9, 0, -12, { derruba: true }), // Machado que Tomba
    // <<<
    H: [g('habilidade', [16, 88, 24], 1690, 6, 0, -12, { armadura: 7, hiper: true })], A: [14, 6, 26], danoA: 890,
  },
  automato: {
    S: g('pistao', [7, 4, 14], 265, 4, 5, -2), SS: g('soco2', [8, 5, 16], 310, 4, 4, -3, { bocal: 'Right' }), SSS: g('martelada', [12, 6, 22], 530, 6, 0, -7, { derruba: true, empurra: 11, vapor: true }), // Ciclo de Pistão
    SC: g('joelho', [10, 5, 16], 395, 4, 4, -3), SCS: g('soco3', [13, 6, 24], 530, 6, 0, -8, { lanca: 8.6, vapor: true }), // Válvula Dupla
    C: g('baixo', [10, 5, 16], 350, 3, 3, -4), CC: g('jatoPe', [11, 5, 18], 440, 4, 4, -2, { cancelaH: true }), // Caldeira em Fúria: emenda direto no jato
    // >>> forte
    F: g('canhao', [18, 6, 26], 570, 7, 0, -8, { carrega: true, vapor: true, parede: true, empurra: 12 }), SF: g('morsa', [14, 6, 24], 440, 6, 0, -7, { tonteia: 0.75 }), // Morsa a Vapor
    SSF: g('rebite', [24, 6, 24], 600, 6, 0, -9, { quebra: true, derruba: true, empurra: 8 }), CF: g('volante', [18, 6, 26], 540, 6, 0, -9, { derruba: true, empurra: 9 }), // Volante
    SCF: g('volante', [17, 6, 26], 500, 6, 0, -9, { tonteia: 0.7 }), DF: g('trem', [16, 7, 26], 560, 7, 0, -9, { avanca: 9.6, parede: true, empurra: 13 }), // Trem das Seis
    EF: g('morsa', [11, 6, 24], 390, 6, 0, -7, { avanca: 9.5, tonteia: 0.6 }), PC: g('voadora', [7, 9, 14], 320, 4, 6, -2), PF: g('estaca', [15, 6, 28], 580, 8, 0, -11, { derruba: true }), PCF: g('estaca', [13, 6, 28], 490, 8, 0, -11, { derruba: true }),
    // <<<
    H: [g('habilidade', [15, 17, 26], 615, 5, 0, -8), g('habilidade2', [8, 6, 18], 880, 7, 0, -10, { custo: 8 }), g('habilidade3', [10, 8, 20], 395, 5, 0, -8, { custo: 8 })], A: [10, 8, 30], danoA: 700,
  },
  vael: { // golpes leves, limpos e sem brecha: quase todos deixam a mão no bolso
    S: g('dorso', [6, 5, 12], 380, 4, 5, -1), SS: g('palma', [8, 5, 14], 400, 4, 4, -2), SSS: g('gira', [13, 6, 22], 620, 7, 0, -7, { derruba: true }), // Tese, Antítese, Síntese
    SSC: g('lateral', [12, 6, 21], 560, 6, 0, -6, { parede: true, empurra: 12, derruba: true, alc: 0.2 }), // Fora de Questão
    C: g('fouette', [9, 5, 14], 380, 4, 4, -3), CC: g('alto', [11, 6, 18], 480, 5, 3, -4), CS: g('dedo', [9, 5, 16], 300, 4, 5, -3, { alc: 0.15 }), CSS: g('duas', [14, 6, 23], 620, 7, 0, -8, { quebra: true, derruba: true, empurra: 9 }), // As Duas Mãos
    SC: g('chasse', [10, 5, 16], 420, 5, 3, -3, { alc: 0.2 }), SCS: g('revers', [12, 6, 20], 560, 6, 0, -6, { lanca: 7.4 }), // Réplica
    // >>> forte
    F: g('nega', [15, 6, 22], 760, 8, 0, -8, { carrega: true, derruba: true, empurra: 9, alc: 0.25 }), SF: g('dedo', [12, 6, 20], 420, 6, 0, -6, { tonteia: 0.75, alc: 0.15 }), // Silêncio
    SSF: g('duas', [15, 6, 24], 640, 7, 0, -8, { quebra: true, derruba: true, empurra: 9 }), CF: g('lateral', [14, 6, 24], 600, 7, 0, -8, { derruba: true, parede: true, empurra: 12, alc: 0.2 }), CSF: g('gira', [14, 6, 24], 620, 7, 0, -8, { derruba: true }), // Ponto Final
    DF: g('passo', [14, 7, 24], 660, 7, 0, -8, { avanca: 8.8, parede: true, empurra: 12, alc: 0.2 }), EF: g('varre', [11, 5, 21], 460, 5, 0, -7, { avanca: 8, derruba: true }), PC: g('voadora', [7, 9, 14], 400, 4, 6, -2), PF: g('calcanhar', [14, 6, 27], 640, 8, 0, -10, { derruba: true }), PCF: g('calcanhar', [12, 6, 27], 560, 8, 0, -10, { derruba: true }),
    // <<<
    H: [g('habilidade', [26, 6, 26], 900, 6, 0, -4)], A: [14, 6, 28], danoA: 760, // a Ruptura de Teto: 1000 menos 10%, e a vida do rival fica trancada onde parou
  },
  cronos: { // `pistao`: quanto o antebraço avança sobre as hastes no impacto (m) · `ambar`: estoura em fragmentos do tempo · `intimida`: deixa o rival Intimidado na hora
    S: g('jab', [9, 5, 14], 480, 5, 4, -3, { pistao: 0.16 }), SS: g('cruzado', [11, 6, 16], 560, 5, 3, -4, { pistao: 0.34, alc: 0.3 }), SSS: g('esmaga', [13, 6, 19], 690, 7, 0, -8, { derruba: true, ambar: true }), // Alta Costura
    SSC: g('sola', [13, 6, 22], 560, 6, 0, -7, { parede: true, empurra: 12, derruba: true }), // Olho da Rua
    C: g('chassis', [10, 5, 15], 450, 5, 4, -4, { freia: true }), SC: g('chassis', [10, 5, 15], 430, 5, 4, -4, { freia: true }), SCS: g('uper', [12, 6, 22], 620, 6, 0, -8, { lanca: 7.8, pistao: 0.24, ambar: true }), // Imposto de Renda
    CS: g('gancho', [11, 6, 17], 520, 5, 4, -4), CSS: g('esmaga', [13, 6, 19], 660, 7, 0, -8, { derruba: true, ambar: true }), CC: g('joelho', [12, 6, 18], 480, 5, 4, -5), CCS: g('uper', [12, 6, 22], 600, 6, 0, -8, { lanca: 7.8, pistao: 0.24, ambar: true }), // Hora Extra
    // >>> forte
    F: g('acerto', [15, 7, 22], 840, 9, 0, -10, { carrega: true, armadura: 7, derruba: true, ambar: true, intimida: true }), SF: g('chapeleiro', [13, 6, 22], 520, 6, 0, -7, { tonteia: 0.75 }), // Aperto de Mão
    SSF: g('pistoes', [26, 6, 26], 760, 6, 0, -9, { quebra: true, derruba: true, empurra: 9, pistao: 0.3 }), CF: g('luva', [16, 6, 26], 640, 7, 0, -9, { derruba: true, empurra: 8 }), // Tapa de Luva
    CSF: g('luva', [15, 6, 26], 600, 7, 0, -8, { quebra: true, tonteia: 0.7 }), DF: g('negocio', [16, 7, 26], 720, 8, 0, -9, { avanca: 8.6, armadura: 8, parede: true, empurra: 13, pistao: 0.3 }), // Negócio Fechado
    EF: g('troco', [12, 6, 22], 520, 6, 0, -8, { avanca: 8.6, derruba: true, pistao: 0.24 }), PC: g('voadora', [8, 9, 16], 420, 4, 6, -3), PF: g('cofre', [15, 7, 30], 700, 9, 0, -11, { derruba: true, ambar: true }), PCF: g('cofre', [13, 7, 30], 600, 9, 0, -11, { derruba: true, ambar: true }),
    // <<<
    H: [g('habilidade', [14, 8, 20], 0, 0, 0, 0)], A: [15, 6, 30], danoA: 940, // a Volta Temporal não bate: desfaz
  },
};
/** Sequências com nome, na ordem em que aparecem na lista de golpes e nas provas de combo. H = habilidade; T = troca de arma: o golpe seguinte já sai da próxima. */
export const SEQUENCIAS = {
  kaelen: SEQUENCIAS_KAELEN, kaelen_zero: SEQUENCIAS_ZERO, kaelen_colosso: SEQUENCIAS_COLOSSO, kaelen_espectro: SEQUENCIAS_ESPECTRO,
  vael: [['SSS', 'Tese, Antítese, Síntese'], ['SSC', 'Fora de Questão'], ['CSS', 'As Duas Mãos'], ['SCS', 'Réplica'], ['H', 'Ruptura de Teto'], ['SF', 'Silêncio'], ['SSF', 'Nada a Declarar'], ['CF', 'Porta de Saída'], ['CSF', 'Ponto Final'], ['F', 'Palma do Vazio'], ['DF', 'Passo de Salão'], ['EF', 'Pé de Página'], ['PF', 'Veto']],
  original: [['SSS', 'Três Machadadas'], ['CC', 'Corta-Raiz'], ['CS', 'Broto Alto'], ['SCC', 'Galho Partido'], ['SSCC', 'Quatro Estações'], ['H', 'Raízes Vivas'], ['SF', 'Nó de Madeira'], ['SSF', 'Três Raízes'], ['CF', 'Tronco Rolante'], ['SCF', 'Galho Quebrado'], ['F', 'Machado do Cerne'], ['FF', 'Machado e Tronco'], ['DF', 'Cervo em Disparada'], ['EF', 'Raiz Traiçoeira'], ['PF', 'Queda do Carvalho'], ['PCF', 'Folha e Trovão']],
  bruto: [['SSS', 'Avalanche de Pedra'], ['SSC', 'Quebra-Costelas'], ['CC', 'Fissura Baixa'], ['SCS', 'Britadeira'], ['HHH', 'Impacto Terrestre'], ['SF', 'Testa de Pedra'], ['SSF', 'Trovão Seco'], ['CF', 'Moinho de Rocha'], ['SCF', 'Pedra Arrancada'], ['F', 'Desenterro'], ['DF', 'Estouro da Manada'], ['EF', 'Eco da Montanha'], ['PF', 'Cometa']],
  septico: [['SSSS', 'Fúria Pestilenta'], ['SSC', 'Ferrão Dorsal'], ['CSS', 'Bote Tóxico'], ['HHH', 'Disparo de Lodo'], ['SF', 'Dupla Infecção'], ['SSF', 'Ciclone de Bile'], ['CF', 'Tesoura de Brejo'], ['CSF', 'Praga Giratória'], ['F', 'Arado Podre'], ['DF', 'Bote Rastejante'], ['EF', 'Ferrão de Fuga'], ['PF', 'Chuva Ácida']],
  vanguarda: [['SSS', 'Falange de Aço'], ['SSC', 'Quebra-Linha'], ['CSC', 'Avanço Marcial'], ['CCSC', 'Porta de Bronze'], ['SCS', 'Muralha Viva'], ['HHH', 'Investida de Escudo'], ['SF', 'Por Cima do Muro'], ['SSF', 'Muro que Avança'], ['CF', 'Sentença de Ferro'], ['CSF', 'Portão Giratório'], ['F', 'Giro do Bastião'], ['FF', 'Portas Fechadas'], ['DF', 'Carga do Bastião'], ['EF', 'Troco do Escudo'], ['PF', 'Bigorna']],
  imperial: [['SSS', 'Falange Imperial'], ['SSC', 'Quebra-Linha'], ['CSC', 'Ceifa do Leão'], ['SCSS', 'Presa do Leão'], ['H', 'Lança Caçadora de Demônios'], ['SF', 'Cabo do Leão'], ['SSF', 'Chuva de Lanças'], ['CF', 'Roda Solar'], ['CSF', 'Estandarte Erguido'], ['F', 'Arremate do Portão'], ['DF', 'Carga da Cavalaria'], ['EF', 'Resposta Imperial'], ['PF', 'Bandeira Cravada']],
  laminar: [['SSSS', 'Tempestade de Aço'], ['SSCC', 'Lâmina Giratória'], ['CSC', 'Finta Letal'], ['CCC', 'Roda de Navalha'], ['SCC', 'Volta do Mundo'], ['HHH', 'Dança Carmesim'], ['SF', 'Pinça de Prata'], ['SSF', 'Hélice de Sangue'], ['CF', 'Meia-Lua'], ['CSF', 'Tesoura do Alfaiate'], ['F', 'Guilhotina'], ['DF', 'Risco Carmesim'], ['EF', 'Fio de Volta'], ['PF', 'Mergulho do Falcão']],
  lord: [['SSSS', 'Florada de Aço'], ['SSC', 'Pétala ao Vento'], ['CSS', 'Dança da Flor'], ['SCSS', 'Vento do Monte'], ['H', 'Jardim do Lord Demônio'], ['SF', 'Punho do Lótus'], ['SSF', 'Três Pétalas'], ['CF', 'Queda da Flor'], ['CSF', 'Corte da Lua Partida'], ['F', 'Iai do Demônio'], ['DF', 'Travessia Rubra'], ['EF', 'Eco da Pétala'], ['PF', 'Lua que Cai']],
  lobisomem: [['SSSS', 'Frenesi Lupino'], ['SSC', 'Chicote de Cauda'], ['CSC', 'Bote da Matilha'], ['HHH', 'Corrente do Abismo'], ['SF', 'Rasga e Morde'], ['SSF', 'Fúria da Matilha'], ['CF', 'Lua Cheia'], ['CSF', 'Quarto Minguante'], ['F', 'Dilacera'], ['DF', 'Caçada'], ['EF', 'Cauda de Fuga'], ['PF', 'Eclipse']],
  anubis: [['SSS', 'Três Pesos'], ['C', 'Rasteira de Areia'], ['SSC', 'Tapete do Deserto'], ['SCS', 'Voo do Ba'], ['CSS', 'Livro dos Mortos'], ['H', 'Julgamento'], ['SF', 'Contrapeso'], ['SSF', 'Khamsin'], ['CF', 'Redemoinho do Nilo'], ['CSF', 'Barca do Sol'], ['F', 'A Pena da Verdade'], ['DF', 'Marcha dos Mortos'], ['EF', 'Miragem'], ['PF', 'Sentença que Cai']],
  espantalho: [['SSS', 'Detonação de Faísca'], ['C', 'Rasteira de Palha'], ['CCS', 'Pé de Vento'], ['CSS', 'Nó Cego'], ['SCS', 'Milharal em Chamas'], ['SCCC', 'Boneco de Corda'], ['H', 'Colheita de Cinzas'], ['SSF', 'Bala de Pesadelo'], ['SSFFF', 'Tambor de Pesadelos'], ['SSFFS', 'Coronhada'], ['SF', 'Sussurro'], ['CF', 'Colheita Rasa'], ['CSF', 'Roda da Foice'], ['F', 'Foice do Espantalho'], ['FF', 'Segunda Colheita'], ['DF', 'Vento no Milharal'], ['EF', 'Tiro pelas Costas'], ['PF', 'Corvo que Desce']],
  behemoth: [['SSS', 'Era do Gelo'], ['CSS', 'Presa da Terra'], ['SSC', 'Queda do Mamute'], ['SCS', 'Varal de Pedra'], ['H', 'Investida Jurássica'], ['SF', 'Testa de Osso'], ['SSF', 'Concha Partida'], ['CF', 'Chifre que Desperta'], ['CSF', 'Chuva de Meteoros'], ['F', 'Marreta de Amonita'], ['DF', 'Estouro Fóssil'], ['EF', 'Osso Duro'], ['PF', 'Queda do Meteoro']],
  peste: [['SSS', 'Primeira Consulta'], ['CSS', 'Autópsia'], ['SSC', 'Boas Maneiras'], ['H', 'Destilação Rubra'], ['SF', 'Tampa do Caixão'], ['SSF', 'Três Bisturis'], ['CF', 'Sangria'], ['CSF', 'Incisão em Cruz'], ['F', 'Seca-Veias'], ['DF', 'Flecha'], ['EF', 'Resposta do Médico'], ['PF', 'Queda do Corvo']],
  arauto: [['SSS', 'Três na Linha'], ['CCC', 'Caminho mais Curto'], ['CSS', 'Fio Terra'], ['SSC', 'Coice de Bobina'], ['SCS', 'Curto na Nuca'], ['H', 'Curto-Circuito'], ['SF', 'Estalo Reverso'], ['SSF', 'Bobina Partida'], ['CF', 'Martelo da Bobina'], ['SCF', 'Arco Voltaico'], ['CSF', 'Corrente Alternada'], ['F', 'Uma Polegada'], ['DF', 'Passo de Relâmpago'], ['EF', 'Interceptação'], ['PF', 'Para-Raios']],
  trovao: [['SSS', 'Três Trovões'], ['SSC', 'Encontrão da Caveira'], ['CSS', 'Quebra-Postura'], ['H', 'Punho do Trovão Negro'], ['SF', 'Punho Reverso'], ['SSF', 'Tempestade de Punhos'], ['CF', 'Sobremão'], ['SCF', 'Martelada Dupla'], ['CSF', 'Chifrada'], ['F', 'Martelo da Tempestade'], ['DF', 'Punho Cadente'], ['EF', 'Troco Relâmpago'], ['PF', 'Queda do Raio']],
  eclipse: [['SSS', 'Golpes Rúnicos de Magma'], ['CCC', 'Cerco Solar'], ['CSS', 'Aurora Negra'], ['SSC', 'Porta de Basalto'], ['SCS', 'Penumbra'], ['H', 'Colapso Solar'], ['SF', 'Cruz de Correntes'], ['SSF', 'Moinho do Eclipse'], ['CF', 'Grilhão Baixo'], ['SCF', 'Corrente Solar'], ['CSF', 'Peso do Sol'], ['F', 'Coroa de Eclipse'], ['DF', 'Marcha do Sol Negro'], ['EF', 'Resposta de Cinza'], ['PF', 'Poente']],
  chamas: [['SSS', 'Punhos de Lava'], ['C', 'Erupção de Pata'], ['CCC', 'Roda de Fogo'], ['SSCC', 'Anel de Brasa'], ['CSS', 'Boca do Vulcão'], ['CSCS', 'Clinche de Magma'], ['SSCSS', 'Dança do Vulcão'], ['H', 'Catástrofe Solar'], ['SF', 'Cotovelo em Brasa'], ['SSF', 'Metralha de Magma'], ['CF', 'Mordida do Crânio'], ['CSF', 'Rosnado de Lava'], ['F', 'Marreta do Vulcão'], ['DF', 'Meteoro Rasante'], ['EF', 'Volta da Fênix'], ['PF', 'Queda do Sol']],
  almas: [['SSS', 'Mãos de Nuvem'], ['SSC', 'Serpente que Sobe'], ['CSS', 'Rio que Volta'], ['CC', 'Folha de Lótus'], ['SCSS', 'Oito Palmas'], ['SF', 'Encosto da Montanha'], ['SSF', 'Roda dos Oito Trigramas'], ['CF', 'Asas da Garça'], ['CSF', 'Porta que Cede'], ['F', 'Palma Espiral'], ['DF', 'Passo de Seda'], ['EF', 'Troco da Garça'], ['PF', 'Lua no Poço'], ['H', 'Convocação de Almas']],
  almas_impacto: [['SSS', 'Três Ossos'], ['SSC', 'Queixo para Cima'], ['CSS', 'Sem Fôlego'], ['CC', 'Canela Seca'], ['SCSS', 'Abraço do Ringue'], ['SF', 'Gancho no Fígado'], ['SSF', 'Clinche de Pra Jiad'], ['CF', 'Canela na Têmpora'], ['CSF', 'Calcanhar que Cai'], ['F', 'Martelo da Lua Negra'], ['DF', 'Joelho Voador'], ['EF', 'Porta na Cara'], ['PF', 'Cotovelo do Céu'], ['H', 'Convocação de Almas']],
  almas_umbra: [['SSS', 'Três Cortes sem Faca'], ['SSC', 'Garra do Poço'], ['CSS', 'Vento por Baixo da Porta'], ['CC', 'Compasso Escuro'], ['SCSS', 'Cem Agulhas'], ['SF', 'Calcanhar no Escuro'], ['SSF', 'Chuva de Agulhas'], ['CF', 'Meia-Volta do Vulto'], ['CSF', 'Telha Solta'], ['F', 'Golpe Fantasma'], ['DF', 'Passo sem Dono'], ['EF', 'Emboscada'], ['PF', 'Cai do Teto'], ['H', 'Convocação de Almas']],
  sombra: [['SSS', 'Três Véus'], ['SSC', 'Garra que Sobe'], ['CSS', 'Maré Escura'], ['CC', 'Meia-Lua do Véu'], ['H', 'Arsenal do Abismo'], ['SF', 'Estalo do Véu'], ['SSF', 'Enxame de Punhos'], ['CSF', 'Véu Partido'], ['F', 'Lança do Véu'], ['DF', 'Cometa Negro'], ['EF', 'Emboscada'], ['PF', 'Queda do Véu'], ['STSTS', 'Três Formas'], ['CTSTF', 'Véu, Aço e Ruína']],
  sombra_espada: [['SSS', 'Muralha Negra'], ['SSC', 'Corte Ascendente'], ['CSS', 'Marcha do Eclipse'], ['CC', 'Batida de Aro'], ['SCSS', 'Roda da Coroa'], ['SF', 'Aro do Véu'], ['SSF', 'Três Cortes do Eclipse'], ['CF', 'Lâmina do Eclipse'], ['CSF', 'Portão Fechado'], ['F', 'Giro da Coroa Negra'], ['DF', 'Investida do Véu'], ['EF', 'Troco Escuro'], ['PF', 'Lâmina Cravada']],
  sombra_machado: [['SSS', 'Ceifa das Sombras'], ['SSC', 'Gancho do Abismo'], ['CSS', 'Lua Negra'], ['SCSS', 'Barba do Carrasco'], ['SF', 'Cabo do Carrasco'], ['SSF', 'Moinho das Sombras'], ['CF', 'Ceifa Rasa'], ['CSF', 'Racha-Guarda'], ['F', 'Racha-Mundo'], ['DF', 'Salto do Carrasco'], ['EF', 'Troco do Cabo'], ['PF', 'Machado que Tomba']],
  cronos: [['SSS', 'Alta Costura'], ['SSC', 'Olho da Rua'], ['SCS', 'Imposto de Renda'], ['CSS', 'Fio de Escócia'], ['CCS', 'Hora Extra'], ['H', 'Volta Temporal'], ['SF', 'Aperto de Mão'], ['SSF', 'Três Prestações'], ['CF', 'Tapa de Luva'], ['CSF', 'Luva de Pelica'], ['F', 'Acerto de Contas'], ['DF', 'Negócio Fechado'], ['EF', 'Troco Justo'], ['PF', 'Cofre que Cai']],
  automato: [['SSS', 'Ciclo de Pistão'], ['SCS', 'Válvula Dupla'], ['CC', 'Caldeira em Fúria'], ['HHH', 'Jato Propulsor'], ['SF', 'Morsa a Vapor'], ['SSF', 'Rebitadeira'], ['CF', 'Volante'], ['SCF', 'Virabrequim'], ['F', 'Canhão de Caldeira'], ['DF', 'Trem das Seis'], ['EF', 'Freio de Mão'], ['PF', 'Bate-Estaca']],
};
/** A ordem em que o Guerreiro das Sombras passa pelas armas. */
export const PROXIMO = { sombra: 'sombra_espada', sombra_espada: 'sombra_machado', sombra_machado: 'sombra', almas: 'almas_impacto', almas_impacto: 'almas_umbra', almas_umbra: 'almas' };
/** Dano somado de uma sequência inteira. */
/** Os golpes por que uma sequência passa, em ordem: [kit, animação]. O T muda de arma no meio. */
export const passosDe = (id, via) => { let k = id, v = ''; const l = []; for (const c of via) { if (c === 'T') { k = PROXIMO[k]; continue; } v += c; if (c !== 'H' && KITS[k][v]) l.push([k, KITS[k][v].anim]); } return l; };
export const danoDe = (id, via) => { let k = id, v = '', s = 0; for (const c of via) { if (c === 'T') { k = PROXIMO[k]; continue; } v += c; s += c === 'H' ? KITS[k].H[v.length - 1].dano : KITS[k][v]?.dano || 0; } return s; };
/** Nome da ação de um caminho: 'SSC' → 'chute_SSC'. */
export const nomeDe = (via) => ({ S: 'soco_', C: 'chute_', F: 'forte_' })[via.at(-1)] + via;
