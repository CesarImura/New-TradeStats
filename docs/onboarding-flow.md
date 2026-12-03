# Onboarding e tours: cenários simulados (Fase 2, 01/12/2026)

Script: `scripts/onboarding-flow.mjs` (`CHROME_PATH=... node scripts/onboarding-flow.mjs`, servidor em localhost:3000; `W=390` para outra largura; testado em 1440, 1920, 768 e 390).
Contexto do fluxo, rotas e regras: `docs/onboarding.md`. Padrão dos códigos: `docs/join-course.md`. Sem backend: nada é enviado, tudo é fictício.
Figma: pendente (Fase 3, ver o fim).

## Cadastro (Log in, Create, Verify)
Os e-mails de teste valem pela parte antes do `@` (`src/components/onboarding/demo-emails.ts`).

| Cenário | Como ver | Resposta simulada |
|---|---|---|
| Log in, e-mail sem conta | `unknown@example.com` | "We couldn't find an account with that e-mail. Check it, or create an account." O erro some ao digitar |
| Log in, falha ao enviar o código | `offline@example.com` | "Sending…" 0,7 s, depois "We couldn't send the code. Try again."; o botão vira "Try again" e a segunda tentativa segue |
| Create, e-mail já usado | `taken@example.com` | "This e-mail already has an account. Go Back and log in." O erro some ao digitar |
| E-mail inválido | qualquer texto sem formato | "That e-mail doesn't look right." depois de sair do campo; botão desabilitado |
| Código errado | `000000` | "That code doesn't match…"; caixas vazias e foco na primeira |
| Código expirado | `111111` | "That code expired. Send a new one and try again." |
| Três erros seguidos | 000000 / 111111 três vezes | "Too many tries. Send a new code to keep going."; caixas e Verify travados; "Send a new code" aparece na hora |
| Novo código | "Send a new code" | Aviso "New code sent."; caixas liberadas, contagem de erros zerada; o botão espera 30 s |
| Código certo | qualquer outro de seis dígitos | About you (ou a plataforma, num login de quem já tem uma) |

## About you e Name
| Cenário | Resposta |
|---|---|
| Nenhuma resposta | Continue desabilitado; Skip sempre ativo |
| Nome curto (menos de 2 letras) | "Use at least 2 characters." depois de sair do campo |
| Termos sem aceitar | Continue desabilitado |
| Recarregar Name | O rascunho volta (guardado enquanto digita, 01/12) |
| Voltar | About e Name guardam o que foi respondido (`answers`, `nameDraft`) |
| Back do navegador depois de criar a plataforma | Vai para a plataforma já criada, sem criar outra |
| Nome já usado como endereço | O endereço ganha um número ("lio-trading-floor-2"); nada a corrigir |

## Design (setup)
| Cenário | Resposta |
|---|---|
| Logo que não é imagem | Aviso "This file isn't a picture. Use a PNG, JPG, WebP, SVG or GIF." |
| SVG ou GIF acima de 300 KB | "This picture is too large…" |
| Imagem que não abre | "Couldn't open this picture. Try another file." |
| Nome da plataforma vazio | "Give your platform a name."; o botão de avançar fica desabilitado |
Estes três avisos vêm de `lib/images.ts` e não têm teste no script (só o código da leitura).

## Getting started, ajuda e Go live
| Cenário | Resposta |
|---|---|
| Item bloqueado | Botão desabilitado com a dica "Finish “…” first" (`getting-started-order.mjs`) |
| Go live antes dos cinco itens | Desabilitado, diz o que falta |
| Chat with us | A mensagem entra; "Sam is typing…" e a resposta chega em 1,2 s. Enviar fica desabilitado enquanto isso |
| Book a setup call, horário livre | "Booking…" 0,6 s e "Call booked for Tue 18 at 14:00." |
| Book a setup call, horário ocupado | **Mon 17 às 09:30**: "That time was just taken. Pick another."; trocar dia ou hora limpa o aviso |
| Have us set it up | Sem nenhum item marcado, Send request desabilitado; com itens, "Sending…" e "Request sent. We reply within one business day." |
| Go live, endereço ocupado | "This address is taken. Try … or …"; botão desabilitado (`kairo` é ocupado) |
| Go live, endereço curto | "At least 3 letters or numbers." |
| Go live, falha ao publicar | **Endereço `offline`**: "We couldn't publish your platform. Nothing changed. Try again."; o botão vira "Try again" e a segunda tentativa publica |
| You're live, copiar o link sem permissão | "Couldn't copy. Select the link and copy it." |
| You're live, e-mail inválido | O chip fica vermelho e o texto diz quantos conferir; Send só com e-mails válidos |

## Tours
| Cenário | Resposta |
|---|---|
| Abrir `?tour=<id>` | Coachmark do primeiro passo dentro da janela (`tours-smoke.mjs`) |
| Skip ou Do it later | Pausa: a pill fica no canto; Getting started diz "Paused at …" e mostra Resume |
| Resume | Volta à página e ao passo onde parou |
| Abrir outro tour com um em andamento | O primeiro fica pausado (um tour por vez) |
| `?tour=` com id que não existe | Ignorado, sem coachmark nem erro |
| Terminar fazendo a mão (sem o tour) | O item conta como feito igual |

## Ainda não coberto ou decisão aberta
- Erros dentro de cada tour (documento de identidade recusado em Payouts, banco inválido, imprint incompleto, tier sem preço): pertencem aos fluxos de Sales e Settings; entram na revisão deles.
- Sem tela de "sessão expirada" no Log in e sem aviso de cookies (decisão aberta).
- O cartão da setup call (setup call exige cartão?) e a taxa de IVA de EUR 0,45 seguem como decisões abertas da memória.

## Paridade Figma ↔ código (pendente, nada feito no Figma)
Criar: Log in com erro (sem conta, falha ao enviar, Try again), Create com e-mail já usado, Verify com expirado e travado (Sign up · 03 estados), Help com resposta da equipe e "just taken", Go live com falha e Try again. Botões com ícone: Upload logo e os spinners de Checking e Going live passam a ter o ícone à direita; o Figma precisa seguir. Os botões Back mantêm a seta à esquerda (regra de `docs/editor-flows.md`).
