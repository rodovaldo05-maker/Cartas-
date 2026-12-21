// O guerreiro do "Laboratório de movimento" (gerador e animações do autor, em src/vendor/guerreiro.js)
// desenhado no Three.js: a malha original de 20 bytes por vértice vai direto para a GPU e as matrizes de cada
// articulação viajam numa textura RGBA32F (uma linha por articulação), como no renderizador original.
import * as THREE from 'three';
import { criarGuerreiro, criarMovimento, clips } from '../../vendor/guerreiro.js';
import { LOOK_SLOTS, SCARF_SLOT, SYMBOLS, decodeLook } from '../../shared/look.js';

// adereços do laboratório que não pertencem ao guerreiro em jogo (placa de treino, parede, alvo, peças do gigante)
// (as juntas 127 em diante são o Gorila Vulcânico e seus efeitos, desenhados por render/gorila.js)
const DROP = new Set([39, 40, 41, 42, 69, 70, ...Array.from({ length: 14 }, (_, i) => 83 + i), ...Array.from({ length: 10 }, (_, i) => 98 + i)]);

let ASSETS = null;
/** geometria só com os triângulos das articulações aceitas por keep(j), no formato original de 20 bytes */
export function subsetGeometry(hero, keep) {
  const V = hero.vertices, I = hero.indices, nv = V.length / 20;
  const map = new Int32Array(nv).fill(-1); let count = 0;
  const tri = [];
  for (let t = 0; t < I.length; t += 3) {
    const j = V[I[t] * 20 + 18]; if (!keep(j)) continue;
    for (let k = 0; k < 3; k++) { const v = I[t + k]; if (map[v] < 0) map[v] = count++; tri.push(map[v]); }
  }
  const buf = new Uint8Array(count * 20);
  const src = new Int32Array(count);
  for (let v = 0; v < nv; v++) if (map[v] >= 0) { buf.set(V.subarray(v * 20, v * 20 + 20), map[v] * 20); src[map[v]] = v; }
  const g = new THREE.BufferGeometry();
  const i16 = new THREE.InterleavedBuffer(new Int16Array(buf.buffer), 10);
  const u8 = new THREE.InterleavedBuffer(buf, 20);
  g.setAttribute('position', new THREE.InterleavedBufferAttribute(i16, 3, 0, false));
  g.setAttribute('normal', new THREE.InterleavedBufferAttribute(i16, 3, 3, true));
  g.setAttribute('rcol', new THREE.InterleavedBufferAttribute(u8, 4, 12, true));
  g.setAttribute('rpa', new THREE.InterleavedBufferAttribute(u8, 2, 16, true));
  g.setAttribute('joint', new THREE.InterleavedBufferAttribute(u8, 1, 18, false));
  g.setIndex(new THREE.Uint32BufferAttribute(tri, 1));
  g.userData.vertices = count; g.userData.src = src;
  return g;
}
export function heroAssets() {
  if (ASSETS) return ASSETS;
  const hero = criarGuerreiro();
  const mv = criarMovimento(hero);
  const clip = Object.fromEntries(clips.map((c) => [c.id, c]));
  const g = subsetGeometry(hero, (j) => j < 127 && !DROP.has(j));
  g.setAttribute('cust', new THREE.BufferAttribute(lookTags(hero, g), 2, false));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.9, 0), 2.6);
  g.boundingBox = new THREE.Box3(new THREE.Vector3(-1.5, -0.2, -1.5), new THREE.Vector3(1.5, 2.4, 1.5));
  const count = g.userData.vertices, tri = { length: g.index.count };
  ASSETS = { hero, mv, clip, geometry: g, joints: hero.juntas.length, vertices: count, triangles: tri.length / 3, ind: (n) => mv.ind(n) };
  return ASSETS;
}

/** por vértice: [peça personalizável (0 nenhuma, 1..10 peça, 32+k símbolo k), contraste com a cor de referência ×64] */
function lookTags(hero, g) {
  const V = hero.vertices, src = g.userData.src, mats = hero.materiais, mv = hero.materialDoVertice;
  const lum = (r, gg, b) => 0.3 * r + 0.59 * gg + 0.11 * b;
  const slotOf = new Map(), baseLum = [];
  LOOK_SLOTS.forEach((sl, i) => {
    for (const name of sl.mats) slotOf.set(name, i);
    const ref = mats.find((m) => m.nome === sl.mats[0]);
    baseLum[i] = ref ? Math.max(1, lum(...ref.rgb)) : 1;
  });
  const out = new Uint8Array(src.length * 2);
  for (let v = 0; v < src.length; v++) {
    const o = src[v], name = mats[mv[o]].nome, i = slotOf.get(name);
    if (i === undefined) continue;
    const sym = name.startsWith('Insígnia • ') ? +name.slice(11) : -1;
    out[v * 2] = sym >= 0 ? 32 + sym : i + 1;
    out[v * 2 + 1] = Math.min(255, Math.round((lum(V[o * 20 + 12], V[o * 20 + 13], V[o * 20 + 14]) / baseLum[i]) * 64));
  }
  return out;
}

