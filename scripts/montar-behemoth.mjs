// Monta o Behemoth Ancestral, o traje do Bruto (corpo-behemoth.mjs), no mesmo esqueleto Mixamo, com ossos a mais para o queixo, as ombreiras e cada placa das costas.
// Uso: npm run personagem:modelo  →  assets/personagem/personagem-behemoth.glb
import { monta } from './montar-folha.mjs';
import * as corpo from './corpo-behemoth.mjs';
await monta({ id: 'behemoth', nome: 'Behemoth Ancestral', ...corpo, corpo: corpo.corpoBehemoth, cor: '#423c40', extras: { magma: 'fossil' },
  EQUIPA: [['ombreira', 'amonita', 'Ombreiras de amonita'], ['bracal', 'fossil', 'Manoplas de fóssil']] });
