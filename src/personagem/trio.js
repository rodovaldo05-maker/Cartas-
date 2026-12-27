// O que as três variantes espalham: o basalto, o osso e o âmbar do Behemoth; o vidro, o reagente carmim e a fumaça escura do Doutor da Peste; os arcos das bobinas do Arauto da Tempestade.
// Tudo sai na cor da energia de quem está agindo (`tinge`), como o fogo em fogo.js. O frasco é uma peça de verdade, com contorno a tinta.
import * as T from 'three';
import { cel, contorno, estado } from './balanca.js';
import { peca, junta } from './provocacoes/base.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), CIMA = V(0, 1, 0), limita = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), suave = (x) => { x = limita(x); return x * x * (3 - 2 * x); }, acaso = (a, b) => a + Math.random() * (b - a);
export const TRIO = new Set(['fossil', 'peste', 'tempestade']);
export const BASALTO = ['#4a4347', '#35302f', '#5d5457', '#2a2628', '#6b4a38'], OSSO = ['#e8d2a8', '#cfae7c', '#f3e6c8', '#a98a5e'], FUMO = ['#15141d', '#0e0d15', '#211f2c', '#34121b'], VIDRO = ['#e9f2ee', '#b9cfc8', '#8fa8a4'], COBRE = ['#ffb06a', '#d67a3e', '#ffe0b8']; // a fumaça é azulada no papel: o sol alaranjado da arena a puxa para o marrom
const mistura = (a, b, k) => '#' + new T.Color(a).lerp(new T.Color(b), k).getHexString(), feitos = new Map();
/** As cores de uma energia: a própria, a clara, a quase branca e a funda. O Arauto ainda tem o arco violeta, que é a vizinha dela no círculo das cores. */
export function tonsDe(energia, estilo) {
  const id = energia + estilo; if (feitos.has(id)) return feitos.get(id); const h = {}; new T.Color(energia).getHSL(h);
  const p = { e: energia, claro: mistura(energia, '#ffffff', 0.45), alvo: mistura(energia, '#ffffff', 0.82), fundo: mistura(energia, '#120a10', 0.62), par: estilo === 'tempestade' ? '#' + new T.Color().setHSL((h.h + 0.115) % 1, Math.min(1, h.s), Math.min(0.72, h.l + 0.06)).getHexString() : mistura(energia, '#ffffff', 0.45) }; p.l = [p.e, p.claro, p.alvo]; p.raio = [p.e, p.par]; feitos.set(id, p); return p;
}
/** De quem são as cores: do próprio lutador ou, se ele não é um dos três, do rival. */
const dono = (l) => (TRIO.has(l?.nat.estilo) ? l : TRIO.has(l?.rival?.nat.estilo) ? l.rival : null);

/** O frasco: bojo de vidro com o líquido dentro, gargalo, rolha e a cinta de osso. A origem fica no meio do bojo, e o gargalo sobe em +y. */
const frascos = new Map();
export function frasco(tom) {
  if (frascos.has(tom.e)) return frascos.get(tom.e); const cil = (a, b, h, n = 8) => new T.CylinderGeometry(a, b, h, n);
  const g = junta(peca(cil(0.05, 0.085, 0.06), tom.claro, { em: [0, 0.055, 0], aceso: 0.35 }), peca(cil(0.088, 0.088, 0.09), tom.e, { em: [0, -0.02, 0], aceso: 0.5 }), peca(cil(0.088, 0.055, 0.035), tom.fundo, { em: [0, -0.082, 0], aceso: 0.2 }), peca(cil(0.026, 0.05, 0.05), VIDRO[1], { em: [0, 0.108, 0] }), peca(cil(0.036, 0.036, 0.016), OSSO[0], { em: [0, 0.137, 0] }), peca(cil(0.024, 0.021, 0.045), '#7a5636', { em: [0, 0.165, 0] }), peca(cil(0.093, 0.093, 0.018), OSSO[1], { em: [0, 0.028, 0] }));
  frascos.set(tom.e, g); return g;
}

/** A seringa em quatro partes: corpo e agulha, êmbolo, reagente e vidro. A agulha aponta para +y. */
function pecasDaSeringa(A) {
  const cil = (r, h, y, n = 8, r2 = r) => { const q = new T.CylinderGeometry(r2, r, h, n); q.translate(0, y, 0); return q; };
  const corpo = junta([peca(cil(0.03, 0.022, 0.1), OSSO[0]), peca(cil(0.03, 0.022, -0.1), OSSO[0]), peca(cil(0.044, 0.012, -0.113), OSSO[1]), peca(cil(0.012, 0.03, 0.125), COBRE[1]), peca(cil(0.0052, 0.16, 0.21, 5, 0.0012), '#dfe6ea')]), embolo = junta([peca(cil(0.007, 0.2, -0.1), '#c9ccd2'), peca(cil(0.027, 0.014, -0.2), OSSO[1]), peca(cil(0.022, 0.016, 0), '#1b1a22')]), soro = junta([peca(cil(0.0215, 1, 0.5), A.e, { luz: 1, tinta: 0 })]), vidro = junta([peca(cil(0.0262, 0.18, 0, 8), VIDRO[1])]);
  return { corpo, embolo, soro, vidro };
}

