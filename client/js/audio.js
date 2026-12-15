// Áudio procedural (WebAudio): efeitos sonoros e trilha ambiente gerativa. Nenhum arquivo externo.
import { settings } from './store.js';

let ctx = null, master = null, sfxBus = null, musicBus = null, comp = null;
function init() {
  if (ctx) return ctx;
  const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4;
  master = ctx.createGain(); master.connect(comp); comp.connect(ctx.destination);
  sfxBus = ctx.createGain(); sfxBus.connect(master);
  musicBus = ctx.createGain(); musicBus.connect(master);
  applyVolumes();
  return ctx;
}
export function applyVolumes() {
  if (!ctx) return;
  const muted = settings.get('muted');
  master.gain.value = muted ? 0 : 1;
  sfxBus.gain.value = settings.get('sfx');
  musicBus.gain.value = settings.get('music') * 0.55;
}
document.addEventListener('settings', (e) => { if (['muted', 'sfx', 'music'].includes(e.detail.k)) applyVolumes(); });
// desbloqueio do áudio no primeiro gesto
const unlock = () => { init(); if (ctx && ctx.state === 'suspended') ctx.resume(); };
['pointerdown', 'keydown'].forEach((t) => addEventListener(t, unlock, { once: false, passive: true }));

let noiseBuf = null;
function noise() {
  if (noiseBuf) return noiseBuf;
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 1.5, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return noiseBuf;
}
function env(g, t, a, peak, dcy, sus = 0) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(Math.max(0.0001, sus), t + a + dcy); }
function tone({ f = 440, type = 'sine', t = 0, a = 0.005, d = 0.3, peak = 0.3, slide = 0, out = sfxBus, detune = 0 }) {
  const T = ctx.currentTime + t;
  const o = ctx.createOscillator(); const g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, T); o.detune.value = detune;
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, f * slide), T + a + d);
  env(g, T, a, peak, d); o.connect(g); g.connect(out); o.start(T); o.stop(T + a + d + 0.05);
}
function burst({ t = 0, d = 0.25, peak = 0.4, type = 'bandpass', f = 1200, q = 1, f2 = null, out = sfxBus }) {
  const T = ctx.currentTime + t;
  const s = ctx.createBufferSource(); s.buffer = noise();
  const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, T); fl.Q.value = q;
  if (f2) fl.frequency.exponentialRampToValueAtTime(f2, T + d);
  const g = ctx.createGain(); env(g, T, 0.004, peak, d);
  s.connect(fl); fl.connect(g); g.connect(out); s.start(T); s.stop(T + d + 0.05);
}

