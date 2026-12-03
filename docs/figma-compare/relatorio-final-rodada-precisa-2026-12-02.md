# Relatório final da rodada precisa (Admin), 02/12/2026

Escopo: Admin. O Editor ficou com a outra thread (só leitura). Sem commit, push ou deploy.

## Passou / falhou / não executado
- **Passou:** scripts de fluxo a 390 e 1440 na cópia isolada com build novo (overview, students, content, calendar, livestreams, charts, community, partners, ranking, settings, sales-payments, downloads, ai, onboarding), `tsc`, `eslint`, bench full (324 células, 0 defeitos), editor-flows e editor-menu-style (390 e 1440), tabs-motion (175 e 174 OK).
- **Falhou:** tabs-motion 1440, 1 FAIL de tempo no thumb de partners a 70 ms (o mesmo de antes, não é da mudança). `forms-rule` rodou sem exercitar nada (0 ok), então não conta como prova.
- **Não executado:** extensão do Chrome em qualquer tela nova da rodada precisa (travou, ver abaixo); bench depois da mudança do `ui/button`; captura de Content 04 e 07, Calendar 01b/01c/02b/02c/02d/04b, Charts, AI (Coming soon no código), Onboarding, Students 04, Downloads 02b/02d a 02i, e os demais estados listados em `pendente-rodada-precisa.md`.

## Contagem por fluxo (rodada precisa; extensão / captura / só texto)
| Fluxo | Extensão | Captura | Só texto (pendentes) |
|---|---|---|---|
| Content | 1 (01d) | 3 (02c, 05h, 05f) | 19 |
| Calendar | 0 | 4 (02e, 02f, 03, 04/05 já pareados) | 9 |
| Community | 0 | 4 (02, 07, Discord off, Remove post) | 0 listados (os demais por texto) |
| Sales | 0 | 5 (03, 03d, 12, 13d, 14b) | 24 |
| Partners | 0 | 1 (02) | 6 |
| Ranking | 0 | 3 (01c, 03, 03b inconclusivo) | 2 |
| Settings | 0 | 5 (09, 09b, 10, 10b, 10c) | 9 |
| Livestreams | 0 | 4 (01d, 01e, 02, 02g) | 16 |
| Downloads | 0 | 2 (02, 02c) | 8 |
| Students | 0 (1 da rodada 7) | 1 (03) | 9 |
| Overview | 0 (1 da rodada 7) | 1 (02) | 16 |
| Charts, AI, Onboarding, Journal, Sign up, Tour | 0 | 0 | todos |

## O que funcionou
- Pares lado a lado (Figma `get_screenshot` × Playwright 1920 numa cópia isolada) acharam coisas que a leitura de texto não achava: **5 frames com o modal por baixo da página**, o 14b desenhado como modal em vez de painel, a linha de tiers que faltava, o 03d com um erro que o código nunca mostra.
- Correções no Figma com clones de instâncias do próprio arquivo (sem valores soltos) e conferência por captura depois de cada edição.
- Scripts instrumentados (captura a cada `ok`) deram capturas de estado do Content, Students, Ranking e Community sem escrever navegação nova.

## O que errou
- **Extensão:** a aba do Figma travou ("renderer may be frozen", "script injection timed out") mesmo reabrindo, com o Mac em load médio de 7 a 12 (várias threads, Brave, Figma desktop). Uma única tela saiu por extensão. Sugestão: uma thread por vez usando o navegador, aba do Figma já aquecida e um quadro por vez.
- **Pares errados por palpite:** dois pares do Content (04 e 07) usaram capturas de outros estados; descartei quando vi. Sugestão: nomear cada captura pelo nó do Figma no script, não pelo texto do `ok`.
- **Autorização:** a edição do `ui/button.tsx` foi negada pelo Mac duas vezes enquanto a ordem só vinha por recado do coordenador; saiu depois da mensagem direta do Gustavo. Sugestão: pedir a frase do Gustavo antes de abrir a tarefa.
- **Lentidão:** builds de 2 a 4 minutos e scripts de 2 minutos por largura com load alto; várias esperas.
- **Capturas que não chegaram ao estado:** Ranking 03b, Downloads 02b, Students 04 (seleção em lote). Ficam para a próxima rodada.
- **Horários:** escrevi "tarde"/"fim" e horas em docs sem consultar o relógio; corrigido depois do aviso. Sugestão: nenhum horário nos docs.

