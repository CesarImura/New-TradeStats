// Fundacao compartilhada (Fase 0, 25/11): abas com nome, linha clicavel por teclado, relogio unico, sem "Prototype" no produto,
// pagamentos iguais aos alertas, selecao com borda control/on no Editor e Import sem linhas cortadas. Servidor em localhost:3000:
// CHROME_PATH="<Chrome for Testing>" node scripts/shared-foundation.mjs
import { createRequire } from "node:module"
const require = createRequire(import.meta.url)
const { chromium } = require("playwright-core")
const BASE = process.env.BASE ?? "http://localhost:3000"
const WIDTHS = (process.env.WIDTHS ?? "390,768,1440,1920").split(",").map(Number)
const out = []
const ok = (name, pass, extra = "") => { const l = `${pass ? "OK  " : "FAIL"} ${name} ${extra}`; out.push(l); console.log(l) }
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH })
const open = async (w, h = 1000) => {
  const ctx = await b.newContext({ viewport: { width: w, height: h } })
  const p = await ctx.newPage()
  p.errs = []
  p.on("pageerror", (e) => p.errs.push(e.message.slice(0, 140)))
  return { ctx, p }
}
const go = async (p, path, wait = 4000) => { await p.goto(BASE + path, { timeout: 120000 }); await p.waitForTimeout(wait) }
const noX = (p) => p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)
const text = (p) => p.evaluate(() => document.body.innerText)

for (const w of WIDTHS) {
  const { ctx, p } = await open(w)
  await go(p, "/admin/kairo/sales?tab=transactions")
  const main = p.locator("main")
  for (const name of [/^All payments/, /^Instalments/, /^Failed 2$/, /^Disputed 1$/, /^Refunded 4$/]) ok(`[${w}] aba com nome ${name}`, (await p.getByRole("tab", { name }).count()) === 1)
  await p.getByRole("tab", { name: /^Failed/ }).click(); await p.waitForTimeout(600)
  const failed = await main.locator("tbody tr").allInnerTexts()
  ok(`[${w}] Failed = Priya e Tom`, failed.length === 2 && failed.join().includes("Priya Nair") && failed.join().includes("Tom Okafor") && failed.join().includes("€1,200"), String(failed.length))
  await p.getByRole("tab", { name: /^Disputed/ }).click(); await p.waitForTimeout(600)
  const disp = await main.locator("tbody tr").allInnerTexts()
  ok(`[${w}] Disputed = Jonas Weber €1,500`, disp.length === 1 && disp[0].includes("Jonas Weber") && disp[0].includes("€1,500"))
  await p.getByRole("tab", { name: /^All payments/ }).click(); await p.waitForTimeout(600)
  ok(`[${w}] Alex €49 Inner Circle retrying`, (await main.locator("tbody tr", { hasText: "Alex Moreau" }).innerText()).match(/Inner Circle[\s\S]*€49[\s\S]*Retrying/) !== null)
  ok(`[${w}] Transactions sem rolagem lateral nem erro`, (await noX(p)) && p.errs.length === 0, p.errs.join(";"))

  await go(p, "/admin/kairo/students?open=s1")
  const dlg = await p.getByRole("dialog").innerText()
  ok(`[${w}] perfil do Alex: Inner Circle, proxima tentativa hoje`, dlg.includes("Inner Circle") && dlg.includes("next retry tonight") && !dlg.includes("€129"))

  await go(p, "/c/kairo")
  ok(`[${w}] Home do aluno em 12/11`, /wednesday, 12 november/i.test(await text(p)) && !/12 october/i.test(await text(p)))

  for (const path of ["/", "/site/kairo/offer/gold-oh9h4v", "/site/kairo/offer/silver-mk4h9j", "/site/kairo/login", "/c/kairo", "/admin/kairo"]) {
    await go(p, path, 2500)
    const t = await p.evaluate(() => document.title + " " + document.body.innerText + " " + [...document.querySelectorAll("[aria-label],[title]")].map((e) => `${e.getAttribute("aria-label")} ${e.getAttribute("title")}`).join(" "))
    ok(`[${w}] sem "Prototype" em ${path}`, !/prototype/i.test(t) && (await noX(p)), (t.match(/.{30}prototype.{30}/i) ?? [""])[0])
  }
  await ctx.close()
}

// linha clicavel por teclado (Calendar › News)
{
  const { ctx, p } = await open(1440)
  await go(p, "/admin/kairo/calendar")
  await p.getByRole("tab", { name: /News/ }).click(); await p.waitForTimeout(800)
  const row = p.locator("main tbody tr[tabindex='0']").first()
  ok("News: linha recebe foco", (await row.count()) === 1)
  await row.focus(); await p.keyboard.press("Enter"); await p.waitForTimeout(800)
  ok("News: Enter abre o drawer", (await p.getByRole("dialog").count()) === 1)
  await go(p, "/admin/kairo/students")
  ok("Students: linha com botao no nome nao ganha segunda parada", (await p.locator("main tbody tr[tabindex]").count()) === 0)
  await ctx.close()
}

// Import: nenhuma linha cortada em janela baixa
for (const [w, h] of [[320, 700], [390, 700], [1440, 600]]) {
  const { ctx, p } = await open(w, h)
  await go(p, "/admin/kairo/students")
  await p.getByRole("button", { name: /Import or invite/ }).first().click(); await p.waitForTimeout(700)
  await p.getByRole("dialog").locator("input[type=file]").setInputFiles({ name: "students.csv", mimeType: "text/csv", buffer: Buffer.from("name,email\nA,a@b.co\n") }); await p.waitForTimeout(600)
  await p.getByRole("dialog").getByRole("button", { name: /Continue|Next/ }).click().catch(() => {}); await p.waitForTimeout(700)
  const clip = await p.getByRole("dialog").locator("[data-slot=admin-table]").evaluate((e) => e.scrollHeight - e.clientHeight).catch(() => -1)
  ok(`[${w}x${h}] tabela do Import inteira`, clip >= 0 && clip <= 1, `cortado ${clip}px`)
  await ctx.close()
}

// Editor: escolha selecionada com borda control/on e sem preenchimento laranja
for (const w of [1440, 1920]) {
  const { ctx, p } = await open(w)
  await go(p, "/admin/kairo/design?step=menu", 7000)
  const s = await p.evaluate(() => {
    const probe = document.createElement("i"); probe.style.color = "var(--admin-color-control-on)"; (document.querySelector("[data-design-ws]") ?? document.body).append(probe)
    const on = getComputedStyle(probe).color; probe.remove()
    const el = [...document.querySelectorAll("[aria-checked=true],[aria-pressed=true]")].filter((e) => e.className.includes("control-on"))
    return { on, n: el.length, edges: el.map((e) => getComputedStyle(e).borderTopColor), fills: el.map((e) => getComputedStyle(e).backgroundColor) }
  })
  ok(`[${w}] Editor: selecionado com borda control/on`, s.n > 0 && s.edges.every((c) => c === s.on) && !s.fills.join().includes("207, 69, 0"), JSON.stringify(s))
  ok(`[${w}] Editor sem erro`, p.errs.length === 0, p.errs.join(";"))
  await ctx.close()
}
await b.close()
const bad = out.filter((l) => l.startsWith("FAIL"))
console.log(`\n${out.length - bad.length}/${out.length} OK`)
process.exit(bad.length ? 1 : 0)
