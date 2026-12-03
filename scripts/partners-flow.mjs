// Admin / Partners, Fase 2 (01/12): desligar o programa na hora (com Undo), comissão 1–100, limites, catálogo travado,
// duplicado, falha ao salvar, ⌘K fora do catálogo, widget com oferta bloqueada sem link externo, link ?ref= do aluno,
// módulo desligado, "Paid tiers" para o aluno do grátis e busca sem resultado. Cenários em docs/partners-flow.md.
// Rodar com o servidor em localhost:3000: CHROME_PATH="<Chrome for Testing>" node scripts/partners-flow.mjs   (W=1440 para outra largura)
import { createRequire } from "node:module"
const require = createRequire(import.meta.url)
const { chromium } = require("playwright-core")
const BASE = "http://localhost:3000"
const W = Number(process.env.W ?? 1440)
const out = []
const log = (name, ok, extra = "") => out.push(`${ok ? "OK  " : "FAIL"} [${W}] ${name} ${extra}`)
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? undefined })
const fresh = async () => {
  const ctx = await browser.newContext({ viewport: { width: W, height: 900 } })
  const page = await ctx.newPage()
  const errs = []
  page.on("pageerror", (e) => errs.push(String(e)))
  return { ctx, page, errs }
}
const admin = async (page) => { await page.goto(`${BASE}/admin/northline/partners`, { waitUntil: "networkidle" }); await page.waitForTimeout(600) }

