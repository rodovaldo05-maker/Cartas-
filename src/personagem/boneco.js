// Boneco: monta o personagem a partir das peças do GLB e anima o esqueleto.
// O movimento é todo calculado: as poses de cada lutador ficam em animacoes/, e o motor (motor.js) resolve as juntas no corpo dele.
import * as T from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as clonar } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { medir, construir, corDe, materiaDe, naPerna } from './enfeites/montagem.js';
import { aperta } from './enfeites/kaelen-cabelo.js';
import { tinta, halo, TINTA, TRACO_CABELO, TRACO_CABELO_ESCURO, TRACO_FINO, TRACO_FORTE, PINTURAS, ACABAMENTOS, COR_PINTURA } from './materiais.js';
import { Fogueira, medeChama, espalha } from './labaredas.js';
import { Esqueleto, Emenda, Molas, Pes, RESOLVIDOS, I, N, ehBaixo, le, formaEm, passada, planeio } from './motor.js';
import { FORMAS, VIDA, PRESSA, FASE } from './maos.js';
import { Terno } from './terno.js';
import { Estopa } from './estopa.js';
import { Vivos3 } from './tres.js';

const RAD = Math.PI / 180;
const Q = (x = 0, y = 0, z = 0, ordem = 'XYZ') => new T.Quaternion().setFromEuler(new T.Euler(x * RAD, y * RAD, z * RAD, ordem));
const limita = T.MathUtils.clamp, mistura = T.MathUtils.lerp, suave = (x) => { x = limita(x, 0, 1); return x * x * (3 - 2 * x); };
const LENTE = new T.Color().setRGB(1, 0.5, 0.35); // as lentes do Don Cronos são mais vermelhas que os fragmentos
const PARA_BAIXO = new T.Vector3(0, -1, 0), mg = new T.Matrix4(), mi = new T.Matrix4(), qe = new T.Quaternion();
const EIXO_Y = new T.Vector3(0, 1, 0), EIXO_Z = new T.Vector3(0, 0, 1);

/** Partes do corpo que somem debaixo de uma máscara ou de um elmo. */
const SOLTA = /^(cara|pelame|crista)$/;
export async function carregarModelo(buffer) {
  const g = await new GLTFLoader().parseAsync(buffer, ''), catalogo = {}, malhas = [], corpo = [];
  g.scene.updateMatrixWorld(true);
  g.scene.traverse((o) => { const u = o.userData; if (u.slot) { (catalogo[u.slot] ??= []).push(u); if (u.slot === 'corpo') corpo.push(o); } if (o.isSkinnedMesh) malhas.push(o); });
  for (const m of malhas) prepara(m.geometry, g.scene.userData.imperio, g.scene.userData.magma);
  let fogo = null; if (g.scene.userData.magma === true) { // para onde cada chama sobe: no cabelo é o alto; no braço, o alto da pose da folha, contado no braço esticado em que o corpo foi montado
    const P = g.scene.userData.pose, sobe = (n) => { const q = new T.Quaternion(), L = []; for (let o = g.scene.getObjectByName('mixamorig' + n); o; o = o.parent) { const k = P[o.name.replace(/^mixamorig:?/, '')]; if (k) L.unshift(k); } for (const k of L) q.multiply(new T.Quaternion(...k)); return EIXO_Y.clone().applyQuaternion(q.invert()); };
    fogo = { ForeArm: sobe('RightForeArm'), Hand: sobe('LeftHand'), pontos: [] };
    for (const m of malhas) { let n = m; while (!n.userData.slot) n = n.parent; const s = n.userData.slot; if (/^(crista|labaredas)$/.test(s)) fogo.pontos.push(...medeChama(m.geometry, m.skeleton.bones, s === 'crista' ? [{ de: /./, cima: EIXO_Y }] : [{ de: /^RightFogo/, cima: fogo.ForeArm }, { de: /^LeftFogo/, cima: fogo.Hand }]).map((l) => ({ s, l }))); }
  }
  if (g.scene.userData.magma === 'eclipse') { fogo = { pontos: [] }; for (const m of malhas) { let n = m; while (!n.userData.slot) n = n.parent; if (n.userData.slot === 'coroa') fogo.pontos.push(...medeChama(m.geometry, m.skeleton.bones, [{ de: /./, cima: EIXO_Y }]).flat()); } }
  // as 15 peças do corpo viram uma malha só no jogo: menos trabalho para o celular. `rosto` guarda a zona de cor: 0 placas, 1 rosto, 2 juntas
  const { pose, garra, rodas, bocas, patina, polido, fosco, fio, pelo, imperio, lanca, kits, magma, charuto } = g.scene.userData;
  const pele = malhas.filter((m) => corpo.some((n) => { let q = m; while (q && q !== n) q = q.parent; return q; }));
  for (const m of pele) { let n = m; while (!n.userData.slot) n = n.parent; const G = m.geometry, N = G.attributes.normal, P = G.attributes.position, rosto = new Float32Array(N.count).fill({ junta: 2, sombra: 3 }[m.material.name] || 0); if (n.userData.opcao === 'cabeca' && !pose) for (let i = 0; i < N.count; i++) rosto[i] = P.getZ(i) > 0.12 && Math.abs(P.getX(i)) < 0.15 ? 1 : 0; G.setAttribute('rosto', new T.BufferAttribute(rosto, 1)); }
  const pai = corpo[0].parent, dona = (m) => { let n = m; while (!n.userData.slot) n = n.parent; return n.userData.alma; }; // o Arauto das Sombras traz três corpos no mesmo esqueleto, um por alma
  for (const alma of new Set(pele.map(dona))) { const l = pele.filter((m) => dona(m) === alma), tudo = new T.SkinnedMesh(mergeGeometries(l.map((m) => m.geometry)), l[0].material); tudo.name = 'corpo_inteiro' + (alma || ''); tudo.userData = { slot: 'corpo', opcao: 'inteiro', rotulo: 'Corpo', alma }; pai.add(tudo); tudo.bind(l[0].skeleton, l[0].bindMatrix); } corpo.forEach((n) => n.removeFromParent());
  const peles = []; g.scene.traverse((o) => { if (o.isSkinnedMesh) peles.push(o); }); meiasJuntas(peles);
  return { cena: g.scene, clipe: g.animations[0], catalogo, pose, garra, rodas, bocas, patina, polido, fosco, fio, pelo, imperio, lanca, kits, magma, casca: g.scene.userData.casca, charuto, fogo };
}
/** Meias-juntas: um osso a mais em cada dobra do corpo, que gira metade do ângulo (`dobraMeias`). O ponto da malha que se dividia entre os dois ossos da junta passa a seguir o do meio: o cotovelo dobrado não murcha,
 *  a joelheira aponta para onde o joelho aponta e a torção do braço sobe em degraus, do cotovelo à mão. Cada dobra: [de cima, de baixo, para onde o de baixo aponta]. */
const DOBRAS = [['Shoulder', 'Arm', 'ForeArm'], ['Arm', 'ForeArm', 'Hand'], ['ForeArm', 'Hand', 'HandMiddle1'], ['Hips', 'UpLeg', 'Leg'], ['UpLeg', 'Leg', 'Foot'], ['Leg', 'Foot', 'ToeBase']];
function meiasJuntas(peles) {
  const juntas = [], limpo = (o) => o.name.replace(/^mixamorig:?/, ''), B = peles[0].skeleton.bones, nomes = B.map(limpo), cima = new Uint16Array(256), baixo = new Uint16Array(256); // `cima` e `baixo`: em que dobras (um bit cada) o osso entra, e de que lado
  const copia = (a, Tipo) => { const l = new Tipo(a.count * 4); for (let i = 0; i < l.length; i++) l[i] = a.getComponent(i >> 2, i & 3); return l; };
  for (const l of ['Left', 'Right']) for (const [a, b] of DOBRAS) { const ia = nomes.indexOf(a === 'Hips' ? a : l + a), ib = nomes.indexOf(l + b), de = B[ib], o = new T.Bone(), n = juntas.length; o.name = 'Meia' + l + b; o.position.copy(de.position); o.quaternion.copy(de.quaternion); o.scale.copy(de.scale); de.parent.add(o); juntas.push({ o, ia, ib, im: B.length + n }); cima[ia] |= 1 << n; baixo[ib] |= 1 << n; }
  for (const sk of new Set(peles.map((m) => m.skeleton))) { for (const { o, ib } of juntas) { sk.bones.push(o); sk.boneInverses.push(sk.boneInverses[ib].clone()); } sk.init(); }
  for (const g of new Set(peles.map((m) => m.geometry))) {
    // cópias: no arquivo, peças diferentes dividem a mesma lista de pesos. `dono`: o osso que mais mandava em cada ponto antes da mudança; é por ele que o corpo se mede e se parte
    const n = g.attributes.position.count, J = copia(g.attributes.skinIndex, Uint8Array), W = copia(g.attributes.skinWeight, Float32Array), dono = g.userData.dono = new Uint8Array(n); let mudou = false;
    for (let i = 0, k = 0; i < n; i++, k += 4) {
      let q = k, x = 0, y = 0; for (let j = k; j < k + 4; j++) { if (W[j] > W[q]) q = j; if (W[j] > 0) { x |= cima[J[j]]; y |= baixo[J[j]]; } } dono[i] = J[q];
      for (let e = x & y; e; e &= e - 1) { const { ia, ib, im } = juntas[31 - Math.clz32(e & -e)]; let a = -1, b = -1; for (let j = k; j < k + 4; j++) if (W[j] > 0) { if (J[j] === ia) a = j; else if (J[j] === ib) b = j; } if (a < 0 || b < 0) continue; const m = Math.min(W[a], W[b]), some = W[a] <= W[b] ? a : b, fica = some === a ? b : a; W[fica] -= m; J[some] = im; W[some] = 2 * m; mudou = true; }
    }
    if (mudou) g.setAttribute('skinIndex', new T.BufferAttribute(J, 4)).setAttribute('skinWeight', new T.BufferAttribute(W, 4));
  }
}
/** Atributos do traço: `suave` (normal média de cada bloco, para o contorno sair fechado) e `tom` (pequena variação de cor por face). */
export function prepara(g, relevo, magma) { // `relevo`: detalhe miúdo (segundo canal da mistura) leva contorno fino; no corpo pintado o contorno é o da folha, e os dentes quase não têm
  const P = g.attributes.position, N = g.attributes.normal, soma = new Map(), k = (i) => `${Math.round(P.getX(i) * 5e3)},${Math.round(P.getY(i) * 5e3)},${Math.round(P.getZ(i) * 5e3)}`;
  for (let i = 0; i < P.count; i++) { const c = k(i); if (!soma.has(c)) soma.set(c, []); const l = soma.get(c), n = new T.Vector3().fromBufferAttribute(N, i); if (!l.some((q) => q.dot(n) > 0.995)) l.push(n); }
  let quentes = null; if (magma && magma !== true && magma !== 'magma') { quentes = new Set(); for (let i = 0; i < P.count; i++) if (g.attributes._mistura?.getX(i) > 0.12) quentes.add(k(i)); } // olhos e dentes em brasa: a tinta da casca não pode furar o recorte
  const s = new Float32Array(P.count * 3), t = new Float32Array(P.count);
  for (let i = 0; i < P.count; i++) { const n = new T.Vector3(); for (const q of soma.get(k(i))) n.add(q); n.normalize().multiplyScalar(magma && (g.attributes._mistura?.getX(i) > 0.75 || quentes?.has(k(i))) ? 0 : /* fogo não tem contorno a tinta */ relevo === 'terno' ? Math.max(0, 1 - (g.attributes._mistura?.getY(i) || 0) * 1.2) : relevo && g.attributes._mistura?.getY(i) > 0.5 ? 0.3 : !g.attributes._folhak ? 1 : !g.attributes._folhak.getY(i) ? 0.22 : g.attributes._folhak.getY(i) > 0.99 ? 0.62 : 0 /* rosto que abre a boca: sem risco na emenda */).toArray(s, i * 3); const h = Math.sin(N.getX(i) * 91.7 + N.getY(i) * 47.3 + N.getZ(i) * 71.1) * 437.5; t[i] = h - Math.floor(h); }
  g.setAttribute('suave', new T.BufferAttribute(s, 3)); g.setAttribute('tom', new T.BufferAttribute(t, 1));
}

// ---------- gestos ----------
/** Gestos curtos somados à pose, sem interromper o golpe: a ativação de cada passiva. `s(osso, x, y, z)` gira o osso em graus, nos eixos do personagem; `k` vai de 0 a 1. */
const pico = (k, a, b, c) => (k < a ? k / a : k < b ? 1 : Math.max(0, 1 - (k - b) / (c - b)));
const GESTOS = {
  couraca: { dur: 12 / 60, f(k, s, b) { const q = pico(k, 0.16, 0.3, 1); s('Spine1', -4 * q, 0, 0); s('Head', 9 * q, 0, 0); b.incha = Math.max(b.incha, 0.06 * pico(k, 0.3, 0.55, 1)); } }, // ombros e braços crescem 6%
  haste: { dur: 18 / 60, f(k, s, b) { const q = pico(k, 0.25, 0.4, 1); s('Spine1', -5 * q, 0, 0); s('Head', 8 * q, 0, 0); b.incha = Math.max(b.incha, 0.05 * pico(k, 0.3, 0.55, 1)); } }, // enche o peito e aperta a haste
  escudo: { dur: 16 / 60, f(k, s) { const q = pico(k, 0.28, 0.34, 0.8); s('RightArm', 0, -26 * q, 0); s('RightForeArm', 0, 24 * q, 0); s('Spine1', 2 * q, -5 * q, 0); } }, // bate o punho na parte de dentro do escudo
  navalha: { dur: 26 / 60, f(k, s) { s('Head', 0, 0, 10 * pico(k, 0.18, 0.6, 1)); } }, // o capacete inclina para o lado
  descarga: { dur: 22 / 60, f(k, s, b) { const q = pico(k, 0.2, 0.5, 1), t = Math.sin(k * 90) * q; s('LeftShoulder', 0, 0, 9 * q); s('RightShoulder', 0, 0, -9 * q); s('Spine2', -5 * q, 0, 1.6 * t); s('Head', -8 * q, 0, 2 * t); b.incha = Math.max(b.incha, 0.05 * q); } }, // as três cargas entram de uma vez: ele enche o peito e treme
  troca: { dur: 20 / 60, f(k, s, b) { const q = pico(k, 0.22, 0.45, 1); s('Head', -11 * q, 0, 0); s('Spine2', -5 * q, 0, 0); s('LeftShoulder', 0, 0, 8 * q); s('RightShoulder', 0, 0, -8 * q); b.incha = Math.max(b.incha, 0.035 * q); } }, // ergue a cabeça e abre os ombros: a sombra troca de forma
  // Arauto das Sombras: cada alma acorda com o tique dela. O Fluxo solta o ar e baixa os ombros; o Impacto estala o pescoço e enche o peito; a Sombra vira a cabeça num ângulo seco, e de novo
  tiqueFluxo: { dur: 26 / 60, f(k, s) { const q = pico(k, 0.3, 0.5, 1); s('Head', 9 * q, 0, 0); s('Spine2', 4 * q, 0, 0); s('LeftShoulder', 0, 0, -9 * q); s('RightShoulder', 0, 0, 9 * q); } },
  tiqueImpacto: { dur: 24 / 60, f(k, s, b) { const q = pico(k, 0.14, 0.42, 0.7), p = pico(k, 0.55, 0.75, 1); s('Head', 0, 6 * q, 24 * q - 10 * p); s('Neck', 0, 0, 7 * q); s('LeftShoulder', 0, 0, 10 * p); s('RightShoulder', 0, 0, -10 * p); b.incha = Math.max(b.incha, 0.05 * p); } },
  tiqueSombra: { dur: 20 / 60, f(k, s) { const q = k < 0.45 ? 1 : k < 0.9 ? -0.8 : 0; s('Head', -4 * Math.abs(q), 14 * q, 24 * q); } },
  alivio: { dur: 14 / 60, f(k, s) { const q = Math.sin(Math.min(1, k * 1.4) * Math.PI); s('LeftShoulder', 0, 0, 7 * q); s('RightShoulder', 0, 0, -7 * q); s('Spine2', -3 * q, 0, 0); } }, // tranco de alívio da caldeira
  uivo: { dur: 26 / 60, f(k, s, b) { const q = pico(k, 0.2, 0.55, 1), t = k < 0.7 ? Math.sin(k * 70) * (0.7 - k) : 0; s('Head', -26 * q, 0, 2 * t); s('Neck', -10 * q, 0, 0); s('Spine2', -7 * q, 0, 3 * t); s('LeftShoulder', 0, 0, 13 * q); s('RightShoulder', 0, 0, -13 * q); b.abreBoca = Math.max(b.abreBoca, 38 * q); b.ourica = Math.max(b.ourica, q); b.lobo?.corrente.sacode(5 * q); } }, // Frenesi cheio: joga a cabeça para trás com um tranco dos ombros, e a corrente treme
  rosna: { dur: 16 / 60, f(k, s, b) { const q = pico(k, 0.25, 0.6, 1); s('Head', 5 * q, 0, Math.sin(k * 60) * 1.6 * q); b.abreBoca = Math.max(b.abreBoca, 18 * q); b.ourica = Math.max(b.ourica, q); } }, // arreganha os dentes antes do bote
  aba: { dur: 24 / 60, f(k, s, b) { const q = pico(k, 0.25, 0.6, 1); s('Head', 7 * q, 0, 0); if (b.terno) b.terno.aba = q; } }, // baixa a aba do chapéu sobre as lentes
  ruptura: { dur: 14 / 60, f(k, s) { const q = (1 - k) * Math.sin(k * 40); s('RightHand', 0, 9 * q, 7 * q); s('RightForeArm', 0, 3 * q, 0); } }, // a garra vibra
};

