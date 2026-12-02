# Relatório final · Admin e Editor · 02/12/2026

Branch `mac-admin-v2` (worktree admin-v2). Nada foi commitado nem publicado. Figma: arquivo XWHeEdjEiY6gWmrsg0vFIZ. Este arquivo junta o fechamento do Admin (rodada precisa de 302 estados) e a revisão do Editor (`docs/figma-compare/editor/`, feita por outra thread, só leitura no código e edições no Figma).

Fontes: `docs/figma-compare/relatorio-final-rodada-precisa-2026-12-02.md` (Atualizações 1 a 11), `docs/figma-compare/pendente-rodada-precisa.md`, `docs/figma-compare/editor/README.md` e os quatro arquivos de telas do Editor, `docs/decisoes-abertas.md`, `docs/composicao-commit-2026-12-02.md`.

## 1. Passou, falhou, não executado

### Passou
- `tsc --noEmit -p .`: sem erro (execução final, Mac com carga abaixo de 4).
- eslint dos arquivos de `src/` e `scripts/` alterados ou novos: 0 erros, 4 avisos antigos de variável não usada (`scripts/forms-rule.mjs` linhas 132 e 149; `scripts/onboarding-review.mjs` linhas 130 e 138). Nenhum é desta rodada.
- Scripts de fluxo a 1440 px na cópia isolada (porta 3100): calendar 46 ok, community 24, students 34, ranking 76, content 37; nenhuma falha. Antes, nesta rodada, os demais fluxos também passaram a 390 e 1440 px.
- Bench completo depois da mudança em `ui/button.tsx`: 324 de 324 células, 0 defeitos.
- Modais por tamanho, medidos e capturados (`docs/figma-compare/modal-sizes/`): sm 420 px, md 480 px, lg 600 px (o Figma de Students 04 também tem 600); sombra 0 30px 60px preto 60%, igual à antiga.
- Tokens de sombra: o CSS compilado gera `.shadow-a-modal`, `-popover`, `-chip` e `-panel`; valores idênticos aos de antes.
- Figma: parear Admin e código nas telas capturadas (Downloads 02 a 02i, Charts 02b a 04e, Students 04, Tour passo 01 de 5 tours, Onboarding 5 telas, Sign up Verify code, Content 04 e 07). Onde havia diferença de componente, o Figma foi ajustado (lista na seção 3).
- Mapas regenerados por script (`components-screens.mjs`, `tokens.mjs`).

### Falhou
- Nada falhou nesta etapa.
- Registrado como "não nossas" (já existiam): linhas em branco no fim de `docs/components.md`, `docs/onboarding.md` e `src/app/globals.css` (`git diff --check`).
- `tabs-motion` a 1440 px: 1 caso (partners, ponta da barra a 70 ms) igual ao de antes da rodada; não é regressão.

### Não executado (com o motivo)
- Captura lado a lado antes/depois dos painéis do editor (flyout, settings, inspector): o editor pede o cadastro completo; as medidas dos valores e o CSS compilado cobrem o risco de mudança visual.
- Onboarding além de 5 telas (Log in b/c, Create account b, Verify code b/c/d, Getting started 02 a 06b) e 34 passos do Tour: só por texto. Cada passo exige rodar o fluxo no app.
- Charts 01 e 01c, só por texto.
- AI: "Coming soon" no código, sem tela para comparar.
- Extensão do Figma no Admin: travou com o Mac pesado; a rodada foi por captura (Playwright × Figma). A thread do Editor conseguiu usar a extensão depois de recarregar a aba do Figma em 38 de 66 telas.
- Editor: 28 de 66 telas sem pareamento visual (só texto e estrutura).
- Telas do aluno depois da mudança em `ui/button.tsx`: 58 arquivos usam o botão; o bench cobre os widgets, não cada tela do aluno.
- Verificação final por captura do `new-course.tsx` (`py-4.5`): medida por valor, não por imagem.

