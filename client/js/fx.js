// Efeitos visuais: fundo animado, sistema de partículas em canvas e efeitos DOM (números, tremor, faixas).
import { settings } from './store.js';

const reduced = () => settings.get('reducedMotion') || matchMedia('(prefers-reduced-motion: reduce)').matches;
const quality = () => (reduced() ? 0 : settings.get('vfxQuality') === 'baixa' ? 0.4 : settings.get('vfxQuality') === 'media' ? 0.7 : 1);

// ---------------------------------------------------------------- fundo
export function startBackground() {
  const cv = document.getElementById('bg-canvas'); const g = cv.getContext('2d');
  let W, H, stars = [], motes = [];
  const resize = () => {
    W = cv.width = innerWidth * Math.min(devicePixelRatio, 1.5); H = cv.height = innerHeight * Math.min(devicePixelRatio, 1.5);
    stars = Array.from({ length: Math.floor(W * H / 9000) }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.4 + 0.2, p: Math.random() * 6.28, s: 0.5 + Math.random() * 1.5 }));
    motes = Array.from({ length: 40 }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - 0.5) * 0.15, vy: -0.05 - Math.random() * 0.2, r: Math.random() * 2 + 0.5, a: Math.random() }));
  };
  resize(); addEventListener('resize', resize);
  let t = 0;
  const frame = () => {
    t += 0.016;
    const grd = g.createRadialGradient(W * 0.5, H * 0.42, 0, W * 0.5, H * 0.42, Math.max(W, H) * 0.75);
    grd.addColorStop(0, '#231a3d'); grd.addColorStop(0.45, '#130e24'); grd.addColorStop(1, '#07050d');
    g.fillStyle = grd; g.fillRect(0, 0, W, H);
    for (const s of stars) { const a = 0.35 + 0.65 * Math.abs(Math.sin(t * s.s + s.p)); g.fillStyle = `rgba(255,240,210,${a * 0.8})`; g.fillRect(s.x, s.y, s.r, s.r); }
    if (!reduced()) for (const m of motes) {
      m.x += m.vx; m.y += m.vy; if (m.y < -10) { m.y = H + 10; m.x = Math.random() * W; }
      g.fillStyle = `rgba(242,198,107,${0.15 + 0.25 * Math.abs(Math.sin(t + m.a * 6))})`; g.beginPath(); g.arc(m.x, m.y, m.r, 0, 6.28); g.fill();
    }
    requestAnimationFrame(frame);
  };
  frame();
}

// ---------------------------------------------------------------- partículas
const cv = () => document.getElementById('fx-canvas');
let ctx2, parts = [], running = false, DPR = 1;
function ensure() {
  if (ctx2) return;
  const c = cv(); DPR = Math.min(devicePixelRatio || 1, 2);
  const rs = () => { c.width = innerWidth * DPR; c.height = innerHeight * DPR; };
  rs(); addEventListener('resize', rs);
  ctx2 = c.getContext('2d');
}
function loop() {
  const g = ctx2; g.clearRect(0, 0, g.canvas.width, g.canvas.height);
  g.globalCompositeOperation = 'lighter';
  parts = parts.filter((p) => p.life > 0);
  for (const p of parts) {
    p.life -= 1; const k = p.life / p.max;
    p.vx *= p.drag; p.vy = p.vy * p.drag + p.grav; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
    g.save(); g.globalAlpha = Math.max(0, Math.min(1, k * 1.4)) * p.alpha;
    g.translate(p.x * DPR, p.y * DPR); g.rotate(p.rot);
    const r = p.r * DPR * (p.shrink ? k : 1) * (p.grow ? 1 + (1 - k) * p.grow : 1);
    g.fillStyle = p.color;
    if (p.shape === 'shard') { g.beginPath(); g.moveTo(0, -r * 1.8); g.lineTo(r * 0.6, 0); g.lineTo(0, r * 1.8); g.lineTo(-r * 0.6, 0); g.fill(); }
    else if (p.shape === 'petal') { g.beginPath(); g.ellipse(0, 0, r * 1.4, r * 0.6, 0, 0, 6.28); g.fill(); }
    else if (p.shape === 'ring') { g.strokeStyle = p.color; g.lineWidth = Math.max(1, r * 0.18); g.beginPath(); g.arc(0, 0, r, 0, 6.28); g.stroke(); }
    else if (p.shape === 'line') { g.fillRect(-r * 3, -r * 0.15, r * 6, r * 0.3); }
    else { const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, p.color); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, 6.28); g.fill(); }
    g.restore();
  }
  if (parts.length) requestAnimationFrame(loop); else { running = false; g.clearRect(0, 0, g.canvas.width, g.canvas.height); }
}
function spawn(list) { ensure(); parts.push(...list); if (!running) { running = true; requestAnimationFrame(loop); } }
const R = (a, b) => a + Math.random() * (b - a);
function P(x, y, o) { return { x, y, vx: 0, vy: 0, r: 4, life: 60, color: '#fff', alpha: 1, drag: 0.96, grav: 0, rot: 0, vr: 0, shape: 'dot', ...o, max: o.life || 60 }; }

