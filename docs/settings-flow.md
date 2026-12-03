# Settings · cenários simulados (regra 10)

Código: `src/components/admin/settings/*` e páginas legais em `src/components/public/account-pages.tsx`. Script: `scripts/settings-flow.mjs` (um tamanho por vez, servidor em localhost:3000).
Todos os dados são fictícios; nada vai para backend.

| Id | Cenário | Resultado simulado |
|----|---------|--------------------|
| SET-T1 | Invoices and VAT: editar nome legal, VAT, endereço, início da numeração | Salva ao digitar (`tax-v2` por plataforma); volta igual após recarregar |
| SET-M1 | Team em plataforma que não é a Kairo | Começa só com o dono (nome do coach), sem a equipe do Kairo |
| SET-M2 | Convite com e-mail inválido | "Send invite" desabilitado |
| SET-M3 | Convite com e-mail já na equipe | Erro "This person is already on the team."; botão desabilitado |
| SET-M4 | Convite com a equipe cheia (5 pessoas, plano Pro) | Erro "Your plan has room for 5 people…"; botão desabilitado |
| SET-M5 | Convite válido | Linha "Invited" + toast "Invite sent to …" |
| SET-M6 | Remove | Pede confirmação (modal); Cancel não remove; Remove tira a linha + toast |
| SET-L1 | Legal: salvar texto ou Imprint | Grava `legal-v2` / `legal-imprint` e a data em `legal-dates` ("12 November 2025", hoje do protótipo); `/site/<plataforma>/legal/<id>` mostra o salvo (Imprint: nome, endereço, e-mail e VAT ID) e o "Last updated" daquela página muda. No admin a coluna Updated mostra "Today" |
| SET-L2 | Legal: Imprint de exemplo | Drawer abre com "<coach.org> GmbH", "Bahnhofstrasse 1, 8001 Zürich, Switzerland" e o e-mail da conta (sem conta: `hello@<plataforma>.example`); Save desabilitado até algo mudar. Em plataforma nova vale a regra do primeiro preenchimento |
| SET-L3 | Legal: nada salvo | O site mostra os mesmos textos de privacy, terms e risk do drawer (`LEGAL_TEMPLATE` em `account-pages.tsx`, com o nome da plataforma) e o Imprint de exemplo (nome, endereço e o mesmo e-mail do drawer); "Last updated 1 October 2025" no site e "1 Oct" na coluna Updated do admin |

## Pendências
- Plan mostra a equipe real (`team-v2`) sobre o limite de 5.
- Figma: criar estados de erro/confirmação da equipe, drawers de Legal e domínio conectado (sem Figma nesta rodada; paridade pendente).
