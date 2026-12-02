# Editor: Figma × código (revisão precisa, só leitura) — 02/12/2026

Figma: arquivo XWHeEdjEiY6gWmrsg0vFIZ, página Screens · Editor (286:8501). Código: worktree admin-v2 (mac-admin-v2), `/admin/kairo/design`.
Nenhum arquivo de código e nenhum nó do Figma foi editado.

## Método e contagem (66 telas: 63 do Editor + 3 do tour do editor)
| Método | Telas | Quais |
|---|---|---|
| Extensão (Figma e localhost, escala cheia) | 38 | Menu 01; Style 01b, 01c, 02; Dialogs 04; Join 03 (com 03d aberto no Figma) e Join Log in (só código); Arrange 01 (Delete no código + Figma) |
| Captura | 0 | A extensão funcionou depois de recarregar a aba do Figma |
| Texto e estrutura (Figma MCP somente leitura + `rg` no código) | 66 | todas |
| Ainda sem pareamento visual | 28 | marcadas "TXT" nos quatro arquivos |

Cada tela tem uma linha nos arquivos: `01-menu-style.md`, `02-pages-widgets.md`, `03-top-bar-canvas-dialogs.md`, `04-join-course-narrow-tour.md`.

## Diferenças e decisões (resumo; detalhe nos arquivos)
Ver o fim deste arquivo.

## Lista de diferenças
1. **Preview do aluno** (Menu 01 e todas as telas): o Figma usa um painel antigo; o código mostra o completo. "Ranking" desligado só no Figma.
2. **Style 01b Import:** no Figma é a 1ª seção do painel, com Colours/Fonts/Logo (texto laranja nos chips); no código é uma linha recolhível depois de Platform name, só Colours/Fonts. Em 01c a 01f o Figma não tem a linha.
3. **Style 02 Theme:** o código tem "Template greys · Team only" que o Figma não tem.
4. **Style 05b:** o Figma junta dois erros; o código mostra um por vez.
5. **Avisos:** o Arrange 01 bate (o app separa título e descrição); sobra o aviso de "added at the bottom of {page}" com texto diferente e o aviso "Premium now has its own Home page" que não existe no código.
6. **Join 03 (Figma):** chip "On my own" vazio e plano não selecionado com círculo laranja cheio. Campo Booking link só no código em 03.
7. **Join 03c, 03d, 03e:** textos de erro do Figma mais curtos que os do código; o quadro 03d não mostra o Cancel que a nota cita.
8. **Join 01c:** quadro da Northline cita "Kairo FX".
9. **Dialogs 04:** datas sem ano no código.
9d. **Top bar 04:** Figma conta as mudanças ("your 2 changes"); o código não. **Top bar 06:** o código tem 2ª frase e botão "Save as template" que o Figma não tem.
9a. **Pages 01c Search:** Figma 3 resultados com negrito e categoria; código 7 resultados, sem negrito.
9c. **Pages 03:** o código tem "Widget look" (Advanced) que o Figma não desenha.
9b. **Style 06 Search:** rótulo "Pulse variation" (Figma) × "Pulse theme" (código) e ordem dos resultados.
10. **Dialogs 05:** o código tem a variante sem rascunho ("Publish to make it live.") que o Figma não desenha. Dialogs 02, 03 e 06 batem.
11. **Join 01b (split):** o código não mostra placeholder na metade da imagem; "Reset this screen" em ordem e ícone diferentes.
12. **Top bar 07 / Join 03f:** link sem https mostra no código também o chip e a faixa "Publish failed" (o Figma só o aviso), e o chip não some ao corrigir.
13. **Course 01b:** legenda "Hidden" e "Always shown" no Figma; risco + tracejado e legendas fixas no código.
14. **Dialogs 08 (All pages):** barra, rótulos e pílula de zoom diferentes (detalhe no arquivo 03). Dialogs 07 bate.
15. Join 03b a 03e e 01/02: o preview do editor bloqueia cliques de propósito, então esses estados (cartão recusado, banco, cupom) só se veem na página pública; ficam só por texto.

## Limitações
Sem comparação visual de 57 telas (espaçamento, cor, ícone à direita e laranja só no selecionado nas demais).

## Estado e retomada (02/12, pausa por carga do Mac)
- Extensão parada; aba do Figma fechada, fica só 1 aba do localhost.
- Ao voltar: conferir `uptime` (só seguir abaixo de 4), lotes de no máximo 5 telas, uma aba do Figma e uma do localhost, pausa entre lotes.
- Lotes 1 a 6 feitos (Course 01b, Canvas 01, Dialogs 01) (inclui Dialogs 02, 03, 05, 06) (Style 03 a 06; Pages 01, 01c, 01d, 02, 03; Top bar 01, 03, 04, 05, 06; Canvas 02, 03). Próximo: Style 07, Pages 01b, Top bar 07 e 08 (booking link), Canvas 01 e 04, Pages panel; Top bar; Canvas; Dialogs 05 a 07; Join 01b a 02e; Course 01b; Narrow screen.
- Pendente de decisão: itens 1 a 9 da lista acima.

