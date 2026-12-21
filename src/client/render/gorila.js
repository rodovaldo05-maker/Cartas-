// Gorila Vulcânico do "Laboratório de movimento V10" (malha paramétrica e 118 animações do autor, em
// src/vendor/guerreiro.js), desenhado no jogo com o mesmo shader do guerreiro.
// O laboratório já sabe mostrar ferimentos (desgaste por região), braço inutilizado, mancar e a "posse"
// (olhos e núcleo azuis quando um jogador controla a criatura). Aqui só ligamos isso ao estado da simulação.
import * as THREE from 'three';
import { heroAssets, heroMaterial, subsetGeometry } from './hero.js';
import { golpesGorila } from '../../vendor/guerreiro.js';
import { BOSSES } from '../../shared/bosses.js';

const FIRST = 127, LAST = 240; // juntas "G • …" (corpo, coroa e efeitos dos golpes)
const MODEL_H = 4.11; // altura do gorila do laboratório parado, em metros
// parte da simulação → região do laboratório (o lado -1 do modelo é o direito da criatura)
const REGION = { cabeca: 'head', nucleo: 'chest', bracoD: 'armL', bracoE: 'armR', pernaD: 'legL', pernaE: 'legR', dorso: 'back' };
const PART_JOINTS = { head: [129, 130], chest: [128], armL: [132, 133, 134, 137], armR: [139, 140, 141, 144], legL: [135, 136, 138], legR: [142, 143, 145], back: [127] };
// ação da simulação → clipe do laboratório; o quadro de impacto (golpesGorila) cai no fim da preparação
const ACTS = {
  punchR: { id: 'gCombo', end: 46 },
  punchL: { id: 'gSweep', end: 62 },
  throw: { id: 'gRock' },
  pound: { id: 'gErupt' },
  leap: { id: 'gLeap', air: 0.85 },
  roar: { id: 'gRoar' },
  shake: { id: 'gShakeOff', from: 0 },
};
const NAMED = { head: 129, jaw: 130, core: 128, armL: 137, armR: 144, chest: 128, root: 127 };

let LIB = null;
function lib() {
  if (LIB) return LIB;
  const A = heroAssets();
  const geometry = subsetGeometry(A.hero, (j) => j >= FIRST && j <= LAST);
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 2, 0), 9);
  return (LIB = { A, geometry });
}
export function preloadGorila() { lib(); }

