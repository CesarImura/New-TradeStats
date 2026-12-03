# Content (Admin): cenários simulados

Atualizado em 01/12/2026 (Fase 2, só código). Telas em `src/components/admin/content`, dados em `src/lib/data/learning.ts`, aluno em `src/components/courses`. Imagens e ligações com Editor e aluno: `docs/content-ecosystem.md`.

Teste: `CHROME_PATH="<Chrome for Testing>" node scripts/content-flow.mjs` (servidor em localhost:3000; `W=390` para outra largura). Complementa `content-v2`, `content-ecosystem`, `content-touch` e `content-a11y`.

## Como simular
- Falha de conexão: desligar a rede do navegador (upload de vídeo e de arquivo).
- Grande demais: vídeo acima de 4 GB; arquivo de aula acima de 50 MB.
- Pasta de exemplo: New course → Content → Upload a folder → Use a sample folder (11 vídeos e 1 PDF pulado).

## Erros e acertos
| ID | Onde | Cenário | Resposta |
|---|---|---|---|
| CT-01 | Lista | Buscar pelo título de uma aula | Mostra o curso da aula |
| CT-02 | Lista | Busca sem resultado | “No course or lesson matches …” |
| CT-03 | Tabela | Publicar ou arquivar vários | Muda só o que pode mudar, um aviso com a contagem, Undo |
| CT-04 | Tabela | Nada a publicar (publicados, arquivados ou com upload) | Erro; a seleção fica |
| CT-05 | Tabela | Arquivar o que já está arquivado | Erro |
| CT-06 | Curso | Duplicar (lista ou Settings) | Ids novos em módulos e aulas, tudo em rascunho, datas de publicação limpas |
| CT-07 | Curso | Apagar | Volta à lista, Undo recoloca no mesmo lugar |
| CT-08 | Settings | Título do curso vazio | Volta o nome anterior, “A course needs a name.” |
| CT-09 | New course | Nome já usado | Aviso no campo; não bloqueia Figma: Content · 02c (2836:102740). |
| CT-10 | Currículo | Telas abaixo de 400 px | Uma coluna de aulas |
| CT-11 | Aula | Título vazio | Volta o nome anterior, “A lesson needs a name.” |
| CT-12 | Vídeo | Formato errado ou acima de 4 GB (botão, arrastar, pasta) | Erro com o motivo; na pasta, o arquivo é pulado |
| CT-13 | Vídeo | Sem conexão | “The upload failed”, Retry; com conexão conclui |
| CT-14 | Arquivos | Adicionar, repetido, tipo bloqueado, acima de 50 MB, sem conexão, remover | Sucesso, erro por motivo, Try again, Undo Figma: Content · 05h (2835:102121). |
| CT-15 | Capítulos | Apagar; Redo with AI | Undo |
| CT-16 | Quiz | Mais ou menos perguntas; apagar pergunta, quiz ou reescrever com AI | O corte mantém o percentual e mostra “N of M”; Undo Figma: Content · 05d (1485:77986). |
| CT-17 | Aluno | Perguntas incompletas; quiz todo vazio | Não aparecem; quiz vazio não trava a próxima aula |
| CT-18 | Publish review | Quiz incompleto | Aviso “Students don’t see those questions until you fill them in” Figma: Content · 07 (1485:78131). |
| CT-19 | Preview as student | Aula escondida | Mostra a aula com aviso de que está escondida Figma: Content · 08b (2835:102067). |
| CT-20 | New course | Pasta com arquivo que não é vídeo | Pulado com motivo |
| CT-21 | Course tour | “Open your course” | Aponta o curso mais novo, na grade ou na tabela |

Já cobertos por outros testes: capa e thumbnail (tamanho pequeno, cota do navegador), upload em andamento bloqueando Publish, agendar no passado, curso sem vídeo, apagar só sem alunos.

## Pendências
- Figma (01/12): paridade feita em 01d, 04b, 05d, 07, 08b, 05h, 02c e no Flow map. Menus 01d/04b, 05f/05h e o texto do 07 seguem o código; ver `docs/maps/CHANGELOG.md`.
- Aula agendada: a data continua fixa (Thu 13 Nov); falta decidir o campo de data.
