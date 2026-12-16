// Renderizador de cartas ECLIPSE: composição por camadas com os componentes originais do assets.zip.
// Ordem das camadas: ilustração → moldura derivada → placa de nome → escudo de rank → faixa de estrelas →
// faixa de categoria/naipe/subtipo → painel de efeito → células de atributos.
import { D } from '../../shared/engine/index.js';
import artManifest from '../../shared/art-manifest.js';
import { settings } from './store.js';

const A = 'assets/';
const CP = A + 'ECLIPSE_componentes_PNG/';
const GEN = A + 'generated/';
export const ASSET = {
  back: A + 'ECLIPSE_verso_atributos_PNG/01_verso/verso_original.png',
  frame: { ataque: GEN + 'frames/frame_ataque.png', defesa: GEN + 'frames/frame_defesa.png', armadilha: GEN + 'frames/frame_armadilha.png', especial: GEN + 'frames/frame_especial.png' },
  plate: { marfim: CP + 'Placas_de_nome/03_placa_nome_marfim.png', azul: CP + 'Placas_de_nome/02_placa_nome_azul.png', vermelha: CP + 'Placas_de_nome/01_placa_nome_vermelha.png' },
  rankBase: { prata: CP + 'Bases_de_rank/04_base_rank_prata.png', dourada: CP + 'Bases_de_rank/05_base_rank_dourada.png', azul: CP + 'Bases_de_rank/06_base_rank_azul.png', vermelha: CP + 'Bases_de_rank/07_base_rank_vermelha_dourada.png', roxa: GEN + 'rank/base_rank_roxa.png' },
  rankLetter: { F: '09_rank_F', E: '10_rank_E', D: '11_rank_D', C: '12_rank_C', B: '13_rank_B', A: '14_rank_A', S: '15_rank_S', 'S+': '16_rank_S_mais', EX: '17_rank_EX', 'EX+': '18_rank_EX_mais' },
  faixa: { ataque: CP + 'Faixas_de_texto/12_faixa_carta_de_ataque.png', defesa: CP + 'Faixas_de_texto/13_faixa_carta_de_defesa.png', armadilha: CP + 'Faixas_de_texto/14_faixa_carta_de_armadilha.png', especial: CP + 'Faixas_de_texto/15_faixa_carta_especial.png' },
  efeito: CP + 'Faixas_de_texto/16_faixa_efeito.png',
  subtipo: [CP + 'Bases_de_subtipo/09_base_subtipo_1.png', CP + 'Bases_de_subtipo/10_base_subtipo_2.png', CP + 'Bases_de_subtipo/11_base_subtipo_3.png'],
  band: GEN + 'band_stars_empty.png',
  star: GEN + 'star_single.png',
  suitBig: { '♠': A + 'ECLIPSE_simbolos_PNG/01_naipes_grandes/01_espada.png', '♥': A + 'ECLIPSE_simbolos_PNG/01_naipes_grandes/02_coracao.png', '♣': A + 'ECLIPSE_simbolos_PNG/01_naipes_grandes/03_paus.png', '♦': A + 'ECLIPSE_simbolos_PNG/01_naipes_grandes/04_ouro.png' },
  suitSmall: { '♠': A + 'ECLIPSE_simbolos_PNG/02_naipes_pequenos/01_espada.png', '♥': A + 'ECLIPSE_simbolos_PNG/02_naipes_pequenos/02_coracao.png', '♣': A + 'ECLIPSE_simbolos_PNG/02_naipes_pequenos/03_paus.png', '♦': A + 'ECLIPSE_simbolos_PNG/02_naipes_pequenos/04_ouro.png' },
  icon: { atk: A + 'ECLIPSE_verso_atributos_PNG/02_icones/ATK.png', def: A + 'ECLIPSE_verso_atributos_PNG/02_icones/DEF.png', hp: A + 'ECLIPSE_verso_atributos_PNG/02_icones/HP.png', pwr: A + 'ECLIPSE_verso_atributos_PNG/02_icones/PWR.png' },
  label: { atk: A + 'ECLIPSE_verso_atributos_PNG/03_letras/ATK_texto.png', def: A + 'ECLIPSE_verso_atributos_PNG/03_letras/DEF_texto.png', hp: A + 'ECLIPSE_verso_atributos_PNG/03_letras/HP_texto.png', pwr: A + 'ECLIPSE_verso_atributos_PNG/03_letras/PWR_texto.png' },
  digit: (k, n) => `${GEN}digits/${k}/${n}.png`,
  gem: { azul: A + 'ECLIPSE_simbolos_PNG/03_gemas_e_estrelas/01_gema_azul.png', vermelha: A + 'ECLIPSE_simbolos_PNG/03_gemas_e_estrelas/02_gema_vermelha.png', verde: A + 'ECLIPSE_simbolos_PNG/03_gemas_e_estrelas/03_gema_verde.png' },
  divider: A + 'ECLIPSE_simbolos_PNG/04_ornamentos/03_divisor_central_largo.png',
  dividerThin: A + 'ECLIPSE_simbolos_PNG/04_ornamentos/02_divisor_central_fino.png',
  header: A + 'ECLIPSE_simbolos_PNG/05_extra/01_cabecalho_original.png',
  outerFrame: A + 'ECLIPSE_verso_atributos_PNG/04_ornamentos/moldura_decorativa_externa.png',
  ornL: A + 'ECLIPSE_elementos_PNG/19_ornamento_esquerdo.png',
  ornR: A + 'ECLIPSE_elementos_PNG/20_ornamento_direito.png',
};
ASSET.rankImg = (r) => (ASSET.rankLetter[r] ? `${A}ECLIPSE_elementos_PNG/${ASSET.rankLetter[r]}.png` : null);

