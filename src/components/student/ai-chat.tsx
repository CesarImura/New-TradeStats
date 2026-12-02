"use client"

import { useEffect, useRef, useState } from "react"
import { usePathname } from "next/navigation"
import { ArrowUp, BookOpen, CandlestickChart, Lock, Sparkles } from "@/components/icons"
import { toast } from "@/lib/toast"
import { useCoach } from "@/components/coach/coach-provider"
import { AiMark, useStudentTier } from "@/components/courses/shared"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Textarea } from "@/components/ui/textarea"
import { DEFAULT_AI, SUGGESTED, aiAnswer, aiTradeAnswer, answerQuota, askAi, type AiReply } from "@/lib/data/ai"
import { featureTiers, isFreeTier, useAccess, useTiers } from "@/lib/data/access"
import { TRADES, fmtR, sideLabel } from "@/lib/data/trades"
import { useStored } from "@/lib/prototype-store"
import { cn } from "@/lib/utils"
import { OwnTitle } from "@/components/student/own-title"

type Msg = { id: number; from: "me" | "ai"; text: string; reply?: AiReply; typing?: boolean; failed?: boolean; retry?: AiReply }
const MAX_LEN = 500
/** Simulated failure: a question that mentions "offline" or "timeout" fails the first time, then works on "Try again". */
const FAILS = /\b(offline|timeout)\b/i

