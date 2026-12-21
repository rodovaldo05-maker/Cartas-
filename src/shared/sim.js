// Simulação da partida ROUBA-BOSS. Roda igual no navegador (contra bots) e no servidor (online, autoritativa).
// Passo fixo de 1/30 s. Nada aqui depende de DOM ou de Three.js.
import { cleanLook } from './look.js';
import { World, ARENA } from './world.js';
import { rng } from './rng.js';
import { BOSSES, STEAL_POOL, MINIONS, WEAPONS, MODES, EVENTS, EVENT_IDS } from './bosses.js';
import { botHeroInput, botBossInput } from './ai.js';

export const TICK = 1 / 30;
export const HERO = {
  hp: 1000, energy: 100, regen: 15, speed: 7.8, jump: 9.8, jump2: 9.2, gravity: 26, radius: 0.42, height: 1.7,
  dashSpeed: 24, dashTime: 0.22, dashCd: 0.75, dashEnergy: 18, hookRange: 44, hookSpeed: 34, hookCd: 1.6, hookEnergy: 8,
  shieldDrain: 22, respawn: 4, meleeRange: 2.5,
};
const MELEE = [
  { dmg: 50, cd: 0.27, act: 'jab' }, { dmg: 50, cd: 0.27, act: 'metal' }, { dmg: 100, cd: 0.5, act: 'upper', kb: 12, carve: 1.3 },
];
// ajuste fino do equilíbrio (medido com partidas só de bots: ver tests/)
export const BOSS_HP_MUL = 1.7, PART_HP_MUL = 2.2, BOSS_SPEED_MUL = 1.4;
const PRESS_KEYS = ['jump', 'dash', 'hook', 'melee', 'a1', 'a2', 'a3', 'shake', 'taunt'];
const COLORS = ['#ff7a1a', '#33c3ff', '#7dff5a', '#ff4fa8', '#ffd84a', '#b07cff', '#ff5a4a', '#4affd8'];

const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const angDiff = (a, b) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
const r2 = (v) => Math.round(v * 100) / 100;

