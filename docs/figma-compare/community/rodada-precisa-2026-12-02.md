# Community, rodada precisa

Método: captura (get_screenshot do Figma × Playwright 1920 no localhost 3100). A extensão continua sem resposta com o Figma (aba "busy"/frozen), então nenhuma tela foi por extensão. Pares em `community/alt/`.

| Estado | Nó Figma | Resultado | Diferença |
|---|---|---|---|
| 02 New announcement | `1485:103083` | **bate** | mesmos campos, rótulos e botões; o código mostra "Send now" desabilitado no estado vazio e o Figma mostra o estado preenchido |
| 07 New space | `2874:38444` | **diferença** | o Figma mostra o modal quase transparente e a página sem o véu escuro; o código mostra o véu e o modal sólido, com os campos Name ("Lowercase, with dashes"), What is it for? e Who sees it. Aberta (investigar o modal do 07) |
| Discord off (Disconnect Discord?) | `2872:162300` | **diferença** | o código tem o botão de fechar (×), um parágrafo "Announcements ticked for Discord will fail until you connect it again." e o botão Disconnect preenchido; o Figma tem só o subtítulo e o botão em contorno |
| Remove post | `2872:162433` | **diferença** | o código tem o ×, o parágrafo "Students stop seeing it. It stays hidden for 30 days." e Remove post preenchido; o Figma tem só o subtítulo e o botão em contorno |

Sugestão para as três diferenças: o código manda; o Figma ganha o ×, o parágrafo do corpo e o botão principal preenchido nos dois diálogos, e o 07 volta a ter véu e modal sólido. Decisão 38.

## Contagem do fluxo Community (rodada precisa)
- Por extensão: 0 (travada).
- Por captura: 4 novos pareados (02, 07, Discord off, Remove post) mais os 01, 03, 04, 05 das abas já pareados antes.
- Só por texto: os demais pendentes do Community (ver `pendente-rodada-precisa.md`).

## Correções no Figma (Community, decisão 38: código manda)
- **Disconnect Discord** (`2872:162300`) e **Remove post** (`2872:162433`): parágrafo do corpo adicionado ("Announcements ticked for Discord will fail until you connect it again." e "Students stop seeing it. It stays hidden for 30 days."), botão principal preenchido (hierarquia Primary) e botão × (ghost, só ícone) no canto do cabeçalho. Captura depois em `community/alt/*-depois.png`.
- **07 New space** (`2874:38444`): ordem das camadas corrigida (modal e véu por cima da página), modal opaco com véu. **Ainda difere:** os campos do modal do Figma são "Who sees it" e "Name"; o código mostra Name (dica "Lowercase, with dashes"), What is it for? (opcional) e Who sees it. Aberta (campos do modal).
- Valores soltos: as peças novas são instâncias do componente Admin / Button e um clone do texto do subtítulo (estilo ligado); sem cores nem espaços novos.

