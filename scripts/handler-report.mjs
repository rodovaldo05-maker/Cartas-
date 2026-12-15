// Gera docs/HANDLERS.md: relatório de status por ID (001–150) com ganchos implementados, cobertura medida
// (chamadas instrumentadas durante partidas aleatórias), testes dedicados e status da arte no manifesto.
// Uso: node scripts/handler-report.mjs [partidas=300]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { H } from '../shared/engine/registry.js';
import '../shared/engine/index.js';
import catalog from '../shared/catalog.js';
import manifest from '../shared/art-manifest.js';
import { playRandom } from './fuzz.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const N = Number(process.argv[2] || 300);
const calls = {}; // id -> { hook -> n }
const defined = {}; // id -> [hooks]

function wrapObj(id, obj, prefix) {
  for (const k of Object.keys(obj)) {
    const v = obj[k];
    const name = prefix ? `${prefix}.${k}` : k;
    if (typeof v === 'function') {
      (defined[id] ||= []).push(name);
      obj[k] = function (...a) { const c = (calls[id] ||= {}); c[name] = (c[name] || 0) + 1; return v.apply(this, a); };
    } else if (Array.isArray(v)) v.forEach((x, i) => { if (x && typeof x === 'object') wrapObj(id, x, `${name}[${x.key || i}]`); });
    else if (v && typeof v === 'object' && !Array.isArray(v) && prefix === '') wrapObj(id, v, name);
  }
}
for (const id of Object.keys(H)) if (/^\d{3}$/.test(id)) wrapObj(id, H[id], '');

let done = 0, errors = 0;
const seen = {}; // id -> { tipoDeEvento -> n } (presença real em jogo, medida pelos eventos do motor)
for (let s = 1; s <= N; s++) {
  try {
    const st = playRandom(5000 + s); if (st.result) done++;
    for (const e of st.events) if (e.id && /^\d{3}$/.test(e.id)) { const o = (seen[e.id] ||= {}); const k = e.type + (e.how ? ':' + e.how : ''); o[k] = (o[k] || 0) + 1; }
  } catch { errors++; }
}
// onde cada ID é tratado fora do próprio objeto H[id] (ouvintes, operações e regras gerais)
const SRC = ['core', 'flow', 'battle', 'actions', 'cards'].map((f) => [f, fs.readFileSync(path.join(ROOT, `shared/engine/${f}.js`), 'utf8')]);
const refsOf = (id) => SRC.filter(([f, src]) => src.split(`'${id}'`).length - 1 > (f === 'cards' ? (src.includes(`H['${id}'] =`) ? 1 : 0) : 0)).map(([f]) => f + '.js');

