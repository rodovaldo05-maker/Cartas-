// Cérebros dos bots: guerreiros (heróis) e criaturas (selvagens ou controladas por bots).
// Devolvem a mesma estrutura de entrada que um jogador humano envia; a simulação não sabe a diferença.
import { BOSSES, MINIONS } from './bosses.js';

const SKILL = {
  facil: { aim: 2.6, react: 0.45, dodge: 0.25, hook: 0.08, shake: 2.4, abil: 0.35 },
  normal: { aim: 1.3, react: 0.28, dodge: 0.5, hook: 0.16, shake: 1.4, abil: 0.7 },
  dificil: { aim: 0.5, react: 0.15, dodge: 0.8, hook: 0.24, shake: 0.8, abil: 1 },
};
const ang = (a, b) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };

export function botHeroInput(sim, p) {
  const S = SKILL[sim.difficulty] || SKILL.normal, B = p.brain, r = sim.r, t = sim.time;
  const inp = { mx: 0, mz: 0, tx: p.x, ty: p.y + 1, tz: p.z + 1, jump: false, attack: false, shield: false, weapon: p.weapon, press: {} };
  if (!p.alive) return inp;
  if (sim.over) return inp;
  if (B.next === undefined) { B.next = 0; B.strafe = r() < 0.5 ? 1 : -1; B.strafeT = 0; B.err = [0, 0, 0]; B.errT = 0; B.prefer = 6 + r() * 8; B.lastPos = [p.x, p.z]; B.stuckT = 0; }
  // erro de mira renovado aos poucos (bots não são perfeitos)
  if (t > B.errT) { B.errT = t + 0.6 + r() * 0.6; B.err = [(r() - 0.5) * 2 * S.aim, (r() - 0.5) * 1.6 * S.aim, (r() - 0.5) * 2 * S.aim]; }
  if (p.grabbed) { inp.press.dash = r() < 0.25; return inp; }
  // ---- escolhe alvo
  let target = null, td = Infinity;
  for (const b of sim.bosses) {
    if (b.down || b.ctrl === p.id) continue;
    const d = Math.hypot(b.x - p.x, b.z - p.z) - BOSSES[b.type].radius * b.scale;
    const w = d - (b.temp ? 0 : 6);
    if (w < td) { td = w; target = { boss: b, d }; }
  }
  for (const m of sim.minions) {
    if (m.owner) { const ob = sim.bossById(m.owner); if (ob && ob.ctrl === p.id) continue; }
    const d = Math.hypot(m.x - p.x, m.z - p.z);
    if ((d < 9 || !sim.bosses.length) && d < td) { td = d; target = { minion: m, d }; }
  }
  if (!sim.M.teams) for (const q of sim.players) {
    if (q === p || !q.alive || q.form !== 'hero') continue;
    const d = Math.hypot(q.x - p.x, q.z - p.z);
    if (d < 7 && d + 4 < td && r() < 0.6) { td = d; target = { hero: q, d }; }
  }
  if (!target) { // passeia pela praça
    const a = (p.id.length + t * 0.1) % (Math.PI * 2); inp.mx = Math.cos(a) * 0.4; inp.mz = Math.sin(a) * 0.4; inp.tx = p.x + inp.mx * 10; inp.tz = p.z + inp.mz * 10; return inp;
  }
  // ---- ponto de mira
  let ax, ay, az, tvx = 0, tvz = 0;
  if (target.boss) {
    const b = target.boss, D = BOSSES[b.type];
    if (!B.part || t > B.partT || b.parts.find((s) => s.id === B.part)?.broken) {
      const alive = D.parts.filter((pd, i) => !b.parts[i].broken);
      const pick = alive.length && r() < 0.7 ? alive[Math.floor(r() * alive.length)] : null;
      B.part = pick ? pick.id : null; B.partT = t + 3 + r() * 4;
    }
    const pd = B.part ? D.parts.find((q) => q.id === B.part) : null;
    [ax, ay, az] = pd ? sim.local(b, ...pd.at) : [b.x, b.y + D.height * 0.5 * b.scale, b.z];
    if (b.burrowed && b.type === 'tubarao') [ax, ay, az] = sim.local(b, ...D.parts[0].at);
    tvx = b.vx; tvz = b.vz;
  } else if (target.minion) { const m = target.minion; ax = m.x; ay = m.y + 0.6; az = m.z; tvx = m.vx; tvz = m.vz; }
  else { const q = target.hero; ax = q.x; ay = q.y + 0.9; az = q.z; tvx = q.vx; tvz = q.vz; }
  const dist3 = Math.hypot(ax - p.x, ay - p.y, az - p.z);
  const lead = dist3 / 70;
  inp.tx = ax + tvx * lead + B.err[0]; inp.ty = ay + B.err[1]; inp.tz = az + tvz * lead + B.err[2];
  // ---- montado: soca até a criatura sacudir
  if (p.mount) {
    inp.attack = true;
    const b = sim.bossById(p.mount.boss);
    if (b && b.cast && b.cast.kind === 'shake' && r() < S.dodge * 0.3) inp.press.jump = true;
    if (t - (B.mountT || t) > 5 + r() * 3 && r() < 0.05) inp.press.jump = true;
    return inp;
  }
  // ---- perigo: aviso de golpe da criatura
  let danger = null;
  for (const b of sim.bosses) {
    if (!b.cast || b.ctrl === p.id) continue;
    const c = b.cast, D = BOSSES[b.type];
    const reach = (c.r || c.range || c.len || 7) * b.scale + 2;
    const cx = c.kind === 'storm' || c.kind === 'blackhole' || c.kind === 'leap' || c.kind === 'throw' ? c.tx : b.x;
    const cz = c.kind === 'storm' || c.kind === 'blackhole' || c.kind === 'leap' || c.kind === 'throw' ? c.tz : b.z;
    const rr = c.kind === 'throw' ? (c.aoe || 4) + 1 : c.kind === 'storm' || c.kind === 'blackhole' ? c.r + 1 : c.kind === 'leap' ? c.r + 1 : reach;
    const d = Math.hypot(p.x - cx, p.z - cz);
    if (d < rr && c.t > c.windup - 0.5 - (1 - S.react)) danger = { x: cx, z: cz, d, b, c };
  }
  for (const b of sim.bosses) if ((b.beam || b.breath || b.charge) && b.ctrl !== p.id) { const d = Math.hypot(p.x - b.x, p.z - b.z); if (d < 20) danger = danger || { x: b.x, z: b.z, d, b, beam: true }; }
  // ---- movimento: mantém distância e circula
  const dx = ax - p.x, dz = az - p.z, dH = Math.hypot(dx, dz) || 1, ux = dx / dH, uz = dz / dH;
  if (t > B.strafeT) { B.strafeT = t + 1.5 + r() * 2.5; B.strafe = r() < 0.5 ? 1 : -1; B.prefer = (target.boss ? 4 : 2) + r() * (target.boss ? 11 : 2); }
  const lowHp = p.hp < 320;
  const want = target.boss ? (lowHp ? B.prefer + 10 : B.prefer) + BOSSES[target.boss.type].radius : 1.8;
  const radial = target.d > want + 2 ? 1 : target.d < want - 3 ? -1 : 0;
  inp.mx = ux * radial + -uz * B.strafe * 0.8; inp.mz = uz * radial + ux * B.strafe * 0.8;
  if (danger) {
    const ex = p.x - danger.x, ez = p.z - danger.z, el = Math.hypot(ex, ez) || 1;
    inp.mx = ex / el + -ez / el * B.strafe * 0.6; inp.mz = ez / el + ex / el * B.strafe * 0.6;
    if (!B.dodged || t - B.dodged > 1) {
      if (r() < S.dodge) { inp.press.dash = true; B.dodged = t; }
      else if (danger.c && danger.c.basic && r() < S.dodge) inp.shield = true;
    }
  }
  // ilha: não pular no abismo
  const nd = Math.hypot(p.x + inp.mx * 3, p.z + inp.mz * 3);
  if (nd > 50 || sim.world.heightAt(p.x + inp.mx * 2.5, p.z + inp.mz * 2.5) < 1) { inp.mx = -p.x / (Math.hypot(p.x, p.z) || 1); inp.mz = -p.z / (Math.hypot(p.x, p.z) || 1); }
  // preso: pula
  const moved = Math.hypot(p.x - B.lastPos[0], p.z - B.lastPos[1]);
  if (t - (B.stuckCheck || 0) > 0.5) { B.stuckCheck = t; if (moved < 0.6 && Math.hypot(inp.mx, inp.mz) > 0.5) B.stuckT++; else B.stuckT = 0; B.lastPos = [p.x, p.z]; }
  if (B.stuckT >= 1 && p.onGround) inp.press.jump = true;
  if (B.stuckT >= 4) { B.strafe *= -1; B.stuckT = 0; }
  if (p.onGround && r() < 0.004) inp.press.jump = true;
  // ---- ataque
  const l = Math.hypot(inp.mx, inp.mz); if (l > 1) { inp.mx /= l; inp.mz /= l; }
  if (dist3 < 60) inp.attack = !inp.shield;
  if (target.boss) {
    const e = p.energy;
    inp.weapon = e > 70 && target.d < 24 && target.d > 6 && r() < 0.5 ? 3 : e > 40 && target.d > 22 ? 2 : e > 25 && r() < 0.3 ? 1 : 0;
    if (p.weapon !== inp.weapon && r() < 0.85) inp.weapon = p.weapon; // não troca toda hora
    // gancho para escalar a criatura
    const b = target.boss;
    if (!danger && p.hookCd <= 0 && target.d < 26 && !b.burrowed && !b.cast && r() < S.hook / 30 * (lowHp ? 0.3 : 1) && p.energy > 30) {
      inp.press.hook = true; B.mountT = t;
      const D = BOSSES[b.type], alive = D.parts.filter((pd, i) => !b.parts[i].broken);
      const pd = alive.length ? alive[Math.floor(r() * alive.length)] : D.parts[0];
      [inp.tx, inp.ty, inp.tz] = sim.local(b, ...pd.at);
    }
  } else inp.weapon = 0;
  return inp;
}

