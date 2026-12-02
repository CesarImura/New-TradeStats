# Estados ainda sem captura visual pareada (pendente para a rodada precisa)

Das 380 telas do Admin e do Editor (sem os Flow maps), 78 têm algum pareamento visual nesta revisão (extensão ou captura lado a lado) e **302** não têm. Todas têm leitura de texto (`texto-2026-12-02.md`) e cobertura por script de fluxo (`docs/<fluxo>.md`). Os scripts instrumentados deixaram capturas do código por estado em `docs/figma-compare/<fluxo>/cap/` (community, ranking, content, students); falta pareá-las com o nó do Figma.

Rota: onde o estado vive no código; repetir os passos do script de fluxo para chegar nele.

## Sign up (10)

Rota: `/signup`

| Nó Figma | Tela |
|---|---|
| `2872:154870` | Sign up · 01b Log in · No account |
| `2872:154889` | Sign up · 01c Log in · Couldn’t send code |
| `1485:136402` | Sign up · 02 Create account |
| `2872:154908` | Sign up · 02b Create account · E-mail already used |
| `2872:154927` | Sign up · 03b Verify code · Code doesn’t match |
| `2872:154963` | Sign up · 03c Verify code · Code expired |
| `2872:154999` | Sign up · 03d Verify code · Too many tries |
| `1485:136418` | Sign up · 04 About you |
| `1485:136459` | Sign up · 05 Name and language |

## Help (5)

Rota: `painel Help`

| Nó Figma | Tela |
|---|---|
| `1650:68502` | Help · 01 Chat with us |
| `2872:156089` | Help · 01b Chat with us · Sam is typing |
| `1650:68578` | Help · 02 Book a setup call |
| `2872:156150` | Help · 02b Book a setup call · Time just taken |
| `1650:68654` | Help · 03 Have us set it up |

## Design (3)

Rota: `/admin/kairo/design`

| Nó Figma | Tela |
|---|---|
| `1485:136501` | Design · 01 Brand |
| `1485:136538` | Design · 02 Look |
| `1485:136572` | Design · 03 Layout |

## Tour (39)

Rota: `tours (src/components/admin/tour)`

| Nó Figma | Tela |
|---|---|
| `1485:138995` | Tour · Design editor · 01 Your design editor |
| `1485:139048` | Tour · Design editor · 02 Pages and widgets |
| `1485:139108` | Tour · Design editor · 03 Preview and publish |
| `1485:137802` | Tour · Tier · 01 New tier |
| `1485:137878` | Tour · Tier · 02 Name and price |
| `1485:138919` | Tour · Tier · 02b Name and price · Free tier |
| `1485:137951` | Tour · Tier · 03 What it includes |
| `1485:138024` | Tour · Tier · 04 Tier created |
| `1485:136633` | Tour · Course · 01 New course |
| `1485:136672` | Tour · Course · 01b New course · Progress panel open |
| `1485:136707` | Tour · Course · 02 Name your course |
| `1485:136776` | Tour · Course · 03 Where are your videos |
| `1485:136875` | Tour · Course · 04a Folder · Check your lessons |
| `1485:136974` | Tour · Course · 04b Links · Paste your links |
| `1485:137074` | Tour · Course · 04c No videos · Start blank |
| `2877:191955` | Tour · Course · 04d Open your course |
| `1485:137173` | Tour · Course · 05a Open your first lesson (folder or links) |
| `1485:137279` | Tour · Course · 05b Add your first lesson (blank) |
| `1485:137385` | Tour · Course · 06 Add the video |
| `1485:137484` | Tour · Course · 07 Name the lesson |
| `1485:137583` | Tour · Course · 08 Make it visible |
| `1485:138845` | Tour · Course · 08b Make it visible · Resume later |
| `1485:137682` | Tour · Course · 09 First lesson live |
| `1485:139232` | Tour · Course · 09b First lesson live · New platform |
| `1485:138101` | Tour · Payouts · 01 Connect payouts |
| `1485:138149` | Tour · Payouts · 02 You are |
| `1485:138194` | Tour · Payouts · 03 Bank account |
| `1485:138239` | Tour · Payouts · 04 Identity check |
| `1485:138284` | Tour · Payouts · 05 Payouts connected |
| `1485:138763` | Tour · Payouts · 05b Payouts connected · ID in review |
| `1485:138408` | Tour · Legal · 01 Legal pages |
| `1485:138470` | Tour · Legal · 02 Imprint |
| `1485:138529` | Tour · Legal · 03 Check the templates |
| `1485:138588` | Tour · Legal · 04 Legal pages done |
| `1485:138671` | Tour · Go live · 01 Confirm and go live |
| `1485:138740` | Tour · Go live · 01b Confirm and go live · Address taken |
| `2872:156217` | Tour · Go live · 01c Confirm and go live · Couldn’t publish |
| `1485:138694` | Tour · Go live · 02 You’re live |
| `1485:138717` | Tour · Go live · 03 You’re live · Invite list |

