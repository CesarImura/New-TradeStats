# Changelog de organização (Figma, mapas e nomes)

Uma linha por mudança de nome, lugar ou estrutura. Mais recente em cima. Mudanças de produto ficam no vault (Updates).

- 02/12/2026 (rodada 9): linha de tiers (4 caixas) em Livestreams 02g e Calendar 02f; Livestreams 01d com 1 gravação; Settings 09/09b/10/10c sem Journal e com o diálogo Remove do código; Partners 02 com 8 parceiros.

- 02/12/2026 (rodada 9): `Sales · 03d Edit tier · Price not valid` (2874:27985) renomeado para `Price empty` e redesenhado (preço vazio, Save tier desabilitado); Sales 13d e 14b refeitos como no código (14b é painel lateral).

- 02/12/2026 (rodada 9): ordem de camadas (modal e véu por cima) em Sales 13d, 14b, 08c, Community 03c e Ranking 04c; Community 03b com os campos do código; Sales Edit tier com "Courses in this tier".

- 02/12/2026 (rodada 9): Community: diálogos Disconnect Discord e Remove post com × e corpo, botão principal preenchido; 03b/07 com modal e véu por cima da página. Content 01d: menu do curso sem Publish now e Delete.

- 02/12/2026 (rodada 9): componente `Admin / _Base Callout` com `Show Secondary Action` (Community 04 usa); Sales 10 com prévia escura nativa; linhas de Sales 04, 08, 09 e 13 iguais ao código.

- 02/12/2026 (rodada 8): toasts do Content 06e e do Ranking 02c/04d no canto inferior direito; menu "…" nos selos do Ranking 04 a 04d; Calendar 04 e 05 e Ranking 02 com os dados do código.

- 02/12/2026 (rodada 7): Ranking 02c e 04d com toast em vez de caixa; Partners 01d/01f com dica do Deal; textos de Calendar, Ranking, Sales, Students e Content alinhados ao código.

- 02/12/2026 (rodada 6): 24 textos do Figma (Content, Calendar, Charts, Community, Editor, Sign up e Tour) alinhados ao código; lista em `docs/figma-compare/texto-2026-12-02.md`.

## 02/12/2026: Figma, Editor (telas novas, mapas atualizados)

Lidas do Figma (página Screens · Editor, `286:8501`, e a tela do tour no Admin). `figma-screens.tsv` +30 linhas (398 telas), `figma-flow-maps.json` (E01, E02, E04, E05 e nova E06) e `screens.md` regenerados por `scripts/maps/components-screens.mjs` (agora com a seção E06). `components.md` e `tokens.md` regenerados; `figma-components.tsv` não mudou (depende do export pelo plugin, não rodado).

| Nó | Mudança |
|---|---|
| Join `2876:181137`, `181203`, `181269`, `181335`, `181401`, `181467`, `181516`, `181565`, `181614` | novos: 01c convite expirado, 02b a 02e (já na lista, código errado, código expirado, novo código), 03c a 03f (cartão recusado, banco pede confirmação, cupom inexistente, link sem https) |
| Dialogs `2876:40768`, `40920`, `41072`, `41224`, `2876:188482` | novos: 04 com versões, 05 versão restaurada, 06 já é a atual, 07 falha ao restaurar, 08 All pages |
| Top bar `2876:178170`, `178320`, `178470` | novos: 06 Published, 07 link sem https, 08 link não salvo |
| Menu `2879:44469`, `2879:44652`, `2879:44835` | novos: 01b nova página, 01c opções da página, 01d nome apagado |
| Style `2876:185281`, `185471`, `185661` | novos: 01d importação sem leitura, 01e nada para importar, 01f logo com falha de envio |
| Arrange `2880:47437` | novo: 01 Toasts |
| Narrow screen `2880:47596`, `2880:47651` | novos: 01 Notice, 02 Notice · Phone |
| Editor · 06 Course `2876:184158` | seção nova: 00 Flow map `2876:184159`, 01 Course page `2876:184192`, 01b Section hidden `2876:184556` |
| Admin `2877:191955` | novo: Tour · Course · 04d Open your course (a lacuna "open-course sem tela" saiu de `screens.md`) |

Código: comentários `Figma '<tela>'` em `fields/pages-field.tsx`, `editor/narrow-screen-notice.tsx` e `editor/use-arrange.ts`. Os widgets "Next unlock" e "Last unlock" ficam como estão (decisão do Gustavo: liberação semanal de aulas).

## 01/12/2026: Figma, Onboarding, Calendar, Community, Ranking, Settings e Sales (paridade com o código)

Seções 07 Calendar (`1485:101430`, 12.000 px), 10 Community (6.800), 12 Sales & payments (8.702), 14 Ranking (8.520, +3.340 px; Settings desceu o mesmo tanto) e 15 Settings (5.000) cresceram; ids iguais. "Courses it unlocks" → "Courses it includes" na Sales.

| Nó | Mudança |
|---|---|
| Onboarding `2872:154870`, `154889`, `154908`, `154927`, `154963`, `154999`, `156089`, `156150`, `156217` | novos: 01b/01c Log in, 02b Create account, 03b/03c/03d Verify code, Help 01b e 02b, Go live 01c |
| Calendar `2872:157731`, `157855`, `157979`, `158137`, `158295`, `2874:30055`, `30209`, `2872:158453`, `2874:31325`, `31502`, `2872:158618` | novos: 01f, 01g, 02b a 02f, 03b a 03d, 04b |
| Community `2872:161766`, `161944`, `162122`, `2874:38444`, `38501`, `2872:162300`, `162433`, `2874:38558` | novos: 02b a 02d, 03b, 03c, 04c, 05b, 05c |
| Ranking `2873:164908`, `165017`, `165126`, `165230`, `2874:43508`, `43590`, `43672`, `43754` | novos: 01c, 02c, 03b, 03c, 04b a 04e |
| Settings `2873:166898`, `167184`, `167394`, `167561` | novos: 05b Imprint, 09b Remove, 10b, 10c |
| Sales `2874:27985`, `2874:23423`, `2874:24186`, `2876:175115`, `2874:25466`, `2876:174393` | novos: 03d, 12b, 13d, 13e, 14b, 08c |
| `1485:137951` | Tour · Tier · 03: "What it unlocks" → "What it includes" |

Pendências de um lado só: telas do aluno (Report, "Ranking isn't available", cadeado), card "Trade reviews · Soon" da página pública, Onboarding sem conferência com o código, Sales sem entrada em `figma-flow-maps.json`.

## 01/12/2026: Figma, Downloads, Partners e AI assistant (paridade com o código)

Seção 06 Downloads (`1485:100231`) cresceu 5.320 px, 13 Partners (`1485:117918`) 6.638 px e 11 AI assistant (`1485:115708`) 3.360 px; as seções abaixo de cada uma desceram o mesmo tanto (ids iguais).

| Nó | Mudança |
|---|---|
| `1096:2363` Admin / _Base Logo | wordmark "Traderhub" → "TradeHub" (vale para todas as telas) |
| `1485:100289` 02b, `2148:95389` 02e | "Completed" → "Ready to upload"; 02c e 02d com o texto de erro novo do código |
| `1485:100232` Downloads 01 | MT5 breakout indicator com "Trading Desk and up" |
| `2864:114229` 02g, `2864:114637` 02h, `2864:115045` 02i | novos: arquivo vazio, versão inválida, Pick tiers sem tier |
| `2865:2` 01d, `2866:123945` 01e, `2866:124035` 01f, `2866:124125` 01g | novos: Add my own link (vazio, erros, falha ao salvar) e editar oferta do catálogo |
| `2865:454` 02b, `2865:567` 03c | novos: busca sem resultado no catálogo e comissão inválida; catálogo mostra a comissão e sem ⌘K |
| `2869:119449` 02c, `2869:119557` 02d (AI) | novos: toast de arquivo recusado e de arquivo adicionado (linha "Learning…") |
| AI assistant 01 a 05 | subtítulo sem "24/7"; contador da aba Questions 0 em 02b |
| Botões das 3 seções | ícone à direita (33 botões) |

11 telas novas. Flow maps das três seções e `figma-flow-maps.json` atualizados; `figma-screens.tsv` e `screens.md` regenerados.

## 01/12/2026: Figma, Livestreams (paridade com o código)

Seção `1485:102134` (página `1466:2`): y 105555, altura 10222; as seções 09 a 15 desceram 6.812 px (ids iguais).

