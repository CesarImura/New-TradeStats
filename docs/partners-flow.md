# Partners (Fase 2, 01/12/2026)

Código: `src/components/admin/partners/partners-admin.tsx` (admin), `src/components/student/partners.tsx` (página do aluno),
`PartnerLinks` em `src/components/widgets/catalog/brand.tsx` (widget), dados em `src/lib/data/partners.ts`,
`?ref=` em `src/components/public/checkout.tsx`. Figma: seção Partners (537:7152), **pendente** (só flow map; estados novos não desenhados).
Vault: Features/2026-10 Partner offers and affiliates; Updates/2026-10-21 Charts as the coach's view, trading colours, downloads and partners.
Tudo simulado: cliques, sign-ups e ganhos são números de exemplo; nada é rastreado.

## Regras

- Desligar o programa de afiliados vale na hora (não é rascunho) e mostra "Undo". Ligar também vale na hora. Os outros campos são rascunho até "Save".
- Comissão: 1 a 100 (inteiro). 0 ou vazio mostra "Use 1 to 100" e desliga o Save. Voltar ao valor salvo desliga o Save.
- Oferta do catálogo: só "Who gets it" muda; nome, deal, código e link ficam travados (os ganhos são contados pelo link).
- O catálogo mostra a comissão de cada parceiro. Sem dica ⌘K dentro do modal.
- Nome repetido (sem diferenciar maiúsculas) é recusado. Código só aceita letras, números, "-" e "_".
- Oferta de um tier acima do aluno: na página aparece com cadeado e "See <tier>" (ou some, se o coach escolheu esconder o bloqueado em Access). No widget, igual: com cadeado e levando à página (nunca ao link do parceiro), ou escondida.
- Módulo Partners desligado: o endereço direto `/c/<coach>/partners` mostra a tela de "não existe" (como Charts); o preview do coach continua abrindo.
- "Who can share" = "Paid tiers": o aluno do tier grátis não vê o link nem o código; vê o convite "Upgrade to get your link", que abre o diálogo de upgrade.
- `?ref=alexm` (link do aluno de exemplo) é aceito no checkout: "Invited by Alex".

## Cenários simulados

| # | Cenário | Resultado |
|---|---|---|
| P-1 | Desligar o programa | grava na hora, estado "The program is off", toast com Undo; vale após recarregar |
| P-2 | Undo do programa | volta a ligar |
| P-3 | Comissão 0 / vazia / 150 | erro + Save desligado / Save desligado / vira 100 |
| P-4 | Salvar comissão 25 | "Affiliate program saved" |
| P-5 | Link sem `https://` | erro "Use a full link, starting with https://" (só depois de digitar) |
| P-6 | Nome repetido | erro "You already have a deal with this name", Add desligado |
| P-7 | Link com "fail" | falha simulada: aviso "Couldn't save…" e o modal fica aberto; editar o campo limpa o aviso (tentar de novo = Add/Save) |
| P-8 | Link válido | oferta entra na lista, toast "added" |
| P-9 | Remover oferta | toast com Undo; Undo devolve no mesmo lugar |
| P-10 | Busca no catálogo sem resultado | "No partner matches “…”" |
| P-11 | Catálogo: já adicionado | tag "Added", sem botão |
| P-12 | Oferta desligada (switch) | some para o aluno; religar devolve |
| P-13 | Lista vazia | estado vazio "No deals yet" com dois botões |
| P-14 | Oferta de tier acima (aluno) | cadeado e diálogo de upgrade; widget sem link externo |
| P-15 | Aluno sem ofertas | "No deals yet" |
| P-16 | Módulo desligado, endereço direto | página inexistente |
| P-17 | Aluno grátis, programa "Paid tiers" | convite de upgrade no lugar do link |
| P-18 | Programa desligado (aluno) | o cartão do link não aparece |
| P-19 | `?ref=alexm` no checkout | "Invited by Alex", sem erro de código |

## Teste

`CHROME_PATH=… W=1440 node scripts/partners-flow.mjs` (servidor em localhost:3000). Cobre P-1 a P-19 (menos os que são só visuais).
Todos os cenários têm script (P-2, P-5, P-11, P-13, P-15 e P-18 acrescentados em 02/12/2026).
