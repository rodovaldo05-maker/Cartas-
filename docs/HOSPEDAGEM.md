# Hospedagem do ECLIPSE — Duelo dos Naipes

O servidor é **um único processo Node.js** que serve o cliente (HTML/CSS/JS/assets), a API HTTP JSON (`/api/...`)
e o WebSocket da partida (`/ws`). Ele precisa de um banco: **PostgreSQL** (recomendado em produção) ou
**SQLite embutido** (`node:sqlite`, arquivo local — bom para um servidor pequeno ou de teste).

> Este projeto **não** foi hospedado em nenhum provedor. Os passos abaixo foram verificados localmente
> (Node direto, imagem Docker com SQLite e com PostgreSQL 16, backup/restauração) — ver `docs/TESTES.md`.
> Em um provedor real, confira HTTPS, domínio e firewall por conta própria e rode `npm run smoke -- https://seu-dominio`.

## 1. Requisitos

- Node.js **22.5+** (testado com 22.23 e 22.24) — ou Docker.
- PostgreSQL **13+** (testado com 16) — opcional; sem `DATABASE_URL` o servidor usa SQLite em `server/data/eclipse.sqlite`.
- Um domínio com **HTTPS** (obrigatório em produção: cookies `Secure`, PWA e `wss://`).
- **Uma instância só.** Salas, fila, relógios e partidas vivas ficam na memória do processo (com snapshot no banco
  a cada ação). Não rode duas réplicas atrás de um balanceador; para mais capacidade, use uma máquina maior.

## 2. Variáveis de ambiente

Copie `.env.example` para `.env` e ajuste. Principais:

| Variável | Padrão | Uso |
|---|---|---|
| `PORT` / `HOST` | `8080` / `0.0.0.0` | Onde o servidor escuta. |
| `DATABASE_URL` | vazio | `postgres://usuario:senha@host:5432/banco`. Vazio = SQLite. |
| `SQLITE_PATH` | `server/data/eclipse.sqlite` | Caminho do arquivo SQLite. |
| `SERVER_SECRET` | vazio (aviso no log) | Valor aleatório longo (`openssl rand -hex 32`). "Pepper" dos hashes de token de sessão e códigos de recuperação. **Trocar invalida sessões e códigos existentes.** |
| `SECURE_COOKIES` | `1` fora de `--dev` | Cookies com `Secure`. Deixe `1` atrás de HTTPS. Só use `0` em teste local por HTTP. |
| `TRUST_PROXY` | `0` | `1` atrás de proxy reverso: o IP real vem de `X-Forwarded-For` (usado no limite de cadastros/logins). |
| `ALLOWED_ORIGINS` | vazio | Origens extras (separadas por vírgula) se o cliente for servido em **outro domínio**. Ativa CORS com credenciais e cookie `SameSite=None`. Vazio = só a própria origem. |
| `SESSION_DAYS` | `30` | Validade deslizante da sessão. |
| `ROOM_TTL_MS` | `1800000` | Sala por código expira em 30 min sem início. |
| `INVITE_TTL_MS` | `600000` | Convite expira em 10 min. |
| `TURN_MS` / `REACTION_MS` | `90000` / `20000` | Relógio do turno e da janela de resposta. |
| `RECONNECT_MS` | `120000` | Tempo para voltar após queda antes de perder por abandono. |
| `MAX_TIMEOUTS` | `3` | Tempos esgotados seguidos que causam derrota por abandono. |
| `MATCH_CONFIRM_MS` | `20000` | Tempo para aceitar a partida encontrada na busca casual. |
| `REGISTER_PER_HOUR` | `5` | Cadastros por IP por hora. |
| `STATIC_DIR` | vazio | Servir outra pasta de cliente (ex.: `dist/eclipse-offline`, o bundle gerado por `npm run build:offline`). |
| `LOG_LEVEL` | `info` | `debug`, `info`, `warn`, `error`. |

