// Telas fora da luta: início, escolha do rival, torre, guarda-roupa, resultado, pausa e opções, e as provas de combo do treino.
// Aqui só se desenha e se recebe o toque; o estado do jogo fica em main.js, que entra como `J`.
import { NATUREZAS, ENERGIAS, CORPOS, corpoDe, trajesDe } from './naturezas.js';
import { KITS, SEQUENCIAS, danoDe, passosDe } from './golpes.js';
import { ESTILOS, estiloDe } from './estilos.js';
import { PINTURAS, ACABAMENTOS, COR_PINTURA } from './materiais.js';
import { PECAS_GATO } from './gato.js';
import { AURAS } from './auras.js';
import { GESTOS } from './animacoes/comum.js';
import { HORAS } from './arena.js';
import { perfil, CORES, PODER } from './perfil.js';
import { botaoDe, habilidadeDe, passivaDe, passivaDaAlma } from './botoes.js';

const IDS = Object.keys(NATUREZAS);
const $ = (s) => document.querySelector(s), copia = (o) => JSON.parse(JSON.stringify(o)), igual = (a, b) => JSON.stringify(a) === JSON.stringify(b), sorteia = (l) => l[Math.floor(Math.random() * l.length)];
/** Cria um elemento. Chaves com hífen e `role` viram atributos; o resto, propriedades. */
const el = (nome, p = {}, ...filhos) => { const e = document.createElement(nome); for (const [k, v] of Object.entries(p)) if (v !== null && v !== undefined) { if (k === 'class') e.className = v; else if (/-|role/.test(k)) e.setAttribute(k, v); else e[k] = v; } e.append(...filhos.flat().filter((f) => f !== null && f !== undefined && f !== false)); return e; };
const NS = 'http://www.w3.org/2000/svg', icone = (id, classe = '') => { if (id === 'soco') return desenho(id, classe); const s = document.createElementNS(NS, 'svg'), u = document.createElementNS(NS, 'use'); s.setAttribute('viewBox', '0 0 64 64'); s.setAttribute('aria-hidden', 'true'); if (classe) s.setAttribute('class', classe); u.setAttribute('href', '#i-' + id); s.append(u); return s; };
/** As cores do lutador num elemento: a do poder (--pod) e as três da foto de perfil. No corpo da página, valem para a tela inteira. */
const pinta = (e, id) => { const [a, b, m] = CORES[id]; for (const [k, v] of [['--pod', PODER[id]], ['--f1', a], ['--f2', b], ['--m', m]]) e.style.setProperty(k, v); };
/** Uma aba: desenho e nome. */
const abaDe = (id, nome, aberta, f) => el('button', { 'aria-pressed': aberta, onclick: f }, icone(id), el('span', {}, nome));
const enche = (e, ...filhos) => e.replaceChildren(...filhos.flat().filter(Boolean));
/** As fichas de uma sequência: um hexágono por golpe. */
const fichas = (via, feitos = 0) => [...via].map((c, i) => el('i', { class: 'ficha ' + c + (i < feitos ? ' feita' : ''), title: TOQUES[c] }, ESCRITO[c] || desenho({ S: 'soco', C: 'chute', F: 'forte', P: 'pulo', E: 'esquiva', H: 'habilidade' }[c])));
const ESCRITO = { D: 'Corre', T: 'Troca' }; // o que não tem botão nas folhas vai por escrito
/** A imagem de um botão. */
const desenho = (acao, classe = '', src = botaoDe(acao)) => el('img', { src, alt: '', draggable: false, class: classe });
/** Cada letra de um caminho, por extenso. D, P e E dizem de onde o golpe sai. */
const TOQUES = { S: 'Soco', C: 'Chute', F: 'Golpe forte', H: 'Habilidade', D: 'Correndo', P: 'No pulo (só na Lateral fixa)', E: 'Depois da esquiva', T: 'Troca de arma' };
/** As listas de golpes de um lutador: uma por arma, em quem troca de arma. */
const listasDe = (id) => NATUREZAS[id].posturas?.map((p) => ({ kit: p.kit, nome: p.postura })) || [{ kit: id, nome: '' }];
/** Todas as sequências dele, em ordem: { v, nome, kit, i (a arma com que começa) }. */
const sequenciasDe = (id) => listasDe(id).flatMap(({ kit }, i) => SEQUENCIAS[kit].map(([v, nome]) => ({ v, nome, kit, i })));

/** As técnicas de verdade por que uma sequência passa. */
const tecnicasDe = (kit, v) => passosDe(kit, v).map(([k, anim]) => ESTILOS[k].golpes[anim]).filter(Boolean).join(' · ');

/** Onde a câmera olha para mostrar cada parte do corpo: `y` altura, `z` aproximação, `a` lado. */
const FOCO = { gCabeca: [0.6, 0.23, 0.45], gRosto: [0.54, 0.19, 0.4], gPescoco: [0.46, 0.21, 0.4], gPeito: [0.36, 0.24, 0.45], gCostas: [0.42, 0.33, 2.3], gCauda: [0.4, 0.34, 2.2], gPatas: [0.3, 0.3, 0.7], gPelo: [0.38, 0.33, 0.75], cartola: [2.5, 0.75, 0.45], cachecol: [1.95, 0.75, 2.5], faixa: [0.95, 0.85, 2.7], costas: [1.75, 0.7, 2.8], cruz: [1.7, 0.62, 0.35], ombreira: [2, 0.62, 0.75], capa: [1.5, 1, 2.6], nemes: [2.52, 0.62, 0.45], colar: [1.95, 0.55, 0.35], bracal: [1.3, 0.7, -0.7], faixas: [1.45, 0.75, 0.7], grevas: [0.55, 0.65, 0.45], topo: [2.38, 0.66, 0.45], crista: [2.42, 0.66, 0.45], correntes: [1.8, 0.7, 0.4], mascara: [2.25, 0.42, 0.4], rosto: [2.2, 0.5, 0.35], capuz: [2.3, 0.48, 0.4], tabardo: [0.95, 0.75, 0.3], saiote: [0.95, 0.85, 1.1], espada: [0.95, 0.95, -0.7], machado: [1.5, 1.15, -0.4], orelhas: [2.4, 0.5, 0.55], coleira: [2.05, 0.6, 0.35], algemas: [1.3, 0.7, -0.7], cinto: [1.4, 0.65, 0.35], tornozeleiras: [0.4, 0.6, 0.5], cauda: [1, 0.9, 2.5], dorso: [1.75, 0.78, 2.75], canos: [1.75, 0.7, 2.6], flanco: [1.95, 0.68, 0.6], ombros: [1.95, 0.6, 0.55], ombreiras: [1.95, 0.6, 0.55], frisos: [1.95, 0.6, 0.55], alcas: [1.8, 0.6, 0.3], peito: [1.75, 0.6, 0.35], bracos: [1.35, 0.7, -0.7], engrenagens: [1.45, 0.75, 0.7], cravos: [1.1, 0.75, -0.6], laminas: [1.2, 0.85, 0.75], escudo: [1.25, 0.85, 0.85], emblema: [1.25, 0.7, 0.95], cintura: [1.15, 0.6, 0.35], cinturao: [1.2, 0.6, 0.35], tanga: [1, 0.65, 0.3], placas: [1, 0.65, 0.6], pernas: [0.75, 0.7, 0.4], joelheiras: [0.7, 0.55, 0.45], aletas: [0.6, 0.6, 0.6], pes: [0.35, 0.5, 0.5], brincos: [2.28, 0.42, 0.75], broche: [2.07, 0.36, 0.2], casaco: [1.1, 1.15, 0.45], corrente: [1.45, 0.5, 0.4], aneis: [1.15, 0.5, -0.5], punhos: [1.3, 0.62, -0.5] };
/** O osso em que fica o ponto de toque de cada peça. Peças do mesmo osso dividem um ponto. */
const OSSO = { nemes: 'Head', colar: 'Spine2', bracal: 'RightForeArm', faixas: 'LeftArm', grevas: 'RightLeg', topo: 'Head', crista: 'Head', correntes: 'Spine2', mascara: 'Head', orelhas: 'Head', capuz: 'Head', tabardo: 'Hips', saiote: 'Hips', espada: 'RightHand', machado: 'RightHand', coleira: 'Spine2', algemas: 'RightForeArm', cinto: 'Hips', tornozeleiras: 'RightFoot', cauda: 'Cauda3', dorso: 'RightArm', canos: 'RightArm', flanco: 'LeftArm', ombros: 'LeftArm', ombreiras: 'LeftArm', frisos: 'LeftArm', peito: 'Spine2', alcas: 'Spine2', bracos: 'RightForeArm', laminas: 'RightForeArm', engrenagens: 'RightForeArm', cravos: 'RightHand', escudo: 'LeftHand', emblema: 'LeftHand', cintura: 'Hips', cinturao: 'Hips', tanga: 'Hips', placas: 'LeftUpLeg', pernas: 'LeftUpLeg', joelheiras: 'RightLeg', aletas: 'RightLeg', pes: 'RightFoot', brincos: 'LeftBrinco', broche: 'Gravata', casaco: 'LeftAbaF2', corrente: 'Corrente2', aneis: 'RightHand', punhos: 'LeftForeArm' };
const EM_PE = /^g(Costas|Cauda|Patas|Pelo)$/; // peças do gato do Espantalho que se veem melhor com ele de pé
const NOVOS = { topo: 'Cabeça', dorso: 'Costas', flanco: 'Ombros', emblema: 'Brasão' };