/** Quanto dura cada voz, em segundos, e quanto ela abre a boca, em graus. */
const VOZES = { golpe: [0.14, 13], forte: [0.26, 24], dor: [0.24, 20], cai: [0.6, 28], grito: [0.9, 30] };

/** Onde o pulso fica, em metros a partir da bacia, com a mão no bolso (Vael). */
const BOLSO = [0.235, -0.02, 0.07];

export class Boneco {
  constructor(modelo, visual, acoes) {
    this.modelo = modelo; this.armadura = 0;
    this.raiz = new T.Group();       // posição e direção no mundo
    this.corpo = clonar(modelo.cena); // ajustes de altura e queda
    this.raiz.add(this.corpo);
    this.pecas = {}; this.brilho = 0; this.carga = 0; this.alma = 0; // `alma`: qual dos três corpos do Arauto das Sombras está à mostra
    this.cor = { frio: { value: new T.Color(0.3, 0.52, 0.66) }, quente: { value: new T.Color(1, 0.74, 0.46) }, rosto: { value: new T.Color() }, sombra: { value: new T.Color(0.02, 0.2, 0.3) }, energia: { value: new T.Color('#35e0ff') }, forca: { value: 1 }, junta: { value: new T.Color('#9a5f46') }, pano: { value: new T.Color('#7a1a24') }, carne: { value: new T.Color('#d39a78') }, aco: modelo.imperio === 'aco', aceso: { value: 0 }, acende: { value: new T.Color('#46e4ff') }, acendeK: { value: 0 }, onda: { value: -1 }, chama: { value: new T.Vector4() }, breu: { value: 0 }, corpo: modelo.magma ? (modelo.magma === true ? 'magma' : modelo.magma) : modelo.patina ? 'latao' : modelo.polido ? 'lamina' : modelo.fosco ? 'aco' : modelo.garra ? 'quitina' : modelo.pelo ? 'pelo' : modelo.imperio ? (modelo.imperio === 'terno' ? 'terno' : 'imperio') : modelo.pose ? 'pedra' : 'madeira', padrao: { value: 0 }, tinta2: { value: new T.Color(COR_PINTURA) }, acabado: { value: 0 }, pressao: { value: 0 } };
    const malhas = [];
    this.corpo.traverse((o) => { if (o.isSkinnedMesh) malhas.push(o); });
    this.corpoInteiro = malhas.find((m) => m.userData.slot === 'corpo'); const esqueleto = this.esqueleto = this.corpoInteiro.skeleton;
    for (const m of malhas) {
      m.bind(esqueleto, m.bindMatrix); // um esqueleto só para todas as peças
      let no = m; while (!no.userData.slot) no = no.parent;
      const { slot, opcao } = no.userData, zona = m.material.name, padrao = m.material.color.clone();
      const filha = (mat, ordem = 0) => { const c = new T.SkinnedMesh(m.geometry, mat); c.frustumCulled = false; c.renderOrder = ordem; c.bind(esqueleto, m.bindMatrix); m.add(c); return c; };
      m.frustumCulled = false;
      if (slot === 'fendas') { m.material = new T.MeshBasicMaterial({ fog: false }); filha(halo(this.cor, modelo.lanca?.mao || modelo.kits ? '.0035' : modelo.patina || modelo.imperio ? '.009' : '.02'), 2); }
      else if (zona === 'tinta') m.material = TINTA;
      else { m.material = this.pecas[slot]?.[opcao]?.zonas[zona]?.mat || tinta(m, zona, this.cor); if (!m.geometry.attributes.chama) { m.castShadow = m.receiveShadow = true; filha(slot === 'cabelo' && { vael: TRACO_CABELO, kaelen: TRACO_CABELO_ESCURO }[modelo.magma] || TRACO_FINO); filha(TRACO_FORTE); } } // fogo não faz sombra nem tem contorno a tinta
      const peca = ((this.pecas[slot] ??= {})[opcao] ??= { nos: [], zonas: {}, info: no.userData });
      peca.nos.push(no); peca.zonas[zona] = { mat: m.material, padrao };
    }
    const folha = modelo.pose && { dur: Infinity, folha: Object.fromEntries(Object.entries(modelo.pose).map(([n, q]) => [n, new T.Quaternion(...q)])) }; // parado no menu: a pose da folha de referência
    this.formas = acoes.formas || null; this.posturas = (acoes.posturas || [acoes]).map((a) => (folha && !a.pose?.propria ? { ...a, pose: folha } : a)); this.postura = this.armado = 0; this.acoes = this.posturas[0]; // quem troca de arma no meio da luta tem um conjunto de ações por postura
    // ossos: guarda a pose T e as conversões para girar cada osso nos eixos do personagem
    this.ossos = {}; this.corpo.updateMatrixWorld(true);
    this.corpo.traverse((o) => {
      if (!/^(mixamorig|Pano[FT]|(Lanca|Bainha|Sageo|Chapeu|Gravata|Charuto|LeftPistao|RightPistao)$)/.test(o.name)) return;
      const n = o.name.replace(/^mixamorig:?/, ''), pai = o.parent.getWorldQuaternion(new T.Quaternion());
      this.ossos[n] = { o, pre: pai.clone().invert(), pos: pai.multiply(o.quaternion), alvo: /^mixamorig/.test(o.name) ? new T.Quaternion() : o.quaternion.clone(), aberto: o.quaternion.clone() };
    });
    this.lista = Object.entries(this.ossos); this.pressao = 0;
    this.meias = ['Left', 'Right'].flatMap((l) => DOBRAS.map(([, b, c]) => { const o = this.corpo.getObjectByName('Meia' + l + b), de = this.ossos[l + b], ate = this.ossos[l + c].o; return { o, de: de.o, aberto: de.aberto, volta: de.aberto.clone().invert(), eixo: ate.position.clone().normalize().applyQuaternion(de.aberto) }; }));
    this.rodas = Object.entries(modelo.rodas || {}).map(([n, [x, y, z, v]]) => { const o = this.corpo.getObjectByName(n); return { o, eixo: new T.Vector3(x, y, z), v, a: Math.random() * 6, aberto: o.quaternion.clone() }; }); this.giroRodas = 0; // engrenagens das juntas
    const agulha = this.corpo.getObjectByName('Ponteiro'); this.agulha = agulha && { o: agulha, aberto: agulha.quaternion.clone() };
    this.sk = new Esqueleto(Object.fromEntries(['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', ...['Left', 'Right'].flatMap((l) => ['Shoulder', 'Arm', 'ForeArm', 'Hand', 'UpLeg', 'Leg', 'Foot', 'ToeBase'].map((n) => l + n))].map((n) => [n, this.ossos[n].o.getWorldPosition(new T.Vector3())])), modelo.volume ??= volumes(malhas.find((m) => m.userData.slot === 'corpo'), esqueleto));
    modelo.dedos ??= alcances(malhas.find((m) => m.userData.slot === 'corpo'), esqueleto, this.sk); for (const l of ['Left', 'Right']) this.sk.braco[l].ponta = modelo.dedos[l];
    if (!modelo.medidas) {
      const e = malhas.find((m) => { let n = m; while (n && !n.userData.slot) n = n.parent; return n?.userData.slot === 'escudo'; }); // o meio da face do escudo, para o brasão
      if (e) {
        const p = e.geometry.attributes.position, I = e.geometry.index, m = {}, a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(); // a maior chapa virada para fora
        for (let i = 0; i < I.count; i += 3) { a.fromBufferAttribute(p, I.getX(i)); b.fromBufferAttribute(p, I.getX(i + 1)); c.fromBufferAttribute(p, I.getX(i + 2)); const g = a.clone().add(b).add(c).divideScalar(3), n = b.sub(a).cross(c.sub(a)), s = n.length(); if (n.y < 0.5 * s) continue; n.divideScalar(s); const k = m[n.toArray().map((x) => x.toFixed(1))] ??= { s: 0, g: new T.Vector3(), n: new T.Vector3() }; k.s += s; k.g.addScaledVector(g, s); k.n.addScaledVector(n, s); }
        const f = Object.values(m).sort((x, y) => y.s - x.s)[0]; this.sk.escudoFace = { o: f.g.divideScalar(f.s), n: f.n.normalize() };
      }
      const solta = malhas.filter((m) => { let n = m; while (n && !n.userData.slot) n = n.parent; return SOLTA.test(n?.userData.slot) && !modelo.magma && m.material !== TINTA; }), so = (g) => { const q = new T.BufferGeometry(); for (const n of ['position', 'suave', 'skinIndex', 'skinWeight']) { const a = g.attributes[n], t = a.itemSize, l = new Float32Array(a.count * t); for (let i = 0; i < l.length; i++) l[i] = a.getComponent((i / t) | 0, i % t); q.setAttribute(n, new T.BufferAttribute(l, t)); } return q.setIndex(g.index); };
      const juntos = solta.length && [this.corpoInteiro, ...solta].map((m) => m.geometry), inteiro = juntos && mergeGeometries(juntos.map(so)); if (inteiro) { inteiro.userData.dono = new Uint8Array(inteiro.attributes.position.count); let i = 0; for (const g of juntos) { inteiro.userData.dono.set(g.userData.dono, i); i += g.userData.dono.length; } }
      modelo.medidas = medir(inteiro ? { geometry: inteiro } : this.corpoInteiro, esqueleto, this.sk); // os enfeites se medem pelo corpo todo, com a cara, as orelhas e a juba
    }
    if (modelo.lanca) this.montaLanca(modelo.lanca); if (modelo.kits) this.montaArmas(modelo.kits);
    this.vivos = [];
    this.estilo = this.acoes.estilo; this.firma(this.estilo); this.canais = new Float32Array(N); this.gait = new Float32Array(N); this.emenda = new Emenda(); this.molas = new Molas(); this.pes = new Pes(); this.quer = { Left: {}, Right: {} }; this.miras = {}; this.lider = 0; this.raio = 0.64; this.nLargo = 1;
    const trilhas = modelo.clipe.tracks.filter((t) => t.name.endsWith('.quaternion')).map((t) => ({ osso: this.ossos[t.name.split('.')[0].replace(/^mixamorig:?/, '')], f: t.createInterpolant() })).filter((t) => t.osso);
    for (const { osso, f } of trilhas) osso.fechado = new T.Quaternion().fromArray(f.evaluate(0)); // da animação do arquivo só interessam os dedos: o punho fechado
    this.solas = ['LeftFoot', 'LeftToeBase', 'LeftToe_End', 'RightFoot', 'RightToeBase', 'RightToe_End'].map((n) => { const o = this.ossos[n].o; return { o, y: Math.max(0, o.getWorldPosition(new T.Vector3()).y) + (/Foot/.test(n) || modelo.pose ? 0 : 0.02) }; });
    this.dedos = this.lista.filter(([n]) => /Hand(Index|Middle|Ring|Pinky|Thumb)[123]$/.test(n)).map(([n, o]) => [o, n.startsWith('Left') ? 'Left' : 'Right']); for (const [o] of this.dedos) o.fechado ??= o.aberto;
    { // quem foi esculpido com a mão já fechada (a folha do Espantalho e a do Chamas) tem a ponta dos dedos virada para trás no descanso. `desdobra`: o mesmo para a mão esculpida meio fechada (Vael), em que toda forma aberta saía punho. As formas da mão se medem da mão espalmada: `reto` desdobra cada falange até lá, e `retoPai` é o quanto a falange de trás já desdobrou
      const d = new T.Vector3(), q = new T.Quaternion(), reta = new T.Vector3();
      for (const l of ['Left', 'Right']) { const s = l === 'Left' ? 1 : -1, dedo = (n) => [1, 2, 3].map((k) => this.ossos[l + 'Hand' + n + k]), rumo = (o) => { const f = o?.o.children.find((c) => /Hand\w+\d$/.test(c.name)); return f && d.copy(f.position).normalize().applyQuaternion(o.pos); };
        if (!(rumo(dedo('Middle')[2])?.x * s < (this.estilo.desdobra || /^(kaelen|colosso|espectro)$/.test(modelo.magma) ? 0.9 : -0.5))) continue;
        for (const n of ['Index', 'Middle', 'Ring', 'Pinky', 'Thumb']) { const S = new T.Quaternion(); for (const o of dedo(n)) { if (!rumo(o)) break; if (n === 'Thumb') reta.set(0.62 * s, -0.28, 0.73).normalize(); else reta.set(s, 0, 0); o.retoPai = S.clone().invert(); S.premultiply(q.setFromUnitVectors(d.applyQuaternion(S), reta)); o.reto = S.clone(); } } }
    }
    { // mão armada em garra: dedos abertos em leque, a primeira junta para trás e só as pontas dobradas. `m` negativo leva a ela
      const r = new T.Quaternion(), e = new T.Euler();
      for (const [n, o] of this.lista) { const q = /^(Left|Right)Hand(Index|Middle|Ring|Pinky|Thumb)([123])$/.exec(n); if (!q) continue; const A = this.estilo.armada, { leque = { Index: 13, Middle: 3, Ring: -8, Pinky: -19, Thumb: 24 }, dobra = [-8, 40, 36], polegar = [-14, 6, 14] } = A?.[q[1]] || A || {}, s = q[1] === 'Left' ? 1 : -1, k = q[3] - 1, d = q[2] === 'Thumb' ? polegar[k] : dobra[k]; o.armado = this.dobraDedo(o, r.setFromEuler(e.set(0, k ? 0 : -s * leque[q[2]] * RAD, -s * d * RAD, 'YXZ'))); }
    }
    for (const [n, o] of this.lista) { const q = /^(Left|Right)Hand(Index|Middle|Ring|Pinky|Thumb)([123])$/.exec(n); if (q) Object.assign(o, { junta: q[3] - 1, qual: q[2], lado: q[1] === 'Left' ? 1 : -1, formas: {}, agora: o.aberto.clone(), dobra: new T.Vector3(0, 0, 1).applyQuaternion(o.pre) }); } this.formaVez = [null, null];
    this.pano = { x: 6, vx: 0, z: 0, vz: 0 }; this.giroAntes = 0;
    this.tique = null; this.incha = 0; this.erica = 0; this.giroCorpo = 0; this.recuo = 0;
    const solto = (n) => { const o = this.corpo.getObjectByName(n); return o && { o, aberto: o.quaternion.clone(), eixo: new T.Vector3(1, 0, 0).applyQuaternion(o.getWorldQuaternion(new T.Quaternion()).invert()) }; }; // osso que balança em volta do eixo lateral do personagem
    this.tassetas = ['Left', 'Right'].map((l) => { const t = solto(l + 'Tasseta'); return t && { ...t, l, a: 0 }; }).filter(Boolean); this.espinhos = ['Espinhos1', 'Espinhos2', 'Espinhos3'].map(solto).filter(Boolean);
    this.barra = solto('BarraF'); if (this.barra) this.barra.a = 0; this.lotus = this.corpo.getObjectByName('Lotus'); this.flor = this.vico = 0; // segundo gomo do pano da frente e a flor do peito, que pulsa
    this.fio = modelo.fio && Object.fromEntries(['Left', 'Right'].map((l) => { const o = this.corpo.getObjectByName(l + 'Lamina'), m = o.matrixWorld.clone().invert(); return [l, { o, p: modelo.fio[l].map((k) => new T.Vector3(...k).applyMatrix4(m)) }]; })); // o fio de cada lâmina: base, meio e ponta
    this.canos = ['Left', 'Right'].map((l) => this.corpo.getObjectByName(l + 'Cano')).filter(Boolean).map((o, i) => ({ l: i ? -1 : 1, ...solto(o.name) })); this.tombo = 0; // escapamentos: inclinam para trás no impulso
    this.bocas = modelo.bocas && modelo.bocas.canos.map(([x, y, z, a, b, c], i) => { const o = this.canos[i]?.o || this.ossos[modelo.bocas.osso].o, m = o.matrixWorld.clone().invert(); return { o, p: new T.Vector3(x, y, z).applyMatrix4(m), d: new T.Vector3(a, b, c).transformDirection(m) }; }); // por onde sai o vapor
    this.abreBoca = 0; this.ourica = 0; this.halo = 0; this.furia = 0; this.voz = 0; this.vozA = 0; if (this.corpo.getObjectByName('Cauda1')) this.lobo = this.criaLobo(); else this.mandibula = solto('Mandibula'); if (this.corpo.getObjectByName('LeftAba')) this.chacal = this.criaChacal(); if (modelo.magma === true) this.magma = this.criaMagma(); if (/^(fossil|peste|tempestade|eclipse|almas|vael|kaelen|colosso|espectro)$/.test(modelo.magma)) this.tres = new Vivos3(this, modelo.magma); if (this.corpo.getObjectByName('MeioCapa1')) this.capa = this.criaCapa(); if (modelo.charuto) this.terno = new Terno(this, modelo.charuto); if (modelo.magma === 'estopa') { this.estopa = new Estopa(this); this.cor.frio.value.set(0.36, 0.38, 0.58); this.cor.sombra.value.set(0.2, 0.17, 0.2); } // a sombra dele não puxa para o verde: a palha continua cor de palha
    if (modelo.magma === 'vael') { this.sk.braco.Left.bolso = new T.Vector3(...BOLSO); this.cor.frio.value.set(0.4, 0.42, 0.56); this.cor.sombra.value.set(0.17, 0.165, 0.2); } // nem a dele: a caveira continua cor de osso e a juba, branca
    if (/^(kaelen|colosso|espectro)$/.test(modelo.magma)) { this.cor.frio.value.set(0.36, 0.4, 0.54); this.cor.sombra.value.set(0.15, 0.15, 0.19); } // a camiseta preta não puxa para o verde
    this.t = Math.random() * 9; this.fase = 0; this.vel = 0; this.angulo = 0; this.pesoAr = 0; this.pesoAcao = 0; this.andaP = 0; this.curva = 0; this.arranca = 0; this.trocou = 0; this.volta = 0; this.cambota = 0;
    this.acao = null; this.tAcao = 0; this.ritmo = 1; this.luta = 0; this.pesoLuta = 0;
    this.vestir(visual);
  }

