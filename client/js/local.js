// Controlador de duelo offline: motor local + IA. A IA recebe apenas a visão filtrada do seu lado.
import { createDuel, applyAction, viewFor, filterEvents, filterLog, drainEvents } from '../../shared/engine/index.js';
import { EclipseAI, aiStep } from '../../shared/ai/ai.js';
import { sleep } from './ui.js';
import { settings, localRecords } from './store.js';

export class LocalDuel {
  constructor({ deckMe, deckAI, nameMe = 'Você', nameAI = 'IA', level = 'normal', seed = Date.now(), format = 'supremo', aiCharacter = null, first = null }) {
    this.me = 0; this.level = level;
    this.opts = { deckMe, deckAI, nameMe, nameAI, level, format, aiCharacter, first };
    this.st = createDuel({ decks: [deckMe, deckAI], names: [nameMe, nameAI + ` (${level})`], seed: String(seed), format, mode: 'offline', first });
    this.ai = new EclipseAI({ level, seed: Number(String(seed).slice(-6)) || 7, character: aiCharacter });
    this.listener = null; this.logN = 0; this.busy = false; this.closed = false; this.recorded = false;
  }
  onUpdate(cb) { this.listener = cb; drainEvents(this.st); this.emit(true).then(() => this.pump()); }
  get view() { return viewFor(this.st, this.me); }
  async emit(initial = false) {
    const evs = initial ? [] : filterEvents(drainEvents(this.st), this.me);
    const logs = filterLog(this.st, this.me, this.logN);
    if (this.st.log.length) this.logN = this.st.log[this.st.log.length - 1].n + 1;
    const v = viewFor(this.st, this.me);
    if (v.result && !this.recorded) { this.recorded = true; const r = v.result.winner === this.me ? 'win' : v.result.winner === null ? 'draw' : 'loss'; localRecords.add(r); localRecords.addLevel(this.level, r); }
    if (this.listener) await this.listener(v, evs, logs);
  }
  async send(action) {
    if (this.closed) return { ok: false, error: 'duelo encerrado' };
    let r;
    try { r = applyAction(this.st, this.me, action); } catch (e) { console.error(e); return { ok: false, error: 'erro interno do motor: ' + e.message }; }
    if (!r.ok) return r;
    await this.emit();
    this.pump();
    return r;
  }
  async pump() {
    if (this.busy) return; this.busy = true;
    try {
      while (!this.closed && !this.st.result) {
        const p = this.st.prompt ? this.st.prompt.player : this.st.active;
        if (p === this.me) break;
        await sleep((this.st.prompt ? 350 : 650) / Math.max(0.25, settings.get('animSpeed') || 1));
        if (this.closed) break;
        // a IA decide somente com a visão mascarada (ver shared/ai/ai.js)
        let ok;
        try { ok = aiStep(this.ai, this.st, 1); } catch (e) { console.error('IA', e); ok = false; }
        if (!ok) { console.warn('IA sem ação; encerrando turno por segurança'); break; }
        await this.emit();
      }
    } finally { this.busy = false; }
  }
  rematch() { this.onRematch?.(); }
  leave() { this.closed = true; }
}
