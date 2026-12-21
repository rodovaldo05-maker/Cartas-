// Mundo voxel destrutível (1 voxel = 1 m). Eixo Y para cima. Voxel (i, j, k) ocupa
// x ∈ [i − W/2, i − W/2 + 1), y ∈ [j, j + 1), z ∈ [k − D/2, k − D/2 + 1).
// Gerado a partir de uma semente; toda destruição vira uma operação registrada (`ops`), para que o servidor e
// os clientes (inclusive quem entra no meio) reproduzam exatamente o mesmo cenário.
import { rng, noise2 } from './rng.js';

export const B = {
  AIR: 0, GRASS: 1, DIRT: 2, STONE: 3, TILE: 4, TILE2: 5, GOLD: 6, BRICK: 7, MOSS: 8, WOOD: 9, LEAVES: 10,
  BANNER: 11, BEDROCK: 12, SAND: 13, CRYSTAL: 14, DARK: 15, LEAVES2: 16, ROOF: 17, CLOTH2: 18,
};
export const BLOCK_NAMES = Object.fromEntries(Object.entries(B).map(([k, v]) => [v, k]));

export class World {
  constructor({ seed = 'arena', W = 128, H = 48, D = 128, kind = 'ruinas' } = {}) {
    this.seed = seed; this.W = W; this.H = H; this.D = D; this.kind = kind;
    this.v = new Uint8Array(W * H * D);
    this.ops = []; // operações de destruição aplicadas, em ordem
    this.listeners = new Set(); // (minI, minJ, minK, maxI, maxJ, maxK) => void
    this.top = new Int16Array(W * D); // altura do topo por coluna (cache)
    generate(this);
    this.recalcTop(0, 0, W - 1, D - 1);
  }
  idx(i, j, k) { return (j * this.D + k) * this.W + i; }
  inside(i, j, k) { return i >= 0 && j >= 0 && k >= 0 && i < this.W && j < this.H && k < this.D; }
  get(i, j, k) { return this.inside(i, j, k) ? this.v[this.idx(i, j, k)] : B.AIR; }
  setRaw(i, j, k, b) { if (this.inside(i, j, k)) this.v[this.idx(i, j, k)] = b; }
  /** voxel sólido na posição de mundo (metros) */
  solidAt(x, y, z) { return this.get(Math.floor(x + this.W / 2), Math.floor(y), Math.floor(z + this.D / 2)) !== B.AIR; }
  blockAt(x, y, z) { return this.get(Math.floor(x + this.W / 2), Math.floor(y), Math.floor(z + this.D / 2)); }
  toI(x) { return Math.floor(x + this.W / 2); }
  toK(z) { return Math.floor(z + this.D / 2); }
  recalcTop(i0, k0, i1, k1) {
    for (let k = Math.max(0, k0); k <= Math.min(this.D - 1, k1); k++) for (let i = Math.max(0, i0); i <= Math.min(this.W - 1, i1); i++) {
      let t = -1;
      for (let j = this.H - 1; j >= 0; j--) if (this.v[this.idx(i, j, k)] !== B.AIR) { t = j; break; }
      this.top[k * this.W + i] = t;
    }
  }
  /** altura do chão (topo do voxel mais alto da coluna) ou -Infinity fora da ilha */
  heightAt(x, z) {
    const i = this.toI(x), k = this.toK(z);
    if (i < 0 || k < 0 || i >= this.W || k >= this.D) return -Infinity;
    const t = this.top[k * this.W + i];
    return t < 0 ? -Infinity : t + 1;
  }
  /** maior chão abaixo de `y` (para personagens que estão sob arcos) */
  floorBelow(x, y, z) {
    const i = this.toI(x), k = this.toK(z);
    if (i < 0 || k < 0 || i >= this.W || k >= this.D) return -Infinity;
    for (let j = Math.min(this.H - 1, Math.floor(y)); j >= 0; j--) if (this.v[this.idx(i, j, k)] !== B.AIR) return j + 1;
    return -Infinity;
  }
  notify(i0, j0, k0, i1, j1, k1) { for (const f of this.listeners) f(i0, j0, k0, i1, j1, k1); }

