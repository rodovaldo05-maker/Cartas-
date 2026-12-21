// Renderizador, céu, luzes, nuvens, ilhas distantes, rocha sob a arena e água da enchente.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../../shared/rng.js';
import { ARENA } from '../../shared/world.js';

const DAY = { top: new THREE.Color('#3f86e8'), hor: new THREE.Color('#bfe3ff'), sun: new THREE.Color(1.25, 1.1, 0.92), hemiSky: new THREE.Color('#bcd8ff'), hemiGround: new THREE.Color('#7a6a50'), fog: new THREE.Color('#b4d6f4') };
const NIGHT = { top: new THREE.Color('#0a0820'), hor: new THREE.Color('#3a2a5a'), sun: new THREE.Color(0.35, 0.3, 0.55), hemiSky: new THREE.Color('#4a4a8a'), hemiGround: new THREE.Color('#2a2030'), fog: new THREE.Color('#2a2448') };

export class Stage {
  constructor(canvas, quality = 'alto') {
    this.canvas = canvas; this.quality = quality;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: quality !== 'baixo', powerPreference: 'high-performance', stencil: false });
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping; this.renderer.toneMappingExposure = 1.05;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = quality === 'alto'; this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(62, 1, 0.1, 900);
    this.scene.fog = new THREE.Fog(DAY.fog.clone(), 70, 330);
    // luzes
    this.hemi = new THREE.HemisphereLight(DAY.hemiSky.clone(), DAY.hemiGround.clone(), 1.25); this.scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight(DAY.sun.clone(), 2.1);
    this.sunDir = new THREE.Vector3(-0.45, 0.78, 0.43).normalize();
    this.sun.position.copy(this.sunDir).multiplyScalar(80); this.scene.add(this.sun); this.scene.add(this.sun.target);
    const sz = quality === 'alto' ? 2048 : 1024;
    this.sun.castShadow = quality === 'alto'; this.sun.shadow.mapSize.set(sz, sz);
    Object.assign(this.sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 220 });
    this.sun.shadow.bias = -0.0006; this.sun.shadow.normalBias = 0.04;
    // uniforms compartilhados com o material do guerreiro
    this.shared = {
      sunDir: { value: this.sunDir.clone() }, sunCol: { value: DAY.sun.clone() }, skyCol: { value: DAY.hemiSky.clone() }, groundCol: { value: DAY.hemiGround.clone() },
      fogColor: { value: this.scene.fog.color }, fogNear: { value: 70 }, fogFar: { value: 330 },
    };
    this.buildSky(); this.buildClouds(); this.buildIslands(); this.buildWater();
    this.night = 0;
    this.resize();
  }
  setQuality(q) {
    this.quality = q;
    this.renderer.shadowMap.enabled = q === 'alto'; this.sun.castShadow = q === 'alto';
    this.resize();
  }
  resize() {
    const w = window.innerWidth, h = window.innerHeight;
    const pr = Math.min(window.devicePixelRatio || 1, this.quality === 'alto' ? 2 : this.quality === 'medio' ? 1.5 : 1);
    this.renderer.setPixelRatio(pr); this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
  }
  buildSky() {
    const g = new THREE.SphereGeometry(600, 32, 16);
    this.skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: DAY.top.clone() }, hor: { value: DAY.hor.clone() }, sunDir: { value: this.sunDir }, night: { value: 0 }, time: { value: 0 } },
      vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: `uniform vec3 top; uniform vec3 hor; uniform vec3 sunDir; uniform float night; uniform float time; varying vec3 vP;
        float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
        void main(){ float y = vP.y; vec3 c = mix(hor, top, pow(max(y, 0.), .55)); c = mix(c, hor * .82, smoothstep(0., -.35, y));
          float s = max(dot(vP, sunDir), 0.); c += vec3(1., .85, .55) * pow(s, 900.) * 4. * (1. - night) + vec3(1., .7, .4) * pow(s, 12.) * .25 * (1. - night);
          // eclipse: disco escuro com coroa
          float ring = smoothstep(.9992, .9996, s) - smoothstep(.9996, .99985, s); c += vec3(1., .9, .8) * ring * 3. * night + vec3(.6,.5,1.) * pow(s, 60.) * .5 * night;
          if (night > .01) { vec2 q = floor(vP.xz / (vP.y + 1.2) * 180.); float st = step(.997, h(q)) * smoothstep(0., .3, y); c += vec3(st) * night; }
          gl_FragColor = vec4(c, 1.); }`,
    });
    this.sky = new THREE.Mesh(g, this.skyMat); this.sky.renderOrder = -10; this.scene.add(this.sky);
  }
  buildClouds() {
    const r = rng('nuvens'); const box = new THREE.BoxGeometry(1, 1, 1);
    const mat = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x8899bb, emissiveIntensity: 0.35, transparent: true, opacity: 0.92 });
    const N = 420; const inst = new THREE.InstancedMesh(box, mat, N); const m = new THREE.Matrix4(); let n = 0;
    this.cloudInfo = [];
    const cluster = (cx, cy, cz, sz) => {
      const k = 4 + Math.floor(r() * 6);
      for (let i = 0; i < k && n < N; i++) {
        const sx = sz * (0.6 + r() * 0.8), sy = sz * (0.35 + r() * 0.35), szz = sz * (0.6 + r() * 0.8);
        m.compose(new THREE.Vector3(cx + (r() - 0.5) * sz * 2, cy + (r() - 0.3) * sz * 0.6, cz + (r() - 0.5) * sz * 2), new THREE.Quaternion(), new THREE.Vector3(sx, sy, szz));
        inst.setMatrixAt(n++, m);
      }
    };
    for (let i = 0; i < 26; i++) { const a = r() * Math.PI * 2, d = 70 + r() * 220; cluster(Math.cos(a) * d, -18 + r() * 26, Math.sin(a) * d, 6 + r() * 9); }
    for (let i = 0; i < 20; i++) { const a = r() * Math.PI * 2, d = 10 + r() * 90; cluster(Math.cos(a) * d, 34 + r() * 6, Math.sin(a) * d, 4 + r() * 5); } // camada que o dragão atravessa
    for (let i = 0; i < 12; i++) { const a = r() * Math.PI * 2, d = 30 + r() * 60; cluster(Math.cos(a) * d, -30 - r() * 20, Math.sin(a) * d, 8 + r() * 8); }
    inst.count = n; inst.instanceMatrix.needsUpdate = true;
    this.clouds = new THREE.Group(); this.clouds.add(inst); this.scene.add(this.clouds);
  }
  buildIslands() {
    const r = rng('ilhas'); const geos = []; const box = new THREE.BoxGeometry(1, 1, 1);
    const colOf = (h) => new THREE.Color(h);
    const add = (x, y, z, sx, sy, sz, col) => { const g = box.clone(); g.scale(sx, sy, sz); g.translate(x, y, z); const c = colOf(col); const n = g.attributes.position.count; const cols = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const k = 0.9 + r() * 0.15; cols[i * 3] = c.r * k; cols[i * 3 + 1] = c.g * k; cols[i * 3 + 2] = c.b * k; } g.setAttribute('color', new THREE.BufferAttribute(cols, 3)); geos.push(g); };
    // rocha sob a arena (a ilha flutua)
    for (let x = -ARENA.EDGE_R; x <= ARENA.EDGE_R; x += 3) for (let z = -ARENA.EDGE_R; z <= ARENA.EDGE_R; z += 3) {
      const d = Math.hypot(x, z); if (d > ARENA.EDGE_R - 4) continue;
      const depth = Math.pow(1 - d / ARENA.EDGE_R, 0.8) * 30 * (0.75 + r() * 0.5);
      add(x, -depth / 2 + 0.6, z, 3, depth, 3, d < 20 ? '#6f6a7a' : '#7d6a58');
      if (r() < 0.04) add(x, -depth - 1, z, 1.4, 3, 1.4, '#4affd8');
    }
    // ilhas distantes
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2 + r() * 0.3, d = 130 + r() * 130, cx = Math.cos(a) * d, cz = Math.sin(a) * d, cy = -10 + r() * 50, R = 6 + r() * 14;
      for (let x = -R; x <= R; x += 3) for (let z = -R; z <= R; z += 3) {
        const dd = Math.hypot(x, z); if (dd > R) continue;
        const depth = Math.pow(1 - dd / R, 0.7) * R * 1.2 + 2;
        add(cx + x, cy - depth / 2, cz + z, 3, depth, 3, '#7d6a58'); add(cx + x, cy + 0.5, cz + z, 3, 1, 3, '#6cc24a');
      }
      for (let t = 0; t < R / 3; t++) { const tx = cx + (r() - 0.5) * R, tz = cz + (r() - 0.5) * R; add(tx, cy + 2.5, tz, 0.8, 4, 0.8, '#8a5a32'); add(tx, cy + 5.5, tz, 3.5, 3, 3.5, r() < 0.5 ? '#4fae3c' : '#8fc84a'); }
      if (r() < 0.6) { add(cx, cy + 4, cz, 3, 7, 3, '#b8ad9a'); add(cx, cy + 8, cz, 4, 1, 4, '#dcab3e'); add(cx + 1, cy + 10, cz, 0.3, 3, 0.3, '#8a5a32'); add(cx + 1.8, cy + 10.5, cz, 1.4, 1.2, 0.2, '#ff8a1e'); }
    }
    const merged = mergeGeometries(geos.map((g) => g.toNonIndexed()));
    this.islands = new THREE.Mesh(merged, new THREE.MeshLambertMaterial({ vertexColors: true }));
    this.islands.receiveShadow = false; this.scene.add(this.islands);
    for (const g of geos) g.dispose();
  }
  buildWater() {
    const g = new THREE.PlaneGeometry(260, 260, 1, 1); g.rotateX(-Math.PI / 2);
    this.waterMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { time: { value: 0 }, col: { value: new THREE.Color('#2a8ad8') } },
      vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `uniform float time; uniform vec3 col; varying vec3 vW;
        void main(){ float a = sin(vW.x*.35 + time*1.7)*sin(vW.z*.31 - time*1.3); float b = sin((vW.x+vW.z)*.9 + time*3.)*.5;
          vec3 c = col + vec3(.25,.35,.4) * smoothstep(.55, 1., a + b*.3); float d = length(vW.xz); float al = .62 * (1. - smoothstep(55., 75., d));
          gl_FragColor = vec4(c, al); }`,
    });
    this.water = new THREE.Mesh(g, this.waterMat); this.water.visible = false; this.water.renderOrder = 5; this.scene.add(this.water);
  }
  /** atualiza céu/luz por quadro: noite do eclipse, água, nuvens, sombra seguindo o alvo da câmera */
  update(dt, now, { night = 0, water = -100, focus = null } = {}) {
    this.night += ((night ? 1 : 0) - this.night) * Math.min(1, dt * 1.5);
    const k = this.night;
    this.skyMat.uniforms.top.value.copy(DAY.top).lerp(NIGHT.top, k); this.skyMat.uniforms.hor.value.copy(DAY.hor).lerp(NIGHT.hor, k);
    this.skyMat.uniforms.night.value = k; this.skyMat.uniforms.time.value = now;
    this.scene.fog.color.copy(DAY.fog).lerp(NIGHT.fog, k);
    this.sun.color.copy(DAY.sun).lerp(NIGHT.sun, k); this.sun.intensity = 2.1 - k * 1.4;
    this.hemi.color.copy(DAY.hemiSky).lerp(NIGHT.hemiSky, k); this.hemi.groundColor.copy(DAY.hemiGround).lerp(NIGHT.hemiGround, k); this.hemi.intensity = 1.25 - k * 0.55;
    this.shared.sunCol.value.copy(this.sun.color).multiplyScalar(this.sun.intensity / 2.1);
    this.shared.skyCol.value.copy(this.hemi.color).multiplyScalar(this.hemi.intensity / 1.25);
    this.shared.groundCol.value.copy(this.hemi.groundColor).multiplyScalar(this.hemi.intensity / 1.25);
    this.clouds.rotation.y += dt * 0.004;
    this.water.visible = water > -50; if (this.water.visible) { this.water.position.y = water; this.waterMat.uniforms.time.value = now; }
    if (focus) {
      this.sky.position.copy(this.camera.position);
      this.sun.target.position.set(focus.x, focus.y, focus.z);
      this.sun.position.copy(focus).addScaledVector(this.sunDir, 90);
    }
  }
  render() { this.renderer.render(this.scene, this.camera); }
}