  /** visual = { slot: { op: id|null, cor: '#hex'|null }, metal, pele, rosto, energia: '#hex' } */
  vestir(visual) {
    this.roupa = visual; const F = this.formas?.[this.alma]; if (F) visual = { ...visual, ...F.cores }; // transformado, as cores são as da forma; só a energia continua a que a pessoa escolheu
    this.visual = visual; const c = this.cor; for (const slot in this.modelo.enfeites || {}) if (visual[slot]?.op) this.enfeita(slot, visual[slot].op);
    c.padrao.value = Math.max(0, PINTURAS.findIndex((p) => p[0] === visual.pintura?.op) + 1); c.tinta2.value.set(visual.pintura?.cor || COR_PINTURA); c.acabado.value = Math.max(0, ACABAMENTOS.findIndex((p) => p[0] === visual.acabamento));
    c.rosto.value.set(visual.rosto || visual.pele); if (visual.energia) c.energia.value.set(visual.energia); if (visual.junta) c.junta.value.set(visual.junta); if (visual.pano) c.pano.value.set(visual.pano); if (visual.carne) c.carne.value.set(visual.carne);
    if (visual.contra) { c.frio.value.set(visual.contra[0]); c.quente.value.set(visual.contra[1]); c.sombra.value.set(visual.contra[2]); }
    const tapa = new Set(); for (const [slot, ops] of Object.entries(this.pecas)) for (const t of ops[visual[slot]?.op]?.info?.tapa || []) tapa.add(t); // a máscara cobre a cara; o elmo, também as orelhas
    for (const [slot, ops] of Object.entries(this.pecas)) for (const [id, p] of Object.entries(ops)) {
      const v = visual[slot] || {}, mostra = /^(corpo|tracos|fendas|labaredas)$/.test(slot) || (SOLTA.test(slot) && !this.magma ? !tapa.has(slot) : v.op === id && !tapa.has(slot));
      p.quer = mostra; p.nos.forEach((n) => { n.visible = mostra && (n.userData.alma ?? this.alma) === this.alma; }); p.mostra = mostra;
      for (const [zona, z] of Object.entries(p.zonas)) {
        if (zona === 'tinta') continue;
        if (p.def) { z.mat.color.set(corDe(p.def, zona, visual, v.cor)); if (zona === 'energia') z.mat.color.lerp(CLARO, 0.16); continue; }
        const cor = slot === 'corpo' ? visual.pele : slot === 'fendas' ? visual.energia : zona === 'principal' ? v.cor || (p.info.pele && visual[p.info.pele === true ? 'pele' : p.info.pele]) : zona === 'energia' ? visual.energia : zona === 'metal' ? visual.metal : zona === 'nucleo' ? visual.nucleo : null;
        z.mat.color.copy(cor ? new T.Color(cor) : z.padrao); if (zona === 'energia') z.mat.color.lerp(CLARO, 0.3);
        if (slot === 'fendas' && this.modelo.imperio === 'terno') z.mat.color.multiply(LENTE);
        if (slot === 'fendas') this.miolo = { mat: z.mat, base: z.mat.color.clone() };
      }
    }
    if (this.modelo.magma === 'kaelen') { const aperto = this.modelo.enfeites?.topo?.find((d) => d.op === visual.topo?.op)?.aperta; for (const no of this.pecas.cabelo?.[visual.cabelo?.op]?.nos || []) no.traverse((o) => { if (!o.isSkinnedMesh) return; const g = o.userData.solto ??= o.geometry; o.geometry = aperto ? ((this.modelo.apertos ??= {})[g.uuid + visual.topo.op] ??= aperta(g, aperto)) : g; }); } // o que ele põe na cabeça aperta o cabelo
    if (this.armas) this.mostraArmas(); this.gato?.vestir(visual);
  }

  /** Monta um enfeite na primeira vez em que ele é usado; daí em diante é uma peça como as outras. A forma é calculada uma vez por corpo e dividida entre os dois lutadores. */
  enfeita(slot, op) {
    const M = this.modelo, def = M.enfeites[slot].find((d) => d.op === op); if (!def || this.pecas[slot]?.[op]) return;
    const almas = (this.pecas.corpo?.inteiro?.nos || []).filter((n) => n.userData.alma !== undefined).sort((a, b) => a.userData.alma - b.userData.alma), nos = [], zonas = {}, vivos = [];
    if (almas.length < 2 || this.formas) this.monta(def, slot + '|' + op, M.medidas, this.corpoInteiro, { nos, zonas, vivos });
    else for (const c of almas) { const a = c.userData.alma, m = (M.medidasDe ??= [])[a] ??= medir(c.isSkinnedMesh ? c : c.children[0], this.esqueleto, this.sk); this.monta(def, slot + '|' + op + '|' + a, m, this.corpoInteiro, { nos, zonas, vivos }, a); } // três corpos: a peça é medida em cada um e aparece com a alma dela
    if (def.corte) { const de = Object.values(this.pecas[slot])[0]; for (const no of de.nos) no.traverse((o) => { if (!o.isSkinnedMesh || o.parent.isSkinnedMesh) return; const g = (M.prontos[slot + '|' + op + '|corte'] ??= def.corte(o.userData.solto || o.geometry, M.medidas, this.esqueleto.bones)), veste = (mat, ordem) => { const q = new T.SkinnedMesh(g, mat); q.frustumCulled = false; q.renderOrder = ordem; q.bind(this.esqueleto, o.bindMatrix); return q; }, m = veste(o.material, 0); m.castShadow = m.receiveShadow = true; for (const f of o.children) m.add(veste(f.material, f.renderOrder)); o.parent.add(m); nos.push(m); }); zonas.principal ??= de.zonas.principal; } // outro corte: a malha pintada do cabelo de fábrica, refeita
    if (this.formas) for (const n of nos) { n.userData.alma = 0; n.visible = false; } // os acessórios são do corpo de base: a forma não os usa
    const peca = (this.pecas[slot] ??= {})[op] = { nos, zonas, def, info: { slot, opcao: op, rotulo: def.rotulo, tapa: def.tapa } }; for (const v of vivos) this.vivos.push({ ...v, peca });
  }
  monta(def, chave, medidas, corpo, { nos, zonas, vivos }, alma) {
    const pronto = ((this.modelo.prontos ??= {})[chave] ??= construir(def, medidas)), B = this.esqueleto, grupos = [];
    for (const v of pronto.vivas) { // cada parte que se mexe é um osso a mais, preso ao osso do corpo que a carrega
      const o = new T.Group(); if (v.onde) o.position.copy(v.onde); grupos.push(o); if (v.anima) vivos.push({ o, f: v.anima, avesso: v.avesso });
      if (v.pai >= 0) grupos[v.pai].add(o); else { const i = B.bones.findIndex((q) => q.name.replace(/^mixamorig:?/, '') === v.osso), base = new T.Group(); base.matrixAutoUpdate = false; base.matrix.copy(B.boneInverses[i]); B.bones[i].add(base); base.add(o); }
    }
    const solto = corpo.bindMatrix.clone().invert(), E = grupos.length ? new T.Skeleton([...B.bones, ...grupos], [...B.boneInverses, ...grupos.map(() => solto)]) : B;
    for (const { zona, g } of pronto.zonas) {
      const faz = (mat, ordem = 0) => { const o = new T.SkinnedMesh(g, mat); o.renderOrder = ordem; o.frustumCulled = false; o.bind(E, corpo.bindMatrix); if (alma !== undefined) o.userData.alma = alma; return o; }, z = zonas[zona] ??= { mat: null }; let m;
      if (zona === 'energia') { m = faz(z.mat ??= new T.MeshBasicMaterial({ fog: false })); m.add(faz(halo(this.cor, '.022'), 2), faz(TRACO_FINO)); }
      else { m = faz(z.mat ??= tinta({ material: new T.MeshBasicMaterial(), geometry: g }, zona, this.cor, materiaDe(def, zona))); m.castShadow = m.receiveShadow = true; if (materiaDe(def, zona) !== 'limo') m.add(faz(TRACO_FINO), faz(TRACO_FORTE)); }
      corpo.parent.add(m); nos.push(m);
    }
  }

  fazer(nome, ritmo = 1) {
    const a = this.acoes[nome]; if (!a) throw new Error('sem ação: ' + nome);
    this.vez = (this.vez || 0) + 1; this.acao = a; this.nomeAcao = nome; this.tAcao = a.comeca || 0; this.ritmo = ritmo; this.saindo = false; this.freou = false; this.salpico = false; this.apoio = null;
    this.trocou = a.rapido || (a.cronometrado ? limita(3 / a.acerto[0], 15, 55) : 22);
  }
  /** Tinge o corpo inteiro de uma vez, para quando ele fica parado sem `passo`. O próximo `passo` desfaz. */
  banha(cor, k) { this.aceso = true; for (const ops of Object.values(this.pecas)) for (const p of Object.values(ops)) if (p.mostra) for (const m of Object.values(p.zonas)) m.mat.emissive?.set(cor).multiplyScalar(k); }
  soltar() { if (!this.saindo) this.trocou = 12; this.saindo = true; }
  /** Gesto curto somado ao que ele estiver fazendo. */
  gesto(nome) { this.tique = { ...GESTOS[nome], t: 0 }; }
  /** As meias-juntas: metade da dobra e metade da torção do osso de baixo, contadas separadas para nenhuma passar de meia volta. */
  dobraMeias() {
    for (const m of this.meias) {
      tmp.copy(m.de.quaternion).multiply(m.volta); if (tmp.w < 0) tmp.set(-tmp.x, -tmp.y, -tmp.z, -tmp.w); const e = m.eixo, d = tmp.x * e.x + tmp.y * e.y + tmp.z * e.z;
      q2.set(e.x * d, e.y * d, e.z * d, tmp.w); if (q2.lengthSq() < 1e-8) q2.identity(); else q2.normalize(); tmp.multiply(q3.copy(q2).invert()); tmp.w += 1; q2.w += 1; m.o.quaternion.copy(tmp.normalize()).multiply(q2.normalize()).multiply(m.aberto); m.o.scale.copy(m.de.scale);
    }
  }
  /** Acende a zona de destaque (bronze, ácido, carmesim) por um instante. `onda`: o brilho sobe da lombar à nuca. */
  acender(cor, k = 1, onda = false) { this.cor.acende.value.set(cor); this.cor.acendeK.value = k; this.ondaT = onda ? 0 : null; this.cor.onda.value = onda ? 1.2 : -1; }
  /** Volta ao zero sem emenda: usado quando o lutador aparece em outro lugar. */
  zera() { Object.assign(this, { medo: 0, voz: 0, acao: null, nomeAcao: null, pesoAcao: 0, saindo: false, brilho: 0, inteiras: false, carga: 0, tique: null, incha: 0, erica: 0, tombo: 0, acendeFixo: false, lado: 0, trava: 0, segura: null, vel: 0, pesoAr: 0, noAr: false, freou: false, andaP: 0, curva: 0, arranca: 0, ryAntes: undefined, trocou: 0, volta: 0, cambota: 0, guardada: null, tCorre: 0, quatro: 0, quer4: 0 }); this.tres?.zera(); this.emenda.zera(); this.molas.zera(); this.pes.zera(); this.cor.acendeK.value = 0; if (this.lobo) { this.abreBoca = this.ourica = 0; this.lobo.cauda.solta = this.lobo.corrente.solta = true; } if (this.capa) for (const q of this.capa.cordas) q.solta = true; }
  /** Já caiu: o tombo recomeça do instante em que as costas batem no chão. */
  deita() { this.tAcao = Math.max(this.tAcao, this.acao?.bate || 0); this.molas.chuta('qy', -1.1); this.molas.chuta('hi', 90); }

  /** O corpo sente a pancada. `x`, `z`: sentido dela nos eixos do personagem (−1 a 1); `f`: força; `alto`: 'cabeca' | 'barriga' | 'perna'. */
  sente(x, z, f, alto) {
    const m = this.molas, k = f / (this.estilo.massa || 1);
    if (alto === 'perna') { m.chuta('qt', x * 90 * k); m.chuta('qy', -0.9 * k); m.chuta('tt', -x * 120 * k); m.chuta('ti', 60 * k); }
    else if (alto === 'barriga') { m.chuta('ti', 170 * k * (z < 0 ? 1 : -1)); m.chuta('hi', 120 * k); m.chuta('qz', z * 0.7 * k); m.chuta('tg', x * 110 * k); m.chuta('Lel', -160 * k); m.chuta('Rel', -160 * k); }
    else { m.chuta('hi', (z < 0 ? -230 : 200) * k); m.chuta('hg', x * 260 * k); m.chuta('ht', -x * 190 * k); m.chuta('ti', z * 110 * k); m.chuta('tg', x * 120 * k); m.chuta('Lel', 120 * k); m.chuta('Rel', 90 * k); }
  }

  /** Mão de apoio ao se levantar. Uma vez por queda, calcula onde ela cabe: parte do ombro na hora do apoio, vai para trás e para o lado do quadril até onde o braço deste corpo alcança, e confere se do mesmo ponto ainda dá para empurrar no fim.
   *  Depois que a mão pisa, o ponto fica preso no mundo: o corpo se mexe em volta dela. */
  apoia(c, a) {
    const { mao: k, de, ate } = a.apoio, l = k === 'L' ? 'Left' : 'Right', sg = k === 'L' ? 1 : -1, sk = this.sk, w = c[I[k + 'w']], ry = this.raiz.rotation.y, co = Math.cos(ry), si = Math.sin(ry), px = this.raiz.position.x, pz = this.raiz.position.z; if (w < 0.001) return;
    if (!this.apoio) {
      const R = sk.braco[l].L * 0.94, fora = sk.perna[l].x0 + 0.2, O = [0, 0.5, 1].map((f) => { sk.resolve(le(a.curva, de + (ate - de) * f, null, this.gait)); return { x: sk.P[l + 'Arm'].x, y: sk.P[l + 'Arm'].y - 0.13, z: sk.P[l + 'Arm'].z, q: sk.P.Hips.x }; }), p = { x: O[1].x + sg * R * 0.4, z: O[1].z - R * 0.42 };
      for (let v = 0; v < 6; v++) for (const o of O) { const x = p.x - o.x, z = p.z - o.z, d = Math.hypot(x, z), m = Math.sqrt(Math.max(0.0025, R * R - o.y * o.y)); if (d > m) { p.x = o.x + x / d * m; p.z = o.z + z / d * m; } if ((p.x - o.q) * sg < fora) p.x = o.q + sg * fora; }
      this.apoio = { x: p.x, z: p.z, preso: null };
    }
    const q = this.apoio; if (w > 0.8 && !q.preso) q.preso = { x: px + q.x * co + q.z * si, z: pz - q.x * si + q.z * co }; if (q.preso && w > 0.5) { const x = q.preso.x - px, z = q.preso.z - pz; q.x = x * co - z * si; q.z = x * si + z * co; }
    c[I[k + 'cx']] = sg * (q.x - sk.cx) / sk.L; c[I[k + 'cz']] = q.z / sk.L;
  }

  /** Voltas completas do corpo: `giro` em volta de si mesmo e `mortal` por cima da cabeça. Terminam de frente para o alvo; se o golpe é interrompido no meio, o que faltava se desfaz. */
  voltas(dt) {
    const soma = (l, x) => l.reduce((n, [de, ate, v]) => n + (x > de && x < ate ? v * suave((x - de) / (ate - de)) : 0), 0) * Math.PI * 2 % (Math.PI * 2); // na entrada: janelas de [de, até, quantas voltas]
    const a = this.acao && !this.saindo ? this.acao : null, t = this.tAcao, TAU = Math.PI * 2, resto = (x) => { x = Math.atan2(Math.sin(x), Math.cos(x)) * Math.exp(-15 * dt); return Math.abs(x) < 0.01 ? 0 : x; };
    if (a?.giro && a.cronometrado) { const x = limita(t / (a.acerto[0] * 1.04), 0, 1), k = x < 0.2 ? 0 : (x - 0.2) / 0.8; this.volta = TAU * Math.max(1, Math.round(Math.abs(a.giro) / 360)) * k * k * (3 - 2 * k) * Math.sign(a.giro) % TAU; if (x >= 1) this.volta = 0; } else if (a?.voltas) this.volta = soma(a.voltas, t); else if (a?.girando) this.volta = TAU * suave((t - a.girando[0]) / (a.girando[1] - a.girando[0])) * (a.girando[2] || 1); else this.volta = resto(this.volta);
    if (a?.cambalhotas) this.cambota = soma(a.cambalhotas, t); else if (a?.mortal) this.cambota = TAU * suave((t - a.janela[0]) / (a.janela[1] - a.janela[0])) * Math.sign(a.mortal); else this.cambota = resto(this.cambota);
    if (Math.abs(this.volta) > TAU - 1e-4) this.volta = 0; if (Math.abs(this.cambota) > TAU - 1e-4) this.cambota = 0;
  }

