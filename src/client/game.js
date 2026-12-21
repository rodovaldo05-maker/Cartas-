// Partida no cliente: roda a simulação local (contra bots) ou consome snapshots do servidor (online),
// interpola, desenha, toca sons e aplica a câmera em terceira pessoa com mira pelo centro da tela.
import * as THREE from 'three';
import { Sim, TICK, angDiff } from '../shared/sim.js';
import { World } from '../shared/world.js';
import { BOSSES, MINIONS, WEAPONS, EVENTS } from '../shared/bosses.js';
import { VoxelRenderer } from './render/voxels.js';
import { HeroView, renderPortrait } from './render/hero.js';
import { decodeLook } from '../shared/look.js';
import { ART } from './art.js';
import { GorilaView } from './render/gorila.js';
import { TiranoView } from './render/tirano.js';
import { SentinelaView } from './render/sentinela.js';
import { DragaoView } from './render/dragao.js';
import { TubaraoView } from './render/tubarao.js';
import { BodeView } from './render/bode.js';
import { EscorpiaoView } from './render/escorpiao.js';
import { LoboView } from './render/lobo.js';
const VIEWS = { gorila: GorilaView, tirano: TiranoView, sentinela: SentinelaView, dragao: DragaoView, tubarao: TubaraoView, bode: BodeView, escorpiao: EscorpiaoView, lobo: LoboView };
import { FX } from './render/fx.js';

const lerp = (a, b, t) => a + (b - a) * t;
const lerpAng = (a, b, t) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return a + d * t; };
const V1 = new THREE.Vector3(), V2 = new THREE.Vector3(), RAY = new THREE.Raycaster();

