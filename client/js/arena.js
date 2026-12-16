// Arena de batalha: renderiza a visão projetada (nunca o estado completo), recebe ações legais do motor
// e toca animações a partir dos eventos filtrados por espectador.
import { D } from '../../shared/engine/index.js';
import { renderCard, cardDetailHTML, ASSET } from './cards.js';
import { h, esc, modal, confirmDialog, toast, sleep } from './ui.js';
import { sfx, music } from './audio.js';
import { burstAt, burst, floatNumber, shake, flash, banner } from './fx.js';
import { settings } from './store.js';

const PHASES = [['draw', 'Compra'], ['standby', 'Preparação'], ['main1', 'Principal 1'], ['battle', 'Batalha'], ['main2', 'Principal 2'], ['end', 'Encerramento']];
// o turno é apresentado em 3 momentos; o motor continua com as 6 fases oficiais (mostradas em letra menor)
const MOMENTS = [['prep', '1 · Preparar', ['draw', 'standby']], ['play', '2 · Jogar', ['main1', 'main2']], ['fight', '3 · Batalhar', ['battle']]];
const PHASE_LABEL = Object.fromEntries(PHASES);
const STATUS_ICON = {
  poison: ['☠', 'Envenenado'], dpoison: ['☣', 'Veneno Demoníaco'], frost: ['❄', 'Geada'], bound: ['⛓', 'Vinculado'], negated: ['⊘', 'Efeitos anulados'],
  blessing: ['✦', 'Bênção Celestial'], noTribute: ['⛒', 'Não pode ser tributo'], noAttack: ['✋', 'Não pode atacar'], swapAD: ['⇄', 'ATK/DEF trocados'],
  crisalida: ['❆', 'Crisálida Glacial'], kaelVuln: ['🜂', 'Vulnerável'], noHeal: ['✚̸', 'Sem cura'], noPosChange: ['⤓', 'Posição travada'], noActivate: ['⛔', 'Sem ativações'],
  vaelDecree: ['◐', 'Decreto da Negação'], alfredoWeak: ['☁', 'Fraqueza celestial'], descida: ['☀', 'Descida Celestial'], couraca: ['🛡', 'Couraça Bestial'], vigorOni: ['❀', 'Vigor Oni'],
};
const SPEED = () => Math.max(0.25, settings.get('animSpeed') || 1);
const T = (ms) => sleep(ms / SPEED());
const KIND_LABEL = { summon: 'Invocar', set: 'Colocar virado', ascend: 'Ascensão Suprema', reinforce: 'Chamar reforço', spsummon: 'Invocação especial', setST: 'Posicionar virada', activate: 'Ativar', changePos: 'Mudar posição', attack: 'Atacar' };

export class Arena {
  constructor(root, ctrl, { onExit } = {}) {
    this.root = root; this.ctrl = ctrl; this.onExit = onExit;
    this.me = ctrl.me; this.view = null; this.queue = Promise.resolve();
    this.sel = null; this.mode = null; this.pick = new Set(); this.logLines = [];
    this.detailUid = null; this.lastPV = [null, null];
    this.build();
    ctrl.onUpdate((view, events, logs) => this.update(view, events, logs));
    this.keyH = (e) => this.onKey(e);
    document.addEventListener('keydown', this.keyH);
    music('duel');
  }
  destroy() { document.removeEventListener('keydown', this.keyH); this.clearArrow(); this.root.innerHTML = ''; }

  // ---------------------------------------------------------------- estrutura
  build() {
    const side = (who) => h('div', { class: `pbar pbar-${who}` },
      h('div', { class: 'p-name' }), h('div', { class: 'p-pv' }, h('div', { class: 'pv-fill' }), h('span', { class: 'pv-num' })),
      h('div', { class: 'p-piles' }), h('div', { class: 'p-marks' }));
    const rows = (who) => h('div', { class: `zones zones-${who}` },
      h('div', { class: 'zrow support', 'data-zone': 'support' }, ...[0, 1, 2, 3, 4].map((i) => h('div', { class: 'slot', 'data-slot': i }))),
      h('div', { class: 'zrow combat', 'data-zone': 'combat' }, ...[0, 1, 2, 3, 4].map((i) => h('div', { class: 'slot', 'data-slot': i }))));
    this.el = h('div', { class: 'arena' },
      h('div', { class: 'board' },
        side('opp'), h('div', { class: 'hand hand-opp' }), rows('opp'),
        h('div', { class: 'midline' },
          h('div', { class: 'turn-info' }),
          h('div', { class: 'phase-wrap' }, h('div', { class: 'phase-track' }, ...MOMENTS.map(([k, l, phs]) => h('span', { 'data-m': k, title: 'Fases oficiais: ' + phs.map((x) => PHASE_LABEL[x]).join(', ') }, l))), h('div', { class: 'phase-sub' })),
          h('div', { class: 'mid-btns' },
            h('button', { class: 'btn small ghost hand-toggle', 'aria-label': 'Mostrar ou recolher a mão', onclick: (e) => { e.stopPropagation(); const on = this.el.classList.toggle('hand-open'); e.currentTarget.textContent = on ? '▼ Recolher mão' : '▲ Ver mão'; } }, '▲ Ver mão'),
            h('button', { class: 'btn small b-battle', onclick: () => this.doPhase('battle') }, 'Batalhar ⚔'),
            h('button', { class: 'btn small b-main2', onclick: () => this.doPhase('main2'), title: 'Encerrar a batalha e voltar a jogar cartas (Principal 2)' }, 'Jogar após batalha'),
            h('button', { class: 'btn small primary b-end', onclick: () => this.doEnd() }, 'Encerrar turno'))),
        rows('me'), h('div', { class: 'hand hand-me' }), side('me'),
        h('button', { class: 'side-fab btn small', title: 'Menu, detalhes e registro', 'aria-label': 'Abrir painel lateral', onclick: (e) => { e.stopPropagation(); this.el.classList.toggle('side-open'); } }, '☰ ', h('span', { class: 'timer' }))),
      h('aside', { class: 'sidebar' },
        h('div', { class: 'side-top' },
          h('button', { class: 'btn small ghost', title: 'Menu', onclick: () => this.menu() }, '☰'),
          h('button', { class: 'btn small ghost b-mute', title: 'Som', onclick: () => { settings.set('muted', !settings.get('muted')); this.refreshMute(); } }, '🔊'),
          h('span', { class: 'timer' }),
          h('button', { class: 'btn small ghost side-close', title: 'Fechar painel', onclick: () => this.el.classList.remove('side-open') }, '✕')),
        h('div', { class: 'detail-box' }, h('div', { class: 'detail-empty muted' }, 'Passe o cursor sobre uma carta para ver os detalhes.')),
        h('div', { class: 'chain-box' }), h('div', { class: 'log-box', role: 'log', 'aria-live': 'polite' })),
      // os botões destes painéis se removem ao serem clicados; o clique não pode chegar ao tabuleiro como "clique no vazio"
      h('div', { class: 'prompt-dock', onclick: (e) => e.stopPropagation() }),
      h('div', { class: 'action-menu', onclick: (e) => e.stopPropagation() }));
    this.root.innerHTML = '';
    this.root.append(this.el);
    this.$ = (s) => this.el.querySelector(s);
    this.el.addEventListener('click', (e) => this.onClick(e));
    this.el.addEventListener('mouseover', (e) => { const c = e.target.closest('[data-uid]'); if (c) this.showDetail(c.dataset.uid); });
    this.el.addEventListener('contextmenu', (e) => { const c = e.target.closest('[data-uid]'); if (c) { e.preventDefault(); this.zoom(c.dataset.uid); } });
    this.refreshMute();
    if (innerHeight > innerWidth && innerWidth < 700) toast('Dica: gire o aparelho para paisagem para ver a arena maior.', { ms: 4500 });
  }
  refreshMute() { const b = this.$('.b-mute'); if (b) b.textContent = settings.get('muted') ? '🔇' : '🔊'; }
  side(p) { return p === this.me ? 'me' : 'opp'; }
  cardView(uid) {
    const v = this.view; if (!v) return null;
    for (const P of v.players) for (const z of ['hand', 'combat', 'support', 'grave', 'banished', 'eliminated', 'retiro']) for (const c of P[z]) if (c && c.uid === uid) return c;
    return null;
  }
  elOf(uid) { return uid ? this.el.querySelector(`[data-uid="${CSS.escape(uid)}"]`) : null; }
  pbar(p) { return this.$(`.pbar-${this.side(p)}`); }

