"use client"

import { useState } from "react"
import { ArrowDown, ArrowUp, Flame, Medal, Trophy } from "@/components/icons"
import { toast } from "@/lib/toast"
import { useCommunityData } from "@/components/admin/kit"
import { trySave, useJoined, useRanking } from "@/components/admin/ranking/use-ranking"
import { useNewPlatform } from "@/components/admin/use-new-platform"
import { useCoach } from "@/components/coach/coach-provider"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useViewerGroup, useViewerTier } from "@/lib/data/access"
import { LEVELS, dayLabel } from "@/lib/data/people"
import { ME, MY_BADGES, days, featuredCompetition, leaderboard, metricName, stateOf, type Period, type RankingCompetition } from "@/lib/data/ranking"
import { cn } from "@/lib/utils"
import { OwnTitle } from "@/components/student/own-title"

const COUNTS: Record<RankingCompetition["metric"], string> = {
  rules: "Days with every rule kept count.",
  lessons: "Lessons you finish between the dates count.",
  points: "Points you earn between the dates count.",
}

/** STU-25 leaderboards and competitions, STU-26 level, points, badges and streak. Reads what the coach set in Admin › Ranking. */
export function StudentRanking({ props = {} }: { props?: Record<string, string | boolean> } = {}) {
  const { coach } = useCoach()
  const fresh = useNewPlatform()
  const [r] = useRanking(coach.slug)
  const tier = useViewerTier(coach)
  const group = useViewerGroup(coach)?.id
  const [period, setPeriod] = useState<Period>("month")
  const [hidden, setHidden] = useCommunityData(coach.slug, "rank-hidden", false)
  const [nickname] = useCommunityData(coach.slug, "nickname", "alexm")
  const [joined, setJoined] = useJoined(coach.slug)
  const competition = featuredCompetition(r.competitions, tier, group)
  const nicknames = competition?.nicknames ?? true
  const rows = leaderboard(r.points, period, fresh)
  const points = leaderboard(r.points, "month", fresh).find((x) => x.id === ME)?.points ?? 0
  const level = [...LEVELS].reverse().find((l) => points >= l.from)!
  const next = LEVELS[LEVELS.indexOf(level) + 1]
  const badges = r.badges ?? []
  const ways = r.points.filter((p) => p.on)
  const showLevel = props.level !== false
  const showBadges = props.badges !== false
  const iAmIn = !!competition && joined.includes(competition.id)
  const running = !!competition && stateOf(competition).status === "running"

  const take = (c: RankingCompetition) =>
    trySave(iAmIn ? "Couldn't leave the competition" : "Couldn't join the competition", () => {
      setJoined((now) => (now.includes(c.id) ? now.filter((id) => id !== c.id) : [...now, c.id]))
      toast.success(iAmIn ? "You left the competition" : "You're in", { description: iAmIn ? undefined : COUNTS[c.metric] })
    })
  const show = (on: boolean) =>
    trySave("Couldn't save your choice", () => {
      setHidden(!on)
      toast.success(on ? "You're on the leaderboard" : "You're hidden from the leaderboard")
    })

  return (
    <div className="flex flex-col page-gap">
      <OwnTitle>
        <div className="flex flex-col gap-1">
          <span className="eyebrow">Ranked by points</span>
          <h1 className="text-3xl leading-tight [overflow-wrap:anywhere] md:text-4xl">{coach.wording.ranking}</h1>
        </div>
      </OwnTitle>

      {competition && props.competition !== false && (
        <Card className="fx-hero flex-row flex-wrap items-center gap-4 px-5">
          <Trophy className="size-8 shrink-0" />
          <div className="grid min-w-0 flex-1 basis-52 gap-0.5 [overflow-wrap:anywhere]">
            <span className="eyebrow">Competition · {running ? `ends ${dayLabel(competition.end)}` : `starts in ${days(stateOf(competition).days)}`}</span>
            <span className="text-xl">{competition.name}</span>
            <span className="text-sm">
              Prize: {competition.prize} · {competition.entrants + (iAmIn ? 1 : 0)} taking part
            </span>
            <span className="text-sm">
              {dayLabel(competition.start)} – {dayLabel(competition.end)} · Ranks by {metricName(competition.metric).toLowerCase()}
            </span>
          </div>
          <Button variant="secondary" className="max-lg:min-h-10" onClick={() => take(competition)}>
            {iAmIn ? "Leave" : "Take part"}
          </Button>
        </Card>
      )}

      <div className={cn("grid grid-cols-[minmax(0,1fr)] gap-4", (showLevel || showBadges) && "lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]")}>
        <Card className="min-w-0 gap-3 self-start px-0">
          <div className="flex flex-wrap items-center justify-between gap-2 px-5">
            <h2 className="min-w-0 text-lg [overflow-wrap:anywhere]">{String(props.boardTitle || "Leaderboard")}</h2>
            <Tabs value={period} onValueChange={(v) => setPeriod(v as Period)}>
              <TabsList aria-label="Period">
                <TabsTrigger value="week">Week</TabsTrigger>
                <TabsTrigger value="month">Month</TabsTrigger>
                <TabsTrigger value="all">All time</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
          {rows.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-muted-foreground">No points yet. You earn them with lessons and rules kept.</p>
          ) : (
            <ol className="divide-y" aria-label="Positions">
              {rows.map((l, i) => {
                const me = l.id === ME
                const name = me ? (hidden ? "You (hidden from others)" : nicknames && nickname.trim() ? `You · ${nickname.trim()}` : "You") : nicknames ? l.nick : l.short
                return (
                  <li key={l.id} className={cn("flex items-center gap-3 px-5 py-2.5", me && "bg-primary/8")}>
                    <span className={cn("w-7 text-center font-heading text-lg tabular-nums", i < 3 && "text-primary")}>{i + 1}</span>
                    <Avatar className="size-8">
                      <AvatarFallback className="text-xs">{me || !nicknames ? l.initials : l.nick.slice(0, 2).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <span className="min-w-0 flex-1 truncate text-sm" title={name}>{name}</span>
                    <span className={cn("flex w-10 items-center justify-end gap-0.5 text-xs tabular-nums", l.change > 0 ? "text-profit" : l.change < 0 ? "text-loss" : "text-muted-foreground")}>
                      {l.change > 0 ? <ArrowUp className="size-3" aria-label="Up" /> : l.change < 0 ? <ArrowDown className="size-3" aria-label="Down" /> : null}
                      {l.change !== 0 ? Math.abs(l.change) : "–"}
                    </span>
                    <span className="min-w-14 text-right tabular-nums">{l.shown.toLocaleString("en")}</span>
                  </li>
                )
              })}
            </ol>
          )}
          {r.optOut && (
            <label className="flex items-center justify-between gap-3 border-t px-5 pt-3 text-sm">
              <span className="grid">
                Show me on the leaderboard
                <span className="text-xs text-muted-foreground">{nicknames ? "Others see your nickname, never amounts" : "Others see your name, never amounts"}</span>
              </span>
              <Switch checked={!hidden} onCheckedChange={show} aria-label="Show me on the leaderboard" />
            </label>
          )}
        </Card>

        {(showLevel || showBadges) && (
          <div className="flex min-w-0 flex-col gap-4">
            {showLevel && (
              <Card className="gap-3 px-5">
                <span className="eyebrow">Your level</span>
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <span className="text-2xl">{level.name}</span>
                  <span className="text-sm text-muted-foreground tabular-nums">{points.toLocaleString("en")} points</span>
                </div>
                {next && (
                  <>
                    <Progress aria-label={`Progress to ${next.name}`} value={((points - level.from) / (next.from - level.from)) * 100} />
                    <span className="text-xs text-muted-foreground">
                      {(next.from - points).toLocaleString("en")} points to {next.name}
                    </span>
                  </>
                )}
                <div className="grid gap-1.5 border-t pt-3">
                  <span className="eyebrow">How you earn points</span>
                  {ways.length === 0 ? (
                    <span className="text-sm text-muted-foreground">No action gives points right now.</span>
                  ) : (
                    <ul className="grid gap-1 text-sm">
                      {ways.map((p) => (
                        <li key={p.action} className="flex justify-between gap-3">
                          <span className="min-w-0">{p.action}</span>
                          <span className="shrink-0 text-muted-foreground tabular-nums">+{p.points.toLocaleString("en")}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                {!fresh && (
                  <div className="flex items-center gap-2 border-t pt-3 text-sm">
                    <Flame className="size-4 text-primary" /> 6-day streak of keeping your rules
                  </div>
                )}
              </Card>
            )}
            {showBadges && (
              <Card className="gap-3 px-5">
                <span className="eyebrow">Badges</span>
                {badges.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No badges yet.</p>
                ) : (
                  <ul className="grid grid-cols-3 gap-2">
                    {badges.map((b) => {
                      const earned = !fresh && MY_BADGES.includes(b.id)
                      return (
                        <li key={b.id} title={b.text} className={cn("grid min-w-0 content-start justify-items-center gap-1.5 rounded-(--r-inner) border p-2.5 text-center", !earned && "border-dashed text-muted-foreground")}>
                          <Medal className={cn("size-6", earned ? "text-primary" : "text-muted-foreground")} />
                          <span className="max-w-full text-xs leading-tight [overflow-wrap:anywhere]">{b.name}</span>
                          <span className="sr-only">{earned ? "Earned" : "Not earned yet"}. {b.text}</span>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
