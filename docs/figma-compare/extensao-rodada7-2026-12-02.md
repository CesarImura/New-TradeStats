# Pareamento pela extensão do Chrome, rodada 7 (02/12/2026)

Figma (aba 1, nó selecionado, `shift+2`) e localhost:3100 (cópia isolada) lado a lado, no mesmo tamanho.

| Estado | Nó do Figma | Resultado | O que difere / o que fiz |
|---|---|---|---|
| Sign up 01 Log in | `1485:136394` | **bate** | — |
| Overview 01h Needs you today | `2043:82859` | **bate** | mesmos 7 itens, abas All 7, Payments 5, Students 2 e botões |
| Charts 04b Title and prices | `2826:102094` | **bate** | modal, campos e erros iguais; o Figma mostra uma combinação de erros (abc, vazio) |
| Calendar 03 Call details | `1485:101644` | **diferença** | código: "1 of 2 calls used", Call 1 · This call e Call 2 · Not booked yet, rótulos em caixa alta ("CALL", "THEIR QUESTION"); Figma: "2 of 4", 4 chamadas com check e rótulos em caixa normal. **Aberta**: redesenhar a lista (ícones numerados) |
| Students 02b Offer buyer | `1887:79162` | **diferença** | código tem as linhas Group ("No group") e Extra access ("Nobody") e "Tue 25 Nov"; Figma não. **Corrigido** só o "Tue 25 Nov"; as linhas faltam (instância sem slot). **Aberta** |
| Partners 01d Add my own link | `2865:2` | **diferença** | código tem a dica "What the student gets" no Deal e "Everyone" ao lado de "Who gets it". **Corrigido** a dica do Deal em 01d e 01f; "Everyone" **aberta** (o campo não expõe o texto) |
| Content 03 New course (folder) | `1485:77633` | **diferença leve** | arquivo "03-sr.mp4" (código: "03-support-and-resistance.mp4", **corrigido**); o módulo 1 mostra 3 de 4 vídeos no Figma. **Aberta** (cosmética) |
| Menu 01c Page options | `2879:44652` | **diferença** | o popover do código tem a grade de 10 ícones e Remove page; o Figma só Remove page. **Aberta**: desenhar a grade |
| Partners 01f Couldn’t save | `2866:124035` | pelo mesmo diálogo de 01d | dica do Deal aplicada também |
| Content 05d Quiz | `1485:77986` | não pareado | dados de exemplo diferentes (decisão: manter) |
| Menu 01d Name cleared | `2879:44835` | não pareado | o comportamento ("New page" ao sair do campo vazio) está no código e no script `editor-menu-style.mjs` |

Total desta rodada: 8 pareados pela extensão, 3 batem e 5 têm diferença (3 já corrigidas em parte). Acumulado pela extensão: 34 (27 batem, 7 com diferença).

## Decisões T1 a T5 aplicadas

- Ranking 02c e 04d: confirmação trocada pelo toast com Undo no Figma (`Admin / Toast` nas duas telas; textos "November discipline cup ended / Sara Kowalski wins: A free month" e "Streak deleted").
- Ranking, grupo sem alunos: criado no código ("No students in this group yet" + "Points appear here once someone in the group is active." + Show all groups), script RK-05 e `docs/ranking-flow.md` atualizados; RK-05 passa em 390 e 1440 na cópia isolada. O estado já existia no Figma (01c).
- Figma segue o código: Calendar 16, Ranking 04b, 04c, 04e, Sales 34 (reembolso).
