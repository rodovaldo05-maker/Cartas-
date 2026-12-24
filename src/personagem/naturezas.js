// Naturezas: as variantes jogáveis. Cada uma tem corpo próprio, uma passiva, uma ativa, jeito de lutar e cores.
// Para criar outra: um GLB no mesmo esqueleto, uma entrada aqui, o kit dela em golpes.js e, se a ativa for nova, o efeito em lutador.js (tabela ATIVAS).
// Campos: `estilo` = material dos arcos e impactos; `guarda` = { reduz (parte do dano barrada), aparo (quadros em que aparar é possível), folga (quadros de vantagem ao aparar) };
// `esquiva` = { quadros, dist (m), livre (quadros invulnerável), encara (não vira as costas), cancela (corta o retorno dos golpes) }; `agarra` = tipo de agarrão;
// `efeitos` = etapas da habilidade em cadeia; `abre` = etapas que liberam a seguinte sozinhas (as outras dependem de acertar).
import { criarAcoes } from './boneco.js';
import { COR } from './efeitos.js';

/** Monta um visual: cada slot vira { op, cor }; as cores soltas (pele, junta…) ficam na raiz. */
const vis = (slots, cores) => (o = {}) => ({ ...Object.fromEntries(Object.entries(slots).map(([s, op]) => [s, { op: null, cor: null, ...(o[s] ? { op: o[s][0], cor: o[s][1] || null } : op ? { op } : {}) }])), ...cores, ...Object.fromEntries(Object.entries(o).filter(([, v]) => typeof v === 'string')) });
const QUENTE = ['#8a4660', '#ffb070', '#2a0f1c']; // luz de contorno do adversário

const original = vis({ cabelo: null, elmo: null, peito: null, ombros: null, capa: null, bracos: null, cintura: null, pernas: null, pes: null }, { pele: '#7f9fb2', rosto: '#94b2c1', energia: COR.energia, metal: '#aab4be' });
const septico = vis({ cinturao: 'aco', tanga: 'tasseta', placas: 'saiote', cravos: 'cristais' }, { pele: '#444c3a', rosto: '#7f8436', junta: '#54413c', energia: '#f6e01c' });
const bruto = vis({ cinturao: 'pedra', tanga: 'dupla', placas: 'duplas', cravos: 'piramide' }, { pele: '#50555c', rosto: '#5f6266', junta: '#85533f' });

const vanguarda = vis({ escudo: 'torre', frisos: 'bronze', cinturao: 'fivelas', placas: 'tassetas', joelheiras: 'facetadas' }, { pele: '#435265', rosto: '#715b48', junta: '#34312d' });

const automato = vis({ canos: 'escapamentos', engrenagens: 'dentadas', alcas: 'couro' }, { pele: '#7d6142', rosto: '#647c6c', junta: '#474541', energia: '#ff9d30' });

const laminar = vis({ laminas: 'gemeas', ombreiras: 'pontas', placas: 'duplas', aletas: 'grevas' }, { pele: '#424148', rosto: '#5f2629', junta: '#2d2221', energia: '#ff4a4f' });

