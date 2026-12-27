// Monta o Arauto do Eclipse Solar, o traje do Guerreiro das Chamas (corpo-eclipse.mjs), no mesmo esqueleto Mixamo, com ossos a mais para a coroa de fogo, o halo, o queixo do dragão, as correntes dos pulsos, as tassetas e as pontas da faixa.
// Uso: npm run personagem:modelo  →  assets/personagem/personagem-eclipse.glb
import { monta } from './montar-folha.mjs';
import * as corpo from './corpo-eclipse.mjs';
await monta({ id: 'eclipse', nome: 'Arauto do Eclipse Solar', ...corpo, corpo: corpo.corpoEclipse, cor: '#3a3035', extras: { magma: 'eclipse' },
  EQUIPA: [['eclipse', 'sol', 'Sol eclipsado'], ['coroa', 'chamas', 'Coroa de chamas'], ['halo', 'ouro', 'Halo de ouro'], ['ombreira', 'dragao', 'Ombreira de dragão'], ['argola', 'runas', 'Argola de runas'], ['bracal', 'correntes', 'Braçais de runas e correntes'], ['cinto', 'solar', 'Cinto solar'], ['faixa', 'carmesim', 'Faixa carmesim'], ['tassetas', 'basalto', 'Tassetas de basalto'], ['joelheira', 'losango', 'Joelheiras em losango']] });