  // ---------------------------------------------------------------- atualização + animações
  update(view, events = [], logs = []) {
    this.queue = this.queue.then(() => this.play(view, events, logs)).catch((e) => { console.error(e); this.render(view); });
    return this.queue;
  }
  async play(view, events, logs) {
    const first = !this.view;
    if (logs?.length) this.addLog(logs);
    if (first) { this.view = view; this.render(view); return; }
    const post = [];
    for (const e of events) {
      try { await this.animate(e, post); } catch (err) { console.warn('anim', err); }
    }
    const rects = this.snapshotRects();
    this.view = view;
    this.render(view);
    this.flip(rects);
    for (const e of post) { try { await this.animatePost(e); } catch (err) { console.warn('post', err); } }
    if (view.result) this.showResult(view.result);
  }
  snapshotRects() {
    const m = new Map();
    for (const el of this.el.querySelectorAll('.board [data-uid]')) m.set(el.dataset.uid, el.getBoundingClientRect());
    return m;
  }
  flip(rects) {
    if (settings.get('reducedMotion')) return;
    const dur = 380 / SPEED();
    for (const el of this.el.querySelectorAll('.board [data-uid]')) {
      const old = rects.get(el.dataset.uid);
      const now = el.getBoundingClientRect();
      if (!old) {
        // carta nova: vem do baralho/mão do dono
        const fromHand = el.closest('.hand');
        if (fromHand) el.animate([{ transform: 'translateY(40px) scale(.8)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: dur, easing: 'cubic-bezier(.2,.9,.3,1.2)' });
        continue;
      }
      const dx = old.left - now.left, dy = old.top - now.top, s = old.width / (now.width || 1);
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(s - 1) < 0.02) continue;
      el.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${s})` }, { transform: 'none' }], { duration: dur, easing: 'cubic-bezier(.2,.8,.2,1)' });
    }
  }

  async animate(e, post) {
    const el = this.elOf(e.uid);
    switch (e.type) {
      case 'turn': {
        sfx('turn');
        banner(e.p === this.me ? 'Seu turno' : `Turno de ${esc(this.view.players[e.p].name)}`, { cls: e.p === this.me ? 'mine' : 'theirs', ms: 1000 / SPEED() });
        await T(650); break;
      }
      case 'phase': if (['battle', 'end'].includes(e.phase)) { sfx('phase'); banner(e.phase === 'battle' ? 'Fase de Batalha' : 'Encerramento', { cls: 'phase', ms: 800 / SPEED() }); await T(420); } break;
      case 'draw': sfx('draw'); await T(110); break;
      case 'attack': {
        const a = this.elOf(e.a); const t = e.t === 'direct' ? this.$(`.pbar-${this.side(1 - e.p)} .p-pv`) : this.elOf(e.t);
        sfx('attack');
        if (a && t) {
          const ra = a.getBoundingClientRect(), rt = t.getBoundingClientRect();
          const dx = (rt.left + rt.width / 2) - (ra.left + ra.width / 2), dy = (rt.top + rt.height / 2) - (ra.top + ra.height / 2);
          this.drawArrow(ra, rt);
          a.classList.add('attacking');
          await a.animate([{ transform: 'none' }, { transform: `translate(${-dx * 0.08}px, ${-dy * 0.08}px) scale(1.08)`, offset: 0.35 }, { transform: `translate(${dx * 0.55}px, ${dy * 0.55}px) scale(1.12)`, offset: 0.8 }, { transform: 'none' }], { duration: 560 / SPEED(), easing: 'cubic-bezier(.5,0,.3,1)' }).finished.catch(() => {});
          a.classList.remove('attacking');
        } else await T(300);
        break;
      }
      case 'impact': {
        const t = e.t === 'direct' ? this.$(`.pbar-${this.side(e.p)} .p-pv`) : this.elOf(e.t);
        sfx('impact'); shake(this.el, 1); if (t) burstAt('impact', t, 30); flash('rgba(255,240,200,.25)', 160);
        // defensor em defesa: escudo azul em arco absorvendo o golpe
        const tv = e.t !== 'direct' ? this.cardView(e.t) : null;
        if (t && tv && tv.pos === 'def' && tv.faceUp) this.shieldFx(t);
        this.clearArrow(); await T(260); break;
      }
      case 'hp': {
        if (el) { floatNumber(el, (e.amount > 0 ? '+' : '') + e.amount, e.amount > 0 ? 'heal' : 'dmg'); if (e.amount > 0) burstAt('heal', el, 14); else el.classList.add('hit'), setTimeout(() => el.classList.remove('hit'), 300); }
        await T(e.amount > 0 ? 200 : 260); break;
      }
      case 'pv': {
        const bar = this.$(`.pbar-${this.side(e.p)} .p-pv`);
        if (bar) { floatNumber(bar, (e.amount > 0 ? '+' : '') + e.amount, e.amount > 0 ? 'heal big' : 'dmg big'); if (e.amount < 0 && e.kind !== 'cost') { sfx('pvHit'); shake(this.el, Math.min(2, -e.amount / 1200)); } else if (e.amount > 0) { sfx('heal'); burstAt('heal', bar, 18); } }
        await T(340); break;
      }
      case 'destroy': {
        sfx('destroy');
        if (el) { burstAt('destroy', el, 34); el.classList.add('dying'); await T(420); }
        else await T(200);
        break;
      }
      case 'banish': case 'eliminate': {
        sfx('banish');
        if (el) { burstAt('void', el, 30); el.classList.add('banishing'); await T(500); }
        break;
      }
      case 'retiro': if (el) { burstAt('forest', el, 40); el.classList.add('banishing'); await T(700); } break;
      case 'vfx': {
        const t = e.uid ? el : e.p !== undefined && e.p !== null ? this.$(`.pbar-${this.side(e.p)}`) : this.$('.midline');
        if (['poison', 'dpoison'].includes(e.key)) sfx('poison');
        if (['frost', 'ice', 'blizzard', 'blizzardBig'].includes(e.key)) sfx('freeze');
        if (['heal', 'purify', 'bless', 'absolution'].includes(e.key)) sfx('heal');
        if (t) burstAt(e.key, t, /Big|Rise|Wave|domain|Ruin|Roar|absolution/.test(e.key) ? 70 : 28);
        if (/Big|domain|Wave|rift|quake/.test(e.key)) shake(this.el, 1.2);
        await T(260); break;
      }
      case 'activate': post.push(e); break;
      case 'negated': sfx('negate'); if (el) burstAt('seal', el); await T(300); break;
      case 'freeze': if (el) { sfx('freeze'); burstAt('ice', el, 40); } else post.push(e); await T(200); break;
      case 'thaw': if (el) burstAt('ice', el, 20); await T(150); break;
      case 'redirect': if (el) { burstAt('spark', el, 20); floatNumber(el, '↪ Ataque redirecionado', 'info'); } this.clearArrow(); await T(450); break;
      case 'status': if (el && e.neg) el.animate([{ filter: 'brightness(2)' }, { filter: 'none' }], { duration: 300 }); break;
      case 'summon': case 'revive': case 'supreme': case 'set': case 'equip': case 'flip': case 'transform': case 'reveal': case 'peek': case 'bounce': post.push(e); break;
      case 'tribute': if (el) { burstAt('celestial', el, 20); el.classList.add('dying'); await T(250); } break;
      case 'end': break;
      default: break;
    }
  }
  async animatePost(e) {
    const el = this.elOf(e.uid);
    switch (e.type) {
      case 'summon': case 'revive': {
        if (e.how === 'token') sfx('summon');
        else sfx('summon');
        if (el) { el.classList.add('summoned'); burstAt(e.vfx || (e.how === 'reinforce' ? 'celestial' : 'spark'), el, 30); setTimeout(() => el.classList.remove('summoned'), 900); }
        await T(320); break;
      }
      case 'supreme': await this.cinematic(e); break;
      case 'set': sfx('set'); if (el) el.classList.add('placed'), setTimeout(() => el.classList.remove('placed'), 500); await T(180); break;
      case 'equip': if (el) burstAt('spark', this.elOf(e.to) || el, 16); sfx('place'); await T(200); break;
      case 'flip': sfx('place'); if (el) el.animate([{ transform: 'rotateY(90deg)' }, { transform: 'none' }], { duration: 300 / SPEED() }); await T(200); break;
      case 'transform': sfx('supreme'); flash('rgba(255,30,30,.35)', 400); if (el) burstAt('crimson', el, 60); await T(600); break;
      case 'activate': await this.showcase(e); break;
      case 'freeze': if (el) { sfx('freeze'); burstAt('ice', el, 40); } await T(200); break;
      case 'reveal': case 'peek': if (e.id) { await this.showcase({ id: e.id, label: e.type === 'peek' ? 'Carta examinada' : 'Revelada' }); } break;
      case 'bounce': sfx('draw'); await T(150); break;
      default: break;
    }
  }
  async showcase(e) {
    if (!e.id || !D(e.id)) return;
    const d = D(e.id);
    sfx(d.categoria === 'armadilha' ? 'trap' : 'activate');
    const trap = d.categoria === 'armadilha';
    const wrap = h('div', { class: 'showcase' + (e.p !== undefined && e.p !== this.me ? ' foe' : '') + (trap ? ' trap' : '') });
    const card = renderCard(e.id, { size: 'full' });
    if (trap) wrap.append(h('div', { class: 'trap-ring' }));
    wrap.append(card, h('div', { class: 'sc-label' }, trap && !e.label ? `Armadilha revelada!${e.n ? ` · Elo ${e.n}` : ''}` : e.label || (e.n ? `Elo ${e.n}` : 'Ativação')));
    document.body.append(wrap);
    burstAt(e.vfx || (trap ? 'rune' : 'celestial'), card, trap ? 50 : 30);
    if (trap) { shake(this.el, 1.1); flash('rgba(90,255,170,.28)', 320); }
    await T(e.key === 'equip' ? 700 : trap ? 1300 : 950);
    wrap.classList.add('out'); await T(250); wrap.remove();
    const src = this.elOf(e.uid); if (src) burstAt(e.vfx || 'spark', src, 18);
  }
  async cinematic(e) {
    const d = D(e.id); if (!d) return;
    sfx('supreme'); flash('rgba(255,220,150,.6)', 500);
    const wrap = h('div', { class: 'cinematic' });
    const card = renderCard(e.id, { size: 'full' });
    let skip; const skipped = new Promise((r) => { skip = r; });
    const onKey = (k) => { if (k.key === 'Escape' || k.key === ' ' || k.key === 'Enter') { k.preventDefault(); skip(); } };
    wrap.append(h('div', { class: 'cin-rays' }), card, h('div', { class: 'cin-title' }, h('small', {}, 'Ascensão Suprema'), h('b', {}, esc(d.nome)), h('span', {}, esc(d.titulo))),
      h('button', { class: 'btn small cin-skip', onclick: (x) => { x.stopPropagation(); skip(); } }, 'Pular ▸'));
    wrap.addEventListener('click', () => skip());
    document.addEventListener('keydown', onKey, true);
    document.body.append(wrap);
    burst('celestial', innerWidth / 2, innerHeight / 2, 90);
    await Promise.race([T(1900), skipped]);
    document.removeEventListener('keydown', onKey, true);
    wrap.classList.add('out'); await T(350); wrap.remove();
  }
  shieldFx(t) {
    const r = t.getBoundingClientRect();
    const sh = h('div', { class: 'shield-fx', style: { left: `${r.left + r.width / 2}px`, top: `${r.top + r.height / 2}px`, width: `${r.width * 1.5}px`, height: `${r.width * 1.5}px` } });
    document.body.append(sh); setTimeout(() => sh.remove(), 700);
  }
  drawArrow(a, b) {
    this.clearArrow();
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'atk-arrow');
    const x1 = a.left + a.width / 2, y1 = a.top + a.height / 2, x2 = b.left + b.width / 2, y2 = b.top + b.height / 2;
    svg.innerHTML = `<defs><marker id="ah" markerWidth="8" markerHeight="8" refX="5" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#ffcf6b"/></marker></defs><path d="M${x1},${y1} Q${(x1 + x2) / 2 + (y2 - y1) * 0.15},${(y1 + y2) / 2} ${x2},${y2}" stroke="#ffcf6b" stroke-width="4" fill="none" stroke-dasharray="10 6" marker-end="url(#ah)"/>`;
    document.body.append(svg); this.arrow = svg;
  }
  clearArrow() { if (this.arrow) { this.arrow.remove(); this.arrow = null; } }

  // ---------------------------------------------------------------- renderização
  render(v) {
    if (!v) return;
    this.closeMenu();
    if (!v.battle) this.clearArrow(); // ataque encerrado sem impacto (ex.: armadilha que devolve o alvo)
    const meP = v.players[this.me], opP = v.players[1 - this.me];
    this.renderBar(this.me, meP, v); this.renderBar(1 - this.me, opP, v);
    this.renderZones('me', meP, v); this.renderZones('opp', opP, v);
    this.renderHand('me', meP); this.renderHand('opp', opP);
    // fase / turno
    this.$('.turn-info').innerHTML = `Turno <b>${v.turn}</b> · ${v.active === this.me ? '<span class="you">Você</span>' : esc(opP.name)}`;
    const mom = MOMENTS.find((m) => m[2].includes(v.phase));
    const order = ['draw', 'standby', 'main1', 'battle', 'main2', 'end'], pi = order.indexOf(v.phase);
    for (const s of this.el.querySelectorAll('.phase-track span')) {
      s.classList.toggle('on', !!mom && s.dataset.m === mom[0]);
      // depois da batalha o momento "Batalhar" fica marcado como concluído
      s.classList.toggle('done', !mom || (s.dataset.m === 'prep' && pi > 1) || (s.dataset.m === 'fight' && pi > 3) || (s.dataset.m === 'play' && pi > 4));
    }
    this.$('.phase-sub').textContent = `Fase: ${PHASE_LABEL[v.phase] || v.phase}`;
    const legal = v.legal || [];
    const myFree = !v.prompt && v.active === this.me && !v.result;
    this.$('.b-battle').disabled = !legal.some((a) => a.type === 'nextPhase' && a.to === 'battle');
    this.$('.b-main2').disabled = !legal.some((a) => a.type === 'nextPhase' && a.to === 'main2');
    this.$('.b-end').disabled = !myFree || !legal.some((a) => a.type === 'endTurn');
    this.el.classList.toggle('my-turn', v.active === this.me);
    this.renderChain(v);
    this.renderPrompt(v);
    this.markPlayable(v);
    if (this.detailUid) this.showDetail(this.detailUid);
  }
  renderBar(p, P, v) {
    const bar = this.pbar(p);
    bar.querySelector('.p-name').innerHTML = `${esc(P.name)}${v.active === p ? ' <i class="act-dot" title="Turno ativo"></i>' : ''}`;
    const pct = Math.max(0, Math.min(1, P.pv / 8000));
    bar.querySelector('.pv-fill').style.width = (pct * 100).toFixed(1) + '%';
    bar.querySelector('.pv-fill').classList.toggle('low', P.pv <= 2000);
    this.tweenNum(bar.querySelector('.pv-num'), P.pv, p);
    const pile = (k, label, ico, arr) => h('button', { class: 'pile', 'data-pile': k, 'data-p': p, title: label }, h('span', { class: 'pi' }, ico), h('b', {}, String(Array.isArray(arr) ? arr.length : arr)));
    const piles = bar.querySelector('.p-piles'); piles.innerHTML = '';
    piles.append(pile('deck', 'Baralho', '🂠', P.deckCount), pile('hand', 'Mão', '✋', P.handCount), pile('grave', 'Cemitério', '⚰', P.grave), pile('banished', 'Banidas', '◌', P.banished));
    if (P.eliminated.length) piles.append(pile('eliminated', 'Eliminadas', '✖', P.eliminated));
    if (P.retiro.length) piles.append(pile('retiro', 'Retiro Espiritual', '🌲', P.retiro));
    const marks = bar.querySelector('.p-marks'); marks.innerHTML = '';
    const ML = { vael: 'Vazio', kael: 'Cinzas', eirlys: 'Cristais', roger: 'Caçada', keiusPv: 'PV pagos', shagrat: 'Destruições', john: 'Vitórias', dllong: 'Tectônicas', thiago: 'Almas', claude: 'Selos', zuleica: 'Cura', mona: 'Ataques', janet: 'Giros' };
    for (const [k, n] of Object.entries(P.marks)) if (n > 0) marks.append(h('span', { class: 'mark', title: `Registro de ascensão: ${ML[k] || k}` }, `${ML[k] || k} ${n}`));
  }
  tweenNum(el, to, p) {
    const from = this.lastPV[p] ?? to; this.lastPV[p] = to;
    if (from === to || settings.get('reducedMotion')) { el.textContent = to; return; }
    const t0 = performance.now(), dur = 600 / SPEED();
    const step = (t) => { const k = Math.min(1, (t - t0) / dur); el.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  cardEl(c, { inHand = false } = {}) {
    let el;
    if (!c.id) el = renderCard(null);
    else el = renderCard(c.id, { size: inHand ? 'full' : 'mini', live: c.zone === 'combat' && c.atk !== undefined ? { atk: c.atk, def: c.def, hp: c.hp, maxHp: c.maxHp, baseAtk: c.baseAtk, baseDef: c.baseDef } : null, crimson: c.crimson });
    el.dataset.uid = c.uid;
    if (c.zone === 'combat' && c.pos === 'def') el.classList.add('pos-def');
    if (c.zone !== 'hand' && !c.faceUp) el.classList.add('face-down');
    if (c.frozen) el.classList.add('frozen');
    if (c.negated) el.classList.add('negated');
    if (c.servant) el.classList.add('servant');
    if (c.zone === 'combat' && c.st?.length) {
      const icons = h('div', { class: 'st-icons' });
      const seen = new Set();
      for (const s of c.st) {
        const ic = STATUS_ICON[s.k]; if (!ic || seen.has(s.k)) continue; seen.add(s.k);
        // duração visível: quantos turnos (contando o atual) o status ainda dura
        const left = typeof s.exp === 'number' && this.view ? Math.max(1, s.exp - this.view.turn + 1) : null;
        icons.append(h('span', { class: 'st-ic' + (s.neg ? ' neg' : ' pos') + (s.k === 'poison' || s.k === 'dpoison' ? ' poison' : ''), title: `${ic[1]}${left ? ` — ainda ${left} turno${left > 1 ? 's' : ''} (até o turno ${s.exp})` : s.exp === 'battle' ? ' — até o fim da batalha' : ''}${s.int !== 1 ? ` · intensidade ${Math.round(s.int * 100)}%` : ''}` }, ic[0], left ? h('sub', { class: 'st-left' }, String(left)) : ''));
      }
      if (c.souls) icons.append(h('span', { class: 'st-ic pos', title: `Almas: ${c.souls}` }, '👻' + c.souls));
      if (icons.children.length) el.append(icons);
    }
    if (c.eqs?.length) el.append(h('span', { class: 'eq-badge', title: 'Equipamentos' }, '⚙' + c.eqs.length));
    if (c.zone === 'support' && c.eqTo) el.classList.add('is-equip');
    return el;
  }
  renderZones(who, P, v) {
    for (const zone of ['combat', 'support']) {
      const row = this.$(`.zones-${who} .zrow.${zone}`);
      const slots = row.querySelectorAll('.slot');
      P[zone].forEach((c, i) => {
        const s = slots[i]; s.innerHTML = ''; s.className = 'slot';
        const interdict = v.fx.some((f) => f.k === 'interdict' && f.slot === i && (f.player === (who === 'me' ? this.me : 1 - this.me) || f.player === 'both')) && zone === 'combat';
        if (interdict) s.classList.add('interdict');
        if (c) s.append(this.cardEl(c));
      });
    }
  }
  renderHand(who, P) {
    const hand = this.$(`.hand-${who}`); hand.innerHTML = '';
    const n = P.hand.length;
    P.hand.forEach((c, i) => {
      const el = this.cardEl(c, { inHand: true });
      const mid = (n - 1) / 2; const off = i - mid;
      el.style.setProperty('--rot', (off * (who === 'me' ? 3.2 : -3)).toFixed(1) + 'deg');
      el.style.setProperty('--lift', (Math.abs(off) * Math.abs(off) * 1.6).toFixed(1) + 'px');
      el.style.zIndex = 10 + i;
      hand.append(el);
    });
  }
  renderChain(v) {
    const box = this.$('.chain-box');
    if (!v.chain.length && !v.battle) { box.innerHTML = ''; box.classList.remove('on'); return; }
    box.classList.add('on');
    const items = v.chain.map((l) => h('div', { class: 'link' + (l.p === this.me ? ' mine' : ' theirs') + (l.negated ? ' neg' : ''), 'data-uid': l.uid }, h('b', {}, `Elo ${l.n}`), ' ', D(l.id)?.nome_completo || '?'));
    box.innerHTML = '';
    if (v.chain.length) box.append(h('div', { class: 'chain-title' }, 'Corrente (resolve de cima para baixo)'), ...items.reverse());
    if (v.battle) {
      const a = this.cardView(v.battle.att);
      const t = v.battle.tgt === 'direct' ? null : this.cardView(v.battle.tgt);
      box.append(h('div', { class: 'battle-info' }, '⚔ ', a?.id ? D(a.id).nome : '?', ' → ', v.battle.tgt === 'direct' ? 'ataque direto' : (t?.id ? D(t.id).nome : 'carta oculta')));
    }
  }
  markPlayable(v) {
    const legal = v.legal || [];
    for (const el of this.el.querySelectorAll('.board [data-uid]')) {
      const uid = el.dataset.uid;
      el.classList.toggle('playable', !v.prompt && legal.some((a) => a.uid === uid && a.type !== 'surrender'));
      // indicador só quando a Ascensão é realmente uma ação legal agora
      const asc = !v.prompt && legal.some((a) => a.uid === uid && a.type === 'ascend');
      el.querySelector(':scope > .ind-asc')?.remove();
      if (asc) el.append(h('span', { class: 'ind ind-asc', title: 'Os requisitos de Ascensão Suprema estão cumpridos' }, '✦ Ascensão disponível'));
    }
  }

  // ---------------------------------------------------------------- detalhes
  showDetail(uid) {
    const c = this.cardView(uid);
    const box = this.$('.detail-box');
    if (!c || !c.id) { if (c) { box.innerHTML = ''; box.append(h('div', { class: 'detail-hidden' }, renderCard(null), h('p', { class: 'muted' }, c.zone === 'hand' ? 'Carta na mão do adversário.' : 'Carta virada — identidade oculta.'))); } return; }
    this.detailUid = uid;
    box.innerHTML = '';
    const live = c.atk !== undefined ? { atk: c.atk, def: c.def, hp: c.hp, maxHp: c.maxHp } : null;
    const extra = [];
    if (c.st?.length) extra.push(h('div', { class: 'dt-status' }, ...c.st.map((s) => h('span', { class: 'chip' + (s.neg ? ' neg' : '') }, `${STATUS_ICON[s.k]?.[1] || s.k}${s.atk ? ` ${s.atk > 0 ? '+' : ''}${s.atk} ATK` : ''}${s.def ? ` ${s.def > 0 ? '+' : ''}${s.def} DEF` : ''}${s.atkPct ? ` ${Math.round(s.atkPct * 100)}% ATK` : ''}${s.defPct ? ` ${Math.round(s.defPct * 100)}% DEF` : ''}`))));
    if (c.frozen) extra.push(h('div', { class: 'chip neg' }, '❄ Congelada para sempre'));
    if (c.eqTo) { const b = this.cardView(c.eqTo); extra.push(h('div', { class: 'chip' }, `Equipado em: ${b?.id ? D(b.id).nome_completo : '?'}`)); }
    box.append(h('div', { class: 'dt-card' }, renderCard(c.id, { size: 'full', live, crimson: c.crimson })), ...extra, h('div', { class: 'dt-text', html: cardDetailHTML(c.id, live) }));
  }
  zoom(uid) {
    const c = this.cardView(uid); if (!c || !c.id) return;
    const live = c.atk !== undefined ? { atk: c.atk, def: c.def, hp: c.hp, maxHp: c.maxHp } : null;
    const card = renderCard(c.id, { size: 'full', live, crimson: c.crimson }); card.style.setProperty('--card-w', 'min(360px, 70vw)');
    modal(h('div', { class: 'zoom' }, card, h('div', { class: 'dt-text', html: cardDetailHTML(c.id, live) })), { cls: 'zoom-modal' });
  }

  // ---------------------------------------------------------------- interação
  onKey(e) {
    if (document.querySelector('.modal-back')) return;
    if (e.key === 'Escape') { if (this.mode) { this.cancelMode(); } else this.closeMenu(); }
    if (e.key === 'Enter' && this.view?.prompt?.kind === 'respond') this.answer({ pass: true });
  }
  onClick(e) {
    const pile = e.target.closest('.pile');
    if (pile) { this.openPile(Number(pile.dataset.p), pile.dataset.pile); return; }
    if (e.target.closest('.action-menu') || e.target.closest('.prompt-dock') || e.target.closest('.sidebar') || e.target.closest('.mid-btns')) return;
    const slot = e.target.closest('.slot');
    const cardEl = e.target.closest('[data-uid]');
    const v = this.view; if (!v) return;
    // escolha de casa (slot) para invocar/posicionar
    if (this.mode?.kind === 'slot' && slot) {
      const zone = slot.parentElement.dataset.zone; const mine = slot.closest('.zones-me');
      if (mine && zone === this.mode.zone && !slot.querySelector('[data-uid]') && !slot.classList.contains('interdict')) { const a = { ...this.mode.action, slot: Number(slot.dataset.slot) }; this.cancelMode(); this.send(a); }
      return;
    }
    if (this.mode?.kind === 'attack') {
      const uid = cardEl?.dataset.uid;
      const a = this.mode.list.find((x) => x.target === uid);
      if (a) { this.cancelMode(); this.send(a); } else if (!cardEl) this.cancelMode();
      return;
    }
    // seleção em prompt pelo tabuleiro
    if (v.prompt?.kind === 'select' && cardEl) {
      const uid = cardEl.dataset.uid;
      const opt = v.prompt.options.find((o) => o.uid === uid || o.v === uid);
      if (opt) { this.togglePick(opt.v); return; }
    }
    if (!cardEl) { this.closeMenu(); return; }
    const uid = cardEl.dataset.uid;
    const acts = (v.legal || []).filter((a) => a.uid === uid && a.type !== 'answer' && a.type !== 'surrender');
    const why = v.blocked?.[uid];
    if (acts.length || why) this.openMenu(cardEl, acts, why);
    else { this.closeMenu(); this.showDetail(uid); }
  }
  /** custo legível de uma ação (só o que a regra pública já diz; nada é pago até confirmar) */
  costOf(a) {
    const c = this.cardView(a.uid); const d = c && D(c.id); if (!d) return '';
    if (a.type === 'summon' || a.type === 'set') {
      if (a.alt === 'roger073') return 'pela Armadura do Assassino';
      const n = !d.nivel || d.suprema || d.nivel <= 4 ? 0 : d.nivel <= 6 ? 1 : 2;
      return n ? `${n} tributo${n > 1 ? 's' : ''} · usa a invocação do turno` : 'sem tributo · usa a invocação do turno';
    }
    if (a.type === 'ascend') return 'requisito de Ascensão · usa a invocação do turno';
    if (a.type === 'reinforce') return 'reforço (1 por turno) · não ataca neste turno';
    if (a.type === 'setST') return 'virada na zona de suporte · sem custo';
    if (a.type === 'spsummon') return 'invocação especial da carta';
    if (a.type === 'changePos') return '1 vez por turno';
    if (a.type === 'activate') return 'custos e alvos vêm no próximo passo';
    return '';
  }
  /** painel de seleção: carta ampliada, efeito em linguagem natural, ações com custo e motivo de bloqueio */
  openMenu(anchor, acts, why) {
    sfx('click');
    const m = this.$('.action-menu'); m.innerHTML = '';
    const uid = anchor.dataset.uid; const c = this.cardView(uid); const d = c?.id ? D(c.id) : null;
    const groups = {};
    for (const a of acts) { const k = a.type === 'attack' ? 'attack' : a.type + (a.pos || '') + (a.key || '') + (a.alt || ''); (groups[k] = groups[k] || []).push(a); }
    const list = h('div', { class: 'sel-acts' });
    for (const g of Object.values(groups)) {
      const a = g[0];
      let label = KIND_LABEL[a.type] || a.type;
      if (a.type === 'summon') label = a.alt === 'roger073' ? 'Invocar (Armadura do Assassino)' : `Invocar em ${a.pos === 'atk' ? 'ataque' : 'defesa'}`;
      if (a.type === 'ascend') label = `✦ Ascensão (${a.pos === 'atk' ? 'ataque' : 'defesa'})`;
      if (a.type === 'activate') label = a.label || 'Ativar';
      if (a.type === 'changePos') { label = c && !c.faceUp ? 'Revelar em ataque' : c?.pos === 'atk' ? 'Mudar para defesa' : 'Mudar para ataque'; }
      if (a.type === 'attack') label = `⚔ Atacar (${g.length} alvo${g.length > 1 ? 's' : ''})`;
      const cost = a.type === 'attack' ? 'escolha o alvo; a prévia usa só valores públicos' : this.costOf(a);
      list.append(h('button', { class: 'btn small sel-act' + (a.type === 'ascend' || a.type === 'attack' ? ' primary' : ''), onclick: () => this.chooseAction(g) },
        h('span', { class: 'sa-l' }, label), cost ? h('small', { class: 'sa-c' }, cost) : ''));
    }
    if (why) list.append(h('div', { class: 'sel-why' }, h('b', {}, acts.length ? 'Observação: ' : 'Indisponível: '), why));
    list.append(h('button', { class: 'btn small ghost', onclick: () => this.closeMenu() }, acts.length ? 'Cancelar (nada é pago)' : 'Fechar'));
    const live = c && c.zone === 'combat' && c.atk !== undefined ? { atk: c.atk, def: c.def, hp: c.hp, maxHp: c.maxHp, baseAtk: c.baseAtk, baseDef: c.baseDef } : null;
    const big = d ? renderCard(c.id, { size: 'full', live, crimson: c.crimson }) : null;
    m.append(h('div', { class: 'sel-grid' },
      big ? h('div', { class: 'sel-card' }, big) : '',
      h('div', { class: 'sel-info' },
        d ? h('div', { class: 'sel-name' }, d.nome_completo || d.nome) : '',
        d ? h('div', { class: 'sel-eff' }, d.efeito || '') : '',
        list)));
    // casas onde a carta pode entrar ficam destacadas já na seleção
    const zone = acts.some((a) => a.type === 'setST') ? 'support' : acts.some((a) => ['summon', 'set', 'ascend', 'reinforce', 'spsummon'].includes(a.type)) ? 'combat' : null;
    if (zone) for (const sl of this.el.querySelectorAll(`.zones-me .zrow.${zone} .slot`)) if (!sl.querySelector('[data-uid]') && !sl.classList.contains('interdict')) sl.classList.add('slot-hint');
    m.classList.add('on');
  }
  closeMenu() { const m = this.$('.action-menu'); if (m) { m.classList.remove('on'); m.innerHTML = ''; } for (const e of this.el?.querySelectorAll('.slot-hint') || []) e.classList.remove('slot-hint'); }
  chooseAction(list) {
    this.closeMenu();
    const a = list[0];
    if (a.type === 'attack') {
      if (list.length === 1 && list[0].target === 'direct') { this.send(list[0]); return; }
      this.mode = { kind: 'attack', list };
      for (const x of list) { const t = x.target === 'direct' ? null : this.elOf(x.target); if (t) t.classList.add('targetable'); }
      const direct = list.find((x) => x.target === 'direct');
      this.dockHint('Escolha o alvo do ataque', direct ? [['Ataque direto', () => { this.cancelMode(); this.send(direct); }]] : [], this.attackPreview(a.uid, list));
      return;
    }
    if (['summon', 'set', 'ascend', 'reinforce', 'spsummon', 'setST'].includes(a.type)) {
      const zone = a.type === 'setST' ? 'support' : 'combat';
      const free = [...this.el.querySelectorAll(`.zones-me .zrow.${zone} .slot`)].filter((s) => !s.querySelector('[data-uid]') && !s.classList.contains('interdict'));
      if (free.length > 1 && a.type !== 'summon' || (a.type === 'summon' && free.length > 1 && !this.needsTribute(a))) {
        this.mode = { kind: 'slot', zone, action: a };
        free.forEach((s) => s.classList.add('slot-pick'));
        this.dockHint('Escolha uma casa livre (Esc = automática)', [['Automática', () => { this.cancelMode(); this.send(a); }]]);
        return;
      }
    }
    this.send(a);
  }
  needsTribute(a) { const c = this.cardView(a.uid); const d = c && D(c.id); return d && d.nivel > 4 && !d.suprema; }
  cancelMode() {
    this.mode = null;
    for (const e of this.el.querySelectorAll('.targetable, .slot-pick')) e.classList.remove('targetable', 'slot-pick');
    this.renderPrompt(this.view);
  }
  /** prévia do ataque só com valores públicos (alvo virado não revela nada) */
  attackPreview(attUid, list) {
    const att = this.cardView(attUid); if (!att || att.atk === undefined) return null;
    const A = att.atk; const box = h('div', { class: 'atk-prev' });
    for (const x of list) {
      let txt;
      if (x.target === 'direct') txt = `Ataque direto: ${A} de dano aos PV do rival.`;
      else {
        const t = this.cardView(x.target); const td = t?.id ? D(t.id) : null; const nm = t?.faceUp && td ? td.nome : 'Carta virada';
        if (!t?.faceUp || t.atk === undefined) txt = `${nm}: valores ocultos — o resultado só aparece ao revelar.`;
        else if (td?.tipo === 'suporte_fisico') txt = `${nm}: perde ${Math.max(0, A - t.def)} HP (ATK ${A} − DEF ${t.def}).`;
        else if (t.pos === 'atk') txt = A > t.atk ? `${nm}: ATK ${A} × ${t.atk} → destrói; rival perde ${A - t.atk} PV.` : A === t.atk ? `${nm}: ATK ${A} × ${t.atk} → empate, ambos destruídos.` : `${nm}: ATK ${A} × ${t.atk} → seu atacante é destruído; você perde ${t.atk - A} PV.`;
        else txt = A > t.def ? `${nm}: ATK ${A} × DEF ${t.def} → destrói o defensor (sem dano aos PV, salvo perfuração).` : A === t.def ? `${nm}: ATK ${A} × DEF ${t.def} → ambos sobrevivem.` : `${nm}: ATK ${A} × DEF ${t.def} → ambos sobrevivem; você perde ${t.def - A} PV.`;
      }
      const tv = x.target !== 'direct' ? this.cardView(x.target) : null;
      const poisoned = tv?.faceUp && (tv.st || []).some((q) => q.k === 'poison' || q.k === 'dpoison');
      box.append(h('div', { class: 'ap-row' }, poisoned ? h('b', { class: 'ind-inline' }, '☠ Alvo envenenado · ') : '', txt));
    }
    box.append(h('div', { class: 'ap-note' }, 'Prévia com valores públicos; efeitos e cartas viradas podem mudar o resultado.'));
    return box;
  }
  dockHint(text, buttons, extra) {
    const d = this.$('.prompt-dock'); d.innerHTML = '';
    d.append(h('div', { class: 'dock-panel hint' }, h('div', { class: 'dock-title' }, text), extra || '', h('div', { class: 'dock-acts' }, ...buttons.map(([l, f]) => h('button', { class: 'btn small primary', onclick: f }, l)), h('button', { class: 'btn small', onclick: () => this.cancelMode() }, 'Cancelar'))));
    d.classList.add('on');
  }
  async send(a) {
    sfx('click');
    const r = await this.ctrl.send(a);
    if (r && !r.ok) { sfx('error'); toast(r.error || 'Ação recusada', { err: true }); }
  }
  doPhase(to) { const a = (this.view.legal || []).find((x) => x.type === 'nextPhase' && x.to === to); if (a) this.send(a); }
  async doEnd() {
    const a = (this.view.legal || []).find((x) => x.type === 'endTurn'); if (!a) return;
    if (settings.get('confirmEndTurn') && this.view.phase === 'main1' && (this.view.legal || []).some((x) => x.type === 'nextPhase' && x.to === 'battle') && this.view.players[this.me].combat.some((c) => c && c.pos === 'atk')) {
      if (!(await confirmDialog('Encerrar o turno sem entrar na Fase de Batalha?', { ok: 'Encerrar' }))) return;
    }
    this.send(a);
  }

  // ---------------------------------------------------------------- decisões (prompts)
  renderPrompt(v) {
    const dock = this.$('.prompt-dock');
    for (const e of this.el.querySelectorAll('.pickable, .picked')) e.classList.remove('pickable', 'picked');
    if (this.mode) return;
    dock.innerHTML = ''; dock.classList.remove('on');
    if (!v || v.result) return;
    if (v.waiting) {
      dock.append(h('div', { class: 'dock-panel waiting' }, h('span', { class: 'spinner' }), v.waiting.player === this.me ? 'Aguardando…' : `${esc(v.players[v.waiting.player].name)} está decidindo…`));
      dock.classList.add('on'); return;
    }
    const pr = v.prompt; if (!pr) { this.pick.clear(); this.pickFor = null; return; }
    if (this.pickFor !== pr.id) { this.pick = new Set(); this.pickFor = pr.id; }
    dock.classList.add('on');
    const panel = h('div', { class: 'dock-panel kind-' + pr.kind });
    panel.append(h('div', { class: 'dock-title' }, pr.title));
    if (pr.kind === 'respond') {
      sfx('chain');
      const acts = h('div', { class: 'dock-acts' });
      for (const o of pr.options) acts.append(h('button', { class: 'btn small primary', onclick: () => this.answer({ v: o.v }) }, o.label));
      acts.append(h('button', { class: 'btn small', onclick: () => this.answer({ pass: true }) }, 'Passar (Enter)'));
      panel.append(acts);
      for (const o of pr.options) { const e = this.elOf(o.uid); if (e) e.classList.add('pickable'); }
    } else if (pr.kind === 'yesno') {
      panel.append(h('div', { class: 'dock-acts' }, h('button', { class: 'btn small primary', onclick: () => this.answer({ yes: true }) }, 'Sim'), h('button', { class: 'btn small', onclick: () => this.answer({ yes: false }) }, 'Não')));
    } else if (pr.kind === 'select') {
      const opts = h('div', { class: 'dock-opts' });
      for (const o of pr.options) {
        const c = o.uid ? this.cardView(o.uid) : null;
        const b = h('button', { class: 'opt' + (this.pick.has(o.v) ? ' on' : ''), 'data-v': o.v, onclick: () => this.togglePick(o.v) });
        if (c && c.id && !this.elOf(o.uid)) { const ce = renderCard(c.id, { size: 'mini' }); ce.style.setProperty('--card-w', '64px'); b.append(ce); }
        b.append(h('span', {}, o.label));
        opts.append(b);
        const fe = this.elOf(o.uid); if (fe) { fe.classList.add('pickable'); if (this.pick.has(o.v)) fe.classList.add('picked'); }
      }
      panel.append(opts);
      const min = pr.min ?? 1, max = pr.max ?? 1;
      const ok = h('button', { class: 'btn small primary', disabled: this.pick.size < min || this.pick.size > max, onclick: () => this.answer({ values: [...this.pick] }) }, `Confirmar (${this.pick.size}/${min === max ? max : `${min}–${max}`})`);
      const acts = h('div', { class: 'dock-acts' }, ok);
      if (pr.cancelable) acts.append(h('button', { class: 'btn small', onclick: () => this.answer({ cancel: true }) }, 'Cancelar'));
      panel.append(acts);
    } else if (pr.kind === 'order') {
      const order = this.orderVals && this.orderFor === pr.id ? this.orderVals : pr.options.map((o) => o.v);
      this.orderVals = order; this.orderFor = pr.id;
      const list = h('div', { class: 'dock-order' });
      order.forEach((val, i) => {
        const o = pr.options.find((x) => x.v === val);
        list.append(h('div', { class: 'ord' }, h('b', {}, `${i + 1}º`), h('span', {}, o.label),
          h('button', { class: 'btn small', disabled: i === 0, onclick: () => { [order[i - 1], order[i]] = [order[i], order[i - 1]]; this.renderPrompt(this.view); } }, '▲'),
          h('button', { class: 'btn small', disabled: i === order.length - 1, onclick: () => { [order[i + 1], order[i]] = [order[i], order[i + 1]]; this.renderPrompt(this.view); } }, '▼')));
      });
      panel.append(list, h('div', { class: 'dock-acts' }, h('button', { class: 'btn small primary', onclick: () => this.answer({ values: order }) }, 'Confirmar ordem')));
    }
    dock.append(panel);
  }
  togglePick(v) {
    const pr = this.view?.prompt; if (!pr || pr.kind !== 'select') return;
    sfx('click');
    if (this.pick.has(v)) this.pick.delete(v);
    else { if ((pr.max ?? 1) === 1) this.pick.clear(); if (this.pick.size < (pr.max ?? 1)) this.pick.add(v); }
    this.renderPrompt(this.view);
  }
  answer(value) {
    const pr = this.view?.prompt; if (!pr) return;
    this.send({ type: 'answer', promptId: pr.id, value });
  }

  // ---------------------------------------------------------------- pilhas, registro, menu
  openPile(p, k) {
    const P = this.view.players[p];
    if (k === 'deck' || k === 'hand') { toast(`${k === 'deck' ? 'Baralho' : 'Mão'}: ${k === 'deck' ? P.deckCount : P.handCount} carta(s).`); return; }
    const list = P[k] || [];
    const names = { grave: 'Cemitério', banished: 'Banidas', eliminated: 'Eliminadas definitivamente', retiro: 'Retiro Espiritual' };
    const grid = h('div', { class: 'pile-grid' });
    for (const c of list) { const e = renderCard(c.id, { size: 'full' }); e.style.setProperty('--card-w', '130px'); e.dataset.uid = c.uid; e.addEventListener('click', () => { grid.querySelectorAll('.card').forEach((x) => x.classList.remove('sel')); e.classList.add('sel'); info.innerHTML = cardDetailHTML(c.id); }); grid.append(e); }
    const info = h('div', { class: 'dt-text' });
    modal(h('div', {}, h('h3', {}, `${names[k]} — ${esc(P.name)} (${list.length})`), list.length ? grid : h('p', { class: 'muted' }, 'Vazio.'), info), { cls: 'pile-modal' });
  }
  addLog(lines) {
    const box = this.$('.log-box');
    for (const l of lines) {
      const line = h('div', { class: 'll' + (/✦/.test(l.msg) ? ' big' : /— Turno/.test(l.msg) ? ' turn' : '') }, l.msg);
      box.append(line);
    }
    while (box.children.length > 220) box.firstChild.remove();
    box.scrollTop = box.scrollHeight;
  }
  async menu() {
    const close = modal(h('div', { class: 'col' }, h('h3', {}, 'Duelo'),
      h('button', { class: 'btn', onclick: () => { close(); } }, 'Continuar'),
      h('button', { class: 'btn', onclick: () => { close(); this.openSettings?.(); } }, 'Configurações rápidas'),
      h('button', { class: 'btn danger', onclick: async () => { close(); if (await confirmDialog('Desistir deste duelo? Conta como derrota.', { ok: 'Desistir', danger: true })) this.send({ type: 'surrender' }); } }, 'Desistir'),
      this.view?.result ? h('button', { class: 'btn primary', onclick: () => { close(); this.exit(); } }, 'Sair para o menu') : null));
  }
  showResult(r) {
    if (this.resultShown) return; this.resultShown = true;
    const win = r.winner === this.me; const draw = r.winner === null;
    sfx(win ? 'win' : 'lose');
    const reason = { pv: 'PV zerados', compra: 'compra impossível', desistencia: 'desistência', abandono: 'abandono', tempo: 'tempo esgotado' }[r.reason] || r.reason;
    setTimeout(() => {
      if (win) burst('celestial', innerWidth / 2, innerHeight / 2, 120);
      modal(h('div', { class: 'result ' + (win ? 'win' : draw ? 'draw' : 'loss') },
        h('div', { class: 'res-title' }, win ? 'Vitória' : draw ? 'Empate' : 'Derrota'),
        h('p', { class: 'muted' }, `Motivo: ${reason}`),
        this.ctrl.resultExtra ? this.ctrl.resultExtra(r) : null,
        h('div', { class: 'acts' }, h('button', { class: 'btn', onclick: () => { document.querySelector('.modal-back')?.remove(); } }, 'Ver tabuleiro'), this.ctrl.rematch ? h('button', { class: 'btn', onclick: () => { document.querySelector('.modal-back')?.remove(); this.ctrl.rematch(); } }, 'Revanche') : null, h('button', { class: 'btn primary', onclick: () => { document.querySelector('.modal-back')?.remove(); this.exit(); } }, 'Voltar ao menu'))), { dismissable: false });
    }, 700 / SPEED());
  }
  exit() { this.ctrl.leave?.(); this.destroy(); this.onExit?.(); }
  setTimer(text, urgent = false) { for (const t of this.el.querySelectorAll('.timer')) { t.textContent = text || ''; t.classList.toggle('urgent', urgent); } }
}