// Base do escudo por rank (PROPOSTA visual configurável — ver docs/ARTE.md)
export function rankBaseFor(rank) {
  if (['F', 'E', 'D'].includes(rank)) return ASSET.rankBase.prata;
  if (['C', 'B'].includes(rank)) return ASSET.rankBase.azul;
  if (rank === 'A' || rank === 'S+') return ASSET.rankBase.dourada;
  if (rank === 'S') return ASSET.rankBase.roxa;
  return ASSET.rankBase.vermelha;
}

const TIPO_LABEL = { magia: 'Magia', magia_rapida: 'Magia Rápida', buff: 'Bênção', buff_rapido: 'Bênção Rápida', debuff: 'Maldição', equipamento: 'Equipamento', armadilha: 'Armadilha', contra_armadilha: 'Contra-armadilha', suporte_fisico: 'Suporte' };
export const CAT_LABEL = { ataque: 'Carta de Ataque', defesa: 'Carta de Defesa', armadilha: 'Carta de Armadilha', especial: 'Carta Especial' };

const artById = {};
for (const e of artManifest.entries) artById[e.cardId] = e;
// artes importadas pelo usuário (IndexedDB) — preenchidas por store.loadImportedArts()
export const importedArt = {};

export function artFor(id, { crimson = false } = {}) {
  const key = crimson ? id + '_carmesim' : id;
  if (importedArt[key]) return { kind: importedArt[key].kind || 'illustration', url: importedArt[key].url, anchor: importedArt[key].anchor || 'center 30%' };
  let e = artById[key];
  if (!e || !(e.status === 'approved' || (e.status === 'review' && settings.get('referenceArts')))) return null;
  // carta completa do autor (padrão) × ilustração montada em camadas (opção em Configurações)
  if (e.imageKind === 'full_card' && e.illustration && settings.get('preferIllustration')) return { kind: 'illustration', url: e.illustration.path, anchor: e.illustration.anchor };
  if (!e.path) return null;
  return { kind: e.imageKind, url: e.path, mini: e.mini || null, anchor: e.anchor, slots: e.statSlots || null };
}

function el(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; }
function img(src, cls, alt = '') { const i = document.createElement('img'); i.src = src; i.alt = alt; i.draggable = false; i.decoding = 'async'; if (cls) i.className = cls; return i; }
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** números com os dígitos tingidos oficiais */
export function digits(kind, value) {
  const wrap = el('span', 'digits d-' + kind);
  const s = value === null || value === undefined ? '—' : String(Math.max(0, Math.floor(value)));
  wrap.setAttribute('aria-label', s);
  if (s === '—') { wrap.textContent = '—'; return wrap; }
  wrap.style.setProperty('--n', s.length);
  for (const ch of s) wrap.appendChild(img(ASSET.digit(kind, ch), 'dg'));
  return wrap;
}

