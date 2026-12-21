// Efeitos: destroços voxel com física, partículas (fogo, faíscas, poeira), projéteis, avisos no chão, zonas, raios.
import * as THREE from 'three';
import { blockColor } from './voxels.js';

const V = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), M = new THREE.Matrix4(), C = new THREE.Color(), UP = new THREE.Vector3(0, 1, 0);

// ---------------------------------------------------------------- partículas (Points com tamanho/cor/alpha por ponto)
class Particles {
  constructor(scene, max, additive) {
    this.max = max; this.n = 0;
    this.pos = new Float32Array(max * 3); this.vel = new Float32Array(max * 3); this.col = new Float32Array(max * 3); this.size = new Float32Array(max); this.alpha = new Float32Array(max);
    this.life = new Float32Array(max); this.age = new Float32Array(max); this.grav = new Float32Array(max); this.drag = new Float32Array(max); this.grow = new Float32Array(max); this.s0 = new Float32Array(max); this.a0 = new Float32Array(max);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('color', new THREE.BufferAttribute(this.col, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('size', new THREE.BufferAttribute(this.size, 1).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('alpha', new THREE.BufferAttribute(this.alpha, 1).setUsage(THREE.DynamicDrawUsage));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
    this.mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { scale: { value: 600 } },
      vertexShader: `attribute float size; attribute float alpha; attribute vec3 color; varying vec3 vC; varying float vA; uniform float scale;
        void main(){ vC = color; vA = alpha; vec4 mv = modelViewMatrix * vec4(position,1.); gl_PointSize = size * scale / max(.1, -mv.z); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `varying vec3 vC; varying float vA; void main(){ vec2 d = gl_PointCoord - .5; float r = dot(d,d); if (r > .25) discard; float f = 1. - r * 4.; gl_FragColor = vec4(vC, vA * f * f); }`,
    });
    this.points = new THREE.Points(g, this.mat); this.points.frustumCulled = false; this.points.renderOrder = additive ? 8 : 7; scene.add(this.points);
  }
  emit(x, y, z, vx, vy, vz, col, size, life, { grav = 0, drag = 0.5, grow = 0, alpha = 1 } = {}) {
    let i = this.n < this.max ? this.n++ : Math.floor(Math.random() * this.max);
    this.pos.set([x, y, z], i * 3); this.vel.set([vx, vy, vz], i * 3); C.set(col); this.col.set([C.r, C.g, C.b], i * 3);
    this.size[i] = size; this.s0[i] = size; this.life[i] = life; this.age[i] = 0; this.grav[i] = grav; this.drag[i] = drag; this.grow[i] = grow; this.alpha[i] = alpha; this.a0[i] = alpha;
  }
  update(dt) {
    for (let i = 0; i < this.n; i++) {
      this.age[i] += dt;
      if (this.age[i] >= this.life[i]) { // remove trocando com o último
        const j = --this.n;
        if (i !== j) { for (const a of [this.pos, this.vel, this.col]) { a[i * 3] = a[j * 3]; a[i * 3 + 1] = a[j * 3 + 1]; a[i * 3 + 2] = a[j * 3 + 2]; } for (const a of [this.size, this.alpha, this.life, this.age, this.grav, this.drag, this.grow, this.s0, this.a0]) a[i] = a[j]; i--; }
        continue;
      }
      const k = Math.exp(-this.drag[i] * dt);
      this.vel[i * 3] *= k; this.vel[i * 3 + 1] = this.vel[i * 3 + 1] * k - this.grav[i] * dt; this.vel[i * 3 + 2] *= k;
      this.pos[i * 3] += this.vel[i * 3] * dt; this.pos[i * 3 + 1] += this.vel[i * 3 + 1] * dt; this.pos[i * 3 + 2] += this.vel[i * 3 + 2] * dt;
      const t = this.age[i] / this.life[i];
      this.size[i] = this.s0[i] * (1 + this.grow[i] * t);
      this.alpha[i] = this.a0[i] * Math.min(1, (1 - t) * 1.6);
    }
    const g = this.points.geometry; g.setDrawRange(0, this.n);
    for (const k of ['position', 'color', 'size', 'alpha']) g.attributes[k].needsUpdate = true;
  }
}

// ---------------------------------------------------------------- destroços (cubos com física)
class Debris {
  constructor(scene, world, max = 900, shadows = true) {
    this.world = world; this.max = max; this.n = 0;
    this.mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial(), max);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.mesh.castShadow = shadows; this.mesh.frustumCulled = false; this.mesh.count = 0;
    this.mesh.setColorAt(0, C.set(0xffffff)); scene.add(this.mesh);
    this.d = [];
  }
  add(x, y, z, b, vx, vy, vz, size = 0.55, hot = false) {
    const p = { x, y, z, vx, vy, vz, rx: Math.random() * 6, ry: Math.random() * 6, wx: (Math.random() - 0.5) * 10, wz: (Math.random() - 0.5) * 10, s: size * (0.7 + Math.random() * 0.5), life: 3 + Math.random() * 2.5, age: 0, rest: false };
    if (this.d.length >= this.max) this.d.shift();
    this.d.push(p);
    C.set(hot ? 0xff7a2a : blockColor(b)).multiplyScalar(0.85 + Math.random() * 0.25); p.col = [C.r, C.g, C.b];
  }
  update(dt, grav = 1, suck = null) {
    const W = this.world; let n = 0;
    for (const p of this.d) {
      p.age += dt; if (p.age > p.life) { p.dead = true; continue; }
      if (!p.rest) {
        p.vy -= 24 * grav * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.rx += p.wx * dt; p.rz = (p.rz || 0) + p.wz * dt;
        if (W.solidAt(p.x, p.y - p.s / 2, p.z)) {
          p.y = Math.floor(p.y - p.s / 2) + 1 + p.s / 2; p.vy *= -0.35; p.vx *= 0.6; p.vz *= 0.6; p.wx *= 0.5; p.wz *= 0.5;
          if (Math.abs(p.vy) < 1.5 && Math.hypot(p.vx, p.vz) < 1) p.rest = true;
        }
        if (p.y < -40) p.dead = true;
      }
      if (p.suck) { const dx = p.suck[0] - p.x, dy = p.suck[1] - p.y, dz = p.suck[2] - p.z, l = Math.hypot(dx, dy, dz) || 1; p.vx = dx / l * 14; p.vy = dy / l * 14; p.vz = dz / l * 14; p.rest = false; if (l < 1) p.dead = true; }
    }
    this.d = this.d.filter((p) => !p.dead);
    for (const p of this.d) {
      const fade = Math.min(1, (p.life - p.age) / 0.6);
      Q.setFromEuler(new THREE.Euler(p.rx, 0, p.rz || 0)); S.setScalar(p.s * fade);
      M.compose(V.set(p.x, p.y, p.z), Q, S); this.mesh.setMatrixAt(n, M);
      this.mesh.instanceColor.setXYZ(n, p.col[0], p.col[1], p.col[2]);
      n++;
    }
    this.mesh.count = n; this.mesh.instanceMatrix.needsUpdate = true; if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
  }
}

// ---------------------------------------------------------------- projéteis
const PROJ_LOOK = {
  pistola: { col: '#ffd35a', r: 0.16, len: 1.2, glow: 1, trail: '#ffb43a' }, rifle: { col: '#ff9a3a', r: 0.12, len: 1.4, glow: 1, trail: '#ff7a1a' },
  besta: { col: '#a8ff6a', r: 0.1, len: 1.8, glow: 1, trail: '#7aff3a' }, plasma: { col: '#d080ff', r: 0.45, len: 0, glow: 1, trail: '#b050ff' },
  rocha: { col: '#8d8f99', r: 1.2, rock: 1, trail: '#a89e90' }, predio: { col: '#b8ad9a', r: 1.8, rock: 1, trail: '#c8b8a0' },
  lava: { col: '#ff7a1a', r: 0.6, glow: 1, trail: '#ff4a0a', smoke: 1 }, sombra: { col: '#5a3aaa', r: 1.1, glow: 1, trail: '#3a2080' },
  veneno: { col: '#7aff3a', r: 0.5, glow: 1, trail: '#4ad81a' }, cristal: { col: '#7af0ff', r: 0.2, glow: 1, trail: '#4ad8f0' },
  meteoro: { col: '#ff6a1a', r: 1.6, rock: 1, glow: 1, trail: '#ff8a2a', smoke: 1 },
};
function rockGeo(r) {
  const g = new THREE.BoxGeometry(r * 1.4, r * 1.2, r * 1.3); const b2 = new THREE.BoxGeometry(r, r * 1.5, r * 0.9); b2.translate(r * 0.4, r * 0.2, -r * 0.2); const b3 = new THREE.BoxGeometry(r * 0.9, r * 0.8, r * 1.5); b3.translate(-r * 0.3, -r * 0.3, r * 0.3);
  const out = new THREE.Group(); for (const x of [g, b2, b3]) out.add(new THREE.Mesh(x)); return out;
}

export class FX {
  constructor(scene, world, { shadows = true, quality = 'alto' } = {}) {
    this.scene = scene; this.world = world; this.quality = quality;
    this.add = new Particles(scene, quality === 'baixo' ? 1200 : 3000, true);
    this.norm = new Particles(scene, quality === 'baixo' ? 800 : 2000, false);
    this.debris = new Debris(scene, world, quality === 'baixo' ? 350 : 900, shadows);
    this.projs = new Map(); this.decals = []; this.rings = []; this.bolts = []; this.zones = new Map(); this.beams = new Map(); this.lights = [];
    this.rockMat = new THREE.MeshLambertMaterial({ color: 0x8d8f99 });
    // luzes pontuais reaproveitadas para clarões
    for (let i = 0; i < 4; i++) { const l = new THREE.PointLight(0xffaa44, 0, 18, 2); scene.add(l); this.lights.push({ l, t: 0, max: 0 }); }
  }
  flashLight(x, y, z, col, intensity = 30, dur = 0.25) {
    const L = this.lights.reduce((a, b) => (a.t < b.t ? a : b)); L.l.position.set(x, y, z); L.l.color.set(col); L.max = intensity; L.t = dur; L.dur = dur;
  }
  // -------- partículas prontas
  burst(x, y, z, col, n = 12, speed = 6, size = 0.4, life = 0.5, opt = {}) {
    for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, u = Math.random() * 2 - 1, s = speed * (0.4 + Math.random() * 0.8), q = Math.sqrt(1 - u * u); (opt.normal ? this.norm : this.add).emit(x, y, z, Math.cos(a) * q * s, u * s + (opt.up || 0), Math.sin(a) * q * s, col, size * (0.6 + Math.random() * 0.8), life * (0.6 + Math.random() * 0.8), opt); }
  }
  dust(x, y, z, n = 10, r = 1, col = '#d8c8a8') { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, d = Math.random() * r; this.norm.emit(x + Math.cos(a) * d, y + 0.3, z + Math.sin(a) * d, Math.cos(a) * 3, 1 + Math.random() * 2, Math.sin(a) * 3, col, 1.2 + Math.random() * 1.5, 0.9 + Math.random() * 0.8, { drag: 2, grow: 1.5, alpha: 0.6 }); } }
  smoke(x, y, z, col = '#555', size = 1.5) { this.norm.emit(x, y, z, (Math.random() - 0.5), 1.5 + Math.random(), (Math.random() - 0.5), col, size, 1.4, { drag: 1, grow: 2, alpha: 0.5 }); }
  fire(x, y, z, vx, vy, vz, size = 1) { this.add.emit(x, y, z, vx, vy, vz, Math.random() < 0.5 ? '#ff8a1a' : '#ffd34a', size, 0.5 + Math.random() * 0.3, { drag: 1.5, grow: 1.2 }); }
  explosion(x, y, z, r, col = '#ffb44a', hot = true) {
    this.burst(x, y, z, col, Math.min(60, 14 + r * 8), r * 4, 0.6 + r * 0.15, 0.6);
    if (hot) this.burst(x, y, z, '#fff3c0', 10, r * 2, 0.9, 0.3);
    for (let i = 0; i < 6 + r * 2; i++) this.smoke(x + (Math.random() - 0.5) * r, y + Math.random() * r * 0.5, z + (Math.random() - 0.5) * r, '#6a625a', 1 + r * 0.5);
    this.ring(x, y + 0.2, z, r * 1.4, col, 0.45);
    this.flashLight(x, y + 1, z, col, 20 + r * 8, 0.3);
  }
  ring(x, y, z, r, col, dur = 0.5, flat = true) {
    const m = new THREE.Mesh(RING_GEO, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    m.position.set(x, y, z); if (flat) m.rotation.x = -Math.PI / 2; m.scale.setScalar(0.3); this.scene.add(m);
    this.rings.push({ m, t: 0, dur, r });
  }
  debrisFrom(list, { hot = false, suckTo = null, from = null } = {}) {
    if (!list) return;
    const max = this.quality === 'baixo' ? 14 : 40;
    const step = Math.max(1, Math.ceil(list.length / max));
    for (let i = 0; i < list.length; i += step) {
      const [x, y, z, b] = list[i];
      let vx = (Math.random() - 0.5) * 8, vy = 4 + Math.random() * 7, vz = (Math.random() - 0.5) * 8;
      if (from) { const dx = x - from[0], dz = z - from[2], l = Math.hypot(dx, dz) || 1; vx += dx / l * 6; vz += dz / l * 6; }
      this.debris.add(x, y, z, b, vx, vy, vz, 0.45 + Math.min(0.5, step * 0.08), hot);
      if (suckTo) this.debris.d[this.debris.d.length - 1].suck = suckTo;
    }
    if (list.length) { const [x, y, z] = list[0]; this.dust(x, y, z, Math.min(10, 2 + list.length / 6), 1.5); }
  }
  // -------- avisos no chão (círculo, cone, linha) que enchem até o golpe
  warn({ x, z, tx, tz, k, r = 6, yaw = 0, len, arc, back, dur = 0.6, basic }, world) {
    let shape = 'circle', cx = x, cz = z, rr = r, ang = yaw + (back ? Math.PI : 0), a = Math.PI * 2;
    if (['storm', 'blackhole', 'leap', 'throw', 'spray', 'meteoro'].includes(k)) { cx = tx; cz = tz; rr = k === 'throw' ? 4.2 : k === 'spray' ? 6 : k === 'leap' ? 6.5 : r; }
    else if (k === 'swipe' || k === 'roar' || k === 'breath') { shape = 'sector'; a = (arc || 1.2) * 2; rr = len || r; }
    else if (k === 'beam' || k === 'charge' || k === 'lunge' || k === 'wave') { shape = 'line'; rr = len || r || 20; }
    else if (k === 'shake' || k === 'fly' || k === 'burrow' || k === 'summon' || k === 'howl' || k === 'grab') return;
    const h = world.heightAt(cx, cz); const y = (h > -50 ? h : 7) + 0.08;
    let geo;
    if (shape === 'line') { geo = new THREE.PlaneGeometry(3, rr); geo.translate(0, rr / 2, 0); }
    else geo = new THREE.CircleGeometry(rr, 40, shape === 'sector' ? Math.PI / 2 - a / 2 : 0, a);
    const mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { p: { value: 0 }, col: { value: new THREE.Color(basic ? '#ffaa3a' : k === 'meteoro' ? '#ff6a1a' : '#ff2a2a') }, R: { value: rr }, line: { value: shape === 'line' ? 1 : 0 } },
      vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: `uniform float p; uniform vec3 col; uniform float R; uniform float line; varying vec2 vP;
        void main(){ float d = line > .5 ? vP.y / R : length(vP) / R; float edge = line > .5 ? smoothstep(1.3, 1.5, abs(vP.x)) + smoothstep(.97, 1., d) : smoothstep(.92, 1., d);
          float fill = step(d, p) * .38; float a = max(edge * .9, fill) + .12; gl_FragColor = vec4(col, a * .85); }`,
    });
    const m = new THREE.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; m.position.set(cx, y, cz); m.renderOrder = 3;
    if (shape !== 'circle') m.rotation.z = shape === 'line' ? -ang + Math.PI : -ang + Math.PI / 2 - Math.PI / 2;
    if (shape === 'line') { m.rotation.z = Math.PI - ang; }
    if (shape === 'sector') { m.rotation.z = -ang; }
    this.scene.add(m); this.decals.push({ m, t: 0, dur: Math.max(0.2, dur) });
  }
  lightning(x, y, z, delay = 0.35) {
    this.decals.push({ m: this.mkTarget(x, y, z), t: 0, dur: delay });
    setTimeout(() => {
      const pts = []; let cx = x + (Math.random() - 0.5) * 4, cy = y + 40, cz = z + (Math.random() - 0.5) * 4;
      for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push(new THREE.Vector3(cx + (x - cx) * t + (Math.random() - 0.5) * 2.5 * (1 - t), cy + (y - cy) * t, cz + (z - cz) * t + (Math.random() - 0.5) * 2.5 * (1 - t))); }
      const grp = new THREE.Group();
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], len = a.distanceTo(b);
        const seg = new THREE.Mesh(BOLT_GEO, BOLT_MAT); seg.position.copy(a).add(b).multiplyScalar(0.5); seg.scale.set(1, len, 1); seg.quaternion.setFromUnitVectors(UP, V.copy(b).sub(a).normalize()); grp.add(seg);
      }
      this.scene.add(grp); this.bolts.push({ m: grp, t: 0, dur: 0.22 });
      this.burst(x, y + 0.3, z, '#c8f0ff', 18, 9, 0.5, 0.4); this.flashLight(x, y + 3, z, '#bfe8ff', 60, 0.25); this.ring(x, y + 0.2, z, 3, '#bfe8ff', 0.35);
    }, delay * 1000);
  }
  mkTarget(x, y, z) { const m = new THREE.Mesh(new THREE.RingGeometry(1.8, 2.6, 24), new THREE.MeshBasicMaterial({ color: 0xbfe8ff, transparent: true, opacity: 0.7, depthWrite: false, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; m.position.set(x, y + 0.1, z); this.scene.add(m); return m; }
  // -------- projéteis e zonas a partir do snapshot
  syncProjectiles(list, dt) {
    const seen = new Set();
    for (const p of list) {
      const [e, k, x, y, z, vx, vy, vz] = p; seen.add(e);
      let o = this.projs.get(e);
      if (!o) { o = this.mkProj(k); this.projs.set(e, o); }
      const L = PROJ_LOOK[k] || PROJ_LOOK.pistola;
      o.m.position.set(x, y, z);
      const sp = Math.hypot(vx, vy, vz);
      if (L.len && sp > 1) { o.m.quaternion.setFromUnitVectors(UP, V.set(vx, vy, vz).normalize()); }
      else if (L.rock) { o.m.rotation.x += dt * 4; o.m.rotation.z += dt * 3; }
      if (Math.random() < (L.rock || L.smoke ? 0.8 : 0.5)) {
        if (L.smoke || L.rock) this.smoke(x, y, z, k === 'meteoro' || k === 'lava' ? '#3a2a22' : '#9a9080', L.r * 1.2);
        if (L.glow) this.add.emit(x, y, z, -vx * 0.05, -vy * 0.05, -vz * 0.05, L.trail, L.r * (k === 'meteoro' ? 2.5 : 1.6), 0.25, { drag: 3 });
      }
    }
    for (const [e, o] of this.projs) if (!seen.has(e)) { this.scene.remove(o.m); this.projs.delete(e); }
  }
  mkProj(k) {
    const L = PROJ_LOOK[k] || PROJ_LOOK.pistola; let m;
    if (L.rock) { m = rockGeo(L.r); m.children.forEach((c) => { c.material = k === 'meteoro' ? new THREE.MeshBasicMaterial({ color: 0xff7a2a }) : this.rockMat; c.castShadow = true; }); }
    else if (L.len) { m = new THREE.Mesh(new THREE.CapsuleGeometry(L.r, L.len, 2, 6), new THREE.MeshBasicMaterial({ color: L.col, toneMapped: false })); }
    else { m = new THREE.Mesh(new THREE.IcosahedronGeometry(L.r, 1), new THREE.MeshBasicMaterial({ color: L.col, toneMapped: false })); }
    this.scene.add(m); return { m };
  }
  syncZones(list, now) {
    const seen = new Set();
    for (const z of list) {
      seen.add(z.e); let o = this.zones.get(z.e);
      if (!o) { o = this.mkZone(z); this.zones.set(z.e, o); }
      if (z.k === 'buraco') {
        o.m.position.set(z.x, z.y, z.z); o.disc.rotation.z = now * 3; const s = 1 + Math.min(1, z.t / 0.6) * 0.6; o.m.scale.setScalar(s);
        for (let i = 0; i < 3; i++) { const a = Math.random() * Math.PI * 2, d = z.r * 1.6; this.add.emit(z.x + Math.cos(a) * d, z.y + (Math.random() - 0.5) * 3, z.z + Math.sin(a) * d, -Math.cos(a) * d * 1.5, 0, -Math.sin(a) * d * 1.5, '#b070ff', 0.6, 0.6, { drag: 0 }); }
      } else if (z.k === 'storm') {
        o.m.position.set(z.x, z.y + 22, z.z); o.m.rotation.y = now * 0.4;
        for (let i = 0; i < 4; i++) { const a = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random()) * z.r; this.norm.emit(z.x + Math.cos(a) * d, z.y + 20, z.z + Math.sin(a) * d, 0, -40, 0, '#a8c8ff', 0.25, 0.5, { drag: 0, alpha: 0.6 }); }
      } else if (z.k === 'veneno') {
        o.m.position.set(z.x, z.y + 0.1, z.z);
        if (Math.random() < 0.4) { const a = Math.random() * Math.PI * 2, d = Math.random() * z.r; this.add.emit(z.x + Math.cos(a) * d, z.y + 0.3, z.z + Math.sin(a) * d, 0, 1.5, 0, '#7aff3a', 0.6, 0.8, { drag: 1, grow: 1 }); }
      }
      o.m.visible = true;
    }
    for (const [e, o] of this.zones) if (!seen.has(e)) { this.scene.remove(o.m); this.zones.delete(e); }
  }
  mkZone(z) {
    const g = new THREE.Group();
    if (z.k === 'buraco') {
      const core = new THREE.Mesh(new THREE.SphereGeometry(1.6, 20, 12), new THREE.MeshBasicMaterial({ color: 0x000000 }));
      const disc = new THREE.Mesh(new THREE.RingGeometry(1.9, 4.2, 32, 1), new THREE.MeshBasicMaterial({ color: 0xa050ff, transparent: true, opacity: 0.75, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
      disc.rotation.x = -Math.PI / 2 + 0.35; g.add(core); g.add(disc); g.disc = disc;
      const o = { m: g, disc }; this.scene.add(g); return o;
    }
    if (z.k === 'storm') {
      const mat = new THREE.MeshLambertMaterial({ color: 0x3a4258, transparent: true, opacity: 0.85 });
      for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(5 + Math.random() * 4, 2 + Math.random() * 2, 5 + Math.random() * 4), mat); const a = (i / 9) * Math.PI * 2, d = Math.random() * z.r * 0.8; b.position.set(Math.cos(a) * d, Math.random() * 2, Math.sin(a) * d); g.add(b); }
      const ring = new THREE.Mesh(new THREE.RingGeometry(z.r - 0.4, z.r, 40), new THREE.MeshBasicMaterial({ color: 0x9fd8ff, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.y = -21.8; g.add(ring);
      this.scene.add(g); return { m: g };
    }
    const disc = new THREE.Mesh(new THREE.CircleGeometry(z.r, 28), new THREE.MeshBasicMaterial({ color: 0x5aff2a, transparent: true, opacity: 0.35, depthWrite: false })); disc.rotation.x = -Math.PI / 2; g.add(disc);
    this.scene.add(g); return { m: g };
  }
  /** feixe do núcleo: [ox,oy,oz,ex,ey,ez,largura] */
  beam(id, b) {
    let o = this.beams.get(id);
    if (!b) { if (o) { this.scene.remove(o.m); this.beams.delete(id); } return; }
    if (!o) {
      const m = new THREE.Group();
      const outer = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0x4affe8, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false }));
      const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 1, 8, 1, true), new THREE.MeshBasicMaterial({ color: 0xe8fffc, toneMapped: false }));
      m.add(outer); m.add(inner); this.scene.add(m); o = { m, outer }; this.beams.set(id, o);
    }
    const [ox, oy, oz, ex, ey, ez, w] = b; const len = Math.hypot(ex - ox, ey - oy, ez - oz);
    o.m.position.set((ox + ex) / 2, (oy + ey) / 2, (oz + ez) / 2); o.m.quaternion.setFromUnitVectors(UP, V.set(ex - ox, ey - oy, ez - oz).normalize());
    o.m.scale.set(w * (0.9 + Math.random() * 0.2), len, w * (0.9 + Math.random() * 0.2));
    this.burst(ex, ey, ez, '#7affee', 3, 7, 0.6, 0.35); if (Math.random() < 0.3) this.smoke(ex, ey, ez, '#555', 1.5);
  }
  update(dt, grav = 1) {
    this.add.update(dt); this.norm.update(dt); this.debris.update(dt, grav);
    for (const d of this.decals) { d.t += dt; if (d.m.material.uniforms) d.m.material.uniforms.p.value = Math.min(1, d.t / d.dur); if (d.t > d.dur + 0.05) { this.scene.remove(d.m); d.m.geometry.dispose(); d.m.material.dispose(); d.dead = true; } }
    this.decals = this.decals.filter((d) => !d.dead);
    for (const r of this.rings) { r.t += dt; const k = r.t / r.dur; r.m.scale.setScalar(0.3 + k * r.r); r.m.material.opacity = 0.8 * (1 - k); if (k >= 1) { this.scene.remove(r.m); r.m.material.dispose(); r.dead = true; } }
    this.rings = this.rings.filter((r) => !r.dead);
    for (const b of this.bolts) { b.t += dt; if (b.t > b.dur) { this.scene.remove(b.m); b.dead = true; } }
    this.bolts = this.bolts.filter((b) => !b.dead);
    for (const L of this.lights) { L.t = Math.max(0, L.t - dt); L.l.intensity = L.dur ? L.max * (L.t / L.dur) : 0; }
  }
}
const RING_GEO = new THREE.RingGeometry(0.85, 1, 40);
const BOLT_GEO = new THREE.CylinderGeometry(0.12, 0.12, 1, 4, 1, true);
const BOLT_MAT = new THREE.MeshBasicMaterial({ color: 0xe8f8ff, toneMapped: false });