  /** e = { vel, angulo (direção do passo em relação à frente), noChao, vy, vmax, alvo (boneco do rival), fundo (está saindo de dentro do chão: o piso não segura os pés) } */
  atualizar(dt, e) {
    this.t += dt; const s = this, c = s.canais, E = s.estilo, A = s.acoes, sk = s.sk;
    s.vel += (e.vel - s.vel) * Math.min(1, dt * 14);
    let da = e.angulo - s.angulo; da = Math.atan2(Math.sin(da), Math.cos(da)); s.angulo += da * Math.min(1, dt * 13);
    if (s.noAr && e.noChao) { const q = limita(-(s.vyAntes || 0) / 9, 0, 1.4); s.molas.chuta('qy', -2.6 * q); s.molas.chuta('ti', 130 * q); s.trocou ||= 18; } s.noAr = !e.noChao; s.vyAntes = e.vy;
    s.pesoAr += ((e.noChao ? 0 : 1) - s.pesoAr) * Math.min(1, dt * (e.noChao ? 22 : 18)); if (s.pesoAr < 0.004) s.pesoAr = 0;
    s.pesoLuta += (s.luta - s.pesoLuta) * Math.min(1, dt * 7);

    if (s.acao) { s.tAcao = s.trava ? Math.max(s.tAcao, Math.min(s.trava, s.tAcao + dt * s.ritmo)) : s.tAcao + dt * s.ritmo; if (s.tAcao >= s.acao.dur && !s.saindo) { s.saindo = true; s.trocou = 13; } } // antes de tudo: a emenda precisa saber para qual pose vai
    if (s.armas) { const i = s.armaDaVez(); if (i !== s.armado) { s.aoDesarmar?.(); s.armar(i); s.aoArmar?.(i); } if (!(/^habilidade/.test(s.nomeAcao || '') && s.acao && !s.saindo)) s.gigante = 1; const G = s.armado === 2 ? s.gigante : 1; if (s.forja < 1 || !s.inteiras || s.tam !== 1 || G !== 1) { s.tam += (G - s.tam) * Math.min(1, dt * 14); if (Math.abs(s.tam - G) < 0.004) s.tam = G; s.forja = Math.min(1, s.forja + dt / 0.17); s.inteiras = s.forja >= 1; const k = s.forja, q = Math.max(0.02, 1 - (1 - k) ** 3 + 0.16 * Math.sin(k * Math.PI) * k); for (const o of [s.ossos.Lanca.o, s.broquel]) o.scale.copy(o.userData.escala).multiplyScalar(q * s.tam); } }
    if (sk.lanca?.bainha) { s.saca(dt, e); sk.lanca.presa = s.guardada && (!s.acao || s.saindo); }
    // 1. parado: entre a postura relaxada e a guarda, respirando
    for (let i = 0; i < N; i++) c[i] = mistura(A.parado[i], A.guarda[i], s.guardada && !ehBaixo(i) ? 0 : s.pesoLuta); // com a katana na bainha, os braços ficam como fora da luta
    // a ação só ocupa o corpo todo se não puder andar junto com ela
    const ativa = s.acao && !s.saindo ? s.acao : null, inteira = ativa && !ativa.anda;
    // 2. passos
    const quer = inteira && !ativa.corre ? 0 : suave((s.vel - 0.25) / 0.7) * (1 - s.pesoAr); s.andaP += (quer - s.andaP) * Math.min(1, dt * 15); const anda = s.andaP < 0.01 ? 0 : s.andaP, corre = limita((s.vel - 1.9) / ((e.vmax || 6) * 0.94 - 1.9), 0, 1); s.corre = corre * anda;
    E.respira?.(c, s.t, (1 - anda * 0.85) * (inteira ? 0.25 : 1), s);
    const P = ativa?.passada?.(s.tAcao) || E.passada, curta = mistura(P.curta, P.desliza ?? P.curta * 0.72, s.pesoLuta), passo = sk.L * mistura(curta, P.longa, corre) * (1 - 0.3 * Math.abs(Math.sin(s.angulo)) - (Math.cos(s.angulo) < -0.2 ? 0.14 : 0)); if (anda) { s.fase = (s.fase + dt * Math.max(s.vel, 0.5) / passo * Math.PI * 2) % (Math.PI * 2); } else s.fase = s.lider || 0;
    s.quatro = (s.quatro || 0) + ((s.quer4 || 0) - (s.quatro || 0)) * Math.min(1, dt * 9); if (s.quatro < 0.004) s.quatro = 0; // corrida em quatro apoios (Behemoth)
    let gd = null; if (anda) {
      const g = s.gait; g.set(c); gd = P.flutua ? planeio(g, P.flutua, { ang: s.angulo, corre, guarda: c, agacha: P.agacha, t: s.t }) : passada(g, sk, P, { quatro: s.quatro, passo: passo / sk.L, ang: s.angulo, fase: s.fase, corre, guarda: c, luta: s.pesoLuta, curta }); const fr = Math.max(0, Math.cos(s.angulo)), solta = corre * fr * (ativa?.anda ? 0 : 1);
      P.bracos(g, gd, { quatro: s.quatro, corre, fr, solta, vontade: (1 - s.pesoLuta) * (1 - corre) * (ativa?.anda ? 0 : 1), guarda: c, t: s.t, guardada: s.guardada }); for (let i = 0; i < N; i++) if (!ativa || ehBaixo(i) || ativa.corre) c[i] = mistura(c[i], g[i], anda);
    }
    // 3. ar
    if (s.pesoAr > 0 && !inteira) { const cai = limita(0.5 - e.vy / 8, 0, 1); for (let i = 0; i < N; i++) if (!ativa || ehBaixo(i)) c[i] = mistura(c[i], mistura(A.sobe[i], A.desce[i], cai), s.pesoAr); }
    // 4. ação
    if (s.acao) {
      s.pesoAcao += ((s.saindo ? 0 : 1) - s.pesoAcao) * Math.min(1, dt * (s.saindo ? 10 : 30)); if (s.saindo && s.pesoAcao < 0.02) { s.acao = null; s.pesoAcao = 0; }
      else if (!s.saindo && s.acao.curva) {
        const a = s.acao, l = a.laco, t = l && s.tAcao > l[1] ? l[0] + (s.tAcao - l[0]) % (l[1] - l[0]) : s.tAcao, g = le(a.curva, t, a.atraso, s.gait), livre = a.anda ? 1 - Math.max(anda, s.pesoAr) : 1;
        for (let i = 0; i < N; i++) c[i] = ehBaixo(i) ? mistura(c[i], g[i], a.corre ? 1 - anda : livre) : a.quatro ? mistura(g[i], c[i], s.quatro * anda) : g[i];
        if (a.apoio) s.apoia(c, a);
        if (a.ginga && gd) { c[I.tg] += gd.g * 1.6 * a.ginga; c[I.tt] -= gd.sw * 3.4 * a.ginga; c[I.ti] += gd.onda * 1.3 * a.ginga; c[I.hg] -= gd.g * 0.8 * a.ginga; } // andando com os braços ocupados, o tronco continua no compasso dos passos
        a.jeito?.(c, s.tAcao, gd, anda); // o que a ação soma por cima dos quadros, no compasso dos passos
        if (a.anda && anda) c[I.qy] -= Math.max(0, A.guarda[I.qy] - g[I.qy]) * anda;
        // golpe pesado: a sobra do movimento balança o corpo quando ele freia
        if (a.cronometrado && !s.freou && s.tAcao >= a.acerto[0]) { s.freou = true; const f = (a.forte ? 1 : 0.45) * (E.sobra ?? 1); s.molas.chuta('qy', -0.5 * f); s.molas.chuta('ti', 34 * f); s.molas.chuta('hi', -40 * f); }
      }
    }
    if (E.paira) { // o corpo acima do piso e a ponta dos pés para baixo, em qualquer pose; caído, zonzo ou nas mãos de outro, ele perde a flutuação
      const H = E.paira, quer = s.acao && !s.saindo && /^(tombo|voo|atordoado|preso|carregado)/.test(s.nomeAcao) ? 0 : 1; s.pairando = (s.pairando ?? 1) + (quer - (s.pairando ?? 1)) * Math.min(1, dt * (quer ? 5 : 14)); const k = s.pairando * (1 - s.pesoAr), h = (H.alto + H.onda * Math.sin(s.t * 1.9)) * k;
      if (h > 0.002) { c[I.qy] += h; for (const l of ['E', 'D']) { const w = 1 - limita(c[I[l + 'w']], 0, 1); c[I[l + 'y']] += h * w; c[I[l + 'p']] += Math.max(0, H.ponta - 0.4 * c[I[l + 'p']]) * k * w; } }
    }
    // 5. emenda com a pose anterior e molas
    if (!inteira) { const w = dt > 1e-5 ? Math.atan2(Math.sin(s.raiz.rotation.y - (s.ryAntes ?? s.raiz.rotation.y)), Math.cos(s.raiz.rotation.y - (s.ryAntes ?? s.raiz.rotation.y))) / dt : 0; s.curva += (limita(w * s.vel * 0.34, -13, 13) * anda - s.curva) * Math.min(1, dt * 9); s.arranca += (limita((e.vel - s.vel) * 7 * Math.cos(s.angulo), -15, 13) - s.arranca) * Math.min(1, dt * 12); } else { s.curva *= Math.exp(-12 * dt); s.arranca *= Math.exp(-12 * dt); } s.ryAntes = s.raiz.rotation.y; // deita para dentro da curva, mergulha na arrancada e senta na freada
    c[I.qt] -= s.curva * 0.6; c[I.tt] -= s.curva * 0.4; c[I.ti] += s.arranca * 0.6; c[I.qi] += s.arranca * 0.4;
    if (s.medo > 0) { const q = Math.min(1, s.medo), a = Math.sin(s.t * 47) * q, b = Math.sin(s.t * 59 + 1) * q; c[I.tt] += a * 1.3; c[I.hg] += b * 2.6; c[I.hi] += a * 1.6; c[I.Lel] += b * 2.4; c[I.Rel] -= a * 2.2; c[I.Ls] += 5 * q; c[I.Rs] += 5 * q; } // amedrontado: treme e encolhe os ombros
    if (s.trocou) { s.emenda.troca(c, s.trocou); s.trocou = 0; } s.emenda.passo(dt, c); s.molas.passo(dt, c, E.mola?.[0], E.mola?.[1]); c[I.qt] += (s.lado || 0) * 40; c[I.tt] += (s.lado || 0) * 26;

    // 6. pés: cada um fica onde pisou
    s.voltas(dt); const volta = s.volta, ry = s.raiz.rotation.y + volta, co = Math.cos(ry), si = Math.sin(ry), px = s.raiz.position.x, pz = s.raiz.position.z, solo = e.fundo ? 0 : -s.raiz.position.y, solta = s.pesoAr > 0.02 || anda > 0.35 || !!volta || !!s.cambota || (inteira && s.acao.solto) || s.raiz.position.y > 0.02;
    for (const [l, k, sg] of [['Left', 'E', 1], ['Right', 'D', -1]]) { const p = sk.pisa(c, l, v), q = s.quer[l]; q.x = px + p.x * co + p.z * si; q.z = pz - p.x * si + p.z * co; q.a = ry / RAD + sg * c[I[k + 'a']]; q.livre = solta || c[I[k + 'w']] > 0.03 || c[I[k + 'y']] > 0.03; }
    const bate = inteira && s.acao.cronometrado; s.pes.passo(dt, s.quer, { limite: (bate || inteira ? 0.07 : 0.13) * sk.L, T: bate ? 0.085 / Math.max(1, s.ritmo) : E.passoT || 0.17, alto: bate ? 0.07 : E.passoAlto || 0.12 }); if (s.pes.pisou) s.lider = s.pes.pisou === 'Left' ? 0 : Math.PI;
    const plantado = {}; for (const l of ['Left', 'Right']) { const f = s.pes.p[l]; if (f.livre > 0.99) continue; const q = s.quer[l], x = mistura(f.x, q.x, f.livre) - px, z = mistura(f.z, q.z, f.livre) - pz; plantado[l] = { x: x * co - z * si, z: x * si + z * co, y: f.y, a: f.a - ry / RAD }; }

    // 7. olhos no rival; o golpe vai até o corpo dele
    let olhar = null; const r = e.alvo, membros = [sk.braco.Left, sk.braco.Right, sk.perna.Left, sk.perna.Right]; for (const m of membros) m.quer = 0;
    if (r) {
      const b = r.sk.P.Head, dest = pa.copy(b).applyQuaternion(r.raiz.quaternion).add(r.raiz.position), eu = pb.copy(sk.P.Head).applyAxisAngle(EIXO_Y, ry).add(s.raiz.position); olhar = pc.copy(dest).sub(eu).applyAxisAngle(EIXO_Y, -ry); if (olhar.lengthSq() < 0.04) olhar = null;
      if (bate && s.acao.alvo && s.acao.membro && s.acao.mira !== false) {
        const a = s.acao, [t0, t1] = a.acerto, t = s.tAcao, km = t < t0 ? suave((t - t0 * 0.62) / (t0 * 0.38)) : t < t1 ? 1 : 1 - suave((t - t1) / 0.12);
        if (km > 0.01) for (const l of a.membro === 'Ambos' ? ['Left', 'Right'] : a.membro === 'Pe' ? [a.lado] : /Left|Right/.test(a.membro) ? [a.membro] : []) {
          const pe = a.membro === 'Pe', lim = pe ? sk.perna[l] : sk.braco[l], de = sk.P[l + (pe ? 'UpLeg' : 'Arm')], m = (s.miras[l] ??= new T.Vector3()); m.copy(r.sk.P[{ cabeca: 'Head', peito: 'Spine2', barriga: 'Spine', perna: 'LeftLeg', ombros: l === 'Left' ? 'RightArm' : 'LeftArm' }[a.alvo]]).applyQuaternion(r.raiz.quaternion).add(r.raiz.position).sub(s.raiz.position).applyAxisAngle(EIXO_Y, -ry);
          if (a.alvo === 'cabeca') m.y += 0.06; const d = Math.hypot(m.x - de.x, m.z - de.z) || 1, para = r.raio * (a.alvo === 'cabeca' ? 0.62 : 0.8) + (pe ? (sk.pata ? 0.36 : 0) : E.ponta?.[l] || 0); if (d > lim.L * 1.55 || m.z < 0.1) continue;
          const alcance = Math.min(d - para, (lim.L + (lim.mais || 0)) * 0.97) / d; m.x = de.x + (m.x - de.x) * alcance; m.z = de.z + (m.z - de.z) * alcance; if (Math.abs(m.y - de.y) > lim.L * 0.75) m.y = de.y + Math.sign(m.y - de.y) * lim.L * 0.75;
          if (a.arco && !a.reto) { const at = pe ? sk.pes[l] : sk.maos[l]; m.x = at.x; m.z = at.z; } // golpe em arco: só acerta a altura
          lim.mira = m; lim.quer = km * (a.arco && !a.reto ? 0.7 : 0.85);
        }
      }
      if (s.segura?.em) for (const l in s.segura.em) { const [n, k = 0.9, dx = 0, dy = 0, dz = 0] = s.segura.em[l]; if (!(k > 0) || !r.sk.P[n]) continue; const m = (s.miras[l] ??= new T.Vector3()); m.copy(r.sk.P[n]); m.x += dx; m.y += dy; m.z += dz; m.applyQuaternion(r.raiz.quaternion).add(r.raiz.position).sub(s.raiz.position).applyAxisAngle(EIXO_Y, -ry); sk.braco[l].mira = m; sk.braco[l].quer = k; } // chave de braço, pescoço, agulha: cada mão no seu lugar
      else if (s.segura) for (const l of s.acao?.maos ? [s.acao.maos === 'L' ? 'Left' : 'Right'] : ['Left', 'Right']) { const m = (s.miras[l] ??= new T.Vector3()); m.copy(r.sk.P[l === 'Left' ? 'RightArm' : 'LeftArm']); m.y += s.segura.y || 0; m.applyQuaternion(r.raiz.quaternion).add(r.raiz.position).sub(s.raiz.position).applyAxisAngle(EIXO_Y, -ry); sk.braco[l].mira = m; sk.braco[l].quer = s.segura.k ?? 0.8; } // agarrão: as mãos ficam nos ombros dele
    }
    { const a = s.acao && !s.saindo ? s.acao : null; if (a?.toca) { const l_ = a.laco, t = l_ && s.tAcao > l_[1] ? l_[0] + (s.tAcao - l_[0]) % (l_[1] - l_[0]) : s.tAcao; for (const [de, ate, l, osso, p, q] of a.toca) if (t >= de && t < ate && !sk.braco[l].quer) { sk.braco[l].mira = (s.miras[l] ??= new T.Vector3()).set(...p).applyQuaternion(sk.W[osso]).add(sk.P[osso]); if (q) { const m = sk.braco[l].mira; m.x += q[0]; m.y += q[1]; m.z += q[2]; } sk.braco[l].quer = 1; } } } // `toca`: [de, até, mão, osso, ponto, desvio]. O punho encosta num ponto do próprio corpo (dado na pose T, a partir do osso; o desvio, nos eixos do personagem) e vai com ele (Kaelen)
    { const B = sk.braco.Left; if (B.bolso) { const no = s.formaVez?.[0] === 'bolso' && !B.mira && !(s.pesoFolha > 0.5); B.kb = limita((B.kb || 0) + (no ? dt / 0.22 : -dt / 0.11), 0, 1); B.kb = Math.min(B.kb, 1); } } // guardar a mão leva 220 ms; tirar, 110
    if (sk.lanca) s.apontaLanca(r, bate, ry, dt);
    for (const m of membros) { m.km = (m.km || 0) + (m.quer - (m.km || 0)) * Math.min(1, dt * (m.quer > (m.km || 0) ? 45 : 22)); if (m.km < 0.01) m.km = 0; if (!m.km) m.mira = null; } // solta aos poucos: a mão não salta do ombro dele
    if (sk.lanca) s.recolhe(dt, r, bate);
    s.terno?.estende(dt, ativa, s.tAcao); sk.resolve(c, { olhar, plantado, chao: s.cambota ? -9 : solo });
    if (sk.lanca) { const o = s.ossos.Lanca, w = 1 - suave(s.pesoFolha || 0); o.alvo.copy(o.pre).multiply(sk.local('Lanca', tmp)).multiply(o.pos); o.o.position.copy(o.p0).add(v.copy(sk.lanca.u).multiplyScalar(sk.lanca.p * w / o.escala).applyQuaternion(tmp.copy(sk.W[sk.lanca.mao + 'Hand']).invert()).applyQuaternion(o.pre));
      const B = sk.lanca.bainha; if (B) { const b = s.ossos.Bainha; b.alvo.copy(b.pre).multiply(sk.local('Bainha', tmp)).multiply(b.pos); b.o.position.copy(b.p0).add(v.copy(B.Us).multiplyScalar(B.recua / o.escala).applyQuaternion(tmp.copy(sk.W.Hips).invert()).applyQuaternion(b.pre)); } }
    for (const n of RESOLVIDOS) { const o = s.ossos[n]; if (o) o.alvo.copy(o.pre).multiply(sk.local(n, tmp)).multiply(o.pos); }

    // 8. por cima: pose da folha de referência (no menu), dedos, gestos e o que balança
    const folha = ativa?.folha; s.pesoFolha = folha ? (s.pesoFolha ?? 1) + (1 - (s.pesoFolha ?? 1)) * Math.min(1, dt * 9) : Math.max(0, (s.pesoFolha || 0) - dt * 7); if (folha) s.folha = folha;
    if (s.pesoFolha > 0.002) { const w = suave(s.pesoFolha); for (const n in s.folha) { const o = s.ossos[n]; if (o && !/Hand.+\d$/.test(n)) o.alvo.slerp(q2.copy(o.pre).multiply(s.folha[n]).multiply(o.pos), w); } const o = Math.sin(s.t * 1.7); s.soma('Spine1', Q(-0.9 * o * w)); s.soma('Head', Q(0.7 * o * w)); s.soma('LeftShoulder', Q(0, 0, 1.1 * o * w)); s.soma('RightShoulder', Q(0, 0, -1.1 * o * w)); }
    const espalma = s.modelo.garra ? suave(s.pesoFolha || 0) : 0; // na pose da folha o Séptico mostra as duas mãos abertas
    const vez = ativa ? (ativa.curva ? formaEm(ativa.curva, s.tAcao) : s.formaVez) : (s.pesoLuta > 0.5 && !s.guardada && s.corre < 0.45 ? A.maos : A.maosSoltas) || s.formaVez; s.formaVez = vez;
    for (const [o, l] of s.dedos) {
      const nome = vez[l === 'Left' ? 0 : 1], pressa = 1 - Math.exp(-dt * PRESSA[o.qual]); if (nome && !espalma) { const M = s.estilo.vida?.[nome], w = M ? M(s.t, FASE[o.qual], o) : (VIDA[nome] || 0) * Math.sin(s.t * 2.1 - FASE[o.qual] * 5 + (o.lado > 0 ? 0 : 1.7)) * (o.junta ? 0.8 : 0.5); o.alvo.copy(s.dedo(o, nome)); if (w) o.alvo.premultiply(tmp.setFromAxisAngle(o.dobra, -o.lado * w * RAD)); o.alvo.copy(o.agora.slerp(o.alvo, pressa)); o.emForma = 1; continue; }
      let m = c[I[(l === 'Left' ? 'L' : 'R') + 'm']] - (l === 'Right' ? s.garra || 0 : 0) * 0.5; if (l === 'Right' && s.estilo.garrao) m = m * 1.3 - 0.45; /* a garra grande vive aberta: só fecha quando a pose pede de verdade */ else if (s.estilo.garrao && m > 0.3) m = 0.3 + (m - 0.3) * 0.55; /* e a mão menor também não vira punho: fica em garra */ m -= m * espalma; if (m < 0) o.alvo.copy(o.aberto).slerp(o.armado, Math.min(1, -m)); else o.alvo.copy(o.fechado).slerp(o.aberto, limita(1 - m, 0, 1));
      if (o.emForma > 0) { o.emForma -= dt * 5; o.alvo.copy(o.agora.slerp(o.alvo, pressa)); } else o.agora.copy(o.alvo); // sai da forma dedo por dedo
    } s.garra = 0;
    s.incha = Math.max(0, s.incha - dt * 0.4); if (s.tique) { s.tique.t += dt; const k = s.tique.t / s.tique.dur; if (k >= 1) s.tique = null; else s.tique.f(k, (n, x, y, z) => s.soma(n, Q(x, y, z)), s); }
    s.balancar(dt, e);
    for (const [, o] of s.lista) o.o.quaternion.copy(o.alvo);
    if (s.incha > 0 || s.inchado) { s.inchado = s.incha > 0; for (const l of ['LeftArm', 'RightArm']) s.ossos[l].o.scale.setScalar(1 + s.incha); }
    s.dobraMeias();
    // espinhos dorsais: eriçam 12% na preparação das habilidades de ácido e respiram com o corpo
    if (s.espinhos.length) { s.ericado = (s.ericado || 0) + (s.erica - (s.ericado || 0)) * Math.min(1, dt * 14); s.espinhos.forEach((q, i) => { q.o.scale.setScalar(1 + s.ericado * 0.12 + Math.sin(s.t * 3.4 - i * 0.7) * 0.008); q.o.quaternion.copy(q.aberto).multiply(tmp.setFromAxisAngle(q.eixo, -s.ericado * (3 + i * 2) * RAD)); }); }
    // escapamentos: inclinam para trás no impulso
    if (s.canos.length) { s.inclina = (s.inclina || 0) + (s.tombo - (s.inclina || 0)) * Math.min(1, dt * 16); for (const q of s.canos) q.o.quaternion.copy(q.aberto).multiply(tmp.setFromAxisAngle(q.eixo, -(s.inclina * 5 + Math.sin(s.t * 31) * 0.35 * Math.min(1, s.giroRodas / 4)) * RAD)); }
    if (s.ondaT != null) { s.ondaT += dt; s.cor.onda.value = 1.2 + s.ondaT * 5.2; if (s.ondaT > 0.34) { s.ondaT = null; s.cor.acendeK.value = 0; s.cor.onda.value = -1; } } else if (!s.acendeFixo) s.cor.acendeK.value *= Math.exp(-5 * dt);

    // engrenagens: devagar no repouso; aceleram com o passo, o golpe e a pressão
    if (s.rodas.length) { s.giroRodas += (0.7 + s.vel * 0.55 + s.pesoAcao * (s.nomeAcao === 'pose' ? 0 : 5) + s.pressao * 1.6 - s.giroRodas) * Math.min(1, dt * 7); for (const q of s.rodas) { q.a += dt * q.v * s.giroRodas; q.o.quaternion.copy(q.aberto).multiply(tmp.setFromAxisAngle(q.eixo, q.a)); } }
    if (s.agulha) { const c = s.cor.pressao; c.value += (s.pressao / 3 - c.value) * Math.min(1, dt * 8); s.agulha.o.quaternion.copy(s.agulha.aberto).multiply(tmp.setFromAxisAngle(EIXO_Z, -c.value * 2.6 - Math.sin(s.t * (9 + c.value * 30)) * (0.02 + c.value * 0.07))); } // o ponteiro sobe com a pressão e treme

    // 9. a bacia vai para o lugar dela; na pose da folha, o pé mais baixo encosta no chão
    s.corpo.rotation.set(s.cambota, volta, 0, 'YXZ'); s.corpo.position.copy(sk.P.Hips).applyAxisAngle(EIXO_Y, volta).sub(v.copy(sk.r.Hips).applyEuler(s.corpo.rotation)); if (s.pesoFolha > 0.002) s.corpo.position.lerp(v.set(0, s.yFolha || 0, 0), suave(s.pesoFolha));
    s.raiz.updateMatrixWorld(true);
    if (s.pesoFolha > 0.99) { let baixo = Infinity; for (const p of s.solas) baixo = Math.min(baixo, v.setFromMatrixPosition(p.o.matrixWorld).y - s.raiz.position.y - p.y); s.yFolha = (s.yFolha || 0) - baixo; s.corpo.position.y -= baixo; s.raiz.updateMatrixWorld(true); }

    if (sk.lanca?.bainha) s.vivaBainha(dt); if (s.voz > 0) { s.voz -= dt; s.abreBoca = Math.max(s.abreBoca, s.vozA); } if (s.lobo) s.vivaLobo(dt, ativa); if (s.mandibula) s.vivaBoca(dt, ativa); if (s.chacal) s.vivaChacal(dt, ativa); if (s.magma) s.vivaMagma(dt, ativa, e); if (s.capa) s.vivaCapa(dt); s.terno?.vive(dt, vez[1] === 'charuto'); s.estopa?.vive(dt, vez[1] === 'revolver'); s.tres?.vive(dt);
    this.quadroPernas = null; for (const e of s.vivos) if (e.peca.mostra) e.f(e.o, s.t, s, dt, e); // enfeites que balançam, giram e flutuam; por último, porque os da cintura precisam saber onde as coxas pararam

    // clarão ao levar dano; as fendas pulsam e acendem com a carga
    s.brilho = Math.max(0, s.brilho - dt * 9); s.carga = Math.max(0, s.carga - dt * 2.2);
    const clarao = s.corBrilho || BRANCO, forca = 0.85 + Math.sin(s.t * 2.6) * 0.15 + s.carga * 1.6; s.cor.forca.value = s.cor.aco ? forca * s.cor.pressao.value : forca; if ((s.cor.aco || s.magma || s.chacal || s.estopa || s.tres) && !s.agulha) s.cor.pressao.value += (Math.min(1, s.pressao / 3) - s.cor.pressao.value) * Math.min(1, dt * 8);
    s.cor.aceso.value += (s.armadura - s.cor.aceso.value) * Math.min(1, dt * 14);
    if (s.miolo) s.miolo.mat.color.copy(s.miolo.base).lerp(CLARO, (s.modelo.pose ? 0.12 : 0.45) + Math.min(0.45, s.carga * 0.45)).multiplyScalar(s.cor.aco ? 0.03 + 0.97 * s.cor.pressao.value : 1);
    if (s.brilho > 0 || s.aceso) { s.aceso = s.brilho > 0; for (const ops of Object.values(s.pecas)) for (const p of Object.values(ops)) if (p.mostra) for (const m of Object.values(p.zonas)) m.mat.emissive?.copy(clarao).multiplyScalar(s.brilho * 0.2); }
  }

