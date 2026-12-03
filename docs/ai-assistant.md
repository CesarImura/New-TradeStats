# AI assistant · cenários simulados (Fase 2, 01/12/2026)

Figma 534:8164 · Código: `admin/ai/ai-admin.tsx`, `student/ai-chat.tsx`, `lib/data/ai.ts`. Teste: `scripts/ai-flow.mjs`.
O Content usa a IA para reescrever quiz e capítulos (com Undo) e `AskAi` nas aulas: não fazem parte deste fluxo e não mudaram.

## Regras
- `answerQuota(ai, tier, índice)` é a fonte única da cota "Answer questions": o Admin (Features & quotas) e o chat do aluno leem a mesma função. Número = por dia, 0 = Unlimited, vazio (`null`) = o tier não tem.
- O aluno só abre o chat se o tier estiver em Sales → Access (`featureTiers(..., "ai")`) **e** tiver cota. Antes, plano sem cota ganhava 30 perguntas e cota vazia virava Unlimited.
- Pelo Access padrão a IA começa no 1º tier pago (Core abre, cota 20), decisão de 02/12/2026; antes começava no 2º (`ACCESS_FEATURES` em `lib/data/access.ts`). Os testes usam `?tier=desk`.
- Preview do Design e o builder do admin mostram o chat sempre aberto.

## Cenários · aluno (`/c/<coach>/ai`)
| # | Cenário | Resposta simulada |
|---|---|---|
| AI-1 | Abrir o chat (Trading Desk, 50/dia, 4 já usadas) | "46 left" |
| AI-2 | Enviar duas vezes seguidas | só a primeira é aceita; um "Thinking" por vez; nunca fica preso |
| AI-3 | Pergunta com "offline" ou "timeout" | falha na 1ª vez: "I couldn't answer that just now" + **Try again**; não gasta pergunta; no retry responde |
| AI-10 | Pergunta com mais de 500 caracteres | campo para em 500; contador aparece a partir de 450 |
| AI-12 | Tier sem cota (campo vazio) ou fora do Access | bloqueio "… is part of <tier>" + Upgrade (toast) |
| AI-13 | Limite do dia atingido | campo e envio desligados, "0 left", "No questions left today. Back tomorrow." |
| AI-14 | "Answer questions" desligado no Admin | "… is paused for now", sem Upgrade |

## Cenários · Admin (código pronto, tela em "Coming soon")
A rota `/admin/<coach>/ai` mostra "Coming soon" (Flavio, 18/11); `ai-admin.tsx` fica pronto. Estes cenários **não têm teste no navegador**; o script planta em `proto:<coach>:ai` o que o Admin gravaria (cota vazia, 5, 0, recurso desligado).
| # | Cenário | Resposta simulada |
|---|---|---|
| AI-4 | Arquivo em formato não aceito (png…) | erro "isn't a format we can read" (PDF, Word, TXT, CSV) |
| AI-5 | Arquivo vazio | erro "is empty" |
| AI-6 | Arquivo acima de 50 MB | erro "is over 50 MB" |
| AI-7 | Arquivo válido | "added", "Learning…" ~2 s e depois "Learned" |
| AI-8 | Mesmo nome já adicionado | erro "is already added" |
| AI-9 | Test & correct, 1ª pergunta (CPI) | mesma resposta do chat do aluno (`aiAnswer`) |
| AI-11 | Cabeçalho | sem tag de versão |
| AI-12 | Esvaziar a cota de um tier | mostra "—" e salva "sem acesso" |

## Pendências (decisão do Gustavo)
Ver relatório: IA ativa no aluno e na venda × "Soon" no Admin; promessa "any time of day" na página de vendas; botões do Figma (Secondary); contador 0 da aba Questions no Figma.
