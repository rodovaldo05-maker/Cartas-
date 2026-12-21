// Malha do mundo voxel em pedaços de 16³, com oclusão de ambiente por vértice e cores levemente variadas por bloco.
// Pedaços tocados por explosões são refeitos no quadro seguinte (no máximo alguns por quadro).
import * as THREE from 'three';
import { B } from '../../shared/world.js';

const S = 16;
// [topo, lados, base] em hexadecimal
const PAL = {
  [B.GRASS]: [0x6cc24a, 0x8a6a42, 0x7a5a36], [B.DIRT]: [0x8a6a42, 0x7d5e3a, 0x6f5232], [B.STONE]: [0x8d8f99, 0x80828c, 0x6f717a],
  [B.TILE]: [0xd8c9a6, 0xb9aa88, 0xa09274], [B.TILE2]: [0xc4b38c, 0xa89a78, 0x938664], [B.GOLD]: [0xffc94a, 0xe0a630, 0xb8841e],
  [B.BRICK]: [0xb8ad9a, 0xa39885, 0x8c826f], [B.MOSS]: [0x7fa05a, 0x8d9470, 0x6f7558], [B.WOOD]: [0x8a5a32, 0x7a4c28, 0x6a4022],
  [B.LEAVES]: [0x4fae3c, 0x449a34, 0x3a862c], [B.BANNER]: [0xff8a1e, 0xf07414, 0xd8640e], [B.BEDROCK]: [0x4a4c58, 0x40424e, 0x383a44],
  [B.SAND]: [0xe8d49a, 0xd8c48a, 0xc8b47a], [B.CRYSTAL]: [0x7af0ff, 0x4ad8f0, 0x2ab8e0], [B.DARK]: [0x5a5550, 0x4e4a46, 0x44403c],
  [B.LEAVES2]: [0x8fc84a, 0x7cb43e, 0x6aa034], [B.ROOF]: [0xb8442e, 0xa33a28, 0x8c3020], [B.CLOTH2]: [0xffd24a, 0xf0b830, 0xd8a020],
};
export function blockColor(b) { return (PAL[b] || PAL[B.STONE])[1]; }
const GLOW = new Set([B.CRYSTAL]);

// faces: normal, 4 cantos (ordem anti-horária vista de fora)
const FACES = [
  { n: [1, 0, 0], c: [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]], side: 1 },
  { n: [-1, 0, 0], c: [[0, 0, 1], [0, 1, 1], [0, 1, 0], [0, 0, 0]], side: 1 },
  { n: [0, 1, 0], c: [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]], side: 0 },
  { n: [0, -1, 0], c: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], side: 2 },
  { n: [0, 0, 1], c: [[1, 0, 1], [1, 1, 1], [0, 1, 1], [0, 0, 1]], side: 1 },
  { n: [0, 0, -1], c: [[0, 0, 0], [0, 1, 0], [1, 1, 0], [1, 0, 0]], side: 1 },
];
const SHADE = [0.86, 0.86, 1, 0.55, 0.93, 0.78];