export function botBossInput(sim, b, ctrlPlayer) {
  const inp = { mx: 0, mz: 0, tx: b.x + Math.sin(b.yaw) * 10, ty: b.y, tz: b.z + Math.cos(b.yaw) * 10, jump: false, attack: false, shield: false, fly: false, press: {} };
  if (!b || b.down || sim.over) return inp;
  const S = SKILL[sim.difficulty] || SKILL.normal, B = b.brain, r = sim.r, t = sim.time, D = BOSSES[b.type];
  const wild = !ctrlPlayer;
  if (B.init === undefined) { B.init = 1; B.wander = r() * Math.PI * 2; B.flyUntil = 0; B.think = 0; B.tgt = null; }
  // alvo: guerreiro mais próximo (montados contam como ameaça)
  let tgt = null, td = Infinity, mounted = 0;
  for (const p of sim.players) {
    if (!p.alive || p.form !== 'hero' || (ctrlPlayer && p.id === ctrlPlayer.id)) continue;
    if (p.mount && p.mount.boss === b.e) { mounted++; continue; }
    const d = Math.hypot(p.x - b.x, p.z - b.z) - (p.giant > 1 ? 4 : 0);
    if (d < td) { td = d; tgt = p; }
  }
  for (const m of sim.minions) if (m.owner !== b.e && !m.owner) { const d = Math.hypot(m.x - b.x, m.z - b.z); if (d < td) { td = d; tgt = m; } }
  // outras criaturas (Guerra de Titãs, Duelo, dois chefões)
  if (sim.mode !== 'cacada' && sim.mode !== 'sobrevivencia') for (const o of sim.bosses) {
    if (o === b || o.down) continue;
    const d = Math.hypot(o.x - b.x, o.z - b.z) - BOSSES[o.type].radius * o.scale;
    if (d < td - (sim.mode === 'titas' || sim.mode === 'duelo' ? 8 : -6)) { td = d; tgt = { x: o.x, y: o.y + 3, z: o.z, vx: o.vx, vz: o.vz, boss: o }; }
  }
  // sacudir quem escalou
  if (mounted && b.mountedT > S.shake && b.shakeCd <= 0) inp.press.shake = true;
  if (!tgt) {
    B.wander += (r() - 0.5) * 0.1;
    const dc = Math.hypot(b.x, b.z); const toC = dc > 25 ? Math.atan2(-b.x, -b.z) : B.wander;
    inp.mx = Math.sin(toC) * 0.5; inp.mz = Math.cos(toC) * 0.5; return inp;
  }
  const dx = tgt.x - b.x, dz = tgt.z - b.z, d = Math.hypot(dx, dz) || 1, R = D.radius * b.scale;
  const lead = Math.min(1, d / 30);
  inp.tx = tgt.x + (tgt.vx || 0) * lead * 0.5; inp.ty = (tgt.y ?? b.y) + 0.8; inp.tz = tgt.z + (tgt.vz || 0) * lead * 0.5;
  const reach = Math.max(...D.basic.map((v) => v.range)) * b.scale;
  const facing = Math.abs(ang(b.yaw, Math.atan2(dx, dz))) < 0.5;
  // movimento: aproxima e encosta
  if (d > reach * 0.75 || b.flying) { inp.mx = dx / d; inp.mz = dz / d; }
  else if (d < R * 0.6) { inp.mx = -dx / d * 0.5; inp.mz = -dz / d * 0.5; }
  if (wild && sim.time < 3) { inp.mx = inp.mz = 0; }
  // atacar
  if (d < reach + 1 && facing && !b.flying) inp.attack = true;
  // habilidades
  if (t > B.think && !b.cast) {
    B.think = t + 0.25 + (1 - S.abil) * 0.6;
    const order = [0, 1, 2].sort(() => r() - 0.5);
    for (const i of order) {
      const A = D.abilities[i]; if (b.cds[i] > 0 || sim.tagDisabled(b, A.tag)) continue;
      if (A.needs && A.needs.some((id) => sim.partBroken(b, id))) continue;
      let use = false;
      switch (A.kind) {
        case 'stomp': use = d < A.r * b.scale * (A.sweep ? 1 : 0.85); break;
        case 'roar': case 'breath': case 'beam': use = d < (A.len || 15) * b.scale * 0.8 && facing; break;
        case 'throw': case 'spray': use = d > 9 && d < 40; break;
        case 'storm': case 'blackhole': use = d < (A.range || 30) && d > 6; break;
        case 'leap': use = d > 10 && d < (A.range || 24); break;
        case 'charge': case 'lunge': use = d > 6 && d < (A.dist || 12) * b.scale + 4 && facing; break;
        case 'gravity': use = d < A.r * b.scale * 0.8; break;
        case 'grab': use = d < (A.range + D.radius) * b.scale && facing; break;
        case 'summon': use = sim.minions.filter((m) => m.owner === b.e).length < 2; break;
        case 'howl': use = d < 25; break;
        case 'devour': use = d < 9 || b.hp < b.maxHp * 0.7; break;
        case 'burrow': use = b.burrowed ? d < 5 : d > 16 || (mounted && r() < 0.5); break;
        case 'fly': use = b.flying ? t > B.flyUntil : r() < 0.25 && d > 8; if (use && !b.flying) B.flyUntil = t + 7 + r() * 6; break;
      }
      if (use && r() < S.abil) { inp.press['a' + (i + 1)] = true; break; }
    }
  }
  if (b.flying) inp.jump = r() < 0.02;
  // não fique parado debaixo de destroços: pula de vez em quando quando preso
  if (!b.flying && Math.hypot(b.vx, b.vz) < 0.5 && Math.hypot(inp.mx, inp.mz) > 0.5 && r() < 0.02) inp.press.jump = true;
  return inp;
}