## Getting started (6)

Rota: `/admin/kairo/getting-started`

| Nó Figma | Tela |
|---|---|
| `1485:136612` | Getting started · 02 Design done |
| `1485:137781` | Getting started · 03 Tier done |
| `1485:138366` | Getting started · 04 Course done |
| `1485:138387` | Getting started · 05 Payouts done |
| `1485:138650` | Getting started · 06 Legal done |
| `1485:139184` | Getting started · 06b Legal done · Payouts skipped |

## Overview (pendentes; nesta rodada: 1 por captura: 02)

Rota: `/admin/kairo`

| Nó Figma | Tela |
|---|---|
| `1485:71937` | Overview · 01b Running · New platform |
| `1487:64232` | Overview · 01c Normal week · Chart default |
| `1812:69689` | Overview · 01d Normal week · Questions |
| `1812:71415` | Overview · 01e Normal week · Questions · Empty |
| `1867:76763` | Overview · 01f Normal week · Remind sent |
| `2845:120187` | Overview · 01i Normal week · Remind failed |
| `2845:121901` | Overview · 01j Normal week · Live now |
| `1956:83620` | Overview · 01g Normal week · Account menu |
| `1485:73202` | Overview · 02b Notifications · Empty |
| `1886:78392` | Overview · 02c Notifications · Offers |
| `1485:68348` | Overview · 03 Search (⌘K) |
| `1485:70121` | Overview · 03b Search (⌘K) · Empty |
| `1887:82458` | Overview · 03c Search (⌘K) · Send offer |
| `2845:113854` | Overview · 03d Search (⌘K) · No results |
| `2845:115608` | Overview · 03e Search (⌘K) · Payments |
| `2845:117362` | Overview · 03f Search (⌘K) · Settings |

## Students (pendentes; nesta rodada: 1 por captura: 03)

Rota: `/admin/kairo/students`

| Nó Figma | Tela |
|---|---|
| `1485:74787` | Students · 01b List · No students yet |
| `1485:74540` | Students · 01c List · Selected |
| `1485:74673` | Students · 02c Profile · Activity |
| `1485:74700` | Students · 02d Profile · Notes |
| `1485:74727` | Students · 03b Import or invite · Choose |
| `2840:109495` | Students · 03c Import or invite · Done |
| `1485:74620` | Students · 04 Message |
| `2840:108835` | Students · 04b Message · Not joined yet |
| `1485:74648` | Students · 01d List · No results |

## Journal (10)

Rota: `/admin/kairo/journal (Coming soon no código)`

| Nó Figma | Tela |
|---|---|
| `1680:72979` | Journal · 00b Coming soon |
| `1485:76771` | Journal · 01 Requests |
| `1485:76795` | Journal · 02 Answer a request |
| `1485:76811` | Journal · 03 Recording a video |
| `1485:76834` | Journal · 04 Answered |
| `1485:76949` | Journal · 04b Answered · New platform |
| `1485:76858` | Journal · 05 Rules |
| `1485:76884` | Journal · 06 New strategy |
| `1485:76907` | Journal · 01c Requests · Nothing waiting |
| `1628:66766` | Journal · 01b Requests · Overdue |

