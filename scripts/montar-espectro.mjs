// Monta o Espectro (corpo-espectro.mjs), a terceira forma do Kaelen, com esqueleto próprio: mais alto e mais magro do que ele, de pés em ponta e saiote com ossos.
// Uso: npm run personagem:modelo  →  assets/personagem/personagem-espectro.glb. Pintura: FOLHA=/tmp/f.json node scripts/montar-espectro.mjs && python3 scripts/folha-pintura.py espectro /tmp/f.json && node scripts/montar-espectro.mjs
import { monta } from './montar-folha.mjs';
import { ajustarOssos, corpoEspectro, POSE } from './corpo-espectro.mjs';
await monta({ id: 'espectro', nome: 'Espectro', ajustarOssos, POSE, corpo: corpoEspectro, cor: '#2e2b35', extras: { magma: 'espectro' }, pecas: [['ombro', 'Ombreira']], EQUIPA: [] });