  /** Giro de um osso de dedo numa das formas de ./maos.js, calculado uma vez por corpo. O estilo do lutador pode ter as formas dele. */
  dedo(o, nome) { return o.formas[nome] ??= (() => { const [a, b, c, leque] = (this.estilo.formas?.[nome] || FORMAS[nome])[o.qual]; return this.dobraDedo(o, new T.Quaternion().setFromEuler(new T.Euler(0, o.junta ? 0 : -o.lado * leque * RAD, -o.lado * [a, b, c][o.junta] * RAD, 'YXZ'))); })(); }
  /** A falange girada `g` a partir da mão espalmada, nos eixos do personagem em T. */
  dobraDedo(o, g) { const q = o.pre.clone(); if (o.retoPai) q.multiply(o.retoPai); q.multiply(g); if (o.reto) q.multiply(o.reto); return q.multiply(o.pos); }
  /** Soma uma rotação, nos eixos do personagem, ao que o osso já ia fazer. */
  soma(n, q) { const o = this.ossos[n]; if (o) o.alvo.premultiply(q2.copy(o.pre).multiply(q).multiply(tmp.copy(o.pre).invert())); }
  /** Panos e tassetas: molas que ficam para trás no movimento, abrem no giro e sobem na queda. */
  balancar(dt, e) {
    const p = this.pano, h = Math.min(dt, 0.033), ry = this.raiz.rotation.y, g = Math.atan2(Math.sin(ry - this.giroAntes), Math.cos(ry - this.giroAntes)) / Math.max(dt, 0.001); this.giroAntes = ry;
    const ax = limita(5 + e.vel * Math.cos(e.angulo) * 5.5 + (e.noChao ? 0 : -e.vy * 5) + Math.sin(this.t * 2.1) * 2, 0, 75), az = limita(g * 3 - e.vel * Math.sin(e.angulo) * 3, -30, 30);
    p.vx += ((ax - p.x) * 70 - p.vx * 9) * h; p.x = limita(p.x + p.vx * h, 0, 80); p.vz += ((az - p.z) * 60 - p.vz * 8) * h; p.z += p.vz * h;
    const onda = Math.sin(this.t * 7) * Math.min(4, e.vel);
    // tanga: cai reta, mas a coxa que sobe empurra o pano para a frente (ou para trás)
    const { PanoF, PanoT } = this.ossos;
    const coxa = (n) => { const o = this.ossos[n]; v.set(0, -1, 0).applyQuaternion(tmp.copy(o.pre).invert().multiply(o.alvo).multiply(q2.copy(o.pos).invert())); return Math.atan2(v.z, -v.y) / RAD; };
    const a = coxa('LeftUpLeg'), b = coxa('RightUpLeg');
    for (const q of this.tassetas) { const alvo = Math.max(0, (q.l === 'Left' ? a : b) * 0.8 - 5) + p.x * 0.12; q.a += (alvo - q.a) * Math.min(1, dt * 18); q.o.quaternion.copy(q.aberto).multiply(tmp.setFromAxisAngle(q.eixo, -q.a * RAD)); } // cada tasseta sobe com a coxa do seu lado
    const f = Math.max(0, Math.max(a, b) * 0.92 - 6), t = Math.max(0, -Math.min(a, b) * 0.9 - 4 + p.x * 0.35), k = Math.min(1, dt * 22);
    if (this.lotus) { this.vico += (this.flor - this.vico) * Math.min(1, dt * 6); const viva = this.vico > 0.7 ? 1 : 0; this.lotus.scale.setScalar(1 + 0.02 * Math.sin(this.t * 2.4) + this.vico * 0.12 + viva * 0.13 * Math.max(0, Math.sin(this.t * 13)) ** 2); }
    p.f = (p.f || 0) + (f - (p.f || 0)) * k; p.t = (p.t || 0) + (t - (p.t || 0)) * k; if (!PanoF) { PanoT?.alvo.copy(PanoT.pre).multiply(Q(p.t + onda * 0.5, 0, p.z * 0.3)).multiply(PanoT.pos); return; } if (this.barra) { const g = this.barra; g.a += (p.f * 0.35 - g.a) * Math.min(1, dt * 7); g.o.quaternion.copy(g.aberto).multiply(tmp.setFromAxisAngle(g.eixo, (g.a - p.f * 0.2 + onda * 0.8) * RAD)); } // os enfeites pendurados na cintura também leem `f` (frente) e `t` (trás), em graus
    PanoF.alvo.copy(PanoF.pre).multiply(Q(-p.f - onda * 0.5, 0, p.z * 0.3)).multiply(PanoF.pos); if (PanoT) PanoT.alvo.copy(PanoT.pre).multiply(Q(p.t + onda * 0.5, 0, p.z * 0.3)).multiply(PanoT.pos);
  }

