// Os sons das provocações e da abertura das lutas, todos sintetizados na hora. Cada um é uma pequena partitura: quando, que timbre, que altura.
/** Voz com altura que muda no tempo. `f`: [[segundo, Hz]…]; `v`: [[segundo, volume]…]. */
function voz(c, s, { f, v, forma = 'sawtooth', corta = 0, q = 0.7, treme = 0, passo = 0, ronca = 0, t0 = 0 }) {
  const t = c.currentTime + t0, fim = v[v.length - 1][0], o = c.createOscillator(), g = c.createGain(); o.type = forma; o.frequency.setValueAtTime(f[0][1], t); for (const [x, h] of f.slice(1)) o.frequency.exponentialRampToValueAtTime(h, t + x); g.gain.setValueAtTime(0.0001, t); for (const [x, h] of v) g.gain.linearRampToValueAtTime(Math.max(0.0001, h), t + x);
  if (treme) { const l = c.createOscillator(), a = c.createGain(); l.frequency.value = passo || 5.5; a.gain.value = treme; l.connect(a).connect(o.frequency); l.start(t); l.stop(t + fim); }
  let saida = g; if (ronca) { const l = c.createOscillator(), a = c.createGain(), m = c.createGain(); l.type = 'square'; l.frequency.value = ronca; a.gain.value = 0.45; m.gain.value = 0.55; l.connect(a).connect(m.gain); l.start(t); l.stop(t + fim); g.connect(m); saida = m; }
  if (corta) { const k = c.createBiquadFilter(); k.type = 'lowpass'; k.frequency.value = corta; k.Q.value = q; o.connect(k).connect(g); } else o.connect(g); saida.connect(s); o.start(t); o.stop(t + fim + 0.02);
}
let chiado; /** Sopro de ruído filtrado: `f` de um tom a outro, `q` alto fica mais afinado. */
function sopro(c, s, { f, v, q = 1, tipo = 'bandpass', t0 = 0 }) {
  if (!chiado || chiado.sampleRate !== c.sampleRate) { chiado = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = chiado.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const t = c.currentTime + t0, fim = v[v.length - 1][0], b = c.createBufferSource(), k = c.createBiquadFilter(), g = c.createGain(); b.buffer = chiado; b.loop = true; k.type = tipo; k.Q.value = q; k.frequency.setValueAtTime(f[0], t); k.frequency.exponentialRampToValueAtTime(f[1] ?? f[0], t + fim); g.gain.setValueAtTime(0.0001, t); for (const [x, h] of v) g.gain.linearRampToValueAtTime(Math.max(0.0001, h), t + x); b.connect(k).connect(g).connect(s); b.start(t, Math.random()); b.stop(t + fim + 0.02);
}
const bate = (v, d, a = 0.004) => [[a, v], [d * 0.3, v * 0.35], [d, 0]], N = (n, f) => { for (let i = 0; i < n; i++) f(i, i / n); };
const uivo = (c, s, t0, h, v, d = 2) => { voz(c, s, { t0, forma: 'triangle', f: [[0, 230 * h], [d * 0.2, 560 * h], [d * 0.7, 600 * h], [d, 330 * h]], v: [[0.12, v], [d * 0.7, v], [d, 0]], treme: 7 * h, passo: 4.6 }); voz(c, s, { t0, forma: 'sawtooth', corta: 1100, f: [[0, 230 * h], [d * 0.2, 560 * h], [d * 0.7, 600 * h], [d, 330 * h]], v: [[0.12, v * 0.35], [d * 0.7, v * 0.4], [d, 0]], treme: 7 * h, passo: 4.6 }); };
export const SONS_DE_CENA = {
  // madeira que range, fibra por fibra, com a terra cedendo embaixo
  raiz(c, s) { voz(c, s, { f: [[0, 58], [0.5, 84], [0.9, 62]], v: [[0.1, 0.28], [0.7, 0.2], [0.9, 0]], corta: 320, ronca: 23 }); N(11, (i) => sopro(c, s, { t0: 0.04 + i * 0.07 + Math.random() * 0.03, f: [900 + Math.random() * 1500, 500], q: 5, v: bate(0.5, 0.05) })); },
  madeira(c, s) { voz(c, s, { f: [[0, 118], [0.35, 84], [0.95, 70]], v: [[0.08, 0.16], [0.6, 0.14], [0.95, 0]], corta: 640, q: 6, ronca: 31 }); N(5, (i) => sopro(c, s, { t0: 0.05 + i * 0.13, f: [1400, 700], q: 7, v: bate(0.42, 0.06) })); },
  // lâmina que passa sem encostar; e a trava que fecha
  corte(c, s) { sopro(c, s, { f: [3800, 8200], q: 2.4, v: [[0.02, 0.34], [0.12, 0]] }); voz(c, s, { forma: 'sine', f: [[0, 3600], [0.18, 4900]], v: [[0.01, 0.07], [0.22, 0]] }); },
  trava(c, s) { sopro(c, s, { f: [6200, 5200], q: 1.4, v: bate(0.6, 0.04) }); voz(c, s, { forma: 'square', f: [[0, 2300], [0.03, 1900]], v: bate(0.16, 0.05) }); voz(c, s, { forma: 'sine', t0: 0.02, f: [[0, 5100], [0.9, 5060]], v: [[0.01, 0.07], [0.9, 0]] }); },
  // ponta de lança que entra na pedra e fica vibrando
  aco(c, s) { sopro(c, s, { f: [900, 300], q: 0.8, v: bate(0.7, 0.16) }); voz(c, s, { forma: 'sine', f: [[0, 130], [0.2, 48]], v: bate(0.6, 0.26) }); for (const [h, v] of [[870, 0.12], [1395, 0.08], [2210, 0.05]]) voz(c, s, { forma: 'triangle', f: [[0, h], [0.7, h * 0.985]], v: bate(v, 0.7), treme: 9, passo: 26 }); },
  esmaga(c, s) { sopro(c, s, { f: [1700, 260], q: 0.5, v: bate(0.62, 0.55) }); voz(c, s, { forma: 'triangle', f: [[0, 160], [0.5, 27]], v: bate(0.62, 0.7) }); N(12, (i) => sopro(c, s, { t0: 0.12 + i * 0.06 + Math.random() * 0.04, f: [500 + Math.random() * 1300, 380], q: 3, v: bate(0.34 * (1 - i / 14), 0.07) })); },
  // a sombra que se descola do chão: um pano pesado rasgando devagar
  veu(c, s) { sopro(c, s, { f: [180, 900], q: 1.6, v: [[0.35, 0.5], [0.7, 0]] }); voz(c, s, { forma: 'sine', f: [[0, 44], [0.7, 96]], v: [[0.4, 0.4], [0.75, 0]] }); },
  // o brado da falange junto com o pé no chão
  brado(c, s) { for (const h of [98, 110, 123.5, 146.8, 147.6]) for (const k of [1, 1.006]) voz(c, s, { f: [[0, h * k * 1.06], [0.08, h * k], [0.32, h * k * 0.9]], v: [[0.02, 0.09], [0.16, 0.08], [0.34, 0]], corta: 900, q: 3 }); sopro(c, s, { f: [900, 500], q: 1.4, v: [[0.03, 0.2], [0.3, 0]] }); voz(c, s, { forma: 'sine', f: [[0, 120], [0.25, 38]], v: bate(0.8, 0.34) }); },
  // o apito de três sinos da locomotiva
  apito(c, s) { for (const [h, v] of [[392, 0.13], [493.9, 0.12], [587.3, 0.11], [740, 0.06]]) voz(c, s, { forma: 'sawtooth', corta: 2100, f: [[0, h * 0.9], [0.09, h], [0.7, h], [0.95, h * 0.94]], v: [[0.05, v], [0.75, v], [0.97, 0]], treme: 3, passo: 7 }); sopro(c, s, { f: [2600, 3000], q: 1.2, v: [[0.04, 0.16], [0.75, 0.12], [0.97, 0]] }); },
  // seis baforadas que vão se espaçando, e o ferro gritando no trilho
  trem(c, s) { let t = 0; N(7, (i) => { sopro(c, s, { t0: t, f: [1500, 420], q: 0.8, v: bate(0.8 - i * 0.05, 0.14) }); voz(c, s, { t0: t, forma: 'sine', f: [[0, 92], [0.12, 44]], v: bate(0.6, 0.15) }); t += 0.075 + i * 0.016; }); },
  freio(c, s) { for (const h of [1720, 2310, 3080]) voz(c, s, { f: [[0, h], [0.55, h * 0.82]], v: [[0.08, 0.05], [0.42, 0.045], [0.6, 0]], corta: 5200, treme: 30, passo: 37 }); sopro(c, s, { f: [4200, 2400], q: 5, v: [[0.06, 0.4], [0.4, 0.3], [0.6, 0]] }); },
  // um uivo comprido; e a alcateia que responde, cada um na sua altura
  uivo_longo(c, s) { uivo(c, s, 0, 1, 0.3, 1.5); }, alcateia(c, s) { [[0, 0.86, 0.17], [0.12, 1.12, 0.13], [0.24, 0.74, 0.16], [0.33, 1.28, 0.09], [0.45, 0.94, 0.12]].forEach(([t, h, v], i) => uivo(c, s, t, h, v, 1.25 + 0.1 * i)); },
  rosnado(c, s) { voz(c, s, { f: [[0, 74], [0.4, 92], [0.95, 58]], v: [[0.1, 0.5], [0.7, 0.42], [0.95, 0]], corta: 700, q: 4, ronca: 27 }); voz(c, s, { f: [[0, 111], [0.4, 138], [0.95, 88]], v: [[0.1, 0.26], [0.7, 0.2], [0.95, 0]], corta: 1500, q: 3, ronca: 33 }); sopro(c, s, { f: [700, 420], q: 1, v: [[0.1, 0.2], [0.7, 0.16], [0.95, 0]] }); },
  // o portão: a tranca solta, a madeira pesada range e as folhas batem no fim do curso
  portao(c, s) { sopro(c, s, { f: [1500, 700], q: 2, v: bate(0.6, 0.12) }); voz(c, s, { f: [[0, 46], [0.6, 62], [1.05, 40]], v: [[0.15, 0.3], [0.8, 0.24], [1.05, 0]], corta: 300, ronca: 19 }); voz(c, s, { t0: 0.06, f: [[0, 190], [0.4, 262], [0.85, 176]], v: [[0.1, 0.05], [0.6, 0.06], [0.85, 0]], corta: 1300, q: 7, ronca: 37 }); sopro(c, s, { t0: 0.1, f: [320, 210], q: 0.7, v: [[0.2, 0.34], [0.7, 0.26], [0.95, 0]] }); voz(c, s, { t0: 0.98, forma: 'sine', f: [[0, 118], [0.3, 38]], v: bate(0.8, 0.4) }); sopro(c, s, { t0: 0.98, f: [700, 260], q: 0.7, v: bate(0.5, 0.2) }); },
  // a torcida: vozes de muitas alturas por cima de um chiado que sobe e desce
  torcida(c, s) { for (const [f, v] of [[620, 0.66], [1150, 0.38], [2500, 0.1]]) sopro(c, s, { f: [f * 0.86, f * 1.08], q: 1.3, v: [[0.35, v], [0.9, v * 0.8], [1.9, 0]] }); N(12, () => { const h = 150 + Math.random() * 330, t0 = Math.random() * 0.4, d = 0.7 + Math.random() * 0.7; voz(c, s, { t0, f: [[0, h * 0.8], [d * 0.35, h * 1.12], [d, h * 0.84]], v: [[0.12, 0.045], [d * 0.6, 0.036], [d, 0]], corta: 1100, q: 2, treme: h * 0.02, passo: 6 }); }); },
  // cada número da contagem: um tambor e um toque de metal
  conta(c, s) { voz(c, s, { forma: 'sine', f: [[0, 168], [0.3, 54]], v: bate(0.85, 0.42) }); sopro(c, s, { f: [1300, 420], q: 0.8, v: bate(0.4, 0.1) }); voz(c, s, { forma: 'triangle', f: [[0, 587], [0.5, 585]], v: bate(0.16, 0.5) }); voz(c, s, { forma: 'sine', f: [[0, 1174], [0.4, 1171]], v: bate(0.07, 0.4) }); },
};