As migrações do banco rodam **automaticamente** na inicialização (tabela `schema_migrations`). Para aplicar sem
subir o servidor: `npm run migrate`.

## 3. Opção A — Node direto (VPS)

```bash
git clone <seu-repositório> eclipse && cd eclipse
npm ci --omit=dev           # ws + argon2 + pg (argon2/pg são opcionais; sem argon2 usa scrypt)
cp .env.example .env        # edite DATABASE_URL, SERVER_SECRET, TRUST_PROXY=1
npm run start:env           # node --env-file=.env server/index.js
curl http://127.0.0.1:8080/api/health   # {"ok":true,"db":"postgres",...}
```

Mantenha o processo vivo com systemd (exemplo `/etc/systemd/system/eclipse.service`):

```ini
[Unit]
Description=ECLIPSE servidor
After=network.target postgresql.service

[Service]
WorkingDirectory=/opt/eclipse
ExecStart=/usr/bin/node --no-warnings --env-file=/opt/eclipse/.env server/index.js
Restart=always
User=eclipse
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
```

`systemctl enable --now eclipse`. O processo trata `SIGTERM` (fecha sockets e banco); partidas em andamento são
restauradas do último snapshot ao reiniciar (ou anuladas com motivo `falha_servidor` se o snapshot não puder ser lido).

## 4. Opção B — Docker

```bash
docker build -t eclipse .
# SQLite com volume (os dados ficam no volume eclipse-data):
docker run -d --name eclipse -p 8080:8080 -v eclipse-data:/app/server/data \
  -e SERVER_SECRET=$(openssl rand -hex 32) -e TRUST_PROXY=1 eclipse
# PostgreSQL:
docker run -d --name eclipse -p 8080:8080 -e DATABASE_URL=postgres://... -e SERVER_SECRET=... -e TRUST_PROXY=1 eclipse
```

A imagem tem `HEALTHCHECK` em `/api/health` (que consulta o banco; responde 503 se ele cair) e roda como usuário `node`.

`docker-compose.yml` sobe PostgreSQL 16 + servidor (desenvolvimento/teste local; troque `POSTGRES_PASSWORD`):

```bash
POSTGRES_PASSWORD=uma-senha-forte SERVER_SECRET=$(openssl rand -hex 32) docker compose up -d --build
```

O compose padrão usa `SECURE_COOKIES=0` porque expõe HTTP na porta 8080. **Em produção defina `SECURE_COOKIES=1`
e coloque o proxy HTTPS da seção 5 na frente.**

## 5. HTTPS e WebSocket (proxy reverso)

O WebSocket usa o mesmo host e porta do site (`/ws`), então o proxy só precisa repassar o *upgrade*.

**Caddy** (certificado automático), `Caddyfile`:

```
jogo.seudominio.com {
    encode gzip
    reverse_proxy 127.0.0.1:8080
}
```

**Nginx**:

```nginx
server {
    listen 443 ssl http2;
    server_name jogo.seudominio.com;
    ssl_certificate     /etc/letsencrypt/live/jogo.seudominio.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/jogo.seudominio.com/privkey.pem;

    location /ws {
        proxy_pass http://127.0.0.1:8080;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_read_timeout 120s;      # o servidor envia ping a cada 15 s
    }
    location / {
        proxy_pass http://127.0.0.1:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Com proxy: `TRUST_PROXY=1` e `SECURE_COOKIES=1`. O servidor confere o cabeçalho `Origin` do WebSocket e das
mutações HTTP: o domínio público precisa ser o mesmo do `Host` repassado (ou estar em `ALLOWED_ORIGINS`).

### Cliente em outro domínio (opcional)

Se o cliente estático ficar em outro lugar (por exemplo o ZIP offline publicado num CDN próprio), defina
`ALLOWED_ORIGINS=https://cliente.exemplo.com` no servidor, e no cliente informe o endereço do servidor em
*Configurações → Servidor online*. Navegadores que bloqueiam cookies de terceiros podem impedir o login nesse
arranjo; servir cliente e servidor no **mesmo domínio** é o caminho mais confiável.

