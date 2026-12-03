# Overview e notificações · cenários simulados (regra 10)

Código: `src/components/admin/overview.tsx` (banner, KPIs, gráfico, Content), `needs-you-today.tsx`, `command-palette.tsx` (⌘K), `notifications-menu.tsx` (sino), `src/lib/data/overview-rules.ts` (regras puras), `src/lib/data/agenda.ts` (agenda única) e `payment-alerts.ts`.
Script: `scripts/overview-flow.mjs`. `node scripts/overview-flow.mjs rules` roda só as regras (sem navegador). Com a tela: `W=390 CHROME_PATH="<Chrome for Testing>" node scripts/overview-flow.mjs` (localhost:3000, um tamanho por vez). Complementam `overview-decisions`, `notifications-*` e `tabs-motion`.
Tudo é fictício e fica no navegador. "Hoje" = quarta 12/11/2025, 10:23 (`lib/clock.ts`). Journal é "Soon": não aparece aqui (decisão de 25/11).
Figma: seção 02 Overview (1485:64808), flow map 1986:77830. O Figma ainda mostra o banner "Today · in 2h 14m" e 41 esperados; o código calcula pela agenda (ver Divergências).

## Agenda única (decisão 7 de 25/11)
O banner "Next live" lê as mesmas listas do Calendar e de Livestreams: eventos "live" do Calendar (semanais repetem, dias cancelados saem) e as transmissões ainda não encerradas. A mesma sessão em dois lugares (evento e a transmissão criada por "Start live") conta uma vez, e a transmissão vence (abre o estúdio dela). Uma live no ar vence qualquer outra.

| Id | Cenário | Resultado simulado |
|----|---------|--------------------|
| OV-L1 | Nenhuma live agendada (ou plataforma nova) | Aviso "No livestream scheduled" com "Schedule one" (abre Livestreams) |
| OV-L2 | Só lives que já acabaram hoje | Mesmo aviso |
| OV-L3 | Várias lives | Mostra a mais próxima |
| OV-L4 | Live em andamento pelo relógio | "Live now", "On air", sem Remind; "Open studio" |
| OV-L5 | Transmissão no ar (coach apertou Go live) | Vence as outras, mesmo fora do horário previsto |
| OV-L6 | Evento do Calendar e transmissão da mesma sessão | Uma só; "Open studio" vai para o estúdio da transmissão |
| OV-L7/L8 | Contagem e dia | "2h 14m", "45m", "2 days"; "Today", "Tomorrow", "Thu 20 Nov" |
| OV-L9 / B3 | Remind com o navegador offline | Aviso vermelho "Couldn't send the reminder" + "Try again" |
| OV-B4 | Try again com conexão | "Reminder sent" (repetir não empilha: o toast se substitui) |
| OV-B1/B2 | Banner no estado de hoje | "Next live in 22h 37m", Tomorrow 09:00, Expected 37 (evento de quinta), Last live 38 (pico da transmissão de 6/11) |

## KPIs
| Id | Cenário | Resultado simulado |
|----|---------|--------------------|
| OV-K1 | Tier "All tiers" | Números inteiros do Figma (30 dias) |
| OV-K2 | Tier gratuito | Alunos e lições pela fatia de alunos; **receita €0** (a receita segue o que os membros pagam) |
| OV-K3 | Fatias de receita de todos os tiers | Somam 100% |
| OV-K5 | Period 7/30/90 e Tier | Os quatro números e o subtítulo seguem o filtro (`overview-decisions`) |

## Needs you today
| Id | Cenário | Resultado simulado |
|----|---------|--------------------|
| OV-N1 | Card | Uma linha "5 payments need you · €4,378 at risk" (mesma lista do Sales › Payment alerts), Mia e Lena |
| OV-N2 | Drawer | 7 itens (5 pagamentos, Mia, Lena), abas Payments e Students, sem Journal |
| OV-N3 | Review de Mia / Nudge de Lena | Abrem o perfil da pessoa em Students (`?open=s2`, `?open=s4`) |
| OV-N4 | Message | Toast "Message to X" (a caixa de mensagem é do Students) |
| OV-N5 | Plataforma nova | "Nothing needs you today." |
| OV-N6 | Ações de pagamento (Send link, Retry, Pause) | Hoje só um aviso; confirmação, estado, Undo e falha são decisão aberta (D5), junto com Students |

## Busca ⌘K
| Id | Cenário | Resultado simulado |
|----|---------|--------------------|
| OV-S1 | Aluno qualquer (a lista inteira, não só os 6 primeiros) | Aparece em Students; quem tem alerta mostra "Failed", "Retrying" ou "Disputed" |
| OV-S2 | Nome de quem tem pagamento em alerta | Grupo Payments: "Payment · Priya Nair", abre o Payment alerts |
| OV-S3 | "legal", "team", "tax"… | Grupo Settings, abre a página certa (`settings?tab=`) |
| OV-S4 | Sem resultado | "No results for “x”" e "Try a student name, a payment, a lesson or a page." |
| OV-S5 | "journal" | Nada (Journal é "Soon") |
| OV-S6 | "New coupon" (ou a tecla C) | Abre Sales › Coupons com o formulário New coupon já aberto (`?tab=coupons&new=1`) |
| OV-S7 | Plataforma nova | Sem alunos nem pagamentos; só ações, Settings e páginas |

## Sino
Regras em `docs/notifications.md` (filtros All, Payments, Students; lidas lembradas; vazio "You're all caught up"). Testes: `notifications-bell`, `-settings`, `-toasts`, `-key-collision`, `-student`.

## Figma (seção 02 Overview, 1485:64808; flow map 1986:77830)
Paridade fechada em 01/12/2026: banner pela agenda (Next live in 22h 37m, 09:00 Tomorrow, 37, 38), Lessons finished como 4º KPI, sem Journal (KPI, sino, Needs you today, busca), drawer com 7 itens e pagamentos primeiro, abas All/Payments/Students.
| Nó | Tela | Cenários |
|----|------|----------|
| 1485:64809 | 01 Normal week | OV-L3, OV-B1/B2, OV-K1, OV-N1 |
| 1485:71937 | 01b Running · New platform | OV-L1, OV-N5 (banner com "Schedule one") |
| 1867:76763 | 01f Normal week · Remind sent | OV-B4 |
| 2845:120187 | 01i Normal week · Remind failed | OV-L9 / B3 |
| 2845:121901 | 01j Normal week · Live now | OV-L4, OV-L5 |
| 2043:82859 | 01h Needs you today (drawer) | OV-N2, OV-N3, OV-N4 |
| 1485:66568 | 02 Notifications | Sino |
| 1485:73202 | 02b Notifications · Empty | "You're all caught up" |
| 1886:78392 | 02c Notifications · Offers | 2 itens "now", tag 6 new |
| 1485:68348 | 03 Search (⌘K) | OV-S1 |
| 1485:70121 | 03b Search (⌘K) · Empty | 6 atalhos do Go to |
| 1887:82458 | 03c Search (⌘K) · Send offer | Offers (3 ofertas), OV-S6 |
| 2845:113854 | 03d Search (⌘K) · No results | OV-S4 |
| 2845:115608 | 03e Search (⌘K) · Payments | OV-S2 |
| 2845:117362 | 03f Search (⌘K) · Settings | OV-S3 |
| 1986:77830 | 00 Flow map | todos |

Decisões abertas: nenhuma do Overview. "Open journal" do drawer e a ordem Mia × pagamentos estão resolvidos no Figma (Journal fora; pagamentos primeiro).
