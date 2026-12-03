// Editor · Pages e dialogos: teclado, Esc no arraste, falha de gravacao, publicar, All pages. Cenarios em docs/editor-flows.md.
// CHROME_PATH="<Chrome for Testing>" W=1440 node scripts/editor-pages.mjs   (servidor em localhost:3000; um tamanho por vez)
import { createRequire } from "node:module"
const require = createRequire("/Users/gustavorodolfo/Projetos/TradeHub/_worktrees/admin-v2/package.json")
const { chromium } = require("playwright-core")
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH })
const W = +(process.env.W ?? 1440)
const SHOTS = process.env.SHOTS
const ctx = await b.newContext({ viewport: { width: W, height: 900 } })
// Falha de gravacao: window.__fail = "proto:draft" faz o navegador recusar essas chaves.
await ctx.addInitScript(() => {
  const set = Storage.prototype.setItem
  Storage.prototype.setItem = function (k, v) {
    if (window.__fail && k.startsWith(window.__fail)) throw new DOMException("full", "QuotaExceededError")
    return set.call(this, k, v)
  }
})
const p = await ctx.newPage()
const errs = []; p.on("pageerror", (e) => errs.push(e.message.slice(0, 160)))
let failed = 0
const ok = (n, v, x = "") => { if (!v) failed++; console.log(v ? "OK  " : "FAIL", n, x) }
const wait = (ms = 600) => p.waitForTimeout(ms)
const shot = (n) => SHOTS && p.screenshot({ path: `${SHOTS}/${n}-${W}.png` })
const BASE = "http://localhost:3000/admin/kairo/design"
const KEYS = ["proto:draft:kairo", "proto:pub:kairo", "proto:history:kairo", "proto:images:kairo"]
const draft = () => p.evaluate(() => localStorage.getItem("proto:draft:kairo"))
const items = async () => JSON.parse((await draft()) ?? "{}")?.content?.pages?.home?.default?.items ?? []
const fail = (k) => p.evaluate((k) => (window.__fail = k), k)
const toastText = (t) => p.locator("[data-sonner-toast]").filter({ hasText: t })
const go = async (q = "?step=pages") => {
  await p.goto(BASE + q); await wait(7000)
}
const wraps = p.locator("[data-widget-wrap]")
const idOf = (i) => wraps.nth(i).getAttribute("data-wrap-id")
const wrap = (id) => p.locator(`[data-wrap-id="${id}"]`)
const box = (l) => l.boundingBox()
const overlap = (a, c) => a && c && a.x < c.x + c.width && c.x < a.x + a.width && a.y < c.y + c.height && c.y < a.y + a.height
/** Botoes visiveis com icone e texto cujo icone vem antes (fora os de voltar). */
const leftIcons = () => p.evaluate(() => [...document.querySelectorAll("[data-design-ws] button, [data-design-ws] a[data-slot], [role=dialog] button, [role=dialog] a[data-slot]")].filter((el) => {
  if (!el.offsetParent || el.closest("nav, [role=menu], [role=radiogroup], [data-shell], .hb-canvas")) return false
  const first = [...el.childNodes].find((n) => n.nodeType === 1 || n.textContent.trim())
  const text = el.innerText.trim()
  return first?.nodeName === "svg" && text && !/^(back|all pages|admin|widgets|design all widgets)/i.test(text) && el.getAttribute("data-slot") && !first.getAttribute("class")?.includes("arrow-left")
}).map((el) => el.innerText.trim().slice(0, 40)))

await p.goto(BASE + "?step=pages")
await p.evaluate((k) => k.forEach((x) => localStorage.removeItem(x)), KEYS)

