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

## Colosseum: Afternoon Coffee (versão oficial)

`Colosseum.html` é o jogo de luta oficial, num único arquivo que abre direto do disco; `Colosseum.apk` é o mesmo jogo como aplicativo Android. Nasceu da versão V21, feita em cima da Arena do Personagem (abaixo), e traz o Arlequim, o Byakuro, as formas Detona e Polar do Kaelen, três arenas (Jardim de Akari, Ruínas do Sol e Santuário Lunar), a Carreira e menus novos.

```bash
npm run colosseum           # gera Colosseum.html
npm run apk                 # gera a página e monta Colosseum.apk
```

- `src/colosseum/index.html` é a casca da página. Cada `@@caminho@@` vira, na montagem, o conteúdo daquele arquivo.
- `src/colosseum/codigo/` é um módulo só, cortado em pedaços e colado na ordem dos números. Como a V21 chegou já montada, os nomes das variáveis são curtos; os equivalentes com nome por extenso estão em `src/personagem/`.
- `src/colosseum/estilos/`, `arte/` e `sons/`: folhas de estilo, imagens e o banco de sons.
- `assets/colosseum/`: modelos que mudaram ou nasceram nesta versão. Os demais são os de `assets/personagem/`.

**Byakuro** (corpo próprio, duelista de duas naturezas) luta sempre com uma mão só, e quem escolhe a mão é a espada dele, não o jogador:

- **Tigre Branco** (mão direita, aura branca e dourada): rápido, com janela de aparo maior. É o padrão, e volta quando o rival parte para cima.
- **Tigre Negro** (mão esquerda, aura preta e vermelha): pesado, quebra a guarda. Entra quando o rival se fecha na defesa.
- SOCO usa só as mãos, CHUTE só as pernas, FORTE só a lâmina. A habilidade é o Corte Duplo do Eclipse Felino.
- A provocação é o Trono do Tigre; DEFESA ou ESQUIVA interrompe.
- `npm run byakuro:modelo` refaz o modelo (Python com numpy, scipy e Pillow); `python3 scripts/byakuro/foto.py` refaz a foto de perfil. O código dele está nos arquivos `*-byakuro*.js`.

A página precisa ficar abaixo de 32 MB para caber no artefato; por isso a montagem encurta o código (sem trocar nomes). O código em `src/` continua legível.

No Kaelen, HABILIDADE transforma; DEFESA + AGARRAR passa para a forma seguinte (Zero, Colosso, Espectro, Detona, Polar); DEFESA, DEFESA, HABILIDADE volta ao normal.

## Arena do Personagem (combate 3D em terceira pessoa)

`ArenaPersonagem.html` é a versão anterior, guardada como estava: um jogo separado, num único arquivo que abre direto do disco: combate corpo a corpo com câmera de costas, dez lutadores (nove deles com um segundo traje, que luta de outro jeito; um deles traz um gato que luta junto), luta contra um rival, dois jogadores no mesmo aparelho, controle de PS4, torre, treino e guarda-roupa.

```bash
npm run personagem:modelo   # refaz os modelos a partir do esqueleto base
npm run personagem:plateia  # refaz as miniaturas da arquibancada (rode quando o visual de um lutador mudar; precisa do playwright)
npm run personagem          # gera ArenaPersonagem.html
python3 scripts/botoes.py   # recorta de novo botões, passivas e fotos de perfil (precisa de Pillow e numpy)
```

### App para Android

`ArenaPersonagem.apk` é o mesmo jogo como aplicativo: tela cheia deitada, sem internet e sem pedir permissão (só usa a vibração). Serve do Android 7 em diante, com o “Android System WebView” na versão 104 ou mais nova; se for antigo, o app avisa e abre a Play Store.

```bash
apt install aapt apksigner zipalign dalvik-exchange   # uma vez, no Ubuntu; precisa também de Java 11+
# o APK desta versão antiga não é mais montado: npm run apk agora gera o Colosseum
```

- **A chave de assinatura** fica em `android/chave/`, fora do git. Sem a mesma chave, o Android recusa um APK novo por cima do instalado: é preciso desinstalar antes, e isso apaga recordes e visuais. Se a pasta não existir, o montador cria uma chave nova.
- `android/src/…/Arena.java` abre a página num WebView e cuida da tela cheia, da pausa ao sair e do botão voltar, que chama `__voltar` em `main.js` (o mesmo que o Esc; no início, sai do jogo).
- **Conferido** no simulador Robolectric (Android 7, 9, 14 e 15) e, para a página, num Chromium com tela de celular. Não foi testado num aparelho de verdade.

### Lutadores

Cada um tem corpo, passiva, ativa, sequências, animações e guarda-roupa próprios. A ativa em cadeia continua quando se aperta Habilidade de novo na hora certa.