function statCell(kind, value, opts = {}) {
  const c = el('div', `stat stat-${kind}` + (opts.mod > 0 ? ' up' : opts.mod < 0 ? ' down' : ''));
  c.appendChild(img(ASSET.icon[kind], 'stat-ico'));
  c.appendChild(img(ASSET.label[kind], 'stat-lbl', kind.toUpperCase()));
  c.appendChild(digits(kind, value));
  return c;
}

function placeholderArt(d, crimson) {
  const p = el('div', `art-ph ph-${d.categoria}${crimson ? ' ph-crimson' : ''}`);
  p.appendChild(img(ASSET.suitBig[d.naipe], 'ph-suit'));
  const who = d.personagem_id || d.personagem || '';
  p.appendChild(el('div', 'ph-who', esc(who || TIPO_LABEL[d.tipo] || '')));
  p.appendChild(el('div', 'ph-note', 'Arte em produção'));
  return p;
}

function effectText(d) {
  const x = d.display || {};
  const parts = [];
  if (x.invocacao && d.suprema) parts.push(`<b class="t-inv">Ascensão:</b> ${esc(x.invocacao)}`);
  if (x.passiva) parts.push(`<b class="t-pas">Passiva:</b> ${esc(x.passiva)}`);
  if (x.efeito) parts.push(esc(x.efeito));
  if (x.afinidade) parts.push(`<b class="t-afi">Afinidade:</b> ${esc(x.afinidade)}`);
  if (x.consequencia) parts.push(`<b class="t-con">Consequência:</b> ${esc(x.consequencia)}`);
  if (!parts.length) parts.push(esc(d.efeito || ''));
  return parts.join('<br>');
}

/**
 * Cria o elemento visual de uma carta.
 * @param {string|null} id  ID do catálogo (null/'UNK' = verso)
 * @param {object} o  { size:'full'|'mini', live:{atk,def,hp,maxHp,baseAtk,baseDef}, crimson, uid }
 */
