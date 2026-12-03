// Admin · Students, cenários simulados de erro e acerto (docs/students-flow.md).
// CHROME_PATH="<Chrome for Testing>" node scripts/students-flow.mjs   (servidor em localhost:3000; W=390 para outra largura)
import { createRequire } from "node:module"
const require = createRequire(import.meta.url)
const { chromium } = require("playwright-core")
const BASE = process.env.BASE ?? "http://localhost:3000"
const W = Number(process.env.W ?? 1440)
const URL = `${BASE}/admin/kairo/students`
let fails = 0
const ok = (name, pass, extra = "") => { if (!pass) fails++; console.log(`${pass ? "OK  " : "FAIL"} ${name}${!pass && extra !== "" ? ` ${JSON.stringify(extra)}` : ""}`) }
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined })
const errors = []

async function scene(name, fn, size = [W, 1000]) {
  const ctx = await browser.newContext({ viewport: { width: size[0], height: size[1] } })
  const p = await ctx.newPage()
  p.setDefaultTimeout(20000)
  p.on("pageerror", (e) => errors.push(`${name}: ${String(e).slice(0, 200)}`))
  const wait = (ms = 600) => p.waitForTimeout(ms)
  const t = {
    p, ctx, wait,
    go: async (url = URL) => { await p.goto(url, { waitUntil: "domcontentloaded", timeout: 90000 }); await p.waitForLoadState("networkidle").catch(() => {}); await wait(900) },
    body: async () => (await p.locator("body").innerText()).replace(/\s+/g, " "),
    has: async (x) => (await t.body()).includes(x),
    toasts: async () => (await p.locator("[data-sonner-toast]").allInnerTexts()).join(" | ").replace(/\s+/g, " "),
    row: (n) => p.getByRole("row", { name: new RegExp(n) }),
    pick: async (n) => { await p.getByRole("checkbox", { name: `Select ${n}` }).click(); await wait(200) },
    review: async (n) => { await p.getByPlaceholder("Search students").fill(n); await wait(400); await p.getByRole("button", { name: new RegExp(`Open.*${n}`) }).click(); await wait(700); await p.getByRole("button", { name: "Review", exact: true }).click(); await wait(300) },
    item: (n) => p.getByRole("menuitem", { name: n }),
    kpi: async (label) => Number(((await t.body()).match(new RegExp(`${label}\\s*(\\d+)`, "i")) ?? [])[1]),
  }
  try { await fn(t) } catch (e) { ok(`${name}: roteiro interrompido`, false, String(e).split("\n")[0]) }
  await ctx.close()
}

await scene("lista", async (t) => {
  await t.go()
  ok("ST-01 lista abre com 201 alunos e 5 Payment issues", (await t.has("201 students")) && (await t.kpi("Payment issues")) === 5)
  ok("ST-15 o título da aba não tem Prototype", !/prototype/i.test(await t.p.title()), await t.p.title())
  await t.p.getByPlaceholder("Search students").fill("   ")
  ok("ST-02 busca só com espaços não esconde ninguém", !(await t.has("Nobody called")) && (await t.has("Showing 1–8 of 201")))
  const over = await t.p.evaluate(() => document.documentElement.scrollWidth - innerWidth)
  ok("ST-16 sem rolagem lateral na página", over <= 0, over)
})

await scene("seleção e remoção", async (t) => {
  await t.go()
  await t.pick("Alex Moreau"); await t.pick("Mia Sørensen")
  ok("ST-03 duas selecionadas", await t.has("2 selected"))
  await t.p.getByRole("button", { name: /Open.*Alex Moreau/ }).click(); await t.wait(700)
  await t.p.getByRole("button", { name: "Review", exact: true }).click(); await t.wait(300)
  await t.item("Remove student").click(); await t.wait(500)
  await t.p.getByRole("button", { name: "Remove student", exact: true }).click(); await t.wait(700)
  ok("ST-03 remover um selecionado: a barra conta 1", (await t.has("1 selected")) && !(await t.has("2 selected")), await t.body().then((b) => (b.match(/\d+ selected/) ?? [""])[0]))
  await t.p.locator("[data-sonner-toast]").getByRole("button", { name: "Undo" }).click(); await t.wait(500)
  await t.p.getByRole("button", { name: "Clear selection" }).click(); await t.wait(300)
  ok("ST-04 Undo traz o aluno de volta", (await t.has("201 students")) && (await t.row("Alex Moreau").count()) === 1)
})

