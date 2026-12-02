"use client"

import { useEffect, useRef, useState } from "react"
import { toast } from "@/lib/toast"
import { ArrowLeft, Loader2 } from "@/components/icons"
import { SignupFrame, SignupTitle, useSignupGo } from "@/components/onboarding/signup-frame"
import { CODE_EXPIRED, CODE_WRONG, MAX_TRIES } from "@/components/onboarding/demo-emails"
import { AdminButton } from "@/components/admin/ui"
import { account, customCommunities, setAccount } from "@/lib/data/communities"
import { useAccount } from "@/lib/data/use-communities"

/**
 * Sign up · 03 Verify code (Figma 939:58478). Six boxes (Admin / Code box: 56 × 64, radius 10); paste works in any box
 * and the last digit verifies. Any six digits pass in the prototype except 000000 ("code doesn't match") and 111111
 * ("code expired"); three misses lock the boxes until a new code is sent. A coach logging back in goes to their platform;
 * everyone else goes on to About you.
 */
export default function Verify() {
  const go = useSignupGo()
  const acc = useAccount()
  const [digits, setDigits] = useState<string[]>(Array(6).fill(""))
  const [checking, setChecking] = useState(false)
  const [wrong, setWrong] = useState<"wrong" | "expired" | "locked">()
  const [tries, setTries] = useState(0)
  const [wait, setWait] = useState(30)
  const refs = useRef<(HTMLInputElement | null)[]>([])
  const full = digits.every(Boolean)
  const locked = tries >= MAX_TRIES
  const back = acc?.mode === "create" ? "/signup/create" : "/signup"

  useEffect(() => {
    if (wait <= 0) return
    const t = setTimeout(() => setWait((w) => w - 1), 1000)
    return () => clearTimeout(t)
  }, [wait])

  const verify = (next = digits) => {
    if (next.some((d) => !d) || checking || locked) return
    setChecking(true)
    setWrong(undefined)
    setTimeout(() => {
      // Prototype: 000000 doesn't match and 111111 expired, so both error states can be seen.
      const code = next.join("")
      if (code === CODE_WRONG || code === CODE_EXPIRED) {
        const n = tries + 1
        setTries(n)
        setChecking(false)
        setWrong(n >= MAX_TRIES ? "locked" : code === CODE_EXPIRED ? "expired" : "wrong")
        setDigits(Array(6).fill(""))
        refs.current[0]?.focus()
        return
      }
      setAccount({ verified: true })
      const a = account()
      const mine = a?.setupSlug ? customCommunities().find((c) => c.slug === a.setupSlug) : undefined
      if (a?.mode === "login" && mine) go(mine.status === "live" ? `/admin/${mine.slug}` : `/admin/${mine.slug}/getting-started`)
      else go("/signup/about")
    }, 600)
  }

  const set = (i: number, value: string) => {
    const clean = value.replace(/\D/g, "")
    if (locked) return
    setWrong(undefined)
    if (!clean) return setDigits((d) => d.map((x, j) => (j === i ? "" : x)))
    // One digit typed, or the whole code pasted into any box.
    const next = [...digits]
    clean
      .split("")
      .slice(0, 6 - i)
      .forEach((d, k) => (next[i + k] = d))
    setDigits(next)
    refs.current[Math.min(5, i + clean.length)]?.focus()
    if (next.every(Boolean)) verify(next)
  }

  return (
    <SignupFrame>
      <div className="flex flex-col gap-5">
        <AdminButton hierarchy="text" className="w-fit pl-0 [&_svg]:transition-transform [&_svg]:duration-200 hover:[&_svg]:-translate-x-0.5" onClick={() => go(back, -1)}>
          <ArrowLeft /> Back
        </AdminButton>
        <SignupTitle title="Enter the 6-digit code" text={<>We sent it to {acc?.email || "your e-mail"}.</>} />
        <div className="flex gap-2.5 max-sm:gap-2" role="group" aria-label="Verification code" aria-describedby={wrong ? "code-error" : undefined}>
          {digits.map((d, i) => (
            <input
              key={i}
              ref={(el) => {
                refs.current[i] = el
              }}
              value={d}
              inputMode="numeric"
              autoComplete={i === 0 ? "one-time-code" : "off"}
              autoFocus={i === 0}
              aria-label={`Digit ${i + 1}`}
              readOnly={checking || locked}
              aria-invalid={!!wrong || undefined}
              data-filled={d ? "" : undefined}
              data-checking={checking ? "" : undefined}
              style={{ "--i": i } as React.CSSProperties}
              onChange={(e) => set(i, e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Backspace" && !d && i > 0) refs.current[i - 1]?.focus()
                if (e.key === "ArrowLeft" && i > 0) refs.current[i - 1]?.focus()
                if (e.key === "ArrowRight" && i < 5) refs.current[i + 1]?.focus()
                if (e.key === "Enter") verify()
              }}
              onFocus={(e) => e.target.select()}
              className="h-16 w-0 min-w-0 flex-1 rounded-a-10 border border-a-border-strong bg-a-subtle text-center t-heading-xl text-a-text aria-invalid:border-a-border-danger outline-none transition-[background-color,border-color] duration-300 ease-out hover:bg-a-hover focus:border-a-border-active focus:bg-a-raised data-[filled]:animate-[onb-pop_180ms_cubic-bezier(0.23,1,0.32,1)] data-[checking]:border-a-border-active data-[checking]:[transition-delay:calc(var(--i)*60ms)] motion-reduce:animate-none"
            />
          ))}
        </div>
        {wrong && (
          <p id="code-error" role="alert" className="-mt-2 t-body-m text-a-danger">
            {wrong === "expired" ? "That code expired. Send a new one and try again." : wrong === "locked" ? "Too many tries. Send a new code to keep going." : "That code doesn’t match. Check your e-mail and try again."}
          </p>
        )}
        <AdminButton className="w-full" disabled={!full || checking || locked} onClick={() => verify()}>
          {checking ? (
            <>
              Checking… <Loader2 className="animate-spin" />
            </>
          ) : (
            "Verify"
          )}
        </AdminButton>
        <div className="flex flex-wrap items-center gap-1.5 t-body-m text-a-text-2">
          <span>Didn&apos;t get it?</span>
          {wait > 0 && !locked ? (
            <span className="tabular-nums text-a-text-3">Send a new code in 0:{String(wait).padStart(2, "0")}</span>
          ) : (
            <button className="inline-flex min-h-6 -my-[3px] items-center rounded-a-xs text-a-text-accent outline-none hover:underline focus-visible:ring-2 focus-visible:ring-a-border-focus pointer-coarse:-mx-2 pointer-coarse:-my-[11px] pointer-coarse:min-h-10 pointer-coarse:px-2" onClick={() => (setWait(30), setTries(0), setWrong(undefined), setDigits(Array(6).fill("")), refs.current[0]?.focus(), toast("New code sent."))}>
              Send a new code
            </button>
          )}
          <button className="ml-auto inline-flex min-h-6 -my-[3px] items-center rounded-a-xs outline-none hover:text-a-text focus-visible:ring-2 focus-visible:ring-a-border-focus pointer-coarse:-mr-2 pointer-coarse:-my-[11px] pointer-coarse:min-h-10 pointer-coarse:px-2" onClick={() => go(back, -1)}>
            Change e-mail
          </button>
        </div>
      </div>
    </SignupFrame>
  )
}
