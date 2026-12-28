// A torcida do coliseu: uma miniatura de cada lutador (e do gato), tirada do próprio jogo. Cada um é posto de pé com os braços soltos; a malha vestida vira uma casca fechada de uns 500 triângulos,
// com o peso de cada braço e da cabeça para a animação, e a pintura são duas fotos dele, de frente e de costas, numa folha só. Grava assets/personagem/personagem-plateia.glb.
// Uso: npm run personagem:plateia   (lê o jogo já montado; precisa do playwright). Rode de novo quando o visual padrão de um lutador mudar.
import { Document, NodeIO } from '@gltf-transform/core';
import { MeshoptSimplifier } from 'three/examples/jsm/libs/meshopt_simplifier.module.js';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), { chromium } = createRequire(import.meta.url)('playwright'), JOGO = process.env.JOGO || path.join(raiz, 'ArenaPersonagem.html');
const TRIANGULOS = 520, CUBO = 0.016, UNIDADE = 0.004, FRENTE = +process.env.FRENTE || 62, COSTAS = +process.env.COSTAS || 34, QUALIDADE = +process.env.Q || 0.62, FOTO = 1024; // cubo e unidade em metros; frente e costas em pontos por metro
await MeshoptSimplifier.ready;

// ---------- na página: a malha de pé e as duas fotos ----------
async function posa(id) {
  const A = window.__arena, H = A.heroi, V3 = H.p.constructor, Q = H.b.raiz.quaternion.constructor, cena = A.cena, R = A.render, gato = id === 'gato', quem = gato ? 'espantalho' : id, SEM = /lanca|katana|espada|machado|bainha|revolver/i; // vieram desarmados
  H.vira(quem, structuredClone(Object.values(A.NATUREZAS[quem].conjuntos)[0])); for (let i = 0; i < 8; i++) A.passo(1 / 60);
  const b = H.b, eu = gato ? H.gato.raiz : b.raiz, onde = (n) => b.ossos[n].o.getWorldPosition(new V3());
  if (!gato) { for (const o of Object.values(b.ossos)) o.o.quaternion.copy(o.aberto); b.corpo.position.set(0, 0, 0); b.corpo.quaternion.set(0, 0, 0, 1); b.corpo.scale.set(1, 1, 1); }
  eu.position.set(0, 0, 0); eu.quaternion.set(0, 0, 0, 1); eu.visible = true; eu.updateMatrixWorld(true);
  if (!gato) {
    const gira = (n, r) => { const o = b.ossos[n]; o.o.quaternion.copy(o.pre).multiply(r).multiply(o.pos); };
    for (const l of ['Left', 'Right']) {
      const s = l === 'Left' ? 1 : -1, a = onde(l + 'Arm'), c = onde(l + 'ForeArm'), m = onde(l + 'Hand'), braco = new Q().setFromUnitVectors(c.clone().sub(a).normalize(), new V3(s * 0.41, -0.91, -0.04).normalize()), ante = new Q().setFromUnitVectors(m.sub(c).applyQuaternion(braco).normalize(), new V3(s * 0.29, -0.95, 0.2).normalize()).multiply(braco);
      gira(l + 'Arm', braco); gira(l + 'ForeArm', braco.clone().invert().multiply(ante));
    }
    if (!b.modelo.pose) for (const o of Object.values(b.ossos)) if (o.lado && o.qual !== 'Thumb') o.o.quaternion.copy(o.aberto).slerp(o.fechado, 0.45);
  }
  eu.updateMatrixWorld(true); eu.traverse((o) => { if (o.isSkinnedMesh) o.skeleton.update(); });
  // de que parte é cada osso: braço e antebraço esquerdos, braço e antebraço direitos, cabeça
  const parte = (o) => { let g = 0; for (let n = o; n && n !== eu; n = n.parent) { const m = n.name.replace(/^mixamorig:?/, ''); g |= { LeftArm: 1, LeftForeArm: 3, RightArm: 4, RightForeArm: 12, Head: 16 }[m] || (gato && /^Cabeca/.test(m) ? 16 : 0); } return g; };
  const P = [], W = [], v = new V3(), nome = (o) => o.name + ' ' + (o.parent?.name || '');
  eu.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || o.material.side === 1 || /Basic|Shader/.test(o.material.type) || SEM.test(nome(o))) return; for (let n = o; n && n !== eu.parent; n = n.parent) if (!n.visible) return;
    const g = o.geometry, p = g.attributes.position, I = g.index, gs = o.isSkinnedMesh && o.skeleton.bones.map(parte), g0 = gs ? 0 : parte(o), feito = new Map();
    for (let i = 0; i < (I || p).count; i++) {
      const k = I ? I.getX(i) : i; let c = feito.get(k);
      if (!c) { v.fromBufferAttribute(p, k); if (gs) o.applyBoneTransform(k, v); v.applyMatrix4(o.matrixWorld); c = [v.x, v.y, v.z, 0, 0, 0, 0, 0]; for (let j = 0; j < (gs ? 4 : 1); j++) { const w = gs ? g.attributes.skinWeight.getComponent(k, j) : 1, q = gs ? gs[g.attributes.skinIndex.getComponent(k, j)] : g0; for (let t = 0; t < 5; t++) if (q >> t & 1) c[3 + t] += w; } feito.set(k, c); }
      P.push(c[0], c[1], c[2]); W.push(...c.slice(3));
    }
  });
  const de = [1e9, 1e9, 1e9], ate = [-1e9, -1e9, -1e9]; P.forEach((x, i) => { de[i % 3] = Math.min(de[i % 3], x); ate[i % 3] = Math.max(ate[i % 3], x); });
  // luz chapada, sem contorno, num fundo que ninguém veste
  let hemi, sol; cena.traverse((o) => { if (o.isHemisphereLight) hemi = o; if (o.isDirectionalLight) sol = o; }); const Cor = hemi.color.constructor, some = cena.children.filter((o) => o !== eu && o !== hemi && o.visible), era = [hemi.color.getHex(), hemi.groundColor.getHex(), hemi.intensity, cena.background, cena.fog], fora = [];
  some.forEach((o) => { o.visible = false; }); hemi.color.set('#fff'); hemi.groundColor.set('#8d8d96'); hemi.intensity = 3.5; cena.fog = null; cena.background = new Cor('#ff00ff'); eu.traverse((o) => { if (o.isMesh && (o.material.side === 1 || /Shader/.test(o.material.type) || SEM.test(nome(o)))) { fora.push([o, o.layers.mask]); o.layers.set(5); } });
  const meio = [(de[0] + ate[0]) / 2, (de[1] + ate[1]) / 2], lado = Math.max(ate[0] - de[0], ate[1] - de[1]) * 0.52; R.setPixelRatio(1); R.setSize(1024, 1024, false); R.setScissorTest(false); R.setViewport(0, 0, 1024, 1024);
  const fotos = [1, -1].map((s) => { const c = new sol.shadow.camera.constructor(-lado, lado, lado, -lado, 0.1, 40); c.position.set(meio[0], meio[1], s * 15); c.lookAt(meio[0], meio[1], 0); c.updateMatrixWorld(); R.render(cena, c); const k = document.createElement('canvas'); k.width = k.height = 1024; k.getContext('2d').drawImage(R.domElement, 0, 0); return k; });
  for (const [o, m] of fora) o.layers.mask = m; hemi.color.set(era[0]); hemi.groundColor.set(era[1]); hemi.intensity = era[2]; cena.background = era[3]; cena.fog = era[4]; some.forEach((o) => { o.visible = true; });
  let cab = null; if (gato) eu.traverse((o) => { if (/^Cabeca/.test(o.name)) cab ??= o.getWorldPosition(new V3()); }); const eixos = gato ? Array(5).fill([0, 0, 0]).with(4, (cab || new V3(0, ate[1] * 0.6, 0)).toArray()) : ['LeftArm', 'LeftForeArm', 'RightArm', 'RightForeArm', 'Neck'].map((n) => onde(n).toArray());
  (window.FOTOS ??= {})[id] = fotos; const texto = (a) => { const u = new Uint8Array(new Float32Array(a).buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
  return { id, de, ate, meio, lado, eixos, P: texto(P), W: texto(W) };
}
/** Junta os recortes numa folha: tira o fundo, reduz e estica a cor da borda até encher a célula, para nada vazar no contorno. */
async function folha({ celulas, W, H, qualidade }) {
  const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }); c.width = W; c.height = H;
  for (const q of celulas) {
    const f = window.FOTOS[q.id][q.vista], N = f.width, k = f.getContext('2d'), d = k.getImageData(0, 0, N, N), a = d.data, chave = new Uint8Array(N * N); for (let i = 0; i < N * N; i++) chave[i] = a[i * 4] > 190 && a[i * 4 + 1] < 70 && a[i * 4 + 2] > 190 ? 1 : 0;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let v = 0; for (let j = -1; j < 2 && !v; j++) for (let i = -1; i < 2; i++) if (chave[Math.min(N - 1, Math.max(0, y + j)) * N + Math.min(N - 1, Math.max(0, x + i))]) { v = 1; break; } if (v) a[(y * N + x) * 4 + 3] = 0; }
    const t = document.createElement('canvas'); t.width = t.height = N; t.getContext('2d').putImageData(d, 0, 0); const m = document.createElement('canvas'), mg = m.getContext('2d', { willReadFrequently: true }); m.width = q.w; m.height = q.h; mg.imageSmoothingQuality = 'high'; mg.drawImage(t, ...q.corte, 0, 0, q.w, q.h);
    const e = mg.getImageData(0, 0, q.w, q.h), p = e.data; let falta = []; for (let i = 0; i < q.w * q.h; i++) if (p[i * 4 + 3] < 200) falta.push(i); else p[i * 4 + 3] = 255; const tem = new Uint8Array(q.w * q.h).fill(1); for (const i of falta) tem[i] = 0;
    while (falta.length && falta.length < q.w * q.h) { const novo = [], resta = []; for (const i of falta) { const x = i % q.w, y = (i / q.w) | 0; let n = 0, r = 0, v = 0, b = 0; for (let j = -1; j < 2; j++) for (let l = -1; l < 2; l++) { const X = x + l, Y = y + j; if (X < 0 || Y < 0 || X >= q.w || Y >= q.h || !tem[Y * q.w + X]) continue; const o = (Y * q.w + X) * 4; n++; r += p[o]; v += p[o + 1]; b += p[o + 2]; } if (n) novo.push([i, r / n, v / n, b / n]); else resta.push(i); } for (const [i, r, v, b] of novo) { p[i * 4] = r; p[i * 4 + 1] = v; p[i * 4 + 2] = b; p[i * 4 + 3] = 255; tem[i] = 1; } falta = resta; }
    g.putImageData(e, q.x, q.y);
  }
  const u = new Uint8Array(await (await new Promise((ok) => c.toBlob(ok, 'image/webp', qualidade))).arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s);
}

