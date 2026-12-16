# Testes — o que foi executado e o resultado real

Execução em 2026-12-15, Linux, Node.js 22.23.5 (host) e 22.24.0 (imagem Docker), PostgreSQL 16, Chromium
(Playwright). Tudo abaixo foi rodado de fato; os números são os da saída dos comandos. O que **não** foi testado
está listado no fim.

## 1. Testes automatizados — `npm test`

```
node --no-warnings --test tests/*.test.mjs
# tests 28 · pass 28 · fail 0 · ~16 s
```

**Motor (23 testes, `tests/engine.test.mjs`)**

1. catálogo: 150 cartas únicas, categorias e ranks oficiais
2. todas as 150 cartas têm handler registrado
3. validação de baralhos
4. visibilidade: mão e cartas viradas do adversário não vazam
5. batalha ATK×ATK destrói o menor e causa a diferença aos PV
6. defesa sem perfuração não causa dano aos PV; 008 perfura
7. 001 envenena antes do dano e 002 executa inimigo envenenado
8. 091 Decreto de Vael bloqueia ataques e armadilhas inimigas
9. 092 revive exatamente 3 personagens e aplica consequências
10. 093 congela 1 carta do baralho e 2 inimigas; 017 rank S descongela
11. 094 elimina definitivamente e infecta com veneno demoníaco
12. 095 purificação reduz intensidade conforme o rank da origem
13. 096 Lobo Carmesim: transformação e Retiro Espiritual após 5 rodadas
14. 097 Colapso da Realidade causa 300 HP
15. 100 Ruptura Continental interdita colunas vazias
16. 101 Legião: servos com 60% dos atributos e HP 50%
17. 104 Sequência do Nocaute aplica golpes 100/200/400
18. 105 Roda do Destino: esquiva cancela ataque e fere o atacante
19. 039 Portão dos Mortos: gasta 1 Alma e invoca inimigo banido anulado até o fim do turno
20. 071 Contrapeso Arcano: tributo inimigo permite invocar nível ≤ 4 da mão em defesa
21. 103 Cerimônia da Lua Sangrenta: paga 600 HP, marca até 3 e causa 150 HP a cada
22. determinismo: mesma semente e mesmas ações produzem o mesmo estado
23. fuzz: 60 partidas aleatórias sem exceção

**Servidor (5 testes, `tests/server.test.mjs`)** — servidor real em porta efêmera, dois ou três clientes
independentes (cookie jar e WebSocket próprios):

24. contas: cadastro, login, sessão, CSRF, troca de senha, códigos de recuperação, enumeração de usuários, limite de cadastro, logout
25. amizades, bloqueio, baralhos online e acesso a recursos de outra conta (todos recusados)
26. salas por código: código inválido, terceiro jogador, formato, troca de deck, **antitrapaça** (revisão antiga,
    ação inventada, carta alheia, terceiro enviando ação, `commandId` repetido idempotente), visão isolada (mão rival
    `null`, semente nunca enviada), **partida completa** entre dois bots de ações legais, recorde gravado uma única vez,
    reprocessamento do mesmo `matchId` ignorado, histórico/resumo, revanche
27. convites de amigos, fila casual com confirmação/recusa/re-fila, `Origin` estranho e WebSocket sem sessão recusados,
    "ocupado" (uma sala/partida/fila por conta), desistência com recorde
28. relógios (turno 700 ms, reação 500 ms, reconexão 1,5 s no teste): abandono por tempos esgotados, snapshot na
    reconexão, abandono por desconexão, ambos desconectados → partida anulada (`voided=1`, sem recorde), reinício do
    servidor restaura a partida do snapshot

**Mesma suíte do servidor contra PostgreSQL 16:**

```
TEST_DATABASE_URL=postgres://eclipse@127.0.0.1:54329/eclipse_test node --no-warnings --test tests/server.test.mjs
# tests 5 · pass 5 · fail 0
```

Observação honesta: uma execução anterior no PostgreSQL falhou no teste 26 por *timeout* de 8 s de um cliente de teste
enquanto um Chromium do E2E disputava a CPU. Isolado ele passou 3 de 3 vezes; o tempo de espera padrão do cliente de
teste foi elevado para 20 s e a suíte passou com PostgreSQL e SQLite rodando **simultaneamente** (5/5 e 28/28).

## 2. Navegador real — `npm run test:e2e`

`scripts/e2e.mjs` sobe o servidor com SQLite temporário e usa Chromium (Playwright), falhando em qualquer erro de console.

