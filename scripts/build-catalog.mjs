#!/usr/bin/env node
// Gera shared/catalog.json e shared/decks.json a partir do Projeto Mestre (Anexo A).
// Uso: node scripts/build-catalog.mjs [caminho-do-txt]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = process.argv[2] || path.join(root, 'docs/ECLIPSE_Projeto_Mestre_V2.txt');
const txt = fs.readFileSync(src, 'utf8').replace(/\r/g, '');
const lines = txt.split('\n');

const SUIT = { '♠': 'ataque', '♥': 'defesa', '♣': 'armadilha', '♦': 'especial' };
const start = lines.findIndex((l) => l.trim() === 'FICHAS COMPLETAS');
const deckStart = lines.findIndex((l) => l.trim() === 'BARALHOS INICIAIS');
const annexB = lines.findIndex((l) => l.startsWith('ANEXO B'));
if (start < 0 || deckStart < 0) throw new Error('Seções não encontradas');

const cards = [];
let cur = null;
let inDisplay = false;
const headRe = /^(\d{3}) \| (♠|♥|♣|♦) (.+?) \| (\S+) \| (.+?) \| PWR (\d+)$/;
for (let i = start + 1; i < deckStart; i++) {
  const l = lines[i];
  const m = l.match(headRe);
  if (m) {
    if (cur) cards.push(cur);
    const full = m[3].trim();
    let nome = full, titulo = '';
    const dash = full.indexOf(' — ');
    if (dash >= 0) { nome = full.slice(0, dash); titulo = full.slice(dash + 3); }
    cur = { id: m[1], naipe: m[2], nome_completo: full, nome, titulo, rank: m[4], raridade: m[5], pwr: Number(m[6]), display: {} };
    inDisplay = false;
    continue;
  }
  if (!cur) continue;
  if (/^  texto_exibicao/.test(l)) { inDisplay = true; continue; }
  if (inDisplay && /^    \S/.test(l)) {
    const s = l.trim();
    const dm = s.match(/^(Efeito|Invocação|Passiva|Bônus \/ afinidade|Consequência|Nota de implementação): (.*)$/);
    if (dm) {
      const key = { 'Efeito': 'efeito', 'Invocação': 'invocacao', 'Passiva': 'passiva', 'Bônus / afinidade': 'afinidade', 'Consequência': 'consequencia', 'Nota de implementação': 'nota' }[dm[1]];
      cur.display[key] = dm[2];
    } else if (s.startsWith('Estrelas decorativas')) {
      const sm = s.match(/: (\d+)/);
      cur.estrelas_decorativas = sm ? Number(sm[1]) : null;
    }
    continue;
  }
  const km = l.match(/^  ([a-z_]+): (.*)$/);
  if (km) {
    inDisplay = false;
    const [, k, v] = km;
    if (['nivel', 'atk', 'defesa', 'hp'].includes(k)) cur[k === 'defesa' ? 'def' : k] = Number(v);
    else if (k === 'reforco') cur.reforco = v.trim() === 'True';
    else cur[k] = v.trim();
  }
}
if (cur) cards.push(cur);

// Normalização e validação
const RANKS = ['F', 'E', 'D', 'C', 'B', 'A', 'S', 'S+', 'SS', 'SSS', 'EX', 'EX+', 'EX++'];
for (const c of cards) {
  if (SUIT[c.naipe] !== c.categoria) throw new Error(`Categoria/naipe divergente em ${c.id}`);
  if (!RANKS.includes(c.rank)) throw new Error(`Rank inválido ${c.id}`);
  c.fisico = c.tipo === 'combatente' || c.tipo === 'suporte_fisico';
  c.suprema = c.colecao === 'suprema';
  c.personagem = c.personagem_id || null;
  if (c.tipo === 'suporte_fisico' && c.atk !== undefined) throw new Error('Suporte com ATK ' + c.id);
}
const ids = new Set(cards.map((c) => c.id));
if (cards.length !== 150 || ids.size !== 150) throw new Error(`Esperado 150 cartas únicas, obtido ${cards.length}/${ids.size}`);
const count = (f) => cards.filter(f).length;
const cat = Object.fromEntries(['ataque', 'defesa', 'armadilha', 'especial'].map((k) => [k, count((c) => c.categoria === k)]));
const ranks = Object.fromEntries(RANKS.map((r) => [r, count((c) => c.rank === r)]));
const expectCat = { ataque: 59, defesa: 44, armadilha: 20, especial: 27 };
const expectRank = { F: 8, E: 11, D: 15, C: 25, B: 31, A: 36, S: 6, 'S+': 3, EX: 8, 'EX+': 7 };
for (const k in expectCat) if (cat[k] !== expectCat[k]) throw new Error(`Categoria ${k}: ${cat[k]} != ${expectCat[k]}`);
for (const k in expectRank) if (ranks[k] !== expectRank[k]) throw new Error(`Rank ${k}: ${ranks[k]} != ${expectRank[k]}`);

// Baralhos
const decks = [];
let d = null;
for (let i = deckStart + 1; i < annexB; i++) {
  const l = lines[i].trim();
  if (!l || l.startsWith('=')) continue;
  const hm = l.match(/^(.+?) — (\d+) cartas$/);
  if (hm) { d = { name: hm[1], size: Number(hm[2]), cards: {} }; decks.push(d); continue; }
  const cm = l.match(/^(\d+)x (\d{3}) /);
  if (cm && d) d.cards[cm[2]] = (d.cards[cm[2]] || 0) + Number(cm[1]);
}
const slug = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
for (const dk of decks) {
  dk.id = 'oficial_' + slug(dk.name);
  dk.format = dk.name.includes('Clássico') ? 'classico' : 'supremo';
  dk.official = true;
  const total = Object.values(dk.cards).reduce((a, b) => a + b, 0);
  if (total !== dk.size) throw new Error(`Deck ${dk.name}: ${total} != ${dk.size}`);
  for (const id of Object.keys(dk.cards)) if (!ids.has(id)) throw new Error(`Deck ${dk.name} referencia ${id}`);
  if (dk.format === 'classico' && Object.keys(dk.cards).some((id) => Number(id) >= 91 && Number(id) <= 105)) throw new Error('Clássico com suprema');
}
if (decks.length !== 6) throw new Error('Esperado 6 decks');

const catalog = { version: 'V6-2.0.0', rulesVersion: 'eclipse-rules-2.0.0', generatedFrom: path.basename(src), count: cards.length, categories: cat, ranks, cards };
fs.writeFileSync(path.join(root, 'shared/catalog.json'), JSON.stringify(catalog, null, 1));
fs.writeFileSync(path.join(root, 'shared/decks.json'), JSON.stringify({ version: catalog.version, decks }, null, 1));
console.log(`OK: ${cards.length} cartas`, cat, `| ${decks.length} baralhos`);

// Módulos JS (funcionam em Node, navegador e no pacote offline sem fetch)
fs.writeFileSync(path.join(root, 'shared/catalog.js'), '// GERADO por scripts/build-catalog.mjs — não editar\nexport default ' + JSON.stringify(catalog) + ';\n');
fs.writeFileSync(path.join(root, 'shared/decks.js'), '// GERADO por scripts/build-catalog.mjs — não editar\nexport default ' + JSON.stringify({ version: catalog.version, decks }) + ';\n');