// ---------- a miniatura ----------
/** Uma casca fechada em volta de triângulos soltos: enche cubinhos de lado `h`, tapa os vãos, tira a superfície e alisa. `P`: nove números por triângulo; `quais`: os triângulos que entram. */
function casca(P, quais, h, fecha = 2) {
  const de = [1e9, 1e9, 1e9], ate = [-1e9, -1e9, -1e9]; for (const t of quais) for (let i = 0; i < 9; i++) { const v = P[t * 9 + i], k = i % 3; de[k] = Math.min(de[k], v); ate[k] = Math.max(ate[k], v); }
  const M = fecha + 3, N = de.map((v, k) => Math.ceil((ate[k] - v) / h) + 2 * M), em = (x, y, z) => x + N[0] * (y + N[1] * z), n = N[0] * N[1] * N[2]; let g = new Uint8Array(n);
  for (const t of quais) {
    const p = [0, 1, 2].map((v) => [0, 1, 2].map((k) => (P[t * 9 + v * 3 + k] - de[k]) / h + M)), d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), q = Math.max(1, Math.ceil(Math.max(d(p[0], p[1]), d(p[1], p[2]), d(p[2], p[0])) / 0.5));
    for (let i = 0; i <= q; i++) for (let j = 0; j + i <= q; j++) { const a = i / q, b = j / q, c = 1 - a - b, f = (k) => Math.floor(p[0][k] * a + p[1][k] * b + p[2][k] * c); g[em(f(0), f(1), f(2))] = 1; }
  }
  const viz = [1, -1, N[0], -N[0], N[0] * N[1], -N[0] * N[1]], miolo = (f) => { for (let z = 1; z < N[2] - 1; z++) for (let y = 1; y < N[1] - 1; y++) for (let x = 1; x < N[0] - 1; x++) f(em(x, y, z)); }, espalha = (a, v) => { const o = a.slice(); miolo((i) => { if (a[i] !== v && viz.some((d) => a[i + d] === v)) o[i] = v; }); return o; };
  for (let i = 0; i < fecha; i++) g = espalha(g, 1);
  const fora = new Uint8Array(n), pilha = [0]; fora[0] = 1; while (pilha.length) { const i = pilha.pop(), x = i % N[0], y = Math.floor(i / N[0]) % N[1], z = Math.floor(i / N[0] / N[1]); [x + 1 < N[0], x > 0, y + 1 < N[1], y > 0, z + 1 < N[2], z > 0].forEach((ok, k) => { const j = i + viz[k]; if (ok && !fora[j] && !g[j]) { fora[j] = 1; pilha.push(j); } }); }
  let s = fora.map((v) => 1 - v); for (let i = 0; i < fecha; i++) s = espalha(s, 0);
  // superfície: um ponto por cubo misto
  const V = [], id = new Int32Array(n).fill(-1), I = [], [dx, dy, dz] = [1, N[0], N[0] * N[1]];
  for (let z = 0; z < N[2] - 1; z++) for (let y = 0; y < N[1] - 1; y++) for (let x = 0; x < N[0] - 1; x++) {
    const i = em(x, y, z), v = (X, Y, Z) => s[i + X * dx + Y * dy + Z * dz]; let m = 0, a = 0, b = 0, c = 0;
    for (let e = 0; e < 4; e++) { const u = e & 1, w = e >> 1; if (v(0, u, w) !== v(1, u, w)) { m++; a += 0.5; b += u; c += w; } if (v(u, 0, w) !== v(u, 1, w)) { m++; a += u; b += 0.5; c += w; } if (v(u, w, 0) !== v(u, w, 1)) { m++; a += u; b += w; c += 0.5; } }
    if (m) { id[i] = V.length / 3; V.push(x + a / m, y + b / m, z + c / m); }
  }
  miolo((i) => { for (const [d, e, f] of [[dx, dy, dz], [dy, dz, dx], [dz, dx, dy]]) if (s[i] !== s[i + d]) { const [a, b, c, q] = [id[i - e - f], id[i - f], id[i], id[i - e]]; if (s[i]) I.push(a, b, c, a, c, q); else I.push(a, c, b, a, q, c); } });
  // alisa sem encolher
  const m = V.length / 3, perto = Array.from({ length: m }, () => new Set()); let p = new Float32Array(V); for (let i = 0; i < I.length; i += 3) for (let k = 0; k < 3; k++) { const a = I[i + k], b = I[i + (k + 1) % 3]; perto[a].add(b); perto[b].add(a); }
  for (let r = 0; r < 10; r++) { const o = p.slice(); for (let i = 0; i < m; i++) for (let k = 0; k < 3; k++) { let a = 0; for (const j of perto[i]) a += p[j * 3 + k]; o[i * 3 + k] += (a / (perto[i].size || 1) - p[i * 3 + k]) * (r % 2 ? -0.53 : 0.5); } p = o; }
  for (let i = 0; i < p.length; i++) p[i] = (p[i] - M + 0.5) * h + de[i % 3];
  // joga fora as ilhas miúdas
  const pai = Int32Array.from({ length: m }, (_, i) => i), chefe = (i) => { while (pai[i] !== i) i = pai[i] = pai[pai[i]]; return i; }, tam = new Map(); for (let i = 0; i < I.length; i += 3) { pai[chefe(I[i])] = chefe(I[i + 1]); pai[chefe(I[i + 1])] = chefe(I[i + 2]); } for (const i of I) tam.set(chefe(i), (tam.get(chefe(i)) || 0) + 1);
  const maior = Math.max(...tam.values()); return { p, I: new Uint32Array(I.filter((_, i) => tam.get(chefe(I[i - i % 3])) > maior * 0.04)) };
}
/** Reduz a uns `alvo` triângulos e devolve só os pontos usados. */
function reduz({ p, I }, alvo) { const [r] = MeshoptSimplifier.simplify(I, p, 3, alvo * 3, 1, []), novo = new Map(), P = [], J = []; for (const i of r) { if (!novo.has(i)) { novo.set(i, novo.size); P.push(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]); } J.push(novo.get(i)); } return { p: P, I: J }; }
/** Corpo e braços são cascas separadas, para um braço erguido não puxar a capa junto. Pesos por ponto: braço e antebraço (positivos no esquerdo) e cabeça. */
function miniatura({ id, P, W }) {
  const gato = id === 'gato', corpo = [], bracos = [[], []], p = [], I = [], w = [];
  for (let t = 0; t < P.length / 9; t++) { const m = (k) => (W[t * 15 + k] + W[t * 15 + 5 + k] + W[t * 15 + 10 + k]) / 3, e = m(0), d = m(2); if (Math.max(e, d) < 0.85) corpo.push(t); if (e > 0.3) bracos[0].push(t); if (d > 0.3) bracos[1].push(t); }
  for (const [L, n] of gato ? [[corpo, 0.5]] : [[corpo, 0.6], [bracos[0], 0.2], [bracos[1], 0.2]]) {
    const r = reduz(casca(P, L, gato ? CUBO / 2 : CUBO), TRIANGULOS * n), b = p.length / 3;
    for (let i = 0; i < r.p.length; i += 3) { // o peso é a média do que está logo ali na malha de verdade
      const perto = []; let menor = 1e9; for (const t of L) for (let v = 0; v < 3; v++) { const k = t * 3 + v, d = Math.hypot(P[k * 3] - r.p[i], P[k * 3 + 1] - r.p[i + 1], P[k * 3 + 2] - r.p[i + 2]); menor = Math.min(menor, d); if (d < menor + 0.03) perto.push([d, k]); }
      const s = perto.filter(([d]) => d < menor + 0.03), m = [0, 1, 2, 3, 4].map((q) => s.reduce((a, [, k]) => a + W[k * 5 + q], 0) / s.length); w.push(m[0] - m[2], m[1] - m[3], m[4], 0);
    }
    p.push(...r.p); for (const i of r.I) I.push(i + b);
  }
  return { p, I, w };
}

