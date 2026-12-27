// Monta o Vael, Senhor do Vazio (corpo-vael.mjs), no esqueleto Mixamo, com ossos a mais para a juba, os brincos, as correntes, a gravata e o sobretudo.
// Uso: npm run personagem:modelo  →  assets/personagem/personagem-vael.glb. Pintura: FOLHA=/tmp/f.json node scripts/montar-vael.mjs && python3 scripts/folha-pintura.py vael /tmp/f.json && node scripts/montar-vael.mjs
import { monta } from './montar-folha.mjs';
import * as corpo from './corpo-vael.mjs';
await monta({ id: 'vael', nome: 'Vael', ...corpo, corpo: corpo.corpoVael, cor: '#232023', extras: { magma: 'vael', casca: corpo.CASCA },
  EQUIPA: [['cabelo', 'juba', 'Juba branca', 'carne'], ['brincos', 'cones', 'Cones de aço', 'rosto'], ['broche', 'estrela', 'Estrela do vazio', 'rosto'], ['colar', 'corrente', 'Corrente do colarinho', 'rosto'], ['casaco', 'bordado', 'Sobretudo bordado'], ['corrente', 'pendulo', 'Corrente com pêndulo', 'rosto'], ['aneis', 'runas', 'Anéis de prata', 'rosto']] });