export class VoxelRenderer {
  constructor(world, scene, { shadows = true } = {}) {
    this.w = world; this.scene = scene;
    this.group = new THREE.Group(); scene.add(this.group);
    this.mat = new THREE.MeshLambertMaterial({ vertexColors: true });
    this.glowMat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
    this.cx = Math.ceil(world.W / S); this.cy = Math.ceil(world.H / S); this.cz = Math.ceil(world.D / S);
    this.chunks = new Array(this.cx * this.cy * this.cz).fill(null);
    this.dirty = new Set();
    this.shadows = shadows;
    for (let i = 0; i < this.chunks.length; i++) this.dirty.add(i);
    world.listeners.add((i0, j0, k0, i1, j1, k1) => this.markBox(i0, j0, k0, i1, j1, k1));
  }
  markBox(i0, j0, k0, i1, j1, k1) {
    const c = (v, n) => Math.max(0, Math.min(n - 1, Math.floor(v / S)));
    for (let y = c(j0 - 1, this.cy); y <= c(j1 + 1, this.cy); y++) for (let z = c(k0 - 1, this.cz); z <= c(k1 + 1, this.cz); z++) for (let x = c(i0 - 1, this.cx); x <= c(i1 + 1, this.cx); x++) this.dirty.add((y * this.cz + z) * this.cx + x);
  }
  /** refaz pedaços sujos; `budget` limita quantos por chamada (0 = todos) */
  update(budget = 6) {
    let n = 0;
    for (const id of this.dirty) { this.build(id); this.dirty.delete(id); if (budget && ++n >= budget) break; }
  }
  build(id) {
    const x0 = (id % this.cx) * S, z0 = (Math.floor(id / this.cx) % this.cz) * S, y0 = Math.floor(id / (this.cx * this.cz)) * S;
    const old = this.chunks[id];
    if (old) { for (const m of old) { this.group.remove(m); m.geometry.dispose(); } this.chunks[id] = null; }
    const w = this.w, W = w.W, D = w.D;
    const solid = (i, j, k) => w.get(i, j, k) !== 0;
    const pos = [], col = [], nor = [], idx = [];
    const gpos = [], gcol = [], gidx = [];
    for (let j = y0; j < Math.min(y0 + S, w.H); j++) for (let k = z0; k < Math.min(z0 + S, D); k++) for (let i = x0; i < Math.min(x0 + S, W); i++) {
      const b = w.v[w.idx(i, j, k)]; if (!b) continue;
      const pal = PAL[b] || PAL[B.STONE];
      const glow = GLOW.has(b);
      // variação de cor estável por bloco
      const hsh = ((i * 73856093) ^ (j * 19349663) ^ (k * 83492791)) >>> 0;
      const jit = 0.92 + ((hsh % 1000) / 1000) * 0.14;
      for (let f = 0; f < 6; f++) {
        const F = FACES[f];
        const ni = i + F.n[0], nj = j + F.n[1], nk = k + F.n[2];
        if (solid(ni, nj, nk)) continue;
        if (nj < 0) continue;
        let hex = pal[F.side];
        if (b === B.GRASS && F.side === 1 && j < w.H - 1 && !solid(i, j + 1, k)) hex = 0x7aa848; // borda gramada
        const r = ((hex >> 16) & 255) / 255, g = ((hex >> 8) & 255) / 255, bl = (hex & 255) / 255;
        const P = glow ? gpos : pos, C = glow ? gcol : col, I = glow ? gidx : idx;
        const base = P.length / 3;
        const ao = [];
        for (let v = 0; v < 4; v++) {
          const c = F.c[v];
          P.push(i - W / 2 + c[0], j + c[1], k - D / 2 + c[2]);
          // oclusão de ambiente: 3 vizinhos do canto do lado de fora da face
          let o = 1;
          if (!glow) {
            const ax = F.n[0] !== 0 ? [0, 1, 2].filter((a) => a !== 0) : F.n[1] !== 0 ? [0, 2] : [0, 1];
            const d = [c[0] * 2 - 1, c[1] * 2 - 1, c[2] * 2 - 1];
            const p0 = [ni, nj, nk];
            const s1 = [...p0]; s1[ax[0]] += d[ax[0]];
            const s2 = [...p0]; s2[ax[1]] += d[ax[1]];
            const cc = [...p0]; cc[ax[0]] += d[ax[0]]; cc[ax[1]] += d[ax[1]];
            const a1 = solid(...s1) ? 1 : 0, a2 = solid(...s2) ? 1 : 0, a3 = solid(...cc) ? 1 : 0;
            const occ = a1 && a2 ? 3 : a1 + a2 + a3;
            o = 1 - occ * 0.17;
          }
          ao.push(o);
          const sh = (glow ? 1.1 : SHADE[f]) * jit * o;
          C.push(r * sh, g * sh, bl * sh);
          if (!glow) nor.push(F.n[0], F.n[1], F.n[2]);
        }
        // vira a diagonal para evitar artefato da AO
        if (ao[0] + ao[2] < ao[1] + ao[3]) I.push(base + 1, base + 2, base + 3, base + 1, base + 3, base);
        else I.push(base, base + 1, base + 2, base, base + 2, base + 3);
      }
    }
    const meshes = [];
    if (idx.length) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      g.setIndex(pos.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(idx, 1) : new THREE.Uint16BufferAttribute(idx, 1));
      g.computeBoundingSphere();
      const m = new THREE.Mesh(g, this.mat); m.castShadow = this.shadows; m.receiveShadow = this.shadows; m.matrixAutoUpdate = false; m.updateMatrix();
      this.group.add(m); meshes.push(m);
    }
    if (gidx.length) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(gpos, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(gcol, 3));
      g.setIndex(gidx); g.computeBoundingSphere();
      const m = new THREE.Mesh(g, this.glowMat); m.matrixAutoUpdate = false; m.updateMatrix();
      this.group.add(m); meshes.push(m);
    }
    this.chunks[id] = meshes.length ? meshes : null;
  }
  setShadows(on) { this.shadows = on; for (const c of this.chunks) if (c) for (const m of c) if (m.material === this.mat) { m.castShadow = on; m.receiveShadow = on; } }
  dispose() { for (const c of this.chunks) if (c) for (const m of c) { m.geometry.dispose(); } this.scene.remove(this.group); }
}