| Lutador | Passiva | Ativa (Habilidade) |
|---|---|---|
| **Cerne**, o Coração de Carvalho (equilíbrio, madeira) | **Anéis de Carvalho:** cada golpe que entra e cada golpe defendido engrossa a casca: até três Anéis, que fazem brotar galhos no corpo dele e tiram até 15% do dano que ele leva. Com os três, o próximo golpe pesado ou a habilidade solta a Florada: raízes estouram no rival (240 de dano a mais e passo lento) e a seiva devolve 400 de vida ao Cerne. Oito segundos sem trocar golpes e os Anéis se fecham | **Raízes Vivas:** espalma o chão e as raízes correm até 9 metros atrás do rival. Se o pegam, enrolam-se nas pernas dele e o prendem; então o Cerne se levanta com o punho erguido, e um punho gigante de carvalho rompe o piso e joga o rival para o alto. São 1.040 de dano. Pular ou esquivar na hora escapa |
| **Bruto**, o Punho da Montanha (impacto, rocha) | **Massa Inercial:** golpes leves não o interrompem enquanto ele ataca e ferem só 60%; anda 15% mais devagar | **Impacto Terrestre:** cone de espinhos de pedra que lança e derruba. 2ª vez: arranca uma laje e a explode para a frente |
| **Behemoth**, o Ancestral (traje **Fóssil** do Bruto; pressão, corre em quatro apoios) | **Instinto Primordial:** correr, investir e esquivar em quatro apoios juntam Ímpeto, até 6 cargas; cada uma soma 4,5% de dano. Parado, o Ímpeto se perde | **Investida Jurássica** (espera de 14 s): dispara nos quatro membros com o chifre abaixado, rompe a guarda e arremessa; nada o interrompe, e o Ímpeto aumenta o dano |
| **Séptico**, a Garra do Pântano (bio, ácido) | **Toque Corrosivo:** os golpes marcam com ácido, que tira vida aos poucos e baixa a defesa em 10%; na terceira marca, estoura | **Disparo de Lodo:** varredura que deixa uma poça que fere e atrasa. 2ª vez: três agulhas dorsais. 3ª vez, se acertarem: coluna de veneno |
| **Doutor**, da Peste (traje **Médico** do Séptico; controle, alquimia) | **Triagem Carmim:** garra, agarrão e frascos infectam, até 4 cargas por 9 s. Cada carga baixa a defesa e queima a vida aos poucos; na habilidade, cada carga vira uma seringa a mais | **Destilação Rubra** (espera de 14 s): esmaga um frasco na garra e solta um bando de corvos da praga (até 8,5 m). Quem eles pegam é erguido e deitado no ar; duas seringas gigantes, mais uma por carga de Infecção, entram uma a uma, enchem-se e estouram juntas quando ele fecha o punho. Cada seringa devolve 45 de vida, e com 4 cargas o estouro é muito mais forte. Dá para defender ou esquivar do bando |
| **Vanguarda**, a Muralha de Aço (defesa, metal) | **Baluarte:** o escudo barra 92% do dano e cada golpe absorvido vira energia; a cada 3 bloqueios, o próximo golpe de escudo rompe a guarda | **Investida de Escudo:** corre em linha reta, atropela e atordoa. 2ª vez, na batida: pulso hexagonal que atordoa de novo |
| **Autômato**, o Coração de Caldeira (vapor, agilidade e alcance) | **Pressão Constante:** esquiva bem-sucedida ou golpe de vapor sobe um nível: ataques 10% mais rápidos por 4 s, até 3 níveis | **Jato Propulsor:** salto a vapor com pisão que joga para o alto. 2ª vez, no ar: queda vertical mais forte. 3ª vez, se acertar: vapor escaldante |
| **Laminar**, o Fio Carmesim (corte, velocidade) | **Fio de Navalha:** a cada 4 golpes sem perder o combo, ataca 15% mais rápido (até 2 vezes) e os cortes fazem sangrar | **Dança Carmesim:** atravessa o alvo com um corte em X. 2ª vez: gira e corta na volta. 3ª vez: salta, crava as lâminas, e o corte explode |
| **Lobisomem**, o Uivo do Abismo (fera, éter) | **Fúria Acorrentada:** cada garra que acerta enche o Frenesi, até 3 cargas; cheio, o próximo golpe fere 25% mais e devolve 8% da vida | **Corrente do Abismo:** salta em arco baixo e rasga o rival. 2ª vez, se tocar nele: chute duplo no ar. 3ª vez: crava as garras no chão, e um pulso suga vida e joga longe |
| **Anúbis**, o Julgador das Almas (traje **Juiz** do Lobisomem; bastão longo, controla a arena) | **Peso do Coração:** uma balança flutua sobre ele. Cada golpe que o rival acerta põe 1 de Peso nela, até 10, e cada Peso faz os golpes dele ferirem 4% mais. Com 10, atravessam 30% da defesa e prendem areia nos pés do rival, que anda 40% mais devagar | **Julgamento** (espera de 14 s): crava o bastão no chão, a Balança de Ma'at se ergue e correntes de areia prendem o rival por 1,8 s. Com Peso, um raio turquesa desce do céu e gasta todo ele: 650 de dano, mais 12% por Peso, até 1.430 |
| **Espantalho**, das Cinzas (traje **Espantalho** do Cerne; foice, revólver e um gato que luta junto) | **Corvo e Brasa:** golpes fortes, bloqueios perfeitos e avanços do Gato de Brasa põem Pavor no rival, até 5 cargas por 10 s. Cada carga atrasa a guarda dele 12%, faz a queimadura doer 10% mais e deixa as balas do revólver 18% mais fortes. Corvos rondam o rival enquanto dura | **Colheita de Cinzas** (espera de 15 s): ergue a mão em brasa e o gato corre em arco, varrendo a frente com chamas; meio segundo depois o chão explode. Gasta todo o Pavor: cada carga aumenta o dano, o atordoamento e o empurrão |
| **Vanguarda Imperial**, o Deus da Guerra (traje **Lança** do Vanguarda; alcance) | **Imposição Imperial:** a ponta da lança crava Fendas Rúnicas; com três, a próxima estocada as explode por 4% da vida do alvo | **Lança Caçadora de Demônios:** três empalamentos, um salto e a lança cravada no chão, com uma onda em volta |
| **Laminar Lord**, o Demônio das Flores (traje **Katana** do Laminar; corte, precisão) | **Desabrochar Carmesim:** cada corte deixa uma Pétala Maldita; com cinco, ou ao usar a habilidade, elas explodem por 5% da vida do alvo e o prendem por um instante | **Jardim do Lord Demônio:** crava a katana, a tempestade de pétalas fecha o alvo, cinco cortes que ninguém vê, e a flor carmesim explode embaixo dele |
| **Don Cronos**, o Agente do Tempo (traje **Terno** do Autômato; pesado, controla o ritmo) | **Presença Intimidadora:** quem chega a menos de 4 metros, ou leva um golpe pesado ou um aparo dele, fica Intimidado por 4 segundos: causa 12% menos dano e recupera energia 20% mais devagar | **Volta Temporal:** estala os dedos e o tempo para num raio de 9 metros: o rival fica congelado, sem poder fazer nada, enquanto ele chega andando, bate três vezes de lados diferentes, vira as costas e ajeita o chapéu. Quando estala os dedos de novo, os três golpes caem de uma vez: 960 de dano, e o rival voa. Os ponteiros também correm para trás no corpo dele: recupera 40% do dano dos últimos 10 segundos e se livra de ácido, fogo, sangramento e medo. Só escapa quem esquivar no estalo. Espera de 22 segundos |
| **Trovão**, o Punho Negro (pugilista de aço, raio) | **Condutor do Abismo:** cada soco pesado ou emendado, e cada aparo, guarda uma carga nas manoplas; com três, os dedos acendem, a caveira do ombro solta faíscas e o próximo soco ou a habilidade fere 18% mais e prende o rival por mais 6 quadros | **Punho do Trovão Negro:** corre com hiper-armadura, crava o punho, e um pilar de raio negro sobe com uma onda em volta. Com três cargas, o dano vai de 1.680 a 1.920 |
| **Arauto**, da Tempestade (traje **Tempestade** do Trovão; contra-ataque) | **Capacitor:** escapar de um golpe na esquiva guarda 1 carga e o bloqueio perfeito guarda 2, até 3. Cada ataque só rende uma vez, e esquivar do nada não rende. As bobinas acendem do pulso ao cotovelo | **Curto-Circuito:** avança em linha reta, atravessa projéteis e gasta as cargas num soco: 620, 830, 1.040 ou 1.250 de dano. Interrompido antes de arrancar, não perde nada |
| **Chamas**, o Guerreiro das Chamas (pugilista, fogo) | **Ignição Acanista:** cada ataque que entra acumula Calor; a cabeça de fogo cresce e as rachaduras do corpo acendem com ele. Em 100%, explode a Supernova por 6 s: 20% mais dano, golpes que estouram em volta e deixam o rival queimando (1,5% da vida por segundo, por 3 s) | **Catástrofe Solar: Canhão de Supernova:** uma bola de fogo cresce entre as mãos e vira um feixe que atravessa a arena: doze golpes e uma explosão no fim, 1.820 de dano ao todo. Custa 60 de energia e nada o interrompe depois que arma |
| **Arauto do Eclipse** (traje **Eclipse** do Chamas; controle de espaço) | **Brasa Latente:** os golpes pesados e as esquivas deixam zonas de brasa no chão por 5 s, até 3 de uma vez. Quem recua, pula ou usa a esquiva em cima de uma delas a detona: um pilar solar interrompe a fuga, fere e atrasa. O halo brilha mais a cada zona | **Colapso Solar:** ergue o eclipse do peito acima da cabeça, e o sol negro puxa tudo o que estiver a até 10 metros: o rival é arrastado para debaixo dele, junto com as zonas. Então o sol cai e estoura em volta, num pilar de fogo de 3,4 metros de raio: 760 de dano, mais 22% por zona, até 1.260. Defender segura metade do puxão; só a esquiva escapa dele. Depois do sexto quadro nada o interrompe. Recarrega em 15 s |
| **Arauto das Sombras** (traje **Três Almas** do Guerreiro das Sombras; três corpos, três jeitos de lutar) | **Três Almas:** a tecla E (ou o botão Troca) muda a alma no controle, até no fim de um golpe ou de uma esquiva, e só vale a passiva dela. Fluxo, Cadência Lunar: golpes em círculo juntam até 3 de Harmonia, que apressa a esquiva e a guarda e engole projéteis fracos. Impacto, Peso da Sombra: chutes e golpes fortes esmagam 25% mais a guarda, doem 12% mais em quem está armando um golpe, e ele mal é empurrado. Sombra, Rastro Espectral: cada esquiva certeira adianta a Convocação em 0,8 s e nenhum projétil o pega no meio do passo | **Convocação de Almas:** duas almas saem do corpo e lutam como quem está no controle. As do Fluxo rodeiam o rival e repetem o terceiro golpe da sequência; as do Impacto avançam com joelhada e cruzado; as da Sombra vão para as costas dele, e apertar de novo troca de lugar com a mais próxima, de graça. Golpes do rival as desfazem, e elas só obedecem à alma que as chamou |
| **Vael**, Senhor do Vazio (corpo próprio, sem traje; duelista que nega) | **Negação Parcial:** apertar a defesa no instante certo, numa janela de 0,16 s, com alguma coisa para negar: ele se livra de um efeito ruim, tira um bônus do rival ou cancela a habilidade que está começando. Espera 5 s ao acertar e 1,4 s ao errar, e a defesa vale do mesmo jeito. A cada segundo há 8% de chance de ele negar sozinho (no máximo uma vez a cada 15 s). O olho vermelho pulsa em todas | **Ruptura de Teto:** uma corrente desce do céu, causa 900 de dano (10% menos que uma habilidade comum) e fecha um cadeado em cima da vida que o rival tem naquele instante. Até o fim do round, cura nenhuma passa dali; usar de novo tranca mais embaixo. A barra mostra o cadeado no ponto exato, com a faixa hachurada e a corrente dali até o fim. Alcança 13 m. Quando o round acaba, ele parte a corrente com a mão |
| **Kaelen**, Portador do Código (corpo próprio, sem traje; versátil; transforma-se no **Zero**, no **Colosso** e no **Espectro**) | **Sincronia do Núcleo:** cada golpe que pega, ou guarda apertada na hora certa, acende um dos três pontos do núcleo por 5 s; cada golpe que pega também adianta a recarga da habilidade em 0,5 s. Com os três acesos, a forma dura 3 s a mais. No Zero ela vira **Zero Absoluto:** cada golpe esfria o rival em um grau, até três; cada grau tira 9% do passo e 10% da esquiva dele, e no terceiro um golpe forte o congela em pé por 0,7 s. No Colosso, **Blindagem Sísmica:** ele sente 40% do empurrão, e golpe leve não interrompe a preparação dos golpes fortes, do agarrão e da habilidade. No Espectro, **Fase Vazia:** a esquiva atravessa o corpo do rival, os golpes e os projéteis, e quem bateu no vazio demora quase o dobro para se refazer; ele flutua, cai planando e não faz barulho de passo | **HABILIDADE** transforma no Zero, ou na última forma usada (0,35 s, 30 de energia); **DEFESA + AGARRAR** transforma na forma seguinte (Zero, Colosso, Espectro e de volta ao Zero); já transformado, a troca não gasta energia e o tempo que resta fica na mesma proporção (1,2 s entre duas trocas). No Zero, **HABILIDADE** solta a **Lança de Geada:** 780 de dano a até 8 m, e deixa por 5 s uma faixa de gelo em que o rival escorrega e o Zero corre mais. No Colosso, solta o **Impacto Sísmico:** o punho de ferro crava no chão e a onda corre 4,8 m em volta, com 940 de dano; rompe a guarda, levanta quem pega e passa por baixo de quem está no ar. No Espectro, solta a **Travessia:** ele some, corta tudo em linha reta por até 7,5 m e reaparece virado para o rival; a fenda fica aberta no ar e estoura meio segundo depois, somando 840 de dano. O Zero e o Espectro duram 12 s; o Colosso, 14. **DEFESA, DEFESA, HABILIDADE** volta à base, em qualquer visão, e dá para virar de novo em 2 s; se o tempo acaba sozinho, em 4,5 s. Nenhuma das três formas se escolhe em menu: só se chega a elas se transformando, até no treino e nas demonstrações da lista de golpes |
| **Sombra**, o Guerreiro das Sombras (três armas, versátil) | **Arsenal das Sombras:** luta de punhos e magia, de espada e escudo ou de machado, e troca na hora (tecla **E** ou o botão com a próxima arma), até no fim de um golpe. A sequência continua com a arma nova, e trocar no meio de um combo deixa o próximo golpe 10% mais rápido | **Arsenal do Abismo:** dois socos e um estouro de magia, investida de escudo com corte que sobe, e um machado gigante que racha o chão. Custa 60 de energia e nada o interrompe depois que arma |

| Lutador | Vida | Dano que o corpo segura | Defesa |
|---|---|---|---|
| Cerne | 9.600 | 12% | escudo de raízes trançadas |
| Bruto | 12.400 | 18% | antebraços de pedra fechados |
| Behemoth | 12.200 | 17% | a carapaça de osso dos braços fechada, que segura 78% do golpe; no aparo, ganha 2 de Ímpeto |
| Séptico | 8.900 | 10% | membrana de toxina |
| Doutor da Peste | 10.600 | 13% | o sobretudo e a garra cruzados numa névoa carmim, que seguram 73% do golpe; no aparo, infecta e recua |
| Vanguarda | 11.800 | 22% | escudo de aço |
| Vanguarda Imperial | 12.200 | 10% | haste da lança atravessada |
| Autômato | 9.500 | 12% | braçadeiras de latão |
| Don Cronos | 11.400 | 13,5% | os dois antebraços de pedra deitados um sobre o outro, com ele de pé olhando por cima, que seguram 75% do golpe; no aparo, tira o golpe com as costas da mão e solta uma baforada |
| Laminar | 7.600 | 8% | lâminas cruzadas em X |
| Laminar Lord | 8.100 | 8% | a katana atravessada diante do rosto, com a palma firmando a lâmina; no aparo, desfaz-se em pétalas e reaparece atrás do atacante |
| Lobisomem | 9.100 | 10% | braceletes de jade cruzados |
| Anúbis | 10.200 | 12% | bastão em pé com areia girando em volta, que segura 70% do golpe; no aparo, joga areia nos olhos do rival, que cambaleia meio segundo, e ganha 2 de Peso |
| Espantalho | 10.400 | 12% | braços cruzados, envoltos em corda e brasa, que seguram 72% do golpe; no aparo, a corda estala, o rival recua e ganha 2 de Pavor |
| Trovão | 10.600 | 13% | manoplas juntas que soltam faíscas; no aparo, a descarga empurra o atacante |
| Arauto da Tempestade | 10.400 | 12,5% | intercepta com o punho da frente e segura 80% do golpe; no aparo, trava o atacante 16 quadros e ganha 2 cargas |
| Chamas | 9.800 | 12% | um anel de fogo vivo diante dos punhos, que segura 70% do golpe; no aparo, explode e joga o atacante longe |
| Arauto do Eclipse | 10.100 | 13,5% | o halo projeta uma cúpula de calor na frente dele, que segura 74% do golpe; no aparo, a cinza corre até os pés do atacante, explode e deixa ali uma zona acesa |
| Arauto das Sombras | 10.250 | cruza as manoplas na frente do corpo, com a luz da alma que está no controle; segura 72% do golpe, e o aparo deixa uma alma residual no lugar |
| Vael | 9.800 | 10,5% | a palma da mão direita, sem tirar a esquerda do bolso; segura 70% do golpe |
| Kaelen | 10.300 | 12% (18% no Colosso, 6% no Espectro) | o antebraço de ferro na frente do rosto; segura 74% do golpe e solta faísca a cada pancada; no Zero, lâminas de gelo se abrem em leque na frente dele; no Colosso, o ferro vira um muro e quem cede é o piso; no Espectro, o corpo vira vulto e a pancada passa através dele |
| Sombra | 10.400 | 13% (17% com espada e escudo) | o manto vira uma barreira viva de névoa e cristal; no aparo, devolve 10 de energia e a troca de arma sai de graça, com vantagem |

