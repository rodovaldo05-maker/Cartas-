#!/usr/bin/env node
// Confere os 100 arquivos do assets.zip contra o Anexo B (bytes + SHA-256), checa dimensões PNG
// e (re)gera shared/art-manifest.json sem alterar o catálogo.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const txt = fs.readFileSync(path.join(root, 'docs/ECLIPSE_Projeto_Mestre_V2.txt'), 'utf8');
const re = /^(assets\/[^|]+?) \| (\d+) bytes \| SHA256 ([0-9a-f]{64})$/gm;
let m, ok = 0, bad = [];
const inventory = [];
function pngSize(buf) {
  if (buf.slice(1, 4).toString() !== 'PNG') return null;
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20), colorType: buf[25] };
}
function jpgSize(buf) {
  let i = 2;
  while (i < buf.length) {
    if (buf[i] !== 0xff) return null;
    const marker = buf[i + 1], len = buf.readUInt16BE(i + 2);
    if (marker >= 0xc0 && marker <= 0xc3) return { width: buf.readUInt16BE(i + 7), height: buf.readUInt16BE(i + 5) };
    i += 2 + len;
  }
  return null;
}
while ((m = re.exec(txt))) {
  const [, rel, size, sha] = m;
  const p = path.join(root, rel);
  if (!fs.existsSync(p)) { bad.push(`${rel}: ausente`); continue; }
  const buf = fs.readFileSync(p);
  const h = crypto.createHash('sha256').update(buf).digest('hex');
  if (buf.length !== Number(size) || h !== sha) { bad.push(`${rel}: hash/tamanho divergente`); continue; }
  const dim = rel.endsWith('.png') ? pngSize(buf) : jpgSize(buf);
  inventory.push({ path: rel, bytes: buf.length, sha256: h, ...dim });
  ok++;
}
console.log(`assets.zip: ${ok} arquivos conferidos, ${bad.length} problemas`);
if (bad.length) { console.error(bad.join('\n')); process.exitCode = 1; }

// Manifesto de artes por ID
const catalog = JSON.parse(fs.readFileSync(path.join(root, 'shared/catalog.json'), 'utf8'));
const refs = {
  '001': 'assets/referencias_estilo/001_Roger_Assassino_das_Sombras.png',
  '002': 'assets/referencias_estilo/002_Roger_Executor_Demoniaco.png',
  '003': 'assets/referencias_estilo/003_Roger_Emboscada_Fantasma.png',
  '004': 'assets/referencias_estilo/004_Alfredo_Guerreiro_Celestial.png',
};
const review = {
  '001': 'Conferência visual: nome/título, rank B, 4 estrelas (nível 4), ATK 1800 DEF 1200 HP 900 PWR 4050 conferem. Texto da arte é versão anterior resumida; texto oficial no painel de detalhe.',
  '002': 'Conferência visual: rank S, 7 estrelas (nível 7), ATK 2900 DEF 1400 HP 1275 PWR 8200 conferem. Mão visível aparenta 5 dedos; aguardando aprovação do autor.',
  '003': 'Conferência visual: armadilha ♣, rank B, faixa sem estrelas, somente PWR 4100: confere.',
  '004': 'Conferência visual: rank B, 4 estrelas, ATK 1700 DEF 1600 HP 900 PWR 4150 conferem. Texto da arte é versão resumida.',
};
const manifest = { catalogVersion: catalog.version, generated: new Date().toISOString().slice(0, 10), entries: [] };
for (const c of catalog.cards) {
  const e = { cardId: c.id, imageKind: null, path: null, visualRevision: 0, catalogVersion: catalog.version, width: null, height: null, sha256: null, status: 'pending', notes: 'Arte em produção — composição modular por camadas (Modalidade C).', anchor: 'center 30%' };
  if (refs[c.id]) {
    const inv = inventory.find((x) => x.path === refs[c.id]);
    Object.assign(e, { imageKind: 'full_card', path: refs[c.id], visualRevision: 1, width: inv?.width, height: inv?.height, sha256: inv?.sha256, status: 'review', notes: review[c.id] });
  }
  // arte pronta colocada pelo autor: assets/cards/NNN.(png|webp|jpg) = carta completa; assets/illustrations/NNN.* = ilustração
  for (const [dir, kind] of [['cards', 'full_card'], ['illustrations', 'illustration']]) {
    const f = findArt(dir, c.id);
    if (f && !refs[c.id]) Object.assign(e, artEntry(f, kind));
  }
  manifest.entries.push(e);
}
function findArt(dir, id) {
  for (const ext of ['png', 'webp', 'jpg', 'jpeg']) { const rel = `assets/${dir}/${id}.${ext}`; if (fs.existsSync(path.join(root, rel))) return rel; }
  return null;
}
function artEntry(rel, kind) {
  const buf = fs.readFileSync(path.join(root, rel));
  const png = buf.slice(1, 4).toString() === 'PNG';
  return { imageKind: kind, path: rel, visualRevision: 1, width: png ? buf.readUInt32BE(16) : null, height: png ? buf.readUInt32BE(20) : null,
    sha256: crypto.createHash('sha256').update(buf).digest('hex'), status: 'review', notes: `Arte pronta encontrada em ${rel}; status review até a conferência visual (mude para approved no manifesto após aprovar).` };
}
const crimsonArt = findArt('cards', '096_carmesim') || findArt('illustrations', '096_carmesim');
manifest.entries.push({ cardId: '096_carmesim', imageKind: null, path: null, visualRevision: 0, catalogVersion: catalog.version, status: 'pending', notes: 'Forma Carmesim da mesma instância 096 (não é carta 151). Exibida apenas com transformação ativa e carta revelada.', ...(crimsonArt ? artEntry(crimsonArt, crimsonArt.includes('/cards/') ? 'full_card' : 'illustration') : {}) });
fs.writeFileSync(path.join(root, 'shared/art-manifest.json'), JSON.stringify(manifest, null, 1));
fs.writeFileSync(path.join(root, 'shared/art-manifest.js'), '// Gerado por scripts/verify-assets.mjs\nexport default ' + JSON.stringify(manifest) + ';\n');
fs.writeFileSync(path.join(root, 'shared/assets-inventory.json'), JSON.stringify(inventory, null, 1));
console.log('art-manifest.json:', manifest.entries.length, 'entradas');
