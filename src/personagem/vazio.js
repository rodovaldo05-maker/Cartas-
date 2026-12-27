// O vazio do Vael: o clarão do olho vermelho, a pancada que some para dentro, a corrente que desce do céu com o cadeado e o que se apaga quando ele nega.
// Nada aqui explode para fora: tudo fecha num ponto. `criarVazio` devolve os efeitos que ./efeitos.js junta ao `fx`.
import * as T from 'three';
import { cel, contorno, estado } from './balanca.js';
import { peca, junta, bloco } from './provocacoes/base.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), limita = (x) => Math.min(1, Math.max(0, x)), suave = (x) => { x = limita(x); return x * x * (3 - 2 * x); };
/** Prata, branco de osso e o vermelho do olho; o ouro é só do cadeado. */
export const PRATA = '#c6cfdb', NEGRO = '#0b0a12', OURO = '#ffc65a';
/** O olho aceso, em metros a partir do osso da cabeça (a órbita do lado do crânio). */
const OLHO = V(0.057, 0.12, 0.165);

const DISCO = new T.CircleGeometry(1, 20), FIO = new T.RingGeometry(0.965, 1, 40);
/** Faísca de quatro pontas, comprida para os lados. */
const LUME = (() => { const P = [], at = (i) => { const a = i / 8 * Math.PI * 2, r = i % 2 ? 0.13 : i % 4 ? 0.42 : 1; return [Math.cos(a) * r, Math.sin(a) * r, 0]; }; for (let i = 0; i < 8; i++) P.push(0, 0, 0, ...at(i), ...at(i + 1)); return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(P, 3)); })();
const guarda = (f) => { let g; return () => (g ??= f()); }, ouro = (m, n) => (n.y > 0.35 || n.z > 0.85 ? '#ffd98a' : n.y > -0.4 ? '#d99a36' : '#8a5a1c'), ferro = (m, n) => (n.y > 0.35 || n.z > 0.85 ? '#e4eaf2' : n.y > -0.4 ? '#9aa4b4' : '#565f70');
/** Um elo de corrente em pé, de altura 1. */
export const ELO = guarda(() => junta(peca(new T.TorusGeometry(0.36, 0.115, 6, 12), ferro, { escala: [0.74, 1.18, 1] })));
/** O corpo do cadeado, com o buraco da chave; e a argola dele, que desce quando fecha. */
export const CADEADO = guarda(() => junta(peca(bloco(1, 0.86, 0.4, 0.09, 3), ouro), peca(bloco(1.08, 0.13, 0.46, 0.03, 5), ouro, { em: [0, 0.33, 0] }), peca(bloco(1.08, 0.13, 0.46, 0.03, 7), ouro, { em: [0, -0.33, 0] }), [1, -1].flatMap((s) => [peca(new T.CylinderGeometry(0.12, 0.12, 0.06, 10).rotateX(Math.PI / 2), '#1a1420', { em: [0, 0.07, 0.2 * s] }), peca(bloco(0.09, 0.3, 0.05, 0.01, 1), '#1a1420', { em: [0, -0.09, 0.205 * s] })])));
export const ARGOLA = guarda(() => junta(peca(new T.TorusGeometry(0.32, 0.095, 7, 14, Math.PI), ferro, { em: [0, 0.36, 0] }), [1, -1].map((s) => peca(new T.CylinderGeometry(0.095, 0.095, 0.4, 7), ferro, { em: [0.32 * s, 0.17, 0] }))));
/** Monta uma peça de cor chapada com contorno a tinta. */
export const pinta = (g, u, larg, n = 0) => { const faz = (m) => { const x = n ? new T.InstancedMesh(g, m, n) : new T.Mesh(g, m); x.frustumCulled = false; return x; }, m = faz(cel(u)), t = faz(contorno(u, larg)); if (n) t.instanceMatrix = m.instanceMatrix; m.castShadow = !n; m.add(t); return m; };

