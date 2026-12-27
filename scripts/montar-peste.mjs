// Monta o Doutor da Peste, o traje do Séptico (corpo-peste.mjs), no mesmo esqueleto Mixamo, com ossos a mais para o bico, a cartola, as penas, os frascos e o sobretudo.
// Uso: npm run personagem:modelo  →  assets/personagem/personagem-peste.glb
import { monta } from './montar-folha.mjs';
import * as corpo from './corpo-peste.mjs';
await monta({ id: 'peste', nome: 'Doutor da Peste', ...corpo, corpo: corpo.corpoPeste, cor: '#363339', extras: { magma: 'peste', garra: 'RightHandIndex3' },
  EQUIPA: [['cartola', 'boticario', 'Cartola de boticário'], ['colar', 'penas', 'Manto de penas negras'], ['cruz', 'marfim', 'Cruz de marfim'], ['ombreira', 'espigoes', 'Capelo de espigões'], ['bracal', 'faixas', 'Faixas de quarentena'], ['cinturao', 'frascos', 'Cinto de frascos'], ['saiote', 'sobretudo', 'Sobretudo da quarentena']] });
