// KAELEN — números dos golpes, nomes das sequências e estilo de luta. O formato é o de ./golpes.js.
// A ideia do kit: a mão de carne abre barato e a de ferro cobra. Quase toda sequência passa pelo ferro e fecha embaixo, na perna. Cada acerto acende um ponto do núcleo, e a habilidade o transforma no Zero (o kit de baixo), emendada até no fim de `SS`.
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
  // Transformação: 15 quadros à vista, no ombro e no antebraço, e o corpo vira. Não é um golpe, mas um golpe leve também não a interrompe
  H: [g('habilidade', [15, 2, 10], 0, 0, 0, 0, { armadura: 1, hiper: true })], A: [11, 6, 27], danoA: 750,
};
/** ZERO: desliza em vez de andar, e o que era do ferro passa para o braço de gelo, o de trás. Cada golpe que pega esfria o rival; as sequências terminam embaixo, tirando a perna dele. */
export const KIT_ZERO = {
  S: g('jab', [5, 4, 11], 310, 3, 5, -1), SS: g('direto', [7, 5, 14], 410, 5, 5, -2), SSS: g('gancho', [8, 5, 15], 430, 4, 5, -3), SSSS: g('sobremao', [11, 6, 22], 580, 8, 0, -8, { derruba: true }), SSSC: g('rasteira', [11, 7, 22], 540, 7, 0, -7, { derruba: true, varre: true }),
  SSC: g('baixo', [9, 5, 17], 440, 5, 5, -4, { desequilibra: true }), SSCS: g('uper', [10, 6, 22], 570, 7, 0, -8, { derruba: true }),
  SC: g('lado', [9, 5, 17], 420, 4, 5, -3), SCS: g('cotovelo', [9, 5, 19], 460, 6, 0, -5, { tonteia: 0.6 }), SCC: g('volta', [14, 7, 23], 610, 8, 0, -9, { derruba: true, empurra: 9 }),
  C: g('baixo', [9, 5, 15], 370, 4, 4, -3), CC: g('alto', [10, 6, 19], 470, 5, 4, -5), CCS: g('sobremao', [11, 6, 22], 590, 8, 0, -8, { derruba: true }),
  CS: g('gancho', [8, 5, 14], 360, 4, 5, -2), CSS: g('uper', [10, 6, 21], 580, 7, 0, -7, { derruba: true }), CSC: g('rasteira', [11, 7, 22], 550, 7, 0, -7, { derruba: true, varre: true }),
  F: g('marreta', [15, 6, 24], 760, 9, 0, -9, { carrega: true, derruba: true, empurra: 6 }),
  SF: g('cotovelo', [9, 5, 18], 440, 6, 0, -5, { tonteia: 0.6 }), SSF: g('costas', [14, 6, 23], 650, 8, 0, -9, { derruba: true, empurra: 12, parede: true }),
  CF: g('joelho', [12, 6, 21], 600, 7, 0, -8, { derruba: true }), SCF: g('voa', [13, 7, 23], 620, 8, 0, -9, { derruba: true, empurra: 11, parede: true }), CSF: g('costas', [13, 6, 23], 640, 8, 0, -9, { derruba: true, empurra: 12, parede: true }),
  DF: g('carrinho', [13, 10, 23], 620, 8, 0, -9, { avanca: 13, derruba: true, varre: true, empurra: 5 }), EF: g('teep', [10, 6, 19], 470, 5, 0, -6, { avanca: 9, empurra: 12, tonteia: 0.6 }),
  PC: g('voadora', [7, 9, 14], 390, 4, 6, -2), PF: g('estaca', [14, 6, 26], 650, 9, 0, -10, { derruba: true }), PCF: g('chuteQueda', [11, 6, 26], 540, 7, 0, -10, { derruba: true }),
  // Lança de Geada: a mão de gelo desce por trás e solta a lança rente ao chão. A faixa que ela deixa é a Trilha Glacial
  H: [g('habilidade', [19, 5, 23], 780, 8, 0, -6, { derruba: true, empurra: 6 })], A: [11, 6, 27], danoA: 780,
};
export const SEQUENCIAS_KAELEN = [['SSS', 'Três Pulsos'], ['SSSS', 'Sobrecarga'], ['SSSC', 'Corte de Circuito'], ['SSC', 'Rotina de Rua'], ['SSCS', 'Linha Quente'], ['SCS', 'Porta dos Fundos'], ['SCC', 'Baixa e Alta Tensão'], ['CCS', 'Troca de Fase'], ['CSS', 'Curto na Costela'], ['CSC', 'Aterramento'], ['H', 'Ativação do Código (vira o Zero)'],
  ['SF', 'Dobradiça'], ['SSF', 'Giro do Rotor'], ['CF', 'Contrapeso'], ['SCF', 'Salto de Código'], ['CSF', 'Volta Completa'], ['F', 'Peso Morto'], ['DF', 'Aríete'], ['EF', 'Sai da Frente'], ['PF', 'Bate-Estaca'], ['PCF', 'Queda de Tensão']];
