# Students (Admin): cenários simulados

Atualizado em 01/12/2026 (Fase 2, só código). Telas em `src/components/admin/students` (`students.tsx`, `student-profile.tsx`, `student-message.tsx`, `import-dialog.tsx`); dados em `lib/data/people.ts` e `payment-alerts.ts`. Roster e regras: `docs/admin-v2.md` (Students).

Teste: `CHROME_PATH="<Chrome for Testing>" node scripts/students-flow.mjs` (servidor em localhost:3000; `W=390` para outra largura). Usa `/admin/kairo/students`.

## Como simular
- Sem conexão: desligar a rede do navegador (Export, Retry now, Send payment link, Message).
- O que o coach muda (tier, grupo, pagamento resolvido, “Reviewed”) vale até recarregar a página; remoções também.

## Erros e acertos
| ID | Onde | Cenário | Resposta |
|---|---|---|---|
| ST-01 | Lista | Abrir | 201 alunos, 5 Payment issues |
| ST-02 | Lista | Busca só com espaços | Não filtra |
| ST-03 | Seleção | Remover um aluno que estava selecionado | A barra reconta (“1 selected”) |
| ST-04 | Remove | Undo | O aluno volta |
| ST-05 | Barra, Move to tier | Vários alunos | Muda só quem não estava no tier; avisa quantos ficaram; Undo restaura só essas pessoas; quem veio por oferta não muda |
| ST-06 | Barra e perfil | Add to group / Tier / Group no perfil | A lista, o filtro e o drawer mudam; Undo |
| ST-07 | Barra | Todos já no grupo ou tier | Erro “Already in …”; nada muda |
| ST-08 | Perfil › Review | Retry now | Sem conexão: erro com Try again. Retentativa em curso: “Payment received”, o aluno sai de Payment issue e o contador cai. Retentativas encerradas (Priya, Tom): “The card was declined again”, com Send payment link |
| ST-09 | Perfil › Review | Send payment link | Sem conexão: erro com Try again; com conexão envia |
| ST-10 | Perfil › Review | Mark as reviewed | Marca “Reviewed”; o item fica desligado |
| ST-11 | Message | Convidado entre os destinatários | “In their notifications” desligado com aviso (“Not joined yet” ou “N not joined yet”); vai por e-mail; o título acompanha os chips |
| ST-12 | Message | Sem conexão | Erro com Try again; o texto fica na janela |
| ST-13 | Lista e barra | Export | Sem conexão: erro com Try again |
| ST-14 | Perfil › Review | Disputa (Jonas Weber) | Sem Retry now nem Send payment link (a disputa se responde em Sales) |
| ST-15 | Aba do navegador | Título | Sem “Prototype” |
| ST-16 | Lista | Largura | Sem rolagem lateral na página |
| ST-18 | Import (CSV) | Coluna Plan mapeada para Tier | Lê a coluna: Basic = primeiro tier, Pro = segundo (ou o nome do tier); aluno convidado mostra “—” em Courses |
| ST-17 | Import | Passo das colunas em janela baixa (1440×600) e em 320×700 | As 6 linhas aparecem inteiras; alunos novos como Invited |

Já cobertos por outros testes: Remove de Marco Bellini (`offers-flow`, `sales-overview`), e-mails duplicados, inválidos e já alunos no Import (`forms-rule`), abas (`tabs-motion`).

## Pendências
- Figma (01/12/2026): atualizado. Novos estados 02g (convidado), 03c (importação concluída) e 04b (mensagem com convidado); lista com “—” em Courses do convidado; Alex com os dados do código. Sem pendência de paridade nesta seção, exceto o botão “Open journal” do drawer (está no Figma, não no código; decisão aberta).
- Preço do tier nos alertas (Tom Okafor €129, Alex €49) vem da Kairo; na Northline o Trading Desk custa €390. Decisão aberta.
