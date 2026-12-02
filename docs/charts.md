# Charts (Admin)

Código: `src/components/admin/charts/charts-admin.tsx` (abas, Settings, modal "Mark up a chart") e `chart-workspace.tsx` (tela Chart).
Figma: seção 09 Charts 1485:102744 (flow map 1987:78038). Script: `scripts/charts-flow.mjs`.

## Como a tela Chart se liga ao resto
- Settings manda: watchlist, tipo de gráfico, timeframe e indicadores iniciais (a tela remonta quando timeframe, tipo ou indicadores mudam).
- Lista "Marked up by you": clicar abre o gráfico (símbolo, timeframe e níveis dele); clicar de novo volta ao símbolo da watchlist.
- Sem gráficos: estado vazio, sem níveis de exemplo. Com gráficos e nenhum aberto: níveis de exemplo (relativos ao preço).
- Preços de exemplo: NQ 30 640 e ES 7 812 ficam dentro dos níveis que o aluno já vê. Eixo de datas termina em Wed 12 Nov.

- Quem abre Charts (aluno): Sales & payments → Access (linha "Charts"; sem escolha salva, do 2º tier pago em diante; com um só tier pago, ele). Settings só resume e leva para lá. A prévia do Design (`?preview=draft` e o construtor no admin) sempre mostra Charts aberto.
- Módulo desligado: o aluno que abre `/c/<coach>/charts` vê a tela "Coming soon" das seções que não existem.
- Compartilhar um gráfico cria um aviso na Community (`<slug>:announcements`), com os tiers do gráfico; não repete o mesmo título e símbolo, entra sem fixar no topo, e não posta com a Community desligada ou com a chave "A new marked-up chart" (Community → Announcements, ligada por padrão) desligada.

## Cenários simulados
| Id | Cenário | Resultado esperado |
|---|---|---|
| CH-1 | Preço com decimais (`1.0985`) | o campo guarda o texto como foi digitado |
| CH-2 | Vírgula decimal (`1,0985`) ou milhar (`21,480`) | aceito |
| CH-3 | Preço inválido (`abc`, `-5`, `1e9`) | "Enter a price like 21,480.5" |
| CH-4 | Título vazio | "Add a title" (só depois de tentar compartilhar) |
| CH-5 | Nível com nome e sem preço | "Add a price or remove this level" |
| CH-6 | Sem níveis e sem nota | "Add a level or a note"; com nota preenchida é aceito |
| CH-7 | Link sem formato de endereço | "Enter a link like tradingview.com/chart/…"; com ou sem https é aceito |
| CH-8 | "Pick tiers" sem tier | "Pick at least one tier" |
| CH-9 | Cancel, Esc ou X | limpa o formulário |
| CH-10 | Compartilhar com sucesso | toast "Chart shared", gráfico no topo da lista, dia "Wed 12 Nov" |
| CH-11 | Escolher um gráfico da lista | níveis e símbolo dele na tela |
| CH-12 | Remover símbolo em Settings | some da watchlist da tela Chart |
| CH-13 | Botões da tela | Symbol, Chart type, Indicators, o botão de layouts, Snapshot e Add a symbol abrem menu; Alert sem nível avisa; Full screen diz "coming soon"; o botão de layouts mostra o layout atual (começa em "Weekly levels"): aplicar troca o rótulo e o gráfico, "Save current layout" cria e seleciona o novo; Remove drawings avisa que não há desenhos |
| CH-14 | Nível aberto | Alert students (toast), Edit level (coming soon), Remove com Undo |
| CH-15 | Larguras 390, 768, 1440, 1920 | sem rolagem horizontal |
| CH-16 | Sem gráfico escolhido e troca de símbolo na watchlist | escala do símbolo certo; número da grade some quando colidiria com nível ou preço (a linha fica) |
| CH-17 | Rename layout (modal) | vazio: "Enter a name"; repetido (sem diferenciar maiúsculas): "A layout with this name already exists"; botão desabilitado nos erros; Cancel mantém o nome; sucesso: toast "Layout renamed" |
| CH-18 | Barra do gráfico | uma linha a partir de 1600 px; em 1440 quebra em duas linhas (como no Figma 1920, sem versão compacta); o nome longo de layout é cortado |
| CH-19 | Acesso do aluno por tier | sem acesso: "… is part of <tier>" com "Upgrade to <tier>"; nenhum tier: "isn't part of any plan yet"; liberar em Sales → Access abre na hora |
| CH-20 | Módulo desligado, aberto pelo endereço (`/c/sophia/charts`) | tela "Coming soon" |
| CH-21 | Compartilhar cria aviso na Community | "New chart: <título> · <símbolo>" no admin e no aluno; repetido: "The community already has a notice for this chart."; Community desligada: não posta e avisa |
| CH-22 | Chave "A new marked-up chart" desligada | modal e toast: "The chart announcement is off in Community, so no notice …"; nenhum aviso criado |
| CH-23 | Prévia do Design na página Charts | gráfico aberto, sem upgrade; o aluno de exemplo continua com o bloqueio (CH-19) |
| CH-24 | Plataforma com um só tier pago | Charts aberto para esse tier, sem escolha salva em Sales → Access |

## Pendências
- Figma (01/12, seção 09): preços do NQ, níveis e datas iguais ao código; `02b`–`02d` (Rename layout) e `04b`–`04e` (erros do Mark up a chart); Settings com o resumo de acesso; notas com o arquivo do código.
- Figma, ainda diferente do código (1920 px, 01/12): o modal 04 do Figma é um exemplo preenchido, o do código abre vazio (Resistance e Support sem preço). Indicators (contagem, sem ícone), menu Share snapshot (três itens, sob a câmera), eixo de preço (30 824, 30 584…) e destaque do nível em 01b já seguem o código.
- Decisões em aberto: ver relatório da thread.
