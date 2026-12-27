// VAEL · Negação de Existência. Ele anda até o rival ajoelhado sem tirar a mão do bolso. Só tira para erguê-lo pelo pescoço, com uma mão. O olho pulsa, a cor do outro vai embora, sobra o contorno, e o contorno se apaga.
// Ele dá um passo para trás, limpa a mão no terno e a guarda de novo. As horas são as da ficha: 120, 165, 255 e 315 quadros.
import { V, suave, passa, vai } from './base.js';

const CORES = ['#6fe6ff', '#ffc65a', '#c6cfdb'];
export function negacao(P, D, r, X, F) {
  const { fx, lut, rz, meta } = P, b = lut.b, a = V(), h = V(), DE = 0.75, ALVO = rz - (0.62 + r.nat.raio * 0.5), frente = lut.dir; let agora = 0, vazio = 0, solto = false, gelo = false; const alto = Math.max(1.6, r.b.osso('Head', V()).y);
  P.limpa(() => { lut.guiado = null; b.segura = null; r.p.y = 0; });
  // o andar dele: arranca macio, não muda de ritmo e para sem balançar
  const passo = 1 / 60, ritmo = (t) => vai(t, 0, 0.35) * (1 - vai(t, 1.62, 1.98)), ida = [0]; for (let i = 1; i < 124; i++) ida.push(ida[i - 1] + ritmo(i * passo) * passo); const total = ida[123], onde = (t) => { const x = Math.min(122.99, Math.max(0, t / passo)), i = Math.floor(x); return DE + (ida[i] + (ida[i + 1] - ida[i]) * (x - i)) / total * (ALVO - DE); };
  return {
    so: true, nome: 'Negação de Existência', foco: () => (agora > 1.9 ? meta : lut.p),
    cam: [[0, [6, 0.5, 3.6], [0, 1.45, 2.1], [5.2, 0.5, 3.8], [0, 1.4, 2.6], 2], [2, [2.15, 1.8, ALVO - 1.9], [0.02, 1.55, rz - 0.3], [1.9, 1.66, ALVO - 1.7], [0, alto * 0.62 + 0.72, rz - 0.3], 0.8, { em: 'rival', leva: 1.5 }], [2.8, [2.9, 1.35, ALVO + 0.75], [0, alto * 0.45 + 0.95, ALVO + 0.4], [2.35, 1.45, ALVO + 0.7], [0, alto * 0.45 + 0.98, ALVO + 0.36], 1.45, { em: 'rival', leva: 1.2 }], [4.25, [1.5, 1.35, ALVO + 2.3], [0, 1.35, ALVO - 0.1], [2, 1.1, ALVO + 4], [0, 1.2, ALVO - 0.2], 2, { em: 'rival', leva: 1.4 }]],
    marcos: [[0, () => F.segura('presoJoelho')], [0.02, () => P.som('subgrave')], [1.0, () => P.som('trevas')],
      [2.06, () => P.som('tecido_1')], [2.32, () => { P.som('agarrar'); P.treme(0.08); F.segura('preso'); r.b.brilho = 0.5; }], [2.5, () => P.som('tecido_2')], [2.74, () => { P.som('subgrave'); P.treme(0.06); }],
      [2.8, () => { P.som('olho'); P.som('negacao'); fx.olhoDoVazio(b, 1.5, 1.28); b.acender(b.visual.energia, 0.9); }], [3.2, () => P.som('negacao')],
      [3.62, () => { gelo = true; D.congela(); P.som('trevas'); fx.anel(F.peito(h), CORES[0], 0.7, 0.1, 0.4, { lados: 40, fino: true }); }],
      [4.2, () => { solto = true; P.som('negacao'); fx.buraco(F.peito(h), 0.3, 0.35, CORES[0]); }], [4.5, () => P.som('tecido_1')], [4.74, () => P.som('tecido_2')], [4.92, () => P.som('tecido_1')]],
    anda({ t, dt, relogio }) {
      agora = t; r.emp.set(0, 0, 0); const recua = 0.32 * vai(t, 4.26, 4.6), z = onde(t) - recua, v = (onde(t + 0.02) - onde(t - 0.02)) / 0.04; P.mundo(0, 0, z, a); lut.guiado = { x: a.x, z: a.z, dir: frente, v: t < 2 ? v : 0, luta: 0, alvo: r.b };
      r.p.y = 0.36 * suave((t - 2.36) / 0.34); const k = suave((t - 2.18) / 0.13) * (solto ? 1 - suave((t - 4.2) / 0.12) : 1); b.segura = k > 0 ? { em: { Left: ['Neck', k, 0, -0.03, 0.03] } } : null;
      // a cor sai primeiro; depois só o contorno; depois nem ele
      vazio = vai(t, 2.86, 3.6); D.passo(dt); D.u.uTom.value.set('#14152e'); D.u.uTinge.value = vazio; D.u.uLume.value.set(CORES[0]); D.u.uBanho.value = vazio * (1.1 + 0.35 * Math.sin(relogio * 21)); const q = F.apaga(t, dt, 3.62, 4.24, CORES, { taxa: 150, sobe: 1.6, f: 0.6 }); if (gelo) for (const p of D.peca) p.s = passa(1, 0.96, q);
      if (dt && t > 2.9 && t < 3.7 && Math.random() < 0.7) fx.estilhaca(F.peito(h), 1, CORES, { f: 0.9, g: -1.6, t: 0.05, d: 0.7, raio: 0.4 });
    } };
}
/** Sem provocação antes: a cena já abre com ele andando. */
negacao.so = { clima: { ceu: '#454a63', nevoa: '#2f3246', luz: '#c6d6f2', sol: 0.72, hemi: '#868da6', claro: 0.95 }, quando: [0, 0.5], resto: 0.8 };
