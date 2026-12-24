// Naturezas: as variantes jogáveis. Cada uma tem corpo próprio, uma passiva, uma ativa, jeito de lutar e cores.
// Para criar outra: um GLB no mesmo esqueleto, uma entrada aqui e, se a ativa for nova, o efeito dela em main.js (tabela ATIVAS).
import { criarAcoes } from './boneco.js';
import { COR } from './efeitos.js';

/** Monta um visual: cada slot vira { op, cor }; as cores soltas (pele, junta…) ficam na raiz. */
const vis = (slots, cores) => (o = {}) => ({ ...Object.fromEntries(Object.entries(slots).map(([s, op]) => [s, { op: null, cor: null, ...(o[s] ? { op: o[s][0], cor: o[s][1] || null } : op ? { op } : {}) }])), ...cores, ...Object.fromEntries(Object.entries(o).filter(([, v]) => typeof v === 'string')) });
const QUENTE = ['#8a4660', '#ffb070', '#2a0f1c']; // luz de contorno do adversário

const original = vis({ cabelo: null, elmo: null, peito: null, ombros: null, capa: null, bracos: null, cintura: null, pernas: null, pes: null }, { pele: '#98bdd6', rosto: '#bcd8e8', energia: COR.energia, metal: '#c9d0d8' });
const bruto = vis({ cinturao: 'pedra', tanga: 'dupla', placas: 'duplas', cravos: 'piramide' }, { pele: '#5c5a5b', junta: '#9a5f46' });

export const NATUREZAS = {
  original: {
    nome: 'Original', tipo: 'Equilíbrio', resumo: 'Corpo ágil, sem ponto fraco.',
    passiva: null, ativa: ['Onda de Energia', 'soca o chão e dispara uma linha de espigões de energia.'],
    efeito: 'onda', velocidade: 1, armadura: false, raio: 0.64, alcance: 0,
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
    efeito: 'impacto', velocidade: 0.85, armadura: true, raio: 0.78, alcance: 0.14,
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
};