const PRESETS = {
  spark: (x, y, n, c = '#ffd27a') => Array.from({ length: n }, () => { const a = R(0, 6.28), s = R(2, 9); return P(x, y, { vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: R(2, 5), life: R(20, 45), color: c, shape: Math.random() < 0.5 ? 'line' : 'dot', rot: a, drag: 0.9 }); }),
  impact: (x, y, n) => [...PRESETS.spark(x, y, n, '#fff1c4'), P(x, y, { r: 30, grow: 4, life: 22, color: 'rgba(255,230,170,.9)', shape: 'ring' }), P(x, y, { r: 70, life: 14, color: 'rgba(255,255,255,.9)' })],
  shadow: (x, y, n) => Array.from({ length: n }, () => P(x + R(-40, 40), y + R(-50, 50), { vx: R(-1, 1), vy: R(-2.5, -0.5), r: R(10, 26), life: R(40, 80), color: 'rgba(120,70,255,.45)', drag: 0.98 })),
  celestial: (x, y, n) => Array.from({ length: n }, () => P(x + R(-50, 50), y + R(20, 70), { vy: R(-3, -1), vx: R(-0.5, 0.5), r: R(2, 6), life: R(50, 90), color: Math.random() < 0.5 ? '#fff6c8' : '#ffd36b', drag: 0.99 })),
  forest: (x, y, n) => Array.from({ length: n }, () => P(x + R(-60, 60), y + R(-60, 60), { vx: R(-1, 1), vy: R(-1, 1.5), r: R(3, 6), life: R(50, 90), color: Math.random() < 0.5 ? '#7dff9a' : '#c8ff7d', shape: 'petal', vr: R(-0.1, 0.1), drag: 0.98 })),
  chaos: (x, y, n) => Array.from({ length: n }, () => { const a = R(0, 6.28); return P(x, y, { vx: Math.cos(a) * R(1, 6), vy: Math.sin(a) * R(1, 6), r: R(6, 16), life: R(25, 50), color: Math.random() < 0.5 ? 'rgba(255,60,120,.7)' : 'rgba(160,60,255,.7)', drag: 0.93 }); }),
  axe: (x, y, n) => [...PRESETS.spark(x, y, n, '#ffb36b'), P(x, y, { r: 50, grow: 2, life: 18, color: 'rgba(255,140,60,.8)', shape: 'ring' })],
  ice: (x, y, n) => Array.from({ length: n }, () => { const a = R(0, 6.28), s = R(1, 6); return P(x, y, { vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: R(3, 8), life: R(30, 60), color: Math.random() < 0.5 ? '#bff0ff' : '#ffffff', shape: 'shard', rot: a, vr: R(-0.2, 0.2), drag: 0.93 }); }),
  frost: (x, y, n) => PRESETS.ice(x, y, n),
  kick: (x, y, n) => [P(x, y, { r: 40, grow: 3, life: 16, color: 'rgba(255,200,120,.9)', shape: 'ring' }), ...PRESETS.spark(x, y, n, '#ffe0a0')],
  petals: (x, y, n) => Array.from({ length: n }, () => P(x + R(-80, 80), y + R(-90, 10), { vx: R(-1.5, 1.5), vy: R(0.5, 2.2), r: R(3, 6), life: R(60, 110), color: Math.random() < 0.6 ? '#ff7aa8' : '#ffc0d6', shape: 'petal', vr: R(-0.12, 0.12), drag: 0.995 })),
  ember: (x, y, n) => Array.from({ length: n }, () => P(x + R(-50, 50), y + R(0, 60), { vx: R(-1, 1), vy: R(-4, -1), r: R(2, 6), life: R(40, 80), color: Math.random() < 0.5 ? '#ff7a2a' : '#ffd14a', drag: 0.985 })),
  phoenix: (x, y, n) => [...PRESETS.ember(x, y, n * 2), P(x, y, { r: 80, grow: 2, life: 30, color: 'rgba(255,120,40,.8)', shape: 'ring' })],
  dragon: (x, y, n) => Array.from({ length: n }, () => { const a = R(-0.6, 0.6) - 1.57; return P(x, y, { vx: Math.cos(a) * R(3, 10), vy: Math.sin(a) * R(3, 10), r: R(8, 20), life: R(20, 40), color: Math.random() < 0.5 ? 'rgba(255,90,40,.8)' : 'rgba(255,200,80,.8)', drag: 0.92 }); }),
  void: (x, y, n) => Array.from({ length: n }, () => { const a = R(0, 6.28), d = R(40, 110); return P(x + Math.cos(a) * d, y + Math.sin(a) * d, { vx: -Math.cos(a) * d / 30, vy: -Math.sin(a) * d / 30, r: R(4, 12), life: 30, color: 'rgba(110,40,200,.8)', drag: 1 }); }),
  spin: (x, y, n) => Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.28; return P(x + Math.cos(a) * 60, y + Math.sin(a) * 60, { vx: -Math.sin(a) * 4, vy: Math.cos(a) * 4, r: R(3, 6), life: 35, color: '#ffe38a', drag: 0.97 }); }),
  souls: (x, y, n) => Array.from({ length: n }, () => P(x + R(-50, 50), y + R(0, 50), { vx: R(-0.6, 0.6), vy: R(-2.5, -0.8), r: R(8, 16), life: R(60, 100), color: 'rgba(130,255,210,.45)', drag: 0.99 })),
  blood: (x, y, n) => Array.from({ length: n }, () => { const a = R(0, 6.28), s = R(1, 5); return P(x, y, { vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1, r: R(3, 8), life: R(30, 60), color: 'rgba(200,10,30,.85)', grav: 0.12, drag: 0.97 }); }),
  quake: (x, y, n) => Array.from({ length: n }, () => P(x + R(-90, 90), y + R(-10, 30), { vx: R(-2, 2), vy: R(-6, -2), r: R(3, 8), life: R(30, 50), color: '#c79a5a', shape: 'shard', grav: 0.3, vr: R(-0.3, 0.3), drag: 0.98 })),
  heal: (x, y, n) => Array.from({ length: n }, () => P(x + R(-40, 40), y + R(-20, 40), { vy: R(-2.5, -0.8), r: R(3, 7), life: R(40, 70), color: Math.random() < 0.5 ? '#8dffb0' : '#e8ffe0', drag: 0.99 })),
  poison: (x, y, n) => Array.from({ length: n }, () => P(x + R(-40, 40), y + R(-20, 40), { vy: R(-1.5, -0.3), vx: R(-0.5, 0.5), r: R(5, 12), life: R(40, 70), color: 'rgba(140,255,80,.5)', drag: 0.99 })),
  dpoison: (x, y, n) => Array.from({ length: n }, () => P(x + R(-40, 40), y + R(-20, 40), { vy: R(-1.5, -0.3), vx: R(-0.5, 0.5), r: R(6, 14), life: R(40, 80), color: 'rgba(170,40,255,.55)', drag: 0.99 })),
  bless: (x, y, n) => PRESETS.celestial(x, y, n),
  purify: (x, y, n) => [P(x, y, { r: 30, grow: 3, life: 30, color: 'rgba(255,250,220,.9)', shape: 'ring' }), ...PRESETS.celestial(x, y, n)],
  seal: (x, y) => [P(x, y, { r: 50, grow: -0.5, life: 30, color: 'rgba(160,120,255,.9)', shape: 'ring' }), P(x, y, { r: 35, grow: 0.5, life: 30, color: 'rgba(200,170,255,.8)', shape: 'ring' })],
  chains: (x, y, n) => Array.from({ length: n }, () => P(x + R(-50, 50), y + R(-60, 60), { r: R(5, 9), life: R(30, 50), color: '#cfc6b0', shape: 'ring', drag: 1 })),
  shield: (x, y) => [P(x, y, { r: 60, grow: 0.6, life: 30, color: 'rgba(140,200,255,.9)', shape: 'ring' })],
  thorns: (x, y, n) => PRESETS.forest(x, y, n),
  intercept: (x, y, n) => PRESETS.forest(x, y, n),
  mirror: (x, y, n) => PRESETS.spark(x, y, n, '#d8f3ff'),
  rune: (x, y, n) => PRESETS.spark(x, y, n, '#a9b8ff'),
  daggers: (x, y, n) => PRESETS.spark(x, y, n, '#d0d0e0'),
  roots: (x, y, n) => PRESETS.forest(x, y, n),
  combo: (x, y, n) => PRESETS.kick(x, y, n),
  dodge: (x, y, n) => PRESETS.spin(x, y, n),
  stone: (x, y, n) => PRESETS.quake(x, y, n),
  soul: (x, y, n) => PRESETS.souls(x, y, Math.ceil(n / 2)),
  buffAtk: (x, y, n) => Array.from({ length: n }, () => P(x + R(-40, 40), y + R(0, 40), { vy: R(-3, -1), r: R(2, 4), life: R(30, 50), color: '#ff9a7a', shape: 'line', rot: 1.57 })),
  buffDef: (x, y, n) => Array.from({ length: n }, () => P(x + R(-40, 40), y + R(0, 40), { vy: R(-3, -1), r: R(2, 4), life: R(30, 50), color: '#8ab8ff', shape: 'line', rot: 1.57 })),
  hunt: (x, y, n) => PRESETS.shadow(x, y, n),
  crimson: (x, y, n) => PRESETS.blood(x, y, n * 2),
  destroy: (x, y, n) => [...Array.from({ length: n }, () => { const a = R(0, 6.28), s = R(1, 7); return P(x + R(-30, 30), y + R(-40, 40), { vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: R(3, 9), life: R(30, 60), color: Math.random() < 0.5 ? '#d9b46a' : '#8a7a9a', shape: 'shard', vr: R(-0.3, 0.3), grav: 0.15, drag: 0.97 }); })],
};
PRESETS.phoenixRise = PRESETS.phoenix; PRESETS.blizzard = PRESETS.ice; PRESETS.blizzardBig = PRESETS.ice; PRESETS.domainVoid = PRESETS.void; PRESETS.huntWave = PRESETS.shadow;
PRESETS.forestShield = PRESETS.forest; PRESETS.crimsonWolf = PRESETS.crimson; PRESETS.rupture = PRESETS.chaos; PRESETS.axeRuin = PRESETS.axe; PRESETS.dragonRoar = PRESETS.dragon;
PRESETS.rift = PRESETS.quake; PRESETS.bloodSeal = PRESETS.blood; PRESETS.moonMark = PRESETS.petals; PRESETS.wheel = PRESETS.spin; PRESETS.absolution = PRESETS.purify; PRESETS.celestialBig = PRESETS.celestial;
PRESETS.execute = PRESETS.shadow; PRESETS.execute2 = PRESETS.blood;