Dentro de um combo, cada golpe seguinte fere menos: 100% nos dois primeiros, depois 85%, 85%, 70%, 70% e 50% (os nove trajes, o Trovão, o Chamas e a Sombra têm tabela própria, em `escala`). Agarrão e última etapa da habilidade nunca caem abaixo de 75%.

Soco, chute e golpe forte formam sequências com nome e final próprios (lista em `golpes.js` e na aba **Golpes** do início): de 12 a 16 por lutador, feitas com 17 a 34 golpes diferentes; a Sombra tem 39, contando as três armas e as que trocam de arma no meio (**T** na lista). A sequência espera 14 quadros depois de cada golpe pelo próximo comando, e trocar de botão no meio muda o final. O golpe forte muda conforme a hora:

| Quando | O que sai |
|---|---|
| Parado | golpe forte. Segurar o botão carrega: até 60% mais dano e, cheio, rompe a guarda e derruba |
| Depois de um ou dois golpes | final diferente: atordoa, lança, joga na parede ou derruba |
| Correndo | investida que cobre a distância |
| Logo depois da esquiva (0,3 s) | contra-ataque rápido |
| No pulo | mergulho com onda de choque. O chute no pulo é a voadora, e ela emenda no golpe forte ao pousar |

Defender no instante do golpe é um aparo e deixa o atacante aberto. Agarrão passa pela guarda; esquiva escapa do agarrão. Provocar até o fim rende 15 de energia. A provocação própria de cada lutador rende 34 aos poucos e termina em susto (veja a tabela abaixo). Derrubado, qualquer lutador apoia uma mão no chão, senta, põe o pé e se levanta.

**Estilos de luta.** Cada lutador usa uma arte de verdade, escolhida pelo corpo e pela arma dele. Ela decide a guarda, a passada, o movimento que não para enquanto ele espera, os golpes, o agarrão e o nome de cada técnica, que aparece no perfil, na lista de golpes, na pausa e na apresentação da arena.

| Lutador | Estilo | Como ele fica em guarda | Técnicas de marca |
|---|---|---|---|
| Cerne | Karatê Shotokan | base funda e comprida, uma mão à frente e o outro punho recolhido | gyaku-zuki, shutō-uchi, mawashi-geri, ushiro-geri; o agarrão varre a perna (ashi-barai) e soca no chão |
| Bruto | Sumô | joelhos abertos, bacia baixa, balança de um pé ao outro | tsuppari, teppō, ketaguri, shiko, a arrancada do tachiai |
| Behemoth | Luta olímpica | agachado, mãos à frente caçando a pegada; com espaço, cai nas quatro patas | entrada nas pernas, marreta de amonita, galope; o agarrão é uma chifrada que joga o rival para o alto, o pega pelo pé na descida, o bate no chão três vezes e o arremessa |
| Séptico | Louva-a-deus do norte | mãos em gancho à frente, que beliscam o ar, e o peso na perna de trás | gancho que puxa e garra, chute do escorpião, passo das sete estrelas |
| Doutor da Peste | Bartitsu | de perfil, a garra à frente como um florete e a outra mão nas costas | estocada longa, rasgo transversal, chute baixo de savate; o agarrão torce o braço do rival nas costas, crava uma seringa de praga no pescoço e o manda embora com um chute, envenenado |
| Vanguarda | Hoplita e pancrácio | inteiro atrás do escudo, só os olhos de fora | othismós, ponta do escudo, chute de Esparta |
| Vanguarda Imperial | Lança chinesa | a ponta desenha círculos e procura a garganta | lan, na, zha; varrida sentada, roda de lança |
| Autômato | Krav Magá | mãos abertas à frente do rosto, passos curtos | palmas, martelo de mão, joelhada na nuca presa, retzev |
| Don Cronos | Boxe de guarda baixa e savate | de pé, mãos no cinto, queixo erguido e charuto no canto da boca: não acha que precise de guarda | jab e direto com um braço só, chassé com a sola do sapato, tapa com as costas da mão, dois braços acoplados |
| Laminar | Capoeira de navalha | a ginga: um braço protege o rosto, o outro vai atrás, e trocam a cada passo | armada, queixada, meia-lua de compasso, bênção |
| Laminar Lord | Kenjutsu e iaidō | chūdan: a ponta na garganta do rival, quase sem se mexer | kesa-giri, nukitsuke, tsuka-ate, nuki-dō |
| Lobisomem | Garra de tigre (Hung Gar) | base pesada, garras que abrem e fecham | tigre faminto, chute sem sombra, rabo de tigre |
| Anúbis | Tahtib, a luta de bastão do Egito antigo | de pé, sem pressa: a ponta dorme baixa e o cabo sobe por trás do ombro | estocada de ponta, giro por cima da cabeça, golpe que desce no crânio, rasteira apoiada no bastão |
| Espantalho | Punho bêbado e Tongbei | corpo mole de marionete, cabeça tombada; a mão direita dorme perto do coldre | braço que estala como chicote, varrida baixa, ceifada larga com a foice de brasa, saque rápido e tiro de quadril; o agarrão é chute na barriga, mão no pescoço, chão, dois tiros no peito e o gato pulando em cima |
| Trovão | Boxe peek-a-boo | punhos colados no rosto, cabeça passando por baixo de um fio | rolamento de Dempsey, gancho no fígado, uppercut, sobremão |
| Arauto da Tempestade | Jeet Kune Do | mão forte à frente, passos curtos, pés que nunca se cruzam | soco direto que entra no meio do golpe do outro, chute de parada, palma no peito |
| Chamas | Kickboxing | guarda alta, saltita e ameaça com a perna da frente | chute baixo, circular na costela, chute na troca de base, clinche com joelhos |
| Arauto do Eclipse | Choy Li Fut | uma mão alta e a outra na cintura, base larga e tronco que gira como roda | braços compridos em arco, com a corrente na ponta; punho de martelo de cima para baixo, varredura rente ao chão |
| Arauto das Sombras | Tai chi (Fluxo), Muay thai (Impacto) e Ninjutsu (Sombra) | cada alma tem a sua: mãos abertas em círculo, guarda alta e pesada, ou agachado de perfil | palmas que giram, joelhadas e cotovelos, ou cortes rentes ao chão; cada alma tem também o seu agarrão |
| Vael | Savate de salão | uma mão no bolso, tronco recuado, ombros parados e passos curtos | chutes de bico de bota, fouetté e tapas de mão aberta; a mão só sai do bolso nos golpes longos e pesados |
| Kaelen | Kickboxing holandês | mãos altas, o braço de ferro na frente, peso solto nos dois pés | mãos rápidas que fecham num chute baixo; a mão de carne abre o caminho e a de ferro bate como martelo |
| Kaelen, no Zero | Sambo de combate | uma mão mede, a de gelo espera atrás; anda patinando | um golpe por cima para abrir, uma perna tirada para fechar; carrinho, rasteiras e marreta de gelo. O agarrão é a Chave de Gelo: o gelo sobe pelo braço do rival, uma perna varre as dele e ele congela caído por um instante |
| Kaelen, no Colosso | Luta livre | a mão de ferro aberta na frente, o punho guardado no peito; passada pesada, que levanta poeira | antebraço, varal, bota no peito, marreta de duas mãos e o ombro na corrida. O agarrão é a Prensa Tectônica: ergue o rival pelo colarinho, leva acima da cabeça e crava no chão; com a parede perto, atira nela |
| Kaelen, no Espectro | Pencak silat | de lado, a garra de ferro na frente e a mão comprida junto da garganta, um palmo acima do chão; anda deitado no ar, com as pernas soltas para trás | estocada de garra, corte de mão, cotovelo, calcanhar giratório e rasteira rodada. O agarrão é o Dreno Fantasma: a mão atravessa a guarda, ele passa por dentro do rival, crava a garra nas costas dele, bebe um pouco da vida e o empurra, zonzo |
| Sombra (punhos) | Bagua | palmas abertas, cintura em espiral | palma da troca simples, dez mil palmas, arremesso de sombra |
| Sombra (espada) | Espada e escudo | escudo à frente, espada em cima do ombro | batida de escudo e corte por cima, molinete, borda do escudo |
| Sombra (machado) | Machado de haste | ponta do cabo à frente, a lâmina em cima do ombro | gancho com a barba, golpe de haste, ponta do cabo, volta inteira |

O golpe nasce no chão: o pé de apoio gira, o quadril vai, o tronco atrasa, e só no fim chega o punho ou a canela. De tempos em tempos sai uma finta. Golpes básicos não empurram nem derrubam: quem derruba são os finais de sequência, o golpe forte, o agarrão e a habilidade.

**Provocações.** Cada uma é uma cena de 4 segundos causada pelo gesto do lutador, com céu, som e câmera próprios. No clímax, o rival que estiver a menos de 9 m se encolhe e, por 4,5 s, anda 28% mais devagar e bate 15% mais fraco; a IA recua. Quem anda ou apanha antes disso interrompe a cena sem assustar ninguém. As cores e as roupas seguem o conjunto que ele veste.

