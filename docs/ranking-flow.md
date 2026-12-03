# Ranking: fluxo, regras e cenários simulados (01/12/2026)

Figma: `Admin · 14 Ranking`, seção `1485:118296`, mapa do fluxo `1988:77929`. Hoje do protótipo: 12/11/2025 (`lib/clock.ts`).

## Arquivos

| Onde | O quê |
|---|---|
| `src/lib/data/ranking.ts` | base única: setup, placar, competições, validações, pontos e selos |
| `src/components/admin/ranking/` | `ranking-admin.tsx` (página e Leaderboard), `competitions-tab.tsx`, `competition-modal.tsx`, `points-tab.tsx`, `use-ranking.ts` |
| `src/components/student/ranking.tsx` | página do aluno |
| `src/components/student/ranking-gate.tsx` | módulo desligado, aberto pelo endereço |
| `scripts/ranking-flow.mjs` | teste dos cenários abaixo (uma largura por vez) |

## Regras

- Pontos ranqueiam o aluno: o total do mês sai da tabela do Admin (só ações ligadas). Week e All time são amostras sobre esse total. Com a tabela padrão os totais são os do Figma.
- O período e o grupo escolhidos no Admin são só da visão do coach. O aluno começa sempre em Month.
- O aluno vê uma competição: entre as que pode entrar, a que está rodando (a que acaba antes); senão a próxima. Quem não pode entrar não vê.
- Apelido ou nome real segue a competição que o aluno vê; sem competição, apelido.
- Encerrada: só leitura. "End now" aparece só em competição rodando; com inscritos, o primeiro colocado (pelo critério dela, entre quem pode entrar) é o vencedor.
- Nada promete notificação ao aluno.
- Falha simulada: sem conexão (`navigator.onLine` falso) ou nome com "fail" em competição e selo (`saveFails`, o mesmo do Calendar).

## Cenários simulados

| ID | Cenário | Resposta |
|---|---|---|
| RK-01 a 03 | Abas, tabela, período do Admin | abas com nome; linhas mudam |
| RK-04, 05 | Filtro de grupo; grupo sem pontos | linhas do grupo; "No students in this group yet" + "Points appear here once someone in the group is active." + Show all groups (Figma Ranking 02 `1485:118419`?) |
| RK-07 a 11 | Admin chega ao aluno | período padrão Month; próxima competição; pontos, selos e apelidos; Week/Month/All time |
| RK-12 a 15 | Take part, Leave, opt out | confirmação; falha com Try again |
| RK-16 | Entrantes | o aluno soma 1 no card do Admin |
| RK-17 a 19 | Modal novo | Create desabilitado; datas 15 a 30/11; sem promessa de notificação |
| RK-20 | Nome repetido | "You already have a competition with this name" |
| RK-21, 22 | Sem Starts ou Ends | "Pick a start date" / "Pick an end date" |
| RK-23 | Fim antes do início | "It can't end before it starts" |
| RK-24 | Data no passado | "That date has passed. Pick today or later" |
| RK-26, 27 | Falha ao salvar competição | aviso no modal + Try again |
| RK-28, 29 | Criar e editar | "scheduled" / "saved"; Save só com mudança |
| RK-30 a 33 | Who can enter | exige escolha; fora do tier não vê |
| RK-34 a 38 | End now | só rodando; falha; Undo; sem inscritos não há vencedor; com inscritos premia |
| RK-39 | Encerrada | só ver, interruptor desabilitado |
| RK-40, 41 | Apagar | falha com Try again; Undo |
| RK-42 | Nome longo sem espaços | quebra dentro do card |
| RK-43 | Pontos a 390 e 320 px | Points e On visíveis sem rolar |
| RK-44 a 47 | Pontos inválidos | negativo, vazio, decimal, acima de 99.999, texto: erro no campo, foco mantido (Esc cancela) |
| RK-48, 49 | Salvar pontos | falha com Try again; "Points saved" |
| RK-50, 51 | Efeito dos pontos | ranking e página do aluno mudam; tudo desligado avisa |
| RK-52 a 58 | Selos | vazio; repetido; falha; criar; editar; chega ao aluno; apagar com Undo |
| RK-59, 60 | Módulo desligado | aluno: "Ranking isn't available"; Admin avisa |
| RK-61 a 65 | Plataforma nova | listas vazias; "Not earned yet"; "Pick tiers or groups" sem opções orienta |

## Fora do fluxo (arquivos compartilhados, para a validação cruzada)

- `components/widgets/catalog/progress.tsx` e `lib/data/sample.ts` (`LEADERBOARD`, `RANK_HISTORY`): widgets de ranking mostram o aluno em #12; a página mostra #5. Ligar os widgets a `lib/data/ranking.ts`.
- `lib/data/people.ts`: `RANK_METRICS` e `BADGES` ficaram sem uso; `Competition` pode ganhar `endedOn`.
- `components/student/profile.tsx`: "Show me in the ranking" diz "Only scores and percentages"; a página diz "Others see your nickname, never amounts". Unificar.

## Figma (só leitura; diferenças a corrigir lá)

- 03 New competition: "15 Nov" e "30 Nov" com dia da semana errado; botão Create ativo com nome vazio.
- 01: nota com "V2:"; aba Leaderboard com o rótulo "Ranking by the chosen metric".
- Sem desenho no Figma: End now, editar e apagar selo, erros do formulário e dos pontos, falha com Try again, estados vazios por grupo, "No action gives points", módulo desligado e a página nova do aluno.