| Nó | Mudança |
|---|---|
| `1485:102135` 01 Coming up | contador "In 29 h 7 min", Recordings 1, lista com os dados do código (NY open, live trading no bloco Next) |
| `2851:9211` 01c, `2851:9229` 01d, `2851:9343` 01e | novos: nada no ar, Recordings (Weekly market review), menu da linha |
| `2851:9514` 02b, `2851:9733` 02c, `2851:9952` 02d, `2851:10171` 02e, `2851:10390` 02f | novos: erros, conflito, falha ao salvar, Add to a course, edição |
| `2851:10609` 03b, `2851:10679` 03c, `2851:10749` 03d | novos: checando, OBS conectado, erro do OBS |
| `1485:102219` 04 Studio · Live, `2851:10819` 04b | título do estúdio "NY open, live trading"; novo: End this livestream? |
| `2851:10957` 05c, `2851:11046` 05d, `2851:11135` 05e | novos: gravação pronta, falha na gravação, sem cursos |
| `1987:77934` 00 Flow map | grupos 01 a 05 com os estados b a f; Stage labels e notas nas telas |

15 telas novas (01c-e, 02b-f, 03b-d, 04b, 05c-e). `figma-screens.tsv` não guarda posição, só seção, id e nome; `screens.md` regenerado.

## 01/12/2026: Figma, Overview (paridade com o código)

| Nó | Mudança |
|---|---|
| `2845:113854` Overview · 03d Search (⌘K) · No results | novo estado (OV-S4) |
| `2845:115608` Overview · 03e Search (⌘K) · Payments | novo estado (OV-S2) |
| `2845:117362` Overview · 03f Search (⌘K) · Settings | novo estado (OV-S3) |
| `2845:120187` Overview · 01i Normal week · Remind failed | novo estado (OV-L9/B3) |
| `2845:121901` Overview · 01j Normal week · Live now | novo estado (OV-L4/L5); `2043:82859` 01h entra no registro de telas |
| Admin / Empty state · Compact (`1351:2783`) | nova prop Show Action (botão Secondary opcional; usado no banner Next live vazio, Overview 01b) |
| Overview 01, 01b, 01f, 01h, 02, 02b, 02c, 03, 03b, 03c | banner pela agenda, Lessons finished como 4º KPI, sem Journal (KPI, sino, Needs you today, busca), 7 itens com pagamentos primeiro, 3 ofertas na busca; a seção cresceu 3.700 px e as seções 03 a 15 desceram 3.700 px (ids iguais) |

## 01/12/2026: Students no Figma (paridade com o código da Fase 2)

| Nó | Mudança |
|---|---|
| Students · 01, 01b, 01c, 01d, 02, 02b a 02f, 03, 03b, 04 (fundos com a lista) | Hugo Martin (convidado) com “—” em Courses; Alex Moreau com Inner Circle e No group; KPI “Payments that need you” igual ao código |
| `2840:109153` Students · 02g Profile · Invited (+ nota) | novo estado: aluno convidado, aviso amarelo, progresso 8%, Review de convite |
| `2840:109495` Students · 03c Import or invite · Done (+ nota) | novo estado: passo 3, importação concluída |
| `2840:108835` Students · 04b Message · Not joined yet (+ nota) | novo estado: convidado entre os destinatários, notificações desligadas, vai por e-mail |
| Students · 02 e 02c (Alex) | Tier Inner Circle €49/mo, No group, Paid so far €245, “Payment failed · next retry tonight”, Activity “Payment of €49 failed” e “Joined Inner Circle” (sem “Joined Futures A”) |
| Admin · 03 Students | seção cresceu para 11.972 px; seções 04 a 15 desceram 1.732 px (nenhum id mudou) |

## 02/12/2026: join-course-flow.mjs em tela estreita

- scripts/join-course-flow.mjs: o passo 5 (Course no editor) é pulado com a linha "SKIP pulado em tela estreita…" quando a largura é menor que 768 px, porque o aviso de tela estreita esconde o botão "Open the editor anyway" (max-md:hidden em narrow-screen-notice.tsx, não editado). De 768 px para cima o passo roda como antes. Só script, nada de produto.

## 02/12/2026: notifications-settings.mjs, espera do carregamento

- scripts/notifications-settings.mjs:57: `waitForTimeout(3000)` antes de contar os 10 switches da plataforma nova → `getByRole('switch').first().waitFor()`. A contagem (10) não mudou; a falha anterior foi corrida com o servidor recompilando. Só script, nada de produto.

## 02/12/2026: "anytime" em tudo (só código, Figma pendente)

Decisão D5. Trocados: lib/data/sales-page.ts:66 "Cancel any time." → "Cancel anytime." (FAQ e bloco "Pick your plan" da página de vendas); public/checkout.tsx:325 "VAT included. Cancel any time." → "Cancel anytime."; student/profile.tsx:219 "turn it off here any time." → "anytime." e :278 "you can come back any time." → "anytime."; admin/design/editor/switch-look.tsx:51 "bring it back at any time." → "bring it back anytime."; docs/notificacoes-pesquisa (exemplo de texto).
Mantidos: "any time of day" (sales-page.tsx:207, docs/ai-assistant.md; aí são duas palavras); "at any time" nos textos legais pré-preenchidos (public/account-pages.tsx:464 e :465, privacy e terms): é texto legal, o Gustavo decide; comentário em timeline-step.tsx.
Figma (F3): página de vendas (bloco de tiers "Cancel any time"), checkout, perfil do aluno (preferências de e-mail e diálogo de saída da conta) e o aviso "Earlier versions" do Editor (Style › troca de look).

## 01/12/2026: "unlock" como verbo de acesso (só código, Figma pendente)

Decisão D3: no texto visível, "unlock" vira "See <tier>" (ação) e "Included in <tier>" (rótulo do bloqueio, padrão da thread de Livestreams); "locked" fica só como estado.

| Arquivo | Antes | Depois |
|---|---|---|
| student/downloads.tsx (botão do arquivo bloqueado) | "Unlock with {tier}" | "See {tier}" (fallback "See a higher tier") |
| student/partners.tsx (oferta bloqueada) | "Unlock with {tier}" | "See {tier}" |
| courses/student-course.tsx (botão do curso bloqueado) | "Unlock" | "See tiers" |
| courses/shared.tsx e student/unlock-dialog.tsx (botão do diálogo) | "Upgrade to {tier ?? "unlock"}" | "Upgrade to {tier ?? "the next tier"}" |
| admin/students/student-profile.tsx (toast) | "Pick a course to unlock for this student" | "Pick a course to give this student" |
| scripts/downloads-flow.mjs | /Unlock with/ e /Unlock with Trading Desk/ | /^See (Trading Desk\|a higher tier)/ e /^See Trading Desk/ |
| docs (partners-flow, components, join-course) e comentários (access.ts, downloads.ts, course-page.ts) | "Unlock with …" / "Unlock" | "See <tier>" / "See tiers" |

Mantido: widget "Next unlock", "Last unlock", "Everything is unlocked" (learning.tsx, registry-widgets.tsx; é a liberação semanal de aulas, igual ao dado `unlockAt`); toast "Drawings unlocked" (estado do cadeado do gráfico); nomes de código (`UnlockDialog`, `unlocks`, `tierUnlocks`, `unlockAt`, variant `unlocks`).
Figma (F3): botões "Unlock with <tier>" nas telas Downloads e Partners do aluno e o botão "Unlock" da página do curso → "See <tier>" / "See tiers"; diálogo "Upgrade to …"; toast do perfil do aluno.

## 01/12/2026: marca "TradeHub" (só código, Figma pendente)

Decisão do Gustavo (01/12): a grafia visível passa a ser "TradeHub" (antes "Traderhub"/"TraderHub"). Domínios `*.traderhub.io`, slugs e ids não mudam (são dados).

- Código: layout.tsx:9 (título da aba), signup/name/page.tsx:99, admin-shell.tsx:260 e signup-frame.tsx:187 (aria-label do logo), brand/logo.tsx:49 (wordmark, é texto num `<span>`, não SVG), settings-account.tsx:263, settings-notifications.tsx:93 e :98, help-panels.tsx:33 e :61, admin-notifications.ts:25, theme/template-data.json (blurb "Built on the TradeHub look."), comentários em logo, top-bar, page.tsx, go-live e signup/name.
- Scripts: notifications-settings.mjs ("News from TradeHub by e-mail") e onboarding-review.mjs (seletor a[aria-label*=TradeHub]).
- Docs: components.md, notifications.md, admin-v2.md, notificacoes-pesquisa, skills (tradehub-figma-visual, tradehub-widgets): ver o relatório para os trechos a levar ao SKILL.md instalado.
- Figma (F3): wordmark do componente `Admin / Logo` ("Traderhub" → "TradeHub"), texto do logo no Overview/Top bar, cadastro (termos), Settings › Plan ("What you pay TradeHub."), Settings › Notifications ("News from TradeHub"), chat de ajuda do Getting started ("Sam · TradeHub", "…from the TradeHub team"), notificação "Plan and invoices", blurb do template.

## 01/12/2026: auditoria de textos do Admin e Editor (só código, Figma pendente)

