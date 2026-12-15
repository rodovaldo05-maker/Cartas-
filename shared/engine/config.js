// Parâmetros de regras. Valores marcados como PROPOSTA são configuração de teste,
// não balanceamento definitivo (ver Projeto Mestre, seção "Resolução de conflitos").
export const RULES_VERSION = 'eclipse-rules-2.0.0';
export const CONFIG = {
  startPV: 8000,
  startHand: 5,
  handLimit: 6,
  zones: 5,
  deckMin: 40,
  deckMax: 60,
  maxCopies: 3,
  supremeCopies: 1, // PROPOSTA competitiva
  maxSupremesDistinct: 3, // PROPOSTA competitiva
  extraMax: 15,
  reserveMax: 15,
  pressurePct: 0.05, // PROPOSTA experimental: pressão individual 5% do ATK
  pressureMin: 10,
  maxEquipsPerBearer: 2,
  // Purificação por rank da origem (095). S+ 75% PROVISÓRIO; EX++ 30% proposto (sem cartas).
  purification: { 'EX++': 0.3, 'EX+': 0.4, EX: 0.5, SSS: 0.6, SS: 0.7, 'S+': 0.75, S: 0.8, A: 0.9, B: 0.9, C: 0.9, D: 0.9, E: 0.9, F: 0.9 },
  rogerInfectedBonus: 0.5, // valor de teste (094 afinidade)
  carlaoInterceptChance: 0.1,
  carlaoInterceptMax: 3,
  alfredoRisk: [0.25, 0.5, 0.75, 1],
  pvCap: null, // teto de PV acima de 8000 em avaliação: null = sem teto
  testTurnLimit: 400, // apenas simulador de testes — não é regra competitiva
};

// Faixas de rank (PWR)
export const RANK_ORDER = ['F', 'E', 'D', 'C', 'B', 'A', 'S', 'S+', 'SS', 'SSS', 'EX', 'EX+', 'EX++'];
export const rankIndex = (r) => RANK_ORDER.indexOf(r);

// Tempos online (PROPOSTA operacional, configurável no servidor)
export const NET_DEFAULTS = { reconnectMs: 120000, turnMs: 90000, reactionMs: 20000 };
