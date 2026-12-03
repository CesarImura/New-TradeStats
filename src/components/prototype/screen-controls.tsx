"use client"

import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { setPaymentResult, usePaymentResult } from "./demo-store"

const RESULTS = [["paid", "Paid"], ["declined", "Card declined"], ["bank", "Bank asks to confirm"]] as const

/** What the screen on show needs to be demonstrated: the answer of the payment partner, or how the e-mail code behaves. Nothing on other screens. */
export function ScreenControls() {
  const path = usePathname()
  const result = usePaymentResult()
  const [, area, , page] = path.split("/")
  if (area !== "site") return null
  const payment = page === "offer" || page === "checkout"
  const codes = page === "login" || page === "join" || page === "invite" || page === "account"
  if (!payment && !codes) return null
  return (
    <div className="grid gap-3">
      {payment && (
        <div className="grid gap-1.5">
          <span className="t-caption text-a-text-3">What the payment returns</span>
          <div role="group" aria-label="What the payment returns" className="flex flex-wrap gap-1">
            {RESULTS.map(([r, label]) => (
              <button key={r} type="button" aria-pressed={result === r} onClick={() => setPaymentResult(r)} className={cn("h-7 rounded-a-sm border px-2 t-caption-medium outline-none transition-colors duration-300 ease-out focus-visible:ring-2 focus-visible:ring-a-border-focus", result === r ? "border-[var(--admin-color-control-on)] bg-a-raised text-a-text" : "border-a-border text-a-text-2 hover:text-a-text")}>
                {label}
              </button>
            ))}
          </div>
        </div>
      )}
      {codes && (
        <p className="t-caption text-a-text-3">
          E-mail codes: 000000 doesn&apos;t match, 111111 has expired, any other six digits work.
          {page === "invite" && " Add ?invite=expired to the link to see an expired invitation."}
        </p>
      )}
    </div>
  )
}