| Lutador | Provocação | O que acontece |
|---|---|---|
| Cerne | A Mata Acorda | encosta as palmas no chão e uma floresta retorcida cresce atrás dele, com olhos acesos entre os troncos; as raízes correm e prendem os pés do rival |
| Bruto | Arranca-Montanha | arranca um rochedo do chão, ergue acima da cabeça e o parte na testa; colunas de pedra sobem às costas dele e em volta do rival |
| Behemoth | A Era Acorda | bate os punhos, o chão se abre e o esqueleto de um titã de chifre se ergue atrás dele; quando ele urra, o fóssil urra junto |
| Séptico | Garra do Pântano | mete a garra no chão, o chão vira lodo e uma garra do tamanho de uma torre sai dele e tomba sobre o rival |
| Doutor da Peste | A Consulta | um consultório de vidro e osso monta-se em volta, os frascos fervem e os corvos assistem |
| Vanguarda | Falange de Aço | bate no escudo e um batalhão responde: escudos juntos, lanças em pé e, no fim, apontadas |
| Vanguarda Imperial | Mil Lanças do Império | ergue a lança e o céu se abre em dezenas delas; quando aponta, elas caem em volta do rival |
| Autômato | Expresso das Caldeiras | puxa o apito e uma locomotiva sai do túnel, freia ao lado dele e prende o rival no farol |
| Don Cronos | Hora Marcada | solta a fumaça por cima do ombro e dela sai um relógio de bolso do tamanho de uma casa; no estalo dos dedos os ponteiros correm para trás, e param quando ele baixa a aba do chapéu |
| Laminar | Seis Cortes Mudos | seis imagens dele ficam paradas em volta do rival, com os cortes pendurados no ar; quando ele junta as lâminas, todos acontecem de uma vez |
| Laminar Lord | Florada do Terror | crava a katana, um campo de lírios vermelhos se abre e a flor gigante floresce nas costas dele, com um olho no miolo |
| Lobisomem | Lua do Abismo | uiva, a lua cheia sobe e uma alcateia chega, uiva com ele e cerca o rival |
| Anúbis | Veredito de Ma'at | bate o bastão no chão e uma balança do tamanho de um templo se ergue contra o disco do sol; ele pesa um coração contra uma pena, e o prato do coração desce |
| Espantalho | Noite no Milharal | um milharal de cinza cresce em volta, e nele se ergue uma cruz do tamanho de uma casa com ele mesmo pendurado; a cabeça estala, os olhos acendem e os corvos levantam voo |
| Trovão Negro | Punhos da Tempestade | a tempestade desce e dois punhos de nuvem e raio repetem os dele |
| Arauto da Tempestade | Para-Raios Vivo | ergue um punho por vez, torres de bobina sobem do chão e o raio desce nele |
| Chamas | O Vulcão Desperta | uma pisada racha o piso e ele puxa um vulcão para fora do chão, com o rosto do crânio do ombro dele; quando ele urra, o crânio urra junto, a lava desce até o rival e pedras acesas caem em volta |
| Arauto do Eclipse | Coroação do Sol Negro | ele ergue a mão, um sol se acende no alto e a sombra o cobre; quando o punho se fecha no peito, pontas de basalto e ouro rompem o piso em volta dele, como uma coroa |
| Arauto das Sombras | As Três Vozes | aperta a cabeça enquanto as almas tremem dentro dele; elas saltam para fora, do tamanho de casas, debaixo de uma lua minguante, e as quatro encaram o rival |
| Vael | Teto Baixo | ergue um dedo e um teto de salão aparece no céu, preso ao chão por correntes; a palma manda descer e ele para de estalo pouco acima da cabeça de todos |
| Kaelen | Sincronia Total | aperta o núcleo do ombro e o código corre pelo chão; com a palma para o céu, lajes, engrenagens e vigas sobem e giram em volta dele. Ele fecha o punho, tudo para no ar, e tudo cai |
| Sombra | A Outra Metade | puxa a própria sombra do chão; ela se levanta gigante, imita cada gesto e crava espinhos em volta do rival |

**Finalizações.** Quem vence a partida provoca, e a provocação destrói quem perdeu. Dura uns 6 segundos, sem nada escrito na tela, numa tomada só: a câmera desliza de um momento ao outro e termina na pose de vitória; um toque pula, e em Opções dá para desligar. As peças que voam são réplicas do corpo e da roupa de quem perdeu.

| Lutador | Finalização | O que acontece |
|---|---|---|
| Cerne | Adubo da Mata | as raízes puxam cada membro para um canto e uma árvore nasce do que sobrou |
| Bruto | Mandíbula de Pedra | duas paredes de pedra se fecham no rival como uma boca |
| Behemoth | Extinção em Massa | um meteoro de âmbar cai em cima do rival, que fica preso na pedra como um inseto |
| Séptico | Digestão do Pântano | a garra gigante ergue o rival, sacode e o enterra na poça, onde ele derrete |
| Doutor da Peste | Destilado | uma campânula de vidro cobre o rival; ele evapora, e o que sobra cabe num frasquinho |
| Vanguarda | Marcha da Falange | o batalhão marcha por cima |
| Vanguarda Imperial | Juízo de Ouro | as lanças o prendem, a luz desce e leva as cinzas |
| Autômato | Última Parada | a locomotiva atropela o rival e ele termina em pé no teto da cabine |
| Don Cronos | Dívida Quitada | um mostrador prende o rival; quando ele fecha a mão, o corpo vira retrato velho e se desfaz em quadradinhos de âmbar que voltam para o punho dele |
| Laminar | Corte Atrasado | nada acontece até ele guardar as lâminas; o rival já estava em fatias |
| Laminar Lord | Flor de um Só | o botão gigante se fecha com o rival dentro e abre sem ninguém, só pétalas |
| Lobisomem | Banquete de Luar | cada lobo leva um pedaço; o maior leva o resto |
| Anúbis | Veredito de Ma'at | correntes prendem o rival, o coração dele voa do peito para o prato e pesa mais que a pena; o bastão bate, e o corpo vira areia dourada que o vento leva, enquanto ele só observa |
| Espantalho | Mais Um no Milharal | os corvos cobrem o rival, que se desfaz em cinza e palha; sobra um espantalhinho com as cores dele. O gato vem ver, e ganha carinho |
| Trovão Negro | Martelo do Céu | os dois punhos do céu descem; sobra uma estátua de carvão, que também se desfaz |
| Arauto da Tempestade | Sobrecarga | as torres fecham uma gaiola de raios em volta do rival, até ele queimar como um fusível |
| Chamas | Coração da Montanha | o piso vira lava embaixo do rival, e o vulcão atira um sol em cima dele; sobra uma coluna de fogo |
| Arauto do Eclipse | Eclipse Total | o sol negro desce, engole o rival inteiro e, quando o punho se fecha, some com ele dentro; sobra um monte de cinza |
| Arauto das Sombras | Casca Vazia | ele acorda aos solavancos, vai até o rival dançando sozinho, para no meio para ouvir uma das vozes e dá dois tapinhas no ombro dele. As três almas saltam para fora, uma por uma, e mergulham no outro corpo; o antigo cai de joelhos, vazio. O rival endoidece, disputado por dentro, se desfaz e, por baixo, já é a Sombra: ela ri, troca de dono três vezes, faz um cafuné na casca e desfila até a porta por onde entrou |
| Vael | Negação de Existência | anda devagar até o rival ajoelhado, com a mão no bolso; tira a mão só para erguê-lo pelo pescoço. O olho pulsa, a cor do outro vai embora, sobra o contorno, e o contorno se apaga. Ele limpa a mão no terno |
| Kaelen | Sobrecarga | encosta a palma de ferro no peito do rival ajoelhado e aperta o próprio núcleo; a carga entra em três pulsos, linhas de código se abrem, o corpo vira blocos e os blocos se apagam no ar. Ele sacode a mão, acerta o nó da jaqueta e vira as costas |
| Sombra | Boca do Abismo | gavinhas erguem o rival, um buraco com dentes abre embaixo e o engole |


Quadros do Lobisomem a 60 por segundo: primeiro soco 5/4/12 (preparo, acerto e volta), esquiva 18, entrada na defesa 6. Cancelamentos principais: S2 → C e H1 → H2 → H3.

### Telas

