// Naturezas: as variantes jogáveis. Cada uma tem corpo próprio, uma passiva, uma ativa, jeito de lutar e cores.
// Para criar outra: um GLB no mesmo esqueleto, uma entrada aqui e, se a ativa for nova, o efeito dela em main.js (tabela ATIVAS).
import { criarAcoes } from './boneco.js';
import { COR } from './efeitos.js';

/** Monta um visual: cada slot vira { op, cor }; as cores soltas (pele, junta…) ficam na raiz. */
const vis = (slots, cores) => (o = {}) => ({ ...Object.fromEntries(Object.entries(slots).map(([s, op]) => [s, { op: null, cor: null, ...(o[s] ? { op: o[s][0], cor: o[s][1] || null } : op ? { op } : {}) }])), ...cores, ...Object.fromEntries(Object.entries(o).filter(([, v]) => typeof v === 'string')) });
const QUENTE = ['#8a4660', '#ffb070', '#2a0f1c']; // luz de contorno do adversário

const original = vis({ cabelo: null, elmo: null, peito: null, ombros: null, capa: null, bracos: null, cintura: null, pernas: null, pes: null }, { pele: '#98bdd6', rosto: '#bcd8e8', energia: COR.energia, metal: '#c9d0d8' });
const septico = vis({ cinturao: 'aco', tanga: 'tasseta', placas: 'saiote', cravos: 'cristais' }, { pele: '#3c473b', rosto: '#787e38', junta: '#56433f', energia: '#f6e01c' });
const bruto = vis({ cinturao: 'pedra', tanga: 'dupla', placas: 'duplas', cravos: 'piramide' }, { pele: '#5c5a5b', junta: '#9a5f46' });

export const NATUREZAS = {
  original: {
    nome: 'Original', tipo: 'Equilíbrio', resumo: 'Corpo ágil, sem ponto fraco.',
    passiva: null, ativa: ['Onda de Energia', 'soca o chão e dispara uma linha de espigões de energia.'],
    efeito: 'onda', icone: 'habilidade', carga: [COR.energia, COR.gelo], velocidade: 1, armadura: false, raio: 0.64, alcance: 0,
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
    passiva: ['Massa Inercial', 'socos e chutes não o interrompem enquanto ele ataca, mas anda 15% mais devagar.'],
    ativa: ['Impacto Terrestre', 'um soco em martelo abre uma onda de choque em cone, que empurra e derruba.'],
    efeito: 'impacto', icone: 'impacto', carga: [COR.argila, COR.golpe, COR.rocha], velocidade: 0.85, armadura: true, raio: 0.78, alcance: 0.14,
    cone: { alcance: 6.4, abertura: 0.62, dano: 18, empurra: 20 },
    acoes: criarAcoes({
      // guarda baixa e aberta: os antebraços são largos demais para fechar na frente do rosto
      jeito: { G_D: [34, -46, -62, 96], G_E: [56, -38, -64, 88], BASE: { pE: [24, 36, 15], pD: [-16, 30, 17] }, tronco: [12, -12, 0], cabeca: [-6, 10, 0] },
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
    passiva: ['Toque Corrosivo', 'golpes marcam o alvo com ácido: ele perde vida aos poucos e a defesa cai 10%.'],
    ativa: ['Disparo de Lodo', 'a garra varre a frente e deixa uma poça que fere e atrasa quem passa.'],
    efeito: 'lodo', icone: 'lodo', carga: [COR.acido, COR.bile, COR.lodo], velocidade: 1, armadura: false, raio: 0.7, alcance: 0.04,
    garra: 0.4, // alcance a mais dos golpes do braço direito
    acido: { max: 3, dura: 4.2, ritmo: 0.7, dano: 0.9, defesa: 0.1 }, // cada golpe soma uma marca (até `max`) e renova a duração; cada marca tira `dano` a cada `ritmo` segundos
    varredura: { alcance: 3, abertura: 1.25, dano: 9 },
    poca: { dist: 2.2, raio: 1.6, dura: 6, dano: 2, ritmo: 0.5, lento: 0.5 },
    acoes: criarAcoes({
      // tronco caído para a frente, garra pendurada ao lado e pronta para rasgar
      jeito: { G_D: [26, -60, -46, 44], G_E: [66, -30, -72, 100], BASE: { pE: [26, 40, 13], pD: [-18, 32, 15] }, tronco: [15, -20, 0], cabeca: [-10, 16, 0] },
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
        habilidade: { dur: 1.15, acerto: [0.5, 0.64], encadeia: 1.05, membro: 'Right', forte: true, arco: { incl: 0.1, de: -1.9, ate: 1.2, raio: 2.35, alto: 0.8, cor: 'acido' }, quadros: [ // recolhe a garra atrás do corpo e varre rente ao chão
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
};
