# ECLIPSE — Duelo dos Naipes

Jogo de cartas estratégico por turnos com **150 cartas**, **modo offline contra IA** (6 níveis) e
**multiplayer online real** com servidor autoritativo, banco de dados, contas oficiais, amizades,
convites, salas por código, busca casual e recordes persistentes. Implementado a partir do
*Projeto Mestre V2.0* (`docs/ECLIPSE_Projeto_Mestre_V2.txt`) e dos componentes gráficos do `assets.zip`
(100 arquivos, conferidos por hash em `scripts/verify-assets.mjs`).

## Requisitos

- **Node.js 22.5 ou superior** (usa `node:sqlite` embutido quando não há PostgreSQL).
- Navegador moderno (Chrome/Edge/Firefox/Safari recentes; Chrome no Android).
- Opcional: **PostgreSQL 13+** (recomendado para produção).

## Começo rápido

```bash
npm install          # instala ws, argon2 (opcional), pg (opcional) e esbuild (build)
npm start            # servidor + cliente em http://localhost:8080  (banco SQLite em server/data/)
```

Abra `http://localhost:8080`. O menu oferece **Duelo contra a IA**, **Multiplayer online**, **Baralhos**,
**Coleção — 150 cartas**, **Como jogar & treino**, **Recordes**, **Configurações** e **Créditos**.

Para testar o online localmente, abra duas janelas **com perfis/sessões diferentes** (por exemplo, uma janela
normal e uma anônima, ou dois navegadores), crie uma conta em cada, crie uma sala em uma e entre com o código na outra.

Desenvolvimento (cookies sem `Secure`, logs detalhados): `npm run dev`.

### Docker

```bash
docker build -t eclipse .
docker run -d -p 8080:8080 -v eclipse-data:/app/server/data -e SERVER_SECRET=$(openssl rand -hex 32) -e SECURE_COOKIES=0 eclipse
```

(`SECURE_COOKIES=0` só para testar por HTTP local; em produção use HTTPS — ver [`docs/HOSPEDAGEM.md`](docs/HOSPEDAGEM.md),
que também cobre PostgreSQL, proxy reverso para WSS, systemd, `docker compose` e backup.)

### Modo offline (sem servidor)

```bash
npm run build:offline   # gera dist/eclipse-offline/ e dist/eclipse-offline.zip
```

Descompacte o ZIP e abra `index.html` direto do disco: duelo contra IA, coleção, editor de baralhos, treino e
configurações funcionam sem internet. Decks, opções e recordes locais ficam no navegador. O multiplayer exige um
servidor (informe o endereço em *Configurações → Servidor online*).

## Testes

```bash
npm test               # motor (23 testes, inclui fuzz de 60 partidas) + protocolo do servidor (5 testes com 2 clientes reais)
npm run test:e2e       # navegador real (Chromium/Playwright): duelo offline + dois navegadores jogando online
npm run fuzz           # 200 partidas aleatórias completas com verificação de projeção/máscara
npm run ai:arena       # torneio entre níveis de IA
npm run metrics        # ritmo do duelo em IA × IA (turnos, turnos sem ação, combos, Ascensões); args: duelos nível formato
npm run test:tutorial -- http://localhost:8080  # E2E do tutorial prático (5 situações) em tela 914×411
node scripts/handler-report.mjs 300   # regenera docs/HANDLERS.md com cobertura medida por ID
npm run smoke -- https://seu-dominio  # teste de fumaça contra um servidor já publicado (cria e exclui 2 contas)
```

Para rodar os testes de protocolo contra PostgreSQL: `TEST_DATABASE_URL=postgres://usuario@host:porta/banco npm test`.
Resultados reais da última execução estão em [`docs/TESTES.md`](docs/TESTES.md).

## Estrutura

| Pasta | Conteúdo |
|---|---|
| `shared/engine/` | Motor de regras puro (sem DOM/rede), usado igualmente pelo cliente offline e pelo servidor: fases, zonas, corrente de respostas, batalha, efeitos, durações, projeções por jogador e handlers das 150 cartas (`cards.js`). |
| `shared/ai/` | IA com 6 níveis e perfis por personagem. Decide **somente sobre a visão mascarada** do próprio jogador (`maskState`). |
| `shared/catalog.*`, `shared/decks.*` | Catálogo das 150 cartas e 6 baralhos oficiais, gerados do Projeto Mestre (`npm run build:catalog`). |
| `shared/art-manifest.*` | Manifesto de arte (cardId, imageKind, path, sha256, status, origem, faixas dos números). Gerado por `npm run verify:assets`; todas as artes enviadas estão com status `review`. |
| `client/` | Cliente HTML/CSS/JS (módulos ES, sem CDN): menus, coleção, editor, arena, VFX em canvas, áudio procedural WebAudio, tutorial, online. |
| `server/` | Servidor Node.js: HTTP JSON + WebSocket, autenticação, banco (PostgreSQL ou SQLite), salas, fila, partidas autoritativas, recordes. |
| `assets/` | Componentes originais do `assets.zip` + fontes OFL + componentes derivados (`assets/generated/`, ver `derivations.json`). |
| `scripts/` | Build do catálogo, verificação/derivação de assets, build offline, fuzz, torneio de IA, E2E, relatório de handlers. |
| `tests/` | Testes do motor e do protocolo online. |
| `docs/` | Projeto Mestre, [formato rápido experimental](docs/FORMATO_RAPIDO.md), [CHANGELOG](CHANGELOG.md), [API e protocolo](docs/API.md), [hospedagem](docs/HOSPEDAGEM.md), [handlers por ID](docs/HANDLERS.md), [testes](docs/TESTES.md). |

