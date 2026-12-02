# Mapa de telas (Figma × rotas)

Gerado por `scripts/maps/components-screens.mjs` em 2026-12-02, commit c361048b. Figma: arquivo XWHeEdjEiY6gWmrsg0vFIZ, dados exportados em 21/11/2026 pelo MCP (pasta `docs/maps/data`). Não editar à mão: atualizar os dados e rodar de novo. Mudanças ficam em `docs/maps/CHANGELOG.md`.

402 telas: 325 no Admin e 77 no Editor. Toda tela tem uma nota `Note · <nome>` 40 px abaixo, em português. Convenção de nomes e disposição: skill `tradehub-figma` e `docs/maps/README.md`.

Tipo: **mapa do fluxo** = `00 Flow map`, primeira coluna de cada seção; **passo** = número sem letra; **estado ou variante** = número + letra (b, c…) empilhado na coluna da base; **ramo** = caminhos paralelos (a, b, c), cada um na sua linha com `Label · Branch`. Link para abrir: `https://www.figma.com/design/XWHeEdjEiY6gWmrsg0vFIZ/Tradehub?node-id=<ID com - no lugar de :>`.

## Admin · 01 Onboarding

Rota no protótipo: `/signup, /admin/[coach]/getting-started`.

| ID | Tela | Tipo | Citada no código | Controlador do protótipo |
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
| `1485:136480` | Getting started · 01 Start | passo | `src/components/prototype/flows.ts` | sim |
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

| ID | Tela | Tipo | Citada no código | Controlador do protótipo |
|---|---|---|---|---|
| `1986:77830` | Overview · 00 Flow map | mapa do fluxo | — | — |
| `1485:64809` | Overview · 01 Normal week | passo | — | sim |
| `1485:71937` | Overview · 01b Running · New platform | estado ou variante | — | sim |
| `1487:64232` | Overview · 01c Normal week · Chart default | estado ou variante | — | sim |
| `1812:69689` | Overview · 01d Normal week · Questions | estado ou variante | — | sim |
| `1812:71415` | Overview · 01e Normal week · Questions · Empty | estado ou variante | — | sim |
| `1867:76763` | Overview · 01f Normal week · Remind sent | estado ou variante | — | sim |
| `2845:120187` | Overview · 01i Normal week · Remind failed | estado ou variante | — | sim |
| `2845:121901` | Overview · 01j Normal week · Live now | estado ou variante | — | sim |
| `1956:83620` | Overview · 01g Normal week · Account menu | estado ou variante | — | sim |
| `2043:82859` | Overview · 01h Normal week · Needs you today | estado ou variante | — | sim |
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

| ID | Tela | Tipo | Citada no código | Controlador do protótipo |
|---|---|---|---|---|
| `1986:77929` | Students · 00 Flow map | mapa do fluxo | — | — |
| `1485:74515` | Students · 01 List | passo | — | sim |
| `1485:74787` | Students · 01b List · No students yet | estado ou variante | — | sim |
| `1485:74540` | Students · 01c List · Selected | estado ou variante | — | sim |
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
| `1485:74648` | Students · 01d List · No results | estado ou variante | — | sim |

## Admin · 04 Journal & feedback

Rota no protótipo: `/admin/[coach]/journal (Coming soon)`.

| ID | Tela | Tipo | Citada no código | Controlador do protótipo |
|---|---|---|---|---|
| `1986:78028` | Journal · 00 Flow map | mapa do fluxo | — | — |
| `1680:72979` | Journal · 00b Coming soon | estado ou variante | `src/components/admin/ui/coming-soon.tsx` | sim |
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

| ID | Tela | Tipo | Citada no código | Controlador do protótipo |
|---|---|---|---|---|
| `1986:78137` | Content · 00 Flow map | mapa do fluxo | — | — |
| `1485:77491` | Content · 01 List | passo | — | sim |
| `1485:77525` | Content · 01b List · As table | estado ou variante | — | sim |
| `1485:77554` | Content · 01c List · No courses yet | estado ou variante | — | sim |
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
| `2121:93221` | Content · 01d List · Course menu | estado ou variante | — | sim |
| `2121:93337` | Content · 04b Curriculum · Lesson menu | estado ou variante | — | — |
| `2117:89700` | Content · 06d Course settings · Cover · Vertical | estado ou variante | — | — |
| `2121:93415` | Content · 06e Course settings · Cover · Updated | estado ou variante | — | — |
| `2088:827` | Content · 05f Lesson · Files | estado ou variante | `src/components/admin/content/files-tab.tsx` | — |
| `2119:90094` | Content · 02b New course · Course · Your own picture | estado ou variante | — | — |

