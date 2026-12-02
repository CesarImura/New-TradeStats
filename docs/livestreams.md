# Livestreams · cenários simulados (regra 10)

Código: `src/components/admin/livestreams/livestreams-admin.tsx` (lista, Schedule/Edit, Save as a lesson), `stream-studio.tsx` (Connect OBS, Live, Ended), `src/components/student/live-watch.tsx` (aluno), dados em `src/lib/data/livestreams.ts`, gravação em `livestream-recording.ts` e regras puras em `livestream-rules.ts`.
Script: `scripts/livestreams-flow.mjs`. `node scripts/livestreams-flow.mjs rules` roda só as regras (sem navegador, Node 22.18+). Com a largura, roda também a tela em localhost:3000, um tamanho por vez.
Dados fictícios, só no navegador. "Hoje" = quarta 12/11/2025, 10:23 (`lib/clock.ts`).
Agenda única (25/11): Calendar, Overview e Livestreams leem as mesmas listas. Uma live "Calendar and Live page" aparece no Calendar (`streamItems`) e no banner do Overview (`liveCandidates`); a regra de horário passado, conflito e falha ao salvar é a do Calendar (`schedule-rules.ts`). Figma: nó 533:7152 (telas 01 a 06).

## Gatilhos simulados (palavras no título)
- Salvar: título com "fail" ou sem rede mostra "Couldn't save…" com Try again; renomear e tentar de novo salva.
- OBS: título com "no signal" faz o 1º "Check the connection" falhar (sem vídeo).
- Gravação: título com "no recording" faz a 1ª gravação falhar.
- Chave nova ("New key") faz o 1º check seguinte falhar ("OBS is still using the old key").

| Id | Cenário | Resultado simulado |
|----|---------|--------------------|
| LS-N1 | Título vazio | "Add a title." ao tentar agendar |
| LS-N2 | Horário passado (novo, ou editar mudando o horário) | "That time has passed. Pick a later one."; editar sem mexer no horário não reclama |
| LS-N3 | "Pick tiers" sem tier | "Pick at least one tier, or choose Everyone." |
| LS-N4 | Mesmo título e horário de outra live | "“X” is already scheduled at that time."; bloqueia |
| LS-N5 | Cruza outro evento ou live | Aviso amarelo "Overlaps X at HH:mm. You can still schedule it."; não bloqueia |
| LS-N6 | "Add it to a course" ligado sem curso ou módulo | "Pick the course and module for the recording."; o Switch agora abre Course e Module |
| LS-N7 | Falha ao salvar | Aviso vermelho + Try again |
| LS-N8 | Editar sem mudar nada | "Save" desabilitado |
| LS-S1 | Go live com outra live no ar | Toast "You are already live with “X”. End it first." |
| LS-S2 | Check the connection sem rede | "Couldn't reach OBS. Check your connection, then check again." + Try again |
| LS-S3 | Título "no signal" | 1ª vez "OBS isn't sending video yet…" + Try again; 2ª conecta |
| LS-S4 | Depois de "New key" | 1ª vez "OBS is still using the old key…"; 2ª conecta |
| LS-S5 | Conexão normal | "OBS connected" e Go live habilita |
| LS-S6 | Título "no recording" | Ao fim, "Couldn't make the recording." + Try again; depois do Try again fica pronta |
| LS-S7 | End livestream | Pede confirmação ("Keep streaming" / "End livestream"); sem volta |
| LS-R1 | Sair do estúdio depois de encerrar | A gravação termina mesmo assim (~3,5 s, `useRecordingMaker`); a lista nunca fica em "Processing…" |
| LS-R2 | Add to course ligado | Quando a gravação fica pronta, entra como rascunho no módulo escolhido; coluna Course vira "Lesson in …" |
| LS-R3 | Save as a lesson (gravação pronta) | Escolhe curso e módulo, título e Chat replay; sem cursos, aviso "There are no courses yet" |
| LS-R4 | Aula salva com "Chat replay" ligado (02/12) | A aula guarda `chatReplay` e o `streamId` da live; no player do aluno aparece a aba "Chat replay" com o chat da live (`courses/lesson-tabs.tsx`); sem mensagens: "Nobody wrote in the chat during this livestream." Teste: `scripts/livestreams-chat-replay.mjs` |
| LS-A1 | Calendar do aluno (02/12) | As lives guardadas com "Calendar and Live page" (`streamItems`) aparecem no Calendar do aluno; abrir uma leva a `/c/<coach>/live/<id>` (o cadeado e o upgrade ficam lá). Teste: `scripts/livestreams-student-access.mjs` |
| LS-A2 | Home do aluno, cartão "Up next" (02/12) | O cartão usa a próxima live guardada (a de exemplo sai) e o botão do rodapé vira "Open the live page" (ou "Watch now" no ar), que leva à página da live. Mesmo teste |
| LS-T1 | Live sem tiers | Todos os alunos veem |
| LS-T2 | Live de um tier acima do aluno | Na lista do aluno: linha "Included in <tier>"; na página: cadeado, "<título> is part of <tier>" e o botão "See <tier>" abre o diálogo de upgrade, sem chat |
| LS-T3 | Ver a live com a gravação falha | Aluno: "The recording isn't available right now." |
| LS-L1 | Título longo | Quebra em até 2 linhas (estúdio), trunca com tooltip (tabelas) |

## Pendências e decisões
- **Figma (sem Figma nesta rodada):** estados novos: Schedule com erros, aviso de conflito e falha; modal Course/Module; checando/conectado/erro de OBS; modal "End this livestream?"; gravação falha; lista do aluno com cadeado; abas Live/Recordings.
- **Feito em 02/12 (autorizado):** leitor de "Chat replay" no player da aula (LS-R4). Acesso do aluno pelo Calendar e Home (LS-A1, LS-A2: `components/calendar/student-calendar.tsx` e `widgets/catalog/calendar.tsx`, `NextLive`). **Pendente:** `ui/modal.tsx`, `toolbar.tsx`; as variantes week e timeline do `NextLive` também leem as lives guardadas (a de hoje entra na agenda do dia); o widget de notícias não tem lives.
- Quem vê: usa a regra dos Downloads (o tier listado e os de cima). O texto de `docs/components.md` §Downloads ("lista exata") está desatualizado em relação ao código.

## Telas para a comparação código × Figma (localhost + extensão do navegador, 390, 768, 1440, 1920)
Rota `/admin/kairo/livestreams` e `/c/kairo/live`. Figma 533:7152 e 1485:*.
1. Lista: 01 Coming up (cartão Next livestream: 3 colunas só a partir de xl), 01b sem livestreams, 01c nada ao vivo, 01d Recordings, 01e ações da linha.
2. 02 Schedule a livestream: normal, 02b erros, 02c conflito, 02d falha com Try again, 02e Add to course (Course e Module).
3. Estúdio: 03 Connect OBS, 03b checando, 03c conectado, 03d erro de OBS, 04 Live, 04b End this livestream?, 05 Ended, 05d gravação falhou, 05e Save as a lesson (com e sem cursos).
4. Aluno: lista com "Included in <tier>", página com cadeado e diálogo de upgrade, gravação indisponível.
Estado: código e testes fechados; a comparação visual e as correções de Figma entram na próxima etapa.
