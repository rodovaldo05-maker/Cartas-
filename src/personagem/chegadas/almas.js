// ARAUTO DAS SOMBRAS · Quem sai do túnel é um só, mas o corpo não decide de quem é: a cada trecho ele troca de dono, e o anterior continua andando ao lado, feito de luz.
// Quando para, são três lado a lado. Os dois de fora entram nele, um de cada vez, e uma lua minguante sobe do chão rachado às costas.
import { V, vai, mola, sorte, passa, limita, peca, junta, mancha, casco, poe } from '../provocacoes/base.js';
import { luaMinguante, almasEmCena } from '../provocacoes/vozes.js';
import { plano } from './base.js';

export const almas = {
  dur: 14.4, anda: [3.0, 9, 8.4], nome: 11.6,
  planos: [plano(0, 'vulto', { de: [1.5, 0.7, 0.4], ate: [0.8, 0.5, -2.2], olha: [0, 1.7, -8.6], para: [0, 1.7, -6.2], dura: 5.3, f: [42, 34] }), plano(5.3, 'lado', { de: [4.2, 0.6, 1.6], ate: [4, 0.5, 1.8], dura: 1.1 }), plano(6.4, 'pes', { dura: 1.2, olha: [0, 0.4, 0.1] }), plano(7.6, 'frente', { dura: 2.2, de: [1.4, 0.4, 5], ate: [1.1, 0.36, 4.2] }), plano(9.8, 'heroi', { dura: 1.5, de: [1.7, 0.4, 4.2], ate: [1.3, 0.34, 3.7] }), plano(11.3, 'gigante')],
  cena(P, c) {
    const { T, fx, lut, b, p0 } = P, cor = '#b44cff', u = P.estado(cor, { topo: 7 }), uL = P.estado(cor, { topo: 7 }), h = V(), A = almasEmCena(P), r = Math.random; u.uBanho.value = 0.8; uL.uBanho.value = 0; c.porta?.luz(0.12); let po = 0, dono = 2, bateu = 0;
    lut.assume(2, true); P.limpa(() => { if (dono) lut.assume(0, true); });
    const vira = (i) => { fx.trocaAlma(b, i); lut.assume(i, true); dono = i; P.som('alma' + i); P.som('almaSai'); b.acender(cor, 0.8); };
    // o chão rachado de onde a lua sobe, e as lascas que ela empurra
    const breu = P.veu(mancha(2.1, 13, 3, 0.3), '#0a0614', { soma: false, op: 0.88, ordem: 1 }); breu.position.set(0, 0.02, -2.3); const lua = P.malha(luaMinguante(), { u: uL, larg: 0.018, sombra: false });
    const S = Array.from({ length: 16 }, (_, i) => { const e = i / 15 - 0.5; return { x: e * 5.4, z: -2.7 - 0.9 * Math.cos(e * 3) + 0.5 * sorte(i), h: 0.6 + 1 * sorte(i + 3) * (0.5 + Math.abs(e)), g: -e * 1.3, t: 11.1 + 0.3 * Math.abs(e) + 0.1 * sorte(i) }; });
    const lasca = P.malha(junta(peca(casco([[0.34, 0, 0.2], [-0.32, 0, 0.18], [0, 0, -0.3], [0.2, 0.7, 0.1], [-0.16, 0.8, 0.06], [0.03, 1.15, -0.05]]), (m, n) => (n.y > 0.3 ? '#6d6480' : n.x > 0.3 ? '#4a4260' : '#332c48'))), { n: S.length, u, larg: 0.024 });
    return { clima: { ceu: '#3b2c62', nevoa: '#2c2246', luz: '#cbb2ff', sol: 0.42, hemi: '#6e58a4', claro: 0.66 }, quando: [0.1, 1.8], resto: 0.9,
      marcos: [[0.2, () => { P.som('trevas'); P.som('subgrave'); }], [1.2, () => P.som('alma2')], [4.6, () => vira(1)], [6.8, () => vira(0)], [9.9, () => { P.som('alma1'); P.som('almaEco'); }], [10.35, () => { P.som('alma2'); P.som('almaEco'); }], [11.05, () => { P.som('terremoto'); P.som('subgrave'); P.treme(0.2); fx.racha(P.mundo(0, 0, -2.3), 3, cor); fx.poeira(P.mundo(0, 0, -2.3), 18, 4); }], [11.6, () => { P.som('terror'); P.som('convoca'); P.treme(0.24); b.acender(cor, 1.3, true); fx.anel(p0, cor, 0.6, 8, 0.8, { chao: true }); fx.clarao(P.osso('Spine2'), cor, 0.9); }]],
      pisa(q, pe) { P.som('nevoa'); fx.nevoa(q, 3, { f: 0.9, r: 0.14, d: 0.7, sobe: 0.5, cor }); if (pe) fx.fissuras(q, 0.5, ['#1a1028', cor, '#ffffff'], 1.4); },
      anda({ t, dt, relogio, fim }) {
        const some = vai(fim, 0, 1), anda = t > 3 && t < 9, vel = anda ? 1.4 : 0; u.uSome.value = uL.uSome.value = some; breu.material.opacity = 0.88 * (1 - some);
        // os que saíram do corpo: a Sombra à esquerda dele, o Impacto à direita; no fim, voltam
        for (const [i, sai, lado, volta] of [[2, 4.6, 1, 10.35], [1, 6.8, -1, 9.9]]) { const s = A[i], k = vai(t, sai, sai + 1), v = vai(t, volta, volta + 0.42), x = 1.5 * lado * k * (1 - v), on = t >= sai && t < volta + 0.46; s.poe(x, 0, c.z - 0.55 * k * (1 - v), lut.dir - 0.9 * lado * vai(t, volta - 0.6, volta - 0.1), 1, on ? Math.max(some, limita((v - 0.75) * 4)) : 1, 0.9, 0.9 * (1 - vai(t, sai, sai + 0.5)) + 0.8 * v); if (dt) s.vive(dt, { luta: t > 9 && t < volta ? 0.35 : 0, vel: anda ? vel : v > 0.02 && v < 0.95 ? 2 : 0 }); }
        for (const [n, q] of [[1, 10.28], [2, 10.74]]) if (t >= q && bateu < n) { bateu = n; b.acender(cor, 1.1); fx.clarao(P.osso('Spine2', h), cor, 1.4); fx.anel(p0, cor, 0.3, 2.2, 0.4, { chao: true, fino: true }); }
        breu.scale.setScalar(Math.max(1e-3, vai(t, 10.9, 11.4) * (1 - some))); const m = mola((t - 11.2) / 0.9, 0.7); lua.visible = m > 0.01; lua.position.set(0, passa(-2.6, 3.6, vai(t, 11.1, 12.2)) + 0.06 * Math.sin(relogio * 1.2), -3.1); lua.scale.setScalar(2.75); lua.rotation.z = -0.42 + 0.05 * Math.sin(relogio * 0.6);
        S.forEach((s, i) => { const k = mola((t - s.t) / 0.35, 1.2); poe(lasca, i, [s.x, -0.1, s.z], [-0.2, 0, s.g], k > 0.01 ? [1, s.h * k, 1] : 0); });
        po -= dt; if (po < 0 && !fim) { po = 0.05; fx.octas(P.mundo((r() - 0.5) * 3, 0.08, c.z + (r() - 0.5) * 2), 1, ['#221a3c', cor], { f: 0.8, g: -2, t: 0.11, d: 0.9, cima: 1 }); if (r() < 0.4) fx.nevoa(P.mundo((r() - 0.5) * 4, 0.15, Math.min(-1, c.z - 0.6) - r() * 4), 1, { f: 0.4, r: 0.16, d: 1.3, sobe: 0.4, cor: '#4a3480' }); }
      } };
  },
};