{
  const { ctx, page, errs } = await fresh()
  await admin(page)
  log("sem rolagem horizontal", (await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)))
  // Affiliate: desligar grava na hora, com Undo, e sobrevive ao recarregar
  await page.getByRole("tab", { name: /Affiliate programme/ }).click()
  await page.getByRole("switch", { name: "Students bring students" }).click()
  await page.getByText("The programme is off").waitFor()
  await page.reload({ waitUntil: "networkidle" })
  await page.getByRole("tab", { name: /Affiliate programme/ }).click()
  log("desligar o programa vale depois de recarregar", (await page.getByText("The programme is off").count()) === 1)
  await page.getByRole("button", { name: "Turn on the programme" }).click()
  await page.waitForTimeout(300)
  // comissão
  const save = page.getByRole("button", { name: "Save", exact: true })
  const com = page.getByLabel("Commission percent")
  log("Save desligado sem alteração", await save.isDisabled())
  await com.fill("0")
  log("comissão 0: erro e Save desligado", (await page.getByText("Use 1 to 100").count()) === 1 && (await save.isDisabled()))
  await com.fill("")
  log("comissão vazia: Save desligado", await save.isDisabled())
  await com.fill("150")
  log("comissão 150 vira 100", (await com.inputValue()) === "100")
  await com.fill("20")
  log("voltar ao valor original desliga o Save", await save.isDisabled())
  await com.fill("25")
  await save.click()
  await page.waitForTimeout(300)
  log("comissão 25 salva", (await com.inputValue()) === "25")
  await com.fill("20"); await save.click()
  // Offers
  await page.getByRole("tab", { name: /Deals/ }).click()
  await page.getByRole("button", { name: "Add from catalogue" }).first().click()
  log("catálogo mostra a comissão", (await page.getByText(/12% of the fee/).count()) >= 1)
  await page.keyboard.press("Control+k")
  await page.waitForTimeout(300)
  log("catálogo sem dica ⌘K", (await page.getByRole("dialog").getByText("⌘K").count()) === 0)
  await page.keyboard.press("Escape")
  await page.waitForTimeout(300)
  // editar oferta do catálogo: só os tiers
  await page.keyboard.press("Escape")
  await page.waitForTimeout(300)
  await page.getByRole("button", { name: /Edit Tradeify/ }).click()
  const dlg = page.getByRole("dialog")
  log("oferta do catálogo: nome, deal e código travados", (await dlg.locator("input[placeholder='Tradeify']").isDisabled()) && (await dlg.locator("input[placeholder='20% off the first month']").isDisabled()))
  await page.keyboard.press("Escape")
  await page.waitForTimeout(300)
  // novo link: limites, duplicado, falha, acerto
  await page.getByRole("button", { name: "Add my own link" }).first().click()
  const add = dlg.getByRole("button", { name: "Add", exact: true })
  await dlg.locator("input[placeholder='Tradeify']").fill("x".repeat(80))
  log("nome limitado a 40", (await dlg.locator("input[placeholder='Tradeify']").inputValue()).length === 40)
  await dlg.locator("input[placeholder='Tradeify']").fill("My broker")
  await dlg.locator("input[placeholder='20% off the first month']").fill("10% off")
  await dlg.locator("input[placeholder='https://']").fill("https://acme.io")
  log("nome repetido: erro e Add desligado", (await dlg.getByText("already have a deal").count()) === 1 && (await add.isDisabled()))
  await dlg.locator("input[placeholder='Tradeify']").fill("Acme")
  await dlg.locator("input[placeholder='MARCO20']").fill("ac me-20!")
  log("código só com letras, números, - e _", (await dlg.locator("input[placeholder='MARCO20']").inputValue()) === "ACME-20")
  await dlg.locator("input[placeholder='https://']").fill("https://acme.io/fail")
  await add.click()
  log("falha ao salvar: aviso e modal continua aberto", (await dlg.getByText(/Couldn't save/).count()) === 1)
  await dlg.locator("input[placeholder='https://']").fill("https://acme.io")
  log("corrigir o link limpa o aviso", (await dlg.getByText(/Couldn't save/).count()) === 0)
  await add.click()
  await page.waitForTimeout(400)
  log("acerto: Acme entra na lista", (await page.getByRole("button", { name: /Edit Acme/ }).count()) === 1)
  // remover e Undo mantém a posição
  const order = async () => (await page.getByRole("button", { name: /^Edit / }).allInnerTexts()).map((t) => t.trim())
  const before = await order()
  await page.getByRole("button", { name: /Edit Tradeify/ }).click()
  await dlg.getByRole("button", { name: "Remove" }).click()
  await page.getByRole("button", { name: "Undo" }).click()
  await page.waitForTimeout(400)
  log("Undo devolve a oferta no mesmo lugar", JSON.stringify(await order()) === JSON.stringify(before))
  log("sem erros de página", errs.length === 0, errs.join(";"))
  await ctx.close()
}

// Aluno: widget da Home sem oferta bloqueada; página bloqueia; link ?ref= aceito no checkout
{
  const { ctx, page, errs } = await fresh()
  await page.goto(`${BASE}/c/northline/partners?tier=core`, { waitUntil: "networkidle" })
  await page.waitForTimeout(600)
  log("aluno Core: página com cadeado ou sem erro", errs.length === 0)
  await page.goto(`${BASE}/c/northline?tier=core`, { waitUntil: "networkidle" })
  await page.waitForTimeout(800)
  const hrefs = await page.locator("a[href*='example.com/northline-broker']").count()
  log("Home do tier Core não linka a oferta do tier mais alto", hrefs === 0)
  await ctx.close()
}

// O link de indicação do aluno de exemplo (?ref=alexm) é aceito no checkout
{
  const { ctx, page } = await fresh()
  await page.goto(`${BASE}/site/northline/checkout?tier=core&ref=alexm`, { waitUntil: "networkidle" })
  await page.waitForTimeout(700)
  log("checkout com ?ref=alexm: Invited by Alex", (await page.getByText(/Invited by Alex/).count()) >= 1 && (await page.getByText("This code doesn't exist").count()) === 0)
  await ctx.close()
}

// Busca sem resultado e oferta desligada (admin)
{
  const { ctx, page, errs } = await fresh()
  await admin(page)
  await page.getByRole("button", { name: "Add from catalogue" }).first().click()
  await page.getByRole("dialog").getByPlaceholder("Search partners").fill("zzzz")
  log("catálogo sem resultado: aviso", (await page.getByText(/No partner matches/).count()) === 1)
  await page.keyboard.press("Escape")
  await page.waitForTimeout(300)
  const sw = page.getByRole("switch", { name: "My broker on" })
  await sw.click()
  await page.waitForTimeout(300)
  log("oferta desligada fica desligada", (await sw.getAttribute("aria-checked")) === "false")
  await sw.click()
  log("sem erros de página (extra)", errs.length === 0, errs.join(";"))
  await ctx.close()
}

// Aluno: "Paid tiers" esconde o link do grátis e convida ao upgrade; tier pago vê o link
{
  const { ctx, page } = await fresh()
  await page.addInitScript(() => localStorage.setItem("proto:kairo:affiliate", JSON.stringify({ on: true, commission: 20, cookieDays: 60, payout: "with-platform", share: "paid" })))
  await page.goto(`${BASE}/c/kairo/partners?tier=free`, { waitUntil: "networkidle" })
  await page.waitForTimeout(700)
  log("aluno grátis: sem link, com convite", (await page.getByText("Sharing a link is part of the paid tiers").count()) === 1 && (await page.locator("code").count()) === 0)
  await page.getByRole("button", { name: /Upgrade to get your link/ }).click()
  await page.waitForTimeout(400)
  log("convite abre o diálogo de upgrade", (await page.getByRole("dialog").getByText(/Upgrade to/).count()) >= 1)
  await page.keyboard.press("Escape")
  await page.goto(`${BASE}/c/kairo/partners?tier=core`, { waitUntil: "networkidle" })
  await page.waitForTimeout(700)
  log("aluno pago: vê o link", (await page.locator("code").count()) === 1)
  await ctx.close()
}

// Módulo desligado: o endereço direto não abre a página
{
  const { ctx, page } = await fresh()
  await page.goto(`${BASE}/c/sophia/partners`, { waitUntil: "networkidle" })
  await page.waitForTimeout(700)
  log("Partners desligado: endereço direto sem a página", (await page.getByText(/Deals from partners/).count()) === 0 && (await page.getByText("Your affiliate link").count()) === 0)
  await ctx.close()
}
// P-2, P-5, P-11, P-13: Undo do programa, link sem https, "Added" no catálogo, lista vazia (Admin)
{
  const { ctx, page } = await fresh()
  await admin(page)
  await page.getByRole("tab", { name: /Affiliate programme/ }).click()
  await page.getByRole("switch", { name: "Students bring students" }).click()
  await page.getByText("The programme is off").waitFor()
  await page.getByRole("button", { name: "Undo" }).first().click()
  await page.waitForTimeout(400)
  log("P-2 Undo volta a ligar o programa", (await page.getByText("The programme is off").count()) === 0)
  await page.getByRole("tab", { name: /Deals/ }).click()
  await page.getByRole("button", { name: "Add from catalogue" }).first().click()
  const dlg = page.getByRole("dialog")
  log("P-11 catálogo: oferta já adicionada tem a tag Added", (await dlg.getByText("Added", { exact: true }).count()) >= 1)
  await page.keyboard.press("Escape")
  await page.waitForTimeout(300)
  await page.getByRole("button", { name: "Add my own link" }).first().click()
  await dlg.locator("input[placeholder='Tradeify']").fill("No scheme broker")
  await dlg.locator("input[placeholder='20% off the first month']").fill("10% off")
  await dlg.locator("input[placeholder='https://']").fill("acme.io")
  await page.waitForTimeout(300)
  log("P-5 link sem https: erro e Add desligado", (await dlg.getByText("Use a full link, starting with https://").count()) === 1 && (await dlg.getByRole("button", { name: "Add", exact: true }).isDisabled()))
  await ctx.close()
}
{
  const { ctx, page } = await fresh()
  await page.addInitScript(() => localStorage.setItem("proto:northline:partners", "[]"))
  await admin(page)
  log("P-13 lista vazia: No deals yet com dois botões", (await page.getByText("No deals yet").count()) === 1 && (await page.getByRole("button", { name: "Add from catalogue" }).count()) >= 1 && (await page.getByRole("button", { name: "Add my own link" }).count()) >= 1)
  await ctx.close()
}
// P-15, P-18: aluno sem ofertas e com o programa desligado
{
  const { ctx, page } = await fresh()
  await page.addInitScript(() => { localStorage.setItem("proto:kairo:partners", "[]"); localStorage.setItem("proto:kairo:affiliate", JSON.stringify({ on: false, commission: 20, cookieDays: 60, payout: "with-platform", share: "everyone" })) })
  await page.goto(`${BASE}/c/kairo/partners?tier=core`, { waitUntil: "networkidle" })
  await page.waitForTimeout(700)
  log("P-15 aluno sem ofertas: No deals yet", (await page.getByText("No deals yet").count()) === 1)
  log("P-18 programa desligado: sem o cartão do link", (await page.getByText("Your affiliate link").count()) === 0 && (await page.locator("code").count()) === 0)
  await ctx.close()
}
console.log(out.join("\n"))
await browser.close()
process.exit(out.some((l) => l.startsWith("FAIL")) ? 1 : 0)