export class Sim {
  /**
   * players: [{id, name, bot, color?}] — até 8. mode: chave de MODES. bossChoice: id de criatura ou 'aleatorio'.
   */
  constructor({ seed = 'rouba', mode = 'rouba', players = [], bossChoice = 'aleatorio', difficulty = 'normal', events = true } = {}) {
    this.seed = String(seed); this.mode = MODES[mode] ? mode : 'rouba'; this.M = MODES[this.mode];
    this.bossChoice = bossChoice; this.difficulty = difficulty; this.eventsOn = events;
    this.r = rng(this.seed + ':sim');
    this.world = new World({ seed: this.seed });
    this.time = 0; this.tick = 0; this.timeLeft = this.M.time || Infinity;
    this.players = []; this.bosses = []; this.minions = []; this.projs = []; this.zones = [];
    this.fx = []; this.eid = 1;
    this.event = null; this.eventsDone = []; this.nextEventAt = 60;
    this.water = -100; this.gravityMul = 1; this.night = false;
    this.over = false; this.result = null; this.wave = 0; this.waveT = 4; this.duelScore = {};
    this.feed = []; // mensagens curtas para o HUD
    for (const pl of players.slice(0, 8)) this.addPlayer(pl);
    this.started = false;
  }
  // ------------------------------------------------------------------ jogadores
  addPlayer({ id, name, bot = false, color, look = null }) {
    if (this.players.find((p) => p.id === id)) return null;
    const i = this.players.length;
    const p = {
      id, name: name || 'Guerreiro', bot, color: color || COLORS[i % COLORS.length], look: cleanLook(look), team: this.M.teams ? 'herois' : id,
      form: 'hero', boss: null, alive: true, respawnT: 0,
      x: 0, y: 20, z: 0, vx: 0, vy: 0, vz: 0, yaw: 0, onGround: false, jumps: 0,
      hp: HERO.hp, energy: HERO.energy, weapon: 0, fireCd: 0, burst: null, meleeCd: 0, combo: 0, comboT: 0,
      dashT: 0, dashCd: 0, dashDir: [0, 1], invT: 0, shield: false, shieldT: 0, crouch: false, hook: null, hookCd: 0, mount: null,
      grabbed: null, floatT: 0, stunT: 0, poisonT: 0, giant: 1, hurtT: 0,
      score: 0, scoreF: 0, bossTime: 0, kills: 0, deaths: 0, steals: 0, dmgBoss: 0,
      act: 'idle', actT: 0, input: blankInput(), pending: {}, press: {}, brain: {}, connected: true, lastHitBy: null,
    };
    this.players.push(p);
    this.spawnHero(p, true);
    return p;
  }
  setLook(id, look) { const p = this.player(id); if (p) p.look = cleanLook(look); }
  removePlayer(id) {
    const p = this.player(id); if (!p) return;
    if (p.form === 'boss') { const b = this.bossById(p.boss); if (b) { b.ctrl = null; b.wild = true; } }
    this.players = this.players.filter((q) => q !== p);
  }
  player(id) { return this.players.find((p) => p.id === id); }
  bossById(e) { return this.bosses.find((b) => b.e === e); }
  setInput(id, inp) {
    const p = this.player(id); if (!p || !inp) return;
    const I = p.input;
    for (const k of ['mx', 'mz', 'tx', 'ty', 'tz']) if (Number.isFinite(inp[k])) I[k] = inp[k];
    for (const k of ['jump', 'attack', 'shield', 'fly', 'crouch']) I[k] = !!inp[k];
    if (Number.isInteger(inp.weapon) && inp.weapon >= 0 && inp.weapon < WEAPONS.length) I.weapon = inp.weapon;
    const len = Math.hypot(I.mx, I.mz); if (len > 1) { I.mx /= len; I.mz /= len; }
    if (inp.press) for (const k of PRESS_KEYS) if (inp.press[k]) p.pending[k] = true;
  }
  spawnPoint(far = 40) {
    for (let t = 0; t < 40; t++) {
      const a = this.r() * Math.PI * 2, d = far + this.r() * 7;
      const x = Math.cos(a) * d, z = Math.sin(a) * d, h = this.world.heightAt(x, z);
      if (h > 0 && !this.world.solidAt(x, h + 0.5, z) && !this.world.solidAt(x, h + 1.5, z)) return [x, h, z];
    }
    return [0, this.world.heightAt(0, 0), 0];
  }
  spawnHero(p, first = false) {
    const [x, y, z] = this.spawnPoint(first ? 36 : 38);
    Object.assign(p, { form: 'hero', boss: null, alive: true, x, y: y + 0.05, z, vx: 0, vy: 0, vz: 0, hp: HERO.hp, energy: HERO.energy,
      yaw: Math.atan2(-x, -z), hook: null, mount: null, grabbed: null, floatT: 0, stunT: 0, poisonT: 0, invT: first ? 0 : 2, shield: false,
      act: first ? 'idle' : 'stand', actT: this.time });
  }
  // ------------------------------------------------------------------ chefões
  makeBoss(type, x, z, { ctrl = null, hpMul = 1, temp = false } = {}) {
    const D = BOSSES[type];
    const n = Math.max(1, this.players.filter((p) => p.alive || p.form === 'boss').length);
    const maxHp = Math.round((D.hp + D.hpPerPlayer * Math.max(0, n - 2)) * BOSS_HP_MUL * hpMul * (this.mode === 'titas' ? 0.6 : this.mode === 'duelo' ? 0.8 : 1));
    const y = Math.max(0, this.world.heightAt(x, z));
    const b = {
      e: this.eid++, type, ctrl, wild: ctrl == null, temp, x, y, z, vx: 0, vy: 0, vz: 0, yaw: Math.atan2(-x, -z) || 0,
      hp: maxHp, maxHp, parts: D.parts.map((pt) => ({ id: pt.id, hp: pt.hp * PART_HP_MUL, max: pt.hp * PART_HP_MUL, broken: false })),
      cds: [2, 3, 4], basicCd: 0.5, basicIdx: 0, cast: null, act: 'roar', actT: this.time, flying: false, burrowed: false, burrowT: 0,
      stunT: 0, buffT: 0, scale: 1, shakeCd: 0, dashCd: 0, dashT: 0, onGround: true, down: false, downT: 0, hits: new Map(),
      leap: null, charge: null, grab: null, beam: null, breath: null, evolved: false, mountedT: 0, born: this.time, input: blankInput(), brain: {},
    };
    this.bosses.push(b);
    this.fx.push({ t: 'bossSpawn', e: b.e, ty: type, x, y, z });
    return b;
  }
  partDef(b, id) { return BOSSES[b.type].parts.find((p) => p.id === id); }
  partBroken(b, id) { const s = b.parts.find((p) => p.id === id); return !!(s && s.broken); }
  /** tag desativada (parte de efeito 'disable' quebrada). Para 'pinca', precisa das duas quebradas. */
  tagDisabled(b, tag) {
    if (!tag) return false;
    const D = BOSSES[b.type];
    const parts = D.parts.filter((p) => p.tag === tag && p.effect === 'disable');
    if (!parts.length) return false;
    return parts.every((p) => this.partBroken(b, p.id));
  }
  tagWeak(b, tag) { if (!tag) return false; return BOSSES[b.type].parts.some((p) => p.tag === tag && p.effect === 'weak' && this.partBroken(b, p.id)); }
  bossSpeed(b) {
    const D = BOSSES[b.type]; let s = b.flying ? D.flySpeed || D.speed : b.burrowed ? D.burrowSpeed || D.speed * 1.4 : D.speed;
    let slow = 0; for (const pt of D.parts) if (pt.effect === 'slow' && this.partBroken(b, pt.id)) slow++;
    s *= Math.max(0.42, Math.pow(0.62, slow));
    if (b.buffT > 0) s *= 1.3;
    if (b.type === 'tubarao' && this.water > b.y + 1) s *= 1.4;
    return s * BOSS_SPEED_MUL * (0.85 + 0.15 * b.scale);
  }
  bossDmgMul(b) { let m = b.hunt ? 1.5 : 1; if (b.buffT > 0) m *= 1.4; if (this.night) m *= 1.15; if (b.evolved) m *= 1.2; return m; }
  /** posição de mundo de um ponto local da criatura */
  local(b, lx, ly, lz) {
    const c = Math.cos(b.yaw), s = Math.sin(b.yaw), k = b.scale;
    return [b.x + (c * lx + s * lz) * k, b.y + ly * k, b.z + (-s * lx + c * lz) * k];
  }
  toLocal(b, x, y, z) {
    const c = Math.cos(b.yaw), s = Math.sin(b.yaw), k = b.scale, dx = x - b.x, dz = z - b.z;
    return [(c * dx - s * dz) / k, (y - b.y) / k, (s * dx + c * dz) / k];
  }
  bossCtrl(b) { return b.ctrl != null ? this.player(b.ctrl) : null; }
  // ------------------------------------------------------------------ início
  start() {
    if (this.started) return; this.started = true;
    const m = this.mode;
    const pick = (i) => (this.bossChoice !== 'aleatorio' && BOSSES[this.bossChoice] && i === 0 ? this.bossChoice : STEAL_POOL[(this.r.int(0, 99) + i * 3) % STEAL_POOL.length]);
    if (m === 'rouba') this.makeBoss(this.bossChoice !== 'aleatorio' && BOSSES[this.bossChoice] ? this.bossChoice : 'sentinela', 0, 0);
    else if (m === 'cacada') { const b = this.makeBoss(pick(0), 0, 0, { hpMul: 6 }); b.hunt = true; b.scale = 1.25; }
    else if (m === 'titas' || m === 'duelo') {
      const used = new Set();
      this.players.forEach((p, i) => {
        let t = this.bossChoice !== 'aleatorio' && BOSSES[this.bossChoice] && i === 0 ? this.bossChoice : STEAL_POOL[(i * 3 + this.r.int(0, 7)) % STEAL_POOL.length];
        while (used.has(t) && used.size < STEAL_POOL.length) t = STEAL_POOL[(STEAL_POOL.indexOf(t) + 1) % STEAL_POOL.length];
        used.add(t);
        const a = (i / this.players.length) * Math.PI * 2, d = m === 'duelo' ? 18 : 24;
        this.transform(p, t, Math.cos(a) * d, Math.sin(a) * d, { silent: true });
        this.duelScore[p.id] = 0;
      });
    } else if (m === 'sobrevivencia') { this.wave = 0; this.waveT = 3; }
    this.say('A partida começou!', 'start');
  }
  say(text, kind = 'info', extra = {}) { this.feed.push({ text, kind, t: this.time }); this.fx.push({ t: 'say', text, kind, ...extra }); if (this.feed.length > 12) this.feed.shift(); }
  // ------------------------------------------------------------------ passo
  step() {
    if (!this.started) this.start();
    const dt = TICK; this.time += dt; this.tick++;
    if (this.over) { this.stepPost(dt); return; }
    if (this.M.time) this.timeLeft = Math.max(0, this.M.time - this.time);
    // entradas
    for (const p of this.players) {
      p.press = p.pending; p.pending = {};
      if (p.bot) {
        const inp = p.form === 'boss' ? botBossInput(this, this.bossById(p.boss), p) : botHeroInput(this, p);
        if (inp) { p.input = { ...p.input, ...inp }; p.press = inp.press || {}; }
      }
    }
    for (const b of this.bosses) if (b.ctrl == null) { const inp = botBossInput(this, b, null); b.input = inp; b.press = inp.press || {}; }
    else { const c = this.player(b.ctrl); b.input = c ? c.input : blankInput(); b.press = c ? c.press : {}; }
    this.stepEvents(dt);
    for (const p of this.players) this.stepHero(p, dt);
    for (const b of this.bosses.slice()) this.stepBoss(b, dt);
    for (const m of this.minions.slice()) this.stepMinion(m, dt);
    this.stepProjs(dt); this.stepZones(dt);
    this.stepRules(dt);
  }
  stepPost(dt) { for (const p of this.players) { p.vx *= 0.8; p.vz *= 0.8; } }
  // ------------------------------------------------------------------ herói
  stepHero(p, dt) {
    if (p.form !== 'hero') return;
    if (!p.alive) {
      if (this.mode === 'sobrevivencia') return;
      p.respawnT -= dt; if (p.respawnT <= 0) this.spawnHero(p);
      return;
    }
    const I = p.input, P = p.press, W = this.world, g = p.giant;
    p.invT = Math.max(0, p.invT - dt); p.dashCd = Math.max(0, p.dashCd - dt); p.fireCd = Math.max(0, p.fireCd - dt);
    p.meleeCd = Math.max(0, p.meleeCd - dt); p.hookCd = Math.max(0, p.hookCd - dt); p.stunT = Math.max(0, p.stunT - dt);
    p.hurtT = Math.max(0, p.hurtT - dt);
    if (this.time - p.comboT > 0.75) p.combo = 0;
    if (p.poisonT > 0) { p.poisonT -= dt; this.damageHero(p, 40 * dt, { silent: true, by: p.lastHitBy }); if (!p.alive) return; }
    p.weapon = I.weapon ?? p.weapon;
    // agarrado por pinças
    if (p.grabbed) {
      const b = this.bossById(p.grabbed.boss);
      if (!b || b.down || this.tagDisabled(b, 'pinca')) { p.grabbed = null; }
      else {
        const [x, y, z] = this.local(b, 0, 3.4, 6.2); p.x = x; p.y = y - 0.8; p.z = z; p.vx = p.vy = p.vz = 0;
        if (P.dash && p.energy >= 15) { p.energy -= 15; p.grabbed.t -= 0.45; this.fx.push({ t: 'struggle', id: p.id }); }
        this.damageHero(p, p.grabbed.dps * dt, { silent: true, by: b.ctrl, boss: b.e });
        p.grabbed.t -= dt;
        if (p.grabbed.t <= 0 && p.alive) {
          p.grabbed = null; const f = [Math.sin(b.yaw), Math.cos(b.yaw)];
          p.vx = f[0] * 16; p.vz = f[1] * 16; p.vy = 11; p.act = 'hurtBig'; p.actT = this.time; p.invT = 0.4;
        }
        return;
      }
    }
    // energia
    if (p.shield) p.energy -= HERO.shieldDrain * dt; else p.energy += HERO.regen * dt;
    p.energy = clamp(p.energy, 0, HERO.energy);
    // montado na criatura
    if (p.mount) { this.stepMounted(p, dt); return; }
    const canAct = p.stunT <= 0;
    // mira
    const muzzle = [p.x, p.y + 1.15 * g, p.z];
    let ax = I.tx - muzzle[0], ay = I.ty - muzzle[1], az = I.tz - muzzle[2];
    const al = Math.hypot(ax, ay, az) || 1; ax /= al; ay /= al; az /= al;
    // escudo
    const wantShield = I.shield && p.energy > 1 && canAct && !p.hook;
    if (wantShield && !p.shield) p.shieldT = 0;
    p.shield = wantShield; if (p.shield) p.shieldT += dt;
    // movimento horizontal
    let speed = HERO.speed * (g > 1 ? 1.45 : 1);
    const inWater = this.water > p.y + 0.4;
    if (inWater) speed *= 0.62;
    if (p.shield) speed *= 0.45;
    // agachado: anda devagar e fica mais baixo (tiros e raios passam por cima mais fácil)
    p.crouch = !!I.crouch && p.onGround && canAct && !p.shield && !p.hook && p.dashT <= 0;
    if (p.crouch) speed *= 0.42;
    if (!canAct) speed = 0;
    let tx = I.mx * speed, tz = I.mz * speed;
    // impulso (esquiva)
    if (P.dash && canAct && p.dashCd <= 0 && p.energy >= HERO.dashEnergy) {
      p.energy -= HERO.dashEnergy; p.dashT = HERO.dashTime; p.dashCd = HERO.dashCd;
      let dx = I.mx, dz = I.mz; if (Math.hypot(dx, dz) < 0.2) { dx = -Math.sin(p.yaw); dz = -Math.cos(p.yaw); }
      const l = Math.hypot(dx, dz) || 1; p.dashDir = [dx / l, dz / l];
      const rel = angDiff(p.yaw, Math.atan2(dx, dz));
      p.act = Math.abs(rel) < 0.8 ? (p.onGround ? 'dF' : 'roll') : Math.abs(rel) > 2.3 ? 'dB' : rel > 0 ? 'dL' : 'dR'; p.actT = this.time;
      this.fx.push({ t: 'dash', id: p.id, x: p.x, y: p.y, z: p.z });
      if (p.hook) p.hook = null;
    }
    if (p.dashT > 0) { p.dashT -= dt; tx = p.dashDir[0] * HERO.dashSpeed * (g > 1 ? 1.3 : 1); tz = p.dashDir[1] * HERO.dashSpeed * (g > 1 ? 1.3 : 1); p.vy = Math.max(p.vy, -2); }
    const k = p.dashT > 0 ? 1 : p.onGround ? 1 - Math.exp(-16 * dt) : 1 - Math.exp(-4.5 * dt);
    if (!p.hook) { p.vx += (tx - p.vx) * k; p.vz += (tz - p.vz) * k; }
    // pulo e pulo duplo
    if (P.jump && canAct) {
      if (p.onGround || inWater) { p.vy = HERO.jump * (g > 1 ? 1.5 : 1) * (this.gravityMul < 1 ? 0.85 : 1); p.jumps = 1; p.onGround = false; p.act = 'jump'; p.actT = this.time; this.fx.push({ t: 'jump', id: p.id }); }
      else if (p.jumps < 2) { p.vy = HERO.jump2 * (g > 1 ? 1.4 : 1); p.jumps = 2; p.act = 'doubleJump'; p.actT = this.time; this.fx.push({ t: 'jump2', id: p.id, x: p.x, y: p.y, z: p.z }); }
      if (p.hook) { p.hook = null; p.vy = Math.max(p.vy, 10); }
    }
    // gancho (pinça com cabo da manopla)
    if (P.hook && canAct && p.hookCd <= 0 && p.energy >= HERO.hookEnergy) this.fireHook(p, muzzle, [ax, ay, az]);
    if (p.hook) this.stepHook(p, dt);
    if (p.mount) return;
    // flutuação (Inverter Gravidade)
    if (p.floatT > 0) {
      p.floatT -= dt; p.vy += (6 - p.vy) * (1 - Math.exp(-3 * dt));
      if (p.floatT <= 0) { p.vy = -28; p.slam = p.floatDmg || 120; p.slamBy = p.floatBy; }
    } else if (!p.hook) {
      let grav = HERO.gravity * this.gravityMul;
      p.vy -= grav * dt;
      if (inWater) { p.vy += 34 * dt; p.vy = clamp(p.vy, -4, 5); }
      p.vy = Math.max(p.vy, -45);
    }
    // ataques
    if (canAct && !p.shield) {
      const target = this.meleeTarget(p);
      if (P.melee || (I.attack && target && p.meleeCd <= 0)) this.heroMelee(p, target);
      else if (I.attack) this.heroFire(p, muzzle, [ax, ay, az]);
    }
    if (p.burst) this.stepBurst(p, muzzle, [ax, ay, az], dt);
    if (P.taunt && p.onGround) { p.act = 'taunt'; p.actT = this.time; }
    // orientação: mira quando atacando/escudo, senão direção do movimento
    const hv = Math.hypot(p.vx, p.vz);
    let wantYaw = p.yaw;
    if (I.attack || p.shield || this.time - p.actT < 0.5 && ['pistol', 'burst', 'bolt', 'plasma', 'jab', 'metal', 'upper'].includes(p.act)) wantYaw = Math.atan2(ax, az);
    else if (hv > 1 && p.dashT <= 0) wantYaw = Math.atan2(p.vx, p.vz);
    p.yaw += angDiff(p.yaw, wantYaw) * (1 - Math.exp(-14 * dt));
    // integração com colisão
    this.moveBody(p, HERO.radius * g, HERO.height * g, dt, g > 1 ? 2.2 : 1.05, g > 1);
    this.pushFromBosses(p);
    // queda no céu
    if (p.y < -18) this.killHero(p, null, 'caiu da ilha');
    if (p.slam && p.onGround) { this.damageHero(p, p.slam, { by: p.slamBy }); p.slam = 0; this.fx.push({ t: 'slam', x: p.x, y: p.y, z: p.z }); }
  }
  moveBody(e, r, h, dt, step, carve) {
    const W = this.world;
    const total = Math.max(Math.abs(e.vx), Math.abs(e.vy), Math.abs(e.vz)) * dt;
    const n = Math.max(1, Math.ceil(total / 0.4));
    const wasGround = e.onGround; e.onGround = false;
    for (let i = 0; i < n; i++) {
      const dx = (e.vx * dt) / n, dy = (e.vy * dt) / n, dz = (e.vz * dt) / n;
      for (const axis of [0, 2]) {
        const d = axis === 0 ? dx : dz; if (!d) continue;
        const nx = axis === 0 ? e.x + d : e.x, nz = axis === 2 ? e.z + d : e.z;
        if (!W.boxHits(nx - r, e.y + 0.02, nz - r, nx + r, e.y + h, nz + r)) { e.x = nx; e.z = nz; continue; }
        if (carve) { const rem = W.carveBox(nx - r, e.y + 1, nz - r, nx + r, e.y + h, nz + r); if (rem.length) this.fx.push({ t: 'debris', v: rem.slice(0, 40) }); }
        if ((wasGround || e.jumps === 0) && !W.boxHits(nx - r, e.y + step, nz - r, nx + r, e.y + step + h, nz + r)) {
          // degrau: sobe até o topo do bloco
          let ny = e.y; for (let s = 0; s < Math.ceil(step); s++) { if (!W.boxHits(nx - r, ny + 0.02, nz - r, nx + r, ny + h, nz + r)) break; ny = Math.floor(ny + 1.0001); }
          if (!W.boxHits(nx - r, ny + 0.02, nz - r, nx + r, ny + h, nz + r)) { e.x = nx; e.z = nz; e.y = ny; continue; }
        }
        if (axis === 0) e.vx = 0; else e.vz = 0;
      }
      if (dy) {
        const ny = e.y + dy;
        if (dy < 0) {
          if (W.boxHits(e.x - r, ny, e.z - r, e.x + r, ny + 0.05, e.z + r)) { e.y = Math.floor(ny) + 1; if (e.vy < -16 && e.form === 'hero') this.fx.push({ t: 'land', id: e.id, hard: e.vy < -24 }); e.vy = 0; e.onGround = true; e.jumps = 0; }
          else e.y = ny;
        } else {
          if (W.boxHits(e.x - r, ny + h - 0.05, e.z - r, e.x + r, ny + h, e.z + r)) e.vy = 0; else e.y = ny;
        }
      }
    }
    if (!e.onGround && e.vy <= 0 && W.boxHits(e.x - r, e.y - 0.06, e.z - r, e.x + r, e.y, e.z + r)) { e.onGround = true; e.jumps = 0; }
  }
  pushFromBosses(p) {
    for (const b of this.bosses) {
      if (b.burrowed || b.down) continue;
      for (const s of BOSSES[b.type].body) {
        const [cx, cy, cz] = this.local(b, s[0], s[1], s[2]); const R = s[3] * b.scale + HERO.radius * p.giant;
        const px = p.x - cx, py = p.y + 0.8 * p.giant - cy, pz = p.z - cz, d = Math.hypot(px, py, pz);
        if (d < R && d > 0.001) {
          const push = (R - d) / d;
          p.x += px * push; p.z += pz * push;
          if (py > R * 0.55) { p.y += py * push; if (p.vy < 0) { p.vy = 0; p.onGround = true; p.jumps = 0; } }
        }
      }
    }
  }
  fireHook(p, from, dir) {
    p.hookCd = HERO.hookCd; p.energy -= HERO.hookEnergy;
    const R = HERO.hookRange;
    // criaturas primeiro (pontos fracos), depois voxels
    let best = null;
    for (const b of this.bosses) {
      if (b.down || b.burrowed) continue;
      if (b.ctrl === p.id) continue;
      const hit = this.raySpheresBoss(b, from, dir, R);
      if (hit && (!best || hit.t < best.t)) best = { ...hit, b };
    }
    const vox = this.world.raycast(from[0], from[1], from[2], dir[0], dir[1], dir[2], R);
    if (best && (!vox || best.t < vox.t + 0.5)) {
      const part = best.part || this.nearestPart(best.b, best.x, best.y, best.z);
      const [lx, ly, lz] = this.toLocal(best.b, best.x, best.y, best.z);
      p.hook = { boss: best.b.e, part, lx, ly, lz, t: 0, x: best.x, y: best.y, z: best.z };
      p.act = p.onGround ? 'fire' : 'airhook'; p.actT = this.time;
      this.fx.push({ t: 'hook', id: p.id, x: best.x, y: best.y, z: best.z, boss: best.b.e });
    } else if (vox) {
      p.hook = { x: vox.x, y: vox.y, z: vox.z, t: 0 };
      p.act = p.onGround ? 'fire' : 'airhook'; p.actT = this.time;
      this.fx.push({ t: 'hook', id: p.id, x: vox.x, y: vox.y, z: vox.z });
    } else {
      this.fx.push({ t: 'hookMiss', id: p.id, x: from[0] + dir[0] * R, y: from[1] + dir[1] * R, z: from[2] + dir[2] * R });
      p.act = 'fire'; p.actT = this.time;
    }
  }
  stepHook(p, dt) {
    const h = p.hook; h.t += dt;
    if (h.boss) {
      const b = this.bossById(h.boss);
      if (!b || b.down || b.burrowed) { p.hook = null; return; }
      [h.x, h.y, h.z] = this.local(b, h.lx, h.ly, h.lz);
    }
    const dx = h.x - p.x, dy = h.y - (p.y + 0.9), dz = h.z - p.z, d = Math.hypot(dx, dy, dz);
    if (h.t < 0.12) { p.vx *= 0.8; p.vz *= 0.8; return; } // pinça voando
    if (d < 1.4 || h.t > 1.6) {
      if (h.boss && d < 2.2) { this.mount(p, h); }
      else { p.vy = Math.max(p.vy, 7); p.vx *= 0.5; p.vz *= 0.5; p.act = 'land'; p.actT = this.time; }
      p.hook = null; return;
    }
    const s = HERO.hookSpeed;
    p.vx = (dx / d) * s; p.vy = (dy / d) * s; p.vz = (dz / d) * s;
    if (h.t > 0.12 && p.act !== 'pull') { p.act = 'pull'; p.actT = this.time; }
  }
  mount(p, h) {
    const b = this.bossById(h.boss); if (!b) return;
    const pd = this.partDef(b, h.part) || BOSSES[b.type].parts[0];
    // ponto na superfície da parte, voltado para onde o gancho bateu
    let [lx, ly, lz] = [h.lx - pd.at[0], h.ly - pd.at[1], h.lz - pd.at[2]]; const l = Math.hypot(lx, ly, lz) || 1;
    const R = pd.r + 0.35;
    p.mount = { boss: b.e, part: pd.id, lx: pd.at[0] + (lx / l) * R, ly: pd.at[1] + (ly / l) * R - 0.9, lz: pd.at[2] + (lz / l) * R };
    p.vx = p.vy = p.vz = 0; p.act = 'lock'; p.actT = this.time; p.jumps = 0;
    this.fx.push({ t: 'mount', id: p.id, boss: b.e, part: pd.id });
    if (p.bot) p.brain.mountT = this.time;
  }
  stepMounted(p, dt) {
    const m = p.mount, b = this.bossById(m.boss), P = p.press, I = p.input;
    if (!b || b.down || b.burrowed || p.giant > 1) { this.dismount(p, 6); return; }
    const pt = b.parts.find((q) => q.id === m.part);
    [p.x, p.y, p.z] = this.local(b, m.lx, m.ly, m.lz);
    p.vx = p.vy = p.vz = 0; p.onGround = false;
    // olhar para a parte
    const [cx, , cz] = this.local(b, ...this.partDef(b, m.part).at);
    p.yaw = Math.atan2(cx - p.x, cz - p.z);
    if (P.jump) { this.dismount(p, 9); return; }
    if (P.hook && p.hookCd <= 0) { // pular para outra parte
      const muzzle = [p.x, p.y + 1.1, p.z]; let ax = I.tx - muzzle[0], ay = I.ty - muzzle[1], az = I.tz - muzzle[2]; const l = Math.hypot(ax, ay, az) || 1;
      p.mount = null; this.fireHook(p, muzzle, [ax / l, ay / l, az / l]); if (!p.hook) this.mount(p, { boss: b.e, part: m.part, lx: m.lx, ly: m.ly + 0.9, lz: m.lz });
      return;
    }
    if ((I.attack || P.melee) && p.meleeCd <= 0) {
      const step = p.combo % 3; const M = MELEE[step];
      p.combo++; p.comboT = this.time; p.meleeCd = M.cd + 0.05;
      p.act = step === 2 ? 'mountCombo' : 'mounted'; p.actT = this.time;
      const [hx, hy, hz] = this.local(b, ...this.partDef(b, m.part).at);
      this.damageBoss(b, M.dmg * 1.6 * p.giant, p, { x: hx, y: hy, z: hz, part: m.part });
      this.fx.push({ t: 'punch', id: p.id, x: hx, y: hy, z: hz, big: step === 2 });
    }
    if (pt && pt.broken && !p.bot) { /* parte quebrada: continua pendurado até pular */ }
  }
  dismount(p, up = 8) {
    const b = p.mount && this.bossById(p.mount.boss);
    p.mount = null; p.vy = up;
    if (b) { const dx = p.x - b.x, dz = p.z - b.z, l = Math.hypot(dx, dz) || 1; p.vx = (dx / l) * 8; p.vz = (dz / l) * 8; }
    p.act = 'release'; p.actT = this.time; p.hookCd = Math.max(p.hookCd, 0.6);
  }
  meleeTarget(p) {
    const R = HERO.meleeRange * p.giant; const fx = Math.sin(p.yaw), fz = Math.cos(p.yaw);
    let best = null, bd = Infinity;
    const consider = (o, x, y, z, rad) => {
      const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz) - rad;
      if (d > R || Math.abs(y - (p.y + 0.8)) > 2.6 + rad) return;
      if (d < bd) { bd = d; best = o; }
    };
    for (const q of this.players) if (q !== p && q.alive && q.form === 'hero' && this.enemies(p, q)) consider({ hero: q }, q.x, q.y + 0.8, q.z, 0.4);
    for (const m of this.minions) if (this.enemiesMinion(p, m)) consider({ minion: m }, m.x, m.y + 0.6, m.z, MINIONS[m.type].radius);
    for (const b of this.bosses) {
      if (b.down || b.burrowed || b.ctrl === p.id) continue;
      const D = BOSSES[b.type];
      for (const s of [...D.body.map((q) => ({ at: q, r: q[3] })), ...D.parts.map((q) => ({ at: q.at, r: q.r, id: q.id }))]) {
        const [x, y, z] = this.local(b, s.at[0], s.at[1], s.at[2]);
        if (y - s.r * b.scale > p.y + 3) continue;
        consider({ boss: b, part: s.id, x, y, z }, x, Math.min(y, p.y + 0.8), z, s.r * b.scale);
      }
    }
    return best;
  }
  heroMelee(p, target) {
    if (p.meleeCd > 0) return;
    const step = p.combo % 3, M = MELEE[step];
    p.combo++; p.comboT = this.time; p.meleeCd = M.cd; p.act = M.act; p.actT = this.time;
    const fx = Math.sin(p.yaw), fz = Math.cos(p.yaw), g = p.giant;
    if (target && !target.boss) { const o = target.hero || target.minion; p.yaw = Math.atan2(o.x - p.x, o.z - p.z); }
    const hx = p.x + Math.sin(p.yaw) * 1.3 * g, hy = p.y + 1.0 * g, hz = p.z + Math.cos(p.yaw) * 1.3 * g;
    const dmg = M.dmg * (g > 1 ? 2 : 1);
    if (target) {
      if (target.hero) this.damageHero(target.hero, dmg * 0.6, { by: p.id, from: [p.x, p.z], kb: M.kb || 5, launch: M.kb ? 6 : 2 });
      else if (target.minion) this.damageMinion(target.minion, dmg, p);
      else if (target.boss) this.damageBoss(target.boss, dmg, p, { x: target.x, y: target.y, z: target.z, part: target.part });
    }
    if (M.carve || g > 1) { const rem = this.world.explode(hx, hy, hz, (M.carve || 1) * g); if (rem.length) this.fx.push({ t: 'debris', v: rem.slice(0, 50) }); }
    this.fx.push({ t: 'punch', id: p.id, x: hx, y: hy, z: hz, big: step === 2, hit: !!target });
    p.vx += fx * 3; p.vz += fz * 3;
  }
  heroFire(p, muzzle, dir) {
    if (p.fireCd > 0) return;
    const Wp = WEAPONS[p.weapon] || WEAPONS[0];
    if (p.energy < Wp.energy) { if (p.weapon !== 0) { this.fx.push({ t: 'noEnergy', id: p.id }); p.fireCd = 0.3; } return; }
    p.energy -= Wp.energy; p.fireCd = Wp.cd;
    p.act = Wp.clip; p.actT = this.time;
    if (Wp.burst) { p.burst = { n: Wp.burst, t: 0 }; return; }
    this.shoot(p, muzzle, dir, Wp);
  }
  stepBurst(p, muzzle, dir, dt) {
    p.burst.t -= dt; if (p.burst.t > 0) return;
    const Wp = WEAPONS[1]; this.shoot(p, muzzle, dir, Wp, 0.025); p.burst.n--; p.burst.t = 0.1; if (p.burst.n <= 0) p.burst = null;
  }
  shoot(p, muzzle, dir, Wp, spread = 0) {
    let [dx, dy, dz] = dir;
    if (spread) { dx += (this.r() - 0.5) * spread; dy += (this.r() - 0.5) * spread; dz += (this.r() - 0.5) * spread; }
    const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l;
    const g = p.giant;
    const x = muzzle[0] + dx * 0.6, y = muzzle[1] + dy * 0.6, z = muzzle[2] + dz * 0.6;
    this.projs.push({ e: this.eid++, k: Wp.id, owner: p.id, team: p.team, x, y, z, vx: dx * Wp.speed, vy: dy * Wp.speed, vz: dz * Wp.speed,
      dmg: Wp.dmg * (g > 1 ? 2 : 1), aoe: (Wp.aoe || 0) * (g > 1 ? 1.5 : 1), carve: (Wp.carve || 0) * (g > 1 ? 1.5 : 1), pierce: !!Wp.pierce, grav: 0, life: Wp.range / Wp.speed, hit: [] });
    this.fx.push({ t: 'shot', id: p.id, k: Wp.id, x, y, z });
  }
  // ------------------------------------------------------------------ dano
  enemies(a, b) { // dois heróis
    if (a === b) return false;
    if (this.M.teams) return false;
    return true;
  }
  enemiesMinion(p, m) { // herói × lacaio
    if (!p.alive) return false;
    if (m.owner) { const b = this.bossById(m.owner); if (b && b.ctrl === p.id) return false; }
    return true;
  }
  damageHero(p, dmg, { by = null, boss = null, from = null, kb = 0, launch = 0, silent = false, stun = 0, unblockable = false } = {}) {
    if (!p.alive || p.form !== 'hero' || dmg <= 0) return 0;
    if ((p.invT > 0 || p.dashT > 0) && !silent) { this.fx.push({ t: 'dodge', id: p.id, x: p.x, y: p.y + 1, z: p.z }); return 0; }
    if (this.over) return 0;
    if (p.shield && from && !unblockable) {
      const ang = Math.atan2(from[0] - p.x, from[1] - p.z);
      if (Math.abs(angDiff(p.yaw, ang)) < 1.25) {
        if (p.shieldT < 0.25) { this.fx.push({ t: 'parry', id: p.id, x: p.x, y: p.y + 1, z: p.z }); p.act = 'guardParry'; p.actT = this.time; p.energy = Math.min(HERO.energy, p.energy + 15); return 0; }
        dmg *= 0.25; kb *= 0.3; launch = 0; p.energy -= dmg * 0.15; p.act = 'guardBlock'; p.actT = this.time;
        this.fx.push({ t: 'block', id: p.id, x: p.x, y: p.y + 1, z: p.z });
      }
    }
    if (p.giant > 1) dmg *= 0.6;
    p.hp -= dmg; if (by != null && by !== p.id) p.lastHitBy = by;
    if (from && (kb || launch)) {
      const dx = p.x - from[0], dz = p.z - from[1], l = Math.hypot(dx, dz) || 1;
      p.vx += (dx / l) * kb; p.vz += (dz / l) * kb; p.vy = Math.max(p.vy, launch); if (launch) p.onGround = false;
      if (p.mount && kb > 10) this.dismount(p, 5);
      if (p.hook && kb > 8) p.hook = null;
    }
    if (stun) p.stunT = Math.max(p.stunT, stun);
    if (!silent) {
      this.fx.push({ t: 'hit', x: p.x, y: p.y + 1.2 * p.giant, z: p.z, dmg: Math.round(dmg), id: p.id, hero: 1, by });
      if (dmg >= 25) { p.act = dmg > 140 || launch > 6 ? 'hurtBig' : 'hurt'; p.actT = this.time; p.hurtT = 0.25; }
    }
    if (p.hp <= 0) this.killHero(p, by, null, boss);
    return dmg;
  }
  killHero(p, by, reason, bossE) {
    if (!p.alive) return;
    p.alive = false; p.hp = 0; p.respawnT = HERO.respawn; p.deaths++; p.mount = null; p.hook = null; p.grabbed = null; p.shield = false;
    p.act = 'knockout'; p.actT = this.time; p.vx *= 0.3; p.vz *= 0.3;
    const killer = by != null ? this.player(by) : null;
    if (killer && killer !== p) {
      killer.kills++;
      this.addScore(killer, killer.form === 'boss' ? 25 : 20);
      this.say(`${killer.name} derrubou ${p.name}`, 'kill', { a: killer.id, b: p.id });
    } else if (reason) this.say(`${p.name} ${reason}`, 'kill', { b: p.id });
    else if (bossE) { const b = this.bossById(bossE); this.say(`${b ? BOSSES[b.type].name : 'A criatura'} derrubou ${p.name}`, 'kill', { b: p.id }); }
    this.fx.push({ t: 'death', id: p.id, x: p.x, y: p.y, z: p.z });
  }
  addScore(p, n) { if (!p) return; p.scoreF += n; p.score = Math.floor(p.scoreF); }
  /** dano numa criatura. info: {x,y,z} ponto do impacto; part: id já conhecido. */
  damageBoss(b, dmg, attacker, { x, y, z, part = null, splash = false } = {}) {
    if (b.down || dmg <= 0 || this.over) return 0;
    if (attacker && attacker.form === 'boss' && attacker.boss === b.e) return 0;
    if (b.burrowed) {
      // enterrada: só a barbatana do tubarão fica exposta
      if (!(b.type === 'tubarao' && !this.partBroken(b, 'barbatana'))) return 0;
      part = 'barbatana';
    }
    const D = BOSSES[b.type];
    if (!part && x !== undefined && !splash) part = this.partAt(b, x, y, z);
    let mul = 1;
    if (part) {
      const pd = this.partDef(b, part), st = b.parts.find((q) => q.id === part);
      if (pd && st) {
        mul = st.broken ? 1 : pd.weak;
        if (!st.broken) {
          st.hp -= dmg * mul;
          if (st.hp <= 0) this.breakPart(b, pd, st, attacker);
        }
      }
    }
    if (b.hunt) mul *= 1; // caçada: sem bônus extra
    const real = dmg * mul;
    b.hp -= real;
    if (attacker) {
      const h = b.hits.get(attacker.id) || { dmg: 0, t: 0 }; h.dmg += real; h.t = this.time; b.hits.set(attacker.id, h); b.lastBy = attacker.id;
      attacker.dmgBoss += real;
      if (attacker.form === 'hero') this.addScore(attacker, this.mode === 'cacada' ? real / 10 : real / 20);
    }
    this.fx.push({ t: 'hit', x: x ?? b.x, y: y ?? b.y + 5, z: z ?? b.z, dmg: Math.round(real), boss: b.e, crit: mul > 1.3 ? 1 : 0, part, by: attacker ? attacker.id : null });
    if (b.hp <= 0) this.defeatBoss(b, attacker);
    return real;
  }
  partAt(b, x, y, z) {
    const [lx, ly, lz] = this.toLocal(b, x, y, z);
    let best = null, bd = Infinity;
    for (const pd of BOSSES[b.type].parts) {
      const d = Math.hypot(lx - pd.at[0], ly - pd.at[1], lz - pd.at[2]) - pd.r;
      if (d < 0.9 && d < bd) { bd = d; best = pd.id; }
    }
    return best;
  }
  nearestPart(b, x, y, z) {
    const [lx, ly, lz] = this.toLocal(b, x, y, z); let best = BOSSES[b.type].parts[0].id, bd = Infinity;
    for (const pd of BOSSES[b.type].parts) { const d = Math.hypot(lx - pd.at[0], ly - pd.at[1], lz - pd.at[2]) - pd.r; if (d < bd) { bd = d; best = pd.id; } }
    return best;
  }
  breakPart(b, pd, st, attacker) {
    st.broken = true; st.hp = 0;
    const txt = { slow: 'velocidade reduzida', noFly: 'não pode mais voar', weak: 'habilidades enfraquecidas', disable: 'ataques perdidos', stun: 'atordoado!' }[pd.effect];
    this.say(`${pd.name} quebrou — ${txt}`, 'part', { boss: b.e, part: pd.id });
    this.fx.push({ t: 'partBreak', boss: b.e, part: pd.id, effect: pd.effect, ...xyz(this.local(b, ...pd.at)) });
    if (attacker) this.addScore(attacker, 30);
    if (pd.effect === 'stun') { b.stunT = 2.6; b.cast = null; b.beam = null; b.breath = null; }
    if (pd.effect === 'noFly' && b.flying) { b.flying = false; b.stunT = 1.6; b.fallDmg = 220; this.fx.push({ t: 'fallFromSky', boss: b.e }); }
    if (pd.effect === 'disable' && pd.tag === 'pinca' && b.grab && this.tagDisabled(b, 'pinca')) b.grab = null;
    if (pd.tag === 'mergulho' && b.burrowed) this.emerge(b, false);
    // quem estava pendurado naquela parte cai
    for (const p of this.players) if (p.mount && p.mount.boss === b.e && p.mount.part === pd.id) this.dismount(p, 10);
  }
  defeatBoss(b, attacker) {
    if (b.down) return;
    b.down = true; b.downT = 1.5; b.hp = 0; b.cast = null; b.beam = null; b.breath = null; b.grab = null; b.flying = false; b.burrowed = false;
    for (const p of this.players) { if (p.mount && p.mount.boss === b.e) this.dismount(p, 10); if (p.grabbed && p.grabbed.boss === b.e) p.grabbed = null; }
    // quem leva: último golpe de herói vivo; senão quem causou mais dano nos últimos 15 s
    let killer = attacker && attacker.form === 'hero' ? attacker : null;
    if (!killer) {
      let best = 0; for (const [id, h] of b.hits) { const q = this.player(id); if (q && q.form === 'hero' && this.time - h.t < 15 && h.dmg > best) { best = h.dmg; killer = q; } }
    }
    b.killer = killer ? killer.id : null; b.bossKiller = attacker && attacker.form === 'boss' ? attacker.id : null;
    this.fx.push({ t: 'bossDown', boss: b.e, x: b.x, y: b.y, z: b.z, by: b.killer });
    const ctrl = this.bossCtrl(b);
    this.say(`${BOSSES[b.type].name} caiu!` + (killer && (this.mode === 'rouba' || this.mode === 'titas' || b.temp) ? ` ${killer.name} vai roubar a forma!` : ''), 'down');
    if (ctrl) ctrl.act = 'eject';
  }
  resolveDown(b) {
    const m = this.mode, ctrl = this.bossCtrl(b), killer = b.killer != null ? this.player(b.killer) : null;
    this.bosses = this.bosses.filter((q) => q !== b);
    for (const mi of this.minions) if (mi.owner === b.e) mi.hp = 0;
    const eject = (p) => { if (!p) return; this.untransform(p, b.x, b.z); };
    if (m === 'cacada' && b.hunt) { eject(ctrl); this.endMatch('vitoria'); return; }
    if (m === 'sobrevivencia') { eject(ctrl); if (killer) this.addScore(killer, 150); return; }
    if (m === 'duelo') {
      const winner = b.bossKiller != null ? this.player(b.bossKiller) : this.players.find((p) => p !== ctrl);
      if (winner) { this.duelScore[winner.id] = (this.duelScore[winner.id] || 0) + 1; this.addScore(winner, 100); this.say(`${winner.name} vence a rodada! (${this.duelScore[winner.id]}/2)`, 'round'); }
      if (winner && this.duelScore[winner.id] >= 2) { if (ctrl) this.transform(ctrl, b.type, b.x, b.z, { silent: true }); this.endMatch(); return; }
      if (ctrl) { const nb = this.transform(ctrl, b.type, b.x, b.z, { silent: true }); nb.stunT = 1.5; }
      for (const q of this.bosses) { q.hp = q.maxHp; for (const s of q.parts) { s.hp = s.max; s.broken = false; } }
      return;
    }
    // rouba / titas / chefe extra
    if (killer && killer.alive && killer.form === 'hero') {
      eject(ctrl);
      let type = b.type;
      if (m === 'rouba' && !b.temp && this.bossChoice === 'aleatorio') { const pool = STEAL_POOL.filter((t) => t !== b.type); type = pool[this.r.int(0, pool.length - 1)]; }
      const nb = this.transform(killer, type, b.x, b.z);
      nb.temp = b.temp; nb.tempUntil = b.tempUntil;
      killer.steals++; this.addScore(killer, 100);
      this.say(`👑 ${killer.name} roubou a forma: ${BOSSES[type].name}!`, 'steal', { id: killer.id, ty: type });
      return;
    }
    if (b.bossKiller != null) { const bk = this.player(b.bossKiller); if (bk) { this.addScore(bk, 150); this.say(`${bk.name} derrubou um titã!`, 'kill'); } }
    eject(ctrl);
    if (b.temp) return;
    // ninguém levou: a criatura volta selvagem com parte da vida
    const nb = this.makeBoss(b.type, b.x, b.z, { hpMul: 0.6 }); nb.stunT = 1;
    if (m === 'rouba' && this.bosses.filter((q) => !q.temp).length > 1) this.bosses = this.bosses.filter((q) => q !== nb);
  }
  transform(p, type, x, z, { silent = false } = {}) {
    p.mount = null; p.hook = null; p.grabbed = null; p.shield = false; p.giant = 1;
    const b = this.makeBoss(type, x, z, { ctrl: p.id });
    b.yaw = p.yaw; p.form = 'boss'; p.boss = b.e; p.alive = true; p.hp = HERO.hp;
    b.stunT = silent ? 0 : 1.2; b.act = 'roar'; b.actT = this.time;
    if (!silent) {
      this.fx.push({ t: 'steal', id: p.id, boss: b.e, ty: type, x, y: b.y, z });
      // onda de choque da transformação
      for (const q of this.players) if (q !== p && q.alive && q.form === 'hero') { const d = Math.hypot(q.x - x, q.z - z); if (d < 12) this.damageHero(q, 0.01, { from: [x, z], kb: 18 * (1 - d / 12), launch: 8, silent: true }); }
    }
    return b;
  }
  untransform(p, x, z) {
    if (!p) return;
    p.form = 'hero'; p.boss = null; p.alive = true; p.hp = HERO.hp * 0.75; p.energy = HERO.energy; p.invT = 2.2;
    const h = this.world.heightAt(x, z);
    p.x = x; p.z = z; p.y = (h > 0 ? h : 8) + 4; p.vx = (this.r() - 0.5) * 16; p.vz = (this.r() - 0.5) * 16; p.vy = 12;
    p.act = 'escape'; p.actT = this.time; p.mount = null; p.hook = null;
  }
  // ------------------------------------------------------------------ criatura
  stepBoss(b, dt) {
    const D = BOSSES[b.type], W = this.world, I = b.input, P = b.press || {};
    if (b.down) { b.downT -= dt; b.vy -= 30 * dt; b.y = Math.max(W.heightAt(b.x, b.z) > -50 ? W.heightAt(b.x, b.z) : b.y, b.y + b.vy * dt); if (b.downT <= 0) this.resolveDown(b); return; }
    const ctrl = this.bossCtrl(b);
    if (ctrl) { ctrl.bossTime += dt; if (this.mode !== 'cacada' && this.mode !== 'sobrevivencia') this.addScore(ctrl, 10 * dt); ctrl.x = b.x; ctrl.y = b.y; ctrl.z = b.z; }
    if (b.temp && this.time >= b.tempUntil) { this.say(`${D.name} extra se desfez`, 'info'); const c = ctrl; this.bosses = this.bosses.filter((q) => q !== b); if (c) this.untransform(c, b.x, b.z); for (const p of this.players) if (p.mount && p.mount.boss === b.e) this.dismount(p); return; }
    for (let i = 0; i < 3; i++) b.cds[i] = Math.max(0, b.cds[i] - dt);
    b.basicCd = Math.max(0, b.basicCd - dt); b.shakeCd = Math.max(0, b.shakeCd - dt); b.dashCd = Math.max(0, b.dashCd - dt);
    b.stunT = Math.max(0, b.stunT - dt); b.buffT = Math.max(0, b.buffT - dt);
    const mounted = this.players.filter((p) => p.mount && p.mount.boss === b.e).length;
    b.mountedT = mounted ? b.mountedT + dt : 0;
    // lobo evolui à noite
    if (D.nightEvolve && this.night && !b.evolved) { b.evolved = true; b.scale = Math.max(b.scale, 1.28); b.hp = Math.min(b.maxHp, b.hp + b.maxHp * 0.15); this.say('🌕 O Lobo Lunar evoluiu sob o eclipse!', 'evolve'); this.fx.push({ t: 'evolve', boss: b.e }); }
    if (D.nightEvolve && !this.night && b.evolved && !b.howlEvolved) { b.evolved = false; b.scale = 1; }
    const free = b.stunT <= 0 && !b.leap && !b.charge;
    // ações (antes do movimento)
    if (free && !b.cast) {
      if (P.shake && b.shakeCd <= 0) this.startCast(b, { kind: 'shake', windup: 0.25, anim: 'shake' }, -2);
      else if (P.a1) this.tryAbility(b, 0); else if (P.a2) this.tryAbility(b, 1); else if (P.a3) this.tryAbility(b, 2);
      else if (I.attack && b.basicCd <= 0 && !b.burrowed) this.tryBasic(b);
      if (P.dash && b.dashCd <= 0 && !b.cast) { b.dashCd = 3; b.dashT = 0.3; this.fx.push({ t: 'bossDash', boss: b.e }); }
    }
    if (b.cast) this.stepCast(b, dt);
    if (b.beam) this.stepBeam(b, dt);
    if (b.breath) this.stepBreath(b, dt);
    if (b.grab) this.stepGrab(b, dt);
    if (b.burrowed) { b.burrowT -= dt; if (b.burrowT <= 0 || (P.a1 && b.burrowT < b.burrowDur - 0.4 && BOSSES[b.type].abilities[0].kind === 'burrow')) this.emerge(b, true); }
    // movimento
    const sp = this.bossSpeed(b) * (b.dashT > 0 ? 2.8 : 1);
    b.dashT = Math.max(0, b.dashT - dt);
    let tx = I.mx * sp, tz = I.mz * sp;
    if (!free || (b.cast && !b.cast.moving)) { tx *= b.cast && b.cast.kind !== 'shake' ? 0.25 : 0; tz *= b.cast && b.cast.kind !== 'shake' ? 0.25 : 0; }
    if (b.beam || b.breath) { tx *= 0.3; tz *= 0.3; }
    if (b.leap) this.stepLeap(b, dt);
    else if (b.charge) this.stepCharge(b, dt);
    else {
      const k = 1 - Math.exp(-6 * dt / D.mass);
      b.vx += (tx - b.vx) * k; b.vz += (tz - b.vz) * k;
      // orientação: para a mira quando atacando, senão para o movimento
      const aimYaw = Math.atan2(I.tx - b.x, I.tz - b.z);
      const hv = Math.hypot(b.vx, b.vz);
      let want = b.yaw;
      if (b.cast || b.beam || b.breath || I.attack) want = aimYaw; else if (hv > 0.8) want = Math.atan2(b.vx, b.vz);
      const turn = b.beam ? 1.1 : b.breath ? 1.6 : 5;
      b.yaw += clamp(angDiff(b.yaw, want), -turn * dt, turn * dt);
      b.x += b.vx * dt; b.z += b.vz * dt;
      // vertical
      const ground = this.bossGround(b);
      if (b.flying) {
        const top = I.jump || I.fly ? 30 : 15;
        const wantY = Math.max(ground + 4, Math.min(34, (b.flyY ?? ground + 14) + (I.jump ? 10 : P.dash ? -6 : 0) * dt));
        b.flyY = clamp(wantY, ground + 5, top + 4);
        b.vy = (b.flyY - b.y) * 3; b.y += b.vy * dt;
      } else if (b.burrowed) {
        b.y += ((ground - D.height * 0.7) - b.y) * (1 - Math.exp(-8 * dt));
      } else {
        if (P.jump && b.onGround && free && !b.cast) { b.vy = 11; b.onGround = false; this.fx.push({ t: 'bossJump', boss: b.e }); }
        b.vy -= 30 * Math.max(0.6, this.gravityMul) * dt; b.y += b.vy * dt;
        if (b.y <= ground) {
          if (b.vy < -14 || b.fallDmg) { this.bossLand(b, b.fallDmg ? 1.2 : 0.6); if (b.fallDmg) { this.damageBoss(b, b.fallDmg, null, { splash: true }); b.fallDmg = 0; } }
          b.y = ground; b.vy = 0; b.onGround = true;
        } else b.onGround = b.y - ground < 0.2;
      }
    }
    // limites da ilha
    const d = Math.hypot(b.x, b.z), lim = ARENA.EDGE_R - 8;
    if (d > lim) { b.x *= lim / d; b.z *= lim / d; }
    // destruição: a criatura atravessa o cenário
    if (!b.flying && !b.burrowed && (this.tick + b.e) % 3 === 0 && Math.hypot(b.vx, b.vz) > 0.6) this.bossCarve(b);
    // colisão entre criaturas
    for (const o of this.bosses) if (o !== b && !o.down) {
      const dx = b.x - o.x, dz = b.z - o.z, dd = Math.hypot(dx, dz), R = (D.radius * b.scale + BOSSES[o.type].radius * o.scale) * 0.9;
      if (dd < R && dd > 0.01 && !b.burrowed && !o.burrowed && Math.abs(b.y - o.y) < 6) { const push = (R - dd) / dd * 0.5; b.x += dx * push; b.z += dz * push; }
    }
  }
  bossGround(b) {
    const W = this.world, R = BOSSES[b.type].radius * b.scale * 0.55;
    let g = -Infinity;
    for (const [ox, oz] of [[0, 0], [R, 0], [-R, 0], [0, R], [0, -R]]) {
      const h = W.floorBelow(b.x + ox, b.y + 1.6, b.z + oz); if (h > g) g = h;
    }
    if (g === -Infinity) g = 1;
    return g;
  }
  bossCarve(b) {
    const D = BOSSES[b.type], R = D.radius * b.scale * 0.85, f = [Math.sin(b.yaw), Math.cos(b.yaw)];
    const cx = b.x + f[0] * R * 0.5, cz = b.z + f[1] * R * 0.5;
    const rem = this.world.carveBox(cx - R, b.y + 1.1, cz - R, cx + R, b.y + D.height * b.scale * 0.9, cz + R);
    if (rem.length) this.fx.push({ t: 'debris', v: rem.slice(0, 60), boss: b.e });
  }
  bossLand(b, k) {
    const R = 7 * k * b.scale;
    this.fx.push({ t: 'quake', x: b.x, y: b.y, z: b.z, r: R });
    for (const p of this.players) if (p.alive && p.form === 'hero' && p.onGround && !p.mount && this.bossHostileTo(b, p)) { const d = Math.hypot(p.x - b.x, p.z - b.z); if (d < R) this.damageHero(p, 60 * k, { by: b.ctrl, boss: b.e, from: [b.x, b.z], kb: 8, launch: 6 }); }
  }
  bossHostileTo(b, p) {
    if (b.ctrl === p.id) return false;
    return true;
  }
  tryBasic(b) {
    const D = BOSSES[b.type];
    const opts = D.basic.filter((v) => !this.tagDisabled(b, v.tag));
    if (!opts.length) return;
    const v = opts[b.basicIdx % opts.length]; b.basicIdx++;
    b.basicCd = v.cd / (b.buffT > 0 ? 1.25 : 1);
    this.startCast(b, { ...v, basic: true }, -1);
  }
  tryAbility(b, i) {
    const A = BOSSES[b.type].abilities[i];
    if (!A || b.cds[i] > 0) return false;
    if (this.tagDisabled(b, A.tag)) { this.fx.push({ t: 'denied', boss: b.e, i }); return false; }
    if (A.needs && A.needs.some((id) => this.partBroken(b, id))) { this.fx.push({ t: 'denied', boss: b.e, i }); return false; }
    if (b.burrowed && A.kind !== 'burrow' && A.kind !== 'lunge') return false;
    const weak = this.tagWeak(b, A.tag);
    b.cds[i] = A.cd * (weak ? 1.5 : 1);
    if (A.kind === 'burrow' && b.burrowed) { this.emerge(b, true); return true; }
    if (A.kind === 'fly') { b.cds[i] = A.cd; b.flying = !b.flying; b.flyY = b.y + 12; this.fx.push({ t: b.flying ? 'takeoff' : 'landing', boss: b.e }); b.act = 'fly'; b.actT = this.time; if (!b.flying) b.fallDmg = 0; return true; }
    this.startCast(b, { ...A, weak }, i);
    return true;
  }
  startCast(b, A, i) {
    const I = b.input;
    let tx = I.tx, tz = I.tz;
    if (A.range) { const dx = tx - b.x, dz = tz - b.z, d = Math.hypot(dx, dz); if (d > A.range) { tx = b.x + dx / d * A.range; tz = b.z + dz / d * A.range; } }
    const ty = this.world.heightAt(tx, tz);
    b.cast = { ...A, i, t: 0, tx, ty: ty > -50 ? ty : b.y, tz };
    b.act = A.anim || 'roar'; b.actT = this.time;
    this.fx.push({ t: 'warn', boss: b.e, k: A.kind, i, x: b.x, z: b.z, tx, tz, yaw: b.yaw, r: (A.r || A.range || A.len || 6) * b.scale, len: A.len, arc: A.arc, back: A.back, dur: A.windup, basic: A.basic ? 1 : 0, sweep: A.sweep ? 1 : 0 });
  }
  stepCast(b, dt) {
    const c = b.cast; c.t += dt;
    if (c.t < c.windup) return;
    b.cast = null;
    const mul = this.bossDmgMul(b) * (c.weak ? 0.5 : 1);
    const fx = Math.sin(b.yaw), fz = Math.cos(b.yaw), D = BOSSES[b.type], s = b.scale;
    switch (c.kind) {
      case 'shake': {
        b.shakeCd = 5; let n = 0;
        for (const p of this.players) if (p.mount && p.mount.boss === b.e) {
          n++; this.dismount(p, 13); const dx = p.x - b.x, dz = p.z - b.z, l = Math.hypot(dx, dz) || 1; p.vx = dx / l * 15; p.vz = dz / l * 15;
          p.act = 'escape'; p.actT = this.time; this.damageHero(p, 50, { by: b.ctrl, boss: b.e, silent: false, unblockable: true });
          p.hookCd = 1.8;
        }
        this.fx.push({ t: 'shake', boss: b.e, n }); break;
      }
      case 'swipe': {
        const dirYaw = c.back ? b.yaw + Math.PI : b.yaw;
        this.hitArc(b, b.x, b.z, dirYaw, c.range * s, c.arc, c.dmg * mul, c.kb, 5, { poison: c.poison });
        const hx = b.x + Math.sin(dirYaw) * c.range * 0.6 * s, hz = b.z + Math.cos(dirYaw) * c.range * 0.6 * s;
        const rem = this.world.explode(hx, b.y + 2.5 * s, hz, 1.9 * s, { keepGround: 2 }); if (rem.length) this.fx.push({ t: 'debris', v: rem.slice(0, 40) });
        this.fx.push({ t: 'swipe', boss: b.e, x: hx, y: b.y + 2, z: hz, back: c.back ? 1 : 0 });
        break;
      }
      case 'stomp': {
        const off = c.sweep ? 0 : 2.5 * s, cx = b.x + fx * off, cz = b.z + fz * off;
        this.hitRadius(b, cx, b.y, cz, c.r * s, c.dmg * mul, c.kb, 9, { minR: c.sweep ? 2 : 0 });
        if (c.carve) { const rem = this.world.explode(cx, b.y, cz, c.carve * s, { keepGround: 2 }); if (rem.length) this.fx.push({ t: 'debris', v: rem.slice(0, 80) }); }
        this.fx.push({ t: c.sweep ? 'tailSpin' : 'quake', boss: b.e, x: cx, y: b.y, z: cz, r: c.r * s });
        if (c.bombs) for (let k = 0; k < c.bombs; k++) {
          const a = this.r() * Math.PI * 2, sp = 6 + this.r() * 9;
          this.projs.push({ e: this.eid++, k: 'lava', owner: b.ctrl, boss: b.e, x: b.x, y: b.y + 9 * s, z: b.z, vx: Math.cos(a) * sp, vy: 14 + this.r() * 6, vz: Math.sin(a) * sp, dmg: 90 * mul, aoe: 3, carve: 1.6, grav: 26, life: 4, hit: [] });
        }
        break;
      }
      case 'throw': {
        if (c.rip) { const rem = this.world.explode(b.x + fx * 4 * s, b.y + 1.5, b.z + fz * 4 * s, 2.4 * s, { keepGround: 2 }); if (rem.length) this.fx.push({ t: 'debris', v: rem.slice(0, 50) }); }
        const [ox, oy, oz] = this.local(b, 2.5, D.height * 0.85, 1.5);
        const dx = c.tx - ox, dz = c.tz - oz, dist = Math.hypot(dx, dz) || 1, T = Math.max(0.5, dist / c.speed), g = 22;
        this.projs.push({ e: this.eid++, k: c.big ? 'predio' : 'rocha', owner: b.ctrl, boss: b.e, x: ox, y: oy, z: oz, vx: dx / T, vy: (c.ty + 0.5 - oy) / T + 0.5 * g * T, vz: dz / T, dmg: c.dmg * mul, aoe: c.aoe * s, carve: c.carve * s, grav: g, life: T + 2, hit: [] });
        break;
      }
      case 'beam': b.beam = { t: 0, dur: c.dur, dps: (c.dmg * mul) / c.dur, len: c.len * s, width: c.width * s, carveT: 0 }; break;
      case 'breath': b.breath = { t: 0, dur: c.dur, dps: (c.dmg * mul) / c.dur, len: c.len * s, arc: c.arc, carveT: 0 }; break;
      case 'storm': this.zones.push({ e: this.eid++, k: 'storm', boss: b.e, owner: b.ctrl, x: c.tx, y: c.ty, z: c.tz, r: c.r, t: 0, dur: c.dur, n: c.strikes, every: c.dur / c.strikes, next: 0.2, dmg: c.dmg * mul }); break;
      case 'burrow': b.burrowed = true; b.burrowDur = c.dur; b.burrowT = c.dur; b.emergeDef = c.emerge; b.emergeMul = mul; b.cast = null; this.fx.push({ t: 'burrow', boss: b.e, x: b.x, y: b.y, z: b.z }); for (const p of this.players) if (p.mount && p.mount.boss === b.e) this.dismount(p, 8); break;
      case 'lunge': {
        const wasUnder = b.burrowed; if (wasUnder) this.emerge(b, false);
        b.charge = { t: 0, dur: 0.32, speed: (c.dist * s) / 0.32, hitR: c.r * s, dmg: c.dmg * mul * (wasUnder ? 1.25 : 1), kb: 8, launch: c.launch, hit: new Set(), end: 'bite' };
        break;
      }
      case 'wave': {
        for (let k = 0; k < c.count; k++) {
          const a = b.yaw + (k - (c.count - 1) / 2) * (c.spread / Math.max(1, c.count - 1)) * 2;
          this.projs.push({ e: this.eid++, k: 'sombra', owner: b.ctrl, boss: b.e, x: b.x + Math.sin(a) * 4 * s, y: b.y + 1.2, z: b.z + Math.cos(a) * 4 * s, vx: Math.sin(a) * c.speed, vy: 0, vz: Math.cos(a) * c.speed, dmg: c.dmg * mul, aoe: 2.2, carve: c.carve, grav: 0, life: 1.6, hit: [], ground: true, pierce: true });
        }
        break;
      }
      case 'gravity': {
        this.fx.push({ t: 'gravityWave', boss: b.e, x: b.x, y: b.y, z: b.z, r: c.r * s });
        for (const p of this.players) if (p.alive && p.form === 'hero' && !p.mount && this.bossHostileTo(b, p) && Math.hypot(p.x - b.x, p.z - b.z) < c.r * s) {
          if (p.dashT > 0 || p.invT > 0) continue;
          p.floatT = c.dur; p.floatDmg = c.dmg * mul; p.floatBy = b.ctrl; p.vy = 8; p.onGround = false; p.hook = null;
        }
        break;
      }
      case 'blackhole': this.zones.push({ e: this.eid++, k: 'buraco', boss: b.e, owner: b.ctrl, x: c.tx, y: c.ty + 2.5, z: c.tz, r: c.r * (c.weak ? 0.7 : 1), t: 0, dur: c.dur, pull: c.pull * (c.weak ? 0.6 : 1), dps: (c.dmg * mul) / c.dur * 2.2, carveT: 0 }); break;
      case 'charge': b.charge = { t: 0, dur: (c.dist * s) / c.speed, speed: c.speed, hitR: D.radius * s + 1, dmg: c.dmg * mul, kb: c.kb, launch: 9, hit: new Set(), carve: true }; this.fx.push({ t: 'charge', boss: b.e }); break;
      case 'grab': {
        let best = null, bd = c.range * s + D.radius * s;
        for (const p of this.players) {
          if (!p.alive || p.form !== 'hero' || p.mount || !this.bossHostileTo(b, p) || p.invT > 0 || p.dashT > 0) continue;
          const dx = p.x - b.x, dz = p.z - b.z, d = Math.hypot(dx, dz);
          if (d < bd && Math.abs(angDiff(b.yaw, Math.atan2(dx, dz))) < 0.8 && Math.abs(p.y - b.y) < 5) { bd = d; best = p; }
        }
        if (best) { best.grabbed = { boss: b.e, t: c.dur, dps: (c.dmg * mul) / c.dur }; best.hook = null; best.shield = false; best.act = 'gripped'; best.actT = this.time; b.grab = { id: best.id }; this.fx.push({ t: 'grab', boss: b.e, id: best.id }); }
        else this.fx.push({ t: 'whiff', boss: b.e });
        break;
      }
      case 'spray': {
        const [ox, oy, oz] = this.local(b, 0, D.height * 0.95, -2);
        for (let k = 0; k < c.count; k++) {
          const tx = c.tx + (this.r() - 0.5) * 9, tz = c.tz + (this.r() - 0.5) * 9, dx = tx - ox, dz = tz - oz, dist = Math.hypot(dx, dz) || 1, T = Math.max(0.45, dist / c.speed), g = 22;
          const ty = this.world.heightAt(tx, tz);
          this.projs.push({ e: this.eid++, k: 'veneno', owner: b.ctrl, boss: b.e, x: ox, y: oy, z: oz, vx: dx / T, vy: ((ty > -50 ? ty : b.y) - oy) / T + 0.5 * g * T, vz: dz / T, dmg: 30 * mul, aoe: 2, carve: 0, grav: g, life: T + 2, hit: [], poisonZone: { r: c.r, dur: c.dur, dps: c.dmg * mul } });
        }
        break;
      }
      case 'summon': {
        const n = c.count + (this.night ? 1 : 0), alive = this.minions.filter((m) => m.owner === b.e).length;
        for (let k = 0; k < Math.min(n, 7 - alive); k++) { const a = b.yaw + Math.PI + (k - 1) * 0.8; this.spawnMinion('lobinho', b.x + Math.sin(a) * 6, b.z + Math.cos(a) * 6, b.e); }
        this.fx.push({ t: 'howl', boss: b.e }); break;
      }
      case 'howl': {
        b.buffT = c.dur * (c.weak ? 0.5 : 1); this.fx.push({ t: 'howl', boss: b.e, buff: 1 });
        if (this.night && D.nightEvolve) { b.evolved = true; b.howlEvolved = true; b.scale = Math.min(1.45, b.scale + 0.12); b.hp = Math.min(b.maxHp, b.hp + b.maxHp * 0.12); this.fx.push({ t: 'evolve', boss: b.e }); }
        break;
      }
      case 'leap': {
        const dx = c.tx - b.x, dz = c.tz - b.z, T = 0.85;
        b.leap = { t: 0, T, sx: b.x, sz: b.z, sy: b.y, tx: c.tx, tz: c.tz, ty: c.ty, h: 9 + Math.hypot(dx, dz) * 0.25, dmg: c.dmg * mul, r: c.r * s, kb: c.kb, carve: c.carve * s };
        for (const p of this.players) if (p.mount && p.mount.boss === b.e && this.r() < 0.5) this.dismount(p, 10);
        break;
      }
      case 'devour': {
        const [mx, my, mz] = this.local(b, 0, Math.min(3, D.height * 0.3), D.radius + 2.5);
        const rem = this.world.explode(mx, my, mz, c.r * s * 0.75, { keepGround: 2 });
        let heal = rem.length * 5;
        this.hitRadius(b, mx, my, mz, c.r * s * 0.8, c.dmg * mul, 6, 7);
        for (const m of this.minions) if (m.owner !== b.e && Math.hypot(m.x - mx, m.z - mz) < c.r * s) { m.hp = 0; heal += 80; }
        heal = Math.min(450, heal) * (c.weak ? 0.5 : 1);
        b.hp = Math.min(b.maxHp, b.hp + heal);
        if (D.grows) b.scale = Math.min(1.5, b.scale + rem.length / 600);
        this.fx.push({ t: 'devour', boss: b.e, x: mx, y: my, z: mz, n: rem.length, heal: Math.round(heal) });
        if (rem.length) this.fx.push({ t: 'debris', v: rem.slice(0, 60), suck: b.e });
        break;
      }
      case 'roar': {
        this.hitArc(b, b.x, b.z, b.yaw, c.len * s, c.arc, c.dmg * mul, c.kb, 7, { stun: c.stun });
        this.fx.push({ t: 'roar', boss: b.e }); break;
      }
    }
  }
  hitArc(b, x, z, yaw, range, arc, dmg, kb, launch, extra = {}) {
    const D = BOSSES[b.type];
    for (const p of this.players) {
      if (!p.alive || p.form !== 'hero' || p.mount || !this.bossHostileTo(b, p)) continue;
      const dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz);
      if (d > range + 0.5 || p.y > b.y + D.height * b.scale || p.y < b.y - 3) continue;
      if (Math.abs(angDiff(yaw, Math.atan2(dx, dz))) > arc && d > D.radius * b.scale * 0.6) continue;
      this.damageHero(p, dmg, { by: b.ctrl, boss: b.e, from: [b.x, b.z], kb, launch, stun: extra.stun });
      if (extra.poison) p.poisonT = Math.max(p.poisonT, 2.5);
    }
    for (const m of this.minions) if (m.owner !== b.e) { const dx = m.x - x, dz = m.z - z; if (Math.hypot(dx, dz) < range && Math.abs(angDiff(yaw, Math.atan2(dx, dz))) < arc) this.damageMinion(m, dmg, this.bossCtrl(b)); }
    this.hitOtherBosses(b, (o, ox, oz) => { const dx = ox - x, dz = oz - z, d = Math.hypot(dx, dz) - BOSSES[o.type].radius * o.scale; return d < range && Math.abs(angDiff(yaw, Math.atan2(dx, dz))) < arc + 0.3; }, dmg * 0.8);
  }
  hitRadius(b, x, y, z, R, dmg, kb, launch, { minR = 0 } = {}) {
    for (const p of this.players) {
      if (!p.alive || p.form !== 'hero' || p.mount || !this.bossHostileTo(b, p)) continue;
      const d = Math.hypot(p.x - x, p.z - z); if (d > R || d < minR || Math.abs(p.y - y) > Math.max(4, R * 0.5)) continue;
      const f = d < R * 0.4 ? 1 : 1 - 0.5 * (d - R * 0.4) / (R * 0.6);
      this.damageHero(p, dmg * f, { by: b.ctrl, boss: b.e, from: [x, z], kb: kb * f, launch: launch * f });
    }
    for (const m of this.minions) if (m.owner !== b.e && Math.hypot(m.x - x, m.z - z) < R) this.damageMinion(m, dmg, this.bossCtrl(b));
    this.hitOtherBosses(b, (o, ox, oz) => Math.hypot(ox - x, oz - z) < R + BOSSES[o.type].radius * o.scale, dmg * 0.8);
  }
  hitOtherBosses(b, test, dmg) {
    if (this.mode === 'cacada' || this.mode === 'sobrevivencia') return;
    const attacker = this.bossCtrl(b);
    for (const o of this.bosses) if (o !== b && !o.down && test(o, o.x, o.z)) this.damageBoss(o, dmg, attacker, { x: o.x, y: o.y + 4, z: o.z, splash: true });
  }
  stepBeam(b, dt) {
    const B = b.beam; B.t += dt; if (B.t >= B.dur || b.stunT > 0) { b.beam = null; return; }
    const D = BOSSES[b.type];
    const [ox, oy, oz] = this.local(b, 0, D.height * 0.6, D.radius * 0.7);
    // mira: direção do rosto com inclinação até o ponto mirado
    const I = b.input, hd = Math.hypot(I.tx - ox, I.tz - oz) || 1;
    let pitch = Math.atan2(I.ty - oy, hd); pitch = clamp(pitch, -0.7, 0.15);
    const dx = Math.sin(b.yaw) * Math.cos(pitch), dy = Math.sin(pitch), dz = Math.cos(b.yaw) * Math.cos(pitch);
    const hit = this.world.raycast(ox, oy, oz, dx, dy, dz, B.len);
    const L = hit ? hit.t : B.len;
    B.ex = ox + dx * L; B.ey = oy + dy * L; B.ez = oz + dz * L; B.ox = ox; B.oy = oy; B.oz = oz;
    B.carveT -= dt;
    if (hit && B.carveT <= 0) { B.carveT = 0.1; const rem = this.world.explode(hit.x, hit.y, hit.z, 1.6 * b.scale); if (rem.length) this.fx.push({ t: 'debris', v: rem.slice(0, 20), hot: 1 }); }
    for (const p of this.players) {
      if (!p.alive || p.form !== 'hero' || !this.bossHostileTo(b, p) || p.mount) continue;
      if (segDist(ox, oy, oz, B.ex, B.ey, B.ez, p.x, p.y + (p.crouch ? 0.42 : 0.8), p.z) < B.width + (p.crouch ? 0.25 : 0.4)) this.damageHero(p, B.dps * dt, { by: b.ctrl, boss: b.e, from: [ox, oz], kb: 2, silent: (this.tick % 4) !== 0 });
    }
    for (const m of this.minions) if (m.owner !== b.e && segDist(ox, oy, oz, B.ex, B.ey, B.ez, m.x, m.y + 0.5, m.z) < B.width + 0.6) this.damageMinion(m, B.dps * dt * 2, this.bossCtrl(b));
    this.hitOtherBosses(b, (o) => segDist(ox, oy, oz, B.ex, B.ey, B.ez, o.x, o.y + 4, o.z) < BOSSES[o.type].radius * o.scale + B.width, B.dps * dt);
  }
  stepBreath(b, dt) {
    const B = b.breath; B.t += dt; if (B.t >= B.dur || b.stunT > 0) { b.breath = null; return; }
    const D = BOSSES[b.type];
    const [ox, oy, oz] = this.local(b, 0, D.height * 0.7, D.radius + 1.6);
    B.ox = ox; B.oy = oy; B.oz = oz;
    for (const p of this.players) {
      if (!p.alive || p.form !== 'hero' || !this.bossHostileTo(b, p) || p.mount) continue;
      const dx = p.x - ox, dz = p.z - oz, dy = p.y - oy, d = Math.hypot(dx, dy, dz);
      if (d > B.len) continue;
      const hd = Math.hypot(dx, dz);
      if (Math.abs(angDiff(b.yaw, Math.atan2(dx, dz))) > B.arc + 0.15 && hd > 2) continue;
      if (dy > 3 || (b.flying ? false : dy < -6)) continue;
      this.damageHero(p, B.dps * dt, { by: b.ctrl, boss: b.e, from: [ox, oz], kb: 1.5, silent: (this.tick % 4) !== 0 });
    }
    B.carveT -= dt;
    if (B.carveT <= 0) {
      B.carveT = 0.12; const a = b.yaw + (this.r() - 0.5) * B.arc * 2, d = 4 + this.r() * (B.len - 4);
      const x = ox + Math.sin(a) * d, z = oz + Math.cos(a) * d, h = this.world.heightAt(x, z);
      if (h > -50 && (b.flying || h > oy - 9)) { const rem = this.world.explode(x, h, z, 1.3, { keepGround: 2 }); if (rem.length) this.fx.push({ t: 'debris', v: rem.slice(0, 16), hot: 1 }); }
    }
    this.hitOtherBosses(b, (o) => { const dx = o.x - ox, dz = o.z - oz; return Math.hypot(dx, dz) < B.len + BOSSES[o.type].radius && Math.abs(angDiff(b.yaw, Math.atan2(dx, dz))) < B.arc + 0.3; }, B.dps * dt);
  }
  stepGrab(b, dt) {
    const p = this.player(b.grab.id);
    if (!p || !p.grabbed || p.grabbed.boss !== b.e) { b.grab = null; return; }
  }
  stepLeap(b, dt) {
    const L = b.leap; L.t += dt; const k = Math.min(1, L.t / L.T);
    b.x = L.sx + (L.tx - L.sx) * k; b.z = L.sz + (L.tz - L.sz) * k;
    b.y = L.sy + (L.ty - L.sy) * k + Math.sin(k * Math.PI) * L.h;
    b.yaw += angDiff(b.yaw, Math.atan2(L.tx - L.sx, L.tz - L.sz)) * 0.2;
    if (k >= 1) {
      b.leap = null; b.vy = 0; b.y = this.bossGround(b);
      this.hitRadius(b, b.x, b.y, b.z, L.r, L.dmg, L.kb, 10);
      if (L.carve) { const rem = this.world.explode(b.x, b.y, b.z, L.carve, { keepGround: 2 }); if (rem.length) this.fx.push({ t: 'debris', v: rem.slice(0, 80) }); }
      this.fx.push({ t: 'quake', boss: b.e, x: b.x, y: b.y, z: b.z, r: L.r });
    }
  }
  stepCharge(b, dt) {
    const C = b.charge; C.t += dt;
    const fx = Math.sin(b.yaw), fz = Math.cos(b.yaw);
    b.x += fx * C.speed * dt; b.z += fz * C.speed * dt; b.vx = fx * C.speed; b.vz = fz * C.speed;
    const g = this.bossGround(b); b.y += (g - b.y) * 0.5;
    if (C.carve || C.end) this.bossCarve(b);
    for (const p of this.players) {
      if (!p.alive || p.form !== 'hero' || p.mount || C.hit.has(p.id) || !this.bossHostileTo(b, p)) continue;
      if (Math.hypot(p.x - b.x, p.z - b.z) < C.hitR && Math.abs(p.y - b.y) < 6) { C.hit.add(p.id); this.damageHero(p, C.dmg, { by: b.ctrl, boss: b.e, from: [b.x - fx * 4, b.z - fz * 4], kb: C.kb, launch: C.launch }); }
    }
    this.hitOtherBosses(b, (o) => !C.hit.has('b' + o.e) && Math.hypot(o.x - b.x, o.z - b.z) < C.hitR + BOSSES[o.type].radius * o.scale && (C.hit.add('b' + o.e), true), C.dmg * 0.8);
    if (C.t >= C.dur) {
      b.charge = null; b.vx *= 0.3; b.vz *= 0.3;
      if (C.end === 'bite') { this.hitRadius(b, b.x + fx * 4, b.y, b.z + fz * 4, C.hitR, C.dmg, C.kb, C.launch); this.fx.push({ t: 'chomp', boss: b.e, x: b.x + fx * 4, y: b.y + 2, z: b.z + fz * 4 }); }
    }
  }
  emerge(b, attack) {
    if (!b.burrowed) return;
    b.burrowed = false; const E = b.emergeDef || { dmg: 150, r: 5, launch: 12 };
    b.y = this.bossGround(b);
    const ab = BOSSES[b.type].abilities.findIndex((a) => a.kind === 'burrow'); if (ab >= 0) b.cds[ab] = BOSSES[b.type].abilities[ab].cd;
    this.fx.push({ t: 'emerge', boss: b.e, x: b.x, y: b.y, z: b.z, r: E.r });
    const rem = this.world.explode(b.x, b.y, b.z, 3.4, { keepGround: 2 }); if (rem.length) this.fx.push({ t: 'debris', v: rem.slice(0, 60) });
    if (attack) this.hitRadius(b, b.x, b.y, b.z, E.r * b.scale, E.dmg * (b.emergeMul || 1), 6, E.launch);
    b.act = 'emerge'; b.actT = this.time;
  }
  raySpheresBoss(b, o, d, maxT) {
    const D = BOSSES[b.type]; let best = null;
    const test = (at, r, part) => {
      const [cx, cy, cz] = this.local(b, at[0], at[1], at[2]); const R = r * b.scale;
      const ox = o[0] - cx, oy = o[1] - cy, oz = o[2] - cz;
      const bq = ox * d[0] + oy * d[1] + oz * d[2], c = ox * ox + oy * oy + oz * oz - R * R, disc = bq * bq - c;
      if (disc < 0) return; const t = -bq - Math.sqrt(disc);
      if (t < 0 || t > maxT) return;
      if (!best || t < best.t) best = { t, x: o[0] + d[0] * t, y: o[1] + d[1] * t, z: o[2] + d[2] * t, part };
    };
    for (const pd of D.parts) test(pd.at, pd.r + 0.4, pd.id);
    for (const s of D.body) test(s, s[3], null);
    return best;
  }
  // ------------------------------------------------------------------ lacaios
  spawnMinion(type, x, z, owner = null) {
    const M = MINIONS[type], h = this.world.heightAt(x, z);
    const m = { e: this.eid++, type, owner, x, y: (h > -50 ? h : 8) + 0.5, z, vx: 0, vy: 0, vz: 0, yaw: 0, hp: M.hp * (owner ? 1 : 1 + this.wave * 0.08), maxHp: M.hp, cd: 1, act: 'run', actT: this.time, onGround: false, jumps: 0 };
    this.minions.push(m); this.fx.push({ t: 'minionSpawn', e: m.e, x: m.x, y: m.y, z: m.z });
    return m;
  }
  stepMinion(m, dt) {
    const M = MINIONS[m.type];
    if (m.hp <= 0) { this.minions = this.minions.filter((q) => q !== m); this.fx.push({ t: 'minionDie', e: m.e, x: m.x, y: m.y, z: m.z }); return; }
    m.cd = Math.max(0, m.cd - dt);
    // alvo: herói inimigo mais próximo
    let best = null, bd = 60;
    const ob = m.owner ? this.bossById(m.owner) : null;
    for (const p of this.players) { if (!p.alive || p.form !== 'hero' || (ob && ob.ctrl === p.id)) continue; const d = Math.hypot(p.x - m.x, p.z - m.z); if (d < bd) { bd = d; best = p; } }
    if (!best && ob) best = { x: ob.x + 5, z: ob.z + 5, y: ob.y, fake: true };
    let tx = 0, tz = 0;
    if (best) {
      const dx = best.x - m.x, dz = best.z - m.z, d = Math.hypot(dx, dz) || 1;
      m.yaw += angDiff(m.yaw, Math.atan2(dx, dz)) * 0.3;
      const want = M.ranged ? 9 : M.range * 0.8;
      if (d > want) { tx = dx / d * M.speed; tz = dz / d * M.speed; }
      if (!best.fake && m.cd <= 0) {
        if (M.ranged && d < 16) {
          m.cd = M.cd * 1.6; m.act = 'shoot'; m.actT = this.time;
          const dy = best.y + 0.8 - (m.y + 0.6);
          this.projs.push({ e: this.eid++, k: 'cristal', owner: null, minion: m.e, x: m.x, y: m.y + 0.6, z: m.z, vx: dx / d * 30, vy: dy / d * 30, vz: dz / d * 30, dmg: M.dmg, aoe: 0, carve: 0, grav: 0, life: 1, hit: [] });
        } else if (d < M.range + 0.5 && Math.abs(best.y - m.y) < 2) {
          m.cd = M.cd; m.act = 'bite'; m.actT = this.time;
          this.damageHero(best, M.dmg * (this.night ? 1.25 : 1), { by: ob ? ob.ctrl : null, from: [m.x, m.z], kb: 4, launch: 2 });
        }
      }
    }
    const k = 1 - Math.exp(-8 * dt); m.vx += (tx - m.vx) * k; m.vz += (tz - m.vz) * k;
    m.vy -= 26 * this.gravityMul * dt;
    if (m.onGround && Math.hypot(tx, tz) > 1 && this.world.boxHits(m.x + Math.sin(m.yaw) * 0.9 - 0.3, m.y + 1.1, m.z + Math.cos(m.yaw) * 0.9 - 0.3, m.x + Math.sin(m.yaw) * 0.9 + 0.3, m.y + 1.9, m.z + Math.cos(m.yaw) * 0.9 + 0.3)) m.vy = 9;
    this.moveBody(m, M.radius * 0.7, M.height, dt, 1.05, false);
    if (m.y < -15) m.hp = 0;
  }
  damageMinion(m, dmg, attacker) {
    if (m.hp <= 0) return;
    m.hp -= dmg; this.fx.push({ t: 'hit', x: m.x, y: m.y + 1, z: m.z, dmg: Math.round(dmg), minion: m.e, by: attacker ? attacker.id : null });
    if (m.hp <= 0 && attacker) { this.addScore(attacker, 8); attacker.kills += 0; }
  }
  // ------------------------------------------------------------------ projéteis
  stepProjs(dt) {
    const W = this.world;
    for (const pr of this.projs) {
      pr.life -= dt; if (pr.life <= 0) { if (pr.aoe && pr.k !== 'sombra') this.explodeProj(pr, pr.x, pr.y, pr.z); pr.dead = true; continue; }
      const sp = Math.hypot(pr.vx, pr.vy, pr.vz) * dt; const n = Math.max(1, Math.ceil(sp / 0.7));
      for (let i = 0; i < n && !pr.dead; i++) {
        pr.vy -= (pr.grav * dt) / n;
        pr.x += (pr.vx * dt) / n; pr.y += (pr.vy * dt) / n; pr.z += (pr.vz * dt) / n;
        if (pr.ground) { const h = W.heightAt(pr.x, pr.z); if (h > -50) pr.y += (h + 1 - pr.y) * 0.5; }
        // voxels
        if (W.solidAt(pr.x, pr.y, pr.z)) {
          if (pr.ground && W.solidAt(pr.x, pr.y + 1.2, pr.z) === false) { pr.y += 1; continue; }
          this.explodeProj(pr, pr.x, pr.y, pr.z, true); pr.dead = true; break;
        }
        if (pr.y < -20) { pr.dead = true; break; }
        // heróis
        for (const p of this.players) {
          if (!p.alive || p.form !== 'hero' || p.id === pr.owner || pr.hit.includes(p.id)) continue;
          if (pr.owner != null && pr.owner !== undefined && !pr.boss) { const o = this.player(pr.owner); if (o && (!this.enemies(o, p))) continue; }
          if (pr.boss) { const b = this.bossById(pr.boss); if (b && !this.bossHostileTo(b, p)) continue; }
          if (pr.k === 'meteoro') continue;
          const g = p.giant, dx = p.x - pr.x, dy = p.y + (p.crouch ? 0.42 : 0.8) * g - pr.y, dz = p.z - pr.z;
          if (dx * dx + dy * dy + dz * dz < ((p.crouch ? 0.46 : 0.62) * g + (pr.boss ? 0.6 : 0)) ** 2) {
            pr.hit.push(p.id);
            if (pr.aoe) { this.explodeProj(pr, pr.x, pr.y, pr.z); pr.dead = true; break; }
            const by = pr.owner != null ? pr.owner : null;
            this.damageHero(p, pr.boss ? pr.dmg : pr.minion ? pr.dmg : pr.dmg * 0.5, { by, from: [pr.x - pr.vx * 0.05, pr.z - pr.vz * 0.05], kb: 3, launch: 1, boss: pr.boss });
            if (!pr.pierce) { pr.dead = true; break; }
          }
        }
        if (pr.dead) break;
        // lacaios
        if (!pr.minion) for (const m of this.minions) {
          if (pr.hit.includes('m' + m.e) || (pr.boss && m.owner === pr.boss)) continue;
          const M = MINIONS[m.type], dx = m.x - pr.x, dy = m.y + M.height * 0.5 - pr.y, dz = m.z - pr.z;
          if (dx * dx + dy * dy + dz * dz < (M.radius + 0.3) ** 2) {
            pr.hit.push('m' + m.e);
            if (pr.aoe) { this.explodeProj(pr, pr.x, pr.y, pr.z); pr.dead = true; break; }
            this.damageMinion(m, pr.dmg, this.player(pr.owner));
            if (!pr.pierce) { pr.dead = true; break; }
          }
        }
        if (pr.dead) break;
        // criaturas
        for (const b of this.bosses) {
          if (b.down || pr.boss === b.e || pr.hit.includes('b' + b.e)) continue;
          if (pr.boss && (this.mode === 'cacada' || this.mode === 'sobrevivencia')) continue;
          const owner = pr.owner != null ? this.player(pr.owner) : null;
          if (owner && owner.form === 'boss' && owner.boss === b.e) continue;
          if (pr.minion && !pr.boss) continue;
          const D = BOSSES[b.type];
          if (Math.hypot(b.x - pr.x, b.y + D.height * 0.5 * b.scale - pr.y, b.z - pr.z) > D.height * b.scale + 4) continue;
          const hit = this.pointInBoss(b, pr.x, pr.y, pr.z);
          if (hit) {
            pr.hit.push('b' + b.e);
            if (pr.k === 'meteoro') { this.explodeProj(pr, pr.x, pr.y, pr.z, true); pr.dead = true; break; }
            if (pr.aoe) { this.explodeProj(pr, pr.x, pr.y, pr.z, false, b, hit.part); pr.dead = true; break; }
            this.damageBoss(b, pr.dmg, owner, { x: pr.x, y: pr.y, z: pr.z, part: hit.part });
            if (!pr.pierce) { pr.dead = true; break; }
          }
        }
      }
    }
    this.projs = this.projs.filter((p) => !p.dead);
  }
  pointInBoss(b, x, y, z) {
    const D = BOSSES[b.type];
    if (b.burrowed) { if (b.type !== 'tubarao') return null; const pd = D.parts[0]; const [cx, cy, cz] = this.local(b, ...pd.at); return Math.hypot(x - cx, y - cy, z - cz) < pd.r * b.scale + 0.5 ? { part: pd.id } : null; }
    const [lx, ly, lz] = this.toLocal(b, x, y, z);
    for (const pd of D.parts) if (Math.hypot(lx - pd.at[0], ly - pd.at[1], lz - pd.at[2]) < pd.r + 0.25) return { part: pd.id };
    for (const s of D.body) if (Math.hypot(lx - s[0], ly - s[1], lz - s[2]) < s[3]) return { part: null };
    return null;
  }
  explodeProj(pr, x, y, z, hitWall = false, directBoss = null, directPart = null) {
    const W = this.world;
    if (pr.carve) { const rem = W.explode(x, y, z, pr.carve, { keepGround: 1 }); if (rem.length) this.fx.push({ t: 'debris', v: rem.slice(0, pr.carve > 2 ? 70 : 25), hot: pr.k === 'lava' || pr.k === 'plasma' || pr.k === 'meteoro' ? 1 : 0 }); }
    this.fx.push({ t: 'boom', k: pr.k, x, y, z, r: pr.aoe || 0.6 });
    if (pr.poisonZone) this.zones.push({ e: this.eid++, k: 'veneno', boss: pr.boss, owner: pr.owner, x, y, z, r: pr.poisonZone.r, t: 0, dur: pr.poisonZone.dur, dps: pr.poisonZone.dps });
    if (!pr.aoe) return;
    const owner = pr.owner != null ? this.player(pr.owner) : null;
    const R = pr.aoe;
    for (const p of this.players) {
      if (!p.alive || p.form !== 'hero') continue;
      if (pr.k !== 'meteoro') {
        if (p.id === pr.owner) continue;
        if (pr.boss) { const b = this.bossById(pr.boss); if (b && !this.bossHostileTo(b, p)) continue; }
        else if (owner && !this.enemies(owner, p)) continue;
      }
      const d = Math.hypot(p.x - x, p.y + 0.8 - y, p.z - z); if (d > R) continue;
      const f = 1 - 0.6 * (d / R);
      this.damageHero(p, pr.dmg * f * (pr.boss || pr.k === 'meteoro' ? 1 : 0.5), { by: pr.owner, boss: pr.boss, from: [x, z], kb: 10 * f, launch: 7 * f });
    }
    for (const m of this.minions) if ((!pr.boss || m.owner !== pr.boss) && Math.hypot(m.x - x, m.y - y, m.z - z) < R + 0.5) this.damageMinion(m, pr.dmg, owner);
    for (const b of this.bosses) {
      if (b.down || b.e === pr.boss) continue;
      if (owner && owner.form === 'boss' && owner.boss === b.e) continue;
      if (pr.boss && (this.mode === 'cacada' || this.mode === 'sobrevivencia')) continue;
      if (b === directBoss) { this.damageBoss(b, pr.dmg, owner, { x, y, z, part: directPart }); continue; }
      // respingo: distância até a esfera mais próxima
      const [lx, ly, lz] = this.toLocal(b, x, y, z); let near = Infinity, part = null;
      for (const pd of BOSSES[b.type].parts) { const d = Math.hypot(lx - pd.at[0], ly - pd.at[1], lz - pd.at[2]) - pd.r; if (d < near) { near = d; part = pd.id; } }
      for (const s of BOSSES[b.type].body) { const d = Math.hypot(lx - s[0], ly - s[1], lz - s[2]) - s[3]; if (d < near - 0.3) { near = d; part = null; } }
      if (near * b.scale < R) this.damageBoss(b, pr.dmg * (1 - 0.5 * Math.max(0, near * b.scale) / R), owner, { x, y, z, part: near < 0.6 ? part : null, splash: near >= 0.6 });
    }
  }
  // ------------------------------------------------------------------ zonas
  stepZones(dt) {
    for (const z of this.zones) {
      z.t += dt; if (z.t >= z.dur) { z.dead = true; if (z.k === 'buraco') { const rem = this.world.explode(z.x, z.y, z.z, 3.2, { keepGround: 2 }); this.fx.push({ t: 'boom', k: 'buraco', x: z.x, y: z.y, z: z.z, r: 5 }); if (rem.length) this.fx.push({ t: 'debris', v: rem.slice(0, 40) }); } continue; }
      const b = z.boss ? this.bossById(z.boss) : null;
      const hostile = (p) => p.alive && p.form === 'hero' && (!b || this.bossHostileTo(b, p)) && p.id !== z.owner;
      if (z.k === 'storm') {
        z.next -= dt;
        if (z.next <= 0 && z.n > 0) {
          z.next = z.every; z.n--;
          // raios preferem guerreiros dentro da zona
          const inside = this.players.filter((p) => hostile(p) && Math.hypot(p.x - z.x, p.z - z.z) < z.r);
          let x, zz;
          if (inside.length && this.r() < 0.6) { const p = inside[this.r.int(0, inside.length - 1)]; x = p.x + (this.r() - 0.5) * 2; zz = p.z + (this.r() - 0.5) * 2; }
          else { const a = this.r() * Math.PI * 2, d = Math.sqrt(this.r()) * z.r; x = z.x + Math.cos(a) * d; zz = z.z + Math.sin(a) * d; }
          const h = this.world.heightAt(x, zz), y = h > -50 ? h : z.y;
          this.fx.push({ t: 'lightning', x, y, z: zz, delay: 0.35 });
          z.pending = z.pending || []; z.pending.push({ x, y, z: zz, t: 0.35 });
        }
        if (z.pending) for (const s of z.pending) {
          s.t -= dt; if (s.t > 0 || s.done) continue; s.done = true;
          for (const p of this.players) if (hostile(p) && Math.hypot(p.x - s.x, p.z - s.z) < 2.8) this.damageHero(p, z.dmg, { by: z.owner, boss: z.boss, from: [s.x, s.z], kb: 6, launch: 7, unblockable: true });
          for (const m of this.minions) if (m.owner !== z.boss && Math.hypot(m.x - s.x, m.z - s.z) < 2.8) this.damageMinion(m, z.dmg, null);
          const rem = this.world.explode(s.x, s.y, s.z, 1.6, { keepGround: 2 }); if (rem.length) this.fx.push({ t: 'debris', v: rem.slice(0, 20), hot: 1 });
        }
      } else if (z.k === 'buraco') {
        for (const p of this.players) {
          if (!hostile(p) || p.mount) continue;
          const dx = z.x - p.x, dy = z.y - (p.y + 0.8), dz = z.z - p.z, d = Math.hypot(dx, dy, dz);
          if (d > z.r * 1.7 || d < 0.01) continue;
          const f = z.pull * (1 - d / (z.r * 1.7)) + 4;
          p.vx += dx / d * f * dt * 3; p.vz += dz / d * f * dt * 3; p.vy += dy / d * f * dt * 2.5 + 20 * dt * this.gravityMul;
          p.hook = null; p.onGround = false;
          if (d < z.r * 0.55) this.damageHero(p, z.dps * dt, { by: z.owner, boss: z.boss, silent: (this.tick % 5) !== 0, unblockable: true });
        }
        for (const m of this.minions) if (m.owner !== z.boss) { const dx = z.x - m.x, dz = z.z - m.z, d = Math.hypot(dx, dz) || 1; if (d < z.r * 1.7) { m.vx += dx / d * z.pull * dt * 2; m.vz += dz / d * z.pull * dt * 2; if (d < z.r * 0.4) this.damageMinion(m, z.dps * dt, null); } }
        z.carveT = (z.carveT || 0) - dt;
        if (z.carveT <= 0) { z.carveT = 0.3; const rr = 1.5 + (z.t / z.dur) * 2.4; const rem = this.world.explode(z.x, z.y, z.z, rr, { keepGround: 2 }); if (rem.length) this.fx.push({ t: 'debris', v: rem.slice(0, 30), suckTo: [z.x, z.y, z.z] }); }
      } else if (z.k === 'veneno') {
        for (const p of this.players) if (hostile(p) && Math.hypot(p.x - z.x, p.z - z.z) < z.r && Math.abs(p.y - z.y) < 3) { this.damageHero(p, z.dps * dt, { by: z.owner, boss: z.boss, silent: true, unblockable: true }); p.poisonT = Math.max(p.poisonT, 0.6); }
      }
    }
    this.zones = this.zones.filter((z) => !z.dead);
  }
  // ------------------------------------------------------------------ eventos aleatórios
  stepEvents(dt) {
    const m = this.mode;
    if (this.eventsOn && (m === 'rouba' || m === 'titas' || m === 'cacada') && this.time >= this.nextEventAt && this.timeLeft > 20) {
      this.nextEventAt += 60;
      let pool = EVENT_IDS.filter((e) => !this.eventsDone.includes(e));
      if (m !== 'rouba') pool = pool.filter((e) => e !== 'doisChefes');
      if (!pool.length) pool = EVENT_IDS.slice();
      this.startEvent(pool[this.r.int(0, pool.length - 1)]);
    }
    const E = this.event;
    if (!E) { this.water = this.water > ARENA.GROUND - 2 ? this.water - 0.05 : -100; return; }
    E.t += dt;
    const k = E.t / E.dur;
    switch (E.id) {
      case 'meteoros':
        E.acc = (E.acc || 0) + dt;
        while (E.acc > 0.45) {
          E.acc -= 0.45;
          let x, z;
          const pl = this.players.filter((p) => p.alive);
          if (pl.length && this.r() < 0.5) { const p = pl[this.r.int(0, pl.length - 1)]; x = p.x + (this.r() - 0.5) * 14; z = p.z + (this.r() - 0.5) * 14; }
          else { const a = this.r() * Math.PI * 2, d = Math.sqrt(this.r()) * 48; x = Math.cos(a) * d; z = Math.sin(a) * d; }
          const sx = x - 18, sz = z - 8, sy = 70, h = Math.max(4, this.world.heightAt(x, z)), T = 1.6;
          this.projs.push({ e: this.eid++, k: 'meteoro', owner: null, x: sx, y: sy, z: sz, vx: (x - sx) / T, vy: (h - sy) / T, vz: (z - sz) / T, dmg: 170, aoe: 4.2, carve: 3.2, grav: 0, life: T + 0.5, hit: [] });
          this.fx.push({ t: 'warn', k: 'meteoro', tx: x, tz: z, r: 4.2, dur: T });
        }
        break;
      case 'gravidade': this.gravityMul = k < 0.95 ? 0.36 : 1; break;
      case 'enchente': {
        const top = ARENA.GROUND + 2.8, low = ARENA.GROUND - 1.5;
        const f = k < 0.25 ? k / 0.25 : k > 0.8 ? 1 - (k - 0.8) / 0.2 : 1;
        this.water = low + (top - low) * f;
        break;
      }
      case 'eclipse': this.night = k < 0.97; break;
      case 'doisChefes': break;
      case 'gigantes': for (const p of this.players) if (p.form === 'hero') { const want = k < 0.95 ? 3 : 1; if (p.giant !== want) { p.giant = want; if (want > 1 && p.mount) this.dismount(p); this.fx.push({ t: 'grow', id: p.id, big: want > 1 }); } } break;
    }
    if (E.t >= E.dur) this.endEvent();
  }
  startEvent(id) {
    this.event = { id, t: 0, dur: EVENTS[id].dur }; this.eventsDone.push(id);
    this.say(`${EVENTS[id].icon} Evento: ${EVENTS[id].name}!`, 'event', { ev: id });
    if (id === 'doisChefes') {
      const cur = this.bosses.map((b) => b.type), pool = STEAL_POOL.filter((t) => !cur.includes(t));
      const t = pool[this.r.int(0, pool.length - 1)] || 'sentinela';
      const a = this.r() * Math.PI * 2;
      const b = this.makeBoss(t, Math.cos(a) * 30, Math.sin(a) * 30, { hpMul: 0.7, temp: true }); b.tempUntil = this.time + EVENTS[id].dur;
    }
  }
  endEvent() {
    const id = this.event.id; this.event = null;
    this.gravityMul = 1; this.night = false;
    if (id === 'gigantes') for (const p of this.players) if (p.giant > 1) { p.giant = 1; this.fx.push({ t: 'grow', id: p.id, big: false }); }
    this.fx.push({ t: 'eventEnd', ev: id });
  }
  // ------------------------------------------------------------------ regras / fim
  stepRules(dt) {
    const m = this.mode;
    if (m === 'sobrevivencia') {
      const hostile = this.minions.length + this.bosses.length;
      if (hostile === 0) {
        this.waveT -= dt;
        if (this.waveT <= 0) this.nextWave();
      }
      if (this.players.length && this.players.every((p) => p.form === 'hero' && !p.alive)) this.endMatch('derrota');
      return;
    }
    if (m === 'rouba' && !this.bosses.some((b) => !b.temp) && !this.players.some((p) => p.form === 'boss')) {
      // segurança: sempre há uma criatura principal
      this.makeBoss('sentinela', 0, 0);
    }
    if (this.M.time && this.timeLeft <= 0) this.endMatch(m === 'cacada' ? 'derrota' : null);
  }
  nextWave() {
    this.wave++; this.waveT = 6;
    for (const p of this.players) if (!p.alive) this.spawnHero(p);
    for (const p of this.players) if (p.alive) { p.hp = Math.min(HERO.hp, p.hp + 300); this.addScore(p, 20); }
    const n = 3 + this.wave * 2;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + this.r() * 0.3, d = 38 + this.r() * 6;
      const type = this.wave > 2 && i % 4 === 0 ? 'besouro' : i % 3 === 0 ? 'golem' : 'lobinho';
      this.spawnMinion(type, Math.cos(a) * d, Math.sin(a) * d, null);
    }
    if (this.wave % 3 === 0) { const t = STEAL_POOL[(this.wave / 3 - 1) % STEAL_POOL.length]; const b = this.makeBoss(t, 0, 0, { hpMul: 0.45 + this.wave * 0.07 }); b.survival = true; }
    this.say(`Onda ${this.wave}!`, 'wave', { wave: this.wave });
  }
  endMatch(outcome = null) {
    if (this.over) return;
    this.over = true;
    const rank = this.players.slice().sort((a, b) => b.score - a.score);
    let title;
    if (this.mode === 'cacada') title = outcome === 'vitoria' ? 'Caçada concluída!' : 'A criatura venceu…';
    else if (this.mode === 'sobrevivencia') title = `Vocês resistiram ${Math.max(0, this.wave - 1)} ondas`;
    else if (this.mode === 'duelo') { const w = this.players.slice().sort((a, b) => (this.duelScore[b.id] || 0) - (this.duelScore[a.id] || 0) || b.score - a.score)[0]; title = w ? `${w.name} venceu o duelo!` : 'Fim do duelo'; }
    else title = rank[0] ? `${rank[0].name} é o Rei dos Chefões!` : 'Fim de jogo';
    this.result = { outcome, title, wave: this.wave, rank: rank.map((p) => ({ id: p.id, name: p.name, color: p.color, score: p.score, bossTime: Math.round(p.bossTime), steals: p.steals, kills: p.kills, deaths: p.deaths, dmg: Math.round(p.dmgBoss), duel: this.duelScore[p.id] || 0 })) };
    for (const p of this.players) { if (p === rank[0] && p.form === 'hero') { p.act = 'win'; p.actT = this.time; } else if (p.form === 'hero' && p.alive) { p.act = this.mode === 'cacada' && outcome === 'vitoria' ? 'win' : 'defeat'; p.actT = this.time; } }
    this.fx.push({ t: 'over', result: this.result });
  }
  // ------------------------------------------------------------------ estado para o cliente
  /** estado compacto. opsFrom: índice das operações de mundo que o cliente já tem. */
  snapshot(opsFrom = 0) {
    return {
      t: r2(this.time), tl: this.timeLeft === Infinity ? -1 : r2(this.timeLeft), mode: this.mode,
      ev: this.event ? { id: this.event.id, t: r2(this.event.t), dur: this.event.dur } : null, nextEv: this.nextEventAt,
      water: r2(this.water), night: this.night ? 1 : 0, grav: this.gravityMul, wave: this.wave, over: this.over ? 1 : 0, result: this.result,
      duel: this.duelScore,
      pl: this.players.map((p) => ({
        id: p.id, n: p.name, c: p.color, lk: p.look || 0, bot: p.bot ? 1 : 0, f: p.form, a: p.alive ? 1 : 0, b: p.boss, x: r2(p.x), y: r2(p.y), z: r2(p.z), yw: r2(p.yaw),
        vx: r2(p.vx), vy: r2(p.vy), vz: r2(p.vz), hp: Math.round(p.hp), en: Math.round(p.energy), w: p.weapon, s: p.score, og: p.onGround ? 1 : 0,
        sh: p.shield ? 1 : 0, cr: p.crouch ? 1 : 0, ds: p.dashT > 0 ? 1 : 0, hk: p.hook && p.hook.t >= 0 ? [r2(p.hook.x), r2(p.hook.y), r2(p.hook.z)] : 0,
        mt: p.mount ? [p.mount.boss, p.mount.part] : 0, gb: p.grabbed ? p.grabbed.boss : 0, act: p.act, at: r2(p.actT), gi: p.giant,
        st: p.stunT > 0 ? 1 : 0, fl: p.floatT > 0 ? 1 : 0, ps: p.poisonT > 0 ? 1 : 0, inv: p.invT > 0 ? 1 : 0, rs: p.alive ? 0 : r2(p.respawnT),
        cd: [r2(p.dashCd), r2(p.hookCd), r2(p.fireCd)], k: p.kills, d: p.deaths, bt: Math.round(p.bossTime), stl: p.steals, cn: p.connected ? 1 : 0,
      })),
      bo: this.bosses.map((b) => ({
        e: b.e, ty: b.type, c: b.ctrl, x: r2(b.x), y: r2(b.y), z: r2(b.z), yw: r2(b.yaw), vx: r2(b.vx), vz: r2(b.vz), hp: Math.round(b.hp), mhp: b.maxHp,
        pa: b.parts.map((s) => (s.broken ? -1 : Math.round((s.hp / s.max) * 100))), fl: b.flying ? 1 : 0, bu: b.burrowed ? 1 : 0, sc: r2(b.scale),
        ca: b.cast ? [b.cast.kind, b.cast.i, r2(b.cast.t), r2(b.cast.windup)] : 0, act: b.act, at: r2(b.actT), st: b.stunT > 0 ? 1 : 0, bf: b.buffT > 0 ? 1 : 0,
        dn: b.down ? 1 : 0, tmp: b.temp ? 1 : 0, cds: b.cds.map(r2), bcd: r2(b.basicCd), scd: r2(b.shakeCd), ev: b.evolved ? 1 : 0, mt: b.mountedT > 0 ? 1 : 0,
        bm: b.beam && b.beam.ex !== undefined ? [r2(b.beam.ox), r2(b.beam.oy), r2(b.beam.oz), r2(b.beam.ex), r2(b.beam.ey), r2(b.beam.ez), r2(b.beam.width)] : 0,
        br: b.breath ? [r2(b.breath.len), r2(b.breath.arc)] : 0, lp: b.leap ? 1 : 0, ch: b.charge ? 1 : 0, gr: b.grab ? b.grab.id : 0,
      })),
      mi: this.minions.map((m) => ({ e: m.e, ty: m.type, x: r2(m.x), y: r2(m.y), z: r2(m.z), yw: r2(m.yaw), hp: Math.round(m.hp), mhp: Math.round(m.maxHp), act: m.act, at: r2(m.actT), o: m.owner || 0 })),
      pr: this.projs.map((p) => [p.e, p.k, r2(p.x), r2(p.y), r2(p.z), r2(p.vx), r2(p.vy), r2(p.vz)]),
      zo: this.zones.map((z) => ({ e: z.e, k: z.k, x: r2(z.x), y: r2(z.y), z: r2(z.z), r: r2(z.r), t: r2(z.t), dur: z.dur })),
      opsAt: opsFrom, ops: this.world.ops.slice(opsFrom), opsEnd: this.world.ops.length,
    };
  }
  takeFx() { const f = this.fx; this.fx = []; return f; }
}
function blankInput() { return { mx: 0, mz: 0, tx: 0, ty: 8, tz: 0, jump: false, attack: false, shield: false, fly: false, crouch: false, weapon: 0 }; }
function xyz(a) { return { x: a[0], y: a[1], z: a[2] }; }
function segDist(ax, ay, az, bx, by, bz, px, py, pz) {
  const vx = bx - ax, vy = by - ay, vz = bz - az, l2 = vx * vx + vy * vy + vz * vz || 1;
  const t = clamp(((px - ax) * vx + (py - ay) * vy + (pz - az) * vz) / l2, 0, 1);
  return Math.hypot(ax + vx * t - px, ay + vy * t - py, az + vz * t - pz);
}
export { blankInput, angDiff, clamp };
