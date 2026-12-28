// Monta o Colosso (corpo-colosso.mjs), a segunda forma do Kaelen, com esqueleto próprio: é muito maior e mais largo do que ele, e no jogo um corpo entra no lugar do outro.
// Uso: npm run personagem:modelo  →  assets/personagem/personagem-colosso.glb. Pintura: FOLHA=/tmp/f.json node scripts/montar-colosso.mjs && python3 scripts/folha-pintura.py colosso /tmp/f.json && node scripts/montar-colosso.mjs
import { monta } from './montar-folha.mjs';
import { ajustarOssos, corpoColosso, POSE } from './corpo-colosso.mjs';
await monta({ id: 'colosso', nome: 'Colosso', ajustarOssos, POSE, corpo: corpoColosso, cor: '#3a302b', extras: { magma: 'colosso' }, pecas: [['ombro', 'Ombreira de ferro']], EQUIPA: [] });