export function criarVazio({ camera, nasce, veu, luz, estilhaca, clarao, anel, fx }) {
  const m4 = new T.Matrix4(), q4 = new T.Quaternion(), esc = V(), a0 = V(), ZERO = new T.Matrix4().makeScale(0, 0, 0);
  const vira = (o, p, s) => { o.position.copy(p).lerp(camera.position, 0.02); o.quaternion.copy(camera.quaternion); o.scale.setScalar(Math.max(1e-3, s)); };
  /** Onde está o olho aceso, no mundo. */
  const olhoDe = (b, p = V()) => { b.osso('Head', p); return p.add(a0.copy(OLHO).applyQuaternion(b.sk.W.Head).applyAxisAngle(V(0, 1, 0), b.raiz.rotation.y)); };
  return {
    olhoDe,
    /** A assinatura: um clarão de 180 ms na órbita vermelha, com um rastro que fica para trás. `fica`: segundos a mais aceso, pulsando. */
    olhoDoVazio(b, k = 1, fica = 0) {
      const cor = b.visual.energia, o = new T.Group(), ms = [[LUME, cor, 0.95], [LUME, '#fff1ec', 1], [DISCO, cor, 0.3]].map(([g, c, op], i) => { const m = new T.Mesh(g, luz({ color: c, opacity: op })); m.renderOrder = 7; m.position.z = i * 0.002; o.add(m); return m; }), rastro = new T.InstancedMesh(DISCO, luz({ color: cor, opacity: 0.6 }), 7), P = Array.from({ length: 7 }, () => null), total = 0.18 + fica, p = V(), g = new T.Group(); rastro.frustumCulled = false; rastro.renderOrder = 6; let n = 0; g.add(o, rastro);
      nasce(g, total + 0.16, (v, dt) => {
        const t = v * (total + 0.16), x = t < 0.03 ? t / 0.03 : t < total - 0.09 ? 0.8 + 0.2 * Math.cos((t - 0.03) * 22) : 1 - suave((t - total + 0.09) / 0.09); olhoDe(b, p); vira(o, p, 1); o.visible = x > 0.01;
        ms[0].scale.set(0.42 * k * x, 0.3 * k * x, 1); ms[1].scale.set(0.2 * k * x, 0.16 * k * x, 1); ms[2].scale.setScalar(0.13 * k * x); if (dt) { P[n++ % 7] = { p: p.clone(), t }; }
        P.forEach((q, i) => { const s = q ? (1 - (t - q.t) / 0.16) * 0.028 * k : 0; rastro.setMatrixAt(i, s > 0 ? m4.compose(q.p, camera.quaternion, esc.set(s, s, 1)) : ZERO); }); rastro.instanceMatrix.needsUpdate = true;
      });
      clarao(olhoDe(b, p), cor, 0.32 * k);
    },
    /** Um buraco no ar: o disco preto abre, o fio de prata corre para dentro, e os dois somem no mesmo ponto. */
    buraco(p, raio, dur = 0.32, cor = PRATA) {
      const o = new T.Group(), a = new T.Mesh(DISCO, veu({ color: NEGRO, opacity: 0.86 })), f = new T.Mesh(FIO, luz({ color: cor })), e = new T.Mesh(FIO, veu({ color: NEGRO, opacity: 0.8 })), c = p.clone(); a.renderOrder = 4; e.renderOrder = 5; f.renderOrder = 6; o.add(a, e, f);
      nasce(o, dur, (k) => { vira(o, c, raio); const s = k < 0.2 ? suave(k / 0.2) : 1 - suave((k - 0.2) / 0.8); a.scale.setScalar(Math.max(1e-3, 0.62 * s)); e.scale.setScalar(Math.max(1e-3, 0.66 * s)); f.scale.setScalar(Math.max(1e-3, 1.25 * (1 - suave(k)) + 0.02)); f.material.opacity = 0.9 * Math.min(1, k * 8); });
    },
    /** O golpe dele: seco, prata e preto, com um fio vermelho só. */
    impactoDoVazio(p, dir, forte) {
      fx.buraco(p, forte ? 0.62 : 0.4, forte ? 0.34 : 0.24); estilhaca(p, forte ? 13 : 7, [PRATA, '#ffffff', '#5a6070'], { f: forte ? 7.5 : 5.5, t: 0.12, dir, d: 0.34, g: 3, alonga: 2.6 }); if (forte) estilhaca(p, 4, ['#ff2a1e', '#ff6a4a'], { f: 8, t: 0.1, dir, d: 0.3, g: 1, alonga: 3.2 });
    },
    /** O que ele negou some: a marca fecha em cima de quem a tinha. `corta`: um risco atravessa, porque era uma habilidade começando. */
    nega(b, corta = false) {
      const p = b.osso('Spine2', V()); fx.buraco(p, corta ? 0.72 : 0.55, 0.42); anel(p, PRATA, 0.9, 0.1, 0.3, { lados: 40, fino: true }); estilhaca(p, corta ? 22 : 12, [PRATA, '#ffffff', NEGRO], { f: corta ? 5 : 3, t: 0.11, d: 0.45, g: 1, alonga: 2, raio: 0.4 });
      if (corta) { const l = V(Math.cos(b.raiz.rotation.y), 0, -Math.sin(b.raiz.rotation.y)); fx.risco(p.clone().addScaledVector(l, 1.1).setY(p.y + 0.5), p.clone().addScaledVector(l, -1.1).setY(p.y - 0.5), '#ffffff', 0.3); fx.risco(p.clone().addScaledVector(l, 1.2).setY(p.y + 0.55), p.clone().addScaledVector(l, -1.2).setY(p.y - 0.55), '#ff2a1e', 0.42); }
    },
    /** Ruptura de Teto: a corrente desce do céu sobre a cabeça do rival enquanto a mão dele sobe; quando a mão fecha, o cadeado tranca e tudo dá um tranco para baixo. `em()`: a cabeça do rival, ou nada se ele fugiu; `estado()`: { k: 0 a 1 da subida da mão, fechou, girou, errou, fim }. */
    correnteDoTeto(em, estadoDe) {
      const N = 17, S = 0.3, u = estado(PRATA, { topo: 9 }), uo = estado(OURO, { topo: 9 }), o = new T.Group(), elos = pinta(ELO(), u, 0.05, N), cad = new T.Group(), corpo = pinta(CADEADO(), uo, 0.03), argola = pinta(ARGOLA(), u, 0.03), p = V(), alvo = V(); cad.add(corpo, argola); cad.scale.setScalar(0.46); o.add(elos, cad); u.uBanho.value = 0.24; uo.uBanho.value = 0.4;
      let t = 0, fim = 0, giro = 0, x = 0, vx = 0, fechou = false; const q0 = em(); if (q0) p.copy(q0);
      nasce(o, 2.4, (_, dt) => {
        t += dt; const e = estadoDe(), a = em(); if (a && !e.fechou && !e.errou) p.lerp(a, dt ? 1 - Math.exp(-9 * dt) : 1); else if (a && e.fechou) p.lerp(a, 1 - Math.exp(-16 * dt)); if (e.fechou && !fechou) { fechou = true; vx = -7; uo.uBanho.value = 1; } if (e.girou && giro < 1) { if (!giro) { vx -= 2.4; uo.uBanho.value = 1; } giro = Math.min(1, giro + dt / 0.16); } vx += (-90 * x - 9 * vx) * dt; x += vx * dt; if (e.errou || e.fim) fim = Math.min(1, fim + dt * (e.errou ? 5 : 3)); uo.uBanho.value = Math.max(0.4, uo.uBanho.value - dt * 1.6);
        const desce = e.fechou ? 1 : suave(e.k), y = p.y + 0.62 + 6.5 * (1 - desce) + 0.42 * x * (fechou ? 1 : 0) + 7 * fim * fim * (e.errou ? 1 : 0), gira = 0.5 * (1 - desce) * Math.sin(t * 5) + 0.12 * Math.sin(t * 3);
        alvo.set(p.x, y, p.z); cad.position.copy(alvo); cad.rotation.set(0, camera.rotation.y * 0.6 + gira, 0.1 * Math.sin(t * 7) * (1 - desce * 0.6) - 0.5 * Math.sin(giro * Math.PI)); argola.position.y = 0.34 - (fechou ? 0.08 * Math.min(1, -x * 4 + 0.6) + 0.06 * giro : 0) + 0.02; argola.rotation.y = fechou ? 0 : 0.5;
        for (let i = 0; i < N; i++) { const h = y + 0.38 + i * S * 0.74; q4.setFromAxisAngle(a0.set(0, 1, 0), (i % 2 ? Math.PI / 2 : 0) + gira); elos.setMatrixAt(i, m4.compose(alvo.set(p.x + 0.03 * Math.sin(t * 4 + i * 0.5) * (1 - desce), h, p.z), q4, esc.setScalar(S))); } elos.instanceMatrix.needsUpdate = true;
        u.uSome.value = uo.uSome.value = fim; o.visible = fim < 1;
      });
    },
    /** A corrente que ele parte entre os rounds: elos caem da mão dele e o cadeado se desfaz. */
    parteCorrente(p) { clarao(p, OURO, 1.1); anel(p, OURO, 0.15, 0.9, 0.3, { lados: 40, fino: true }); estilhaca(p, 24, [OURO, PRATA, '#ffffff'], { f: 5, g: 9, t: 0.12, d: 0.8, cima: 1, alonga: 1.6, raio: 0.12 }); },
    /** O deslize dele deixa a silhueta para trás: preta, com a borda de prata. */
    vultoDoVazio(b) { fx.fantasma(b, [NEGRO, '#2a2c3a', '#8a94a6'], 0.3, 0.6); },
  };
}
