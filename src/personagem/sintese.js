// Sons sintetizados na hora, sem gravação: tocam enquanto o banco de sons ainda está abrindo (e se o navegador não conseguir abrir).
export function sintetiza(audio, mestre, tipo) {
  const t = audio.currentTime, g = audio.createGain(); g.connect(mestre);
  const env = (v, d) => { g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); };
  const tom = (f1, f2, d, forma = 'sine') => { const o = audio.createOscillator(); o.type = forma; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + d); o.connect(g); o.start(t); o.stop(t + d); };
  const ruido = (f, d, q = 1) => { const b = audio.createBuffer(1, audio.sampleRate * d, audio.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; const s = audio.createBufferSource(), k = audio.createBiquadFilter(); k.type = 'bandpass'; k.frequency.setValueAtTime(f, t); k.frequency.exponentialRampToValueAtTime(f / 3, t + d); k.Q.value = q; s.buffer = b; s.connect(k).connect(g); s.start(t); };
  if (tipo === 'soco') { env(0.12, 0.14); ruido(1900, 0.14); }
  else if (tipo === 'chute') { env(0.17, 0.22); ruido(1100, 0.22); }
  else if (tipo === 'acerto') { env(0.42, 0.18); ruido(700, 0.16, 0.7); tom(190, 60, 0.18, 'triangle'); }
  else if (tipo === 'forte') { env(0.6, 0.42); ruido(480, 0.35, 0.6); tom(140, 34, 0.4, 'triangle'); }
  else if (tipo === 'pedra') { env(0.4, 0.2); ruido(320, 0.2, 1.4); tom(120, 70, 0.12, 'square'); }
  else if (tipo === 'terremoto') { env(0.75, 0.95); ruido(210, 0.95, 0.5); tom(96, 24, 0.8, 'triangle'); }
  else if (tipo === 'lodo') { env(0.5, 0.6); ruido(520, 0.6, 2.2); tom(170, 48, 0.42, 'sine'); }
  else if (tipo === 'acido') { env(0.045, 0.2); ruido(5200, 0.2, 0.7); }
  else if (tipo === 'def_raizes') { env(0.42, 0.26); ruido(900, 0.12, 2.4); tom(260, 150, 0.2, 'triangle'); }
  else if (tipo === 'def_membrana') { env(0.4, 0.4); ruido(700, 0.3, 3); tom(120, 260, 0.32, 'sine'); }
  else if (tipo === 'def_pedra') { env(0.46, 0.24); ruido(420, 0.2, 1.2); tom(150, 80, 0.16, 'square'); }
  else if (tipo === 'def_manoplas') { env(0.36, 0.34); ruido(900, 0.12, 1.2); tom(280, 170, 0.26, 'triangle'); ruido(6800, 0.07, 1.1); tom(2900, 420, 0.08, 'square'); }
  else if (tipo === 'def_latao') { env(0.26, 0.5); ruido(4600, 0.3, 0.5); tom(540, 500, 0.45, 'triangle'); tom(812, 790, 0.3, 'square'); }
  else if (tipo === 'def_laminas' || tipo === 'def_haste' || tipo === 'def_katana') { env(0.24, 0.42); ruido(5200, 0.1, 1.4); tom(tipo === 'def_haste' ? 1240 : 1960, tipo === 'def_haste' ? 1130 : 1700, 0.4, 'triangle'); tom(3010, 2700, 0.24, 'sine'); }
  else if (tipo === 'def_jade') { env(0.3, 0.34); ruido(1500, 0.08, 1.8); tom(1180, 1010, 0.32, 'sine'); tom(420, 300, 0.2, 'triangle'); }
  else if (tipo === 'escudo' || tipo === 'def_escudo') { env(0.3, 0.55); tom(420, 300, 0.5, 'triangle'); tom(1130, 860, 0.35, 'sine'); }
  else if (tipo === 'haste') { env(0.24, 0.26); ruido(2400, 0.2, 1.6); tom(520, 250, 0.16, 'triangle'); tom(1700, 1500, 0.2, 'sine'); }
  else if (tipo === 'katana') { env(0.22, 0.34); ruido(5600, 0.1, 1.8); tom(2700, 1700, 0.12, 'triangle'); tom(4100, 3300, 0.2, 'sine'); ruido(2100, 0.32, 0.3); } // aço fino e, por baixo, o farfalhar das pétalas
  else if (tipo === 'petalas') { env(0.26, 0.6); ruido(6400, 0.07, 2.4); [3136, 3951, 4699, 5588].forEach((f, i) => tom(f, f * 0.97, 0.22 + i * 0.09, 'sine')); ruido(3000, 0.4, 0.3); } // cristal e um corte seco
  else if (tipo === 'shing') { env(0.24, 0.6); ruido(7200, 0.18, 2.6); tom(1800, 4200, 0.16, 'triangle'); tom(5200, 5000, 0.55, 'sine'); }
  else if (tipo === 'florada') { env(0.6, 0.9); ruido(380, 0.5, 0.6); tom(110, 34, 0.6, 'triangle'); [1568, 2349, 3136].forEach((f) => tom(f, f * 0.9, 0.7, 'sine')); }
  else if (tipo === 'coro') { env(0.2, 1.5); [98, 116.5, 146.8, 196].forEach((f) => { tom(f, f * 1.01, 1.4, 'sawtooth'); }); ruido(420, 1.3, 3); } // vozes graves, bem baixas
  else if (tipo === 'empala') { env(0.6, 0.5); tom(74, 34, 0.42, 'sine'); ruido(500, 0.12, 0.8); [0.05, 0.1, 0.14, 0.21].forEach((q, i) => tom(2600 + i * 430, 2400 + i * 400, 0.09, 'triangle')); }
  else if (tipo === 'leao') { env(0.4, 0.85); ruido(260, 0.8, 2.4); tom(92, 58, 0.8, 'sawtooth'); tom(184, 120, 0.6, 'square'); tom(1420, 1180, 0.5, 'sine'); }
  else if (tipo === 'investida') { env(0.4, 0.6); ruido(420, 0.6, 0.8); tom(70, 130, 0.5, 'sawtooth'); }
  else if (tipo === 'trombada') { env(0.75, 0.6); ruido(360, 0.4, 0.6); tom(150, 40, 0.45, 'triangle'); tom(610, 380, 0.5, 'square'); }
  else if (tipo === 'vapor') { env(0.26, 0.7); ruido(5200, 0.7, 0.4); }
  else if (tipo === 'jato') { env(0.6, 0.75); ruido(2600, 0.7, 0.4); tom(60, 190, 0.4, 'sawtooth'); }
  else if (tipo === 'pisao') { env(0.8, 0.7); ruido(300, 0.55, 0.5); tom(130, 28, 0.55, 'triangle'); }
  else if (tipo === 'troca') { env(0.42, 0.5); ruido(380, 0.4, 0.5); tom(78, 150, 0.3, 'sine'); [0.09, 0.14, 0.2].forEach((q, i) => { const o = audio.createOscillator(), a = audio.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime([1870, 2490, 3320][i], t + q); o.frequency.exponentialRampToValueAtTime([1810, 2400, 3150][i], t + q + 0.24); a.gain.setValueAtTime(0.0001, t); a.gain.setValueAtTime(0.34, t + q); a.gain.exponentialRampToValueAtTime(0.001, t + q + 0.26); o.connect(a); a.connect(mestre); o.start(t + q); o.stop(t + q + 0.28); }); } // fumaça densa e, por cima, a arma que se cristaliza
  else if (tipo === 'nevoa') { env(0.4, 0.6); ruido(300, 0.55, 0.4); tom(64, 112, 0.4, 'sine'); }
  else if (tipo === 'punhoVeu') { env(0.2, 0.2); ruido(1250, 0.13, 0.8); tom(330, 120, 0.16, 'triangle'); tom(980, 1460, 0.1, 'sine'); }
  else if (tipo === 'estouro') { env(0.7, 0.6); ruido(620, 0.4, 0.6); tom(210, 38, 0.5, 'sawtooth'); tom(1180, 390, 0.3, 'triangle'); }
  else if (tipo === 'lancaVeu') { env(0.3, 0.42); ruido(2100, 0.34, 1.1); tom(240, 920, 0.2, 'sawtooth'); tom(1560, 1050, 0.34, 'sine'); }
  else if (tipo === 'espada') { env(0.24, 0.36); ruido(4700, 0.13, 1.6); tom(2050, 1480, 0.14, 'triangle'); tom(3170, 2920, 0.3, 'sine'); tom(150, 88, 0.12, 'sine'); }
  else if (tipo === 'machado') { env(0.5, 0.5); ruido(520, 0.4, 0.6); tom(120, 46, 0.36, 'triangle'); tom(690, 520, 0.34, 'square'); }
  else if (tipo === 'def_veu') { env(0.6, 0.55); ruido(170, 0.45, 0.6); tom(92, 58, 0.5, 'sine'); tom(46, 40, 0.5, 'triangle'); } // ressonância abafada
  else if (tipo === 'pulo') { env(0.12, 0.16); tom(210, 420, 0.15); }
  else if (tipo === 'esquiva') { env(0.2, 0.25); ruido(1500, 0.25, 0.5); tom(520, 900, 0.18); }
  else if (tipo === 'carga') { env(0.2, 0.5); tom(110, 620, 0.46, 'sawtooth'); }
  else if (tipo === 'agarrar') { env(0.16, 0.16); ruido(620, 0.16, 0.6); }
  else if (tipo === 'lamina') { env(0.2, 0.16); ruido(4200, 0.14, 1.6); tom(2300, 1500, 0.12, 'triangle'); }
  else if (tipo === 'garra') { env(0.24, 0.17); ruido(2600, 0.15, 0.9); tom(900, 260, 0.12, 'sawtooth'); }
  else if (tipo === 'bote') { env(0.4, 0.4); ruido(900, 0.35, 0.6); tom(120, 320, 0.3, 'sawtooth'); }
  else if (tipo === 'uivo') { env(0.3, 0.8); tom(300, 640, 0.75, 'triangle'); tom(452, 955, 0.7, 'sine'); }
  else if (tipo === 'suga') { env(0.24, 0.6); tom(980, 330, 0.5, 'sine'); tom(1470, 495, 0.42, 'triangle'); }
  else if (tipo === 'dreno') { env(0.7, 0.8); ruido(520, 0.6, 0.6); tom(520, 44, 0.7, 'sawtooth'); }
  else if (tipo === 'fio') { env(0.2, 0.5); tom(1800, 3400, 0.4, 'sine'); tom(2710, 4100, 0.3, 'triangle'); }
  else if (tipo === 'execucao') { env(0.7, 0.7); ruido(900, 0.4, 0.6); tom(260, 40, 0.5, 'sawtooth'); }
  else if (tipo === 'apara') { env(0.34, 0.5); tom(1500, 1220, 0.45, 'triangle'); tom(2250, 1900, 0.3, 'square'); }
  else if (tipo === 'quebra') { env(0.55, 0.6); ruido(3000, 0.45, 0.8); tom(700, 90, 0.4, 'square'); }
  else if (tipo === 'carrega') { env(0.3, 0.6); tom(330, 660, 0.4, 'triangle'); tom(990, 1320, 0.5, 'sine'); }
  else if (tipo === 'pulso') { env(0.6, 0.7); tom(220, 60, 0.6, 'sawtooth'); tom(880, 440, 0.4, 'sine'); }
  else if (tipo === 'agulha') { env(0.18, 0.2); ruido(3400, 0.16, 2); tom(900, 1700, 0.14, 'triangle'); }
  else if (tipo === 'ruptura') { env(0.45, 0.5); ruido(800, 0.45, 1.6); tom(240, 60, 0.4, 'sine'); }
  else if (tipo === 'coluna') { env(0.65, 0.8); ruido(420, 0.75, 1.2); tom(90, 210, 0.5, 'sawtooth'); }
  else if (tipo === 'estala') { env(0.2, 0.13); ruido(7200, 0.07, 1.1); tom(3600, 480, 0.07, 'square'); tom(1900, 260, 0.11, 'sawtooth'); } // estalo agudo de eletricidade
  else if (tipo === 'zumbe') { g.gain.setValueAtTime(0.02, t); g.gain.exponentialRampToValueAtTime(0.24, t + 0.7); g.gain.exponentialRampToValueAtTime(0.001, t + 0.95); tom(52, 116, 0.95, 'sawtooth'); tom(104, 235, 0.95, 'square'); ruido(1800, 0.9, 5); } // zumbido grave que cresce
  else if (tipo === 'trovoa') { env(0.32, 0.85); tom(64, 150, 0.7, 'sawtooth'); tom(1320, 2640, 0.3, 'sine'); ruido(5200, 0.4, 0.7); }
  else if (tipo === 'trovao') { env(0.75, 1.15); ruido(6200, 0.09, 0.6); ruido(230, 1.1, 0.4); tom(74, 25, 1, 'sawtooth'); tom(190, 38, 0.3, 'square'); } // trovão distorcido
  else if (tipo === 'subgrave') { env(0.85, 1.2); tom(54, 23, 1.15, 'sine'); tom(81, 34, 0.8, 'sine'); }
  else if (tipo === 'manoplas') { env(0.5, 0.5); ruido(1300, 0.1, 1.2); tom(310, 210, 0.4, 'triangle'); tom(777, 640, 0.3, 'square'); tom(120, 46, 0.3, 'sine'); }
  else if (tipo === 'provoca') { env(0.14, 0.3); tom(300, 520, 0.12, 'triangle'); tom(520, 780, 0.28, 'sine'); }
  else if (tipo === 'aura') { env(0.26, 1.5); tom(46, 118, 1.4, 'sawtooth'); tom(92, 238, 1.4, 'triangle'); ruido(240, 1.3, 1.4); }
  else if (tipo === 'terror') { env(0.75, 1.7); ruido(300, 1, 0.8); tom(74, 31, 1.5, 'sawtooth'); tom(196, 185, 1.6, 'triangle'); tom(277, 262, 1.5, 'sine'); }
  else if (tipo === 'nocaute') { env(0.85, 1.5); ruido(700, 0.16, 0.5); ruido(160, 1.2, 0.5); tom(150, 27, 0.9, 'sine'); tom(300, 40, 0.4, 'triangle'); } // o golpe final: um baque grave que se estica com a câmera lenta
  else if (tipo === 'susto') { env(0.16, 0.4); tom(720, 330, 0.3, 'triangle'); tom(1040, 500, 0.26, 'sine'); }
  else if (tipo === 'toque') { env(0.07, 0.09); tom(880, 1180, 0.08, 'triangle'); }
  else if (tipo === 'abre') { env(0.09, 0.2); tom(420, 840, 0.18, 'triangle'); ruido(2600, 0.12, 1); }
  else if (tipo === 'estrela') { env(0.22, 0.7); tom(660, 990, 0.3, 'triangle'); tom(1320, 1980, 0.6, 'sine'); }
  else if (tipo === 'gongo') { env(0.35, 1.4); tom(220, 214, 1.4); tom(331, 326, 1.4); }
}
