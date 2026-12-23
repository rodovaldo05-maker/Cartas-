// Arena de chão plano em aquarela: mosaico, muralha com arcos, estandartes, tochas e céu estrelado.
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export const RAIO = 21;
let semente = 7;
const rnd = () => { semente = (semente * 16807) % 2147483647; return semente / 2147483647; };
const tela = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const mancha = (g, x, y, r, cor, a) => { const d = g.createRadialGradient(x, y, r * 0.1, x, y, r); d.addColorStop(0, cor + a); d.addColorStop(0.7, cor + a); d.addColorStop(1, cor + '00'); g.fillStyle = d; g.fillRect(x - r, y - r, r * 2, r * 2); };

function piso() {
  return tela(2048, 2048, (g, S) => {
    const C = S / 2, u = C / (RAIO + 5), tinta = '#5b4636', ouro = '#c69a4c', azul = '#4a5b86';
    g.fillStyle = '#dccaa6'; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 260; i++) mancha(g, rnd() * S, rnd() * S, 40 + rnd() * 170, ['#c3a77c', '#f0e4c8', '#b99b86', '#cbb48e', '#a9a0a6'][i % 5], '2a');
    g.translate(C, C); g.lineCap = 'round';
    const circ = (r, w, c) => { g.beginPath(); g.arc(0, 0, r * u, 0, 7); g.lineWidth = w; g.strokeStyle = c; g.stroke(); };
    const anel = (a, b, c) => { g.beginPath(); g.arc(0, 0, b * u, 0, 7); g.arc(0, 0, a * u, 0, 7, true); g.fillStyle = c; g.fill(); };
    // lajes em anéis
    for (let r = 2; r < 27; r += 2) {
      const n = Math.round(r * 2.4); circ(r, 3, tinta + '70');
      for (let i = 0; i < n; i++) {
        const a = (i + (r % 4) / 4 + rnd() * 0.2) / n * Math.PI * 2;
        g.beginPath(); g.moveTo(Math.cos(a) * r * u, Math.sin(a) * r * u); g.lineTo(Math.cos(a + 0.01) * (r + 2) * u, Math.sin(a + 0.01) * (r + 2) * u); g.lineWidth = 2.5; g.strokeStyle = tinta + '70'; g.stroke();
      }
    }
    // faixas azuis com luas e estrelas
    for (const [a, b] of [[5.2, 6.4], [12.4, 14.4]]) {
      anel(a, b, azul); for (let i = 0; i < 120; i++) { const t = rnd() * 7, r = (a + rnd() * (b - a)) * u; mancha(g, Math.cos(t) * r, Math.sin(t) * r, 26, i % 2 ? '#7f8fb5' : '#36406b', '30'); }
      for (const r of [a, b]) { circ(r, 11, ouro); circ(r - 0.09, 2.5, tinta); circ(r + 0.09, 2.5, tinta); }
    }
    for (let i = 0; i < 16; i++) {
      g.save(); g.rotate(i * Math.PI / 8); g.translate(0, -13.4 * u); g.fillStyle = '#e6c477'; g.strokeStyle = tinta; g.lineWidth = 2.5; g.beginPath();
      if (i % 4 === 0) { for (let k = 0; k < 24; k++) { const r = (k % 2 ? 0.42 : 0.78) * u, a = k * Math.PI / 12; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } }
      else if (i % 2 === 0) { g.arc(0, 0, 0.6 * u, 0.6, 5.7); g.arc(0.24 * u, 0, 0.44 * u, 5.3, 1, true); }
      else for (let k = 0; k < 8; k++) { const r = (k % 2 ? 0.12 : 0.5) * u, a = k * Math.PI / 4; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
      g.closePath(); g.fill(); g.stroke(); g.restore();
    }
    // rosa dos ventos
    const ponta = (ang, r, l, c1, c2) => { g.save(); g.rotate(ang); for (const [s, c] of [[1, c1], [-1, c2]]) { g.beginPath(); g.moveTo(0, -r * u); g.lineTo(s * l * u, -l * u); g.lineTo(0, 0); g.closePath(); g.fillStyle = c; g.fill(); g.lineWidth = 3; g.strokeStyle = tinta; g.stroke(); } g.restore(); };
    for (let i = 0; i < 8; i++) ponta(i * Math.PI / 4 + Math.PI / 8, 5, 0.5, '#d8c190', '#b99a62');
    for (let i = 0; i < 4; i++) ponta(i * Math.PI / 2 + Math.PI / 4, 8.6, 0.85, '#7a8bb6', '#4a5b86');
    for (let i = 0; i < 4; i++) ponta(i * Math.PI / 2, 11.8, 1.05, '#ecce85', '#b98a3d');
    anel(0, 1.25, '#e6c477'); circ(1.25, 5, tinta); circ(0.85, 3, tinta);
    for (let i = 0; i < 500; i++) { g.fillStyle = tinta + '26'; const t = rnd() * 7, r = rnd() * C; g.fillRect(Math.cos(t) * r, Math.sin(t) * r, 2 + rnd() * 5, 2); }
  });
}

