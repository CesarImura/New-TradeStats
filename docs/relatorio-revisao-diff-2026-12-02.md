# Revisão do diff · admin-v2 (mac-admin-v2) · 02/12/2026

Só leitura: nenhum arquivo de código foi editado nesta revisão. Escopo: `git diff -U0 -- src` (200 arquivos rastreados, 4098 inserções e 1981 remoções só em `src/`) mais os 25 arquivos novos de `src/` (5865 linhas adicionadas no total). Método: as skills `code-review` (pede um PR), `consistent-ui` e `ui-consistency:verifying` existem na sessão, mas disparam agentes pesados e o coordenador pediu carga abaixo de 4; por isso a revisão foi manual, por varredura das linhas adicionadas com regras fixas (valores soltos, textos, acessibilidade, depuração) e leitura dos arquivos compartilhados (`ui/button.tsx`, `ui/modal.tsx`, `lib/prototype-store.ts`, `lib/data/access.ts`). Verificações de máquina feitas antes: `tsc --noEmit` sem erro; eslint dos arquivos alterados 0 erros e 4 avisos antigos.

## Resumo por gravidade
| Gravidade | Achados |
|---|---|
| Alta | 0 |
| Média | 2 (A1, A2) |
| Baixa | 6 (B1 a B6) |
| Informação (sem ação) | 5 |

Nada de bloqueio para commit. Os dois médios merecem a decisão do Gustavo antes de publicar.

## Médios
**A1. Link desabilitado continua clicável e sem aparência de desabilitado** · `src/components/ui/button.tsx:56-57`
O novo ramo de link (`render` com `href`) troca `disabled` por `aria-disabled` e `tabIndex=-1`, mas as classes de `disabled:pointer-events-none disabled:opacity-50` (linha 7) só valem para `:disabled`; num `<a aria-disabled>` o clique do mouse ainda navega e o botão não fica esmaecido. Hoje nenhum uso conhecido passa `disabled` com `href` (varredura por `render=` + `disabled` não achou), então é latente. Sugestão: acrescentar à lista de classes `aria-disabled:pointer-events-none aria-disabled:opacity-50` (precisa da frase direta do Gustavo, o arquivo é compartilhado).

**A2. "AI assistant" passou a ser liberado a partir do primeiro tier, sem decisão registrada** · `src/lib/data/access.ts:219`
`ACCESS_FEATURES` mudou `ai` de `from: 1` para `from: 0` (e o nome de `journal` ganhou " · Soon", linha 216). A mudança do AI muda quem recebe o recurso em `featureTiers()` (linha 225 em diante): todos os tiers pagos, não só do segundo em diante. Não achei decisão em `docs/decisoes-abertas.md` nem no `CHANGELOG`. Sugestão: confirmar com o Gustavo; se for intencional, registrar a decisão e o texto "Unlimited AI questions" do tier de entrada; se não, voltar para `from: 1`.

## Baixos
**B1. Sombras ainda com `rgb()` solto** (um uso cada, decisão 1 do relatório final: ficam):
`components/admin/notifications-menu.tsx:85`, `overview.tsx:203`, `ui/video-player-parts.tsx:159` e `:172`, `ui/media-card.tsx:11`, `design/fields/color-picker.tsx:126` e `:170`, `design/editor/page-builder.tsx:758`, `design/editor/grid-widget.tsx:36` e `:47`, `content/cover-panel.tsx:130`, `tour/tour.tsx:266` e `:400`. Os quatro tokens já cobrem os usos repetidos (`shadow-a-modal`, `-popover`, `-chip`, `-panel`).

**B2. Larguras e alturas arbitrárias em px (50 ocorrências nas linhas adicionadas)**, maiores concentrações: `sales/transactions.tsx:62` e `:67` (colunas `w-[150px] xl:w-[190px]`), `ranking/points-tab.tsx:40` (`w-[130px]`), `content/course-settings.tsx:42` (480), `content/new-course.tsx:199` (660) e alturas 664/744, `content/cover-panel.tsx:152` (68), `command-palette.tsx:180` (140), `design/panels/settings-panel.tsx:292` (94), `livestreams/livestreams-admin.tsx:75` (230). Sugestão: aceitar as que vêm do desenho (colunas de tabela, alturas do novo curso) e só criar tamanho padrão para a repetida (as de modal já viraram `size`).

**B3. `confirm()` nativo ao remover página** · `design/fields/pages-field.tsx:29`
Usa o diálogo do navegador (`confirm`), fora do visual do Admin e sem o Undo que o resto do produto usa. Sugestão: trocar por aviso com Undo (toast), como Ranking e Sales; pede decisão de produto.

**B4. "program" em inglês britânico** · `components/admin/partners/partners-admin.tsx:45` e `:58` ("Affiliate program is off", "Affiliate program saved"), e o nome do quadro "Partners · 03 Affiliate program" no Figma. A regra é inglês britânico (colour, e-mail, instalment); "programme" seria a grafia britânica. Sugestão: decidir se o produto adota "programme"; se sim, trocar no código e no Figma juntos.