export function burst(key, x, y, n = 26) {
  const q = quality(); if (!q) return;
  const f = PRESETS[key] || PRESETS.spark;
  spawn(f(x, y, Math.max(4, Math.round(n * q))));
}
export function burstAt(key, el, n) {
  if (!el) return;
  const r = el.getBoundingClientRect();
  burst(key, r.left + r.width / 2, r.top + r.height / 2, n);
}

// ---------------------------------------------------------------- efeitos DOM
export function floatNumber(el, text, cls = 'dmg') {
  if (!el) return;
  const r = el.getBoundingClientRect();
  const n = document.createElement('div');
  n.className = 'float-num ' + cls; n.textContent = text;
  n.style.left = r.left + r.width / 2 + 'px'; n.style.top = r.top + r.height * 0.35 + 'px';
  document.body.appendChild(n);
  setTimeout(() => n.remove(), 1500);
}
export function shake(el = document.getElementById('app'), strength = 1) {
  if (reduced() || !el) return;
  el.style.setProperty('--shake', strength);
  el.classList.remove('shaking'); void el.offsetWidth; el.classList.add('shaking');
  setTimeout(() => el.classList.remove('shaking'), 450);
}
export function flash(color = 'rgba(255,255,255,.6)', ms = 260) {
  if (reduced() || settings.get('reduceFlash')) return;
  const f = document.createElement('div'); f.className = 'screen-flash'; f.style.background = color; f.style.animationDuration = ms + 'ms';
  document.body.appendChild(f); setTimeout(() => f.remove(), ms + 50);
}
export function banner(text, { cls = '', ms = 1100 } = {}) {
  const b = document.createElement('div'); b.className = 'banner ' + cls; b.innerHTML = `<span>${text}</span>`;
  document.body.appendChild(b); setTimeout(() => b.remove(), ms);
  return b;
}
