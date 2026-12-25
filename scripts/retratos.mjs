// Refaz as fotos de perfil dos lutadores (assets/personagem/retratos/*.webp), tiradas no próprio jogo, com fundo transparente.
// A moldura e o fundo de cada uma são do CSS (src/personagem/perfil.js). A foto passa 22% acima do hexágono, para chifres e cristas saírem da moldura.
// Uso: npm run personagem && node scripts/retratos.mjs [ids]   (precisa do Playwright com o Chromium)
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright'), root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), saida = process.env.SAIDA || path.join(root, 'assets/personagem/retratos');
/** O ângulo é o mesmo para todos: olham para a direita, que é o centro da tela para quem está na barra da esquerda (a barra da direita espelha). */
const LADO = -0.6;
/** O enquadramento de cada um: `s` altura da câmera sobre a cabeça, `v` metros de altura que cabem no hexágono, `x` e `y` para onde a mira anda a partir da cabeça, `e` a claridade, `luz` a cor do contraluz; `mais`: quanto gira além de LADO, para rostos largos ou de focinho não parecerem de frente; `gesto` e `t`: outra pose, parada nesse segundo. */
const FOTOS = {
  original: { s: 0.1, v: 0.86, x: 0, y: -0.06, e: 0.6, luz: '#ffe2a0' },
  bruto: { s: -0.45, v: 0.8, x: 0, y: -0.03, e: 0.85, luz: '#ffa050' },
  septico: { s: 0.1, v: 0.84, x: -0.02, y: -0.08, e: 0.66, luz: '#e6ff6a', mais: 0.18 },
  vanguarda: { s: -0.15, v: 0.82, x: 0, y: -0.04, e: 0.58, luz: '#a8d8ff' },
  imperial: { s: -0.3, v: 1.08, x: 0.1, y: 0.06, e: 0.9, luz: '#ffd27a' },
  automato: { s: 0.15, v: 0.88, x: 0.03, y: -0.03, e: 0.9, luz: '#8af0dc', mais: 0.14 },
  laminar: { s: 0, v: 0.82, x: 0, y: 0, e: 1.15, luz: '#ff6a80' },
  lord: { s: -0.3, v: 0.94, x: 0, y: 0.06, e: 0.66, luz: '#ff9ab8', gesto: 'passeio', t: 0.8 },
  lobisomem: { s: -0.05, v: 0.92, x: 0, y: 0.05, e: 0.85, luz: '#7af4ea', mais: 0.28 },
  trovao: { s: -0.25, v: 0.96, x: 0.12, y: -0.02, e: 0.8, luz: '#8ab8ff' },
  sombra: { s: 0.05, v: 0.84, x: 0, y: -0.02, e: 0.8, luz: '#c89aff' },
};
const nav = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), p = await nav.newPage({ viewport: { width: 760, height: 1000 } });
await p.goto(pathToFileURL(process.env.PAGINA || path.join(root, 'ArenaPersonagem.html')).href); await p.waitForFunction('window.__arena', null, { timeout: 30000 }); mkdirSync(saida, { recursive: true });
for (const [id, f] of Object.entries(FOTOS).filter(([id]) => process.argv.length < 3 || process.argv.includes(id))) {
  const url = await p.evaluate(([id, f, LADO]) => {
    const A = window.__arena, h = A.heroi, R = A.render, cena = A.cena; A.congela = true; A.abrirMenu(); h.vira(id, Object.values(A.NATUREZAS[id].conjuntos)[0]); h.nasce(0, 0, 0); h.b.fazer(f.gesto || 'pose'); h.foco = false; for (let i = 0; i < (f.t || 0.7) * 60; i++) A.passo(1 / 60);
    const W = 512, HEX = W / 0.87, H = Math.round(HEX * 1.22), C = A.camera.constructor, V = A.camera.position.constructor, cam = new C(16, W / H, 0.1, 40), alvo = new V(); cena.updateMatrixWorld(true); h.b.osso('Head', alvo);
    // a mira é a cabeça; de longe e com lente fechada, para o rosto não deformar
    const alto = f.v * 1.22, d = alto / 2 / Math.tan(8 * Math.PI / 180), g = h.b.raiz.rotation.y + LADO - (f.mais || 0); alvo.y += f.y + f.v * 0.11; alvo.x += Math.cos(g) * f.x; alvo.z -= Math.sin(g) * f.x;
    cam.position.set(alvo.x + Math.sin(g) * d, alvo.y + f.s * d / 5, alvo.z + Math.cos(g) * d); cam.lookAt(alvo); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    // luz de estúdio: a principal de frente e de cima, e um contraluz na cor dele, dos dois lados, para o contorno saltar do fundo
    const some = cena.children.filter((o) => o.visible && o !== h.b.raiz && !o.isLight), luzes = cena.children.filter((o) => o.isLight), sol = luzes.find((l) => l.isDirectionalLight), ceu = luzes.find((l) => l.isHemisphereLight), antes = [cena.background, cena.fog, sol.position.clone(), sol.color.getHex(), sol.intensity, sol.castShadow, ceu.intensity, R.getPixelRatio()], lado = (r, y, z) => new V(alvo.x + Math.sin(g + r) * z, alvo.y + y, alvo.z + Math.cos(g + r) * z);
    some.forEach((o) => { o.visible = false; }); cena.fog = null; sol.castShadow = false; sol.position.copy(lado(-0.6, 5, 8)); sol.target.position.copy(alvo); sol.target.updateMatrixWorld(); sol.color.set('#fff0dc'); sol.intensity = 3.1 * f.e; ceu.intensity = 1.6 * f.e;
    const contra = [[2.6, 1.2, 6, 2.6], [-2.6, 0.6, 6, 2]].map(([r, y, z, i]) => { const l = new sol.constructor(f.luz, i * f.e); l.position.copy(lado(r, y, z)); l.target.position.copy(alvo); cena.add(l, l.target); l.target.updateMatrixWorld(); return l; });
    R.setPixelRatio(1); const cor = cena.children.length && new sol.color.constructor(), foto = (fundo) => { cena.background = cor.set(fundo); const c = document.createElement('canvas'); c.width = W; c.height = H; R.setViewport(0, 0, W, H); R.setScissor(0, 0, W, H); R.setScissorTest(true); R.render(cena, cam); c.getContext('2d').drawImage(R.domElement, 0, R.domElement.height - H, W, H, 0, 0, W, H); return c.getContext('2d').getImageData(0, 0, W, H).data; };
    // duas fotos, em fundo preto e em fundo branco: a diferença entre elas é a transparência
    const n = foto('#000000'), b = foto('#ffffff'), c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), im = x.createImageData(W, H);
    for (let i = 0; i < n.length; i += 4) { const o = 1 - Math.max(b[i] - n[i], b[i + 1] - n[i + 1], b[i + 2] - n[i + 2]) / 255; for (let k = 0; k < 3; k++) im.data[i + k] = o > 0.01 ? Math.min(255, n[i + k] / o) : 0; im.data[i + 3] = o * 255; }
    contra.forEach((l) => cena.remove(l, l.target)); some.forEach((o) => { o.visible = true; }); [cena.background, cena.fog] = antes; sol.position.copy(antes[2]); sol.color.setHex(antes[3]); sol.intensity = antes[4]; sol.castShadow = antes[5]; ceu.intensity = antes[6]; R.setPixelRatio(antes[7]); R.setScissorTest(false); R.setViewport(0, 0, innerWidth, innerHeight);
    x.putImageData(im, 0, 0); const q = document.createElement('canvas'); q.width = W / 2; q.height = Math.round(H / 2); const z = q.getContext('2d'); z.imageSmoothingQuality = 'high'; z.drawImage(c, 0, 0, q.width, q.height); return q.toDataURL('image/webp', 0.88);
  }, [id, f, LADO]);
  const dados = Buffer.from(url.split(',')[1], 'base64'); writeFileSync(path.join(saida, id + '.webp'), dados); console.log(id, (dados.length / 1024).toFixed(1), 'KB');
}
await nav.close();
