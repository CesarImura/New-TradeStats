// Livestreams: as regras (sem navegador) e os cenários de erro e de acerto na tela. Lista em docs/livestreams.md.
// Só as regras:  node scripts/livestreams-flow.mjs rules
// Regras + tela: CHROME_PATH="<Chrome for Testing>" node scripts/livestreams-flow.mjs [largura]   (servidor em localhost:3000, um tamanho por vez)
// As regras importam src/lib/data/livestream-rules.ts direto: precisa de Node 22.18 ou mais novo (tira os tipos sozinho).
import { createRequire } from "node:module"
import { fileURLToPath } from "node:url"
import { dirname, join } from "node:path"

const res = []
const ok = (n, c, x = "") => res.push((c ? "OK   " : "FAIL ") + n + " " + x)
const root = join(dirname(fileURLToPath(import.meta.url)), "..")
process.on("uncaughtException", (e) => { console.log(res.join("\n")); console.log("CRASH", e.message.split("\n")[0]); process.exit(1) })
const R = await import(join(root, "src/lib/data/livestream-rules.ts"))

const NOW = new Date(2025, 10, 12, 10, 23)
const d = (s) => { const [a, t = "00:00"] = s.split("T"); const [y, m, day] = a.split("-").map(Number); const [h, mi] = t.split(":").map(Number); return new Date(y, m - 1, day, h, mi) }
const busy = (title, s, e) => ({ title, start: d(s), end: d(e) })
const form = (o = {}) => ({ title: "Test", startsAt: "2025-11-15T10:00", tiers: [], pickingTiers: false, addToCourse: false, courseId: "", moduleId: "", ...o })
const ctx = (o = {}) => ({ now: NOW, others: [], checkPast: true, ...o })

// LS-N: o formulário
ok("LS-N1 título vazio", !!R.streamProblems(form({ title: "  " }), ctx()).title)
ok("LS-N2 horário que já passou", !!R.streamProblems(form({ startsAt: "2025-11-10T09:00" }), ctx()).start)
ok("LS-N2 live existente que não mexe no horário não reclama", !R.streamProblems(form({ startsAt: "2025-11-10T09:00" }), ctx({ checkPast: false })).start)
ok("LS-N2 sem horário", !!R.streamProblems(form({ startsAt: "" }), ctx()).start)
ok("LS-N3 Pick tiers sem nenhum tier", !!R.streamProblems(form({ pickingTiers: true }), ctx()).tiers && !R.streamProblems(form({ pickingTiers: true, tiers: ["desk"] }), ctx()).tiers)
ok("LS-N4 duplicado (mesmo título e horário) bloqueia", !!R.streamProblems(form(), ctx({ others: [busy("test", "2025-11-15T10:00", "2025-11-15T11:00")] })).duplicate)
ok("LS-N4 mesmo título em outro horário passa", !R.streamProblems(form(), ctx({ others: [busy("Test", "2025-11-16T10:00", "2025-11-16T11:00")] })).duplicate)
ok("LS-N5 conflito só avisa", R.streamConflicts(form(), 60, [busy("NY open", "2025-11-15T09:30", "2025-11-15T10:30")]).length === 1 && !R.streamProblems(form(), ctx({ others: [busy("NY open", "2025-11-15T09:30", "2025-11-15T10:30")] })).duplicate)
ok("LS-N5 sem sobreposição, sem aviso", R.streamConflicts(form(), 60, [busy("NY open", "2025-11-15T11:00", "2025-11-15T12:00")]).length === 0)
ok("LS-N6 Add to course sem curso ou módulo", !!R.streamProblems(form({ addToCourse: true }), ctx()).course && !R.streamProblems(form({ addToCourse: true, courseId: "c1", moduleId: "m1" }), ctx()).course)

