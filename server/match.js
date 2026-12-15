// Partida online autoritativa: fila serial de comandos, projeções individuais, relógios, reconexão e persistência.
import { applyAction, viewFor, filterEvents, filterLog, legalActions, RULES_VERSION, CATALOG_VERSION } from '../shared/engine/index.js';
import { lose } from '../shared/engine/core.js';

const opp = (p) => 1 - p;

/** estatísticas medidas a partir dos eventos confirmados do motor (antes da filtragem por jogador) */
export function emptyStats() { return { pvDamage: 0, pvHeal: 0, hpDamage: 0, destroyed: 0, supremes: 0, summons: 0, actions: 0 }; }
export function accumulateStats(stats, st, events) {
  for (const e of events) {
    if (e.type === 'pv') {
      if (e.amount < 0 && e.kind !== 'cost') stats[opp(e.p)].pvDamage += -e.amount;
      else if (e.amount > 0) stats[e.p].pvHeal += e.amount;
    } else if (e.type === 'hp' && e.amount < 0 && e.kind !== 'cost') {
      const c = st.cards[e.uid]; if (c) stats[opp(c.ctrl)].hpDamage += -e.amount;
    } else if (e.type === 'destroy' && e.p !== undefined) stats[opp(e.p)].destroyed += 1;
    else if (e.type === 'supreme' && e.p !== undefined) stats[e.p].supremes += 1;
    else if (e.type === 'summon' && e.p !== undefined && e.how !== 'token') stats[e.p].summons += 1;
  }
}

/** política publicada de expiração: passa reações, recusa opcionais, escolhe o mínimo obrigatório na ordem canônica */
export function timeoutAnswer(pr) {
  if (pr.kind === 'respond') return { pass: true };
  if (pr.kind === 'yesno') return pr.cancelable ? { cancel: true } : { yes: false };
  if (pr.kind === 'order') return { values: pr.options.map((o) => o.v) };
  if (pr.kind === 'select') {
    if (pr.cancelable || (pr.min ?? 1) === 0) return pr.cancelable ? { cancel: true } : { values: [] };
    return { values: pr.options.slice(0, pr.min ?? 1).map((o) => o.v) };
  }
  return { pass: true };
}

export class LiveMatch {
  /**
   * @param {object} o { id, roomId, mode, format, seats:[{userId,name}], st, hub, cfg, store, log, seq, stats }
   */
  constructor(o) {
    Object.assign(this, o);
    this.chain = Promise.resolve();
    this.cmdCache = new Map();
    this.logSent = [0, 0];
    this.timeouts = [0, 0];
    this.disconnectedAt = [null, null];
    this.discTimers = [null, null];
    this.deadline = null; this.deadlineTimer = null;
    this.ended = false;
    this.stats ||= [emptyStats(), emptyStats()];
    this.seq ||= 0;
    this.rematch = new Set();
  }
  get revision() { return this.st.rev; }
  seatOf(userId) { return this.seats.findIndex((s) => s.userId === userId); }

  /** executa fn na fila serial da partida */
  serial(fn) { const p = this.chain.then(fn, fn); this.chain = p.catch((e) => this.log.error?.('[match]', this.id, e)); return p; }

  info(seat) {
    return {
      matchId: this.id, seat, format: this.format, mode: this.mode, rulesVersion: RULES_VERSION, catalogVersion: CATALOG_VERSION,
      names: this.seats.map((s) => s.name), net: { turnMs: this.cfg.turnMs, reactionMs: this.cfg.reactionMs, reconnectMs: this.cfg.reconnectMs, maxTimeouts: this.cfg.maxTimeouts },
    };
  }
  publicDeadline() { return this.deadline ? { seat: this.deadline.seat, kind: this.deadline.kind, at: this.deadline.at, serverNow: Date.now() } : null; }
  presence() { return this.seats.map((_, i) => ({ connected: this.hub.isConnected(this.seats[i].userId), deadline: this.disconnectedAt[i] ? this.disconnectedAt[i] + this.cfg.reconnectMs : null })); }

  /** snapshot filtrado completo para um assento */
  snapshot(seat) {
    const logs = filterLog(this.st, seat, 0).slice(-200);
    this.logSent[seat] = this.st.logN || 0;
    return { t: 'STATE_SNAPSHOT', ...this.info(seat), revision: this.revision, view: viewFor(this.st, seat), logs, deadline: this.publicDeadline(), presence: this.presence(), ended: this.ended };
  }
  sendSnapshot(seat) { this.hub.sendToUser(this.seats[seat].userId, this.snapshot(seat)); }

