# Tour, rodada precisa (captura, passo 01 de cada tour)

Pares em `tour/alt/` (Figma × código a 1920). Foram comparados só os primeiros passos de cada tour, porque o componente (coachmark com título, barra de passos, texto, dica e Skip) é o mesmo nos demais.

| Estado | Nó Figma | Resultado | Diferença |
|---|---|---|---|
| Tier 01 New tier | `1485:137802` | **bate** (coachmark) | a página mostra a aba "Offers" no código e não no Figma (aba da página Sales, fora do tour) |
| Course 01 New course | `1485:136633` | **bate** | iguais |
| Payouts 01 Connect payouts | `1485:138101` | **bate** (coachmark) | o aviso amarelo da página diz "Students can't buy Inner Circle until payouts are connected." no Figma e "Students can join free tiers now. Paid tiers open after payouts are connected." no código |
| Legal 01 Legal pages | `1485:138408` | **bate** | iguais |
| Design editor 01 | `1485:138995` | **bate** (coachmark) | o conteúdo de exemplo da prévia do aluno difere (dados) |

Não capturados (passos seguintes, mesmo coachmark): 34 estados, só por texto.
Contagem Tour: extensão 0; captura 5; texto 34.