  /** A voz abre a boca de quem tem uma, pelo tempo que ela dura. */
  diz(qual) { const [t, a] = VOZES[/^(golpe|forte|dor|cai)$/.test(qual) ? qual : 'grito']; this.voz = t; this.vozA = a; }
  /** Mandíbula do Séptico: respira de boca entreaberta, arreganha no bote e estala fechada quando o golpe entra; escancara, tremendo, quando urra (`uiva`: [de, até]) e geme quando apanha. */
  vivaBoca(dt, ativa) {
    const s = this, q = s.mandibula, h = Math.min(dt, 0.04), t = s.tAcao, corre = s.corre || 0;
    if (ativa?.cronometrado) { const [t0, t1] = ativa.acerto; s.abreBoca = Math.max(s.abreBoca, (ativa.forte ? 24 : s.estopa ? 0 : 13) * (t < t0 ? suave(t / t0 * 1.2) : 1 - suave((t - t0) / Math.max(0.03, (t1 - t0) * 0.6)))); }
    if (ativa?.uiva && [ativa.uiva].flat(2).some((x, i, l) => i % 2 === 0 && t > x && t < l[i + 1])) s.abreBoca = Math.max(s.abreBoca, 27 + 2.5 * Math.sin(s.t * 43));
    const dor = /^(dano|tombo|voo|queda|atordoado|preso|carregado)/.test(s.nomeAcao || '') && !s.saindo ? 1 : 0, arfa = (2.5 + 2.5 * s.pesoLuta + 3 * corre) * (0.5 + 0.5 * Math.sin(s.t * (corre > 0.4 ? 13.2 : 3.4))) * (1 - (s.pesoFolha || 0)) * (s.estopa ? 0.12 : 1); // o sorriso do Espantalho é entalhado: quase não abre ao respirar, só para rir, gritar ou bater forte
    q.a = (q.a || 0) + (Math.max(arfa, s.abreBoca, 15 * dor) - (q.a || 0)) * Math.min(1, h * 34); s.abreBoca *= Math.exp(-12 * h); q.o.quaternion.copy(q.aberto).multiply(tmp.setFromAxisAngle(q.eixo, q.a * RAD));
  }
  /** Ossos do Lobisomem que se mexem sozinhos: cauda e corrente são cordas; coleira, orelhas, mandíbula e juba giram na própria junta. */
  criaLobo() {
    const no = (n) => this.corpo.getObjectByName(n), gira = (n) => { const o = no(n), w = o.getWorldQuaternion(new T.Quaternion()).invert(); return { o, aberto: o.quaternion.clone(), x: new T.Vector3(1, 0, 0).applyQuaternion(w), y: new T.Vector3(0, 1, 0).applyQuaternion(w), z: new T.Vector3(0, 0, 1).applyQuaternion(w), a: 0, v: 0 }; };
    const cauda = new Corda(['Cauda1', 'Cauda2', 'Cauda3', 'Cauda4', 'Cauda5'].map(no), this.ossos.Hips.o, { f: [5.5, 2.3], z: 0.62, raio: 0.1, ponta: 1.15 }), corrente = new Corda(['Corrente1', 'Corrente2', 'Corrente3'].map(no), this.ossos.Spine2.o, { f: [3.4, 2.5], z: 0.2, raio: 0.05, prumo: 1, ponta: 1 });
    return { cauda, corrente, coleira: gira('Coleira'), boca: gira('Mandibula'), juba: gira('Juba'), orelhas: [['LeftOrelha', 1], ['RightOrelha', -1]].map(([n, s]) => ({ ...gira(n), s, tique: 0, quando: 1 + Math.random() * 3 })) };
  }
  vivaLobo(dt, ativa) {
    const L = this.lobo, s = this, h = Math.min(dt, 0.04), bate = ativa?.cronometrado, corre = s.corre || 0, menu = s.pesoFolha || 0;
    // mandíbula: arfa parado e correndo; nos golpes, abre na preparação e fecha no impacto
    if (bate && ativa.boca) { const [t0, t1] = ativa.acerto, t = s.tAcao; s.abreBoca = Math.max(s.abreBoca, ativa.boca * (t < t0 ? suave(t / t0 * 1.2) : 1 - suave((t - t0) / Math.max(0.03, (t1 - t0) * 0.6)))); }
    if (ativa?.uiva && [ativa.uiva].flat(2).some((x, i, l) => i % 2 === 0 && s.tAcao > x && s.tAcao < l[i + 1])) { s.abreBoca = Math.max(s.abreBoca, 34); s.ourica = Math.max(s.ourica, 0.8); }
    const arfa = (4 + 5 * corre + 3 * s.pesoLuta) * (0.5 + 0.5 * Math.sin(s.t * (corre > 0.4 ? 14.5 : 6.73))) * (1 - menu), dor = /^(dano|tombo|voo|queda|atordoado|preso|carregado)/.test(s.nomeAcao || '') && !s.saindo ? 1 : 0, quer = Math.max(arfa + (s.pecas.cara?.lobo.mostra ? 13 : 0), s.abreBoca, 16 * dor); // de cara limpa, rosna o tempo todo
    L.boca.a += (quer - L.boca.a) * Math.min(1, h * 38); s.abreBoca *= Math.exp(-13 * h); L.boca.o.quaternion.copy(L.boca.aberto).multiply(tmp.setFromAxisAngle(L.boca.x, L.boca.a * RAD));
    // orelhas: em pé e à escuta; deitam para trás na corrida, no golpe e na dor. De vez em quando uma delas vira
    const deita = Math.max(20 * corre, bate ? 26 : 0, 46 * dor, (s.pesoAr || 0) * 22, 14 * s.furia) - 7 * s.ourica;
    for (const e of L.orelhas) { e.quando -= h; if (e.quando <= 0) { e.quando = 1.2 + Math.random() * 3.6; e.tique = 1; } e.tique = Math.max(0, e.tique - h * 4.5); e.v += ((deita - e.a) * 420 - e.v * 26) * h; e.a += e.v * h; const q = Math.sin(e.tique * Math.PI * 2) * 9 * (deita < 8 ? 1 : 0.3); e.o.quaternion.copy(e.aberto).multiply(tmp.setFromAxisAngle(e.x, -e.a * RAD)).multiply(q2.setFromAxisAngle(e.y, e.s * (e.a * 0.5 + q) * RAD)); }
    // juba: respira e se eriça com a fúria
    s.ourica = Math.max(0, s.ourica - h * 2.4); const erico = Math.max(s.ourica, s.furia * 0.35, bate ? 0.3 : 0); L.juba.a += (erico - L.juba.a) * Math.min(1, h * 12); L.juba.o.quaternion.copy(L.juba.aberto).multiply(tmp.setFromAxisAngle(L.juba.x, (L.juba.a * 5 + Math.sin(s.t * 6.73) * 0.7) * RAD)); L.juba.o.scale.setScalar(1 + L.juba.a * 0.05);
    // coleira: folgada no pescoço, sacode com a corrida
    const c = L.coleira, pula = Math.sin(s.fase * 2) * 2.2 * corre, roda = Math.sin(s.fase) * 2.6 * corre; c.a += (pula - c.a) * Math.min(1, h * 16); c.v += (roda - c.v) * Math.min(1, h * 16); c.o.quaternion.copy(c.aberto).multiply(tmp.setFromAxisAngle(c.x, c.a * RAD)).multiply(q2.setFromAxisAngle(c.z, c.v * RAD)); c.o.updateMatrixWorld(true);
    // cauda: ondula em S; parada, devagar; na corrida, sobe e faz contrapeso
    const w = 2.1 + 1.6 * s.pesoLuta + 5 * corre, amp = (0.035 + 0.02 * s.pesoLuta + 0.03 * s.furia) * (1 - 0.65 * menu); s.faseCauda = (s.faseCauda || 0) + h * w; const f = s.faseCauda, ergue = 0.05 * corre + (bate ? 0.05 : 0) + 0.04 * s.furia - 0.07 * dor, alto = 0.02 * s.pesoLuta * (1 - dor) * (1 - menu) * (1 - 0.6 * corre); // na luta ela se ergue atrás dele, de ponta para cima
    L.cauda.passo(h, (i, v) => { v.x += Math.sin(f - i * 1.15) * amp * i; v.y += Math.sin(f * 2 - i * 0.9) * amp * 0.22 * i + ergue * i + alto * i * (6 + i); }, menu);
    L.corrente.passo(h, null, menu);
  }

  /** Ossos do Anúbis que se mexem sozinhos: orelhas em pé que viram para escutar, brincos pendurados, as abas do nemes sobre o peito e a nuca do pano. */
  criaChacal() {
    const no = (n) => this.corpo.getObjectByName(n), gira = (n) => { const o = no(n), w = o.getWorldQuaternion(new T.Quaternion()).invert(); return { o, aberto: o.quaternion.clone(), x: new T.Vector3(1, 0, 0).applyQuaternion(w), y: new T.Vector3(0, 1, 0).applyQuaternion(w), z: new T.Vector3(0, 0, 1).applyQuaternion(w), a: 0, v: 0, b: 0, u: 0 }; }, par = (n) => [['Left' + n, 1], ['Right' + n, -1]].map(([m, s]) => ({ ...gira(m), s, tique: 0, quando: 1.5 + Math.random() * 4 }));
    return { orelhas: par('Orelha'), brincos: par('Brinco'), abas: par('Aba'), nuca: gira('Nuca'), ant: null, vc: new T.Vector3(), ac: new T.Vector3() };
  }
  vivaChacal(dt, ativa) {
    const C = this.chacal, s = this, h = Math.min(dt, 0.033), corre = s.corre || 0, folha = s.pesoFolha || 0, dor = /^(dano|tombo|voo|queda|atordoado|preso|carregado)/.test(s.nomeAcao || '') && !s.saindo ? 1 : 0; if (!h) return;
    // as orelhas são o que há de fera nele: quietas, em pé; uma vira de vez em quando. Só deitam na dor e um pouco no golpe
    const deita = Math.max(10 * corre, ativa?.cronometrado ? 9 : 0, 34 * dor, (s.pesoAr || 0) * 12) * (1 - folha);
    for (const e of C.orelhas) { e.quando -= h; if (e.quando <= 0) { e.quando = 2 + Math.random() * 4.6; e.tique = 1; } e.tique = Math.max(0, e.tique - h * 3); e.v += ((deita - e.a) * 380 - e.v * 26) * h; e.a += e.v * h; const q = Math.sin(e.tique * Math.PI) * 13 * (deita < 8 ? 1 : 0.3) * (1 - folha); e.o.quaternion.copy(e.aberto).multiply(tmp.setFromAxisAngle(e.x, -e.a * RAD)).multiply(q2.setFromAxisAngle(e.y, e.s * (e.a * 0.4 + q) * RAD)); }
    // o que pende da cabeça e do peito: para onde o corpo arranca, o pano e o ouro ficam para trás (contas no eixo do personagem)
    const p = v.setFromMatrixPosition(s.ossos.Head.o.matrixWorld); C.ant ??= p.clone(); if (C.ant.distanceToSquared(p) > 1) C.ant.copy(p); const vel = p.clone().sub(C.ant).divideScalar(h); C.ant.copy(p); vel.applyQuaternion(q2.copy(s.raiz.quaternion).invert()); C.ac.copy(vel).sub(C.vc).divideScalar(h).clampLength(0, 60); C.vc.copy(vel);
    const ax = limita(C.ac.z * 0.9 + vel.z * 3.4, -34, 34) * (1 - folha), az = limita(C.ac.x * 0.9 + vel.x * 3.4, -30, 30) * (1 - folha); 
    const mola = (e, x, z, k, d, li) => { e.v += ((x - e.a) * k - e.v * d) * h; e.a = limita(e.a + e.v * h, -li, li); e.u += ((z - e.b) * k - e.u * d) * h; e.b = limita(e.b + e.u * h, -li, li); e.o.quaternion.copy(e.aberto).multiply(tmp.setFromAxisAngle(e.x, e.a * RAD)).multiply(q2.setFromAxisAngle(e.z, -e.b * RAD)); };
    for (const e of C.brincos) mola(e, ax, az, 190, 5, 32); for (const e of C.abas) mola(e, limita(-Math.abs(ax) * 0.28 - 2 * Math.abs(Math.sin(s.t * 1.4 + e.s)) * (1 - folha), -12, 0), limita(az * 0.2, -4, 4), 120, 10, 13); mola(C.nuca, limita(ax * 0.5 + 6 * corre, -6, 20), limita(az * 0.4, -8, 8), 110, 9, 20);
  }

