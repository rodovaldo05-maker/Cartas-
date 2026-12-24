# ROUBA-BOSS

Arena 3D em voxels para 2 a 8 jogadores com uma criatura colossal no meio. **Quem derruba a criatura vira a criatura**; os outros precisam derrubar o novo chefão para roubar a transformação. Cada segundo como chefão vale 10 pontos, e quem tiver mais pontos em 5 minutos vence.

Roda no navegador do PC e do Android (instalável como app/PWA). Dá para jogar contra bots sem internet ou online com amigos por código de sala.

## Como rodar

Precisa de Node.js 20 ou mais novo.

```bash
npm install
npm run build      # gera a pasta dist/
npm start          # servidor em http://localhost:8080
```

- **No PC**: abra `http://localhost:8080`.
- **No celular, na mesma rede Wi-Fi**: abra `http://IP-DO-PC:8080`. O servidor mostra o endereço ao iniciar; o IP sai em `ipconfig` ou `ip addr`.
- **Porta**: `PORT=3000 npm start`.
- **Desenvolvimento**: `npm run dev` recompila ao salvar; rode `npm start` em outro terminal.
- **Testes**: `npm test`.

### Hospedar na internet

Qualquer serviço que rode Node e aceite WebSocket serve (Render, Railway, Fly.io, uma VPS):

- comando de build `npm install && npm run build`;
- comando de início `npm start`;
- o servidor lê a variável `PORT`.

Por trás de HTTPS o jogo usa `wss://` automaticamente. O PWA (instalar na tela inicial) só funciona em HTTPS ou em `localhost`.

## Como jogar

| | PC | Android |
|---|---|---|
| Mover | W A S D | joystick à esquerda |
| Mirar / olhar | mouse (clique na tela para travar) | arrastar o lado direito |
| Atacar | clique (soco de perto, arma de longe) | punho laranja grande |
| Soco | F | — |
| Pular / pulo duplo | Espaço | ↑ |
| Impulso | Shift | » |
| Gancho (escalar a criatura) | Q | gancho |
| Escudo (no tempo certo, apara) | E ou botão direito | escudo |
| Agachar (mais devagar e mais baixo: tiros e raios passam por cima mais fácil) | segurar C | botão de agachar (liga/desliga) |
| Travar a mira numa parte da criatura | V ou botão do meio do mouse | botão da mira, no alto à direita |
| Armas | 1–4 ou roda do mouse | tocar na barra |
| Personalizar o guerreiro | menu principal ou pausa | botão do cubo |
| Placar / pausa | Tab / Esc | 🏆 / pausa |

**Personalização.** No menu, em "Personalizar guerreiro" (ou no cubo durante a partida), dá para trocar a cor do cabelo, olhos, cachecol, camisa, jaqueta, calça, sapatos, linha da manopla e luvas, e o símbolo da camisa (coroa partida, raio, estrela, coração, chama, diamante ou nenhum) e a cor dele. Cada peça tem cores sugeridas e um seletor livre. A prévia 3D gira arrastando. O visual fica salvo no aparelho e aparece para os outros jogadores no modo online.

**Escalar e quebrar partes.** Mire o gancho numa parte da criatura para subir nela. Lá em cima, seus socos causam muito mais dano naquela parte. Q pula para outra parte e Espaço solta.

- Asas quebradas: não voa mais (se estiver voando, cai).
- Chifres ou coroa: habilidades enfraquecidas.
- Pernas: mais lenta.
- Cauda, pinças ou mandíbula: perde os ataques ligados a elas.
- Núcleo: atordoada.

A criatura pode se sacudir (R) para derrubar quem está pendurado.

**Como chefão.** Clique para o ataque básico, 1 2 3 para as habilidades, R para sacudir, Espaço para pular ou subir voando e Shift para uma investida curta.

### Criaturas

| Criatura | Habilidades |
|---|---|
| Sentinela | golem de pedra e ouro que fica no centro no começo da partida |
| Dragão Celestial | voa, atravessa as nuvens, sopro estelar, tempestade de raios |
| Gorila Vulcânico | arranca árvores e as arremessa, erupção, salto que arrasa prédios |
| Tubarão Sombrio | mergulha no chão, emerge devorando, onda de sombras |
| Bode Gravitacional | inverte a gravidade, buraco negro, investida |
| Escorpião Imperial | cava túneis, captura com as pinças, ferrão venenoso |
| Lobo Lunar | chama a matilha, uivo, evolui à noite (eclipse) |
| Tirano Ancestral | devora objetos e cresce, varrida de cauda, rugido |