- **Carregamento:** o jogo abre só os dois lutadores que vão aparecer e chama os outros na primeira vez em que alguém os escolhe, com um aviso curto. A barra anda com o trabalho de verdade; se algo falhar, a tela diz o que houve e mostra **Tentar de novo**.
- **Início:** os dez lutadores, perfil e golpes de cada um. Tocar num golpe mostra a sequência inteira no palco; tocar no lutador faz ele reagir; arrastar gira. Quem tem um segundo traje mostra um botão de traje ao lado do nome. No celular em pé, os retratos vão em duas fileiras.
- **Lutar:** escolha do rival e do nível (Aprendiz, Guerreiro ou Mestre), melhor de três rounds.
- **Torre:** dez andares de um round, cada um mais difícil: os outros nove corpos e, no topo, a sombra do próprio lutador. Vencer o último libera o acabamento Ouro.
- **Treino:** sequências para cumprir, botão **Ver**, rival parado, na defensiva ou lutando, e desafio de dano em 30 segundos.
- **Dois jogadores:** cada um com um controle, ou um no toque ou teclado e outro no controle. Cada lado escolhe lutador e traje; vidas, combos e passivas aparecem dos dois lados.
- **Visões da luta** (em Opções, uma para a luta normal e outra para dois jogadores): **Padrão**, das costas, que com dois jogadores divide a tela; **Panorâmica**, de lado e um pouco do alto, que gira com os dois; e **Lateral**, fixa como num jogo de luta, em que para cima pula e para baixo defende.
- **Abertura:** antes de cada luta e de cada andar da torre, as duas portas se abrem e cada lutador faz a entrada dele, de uns 14 segundos: aparece como silhueta no fundo do túnel, anda devagar até o lugar e fica em presença enquanto a arena responde (tabela abaixo). Ninguém dá golpe. Não há textos nem cortes: a câmera é uma tomada só, da primeira porta até a luta, quase sempre de baixo para cima, e atravessa a arena para ir de um lutador ao outro. Depois os dois se encontram no meio e, na contagem de três segundos, a câmera vai para o lugar da visão escolhida, as portas se fecham e as barras, o analógico e os botões aparecem um a um. Um toque ou qualquer tecla pula para a contagem; em Opções, **Entrada dos lutadores** desliga a cena.
- **Música:** um tema para as telas e um para cada lutador; na luta toca o de quem está do outro lado e, no treino, o seu. Entra mais percussão quando alguém fica com menos de 35% da vida e no round que decide; abafa na pausa, no golpe final e durante uma provocação. Em Opções, **Música** e **Efeitos** têm volumes separados.
- **Torcida:** quem assiste são os próprios lutadores, em miniatura, com o gato ao pé do Espantalho. Cada um torce do jeito dele (o Vael mal se mexe, o Bruto ergue os dois punhos), acompanha a luta com a cabeça e se agita nos grandes momentos. Quem está no ringue não aparece sentado.
- **Sons:** golpes, defesas, passos, pousos, quedas e voz são gravações: uma pancada limpa por golpe e, no máximo, mais uma camada (o ar do golpe ou a matéria de quem apanha: madeira, pedra, carne, metal, vapor…), sem mudar muito o tom. Golpe leve não tem voz. Cada lutador tem voz e passo próprios, e o som vem do lado em que ele está. A arquibancada só se mexe: não faz barulho.
- **Visual:** sete a quatorze conjuntos prontos por corpo e três espaços para guardar os seus, peças, cores, oito pinturas, acabamentos, seis auras, provocação e comemoração; sortear, desfazer e testar no treino.
- **Arrogância do Don Cronos:** no meio da luta ele espana a lapela depois de levar um golpe, derruba a cinza do charuto ou chama com dois dedos quando o rival cai, e confere as horas no pulso se ninguém ataca. São gestos do tronco: não mudam nenhum número e qualquer comando os corta. A regra está em `desdem`, em `naturezas.js`.
- **O gato do Espantalho:** anda, corre, senta e se lambe por conta própria, e fica perto do dono. Quando um golpe forte ou uma sequência acerta, ele salta no peito do rival (a cada 5,5 s, no máximo). Não apanha e não atrapalha. O Espantalho ri de quem cai, bate palmas devagar e, sem ninguém por perto, se abaixa para fazer carinho nele.
- **Guarda-roupa do gato:** com o Espantalho escolhido, o guarda-roupa ganha a aba **Gato**. Nela o gato fica sozinho no palco e tem pelagem (liso, frajola, tigrado, siamês, malhado e pintado), cor do pelo, das manchas e do fogo, e peças de cabeça, rosto, pescoço, peito, costas, cauda e patas. Sortear nessa aba veste só ele; os conjuntos do Espantalho vestem os dois.
- **As três cenas com o gato:** acontecem sozinhas quando o rival está longe ou no chão, no menu e na vitória. No **colo**, o Espantalho abre os braços, o gato pula, se aninha no braço esquerdo e encara o rival de olho meio fechado e sorriso torto, enquanto a mão direita coça a bochecha dele. No **ombro**, o gato sobe pelo antebraço, levanta a aba da cartola com a cabeça e esfrega o focinho na bochecha do dono. Na **perna**, dá voltas em torno dele, encosta em cada canela e deixa a cauda para trás. Qualquer comando corta a cena e o gato salta para o chão; se foi uma pancada, ele cai arrepiado.
- **O revólver do Espantalho:** fica no coldre, na cintura. **Soco, soco, forte** saca e dá um tiro; cada **forte** a mais continua (até descarregar o tambor), e um **soco** no fim vira coronhada. Os tiros não gastam o Pavor: com 5 cargas a bala fere quase o dobro. O disparo e a explosão têm sempre a cor da brasa de quem atirou (laranja, no visual de fábrica), seja quem for o rival.
- **Fogo do Chamas:** a cabeça, o antebraço direito e a mão esquerda pegam fogo de verdade, em movimento o tempo todo. A forma da cabeça de fogo é a da folha: a massa ondula da raiz para a ponta, cada mecha balança e estica por conta própria, das pontas soltam-se lascas finas, e tudo se inclina com a corrida e o golpe e cresce com o Calor. Trocar a cor da energia no guarda-roupa troca o fogo inteiro: labaredas, lava, canhão, barreira, entrada, provocação e finalização.
- **Fotos de perfil:** são artes prontas, com fundo e moldura (`folhas/perfis`), só recortadas; as do Colosso e do Espectro, por enquanto, são tiradas dos modelos deles. O Kaelen transformado troca de foto, de cor da barra e de símbolo da passiva no placar; o Colosso e o Espectro, que ainda não têm símbolo próprio, usam o da base. Todas olham para a direita; na luta, a do lado direito espelha, e as duas olham para o centro. Aparecem no início, na tela do rival, na torre, no carregamento e no hexágono da barra de vida (com dois jogadores, nos dois lados).
- **Botões:** soco, chute, forte, defesa, agarrar e esquiva são os mesmos para todos, recortados da folha `acoes`. Não há botão de pulo: só se pula na visão Lateral fixa, com o direcional para cima (ou Espaço e ✕), e é lá que saem os combos que começam no pulo. O da habilidade é próprio de cada lutador; o Kaelen, que ainda não tem o dele, usa o raio amarelo. O raio amarelo representa a habilidade nos menus e nas listas de combos. A troca de arma da Sombra mostra a próxima arma (folha `armas`); a do Arauto das Sombras, a próxima alma, e com uma alma da Sombra em campo o botão da habilidade vira o de trocar de lugar. Toda passiva tem símbolo próprio, na ficha e ao lado das cargas, na luta: colorido enquanto está valendo, só o contorno enquanto espera. Nove ainda só têm o contorno (Espantalho, Behemoth, Doutor da Peste, Imperial, Don Cronos, Lord, Anúbis, Arauto da Tempestade e Arauto do Eclipse); nesses, um brilho na cor do lutador mostra quando ela vale. As artes que vieram soltas ficam em `folhas/botoes/avulsas`.
- **Barra de energia:** tem a cor do poder do lutador (seiva, lava, ácido, aço, ouro, vapor, corte, pétalas, espírito, raio, fogo, sombra, turquesa, brasa), nos dois lados do placar e em cima do rival.
- **Enquadramento por lutador:** cada um dos quinze tem câmera própria (altura, lente e distância) no início e na torre, na tela do rival, na luta de costas e na vitória. No início e na torre todos olham para a direita, como nas fotos; na tela do rival, os dois olham para o centro. O Bruto é visto do chão com lente aberta; o Imperial e o Lord, de baixo, com a arma inteira no quadro; o Laminar e a Sombra, com lente fechada; o Séptico e o Lobisomem, com a câmera inclinada. Na tela do rival, os dois aparecem em meio-corpo, cada um numa metade. Os valores ficam em `quadros.js`; a distância é calculada para caber no espaço livre da tela, deitada ou em pé. No guarda-roupa a câmera é neutra, para comparar as peças.
- **Telas:** tudo segue a cor do poder de quem está escolhido. Atrás do lutador, a arena escurece e acende na cor dele; na escolha do rival, cada um tem a sua, e a torre, a pausa e o resultado mudam junto.
- **Opções**, em quatro abas: Som (música e efeitos), Imagem (hora do dia, imagem leve, tremor da tela, câmera lenta), Luta (visões, entrada e finalização) e Comandos (tamanho dos botões, canhoto, vibração, controle e teclado).

| Lutador | A entrada |
|---|---|
| Cerne | raízes saem do portão, árvores fecham uma alameda, flores nascem nas pegadas e, quando ele abre os braços, a maior cresce atrás dele |
| Bruto | cada passo treme a arena; traz um rochedo no ombro, larga-o no chão, põe o pé em cima e uma muralha de colunas sobe |
| Behemoth | sai em quatro apoios; a cada passo costelas gigantes nascem do chão e viram um túnel de fóssil. No fim ele se ergue nas duas pernas |
| Séptico | névoa rente ao chão, a garra riscando a pedra e uma caveira que se ergue às costas dele |
| Doutor da Peste | postes de ferro com lampiões vermelhos acendem por onde ele passa, sobre névoa carmim; ele toca a aba da cartola e abre os braços para os corvos |
| Vanguarda | uma guarda de honra cruza as lanças e as abre quando ele passa; ele finca o escudo e a muralha de hexágonos se fecha |
| Imperial | tapete e estandartes; bate a haste no chão uma vez e o sol nasce atrás dele |
| Autômato | dois faróis acendem no escuro, canos soltam vapor a cada passo e as engrenagens começam a girar |
| Don Cronos | só a brasa e as lentes no escuro, debaixo de chuva; os postes acendem quando ele passa e um pêndulo de cobre conta os passos. Ele para, e o pêndulo e a chuva param no ar com ele, até que baixa a aba do chapéu e ergue o queixo |
| Laminar | anda por cima de um fio vermelho entre colunas de pedra; só depois que ele para é que elas caem, cortadas |
| Lord | um campo de lírios vermelhos se abre; puxa três dedos de lâmina, devolve, e todas as flores se curvam para a lua |
| Lobisomem | olhos no escuro se apagam até sobrar só o par dele; ele se ergue e a sombra do lobo se ergue contra a lua |
| Anúbis | noite e vento de areia; ele anda devagar por uma avenida de chacais de pedra que acendem os olhos quando ele passa, e dois obeliscos se erguem atrás. No rosto, a brasa dos olhos vira turquesa; ele pousa o bastão, e o vento para |
| Espantalho | os olhos e o sorriso em brasa no escuro, com o gato sentado ao lado; ele atravessa um milharal seco que nasce dos dois lados, uma cruz se ergue atrás e a cabeça estala para o lado. No fim, abaixa para fazer carinho no gato |
| Trovão | um raio cai a cada passo; ele abre os braços, a tempestade desce nele e as pedras ficam no ar |
| Arauto da Tempestade | atravessa arcos de cobre cujas bobinas só acendem depois que ele passa |
| Chamas | a lava escorre da verga e fecha o portão; ele atravessa a cortina, deixa pegadas acesas e, quando para, um sol de magma nasce às costas dele |
| Arauto do Eclipse | oito braseiros iluminam o caminho; ele passa, a chama de cada par corre para o peito dele e o braseiro apaga. Parado, abre os braços e devolve o fogo por raios abertos no piso |
| Arauto das Sombras | só o olho em lua no escuro; enquanto anda, o corpo troca de dono, e quem saiu continua andando ao lado, feito de luz. Quando para, os dois voltam para dentro e uma lua minguante sobe do chão rachado às costas |
| Vael | só o olho vermelho no escuro; três portais de prata se trancam nas costas dele, um por um. Parado, ajeita a gravata, ergue o queixo, o olho pisca e tudo em volta deixa de existir |
| Kaelen | só dois olhos acesos no túnel; a cada passo a luz dos braseiros corre pelas fendas do chão até o pé dele e mais um pedaço do braço acende. Parado, o braço falha; ele aperta o núcleo, fecha os dedos um a um, e a arena inteira se apaga com o punho |
| Sombra | vem flutuando de braços cruzados com três armas em volta; elas se cravam no chão e um trono de lascas se abre atrás dele |

Visuais, recordes e opções ficam guardados no navegador (`localStorage`, chaves `arena-personagem-…`).

**Teclado:** WASD ou setas anda, **J** soco, **K** chute, **I** golpe forte (segurar carrega), **L** habilidade, **U** agarrar, **Q** defesa, **Shift** esquiva, **Espaço** pulo (só na Lateral fixa), **E** troca de arma (Sombra), **T** provocar, **Esc** pausa. No mouse: botão esquerdo soco, do meio golpe forte, direito defesa. Na tela de toque, **Forte** e **Pulo** têm botão próprio.

**Controle de PS4** (e outros que o navegador reconheça como padrão):

| Botão | Ação | Botão | Ação |
|---|---|---|---|
| Analógico ou direcional | andar | L1 | defesa |
| ✕ | pulo (só na Lateral fixa) | R1 | golpe forte (segurar carrega) |
| ○ | esquiva | L2 | agarrar |
| □ | soco | R2 | habilidade |
| △ | chute | R3 | troca de arma (Sombra) |
| Share | provocar | Options | pausa |