## Admin · 06 Downloads

Rota no protótipo: `/admin/[coach]/downloads`.

| ID | Tela | Tipo | Citada no código | Controlador do protótipo |
|---|---|---|---|---|
| `1985:77830` | Downloads · 00 Flow map | mapa do fluxo | — | — |
| `1485:100232` | Downloads · 01 List | passo | `src/components/admin/downloads/downloads-admin.tsx` | sim |
| `1485:100254` | Downloads · 02 Upload a file | passo | `src/components/admin/downloads/downloads-admin.tsx` | — |
| `1485:100289` | Downloads · 02b Upload a file · File chosen | estado ou variante | — | — |
| `2148:94579` | Downloads · 02c Upload a file · Type not allowed | estado ou variante | — | — |
| `2148:94984` | Downloads · 02d Upload a file · Too large | estado ou variante | — | — |
| `2148:95389` | Downloads · 02e Upload a file · Name already used | estado ou variante | — | — |
| `2148:95794` | Downloads · 02f Upload a file · Upload failed | estado ou variante | — | — |
| `1485:100278` | Downloads · 01b List · No files yet | estado ou variante | — | sim |
| `2864:114229` | Downloads · 02g Upload a file · File is empty | estado ou variante | — | — |
| `2864:114637` | Downloads · 02h Upload a file · Version not valid | estado ou variante | — | — |
| `2864:115045` | Downloads · 02i Upload a file · Pick tiers | estado ou variante | — | — |

## Admin · 07 Calendar

Rota no protótipo: `/admin/[coach]/calendar`.

| ID | Tela | Tipo | Citada no código | Controlador do protótipo |
|---|---|---|---|---|
| `1987:77830` | Calendar · 00 Flow map | mapa do fluxo | — | — |
| `1485:101431` | Calendar · 01 Week | passo | `src/components/admin/calendar/calendar-views.tsx` | sim |
| `1485:101740` | Calendar · 01b Week · New platform | estado ou variante | — | sim |
| `1579:69557` | Calendar · 01c Week · Overlap | estado ou variante | — | sim |
| `1579:70017` | Calendar · 01d Month | estado ou variante | — | sim |
| `1580:66290` | Calendar · 01e Week · Event peek | estado ou variante | `src/components/admin/calendar/admin-calendar.tsx` | sim |
| `2872:157731` | Calendar · 01f Week · Cancel event | estado ou variante | — | sim |
| `2872:157855` | Calendar · 01g Week · Cancel weekly event | estado ou variante | — | sim |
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

| ID | Tela | Tipo | Citada no código | Controlador do protótipo |
|---|---|---|---|---|
| `1987:77934` | Livestreams · 00 Flow map | mapa do fluxo | — | — |
| `1485:102135` | Livestreams · 01 Coming up | passo | `src/components/admin/livestreams/livestreams-admin.tsx` | sim |
| `1485:102320` | Livestreams · 01b Coming up · No livestreams yet | estado ou variante | — | sim |
| `2851:9211` | Livestreams · 01c Coming up · Nothing live right now | estado ou variante | — | sim |
| `2851:9229` | Livestreams · 01d Coming up · Recordings | estado ou variante | — | sim |
| `2851:9343` | Livestreams · 01e Coming up · Row actions | estado ou variante | — | sim |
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
| `2861:3133` | Livestreams · 02g Schedule a livestream · Pick at least one tier | estado ou variante | — | — |

## Admin · 09 Charts

Rota no protótipo: `/admin/[coach]/charts`.

