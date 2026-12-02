# Divergências Figma × código

Abertas na revisão final F4 (02/12/2026). Colunas: nó Figma, arquivo, lado a seguir (decidido em 02/12: "faça o recomendado"), dono, estado.

| # | Nó / tela | Arquivo | Diferença | Lado a seguir | Dono | Estado |
|---|---|---|---|---|---|---|
| 1 | Sales 01, 13 e Students 02 (Alex Moreau) | — | Inner Circle €49 no código × Trading Desk €129 | Figma segue o código | Figma | fechada: o Figma já mostra Inner Circle €49 |
| 2 | Students 02 a 02g (`Button / Open journal`) | `student-profile.tsx` | "Open journal" só no Figma (Journal é Coming soon) | código | Figma | fechada em 02/12: botão oculto nas 7 telas |
| 3 | Charts 04 | `components/admin/charts/` | Modal preenchido × vazio | manter | — | sem ação |
| 4 | Remove page (Editor Pages) | Figma Editor | Ícone da lixeira | código | Figma do Editor | **aberta**: Editor fora da autorização de Figma desta rodada |
| 5 | Students · drawer (`1485:75250` e 14 irmãos) | Figma | 3 rótulos sem estilo | Figma | Figma | fechada: estilo `Admin/Label`; **falta Foundations** |
| 6 | Admin · 09 Charts × 10 Community | Figma | Seções sobrepostas (3020 px) | Figma | Figma | fechada: 10 a 15 desceram 3420 px |
| 7 | Widgets "Next unlock" | `components/widgets` | Figma × código | manter (liberação semanal) | — | sem ação |
| 8 | `2088:827`, `2119:90094`, `2861:3133` | `docs/maps/data/figma-screens.tsv` | 3 telas do Figma fora do mapa | mapa | Código/docs | **aberta**: reexportar o mapa |
| 9 | Aluno · aba da aula (tema Terminal claro) | tema do aluno | Contraste 4,09 (mín. 4,5): #62626a sobre #ebcfc0 | tema do aluno | Gustavo | **aberta** (Terminal não se mexe sem ordem) |
| 10 | Narrow notice (phone) | `narrow-screen-notice.tsx` | "Preview my platform" e "Back to the admin" são links com `role="button"` (Button + render Link) | código | Código | **aberta** (achado de a11y, componente compartilhado `ui/button`) |
| 11 | Content · 01 List (`1485:77491`) | `components/admin/content/` e `lib/data` | Cursos, números e estados de upload diferentes | decidir (sugestão: o código é o seed atual; atualizar o Figma) | Gustavo | fechada em 02/12 no Figma: nomes, números, tiers e "Needs attention 1" dos 5 cards iguais ao código; overlay de falha do Price action oculto (`Show Status` off). Resta: ícone do overlay do Foundations (círculo de progresso × aviso) e capas |
| 12 | Calendar · 01 Week (`1485:101431`) | `calendar/admin-calendar.tsx`, `lib/data/schedule.ts` | Subtítulo "Lives" × "Livestreams", "9" × "8 events", eixo 08–18 × 08–20, eventos a mais no código | decidir (sugestão: código) | Gustavo | fechada em 02/12: eixo até 20:00 (duas linhas de hora novas, grade 728 px) e 5 eventos a mais (FOMC 20:00, NY open 15:30, Priya, Claims, London) com a largura dividida nos cruzamentos; contagens do cabeçalho dos dias iguais ao código; captura em `docs/figma-compare/calendar/01-figma-1920-depois.png` |
| 13 | Charts · 01 Live chart (`1485:102745`) | `components/admin/charts/` | Barra de desenho à esquerda e ícones sino/câmera/expandir só no código | decidir (sugestão: Figma segue o código) | Figma | fechada em 02/12: o Figma já tinha a barra de desenho e os botões; os 11 botões só-ícone saíam com rótulo e seta (84 px) e ficavam cortados. Corrigidos 250 botões só-ícone em 22 telas (Charts 13, Sales 9) com `Show Label` e `Show R Icon` desligados e `Show L Icon` ligado; Charts 01 confere com o código (extensão + `get_screenshot`) |
| 14 | Community · 01 (`1485:103067`) | `community/community-parts.tsx:15,29` | Toggle "A new marked-up chart" desligado no Figma e ligado no código (`DEFAULT_AUTO.chart`); texto "Heads-up" × "A reminder" | código (o default ligado vem da decisão de Charts: aviso na Community; o texto é o do código) | Figma | fechada em 02/12: toggle ligado em Community 01 e 6 textos "A reminder…" no Figma |
| 15 | Sales · 01 Overview (`1485:116217`) | `lib/data/payment-alerts.ts` / Sales | "Coming up": 4 linhas (Jonas Pereira) × 5 (Alex Moreau, Tom Okafor) | decidir (sugestão: código) | Gustavo | fechada em 02/12 no Figma: Coming up com 4 linhas (Jonas Pereira, Platinum 3 of 4, 25 Nov, €2,400) em 4 telas do Sales |
| 16 | Partners · 01 Deals (`1485:117919`) | `lib/data/partners.ts` | Código KAIRO20 e "Tool"; Figma MARCO20 e "Charts" | código (nome do coach no código) | Figma | fechada em 02/12: 18 textos trocados no Figma (KAIRO20, Tool · Our partner) |
| 17 | Ranking · 01 Leaderboard (`1485:118297`) | `lib/data/ranking.ts` | Pódio e rodapé (o Figma cita "journal entries": journaling espera) | decidir | Gustavo | fechada em 02/12 no Figma (nomes, tiers e rules kept do Ranking 01); **resta** o rodapé com "journal entries" (espera o Journal) |
| 18 | Settings · 01 General (`1887:74561`) | `settings/settings-business.tsx` | Card "Book a call" só no código | Figma ganha o card | Figma | fechada em 02/12: a versão com o card passou a ser a 01 (`1887:74561`) e a sem o card a 01b (`1485:118931`); notas renomeadas |
| 19 | Editor · Menu 01 (`74:2596`) | Figma | Rótulos das linhas cortados à esquerda; sem lápis de renomear | código | Figma do Editor | fechada em 02/12: `Admin / Menu row` com botão de lápis só ícone (36 px) nas 42 instâncias; antes/depois em `docs/figma-compare/editor-menu/` (a trilha de nomes cortados vinha da largura de 84 px do botão) |

