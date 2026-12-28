// Música do jogo, toda sintetizada: nenhum arquivo de som. Cada instrumento vira uma amostra curta calculada uma vez;
// a partitura de cada tema é tocada compasso a compasso, com um pouco de folga no relógio do áudio, e ganha camadas quando a luta aperta.
const SR = 32000, TAU = Math.PI * 2;
let semente = 20407; const sorte = () => (semente = semente * 16807 % 2147483647) / 2147483647, ruido = () => sorte() * 2 - 1;

// ---------- instrumentos ----------
function onda(dur, f, alvo = 0.9) {
  const n = Math.floor(SR * dur), a = new Float32Array(n); let m = 0; for (let i = 0; i < n; i++) { a[i] = f(i / SR, i); m = Math.max(m, Math.abs(a[i])); }
  const k = alvo / (m || 1), fim = Math.min(n, SR * 0.02); for (let i = 0; i < n; i++) a[i] *= k * Math.min(1, (n - i) / fim); return { a };
}
/** Pele de tambor: o tom cai de f0 a f1, com o segundo modo da membrana e o estalo da batida (é ele que se ouve no alto-falante do celular). */
const tambor = (f0, f1, cai, pele, dur = 0.9) => { let r = 0; return onda(dur, (t) => { const k = 26, fase = TAU * (f1 * t + (f0 - f1) / k * (1 - Math.exp(-k * t))); r += 0.32 * (ruido() - r); return Math.tanh(1.5 * (Math.sin(fase) * Math.exp(-t / cai) + 0.42 * Math.sin(fase * 1.594 + 0.4) * Math.exp(-t / (cai * 0.34)) + pele * r * (Math.exp(-t / 0.009) + 0.25 * Math.exp(-t / 0.06)))); }); };
/** Soma de modos com queda própria: madeira, sino, metal. */
const modos = (f, lista, dur, estalo = 0) => { let r = 0, e = estalo; const cai = Math.exp(-1 / (0.004 * SR)), M = lista.map(([k, v, d]) => { const w = TAU * f * k / SR, q = Math.exp(-1 / (d * SR)); return [2 * q * Math.cos(w), q * q, 0, -v * Math.sin(w) / q]; }); return { ...onda(dur, (t) => { r = 0.5 * r + 0.5 * ruido(); let s = e * r; e *= cai; for (const m of M) { const y = m[2]; s += y; const x = m[0] * y - m[1] * m[3]; m[3] = y; m[2] = x; } return s * Math.min(1, t * 900); }), f }; };
/** Corda beliscada (Karplus-Strong): um sopro de ruído que gira numa linha de atraso e perde os agudos a cada volta. */
function corda(f, dura, brilho, dur, onde = 0.18) {
  const N = Math.round(SR / f - 0.5), linha = new Float32Array(N + 1), bruto = new Float32Array(N + 1); let r = 0, m = 0;
  for (let i = 0; i <= N; i++) { r += brilho * (ruido() - r); bruto[i] = r; m += r / (N + 1); } const d = Math.max(1, Math.round(N * onde)); for (let i = 0; i <= N; i++) linha[i] = bruto[i] - m - (i >= d ? bruto[i - d] - m : 0);
  let p = 0; const g = Math.exp(-1 / (dura * f)); return { ...onda(dur, () => { const q = (p + 1) % (N + 1), v = linha[p]; linha[p] = g * 0.5 * (linha[p] + linha[q]); p = q; return v; }), f: SR / (N + 0.5) };
}
/** Nota que se sustenta: harmônicos somados num trecho que fecha em si mesmo (as frequências cabem inteiras na volta). `peso(h, hz)` dá o timbre. */
function sustenta(f, vozes, peso, { volta = 2, sopro = 0, treme = 0, satura = 0 } = {}) {
  const n = SR * volta, a = new Float32Array(n);
  for (const dv of vozes) for (let h = 1; h * f < 9000; h++) { const w = peso(h, h * f); if (Math.abs(w) < 0.005) continue; const hz = Math.round((h * f + dv * h ** 0.7) * volta) / volta, c = 2 * Math.cos(TAU * hz / SR), fi = sorte() * TAU; let y1 = Math.sin(fi - TAU * hz / SR), y2 = Math.sin(fi - 2 * TAU * hz / SR); for (let i = 0; i < n; i++) { const y = c * y1 - y2; y2 = y1; y1 = y; a[i] += y * w; } }
  if (sopro) { let r = 0, s = 0; const v = new Float32Array(n + 1600); for (let i = 0; i < v.length; i++) { r += 0.35 * (ruido() - r); s += 0.05 * (r - s); v[i] = (r - s) * sopro; } for (let i = 0; i < n; i++) a[i] += i < 1600 ? v[i] * (i / 1600) + v[n + i] * (1 - i / 1600) : v[i]; }
  let m = 0; for (let i = 0; i < n; i++) { if (treme) a[i] *= 1 + treme * Math.sin(TAU * 5.5 * i / SR); if (satura) a[i] = Math.tanh(a[i] * satura); m = Math.max(m, Math.abs(a[i])); } for (let i = 0; i < n; i++) a[i] *= 0.8 / m; return { a, f, volta: true };
}
const pico = (hz, c, l) => Math.exp(-(((hz - c) / l) ** 2));
const FABRICA = {
  // percussão
  grave: () => tambor(128, 62, 0.21, 1.1, 1), taiko: () => tambor(196, 98, 0.17, 1.2, 0.7), couro: () => { let r = 0, s = 0; return onda(0.24, (t) => { r += 0.55 * (ruido() - r); s += 0.09 * (r - s); return (r - s) * Math.exp(-t / 0.045) + 0.6 * Math.sin(TAU * 215 * t) * Math.exp(-t / 0.04); }); },
  aro: () => modos(820, [[1, 1, 0.022], [2.1, 0.7, 0.014], [3.4, 0.4, 0.008]], 0.14, 0.7), chocalho: () => { let r = 0; return onda(0.09, (t) => { const x = ruido(), y = x - r; r = x; return y * Math.min(1, t * 160) * Math.exp(-t / 0.018); }, 0.7); },
  metal: () => modos(410, [[1, 0.7, 0.16], [1.73, 0.8, 0.13], [2.67, 0.7, 0.2], [4.1, 0.45, 0.1], [5.9, 0.35, 0.07]], 0.7, 0.8), vapor: () => { let r = 0; return onda(0.42, (t) => { const x = ruido(), y = x - 0.6 * r; r = x; return y * Math.min(1, t * 30) * Math.exp(-t / 0.1); }, 0.6); },
  bolha: () => { let f = 0; return onda(0.2, (t) => { f += TAU * (260 + 2600 * t) / SR; return Math.sin(f) * Math.min(1, t * 300) * Math.exp(-t / 0.045); }); }, gongo: () => modos(98, [[1, 1, 1.6], [1.48, 0.6, 1.2], [2.11, 0.7, 1.4], [2.9, 0.4, 0.8], [4.17, 0.3, 0.5], [6.3, 0.18, 0.3]], 3.6, 0.3),
  // cordas e lâminas
  alaude: () => corda(147, 1.3, 0.55, 1.8), koto: () => corda(330, 1.1, 0.9, 1.6, 0.09), baixo: () => corda(73, 1.0, 0.32, 1.6, 0.25), cravo: () => corda(262, 0.55, 1, 0.9, 0.06),
  marimba: () => modos(262, [[1, 1, 0.26], [3.93, 0.32, 0.07], [9.2, 0.14, 0.02]], 0.8, 0.25), sino: () => modos(523, [[0.5, 0.35, 1.3], [1, 1, 1.0], [1.19, 0.35, 0.7], [2.01, 0.5, 0.6], [2.74, 0.3, 0.4], [4.1, 0.2, 0.2]], 2.6, 0.1), caixinha: () => modos(1046, [[1, 1, 0.42], [2.76, 0.35, 0.16], [5.4, 0.2, 0.05]], 1, 0.2),
  // notas longas
  arco: () => sustenta(110, [-0.7, 0, 0.6], (h, hz) => (0.75 / h + 0.4 * pico(hz, 480, 260)) * Math.exp(-hz / 2100)), coro: () => sustenta(220, [-1.5, -0.5, 0.5, 1.5], (h, hz) => 0.5 / h ** 1.6 + pico(hz, 720, 190) + 0.55 * pico(hz, 1150, 210) + 0.2 * pico(hz, 2700, 380), { sopro: 0.35 }),
  metais: () => sustenta(147, [-0.5, 0.5], (h, hz) => (0.35 + pico(hz, 620, 420)) * Math.exp(-hz / 1500) / h ** 0.25), flauta: () => sustenta(440, [0], (h) => [0, 1, 0.24, 0.16, 0.04][h] ?? 0, { sopro: 1.1, treme: 0.16 }), cana: () => sustenta(147, [0, 0.5], (h, hz) => (h % 2 ? 1 : 0.35) * (0.2 + pico(hz, 950, 420)) * Math.exp(-hz / 2600), { treme: 0.1 }),
  guitarra: () => sustenta(82.5, [-0.5, 0.5], (h, hz) => (h % 3 === 0 ? 1.1 : 0.8) / h ** 0.7 * Math.exp(-hz / 1900), { satura: 1.1 }),
};
/** Mesa de som: [volume, lado, quanto vai para o eco da ruína]. */
const MESA = { grave: [0.5, 0, 0.16], taiko: [0.52, -0.16, 0.2], couro: [0.44, 0.18, 0.16], aro: [0.3, 0.38, 0.22], chocalho: [0.13, -0.4, 0.05], metal: [0.2, 0.42, 0.3], vapor: [0.13, -0.45, 0.2], bolha: [0.24, 0.35, 0.3], gongo: [0.34, 0, 0.35], alaude: [0.56, -0.26, 0.26], koto: [0.52, 0.24, 0.3], baixo: [0.46, 0, 0.05], cravo: [0.36, -0.3, 0.2], marimba: [0.56, -0.24, 0.24], sino: [0.34, 0.2, 0.5], caixinha: [0.3, 0.25, 0.4], arco: [0.3, 0.08, 0.2], coro: [0.18, 0, 0.55], metais: [0.42, 0.12, 0.32], flauta: [0.38, 0.1, 0.45], cana: [0.3, -0.08, 0.35], guitarra: [0.17, -0.12, 0.12] };
/** Ataque, soltura e abertura do filtro das notas longas. */
const FRASE = { arco: [0.05, 0.16, 1700], coro: [0.35, 0.7, 0], metais: [0.045, 0.16, 2400], flauta: [0.07, 0.16, 0], cana: [0.05, 0.14, 0], guitarra: [0.006, 0.05, 2900] };