// ---------- tudo junto ----------
const nav = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), pag = await nav.newPage({ viewport: { width: FOTO, height: FOTO } }); await pag.goto('file://' + JOGO); await pag.waitForFunction(() => window.__arena);
const ids = [...await pag.evaluate(async () => { window.__arena.congela = true; await window.__arena.todos(); return Object.keys(window.__arena.NATUREZAS); }), 'gato'], num = (s) => { const b = Buffer.from(s, 'base64'); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const gente = [], celulas = []; for (const id of ids) {
  const c = await pag.evaluate(posa, id), m = miniatura({ id, P: num(c.P), W: num(c.W) }), pm = FOTO / (2 * c.lado), F = 0.03, zoom = id === 'gato' ? 1.7 : 1; gente.push({ id, ...m, eixos: c.eixos, folhas: [] });
  for (const vista of [0, 1]) { // a célula cobre a caixa do corpo com uma folga; `uv`: do ponto (x, y) em metros para a folha
    const s = vista ? -1 : 1, k = (vista ? COSTAS : FRENTE) * zoom, larg = c.ate[0] - c.de[0] + 2 * F, alt = c.ate[1] - c.de[1] + 2 * F, x0 = vista ? -c.ate[0] - F : c.de[0] - F; celulas.push({ id, vista, dono: gente.at(-1), w: Math.round(larg * k), h: Math.round(alt * k), larg, alt, x0, y1: c.ate[1] + F, corte: [(x0 - s * c.meio[0]) * pm + FOTO / 2, FOTO / 2 - (c.ate[1] + F - c.meio[1]) * pm, larg * pm, alt * pm] });
  }
  console.log(id.padEnd(11), m.I.length / 3, 'triângulos', m.p.length / 3, 'pontos');
}
const W = 1024; let x = 0, y = 0, fila = 0; for (const c of [...celulas].sort((a, b) => b.h - a.h)) { if (x + c.w > W) { x = 0; y += fila; fila = 0; } Object.assign(c, { x, y }); x += c.w; fila = Math.max(fila, c.h); } const H = y + fila;
for (const c of celulas) c.dono.folhas[c.vista] = [(c.x - c.x0 * c.w / c.larg) / W, (c.y + c.y1 * c.h / c.alt) / H, (c.vista ? -1 : 1) * c.w / c.larg / W, -c.h / c.alt / H]; // u = a + x·c, v = b + y·d
const img = Buffer.from(await pag.evaluate(folha, { celulas: celulas.map(({ dono, ...c }) => c), W, H, qualidade: QUALIDADE }), 'base64'); await nav.close();
const doc = new Document(), buf = doc.createBuffer(), ac = (t, a) => doc.createAccessor().setBuffer(buf).setType(t).setArray(a), prim = doc.createPrimitive(), curto = (v) => +v.toFixed(5); let base = 0; const lista = [], p = [], w = [], I = [];
for (const g of gente) { lista.push([g.id, base, g.p.length / 3, I.length, g.I.length, g.eixos.map((e) => e.map(curto)), g.folhas.map((f) => f.map(curto))]); p.push(...g.p.map((v) => Math.round(v / UNIDADE))); w.push(...g.w.map((v) => Math.round(v * 127))); I.push(...g.I); base += g.p.length / 3; } // os índices de cada um contam do primeiro ponto dele
prim.setAttribute('POSITION', ac('VEC3', new Int16Array(p))).setAttribute('_PARTE', ac('VEC4', new Int8Array(w))).setIndices(ac('SCALAR', new Uint16Array(I))).setMaterial(doc.createMaterial('plateia').setBaseColorTexture(doc.createTexture('plateia').setMimeType('image/webp').setImage(img)));
doc.createScene().addChild(doc.createNode('plateia').setMesh(doc.createMesh('plateia').addPrimitive(prim)).setExtras({ unidade: UNIDADE, lista }));
const saida = path.join(raiz, 'assets/personagem/personagem-plateia.glb'); await new NodeIO().write(saida, doc); console.log(saida, 'folha', W + '×' + H, (img.length / 1024).toFixed(1) + ' KB', I.length / 3, 'triângulos');