export function renderCard(id, o = {}) {
  const root = el('div', 'card');
  if (o.uid) root.dataset.uid = o.uid;
  if (!id || id === 'UNK' || !D(id)) {
    root.classList.add('card-back');
    root.appendChild(img(ASSET.back, 'back-img', 'Verso da carta'));
    return root;
  }
  const d = D(id);
  root.dataset.id = id;
  root.classList.add('cat-' + d.categoria, 'size-' + (o.size || 'full'));
  if (d.suprema) root.classList.add('supreme');
  if (o.crimson) root.classList.add('crimson');
  const art = artFor(id, { crimson: o.crimson });
  // Modalidade A: arte de carta completa (001–004, referência), usada como face inteira
  if (art && art.kind === 'full_card') {
    root.classList.add('full-art');
    const face = img(art.url, 'full-img', d.nome_completo);
    if (art.mini) { face.srcset = `${art.mini} 512w, ${art.url} 1024w`; face.sizes = o.size === 'mini' ? '170px' : '340px'; }
    root.appendChild(face);
    // números desenhados pelo jogo sobre as caixas da arte (valores atuais do duelo)
    if (art.slots) root.appendChild(statOverlay(d, art.slots, o.live, o.crimson));
    if (o.live && o.size === 'mini') root.appendChild(liveBadges(d, o.live));
    return root;
  }
  // 1. ilustração
  const artBox = el('div', 'c-art');
  if (art) { const i = img(art.url, 'art-img', ''); i.style.objectPosition = art.anchor || 'center 30%'; artBox.appendChild(i); }
  else artBox.appendChild(placeholderArt(d, o.crimson));
  root.appendChild(artBox);
  // 2. moldura derivada 2:3
  root.appendChild(img(ASSET.frame[d.categoria], 'c-frame'));
  // 3. placa de nome
  const plate = el('div', 'c-name');
  plate.appendChild(img(d.suprema ? ASSET.plate.vermelha : Number(id) >= 106 ? ASSET.plate.azul : ASSET.plate.marfim, 'plate-img'));
  const nm = el('div', 'name-txt');
  const nmEl = el('div', 'nm', esc(d.nome));
  nmEl.style.fontSize = Math.min(7.6, 40 / (d.nome.length * 0.66)).toFixed(2) + 'cqw';
  nm.appendChild(nmEl);
  if (d.titulo) { const tt = el('div', 'tt', esc(d.titulo)); tt.style.fontSize = Math.min(2.55, 44 / (d.titulo.length * 0.66)).toFixed(2) + 'cqw'; nm.appendChild(tt); }
  plate.appendChild(nm);
  root.appendChild(plate);
  // 4. escudo de rank
  const rk = el('div', 'c-rank');
  rk.appendChild(img(rankBaseFor(d.rank), 'rank-base'));
  const ri = ASSET.rankImg(d.rank);
  if (ri) rk.appendChild(img(ri, 'rank-letter', 'Rank ' + d.rank));
  root.appendChild(rk);
  // 5. estrelas = nível (somente cartas com nível)
  const band = el('div', 'c-stars');
  if (d.nivel) {
    band.classList.add('n' + d.nivel);
    for (let i = 0; i < d.nivel; i++) band.appendChild(img(ASSET.star, 'star'));
    band.setAttribute('aria-label', `Nível ${d.nivel}`);
  }
  root.appendChild(band);
  // 6. faixa de categoria + naipe + subtipo
  const cat = el('div', 'c-band');
  const f = el('div', 'band-cat'); f.appendChild(img(ASSET.faixa[d.categoria], '', CAT_LABEL[d.categoria])); cat.appendChild(f);
  cat.appendChild(img(ASSET.suitSmall[d.naipe], 'band-suit'));
  const sub = el('div', 'band-sub');
  sub.appendChild(img(ASSET.subtipo[d.categoria === 'ataque' ? 0 : d.categoria === 'defesa' ? 1 : 2], ''));
  sub.appendChild(el('span', '', esc(d.fisico || d.tipo === 'combatente' ? (d.raca || '').toUpperCase() : (TIPO_LABEL[d.tipo] || d.tipo).toUpperCase())));
  cat.appendChild(sub);
  root.appendChild(cat);
  // 7. painel de efeito
  const panel = el('div', 'c-panel');
  const ef = el('div', 'ef-plate'); ef.appendChild(img(ASSET.efeito, '', 'Efeito')); panel.appendChild(ef);
  const txt = el('div', 'ef-text', effectText(d));
  // textos longos: reduz a fonte proporcionalmente (o texto integral fica sempre no painel de detalhe)
  const len = txt.textContent.length;
  if (len > 300) txt.style.setProperty('--ef-size', Math.max(1.95, 3.05 * Math.sqrt(300 / len)).toFixed(2) + 'cqw');
  panel.appendChild(txt);
  root.appendChild(panel);
  // 8. atributos: combatente ATK/DEF/HP/PWR; 005/038 sem ATK; magia/armadilha só PWR
  const stats = el('div', 'c-stats');
  const L = o.live || {};
  const phys = d.tipo === 'combatente' || d.tipo === 'suporte_fisico';
  if (phys) {
    if (d.atk !== null && d.atk !== undefined) stats.appendChild(statCell('atk', L.atk ?? d.atk, { mod: L.atk !== undefined ? L.atk - d.atk : 0 }));
    stats.appendChild(statCell('def', L.def ?? d.def, { mod: L.def !== undefined ? L.def - d.def : 0 }));
    stats.appendChild(statCell('hp', L.hp ?? d.hp, { mod: L.hp !== undefined && L.hp < (L.maxHp ?? d.hp) ? -1 : 0 }));
  }
  stats.appendChild(statCell('pwr', d.pwr));
  stats.classList.add('cells-' + stats.children.length);
  stats.style.setProperty('--k', stats.children.length === 3 ? 3.4 : stats.children.length === 1 ? 2.5 : 4);
  root.appendChild(stats);
  if (o.live && o.size === 'mini') root.appendChild(liveBadges(d, o.live));
  return root;
}