Decisões do Gustavo: manter inglês britânico (colour, e-mail, instalment); marca "Traderhub" não muda, só se unifica; "unlock" como verbo vira "includes/gives" (manter "locked" e `unlockAt`); "anytime" em tudo; trilho do Editor: item da página = "Arrange", global = "Widget style" (ids `widgets` e `pages` iguais).

| Arquivo | Antes | Depois | Motivo |
|---|---|---|---|
| design/panels/settings-panel.tsx | rótulos "Widgets" (id widgets), "Widgets · all widgets", "use Widgets", "is in Look" | "Widget style", "Widget style · all widgets", "use Arrange", "is in Theme"; id pages = "Arrange" | dois itens com o mesmo nome; aba chama-se Theme |
| design/panels/join-panels.tsx | "Look · all Join screens", "Look of the Join screens" | "Theme · …" | aba chama-se Theme |
| design/editor/design-workspace.tsx | "In Pages, select a widget" | "In Arrange, select a widget" | acompanha o trilho |
| content/cover-panel.tsx | "in this color", "in its color" | "colour" | grafia única |
| overview.tsx (+ docs/overview-flow.md, scripts/overview-flow.mjs) | "Next live - in …" | "Next live in …" | hífen como conector |
| lib/data/student-start.ts | "Welcome! Start with the first lesson…" | "Start with the first lesson…" | sem exclamação; OLD_MESSAGE de settings-student.tsx fica igual (migra o texto antigo) |
| setup-checklist.tsx, community-discord.tsx, lib/data/sales-page.ts | "any time" | "anytime" | grafia única |
| courses/lesson-quiz.tsx | "N of M. Well done." | "N of M correct. You passed." | sem elogio genérico |
| student/journal.tsx | botão "Please review"; "press “Please review”" | "Ask for a review"; "ask for a review" | botão = verbo + resultado |
| sales/access-overview.tsx, sales/tiers.tsx, lib/data/sales-page.ts, getting-started/help-panels.tsx, tour/tours.ts | "What each tier unlocks", "Courses it unlocks", "what each one unlocks", "What it unlocks", "Choose what it unlocks" | "includes", "Courses in this tier", "What it includes", "Choose what it includes" | verbo de hype |
| students/students.tsx | "What a group unlocks" | "What a group gives" | idem |
| partners/partners-admin.tsx | "Only who sees it unlocked…", "Who sees it unlocked" | "Only who gets it…", "Who gets it" | idem |
| tour/tours.ts | "Carry on with the next step", "Let’s finish the first lesson", "We’ll guide you one step at a time" | "Continue with…", "Finish the first lesson", "The next steps are short" | encenação |
| onboarding/design-setup.tsx | "…and much more, later in the design editor" | "…later in the design editor" | filler |
| (onboarding)/signup/about/page.tsx | "Help us tailor TraderHub for you." | "These answers shape your setup." | filler e marca |
| (onboarding)/signup/name/page.tsx | "TraderHub" | "Traderhub" | marca unificada |
| content/publish-review.tsx | "Heads up" | "Before you publish" | |
| community/community-parts.tsx | "Heads-up 15 minutes before…" | "A reminder 15 minutes before…" | |
| settings/settings-business.tsx | "Tip: use a sub-address…, so" | "Use a sub-address… so" | |
| calendar/admin-calendar.tsx, lib/data/access.ts, student/getting-started.tsx | "Lives, calls and news", "Community and lives", "lives and calls" | "Livestreams, …" | vocabulário |

Também: scripts/join-course-flow.mjs passa a clicar "Arrange" (antes "Widgets", o item da página); scripts/content-ecosystem.mjs ganhou o seletor button[aria-label='Arrange'] antes dos antigos (linhas 99 e 131); docs/partners-flow.md e docs/components.md acompanham.

Aplicado depois (widgets e people): coaching.tsx:104 "Mark a trade “Please review” in your journal…" → "Ask for a review on a trade in your journal and {coach} will answer here."; progress.tsx:160 "Welcome in" → "Start here" e :336 "Lives attended" → "Livestreams attended"; brand.tsx:152 padrão "Welcome in. Here's how to get the most out of it." → "Start here."; calendar.tsx:66 "lives and calls" → "livestreams and calls"; people.ts:247 "lives attended" → "livestreams attended"; people-generated.ts:51 "Skipped three lives" → "Skipped three livestreams".

Figma (F3): trilho do Editor (Widgets→Widget style, Widgets→Arrange, painel "Widget style · all widgets"); "Look · all Join screens"→"Theme"; tour Tier "03 What it unlocks" (1485:137951, nome da tela e texto); textos dos passos de tour (itens acima); "Next live in"; botão do journal "Ask for a review"; "Courses in this tier" nas telas Sales (Tiers e Sales page); Settings onboarding message padrão; "Before you publish" na revisão de publicação; "Traderhub" nos termos do cadastro.

## 01/12/2026: Students, Fase 2 (só código, Figma pendente)

- Código: remover um aluno selecionado limpa a seleção; Move to tier, Add to group e Tier/Group do perfil mudam a lista (em memória) com Undo; Retry now mostra o resultado (recebido ou recusado de novo), Send payment link, Export e Message têm falha sem conexão com Try again; Mark as reviewed deixa a marca "Reviewed"; Message a convidado desliga "In their notifications" ("Not joined yet") e o título acompanha os chips; disputa sem Retry now; busca só com espaços não filtra; Remove com 600 px. Cenários em `docs/students-flow.md`, teste `scripts/students-flow.mjs`. **Pendente no Figma:** estados de sucesso e falha do Retry now, marca Reviewed, aviso "Not joined yet" no Message (04), Remove 600 px (02f), subtítulo "Payments that need you" em 01b a 04, coach de referência (Kairo × Northline).

## 01/12/2026: Figma, Content (paridade com o código)

- Novas telas em `Admin · 05 Content`: `02c New course · Course · Name already used` (2836:102740), `05h Lesson · Files · Errors` (2835:102121), `08b Preview as student · Hidden lesson` (2835:102067), cada uma com `Note · …`. Editadas: 01d (menu: Edit, Edit cover, Preview as student, Duplicate, Publish now, Archive, Delete), 04b (menu: Open lesson, Edit thumbnail, Duplicate, Move earlier, Move later, Hide from students, Delete lesson), 05d ("Students need 3 of 4 right."), 07 (aviso do quiz com ação Fix), Flow map (02, 05, 4 · Publicar) e as notas de 01d, 04b, 05d, 07. Registro em `figma-screens.tsv`/`figma-flow-maps.json`; `docs/content-flow.md` cita os nós (CT-09, 14, 16, 18, 19). Mapas regenerados (screens.md: 285).

## 01/12/2026: Content, Fase 2 (só código, Figma pendente)

- Código: busca da lista acha aulas; publicar e arquivar em lote só mudam o que pode mudar (um aviso, Undo); duplicar no builder = duplicar na lista (`copyOfCourse`); Undo ao apagar curso, capítulo, pergunta, quiz e arquivo; Files com seletor de arquivo e erros (tipo, 50 MB, nome repetido, sem conexão); vídeo acima de 4 GB recusado; título vazio volta ao anterior; nota de corte do quiz guarda o percentual (`Quiz.passPct`) e mostra "N of M"; quiz incompleto não aparece para o aluno nem trava a próxima aula (`studentQuiz`); preview mostra aula escondida com aviso; currículo em uma coluna abaixo de 400 px; passo "Open your course" do tour aponta o curso mais novo. Cenários em `docs/content-flow.md`, teste `scripts/content-flow.mjs`. **Pendente no Figma:** linha "Students need N of M right" no Quiz rules (05d), aviso de aula escondida (08), aviso de nome repetido (02), erros de Files (05f), menus 01d e 04b, texto do quiz no 07.

## 25/11/2026: fundação compartilhada (só código, Figma pendente)

- Código: relógio em `lib/clock.ts`; painel de demo ganhou `screen-controls.tsx` e `demo-store.ts`; `AdminTr` clicável por teclado; seleção do Editor com `color/control/on`; pagamentos derivados de `payment-alerts.ts`. **Pendente no Figma:** dados de Transactions, Coming up, perfil do Alex, competições do Ranking, datas de Home e seleção dos controles do Editor (`docs/admin-v2.md`, "Fundação compartilhada").

## 24/11/2026 (tarde): capas e thumbnails, etapa 3 (Figma do Content)

