// Sales & payments: preco com virgula, Change dos payouts, matriz de cupom, piso/validade do cupom, Transactions (falhas, disputa, reembolso), datas do grupo.
// Cenarios em docs/sales-payments.md. Rodar com o servidor em localhost:3000, um tamanho por vez:
// CHROME_PATH="<Chrome for Testing>" WIDTH=1280 node scripts/sales-payments-flow.mjs
import { createRequire } from "node:module"
const require = createRequire(import.meta.url)
const { chromium } = require("playwright-core")
const A = "http://localhost:3000/admin/kairo/sales"
const S = "http://localhost:3000/site/kairo"
const W = Number(process.env.WIDTH || 1280)
const out = []
const ok = (n, v, x = "") => out.push(`${v ? "OK  " : "FAIL"} ${n} ${x}`)
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH })
const fresh = async () => {
  const ctx = await b.newContext({ viewport: { width: W, height: 1000 } })
  const p = await ctx.newPage()
  p.errs = []
  p.on("pageerror", (e) => p.errs.push(e.message.slice(0, 140)))
  return { ctx, p }
}
const go = async (p, url, wait = 4500) => { await p.goto(url); await p.waitForTimeout(wait) }

// 1. Preco com virgula: 49,99 vira 49.99, nunca 4.999
{
  const { ctx, p } = await fresh()
  await go(p, `${A}?tab=tiers`)
  await p.getByRole("button", { name: /^Edit /i }).first().click(); await p.waitForTimeout(700)
  const d = p.locator("[role=dialog]")
  const price = d.getByLabel("Price", { exact: true })
  await price.fill("49,99"); await p.waitForTimeout(200)
  ok("preco: virgula vira ponto", (await price.inputValue()) === "49.99", await price.inputValue())
  await price.fill("1.2.345"); await p.waitForTimeout(200)
  ok("preco: so um ponto e 2 casas", (await price.inputValue()) === "1.23", await price.inputValue())
  await price.fill("49,99")
  await d.getByRole("button", { name: "Save tier" }).click(); await p.waitForTimeout(800)
  ok("preco salvo aparece como EUR 49.99", (await p.locator("text=€49.99").count()) > 0 && (await p.locator("text=€4,999").count()) === 0)
  ok("preco sem erros", p.errs.length === 0, p.errs.join(";"))
  await ctx.close()
}

// 2. Payouts: Change + Cancel mantem a conta conectada; Save troca o IBAN
{
  const { ctx, p } = await fresh()
  await go(p, `${A}?tab=payouts`)
  await p.getByRole("button", { name: "Change" }).click(); await p.waitForTimeout(700)
  const d = p.locator("[role=dialog]")
  ok("Change abre o passo do banco", (await d.textContent()).includes("Step 2 of 3"))
  await d.getByRole("button", { name: "Cancel" }).click(); await p.waitForTimeout(600)
  ok("Cancel: segue conectado", (await p.locator("text=Payout account").count()) >= 1 && (await p.locator("text=Connect payouts").count()) === 0)
  await p.getByRole("button", { name: "Change" }).click(); await p.waitForTimeout(700)
  await d.getByLabel("IBAN").fill("DE00 1234"); await p.waitForTimeout(200)
  ok("erro: IBAN invalido desabilita Save", await d.getByRole("button", { name: "Save" }).isDisabled())
  await d.getByLabel("IBAN").fill("DE89 3704 0044 0532 0130 00")
  await d.getByRole("button", { name: "Save" }).click(); await p.waitForTimeout(900)
  ok("acerto: Save fecha, segue conectado e avisa", (await p.locator("[role=dialog]").count()) === 0 && (await p.locator("text=Bank account updated").count()) > 0)
  await ctx.close()
}

// 3. Cupons no checkout: certo, de outro tier, inexistente, vencido
{
  const { ctx, p } = await fresh()
  await go(p, `${S}/checkout?tier=desk`, 5500)
  const code = p.locator("#co-code")
  const apply = async (c) => { await code.fill(c); await p.getByRole("button", { name: "Apply" }).click(); await p.waitForTimeout(300) }
  await apply("DESK50")
  ok("DESK50 vale no Trading Desk", (await p.locator("text=/−€50/").count()) > 0)
  await p.getByRole("button", { name: /Inner Circle/ }).first().click(); await p.waitForTimeout(300)
  ok("erro: DESK50 nao vale no Inner Circle", (await p.locator("text=/does not work for this plan/").count()) > 0 && (await p.locator("text=/−€50/").count()) === 0)
  await p.getByRole("button", { name: /Trading Desk/ }).first().click(); await p.waitForTimeout(300)
  ok("voltando ao Desk o cupom volta a valer", (await p.locator("text=/−€50/").count()) > 0)
  await apply("NOPE")
  ok("erro: codigo que nao existe", (await p.locator("text=/doesn't exist/").count()) > 0)
  await apply("BF2024")
  ok("erro: codigo vencido", (await p.locator("text=/not active|has ended/").count()) > 0)
  await apply("AUTUMN20")
  ok("acerto: AUTUMN20 (20%) em qualquer tier", (await p.locator("text=/AUTUMN20/").count()) > 0 && (await p.locator("text=/does not work/").count()) === 0)
  ok("cupom sem erros", p.errs.length === 0, p.errs.join(";"))
  await ctx.close()
}