await scene("tier e grupo", async (t) => {
  await t.go()
  await t.pick("Mia Sørensen"); await t.pick("Kofi Owusu")
  await t.p.getByRole("button", { name: "Move to tier" }).click(); await t.item("Inner Circle").click(); await t.wait(600)
  ok("ST-05 mover para um tier: muda a lista e avisa", /moved to Inner Circle/.test(await t.toasts()) && /Inner Circle/.test(await t.row("Mia Sørensen").innerText()), await t.toasts())
  await t.p.locator("[data-sonner-toast]").getByRole("button", { name: "Undo" }).click(); await t.wait(500)
  ok("ST-05 Undo devolve o tier", /Trading Desk/.test(await t.row("Mia Sørensen").innerText()))
  await t.pick("Ines Duarte")
  await t.p.getByRole("button", { name: "Add to group" }).click(); await t.item("Futures B").click(); await t.wait(600)
  ok("ST-06 adicionar a um grupo muda a lista", /Futures B/.test(await t.row("Ines Duarte").innerText()))
  await t.go()
  await t.pick("Mia Sørensen")
  await t.p.getByRole("button", { name: "Add to group" }).click(); await t.item("Futures A").click(); await t.wait(500)
  ok("ST-07 já está no grupo: erro, nada muda", /Already in Futures A/.test(await t.toasts()))
  await t.p.getByRole("button", { name: "Clear selection" }).click()
  await t.p.getByRole("button", { name: /Open.*Mia Sørensen/ }).click(); await t.wait(700)
  await t.p.getByRole("button", { name: /Change tier/ }).click(); await t.item(/Inner Circle/).click(); await t.wait(600)
  ok("ST-06 pelo perfil: o drawer e a lista mudam", /moves to Inner Circle/.test(await t.toasts()) && (await t.p.getByRole("button", { name: /Change tier, now Inner Circle/ }).count()) === 1)
})