  /** Ossos do Guerreiro das Chamas que se mexem sozinhos: o cabelo de fogo e as labaredas dos braços, o crânio da ombreira (que morde), a bola de ferro, as correntes e o pano de trás. */
  criaMagma() {
    const solto = (n, x = {}) => { const o = this.corpo.getObjectByName(n), w = o.getWorldQuaternion(new T.Quaternion()).invert(); return { n, o, aberto: o.quaternion.clone(), x: new T.Vector3(1, 0, 0).applyQuaternion(w), z: new T.Vector3(0, 0, 1).applyQuaternion(w), a: 0, va: 0, b: 0, vb: 0, fase: Math.random() * 6, ...x }; };
    // fogueiras: as línguas que nascem no cabelo, no antebraço direito e na mão esquerda. Cada uma guarda a velocidade do osso, para o fogo ficar para trás no movimento
    const F = this.modelo.fogo, B = this.esqueleto, qual = (n) => B.bones.findIndex((o) => o.name.replace(/^mixamorig:?/, '') === n), eixo = (n) => new T.Vector3().setFromMatrixPosition(B.boneInverses[qual(n)].clone().invert()), varia = (i, a, b) => a + (b - a) * ((i * 0.618) % 1);
    const acesa = (n, raizes, sobe = EIXO_Y) => { const i = qual(n), osso = B.bones[i], inv = B.boneInverses[i]; return { osso, inv, cabelo: sobe === EIXO_Y, f: new Fogueira(osso, inv, this.cor, raizes, sobe), antes: new T.Vector3(1e3, 0, 0), v: new T.Vector3(), cima: new T.Vector3(0, 1, 0) }; };
    const pontos = F.pontos.map((l) => l.l), [cab, dir, esq] = F.pontos[0].s === 'crista' ? pontos : [pontos[2], pontos[0], pontos[1]], meio = cab.reduce((m, q) => m.add(q.p), new T.Vector3()).divideScalar(cab.length);
    const doCabelo = (q, desce = 0, voa = 1) => { const r = q.p.clone().sub(meio).setY(0).normalize(), rumo = r.multiplyScalar(0.4).add(EIXO_Y).setZ(r.z - 0.35).normalize(); return { p: q.p.clone().addScaledVector(rumo, -desce), rumo: rumo.multiplyScalar(voa), c: q.c }; }; // o cabelo da folha é penteado para trás
    // a forma da chama é a da folha, e quem a faz é a malha. De cada ponta dela só se soltam lascas finas, como as que a folha mostra ao lado da mão: nascem um pouco abaixo da ponta, presas ao osso da mecha
    const pontas = {}; for (const q of cab) if (q.osso !== 'Fogo' && /^Fogo/.test(q.osso)) { const l = pontas[q.osso] ??= []; if (![...l, ...cab].some((o) => o.osso === q.osso && (l.includes(o) ? o.p.y === q.p.y : o.p.y > q.p.y) && o.p.distanceTo(q.p) < 0.11)) l.push(q); }
    // a folha mostra a frente, as costas e o lado; nas quatro diagonais, onde a massa ficaria sem pontas no contorno, entram pontas presas que crescem e encolhem: uma na borda de cima e uma na barriga
    const presas = [[1, 1], [-1, -1], [-1, 1], [1, -1]].flatMap(([sx, sz], i) => [[0.62, 0.8, 0.13], [0.4, 0.56, 0.1]].map(([a, b, t], j) => { const fora = (q) => (q.p.x - meio.x) * sx + (q.p.z - meio.z) * sz, q = cab.filter((o) => o.h > a && o.h < b).reduce((m, o) => (fora(o) > fora(m) ? o : m)); return { ...doCabelo(q, 0.045, 0.5), t, d: varia(i * 2 + j, 0.75, 1.2) }; }));
    let nf = 0; const lascas = Object.entries(pontas).map(([osso, l]) => acesa(osso, l.flatMap((q) => (q.h > 0.7 ? [0, 1] : [0]).map(() => ({ ...doCabelo(q, 0.035, 2.4), t: varia(++nf, 0.045, 0.07), d: varia(nf + 5, 0.55, 0.9), fase: nf * 0.618 })))));
    const doBraco = (q, o, dentro) => { const r = q.p.clone().sub(o).setX(0).normalize(); return { p: q.p.clone().addScaledVector(r, -dentro), rumo: r, c: q.c }; }; // o corpo foi montado de braços abertos: o eixo do braço é x
    const linguas = (l, n, de, ate, faz, [t0, t1], [d0, d1], brasa) => espalha(l, n, de, ate).map((q, i) => { return { ...faz(q), t: varia(i, t0, t1), d: varia(i + 5, d0, d1), brasa }; }), noBraco = (l, n, osso) => { const o = eixo(osso); return [...linguas(l, n, 0, 0.75, (q) => doBraco(q, o, 0.03), [0.09, 0.14], [0.5, 0.75]), ...linguas(l, n - 1, 0.1, 1, (q) => doBraco(q, o, 0), [0.006, 0.01], [0.9, 1.5], true)]; };
    return {
      ombros: ['Left', 'Right'].map((l) => ({ ...solto(l + 'Ombreira'), braco: this.ossos[l + 'Arm'] })), queixo: solto('Queixo'), raiz: solto('Fogo'), calor: 0, morde: 0,
      linguas: [['FogoTopo', 5.2, 1], ['FogoFrente', 6, 0.75], ['FogoEsq', 6.6, 1], ['FogoDir', 7.1, 1], ['FogoOrelhaEsq', 7.8, 0.9], ['FogoOrelhaDir', 8.3, 0.9], ['FogoTras', 5.7, 1]].map(([n, w, x]) => solto(n, { w, k: x })),
      braseiros: [['RightFogoBraco', 'RightForeArm', F.ForeArm], ['LeftFogoMao', 'LeftHand', F.Hand]].map(([n, pai, cima]) => { const o = this.corpo.getObjectByName(n), p = o.parent.getWorldQuaternion(new T.Quaternion()); return { o, pai, repouso: cima, pre: p.clone().invert(), pos: p.multiply(o.quaternion), fase: Math.random() * 6 }; }),
      cabeca: { osso: B.bones[qual('Head')], inv: B.boneInverses[qual('Head')], alto: new T.Vector3() },
      fogueiras: [acesa('Fogo', [...presas, ...linguas(cab, 9, 0.2, 0.9, (q) => doCabelo(q), [0.006, 0.0105], [1.1, 1.9], true)]), acesa('RightForeArm', noBraco(dir, 5, 'RightForeArm'), F.ForeArm), acesa('LeftHand', noBraco(esq, 5, 'LeftHand'), F.Hand), ...lascas],
      pendem: [solto('Bola', { f: 2.1, k: 1 }), solto('CorrenteQ', { f: 2.6, k: 0.5 }), solto('CorrenteC', { f: 2.3, k: 0.6 }), solto('BarraT', { f: 3.2, k: 0.4 })],
    };
  }
  vivaMagma(dt, ativa, e) {
    const G = this.magma, s = this, h = Math.min(dt, 0.04), menu = s.pesoFolha || 0, corre = s.corre || 0, t = s.t, bate = ativa?.cronometrado; G.calor += (Math.max(s.cor.pressao.value, Math.min(1, s.carga * 0.8)) - G.calor) * Math.min(1, h * 6); const q = G.calor;
    const gira = (o, a, b) => o.o.quaternion.copy(o.aberto).multiply(tmp.setFromAxisAngle(o.x, a * RAD)).multiply(q2.setFromAxisAngle(o.z, b * RAD));
    for (const o of G.ombros) { tmp.copy(o.braco.alvo).multiply(q2.copy(o.braco.aberto).invert()); q2.identity().slerp(tmp, 0.5); o.o.quaternion.copy(q2).multiply(o.aberto); } // a ombreira acompanha metade do braço
    // o crânio rosna: entreabre na respiração, escancara na preparação do golpe forte e fecha no impacto
    if (bate && (ativa.forte || ativa.ruge)) { const [t0, t1] = ativa.acerto; s.abreBoca = Math.max(s.abreBoca, 24 * (s.tAcao < t0 ? suave(s.tAcao / t0 * 1.2) : 1 - suave((s.tAcao - t0) / Math.max(0.03, (t1 - t0) * 0.8)))); }
    const boca = Math.max(s.abreBoca, (2.2 + 4 * q) * (0.5 + 0.5 * Math.sin(t * 3.1)) * (1 - menu)); G.queixo.a += (boca - G.queixo.a) * Math.min(1, h * 32); s.abreBoca *= Math.exp(-9 * h); gira(G.queixo, 0, -G.queixo.a); s.ourica = Math.max(0, s.ourica - h * 2.4);
    // fogo: nunca fica parado, em tela nenhuma. Sobe sempre para o alto do mundo, fica para trás no movimento e cresce com o Calor
    const C = s.cor.chama.value, R = G.raiz, tf = C.x += dt * (1 + 0.55 * q + 0.35 * Math.min(1, s.ourica)); C.y = Math.min(1.5, q + 0.5 * s.ourica);
    const noOsso = (osso, inv, o) => o.copy(pb).applyQuaternion(tmp.setFromRotationMatrix(MH.extractRotation(MI.multiplyMatrices(osso.matrixWorld, inv))).invert()); // o alto, visto do osso
    for (const f of G.fogueiras) {
      v.setFromMatrixPosition(f.osso.matrixWorld); pa.copy(v).sub(f.antes); f.antes.copy(v); if (h > 1e-4 && pa.length() < 0.7) f.v.lerp(pa.divideScalar(h), Math.min(1, h * 16)); else if (h > 1e-4) f.v.set(0, 0, 0);
      pb.copy(f.v).multiplyScalar(f.cabelo ? -0.13 : -0.2); if (pb.length() > 1.3) pb.setLength(1.3); pb.y = Math.max(-0.7, pb.y) + 1; pb.normalize(); // o alto do mundo, puxado pelo vento do movimento
      noOsso(f.osso, f.inv, f.cima); f.f.cima.copy(f.cima); f.f.forca.value = 1 + 0.3 * Math.min(1, s.ourica); if (f.cabelo) { f.f.malha.visible = !!s.pecas.crista?.fogo?.mostra; noOsso(G.cabeca.osso, G.cabeca.inv, G.cabeca.alto); }
    }
    const u = G.cabeca.alto, lx = limita(Math.atan2(u.z, Math.max(0.05, u.y)) / RAD, -46, 46), lz = limita(-Math.atan2(u.x, Math.max(0.05, Math.hypot(u.y, u.z))) / RAD, -40, 40); // o cabelo inteiro deita para o alto do mundo
    R.va += ((lx - R.a) * 120 - R.va * 13) * h; R.a += R.va * h; R.vb += ((lz - R.b) * 120 - R.vb * 13) * h; R.b += R.vb * h;
    gira(R, R.a * 0.42 + Math.sin(tf * 3.1) * 1.6, R.b * 0.42 + Math.sin(tf * 2.5 + 1) * 1.8); R.o.scale.set(1 + 0.05 * q, (1 + 0.16 * q + 0.1 * s.ourica) * (1 + 0.03 * Math.sin(tf * 7.3) + 0.02 * Math.sin(tf * 12.1)), 1 + 0.05 * q);
    for (const l of G.linguas) { const f = tf * l.w + l.fase, y = 1 + (0.34 * q + 0.22 * s.ourica) * l.k + (0.17 * Math.sin(f * 1.27) + 0.1 * Math.sin(f * 2.3 + 1)) * l.k; gira(l, R.a * 0.5 * l.k + (Math.sin(f) * 9 + Math.sin(f * 1.7) * 4.2) * l.k, R.b * 0.5 * l.k + (Math.cos(f * 0.8) * 9.5 + Math.sin(f * 2.1) * 3.6) * l.k); l.o.scale.set(1 + 0.1 * q, y, 1 + 0.1 * q); }
    // as labaredas dos braços giram em volta da raiz para continuar subindo, seja qual for a posição do braço
    G.braseiros.forEach((l, i) => { const f = tf * 7 + l.fase, y = 1 + 0.3 * q + 0.1 * Math.sin(f * 1.3) + 0.07 * Math.sin(f * 2.4); tmp.setFromUnitVectors(l.repouso, G.fogueiras[i + 1].cima); q2.setFromAxisAngle(l.repouso, 0.16 * Math.sin(f * 0.6)); l.o.quaternion.copy(l.pre).multiply(tmp).multiply(q2).multiply(l.pos); l.o.scale.setScalar(y); });
    // ferro pendurado: pêndulos que atrasam no passo, no giro e na queda
    const p = s.pano; for (const o of G.pendem) { const w = 2 * Math.PI * o.f, alvoA = limita(p.x * 0.55 + Math.max(0, o.n === 'Bola' ? -(p.f || 0) * 0.9 : (p.t || 0) * 0.5) + Math.sin(s.fase * 2) * 5 * corre, -60, 60) * o.k * (1 - menu), alvoB = limita(p.z * 0.7 + Math.sin(s.fase) * 7 * corre, -40, 40) * o.k * (1 - menu); o.va += ((alvoA - o.a) * w * w - o.va * w * 0.36) * h; o.a += o.va * h; o.vb += ((alvoB - o.b) * w * w - o.vb * w * 0.36) * h; o.b += o.vb * h; gira(o, o.a + Math.sin(t * 1.9 + o.fase) * 0.8, o.b); }
  }
  /** Boca do crânio da ombreira, no mundo: posição em `p`, sentido em `d`. */
  cranio(p, d) { const o = this.magma.queixo.o; o.getWorldPosition(p); d.set(1, 0.05, 0).applyQuaternion(tmp.setFromRotationMatrix(o.parent.matrixWorld).multiply(q2.copy(this.magma.queixo.aberto))); p.addScaledVector(d, 0.14); return p; }

  // ---------- posturas: três jeitos de lutar no mesmo corpo ----------
  /** O que cada postura muda no esqueleto: quanto os punhos ficam firmes, o braço do escudo e as palmas. */
  firma(e) { this.sk.fixo = e.fixo; this.sk.escudo = e.escudo; this.sk.palma = e.palma; }
  /** Prepara as armas de quem as molda de sombra. `kits`: medidas de cada uma, a partir da mão, gravadas no modelo. Postura 0 = mãos livres. */
  montaArmas(kits) {
    this.armas = [null]; for (const m of [kits.espada, kits.machado]) { this.montaLanca(m); this.armas.push({ sk: this.sk.lanca, lanca: this.lanca }); } this.sk.lanca = this.lanca = null; this.forja = this.tam = this.gigante = 1; this.broquel = this.corpo.getObjectByName('Escudo'); for (const o of [this.ossos.Lanca.o, this.broquel]) o.userData.escala = o.scale.clone();
  }
  /** Só a arma da vez aparece, e cresce da mão enquanto se materializa. */
  mostraArmas() { for (const [slot, i] of [['espada', 1], ['escudo', 1], ['machado', 2]]) for (const p of Object.values(this.pecas[slot] || {})) { const v = p.quer && this.armado === i; p.mostra = v; for (const n of p.nos) n.visible = v; } }
  /** Põe a arma `i` nas mãos sem mudar de postura: usado no meio de uma ação que passa pelas três. */
  armar(i, ja = false) {
    if (i === this.armado && !ja) return; this.armado = i; const a = this.armas[i]; this.sk.lanca = a?.sk || null; this.lanca = a?.lanca || null; if (a) { a.sk.antes = null; a.sk.pressa = a.sk.foge = a.sk.km = 0; } this.firma(this.posturas[i].estilo); this.forja = ja ? 1 : 0; this.trocou = Math.max(this.trocou, 24); this.mostraArmas();
  }
  /** Assume uma postura: outras ações, outro passo, outra arma. */
  empunhar(i, ja = false) { this.postura = i; this.acoes = this.posturas[i]; this.estilo = this.acoes.estilo; if (this.armas) this.armar(i, ja); else this.encarna(i, ja); }
  /** Outra alma assume: o corpo dela toma o lugar do anterior, na mesma pose e no mesmo esqueleto. */
  encarna(i, ja = false) {
    this.firma(this.estilo); if (!ja) this.trocou = Math.max(this.trocou, 24); if (i === this.alma) return; this.alma = i;
    for (const ops of Object.values(this.pecas)) for (const p of Object.values(ops)) for (const n of p.nos) if (n.userData.alma !== undefined) { n.visible = p.mostra && n.userData.alma === i; if (n.userData.slot === 'corpo') this.corpoInteiro = n.isSkinnedMesh ? n : n.children[0]; }
    if (this.formas) { this.vestir(this.roupa); this.medida(this.formas[i]?.tamanho || 1); } this.tres?.zera();
  }
  /** O corpo inteiro maior ou menor, a partir dos pés. */
  medida(k) { this.raiz.scale.setScalar(k); }
  /** Arma que a ação do momento pede: `arma` fixa ou `armas` [[fase, arma]…]; sem nada, a da postura. */
  armaDaVez() { const a = this.acao && !this.saindo ? this.acao : null; if (a?.armas) { const [t0, t1] = a.acerto, t = this.tAcao, f = t < t0 ? t / t0 : t < t1 ? 1 + (t - t0) / (t1 - t0) : 2 + (t - t1) / (a.dur - t1); let i = this.postura; for (const [q, x] of a.armas) if (f >= q) i = x < 0 ? this.postura : x; return i; } return a?.arma ?? this.postura; }