Para parear no celular: segure **Share** e **PS** juntos até a luz piscar rápido, escolha *Wireless Controller* no Bluetooth e, com o jogo aberto, aperte um botão. O primeiro controle a apertar é o jogador 1. Os menus também andam pelo controle, e cada botão pode ser trocado em Opções. No teclado, o segundo jogador usa o teclado numérico. Se a página estiver dentro de outra que bloqueie controles, o jogo avisa: abra o `ArenaPersonagem.html` direto no navegador.

### Para acrescentar coisas

- **Golpe:** a animação entra em `animacoes/` e o golpe no kit, em `golpes.js`, com o caminho como nome: `S` soco, `C` chute, `F` forte; `D`, `P` e `E` no começo valem para correndo, no pulo e saindo da esquiva. `antes`, na animação, marca os impactos que vêm antes do principal; `carrega`, `avanca` e `mergulha` ligam a carga, a corrida até o alcance e o mergulho. Todo lutador precisa de `F`, `DF`, `EF`, `PC` e `PF`.
- **Lutador:** gere um GLB com o mesmo esqueleto, acrescente uma entrada em `naturezas.js`, as sequências em `golpes.js`, as animações em `animacoes/` e inclua o GLB em `modelos`, em `main.js`. O que a ativa faz fica em `lutador.js`.
- **Enfeite:** uma entrada `{ op, rotulo, de, cor, faz(k) }` no arquivo do corpo, em `enfeites/`; ele aparece sozinho no guarda-roupa. `k.em('Osso')` devolve um grupo com um método por matéria (`g.metal(…)`, `g.pano(…)`, `g.energia(…)`), as formas estão em `formas.js`, e `k.sobre()` e `k.volta()` acham a superfície do corpo, para a peça encostar nela em vez de flutuar. Peça que fica sobre uma junta usa `k.naPele(…)`, que a prende à pele e a faz dobrar com o corpo (no braço, `gira` a deixa de pé quando ele desce da pose em T); saiote usa `pendura(…)`, que sente a coxa, e `k.rampa(…)`, que mede quanto ele precisa abrir. Para esculpir, `esculpe(…)` monta uma casca facetada espelhada e `pinta(…)` desenha seguindo as facetas. Um grupo com `anima` se mexe com o vento, o passo e o pulo.
- **Traje:** um lutador com `skinDe: 'id do corpo'` e `traje: 'Nome'` em `naturezas.js` aparece como segundo traje daquele corpo, com golpes, passiva e ativa próprios. Arma comprida é um osso chamado `Lanca`; `lanca.mao`, no modelo, diz em que mão ela fica.
- **Provocação própria:** `gesto_propria` no arquivo de animação do corpo troca a dele, que senão é a comemoração encurtada. Com `aura: true` e um bloco `terror` em `naturezas.js`, ela rende energia aos poucos e assusta, e `terror.cena` escolhe a cena, entre as `CENAS` de `provocacoes/index.js`; `terror.cam` ajusta a câmera (ângulo, distância, altura e mira). `pose`, com `propria: true`, troca a pose do menu.
- **Golpe:** uma linha com `K.gancho(…)`, `K.circular(…)` ou outra técnica de `animacoes/tecnicas.js` no arquivo do corpo, uma entrada no kit, em `golpes.js`, e o nome dela em `estilos.js`. A forma da mão se escolhe na pose com `dL` e `dR`.
- **Matéria:** `MATERIAS`, em `materiais.js` (madeira, casca, metal, pedra, cristal, lava, folha, musgo, corda, pano, couro, osso, membrana…). **Pintura ou acabamento:** `PINTURAS` e `ACABAMENTOS`, no mesmo arquivo. **Aura:** `TIPOS`, em `auras.js`.

### Direção de arte

Vale para tudo o que for criado neste jogo:

- **Estilo:** low poly com cel-shading sutil e contorno escuro a tinta. Corpo musculoso em placas facetadas, superfícies foscas, sem textura realista.
- **Herói:** o Cerne é talhado em madeira clara, com veios, anéis de crescimento na testa, casca nos ombros e seiva em ciano nas fendas; luz de contorno nos ombros e costas e sombra de contato nos pés. **Adversário:** terracota e carmesim, com fendas em âmbar. **Bruto:** cinza-rocha escuro com juntas em laranja-argila fosco. A pedra dele leva manchas de pincel angulosas, faces de baixo em ardósia escura, quinas claras e linha de tinta entre os blocos. **Séptico:** verde-oliva escuro com amarelo-ácido fosco, carne porosa exposta e armadura preta; os efeitos de ácido usam esse mesmo amarelo-esverdeado. **Vanguarda:** azul-aço escuro com molduras em bronze fosco e juntas em cinza-ferro; a guarda e a corrida são em ciano, a pancada em dourado. **Autômato:** latão e cobre oxidado com azinhavre, vapor em âmbar e branco-acinzentado. **Laminar:** aço claro, carmesim e grafite, com rastros de corte finos. **Lobisomem:** pelo roxo-escuro facetado com marcas em magenta-violeta, ouro velho, jade e núcleo ciano; os arcos dele são finos, serrilhados, em magenta com ponta branco-ciano. **Anúbis:** pele de obsidiana, ouro antigo, linho cru e gemas verdes; areia dourada nos golpes e turquesa na magia, e os olhos passam de brasa a turquesa conforme o Peso.
- **Enfeites:** cada corpo só usa o que combina com a matéria dele. Cerne: galhos, folhas, casca, corda e bambu. Bruto: cristal, laje, runa, corrente e lava. Séptico: quitina, membrana, osso e fungo. Vanguarda: aço rebitado, bronze, crina e armas. Autômato: caldeira, mostrador, válvula e vidro aceso. Laminar: lâminas, placas atadas e pano ao vento. Lobisomem: ouro rachado, osso, ferro partido, trapos e cristal do abismo; a máscara faz parte dele, e o rosto só fica à mostra quando alguém escolhe **Rosto descoberto**. Trovão: aço forjado, coriscos, tambores do trovão, bobina de cobre, chifre e pele. Chamas: basalto, obsidiana, ferro em brasa, correntes, chifres e labaredas; a cabeça de fogo faz parte dele e não sai. Sombra: chifres, asas, foices, penas de corvo, caveiras, cristal e correntes, e outras formas para a espada, o escudo e o machado; o capuz e as armas trocam de forma e de cor, mas não saem. Os trajes (Imperial, Lord, Don Cronos, Anúbis e Espantalho) já vêm com a armadura inteira e trocam só as peças dela.
- **Cenário:** ruínas geométricas em pedra e areia dessaturadas, céu de índigo a dourado, luz lateral quente e névoa baixa.
- **Efeitos:** geometria chapada (arcos translúcidos, estilhaços triangulares, anéis hexagonais). Golpe e impacto em laranja/dourado; energia, defesa e esquiva em ciano.
- **Sem mensagens na luta:** golpe, habilidade e sequência não escrevem nada na tela. O maior combo aparece só no resultado; no treino, a sequência certa acende as fichas e ganha a estrela.
- **HUD:** hexágonos translúcidos com borda fina. Vida e energia no alto à esquerda, analógico embaixo à esquerda e ações em arco embaixo à direita. As telas usam os mesmos hexágonos e cantos chanfrados, com dourado para a ação principal e ciano para o que está escolhido.

### Código