| ID | Tela | Tipo | Citada no código | Controlador do protótipo |
|---|---|---|---|---|
| `1987:78038` | Charts · 00 Flow map | mapa do fluxo | — | — |
| `1485:102745` | Charts · 01 Live chart | passo | `src/components/admin/charts/chart-workspace.tsx` | sim |
| `1613:65231` | Charts · 01b Live chart · Level selected | estado ou variante | — | sim |
| `1614:69693` | Charts · 02 Layouts | passo | `src/components/admin/charts/chart-workspace.tsx` | — |
| `1614:70063` | Charts · 03 Share snapshot | passo | — | — |
| `1485:102765` | Charts · 04 Mark up a chart | passo | — | — |
| `1485:102787` | Charts · 05 Settings | passo | — | — |
| `1485:102803` | Charts · 01c Live chart · No charts yet | estado ou variante | — | sim |
| `2823:98412` | Charts · 02b Layouts · Rename layout | estado ou variante | — | — |
| `2824:98836` | Charts · 02c Layouts · Rename layout · Name is empty | estado ou variante | — | — |
| `2824:99323` | Charts · 02d Layouts · Rename layout · Name already used | estado ou variante | — | — |
| `2826:102094` | Charts · 04b Mark up a chart · Title and prices | estado ou variante | — | — |
| `2826:102848` | Charts · 04c Mark up a chart · No level and no note | estado ou variante | — | — |
| `2826:103549` | Charts · 04d Mark up a chart · No tier picked | estado ou variante | — | — |
| `2826:104257` | Charts · 04e Mark up a chart · Link not valid | estado ou variante | — | — |

## Admin · 10 Community

Rota no protótipo: `/admin/[coach]/community`.

| ID | Tela | Tipo | Citada no código | Controlador do protótipo |
|---|---|---|---|---|
| `1987:78147` | Community · 00 Flow map | mapa do fluxo | — | — |
| `1485:103067` | Community · 01 Announcements | passo | — | sim |
| `1485:103166` | Community · 01b Announcements · New platform | estado ou variante | — | sim |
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

| ID | Tela | Tipo | Citada no código | Controlador do protótipo |
|---|---|---|---|---|
| `1987:78251` | AI assistant · 00 Flow map | mapa do fluxo | — | — |
| `1680:73004` | AI assistant · 00b Coming soon | estado ou variante | — | sim |
| `1485:115709` | AI assistant · 01 Personality | passo | `src/components/admin/ai/ai-admin.tsx` | — |
| `1485:115742` | AI assistant · 02 Knowledge | passo | `src/components/admin/ai/ai-admin.tsx` | — |
| `1485:115832` | AI assistant · 02b Knowledge · New platform | estado ou variante | — | — |
| `1485:115764` | AI assistant · 03 Features & quotas | passo | `src/components/admin/ai/ai-admin.tsx` | — |
| `1485:115781` | AI assistant · 04 Test & correct | passo | `src/components/admin/ai/ai-admin.tsx` | — |
| `1485:115800` | AI assistant · 05 Questions | passo | `src/components/admin/ai/ai-admin.tsx` | — |
| `1485:115853` | AI assistant · 05b Questions · New platform | estado ou variante | — | — |
| `2869:119449` | AI assistant · 02c Knowledge · File not accepted | estado ou variante | — | — |
| `2869:119557` | AI assistant · 02d Knowledge · File added | estado ou variante | — | — |

## Admin · 12 Sales & payments

Rota no protótipo: `/admin/[coach]/sales, /site/[coach]/offer/[id]`.

| ID | Tela | Tipo | Citada no código | Controlador do protótipo |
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
| `2874:27985` | Sales · 03d Edit tier · Price empty | estado ou variante | — | — |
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

| ID | Tela | Tipo | Citada no código | Controlador do protótipo |
|---|---|---|---|---|
| `1988:77830` | Partners · 00 Flow map | mapa do fluxo | — | — |
| `1485:117919` | Partners · 01 Deals | passo | `src/components/admin/partners/partners-admin.tsx` | sim |
| `1485:118031` | Partners · 01b Deals · New platform | estado ou variante | — | sim |
| `1485:117936` | Partners · 02 Add from catalogue | passo | `src/components/admin/partners/partners-admin.tsx` | — |
| `1485:117955` | Partners · 03 Affiliate program | passo | `src/components/admin/partners/partners-admin.tsx` | — |
| `1485:118046` | Partners · 03b Affiliate program · New platform | estado ou variante | — | — |
| `1485:118004` | Partners · 01c Deals · Partners off | estado ou variante | — | sim |
| `2865:2` | Partners · 01d Add my own link | estado ou variante | `src/components/admin/partners/partners-admin.tsx` | sim |
| `2866:123945` | Partners · 01e Add my own link · Not valid | estado ou variante | — | sim |
| `2866:124035` | Partners · 01f Add my own link · Couldn’t save | estado ou variante | — | sim |
| `2866:124125` | Partners · 01g Edit · Catalogue offer | estado ou variante | — | sim |
| `2865:454` | Partners · 02b Add from catalogue · No match | estado ou variante | — | — |
| `2865:567` | Partners · 03c Affiliate program · Commission not valid | estado ou variante | — | — |

