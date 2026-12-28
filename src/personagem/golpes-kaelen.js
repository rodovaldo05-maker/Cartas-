// KAELEN — números dos golpes, nomes das sequências e estilo de luta. O formato é o de ./golpes.js.
// A ideia do kit: a mão de carne abre barato e a de ferro cobra. Quase toda sequência passa pelo ferro e fecha embaixo, na perna. Três acertos enchem o núcleo; a Ativação do Código emenda depois de `SS`, e sai maior se ele já estava cheio.
const g = (anim, saq, dano, hs, mais, menos, op = {}) => ({ anim, saq, dano, hs, mais, menos, ...op });
export const KIT_KAELEN = {
  // jab, direto de ferro, gancho e o quarto golpe: por cima, com o ferro, ou por baixo, com a canela
  S: g('jab', [5, 4, 11], 320, 3, 5, -1), SS: g('direto', [7, 5, 14], 400, 5, 5, -2), SSS: g('gancho', [8, 5, 15], 430, 4, 5, -3), SSSS: g('uper', [10, 6, 22], 540, 7, 0, -8, { derruba: true }), SSSC: g('ceifa', [10, 6, 22], 560, 7, 0, -7, { derruba: true, varre: true }),
  SSC: g('baixo', [9, 5, 18], 460, 5, 5, -4, { desequilibra: true }), SSCS: g('sobremao', [11, 6, 23], 570, 8, 0, -8, { derruba: true }),
  SC: g('baixo', [9, 5, 17], 420, 4, 5, -3, { desequilibra: true }), SCS: g('corpo', [10, 6, 21], 560, 7, 0, -7, { derruba: true, empurra: 9 }), SCC: g('alto', [11, 6, 23], 590, 7, 0, -9, { derruba: true }),
  C: g('baixo', [9, 5, 16], 370, 4, 4, -3), CC: g('troca', [9, 6, 18], 460, 5, 4, -4), CCS: g('sobremao', [11, 6, 23], 580, 8, 0, -8, { derruba: true }),
  CS: g('gancho', [8, 5, 14], 360, 4, 5, -2), CSS: g('corpo', [10, 6, 21], 590, 7, 0, -7, { derruba: true, empurra: 9 }), CSC: g('ceifa', [10, 6, 22], 570, 7, 0, -7, { derruba: true, varre: true }),
  // os fortes: todos do braço de ferro, menos o joelho e a sola
  F: g('martelo', [15, 6, 23], 750, 9, 0, -9, { carrega: true, derruba: true, empurra: 8 }),
  SF: g('cotovelo', [9, 5, 18], 440, 6, 0, -5, { tonteia: 0.6 }), SSF: g('giro', [14, 6, 23], 650, 8, 0, -9, { derruba: true, empurra: 11, parede: true }),
  CF: g('joelho', [12, 6, 22], 600, 7, 0, -8, { derruba: true }), SCF: g('salto', [13, 6, 23], 620, 8, 0, -9, { derruba: true, empurra: 10 }), CSF: g('giro', [13, 6, 23], 640, 8, 0, -9, { derruba: true, empurra: 11, parede: true }),
  DF: g('investida', [14, 8, 24], 640, 8, 0, -9, { avanca: 11.5, derruba: true, empurra: 10, armadura: 10 }), EF: g('teep', [10, 6, 20], 460, 5, 0, -6, { avanca: 8, empurra: 12, tonteia: 0.6 }),
  PC: g('voadora', [7, 9, 14], 390, 4, 6, -2), PF: g('estaca', [14, 6, 27], 640, 9, 0, -10, { derruba: true }), PCF: g('chuteQueda', [11, 6, 26], 540, 7, 0, -10, { derruba: true }),
  // Ativação do Código: 22 quadros à vista, no ombro e no antebraço, e um soco só
  H: [g('habilidade', [22, 6, 26], 900, 9, 0, -8, { derruba: true, empurra: 15, parede: true })], A: [11, 6, 27], danoA: 750,
};
export const SEQUENCIAS_KAELEN = [['SSS', 'Três Pulsos'], ['SSSS', 'Sobrecarga'], ['SSSC', 'Corte de Circuito'], ['SSC', 'Rotina de Rua'], ['SSCS', 'Linha Quente'], ['SCS', 'Porta dos Fundos'], ['SCC', 'Baixa e Alta Tensão'], ['CCS', 'Troca de Fase'], ['CSS', 'Curto na Costela'], ['CSC', 'Aterramento'], ['H', 'Ativação do Código'],
  ['SF', 'Dobradiça'], ['SSF', 'Giro do Rotor'], ['CF', 'Contrapeso'], ['SCF', 'Salto de Código'], ['CSF', 'Volta Completa'], ['F', 'Peso Morto'], ['DF', 'Aríete'], ['EF', 'Sai da Frente'], ['PF', 'Bate-Estaca'], ['PCF', 'Queda de Tensão']];
export const ESTILO_KAELEN = { nome: 'Kickboxing holandês', texto: 'Escola de Amsterdã com vício de rua: mãos rápidas em sequência, sempre fechando num chute baixo. A mão de carne abre o caminho; a de ferro bate como martelo e defende como escudo.', golpes: {
  jab: 'jab', direto: 'direto de ferro', gancho: 'gancho curto', corpo: 'direto na costela', uper: 'gancho de baixo', cotovelo: 'cotovelo de ferro', sobremao: 'sobremão', martelo: 'martelo de punho', giro: 'punho giratório', salto: 'soco voador', baixo: 'chute baixo', ceifa: 'chute baixo que ceifa', troca: 'chute com troca de base', alto: 'chute alto', teep: 'empurrão com a sola', joelho: 'joelhada na nuca presa', investida: 'antebraço em corrida', voadora: 'joelho voador', estaca: 'martelo em queda', chuteQueda: 'chute em queda' } };