await scene("pagamentos", async (t) => {
  await t.go()
  await t.p.getByRole("button", { name: "Export" }).first().click(); await t.wait(400)
  ok("ST-13 Export abre e avisa", /Export started/.test(await t.toasts()))
  await t.ctx.setOffline(true)
  await t.p.getByRole("button", { name: "Export" }).first().click(); await t.wait(400)
  ok("ST-13 Export sem conexão: erro com Try again", /Couldn't prepare the file/.test(await t.toasts()))
  await t.ctx.setOffline(false)
  await t.review("Alex Moreau")
  await t.ctx.setOffline(true)
  await t.item("Retry now").click(); await t.wait(500)
  ok("ST-08 Retry now sem conexão: erro com Try again", /Couldn't reach the bank/.test(await t.toasts()))
  await t.ctx.setOffline(false)
  await t.p.locator("[data-sonner-toast]").getByRole("button", { name: "Try again" }).last().click(); await t.wait(2000)
  ok("ST-08 Try again: pagamento recebido, o aluno sai de Payment issue", /Payment received/.test(await t.toasts()) && !(await t.p.getByRole("button", { name: "Review", exact: true }).count()))
  await t.p.keyboard.press("Escape"); await t.wait(500)
  await t.p.getByPlaceholder("Search students").fill(""); await t.wait(300)
  ok("ST-08 o contador cai para 4", (await t.kpi("Payment issues")) === 4, await t.kpi("Payment issues"))
  await t.review("Tom Okafor")
  await t.item("Retry now").click(); await t.wait(2000)
  ok("ST-08 retentativas encerradas: recusado de novo, com Send payment link", /declined again/.test(await t.toasts()) && /Send payment link/.test(await t.toasts()), await t.toasts())
  await t.ctx.setOffline(true)
  await t.p.locator("[data-sonner-toast]").getByRole("button", { name: "Send payment link" }).click(); await t.wait(400)
  ok("ST-09 Send payment link sem conexão: erro com Try again", /Couldn't send the payment link/.test(await t.toasts()))
  await t.ctx.setOffline(false)
  await t.p.locator("[data-sonner-toast]", { hasText: "Couldn't send the payment link" }).getByRole("button", { name: "Try again" }).click(); await t.wait(400)
  ok("ST-09 Try again envia", /Payment link sent/.test(await t.toasts()))
  await t.p.getByRole("button", { name: "Review", exact: true }).click(); await t.wait(300)
  await t.item("Mark as reviewed").click(); await t.wait(400)
  ok("ST-10 Mark as reviewed deixa a marca Reviewed", await t.has("Reviewed"))
})

await scene("disputa", async (t) => {
  await t.go()
  await t.review("Jonas Weber")
  ok("ST-14 disputa: sem Retry now nem Send payment link", (await t.item("Retry now").count()) === 0 && (await t.item("Send payment link").count()) === 0 && (await t.item("Pause access").count()) === 1)
})

await scene("mensagem", async (t) => {
  await t.go()
  await t.pick("Hugo Martin"); await t.pick("Mia Sørensen")
  await t.p.getByRole("button", { name: "Send a message" }).click(); await t.wait(600)
  const dlg = t.p.getByRole("dialog")
  ok("ST-11 convidado na lista: In their notifications desligado, com aviso", (await dlg.getByRole("radio", { name: "In their notifications" }).isDisabled()) && /1 not joined yet/.test(await dlg.innerText()))
  await dlg.getByRole("button", { name: "Remove Mia Sørensen" }).click(); await t.wait(300)
  ok("ST-11 o título acompanha os destinatários", await dlg.getByRole("heading", { name: "Message Hugo Martin" }).count() === 1)
  ok("ST-11 só convidado: aviso Not joined yet e e-mail marcado", /Not joined yet/.test(await dlg.innerText()) && (await dlg.getByRole("radio", { name: "By e-mail" }).getAttribute("aria-checked")) === "true")
  await dlg.getByLabel("Message").fill("Welcome aboard")
  await t.ctx.setOffline(true)
  await dlg.getByRole("button", { name: "Send", exact: true }).click(); await t.wait(400)
  ok("ST-12 sem conexão: erro, a janela fica com o texto", /Couldn't send the message/.test(await t.toasts()) && (await dlg.getByLabel("Message").inputValue()) === "Welcome aboard")
  await t.ctx.setOffline(false)
  await t.p.locator("[data-sonner-toast]").getByRole("button", { name: "Try again" }).click(); await t.wait(500)
  ok("ST-12 Try again envia por e-mail", /Message sent to Hugo Martin/.test(await t.toasts()) && /by e-mail/.test(await t.toasts()), await t.toasts())
})

// Import: o passo das colunas cabe em janela baixa e em celular (nenhuma linha cortada).
for (const [w, h] of [[1440, 600], [320, 700]]) {
  await scene(`import ${w}x${h}`, async (t) => {
    await t.go()
    await t.p.getByRole("button", { name: /Import or invite/ }).first().click(); await t.wait(600)
    const dlg = t.p.getByRole("dialog")
    await dlg.getByRole("button", { name: "Use the sample file" }).click(); await t.wait(300)
    await dlg.getByRole("button", { name: "Continue" }).click(); await t.wait(600)
    const rows = await dlg.locator("tbody tr").evaluateAll((trs) => trs.map((r) => Math.round(r.getBoundingClientRect().height)))
    ok(`ST-17 Import ${w}×${h}: as 6 colunas aparecem inteiras`, rows.length === 6 && rows.every((x) => x >= 40), rows)
    await dlg.getByRole("button", { name: /Import 4 students/ }).scrollIntoViewIfNeeded()
    await dlg.getByRole("button", { name: /Import 4 students/ }).click(); await t.wait(600)
    await dlg.getByRole("button", { name: "Done" }).click(); await t.wait(500)
    ok(`ST-17 Import ${w}×${h}: alunos novos como Invited`, await t.has("Rafael Quintero"))
    if (w === 1440) {
      await t.p.getByPlaceholder("Search students").fill("Greta"); await t.wait(400)
      ok("ST-18 CSV: a coluna Plan vira o tier (Pro = segundo tier)", /Inner Circle/.test(await t.row("Greta Lindholm").innerText()))
      await t.p.getByPlaceholder("Search students").fill("Rafael"); await t.wait(400)
      ok("ST-18 CSV: Basic = primeiro tier, e convidado sem cursos (—)", /Free community/.test(await t.row("Rafael Quintero").innerText()) && /—/.test(await t.row("Rafael Quintero").innerText()))
    }
  }, [w, h])
}

ok("sem erros de página", errors.length === 0, errors.join(" | "))
await browser.close()
console.log(`\n${fails} falha(s) · ${W} px`)
process.exit(fails ? 1 : 0)