  // ---------- lança ----------
  montaLanca(m) {
    this.elmoC = this.ossos.Head.o.getWorldPosition(new T.Vector3()); this.elmoInv = this.ossos.Head.o.matrixWorld.clone().invert(); this.sk.arma(m); const o = this.ossos.Lanca; o.p0 = o.o.position.clone(); o.escala = o.o.getWorldScale(new T.Vector3()).x; const c = o.o.getWorldPosition(new T.Vector3()), inv = o.o.matrixWorld.clone().invert(), p = (s) => new T.Vector3(c.x, c.y, c.z + s).applyMatrix4(inv); this.lanca = { ponta: p(m.ponta), guarda: p(m.guarda), fim: p(m.fim), meio: p(0.12), recuo: 0 };
    if (m.bainha) { const b = this.ossos.Bainha, B = this.sk.lanca.bainha, x = B.corte.clone().negate(), e = o.escala; b.p0 = b.o.position.clone(); this.naSaya = b.o.matrixWorld.clone().invert().multiply(new T.Matrix4().compose(B.pivo.clone().addScaledVector(B.u, -B.s), new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x, B.u.clone().cross(x), B.u)), new T.Vector3(e, e, e))); }
  }
  /** Quando a katana vai para a bainha e quando sai dela: guardada fora da luta e na corrida para a frente (mão no cabo, pronta para o saque); na mão no resto. Um golpe a tira na hora. */
  saca(dt, e) {
    const luta = this.luta > 0.5, frente = e.noChao && Math.cos(e.angulo) > 0.7, vm = e.vmax || 6; if (this.guardada == null) { this.guardada = !luta; this.tCorre = 0; }
    this.tCorre = luta && frente && e.vel > vm * (this.guardada ? 0.45 : 0.72) ? (this.tCorre || 0) + dt : 0; const a = this.acao && !this.saindo ? this.nomeAcao : null; if (a && !/^(sacar|guardar)$/.test(a)) { this.guardada = !!this.sk.lanca.dentro; this.tCorre = 0; return; } // golpe que termina com a katana na bainha: depois dele, ela é sacada de novo
    if (luta && !e.noChao && this.guardada) { this.guardada = false; this.trocou ||= 14; return; } const quer = !luta || this.tCorre > (this.guardada ? 0 : 0.12); if (quer === this.guardada || !e.noChao) return;
    this.guardada = quer; this.fazer(quer ? 'guardar' : 'sacar'); this.aoSacar?.(!quer);
  }
  /** A katana guardada anda com a bainha, e a corda pende dela. */
  vivaBainha(dt) {
    const H = this.sk.lanca, L = this.ossos.Lanca.o, B = this.ossos.Bainha.o, G = this.naSaya; if (H.solta > 0.001) { mg.multiplyMatrices(B.matrixWorld, G); if (H.solta < 0.999) { L.matrixWorld.decompose(pa, q2, pb); mg.decompose(pc, tmp, pb); mg.compose(pa.lerp(pc, H.solta), q2.slerp(tmp, H.solta), pb); } mg.premultiply(mi.copy(L.parent.matrixWorld).invert()).decompose(L.position, L.quaternion, pb); L.updateMatrixWorld(true); }
    const S = this.ossos.Sageo, c = this.corda ??= { p: null, a: new T.Vector3(), v: new T.Vector3() }; S.o.getWorldPosition(pa); if (!c.p) c.p = pa.clone(); pb.copy(pa).sub(c.p).divideScalar(Math.max(dt, 1 / 240)); c.p.copy(pa); if (pb.lengthSq() > 900) pb.set(0, 0, 0); // pêndulo: o vento do movimento empurra as pontas
    pc.copy(pb).multiplyScalar(-0.16).clampLength(0, 1.1); c.v.addScaledVector(pc.sub(c.a), dt * 90).multiplyScalar(Math.exp(-7 * dt)); c.a.addScaledVector(c.v, dt).clampLength(0, 1.3); v.set(c.a.x, -1, c.a.z).normalize(); this.raiz.getWorldQuaternion(tmp).premultiply(qe.setFromUnitVectors(PARA_BAIXO, v)); S.o.quaternion.copy(S.o.parent.getWorldQuaternion(q2).invert()).multiply(tmp).multiply(S.pos); S.o.updateMatrixWorld(true);
  }
  /** A ponta não atravessa o rival: quando ele chega perto, a haste recua na mão; no golpe, ela entra só um palmo no corpo dele. */
  recolhe(dt, r, bate) {
    const H = this.sk.lanca, L = this.lanca; H.dt = dt; let quer = 0; if (r && !this.pesoFolha && !this.acao?.empala) {
      const u = H.u, x = pa.copy(r.raiz.position).sub(this.raiz.position).applyAxisAngle(EIXO_Y, -this.raiz.rotation.y), R = r.raio * 0.62, dx = x.x + this.sk.cx - H.G.x, dz = x.z - H.G.z, a = u.x * u.x + u.z * u.z, b = u.x * dx + u.z * dz, q = b * b - a * (dx * dx + dz * dz - R * R);
      if (a > 0.05 && q > 0 && b > 0) { const t = (b - Math.sqrt(q)) / a, y = H.G.y + u.y * t; if (t < H.ponta + H.p + 0.4 && y > x.y - 0.1 && y < x.y + r.sk.P.Head.y + 0.35) quer = Math.min(0, t + (bate ? 0.3 : -0.12) - H.ponta - (H.p - L.recuo)); }
    }
    H.fura = this.acao?.finca && bate && this.tAcao > this.acao.acerto[0] - 0.07 && this.tAcao < this.acao.acerto[0] + this.acao.finca / 60 ? 0.42 : 0;
    if (H.corte) { H.foge += ((bate ? 0 : limita(-quer * 70, 0, 62)) - H.foge) * Math.min(1, dt * 12); return; } // a katana não escorrega: a ponta sobe para não furar o rival
    quer = Math.max(-1.15, quer); L.recuo += (quer - L.recuo) * Math.min(1, dt * (quer < L.recuo ? 26 : 9)); H.folga = Math.abs(L.recuo) < 0.004 ? 0 : L.recuo; H.desce = 1.2;
  }
  /** A estocada vai até o corpo do rival; as varridas só acertam a altura. */
  apontaLanca(r, bate, ry, dt) {
    const H = this.sk.lanca, a = this.acao; let km = 0; if (r && bate && a.alvo && a.membro === 'Haste') { const [t0, t1] = a.acerto, t = this.tAcao; km = t < t0 ? suave((t - t0 * 0.55) / (t0 * 0.45)) : t < t1 ? 1 : 1 - suave((t - t1) / 0.12); }
    if (km > 0.01) { const m = pa.copy(r.sk.P[{ cabeca: 'Head', peito: 'Spine2', barriga: 'Spine', perna: 'LeftLeg' }[a.alvo]]).applyQuaternion(r.raiz.quaternion).add(r.raiz.position).sub(this.raiz.position).applyAxisAngle(EIXO_Y, -ry); m.x += this.sk.cx; m.sub(H.G); (H.alvo ??= new T.Vector3()).copy(m).normalize(); H.so = !a.reta; }
    H.km += (km * (a?.reta ? 0.8 : 0.7) - H.km) * Math.min(1, dt * (km > H.km ? 45 : 22)); if (H.km < 0.01) H.km = 0;
  }
  /** Pontos do elmo de oni, no mundo: 0 e 1 os olhos, 2 e 3 as pontas dos chifres. */
  elmo(i, out) { const o = this.ossos.Head.o; if (!this.pontosElmo) { const inv = this.elmoInv; this.pontosElmo = [[0.068, 0.085, 0.14], [-0.068, 0.085, 0.14], [0.148, 0.44, -0.15], [-0.148, 0.44, -0.15]].map((p) => new T.Vector3(...p).add(this.elmoC).applyMatrix4(inv)); } return out.copy(this.pontosElmo[i]).applyMatrix4(o.matrixWorld); }
  /** Pontas da lança no mundo: `a` a do cabo, `b` a da lâmina. */
  haste(a, b) { const m = this.ossos.Lanca.o.matrixWorld; a.copy(this.lanca.fim).applyMatrix4(m); b.copy(this.lanca.ponta).applyMatrix4(m); }

  /** Capa em três tiras, a cauda do penacho e a corrente da lança. */
  criaCapa() {
    const no = (n) => this.corpo.getObjectByName(n), tira = (l) => new Corda([1, 2, 3, 4].map((i) => no(l + 'Capa' + i)), this.raiz, { f: [3.2, 1.5], z: 0.5, raio: 0.05, ponta: 0.95, manto: (p, i) => this.costas(p, i) });
    const c = { cordas: ['Left', 'Meio', 'Right'].map(tira), t: Math.random() * 9 }; if (no('Penacho1')) c.cordas.push(c.penacho = new Corda(['Penacho1', 'Penacho2', 'Penacho3'].map(no), this.ossos.Head.o, { f: [6, 3.6], z: 0.42, raio: 0.05, ponta: 1.05 })); if (no('Corrente1')) c.cordas.push(c.corrente = new Corda(['Corrente1', 'Corrente2', 'Corrente3'].map(no), this.raiz, { f: [3.6, 2.6], z: 0.16, raio: 0.04, prumo: 1, livre: true, ponta: 1 })); return c;
  }
  /** Empurra um ponto da capa (nos eixos do personagem) para trás das costas, do quadril e das pernas. */
  costas(p, i) {
    const sk = this.sk; let z = 9; for (const f of sk.formas()) { if (f.osso === 'Head') continue; va2.set(0, 0, -1).applyQuaternion(q2.copy(f.q).invert()); const y = (p.y - f.c.y) / (f.r[1] * 1.1); if (Math.abs(y) < 1) z = Math.min(z, f.c.z - Math.hypot(va2.x * f.r[0], va2.y * f.r[1], va2.z * f.r[2]) * Math.sqrt(1 - y * y) * 0.9); }
    for (const l of ['Left', 'Right']) for (const [a, b, r] of [[l + 'UpLeg', l + 'Leg', 0.2], [l + 'Leg', l + 'Foot', 0.19]]) { const A = sk.P[a], B = sk.P[b], h = A.y - B.y, k = limita((A.y - p.y) / (Math.abs(h) > 0.05 ? h : 0.05), 0, 1), x = Math.abs(A.x + (B.x - A.x) * k - p.x), y = Math.abs(A.y + (B.y - A.y) * k - p.y); if (y < 0.2 && x < 0.42) z = Math.min(z, A.z + (B.z - A.z) * k - r * (1 - (x / 0.42) ** 2)); }
    if (z < 9 && p.z > z - 0.05) p.z = z - 0.05;
  }
  vivaCapa(dt) {
    const K = this.capa, h = Math.min(dt, 0.04), corre = this.corre || 0, menu = this.pesoFolha || 0, vento = 0.6 + 1.1 * corre + 0.5 * (this.pesoAr || 0); K.t += h * (1.5 + 3.2 * corre); const t = K.t, forte = (1 - 0.55 * menu);
    K.cordas.slice(0, 3).forEach((c, l) => c.passo(h, (i, q) => { const o = Math.sin(t - i * 0.85 + l * 0.7), k = i * vento * forte; q.z += -0.012 * k + o * 0.013 * k - this.vel * 0.012 * i * i; q.x += Math.sin(t * 0.7 - i * 0.6 + l) * 0.008 * k; q.y += this.vel * 0.006 * i * i; }, 0));
    K.penacho?.passo(h, (i, q) => { q.x += Math.sin(t * 1.4 - i) * 0.006 * i * vento; q.y += Math.sin(t * 1.9 - i * 0.8) * 0.004 * i * vento; }, menu); K.corrente?.passo(h, null, 0);
  }

  /** Ângulo (radianos) em que uma peça pendurada na bacia passa por fora das pernas. `n`: lado de fora; `solto`: ângulo que ela teria sem as pernas. */
  desvia(o, e, n, eixo, solto) {
    if (!e.avesso) return solto; const pernas = this.modelo.medidas.pernas, B = this.esqueleto, O = this.ossoDe ??= Object.fromEntries(B.bones.map((q, i) => [q.name.replace(/^mixamorig:?/, ''), i]));
    if (!this.quadroPernas) { const h = O.Hips, base = (this.matsPernas ??= pernas.map(() => new T.Matrix4())), H = MH.multiplyMatrices(B.bones[h].matrixWorld, B.boneInverses[h]); pernas.forEach((c, i) => { const j = O[c.osso]; base[i].multiplyMatrices(B.bones[j].matrixWorld, B.boneInverses[j]).invert().multiply(H); }); this.quadroPernas = base; }
    const M = this.quadroPernas; let a = solto, teto = 0.5;
    pernas.forEach((c, i) => { if (!/UpLeg/.test(c.osso)) return; // a coxa que já subiu não pode ficar do lado de fora da peça
      v.copy(c.d).transformDirection(MI.copy(M[i]).invert()); const x = Math.abs((c.a.x - o.position.x) * n.z - (c.a.z - o.position.z) * n.x), cai = (m, l) => 1 - Math.min(1, Math.max(0, x - m) / l), t = Math.atan2(v.dot(n), -v.y); if (x < 0.19) { a = Math.max(a, t * cai(0.05, 0.08) - 0.12); teto = Math.max(teto, t * cai(0.1, 0.09) + 0.1); } });
    const toca = (g) => { tmp.setFromAxisAngle(eixo, g); for (const p of e.avesso) { v.copy(p).applyQuaternion(tmp).add(o.position); for (let i = 0; i < pernas.length; i++) if (naPerna(pernas[i], v2.copy(v).applyMatrix4(M[i])) > -0.006) return true; } return false; };
    let g = a; for (let i = 0; i < 26 && g < teto && toca(g); i++) g += 0.09; if (g > a) { let b = g - 0.09; for (let i = 0; i < 3; i++) { const m = (g + b) / 2; if (toca(m)) b = m; else g = m; } } return g;
  }

  /** Trecho do punho ou do pé que bate, no mundo: de `a` (junta) até `b` (ponta). */
  membro(n, a, b) {
    if (n === 'Haste') { this.gume(n, a, b); return; } if (n === 'Cabo') { const m = this.ossos.Lanca.o.matrixWorld; a.copy(this.lanca.meio).applyMatrix4(m); b.copy(this.lanca.fim).applyMatrix4(m); return; } if (n === 'Ambos') n = 'Right';
    if (/Joelho$/.test(n)) { const l = n.startsWith('Left') ? 'Left' : 'Right'; this.osso(l + 'UpLeg', a); this.osso(l + 'Leg', b); a.lerp(b, 0.6); return; }
    if (/Pe$/.test(n)) { const l = n.startsWith('Left') ? 'Left' : 'Right'; this.osso(l + 'Leg', a); this.osso(l + 'ToeBase', b); a.lerp(b, 0.62); b.lerp(a, -0.25); return; }
    if (n === 'Right' && this.modelo.garra) { this.osso('RightHand', a); this.osso(this.modelo.garra, b); b.lerp(a, 0.05); return; }
    this.osso(n + 'ForeArm', a); this.osso(n + 'Hand', b); const x = b.clone().sub(a); a.addScaledVector(x, 0.55); b.addScaledVector(x, 0.45);
  }
  /** Trecho da lâmina de um lado, no mundo: da base (`a`) à ponta (`b`). */
  gume(l, a, b) { if (this.lanca) { const m = this.ossos.Lanca.o.matrixWorld; a.copy(this.lanca.guarda).applyMatrix4(m); b.copy(this.lanca.ponta).applyMatrix4(m); return; } const f = this.fio[l], m = f.o.matrixWorld; a.copy(f.p[0]).applyMatrix4(m); b.copy(f.p[2]).applyMatrix4(m); }
  /** Boca de escapamento, no mundo: posição em `p` e sentido do vapor em `d`. */
  boca(b, p, d) { const m = b.o.matrixWorld; p.copy(b.p).applyMatrix4(m); d.copy(b.d).transformDirection(m); return p; }
  osso(n, alvo) { return alvo.setFromMatrixPosition((n === 'Lotus' ? this.lotus : this.ossos[n]?.o || ((this.soltos ??= {})[n] ??= this.corpo.getObjectByName(n))).matrixWorld); }
}
/** Corda de ossos: cada junta persegue, com mola própria, o lugar que teria se a corda fosse rígida. A ponta chega por último (3 a 5 quadros), não atravessa o chão e não entra no corpo.
 *  f: [molas da raiz, da ponta] em Hz · z: amortecimento · raio: distância do chão · prumo: 1 = pende para baixo, como uma corrente ·  ponta: comprimento do último osso, em relação ao penúltimo.
 *  manto(p, i): pano que cai das costas; só gira com o corpo em volta do eixo vertical, e a função tira cada ponto de dentro dele · livre: pende sem encostar em corpo nenhum. */
class Corda {
  constructor(ossos, corpo, op) {
    Object.assign(this, op); const P = ossos.map((o) => o.getWorldPosition(new T.Vector3())), n = ossos.length; P.push(P[n - 1].clone().addScaledVector(P[n - 1].clone().sub(P[n - 2]), op.ponta)); const pai = ossos[0].parent;
    this.o = ossos; this.L = ossos.map((_, i) => P[i].distanceTo(P[i + 1])); this.aberto = ossos.map((o) => o.quaternion.clone()); this.dir = ossos.map((o, i) => P[i + 1].clone().sub(P[i]).normalize().applyQuaternion(o.getWorldQuaternion(new T.Quaternion()).invert())); // sentido de cada osso, no espaço dele
    this.rel = P.slice(1).map((p) => p.sub(P[0])); this.pai = pai; this.corpo = corpo; this.repouso = corpo.getWorldQuaternion(new T.Quaternion()).invert(); this.X = this.rel.map(() => new T.Vector3()); this.V = this.rel.map(() => new T.Vector3()); this.solta = true; this.tremor = 0;
  }
  sacode(k) { this.tremor = Math.max(this.tremor, k); }
  /** `onda(i, v)`: mexe no alvo da junta i, nos eixos do personagem. `rigido`: 1 = parada na pose da folha. */
  passo(dt, onda, rigido) {
    const n = this.o.length, base = this.o[0].getWorldPosition(ca), giro = this.corpo.getWorldQuaternion(cg).multiply(this.repouso), origem = this.manto && ce.setFromMatrixPosition(this.corpo.matrixWorld), inv = ci.copy(giro).invert(), piso = this.raio; // giro do corpo em relação à pose T
    if (this.antes && this.antes.distanceTo(base) > 1.6) this.solta = true; (this.antes ??= new T.Vector3()).copy(base); let y = 0;
    for (let i = 0; i < n; i++) {
      const alvo = cb; if (this.prumo) { y += this.L[i]; alvo.set(0, -y, 0); } else { alvo.copy(this.rel[i]); onda?.(i + 1, alvo); alvo.applyQuaternion(giro); } alvo.add(base);
      const X = this.X[i], v = this.V[i]; if (this.solta) { X.copy(alvo); v.set(0, 0, 0); }
      else if (dt > 0) { const w = 2 * Math.PI * (this.f[0] + (this.f[1] - this.f[0]) * i / Math.max(1, n - 1)) * (1 + rigido), m = Math.ceil(dt / 0.009), h = dt / m; if (this.tremor > 0.01) v.add(cc.randomDirection().multiplyScalar(this.tremor * 0.5)); for (let j = 0; j < m; j++) { v.addScaledVector(cc.copy(alvo).sub(X), w * w * h).multiplyScalar(Math.exp(-2 * this.z * w * h)); X.addScaledVector(v, h); } }
      if (X.y < piso) { X.y = piso; v.y = Math.max(0, v.y); }
      // no espaço do corpo: a corrente não entra no peito, e a cauda não passa para a frente das pernas
      if (this.livre) continue; if (this.manto) { cc.copy(X).sub(origem).applyQuaternion(inv); this.manto(cc, i); X.copy(cc.applyQuaternion(giro).add(origem)); continue; }
      cc.copy(X).sub(base).applyQuaternion(inv); const z = this.rel[i].z; if (this.prumo ? cc.z < z - 0.015 : cc.z > z * 0.68) { cc.z = this.prumo ? z - 0.015 : z * 0.68; X.copy(cc.applyQuaternion(giro).add(base)); }
    }
    this.solta = false; this.tremor *= Math.exp(-9 * dt);
    this.pai.getWorldQuaternion(cq); const p = cd.copy(base);
    for (let i = 0; i < n; i++) { // cada osso vira para a junta seguinte, sem torcer
      const o = this.o[i]; cq2.copy(cq).multiply(this.aberto[i]); cc.copy(this.X[i]).sub(p).normalize(); if (p.y + cc.y * this.L[i] < piso) { cc.y = limita((piso - p.y) / this.L[i], -1, 0.9); const k = Math.hypot(cc.x, cc.z) || 1, q = Math.sqrt(Math.max(0, 1 - cc.y * cc.y)) / k; cc.x *= q; cc.z *= q; }
      cq3.setFromUnitVectors(cb.copy(this.dir[i]).applyQuaternion(cq2), cc).multiply(cq2); o.quaternion.copy(cq.invert()).multiply(cq3); cq.copy(cq3); p.addScaledVector(cc, this.L[i]);
    }
    this.o[0].updateMatrixWorld(true);
  }
}
const ce = new T.Vector3(), va2 = new T.Vector3(), cg = new T.Quaternion(), ci = new T.Quaternion(), ca = new T.Vector3(), cb = new T.Vector3(), cc = new T.Vector3(), cd = new T.Vector3(), cq = new T.Quaternion(), cq2 = new T.Quaternion(), cq3 = new T.Quaternion();
/** Caixas de colisão do próprio corpo, medidas na malha: peito, barriga e cabeça. As mãos e os cotovelos não entram nelas. */
function volumes(malha, esqueleto) {
  const G = malha.geometry, P = G.attributes.position, nomes = esqueleto.bones.map((b) => b.name.replace(/^mixamorig:?/, '')), de = { Spine2: 'Spine2', Spine1: 'Spine1', Spine: 'Spine1', Hips: 'Hips', Head: 'Head' }, cx = {}, h = nomes.indexOf('Head'), e = esqueleto.bones[h].scale.x, o = new T.Vector3().setFromMatrixPosition(esqueleto.boneInverses[h].clone().invert()).toArray(); // `e`: cabeça menor que a malha
  for (let i = 0; i < P.count; i++) { const n = de[nomes[G.userData.dono[i]]]; if (!n) continue; const b = cx[n] ??= [9, -9, 9, -9, 9, -9], p = [P.getX(i), P.getY(i), P.getZ(i)]; if (n === 'Head' && e !== 1) p.forEach((x, a) => { p[a] = o[a] + (x - o[a]) * e; }); p.forEach((x, a) => { b[a * 2] = Math.min(b[a * 2], x); b[a * 2 + 1] = Math.max(b[a * 2 + 1], x); }); }
  return Object.fromEntries(Object.entries(cx).map(([n, b]) => [n, [n, [0, 1, 2].map((a) => (b[a * 2 + 1] - b[a * 2]) / 2 * (n === 'Head' ? 0.95 : a === 1 ? 1 : 0.92)), [0, 1, 2].map((a) => (b[a * 2 + 1] + b[a * 2]) / 2)]]));
}
/** Quanto a mão aberta (ou a garra) passa do punho, medido na malha. */
function alcances(malha, esqueleto, sk) {
  const G = malha.geometry, P = G.attributes.position, nomes = esqueleto.bones.map((b) => b.name.replace(/^mixamorig:?/, '')), r = { Left: 0.2, Right: 0.2 }, p = new T.Vector3();
  for (let i = 0; i < P.count; i++) { const l = /^(Left|Right)Hand/.exec(nomes[G.userData.dono[i]])?.[1]; if (l) r[l] = Math.max(r[l], p.fromBufferAttribute(P, i).sub(sk.r[l + 'Hand']).dot(sk.braco[l].eixo)); }
  return r;
}
const MH = new T.Matrix4(), MI = new T.Matrix4(), v2 = new T.Vector3(), tmp = new T.Quaternion(), q2 = new T.Quaternion(), q3 = new T.Quaternion(), v = new T.Vector3(), pa = new T.Vector3(), pb = new T.Vector3(), pc = new T.Vector3(), pt = new T.Vector3(), BRANCO = new T.Color(1, 0.75, 0.6), CLARO = new T.Color(1, 1, 1);