### Eventos e modos

**Eventos (um por minuto):** chuva de meteoros, gravidade reduzida, enchente, eclipse, dois chefões ao mesmo tempo, todos gigantes por 15 s.

**Modos:**
- **Rouba-Boss**: todos contra todos; a forma muda a cada roubo se a criatura estiver em "Aleatória".
- **Caçada**: equipe contra uma criatura muito poderosa.
- **Guerra de Titãs**: todos começam transformados.
- **Sobrevivência**: ondas infinitas.
- **Duelo**: 1 contra 1 de criaturas, melhor de 3.

O cenário é todo destrutível: explosões, investidas e arremessos abrem buracos, e pedaços soltos caem.

## Como é feito

- **`src/shared/`**: a simulação do jogo, a mesma no navegador e no servidor.
  - `sim.js`: regras, herói, criaturas, partes, eventos e modos, em passos fixos de 1/30 s.
  - `world.js`: arena voxel 128×48×128 com destruição registrada.
  - `bosses.js`: dados de criaturas, armas, modos e eventos.
  - `ai.js`: bots.
- **`src/client/`**: Three.js.
  - `render/hero.js`: o guerreiro voxel e as animações vêm do laboratório de movimento original (versão V10), em `src/vendor/guerreiro.js`. Os ossos vão para a GPU numa textura.
  - `render/gorila.js`: o Gorila Vulcânico do laboratório V10, com as 118 animações dele (combo, varrida, arremesso de rocha, erupção, salto, rugido, atordoado, mancando, caído), feridas por região e lava que apaga onde a parte quebrou.
  - `render/tirano.js`: o Tirano Ancestral, modelado no mesmo estilo do laboratório (placas facetadas com rachaduras douradas brilhando por baixo, coroa flutuante, gema no peito) e animado por código, com pés plantados no chão, mordida, devorar, varrida de cauda, rugido, mandíbula e bracinhos que caem quando quebram e cauda cortada.
  - `render/labkit.js`: o kit comum do laboratório: malha de placas facetadas com fendas brilhando, frisos dourados, gema, coroa flutuante, IK das pernas e o esqueleto na GPU.
  - `render/sentinela.js`, `dragao.js`, `tubarao.js`, `bode.js`, `escorpiao.js`, `lobo.js`: as outras seis criaturas, no mesmo padrão do Gorila e do Tirano. Cada uma tem animação por código (andar, ataques, rugido, atordoada, caída) e partes que somem, pendem ou escurecem ao quebrar.
  - `render/voxels.js`: chunks com oclusão ambiente.
  - `render/fx.js`: partículas, destroços, avisos no chão e raios.
  - `audio.js`: sons e música sintetizados, sem arquivos.
- **`server/index.js`**: serve `dist/` e as salas online. O servidor roda a simulação (30 passos/s) e manda estados compactos a 15 Hz, com só as operações de destruição novas. Os clientes mandam só entradas. Vagas vazias viram bots, e quem cai da conexão é assumido por um bot.
- **`src/shared/look.js`** e **`src/client/custom.js`**: a personalização. Cada vértice do guerreiro guarda a peça a que pertence; a cor nova é aplicada na GPU, por jogador, mantendo o sombreado original. Peça não alterada fica exatamente com a cor do laboratório.
- **`src/client/img/`**: as artes do HUD que você mandou (botões, armas, analógico, retrato), reduzidas para WebP por `python3 scripts/arte-hud.py` e embutidas no app.
- **`assets/originais/`**: os arquivos que você mandou (laboratórios de movimento V6 e V10, referências do HUD e das criaturas, artes do HUD em `hud/`), sem alterações.
- **`RoubaBoss.html`**: o jogo inteiro num arquivo só, para abrir direto do disco (o modo online precisa do servidor). Gere de novo com `npm run build && npm run single`.

## O que foi verificado

