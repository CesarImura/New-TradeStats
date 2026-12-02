// Toque (emulado: Chromium com tela de toque, 390×844, pointer coarse): avatar, ponto focal arrastado com o dedo (sem rolar a página), popover da
// thumbnail, scrubber, New course e Undo. Não substitui um aparelho real (FPS e GPU).
// Rodar com o servidor em localhost:3000: node scripts/content-touch.mjs
import { createRequire } from "node:module"
const require = createRequire(import.meta.url)
const { chromium } = require("playwright-core")
const BASE = "http://localhost:3000"
const out = []
const log = (name, ok, extra = "") => out.push(`${ok ? "OK  " : "FAIL"} ${name} ${extra}`)
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? undefined })
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true, userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1" })
const page = await ctx.newPage(); const errs = []; page.on("pageerror", (e) => errs.push(String(e).slice(0, 150)))
const cdp = await ctx.newCDPSession(page)
const touch = async (type, x, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y }] })
const drag = async (from, to, steps = 12) => { await touch("touchStart", from.x, from.y); for (let i = 1; i <= steps; i++) { await touch("touchMove", from.x + ((to.x - from.x) * i) / steps, from.y + ((to.y - from.y) * i) / steps); await page.waitForTimeout(16) } await touch("touchEnd") }
const pic = (w, h) => page.evaluate(async ([w, h]) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); g.fillStyle = "#335"; g.fillRect(0, 0, w, h); g.fillStyle = "#fa0"; g.fillRect(w * 0.6, h * 0.3, w * 0.2, h * 0.3); const u = c.toDataURL("image/jpeg", 0.9); return u.slice(u.indexOf(",") + 1) }, [w, h]).then((x) => ({ name: "a.jpg", mimeType: "image/jpeg", buffer: Buffer.from(x, "base64") }))
const catalog = () => page.evaluate(() => { const k = Object.keys(localStorage).find((x) => /^proto:.*catalog/.test(x) && x.includes("northline")); return k ? JSON.parse(localStorage.getItem(k)) : null })

