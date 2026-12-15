// Persistência das partidas: criação, eventos, snapshots, resultado transacional idempotente e recordes.
import { uuid } from './auth.js';
import { RULES_VERSION, CATALOG_VERSION } from '../shared/engine/index.js';

export function makeStore(db) {
  async function createMatch({ id, roomId, mode, format, seed, seats, decks, st }) {
    const now = Date.now();
    await db.tx(async (t) => {
      await t.run('INSERT INTO matches (id, room_id, format, mode, rules_version, catalog_version, status, seed, revision, started_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)',
        [id, roomId, format, mode, RULES_VERSION, CATALOG_VERSION, 'em_andamento', seed, st.rev, now]);
      for (const seat of [0, 1]) {
        await t.run('INSERT INTO match_players (match_id, seat, user_id, display_name, deck_snapshot) VALUES ($1,$2,$3,$4,$5)', [id, seat, seats[seat].userId, seats[seat].name, JSON.stringify(decks[seat])]);
      }
      await t.run('INSERT INTO match_events (match_id, seq, command_id, actor_seat, event_type, payload_private, revision, created_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)', [id, 0, null, null, 'start', JSON.stringify({ first: st.first }), st.rev, now]);
      await t.run('INSERT INTO match_snapshots (match_id, revision, state_private, created_at) VALUES ($1,$2,$3,$4)', [id, st.rev, JSON.stringify(st), now]);
    });
  }

  async function saveStep(m, { seq, commandId, actorSeat, type, action }) {
    const now = Date.now();
    const snap = JSON.stringify({ ...m.st, events: [] });
    const meta = JSON.stringify({ stats: m.stats, seq });
    await db.tx(async (t) => {
      await t.run('INSERT INTO match_events (match_id, seq, command_id, actor_seat, event_type, payload_private, revision, created_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)',
        [m.id, seq, commandId, actorSeat, type, JSON.stringify(action ?? null), m.st.rev, now]);
      // mantém apenas o snapshot mais recente (o histórico de comandos permite replay interno a partir da semente)
      await t.run('DELETE FROM match_snapshots WHERE match_id = $1', [m.id]);
      await t.run('INSERT INTO match_snapshots (match_id, revision, state_private, created_at) VALUES ($1,$2,$3,$4)', [m.id, m.st.rev, snap.slice(0, -1) + `,"__meta":${meta}}`, now]);
      await t.run('UPDATE matches SET revision = $1, turns = $2 WHERE id = $3', [m.st.rev, m.st.turn, m.id]);
    });
  }

  async function commandSeen(matchId, commandId) {
    return !!(await db.get('SELECT 1 AS x FROM match_events WHERE match_id = $1 AND command_id = $2', [matchId, commandId]));
  }

  /** resultado + agregados na mesma transação; idempotente por matchId (processed_results) */
  async function finishMatch(m, { status, winner, reason }) {
    const now = Date.now();
    return db.tx(async (t) => {
      const ins = await t.run('INSERT INTO processed_results (match_id, processed_at) VALUES ($1,$2) ON CONFLICT (match_id) DO NOTHING', [m.id, now]);
      if (ins.changes !== 1) return null; // já processado: nunca contar duas vezes
      await t.run('UPDATE matches SET status = $1, result_reason = $2, winner_seat = $3, ended_at = $4, turns = $5, revision = $6 WHERE id = $7',
        [status, reason, winner, now, m.st.turn, m.st.rev, m.id]);
      const out = [null, null];
      for (const seat of [0, 1]) {
        const result = status === 'anulada' ? 'anulada' : winner === null ? 'empate' : winner === seat ? 'vitoria' : 'derrota';
        await t.run('UPDATE match_players SET result = $1, stats = $2 WHERE match_id = $3 AND seat = $4', [result, JSON.stringify(m.stats[seat]), m.id, seat]);
        const userId = m.seats[seat].userId; if (!userId) continue;
        await t.run('INSERT INTO player_records (user_id, format, mode, updated_at) VALUES ($1,$2,$3,$4) ON CONFLICT (user_id, format, mode) DO NOTHING', [userId, m.format, m.mode, now]);
        const r = await t.get('SELECT * FROM player_records WHERE user_id = $1 AND format = $2 AND mode = $3', [userId, m.format, m.mode]);
        const s = m.stats[seat];
        if (result === 'anulada') r.voided += 1;
        else {
          r.played += 1; r.total_turns += m.st.turn;
          r.best_damage = Math.max(r.best_damage, s.pvDamage); r.best_heal = Math.max(r.best_heal, s.pvHeal);
          if (result === 'vitoria') {
            r.wins += 1; r.streak += 1; r.best_streak = Math.max(r.best_streak, r.streak);
            if (reason === 'abandono') r.abandon_wins += 1;
            if (reason === 'pv') r.fastest_win_turns = r.fastest_win_turns ? Math.min(r.fastest_win_turns, m.st.turn) : m.st.turn;
          } else if (result === 'derrota') { r.losses += 1; r.streak = 0; if (reason === 'abandono') r.abandon_losses += 1; } else { r.draws += 1; r.streak = 0; }
        }
        r.revision += 1;
        await t.run(`UPDATE player_records SET played=$1, wins=$2, losses=$3, draws=$4, abandon_wins=$5, abandon_losses=$6, voided=$7, streak=$8, best_streak=$9,
          total_turns=$10, best_damage=$11, best_heal=$12, fastest_win_turns=$13, revision=$14, updated_at=$15 WHERE user_id=$16 AND format=$17 AND mode=$18`,
        [r.played, r.wins, r.losses, r.draws, r.abandon_wins, r.abandon_losses, r.voided, r.streak, r.best_streak, r.total_turns, r.best_damage, r.best_heal, r.fastest_win_turns, r.revision, now, userId, m.format, m.mode]);
        out[seat] = recordView(r);
      }
      if (m.roomId) await t.run("UPDATE rooms SET state = 'finalizada', revision = revision + 1 WHERE id = $1 AND match_id = $2", [m.roomId, m.id]);
      await t.run('INSERT INTO audit_log (id, at, user_id, kind, detail) VALUES ($1,$2,$3,$4,$5)', [uuid(), now, null, 'match_end', JSON.stringify({ matchId: m.id, status, reason, winner })]);
      return out;
    });
  }

  async function loadActiveMatches() {
    const rows = await db.all("SELECT * FROM matches WHERE status = 'em_andamento'");
    const out = [];
    for (const r of rows) {
      const snap = await db.get('SELECT state_private FROM match_snapshots WHERE match_id = $1 ORDER BY revision DESC LIMIT 1', [r.id]);
      const players = await db.all('SELECT seat, user_id, display_name FROM match_players WHERE match_id = $1 ORDER BY seat', [r.id]);
      const seqRow = await db.get('SELECT MAX(seq) AS s FROM match_events WHERE match_id = $1', [r.id]);
      out.push({ row: r, snap: snap?.state_private || null, players, seq: Number(seqRow?.s || 0) });
    }
    return out;
  }

  return { createMatch, saveStep, commandSeen, finishMatch, loadActiveMatches };
}

export function recordView(r) {
  if (!r) return null;
  const decided = r.wins + r.losses + r.draws;
  return {
    format: r.format, mode: r.mode, played: r.played, wins: r.wins, losses: r.losses, draws: r.draws,
    abandonWins: r.abandon_wins, abandonLosses: r.abandon_losses, voided: r.voided, streak: r.streak, bestStreak: r.best_streak,
    totalTurns: r.total_turns, bestDamage: r.best_damage, bestHeal: r.best_heal, fastestWinTurns: r.fastest_win_turns,
    winRate: decided ? r.wins / decided : null, winRateDenominator: decided,
  };
}
