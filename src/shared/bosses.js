// Fichas das criaturas colossais. Tudo aqui é dado puro, lido pela simulação (sim.js) e pelo cliente (modelos voxel).
// Coordenadas locais da criatura: x à direita, y para cima, z para a frente; em metros, na escala 1.
//
// parts: pontos fracos que os pequenos guerreiros escalam e quebram.
//   effect: 'slow'    → cada parte quebrada reduz a velocidade
//           'noFly'   → sem voo
//           'weak'    → habilidades com a mesma `tag` causam metade do dano e recarregam 50% mais devagar
//           'disable' → habilidades/variações com a mesma `tag` deixam de existir
//           'stun'    → ponto vital: dano extra e, ao quebrar, a criatura fica atordoada
// basic: variações do ataque básico (alternadas); uma variação com `tag` some quando a parte correspondente é desativada.
// abilities: três habilidades por criatura (teclas 1–3 / botões quando você é o chefão). `windup` é o aviso no chão
// antes do golpe: é o que torna a luta legível e esquivável.

export const BOSSES = {
  sentinela: {
    id: 'sentinela', name: 'Sentinela', title: 'Guardião das Ruínas', emoji: '🗿', color: '#c9a45a',
    height: 12, radius: 3.4, speed: 6.2, hp: 4200, hpPerPlayer: 1400, mass: 1,
    body: [[0, 3.2, 0, 2.6], [0, 7.2, 0, 3.4], [0, 10.3, 0.6, 1.7]],
    parts: [
      { id: 'nucleo', name: 'Núcleo', at: [0, 7, 2.4], r: 1.3, hp: 650, weak: 2, effect: 'stun' },
      { id: 'coroa', name: 'Coroa e chifres', at: [0, 11.4, 0.5], r: 1.5, hp: 500, weak: 1.5, effect: 'weak', tag: 'raio' },
      { id: 'bracoE', name: 'Braço esquerdo', at: [4.3, 6.3, 0.4], r: 1.8, hp: 600, weak: 1.3, effect: 'weak', tag: 'punho' },
      { id: 'bracoD', name: 'Braço direito', at: [-4.3, 6.3, 0.4], r: 1.8, hp: 600, weak: 1.3, effect: 'weak', tag: 'punho' },
      { id: 'pernaE', name: 'Perna esquerda', at: [1.9, 2, 0.1], r: 1.5, hp: 700, weak: 1.3, effect: 'slow' },
      { id: 'pernaD', name: 'Perna direita', at: [-1.9, 2, 0.1], r: 1.5, hp: 700, weak: 1.3, effect: 'slow' },
    ],
    basic: [
      { kind: 'swipe', name: 'Soco de pedra', dmg: 120, range: 7, arc: 1.3, kb: 12, windup: 0.32, cd: 1.15, tag: 'punho', anim: 'punchR' },
      { kind: 'swipe', name: 'Revés', dmg: 110, range: 7, arc: 1.5, kb: 14, windup: 0.32, cd: 1.15, tag: 'punho', anim: 'punchL' },
    ],
    abilities: [
      { id: 'sismo', name: 'Impacto Sísmico', icon: '💥', kind: 'stomp', dmg: 210, r: 9, kb: 18, carve: 2.6, windup: 0.75, cd: 7, anim: 'slam' },
      { id: 'rocha', name: 'Arremesso de Rocha', icon: '🪨', kind: 'throw', dmg: 190, aoe: 3.6, carve: 3, speed: 36, windup: 0.6, cd: 5.5, tag: 'punho', anim: 'throw', rip: true },
      { id: 'raio', name: 'Raio do Núcleo', icon: '🔆', kind: 'beam', dmg: 280, len: 36, width: 1.8, dur: 1.6, windup: 0.85, cd: 10, tag: 'raio', anim: 'beam' },
    ],
  },
  dragao: {
    id: 'dragao', name: 'Dragão Celestial', title: 'Senhor das Tempestades', emoji: '🐲', color: '#5aa7ff',
    height: 9, radius: 3.6, speed: 7.4, flySpeed: 13, canFly: true, hp: 3900, hpPerPlayer: 1300, mass: 0.9,
    body: [[0, 4.5, 0, 2.6], [0, 6.2, 4, 1.5], [0, 7.5, 5.9, 1.4], [0, 3.9, -4.4, 1.6]],
    parts: [
      { id: 'asaE', name: 'Asa esquerda', at: [3.2, 6.4, -1.6], r: 2.4, hp: 520, weak: 1.4, effect: 'noFly' },
      { id: 'asaD', name: 'Asa direita', at: [-3.2, 6.4, -1.6], r: 2.4, hp: 520, weak: 1.4, effect: 'noFly' },
      { id: 'chifres', name: 'Chifres', at: [0, 8.6, 4.9], r: 1.2, hp: 420, weak: 1.8, effect: 'weak', tag: 'tempestade' },
      { id: 'cauda', name: 'Cauda', at: [0, 3.8, -7.8], r: 1.6, hp: 480, weak: 1.3, effect: 'disable', tag: 'cauda' },
      { id: 'pernas', name: 'Patas', at: [0, 1.6, 0], r: 2.4, hp: 650, weak: 1.2, effect: 'slow' },
    ],
    basic: [
      { kind: 'swipe', name: 'Garras', dmg: 105, range: 7, arc: 1.3, kb: 10, windup: 0.28, cd: 1.0, anim: 'claw' },
      { kind: 'swipe', name: 'Chicote de cauda', dmg: 130, range: 9, arc: 2.6, kb: 18, windup: 0.4, cd: 1.3, tag: 'cauda', anim: 'tail', back: true },
    ],
    abilities: [
      { id: 'sopro', name: 'Sopro Estelar', icon: '🔥', kind: 'breath', dmg: 230, len: 17, arc: 0.55, dur: 1.5, windup: 0.5, cd: 7, anim: 'breath' },
      { id: 'voo', name: 'Voo Celestial', icon: '🪽', kind: 'fly', windup: 0.2, cd: 1.5, anim: 'fly', needs: ['asaE', 'asaD'] },
      { id: 'tempestade', name: 'Tempestade', icon: '⛈️', kind: 'storm', dmg: 150, r: 10, strikes: 9, dur: 4, range: 34, windup: 0.6, cd: 12, tag: 'tempestade', anim: 'roar' },
    ],
  },
  gorila: {
    id: 'gorila', name: 'Gorila Vulcânico', title: 'Fúria de Magma', emoji: '🦍', color: '#ff6a2a',
    height: 11, radius: 3.6, speed: 7, hp: 4300, hpPerPlayer: 1400, mass: 1.1,
    // regiões do Gorila Vulcânico do laboratório V10 (modelo de 4,11 m escalado para 11 m; -x é o lado direito)
    body: [[0, 6.2, -0.4, 3.1], [0, 3.2, 0.2, 2.6], [0, 8.1, 3.0, 1.8], [-4.8, 2.6, 1.6, 1.6], [4.8, 2.6, 1.6, 1.6]],
    parts: [
      { id: 'cabeca', name: 'Cabeça', at: [0, 8.1, 3.5], r: 1.8, hp: 480, weak: 1.8, effect: 'stun' },
      { id: 'nucleo', name: 'Núcleo', at: [0, 5.3, 2.7], r: 1.3, hp: 420, weak: 2.1, effect: 'weak', tag: 'salto' },
      { id: 'dorso', name: 'Vulcão das costas', at: [0, 8.3, -2.1], r: 2, hp: 460, weak: 1.5, effect: 'weak', tag: 'erupcao' },
      { id: 'bracoD', name: 'Braço direito', at: [-4.6, 4.4, 1], r: 2.1, hp: 520, weak: 1.3, effect: 'weak', tag: 'arremesso' },
      { id: 'bracoE', name: 'Braço esquerdo', at: [4.6, 4.4, 1], r: 2.1, hp: 520, weak: 1.3, effect: 'weak', tag: 'arremesso' },
      { id: 'pernaD', name: 'Perna direita', at: [-2.1, 1.7, -0.2], r: 1.7, hp: 440, weak: 1.2, effect: 'slow' },
      { id: 'pernaE', name: 'Perna esquerda', at: [2.1, 1.7, -0.2], r: 1.7, hp: 440, weak: 1.2, effect: 'slow' },
    ],
    basic: [
      { kind: 'swipe', name: 'Murro vulcânico', dmg: 135, range: 7, arc: 1.3, kb: 14, windup: 0.32, cd: 1.15, anim: 'punchR' },
      { kind: 'swipe', name: 'Tapa de magma', dmg: 120, range: 7, arc: 1.6, kb: 16, windup: 0.32, cd: 1.15, anim: 'punchL' },
    ],
    abilities: [
      { id: 'arrancar', name: 'Arrancar e Arremessar', icon: '🌳', kind: 'throw', dmg: 230, aoe: 4.2, carve: 3.6, speed: 32, windup: 0.7, cd: 6, tag: 'arremesso', anim: 'throw', rip: true, big: true },
      { id: 'erupcao', name: 'Erupção', icon: '🌋', kind: 'stomp', dmg: 170, r: 7.5, kb: 14, carve: 1.6, windup: 0.6, cd: 9, tag: 'erupcao', anim: 'pound', bombs: 7 },
      { id: 'salto', name: 'Salto Vulcânico', icon: '⤴️', kind: 'leap', dmg: 240, r: 7, kb: 20, carve: 3, range: 28, windup: 0.45, cd: 8, tag: 'salto', anim: 'leap' },
    ],
  },
  tubarao: {
    id: 'tubarao', name: 'Tubarão Sombrio', title: 'Predador Sob o Chão', emoji: '🦈', color: '#6b5bd6',
    height: 7.5, radius: 3.2, speed: 8.5, burrowSpeed: 15, hp: 3800, hpPerPlayer: 1300, mass: 0.9,
    body: [[0, 3.6, 0, 2.4], [0, 3.8, 3.8, 2.1], [0, 3.6, -3.8, 1.7]],
    parts: [
      { id: 'barbatana', name: 'Barbatana dorsal', at: [0, 6.9, -0.6], r: 1.4, hp: 480, weak: 1.6, effect: 'disable', tag: 'mergulho' },
      { id: 'mandibula', name: 'Mandíbula', at: [0, 2.6, 5.2], r: 1.6, hp: 520, weak: 1.8, effect: 'weak', tag: 'devorar' },
      { id: 'cauda', name: 'Cauda', at: [0, 3.7, -7.5], r: 1.6, hp: 480, weak: 1.3, effect: 'disable', tag: 'cauda' },
      { id: 'nadadeiras', name: 'Nadadeiras', at: [0, 2.1, 1], r: 2.6, hp: 620, weak: 1.2, effect: 'slow' },
    ],
    basic: [
      { kind: 'swipe', name: 'Mordida', dmg: 125, range: 7.5, arc: 1.1, kb: 10, windup: 0.3, cd: 1.05, anim: 'bite' },
      { kind: 'swipe', name: 'Rabanada', dmg: 120, range: 9, arc: 2.4, kb: 18, windup: 0.4, cd: 1.3, tag: 'cauda', anim: 'tail', back: true },
    ],
    abilities: [
      { id: 'mergulho', name: 'Mergulho Sombrio', icon: '🌑', kind: 'burrow', dur: 6, windup: 0.35, cd: 7, tag: 'mergulho', anim: 'dive', emerge: { dmg: 190, r: 6, launch: 16 } },
      { id: 'devorar', name: 'Emergir Devorando', icon: '🦷', kind: 'lunge', dmg: 260, r: 5.5, dist: 12, launch: 14, windup: 0.4, cd: 6, tag: 'devorar', anim: 'lunge' },
      { id: 'onda', name: 'Onda das Sombras', icon: '🌊', kind: 'wave', dmg: 140, count: 5, spread: 0.9, speed: 22, carve: 1.3, windup: 0.5, cd: 8, tag: 'cauda', anim: 'tail' },
    ],
  },
  bode: {
    id: 'bode', name: 'Bode Gravitacional', title: 'Quebra-Céus', emoji: '🐐', color: '#9b6bff',
    height: 10, radius: 3.2, speed: 7.4, hp: 4000, hpPerPlayer: 1350, mass: 1,
    body: [[0, 4.8, 0, 3], [0, 7.8, 3.4, 1.7]],
    parts: [
      { id: 'chifreE', name: 'Chifre esquerdo', at: [1.8, 9.4, 2], r: 1.2, hp: 420, weak: 1.6, effect: 'weak', tag: 'buraco' },
      { id: 'chifreD', name: 'Chifre direito', at: [-1.8, 9.4, 2], r: 1.2, hp: 420, weak: 1.6, effect: 'weak', tag: 'buraco' },
      { id: 'gema', name: 'Gema gravitacional', at: [0, 6, 4], r: 1.1, hp: 520, weak: 2, effect: 'stun' },
      { id: 'pernas', name: 'Patas', at: [0, 1.6, 0], r: 2.2, hp: 680, weak: 1.2, effect: 'slow' },
    ],
    basic: [
      { kind: 'swipe', name: 'Chifrada', dmg: 120, range: 7, arc: 1.2, kb: 22, windup: 0.32, cd: 1.15, anim: 'ram' },
    ],
    abilities: [
      { id: 'inverter', name: 'Inverter Gravidade', icon: '🔃', kind: 'gravity', dmg: 130, r: 14, dur: 2.4, windup: 0.6, cd: 11, anim: 'roar' },
      { id: 'buraco', name: 'Buraco Negro', icon: '🕳️', kind: 'blackhole', dmg: 110, r: 9, dur: 4.5, pull: 17, range: 30, windup: 0.55, cd: 13, tag: 'buraco', anim: 'cast' },
      { id: 'investida', name: 'Investida Gravitacional', icon: '🐏', kind: 'charge', dmg: 210, dist: 24, speed: 30, kb: 22, windup: 0.5, cd: 6, anim: 'ram' },
    ],
  },
  escorpiao: {
    id: 'escorpiao', name: 'Escorpião Imperial', title: 'Imperador das Areias', emoji: '🦂', color: '#e0b030',
    height: 8, radius: 3.8, speed: 8, burrowSpeed: 13, hp: 4100, hpPerPlayer: 1350, mass: 1,
    body: [[0, 2.8, 0, 3], [0, 3, 3.4, 2], [0, 4, -3.6, 1.6], [0, 6.4, -6.1, 1.3], [0, 8.8, -4.5, 1.3]],
    parts: [
      { id: 'pincaE', name: 'Pinça esquerda', at: [3.6, 3.2, 5.6], r: 1.6, hp: 520, weak: 1.4, effect: 'disable', tag: 'pinca' },
      { id: 'pincaD', name: 'Pinça direita', at: [-3.6, 3.2, 5.6], r: 1.6, hp: 520, weak: 1.4, effect: 'disable', tag: 'pinca' },
      { id: 'ferrao', name: 'Ferrão', at: [0, 9, -2.6], r: 1.3, hp: 460, weak: 1.7, effect: 'disable', tag: 'ferrao' },
      { id: 'pernas', name: 'Patas', at: [0, 1.4, 0], r: 3.4, hp: 700, weak: 1.2, effect: 'slow' },
    ],
    basic: [
      { kind: 'swipe', name: 'Pinçada', dmg: 115, range: 8, arc: 1.4, kb: 12, windup: 0.3, cd: 1.05, tag: 'pinca', anim: 'pinch' },
      { kind: 'swipe', name: 'Ferroada', dmg: 140, range: 8.5, arc: 0.9, kb: 8, windup: 0.42, cd: 1.3, tag: 'ferrao', anim: 'sting', poison: 1 },
      { kind: 'swipe', name: 'Patada', dmg: 80, range: 6, arc: 1.4, kb: 10, windup: 0.3, cd: 1.0, anim: 'pinch' },
    ],
    abilities: [
      { id: 'tunel', name: 'Cavar Túnel', icon: '⛏️', kind: 'burrow', dur: 5, windup: 0.4, cd: 9, anim: 'dive', emerge: { dmg: 180, r: 6.5, launch: 14 } },
      { id: 'captura', name: 'Captura de Pinças', icon: '🦀', kind: 'grab', dmg: 260, range: 8, dur: 2.2, windup: 0.35, cd: 8, tag: 'pinca', anim: 'pinch' },
      { id: 'veneno', name: 'Ferrão Venenoso', icon: '☠️', kind: 'spray', dmg: 70, count: 4, r: 3.4, dur: 4.5, speed: 26, range: 30, windup: 0.5, cd: 7, tag: 'ferrao', anim: 'sting' },
    ],
  },
  lobo: {
    id: 'lobo', name: 'Lobo Lunar', title: 'Alfa do Eclipse', emoji: '🐺', color: '#9fd8ff',
    height: 8.5, radius: 3, speed: 10, hp: 3700, hpPerPlayer: 1250, mass: 0.85, nightEvolve: true,
    body: [[0, 4.4, -0.3, 2.6], [0, 6.2, 4.1, 1.8], [0, 5.4, -5.2, 1.6]],
    parts: [
      { id: 'cabeca', name: 'Presas', at: [0, 6.2, 5.2], r: 1.4, hp: 480, weak: 1.8, effect: 'stun' },
      { id: 'crista', name: 'Crista lunar', at: [0, 8.1, 4.1], r: 1.2, hp: 420, weak: 1.6, effect: 'weak', tag: 'uivo' },
      { id: 'cauda', name: 'Cauda', at: [0, 6, -6.2], r: 1.4, hp: 420, weak: 1.3, effect: 'disable', tag: 'cauda' },
      { id: 'pernas', name: 'Patas', at: [0, 1.6, 0.2], r: 2.2, hp: 620, weak: 1.2, effect: 'slow' },
    ],
    basic: [
      { kind: 'swipe', name: 'Dentada', dmg: 100, range: 6.5, arc: 1.2, kb: 8, windup: 0.24, cd: 0.8, anim: 'bite' },
      { kind: 'swipe', name: 'Garra lunar', dmg: 95, range: 6.5, arc: 1.5, kb: 10, windup: 0.24, cd: 0.8, anim: 'claw' },
      { kind: 'swipe', name: 'Cauda cortante', dmg: 110, range: 8, arc: 2.6, kb: 16, windup: 0.36, cd: 1.1, tag: 'cauda', anim: 'tail', back: true },
    ],
    abilities: [
      { id: 'matilha', name: 'Chamar Matilha', icon: '🐾', kind: 'summon', count: 3, windup: 0.6, cd: 14, anim: 'roar' },
      { id: 'uivo', name: 'Uivo Lunar', icon: '🌕', kind: 'howl', dur: 8, dmgMul: 1.4, speedMul: 1.3, windup: 0.7, cd: 16, tag: 'uivo', anim: 'howl' },
      { id: 'bote', name: 'Bote Lunar', icon: '🌙', kind: 'leap', dmg: 200, r: 5.5, kb: 16, carve: 1.6, range: 24, windup: 0.3, cd: 6, anim: 'leap' },
    ],
  },
  tirano: {
    id: 'tirano', name: 'Tirano Ancestral', title: 'O Que Tudo Devora', emoji: '🦖', color: '#4fbf5a',
    height: 11, radius: 3.4, speed: 7, hp: 4300, hpPerPlayer: 1400, mass: 1.1, grows: true,
    // modelo facetado de render/tirano.js (cabeça a ~10 m em repouso, escalado ×1,1)
    body: [[0, 5.7, -0.6, 3], [0, 7.3, 3.1, 2.2], [0, 9.6, 6.4, 1.8], [0, 5.8, -5.5, 1.6]],
    parts: [
      { id: 'mandibula', name: 'Mandíbula', at: [0, 8.9, 6.8], r: 1.7, hp: 560, weak: 1.6, effect: 'weak', tag: 'devorar' },
      { id: 'bracinhos', name: 'Bracinhos', at: [0, 6.1, 4.6], r: 1.3, hp: 300, weak: 2.2, effect: 'stun' },
      { id: 'cauda', name: 'Cauda', at: [0, 5.6, -8.6], r: 1.8, hp: 520, weak: 1.3, effect: 'disable', tag: 'cauda' },
      { id: 'pernas', name: 'Pernas', at: [0, 2.6, 0], r: 2.4, hp: 760, weak: 1.2, effect: 'slow' },
    ],
    basic: [
      { kind: 'swipe', name: 'Mordida ancestral', dmg: 145, range: 7.5, arc: 1.1, kb: 12, windup: 0.36, cd: 1.25, anim: 'bite' },
    ],
    abilities: [
      { id: 'devorar', name: 'Devorar', icon: '🍖', kind: 'devour', dmg: 210, r: 5.5, windup: 0.45, cd: 7, tag: 'devorar', anim: 'bite' },
      { id: 'varrida', name: 'Varrida de Cauda', icon: '🌀', kind: 'stomp', dmg: 165, r: 10.5, kb: 22, carve: 0, sweep: true, windup: 0.55, cd: 6, tag: 'cauda', anim: 'spin' },
      { id: 'rugido', name: 'Rugido Ancestral', icon: '📢', kind: 'roar', dmg: 110, len: 19, arc: 0.8, kb: 26, stun: 1.1, windup: 0.6, cd: 10, anim: 'roar' },
    ],
  },
};
export const BOSS_IDS = Object.keys(BOSSES);
/** criaturas que aparecem quando alguém rouba a forma (a Sentinela é a guardiã selvagem da abertura) */
export const STEAL_POOL = ['dragao', 'gorila', 'tubarao', 'bode', 'escorpiao', 'lobo', 'tirano', 'sentinela'];

