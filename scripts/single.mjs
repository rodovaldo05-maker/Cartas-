// Gera RoubaBoss.html: o jogo inteiro num único arquivo (abre direto do disco).
// Uso: npm run build && node scripts/single.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = (f) => readFileSync(join(root, 'dist', f), 'utf8');

let html = dist('index.html');
const icon = Buffer.from(dist('icon.svg')).toString('base64');
const css = dist('style.css');
const js = dist('app.js').replace(/<\/script/gi, '<\\/script');

const swap = (from, to) => {
  if (!html.includes(from)) throw new Error('não achei: ' + from);
  html = html.replace(from, () => to);
};
swap('<link rel="manifest" href="manifest.webmanifest">\n', '');
swap('<link rel="icon" href="icon.svg">', `<link rel="icon" href="data:image/svg+xml;base64,${icon}">`);
swap('<link rel="stylesheet" href="style.css">', `<style>\n${css}\n</style>`);
swap('<script type="module" src="app.js"></script>', `<script type="module">\n${js}\n</script>`);

writeFileSync(join(root, 'RoubaBoss.html'), html);
console.log('RoubaBoss.html', (html.length / 1048576).toFixed(2), 'MB');