## Content (23 pendentes; nesta rodada: 1 por extensão, 3 por captura)

Tirados da lista nesta rodada: 01d `2121:93221` (extensão), 02c `2836:102740`, 05h `2835:102121`, 05f `2088:827` (captura). Os demais continuam só por texto.

Rota: `/admin/kairo/content`

| Nó Figma | Tela |
|---|---|
| `1485:77525` | Content · 01b List · As table |
| `1485:77554` | Content · 01c List · No courses yet |
| `1485:77564` | Content · 02 New course · Course |
| `1485:77810` | Content · 05 Lesson |
| `1683:73156` | Content · 05b Lesson · No thumbnail |
| `1485:77877` | Content · 05c Lesson · Chapters |
| `1485:78219` | Content · 05e Lesson · Quiz · No quiz yet |
| `1485:78072` | Content · 06 Course settings |
| `2108:86560` | Content · 06b Course settings · Cover |
| `2111:85232` | Content · 06c Course settings · Cover · No picture |
| `2111:90809` | Content · 05g Lesson · Thumbnail picker |
| `1485:78191` | Content · 08 Preview as student |
| `2835:102067` | Content · 08b Preview as student · Hidden lesson |
| `2121:93337` | Content · 04b Curriculum · Lesson menu |
| `2117:89700` | Content · 06d Course settings · Cover · Vertical |
| `2121:93415` | Content · 06e Course settings · Cover · Updated |
| `2119:90094` | Content · 02b New course · Course · Your own picture |

## Downloads (pendentes; nesta rodada: 0 por extensão, 2 por captura: 02 e 02c)

Rota: `/admin/kairo/downloads`

| Nó Figma | Tela |
|---|---|
| `2148:94984` | Downloads · 02d Upload a file · Too large |
| `2148:95389` | Downloads · 02e Upload a file · Name already used |
| `2148:95794` | Downloads · 02f Upload a file · Upload failed |
| `1485:100278` | Downloads · 01b List · No files yet |
| `2864:114229` | Downloads · 02g Upload a file · File is empty |
| `2864:114637` | Downloads · 02h Upload a file · Version not valid |
| `2864:115045` | Downloads · 02i Upload a file · Pick tiers |

## Calendar (11 pendentes; nesta rodada: 0 por extensão, 2 por captura)

Tirados da lista nesta rodada: 02e `2874:30055` e 02f `2874:30209` (captura).

Rota: `/admin/kairo/calendar`

| Nó Figma | Tela |
|---|---|
| `1485:101431` | Calendar · 01 Week |
| `1485:101740` | Calendar · 01b Week · New platform |
| `1579:69557` | Calendar · 01c Week · Overlap |
| `1579:70017` | Calendar · 01d Month |
| `2872:157979` | Calendar · 02b New event · Errors |
| `2872:158137` | Calendar · 02c New event · Overlap |
| `2872:158295` | Calendar · 02d New event · Couldn’t save |
| `2874:31502` | Calendar · 03d Call details · Add a note |
| `2872:158618` | Calendar · 04b Availability · Window errors |

## Livestreams (pendentes; nesta rodada: 0 por extensão, 4 por captura: 01d, 01e, 02, 02g)

Rota: `/admin/kairo/livestreams`

| Nó Figma | Tela |
|---|---|
| `1485:102320` | Livestreams · 01b Coming up · No livestreams yet |
| `2851:9211` | Livestreams · 01c Coming up · Nothing live right now |
| `2851:9733` | Livestreams · 02c Schedule a livestream · Overlaps another event |
| `2851:9952` | Livestreams · 02d Schedule a livestream · Couldn’t save |
| `2851:10171` | Livestreams · 02e Schedule a livestream · Add to a course |
| `2851:10390` | Livestreams · 02f Schedule a livestream · Editing |
| `2851:10609` | Livestreams · 03b Studio · Connect OBS · Checking |
| `2851:10679` | Livestreams · 03c Studio · Connect OBS · OBS connected |
| `2851:10749` | Livestreams · 03d Studio · Connect OBS · OBS error |
| `1485:102219` | Livestreams · 04 Studio · Live |
| `2851:10819` | Livestreams · 04b Studio · Live · End this livestream? |
| `1485:102303` | Livestreams · 05 Ended · Save as a lesson |
| `1485:102333` | Livestreams · 05b Ended · Making the recording |
| `2851:10957` | Livestreams · 05c Ended · Recording ready |
| `2851:11046` | Livestreams · 05d Ended · Couldn’t make the recording |
| `2851:11135` | Livestreams · 05e Ended · Save as a lesson · No courses yet |