export function criarTrio({ camera, nasce, veu, luz, reserva, chapado, estilhaca, pedras, vapor, clarao, anel, racha, talho, lua, fx }) {
  const solido = () => chapado({ opacity: 1, depthWrite: true }), rOsso = reserva(new T.OctahedronGeometry(1, 0).scale(0.42, 1.5, 0.42), 90, solido()), rVidro = reserva(new T.TetrahedronGeometry(1, 0).scale(0.5, 1.4, 0.24), 70, solido());
  const PADRAO = { fossil: '#ffb428', peste: '#ff2438', tempestade: '#3d90ff' }; let A = tonsDe(PADRAO.fossil, 'fossil');
  const a = V(), b2 = V(), c = V(), d = V(), osso = (b, n) => b.osso(n, V()), perto = (v, r) => v.clone().add(V().randomDirection().multiplyScalar(r)), deitado = (o) => V(o.x, 0, o.z).normalize();
  const lascas = (p, n, op) => rOsso.solta(p, n, OSSO, { f: 5, g: 13, d: 0.75, t: 0.075, cima: 1.4, raio: 0.2, ...op }), cacos = (p, n, op) => rVidro.solta(p, n, [...VIDRO, A.claro], { f: 5, g: 13, d: 0.6, t: 0.075, cima: 1.2, raio: 0.12, ...op });
  const rochas = (p, n, op) => pedras(p, n, BASALTO, { f: 5.5, g: 14, d: 0.75, t: 0.15, cima: 1.6, raio: 0.3, ...op }), fumo = (p, dir, n, op) => vapor(p, dir, n, { f: 1.5, r: 0.16, d: 0.8, abre: 0.8, sobe: 0.6, atrito: 2.6, cor: FUMO, raio: 0.16, ...op });
  const arco = (x, y, op) => fx.raio(x, y, { cores: A.raio, miolo: A.alvo, larg: 0.055, dur: 0.16, torto: 0.22, ...op });
  /** Do cotovelo ao punho, por fora da manopla: onde estão as bobinas. `k`: 0 no cotovelo, 1 nos nós dos dedos. */
  const manopla = (b, l, k) => { b.osso(l + 'ForeArm', a); b.osso(l + 'Hand', b2); return V().copy(a).lerp(b2, k * 1.18); };
  const luas = {};

  return {
    trio: TRIO, tonsAgora: () => A, tingeTrio(l) { const era = A, q = dono(l); if (q) A = tonsDe(q.b.visual.energia || PADRAO[q.nat.estilo], q.nat.estilo); return era; }, retingeTrio(era) { A = era; }, lascas, fumo, cacosDeVidro: cacos,
    /** O arco de cada um, um par por cor: pedra serrilhada com fio de âmbar, corte fino de carmim, relâmpago dentado. */
    luasDoTrio(estilo) {
      const q = A; return (luas[estilo + q.e] ??= estilo === 'fossil' ? [lua(2.4, 0.5, '#3a302c', q.e, { dentes: 0.42, fora: '#e8d2a8' }), lua(2.1, 0.13, '#5a463a', q.claro)] : estilo === 'peste' ? [lua(2.85, 0.2, '#1d1216', q.e, { dentes: 0.3, fora: '#f0dfc0' }), lua(2.5, 0.05, q.fundo, q.claro)] : [lua(2.55, 0.26, '#141a3a', q.e, { dentes: 0.6, fora: q.alvo }), lua(2.25, 0.08, q.fundo, q.par, { dentes: 0.5 })]);
    },
    quentesDoTrio: () => [A.e, A.claro, A.alvo, A.fundo],
    /** O material de quem bateu, por cima do clarão do impacto. */
    impactoDoTrio(p, dir, forte, estilo) {
      const n = forte ? 1.7 : 1;
      if (estilo === 'fossil') { rochas(p, 6 * n, { dir, t: 0.13, cima: 0.6 }); lascas(p, 4 * n, { dir, f: 6 }); if (forte) fx.anel(p, OSSO[0], 0.2, 1.3, 0.3, { fino: true, perto: 0.9 }); }
      else if (estilo === 'peste') { for (const s of forte ? [0, 1, 2] : [0, 1]) talho(p.clone().add(V(0, (s - 1) * 0.13, 0)), dir, forte ? 1.4 : 1, A.e); estilhaca(p, 7 * n, [A.e, A.fundo, A.claro], { f: 4.6, t: 0.11, dir, d: 0.6, g: 11, alonga: 0.9 }); fumo(p, dir, forte ? 4 : 2, { f: 1.8, r: 0.12, d: 0.45 }); }
      else { for (let i = 0; i < 2 + n * 1.5; i++) arco(p, p.clone().addScaledVector(dir.clone().multiplyScalar(0.55).add(V().randomDirection()).normalize(), acaso(0.45, 1) * (forte ? 1.35 : 1)), { larg: forte ? 0.07 : 0.045, dur: forte ? 0.22 : 0.15 }); estilhaca(p, 8 * n, [...COBRE, A.alvo], { f: 8, t: 0.08, dir, d: 0.4, g: 9, alonga: 2 }); }
    },
    /** Golpe no chão. */
    pancadaDoTrio(p, raio, estilo) {
      if (estilo === 'fossil') { rochas(V(p.x, 0.15, p.z), 12, { f: 6.5, cima: 2.6, t: 0.17 }); lascas(V(p.x, 0.15, p.z), 7, { f: 5.5, cima: 2.4 }); fx.poeira(p, 14, 4.6); }
      else if (estilo === 'peste') { fumo(V(p.x, 0.2, p.z), CIMA, 5, { f: 1.6, raio: 0.5, r: 0.2 }); estilhaca(V(p.x, 0.1, p.z), 10, [A.e, A.fundo], { f: 4, g: 9, t: 0.11, d: 0.6, cima: 1.8, raio: 0.3 }); }
      else for (let i = 0; i < 7; i++) { const g = (i + Math.random() * 0.7) * 0.9, k = raio * acaso(0.8, 1.2); arco(V(p.x, 0.06, p.z), V(p.x + Math.cos(g) * k, 0.06, p.z + Math.sin(g) * k), { larg: 0.075, dur: 0.28, ramos: 1, chao: true }); }
    },

    // ---------- Behemoth Ancestral ----------
    /** Mais uma carga de Ímpeto: o âmbar sobe pelas fendas do peito e o chão responde. */
    impeto(b, n, cheio) {
      const p = osso(b, 'Spine2'); estilhaca(p, 4 + n, A.l, { f: 2.6, g: -3, t: 0.09, d: 0.5, raio: 0.45 }); fx.poeira(b.raiz.position, 5, 2.2); if (!cheio) return;
      clarao(p, A.e, 1.3); anel(b.raiz.position, A.e, 0.5, 2.7, 0.5, { chao: true }); racha(V(b.raiz.position.x, 0, b.raiz.position.z), 1.5, A.e); rochas(V(b.raiz.position.x, 0.1, b.raiz.position.z), 9, { f: 3.4, cima: 3, raio: 0.8, t: 0.12 });
    },
    /** O pó sísmico sob os pés de quem está carregado; com o Ímpeto cheio, faíscas sobem das fendas. */
    fossiliza(b, k, dt) { if (!dt || k <= 0) return; if (Math.random() < 0.05 + 0.16 * k) estilhaca(perto(osso(b, Math.random() < 0.5 ? 'Spine2' : Math.random() < 0.5 ? 'LeftForeArm' : 'RightForeArm'), 0.3), 1, A.l, { f: 0.6, g: -2.4, t: 0.05 + 0.03 * k, d: 0.7, raio: 0.1 }); if (k > 0.6 && Math.random() < 0.09) fx.poeira(perto(b.raiz.position, 0.5).setY(0), 1, 1.2); },
    /** Uma pata bate no galope: poeira para trás, seixos e uma rachadura curta. */
    pata(p, tras, forte = false) { const o = V(p.x, 0.08, p.z); estilhaca(o, forte ? 7 : 4, ['#a8957f', '#8a7a6a', '#c2ad93'], { f: 4, g: 3, t: 0.17, d: 0.55, cima: 1.2, dir: tras, raio: 0.2 }); rochas(o, forte ? 3 : 1, { f: 4, dir: tras, t: 0.1, cima: 1.8 }); if (forte) racha(V(p.x, 0, p.z), 0.75, A.e); },
    /** Investida Jurássica: a cunha de pó e pedra que ele empurra com o chifre, e o sulco em brasa que fica no chão. Some quando a corrida acaba. */
    manada(lut) {
      const i = lut.investe, f = i.dir, l = V(f.z, 0, -f.x), tras = f.clone().negate(), o = new T.Group(), abas = [];
      for (const s of [1, -1]) for (let n = 0; n < 3; n++) { const g = new T.BufferGeometry(), a0 = 0.42 + n * 0.62, z0 = 1.35 - n * 0.62, x0 = s * (0.42 + n * 0.34), alto = 1.05 - n * 0.22; g.setAttribute('position', new T.Float32BufferAttribute([x0, 0.05, z0, x0 + s * 0.2, 0.05, z0 - 0.55, x0 + s * 0.34 * a0, alto, z0 - 0.95, x0, 0.05, z0, x0 + s * 0.34 * a0, alto, z0 - 0.95, x0 - s * 0.05, alto * 0.5, z0 - 0.42], 3)); g.setAttribute('color', new T.Float32BufferAttribute([1, 1, 1, 0.9, 1, 1, 1, 0.35, 1, 1, 1, 0, 1, 1, 1, 0.9, 1, 1, 1, 0, 1, 1, 1, 0.55], 4)); const m = new T.Mesh(g, luz({ vertexColors: true, color: n === 1 ? A.claro : A.e })); m.userData.proprio = true; m.renderOrder = 4; o.add(m); abas.push(m); } // três lascas de luz de cada lado, abertas como a esteira de um barco
      const tons = A; let falta = 0, sulco = 0, some = 1; nasce(o, 1.5, (k, dt) => { const era = A; A = tons; anda(k, dt); A = era; }); function anda(k, dt) {
        const vai = lut.investe === i && !i.alvo; if (!vai) some = Math.max(0, some - dt * 7); o.visible = some > 0; o.position.set(lut.p.x, lut.p.y, lut.p.z); o.rotation.y = Math.atan2(f.x, f.z); const t = k * 1.5, abre = Math.min(1, t / 0.12); o.scale.set(abre, abre, 0.75 + 0.25 * abre); for (const m of abas) m.material.opacity = some * (0.5 + 0.3 * Math.sin(t * 48 + abas.indexOf(m) * 1.9)); if (!dt || !vai) return;
        falta -= dt; sulco += dt; if (falta <= 0) { falta = 0.022; for (const s of [1, -1]) { const p = lut.p.clone().addScaledVector(l, s * acaso(0.5, 1.1)).setY(0.12); estilhaca(p, 3, ['#a8957f', '#7d6d60', '#c2ad93'], { f: 4.4, g: 1.6, t: 0.24, d: 0.7, cima: 2.4, dir: tras, raio: 0.3 }); rochas(p, 1, { f: 6, dir: l.clone().multiplyScalar(s).addScaledVector(tras, 0.6), t: 0.14, cima: 2.6 }); } estilhaca(lut.p.clone().add(perto(V(0, 1.2, 0), 0.6)), 1, A.l, { f: 3, g: 0, t: 0.1, dir: tras, alonga: 3, d: 0.3 }); }
        if (sulco > 0.09) { sulco = 0; racha(V(lut.p.x, 0, lut.p.z).addScaledVector(f, 0.6), 0.95, A.e); }
      }
    },
    /** O chifre encontrou alguém. */
    chifre(p, dir, k) { clarao(p, A.e, 1.6 + 0.6 * k); clarao(p, '#ffffff', 0.7); anel(p, A.e, 0.3, 1.7 + 0.5 * k, 0.4); anel(p, OSSO[0], 0.2, 1.3, 0.3, { fino: true }); lascas(p, 14, { dir, f: 9 }); rochas(p, 10 + 8 * k, { dir, f: 9, cima: 1 }); estilhaca(p, 16, A.l, { f: 10, t: 0.17, dir, alonga: 2.4, d: 0.45, g: 4 }); },
    /** O corpo esmagado no chão: o piso racha em brasa e uma onda curta de pedra se levanta em volta. */
    extincao(p) {
      const o = V(p.x, 0, p.z); fx.cratera(o, 2.3, A.e); anel(o, A.e, 0.4, 3.1, 0.5, { chao: true }); anel(o, OSSO[0], 0.3, 2.3, 0.4, { chao: true, lados: 8 }); racha(o, 2.4, A.e); rochas(o.clone().setY(0.2), 26, { f: 8, cima: 3, t: 0.19 }); lascas(o.clone().setY(0.2), 14, { f: 7, cima: 2.8 }); fx.poeira(o, 26, 6);
      for (let i = 0; i < 9; i++) { const g = i * 0.698, m = V(o.x + Math.sin(g) * 1.35, 0.1, o.z + Math.cos(g) * 1.35); rochas(m, 2, { f: 4.5, dir: V(Math.sin(g), 1.2, Math.cos(g)).normalize(), firme: 0.75, t: 0.2 }); }
    },
    /** A arrancada em quatro apoios da esquiva. */
    disparada(b, tras) { for (const n of ['LeftHand', 'RightHand', 'LeftToeBase', 'RightToeBase']) { const p = osso(b, n); if (p.y < 0.5) { p.y = 0.08; estilhaca(p, 2, ['#a8957f', '#8a7a6a', '#c2ad93'], { f: 3.4, g: 2, t: 0.2, d: 0.6, cima: 1, dir: tras, raio: 0.2 }); } } if (Math.random() < 0.5) rochas(osso(b, 'Hips').setY(0.1), 1, { f: 4, dir: tras, t: 0.1 }); },

    // ---------- Doutor da Peste ----------
    /** Entrou Infecção: o carmim espirra do corte, e uma marca fina fecha em volta de quem levou. */
    infecta(b, ponto, n, cheio) {
      const p = ponto || osso(b, 'Spine2'); estilhaca(p, 6 + 2 * n, [A.e, A.fundo, A.claro], { f: 3.2, g: 8, t: 0.1, d: 0.6, raio: 0.12, cima: 0.8 }); anel(osso(b, 'Spine2'), A.e, 0.95, 0.35, 0.3, { fino: true }); if (!cheio) return;
      const o = osso(b, 'Spine2'); fumo(o, CIMA, 6, { f: 1.2, raio: 0.4 }); clarao(o, A.e, 1); anel(b.raiz.position, A.fundo, 1.6, 0.5, 0.5, { chao: true });
    },
    /** A febre de quem está infectado: névoa escura e gotas que caem, mais a cada carga. */
    febre(b, n, dt) { if (!dt || Math.random() > (0.5 + n) * 1.5 * dt) return; const p = perto(osso(b, Math.random() < 0.6 ? 'Spine2' : 'Head'), 0.3); fumo(p, CIMA, 1, { f: 0.35, r: 0.07 + 0.015 * n, d: 0.8 }); estilhaca(p, 1, [A.e, A.fundo], { f: 0.6, g: 5, t: 0.07, d: 0.5, raio: 0.15, cima: 0.1 }); },
    /** O veneno bate por dentro. */
    espasmo(b, n) { const p = osso(b, 'Spine2'); estilhaca(p, 3 + n, [A.e, A.fundo], { f: 1.8, g: 9, t: 0.09, d: 0.5, raio: 0.25, cima: 0.3 }); },
    /** O reagente espirra da garra no golpe forte. */
    reagente(p, dir) { estilhaca(p, 20, [A.e, A.claro, A.fundo], { f: 7.5, g: 10, t: 0.14, d: 0.6, dir, alonga: 1.4, cima: 0.6 }); fumo(p, dir, 5, { f: 2.6, r: 0.16, d: 0.55, abre: 0.6 }); anel(p, A.e, 0.15, 1.1, 0.3); },
    /** O frasco esmagado na garra: vidro, reagente e a névoa de onde os corvos saem. */
    esmagaFrasco(p, dir) { cacos(p, 16, { f: 4.6, cima: 1.6 }); estilhaca(p, 22, [A.e, A.claro, A.fundo], { f: 5.5, g: 9, t: 0.13, d: 0.6, cima: 1, dir, raio: 0.1 }); fumo(p, dir, 9, { f: 3, r: 0.13, d: 0.55, abre: 0.7, raio: 0.25 }); clarao(p, A.e, 1.3); clarao(p, '#ffffff', 0.5); },
    /** O que as seringas puxaram corre para a garra dele: fios de reagente em arco. `ate()`: a garra. */
    destilado(de, ate, n) {
      const i0 = de.clone(), z = V(), p = V(), tons = A, fios = Array.from({ length: n }, () => ({ v: V().randomDirection().multiplyScalar(acaso(0.5, 1.2)), t: Math.random() * 0.3 }));
      nasce(new T.Group(), 0.6, (k, dt) => { if (!dt) return; const era = A; A = tons; ate(z); for (const e of fios) { const s = suave((k - e.t) / 0.65); if (s <= 0 || s >= 1) continue; p.lerpVectors(i0, z, s).addScaledVector(e.v, Math.sin(s * Math.PI)); estilhaca(p, 1, [A.e, A.claro], { f: 0.2, g: 0.6, t: 0.11, d: 0.22, raio: 0.02 }); } A = era; }, () => { ate(z); clarao(z, tons.e, 0.8); });
    },
    /** Destilação Rubra, do bando ao estouro. `o`: o estado em `passoConsulta` (tempo em quadros); `de`: a garra; `em()`: o peito do rival; `vivo()`: a operação ainda corre. Os corvos vão em espiral, rodam em volta de quem pegaram, e as seringas entram em leque por cima, uma a uma, e se enchem. */
    consulta(o, de, em, dir, vivo) {
      const N = 18, tons = A, u = estado(A.e, { topo: 9 }), us = estado(A.e, { topo: 9 }), uv = estado(A.e, { topo: 9 }), g = new T.Group(), C = fx.bandoDeCorvos(N, u), l = V(dir.z, 0, -dir.x), P = pecasDaSeringa(A), M = cel(us, { dupla: false }), Mt = contorno(us, 0.012), Mv = new T.MeshBasicMaterial({ color: VIDRO[0], transparent: true, opacity: 0.28, depthWrite: false }), Ms = cel(uv, { dupla: false }), i0 = de.clone(), alvo = em(), p = V(), eixo = V(), T0 = o.chega;
      u.uBanho.value = 0.3; us.uBanho.value = 0.3; uv.uBanho.value = 0.9; g.add(C.g);
      const S = Array.from({ length: o.n }, (_, i) => { const s = new T.Group(), e = new T.Mesh(P.embolo, M), r = new T.Mesh(P.soro, Ms), ang = (o.n > 1 ? (i % 2 ? 1 : -1) * (o.n % 2 && i === o.n - 1 ? 0 : 0.42 + 0.36 * Math.floor(i / 2)) : 0); s.add(new T.Mesh(P.corpo, M), new T.Mesh(P.corpo, Mt), e, r, new T.Mesh(P.vidro, Mv)); s.visible = false; s.traverse((m) => { if (m.isMesh) m.userData.proprio = true; }); g.add(s); return { s, e, r, ang, ao: (i % 3 - 1) * 0.16, cheia: 0, p: V() }; });
      let some = 0, foi = 0, relogio = 0, falta = 0;
      nasce(g, 4, (_, dt) => {
        const era = A; A = tons; relogio += dt; const q = o.t, corre = vivo(), solta = o.largou || !corre; if (!solta || !foi) alvo.lerp(em(), dt ? 1 - Math.exp(-18 * dt) : 1); if (solta) { foi = Math.min(1, foi + dt / 0.6); some = suave((foi - 0.35) / 0.65); }
        const v = limita(q / T0), gira = o.pego ? limita((q - T0) / 14) : 0;
        for (let i = 0; i < N; i++) {
          const h = i / N, s = limita(v * 1.25 - 0.25 * h), a = h * Math.PI * 2 * 3 + relogio * (o.pego ? 6.5 : 9), R = o.pego ? 0.5 + 0.75 * gira + 0.22 * Math.sin(i * 2.4) : 0.16 + 0.62 * Math.sin(s * Math.PI);
          if (o.pego) p.set(alvo.x + Math.sin(a) * R, Math.max(0.15, alvo.y - 0.85 + 0.7 * (i % 4) / 3 * gira + 0.12 * Math.sin(relogio * 5 + i)), alvo.z + Math.cos(a) * R); else p.lerpVectors(i0, alvo, s).addScaledVector(l, Math.cos(a) * R).add(b2.set(0, Math.sin(a) * R * 0.7, 0));
          if (foi) p.addScaledVector(b2.set(Math.sin(a), 0.7 + 0.5 * h, Math.cos(a)), 5 * foi * (0.7 + 0.6 * h));
          C.poe(i, p, o.pego || foi ? a + Math.PI / 2 : Math.atan2(dir.x, dir.z), (0.5 + 0.22 * Math.abs(Math.sin(i * 3.7))) * limita(q / 5 - h * 0.8) * (1 - some), relogio * 5 + i * 0.37, o.pego ? -0.5 : 0.4 * Math.cos(a), foi ? -0.4 : 0.05);
          if (dt && !foi && Math.random() < 0.12) estilhaca(p, 1, [A.e, A.fundo], { f: 0.5, g: 2, t: 0.055, d: 0.35, raio: 0.05 });
        } C.pronto(); u.uSome.value = some;
        S.forEach((z, i) => {
          const entra = T0 + o.monta + i * o.ritmo, k = o.pego ? suave((q - entra + 15) / 9) : 0; if (k <= 0 || foi > 0) { if (z.s.visible && o.estourou) { cacos(z.p, 9, { f: 5 }); estilhaca(z.p, 8, [A.e, A.claro], { f: 5.5, g: 8, t: 0.12, d: 0.5 }); } z.s.visible = false; return; }
          const crava = limita((q - entra + 3) / 3), recua = suave((q - entra + 8) / 5) * (1 - crava), depois = q - entra, D = 1.9 + 0.35 * recua - 1.02 * crava * crava + 0.9 * (1 - k) + (depois > 0 ? 0.05 * Math.exp(-depois * 0.2) * Math.sin(depois * 1.6) : 0);
          eixo.set(0, Math.cos(z.ang), 0).addScaledVector(l, Math.sin(z.ang)).addScaledVector(dir, z.ao); eixo.normalize(); z.p.copy(alvo).addScaledVector(eixo, D); z.s.visible = true; z.s.position.copy(z.p); z.s.quaternion.setFromUnitVectors(CIMA, b2.copy(eixo).negate()); z.s.scale.setScalar(2.9 * k);
          z.cheia = suave(depois / 11); const n = Math.max(0.004, 0.176 * z.cheia); z.r.position.y = 0.088 - n; z.r.scale.y = n; z.e.position.y = 0.088 - n - 0.004; if (dt && depois > 0 && depois < 9) estilhaca(perto(alvo, 0.12), 1, [A.e, A.fundo], { f: 2, g: 6, t: 0.08, d: 0.4, raio: 0.08, dir: eixo.clone() });
        }); uv.uBanho.value = 0.75 + 0.25 * Math.sin(relogio * 14);
        falta -= dt; if (dt && falta <= 0 && !foi) { falta = 0.05; if (o.pego) { const a = Math.random() * 6.28; fumo(V(alvo.x + Math.sin(a) * 0.8, 0.15, alvo.z + Math.cos(a) * 0.8), CIMA, 1, { f: 1.6, r: 0.12, d: 0.6, abre: 0.4, sobe: 1.6 }); } else fumo(p, dir, 1, { f: 1, r: 0.14, d: 0.4 }); }
        g.visible = foi < 1; A = era;
      });
    },
    /** A Infecção estoura: a pressão sai de dentro para fora. `k`: de 0 a 1, conforme as cargas. */
    estouraFebre(p, k) {
      const o = V(p.x, p.y + 1.05, p.z), n = 1 + k; clarao(o, A.e, 1.5 * n); clarao(o, '#ffffff', 0.6 * n); anel(o, A.alvo, 0.2, 0.7 * n, 0.26, { fino: true, lados: 40 }); anel(V(p.x, 0, p.z), A.e, 0.4, 1.3 * n, 0.42, { chao: true, lados: 40, fino: true }); estilhaca(o, 26 * n, [A.e, A.claro, A.fundo], { f: 9, g: 8, t: 0.18, d: 0.6, alonga: 1.6, raio: 0.25 });
      for (let i = 0; i < 8; i++) { d.set(Math.sin(i * 0.785), acaso(0, 0.6), Math.cos(i * 0.785)); fumo(o, d, 2, { f: 3.6, r: 0.14, d: 0.6, abre: 0.4, raio: 0.2 }); } racha(V(p.x, 0, p.z), 1.3 * n, A.e); estilhaca(o, 10 * n, [A.e, A.fundo], { f: 5, g: 12, t: 0.24, d: 0.8, cima: 2.4, raio: 0.3 });
    },
    /** A seringa: vidro com o reagente, aros de osso, êmbolo e agulha. Vai na mão do cinto, a esquerda; `rumo()` dá para onde a agulha aponta (ou null: segue o antebraço), `cheia()` quanto ainda tem dentro. */
    seringa(b, dur, rumo, cheia) {
      const u = estado(A.e, { topo: 9 }), uv = estado(A.e, { topo: 9 }), o = new T.Group(), { corpo, embolo, soro, vidro } = pecasDaSeringa(A);
      const M = cel(u, { dupla: false }), tr = new T.Mesh(corpo, contorno(u, 0.008)), v = new T.Mesh(vidro, new T.MeshBasicMaterial({ color: VIDRO[0], transparent: true, opacity: 0.26, depthWrite: false })), e = new T.Mesh(embolo, M), s = new T.Mesh(soro, cel(uv, { dupla: false })); uv.uBanho.value = 0.8; o.add(new T.Mesh(corpo, M), tr, s, e, v); o.scale.setScalar(1.45); const q = new T.Quaternion(), r = V();
      nasce(o, dur, () => { const m = osso(b, 'LeftHand'), c = osso(b, 'LeftForeArm'), a = rumo(); r.copy(a || m).sub(a ? m : c).normalize(); q.setFromUnitVectors(CIMA, r); o.quaternion.slerp(q, 0.55); o.position.copy(m).addScaledVector(r, 0.08); const k = cheia(); s.position.y = 0.088 - 0.176 * k; s.scale.y = Math.max(0.001, 0.176 * k); e.position.y = 0.088 - 0.176 * k - 0.004; });
    },
    /** A dose entrando: da seringa para o pescoço dele, e dali para o corpo inteiro. */
    dose(b, alvo) { const p = osso(alvo, 'Neck'); estilhaca(perto(p, 0.1), 1, [A.e, A.fundo], { f: 1.2, g: 2, t: 0.07, d: 0.45, raio: 0.1 }); estilhaca(perto(osso(alvo, 'Spine2'), 0.2), 1, [A.e, A.fundo], { f: 1, g: -2, t: 0.08, d: 0.5, raio: 0.25 }); },
    /** Névoa de Bico: a fumaça que ele solta e em que some, com faíscas carmim. */
    bico(p, dir, n = 3) { fumo(V(p.x, p.y + 0.85, p.z), dir, n * 2, { f: 1.5, r: 0.17, d: 0.55, raio: 0.7, sobe: 0.7 }); estilhaca(V(p.x, p.y + 0.9, p.z), 2, [A.e, A.claro], { f: 1.8, g: -1, t: 0.06, d: 0.5, raio: 0.6, dir }); },
    /** Volta de dentro da fumaça. */
    refazBico(b) { const p = osso(b, 'Spine2'); fumo(p, CIMA, 7, { f: 2, raio: 0.4, r: 0.2, d: 0.6 }); estilhaca(p, 14, A.l, { f: 5, g: 1, t: 0.08, d: 0.4, raio: 0.4 }); anel(p, A.e, 1.2, 0.3, 0.26, { fino: true }); },
    /** O pulso das lentes e a névoa dos frascos do cinto. */
    clinica(b, dt, k) { if (!dt) return; if (Math.random() < 1.6 * dt * (1 + 3 * k)) fumo(osso(b, Math.random() < 0.5 ? 'LeftFrasco' : 'RightFrasco'), CIMA, 1, { f: 0.2, r: 0.05 + 0.03 * k, d: 0.7 }); if (k > 0.2 && Math.random() < 5 * dt * k) estilhaca(perto(osso(b, 'Head').add(V(0, 0.1, 0)), 0.12), 1, A.l, { f: 0.4, g: -1, t: 0.04, d: 0.4, raio: 0.05 }); },
    /** Rastro das garras no corte: três fios de carmim. */
    garras(b, dir) { const p = osso(b, 'RightHand').addScaledVector(dir, 0.3); estilhaca(p, 2, [A.e, A.claro], { f: 1.4, g: 4, t: 0.07, d: 0.35, raio: 0.14, alonga: 1.4 }); },

    // ---------- Arauto da Tempestade ----------
    arcoDaBobina: arco,
    /** Entrou carga: um segmento por braço, do pulso ao cotovelo; na terceira o arco violeta liga as bobinas ao punho e o núcleo das costas pulsa. */
    capacita(b, n) {
      for (const l of ['Left', 'Right']) for (let i = 0; i < n; i++) { const p = manopla(b, l, 0.85 - 0.3 * i); arco(p, perto(p, 0.34), { larg: 0.05, dur: 0.2 }); estilhaca(p, 3, [A.alvo, ...COBRE], { f: 3.4, g: 5, t: 0.06, d: 0.35, alonga: 1.6 }); }
      if (n < 3) return; const g = osso(b, 'Gerador'); clarao(g, A.par, 1.2); anel(g, A.e, 0.2, 1.3, 0.36); for (const l of ['Left', 'Right']) arco(g, manopla(b, l, 1), { larg: 0.09, dur: 0.3, ramos: 1 }); anel(b.raiz.position, A.e, 0.4, 2.1, 0.45, { chao: true });
    },
    /** As bobinas em repouso: faíscas de cobre; com a reserva cheia, o arco violeta não para. */
    bobinas(b, n, dt) {
      if (!dt) return; if (Math.random() < (0.4 + 3.2 * n) * dt) { const l = Math.random() < 0.5 ? 'Left' : 'Right', i = Math.floor(Math.random() * Math.max(1, n)), p = manopla(b, l, 0.85 - 0.3 * i); arco(perto(p, 0.08), perto(p, 0.26), { larg: 0.024 + 0.008 * n, dur: 0.12 }); }
      if (n > 2 && Math.random() < 5 * dt) { const l = Math.random() < 0.5 ? 'Left' : 'Right'; fx.raio(manopla(b, l, 0.2), manopla(b, l, 1.08), { cores: [A.par, A.claro], miolo: A.alvo, larg: 0.038, dur: 0.14, torto: 0.3 }); }
      if (n > 2 && Math.random() < 2.4 * dt) { const g = osso(b, 'Gerador'); arco(perto(g, 0.12), perto(g, 0.36), { larg: 0.034, dur: 0.14 }); }
    },
    /** Preparação do Curto-Circuito: a carga desce das costas para o punho direito. */
    escorva(b, n) { const g = osso(b, 'Gerador'), m = manopla(b, 'Right', 1.05); arco(g, m, { larg: 0.05 + 0.015 * n, dur: 0.18, ramos: n > 1 ? 1 : 0 }); anel(m, A.e, 0.7, 0.12, 0.16, { fino: true }); },
    /** O avanço: ele deixa a imagem para trás e o chão risca. */
    corre(b, n) { const p = V(b.raiz.position.x, 0.06, b.raiz.position.z); arco(perto(p, 0.3).setY(0.06), perto(p, 0.9).setY(0.06), { larg: 0.05, dur: 0.2, chao: true }); estilhaca(osso(b, 'Hips'), 2, [A.e, A.par, ...COBRE], { f: 1.6, g: 1, d: 0.34, t: 0.09, raio: 0.4 }); if (n && Math.random() < 0.6) arco(manopla(b, 'Right', 1), perto(manopla(b, 'Right', 0.2), 0.3), { larg: 0.05, dur: 0.14 }); },
    /** O soco que descarrega: 0 cargas é um estalo; com 3 o clarão engole o punho e o raio atravessa o corpo. */
    curto(b, p, dir, n, pegou) {
      clarao(p, A.e, 0.9 + 0.45 * n); clarao(p, '#ffffff', 0.4 + 0.2 * n); anel(p, A.e, 0.2, 1 + 0.4 * n, 0.32); if (n) anel(p, A.par, 0.15, 0.8 + 0.35 * n, 0.26, { fino: true, lados: 8 });
      for (let i = 0; i < 2 + 2 * n; i++) arco(p, p.clone().addScaledVector(dir.clone().multiplyScalar(1.1).add(V().randomDirection().multiplyScalar(0.7)).normalize(), acaso(0.8, 1.2) * (1 + 0.45 * n)), { larg: 0.05 + 0.018 * n, dur: 0.24, ramos: n > 1 ? 1 : 0 }); estilhaca(p, 10 + 8 * n, [A.alvo, A.claro, ...COBRE], { f: 9 + n, t: 0.1, dir, d: 0.42, g: 7, alonga: 2 });
      if (n > 1) { for (const l of ['Left', 'Right']) arco(manopla(b, l, 0.2), manopla(b, l, 1), { larg: 0.06, dur: 0.24 }); } if (n > 2) { fx.escurece(0.34, 0.16); const g = osso(b, 'Gerador'); clarao(g, A.par, 1.5); arco(g, p, { larg: 0.12, dur: 0.3, ramos: 2 }); if (pegou) arco(p, V(p.x + dir.x * 3.4, acaso(0.2, 0.9), p.z + dir.z * 3.4), { larg: 0.14, dur: 0.3, ramos: 3 }); racha(V(p.x, 0, p.z), 1.5, A.e); }
    },
    /** Descarga Suprema: a palma no peito, e tudo passa por dentro dele. */
    suprema(b, alvo, p, dir) { fx.escurece(0.4, 0.2); clarao(p, A.par, 2); clarao(p, '#ffffff', 0.9); anel(p, A.e, 0.2, 1.9, 0.4); for (const n of ['Head', 'Hips', 'LeftArm', 'RightArm', 'LeftLeg', 'RightLeg']) arco(p, osso(alvo, n), { larg: 0.075, dur: 0.28, ramos: 1 }); for (let i = 0; i < 4; i++) arco(p, p.clone().addScaledVector(dir, acaso(1.4, 2.6)).add(V().randomDirection().multiplyScalar(0.7)), { larg: 0.07, dur: 0.24 }); estilhaca(p, 26, [A.alvo, A.claro, ...COBRE], { f: 10, t: 0.12, dir, d: 0.5, g: 6, alonga: 2 }); },
    /** A corrente segurando o corpo dele enquanto a palma procura o peito. */
    prende_(b, alvo) { arco(manopla(b, 'Left', 1), perto(osso(alvo, 'Spine2'), 0.3), { larg: 0.04, dur: 0.12 }); if (Math.random() < 0.5) arco(perto(osso(alvo, 'Spine2'), 0.3), perto(osso(alvo, 'Spine'), 0.4), { larg: 0.03, dur: 0.12 }); },
    /** Intercepta: o golpe morre na manopla e a corrente volta por ele. */
    intercepta(p, dir, alvo) { clarao(p, A.alvo, 1.1); anel(p, A.e, 0.2, 1.3, 0.3); for (let i = 0; i < 3; i++) arco(p, perto(osso(alvo, ['RightForeArm', 'Spine2', 'LeftForeArm'][i]), 0.12), { larg: 0.06, dur: 0.24, ramos: 1 }); estilhaca(p, 12, [A.alvo, ...COBRE], { f: 7, dir, t: 0.09, d: 0.35, alonga: 2 }); },
  };
}