export const MINIONS = {
  lobinho: { id: 'lobinho', name: 'Lobo da matilha', hp: 160, speed: 9.5, dmg: 45, range: 1.8, radius: 0.7, height: 1.3, cd: 0.9 },
  golem: { id: 'golem', name: 'Golem de ruína', hp: 240, speed: 5.8, dmg: 70, range: 2.1, radius: 0.9, height: 2.2, cd: 1.3 },
  besouro: { id: 'besouro', name: 'Besouro de cristal', hp: 120, speed: 8, dmg: 35, range: 1.6, radius: 0.6, height: 0.9, cd: 0.8, ranged: true },
};

export const WEAPONS = [
  { id: 'pistola', name: 'Pistola Solar', icon: 'pistola', dmg: 42, cd: 0.26, speed: 75, range: 48, energy: 0, color: '#ffd35a', clip: 'pistol' },
  { id: 'rifle', name: 'Rifle de Rajada', icon: 'rifle', dmg: 24, cd: 0.62, speed: 90, range: 55, energy: 5, burst: 3, color: '#ff9a3a', clip: 'burst' },
  { id: 'besta', name: 'Besta Perfurante', icon: 'besta', dmg: 105, cd: 0.95, speed: 60, range: 60, energy: 12, pierce: true, carve: 0.9, color: '#9dff6a', clip: 'bolt' },
  { id: 'plasma', name: 'Canhão de Plasma', icon: 'plasma', dmg: 170, cd: 1.6, speed: 38, range: 46, energy: 30, aoe: 3.6, carve: 2.4, color: '#c070ff', clip: 'plasma' },
];

