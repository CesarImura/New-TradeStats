# Captura visual lado a lado, lote da rodada 8 (02/12/2026)

Figma: `get_screenshot` do nó (1000 px). Código: Playwright a 1920×1080 na cópia isolada (porta 3100), percorrendo as abas de cada fluxo. Os pares estão em `docs/figma-compare/<fluxo>/NN-lado-a-lado.png` (Figma à esquerda, código à direita); as capturas do código de todas as abas estão em `cod-*.png`.

Alcance: o que se consegue pegar por rota e aba (as telas "base" de cada aba). Modais, erros e menus continuam cobertos pelos scripts de fluxo, pela leitura de texto (`texto-2026-12-02.md`) e pelos 34 estados pareados pela extensão. Não fiz a captura estado a estado dos ~350 restantes.

| Fluxo | Tela do Figma | Código | Resultado | Diferença |
|---|---|---|---|---|
| Calendar | 04 Availability `1485:101600` | aba Availability | **diferença (dados)** | Figma: Wed ligado 11:00–12:00 e Fri 10:00–11:00 · 13:00–15:00; código: Wed desligado, Fri 13:00–15:00; linha "Next free times" diferente. Subtítulo corrigido para "9 events" |
| Calendar | 05 News `1485:101626` | aba News | **diferença (dados)** | Figma mostra "Actual" (0.2%, 221K) e filtro "High"; código sem Actual e filtro "All". Subtítulo corrigido |
| Livestreams | 01 Coming up `1485:102135` | aba Coming up | **bate** | — |
| Charts | 05 Settings `1485:102787` | aba Settings | **bate** | — |
| Community | 01 Announcements `1485:103067` | aba Announcements | **bate** | — |
| Community | 03 Spaces & rules `1485:103101` | aba Spaces & rules | **bate** | posts de #trade-ideas 486 × 488 |
| Community | 04 Discord `1485:103118` | aba Discord | **diferença** | o código tem o link "Disconnect" ao lado de "Review"; o Figma não. Aberta |
| Community | 05 Moderation `1620:67674` | aba Moderation | **bate** | — |
| Sales | 01 Overview `1485:116217` | aba Overview | **bate** | no Figma o gráfico mostra o tooltip (estado de hover) |
| Sales | 02 Tiers & prices `1485:116245` | aba Tiers & prices | **bate** | — |
| Sales | 04 Offers `1876:71176` | aba Offers | **diferença (dados)** | tabela de links: 4 linhas no Figma, 6 no código; "8 opened" × "12 opened" |
| Sales | 08 Groups `1485:116344` | aba Groups | **diferença (dados)** | 2 grupos no Figma, 3 no código (Futures B); membros 18/24 × 6/12 |
| Sales | 09 Access `1485:116364` | aba Access | **diferença (dados)** | linhas e bloqueios diferentes (Live trade breakdowns e Risk lab no código; Futures A to Z no Figma) |
| Sales | 10 Sales page `1485:116388` | aba Sales page | **diferença (visual)** | a prévia da página é clara no Figma e escura (navy) no código; mesma lista de blocos |
| Sales | 11 Coupons `1485:116413` | aba Coupons | **bate** | — |
| Sales | 13 Transactions `1485:116455` | aba Transactions | **diferença (dados)** | 6 linhas (Lena, Alex, Jonas, Mia, Tom, Priya) no Figma, 5 (Mia, Alex, Tom, Sara, Elena) no código |
| Sales | 14 Payouts `1485:116484` | aba Payouts | **bate** | — |
| Partners | 01 Deals `1485:117919` | aba Deals | **bate** | — |
| Partners | 03 Affiliate program `1485:117955` | aba Affiliate program | **bate** | "of 189 members" × "of 199 members"; botão Save desabilitado no código (estado) |
| Ranking | 02 Competitions `1485:118322` | aba Competitions | **diferença (dados)** | "Starts in 8 days" × "3 days" (relógio do protótipo); a competição encerrada usa "Journal entries" no Figma e "Lessons finished" no código (Journal é "Soon") |
| Ranking | 04 Points & badges `1485:118364` | aba Points & badges | **diferença** | Figma: ação "Log a trade in the journal" e selo "First 10 trades · Logged 10 journal entries"; código: "Pass a lesson quiz" e "First 10 lessons · Finished 10 lessons"; o código tem o menu "…" em cada selo. **Corrigidos os textos** em 04 a 04e e "Journal entries" → "Lessons finished" nos cartões e no formulário de competição; o menu do selo continua aberto |

Total: 21 pares; 11 batem e 10 têm diferença (7 de dados de exemplo, 2 de componente, 1 visual). Já corrigido: subtítulo de Calendar 04 e 05 e os textos de Ranking 02 a 04e.

Diferenças abertas, sugestão em cada uma:
1. Dados de exemplo (Calendar 04/05, Sales 04/08/09/13, Ranking 02): **o Figma segue o código numa rodada só de dados**; os dados são fictícios nos dois lados e não alteram a estrutura.
2. Community 04: adicionar "Disconnect" ao lado de "Review" no Figma (o Callout hoje tem uma ação só).
3. Sales 10: o Figma mostra a prévia clara e o código escura; **decidir** qual é o padrão do Hero (sugestão: escuro, como o código).