## Admin · 14 Ranking

Rota no protótipo: `/admin/[coach]/ranking`.

| ID | Tela | Tipo | Citada no código | Controlador do protótipo |
|---|---|---|---|---|
| `1988:77929` | Ranking · 00 Flow map | mapa do fluxo | — | — |
| `1485:118297` | Ranking · 01 Leaderboard | passo | — | sim |
| `1485:118419` | Ranking · 01b Leaderboard · New platform | estado ou variante | — | sim |
| `2874:43754` | Ranking · 01c Leaderboard · Nothing yet | estado ou variante | `src/components/admin/ranking/ranking-admin.tsx` | sim |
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

| ID | Tela | Tipo | Citada no código | Controlador do protótipo |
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

| ID | Tela | Tipo | Citada no código | Controlador do protótipo |
|---|---|---|---|---|
| `1989:31921` | Menu · 00 Flow map | mapa do fluxo | — | — |
| `74:2596` | Menu · 01 Main | passo | — | sim |
| `2879:44469` | Menu · 01b Main · New page | estado ou variante | `src/components/admin/design/fields/pages-field.tsx` | sim |
| `2879:44652` | Menu · 01c Main · Page options | estado ou variante | `src/components/admin/design/fields/pages-field.tsx` | sim |
| `2879:44835` | Menu · 01d Main · Name cleared | estado ou variante | `src/components/admin/design/fields/pages-field.tsx` | sim |

## Editor · 02 Style

Rota no protótipo: `/admin/[coach]/design`.

| ID | Tela | Tipo | Citada no código | Controlador do protótipo |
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

| ID | Tela | Tipo | Citada no código | Controlador do protótipo |
|---|---|---|---|---|
| `1989:32129` | Pages · 00 Flow map | mapa do fluxo | — | — |
| `62:1113` | Pages · 01 Pages | passo | — | sim |
| `1413:22606` | Pages · 01b Pages · Search · Empty | estado ou variante | — | sim |
| `1413:23391` | Pages · 01c Pages · Search · Results | estado ou variante | — | sim |
| `1413:24163` | Pages · 01d Pages · Search · No results | estado ou variante | — | sim |
| `81:3395` | Pages · 02 Widget selected | passo | — | — |
| `74:3146` | Pages · 03 All widgets | passo | — | sim |

## Editor · 04 Join

Rota no protótipo: `/admin/[coach]/design (Join) e /site/[coach]/join`.

| ID | Tela | Tipo | Citada no código | Controlador do protótipo |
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

| ID | Tela | Tipo | Citada no código | Controlador do protótipo |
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
| `1141:15246` | Pages panel · 03 Course page | passo | — | sim |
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
| `3036:17077` | Dialogs · 05b Version restored · No draft | estado ou variante | — | — |
| `2880:47437` | Arrange · 01 Toasts | passo | `src/components/admin/design/editor/use-arrange.ts` | — |
| `2880:47596` | Narrow screen · 01 Notice | passo | `src/components/admin/design/editor/narrow-screen-notice.tsx` | — |
| `2880:47651` | Narrow screen · 02 Notice · Phone | passo | `src/components/admin/design/editor/narrow-screen-notice.tsx` | — |

## Editor · 06 Course

Rota no protótipo: `/admin/[coach]/design (Course) e /c/[coach]/courses/[id]`.

| ID | Tela | Tipo | Citada no código | Controlador do protótipo |
|---|---|---|---|---|
| `2876:184159` | Course · 00 Flow map | mapa do fluxo | — | — |
| `2876:184192` | Course · 01 Course page | passo | — | — |
| `2876:184556` | Course · 01b Course page · Section hidden | estado ou variante | — | — |

## Lacunas conhecidas

- Telas do aluno (sino, Also by e-mail) não ficam neste arquivo.

