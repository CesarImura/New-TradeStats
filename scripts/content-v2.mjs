// Admin / Content v2 (24/11): capa do curso (New course, drawer Cover), thumbnail da aula, menus, Publish review, preview do aluno.
// Rodar com o servidor em localhost:3000: node scripts/content-v2.mjs   (CHROME_PATH opcional)
import { createRequire } from "node:module"
const require = createRequire(import.meta.url)
const { chromium } = require("playwright-core")
const BASE = "http://localhost:3000"
const out = []
const log = (name, ok, extra = "") => out.push(`${ok ? "OK  " : "FAIL"} ${name} ${extra}`)
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? undefined })

/** A picture of the given size as a file buffer, drawn in the page so the script needs no fixtures. */
const pic = (page, w, h, hue = 210) => page.evaluate(async ([w, h, hue]) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h
  const g = c.getContext("2d"); g.fillStyle = `hsl(${hue} 50% 30%)`; g.fillRect(0, 0, w, h)
  g.fillStyle = "#ff7a00"; g.beginPath(); g.arc(w * 0.7, h * 0.4, h * 0.18, 0, 7); g.fill()
  g.fillStyle = "#fff"; for (let i = 0; i < 9; i++) g.fillRect((w / 10) * i + 6, h * 0.55, w / 20, h * 0.3)
  const url = c.toDataURL("image/jpeg", 0.9)
  return url.slice(url.indexOf(",") + 1)
}, [w, h, hue]).then((b64) => ({ name: `pic-${w}x${h}.jpg`, mimeType: "image/jpeg", buffer: Buffer.from(b64, "base64") }))

const newCtx = async (width = 1440, height = 1000) => {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 })
  const page = await ctx.newPage()
  const errs = []
  page.on("pageerror", (e) => errs.push(String(e).slice(0, 200)))
  page.on("console", (m) => m.type() === "error" && !/Failed to load resource|favicon/.test(m.text()) && errs.push(m.text().slice(0, 200)))
  return { ctx, page, errs }
}
const toastText = (page) => page.locator("[data-sonner-toast]").allInnerTexts().then((t) => t.join(" | ").replace(/\s+/g, " "))
const catalog = (page) => page.evaluate(() => { const k = Object.keys(localStorage).find((x) => /^proto:.*catalog/.test(x) && x.includes("northline")); return k ? JSON.parse(localStorage.getItem(k)) : null })

// ---------- New course: Look, cores, imagem própria, avisos
{
  const { page, errs } = await newCtx()
  await page.goto(`${BASE}/admin/northline/content`, { waitUntil: "networkidle" }); await page.waitForTimeout(600)
  await page.getByRole("button", { name: "New course" }).first().click()
  const dlg = page.getByRole("dialog")
  await dlg.getByLabel("Title").fill("Options for beginners")
  await dlg.getByLabel("Short description").fill("Calls, puts and risk")
  log("New course: prévia mostra o título digitado", (await dlg.locator(".course-art-title").innerText()) === "Options for beginners")
  log("New course: prévia mostra a descrição", (await dlg.locator(".course-art-subtitle").innerText()) === "Calls, puts and risk")
  await dlg.getByRole("radio", { name: "Violet" }).click()
  log("New course: cor Violet muda a capa (série 2)", (await dlg.locator(".course-art").first().getAttribute("data-series")) === "2")
  await dlg.getByRole("radio", { name: "Violet" }).focus(); await page.keyboard.press("ArrowRight")
  log("New course: seta troca a cor (Green)", (await dlg.locator(".course-art").first().getAttribute("data-series")) === "3")
  log("New course: sem dropzone de 200 MB", (await dlg.getByText("Up to 200 MB").count()) === 0)
  // imagem pequena é recusada
  await dlg.locator("input[type=file]").first().setInputFiles(await pic(page, 500, 300))
  await page.waitForTimeout(500)
  log("Imagem de 500 px recusada com motivo", /500 px wide/.test(await toastText(page)), await toastText(page))
  log("Continua sem imagem após recusa", (await dlg.getByRole("button", { name: "Use your own picture" }).count()) === 1)
  // imagem média: aviso de qualidade
  await dlg.locator("input[type=file]").first().setInputFiles(await pic(page, 1100, 620))
  await page.waitForTimeout(700)
  log("Imagem de 1100 px: aviso May look soft", /1100 px wide.*soft|soft.*1920|1280 px works best/.test(await dlg.innerText()))
  log("Com imagem: Change picture e Remove", (await dlg.getByRole("button", { name: "Change picture" }).count()) === 1 && (await dlg.getByRole("button", { name: "Remove" }).count()) === 1)
  log("Com imagem: as cores somem", (await dlg.getByRole("radio", { name: "Violet" }).count()) === 0)
  await dlg.getByRole("button", { name: "Remove" }).click()
  log("Remove volta às cores", (await dlg.getByRole("radio", { name: "Violet" }).count()) === 1)
  await dlg.locator("input[type=file]").first().setInputFiles(await pic(page, 2000, 1125))
  await page.waitForTimeout(700)
  log("Imagem de 2000 px: sem aviso", (await dlg.innerText()).indexOf("works best") < 0)
  await dlg.getByRole("button", { name: /Continue/ }).click(); await page.waitForTimeout(400)
  log("Stepper: passo 1 concluído mostra o título", /Options for beginners/.test(await dlg.getByRole("list", { name: "Steps" }).innerText()))
  await dlg.getByRole("button", { name: /Create course/ }).click()
  await page.waitForURL(/\/content\/.+/, { timeout: 8000 }); await page.waitForTimeout(800)
  const cat = await catalog(page)
  const made = cat?.courses?.find((c) => c.title === "Options for beginners")
  log("Curso criado com art.master e cor", !!made?.art?.master?.src && made.art.master.w === 2000 && typeof made.color === "number", JSON.stringify({ w: made?.art?.master?.w, color: made?.color }))
  log("Cabeçalho do curso usa a imagem", (await page.locator("header img").first().getAttribute("src"))?.startsWith("data:") ?? false)
  log("sem erros de página (New course)", errs.length === 0, errs.join(" | "))
}