// LS-S: o estúdio
ok("LS-S1 uma live por vez", !!R.goLiveProblem([{ id: "a", title: "A", state: "live" }, { id: "b", title: "B", state: "scheduled" }], "b") && !R.goLiveProblem([{ id: "a", title: "A", state: "live" }], "a") && !R.goLiveProblem([{ id: "b", title: "B", state: "scheduled" }], "b"))
ok("LS-S2 sem rede: não alcança o OBS", R.checkOutcome({ online: false, title: "x", tries: 0, staleKey: false }) === "offline")
ok("LS-S3 título com 'no signal': sem vídeo na 1ª vez, ok na 2ª", R.checkOutcome({ online: true, title: "No signal test", tries: 0, staleKey: false }) === "no-video" && R.checkOutcome({ online: true, title: "No signal test", tries: 1, staleKey: false }) === "ok")
ok("LS-S4 chave nova: OBS ainda usa a antiga na 1ª vez", R.checkOutcome({ online: true, title: "x", tries: 0, staleKey: true }) === "old-key" && R.checkOutcome({ online: true, title: "x", tries: 1, staleKey: true }) === "ok")
ok("LS-S5 conexão normal", R.checkOutcome({ online: true, title: "Weekly", tries: 0, staleKey: false }) === "ok")
ok("LS-S6 gravação: 'no recording' falha na 1ª vez, ok no Try again", R.recordingOutcome("No recording test", 0) === "failed" && R.recordingOutcome("No recording test", 1) === "ready" && R.recordingOutcome("Weekly", 0) === "ready")

// LS-T: quem pode ver (mesma regra dos Downloads)
const order = ["core", "desk", "pro"]
ok("LS-T1 sem tiers: todos", R.tierOpens([], "core", order))
ok("LS-T2 desk: core não vê, desk e pro veem", !R.tierOpens(["desk"], "core", order) && R.tierOpens(["desk"], "desk", order) && R.tierOpens(["desk"], "pro", order))
ok("LS-T3 sem tier do aluno: bloqueado", !R.tierOpens(["desk"], undefined, order))
ok("LS-T4 'Included in' nomeia o tier mais baixo", R.unlockTier(["pro", "desk"], order) === "desk")