// ---------- temas ----------
const EOLIO = [0, 2, 3, 5, 7, 8, 10], DORICO = [0, 2, 3, 5, 7, 9, 10], FRIGIO = [0, 1, 3, 5, 7, 8, 10], MIXO = [0, 2, 4, 5, 7, 9, 10], HARMONICO = [0, 2, 3, 5, 7, 8, 11], HIJAZ = [0, 1, 4, 5, 7, 8, 10], HIRA = [0, 2, 3, 7, 8], MIYAKO = [0, 1, 5, 7, 8];
// `bate`: X forte, x médio, o fraco. `gira` e `baixo`: graus da escala contados do acorde do compasso (`-` segura a nota). `canto`: grau/duração em passos. `aperta`: percussão que entra quando a luta esquenta.
export const TEMAS = {
  menu: { bpm: 82, raiz: 50, escala: DORICO, acordes: [1, 1, 7, 4, 1, 3, 7, 1], bate: { grave: 'X.........x.....', aro: '......o.......o.' }, gira: ['alaude', '1 . 5 . 8 . 9 . 10 . 9 . 8 . 5 .'], baixo: ['baixo', '1 - - - - - - - . . 5 - 1 - - -'], cama: 'coro',
    canto: ['flauta', 12, '5/6 4/2 3/4 4/4 5/12 _/4 7/6 8/2 7/4 5/4 6/12 _/4 8/6 7/2 5/4 4/4 3/8 5/8 4/6 3/2 2/4 0/4 1/12 _/4'], calmo: true },
  original: { ganho: 1.06, bpm: 104, raiz: 55, escala: DORICO, acordes: [1, 1, 4, 1, 3, 7, 4, 5], bate: { grave: 'X.....x.X...x...', aro: '..x.x..x..x.x.xo', chocalho: 'x.o.x.o.x.o.x.oo' }, aperta: { taiko: '..x...x...x..xXx' }, gira: ['marimba', '1 . 5 3 . 5 8 . 1 . 5 3 . 7 5 .'], baixo: ['baixo', '1 - - . . . 1 - 1 - - . 5 - 3 -'], cama: 'coro',
    canto: ['flauta', 12, '1/2 3/2 5/4 4/2 3/2 4/4 5/8 _/2 5/2 7/2 8/2 9/6 8/2 6/4 4/4 5/12 _/4 7/4 5/2 7/2 10/4 9/4 7/8 9/4 7/4 6/4 8/4 9/4 6/4 5/12 _/4'] },
  // canção de ninar que alguém canta para um gato no meio de um incêndio: valsa de caixinha, cana desafinada de vento e, por baixo, o passo manco
  espantalho: { ganho: 1, bpm: 98, comp: 12, raiz: 49, escala: HARMONICO, acordes: [1, 1, 4, 1, 6, 4, 5, 1], bate: { grave: 'X.....x..x..', aro: '..o..xo..x.o', chocalho: 'o..x..o..x.x' }, aperta: { taiko: 'X..x.xX.xx.x', couro: '...X.....X.o' }, gira: ['caixinha', '1 . 5 8 . 5 10 . 8 5 . 3'], baixo: ['baixo', '1 - - 5 - . 1 - - 5 - 4'], cama: 'coro',
    canto: ['cana', 12, '5/3 4/3 3/6 1/3 2/3 3/6 4/3 3/3 4/3 6/3 5/9 _/3 8/3 7/3 6/6 6/3 5/3 4/6 5/3 4/3 2/3 0/3 1/9 _/3'] },
  // Behemoth: tambores enormes e lentos em doze, com os metais lá no fundo · Doutor da Peste: cravo e órgão de igreja, compasso de valsa manca · Arauto: a guitarra em semicolcheias, com o sino marcando a carga
  behemoth: { ganho: 1.12, bpm: 84, comp: 12, raiz: 45, escala: FRIGIO, acordes: [1, 1, 2, 1, 6, 2, 7, 1], bate: { grave: 'X.....X..x.x', taiko: 'X..x..X..X..', couro: '......X....x' }, aperta: { taiko: 'X.xX.xX.xXxx', metal: 'x.....x.....' }, gira: ['arco', '1 - - 1 1 - 2 - - 1 - 1'], baixo: ['baixo', '1 - - - - 1 1 - - 2 - 1'], cama: 'coro', canto: ['metais', 0, '1/6 2/3 1/3 5/9 4/3 3/6 2/6 1/12 6/6 5/3 4/3 2/9 1/3 7/6 2/6 1/12'] },
  peste: { ganho: 0.98, bpm: 108, comp: 12, raiz: 50, escala: HARMONICO, acordes: [1, 4, 1, 5, 6, 4, 5, 1], bate: { grave: 'X.....x.....', aro: '..o..o..x..o', couro: '....x.....x.' }, aperta: { taiko: 'x..x..x.x.xx', chocalho: 'x.xx.xx.xx.x' }, gira: ['cravo', '1 . 5 . 8 . 3 . 8 . 5 .'], baixo: ['baixo', '1 - - - . . 5 - - - 1 -'], cama: 'coro', canto: ['flauta', 12, '5/4 6/2 5/4 4/2 3/6 2/6 4/4 5/2 4/4 3/2 2/6 1/6 8/4 7/2 6/4 5/2 4/6 3/6 2/4 4/2 2/4 7/2 1/12'] },
  arauto: { ganho: 0.86, bpm: 140, raiz: 52, escala: DORICO, acordes: [1, 1, 3, 4, 1, 7, 4, 5], bate: { grave: 'X...X..xX...X.x.', couro: '....X.......X..x', chocalho: 'x.xxx.xxx.xxx.xx' }, aperta: { taiko: 'x..x..x.x..x.xxx', metal: 'x.......x...x...' }, gira: ['guitarra', '1 . 1 5 . 1 4 . 1 . 1 3 . 1 7 .', -12], baixo: ['baixo', '1 . 1 . 1 - . 1 1 . 1 . 5 - 7 -'], cama: null, canto: ['sino', 0, '1/4 3/4 5/8 4/4 3/4 1/8 7/4 1/4 3/8 5/16 8/4 7/4 5/8 4/4 5/4 3/8 1/4 3/4 4/8 1/16'] },
  // Arauto do Eclipse: fornalha lenta. Um taiko que não apressa, corrente no contratempo, coro grave e uma melodia de cana que sempre desce, como o sol
  eclipse: { ganho: 1.06, bpm: 88, raiz: 46, escala: FRIGIO, acordes: [1, 1, 2, 1, 7, 6, 2, 1], bate: { grave: 'X.......X..x....', taiko: 'X...x..x....X...', metal: '....x.......x..x' }, aperta: { couro: 'x.x.X.x.x.xxX.xx', chocalho: 'x.xxx.xxx.xxx.xx' }, gira: ['arco', '1 - - 1 2 - 1 - 5 - - 4 2 - 1 -'], baixo: ['baixo', '1 - - - - - 1 - 1 - - - 2 - - -'], cama: 'coro',
    canto: ['cana', 0, '8/8 7/4 6/4 5/12 4/4 5/6 4/2 3/4 2/4 1/16 6/8 5/4 4/4 3/6 2/2 4/8 2/4 _/2 3/2 2/4 1/16 _/4'] },
  // Arauto das Sombras: três vozes que não concordam. O koto anda de cinco em cinco num compasso de dezesseis, o arco responde embaixo e a flauta canta por cima dos dois; o gongo só marca quando elas se encontram
  almas: { ganho: 1.1, bpm: 96, raiz: 49, escala: MIYAKO, acordes: [1, 1, 4, 1, 2, 5, 2, 1], bate: { grave: 'X..x......X..x..', aro: '..o....x.o....x.', taiko: '......x.......X.' }, aperta: { couro: 'X..x..X..x..X.xx', chocalho: 'x.oxx.oxx.oxx.ox' }, gira: ['koto', '1 . 4 5 . 1 . 4 5 . 1 . 6 5 . 4'], baixo: ['arco', '1 - - - - - 1 - - - 2 - - - 1 -'], cama: 'coro', marca: 'gongo',
    canto: ['flauta', 12, '6/8 5/4 4/4 2/12 _/4 4/6 5/2 6/4 9/4 8/12 _/4 7/8 6/4 5/4 4/6 2/2 1/8 2/4 4/4 5/8 1/12 _/4'] },
  bruto: { ganho: 1.19, bpm: 90, comp: 12, raiz: 48, escala: EOLIO, acordes: [1, 1, 6, 7, 1, 1, 4, 5], bate: { grave: 'X..X..X.xX.x', couro: '......X....o', metal: '...x.....x..' }, aperta: { taiko: 'x.xx.xx.xx.x' }, gira: ['arco', '1 - 1 1 - 1 3 - 1 1 - 1'], baixo: ['baixo', '1 - - 1 - - 1 - . 1 - 1'], cama: null,
    canto: ['metais', 0, '1/6 1/3 3/3 5/9 4/3 3/6 1/3 3/3 4/9 2/3 5/6 5/3 7/3 8/9 7/3 6/3 5/3 4/3 3/3 2/9 _/3'] },
  septico: { bpm: 118, comp: 14, raiz: 52, escala: FRIGIO, acordes: [1, 2, 1, 2, 1, 7, 2, 1], bate: { grave: 'X.....x...x...', couro: '....x.......x.', bolha: '..x.....x..x..' }, aperta: { taiko: 'x..x..x.x.x.xx', chocalho: 'x.xxx.xxx.xxxx' }, gira: ['alaude', '1 . 1 2 . 5 . 3 . 1 2 . 1 .'], baixo: ['baixo', '1 - - - - . 1 - . . 5 - 2 -'], cama: 'coro',
    canto: ['cana', 0, '5/6 6/2 5/6 4/10 2/4 1/6 3/2 5/6 6/10 4/4 8/6 7/2 5/6 7/10 4/4 6/4 5/2 4/4 2/4 1/10 _/4'] },
  vanguarda: { ganho: 1.2, bpm: 108, raiz: 45, escala: EOLIO, acordes: [1, 6, 3, 7, 1, 6, 4, 5], bate: { grave: 'X.......X...x...', couro: 'x.oox.o.x.oox.oo' }, aperta: { taiko: 'X..x..x.X..x..xx', metal: '....x.......x...' }, gira: ['arco', '1 - 1 1 5 - 1 1 3 - 1 1 5 - 3 -'], baixo: ['baixo', '1 - - - 1 - . . 1 - - - 5 - - -'], cama: 'coro',
    canto: ['metais', 12, '1/4 1/2 2/2 3/4 5/4 6/8 4/4 3/4 5/4 3/2 4/2 5/4 8/4 7/12 _/4 8/4 8/2 7/2 5/4 3/4 6/8 8/4 6/4 4/4 5/2 6/2 8/4 6/4 5/12 _/4'] },
  imperial: { ganho: 1.11, bpm: 96, raiz: 50, escala: MIXO, acordes: [1, 1, 7, 4, 1, 5, 7, 1], bate: { grave: 'X..x....X..x..x.', taiko: '......x.......xx', couro: '....x.......x...' }, aperta: { chocalho: 'x.x.x.x.x.x.xxxx', metal: 'x.......x.......' }, gira: ['alaude', '1 . 1 5 . 5 8 . 1 . 1 5 . 8 5 .'], baixo: ['baixo', '1 - - 1 - - 1 - 1 - - 1 - 5 - -'], cama: 'coro',
    canto: ['metais', 0, '1/4 5/8 4/2 3/2 5/12 _/4 7/4 5/2 4/2 2/4 4/4 6/12 _/4 8/4 8/2 9/2 10/4 8/4 9/8 7/4 5/4 7/4 8/2 7/2 5/4 4/4 5/12 _/4'] },
  automato: { ganho: 0.97, bpm: 126, raiz: 52, escala: EOLIO, acordes: [1, 3, 6, 7, 1, 3, 4, 5], bate: { grave: 'X...x...X...x...', metal: '..x...x...x..xx.', chocalho: 'x.oox.oox.oox.oo', vapor: '........o.......' }, aperta: { taiko: 'x..x..x.x..x..x.' }, gira: ['cravo', '1 5 8 5 10 8 5 8 1 5 8 5 9 8 5 3'], baixo: ['baixo', '1 . 1 . . 1 1 . 1 . 1 . . 1 5 .'], cama: null,
    canto: ['caixinha', 12, '8/2 7/2 8/4 10/4 8/4 9/2 10/2 12/8 10/4 10/2 8/2 6/4 8/4 10/4 9/12 _/4 12/2 10/2 8/4 10/4 12/4 12/4 10/4 7/8 8/2 9/2 10/4 8/4 6/4 9/8 7/4 5/4'] },
  // fumaça e relógio: a caixinha é o tique-taque, o baixo caminha como quem não tem pressa e o metal fala pouco, grave
  // Kaelen: a cidade à noite e uma máquina que não para. Batida quebrada, pistão de vapor e ferro no contratempo, baixo que pulsa como o núcleo e um chamado curto dos metais em três, três e dois
  kaelen: { ganho: 0.92, bpm: 128, raiz: 49, escala: EOLIO, acordes: [1, 1, 6, 7, 1, 4, 6, 7], bate: { grave: 'X..x......x..x..X.....x...x..x..', couro: '....X..x.o..X..x', metal: '..x.......x..x..', vapor: '......x.......o.' }, aperta: { chocalho: 'xoxxoxxoxoxxoxxo', taiko: '..x..X....x..xXx', metal: 'x..x..x.x..x..x.' }, gira: ['marimba', '1 . . 5 . . 8 . 1 . . 5 . . 9 .'], baixo: ['baixo', '1 . 1 1 . 1 . 1 1 . 1 1 . 5 - 7'], cama: 'coro',
    canto: ['metais', 0, '8/3 8/3 7/2 5/8 _/2 4/2 5/3 7/3 5/6 8/3 8/3 9/2 10/8 _/2 9/2 10/3 9/3 7/6 8/3 8/3 7/2 5/8 _/2 6/2 8/3 6/3 4/6 6/3 8/3 10/2 12/8 11/3 10/3 9/2 7/4 _/4'] },
  // Vael: um salão vazio. Cravo em valsa lenta, sino ao longe, baixo que quase não anda e um arco que nunca levanta a voz
  vael: { ganho: 1, bpm: 92, comp: 12, raiz: 46, escala: HARMONICO, acordes: [1, 6, 4, 5, 1, 2, 5, 1, 1, 5, 4, 1], bate: { grave: 'X.....x.....', aro: '...o..o..o.o' }, aperta: { taiko: 'X..x..X..x.x', couro: '......X.....', chocalho: 'x..x..x..x.x' }, gira: ['cravo', '1 . 5 . 8 . 10 . 8 . 5 .'], baixo: ['baixo', '1 - - - - - 5 - - 1 - -'], cama: 'coro',
    canto: ['arco', 0, '8/6 7/3 8/3 5/9 _/3 6/6 5/3 4/3 3/9 _/3 4/3 5/3 6/6 8/6 7/6 5/12 _/6 8/6 10/3 9/3 8/9 _/3 7/6 6/3 5/3 1/12 _/6'] },
  cronos: { ganho: 1, bpm: 104, raiz: 48, escala: HARMONICO, acordes: [1, 6, 4, 5, 1, 3, 4, 5], bate: { aro: 'x...o...x...o...', grave: 'X.....x...X.....', chocalho: '..x..xx...x..xx.' }, aperta: { couro: '....X.......X..o', metal: '....x.......x.x.', vapor: '......o.........' }, gira: ['caixinha', '8 . 5 . 10 . 5 . 8 . 5 . 12 . 10 .'], baixo: ['baixo', '1 - . 1 3 - . . 5 - . 5 4 - 3 .'], cama: 'coro',
    canto: ['metais', 0, '5/6 4/2 3/4 1/4 3/6 2/2 1/8 4/4 6/4 8/4 6/4 7/4 8/2 7/2 5/6 _/2 8/6 7/2 8/4 10/4 10/4 9/4 7/6 _/2 8/4 6/4 4/4 6/4 5/4 4/2 3/2 2/4 1/4'] },
  laminar: { ganho: 0.92, bpm: 138, raiz: 50, escala: HIRA, acordes: [1, 1, 5, 1, 1, 3, 5, 1], bate: { grave: 'X.....x...X.....', taiko: '....x..x....x.xx', aro: 'x.x...x.x.x...x.' }, aperta: { chocalho: 'xoxoxoxoxoxoxoxx', couro: '....X.......X...' }, gira: ['koto', '1 4 6 4 1 4 7 4 1 4 6 4 8 6 4 3'], baixo: ['baixo', '1 - - - - - 1 - . . 1 - 1 - - -'], cama: null,
    canto: ['flauta', 12, '6/2 7/2 8/4 7/2 6/2 4/4 5/4 4/8 _/4 3/2 4/2 5/4 4/2 3/2 2/4 1/12 _/4 9/4 8/2 7/2 8/4 6/4 7/2 6/2 4/8 5/4 4/2 5/2 4/2 3/2 2/4 3/4 1/12 _/4'] },
  lord: { ganho: 1.32, bpm: 100, raiz: 52, escala: MIYAKO, acordes: [1, 1, 3, 1, 3, 1, 5, 1], bate: { grave: 'X.....x...X.....X.....x...X.x.xx', aro: '....x.......x..o' }, aperta: { taiko: '..x..x..x..x.xxx', chocalho: 'x.x.x.x.x.x.x.xx' }, gira: ['koto', '1 . 4 5 . 4 6 . 1 . 4 5 7 6 5 4'], baixo: ['baixo', '1 - - - - - - . 1 - - . 4 - 1 -'], cama: 'coro', marca: 'gongo',
    canto: ['flauta', 0, '6/6 7/2 6/8 5/4 4/8 _/4 3/4 4/2 5/2 4/4 3/4 2/4 1/8 _/4 8/6 9/2 8/4 7/4 6/12 _/4 5/2 6/2 5/4 4/4 3/4 4/4 6/8 _/4'] },
  lobisomem: { ganho: 0.88, bpm: 122, comp: 12, raiz: 45, escala: EOLIO, acordes: [1, 7, 4, 1, 1, 7, 6, 1], bate: { grave: 'X..x.xX..x.x', couro: '..x..o..xo.x', chocalho: 'x.xx.xx.xx.x' }, aperta: { taiko: 'X.xX.xX.xXxx' }, gira: ['alaude', '1 . 1 5 . 1 7 . 5 1 . 3'], baixo: ['baixo', '1 - - - - 1 1 - - 1 - 5'], cama: 'coro',
    canto: ['cana', 12, '1/3 3/3 5/6 7/6 5/3 4/3 4/3 3/3 4/3 6/3 5/9 _/3 8/3 7/3 8/3 10/3 9/3 7/9 6/3 5/3 4/3 3/3 1/9 _/3'] },
  // cortejo no deserto: a escala que o ouvido chama de Egito (segunda abaixada, terça alta), cana sobre taiko lento e o gongo marcando a sentença
  anubis: { ganho: 1, bpm: 92, raiz: 50, escala: HIJAZ, acordes: [1, 1, 2, 1, 4, 1, 7, 1], bate: { grave: 'X.....x.X...x...', couro: '...x..x....x..xo', aro: 'o...o...o...o.x.' }, aperta: { taiko: 'X..x..x.X..x..xx', chocalho: 'x.xxx.xxx.xxx.xx' }, gira: ['alaude', '1 . 5 . 4 5 . 8 . 5 . 3 2 . 1 .'], baixo: ['baixo', '1 - - - . . 1 - 1 - - . 2 - 1 -'], cama: 'coro', marca: 'gongo',
    canto: ['cana', 12, '1/6 2/2 3/8 4/4 3/2 2/2 1/8 _/4 5/6 6/2 5/4 4/4 3/12 _/4 8/4 7/2 6/2 5/8 6/4 5/4 4/2 3/2 2/4 3/8 2/4 1/12 _/4'] },
  trovao: { ganho: 0.84, bpm: 132, raiz: 52, escala: EOLIO, acordes: [1, 1, 6, 7, 1, 3, 6, 5], bate: { grave: 'X..X..X.X..X..X.', couro: '....X.......X..o', chocalho: 'x.x.x.x.x.x.x.x.' }, aperta: { taiko: '..x..x.xx..x.xxx', metal: 'x...x...x...x...' }, gira: ['guitarra', '1 1 . 1 1 . 3 - 1 1 . 1 4 - 3 -', -12], baixo: ['baixo', '1 1 . 1 1 . 1 - 1 1 . 1 1 - 1 -'], cama: null,
    canto: ['metais', 0, '5/8 8/4 7/4 5/12 4/2 3/2 3/4 6/4 8/4 10/4 9/12 _/4 8/8 10/4 9/4 7/12 9/2 10/2 10/4 8/4 6/4 8/4 9/8 5/8'] },
  // forja em marcha: bigorna no contratempo, guitarra em galope e metais que sobem como o calor
  chamas: { ganho: 0.86, bpm: 140, raiz: 50, escala: HARMONICO, acordes: [1, 1, 4, 5, 1, 6, 4, 5], bate: { grave: 'X.XX..X.X.XX..X.', couro: '....X..o....X.oo', chocalho: 'x.xxx.xxx.xxx.xx' }, aperta: { taiko: 'X..x..x.X..x.xxx', metal: '....x.......x.x.' }, gira: ['guitarra', '1 - 1 1 . 1 2 - 1 - 1 1 . 5 4 2', -12], baixo: ['baixo', '1 - 1 1 . 1 1 - 1 - 1 1 . 1 5 -'], cama: null,
    canto: ['metais', 0, '1/6 2/2 3/8 5/12 4/4 6/6 5/2 4/8 5/12 _/4 8/6 7/2 8/8 10/8 9/4 8/4 7/8 8/4 7/4 5/12 _/4'] },
  sombra: { ganho: 1.46, bpm: 88, raiz: 48, escala: HARMONICO, acordes: [1, 1, 6, 5, 1, 4, 6, 5], bate: { grave: 'X..x......X.....', aro: 'o.o.o.oxo.o.o.xo', taiko: '............x.x.' }, aperta: { couro: '....x.......x..x', chocalho: 'xoxoxoxoxoxoxoxo' }, gira: ['alaude', '1 . . 1 . . 5 . . 3 . . 1 . 2 .'], baixo: ['arco', '1 - - - - - - - 1 - - - - - 5 -'], cama: 'coro', marca: 'gongo',
    canto: ['sino', 12, '8/8 7/4 8/4 5/12 _/4 6/4 8/4 10/8 9/8 7/8 8/4 9/4 10/4 8/4 11/8 10/4 8/4 10/4 8/4 6/8 7/12 _/4'] },
};
const FORCA = { X: 1, x: 0.68, o: 0.36 }, hz = (n) => 440 * 2 ** ((n - 69) / 12);
/** Lê a partitura de um tema uma vez: listas de [passo, grau, duração]. */
export function le(t) {
  if (t.lido) return t; t.comp ??= 16; t.lido = true; t.passo = 60 / t.bpm / (t.comp === 12 ? 3 : 4);
  const linha = (s) => { const v = s.split(' '), o = []; v.forEach((x, i) => { if (x === '.' || x === '-') return; let d = 1; while (v[i + d] === '-') d++; o.push([i, +x, d]); }); return o; };
  t.giro = linha(t.gira[1]); t.fundo = linha(t.baixo[1]); let p = 0; t.melodia = t.acordes.map(() => []); for (const x of t.canto[2].split(' ')) { const [g, d] = x.split('/'); if (g !== '_') t.melodia[Math.floor(p / t.comp)].push([p % t.comp, +g, +d]); p += +d; } t.fecha = p === t.comp * t.acordes.length; return t;
}
const nota = (t, g) => { const n = t.escala.length, i = g - 1; return t.raiz + t.escala[((i % n) + n) % n] + 12 * Math.floor(i / n); };