/** Força, velocidade, defesa e alcance de cada corpo, tirados dos números do jogo e postos numa escala de 3 a 10. */
const ATRIBUTOS = (() => {
  const nomes = ['Força', 'Velocidade', 'Defesa', 'Alcance'], q = Object.fromEntries(IDS.map((id) => {
    const n = NATUREZAS[id], P = n.posturas || [n], g = listasDe(id).flatMap(({ kit }) => Object.entries(KITS[kit])).filter(([v]) => /^[SCF]+$/.test(v)).map(([, x]) => x), media = (f) => g.reduce((s, x) => s + f(x), 0) / g.length;
    return [id, [media((x) => x.dano) + KITS[id].H.reduce((s, h) => s + h.dano, 0) * 0.08, P.reduce((s, p) => s + p.velocidade, 0) / P.length * 20 / media((x) => x.saq[0] + x.saq[2] * 0.4), n.vida / 12000 + n.mitiga * 2 + (n.armadura ? 0.1 : 0), 2 + Math.max(...P.map((p) => p.alcance + (p.haste || 0) + (p.foice || 0) * 0.65 + (p.bala ? 0.2 : 0))) + ((n.garra || 0) + (n.lamina || 0)) * 0.7]];
  }));
  return Object.fromEntries(IDS.map((id) => [id, nomes.map((n, i) => { const t = IDS.map((x) => q[x][i]), a = Math.min(...t), b = Math.max(...t); return [n, Math.round(3 + 7 * (q[id][i] - a) / (b - a))]; })]));
})();

