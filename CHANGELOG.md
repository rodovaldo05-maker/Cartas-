# Changelog

## 2.1.0-dev — em andamento

### Jogabilidade
- Turno apresentado em 3 momentos (Preparar / Jogar / Batalhar); o motor continua com as 6 fases oficiais.
- Painel de seleção: carta ampliada, efeito em linguagem natural, ações com custo, casas permitidas destacadas e
  motivo quando a carta não pode agir (`blockReasons`). Cancelar não paga nada.
- Prévia de ataque só com valores públicos. Indicadores só com estado real: Ascensão disponível, Alvo envenenado,
  Ataque redirecionado.
- Celular deitado (914×411): três colunas, mão recolhível, decisões na base do campo; histórico na gaveta lateral.
- VFX: escudo em defesa, duração visível dos status, revelação dramática de armadilha, cinemática suprema pulável,
  opção *Reduzir clarões*.
- Tutorial prático com 5 situações (invocar, atacar, defender, armadilha, combo) no motor oficial.
- Métricas de duelo (`shared/metrics.js`): simulação IA × IA (`npm run metrics`) e telemetria local no cliente
  (*Recordes → Métricas*), sem envio pela rede.
- Formato **rápido experimental** (4000 PV, baralhos de 30 cartas), só offline e com recordes separados, criado
  porque a simulação mostrou duelos oficiais terminando por falta de cartas. Ver `docs/FORMATO_RAPIDO.md`.

### Artes do autor
- 14 cartas completas (001–010, 094, 095, 096 e 096 Carmesim): números impressos apagados por inpainting
  (`scripts/clean-card-numbers.py`); ATK/DEF/HP/PWR redesenhados por cima com os dígitos oficiais e **atualizados
  durante o duelo** (verde acima da base, vermelho abaixo). Faixas por carta em `assets/cards/layout.json`.
- 21 ilustrações separadas (Roger, Alfredo, Carlão, Keius, John) importadas por ID (`scripts/import-illustrations.py`);
  usadas na moldura modular em 011, 012, 028, 029, 030, 097, 099 e como alternativa nas demais.
- Originais preservados em `assets/*/originais/` (fora da imagem Docker e do pacote offline); status `review`.
- Opções em Configurações: ocultar artes em revisão; preferir ilustração em camadas.
- Moldura carmesim corrigida; texto de efeito longo reduz a fonte para caber.

## 2.0.0 — 2026-12-15

Primeira edição completa a partir do *Projeto Mestre V2.0* (regras `eclipse-rules-2.0.0`, catálogo `V6-2.0.0`).

### Jogo
- Motor de regras único (offline e online): fases, zonas, corrente de respostas, batalha, status com duração e
  intensidade, purificação, congelamento, banimento, almas, tributos, campos, equipamentos, projeções por jogador.
- **150 cartas** com handler registrado; cobertura medida por ID em `docs/HANDLERS.md`.
- 6 baralhos oficiais; editor de baralhos com validação; coleção com filtros e detalhe.
- IA em 6 níveis (iniciante, normal, difícil, especialista, mestre, lendário), decidindo apenas sobre a visão mascarada.
- Arena responsiva (PC e celular), VFX em canvas, áudio procedural, tutorial e treino.
- Cartas montadas com os componentes originais do `assets.zip` (molduras, placas, ranks, estrelas, faixas, dígitos,
  símbolos e verso); referências 001–004 usadas só no próprio ID (status `review`).

### Online
- Servidor Node.js autoritativo (HTTP JSON + WebSocket), PostgreSQL ou SQLite com migrações.
- Contas: Argon2id (fallback scrypt), sessões em cookie HttpOnly, CSRF, códigos de recuperação, exportação e exclusão.
- Amizades, bloqueios, presença, convites, salas por código (8 caracteres, 30 min), busca casual com confirmação.
- Relógios de turno (90 s) e reação (20 s), reconexão em 120 s, abandono, partidas anuladas, revanche.
- Recordes oficiais transacionais e idempotentes por `matchId`; histórico com filtros.
- Antitrapaça: `commandId` idempotente, `expectedRevision`, validação de cada intenção pelo motor, projeção por jogador.

### Entrega
- Build offline (`npm run build:offline`), PWA, imagem Docker com healthcheck, `docker-compose.yml`.
- Testes: 28 automatizados, E2E em navegador com dois clientes, fuzz, relatório de handlers, torneio de IA,
  teste de fumaça para servidor publicado (`npm run smoke`). Resultados em `docs/TESTES.md`.
