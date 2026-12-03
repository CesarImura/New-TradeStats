# Calendar, rodada precisa

Método: captura (get_screenshot do Figma × Playwright 1920 no localhost 3100), porque a extensão ficou sem resposta (load alto). Pares em `calendar/alt/`.

| Estado | Nó Figma | Resultado | Diferença |
|---|---|---|---|
| 02e New event · Seats and price | `2874:30055` | **diferença** | o Figma mostra os campos Seats e Price já na tela, com "Live session" marcado e erros ("Seats must be a whole number, 1 or more." e "Use a number like €49."); no código, para Workshop, a tela mostra Starts e Length e Seats e Price ficam em "More options". Aberta: **decisão** (sugestão: código manda; o Figma passa a mostrar Workshop marcado e Seats e Price dentro de "More options" aberto) |
| 02f New event · Pick tiers | `2874:30209` | **diferença (erro de desenho)** | o Figma trocou o campo "Starts" por um campo mal rotulado "Who can join · Pick tiers · none selected" com o erro; o código mostra a lista de tiers (Free community, Inner Circle, Trading Desk, 1:1 VIP, três marcados por padrão) e o erro só aparece com todos desmarcados. Aberta: refazer o estado com a lista de tiers e nenhum marcado |
| 03 Call details | `1485:101644` | **bate** (após as correções desta rodada) | lista "1 of 2", passos numerados e rótulos como no código |
| 04 Availability, 05 News | `1485:101600`, `1485:101626` | **bate** (após as correções) | dados e filtro iguais ao código |
| 03d, 01b, 01c, 01d, 02b, 02c, 02d, 04b | ver `pendente-rodada-precisa.md` | **só por texto** | — |

## Contagem do fluxo Calendar (rodada precisa)
- Por extensão: 0 (a extensão ficou sem resposta).
- Por captura: 2 novos (02e, 02f) e os já pareados antes (03, 04, 05).
- Só por texto: os demais pendentes do Calendar.

## Decisão aplicada em parte (código manda): 02e
- `2874:30055`: o Workshop passou a ser o tipo selecionado (como no código). **Ainda difere:** Seats e Price continuam na tela e não dentro de "More options" aberto; mover exige reconstruir o bloco de opções e fica registrado como pendência.