- **`npm test`**: 16 testes passam.
  - Geração determinística do mundo.
  - Explosão reproduzível e raycast.
  - A regra do roubo, com A e depois B roubando a forma.
  - Efeitos das partes.
  - Uma partida completa com bots em cada um dos 5 modos.
  - Tamanho do estado e eventos por minuto.
  - O servidor de verdade: sala por código, código errado, só o anfitrião começa, estados chegando, o visual de cada jogador chegando aos outros (texto inválido vira o original).
  - Agachar deixa mais lento; o visual codifica e decodifica.
- **Uma partida de 300 s entre 4 bots** (simulação pura) teve 48 ganchos, 21 escaladas, 46 partes quebradas e 9 roubos. A simulação custa cerca de 0,3 ms por passo com 8 jogadores.
- **No Chromium headless** (renderização por software), com capturas de tela:
  - menu, configuração, "como jogar", partida, pausa e tela final;
  - as 8 criaturas;
  - herói escalando e quebrando parte;
  - layout de celular 914×411 com controles de toque;
  - duas abas jogando online na mesma sala;
  - menu de personalização (PC e celular), cores trocadas na partida e no retrato, cubo abrindo o menu no meio da partida;
  - HUD com as artes novas, agachar e trava de mira, também no `RoubaBoss.html` aberto direto do disco.
  - auditoria de toque em 7 telas (iPhone SE, Galaxy S9+ e Pixel 7 deitados, Pixel 7 em pé, tablet, PC 1366 e 1024): todo botão visível recebe o toque no próprio centro, e cada botão do jogo e do chefe foi tocado e conferido.
- **Desempenho medido**: o JavaScript de cada quadro com 8 jogadores levou ~6 ms; a cena tem ~160 chamadas de desenho e ~320 mil triângulos no gráfico "Alto".

**O que não deu para verificar aqui:** a taxa de quadros real em celulares Android e em placas de vídeo de verdade (o teste usou renderização por software), o toque físico na tela e o som. Se ficar pesado no celular, use **Configurações → Gráficos → Baixo**. Os bots e o equilíbrio de dano foram ajustados por simulação e ainda merecem partidas reais para afinar.

## Arena do Personagem (combate 3D em terceira pessoa)

`ArenaPersonagem.html` é um jogo separado, num único arquivo que abre direto do disco: combate corpo a corpo com câmera de costas, luta melhor de três contra um adversário, treino livre e guarda-roupa.

```bash
npm run personagem:modelo   # refaz os quatro modelos (Original, Bruto, Séptico e Vanguarda) a partir do esqueleto base
npm run personagem          # gera ArenaPersonagem.html
```

### Variantes

No menu, você escolhe a sua variante e a do adversário. Cada uma tem corpo, passiva, ativa, animações e guarda-roupa próprios.

| Variante | Passiva | Ativa (Habilidade) |
|---|---|---|
| **Original** | nenhuma | **Onda de Energia:** linha reta de espigões, 24 de dano |
| **Bruto** (impacto, rocha) | **Massa Inercial:** socos e chutes ferem, mas não o interrompem enquanto ele ataca; anda 15% mais devagar | **Impacto Terrestre:** soco em martelo que abre uma onda de choque em cone (cerca de 7,5 m, 71° de abertura), 18 de dano, empurra de 3 a 4 m e derruba |
| **Séptico** (bio, ácido) | **Toque Corrosivo:** cada golpe que entra soma uma marca de ácido (até 3) e renova a duração, de 4,2 s. Cada marca tira 0,9 de vida a cada 0,7 s; com qualquer marca, o alvo leva 10% a mais de dano e gasta 10% a mais de guarda | **Disparo de Lodo:** varredura baixa com a garra (9 de dano, 3 m, 143° de abertura) que deixa por 6 s uma poça de 1,6 m de raio: anda-se nela à metade da velocidade e perde-se 4 de vida por segundo |
| **Vanguarda** (defesa, metal) | **Baluarte:** um golpe bloqueado passa metade do dano que passaria nos outros e enche a energia (1,2 por ponto de dano do golpe) em vez de gastá-la; por isso a guarda dela não quebra | **Investida de Escudo:** depois de 0,35 s de preparo, corre em linha reta por cerca de 7,5 m com o escudo à frente. O primeiro inimigo atingido leva 16 de dano, é atropelado por uns 2,5 m e fica atordoado por 1,6 s |

A armadura do Bruto não vale parado, andando ou defendendo, e não segura agarrão nem habilidade. As juntas de argila acendem enquanto ela está ativa. Pular escapa do cone.

