// AI assistant (Fase 2): chat do aluno (envio duplo, resposta que falha e "Try again", limite, sem plano, pausado) e Admin (cota vazia, upload).
// Cenários: docs/ai-assistant.md. Rodar com o servidor em localhost:3000: CHROME_PATH="<Chrome for Testing>" node scripts/ai-flow.mjs [largura]
import { createRequire } from "node:module"
import { mkdtempSync, truncateSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
const require = createRequire(import.meta.url)
const { chromium } = require("playwright-core")
const BASE = "http://localhost:3000"
const width = Number(process.argv[2] || 1440)
const res = []
const ok = (n, c, x = "") => res.push((c ? "OK   " : "FAIL ") + n + " " + x)
const dir = mkdtempSync(join(tmpdir(), "ai-"))
const big = join(dir, "huge.pdf"); writeFileSync(big, ""); truncateSync(big, 51 * 1024 * 1024)
const empty = join(dir, "empty.txt"); writeFileSync(empty, "")
const good = join(dir, "Rules.csv"); writeFileSync(good, "q,a\nx,y\n")
const bad = join(dir, "chart.png"); writeFileSync(bad, "x")
;(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined })
  const ctx = await b.newContext({ viewport: { width, height: 900 } })
  const p = await ctx.newPage()
  const errs = []
  p.on("pageerror", (e) => errs.push(e.message))
  const text = async (t) => (await p.getByText(t).count()) > 0
  const go = async (u) => { await p.goto(BASE + u, { waitUntil: "domcontentloaded" }); await p.waitForTimeout(1800) }
  const left = async () => ((await p.getByText(/\d+ left|Unlimited/).first().innerText().catch(() => "")) || "").trim()
  const box = () => p.getByLabel("Your question")

  // Aluno: abertura
  await go("/c/kairo/ai?tier=desk")
  ok("AI-1 chat abre com 46 left (Trading Desk, 50/dia)", /46 left/.test(await left()), await left())
  // AI-2 envio duplo
  await box().fill("How many contracts for 50K?"); await box().press("Enter"); await box().fill("Should I trade CPI?"); await box().press("Enter")
  await p.waitForTimeout(150)
  ok("AI-2 envio duplo: só uma pergunta aceita", (await p.getByLabel("Thinking").count()) === 1 && (await p.locator("p.self-end").count()) === 1)
  await p.waitForTimeout(1200)
  ok("AI-2 resposta chega e nada fica em Thinking", (await p.getByLabel("Thinking").count()) === 0 && (await text("Risk 1%")))
  // AI-3 falha e Try again
  const before = await left()
  await box().fill("Is the broker offline today?"); await box().press("Enter"); await p.waitForTimeout(1300)
  ok("AI-3 falha mostra Try again", await text("I couldn't answer that just now"))
  const afterFail = await left()
  ok("AI-3 contador igual depois da falha", afterFail === before || Number(afterFail.replace(/\D/g, "")) === Number(before.replace(/\D/g, "")), `${before} -> ${afterFail}`)
  await p.getByRole("button", { name: "Try again" }).click(); await p.waitForTimeout(1300)
  ok("AI-3 Try again responde", (await p.getByRole("button", { name: "Try again" }).count()) === 0 && (await text("couldn't find that in the course material")))
  // AI-10 limite de caracteres
  await box().fill("a".repeat(600))
  ok("AI-10 pergunta limitada a 500", (await box().inputValue()).length === 500 && (await text("500/500")))
  await box().fill("")

  // O Admin da IA está em "Coming soon" (Flavio, 18/11): o teste planta o que o Admin gravaria em kairo:ai.
  const seed = async (quotas, on = true) => {
    await p.evaluate(([q, o]) => localStorage.setItem("proto:kairo:ai", JSON.stringify({ tone: 50, length: "medium", examples: "", never: [], knowledge: {}, uploaded: [], on: { answer: o }, quotas: q, limits: {}, corrections: [] })), [quotas, on])
    await go("/c/kairo/ai?tier=desk")
  }
  await go("/admin/kairo/ai")
  ok("AI-11 Admin mostra Coming soon e sem tag de versão", (await text("Coming soon")) && (await p.getByText("V2", { exact: true }).count()) === 0)
  await go("/c/kairo/ai?tier=desk")
  await seed({ core: 20, desk: null, vip: 0 })
  ok("AI-12 cota vazia: aluno sem acesso, bloqueio e Upgrade", (await text("is part of 1:1 VIP")) && (await p.getByRole("button", { name: /Upgrade to 1:1 VIP/ }).count()) === 1)
  await seed({ core: 20, desk: 5, vip: 0 })
  ok("AI-13 cota 5 = 1 left", /1 left/.test(await left()), await left())
  await box().fill("Should I trade during CPI?"); await box().press("Enter"); await p.waitForTimeout(1300)
  ok("AI-13 limite: campo desligado e 0 left", (await box().isDisabled()) && /0 left/.test(await left()), await left())
  await seed({ core: 20, desk: 0, vip: 0 })
  ok("AI-16 cota 0 = Unlimited", /Unlimited/.test(await left()), await left())
  await seed({ core: 20, desk: 50, vip: 0 }, false)
  ok("AI-14 recurso desligado mostra pausado", await text("is paused for now"))
  await seed({ core: 20, desk: 50, vip: 0 }, true)
  ok("AI-14 religado volta ao chat", (await box().count()) === 1)
  await go("/c/kairo/ai?tier=free")
  ok("AI-15 plano grátis não ganha perguntas", (await text("is part of Inner Circle")) || (await text("is part of Trading Desk")))
  ok("sem erros de página", errs.length === 0, errs.join(" | "))
  await b.close()
  console.log(`largura ${width}\n` + res.join("\n"))
  process.exit(res.some((r) => r.startsWith("FAIL")) ? 1 : 0)
})()
