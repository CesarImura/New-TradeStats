// Admin · Content, cenários simulados de erro e acerto (docs/content-flow.md).
// CHROME_PATH="<Chrome for Testing>" node scripts/content-flow.mjs   (servidor em localhost:3000; W=390 para outra largura)
import { createRequire } from "node:module"
const require = createRequire(import.meta.url)
const { chromium } = require("playwright-core")
const BASE = process.env.BASE ?? "http://localhost:3000"
const W = Number(process.env.W ?? 1440)
const ADMIN = `${BASE}/admin/northline/content`
let fails = 0
const ok = (name, pass, extra = "") => { if (!pass) fails++; console.log(`${pass ? "OK  " : "FAIL"} ${name}${!pass && extra !== "" ? ` ${JSON.stringify(extra)}` : ""}`) }
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined })
const errors = []

/** One scenario in a clean browser context, so nothing is left in anyone's storage. A crash is a failure, and the next one still runs. */
async function scene(name, fn, width = W) {
  const ctx = await browser.newContext({ viewport: { width, height: 1000 } })
  const p = await ctx.newPage()
  p.setDefaultTimeout(20000)
  p.on("pageerror", (e) => errors.push(`${name}: ${String(e).slice(0, 200)}`))
  const wait = (ms = 700) => p.waitForTimeout(ms)
  const t = {
    p, wait, ctx,
    go: async (url) => { await p.goto(url, { waitUntil: "domcontentloaded", timeout: 90000 }); await p.waitForLoadState("networkidle").catch(() => {}); await wait(900) },
    btn: (n, s = p) => s.getByRole("button", { name: n, exact: true }),
    item: (n) => p.getByRole("menuitem", { name: n, exact: true }),
    toasts: async () => (await p.locator("[data-sonner-toast]").allInnerTexts()).join(" | ").replace(/\s+/g, " "),
    has: async (text) => (await p.locator("body").innerText()).replace(/\s+/g, " ").includes(text),
    undo: async () => { await p.locator("[data-sonner-toast]").getByRole("button", { name: "Undo" }).first().click(); await wait() },
    catalog: () => p.evaluate(() => { const k = Object.keys(localStorage).find((x) => /^proto:.*catalog/.test(x) && x.includes("northline")); return k ? JSON.parse(localStorage.getItem(k)) : null }),
    /** Hands a made-up file to a file input; `size` fakes a large one without writing it. */
    give: async (input, files) => { await input.evaluate((el, list) => { const dt = new DataTransfer(); for (const f of list) { const file = new File(["x"], f.name, { type: f.type }); if (f.size) Object.defineProperty(file, "size", { value: f.size }); dt.items.add(file) } el.files = dt.files; el.dispatchEvent(new Event("change", { bubbles: true })) }, files); await wait() },
    /** Opens a lesson of Foundations on one of its tabs. */
    lesson: async (id, tab) => { await t.go(`${ADMIN}/foundations`); await p.locator(`[data-lesson="${id}"]`).getByRole("button").first().click(); await wait(); if (tab) { await p.getByRole("tab", { name: new RegExp(`^${tab}`) }).click(); await wait() } },
  }
  try { await fn(t) } catch (e) { ok(`${name}: roteiro interrompido`, false, String(e).split("\n")[0]) }
  await ctx.close()
}
const courseOf = (cat, id) => cat?.courses.find((c) => c.id === id)
const lessonOf = (cat, id) => cat?.courses.flatMap((c) => c.modules.flatMap((m) => m.lessons)).find((l) => l.id === id)

await scene("busca", async (t) => {
  await t.go(ADMIN)
  const search = t.p.getByPlaceholder("Search courses and lessons")
  await search.fill("how price really")
  ok("CT-01 busca acha o curso pelo título da aula", (await t.p.getByRole("link", { name: "Foundations" }).count()) > 0 && (await t.p.getByRole("link", { name: "Price action playbook" }).count()) === 0)
  await search.fill("zzzz")
  ok("CT-02 busca sem resultado diz o termo", await t.has("No course or lesson matches “zzzz”."))
})