// ---------- na tela (só quando não é "rules")
if (process.argv[2] !== "rules") {
  const require = createRequire(import.meta.url)
  const { chromium } = require("playwright-core")
  const BASE = "http://localhost:3000"
  const width = Number(process.argv[2] || 1440)
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined })
  const p = await (await b.newContext({ viewport: { width, height: 900 } })).newPage()
  const errs = []
  p.on("pageerror", (e) => errs.push(e.message))
  const go = async (u) => { await p.goto(BASE + u, { waitUntil: "domcontentloaded" }); await p.waitForTimeout(2500) }
  const has = async (t) => (await p.getByText(t).count()) > 0
  const dlg = () => p.getByRole("dialog")
  const fill = async (title, start) => {
    await dlg().getByPlaceholder("London open breakdown").fill(title)
    await dlg().getByLabel("Starts").fill(start)
  }
  const schedule = async () => { await dlg().getByRole("button", { name: "Schedule", exact: true }).click(); await p.waitForTimeout(300) }
  const open = async () => { await p.getByRole("button", { name: "Schedule a livestream" }).first().click(); await p.waitForTimeout(400) }
  const noOverflow = async (n) => ok(n, (await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)))
  const makeAndOpen = async (title) => {
    await go("/admin/kairo/livestreams")
    await open(); await fill(title, "2025-11-12T12:00"); await schedule(); await p.waitForTimeout(500)
    // O aviso "Livestream scheduled" cobre o botão em telas estreitas (e pausa enquanto o mouse está em cima): tira o mouse e espera sumir.
    await p.mouse.move(2, 2); await p.getByText("Livestream scheduled").waitFor({ state: "detached", timeout: 15000 }).catch(() => {})
    // A nova live é a mais próxima: fica no cartão "Next livestream".
    await p.getByRole("region", { name: "Next livestream" }).getByRole("button", { name: /Open studio/ }).click(); await p.waitForTimeout(1500)
  }
  const connect = async () => {
    await p.getByRole("button", { name: /Check the connection/ }).click(); await p.waitForTimeout(1800)
  }

  await go("/admin/kairo/livestreams")
  // LS-N1/N2 na tela
  await open(); await fill("", "2025-11-10T09:00"); await schedule()
  ok("LS-N1/N2 tela: título vazio e horário passado mostram o erro e o modal não fecha", (await has("Add a title.")) && (await has("That time has passed")) && (await dlg().count()) === 1)
  // LS-N4 duplicado
  await fill("NY open, live trading", "2025-11-13T15:30"); await schedule()
  ok("LS-N4 tela: duplicado bloqueia", await has("is already scheduled at that time"))
  // LS-N5 conflito
  await fill("Overlap test", "2025-11-14T09:30"); await p.waitForTimeout(300)
  ok("LS-N5 tela: conflito avisa e deixa agendar", await has("You can still schedule it"))
  // LS-N7 falha e Try again
  await fill("Fail test", "2025-11-16T10:00"); await schedule()
  ok("LS-N7 tela: falha mostra Try again", (await has("Couldn't save")) && (await dlg().getByRole("button", { name: "Try again" }).count()) > 0)
  await dlg().getByPlaceholder("London open breakdown").fill("Sunday review"); await schedule(); await p.waitForTimeout(500)
  ok("LS-N7 tela: depois de renomear, agenda", (await dlg().count()) === 0 && (await has("Livestream scheduled")))
  await noOverflow("LS-L1 tela: sem rolagem horizontal da página")

  // LS-S na tela: OBS sem vídeo, depois certo, live, encerrar com confirmação
  await makeAndOpen("No signal test")
  ok("LS-S3 tela: Go live começa desabilitado", await p.getByRole("button", { name: "Go live" }).isDisabled())
  await connect()
  ok("LS-S3 tela: sem vídeo mostra o aviso e Try again", (await has("isn't sending video yet")) && (await p.getByRole("button", { name: "Try again" }).count()) > 0)
  await p.getByRole("button", { name: "Try again" }).click(); await p.waitForTimeout(1800)
  ok("LS-S3 tela: depois do Try again conecta", await has("OBS connected"))
  await p.getByRole("button", { name: "Go live" }).click(); await p.waitForTimeout(600)
  ok("LS-S1 tela: entra no ar", await has("You are live"))
  await p.getByRole("button", { name: "End livestream" }).first().click(); await p.waitForTimeout(400)
  ok("LS-S7 tela: encerrar pede confirmação", (await dlg().getByText("End this livestream?").count()) === 1)
  await dlg().getByRole("button", { name: "Keep streaming" }).click(); await p.waitForTimeout(300)
  ok("LS-S7 tela: Keep streaming mantém no ar", (await p.getByRole("button", { name: "End livestream" }).count()) > 0 && (await dlg().count()) === 0)
  await p.getByRole("button", { name: "End livestream" }).first().click(); await p.waitForTimeout(400)
  await dlg().getByRole("button", { name: "End livestream" }).click(); await p.waitForTimeout(600)
  ok("LS-S7 tela: encerra e começa a gravação", await has("The recording is being made") || (await has("Your recording will appear here")))
  // LS-R1: sai do estúdio e a gravação termina mesmo assim
  await go("/admin/kairo/livestreams")
  await p.getByRole("tab", { name: /Recordings/ }).click(); await p.waitForTimeout(4500)
  ok("LS-R1 tela: a gravação termina fora do estúdio (sem 'Processing…' preso)", !(await has("Processing…")))

  // LS-R2: gravação que falha, Try again, depois certo
  await makeAndOpen("No recording test")
  await connect()
  await p.getByRole("button", { name: "Go live" }).click(); await p.waitForTimeout(600)
  await p.getByRole("button", { name: "End livestream" }).first().click(); await p.waitForTimeout(400)
  await dlg().getByRole("button", { name: "End livestream" }).click(); await p.waitForTimeout(4800)
  ok("LS-R2 tela: gravação falha e mostra Try again", (await has("Couldn't make the recording")) && (await p.getByRole("button", { name: "Save as a lesson" }).first().isDisabled()))
  await p.getByRole("button", { name: "Try again" }).click(); await p.waitForTimeout(4800)
  ok("LS-R2 tela: depois do Try again a gravação fica pronta", (await has("Ready. Students can watch")) && !(await p.getByRole("button", { name: "Save as a lesson" }).first().isDisabled()))
  await noOverflow("LS-L2 tela: estúdio sem rolagem horizontal")

  // LS-T na tela: o aluno
  await go("/c/kairo/live")
  ok("LS-T2 tela: live só de tier mais alto aparece com 'Included in'", await has("Included in"))
  await noOverflow("LS-L3 tela: lista do aluno sem rolagem horizontal")

  ok("sem erros de página", errs.length === 0, errs.slice(0, 2).join(" | "))
  await b.close()
}
console.log(res.join("\n"))
const fails = res.filter((r) => r.startsWith("FAIL")).length
console.log(`${res.length - fails}/${res.length} ok`)
process.exit(fails ? 1 : 0)
