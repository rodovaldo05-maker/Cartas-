// Build offline: empacota cliente + motor + IA + catálogo em um único script clássico (IIFE) que funciona
// abrindo index.html direto do disco (file://), copia os recursos locais e gera dist/eclipse-offline.zip.
// Também serve como build de produção para hospedagem (STATIC_DIR=dist/eclipse-offline).
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'dist', 'eclipse-offline');
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, 'js'), { recursive: true });

const result = await esbuild.build({
  entryPoints: [path.join(ROOT, 'client/js/main.js')],
  bundle: true, format: 'iife', target: ['es2020', 'chrome90', 'firefox90', 'safari15'],
  minify: true, sourcemap: false, legalComments: 'none', charset: 'utf8',
  outfile: path.join(OUT, 'js/eclipse.js'), metafile: true, logLevel: 'warning',
});
const bytes = fs.statSync(path.join(OUT, 'js/eclipse.js')).size;

const copyDir = (from, to, filter = () => true) => {
  fs.mkdirSync(to, { recursive: true });
  for (const e of fs.readdirSync(from, { withFileTypes: true })) {
    const a = path.join(from, e.name), b = path.join(to, e.name);
    if (!filter(a, e)) continue;
    if (e.isDirectory()) copyDir(a, b, filter); else fs.copyFileSync(a, b);
  }
};
copyDir(path.join(ROOT, 'client/css'), path.join(OUT, 'css'));
// os originais enviados pelo autor ficam fora do pacote: só os derivados web (assets/cards, assets/illustrations) vão
copyDir(path.join(ROOT, 'assets'), path.join(OUT, 'assets'), (a, e) => !(e.isDirectory() && e.name === 'originais'));
for (const f of ['manifest.webmanifest', 'sw.js']) if (fs.existsSync(path.join(ROOT, 'client', f))) fs.copyFileSync(path.join(ROOT, 'client', f), path.join(OUT, f));

let html = fs.readFileSync(path.join(ROOT, 'client/index.html'), 'utf8');
html = html.replace('<script type="module" src="js/main.js"></script>', '<script src="js/eclipse.js" defer></script>');
fs.writeFileSync(path.join(OUT, 'index.html'), html);
fs.writeFileSync(path.join(OUT, 'LEIA-ME.txt'), [
  'ECLIPSE — Duelo dos Naipes (pacote offline)',
  '',
  'Abra index.html em um navegador moderno (Chrome, Edge, Firefox ou Safari recentes).',
  'Funciona sem internet: duelo contra a IA, coleção, baralhos, treino e configurações.',
  'Baralhos, opções e recordes locais ficam salvos neste navegador.',
  'O multiplayer online exige um servidor ECLIPSE: informe o endereço em Configurações.',
  '',
].join('\r\n'));

// ZIP
const zipPath = path.join(ROOT, 'dist', 'eclipse-offline.zip');
fs.rmSync(zipPath, { force: true });
try {
  execFileSync('zip', ['-qr9', zipPath, 'eclipse-offline'], { cwd: path.join(ROOT, 'dist') });
} catch {
  execFileSync('python3', ['-c', `import shutil; shutil.make_archive(${JSON.stringify(zipPath.replace(/\.zip$/, ''))}, 'zip', ${JSON.stringify(path.join(ROOT, 'dist'))}, 'eclipse-offline')`]);
}
const count = (d) => fs.readdirSync(d, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? count(path.join(d, e.name)) : 1), 0);
console.log(`Build offline: ${path.relative(ROOT, OUT)} (${count(OUT)} arquivos, script ${(bytes / 1024).toFixed(0)} KiB) e ${path.relative(ROOT, zipPath)} (${(fs.statSync(zipPath).size / 1048576).toFixed(1)} MiB)`);
if (result.warnings.length) console.log(`${result.warnings.length} aviso(s) do esbuild`);