- Toque (emulado, 390 px, ponteiro grosso): `scripts/content-touch.mjs` 15 ok; avisos (toast) com ação de 36 px em toque (`ui/sonner.tsx`). O Simulator do iOS não roda: falta o Xcode completo.
- Tema (24/11, aprovado pelo Gustavo): `derive.ts` agora confere o texto secundário também sobre a superfície `muted` (abas, pontos de contagem, badges). Efeito: Atelier light `muted-foreground` derivado de #736759 para **#6e6354** (4,56:1 sobre #e8e1d1). Terminal, Pulse e os modos dark não mudaram. **Pendente no Figma:** o cinza do Atelier light mora na coleção Terminal (`primitive/extra/85796a`, 4 modos, 48 preenchimentos na página Screens · Editor); o Gustavo decidiu em 24/11: **só no código**, sem tocar na coleção Terminal. **Divergência intencional e registrada:** o Atelier light usa #6e6354 no código e #85796a no Figma até uma decisão futura.
- Cobertura final (24/11 noite): véu e texto branco sobre imagem do coach (`data-over`, contraste de 4,0 e 2,2 para 5,4 ou mais); avatar da conta com alvo de toque de 40 px em ponteiro grosso (`account-menu.tsx`); textos do drawer Cover e do popover enxugados (código e Figma); Tour · Course 07 a 09 com o poster do vídeo.
- Onboarding × Content v2: Figma Tour · Course 02, 03, 04a, 04b e 04c com o modal New course novo (coluna única, stepper horizontal, Look no 02), spotlights e coachmarks realinhados; 06 com a linha Thumbnail; notas 02, 03 e 06. Código: texto do passo "Name your course" e dica do dropzone de vídeo. Ver `docs/onboarding.md`.
- Figma: apagados os componentes sem uso `Admin / Cover / course-foundations`, `course-playbook` e `course-psychology` (Components › Admin · 12 Covers). Código: a thumbnail com imagem do coach mostra "LESSON NN" e o título.
- Revisão do ecossistema Content (24/11 noite): `docs/content-ecosystem.md` (caminho, inventário de imagens, matriz Admin → Editor → Student); `saveCatalog`/`setStored` devolvem `false` sem espaço; lista de cartões do Design mostra a capa herdada; teste `scripts/content-ecosystem.mjs`.
- Código, Content v2 (24/11 noite): `cover-panel.tsx`, `thumbnail-picker.tsx` e `lib/cover-picture.ts` implementam New course (Look, stepper horizontal), subpágina Cover, thumbnail da aula, menus ⋯ (Edit cover, Edit thumbnail), Undo e o aviso do Publish review; `thumbs.tsx` perdeu `PictureField` e `Tile`; widgets Shelf, Featured e Continue lesson leem a capa e a thumbnail (`forShape`). Teste: `scripts/content-v2.mjs`. Figma: 06b e 06e alinhados ao código (Auto horizontal com Add version e Fill/Fit).
- Figma, rodada 2 (24/11 noite): thumbnails das aulas mostram "LESSON NN" e o título em todos os cards (04, 04b, 06*, 07, Tour) e no poster do `Admin / Video player` (05, 05b, 05g, 08); popover da 05g sem ponto focal; drawers Cover (06b a 06e) com cards compactos (linha única de controles, botão "Add version", Swatch no Look); botão de 06 renomeado "Edit cover".
- Figma, ajustes de 24/11 (noite): `Admin / Video player` ganhou o poster (`Admin / Lesson thumb`) e a prop `Show Thumbnail` (botão sobre o player); o campo Thumbnail do fim da página da aula saiu (05, 05b, 05g) e o popover da 05g ancora no botão; `Admin / Lesson thumb`: Play centralizado e Chip no canto em todas as variantes (corrige o corte em tamanhos pequenos); New course (02, 02b, 03): modal de coluna única de 660 px com stepper horizontal (sem a coluna lateral e sem o passo "Access" que não existe no código); cores do curso com `Admin / Swatch`; aviso de qualidade em `Admin / Callout` Warning.
- Figma, Content (proposta v2): o modal de formatos (06b/06c) virou a subpágina **Cover** da gaveta Course settings (06b com Horizontal/Vertical, Auto/Custom, Fill/Fit; 06c sem imagem; 06d vertical própria; 06e toast "Cover updated · Undo"); renomeados `06b … · Cover`, `06c … · Cover · No picture`, `05g Lesson · Thumbnail picker` (antes "Cover and formats" e "Thumbnail crop"); novos `01d List · Course menu`, `04b Curriculum · Lesson menu`; 02 ganhou o bloco Look e `02b … · Your own picture`; Publish review ganhou o aviso "No cover picture"; Admin / Lesson card ganhou o botão ⋯.
- Figma, Content: `06b Course settings · Cover and formats` (2108:86560; modal com os formatos Card, Wide, Poster e Square, prévia do recorte, ponto focal, trocar imagem e imagem própria por formato), `06c ... · No picture` (2111:85232; capa gerada) e `05g Lesson · Thumbnail crop` (2111:90809; imagem 16:9 com janelas de pôster e quadrado e ponto focal), cada um com `Note · ...`. Em `06 Course settings` o botão virou `Cover and formats` e a imagem é um `Admin / Cover` Wide; em `05 Lesson` a thumbnail é um `Admin / Lesson thumb` com `Edit crop`; `05b` avisa do thumbnail gerado. Flow map atualizado (05g, 06b, 06c). A seção `Admin · 05 Content` cresceu 1760 px e as 10 seguintes foram deslocadas.

## 24/11/2026 (tarde): capas e thumbnails, etapa 2 (código)

- Código: modelo único da imagem (`lib/data/art.ts`): `Course.art` (mestre, card, wide, poster, square, cada uma com ponto focal), `Lesson.thumbnailFocus`, `DownloadItem.picture`; `Course.cover` continua e é lido como mestre. Componentes `CourseArt`, `LessonArt` e `FileArt` + `GeneratedArt` (`components/art/`), CSS `course-art*` em `globals.css`.
- Trocados por eles: `CourseCover` do Admin (card, tabela 56 px, cabeçalho do construtor, configurações) e do aluno (lista, página do curso, diálogo de upgrade, vendas), `LessonThumb` (Admin) e a capa da aula no aluno, `Cover` dos Downloads (aluno e widget Files). Os SVGs de `public/placeholders/` foram removidos e os cursos de exemplo ficam sem imagem (aparece a capa gerada).
- A capa gerada do aluno (`tone="auto"`) segue o tema do Editor: cores da página e do texto, paleta de séries do tema, fontes (título, texto, rótulo), rótulo em maiúsculas e cantos do chip; o Admin mantém o visual fixo do Figma. Testado com o tema padrão, um escuro mono rosa e um claro serifado verde.
- Fica para a etapa 4: Shelf, Featured e Continue watching do Editor (`widgets/catalog/media-data.ts`, `poster.tsx`) ainda usam o `Art`/`Cover` próprio; a UI de adicionar e editar as imagens por formato é a etapa 3.

## 24/11/2026 (tarde): capas e thumbnails, etapa 1 (Figma)

- Figma, Components › `Admin · 12 Covers`: novos `Admin / Cover` (2101:3114; Format Card, Wide, Poster, Square, Mini × Series Orange, Sky, Violet, Green, Rose × Theme Dark, Light; propriedades Show/Text de Eyebrow, Title, Subtitle e Chip, e Show Picture) e `Admin / Lesson thumb` (2101:3115; 16:9, Series × Theme). Visual do rascunho aprovado na página Drafts (2094:5349). Os três `Admin / Cover / course-*` ficam até o Gustavo aprovar a troca.
- Figma, variáveis (coleção Admin): `component/course-cover/breakdowns/{accent,glow}` (verde, 5ª série) e `component/course-cover/light/{bg,ink,subtitle,chip-bg,chip-border}` + `light/<curso>/glow` (5), com 11 primitivos `primitive/extra/*`; linhas na folha Foundations · Admin (grupos `component/course-cover/breakdowns` e `.../light`) e em `src/app/admin-tokens.css`.
- O contorno ordenado de `admin-tokens.css` mudou de lugar duas linhas `primitive-extra-4ade80-*` e `ffffff-7` (só ordem alfabética).

## 24/11/2026: revisão ponta a ponta de Content (Figma e código)