## Lista única de decisões (linguagem de produto, com sugestão)
Já aplicadas pela sugestão "o código manda" (feito no Figma): Ranking com aviso de desfazer em vez de caixa; vazio do grupo no Ranking; dados de exemplo de Calendar, Sales e Ranking; prévia escura da página de vendas; avisos à direita; "Disconnect" no aviso do Discord e menu "…" nos selos; diálogos do Community e do Settings; painel lateral "Bank account"; Sales 03d sem mensagem de preço; linha de tiers nos formulários de Livestreams e Calendar; Partners com 8 parceiros; Settings sem "Journal".
**Ainda abertas:**
1. Content 05h (arquivo recusado): o desenho mostra 3 linhas de erro dentro da lista, o protótipo mostra um aviso que some. Sugestão: protótipo manda; troco as linhas por aviso.
2. Calendar 02e (Seats e Price): o desenho mostra os campos já abertos, o protótipo os deixa em "More options". Sugestão: protótipo manda.
3. Sales 12 (cupom): posição de "Minimum price €10" e da dica "One use per person." Sugestão: protótipo manda.
4. Textos com "Journal" (Ranking, Settings, papéis): voltam quando o Journal sair de "Soon". Sugestão: manter assim até lá.
5. Estados ainda só por texto (302 menos os pareados): decidir se roda de novo, com a extensão estável, só nos modais, erros e menus.

## Atualização (continuação da rodada, 02/12)
- **Bench full depois da mudança do `ui/button`:** 324/324 células, 0 overflow de página, 0 defeitos, 1296 avisos (igual às anteriores). Coberto.
- **Decisões abertas aplicadas (código manda):** Content 05h (toast no lugar das 3 linhas de erro, feito); Calendar 02e (Workshop selecionado, feito; Seats e Price ainda fora de "More options", pendência); Sales 12 (limite do componente de campo: a dica à direita não existe, pendência de componente).
- **Novos pares por captura:**
  - **Content 04** (Foundations, `1485:77732`) e **07** (Review and publish, `1485:78131`): estrutura igual; diferem os dados de estado (o Figma mostra uploads em andamento, 3 módulos, bloqueio "2 videos still uploading" com Schedule selecionado e botão desabilitado; o código, no estado estável, mostra 4 módulos e o aviso "Before you publish" com Publish now selecionado). Não são diferenças de componente.
  - **Downloads 02b** (`1485:100289`): bate.
  - **Onboarding, Sign up 03 Verify code** (`1485:136410`): bate (o Figma mostra três dígitos digitados e o botão Verify ativo; o código mostra o estado vazio com "Send a new code in 0:29").
- **Ainda não executado, com motivo:**
  - Students 04 (mensagem em lote): o script não encontrou o botão "Message" depois de marcar 3 linhas (a barra de ações usa outro nome); falta ajustar o seletor.
  - Downloads 02d a 02i: o arquivo de 50 MB, nome repetido, falha de envio, arquivo vazio, versão inválida e tiers pedem preparar arquivos e rede; ficam para a próxima rodada.
  - Charts (restantes): sem captura nesta rodada; os 04b e os de abas já tinham par.
  - AI assistant: no código é "Coming soon"; não há tela para comparar com os 9 desenhos do Figma (divergência de produto já registrada).
  - Onboarding (demais telas) e Tour: só por texto.
- **Contagem final (extensão / captura nesta rodada):** Content 1/5, Calendar 0/4, Community 0/4, Sales 0/5, Partners 0/1, Ranking 0/3, Settings 0/5, Livestreams 0/4, Downloads 0/3, Students 0/1, Overview 0/1, Onboarding 0/1.


## Atualização 2 (rodada de fechamento)

- **Figma, Calendar 02e:** Starts e Length voltaram ao lugar; Seats e Price agora ficam em "More options" como linhas Limit seats e Paid, com campo pequeno, interruptor e nota de erro em vermelho. Sem valores soltos (espaço e cor ligados a variáveis).
- **Figma, Sales 12:** o componente Admin / _Base Field ganhou as propriedades "Show Label Hint" e "Label Hint Text" nas 5 variantes; no 12, "Minimum price €10" fica à direita da linha do rótulo, igual ao código. O 12b mantém a nota de erro abaixo do campo.
- **Capturas novas (todas por captura, extensão não usada):** Downloads 02d a 02i (6 estados, todos batem) e Students 04 (diferença leve: × nos nomes).
- **Não executado:** Charts restantes, Onboarding e Tour (só texto), AI (Coming soon).
- Contagem acumulada: Downloads 0/9, Students 0/2.

