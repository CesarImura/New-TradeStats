// Contraste (axe-core, regra color-contrast) das telas de Content com imagens do coach: Admin (lista, currículo, aula, drawer Cover, popover,
// New course, Publish review) e o aluno em Terminal, Atelier e Pulse × Dark e Light (cursos, curso, aula, vendas, Downloads, home).
// Rodar com o servidor em localhost:3000: node scripts/content-a11y.mjs
import { createRequire } from "node:module"
import { readFileSync } from "node:fs"
const require = createRequire(import.meta.url)
const { chromium } = require("playwright-core")
const AXE = readFileSync(new URL("../node_modules/axe-core/axe.min.js", import.meta.url), "utf8")
const BASE = "http://localhost:3000"
const out = []
const log = (name, ok, extra = "") => out.push(`${ok ? "OK  " : "FAIL"} ${name} ${extra}`)
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? undefined })
const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 } })
const page = await ctx.newPage()
const errs = []; page.on("pageerror", (e) => errs.push(String(e).slice(0, 150)))
const mk = (hue, w = 1600, h = 900) => page.evaluate(async ([hue, w, h]) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); g.fillStyle = `hsl(${hue} 50% 72%)`; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = `${h / 7}px sans-serif`; g.fillText("PICTURE", w * 0.05, h * 0.5); const u = c.toDataURL("image/jpeg", 0.9); return u.slice(u.indexOf(",") + 1) }, [hue, w, h]).then((x) => ({ name: "a.jpg", mimeType: "image/jpeg", buffer: Buffer.from(x, "base64") }))
const axe = async (label, ctxSel) => {
  await page.evaluate(AXE)
  const r = await page.evaluate(async (sel) => { const res = await window.axe.run(sel ? document.querySelector(sel) : document, { runOnly: ["color-contrast"] }); return res.violations.flatMap((v) => v.nodes.map((n) => ({ html: n.html.slice(0, 90), msg: (n.any[0]?.message ?? "").slice(0, 120) }))) }, ctxSel ?? null)
  log(`contraste: ${label}`, r.length === 0, r.length ? JSON.stringify(r.slice(0, 3)) : "")
}
// imagens do coach
await page.goto(`${BASE}/admin/northline/content/foundations`, { waitUntil: "networkidle" }); await page.waitForTimeout(800)
await page.getByRole("button", { name: /Settings/ }).first().click(); await page.getByRole("button", { name: "Edit cover" }).click(); await page.waitForTimeout(400)
await page.getByRole("dialog").locator("input[type=file]").first().setInputFiles(await mk(200)); await page.waitForTimeout(900)
await axe("Admin · drawer Cover com imagem", "[role=dialog]")
await page.keyboard.press("Escape"); await page.waitForTimeout(400)
for (const [i, hue] of [[0, 40], [1, 300], [4, 120]]) { await page.locator("[data-lesson]").nth(i).getByRole("button", { name: /Actions for/ }).click(); await page.getByRole("menuitem", { name: "Edit thumbnail" }).click(); await page.waitForTimeout(700); await page.locator("[data-slot=popover-content] input[type=file]").setInputFiles(await mk(hue, 1280, 720)); await page.waitForTimeout(800); if (i === 0) await axe("Admin · popover da thumbnail com imagem", "[data-slot=popover-content]"); await page.keyboard.press("Escape"); await page.getByRole("button", { name: "Back to the course" }).click(); await page.waitForTimeout(700) }
await axe("Admin · currículo com thumbnails do coach")
await page.goto(`${BASE}/admin/northline/content`, { waitUntil: "networkidle" }); await page.waitForTimeout(900); await axe("Admin · lista de cursos com capa do coach")
await page.getByRole("button", { name: "New course" }).first().click(); await page.waitForTimeout(500); await axe("Admin · New course", "[role=dialog]"); await page.keyboard.press("Escape"); await page.waitForTimeout(300)
await page.goto(`${BASE}/admin/northline/content/foundations`, { waitUntil: "networkidle" }); await page.waitForTimeout(700)
await page.locator("[data-lesson]").first().getByRole("button", { name: /Actions for/ }).click(); await page.getByRole("menuitem", { name: "Open lesson" }).click(); await page.waitForTimeout(900); await axe("Admin · aula com player e poster do coach")
const lessonId = await page.evaluate(() => { const k = Object.keys(localStorage).find((x) => /catalog/.test(x)); const c = JSON.parse(localStorage.getItem(k)).courses.find((c) => c.id === "foundations"); return c.modules[1].lessons[0].id })
for (const t of ["terminal", "atelier", "pulse"]) for (const m of ["dark", "light"]) {
  await page.goto(`${BASE}/admin/northline/design`, { waitUntil: "domcontentloaded" })
  await page.evaluate(({ t, m }) => localStorage.setItem("proto:draft:northline", JSON.stringify({ theme: { template: t, mode: m }, content: {} })), { t, m })
  for (const [name, url] of [["cursos", "/c/northline/courses?preview=draft"], ["curso", "/c/northline/courses/foundations?preview=draft"], ["aula", `/c/northline/courses/foundations/${lessonId}?preview=draft`], ["vendas", "/site/northline?preview=draft"], ["downloads", "/c/northline/downloads?preview=draft"], ["home", "/c/northline?preview=draft"]]) {
    await page.goto(BASE + url, { waitUntil: "networkidle" }).catch(() => {}); await page.waitForTimeout(2200)
    await axe(`aluno ${t} ${m} · ${name}`)
  }
}
log("sem erros de página", errs.length === 0, errs.join(" | "))
console.log(out.join("\n")); console.log(`\n${out.filter((l) => l.startsWith("OK")).length} ok, ${out.filter((l) => l.startsWith("FAIL")).length} fail`)
await browser.close()
