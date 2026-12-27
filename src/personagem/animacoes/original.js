// ORIGINAL — karatê Shotokan: tronco de pé, base funda (zenkutsu), uma mão bate e a outra puxa para a cintura (hikite), e todo chute recolhe antes de pisar (hiki-ashi).
import { fases, cena, bracosDeCorrida, MERGULHO } from './comum.js';
import { I } from '../motor.js';
import * as K from './tecnicas.js';
import { vive, karate } from './vivos.js';
import { REMATES } from './remates.js';
import { CHEGA } from './chegadas.js';

/** O karatê dele, vestido nas técnicas: base longa e baixa, tronco reto e a mão que não bate na cintura, com a palma para cima. */
const KT = { h: 0.8, z: 0.42, x: 0.07, i: 2, t: 4, E: { L: [18, -58, 0.5, 22, -58] }, D: { R: [16, -58, 0.5, 22, -58] } };
export default {
  remate: REMATES.original, chegada: CHEGA.original,
  guarda: { q: [0, 0.82, -0.03], qr: [3, -44, 0], t: [2, 8, 0], c: [0, 0, 0], L: [2, -2, 0.74, 12, 20, 0, -14], R: [-6, -58, 0.5, 26, -58], dL: 'faca', mR: 1, pE: [0.05, 0.4, -2, 0, 8], pD: [0.1, -0.38, 50, 0, 12] },
  parado: { q: [0, 0.975, 0], qr: [0, -8, 0], t: [2, 4, 0], c: [0, 0, 0], L: [20, -74, 0.92, 30, 10], R: [20, -74, 0.92, 30, 10], pE: [0.05, 0.04, 10, 0, 4], pD: [0.06, -0.05, 22, 0, 4] },
  pose: { q: [0, 0.975, 0], qr: [-2, 0, 0], t: [-3, 0, 0], c: [2, 0, 0], olho: 0.4, L: [22, -72, 0.93, 34, 14], R: [22, -72, 0.93, 34, 14], pE: [0.07, 0.03, 12, 0, 6], pD: [0.07, 0, 12, 0, 6] },
  // saltita na ponta dos pés: o corpo nunca está parado
  respira: vive((c, t, k) => { const f = t * 1.55, o = Math.abs(Math.sin(f * Math.PI)), l = Math.sin(f * Math.PI); c[I.qy] += (0.022 * o - 0.01) * k; c[I.Ep] += 10 * o * k; c[I.Dp] += 8 * o * k; c[I.qx] += 0.012 * l * k; c[I.Lel] += (3 * o - 1) * k; c[I.Rel] += (2.4 * o - 1) * k; c[I.tg] += 2 * l * k; c[I.Ls] += 2 * o * k; c[I.Rs] += 2 * o * k; }, karate),
  // corredor: punhos do queixo ao quadril, tronco solto; andando, vai de cabeça erguida e mãos abertas
  passada: { curta: 1.42, longa: 3.15, apoio: 0.31, alto: 0.36, quica: 0.075, voo: 0.06, rebola: 0.012, tronco: 17, agacha: 0.92, bracos: bracosDeCorrida() },
  acoes: {
    // machado: kakato-geri — a perna sobe reta acima da cabeça dele e o calcanhar cai como um machado
    machado: K.machado(KT),
    // empi-uchi: o soco da frente pega no estômago, a mão fica na nuca e o cotovelo entra no queixo
    cotovelo: K.cotovelada(KT, { op: { perto: 0.24, antes: [[0.46, { membro: 'Left', alvo: 'barriga', dano: 0.3, arco: { incl: -0.2, de: 1.2, ate: -0.7, raio: 1.35, alto: 1.15 } }]] },
      1: { q: [0.01, 0.76, 0.14], qr: [4, -34, 0], t: [6, -16, 0], L: [-12, -14, 0.95, 44, 88], mL: 1, R: [22, -44, 0.48, 30, -58], sR: 0, pE: [0.07, 0.48, 0, 0, 12], pD: [0.08, -0.4, 44, 8, 6] }, 2: { L: [-24, 8, 0.6, 40, 70], dL: 'aberta' }, 3: { L: [-26, 6, 0.58, 40, 70], dL: 'aberta' } }),
    // sanbon-zuki: três socos sem parar o quadril — estômago, costela e, saindo do chão, o queixo
    raizes: fases({ membro: 'Right', alvo: 'cabeca', forte: true, solto: true, perto: 0.16, arco: { incl: 1.4, de: -1.7, ate: 1.2, raio: 1.65, alto: 1.6 }, antes: [[0.34, { membro: 'Left', alvo: 'barriga', dano: 0.2, arco: { incl: -0.2, de: 1.2, ate: -0.7, raio: 1.35, alto: 1.1 } }], [0.62, { membro: 'Right', alvo: 'barriga', dano: 0.22, arco: { incl: 0.2, de: -1.2, ate: 0.7, raio: 1.35, alto: 1.1 } }]] },
      [0, { q: [0, 0.78, -0.04], qr: [2, -26, 0], t: [4, 12, 0], L: [14, -56, 0.5, 20, -58], R: [-12, 6, 0.8, 24, 60], dR: 'faca' }],
      [0.2, { q: [0, 0.76, 0.06], qr: [2, -38, 0], t: [4, 0, 0], L: [4, -34, 0.62, 24, 0], R: [2, -20, 0.64, 24, 10], pE: [0.07, 0.42, 0, 0, 10, 0.03], pD: [0.08, -0.36, 46, 8, 8] }],
      [0.34, { q: [0, 0.72, 0.14], qr: [3, -44, 0], t: [4, -18, 0], L: [-16, -8, 0.985, 34, 88], R: [16, -58, 0.5, 22, -58], sL: 12, pE: [0.07, 0.5, 0, 0, 12], pD: [0.08, -0.4, 48, 4, 6] }],
      [0.62, { q: [0.03, 0.71, 0.18], qr: [3, 16, 0], t: [4, 20, 2], L: [20, -58, 0.5, 22, -58], R: [-20, -8, 0.985, 44, 90], sR: 14, pE: [0.07, 0.52, 0, 0, 14], pD: [0.07, -0.42, 26, 10, 0] }],
      [0.82, { q: [-0.02, 0.6, 0.14], qr: [14, -28, -4], t: [16, -8, -8], c: [-8, 0, 0], L: [-10, 10, 0.72, 24, 60], R: [10, -58, 0.52, 24, -50], dL: 'faca', pE: [0.07, 0.42, 0, 0, 20], pD: [0.1, -0.26, 34, 22, 14] }],
      [1.03, { q: [0.02, 0.98, 0.18], qr: [-4, 18, 2], t: [-8, 26, 6], c: [-6, 0, 0], L: [18, -56, 0.5, 22, -58], R: [-14, 28, 0.7, 4, -80], pE: [0.05, 0.36, 0, 30, 4], pD: [0.08, -0.12, 6, 56, 0] }],
      [2, { q: [0.03, 1.18, 0.16], qr: [-12, 32, 4], t: [-18, 34, 8], c: [-6, 0, 0], L: [20, -58, 0.5, 22, -58], R: [-14, 74, 0.84, 2, -84], sR: 18, pE: { ar: [4, -70, 0.86], ponta: 44 }, pD: { ar: [160, -64, 0.7], ponta: 50, j: 8 } }],
      [2.42, { q: [0.01, 0.78, 0.06], qr: [6, -6, 0], t: [8, 14, 2], L: [-4, 4, 0.7, 18, 30], dL: 'faca', R: [2, -30, 0.5, 20, -30], pE: [0.06, 0.34, 0, 0, 14], pD: [0.09, -0.3, 34, 14, 12] }], [3, {}]),
    // ushiro-geri: gira de costas, olha por cima do ombro e o calcanhar entra em linha reta
    tronco: K.costas(KT, { el: 10 }),
    // tobi-hiza-geri: impulsão na perna de trás, as duas mãos puxam a cabeça para o joelho
    joelho: K.joelhada(KT, { op: { alvo: 'peito', forte: true, solto: true, corre: true, perto: 0.2 }, 1: { q: [0.02, 0.94, 0.12] },
      2: { q: [0.03, 1.2, 0.24], pE: { ar: [170, -70, 0.94], ponta: 50 } }, 3: { q: [0.03, 1.22, 0.27], pE: { ar: [172, -66, 0.94], ponta: 50 } } }),
    // ashi-barai: agacha com a mão no chão e varre o pé de apoio
    rasteira: K.rasteira(KT),
    // tobi-yoko-geri: a voadora de lado, com a perna de baixo recolhida
    voadora: K.voaLateral(KT),
    mergulho: MERGULHO,
    // <<<
    // sustenta o escudo de raízes: a palma da frente empurra, a outra mão puxa a terra para cima
    defesa: cena(Infinity, { anda: true, rapido: 45 }, [0, { q: [0, 0.84, -0.08], qr: [6, -20, 0], t: [12, 6, 0], c: [4, 0, 0], L: [-24, 2, 0.74, 34, 88, -62], R: [14, -36, 0.72, 40, -84, -14], mL: 0.02, mR: 0.12, sL: 6, pE: [0.08, 0.24, 2, 0, 8], pD: [0.12, -0.28, 34, 6, 12] }]),
    // tsukami, ashi-barai, gyaku-zuki: puxa pela manga, varre a perna da frente e soca de cima sem largar o braço
    arremessar: cena(1.24, { solta: 0.76, maos: 'L' },
      [0, { q: [0, 0.82, 0.1], qr: [8, -12, 0], t: [10, 0, 0], L: [-6, 4, 0.9, 50, 60], R: [-6, 4, 0.9, 50, 60], mL: 0.9, mR: 0.7, pE: [0.07, 0.36, 0, 0, 8], pD: [0.1, -0.3, 34, 24, 10] }],
      [0.13, { q: [0.05, 0.84, 0.13], qr: [4, -30, 0], t: [6, -8, 0], c: [4, 0, 0], L: [20, -22, 0.6, 64, 30], R: [-16, 6, 0.84, 50, 74], mL: 1, dR: 'palma', sR: 8, pE: [0.05, 0.36, 16, 0, 8], pD: { ar: [130, -58, 0.88], ponta: 34, j: 10 } }],
      [0.25, { q: [0.06, 0.86, 0.16], qr: [-4, 18, -6], t: [10, -4, 4], c: [6, 0, 0], L: [34, -40, 0.5, 60, 0], R: [-30, 0, 0.88, 50, 80], mL: 1, dR: 'palma', sR: 14, pE: [0.04, 0.36, 34, 10, 4], pD: { ar: [4, -47, 0.975], ponta: 40, j: 0 } }, 1],
      [0.37, { q: [0.06, 0.85, 0.15], qr: [-4, 48, -8], t: [14, -14, 6], c: [10, 0, 0], L: [40, -46, 0.5, 50, -20], R: [-40, -26, 0.84, 50, 74], mL: 1, dR: 'palma', sR: 10, pE: [0.04, 0.36, 48, 16, 2], pD: { ar: [-44, -45, 0.96], ponta: 36, j: 0 } }],
      [0.56, { q: [0, 0.62, 0.1], qr: [14, -40, 0], t: [26, -14, 0], c: [16, 16, 0], L: [2, -40, 0.82, 40, 40], R: [18, -56, 0.5, 22, -58], mL: 1, mR: 1, pE: [0.09, 0.46, 2, 0, 16], pD: [0.13, -0.42, 48, 34, 20] }],
      [0.76, { q: [0, 0.5, 0.24], qr: [26, 18, 0], t: [42, 20, 0], c: [4, -12, 0], L: [28, -40, 0.46, 30, -50], R: [-16, -46, 0.985, 50, 90], mL: 1, mR: 1, sR: 18, pE: [0.1, 0.54, 0, 0, 20], pD: [0.13, -0.42, 18, 58, 0] }, 1],
      [0.98, { q: [0, 0.5, 0.24], qr: [26, 20, 0], t: [42, 22, 0], c: [-6, -12, 0], L: [28, -42, 0.46, 30, -50], R: [-16, -47, 0.97, 50, 90], mL: 1, mR: 1, sR: 16, pE: [0.1, 0.54, 0, 0, 20], pD: [0.13, -0.42, 18, 56, 0] }], [1.24, {}]),
    // kizami-zuki: o soco da mão da frente com o corpo de perfil; a outra mão puxa para o quadril no mesmo tempo
    jab: K.jab(KT),
    // gyaku-zuki: o quadril de trás empurra o soco, o calcanhar fica no chão e a mão da frente volta à cintura (hikite)
    cruzado: K.direto(KT, { 1: { pD: [0.08, -0.34, 40, 10, 4] }, 2: { q: [0.03, 0.72, 0.22], qr: [3, 18, 0], t: [3, 20, 2], pE: [0.07, 0.56, 0, 0, 14], pD: [0.07, -0.42, 28, 8, -2] }, 3: { q: [0.03, 0.72, 0.22], qr: [3, 21, 0], t: [3, 22, 2], pE: [0.07, 0.56, 0, 0, 14], pD: [0.07, -0.42, 27, 8, -2] } }),
    // shuto-uchi: a mão em cutelo arma atrás da orelha, a outra mira, e o fio cai no pescoço
    cutelo: K.cutelo(KT),
    // ura-zuki: agacha em cima da perna de trás e sobe com o corpo todo, a palma virada para ele
    uper: K.uper(KT),
    // mawashi-geri: o joelho sobe de lado, a canela estala na altura do rosto e recolhe antes de pisar
    circular: K.mawashi(KT, { el: 22 }),
    // mae-geri: joelho apontado, a bola do pé estala no estômago e volta (hiki-ashi)
    frontal: K.maeGeri(KT, { op: { forte: true } }),
    // RAÍZES VIVAS — recolhe a palma ao ouvido, afunda num joelho e a espalma no chão; segura enquanto as raízes correm e apertam; então se levanta girando o quadril com o punho erguido, e o de carvalho sobe junto
    habilidade: fases({ membro: 'Right', forte: true, mira: false },
      [0, { q: [0, 0.84, -0.05], qr: [6, -46, 0], t: [10, -8, 0], L: [-10, 6, 0.8, 30, 60], dL: 'faca', R: [40, -20, 0.6, 50, 20], dR: 'faca' }],
      [0.5, { q: [-0.02, 0.98, -0.06], qr: [-6, -54, 0], t: [-10, -20, -4], c: [2, 8, 0], L: [-14, 14, 0.94, 30, 80], dL: 'faca', R: [34, 58, 0.72, 50, 10], dR: 'faca', sR: 10, pE: [0.05, 0.24, 0, 24, 4], pD: [0.09, -0.24, 44, 36, 6] }],
      [1, { q: [0.02, 0.46, 0.08], qr: [32, -4, 0], t: [40, 8, 0], c: [-16, 0, 0], L: [34, -30, 0.6, 60, 30, 0, -20], dL: 'faca', R: [4, -62, 0.97, 50, 0, -40], dR: 'faca', sR: 8, pE: [0.15, 0.36, 8, 0, 20], pD: [0.09, -0.36, 18, 62, 4] }, 1],
      [2, { q: [0.02, 0.43, 0.09], qr: [33, -4, 0], t: [43, 8, 0], c: [-22, 0, 0], L: [36, -34, 0.6, 60, 30, 0, -20], dL: 'faca', R: [4, -63, 0.965, 50, 0, -40], dR: 'faca', sR: 6, pE: [0.15, 0.36, 8, 0, 21], pD: [0.09, -0.36, 18, 62, 4] }],
      [2.4, { q: [0.01, 0.42, 0.07], qr: [30, -16, 0], t: [40, -10, 0], c: [-18, 6, 0], L: [10, -10, 0.8, 34, 70], dL: 'faca', R: [22, -58, 0.6, 30, -40], mR: 1, sR: 0, pE: [0.15, 0.36, 8, 0, 21], pD: [0.09, -0.34, 20, 60, 6] }],
      [2.6, { q: [0.02, 0.95, 0.14], qr: [-8, 20, 2], t: [-14, 28, 5], c: [-12, -8, 0], L: [20, -58, 0.5, 22, -58], mL: 1, R: [-10, 74, 0.93, 6, -80], mR: 1, sR: 20, pE: [0.1, 0.38, 2, 0, 10], pD: [0.09, -0.26, 14, 44, 2] }, 1],
      [2.8, { q: [0.02, 0.96, 0.13], qr: [-9, 22, 2], t: [-16, 30, 5], c: [-14, -10, 0], L: [20, -58, 0.5, 22, -58], mL: 1, R: [-10, 78, 0.94, 6, -80], mR: 1, sR: 20, pE: [0.1, 0.38, 2, 0, 9], pD: [0.09, -0.26, 14, 46, 2] }],
      [3, {}]),
    // provocação dele: apoia as palmas no chão, empurra a seiva para dentro da pedra e se levanta com a mata inteira; no fim, chama os galhos para cima do rival. A floresta está em ../provocacoes/floresta.js
    gesto_propria: cena(4, { aura: true },
      [0.2, { q: [0, 0.95, -0.02], qr: [-4, 0, 0], t: [-10, 0, 0], c: [-6, 0, 0], olho: 0.3, L: [30, 30, 0.86, 50, 10], R: [30, 30, 0.86, 50, 10], mL: 0.05, mR: 0.05, sL: 8, sR: 8, pE: [0.14, 0.1, 12, 0, 9], pD: [0.15, -0.06, 22, 0, 9] }],
      [0.42, { q: [0, 0.44, 0.04], qr: [36, 0, 0], t: [46, 0, 0], c: [2, 0, 0], olho: 0.2, L: [16, -60, 0.96, 60, 0, -34], R: [16, -60, 0.96, 60, 0, -34], mL: 0, mR: 0, pE: [0.17, 0.2, 14, 0, 26], pD: [0.17, -0.22, 26, 50, 22] }, 1],
      [0.7, { q: [0, 0.42, 0.03], qr: [37, 0, 0], t: [48, 0, 0], c: [8, 0, 0], olho: 0, L: [16, -61, 0.95, 60, 0, -34], R: [16, -61, 0.95, 60, 0, -34], mL: 0, mR: 0, sL: 6, sR: 6, pE: [0.17, 0.2, 14, 0, 27], pD: [0.17, -0.22, 26, 50, 23] }],
      [1, { q: [0, 0.45, 0.03], qr: [35, 0, 0], t: [44, 0, 0], c: [-10, 0, 0], olho: 0.2, L: [16, -60, 0.96, 60, 0, -34], R: [16, -60, 0.96, 60, 0, -34], mL: 0, mR: 0, sL: 2, sR: 2, pE: [0.17, 0.2, 14, 0, 26], pD: [0.17, -0.22, 26, 50, 22] }],
      [1.28, { q: [0, 0.76, 0], qr: [14, 0, 0], t: [20, 0, 0], c: [-10, 0, 0], olho: 0.3, L: [30, -26, 0.86, 50, -50, -14], R: [30, -26, 0.86, 50, -50, -14], mL: 0.3, mR: 0.3, sL: 6, sR: 6, pE: [0.15, 0.14, 12, 0, 15], pD: [0.16, -0.12, 22, 14, 15] }],
      [1.56, { q: [0, 0.97, -0.02], qr: [-5, 0, 0], t: [-14, 0, 0], c: [-14, 0, 0], olho: 0.3, L: [48, 46, 0.94, 40, -20, -10], R: [48, 46, 0.94, 40, -20, -10], mL: 0.05, mR: 0.05, sL: 16, sR: 16, pE: [0.14, 0.08, 14, 0, 8], pD: [0.15, 0.0, 22, 0, 8] }, 1],
      ...[2, 2.45, 2.9].map((t, i) => [t, { q: [i % 2 ? 0.02 : -0.02, i % 2 ? 0.955 : 0.965, -0.02], qr: [-4, 0, i % 2 ? 1.5 : -1.5], t: [-11, 0, i % 2 ? 4 : -4], c: [-8, 0, i % 2 ? -5 : 5], olho: 0.4, L: [48, i % 2 ? 38 : 46, 0.93, 40, -20, -10], R: [48, i % 2 ? 46 : 38, 0.93, 40, -20, -10], mL: 0.1, mR: 0.1, sL: 14, sR: 14, pE: [0.14, 0.08, 14, 0, 8], pD: [0.15, 0.0, 22, 0, 8] }]),
      [3.34, { q: [0, 0.86, 0.04], qr: [8, 0, 0], t: [16, 0, 0], c: [-6, 0, 0], olho: 1, L: [10, 10, 0.92, 60, 0, -6], R: [10, 10, 0.92, 60, 0, -6], mL: 0.3, mR: 0.3, sL: 10, sR: 10, pE: [0.12, 0.26, 6, 0, 12], pD: [0.14, -0.24, 30, 14, 12] }, 1],
      [3.62, { q: [0, 0.86, 0.04], qr: [8, 0, 0], t: [17, 0, 0], c: [-4, 0, 0], olho: 1, L: [8, 2, 0.8, 60, 0, -6], R: [8, 2, 0.8, 60, 0, -6], mL: 0.95, mR: 0.95, sL: 10, sR: 10, pE: [0.12, 0.26, 6, 0, 12], pD: [0.14, -0.24, 30, 14, 12] }, 1], [4, {}]),
    vitoria: cena(Infinity, {}, [0, { q: [0, 0.84, 0], qr: [8, -10, 0], t: [16, 0, 0], c: [10, 0, 0], olho: 0, L: [-10, -20, 0.5, 40, 20], R: [-10, -36, 0.5, 30, 20], pE: [0.07, 0.08, 10, 0, 8], pD: [0.08, -0.1, 24, 0, 8] }],
      [0.42, { q: [0, 0.985, 0], qr: [-4, -10, 0], t: [-8, 6, 0], c: [-14, 0, 0], olho: 0, L: [36, -56, 0.58, 70, 20], R: [6, 82, 0.95, 20, 0], sR: 14, pE: [0.07, 0.04, 14, 8, 4], pD: [0.08, -0.08, 26, 14, 4] }], [0.7, { q: [0, 0.97, 0], qr: [-3, -10, 0], t: [-6, 6, 0], c: [-8, 4, 0], olho: 0, L: [36, -56, 0.58, 70, 20], R: [8, 78, 0.92, 24, 0], sR: 12, pE: [0.07, 0.04, 14, 0, 4], pD: [0.08, -0.08, 26, 0, 4] }]),
  },
};
