# API HTTP e protocolo WebSocket — ECLIPSE online

Versões fixadas por partida: regras `eclipse-rules-2.0.0`, catálogo `V6-2.0.0` (consulte `GET /api/version`).
Todas as respostas são JSON (`Content-Type: application/json; charset=utf-8`, `Cache-Control: no-store`).
Erros: `{ "error": "mensagem amigável", "code": "identificador" }` com status HTTP adequado (400, 401, 403, 404, 409, 413, 415, 429, 500).

## Autenticação, sessão e CSRF

- Login/cadastro/recuperação criam uma sessão: cookie **`eclipse_session`** (`HttpOnly`, `SameSite=Lax` — ou `None`
  quando há `ALLOWED_ORIGINS` com HTTPS —, `Secure` em produção, validade deslizante de `SESSION_DAYS`).
  O banco guarda apenas o **hash** do token.
- A resposta traz `csrf`. Toda requisição que **altera dados** (POST/PATCH/DELETE autenticado) deve enviar o
  cabeçalho **`X-CSRF-Token`** com esse valor. `GET /api/session` e `GET /api/me` devolvem o token atual.
- Mutações com cabeçalho `Origin` diferente do próprio host (e fora de `ALLOWED_ORIGINS`) são recusadas (403).
- Limites: 600 req/min por IP; login 30/15 min por IP e 10/15 min por conta; cadastro `REGISTER_PER_HOUR` por IP;
  recuperação 10/h por IP e 5/h por conta; buscas 60/min; solicitações de amizade 20/h.

## Endpoints HTTP

| Método e caminho | Autenticação | Corpo / parâmetros | Resposta |
|---|---|---|---|
| `GET /api/health` | não | — | `{ ok, db, time }` (consulta o banco; 503 `db_down` se ele estiver indisponível) |
| `GET /api/version` | não | — | `{ rulesVersion, catalogVersion, passwordAlgo, net:{turnMs,reactionMs,reconnectMs,maxTimeouts}, roomTtlMs }` |
| `GET /api/session` | não | — | `{ user: null }` ou `{ user, csrf, recoveryCodesLeft, rulesVersion, catalogVersion }` |
| `POST /api/auth/register` | não | `{ username, password, confirm, displayName? }` | `{ user, csrf, recoveryCodes[8] }` (códigos exibidos só agora) |
| `POST /api/auth/login` | não | `{ username, password }` | `{ user, csrf }` — erro único "Usuário ou senha incorretos." (sem enumeração) |
| `POST /api/auth/logout` | sim | — | `{ ok }` revoga a sessão atual |
| `POST /api/auth/logout-all` | sim | — | `{ ok }` revoga todas as sessões |
| `POST /api/auth/recover` | não | `{ username, code, newPassword, confirm }` | `{ user, csrf, recoveryCodesLeft }` — consome 1 código, encerra sessões antigas |
| `POST /api/auth/password` | sim | `{ current, newPassword, confirm }` | `{ ok, csrf }` — encerra as outras sessões |
| `POST /api/auth/recovery-codes` | sim | `{ password }` | `{ recoveryCodes[8] }` (os antigos deixam de valer) |
| `GET /api/me` | sim | — | `{ user, csrf, recoveryCodesLeft, ... }` |
| `PATCH /api/me` | sim | `{ displayName?, avatarId? (ID 001–150 ou null), showOnline? }` | `{ user }` |
| `GET /api/me/export` | sim | — | perfil, baralhos, amigos, recordes e histórico próprios |
| `DELETE /api/me` | sim | `{ password }` | `{ ok }` — partidas concluídas ficam anônimas |
| `GET /api/decks` | sim | — | `{ decks[], official[] }` (oficiais têm id `off:<id>`) |
| `POST /api/decks` | sim | `{ name, format: "supremo"\|"classico", cards: { "001": 3, ... } }` | `{ deck, errors[] }` |
| `PATCH /api/decks/:id` | sim | `{ name?, format?, cards?, revision? }` | `{ deck, errors[] }` — 409 se `revision` divergir (outro dispositivo) |
| `DELETE /api/decks/:id` | sim | — | `{ ok }` |
| `GET /api/players/search?q=` | sim | prefixo do nome ou ID público | `{ players[] }` (máx. 20) |
| `GET /api/players/:publicId` | sim | — | `{ player, records[], friend }` |
| `GET /api/friends` | sim | — | `{ friends[] (com presence), incoming[], outgoing[], blocked[] }` |
| `POST /api/friends/requests` | sim | `{ publicId }` ou `{ username }` | `{ ok, requestId }` ou `{ ok, friends:true }` (pedido cruzado) |
| `POST /api/friends/requests/:id/accept` | sim (destinatário) | — | `{ ok }` |
| `POST /api/friends/requests/:id/decline` | sim (destinatário) | — | `{ ok }` |
| `POST /api/friends/requests/:id/cancel` | sim (remetente) | — | `{ ok }` |
| `DELETE /api/friends/:userId` | sim | — | `{ ok }` |
| `POST /api/blocks/:userId` | sim | — | `{ ok }` — remove amizade, cancela pedidos e convites |
| `DELETE /api/blocks/:userId` | sim | — | `{ ok }` |
| `GET /api/invites` | sim | — | `{ invites[] }` pendentes e válidos |
| `GET /api/rooms/current` | sim | — | `{ room }` (sala viva do usuário ou null) |
| `GET /api/rooms/:id` | sim (membro) | — | `{ room }` |
| `GET /api/records/me` | sim | — | `{ records[] }` por formato × modo |
| `GET /api/matches/history` | sim | `?page&size&format&mode` | `{ page, size, total, matches[] }` |
| `GET /api/matches/:id/summary` | sim (participante) | — | `{ match }` — sem o baralho do rival |