/** `ctx`: contexto de áudio; `saida`: para onde a música vai. */
export function criarMusica(ctx, saida) {
  const amostras = {}, mestre = ctx.createGain(), filtro = ctx.createBiquadFilter(), sala = ctx.createConvolver(), volta = ctx.createGain();
  filtro.type = 'lowpass'; filtro.frequency.value = 16000; filtro.Q.value = 0.4; mestre.gain.value = 0; volta.gain.value = 0.9; filtro.connect(mestre).connect(saida); sala.connect(volta).connect(filtro);
  { const n = Math.floor(ctx.sampleRate * 1.5), b = ctx.createBuffer(2, n, ctx.sampleRate); for (let c = 0; c < 2; c++) { const a = b.getChannelData(c); let r = 0; for (let i = 0; i < n; i++) { const t = i / ctx.sampleRate; r += (0.62 - 0.36 * t) * (ruido() - r); a[i] = t < 0.012 ? 0 : r * Math.exp(-t * 4.4); } } sala.buffer = b; } // eco da ruína: pedra a céu aberto, cauda curta
  let vol = 0.5, resta = 1, quer = null, tema = null, grupo = null, final = null, comp = 0, quando = 0, nivel = 1, pedido = 1, passagem = 0;
  let comEco = true; const amostra = (n) => { if (amostras[n]) return amostras[n]; const s = FABRICA[n](), b = ctx.createBuffer(1, s.a.length, SR); b.copyToChannel(s.a, 0); return amostras[n] = { b, f: s.f, volta: s.volta }; };
  const dobra = (t) => (/arco|guitarra/.test(t.gira[0]) ? 'arco' : t.gira[0]); // quem dobra o canto quando a música cresce
  const usa = (t) => [...new Set([...Object.keys(t.bate), ...Object.keys(t.aperta ?? {}), t.gira[0], t.baixo[0], t.canto[0], t.cama, t.marca, dobra(t)].filter(Boolean))];
  function monta(ganho = 1) { const g = ctx.createGain(), eco = ctx.createGain(), faixas = {}; g.gain.value = eco.gain.value = ganho; g.connect(filtro); eco.connect(sala); return { g, eco, faixa(n) { if (faixas[n]) return faixas[n]; const [v, lado, e] = MESA[n], f = ctx.createGain(), s = ctx.createGain(); f.gain.value = v; s.gain.value = e; let fim = f; if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = lado; fim = f.connect(p); } fim.connect(g); fim.connect(s).connect(eco); return faixas[n] = f; }, solta(t, d) { for (const x of [g, eco]) { x.gain.cancelScheduledValues(t); x.gain.setValueAtTime(x.gain.value, t); x.gain.linearRampToValueAtTime(0, t + d); } setTimeout(() => { g.disconnect(); eco.disconnect(); }, (t - ctx.currentTime + d) * 1000 + 2500); } }; }
  function toca(gr, ins, n, t, dur, v) {
    const s = amostra(ins), o = ctx.createBufferSource(), g = ctx.createGain(), F = FRASE[ins]; o.buffer = s.b; if (s.f) o.playbackRate.value = hz(n) / s.f; o.loop = !!s.volta; t = Math.max(t, ctx.currentTime);
    if (F) { const [at, so, ab] = F, fim = t + Math.max(dur, at * 1.2); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + at); g.gain.setTargetAtTime(v * 0.82, t + at, 0.25); g.gain.setTargetAtTime(0, fim, so / 3); o.start(t, sorte() * 1.5); o.stop(fim + so * 2.4);
      if (ab) { const k = ctx.createBiquadFilter(); k.type = 'lowpass'; k.Q.value = 0.6; k.frequency.setValueAtTime(ab * 0.3, t); k.frequency.linearRampToValueAtTime(ab * (0.55 + 0.45 * v), t + at * 2.2); k.frequency.setTargetAtTime(ab * 0.55, t + at * 2.2, 0.3); o.connect(k).connect(g); } else o.connect(g);
    } else { g.gain.value = v; o.connect(g); o.start(t); }
    g.connect(gr.faixa(ins));
  }
  /** Um compasso inteiro do tema, com as camadas da parte em que ele está. */
  function compasso(t, gr, k, T0, nv) {
    const n8 = t.acordes.length, b = k % n8, parte = Math.floor(k / n8) % 4, ac = t.acordes[b] - 1, P = t.passo, solta = () => ruido() * 0.004, penta = t.escala.length === 5, cheio = nv >= 2, ralo = !cheio && (nv < 1 || parte === 3);
    // 0: percussão e giro; 1: entra o canto; 2: canto e cama; 3: respiro, que volta com um rufo
    const bate = (m, forca) => { for (const [ins, s] of Object.entries(m)) { const L = s.length, de = (k * t.comp) % L; for (let i = 0; i < t.comp; i++) { const c = s[(de + i) % L]; if (c !== '.') toca(gr, ins, 0, T0 + i * P + solta(), 0, FORCA[c] * forca * (0.92 + 0.16 * sorte())); } } };
    bate(ralo && !t.calmo ? { grave: t.bate.grave } : t.bate, ralo ? 0.62 : 1); if (cheio && t.aperta) bate(t.aperta, 0.9);
    if (b === n8 - 1 && !t.calmo && nv >= 1) for (let i = t.comp - (cheio ? 8 : 4); i < t.comp; i++) toca(gr, 'taiko', 0, T0 + i * P, 0, 0.35 + 0.6 * (i - t.comp + 8) / 8);
    if (t.marca && b === 0) toca(gr, t.marca, 45, T0, 0, 0.8); if (b === 0 && k && !t.calmo) toca(gr, 'grave', 0, T0, 0, 1);
    const [gi, , go = 0] = t.gira; for (const [i, g, d] of t.giro) toca(gr, gi, nota(t, g + ac) + go, T0 + i * P + solta(), d * P * 0.92, (i % 4 ? 0.62 : 0.86) * (ralo ? 0.8 : 1));
    if (nv >= 1 || t.calmo) for (const [i, g, d] of t.fundo) toca(gr, t.baixo[0], nota(t, g + ac) - (go || t.raiz > 54 ? 24 : 12), T0 + i * P, d * P * 0.95, i ? 0.72 : 0.95);
    if (t.cama && (parte >= 2 || cheio || nv < 1 || (t.calmo && k >= 4))) for (const g of penta ? [0, 7] : [1, 3, 5]) { const r = nota(t, 1 + ac), quinta = g && !t.escala.includes((r + 7 - t.raiz) % 12) ? 5 : g, m = penta ? r + quinta : nota(t, g + ac); toca(gr, t.cama, m, T0, t.comp * P * 0.96, 0.7); }
    if (t.calmo ? parte % 2 === 1 : nv >= 1 && (parte === 1 || parte === 2 || cheio)) for (const [i, g, d] of t.melodia[b]) { const [ins, oit] = t.canto, m = nota(t, g) + oit; toca(gr, ins, m, T0 + i * P, d * P * 0.94, i % 4 ? 0.78 : 0.95); if ((parte === 2 && !t.calmo) || nv >= 3) toca(gr, dobra(t), m - (oit ? 12 : 0), T0 + i * P, d * P * 0.9, 0.55); }
  }
  /** Agenda tudo o que começa antes de `ate`. */
  function agenda(ate) { if (!tema) return; if (quando < ctx.currentTime) quando = ctx.currentTime + 0.05; /* o jogo travou: retoma no compasso seguinte em vez de despejar tudo junto */ while (quando < ate) { if (pedido !== nivel) nivel = pedido; compasso(tema, grupo, comp, quando, nivel); quando += tema.comp * tema.passo; comp++; } }
  /** Com o tema já tocando, prepara os instrumentos do toque final, para a vitória não prender um quadro. */
  const reserva = () => { const n = ['metais', 'coro', 'arco', 'gongo'].find((x) => !amostras[x]); if (n) setTimeout(() => { amostra(n); reserva(); }, 260); };
  const eu = {
    TEMAS, agenda, get tema() { return tema && Object.keys(TEMAS).find((k) => TEMAS[k] === tema); }, get quer() { return quer; }, get nivel() { return pedido; }, get abafada() { return resta; }, get compasso() { return comp; }, mestre,
    /** Troca o tema (`null` cala). As amostras que faltam são calculadas uma por vez, para não prender um quadro do jogo. */
    toca(id, espera = 0.42) {
      if (id === quer) return; quer = id; const t = id ? le(TEMAS[id] ?? TEMAS.original) : null; const vez = ++passagem, agora = ctx.currentTime; if (final) { final.solta(agora, 0.35); final = null; } if (grupo) grupo.solta(agora, 0.5); tema = grupo = null; if (!t) return;
      const falta = usa(t).filter((n) => !amostras[n]); if (!amostras.taiko) falta.push('taiko');
      const segue = () => { if (vez !== passagem) return; if (falta.length) { amostra(falta.pop()); return void setTimeout(segue, 12); } tema = t; grupo = monta(t.ganho); comp = 0; nivel = pedido; quando = Math.max(agora + espera, ctx.currentTime + 0.06); agenda(ctx.currentTime + 0.5); if (!ctx.startRendering && !t.calmo) reserva(); };
      if (ctx.startRendering) { falta.forEach(amostra); falta.length = 0; } segue();
    },
    nivelar(n) { pedido = n; },
    volume(v, d = 0.25) { vol = v; mestre.gain.setTargetAtTime(v * v * 1.15 * resta, ctx.currentTime, d / 3); },
    /** Abafa a música: `f` é o corte do filtro (16000 = aberta), `v` o quanto fica do volume. */
    abafa(f, v = 1, d = 0.2) { const t = ctx.currentTime; resta = v; filtro.frequency.cancelScheduledValues(t); filtro.frequency.setTargetAtTime(f, t, d); mestre.gain.setTargetAtTime(vol * vol * 1.15 * v, t, d); },
    /** Toque curto do resultado, no tom da luta: fanfarra para a vitória, queda para a derrota. Depois dele entra o tema `depois`. */
    fecha(ganhou, depois = 'menu') {
      let raiz = tema?.raiz ?? 50; if (raiz > 52) raiz -= 5; eu.toca(depois, 5.4);
      const gr = monta(), t = ctx.currentTime + 0.05, m = (n, i, d, v, ins = 'metais') => toca(gr, ins, raiz + n, t + i * 0.15, d * 0.15, v);
      if (ganhou) { [[0, 0, 2], [7, 2, 1], [7, 3, 1], [12, 4, 3], [10, 7, 1], [12, 8, 9]].forEach(([n, i, d]) => { m(n, i, d, 0.95); m(n - 12, i, d, 0.7); }); [[0, 8], [4, 8], [7, 8]].forEach(([n, i]) => m(n + 12, i, 9, 0.8, 'coro')); for (const [i, v] of [[0, 1], [2, 0.6], [3, 0.6], [4, 1], [6, 0.5], [7, 0.7], [8, 1]]) toca(gr, 'grave', 0, t + i * 0.15, 0, v); for (let i = 5; i < 8; i++) toca(gr, 'taiko', 0, t + i * 0.15, 0, 0.5 + i * 0.05); toca(gr, 'gongo', raiz - 5, t + 1.2, 0, 0.7); }
      else { [[7, 0, 4], [5, 4, 4], [3, 8, 4], [2, 12, 3], [0, 15, 12]].forEach(([n, i, d]) => { m(n - 12, i, d, 0.7, 'arco'); m(n, i, d, 0.6, 'coro'); }); for (const [i, v] of [[0, 0.8], [8, 0.6], [15, 0.9]]) toca(gr, 'grave', 0, t + i * 0.15, 0, v); }
      gr.solta(t + 4.6, 0.8); final = gr;
    },
    /** O eco custa um pouco de processador: em celular fraco ele sai. */
    eco(sim) { if (sim === comEco) return; comEco = sim; if (sim) sala.connect(volta); else sala.disconnect(); },
    para() { quer = null; if (grupo) grupo.solta(ctx.currentTime, 0.3); if (final) final.solta(ctx.currentTime, 0.3); tema = grupo = final = null; passagem++; },
  };
  return eu;
}
