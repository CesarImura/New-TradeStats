# Sales, rodada precisa

Método: captura (get_screenshot do Figma × Playwright 1920 no localhost 3100); a extensão segue sem resposta com o Figma. Pares em `sales/alt/`.

| Estado | Nó Figma | Resultado | Diferença |
|---|---|---|---|
| 03 Edit tier | `1485:116294` | **diferença leve** | o rótulo "Courses it includes" do Figma é "Courses in this tier" no código. **Corrigido** em 03, 03c e 03d (a 03b não tinha o texto). Dados de exemplo diferem (Trading Desk × Inner Circle) |
| 03d Price not valid | `2874:27985` | **inconclusivo** | a captura não chegou ao erro de preço (campo numérico descartou "abc"); falta capturar o erro com um valor como "49,99,5" |
| 12 New coupon | `1485:116433` | **diferença leve** | "Minimum price €10" fica abaixo do campo Discount no Figma e na linha do rótulo no código; "Leave empty for no limit. One use per person." é uma frase no Figma e duas no código ("Leave empty for no limit" no campo e "One use per person." solto). Aberta |
| 13d Transactions · Refund | `2874:24186` | **diferença** | o modal estava **por baixo da página** no Figma (corrigido, agora com véu e modal por cima). Ainda difere: o código tem o título "Refund €129 to Mia Sørensen?", o ×, o parágrafo "Trading Desk · monthly. Their access stays as it is until you change it in Students." e botão "Refund €129" preenchido; o Figma tem "Refund this payment?" e botão em contorno. A tabela de fundo do 13d ainda tem as linhas antigas (Jonas) |
| 14b Payouts · Invalid IBAN | `2874:25466` | **diferença (desenho errado)** | o modal estava por baixo da página (corrigido). O código abre o painel lateral "Bank account · Step 2 of 3" com Account holder (dica "Must match the name on your ID") e IBAN (dica "Payouts go out every Monday, no minimum"); o Figma tem um modal "Change bank account" com campos fora de ordem e restos de ".traderhub.io". Aberta: refazer como painel |
| 03c Edit tier · Offer only, 08c Groups · End date, 04c (Ranking) e Community 03c | `2006:77833`, `2876:174393`, `2874:43508`, `2874:38501` | **z-order corrigido** | os 5 frames (com 13d e 14b) tinham o modal e o véu por baixo da página; ordem corrigida em todos |

## Correções feitas no Figma
- Ordem de camadas (modal e véu por cima) em 13d, 14b, 08c, Community 03c e Ranking 04c; "Courses in this tier" em 03, 03c e 03d.

## Decisão 40 (aberta; sugestão: código manda)
Refazer no Figma: 13d (título com nome, ×, parágrafo, botão principal), 14b como painel "Bank account · Step 2 of 3", 12 (dicas), tabela de fundo do 13d com os dados do código; capturar o erro de preço do 03d.

## Contagem do fluxo Sales (rodada precisa)
- Por extensão: 0.
- Por captura: 5 pareados (03, 03d inconclusivo, 12, 13d, 14b) mais os 9 de abas já pareados.
- Só por texto: os demais (ver `pendente-rodada-precisa.md`).

## Decisão 40 aplicada (código manda), com captura antes e depois em `sales/alt/`
- **13d:** título "Refund €129 to Mia Sørensen?", subtítulo, parágrafo do corpo ("Trading Desk · monthly. Their access stays as it is until you change it in Students."), botão principal "Refund €129" e × no canto; a tabela de fundo agora tem as 5 transações do código (sem Jonas).
- **14b:** o modal foi trocado pelo painel lateral "Bank account · Step 2 of 3" (clone do drawer do Edit tier) com Account holder ("Must match the name on your ID") e IBAN em erro ("That IBAN isn’t valid. Check the number and try again."); sem restos de ".traderhub.io". Captura depois: `sales/alt/14b-figma-depois.png`.
- **12 e 12b:** a dica do Limit passou a "Leave empty for no limit" (a frase "One use per person." fica separada no código; a posição de "Minimum price €10" ainda difere e fica aberta).
- **03d (erro de preço):** o código **não mostra** a mensagem "Enter a price like 49.99 or 49,99." porque o campo descarta pontos e casas extras ao digitar ("49,99,5" vira 49.99) e, vazio, só desabilita o salvamento; o estado do Figma não tem equivalente. Decisão 42 (sugestão: trocar o 03d por "preço vazio, Save tier desabilitado" ou retirá-lo).
- Valores soltos: peças novas são clones de instâncias do próprio arquivo (drawer, fields, buttons) e do texto de subtítulo; nenhuma cor ou espaço novo.

## Sales 12: limite do componente
- A dica "Minimum price €10" fica abaixo do campo no Figma e na linha do rótulo (à direita) no código. O componente `Admin / _Base Field` só tem dica abaixo do campo; alinhar à direita pede uma propriedade nova no componente. Fica como pendência de componente (a dica "Leave empty for no limit" já foi alinhada).