O ácido do Séptico não interrompe nem empurra, e corrói o Bruto mesmo blindado. Golpe defendido não marca. As gotas ao lado da barra de vida mostram quantas marcas há. A poça não afeta quem a fez; pular ou esquivar atravessa. A garra alcança 0,4 m a mais que um braço. No treino livre o ácido não nocauteia, e marcas e poças somem entre os rounds.

A guarda da Vanguarda só vale de frente e não segura agarrão. Durante a investida o escudo também bloqueia o que vem de frente; um golpe pelas costas interrompe a corrida, e a borda da arena a encerra. Esquivar para o lado escapa, e quem estiver em guarda bloqueia a pancada e não fica atordoado. A investida interrompe o Bruto mesmo blindado. Golpe fraco não acorda quem está atordoado; golpe forte derruba, e agarrão também encerra. O escudo faz parte do braço: dá para mudar a cor, não para tirar.

Para criar outra variante: gere um GLB com o mesmo esqueleto, acrescente uma entrada em `src/personagem/naturezas.js` e inclua o GLB em `modelos`, no fim de `main.js`. Se a ativa for nova, escreva o que ela faz na tabela `ATIVAS`.

### Direção de arte

Vale para tudo o que for criado neste jogo:

- **Estilo:** low poly com cel-shading sutil e contorno escuro a tinta. Corpo musculoso em placas facetadas, superfícies foscas, sem textura realista.
- **Herói:** azul-aço e cerâmica, fendas em ciano, luz de contorno nos ombros e costas e sombra de contato nos pés. **Adversário:** terracota e carmesim, com fendas em âmbar. **Bruto:** cinza-rocha escuro com juntas em laranja-argila fosco. A pedra dele leva manchas de pincel angulosas, faces de baixo em ardósia escura, quinas claras e linha de tinta entre os blocos. **Séptico:** verde-oliva escuro com amarelo-ácido fosco, carne porosa exposta e armadura preta; os efeitos de ácido usam esse mesmo amarelo-esverdeado. **Vanguarda:** azul-aço escuro com molduras em bronze fosco e juntas em cinza-ferro; a guarda e a corrida são em ciano, a pancada em dourado.
- **Cenário:** ruínas geométricas em pedra e areia dessaturadas, céu de índigo a dourado, luz lateral quente e névoa baixa.
- **Efeitos:** geometria chapada (arcos translúcidos, estilhaços triangulares, anéis hexagonais). Golpe e impacto em laranja/dourado; energia, defesa e esquiva em ciano.
- **HUD:** hexágonos translúcidos com borda fina. Vida e energia no alto à esquerda, combo no alto à direita, analógico embaixo à esquerda e ações em arco embaixo à direita.

### Código

| Arquivo | O que faz |
|---|---|
| `scripts/corpo-blocos.mjs` | corpo modelado em placas sobre a referência de três vistas, incluindo as fendas de energia |
| `scripts/separar-personagem.mjs` | junta corpo, roupas e esqueleto em `assets/personagem/personagem-blocos.glb` |
| `scripts/corpo-bruto.mjs` | corpo do Bruto em blocos de pedra, traçado sobre a folha de quatro vistas; as mãos são desenhadas já fechadas e abertas depois para a pose do esqueleto |
| `scripts/montar-bruto.mjs` | junta o Bruto, o equipamento e o esqueleto em `assets/personagem/personagem-bruto.glb` |
| `scripts/corpo-septico.mjs` | corpo do Séptico, traçado sobre a folha de quatro vistas: músculos, carapaça, cristais e a garra |
| `scripts/montar-septico.mjs` | junta o Séptico, o equipamento e o esqueleto em `assets/personagem/personagem-septico.glb` |
| `scripts/corpo-vanguarda.mjs` | corpo da Vanguarda, traçado sobre a folha de quatro vistas: armadura em placas, molduras de bronze e o escudo fundido ao antebraço esquerdo |
| `scripts/montar-vanguarda.mjs` | junta a Vanguarda, o equipamento e o esqueleto em `assets/personagem/personagem-vanguarda.glb` |
| `scripts/recortes.mjs` | manchas de borda dura e riscos a tinta desenhados na superfície dos blocos (garra e pernas do Séptico) |
| `scripts/kit-blocos.mjs`, `scripts/glb-blocos.mjs` | ferramentas comuns aos corpos: blocos, placas, molduras, facetas, pesos dos ossos e gravação do GLB |
| `src/personagem/naturezas.js` | variantes: passiva, ativa, velocidade, animações próprias, cores e abas do guarda-roupa |
| `src/personagem/boneco.js` | cel-shading, contorno, roupas e animações (`criarAcoes`) |
| `src/personagem/arena.js` | céu, chão, ruínas, névoa e luz |
| `src/personagem/efeitos.js` | arcos, estilhaços, anéis, escudo, onda de energia, onda de choque em cone, poça de lodo, proa da investida, atordoamento e sombra de contato |
| `src/personagem/main.js` | combate, adversário, câmera, controles e guarda-roupa |