| Arquivo | O que faz |
|---|---|
| `scripts/corpo-*.mjs` | corpo de cada lutador, traçado sobre a folha de referência dele (`corpo-blocos.mjs` é o Cerne) |
| `scripts/separar-personagem.mjs`, `scripts/montar-*.mjs` | juntam corpo, equipamento e esqueleto em `assets/personagem/personagem-*.glb` |
| `scripts/recortes.mjs` | manchas de borda dura e riscos a tinta desenhados na superfície dos blocos |
| `scripts/kit-blocos.mjs`, `scripts/glb-blocos.mjs` | ferramentas comuns aos corpos: blocos, placas, molduras, facetas, pesos dos ossos e gravação do GLB |
| `scripts/kit-armadura.mjs`, `scripts/armas-sombra.mjs` | chapas com moldura, frisos, mechas e fitas das armaduras; a espada, o escudo e o machado da Sombra |
| `scripts/montar-sons.mjs` | escolhe, corta, limpa e junta as gravações em `src/personagem/sons/banco.bin` e `banco.json` |
| `scripts/medir-sons.mjs` | mede o volume de cada som no jogo e, com `--grava`, acerta os níveis em `sons.js` |
| `scripts/botoes.py` | recorta os botões, as armas, as passivas e as fotos de perfil das folhas (`assets/personagem/folhas/botoes`) para `assets/personagem/botoes` |
| `scripts/cabeca-septico.mjs`, `scripts/folha-septico.py` | cabeça do Séptico pelo estudo de cinco direções; pintura da folha dele projetada no corpo |
| `scripts/folha-chamas.py` | pintura das folhas do Chamas (corpo em três vistas e cabeça em cinco direções) projetada no corpo dele, com o calor separado do tom para as rachaduras acenderem |
| `src/personagem/naturezas.js` | os lutadores: passiva, ativa, números, conjuntos, cores e encaixes do guarda-roupa |
| `src/personagem/golpes.js` | sequências de cada corpo: dano, quadros de acerto e efeito de cada golpe |
| `src/personagem/lutador.js` | regras da luta: comandos, dano, guarda, aparo, agarrão, passivas e ativas |
| `src/personagem/motor.js` | motor de animação: poses, mãos e pés presos ao alvo, limites das juntas e balanço |
| `src/personagem/animacoes/` | movimentos comuns (`comum.js`) e o estilo de cada corpo |
| `src/personagem/animacoes/tecnicas.js` | as técnicas de luta escritas uma vez (jab, gancho, chutes, joelhada, armada, meia-lua…); cada lutador as veste com a base, a altura e as mãos dele |
| `src/personagem/animacoes/vivos.js` | o movimento constante de cada estilo em guarda (ginga, esquiva de cabeça, ponta da lança em círculos…) e as fintas |
| `src/personagem/maos.js` | as formas da mão, dedo por dedo: aberta, palma, faca, tigre, gancho, dragão, apontar… |
| `src/personagem/estilos.js` | o nome do estilo e das técnicas de cada lutador, que a interface mostra |
| `src/personagem/boneco.js` | monta o boneco, veste as peças e aplica a pose |
| `src/personagem/materiais.js` | cel-shading, contorno a tinta, matérias, pinturas e acabamentos |
| `src/personagem/enfeites/` | enfeites de cada corpo (`madeira.js`, `bruto.js`, `septico.js`, `vanguarda.js`, `automato.js`, `laminar.js`, `lobisomem.js`, `trovao.js`, `chamas.js`, `eclipse.js`, `sombra.js`, `almas.js`, `vael.js`, `kaelen.js`, `espantalho.js`), os do gato (`gato.js`), as abóboras, corvos e palhas que os dois usam (`roca.js`), as formas (`formas.js`) e a montagem deles no corpo (`montagem.js`) |
| `src/personagem/defesas.js` | a defesa de cada lutador: o que aparece ao erguer, segurar um golpe, aparar e quebrar |
| `src/personagem/auras.js` | auras |
| `src/personagem/arena.js` | céu, chão, ruínas, névoa, luz e horas do dia; mistura os climas quando dois provocam juntos |
| `src/personagem/coliseu.js` | a arquibancada, os lugares, os dois portões e a luz que sai deles |
| `src/personagem/plateia.js`, `scripts/montar-plateia.mjs` | a torcida: uma miniatura de cada lutador, quem senta onde e como cada um torce; o script tira as miniaturas do próprio jogo |
| `src/personagem/trilho.js` | o trilho da câmera das cinemáticas: mistura um plano no outro sem corte nem tranco, em volta do lutador |
| `src/personagem/abertura.js` | a cinemática de antes da luta: roteiro, planos de câmera e contagem |
| `src/personagem/chegadas/` | a entrada de cada lutador: tempos, planos de câmera e o que a arena faz em volta dele (`base.js` tem os enquadramentos) |
| `src/personagem/animacoes/chegadas.js` | as poses das entradas: como ele carrega o corpo enquanto anda e a presença depois que para |
| `src/personagem/final.js` | o fim da luta: lugar dos dois, planos de câmera e hora de acabar |
| `src/personagem/provocacoes/finais.js`, `animacoes/remates.js` | uma finalização por lutador: o que a cena faz com o rival e o gesto de quem venceu |
| `src/personagem/controle.js`, `jogadores.js` | leitura dos controles, troca de botões, e quem joga com o quê |
| `src/personagem/visoes.js` | as câmeras Panorâmica e Lateral |
| `src/personagem/perfil.js` | a foto de perfil na moldura de cada lutador, com as cores dela e a cor da barra de energia |
| `src/personagem/botoes.js` | os botões da tela: sete iguais para todos e o da habilidade de cada lutador; o raio amarelo representa a habilidade nos menus |
| `src/personagem/quadros.js` | o enquadramento de cada lutador: palco, tela do rival, luta e vitória |
| `src/personagem/sons.js` | receitas dos sons: que gravações tocam em cada golpe, matéria, arma, voz e passo, e em que volume |
| `src/personagem/provocacoes/base.js` | o que as cenas de provocação têm em comum: escultura low-poly com contorno, réplica do corpo com esqueleto e roupa, partículas, céu, roteiro de sons e saída |
| `src/personagem/provocacoes/*.js` | uma cena por lutador: `floresta`, `rochedo`, `pantano`, `falange`, `lancas`, `expresso`, `cortes`, `higanbana`, `alcateia`, `tempestade`, `vulcao`, `vulto`, `relogio`, `balanca`, `milharal` e `coroacao` |
| `src/personagem/musica.js` | a música, toda sintetizada: instrumentos, dezesseis partituras (menu e uma por lutador), camadas que entram quando a luta aperta e o toque de vitória ou derrota |
| `src/personagem/raios.js` | raios negros de borda azul: descargas, pilar, faíscas e o raio que cai do céu |
| `src/personagem/labaredas.js` | o fogo que nasce da malha do Chamas: pontas presas que crescem e encolhem, lascas que se soltam das mechas do cabelo, línguas dos braços e das mãos e brasas |
| `src/personagem/fogo.js`, `fogareu.js`, `brasa.js` | os efeitos do Chamas (labaredas, lava, gêiser, cinzas, calor no ar, canhão), as bolas, jorros e feixes de fogo, e as cores do fogo, que seguem a cor da energia |
| `src/personagem/sombras.js` | névoa negra, cristais, rachaduras, tentáculos, a troca de arma e o Arsenal do Abismo |
| `src/personagem/terno.js`, `tempo.js` | Don Cronos: o charuto que passa da boca para a mão, a aba do chapéu, a gravata e os braços de pistão; a fumaça em fitas, os fragmentos de âmbar, o mostrador e a fita que rebobina |
| `src/personagem/areia.js`, `balanca.js` | Anúbis: grãos, tufos e cristas de areia, correntes, ataduras, a sentença que desce do céu e a areia do escudo; a Balança de Ma'at, a mesma peça sobre a cabeça dele, na arena, na provocação e na finalização |
| `src/personagem/estopa.js`, `palha.js` | Espantalho: o revólver que sai do coldre, gira e atira, e as roupas vivas; a palha, as cordas, a foice de brasa, os corvos do Pavor, as balas e a Colheita |
| `src/personagem/eclipse.js` | os efeitos do Arauto do Eclipse: zonas de brasa, pilar e selo do sol, sol negro, correntes vivas, cinza e Colapso Solar |
| `src/personagem/almas.js` | os vultos do Arauto das Sombras (`Coro`): convocação, troca de lugar, eco, alma residual e os efeitos da troca |
| `src/personagem/provocacoes/possessao.js` | a finalização do Arauto das Sombras; o roteiro leva o lutador pela arena com `guiado` |
| `src/personagem/vazio.js`, `teto.js`, `provocacoes/negacao.js` | os efeitos de Vael (olho, corrente, cadeado, buraco, pulso de negação), a faixa trancada nas barras de vida e a finalização dele |
| `src/personagem/natureza-kaelen.js`, `golpes-kaelen.js`, `nucleo.js`, `provocacoes/codigo.js` | Kaelen: os números, os golpes da base, do Zero, do Colosso e do Espectro, o núcleo que acende por pontos e o agarrão, e a trama de código que as três cenas dele usam |
| `src/personagem/codigo.js`, `gelo.js`, `sismo.js`, `fase.js`, `animacoes/kaelen-{zero,colosso,espectro}.js` | a transformação (os comandos, o tempo, a troca de corpo, o frio no rival, a lança, a Chave de Gelo, o Impacto Sísmico, a Prensa Tectônica, a Travessia e o Dreno Fantasma), os efeitos de gelo, de pedra e de fumaça e as animações das três formas |
| `src/personagem/carga.js` | a tela de carregamento (o desenho dela está no `index.html`, para aparecer antes de tudo) |
| `src/personagem/gato.js`, `companheiro.js` | o Gato de Brasa: corpo, passos, pulo, cauda e chamas; e o que ele decide fazer na luta, no menu e nas cenas |
| `src/personagem/efeitos.js` | arcos, estilhaços, anéis, raízes, poças, vapor, cortes, pétalas e sombra de contato; monta os programas de vídeo dos efeitos enquanto os lutadores entram e guarda um de cada, para nenhum golpe travar o jogo |
| `src/personagem/main.js` | cena, comandos, rival, partida, torre, treino e câmera |
| `src/personagem/telas.js`, `index.html` | telas, HUD e guarda-roupa |
| `src/personagem/menus.css`, `style.css` | desenho das telas; desenho do que aparece durante a luta |
| `src/personagem/fundo.js` | luz atrás do lutador nas telas, nas cores de cada um |

### Modelo

**Dobras.** Além dos ossos de cada arquivo, o jogo cria doze ao carregar (`meiasJuntas`, em `boneco.js`): um em cada ombro, cotovelo, pulso, coxa, joelho e tornozelo. Eles giram metade da dobra e metade da torção, e a pele da junta os segue: o cotovelo dobrado não murcha, a joelheira aponta para onde o joelho aponta e a torção do braço se espalha até a mão.

`personagem-blocos.glb`, o Cerne, tem os 52 ossos do esqueleto Mixamo (com pulso e 3 por dedo). O corpo (`corpo`, sempre visível) são 15 peças: cabeça, tronco, quadril e, de cada lado, braço, antebraço, mão, coxa, canela e pé; as fendas acesas ficam no slot `fendas`. Cada vértice leva os atributos `_VEIO` (por onde corre o veio da madeira naquele bloco) e `_MISTURA` (casca, junta e tom), que o material usa para desenhar veios, anéis e casca sem textura. Tudo o que ele veste vem de `enfeites/madeira.js`. Em todos os modelos, cada peça é um nó `slot_opcao` com `extras` `{ slot, opcao, rotulo }`.

`personagem-bruto.glb` tem 54 ossos: os mesmos 52 e `PanoF` e `PanoT`, que balançam a tanga. O corpo tem as mesmas 15 peças, e o equipamento são os slots `cinturao` (pedra), `tanga` (dupla), `placas` (duplas) e `cravos` (piramide). As zonas são `principal` (pedra), `junta` (argila), `pano` e `sombra`. As linhas de tinta entre os blocos são geometria: as do corpo ficam no slot `tracos`, sempre visível, e as de cada equipamento na zona `tinta` dele, para sumirem junto com a peça.

`personagem-septico.glb` tem 58 ossos: os do Bruto, `Espinhos1`–`Espinhos3`, no dorso, e `Mandibula`, que abre a boca quando ele fala, bate, apanha ou urra, com os da mão direita esticados até as pontas da garra (o indicador é a lâmina maior). O equipamento são os slots `cinturao` (aco), `tanga` (tasseta), `placas` (saiote) e `cravos` (cristais). Cada vértice do corpo leva um atributo `_MISTURA` (ácido, carne, tom e poros), que o material usa para passar de uma cor à outra sem textura; em outros programas, sem esse atributo, o modelo aparece só com as cores de cada zona.

`personagem-vanguarda.glb` tem os 52 ossos do esqueleto, sem os da tanga. O escudo (`escudo`, opção `torre`) é preso só ao osso do antebraço esquerdo e acompanha o braço em qualquer animação. Os outros slots são `frisos` (bronze, nas ombreiras), `cinturao` (fivelas), `placas` (tassetas) e `joelheiras` (facetadas). As zonas são `principal` (aço), `junta` (ferro) e `tinta`; o bronze vem do atributo `_MISTURA`, como no Séptico.

`personagem-automato.glb` tem 63 ossos: os 52 do esqueleto e mais 11 que se mexem sozinhos: oito engrenagens (ombro, cotovelo, antebraço e quadril de cada lado), o ponteiro do manômetro e os dois canos das costas. Os slots são `canos` (escapamentos), `engrenagens` (dentadas) e `alcas` (couro).

`personagem-cronos.glb` tem 73 ossos: os 52, doze do sobretudo (três cordas de quatro), as quatro rodas dentadas dos ombros e dos cotovelos, a haste de pistão de cada braço, o chapéu, a gravata e o charuto, que troca de lugar entre a boca e a mão. Os slots são `chapeu` (fedora), `ombreiras` (basalto), `sobretudo` (alfaiate), `gravata` (seda) e `charuto` (brasa). O antebraço corre sobre a haste, então o soco com pistão alcança mais longe de verdade.

`personagem-laminar.glb` tem 56 ossos: os 52 e um para cada lâmina de antebraço e cada tasseta. Os slots são `laminas` (gêmeas), `ombreiras` (pontas), `placas` (duplas) e `aletas` (grevas).