await page.goto(`${BASE}/admin/northline/content`, { waitUntil: "networkidle" }); await page.waitForTimeout(900)
log("Touch: o navegador reporta ponteiro grosso", await page.evaluate(() => matchMedia("(pointer: coarse)").matches))
const av = page.getByRole("button", { name: /^Account,/ }); const ab = await av.boundingBox()
log("Avatar da conta com alvo de toque ≥ 40 px", ab.width >= 39.5 && ab.height >= 39.5, `${ab.width}x${ab.height}`)
await av.tap(); await page.waitForTimeout(500)
log("Tocar no avatar abre o menu da conta", (await page.getByRole("menuitem").count()) > 0)
await page.keyboard.press("Escape"); await page.waitForTimeout(300)
// New course
await page.getByRole("button", { name: "New course" }).first().tap(); await page.waitForTimeout(600)
const dlg = page.getByRole("dialog"); const sw = await dlg.getByRole("radio", { name: "Violet" }).boundingBox()
// O ponto de cor tem 20 px visíveis e 24 px de área de toque (::after), exceção documentada em docs/onboarding.md (Figma Admin / Swatch).
log("Cores do New course: 20 px visíveis (exceção documentada, 24 px de toque)", sw.width >= 20 && sw.height >= 20, `${sw.width}x${sw.height}`)
await dlg.getByRole("radio", { name: "Violet" }).tap(); await page.waitForTimeout(300)
log("Tocar numa cor troca a capa", (await dlg.locator(".course-art").first().getAttribute("data-series")) === "2")
const cont = await dlg.getByRole("button", { name: /Continue/ }).boundingBox(); log("Botão Continue visível na tela", cont.y + cont.height <= 844)
await page.keyboard.press("Escape"); await page.waitForTimeout(300)
// Cover: imagem e ponto focal com o dedo
await page.goto(`${BASE}/admin/northline/content/foundations`, { waitUntil: "networkidle" }); await page.waitForTimeout(900)
await page.getByRole("button", { name: /Settings/ }).first().tap(); await page.waitForTimeout(500)
await page.getByRole("button", { name: "Edit cover" }).tap(); await page.waitForTimeout(500)
await page.getByRole("dialog").locator("input[type=file]").first().setInputFiles(await pic(1600, 900)); await page.waitForTimeout(900)
const dot = page.getByRole("dialog").getByRole("slider", { name: /Focal/ }); await dot.scrollIntoViewIfNeeded(); await page.waitForTimeout(300)
const box = await dot.evaluate((el) => { const r = el.parentElement.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height } })
const scrollBefore = await page.evaluate(() => { const d = document.querySelector("[role=dialog] .overflow-y-auto") ?? document.scrollingElement; return d.scrollTop })
await drag({ x: box.x + box.w * 0.5, y: box.y + box.h * 0.5 }, { x: box.x + box.w * 0.2, y: box.y + box.h * 0.25 }); await page.waitForTimeout(500)
const c = (await catalog()).courses.find((x) => x.id === "foundations")
log("Ponto focal arrastado com o dedo (≈20, 25)", Math.abs(c.art.master.x - 20) <= 3 && Math.abs(c.art.master.y - 25) <= 3, JSON.stringify([c.art.master.x, c.art.master.y]))
const scrollAfter = await page.evaluate(() => { const d = document.querySelector("[role=dialog] .overflow-y-auto") ?? document.scrollingElement; return d.scrollTop })
log("A página não rola durante o arrasto do ponto focal", Math.abs(scrollAfter - scrollBefore) < 2, `${scrollBefore}→${scrollAfter}`)
const dh = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); log("Sem rolagem horizontal no drawer Cover", dh <= 0, String(dh))
await page.getByRole("dialog").getByRole("button", { name: "Close" }).first().tap().catch(() => page.keyboard.press("Escape")); await page.waitForTimeout(400)
// Thumbnail da aula
await page.goto(`${BASE}/admin/northline/content/foundations`, { waitUntil: "networkidle" }); await page.waitForTimeout(800)
await page.locator("[data-lesson]").first().getByRole("button", { name: /Actions for/ }).tap(); await page.waitForTimeout(400)
await page.getByRole("menuitem", { name: "Edit thumbnail" }).tap(); await page.waitForTimeout(900)
const pop = page.locator("[data-slot=popover-content]"); const pb = await pop.boundingBox()
log("Popover da thumbnail cabe na tela", pb.x >= 0 && pb.x + pb.width <= 390.5, JSON.stringify(pb))
await pop.locator("ul button").nth(1).tap(); await page.waitForTimeout(500)
log("Tocar num quadro sugerido o marca", (await pop.locator("ul button").nth(1).getAttribute("aria-pressed")) === "true")
const rng = pop.getByRole("slider", { name: /Scrub/ }); const rb = await rng.boundingBox()
await page.waitForTimeout(200); await drag({ x: rb.x + rb.width * 0.1, y: rb.y + rb.height / 2 }, { x: rb.x + rb.width * 0.7, y: rb.y + rb.height / 2 }); await page.waitForTimeout(300)
const sv = Number(await rng.inputValue()); log("Arrastar o scrubber com o dedo muda o quadro", sv > 300, String(sv))
await pop.getByRole("button", { name: "Select this frame" }).tap(); await page.waitForTimeout(500)
const l1 = (await catalog()).courses.find((x) => x.id === "foundations").modules[0].lessons[0]
log("Select this frame grava o quadro tocado", typeof l1.thumbnailAt === "number", String(l1.thumbnailAt))
const undo = page.locator("[data-sonner-toast] button", { hasText: "Undo" }).first(); const ub = await undo.boundingBox()
log("Botão Undo do aviso com alvo ≥ 28 px", ub.height >= 28 && ub.width >= 28, `${ub.width}x${ub.height}`)
log("sem erros de página (toque)", errs.length === 0, errs.join(" | "))
console.log(out.join("\n")); console.log(`\n${out.filter((l) => l.startsWith("OK")).length} ok, ${out.filter((l) => l.startsWith("FAIL")).length} fail`)
await browser.close()