Nunca são retornados: hash de senha, token de sessão ou recuperação, endereço IP, semente, snapshot interno ou baralho rival.

### Objeto de recorde

`{ format, mode, played, wins, losses, draws, abandonWins, abandonLosses, voided, streak, bestStreak, totalTurns,
bestDamage, bestHeal, fastestWinTurns, winRate, winRateDenominator }` — `winRate = wins / (wins + losses + draws)`;
anuladas não entram no denominador. Não há ELO nesta edição.

## WebSocket `/ws`

Conexão autenticada pelo mesmo cookie de sessão (sem cookie válido: HTTP 401; `Origin` estranho: 403).
Mensagens JSON de até 16 KiB, no formato `{ "t": "TIPO", ... }`, limite de 30 mensagens/s por conexão.
Heartbeat: o servidor envia *ping* a cada 15 s; o cliente envia `PING` a cada 20 s.

### Cliente → servidor

| `t` | Campos | Efeito |
|---|---|---|
| `HELLO` | `rulesVersion, catalogVersion` | obrigatório antes das demais; versão diferente → `ERROR{code:'version'}` |
| `PING` | `at?` | `PONG{at, serverNow}` |
| `ROOM_CREATE` | `format` | cria sala privada (código de 8 caracteres sem ambíguos, expira em 30 min) |
| `ROOM_JOIN` | `code` | entra por código (erro genérico se inválido/expirado; `room_full`, `room_started`, `busy`) |
| `ROOM_LEAVE` | — | sai (anfitrião transfere ao outro; sala vazia fecha) |
| `ROOM_FORMAT` | `format` | só anfitrião; invalida prontidão |
| `DECK_SELECTED` | `deckRef` (`off:<id>` ou id do baralho da conta) | valida formato/composição; invalida prontidão |
| `READY` | `ready: bool` | exige baralho válido |
| `ROOM_START` | — | só anfitrião, com os dois conectados e prontos; congela cópia dos baralhos |
| `ROOM_STATE` | — | reenvia o estado da sala |
| `INVITE` | `userId` | convida amigo (não bloqueado) para a sala atual |
| `INVITE_ACCEPT` / `INVITE_DECLINE` | `inviteId` | responde convite (expirado/cancelado/sala cheia são rejeitados) |
| `QUEUE_JOIN` | `format, deckRef` | busca casual (filas por formato) |
| `QUEUE_LEAVE` | — | cancela a busca |
| `MATCH_CONFIRM` | `proposalId, accept` | confirma/recusa o adversário encontrado (prazo `MATCH_CONFIRM_MS`) |
| `ACTION_REQUEST` | `matchId, commandId (8–64 chars, único), expectedRevision, action` | intenção de jogo (abaixo) |
| `SNAPSHOT_REQUEST` | `matchId` | pede a própria visão completa |
| `REMATCH` | `matchId, accept?` | revanche exige aceite dos dois; nova partida e novo embaralhamento |