**B5. Chaves internas com "v2"** · `components/admin/settings/settings-account.tsx:21` (`"tax-v2"`) e `:86` (`"team-v2"`). Não aparecem ao usuário, mas a regra do produto é não falar de versões. Renomear mudaria o armazenamento dos dados de exemplo; sugestão: deixar e registrar.

**B6. Controle de demonstração sem agrupamento acessível** · `components/prototype/screen-controls.tsx:25`
Os botões do seletor de resultado têm `aria-pressed`, mas não estão dentro de um grupo com nome (`role="group"` com `aria-label`). É um controle de demonstração, fora do produto. Sugestão: manter.

## Informação (sem ação)
1. Marca: nenhuma ocorrência de "Traderhub" ou "TradeStats" nas linhas adicionadas.
2. "unlock" como verbo de acesso: 0 textos visíveis novos (só o nome `UnlockDialog` e `unlockTier`, identificadores de código). `Included in <tier>` aparece em `student/live-watch.tsx:44`.
3. "anytime" / "at any time": os textos legais (`public/account-pages.tsx:464-465`) usam "at any time"; os de interface usam "anytime" (`student/profile.tsx:219`, `:278`; `admin/design/editor/switch-look.tsx:51`), de acordo com a regra.
4. Acessibilidade: 0 `<img>` sem `alt`, 0 `div`/`span` com `onClick` sem `role`, 0 `tabIndex` positivo, 0 `dangerouslySetInnerHTML`, 0 `localStorage` fora do store; botões só com ícone têm `aria-label`; os `<input>` sem rótulo na mesma linha estão dentro de `AdminField` (que envolve em `<label>`), então ficam rotulados. 18 `<button>` sem `type` (por exemplo `charts/chart-workspace.tsx:196-287`) estão fora de `<form>`, sem efeito.
5. Valores soltos de cor: 0 hex e 0 `rgb()/hsl()` fora de CSS e fora das sombras listadas em B1.

## Pontos conferidos nos arquivos compartilhados (sem problema)
- `ui/modal.tsx`: a prop `size` entra depois da classe padrão e antes do `className`, e o `tailwind-merge` mantém a última largura (`sm:max-w-*`), então uma janela com `size` e sem `className` tem exatamente a largura pedida (medido: 420, 480 e 600 px).
- `lib/prototype-store.ts`: `setDraft` e `setStored` agora devolvem o resultado de `write()`, que já devolvia `ok`; quem ignorar o valor continua igual. As datas passaram a usar `demoNow()` (relógio da demo).
- `lib/data/access.ts`: `amount()` aceita "€49,99" e "€1,200" sem quebrar valores sem vírgula; a mudança é compatível com os usos atuais.
- Sombras: `src/app/admin-effects.css` (novo) define os 4 tokens e os utilitários; o CSS compilado gera `.shadow-a-*` com os mesmos valores de antes.

## Não verificado nesta passada
- Comportamento em telas do aluno afetadas pelo `ui/button.tsx` (58 arquivos importam): coberto só pelo bench de widgets (324 de 324 células) e pela tipagem.
- Contraste de cores nas telas novas (nenhuma cor nova foi criada; só tokens existentes).

## Atualização (02/12/2026, depois do "faça o recomendado")
- **A1 corrigido** (`ui/button.tsx`): link com `href` desabilitado ganha `pointer-events-none opacity-50`; sem usos de link desabilitado em `src/`.
- **A2 decidido**: AI assistant a partir do Core vale (decisão do Gustavo de 01/12); nada a mudar em `access.ts`.
- **B3 corrigido** (`pages-field.tsx`): `confirm()` nativo trocado por `AdminModal` size sm; testado na cópia 3100.
- **B4 corrigido** (`partners-admin.tsx`): "programme" em todos os textos visíveis do arquivo e no Figma; sobram `sales-admin.tsx:110` e `lib/data/sales-page.ts:67` ("program") e o nome do quadro no Figma.
- **Novo risco:** `scripts/partners-flow.mjs` ainda procura "Affiliate program" e falha com o texto novo; versão com os textos trocados passa (35 ok).
- **Segmented** (`controls.tsx:194`, `invisible` → `opacity-0`): parte da mudança de acessibilidade registrada em `docs/admin-v2.md:212` (também em `ui/tabs.tsx` e `ui/segment-group.tsx`), não commitada; ver a composição do commit.
- Verificações: `tsc` e `eslint` dos três arquivos sem erro; fluxos a 1440 px na cópia: partners 35, editor-pages 33, editor-menu-style 13, sem falhas.
- **`scripts/partners-flow.mjs`** atualizado (8 linhas, "Affiliate programme", "The programme is off", "Turn on the programme") e rodado a 1440 na cópia 3100: 35 ok, 0 falhas. `button.tsx` mantém `opacity-50` no link desabilitado, igual ao botão. Decisão aberta: "program" em `sales-admin.tsx:110` e `lib/data/sales-page.ts:67`.
- **B4 concluído** (frase direta de 02/12, 23:28Z): "programme" também em `sales-admin.tsx:110` e `lib/data/sales-page.ts:67`; Figma: notas, rótulos e flow map do Partners. `sales-payments-flow` 48 ok e `offers-flow` 90 ok a 1440.