- Dica de método: a extensão só captura a aba em primeiro plano (aba em segundo plano vem com tamanho 0). Trabalhar uma aba por vez: abrir o Figma, capturar, fechar; abrir o localhost.

- Efeito colateral na demo: ao simular publicação e restore no localhost, o rascunho do Kairo foi publicado e restaurado (desfeito com ⌘Z). Se quiser o estado original, Reset the community pelo demo settings.


## Edições feitas no Figma do Editor (02/12, só Figma, seguindo o código)
Autorização do Gustavo (21h51) e regra "o código manda". Nenhum arquivo de código foi alterado. A variável `font/family/primary` do Admin voltou a "Helvetica Neue" (troca por Inter só durante cada edição, restaurada em `finally`).
| Nó | O que mudou |
|---|---|
| Top bar 04 (1222:25026) | "We couldn’t publish your changes." (sem a contagem) |
| Top bar 06 (2876:178170) | Segunda frase "Northline Trading only. The Terminal template didn’t change." e botão "Save as template" no aviso (Toast, Show Action); aviso reposicionado para caber no quadro |
| Top bar 07 (2876:178320) | Chip "Publish failed" (Danger) + faixa "We couldn’t publish your changes… Try again" (clone da 04); "Layout for" à esquerda |
| Style 01b, 01d, 01e | Dica "Colours and fonts"; chip Logo escondido; texto de sucesso do código |
| Style 06 (1454:36867) | "Pulse theme" e ordem Font pair, Heading weight |
| Pages 01c (1413:23391) | 7 resultados com os nomes do código e "7 widgets match “cal”" |
| Pages 03 (74:3146) | Campo "Widget look" (Instrument, Soft, Editorial) na seção Advanced (fica abaixo da dobra do inspector, como no código com rolagem) |
| Arrange 01 (2880:47437) | "Schedule added at the bottom of Home" + "⌘Z undoes it."; removido o aviso "Premium now has its own Home page" |
| Dialogs 01, 04 a 07 | Datas sem o ano |
| Dialogs 08 (2876:188482) | Barra com "← Design" e "All pages" no centro; sem seletor de página, ícones de tela nem os controles do centro |
| Join 01b (133:9624) | Sem ícone e legenda no placeholder da imagem |
| Join 01c | "Ask Northline Trading to send you a new one." |
| Join 03 a 03f | Chip "On my own" legível (texto na cor do fundo); plano não selecionado com rádio vazio; campo Booking link também em 03, 03c, 03d, 03e (link com "northline"); 03c, 03d, 03e com os textos do código |
| Course 01b (2876:184556) | Legendas do código; "Your coach" riscado e com borda tracejada |

## Ainda não feito no Figma (pendente, para decisão ou outra rodada)
- **Preview do aluno** (todas as telas): refazer exige captura do código (html-to-design); o Figma segue com o painel antigo.
- **Style 01b a 01f:** posição da importação (recolhível depois de Platform name, com "Fewer options") e a linha "Import from your website" que falta em 01c e 01f.
- **Style 02:** seção "Template greys · Team only".
- **Style 05b:** código mostra o problema do tamanho no lugar do "Upload failed" (confirmar no código se mostra os dois).
- **Join 03d:** botão Cancel (o resumo do checkout está dentro de uma instância da página pública; exige desanexar o shell só nesse quadro; decisão do Gustavo).
- **Join 01b:** ordem e ícone de "Reset this screen". **Dialogs 08:** ícone e etiqueta "Widgets" nos rótulos, posição do zoom e da dica; rótulo "All pages" fica centrado (o código o põe à esquerda).
- **Dialogs 05:** variante sem rascunho. **Notas de design** dos quadros alterados não foram atualizadas.
- Nota: a cor "laranja" nos chips de importação não se confirmou nas variáveis (texto usa color/text/primary); retirado da lista de diferenças.