## Charts (8)

Rota: `/admin/kairo/charts`

| Nó Figma | Tela |
|---|---|
| `1485:102745` | Charts · 01 Live chart |
| `1485:102803` | Charts · 01c Live chart · No charts yet |
| `2823:98412` | Charts · 02b Layouts · Rename layout |
| `2824:98836` | Charts · 02c Layouts · Rename layout · Name is empty |
| `2824:99323` | Charts · 02d Layouts · Rename layout · Name already used |
| `2826:102848` | Charts · 04c Mark up a chart · No level and no note |
| `2826:103549` | Charts · 04d Mark up a chart · No tier picked |
| `2826:104257` | Charts · 04e Mark up a chart · Link not valid |

## Community (pendentes; nesta rodada: 0 por extensão, 4 por captura)

Pareados por captura nesta rodada: 02 `1485:103083`, 07 `2874:38444`, Discord off `2872:162300`, Remove post `2872:162433`.

Rota: `/admin/kairo/community`

| Nó Figma | Tela |
|---|---|
| `1485:103166` | Community · 01b Announcements · New platform |
| `2872:161766` | Community · 02b New announcement · Errors |
| `2872:162122` | Community · 02d New announcement · Send later in the past |
| `1485:103136` | Community · 04b Discord · Not connected |

## AI assistant (9)

Rota: `/admin/kairo/ai (Coming soon)`

| Nó Figma | Tela |
|---|---|
| `1680:73004` | AI assistant · 00b Coming soon |
| `1485:115742` | AI assistant · 02 Knowledge |
| `1485:115832` | AI assistant · 02b Knowledge · New platform |
| `1485:115764` | AI assistant · 03 Features & quotas |
| `1485:115781` | AI assistant · 04 Test & correct |
| `1485:115800` | AI assistant · 05 Questions |
| `1485:115853` | AI assistant · 05b Questions · New platform |
| `2869:119449` | AI assistant · 02c Knowledge · File not accepted |
| `2869:119557` | AI assistant · 02d Knowledge · File added |

## Sales (pendentes; nesta rodada: 0 por extensão, 5 por captura)

Pareados por captura: 03 `1485:116294`, 03d `2874:27985` (inconclusivo), 12 `1485:116433`, 13d `2874:24186`, 14b `2874:25466`.

Rota: `/admin/kairo/sales`

| Nó Figma | Tela |
|---|---|
| `1485:116646` | Sales · 01b Overview · New platform |
| `2032:85563` | Sales · 01c Overview · Payment alerts |
| `2037:83191` | Sales · 01d Overview · Chart default |
| `2056:83422` | Sales · 01e Overview · Members chart |
| `1485:116674` | Sales · 02b Tiers & prices · New platform |
| `1485:116294` | Sales · 03 Edit tier |
| `1485:116560` | Sales · 03b Edit tier · Sales page tab |
| `2006:77833` | Sales · 03c Edit tier · Offer only |
| `2874:27985` | Sales · 03d Edit tier · Price not valid |
| `1885:78245` | Sales · 04b Offers · New platform |
| `1892:76305` | Sales · 05b Edit offer · Link settings |
| `2008:82879` | Sales · 05c Edit offer · Plan does not add up |
| `1880:78095` | Sales · 06 Send offer link |
| `1883:74159` | Sales · 07 Offer checkout |
| `1883:78492` | Sales · 07b Offer checkout · Link expired |
| `1883:78604` | Sales · 07c Offer checkout · Link already used |
| `1950:77406` | Sales · 07d Offer checkout · Card declined |
| `1950:77477` | Sales · 07e Offer checkout · Offer unavailable |
| `1485:116694` | Sales · 08b Groups · New platform |
| `2876:174393` | Sales · 08c Groups · End date before start |
| `1485:116714` | Sales · 11b Coupons · New platform |
| `1485:116433` | Sales · 12 New coupon |
| `2874:23423` | Sales · 12b New coupon · Below the minimum price |
| `1485:116734` | Sales · 13b Transactions · New platform |
| `1884:73419` | Sales · 13c Transactions · Instalments |
| `2874:24186` | Sales · 13d Transactions · Refund |
| `2876:175115` | Sales · 13e Transactions · Narrow screen |
| `2874:25466` | Sales · 14b Payouts · Change bank account · Invalid IBAN |
| `1485:116539` | Sales · 15 Connect payouts |

