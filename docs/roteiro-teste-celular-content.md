# Roteiro de teste no celular real: Content v2 (24/11/2026)

Objetivo: o que só aparelho real mostra (toque, rolagem, FPS e GPU de verdade). 10 a 15 minutos.

## Antes (uma vez, no Mac)
- O celular e o Mac na mesma rede Wi-Fi. URL do Mac na rede: `http://192.168.15.8:3000` (confira com `ipconfig getifaddr en0`).
- **Bloqueio conhecido:** o Next em desenvolvimento responde 403 aos scripts de `_next/static` quando o endereço não é `localhost`, então a página abre sem funcionar. Precisa de `allowedDevOrigins: ["192.168.15.8"]` em `next.config.ts` e um reinício do servidor único da porta 3000 (`scripts/dev-server.sh restart`), num momento em que nenhuma outra thread esteja usando. Sem isso o roteiro não roda. Depois do teste, remover a linha e reiniciar de novo.

## Roteiro
1. **Aluno, lista de cursos:** abra `http://192.168.15.8:3000/c/northline/courses`. Observe: as capas aparecem nítidas e inteiras (sem faixa vazia), a rolagem acompanha o dedo sem engasgar.
2. **Aluno, aula:** abra um curso e uma aula. Observe: o player mostra a thumbnail da aula com "LESSON NN" e o título; ao tocar em play o texto some; os botões do player são fáceis de tocar.
3. **Tema:** pelo Admin (passo 6) troque o tema para Atelier light e volte a `/c/northline/courses`. Observe: texto legível (atenção aos cinzas pequenos nas abas e nos minutos) e a capa sem corte estranho.
4. **Admin no celular, avatar:** abra `http://192.168.15.8:3000/admin/northline/content`. Toque no avatar (canto superior direito). Observe: o toque acerta de primeira (alvo de 40 px) e o menu abre sem pular.
5. **Cover:** abra um curso, toque em Settings e em Edit cover. Observe: o drawer ocupa a tela sem rolagem lateral; envie uma foto da galeria em "Use your own picture" (ou Change picture); veja o aviso de qualidade com foto pequena; **arraste o ponto focal com o dedo** e confira que a imagem do preview acompanha sem travar e que a página não rola junto durante o arrasto.
6. **Thumbnail da aula:** em uma aula, toque em Thumbnail (sobre o player). Observe: o popover cabe na largura, os 3 quadros são tocáveis, o scrubber arrasta com o dedo, "Select this frame" e "Upload an image" funcionam; depois do Upload, a thumbnail mantém "LESSON NN" legível sobre a foto.
7. **New course:** toque em New course. Observe: stepper horizontal cabe, as 5 cores têm alvo confortável, o teclado do celular não cobre o botão Continue.
8. **Voltar e Undo:** faça uma troca de capa, toque em Undo no aviso e confirme que volta.

## O que anotar
- Qualquer elemento que não cabe, não rola ou não responde ao toque; qualquer engasgo ao arrastar (ponto focal, scrubber, rolagem); texto ilegível.
- O modelo e o navegador do celular.