// 4. Transactions: 2 falhas, 1 disputa, reembolso com confirmacao
{
  const { ctx, p } = await fresh()
  await go(p, `${A}?tab=transactions`)
  const tabText = async (re) => (await p.locator("[role=tab]", { hasText: re }).first().textContent()) ?? ""
  ok("Failed mostra 2", /2/.test(await tabText(/^Failed/)), await tabText(/^Failed/))
  ok("Disputed mostra 1", /1/.test(await tabText(/^Disputed/)), await tabText(/^Disputed/))
  await p.getByRole("button", { name: /Actions for Mia/ }).first().click(); await p.waitForTimeout(300)
  await p.getByRole("menuitem", { name: "Refund" }).click(); await p.waitForTimeout(500)
  const d = p.locator("[role=dialog]")
  ok("Refund pede confirmacao", (await d.textContent()).includes("Refund €129 to Mia") && (await p.locator("text=/refunded to Mia/").count()) === 0)
  await d.getByRole("button", { name: "Cancel" }).click(); await p.waitForTimeout(400)
  ok("Cancel nao reembolsa", /4/.test(await tabText(/^Refunded/)), await tabText(/^Refunded/))
  await p.getByRole("button", { name: /Actions for Mia/ }).first().click(); await p.waitForTimeout(300)
  await p.getByRole("menuitem", { name: "Refund" }).click(); await p.waitForTimeout(500)
  await d.getByRole("button", { name: /^Refund €129/ }).click(); await p.waitForTimeout(600)
  ok("acerto: reembolso feito, contagem sobe", /5/.test(await tabText(/^Refunded/)), await tabText(/^Refunded/))
  ok("transactions sem erros", p.errs.length === 0, p.errs.join(";"))
  await ctx.close()
}

// 5. Grupo: termino antes do inicio
{
  const { ctx, p } = await fresh()
  await go(p, `${A}?tab=groups`)
  await p.getByRole("button", { name: /New group/ }).first().click(); await p.waitForTimeout(700)
  const d = p.locator("[role=dialog]")
  await d.getByLabel("Ends").fill("2025-11-01"); await p.waitForTimeout(200)
  ok("erro: termino antes do inicio", (await d.locator("text=/after the start/").count()) > 0 && (await d.getByRole("button", { name: "Create group" }).isDisabled()))
  await d.getByLabel("Ends").fill("2026-01-31"); await p.waitForTimeout(200)
  ok("acerto: datas certas liberam Create", await d.getByRole("button", { name: "Create group" }).isEnabled())
  await ctx.close()
}

