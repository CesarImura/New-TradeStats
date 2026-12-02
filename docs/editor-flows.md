# Editor: Restore, link de agendamento e clique no preview

Script: `scripts/editor-flows.mjs`. Figma: pendente (paridade registrada como decisão; criar o estado "Versions" com Restore e o aviso com Undo).

## Restore de versão (`useDraftEditor.restore`, editor-shell.tsx)
| Cenário | Resposta simulada |
|---|---|
| Restaurar com rascunho aberto | Versão vira rascunho; o rascunho anterior entra no desfazer (⌘Z ou "Undo" do aviso) |
| Restaurar sem rascunho | Mesmo fluxo; "Publish to make it live." |
| Versão igual ao que já está | Aviso "That version is already what you have", nada muda |
| Navegador recusa a gravação (armazenamento cheio) | Erro "Couldn't restore that version · Your current draft is untouched." |
| Undo do aviso | Volta o rascunho anterior |

## Link de agendamento (Join › Booking link)
Fica pendente (`proto:<slug>:booking-draft`) e só vai ao ar com Publish; Settings › General continua salvando na hora.
| Cenário | Resposta |
|---|---|
| Digitar o link | Pendente; checkout público não muda; dentro do preview do Editor aparece |
| Publish com link válido ou vazio | Vai ao ar; pendência some |
| Link sem https:// | Aviso no campo; Publish recusa ("Nothing was published") e mantém o pendente |
| Falha ao gravar o link ao publicar | "Published, but the booking link wasn't saved"; segue pendente |
| Discard | Descarta o pendente; Undo do aviso traz de volta |

## Clique no preview (Join e Course)
O frame agora liga o seletor (`frameRef` chegava só ao canvas antigo) e o PublicShell monta o `PreviewPicker`: links e botões não agem; clique do meio e arrastar também bloqueados.

## Pages e diálogos (Fase 2, 01/12)
Script: `scripts/editor-pages.mjs` (um tamanho por vez: `W=1440`, `1920`, `768`, `390`; o Editor exige 1280 px, 390 e 768 só conferem o aviso). Falha de gravação simulada pelo próprio script (o navegador recusa `proto:draft` ou `proto:pub`). Figma: pendente (paridade fora desta rodada).

| Cenário | Resposta simulada |
|---|---|
| Setas num widget com foco | Move uma coluna ou meia linha dentro do bloco; o que está no destino desce; um passo de desfazer; o foco continua no widget |
| Shift + setas | Redimensiona pela direita e por baixo; no mínimo: "That's as small as this widget gets" |
| Setas no título ou na ferramenta da página | "This part stays full width, in its place" |
| Esc durante mover ou redimensionar | Cancela; nada é salvo |
| Arraste da galeria cancelado | A marca de destino some |
| Navegador recusa a gravação | "Couldn't save"; nenhum aviso de sucesso (removido, adicionado, reset, camada própria); desfazer não muda |
| Delete num widget | Aviso com ⌘Z; o foco vai para o próximo widget ou para o canvas |
| Publicar falha | Aviso com "Try again"; "Layout for" vai para a esquerda; os toasts descem |
| Publicar depois de Discard ou Restore | O "Undo" antigo some |
| Esc com "Design all widgets" aberto | Fecha (se não houver menu, diálogo ou painel lateral por cima) |
| `?tier=` inexistente | Abre como Everyone |
| Zoom no limite | Botão desabilitado (canvas e All pages) |
| All pages por teclado | O foco começa na tela; Tab chega às páginas; Enter ou Espaço abre; Esc volta e devolve o foco |
| All pages com zoom muito baixo | Nomes cortados na largura da página; somem quando cairiam sobre a página de cima |
| Salvar como template | Nome até 40 letras, descrição até 140 (só fora de produção) |

Botões com ícone e texto neste fluxo: ícone à direita. Ficam à esquerda as setas de voltar e os itens de menu.

