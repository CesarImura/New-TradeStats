// Chat replay (LS-R4): a recording saved as a lesson with "Chat replay" ligado mostra a aba "Chat replay" na aula do aluno, com o chat da live.
// CHROME_PATH="<Chrome for Testing>" node scripts/livestreams-chat-replay.mjs [largura]   (servidor em localhost:3000)
import { createRequire } from "node:module"
const require = createRequire(import.meta.url)
const { chromium } = require("playwright-core")
const BASE = "http://localhost:3000"
const width = Number(process.argv[2] || 1440)
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined })
const ctx = await b.newContext({ viewport: { width, height: 900 } })
const p = await ctx.newPage()
const errs = []; p.on("pageerror", (e) => errs.push(e.message.slice(0, 120)))
const ok = (n, v, x = "") => console.log(v ? "OK  " : "FAIL", n, x)
await p.goto(`${BASE}/admin/kairo/livestreams/s2`, { waitUntil: "domcontentloaded" })
await p.getByRole("button", { name: "Save as a lesson" }).first().waitFor()
await p.getByRole("button", { name: "Save as a lesson" }).first().click()
await p.getByRole("dialog").getByRole("button", { name: "Save as a lesson" }).click()
await p.waitForTimeout(1500)
// o rascunho foi para o catalogo: publica a aula e abre pelo aluno
const found = await p.evaluate(() => {
  const k = Object.keys(localStorage).find((x) => x.endsWith("catalog:kairo"))
  if (!k) return null
  const cat = JSON.parse(localStorage.getItem(k))
  for (const c of cat.courses) for (const m of c.modules) for (const l of m.lessons) if (l.streamId === "s2") { l.status = "published"; localStorage.setItem(k, JSON.stringify(cat)); return { course: c.id, lesson: l.id, chatReplay: l.chatReplay } }
  return null
})
ok("LS-R4 a aula guarda chatReplay e o streamId da live", !!found && found.chatReplay === true)
if (found) {
  await p.goto(`${BASE}/c/kairo/courses/${found.course}/${found.lesson}?tier=desk`, { waitUntil: "domcontentloaded" })
  await p.getByRole("tab", { name: /Chat replay/ }).waitFor({ timeout: 15000 }).catch(() => {})
  ok("LS-R4 a aula do aluno tem a aba Chat replay", (await p.getByRole("tab", { name: /Chat replay/ }).count()) === 1)
  await p.getByRole("tab", { name: /Chat replay/ }).click()
  await p.waitForTimeout(400)
  ok("LS-R4 o chat da live aparece (Alex, Marco e Dana)", (await p.getByText("That stop placement made sense, thanks.").count()) === 1 && (await p.getByText("Will the recording be up today?").count()) === 1)
}
ok("sem erros de pagina", errs.length === 0, errs.join(";"))
await b.close()
process.exit(0)
