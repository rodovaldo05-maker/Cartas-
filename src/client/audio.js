// Sons sintetizados com WebAudio (nada de arquivos): tiros, socos, explosões, rugidos, fanfarra do roubo e uma trilha leve.
export class Audio {
  constructor() { this.ctx = null; this.vol = 0.7; this.musicVol = 0.45; this.listener = { x: 0, y: 0, z: 0 }; this.last = {}; this.intensity = 0; }
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain(); this.master.gain.value = this.vol; this.master.connect(this.ctx.destination);
    this.comp = this.ctx.createDynamicsCompressor(); this.comp.threshold.value = -16; this.comp.ratio.value = 4; this.comp.connect(this.master);
    this.sfx = this.ctx.createGain(); this.sfx.connect(this.comp);
    this.mus = this.ctx.createGain(); this.mus.gain.value = this.musicVol * 0.5; this.mus.connect(this.master);
    const len = this.ctx.sampleRate; this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = this.noise.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.dist = this.ctx.createWaveShaper(); const c = new Float32Array(256); for (let i = 0; i < 256; i++) { const x = i / 128 - 1; c[i] = Math.tanh(x * 3); } this.dist.curve = c; this.dist.connect(this.sfx);
  }
  setVolume(v) { this.vol = v; if (this.master) this.master.gain.value = v; }
  setMusic(v) { this.musicVol = v; if (this.mus) this.mus.gain.value = v * 0.5; }
  // ---- blocos
  tone(type, f0, f1, dur, gain = 0.3, at = 0, dest = null) {
    const c = this.ctx, t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest || this.out); o.start(t); o.stop(t + dur + 0.05);
  }
  nz(dur, f0, f1, gain = 0.3, type = 'lowpass', at = 0, q = 1, dest = null) {
    const c = this.ctx, t = c.currentTime + at, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(dest || this.out); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
  }
  /** toca um som; pos opcional para atenuar com a distância do ouvinte */
  play(name, pos = null, vol = 1) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    if (this.last[name] && now - this.last[name] < 0.03) return; this.last[name] = now;
    let k = vol;
    if (pos) { const d = Math.hypot(pos.x - this.listener.x, (pos.y || 0) - this.listener.y, pos.z - this.listener.z); k *= Math.max(0, 1 - d / 90) ** 1.6; if (k < 0.02) return; }
    const g = this.ctx.createGain(); g.gain.value = k; g.connect(this.sfx); this.out = g;
    const S = SOUNDS[name]; if (S) S(this); this.out = this.sfx;
  }
  // ---- trilha procedural (bateria + baixo + arpejo), intensidade sobe com o chefão por perto
  startMusic() {
    if (!this.ctx || this.musicOn) return; this.musicOn = true; this.step = 0; this.nextT = this.ctx.currentTime + 0.1;
    const bpm = 118, st = 60 / bpm / 4;
    const bass = [0, 0, 7, 0, 5, 5, 3, 5], arp = [0, 3, 7, 10, 12, 10, 7, 3];
    this.timer = setInterval(() => {
      if (!this.ctx) return;
      while (this.nextT < this.ctx.currentTime + 0.2) {
        const s = this.step % 64, t = this.nextT - this.ctx.currentTime, I = this.intensity;
        if (s % 4 === 0) { this.tone('sine', 120, 40, 0.18, 0.5, t, this.mus); }
        if (s % 8 === 4) this.nz(0.12, 3000, 1200, 0.22 + I * 0.1, 'bandpass', t, 0.8, this.mus);
        if (I > 0.3 && s % 2 === 1) this.nz(0.04, 9000, 7000, 0.06, 'highpass', t, 1, this.mus);
        if (s % 4 === 0) { const n = bass[(s / 4) % 8] + (Math.floor(s / 32) % 2 ? -2 : 0); this.tone('square', 55 * 2 ** (n / 12), 55 * 2 ** (n / 12), st * 3.5, 0.07, t, this.mus); }
        if (I > 0.15 && s % 2 === 0) { const n = arp[(s / 2) % 8] + (Math.floor(s / 32) % 2 ? -2 : 0); this.tone('triangle', 220 * 2 ** (n / 12), 220 * 2 ** (n / 12), st * 1.6, 0.035 + I * 0.03, t, this.mus); }
        this.nextT += st; this.step++;
      }
    }, 60);
  }
  stopMusic() { clearInterval(this.timer); this.musicOn = false; }
}
const SOUNDS = {
  pistola: (a) => { a.tone('square', 1100, 260, 0.09, 0.18); a.nz(0.05, 4000, 1500, 0.12); },
  rifle: (a) => { a.tone('sawtooth', 700, 180, 0.07, 0.14); a.nz(0.06, 6000, 2000, 0.16); },
  besta: (a) => { a.tone('triangle', 420, 140, 0.18, 0.28); a.nz(0.08, 2500, 800, 0.12, 'bandpass', 0, 3); },
  plasma: (a) => { a.tone('sine', 180, 900, 0.25, 0.25); a.tone('sawtooth', 90, 300, 0.3, 0.08); a.nz(0.2, 1200, 4000, 0.1, 'bandpass', 0, 2); },
  punch: (a) => { a.tone('sine', 160, 55, 0.12, 0.45); a.nz(0.07, 1400, 300, 0.3); },
  punchBig: (a) => { a.tone('sine', 140, 40, 0.2, 0.6); a.nz(0.14, 2000, 200, 0.4); },
  hit: (a) => { a.tone('square', 900, 600, 0.04, 0.08); },
  hitBoss: (a) => { a.nz(0.06, 2500, 600, 0.18, 'bandpass', 0, 2); a.tone('triangle', 300, 200, 0.05, 0.1); },
  crit: (a) => { a.tone('square', 1300, 1700, 0.06, 0.1); a.tone('square', 1700, 1700, 0.05, 0.08, 0.05); },
  hurt: (a) => { a.tone('sawtooth', 300, 120, 0.15, 0.2); a.nz(0.1, 900, 300, 0.2); },
  boom: (a) => { a.nz(0.7, 2200, 120, 0.55); a.tone('sine', 70, 30, 0.6, 0.7); },
  boomSmall: (a) => { a.nz(0.35, 3000, 300, 0.35); a.tone('sine', 110, 40, 0.3, 0.35); },
  quake: (a) => { a.tone('sine', 55, 28, 0.6, 0.8); a.nz(0.5, 500, 80, 0.4); },
  roar: (a) => { const g = a.ctx.createGain(); g.gain.value = 0.7; g.connect(a.dist); const o = a.out; a.out = g; a.tone('sawtooth', 120, 55, 1.1, 0.4); a.tone('sawtooth', 123, 52, 1.1, 0.3); a.nz(1, 900, 200, 0.4, 'bandpass', 0, 1.5); a.out = o; },
  swipe: (a) => { a.nz(0.25, 600, 2500, 0.3, 'bandpass', 0, 1.2); a.tone('sine', 90, 50, 0.25, 0.3); },
  jump: (a) => { a.tone('sine', 320, 640, 0.1, 0.12); },
  jump2: (a) => { a.tone('sine', 420, 900, 0.12, 0.12); a.nz(0.1, 2000, 5000, 0.06, 'highpass'); },
  dash: (a) => { a.nz(0.22, 800, 4000, 0.22, 'bandpass', 0, 0.8); },
  hook: (a) => { a.tone('square', 1400, 700, 0.12, 0.1); a.nz(0.15, 6000, 2000, 0.08, 'highpass'); },
  lock: (a) => { a.tone('square', 1800, 1200, 0.04, 0.12); a.tone('square', 900, 900, 0.05, 0.08, 0.04); },
  part: (a) => { a.nz(0.5, 3000, 150, 0.5); a.tone('sawtooth', 400, 60, 0.5, 0.25); a.tone('square', 1200, 300, 0.2, 0.1); },
  steal: (a) => { [523, 659, 784, 1046].forEach((f, i) => { a.tone('square', f, f, 0.16, 0.12, i * 0.09); a.tone('triangle', f / 2, f / 2, 0.2, 0.12, i * 0.09); }); a.tone('sawtooth', 130, 65, 0.8, 0.2, 0.36); },
  down: (a) => { a.tone('sawtooth', 200, 40, 1.2, 0.3); a.nz(1, 1500, 100, 0.4); },
  event: (a) => { a.tone('square', 660, 660, 0.18, 0.12); a.tone('square', 880, 880, 0.18, 0.12, 0.2); a.tone('square', 660, 660, 0.18, 0.12, 0.4); },
  thunder: (a) => { a.nz(0.12, 8000, 2000, 0.4, 'highpass'); a.nz(1.2, 600, 60, 0.45, 'lowpass', 0.05); },
  click: (a) => { a.tone('square', 900, 700, 0.03, 0.06); },
  death: (a) => { a.tone('triangle', 500, 90, 0.5, 0.2); },
  block: (a) => { a.tone('triangle', 900, 700, 0.12, 0.18); a.nz(0.05, 5000, 3000, 0.08, 'highpass'); },
  parry: (a) => { a.tone('sine', 1600, 2400, 0.16, 0.2); a.tone('triangle', 2400, 2400, 0.2, 0.1, 0.05); },
  grow: (a) => { a.tone('sine', 120, 480, 0.6, 0.25); },
  denied: (a) => { a.tone('square', 220, 180, 0.12, 0.1); },
  beam: (a) => { a.tone('sawtooth', 220, 330, 0.5, 0.12); a.nz(0.5, 3000, 5000, 0.1, 'bandpass', 0, 4); },
  breath: (a) => { a.nz(0.6, 400, 1200, 0.3, 'bandpass', 0, 0.7); },
  howl: (a) => { a.tone('sine', 300, 600, 0.6, 0.18); a.tone('sine', 600, 420, 0.8, 0.16, 0.6); },
  splash: (a) => { a.nz(0.3, 1500, 400, 0.25); },
};
