// Monta o Kaelen, Portador do Código (corpo-kaelen.mjs), e a forma Zero dele (corpo-zero.mjs) no mesmo esqueleto Mixamo, com ossos a mais para as mechas, as mangas da jaqueta na frente e a saia dela atrás.
// Uso: npm run personagem:modelo  →  assets/personagem/personagem-kaelen.glb. Pintura: FOLHA=/tmp/f.json node scripts/montar-kaelen.mjs && python3 scripts/folha-pintura.py kaelen /tmp/f.json && node scripts/montar-kaelen.mjs
import { monta } from './montar-folha.mjs';
import * as corpo from './corpo-kaelen.mjs';
import { corpoZero } from './corpo-zero.mjs';
await monta({ id: 'kaelen', nome: 'Kaelen', ...corpo, corpo: corpo.corpoKaelen, formas: [corpoZero], cor: '#1d1c1f', extras: { magma: 'kaelen' },
  pecas: [['ombro', 'Ombreira de ferro']],
  EQUIPA: [['cabelo', 'curto', 'Cabelo bagunçado', false, '#573828'], ['jaqueta', 'cintura', 'Jaqueta na cintura', 'junta']] });