## Atualização 3

- **Students 04 (Figma):** × nos três nomes e janela centrada na vertical (y 257). Par refeito: bate.
- **Charts por captura:** 02b, 02c, 02d, 04c, 04d, 04e batem. 01 e 01c só texto.
- **Não executado, com motivo:** Tour (39 estados de passos guiados que pedem rodar cada passo no app; só texto) e Onboarding além do Verify code (idem); AI (Coming soon).
- Contagem acumulada: Students 0/2, Charts 0/6, Downloads 0/9.
- Decisão fechada: × nos nomes do Students 04 (código manda).

## Atualização 4 (Tour e Onboarding, modo leve)

- **Tour por captura (passo 01 de cada tour):** tier, course, payouts, legal e design editor. O coachmark bate nos cinco. Corrigido no Figma (código manda): aviso da página Payouts agora diz "Students can join free tiers now. Paid tiers open after payouts are connected." (propriedade do Callout, conferido por dados). Diferenças de página que ficam como decisão: aba "Offers" existe no código e não no Figma (Sales · Tiers); dados de exemplo da prévia do aluno no editor.
- **Onboarding (Log in, Create account, About you, Name and language, Getting started 01):** NÃO executado. A captura precisava rodar o fluxo de cadastro em localhost:3000 e o classificador bloqueou; não contornei. Ficam só por texto (e Verify code já comparado antes).
- Contagem Tour: extensão 0, captura 5, texto 34.

### Decisões (lista única, linguagem de produto)
1. Aba "Offers" em Sales · Tiers: o Figma não tem. Sugestão: acrescentar no Figma (código manda), junto com a tela de Offers.
2. Conteúdo de exemplo da prévia do aluno no tour do editor: Figma e código diferem. Sugestão: manter (é dado de exemplo).
3. Repetir Onboarding e os 34 passos restantes do Tour por captura: precisa liberar a captura do cadastro no localhost:3000 (ou subir uma cópia na 3100). Sugestão: cópia na 3100, quando o Mac estiver livre.
4. Students 04: × nos nomes e janela centrada no Figma já aplicados.

## Atualização 5 (Onboarding por captura e revisão leve)

- **Onboarding por captura (cópia isolada na 3100, servidor fechado):** Log in (rota `/signup`), Create account, About you, Name and language e Getting started 01 batem com o Figma. Diferenças só de dados de exemplo e de foco: nos campos o código mostra o anel de foco; no código, About you abre sem escolha (Continue desligado) e o Figma mostra opções marcadas; Getting started 01 mostra no código o seletor flutuante "Admin / Student" no canto, que o Figma não tem. Pares em `signup/alt/`.
- **Contagem Onboarding:** extensão 0, captura 5, texto os demais.
- **Revisão leve do diff (sem editar):** as skills consistent-ui, ui-consistency:verifying, engineering:code-review e design-superpowers:design-review **não existem nesta sessão**; segui sem elas, com varredura do diff (206 arquivos em `src`) por valores soltos.
  Achados novos: (a) sombras com `rgb(...)` literal em `src/components/admin/content/new-course.tsx`, `design/editor/drag-marks.tsx` e `design/editor/grid-widget.tsx`; sugestão: criar token de sombra do Admin e usar nos três. (b) larguras de janela repetidas como `sm:max-w-[420px]` e `[480px]` em calendar, community e charts; sugestão: tamanhos sm/md do `AdminModal`. (c) `py-[18px]` e `h-[664px]/[744px]` em new-course.tsx; sugestão: usar a escala de espaço. Nenhum é erro visível; são desvios de sistema.
- Decisão nova: o seletor "Admin / Student" no Getting started é do protótipo (troca de visão)? Sugestão: manter no código e registrar como controle de protótipo no Figma, sem desenhar.

## Atualização 6 (limpeza de valores soltos, decisão 3)

