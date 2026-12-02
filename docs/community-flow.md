# Community · cenários simulados (regra 10)

Código: `src/components/admin/community/*` e `src/components/student/community.tsx`. Script: `scripts/community-flow.mjs` (um tamanho por vez, servidor em localhost:3000).
Todos os dados são fictícios; nada vai para backend. Chaves guardadas por plataforma: `announcements`, `auto-posts`, `spaces`, `rules`, `discord`, `reports`, `reported`, `mod-rules`.

| Id | Cenário | Resultado simulado |
|----|---------|--------------------|
| CM-A1 | New announcement vazio | Send now desabilitado |
| CM-A2 | Título acima de 80 ou mensagem acima de 500 caracteres | Erro no campo; botão desabilitado |
| CM-A3 | Campos válidos | Botão habilitado |
| CM-A4 | Send later com hora antes de "agora" (12 Nov 2025, 10:23) | "Pick a time after now."; Schedule desabilitado |
| CM-A5 | Envio válido | Linha "Sent · just now" no espaço escolhido (começa em #general) + toast "Announcement sent" |
| CM-A6 | Discord marcado com o servidor desconectado | Erro "Discord isn't connected…" com "Open Discord"; o rascunho fica; desmarcar Discord e enviar de novo funciona |
| CM-D1/D2 | Delete announcement | Some da lista; toast com Undo traz de volta |
| CM-X1/X2 | Disconnect Discord | Modal de confirmação; Cancel mantém; Disconnect volta ao estado "Connect your Discord server" |
| CM-R1 | Aluno denuncia um post (Report, motivo) | Toast "Thanks, we'll take a look"; entra na Moderation com 1 report |
| CM-R2 | Aluno denuncia o mesmo post de novo | "You already reported this post" |
| CM-R3 | Moderação depois da denúncia | A lista ganha uma linha (a lista de exemplo tem 4). Post já denunciado soma um report na linha existente (não coberto pelo script) |
| CM-R4/R5 | Remove post na Moderation | Confirmação; Cancel mantém; Remove tira a linha + toast. Keep post tem Undo |
| CM-S1 | Espaço para um tier (Who sees it) | O aluno de outro tier não vê o espaço nem os anúncios dele (script cobre o espaço: `desk-only` some para o tier padrão, Free community, e aparece para Trading Desk) |
| CM-S2 | Aluno abre um espaço sem anúncios | "Nothing in this space yet. Posting in spaces is coming soon." (coberto no CM-S1) |
| CM-W1 | Widgets Announcement e Community feed | Leem os anúncios guardados com as regras da página (sem agendados, por tier e espaço); sem anúncios, estado vazio |
| CM-N1 | Plataforma criada no setup | Aluno e admin começam sem anúncios; sem denúncias |
| CM-P1 | Automatic announcements (Announcements) | Chaves próprias (`auto-posts`), independentes do bot do Discord |

## Pendências
- Figma (F3): New/Edit space; Pick tiers e Send later; erros CM-A2/A4/A6; modais Disconnect e Remove post; Space no drawer; botão Report do aluno; vazios de Spaces e Moderation; texto novo do espaço vazio do aluno; widgets Announcement e Community feed com dados guardados; Flow map sem "bloqueios" e sem "sino"; menu da 01b; notas citando o código.
- Fora desta thread (compartilhado): `people.ts`.
- Aluno não posta nos espaços: sem compositor; o espaço vazio diz que postar vem em breve.