## Regras de visibilidade e antitrapaça (resumo)

- O servidor é a única fonte dos resultados online. O cliente envia **intenções** (`ACTION_REQUEST` com `commandId`
  e `expectedRevision`); o motor valida fase, prioridade, custo, alvo e propriedade.
- Cada jogador recebe **apenas a própria projeção**: mão, ordem do baralho, cartas viradas e semente do rival nunca
  são enviadas (IDs ocultos viram `null`; UIDs são opacos e trocados ao voltar ao baralho).
- Comando repetido é idempotente; revisão antiga é rejeitada com novo snapshot; ações fora de fase, de carta alheia
  ou inventadas são recusadas sem alterar o estado.
- A IA offline também joga apenas com a visão filtrada.

## Contas e dados

Nome de usuário único normalizado (acentos e maiúsculas não diferenciam), senha ≥ 12 caracteres com hash
**Argon2id** (fallback `scrypt` do Node se o pacote `argon2` não compilar), sessão por token aleatório em cookie
`HttpOnly` + `SameSite` + `Secure` (produção), proteção CSRF em toda mutação, 8 **códigos de recuperação** de uso único
(guardados apenas como hash), troca de senha encerra sessões antigas, exportação e exclusão de dados.

## O que não está incluído

- Nenhum servidor foi hospedado por este projeto: siga [`docs/HOSPEDAGEM.md`](docs/HOSPEDAGEM.md) no provedor de sua escolha.
- Nenhum APK foi gerado. O cliente funciona no navegador do Android e pode ser instalado como PWA quando servido por HTTPS.
- Artes: 21 cartas já têm arte enviada pelo autor (status `review`, ver *Artes das cartas* abaixo). As demais usam a
  montagem modular com os componentes originais do `assets.zip` e arte provisória por naipe.

## Artes das cartas

| Fonte | IDs | Como aparece |
|---|---|---|
| Cartas completas do autor (`assets/cards/originais/`) | 001–010, 094, 095, 096 e 096 Carmesim | Carta inteira do autor; os números impressos foram apagados (`scripts/clean-card-numbers.py`) e o jogo desenha ATK/DEF/HP/PWR por cima com os dígitos oficiais, **atualizados durante o duelo** (verde = acima da base, vermelho = abaixo). |
| Ilustrações do autor (`assets/illustrations/originais/`) | 011, 012, 028, 029, 030, 097, 099 | Ilustração dentro da moldura modular, com textos e números do catálogo. |
| Montagem modular | demais IDs | Componentes originais + arte provisória por naipe. |

- Os originais nunca são alterados; os derivados web ficam em `assets/cards/` (1024×1536 e miniatura 512×768) e
  `assets/illustrations/` (1200×800). Arquivo → ID em `assets/cards/mapeamento.json` e `assets/illustrations/mapeamento.json`.
- A atribuição das 21 ilustrações a IDs foi feita por personagem, pose e habilidade e **precisa da sua conferência**;
  corrija o `mapeamento.json` e rode `npm run art:illustrations` / `npm run art:cards` e `npm run verify:assets`.
- Arte nunca muda regra: valores, efeitos e textos do duelo vêm sempre do catálogo.
- Em *Configurações* é possível ocultar as artes em revisão ou preferir a ilustração em camadas à carta completa.
- Galeria de conferência: `/gallery.html?ids=001,096c,010&w=320&demo=1` (o sufixo `c` mostra a Forma Carmesim;
  `demo=1` mostra cada carta também com valores de duelo de exemplo).
- Prévias em [`docs/previa-artes/`](docs/previa-artes/).

## Licenças

Fontes Cinzel, Cinzel Decorative e EB Garamond: SIL Open Font License (textos em `assets/fonts/`).
Componentes gráficos: fornecidos pelo autor no `assets.zip`.