- Figma: `Content · 00 Flow map` perdeu 5 textos escondidos copiados de outros fluxos ("02b/08b plataforma nova", "13b plataforma nova · 13c Instalments").
- Código, paridade com o Figma: `Option card` ganhou `side="right"` (Figma Side=Right, três cards em linha): New course · Content e Students · Import or invite (o rádio ficava à esquerda). Lista de passos do modal New course 4 px mais baixa (66, igual ao Figma). Subtítulo de Content conta só o que a aba All mostra ("5 courses · 21 lessons"). `Callout`: warning = triângulo (Warning--alt) e danger = triângulo preenchido (Warning--alt--filled), antes círculo e "bloqueado"; Publish review usa os três ícones preenchidos do Figma (triângulo vermelho, círculo âmbar, check verde). Novos ícones `TriangleWarning`, `TriangleWarningFilled`, `CircleWarningFilled`, `CircleCheckFilled`.
- Código, defeitos: rascunho não tinha Delete nas configurações (a regra "só sem alunos" contava os tiers); o menu do card agora segue a mesma regra. Cancelar/Esc em New course mantinha título, links e pasta da vez anterior. "Add a file" repetia "Worksheet 2.pdf" depois de remover um (chaves duplicadas, e remover apagava os dois). "Add chapter" duas vezes no mesmo instante criava capítulos de zero segundo. Apagar a última pergunta deixava um quiz com 0 perguntas (e pass mark 1). "Publish now" e o Publish em massa da lista ignoravam vídeos ainda subindo. A linha de status das configurações dizia sempre "since 2 Oct" (novo campo `Course.publishedOn`). Rodapé do `AdminModal` não quebrava no celular ("Save as draft" cortado no Review and publish).
- Depois da 2ª rodada: o aviso "N students lose access" das configurações só aparece em curso publicado; "Save as a lesson" (Livestreams) passa a guardar o toggle Chat replay em `Lesson.chatReplay` (antes não fazia nada; o player do aluno ainda não lê).
- Decisões do Gustavo (24/11, 2ª rodada), código: a gaveta Course settings diz "N students can access"; o tier só de oferta (1:1 VIP) não aparece em Pick tiers, no filtro Tier da lista, no nome do acesso nem na revisão, mas quem o tem sempre mantém o acesso ao curso (`withOffers` em `course-settings.tsx`); no celular o Course outline da aula começa fechado (botão com chevron, `aria-expanded`), de lg para cima fica sempre aberto.
- Decisões do Gustavo, Figma: nova tela `Content · 05f Lesson · Files` (2088:827, clone de 05e com a aba Files ativa, "Add a file" e dois `Admin / File item`) e `Note · Content · 05f` (2089:102); Content 06 sem a linha 1:1 VIP, "since 2 Oct · 142 students can access" e "38 students lose access"; Flow map cita 05f; Note do 06 explica o tier só de oferta. Seção Content cresceu 1700 px e as 10 seções abaixo desceram o mesmo valor (folga de 400 px mantida).
- Texto: "Prototype: no folder handy?" virou "No folder handy?" (regra de textos, 23/11).
- Comentários do código com os números antigos das telas (Content 06 a 13) passaram para os atuais (04 a 08).

## 23/11/2026 (noite, 2ª rodada): Import cria alunos

- Import or invite agora adiciona os alunos à lista como Invited (guardados no navegador); o CSV de exemplo passa a ter 4 pessoas fora do roster (Figma 03: primeira linha "Rafael Quintero"). Regra das janelas Overview × Students em docs/admin-v2.md.

## 23/11/2026 (noite): revisão ponta a ponta de Students

- Import or invite: e-mails colados agora separam "to invite", "already a student" e "not valid" (antes um aluno existente contava como novo); o Tier do passo Access não oferece o tier só de oferta; "Prototype: any file gives…" → "Any file shows the same sample of 4 students." (código e Figma 03b).
- ⌘K: os alunos vêm do roster de Students (e-mail e tier iguais ao da lista, antes eram outros dados) e abrem o perfil com `?open=<id>`; Mikael Koski, que não é aluno, saiu da busca.
- docs/admin-v2.md ganhou o mapa do fluxo Students; skills `tradehub-codigo` e `tradehub-textos` ganharam as regras desta revisão (instalar de novo no app).

## 23/11/2026 (tarde, 2ª rodada): decisões do Gustavo sobre Students

- Barras de curso do drawer em laranja: no Figma as 8 barras de Students 02, 02b, 02e e 02f passaram a `component/progress/fill` (override); o componente Progress item e `component/progress-item/bar/fill` (amarelo, usado no upload de Content) não mudaram.
- Tabela: colunas do Figma iguais às do código (tier 134, courses 64, progress 134, rules 74, status 104, joined 96, last active 76, cabeçalho Last active alinhado à direita) em todas as telas Students com tabela; Lena Ito entra em 4 Nov 2025 (plano Silver).
- Grupos: Futures A 12, Futures B 8 e December cohort 6 membros, iguais na lista de alunos e em Sales › Groups (Futures B passou a existir nos dois); só alunos Trading Desk entram em grupo.
- VIP só por oferta: todo aluno VIP tem plano (Lena, Marek e os gerados); "Next payment" some só quando o plano terminou.
- Menu Review (código e Figma 02e): ícones (Send, Retry, Pause, Mark as reviewed, Remove); no código vira `ReviewMenu`, com `AdminMenu`.
- Clear filters também volta o Sort para Default.
- Teclado: `RadioKeys` (kit/radio-keys.tsx, no layout raiz) dá setas, Home e End a todo `role="radiogroup"` que não trate as setas sozinho.
- Teste `tab-content-motion.mjs`: contava abas de dentro do painel (Revenue/Members do gráfico); agora só as da página.

## 23/11/2026 (tarde): revisão do fluxo Students (Figma × código)

- Dados: Payment issues = 5 linhas na tabela (Alex Moreau, Marco Bellini, Priya Nair, Tom Okafor e Jonas Weber, as mesmas pessoas dos Payment alerts); os dois alunos gerados com pagamento falhado (Kasper Petrov, Jonas Vogel) saíram. Jonas Pereira deixa de ter parcela falhada (o teste de Remove student passou para Marco Bellini). Alex: Trading Desk €129, pago €645, histórico sem "Core" nem €149. 14 joined this month, 86 active e 201 alunos mantidos.
- Código: colunas da tabela mais estreitas (nome e e-mail não cortam a 1440); rodapé "Showing 1–8 of 201" (faixa da página); status "Payment issue" também para parcela falhada e disputa; Move to tier e o menu de tier do perfil sem o tier só de oferta (1:1 VIP mostra "Priced in each offer"); menu Review com "Mark as reviewed" antes de Remove student.
- Figma: Students 01/01b/01d com filtro Sort; rodapé "Showing 1–8 of 201"; "Payments that need you"; Profile 02, 02b, 02e, 02f, 02c e 02d com os textos do código (Alex e Marco); "Mark as reviewed" no menu da 02e; 02e/02f entram no mapa de telas.

## 23/11/2026: Sales & payments e Overview do Figma passados para o código

- Planos de pagamento por oferta (lista de valores, parcelas iguais ou diferentes), tier "Offer only", checkout sem consentimento; ver `docs/high-ticket-flow.md` §1 e §6.
- Novos: `AttentionCard`/`AttentionDrawer` (Figma Overview 01h e Sales 01c), `NeedsYouToday`, `PaymentAlerts`, `RevenueChart`, `ComingUp`, `SourceDonut`, fonte `lib/data/payment-alerts.ts`.
- Textos: "Needs attention" → "Payment alerts" (Sales) e "Needs you today" (Overview); Remove student (Students 02e/02f). Títulos de card 20 → 16 px no Overview.
- Figma (mesmo dia): novo `Sales · 01e Overview · Members chart` (+ nota, Flow map) sob o 01d; seção 12 +840 px e seções 13 a 15 deslocadas; Tom Okafor em Coming up = Gold · 2 of 4 / €1,000 (01, 01c, 01d, 01e); Students 02e/02f sem pronome (Marco); Overview "vs last 30 days" → "vs previous 30 days" (24 textos, 12 telas, igual ao código); Members Oct/Nov = 189 (soma dos tiers).

- Componentes: `AttentionCard`/`AttentionDrawer`, `NeedsYouToday`, `PaymentAlerts`, `RevenueChart`, `ComingUp` e `SourceDonut` não têm componente próprio no Figma; as telas Overview 01h e Sales 01 a 01e os desenham com `Admin / Panel`, `Avatar`, `Button`, `Tag` e `Chart bar`. Se virarem componentes, entram na seção `Admin · 06 Cards & lists` e na linha do Component map.
- Código/skills (23/11): borda dos drawers e modais sem anel duplicado; footer de tabela sempre `AdminTableFooter`; skills do repo (`docs/skills`) atualizadas, instalar de novo no app (ver `docs/skills/README.md`).

## 21/11/2026 (noite): laranja no estado selecionado dos controles de escolha

