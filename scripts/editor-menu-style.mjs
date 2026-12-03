// Editor · Menu e Style: cenarios simulados de erro e acerto (docs/editor-menu-style.md).
// CHROME_PATH="<Chrome for Testing>" [W=1440] node scripts/editor-menu-style.mjs   (servidor em localhost:3000; um tamanho por vez)
import { createRequire } from "node:module"
const require = createRequire("/Users/gustavorodolfo/Projetos/TradeHub/_worktrees/admin-v2/package.json")
const { chromium } = require("playwright-core")
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH })
const W = +(process.env.W ?? 1440)
const p = await (await b.newContext({ viewport: { width: W, height: 900 } })).newPage()
const errs = []; p.on("pageerror", (e) => errs.push(e.message.slice(0, 120)))
const ok = (n, v, x = "") => console.log(v ? "OK  " : "FAIL", n, x)
const ls = (k) => p.evaluate((k) => localStorage.getItem(k), k)
const draft = async () => JSON.parse((await ls("proto:draft:kairo")) ?? "{}")
const go = async (step) => {
  await p.goto(`http://localhost:3000/admin/kairo/design?step=${step}`); await p.waitForTimeout(6000)
  // De 768 a 1279 px o aviso volta a cada carregamento e o painel abre fechado: abre o editor e o painel do passo pelo trilho.
  if (W >= 768 && W < 1280) {
    await p.getByRole("button", { name: "Open the editor anyway" }).click(); await p.waitForTimeout(800)
    await p.getByRole("button", { name: step === "menu" ? "Menu" : "Style", exact: true }).click(); await p.waitForTimeout(800)
  }
}
await p.goto("http://localhost:3000/admin/kairo/design?step=brand"); await p.evaluate(() => localStorage.removeItem("proto:draft:kairo")); await p.waitForTimeout(500)

// Abaixo de 768 px o aviso so oferece Preview e Voltar; de 768 a 1279 abre o editor; 1280+ sem aviso.
if (W < 768) {
  ok("aviso: sem 'Open the editor anyway' abaixo de 768", (await p.getByRole("button", { name: "Open the editor anyway" }).isVisible()) === false)
  ok("aviso: Preview e Back to the admin visiveis", (await p.locator("[data-narrow-notice]").getByText("Preview my platform").isVisible()) && (await p.locator("[data-narrow-notice]").getByText("Back to the admin").isVisible()))
} else {
  if (W < 1280) { ok("aviso aparece abaixo de 1280", await p.getByRole("button", { name: "Open the editor anyway" }).isVisible()); await p.getByRole("button", { name: "Open the editor anyway" }).click(); await p.waitForTimeout(800) }
  // Em tela mais estreita o painel abre fechado: abre pelo trilho.
  if (!(await p.getByLabel("Platform name").isVisible())) { await p.getByRole("button", { name: "Style", exact: true }).click(); await p.waitForTimeout(800) }
  // Platform name: vazio nao grava; sair do campo vazio traz o nome de volta
  const name = p.getByLabel("Platform name"); const first = await name.inputValue()
  await name.fill(""); await p.waitForTimeout(400)
  ok("nome vazio nao entra no rascunho", !(await draft()).content?.name && (await draft()).content?.name !== "")
  await name.blur(); await p.waitForTimeout(300)
  ok("sair com nome vazio devolve o nome", (await name.inputValue()) === first)
  // Import: vazio, invalido, nada marcado, falha, acerto
  await p.getByText("Import from your website").click().catch(() => {})
  const site = p.getByLabel("Website"), imp = p.getByRole("button", { name: "Import", exact: true })
  ok("Import desabilitado sem endereco", await imp.isDisabled())
  await site.fill("  .  "); ok("'  .  ' e recusado", await imp.isDisabled())
  await site.fill("a.b"); ok("'a.b' e recusado", await imp.isDisabled())
  await site.fill("mysite.com")
  await p.getByRole("button", { name: "colours" }).click(); await p.getByRole("button", { name: "fonts" }).click()
  ok("nada marcado: Import desabilitado e dica", (await imp.isDisabled()) && (await p.getByText("Pick colours, fonts or both").count()) > 0)
  await p.getByRole("button", { name: "colours" }).click()
  await site.fill("unreachable.com"); await imp.click(); await p.waitForTimeout(1200)
  ok("erro: endereco inalcancavel mostra Try again", await p.getByRole("alert").filter({ hasText: "couldn't read" }).count() > 0 && (await p.getByRole("button", { name: "Try again" }).count()) > 0)
  await site.fill("mysite.com"); await imp.click(); await p.waitForTimeout(1200)
  ok("acerto: Import conclui", await p.getByText("Imported").count() > 0)
  // Logo: falha de envio e Try again
  await p.locator("input[type=file]").first().setInputFiles({ name: "logo-fail.png", mimeType: "image/png", buffer: Buffer.from("x") }); await p.waitForTimeout(500)
  ok("erro: logo 'fail' mostra 'Upload failed · connection lost'", await p.getByText("Upload failed · connection lost").count() > 0)
  ok("Try again aparece no logo", await p.getByRole("button", { name: "Try again" }).count() > 0)
  // Menu: nome vazio volta ao padrao
  await go("menu")
  const home = p.getByLabel("Name for Home"); await home.fill(""); await home.blur(); await p.waitForTimeout(400)
  ok("Home vazio volta ao padrao ao sair", (await home.inputValue()).trim().length > 0)
  // Busca no Menu
  const search = p.getByRole("searchbox").first()
  if (await search.count()) { await search.fill("log out"); await p.waitForTimeout(500); ok("busca do Menu acha 'log out'", await p.getByText("Log out").count() > 0) }
  // Tema: trocar mantem menu, espacamento e fundo
  await go("look")
  await p.evaluate(() => localStorage.removeItem("proto:draft:kairo")); await go("look")
  const before = await p.evaluate(() => document.querySelector("[data-design-ws]") ? 1 : 0)
  const radios = p.getByRole("radiogroup", { name: "Theme" }).getByRole("radio")
  if (before && (await radios.count()) > 1) {
    await radios.nth(1).click(); const dlg = p.getByRole("dialog").filter({ hasText: "Switch to" }); if (await dlg.count()) await dlg.getByRole("button", { name: /^Switch to/ }).click(); await p.waitForTimeout(600)
    const t = (await draft()).theme ?? {}
    ok("trocar de tema grava menu, espacamento e fundo atuais", !!t.nav && !!t.density && !!t.background)
  }
}
ok("sem erros de pagina", errs.length === 0, errs.join(" | "))
await b.close()
