# Composição do commit · worktree admin-v2 (mac-admin-v2)

Gerado em 02/12/2026 em leitura (git status --short e git diff --stat), sem alterar o repositório. Nada foi commitado.

Total (atualizado na etapa final de 02/12/2026; veja a seção "Para apresentar ao Gustavo" com os números mais recentes): 302 entradas (M = alterado, ?? = novo, D = removido). Resumo do diff dos arquivos já rastreados: 225 files changed, 4918 insertions(+), 2186 deletions(-). Os arquivos novos (??) não entram nessa contagem de linhas. Antes da atualização eram 286 entradas e 216 files, 4595 inserções, 2062 remoções.

Verificações da etapa final (leitura, sem editar código): `tsc --noEmit -p .` sem erro; eslint dos arquivos de `src/` e `scripts/` alterados ou novos: 0 erros, 4 avisos antigos de variável não usada (`scripts/forms-rule.mjs` linhas 132 e 149; `scripts/onboarding-review.mjs` linhas 130 e 138).

## Entrou depois da primeira composição (16 entradas)
Admin (esta thread, com frase direta do Gustavo):
- `??` src/app/admin-effects.css (tokens de sombra: modal, popover, chip e panel; utilitários `shadow-a-*`; importado em `globals.css`)
- `M` src/components/admin/ui/modal.tsx (prop `size`: sm 420, md 480, lg 600; sem prop = 560)
- `M` src/components/admin/ui/video-player-menu.tsx, `M` src/components/admin/design/editor/drag-marks.tsx, `M` src/components/admin/design/editor/grid-widget.tsx, `M` src/components/admin/design/panels/flyout.tsx (sombra trocada por token)
- Também mexidos depois, já listados acima: `new-course.tsx`, `command-palette.tsx`, `course-builder.tsx`, `lesson-selection-bar.tsx`, `thumbnail-picker.tsx`, `video-player.tsx`, `settings-panel.tsx`, `design-workspace.tsx` (sombras), e as larguras de `admin-calendar.tsx`, `points-tab.tsx`, `publish-review.tsx`, `student-message.tsx`, `students.tsx`, `community-moderation.tsx`, `community-discord.tsx`, `community-spaces.tsx`.
Compartilhado (com frase direta do Gustavo): `M` src/components/ui/button.tsx (links com `href` não viram `role=button`).
Compartilhado do aluno (outras threads, Livestreams e Calendar): `M` src/components/calendar/student-calendar.tsx, `M` src/components/courses/lesson-tabs.tsx.
Scripts: `??` scripts/booking-link.mjs, `??` scripts/livestreams-chat-replay.mjs, `??` scripts/livestreams-student-access.mjs, `M` scripts/maps/components-screens.mjs.
Docs: `??` docs/decisoes-abertas.md, `??` docs/revisao-final-f4-2026-12-02.md, `??` docs/maps/divergencias.md, `??` docs/relatorio-final-admin-editor-2026-12-02.md (este fechamento) e a pasta `docs/figma-compare/` (inclui `editor/`, `modal-sizes/`, `charts/alt`, `downloads/alt`, `signup/alt`, `tour/alt`).
Figma (fora do git): aba Offers nas 11 telas de Tour, estilos de efeito `Admin / Shadow / Modal, Popover, Chip, Panel`, bloco "shadow" na Foundations · Admin, propriedades "Show Label Hint" e "Label Hint Text" no campo base, telas Calendar 02e, Sales 12, Students 04 e Tour Payouts 01 ajustadas.

Observação: mudanças de threads anteriores (Fase 2 e 3) estão juntas; o diff da thread de Figma restante são os comentários 'Figma (Screens · Admin…)' nos 16 arquivos de admin e os arquivos de docs/maps.