## Partners (pendentes; nesta rodada: 0 por extensão, 1 por captura: 02 `1485:117936`)

Rota: `/admin/kairo/partners`

| Nó Figma | Tela |
|---|---|
| `1485:118031` | Partners · 01b Deals · New platform |
| `1485:118046` | Partners · 03b Affiliate program · New platform |
| `1485:118004` | Partners · 01c Deals · Partners off |
| `2865:2` | Partners · 01d Add my own link |
| `2866:124125` | Partners · 01g Edit · Catalogue offer |
| `2865:454` | Partners · 02b Add from catalogue · No match |
| `2865:567` | Partners · 03c Affiliate program · Commission not valid |

## Ranking (pendentes; nesta rodada: 0 por extensão, 3 por captura)

Rota: `/admin/kairo/ranking`

| Nó Figma | Tela |
|---|---|
| `1485:118419` | Ranking · 01b Leaderboard · New platform |
| `1485:118441` | Ranking · 02b Competitions · New platform |
| `1485:118342` | Ranking · 03 New competition |
| `2873:164908` | Ranking · 03b New competition · Errors |
| `2873:165017` | Ranking · 03c New competition · Couldn’t save |

## Settings (pendentes; nesta rodada: 0 por extensão, 5 por captura: 09, 09b, 10, 10b, 10c)

Rota: `/admin/kairo/settings`

| Nó Figma | Tela |
|---|---|
| `1485:118931` | Settings · 01b General · Without booking link |
| `1485:118966` | Settings · 02 Web address |
| `1485:119001` | Settings · 03 E-mails |
| `1842:76287` | Settings · 04 Notifications |
| `1485:119035` | Settings · 05 Legal pages |
| `2873:166898` | Settings · 05b Legal pages · Imprint |
| `1485:119249` | Settings · 07 Home in the first week |
| `1485:119106` | Settings · 08 Invoices and VAT |
| `1485:119213` | Settings · 11 Plan and invoices |

## Menu (1)

Rota: `/admin/kairo/design?step=menu`

| Nó Figma | Tela |
|---|---|
| `74:2596` | Menu · 01 Main |

## Style (16)

Rota: `/admin/kairo/design?step=style`

| Nó Figma | Tela |
|---|---|
| `1454:37180` | Style · 01b Brand · Import from website |
| `1454:37358` | Style · 01c Brand · Logo too large |
| `2876:185281` | Style · 01d Brand · Import · Couldn’t read the site |
| `2876:185471` | Style · 01e Brand · Import · Nothing to import |
| `2876:185661` | Style · 01f Brand · Logo · Upload failed |
| `1438:23356` | Style · 02 Theme · Terminal · Dark |
| `1451:31287` | Style · 02b Theme · Terminal · Light |
| `1438:29713` | Style · 02c Theme · Atelier |
| `1451:31434` | Style · 02d Theme · Pulse |
| `1438:29860` | Style · 02e Theme · Custom |
| `1438:34732` | Style · 03 Layout |
| `1438:32676` | Style · 04 Type |
| `1438:33559` | Style · 05 Background |
| `1454:37536` | Style · 05b Background · Image too small |
| `1454:36867` | Style · 06 Search · Results |
| `1455:35927` | Style · 07 Click to edit |