  /** remove voxels numa esfera. Retorna os voxels removidos [[x,y,z,bloco], ...] (para destroços). */
  explode(x, y, z, r, { record = true, keepGround = 0 } = {}) {
    if (record) this.ops.push(['e', +x.toFixed(2), +y.toFixed(2), +z.toFixed(2), +r.toFixed(2), keepGround]);
    const out = []; const r2 = r * r;
    const ci = x + this.W / 2, ck = z + this.D / 2;
    const i0 = Math.floor(ci - r), i1 = Math.floor(ci + r), j0 = Math.max(keepGround, Math.floor(y - r)), j1 = Math.floor(y + r), k0 = Math.floor(ck - r), k1 = Math.floor(ck + r);
    for (let j = j0; j <= j1; j++) for (let k = k0; k <= k1; k++) for (let i = i0; i <= i1; i++) {
      if (!this.inside(i, j, k)) continue;
      const dx = i + 0.5 - ci, dy = j + 0.5 - y, dz = k + 0.5 - ck;
      if (dx * dx + dy * dy + dz * dz > r2) continue;
      const id = this.idx(i, j, k), b = this.v[id];
      if (b === B.AIR || b === B.BEDROCK) continue;
      this.v[id] = B.AIR; out.push([i - this.W / 2 + 0.5, j + 0.5, k - this.D / 2 + 0.5, b]);
    }
    if (out.length) { this.recalcTop(i0, k0, i1, k1); this.notify(i0, j0, k0, i1, j1, k1); this.dropFloating(i0 - 2, k0 - 2, i1 + 2, k1 + 2, j1 + 4, out); }
    return out;
  }
  /** remove voxels dentro de uma caixa (corpo de um chefão atravessando construções), acima de `floorY` */
  carveBox(x0, y0, z0, x1, y1, z1, { record = true } = {}) {
    const i0 = this.toI(x0), i1 = this.toI(x1), k0 = this.toK(z0), k1 = this.toK(z1), j0 = Math.max(1, Math.floor(y0)), j1 = Math.min(this.H - 1, Math.floor(y1));
    // verifica antes se há algo para remover (evita registrar operações vazias a cada passo)
    let any = false;
    for (let j = j0; j <= j1 && !any; j++) for (let k = k0; k <= k1 && !any; k++) for (let i = i0; i <= i1; i++) { const b = this.get(i, j, k); if (b !== B.AIR && b !== B.BEDROCK) { any = true; break; } }
    if (!any) return [];
    if (record) this.ops.push(['b', +x0.toFixed(2), +y0.toFixed(2), +z0.toFixed(2), +x1.toFixed(2), +y1.toFixed(2), +z1.toFixed(2)]);
    const out = [];
    for (let j = j0; j <= j1; j++) for (let k = k0; k <= k1; k++) for (let i = i0; i <= i1; i++) {
      if (!this.inside(i, j, k)) continue;
      const id = this.idx(i, j, k), b = this.v[id];
      if (b === B.AIR || b === B.BEDROCK) continue;
      this.v[id] = B.AIR; out.push([i - this.W / 2 + 0.5, j + 0.5, k - this.D / 2 + 0.5, b]);
    }
    if (out.length) { this.recalcTop(i0, k0, i1, k1); this.notify(i0, j0, k0, i1, j1, k1); this.dropFloating(i0 - 2, k0 - 2, i1 + 2, k1 + 2, j1 + 6, out); }
    return out;
  }
  /**
   * Física exagerada e simples: pedaços de construção que ficaram sem apoio na região mexida caem
   * (viram destroços). Busca por inundação limitada à região; o que não toca o chão some do grid.
   */
  dropFloating(i0, k0, i1, k1, jMax, out) {
    i0 = Math.max(0, i0); k0 = Math.max(0, k0); i1 = Math.min(this.W - 1, i1); k1 = Math.min(this.D - 1, k1); jMax = Math.min(this.H - 1, jMax);
    const W = this.W, D = this.D;
    const seen = new Set(); const fell = [];
    const key = (i, j, k) => (j * D + k) * W + i;
    for (let j = 2; j <= jMax; j++) for (let k = k0; k <= k1; k++) for (let i = i0; i <= i1; i++) {
      const id = key(i, j, k);
      if (seen.has(id) || this.v[id] === B.AIR || this.v[id] === B.BEDROCK) continue;
      // componente conectada (limite de tamanho: grande demais = ancorada)
      const comp = [id]; const stack = [[i, j, k]]; seen.add(id); let grounded = false;
      while (stack.length && comp.length < 900) {
        const [a, b, c] = stack.pop();
        if (b <= 1) { grounded = true; break; }
        for (const [da, db, dc] of NEI) {
          const x = a + da, y = b + db, z = c + dc;
          if (x < 0 || z < 0 || x >= W || z >= D || y < 0 || y >= this.H) continue;
          const nid = key(x, y, z);
          if (seen.has(nid)) continue;
          const nb = this.v[nid];
          if (nb === B.AIR) continue;
          if (nb === B.BEDROCK) { grounded = true; break; }
          // fora da região mexida: considera apoiado (não conhecemos o resto)
          if (x < i0 - 6 || x > i1 + 6 || z < k0 - 6 || z > k1 + 6) { grounded = true; break; }
          seen.add(nid); comp.push(nid); stack.push([x, y, z]);
        }
        if (grounded) break;
      }
      if (grounded || comp.length >= 900) continue;
      for (const cid of comp) {
        const ci = cid % W, cj = Math.floor(cid / (W * D)), ck = Math.floor(cid / W) % D;
        fell.push([ci - W / 2 + 0.5, cj + 0.5, ck - D / 2 + 0.5, this.v[cid]]);
        this.v[cid] = B.AIR;
      }
    }
    if (fell.length) { this.recalcTop(i0 - 6, k0 - 6, i1 + 6, k1 + 6); this.notify(i0 - 6, 0, k0 - 6, i1 + 6, jMax, k1 + 6); for (const f of fell) { f.push(1); out.push(f); } }
  }
  /** reaplica operações (cliente que entra no meio da partida) */
  replay(ops) {
    for (const op of ops) {
      if (op[0] === 'e') this.explode(op[1], op[2], op[3], op[4], { keepGround: op[5] || 0 });
      else if (op[0] === 'b') this.carveBox(op[1], op[2], op[3], op[4], op[5], op[6]);
    }
  }
  /** DDA: primeiro voxel sólido no raio. Retorna {t, x, y, z, nx, ny, nz, b} ou null */
  raycast(ox, oy, oz, dx, dy, dz, maxT) {
    const len = Math.hypot(dx, dy, dz) || 1; dx /= len; dy /= len; dz /= len;
    let i = Math.floor(ox + this.W / 2), j = Math.floor(oy), k = Math.floor(oz + this.D / 2);
    const si = dx > 0 ? 1 : -1, sj = dy > 0 ? 1 : -1, sk = dz > 0 ? 1 : -1;
    const tdi = dx ? Math.abs(1 / dx) : 1e9, tdj = dy ? Math.abs(1 / dy) : 1e9, tdk = dz ? Math.abs(1 / dz) : 1e9;
    const fx = ox + this.W / 2 - i, fy = oy - j, fz = oz + this.D / 2 - k;
    let ti = !dx ? Infinity : dx > 0 ? (1 - fx) * tdi : fx * tdi, tj = !dy ? Infinity : dy > 0 ? (1 - fy) * tdj : fy * tdj, tk = !dz ? Infinity : dz > 0 ? (1 - fz) * tdk : fz * tdk;
    let t = 0, nx = 0, ny = 0, nz = 0;
    for (let n = 0; n < 512 && t <= maxT; n++) {
      const b = this.get(i, j, k);
      if (b !== B.AIR) return { t, x: ox + dx * t, y: oy + dy * t, z: oz + dz * t, nx, ny, nz, b };
      if (ti < tj && ti < tk) { i += si; t = ti; ti += tdi; nx = -si; ny = 0; nz = 0; }
      else if (tj < tk) { j += sj; t = tj; tj += tdj; nx = 0; ny = -sj; nz = 0; }
      else { k += sk; t = tk; tk += tdk; nx = 0; ny = 0; nz = -sk; }
      if (j < -4 && dy < 0) return null;
    }
    return null;
  }
  /** caixa (AABB em metros) colide com algum voxel sólido? */
  boxHits(x0, y0, z0, x1, y1, z1) {
    const i0 = this.toI(x0), i1 = this.toI(x1 - 1e-6), j0 = Math.floor(y0), j1 = Math.floor(y1 - 1e-6), k0 = this.toK(z0), k1 = this.toK(z1 - 1e-6);
    for (let j = j0; j <= j1; j++) for (let k = k0; k <= k1; k++) for (let i = i0; i <= i1; i++) if (this.get(i, j, k) !== B.AIR) return true;
    return false;
  }
}
const NEI = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];