/** selos de atributos ao vivo para cartas pequenas na arena */
// valores-base da Forma Carmesim (motor: core.stats) para exibição fora do duelo
const CRIMSON_BASE = { atk: 4160, def: 2400, hp: 2400 };
/** números dinâmicos sobre as caixas ATK/DEF/HP/PWR de uma carta completa (posições em statSlots, 0–1) */
function statOverlay(d, slots, live, crimson) {
  const L = live || {};
  const base = { atk: crimson ? CRIMSON_BASE.atk : d.atk, def: crimson ? CRIMSON_BASE.def : d.def, hp: crimson ? CRIMSON_BASE.hp : d.hp, pwr: d.pwr };
  const cur = { atk: L.atk ?? base.atk, def: L.def ?? base.def, hp: L.hp ?? base.hp, pwr: base.pwr };
  const ref = { atk: L.baseAtk ?? base.atk, def: L.baseDef ?? base.def, hp: L.maxHp ?? base.hp, pwr: base.pwr };
  const wrap = el('div', 'fo-stats');
  for (const [k, sl] of Object.entries(slots)) {
    if (cur[k] === null || cur[k] === undefined) continue;
    const v = Math.max(0, Math.floor(cur[k]));
    const n = String(v).length;
    const box = el('div', `fo-stat fo-${k}` + (v > ref[k] ? ' up' : v < ref[k] ? ' down' : ''));
    // faixa livre [L, R]: começa onde os dígitos impressos começavam (não invade o ícone) e cresce para a direita
    const L0 = sl.L ?? sl.x, R0 = sl.R ?? sl.x + Math.max(sl.maxW, sl.w), mw = R0 - L0;
    box.style.left = (L0 * 100).toFixed(2) + '%';
    box.style.width = (mw * 100).toFixed(2) + '%';
    box.style.top = (sl.y * 100).toFixed(2) + '%';
    // altura do dígito em cqw (carta 2:3 → altura = 150cqw), limitada pela largura disponível
    box.style.setProperty('--dg-h', Math.min(sl.h * 150 * 1.02, (mw * 100) / (n * 0.74)).toFixed(2) + 'cqw');
    box.appendChild(digits(k, v));
    wrap.appendChild(box);
  }
  return wrap;
}

function liveBadges(d, L) {
  const b = el('div', 'live');
  if (L.atk !== null && L.atk !== undefined) b.appendChild(el('span', 'lv lv-atk' + (L.atk > (L.baseAtk ?? d.atk) ? ' up' : L.atk < (L.baseAtk ?? d.atk) ? ' down' : ''), String(L.atk)));
  if (L.def !== null && L.def !== undefined) b.appendChild(el('span', 'lv lv-def' + (L.def > (L.baseDef ?? d.def) ? ' up' : L.def < (L.baseDef ?? d.def) ? ' down' : ''), String(L.def)));
  if (L.hp !== null && L.hp !== undefined) {
    const hp = el('span', 'lv lv-hp', String(L.hp));
    const bar = el('i', 'hpbar'); bar.style.setProperty('--hp', Math.max(0, Math.min(1, L.hp / (L.maxHp || d.hp || 1))));
    hp.appendChild(bar); b.appendChild(hp);
  }
  return b;
}

/** texto completo para o painel de detalhes */
export function cardDetailHTML(id, live = null) {
  const d = D(id); if (!d) return '';
  const x = d.display || {};
  const rows = [];
  const add = (k, v) => { if (v) rows.push(`<div class="dt-row"><span class="dt-k">${k}</span><span class="dt-v">${esc(v)}</span></div>`); };
  rows.push(`<div class="dt-head"><div class="dt-id">${d.id} · ${d.naipe} · ${CAT_LABEL[d.categoria]}</div><h3>${esc(d.nome_completo)}</h3><div class="dt-sub">Rank <b>${d.rank}</b>${d.nivel ? ` · Nível ${d.nivel}` : ''} · ${esc(d.raridade || '')} · PWR ${d.pwr}</div></div>`);
  if (d.tipo === 'combatente' || d.tipo === 'suporte_fisico') {
    rows.push(`<div class="dt-stats">${d.atk !== null && d.atk !== undefined ? `<span class="s-atk">ATK ${live?.atk ?? d.atk}${live && live.atk !== d.atk ? ` <small>(base ${d.atk})</small>` : ''}</span>` : ''}<span class="s-def">DEF ${live?.def ?? d.def}${live && live.def !== d.def ? ` <small>(base ${d.def})</small>` : ''}</span><span class="s-hp">HP ${live?.hp ?? d.hp}/${live?.maxHp ?? d.hp}</span></div>`);
    add('Raça', d.raca);
  } else add('Tipo', TIPO_LABEL[d.tipo] || d.tipo);
  add(d.suprema ? 'Ascensão' : 'Invocação', x.invocacao);
  add('Passiva', x.passiva);
  add('Efeito', x.efeito || d.efeito);
  add('Afinidade', x.afinidade);
  add('Consequência', x.consequencia);
  add('Nota', x.nota);
  const art = artById[id];
  rows.push(`<div class="dt-art">Arte: ${art && art.path ? (art.status === 'review' ? 'referência em revisão (Modalidade A)' : 'aprovada') : 'em produção (composição modular)'}</div>`);
  return rows.join('');
}