`action` é exatamente um item de `view.legal` (ex.: `{type:'summon', uid, pos, slot}`, `{type:'attack', uid, target}`,
`{type:'activate', uid, key}`, `{type:'nextPhase', to}`, `{type:'endTurn'}`, `{type:'surrender'}`) ou uma resposta
`{type:'answer', promptId, value}` ao `view.prompt` próprio. O ator é sempre o da sessão; não há `actorId`.

### Servidor → cliente

| `t` | Conteúdo |
|---|---|
| `HELLO_OK` | `user, serverNow, rulesVersion, catalogVersion, net, activeMatch?, room?` (retomada após reconexão) |
| `ROOM_JOINED` / `ROOM_STATE` / `ROOM_CLOSED` | sala: `code, format, mode, state (aguardando→pronta→em_partida→finalizada/fechada/expirada), members[{seat,name,publicId,connected,ready,hasDeck,deckValid}], canStart, isHost, expiresAt` — o baralho rival nunca aparece |
| `INVITE` / `INVITE_SENT` / `INVITE_UPDATE` | convites |
| `QUEUE_STATE` / `MATCH_FOUND` | busca casual |
| `MATCH_START` | `matchId, seat, format, mode, names, rulesVersion, catalogVersion, net` |
| `STATE_SNAPSHOT` | `matchId, revision, view, logs, deadline, presence` — visão filtrada do próprio assento |
| `EVENTS` | `matchId, revision, events (filtrados), logs (novos), view, deadline, presence` — um por comando aceito |
| `ACTION_RESULT` | `commandId, ok, error?, code?, revision, duplicate?` (`stale` → o servidor envia snapshot novo) |
| `OPPONENT_STATUS` | `presence[{connected, deadline}]` |
| `MATCH_END` | `result{winner, reason, outcome, turns}, stats, record` |
| `REMATCH` | `state: pedida \| aguardando \| recusada` |
| `PRESENCE` / `FRIENDS_CHANGED` | social |
| `ERROR` | `code, message` |

`view` contém: fase, turno, ativo, PV, contagens, mão própria (rival: `{id:null, hidden:true}` + UID opaco), campos
(cartas viradas do rival ocultas), cemitérios/banidos públicos, corrente, batalha, efeitos públicos, `prompt` (só se
for do próprio jogador; senão `waiting:{player, kind}`) e `legal` (ações legais do próprio jogador).

### Relógios (configuráveis)

- Decisão de turno `TURN_MS` (90 s), reação `REACTION_MS` (20 s), reconexão `RECONNECT_MS` (120 s).
- Expiração: reação passa; efeitos opcionais são recusados; escolhas obrigatórias usam a primeira opção válida na ordem
  canônica; sem prompt, o turno avança (`endTurn`). `MAX_TIMEOUTS` (3) expirações seguidas do relógio de turno = derrota por abandono.
- Desconexão de um jogador além do prazo: derrota por abandono. Ambos ausentes além do prazo: partida **anulada**
  (sem vitória/derrota). Falha do motor ou snapshot ausente após reinício: anulada com motivo auditável.

### Persistência e idempotência

Cada comando aceito grava `match_events` (com `command_id` único por partida) e o snapshot interno mais recente
em uma transação. Repetir `commandId` devolve `{ok:true, duplicate:true}` sem reaplicar nada (inclusive após reinício).
O resultado e os agregados de `player_records` são gravados na mesma transação, protegida por `processed_results(match_id)`:
um resultado nunca é contado duas vezes.