export class GorilaView {
  constructor(scene, type = 'gorila', { shared = {} } = {}) {
    const { A, geometry } = lib();
    this.A = A; this.type = type; this.B = BOSSES[type]; this.scene = scene;
    this.tex = new THREE.DataTexture(new Float32Array(4 * A.joints * 4), 4, A.joints, THREE.RGBAFormat, THREE.FloatType);
    this.tex.minFilter = this.tex.magFilter = THREE.NearestFilter; this.tex.needsUpdate = true;
    this.mat = heroMaterial(shared); this.mat.uniforms.palette.value = this.tex;
    this.mesh = new THREE.Mesh(geometry, this.mat);
    this.root = new THREE.Group(); this.inner = new THREE.Group(); this.root.add(this.inner); this.inner.add(this.mesh); scene.add(this.root);
    // sombra simples sob a criatura (o shader do laboratório não projeta sombra)
    this.blob = new THREE.Mesh(BLOB_GEO, BLOB_MAT); this.blob.rotation.x = -Math.PI / 2; this.blob.renderOrder = 1; scene.add(this.blob);
    this.aura = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), new THREE.MeshBasicMaterial({ color: 0xffd34a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.BackSide }));
    this.aura.scale.set(this.B.radius * 1.6, this.B.height * 0.7, this.B.radius * 1.9); this.aura.position.y = this.B.height * 0.5; this.root.add(this.aura);
    this.loco = 0; this.key = ''; this.prev = null; this.from = null; this.blendT = 1; this.flash = 0; this.lastHp = null; this.downT = 0; this.m = null;
  }
  /** escolhe clipe e quadro a partir do estado interpolado da criatura */
  choose(s, now, dt) {
    const C = this.A.clip, t = now - s.at;
    if (s.dn) { this.downT += dt; return { id: 'gDown', f: Math.min(C.gDown.n - 1, this.downT * 60) }; }
    this.downT = 0;
    const a = ACTS[s.act];
    if (a) {
      const c = C[a.id], hits = golpesGorila[a.id] || [], hit = a.from === 0 ? 0 : hits.length ? hits[0][0] : 0;
      // a preparação é guardada no início do golpe (o snapshot perde 'ca' quando o golpe sai)
      if (s.at !== this.castAt || (s.ca && !this.castHad)) { this.castAt = s.at; this.castHad = !!s.ca; this.castW = s.ca ? s.ca[3] : (s.act === 'roar' ? 0.45 : 0.32); }
      const windup = this.castW;
      const lead = windup + (a.air || 0); // o salto aterrissa depois do voo
      let rate = 1, start = a.from === 0 ? 0 : hit - lead * 60;
      if (start < 0) { rate = hit / (lead * 60); start = 0; }
      const f = start + t * 60 * rate, end = a.end || c.n;
      if (f < end) return { id: a.id, f };
    }
    if (s.st) return { id: 'gStun', f: (now * 60) % C.gStun.n };
    const sp = Math.hypot(s.vx || 0, s.vz || 0) / (s.sc || 1);
    if (sp < 0.8) return { id: 'gIdle', f: (now * 60) % C.gIdle.n };
    const limp = s.pa && this.legBroken(s);
    const id = limp ? 'gLimp' : sp > 9 ? 'gRun' : 'gWalk';
    // passada: o laboratório anda ~0,9 m (escala do modelo) por ciclo de gWalk; acompanha a velocidade real
    this.loco += dt * Math.min(2.2, sp / (id === 'gRun' ? 9 : 5.2));
    return { id, f: (this.loco * 60) % C[id].n };
  }
  legBroken(s) { return this.B.parts.some((pd, i) => (pd.id === 'pernaD' || pd.id === 'pernaE') && s.pa[i] === -1); }
  opts(s) {
    const injury = {}, wear = {};
    this.B.parts.forEach((pd, i) => { const k = REGION[pd.id]; if (!k) return; const v = s.pa[i]; if (v === -1) { injury[k] = true; wear[k] = 1; } else if (v < 100) wear[k] = (100 - v) / 100; });
    return { inArena: true, injury, wear, owned: s.c != null, enraged: !!s.bf, armor: false };
  }
  update(s, now, dt, view) {
    const r = this.root;
    const k = (this.B.height / MODEL_H) * (s.sc || 1);
    r.position.set(s.x, s.y, s.z); r.rotation.y = s.yw; r.scale.setScalar(k);
    const ch = this.choose(s, now, dt);
    const mv = this.A.mv, clip = this.A.clip[ch.id];
    let d = mv.calcular(clip, Math.max(0, Math.min(clip.n - 1, ch.f)), this.opts(s));
    if (ch.id !== this.key) { this.from = this.prev; this.blendT = 0; this.key = ch.id; }
    if (this.from && this.blendT < 0.2) { this.blendT += dt; d = mv.mesclar(this.from, d, Math.min(1, this.blendT / 0.2)); }
    this.prev = d; this.m = d.m;
    // regiões quebradas: a lava daquela região se apaga
    this.B.parts.forEach((pd, i) => { if (s.pa[i] !== -1) return; for (const j of PART_JOINTS[REGION[pd.id]] || []) d.m[j * 16 + 15] *= 0.15; });
    this.tex.image.data.set(d.m); this.tex.needsUpdate = true;
    // brilho de golpe recebido
    if (this.lastHp !== null && s.hp < this.lastHp - 1) this.flash = 1;
    this.lastHp = s.hp; this.flash = Math.max(0, this.flash - dt * 6);
    this.mat.uniforms.flash.value = this.flash * 0.45; this.mat.uniforms.flashCol.value.set(0xffe0c0);
    // tremor ao sacudir
    this.inner.rotation.set(0, 0, 0);
    if (s.ca && s.ca[0] === 'shake') { this.inner.rotation.z = Math.sin(now * 40) * 0.05; }
    // sombra
    const fy = view && view.world ? view.world.floorBelow(s.x, s.y + 2, s.z) : s.y;
    this.blob.visible = fy > -50; this.blob.position.set(s.x, fy + 0.05, s.z); this.blob.scale.setScalar(k * Math.max(0.45, 1 - Math.max(0, s.y - fy) * 0.04));
    // aura
    const aura = s.bf ? 0.22 : s.ev ? 0.14 : 0; this.aura.material.opacity += (aura - this.aura.material.opacity) * 0.1;
  }
  /** posição de mundo de uma articulação (para efeitos: cabeça, mandíbula, punhos…) */
  partWorld(name, out = new THREE.Vector3()) {
    const j = NAMED[name] ?? 127;
    if (!this.m) return this.root.getWorldPosition(out);
    const o = j * 16, m = this.m;
    // espaço do laboratório (Z para cima, frente em -Y) → espaço local do grupo
    out.set(m[o + 12], m[o + 14], -m[o + 13]);
    this.root.updateMatrixWorld(); return out.applyMatrix4(this.root.matrixWorld);
  }
  dispose() { this.scene.remove(this.root); this.scene.remove(this.blob); this.tex.dispose(); this.mat.dispose(); this.aura.geometry.dispose(); this.aura.material.dispose(); }
}
const BLOB_GEO = new THREE.CircleGeometry(2.1, 28);
const BLOB_MAT = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.38, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
