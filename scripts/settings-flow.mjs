// Settings: Tax salva, Team (dono só em outra plataforma, duplicado, limite, Remove com confirmação) e Legal (textos de exemplo, Imprint salvo no site).
// Rodar com o servidor em localhost:3000: CHROME_PATH="<Chrome for Testing>" node scripts/settings-flow.mjs [largura]
import { createRequire } from "node:module"
const require = createRequire(import.meta.url)
const { chromium } = require("playwright-core")
const res = []
const ok = (n, c, x = "") => res.push((c ? "OK   " : "FAIL ") + n + " " + x)
const BASE = "http://localhost:3000"
const width = Number(process.argv[2] || 1440)
;(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined })
  const ctx = await b.newContext({ viewport: { width, height: 900 } })
  const p = await ctx.newPage()
  const errs = []
  p.on("pageerror", (e) => errs.push(e.message))
  const go = async (u) => { await p.goto(BASE + u, { waitUntil: "domcontentloaded" }); await p.waitForTimeout(2500) }
  // SET-T1
  await go("/admin/kairo/settings?tab=tax")
  const vat = p.getByLabel("VAT number")
  await vat.fill("DE 999 000 111"); await p.waitForTimeout(300)
  await p.reload({ waitUntil: "domcontentloaded" }); await p.waitForTimeout(2500)
  ok("SET-T1 VAT sobrevive ao recarregar", (await p.getByLabel("VAT number").inputValue()) === "DE 999 000 111")
  // SET-M1
  await go("/admin/northline/settings?tab=team")
  ok("SET-M1 Northline sem a equipe do Kairo", (await p.getByText("kairo@kairofx.trading").count()) === 0)
  // SET-M2..M6 (Kairo, 4 pessoas)
  await go("/admin/kairo/settings?tab=team")
  const open = async () => { await p.getByRole("button", { name: /Invite to the team/ }).first().click(); await p.waitForTimeout(300) }
  await open()
  // Só as linhas da tabela: o toast "Invite sent to …" repete o e-mail.
  const rows = () => p.locator("tbody tr", { hasText: "novo@gmail.com" }).count()
  const send = p.getByRole("button", { name: "Send invite" })
  await p.getByLabel("E-mail").fill("nao-e-email"); ok("SET-M2 inválido desabilita", await send.isDisabled())
  await p.getByLabel("E-mail").fill("ana@kairofx.trading"); ok("SET-M3 duplicado: erro + desabilitado", (await p.getByText("already on the team").count()) > 0 && (await send.isDisabled()))
  await p.getByLabel("E-mail").fill("novo@gmail.com"); ok("SET-M5 válido habilita", await send.isEnabled())
  await send.click(); await p.waitForTimeout(400)
  ok("SET-M5 linha Invited", (await rows()) === 1)
  await open(); await p.getByLabel("E-mail").fill("outro@gmail.com")
  ok("SET-M4 equipe cheia: erro + desabilitado", (await p.getByText("room for 5 people").count()) > 0 && (await send.isDisabled()))
  await p.keyboard.press("Escape"); await p.waitForTimeout(300)
  await p.getByRole("button", { name: "Options for Novo" }).click()
  await p.getByRole("menuitem", { name: "Remove" }).click(); await p.waitForTimeout(300)
  await p.getByRole("button", { name: "Cancel" }).last().click(); await p.waitForTimeout(300)
  ok("SET-M6 Cancel mantém", (await rows()) === 1)
  await p.getByRole("button", { name: "Options for Novo" }).click()
  await p.getByRole("menuitem", { name: "Remove" }).click(); await p.waitForTimeout(300)
  await p.getByRole("dialog").getByRole("button", { name: "Remove" }).click(); await p.waitForTimeout(400)
  ok("SET-M6 Remove tira a linha", (await rows()) === 0)
  // SET-L3: sem nada salvo, o site e o drawer mostram o mesmo texto
  const shows = async (t) => (await p.getByText(t).count()) > 0
  const edit = async (name) => { await p.locator("tbody tr", { hasText: name }).getByRole("button", { name: "Edit" }).click(); await p.waitForTimeout(500) }
  const sitePrivacy = "Kairo FX runs this platform."
  await go("/site/kairo/legal/privacy")
  const publicText = await p.getByText(sitePrivacy).innerText().catch(() => "")
  await go("/site/kairo/legal/imprint")
  ok("SET-L3 Imprint de exemplo no site", (await shows("Kairo FX GmbH")) && (await shows("Bahnhofstrasse 1, 8001 Zürich")) && (await shows("hello@kairo.example")) && !(await shows("Commercial register")) && (await shows("Last updated 1 October 2025")))
  await go("/admin/kairo/settings?tab=legal")
  ok("SET-L3 coluna Updated diz 1 Oct", (await p.locator("tbody tr", { hasText: "1 Oct" }).count()) === 4)
  await edit("Privacy policy")
  ok("SET-L3 Privacy: drawer igual ao site", !!publicText && (await p.getByRole("dialog").locator("textarea").inputValue()) === publicText)
  await p.keyboard.press("Escape"); await p.waitForTimeout(400)
  // SET-L2: exemplo preenchido, Save só depois de uma mudança
  await edit("Imprint")
  const box = p.locator("[data-tour=legal-imprint]")
  const save = p.getByRole("dialog").getByRole("button", { name: "Save" })
  ok("SET-L2 exemplo completo", (await box.locator("input").first().inputValue()) === "Kairo FX GmbH" && (await box.locator("textarea").inputValue()).startsWith("Bahnhofstrasse 1, 8001 Zürich") && (await box.locator("input[type=email]").inputValue()) === "hello@kairo.example")
  ok("SET-L2 sem mudança: Save desabilitado", await save.isDisabled())
  // SET-L1: salvar e ver no site
  await box.locator("textarea").fill("Seestrasse 20, 8002 Zürich")
  await box.locator("input[type=email]").fill("legal@kairofx.trading")
  await box.getByLabel(/VAT ID/).fill("CHE-999.888.777")
  ok("SET-L2 com mudança: Save habilitado", await save.isEnabled())
  await save.click(); await p.waitForTimeout(500)
  await go("/site/kairo/legal/imprint")
  ok("SET-L1 Imprint salvo no site", (await shows("Kairo FX GmbH")) && (await shows("Seestrasse 20, 8002 Zürich")) && (await shows("legal@kairofx.trading")) && (await shows("VAT ID: CHE-999.888.777")) && !(await shows("hello@kairo.example")))
  ok("SET-L1 Last updated muda", await shows("Last updated 12 November 2025"))
  await go("/site/kairo/legal/terms")
  ok("SET-L1 outras páginas mantêm a data", await shows("Last updated 1 October 2025"))
  ok("sem erro de página", errs.length === 0, errs.join("|"))
  console.log(res.join("\n")); await b.close()
  process.exit(res.some((r) => r.startsWith("FAIL")) ? 1 : 0)
})()