export const SEQUENCIAS_ZERO = [['SSS', 'Três Graus Abaixo'], ['SSSS', 'Queda de Granizo'], ['SSSC', 'Chão Liso'], ['SSC', 'Canela Fria'], ['SSCS', 'Estalagmite'], ['SCS', 'Quina de Gelo'], ['SCC', 'Rodopio Polar'], ['CCS', 'Avalanche'], ['CSS', 'Fratura Fria'], ['CSC', 'Tira o Pé'], ['H', 'Lança de Geada'],
  ['SF', 'Lasca'], ['SSF', 'Coice do Inverno'], ['CF', 'Quebra-Gelo'], ['SCF', 'Salto da Geleira'], ['CSF', 'Volta do Norte'], ['F', 'Marreta de Gelo'], ['DF', 'Carrinho Glacial'], ['EF', 'Afasta'], ['PF', 'Estaca de Gelo'], ['PCF', 'Queda da Neve']];
export const ESTILO_ZERO = { nome: 'Sambo de combate', texto: 'Escola russa: um golpe por cima para abrir, uma perna tirada para fechar. O Zero faz tudo deslizando, sem frear entre um golpe e outro; a mão de ferro mede e segura, a de gelo pesa.', golpes: {
  jab: 'jab de ferro', direto: 'direto de gelo', gancho: 'gancho da frente', sobremao: 'casting (sobremão russo)', uper: 'gancho de baixo', cotovelo: 'cotovelada de gelo', marreta: 'marreta de gelo', baixo: 'chute baixo', alto: 'chute alto', lado: 'chute médio da frente', volta: 'calcanhar giratório', costas: 'coice girando', rasteira: 'rasteira rodada', teep: 'empurrão com a sola', joelho: 'joelhada na nuca presa', voa: 'voadora de lado', carrinho: 'carrinho deslizando', voadora: 'chute no ar', estaca: 'marreta em queda', chuteQueda: 'chute em queda' } };
export const ESTILO_KAELEN = { nome: 'Kickboxing holandês', texto: 'Escola de Amsterdã com vício de rua: mãos rápidas em sequência, sempre fechando num chute baixo. A mão de carne abre o caminho; a de ferro bate como martelo e defende como escudo.', golpes: {
  jab: 'jab', direto: 'direto de ferro', gancho: 'gancho curto', corpo: 'direto na costela', uper: 'gancho de baixo', cotovelo: 'cotovelo de ferro', sobremao: 'sobremão', martelo: 'martelo de punho', giro: 'punho giratório', salto: 'soco voador', baixo: 'chute baixo', ceifa: 'chute baixo que ceifa', troca: 'chute com troca de base', alto: 'chute alto', teep: 'empurrão com a sola', joelho: 'joelhada na nuca presa', investida: 'antebraço em corrida', voadora: 'joelho voador', estaca: 'martelo em queda', chuteQueda: 'chute em queda' } };