export class Game {
  constructor({ stage, hud, input, audio, settings, onEnd }) {
    this.stage = stage; this.hud = hud; this.input = input; this.audio = audio; this.settings = settings; this.onEnd = onEnd;
    this.running = false; this.paused = false;
    this.camYaw = 0; this.camPitch = 0.28; this.camDist = 6; this.shake = 0; this.camPos = new THREE.Vector3(0, 20, 40);
    hud.onWeapon((w) => { this.input.weapon = w; this.audio.play('click'); });
    hud.onAbility((a) => { if (a === 'attack') { this.input.held.attack = true; setTimeout(() => (this.input.held.attack = false), 180); } else this.input.press(a); });
  }
  // ------------------------------------------------------------------ início
  startLocal(cfg) {
    const players = [{ id: 'me', name: cfg.name || 'Você', bot: false, color: '#ff7a1a', look: this.settings.look || null }];
    const botNames = ['Brasa', 'Faísca', 'Trovão', 'Raio', 'Pedrita', 'Cometa', 'Vulcão', 'Nimbus'];
    const n = cfg.mode === 'duelo' ? 2 : cfg.players;
    for (let i = 1; i < n; i++) players.push({ id: 'bot' + i, name: botNames[(i - 1) % botNames.length], bot: true });
    this.sim = new Sim({ seed: 'local-' + Date.now(), mode: cfg.mode, players, bossChoice: cfg.boss, difficulty: cfg.difficulty });
    this.cfg = cfg; this.myId = 'me'; this.net = null;
    this.setup(this.sim.world);
    this.acc = 0; this.pushSnap(this.sim.snapshot(this.sim.world.ops.length), []);
  }
  startOnline(net, start) {
    this.net = net; this.sim = null; this.myId = start.you; this.cfg = start.cfg;
    const world = new World({ seed: start.seed });
    this.setup(world);
    this.opsApplied = 0;
    net.onSnapshot = (s) => this.onNetSnap(s);
  }
  setup(world) {
    this.world = world; const S = this.stage, q = this.settings.quality;
    this.cleanup();
    this.vox = new VoxelRenderer(world, S.scene, { shadows: q === 'alto' }); this.vox.update(0);
    this.fx = new FX(S.scene, world, { shadows: q === 'alto', quality: q });
    this.heroes = new Map(); this.bosses = new Map(); this.minions = new Map(); this.markers = new Map();
    this.snaps = []; this.renderT = 0; this.lastSnap = null; this.view = null; this.stepsFoot = new Map();
    this.lock = null; this.input.setCrouch(false);
    this.running = true; this.paused = false; this.overShown = false; this.camInit = false; this.wasAlive = true; this.wasBoss = false; this.time = 0;
    this.hud.show(true); this.input.enabled = true; this.input.weapon = 0;
    this.portrait();
    this.audio.startMusic();
    this.lastFrame = performance.now();
    if (!this.raf) this.raf = requestAnimationFrame((t) => this.frame(t));
  }
  /** retrato do HUD com o visual atual */
  portrait() {
    // visual original: a arte do retrato enviada; com cores trocadas: o guerreiro 3D dentro da moldura dela
    const L = decodeLook(this.settings.look || ''), live = L.colors.some((c, i) => c && i <= 3);
    document.getElementById('portrait').classList.toggle('live', live);
    document.getElementById('portraitArt').src = live ? ART.retrato_moldura : ART.retrato;
    if (live) renderPortrait(document.querySelector('#portrait canvas'), '#ff7a1a', this.settings.look);
  }
  /** troca o visual no meio da partida (menu de personalização) */
  setLook(look) {
    if (this.sim) this.sim.setLook(this.myId, look); else this.net?.send({ t: 'look', look });
    this.portrait();
  }
  cleanup() {
    if (this.vox) this.vox.dispose();
    for (const m of [this.heroes, this.bosses, this.minions]) if (m) for (const v of m.values()) v.dispose();
    if (this.markers) for (const m of this.markers.values()) this.stage.scene.remove(m);
    if (this.fx) { for (const o of this.fx.projs.values()) this.stage.scene.remove(o.m); for (const o of this.fx.zones.values()) this.stage.scene.remove(o.m); for (const o of this.fx.beams.values()) this.stage.scene.remove(o.m); this.stage.scene.remove(this.fx.add.points); this.stage.scene.remove(this.fx.norm.points); this.stage.scene.remove(this.fx.debris.mesh); for (const d of this.fx.decals) this.stage.scene.remove(d.m); for (const L of this.fx.lights) this.stage.scene.remove(L.l); }
  }
  stop() {
    this.running = false; this.input.enabled = false; this.input.releaseLock(); this.hud.show(false);
    this.cleanup(); this.vox = null; this.fx = null; this.heroes = null; this.bosses = null; this.minions = null;
    if (this.net) { this.net.close(); this.net = null; }
    this.audio.stopMusic();
  }
  setPaused(p) { this.paused = p && !this.net; this.input.enabled = !p; if (p) this.input.releaseLock(); }
  // ------------------------------------------------------------------ snapshots
  pushSnap(s, fx) {
    this.snaps.push(s); if (this.snaps.length > 30) this.snaps.shift();
    this.lastSnap = s;
    for (const f of fx) this.onFx(f);
  }
  onNetSnap(s) {
    // operações de mundo que ainda não aplicamos
    if (s.ops && s.opsEnd > this.opsApplied) {
      const skip = this.opsApplied - s.opsAt; const list = s.ops.slice(Math.max(0, skip));
      this.world.replay(list); this.opsApplied = s.opsEnd;
    }
    if (!this.snaps.length) this.renderT = s.t - 0.12;
    this.pushSnap(s, s.fx || []);
  }
  /** estado interpolado no instante de desenho */
  sample(dt) {
    const S = this.snaps; if (!S.length) return null;
    if (this.sim) { // local: interpola entre os dois últimos passos
      const b = S[S.length - 1], a = S[S.length - 2] || b; return interp(a, b, Math.min(1, this.acc / TICK));
    }
    const latest = S[S.length - 1].t; this.renderT += dt;
    const target = latest - 0.1; if (Math.abs(this.renderT - target) > 0.5) this.renderT = target; else this.renderT += (target - this.renderT) * 0.05;
    let i = S.length - 1; while (i > 0 && S[i - 1].t > this.renderT) i--;
    const b = S[i], a = S[i - 1] || b; const span = b.t - a.t || 1;
    return interp(a, b, Math.max(0, Math.min(1, (this.renderT - a.t) / span)));
  }
  // ------------------------------------------------------------------ quadro
  frame(t) {
    this.raf = requestAnimationFrame((tt) => this.frame(tt));
    const dt = Math.min(0.05, (t - this.lastFrame) / 1000); this.lastFrame = t;
    if (!this.running) { this.stage.render(); return; }
    this.time += dt;
    // entrada → simulação
    const inp = this.buildInput();
    if (this.sim && !this.paused) {
      this.acc += dt; let n = 0;
      while (this.acc >= TICK && n < 4) {
        this.sim.setInput(this.myId, inp); inp.press = {};
        this.sim.step(); this.acc -= TICK; n++;
        this.pushSnap(this.sim.snapshot(this.sim.world.ops.length), this.sim.takeFx());
      }
    } else if (this.net) {
      this.netAcc = (this.netAcc || 0) + dt; this.pendingPress = Object.assign(this.pendingPress || {}, inp.press);
      if (this.netAcc >= 1 / 30) { this.netAcc = 0; this.net.send({ t: 'in', i: { ...inp, press: this.pendingPress } }); this.pendingPress = {}; }
    }
    const v = this.sample(dt); if (!v) { this.stage.render(); return; }
    this.view = v;
    this.vox.update(this.settings.quality === 'baixo' ? 3 : 6);
    this.drawEntities(v, dt);
    this.updateCamera(v, dt);
    this.fx.syncProjectiles(v.pr, dt); this.fx.syncZones(v.zo, this.time);
    for (const b of v.bo) this.fx.beam(b.e, b.bm || null);
    for (const [e] of this.fx.beams) if (!v.bo.find((b) => b.e === e)) this.fx.beam(e, null);
    this.fx.update(dt, v.grav);
    this.stage.update(dt, this.time, { night: v.night, water: v.water, focus: this.focus });
    this.hudUpdate(v, dt);
    this.stage.render();
    if (v.over && !this.overShown) { this.overShown = true; setTimeout(() => this.onEnd?.(this.lastSnap.result || v.result, this.myId), 2600); }
  }
  me() { return this.view ? this.view.pl.find((p) => p.id === this.myId) : null; }
  buildInput() {
    const I = this.input; const look = I.look;
    this.camYaw -= look.dx; this.camPitch = Math.max(-0.55, Math.min(1.25, this.camPitch + look.dy)); look.dx = look.dy = 0;
    const mv = I.move(); const f = [Math.sin(this.camYaw), Math.cos(this.camYaw)], r = [-Math.cos(this.camYaw), Math.sin(this.camYaw)];
    const mx = f[0] * mv.y + r[0] * mv.x, mz = f[1] * mv.y + r[1] * mv.x;
    const aim = this.aim || { x: 0, y: 8, z: 0 };
    const press = I.take(); if (press.lock) { delete press.lock; this.toggleLock(); }
    return { mx, mz, tx: aim.x, ty: aim.y, tz: aim.z, jump: I.jumpHeld(), attack: I.attackHeld() && !this.paused, shield: I.shieldHeld(), fly: I.jumpHeld(), crouch: I.crouchHeld(), weapon: I.weapon, press };
  }
  // ------------------------------------------------------------------ entidades
  drawEntities(v, dt) {
    const S = this.stage, now = v.t, cam = S.camera;
    // heróis
    const seenP = new Set();
    for (const p of v.pl) {
      seenP.add(p.id);
      let h = this.heroes.get(p.id);
      if (!h) { h = new HeroView(S.scene, S.shared, { color: p.c, look: p.lk || null }); this.heroes.set(p.id, h); }
      h.setLook(p.lk || null, p.c);
      h.update(p, now, dt, this.world, cam);
      // marcador colorido sobre os outros guerreiros
      let mk = this.markers.get(p.id);
      if (!mk && p.id !== this.myId) { mk = makeMarker(p.c, p.n); S.scene.add(mk); this.markers.set(p.id, mk); }
      if (mk) { mk.visible = p.f === 'hero' && p.a; mk.position.set(p.x, p.y + 2.3 * (p.gi || 1), p.z); }
    }
    for (const [id, h] of this.heroes) if (!seenP.has(id)) { h.dispose(); this.heroes.delete(id); const mk = this.markers.get(id); if (mk) { S.scene.remove(mk); this.markers.delete(id); } }
    // criaturas
    const seenB = new Set();
    for (const b of v.bo) {
      seenB.add(b.e);
      let bv = this.bosses.get(b.e);
      if (!bv || bv.type !== b.ty) { if (bv) bv.dispose(); bv = new VIEWS[b.ty](S.scene, b.ty, { shared: S.shared }); this.bosses.set(b.e, bv); }
      const ctrl = b.c === this.myId;
      bv.update(b, now, dt, { aimYaw: ctrl && this.aim ? Math.atan2(this.aim.x - b.x, this.aim.z - b.z) : undefined, world: this.world });
      // passos pesados: som, poeira e tremor
      const st = this.stepsFoot.get(b.e) || { d: 0 }; const sp = Math.hypot(b.vx, b.vz);
      if (!b.fl && !b.bu && !b.dn) { st.d += sp * dt; const stride = BOSSES[b.ty].height * 0.55; if (st.d > stride) { st.d = 0; this.audio.play('quake', b, 0.35); this.fx.dust(b.x, b.y, b.z, 6, BOSSES[b.ty].radius); this.addShake(b, 0.12); } }
      if (b.bu && Math.random() < 0.5) this.fx.dust(b.x + (Math.random() - 0.5) * 4, this.world.heightAt(b.x, b.z), b.z + (Math.random() - 0.5) * 4, 1, 2, '#5a4a6a');
      if (b.br) this.breathFx(b, bv);
      if (b.st && Math.random() < 0.3) { const p = bv.partWorld('head', V1); this.fx.add.emit(p.x + Math.cos(now * 6) * 2, p.y + 2, p.z + Math.sin(now * 6) * 2, 0, 0.5, 0, '#ffe14a', 0.6, 0.4); }
      this.stepsFoot.set(b.e, st);
    }
    for (const [e, bv] of this.bosses) if (!seenB.has(e)) { bv.dispose(); this.bosses.delete(e); }
    // lacaios
    const seenM = new Set();
    for (const m of v.mi) {
      seenM.add(m.e);
      let mv = this.minions.get(m.e);
      if (!mv) { mv = new MinionView(S.scene, m.ty); this.minions.set(m.e, mv); }
      mv.update(m, now, dt);
    }
    for (const [e, mv] of this.minions) if (!seenM.has(e)) { mv.dispose(); this.minions.delete(e); }
  }
  breathFx(b, bv) {
    const D = BOSSES[b.ty]; const head = bv.partWorld('jaw', V1);
    const yaw = b.yw;
    for (let i = 0; i < 6; i++) {
      const a = yaw + (Math.random() - 0.5) * b.br[1] * 2, sp = 18 + Math.random() * 10, down = b.fl ? -0.5 : -0.12;
      this.fx.fire(head.x, head.y, head.z, Math.sin(a) * sp, down * sp + Math.random() * 2, Math.cos(a) * sp, 1.2 + Math.random());
    }
    if (Math.random() < 0.2) this.audio.play('breath', b, 0.6);
  }
  // ------------------------------------------------------------------ trava de mira
  /** pontos que podem ser travados: partes inteiras das criaturas inimigas (ou guerreiros, se eu for a criatura) */
  lockTargets(v, me) {
    const out = [];
    if (me.f === 'boss') {
      for (const p of v.pl) if (p.id !== me.id && p.a && p.f === 'hero') out.push({ key: 'h:' + p.id, x: p.x, y: p.y + 1, z: p.z });
      return out;
    }
    for (const b of v.bo) {
      if (b.dn) continue; const D = BOSSES[b.ty], sc = b.sc || 1, c = Math.cos(b.yw), s = Math.sin(b.yw);
      const at = (a) => ({ x: b.x + (c * a[0] + s * a[2]) * sc, y: b.y + a[1] * sc, z: b.z + (-s * a[0] + c * a[2]) * sc });
      D.parts.forEach((pd, i) => { if (b.pa && b.pa[i] < 0) return; out.push({ key: 'p:' + b.e + ':' + pd.id, ...at(pd.at) }); });
      out.push({ key: 'b:' + b.e, ...at(D.body[0]) });
    }
    return out;
  }
  /** liga a trava no alvo mais perto do centro da tela, ou desliga */
  toggleLock() {
    if (this.lock) { this.lock = null; this.hud.hint('Trava de mira desligada'); return; }
    const v = this.view, me = v && this.me(); if (!me || !me.a) return;
    const cam = this.stage.camera, d = new THREE.Vector3(); cam.getWorldDirection(d);
    let best = null, bs = Infinity;
    for (const t of this.lockTargets(v, me)) {
      const ox = t.x - cam.position.x, oy = t.y - cam.position.y, oz = t.z - cam.position.z, L = Math.hypot(ox, oy, oz);
      if (L > 110) continue;
      const ang = Math.acos(Math.max(-1, Math.min(1, (ox * d.x + oy * d.y + oz * d.z) / L)));
      const score = ang + L * 0.004; if (ang < 1.3 && score < bs) { bs = score; best = t; }
    }
    if (!best) { this.hud.hint('Nenhum alvo à vista para travar'); return; }
    this.lock = best.key; this.audio.play('click'); this.hud.hint('Mira travada • toque de novo para soltar');
  }
  lockPos(v, me) {
    if (!this.lock) return null;
    if (!me.a || me.mt) { this.lock = null; return null; }
    const t = this.lockTargets(v, me).find((q) => q.key === this.lock);
    if (!t) { // parte quebrou: passa para o corpo da mesma criatura
      const e = this.lock.split(':')[1]; const body = this.lock[0] === 'p' && this.lockTargets(v, me).find((q) => q.key === 'b:' + e);
      this.lock = body ? body.key : null; return body || null;
    }
    return t;
  }
  // ------------------------------------------------------------------ câmera e mira
  updateCamera(v, dt) {
    const me = v.pl.find((p) => p.id === this.myId); if (!me) return;
    const cam = this.stage.camera;
    let tgt, dist, side, H;
    // no início e ao renascer, olhar para o centro da arena
    if (!this.camInit || (me.a && !this.wasAlive)) { this.camYaw = Math.atan2(-me.x, -me.z); this.camPitch = 0.28; this.camInit = true; if (me.f === 'hero') this.camPos.set(me.x - Math.sin(this.camYaw) * 6, me.y + 3, me.z - Math.cos(this.camYaw) * 6); }
    this.wasAlive = !!me.a;
    const myBoss = me.f === 'boss' ? v.bo.find((b) => b.e === me.b) : null;
    if (myBoss) { const D = BOSSES[myBoss.ty], sc = myBoss.sc || 1; H = D.height * sc; tgt = V1.set(myBoss.x, myBoss.y + H * 0.82, myBoss.z); dist = H * 1.75 + 6; side = 0; }
    else { const g = me.gi || 1; tgt = V1.set(me.x, me.y + 1.55 * g, me.z); dist = (me.a ? 5.4 : 9) * (g > 1 ? 2.3 : 1); side = 0.75 * g; }
    // escalando: câmera se afasta e gira devagar para o lado de fora da criatura, para o herói não sumir dentro dela
    const mb = me.mt ? v.bo.find((b) => b.e === me.mt[0]) : null;
    if (mb && !myBoss) {
      const D = BOSSES[mb.ty]; dist = 7 + D.height * (mb.sc || 1) * 0.35; side = 0.4;
      const out = Math.atan2(me.x - mb.x, me.z - mb.z) + Math.PI; // olhar de fora para dentro
      this.camYaw += angDiff(this.camYaw, out) * Math.min(1, dt * 1.6);
      this.camPitch += (0.32 - this.camPitch) * Math.min(1, dt * 1.2);
    }
    // trava de mira: a câmera acompanha o alvo travado
    const lockAt = this.lockPos(v, me);
    if (lockAt && !mb) {
      const dx = lockAt.x - tgt.x, dy = lockAt.y - tgt.y, dz = lockAt.z - tgt.z;
      const yaw = Math.atan2(dx, dz), pitch = Math.max(-0.55, Math.min(1.1, -Math.atan2(dy, Math.hypot(dx, dz)) + 0.12));
      const k = Math.min(1, dt * 9);
      this.camYaw += angDiff(this.camYaw, yaw) * k; this.camPitch += (pitch - this.camPitch) * k;
    }
    this.hud.lockMark(lockAt, this.stage.camera);
    if (!me.a && me.f === 'hero') this.camYaw += dt * 0.25;
    this.camDist += (dist - this.camDist) * Math.min(1, dt * 4);
    const cp = Math.cos(this.camPitch), sp = Math.sin(this.camPitch);
    const f = V2.set(Math.sin(this.camYaw) * cp, -sp, Math.cos(this.camYaw) * cp);
    const right = new THREE.Vector3(-Math.cos(this.camYaw), 0, Math.sin(this.camYaw));
    const pivot = tgt.clone().addScaledVector(right, side);
    let want = pivot.clone().addScaledVector(f, -this.camDist);
    // colisão da câmera com o cenário
    const dir = want.clone().sub(pivot); const L = dir.length(); dir.normalize();
    const hit = this.world.raycast(pivot.x, pivot.y, pivot.z, dir.x, dir.y, dir.z, L);
    if (hit) want = pivot.clone().addScaledVector(dir, Math.max(0.8, hit.t - 0.4));
    if (want.y < this.world.floorBelow(want.x, want.y + 2, want.z) + 0.4) want.y = this.world.floorBelow(want.x, want.y + 2, want.z) + 0.4;
    this.camPos.lerp(want, Math.min(1, dt * 18));
    cam.position.copy(this.camPos);
    // tremor
    if (this.shake > 0) { cam.position.x += (Math.random() - 0.5) * this.shake; cam.position.y += (Math.random() - 0.5) * this.shake; this.shake = Math.max(0, this.shake - dt * 2.5); }
    cam.lookAt(pivot.x + f.x * 10, pivot.y + f.y * 10, pivot.z + f.z * 10);
    this.focus = tgt.clone();
    this.audio.listener = { x: tgt.x, y: tgt.y, z: tgt.z };
    // mira: raio pelo centro da tela
    const o = cam.position.clone(); const d = new THREE.Vector3(); cam.getWorldDirection(d);
    const start = o.clone().addScaledVector(d, this.camDist * 0.85);
    let best = { t: 140, kind: '' };
    const vh = this.world.raycast(start.x, start.y, start.z, d.x, d.y, d.z, 140); if (vh) best = { t: vh.t, kind: 'wall' };
    for (const b of v.bo) {
      if (b.e === me.b || b.dn) continue; const D = BOSSES[b.type || b.ty]; const sc = b.sc || 1;
      const c = Math.cos(b.yw), s = Math.sin(b.yw);
      const test = (at, r, part) => {
        const cx = b.x + (c * at[0] + s * at[2]) * sc, cy = b.y + at[1] * sc, cz = b.z + (-s * at[0] + c * at[2]) * sc;
        const ox = start.x - cx, oy = start.y - cy, oz = start.z - cz, R = r * sc;
        const bq = ox * d.x + oy * d.y + oz * d.z, cc = ox * ox + oy * oy + oz * oz - R * R, disc = bq * bq - cc; if (disc < 0) return;
        const t = -bq - Math.sqrt(disc); if (t > 0 && t < best.t) best = { t, kind: part ? 'part' : 'boss' };
      };
      for (const pd of D.parts) test(pd.at, pd.r + 0.3, pd.id); for (const sp2 of D.body) test(sp2, sp2[3], null);
    }
    for (const p of v.pl) {
      if (p.id === this.myId || !p.a || p.f !== 'hero') continue; const g = p.gi || 1;
      const ox = start.x - p.x, oy = start.y - (p.y + 0.9 * g), oz = start.z - p.z, R = 0.6 * g;
      const bq = ox * d.x + oy * d.y + oz * d.z, cc = ox * ox + oy * oy + oz * oz - R * R, disc = bq * bq - cc;
      if (disc >= 0) { const t = -bq - Math.sqrt(disc); if (t > 0 && t < best.t) best = { t, kind: 'hero' }; }
    }
    this.aim = { x: start.x + d.x * best.t, y: start.y + d.y * best.t, z: start.z + d.z * best.t };
    const dMe = Math.hypot(this.aim.x - me.x, this.aim.y - me.y, this.aim.z - me.z);
    this.hud.cross(me.f === 'boss' ? 'boss' : best.kind === 'part' ? (dMe < 44 ? 'part hookable' : 'part') : best.kind === 'boss' ? 'boss' : best.kind === 'hero' ? 'boss' : '');
  }
  addShake(pos, k) { const me = this.focus; if (!me) return; const d = Math.hypot(pos.x - me.x, pos.z - me.z); this.shake = Math.max(this.shake, k * Math.max(0, 1 - d / 40) * 2); }
  // ------------------------------------------------------------------ eventos visuais e sonoros
  onFx(f) {
    const A = this.audio, X = this.fx, me = this.myId;
    switch (f.t) {
      case 'shot': A.play(f.k, f); X.burst(f.x, f.y, f.z, WEAPONS.find((w) => w.id === f.k)?.color || '#ffd35a', 5, 3, 0.35, 0.15); break;
      case 'punch': A.play(f.big ? 'punchBig' : 'punch', f); X.burst(f.x, f.y, f.z, '#fff1c8', f.big ? 14 : 6, f.big ? 8 : 4, 0.4, 0.25); if (f.big) X.ring(f.x, f.y, f.z, 1.6, '#ffd35a', 0.25, false); break;
      case 'hit': {
        if (f.boss) { X.burst(f.x, f.y, f.z, f.crit ? '#ffd35a' : '#ffffff', f.crit ? 10 : 5, 5, 0.35, 0.3); if (f.by === me) { A.play(f.crit ? 'crit' : 'hitBoss', null, 0.8); this.hud.hitmark(f.crit); this.floatNum(f, f.dmg, f.crit ? 'crit' : ''); } }
        else if (f.hero) {
          X.burst(f.x, f.y, f.z, '#ff6a5a', 6, 4, 0.3, 0.3);
          const h = this.heroes?.get(f.id); if (h) h.hit(0xff8070);
          if (f.id === me) { A.play('hurt', null, 0.7); if (f.dmg > 60) this.shake = Math.max(this.shake, 0.25); this.floatNum(f, f.dmg, 'hurt'); }
          else if (f.by === me) { A.play('hit'); this.hud.hitmark(false); this.floatNum(f, f.dmg, ''); }
        } else if (f.minion && f.by === me) { A.play('hit'); this.hud.hitmark(false); this.floatNum(f, f.dmg, ''); }
        break;
      }
      case 'boom': A.play(f.r > 2.5 ? 'boom' : 'boomSmall', f); X.explosion(f.x, f.y, f.z, f.r, f.k === 'plasma' ? '#c070ff' : f.k === 'veneno' ? '#7aff3a' : f.k === 'sombra' ? '#8050ff' : f.k === 'buraco' ? '#a050ff' : '#ffb44a', f.k !== 'veneno'); this.addShake(f, f.r * 0.12); break;
      case 'debris': X.debrisFrom(f.v, { hot: f.hot, suckTo: f.suckTo || null }); break;
      case 'quake': A.play('quake', f); X.ring(f.x, f.y + 0.2, f.z, f.r, '#ffe2a8', 0.5); X.dust(f.x, f.y, f.z, 18, f.r * 0.7); this.addShake(f, 0.6); break;
      case 'tailSpin': A.play('swipe', f); X.ring(f.x, f.y + 1.5, f.z, f.r, '#ffffff', 0.4); X.dust(f.x, f.y, f.z, 12, f.r * 0.8); break;
      case 'swipe': A.play('swipe', f); X.burst(f.x, f.y, f.z, '#ffffff', 8, 6, 0.4, 0.3); break;
      case 'warn': X.warn(f, this.world); if (f.k === 'roar' || f.k === 'howl') A.play('roar', f); if (f.k === 'beam') A.play('beam', f); break;
      case 'roar': A.play('roar', this.bossPos(f.boss)); this.addShake(this.bossPos(f.boss) || this.focus, 0.3); break;
      case 'howl': A.play('howl', this.bossPos(f.boss)); break;
      case 'bossSpawn': A.play('roar', f); X.ring(f.x, f.y + 0.5, f.z, 12, '#ffd34a', 0.8); X.dust(f.x, f.y, f.z, 30, 6); break;
      case 'steal': {
        A.play('steal'); X.ring(f.x, f.y + 1, f.z, 16, '#ffd34a', 0.9); X.burst(f.x, f.y + 6, f.z, '#ffd34a', 60, 14, 0.9, 1);
        const pl = this.lastSnap.pl.find((p) => p.id === f.id);
        if (f.id === me) this.hud.banner('👑 VOCÊ É O CHEFÃO!', `${BOSSES[f.ty].name} — clique para atacar, 1 2 3 habilidades, R sacode quem escalar`);
        else this.hud.banner(`👑 ${pl ? pl.n : '?'} virou ${BOSSES[f.ty].name}!`, 'Derrube a criatura para roubar a forma');
        break;
      }
      case 'bossDown': A.play('down', f); X.dust(f.x, f.y, f.z, 40, 8); this.addShake(f, 0.8); break;
      case 'partBreak': A.play('part', f); X.burst(f.x, f.y, f.z, '#ffd35a', 30, 10, 0.6, 0.6); X.explosion(f.x, f.y, f.z, 2, '#ffcf4a'); this.floatNum(f, 'QUEBROU!', 'crit'); break;
      case 'lightning': A.play('thunder', f); X.lightning(f.x, f.y, f.z, f.delay); break;
      case 'jump': A.play('jump', this.playerPos(f.id), 0.6); break;
      case 'jump2': A.play('jump2', f, 0.6); X.ring(f.x, f.y + 0.2, f.z, 1.2, '#9ff0ff', 0.3); break;
      case 'dash': A.play('dash', f, 0.7); X.burst(f.x, f.y + 0.8, f.z, '#9ff0ff', 8, 3, 0.4, 0.3); break;
      case 'hook': A.play('hook', this.playerPos(f.id)); X.burst(f.x, f.y, f.z, '#5affd8', 8, 4, 0.3, 0.3); break;
      case 'hookMiss': A.play('denied', null, 0.4); break;
      case 'mount': A.play('lock', this.playerPos(f.id)); if (f.id === me) this.hud.banner('Escalou!', `Soque a parte: ${this.partName(f.boss, f.part)} — pule para soltar`); break;
      case 'shake': if (f.n) { A.play('roar', this.bossPos(f.boss), 0.6); this.addShake(this.bossPos(f.boss) || this.focus, 0.5); } break;
      case 'death': A.play('death', f); X.burst(f.x, f.y + 1, f.z, '#ffffff', 20, 5, 0.6, 0.6); break;
      case 'block': A.play('block', f); X.burst(f.x, f.y, f.z, '#5ad8ff', 8, 4, 0.4, 0.3); break;
      case 'parry': A.play('parry', f); X.ring(f.x, f.y, f.z, 2, '#ffffff', 0.25, false); X.burst(f.x, f.y, f.z, '#ffffff', 16, 7, 0.5, 0.35); if (f.id === me) this.floatNum(f, 'APARADO!', 'info'); break;
      case 'dodge': if (f.id === me) this.floatNum(f, 'ESQUIVA', 'info'); break;
      case 'grow': A.play('grow', this.playerPos(f.id)); break;
      case 'denied': if (this.lastSnap?.bo.find((b) => b.e === f.boss)?.c === me) { A.play('denied'); this.hud.hint('Essa habilidade foi perdida: a parte que a controla quebrou!'); } break;
      case 'burrow': case 'emerge': A.play('boomSmall', f); X.dust(f.x, f.y, f.z, 30, 5, '#8a7a6a'); X.ring(f.x, f.y + 0.2, f.z, f.r || 6, '#c8a8ff', 0.5); break;
      case 'chomp': A.play('punchBig', f); X.burst(f.x, f.y, f.z, '#ffffff', 12, 8, 0.5, 0.3); break;
      case 'devour': A.play('roar', f, 0.6); if (f.heal) this.floatNum({ x: f.x, y: f.y + 4, z: f.z }, `+${f.heal}`, 'heal'); break;
      case 'gravityWave': A.play('grow', f); X.ring(f.x, f.y + 0.5, f.z, f.r, '#c070ff', 0.7); X.ring(f.x, f.y + 3, f.z, f.r * 0.8, '#c070ff', 0.9); break;
      case 'grab': if (f.id === me) this.hud.banner('Preso nas pinças!', 'Aperte o impulso (Shift) repetidamente para escapar'); break;
      case 'evolve': A.play('howl', this.bossPos(f.boss)); break;
      case 'takeoff': A.play('dash', this.bossPos(f.boss)); break;
      case 'fallFromSky': A.play('down', this.bossPos(f.boss)); break;
      case 'minionDie': X.burst(f.x, f.y + 0.6, f.z, '#ffffff', 10, 4, 0.4, 0.4); A.play('hit', f, 0.6); break;
      case 'struggle': break;
      case 'eventEnd': break;
      case 'say': {
        if (f.kind === 'event') { A.play('event'); const E = EVENTS[f.ev]; this.hud.banner(`${E.icon} ${E.name.toUpperCase()}!`, EVENT_HINT[f.ev] || ''); }
        else if (f.kind === 'wave') { A.play('event'); this.hud.banner(`ONDA ${f.wave}`, 'Defendam a arena!'); }
        else if (f.kind === 'round') this.hud.banner(f.text);
        this.hud.feed(f.text, f.kind);
        break;
      }
      case 'over': break;
    }
  }
  partName(e, id) { const b = this.lastSnap?.bo.find((q) => q.e === e); const pd = b && BOSSES[b.ty].parts.find((p) => p.id === id); return pd ? pd.name : id; }
  bossPos(e) { const b = this.lastSnap?.bo.find((q) => q.e === e); return b ? { x: b.x, y: b.y, z: b.z } : null; }
  playerPos(id) { const p = this.lastSnap?.pl.find((q) => q.id === id); return p ? { x: p.x, y: p.y, z: p.z } : null; }
  floatNum(p, text, cls) {
    const v = V1.set(p.x, p.y, p.z).project(this.stage.camera);
    if (v.z > 1) return;
    this.hud.float((v.x * 0.5 + 0.5) * innerWidth, (-v.y * 0.5 + 0.5) * innerHeight, text, cls);
  }
  hudUpdate(v, dt) {
    const me = v.pl.find((p) => p.id === this.myId); if (!me) return;
    const isBoss = me.f === 'boss';
    if (isBoss !== this.wasBoss) { this.wasBoss = isBoss; this.input.bossMode = isBoss; if (!isBoss && this.lastSnap && !v.over) this.hud.banner('De volta ao chão!', 'Derrube a criatura para roubar a forma de novo'); }
    const myBoss = isBoss ? v.bo.find((b) => b.e === me.b) : null;
    let ctx = {};
    if (myBoss) {
      const B = BOSSES[myBoss.ty];
      const brokenIds = new Set(B.parts.filter((p, i) => myBoss.pa[i] === -1).map((p) => p.id));
      ctx.disabled = B.abilities.map((a) => (a.tag && B.parts.filter((p) => p.tag === a.tag && p.effect === 'disable').length > 0 && B.parts.filter((p) => p.tag === a.tag && p.effect === 'disable').every((p) => brokenIds.has(p.id))) || (a.needs && a.needs.some((id) => brokenIds.has(id))));
      ctx.weak = B.abilities.map((a) => a.tag && B.parts.some((p) => p.tag === a.tag && p.effect === 'weak' && brokenIds.has(p.id)));
    }
    this.hud.update(v, me, this.time, ctx);
    this.hud.stepFloaters(dt);
    this.hud.drawRadar(v, isBoss && myBoss ? { ...me, x: myBoss.x, z: myBoss.z } : me, this.camYaw);
    if (!this.input.touch) this.hud.hint(isBoss ? 'Clique: ataque • 1 2 3: habilidades • R: sacudir • Espaço: pular' + (myBoss && BOSSES[myBoss.ty].canFly ? '/subir' : '') + ' • Shift: investida' : me.mt ? 'Clique/F: socar a parte • Q: pular para outra parte • Espaço: soltar' : 'Clique: atacar • Q: gancho (mire numa parte da criatura) • Shift: impulso • E: escudo • 1-4: armas');
    // música mais intensa perto do chefão
    let near = 0; for (const b of v.bo) { const d = Math.hypot(b.x - me.x, b.z - me.z); near = Math.max(near, 1 - d / 60); }
    this.audio.intensity = isBoss ? 0.9 : Math.max(0.1, near);
  }
}
const EVENT_HINT = {
  meteoros: 'Fuja dos círculos vermelhos!', gravidade: 'Pulos enormes por alguns segundos', enchente: 'A água sobe: mais lento na água', eclipse: 'As criaturas ficam mais fortes no escuro',
  doisChefes: 'Uma segunda criatura apareceu — dá para roubar as duas!', gigantes: 'Todos os guerreiros viram gigantes por 15 s!',
};
// ------------------------------------------------------------------ interpolação de snapshots
function interp(a, b, t) {
  if (a === b || t >= 1) return b;
  const out = { ...b };
  const mapA = new Map(a.pl.map((p) => [p.id, p]));
  out.pl = b.pl.map((p) => { const q = mapA.get(p.id); if (!q || q.f !== p.f || Math.hypot(p.x - q.x, p.z - q.z) > 8) return p; return { ...p, x: lerp(q.x, p.x, t), y: lerp(q.y, p.y, t), z: lerp(q.z, p.z, t), yw: lerpAng(q.yw, p.yw, t), vx: lerp(q.vx, p.vx, t), vz: lerp(q.vz, p.vz, t) }; });
  const mapB = new Map(a.bo.map((x) => [x.e, x]));
  out.bo = b.bo.map((x) => { const q = mapB.get(x.e); if (!q) return x; return { ...x, x: lerp(q.x, x.x, t), y: lerp(q.y, x.y, t), z: lerp(q.z, x.z, t), yw: lerpAng(q.yw, x.yw, t) }; });
  const mapM = new Map(a.mi.map((x) => [x.e, x]));
  out.mi = b.mi.map((x) => { const q = mapM.get(x.e); if (!q) return x; return { ...x, x: lerp(q.x, x.x, t), y: lerp(q.y, x.y, t), z: lerp(q.z, x.z, t), yw: lerpAng(q.yw, x.yw, t) }; });
  const mapP = new Map(a.pr.map((x) => [x[0], x]));
  out.pr = b.pr.map((x) => { const q = mapP.get(x[0]); if (!q) return x; return [x[0], x[1], lerp(q[2], x[2], t), lerp(q[3], x[3], t), lerp(q[4], x[4], t), x[5], x[6], x[7]]; });
  out.t = lerp(a.t, b.t, t);
  return out;
}
// ------------------------------------------------------------------ marcador e lacaios
function makeMarker(color, name) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d');
  g.font = 'bold 30px Trebuchet MS, sans-serif'; g.textAlign = 'center'; g.lineWidth = 6; g.strokeStyle = '#000'; g.strokeText(name.slice(0, 14), 128, 30); g.fillStyle = '#fff'; g.fillText(name.slice(0, 14), 128, 30);
  g.fillStyle = color; g.strokeStyle = '#000'; g.lineWidth = 3; g.beginPath(); g.moveTo(116, 40); g.lineTo(140, 40); g.lineTo(128, 60); g.closePath(); g.fill(); g.stroke();
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: true, transparent: true })); s.scale.set(2.2, 0.55, 1); s.renderOrder = 9; return s;
}
const MINION_LOOK = {
  lobinho: [['#8fa8c8', [0, 0.7, 0], [0.7, 0.6, 1.3]], ['#dbe8ff', [0, 0.85, 0.5], [0.8, 0.6, 0.5]], ['#8fa8c8', [0, 0.95, 0.85], [0.45, 0.4, 0.5]], ['#7af0ff', [0, 1.05, 1.05], [0.3, 0.08, 0.08], 1], ['#4a5a80', [0.25, 0.3, 0.45], [0.18, 0.6, 0.18]], ['#4a5a80', [-0.25, 0.3, 0.45], [0.18, 0.6, 0.18]], ['#4a5a80', [0.25, 0.3, -0.45], [0.18, 0.6, 0.18]], ['#4a5a80', [-0.25, 0.3, -0.45], [0.18, 0.6, 0.18]], ['#dbe8ff', [0, 0.95, -0.8], [0.18, 0.18, 0.6]]],
  golem: [['#9d978b', [0, 1.2, 0], [1.3, 1.2, 0.9]], ['#9d978b', [0, 2, 0.1], [0.7, 0.6, 0.6]], ['#4affe8', [0, 2.05, 0.42], [0.45, 0.12, 0.05], 1], ['#7d786f', [0.85, 1.1, 0], [0.45, 1.1, 0.45]], ['#7d786f', [-0.85, 1.1, 0], [0.45, 1.1, 0.45]], ['#6d6a64', [0.35, 0.35, 0], [0.45, 0.7, 0.5]], ['#6d6a64', [-0.35, 0.35, 0], [0.45, 0.7, 0.5]], ['#dcab3e', [0, 1.35, 0.46], [0.6, 0.4, 0.05]]],
  besouro: [['#2ab8e0', [0, 0.5, 0], [0.9, 0.5, 1.1], 1], ['#1a3a5a', [0, 0.45, 0.6], [0.5, 0.35, 0.35]], ['#7af0ff', [0, 0.85, -0.1], [0.4, 0.4, 0.4], 1], ['#1a3a5a', [0.5, 0.2, 0], [0.5, 0.1, 0.1]], ['#1a3a5a', [-0.5, 0.2, 0], [0.5, 0.1, 0.1]]],
};
class MinionView {
  constructor(scene, type) {
    this.scene = scene; this.type = type; this.g = new THREE.Group(); this.inner = new THREE.Group(); this.g.add(this.inner);
    this.mats = [];
    for (const [col, p, s, glow] of MINION_LOOK[type] || MINION_LOOK.golem) {
      const m = glow ? new THREE.MeshBasicMaterial({ color: col, toneMapped: false }) : new THREE.MeshLambertMaterial({ color: col });
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(...s), m); mesh.position.set(...p); mesh.castShadow = true; this.inner.add(mesh); this.mats.push(m);
    }
    scene.add(this.g); this.phase = Math.random() * 6; this.lastHp = null; this.flash = 0;
  }
  update(m, now, dt) {
    this.g.position.set(m.x, m.y, m.z); this.g.rotation.y = m.yw;
    this.phase += dt * 10; this.inner.position.y = Math.abs(Math.sin(this.phase)) * 0.12; this.inner.rotation.z = Math.sin(this.phase) * 0.06;
    if (now - m.at < 0.25) this.inner.rotation.x = -0.4 * Math.sin((now - m.at) / 0.25 * Math.PI);
    if (this.lastHp !== null && m.hp < this.lastHp) this.flash = 1; this.lastHp = m.hp;
    this.flash = Math.max(0, this.flash - dt * 6); for (const mt of this.mats) if (mt.emissive) mt.emissive.setScalar(this.flash * 0.6);
  }
  dispose() { this.scene.remove(this.g); for (const c of this.inner.children) c.geometry.dispose(); for (const m of this.mats) m.dispose(); }
}
