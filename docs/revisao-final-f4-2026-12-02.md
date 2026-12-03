# Revisão final F4 — 02/12/2026

Estado salvo a cada etapa. Escopo atual (Gustavo, 02/12): fechar o código pendente do Admin, depois o Figma do Admin, e comparar tela por tela código ↔ Figma (Admin e Editor) em 1920 px, com localhost e a extensão do navegador. Sem commit, push nem deploy.

Ambiente da revisão: cópia isolada do working tree (build de produção) na porta 3100; cópia do HEAD c361048b na 3101; a 3000 não foi tocada.

## 1. Plano da comparação (fluxo → tela → nó Figma → código)

Ordem: Admin A01 a A15, depois Editor E01 a E06. Para cada tela: capturar o código (localhost, 1920) e o Figma (nó, escala cheia), colocar o par em `docs/figma-compare/<fluxo>/`, marcar **BATE** ou a diferença, e abrir divergência em `docs/maps/divergencias.md`. Coluna Status: `—` = não comparada.


## 2. Estado da rodada (atualizado 02/12)

**Ambiente:** build de produção em cópia isolada (porta 3100, working tree com as mudanças não commitadas); cópia do HEAD c361048b na 3101 (só serve de comparação para o que já existia no HEAD: vários scripts e telas são mais novos que o HEAD, então o baseline do HEAD é inconclusivo para eles). A 3000 não foi usada.

**Passou (nas 4 larguras, 390/768/1440/1920, salvo indicação):** ai-flow, calendar-flow (390 depois do ajuste do script), charts-flow, community-flow, content-flow, join-course-flow, livestreams-flow, onboarding-flow, overview-flow, partners-flow (29 OK com os 6 cenários novos), sales-payments-flow, settings-flow, students-flow, editor-pages, editor-flows (390 = só o aviso), editor-menu-style (390 e 768 depois do ajuste), ranking-flow (1440: 76 OK depois do ajuste); uma largura só: booking-link (7 OK na segunda vez), content-ecosystem, content-touch, content-v2, downloads-flow, forms-rule, getting-started-order, notifications-* (5 scripts), offers-flow, onboarding-review, overview-decisions, payouts-connect, sales-overview, selection-card, shared-foundation (4 larguras, 78 OK).

