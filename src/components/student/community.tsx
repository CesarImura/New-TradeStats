"use client"

import { useState } from "react"
import { Flag, Heart, MessageCircle, Pin } from "@/components/icons"
import { toast } from "@/lib/toast"
import type { Announcement } from "@/components/admin/community/community-admin"
import { NO_ANNOUNCEMENTS, NO_REPORTS, REPORTS, type Report } from "@/components/admin/community/community-parts"
import { useCommunityData } from "@/components/admin/kit"
import { useCoach } from "@/components/coach/coach-provider"
import { useStudentTier } from "@/components/courses/shared"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { DEFAULT_RULES, DEFAULT_SPACES, type Space } from "@/lib/data/community"
import { ANNOUNCEMENTS } from "@/lib/data/people"
import { useStored } from "@/lib/prototype-store"
import { cn } from "@/lib/utils"
import { OwnTitle } from "@/components/student/own-title"

const NO_LIKES: string[] = []
const REPORT_REASONS = ["Signals or copy-trading", "Promotion of other groups", "Unkind to a member", "Off topic"]

/** STU-30 the community feed: the coach's posts and announcements. Discord has its own page (StudentDiscord). */
export function StudentCommunity({ props = {} }: { props?: Record<string, string | boolean> } = {}) {
  const { coach } = useCoach()
  const tier = useStudentTier()
  // A platform made in setup starts with no announcements, as in the admin.
  const [list] = useCommunityData<Announcement[]>(coach.slug, "announcements", ANNOUNCEMENTS, NO_ANNOUNCEMENTS)
  const [, setReports] = useCommunityData<Report[]>(coach.slug, "reports", REPORTS, NO_REPORTS)
  const [reported, setReported] = useCommunityData(coach.slug, "reported", NO_LIKES)
  const [liked, setLiked] = useCommunityData(coach.slug, "liked", NO_LIKES)
  // "Who sees it": a space for one tier shows only to that tier.
  const spaces = useStored<Space[]>(`${coach.slug}:spaces`, DEFAULT_SPACES).filter((s) => !s.audience || s.audience === tier)
  const rules = useStored<string[]>(`${coach.slug}:rules`, DEFAULT_RULES).filter((r) => r.trim())
  const [space, setSpace] = useState("all")
  const [showRules, setShowRules] = useState(false)
  const spaceIds = spaces.map((s) => s.id)
  const visible = list.filter((a) => !a.scheduled && (!a.tiers?.length || a.tiers.includes(tier)) && (!a.space || spaceIds.includes(a.space)))
  const report = (a: Announcement, reason: string) => {
    if (reported.includes(a.id)) return toast("You already reported this post")
    const where = `#${spaces.find((s) => s.id === (a.space ?? "news"))?.name ?? "general"} · ${coach.coachName}`
    setReports((l) => (l.some((r) => r.id === `p-${a.id}`) ? l.map((r) => (r.id === `p-${a.id}` ? { ...r, reports: r.reports + 1, when: "just now" } : r)) : [{ id: `p-${a.id}`, title: a.title, where, reason, reports: 1, when: "just now" }, ...l]))
    setReported((l) => [...l, a.id])
    toast("Thanks, we’ll take a look", { description: "The coach reviews reported posts." })
  }
  const showSpaces = props.spaces !== false && spaces.length > 0
  const showRulesButton = props.rules !== false && rules.length > 0
  const shown = visible.filter((a) => space === "all" || (a.space ?? "news") === space).sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned))

  return (
    <div className="flex flex-col page-gap">
      <OwnTitle>
        <div className="flex flex-col gap-1">
        <span className="eyebrow">{visible.length} posts · {coach.name}</span>
        <h1 className="text-3xl leading-tight md:text-4xl">{coach.wording.community}</h1>
      </div>
      </OwnTitle>

      <div className="grid max-w-3xl gap-4">
        {(showSpaces || showRulesButton) && (
          <div className="flex flex-wrap items-center gap-1.5">
            {showSpaces &&
              [{ id: "all", name: "All" }, ...spaces].map((s) => (
                <button
                  key={s.id}
                  aria-pressed={space === s.id}
                  onClick={() => setSpace(s.id)}
                  className={cn("rounded-(--r-chip) border px-3 py-1 text-sm text-muted-foreground transition-colors hover:text-foreground", space === s.id && "border-foreground text-foreground")}
                >
                  {s.name}
                </button>
              ))}
            {showRulesButton && (
              <Button variant="ghost" size="sm" className="ml-auto" aria-expanded={showRules} onClick={() => setShowRules((v) => !v)}>
                Community rules
              </Button>
            )}
          </div>
        )}
        {showRules && showRulesButton && (
          <Card className="gap-2 px-5">
            <h2 className="text-base">Community rules</h2>
            <ol className="grid list-decimal gap-1 pl-4 text-sm text-muted-foreground">
              {rules.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ol>
          </Card>
        )}
        <section className="flex flex-col gap-3">
          <h2 className="text-xl">{String(props.feedTitle || `From ${coach.coachName}`)}</h2>
          {shown.length === 0 && <p className="rounded-(--radius) border border-dashed p-6 text-center text-sm text-muted-foreground">{space === "all" ? "No announcements yet." : "Nothing in this space yet. Posting in spaces is coming soon."}</p>}
          {shown.map((a) => {
            const on = liked.includes(a.id)
            return (
              <Card key={a.id} className="gap-2 px-5">
                <div className="flex items-center gap-2">
                  {a.pinned && (
                    <span className="flex items-center gap-1 rounded-(--r-chip) bg-highlight px-2 py-0.5 text-xs text-highlight-foreground">
                      <Pin className="size-3" /> Pinned
                    </span>
                  )}
                  <span className="ml-auto text-xs text-muted-foreground">{a.when}</span>
                </div>
                <h3 className="text-lg leading-snug">{a.title}</h3>
                <p className="text-sm text-muted-foreground">{a.body}</p>
                <div className="flex items-center gap-1 pt-1">
                  <Button variant="ghost" size="sm" onClick={() => setLiked((l) => (on ? l.filter((x) => x !== a.id) : [...l, a.id]))} className={cn(on && "text-primary")}>
                    <Heart className={cn(on && "fill-current")} /> {42 + (on ? 1 : 0)}
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => toast("Comments come with the full feed", { description: "For now you can react to posts." })}>
                    <MessageCircle /> 9
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger render={<Button variant="ghost" size="sm" className="ml-auto" aria-label={`Report ${a.title}`} />}>
                      {reported.includes(a.id) ? "Reported" : "Report"} <Flag />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {REPORT_REASONS.map((r) => (
                        <DropdownMenuItem key={r} onClick={() => report(a, r)}>{r}</DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </Card>
            )
          })}
        </section>

      </div>
    </div>
  )
}
