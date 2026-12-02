// Overview e notificações: regras (sem navegador) e cenários na tela. Lista em docs/overview-flow.md.
// Só as regras:  node scripts/overview-flow.mjs rules
// Regras + tela: CHROME_PATH="<Chrome for Testing>" node scripts/overview-flow.mjs [largura]   (servidor em localhost:3000, um tamanho por vez, perfil limpo)
// As regras importam src/lib/data/overview-rules.ts direto: precisa de Node 22.18 ou mais novo.
import { createRequire } from "node:module"
import { fileURLToPath } from "node:url"
import { dirname, join } from "node:path"

const res = []
const ok = (n, c, x = "") => res.push((c ? "OK   " : "FAIL ") + n + " " + x)
const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const R = await import(join(root, "src/lib/data/overview-rules.ts"))
const NOW = new Date(2025, 10, 12, 10, 23)
const d = (s) => { const [a, t = "00:00"] = s.split("T"); const [y, m, day] = a.split("-").map(Number); const [h, mi] = t.split(":").map(Number); return new Date(y, m - 1, day, h, mi) }
const c = (title, s, e, o = {}) => ({ key: title + s, title, start: d(s), end: d(e), expected: 10, ...o })

// OV-L: a live do banner (agenda única)
ok("OV-L1 sem live nenhuma: null", R.pickNextLive([], NOW) === null)
ok("OV-L2 só lives que já acabaram: null", R.pickNextLive([c("A", "2025-11-12T08:00", "2025-11-12T09:30")], NOW) === null)
const two = [c("Depois", "2025-11-14T09:00", "2025-11-14T10:00"), c("Antes", "2025-11-13T09:00", "2025-11-13T10:30")]
ok("OV-L3 pega a mais próxima", R.pickNextLive(two, NOW)?.title === "Antes")
const now = R.pickNextLive([c("Agora", "2025-11-12T10:00", "2025-11-12T11:00")], NOW)
ok("OV-L4 em andamento: liveNow e 0 min", now?.liveNow === true && now.minutes === 0)
const onAir = R.pickNextLive([c("Futura", "2025-11-12T12:00", "2025-11-12T13:00"), c("No ar", "2025-11-12T09:00", "2025-11-12T09:30", { onAir: true, streamId: "s9" })], NOW)
ok("OV-L5 live no ar vence, mesmo passando do horário", onAir?.title === "No ar" && onAir.liveNow)
const dup = R.pickNextLive([c("NY open", "2025-11-13T09:00", "2025-11-13T10:30"), c("NY open", "2025-11-13T09:00", "2025-11-13T10:30", { streamId: "lv1" }), c("NY open", "2025-11-13T15:30", "2025-11-13T17:00", { streamId: "s1" })], NOW)
ok("OV-L6 evento e stream da mesma sessão contam uma vez, o stream vence", dup?.streamId === "lv1")
ok("OV-L7 contagem: 134 min = 2h 14m", R.countdown(134) === "2h 14m" && R.countdown(45) === "45m" && R.countdown(120) === "2h" && R.countdown(3000) === "2 days" && R.countdown(0) === "now")
ok("OV-L8 dia: Today, Tomorrow, data", R.dayLabel(d("2025-11-12T15:00"), NOW) === "Today" && R.dayLabel(d("2025-11-13T09:00"), NOW) === "Tomorrow" && R.dayLabel(d("2025-11-20T09:00"), NOW) === "Thu 20 Nov")
ok("OV-L9 Remind falha só offline", R.remindFails(false) && !R.remindFails(true))

// OV-K: KPIs por tier
const tiers = [{ id: "free", price: "€0", members: 12 }, { id: "core", price: "€49", members: 142 }, { id: "vip", price: "€390", members: 9 }]
ok("OV-K1 'all' leva tudo", R.tierShares(tiers, "all").revenue === 1 && R.tierShares(tiers, "all").people === 1)
ok("OV-K2 tier gratuito: 0 de receita, mas tem alunos", R.tierShares(tiers, "free").revenue === 0 && R.tierShares(tiers, "free").people > 0)
const sum = tiers.reduce((n, t) => n + R.tierShares(tiers, t.id).revenue, 0)
ok("OV-K3 as fatias de receita somam 100%", Math.abs(sum - 1) < 1e-9, String(sum))
ok("OV-K4 tier desconhecido: 0", R.tierShares(tiers, "x").people === 0)

