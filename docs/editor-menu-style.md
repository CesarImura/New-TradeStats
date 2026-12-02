# Editor · Menu e Style: cenarios simulados

Script: `scripts/editor-menu-style.mjs` (um tamanho por vez: `W=1440`, `1920`, `768`, `390`; o Editor exige 1280 px, 390 e 768 so conferem o aviso). Figma: pendente (ver "Figma" abaixo).

Texto de teste: um arquivo com "fail" ou "offline" no nome perde a conexao (`design/upload-sim.ts`). Um endereco com "unreachable" ou terminado em `.invalid` nao pode ser lido.

| Tela | Cenario | Resposta simulada |
|---|---|---|
| Brand · Platform name | apagar tudo | nao grava vazio; ao sair do campo volta o ultimo nome; limite de 40 letras |
| Brand · Import | sem endereco, `a.b`, `  .  ` | botao Import desabilitado |
| Brand · Import | Colours e Fonts desmarcados | Import desabilitado e a dica "Pick colours, fonts or both to import." |
| Brand · Import | `unreachable.com` / `*.invalid` | erro "We couldn't read <site>. Check the address and try again." com Try again |
| Brand · Import | endereco valido | "Imported ... Review them below." |
| Brand · Logo | arquivo > 2 MB, tipo errado | recusado com o limite (ja existia) |
| Brand · Logo | arquivo "fail" | "Upload failed · connection lost" com Try again |
| Background · Image | imagem < 1600 px | erro de tamanho (ja existia); escolher um fundo pronto limpa o erro |
| Background · Image | arquivo "fail" | "Upload failed · connection lost" com Try again (mantem o arquivo) |
| Theme | trocar de tema | menu, espacamento e fundo atuais ficam gravados no rascunho (o dialogo promete que ficam) |
| Menu · nomes | Home ou item apagado | ao sair do campo volta ao nome padrao; limite de 24 letras |
| Menu · paginas | nome da pagina apagado | volta a "New page" ao sair |
| Menu · busca | "log out", "menu background", "wording" | o Menu agora tem entradas de busca |
| Reset | Reset to original design | menu (posicao, estilo, fundo, imagem) fica, como o dialogo diz; Undo desfaz |
| Publish | falha ao gravar | aviso "Your draft is still open here, so you can try again." (sem dizer "salvo") |
| Aviso de tela pequena | abaixo de 768 px | so Preview e Back to the admin; de 768 a 1279 ainda tem "Open the editor anyway" |

## Figma (pendente, fica para a F3)
Criar: estados do Menu (nova pagina, remover, nome vazio), "Upload failed · connection lost" no Logo e no Background (05b ja desenha), Import sem selecao e com falha, aviso sem o botao abaixo de 768 px.
