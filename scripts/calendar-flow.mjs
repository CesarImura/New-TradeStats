// Calendar: as regras (sem navegador) e os cenários de erro e de acerto na tela. Lista em docs/calendar.md.
// Só as regras:  node scripts/calendar-flow.mjs rules
// Regras + tela: CHROME_PATH="<Chrome for Testing>" node scripts/calendar-flow.mjs [largura]   (servidor em localhost:3000, um tamanho por vez)
// As regras importam src/lib/data/schedule-rules.ts direto: precisa de Node 22.18 ou mais novo (tira os tipos sozinho).
import { createRequire } from "node:module"
import { fileURLToPath } from "node:url"
import { dirname, join } from "node:path"

const res = []
const ok = (n, c, x = "") => res.push((c ? "OK   " : "FAIL ") + n + " " + x)
const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const R = await import(join(root, "src/lib/data/schedule-rules.ts"))

const NOW = new Date(2025, 10, 12, 10, 23)
const ev = (o = {}) => ({ id: "e1", kind: "live", title: "Test", start: "2025-11-15T10:00", minutes: 60, repeat: "none", tiers: [], signedUp: 0, streamed: true, reminders: [], host: "Kairo", ...o })
const ctx = (o = {}) => ({ now: NOW, others: [], pickingTiers: false, checkPast: true, ...o })
const d = (s) => { const [a, t = "00:00"] = s.split("T"); const [y, m, day] = a.split("-").map(Number); const [h, mi] = t.split(":").map(Number); return new Date(y, m - 1, day, h, mi) }
const busy = (title, s, e) => ({ title, start: d(s), end: d(e) })

// CAL-N1 a N6: o formulário de evento
ok("CAL-N1 título vazio", !!R.eventProblems(ev({ title: "   " }), ctx()).title)
ok("CAL-N2 horário que já passou", !!R.eventProblems(ev({ start: "2025-11-10T09:00" }), ctx()).start)
ok("CAL-N2 evento existente que não mexe no horário não reclama", !R.eventProblems(ev({ start: "2025-11-10T09:00" }), ctx({ checkPast: false })).start)
ok("CAL-N3 vagas 0, 2.5 e vazio recusadas", [0, 2.5, NaN].every((s) => !!R.eventProblems(ev({ seats: s }), ctx()).seats) && !R.eventProblems(ev({ seats: 20 }), ctx()).seats)
ok("CAL-N3 preço vazio, texto e zero recusados", ["", "abc", "0", "€0"].every((p) => !!R.eventProblems(ev({ price: p }), ctx()).price))
ok("CAL-N3 preço €49, 49 e 49,50 aceitos", ["€49", "49", "49,50"].every((p) => !R.eventProblems(ev({ price: p }), ctx()).price))
ok("CAL-N4 Pick tiers sem nenhum tier", !!R.eventProblems(ev({ tiers: [] }), ctx({ pickingTiers: true })).tiers && !R.eventProblems(ev({ tiers: ["pro"] }), ctx({ pickingTiers: true })).tiers)
const twin = busy("Test", "2025-11-15T10:00", "2025-11-15T11:00")
ok("CAL-N5 duplicado (mesmo título e horário) bloqueia", !!R.eventProblems(ev(), ctx({ others: [twin] })).duplicate)
ok("CAL-N5 mesmo título em outro horário passa", !R.eventProblems(ev({ start: "2025-11-15T12:00" }), ctx({ others: [twin] })).duplicate)
const other = busy("NY open, live trading", "2025-11-15T09:30", "2025-11-15T11:00")
ok("CAL-N6 conflito só avisa (não bloqueia)", R.eventConflicts(ev(), [other]).length === 1 && !R.eventProblems(ev(), ctx({ others: [other] })).duplicate)
ok("CAL-N6 sem sobreposição, sem aviso", R.eventConflicts(ev({ start: "2025-11-15T11:00" }), [other]).length === 0)
ok("CAL-N7 falha ao salvar: offline ou título com 'fail'", R.saveFails("x", false) && R.saveFails("Fail test", true) && !R.saveFails("Live", true))

// CAL-S1 a S3: série semanal
ok("CAL-S1 editar a sessão de 13/11 e mudar o horário move a série pelo mesmo número de dias", R.shiftSeries("2025-11-06T09:00", "2025-11-13T09:00", "2025-11-14T10:00") === "2025-11-07T10:00")
ok("CAL-S1 só o horário muda: a série começa no mesmo dia", R.shiftSeries("2025-11-06T09:00", "2025-11-13T09:00", "2025-11-13T10:30") === "2025-11-06T10:30")
const skipped = R.skipDay(ev({ repeat: "weekly" }), "2025-11-13")
ok("CAL-S2 cancelar uma sessão só marca o dia", JSON.stringify(skipped.skip) === '["2025-11-13"]' && skipped.repeat === "weekly")
ok("CAL-S2 cancelar o mesmo dia duas vezes não duplica", R.skipDay(skipped, "2025-11-13").skip.length === 1)