function ceu() {
  return tela(2048, 1024, (g, W, H) => {
    const d = g.createLinearGradient(0, 0, 0, H * 0.56);
    [[0, '#10183f'], [0.62, '#1d2760'], [0.78, '#36367c'], [0.9, '#74508f'], [1, '#c57a92']].forEach((x) => d.addColorStop(...x));
    g.fillStyle = d; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 190; i++) {
      const x = rnd() * W, y = rnd() * H * 0.52, r = 50 + rnd() * 190, k = y / H;
      const c = k < 0.3 ? ['#1c2a66', '#3a3c86', '#0f1640'] : k < 0.45 ? ['#5a4a94', '#3d4a90', '#8a5698'] : ['#c0607c', '#e6b0a0', '#8e5a96'];
      for (const o of [-W, 0, W]) mancha(g, x + o, y, r, c[i % 3], '30');
    }
    g.fillStyle = '#fff'; for (let i = 0; i < 700; i++) { g.globalAlpha = 0.3 + rnd() * 0.7; const r = rnd() ** 5 * 1.5 + 0.45; g.beginPath(); g.arc(rnd() * W, rnd() * H * 0.49, r, 0, 7); g.fill(); }
    g.globalAlpha = 0.65; g.strokeStyle = '#e8ecff'; g.lineWidth = 1;
    for (let c = 0; c < 9; c++) { let x = (c + 0.2) * W / 9, y = H * (0.32 + rnd() * 0.09); for (let i = 0; i < 4; i++) { const X = x + 20 + rnd() * 45, Y = y + (rnd() - 0.5) * 90; g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); g.beginPath(); g.arc(X, Y, 2, 0, 7); g.fill(); x = X; y = Y; } }
  });
}

const pedra = (w, h, linhas) => tela(w, h, (g) => {
  g.fillStyle = '#cdb68e'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) mancha(g, rnd() * w, rnd() * h, 20 + rnd() * 70, ['#a98d6b', '#e8d9b6', '#9b8794'][i % 3], '38');
  g.strokeStyle = '#5b463680'; g.lineWidth = 2; const a = h / linhas;
  for (let i = 0; i < linhas; i++) { g.strokeRect(-4, i * a, w + 8, a); for (let k = 0; k < 4; k++) { const x = (k + (i % 2) / 2) * w / 4; g.beginPath(); g.moveTo(x, i * a); g.lineTo(x, i * a + a); g.stroke(); } }
});
const estandarte = (cor, escuro, sol) => tela(128, 256, (g) => {
  g.fillStyle = cor; g.fillRect(0, 0, 128, 256); for (let i = 0; i < 14; i++) mancha(g, rnd() * 128, rnd() * 256, 50, escuro, '40');
  g.strokeStyle = '#d9b25e'; g.lineWidth = 7; g.strokeRect(7, -10, 114, 256); g.fillStyle = '#e2bd6c'; g.translate(64, 105); g.beginPath();
  if (sol) for (let k = 0; k < 24; k++) { const r = k % 2 ? 17 : 36, a = k * Math.PI / 12; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } else { g.arc(0, 0, 32, 0.7, 5.6); g.arc(13, 0, 24, 5.2, 1.1, true); }
  g.fill(); g.fillRect(-2, 48, 4, 60);
});

