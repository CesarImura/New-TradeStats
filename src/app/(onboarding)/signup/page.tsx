"use client"

import { useState } from "react"
import { SignupFrame, SignupTitle, useSignupGo } from "@/components/onboarding/signup-frame"
import { demoMail } from "@/components/onboarding/demo-emails"
import { AdminButton, AdminField, adminControl } from "@/components/admin/ui"
import { Loader2 } from "@/components/icons"
import { account, setAccount } from "@/lib/data/communities"
import { cn } from "@/lib/utils"

/** Sign up · 01 Log in (Figma 939:56957). One e-mail field, a code instead of a password, and the way to a new account. */
export default function LogIn() {
  const go = useSignupGo()
  const [email, setEmail] = useState("")
  // Rule (19/11): the button stays disabled until the e-mail is valid; a format error shows only after the field was left with something typed.
  const [left, setLeft] = useState(false)
  const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  // Prototype scenarios (docs/onboarding-flow.md): unknown@ has no account; offline@ fails to send the code once.
  const [problem, setProblem] = useState<string>()
  const [busy, setBusy] = useState(false)
  const [tries, setTries] = useState(0)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!ok || busy) return
    const kind = demoMail(email)
    if (kind === "unknown") return setProblem("We couldn't find an account with that e-mail. Check it, or create an account.")
    if (kind === "offline" && tries === 0) {
      setBusy(true)
      setProblem(undefined)
      setTimeout(() => {
        setBusy(false)
        setTries(1)
        setProblem("We couldn't send the code. Try again.")
      }, 700)
      return
    }
    const cur = account()
    // Same e-mail as the coach on this browser: keep their account (and the platform they set up).
    if (cur && cur.email.toLowerCase() === email.trim().toLowerCase()) setAccount({ mode: "login", verified: false })
    else setAccount({ name: "", email: email.trim(), approved: false, verified: false, mode: "login", setupSlug: undefined, answers: undefined })
    go("/signup/verify")
  }

  return (
    <SignupFrame>
      <form onSubmit={submit} noValidate className="flex flex-col gap-5">
        <SignupTitle title="Log in" text="We e-mail you a 6-digit code. No password." />
        <AdminField label="E-mail" error={problem ?? (left && email.trim() && !ok ? "That e-mail doesn't look right." : undefined)}>
          {(f) => <input {...f} type="email" autoComplete="email" autoFocus value={email} onChange={(e) => (setEmail(e.target.value), setProblem(undefined))} onBlur={() => setLeft(true)} placeholder="you@example.com" className={cn(adminControl, "h-11")} />}
        </AdminField>
        <div className="flex flex-col gap-3">
          <AdminButton type="submit" className="w-full" disabled={!ok || busy}>
            {busy ? (
              <>
                Sending… <Loader2 className="animate-spin" />
              </>
            ) : problem && tries ? (
              "Try again"
            ) : (
              "Send code"
            )}
          </AdminButton>
          <AdminButton type="button" hierarchy="secondary" className="w-full" onClick={() => go("/signup/create")}>
            Create account
          </AdminButton>
        </div>
      </form>
    </SignupFrame>
  )
}