// CAL-C1 a C4: chamada 1:1
const bookings = [
  { id: "b1", student: "Lena Ito", start: "2025-11-12T11:00" },
  { id: "b9", student: "Lena Ito", start: "2025-11-26T11:00" },
  { id: "b8", student: "Lena Ito", start: "2025-10-29T11:00" },
  { id: "b2", student: "Alex Moreau", start: "2025-11-14T10:00" },
]
const mine = R.callsInMonth(bookings, "Lena Ito", d("2025-11-12T11:00"))
ok("CAL-C1 chamadas do mês: só as do aluno no mês, em ordem", mine.map((b) => b.id).join() === "b1,b9")
ok("CAL-C2 reagendar sem escolher horário", R.rescheduleProblem("", "2025-11-12T11:00", 30, NOW, []) === "Pick a new time.")
ok("CAL-C2 reagendar para o mesmo horário", !!R.rescheduleProblem("2025-11-12T11:00", "2025-11-12T11:00", 30, NOW, []))
ok("CAL-C2 reagendar para o passado", !!R.rescheduleProblem("2025-11-10T11:00", "2025-11-12T11:00", 30, NOW, []))
ok("CAL-C3 reagendar em cima de outra coisa mostra o quê", /Overlaps NY open, live trading at 09:00/.test(R.rescheduleProblem("2025-11-13T09:30", "2025-11-12T11:00", 30, NOW, [busy("NY open, live trading", "2025-11-13T09:00", "2025-11-13T10:30")]) ?? ""))
ok("CAL-C4 reagendar para um horário livre", R.rescheduleProblem("2025-11-13T12:00", "2025-11-12T11:00", 30, NOW, []) === undefined)

// CAL-A1 a A4: horários da semana
const w = (from, to) => ({ from, to })
ok("CAL-A1 fim antes do início", R.windowProblem(w("12:00", "10:00"), [w("12:00", "10:00")], 0) === "Ends before it starts.")
ok("CAL-A1 horário vazio não vira NaN", R.windowProblem(w("", "10:00"), [w("", "10:00")], 0) === "Set both times." && R.callsInWindow(w("", "10:00"), 30, 10) === 0)
ok("CAL-A2 janelas que se cruzam", !!R.windowProblem(w("10:00", "12:00"), [w("09:00", "11:00"), w("10:00", "12:00")], 1))
ok("CAL-A2 janelas seguidas passam", !R.windowProblem(w("11:00", "12:00"), [w("09:00", "11:00"), w("11:00", "12:00")], 1))
ok("CAL-A3 só as janelas válidas valem para os horários livres", R.usableWindows([w("09:00", "11:00"), w("12:00", "10:00")]).length === 1)
ok("CAL-A3 chamadas por janela", R.callsInWindow(w("10:00", "12:00"), 30, 10) === 3)
ok("CAL-A4 número de chamadas: inteiro de 0 a 31", R.wholeCount(2.5, 31) === 3 && R.wholeCount(9999, 31) === 31 && R.wholeCount(-3, 31) === 0 && R.wholeCount(NaN, 31) === 0)

