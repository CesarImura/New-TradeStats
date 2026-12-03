# Join (telas públicas) e Course: cenários simulados

Script: `scripts/join-course-flow.mjs` (`CHROME_PATH=... node scripts/join-course-flow.mjs`, servidor em localhost:3000; `W=390` para outra largura).
Figma: pendente (ver "Paridade" no fim). Link de agendamento, Restore e clique no preview: ver `docs/editor-flows.md`.

## Código de 6 dígitos (login, conta após o pagamento, cadastro grátis) — `CodeInput`, account-pages.tsx
| Cenário | Resposta simulada |
|---|---|
| Qualquer código de 6 dígitos | Entra |
| `000000` | "That code doesn't match…"; caixas vazias e foco na primeira |
| `111111` | "That code expired. Send a new one…" |
| "Send a new code" | Aviso "New code sent"; botão espera 30 s ("Send a new code in 24 s") |
| Digitar de novo depois do erro | Erro some |
O painel do protótipo diz quais códigos mostram erro (screen-controls.tsx). O seletor Discord segue entrando direto.

## Convite e lista de espera
| Cenário | Resposta |
|---|---|
| Convite com `?invite=expired` | "This invitation expired · Ask <coach> to send you a new one." |
| Lista de espera, mesmo e-mail duas vezes no mesmo grupo | "That e-mail is already on the list…"; a posição não sobe |

## Checkout (Subscribe) — como a oferta
O painel do protótipo escolhe o que o pagamento devolve (`demo-store.ts`): Paid, Card declined, Bank asks to confirm.
| Cenário | Resposta |
|---|---|
| Paid | Vai a `/account` |
| Card declined | Erro "Your card was declined. Nothing was charged…", botão volta a ficar ativo |
| Bank asks to confirm | "Confirm in my bank app" conclui; "Cancel" mostra "The payment was not confirmed…" |
| Cupom inexistente | "This code doesn't exist" (o exemplo do campo agora é `AUTUMN20`, que existe) |

## Course (Design › Course)
| Cenário | Resposta |
|---|---|
| Cabeçalho do curso | Sempre ligado (o interruptor fica desligado e diz "Always shown"); sem ele somem Start, Resume e See tiers |
| Outras seções desligadas | Somem da página do aluno; o cabeçalho continua |
| Nome da página | Usa a palavra da comunidade ("Playbook", "Academy"…) em "Back to …" e no menu de páginas |

## Foco do teclado
Ao abrir ou recarregar o Design, o foco entra no editor (abaixo de 1280 px, no aviso de tela estreita); o primeiro Tab não cai nos itens do Admin atrás.
- Quem puxa o foco: `src/components/admin/design/editor/use-focus-once-shown.ts`, assim que a página fica visível (tenta por até 5 s).
- "Open the editor anyway": o foco passa para o editor.
- `scripts/join-course-flow.mjs` cobre o checkout (Paid, Card declined, Bank asks to confirm) e o Course. Ele não testa o foco.
- Em 390 px, depois de "Open the editor anyway", o cartão da direita cobre o painel. Fica assim: o editor exige 1280 px. Nessa largura o script clica direto nos elementos.

## Ainda não simulado (decisões abertas)
Vídeo do Welcome sem ação; "2 changes" depois de apagar e voltar o título; fundo da plataforma "Every page" como padrão; visual do Join na tela de conta; Course sempre no primeiro curso.

## Paridade Figma ↔ código (pendente, nada feito no Figma)
Criar: estados de erro do código (`000000`, `111111`, reenvio), convite expirado, lista de espera duplicada, checkout recusado e com banco (Subscribe 03c), "Editor · Course" (seção própria, cabeçalho fixo, sem "Layout for"), tela `open-course` do tour (só no código por enquanto: `tours.ts`, passo "Open your course").