```
[e2e] offline: 43 ações pela interface, turno 7
[e2e] online: duas contas criadas e conectadas por WebSocket
[e2e] sala criada com código HPXUE3WY
[e2e] partida online iniciada nos dois navegadores
[e2e] online: 36 ações de A e 16 de B pela interface
[e2e] resultado: A=Vitória B=Derrota
[e2e] recordes idênticos em outro dispositivo: Supremo privado 1 1 0 0 100% (1/1) …
[e2e] OK
```

- Offline: menu → Duelo contra a IA → jogadas pela interface (cliques reais em cartas, menus de ação, alvos, prompts).
- Online: contexto A em 1366×800 (PC) e contexto B em 412×915 (celular) — cadastro pela interface, criação de sala,
  entrada pelo código, escolha de baralho, pronto, início; checagem de que nenhuma carta da mão rival tem `data-id`
  no DOM; os dois jogam pela interface; B desiste pelo botão flutuante → Menu → Desistir; tela de resultado nos dois
  com "Recorde oficial"; aba Recordes; login da conta A num **terceiro** contexto e comparação da linha de recordes.

Execução feita depois da correção de layout da seção 8 (a anterior, antes da correção, também passou: 31 ações offline; 18 + 18 online). As capturas de tela vão para a pasta passada na linha de comando e não são versionadas.

## 3. Fuzz e cobertura por carta

```
npm run fuzz
partidas: 200, concluídas: 200, turnos médios: 48.1 { pv: 134, compra: 66 }

node scripts/handler-report.mjs 300
docs/HANDLERS.md: 141 acionadas, 9 só teste dedicado, 0 sem acionamento; partidas 300/300, erros 0
```

O fuzz confere a cada passo que a projeção de cada jogador não contém cartas ocultas do rival e que a visão
mascarada da IA não traz identidades escondidas. O relatório `docs/HANDLERS.md` instrumenta **cada função** dos
handlers das 150 cartas e conta quantas vezes foi chamada; as 9 cartas cujo efeito não chegou a resolver nas
partidas aleatórias (condições raras) são cobertas pelos testes dedicados listados acima.

## 4. IA — `npm run ai:arena`

Torneio entre níveis com baralhos alternados independentemente dos assentos (amostras pequenas; servem para checar
a ordem dos níveis, não como medição precisa):

| Confronto | Partidas | Resultado | Tempo médio por decisão |
|---|---|---|---|
| difícil × normal | 24 | **16 × 8** | 4,7 ms |
| normal × iniciante | 24 | **17 × 7** | 0,5 ms |
| especialista × difícil | 16 | 7 × 9 | 20,1 ms |

Difícil > normal > iniciante ficou claro. Entre especialista e difícil **não houve diferença mensurável** nessa
amostra (7 × 9 em 16 partidas está dentro do acaso): especialista, mestre e lendário aprofundam a simulação de
respostas, mas a vantagem prática sobre o difícil não foi demonstrada.

## 5. Servidor em contêiner — Docker

- `docker build` da imagem do `Dockerfile`: **construída** (no ambiente de teste, cujo proxy intercepta TLS, o
  `npm ci` precisou receber o certificado desse proxy por meio de uma variante temporária do Dockerfile; o
  `Dockerfile` do repositório não tem nada disso e não precisa em uma rede comum).
- Contêiner com SQLite e volume: `HEALTHCHECK` → `healthy`; dados preservados após `docker restart`.
- Contêiner apontando para PostgreSQL 16: `/api/health` → `{"ok":true,"db":"postgres"}`.
- `npm run smoke -- http://localhost:PORTA` nos dois contêineres:

```
• health ok (banco: postgres)
• duas contas criadas
• WebSocket conectado (HELLO_OK)
• sala EMU7KJ8Y criada e acessada pelo código
• partida … iniciada (revisão 0)
• informação oculta preservada: 5 cartas do rival sem identidade, 5 próprias visíveis
• fim: A=derrota B=vitoria (desistencia)
• recordes oficiais gravados: A 1 derrota, B 1 vitória
• contas temporárias excluídas
SMOKE: OK
```

- `argon2` nativo carregou dentro da imagem (hash Argon2id em uso).
- O limite de cadastros por IP (5/h) bloqueou a 3ª execução seguida do smoke, como esperado.
- `docker compose up` **não** foi concluído: o download de `postgres:16` foi recusado pelo Docker Hub com
  `429 Too Many Requests`. O mesmo arranjo (imagem do app + PostgreSQL 16) foi verificado com um PostgreSQL local.

## 6. Backup e restauração

- PostgreSQL: `pg_dump -Fc` → `createdb` → `pg_restore --no-owner` → servidor iniciou no banco restaurado e leu as partidas.
- SQLite: confirmado que copiar só o `.sqlite` com o servidor ativo **perde** dados (ficam no `-wal`); `VACUUM INTO`
  gerou cópia consistente com todas as partidas e resultados processados. Procedimento em `docs/HOSPEDAGEM.md`.

