// Ecossistema Content (24/11): Admin → dados → Student e Editor. Cota do navegador, visibilidade, duplicar, widgets com imagem do coach.
// Rodar com o servidor em localhost:3000: node scripts/content-ecosystem.mjs
import { createRequire } from "node:module"
const require = createRequire(import.meta.url)
const { chromium } = require("playwright-core")
const BASE = "http://localhost:3000"
const out = []
const log = (name, ok, extra = "") => out.push(`${ok ? "OK  " : "FAIL"} ${name} ${extra}`)
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? undefined })
const pic = (page, w, h, hue = 210, label = "EDGE TEXT") => page.evaluate(async ([w, h, hue, label]) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h
  const g = c.getContext("2d"); g.fillStyle = `hsl(${hue} 55% 30%)`; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = `${h / 6}px sans-serif`; g.fillText(label, w * 0.03, h * 0.5)
  const url = c.toDataURL("image/jpeg", 0.9); return url.slice(url.indexOf(",") + 1)
}, [w, h, hue, label]).then((b64) => ({ name: `pic-${w}x${h}.jpg`, mimeType: "image/jpeg", buffer: Buffer.from(b64, "base64") }))
const newCtx = async (width = 1440, height = 1000) => {
  const ctx = await browser.newContext({ viewport: { width, height } }); const page = await ctx.newPage(); const errs = []
  page.on("pageerror", (e) => errs.push(String(e).slice(0, 200)))
  page.on("console", (m) => m.type() === "error" && !/Failed to load resource|favicon/.test(m.text()) && errs.push(m.text().slice(0, 200)))
  return { ctx, page, errs }
}
const catalog = (page) => page.evaluate(() => { const k = Object.keys(localStorage).find((x) => /^proto:.*catalog/.test(x) && x.includes("northline")); return k ? JSON.parse(localStorage.getItem(k)) : null })
const toasts = (page) => page.locator("[data-sonner-toast]").allInnerTexts().then((t) => t.join(" | ").replace(/\s+/g, " "))

// ---------- 1. Cota do navegador: a imagem que não cabe não é anunciada como salva
{
  const { page, errs } = await newCtx()
  await page.goto(`${BASE}/admin/northline/content/foundations`, { waitUntil: "networkidle" }); await page.waitForTimeout(800)
  await page.getByRole("button", { name: /Settings/ }).first().click(); await page.getByRole("button", { name: "Edit cover" }).click(); await page.waitForTimeout(400)
  // um primeiro salvamento cria a chave do catálogo; depois enche o resto da cota
  await page.getByRole("dialog").getByRole("radio", { name: "Sky" }).click(); await page.waitForTimeout(400)
  await page.evaluate(() => { const chunk = "x".repeat(200_000); let i = 0; try { for (;;) localStorage.setItem(`filler${i++}`, chunk) } catch { /* cheio */ } for (let n = 0; n < 40; n++) { try { localStorage.setItem(`fill-small${n}`, "y".repeat(2000)) } catch { break } } })
  const before = await catalog(page)
  await page.getByRole("dialog").locator("input[type=file]").first().setInputFiles(await pic(page, 1600, 900))
  await page.waitForTimeout(1200)
  const t = await toasts(page); const after = await catalog(page)
  log("Cota cheia: o navegador avisa que não coube", /full|room|space|too big|cheio|storage/i.test(t), t)
  log("Cota cheia: não anuncia Cover updated", !/Cover updated/.test(t), t)
  log("Cota cheia: o catálogo salvo não ganhou imagem", !after?.courses?.find((c) => c.id === "foundations")?.art?.master && JSON.stringify(before) === JSON.stringify(after))
  log("sem erros de página (cota)", errs.length === 0, errs.join(" | "))
}

