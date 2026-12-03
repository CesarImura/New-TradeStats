# Content, rodada precisa (início)

Pares: Figma `get_screenshot` × captura instrumentada do código (`cap/`), em `alt/`.

| Estado | Nó Figma | Resultado | Diferença |
|---|---|---|---|
| 02c Name already used | `2836:102740` | **bate** | mesma estrutura e mensagem "You already have a course with this name."; a arte da capa (gerada) e o texto de exemplo variam |
| 05h Files · Errors | `2835:102121` | **diferença** | Figma: três linhas de erro dentro da lista; código: o erro sai como toast ("bot.exe: This file type isn’t allowed"). Sugestão: o código manda, o Figma troca as linhas por toast (a decisão fica para o Gustavo) |
| 05f Files | `2088:827` | **diferença (dados)** | outra aula e outros arquivos de exemplo ("Trends and ranges" × "Stops that make sense"; 2 × 3 arquivos) |
| 05e Quiz · No quiz yet | `1485:78219` | **não pareado** | a captura disponível mostra um quiz já criado; falta capturar o estado vazio |
| 01d List · Course menu | `2121:93221` | **diferença (extensão)** | o menu do Figma, num curso publicado com alunos, trazia "Publish now" e "Delete"; o código só mostra Publish now em rascunho/agendado e Delete em curso sem alunos. **Corrigido no Figma** (os dois itens saíram) |
| 04 Curriculum + uploads, 07 Publish review | `1485:77732`, `1485:78131` | **sem par** | tentei parear com capturas dos scripts (018 e 006), mas eram outros estados (página da aula com upload falho; toast "Nothing to publish"); par descartado, falta capturar o estado certo |

## Contagem do fluxo Content (rodada precisa)
- **Por extensão:** 1 (01d). A extensão travou depois disso (aba do Figma sem resposta com o Mac a load médio 7 a 12).
- **Por captura (get_screenshot + Playwright):** 3 pareados nesta rodada (02c, 05h, 05f) e 1 tentado e descartado (05e); mais os 03, 06c e 01 já pareados nas rodadas anteriores.
- **Só por texto:** os demais estados da lista de pendentes do Content (ver `pendente-rodada-precisa.md`).

## Decisão aplicada (código manda): 05h
- `2835:102121`: as 3 linhas de erro dentro da lista saíram; entrou um toast (`Admin / Toast`, tipo Error, canto inferior direito) com "setup.exe: This file type isn’t allowed". Captura depois: `content/alt/05h-figma-depois.png`.

