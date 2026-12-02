# Ranking, rodada precisa

Método: captura (get_screenshot × Playwright 1920). Pares em `ranking/alt/`.

| Estado | Nó Figma | Resultado | Diferença |
|---|---|---|---|
| 01c Leaderboard · Nothing yet | `2874:43754` | **bate depois do ajuste** | estado vazio criado no código (decisão da rodada 7) |
| 02c End now | `2873:165126` | **corrigido** | toast com Undo no lugar da caixa; "Starts in 3 days" |
| 03 New competition | `1485:118342` | **diferença, corrigida** | subtítulo do Figma "Students see it in Ranking." → "Students who can enter see it in Ranking." (também em 03b, 03c e 02c); o formato das datas do Playwright (dd/mm) é do ambiente do navegador, não do app |
| 03b Errors | `2873:164908` | **inconclusivo** | a captura não reproduziu os erros (o botão fica desabilitado até o formulário valer); falta capturar com nome repetido e datas passadas |
| 04c, 04d | `2874:43508`, `2874:43590` | **corrigidos** | ordem de camadas (04c), toast (04d), menu "…" do selo |

Contagem Ranking: extensão 0; captura 3 (01c, 03, 03b inconclusivo) mais 02c e 04c/04d da rodada 7 e 9; texto os demais.
