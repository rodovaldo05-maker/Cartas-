// VANGUARDA IMPERIAL · Ele ergue a lança e o céu responde com um exército delas: um selo de ouro se abre no alto e as lanças descem dele, em roda, de ponta para baixo.
// Quando ele aponta, todas viram para o rival de uma vez; as primeiras caem em volta dele e fecham a gaiola.
import { V, TAU, suave, passa, vai, mola, sorte, limita, peca, junta, casco, bloco, poe } from './base.js';

export function lancas(P) {
  const { T, fx, lut, dir, lado, p0 } = P, cor = '#ffc247', u = P.estado(cor, { topo: 8 }), uc = P.estado(cor, { topo: 4 }), alvo = P.alvo(V()), foco = alvo.clone().sub(p0), rx = foco.dot(lado), rz = foco.dot(dir), h = V(), h2 = V(), Y = V(0, 1, 0), q1 = new T.Quaternion(), q2 = new T.Quaternion(), d = V(), o = V();
  u.uBanho.value = 0.3; uc.uBanho.value = 0.35; u.uGrao.value = 6;
  // a lança dele, esculpida leve: haste escura, lâmina larga de ouro com asas, borla vermelha
  const OURO = (m, n) => (n.x > 0.15 ? '#ffdf8a' : n.x < -0.15 ? '#c98a2c' : '#efb648'), lanca = junta(peca(new T.CylinderGeometry(0.03, 0.034, 2.5, 6), '#3d2524', { em: [0, -0.55, 0] }), peca(casco([[0, 1.82, 0], [0.105, 1.14, 0], [-0.105, 1.14, 0], [0, 1.1, 0.05], [0, 1.1, -0.05], [0.055, 0.8, 0], [-0.055, 0.8, 0]]), OURO, { aceso: 0.35 }), ...[1, -1].map((s) => peca(casco([[s * 0.05, 0.86, 0.03], [s * 0.05, 0.86, -0.03], [s * 0.05, 0.7, 0], [s * 0.24, 1.06, 0], [s * 0.2, 0.84, 0]]), OURO, { aceso: 0.3 })), peca(new T.CylinderGeometry(0.075, 0.055, 0.16, 6), '#efb648', { em: [0, 0.68, 0] }), peca(new T.ConeGeometry(0.075, 0.3, 5), '#a81f2a', { em: [0, 0.46, 0] }), peca(new T.OctahedronGeometry(0.075), '#efb648', { em: [0, -1.84, 0] }));
  const N = 45, exercito = P.malha(lanca, { n: N, u, larg: 0.016 }), R = Array.from({ length: N }, (_, i) => { const k = i < 9 ? 0 : i < 24 ? 1 : 2, n = [9, 15, 21][k], j = i - [0, 9, 24][k]; return { k, a: j / n * TAU + k * 0.2, r: [1.5, 2.95, 4.5][k], y: [5.9, 5.1, 4.35][k], s: [1.05, 1.15, 1.25][k], cai: false, j }; });
  // oito caem: as mais próximas do rival em cada anel
  const cai = R.map((q, i) => [i, Math.hypot(Math.sin(q.a) * q.r - rx, Math.cos(q.a) * q.r - 0.4 - rz)]).sort((a, b) => a[1] - b[1]).slice(0, 9).map((x) => x[0]); cai.forEach((i, n) => { R[i].cai = true; R[i].n = n; const a = n / 9 * TAU + 0.2; R[i].alvo = [rx + Math.sin(a) * 1.28, rz + Math.cos(a) * 1.28, a]; });
  // o selo no céu
  const selo = new T.Group(); selo.position.set(0, 6.9, -0.4); P.base.add(selo); const aro = (r0, r1, l) => new T.RingGeometry(r0, r1, l).rotateX(Math.PI / 2), pecas = [[aro(4.7, 4.95, 12), cor, 0.75, 0.25], [aro(4.42, 4.5, 12), '#fff0c2', 0.7, 0.25], [aro(3, 3.12, 8), cor, 0.7, -0.4], [aro(1.5, 1.66, 6), '#fff0c2', 0.75, 0.6]].map(([g, c, op, w]) => ({ m: P.veu(g, c, { op, onde: selo, ordem: 3 }), op, w }));
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, g = new T.PlaneGeometry(0.09, 1.3).rotateX(Math.PI / 2); g.translate(0, 0, 3.77); g.rotateY(a); pecas.push({ m: P.veu(g, cor, { op: 0.6, onde: selo, ordem: 3 }), op: 0.6, w: 0.25 }); }
  const feixe = P.veu(new T.CylinderGeometry(0.95, 0.16, 6.2, 8, 1, true).translate(0, 3.1, 0), '#ffd98a', { op: 0.2 }); let brasa = 0;
  return { clima: { ceu: '#ffc46a', nevoa: '#b98a4e', luz: '#ffe3a6', sol: 1.05, hemi: '#e0b070', claro: 1.02 }, quando: [0.8, 1.6], resto: 0.7,
    marcos: [[0.4, () => { P.som('haste'); P.som('aura'); fx.treme(0.08); fx.anel(p0, cor, 0.3, 2.4, 0.5, { chao: true }); fx.poeira(p0, 8); }],
      [1.5, () => { P.som('shing'); P.som('terror'); fx.treme(0.3); lut.b.haste(h2, h); fx.clarao(h, cor, 2.4); fx.clarao(h, '#ffffff', 1.1); fx.anel(p0, cor, 0.8, 8, 0.8, { chao: true, fino: true }); }], [1.62, () => P.som('shing')], [1.78, () => P.som('shing')], [1.94, () => P.som('shing')],
      [3.3, () => { P.som('haste'); P.som('shing'); }], ...[0, 1, 2].map((i) => [3.52 + i * 0.05, () => { P.som('aco'); fx.treme(i ? 0.12 : 0.3); for (let n = i * 3; n < i * 3 + 3; n++) { const [x, z] = R[cai[n]].alvo, c = P.mundo(x, 0.06, z); fx.clarao(c.clone().setY(0.3), cor, 0.9); fx.anel(c, cor, 0.15, 0.95, 0.35, { chao: true }); fx.racha(c, 0.8, cor); fx.pedras(c, 4, ['#8b8178', '#6b635e'], { f: 4, cima: 2, t: 0.1, d: 0.6, g: 11 }); } }])],
    anda({ t, dt, relogio, vivo, fim }) {
      const X = P.mata, some = Math.max(suave(fim), X?.some || 0), abre = vai(t, 0.75, 1.5) * (1 - some), vira = vai(t, 3.18, 3.38); u.uSome.value = some; lut.b.haste(h2, h); const pt = h.clone().sub(p0), px = pt.dot(lado), pz = pt.dot(dir);
      selo.scale.setScalar(Math.max(1e-3, abre * (1 + 0.02 * Math.sin(relogio * 3)))); for (const q of pecas) { q.m.rotation.y += dt * q.w; q.m.material.opacity = q.op * (0.75 + 0.25 * Math.sin(relogio * 4 + q.w * 9)) * abre; }
      const f = t > 1.44 ? vai(t, 1.44, 1.52) * (1 - vira) * (1 - some) : 0; feixe.visible = f > 0.01; feixe.position.set(px, pt.y, pz); feixe.scale.set(f, Math.max(0.05, (6.9 - pt.y) / 6.2), f); feixe.material.opacity = 0.16 + 0.06 * Math.sin(relogio * 11);
      R.forEach((q, i) => {
        const t0 = 1.5 + q.k * 0.15 + q.j * 0.012, k = mola((t - t0) / 0.3, 1.2), a = q.a + relogio * (q.k % 2 ? -0.16 : 0.16) * (1 - vira), x = Math.sin(a) * q.r, z = Math.cos(a) * q.r - 0.4, y = q.y + 0.09 * Math.sin(relogio * 2 + i) + 1.6 * (1 - k);
        q1.setFromAxisAngle(V(1, 0, 0), Math.PI); d.set(rx - x, 1 - y, rz - z).normalize(); q2.setFromUnitVectors(Y, d); q1.slerp(q2, vira); o.set(x, y, z).addScaledVector(d, -0.5 * vai(t, 3.3, 3.45) * vira);
        if (q.cai) { const c = vai(t, 3.4 + Math.floor(q.n / 3) * 0.05, 3.52 + Math.floor(q.n / 3) * 0.05); if (c > 0) { const [ax, az, ga] = q.alvo; o.lerp(V(ax, 1.15, az), c * c); d.set(-Math.sin(ga) * 0.24, -1, -Math.cos(ga) * 0.24).normalize(); q2.setFromUnitVectors(Y, d); q1.slerp(q2, c); if (c === 1) o.y += 0.0; } }
        else if (X) { const n = R.slice(0, i).filter((x) => !x.cai).length, c = limita((t - X.chuva - n * 0.017) / 0.13), ga = n * 2.39996; if (c > 0) { const h1 = 0.45 + 1.15 * sorte(n + 3), L = 0.95 + 0.25 * sorte(n); d.set(-Math.sin(ga) * 0.75, -1, -Math.cos(ga) * 0.75).normalize(); o.lerp(V(rx, h1 + 0.5, rz).addScaledVector(d, -L), c * c); q2.setFromUnitVectors(Y, d); q1.slerp(q2, Math.min(1, c * 2)); } }
        poe(exercito, i, o, null, k > 0 && t > t0 ? q.s * Math.max(0.01, k) : 0, q1);
      });
      brasa -= dt; if (vivo && t > 1 && brasa < 0) { brasa = 0.03; const a = Math.random() * TAU, r = 1 + Math.random() * 4; fx.estilhaca(P.mundo(Math.sin(a) * r, 6.6, Math.cos(a) * r), 1, [cor, '#fff0c2', '#e05a2a'], { f: 0.4, g: 1.6, t: 0.09, d: 1.4, alonga: 1.8 }); }
    } };
}