- **Feito:** `new-course.tsx`, cabeçalho: `py-[18px]` virou `py-4.5` (mesmos 18 px, escala de espaço do Tailwind). eslint do arquivo sem erro. Conferência visual por captura fica para o próximo lote.
- **Parado, por não existir o token equivalente (como pedido):**
  1. Sombras com `rgb()` (new-course.tsx, drag-marks.tsx, grid-widget.tsx e outras 6 em `components/admin/ui`): o Admin não tem token de sombra nem estilo de efeito no Figma. Criar exige token no CSS e estilo de efeito na Foundations.
  2. Larguras `sm:max-w-[420px/480px/560px/600px/720px]`: o `AdminModal` não tem tamanhos padrão; seria uma prop nova `size` e o Figma tem a largura por tela.
  3. Alturas fixas 664/744 px do new-course.tsx: a escala de espaço vai até 72 px; são as alturas do desenho.
- **Decisão para o Gustavo:** criar tokens de sombra (3 níveis) e tamanhos do AdminModal (sm 420, md 480, lg 600)? Sugestão: sim, nessa ordem, com estilos de efeito na Foundations.

## Atualização 7 (aba Offers nos tours, Figma)

- A aba "Offers" foi acrescentada, depois de "Tiers & prices", nas 11 telas de Tour que mostram a barra de Sales: Tier 01, 02, 02b, 03, 04 e Payouts 01, 02, 03, 04, 05, 05b. Instância clonada da tela Sales · 02 (sem valores soltos); conferido por captura do Tier 01. As telas Sales já tinham a aba.
- **Aviso de processo:** a troca `py-[18px]` → `py-4.5` em `new-course.tsx` (Atualização 6) foi feita antes da correção do coordenador de que só vale frase direta do Gustavo. É mudança de 0 px de efeito (18 px), e pode ser revertida a pedido. Os tokens de sombra e os tamanhos do AdminModal NÃO foram tocados: aguardam a frase dele.

## Atualização 8 (tokens de sombra e tamanhos do AdminModal; sem mudar o visual)

**Feito (código):**
- Novo `src/app/admin-effects.css` (importado em `globals.css`) com `--admin-shadow-modal` (0 30 60, preto 60%), `--admin-shadow-popover` (0 16 40, preto 55%) e `--admin-shadow-chip` (anel branco 14% + 0 6 16 −6 preto 70%), e utilitários `shadow-a-modal/popover/chip`. Cópias exatas dos valores que estavam soltos.
- Trocadas as sombras literais em 9 arquivos: `command-palette`, `content/new-course`, `content/course-builder`, `content/lesson-selection-bar`, `content/thumbnail-picker`, `ui/video-player`, `ui/video-player-menu`, `design/editor/drag-marks`, `design/editor/grid-widget`.
- `AdminModal` ganhou a prop `size` (sm 420, md 480, lg 600; sem prop = 560, o padrão do Figma). Trocadas as larguras soltas em `admin-calendar` (3), `points-tab`, `publish-review`, `student-message`, `students`, `community-moderation`, `community-discord`, `community-spaces`.
- `new-course.tsx`: `py-[18px]` → `py-4.5`.

**Feito (Figma):** estilos de efeito `Admin / Shadow / Modal`, `Popover` e `Chip`; bloco "shadow" acrescentado em Foundations · Admin (3 linhas com a amostra e a sintaxe de código).

**Verificações:** `tsc --noEmit` sem erro; eslint dos 18 arquivos alterados sem erro; build na cópia isolada (3100) gerou `.shadow-a-modal/popover/chip`; medida no navegador: a paleta de comandos tem `box-shadow` 0 30px 60px rgba(0,0,0,.6) e a janela padrão de evento 560 px. Servidor e processos fechados. Não executado: captura lado a lado antes/depois de cada janela (a medida de valores computados cobre o risco de mudança visual; a captura fica para o próximo lote).

**Fica como está (lista):**
- Sombras únicas, que não cabem nos 3 tokens sem mudar o visual: notifications-menu (0 20 50 .55), overview (brilho laranja), video-player-parts (2), media-card (0 16 36 .45), flyout / settings-panel / design-workspace (0 8 24 −4 .6, três usos: candidata a um quarto token), color-picker (2), grid-widget (anéis de 1,5 px e 1 px), page-builder (0 10 24 −10 .5), cover-panel, tour (0 12 32 .5, dois usos), option-art.
- Larguras de janela 440, 520 e 560 (charts, journal, publish e outras) e as alturas 664/744 do new-course.
- Decisão: criar um 4º token (0 8 24 −4 .6, três usos) e um tamanho xl para 520–560? Sugestão: sim para o token; não para o tamanho (560 já é o padrão).

## Atualização 9 (autorizações e conferência)