const VERT = /* glsl */`
in vec4 rcol; in vec2 rpa; in float joint; in vec2 cust;
uniform highp sampler2D palette; uniform float scale3d; uniform float flash;
uniform vec3 lookCol[${LOOK_SLOTS.length}]; uniform float lookOn[${LOOK_SLOTS.length}]; uniform float lookSym;
out vec3 vN; out vec4 vC; out vec2 vB; out vec3 vW; out float vFog;
void main(){
  int i = int(joint + .5);
  mat4 bone = mat4(texelFetch(palette, ivec2(0,i), 0), texelFetch(palette, ivec2(1,i), 0), texelFetch(palette, ivec2(2,i), 0), texelFetch(palette, ivec2(3,i), 0));
  vec3 p = (bone * vec4(position * scale3d / 16., 1.)).xyz;
  vec3 n = mat3(bone) * normal;
  vec4 wp = modelMatrix * vec4(p.x, p.z, -p.y, 1.);
  vN = normalize(mat3(modelMatrix) * vec3(n.x, n.z, -n.y));
  vec4 c = rcol;
  int sl = int(cust.x + .5);
  if (sl >= 32) { if (abs(float(sl - 32) - lookSym) > .5) { gl_Position = vec4(0., 0., -2., 1.); return; } sl = ${LOOK_SLOTS.length}; }
  if (sl > 0) c.rgb = mix(c.rgb, min(lookCol[sl - 1] * (cust.y / 64.), vec3(1.)), lookOn[sl - 1]);
  vC = c; vB = vec2(rpa.x * bone[3][3], rpa.y); vW = wp.xyz;
  vec4 mv = viewMatrix * wp; vFog = -mv.z;
  gl_Position = projectionMatrix * mv;
}`;
const FRAG = /* glsl */`
in vec3 vN; in vec4 vC; in vec2 vB; in vec3 vW; in float vFog;
uniform vec3 sunDir; uniform vec3 sunCol; uniform vec3 skyCol; uniform vec3 groundCol; uniform vec3 fogColor; uniform float fogNear; uniform float fogFar;
uniform float flash; uniform vec3 flashCol; uniform float opacity;
layout(location = 0) out highp vec4 heroOut;
#define gl_FragColor heroOut
void main(){
  vec3 n = normalize(vN);
  vec3 a = pow(vC.rgb, vec3(2.2));
  float d = max(0., dot(n, sunDir));
  vec3 hemi = mix(groundCol, skyCol, n.y * .5 + .5);
  vec3 V = normalize(cameraPosition - vW);
  float spec = pow(max(0., dot(n, normalize(sunDir + V))), 34.) * (.03 + vC.a * .6);
  float rim = pow(1. - max(0., dot(n, V)), 2.5);
  vec3 col = (a * (hemi * .75 + sunCol * d * 1.05) + spec * sunCol + rim * (skyCol * .25 + vec3(.9,.45,.12) * .12)) * vB.y + a * vB.x * 1.6;
  col = mix(col, flashCol, flash);
  float f = smoothstep(fogNear, fogFar, vFog);
  col = mix(col, fogColor, f);
  gl_FragColor = vec4(col, opacity);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function heroMaterial(shared) {
  return new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader: FRAG,
    uniforms: { palette: { value: null }, scale3d: { value: heroAssets().hero.escala }, flash: { value: 0 },
      lookCol: { value: LOOK_SLOTS.map(() => new THREE.Vector3(1, 1, 1)) }, lookOn: { value: LOOK_SLOTS.map(() => 0) }, lookSym: { value: 0 }, flashCol: { value: new THREE.Color(1, 1, 1) }, opacity: { value: 1 }, ...shared },
    side: THREE.FrontSide,
  });
}

// ações: quadro inicial (para o golpe sair na hora em que a simulação o aplica), velocidade, e se
// a pose deve ser recentrada (clipes do laboratório que se movem em relação à placa de treino)
const ACT = {
  jab: { s: 2, r: 1.45 }, metal: { s: 3, r: 1.45 }, upper: { s: 5, r: 1.35 },
  pistol: { s: 11, r: 1.35, gait: 1 }, burst: { s: 14, r: 1.2, gait: 1 }, bolt: { s: 24, r: 1.3, gait: 1 }, plasma: { s: 30, r: 1.25, gait: 1 },
  dF: { s: 2, r: 1.3 }, dB: { s: 2, r: 1.3 }, dL: { s: 2, r: 1.3 }, dR: { s: 2, r: 1.3 }, roll: { s: 6, r: 1.6 },
  jump: { s: 9, r: 1, air: 1, e: 30 }, doubleJump: { s: 33, r: 1.15, air: 1, e: 52 }, land: { s: 8, r: 1.3 },
  fire: { s: 4, r: 1.2 }, airhook: { s: 5, r: 1.3, rc: 1 }, pull: { s: 2, r: 1.1, rc: 1, hold: 1 }, lock: { s: 0, r: 1 },
  hurt: { s: 0, r: 1 }, hurtBig: { s: 0, r: 1.1 }, knockout: { s: 0, r: 1, hold: 1 }, stand: { s: 0, r: 1.4 },
  escape: { s: 10, r: 1.25, rc: 1 }, release: { s: 34, r: 1.25, rc: 1 }, eject: { s: 0, r: 1, rc: 1 },
  taunt: { s: 0, r: 1 }, win: { s: 0, r: 1, hold: 1 }, defeat: { s: 0, r: 1, hold: 1 },
  guardBlock: { s: 6, r: 1.3 }, guardParry: { s: 6, r: 1.3 },
  mounted: { s: 2, r: 1.25, rc: 1, mount: 1 }, mountCombo: { s: 46, r: 1.35, rc: 1, mount: 1 }, gripped: { s: 18, r: 1, rc: 1, hold: 1 },
};
const RECENTER_Z = 0.9;

export class HeroView {
  constructor(scene, shared, { color = '#ff7a1a', look = null } = {}) {
    const A = heroAssets();
    this.A = A;
    this.tex = new THREE.DataTexture(new Float32Array(4 * A.joints * 4), 4, A.joints, THREE.RGBAFormat, THREE.FloatType);
    this.tex.minFilter = this.tex.magFilter = THREE.NearestFilter; this.tex.needsUpdate = true;
    this.mat = heroMaterial(shared); this.mat.uniforms.palette.value = this.tex;
    this.mesh = new THREE.Mesh(A.geometry, this.mat); this.mesh.frustumCulled = true;
    this.group = new THREE.Group(); this.group.add(this.mesh); scene.add(this.group);
    // sombra simples (disco escuro)
    this.blob = new THREE.Mesh(BLOB_GEO, BLOB_MAT); this.blob.rotation.x = -Math.PI / 2; this.blob.renderOrder = 1; scene.add(this.blob);
    // cabo do gancho até o alvo real
    this.cable = new THREE.Mesh(CABLE_GEO, CABLE_MAT); this.cable.visible = false; scene.add(this.cable);
    // escudo de energia
    this.shield = new THREE.Mesh(SHIELD_GEO, SHIELD_MAT.clone()); this.shield.visible = false; this.group.add(this.shield);
    this.scene = scene; this.color = color;
    this.cur = null; this.prevPose = null; this.blendT = 0; this.blendFrom = null;
    this.locoT = 0; this.airT = 0; this.lastKey = ''; this.flash = 0; this.poseEvery = 1; this.frame = 0;
    this.lookKey = null; this.setLook(look, color);
  }
  /** aplica o visual (texto de shared/look.js). Sem cor própria, o cachecol usa a cor do jogador. */
  setLook(look, color = this.color) {
    const key = (look || '') + '|' + color; if (key === this.lookKey) return;
    this.lookKey = key; this.color = color;
    applyLook(this.mat, look, color);
  }
  setColor(c) { this.setLook(this.lookKey ? this.lookKey.split('|')[0] : null, c); }
  hit(col = 0xffffff) { this.flash = 1; this.mat.uniforms.flashCol.value.set(col); }
  /** escolhe clipe e quadro a partir do estado interpolado do jogador */
  choose(s, now, dt) {
    const sp = Math.hypot(s.vx, s.vz);
    const act = ACT[s.act]; const since = now - s.at;
    if (!s.a) { const c = this.A.clip.knockout; return { id: 'knockout', f: Math.min(c.n, since * 60), opt: {} }; }
    if (s.gb) return { id: 'gripped', f: Math.min(this.A.clip.gripped.n, 18 + since * 40), rc: 1 };
    if (s.mt) {
      if (act && act.mount) { const c = this.A.clip[s.act]; const f = act.s + since * 60 * act.r; if (f < c.n) return { id: s.act, f, rc: 1 }; }
      return { id: 'hang', f: (now * 60) % this.A.clip.hang.n, rc: 1 };
    }
    if (act && !act.mount) {
      const c = this.A.clip[s.act]; const f = act.s + since * 60 * act.r;
      const end = act.e || c.n;
      if (f < end || act.hold) {
        if (s.act === 'pull' && !s.hk) { /* gancho terminou */ }
        else if (!(act.air && s.og && since > 0.25)) {
          const gait = act.gait && s.og && sp > 1.5 ? (sp > 5 ? 'run' : 'walk') : null;
          return { id: s.act, f: Math.min(f, c.n), opt: gait ? { gait } : {}, rc: act.rc };
        }
      }
    }
    if (s.fl) return { id: 'fall', f: 10 + Math.sin(now * 3) * 6 };
    if (s.hk) return { id: 'pull', f: 18, rc: 1 };
    if (s.sh) return { id: 'guard', f: (now * 60) % this.A.clip.guard.n };
    if (!s.og) {
      this.airT += dt;
      if (s.vy > 1) return { id: 'rise', f: Math.min(25, 10 + this.airT * 50) };
      return { id: 'fall', f: Math.min(26, (this.fallT = (this.lastKey === 'fall' ? (this.fallT || 0) + dt : 0)) * 50) };
    }
    this.airT = 0;
    // agachado: pose baixa do pouso pesado; andando, a caminhada misturada com ela
    if (s.cr) {
      if (sp < 0.6) return { id: 'hard', f: 24, key: 'crouch' };
      this.locoT += dt * (sp / 1.25);
      return { id: 'walk', f: (this.locoT * 60) % this.A.clip.walk.n, mix: { id: 'hard', f: 24, w: 0.74 }, key: 'crouchWalk' };
    }
    if (sp < 0.6) return { id: 'idle', f: (now * 60) % this.A.clip.idle.n };
    const giant = s.gi > 1 ? 1 / 1.7 : 1;
    if (sp < 4.2) { this.locoT += dt * (sp / 1.9) * giant; return { id: 'walk', f: (this.locoT * 60) % this.A.clip.walk.n }; }
    this.locoT += dt * (sp / 7.8) * giant;
    return { id: 'run', f: (this.locoT * 60) % this.A.clip.run.n };
  }
  update(s, now, dt, world, cam) {
    const g = this.group;
    const vis = s.f === 'hero';
    g.visible = vis; this.blob.visible = vis && s.a; this.cable.visible = false;
    if (!vis) return;
    const sc = s.gi || 1;
    g.position.set(s.x, s.y, s.z); g.rotation.y = s.yw; g.scale.setScalar(sc);
    // pose (calculada a cada quadro para o jogador local e perto da câmera; a 30 Hz para os distantes)
    const far = cam ? cam.position.distanceTo(g.position) > 45 : false;
    this.frame++;
    if (!far || this.frame % 2 === 0 || !this.prevPose) {
      const ch = this.choose(s, now, far ? dt * 2 : dt);
      const key = ch.key || ch.id;
      let d = this.A.mv.calcular(this.A.clip[ch.id], ch.f, ch.opt || {});
      if (ch.mix) d = this.A.mv.mesclar(d, this.A.mv.calcular(this.A.clip[ch.mix.id], ch.mix.f, {}), ch.mix.w);
      if (ch.rc) recenter(d.m, this.A.joints, ch.id === 'gripped' ? 0.5 : RECENTER_Z);
      if (key !== this.lastKey) { this.blendFrom = this.prevPose; this.blendT = 0; this.lastKey = key; }
      if (this.blendFrom && this.blendT < 0.14) { this.blendT += far ? dt * 2 : dt; d = this.A.mv.mesclar(this.blendFrom, d, Math.min(1, this.blendT / 0.14)); }
      this.prevPose = d;
      this.tex.image.data.set(d.m); this.tex.needsUpdate = true;
    }
    // efeitos
    this.flash = Math.max(0, this.flash - dt * 5); this.mat.uniforms.flash.value = this.flash * 0.75;
    this.mat.uniforms.opacity.value = 1;
    if (s.inv && Math.floor(now * 12) % 2 === 0) this.mat.uniforms.flash.value = Math.max(this.mat.uniforms.flash.value, 0.35);
    this.shield.visible = !!s.sh; if (s.sh) { this.shield.material.opacity = 0.35 + Math.sin(now * 14) * 0.08; }
    // sombra no chão
    const fy = world.floorBelow(s.x, s.y + 0.5, s.z);
    if (fy > -50) { this.blob.position.set(s.x, fy + 0.03, s.z); const h = Math.max(0, s.y - fy); this.blob.scale.setScalar(sc * Math.max(0.35, 1 - h * 0.08)); this.blob.material.opacity = 0.45; }
    else this.blob.visible = false;
    // cabo
    if (s.hk) {
      const hx = s.x + Math.sin(s.yw) * 0.35 * sc, hy = s.y + 1.15 * sc, hz = s.z + Math.cos(s.yw) * 0.35 * sc;
      const tx = s.hk[0], ty = s.hk[1], tz = s.hk[2];
      const len = Math.hypot(tx - hx, ty - hy, tz - hz);
      this.cable.visible = len > 0.3;
      this.cable.position.set((hx + tx) / 2, (hy + ty) / 2, (hz + tz) / 2);
      this.cable.scale.set(1, len, 1);
      this.cable.quaternion.setFromUnitVectors(UP, TMP.set(tx - hx, ty - hy, tz - hz).normalize());
    }
  }
  dispose() { this.scene.remove(this.group); this.scene.remove(this.blob); this.scene.remove(this.cable); this.tex.dispose(); this.mat.dispose(); this.shield.material.dispose(); }
}
const UP = new THREE.Vector3(0, 1, 0), TMP = new THREE.Vector3();
const hexVec = (v, hex) => { const n = parseInt(hex.replace('#', ''), 16); v.set(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255); };
/** uniformes do visual: cada peça escolhida recolore; as outras mantêm as cores originais */
export function applyLook(mat, look, teamColor) {
  const L = decodeLook(look || ''), U = mat.uniforms;
  LOOK_SLOTS.forEach((sl, i) => {
    let c = L.colors[i];
    if (!c && i === SCARF_SLOT && teamColor) c = teamColor;
    U.lookOn.value[i] = c ? 1 : 0;
    if (c) hexVec(U.lookCol.value[i], c);
  });
  U.lookSym.value = L.symbol;
}
export { SYMBOLS };
function recenter(m, n, z) {
  const hx = m[28], hy = m[29], hz = m[30];
  const dx = -hx, dy = -hy, dz = z - hz;
  for (let j = 0; j < n; j++) { const o = j * 16; m[o + 12] += dx; m[o + 13] += dy; m[o + 14] += dz; }
}
const BLOB_GEO = new THREE.CircleGeometry(0.55, 20);
const BLOB_MAT = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.45, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
const CABLE_GEO = new THREE.CylinderGeometry(0.035, 0.035, 1, 5, 1, true);
const CABLE_MAT = new THREE.MeshBasicMaterial({ color: 0x2a2f3a });
const SHIELD_GEO = (() => { const g = new THREE.SphereGeometry(1.05, 20, 12, -0.9, 1.8, 0.25, 2.2); g.translate(0, 0.95, 0.15); return g; })();
const SHIELD_MAT = new THREE.MeshBasicMaterial({ color: 0x5ad8ff, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });

/** retrato (para o HUD): renderiza a cabeça do guerreiro numa tela pequena */
export function renderPortrait(canvas, color, look = null) {
  try {
    const off = document.createElement('canvas'); off.width = canvas.width; off.height = canvas.height;
    const r = new THREE.WebGLRenderer({ canvas: off, alpha: true, antialias: true, preserveDrawingBuffer: true });
    r.setSize(off.width, off.height, false);
    const sc = new THREE.Scene();
    const shared = { sunDir: { value: new THREE.Vector3(-0.4, 0.8, 0.6).normalize() }, sunCol: { value: new THREE.Color(1.1, 1, 0.9) }, skyCol: { value: new THREE.Color(0.6, 0.7, 0.9) }, groundCol: { value: new THREE.Color(0.4, 0.3, 0.25) }, fogColor: { value: new THREE.Color(0, 0, 0) }, fogNear: { value: 100 }, fogFar: { value: 200 } };
    const v = new HeroView(sc, shared, { color, look });
    const A = heroAssets(); const d = A.mv.calcular(A.clip.idle, 40, {}); v.tex.image.data.set(d.m); v.tex.needsUpdate = true;
    v.blob.visible = false;
    const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 20); cam.position.set(0.25, 1.6, 1.25); cam.lookAt(0, 1.45, 0);
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.render(sc, cam);
    const g2 = canvas.getContext('2d'); g2.clearRect(0, 0, canvas.width, canvas.height); g2.drawImage(off, 0, 0);
    v.dispose(); r.dispose();
    r.forceContextLoss?.();
  } catch (e) { /* sem WebGL extra: fica o fundo do retrato */ }
}