## 2. Contagem de método (Admin, rodada precisa)
Extensão: 1 estado (Content). Captura: Content 5, Calendar 4, Community 4, Sales 5, Partners 1, Ranking 3, Settings 5, Livestreams 4, Downloads 9, Students 2, Charts 6, Overview 1, Onboarding 6, Tour 5. Texto: o restante dos 302 (34 do Tour, demais de Onboarding, Charts 01/01c). Editor: extensão 38, captura 0, texto 66 (todas) e 28 sem pareamento visual.

## 3. O que mudou nesta etapa

Código (Admin; frases diretas do Gustavo registradas na Atualização 9 e 10 do relatório da rodada):
- `src/app/admin-effects.css` novo, com `--admin-shadow-modal`, `-popover`, `-chip` e `-panel`, utilitários `shadow-a-*`; importado em `globals.css`.
- Sombras trocadas por token em 13 arquivos (`command-palette`, `new-course`, `course-builder`, `lesson-selection-bar`, `thumbnail-picker`, `video-player`, `video-player-menu`, `drag-marks`, `grid-widget`, `flyout`, `settings-panel`, `design-workspace`).
- `AdminModal` com prop `size` (sm 420, md 480, lg 600; padrão 560) e larguras trocadas em `admin-calendar` (3), `points-tab`, `publish-review`, `student-message`, `students`, `community-moderation`, `community-discord`, `community-spaces`.
- `new-course.tsx`: `py-[18px]` virou `py-4.5`.
- `ui/button.tsx` (compartilhado): link com `href` não vira `role=button`, visual igual (frase direta do Gustavo).
- `ranking-admin.tsx`: vazio do grupo com ação "Show all groups".

Figma (Admin): Calendar 02e (Seats e Price em "More options"); Sales 12 (dica à direita no campo, nova propriedade no campo base); Students 04 (× nos nomes, janela centrada); aba "Offers" nas 11 telas de Tour de Sales; aviso do Tour Payouts 01; estilos de efeito `Admin / Shadow / *` e bloco "shadow" na Foundations · Admin; Sales 03d, 13d, 14b, Livestreams 02g, Calendar 02f, Content 05h, Community, Ranking e Settings alinhados ao código (detalhe nas Atualizações 1 a 8).

Figma (Editor, outra thread; ver `editor/README.md`): Top bar 04, 06, 07; Style 01b, 01d, 01e e 06; Pages 01c e 03; Arrange 01; Dialogs 01 e 04 a 08; Join 01b, 01c, 03 a 03f; Course 01b.

## 4. Lista única de decisões (Admin e Editor)

Cada item em linguagem de produto, com a sugestão. As linhas 33, 37, 38, 39, 42, 44 e 46 de `docs/decisoes-abertas.md` ficaram desatualizadas: 33, 37, 42, 44 e 46 foram feitas ou aplicadas.

### Admin
1. **Sombras que só têm um uso** (menu de notificações, brilho do Overview, player de vídeo, cartão de mídia, seletor de cor, aros do widget, construtor de página, painel de capa, tour, arte das opções): deixar como estão ou criar mais tokens? Sugestão: deixar; criar token só quando a sombra se repetir.
2. **Larguras de janela 440 e 520 e alturas 664/744 do novo curso**: ficam fora do padrão (sm 420, md 480, lg 600, padrão 560). Sugestão: deixar; 560 já é o tamanho normal do desenho.
3. **Onboarding restante e 34 passos do Tour por captura**: Sugestão: fazer numa próxima rodada, só nos passos que trocam de componente, com o Mac livre.
4. **Extensão do Figma no Admin**: Sugestão: testar com a aba recarregada (como o Editor fez) e repetir só os estados que ficaram por texto.
5. **Seletor "Admin / Student" no canto do Getting started**: é controle do protótipo. Sugestão: manter no código e registrar no Figma como controle de protótipo, sem desenhar.
6. **Dados de exemplo (preview do aluno no tour do editor, nomes de tier, quantidade de linhas)**: o Figma e o código mostram exemplos diferentes. Sugestão: manter como estados de exemplo; alinhar só se o Gustavo quiser comparar números.
7. **Revisão de textos** (`figma-compare/texto-2026-12-02.md`): 20 diferenças de frase abertas (T1 a T20; T1 a T5 já foram respondidas pelo "faça o recomendado"). Sugestão: o Figma segue o código, como nas 29 frases já corrigidas.
8. **Calendar 03 (lista de chamadas), Students 02b (linhas Group e Extra access), Partners 01d, Menu 01c (grade de ícones), Content 03 (4º vídeo)**: diferenças do pareamento pela extensão. Sugestão: o Figma segue o código.
9. **Posição dos toasts**: já movida para o canto inferior direito nas telas pareadas. Sugestão: fechar a decisão e conferir as telas restantes em uma passada de texto.
10. **Linhas em branco no fim de `docs/components.md`, `docs/onboarding.md` e `src/app/globals.css`**: sugestão: quem editar por último apaga ao fechar a thread; não limpei.

