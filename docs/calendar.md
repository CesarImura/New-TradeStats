# Calendar · cenários simulados (regra 10)

Código: `src/components/admin/calendar/admin-calendar.tsx` (telas, modais, drawers), `calendar-views.tsx` (semana e mês), `src/lib/data/schedule.ts` (dados e relógio) e `src/lib/data/schedule-rules.ts` (regras puras, sem tela).
Script: `scripts/calendar-flow.mjs`. `node scripts/calendar-flow.mjs rules` roda só as regras (sem navegador). Sem argumento (ou com a largura), roda também a tela em localhost:3000, um tamanho por vez.
Todos os dados são fictícios e ficam no navegador; nada vai para backend. "Hoje" = quarta 12/11/2025, 10:23 (`lib/clock.ts`).
Figma: nó 532:7850 (telas 01 a 05). Estados desta lista que o Figma ainda não tem: ver Pendências.

## Falha simulada
Salvar um evento falha quando o navegador está offline ou o título tem "fail" (como em Downloads). A tela mostra o aviso vermelho "Couldn't save. Check your connection and try again." com o botão "Try again". Ao mudar qualquer campo o aviso some e o botão volta a "Schedule" ou "Save changes".

| Id | Cenário | Resultado simulado |
|----|---------|--------------------|
| CAL-N1 | New event com título vazio | "Add a title." ao tentar agendar; nada é salvo |
| CAL-N2 | Horário que já passou (novo, ou editar mudando o horário) | "That time has passed. Pick a later one."; editar sem mexer no horário não reclama |
| CAL-N3 | Vagas 0, 2.5 ou vazio; preço vazio, texto ou zero | Erro embaixo do campo ("Seats must be a whole number, 1 or more." / "Add a price." / "Use a number like €49.") |
| CAL-N4 | "Pick tiers" sem nenhum tier marcado | "Pick at least one tier, or choose Everyone."; não volta sozinho para Everyone |
| CAL-N5 | Evento duplicado (mesmo título e mesmo horário de outro) | Erro no título: "“X” is already scheduled at that time."; bloqueia |
| CAL-N6 | Conflito de horário (cruza outro evento, 1:1 ou live do Livestreams) | Aviso amarelo "Overlaps X at HH:mm. You can still schedule it."; não bloqueia (uma live e uma chamada podem andar juntas) |
| CAL-N7 | Falha ao salvar (offline ou título com "fail") | Aviso vermelho + "Try again"; renomear e tentar de novo agenda e mostra "Scheduled…" |
| CAL-N8 | Salvar sem mudar nada, ao editar | "Save changes" desabilitado (regra de 19/11) |
| CAL-E1 | Clicar num evento (live, chamada em grupo, workshop) | Abre a prévia ao lado do evento (Figma 01e, 300 px; no celular fica embaixo): título com a barra do tipo, "Thu 13 Nov · 13:00 – 15:00", Type, Who can join ("Everyone · N students", N = soma dos membros dos tiers) e Reminders. Fecha com Escape, clique fora ou rolagem |
| CAL-E2 | Edit na prévia | Abre o formulário no dia clicado |
| CAL-E3 | Cancel event na prévia | Só a confirmação aparece ("Keep it" mantém; evento único: "Cancel event"; semanal: "Only <dia>" ou "Every week"); toast com Undo |
| CAL-E4 | Start live na prévia (eventos com live na plataforma) | Cria uma vez a livestream da sessão (`lv-<evento>-<dia>`, só na página Live) e abre o estúdio dela |
| CAL-S1 | Editar uma sessão de evento semanal | O formulário abre no dia clicado (não no início da série). "Only <dia>" tira essa sessão da série e cria um evento só dela; "Every week" muda a série inteira, deslocando o início pelos mesmos dias |
| CAL-S4 | "Every week" com mudança de horário | Vale para a série inteira, inclusive as semanas que já passaram (a série guarda um horário só, sem histórico). Aceito no protótipo (01/12) |
| CAL-S2 | Cancel event em evento semanal | Pergunta "Only <dia>" ou "Every week" (ou "Keep it"); toast com Undo que restaura |
| CAL-S3 | Cancel event em evento único | Cancela direto; toast com Undo |
| CAL-C1 | Drawer da chamada: contagem | "N of M calls used this month" vem das reservas reais do aluno no mês; sem histórico inventado; limite 0 mostra "N calls this month", nunca negativo |
| CAL-C2 | Reschedule sem horário, para o horário atual ou para o passado | "Move call" desabilitado; mensagem embaixo do campo |
| CAL-C3 | Reschedule em cima de outro evento ou chamada | "Overlaps X at HH:mm."; desabilitado |
| CAL-C4 | Reschedule para horário livre | "Call moved." |
| CAL-C5 | Cancel call | Modal de confirmação ("Keep it" / "Cancel call"); toast com Undo |
| CAL-C6 | Add a note | "Save note" (habilitado só se mudou) grava na chamada; ao reabrir a nota volta |
| CAL-A1 | Janela com fim antes do início, ou horário vazio | Mensagem vermelha na linha ("Ends before it starts." / "Set both times."); nunca "NaN calls"; a janela não gera horários livres |
| CAL-A2 | Janelas que se cruzam | "Overlaps another window."; as duas ficam fora dos horários livres |
| CAL-A3 | Calls per month | Inteiro de 0 a 31 (2.5 vira 3, 9999 vira 31) |
| CAL-P1 | Rótulo da semana entre meses ou anos | "23 Feb – 1 Mar 2026", "29 Dec 2025 – 4 Jan 2026" |
| CAL-P2 | Paginar para longe do mês de hoje | Eventos semanais continuam aparecendo (o intervalo acompanha o mês na tela) |
| CAL-P3 | Subtítulo em Month | "N events this month" |

## Pendências
- **Tela, só lógica testada:** CAL-N1 a N8, S1 a S3, C1 a C6 foram cobertos nas regras (`rules`); a verificação na tela cobre N2, N5, N6, N7 e A1. Os demais precisam de olho humano ou de uma rodada do script com o navegador.
- **Figma (sem Figma nesta rodada):** criar os estados de erro do formulário (título, horário passado, vagas, preço, tiers), aviso de conflito, aviso de falha com Try again, modal "Cancel this event?", seletor "Only <dia> / Every week", modal "Cancel this call?", mensagens do Reschedule e das janelas (01 a 05); ajustar os dados de exemplo (o código segue como fonte).
- **Fora desta rodada (compartilhados e de outras frentes):** nome acessível das abas (`ui/tabs.tsx`), linha de tabela clicável por teclado (`ui/table.tsx`), agenda única para widgets, Overview e Livestreams.