export const NATUREZAS = {
  original: {
    nome: 'Original', tipo: 'Equilíbrio', resumo: 'Corpo ágil, sem ponto fraco.',
    passiva: null, ativa: ['Onda de Energia', 'soca o chão e dispara uma linha de espigões de energia.'],
    efeitos: ['onda'], icone: 'habilidade', carga: [COR.energia, COR.gelo], velocidade: 1, armadura: false, raio: 0.64, alcance: 0,
    estilo: 'fogo', guarda: { reduz: 0.88, aparo: 6, folga: 10 }, esquiva: { quadros: 20, dist: 3.5, livre: 16, solta: true }, agarra: 'erguer',
    acoes: criarAcoes(),
    conjuntos: {
      'Azul-aço': original(),
      Cerâmica: original({ pele: '#d3d5d2', rosto: '#e6e6e0', energia: '#58d9ff' }),
      Grafite: original({ pele: '#5d6b7c', rosto: '#77879a', energia: '#7ff0ff' }),
      Guardião: original({ ombros: ['redondas', '#5f7f98'], bracos: ['bracadeiras', '#5f7f98'], pes: ['grevas', '#5f7f98'] }),
      Cavaleiro: original({ elmo: ['chifres'], peito: ['couraca', '#4a6076'], ombros: ['redondas', '#4a6076'], bracos: ['bracadeiras', '#4a6076'], cintura: ['saiote', '#33465a'], pernas: ['calca', '#2d3946'], pes: ['grevas', '#4a6076'], capa: ['longa', '#2f6d88'] }),
    },
    rival: { ...original({ pele: '#7b3a31', rosto: '#c0663f', energia: '#ffa13d', metal: '#a8703c' }), contra: QUENTE },
    abas: { pele: 'Placas', rosto: 'Rosto', energia: 'Energia', elmo: 'Elmo', cabelo: 'Cabelo', peito: 'Peito', ombros: 'Ombros', bracos: 'Braços', cintura: 'Cintura', pernas: 'Pernas', pes: 'Pés', capa: 'Capa', metal: 'Metais' },
    paletas: {
      pele: ['#98bdd6', '#d3d5d2', '#8fa9bd', '#7d93a3', '#5d6b7c', '#9fb8b4', '#b9b4c6', '#3f4b5a'], rosto: ['#bcd8e8', '#e6e6e0', '#98bdd6', '#77879a', '#d9c7a0', '#5d6b7c'],
      energia: ['#46e4ff', '#58d9ff', '#7ff0ff', '#5cffd0', '#8aa8ff', '#ffc53d', '#ffffff'], metal: ['#c9d0d8', '#8b98a6', '#d8b46a', '#b0703c', '#3a3f4a'], '': ['#5f7f98', '#4a6076', '#2f6d88', '#8ea3b0', '#2d3946', '#d3d5d2', '#7a5f8c', '#8c5a48'],
    },
  },
  bruto: {
    nome: 'Bruto', tipo: 'Impacto · Rocha', resumo: 'Pesado, com punhos de marreta.',
    passiva: ['Massa Inercial', 'golpes leves não o interrompem enquanto ele ataca, e ferem só 60%. Anda 15% mais devagar.'],
    ativa: ['Impacto Terrestre', 'um soco em martelo ergue um cone de espinhos de pedra, que lança e derruba. De novo: arranca uma laje e a explode para a frente.'],
    efeitos: ['impacto', 'laje'], abre: [0], icone: 'impacto', carga: [COR.argila, COR.golpe, COR.rocha], velocidade: 0.85, armadura: true, raio: 0.78, alcance: 0.14,
    cone: { alcance: 6.4, abertura: 0.62, empurra: 6, lanca: 9 },
    estilo: 'pedra', guarda: { reduz: 0.85, aparo: 6, folga: 12, cor: COR.argila }, esquiva: { quadros: 28, dist: 2.7, livre: 6, encara: true, efeito: 'arrasta' }, agarra: 'giro',
    acoes: criarAcoes({
      kit: 'bruto',
      // guarda baixa e aberta: os antebraços são largos demais para fechar na frente do rosto
      jeito: { G_D: [34, -46, -62, 96], G_E: [56, -38, -64, 88], BASE: { pE: [28, 46, 16], pD: [-18, 38, 18] }, tronco: [13, -12, 0], cabeca: [-7, 10, 0], folego: [90, 'pesado'], corrida: { ciclo: 44, tronco: 20 } },
      proprias: (monta, { G_D, G_E, BASE }) => ({
        defesa: { dur: Infinity, quadros: [ // antebraços em pé, como um muro
          [0.0, monta({ tronco: [16, 0, 0], cabeca: [6, 0, 0], R: [74, -20, -88, 112, -8], L: [78, -14, -88, 112, -8], pE: [32, 50, 15], pD: [-14, 44, 17] })]] },
        habilidade: { dur: 1.2, acerto: [0.6, 0.66], encadeia: 1.1, membro: 'Right', forte: true, arco: { incl: 1.5, de: 2.3, ate: -0.9, raio: 2.1, alto: 1.35 }, quadros: [ // ergue o punho como uma marreta e desce no chão
          [0.0, monta({ tronco: [10, -14, 0], R: [30, -30, -60, 90], L: G_E, pE: [30, 48, 15], pD: [4, 44, 17] })],
          [0.24, monta({ tronco: [-10, -34, 4], cabeca: [2, 26, 0], R: [40, 70, -84, 62], L: [84, -14, -70, 34], pE: [34, 40, 14], pD: [-8, 36, 17] })],
          [0.48, monta({ tronco: [-18, -40, 6], cabeca: [4, 32, 0], R: [34, 84, -86, 74], L: [88, -10, -70, 26], pE: [52, 58, 14], pD: [-14, 34, 17] })],
          [0.61, monta({ tronco: [66, 18, 0], cabeca: [-40, -12, 0], R: [94, 5, -20, 5], L: [-20, -20, 0, 40], quadril: [8, 0, 0], pE: [116, 132, 20], pD: [-36, 74, 20] })],
          [0.9, monta({ tronco: [64, 16, 0], cabeca: [-40, -10, 0], R: [94, 4, -20, 6], L: [-18, -24, 0, 42], quadril: [8, 0, 0], pE: [115, 131, 20], pD: [-35, 74, 20] })],
          [1.16, monta({ tronco: [14, -8, 0], R: G_D, L: G_E, ...BASE })]] },
      }),
    }),
    conjuntos: {
      Rocha: bruto(),
      Basalto: bruto({ pele: '#45464f', junta: '#c2542c' }),
      Arenito: bruto({ pele: '#93826c', junta: '#a04a2c' }),
      Mármore: bruto({ pele: '#b9b6b0', junta: '#8a5a46' }),
    },
    rival: { ...bruto({ pele: '#5b4742', junta: '#cf6a30' }), contra: QUENTE },
    abas: { pele: 'Pedra', junta: 'Argila', cinturao: 'Cinturão', tanga: 'Tanga', placas: 'Quadril', cravos: 'Punhos' },
    paletas: {
      pele: ['#5c5a5b', '#45464f', '#93826c', '#b9b6b0', '#5f6b72', '#7a5c50', '#5d6656', '#2f3038'], junta: ['#9a5f46', '#c2542c', '#a04a2c', '#8a5a46', '#c98a3f', '#7d3b34', '#5f7f98'],
      tanga: ['#5a504a', '#3d3a40', '#7a3f2e', '#8c6a3f', '#4a5a4c', '#2f4a5f'], '': ['#5c5a5b', '#45464f', '#8f8780', '#b98a4a', '#8a5a46', '#2f3038', '#b9b6b0'],
    },
  },
  septico: {
    nome: 'Séptico', tipo: 'Bio · Ácido', resumo: 'Curvado, com uma garra comprida.',
    passiva: ['Toque Corrosivo', 'golpes marcam o alvo com ácido: ele perde vida aos poucos e a defesa cai 10%. Na terceira marca, o ácido estoura.'],
    ativa: ['Disparo de Lodo', 'a garra varre a frente e deixa uma poça que fere e atrasa. De novo: três agulhas dorsais. Se acertarem, mais uma vez: uma coluna de veneno sob o alvo.'],
    efeitos: ['lodo', 'agulhas', 'coluna'], abre: [0], icone: 'lodo', carga: [COR.acido, COR.bile, COR.lodo], velocidade: 1, armadura: false, raio: 0.7, alcance: 0.04,
    garra: 0.4, // alcance a mais dos golpes do braço direito
    acido: { max: 3, dura: 3, ritmo: 0.7, dano: 0.8, defesa: 0.1, ruptura: 3 }, // cada golpe soma uma marca (até `max`) e renova a duração; cada marca tira `dano` a cada `ritmo` segundos; a última estoura
    varredura: { alcance: 3, abertura: 1.25 },
    poca: { dist: 2.2, raio: 1.6, dura: 4, dano: 1.2, ritmo: 0.5, lento: 0.75 },
    estilo: 'acido', guarda: { reduz: 0.82, aparo: 5, folga: 10, reflete: 0.05 }, esquiva: { quadros: 22, dist: 3.5, livre: 18, efeito: 'desliza' }, agarra: 'injeta',
    acoes: criarAcoes({
      kit: 'septico',
      // tronco caído para a frente, garra pendurada ao lado e pronta para rasgar
      jeito: { G_D: [26, -60, -46, 44], G_E: [66, -30, -72, 100], BASE: { pE: [26, 40, 13], pD: [-18, 32, 15] }, tronco: [18, -20, -5], cabeca: [-10, 16, 4], folego: [60, 'curto'], corrida: { ciclo: 32, tronco: 30, bracos: 'garra' } },
      proprias: (monta, { G_D, G_E, BASE }) => ({
        soco2: { dur: 0.5, acerto: [0.12, 0.24], encadeia: 0.3, membro: 'Right', arco: { incl: 0.16, de: -1.7, ate: 1.1, raio: 1.85, alto: 1.6 }, quadros: [ // a garra rasga de fora para dentro
          [0.0, monta({ tronco: [12, -40, -4], cabeca: [-6, 34, 0], R: [-6, 4, -70, 46], L: G_E, pE: [18, 32, 13], pD: [-14, 32, 15] })],
          [0.13, monta({ tronco: [20, 26, -6], cabeca: [-12, -18, 0], R: [84, 6, -84, 8], L: [54, -44, -72, 118], pE: [40, 48, 12], pD: [-34, 24, 14] })],
          [0.25, monta({ tronco: [22, 54, -8], cabeca: [-14, -42, 0], R: [124, -10, -84, 24], L: [46, -48, -72, 118], pE: [42, 50, 12], pD: [-36, 22, 14] })],
          [0.44, monta({ tronco: [15, -10, 0], R: G_D, L: G_E, ...BASE })]] },
        soco3: { dur: 0.8, acerto: [0.26, 0.37], encadeia: 0.6, membro: 'Right', forte: true, arco: { incl: 1.45, de: 2.0, ate: -0.7, raio: 1.95, alto: 1.5 }, quadros: [ // ergue a garra e rasga de cima para baixo
          [0.0, monta({ tronco: [2, -30, 6], cabeca: [-2, 26, 0], R: [40, 40, -40, 70], L: G_E, pE: [30, 44, 12], pD: [-6, 36, 14] })],
          [0.19, monta({ tronco: [-14, -36, 8], cabeca: [4, 32, 0], R: [58, 84, -30, 58], L: [76, -18, -70, 60], pE: [34, 36, 12], pD: [-10, 30, 14] })],
          [0.3, monta({ tronco: [34, 20, -6], cabeca: [-22, -14, 0], R: [94, 24, -16, 6], L: [30, -50, -60, 90], pE: [64, 70, 12], pD: [-34, 36, 15] })],
          [0.42, monta({ tronco: [46, 32, -8], cabeca: [-30, -22, 0], R: [102, -12, -16, 8], L: [24, -52, -60, 90], pE: [70, 78, 12], pD: [-36, 40, 15] })],
          [0.72, monta({ tronco: [15, -10, 0], R: G_D, L: G_E, ...BASE })]] },
        defesa: { dur: Infinity, quadros: [ // a garra dobrada na frente do corpo, como um escudo de espinhos
          [0.0, monta({ tronco: [20, 6, 0], cabeca: [-2, 0, 0], R: [86, -34, -88, 104, 10], L: [84, -12, -86, 118, -10], pE: [32, 48, 13], pD: [-14, 42, 15] })]] },
        habilidade: { dur: 1.15, acerto: [0.5, 0.64], encadeia: 1.05, membro: 'Right', forte: true, arco: { incl: 0.1, de: -1.9, ate: 1.2, raio: 2.35, alto: 0.8 }, quadros: [ // recolhe a garra atrás do corpo e varre rente ao chão
          [0.0, monta({ tronco: [16, -30, 0], R: [16, -44, -60, 40], L: G_E, pE: [30, 46, 14], pD: [0, 44, 16] })],
          [0.24, monta({ tronco: [26, -48, 8], cabeca: [-14, 42, 0], R: [-22, -44, -70, 30], L: [92, -10, -70, 40], quadril: [0, -10, 0], pE: [50, 66, 15], pD: [2, 62, 18] })],
          [0.44, monta({ tronco: [28, -56, 10], cabeca: [-16, 48, 0], R: [-30, -40, -70, 34], L: [96, -4, -70, 34], quadril: [0, -14, 0], pE: [54, 72, 15], pD: [4, 68, 18] })],
          [0.56, monta({ tronco: [48, 8, -4], cabeca: [-34, -6, 0], R: [74, 10, -80, 4], L: [20, -30, -40, 70], quadril: [4, 4, 0], pE: [80, 92, 16], pD: [-22, 66, 18] })],
          [0.68, monta({ tronco: [44, 44, -10], cabeca: [-30, -34, 0], R: [104, 6, -84, 8], L: [-14, -34, -30, 60], quadril: [4, 10, 0], pE: [78, 90, 16], pD: [-26, 62, 18] })],
          [0.88, monta({ tronco: [38, 42, -10], cabeca: [-26, -32, 0], R: [108, -4, -84, 14], L: [-10, -36, -30, 62], quadril: [4, 8, 0], pE: [70, 82, 16], pD: [-24, 58, 18] })],
          [1.1, monta({ tronco: [16, -8, 0], R: G_D, L: G_E, ...BASE })]] },
      }),
    }),
    conjuntos: {
      Tóxico: septico(),
      Pântano: septico({ pele: '#2f3f39', rosto: '#617f33', junta: '#4a3a48', energia: '#b8ff4a' }),
      Enxofre: septico({ pele: '#5b5138', rosto: '#ab8f1f', junta: '#6a3f34', energia: '#ffcf3a' }),
      Peste: septico({ pele: '#45414e', rosto: '#8f8a3c', junta: '#6b2f4a', energia: '#ffe45c' }),
    },
    rival: { ...septico({ pele: '#5a4636', rosto: '#a8782a', junta: '#6e2f35', energia: '#ffb03a' }), contra: QUENTE },
    abas: { pele: 'Couro', rosto: 'Ácido', junta: 'Carne', energia: 'Olhos', cinturao: 'Cinto', tanga: 'Tasseta', placas: 'Saiote', cravos: 'Cristais' },
    paletas: {
      pele: ['#3c473b', '#2f3f39', '#5b5138', '#45414e', '#3f4a52', '#5a4636', '#2c312b', '#6d7360'], rosto: ['#787e38', '#617f33', '#ab8f1f', '#8f8a3c', '#4f9a6a', '#a8782a', '#b0b48a'], junta: ['#56433f', '#4a3a48', '#6a3f34', '#6b2f4a', '#6e2f35', '#3d3a40'],
      energia: ['#f6e01c', '#b8ff4a', '#ffcf3a', '#7ff0ff', '#ff8a3a', '#ffffff'], cravos: ['#787e38', '#617f33', '#ab8f1f', '#4f9a6a', '#a8782a', '#7d6aa0'], '': ['#2b2c2e', '#4a4f57', '#5c4630', '#6b5a3a', '#3b3044', '#8b8f96'],
    },
  },
  vanguarda: {
    nome: 'Vanguarda', tipo: 'Defesa · Metal', resumo: 'Blindado, com um escudo no braço.',
    passiva: ['Baluarte', 'o escudo barra 92% do dano, e cada golpe absorvido vira energia. A cada 3 bloqueios ele carrega, e o próximo golpe de escudo rompe a guarda.'],
    ativa: ['Investida de Escudo', 'corre em linha reta com o escudo à frente, atropela e atordoa o primeiro inimigo que atingir. Na batida, de novo: um pulso hexagonal que atordoa outra vez.'],
    efeitos: ['investida', 'pulso'], icone: 'investida', carga: [COR.energia, COR.gelo], velocidade: 1, armadura: false, raio: 0.74, alcance: 0.06,
    baluarte: { energia: 1.2 }, // cada ponto de dano do golpe bloqueado vira `energia`
    investida: { veloc: 21, dura: 0.3, contato: 1.55, largura: 0.35, empurra: 9, atropela: 0.1, atordoa: 1.5 },
    pulso: { alcance: 3.4, atordoa: 30 }, // `atordoa`: quadros livres depois que ele mesmo se recupera
    estilo: 'aco', guarda: { reduz: 0.92, aparo: 8, folga: 12, cor: COR.aco }, esquiva: { quadros: 24, dist: 2.6, livre: 13, encara: true }, agarra: 'prensa',
    fixos: ['escudo'], // faz parte do braço: dá para mudar a cor, não para tirar
    acoes: criarAcoes({
      kit: 'vanguarda',
      // escudo à frente do corpo, punho direito armado atrás dele. O último número do braço vira o antebraço para o escudo encarar o rival
      jeito: { G_D: [52, -48, -70, 112], G_E: [62, -26, 70, 56, 0, -58], BASE: { pE: [26, 38, 13], pD: [-18, 32, 15] }, tronco: [8, -18, 0], cabeca: [-4, 15, 0], folego: [75, 'firme'], corrida: { ciclo: 38, tronco: 12, bracos: 'escudo' } },
      proprias: (monta, { G_D, G_E, BASE }) => ({
        soco1: { dur: 0.4, acerto: [0.09, 0.19], encadeia: 0.23, membro: 'Left', quadros: [ // empurrão com a face do escudo
          [0.0, monta({ tronco: [10, 4, 0], cabeca: [-4, -2, 0], R: G_D, L: [60, -40, 50, 74, 0, -52], ...BASE })],
          [0.11, monta({ tronco: [17, -46, 0], cabeca: [-7, 40, 0], R: [56, -46, -74, 116], L: [52, -32, 32, 14, 0, -51], pE: [44, 46, 12], pD: [-32, 16, 14] })],
          [0.2, monta({ tronco: [17, -48, 0], cabeca: [-7, 42, 0], R: [56, -46, -74, 116], L: [52, -30, 32, 14, 0, -51], pE: [44, 46, 12], pD: [-32, 16, 14] })],
          [0.36, monta({ tronco: [10, -22, 0], R: G_D, L: G_E, ...BASE })]] },
        defesa: { dur: Infinity, quadros: [ // agachado, com o escudo inteiro entre ele e o rival
          [0.0, monta({ tronco: [14, -38, 0], cabeca: [2, 34, 0], R: [66, -46, -78, 116], L: [67, -21, 45, 32, 0, -75], pE: [42, 62, 13], pD: [-16, 52, 16] })]] },
        habilidade: { dur: 1.1, acerto: [0.34, 0.86], encadeia: 1.05, membro: 'Left', forte: true, quadros: [ // recolhe atrás do escudo e dispara, com ele como aríete
          [0.0, monta({ tronco: [16, -20, 0], cabeca: [-8, 18, 0], R: G_D, L: [74, -36, 10, 20, 0, -20], pE: [32, 52, 13], pD: [-6, 48, 16] })],
          [0.2, monta({ tronco: [27, -8, 0], cabeca: [-15, 8, 0], R: [-24, -40, -40, 70], L: [85, -40, -20, 8, 0, 0], quadril: [4, 0, 0], pE: [40, 76, 13], pD: [2, 76, 16] })],
          [0.33, monta({ tronco: [34, -34, 0], cabeca: [-22, 30, 0], R: [-30, -50, -40, 76], L: [62, -2, 47, 34, 0, -73], quadril: [8, 0, 0], pE: [72, 62, 9], pD: [-48, 34, 10] })],
          ...[0.46, 0.59, 0.72, 0.85].map((t, i) => [t, monta({ tronco: [35, -34 + (i % 2 ? -3 : 3), 0], cabeca: [-23, 30, 0], R: [i % 2 ? -34 : 6, -50, -40, 76], L: [62, -2, 47, 34, 0, -73], quadril: [8, 0, 0], ...(i % 2 ? { pE: [72, 62, 9], pD: [-48, 34, 10] } : { pE: [-46, 36, 9], pD: [72, 64, 10] }) })])] },
        trombada: { dur: 0.52, quadros: [ // o tranco do escudo e a freada
          [0.0, monta({ tronco: [34, -46, 0], cabeca: [-22, 42, 0], R: [-34, -46, -40, 66], L: [40, 11, 52, 47, 0, -78], quadril: [6, 0, 0], pE: [66, 58, 12], pD: [-44, 26, 14] })],
          [0.18, monta({ tronco: [25, -42, 0], cabeca: [-14, 38, 0], R: [-14, -48, -40, 70], L: [44, 4, 50, 44, 0, -76], pE: [54, 64, 13], pD: [-34, 38, 16] })],
          [0.48, monta({ tronco: [10, -24, 0], R: G_D, L: G_E, ...BASE })]] },
      }),
    }),
    conjuntos: {
      Sentinela: vanguarda(),
      Legião: vanguarda({ pele: '#363e4c', rosto: '#a37f45', junta: '#33312f' }),
      Ferrugem: vanguarda({ pele: '#6b7077', rosto: '#8a583e', junta: '#3a3735' }),
      Pátina: vanguarda({ pele: '#35565b', rosto: '#8f8455', junta: '#3f403c' }),
    },
    rival: { ...vanguarda({ pele: '#713d36', rosto: '#a87a42', junta: '#3d322e' }), contra: QUENTE },
    abas: { pele: 'Aço', rosto: 'Bronze', junta: 'Ferro', escudo: 'Escudo', frisos: 'Ombreiras', joelheiras: 'Joelhos', cinturao: 'Cinturão', placas: 'Tassetas' },
    paletas: {
      pele: ['#3a557b', '#363e4c', '#6b7077', '#35565b', '#8595a6', '#4b4f6b', '#6d4a42', '#2c3036'], junta: ['#46433f', '#33312f', '#3a3735', '#5a5148', '#2b2f36', '#5c4438'],
      ...Object.fromEntries(['rosto', 'frisos', 'joelheiras', 'cinturao'].map((s) => [s, ['#756a5e', '#a37f45', '#8a583e', '#8f8455', '#7b7f86', '#5e4a3a', '#a9a294']])), '': ['#3a557b', '#363e4c', '#6b7077', '#35565b', '#8595a6', '#6d4a42', '#d3d5d2'],
    },
  },
  automato: {
    nome: 'Autômato', tipo: 'Vapor · Agilidade e Alcance', resumo: 'Latão ligeiro, com dedos em garra.',
    passiva: ['Pressão Constante', 'cada esquiva bem-sucedida ou golpe de vapor sobe um nível no manômetro: ataques 10% mais rápidos por 4 segundos, até 3 níveis.'],
    ativa: ['Jato Propulsor', 'uma explosão de vapor nas costas o lança pelo ar, e o pisão na queda joga os inimigos para o alto. No ar, de novo: queda vertical, bem mais forte. Se acertar, mais uma vez: vapor escaldante em volta.'],
    efeitos: ['jato', 'mergulho', 'alivio'], icone: 'jato', carga: [COR.ambar, COR.brasa, COR.vapor], velocidade: 1.08, armadura: false, raio: 0.7, alcance: 0.2, // garras compridas: todo golpe chega um pouco mais longe
    vapor: { ritmo: 0.1, dura: 4, max: 3 }, // cada esquiva que escapa de um golpe, e cada golpe de vapor que acerta, soma `ritmo` à velocidade dos socos e chutes (até `max`) e renova a duração
    jato: { alcance: 6.5, minimo: 1.6, dura: 0.42, altura: 2.6, raio: 2.2, dano: 14, lanca: 9.4 }, // `dano`: queda simples; `lanca`: impulso para cima de quem é atingido
    alivio: { raio: 3.1 },
    estilo: 'vapor', guarda: { reduz: 0.84, aparo: 5, folga: 10 }, esquiva: { quadros: 20, dist: 3.7, livre: 16, encara: true, efeito: 'vapor' }, agarra: 'descarga',
    acoes: criarAcoes({
      kit: 'automato',
      // baixo e de lado, garras abertas: uma adiantada, a outra recolhida para rasgar
      jeito: { G_D: [30, -34, -58, 88, -12], G_E: [72, -24, -66, 72, -16], BASE: { pE: [30, 48, 13], pD: [-22, 40, 16] }, tronco: [15, -26, 0], cabeca: [-9, 23, 0], mao: 0.24, folego: [64, 'motor'], corrida: { ciclo: 34, tronco: 18 } },
      proprias: (monta, { G_D, G_E, BASE }) => ({
        soco1: { dur: 0.36, acerto: [0.08, 0.17], encadeia: 0.2, membro: 'Left', quadros: [ // estocada com as pontas dos dedos
          [0.0, monta({ tronco: [10, 8, 0], R: G_D, L: [52, -26, -70, 112, -10], ...BASE })],
          [0.1, monta({ tronco: [18, -42, 0], cabeca: [-9, 37, 0], R: [22, -36, -58, 96, -12], L: [96, 9, -84, 3, -8], pE: [44, 46, 10], pD: [-30, 16, 12] })],
          [0.18, monta({ tronco: [18, -44, 0], cabeca: [-9, 39, 0], R: [22, -36, -58, 96, -12], L: [97, 8, -84, 4, -8], pE: [44, 46, 10], pD: [-30, 16, 12] })],
          [0.32, monta({ tronco: [15, -24, 0], R: G_D, L: G_E, ...BASE })]] },
        soco2: { dur: 0.46, acerto: [0.1, 0.21], encadeia: 0.27, membro: 'Right', arco: { incl: -0.55, de: -1.5, ate: 1.1, raio: 1.65, alto: 1.6 }, quadros: [ // rasgo de cima para baixo, da direita para a esquerda
          [0.0, monta({ tronco: [2, -46, -8], cabeca: [0, 42, 0], R: [2, 46, -70, 62, -18], L: G_E, pE: [20, 34, 11], pD: [-14, 34, 13] })],
          [0.11, monta({ tronco: [18, 14, -4], cabeca: [-10, -8, 0], R: [78, 22, -74, 10, -14], L: [48, -40, -66, 96], pE: [42, 48, 10], pD: [-34, 18, 12] })],
          [0.22, monta({ tronco: [28, 54, 0], cabeca: [-18, -42, 0], R: [122, -26, -64, 18, 10], L: [30, -46, -60, 90], pE: [46, 54, 10], pD: [-38, 20, 12] })],
          [0.4, monta({ tronco: [15, -12, 0], R: G_D, L: G_E, ...BASE })]] },
        soco3: { dur: 0.66, acerto: [0.16, 0.29], encadeia: 0.48, membro: 'Right', forte: true, arco: { incl: 1.25, de: -1.7, ate: 1.2, raio: 1.7, alto: 1.5 }, quadros: [ // as duas garras cruzadas embaixo se abrem para cima
          [0.0, monta({ tronco: [32, -10, 0], cabeca: [-20, 8, 0], R: [104, -56, -60, 44], L: [100, -46, -60, 52], pE: [56, 80, 12], pD: [6, 66, 14] })],
          [0.12, monta({ tronco: [34, -8, 0], cabeca: [-22, 6, 0], R: [108, -58, -60, 46], L: [104, -48, -60, 54], pE: [58, 82, 12], pD: [6, 66, 14] })],
          [0.23, monta({ tronco: [2, 14, 0], cabeca: [-4, -10, 0], R: [84, 26, -84, 6, -14], L: [70, 22, -84, 14, -14], pE: [34, 26, 10], pD: [-26, 10, 12] })],
          [0.36, monta({ tronco: [-10, 22, 0], cabeca: [8, -18, 0], R: [48, 48, -84, 14, -20], L: [40, 40, -84, 20, -20], pE: [28, 20, 10], pD: [-26, 8, 12] })],
          [0.56, monta({ tronco: [14, -12, 0], R: G_D, L: G_E, ...BASE })]] },
        habilidade: { dur: 1.16, acerto: [0.22, 0.68], encadeia: 1.05, membro: 'Pe', lado: 'Right', forte: true, quadros: [ // agacha, dispara para o alto e cai pisando
          [0.0, monta({ tronco: [26, 0, 0], cabeca: [-18, 0, 0], R: [-20, -44, -40, 44], L: [-20, -44, -40, 44], pE: [60, 92, 14], pD: [30, 86, 16] })],
          [0.2, monta({ tronco: [42, 0, 0], cabeca: [-30, 0, 0], R: [-46, -40, -40, 30], L: [-46, -40, -40, 30], pE: [82, 122, 15], pD: [50, 116, 17] })],
          [0.3, monta({ tronco: [20, 0, 0], cabeca: [-20, 0, 0], R: [-34, -62, -20, 10], L: [-34, -62, -20, 10], quadril: [16, 0, 0], pE: [14, 22, 8], pD: [-26, 14, 8] })],
          [0.46, monta({ tronco: [-6, 0, 0], cabeca: [-10, 0, 0], R: [16, 40, -40, 46, -20], L: [16, 40, -40, 46, -20], quadril: [-6, 0, 0], pE: [34, 74, 12], pD: [116, 112, 10] })],
          [0.6, monta({ tronco: [16, 0, 0], cabeca: [-22, 0, 0], R: [-14, 52, -40, 30, -20], L: [-14, 52, -40, 30, -20], quadril: [-4, 0, 0], pE: [6, 84, 13], pD: [62, 14, 8] })],
          [0.69, monta({ tronco: [50, 6, 0], cabeca: [-36, -4, 0], R: [36, -46, -50, 30, -10], L: [-24, 14, -40, 30, -10], pE: [-8, 92, 17], pD: [86, 100, 15] })],
          [0.88, monta({ tronco: [48, 6, 0], cabeca: [-34, -4, 0], R: [36, -48, -50, 32, -10], L: [-24, 8, -40, 34, -10], pE: [-8, 94, 17], pD: [84, 100, 15] })],
          [1.1, monta({ tronco: [16, -20, 0], R: G_D, L: G_E, ...BASE })]] },
      }),
    }),
    conjuntos: {
      Latão: automato(),
      Cobre: automato({ pele: '#7d4a33', rosto: '#5f8a80', junta: '#3f3b3a' }),
      Chumbo: automato({ pele: '#5c6068', rosto: '#8a5a3c', junta: '#2e2f33' }),
      Azinhavre: automato({ pele: '#5c7a68', rosto: '#8a6b3f', junta: '#3b403d' }),
    },
    rival: { ...automato({ pele: '#7a3f2c', rosto: '#8d7638', junta: '#3a2e2c' }), contra: QUENTE },
    abas: { pele: 'Metal', rosto: 'Pátina', junta: 'Juntas', energia: 'Luz', engrenagens: 'Engrenagens', canos: 'Escapamentos', alcas: 'Alças' },
    paletas: {
      pele: ['#7d6142', '#7d4a33', '#a08444', '#5c6068', '#5c7a68', '#6d5a48', '#8d8a80', '#3a3634'], rosto: ['#647c6c', '#5f8a80', '#7fa08a', '#8a6b3f', '#8a5a3c', '#54706e', '#6f6a4a'], junta: ['#474541', '#2e2f33', '#3f3b3a', '#5a4a3a', '#4b4f56', '#6a6258'],
      energia: ['#ff9d30', '#ffd27a', '#ff6a2a', '#46e4ff', '#9dff8a', '#fff1b8'], alcas: ['#6a3a2c', '#3d2a22', '#8a5a3a', '#4a4238', '#5b2f36', '#2f3a34'], '': ['#7d6142', '#7d4a33', '#a08444', '#5c6068', '#5c7a68', '#8d8a80', '#3a3634'],
    },
  },
  laminar: {
    nome: 'Laminar', tipo: 'Corte · Velocidade', resumo: 'Esguio, com uma lâmina em cada antebraço.',
    passiva: ['Fio de Navalha', 'a cada 4 golpes sem perder o combo, ataca 15% mais rápido (até 2 vezes) e os cortes fazem sangrar.'],
    ativa: ['Dança Carmesim', 'atravessa o alvo com um corte em X e para às costas dele. De novo: gira e corta na volta. Mais uma vez: salta, crava as lâminas no chão, e o corte explode.'],
    efeitos: ['sombra', 'retorno', 'execucao'], abre: [0, 1], icone: 'laminas', carga: [COR.carmesim, COR.prata], velocidade: 1.12, armadura: false, raio: 0.62, alcance: 0,
    lamina: 0.35, // alcance a mais dos golpes com lâmina
    navalha: { cada: 4, max: 2, ritmo: 0.15, sangra: 3, ritmoSangra: 0.5, danoSangra: 0.8 }, // a cada `cada` golpes seguidos soma `ritmo` à velocidade; `sangra`: segundos de sangramento
    vulto: { alcance: 4.6 }, execucao: { raio: 2.3, espera: 8 }, // `espera`: quadros entre a queda e a explosão
    estilo: 'lamina', guarda: { reduz: 0.8, aparo: 6, folga: 14, cor: COR.carmesim }, esquiva: { quadros: 18, dist: 4, livre: 14, cancela: true, efeito: 'sombras' }, agarra: 'volta',
    acoes: criarAcoes({
      kit: 'laminar',
      // de perfil, cotovelos colados às costelas: uma lâmina baixa à frente, a outra recolhida para subir cortando
      jeito: { G_D: [38, -58, -66, 78], G_E: [70, -46, -70, 62], BASE: { pE: [28, 40, 9], pD: [-22, 32, 12] }, tronco: [12, -35, 0], cabeca: [-6, 32, 0], folego: [50, 'alerta'], corrida: { ciclo: 26, tronco: 24, bracos: 'tras' } },
    }),
    fixos: ['laminas'], // fazem parte do antebraço: dá para mudar a cor, não para tirar
    conjuntos: {
      Carmesim: laminar(),
      Prata: laminar({ pele: '#7f8590', rosto: '#39404e', junta: '#24262c', energia: '#9fe8ff' }),
      Ônix: laminar({ pele: '#2b2c33', rosto: '#7d6a3a', junta: '#1f1d1c', energia: '#ffcf5a' }),
      Índigo: laminar({ pele: '#474b5c', rosto: '#37407a', junta: '#26262f', energia: '#8aa8ff' }),
    },
    rival: { ...laminar({ pele: '#5b4138', rosto: '#a4562b', junta: '#33241f', energia: '#ffa13d' }), contra: QUENTE },
    abas: { pele: 'Aço', rosto: 'Placas', junta: 'Malha', laminas: 'Lâminas', ombreiras: 'Ombreiras', placas: 'Tassetas', aletas: 'Aletas' },
    paletas: {
      pele: ['#424148', '#2b2c33', '#7f8590', '#474b5c', '#5b4138', '#4a5550', '#6a6470', '#a3a7ae'], rosto: ['#5f2629', '#8a2b30', '#39404e', '#37407a', '#7d6a3a', '#a4562b', '#2f5a56', '#5a3560'], junta: ['#2d2221', '#24262c', '#1f1d1c', '#33241f', '#3a3440', '#2a332f'],
      '': ['#424148', '#5f2629', '#8a2b30', '#7f8590', '#2b2c33', '#a3a7ae', '#7d6a3a'],
    },
  },
};