// 6. New coupon: piso de EUR 10, validade e uso unico; o checkout corta o desconto no piso
{
  const { ctx, p } = await fresh()
  await go(p, `${A}?tab=coupons`)
  await p.getByRole("button", { name: /New coupon/ }).first().click(); await p.waitForTimeout(700)
  const d = p.locator("[role=dialog]")
  const create = d.getByRole("button", { name: "Create coupon" })
  const off = d.getByLabel("Discount", { exact: true })
  const floorErr = async () => (await d.locator("text=/Below the €10 minimum/").count()) > 0
  await d.getByPlaceholder("AUTUMN20").fill("FLOOR39")
  ok("uso unico em texto, sem campo", (await d.locator("text=One use per person.").count()) === 1 && (await d.getByLabel(/per person/i).count()) === 0)
  await off.fill("80"); await p.waitForTimeout(200)
  ok("erro: 80% fura o piso (Inner Circle)", (await floorErr()) && (await d.locator("text=/minimum for Inner Circle/").count()) === 1 && (await create.isDisabled()))
  await off.fill("79"); await p.waitForTimeout(200)
  ok("acerto: 79% fica acima do piso", !(await floorErr()) && (await create.isEnabled()))
  await d.getByRole("button", { name: /Discount in percent/ }).click()
  await off.fill("40"); await p.waitForTimeout(200)
  ok("erro: EUR 40 fura o piso", (await floorErr()) && (await create.isDisabled()))
  await d.getByText("Pick tiers", { exact: true }).click()
  await d.getByText("Trading Desk", { exact: true }).click(); await p.waitForTimeout(200)
  ok("acerto: EUR 40 so no Trading Desk passa", !(await floorErr()) && (await create.isEnabled()))
  await d.getByText("All tiers", { exact: true }).click()
  await off.fill("39"); await p.waitForTimeout(200)
  ok("borda: EUR 39 deixa exatamente EUR 10", !(await floorErr()) && (await create.isEnabled()))
  const ends = d.locator("input[type=date]")
  await ends.fill("2025-11-11"); await p.waitForTimeout(200)
  ok("erro: validade ontem", (await d.locator("text=/date that isn't past/").count()) === 1 && (await create.isDisabled()))
  await ends.fill("2025-11-12"); await p.waitForTimeout(200)
  ok("acerto: validade hoje", (await d.locator("text=/date that isn't past/").count()) === 0 && (await create.isEnabled()))
  const fits = await d.evaluate((e) => e.scrollWidth <= e.clientWidth + 1)
  ok("modal sem rolagem lateral", fits)
  await create.click(); await p.waitForTimeout(800)
  ok("acerto: cupom criado aparece na lista", (await p.locator("text=FLOOR39").count()) > 0)
  // Um cupom antigo, maior que o piso permite, salvo no navegador
  await p.evaluate(() => {
    const k = "proto:kairo:coupons"
    const list = JSON.parse(localStorage.getItem(k))
    list.push({ discount: "€200 off · forever", active: true, code: "BIG200", kind: "amount", amount: 200, duration: "forever", tiers: [], used: 0 })
    localStorage.setItem(k, JSON.stringify(list))
  })
  await go(p, `${S}/checkout?tier=core`, 5500)
  const apply = async (c) => { await p.locator("#co-code").fill(c); await p.getByRole("button", { name: "Apply" }).click(); await p.waitForTimeout(300) }
  const body = async () => (await p.locator("aside").textContent()) ?? ""
  await apply("FLOOR39")
  ok("checkout: cupom criado leva a EUR 10 sem aviso de corte", (await body()).includes("Pay €10") && !(await body()).includes("lowest price is"))
  await apply("BIG200")
  ok("checkout: desconto cortado no piso, com aviso", (await body()).includes("−€39") && (await body()).includes("Pay €10") && (await body()).includes("The lowest price is €10"), "")
  // Plano que ja esta abaixo do piso
  await go(p, `${A}?tab=tiers`)
  await p.getByRole("button", { name: /^Edit /i }).first().click(); await p.waitForTimeout(700)
  await d.getByLabel("Price", { exact: true }).fill("8")
  await d.getByRole("button", { name: "Save tier" }).click(); await p.waitForTimeout(800)
  await go(p, `${S}/checkout?tier=core`, 5500)
  await apply("BIG200")
  ok("borda: plano abaixo do piso nao ganha desconto", (await body()).includes("takes nothing off") && (await body()).includes("Pay €8") && !(await body()).includes("−€"))
  ok("piso sem erros", p.errs.length === 0, p.errs.join(";"))
  await ctx.close()
}

// 7. Pagina de vendas: Trade reviews marcado como Soon
{
  const { ctx, p } = await fresh()
  await go(p, S, 5500)
  ok("sales page: Trade reviews · Soon", (await p.getByRole("heading", { name: "Trade reviews · Soon" }).count()) === 1)
  ok("sales page sem rolagem lateral", await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1))
  ok("sales page sem erros", p.errs.length === 0, p.errs.join(";"))
  await ctx.close()
}

// 8. Um uso por pessoa: "codigo ja usado" para o mesmo e-mail
{
  const { ctx, p } = await fresh()
  await go(p, `${S}/checkout?tier=desk`, 5500)
  const aside = async () => (await p.locator("aside").textContent()) ?? ""
  const apply = async (c) => { await p.locator("#co-code").fill(c); await p.getByRole("button", { name: "Apply" }).click(); await p.waitForTimeout(300) }
  const mail = async (m) => { await p.locator("#co-email").fill(m); await p.waitForTimeout(300) }
  await apply("AUTUMN20")
  await mail(" Elena.Rossi@libero.it ")
  ok("erro: codigo ja usado (exemplo), preco normal", (await aside()).includes("already used with this e-mail") && (await aside()).includes("Pay €129") && !(await aside()).includes("−€"))
  await mail("new.person@example.com")
  ok("acerto: outro e-mail usa o codigo", !(await aside()).includes("already used") && (await aside()).includes("−€25.80"))
  await p.getByRole("button", { name: /^Pay €/ }).click(); await p.waitForTimeout(4000)
  ok("acerto: pagamento segue para a conta", p.url().includes("/account"), p.url())
  await go(p, `${S}/checkout?tier=desk`, 5500)
  await apply("AUTUMN20"); await mail("NEW.person@example.com")
  ok("erro: segundo uso pelo mesmo e-mail", (await aside()).includes("already used with this e-mail") && (await aside()).includes("Pay €129"))
  await apply("DESK50")
  ok("acerto: outro codigo vale para o mesmo e-mail", !(await aside()).includes("already used") && (await aside()).includes("−€50"))
  await p.getByRole("button", { name: /^Pay €/ }).click(); await p.waitForTimeout(4000)
  await go(p, `${S}/checkout?tier=desk`, 5500)
  await apply("AUTUMN20"); await mail("third@example.com")
  ok("acerto: terceira pessoa ainda usa", (await aside()).includes("−€25.80"))
  ok("codigo usado: sem rolagem lateral", await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1))
  ok("codigo usado sem erros", p.errs.length === 0, p.errs.join(";"))
  await ctx.close()
}

console.log(`largura ${W}\n` + out.join("\n"))
await b.close()