await scene("lote", async (t) => {
  await t.go(ADMIN)
  await t.p.getByRole("radio", { name: /list/i }).or(t.p.getByRole("button", { name: /list/i })).first().click(); await t.wait()
  const pick = async (...names) => { for (const n of names) { await t.p.getByRole("checkbox", { name: `Select ${n}` }).focus(); await t.p.keyboard.press("Space") } await t.wait(300) }
  ok("CT-21 na tabela o alvo do tour existe e é visível", (await t.p.locator("tr[data-tour=course-card]").isVisible()) && (await t.p.locator("[data-tour=course-card]").count()) === 1)
  await pick("Foundations", "Risk lab")
  await t.btn("Publish").click(); await t.wait()
  let cat = await t.catalog()
  ok("CT-03 publicar em lote muda só o rascunho, com um aviso", courseOf(cat, "risk-lab").status === "published" && !courseOf(cat, "foundations").publishedOn && /1 course published\. ?1 course left unchanged/.test(await t.toasts()), await t.toasts())
  await t.undo(); cat = await t.catalog()
  ok("CT-03 Undo devolve o rascunho", courseOf(cat, "risk-lab").status === "draft")
  await pick("Foundations")
  await t.btn("Publish").click(); await t.wait()
  ok("CT-04 nada a publicar: erro e seleção mantida", /Nothing to publish/.test(await t.toasts()) && (await t.has("1 selected")))
  await t.btn("Clear").click()
  await t.p.getByRole("tab", { name: /^Archived/ }).click(); await t.wait()
  await pick("2025 bootcamp")
  await t.btn("Archive").click(); await t.wait()
  ok("CT-05 arquivar o que já está arquivado: erro", /already archived/.test(await t.toasts()), await t.toasts())
}, Math.max(W, 1440))

await scene("curso", async (t) => {
  await t.go(`${ADMIN}/foundations`)
  await t.btn("Settings").click(); await t.wait()
  const title = t.p.getByRole("dialog").getByLabel("Title")
  await title.fill(""); await title.blur(); await t.wait()
  ok("CT-08 título do curso vazio volta ao anterior e avisa", (await title.inputValue()) === "Foundations" && /A course needs a name/.test(await t.toasts()))
  await t.btn("Duplicate").click(); await t.wait()
  const cat = await t.catalog()
  const a = courseOf(cat, "foundations"), b = cat.courses.find((c) => c.title === "Foundations (copy)")
  const ids = (c) => c.modules.flatMap((m) => [m.id, ...m.lessons.map((l) => l.id)])
  ok("CT-06 duplicar no builder: ids novos e tudo em rascunho", !!b && ids(b).every((i) => !ids(a).includes(i)) && b.status === "draft" && b.modules.every((m) => m.lessons.every((l) => l.status === "draft")))
  await t.go(`${ADMIN}/risk-lab`)
  await t.btn("Settings").click(); await t.wait()
  await t.btn("Delete").click(); await t.wait(1500)
  ok("CT-07 apagar no builder volta à lista", /\/content$/.test(t.p.url()) && !courseOf(await t.catalog(), "risk-lab"))
  await t.undo()
  ok("CT-07 Undo traz o curso de volta", !!courseOf(await t.catalog(), "risk-lab"))
})

await scene("novo curso", async (t) => {
  await t.go(ADMIN)
  await t.btn("New course").first().click(); await t.wait()
  await t.p.getByRole("dialog").getByLabel("Title").fill(" foundations ")
  ok("CT-09 nome repetido avisa sem bloquear", (await t.has("You already have a course with this name.")))
  await t.p.getByRole("dialog").getByRole("button", { name: /Continue/ }).click(); await t.wait()
  await t.p.getByRole("radio", { name: /Upload a folder/ }).click(); await t.wait()
  await t.btn("Use a sample folder").click(); await t.wait()
  ok("CT-20 pasta com arquivo que não é vídeo: pulado com motivo", await t.has("notes.pdf is not a video and will be skipped"))
})

await scene("320", async (t) => {
  await t.go(`${ADMIN}/foundations`)
  const a = await t.p.locator('[data-lesson="l1"]').boundingBox(), b = await t.p.locator('[data-lesson="l2"]').boundingBox()
  const over = await t.p.evaluate(() => document.documentElement.scrollWidth - innerWidth)
  ok("CT-10 320 px: aulas em uma coluna, sem rolagem lateral", Math.abs(a.x - b.x) < 2 && b.y >= a.y + a.height && over <= 0, { a, b, over })
}, 320)