Nota: 'Admin · design' é o Editor (admin/design/*); 'Admin · ui', 'Componentes compartilhados' e 'Widgets' são código compartilhado (Gate do coordenador).

## Para apresentar ao Gustavo (02/12/2026, final)

Números de agora: 308 entradas no `git status` (83 Admin, 31 Editor, 50 componentes compartilhados e do aluno, 15 widgets, 44 lib e rotas, 33 scripts, 47 docs, 5 arquivos de `public/`); diff dos rastreados: 229 arquivos, 4979 inserções, 2191 remoções. Nada commitado.

### Resumo curto por área
- **Admin (83):** fluxos revisados com cenários simulados de erro e acerto (Calendar, Content, Community, Downloads, Livestreams, Partners, Ranking, Sales, Settings, Students, Charts, AI, Overview); novos arquivos do Ranking e da capa/thumbnail de curso; tokens de sombra e `size` do `AdminModal`; textos alinhados (marca "TradeHub", "includes"/"Included in", inglês britânico).
- **Editor (31):** Join, Style, Arrange, Top bar, diálogos e tour do Editor alinhados ao Figma; sombras do editor por token; simulação de upload e foco.
- **Compartilhados e aluno (50):** páginas do aluno (Livestreams, Ranking, Community, Downloads, Partners, charts), checkout e páginas públicas, cadastro (`signup`), cartões e demo (`prototype/`).
- **Widgets (15):** ajustes de calendário, conteúdo, comunidade, mídia e partes compartilhadas, com o bench completo em 324 de 324 células e 0 defeitos.
- **Lib e rotas (44):** dados de exemplo, relógio da demo (`clock.ts`), regras de livestream, agenda, ranking, `prototype-store`, `admin-tokens.css`, `admin-effects.css` (novo) e `globals.css`.
- **Scripts (33):** um script de fluxo por área, mais `scripts/maps/components-screens.mjs`.
- **Docs (47):** relatórios finais, comparações Figma × código (`figma-compare/`), mapas regenerados, decisões abertas, skills (`docs/skills`).
- **`public/` (5):** SVG de capas removidos (substituídos pela arte gerada).

### Arquivos de componentes compartilhados (gate do coordenador: 32)
- `src/components/admin/ui/`: `callout.tsx`, `data-table.tsx`, `modal.tsx` (prop `size`), `option-card.tsx`, `segment-group.tsx`, `sortable-row.tsx`, `table.tsx`, `tabs.tsx`, `timeline-step.tsx`, `video-player.tsx`, `video-player-menu.tsx`, `video-player-parts.tsx`.
- `src/components/ui/`: `button.tsx` (link com `href` não vira `role=button`; frase direta do Gustavo) e `sonner.tsx`.
- `src/lib/prototype-store.ts` (retorno do salvamento, relógio da demo), `src/lib/data/access.ts` (leitura de preço com vírgula, `featureTiers`, **mudança do AI para o primeiro tier, a confirmar: A2 do relatório da revisão**) e `src/lib/data/learning.ts`. `src/lib/toast*` não mudou.
- `src/components/widgets/catalog/*` (14 arquivos) e `widgets/parts/shared.tsx`.

### Fora do git (Figma, arquivo XWHeEdjEiY6gWmrsg0vFIZ)
Telas ajustadas pelo código: Calendar 02e, 02f, 03; Sales 07b/07c/07e, 12, 13d, 14b, 03d; Livestreams 02g, 01d; Students 04, 02b; Partners 01d; Content 05h; Ranking 02c/04d; Community; Settings; Tour (aba Offers nas 11 telas, aviso do Payouts); Editor (Top bar, Style, Pages, Arrange, Dialogs 01/04 a 08, Join 01b a 03f, Menu 01c, Course 01b). Estilos de efeito `Admin / Shadow / Modal, Popover, Chip, Panel` e o bloco "shadow" na Foundations · Admin; propriedades "Show Label Hint" e "Label Hint Text" no campo base; componente `Admin / Disclosure`. Notas de design atualizadas nos quadros mexidos. Pendente: prévia do aluno no Editor (item 11).

### Riscos
1. **AI no primeiro tier** (`access.ts:219`): muda quem recebe o recurso; decisão não registrada (A2).
2. **Link desabilitado clicável** em `ui/button.tsx:56-57` (A1): latente, sem uso hoje.
3. **Tamanho do diff:** 229 arquivos de várias threads juntos; um único commit mistura Admin, Editor, aluno e docs. Alternativa: dois commits (código e docs/scripts), ou um por área.
4. **Arquivos compartilhados** (lista acima): o aluno usa `ui/button.tsx`, `prototype-store` e os widgets; a cobertura é o bench (324 de 324), `tsc` e os fluxos a 390 e 1440 px, não cada tela do aluno.
5. **Deploy:** só com `scripts/deploy-admin.sh`, quando o Gustavo pedir; o guard da Vercel continua valendo.
6. **Linhas em branco no fim** de `docs/components.md`, `docs/onboarding.md` e `src/app/globals.css` (`git diff --check`), de threads anteriores.

### Mensagem de commit sugerida (inglês)
```
Admin and Editor: simulated flows, Figma parity, shadow tokens and modal sizes

- Admin: error and success scenarios for Calendar, Content, Community, Downloads,
  Livestreams, Partners, Ranking, Sales, Settings, Students, Charts, AI and Overview;
  Ranking and course cover/thumbnail components; copy aligned to the brand
  ("TradeHub"), "includes" / "Included in <tier>" and British spelling.
- Editor: Join, Style, Arrange, Top bar, dialogs and tour aligned with Figma.
- Shared: AdminModal size (sm 420, md 480, lg 600); admin shadow tokens
  (src/app/admin-effects.css); links rendered through Button keep their role;
  prototype store reports save failures; demo clock.
- Docs and scripts: per-flow flow scripts, Figma comparison reports, regenerated maps,
  skills in docs/skills.

Tests: tsc and eslint clean; flow scripts pass at 390 and 1440 px; widget bench 324/324.
```
(Sem linha de co-autor aqui: acrescentar a que o Gustavo usa ao commitar.)

## Admin · ai (1)
- `M` src/components/admin/ai/ai-admin.tsx

## Admin · calendar (2)
- `M` src/components/admin/calendar/admin-calendar.tsx
- `M` src/components/admin/calendar/calendar-views.tsx

## Admin · charts (2)
- `M` src/components/admin/charts/chart-workspace.tsx
- `M` src/components/admin/charts/charts-admin.tsx

## Admin · community (6)
- `M` src/components/admin/community/community-admin.tsx
- `M` src/components/admin/community/community-announcements.tsx
- `M` src/components/admin/community/community-discord.tsx
- `M` src/components/admin/community/community-moderation.tsx
- `M` src/components/admin/community/community-parts.tsx
- `M` src/components/admin/community/community-spaces.tsx

## Admin · content (18)
- `M` src/components/admin/content/chapters-tab.tsx
- `M` src/components/admin/content/content-board.tsx
- `M` src/components/admin/content/course-builder.tsx
- `M` src/components/admin/content/course-parts.tsx
- `M` src/components/admin/content/course-settings.tsx
- `??` src/components/admin/content/cover-panel.tsx
- `M` src/components/admin/content/curriculum.tsx
- `M` src/components/admin/content/files-tab.tsx
- `M` src/components/admin/content/lesson-page.tsx
- `M` src/components/admin/content/lesson-selection-bar.tsx
- `M` src/components/admin/content/lesson-tab.tsx
- `M` src/components/admin/content/new-course.tsx
- `M` src/components/admin/content/publish-review.tsx
- `M` src/components/admin/content/quiz-tab.tsx
- `M` src/components/admin/content/student-preview.tsx
- `??` src/components/admin/content/thumbnail-picker.tsx
- `M` src/components/admin/content/thumbs.tsx
- `M` src/components/admin/content/use-rename-undo.ts

## Admin · design (28)
- `M` src/components/admin/design/editor/design-steps.tsx
- `M` src/components/admin/design/editor/design-workspace.tsx
- `M` src/components/admin/design/editor/editor-shell.tsx
- `M` src/components/admin/design/editor/narrow-screen-notice.tsx
- `M` src/components/admin/design/editor/page-builder.tsx
- `M` src/components/admin/design/editor/pages-canvas.tsx
- `M` src/components/admin/design/editor/save-template.tsx
- `M` src/components/admin/design/editor/switch-look.tsx
- `M` src/components/admin/design/editor/top-bar.tsx
- `M` src/components/admin/design/editor/use-arrange.ts
- `??` src/components/admin/design/editor/use-focus-once-shown.ts
- `M` src/components/admin/design/fields/background-control.tsx
- `M` src/components/admin/design/fields/brand-fields.tsx
- `M` src/components/admin/design/fields/controls.tsx
- `M` src/components/admin/design/fields/menu-fields.tsx
- `M` src/components/admin/design/fields/pages-field.tsx
- `M` src/components/admin/design/fields/palette-field.tsx
- `M` src/components/admin/design/fields/settings-fields.tsx
- `M` src/components/admin/design/panels/builder-panels.tsx
- `M` src/components/admin/design/panels/course-panels.tsx
- `M` src/components/admin/design/panels/join-panels.tsx
- `M` src/components/admin/design/panels/media-cards-editor.tsx
- `M` src/components/admin/design/panels/settings-panel.tsx
- `M` src/components/admin/design/panels/widget-content-tab.tsx
- `M` src/components/admin/design/panels/widget-style-tab.tsx
- `M` src/components/admin/design/states.ts
- `M` src/components/admin/design/thumbs/option-art.tsx
- `??` src/components/admin/design/upload-sim.ts

## Admin · downloads (1)
- `M` src/components/admin/downloads/downloads-admin.tsx

## Admin · getting-started (2)
- `M` src/components/admin/getting-started/go-live.tsx
- `M` src/components/admin/getting-started/help-panels.tsx

## Admin · journal (2)
- `M` src/components/admin/journal/journal-admin.tsx
- `M` src/components/admin/journal/journal-answer.tsx

## Admin · livestreams (2)
- `M` src/components/admin/livestreams/livestreams-admin.tsx
- `M` src/components/admin/livestreams/stream-studio.tsx

## Admin · partners (1)
- `M` src/components/admin/partners/partners-admin.tsx

## Admin · raiz (7)
- `M` src/components/admin/account-menu.tsx
- `M` src/components/admin/command-palette.tsx
- `M` src/components/admin/kit.tsx
- `M` src/components/admin/needs-you-today.tsx
- `M` src/components/admin/notifications-menu.tsx
- `M` src/components/admin/overview.tsx
- `M` src/components/admin/setup-checklist.tsx

## Admin · ranking (5)
- `??` src/components/admin/ranking/competition-modal.tsx
- `??` src/components/admin/ranking/competitions-tab.tsx
- `??` src/components/admin/ranking/points-tab.tsx
- `M` src/components/admin/ranking/ranking-admin.tsx
- `??` src/components/admin/ranking/use-ranking.ts

## Admin · sales (11)
- `M` src/components/admin/sales/access-overview.tsx
- `M` src/components/admin/sales/coupons.tsx
- `M` src/components/admin/sales/groups.tsx
- `M` src/components/admin/sales/offers.tsx
- `M` src/components/admin/sales/payment-alerts.tsx
- `M` src/components/admin/sales/payouts.tsx
- `M` src/components/admin/sales/revenue-panels.tsx
- `M` src/components/admin/sales/sales-admin.tsx
- `M` src/components/admin/sales/sales-page-editor.tsx
- `M` src/components/admin/sales/tiers.tsx
- `M` src/components/admin/sales/transactions.tsx

## Admin · settings (6)
- `M` src/components/admin/settings/settings-account.tsx
- `M` src/components/admin/settings/settings-admin.tsx
- `M` src/components/admin/settings/settings-business.tsx
- `M` src/components/admin/settings/settings-legal.tsx
- `M` src/components/admin/settings/settings-notifications.tsx
- `M` src/components/admin/settings/settings-student.tsx

## Admin · students (4)
- `M` src/components/admin/students/import-dialog.tsx
- `M` src/components/admin/students/student-message.tsx
- `M` src/components/admin/students/student-profile.tsx
- `M` src/components/admin/students/students.tsx

## Admin · tour (1)
- `M` src/components/admin/tour/tours.ts

## Admin · ui (11)
- `M` src/components/admin/ui/callout.tsx
- `M` src/components/admin/ui/data-table.tsx
- `M` src/components/admin/ui/modal.tsx
- `M` src/components/admin/ui/option-card.tsx
- `M` src/components/admin/ui/segment-group.tsx
- `M` src/components/admin/ui/sortable-row.tsx
- `M` src/components/admin/ui/table.tsx
- `M` src/components/admin/ui/tabs.tsx
- `M` src/components/admin/ui/timeline-step.tsx
- `M` src/components/admin/ui/video-player-parts.tsx
- `M` src/components/admin/ui/video-player.tsx

## Componentes compartilhados · art (1)
- `??` src/components/art/

## Componentes compartilhados · brand (1)
- `M` src/components/brand/logo.tsx

## Componentes compartilhados · coach (1)
- `M` src/components/coach/coach-provider.tsx

## Componentes compartilhados · courses (7)
- `M` src/components/courses/lesson-player.tsx
- `M` src/components/courses/lesson-quiz.tsx
- `M` src/components/courses/lesson-side.tsx
- `M` src/components/courses/shared.tsx
- `M` src/components/courses/student-course.tsx
- `M` src/components/courses/student-courses.tsx
- `M` src/components/courses/student-lesson.tsx

## Componentes compartilhados · icons.tsx (1)
- `M` src/components/icons.tsx

## Componentes compartilhados · onboarding (6)
- `M` src/components/onboarding/demo-banner.tsx
- `??` src/components/onboarding/demo-emails.ts
- `M` src/components/onboarding/design-setup.tsx
- `M` src/components/onboarding/launcher-cards.tsx
- `M` src/components/onboarding/signup-frame.tsx
- `M` src/components/onboarding/suggest.ts

## Componentes compartilhados · prototype (6)
- `??` src/components/prototype/demo-store.ts
- `M` src/components/prototype/placeholder.tsx
- `M` src/components/prototype/prototype-bar.tsx
- `M` src/components/prototype/prototype-panel.tsx
- `M` src/components/prototype/quick-links.tsx
- `??` src/components/prototype/screen-controls.tsx

## Componentes compartilhados · public (5)
- `M` src/components/public/account-pages.tsx
- `M` src/components/public/checkout.tsx
- `M` src/components/public/offer-checkout.tsx
- `M` src/components/public/public-shell.tsx
- `M` src/components/public/sales-page.tsx

## Componentes compartilhados · shells (1)
- `M` src/components/shells/admin-shell.tsx

## Componentes compartilhados · student (17)
- `M` src/components/student/ai-chat.tsx
- `M` src/components/student/charts.tsx
- `M` src/components/student/community.tsx
- `M` src/components/student/downloads.tsx
- `M` src/components/student/getting-started.tsx
- `M` src/components/student/home.tsx
- `M` src/components/student/journal.tsx
- `M` src/components/student/live-watch.tsx
- `M` src/components/student/my-group.tsx
- `M` src/components/student/notifications-menu.tsx
- `M` src/components/student/partners.tsx
- `M` src/components/student/preview-picker.tsx
- `M` src/components/student/profile.tsx
- `??` src/components/student/ranking-gate.tsx
- `M` src/components/student/ranking.tsx
- `M` src/components/student/unlock-dialog.tsx
- `M` src/components/student/widget-page.tsx

## Componentes compartilhados · ui (1)
- `M` src/components/ui/sonner.tsx

## Dados e libs (30)
- `??` src/lib/clock.ts
- `??` src/lib/cover-picture.ts
- `M` src/lib/data/access.ts
- `M` src/lib/data/admin-notifications.ts
- `??` src/lib/data/agenda.ts
- `M` src/lib/data/ai.ts
- `??` src/lib/data/art.ts
- `M` src/lib/data/booking.ts
- `M` src/lib/data/course-page.ts
- `M` src/lib/data/downloads.ts
- `M` src/lib/data/learning.ts
- `??` src/lib/data/livestream-recording.ts
- `??` src/lib/data/livestream-rules.ts
- `M` src/lib/data/livestreams.ts
- `M` src/lib/data/offers.ts
- `??` src/lib/data/overview-rules.ts
- `M` src/lib/data/payment-alerts.ts
- `M` src/lib/data/people-generated.ts
- `M` src/lib/data/people.ts
- `??` src/lib/data/ranking.ts
- `M` src/lib/data/sales-page.ts
- `M` src/lib/data/sample.ts
- `??` src/lib/data/schedule-rules.ts
- `M` src/lib/data/schedule.ts
- `M` src/lib/data/student-notifications.ts
- `M` src/lib/data/student-start.ts
- `M` src/lib/data/trades.ts
- `M` src/lib/prototype-store.ts
- `M` src/lib/theme/derive.ts
- `M` src/lib/theme/template-data.json

## Docs (30)
- `M` docs/admin-v2.md
- `??` docs/ai-assistant.md
- `??` docs/calendar.md
- `??` docs/charts.md
- `??` docs/community-flow.md
- `M` docs/components.md
- `??` docs/content-ecosystem.md
- `??` docs/content-flow.md
- `??` docs/editor-flows.md
- `??` docs/editor-menu-style.md
- `??` docs/figma-compare/
- `M` docs/high-ticket-flow.md
- `??` docs/join-course.md
- `??` docs/livestreams.md
- `M` docs/notificacoes-pesquisa-2026-11-20.md
- `M` docs/notifications.md
- `??` docs/onboarding-flow.md
- `M` docs/onboarding.md
- `??` docs/overview-flow.md
- `??` docs/partners-flow.md
- `??` docs/ranking-flow.md
- `??` docs/roteiro-teste-celular-content.md
- `??` docs/sales-payments.md
- `??` docs/settings-flow.md
- `M` docs/skills/tradehub-codigo/SKILL.md
- `M` docs/skills/tradehub-figma-visual/SKILL.md
- `M` docs/skills/tradehub-widgets/SKILL.md
- `M` docs/skills/tradehub-widgets/references/anti-ai-look.md
- `??` docs/students-flow.md
- `??` docs/thumbnails/

## Mapas (7)
- `M` docs/maps/CHANGELOG.md
- `M` docs/maps/components.md
- `M` docs/maps/data/figma-components.tsv
- `M` docs/maps/data/figma-flow-maps.json
- `M` docs/maps/data/figma-screens.tsv
- `M` docs/maps/screens.md
- `M` docs/maps/tokens.md

## Outros (5)
- `D` public/placeholders/course-breakdowns.svg
- `D` public/placeholders/course-foundations.svg
- `D` public/placeholders/course-playbook.svg
- `D` public/placeholders/course-psychology.svg
- `D` public/placeholders/course-risk-lab.svg

## Rotas (13)
- `M` src/app/(onboarding)/signup/about/page.tsx
- `M` src/app/(onboarding)/signup/create/page.tsx
- `M` src/app/(onboarding)/signup/name/page.tsx
- `M` src/app/(onboarding)/signup/page.tsx
- `M` src/app/(onboarding)/signup/verify/page.tsx
- `M` src/app/admin-tokens.css
- `M` src/app/admin/[coach]/kit/page.tsx
- `M` src/app/c/[coach]/ranking/page.tsx
- `M` src/app/error.tsx
- `M` src/app/globals.css
- `M` src/app/layout.tsx
- `M` src/app/page.tsx
- `M` src/app/site/[coach]/legal/[doc]/page.tsx

## Scripts (29)
- `??` scripts/ai-flow.mjs
- `??` scripts/calendar-flow.mjs
- `??` scripts/charts-flow.mjs
- `??` scripts/community-flow.mjs
- `??` scripts/content-a11y.mjs
- `??` scripts/content-ecosystem.mjs
- `??` scripts/content-flow.mjs
- `??` scripts/content-touch.mjs
- `??` scripts/content-v2.mjs
- `??` scripts/downloads-flow.mjs
- `??` scripts/editor-flows.mjs
- `??` scripts/editor-menu-style.mjs
- `??` scripts/editor-pages.mjs
- `M` scripts/forms-rule.mjs
- `??` scripts/join-course-flow.mjs
- `??` scripts/livestreams-flow.mjs
- `M` scripts/notifications-settings.mjs
- `M` scripts/notifications-student.mjs
- `M` scripts/offers-flow.mjs
- `??` scripts/onboarding-flow.mjs
- `M` scripts/onboarding-review.mjs
- `M` scripts/overview-decisions.mjs
- `??` scripts/overview-flow.mjs
- `??` scripts/partners-flow.mjs
- `??` scripts/ranking-flow.mjs
- `??` scripts/sales-payments-flow.mjs
- `??` scripts/settings-flow.mjs
- `??` scripts/shared-foundation.mjs
- `??` scripts/students-flow.mjs

## Widgets (15)
- `M` src/components/widgets/catalog/brand.tsx
- `M` src/components/widgets/catalog/calendar.tsx
- `M` src/components/widgets/catalog/coaching.tsx
- `M` src/components/widgets/catalog/community.tsx
- `M` src/components/widgets/catalog/content.tsx
- `M` src/components/widgets/catalog/files.tsx
- `M` src/components/widgets/catalog/journal-shared.tsx
- `M` src/components/widgets/catalog/learning.tsx
- `M` src/components/widgets/catalog/media-data.ts
- `M` src/components/widgets/catalog/more/habits.tsx
- `M` src/components/widgets/catalog/offer.tsx
- `M` src/components/widgets/catalog/poster.tsx
- `M` src/components/widgets/catalog/progress.tsx
- `M` src/components/widgets/catalog/trading.tsx
- `M` src/components/widgets/parts/shared.tsx

## Opção escolhida: 2 commits (decisão do Gustavo, 02/12/2026: "faça o recomendado")
Listas completas, arquivo por arquivo, em `docs/composicao-commit-2026-12-02-listas.txt` (gerada de `git status`; commits: 91 + 217 = 308 entradas). Ordem: o commit 1 primeiro, porque o Admin depende de arquivos novos de `lib/` e dos componentes compartilhados; nenhum arquivo do commit 1 importa algo que só existe no commit 2 (verificado por varredura de imports).

**Commit 1: compartilhados e aluno (91 entradas, sem importar o Admin)**
- `src/lib/` (30): dados de exemplo, `clock.ts`, regras de livestream, agenda, ranking, `prototype-store.ts`, `access.ts`, `learning.ts`, `theme/derive.ts` e `template-data.json`.
- Aluno (10 de 17 arquivos de `student/`, mais `courses/` 8, `calendar/` 1, `public/` 5): páginas do aluno, checkout e páginas públicas.
- Widgets (14 de `catalog/` e `parts/shared.tsx`), `components/ui/` (`button.tsx`, `sonner.tsx`), `icons.tsx`, `coach/`, `brand/`, `art/` (novo), `prototype/` (6), `onboarding/` (5 dos 6; `design-setup.tsx` vai no commit 2), `src/app` (6 rotas: `layout.tsx`, `page.tsx`, `error.tsx`, `globals.css`, `site/…/legal`, `c/…/ranking`).
- Sugestão de mensagem: `Shared and student side: demo clock, livestream and ranking rules, access and prototype-store fixes, Button link role`.

**Commit 2: Admin e Editor (217 entradas)**
- `src/components/admin/` (114, incluindo `admin/ui/`, `admin/design/` e os arquivos novos do Ranking, capas e thumbnails), `src/app/admin-tokens.css`, `src/app/admin-effects.css` (novo) e `src/app/admin/[coach]/kit/page.tsx`.
- 15 arquivos do aluno ou compartilhados que importam componentes do Admin (por isso ficam aqui): `signup/*` (5 páginas), `onboarding/design-setup.tsx`, `shells/admin-shell.tsx`, `student/charts.tsx`, `community.tsx`, `journal.tsx`, `notifications-menu.tsx`, `partners.tsx`, `profile.tsx`, `ranking.tsx` e `widgets/catalog/community.tsx`.
- `scripts/` (33), `docs/` (47, com `docs/skills/`, `figma-compare/`, mapas), `public/placeholders/` (5 removidos).
- Mensagem: a sugerida acima, com o título `Admin and Editor: simulated flows, Figma parity, shadow tokens and modal sizes`.

**Cuidado com a divisão:** os dois commits não são independentes (o 2 precisa do 1). Antes de commitar, conferir com `npx tsc --noEmit -p .` depois de cada commit (num worktree limpo, ou com `git stash -u` só do restante, fora desta pasta compartilhada); se o 1 não compilar sozinho, juntar os dois num commit único.

## Itens de risco acrescentados (02/12/2026, depois das 3 edições autorizadas)
- **`ui/button.tsx` (compartilhado com o aluno):** link com `href` desabilitado agora recebe `pointer-events-none opacity-50` (como o botão, que usa `disabled:opacity-50`); procurei usos de link desabilitado em `src/` e não há nenhum, então nada visível muda. Coberto por `tsc`, `eslint` e pelos fluxos (calendar, community, students, ranking, content, partners, editor-pages, editor-menu-style: 0 falhas).
- **`design/fields/pages-field.tsx`:** o `confirm()` do navegador virou `AdminModal` size sm ("Remove <page>?", Cancel e Remove page). Página sem widgets sai na hora com aviso e ⌘Z. Testado na cópia 3100: abre a 420 px, Cancel mantém a página, Remove remove e mostra o aviso. Não há script de fluxo para esse caminho: sugestão acrescentar um caso a `scripts/editor-menu-style.mjs` (o teste de hoje foi um script avulso).
- **`partners-admin.tsx`:** "program" virou "programme" nos textos visíveis (abas, avisos, estado desligado). `scripts/partners-flow.mjs` foi atualizado para o texto novo (8 linhas) e roda a 1440 na cópia: 35 ok, 0 falhas. Os dois "program" que sobravam (`sales-admin.tsx:110` no commit 2 e `lib/data/sales-page.ts:67` no commit 1) também viraram "programme" (frase de 02/12, 23:28Z; linha 52 de `decisoes-abertas.md`). `sales-page.ts` é usado pela página pública do aluno (`public/sales-page.tsx`, `site/[coach]/page.tsx`); só o texto padrão mudou.
- **`design/fields/controls.tsx`, `Segmented` (linha 194): `[&>*]:invisible` virou `[&>*]:opacity-0`.** Não é da thread do Editor: faz parte de uma mudança de acessibilidade (o rótulo do botão fica no leitor de tela) que também alterou `admin/ui/tabs.tsx` e `admin/ui/segment-group.tsx` com a mesma troca, registrada em `docs/admin-v2.md` linha 212 e ainda não commitada (último commit do arquivo: 19/11). A thread do Editor só acrescentou o comentário `Figma 'Editor · 02 Controls'` no `More`. Cobertura: não há script só de `Segmented`; passam por ele os fluxos do Editor (`editor-menu-style` 13 ok e `editor-pages` 33 ok, que usam `role=radio`) e `tabs-motion` (175 ok a 390; a 1440 há 1 caso de tempo antigo, partners, não relacionado). Risco: leitores de tela leem o rótulo duas vezes (texto + `aria-label`) nas três camadas; sugestão: conferir com VoiceOver uma aba e um Segmented. Nenhum arquivo foi editado por mim nesse ponto.

## Versão final para o Terminal (02/12/2026, 23:41Z): imagens fora do git
Decisão do Gustavo ("Só os relatórios em texto"): o commit 2 leva os `.md`, `.json`, `.tsv` e `.txt` de `docs/` (incluindo `docs/figma-compare` e `docs/maps`) e **não** leva PNGs, JPGs, PDFs de `docs/figma-compare`, nem `docs/thumbnails` (PNGs e o HTML de 38 MB). Ficam só no Mac, fora do git: 704 arquivos, 146 MB (lista em `scratchpad/commits/excluded-images.txt`); ficam como "não rastreados" no `git status` (se quiser silenciar, adicionar `docs/figma-compare/**/*.png` e `docs/thumbnails/` ao `.git/info/exclude`, que não é versionado).
- **Commit 1** (compartilhados e aluno, sem importar o Admin): 93 arquivos (os 91 da lista; a pasta `components/art/` expande em 3), +1974 −379; já em staging.
- **Commit 2** (Admin, Editor, docs em texto, scripts, `public/`): 244 arquivos (152 alterados, 87 novos, 5 removidos), cerca de +12 471 −1 821 linhas, 2,85 MB no total.
- Hashes: **a preencher** (o `git commit` foi negado pelo classificador duas vezes; o Gustavo roda `scratchpad/commits/run-commits.sh` no Terminal, que mostra os hashes e o `git log --oneline`). Comando: `bash /private/tmp/claude-501/-Users-gustavorodolfo-Projetos-TradeHub/f6e27f3d-0c24-4496-8823-860ff80e926a/scratchpad/commits/run-commits.sh`.
- O script roda `tsc --noEmit` depois de cada commit. A prova de que o commit 1 compila sozinho (worktree temporário limpo) está no fim do script, comentada; descomentar a última linha, com carga abaixo de 4 (`cp -cR node_modules`), e ela remove o worktree ao fim.
