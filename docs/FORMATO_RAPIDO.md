# Formato rápido (experimental)

**Status:** experimental, só offline (duelo contra a IA). Recordes separados dos oficiais. Não existe no
multiplayer online nem nos recordes oficiais do servidor. As regras e os efeitos das 150 cartas não mudam.

## Por que existe

A diretriz de reformulação pedia um formato rápido **só se os testes mostrassem que o oficial é lento**. A medição
foi feita com `scripts/duel-metrics.mjs` (IA × IA, motor oficial, baralhos oficiais, assentos e pares de
baralhos alternados). Critério adotado nesta etapa: o oficial é considerado lento se a maioria dos duelos
simulados termina por **falta de cartas para comprar** em vez de PV a zero. Isso mostra que o duelo se arrasta até o
fim do baralho.

Resultado em 2026-12-16: no formato oficial, **65% dos duelos (IA normal) e 96% (IA difícil)** terminaram por
compra impossível, com mediana de 72 turnos (36 de cada jogador). Por isso o formato rápido foi criado.

## O que muda

| Item | Oficial (Supremo) | Rápido (experimental) |
|---|---|---|
| PV iniciais | 8000 | **4000** |
| Tamanho do baralho | 40–60 | **exatamente 30** |
| Supremas | permitidas (1 cópia, até 3 distintas) | iguais ao Supremo |
| Regras, efeitos e atributos das cartas | oficiais | **iguais** (nenhuma carta muda) |
| Recordes | oficiais (offline e online) | **separados** (`offline_rapido`, só neste aparelho) |
| Online | sim | não |

Baralhos oficiais do rápido (`Roger • Rápido`, `Alfredo • Rápido`, `Carlão • Rápido`) são derivados dos oficiais
de 40 cartas por regra fixa (`shared/quick-decks.js`): enquanto houver mais de 30 cartas, retira 1 cópia da carta com
mais cópias, preferindo cartas que não são do personagem principal e nunca retirando a última cópia de uma Suprema.
Os baralhos oficiais de 40 cartas continuam iguais.

## Medições (IA × IA)

Comandos: `node scripts/duel-metrics.mjs 60 normal supremo`, `... 60 normal rapido`, `... 24 dificil supremo`,
`... 24 dificil rapido`. Valores copiados da saída.

| Métrica | Oficial · IA normal (60) | Rápido · IA normal (60) | Oficial · IA difícil (24) | Rápido · IA difícil (24) |
|---|---|---|---|---|
| Turnos por duelo — mediana | 72 | **29** | 72 | **40** |
| Turnos — 10% mais curtos / 10% mais longos | 43 / 72 | 10 / 52 | 68 / 72 | 14 / 52 |
| Turnos — média | 63,6 | 29,3 | 70,6 | 35,9 |
| Fim por PV a zero | 21 (35%) | **49 (82%)** | 1 (4%) | **16 (67%)** |
| Fim por compra impossível | 39 (65%) | 11 (18%) | 23 (96%) | 8 (33%) |
| Turnos sem ação | 3,4% | 4,4% | 17,3% | 16,1% |
| Combos por duelo | 11,45 | 5,45 | 13,46 | 4,13 |
| Ascensões por duelo | 0,95 | 1,40 | 1,04 | 0,96 |
| Ativações por duelo | 15,2 | 7,9 | 18,9 | 8,0 |
| Ataques por duelo | 16,3 | 9,4 | 11,5 | 9,0 |

Definições (iguais na simulação e na telemetria do cliente, `shared/metrics.js`): *turno sem ação* é um turno em que
o jogador ativo não invocou, posicionou, ativou, atacou nem mudou posição; *combo* é um turno com 3 ou mais dessas
ações, sendo ao menos 1 ativação.

## Limites desta medição

- É IA contra IA. **Não mede o tempo de pessoas.** A duração real só aparece na telemetria local do cliente
  (*Recordes → Métricas dos seus duelos*), que fica no aparelho e nunca é enviada. Nenhum teste com jogadores
  humanos foi feito.
- O rápido tem duelos muito curtos: 10% terminaram em até 10 turnos (IA normal) ou 14 turnos (IA difícil). Isso pode
  indicar que 4000 PV deixa o duelo sujeito a poucos golpes; vale observar nos testes com pessoas.
- Menos turnos também significam menos combos e ativações por duelo. O rápido troca profundidade por ritmo.
- Os 17% de turnos sem ação da IA difícil são da própria IA (ela passa mais turnos se preparando) e aparecem nos
  dois formatos.