if (process.argv[2] !== "rules") {
  const require = createRequire(import.meta.url)
  const { chromium } = require("playwright-core")
  const BASE = process.env.BASE ?? "http://localhost:3000"
  const W = Number(process.env.W || (process.argv[2] !== "rules" && process.argv[2])) || 1440
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? undefined })
  const ctx = await b.newContext({ viewport: { width: W, height: 1000 } })
  const p = await ctx.newPage(); const errs = []; p.on("pageerror", (e) => errs.push(e.message.slice(0, 90)))
  await p.goto(BASE + "/admin/kairo", { waitUntil: "domcontentloaded" }); await p.waitForTimeout(4000)
  const banner = (await p.getByRole("region", { name: "Next live" }).innerText()).replace(/\n+/g, " ")
  ok(`${W} OV-B1 banner lê a agenda única (quinta 13/11, amanhã)`, /Next live in 22h 37m/i.test(banner) && /Tomorrow/.test(banner) && /09:00/.test(banner) && /37\s+Expected/.test(banner), banner)
  ok(`${W} OV-B2 Last live = pico da última transmissão (38)`, /38\s+Last live/.test(banner))
  const ow = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)
  ok(`${W} sem rolagem horizontal`, !ow)
  // Remind offline falha com Try again; online funciona
  await ctx.setOffline(true)
  await p.evaluate(() => window.dispatchEvent(new Event("offline")))
  await p.getByRole("button", { name: "Remind" }).click(); await p.waitForTimeout(500)
  ok(`${W} OV-B3 Remind offline: erro com Try again`, (await p.getByText("Couldn't send the reminder").count()) > 0 && (await p.getByRole("button", { name: "Try again" }).count()) > 0)
  await ctx.setOffline(false); await p.evaluate(() => window.dispatchEvent(new Event("online")))
  await p.getByRole("button", { name: "Try again" }).first().click(); await p.waitForTimeout(500)
  ok(`${W} OV-B4 Try again online: Reminder sent`, (await p.getByText("Reminder sent").count()) > 0)
  // Needs you today
  const needs = p.getByText("Needs you today").first()
  ok(`${W} OV-N1 card Needs you today`, (await needs.count()) > 0)
  await p.getByRole("button", { name: /View all/i }).first().click(); await p.waitForTimeout(700)
  const drawer = await p.getByRole("dialog").innerText()
  ok(`${W} OV-N2 drawer: 7 itens (5 pagamentos + Mia + Lena), sem Journal`, /7 items · 5 are payments/.test(drawer) && !/journal/i.test(drawer), drawer.slice(0, 120).replace(/\n+/g, " "))
  await p.keyboard.press("Escape"); await p.waitForTimeout(500)
  // Busca
  await p.keyboard.press("Control+k"); await p.waitForTimeout(500)
  const q = async (t) => { await p.getByRole("combobox", { name: "Search" }).fill(t); await p.waitForTimeout(600); return (await p.getByRole("listbox").innerText()).replace(/\n+/g, " | ") }
  ok(`${W} OV-S1 acha aluno fora dos 6 primeiros (Ines Duarte)`, !/No results/.test(await q("ines duarte")))
  ok(`${W} OV-S2 acha pagamento por nome`, /Payments/.test(await q("priya")) && /Payment · Priya Nair/.test(await q("priya")))
  ok(`${W} OV-S3 acha página do Settings`, /Settings · Legal pages/.test(await q("legal")))
  ok(`${W} OV-S4 sem resultado`, /No results for “zzzxq”/.test(await q("zzzxq")))
  ok(`${W} OV-S5 Journal não aparece`, /No results/.test(await q("journal")))
  await q("new coupon"); await p.keyboard.press("Enter"); await p.waitForURL(/tab=coupons/, { timeout: 20000 }).catch(() => {}); await p.waitForTimeout(1500)
  ok(`${W} OV-S6 New coupon abre o formulário`, p.url().includes("tab=coupons") && (await p.getByRole("dialog").count()) > 0, p.url())
  ok(`${W} erros js`, errs.length === 0, errs.join("|"))
  await b.close()
}
console.log(res.join("\n"))