const SFX = {
  click: () => tone({ f: 880, type: 'triangle', d: 0.06, peak: 0.12 }),
  hover: () => tone({ f: 1320, type: 'sine', d: 0.04, peak: 0.04 }),
  draw: () => burst({ f: 2400, f2: 600, d: 0.18, peak: 0.18, q: 0.8 }),
  place: () => { burst({ f: 500, d: 0.12, peak: 0.3, type: 'lowpass' }); tone({ f: 140, type: 'sine', d: 0.15, peak: 0.25, slide: 0.6 }); },
  summon: () => { tone({ f: 110, type: 'sine', d: 0.5, peak: 0.4, slide: 0.5 }); [523, 659, 784].forEach((f, i) => tone({ f, type: 'triangle', t: 0.05 + i * 0.05, d: 0.5, peak: 0.08 })); burst({ f: 3000, f2: 8000, d: 0.4, peak: 0.08, type: 'highpass' }); },
  set: () => { burst({ f: 900, f2: 300, d: 0.14, peak: 0.22 }); tone({ f: 220, type: 'triangle', d: 0.1, peak: 0.1 }); },
  attack: () => { burst({ f: 600, f2: 3200, d: 0.28, peak: 0.35, q: 1.5 }); tone({ f: 300, type: 'sawtooth', d: 0.2, peak: 0.06, slide: 2 }); },
  impact: () => { burst({ f: 180, d: 0.35, peak: 0.7, type: 'lowpass' }); tone({ f: 70, type: 'sine', d: 0.45, peak: 0.6, slide: 0.5 }); burst({ f: 2500, d: 0.12, peak: 0.25, type: 'highpass', t: 0.01 }); },
  destroy: () => { for (let i = 0; i < 5; i++) burst({ t: i * 0.035, f: 3000 + Math.random() * 3000, d: 0.18, peak: 0.18, type: 'bandpass', q: 6 }); tone({ f: 90, type: 'sine', d: 0.5, peak: 0.4, slide: 0.4 }); },
  pvHit: () => { tone({ f: 60, type: 'sine', d: 0.6, peak: 0.7, slide: 0.6 }); burst({ f: 300, d: 0.4, peak: 0.4, type: 'lowpass' }); },
  heal: () => [659, 784, 988, 1319].forEach((f, i) => tone({ f, type: 'sine', t: i * 0.07, d: 0.45, peak: 0.1 })),
  activate: () => { [784, 1175].forEach((f, i) => tone({ f, type: 'triangle', t: i * 0.06, d: 0.4, peak: 0.12 })); burst({ f: 6000, d: 0.3, peak: 0.05, type: 'highpass' }); },
  trap: () => { [196, 233, 277].forEach((f) => tone({ f, type: 'sawtooth', d: 0.6, peak: 0.06 })); burst({ f: 400, f2: 2000, d: 0.3, peak: 0.25 }); },
  negate: () => { tone({ f: 880, type: 'square', d: 0.2, peak: 0.08, slide: 0.25 }); burst({ f: 1500, d: 0.2, peak: 0.2 }); },
  freeze: () => { for (let i = 0; i < 7; i++) tone({ f: 2000 + Math.random() * 3000, type: 'sine', t: i * 0.03, d: 0.3, peak: 0.05 }); burst({ f: 7000, d: 0.6, peak: 0.1, type: 'highpass' }); },
  banish: () => { tone({ f: 400, type: 'sine', d: 0.8, peak: 0.25, slide: 0.15 }); burst({ f: 1200, f2: 150, d: 0.7, peak: 0.25 }); },
  poison: () => { for (let i = 0; i < 4; i++) tone({ f: 300 + i * 40, type: 'sine', t: i * 0.06, d: 0.12, peak: 0.08, slide: 0.7 }); },
  phase: () => { tone({ f: 523, type: 'triangle', d: 0.25, peak: 0.08 }); tone({ f: 784, type: 'triangle', t: 0.08, d: 0.3, peak: 0.08 }); },
  turn: () => { [392, 523, 659].forEach((f, i) => tone({ f, type: 'triangle', t: i * 0.08, d: 0.5, peak: 0.1 })); },
  supreme: () => {
    tone({ f: 55, type: 'sawtooth', d: 2.2, peak: 0.25, a: 0.4 }); burst({ f: 120, d: 2.0, peak: 0.35, type: 'lowpass' });
    [261.6, 329.6, 392, 523.3, 659.3].forEach((f, i) => tone({ f, type: 'triangle', t: 0.5 + i * 0.12, d: 1.6, peak: 0.12 }));
    burst({ f: 4000, f2: 12000, d: 1.6, peak: 0.1, type: 'highpass', t: 0.5 });
  },
  win: () => [523, 659, 784, 1046, 1318].forEach((f, i) => tone({ f, type: 'triangle', t: i * 0.12, d: 0.9, peak: 0.14 })),
  lose: () => [392, 349, 311, 262].forEach((f, i) => tone({ f, type: 'sine', t: i * 0.22, d: 0.9, peak: 0.14 })),
  error: () => tone({ f: 180, type: 'square', d: 0.12, peak: 0.08 }),
  chain: () => tone({ f: 1046, type: 'triangle', d: 0.25, peak: 0.1, slide: 1.5 }),
};
export function sfx(name) {
  if (!init() || settings.get('muted')) return;
  try { (SFX[name] || SFX.click)(); } catch (e) { /* áudio é opcional */ }
}

// ---------------------------------------------------------------- trilha gerativa
let musicTimer = null, musicOn = false, musicMood = 'menu';
const PROG = { menu: [[0, 3, 7], [-4, 0, 3], [-2, 2, 5], [-5, -1, 2]], duel: [[0, 3, 7], [1, 5, 8], [-2, 2, 5], [-4, 0, 3]], tense: [[0, 3, 6], [1, 4, 8], [0, 3, 7], [-1, 3, 6]] };
function chord(rootHz, steps, t, dur) {
  for (const s of steps) {
    const f = rootHz * Math.pow(2, s / 12);
    for (const det of [-6, 6]) {
      const T = ctx.currentTime + t;
      const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = det;
      const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.setValueAtTime(500, T); fl.frequency.linearRampToValueAtTime(900, T + dur / 2); fl.frequency.linearRampToValueAtTime(400, T + dur);
      const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, T); g.gain.linearRampToValueAtTime(0.018, T + dur * 0.35); g.gain.linearRampToValueAtTime(0.0001, T + dur);
      o.connect(fl); fl.connect(g); g.connect(musicBus); o.start(T); o.stop(T + dur + 0.1);
    }
  }
  // sino ocasional
  if (Math.random() < 0.6) {
    const s = steps[Math.floor(Math.random() * steps.length)] + 24;
    tone({ f: rootHz * Math.pow(2, s / 12), type: 'sine', t: t + Math.random() * dur * 0.6, d: 2.2, peak: 0.03, out: musicBus });
  }
}
export function music(mood = 'menu') {
  musicMood = mood;
  if (musicOn) return;
  if (!init()) return;
  musicOn = true;
  let i = 0;
  const step = () => {
    if (!musicOn) return;
    const prog = PROG[musicMood] || PROG.menu;
    const dur = musicMood === 'tense' ? 3.2 : 4.4;
    if (ctx.state === 'running' && settings.get('music') > 0 && !settings.get('muted')) chord(110, prog[i % prog.length], 0.05, dur + 0.6);
    i++;
    musicTimer = setTimeout(step, dur * 1000);
  };
  step();
}
export function stopMusic() { musicOn = false; clearTimeout(musicTimer); }
