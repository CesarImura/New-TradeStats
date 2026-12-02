# Downloads, rodada precisa

Método: captura (get_screenshot × Playwright 1920). Pares em `downloads/alt/`.

| Estado | Nó Figma | Resultado | Diferença |
|---|---|---|---|
| 02 Upload a file | `1485:100254` | **bate** | mesmos campos e botões; o código mostra o anel de foco na área de soltar |
| 02c Type not allowed | `2148:94579` | **bate** | mesma linha de erro "This file type isn't allowed · use a PDF, Zip or script" (o nome do arquivo de exemplo difere) |
| 02b File chosen | `1485:100289` | **não capturado** | o `setInputFiles` do segundo arquivo estourou o tempo; falta repetir |

Contagem Downloads: extensão 0; captura 2 (02, 02c); texto os demais pendentes (02b, 02d a 02i, 01b).

## Atualização (captura, 6 estados)

| Estado | Nó Figma | Resultado | Diferença |
|---|---|---|---|
| 02d Too large | `2148:94984` | **bate** | mesma linha "Too large · max 50 MB, try a Zip" (nome e tamanho do exemplo diferem) |
| 02e Name already used | `2148:95389` | **bate** | mesmo aviso amarelo; o ícone da lixeira aparece com foco no código |
| 02f Upload failed | `2148:95794` | **bate** | mesma barra vermelha com 64% e ícone de refazer |
| 02g File is empty | `2864:114229` | **bate** | mesma linha "This file is empty · choose another" |
| 02h Version not valid | `2864:114637` | **bate** | mesma nota "Use numbers and dots, like 1.2"; o código mostra o foco no campo |
| 02i Pick tiers | `2864:115045` | **bate** | mesmas caixas e frase; os nomes dos tiers vêm do workspace (Inner Circle no Figma, Core na Northline do código) |

Contagem Downloads final: extensão 0; captura 9 (02, 02b a 02i); texto 01b. Pares em `downloads/alt/`.