## Segunda rodada de edições no Figma (02/12, seguindo o código)
| Nó | O que mudou |
|---|---|
| Join 03d (2876:181516) | Botão "Cancel" abaixo de "Confirm in my bank app". Para isso o shell da página pública foi desanexado só neste quadro (Public / Shell e Body); o resto das telas Join segue ligado ao componente |
| Style 05b (1454:37536) | Linha de progresso "Upload failed · 40%" escondida: só a mensagem de tamanho, como no código |
| Style 01b, 01d, 01e | A seção "Import from your website" foi para baixo de "Your platform" (como no código; o título da seção segue como no Figma, sem o "Fewer options") |
| Style 02 (1438:23356) | Bloco "Template greys · Team only" (Light/Dark, Greys follow Brand/Exact/Grey, texto, Page #050505 e Cards #0E0E10) feito a partir de campos já existentes; fica abaixo da dobra do painel (o código rola) |

Auditoria de valores soltos: os elementos novos ou editados não têm preenchimento sem variável (0). Os soltos que aparecem nos quadros são antigos: ilustrações dos cartões de tema, amostras de cor (dados) e a captura do Dialogs 08 (exceção de canvas).

## O que ainda fica de fora e por quê
- **Preview do aluno** (todas as telas do Editor): o Figma mostra a biblioteca de widgets com dados da Northline (Foundations, contagem, anel de risco) e o código mostra o painel da Kairo (semana, Discipline, Ranking, Journal). Refazer em Figma nativo são mais de 12 widgets com centenas de nós; capturar o código traria valores soltos. Proposta: manter o preview do Figma como ilustração (dados são fictícios) e registrar como decisão; ou autorizar a captura do localhost como quadro de referência.
- **Style 01c e 01f:** falta a linha recolhida "Import from your website" depois de Platform name; não existe componente de "Fewer options" no Figma (precisaria criar). **Style 01b/01d/01e:** título da seção em vez do rótulo recolhível.
- **Join 01b:** ordem e ícone de "Reset this screen" (fica dentro do inspector ligado a componente).
- **Dialogs 08:** ícone e etiqueta "Widgets" nos rótulos, pílula de zoom e dica; "All pages" está centrado (o código o põe junto de "← Design").
- **Dialogs 05:** variante sem rascunho. **Notas de design** dos quadros alterados e **mapas** (`docs/maps`) não foram regenerados nesta rodada.


## Terceira rodada no Figma (02/12, seguindo o código; só Figma e docs)
| Nó | O que mudou |
|---|---|
| Componente novo `Admin / Disclosure` (3036:3366) + `Admin / _Base Disclosure` (3036:3181), Editor · 02 Controls | Chevron + rótulo (More options / Fewer options), Open Off/On × State Default/Hover (hover ON_HOVER, Dissolve, Ease Out, 0,3 s); texto com o estilo Admin/Caption Medium, cor ligada a color/text/secondary e color/text/primary, espaço ligado a space/4. Espelha `More` de `fields/controls.tsx` |
| Style 01c e 01f | Linha recolhida "Import from your website" depois de Platform name (instância do componente) |
| Style 01b, 01d, 01e | "Fewer options" (aberto) antes dos campos de importação; título da seção escondido |
| Dialogs 05b (3036:17077, novo, depois do 08) | Restore sem rascunho aberto: "Version restored as a draft / Publish to make it live." + Undo; nota própria |
| Dialogs 08 | Barra desanexada só neste quadro: "← Design  All pages" à esquerda, sem controles no centro; pílula de zoom e dica na mesma linha, como no código |
| Join 01b | "Reset this screen" abaixo da linha Theme e sem o ícone "+" |
| Notas de design (18 quadros) | Reescritas, cada uma com os arquivos do código |
| Mapa de componentes do Editor (1992:3114) | Linha 10 "Disclosure · 4 var · 5 usos" |
| docs/maps | `figma-components.tsv` e `figma-screens.tsv` ganharam as linhas novas; `components.md` e `screens.md` regerados por `scripts/maps/components-screens.mjs`; linha no CHANGELOG |

### Ainda de fora
- **Preview do aluno:** Gustavo decide (coordenação levou ao Gustavo).
- **Dialogs 08:** ícone e etiqueta "Widgets" nos rótulos das páginas, ícone do botão de zoom (Fit × ⤢).
- **Style 01b/01d/01e:** a linha fica numa seção própria com divisória (no código é o mesmo bloco, com borda à esquerda).
- **Código ↔ Figma:** o `More` do código ainda não cita `Figma 'Editor · 02 Controls'`; por isso o `components.md` mostra Disclosure como "pendente" (precisa de uma frase do Gustavo para editar o comentário).
- **Chips de importação (Choice chip):** o texto aparece laranja no Figma (ativo) e claro no código; ajuste no componente `Admin / Choice chip` afeta outros fluxos, fica para decisão.
- Telas Join e Narrow screen sem pareamento visual (texto apenas).


## Quarta rodada (02/12): preview do aluno e Choice chip
- **Preview do aluno:** quadro de referência `Reference · Menu · 01 Main · Student home (code)` (3040:48518) ao lado do Menu 01 (x 4160, y 140, 1440 × 1761), com a captura do código (Playwright, contexto limpo, `localhost:3000/c/kairo`, 1440 px, página inteira, 02/12/2026) e nota própria. A captura mostra o tema Pulse do Kairo e o seletor Admin/Student do protótipo; a ilustração do Menu 01 segue com os dados e o tema da Northline (Terminal). O quadro é imagem: não entra nas contas de valores soltos (é referência, como o Dialogs 08).
- **Choice chip (decisão 5):** a variável do texto é `color/text/primary` (branco 96%) nas 4 variantes e no _Base; o laranja visto na captura reduzida era a borda. Nenhum ajuste no componente; nenhum fluxo afetado.
- **Estado da demo no Chrome do Gustavo:** durante os testes do localhost apaguei o widget "Up next" e depois o recoloquei (Countdown, no fim da página) e usei Fill gaps; o layout da Home do Kairo ficou diferente do original. Um Reset to the original design com "layout" troca o tema para Pulse (o original do protótipo), e foi desfeito com ⌘Z. Para voltar ao estado de fábrica: apagar as chaves `proto:*:kairo` do localStorage ou usar o reset da demo nas configurações.