export const MODES = {
  rouba: { id: 'rouba', name: 'Rouba-Boss', desc: 'Todos contra todos. Derrote a criatura, vire o chefão e segure a coroa: cada segundo como chefão vale pontos.', time: 300, teams: false },
  cacada: { id: 'cacada', name: 'Caçada', desc: 'Todos juntos contra uma criatura muito poderosa. Vençam antes do tempo acabar.', time: 300, teams: true },
  titas: { id: 'titas', name: 'Guerra de Titãs', desc: 'Todos começam transformados. Criatura derrotada vira guerreiro, e quem derrubar uma criatura rouba a forma.', time: 300, teams: false },
  sobrevivencia: { id: 'sobrevivencia', name: 'Sobrevivência', desc: 'Ondas infinitas de criaturas. Quantas ondas vocês aguentam?', time: 0, teams: true },
  duelo: { id: 'duelo', name: 'Duelo', desc: '1 contra 1, criatura contra criatura. Quem derrubar o rival duas vezes vence.', time: 180, teams: false },
};

export const EVENTS = {
  meteoros: { id: 'meteoros', name: 'Chuva de Meteoros', icon: '☄️', dur: 22 },
  gravidade: { id: 'gravidade', name: 'Gravidade Reduzida', icon: '🪐', dur: 22 },
  enchente: { id: 'enchente', name: 'Enchente', icon: '🌊', dur: 26 },
  eclipse: { id: 'eclipse', name: 'Eclipse', icon: '🌒', dur: 26 },
  doisChefes: { id: 'doisChefes', name: 'Dois Chefões', icon: '👑', dur: 40 },
  gigantes: { id: 'gigantes', name: 'Todos Gigantes', icon: '🗻', dur: 15 },
};
export const EVENT_IDS = Object.keys(EVENTS);