// CAL-P1: rótulo do período
ok("CAL-P1 semana no mesmo mês", R.weekLabel(d("2025-11-10")) === "10 – 16 Nov 2025")
ok("CAL-P1 semana entre meses", R.weekLabel(d("2026-02-23")) === "23 Feb – 1 Mar 2026")
ok("CAL-P1 semana entre anos", R.weekLabel(d("2025-12-29")) === "29 Dec 2025 – 4 Jan 2026")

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
  const newEvent = async (title, start) => {
    await p.getByRole("button", { name: "New event" }).click(); await p.waitForTimeout(400)
    await dlg().getByPlaceholder("NY open, live trading").fill(title)
    await dlg().getByLabel("Starts").fill(start)
  }
  await go("/admin/kairo/calendar")
  // CAL-N2 na tela
  await newEvent("Past test", "2025-11-10T09:00")
  await dlg().getByRole("button", { name: "Schedule" }).click(); await p.waitForTimeout(300)
  ok("CAL-N2 tela: horário passado mostra o erro e não fecha", (await has("That time has passed")) && (await dlg().count()) === 1)
  // CAL-N5 na tela: o mesmo título e horário de uma sessão existente
  await dlg().getByPlaceholder("NY open, live trading").fill("NY open, live trading")
  await dlg().getByLabel("Starts").fill("2025-11-13T09:00")
  await dlg().getByRole("button", { name: "Schedule" }).click(); await p.waitForTimeout(300)
  ok("CAL-N5 tela: duplicado bloqueia", await has("is already scheduled at that time"))
  // CAL-N6 na tela
  await dlg().getByPlaceholder("NY open, live trading").fill("Overlap test")
  await dlg().getByLabel("Starts").fill("2025-11-13T09:30"); await p.waitForTimeout(300)
  ok("CAL-N6 tela: conflito avisa e deixa agendar", await has("You can still schedule it"))
  // CAL-N7 na tela: falha, Try again, depois dá certo
  await dlg().getByPlaceholder("NY open, live trading").fill("Fail test")
  await dlg().getByLabel("Starts").fill("2025-11-15T10:00")
  await dlg().getByRole("button", { name: "Schedule" }).click(); await p.waitForTimeout(300)
  ok("CAL-N7 tela: falha mostra Try again", (await has("Couldn't save")) && (await dlg().getByRole("button", { name: "Try again" }).count()) > 0)
  await dlg().getByPlaceholder("NY open, live trading").fill("Saturday review")
  await dlg().getByRole("button", { name: "Schedule" }).click(); await p.waitForTimeout(500)
  ok("CAL-N7 tela: depois de renomear, agenda", (await dlg().count()) === 0 && (await has("Scheduled")))
  // CAL-E1 a E4 na tela: a prévia do evento
  await go("/admin/kairo/calendar")
  const workshop = () => p.locator("button", { hasText: "Workshop: order flow" }).first()
  // Em tela estreita a grade rola na horizontal e rolar fecha a prévia (de propósito): leva o evento para a tela, espera a rolagem acabar e toca nele.
  const tap = async (loc) => { await loc.scrollIntoViewIfNeeded(); await p.waitForTimeout(500); const r = await loc.boundingBox(); await p.mouse.click(r.x + r.width / 2, r.y + r.height / 2) }
  await tap(workshop()); await p.waitForTimeout(400)
  const peek = p.getByRole("dialog", { name: /preview/ })
  ok("CAL-E1 prévia mostra data, tipo, quem entra (com alunos) e lembretes", (await peek.getByText(/Thu 13 Nov · 13:00 – 15:00/).count()) === 1 && (await peek.getByText(/Everyone · \d+ students/).count()) === 1 && (await peek.getByText("1 day and 1 hour before").count()) === 1 && (await peek.getByText("Workshop", { exact: true }).count()) === 1)
  ok("CAL-E1 prévia tem Edit, Cancel event e Start live", (await peek.getByRole("button", { name: "Edit" }).count()) === 1 && (await peek.getByRole("button", { name: "Cancel event" }).count()) === 1 && (await peek.getByRole("button", { name: "Start live" }).count()) === 1)
  await p.keyboard.press("Escape"); await p.waitForTimeout(300)
  ok("CAL-E1 Escape fecha a prévia", (await peek.count()) === 0)
  await tap(workshop()); await p.waitForTimeout(300)
  await peek.getByRole("button", { name: "Edit" }).click(); await p.waitForTimeout(500)
  ok("CAL-E2 Edit abre o formulário no dia clicado", (await p.getByRole("dialog").getByLabel("Starts").inputValue()) === "2025-11-13T13:00")
  await p.keyboard.press("Escape"); await p.waitForTimeout(400)
  await tap(workshop()); await p.waitForTimeout(300)
  await peek.getByRole("button", { name: "Cancel event" }).click(); await p.waitForTimeout(500)
  ok("CAL-E3 Cancel event pede confirmação (evento único)", (await p.getByText("Cancel this event?").count()) === 1)
  await p.getByRole("button", { name: "Keep it" }).click(); await p.waitForTimeout(400)
  ok("CAL-E3 Keep it mantém o evento", (await workshop().count()) === 1)
  await tap(workshop()); await p.waitForTimeout(300)
  await peek.getByRole("button", { name: "Start live" }).click(); await p.waitForTimeout(1500)
  ok("CAL-E4 Start live abre o estúdio do Livestreams", /\/livestreams\/lv-/.test(p.url()))
  // CAL-A1 na tela
  await go("/admin/kairo/calendar")
  await p.getByRole("tab", { name: "Availability" }).click(); await p.waitForTimeout(400)
  await p.getByRole("button", { name: "Edit Tuesday hours" }).click(); await p.waitForTimeout(300)
  await p.getByLabel("Tuesday window 1 to").fill("09:00")
  await p.waitForTimeout(300)
  ok("CAL-A1 tela: fim antes do início avisa", await has("Ends before it starts"))
  ok(`sem erro de console (${width}px)`, errs.length === 0, errs.join(" | "))
  await b.close()
}
console.log(res.join("\n"))
const fails = res.filter((r) => r.startsWith("FAIL")).length
console.log(`${res.length - fails}/${res.length} ok`)
process.exit(fails ? 1 : 0)