| 20 | Telas do aluno de Livestreams ("Included in <tier>", cadeado, diálogo de upgrade, gravação indisponível) | `student/` | Só no código | — | — | fora do Figma Admin, registrada |
| 21 | Telas do aluno de Partners (bloqueio "Included in"/"See", cadeado, convite "Paid tiers") | `student/partners.tsx` | Só no código | — | — | fora do Figma Admin, registrada (decisão 6) |
| 22 | Subtítulo do feed "N in total", Report com ícone à direita e espaço vazio do aluno | widgets / aluno | Figma do Editor e do aluno | Figma | Figma do Editor | aberta (fora da autorização) |
| 23 | Widget Countdown · card (bench) | `widgets/catalog/content.tsx` (~478–540) | "Save my spot" cortado (57%) em pulse compact/compact, 1100 e 1440; 0 defeitos no HEAD, vem da mudança não commitada do relógio | código | thread dos widgets | fechada em 02/12 (`Drop level={1}`; bench do Countdown 0 defeitos) |
| 24 | Onboarding · Sign up 01 (`1485:136394`) | Figma | Botão "Send code" habilitado com e-mail vazio | código | Figma | fechada em 02/12 (`State=Disabled`) |
| 25 | Partners · 01e (`2866:123945`) | Figma | Falta o texto de erro "Use a full link…" sob o campo Link | código | Figma | fechada em 02/12: Link com `Show Hint` ligado e sem ícone; o campo Name voltou a Default (o código só marca o Link) |
| 26 | Partners · 01f (`2866:124035`) | Figma | Ícone do aviso (círculo cortado × triângulo) e caixa vermelha passa da borda do diálogo | código | Figma | fechada em 02/12: o `Admin / Callout` Tone=Danger passou a usar o ícone de aviso (triângulo `Warning--alt`) como o código; vale para as 23 instâncias em 21 telas; a caixa vermelha já cabia no diálogo |
| 27 | Partners · 02 (`1485:117936`) | `partners-admin.tsx` | Catálogo com 8 parceiros no código × 5 no Figma | código (rola) | Figma | por desenho: o diálogo do catálogo rola no código (8 parceiros) e o Figma desenha a primeira tela com 5; não vale duplicar linhas fora da altura do diálogo |
| 28 | Partners · 01d a 01g (Cancel do rodapé) | Figma | Botão `Button / Cancel` com texto padrão "Label" e ícones | código | Figma | fechada em 02/12 (4 telas) |