export function criarTelas(J) {
  const { som, opcoes, recordes } = J, eu = () => J.escolha.eu, nat = () => NATUREZAS[eu()], visual = () => J.visuais[eu()];
  const toca = (f, s = 'toque') => (e) => { som(s); f(e); };

  // ---------- início ----------
  let guia = 'perfil', visto = '';
  let arma = 0;
  const estrelas = (id) => sequenciasDe(id).filter(({ v, kit }) => recordes.provas[kit]?.includes(v)).length, subiu = (id) => recordes.torre[corpoDe(id)] || 0, venceuTorre = (id) => subiu(id) >= J.ANDARES;
  /** O cartão mostra o nome curto (Imperial, Lord); o inteiro está na ficha. */
  function cartao(id, ligado, f, nome = NATUREZAS[id].nome) { return el('button', { class: 'retrato' + (venceuTorre(id) ? ' ouro' : ''), 'aria-pressed': ligado, 'aria-label': nome, onclick: f }, perfil(id), el('span', {}, nome.split(' ').pop())); }
  /** O último traje usado de cada corpo, para ele voltar vestido quando for escolhido de novo. */
  const usado = {}, lembra = (id) => { usado[corpoDe(id)] = id; return id; }, traje = (corpo) => usado[corpo] || corpo;
  /** Botões para trocar o traje do mesmo corpo. Some quando ele só tem um. */
  function trajes(e, id, f) { const l = trajesDe(id); e.hidden = l.length < 2; e.replaceChildren(...(l.length < 2 ? [] : l.map((x) => el('button', { textContent: NATUREZAS[x].traje, 'aria-pressed': x === id, onclick: toca(() => x !== id && f(x)) })))); }
  function inicio(txt) {
    if (txt) $('#sub').textContent = txt; const id = lembra(eu()), n = nat(), veste = (x) => J.comCarga(x, () => { if (x !== eu()) { J.troca('eu', x); inicio(); } J.cutuca(); });
    pinta(document.body, id); if (id !== visto) { visto = id; const f = $('#ficha'); f.classList.remove('troca'); void f.offsetWidth; f.classList.add('troca'); }
    $('#nome').textContent = n.nome; $('#nome').classList.toggle('longo', n.nome.length > (trajesDe(id).length > 1 ? 8 : 11)); $('#emblema').src = habilidadeDe(id); $('#q-torre').textContent = `${Math.min(subiu(id), J.ANDARES)}/${J.ANDARES}`; $('#q-treino').textContent = `${estrelas(id)}/${sequenciasDe(id).length}`; $('#apelido').textContent = n.apelido || ''; $('#tipo').textContent = n.tipo;
    $('#elenco').replaceChildren(...CORPOS.map((x) => cartao(traje(x), x === corpoDe(id), toca(() => veste(traje(x)))))); trajes($('#trajes'), id, veste);
    $('#guias').replaceChildren(...[['perfil', 'Perfil', 'perfil'], ['golpes', 'Golpes', 'soco']].map(([g, t, i]) => abaDe(i, t, g === guia, toca(() => { guia = g; inicio(); })))); $('#menu').classList.toggle('lista', guia === 'golpes');
    const f = $('#folha'); f.scrollTop = 0;
    if (guia === 'golpes') return f.replaceChildren(listaDeGolpes(id, (v, i) => J.ensaia(v, i)), el('p', { class: 'nota' }, 'Toque num golpe para ver.'));
    const dom = (t, d, i, arte) => d && el('div', { class: 'dom' + (arte ? ' ativa' : '') }, i ? icone(i) : desenho('', t === 'Passiva' ? 'solta' : '', t === 'Passiva' ? passivaDe(id) : botaoDe('habilidade')), arte && desenho('', 'arte', arte), el('em', {}, t), el('h3', {}, d[0]), el('p', {}, d[1][0].toUpperCase() + d[1].slice(1)));
    const comAlmas = (e, n) => { if (n.posturas?.[0].propria) e.append(el('ul', { class: 'das-almas' }, n.posturas.map((p, i) => el('li', {}, desenho('', '', passivaDaAlma(i)), p.propria)))); return e; };
    f.replaceChildren(el('dl', { class: 'barras' }, ATRIBUTOS[id].map(([t, v]) => el('div', {}, el('dt', {}, t), el('dd', { role: 'img', 'aria-label': v + ' de 10' }, Array.from({ length: 10 }, (_, i) => { const x = el('i', { class: i < v ? 'v' : '' }); x.style.setProperty('--v', i); return x; })), el('b', { 'aria-hidden': 'true' }, String(v)))),
    ), ...[dom('Estilo de luta', [estiloDe(id).nome, estiloDe(id).texto], 'soco'), comAlmas(dom('Passiva', n.passiva, ''), n), dom('Habilidade', n.ativa, '', habilidadeDe(id))].filter(Boolean),
      el('dl', { class: 'feitos' }, [['Torre', `${Math.min(subiu(id), J.ANDARES)}/${J.ANDARES}`], ['Combos', `${estrelas(id)}/${sequenciasDe(id).length}`], ['30 s', J.milhar(recordes.relogio[id] || 0)]].map(([t, v]) => el('div', {}, el('dt', {}, t), el('dd', {}, String(v))))));
  }
  /** A lista de golpes com nome. Quem troca de arma tem uma lista por arma, atrás de três botões. Quem se transforma tem tudo numa lista só, com a forma `vez` em cima: forma não se escolhe, só se alcança pela transformação. */
  function listaDeGolpes(id, f, vez = 0) {
    const listas = listasDe(id), caixa = el('div', { class: 'golpeario' }); if (arma >= listas.length) arma = 0;
    const lista = (qual) => el('ul', { class: 'golpes' }, sequenciasDe(id).filter((x) => x.i === qual).map(({ v, nome, kit, i }) => { const feito = recordes.provas[kit]?.includes(v), dano = J.milhar(danoDe(kit, v)), tec = tecnicasDe(kit, v), dentro = [el('span', { class: 'gn' }, nome, feito && icone('estrela', 'est')), tec && el('span', { class: 'gt' }, tec), el('span', { class: 'gf' }, fichas(v)), danoDe(kit, v) > 0 && el('span', { class: 'gd' }, dano)]; return el('li', {}, f ? el('button', { 'aria-label': `${nome}: ${[...v].map((c) => TOQUES[c].toLowerCase()).join(', ')}.${tec ? ` Técnicas: ${tec.replaceAll(' · ', ', ')}.` : ''} ${danoDe(kit, v) > 0 ? ` Dano ${dano}` : ''}`, onclick: toca(() => f(v, i)) }, dentro) : el('div', {}, dentro)); }));
    const escola = (kit) => el('p', { class: 'escola' }, el('b', {}, ESTILOS[kit].nome), el('span', {}, ESTILOS[kit].texto));
    if (NATUREZAS[id].codigo) { const como = (bs, t) => el('p', { class: 'como' }, ...bs.map((b) => desenho(b)), el('span', {}, t)), troca = ['defesa', 'agarrar'], volta = () => como(['defesa', 'defesa', 'habilidade'], 'volta à base'); enche(caixa, ...[vez, ...listas.keys()].filter((i, j, l) => l.indexOf(i) === j).flatMap((i) => [el('h3', { class: 'forma' }, ['Na base', 'Transformado no Zero', 'Transformado no Colosso', 'Transformado no Espectro'][i]), ...[[como(['habilidade'], 'transforma no Zero, ou na última forma usada'), como(troca, 'transforma na forma seguinte')], [como(troca, 'vira o Colosso'), volta()], [como(troca, 'vira o Espectro'), volta()], [como(troca, 'vira o Zero'), volta()]][i], escola(listas[i].kit), lista(i)])); return caixa; }
    const poe = () => enche(caixa, listas.length > 1 && el('div', { class: 'seg armas', role: 'group', 'aria-label': 'Arma' }, listas.map((l, i) => el('button', { textContent: l.nome, 'aria-pressed': i === arma, onclick: toca(() => { arma = i; poe(); if (f) J.arma(i); }) }))), escola(listas[arma].kit), lista(arma)); poe(); return caixa;
  }
  $('#lutar').onclick = toca(() => { J.duelo(); vez = 1; rivais(); }, 'abre'); $('#dupla-b').onclick = toca(() => { J.duelo(true); prontos.fill(false); vez = /^pad/.test(J.jogs.fontes[0] || '') ? 1 : 0; rivais(); }, 'abre');
  $('#torre-b').onclick = toca(() => { J.modo('torre'); torre(); }, 'abre');
  $('#treino').onclick = () => J.iniciar('treino');
  $('#visual').onclick = toca(() => abreRoupas('menu'), 'abre');

  // ---------- rival ----------
  /** Com dois jogadores, cada lado escolhe o seu: pelo toque, quem estiver marcado (`vez`); pelo controle, o dono dele. */
  let vez = 1; const prontos = [false, false], dele = (j) => (j ? J.escolha.rival : eu()), poe = (j, id) => J.comCarga(lembra(id), () => { J.troca(j ? 'rival' : 'eu', lembra(id)); prontos[j] = false; rivais(); (j ? J.rival : J.heroi).provocar(); });
  const nomeVisao = () => 'Visão: ' + J.VISOES.find(([k]) => k === J.visao())[1].toLowerCase(), giraVisao = () => { const l = J.VISOES.map(([k]) => k); J.poeVisao(l[(l.indexOf(J.visao()) + 1) % l.length]); $('#vs-visao').textContent = $('#p-visao').textContent = nomeVisao(); };
  $('#vs-visao').onclick = $('#p-visao').onclick = toca(giraVisao); for (const j of [0, 1]) { const [f, c] = $('#lado' + j).children; f.onclick = toca(() => { vez = j; rivais(); }); c.onclick = toca(() => { J.jogs.troca(j); prontos.fill(false); rivais(); }); }
  function rivais() {
    const d = J.dupla, r = lembra(J.escolha.rival), quem = d ? vez : 1; for (const [q, id, l] of [['eu', eu(), 0], ['ou', r, 1]]) { pinta($('#lado' + l), id); $('#vs').style.setProperty('--pod' + l, PODER[id]); $('#vs-' + q).textContent = NATUREZAS[id].nome; $(`#vs-${q}-t`).textContent = NATUREZAS[id].apelido || NATUREZAS[id].tipo; }
    const muda = (id) => poe(quem, id), falta = d && J.jogs.fontes.some((f) => !f); $('#vs-t').textContent = d ? 'Dois jogadores' : 'Escolha o rival'; $('#vs').classList.toggle('dois', d); $('#niveis').hidden = d; $('#vs-visao').textContent = nomeVisao();
    for (const j of [0, 1]) { const e = $('#lado' + j), [f, c] = e.children, s = J.jogs.fontes[j]; f.disabled = !d; e.classList.toggle('vez', d && vez === j); e.classList.toggle('pronto', d && prontos[j]); c.hidden = !d; c.classList.toggle('falta', !s); c.replaceChildren(el('b', {}, 'J' + (j + 1)), prontos[j] ? 'Pronto' : J.jogs.nomeDa(s)); c.setAttribute('aria-label', `Jogador ${j + 1} usa: ${J.jogs.nomeDa(s)}. Trocar`); }
    const nota = $('#vs-nota'); nota.hidden = !falta; if (falta) nota.textContent = J.jogs.controles.bloqueado ? 'Esta página não deixa ler controles. Abra o arquivo do jogo direto no navegador.' : 'Ligue o controle por Bluetooth (no PS4, segure Share e PS até a luz piscar) e aperte um botão dele.';
    pinta(document.body, eu()); trajes($('#vs-trajes'), dele(quem), muda); $('#rivais').replaceChildren(...CORPOS.map((id) => { const c = cartao(traje(id), id === corpoDe(dele(quem)), toca(() => muda(traje(id)))); if (d) for (const j of [0, 1]) if (corpoDe(dele(j)) === id) c.classList.add('j' + j); return c; }), el('button', { class: 'retrato surpresa', 'aria-label': d ? 'Sortear' : 'Sortear o rival', onclick: toca(() => muda(sorteia(IDS.filter((x) => x !== dele(quem))))) }, el('i', { class: 'perfil' }, el('b'), icone('dado')), el('span', {}, 'Sortear')));
    $('#niveis').replaceChildren(...Object.entries(J.NIVEIS).map(([n, o]) => el('button', { textContent: o.nome, 'aria-pressed': n === opcoes.nivel, onclick: toca(() => { opcoes.nivel = n; J.salvaOpcoes(); rivais(); }) })));
  }
  $('#comecar').onclick = () => { if (!J.dupla) return J.iniciar('luta'); const j = J.jogs.fontes.findIndex((f) => !f); if (j >= 0) { som('quebra'); J.avisa(`Falta o controle do jogador ${j + 1}`, 1.8); return; } J.iniciar('dupla'); };
  /** O controle na tela de dois jogadores: a cruz passa os lutadores do dono dele, L1 e R1 trocam o traje, ✕ confirma (com os dois prontos, a luta começa) e ○ volta. */
  function comControle(p, d, n) {
    const j = J.jogs.fontes.indexOf(p.fonte); if (n.includes(1)) { if (j >= 0 && prontos[j]) { prontos[j] = false; som('toque'); rivais(); } else { som('toque'); J.abrirMenu(); } return true; } if (n.includes(3)) { som('toque'); giraVisao(); return true; } if (j < 0) return true;
    const passa = (l, s) => { const i = l.indexOf(dele(j)); return l[(Math.max(0, i) + s + l.length) % l.length]; }; if (d?.[0] && !prontos[j]) { som('toque'); vez = j; const l = CORPOS.map(traje), i = CORPOS.indexOf(corpoDe(dele(j))); poe(j, l[(i + d[0] + l.length) % l.length]); }
    if ((n.includes(4) || n.includes(5) || d?.[1]) && !prontos[j]) { const l = trajesDe(dele(j)); if (l.length > 1) { som('toque'); vez = j; poe(j, passa(l, n.includes(4) || d?.[1] < 0 ? -1 : 1)); } }
    if (n.includes(0) || n.includes(9)) { prontos[j] = true; som('estrela'); rivais(); if (n.includes(9) || J.jogs.fontes.every((f, i) => prontos[i] || !/^pad/.test(f || '')) && J.jogs.fontes.every((f) => /^pad/.test(f || ''))) $('#comecar').click(); } return true;
  }
  /** Um controle foi ligado, desligado ou trocado. */
  function controles() { if (J.estado === 'vs') { rivais(); } if (!$('#ajustes').hidden) ajustes(true); }
  document.querySelectorAll('.volta').forEach((b) => { b.onclick = toca(() => J.abrirMenu()); });

  // ---------- torre ----------
  const NUMERO = { 7: 'Sete', 8: 'Oito', 9: 'Nove', 10: 'Dez' };
  let andar = 0;
  function torre(escolhido) {
    const id = eu(), feitos = Math.min(subiu(id), J.ANDARES), topo = Math.min(feitos, J.ANDARES - 1); andar = escolhido ?? topo; const lista = J.andares(id);
    $('#torre-txt').textContent = feitos >= J.ANDARES ? `${NATUREZAS[id].nome} chegou ao topo. Repita o andar que quiser.` : `${NUMERO[J.ANDARES] || J.ANDARES} rivais, cada um mais forte. Vencer o último libera o acabamento Ouro.`;
    $('#andares').replaceChildren(...lista.map((a, i) => el('li', {}, el('button', { class: (i < feitos ? 'feito' : '') + (i > feitos ? ' fechado' : ''), disabled: i > feitos, 'aria-pressed': i === andar, onclick: toca(() => torre(i)) }, el('b', {}, String(i + 1)), perfil(a.id, a.sombra), el('span', {}, a.nome), i < feitos ? icone('estrela', 'est') : i > feitos ? icone('cadeado') : null))).reverse());
    pinta($('#torre .painel'), lista[andar].id); $('#subir').textContent = `Lutar no ${andar + 1}º andar`; J.mostraAndar(lista[andar]); $('#andares [aria-pressed=true]').scrollIntoView({ block: 'nearest' });
  }
  $('#subir').onclick = () => J.iniciar('torre', andar);

  // ---------- resultado ----------
  function resultado({ venceu, titulo, sub, dados, botoes }) {
    pinta($('#resultado'), J.vencedor.id); $('#resultado').classList.toggle('perdeu', !venceu); $('#r-titulo').textContent = titulo; $('#r-sub').textContent = sub;
    $('#r-dados').replaceChildren(...dados.map(([t, v, marca]) => el('div', { class: marca ? 'marca' : '' }, el('dt', {}, t), el('dd', {}, v))));
    $('#r-acoes').replaceChildren(...botoes.map(([t, f], i) => el('button', { class: i ? '' : 'forte', textContent: t, onclick: toca(f) })));
  }

  // ---------- pausa ----------
  /** `j`: quem pausou; a lista de golpes é a dele. */
  function pausa(j = 0) { const l = j ? J.rival : J.heroi; arma = l.postura; $('#p-de').textContent = J.dupla ? `Golpes do jogador ${j + 1}: ${l.nat.nome}` : 'Golpes'; $('#p-visual').hidden = J.dupla; $('#p-visao').textContent = nomeVisao(); $('#p-golpes').replaceChildren(listaDeGolpes(l.id, null, l.postura)); $('#p-golpes').scrollTop = 0; }
  $('#continuar').onclick = () => J.continuar(); $('#p-sair').onclick = toca(() => J.abrirMenu()); $('#p-visual').onclick = toca(() => abreRoupas('pausa'), 'abre'); $('#p-ajustes').onclick = $('#ajustar').onclick = toca(() => ajustes(true), 'abre');

  // ---------- opções ----------
  const escolhe = (nome, chave, lista) => el('div', { class: 'opcao' }, el('span', {}, nome), el('div', { class: 'seg', role: 'group', 'aria-label': nome }, lista.map(([v, t]) => el('button', { textContent: t, 'aria-pressed': opcoes[chave] === v, onclick: toca(() => { opcoes[chave] = v; J.salvaOpcoes(); ajustes(true); }) }))));
  const liga = (nome, chave, id) => el('label', { class: 'opcao' }, el('span', {}, nome), el('input', { type: 'checkbox', id, checked: opcoes[chave], onchange: (e) => { opcoes[chave] = e.target.checked; J.salvaOpcoes(); som('toque'); } }));
  /** Os botões do controle: um toque na ação e o próximo botão apertado passa a ser o dela. */
  const ACOES = { soco: 'Soco', chute: 'Chute', forte: 'Golpe forte (segure)', habilidade: 'Habilidade', defesa: 'Defesa (segure)', esquiva: 'Esquiva', pulo: 'Pulo (Lateral fixa)', agarrar: 'Agarrar', troca: 'Trocar de arma ou de alma', provoca: 'Provocar', pausa: 'Pausar' }; let ouvindo = null;
  function doControle() {
    const C = J.jogs.controles, l = C.lista, nota = C.bloqueado || !C.existe ? 'Esta página não deixa ler controles. Abra o arquivo do jogo direto no navegador.' : l.length ? l.map((p) => J.jogs.nomeDa(p.fonte)).join(', ') + '. Toque numa ação e aperte o botão que quer para ela.' : 'Ligue o controle por Bluetooth nas configurações do aparelho (no PS4, segure Share e PS até a luz piscar) e aperte um botão dele aqui.';
    return [el('h3', {}, 'Controle'), el('p', { class: 'nota' }, nota), el('div', { id: 'botoes-c' }, Object.entries(ACOES).map(([a, t]) => el('button', { disabled: !l.length, 'aria-pressed': ouvindo === a, onclick: toca(() => { ouvindo = a; C.escuta((n) => { ouvindo = null; J.jogs.remapeia(a, n); som('estrela'); ajustes(true); }); ajustes(true); }) }, el('b', {}, ouvindo === a ? '…' : J.jogs.sinal(a)), t))), el('button', { class: 'corte', textContent: 'Botões de fábrica', onclick: toca(() => { ouvindo = null; C.escuta(null); J.jogs.padrao(); ajustes(true); }) })];
  }
  let pagina = 'som';
  function ajustes(abre) {
    if (!abre) { ouvindo = null; J.jogs.controles.escuta(null); }
    const a = $('#ajustes'), era = a.hidden; a.hidden = !abre; if (!abre) { $(document.body.classList.contains('pausa') ? '#p-ajustes' : '#ajustar').focus({ preventScroll: true }); return; }
    const c = $('#aj-corpo'), y = c.scrollTop, cheio = (e) => e.style.setProperty('--v', e.value + '%'), corre = (nome, chave) => { const r = el('input', { type: 'range', min: 0, max: 100, value: opcoes[chave] * 100, 'aria-label': nome, oninput: (e) => { cheio(r); opcoes[chave] = e.target.value / 100; opcoes.mudo = false; J.salvaOpcoes(); }, onchange: () => som('toque') }); cheio(r); return el('div', { class: 'opcao' }, el('span', {}, nome), r); };
    const paginas = {
      som: ['Som', 'som', () => [corre('Música', 'musica'), corre('Efeitos', 'volume'), el('h3', {}, 'Créditos dos sons'), el('p', { class: 'creditos' }, '“Oculus Audio Pack 01”, Oculus VR, LLC (CC BY), recortado e tratado. Earshot, de Leon Lin (MIT). Kenney, SFX Kit da Wyzowl e autores do OpenGameArt e do Freesound: qubodup, rubberduck, craigsmith, felix.blume, wilhellboy, Ben Jaszczak (Free Firearm Sound Library), BenjaminNelan, OwlishMedia, brunoboselli, tranzfusion, lolamadeus, utsuru, JappeHallunken e Pixel-boy (CC0).')]],
      imagem: ['Imagem', 'camera', () => [escolhe('Hora do dia', 'hora', Object.entries(HORAS).map(([k, h]) => [k, h.nome])), escolhe('Qualidade', 'leve', [[false, 'Completa'], [true, 'Leve']]), liga('Tremor da tela', 'tremor', 'tremor'), liga('Câmera lenta', 'lento', 'lento')]],
      luta: ['Luta', 'soco', () => [escolhe('Visão da luta', 'visao', J.VISOES), escolhe('Visão com dois jogadores', 'visao2', J.VISOES), liga('Entrada dos lutadores', 'entrada', 'cena-entrada'), liga('Finalização', 'final', 'cena-final')]],
      comandos: ['Comandos', 'controle', () => [...(J.toque() ? [escolhe('Botões na tela', 'botoes', [['p', 'Pequenos'], ['m', 'Médios'], ['g', 'Grandes']]), liga('Controles para canhoto', 'canhoto', 'canhoto'), ...(navigator.vibrate ? [liga('Vibrar nos golpes', 'vibra', 'vibra')] : [])] : []), ...doControle(), ...(J.toque() ? [] : [el('h3', {}, 'Teclado'), el('dl', { id: 'teclas' }, [['W A S D', 'mover'], ['J ou clique', 'soco'], ['K', 'chute'], ['I ou botão do meio', 'golpe forte (segure para carregar)'], ['L', 'habilidade'], ['U', 'agarrar'], ['Q ou botão direito', 'defesa'], ['Shift', 'esquiva'], ['Espaço', 'pular (só na Lateral fixa)'], ['E', 'trocar de arma (Sombra)'], ['L', 'transformar (Kaelen)'], ['Q, Q, L', 'voltar da transformação (Kaelen)'], ['T', 'provocar'], ['P ou Esc', 'pausar'], ['Setas e 1 a 9', 'jogador 2, no teclado numérico']].map(([t, d]) => el('div', {}, el('dt', {}, t), el('dd', {}, d))))])]],
    };
    $('#aj-guias').replaceChildren(...Object.entries(paginas).map(([k, [t, i]]) => abaDe(i, t, k === pagina, toca(() => { if (k !== pagina) { pagina = k; ouvindo = null; J.jogs.controles.escuta(null); c.scrollTop = 0; } ajustes(true); }))));
    c.replaceChildren(...paginas[pagina][2]());
    c.scrollTop = y; if (era) $('#aj-fecha').focus({ preventScroll: true });
  }
  $('#aj-fecha').onclick = toca(() => ajustes(false)); $('#ajustes').addEventListener('pointerdown', (e) => { if (e.target.id === 'ajustes') ajustes(false); });
  $('#ajustes').addEventListener('keydown', (e) => { // o foco não sai da janela aberta
    if (e.code === 'Escape') { e.stopPropagation(); ajustes(false); } if (e.key !== 'Tab') return; const f = [...$('#ajustes').querySelectorAll('button,input')], i = f.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); }
  });
  $('#mudo').onclick = () => { opcoes.mudo = !opcoes.mudo; J.salvaOpcoes(); som('toque'); };

  // ---------- guarda-roupa ----------
  let grupo = 'conjuntos', aba = 'topo', abaG = 'gPelo', volta = 'menu', historia = [], fila = [], pontos = []; const fotos = new Map();
  const CABIDES = 3, chaveCabide = () => 'arena-personagem-cabides-' + eu(), cabides = () => { const l = J.le(chaveCabide()); return Array.from({ length: CABIDES }, (_, i) => (l[i] ? J.atualiza(eu(), l[i]) : null)); };
  const PECAS = () => { const n = nat(), v = visual(), s = Object.keys(n.abas).filter((k) => typeof v[k] !== 'string'), c = J.modelos[eu()].catalogo; return [...Object.keys(NOVOS).filter((k) => c[k]).map((k) => [k, NOVOS[k]]), ...s.map((k) => [k, n.abas[k]])]; };
  function abreRoupas(de) { volta = de; historia = []; J.palco.roda = J.palco.vroda = 0; J.palco.gira = false; J.modo('visual'); grupo = 'conjuntos'; desenha(true); }
  /** Muda o visual, guardando o anterior para desfazer. */
  /** Peças que se atravessam não ficam juntas (`brigam`, na natureza): sai a que não é `fica`, a que a pessoa acabou de escolher. */
  function separa(v, fica) { const slot = (x) => x.split(':')[0], tem = (x) => { const [s, o] = x.split(':'); return v[s]?.op && (!o || v[s].op === o); }; for (const [a, b] of nat().brigam || []) if (tem(a) && tem(b)) v[slot(slot(b) === fica ? a : b)].op = null; }
  function muda(f, foco) { const antes = copia(visual()); f(visual()); if (igual(antes, visual())) return; historia.push(antes); if (historia.length > 40) historia.shift(); veste(); if (foco) olha(foco); desenha(); }
  const veste = () => { J.heroi.b.vestir(visual()); J.guarda(); };
  let posando = 0; const olha = (s) => { const [y, z, a] = nat().foco?.[s] || FOCO[s] || [1.35, 1, 0.35]; Object.assign(J.palco, { y, z: s?.[0] === 'g' && s in PECAS_GATO || s === 'gPelo' ? Math.max(z, 0.29) : z, alvo: a }); if (J.arma({ espada: 1, escudo: 1, machado: 2 }[s] || 0)) posando = 0.7; }; // as fotos esperam a arma se formar
  /** Cor da peça ou da zona: amostras prontas, a de fábrica e uma livre. */
  function cores(nome, lista, atual, poe, fabrica) {
    const livre = el('input', { type: 'color', value: atual || '#888888', 'aria-label': 'Outra cor para ' + nome.toLowerCase(), oninput: (e) => { poe(visual(), e.target.value); J.heroi.b.vestir(visual()); }, onchange: () => { J.guarda(); desenha(); } }); livre.onpointerdown = () => historia.push(copia(visual()));
    return el('div', { class: 'cores' }, el('span', {}, nome), el('div', { class: 'amostras' }, fabrica && el('button', { class: 'cor padrao', 'aria-pressed': !atual, 'aria-label': 'Cor de fábrica', onclick: toca(() => muda((v) => poe(v, null))) }, icone('nada')), lista.map((c) => { const b = el('button', { class: 'cor', 'aria-pressed': c === atual, 'aria-label': 'Cor ' + c, onclick: toca(() => muda((v) => poe(v, c))) }); b.style.setProperty('--cor', c); return b; }), el('label', { class: 'livre', title: 'Outra cor' }, livre)));
  }
  /** Cartão com a foto do lutador usando aquilo. */
  function carta(rotulo, on, f, v, foco, extra) {
    const c = el('canvas', { width: 132, height: 132 }), [y, z, a, gato] = foco, chave = eu() + z + '|' + a + JSON.stringify(v); const b = el('button', { class: 'carta', 'aria-pressed': on, onclick: toca(f) }, v ? c : el('i', { class: 'vazio' }, icone(extra || 'nada')), el('span', {}, rotulo));
    if (v) { if (fotos.has(chave)) { c.getContext('2d').drawImage(fotos.get(chave), 0, 0); c.classList.add('ok'); } else fila.push({ c, v, chave, foco: { y, d: 6.7 * z, a, gato, fundo: CORES[eu()][1] } }); } return b;
  }
  const com = (f) => { const v = copia(visual()); f(v); return v; }, limpa = (v) => { for (const s of ['aura']) v[s] = { op: null, cor: null }; return v; };
  function desenha(novo) {
    const id = eu(), n = nat(), v = visual(), cat = J.modelos[id].catalogo, a = $('#armario'), y = novo ? 0 : a.scrollTop, rola = $('#abas')?.scrollLeft || 0; fila = []; if (!PECAS().some(([k]) => k === aba)) aba = PECAS()[0][0]; if (grupo === 'gato' && !n.gato) grupo = 'conjuntos'; // cada corpo e cada traje têm as suas peças
    $('#grupos').replaceChildren(...[['conjuntos', 'Conjuntos', 'roupa'], ['pecas', 'Peças', 'peca'], ['cores', 'Cores', 'cor'], ['pintura', 'Pintura', 'pincel'], ['extras', 'Extras', 'aura'], ...(n.gato ? [['gato', 'Gato', 'gato']] : [])].map(([g, t, i]) => abaDe(i, t, g === grupo, toca(() => { grupo = g; olha(g === 'pecas' ? aba : g === 'gato' ? abaG : null); desenha(true); })))); $('#grupos').classList.toggle('seis', !!n.gato); J.soGato(grupo === 'gato' ? (EM_PE.test(abaG) ? 'empe' : 'senta') : null);
    pinta(document.body, id); $('#desfazer').disabled = !historia.length; const corpo = [1.35, 1, 0.45, n.gato && 'junto'], paleta = (k) => n.paletas[k] || (k === 'energia' ? ENERGIAS : n.paletas['']);
    if (novo && !/^(pecas|gato)$/.test(grupo)) olha(null);
    if (grupo === 'conjuntos') {
      const c = cabides(); const tr = el('div', { class: 'seg', role: 'group', 'aria-label': 'Traje' }); trajes(tr, id, (x) => { historia = []; J.comCarga(lembra(x), () => { J.troca('eu', lembra(x)); som('abre'); desenha(true); }); }); enche(a, !tr.hidden && [el('h3', {}, 'Traje'), tr, el('h3', {}, 'Conjuntos')], el('div', { class: 'cartas' }, Object.entries(n.conjuntos).map(([nome, k]) => carta(nome, igual(k, v), () => muda(() => { J.visuais[id] = copia(k); }), limpa(copia(k)), corpo))),
        el('h3', {}, 'Meus visuais'), el('div', { class: 'cartas' }, c.map((k, i) => { const t = 'Visual ' + (i + 1), guardar = () => { c[i] = copia(visual()); J.grava(chaveCabide(), Object.fromEntries(c.map((x, j) => [j, x]))); som('estrela'); desenha(); };
          return el('div', { class: 'cabide' }, carta(k ? t : 'Guardar aqui', !!k && igual(k, v), k ? () => muda(() => { J.visuais[id] = { ...copia(v), ...copia(k) }; }) : guardar, k && limpa(copia(k)), corpo, 'guarda'), k && el('button', { class: 'quadrado', 'aria-label': `Guardar o visual atual no lugar do ${t.toLowerCase()}`, onclick: guardar }, icone('guarda'))); })));
    } else if (grupo === 'pecas') {
      const s = PECAS(), p = v[aba], ops = [...(n.fixos?.includes(aba) ? [] : [{ opcao: null, rotulo: 'Nada' }]), ...cat[aba], ...(n.sem?.[aba] ? [{ opcao: null, rotulo: n.sem[aba] }] : [])], f = n.foco?.[aba] || FOCO[aba] || corpo, info = cat[aba].find((o) => o.opcao === p.op);
      enche(a, el('div', { class: 'linha', id: 'abas' }, s.map(([k, t]) => el('button', { textContent: t, 'aria-pressed': k === aba, onclick: toca(() => { aba = k; olha(k); desenha(); }) }))),
        el('div', { class: 'cartas', id: 'opcoes' }, ops.map((o) => carta(o.rotulo, p.op === o.opcao, () => muda((x) => { x[aba].op = o.opcao; separa(x, aba); }, aba), o.opcao && limpa(com((x) => { x[aba].op = o.opcao; })), f))), p.op && cores('Cor da peça', paleta(aba), p.cor, (x, c) => { x[aba].cor = c; }, true));
    } else if (grupo === 'gato') {
      const s = abaG, p = v[s], pelo = s === 'gPelo', f = [FOCO[s][0], FOCO[s][1] * 0.74, FOCO[s][2], 'so'], pal = (k) => n.paletas[k] || n.paletas.gPeca, soPelo = (x) => { for (const [k, q] of Object.entries(x)) if (k[0] !== 'g' && q && typeof q === 'object') x[k] = { op: null, cor: null }; return x; }; // na foto o dono não aparece: sem as peças dele, o visual é um só para todas
      enche(a, el('div', { class: 'linha', id: 'abas' }, Object.entries({ gPelo: 'Pelo', ...PECAS_GATO }).map(([k, t]) => el('button', { textContent: t, 'aria-pressed': k === s, onclick: toca(() => { abaG = k; olha(k); desenha(); }) }))),
        el('div', { class: 'cartas', id: 'opcoes' }, [{ opcao: null, rotulo: pelo ? 'Liso' : 'Nada' }, ...cat[s]].map((o) => carta(o.rotulo, p.op === o.opcao, () => muda((x) => { x[s].op = o.opcao; }, s), (pelo || o.opcao) && soPelo(com((x) => { x[s].op = o.opcao; })), f))),
        ...(pelo ? [cores('Cor do pelo', pal('gPelo'), p.cor, (x, c) => { x.gPelo.cor = c; }, true), p.op && cores('Cor das manchas', pal('gMancha'), v.gMancha.cor, (x, c) => { x.gMancha.cor = c; }, true), cores('Cor do fogo', ENERGIAS, v.gBrasa.cor, (x, c) => { x.gBrasa.cor = c; }, true)] : [p.op && !/^(sino|estopa)$/.test(p.op) && cores('Cor da peça', pal('gPeca'), p.cor, (x, c) => { x[s].cor = c; }, true)]));
    } else if (grupo === 'cores') enche(a, ...Object.entries({ ...n.abas, metal: v.metal ? n.abas.metal || 'Metais' : undefined }).filter(([k, t]) => t && typeof v[k] === 'string').map(([k, t]) => cores(t, paleta(k), v[k], (x, c) => { x[k] = c; })));
    else if (grupo === 'pintura') {
      const p = v.pintura, ouro = venceuTorre(id); enche(a, el('div', { class: 'cartas' }, [[null, 'Liso'], ...PINTURAS].map(([k, t]) => carta(t, p.op === k, () => muda((x) => { x.pintura.op = k; }), limpa(com((x) => { x.pintura.op = k; })), corpo))), p.op && p.op !== 'veios' && cores('Cor da pintura', [COR_PINTURA, '#e0a03a', '#c0392b', '#2f6d88', '#3f7a4a', '#6b4a8a', '#23242c', '#e58ab0'], p.cor || COR_PINTURA, (x, c) => { x.pintura.cor = c; }),
        el('h3', {}, 'Acabamento'), el('div', { class: 'cartas' }, ACABAMENTOS.map(([k, t]) => { const preso = k === 'ouro' && !ouro; const b = carta(t, v.acabamento === k, preso ? () => J.avisa('Vença a Torre com ' + n.nome, 1.6) : () => muda((x) => { x.acabamento = k; }), limpa(com((x) => { x.acabamento = k; })), corpo); if (preso) { b.classList.add('presa'); b.append(icone('cadeado', 'cad')); } return b; })));
    } else {
      const lista = (campo) => el('div', { class: 'linha' }, GESTOS.map(([k, t]) => el('button', { textContent: k === 'propria' && campo === 'provoca' && n.terror ? n.terror.nome : t, 'aria-pressed': v[campo] === k, onclick: toca(() => { muda((x) => { x[campo] = k; }); J.gesto(campo === 'vitoria' && k === 'propria' ? 'vitoria' : k); }) })));
      enche(a, el('h3', {}, 'Aura'), el('div', { class: 'linha' }, [[null, 'Nenhuma'], ...AURAS].map(([k, t]) => el('button', { textContent: t, 'aria-pressed': v.aura.op === k, onclick: toca(() => muda((x) => { x.aura.op = k; })) }))), v.aura.op && cores('Cor da aura', ENERGIAS, v.aura.cor, (x, c) => { x.aura.cor = c; }, true), el('h3', {}, 'Provocação'), lista('provoca'), el('p', { class: 'nota' }, n.terror ? `${n.terror.nome}: uma figura gigante se ergue atrás dele, rende o dobro de energia e amedronta quem estiver por perto.` : 'Na luta, provocar até o fim rende energia.'), el('h3', {}, 'Comemoração'), lista('vitoria'));
    }
    a.scrollTop = y; if ($('#abas')) $('#abas').scrollLeft = rola; marca();
  }
  /** Pontos de toque sobre o corpo, um por osso. */
  function marca() {
    const g = {}; if (grupo === 'pecas') for (const [k, t] of PECAS()) (g[nat().ossos?.[k] || OSSO[k] || 'Hips'] ??= []).push([k, t]);
    pontos = Object.entries(g).map(([osso, l]) => ({ osso, b: el('button', { class: l.some(([k]) => k === aba) ? 'on' : '', title: l.map(([, t]) => t).join(', '), tabIndex: -1, onclick: toca(() => { const i = l.findIndex(([k]) => k === aba); aba = l[(i + 1) % l.length][0]; olha(aba); desenha(); }) }) })); $('#pontos').replaceChildren(...pontos.map((p) => p.b));
  }
  function sortear() {
    const n = nat(), cat = J.modelos[eu()].catalogo, sim = (p) => Math.random() < p;
    muda((v) => {
      if (n.gato) { const P = n.paletas; for (const s of ['gPelo', ...Object.keys(PECAS_GATO)]) v[s] = { op: sim(s === 'gPelo' ? 0.7 : 0.5) ? sorteia(cat[s]).opcao : null, cor: sim(s === 'gPelo' ? 0.7 : 0.3) ? sorteia(P[s] || P.gPeca) : null }; v.gMancha = { op: null, cor: sim(0.7) ? sorteia(P.gMancha) : null }; v.gBrasa = { op: null, cor: sim(0.4) ? sorteia(ENERGIAS) : null }; if (grupo === 'gato') return; }
      for (const k of Object.keys(n.abas)) if (typeof v[k] === 'string') v[k] = sorteia(n.paletas[k] || (k === 'energia' ? ENERGIAS : n.paletas['']));
      for (const [k] of PECAS()) { const fixo = n.fixos?.includes(k), novo = k in NOVOS; v[k] = { op: fixo || sim(novo ? 0.45 : 0.6) ? sorteia(cat[k]).opcao : null, cor: sim(0.3) ? sorteia(n.paletas[k] || n.paletas['']) : null }; }
      separa(v);
      v.pintura = { op: sim(0.55) ? sorteia(PINTURAS)[0] : null, cor: sorteia([...n.paletas.pele, ...ENERGIAS]) }; v.acabamento = sorteia(ACABAMENTOS.filter(([k]) => k !== 'ouro' || venceuTorre(eu())))[0]; v.aura = { op: sim(0.4) ? sorteia(AURAS)[0] : null, cor: null }; v.provoca = sorteia(GESTOS)[0]; v.vitoria = sorteia(GESTOS)[0];
    }); J.cutuca();
  }
  $('#sortear').onclick = toca(sortear, 'abre'); $('#desfazer').onclick = toca(() => { if (!historia.length) return; J.visuais[eu()] = historia.pop(); veste(); desenha(); });
  $('#girar').onclick = toca((e) => { J.palco.gira = !J.palco.gira; e.currentTarget.setAttribute('aria-pressed', J.palco.gira); }); $('#testar').onclick = () => J.iniciar('treino');
  $('#testar').hidden = false; $('#pronto').onclick = toca(() => { J.modo(volta); if (volta === 'menu') inicio(); });

  // ---------- provas de combo, no treino ----------
  const prova = { n: 0, feitos: 0, tempo: null }, atual = () => { const l = sequenciasDe(eu()); return l[prova.n % l.length]; };
  function provas() {
    const { v, nome, kit, i } = atual(), feito = recordes.provas[kit]?.includes(v), armas = nat().posturas; $('#pv-nome').replaceChildren(nome, ...(feito ? [icone('estrela', 'est')] : [])); const nota = [nat().codigo ? J.heroi.postura !== i && ['Volte à base: Defesa, Defesa, Habilidade', 'Vire o Zero: ' + (J.heroi.postura ? 'Defesa + Agarrar' : 'Habilidade'), 'Vire o Colosso: Defesa + Agarrar', 'Vire o Espectro: Defesa + Agarrar' + (J.heroi.postura === 1 ? ', duas vezes' : '')][i] : armas && 'Começa com: ' + armas[i].postura, v[0] === 'P' && opcoes.visao !== 'lateral' && 'Só na visão Lateral fixa'].filter(Boolean).join(' · '); $('#pv-arma').textContent = nota; $('#pv-arma').hidden = !nota;
    $('#pv-fichas').replaceChildren(...fichas(v, prova.feitos)); $('#pv-rival').textContent = 'Rival: ' + { parado: 'parado', defende: 'defende', luta: 'luta' }[J.treino.rival];
  }
  const passa = (d) => { const n = sequenciasDe(eu()).length; prova.n = (prova.n + d + n) % n; prova.feitos = 0; J.arma(atual().i); provas(); };
  $('#pv-ant').onclick = toca(() => passa(-1)); $('#pv-prox').onclick = toca(() => passa(1)); $('#pv-ver').onclick = toca(() => { const { v, i } = atual(); J.ensaia(v, i); });
  $('#pv-rival').onclick = toca(() => { const l = ['parado', 'defende', 'luta']; J.treino.rival = l[(l.indexOf(J.treino.rival) + 1) % 3]; provas(); }); $('#pv-tempo').onclick = toca(() => J.relogio());
  /** Um golpe do herói acertou: `via` = caminho até ele ('SSC') ou as etapas da habilidade ('HH'). As trocas de arma (T) do meio da sequência já foram marcadas em `trocou`. */
  function acertou(via) {
    const { v, nome, kit, i } = atual(), limpo = v.replaceAll('T', ''); let n = 0; if (limpo.startsWith(via)) { let k = via.length; while (k > 0) if (v[n++] !== 'T') k--; const armaCerta = (i + (v.slice(0, n).match(/T/g) || []).length) % listasDe(eu()).length; if (kit !== eu() || nat().posturas) if (J.heroi.postura !== armaCerta) n = 0; }
    if (n === prova.feitos) return; prova.feitos = n; provas(); if (n < v.length || J.ensaiando()) return;
    const l = recordes.provas[kit] ??= [], novo = !l.includes(v); if (novo) { l.push(v); J.salvaRecordes(); } som('estrela'); prova.tempo = 1.2;
  }
  /** O herói trocou de arma: marca a troca, se a prova pedia uma; se não, mostra a primeira sequência da arma nova. Quando a transformação acaba, a prova da forma continua à espera dele. */
  function trocou(i) { if (!J.treino.on || J.estado !== 'luta' || J.ensaiando()) return; const { v } = atual(); if (v[prova.feitos] === 'T') prova.feitos++; else if (!prova.tempo && atual().i !== i && !(nat().codigo && !i)) { prova.n = sequenciasDe(eu()).findIndex((x) => x.i === i); prova.feitos = 0; } provas(); }
  $('#provoca').onclick = () => J.heroi.provocar();

  // ---------- a cada quadro ----------
  const ponto = J.vetor();
  function passo(dt) {
    if (J.estado === 'visual') {
      if ((posando -= dt) <= 0 && fila.length) { const f = fila.shift(); J.fotografa(f.c, f.v, f.foco); const g = el('canvas', { width: 132, height: 132 }); g.getContext('2d').drawImage(f.c, 0, 0); fotos.set(f.chave, g); if (fotos.size > 160) fotos.delete(fotos.keys().next().value); f.c.classList.add('ok'); }
      const r = pontos.length && $('#roupas .palco').getBoundingClientRect(); for (const { osso, b } of pontos) { J.heroi.b.osso(osso, ponto); if (osso === 'RightArm') ponto.y += 0.3; const q = J.naTela(ponto); b.style.transform = `translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px)`; b.style.visibility = q.y > r.top + 4 && q.y < r.bottom - 4 && q.x > r.left && q.x < r.right ? '' : 'hidden'; }
    }
    if (J.estado === 'luta' && J.treino.on) {
      if (prova.tempo > 0) { prova.tempo -= dt; if (prova.tempo <= 0) passa(1); } else if (prova.feitos && !J.heroi.acao && !J.heroi.cadeia && !J.combo) { prova.feitos = 0; if (nat().posturas) J.arma(atual().i); provas(); }
    }
  }
  return { inicio, rivais, controles, escolhe: comControle, torre, resultado, pausa, provas: () => { prova.feitos = 0; prova.tempo = null; prova.n %= sequenciasDe(eu()).length; J.arma(atual().i); provas(); }, acertou, trocou, passo, ajustes, fechaAjustes: () => { if (!$('#ajustes').hidden) ajustes(false); } };
}
