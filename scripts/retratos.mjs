// Refaz as fotos de perfil dos lutadores (assets/personagem/retratos/*.webp), tiradas no próprio jogo, com fundo transparente.
// A moldura e o fundo de cada uma são do CSS (src/personagem/perfil.js). A foto tem o tamanho exato do hexágono, e a cabeça inteira (com crista, chifres e orelhas) é medida e cabe dentro dele.
// Uso: npm run personagem && node scripts/retratos.mjs [ids]   (precisa do Playwright com o Chromium)
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright'), root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), saida = process.env.SAIDA || path.join(root, 'assets/personagem/retratos');
/** O ângulo é o mesmo para todos: olham para a direita, que é o centro da tela para quem está na barra da esquerda (a barra da direita espelha). */
const LADO = -0.6;
/** De cada um: `s` altura da câmera sobre a cabeça, `e` a claridade, `luz` a cor do contraluz; `mais`: quanto gira além de LADO, para rostos largos ou de focinho não parecerem de frente; `folga`: até onde a cabeça chega no hexágono (1 = na borda); `gesto` e `t`: outra pose, parada nesse segundo; `chama`: quanto as línguas do cabelo de fogo passam da malha dele (m); `lado`: quanto o centro da foto anda para onde ele olha (m). */
const FOTOS = {
  original: { s: 0.1, e: 0.62, luz: '#ffe2a0', folga: 0.78 },
  behemoth: { s: -0.6, e: 1.1, luz: '#ffbe5a', folga: 0.74 },
  peste: { s: -0.9, e: 1, luz: '#ff5a4a', folga: 0.9 },
  arauto: { s: -0.6, e: 0.95, luz: '#8a9cff', folga: 0.9 },
  bruto: { s: -0.45, e: 1.1, luz: '#ffa050', folga: 0.74 },
  septico: { s: 0.1, e: 0.7, luz: '#e6ff6a', mais: 0.18, folga: 0.78 },
  vanguarda: { s: -0.15, e: 0.8, luz: '#a8d8ff', folga: 0.76 },
  imperial: { s: -0.3, e: 0.9, luz: '#ffd27a', folga: 0.92 },
  automato: { s: 0.15, e: 0.9, luz: '#8af0dc', mais: 0.14, folga: 0.78 },
  cronos: { s: -0.2, e: 1.15, luz: '#ffc070', folga: 0.9 },
  laminar: { s: 0, e: 1.4, luz: '#ff6a80', folga: 0.86 },
  lord: { s: -0.3, e: 0.66, luz: '#ff9ab8', gesto: 'passeio', t: 0.8, folga: 0.92 },
  lobisomem: { s: -0.05, e: 0.85, luz: '#7af4ea', mais: 0.28, folga: 0.92 },
  anubis: { s: -0.15, e: 0.95, luz: '#7ff2e4', mais: 0.3, folga: 0.94 },
  espantalho: { s: -1.15, e: 1.1, luz: '#ff9a3a', mais: 0, folga: 0.95 },
  trovao: { s: -0.25, e: 0.95, luz: '#8ab8ff', folga: 0.9 },
  eclipse: { s: -0.45, e: 0.95, luz: '#ffb050', chama: 0.1, folga: 0.87 },
  chamas: { s: -0.1, e: 0.95, luz: '#ff9a4a', chama: 0.1, lado: 0.055, folga: 0.87 },
  almas: { s: -0.12, e: 1.0, luz: '#c89aff', folga: 0.84, alma: 2 },
  vael: { s: -0.12, e: 0.72, luz: '#c8d6f4', mais: -0.5, folga: 0.92 },
  sombra: { s: 0.05, e: 0.95, luz: '#c89aff', folga: 0.8 },
};
const nav = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), p = await nav.newPage({ viewport: { width: 760, height: 1000 } });
await p.goto(pathToFileURL(process.env.PAGINA || path.join(root, 'ArenaPersonagem.html')).href); await p.waitForFunction('window.__arena', null, { timeout: 30000 }); await p.evaluate(() => window.__arena.todos()); mkdirSync(saida, { recursive: true });
for (const [id, f] of Object.entries(FOTOS).filter(([id]) => process.argv.length < 3 || process.argv.includes(id))) {
  const [url, pontos, metros] = await p.evaluate(([id, f, LADO]) => {
    const A = window.__arena, h = A.heroi, R = A.render, cena = A.cena; A.congela = true; A.abrirMenu(); h.vira(id, Object.values(A.NATUREZAS[id].conjuntos)[0]); h.nasce(0, 0, 0); if (f.alma) h.assume(f.alma, true); h.b.fazer(f.gesto || 'pose'); h.foco = false; for (let i = 0; i < (f.t || 0.7) * 60; i++) A.passo(1 / 60);
    const W = 640, H = Math.round(W / 0.87), C = A.camera.constructor, V = A.camera.position.constructor, cam = new C(16, W / H, 0.1, 40), alvo = new V(); cena.updateMatrixWorld(true); h.b.osso('Head', alvo);
    // de longe e com lente fechada, para o rosto não deformar
    const g = h.b.raiz.rotation.y + LADO - (f.mais || 0), alto = 1, d = alto / 2 / Math.tan(8 * Math.PI / 180), centro = alvo.clone(), poe = (x, y, v) => { const k = v / alto; alvo.set(centro.x + Math.cos(g) * x, centro.y + y, centro.z - Math.sin(g) * x); cam.position.set(alvo.x + Math.sin(g) * d * k, alvo.y + f.s * d * k / 5, alvo.z + Math.cos(g) * d * k); cam.lookAt(alvo); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); };
    // todos os pontos presos à cabeça, vistos por esta câmera; o que pende abaixo do queixo (tranças, fitas) não conta
    const pts = [], q = new V(), daCabeca = new Set(); h.b.ossos.Head.o.traverse((k) => daCabeca.add(k)); poe(0, 0, 1.4);
    const visto = (o) => { for (let k = o; k; k = k.parent) if (!k.visible) return false; return true; };
    h.b.raiz.traverse((o) => { if (!o.isMesh || !visto(o)) return; const P = o.geometry.attributes.position, S = o.geometry.attributes.skinIndex, w = o.geometry.attributes.skinWeight; if (!o.isSkinnedMesh && !daCabeca.has(o.parent) && !daCabeca.has(o)) return;
      for (let i = 0; i < P.count; i++) { if (o.isSkinnedMesh) { let m = 0; for (let k = 1; k < 4; k++) if (w.getComponent(i, k) > w.getComponent(i, m)) m = k; if (!daCabeca.has(o.skeleton.bones[S.getComponent(i, m)])) continue; }
        o.getVertexPosition(i, q).applyMatrix4(o.matrixWorld); if (q.y < centro.y - 0.1) continue; for (const sobe of f.chama && o.geometry.attributes.chama ? [0, f.chama] : [0]) { const r = q.clone(); r.y += sobe; r.project(cam); pts.push([r.x * 0.7 * W / H, r.y * 0.7]); } } });
    // o menor hexágono que cabe a cabeça: procura o centro e, dele, a altura
    const mede = (x, y) => { let m = 0; for (const [a, b] of pts) { const u = Math.abs(a - x), t = Math.abs(b - y); m = Math.max(m, u, u / 2 + t * 0.8660254); } return m; }; let bx = 0, by = 0, bm = mede(0, 0);
    for (let p = 0.16; p > 0.002; p /= 2) for (let k = 0; k < 4; k++) for (const [a, b] of [[p, 0], [-p, 0], [0, p], [0, -p]]) { const m = mede(bx + a, by + b); if (m < bm) { bm = m; bx += a; by += b; } }
    const v = bm / 0.8660254 * 2 / f.folga; poe(bx + (f.lado || 0), by - (1 - f.folga) * v * 0.3, v); // a folga fica quase toda em cima
    // luz de estúdio: a principal de frente e de cima, e um contraluz na cor dele, dos dois lados, para o contorno saltar do fundo
    const some = cena.children.filter((o) => o.visible && o !== h.b.raiz && !o.isLight), luzes = cena.children.filter((o) => o.isLight), sol = luzes.find((l) => l.isDirectionalLight), ceu = luzes.find((l) => l.isHemisphereLight), antes = [cena.background, cena.fog, sol.position.clone(), sol.color.getHex(), sol.intensity, sol.castShadow, ceu.intensity, R.getPixelRatio()], lado = (r, y, z) => new V(alvo.x + Math.sin(g + r) * z, alvo.y + y, alvo.z + Math.cos(g + r) * z);
    some.forEach((o) => { o.visible = false; }); cena.fog = null; sol.castShadow = false; sol.position.copy(lado(-0.6, 5, 8)); sol.target.position.copy(alvo); sol.target.updateMatrixWorld(); sol.color.set('#fff0dc'); sol.intensity = 3.1 * f.e; ceu.intensity = 1.6 * f.e;
    const contra = [[2.6, 1.2, 6, 2.6], [-2.6, 0.6, 6, 2]].map(([r, y, z, i]) => { const l = new sol.constructor(f.luz, i * f.e); l.position.copy(lado(r, y, z)); l.target.position.copy(alvo); cena.add(l, l.target); l.target.updateMatrixWorld(); return l; });
    R.setPixelRatio(1); const cor = cena.children.length && new sol.color.constructor(), foto = (fundo) => { cena.background = cor.set(fundo); const c = document.createElement('canvas'); c.width = W; c.height = H; R.setViewport(0, 0, W, H); R.setScissor(0, 0, W, H); R.setScissorTest(true); R.render(cena, cam); c.getContext('2d').drawImage(R.domElement, 0, R.domElement.height - H, W, H, 0, 0, W, H); return c.getContext('2d').getImageData(0, 0, W, H).data; };
    // duas fotos, em fundo preto e em fundo branco: a diferença entre elas é a transparência
    const n = foto('#000000'), b = foto('#ffffff'), c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), im = x.createImageData(W, H);
    for (let i = 0; i < n.length; i += 4) { const o = 1 - Math.max(b[i] - n[i], b[i + 1] - n[i + 1], b[i + 2] - n[i + 2]) / 255; for (let k = 0; k < 3; k++) im.data[i + k] = o > 0.01 ? Math.min(255, n[i + k] / o) : 0; im.data[i + 3] = o * 255; }
    contra.forEach((l) => cena.remove(l, l.target)); some.forEach((o) => { o.visible = true; }); [cena.background, cena.fog] = antes; sol.position.copy(antes[2]); sol.color.setHex(antes[3]); sol.intensity = antes[4]; sol.castShadow = antes[5]; ceu.intensity = antes[6]; R.setPixelRatio(antes[7]); R.setScissorTest(false); R.setViewport(0, 0, innerWidth, innerHeight);
    x.putImageData(im, 0, 0); const m = document.createElement('canvas'); m.width = W / 2; m.height = Math.round(H / 2); const z = m.getContext('2d'); z.imageSmoothingQuality = 'high'; z.filter = 'contrast(1.1) saturate(1.12)'; z.drawImage(c, 0, 0, m.width, m.height); return [m.toDataURL('image/webp', 0.9), pts.length, v.toFixed(2)];
  }, [id, f, LADO]);
  const dados = Buffer.from(url.split(',')[1], 'base64'); writeFileSync(path.join(saida, id + '.webp'), dados); console.log(id, (dados.length / 1024).toFixed(1), 'KB,', pontos, 'pontos,', metros, 'm');
}
await nav.close();