- `Admin / Option card` (674:2167) e `Admin / Segmented option` (580:480), State=Active: borda `color/border/active` (branco 64) → `color/control/on` (laranja #cf4500).
- `component/sortable-row/border/active`: `color/border/active` → `color/control/on` (Sortable row Active e Dragging ficam com a borda laranja).
- `component/choice-chip/border/hover`: `primitive/orange/500` → `color/border/strong` (hover neutro, igual aos outros).
- Nenhuma variável nova; código igual (option-card, segmented, sortable-row e admin-tokens.css).
- Revisão nas telas: 6 instâncias com a borda Active sobrescrita foram religadas (Students 03b, Content 03, Tour · Course 04a/04b/04c, Editor Dialogs 02); 7 cópias soltas no código alinhadas (ver docs/components.md). Capturas em `~/Projetos/TradeHub/docs/reorganizacao/capturas/cores/`.

## 21/11/2026 (noite): página Components no mesmo padrão dos fluxos

- Cada coluna abre com um mapa (clone do Sales Flow map): `Admin · 00 Component map` (1991:3114), `Editor · 00 Component map` (1992:3114) e `Terminal · 00 Component map` (1992:3447), cada um com nota. Um grupo por seção; cada componente público com variantes, instâncias nas telas oficiais e export do código.
- Seções renumeradas e empilhadas em ordem (400 px, mesma x da coluna, 0 sobreposições). Componentes não mudaram de nome nem de ID; 0 instâncias quebradas (26.562 no Admin, 7.442 no Editor; os sets 221:3917 e 221:4087 seguem em Terminal · 05 Data display).

| Antes | Depois |
|---|---|
| Admin · Brand | Admin · 01 Brand |
| Admin · Actions | Admin · 02 Actions |
| Admin · Forms | Admin · 03 Forms |
| Admin · Navigation | Admin · 04 Navigation |
| Admin · Layout | Admin · 05 Layout |
| Admin · Cards & lists | Admin · 06 Cards & lists |
| Admin · Tables | Admin · 07 Tables |
| Admin · Data display | Admin · 08 Data display |
| Admin · Charts | Admin · 09 Charts |
| Admin · Files | Admin · 10 Files |
| Admin · Scheduling | Admin · 11 Scheduling |
| Admin · Covers | Admin · 12 Covers |
| Admin · Editor Shell | Editor · 01 Shell |
| Admin · Editor Controls | Editor · 02 Controls |
| Admin · Editor Preview | Editor · 03 Preview |
| Public · Join | Public · 01 Join |
| Terminal · Actions | Terminal · 01 Actions |
| Terminal · Forms | Terminal · 02 Forms |
| Terminal · Navigation | Terminal · 03 Navigation |
| Terminal · Rows & layout | Terminal · 04 Rows & layout |
| Terminal · Data display | Terminal · 05 Data display |
| Widgets · Journal (x 25400) | Widgets · 06 Journal, na coluna Terminal |

- Cabeçalho da coluna do meio: "Column · Public" → "Editor + Public".
- Código: 15 comentários `Figma '<seção>'` em `src/components/admin/ui` e `docs/components.md` atualizados para os nomes novos; `docs/maps/data/figma-components.tsv` e `components.md` regenerados.

## 21/11/2026 (noite): Flow map em todos os fluxos (padronização pedida pelo Gustavo)

- Criado `<Flow> · 00 Flow map` na coluna 0 de cada seção que ainda não tinha (14 no Admin, 5 no Editor), clonado do `Sales · 00 Flow map`, cada um com nota. O conteúdo de cada seção andou uma coluna para a direita (Admin +2020 px, Onboarding +2118 px, Editor +2040 px); nada mudou de visual nas telas, IDs mantidos.

| Seção | Flow map (id) |
|---|---|
| Admin · 01 Onboarding | 1988:78157 |
| Admin · 02 Overview | 1986:77830 |
| Admin · 03 Students | 1986:77929 |
| Admin · 04 Journal & feedback | 1986:78028 |
| Admin · 05 Content | 1986:78137 |
| Admin · 06 Downloads | 1985:77830 |
| Admin · 07 Calendar | 1987:77830 |
| Admin · 08 Livestreams | 1987:77934 |
| Admin · 09 Charts | 1987:78038 |
| Admin · 10 Community | 1987:78147 |
| Admin · 11 AI assistant | 1987:78251 |
| Admin · 13 Partners | 1988:77830 |
| Admin · 14 Ranking | 1988:77929 |
| Admin · 15 Settings | 1988:78028 |
| Editor · 01 Menu | 1989:31921 |
| Editor · 02 Style | 1989:32015 |
| Editor · 03 Pages | 1989:32129 |
| Editor · 04 Join | 1989:32228 |
| Editor · 05 Menus and dialogs | 1989:32327 |

- Renomeadas: `Journal · 00 Coming soon` (1680:72979) → `Journal · 00b Coming soon` e `AI assistant · 00 Coming soon` (1680:73004) → `AI assistant · 00b Coming soon`, embaixo do Flow map (`flows.ts` e `coming-soon.tsx` atualizados).
- Labels de etapa novos: `Label · Stage 1–4` em Content e em Settings. No Onboarding os 8 Labels de topo viraram `Label · Stage 1 · Sign up` … `Label · Stage 8 · Go live` (os "Step 1–5" do Getting started ficam entre parênteses).
- Auditoria: Admin 212 telas (15 Flow maps) e Editor 47 (5), todas com nota alinhada; 0 sem número, 0 duplicados, 0 fora da seção, 0 sobreposições, 0 instâncias quebradas (26.562 + 7.442 conferidas).

## 21/11/2026 (tarde): "Admin v2" passa a ser só Admin e fluxos no padrão do Sales & payments

Pedido do Gustavo: chamar o Admin v2 apenas de Admin, deixar só variáveis, componentes, telas e fluxos do Admin atual, e reorganizar fluxos e telas do Admin e do Editor no padrão de `Admin · 12 Sales & payments`.

### Variáveis e páginas
- Coleção Admin (541:2): modo **Dark** removido; o modo `v2` foi renomeado para **`Admin`** (modeId 1466:0) e é o único. Telas não precisam mais definir modo. Captura antes/depois: Overview 01, Style 01 e Design 01 com 0 px de diferença; Sales 00 Flow map e Sales 07 mudaram porque ainda usavam o Dark (agora mostram as cores do Admin atual); a folha Foundations · Admin passou a mostrar os valores do Admin atual.
- Página `Screens · Admin v2` (1466:2) → **`Screens · Admin`**.
- Textos do Guide (606:11, 606:10, 622:36353): um modo só, 320 variáveis.

### Telas renomeadas (id: antigo → novo)
| ID | Antes | Depois |
|---|---|---|
| 1485:74787 | Students · 01b No students yet | Students · 01b List · No students yet |
| 1485:74540 | Students · 02 Selected | Students · 01c List · Selected |
| 1485:74566 | Students · 03 Profile | Students · 02 Profile |
| 1887:79162 | Students · 03b Profile · Offer buyer | Students · 02b Profile · Offer buyer |
| 1485:74673 | Students · 03c Profile · Activity | Students · 02c Profile · Activity |
| 1485:74700 | Students · 03d Profile · Notes | Students · 02d Profile · Notes |
| 1485:74593 | Students · 04 Import or invite | Students · 03 Import or invite |
| 1485:74727 | Students · 04b Import or invite · Choose | Students · 03b Import or invite · Choose |
| 1485:74620 | Students · 05 Message | Students · 04 Message |
| 1485:74648 | Students · 06 No results | Students · 01d List · No results |
| 1485:76907 | Journal · 07 Nothing waiting | Journal · 01c Requests · Nothing waiting |
| 1628:66766 | Journal · 08 Requests · Overdue | Journal · 01b Requests · Overdue |
| 1485:77525 | Content · 02 List as table | Content · 01b List · As table |
| 1485:77554 | Content · 03 No courses yet | Content · 01c List · No courses yet |
| 1485:77564 | Content · 04 New course · Course | Content · 02 New course · Course |
| 1485:77633 | Content · 05 New course · Content (folder) | Content · 03 New course · Content (folder) |
| 1485:77732 | Content · 06 Curriculum + uploads | Content · 04 Curriculum + uploads |
| 1485:77810 | Content · 07 Lesson | Content · 05 Lesson |
| 1683:73156 | Content · 07b Lesson · No thumbnail | Content · 05b Lesson · No thumbnail |
| 1485:77877 | Content · 08 Chapters | Content · 05c Lesson · Chapters |
| 1485:77986 | Content · 09 Quiz | Content · 05d Lesson · Quiz |
| 1485:78219 | Content · 09b Quiz · No quiz yet | Content · 05e Lesson · Quiz · No quiz yet |
| 1485:78072 | Content · 10 Settings drawer | Content · 06 Course settings |
| 1485:78131 | Content · 11 Publish review | Content · 07 Publish review |
| 1485:78191 | Content · 12 Preview as student | Content · 08 Preview as student |
| 1485:100278 | Downloads · 03 No files yet | Downloads · 01b List · No files yet |
| 1485:101600 | Calendar · 03 Availability | Calendar · 04 Availability |
| 1485:101626 | Calendar · 04 News | Calendar · 05 News |
| 1485:101644 | Calendar · 05 Call details | Calendar · 03 Call details |
| 1485:102320 | Livestreams · 06 No livestreams yet | Livestreams · 01b Coming up · No livestreams yet |
| 1613:65231 | Charts · 02 Level selected | Charts · 01b Live chart · Level selected |
| 1614:69693 | Charts · 03 Layouts | Charts · 02 Layouts |
| 1614:70063 | Charts · 04 Share snapshot | Charts · 03 Share snapshot |
| 1485:102765 | Charts · 05 Mark up a chart | Charts · 04 Mark up a chart |
| 1485:102787 | Charts · 06 Settings | Charts · 05 Settings |
| 1485:102803 | Charts · 07 No charts yet | Charts · 01c Live chart · No charts yet |
| 1485:103136 | Community · 05 Discord not connected | Community · 04b Discord · Not connected |
| 1620:67674 | Community · 06 Moderation | Community · 05 Moderation |
| 1485:117919 | Partners · 01 Offers | Partners · 01 Deals |
| 1485:118031 | Partners · 01b Offers · New platform | Partners · 01b Deals · New platform |
| 1485:118004 | Partners · 04 Off | Partners · 01c Deals · Partners off |
| 133:9624 | Join · 02 Log in · Split | Join · 01b Log in · Split |
| 133:11108 | Join · 03 Sign up | Join · 02 Sign up |
| 133:12323 | Join · 04 Subscribe | Join · 03 Subscribe |
| 1929:31956 | Join · 04b Subscribe · Booking link | Join · 03b Subscribe · Booking link |

Notas renomeadas e realinhadas junto com cada tela. Estados (vazio, sem resultado, seleção, alternância de visão, abas dentro de drawer) foram para baixo do passo de origem; seções reempilhadas a 400 px.

### Criado
- 21 Labels de coluna no Admin: `Label · Tab · …` em Journal, Calendar, Charts, Community, Partners e Ranking; `Label · Stage · 1` a `4` em Sales. 120 px acima do primeiro frame da coluna.
- 7 Labels de coluna no Editor · 02 Style: `Label · Tab · Brand / Theme / Layout / Type / Background`, `Search (any tab)`, `Canvas (any tab)`.
- `Sales · 00 Flow map`: referências cruzadas atualizadas (Students 02b, Partners 01 Deals).

### Editor
- `Editor · 04 Join`: Log in · Split virou estado da 01 (01b, embaixo da 01); Sign up 02, Subscribe 03, Booking link 03b. Seção estreitada.

## 21/11/2026: reorganização geral (thread "Reorganizar Figma e higienizar o código")

Versão nomeada antes de tudo: "Antes da reorganização 21/11" (salva pelo Gustavo). Snapshot de posições e nomes: `~/Projetos/TradeHub/docs/reorganizacao/snapshots/`.

### Páginas
- `Screens · Admin` (285:24530, Admin antigo, 270 frames): excluída pelo Gustavo. Referência oficial do Admin: `Screens · Admin v2` (1466:2, hoje `Screens · Admin`). Do Editor: `Screens · Editor` (286:8501).

### Telas renomeadas (id: antigo → novo)
| ID | Antes | Depois |
|---|---|---|
| 1887:79162 | Students · 03c Profile · Offer buyer | Students · 03b Profile · Offer buyer |
| 1485:74673 | Students · 07 Profile · Activity | Students · 03c Profile · Activity |
| 1485:74700 | Students · 08 Profile · Notes | Students · 03d Profile · Notes |
| 1485:74727 | Students · 04a Import or invite · Choose | Students · 04b Import or invite · Choose |
| 1485:102333 | Livestreams · 05a Ended · Making the recording | Livestreams · 05b Ended · Making the recording |
| 1842:76287 | Settings · 03b Notifications | Settings · 04 Notifications |
| 1485:119035 | Settings · 04 Legal pages | Settings · 05 Legal pages |
| 1485:119070 | Settings · 05 Onboarding questions | Settings · 06 Onboarding questions |
| 1485:119249 | Settings · 05b Home in the first week | Settings · 07 Home in the first week |
| 1485:119106 | Settings · 06 Invoices and VAT | Settings · 08 Invoices and VAT |
| 1485:119141 | Settings · 07 Team and roles | Settings · 09 Team and roles |
| 1485:119176 | Settings · 08 Invite to the team | Settings · 10 Invite to the team |
| 1485:119213 | Settings · 09 Plan and invoices | Settings · 11 Plan and invoices |
| 1485:136672 | Tour · Course · Progress panel open | Tour · Course · 01b New course · Progress panel open |
| 1485:136776 | Tour · Course · 04 Where are your videos | Tour · Course · 03 Where are your videos |
| 1485:136875 | Tour · Course · 05a Folder · Check your lessons | Tour · Course · 04a Folder · Check your lessons |
| 1485:136974 | Tour · Course · 05b Links · Paste your links | Tour · Course · 04b Links · Paste your links |
| 1485:137074 | Tour · Course · 05c No videos · Start blank | Tour · Course · 04c No videos · Start blank |
| 1485:137173 | Tour · Course · 06b Open your first lesson (folder or links) | Tour · Course · 05a Open your first lesson (folder or links) |
| 1485:137279 | Tour · Course · 06a Add your first lesson (blank) | Tour · Course · 05b Add your first lesson (blank) |
| 1485:137385 | Tour · Course · 07 Add the video | Tour · Course · 06 Add the video |
| 1485:137484 | Tour · Course · 08 Name the lesson | Tour · Course · 07 Name the lesson |
| 1485:137583 | Tour · Course · 09 Make it visible | Tour · Course · 08 Make it visible |
| 1485:138845 | Tour · Course · Variant · Resume later | Tour · Course · 08b Make it visible · Resume later |
| 1485:137682 | Tour · Course · 10 First lesson live | Tour · Course · 09 First lesson live |
| 1485:139232 | Content · Variant · New platform | Tour · Course · 09b First lesson live · New platform |
| 1485:138919 | Tour · Tier · Variant · Free tier | Tour · Tier · 02b Name and price · Free tier |
| 1485:138763 | Tour · Payouts · Variant · ID in review | Tour · Payouts · 05b Payouts connected · ID in review |
| 1485:139184 | Getting started · Variant · Payouts skipped | Getting started · 06b Legal done · Payouts skipped |
| 1485:138740 | Go live · Variant · Address taken | Tour · Go live · 01b Confirm and go live · Address taken |
| 1454:37180 | Style · 13 Brand · Import from website | Style · 01b Brand · Import from website |
| 1454:37358 | Style · 14 Brand · Logo too large | Style · 01c Brand · Logo too large |
| 1451:31287 | Style · 03 Theme · Terminal · Light | Style · 02b Theme · Terminal · Light |
| 1438:29713 | Style · 04 Theme · Atelier | Style · 02c Theme · Atelier |
| 1451:31434 | Style · 05 Theme · Pulse | Style · 02d Theme · Pulse |
| 1438:29860 | Style · 06 Theme · Custom | Style · 02e Theme · Custom |
| 1451:36655 | Style · 07 Theme · Switch | Style · 02f Theme · Switch |
| 1438:34732 | Style · 08 Layout | Style · 03 Layout |
| 1438:32676 | Style · 09 Type | Style · 04 Type |
| 1438:33559 | Style · 10 Background | Style · 05 Background |
| 1454:37536 | Style · 15 Background · Image too small | Style · 05b Background · Image too small |
| 1454:36867 | Style · 11 Search · Results | Style · 06 Search · Results |
| 1455:35927 | Style · 12 Click to edit | Style · 07 Click to edit |
| 1413:22606 | Pages · 04 Search · Empty | Pages · 01b Pages · Search · Empty |
| 1413:23391 | Pages · 05 Search · Results | Pages · 01c Pages · Search · Results |
| 1413:24163 | Pages · 06 Search · No results | Pages · 01d Pages · Search · No results |

Notas (`Note · …`) renomeadas junto com cada tela.

### Seções
- Editor: `Editor · 1 Menu` → `Editor · 01 Menu`, `2 Style` → `02 Style`, `3 Pages` → `03 Pages`, `4 Join` → `04 Join`, `5 Menus and dialogs` → `05 Menus and dialogs`; reempilhadas sem sobreposição.
- Admin v2: Overview em 3 colunas (variantes sob a base), Students 03b–03d sob a 03, Community 01b sob a 01, Settings 01–11 na ordem das abas do código, Onboarding com Name the lesson em coluna própria (+2118 px depois dela). Seções reempilhadas a 400 px.
- Components: `Admin · Editor Shell`, `Admin · Editor Controls` e `Admin · Editor Preview` movidas para x 9000 (coluna Editor + Public), abaixo de `Public · Join`.

### Criado
- Notas: 55 no Onboarding, 1 em Sales · 00 Flow map, 41 no Editor (toda tela oficial tem nota).
- Labels: `Label · Group · Top bar / Canvas / Dialogs / Pages panel` no Editor · 05.
- Descrições: `Admin / Segmented item`, `Admin / Segmented`, `Admin / _Base Selection card`.

### Corrigido
- `Widget / Courses / Bars` (221:3917) e `Widget / Continue lesson / Progress` (221:4087): sets órfãos (sem página) reinseridos em `Terminal · Data display`; mesmos IDs, 72 instâncias continuam ligadas.
- Texto: tag "BETA" do widget Ask the AI nas prévias (36 instâncias) → "32 left" (igual ao código); hero do sales page sem "Everything in one place" (Figma e `src/lib/data/sales-page.ts`); Labels do Onboarding com números antigos e 3 Labels de Help com texto copiado errado.
- Código: textos de Affiliates (`sales-admin.tsx`), toast do sino (`notifications-menu.tsx`), toast da AI (`ai-admin.tsx`).

### Decisões
- ~~Modo padrão da coleção Admin continua Dark~~: substituído na mesma tarde, o Dark foi removido (ver acima).
- Ordem da lista de camadas não muda pelo MCP: Onboarding aparece por último no Admin v2 e o Editor como 01, 03, 04, 05, 02 (limitação conhecida, canvas está na ordem certa).
- Duas coleções (Admin e Terminal); tokens do Editor ficam em Admin.
- 24/11 Downloads: 4 estados de erro do upload (02c a 02f) no Figma, em coluna abaixo da 02b (seções seguintes desceram 6976); herança de tier ("and up"); relógio único TODAY_ISO.
- Figma, Charts (01/12): preços do NQ (30 640), níveis, eixo e datas até Nov 12 nas telas 01, 01b, 01c, 02, 03 e 04 (iguais ao código); novos `02b Layouts · Rename layout`, `02c … · Name is empty`, `02d … · Name already used` e `04b a 04e Mark up a chart` (título e preços, sem nível e nota, nenhum tier, link inválido); 05 Settings: "Who sees it" virou resumo com link para Sales → Access; notas citam `chart-workspace.tsx`, `charts-admin.tsx` e `docs/charts.md`. Pendente: barra compacta em 1440 e o detalhe do nível no painel (01b).
- Figma, Charts (01/12, segunda rodada): 01b com o detalhe do nível no painel da direita (nota, Alert students, Edit level; painel rolado até ele) no lugar do balão; linha BTCUSD retirada da watchlist e timeframe inicial 5m nas 13 telas; barra do 01 segue a de 1920 px (o código quebra em duas linhas abaixo de 1600 px).
- Figma, Charts (01/12, terceira rodada): Indicators com a contagem e sem ícone, menu Share snapshot só com os três itens sob a câmera, eixo de preço derivado dos dados (30 824, 30 584, 30 344, 29 865; 30 104 oculto como no código) e destaque do nível escolhido em 01b, nas telas do Charts.
- Revisão F4 (02/12): `figma-screens.tsv` ganhou 3 telas que já existiam no Figma: `2088:827` Content · 05f Lesson · Files, `2119:90094` Content · 02b New course · Course · Your own picture e `2861:3133` Livestreams · 02g Schedule a livestream · Pick at least one tier (Admin: 325 telas). Figma, Students 02 a 02g: botão `Button / Open journal` oculto; 15 rótulos do drawer com o novo estilo `Admin/Label`. Admin: seções 10 a 15 desceram 3420 px (Charts 09 já não cobre Community 10).
- Figma, Revisão F4 (02/12, segunda rodada): `Settings · 01 General` passou a ser `1887:74561` (com o card Book a call) e `1485:118931` virou `Settings · 01b General · Without booking link` (frames e notas renomeados). `Admin / Menu row` (`1275:2521`): botão Edit agora é só o ícone de lápis (36 px; antes mostrava rótulo e seta e tinha 84 px). Sales 01 "Coming up" e Ranking 01 alinhados ao código (Jonas Pereira, 4 linhas; nomes, tiers e rules kept).
- Figma, Revisão F4 (02/12, terceira rodada): 250 instâncias de `_Base Button` (Icon Only) com rótulo e seta ligados e o ícone da esquerda desligado foram corrigidas em Charts (13 telas) e Sales (9 telas); mesmo defeito do botão de lápis do `Admin / Menu row`. Partners 01e com o texto de erro do Link; Content 01 com os 5 cards do código.
- Figma, Revisão F4 (02/12): `figma-components.tsv` reexportado (parte A pelo MCP): entram `Admin / Cover` e `Admin / Lesson thumb` (seção Admin · 12 Covers); o resto não mudou. As partes B (uso) e C (telas) não foram reexportadas, só as 3 telas acrescentadas à mão.
- Figma, Revisão F4 (02/12, quarta rodada): Calendar 01 com eixo até 20:00 e 5 eventos a mais; `Admin / Callout` Tone=Danger com o ícone de aviso (23 instâncias, 21 telas); contagens do cabeçalho dos dias do Calendar. Partes B e C da exportação dos mapas: a C (telas) foi conferida por contagem por seção e bate com `figma-screens.tsv`; a B (uso) não foi recalculada (muda só +5 instâncias de `Admin / Calendar event`).

- 02/12 (Figma, Tour): aba "Offers" adicionada à barra de Sales em 11 telas de Tour (Tier e Payouts).

- 02/12 (código + Figma): tokens de sombra do Admin (`admin-effects.css`, estilos de efeito `Admin / Shadow / *`, bloco "shadow" na Foundations · Admin) e prop `size` do AdminModal (sm 420, md 480, lg 600).

- 02/12 (código + Figma): 4º token de sombra do Admin (`--admin-shadow-panel`, estilo `Admin / Shadow / Panel`) nos 3 painéis do editor.

- 02/12 (Figma, Editor): novo componente `Admin / Disclosure` (+ `_Base`, Open Off/On × Default/Hover) em Editor · 02 Controls, espelho do `More` de `fields/controls.tsx`; usado em Style 01b a 01f. Nova tela `Dialogs · 05b Version restored · No draft` (3036:17077). Join 03d com o shell desanexado só nesse quadro; Dialogs 08 com a barra do topo desanexada só nesse quadro.

- 02/12 (Figma, Editor): quadro de referência `Reference · Menu · 01 Main · Student home (code)` (3040:48518) com captura do código ao lado do Menu 01; não é tela oficial (fora de `screens.md`).

- 02/12 (Figma): Sales 07b/07c/07e com os textos do código; dica do canvas removida (Pages 02, Tour Design editor 03); toasts de Ranking 02c/04d e Content 06e a 72 px do fundo; Join 01b "Reset this screen" pequeno e sem ícone.

- 02/12 (Figma, fechamento): Menu 01c com Remove page fantasma em vermelho e linha separadora; Dialogs 08 com Fit só ícone e selo Widgets; notas de design atualizadas (Menu 01c, Pages 02, Join 01b, Dialogs 08, Sales 07 e 12, Calendar 02e, Students 04, Ranking 02c).

## 02/12/2026: "programme" no Partners (código e Figma)
Decisão do Gustavo ("faça o recomendado" sobre a revisão do diff): inglês britânico também em "programme".

| Onde | Antes | Depois |
|---|---|---|
| `partners-admin.tsx` (aba, avisos, estado desligado) | Affiliate program · "Affiliate program is off/saved/is on" · "The program is off" · "Turn on the program" | Affiliate programme · "Affiliate programme is off/saved/is on" · "The programme is off" · "Turn on the programme" |
| Figma Partners 01, 01b, 01c, 01d, 01e, 01f, 01g, 02, 02b, 03, 03b, 03c | aba "Affiliate program", "The program is off", "Turn on the program" | "Affiliate programme", "The programme is off", "Turn on the programme" |
Nomes de quadros e notas (por exemplo "Partners · 03 Affiliate program") não mudaram: são nomes de tela citados no código. `sales-admin.tsx:110` e `lib/data/sales-page.ts:67` ainda dizem "program" e ficam para quando houver frase.
Também: `ui/button.tsx` (link desabilitado) e `pages-field.tsx` (janela de remover página no lugar de `confirm()`), ver `docs/decisoes-abertas.md` linha 51.
`scripts/partners-flow.mjs`: "Affiliate program" → "Affiliate programme", "The program is off" → "The programme is off", "Turn on the program" → "Turn on the programme" (8 linhas); 35 ok, 0 falhas a 1440.

## 02/12/2026: "programme" em Sales (código) e canvas do Partners (Figma)
Frase direta do Gustavo (02/12, 23:28Z): "Pode trocar 'program' por 'programme' em sales-admin.tsx e sales-page.ts".
| Onde | Antes | Depois |
|---|---|---|
| `sales/sales-admin.tsx:110` | The affiliate program, partner deals and partner earnings are all in Partners. | The affiliate programme, partner deals and partner earnings are all in Partners. |
| `lib/data/sales-page.ts:67` (texto padrão da página de vendas, usada também pela página pública do aluno) | Join a group and go through the program with others, week by week. | Join a group and go through the programme with others, week by week. |
| Figma Partners: nota 03b, rótulos "Tab · Affiliate program" (2 textos) e flow map (3 textos) | program | programme |
Nomes de quadros ("Partners · 03 Affiliate program") não mudaram. Identificadores de código (`AffiliateProgram`, `program`) não mudaram. Verificação: tsc e eslint sem erro; `sales-payments-flow` 48 ok e `offers-flow` 90 ok a 1440 na cópia 3100.