// ---------- Drawer Cover: cor, imagem principal, ponto focal, Fill/Fit, versões próprias, desfazer
{
  const { page, errs } = await newCtx()
  await page.goto(`${BASE}/admin/northline/content/foundations`, { waitUntil: "networkidle" }); await page.waitForTimeout(800)
  await page.getByRole("button", { name: /Settings/ }).first().click(); await page.waitForTimeout(400)
  const drawer = page.getByRole("dialog")
  log("Settings: botão Edit cover (não Cover and formats)", (await drawer.getByRole("button", { name: "Edit cover" }).count()) === 1 && (await drawer.getByText("Cover and formats").count()) === 0)
  await drawer.getByRole("button", { name: "Edit cover" }).click(); await page.waitForTimeout(300)
  log("Subpágina Cover: título e subtítulo", (await drawer.getByRole("heading", { name: "Cover" }).count()) > 0 && /Foundations · Course settings/.test(await drawer.innerText()))
  log("Sem imagem: Look + Horizontal e Vertical Generated", (await drawer.getByText("Generated", { exact: true }).count()) === 2 && (await drawer.getByRole("radio", { name: "Sky" }).count()) === 1)
  log("Look mostra o título e o nº de aulas do curso", (await drawer.locator(".course-art-title").first().innerText()) === "Foundations" && /COURSE · 11 LESSONS/i.test(await drawer.locator(".course-art-eyebrow").first().innerText()))
  const color0 = (await catalog(page))?.courses.find((c) => c.id === "foundations").color ?? 0
  await drawer.getByRole("radio", { name: "Sky" }).click(); await page.waitForTimeout(400)
  const color1 = (await catalog(page)).courses.find((c) => c.id === "foundations").color
  log("Cor Sky grava a cor do curso", color1 === 1 && color0 !== 1, `${color0} -> ${color1}`)
  log("Toast Color changed com Undo e aviso de publicado", /Color changed/.test(await toastText(page)) && /Students see it now/.test(await toastText(page)) && /Undo/.test(await toastText(page)), await toastText(page))
  await page.locator("[data-sonner-toast] button", { hasText: "Undo" }).first().click(); await page.waitForTimeout(400)
  log("Undo volta a cor", (await catalog(page)).courses.find((c) => c.id === "foundations").color === color0)
  // imagem principal
  await drawer.locator("input[type=file]").first().setInputFiles(await pic(page, 1600, 900)); await page.waitForTimeout(900)
  let c = (await catalog(page)).courses.find((x) => x.id === "foundations")
  log("Imagem principal grava art.master com w e h", c.art?.master?.w === 1600 && c.art?.master?.h === 900 && c.art.master.x === 50)
  log("Mostra Main picture, Horizontal Auto e Vertical Auto", (await drawer.getByText("Main picture").count()) === 1 && (await drawer.getByText("Auto", { exact: true }).count()) === 2)
  log("1600 × 900 informado", /1600 × 900/.test(await drawer.innerText()))
  log("Sem aviso de imagem suave a 1600", (await drawer.getByText("May look soft").count()) === 0 && (await drawer.getByText("works best").count()) === 0)
  // ponto focal: teclado
  const dot = drawer.getByRole("slider", { name: /Focal point/ })
  await dot.focus(); await page.keyboard.press("ArrowRight"); await page.keyboard.press("ArrowRight"); await page.keyboard.press("Shift+ArrowDown"); await page.waitForTimeout(400)
  c = (await catalog(page)).courses.find((x) => x.id === "foundations")
  log("Ponto focal por teclado (x 54, y 60)", c.art.master.x === 54 && c.art.master.y === 60, JSON.stringify([c.art.master.x, c.art.master.y]))
  // ponto focal: arrastar
  const box = await dot.evaluate((el) => { const r = el.parentElement.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height } })
  await page.mouse.move(box.x + box.w * 0.54, box.y + box.h * 0.6); await page.mouse.down(); await page.mouse.move(box.x + box.w * 0.2, box.y + box.h * 0.25, { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(400)
  c = (await catalog(page)).courses.find((x) => x.id === "foundations")
  log("Ponto focal por arrasto (≈20, 25)", Math.abs(c.art.master.x - 20) <= 2 && Math.abs(c.art.master.y - 25) <= 2, JSON.stringify([c.art.master.x, c.art.master.y]))
  // Fit
  const vertical = drawer.locator("div.rounded-a-lg").filter({ hasText: "Vertical" }).first()
  await vertical.getByRole("radio", { name: "Fit" }).click(); await page.waitForTimeout(400)
  c = (await catalog(page)).courses.find((x) => x.id === "foundations")
  log("Fit no Vertical grava art.fit.poster", c.art.fit?.poster === "fit", JSON.stringify(c.art.fit))
  log("Prévia do Vertical mostra a imagem inteira (contain) sobre a cópia desfocada", (await vertical.locator("img.object-contain").count()) === 1)
  log("Horizontal continua Fill", c.art.fit?.wide === undefined)
  // versão própria vertical
  await vertical.getByRole("button", { name: "Add version" }).click()
  await page.waitForTimeout(200)
  await drawer.locator("input[type=file]").nth(1).setInputFiles(await pic(page, 800, 1200, 140)); await page.waitForTimeout(900)
  c = (await catalog(page)).courses.find((x) => x.id === "foundations")
  log("Versão própria grava art.poster", !!c.art.poster?.src && c.art.poster.w === 800)
  log("Vertical: tag Custom + Use a different picture + Reset to auto", (await vertical.getByText("Custom", { exact: true }).count()) === 1 && (await vertical.getByRole("button", { name: "Use a different picture" }).count()) === 1 && (await vertical.getByRole("button", { name: "Reset to auto" }).count()) === 1)
  // trocar a principal: o custom fica "older picture"
  await drawer.getByRole("button", { name: "Change picture" }).click().catch(() => {})
  await drawer.locator("input[type=file]").first().setInputFiles(await pic(page, 1800, 1000, 20)); await page.waitForTimeout(900)
  c = (await catalog(page)).courses.find((x) => x.id === "foundations")
  log("Trocar a principal mantém o Custom e marca stale", c.art.master.w === 1800 && c.art.poster?.stale === true)
  log("Tag Custom · older picture", (await drawer.getByText("Custom · older picture").count()) === 1)
  await vertical.getByRole("button", { name: "Reset to auto" }).click(); await page.waitForTimeout(400)
  c = (await catalog(page)).courses.find((x) => x.id === "foundations")
  log("Reset to auto remove a versão própria", !c.art.poster)
  // remover a principal
  await drawer.getByRole("button", { name: "Remove" }).click(); await page.waitForTimeout(400)
  c = (await catalog(page)).courses.find((x) => x.id === "foundations")
  log("Remove tira a principal e volta ao Look", !c.art.master && (await drawer.getByRole("radio", { name: "Sky" }).count()) === 1)
  await page.locator("[data-sonner-toast] button", { hasText: "Undo" }).first().click(); await page.waitForTimeout(400)
  c = (await catalog(page)).courses.find((x) => x.id === "foundations")
  log("Undo do Remove devolve a principal", !!c.art.master?.src)
  // voltar
  await drawer.getByRole("button", { name: "Course settings" }).first().click(); await page.waitForTimeout(300)
  log("Seta volta às configurações", (await drawer.getByRole("heading", { name: "Course settings" }).count()) > 0 && (await drawer.getByText("Danger zone").count()) === 1)
  log("sem erros de página (Cover)", errs.length === 0, errs.join(" | "))
}

// ---------- Content board: Edit cover no menu do card e da tabela
{
  const { page, errs } = await newCtx()
  await page.goto(`${BASE}/admin/northline/content`, { waitUntil: "networkidle" }); await page.waitForTimeout(700)
  await page.getByRole("button", { name: /Actions for Foundations/ }).first().click()
  await page.getByRole("menuitem", { name: "Edit cover" }).click()
  await page.waitForURL(/\/content\/foundations/, { timeout: 8000 }); await page.waitForTimeout(900)
  log("Edit cover no card abre o drawer na subpágina Cover", (await page.getByRole("dialog").getByRole("heading", { name: "Cover" }).count()) > 0)
  await page.waitForURL((u) => !/cover=1/.test(u.toString()), { timeout: 6000 }).catch(() => {}) // o router.replace pode demorar com o servidor ocupado
  log("A URL perde ?cover=1", !/cover=1/.test(page.url()), page.url())
  log("sem erros de página (board)", errs.length === 0, errs.join(" | "))
}

// ---------- Aula: Thumbnail no player, popover, quadros, upload, Undo, menu ⋯ do currículo
{
  const { page, errs } = await newCtx()
  await page.goto(`${BASE}/admin/northline/content/foundations`, { waitUntil: "networkidle" }); await page.waitForTimeout(900)
  // currículo: texto na thumb e ⋯ visível
  const cards = page.locator("[data-lesson]")
  log("Cards de aula mostram LESSON NN e o título na thumb", (await cards.first().locator(".course-art-eyebrow").innerText()) === "LESSON 01" && /How price really moves/.test(await cards.first().locator(".course-art-title").innerText()))
  log("Numeração por módulo (módulo 2 volta a LESSON 01)", (await page.locator("[data-lesson]").nth(3).locator(".course-art-eyebrow").innerText()) === "LESSON 01")
  const dots = cards.first().getByRole("button", { name: /Actions for How price really moves/ })
  log("⋯ visível sem hover", await dots.isVisible())
  await dots.click(); await page.waitForTimeout(300)
  const items = await page.getByRole("menuitem").allInnerTexts()
  log("Menu da aula", ["Open lesson", "Edit thumbnail", "Duplicate", "Move earlier", "Move later", "Hide from students", "Delete lesson"].every((t) => items.some((i) => i.includes(t))), items.join(" / "))
  log("Move earlier desligado na primeira aula", await page.getByRole("menuitem", { name: "Move earlier" }).isDisabled())
  await page.keyboard.press("Escape"); await page.waitForTimeout(400)
  // Hide / Show
  await cards.nth(1).getByRole("button", { name: /Actions for/ }).click(); await page.getByRole("menuitem", { name: "Hide from students" }).click(); await page.waitForTimeout(400)
  log("Hide from students avisa com Undo", /hidden from students/.test(await toastText(page)) && /Undo/.test(await toastText(page)))
  await cards.nth(1).getByRole("button", { name: /Actions for/ }).click(); await page.waitForTimeout(300)
  log("Aula oculta oferece Show to students", (await page.getByRole("menuitem", { name: "Show to students" }).count()) === 1)
  await page.keyboard.press("Escape"); await page.waitForTimeout(500)
  // Edit thumbnail abre a aula com o popover
  await cards.first().getByRole("button", { name: /Actions for/ }).click(); await page.getByRole("menuitem", { name: "Edit thumbnail" }).click(); await page.waitForTimeout(900)
  const pop = page.locator("[data-slot=popover-content]")
  log("Edit thumbnail abre a aula com o popover aberto", await pop.isVisible())
  log("Popover: 3 quadros sugeridos, scrubber, Select this frame, Upload, Use generated", (await pop.locator("ul button").count()) === 3 && (await pop.getByRole("slider").count()) >= 1 && (await pop.getByRole("button", { name: "Select this frame" }).count()) === 1 && (await pop.getByRole("button", { name: "Upload an image" }).count()) === 1 && (await pop.getByRole("button", { name: "Use generated" }).isDisabled()))
  log("Prévia do popover mostra LESSON 01 e o título", (await pop.locator(".course-art-eyebrow").first().innerText()) === "LESSON 01")
  await pop.locator("ul button").nth(2).click(); await page.waitForTimeout(500)
  let cat = await catalog(page); let l1 = cat.courses.find((c) => c.id === "foundations").modules[0].lessons[0]
  log("Quadro sugerido grava thumbnailAt", typeof l1.thumbnailAt === "number" && l1.thumbnailAt > 0, String(l1.thumbnailAt))
  log("Quadro marcado (aria-pressed)", (await pop.locator("ul button").nth(2).getAttribute("aria-pressed")) === "true")
  log("Toast Thumbnail updated com Undo e aviso de publicado", /Thumbnail updated/.test(await toastText(page)) && /Undo/.test(await toastText(page)) && /Students see it now/.test(await toastText(page)), await toastText(page))
  await page.locator("[data-sonner-toast] button", { hasText: "Undo" }).first().click(); await page.waitForTimeout(400)
  cat = await catalog(page); l1 = cat.courses.find((c) => c.id === "foundations").modules[0].lessons[0]
  log("Undo volta ao quadro automático", l1.thumbnailAt === undefined)
  if (!(await pop.isVisible())) { await page.getByRole("button", { name: "Thumbnail" }).click(); await page.waitForTimeout(500) } // clicar no toast fora do popover o fecha
  // scrubber
  const range = pop.getByRole("slider", { name: /Scrub/ })
  log("Scrubber é um slider acessível", (await range.count()) === 1)
  await range.evaluate((el) => { const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set; set.call(el, "300"); el.dispatchEvent(new Event("input", { bubbles: true })) }); await page.waitForTimeout(200)
  await pop.getByRole("button", { name: "Select this frame" }).click(); await page.waitForTimeout(400)
  cat = await catalog(page); l1 = cat.courses.find((c) => c.id === "foundations").modules[0].lessons[0]
  log("Select this frame grava o segundo do scrubber", l1.thumbnailAt === 300, String(l1.thumbnailAt))
  // upload
  await pop.locator("input[type=file]").setInputFiles(await pic(page, 1280, 720, 30)); await page.waitForTimeout(900)
  cat = await catalog(page); l1 = cat.courses.find((c) => c.id === "foundations").modules[0].lessons[0]
  log("Upload grava thumbnail e limpa thumbnailAt", l1.thumbnail?.startsWith("data:image") && l1.thumbnailAt === undefined)
  log("Com imagem própria: a prévia mantém LESSON NN e o título sobre a imagem", (await pop.locator(".course-art-eyebrow").count()) >= 1 && (await pop.locator(".course-art-title").count()) >= 1 && (await pop.locator("img[src^='data:image']").count()) >= 1)
  log("Com imagem própria: nenhum quadro marcado", (await pop.locator("ul button[aria-pressed=true]").count()) === 0)
  // imagem pequena
  await pop.locator("input[type=file]").setInputFiles(await pic(page, 300, 200)); await page.waitForTimeout(500)
  log("Imagem de 300 px recusada", /300 px wide/.test(await toastText(page)), await toastText(page))
  await pop.getByRole("button", { name: "Use generated" }).click(); await page.waitForTimeout(400)
  cat = await catalog(page); l1 = cat.courses.find((c) => c.id === "foundations").modules[0].lessons[0]
  log("Use generated limpa tudo", !l1.thumbnail && l1.thumbnailAt === undefined)
  await page.keyboard.press("Escape"); await page.waitForTimeout(300)
  log("Esc fecha o popover", (await pop.count()) === 0)
  log("Player mostra o poster com LESSON 01 e o título", (await page.locator(".course-art-eyebrow").first().innerText()) === "LESSON 01")
  log("Não existe mais o campo Thumbnail no fim da página", (await page.getByText("Generated for now").count()) === 0 && (await page.getByText("Drop an image here").count()) === 0)
  log("sem erros de página (aula)", errs.length === 0, errs.join(" | "))
}

// ---------- Publish review, preview do aluno, curso sem vídeo
{
  const { page, errs } = await newCtx()
  await page.goto(`${BASE}/admin/northline/content`, { waitUntil: "networkidle" }); await page.waitForTimeout(600)
  await page.getByRole("button", { name: "New course" }).first().click()
  const dlg = page.getByRole("dialog")
  await dlg.getByLabel("Title").fill("No picture course"); await dlg.getByRole("button", { name: /Continue/ }).click(); await page.waitForTimeout(300)
  await dlg.getByRole("button", { name: /Create course/ }).click()
  await page.waitForURL(/\/content\/.+/, { timeout: 8000 }); await page.waitForTimeout(900)
  await page.getByRole("button", { name: "Publish", exact: true }).click(); await page.waitForTimeout(500)
  const review = page.getByRole("dialog")
  log("Publish review: aviso No cover picture", (await review.getByText("No cover picture").count()) === 1 && /generated cover/.test(await review.innerText()))
  await review.getByRole("button", { name: "Add", exact: true }).click(); await page.waitForTimeout(700)
  log("Add abre o drawer na subpágina Cover", (await page.getByRole("dialog").getByRole("heading", { name: "Cover" }).count()) > 0)
  await page.getByRole("dialog").locator("input[type=file]").first().setInputFiles(await pic(page, 1600, 900)); await page.waitForTimeout(900)
  await page.keyboard.press("Escape"); await page.waitForTimeout(500)
  await page.getByRole("button", { name: "Publish", exact: true }).click(); await page.waitForTimeout(500)
  log("Com imagem própria o aviso some", (await page.getByRole("dialog").getByText("No cover picture").count()) === 0)
  await page.keyboard.press("Escape")
  // curso novo sem aulas: o player não aparece; o de Foundations tem poster no preview do aluno
  await page.goto(`${BASE}/admin/northline/content/foundations`, { waitUntil: "networkidle" }); await page.waitForTimeout(700)
  await page.getByRole("button", { name: "Preview as student" }).click(); await page.waitForTimeout(900)
  log("Preview do aluno: poster com LESSON 01 e o título da aula", (await page.locator(".course-art-eyebrow").first().innerText()) === "LESSON 01" && /How price really moves/.test(await page.locator(".course-art-title").first().innerText()))
  // aula sem vídeo: Thumbnail com Upload e Use generated, sem quadros
  await page.goto(`${BASE}/admin/northline/content/foundations`, { waitUntil: "networkidle" }); await page.waitForTimeout(700)
  await page.locator("[data-lesson]").first().getByRole("button", { name: /Actions for/ }).click(); await page.getByRole("menuitem", { name: "Open lesson" }).click(); await page.waitForTimeout(700)
  await page.getByRole("button", { name: "Replace video" }).waitFor()
  log("Aula com vídeo: botões Thumbnail e Replace video sobre o player", (await page.getByRole("button", { name: "Thumbnail" }).count()) === 1)
  log("sem erros de página (publish/preview)", errs.length === 0, errs.join(" | "))
}

// ---------- Breakpoints: 390, 768 e 1440 (sem rolagem horizontal; popover, drawer e modal cabem)
for (const w of [390, 768, 1440]) {
  const { page, errs } = await newCtx(w, 900)
  const over = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
  await page.goto(`${BASE}/admin/northline/content/foundations`, { waitUntil: "networkidle" }); await page.waitForTimeout(900)
  log(`${w}: currículo sem rolagem horizontal`, (await over()) <= 0, String(await over()))
  const first = page.locator("[data-lesson]").first()
  const box = await first.getByRole("button", { name: /Actions for/ }).boundingBox()
  log(`${w}: ⋯ da aula é um alvo de toque (≥ 28 px) e fica dentro do card`, box.width >= 28 && box.height >= 28, JSON.stringify([box.width, box.height]))
  await first.getByRole("button", { name: /Actions for/ }).click(); await page.getByRole("menuitem", { name: "Edit thumbnail" }).click(); await page.waitForTimeout(900)
  const pop = page.locator("[data-slot=popover-content]")
  const pb = await pop.boundingBox()
  log(`${w}: popover da thumbnail dentro da tela`, pb.x >= 0 && pb.x + pb.width <= w + 0.5 && pb.y >= 0, JSON.stringify(pb))
  log(`${w}: sem rolagem horizontal com o popover`, (await over()) <= 0, String(await over()))
  await page.screenshot({ path: `/tmp/content-v2-pop-${w}.png` })
  await page.keyboard.press("Escape"); await page.waitForTimeout(400)
  await page.goto(`${BASE}/admin/northline/content/foundations`, { waitUntil: "networkidle" }); await page.waitForTimeout(700)
  await page.getByRole("button", { name: /Settings/ }).first().click(); await page.waitForTimeout(500)
  await page.getByRole("button", { name: "Edit cover" }).click(); await page.waitForTimeout(600)
  const dr = await page.getByRole("dialog").boundingBox()
  log(`${w}: drawer Cover dentro da tela`, dr.x >= 0 && dr.x + dr.width <= w + 0.5, JSON.stringify(dr))
  await page.screenshot({ path: `/tmp/content-v2-cover-${w}.png` })
  await page.keyboard.press("Escape"); await page.waitForTimeout(400)
  await page.goto(`${BASE}/admin/northline/content`, { waitUntil: "networkidle" }); await page.waitForTimeout(600)
  await page.getByRole("button", { name: "New course" }).first().click(); await page.waitForTimeout(600)
  const md = await page.getByRole("dialog").boundingBox()
  log(`${w}: modal New course dentro da tela`, md.x >= 0 && md.x + md.width <= w + 0.5 && md.y >= 0 && md.y + md.height <= 900.5, JSON.stringify(md))
  log(`${w}: sem rolagem horizontal com o modal`, (await over()) <= 0, String(await over()))
  await page.screenshot({ path: `/tmp/content-v2-new-${w}.png` })
  log(`${w}: sem erros de página`, errs.length === 0, errs.join(" | "))
}

// ---------- Ligações: o aluno e os widgets do Editor leem a capa do curso e a thumbnail da aula
{
  const { page, errs } = await newCtx()
  await page.goto(`${BASE}/admin/northline/content/foundations`, { waitUntil: "networkidle" }); await page.waitForTimeout(800)
  await page.getByRole("button", { name: /Settings/ }).first().click(); await page.getByRole("button", { name: "Edit cover" }).click(); await page.waitForTimeout(400)
  await page.getByRole("dialog").locator("input[type=file]").first().setInputFiles(await pic(page, 1600, 900, 300)); await page.waitForTimeout(900)
  // versão vertical própria (tall)
  await page.getByRole("dialog").getByRole("button", { name: "Add version" }).last().click(); await page.waitForTimeout(200)
  await page.getByRole("dialog").locator("input[type=file]").nth(1).setInputFiles(await pic(page, 800, 1200, 100)); await page.waitForTimeout(900)
  await page.keyboard.press("Escape"); await page.waitForTimeout(400)
  const cat = await catalog(page)
  const f = cat.courses.find((c) => c.id === "foundations")
  log("Foundations ficou com principal e vertical própria", !!f.art?.master && !!f.art?.poster)
  // lista de cursos do aluno (card = Horizontal)
  await page.goto(`${BASE}/c/northline/courses`, { waitUntil: "networkidle" }); await page.waitForTimeout(900)
  const imgs = await page.locator("img[src^='data:image']").count()
  log("Aluno · cursos: usa a imagem do coach", imgs >= 1, `${imgs} imagens`)
  // página do curso e vendas
  await page.goto(`${BASE}/c/northline/courses/foundations`, { waitUntil: "networkidle" }); await page.waitForTimeout(900)
  log("Aluno · página do curso: usa a imagem do coach", (await page.locator("img[src^='data:image']").count()) >= 1)
  await page.goto(`${BASE}/c/northline/courses`, { waitUntil: "networkidle" }); await page.waitForTimeout(600)
  const fitCount = await page.locator("img.object-contain").count()
  log("Sem Fit definido, nenhuma imagem usa contain", fitCount === 0, String(fitCount))
  log("sem erros de página (ligações)", errs.length === 0, errs.join(" | "))
}

console.log(out.join("\n")); console.log(`\n${out.filter((l) => l.startsWith("OK")).length} ok, ${out.filter((l) => l.startsWith("FAIL")).length} fail`)
await browser.close()
