// Monta o Arauto da Tempestade, o traje do Punho do Trovão Negro (corpo-arauto.mjs), no mesmo esqueleto Mixamo, com ossos a mais para as ombreiras, as duas pontas do cachecol, as pontas da faixa e o gerador dorsal.
// Uso: npm run personagem:modelo  →  assets/personagem/personagem-arauto.glb
import { monta } from './montar-folha.mjs';
import * as corpo from './corpo-arauto.mjs';
await monta({ id: 'arauto', nome: 'Arauto da Tempestade', ...corpo, corpo: corpo.corpoArauto, cor: '#312f40', extras: { magma: 'tempestade' },
  EQUIPA: [['cachecol', 'indigo', 'Cachecol índigo'], ['ombreira', 'laminas', 'Ombreiras de lâminas'], ['bracal', 'bobina', 'Manoplas de bobina'], ['faixa', 'raio', 'Faixa com fivela de raio'], ['costas', 'gerador', 'Gerador dorsal'], ['grevas', 'bobina', 'Grevas de bobina']] });