### Editor
11. **Preview do aluno em todas as telas**: o Figma usa um painel antigo; o código mostra o completo. Sugestão: refazer o preview a partir da captura do código (precisa de uma rodada própria com o Figma livre).
12. **Style 01b a 01f, Importar**: no código é uma linha recolhível depois de "Platform name"; no Figma é a primeira seção. Sugestão: o Figma segue o código; criar a linha "Import from your website" que falta em 01c e 01f.
13. **Style 02, "Template greys · Team only"**: o código tem; o Figma não. Sugestão: desenhar no Figma (só aparece para o time).
14. **Style 05b**: o Figma junta dois erros; o código mostra um por vez. Sugestão: o Figma mostra um por vez, como o código.
15. **Join 03d, botão Cancel**: exige desanexar a página pública só nesse quadro. Sugestão: aceitar a exceção (desanexar só no 03d), pois o Cancel é parte do pedido.
16. **Join 01b, "Reset this screen"** (ordem e ícone) e **Dialogs 08 (All pages)**: ícone e rótulo "Widgets", posição do zoom e da dica; "All pages" centrado no Figma e à esquerda no código. Sugestão: o Figma segue o código.
17. **Dialogs 05, variante sem rascunho** ("Publish to make it live."): o Figma não desenha. Sugestão: desenhar.
18. **Notas de design dos quadros alterados no Editor**: não foram atualizadas. Sugestão: atualizar na próxima rodada de Figma do Editor.
19. **Estados 03b a 03e do Join (cartão recusado, banco, cupom)**: o preview do editor bloqueia cliques de propósito, então só aparecem na página pública. Sugestão: manter só por texto no Editor e conferi-los na página pública.
20. **Demo do Kairo**: durante a revisão do Editor o rascunho foi publicado e restaurado no localhost. Sugestão: "Reset the community" nas configurações da demo, se quiser o estado original.

## 5. O que ficou de fora e por quê
- **Tokens de sombra para os usos únicos e tamanhos xl/outras alturas**: decisão 1 e 2; criar token para um uso só aumenta o sistema sem ganho.
- **Comparação por extensão no Admin**: o Mac estava pesado (carga de 7 a 18) e a extensão congelava na aba do Figma; usei captura em lotes de até 5 telas e avisei por tela.
- **Telas só por texto**: 34 passos do Tour e parte do Onboarding; cada passo exige rodar um fluxo no app, e o coordenador pediu modo leve.
- **Editor, 28 telas sem pareamento visual**: a thread do Editor parou por carga do Mac e retomará depois (lotes 1 a 6 feitos).
- **Commit e deploy**: não fazem parte desta etapa; o commit tem a composição em `docs/composicao-commit-2026-12-02.md` (302 entradas) e o deploy só pelo `scripts/deploy-admin.sh`, quando o Gustavo pedir.
- **Limpeza das linhas em branco** e **avisos de eslint antigos**: não são desta rodada.
