// Refaz os retratos dos lutadores (assets/personagem/retratos/*.webp), fotografados no próprio jogo, com fundo transparente.
// Uso: npm run personagem && node scripts/retratos.mjs [ids]   (precisa do Playwright com o Chromium)
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright'), root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), saida = path.join(root, 'assets/personagem/retratos');
const nav = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), p = await nav.newPage({ viewport: { width: 700, height: 600 } });
await p.goto(pathToFileURL(path.join(root, 'ArenaPersonagem.html')).href); await p.waitForFunction('window.__arena', null, { timeout: 30000 }); mkdirSync(saida, { recursive: true });
for (const [id, y, d, a] of [['original', 2.1, 3.4, 0.5], ['bruto', 2.06, 4.4, 0.5], ['septico', 2.06, 3.8, 0.45], ['vanguarda', 2.14, 4, 0.5], ['automato', 2.12, 3.8, 0.45], ['laminar', 2.16, 3.7, 0.5], ['lobisomem', 2.3, 4.2, 0.5], ['imperial', 2.2, 4.4, 0.5], ['lord', 2.2, 4.1, 0.5], ['trovao', 2.08, 4, 0.5], ['sombra', 2.02, 3.9, 0.5]].filter(([id]) => process.argv.length < 3 || process.argv.includes(id))) {
  const url = await p.evaluate(([id, y, d, a]) => {
    const A = window.__arena, h = A.heroi; A.congela = true; h.vira(id, Object.values(A.NATUREZAS[id].conjuntos)[0]); h.nasce(0, 0, 0); h.b.fazer('pose'); h.foco = false; for (let i = 0; i < 40; i++) A.passo(1 / 60);
    const W = 384, H = 440, foto = (fundo) => { const c = document.createElement('canvas'); c.width = W; c.height = H; A.fotografa(c, h.b.visual, { y, d, a, fov: 20, fundo }); return c.getContext('2d').getImageData(0, 0, W, H).data; };
    // duas fotos, em fundo preto e em fundo branco: a diferença entre elas é a transparência
    const n = foto('#000000'), b = foto('#ffffff'), c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), im = x.createImageData(W, H);
    for (let i = 0; i < n.length; i += 4) { const o = 1 - Math.max(b[i] - n[i], b[i + 1] - n[i + 1], b[i + 2] - n[i + 2]) / 255; for (let k = 0; k < 3; k++) im.data[i + k] = o > 0.01 ? Math.min(255, n[i + k] / o) : 0; im.data[i + 3] = o * 255; }
    x.putImageData(im, 0, 0); const f = document.createElement('canvas'); f.width = W / 2; f.height = H / 2; const g = f.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, W / 2, H / 2); return f.toDataURL('image/webp', 0.86);
  }, [id, y, d, a]);
  const dados = Buffer.from(url.split(',')[1], 'base64'); writeFileSync(path.join(saida, id + '.webp'), dados); console.log(id, (dados.length / 1024).toFixed(1), 'KB');
}
await nav.close();