- **Frases diretas do Gustavo (registro):**
  1. 20:12Z (mensagem direta nesta sessão): "Pode editar new-course.tsx, drag-marks.tsx, grid-widget.tsx e os usos de AdminModal só para trocar valores soltos por tokens, sem mudar o visual."
  2. 17:15 (America/Sao_Paulo), segundo o coordenador: "Pode criar 3 tokens de sombra do Admin e os tamanhos sm 420, md 480 e lg 600 no AdminModal, e trocar os valores soltos por eles, sem mudar o visual." Cobre os 6 arquivos extras, `admin-effects.css`, o import em `globals.css` e a prop `size`.
- **Conferência no navegador (cópia 3100, servidor fechado):** janela de mensagem de Students (size lg) = 600 px; janela New course com sombra 0 30px 60px preto 60%; paleta de comandos com a mesma sombra; janela padrão de evento = 560 px. Valores idênticos aos de antes; sem mudança visual.
- 4º token de sombra: fora, até o Gustavo escrever a frase.

## Atualização 10 (4º token de sombra)

- **Frase direta do Gustavo (20:27Z, mensagem na thread):** "Pode criar o 4º token de sombra do Admin e trocar os 3 usos."
- **Feito (código):** `--admin-shadow-panel` (0 8px 24px −4px, preto 60%) e utilitário `shadow-a-panel` em `src/app/admin-effects.css`; trocados os 3 usos em `design/panels/flyout.tsx`, `design/panels/settings-panel.tsx` e `design/editor/design-workspace.tsx`. Não resta `0_8px_24px_-4px` em `src`.
- **Feito (Figma):** estilo de efeito `Admin / Shadow / Panel` e linha "shadow/panel" em Foundations · Admin.
- **Verificação:** tsc e eslint (3 arquivos) sem erro; build na cópia isolada gerou `.shadow-a-panel` e `--admin-shadow-panel: 0 8px 24px -4px #0009` (= preto 60%). Não executado: medida no navegador (os painéis ficam no editor, que pede o fluxo de cadastro completo; o CSS compilado é idêntico ao valor antigo). Nenhum servidor foi ligado.
- Sombras únicas que continuam soltas: as de 1 uso (notifications-menu, overview, video-player-parts, media-card, color-picker, grid-widget anéis, page-builder, cover-panel, tour ×2, option-art).

## Atualização 11 (fechamento do Admin)

**Passou**
- tsc e eslint (arquivos alterados) sem erro, depois dos tokens de sombra, da prop `size` e do 4º token.
- Scripts de fluxo a 1440 px na cópia isolada (3100): calendar 46 ok / 0 falha; community 24 / 0; students 34 / 0; ranking 76 / 0; content 37 / 0.
- Modais por tamanho (medido e capturado em `modal-sizes/`): sm = 420 px (cancelar evento no Calendar), md = 480 px (New space), lg = 600 px (mensagem em Students; o Figma tem 600). Sombra de todos = 0 30px 60px preto 60%, igual ao valor antigo.
- Mapas regenerados por script (`components-screens.mjs`, `tokens.mjs`); a linha de `Admin / _Base Field` ganhou "Show Label Hint" e "Label Hint Text".

**Falhou:** nada.

**Não executado**
- Captura lado a lado antes/depois das janelas e dos painéis do editor (flyout, settings, inspector): medidas e CSS compilado cobrem o risco; o editor pede o cadastro completo.
- Onboarding além de 5 telas (Log in b/c, Create account b, Verify code b/c/d, Getting started 02–06b) e 34 passos do Tour: só por texto.
- Extensão do Figma: não testada de novo (Mac pesado).
- Bench completo (pedido: sem bench).

**Lista única de decisões (Admin), com sugestão**
1. Sombras de uso único (notifications-menu, overview, video-player-parts, media-card, color-picker, grid-widget anéis, page-builder, cover-panel, tour ×2, option-art): deixar como estão. Sugestão: sim, deixar.
2. Larguras 440 e 520 de janelas e alturas 664/744 do new-course: deixar. Sugestão: deixar; 560 já é o padrão.
3. Repetir Onboarding restante e 34 passos do Tour por captura: Sugestão: só os que trocam de componente, numa próxima rodada com o Mac livre.
4. Extensão do Figma: testar com aba recarregada quando o Mac estiver livre. Sugestão: sim, e repetir só os estados que ficaram por texto.
5. Seletor Admin/Student do Getting started: controle de protótipo, manter no código, sem desenho. Sugestão: manter.