export function criarArena(cena) {
  cena.background = new T.Color('#6b4a8c'); cena.fog = new T.Fog('#b98aa0', 34, 95);
  const abobada = new T.Mesh(new T.SphereGeometry(150, 40, 24), new T.MeshBasicMaterial({ map: ceu(), side: T.BackSide, fog: false }));
  abobada.rotation.y = 1; cena.add(abobada);
  const chao = new T.Mesh(new T.PlaneGeometry((RAIO + 5) * 2, (RAIO + 5) * 2), new T.MeshLambertMaterial({ map: piso() }));
  chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; cena.add(chao);

  const o = new T.Object3D(), N = 28, R1 = RAIO + 2, R2 = RAIO + 8;
  const roda = (geo, mat, n, r, y, extra = 0) => {
    const m = new T.InstancedMesh(geo, mat, n);
    for (let i = 0; i < n; i++) { const a = (i + extra) / n * Math.PI * 2; o.position.set(Math.sin(a) * r, y, Math.cos(a) * r); o.rotation.set(0, a + Math.PI, 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }
    m.frustumCulled = false; cena.add(m); return m;
  };
  const L = (p) => new T.MeshLambertMaterial(p);
  const tp = pedra(512, 256, 5); tp.wrapS = T.RepeatWrapping; tp.repeat.x = 14;
  const muro = new T.Mesh(new T.CylinderGeometry(R1, R1, 3, 84, 1, true), L({ map: tp, side: T.BackSide })); muro.position.y = 1.5; cena.add(muro);
  const degrau = new T.Mesh(new T.RingGeometry(R1, R2 + 1, 84), L({ color: '#a98f78' })); degrau.rotation.x = -Math.PI / 2; degrau.position.y = 3; cena.add(degrau);
  const claro = L({ color: '#dcc79c' }), ouro = L({ color: '#cda458' }), escuro = L({ color: '#3a2c30' });
  const larg = 2 * R1 * Math.sin(Math.PI / N) + 0.1;
  roda(new T.BoxGeometry(larg, 0.35, 0.7), claro, N, R1, 3.15, 0.5); roda(new T.BoxGeometry(larg, 0.1, 0.8), ouro, N, R1, 2.9, 0.5);
  roda(new T.BoxGeometry(larg, 0.15, 0.3), claro, N, R1, 4, 0.5);
  roda(new T.BoxGeometry(0.14, 0.7, 0.2), ouro, N * 5, R1, 3.65);
  roda(mergeGeometries([new T.BoxGeometry(1, 4.3, 1).translate(0, 2.15, 0), new T.BoxGeometry(1.25, 0.25, 1.25).translate(0, 4.3, 0), new T.BoxGeometry(1.25, 0.4, 1.25).translate(0, 0.2, 0)]), claro, N / 2, R1, 0);
  // portões
  const porta = new T.Shape(); porta.moveTo(-1.1, 0); porta.lineTo(1.1, 0); porta.lineTo(1.1, 1.3); porta.absarc(0, 1.3, 1.1, 0, Math.PI); porta.closePath();
  const borda = new T.Shape(); borda.moveTo(-1.4, 0); borda.lineTo(1.4, 0); borda.lineTo(1.4, 1.3); borda.absarc(0, 1.3, 1.4, 0, Math.PI); borda.closePath();
  roda(new T.ShapeGeometry(borda), claro, 7, R1 - 0.32, 0, 0.25); roda(new T.ShapeGeometry(porta), escuro, 7, R1 - 0.36, 0, 0.25);
  roda(mergeGeometries([-0.8, -0.4, 0, 0.4, 0.8].map((x) => new T.BoxGeometry(0.07, 2.3, 0.05).translate(x, 1.1, 0)).concat([0.6, 1.4].map((y) => new T.BoxGeometry(2.2, 0.07, 0.05).translate(0, y, 0)))), L({ color: '#8a7a72' }), 7, R1 - 0.4, 0, 0.25);
  // galeria de arcos
  const w2 = 2 * R2 * Math.sin(Math.PI / N) + 0.05, arco = new T.Shape([[-w2 / 2, 0], [w2 / 2, 0], [w2 / 2, 6.6], [-w2 / 2, 6.6]].map((p) => new T.Vector2(...p)));
  const vao = new T.Path(), r = w2 / 2 - 0.55; vao.moveTo(-r, 0.01); vao.lineTo(r, 0.01); vao.lineTo(r, 3.4); vao.absarc(0, 3.4, r, 0, Math.PI); vao.lineTo(-r, 0.01); arco.holes.push(vao);
  const tarco = pedra(512, 512, 8); tarco.wrapS = tarco.wrapT = T.RepeatWrapping; tarco.repeat.set(0.16, 0.16);
  roda(new T.ExtrudeGeometry(arco, { depth: 0.8, bevelEnabled: false, curveSegments: 10 }), L({ map: tarco }), N, R2, 3, 0.5);
  roda(new T.BoxGeometry(w2 + 0.1, 0.4, 1.3), claro, N, R2, 9.7, 0.5); roda(new T.BoxGeometry(w2 + 0.1, 0.14, 1.4), ouro, N, R2, 9.4, 0.5);
  roda(mergeGeometries([new T.CylinderGeometry(0.28, 0.34, 6.2, 10).translate(0, 3.2, 0), new T.BoxGeometry(0.85, 0.4, 0.85).translate(0, 0.2, 0), new T.BoxGeometry(0.85, 0.35, 0.85).translate(0, 5.4, 0), new T.SphereGeometry(0.34, 10, 8).translate(0, 7.3, 0), new T.ConeGeometry(0.2, 1.1, 8).translate(0, 8, 0)]), claro, N, R2 - 0.4, 3);
  // público
  const cores = ['#6e4f63', '#8a5a5a', '#4f5a7c', '#7c6a58', '#5d4668', '#94705c'];
  for (const [fila, y] of [[R1 + 1.4, 3.15], [R1 + 2.8, 3.6], [R1 + 4.2, 4.05]]) {
    const m = roda(new T.CapsuleGeometry(0.3, 0.55, 3, 7), L({ color: '#fff' }), 100, fila, y + 0.35, y);
    const cab = roda(new T.SphereGeometry(0.2, 7, 6), L({ color: '#b98c74' }), 100, fila, y + 1.05, y);
    for (let i = 0; i < 100; i++) { m.setColorAt(i, new T.Color(cores[Math.floor(rnd() * 6)])); if (rnd() < 0.22) for (const q of [m, cab]) q.setMatrixAt(i, new T.Matrix4().makeScale(0, 0, 0)); }
    const d = new T.Mesh(new T.CylinderGeometry(fila - 0.5, fila - 0.5, 0.5, 60, 1, true), L({ color: '#c0a783', side: T.DoubleSide })); d.position.y = y - 0.2; cena.add(d);
  }
  // estandartes
  const pano = new T.Shape([[-0.5, 0], [0.5, 0], [0.5, -1.7], [0, -2.1], [-0.5, -1.7]].map((p) => new T.Vector2(...p))), gp = new T.ShapeGeometry(pano), P = gp.attributes.position, U = gp.attributes.uv;
  for (let i = 0; i < P.count; i++) U.setXY(i, P.getX(i) + 0.5, 1 + P.getY(i) / 2.1);
  const azul = L({ map: estandarte('#3c5088', '#222e58', 0) }), verm = L({ map: estandarte('#93353a', '#5c1c2a', 1) });
  roda(gp, azul, 7, R1 - 0.6, 2.75, 0); roda(gp, verm, 7, R1 - 0.6, 2.75, 0.5);
  const grande = gp.clone().scale(1.35, 1.8, 1); roda(grande, verm, 7, R2 - 0.9, 8.7, 0); roda(grande, azul, 7, R2 - 0.9, 8.7, 0.5);
  // tochas
  const fogo = tela(64, 96, (g) => { for (const [ry, c, y] of [[44, '#ff7a1e', 50], [30, '#ffb732', 60], [17, '#fff2b0', 68]]) { const d = g.createRadialGradient(32, y, 1, 32, y, ry); d.addColorStop(0, c + 'ff'); d.addColorStop(1, c + '00'); g.fillStyle = d; g.beginPath(); g.moveTo(32, y - ry * 1.3); g.quadraticCurveTo(32 + ry, y, 32, y + ry * 0.7); g.quadraticCurveTo(32 - ry, y, 32, y - ry * 1.3); g.fill(); } });
  roda(new T.CylinderGeometry(0.55, 0.25, 0.4, 10), ouro, N / 2, R1, 4.65);
  const mf = new T.SpriteMaterial({ map: fogo, blending: T.AdditiveBlending, depthWrite: false, fog: false }), chamas = [];
  for (let i = 0; i < N / 2; i++) { const a = i / (N / 2) * Math.PI * 2, s = new T.Sprite(mf); s.position.set(Math.sin(a) * R1, 5.4, Math.cos(a) * R1); cena.add(s); chamas.push(s); }

  // luzes: lua quente à frente, céu lilás
  cena.add(new T.HemisphereLight('#cdd3ff', '#b98f6c', 1.9));
  const luz = new T.DirectionalLight('#ffe3b8', 2.3); luz.castShadow = true; luz.shadow.mapSize.set(1024, 1024);
  Object.assign(luz.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 40 }); luz.shadow.bias = -0.0008; luz.shadow.normalBias = 0.03;
  cena.add(luz, luz.target);
  return (t, foco) => {
    chamas.forEach((s, i) => { const k = Math.sin(t * 11 + i * 2.3) * 0.12 + Math.sin(t * 17 + i) * 0.08; s.scale.set(1.25 - k, 1.9 + k * 2, 1); });
    luz.target.position.copy(foco); luz.position.set(foco.x + 6, 14, foco.z + 7);
  };
}