// ------------------------------------------------------------------ geração da ilha-arena
const GROUND = 6; // topo do piso da praça (y = 6)
export const ARENA = { GROUND, PLAZA_R: 25, EDGE_R: 56 };

function generate(w) {
  const r = rng(w.seed + ':mundo'); const n = noise2(w.seed + ':relevo'); const n2 = noise2(w.seed + ':borda');
  const { W, D } = w; const cx = W / 2, cz = D / 2;
  const put = (x, y, z, b) => { const i = Math.floor(x + cx), k = Math.floor(z + cz); if (w.inside(i, y, k)) w.v[w.idx(i, y, k)] = b; };
  const get = (x, y, z) => w.get(Math.floor(x + cx), y, Math.floor(z + cz));
  const colTop = new Int16Array(W * D).fill(-1);
  // relevo e silhueta da ilha
  for (let k = 0; k < D; k++) for (let i = 0; i < W; i++) {
    const x = i - cx + 0.5, z = k - cz + 0.5, d = Math.hypot(x, z), ang = Math.atan2(z, x);
    const edge = ARENA.EDGE_R + (n2(Math.cos(ang) * 3 + 10, Math.sin(ang) * 3 + 10) - 0.5) * 12;
    if (d > edge) continue;
    let top = GROUND;
    if (d > ARENA.PLAZA_R + 4) {
      const t = Math.min(1, (d - ARENA.PLAZA_R - 4) / 18);
      top = GROUND + Math.round(t * t * (n(x * 0.06, z * 0.06) * 7 + n(x * 0.15 + 9, z * 0.15) * 2.5));
    }
    if (d > edge - 2.5) top = Math.max(2, top - 2);
    colTop[k * W + i] = top;
    // corpo da ilha: afunila para baixo (rocha), terra perto da superfície
    for (let j = 0; j <= top; j++) {
      const depth = top - j;
      let b;
      if (j <= 1 && d < edge - 3) b = B.BEDROCK;
      else if (depth === 0) b = d < ARENA.PLAZA_R ? B.TILE : B.GRASS;
      else if (depth < 3) b = d < ARENA.PLAZA_R ? B.STONE : B.DIRT;
      else b = B.STONE;
      w.v[w.idx(i, j, k)] = b;
    }
  }
  // praça: piso com padrão e anéis dourados (como na referência)
  for (let k = 0; k < D; k++) for (let i = 0; i < W; i++) {
    const x = i - cx + 0.5, z = k - cz + 0.5, d = Math.hypot(x, z);
    if (d >= ARENA.PLAZA_R) continue;
    let b = ((i >> 1) + (k >> 1)) % 3 === 0 ? B.TILE2 : B.TILE;
    for (const R of [5.5, 11.5, 17.5]) if (Math.abs(d - R) < 0.62) b = B.GOLD;
    if (d < 2.2) b = B.GOLD;
    if (d > ARENA.PLAZA_R - 1.2) b = B.DARK;
    w.v[w.idx(i, GROUND, k)] = b;
  }
  const groundAt = (x, z) => { const i = Math.floor(x + cx), k = Math.floor(z + cz); return i >= 0 && k >= 0 && i < W && k < D ? colTop[k * W + i] : -1; };

  // colunatas em anel com arcos e estandartes
  const columns = [];
  const N = 14;
  for (let c = 0; c < N; c++) {
    const a = (c / N) * Math.PI * 2 + 0.11;
    const x = Math.cos(a) * 30, z = Math.sin(a) * 30;
    const g = groundAt(x, z); if (g < 0) continue;
    const broken = r() < 0.28;
    const h = broken ? r.int(3, 7) : r.int(10, 12);
    column(put, x, g + 1, z, h, r);
    columns.push({ x, z, g, h, broken, a });
  }
  // arcos entre colunas vizinhas inteiras
  for (let c = 0; c < columns.length; c++) {
    const A = columns[c], Bc = columns[(c + 1) % columns.length];
    if (A.broken || Bc.broken || r() < 0.35) continue;
    const y = Math.min(A.g + A.h, Bc.g + Bc.h);
    const steps = Math.ceil(Math.hypot(Bc.x - A.x, Bc.z - A.z));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps, x = A.x + (Bc.x - A.x) * t, z = A.z + (Bc.z - A.z) * t;
      const sag = Math.round(Math.sin(t * Math.PI) * 1.4);
      for (let dy = 0; dy < 2; dy++) put(x, y - 1 + dy + Math.min(0, -sag + 1), z, r() < 0.15 ? B.MOSS : B.BRICK);
      put(x, y + 1, z, B.BRICK);
    }
  }
  // estandartes laranja pendurados (como na referência)
  for (const C of columns) {
    if (C.broken || r() < 0.4) continue;
    const ox = Math.cos(C.a) * -1.6, oz = Math.sin(C.a) * -1.6; // voltado para a praça
    const px = C.x + ox, pz = C.z + oz, tx = -Math.sin(C.a), tz = Math.cos(C.a);
    const top = C.g + C.h - 1;
    for (let dy = 0; dy < 5; dy++) for (let s = -1; s <= 1; s++) {
      if (dy === 4 && s !== 0) continue;
      put(px + tx * s, top - dy, pz + tz * s, dy === 2 && s === 0 ? B.CLOTH2 : B.BANNER);
    }
    for (let s = -2; s <= 2; s++) put(px + tx * s, top + 1, pz + tz * s, B.WOOD);
  }
  // muros em ruína e duas torres
  for (let wI = 0; wI < 9; wI++) {
    const a = r() * Math.PI * 2, d = r.range(37, 47), len = r.int(5, 10), h = r.int(3, 7);
    const x0 = Math.cos(a) * d, z0 = Math.sin(a) * d, tx = -Math.sin(a), tz = Math.cos(a);
    for (let s = 0; s < len; s++) {
      const x = x0 + tx * s, z = z0 + tz * s, g = groundAt(x, z); if (g < 0) continue;
      const hh = Math.max(1, h - (r() < 0.3 ? r.int(1, 3) : 0));
      for (let dy = 1; dy <= hh; dy++) put(x, g + dy, z, r() < 0.2 ? B.MOSS : B.BRICK);
    }
  }
  for (const a of [0.8, 3.9]) {
    const x0 = Math.cos(a) * 43, z0 = Math.sin(a) * 43, g = groundAt(x0, z0); if (g < 0) continue;
    tower(put, x0, g + 1, z0, 15, r);
  }
  // árvores e cristais
  for (let t = 0; t < 46; t++) {
    const a = r() * Math.PI * 2, d = r.range(33, 52);
    const x = Math.cos(a) * d, z = Math.sin(a) * d, g = groundAt(x, z);
    if (g < GROUND || get(x, g + 1, z) !== B.AIR) continue;
    tree(put, get, x, g + 1, z, r);
  }
  for (let c = 0; c < 7; c++) {
    const a = r() * Math.PI * 2, d = r.range(34, 50), x = Math.cos(a) * d, z = Math.sin(a) * d, g = groundAt(x, z);
    if (g < GROUND) continue;
    for (let s = 0; s < 5; s++) { const hx = x + r.int(-1, 1), hz = z + r.int(-1, 1), hh = r.int(1, 4); for (let dy = 1; dy <= hh; dy++) put(hx, g + dy, hz, B.CRYSTAL); }
  }
}
function column(put, x, y, z, h, r) {
  for (let dy = 0; dy < h; dy++) {
    const base = dy === 0 || dy === h - 1;
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
      if (!base && Math.abs(a) + Math.abs(b) === 2) continue;
      put(x + a, y + dy, z + b, r() < 0.12 ? B.MOSS : B.BRICK);
    }
  }
}
function tower(put, x, y, z, h, r) {
  for (let dy = 0; dy < h; dy++) for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) {
    const ring = Math.max(Math.abs(a), Math.abs(b)) === 3;
    if (!ring) continue;
    if (dy > 1 && dy < 4 && a === 0 && b === -3) continue; // porta
    if ((dy === 7 || dy === 11) && (a === 0 || b === 0)) continue; // janelas
    put(x + a, y + dy, z + b, r() < 0.15 ? B.MOSS : B.BRICK);
  }
  for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) {
    const ring = Math.max(Math.abs(a), Math.abs(b)) === 4;
    put(x + a, y + h, z + b, B.BRICK);
    if (ring && (a + b) % 2 === 0) put(x + a, y + h + 1, z + b, B.BRICK);
  }
  for (let s = 0; s < 4; s++) put(x, y + h + 2 + s, z, s === 3 ? B.BANNER : B.WOOD);
  put(x + 1, y + h + 4, z, B.BANNER); put(x + 1, y + h + 5, z, B.BANNER);
}
function tree(put, get, x, y, z, r) {
  const h = r.int(4, 7);
  for (let dy = 0; dy < h; dy++) put(x, y + dy, z, B.WOOD);
  const R = r.range(2, 3.2), cy = y + h;
  const leaf = r() < 0.5 ? B.LEAVES : B.LEAVES2;
  for (let a = -3; a <= 3; a++) for (let b = -2; b <= 3; b++) for (let c = -3; c <= 3; c++) {
    if (a * a + (b * 1.3) ** 2 + c * c > R * R) continue;
    if (get(x + a, cy + b, z + c) === B.AIR) put(x + a, cy + b, z + c, leaf);
  }
}