**Falhou:**
- `content-a11y`: contraste 4,09 (mín. 4,5) em 2 botões da aba da aula, aluno em Terminal claro (#62626a sobre #ebcfc0). Não é do Admin; Terminal não se mexe sem ordem. Decisão para o Gustavo (sugestão: escurecer o texto muted só nesse tema).
- `booking-link`: 3 FAIL na primeira passada (valor no store, Book a call, mesmo valor no Settings); passou 7/7 ao repetir no HEAD. Não repeti no working tree depois: **a repetir**.

**Corrigido nesta rodada (eram do script, não do app):**
- calendar-flow 390: a grade rola na horizontal e rolar fecha a prévia (de propósito); o script agora leva o evento para a tela, espera e toca.
- editor-flows 390 e editor-menu-style 390: abaixo de 768 não existe "Open the editor anyway" (`max-md:hidden`); os dois scripts agora só checam o aviso e param. Os links do aviso têm `role="button"`: o script procura por texto.
- editor-menu-style 768: o painel abre fechado; o script abre pelo trilho.
- ranking-flow: corrida entre o clique no menu e o Escape (RK-34); agora espera o menu abrir.

**Bench de widgets (`--layer full`, 324 células, 354 cards por célula, cópia isolada do working tree):** 324/324 células executadas, 0 overflow de página, **8 ocorrências em 2 achados**, os dois do mesmo widget: `countdown` (variantes `card`, larguras 4 e 8) com o botão "Save my spot" cortado (57% visível, `span.truncate` dentro do `div.flex.min-h-0` com overflow hidden) em pulse compact/compact, 1100 e 1440, escuro e claro. **Já falhava no HEAD? Não:** a mesma célula no HEAD (c361048b) deu 0 defeitos. A causa provável é a mudança não commitada em `widgets/catalog/content.tsx` (relógio do protótipo que começa em NOW, `tick` perto da linha 478): o Countdown mostra outro estado e o card fica mais alto que a área. É widget compartilhado (outra thread): não mexi. O `gate.mjs` não serve para a camada full (a linha de base é de 4 cenários em 1440 terminal): "Incomplete / report-only".

**Depois das autorizações do Gustavo:**
- Countdown card: o botão "Save my spot" ficou dentro de `<Drop level={1}>` (`widgets/catalog/content.tsx`, variante `card`), então some inteiro em vez de ser cortado quando o card é baixo. Bench do Countdown nos 4 tamanhos × 3 temas × claro/escuro × 3 densidades × 3 níveis de detalhe: 216/216 células, 0 defeitos (antes 8). Bench full completo não foi repetido.
- Chat replay (Livestreams 4): `Lesson.streamId` (`lib/data/learning.ts`), gravado em `saveStreamAsLesson`; aba "Chat replay" em `courses/lesson-tabs.tsx`; teste novo `scripts/livestreams-chat-replay.mjs` (3 OK em 1440). Acesso do aluno pelo Calendar e Home: **não feito** (os widgets de Calendar e Home do aluno leem eventos de exemplo fixos; ligar às lives guardadas é uma troca de fonte de dados em `widgets/catalog/calendar.tsx`, com risco para o bench; proponho fazer numa etapa própria).
- IA (consequência da mudança do Access): com a IA a partir do Core, o bloqueio de um aluno do Desk sem cota mostrava "Upgrade to Core". `student/ai-chat.tsx` agora procura o próximo tier **acima** do aluno (AI-12 volta a passar, ai-flow 16/16 em 390 e 1440).
- Figma Admin: toggle "A new marked-up chart" ligado e 6 textos "A reminder 15 minutes…" na Community; estilo `Admin/Label` registrado na Foundations (`Foundations · Text and paint styles`, linha `2893:2`).
- Figma Editor (autorizado): lixeira do Remove page já usa o ícone `Trash-can` (sem diferença); "N in total" e Report não existem na página Editor (nada a mudar). Pendente: Menu 01 (campos de nome deslocados e botão de lápis sem ícone, 84 px de largura em vez de ícone só: a instância `Admin / Menu row` guarda o layout antigo da base; precisa ajustar o componente, não só as instâncias).
- Chrome (extensão): conectada e abre o Figma (leva ~25 s e a página fica ocupada); usei para confirmar Students 01; o resto foi pelo `get_screenshot` (escala cheia), que é mais rápido e estável.

**Revalidação com build novo (working tree):** livestreams-flow 1920 e 390 (40/40), calendar-flow 1920 e 390 (46/46), partners 35, students 34, settings 19, ranking 76, community 24, downloads 35, booking-link 8, editor-flows 12, editor-menu-style 13, editor-pages 33, charts 53, content-flow 37, overview-flow 27, sales-payments 48, onboarding-flow 42, join-course 22, ai-flow 16 (depois do ajuste do ai-chat).

**Segunda rodada (autorizações seguintes e nova ordem):**
- Contraste das abas da aula (aluno, Terminal claro): abas fechadas usam `text-foreground/75` e a contagem herda a cor (`courses/lesson-tabs.tsx`); `content-a11y` 43 OK, 0 FAIL.
- Calendar e Home do aluno ligados às lives guardadas: `calendar/student-calendar.tsx` (`streamItems`, abrir leva à página da live) e `widgets/catalog/calendar.tsx` (`NextLive` usa a próxima live guardada; rodapé "Open the live page" / "Watch now"). Teste novo `scripts/livestreams-student-access.mjs`: 5 OK em 390, 768, 1440 e 1920. Fora desta etapa: as variantes week/timeline/news do widget seguem com a agenda de exemplo.
- Bench full antes desta mudança: 324/324 células, **0 defeitos** (o Countdown deixou de cortar). Depois (com o Calendar e a Home do aluno lendo as lives guardadas): 324/324 células, **0 defeitos**, 1296 avisos (mesmo número do antes), 0 overflow de página. O primeiro bench full (antes do ajuste do Countdown) tinha 8 ocorrências.
- Figma Admin: Content 01 (5 cards, contagem), Sales Coming up, Ranking 01, Settings (01 com Book a call), Calendar (subtítulo, 20 telas), Partners (Cancel dos diálogos e placeholder). Figma Editor: `Admin / Menu row` (lápis só ícone, 36 px) com antes/depois em `docs/figma-compare/editor-menu/`.

**Achados (para o Gustavo):** os links "Preview my platform" e "Back to the admin" do aviso de tela estreita saem como botões (`role="button"`) por causa do `Button` com `render={<Link/>}`; é do componente compartilhado `ui/button` (não mexi).

**Código alterado (sem commit):** `lib/data/livestreams.ts` (dedupe da live no Calendar exige o mesmo horário), `lib/data/access.ts` (IA a partir do 1º tier pago, autorizado), `components/public/sales-page.tsx` ("· Soon", autorizado), `admin/design/editor/grid-widget.tsx` e `drag-marks.tsx` (tokens no lugar de `#141416` e `#ff6b6b`), comentários `Figma '…'` em downloads, partners, ai, files-tab e livestreams, scripts (calendar, editor-flows, editor-menu-style, ranking, partners), docs (`ai-assistant.md`, `partners-flow.md`, `decisoes-abertas.md`, `maps/*`). tsc e eslint limpos; copy-scan: 11 ocorrências, todas antigas e fora destas mudanças.

**Figma (Admin):** "Open journal" oculto nos 7 perfis de Students; Charts 09 × Community 10 separados (seções 10 a 15 desceram 3420 px); novo estilo `Admin/Label` aplicado a 15 rótulos do drawer de Students (falta a Foundations); Alex Moreau já estava alinhado. Pendente: ícone da lixeira em Remove page (Editor).

**Falta:** npm run bench; comparação visual tela a tela (398 + 3 telas) em 1920 com a extensão do navegador; Community 1 e 2 (pedi o detalhe); reexportar `figma-components.tsv` pelo plugin; Foundations (`Admin/Label`).

## 3. Comparação visual, tela 01 de cada fluxo (código no 3100 × Figma, 1920 px)

Pares em `docs/figma-compare/<fluxo>/01-codigo-1920.png`, `01-figma-1920.png` e `01-lado-a-lado.png` (código à esquerda, Figma à direita). O código foi capturado da cópia isolada, que **não tem** a correção do dedupe do Calendar nem as mudanças do Pages (feitas depois). O Figma foi lido pelo `get_screenshot` do MCP (escala cheia), não pela extensão do navegador. **Só estas 22 telas foram comparadas (uma por fluxo); as outras ~380 ficam "—" na lista abaixo.**

| Fluxo | Tela Figma | Resultado | Diferença |
|---|---|---|---|
| Overview | `1485:64809` | BATE | O Figma mostra o gráfico com tooltip e barra em destaque (estado hover); o resto igual |
| Students | `1485:74515` | BATE | — |
| Journal | `1485:76771` | diferença (esperada) | Código: Coming soon; Figma: a tela completa de Requests (desenho do futuro) |
| Content | `1485:77491` | **diferença** | Cursos e números diferentes (Figma: Foundations 142/59%, Price action 38/9%, Futures A to Z, Order flow basics, upload em andamento e falha; Needs attention 2. Código: 98/62%, 165/45%, Live trade breakdowns, Risk lab; Needs attention 1) |
| Downloads | `1485:100232` | BATE | "Trading Desk and up" fica cortado no código e quebra em duas linhas no Figma |
| Calendar | `1485:101431` | **diferença** | Subtítulo "Livestreams, calls and news · 8 events" × "Lives, calls and news · 9 events"; eixo 08–20 × 08–18; o código tem mais eventos (Priya, Claims, FOMC, London) |
| Livestreams | `1485:102135` | BATE | Miniatura do próximo live é um degradê no Figma e escura no código |
| Charts | `1485:102745` | **diferença** | O código tem a barra de ferramentas de desenho à esquerda e os ícones sino, câmera e expandir; o Figma não |
| Community | `1485:103067` | **diferença** | "A new marked-up chart": Figma desligado, código ligado; texto "Heads-up 15 minutes…" × "A reminder 15 minutes…" |
| AI assistant | `1485:115709` | BATE | Código mostra o Coming soon (= Figma 00b); a 01 Personality é a tela futura |
| Sales | `1485:116217` | **diferença** | "Coming up": código 4 linhas com Jonas Pereira; Figma 5 linhas com Alex Moreau (Platinum 2 of 6) e Tom Okafor |
| Partners | `1485:117919` | **diferença** | Código "KAIRO20" e "Tool · Our partner"; Figma "MARCO20" e "Charts · Our partner" |
| Ranking | `1485:118297` | **diferença** | Nomes e tiers do pódio (Jonas Pereira 1:1 VIP, Ines Duarte × Jonas Weber Inner Circle, Priya Nair) e rodapé ("lessons and rules kept" × "lessons, journal entries and rules kept") |
| Settings | `1485:118931` | **diferença** | O card "Book a call" (Booking link) existe só no código |
| Editor · Style | `1438:31787` | BATE (estrutura) | Figma usa a Northline (laranja) e o código a Kairo (roxo): dados de exemplo; barra do topo em estados diferentes (Published × 2 changes) |
| Editor · Menu | `74:2596` | **diferença** | No Figma os nomes das linhas aparecem cortados à esquerda ("ome", "aybook") e faltam os lápis de renomear; o código tem os lápis |
| Editor · Pages | `62:1113` | BATE | — |
| Onboarding · Sign up 01 | `1485:136394` | diferença (corrigida no Figma) | O código mostra "Send code" desabilitado com o e-mail vazio (regra de formulários); o Figma mostrava habilitado. Figma: botão passou para `State=Disabled` em 02/12 |
| Onboarding · Getting started 01 | `1485:136480` | BATE (estrutura) | Estado e dados de exemplo diferentes (Figma: Lio, 0 de 5; código: Kairo, 1 de 5, menu com Overview) |
| Editor · Join | `133:8445` | não comparável | O Figma 01 é "Log in" e o código abre em "Subscribe"; estrutura do editor (telas à esquerda, inspetor à direita, Booking link) bate |
| Editor · Course | `2876:184192` | BATE (estrutura) | Northline (laranja) × Kairo (roxo): dados de exemplo |

**Estados do Partners (segunda rodada, 02/12):** `docs/figma-compare/partners/{02,01d,01e,01f}-*.png` (código × Figma, recorte do diálogo).
| Tela | Resultado | Diferença |
|---|---|---|
| 02 Add from catalogue (`1485:117936`) | BATE (estrutura) | O código lista 8 parceiros (rola); o Figma desenha 5 |
| 01d Add my own link (`2865:2`) | BATE depois da correção | O botão Cancel do rodapé aparecia como "+ Label ⌄" no Figma (corrigido nas 4 telas: "Cancel" sem ícones). O placeholder do código é `MARCO20` (o Figma voltou a ele) |
| 01e Not valid (`2866:123945`) | diferença | Código mostra o erro "Use a full link, starting with https://" sob o campo; o Figma só pinta as bordas de vermelho, sem o texto |
| 01f Couldn't save (`2866:124035`) | diferença | Ícone de aviso do código é um triângulo, o do Figma um círculo cortado; a caixa vermelha do Figma passa da borda direita do diálogo |

Divergências novas (11 a 18) em `docs/maps/divergencias.md`.

## 4. Cobertura da comparação pela extensão do Chrome (Claude in Chrome), 02/12 tarde

Método: a mesma extensão abre duas abas, o Figma (`node-id` da tela, `shift+2` enquadra; ~20 s por tela) e o localhost (cópia isolada na 3100, 1920+ px de largura de página); captura das duas pela extensão e leitura lado a lado. Capturas da extensão ficam na pasta de ferramentas da sessão (não foram copiadas para `docs/`); os pares em `docs/figma-compare/` são do `get_screenshot` + Playwright.

| Fluxo | Tela (Figma) | Pela extensão | Resultado |
|---|---|---|---|
| Students | 01 `1485:74515` | sim | BATE |
| Content | 01 `1485:77491` | sim | BATE (cards e contagem do código; resta o ícone do overlay do Foundations) |
| Downloads | 01 `1485:100232` | sim | BATE |
| Calendar | 01 `1485:101431` | sim | DIFERENÇA (contagem, eixo e eventos a mais no código) |
| Livestreams | 01 `1485:102135` | sim | BATE |
| Charts | 01 `1485:102745` | sim | DIFERENÇA (barra de desenho e ícones só no código) |
| Community | 01 `1485:103067` | sim | BATE (toggles ligados e textos iguais) |
| AI | 01 `1485:115709` | sim | BATE (o código mostra o Coming soon, que é a 00b do Figma) |
| Sales | 01 `1485:116217` | sim | BATE (Coming up com 4 linhas) |
| Partners | 01 `1485:117919` e 01e `2866:123945` | sim | BATE (01e com o texto de erro, sem ícone) |
| Ranking | 01 `1485:118297` | sim | BATE (nomes e tiers; o rodapé com "journal entries" espera o Journal) |
| Settings | 01 `1887:74561` (com Book a call) | sim | BATE |
| Overview | 01 `1485:64809` | sim | BATE (o Figma mostra o gráfico com tooltip, estado de hover) |
| Editor · Menu | 01 `74:2596` | sim | BATE depois da correção do `Admin / Menu row` (nomes visíveis e lápis; Northline × Kairo são dados de exemplo) |
| Students | 02 Profile `1485:74566` (drawer aberto na extensão) | sim | BATE (Pause access, Send a message, rótulos em caixa alta com `Admin/Label`, sem Open journal) |
| Downloads | 02 Upload a file `1485:100254` (drawer aberto na extensão) | sim | BATE |
| Calendar | 02 New event `1485:101520` (modal aberto na extensão) | sim | BATE |
| Calendar | 01e Event peek `1580:66290` (peek aberto na extensão) | sim | BATE (o Figma abre na live de Thu 13; mesmo cartão: Type, Who can join, Reminders, Edit, Cancel event, Start live) |
| Charts | 04 Mark up a chart `1485:102765` (modal aberto na extensão) | sim | BATE na estrutura; o código abre vazio e o Figma preenchido (divergência 3, decisão: manter) |
| Ranking | 04 Points & badges `1485:118364` (aba aberta na extensão) | sim | BATE |
| Editor Style/Pages, Onboarding | — | ainda não pela extensão (só `get_screenshot`) | — |

Total pela extensão em 02/12: 21 telas e estados. Todas as demais telas (estados b/c/d, cerca de 360) foram vistas só por `get_screenshot`/Playwright ou ainda não foram comparadas (ver as seções 2 e 3).

## Admin · 01 Onboarding
Rota no protótipo: `/signup, /admin/[coach]/getting-started`.

| ID Figma | Tela | Tipo | Código | Status |
|---|---|---|---|---|
| `1988:78157` | Onboarding · 00 Flow map | mapa do fluxo | — | — |
| `1485:136394` | Sign up · 01 Log in | passo | `src/app/(onboarding)/signup/page.tsx` | — |
| `2872:154870` | Sign up · 01b Log in · No account | estado ou variante | — | — |
| `2872:154889` | Sign up · 01c Log in · Couldn’t send code | estado ou variante | — | — |
| `1485:136402` | Sign up · 02 Create account | passo | `src/app/(onboarding)/signup/create/page.tsx` | — |
| `2872:154908` | Sign up · 02b Create account · E-mail already used | estado ou variante | — | — |
| `1485:136410` | Sign up · 03 Verify code | passo | `src/app/(onboarding)/signup/verify/page.tsx` | — |
| `2872:154927` | Sign up · 03b Verify code · Code doesn’t match | estado ou variante | — | — |
| `2872:154963` | Sign up · 03c Verify code · Code expired | estado ou variante | — | — |
| `2872:154999` | Sign up · 03d Verify code · Too many tries | estado ou variante | — | — |
| `1485:136418` | Sign up · 04 About you | passo | `src/app/(onboarding)/signup/about/page.tsx` | — |
| `1485:136459` | Sign up · 05 Name and language | passo | `src/app/(onboarding)/signup/name/page.tsx` | — |
| `1485:136480` | Getting started · 01 Start | passo | `src/components/prototype/flows.ts` | — |
| `1650:68502` | Help · 01 Chat with us | passo | — | — |
| `2872:156089` | Help · 01b Chat with us · Sam is typing | estado ou variante | — | — |
| `1485:136501` | Design · 01 Brand | passo | `src/components/admin/tour/editor-choices.ts` | — |
| `1650:68578` | Help · 02 Book a setup call | passo | — | — |
| `2872:156150` | Help · 02b Book a setup call · Time just taken | estado ou variante | — | — |
| `1485:136538` | Design · 02 Look | passo | — | — |
| `1485:138995` | Tour · Design editor · 01 Your design editor | passo | — | — |
| `1650:68654` | Help · 03 Have us set it up | passo | — | — |
| `1485:136572` | Design · 03 Layout | passo | — | — |
| `1485:139048` | Tour · Design editor · 02 Pages and widgets | passo | — | — |
| `1485:136612` | Getting started · 02 Design done | passo | — | — |
| `1485:139108` | Tour · Design editor · 03 Preview and publish | passo | — | — |
| `1485:137802` | Tour · Tier · 01 New tier | passo | — | — |
| `1485:137878` | Tour · Tier · 02 Name and price | passo | — | — |
| `1485:138919` | Tour · Tier · 02b Name and price · Free tier | estado ou variante | — | — |
| `1485:137951` | Tour · Tier · 03 What it includes | passo | — | — |
| `1485:138024` | Tour · Tier · 04 Tier created | passo | — | — |
| `1485:137781` | Getting started · 03 Tier done | passo | — | — |
| `1485:136633` | Tour · Course · 01 New course | passo | — | — |
| `1485:136672` | Tour · Course · 01b New course · Progress panel open | estado ou variante | — | — |
| `1485:136707` | Tour · Course · 02 Name your course | passo | — | — |
| `1485:136776` | Tour · Course · 03 Where are your videos | passo | — | — |
| `1485:136875` | Tour · Course · 04a Folder · Check your lessons | ramo | — | — |
| `1485:136974` | Tour · Course · 04b Links · Paste your links | ramo | — | — |
| `1485:137074` | Tour · Course · 04c No videos · Start blank | ramo | — | — |
| `2877:191955` | Tour · Course · 04d Open your course | estado ou variante | — | — |
| `1485:137173` | Tour · Course · 05a Open your first lesson (folder or links) | ramo | — | — |
| `1485:137279` | Tour · Course · 05b Add your first lesson (blank) | ramo | — | — |
| `1485:137385` | Tour · Course · 06 Add the video | passo | — | — |
| `1485:137484` | Tour · Course · 07 Name the lesson | passo | — | — |
| `1485:137583` | Tour · Course · 08 Make it visible | passo | — | — |
| `1485:138845` | Tour · Course · 08b Make it visible · Resume later | estado ou variante | — | — |
| `1485:137682` | Tour · Course · 09 First lesson live | passo | — | — |
| `1485:139232` | Tour · Course · 09b First lesson live · New platform | estado ou variante | — | — |
| `1485:138366` | Getting started · 04 Course done | passo | — | — |
| `1485:138101` | Tour · Payouts · 01 Connect payouts | passo | — | — |
| `1485:138149` | Tour · Payouts · 02 You are | passo | — | — |
| `1485:138194` | Tour · Payouts · 03 Bank account | passo | — | — |
| `1485:138239` | Tour · Payouts · 04 Identity check | passo | — | — |
| `1485:138284` | Tour · Payouts · 05 Payouts connected | passo | — | — |
| `1485:138763` | Tour · Payouts · 05b Payouts connected · ID in review | estado ou variante | — | — |
| `1485:138387` | Getting started · 05 Payouts done | passo | — | — |
| `1485:138408` | Tour · Legal · 01 Legal pages | passo | — | — |
| `1485:138470` | Tour · Legal · 02 Imprint | passo | — | — |
| `1485:138529` | Tour · Legal · 03 Check the templates | passo | — | — |
| `1485:138588` | Tour · Legal · 04 Legal pages done | passo | — | — |
| `1485:138650` | Getting started · 06 Legal done | passo | — | — |
| `1485:139184` | Getting started · 06b Legal done · Payouts skipped | estado ou variante | — | — |
| `1485:138671` | Tour · Go live · 01 Confirm and go live | passo | — | — |
| `1485:138740` | Tour · Go live · 01b Confirm and go live · Address taken | estado ou variante | — | — |
| `2872:156217` | Tour · Go live · 01c Confirm and go live · Couldn’t publish | estado ou variante | — | — |
| `1485:138694` | Tour · Go live · 02 You’re live | passo | — | — |
| `1485:138717` | Tour · Go live · 03 You’re live · Invite list | passo | — | — |

## Admin · 02 Overview
Rota no protótipo: `/admin/[coach]`.

| ID Figma | Tela | Tipo | Código | Status |
|---|---|---|---|---|
| `1986:77830` | Overview · 00 Flow map | mapa do fluxo | — | — |
| `1485:64809` | Overview · 01 Normal week | passo | — | — |
| `1485:71937` | Overview · 01b Running · New platform | estado ou variante | — | — |
| `1487:64232` | Overview · 01c Normal week · Chart default | estado ou variante | — | — |
| `1812:69689` | Overview · 01d Normal week · Questions | estado ou variante | — | — |
| `1812:71415` | Overview · 01e Normal week · Questions · Empty | estado ou variante | — | — |
| `1867:76763` | Overview · 01f Normal week · Remind sent | estado ou variante | — | — |
| `2845:120187` | Overview · 01i Normal week · Remind failed | estado ou variante | — | — |
| `2845:121901` | Overview · 01j Normal week · Live now | estado ou variante | — | — |
| `1956:83620` | Overview · 01g Normal week · Account menu | estado ou variante | — | — |
| `2043:82859` | Overview · 01h Normal week · Needs you today | estado ou variante | — | — |
| `1485:66568` | Overview · 02 Notifications | passo | `src/components/admin/notifications-menu.tsx` | — |
| `1485:73202` | Overview · 02b Notifications · Empty | estado ou variante | — | — |
| `1886:78392` | Overview · 02c Notifications · Offers | estado ou variante | — | — |
| `1485:68348` | Overview · 03 Search (⌘K) | passo | — | — |
| `1485:70121` | Overview · 03b Search (⌘K) · Empty | estado ou variante | — | — |
| `1887:82458` | Overview · 03c Search (⌘K) · Send offer | estado ou variante | — | — |
| `2845:113854` | Overview · 03d Search (⌘K) · No results | estado ou variante | — | — |
| `2845:115608` | Overview · 03e Search (⌘K) · Payments | estado ou variante | — | — |
| `2845:117362` | Overview · 03f Search (⌘K) · Settings | estado ou variante | — | — |

## Admin · 03 Students
Rota no protótipo: `/admin/[coach]/students`.

| ID Figma | Tela | Tipo | Código | Status |
|---|---|---|---|---|
| `1986:77929` | Students · 00 Flow map | mapa do fluxo | — | — |
| `1485:74515` | Students · 01 List | passo | — | — |
| `1485:74787` | Students · 01b List · No students yet | estado ou variante | — | — |
| `1485:74540` | Students · 01c List · Selected | estado ou variante | — | — |
| `1485:74566` | Students · 02 Profile | passo | `src/components/admin/students/student-profile.tsx` | — |
| `1887:79162` | Students · 02b Profile · Offer buyer | estado ou variante | — | — |
| `1485:74673` | Students · 02c Profile · Activity | estado ou variante | — | — |
| `1485:74700` | Students · 02d Profile · Notes | estado ou variante | — | — |
| `2008:85998` | Students · 02e Profile · Review menu | estado ou variante | — | — |
| `2008:86343` | Students · 02f Profile · Remove student | estado ou variante | — | — |
| `2840:109153` | Students · 02g Profile · Invited | estado ou variante | — | — |
| `1485:74593` | Students · 03 Import or invite | passo | `src/components/admin/students/import-dialog.tsx` | — |
| `1485:74727` | Students · 03b Import or invite · Choose | estado ou variante | — | — |
| `2840:109495` | Students · 03c Import or invite · Done | estado ou variante | — | — |
| `1485:74620` | Students · 04 Message | passo | `src/components/admin/students/student-message.tsx` | — |
| `2840:108835` | Students · 04b Message · Not joined yet | estado ou variante | — | — |
| `1485:74648` | Students · 01d List · No results | estado ou variante | — | — |

## Admin · 04 Journal & feedback
Rota no protótipo: `/admin/[coach]/journal (Coming soon)`.

| ID Figma | Tela | Tipo | Código | Status |
|---|---|---|---|---|
| `1986:78028` | Journal · 00 Flow map | mapa do fluxo | — | — |
| `1680:72979` | Journal · 00b Coming soon | estado ou variante | `src/components/admin/ui/coming-soon.tsx` | — |
| `1485:76771` | Journal · 01 Requests | passo | — | — |
| `1485:76795` | Journal · 02 Answer a request | passo | `src/components/admin/journal/journal-answer.tsx` | — |
| `1485:76811` | Journal · 03 Recording a video | passo | — | — |
| `1485:76834` | Journal · 04 Answered | passo | — | — |
| `1485:76949` | Journal · 04b Answered · New platform | estado ou variante | — | — |
| `1485:76858` | Journal · 05 Rules | passo | — | — |
| `1485:76884` | Journal · 06 New strategy | passo | — | — |
| `1485:76907` | Journal · 01c Requests · Nothing waiting | estado ou variante | — | — |
| `1628:66766` | Journal · 01b Requests · Overdue | estado ou variante | — | — |

## Admin · 05 Content
Rota no protótipo: `/admin/[coach]/content`.

| ID Figma | Tela | Tipo | Código | Status |
|---|---|---|---|---|
| `1986:78137` | Content · 00 Flow map | mapa do fluxo | — | — |
| `1485:77491` | Content · 01 List | passo | — | — |
| `1485:77525` | Content · 01b List · As table | estado ou variante | — | — |
| `1485:77554` | Content · 01c List · No courses yet | estado ou variante | — | — |
| `1485:77564` | Content · 02 New course · Course | passo | — | — |
| `2836:102740` | Content · 02c New course · Course · Name already used | estado ou variante | — | — |
| `1485:77633` | Content · 03 New course · Content (folder) | passo | — | — |
| `1485:77732` | Content · 04 Curriculum + uploads | passo | `src/components/admin/content/curriculum.tsx` | — |
| `1485:77810` | Content · 05 Lesson | passo | `src/components/admin/content/lesson-page.tsx` | — |
| `1683:73156` | Content · 05b Lesson · No thumbnail | estado ou variante | — | — |
| `1485:77877` | Content · 05c Lesson · Chapters | estado ou variante | — | — |
| `1485:77986` | Content · 05d Lesson · Quiz | estado ou variante | — | — |
| `1485:78219` | Content · 05e Lesson · Quiz · No quiz yet | estado ou variante | — | — |
| `1485:78072` | Content · 06 Course settings | passo | `src/components/admin/content/course-settings.tsx` | — |
| `2108:86560` | Content · 06b Course settings · Cover | estado ou variante | — | — |
| `2111:85232` | Content · 06c Course settings · Cover · No picture | estado ou variante | — | — |
| `2111:90809` | Content · 05g Lesson · Thumbnail picker | estado ou variante | — | — |
| `2835:102121` | Content · 05h Lesson · Files · Errors | estado ou variante | — | — |
| `1485:78131` | Content · 07 Publish review | passo | `src/components/admin/content/publish-review.tsx` | — |
| `1485:78191` | Content · 08 Preview as student | passo | `src/components/admin/content/student-preview.tsx` | — |
| `2835:102067` | Content · 08b Preview as student · Hidden lesson | estado ou variante | — | — |
| `2121:93221` | Content · 01d List · Course menu | estado ou variante | — | — |
| `2121:93337` | Content · 04b Curriculum · Lesson menu | estado ou variante | — | — |
| `2117:89700` | Content · 06d Course settings · Cover · Vertical | estado ou variante | — | — |
| `2121:93415` | Content · 06e Course settings · Cover · Updated | estado ou variante | — | — |

## Admin · 06 Downloads
Rota no protótipo: `/admin/[coach]/downloads`.

| ID Figma | Tela | Tipo | Código | Status |
|---|---|---|---|---|
| `1985:77830` | Downloads · 00 Flow map | mapa do fluxo | — | — |
| `1485:100232` | Downloads · 01 List | passo | — | — |
| `1485:100254` | Downloads · 02 Upload a file | passo | `src/components/admin/downloads/downloads-admin.tsx` | — |
| `1485:100289` | Downloads · 02b Upload a file · File chosen | estado ou variante | — | — |
| `2148:94579` | Downloads · 02c Upload a file · Type not allowed | estado ou variante | — | — |
| `2148:94984` | Downloads · 02d Upload a file · Too large | estado ou variante | — | — |
| `2148:95389` | Downloads · 02e Upload a file · Name already used | estado ou variante | — | — |
| `2148:95794` | Downloads · 02f Upload a file · Upload failed | estado ou variante | — | — |
| `1485:100278` | Downloads · 01b List · No files yet | estado ou variante | — | — |
| `2864:114229` | Downloads · 02g Upload a file · File is empty | estado ou variante | — | — |
| `2864:114637` | Downloads · 02h Upload a file · Version not valid | estado ou variante | — | — |
| `2864:115045` | Downloads · 02i Upload a file · Pick tiers | estado ou variante | — | — |

## Admin · 07 Calendar
Rota no protótipo: `/admin/[coach]/calendar`.

| ID Figma | Tela | Tipo | Código | Status |
|---|---|---|---|---|
| `1987:77830` | Calendar · 00 Flow map | mapa do fluxo | — | — |
| `1485:101431` | Calendar · 01 Week | passo | `src/components/admin/calendar/calendar-views.tsx` | — |
| `1485:101740` | Calendar · 01b Week · New platform | estado ou variante | — | — |
| `1579:69557` | Calendar · 01c Week · Overlap | estado ou variante | — | — |
| `1579:70017` | Calendar · 01d Month | estado ou variante | — | — |
| `1580:66290` | Calendar · 01e Week · Event peek | estado ou variante | `src/components/admin/calendar/admin-calendar.tsx` | — |
| `2872:157731` | Calendar · 01f Week · Cancel event | estado ou variante | — | — |
| `2872:157855` | Calendar · 01g Week · Cancel weekly event | estado ou variante | — | — |
| `1485:101520` | Calendar · 02 New event | passo | — | — |
| `2872:157979` | Calendar · 02b New event · Errors | estado ou variante | — | — |
| `2872:158137` | Calendar · 02c New event · Overlap | estado ou variante | — | — |
| `2872:158295` | Calendar · 02d New event · Couldn’t save | estado ou variante | — | — |
| `2874:30055` | Calendar · 02e New event · Seats and price | estado ou variante | — | — |
| `2874:30209` | Calendar · 02f New event · Pick tiers | estado ou variante | — | — |
| `1485:101644` | Calendar · 03 Call details | passo | — | — |
| `2872:158453` | Calendar · 03b Call details · Cancel call | estado ou variante | — | — |
| `2874:31325` | Calendar · 03c Call details · Reschedule overlaps | estado ou variante | — | — |
| `2874:31502` | Calendar · 03d Call details · Add a note | estado ou variante | — | — |
| `1485:101600` | Calendar · 04 Availability | passo | — | — |
| `2872:158618` | Calendar · 04b Availability · Window errors | estado ou variante | — | — |
| `1485:101626` | Calendar · 05 News | passo | — | — |

## Admin · 08 Livestreams
Rota no protótipo: `/admin/[coach]/livestreams`.

| ID Figma | Tela | Tipo | Código | Status |
|---|---|---|---|---|
| `1987:77934` | Livestreams · 00 Flow map | mapa do fluxo | — | — |
| `1485:102135` | Livestreams · 01 Coming up | passo | `src/components/admin/livestreams/livestreams-admin.tsx` | — |
| `1485:102320` | Livestreams · 01b Coming up · No livestreams yet | estado ou variante | — | — |
| `2851:9211` | Livestreams · 01c Coming up · Nothing live right now | estado ou variante | — | — |
| `2851:9229` | Livestreams · 01d Coming up · Recordings | estado ou variante | — | — |
| `2851:9343` | Livestreams · 01e Coming up · Row actions | estado ou variante | — | — |
| `1485:102166` | Livestreams · 02 Schedule a livestream | passo | `src/components/admin/livestreams/livestreams-admin.tsx` | — |
| `2851:9514` | Livestreams · 02b Schedule a livestream · Fix the errors | estado ou variante | — | — |
| `2851:9733` | Livestreams · 02c Schedule a livestream · Overlaps another event | estado ou variante | — | — |
| `2851:9952` | Livestreams · 02d Schedule a livestream · Couldn’t save | estado ou variante | — | — |
| `2851:10171` | Livestreams · 02e Schedule a livestream · Add to a course | estado ou variante | — | — |
| `2851:10390` | Livestreams · 02f Schedule a livestream · Editing | estado ou variante | — | — |
| `1485:102198` | Livestreams · 03 Studio · Connect OBS | passo | `src/components/admin/livestreams/stream-studio.tsx` | — |
| `2851:10609` | Livestreams · 03b Studio · Connect OBS · Checking | estado ou variante | — | — |
| `2851:10679` | Livestreams · 03c Studio · Connect OBS · OBS connected | estado ou variante | — | — |
| `2851:10749` | Livestreams · 03d Studio · Connect OBS · OBS error | estado ou variante | — | — |
| `1485:102219` | Livestreams · 04 Studio · Live | passo | — | — |
| `2851:10819` | Livestreams · 04b Studio · Live · End this livestream? | estado ou variante | — | — |
| `1485:102303` | Livestreams · 05 Ended · Save as a lesson | passo | `src/components/admin/livestreams/livestreams-admin.tsx` | — |
| `1485:102333` | Livestreams · 05b Ended · Making the recording | estado ou variante | — | — |
| `2851:10957` | Livestreams · 05c Ended · Recording ready | estado ou variante | — | — |
| `2851:11046` | Livestreams · 05d Ended · Couldn’t make the recording | estado ou variante | — | — |
| `2851:11135` | Livestreams · 05e Ended · Save as a lesson · No courses yet | estado ou variante | — | — |

## Admin · 09 Charts
Rota no protótipo: `/admin/[coach]/charts`.

| ID Figma | Tela | Tipo | Código | Status |
|---|---|---|---|---|
| `1987:78038` | Charts · 00 Flow map | mapa do fluxo | — | — |
| `1485:102745` | Charts · 01 Live chart | passo | `src/components/admin/charts/chart-workspace.tsx` | — |
| `1613:65231` | Charts · 01b Live chart · Level selected | estado ou variante | — | — |
| `1614:69693` | Charts · 02 Layouts | passo | `src/components/admin/charts/chart-workspace.tsx` | — |
| `1614:70063` | Charts · 03 Share snapshot | passo | — | — |
| `1485:102765` | Charts · 04 Mark up a chart | passo | — | — |
| `1485:102787` | Charts · 05 Settings | passo | — | — |
| `1485:102803` | Charts · 01c Live chart · No charts yet | estado ou variante | — | — |
| `2823:98412` | Charts · 02b Layouts · Rename layout | estado ou variante | — | — |
| `2824:98836` | Charts · 02c Layouts · Rename layout · Name is empty | estado ou variante | — | — |
| `2824:99323` | Charts · 02d Layouts · Rename layout · Name already used | estado ou variante | — | — |
| `2826:102094` | Charts · 04b Mark up a chart · Title and prices | estado ou variante | — | — |
| `2826:102848` | Charts · 04c Mark up a chart · No level and no note | estado ou variante | — | — |
| `2826:103549` | Charts · 04d Mark up a chart · No tier picked | estado ou variante | — | — |
| `2826:104257` | Charts · 04e Mark up a chart · Link not valid | estado ou variante | — | — |

## Admin · 10 Community
Rota no protótipo: `/admin/[coach]/community`.

| ID Figma | Tela | Tipo | Código | Status |
|---|---|---|---|---|
| `1987:78147` | Community · 00 Flow map | mapa do fluxo | — | — |
| `1485:103067` | Community · 01 Announcements | passo | — | — |
| `1485:103166` | Community · 01b Announcements · New platform | estado ou variante | — | — |
| `1485:103083` | Community · 02 New announcement | passo | — | — |
| `2872:161766` | Community · 02b New announcement · Errors | estado ou variante | — | — |
| `2872:161944` | Community · 02c New announcement · Discord not connected | estado ou variante | — | — |
| `2872:162122` | Community · 02d New announcement · Send later in the past | estado ou variante | — | — |
| `1485:103101` | Community · 03 Spaces & rules | passo | `src/components/admin/community/community-spaces.tsx` | — |
| `2874:38444` | Community · 03b Spaces & rules · New space | estado ou variante | — | — |
| `2874:38501` | Community · 03c Spaces & rules · Pick tiers | estado ou variante | — | — |
| `1485:103118` | Community · 04 Discord | passo | — | — |
| `1485:103136` | Community · 04b Discord · Not connected | estado ou variante | — | — |
| `2872:162300` | Community · 04c Discord · Disconnect | estado ou variante | — | — |
| `1620:67674` | Community · 05 Moderation | passo | `src/components/admin/community/community-moderation.tsx` | — |
| `2872:162433` | Community · 05b Moderation · Remove post | estado ou variante | — | — |
| `2874:38558` | Community · 05c Moderation · Nothing to review | estado ou variante | — | — |

## Admin · 11 AI assistant
Rota no protótipo: `/admin/[coach]/ai (Coming soon)`.

| ID Figma | Tela | Tipo | Código | Status |
|---|---|---|---|---|
| `1987:78251` | AI assistant · 00 Flow map | mapa do fluxo | — | — |
| `1680:73004` | AI assistant · 00b Coming soon | estado ou variante | — | — |
| `1485:115709` | AI assistant · 01 Personality | passo | — | — |
| `1485:115742` | AI assistant · 02 Knowledge | passo | — | — |
| `1485:115832` | AI assistant · 02b Knowledge · New platform | estado ou variante | — | — |
| `1485:115764` | AI assistant · 03 Features & quotas | passo | — | — |
| `1485:115781` | AI assistant · 04 Test & correct | passo | — | — |
| `1485:115800` | AI assistant · 05 Questions | passo | — | — |
| `1485:115853` | AI assistant · 05b Questions · New platform | estado ou variante | — | — |
| `2869:119449` | AI assistant · 02c Knowledge · File not accepted | estado ou variante | — | — |
| `2869:119557` | AI assistant · 02d Knowledge · File added | estado ou variante | — | — |

## Admin · 12 Sales & payments
Rota no protótipo: `/admin/[coach]/sales, /site/[coach]/offer/[id]`.

| ID Figma | Tela | Tipo | Código | Status |
|---|---|---|---|---|
| `1947:77406` | Sales · 00 Flow map | mapa do fluxo | — | — |
| `1485:116217` | Sales · 01 Overview | passo | `src/components/admin/sales/revenue.tsx` | — |
| `1485:116646` | Sales · 01b Overview · New platform | estado ou variante | — | — |
| `2032:85563` | Sales · 01c Overview · Payment alerts | estado ou variante | — | — |
| `2037:83191` | Sales · 01d Overview · Chart default | estado ou variante | — | — |
| `2056:83422` | Sales · 01e Overview · Members chart | estado ou variante | — | — |
| `1485:116245` | Sales · 02 Tiers & prices | passo | `src/components/admin/sales/tiers.tsx` | — |
| `1485:116674` | Sales · 02b Tiers & prices · New platform | estado ou variante | — | — |
| `1485:116294` | Sales · 03 Edit tier | passo | — | — |
| `1485:116560` | Sales · 03b Edit tier · Sales page tab | estado ou variante | — | — |
| `2006:77833` | Sales · 03c Edit tier · Offer only | estado ou variante | — | — |
| `2874:27985` | Sales · 03d Edit tier · Price not valid | estado ou variante | — | — |
| `1876:71176` | Sales · 04 Offers | passo | `src/components/admin/sales/offers.tsx` | — |
| `1885:78245` | Sales · 04b Offers · New platform | estado ou variante | — | — |
| `1880:75998` | Sales · 05 Edit offer | passo | — | — |
| `1892:76305` | Sales · 05b Edit offer · Link settings | estado ou variante | — | — |
| `2008:82879` | Sales · 05c Edit offer · Plan does not add up | estado ou variante | — | — |
| `1880:78095` | Sales · 06 Send offer link | passo | — | — |
| `1883:74159` | Sales · 07 Offer checkout | passo | `src/components/public/offer-checkout.tsx` | — |
| `1883:78492` | Sales · 07b Offer checkout · Link expired | estado ou variante | — | — |
| `1883:78604` | Sales · 07c Offer checkout · Link already used | estado ou variante | — | — |
| `1950:77406` | Sales · 07d Offer checkout · Card declined | estado ou variante | — | — |
| `1950:77477` | Sales · 07e Offer checkout · Offer unavailable | estado ou variante | — | — |
| `1485:116344` | Sales · 08 Groups | passo | `src/components/admin/sales/groups.tsx` | — |
| `1485:116694` | Sales · 08b Groups · New platform | estado ou variante | — | — |
| `2876:174393` | Sales · 08c Groups · End date before start | estado ou variante | — | — |
| `1485:116364` | Sales · 09 Access | passo | `src/components/admin/sales/access-overview.tsx` | — |
| `1485:116388` | Sales · 10 Sales page | passo | `src/components/admin/sales/sales-page-editor.tsx` | — |
| `1485:116413` | Sales · 11 Coupons | passo | `src/components/admin/sales/coupons.tsx` | — |
| `1485:116714` | Sales · 11b Coupons · New platform | estado ou variante | — | — |
| `1485:116433` | Sales · 12 New coupon | passo | `src/components/admin/sales/coupons.tsx` | — |
| `2874:23423` | Sales · 12b New coupon · Below the minimum price | estado ou variante | — | — |
| `1485:116455` | Sales · 13 Transactions | passo | `src/components/admin/sales/transactions.tsx` | — |
| `1485:116734` | Sales · 13b Transactions · New platform | estado ou variante | — | — |
| `1884:73419` | Sales · 13c Transactions · Instalments | estado ou variante | — | — |
| `2874:24186` | Sales · 13d Transactions · Refund | estado ou variante | — | — |
| `2876:175115` | Sales · 13e Transactions · Narrow screen | estado ou variante | — | — |
| `1485:116484` | Sales · 14 Payouts | passo | `src/components/admin/sales/payouts.tsx` | — |
| `2874:25466` | Sales · 14b Payouts · Change bank account · Invalid IBAN | estado ou variante | — | — |
| `1485:116539` | Sales · 15 Connect payouts | passo | — | — |

## Admin · 13 Partners
Rota no protótipo: `/admin/[coach]/partners`.

| ID Figma | Tela | Tipo | Código | Status |
|---|---|---|---|---|
| `1988:77830` | Partners · 00 Flow map | mapa do fluxo | — | — |
| `1485:117919` | Partners · 01 Deals | passo | — | — |
| `1485:118031` | Partners · 01b Deals · New platform | estado ou variante | — | — |
| `1485:117936` | Partners · 02 Add from catalogue | passo | — | — |
| `1485:117955` | Partners · 03 Affiliate program | passo | — | — |
| `1485:118046` | Partners · 03b Affiliate program · New platform | estado ou variante | — | — |
| `1485:118004` | Partners · 01c Deals · Partners off | estado ou variante | — | — |
| `2865:2` | Partners · 01d Add my own link | estado ou variante | — | — |
| `2866:123945` | Partners · 01e Add my own link · Not valid | estado ou variante | — | — |
| `2866:124035` | Partners · 01f Add my own link · Couldn’t save | estado ou variante | — | — |
| `2866:124125` | Partners · 01g Edit · Catalogue offer | estado ou variante | — | — |
| `2865:454` | Partners · 02b Add from catalogue · No match | estado ou variante | — | — |
| `2865:567` | Partners · 03c Affiliate program · Commission not valid | estado ou variante | — | — |

## Admin · 14 Ranking
Rota no protótipo: `/admin/[coach]/ranking`.

| ID Figma | Tela | Tipo | Código | Status |
|---|---|---|---|---|
| `1988:77929` | Ranking · 00 Flow map | mapa do fluxo | — | — |
| `1485:118297` | Ranking · 01 Leaderboard | passo | — | — |
| `1485:118419` | Ranking · 01b Leaderboard · New platform | estado ou variante | — | — |
| `2874:43754` | Ranking · 01c Leaderboard · Nothing yet | estado ou variante | — | — |
| `1485:118322` | Ranking · 02 Competitions | passo | `src/components/admin/ranking/competitions-tab.tsx` | — |
| `1485:118441` | Ranking · 02b Competitions · New platform | estado ou variante | — | — |
| `2873:165126` | Ranking · 02c Competitions · End now | estado ou variante | — | — |
| `1485:118342` | Ranking · 03 New competition | passo | `src/components/admin/ranking/competition-modal.tsx` | — |
| `2873:164908` | Ranking · 03b New competition · Errors | estado ou variante | — | — |
| `2873:165017` | Ranking · 03c New competition · Couldn’t save | estado ou variante | — | — |
| `1485:118364` | Ranking · 04 Points & badges | passo | `src/components/admin/ranking/points-tab.tsx` | — |
| `2873:165230` | Ranking · 04b Points & badges · Invalid points | estado ou variante | — | — |
| `2874:43508` | Ranking · 04c Points & badges · Badge name used | estado ou variante | — | — |
| `2874:43590` | Ranking · 04d Points & badges · Delete badge | estado ou variante | — | — |
| `2874:43672` | Ranking · 04e Points & badges · No action gives points | estado ou variante | — | — |

## Admin · 15 Settings
Rota no protótipo: `/admin/[coach]/settings?tab=…`.

| ID Figma | Tela | Tipo | Código | Status |
|---|---|---|---|---|
| `1988:78028` | Settings · 00 Flow map | mapa do fluxo | — | — |
| `1485:118931` | Settings · 01b General · Without booking link | estado ou variante | — | — |
| `1887:74561` | Settings · 01 General | passo | — | — |
| `1485:118966` | Settings · 02 Web address | passo | — | — |
| `1485:119001` | Settings · 03 E-mails | passo | — | — |
| `1842:76287` | Settings · 04 Notifications | passo | `src/components/admin/settings/settings-notifications.tsx` | — |
| `1485:119035` | Settings · 05 Legal pages | passo | — | — |
| `2873:166898` | Settings · 05b Legal pages · Imprint | estado ou variante | `src/components/admin/settings/settings-legal.tsx` | — |
| `1485:119070` | Settings · 06 Onboarding questions | passo | — | — |
| `1485:119249` | Settings · 07 Home in the first week | passo | — | — |
| `1485:119106` | Settings · 08 Invoices and VAT | passo | — | — |
| `1485:119141` | Settings · 09 Team and roles | passo | — | — |
| `2873:167184` | Settings · 09b Team and roles · Remove | estado ou variante | — | — |
| `1485:119176` | Settings · 10 Invite to the team | passo | — | — |
| `2873:167394` | Settings · 10b Invite to the team · Already on the team | estado ou variante | — | — |
| `2873:167561` | Settings · 10c Invite to the team · Team is full | estado ou variante | — | — |
| `1485:119213` | Settings · 11 Plan and invoices | passo | — | — |

## Editor · 01 Menu
Rota no protótipo: `/admin/[coach]/design`.

| ID Figma | Tela | Tipo | Código | Status |
|---|---|---|---|---|
| `1989:31921` | Menu · 00 Flow map | mapa do fluxo | — | — |
| `74:2596` | Menu · 01 Main | passo | — | — |
| `2879:44469` | Menu · 01b Main · New page | estado ou variante | — | — |
| `2879:44652` | Menu · 01c Main · Page options | estado ou variante | — | — |
| `2879:44835` | Menu · 01d Main · Name cleared | estado ou variante | — | — |

## Editor · 02 Style
Rota no protótipo: `/admin/[coach]/design`.

| ID Figma | Tela | Tipo | Código | Status |
|---|---|---|---|---|
| `1989:32015` | Style · 00 Flow map | mapa do fluxo | — | — |
| `1438:31787` | Style · 01 Brand | passo | — | — |
| `1454:37180` | Style · 01b Brand · Import from website | estado ou variante | `src/components/admin/design/fields/brand-fields.tsx` | — |
| `1454:37358` | Style · 01c Brand · Logo too large | estado ou variante | `src/components/admin/design/fields/brand-fields.tsx` | — |
| `2876:185281` | Style · 01d Brand · Import · Couldn’t read the site | estado ou variante | — | — |
| `2876:185471` | Style · 01e Brand · Import · Nothing to import | estado ou variante | — | — |
| `2876:185661` | Style · 01f Brand · Logo · Upload failed | estado ou variante | — | — |
| `1438:23356` | Style · 02 Theme · Terminal · Dark | passo | — | — |
| `1451:31287` | Style · 02b Theme · Terminal · Light | estado ou variante | — | — |
| `1438:29713` | Style · 02c Theme · Atelier | estado ou variante | — | — |
| `1451:31434` | Style · 02d Theme · Pulse | estado ou variante | — | — |
| `1438:29860` | Style · 02e Theme · Custom | estado ou variante | — | — |
| `1451:36655` | Style · 02f Theme · Switch | estado ou variante | `src/components/admin/design/editor/switch-look.tsx` | — |
| `1438:34732` | Style · 03 Layout | passo | `src/components/admin/design/editor/design-steps.tsx` | — |
| `1438:32676` | Style · 04 Type | passo | `src/components/admin/design/fields/type-fields.tsx`, `src/components/admin/design/options.ts` | — |
| `1438:33559` | Style · 05 Background | passo | `src/components/admin/design/fields/background-control.tsx` | — |
| `1454:37536` | Style · 05b Background · Image too small | estado ou variante | `src/components/admin/design/fields/background-control.tsx` | — |
| `1454:36867` | Style · 06 Search · Results | passo | — | — |
| `1455:35927` | Style · 07 Click to edit | passo | — | — |

## Editor · 03 Pages
Rota no protótipo: `/admin/[coach]/design/pages`.

| ID Figma | Tela | Tipo | Código | Status |
|---|---|---|---|---|
| `1989:32129` | Pages · 00 Flow map | mapa do fluxo | — | — |
| `62:1113` | Pages · 01 Pages | passo | — | — |
| `1413:22606` | Pages · 01b Pages · Search · Empty | estado ou variante | — | — |
| `1413:23391` | Pages · 01c Pages · Search · Results | estado ou variante | — | — |
| `1413:24163` | Pages · 01d Pages · Search · No results | estado ou variante | — | — |
| `81:3395` | Pages · 02 Widget selected | passo | — | — |
| `74:3146` | Pages · 03 All widgets | passo | — | — |

## Editor · 04 Join
Rota no protótipo: `/admin/[coach]/design (Join) e /site/[coach]/join`.

| ID Figma | Tela | Tipo | Código | Status |
|---|---|---|---|---|
| `1989:32228` | Join · 00 Flow map | mapa do fluxo | — | — |
| `133:8445` | Join · 01 Log in | passo | — | — |
| `2876:181137` | Join · 01c Log in · Invitation expired | estado ou variante | — | — |
| `133:9624` | Join · 01b Log in · Split | estado ou variante | — | — |
| `133:11108` | Join · 02 Sign up | passo | — | — |
| `2876:181203` | Join · 02b Sign up · Already on the list | estado ou variante | — | — |
| `2876:181269` | Join · 02c Sign up · Code doesn’t match | estado ou variante | — | — |
| `2876:181335` | Join · 02d Sign up · Code expired | estado ou variante | — | — |
| `2876:181401` | Join · 02e Sign up · New code sent | estado ou variante | — | — |
| `133:12323` | Join · 03 Subscribe | passo | — | — |
| `1929:31956` | Join · 03b Subscribe · Booking link | estado ou variante | — | — |
| `2876:181467` | Join · 03c Subscribe · Card declined | estado ou variante | — | — |
| `2876:181516` | Join · 03d Subscribe · Bank asks to confirm | estado ou variante | — | — |
| `2876:181565` | Join · 03e Subscribe · Coupon doesn’t exist | estado ou variante | — | — |
| `2876:181614` | Join · 03f Subscribe · Booking link needs https | estado ou variante | — | — |

## Editor · 05 Menus and dialogs
Rota no protótipo: `/admin/[coach]/design`.

| ID Figma | Tela | Tipo | Código | Status |
|---|---|---|---|---|
| `1989:32327` | Menus and dialogs · 00 Flow map | mapa do fluxo | — | — |
| `1132:9922` | Top bar · 01 Page menu | passo | — | — |
| `1132:10438` | Canvas · 01 Layout for | passo | — | — |
| `1132:10610` | Dialogs · 01 Earlier versions | passo | — | — |
| `1132:11285` | Pages panel · 01 On this page | passo | — | — |
| `1132:10094` | Top bar · 02 More menu | passo | — | — |
| `1141:16498` | Canvas · 02 Tablet | passo | — | — |
| `1132:10782` | Dialogs · 02 Save as template | passo | — | — |
| `1141:15124` | Pages panel · 02 Category open | passo | — | — |
| `1132:10266` | Top bar · 03 Preview as | passo | — | — |
| `1141:17487` | Canvas · 03 Phone | passo | — | — |
| `1132:10954` | Dialogs · 03 Back to the original design | passo | — | — |
| `1141:15246` | Pages panel · 03 Course page | passo | — | — |
| `1222:25026` | Top bar · 04 Publish failed | passo | — | — |
| `1222:24848` | Canvas · 04 Preview loading | passo | — | — |
| `1222:25204` | Top bar · 05 All published | passo | — | — |
| `2876:178170` | Top bar · 06 Published | passo | — | — |
| `2876:178320` | Top bar · 07 Booking link needs https | passo | — | — |
| `2876:178470` | Top bar · 08 Booking link not saved | passo | — | — |
| `2876:40768` | Dialogs · 04 Earlier versions · With versions | passo | — | — |
| `2876:40920` | Dialogs · 05 Version restored | passo | — | — |
| `2876:41072` | Dialogs · 06 Version already current | passo | — | — |
| `2876:41224` | Dialogs · 07 Couldn’t restore | passo | — | — |
| `2876:188482` | Dialogs · 08 All pages | passo | — | — |
| `2880:47437` | Arrange · 01 Toasts | passo | — | — |
| `2880:47596` | Narrow screen · 01 Notice | passo | — | — |
| `2880:47651` | Narrow screen · 02 Notice · Phone | passo | — | — |

## Editor · 06 Course
Rota no protótipo: `/admin/[coach]/design (Course) e /c/[coach]/courses/[id]`.

| ID Figma | Tela | Tipo | Código | Status |
|---|---|---|---|---|
| `2876:184159` | Course · 00 Flow map | mapa do fluxo | — | — |
| `2876:184192` | Course · 01 Course page | passo | — | — |
| `2876:184556` | Course · 01b Course page · Section hidden | estado ou variante | — | — |

## Lacunas conhecidas

## Telas do Figma ainda fora do mapa (achado de 02/12)
Existem no Figma e não em `figma-screens.tsv` (exportado em 21/11): `2088:827` Content · 05f Lesson · Files; `2119:90094` Content · 02b New course · Course · Your own picture; `2861:3133` Livestreams · 02g Schedule a livestream · Pick at least one tier. Entram na comparação e no mapa.


## 5. Notas da quarta rodada (02/12, noite)
- Calendar 01 no Figma agora tem o eixo até 20:00 e os 5 eventos a mais; as variantes 01b a 05 (cópias do layout com fundo desfocado) **não** receberam o novo eixo nem os eventos: a diferença só aparece no fundo de cada estado.
- O código passou a contar 9 eventos na semana (a live das 15:30 voltou com o dedupe); o Figma 01 diz "9 events this week" e a quinta "5 events".
- `Admin / Callout` Tone=Danger usa agora o triângulo (23 instâncias, 21 telas).
- Content 01, overlay do Foundations: continua com o círculo de progresso (ver divergência 29).
- Partes B e C da exportação dos mapas: C conferida por contagem, B não recalculada.
- Estados b/c/d: as 21 telas pela extensão são as listadas na seção 4; o restante não foi pareado visualmente nesta rodada (os cenários estão nos scripts).

## 6. Lista dos estados de maior risco para a extensão (mudaram em 02/12)

Ordem: por fluxo. Coluna Status: `extensão` = pareado pela extensão (Figma + localhost 3100); `—` = pendente. Os já pareados nas seções 4 e 5 não se repetem aqui.

| # | Fluxo | Estado (Figma) | Por que mudou | Status |
|---|---|---|---|---|
| 1 | Students | 02e Review menu `2008:85998` | rótulos `Admin/Label`, botão Open journal oculto | **extensão: BATE** (menu Send payment link, Retry now, Pause access, Mark as reviewed, Remove student; Figma usa Marco Bellini, código Alex) |
| 2 | Students | 02b Offer buyer `1887:79162` | idem | — |
| 3 | Students | 02f Remove student `2008:86343` | idem | captura: **BATE** (modal "Remove <nome>?" com Cancel e Remove student; dados de exemplo diferentes) |
| 4 | Students | 02g Invited `2840:109153` | idem | captura: **BATE** (idêntico) |
| 5 | Content | 05d Lesson · Quiz `1485:77986` | `Admin / Sortable row` reta | — |
| 6 | Content | 03 New course · Content (folder) `1485:77633` | idem | — |
| 7 | Livestreams | 02b Fix the errors `2851:9514` | cenários LS-N*, Cancel/ícones | captura: **BATE** (Fix the errors: título vazio com "Add a title."; o Figma soma o erro de horário) |
| 8 | Livestreams | 03 Studio · Connect OBS `1485:102198` | botões só-ícone | **extensão: BATE** (Looking for OBS…, Connect OBS com Server, Stream key, Check the connection) |
| 9 | Livestreams | 04 Studio · Live `1485:102219` | idem | — |
| 10 | Livestreams | 05 Ended · Save as a lesson `1485:102303` | Chat replay | — |
| 11 | Sales | 04 Offers `1876:71176` | botões só-ícone corrigidos | **extensão: BATE** (3 ofertas, botões de ícone visíveis; o código lista 14 linhas, o Figma 4) |
| 12 | Sales | 05 Edit offer `1880:75998` | idem | captura: **BATE** (Edit offer com Offer e Link settings; Silver × Gold são dados) |
| 13 | Sales | 13 Transactions `1485:116455` | idem | — |
| 14 | Charts | 01b Level selected `1613:65231` | botões só-ícone | captura: **BATE** (nível selecionado com "Example level… Alert students, Edit level") |
| 15 | Charts | 02 Layouts `1614:69693` | idem | captura: **BATE** (menu Layouts) |
| 16 | Charts | 03 Share snapshot `1614:70063` | idem | captura: **BATE** (Copy link, Post to community, Download image) |
| 17 | Charts | 04b Title and prices `2826:102094` | idem | — |
| 18 | Partners | 01d Add my own link `2865:2` | Cancel e placeholder | ver §3 (captura) |
| 19 | Partners | 01f Couldn't save `2866:124035` | Callout | ver §3 (captura) |
| 20 | Community | 02 New announcement `1485:103083` | texto "A reminder…" | captura: diferença **corrigida**: faltava o campo Space (# general) no Figma; adicionado em 02, 02b, 02c e 02d |
| 21 | Community | 03 Spaces & rules `1485:103101` | `Admin / Sortable row` | **extensão: BATE** (4 espaços com linhas retas, Community rules) |
| 22 | Settings | 06 Onboarding questions `1485:119070` | Sortable row | captura: **BATE**; o texto de boas-vindas do Figma foi trocado pelo do código |
| 23 | Editor | Menu 01b New page `2879:44469` | `Admin / Menu row` | captura: **BATE** (linha "New page" em edição) |
| 24 | Editor | Menu 01c Page options `2879:44652` | idem | — |
| 25 | Editor | Menu 01d Name cleared `2879:44835` | idem | — |
| 26 | Calendar | 03 Call details `1485:101644` | botões só-ícone | — |
| 27 | Calendar | 04 Availability `1485:101600` | idem | **extensão: BATE na estrutura**; dados: o Figma tem Wed ligado (09:00–12:00) e o código só Tue/Thu/Fri |
| 28 | Overview | 01h Needs you today `2043:82859` | dados Alex/Tom | — |
| 29 | Onboarding | Sign up 01 `1485:136394` | botão desabilitado | — |

### Contagem exata da cobertura em 02/12 (quinta rodada)
- **Pela extensão do Chrome (Figma e localhost nas duas abas):** 26 telas/estados: seção 4 (Students 01 e 02, Content 01, Downloads 01 e 02, Calendar 01, 02, 01e, Livestreams 01, Charts 01 e 04, Community 01, AI 01, Sales 01, Partners 01 e 01e, Ranking 01 e 04, Settings 01, Overview 01, Editor Menu 01) + 5 da lista (Students 02e, Sales 04, Community 03, Livestreams 03, Calendar 04). BATEM 24; DIFERENÇA 2 (Calendar 01, corrigida depois; AI 01 esperada).
- **Por captura (Figma `get_screenshot` + Playwright no localhost):** 10 estados da lista (Students 02f e 02g, Charts 01b, 02 e 03, Sales 05, Settings 06, Editor Menu 01b, Community 02, Livestreams 02b) + as 22 telas 01 + 4 do Partners (seção 3): todos BATEM na estrutura; 2 diferenças de conteúdo encontradas e corrigidas (Settings 06: texto de boas-vindas; Community 02: faltava o campo Space).
- **Ainda sem pareamento visual:** da lista dos 29: Content 05d e 03, Menu 01c e 01d, Charts 04b, Calendar 03, Overview 01h, Sign up 01, Students 02b e Partners 01d/01f (só captura da seção 3). Dos ~400 estados do Admin e Editor, ~350 só têm cobertura dos scripts.
- Calendar: eixo até 20:00 e eventos replicados nas 15 variantes com grade (01b a 03d); 01d Month, 04, 04b e 05 não têm grade de semana.
- Content 01 overlay do Foundations: decisão de não alterar o componente (a mudança afetaria 21 instâncias em 7 telas de Content e Tour); registrado na divergência 29.

### Rodada 6 (02/12): Content 01 aceito e comparação de texto em lote
- Content 01 overlay do Foundations: aceito como está (decisão do Gustavo via coordenador). Divergência 29 vira "mantida".
- Lote de texto: 382 telas do Figma lidas pelo MCP e 740 frases comparadas com o código; 109 não achadas, 24 eram diferenças reais e foram corrigidas no Figma, ~20 ficam abertas com sugestão em `docs/figma-compare/texto-2026-12-02.md` (T1 a T20). A leitura cobre conteúdo, não layout.
- Estados da lista de risco ainda sem pareamento **visual** (extensão ou captura): Content 05d e 03, Menu 01c e 01d, Charts 04b, Calendar 03, Overview 01h, Sign up 01, Students 02b, Partners 01d e 01f. O texto de todos eles foi conferido no lote; falta só o layout lado a lado.
- Não executado nesta rodada: captura em lote (Playwright + `get_screenshot`) das ~350 telas; troquei por leitura de texto porque cada par visual exige abrir duas imagens.

### Rodada 7 (02/12): decisões T1 a T5 e pareamento pela extensão
- Aplicadas as decisões: Ranking com toast e Undo (Figma 02c e 04d), vazio do grupo no código com cenário RK-05, 6 textos do Figma alinhados ao código. `tsc` e `eslint` limpos; `ranking-flow.mjs` RK-05 passa em 390 e 1440 (cópia isolada 3100).
- Extensão: 8 estados pareados (3 batem, 5 com diferença); acumulado 34 (27 batem, 7 diferem). Tabela em `docs/figma-compare/extensao-rodada7-2026-12-02.md`.
- Não executado: Content 05d e Menu 01d pela extensão; captura visual em lote das ~350 telas restantes (o texto delas foi coberto por `texto-2026-12-02.md`). Não existe script de copy-scan no repositório; a varredura de texto foi a do doc `texto-2026-12-02.md`.
- Não rodei de novo os outros scripts de fluxo: a mudança de código desta rodada é só o vazio do Ranking.

### Rodada 8 (02/12): extensão corrigida, lote visual, revalidação
- **Figma segue o código nas 5 diferenças da extensão:** Calendar 03 (1 de 2 chamadas, rótulos e passos numerados), Students 02b (linhas Group e Extra access), Partners 01d e 01f (dica do Deal e "Everyone"), Menu 01c (grade de 10 ícones no popover), Content 03 (4º vídeo do módulo 1).
- **Lote visual:** 21 pares por aba (Figma `get_screenshot` × Playwright 1920), 11 batem e 10 diferem; 4 estados alterados do Ranking pareados com as capturas instrumentadas (vazio do grupo, encerrar, selo repetido). Registro em `docs/figma-compare/lote-visual-2026-12-02.md` e `docs/figma-compare/ranking/alt/`.
- **Código alterado:** Ranking, leaderboard de grupo sem alunos agora é um estado vazio (`EmptyState`, como o Figma 01c) com o botão Show all groups; `tsc` e `eslint` limpos.
- **Revalidação (cópia isolada, build novo):** todos os scripts de fluxo a 390 e 1440 sem FAIL (overview, students, content, calendar, livestreams, charts, community, partners, ranking, settings, sales-payments, downloads, ai, onboarding); amostra com contagem: students 34 OK, overview 27 OK, ranking 77 OK (390) e 76 OK (1440). `copy-scan.mjs`: 11 ocorrências, todas falsos positivos de classe Tailwind com `!` ou textos já conhecidos ("Welcome!" do onboarding do aluno, "Ready to go live", "Please review this trade." do Journal do aluno).
- **Estados sem pareamento visual:** `docs/figma-compare/pendente-rodada-precisa.md` (302 de 380 telas, por fluxo, com nó e rota).
- **Divergência nova, em todo o Figma:** os toasts estão no canto inferior esquerdo nas telas do Figma (Overview, Content, AI e as duas novas do Ranking) e no canto inferior direito no código. Aberta (decisão 31).

- **Bench de widgets (full, cópia isolada, build novo):** 324 células, 0 overflow de página, 0 defeitos, 1296 avisos (igual às rodadas anteriores).

### Rodada 9 (02/12): decisões recomendadas e auditoria
- **Figma, etapa 2:** Sales 10 (prévia escura nativa), `Admin / _Base Callout` com `Show Secondary Action` (Community 04), Sales 04, 08, 09 e 13 com as linhas do código, Calendar 04 e 05, Ranking 02 e 04 a 04d (menu do selo), toasts à direita.
- **Auditoria de valores soltos nas peças alteradas** (Sales 04/08/09/13, Community 04, Calendar 03/04/05, Ranking 02c/04/04d, Students 02b, Partners 01d, Content 03, Menu 01c): 0 preenchimentos ou contornos sólidos sem variável. O popover do Menu 01c e a grade de ícones tiveram o espaçamento ligado a `space/4` e `space/8`. A prévia da Sales 10 usa cores fixas por ser prévia do produto (território do Terminal). A varredura é a do próprio arquivo (a dos scripts do projeto não existe neste Mac); não conferi raios nem tipografia das peças novas além do que vem dos componentes.
- **Foundations:** não houve variável nova nesta rodada, então a folha não mudou.
- **`ui/button.tsx`:** pendente da frase do Gustavo na conversa do projeto; arquivo intacto.
- **Content, rodada precisa:** `docs/figma-compare/content/rodada-precisa-2026-12-02.md` (1 bate, 2 diferem por dados ou toast × linha de erro, 1 sem par).
- **`ui/button.tsx` (autorizado pelo Gustavo em mensagem direta):** `Button` com `render` e `href` agora entrega o próprio link, com as mesmas classes e sem `role="button"`. `tsc` e `eslint` limpos; na cópia isolada os links do aviso de tela estreita saem como `A` com papel de link ("Preview my platform", "Back to the admin"). Scripts: editor-flows 390 (2 OK) e 1440 (12 OK), editor-menu-style 390 (3 OK) e 1440 (13 OK), tabs-motion 390 (175 OK) e 1440 (174 OK, 1 FAIL de tempo no thumb de partners a 70 ms, o mesmo de antes), forms-rule rodou mas não exercitou nada ("0 ok, 0 fail"; não é prova). O bench não foi repetido para essa mudança; `widgets/catalog/featured.tsx` usa o componente com `Link`.
- **Maps:** `components-screens.mjs` e `tokens.mjs` rodados depois de atualizar `figma-components.tsv` (Callout com `Show Secondary Action`); `figma-flow-maps.json` não foi reexportado (os frames de Flow map não mudaram).

