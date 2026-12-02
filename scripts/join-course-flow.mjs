// Join (telas publicas) e Course: codigo errado/expirado/reenvio, convite expirado, lista de espera duplicada, checkout recusado, cabecalho do Course fixo.
// CHROME_PATH="<Chrome for Testing>" node scripts/join-course-flow.mjs   (servidor em localhost:3000; W=390 para outra largura)
import { createRequire } from "node:module"
const require = createRequire("/Users/gustavorodolfo/Projetos/TradeHub/_worktrees/admin-v2/package.json")
const { chromium } = require("playwright-core")
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH })
const W = +(process.env.W ?? 1440)
const p = await (await b.newContext({ viewport: { width: W, height: 900 } })).newPage()
const errs = []; p.on("pageerror", (e) => errs.push(e.message.slice(0, 120)))
const ok = (n, v, x = "") => console.log(v ? "OK  " : "FAIL", n, x)
const B = "http://localhost:3000/site/kairo"
const alert = (re) => p.getByRole("alert").filter({ hasText: re }).count().then((n) => n > 0)
// Espera a mudanca de endereco / o texto aparecer, em vez de um tempo fixo (o servidor de desenvolvimento pode demorar).
const goes = (part) => p.waitForURL((u) => u.pathname.includes(part), { timeout: 15000 }).then(() => true, () => false)
const shows = (loc) => loc.first().waitFor({ timeout: 15000 }).then(() => true, () => false)

