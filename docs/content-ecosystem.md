# Ecossistema Content: Admin, Editor, widgets e aluno (24/11/2026)

Revisão ponta a ponta. Fonte de verdade: Figma (Admin · 05 Content, Components › Admin · 12 Covers), o código em `src/components/admin/content`, `src/components/art`, `src/components/widgets/catalog` e `src/components/courses`, e os testes `scripts/content-v2.mjs` e `scripts/content-ecosystem.mjs`.

## 1. Caminho de um conteúdo
`Admin Content (course-builder, cover-panel, thumbnail-picker)` → `catálogo no navegador (useCatalog / saveCatalog, chave proto:<coach>:catalog)` → `Editor (Shelf, Featured, Continue lesson via useMediaItems / forShape)` → `página publicada (patchPublished)` → `aluno (/c/<coach>/courses, curso, aula; CourseArt, LessonArt, FileArt)`.
- Não há backend: tudo é localStorage; a cota (cerca de 5 MB) é o limite real. `saveCatalog` e `setStored` devolvem `false` quando não cabe e a tela só anuncia "Cover updated" ou "Thumbnail updated" depois de salvar.
- Publicação e acesso: o aluno só vê cursos `published` e aulas `published` ou `scheduled` (`studentCourses`, `visibleLessons`); esconder uma aula ou arquivar um curso no Admin tira do aluno na hora.

## 2. Inventário de imagens
Os assets de Content não são arquivos: são capa gerada (`GeneratedArt`, SVG e CSS) ou imagem enviada pelo coach (data URL, JPEG de até 1280 px). `public/` só tem as ilustrações do onboarding. Não há arquivos duplicados ou sem uso de Content no repositório.

| Imagem | Onde aparece | Proporção | Fonte no modelo |
|---|---|---|---|
| Capa do curso, card | Content (card), lista do aluno, página do curso, vendas | 387×170 (2,3:1) | Horizontal (`art.wide`) |
| Capa do curso, wide | Settings, lista com imagem ao lado | 16:9 | Horizontal |
| Capa do curso, mini | tabela, cabeçalho do curso | 56×36 e 64×40 | Horizontal |
| Capa do curso, pôster | Shelf em pé, Featured | 2:3 | Vertical (`art.poster`) |
| Capa do curso, quadrado | Shelf quadrado | 1:1 | Vertical |
| Thumbnail da aula | cards do currículo, poster do player (Admin e preview), lista do aluno, Continue lesson | 16:9 | `thumbnail` ou `thumbnailAt` |
| Imagem de arquivo | Downloads, widget de arquivos | card, mini | `picture` |
| Shelf (por forma) | pôster 2:3, wide 16:9, foto 3:2, clássico 4:3, quadrado | por forma | `forShape`: Vertical para pôster e quadrado, Horizontal para o resto |
| Featured (slide) | herói 16:9 | 16:9 | Horizontal do curso, ou a imagem do slide |

## 3. Matriz Admin → Editor → Student
| Elemento | Admin | Editor | Student | Verificação (resultado) |
|---|---|---|---|---|
| Curso | cria, edita, duplica, arquiva | cartão do Shelf e do Featured (`ref`) | lista, página, vendas | testado: arquivar tira do aluno; duplicar leva as imagens |
| Aula | cria, edita, esconde e mostra | fonte Continue watching | lista do curso, player | testado: esconder tira do aluno e voltar devolve |
| Cover | drawer Cover (principal, Horizontal, Vertical, Fill/Fit) | Shelf pela forma, Continue lesson | card, página, vendas | testado: forma vertical usa a vertical, Wide usa a horizontal, aluno recebe as imagens |
| Thumbnail | botão no player, menu da aula | Shelf com fonte aulas, Continue lesson (media) | lista e player | testado: aparece no Shelf de aulas |
| Widget | n/a | seleção, ordem, fonte, forma, Publish | renderização | testado: Publish grava e o aluno vê as imagens |
| Progresso | n/a | mostrado nos cartões | atualiza com a aula | herdado, não alterado |

## 4. O que a revisão achou e corrigiu
- Cota do navegador: uma imagem que não cabe era anunciada como salva. Agora `saveCatalog` devolve `false` e o aviso de sucesso não aparece.
- A lista de cartões do Design (Shelf e Featured) mostrava um quadrado vazio para cursos com capa própria; agora mostra a capa, com a frase "Showing the picture from your content".
- Capas verticais e thumbnails de aula não chegavam aos widgets do Editor; agora chegam (Shelf, Featured, Continue lesson).

## 5. Decisões já tomadas
- Os três componentes antigos `Admin / Cover / course-*` foram apagados do Figma (24/11, com o ok do Gustavo).
- A thumbnail com imagem do coach também mostra "LESSON NN" e o título (véu e texto sobre a imagem, `GeneratedArt overlay`).
- Os quadros da aula são simulados (não há vídeo real); na versão real viriam do vídeo.
- Contraste do texto sobre a imagem do coach: medido em fotos branca, média, escura e listrada; sobre branco dava 4,0 (título) e 2,2 (rótulo laranja). O véu e a cor do texto de `GeneratedArt overlay` (`data-over`) foram reforçados: agora 5,4 ou mais em todas.
- Cartões do Shelf: o coach esconde, reordena e apaga cartões; o conteúdo de cada cartão vem do curso, da aula ou do arquivo e só muda trocando a fonte (Courses, Continue watching, Downloads) ou escondendo o cartão. Não existe trocar o curso de um cartão.
- Medida de desempenho (headless, GPU por software): arrastar o ponto focal 60 passos fica em 17 a 33 ms por quadro; com reduced motion a troca de subpágina do drawer não anima.

