# Sales & payments: cenários simulados

Fase 2 do plano global (01/12). Tudo é simulado, sem backend; os dados são fictícios. Script: `scripts/sales-payments-flow.mjs` (um tamanho por vez: `WIDTH=390|768|1440|1920`). O que o parceiro de pagamento responde (Paid, Card declined, Bank asks to confirm) é escolhido no painel de demo (Demo settings), fora do produto.

## Cenários

| Ação | Acerto | Erro / borda | Onde |
|---|---|---|---|
| Preço do tier (Tiers · Edit) | `49,99` ou `49.99` vira €49.99 | Só um ponto e 2 casas; zero ou vazio desabilita Save tier | `tiers.tsx` (`moneyInput`), `access.ts` (`amount`) |
| Payouts · Change | O Account holder abre com o nome do painel; Save troca IBAN e titular, o painel mostra o titular salvo e avisa "Bank account updated" | Cancel mantém a conta conectada; IBAN inválido ou titular vazio desabilita Save | `payouts.tsx` |
| Cupom no checkout | AUTUMN20 (todos os planos), DESK50 (só Trading Desk) | Outro plano, inexistente, vencido (data), sem usos, pausado: aviso e preço normal; trocar de plano reavalia | `checkout.tsx` (`applyCode`) |
| New coupon · piso de preço | Desconto que deixa todo plano alcançado em €10 ou mais libera Create (€39 num plano de €49 deixa exatamente €10) | % ou € que leva o plano mais barato (mensal ou anual) abaixo de €10: borda e texto vermelhos "Below the €10 minimum for <plano>" e Create desabilitado; trocar para Pick tiers reavalia. Planos "Offer only" ficam fora da conta | `coupons.tsx`, `people.ts` (`COUPON_FLOOR`) |
| New coupon · validade (Ends, opcional) | Hoje (12/11) ou depois; vazio = sem fim | Data antes de hoje: "Pick a date that isn't past" e Create desabilitado | `coupons.tsx` (`TODAY_ISO`) |
| New coupon · uso por pessoa | Texto fixo "One use per person." | Sem campo para mudar; Limit continua sendo o total de usos | `coupons.tsx` |
| Cupom no checkout · um uso por pessoa | E-mail que nunca usou o código aplica o desconto; pagar registra o uso (`coupon-uses`) | Mesmo e-mail (sem diferenciar maiúsculas e espaços): "This code was already used with this e-mail…", preço normal. Exemplo pronto: AUTUMN20 com o e-mail da Elena Rossi. Cartão recusado não registra uso | `checkout.tsx` (`applyCode`), `people.ts` (`COUPON_USES`) |
| "Soon" em Trade reviews | Benefício genérico "Group trade reviews · Soon", opção do cadastro (`suggest.ts`, hoje sem tela que a mostre) e texto do widget na galeria do Editor | | `access.ts`, `suggest.ts`, `builder-panels.tsx` |
| Cupom no checkout · piso | Cupom dentro do piso aplica inteiro | Cupom maior (salvo antes): desconto cortado em €10, com aviso; plano já em €10 ou menos: nada é descontado, com aviso, e o código não entra na compra | `checkout.tsx` |
| Página de vendas · Trade reviews | Card aparece como "Trade reviews · Soon" | | `sales-page.tsx` |
| Checkout (assinatura) | Paid vai para a conta | Card declined: erro e nada cobrado; Bank asks to confirm: confirmar ou cancelar | `checkout.tsx` |
| Transactions · Try again now | Paid: vira Paid | Card declined: continua Failed, aviso; Bank asks: continua aberto | `transactions.tsx` |
| Transactions · layout (01/12) | Abaixo de 1280 px "When" vai para baixo do nome, Invoice vira só ícone e "Answer the dispute" vira "Answer" (nome acessível completo); a 768 px a tabela cabe sem cortar as ações; no celular rola de lado | Lista vazia ("No payments match." e os outros avisos) fica visível a 390 px, mesmo com a tabela rolada | `transactions.tsx` |
| Transactions · Refund | Confirma no modal, vira Refunded e a contagem sobe | Cancel não reembolsa | `transactions.tsx` |
| Grupo · datas | Start e End válidos criam | End antes de Start: erro e Create desabilitado | `groups.tsx` |
| Alertas (Sales, Overview, Students) | Mesma lista nos três: 2 Failed, 1 Disputed, 2 Retrying | Ações mostram aviso (Send link, Retry, Pause) | `payment-alerts.ts` |

Journal (01/12): nos planos de exemplo, na aba Access e na oferta Coaching Silver o benefício aparece como "Journal feedback · Soon" (`access.ts`, `offers.ts`). Planos já editados e salvos no navegador mantêm o texto antigo.

Relógio: checkout, página de vendas e conta usam `TODAY_ISO` (12/11), não mais a data escrita à mão.

## Não coberto pelo script (manual)

- Try again now com Card declined / Bank asks: o painel de demo só aparece nas telas públicas.
- Parcela atrasada: só aparece como Retrying/Failed nos alertas; sem tela própria.
- Pausar acesso e remover aluno pelos alertas: só aviso (decisão 5 abaixo).

## Figma (paridade, pendente)

Transactions abaixo de 1280 px (01/12), a anotar no Figma na fase 3: Sales · 13 Transactions (1485:116455) sem versão estreita ("When" sob o nome, ações compactas).

Cupom e página de vendas (01/12), a levar ao Figma: Sales · 12 New coupon (1485:116433) com a dica "Minimum price €10", o erro do piso e a linha "One use per person."; aviso de desconto cortado no checkout; card "Trade reviews · Soon" na página de vendas; erro "código já usado" no checkout; "· Soon" no benefício "Group trade reviews" e no widget Coach feedback da galeria do Editor.

Sem Figma nesta rodada. Também falta no Figma: titular do Payouts (painel e Change) e o texto "Journal feedback · Soon" nos planos, na aba Access e na oferta. A criar: 03c (2006:77833) e 05c (2008:82879) em `docs/maps/screens.md`; estados de erro: preço, cupom de outro plano, modal de Refund, IBAN inválido no Change, datas do grupo.