## Pages (6)

Rota: `/admin/kairo/design (Pages)`

| Nó Figma | Tela |
|---|---|
| `62:1113` | Pages · 01 Pages |
| `1413:22606` | Pages · 01b Pages · Search · Empty |
| `1413:23391` | Pages · 01c Pages · Search · Results |
| `1413:24163` | Pages · 01d Pages · Search · No results |
| `81:3395` | Pages · 02 Widget selected |
| `74:3146` | Pages · 03 All widgets |

## Join (13)

Rota: `/admin/kairo/design?step=join`

| Nó Figma | Tela |
|---|---|
| `2876:181137` | Join · 01c Log in · Invitation expired |
| `133:9624` | Join · 01b Log in · Split |
| `133:11108` | Join · 02 Sign up |
| `2876:181203` | Join · 02b Sign up · Already on the list |
| `2876:181269` | Join · 02c Sign up · Code doesn’t match |
| `2876:181335` | Join · 02d Sign up · Code expired |
| `2876:181401` | Join · 02e Sign up · New code sent |
| `133:12323` | Join · 03 Subscribe |
| `1929:31956` | Join · 03b Subscribe · Booking link |
| `2876:181467` | Join · 03c Subscribe · Card declined |
| `2876:181516` | Join · 03d Subscribe · Bank asks to confirm |
| `2876:181565` | Join · 03e Subscribe · Coupon doesn’t exist |
| `2876:181614` | Join · 03f Subscribe · Booking link needs https |

## Top bar (8)

Rota: `editor top bar`

| Nó Figma | Tela |
|---|---|
| `1132:9922` | Top bar · 01 Page menu |
| `1132:10094` | Top bar · 02 More menu |
| `1132:10266` | Top bar · 03 Preview as |
| `1222:25026` | Top bar · 04 Publish failed |
| `1222:25204` | Top bar · 05 All published |
| `2876:178170` | Top bar · 06 Published |
| `2876:178320` | Top bar · 07 Booking link needs https |
| `2876:178470` | Top bar · 08 Booking link not saved |

## Canvas (4)

Rota: `editor canvas`

| Nó Figma | Tela |
|---|---|
| `1132:10438` | Canvas · 01 Layout for |
| `1141:16498` | Canvas · 02 Tablet |
| `1141:17487` | Canvas · 03 Phone |
| `1222:24848` | Canvas · 04 Preview loading |

## Dialogs (8)

Rota: `editor diálogos`

| Nó Figma | Tela |
|---|---|
| `1132:10610` | Dialogs · 01 Earlier versions |
| `1132:10782` | Dialogs · 02 Save as template |
| `1132:10954` | Dialogs · 03 Back to the original design |
| `2876:40768` | Dialogs · 04 Earlier versions · With versions |
| `2876:40920` | Dialogs · 05 Version restored |
| `2876:41072` | Dialogs · 06 Version already current |
| `2876:41224` | Dialogs · 07 Couldn’t restore |
| `2876:188482` | Dialogs · 08 All pages |

## Pages panel (3)

Rota: `editor Pages panel`

| Nó Figma | Tela |
|---|---|
| `1132:11285` | Pages panel · 01 On this page |
| `1141:15124` | Pages panel · 02 Category open |
| `1141:15246` | Pages panel · 03 Course page |

## Arrange (1)

Rota: `editor Arrange`

| Nó Figma | Tela |
|---|---|
| `2880:47437` | Arrange · 01 Toasts |

## Narrow screen (2)

Rota: `/admin/kairo/design em largura <1280`

| Nó Figma | Tela |
|---|---|
| `2880:47596` | Narrow screen · 01 Notice |
| `2880:47651` | Narrow screen · 02 Notice · Phone |

## Course (1)

Rota: `editor Course`

| Nó Figma | Tela |
|---|---|
| `2876:184556` | Course · 01b Course page · Section hidden |