  broadcast(events) {
    for (const seat of [0, 1]) {
      const logs = filterLog(this.st, seat, this.logSent[seat]);
      this.logSent[seat] = this.st.logN || 0;
      this.hub.sendToUser(this.seats[seat].userId, {
        t: 'EVENTS', matchId: this.id, revision: this.revision, events: filterEvents(events, seat), logs,
        view: viewFor(this.st, seat), deadline: this.publicDeadline(), presence: this.presence(),
      });
    }
  }

  /** ACTION_REQUEST de um assento autenticado */
  request(seat, msg) {
    return this.serial(async () => {
      const commandId = typeof msg.commandId === 'string' && msg.commandId.length >= 8 && msg.commandId.length <= 64 ? msg.commandId : null;
      const reply = (r) => ({ t: 'ACTION_RESULT', matchId: this.id, commandId: msg.commandId ?? null, revision: this.revision, ...r });
      if (!commandId) return reply({ ok: false, error: 'commandId inválido', code: 'schema' });
      const key = `${seat}:${commandId}`;
      if (this.cmdCache.has(key)) return { ...this.cmdCache.get(key), duplicate: true };
      if (await this.store.commandSeen(this.id, commandId)) return reply({ ok: true, duplicate: true });
      if (this.ended) return reply({ ok: false, error: 'A partida já terminou.', code: 'ended' });
      if (!Number.isInteger(msg.expectedRevision) || msg.expectedRevision !== this.revision) return reply({ ok: false, error: 'Revisão desatualizada; sincronizando.', code: 'stale' });
      const action = msg.action;
      if (!action || typeof action !== 'object' || Array.isArray(action) || typeof action.type !== 'string' || JSON.stringify(action).length > 4096) return reply({ ok: false, error: 'Ação fora do formato.', code: 'schema' });
      let r;
      try { r = applyAction(this.st, seat, action); } catch (e) {
        this.log.error?.('[match] erro do motor', this.id, e);
        await this.voidMatch('falha_motor');
        return reply({ ok: false, error: 'Falha interna; partida anulada sem vitória nem derrota.', code: 'engine' });
      }
      if (!r.ok) { const out = reply({ ok: false, error: r.error || 'Ação ilegal.', code: 'illegal' }); return out; }
      this.timeouts[seat] = 0;
      await this.commit(seat, commandId, action, 'action');
      const out = reply({ ok: true });
      this.cmdCache.set(key, out);
      if (this.cmdCache.size > 600) this.cmdCache.delete(this.cmdCache.keys().next().value);
      return out;
    });
  }

  /** persiste evento + snapshot e transmite as projeções */
  async commit(actorSeat, commandId, action, type) {
    const events = this.st.events; this.st.events = [];
    accumulateStats(this.stats, this.st, events);
    if (actorSeat !== null && actorSeat !== undefined && type === 'action') this.stats[actorSeat].actions += 1;
    this.seq += 1;
    try {
      await this.store.saveStep(this, { seq: this.seq, commandId, actorSeat, type, action });
    } catch (e) {
      this.log.error?.('[match] falha ao persistir', this.id, e);
    }
    if (this.st.result) { this.clearDeadline(); this.broadcast(events); await this.finish(); return; }
    this.schedule();
    this.broadcast(events);
  }

  // ------------------------------------------------------------ relógios
  clearDeadline() { clearTimeout(this.deadlineTimer); this.deadlineTimer = null; this.deadline = null; }
  schedule() {
    this.clearDeadline();
    if (this.ended || this.st.result) return;
    const pr = this.st.prompt;
    const seat = pr ? pr.player : this.st.active;
    const kind = pr && (pr.player !== this.st.active || pr.kind === 'respond') ? 'reaction' : 'turn';
    const ms = kind === 'reaction' ? this.cfg.reactionMs : this.cfg.turnMs;
    this.deadline = { seat, kind, at: Date.now() + ms, rev: this.revision };
    const rev = this.revision;
    this.deadlineTimer = setTimeout(() => this.serial(() => this.expire(rev)), ms + 250);
    this.deadlineTimer.unref?.();
  }
  async expire(rev) {
    if (this.ended || this.revision !== rev || !this.deadline) return;
    const { seat, kind } = this.deadline;
    const pr = this.st.prompt;
    let r = { ok: false };
    if (pr && pr.player === seat) {
      r = applyAction(this.st, seat, { type: 'answer', promptId: pr.id, value: timeoutAnswer(pr) });
      if (!r.ok) r = applyAction(this.st, seat, { type: 'answer', promptId: pr.id, value: pr.kind === 'respond' ? { pass: true } : { values: pr.options.slice(0, Math.max(1, pr.min ?? 1)).map((o) => o.v) } });
    } else {
      const legal = legalActions(this.st, seat);
      const a = legal.find((x) => x.type === 'endTurn') || legal.find((x) => x.type === 'nextPhase');
      if (a) r = applyAction(this.st, seat, a);
    }
    if (kind === 'turn') this.timeouts[seat] += 1;
    if (!r.ok || (kind === 'turn' && this.timeouts[seat] >= this.cfg.maxTimeouts)) {
      lose(this.st, seat, 'abandono'); this.st.rev += 1;
      this.st.events.push({ type: 'timeout', seat, abandon: true, vis: 'all' });
    } else this.st.events.push({ type: 'timeout', seat, kind, vis: 'all' });
    await this.commit(seat, null, { timeout: kind }, 'timeout');
  }