| 29 | Content · 01 (`1485:77491`) overlay do Foundations | `Admin / _Base Media card` | Figma: círculo de progresso; código: ícone de aviso | código | Figma | **aberta**: o ícone de aviso (`Error icon`) está oculto por override nas instâncias e a API não alcança nós ocultos de instância; resolver exige mudar o componente (propriedade nova no `_Base Media card`) ou refazer o card; não mexi para não mudar as demais telas de Content |
| 30 | Settings · 06 Onboarding questions (`1485:119070`) | `settings` | Texto de boas-vindas diferente | código | Figma | fechada em 02/12 |
| 31 | Community · 02 New announcement e 02b a 02d | `community-announcements` | Faltava o campo Space (# general) | código | Figma | fechada em 02/12: campo `Field / Space` adicionado nas 4 telas |
| 32 | Ranking · 05 End now e 12 Delete badge | `ranking` | Figma: caixa de confirmação; código: toast com Undo | código | Figma | **aberta** (T7, T8 em `figma-compare/texto-2026-12-02.md`) |
| 33 | Sales · 14, 17 a 21, 24, 29, 34, 37 | `sales` | Redação diferente em links de oferta, checkout da oferta, grupo, cupom, reembolso e IBAN | código | Figma | **aberta** (T12 a T16) |
| 34 | Textos de Content, Calendar, Charts, Community, Editor e Sign up/Tour | vários | 24 frases do Figma diferiam do código | código | Figma | fechada em 02/12 (lista em `figma-compare/texto-2026-12-02.md`) |
| 35 | Calendar 03, Students 02b, Partners 01d, Menu 01c, Content 03 | vários | Lista de chamadas, linhas Group/Extra access, "Everyone", grade de ícones, 4º vídeo | código | Figma | **aberta** (extensão, rodada 7) |
| 36 | Toasts em todas as telas com toast | `Admin / Toast` | Figma: canto inferior esquerdo; código: inferior direito | código | Figma | **aberta** (decisão 31) |
| 36 | Toasts | `Admin / Toast` | Content 06e e Ranking 02c/04d movidos para o canto inferior direito | código | Figma | fechada |
| 37 | Ranking 04 a 04d | `ranking` | Menu "…" de cada selo adicionado | código | Figma | fechada |
| 38 | Calendar 04 e 05 | `calendar` | Dados de disponibilidade e coluna Actual iguais ao código | código | Figma | fechada |
| 39 | Sales 10 prévia, Community 04 Disconnect, Sales 04/08/09/13 linhas | vários | Prévia clara (imagem); Callout com uma ação só; linhas de tabela com dados diferentes | código | Figma | **aberta** (limite da API do Figma, ver decisão 32) |
| 40 | Sales 10 prévia, Community 04 Disconnect, Sales 04/08/09/13 | `sales`, `community` | Prévia reconstruída em camadas escuras nativas; `Admin / _Base Callout` ganhou a propriedade booleana `Show Secondary Action` (padrão desligado, 70 callouts do Admin sem mudança) e o Community 04 liga o Disconnect; linhas de Sales 04 (6 links), 08 (3 grupos), 09 (9 linhas de acesso) e 13 (5 transações, sem a disputa) iguais ao código | código | Figma | fechada (a divergência 39 fica fechada) |
| 41 | Calendar 02e e 02f | `calendar` | Seats e Price fora de "More options" (02e); campo "Starts" trocado por "Who can join · Pick tiers" (02f) | código | Figma | **aberta** (decisão 37) |
| 42 | Content 05h | `content` | Figma: 3 linhas de erro; código: toast | código | Figma | **aberta** (decisão do Gustavo) |
| 43 | Content 01d | `content` | Menu do curso com Publish now e Delete indevidos | código | Figma | fechada |
| 44 | Community 07, Discord off e Remove post | `community` | Diálogos do Figma sem × e sem parágrafo do corpo; 07 sem véu | código | Figma | **fechada** para Discord off e Remove post e para o véu do 07; **aberta** só nos campos do modal 07 (decisão 39) |
| 45 | Sales 13d, 14b, 12 | `sales` | Diálogos do Figma sem × e corpo, 14b modal em vez de painel, dicas do 12 | código | Figma | **aberta** (decisão 40) |
| 46 | 5 frames com modal sob a página | vários | Camadas reordenadas | código | Figma | fechada |
| 47 | Livestreams 02g, Calendar 02f | `livestreams`, `calendar` | Falta a lista de tiers (4 caixas) | código | Figma | **fechada** em 02/12 |