await scene("aula", async (t) => {
  await t.lesson("l5")
  const title = t.p.getByRole("textbox", { name: "Title", exact: true })
  await title.fill(""); await title.blur(); await t.wait()
  ok("CT-11 título da aula vazio volta ao anterior e avisa", (await title.inputValue()) === "Stops that make sense" && /A lesson needs a name/.test(await t.toasts()))
  const video = t.p.locator('input[type=file][aria-label="Video"]').first()
  await t.give(video, [{ name: "notes.txt", type: "text/plain" }])
  ok("CT-12 vídeo em formato errado", /isn't a video/.test(await t.toasts()))
  await t.give(video, [{ name: "huge.mp4", type: "video/mp4", size: 5 * 1024 ** 3 }])
  ok("CT-12 vídeo grande demais", /too large.*4 GB/i.test(await t.toasts()), await t.toasts())
  await t.ctx.setOffline(true)
  await t.give(video, [{ name: "take.mp4", type: "video/mp4" }]); await t.wait(1500)
  ok("CT-13 sem conexão: upload falha com Retry", (await t.has("The upload failed")) && (await t.btn("Retry").count()) > 0)
  await t.ctx.setOffline(false)
  await t.give(video, [{ name: "take.mp4", type: "video/mp4" }]); await t.wait(6000)
  ok("CT-13 de novo com conexão: vídeo pronto", lessonOf(await t.catalog(), "l5")?.video === "take.mp4" || /Video ready/.test(await t.toasts()))
})

await scene("arquivos", async (t) => {
  await t.lesson("l5", "Files")
  const input = t.p.locator('input[aria-label="Lesson files"]')
  const files = async () => lessonOf(await t.catalog(), "l5")?.downloads.map((d) => d.name) ?? []
  await t.give(input, [{ name: "plan.pdf", type: "application/pdf" }])
  ok("CT-14 arquivo adicionado", (await files()).includes("plan.pdf") && /plan\.pdf added/.test(await t.toasts()))
  await t.give(input, [{ name: "PLAN.pdf", type: "application/pdf" }])
  ok("CT-14 nome repetido recusado", /already has a file with this name/.test(await t.toasts()) && (await files()).length === 3)
  await t.give(input, [{ name: "bot.exe", type: "application/octet-stream" }])
  ok("CT-14 tipo não aceito", /file type isn't allowed/.test(await t.toasts()))
  await t.give(input, [{ name: "big.zip", type: "application/zip", size: 60 * 1024 * 1024 }])
  ok("CT-14 arquivo grande demais", /too large.*50 MB/i.test(await t.toasts()))
  await t.ctx.setOffline(true)
  await t.give(input, [{ name: "later.pdf", type: "application/pdf" }])
  ok("CT-14 sem conexão: Try again e nada muda", /Couldn't add the file/.test(await t.toasts()) && !(await files()).includes("later.pdf"))
  await t.ctx.setOffline(false)
  await t.p.getByRole("button", { name: "Try again" }).click(); await t.wait()
  ok("CT-14 Try again adiciona", (await files()).includes("later.pdf"))
  await t.btn("Remove plan.pdf").click(); await t.wait()
  const gone = !(await files()).includes("plan.pdf")
  await t.p.locator("[data-sonner-toast]", { hasText: "plan.pdf removed" }).getByRole("button", { name: "Undo" }).click(); await t.wait()
  ok("CT-14 remover tem Undo", gone && (await files()).includes("plan.pdf"))
})

await scene("capítulos", async (t) => {
  await t.lesson("l5", "Chapters")
  const titles = async () => lessonOf(await t.catalog(), "l5")?.chapters.map((c) => c.title) ?? ["Why stops get hit"]
  await t.btn("More for Why stops get hit").click(); await t.item("Delete chapter").click(); await t.wait()
  const n = (await titles()).length
  await t.undo()
  ok("CT-15 apagar capítulo tem Undo", n === 4 && (await titles()).length === 5)
  await t.btn("Redo with AI").click(); await t.wait()
  const ai = (await titles())[0]
  await t.p.locator("[data-sonner-toast]", { hasText: "AI suggested" }).getByRole("button", { name: "Undo" }).click(); await t.wait()
  ok("CT-15 Redo with AI tem Undo", ai === "Intro" && (await titles())[0] === "Why stops get hit")
})

await scene("quiz", async (t) => {
  await t.lesson("l5", "Quiz")
  const quiz = async () => lessonOf(await t.catalog(), "l5")?.quiz
  await t.p.getByRole("radio", { name: "70%" }).or(t.p.getByRole("tab", { name: "70%" })).or(t.btn("70%")).first().click(); await t.wait()
  for (let i = 0; i < 5; i++) await t.btn("Add question").click()
  await t.wait()
  let q = await quiz()
  ok("CT-16 nota de corte acompanha as perguntas", q.questions.length === 8 && q.passMark === 6 && (await t.has("Students need 6 of 8 right.")), { n: q.questions.length, mark: q.passMark })
  await t.btn("Delete question").click(); await t.wait()
  const after = (await quiz()).questions.length
  await t.undo()
  ok("CT-16 apagar pergunta tem Undo", after === 7 && (await quiz()).questions.length === 8)
  await t.btn("Remove quiz").click(); await t.wait()
  const removed = !(await quiz())
  await t.p.locator("[data-sonner-toast]", { hasText: "Quiz removed" }).getByRole("button", { name: "Undo" }).click(); await t.wait()
  ok("CT-16 remover quiz tem Undo", removed && (await quiz())?.questions.length === 8)
  await t.btn("Write with AI").click(); await t.wait()
  const written = (await quiz()).questions.length
  await t.p.locator("[data-sonner-toast]", { hasText: "AI wrote" }).getByRole("button", { name: "Undo" }).click(); await t.wait()
  ok("CT-16 Write with AI sobre um quiz tem Undo", written === 3 && (await quiz()).questions.length === 8)
  // aluno: as 5 perguntas vazias não aparecem
  await t.go(`${BASE}/c/northline/courses/foundations/l5`)
  ok("CT-17 aluno vê só as perguntas completas", await t.has("3 questions · pass with 3 right"))
  await t.p.evaluate(() => { const k = Object.keys(localStorage).find((x) => /^proto:.*catalog/.test(x) && x.includes("northline")); const c = JSON.parse(localStorage.getItem(k)); for (const x of c.courses) for (const m of x.modules) for (const l of m.lessons) if (l.id === "l5") l.quiz = { passMark: 1, gate: true, questions: [{ id: "e", q: "", options: ["", ""], answer: 0 }] }; localStorage.setItem(k, JSON.stringify(c)) })
  await t.go(`${BASE}/c/northline/courses/foundations/l5`)
  ok("CT-17 quiz vazio não aparece nem trava a próxima aula", !(await t.has("pass with")) && (await t.p.getByRole("link", { name: /Next lesson/i }).or(t.p.getByRole("button", { name: /Next lesson/i })).first().isEnabled()))
  await t.go(`${ADMIN}/risk-lab`)
  await t.p.evaluate(() => { const k = Object.keys(localStorage).find((x) => /^proto:.*catalog/.test(x) && x.includes("northline")); const c = JSON.parse(localStorage.getItem(k)); c.courses.find((x) => x.id === "risk-lab").modules[0].lessons[0].quiz = { passMark: 1, gate: true, questions: [{ id: "e", q: "", options: ["", ""], answer: 0 }] }; localStorage.setItem(k, JSON.stringify(c)) })
  await t.go(`${ADMIN}/risk-lab`)
  await t.btn("Publish").click(); await t.wait()
  ok("CT-18 Publish review avisa o quiz incompleto", await t.has("Students don't see those questions until you fill them in"))
})

await scene("preview", async (t) => {
  await t.lesson("l11")
  await t.btn("Preview as student").click(); await t.wait(900)
  ok("CT-19 aula escondida no preview: aviso, sem pedir upgrade", (await t.has("This lesson is hidden.")) && !(await t.has("Upgrade to watch this lesson")))
})

ok("sem erros de página", errors.length === 0, errors.join(" | "))
await browser.close()
console.log(`\n${fails} falha(s) · ${W} px`)
process.exit(fails ? 1 : 0)
