// Migrações versionadas — SQL compatível com PostgreSQL e SQLite.
// Tempos em milissegundos desde a época (BIGINT). Booleanos como INTEGER 0/1.
export const MIGRATIONS = [
  {
    version: 1,
    name: 'esquema inicial: contas, sessões, social, salas, partidas, recordes',
    sql: `
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL,
  username_key TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  public_id TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  avatar_id TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  profile_privacy TEXT NOT NULL DEFAULT 'friends',
  show_online INTEGER NOT NULL DEFAULT 1,
  revision INTEGER NOT NULL DEFAULT 1,
  created_at BIGINT NOT NULL,
  last_seen_at BIGINT
);
CREATE TABLE sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  csrf_token TEXT NOT NULL,
  user_agent TEXT,
  created_at BIGINT NOT NULL,
  last_used_at BIGINT NOT NULL,
  expires_at BIGINT NOT NULL,
  revoked_at BIGINT
);
CREATE INDEX idx_sessions_user ON sessions(user_id);
CREATE TABLE recovery_codes (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  code_hash TEXT NOT NULL,
  created_at BIGINT NOT NULL,
  used_at BIGINT
);
CREATE INDEX idx_recovery_user ON recovery_codes(user_id);
CREATE TABLE friends (
  user_low TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  user_high TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at BIGINT NOT NULL,
  PRIMARY KEY (user_low, user_high),
  CHECK (user_low < user_high)
);
CREATE INDEX idx_friends_high ON friends(user_high);
CREATE TABLE friend_requests (
  id TEXT PRIMARY KEY,
  sender_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  receiver_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status TEXT NOT NULL,
  created_at BIGINT NOT NULL,
  updated_at BIGINT NOT NULL,
  CHECK (sender_id <> receiver_id)
);
CREATE UNIQUE INDEX uq_friend_req_pending ON friend_requests(sender_id, receiver_id) WHERE status = 'pending';
CREATE INDEX idx_friend_req_receiver ON friend_requests(receiver_id, status);
CREATE TABLE blocks (
  blocker_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  blocked_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at BIGINT NOT NULL,
  PRIMARY KEY (blocker_id, blocked_id)
);
CREATE TABLE decks (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  format TEXT NOT NULL,
  catalog_version TEXT NOT NULL,
  revision INTEGER NOT NULL DEFAULT 1,
  created_at BIGINT NOT NULL,
  updated_at BIGINT NOT NULL
);
CREATE INDEX idx_decks_owner ON decks(owner_id);
CREATE TABLE deck_cards (
  deck_id TEXT NOT NULL REFERENCES decks(id) ON DELETE CASCADE,
  card_id TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  PRIMARY KEY (deck_id, card_id),
  CHECK (quantity > 0)
);
CREATE TABLE rooms (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL,
  host_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  format TEXT NOT NULL,
  mode TEXT NOT NULL DEFAULT 'privado',
  state TEXT NOT NULL,
  match_id TEXT,
  revision INTEGER NOT NULL DEFAULT 1,
  created_at BIGINT NOT NULL,
  expires_at BIGINT NOT NULL
);
CREATE UNIQUE INDEX uq_rooms_code_live ON rooms(code) WHERE state IN ('aguardando', 'pronta', 'em_partida');
CREATE TABLE room_members (
  room_id TEXT NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  seat INTEGER NOT NULL,
  deck_id TEXT,
  ready INTEGER NOT NULL DEFAULT 0,
  joined_at BIGINT NOT NULL,
  PRIMARY KEY (room_id, user_id)
);
CREATE TABLE invitations (
  id TEXT PRIMARY KEY,
  sender_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  recipient_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  room_id TEXT NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  status TEXT NOT NULL,
  created_at BIGINT NOT NULL,
  expires_at BIGINT NOT NULL
);
CREATE INDEX idx_invites_recipient ON invitations(recipient_id, status);
CREATE TABLE matches (
  id TEXT PRIMARY KEY,
  room_id TEXT,
  format TEXT NOT NULL,
  mode TEXT NOT NULL,
  rules_version TEXT NOT NULL,
  catalog_version TEXT NOT NULL,
  status TEXT NOT NULL,
  result_reason TEXT,
  winner_seat INTEGER,
  turns INTEGER NOT NULL DEFAULT 0,
  revision INTEGER NOT NULL DEFAULT 0,
  seed TEXT NOT NULL,
  started_at BIGINT NOT NULL,
  ended_at BIGINT
);
CREATE INDEX idx_matches_status ON matches(status);
CREATE TABLE match_players (
  match_id TEXT NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  seat INTEGER NOT NULL,
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  display_name TEXT NOT NULL,
  deck_snapshot TEXT NOT NULL,
  result TEXT,
  stats TEXT,
  PRIMARY KEY (match_id, seat)
);
CREATE INDEX idx_match_players_user ON match_players(user_id);
CREATE TABLE match_events (
  match_id TEXT NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  seq INTEGER NOT NULL,
  command_id TEXT,
  actor_seat INTEGER,
  event_type TEXT NOT NULL,
  payload_private TEXT,
  revision INTEGER NOT NULL,
  created_at BIGINT NOT NULL,
  PRIMARY KEY (match_id, seq)
);
CREATE UNIQUE INDEX uq_match_events_cmd ON match_events(match_id, command_id) WHERE command_id IS NOT NULL;
CREATE TABLE match_snapshots (
  match_id TEXT NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  revision INTEGER NOT NULL,
  state_private TEXT NOT NULL,
  created_at BIGINT NOT NULL,
  PRIMARY KEY (match_id, revision)
);
CREATE TABLE player_records (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  format TEXT NOT NULL,
  mode TEXT NOT NULL,
  played INTEGER NOT NULL DEFAULT 0,
  wins INTEGER NOT NULL DEFAULT 0,
  losses INTEGER NOT NULL DEFAULT 0,
  draws INTEGER NOT NULL DEFAULT 0,
  abandon_wins INTEGER NOT NULL DEFAULT 0,
  abandon_losses INTEGER NOT NULL DEFAULT 0,
  voided INTEGER NOT NULL DEFAULT 0,
  streak INTEGER NOT NULL DEFAULT 0,
  best_streak INTEGER NOT NULL DEFAULT 0,
  total_turns INTEGER NOT NULL DEFAULT 0,
  best_damage INTEGER NOT NULL DEFAULT 0,
  best_heal INTEGER NOT NULL DEFAULT 0,
  fastest_win_turns INTEGER,
  revision INTEGER NOT NULL DEFAULT 0,
  updated_at BIGINT NOT NULL,
  PRIMARY KEY (user_id, format, mode)
);
CREATE TABLE processed_results (
  match_id TEXT PRIMARY KEY,
  processed_at BIGINT NOT NULL
);
CREATE TABLE audit_log (
  id TEXT PRIMARY KEY,
  at BIGINT NOT NULL,
  user_id TEXT,
  kind TEXT NOT NULL,
  detail TEXT
);
CREATE INDEX idx_audit_at ON audit_log(at)
`,
  },
];
