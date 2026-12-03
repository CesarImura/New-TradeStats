# Livestreams, rodada precisa

Método: captura (get_screenshot × Playwright 1920); a extensão segue sem resposta com o Figma. Pares em `livestreams/alt/`.

| Estado | Nó Figma | Resultado | Diferença |
|---|---|---|---|
| 01e Row actions | `2851:9343` | **bate** | mesmo menu (Open studio, Copy the link, Edit, Delete); o código mostra o ícone de lixeira no Delete |
| 01d Recordings | `2851:9229` | **diferença (dados)** | Figma: 3 gravações ("Processing…", "Saved", "Recording failed") e contador "Recordings 2"; código: 1 gravação ("Save as a lesson") e "Recordings 1" |
| 02 Schedule a livestream | `1485:102166` | **bate** | o formato da data da captura é do navegador de teste |
| 02g Pick at least one tier | `2861:3133` | **diferença (desenho incompleto)** | o Figma mostra "Pick tiers" marcado e o erro, mas **sem a lista de tiers** (Free community, Inner Circle, Trading Desk, 1:1 VIP); o código mostra a lista com caixas de seleção. Mesma falta do Calendar 02f. Aberta: construir a linha de tiers (4 caixas) e aplicar nos dois |

Decisão 44 (aberta; sugestão: o código manda): criar no Figma a linha de tiers com 4 caixas e usá-la em Livestreams 02g e Calendar 02f; trazer a gravação "Recordings" do 01d para os dados do código.

Contagem Livestreams: extensão 0; captura 4 (01d, 01e, 02, 02g); texto os demais pendentes.

## Decisão 44 aplicada (código manda), com captura depois
- **02g:** linha de tiers (Free community, Inner Circle, Trading Desk, 1:1 VIP, nenhuma marcada) entre os segmentos e o erro "Pick at least one tier." (clone da linha "Tiers" do Partners 01d + um item; caixas são instâncias de `Admin / Checkbox`).
- **Calendar 02f** (decisão 37): a mesma linha de tiers, o campo "Starts" restaurado ("12/11/2025, 15:30", borda padrão) no lugar do campo mal rotulado, o erro "Pick at least one tier, or choose Everyone." sob a lista e "Pick tiers" como segmento selecionado.
- **01d:** uma gravação, como no código: "Weekly market review · Thu 6 Nov, 15:00 · 1 h 14 min · 38 · — · Save as a lesson" e contador "Recordings 1".
- Capturas depois: `livestreams/alt/02g-figma-depois.png`, `calendar/alt/02f-figma-depois.png`. Sem valores soltos (instâncias e clones do arquivo; borda ligada a `color/border/subtle`).