`personagem-imperial.glb` tem 75 ossos: os 52, doze da capa (três cordas de quatro), três do penacho, três da corrente, os panos da frente e de trás, as tassetas e a lança. `personagem-lord.glb` tem 72: os 52, doze dos panos de trás, dois do pano da frente, as tassetas, a flor do peito (`Lotus`, que pulsa), a katana, a bainha (`Bainha`) e a corda dela (`Sageo`), que balança. Os slots do Lord são `chifres` (oni), `flor` (lotus), `ombreiras` (petala), `cinturao` (oni), `placas` (tassetas), `saiote` (panos), `joelheiras` (lord) e `katana` (demoniaca); a flor e a katana estão sempre nele.

`personagem-lobisomem.glb` tem 65 ossos: os 52 e um para a mandíbula, cada orelha, a juba, a coleira, três elos da corrente e cinco da cauda. A cabeça foi esculpida em tamanho maior e entra na proporção do corpo pela escala do osso `Head` (`TAMANHO`, em `montar-lobisomem.mjs`), que leva junto máscaras e enfeites. O rosto fica em slots próprios (`cara`, `pelame` e `crista`), que somem quando uma peça com `tapa` os cobre. O equipamento são os slots `mascara` (nucleo, elmo, cranio, lua e rubra), `coleira` (espinhos), `algemas` (jade), `cinto` (tanga) e `tornozeleiras` (bronze).

`personagem-anubis.glb` tem 66 ossos: os 52 e um para a mandíbula, cada orelha, cada brinco, as duas abas e a nuca do nemes, dois panos da frente, o pano de trás, as tassetas e o bastão. Sai de `scripts/corpo-anubis.mjs` e `montar-anubis.mjs`. Os slots são `nemes`, `colar`, `ombreira`, `bracal`, `faixas`, `cinturao`, `saiote`, `tabardo`, `grevas` e `lanca`; o bastão não sai.

`personagem-espantalho.glb` tem 96 ossos: os 52 e um para a mandíbula, a cartola e as quatro bordas da aba, os tufos de palha, as cordas e fios soltos, a ombreira, as tassetas, os panos, doze da capa, o coldre e o revólver, com tambor, cão e gatilho que se mexem. `personagem-gato.glb` tem 36, com seis na cauda, um no sino, as pálpebras e os cantos da boca. As mãos do Espantalho e as do Chamas foram esculpidas meio fechadas, como na folha: `boneco.js` desdobra cada falange até a mão espalmada antes de aplicar uma forma de `maos.js` (`reto`, `dobraDedo`). Saem de `scripts/corpo-espantalho.mjs`, `revolver.mjs`, `montar-espantalho.mjs`, `corpo-gato.mjs` e `montar-gato.mjs`; as pinturas, de `folha-espantalho.py` e `folha_gato.py`. Os slots do Espantalho são `cartola`, `colar`, `cruz`, `ombreira`, `bracal`, `cinturao`, `saiote`, `grevas`, `capa` e `dorso`; o coldre e o revólver não saem. Os do gato começam com `g`: `gCabeca`, `gRosto`, `gPescoco`, `gPeito`, `gCostas`, `gCauda` e `gPatas`, mais `gPelo`, `gMancha` e `gBrasa` para as cores.

`personagem-trovao.glb` tem 71 ossos: os 52, doze da capa (três cordas de quatro), três da crina, dois do pano da frente e as tassetas. Os slots são `crina` (laminas), `ombreira` (caveira), `cinturao` (adaga), `placas` (tassetas), `tabardo` (chamas), `capa` (rasgada) e `joelheiras` (cunha). Aço, couro, pele e o azul dos dedos vêm do atributo `_MISTURA`, e os dedos acendem com a passiva.

`personagem-chamas.glb` tem 74 ossos: os 52, oito do fogo da cabeça (`Fogo…`), um para o fogo do braço direito e um para o da mão esquerda, as duas ombreiras, o queixo do crânio (`Queixo`, que abre no rosnado), os panos da frente e de trás, as tassetas, a bola de ferro e as correntes do peito e do quadril. Os slots são `crista` (fogo), `labaredas` (fogo), `ombreiras` (cranio), `cinturao` (bola), `tanga` (rasgada), `placas` (saiote) e `correntes` (ferro). A pintura vem das folhas dele (`_FOLHA` e `_FOLHAK`). Ao carregar, o jogo mede em cada ponto do fogo a distância da raiz e o rumo em que ele sobe, e o material usa isso para as ondas.

`personagem-eclipse.glb` usa os mesmos 52 e mais: a ombreira e o queixo do dragão, o halo, o eclipse do peito, a coroa de fogo (sete línguas), as tassetas, as correntes dos pulsos, a ponta da faixa, as duas fitas e a tanga. Os slots são `coroa` (chamas), `eclipse` (sol), `halo` (ouro), `ombreira` (dragao), `argola` (runas), `bracal` (correntes), `cinto` (solar), `faixa` (carmesim), `tassetas` (basalto) e `joelheira` (losango). Saem de `scripts/corpo-eclipse.mjs`, `montar-eclipse.mjs` e `folha-pintura.py eclipse`.

`personagem-almas.glb` traz três corpos no mesmo esqueleto, um por alma (`alma` 0 Fluxo, 1 Impacto, 2 Sombra); no jogo só aparece o de quem está no controle, e cada enfeite é medido nos três. Saem de `scripts/corpo-almas.mjs` e `montar-almas.mjs`.

`personagem-vael.glb` usa os mesmos 52 ossos e mais: a juba em três cordas de quatro, de cada lado a mecha da têmpora em dois ossos (`Franja`) e as que caem no peito em duas cordas de três (`Mecha` e `Cacho`), os brincos, as duas abas da frente e as três cordas da cauda do casaco, o cordão, a gravata, a corrente do cinto e as ombreiras. As abas passam por fora das pernas (`perna`, em `estopa.js`). O cabelo assenta na roupa: o modelo leva o contorno do tronco vestido (`casca`, medido no fim de `corpo-vael.mjs`) e `cabeleira.js` tira de dentro dele, dos braços e do rosto o que cair ali. O crânio é inteiro, então a aba Cabelo tem a opção Careca; a cabeça toda (`scripts/vael-rosto.mjs`) é esculpida e pintada sobre a folha da cabeça careca (`vael-careca.webp`). No lado da caveira a pele afunda e os ossos são peças próprias, com grossura: frontal com a maçã do rosto, maxila, mandíbula vazada, dez dentes e a órbita, um poço com o olho aceso no fundo. Cada marca de osso tem a posição nas duas vistas da folha, e a pintura sai exatamente dali (`pinta`, em `folha-faces.mjs`). Os slots são `cabelo` (juba), `brincos` (cones), `broche` (estrela), `colar` (corrente), `casaco` (bordado), `corrente` (pendulo) e `aneis` (runas). Saem de `scripts/corpo-vael.mjs` (corpo e roupa), `vael-rosto.mjs` (cabeça, ossos e orelhas), `vael-cabeca.mjs` (cabelo e brincos: cada mecha está medida nas cinco vistas do estudo com cabelo, `vael-cabeca.webp`, e a cor sai do mesmo lugar; só depois ela recua para fora do casaco ou assenta no peito), `montar-vael.mjs` e `folha-pintura.py vael`.

`personagem-kaelen.glb` é feito do zero pelos scripts, sobre as folhas dele. A cabeça (`scripts/kaelen-forma.mjs`) é modelada pela folha de pele clara, com e sem cabelo, e só depois pintada pela folha preta (`scripts/kaelen-tinta.py`); por baixo do cabelo o crânio é inteiro, e a aba Cabelo tem a opção Careca. O cabelo são mechas que nascem na risca e cobrem a cabeça numa superfície só, com ossos (`Cabelo`) nas que balançam. O braço de ferro (`scripts/kaelen-ferro.mjs`) e os tênis (`scripts/kaelen-tenis.mjs`) têm cada peça da folha separada, com grossura; os dedos dos dois lados têm osso, e a jaqueta amarrada na cintura balança. O corpo do Zero, feito sobre a folha dele, mora no mesmo arquivo e no mesmo esqueleto: transformar é esconder um e mostrar o outro. As cores do Zero são as da folha; só a energia acompanha a que o jogador escolheu. O Espectro (`scripts/corpo-espectro.mjs`, `espectro-armadura.mjs`, `espectro-manto.mjs` e `montar-espectro.mjs`, em `personagem-espectro.glb`) segue as cinco folhas dele: o corpo, o braço de ferro e, por cima, a túnica, o capuz e o saiote rasgado, que balança em cordas de ossos.

`personagem-sombra.glb` tem 70 ossos: os 52, doze da capa em três cordas, dois do pano da frente, as tassetas e um para cada arma (`Lanca`, na mão direita, e `Escudo`, no antebraço esquerdo). Os slots são `capuz` (manto), `ombreiras` (aro), `cinturao` (vertice), `placas` (tassetas), `tabardo` (estandarte), `saiote` (rasgado), `joelheiras` (bloco), `espada`, `escudo` e `machado` (sombra). As armas só aparecem na postura delas.

Os materiais têm nome de zona (`principal`, `junta`, `brilho`…), então dá para trocar a cor de cada zona.

O arquivo só traz a animação de guarda. Andar, correr, golpes, defesa, habilidade, arremesso, esquiva, dano, queda, levantada e vitória são calculados em `motor.js`, com as poses de `animacoes/`. `personagem-base.glb` é o arquivo original e fica porque fornece o esqueleto e essa animação.

**Letras:** Saira (textos) e Barlow Condensed (títulos), as duas com licença SIL Open Font License.

**Sons:** todos de uso livre, tirados de quatro pacotes do npm. O crédito também aparece no jogo, em Opções, na aba Som.

| Pacote | Licença | De quem |
|---|---|---|
| `@adatechnology/game-audio` | **CC BY** (o crédito é obrigatório) | “Oculus Audio Pack 01”, Oculus VR, LLC: socos, passos, roupa, vozes e rugidos, recortados e tratados |
| `@adatechnology/game-audio` | CC0 | Kenney, qubodup, rubberduck, craigsmith, felix.blume, wilhellboy, Ben Jaszczak (o revólver, da Free Firearm Sound Library), BenjaminNelan, OwlishMedia, brunoboselli, tranzfusion, lolamadeus, utsuru, JappeHallunken, Pixel-boy |
| `game-sound-effects` | CC0 | Kenney e autores do OpenGameArt e do Freesound |
| `@fastmotion/sfx` | CC0 | SFX Kit da Wyzowl |
| `@storytype/sounds-earshot` | MIT | Earshot, de Leon Lin |

Para refazer o banco, baixe os quatro e rode `node scripts/montar-sons.mjs <game-sound-effects> <sfx> <game-audio> <earshot>` (as pastas exatas estão no começo do script); depois gere o jogo e rode `medir-sons.mjs --grava`.

Modelo base: *Animated Character Base*, por J-Toastie. Confira a licença na página de origem antes de publicar o jogo.