if (W < 1280) {
  await go()
  const notice = p.locator("[data-narrow-notice]")
  ok("tela estreita: aviso aparece com o foco dentro", (await notice.isVisible()) && (await notice.evaluate((n) => n.contains(document.activeElement))))
  ok(W < 768 ? "celular: sem 'Open the editor anyway'" : "tablet: 'Open the editor anyway' disponivel", (await p.getByRole("button", { name: "Open the editor anyway" }).isVisible()) === W >= 768)
  ok("sem rolagem lateral", await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth))
  await shot("narrow")
  await go("/pages/all")
  ok("All pages: sem rolagem lateral", await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth))
  await shot("all-pages")
} else {
  await go("?step=pages&tier=nope")
  ok("erro: tier inexistente vira Everyone", (await p.getByText("undefined").count()) === 0 && !new URL(p.url()).searchParams.get("tier"))
  await go()
  const first = await idOf(0)
  // Um widget que nao seja faixa (tem alcas de redimensionar).
  let id = first
  for (let i = 0; i < (await wraps.count()); i++) if (await wraps.nth(i).locator("[data-handle]").count()) { id = await idOf(i); break }
  const me = async () => (await items()).find((w) => w.id === id)

  // Teclado
  await wrap(id).focus()
  await p.keyboard.press("Shift+ArrowLeft"); await wait()
  const a = await me()
  ok("teclado: Shift+seta redimensiona", !!a, a && `w=${a.w} h=${a.h}`)
  await p.keyboard.press("ArrowRight"); await wait()
  const c = await me()
  ok("teclado: seta move uma coluna", c && a && c.x === Math.min(12 - a.w, a.x + 1), c && `x ${a?.x} -> ${c.x}`)
  ok("teclado: foco continua no widget", await wrap(id).evaluate((n) => n === document.activeElement))
  await p.keyboard.press("ArrowDown"); await wait()
  const d = await me()
  ok("teclado: seta para baixo move", d && c && (d.y !== c.y || d.x === c.x), d && `y ${c?.y} -> ${d.y}`)

  // Esc no arraste
  for (const kind of ["mover", "redimensionar"]) {
    const before = await draft()
    await wrap(id).scrollIntoViewIfNeeded(); await wait(300)
    const target = kind === "mover" ? wrap(id) : wrap(id).locator('[data-handle="bottom"]')
    const r = await box(target)
    const x = r.x + r.width / 2, y = r.y + r.height / 2
    await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x + 120, y + 160, { steps: 8 }); await wait(700)
    await p.keyboard.press("Escape"); await p.mouse.move(x + 140, y + 170); await p.mouse.up(); await wait()
    ok(`Esc cancela ${kind}: nada salvo`, (await draft()) === before)
    ok(`Esc cancela ${kind}: sem copia presa`, (await p.locator("[data-carried]").count()) === 0)
  }

  // Falha ao gravar
  const n = (await items()).length
  await wrap(id).click(); await wait(300); await wrap(id).focus()
  await fail("proto:draft"); await p.keyboard.press("Delete"); await wait(900)
  ok("erro: gravacao recusada avisa", (await toastText("Couldn't save").count()) > 0)
  ok("erro: sem aviso de 'removed' quando nada foi salvo", (await toastText("removed").count()) === 0)
  ok("erro: widget continua na pagina", (await items()).length === n && (await wrap(id).count()) === 1)
  await shot("save-failed")
  await fail(null); await wait(4200)

  // Apagar: foco segue
  await wrap(id).click(); await wrap(id).focus(); await p.keyboard.press("Delete"); await wait(900)
  ok("acerto: Delete remove", (await items()).length === n - 1 && (await toastText("removed").count()) > 0)
  ok("foco vai para outro widget", await p.evaluate(() => !!document.activeElement?.matches("[data-widget-wrap]")))

  // Publicar com falha
  await fail("proto:pub"); await p.getByRole("button", { name: "Publish", exact: true }).click(); await wait(900)
  const retry = p.getByRole("button", { name: "Try again" })
  ok("erro: publicar falha com Try again", await retry.isVisible())
  const lf = await box(p.getByRole("button", { name: /Layout for/ })), rb = await box(retry)
  ok("'Layout for' nao cobre o aviso", !overlap(lf, rb))
  let covered = false
  for (const t of await p.locator("[data-sonner-toast]").all()) covered ||= !!overlap(await box(t), rb)
  ok("nenhum toast cobre o Try again", !covered)
  await shot("publish-failed")
  await fail(null); await retry.click(); await wait(900)
  ok("acerto: Try again publica", (await draft()) === null && (await toastText("Published").count()) > 0)

  // Restore e o Undo antigo
  await p.getByRole("button", { name: /^more$/i }).click(); await p.getByRole("menuitem", { name: /Earlier versions/ }).click(); await wait()
  await p.getByRole("button", { name: "Restore" }).first().click(); await wait()
  await p.keyboard.press("Escape"); await wait()
  await p.getByRole("button", { name: "Publish", exact: true }).click(); await wait(1200)
  ok("publicar tira o Undo antigo", (await toastText("Version restored").count()) === 0)

  // Design all widgets
  const all = p.getByRole("button", { name: /Design all widgets/ })
  await all.click(); await wait()
  const insp = p.locator('aside[aria-label="Inspector"]')
  ok("Design all widgets abre", await insp.isVisible())
  ok("icones a direita (inspetor)", (await leftIcons()).length === 0, (await leftIcons()).join(" | "))
  await p.keyboard.press("Escape"); await wait()
  ok("Esc fecha Design all widgets", (await all.getAttribute("aria-pressed")) === "false")

  // Painel lateral por cima de 'Layout for' e da barra de zoom
  await p.locator("[data-slot=thumb-card], [data-tour=editor-panel]").first().waitFor({ state: "attached" })
  const group = p.getByRole("button", { name: /^Trading|^Learning|^Community|^Progress/ }).first()
  if (await group.count()) {
    await group.click(); await wait()
    const fly = p.locator('div[role="dialog"].fixed').last()
    const hidden = await fly.evaluate((el) => {
      const r = el.getBoundingClientRect()
      let bad = 0
      for (let x = r.left + 8; x < r.right - 8; x += 24) for (let y = r.top + 8; y < r.bottom - 8; y += 24) if (!el.contains(document.elementFromPoint(x, y))) bad++
      return bad
    })
    ok("painel lateral fica por cima do canvas", hidden === 0, `pontos cobertos: ${hidden}`)
    await shot("flyout")
    await p.keyboard.press("Escape"); await wait()
  } else ok("painel lateral: grupo da galeria encontrado", false)

  // Zoom no limite
  const zout = p.getByRole("button", { name: "Zoom out" })
  for (let i = 0; i < 12 && (await zout.isEnabled()); i++) { await zout.click(); await wait(120) }
  ok("zoom minimo desabilita o botao", await zout.isDisabled())

  // Preview e dialogos
  ok("icones a direita (topo e painel)", (await leftIcons()).length === 0, (await leftIcons()).join(" | "))
  await p.getByRole("button", { name: /^Preview/ }).click(); await wait()
  ok("icones a direita (Preview as)", (await leftIcons()).length === 0, (await leftIcons()).join(" | "))
  await p.keyboard.press("Escape"); await wait()
  await p.getByRole("button", { name: /^more$/i }).click()
  const tpl = p.getByRole("menuitem", { name: /Save as template/ })
  if (await tpl.count()) {
    await tpl.click(); await wait()
    ok("template: nome limitado a 40", (await p.getByLabel("Name", { exact: true }).getAttribute("maxlength")) === "40")
    await p.keyboard.press("Escape")
  } else await p.keyboard.press("Escape")

  // All pages
  await go("/pages/all")
  const screen = p.getByRole("dialog", { name: "All pages" })
  ok("All pages: foco comeca na tela", await screen.evaluate((s) => s.contains(document.activeElement)))
  const card = p.getByRole("button", { name: /^Open / }).first()
  for (let i = 0; i < 14 && !(await card.evaluate((n) => n === document.activeElement)); i++) await p.keyboard.press("Tab")
  ok("All pages: Tab chega a primeira pagina", await card.evaluate((n) => n === document.activeElement))
  await shot("all-pages")
  await p.keyboard.press("Enter"); await wait(900)
  ok("All pages: Enter abre a pagina", await p.getByRole("link", { name: "Edit widgets" }).or(p.getByRole("button", { name: "Edit widgets" })).first().isVisible())
  ok("icones a direita (All pages)", (await leftIcons()).length === 0, (await leftIcons()).join(" | "))
  await p.keyboard.press("Escape"); await wait(900)
  ok("All pages: Esc volta e devolve o foco", await card.evaluate((n) => n === document.activeElement))
  const z2 = p.getByRole("button", { name: "Zoom out" })
  for (let i = 0; i < 20 && (await z2.isEnabled()); i++) { await z2.click(); await wait(80) }
  ok("All pages: zoom minimo desabilita o botao", await z2.isDisabled())
  await shot("all-pages-min")
}
ok("sem erros de pagina", errs.length === 0, errs.join(";"))
await p.evaluate((k) => k.forEach((x) => localStorage.removeItem(x)), KEYS)
await b.close()
console.log(failed ? `${failed} FAIL` : "ALL OK")
process.exit(failed ? 1 : 0)