## 7. Build offline

`npm run build:offline` → `dist/eclipse-offline/` (171 arquivos, script 392 KiB) e `dist/eclipse-offline.zip`
(17,2 MiB). Aberto via `file://` no Chromium: menu e duelo contra a IA sem erros de console. O mesmo bundle servido
por `STATIC_DIR=dist/eclipse-offline` respondeu `index.html`, `js/eclipse.js` e `sw.js`.

## 8. Layout

Arena conferida por captura de tela em 1920×1080, 1440×900, 1366×768, 1280×720, 1024×768 e 412×915 (celular, no E2E).
Nessa conferência foi encontrado e corrigido um transbordo dos botões da linha central para baixo da barra lateral
em 1366 px; depois da correção nenhum elemento da linha central invade a barra lateral nessas resoluções.

## 8b. Artes do autor (2026-12-16)

- `python3 scripts/clean-card-numbers.py` → 14 cartas limpas. Conferidas uma a uma por imagem: os números impressos
  foram removidos e os ícones e rótulos das caixas preservados (resta um pequeno traço decorativo roxo no 006).
- `npm run verify:assets` → `assets.zip: 100 arquivos conferidos, 0 problemas; art-manifest.json: 151 entradas`
  (14 `full_card`, 7 com ilustração do autor).
- Galeria `gallery.html?...&demo=1`: os números desenhados por cima mudam com valores de duelo (ATK +600 em verde,
  DEF −300 e HP pela metade em vermelho), inclusive na Forma Carmesim (base ATK 4160 / DEF 2400 / HP 2400).
- Duelo Roger × Carlão contra a IA a 1440×860: as cartas completas aparecem na mão, no campo e no zoom com
  os números sobrepostos, sem erros no console.
- Build offline (`file://`): a coleção carregou as 13 cartas completas (miniaturas 512 px) com os números
  sobrepostos. O pacote não leva os originais: 223 arquivos, 33,9 MiB.
- `npm test`: 28/28. `npm run test:e2e`: OK (offline com 45 ações, turno 9; online com duas contas, sala por código,
  partida até o resultado e recordes iguais em outro dispositivo).

## 8c. Reformulação de jogabilidade (2026-12-16)

- `npm test`: **37/37** (inclui os testes de motivos de bloqueio, os 7 testes do tutorial prático e o do formato
  rápido).
- Tutorial prático, `node scripts/e2e-tutorial.mjs <url>`: as **5 situações foram concluídas pela interface** em
  914×411 com toque (invocar; atacar, com prévia `Faelan: ATK 1650 × 700 → destrói; rival perde 950 PV.`;
  defender; armadilha, com janela de resposta mostrando **1** carta destacada; combo). Nenhum botão de ação ficou fora
  da tela e não houve erro no console.
- Testes de motor do tutorial: a janela de resposta aparece quando existe reação legal (e só com a carta elegível);
  sem reação legal o rival não é consultado.
- Encontrado e corrigido nesta etapa: clicar numa ação do painel de seleção cancelava o modo de ataque (o clique
  chegava ao tabuleiro como clique no vazio); a seta de ataque ficava na tela quando o ataque terminava sem impacto.
- Ritmo do formato oficial e do rápido experimental medido em IA × IA: ver [`FORMATO_RAPIDO.md`](FORMATO_RAPIDO.md).
  No oficial, 65% (IA normal, 60 duelos) e 96% (IA difícil, 24 duelos) terminaram por compra impossível.
- `npm run test:e2e`: OK depois das mudanças (offline e online com duas contas).

## 9. O que NÃO foi testado

- **Hospedagem real**: nenhum servidor público foi publicado; HTTPS/WSS por proxy reverso (Caddy/Nginx) não foi
  executado, apenas documentado.
- **APK / Android nativo**: nenhum APK foi gerado. O layout de celular foi testado por emulação de viewport no
  Chromium, não em aparelho físico; a instalação como PWA não foi testada (exige HTTPS).
- **Safari/Firefox**: os testes de navegador usaram apenas Chromium.
- **`docker compose`** completo (bloqueado pelo limite do Docker Hub, ver seção 5).
- **Carga**: não houve teste com muitas partidas simultâneas.
- **Artes**: as 14 cartas completas e 21 ilustrações enviadas pelo autor estão integradas com status `review`;
  nenhuma foi aprovada pelo autor, e a atribuição das ilustrações a IDs precisa da conferência dele. As outras
  cartas continuam com a montagem modular e arte provisória.
- **Jogadores humanos**: nenhum teste de ritmo ou diversão foi feito com pessoas. As métricas de duração e tempo
  ocioso existem no cliente (só locais), mas não há dados reais coletados.
