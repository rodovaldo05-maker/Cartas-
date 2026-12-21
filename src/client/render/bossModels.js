// Criaturas colossais em voxel detalhado (0,3 m por voxel), montadas a partir de formas simples por grupo articulado.
// Cada grupo gira em torno do seu pivô; grupos com `part` reagem quando aquela parte é quebrada na simulação.
import * as THREE from 'three';
import { BOSSES } from '../../shared/bosses.js';

const VS = 0.3;
// ---------------------------------------------------------------- formas
const E = (g, c, s, col, o = {}) => ({ g, k: 'ell', c, s, col, ...o });
const Bx = (g, c, s, col, o = {}) => ({ g, k: 'box', c, s, col, ...o });
const Cy = (g, c, s, col, o = {}) => ({ g, k: 'cyl', c, s, col, ...o });
const Co = (g, c, s, col, o = {}) => ({ g, k: 'cone', c, s, col, ...o });
const mirror = (arr) => arr.flatMap((sh) => [sh, { ...sh, g: sh.g.replace(/L$/, 'R').replace(/E$/, 'D'), c: [-sh.c[0], sh.c[1], sh.c[2]], rot: sh.rot ? [sh.rot[0], -sh.rot[1], -sh.rot[2]] : undefined }]);

function inside(sh, x, y, z) {
  let dx = x - sh.c[0], dy = y - sh.c[1], dz = z - sh.c[2];
  if (sh.rot) { // gira o ponto para o espaço da forma (inverso de XYZ)
    const [rx, ry, rz] = sh.rot;
    let c = Math.cos(-rz), s = Math.sin(-rz); [dx, dy] = [dx * c - dy * s, dx * s + dy * c];
    c = Math.cos(-ry); s = Math.sin(-ry); [dx, dz] = [dx * c + dz * s, -dx * s + dz * c];
    c = Math.cos(-rx); s = Math.sin(-rx); [dy, dz] = [dy * c - dz * s, dy * s + dz * c];
  }
  const hx = sh.s[0] / 2, hy = sh.s[1] / 2, hz = sh.s[2] / 2;
  switch (sh.k) {
    case 'box': return Math.abs(dx) <= hx && Math.abs(dy) <= hy && Math.abs(dz) <= hz;
    case 'ell': return (dx / hx) ** 2 + (dy / hy) ** 2 + (dz / hz) ** 2 <= 1;
    case 'cyl': return Math.abs(dy) <= hy && (dx / hx) ** 2 + (dz / hz) ** 2 <= 1;
    case 'cone': { if (Math.abs(dy) > hy) return false; const t = 1 - (dy + hy) / (2 * hy); return (dx / (hx * t + 1e-6)) ** 2 + (dz / (hz * t + 1e-6)) ** 2 <= 1; }
  }
  return false;
}
function hashf(x, y, z) { const h = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return h - Math.floor(h); }
function shade(sh, x, y, z) {
  const base = new THREE.Color(sh.col); const r = hashf(x, y, z);
  let glow = !!sh.glow;
  let c = base.clone();
  switch (sh.pat) {
    case 'stone': c.multiplyScalar(0.82 + r * 0.3); if (r > 0.93) c.multiplyScalar(0.7); break;
    case 'moss': c.multiplyScalar(0.85 + r * 0.25); if (hashf(x * 0.5, y * 0.5, z * 0.5) > 0.82) c.set('#6f9a48'); break;
    case 'scale': c.multiplyScalar(((Math.floor(x / VS) + Math.floor(y / VS) + Math.floor(z / VS)) & 1 ? 0.9 : 1.05) * (0.94 + r * 0.1)); if (sh.col2 && hashf(x * 2, y, z) > 0.9) c.set(sh.col2); break;
    case 'lava': c.multiplyScalar(0.8 + r * 0.3); if (hashf(Math.floor(x * 1.2), Math.floor(y * 2.3), Math.floor(z * 1.2)) > 0.86) { c.set(sh.col2 || '#ff6a1a'); glow = true; } break;
    case 'grad': { const t = Math.max(0, Math.min(1, (y - (sh.c[1] - sh.s[1] / 2)) / sh.s[1])); c.lerp(new THREE.Color(sh.col2), 1 - t); c.multiplyScalar(0.92 + r * 0.12); break; }
    case 'spots': c.multiplyScalar(0.9 + r * 0.15); if (hashf(x * 3, y * 3, z * 3) > 0.93) { c.set(sh.col2); glow = true; } break;
    case 'stripe': c.multiplyScalar((Math.floor((z + 20) / 0.9) & 1 ? 0.82 : 1.05) * (0.94 + r * 0.1)); break;
    case 'veins': c.multiplyScalar(0.85 + r * 0.25); if (hashf(Math.floor(x * 1.6), Math.floor(y * 1.6), Math.floor(z * 1.6)) > 0.9) { c.set(sh.col2); glow = true; } break;
    default: c.multiplyScalar(0.93 + r * 0.12);
  }
  return { c, glow };
}
const DIRS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
const DSH = [0.86, 0.86, 1, 0.6, 0.95, 0.8];
const CORNERS = [
  [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]], [[0, 0, 1], [0, 1, 1], [0, 1, 0], [0, 0, 0]],
  [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]],
  [[1, 0, 1], [1, 1, 1], [0, 1, 1], [0, 0, 1]], [[0, 0, 0], [0, 1, 0], [1, 1, 0], [1, 0, 0]],
];
/** voxeliza as formas de um grupo; devolve {solid, glow} geometrias relativas ao pivô */
function voxGroup(shapes, pivot) {
  let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
  for (const sh of shapes) {
    const R = sh.rot ? Math.hypot(...sh.s) / 2 : 0;
    for (let a = 0; a < 3; a++) { const h = R || sh.s[a] / 2; mn[a] = Math.min(mn[a], sh.c[a] - h); mx[a] = Math.max(mx[a], sh.c[a] + h); }
  }
  const i0 = Math.floor(mn[0] / VS), j0 = Math.floor(mn[1] / VS), k0 = Math.floor(mn[2] / VS);
  const i1 = Math.ceil(mx[0] / VS), j1 = Math.ceil(mx[1] / VS), k1 = Math.ceil(mx[2] / VS);
  const NI = i1 - i0 + 1, NJ = j1 - j0 + 1, NK = k1 - k0 + 1;
  const occ = new Int32Array(NI * NJ * NK).fill(-1); const cols = [];
  for (let j = 0; j < NJ; j++) for (let k = 0; k < NK; k++) for (let i = 0; i < NI; i++) {
    const x = (i + i0 + 0.5) * VS, y = (j + j0 + 0.5) * VS, z = (k + k0 + 0.5) * VS;
    let hit = null;
    for (const sh of shapes) if (inside(sh, x, y, z)) hit = sh;
    if (hit) { occ[(j * NK + k) * NI + i] = cols.length; cols.push(shade(hit, x, y, z)); }
  }
  const out = { solid: { p: [], n: [], c: [], i: [] }, glow: { p: [], n: [], c: [], i: [] } };
  const at = (i, j, k) => (i < 0 || j < 0 || k < 0 || i >= NI || j >= NJ || k >= NK ? -1 : occ[(j * NK + k) * NI + i]);
  for (let j = 0; j < NJ; j++) for (let k = 0; k < NK; k++) for (let i = 0; i < NI; i++) {
    const id = occ[(j * NK + k) * NI + i]; if (id < 0) continue;
    const { c, glow } = cols[id]; const T = glow ? out.glow : out.solid;
    for (let f = 0; f < 6; f++) {
      const d = DIRS[f]; if (at(i + d[0], j + d[1], k + d[2]) >= 0) continue;
      const base = T.p.length / 3;
      for (const cr of CORNERS[f]) {
        T.p.push((i + i0 + cr[0]) * VS - pivot[0], (j + j0 + cr[1]) * VS - pivot[1], (k + k0 + cr[2]) * VS - pivot[2]);
        T.n.push(d[0], d[1], d[2]);
        const s = glow ? 1.15 : DSH[f]; T.c.push(c.r * s, c.g * s, c.b * s);
      }
      T.i.push(base, base + 1, base + 2, base, base + 2, base + 3);
    }
  }
  const mk = (T) => { if (!T.i.length) return null; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(T.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(T.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(T.c, 3)); g.setIndex(T.i); g.computeBoundingSphere(); return g; };
  return { solid: mk(out.solid), glow: mk(out.glow) };
}

// ---------------------------------------------------------------- fichas visuais
// groups: nome → [pai, pivô, parte?, modo('hide'|'dark')]
const STONE = '#9d978b', GOLD = '#dcab3e', CYAN = '#4affe8';
const DEFS = {
  sentinela: {
    gait: 'biped',
    groups: { body: ['root', [0, 4.6, 0]], torso: ['body', [0, 5.4, 0]], core: ['torso', [0, 7.2, 2.3], 'nucleo', 'dark'], head: ['torso', [0, 9.4, 0.2]], crown: ['head', [0, 11.4, 0.3], 'coroa', 'hide'],
      armL: ['torso', [-3.3, 8.8, 0.2], 'bracoE', 'dark'], armR: ['torso', [3.3, 8.8, 0.2], 'bracoD', 'dark'], legL: ['body', [-1.7, 4.2, 0], 'pernaE', 'dark'], legR: ['body', [1.7, 4.2, 0], 'pernaD', 'dark'] },
    shapes: [
      Bx('body', [0, 4.6, 0], [4.4, 1.8, 3.2], STONE, { pat: 'stone' }), Bx('body', [0, 4.6, 1.5], [3, 1.4, 0.4], GOLD),
      E('torso', [0, 7.3, 0], [6.6, 5.2, 4.6], STONE, { pat: 'moss' }), Bx('torso', [0, 7.6, 1.9], [3.8, 3.2, 1.1], GOLD), Bx('torso', [0, 7.6, 2.2], [2.4, 2.4, 0.9], '#6d6a64', { pat: 'stone' }),
      E('torso', [-3.2, 9, 0.1], [2.8, 1.8, 2.8], GOLD), E('torso', [3.2, 9, 0.1], [2.8, 1.8, 2.8], GOLD),
      E('torso', [0, 7.2, -1.6], [4.6, 3.6, 1.8], '#8a847a', { pat: 'veins', col2: CYAN }),
      E('core', [0, 7.2, 2.5], [1.7, 1.7, 0.9], CYAN, { glow: true }),
      Bx('head', [0, 10.4, 0.3], [2.5, 2.1, 2.3], STONE, { pat: 'stone' }), Bx('head', [0, 9.6, 1.3], [1.9, 0.6, 0.4], '#5c5852'),
      Bx('head', [-0.55, 10.5, 1.45], [0.55, 0.32, 0.2], CYAN, { glow: true }), Bx('head', [0.55, 10.5, 1.45], [0.55, 0.32, 0.2], CYAN, { glow: true }),
      Bx('crown', [0, 11.6, 0.3], [2.7, 0.6, 2.5], GOLD), ...[-0.9, 0, 0.9].map((x) => Co('crown', [x, 12.35, 1.1], [0.5, 1, 0.5], GOLD)),
      Bx('crown', [0, 11.7, 1.55], [0.4, 0.4, 0.15], '#ff4a5a', { glow: true }),
      Co('crown', [-1.6, 11.7, 0.2], [0.6, 2.2, 0.6], '#efe2c4', { rot: [0, 0, 0.75] }), Co('crown', [1.6, 11.7, 0.2], [0.6, 2.2, 0.6], '#efe2c4', { rot: [0, 0, -0.75] }),
      ...mirror([
        E('armL', [-3.7, 7.5, 0.3], [1.9, 3.3, 1.9], STONE, { pat: 'stone' }), E('armL', [-4, 5.3, 0.6], [2.2, 2.9, 2.2], STONE, { pat: 'veins', col2: CYAN }),
        Bx('armL', [-4, 3.6, 0.8], [2.3, 1.9, 2.3], '#7d786f', { pat: 'stone' }), Bx('armL', [-4, 3.9, 2], [2, 0.6, 0.3], GOLD),
        E('legL', [-1.7, 3.2, 0], [2.1, 2.6, 2.2], STONE, { pat: 'stone' }), Bx('legL', [-1.7, 1.4, 0.1], [2.2, 2.4, 2.4], '#8a847a', { pat: 'moss' }),
        Bx('legL', [-1.7, 0.4, 0.5], [2.5, 0.8, 3.3], '#6d6a64'), Bx('legL', [-1.7, 2.2, 1.25], [1.6, 0.5, 0.2], GOLD),
      ]),
    ],
  },
  dragao: {
    gait: 'quad', flyer: true,
    groups: { body: ['root', [0, 4.5, 0]], neck: ['body', [0, 5.4, 2.4]], head: ['neck', [0, 6.8, 4.4]], jaw: ['head', [0, 6.6, 5]], horns: ['head', [0, 8, 4.8], 'chifres', 'hide'],
      wingL: ['body', [-1.8, 6.2, 0], 'asaE', 'hide'], wingR: ['body', [1.8, 6.2, 0], 'asaD', 'hide'], tail1: ['body', [0, 4.2, -3], null], tail2: ['tail1', [0, 3.8, -5.6], 'cauda', 'hide'],
      legFL: ['body', [-1.6, 3.4, 1.8]], legFR: ['body', [1.6, 3.4, 1.8]], legBL: ['body', [-1.6, 3.4, -1.6]], legBR: ['body', [1.6, 3.4, -1.6]] },
    shapes: [
      E('body', [0, 4.6, 0], [4.4, 3.8, 6.6], '#3f7fe0', { pat: 'scale', col2: '#8ec4ff' }), E('body', [0, 3.8, 0.3], [3.2, 2.2, 5.6], '#e6efff'),
      ...[-2, -0.8, 0.4, 1.6].map((z) => Co('body', [0, 6.7, z], [0.6, 1, 0.9], '#bfe6ff')),
      E('neck', [0, 5.9, 3.3], [1.9, 2.3, 3.1], '#3f7fe0', { pat: 'scale' }), E('neck', [0, 5.4, 3.5], [1.3, 1.5, 2.8], '#e6efff'),
      Bx('head', [0, 7.1, 5.2], [2, 1.6, 2.6], '#3f7fe0', { pat: 'scale' }), Bx('head', [0, 6.9, 6.5], [1.5, 1.1, 1.4], '#4a8cf0'),
      Bx('head', [-0.7, 7.4, 5.9], [0.4, 0.3, 0.3], '#ffe14a', { glow: true }), Bx('head', [0.7, 7.4, 5.9], [0.4, 0.3, 0.3], '#ffe14a', { glow: true }),
      Bx('jaw', [0, 6.3, 6], [1.5, 0.5, 2.1], '#e6efff'), ...[-0.5, 0, 0.5].map((x) => Bx('jaw', [x, 6.65, 6.9], [0.2, 0.3, 0.2], '#ffffff')),
      Co('horns', [-0.6, 8.3, 4.7], [0.5, 1.9, 0.5], '#ffe08a', { rot: [-0.9, 0, 0.2] }), Co('horns', [0.6, 8.3, 4.7], [0.5, 1.9, 0.5], '#ffe08a', { rot: [-0.9, 0, -0.2] }),
      ...mirror([
        E('wingL', [-4.8, 6.9, -0.4], [6.6, 0.45, 4.4], '#4f8ef0', { rot: [0, 0, -0.22], pat: 'grad', col2: '#a8d4ff' }),
        Cy('wingL', [-4.6, 7.4, 1.5], [6.4, 0.35, 0.35], '#2a5ab0', { rot: [0, 0, 1.36] }), Co('wingL', [-8, 7.9, 1.2], [0.4, 1, 0.4], '#ffe08a', { rot: [0, 0, 1.2] }),
        E('legFL', [-1.6, 2.4, 1.9], [1.2, 2.6, 1.3], '#3f7fe0', { pat: 'scale' }), Bx('legFL', [-1.6, 0.5, 2.3], [1.3, 0.8, 1.7], '#2a4a90'),
        E('legBL', [-1.7, 2.4, -1.6], [1.4, 2.8, 1.6], '#3f7fe0', { pat: 'scale' }), Bx('legBL', [-1.7, 0.5, -1.2], [1.4, 0.8, 1.8], '#2a4a90'),
      ]),
      E('tail1', [0, 4, -4.4], [1.9, 1.7, 3.7], '#3f7fe0', { pat: 'scale' }), E('tail2', [0, 3.6, -6.9], [1.2, 1.1, 3.3], '#3f7fe0', { pat: 'scale' }),
      Bx('tail2', [0, 3.8, -8.6], [0.3, 1.4, 1.2], '#bff6ff', { glow: true }),
    ],
  },
  gorila: {
    gait: 'biped', knuckle: true,
    groups: { body: ['root', [0, 5, 0]], head: ['body', [0, 9.2, 1.6], 'cabeca', 'dark'], jaw: ['head', [0, 9.4, 2.8]], volcano: ['body', [0, 9.4, -2.2], 'vulcao', 'hide'],
      armL: ['body', [-3.4, 8.6, 0.6], 'bracoE', 'dark'], armR: ['body', [3.4, 8.6, 0.6], 'bracoD', 'dark'], legL: ['body', [-1.5, 3.8, -0.4]], legR: ['body', [1.5, 3.8, -0.4]] },
    shapes: [
      E('body', [0, 7, 0.2], [6.8, 5.6, 4.9], '#3b2f2c', { pat: 'lava', col2: '#ff6a1a' }), E('body', [0, 7.2, 2], [4, 3.6, 1.6], '#5d4c45'), E('body', [0, 5, 0], [4.4, 2.6, 3.4], '#3b2f2c', { pat: 'lava', col2: '#ff6a1a' }),
      E('head', [0, 10, 2.2], [2.7, 2.5, 2.5], '#3b2f2c', { pat: 'lava', col2: '#ff8a2a' }), Bx('head', [0, 10.6, 3.1], [2.6, 0.5, 0.6], '#2a201d'), E('head', [0, 9.7, 3.2], [2, 1.6, 1], '#7a6258'),
      Bx('head', [-0.55, 10.2, 3.45], [0.4, 0.3, 0.2], '#ffb02a', { glow: true }), Bx('head', [0.55, 10.2, 3.45], [0.4, 0.3, 0.2], '#ffb02a', { glow: true }),
      Bx('jaw', [0, 9, 3.2], [1.6, 0.5, 0.9], '#6b5248'),
      Co('volcano', [0, 9.6, -2.4], [3, 2.6, 3], '#2a221f', { pat: 'lava', col2: '#ff6a1a' }), Cy('volcano', [0, 10.8, -2.4], [1.2, 0.4, 1.2], '#ff7a1a', { glow: true }),
      ...mirror([
        E('armL', [-4.2, 7.6, 0.8], [2.3, 3.8, 2.3], '#3b2f2c', { pat: 'lava', col2: '#ff6a1a' }), E('armL', [-4.6, 4.8, 1.4], [2.7, 3.5, 2.7], '#45372f', { pat: 'lava', col2: '#ff6a1a' }),
        Bx('armL', [-4.6, 2.4, 1.6], [2.5, 2.1, 2.5], '#2a221f'), Bx('armL', [-4.6, 2.8, 2.9], [2.1, 0.7, 0.2], '#ff7a1a', { glow: true }),
        E('legL', [-1.5, 2.5, -0.4], [2.1, 3.1, 2.3], '#3b2f2c', { pat: 'lava', col2: '#ff6a1a' }), Bx('legL', [-1.5, 0.45, 0.1], [2.2, 0.9, 2.8], '#2a221f'),
      ]),
    ],
  },
  tubarao: {
    gait: 'shark',
    groups: { body: ['root', [0, 3.4, 0]], jaw: ['body', [0, 2.9, 4.4], 'mandibula', 'dark'], fin: ['body', [0, 5.6, -0.4], 'barbatana', 'hide'], tail1: ['body', [0, 3.4, -3.8]], tail2: ['tail1', [0, 3.4, -6], 'cauda', 'hide'],
      legL: ['body', [-2, 2.2, 1.2], 'nadadeiras', 'dark'], legR: ['body', [2, 2.2, 1.2], 'nadadeiras', 'dark'] },
    shapes: [
      E('body', [0, 3.6, 0], [4.7, 4.5, 9.2], '#4b3f8a', { pat: 'grad', col2: '#251f48' }), E('body', [0, 2.6, 0.6], [3.5, 2.4, 7.6], '#cfc8ee'),
      E('body', [0, 3.7, 4.3], [3.9, 3.4, 3.6], '#4b3f8a', { pat: 'grad', col2: '#251f48' }), E('body', [0, 3.6, 5.9], [2.7, 2.2, 2], '#5a4d9e'),
      Bx('body', [-1.55, 4.2, 5], [0.3, 0.5, 0.6], '#ff3af0', { glow: true }), Bx('body', [1.55, 4.2, 5], [0.3, 0.5, 0.6], '#ff3af0', { glow: true }),
      ...[1.6, 2.2, 2.8].map((z) => Bx('body', [-2.15, 3.6, z], [0.2, 1.2, 0.15], '#2a2350')), ...[1.6, 2.2, 2.8].map((z) => Bx('body', [2.15, 3.6, z], [0.2, 1.2, 0.15], '#2a2350')),
      Bx('jaw', [0, 2.4, 5.5], [2.9, 0.8, 2.1], '#cfc8ee'), ...[-1, -0.5, 0, 0.5, 1].map((x) => Co('jaw', [x, 3, 6.3], [0.25, 0.5, 0.25], '#ffffff')),
      Co('fin', [0, 6.9, -0.6], [2.3, 3.4, 1.1], '#3a3070', { rot: [-0.35, 0, 0] }),
      E('tail1', [0, 3.4, -4.9], [2.5, 2.5, 3.1], '#4b3f8a', { pat: 'grad', col2: '#251f48' }),
      Bx('tail2', [0, 4.6, -7.1], [0.6, 3.4, 1.6], '#3a3070', { rot: [0.5, 0, 0] }), Bx('tail2', [0, 2.4, -6.9], [0.6, 2.2, 1.4], '#3a3070', { rot: [-0.6, 0, 0] }), E('tail2', [0, 3.4, -6.4], [1.3, 1.4, 1.8], '#4b3f8a'),
      ...mirror([E('legL', [-2.7, 1.7, 1.4], [2.5, 0.55, 1.9], '#3a3070', { rot: [0, 0, 0.4] })]),
    ],
  },
  bode: {
    gait: 'quad',
    groups: { body: ['root', [0, 4.6, 0]], head: ['body', [0, 6.8, 2.4]], hornL: ['head', [-1, 8.6, 2.6], 'chifreE', 'hide'], hornR: ['head', [1, 8.6, 2.6], 'chifreD', 'hide'], gem: ['body', [0, 6.4, 3.3], 'gema', 'dark'],
      legFL: ['body', [-1.4, 3.6, 1.7], 'pernas', 'dark'], legFR: ['body', [1.4, 3.6, 1.7], 'pernas', 'dark'], legBL: ['body', [-1.4, 3.6, -1.7], 'pernas', 'dark'], legBR: ['body', [1.4, 3.6, -1.7], 'pernas', 'dark'], tail1: ['body', [0, 5.4, -2.8]] },
    shapes: [
      E('body', [0, 4.8, 0], [4.1, 3.7, 5.8], '#6a4ab8', { pat: 'spots', col2: '#ffffff' }), E('body', [0, 5.7, 0.6], [4.5, 2.7, 4.5], '#e8e0ff'),
      E('head', [0, 6.7, 2.5], [1.8, 2.5, 1.8], '#6a4ab8', { pat: 'spots', col2: '#ffffff' }), Bx('head', [0, 7.8, 3.2], [1.7, 1.9, 2.1], '#5a3ea0'), Bx('head', [0, 7.2, 4.2], [1.3, 1.1, 1.1], '#4a3290'),
      Co('head', [0, 6.2, 4.3], [0.9, 1.2, 0.7], '#e8e0ff', { rot: [Math.PI, 0, 0] }),
      Bx('head', [-0.65, 8.1, 4.05], [0.35, 0.3, 0.3], '#ff4af0', { glow: true }), Bx('head', [0.65, 8.1, 4.05], [0.35, 0.3, 0.3], '#ff4af0', { glow: true }),
      ...mirror(Array.from({ length: 7 }, (_, i) => E('hornL', [-(1 + 0.32 * i), 8.7 + Math.sin(i * 0.8) * 0.7 + 0.12 * i, 2.7 - 0.38 * i + Math.cos(i * 0.8) * 0.2], [0.95 - 0.08 * i, 0.95 - 0.08 * i, 0.95 - 0.08 * i], i % 2 ? '#d8c890' : '#c4b47c'))),
      E('gem', [0, 6.4, 3.4], [1.1, 1.1, 0.7], '#c070ff', { glow: true }),
      ...mirror([Cy('legFL', [-1.4, 1.9, 1.7], [0.9, 3.5, 0.9], '#5a3ea0'), Bx('legFL', [-1.4, 0.3, 1.8], [1, 0.6, 1.1], '#2a1d50'),
        Cy('legBL', [-1.4, 1.9, -1.7], [1, 3.5, 1], '#5a3ea0'), Bx('legBL', [-1.4, 0.3, -1.6], [1, 0.6, 1.1], '#2a1d50')]),
      E('tail1', [0, 5.6, -3.1], [0.9, 1.1, 0.9], '#e8e0ff'),
    ],
  },
  escorpiao: {
    gait: 'hex',
    groups: { body: ['root', [0, 2.8, 0]], clawL: ['body', [-2, 3, 2.6], 'pincaE', 'hide'], clawR: ['body', [2, 3, 2.6], 'pincaD', 'hide'],
      tail1: ['body', [0, 3.4, -2.8]], tail2: ['tail1', [0, 5.4, -4.4]], tail3: ['tail2', [0, 7.6, -4.2], 'ferrao', 'hide'],
      legL1: ['body', [-2.1, 2.6, 1.4], 'pernas', 'dark'], legL2: ['body', [-2.3, 2.6, 0], 'pernas', 'dark'], legL3: ['body', [-2.1, 2.6, -1.4], 'pernas', 'dark'],
      legR1: ['body', [2.1, 2.6, 1.4], 'pernas', 'dark'], legR2: ['body', [2.3, 2.6, 0], 'pernas', 'dark'], legR3: ['body', [2.1, 2.6, -1.4], 'pernas', 'dark'] },
    shapes: [
      ...[[2, 4.4], [0.6, 4.8], [-0.8, 4.4], [-2.2, 3.6]].map(([z, w]) => E('body', [0, 2.9, z], [w, 1.9, 1.9], '#d9a42a', { pat: 'stripe' })),
      E('body', [0, 3, 3.3], [2.9, 1.5, 1.7], '#c08a1e'), ...[-0.8, -0.3, 0.3, 0.8].map((x) => Bx('body', [x, 3.5, 4.1], [0.25, 0.25, 0.2], '#ff3a2a', { glow: true })),
      ...mirror([
        E('clawL', [-2.8, 3, 3.9], [1, 1, 2.7], '#d9a42a', { rot: [0, -0.5, 0] }), E('clawL', [-3.6, 3, 5.4], [1.9, 1.5, 2.3], '#e8b432', { pat: 'stripe' }),
        Co('clawL', [-3.2, 3.1, 6.8], [0.6, 1.6, 0.6], '#a8781a', { rot: [1.5, 0, 0] }), Co('clawL', [-4.1, 3.1, 6.7], [0.6, 1.5, 0.6], '#a8781a', { rot: [1.5, 0, 0] }),
      ]),
      E('tail1', [0, 4, -3.4], [1.5, 1.5, 1.7], '#d9a42a', { pat: 'stripe' }), E('tail1', [0, 5.2, -4.3], [1.4, 1.5, 1.5], '#d9a42a'),
      E('tail2', [0, 6.5, -4.6], [1.3, 1.5, 1.4], '#d9a42a', { pat: 'stripe' }), E('tail2', [0, 7.7, -4.2], [1.2, 1.3, 1.3], '#d9a42a'),
      E('tail3', [0, 8.6, -3.4], [1.4, 1.3, 1.6], '#e8b432'), Co('tail3', [0, 8.9, -2.3], [0.7, 1.7, 0.7], '#5a3a0a', { rot: [1.25, 0, 0] }), Bx('tail3', [0, 8.6, -1.6], [0.3, 0.3, 0.3], '#7aff3a', { glow: true }),
      ...[['L1', 1.4, 0.5], ['L2', 0, 0], ['L3', -1.4, -0.5]].flatMap(([n, z, ry]) => [
        E('leg' + n, [-3.1, 2.4, z], [2.2, 0.5, 0.5], '#b88620', { rot: [0, ry, -0.45] }), E('leg' + n, [-4, 1.1, z + ry * 0.6], [0.5, 2.2, 0.5], '#b88620', { rot: [0, 0, 0.25] }),
        E('leg' + n.replace('L', 'R'), [3.1, 2.4, z], [2.2, 0.5, 0.5], '#b88620', { rot: [0, -ry, 0.45] }), E('leg' + n.replace('L', 'R'), [4, 1.1, z + ry * 0.6], [0.5, 2.2, 0.5], '#b88620', { rot: [0, 0, -0.25] }),
      ]),
    ],
  },
  lobo: {
    gait: 'quad',
    groups: { body: ['root', [0, 4.4, 0]], head: ['body', [0, 5.8, 3.2], 'cabeca', 'dark'], jaw: ['head', [0, 5.3, 5]], crest: ['head', [0, 7.6, 3.2], 'crista', 'hide'], tail1: ['body', [0, 4.8, -3.2], 'cauda', 'hide'],
      legFL: ['body', [-1.3, 3.6, 2], 'pernas', 'dark'], legFR: ['body', [1.3, 3.6, 2], 'pernas', 'dark'], legBL: ['body', [-1.3, 3.6, -1.9], 'pernas', 'dark'], legBR: ['body', [1.3, 3.6, -1.9], 'pernas', 'dark'] },
    shapes: [
      E('body', [0, 4.4, 0], [3.7, 3.5, 6.8], '#8fa8c8', { pat: 'grad', col2: '#4a5a80' }), E('body', [0, 5.2, 2.2], [4.1, 3.7, 2.9], '#dbe8ff'),
      E('head', [0, 6, 4.4], [2.3, 2.3, 2.6], '#8fa8c8'), Bx('head', [0, 5.6, 5.9], [1.3, 1, 1.9], '#a8bcd8'), Bx('head', [0, 5.8, 6.8], [0.5, 0.4, 0.2], '#1a1f2a'),
      Co('head', [-0.75, 7.4, 4.1], [0.7, 1.3, 0.6], '#8fa8c8'), Co('head', [0.75, 7.4, 4.1], [0.7, 1.3, 0.6], '#8fa8c8'),
      Bx('head', [-0.6, 6.4, 5.5], [0.35, 0.25, 0.2], '#7af0ff', { glow: true }), Bx('head', [0.6, 6.4, 5.5], [0.35, 0.25, 0.2], '#7af0ff', { glow: true }),
      Bx('jaw', [0, 5.05, 5.7], [1.1, 0.45, 1.7], '#c8d6ee'), ...[-0.35, 0.35].map((x) => Co('jaw', [x, 5.4, 6.4], [0.2, 0.45, 0.2], '#ffffff')),
      E('crest', [0, 8.2, 3.2], [0.5, 1.7, 1.9], '#eaf8ff', { glow: true }),
      E('tail1', [0, 5, -5.2], [1.5, 1.5, 3.8], '#dbe8ff', { rot: [-0.5, 0, 0] }),
      ...mirror([E('legFL', [-1.3, 2.1, 2], [1, 3.4, 1.1], '#8fa8c8'), Bx('legFL', [-1.3, 0.35, 2.3], [1.1, 0.7, 1.4], '#4a5a80'),
        E('legBL', [-1.3, 2.2, -1.9], [1.2, 3.4, 1.4], '#8fa8c8'), Bx('legBL', [-1.3, 0.35, -1.6], [1.1, 0.7, 1.4], '#4a5a80')]),
    ],
  },
  tirano: {
    gait: 'biped',
    groups: { body: ['root', [0, 5.4, -0.4]], head: ['body', [0, 7.4, 2.8]], jaw: ['head', [0, 8.3, 4.2], 'mandibula', 'dark'], armL: ['body', [-1.4, 6.6, 3.1], 'bracinhos', 'dark'], armR: ['body', [1.4, 6.6, 3.1], 'bracinhos', 'dark'],
      tail1: ['body', [0, 5, -2.8]], tail2: ['tail1', [0, 4.6, -6], 'cauda', 'hide'], legL: ['body', [-1.7, 5, -0.4], 'pernas', 'dark'], legR: ['body', [1.7, 5, -0.4], 'pernas', 'dark'] },
    shapes: [
      E('body', [0, 5.7, 0], [4.1, 4.5, 6.3], '#4caf50', { pat: 'scale', col2: '#a6e05a' }), E('body', [0, 4.9, 0.7], [3, 3, 4.8], '#dce6a6'),
      ...[-2.2, -1, 0.2, 1.4].map((z) => Co('body', [0, 8.1, z], [0.7, 1.1, 0.9], '#2f7a34')),
      E('head', [0, 7.5, 2.7], [2.5, 2.7, 2.5], '#4caf50', { pat: 'scale' }), Bx('head', [0, 8.9, 4.7], [2.7, 2.2, 3.7], '#4caf50', { pat: 'scale' }), Bx('head', [0, 9.8, 4.4], [2.8, 0.4, 1.4], '#2f7a34'),
      Bx('head', [-1.1, 9.4, 5.2], [0.4, 0.35, 0.4], '#ffd02a', { glow: true }), Bx('head', [1.1, 9.4, 5.2], [0.4, 0.35, 0.4], '#ffd02a', { glow: true }),
      ...[-0.9, -0.3, 0.3, 0.9].map((x) => Co('head', [x, 7.9, 6.2], [0.28, 0.55, 0.28], '#ffffff', { rot: [Math.PI, 0, 0] })),
      Bx('jaw', [0, 7.8, 5.5], [2.3, 0.7, 3.1], '#dce6a6'), ...[-0.8, -0.2, 0.4].map((x) => Co('jaw', [x, 8.35, 6.4], [0.25, 0.5, 0.25], '#ffffff')),
      ...mirror([E('armL', [-1.4, 6, 3.4], [0.6, 1.4, 0.6], '#4caf50', { rot: [0.5, 0, 0] }), Bx('armL', [-1.4, 5.4, 3.9], [0.5, 0.3, 0.4], '#2f7a34'),
        E('legL', [-1.8, 4, -0.4], [2.1, 3.5, 2.7], '#4caf50', { pat: 'scale' }), E('legL', [-1.8, 1.8, 0], [1.4, 2.6, 1.4], '#3f9a44'), Bx('legL', [-1.8, 0.4, 0.6], [1.7, 0.8, 2.6], '#2f7a34')]),
      E('tail1', [0, 5.1, -4.2], [2.7, 2.5, 3.7], '#4caf50', { pat: 'scale' }), E('tail2', [0, 4.7, -7.4], [1.5, 1.5, 3.7], '#4caf50', { pat: 'scale' }),
    ],
  },
};
const LIB = {};
function buildLib(type) {
  if (LIB[type]) return LIB[type];
  const D = DEFS[type]; const byGroup = {};
  for (const sh of D.shapes) (byGroup[sh.g] = byGroup[sh.g] || []).push(sh);
  const geos = {};
  for (const [name, list] of Object.entries(byGroup)) {
    const piv = (D.groups[name] || ['root', [0, 0, 0]])[1];
    geos[name] = voxGroup(list, piv);
  }
  return (LIB[type] = { D, geos });
}
export function preloadBosses() { for (const t of Object.keys(DEFS)) buildLib(t); }

// ---------------------------------------------------------------- instância animada
export class BossView {
  constructor(scene, type, { shadows = true } = {}) {
    const { D, geos } = buildLib(type);
    this.type = type; this.D = D; this.B = BOSSES[type]; this.scene = scene;
    this.root = new THREE.Group(); this.inner = new THREE.Group(); this.root.add(this.inner); scene.add(this.root);
    this.g = { root: this.inner }; this.mats = [];
    this.glowMat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
    const order = Object.keys(D.groups);
    for (const name of order) { const grp = new THREE.Group(); grp.name = name; this.g[name] = grp; }
    for (const name of order) {
      const [parent, piv] = D.groups[name]; const pp = parent === 'root' ? [0, 0, 0] : D.groups[parent][1];
      const grp = this.g[name]; grp.position.set(piv[0] - pp[0], piv[1] - pp[1], piv[2] - pp[2]);
      (this.g[parent] || this.inner).add(grp);
      const geo = geos[name];
      if (geo && geo.solid) { const m = new THREE.MeshLambertMaterial({ vertexColors: true }); this.mats.push(m); const mesh = new THREE.Mesh(geo.solid, m); mesh.castShadow = shadows; mesh.receiveShadow = false; grp.add(mesh); grp.userData.mat = m; }
      if (geo && geo.glow) { const mesh = new THREE.Mesh(geo.glow, this.glowMat); grp.add(mesh); grp.userData.glow = mesh; }
      grp.userData.rest = grp.position.clone();
    }
    // aura (buff / evolução) e anel de controle
    this.aura = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), new THREE.MeshBasicMaterial({ color: 0xffd34a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.BackSide }));
    this.aura.scale.set(this.B.radius * 1.6, this.B.height * 0.7, this.B.radius * 1.9); this.aura.position.y = this.B.height * 0.5; this.root.add(this.aura);
    this.walk = 0; this.flash = 0; this.broken = new Set(); this.prevAct = ''; this.lastHp = null; this.spin = 0;
  }
  setBroken(partStates) {
    // partStates: array como o snapshot (-1 = quebrada)
    this.B.parts.forEach((pd, i) => {
      const br = partStates[i] === -1;
      if (br === this.broken.has(pd.id)) return;
      if (br) this.broken.add(pd.id); else this.broken.delete(pd.id);
      for (const [name, def] of Object.entries(this.D.groups)) {
        if (def[2] !== pd.id) continue;
        const grp = this.g[name];
        if (def[3] === 'hide') grp.visible = !br;
        else { if (grp.userData.mat) grp.userData.mat.color.set(br ? 0x7a4a40 : 0xffffff); if (grp.userData.glow) grp.userData.glow.visible = !br; }
      }
    });
  }
  /** posição de mundo do pivô de um grupo (para efeitos) */
  partWorld(name, out = new THREE.Vector3()) { const g = this.g[name] || this.inner; return g.getWorldPosition(out); }
  update(s, now, dt, view) {
    const r = this.root; const B = this.B; const g = this.g;
    r.position.set(s.x, s.y, s.z); r.rotation.y = s.yw; r.scale.setScalar(s.sc || 1);
    this.setBroken(s.pa);
    // reset para a pose de descanso
    for (const k in g) { if (k === 'root') continue; g[k].rotation.set(0, 0, 0); g[k].position.copy(g[k].userData.rest); }
    this.inner.rotation.set(0, 0, 0); this.inner.position.set(0, 0, 0);
    const speed = Math.hypot(s.vx || 0, s.vz || 0);
    const strideLen = B.height * 0.55;
    this.walk += (speed / strideLen) * dt * Math.PI * (s.fl ? 0.4 : 1);
    const ph = this.walk, amp = Math.min(1, speed / 4) * (s.fl ? 0 : 1);
    const gait = this.D.gait;
    const set = (n, ax, v) => { if (g[n]) g[n].rotation[ax] += v; };
    // ---- caminhada
    if (gait === 'biped') {
      set('legL', 'x', Math.sin(ph) * 0.55 * amp); set('legR', 'x', -Math.sin(ph) * 0.55 * amp);
      set('armL', 'x', -Math.sin(ph) * 0.4 * amp); set('armR', 'x', Math.sin(ph) * 0.4 * amp);
      this.inner.position.y = Math.abs(Math.cos(ph)) * 0.35 * amp; set('body', 'z', Math.sin(ph) * 0.05 * amp);
      if (this.D.knuckle) { set('armL', 'x', -0.25); set('armR', 'x', -0.25); set('body', 'x', 0.18); }
    } else if (gait === 'quad') {
      set('legFL', 'x', Math.sin(ph) * 0.6 * amp); set('legBR', 'x', Math.sin(ph) * 0.6 * amp);
      set('legFR', 'x', -Math.sin(ph) * 0.6 * amp); set('legBL', 'x', -Math.sin(ph) * 0.6 * amp);
      this.inner.position.y = Math.abs(Math.sin(ph * 2)) * 0.25 * amp; set('body', 'x', Math.sin(ph * 2) * 0.03 * amp);
    } else if (gait === 'hex') {
      for (const [n, o] of [['legL1', 0], ['legR2', 0], ['legL3', 0], ['legR1', Math.PI], ['legL2', Math.PI], ['legR3', Math.PI]]) { set(n, 'y', Math.sin(ph * 1.5 + o) * 0.35 * amp); set(n, 'z', (n[3] === 'L' ? 1 : -1) * Math.max(0, Math.cos(ph * 1.5 + o)) * 0.25 * amp); }
    } else if (gait === 'shark') {
      set('body', 'y', Math.sin(ph * 1.2) * 0.08 * amp); set('tail1', 'y', Math.sin(ph * 1.2 + 1) * 0.35 * (0.3 + amp)); set('tail2', 'y', Math.sin(ph * 1.2 + 2) * 0.4 * (0.3 + amp));
      set('legL', 'z', Math.sin(ph * 2) * 0.3 * amp); set('legR', 'z', -Math.sin(ph * 2) * 0.3 * amp);
    }
    // ---- respiração, cauda, asas, cabeça
    const br = Math.sin(now * 1.6) * 0.03;
    set('body', 'x', br); set('torso', 'x', br);
    set('tail1', 'y', Math.sin(now * 1.3) * 0.18); set('tail2', 'y', Math.sin(now * 1.3 + 0.8) * 0.22); set('tail3', 'x', Math.sin(now * 2) * 0.08);
    if (g.wingL) {
      if (s.fl) { const f = Math.sin(now * 7) * 0.7; set('wingL', 'z', f); set('wingR', 'z', -f); this.inner.position.y += Math.sin(now * 7 + 1) * 0.4; set('body', 'x', -0.1); for (const n of ['legFL', 'legFR', 'legBL', 'legBR']) set(n, 'x', 0.6); }
      else { set('wingL', 'z', -0.45 + Math.sin(now * 1.4) * 0.05); set('wingR', 'z', 0.45 - Math.sin(now * 1.4) * 0.05); set('wingL', 'y', 0.35); set('wingR', 'y', -0.35); }
    }
    // olhar para a mira (cabeça acompanha o alvo, limitado)
    if (view && view.aimYaw !== undefined && g.head) { let d = view.aimYaw - s.yw; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; set('head', 'y', Math.max(-0.5, Math.min(0.5, d))); }
    // ---- golpes
    const t = now - s.at;
    const cast = s.ca; const windup = cast ? cast[3] : 0.4;
    const P = POSES[s.act];
    if (P && t < (cast ? windup : 0.4) + 0.75) {
      const w = cast ? windup : 0.35;
      const pre = Math.min(1, t / w), strike = t < w ? 0 : Math.max(0, 1 - (t - w - 0.12) / 0.5);
      const kStrike = t < w ? 0 : Math.min(1, (t - w) / 0.1) * strike;
      for (const [n, ax, a, b] of P) { if (n === 'inner') { this.inner.rotation[ax] += a * pre * (1 - kStrike) + b * kStrike; continue; } set(n, ax, a * pre * (1 - kStrike) + b * kStrike); }
      if (s.act === 'spin' && t > w) this.inner.rotation.y += Math.min(1, (t - w) / 0.45) * Math.PI * 2;
      if (s.act === 'pound') { set('armL', 'x', -1.3 + Math.sin(t * 22) * 0.4); set('armR', 'x', -1.3 - Math.sin(t * 22) * 0.4); }
    }
    // feixe / sopro sustentados
    if (s.bm) { set('head', 'x', -0.15); set('torso', 'x', -0.1); }
    if (s.br) { set('jaw', 'x', 0.55); set('head', 'x', 0.15); }
    if (s.gr) { set('clawL', 'y', -0.2); set('clawR', 'y', 0.2); }
    // sacudida
    if (cast && cast[0] === 'shake') { this.inner.rotation.z += Math.sin(now * 40) * 0.12; this.inner.rotation.x += Math.cos(now * 33) * 0.06; }
    // atordoado
    if (s.st) { this.inner.rotation.z += Math.sin(now * 5) * 0.08; set('head', 'z', Math.sin(now * 4) * 0.25); }
    // caído
    if (s.dn) { this.downT = (this.downT || 0) + dt; const k = Math.min(1, this.downT / 0.9); this.inner.rotation.z += k * 1.35; this.inner.position.y -= k * 1.5; }
    else this.downT = 0;
    // enterrado: só a barbatana (o tubarão) aparece
    // (a simulação já afunda a criatura; aqui só deixa o corpo levemente tremendo)
    if (s.bu) { this.inner.position.x += Math.sin(now * 30) * 0.05; }
    // brilho de golpe recebido
    if (this.lastHp !== null && s.hp < this.lastHp - 1) this.flash = 1;
    this.lastHp = s.hp;
    this.flash = Math.max(0, this.flash - dt * 6);
    const em = this.flash * 0.55;
    for (const m of this.mats) m.emissive.setRGB(em, em * 0.8, em * 0.6);
    // aura
    const aura = s.bf ? 0.22 : s.ev ? 0.14 : 0; this.aura.material.opacity += (aura - this.aura.material.opacity) * 0.1;
    this.aura.material.color.set(s.ev ? 0x9fe8ff : 0xffc040);
    this.glowMat.color.setScalar(cast && cast[0] === 'beam' ? 1.6 : 1);
  }
  dispose() { this.scene.remove(this.root); for (const m of this.mats) m.dispose(); this.glowMat.dispose(); this.aura.geometry.dispose(); this.aura.material.dispose(); }
}
// [grupo, eixo, antecipação, golpe]
const POSES = {
  punchR: [['armR', 'x', 0.8, -1.5], ['torso', 'y', 0.35, -0.35], ['body', 'y', 0.2, -0.2]],
  punchL: [['armL', 'x', 0.8, -1.5], ['torso', 'y', -0.35, 0.35], ['body', 'y', -0.2, 0.2]],
  slam: [['armL', 'x', -2.7, 0.1], ['armR', 'x', -2.7, 0.1], ['torso', 'x', -0.25, 0.4], ['body', 'x', -0.15, 0.25]],
  throw: [['armR', 'x', -2.9, -0.7], ['torso', 'y', 0.6, -0.5], ['armL', 'x', 0.4, -0.6], ['body', 'y', 0.3, -0.3]],
  beam: [['torso', 'x', -0.35, 0.05], ['head', 'x', -0.2, 0.1], ['armL', 'z', -0.6, -0.9], ['armR', 'z', 0.6, 0.9]],
  claw: [['legFR', 'x', -1.4, 0.7], ['legFL', 'x', -0.4, 0.2], ['head', 'x', -0.2, 0.2], ['body', 'x', -0.12, 0.1]],
  tail: [['tail1', 'y', -0.9, 1.3], ['tail2', 'y', -0.5, 0.9], ['body', 'y', 0.35, -0.5], ['inner', 'y', 0.3, -0.6]],
  bite: [['head', 'x', -0.45, 0.35], ['jaw', 'x', 0.8, 0], ['neck', 'x', -0.3, 0.3], ['body', 'x', -0.08, 0.12]],
  breath: [['head', 'x', -0.5, 0.15], ['jaw', 'x', 0.3, 0.6], ['neck', 'x', -0.3, 0.2]],
  roar: [['head', 'x', 0.25, -0.55], ['jaw', 'x', 0.3, 0.9], ['body', 'x', 0.1, -0.15], ['torso', 'x', 0.1, -0.2], ['armL', 'z', 0, -0.7], ['armR', 'z', 0, 0.7]],
  howl: [['head', 'x', 0.3, -0.9], ['jaw', 'x', 0.2, 0.6], ['body', 'x', 0.1, -0.25], ['legFL', 'x', 0, -0.4], ['legFR', 'x', 0, -0.4]],
  dive: [['body', 'x', -0.3, 0.5], ['tail1', 'x', 0.2, -0.4]],
  emerge: [['body', 'x', 0.5, -0.4], ['jaw', 'x', 0.8, 0.3]],
  ram: [['head', 'x', -0.7, 0.45], ['body', 'x', -0.15, 0.2], ['legFL', 'x', -0.4, 0.5], ['legFR', 'x', -0.4, 0.5]],
  cast: [['head', 'x', 0.2, -0.45], ['body', 'x', 0.1, -0.2], ['legFL', 'x', 0, -0.6], ['legFR', 'x', 0, -0.6]],
  pinch: [['clawL', 'y', 0.7, -0.3], ['clawR', 'y', -0.7, 0.3], ['clawL', 'x', -0.3, 0.2], ['clawR', 'x', -0.3, 0.2]],
  sting: [['tail1', 'x', 0.3, -0.5], ['tail2', 'x', 0.5, -0.9], ['tail3', 'x', 0.6, -1.2], ['body', 'x', 0.1, -0.15]],
  leap: [['body', 'x', 0.3, -0.25], ['legL', 'x', -0.6, 0.5], ['legR', 'x', -0.6, 0.5], ['legBL', 'x', -0.6, 0.6], ['legBR', 'x', -0.6, 0.6], ['inner', 'x', 0, -0.2]],
  spin: [['tail1', 'y', -0.5, 0.2], ['body', 'x', 0.1, 0]],
  pound: [['head', 'x', 0.2, -0.3], ['jaw', 'x', 0.3, 0.6]],
  lunge: [['body', 'x', -0.2, 0.3], ['jaw', 'x', 0.3, 0.9], ['tail1', 'y', 0.4, -0.4]],
  fly: [['wingL', 'z', 0.8, -0.6], ['wingR', 'z', -0.8, 0.6]],
  shake: [],
};
export function bossColor(type) { return BOSSES[type].color; }
