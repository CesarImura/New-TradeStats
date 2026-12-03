// Editor: Restore guarda o rascunho, link de agendamento so apos Publish, clique no preview so seleciona.
// CHROME_PATH="<Chrome for Testing>" node scripts/editor-flows.mjs   (servidor em localhost:3000)
import { createRequire } from "node:module"
const require = createRequire("/Users/gustavorodolfo/Projetos/TradeHub/_worktrees/admin-v2/package.json")
const { chromium } = require("playwright-core")
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH })
const W = +(process.env.W ?? 1440)
const p = await (await b.newContext({ viewport: { width: W, height: 900 } })).newPage()
// Abaixo de 1280 px o editor abre com o aviso de tela estreita, a cada carregamento.
const reload = async () => {
  await p.reload(); await p.waitForTimeout(7000)
  if (W < 1280) await p.getByRole("button", { name: "Open the editor anyway" }).click()
}
// O Undo do aviso (toast), nao o da barra do topo.
const toastUndo = () => p.locator("[data-sonner-toast]").getByRole("button", { name: "Undo" }).first()
const errs = []; p.on("pageerror", (e) => errs.push(e.message.slice(0, 120)))
const ok = (n, v, x = "") => console.log(v ? "OK  " : "FAIL", n, x)
const ls = (k) => p.evaluate((k) => localStorage.getItem(k), k)
const URL = "http://localhost:3000/admin/kairo/design?step=join&screen=subscribe"
await p.goto(URL)
await p.evaluate(() => ["proto:kairo:booking", "proto:kairo:booking-draft"].forEach((k) => localStorage.removeItem(k)))
// Abaixo de 768 px o aviso nao oferece "Open the editor anyway" (os paineis de 336 px nao cabem): so o aviso, Preview e Back valem.
if (W < 768) {
  await p.reload(); await p.waitForTimeout(7000)
  const notice = p.locator("[data-narrow-notice]")
  ok("celular: aviso sem 'Open the editor anyway'", (await notice.isVisible()) && !(await notice.getByRole("button", { name: "Open the editor anyway" }).isVisible()))
  ok("celular: Preview e Back to the admin visiveis", (await notice.getByText("Preview my platform").isVisible()) && (await notice.getByText("Back to the admin").isVisible()))
  console.log("NOTE o editor nao abre abaixo de 768 px: Booking link, Publish e Undo so se testam de 768 em diante")
  await b.close(); process.exit(errs.length ? 1 : 0)
}
await reload()

// 1. Booking link: pending until Publish
const inp = p.getByLabel("Booking link"), pub = p.getByRole("button", { name: "Publish", exact: true })
await inp.fill("https://calendly.com/k/intro"); await p.waitForTimeout(500)
ok("link pendente, nada ao vivo", (await ls("proto:kairo:booking")) === null && (await ls("proto:kairo:booking-draft")) !== null)
ok("Publish habilitado so com o link pendente", await pub.isEnabled())
await inp.fill("calendly.com/x"); await p.waitForTimeout(400)
ok("erro: link sem https mostra aviso", await p.getByRole("alert").filter({ hasText: "https://" }).count() > 0)
await pub.click(); await p.waitForTimeout(600)
ok("erro: Publish nao publica link invalido", (await ls("proto:kairo:booking")) === null && (await ls("proto:kairo:booking-draft")) !== null)
await inp.fill("https://calendly.com/k/intro"); await pub.click(); await p.waitForTimeout(800)
ok("acerto: Publish poe o link ao vivo", (await ls("proto:kairo:booking")) === JSON.stringify("https://calendly.com/k/intro") && (await ls("proto:kairo:booking-draft")) === null)
await inp.fill("https://x.io/a"); await p.waitForTimeout(400)
await p.getByRole("button", { name: /more/i }).first().click(); await p.getByRole("menuitem", { name: /Discard changes/ }).click(); await p.waitForTimeout(500)
ok("Discard descarta o link pendente", (await ls("proto:kairo:booking-draft")) === null)
await toastUndo().click(); await p.waitForTimeout(500)
ok("Undo do Discard traz o link de volta", (await ls("proto:kairo:booking-draft")) === JSON.stringify("https://x.io/a"))

// 2. Restore keeps the draft
await p.evaluate(() => {
  localStorage.setItem("proto:draft:kairo", JSON.stringify({ theme: {}, content: { wording: { x: "MY DRAFT" } } }))
  localStorage.setItem("proto:history:kairo", JSON.stringify([{ at: new Date().toISOString(), label: "Published 12 Nov", snapshot: { theme: {}, content: { wording: { x: "OLD" } } } }]))
})
await reload()
await p.getByRole("button", { name: /more/i }).first().click(); await p.getByRole("menuitem", { name: /Earlier versions/ }).click()
await p.getByRole("button", { name: "Restore" }).click(); await p.waitForTimeout(500)
ok("Restore abre a versao como rascunho", (await ls("proto:draft:kairo")).includes("OLD"))
ok("aviso diz que o rascunho anterior foi guardado", await p.getByText("Your earlier draft is kept").count() > 0)
await toastUndo().click(); await p.waitForTimeout(500)
ok("Undo devolve o rascunho antigo", (await ls("proto:draft:kairo")).includes("MY DRAFT"))
await p.getByRole("button", { name: "Restore" }).click().catch(() => {})
// 3. Preview: a click only selects
if (W <= 390) console.log("SKIP preview (sem iframe em tela estreita)")
else {
  const fr = p.frames().find((f) => f !== p.mainFrame())
  const before = fr.url()
  await fr.locator("a[href]").first().click({ force: true }).catch(() => {}); await p.waitForTimeout(800)
  ok("clique em link no preview nao navega", fr.url() === before)
}
ok("sem erros", errs.length === 0, errs.join(";"))
await p.evaluate(() => ["proto:kairo:booking", "proto:kairo:booking-draft", "proto:draft:kairo", "proto:history:kairo"].forEach((k) => localStorage.removeItem(k)))
await b.close()