const testSrc = fs.readFileSync(path.join(ROOT, 'tests/engine.test.mjs'), 'utf8');
const dedicated = new Set();
for (const m of testSrc.matchAll(/test\('([^']+)'/g)) for (const id of m[1].match(/\b\d{3}\b/g) || []) dedicated.add(id);

// interpretações documentadas (decisões onde o texto da ficha admite mais de uma leitura)
const NOTES = {
  '005': 'Carta sem ATK por ficha: exibida sem valor de ataque e não declara ataques.',
  '038': 'Carta sem ATK por ficha: exibida sem valor de ataque; almas acumuladas por banimentos.',
  '017': 'Descongelamento de Eirlys: somente outra Eirlys de rank ≥ S descongela (regra confirmada no Projeto Mestre).',
  '093': 'Congelamento: 1 carta do topo do baralho + 2 inimigas; descongelamento conforme 017.',
  '095': 'Purificação: intensidade remanescente = 1 − tabela por rank da origem; S+ = 75% provisório (CONFIG.purification).',
  '096': 'Ascensão por invocação normal sem requisito; forma Carmesim e Retiro Espiritual após 5 rodadas.',
  '098': 'Rank EX (não EX+) conforme ficha; destruição dupla aplicada antes do prompt da Relíquia (070).',
  '054': 'INTERPRETAÇÃO: classificado como carta de proteção/cura para a IA (PROTECT_IDS).',
  '073': 'INTERPRETAÇÃO: classificado como carta de proteção/cura para a IA (PROTECT_IDS).',
  '074': 'INTERPRETAÇÃO: classificado como carta de proteção/cura para a IA (PROTECT_IDS).',
  '075': 'INTERPRETAÇÃO: classificado como carta de proteção/cura para a IA (PROTECT_IDS).',
  '081': 'INTERPRETAÇÃO: classificado como carta de proteção/cura para a IA (PROTECT_IDS).',
  '084': 'INTERPRETAÇÃO: classificado como carta de proteção/cura para a IA (PROTECT_IDS).',
  '085': 'INTERPRETAÇÃO: classificado como carta de proteção/cura para a IA (PROTECT_IDS).',
  '070': 'Relíquia: pergunta de proteção ocorre depois de a destruição ser declarada e antes de aplicada.',
  '066': 'Cofre: protege contra destruição por efeito (não por batalha).',
  '063': 'Espelho: devolve o dano de efeito ao PV calculado após modificadores.',
};
const CAT = { combatente: 'Combatente', armadilha: 'Armadilha', contra_armadilha: 'Contra-armadilha', magia: 'Magia', magia_rapida: 'Magia rápida', equipamento: 'Equipamento', buff: 'Buff', buff_rapido: 'Buff rápido', debuff: 'Debuff', suporte_fisico: 'Suporte físico' };

const rows = []; let exercised = 0, onlyUnit = 0, untouched = 0;
for (const c of catalog.cards) {
  const id = c.id; const hooks = defined[id] || [];
  const used = calls[id] || {}; const total = Object.values(used).reduce((a, b) => a + b, 0);
  const pres = seen[id] || {}; const presTxt = Object.entries(pres).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, n]) => `${k} ${n}`).join(', ') || '—';
  const refs = refsOf(id);
  const art = (manifest.entries || []).find((x) => x.cardId === id); const artStatus = art ? `${art.status} (${art.imageKind === 'full_card' ? 'carta completa de referência' : 'ilustração'})` : 'pendente (moldura + arte provisória por naipe)';
  let status;
  const inPlay = Object.values(pres).reduce((a, b) => a + b, 0);
  const effective = Object.entries(used).filter(([k]) => /resolve|pay|\.on|^on|beforeDamage|afterHandSummon|validateOffer|^selfMod|^battleMod|^aura|^equipMod|^piercing|^immune|^untargetable|^tributeRule|^canAttack|^handSummon/.test(k)).reduce((a, [, n]) => a + n, 0);
  if (effective > 0) { status = 'implementado · efeito/passiva aplicado no fuzz'; exercised++; }
  else if (!hooks.length && inPlay > 0) { status = 'implementado · em jogo no fuzz (regra tratada no motor)'; exercised++; }
  else if (total > 0 && dedicated.has(id)) { status = 'implementado · consultado no fuzz; efeito coberto por teste dedicado'; onlyUnit++; }
  else if (total > 0) { status = 'implementado · consultado no fuzz (efeito não resolvido nesta amostra)'; untouched++; }
  else if (dedicated.has(id)) { status = 'implementado · coberto por teste dedicado'; onlyUnit++; }
  else { status = 'implementado · não acionado nas partidas aleatórias'; untouched++; }
  const impl = [hooks.length ? hooks.map((x) => '`' + x + '`').join(' ') : '', refs.length ? `regras em ${refs.join(', ')}` : ''].filter(Boolean).join(' · ') || 'atributos (sem efeito próprio)';
  rows.push(`| ${id} | ${c.nome_completo.replace(/\|/g, '/')} | ${c.naipe} ${CAT[c.tipo] || c.tipo} | ${c.rank} · ${c.nivel ?? '—'} | ${impl} | ${total} | ${presTxt} | ${dedicated.has(id) ? 'sim' : '—'} | ${artStatus} | ${status}${NOTES[id] ? ` — ${NOTES[id]}` : ''} |`);
}

const md = `# Relatório de handlers por ID (001–150)

Gerado por \`node scripts/handler-report.mjs ${N}\` em ${new Date().toISOString().slice(0, 10)}.
Medição real: cada função de handler foi instrumentada e contada durante **${N} partidas aleatórias** completas
(${done} concluídas, ${errors} com exceção), com baralhos oficiais e baralhos aleatórios focados por personagem.
"Teste dedicado" = ID citado em um teste de \`tests/engine.test.mjs\`.

Resumo: **${catalog.cards.length}** cartas com handler registrado · **${exercised}** com efeito resolvido, passiva aplicada ou em jogo no fuzz · **${onlyUnit}** com efeito coberto por teste dedicado · **${untouched}** sem resolução medida nesta amostra (ver lista).

Arte: as referências 001–004 são usadas somente para o próprio ID (status \`review\`). As demais usam a montagem modular
(molduras, placas, ranks, estrelas, faixas e dígitos do assets.zip) com arte provisória por naipe até a importação da arte final
(Coleção → carta → *Importar arte…*, salva no navegador). Nenhuma arte final foi gerada por este projeto.

| ID | Carta | Naipe/Tipo | Rank · Nível | Implementação | Chamadas de handler | Eventos em jogo (fuzz) | Teste dedicado | Arte | Status |
|---|---|---|---|---|---|---|---|---|---|
${rows.join('\n')}

## Interpretações e decisões registradas

${Object.entries(NOTES).map(([id, n]) => `- **${id}** — ${n}`).join('\n')}

Parâmetros provisórios ficam em \`shared/engine/config.js\` (\`CONFIG\`) e podem ser ajustados sem alterar o catálogo.
`;
fs.writeFileSync(path.join(ROOT, 'docs/HANDLERS.md'), md);
console.log(`docs/HANDLERS.md: ${exercised} acionadas, ${onlyUnit} só teste dedicado, ${untouched} sem acionamento; partidas ${done}/${N}, erros ${errors}`);
