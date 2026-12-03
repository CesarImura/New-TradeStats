"use client"

import { useState } from "react"
import Link from "next/link"
import { Plus, Trophy, Users } from "@/components/icons"
import { useCoach } from "@/components/coach/coach-provider"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { useGroups } from "@/lib/data/access"
import { leaderboard, type Period, type RankingCompetition } from "@/lib/data/ranking"
import { cn } from "@/lib/utils"
import { PageHeader } from "../kit"
import { useNewPlatform } from "../use-new-platform"
import { AdminButton, AdminFilter, EmptyState, AdminSegmented, AdminTable, AdminTableFooter, AdminTableHead, AdminTabs, AdminTd, AdminTh, AdminTr, Callout } from "../ui"
import { TabPanel } from "@/components/admin/ui"
import { CompetitionModal } from "./competition-modal"
import { Competitions } from "./competitions-tab"
import { PointsAndBadges } from "./points-tab"
import { useRanking } from "./use-ranking"

const PERIODS = [{ value: "week", label: "This week" }, { value: "month", label: "This month" }, { value: "all", label: "All time" }] as const
const TABS = [{ id: "leaderboard", label: "Leaderboard" }, { id: "competitions", label: "Competitions" }, { id: "points", label: "Points & badges" }] as const
type Tab = (typeof TABS)[number]["id"]

/** Ranking (Figma 'Admin · 14 Ranking', 1485:118296: 01 Leaderboard, 02 Competitions, 03 New competition, 04 Points & badges). */
export function RankingAdmin() {
  const { coach, base } = useCoach()
  const fresh = useNewPlatform()
  const [r, update] = useRanking(coach.slug)
  const [tab, setTab] = useState<Tab>("leaderboard")
  const [editing, setEditing] = useState<RankingCompetition | "new" | null>(null)
  // The coach's view only: the student's leaderboard keeps its own period.
  const [period, setPeriod] = useState<Period>("month")
  const [group, setGroup] = useState("all")

  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-4">
      <PageHeader
        title="Ranking"
        text="Leaderboard, competitions, points and badges"
        actions={
          <AdminButton hierarchy={tab === "competitions" && r.competitions.length === 0 ? "secondary" : "primary"} onClick={() => setEditing("new")}>
            New competition <Plus />
          </AdminButton>
        }
      />
      {!coach.modules.ranking && (
        <Callout tone="warning" icon={<Trophy className="size-4" />} action={<AdminButton nativeButton={false} render={<Link href={`${base}/design`} />} hierarchy="secondary" size="md">Review</AdminButton>}>
          Ranking is switched off, so students don&apos;t see it yet.
        </Callout>
      )}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <AdminTabs label="Ranking sections" tabs={TABS} value={tab} onChange={setTab} />
        {tab === "leaderboard" && <LeaderboardControls period={period} setPeriod={setPeriod} group={group} setGroup={setGroup} />}
      </div>
      <TabPanel value={tab} order={TABS.map((t) => t.id)}>
        {tab === "leaderboard" && <Leaderboard rows={leaderboard(r.points, period, fresh)} group={group} fresh={fresh} showAll={() => setGroup("all")} />}
        {tab === "competitions" && <Competitions r={r} update={update} fresh={fresh} onEdit={setEditing} onNew={() => setEditing("new")} />}
        {tab === "points" && <PointsAndBadges r={r} update={update} />}
      </TabPanel>
      <CompetitionModal item={editing} list={r.competitions} update={update} onClose={() => setEditing(null)} onSaved={() => setTab("competitions")} />
    </div>
  )
}

function LeaderboardControls({ period, setPeriod, group, setGroup }: { period: Period; setPeriod: (v: Period) => void; group: string; setGroup: (v: string) => void }) {
  const { coach } = useCoach()
  const groups = useGroups(coach)
  return (
    <>
      <div className="flex-1" />
      <AdminSegmented size="sm" label="Period" value={period} onChange={setPeriod} options={PERIODS} className="w-[300px] max-sm:w-full" />
      <AdminFilter label="Group" ariaLabel="Group" value={group} onValueChange={setGroup} options={[{ value: "all", label: "All groups" }, ...groups.map((g) => ({ value: g.id, label: g.name }))]} />
    </>
  )
}

function Leaderboard({ rows: all, group, fresh, showAll }: { rows: ReturnType<typeof leaderboard>; group: string; fresh: boolean; showAll: () => void }) {
  const { coach } = useCoach()
    const rows = all.filter((b) => group === "all" || b.group === group)
  const nobodyScores = rows.length > 0 && rows.every((b) => b.shown === 0)
  // Figma 'Ranking · 01c Leaderboard · Nothing yet' (2874:43754): a group with nobody in it is an empty state, not an empty table.
  if (!fresh && rows.length === 0) return <EmptyState icon={Users} title="No students in this group yet" description="Points appear here once someone in the group is active." actions={group !== "all" ? <AdminButton hierarchy="secondary" size="md" onClick={showAll}>Show all groups</AdminButton> : undefined} />
  return (
    <AdminTable minWidth={760} scrollLabel="Leaderboard" footer={<AdminTableFooter>{nobodyScores ? "No action gives points right now. Turn one on in Points & badges." : "Ranks by points: lessons and rules kept. Students can opt out."}</AdminTableFooter>}>
      <AdminTableHead>
        <AdminTh width={64}>#</AdminTh>
        <AdminTh>Student</AdminTh>
        <AdminTh width={200}>Tier</AdminTh>
        <AdminTh width={130} align="end">Points</AdminTh>
        <AdminTh width={140} align="end">Rules kept</AdminTh>
        <AdminTh width={110} align="end">Move</AdminTh>
      </AdminTableHead>
      <tbody>
        {rows.length === 0 && (
          <tr className="border-t border-a-border">
            <td colSpan={6} className="px-5 py-10 t-body-m text-a-text-2">
              {/* Sticks to the visible part of a table that scrolls sideways, so it reads on a phone. */}
              <span className="sticky left-5 grid w-[min(100%,calc(100vw-5rem))] justify-items-center gap-3 text-center sm:static sm:w-auto">
                <span>No points yet. Students earn them with lessons and rules kept.</span>
                              </span>
            </td>
          </tr>
        )}
        {rows.map((l, i) => (
          <AdminTr key={l.id}>
            <AdminTd className={cn("tabular-nums", i < 3 && "text-a-text-accent")}>{i + 1}</AdminTd>
            <AdminTd>
              <div className="flex min-w-0 items-center gap-2.5 text-a-text">
                <Avatar className="size-8"><AvatarFallback>{l.initials}</AvatarFallback></Avatar>
                <span className="min-w-0 break-words">{l.name}</span>
              </div>
            </AdminTd>
            <AdminTd>{coach.tiers.find((t) => t.id === l.tier)?.name ?? "—"}</AdminTd>
            <AdminTd align="end" className="text-a-text">{l.shown.toLocaleString("en")}</AdminTd>
            <AdminTd align="end">{l.rules}%</AdminTd>
            <AdminTd align="end" className={l.change > 0 ? "text-a-success" : l.change < 0 ? "text-a-danger" : ""}>{l.change > 0 ? `+${l.change}` : l.change < 0 ? `−${Math.abs(l.change)}` : "0"}</AdminTd>
          </AdminTr>
        ))}
      </tbody>
    </AdminTable>
  )
}