## 6. PostgreSQL

```sql
CREATE USER eclipse WITH PASSWORD 'senha-forte';
CREATE DATABASE eclipse OWNER eclipse;
```

`DATABASE_URL=postgres://eclipse:senha-forte@127.0.0.1:5432/eclipse`. Para banco gerenciado com TLS, acrescente
`?sslmode=require` conforme o provedor.

## 7. Backup e restauração

**PostgreSQL** (verificado: dump → restauração em banco novo → servidor sobe e lê as partidas):

```bash
pg_dump -Fc -d "$DATABASE_URL" -f eclipse-$(date +%F).dump
createdb eclipse_novo && pg_restore --no-owner -d eclipse_novo eclipse-AAAA-MM-DD.dump
```

**SQLite**: o banco usa WAL, então **não copie só o arquivo `.sqlite` com o servidor rodando** (as últimas
gravações ficam no `-wal`). Faça uma cópia consistente com `VACUUM INTO`:

```bash
node --no-warnings -e "new (require('node:sqlite').DatabaseSync)('server/data/eclipse.sqlite').exec(\"VACUUM INTO 'backup-$(date +%F).sqlite'\")"
# no Docker:
docker exec eclipse node --no-warnings -e "new (require('node:sqlite').DatabaseSync)('/app/server/data/eclipse.sqlite').exec(\"VACUUM INTO '/app/server/data/backup.sqlite'\")"
```

Para restaurar, pare o servidor, substitua `eclipse.sqlite` pelo backup (apague `-wal`/`-shm` antigos) e suba de novo.

## 8. Depois de publicar

```bash
npm run smoke -- https://jogo.seudominio.com
```

O teste de fumaça cria duas contas temporárias, abre uma sala por código, inicia uma partida real, confere que a
mão do rival chega oculta, faz um jogador desistir, confere os recordes oficiais e **exclui** as duas contas.
Ele consome 2 cadastros do limite por hora do IP de onde roda.

Checklist: `/api/health` responde `ok`; login funciona no navegador (cookie `Secure` exige HTTPS); duas contas em
navegadores diferentes conseguem jogar por código; o log não mostra os avisos de `SERVER_SECRET` e de cookies sem `Secure`.

## 9. PWA e uso no Android

Servido por HTTPS, o cliente registra `sw.js` e `manifest.webmanifest`: no Chrome do Android aparece
"Instalar app"/"Adicionar à tela inicial". O service worker guarda imagens e fontes; API e WebSocket nunca são
cacheados. **Nenhum APK foi gerado** neste projeto.

## 10. Versão offline

`npm run build:offline` gera `dist/eclipse-offline/` e `dist/eclipse-offline.zip`: abre direto do disco
(`index.html`), sem servidor, com duelo contra IA, coleção, editor, treino e recordes locais. Também pode ser
publicado como site estático (o multiplayer então aponta para o servidor configurado em *Configurações*).

## 11. Artes das cartas

Arte final pronta: coloque `assets/cards/NNN.png` (carta completa) ou `assets/illustrations/NNN.png`
(ilustração), rode `npm run verify:assets` (registra hash e status `review` no `shared/art-manifest.*`) e reinicie.
Pelo navegador também é possível importar uma arte por carta (Coleção → carta → *Importar arte…*), que fica salva
só naquele navegador.

Artes enviadas pelo autor (originais em `assets/*/originais/`, que **não** vão para a imagem Docker nem para o pacote
offline): depois de editar um `mapeamento.json`, rode `npm run art:cards` (apaga os números impressos e grava as
faixas dos números dinâmicos em `assets/cards/layout.json`; requer Python 3 com Pillow, NumPy e
`opencv-python-headless`) e/ou `npm run art:illustrations` (requer Pillow), depois `npm run verify:assets`.