### Modelo

`personagem-blocos.glb` tem 57 ossos: os 52 do esqueleto Mixamo original (com pulso e 3 por dedo) e 5 para o que balança, `Capa1`–`Capa3` e `Rabo1`–`Rabo2`. Cada peça é um nó `slot_opcao` com `extras` `{ slot, opcao, rotulo }`:

| Slot | Opções |
|---|---|
| `corpo` (sempre visível, 15 peças) | cabeça, tronco, quadril e, de cada lado: braço, antebraço, mão, coxa, canela, pé |
| `fendas` | energia |
| `cabelo` | curto, moicano, rabo |
| `elmo` | sol, chifres |
| `peito` | tunica, couraca |
| `ombros` | redondas, espinhos |
| `bracos` | bracadeiras, luvas |
| `cintura` | cinto, saiote |
| `pernas` | calca, short |
| `pes` | botas, grevas |
| `capa` | longa |
| `arma` | espada, machado (`extras.base` e `extras.ponta` marcam a lâmina, na pose T); não aparecem neste jogo, que é de mãos vazias |

`personagem-bruto.glb` tem 54 ossos: os mesmos 52 e `PanoF` e `PanoT`, que balançam a tanga. O corpo tem as mesmas 15 peças, e o equipamento são os slots `cinturao` (pedra), `tanga` (dupla), `placas` (duplas) e `cravos` (piramide). As roupas do Original não servem nele. As zonas são `principal` (pedra), `junta` (argila), `pano` e `sombra`. As linhas de tinta entre os blocos são geometria: as do corpo ficam no slot `tracos`, sempre visível, e as de cada equipamento na zona `tinta` dele, para sumirem junto com a peça.

`personagem-septico.glb` usa os mesmos 54 ossos, com os da mão direita esticados até as pontas da garra (o indicador é a lâmina maior). O equipamento são os slots `cinturao` (aco), `tanga` (tasseta), `placas` (saiote) e `cravos` (cristais). Cada vértice do corpo leva um atributo `_MISTURA` (ácido, carne, tom e poros), que o material usa para passar de uma cor à outra sem textura; em outros programas, sem esse atributo, o modelo aparece só com as cores de cada zona.

`personagem-vanguarda.glb` tem os 52 ossos do esqueleto, sem os da tanga. O escudo (`escudo`, opção `torre`) é preso só ao osso do antebraço esquerdo e acompanha o braço em qualquer animação. Os outros slots são `frisos` (bronze, nas ombreiras), `cinturao` (fivelas), `placas` (tassetas) e `joelheiras` (facetadas). As zonas são `principal` (aço), `junta` (ferro) e `tinta`; o bronze vem do atributo `_MISTURA`, como no Séptico.

Os materiais têm nome de zona (`principal`, `metal`, `detalhe`, `brilho`), então dá para trocar a cor de cada zona. Para criar uma peça, acrescente um `grava('slot', 'opcao', 'Rótulo', …)` em `scripts/separar-personagem.mjs` e rode os dois comandos: ela aparece sozinha no guarda-roupa. `casca()` faz roupa a partir do próprio corpo; `peca()` prende um objeto rígido a um osso.

O arquivo só traz a animação de guarda. Andar, correr, golpes, defesa, habilidade, arremesso, esquiva, dano, queda e vitória são calculados em `boneco.js`. `personagem-base.glb` é o arquivo original e fica porque fornece o esqueleto e essa animação.

Modelo base: *Animated Character Base*, por J-Toastie. Confira a licença na página de origem antes de publicar o jogo.