// 1. Codigo de 6 digitos (login por codigo)
await p.goto(`${B}/login`)
await p.evaluate(() => localStorage.setItem("proto:kairo:student-onboarding", JSON.stringify({ login: "code" })))
await p.reload()
const toCode = async () => {
  await p.getByLabel("E-mail").fill("lena@mail.com"); await p.getByRole("button", { name: /Send me a code|Log in/ }).click()
  await p.getByLabel("Digit 1").waitFor()
}
await toCode()
await p.getByLabel("Digit 1").click(); await p.keyboard.type("000000"); await p.waitForTimeout(300)
ok("erro: 000000 nao confere", await alert(/doesn't match/))
ok("erro limpa as caixas", (await p.getByLabel("Digit 1").inputValue()) === "")
await p.keyboard.type("111111"); await p.waitForTimeout(300)
ok("erro: 111111 expirou", await alert(/expired/))
const resend = p.getByRole("button", { name: /Send a new code/ })
await resend.click(); await p.waitForTimeout(300)
ok("reenvio: espera 30 s", await resend.isDisabled() && /in \d+ s/.test(await resend.innerText()))
ok("reenvio: aviso", await p.getByText("New code sent").count() > 0)
await p.getByLabel("Digit 1").click(); await p.keyboard.type("123456")
ok("acerto: outro codigo entra", await goes("/c/kairo"))

// 2. Convite expirado
await p.goto(`${B}/invite?invite=expired`)
ok("convite expirado", await p.getByText("This invitation expired").count() > 0)

// 3. Lista de espera: mesmo e-mail duas vezes
await p.goto(`${B}/waitlist`); await p.evaluate(() => localStorage.removeItem("proto:kairo:waitlist")); await p.reload()
const mail = p.getByLabel("E-mail"), put = p.getByRole("button", { name: "Put me on the list" })
await mail.fill("a@b.co"); await put.click(); await p.waitForTimeout(300)
ok("lista de espera: entra", await p.getByText("You're on the list").count() > 0)
await p.reload(); await mail.fill("a@b.co"); await put.click(); await p.waitForTimeout(300)
ok("erro: e-mail repetido", await alert(/already on the list/))

// 4. Checkout recusado / banco pede confirmacao
await p.goto(`${B}/checkout`)
await p.getByLabel(/E-mail/).first().fill("lena@mail.com")
ok("cupom de exemplo existe", (await p.getByPlaceholder(/AUTUMN20/).count()) > 0)
await p.getByRole("button", { name: /^Pay|Start free trial/ }).click()
ok("acerto: Paid vai para a conta", await goes("/account"))
// Card declined / Bank: escolhidos no painel do prototipo (Demo settings > What the payment returns)
await p.goto(`${B}/checkout`)
await p.getByRole("button", { name: "Demo settings" }).click()
await p.getByRole("button", { name: "Card declined" }).click(); await p.keyboard.press("Escape")
await p.getByLabel(/E-mail/).first().fill("lena@mail.com")
await p.getByRole("button", { name: /^Pay|Start free trial/ }).click(); await p.waitForTimeout(1500)
ok("erro: cartao recusado", await alert(/declined/) && !p.url().includes("/account"))

const toBank = async () => {
  await p.goto(`${B}/checkout`)
  await p.getByRole("button", { name: "Demo settings" }).click()
  await p.getByRole("button", { name: "Bank asks to confirm" }).click(); await p.keyboard.press("Escape")
  await p.getByLabel(/E-mail/).first().fill("lena@mail.com")
  await p.getByRole("button", { name: /^Pay|Start free trial/ }).click()
  return shows(p.getByRole("alert").filter({ hasText: /Your bank asks you to confirm/ }))
}
ok("banco: pede confirmacao", await toBank())
await p.getByRole("button", { name: "Cancel", exact: true }).click()
ok("erro: banco cancelado", await shows(p.getByRole("alert").filter({ hasText: /was not confirmed/ })) && !p.url().includes("/account"))
await toBank()
await p.getByRole("button", { name: "Confirm in my bank app" }).click()
ok("acerto: banco confirmado vai para a conta", await goes("/account"))

// 5. Course no editor: cabecalho sempre visivel e volta para a pagina de cursos (a Kairo chama de "Bootcamp")
// Abaixo de 768 px o aviso de tela estreita nao tem o botao "Open the editor anyway" (max-md:hidden): o editor nao abre, entao o passo e pulado.
if (W < 768) console.log("SKIP pulado em tela estreita: Course no editor (aviso sem botao abaixo de 768 px)")
else {
  await p.goto("http://localhost:3000/admin/kairo/design?step=course")
  const ws = p.locator("[data-design-ws]")
  await ws.waitFor()
  // Abaixo de 1280 px: passa o aviso, abre o painel esquerdo pelo trilho (isso sai do Course) e volta pelo menu Page.
  // Em 390 px o cartao da direita cobre o trilho e o painel, por isso os cliques ai sao disparados direto no elemento.
  const press = (loc) => (W < 600 ? loc.dispatchEvent("click") : loc.click())
  if (W < 1280) {
    await p.getByRole("button", { name: "Open the editor anyway" }).click()
    await press(ws.getByRole("button", { name: "Arrange", exact: true }).first())
    await press(ws.getByRole("button", { name: /^Page\b/ }).first())
    await press(p.getByRole("menuitem", { name: /Course page/ }))
  }
  const header = p.locator('[data-field="course-hero"]')
  ok("course: painel esquerdo com as secoes", await shows(header) && await header.isVisible())
  ok("course: interruptor do cabecalho desligado na lista", await header.getByRole("switch").isDisabled())
  await press(header.locator("button[aria-pressed]"))
  ok('course: "Always shown"', await shows(p.getByText("Always shown", { exact: true })))
  ok("course: interruptor do cabecalho desligado no painel direito", await p.getByRole("switch", { name: "Show Course header" }).isDisabled())
  const back = p.getByRole("button", { name: "Back to Bootcamp" })
  ok('course: botao "Back to Bootcamp"', await shows(back))
  await press(back)
  ok("course: volta para a pagina de cursos", await p.waitForURL((u) => u.searchParams.get("step") === "pages" && u.searchParams.get("page") === "courses", { timeout: 15000 }).then(() => true, () => false))
}

console.log(errs.length ? `FAIL erros de pagina: ${errs.join(" | ")}` : "OK   sem erros de pagina")
await b.close()