// ---------- 2. Visibilidade: o que o coach esconde ou arquiva some do aluno e volta
{
  const { page, errs } = await newCtx()
  await page.goto(`${BASE}/admin/northline/content/foundations`, { waitUntil: "networkidle" }); await page.waitForTimeout(800)
  await page.goto(`${BASE}/c/northline/courses/foundations`, { waitUntil: "networkidle" }); await page.waitForTimeout(800)
  const before = await page.locator("body").innerText()
  log("Aluno vê a aula \"Entries that don't chase\" no curso", /Entries that don't chase/.test(before))
  await page.goto(`${BASE}/admin/northline/content/foundations`, { waitUntil: "networkidle" }); await page.waitForTimeout(800)
  await page.locator("[data-lesson]").nth(3).getByRole("button", { name: /Actions for/ }).click(); await page.waitForTimeout(300)
  await page.getByRole("menuitem", { name: "Hide from students" }).click(); await page.waitForTimeout(600)
  await page.goto(`${BASE}/c/northline/courses/foundations`, { waitUntil: "networkidle" }); await page.waitForTimeout(800)
  log("Aula escondida some da lista do aluno", !/Entries that don't chase/.test(await page.locator("body").innerText()))
  await page.goto(`${BASE}/admin/northline/content/foundations`, { waitUntil: "networkidle" }); await page.waitForTimeout(800)
  await page.locator("[data-lesson]").nth(3).getByRole("button", { name: /Actions for/ }).click(); await page.waitForTimeout(300)
  await page.getByRole("menuitem", { name: "Show to students" }).click(); await page.waitForTimeout(600)
  await page.goto(`${BASE}/c/northline/courses/foundations`, { waitUntil: "networkidle" }); await page.waitForTimeout(800)
  log("Show to students devolve a aula ao aluno", /Entries that don't chase/.test(await page.locator("body").innerText()))
  // arquivar o curso
  await page.goto(`${BASE}/admin/northline/content`, { waitUntil: "networkidle" }); await page.waitForTimeout(800)
  await page.getByRole("button", { name: /Actions for Foundations/ }).first().click(); await page.getByRole("menuitem", { name: /Archive/ }).click(); await page.waitForTimeout(600)
  await page.goto(`${BASE}/c/northline/courses`, { waitUntil: "networkidle" }); await page.waitForTimeout(800)
  log("Curso arquivado some da lista do aluno", !/Foundations/.test(await page.locator("main").innerText()))
  log("sem erros de página (visibilidade)", errs.length === 0, errs.join(" | "))
}

// ---------- 3. Duplicar curso mantém as imagens
{
  const { page, errs } = await newCtx()
  await page.goto(`${BASE}/admin/northline/content/foundations`, { waitUntil: "networkidle" }); await page.waitForTimeout(800)
  await page.getByRole("button", { name: /Settings/ }).first().click(); await page.getByRole("button", { name: "Edit cover" }).click(); await page.waitForTimeout(400)
  await page.getByRole("dialog").locator("input[type=file]").first().setInputFiles(await pic(page, 1600, 900)); await page.waitForTimeout(900)
  await page.getByRole("button", { name: "Course settings" }).first().click(); await page.waitForTimeout(300)
  await page.getByRole("button", { name: "Duplicate" }).click(); await page.waitForTimeout(800)
  const cat = await catalog(page)
  const copy = cat.courses.find((c) => /\(copy\)/.test(c.title))
  log("Duplicar: a cópia leva a imagem principal", !!copy?.art?.master?.src && copy.status === "draft")
  log("Duplicar: a cópia tem outro id", copy && copy.id !== "foundations")
  log("sem erros de página (duplicar)", errs.length === 0, errs.join(" | "))
}

// ---------- 4. Editor: Shelf com a capa (curso) e a thumbnail (aula) do coach, troca de fonte, publicar e ver no aluno
{
  const { page, errs } = await newCtx(1700, 1100)
  // capa vertical e horizontal do curso + thumbnail da primeira aula, no Admin
  await page.goto(`${BASE}/admin/northline/content/foundations`, { waitUntil: "networkidle" }); await page.waitForTimeout(800)
  await page.getByRole("button", { name: /Settings/ }).first().click(); await page.getByRole("button", { name: "Edit cover" }).click(); await page.waitForTimeout(400)
  await page.getByRole("dialog").locator("input[type=file]").first().setInputFiles(await pic(page, 1600, 900, 210)); await page.waitForTimeout(900)
  await page.getByRole("button", { name: "Add version" }).last().click(); await page.getByRole("dialog").locator("input[type=file]").nth(1).setInputFiles(await pic(page, 800, 1200, 20, "VERT")); await page.waitForTimeout(900)
  await page.keyboard.press("Escape"); await page.waitForTimeout(400)
  await page.locator("[data-lesson]").nth(4).getByRole("button", { name: /Actions for/ }).click(); await page.waitForTimeout(300)
  await page.getByRole("menuitem", { name: "Edit thumbnail" }).click(); await page.waitForTimeout(900)
  await page.locator("[data-slot=popover-content] input[type=file]").setInputFiles(await pic(page, 1000, 562, 120, "LESSON PIC")); await page.waitForTimeout(900)
  const cat = await catalog(page); const lesson1 = cat.courses.find((c) => c.id === "foundations").modules.flatMap((m) => m.lessons).find((l) => l.thumbnail) ?? {}
  log("Admin: capa vertical e thumbnail da aula guardadas", !!cat.courses.find((c) => c.id === "foundations").art?.poster && !!lesson1.thumbnail)
  // Editor
  await page.goto(`${BASE}/admin/northline/design`, { waitUntil: "networkidle" }); await page.waitForTimeout(2500)
  await page.getByRole("button", { name: /Page/ }).first().click(); await page.getByRole("menuitem", { name: "Playbook" }).click(); await page.waitForTimeout(1500)
  await page.locator("button[aria-label='Arrange'], button[aria-label*='idget'], button:has-text('Widgets')").first().click().catch(() => {}); await page.waitForTimeout(600)
  await page.getByRole("button", { name: /For this page/ }).click(); await page.waitForTimeout(500)
  await page.getByRole("button", { name: /Shelf/ }).first().click(); await page.waitForTimeout(800)
  await page.getByRole("button", { name: /Add to Playbook/ }).click(); await page.waitForTimeout(1500)
  const shelfImgs = () => page.evaluate(() => { const root = [...document.querySelectorAll("section, div")].find((e) => e.textContent?.startsWith("PLAYBOOKNO. 01") || /^PLAYBOOK\s*NO\. 01/.test(e.textContent ?? "")); const imgs = [...(root ?? document).querySelectorAll("img[src^='data:image']")]; return imgs.map((i) => { const r = i.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), nw: i.naturalWidth, nh: i.naturalHeight } }) })
  const ed1 = await shelfImgs()
  log("Editor: o Shelf de cursos usa a capa vertical do coach (800×1200)", ed1.some((i) => i.nw === 800 && i.nh === 1200), JSON.stringify(ed1.slice(0, 3)))
  log("Editor: o pôster do Shelf mantém 2:3 (sem distorcer)", ed1.filter((i) => i.nw === 800).every((i) => Math.abs(i.w / i.h - 2 / 3) < 0.06), JSON.stringify(ed1.filter((i) => i.nw === 800)))
  // trocar a fonte para Lessons
  await page.getByRole("combobox", { name: "Show" }).click(); await page.getByText("Continue watching", { exact: true }).last().click(); await page.waitForTimeout(1000)
  const ed2 = await shelfImgs()
  log("Editor: fonte Lessons mostra a thumbnail da aula (1000×562) e tira as capas verticais", ed2.some((i) => i.nw === 1000 && i.nh === 562) && ed2.filter((i) => i.nw === 800).length < ed1.filter((i) => i.nw === 800).length, `1000: ${ed2.filter((i) => i.nw === 1000).length}, vertical ${ed1.filter((i) => i.nw === 800).length}→${ed2.filter((i) => i.nw === 800).length}`)
  // forma paisagem do cartão: usa a capa horizontal
  await page.getByRole("combobox", { name: "Show" }).click(); await page.getByText("Courses", { exact: true }).last().click(); await page.waitForTimeout(800)
  await page.getByRole("combobox", { name: "Picture shape" }).click(); await page.getByText("Wide (16:9)", { exact: true }).last().click(); await page.waitForTimeout(900)
  const ed3 = await shelfImgs()
  log("Editor: forma Wide troca a capa vertical pela horizontal", ed3.filter((i) => i.nw === 800).length < ed1.filter((i) => i.nw === 800).length, `vertical ${ed1.filter((i) => i.nw === 800).length}→${ed3.filter((i) => i.nw === 800).length}, 1280 ${ed1.filter((i) => i.nw === 1280).length}→${ed3.filter((i) => i.nw === 1280).length}`)
  // publicar e ver no aluno
  await page.getByRole("button", { name: "Publish", exact: true }).click(); await page.waitForTimeout(800)
  await page.waitForTimeout(1500)
  log("Editor: Publish publica (Published · up to date)", /Published · up to date/.test(await page.locator("body").innerText()))
  await page.goto(`${BASE}/c/northline/courses`, { waitUntil: "networkidle" }); await page.waitForTimeout(1500)
  const stu = await page.evaluate(() => [...document.querySelectorAll("img[src^='data:image']")].map((i) => ({ nw: i.naturalWidth, nh: i.naturalHeight })))
  log("Aluno: página Playbook publicada mostra as imagens do coach", stu.length >= 2, JSON.stringify(stu.slice(0, 4)))
  log("sem erros de página (Editor)", errs.length === 0, errs.join(" | "))
}

// ---------- 5. Editor: esconder, reordenar e apagar cartões; curso arquivado some do Shelf publicado
{
  const { page, errs } = await newCtx(1700, 1100)
  await page.goto(`${BASE}/admin/northline/design`, { waitUntil: "networkidle" }); await page.waitForTimeout(2500)
  await page.getByRole("button", { name: /Page/ }).first().click(); await page.getByRole("menuitem", { name: "Playbook" }).click(); await page.waitForTimeout(1500)
  await page.locator("button[aria-label='Arrange'], button[aria-label*='idget'], button:has-text('Widgets')").first().click().catch(() => {}); await page.waitForTimeout(600)
  await page.getByRole("button", { name: /For this page/ }).click(); await page.waitForTimeout(500)
  await page.getByRole("button", { name: /Shelf/ }).first().click(); await page.waitForTimeout(800)
  await page.getByRole("button", { name: /Add to Playbook/ }).click(); await page.waitForTimeout(1500)
  const posters = () => page.getByText(/^No\. 0\d$/i).count()
  const n0 = await posters()
  log("Shelf novo mostra pôsteres no canvas", n0 >= 3, String(n0))
  await page.getByRole("button", { name: "Hide card" }).first().click(); await page.waitForTimeout(800)
  log("Esconder o primeiro cartão tira pôsteres do canvas", (await posters()) < n0, `${n0}→${await posters()}`)
  await page.getByRole("button", { name: "Move card down" }).first().click().catch(() => {}); await page.waitForTimeout(500)
  await page.getByRole("button", { name: /Add card/ }).click(); await page.waitForTimeout(800)
  log("Add card cria um cartão próprio (New card)", (await page.getByText("New card").count()) >= 1)
  await page.getByRole("button", { name: "Delete card" }).first().click(); await page.waitForTimeout(600)
  log("Delete card apaga o cartão próprio", (await page.getByText("New card", { exact: true }).count()) === 0)
  await page.getByRole("button", { name: "Publish", exact: true }).click(); await page.waitForTimeout(1500)
  await page.goto(`${BASE}/c/northline/courses`, { waitUntil: "networkidle" }); await page.waitForTimeout(1500)
  const stuShelf = () => page.getByText(/^No\. 0\d$/i).count()
  log("Aluno: o Shelf publicado mostra 2 cartões (o escondido não aparece)", (await stuShelf()) === 2, String(await stuShelf()))
  // o coach arquiva um curso do Shelf: some do aluno sem quebrar
  await page.goto(`${BASE}/admin/northline/content`, { waitUntil: "networkidle" }); await page.waitForTimeout(800)
  await page.getByRole("button", { name: /Actions for Price action playbook/ }).first().click(); await page.getByRole("menuitem", { name: /Archive/ }).click(); await page.waitForTimeout(600)
  await page.goto(`${BASE}/c/northline/courses`, { waitUntil: "networkidle" }); await page.waitForTimeout(1500)
  log("Aluno: curso arquivado sai do Shelf publicado, sem erro", (await stuShelf()) === 1 && errs.length === 0, `${await stuShelf()} / ${errs.join(" | ")}`)
}

// ---------- 6. Aluno: o player da aula usa a thumbnail do coach (imagem ou gerada) com número e título
{
  const { page, errs } = await newCtx()
  await page.goto(`${BASE}/admin/northline/content/foundations`, { waitUntil: "networkidle" }); await page.waitForTimeout(800)
  await page.locator("[data-lesson]").nth(3).getByRole("button", { name: /Actions for/ }).click(); await page.getByRole("menuitem", { name: "Edit thumbnail" }).click(); await page.waitForTimeout(700)
  await page.locator("[data-slot=popover-content] input[type=file]").setInputFiles(await pic(page, 1280, 720, 30, "THUMB")); await page.waitForTimeout(900)
  const cat = await catalog(page); const lesson = cat.courses.find((c) => c.id === "foundations").modules.flatMap((m) => m.lessons).find((l) => l.thumbnail)
  await page.goto(`${BASE}/c/northline/courses/foundations/${lesson.id}`, { waitUntil: "networkidle" }); await page.waitForTimeout(1500)
  const player = page.locator(".group\\/player")
  log("Aluno · player da aula mostra a imagem do coach", (await player.locator("img[src^='data:image']").count()) === 1)
  log("Aluno · poster com LESSON NN e o título", /LESSON 04/.test(await player.locator(".course-art-eyebrow").innerText()) && (await player.locator(".course-art-title").innerText()) === lesson.title)
  await player.getByRole("button", { name: "Play" }).first().click(); await page.waitForTimeout(600)
  log("Aluno · ao tocar, o texto do poster some", (await player.locator(".course-art-title").count()) === 0)
  // aula sem imagem: poster gerado
  const other = cat.courses.find((c) => c.id === "foundations").modules[0].lessons[0].id
  await page.goto(`${BASE}/c/northline/courses/foundations/${other}`, { waitUntil: "networkidle" }); await page.waitForTimeout(1500)
  log("Aluno · sem imagem, o player mostra a capa gerada da aula", (await page.locator(".group\\/player .course-art").count()) >= 1)
  log("sem erros de página (player do aluno)", errs.length === 0, errs.join(" | "))
}

console.log(out.join("\n")); console.log(`\n${out.filter((l) => l.startsWith("OK")).length} ok, ${out.filter((l) => l.startsWith("FAIL")).length} fail`)
await browser.close()