  // ------------------------------------------------------------ conexão
  onConnect(userId) {
    const seat = this.seatOf(userId); if (seat < 0) return;
    if (this.disconnectedAt[seat]) { this.disconnectedAt[seat] = null; clearTimeout(this.discTimers[seat]); this.discTimers[seat] = null; }
    this.sendSnapshot(seat);
    this.notifyPresence();
  }
  onDisconnect(userId) {
    const seat = this.seatOf(userId); if (seat < 0 || this.ended) return;
    if (this.hub.isConnected(userId)) return;
    this.markDisconnected(seat, Date.now());
  }
  markDisconnected(seat, at) {
    if (this.disconnectedAt[seat]) return;
    this.disconnectedAt[seat] = at;
    clearTimeout(this.discTimers[seat]);
    this.discTimers[seat] = setTimeout(() => this.serial(() => this.reconnectExpired(seat)), Math.max(0, at + this.cfg.reconnectMs - Date.now()) + 100);
    this.discTimers[seat].unref?.();
    this.notifyPresence();
  }
  async reconnectExpired(seat) {
    if (this.ended || !this.disconnectedAt[seat]) return;
    const other = opp(seat);
    if (this.disconnectedAt[other]) {
      // ambos ausentes sem adjudicação justa: anulação auditável
      await this.voidMatch('ambos_desconectados');
      return;
    }
    lose(this.st, seat, 'abandono'); this.st.rev += 1;
    this.st.events.push({ type: 'abandon', seat, vis: 'all' });
    await this.commit(seat, null, { disconnect: true }, 'abandon');
  }
  notifyPresence() {
    for (const s of [0, 1]) this.hub.sendToUser(this.seats[s].userId, { t: 'OPPONENT_STATUS', matchId: this.id, presence: this.presence() });
  }

  // ------------------------------------------------------------ fim
  async finish() {
    if (this.ended) return;
    this.ended = true; this.clearDeadline();
    this.discTimers.forEach((t) => clearTimeout(t));
    const res = this.st.result;
    let records = null;
    try { records = await this.store.finishMatch(this, { status: 'finalizada', winner: res.winner, reason: res.reason }); } catch (e) { this.log.error?.('[match] falha ao registrar resultado', this.id, e); }
    for (const seat of [0, 1]) {
      const outcome = res.winner === null ? 'empate' : res.winner === seat ? 'vitoria' : 'derrota';
      this.hub.sendToUser(this.seats[seat].userId, { t: 'MATCH_END', matchId: this.id, result: { winner: res.winner, reason: res.reason, outcome, turns: this.st.turn }, stats: this.stats[seat], record: records?.[seat] || null });
    }
    this.hub.onMatchEnded(this);
  }
  async voidMatch(reason) {
    if (this.ended) return;
    this.ended = true; this.clearDeadline();
    this.discTimers.forEach((t) => clearTimeout(t));
    try { await this.store.finishMatch(this, { status: 'anulada', winner: null, reason }); } catch (e) { this.log.error?.('[match] falha ao anular', this.id, e); }
    for (const seat of [0, 1]) this.hub.sendToUser(this.seats[seat].userId, { t: 'MATCH_END', matchId: this.id, result: { winner: null, reason, outcome: 'anulada', turns: this.st.turn }, stats: this.stats[seat], record: null });
    this.hub.onMatchEnded(this);
  }
  dispose() { this.clearDeadline(); this.discTimers.forEach((t) => clearTimeout(t)); }
}