/** STU-17 · Chat with the coach's AI, ask about a trade, see what's left of today's questions. */
export function StudentAi({ props = {} }: { props?: Record<string, string | boolean> } = {}) {
  const { coach, preview } = useCoach()
  const tier = useStudentTier()
  const tiers = useTiers(coach)
  const access = useAccess(coach.slug)
  const inAdmin = usePathname().startsWith("/admin/")
  const ai = useStored(`${coach.slug}:ai`, DEFAULT_AI)
  const paid = tiers.filter((t) => !isFreeTier(t))
  const aiTiers = featureTiers(access, tiers, "ai")
  // Who gets it is set in Sales → Access and Features & quotas; the coach's Design preview always shows it open.
  const own = answerQuota(ai, tier, paid.findIndex((t) => t.id === tier))
  const allowed = preview || inAdmin || (aiTiers.includes(tier) && own !== null)
  const quota = own ?? answerQuota(ai, paid[0]?.id ?? tier, 0) ?? 20
  const paused = ai.on.answer === false
  const [log, setLog] = useState<Msg[]>([])
  const [q, setQ] = useState("")
  const [picking, setPicking] = useState(false)
  const end = useRef<HTMLDivElement>(null)
  const nextId = useRef(0)
  const timers = useRef<number[]>([])
  const retried = useRef(false)
  const thinking = log.some((m) => m.typing)
  // A failed question doesn't use up one of today's questions.
  const used = 4 + log.filter((m) => m.from === "ai" && !m.failed).length
  const left = quota === 0 ? Infinity : Math.max(0, quota - used)

  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth", block: "end" })
  }, [log])
  useEffect(() => {
    const t = timers.current
    return () => t.forEach((x) => window.clearTimeout(x))
  }, [])

  const answer = (id: number, text: string, reply: AiReply) => {
    timers.current.push(
      window.setTimeout(() => {
        const fails = FAILS.test(text) && !retried.current
        setLog((l) => l.map((m) => (m.id === id ? (fails ? { ...m, typing: false, failed: true, retry: reply } : { ...m, typing: false, text: reply.text, reply, failed: false, retry: undefined }) : m)))
        if (fails) retried.current = true
      }, 900),
    )
  }
  const ask = (text: string, reply: AiReply) => {
    if (left <= 0 || thinking) return false
    const id = ++nextId.current * 2
    setLog((l) => [...l, { id, from: "me", text }, { id: id + 1, from: "ai", text: "", typing: true }])
    answer(id + 1, text, reply)
    return true
  }
  const retry = (id: number) => {
    const m = log.find((x) => x.id === id)
    const me = log.find((x) => x.id === id - 1)
    if (!m?.retry || !me || thinking) return
    setLog((l) => l.map((x) => (x.id === id ? { ...x, typing: true, failed: false } : x)))
    answer(id, me.text, m.retry)
  }

  if (!allowed || paused) {
    // The next tier up that has the assistant (never the student's own or a lower one: the assistant starts at the first paid tier).
    const needed = paid.slice(paid.findIndex((t) => t.id === tier) + 1).find((t) => aiTiers.includes(t.id) && answerQuota(ai, t.id, paid.indexOf(t)) !== null)
    return (
      <div className="flex flex-col page-gap">
        <OwnTitle><h1 className="text-3xl leading-tight md:text-4xl">{coach.wording.ai}</h1></OwnTitle>
        <div className="grid place-items-center gap-3 rounded-(--radius) border border-dashed px-6 py-16 text-center">
          <Lock className="size-7 text-muted-foreground" />
          <p className="font-medium">{paused ? `${coach.wording.ai} is paused for now` : needed ? `${coach.wording.ai} is part of ${needed.name}` : `${coach.wording.ai} isn't part of any plan yet`}</p>
          <p className="max-w-sm text-sm text-muted-foreground">{paused ? `${coach.coachName} turned answers off for a while. Check back soon.` : `Answers from ${coach.coachName}'s lessons, with the exact minute to rewatch.`}</p>
          {!paused && needed && <Button onClick={() => toast(`Upgrade to ${needed.name}`, { description: "Opens the plan change with the price difference." })}>Upgrade to {needed.name}</Button>}
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col page-gap">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <OwnTitle>
          <div className="flex flex-col gap-1">
          <span className="eyebrow">{String(props.intro || `Answers from ${coach.coachName}'s lessons`)}</span>
          <h1 className="text-3xl leading-tight md:text-4xl">{coach.wording.ai}</h1>
        </div>
        </OwnTitle>
        <div className="grid w-48 gap-1.5 text-sm">
          <span className="flex justify-between text-muted-foreground">
            Questions today <span className="text-foreground tabular-nums">{quota === 0 ? "Unlimited" : `${left} left`}</span>
          </span>
          {quota > 0 && <Progress value={Math.min(100, (used / quota) * 100)} />}
        </div>
      </div>

      <Card className="min-h-[52svh] gap-0 p-0">
        <div className="flex flex-1 flex-col gap-4 p-5" role="log" aria-live="polite" aria-label="Conversation">
          {log.length === 0 && (
            <div className="grid flex-1 place-items-center py-8 text-center">
              <div className="grid max-w-md justify-items-center gap-4">
                <span className="grid size-12 place-items-center rounded-(--r-inner) bg-primary text-primary-foreground">
                  <Sparkles className="size-6" />
                </span>
                <div className="grid gap-1">
                  <p className="text-lg">{String(props.welcome || `Ask anything about trading the ${coach.coachName} way`)}</p>
                  <p className="text-sm text-muted-foreground">{String(props.welcomeText || "Answers come from the lessons, with the exact minute to rewatch. No signals, no investment advice.")}</p>
                </div>
                <div className="grid w-full gap-2">
                  {SUGGESTED.map((s) => (
                    <button key={s} disabled={thinking} onClick={() => ask(s, aiAnswer(s))} className="rounded-(--r-inner) border px-3 py-2 text-left text-sm hover:bg-muted disabled:opacity-50">
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
          {log.map((m) =>
            m.from === "me" ? (
              <p key={m.id} className="max-w-[80%] self-end rounded-(--r-inner) bg-primary px-3.5 py-2 text-sm text-primary-foreground">
                {m.text}
              </p>
            ) : (
              <div key={m.id} className="grid max-w-[85%] gap-2 self-start rounded-(--r-inner) bg-muted px-3.5 py-2.5 text-sm">
                <AiMark className="justify-self-start" />
                {m.typing ? (
                  <span className="flex gap-1 py-1" aria-label="Thinking">
                    {[0, 1, 2].map((d) => (
                      <span key={d} className="size-1.5 animate-bounce rounded-full bg-muted-foreground" style={{ animationDelay: `${d * 120}ms` }} />
                    ))}
                  </span>
                ) : m.failed ? (
                  <>
                    <p>I couldn&apos;t answer that just now. It didn&apos;t count as one of today&apos;s questions.</p>
                    <Button type="button" size="sm" variant="outline" className="justify-self-start" onClick={() => retry(m.id)}>
                      Try again
                    </Button>
                  </>
                ) : (
                  <>
                    <p>{m.text}</p>
                    {m.reply?.source && (
                      <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        {m.reply.trade ? <CandlestickChart className="size-3.5" /> : <BookOpen className="size-3.5" />}
                        {m.reply.source}
                      </span>
                    )}
                  </>
                )}
              </div>
            ),
          )}
          <div ref={end} />
        </div>

        <div className="grid gap-2 border-t p-3">
          {picking && (
            <div className="grid gap-1 rounded-(--r-inner) border p-1">
              {TRADES.slice(0, 4).map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    setPicking(false)
                    ask(`What about my ${t.symbol} ${sideLabel(t.side)} on ${t.date}?`, aiTradeAnswer(t))
                  }}
                  className="flex items-center gap-3 rounded-(--r-inner) px-2.5 py-1.5 text-left text-sm hover:bg-muted"
                >
                  <span className="w-24 text-muted-foreground">{t.date}</span>
                  <span className="flex-1">
                    {t.symbol} {sideLabel(t.side)} · {t.setup}
                  </span>
                  <span className={cn("tabular-nums", t.r >= 0 ? "text-profit" : "text-loss")}>{fmtR(t.r)}</span>
                </button>
              ))}
            </div>
          )}
          <form
            className="flex items-end gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              if (q.trim() && ask(q.trim(), aiAnswer(q))) setQ("")
            }}
          >
            <Button type="button" variant="outline" onClick={() => setPicking((p) => !p)} className="shrink-0">
              <CandlestickChart /> <span className="hidden sm:inline">Ask about a trade</span>
            </Button>
            <Textarea
              rows={1}
              value={q}
              maxLength={MAX_LEN}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault()
                  e.currentTarget.form?.requestSubmit()
                }
              }}
              placeholder={left > 0 ? (props.placeholder ? String(props.placeholder) : `${askAi(coach.wording.ai)}…`) : "No questions left today. Back tomorrow."}
              disabled={left <= 0}
              aria-label="Your question"
              className="max-h-32 min-h-9 resize-none"
            />
            <Button type="submit" size="icon" disabled={!q.trim() || left <= 0 || thinking} aria-label="Send">
              <ArrowUp />
            </Button>
          </form>
          {q.length >= MAX_LEN - 50 && <span className="justify-self-end text-xs text-muted-foreground tabular-nums">{q.length}/{MAX_LEN}</span>}
        </div>
      </Card>
    </div>
  )
}
