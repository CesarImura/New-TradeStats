"use client"

import { MoreHorizontal, Plus, Trophy } from "@/components/icons"
import { toast } from "@/lib/toast"
import { useCoach } from "@/components/coach/coach-provider"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { RANK_TODAY } from "@/lib/data/people"
import { dateLine, metricName, stateLabel, stateOf, winnerOf, type RankingCompetition, type RankingSetup } from "@/lib/data/ranking"
import { AdminButton, EmptyState, Panel, Tag } from "../ui"
import { trySave, useJoined } from "./use-ranking"

type Update = (change: (r: RankingSetup) => Partial<RankingSetup>) => void

/** Ranking · 02 Competitions (Figma 'Admin · 14 Ranking', 1485:118296): one card per competition, with edit, end now and delete. */
export function Competitions({ r, update, fresh, onEdit, onNew }: { r: RankingSetup; update: Update; fresh: boolean; onEdit: (c: RankingCompetition) => void; onNew: () => void }) {
  const { coach } = useCoach()
  const [joined] = useJoined(coach.slug)
  if (r.competitions.length === 0) return <EmptyState icon={Trophy} title="No competitions yet" description="Run one for a month: pick what ranks students and a prize." actions={<AdminButton onClick={onNew}>New competition <Plus /></AdminButton>} />

  const remove = (c: RankingCompetition) =>
    trySave("Couldn't delete the competition", () => {
      const at = r.competitions.findIndex((x) => x.id === c.id)
      update((now) => ({ competitions: now.competitions.filter((x) => x.id !== c.id) }))
      toast(`${c.name} deleted`, { action: { label: "Undo", onClick: () => update((now) => ({ competitions: [...now.competitions.slice(0, at), c, ...now.competitions.slice(at)] })) } })
    })
  const endNow = (c: RankingCompetition) =>
    trySave("Couldn't end the competition", () => {
      const winner = winnerOf(c, r.points, fresh)
      const swap = (next: RankingCompetition) => update((now) => ({ competitions: now.competitions.map((x) => (x.id === c.id ? next : x)) }))
      swap({ ...c, endedOn: RANK_TODAY, status: "ended", winner })
      toast(`${c.name} ended`, { description: winner ? `${winner} wins: ${c.prize}` : "Nobody took part, so there is no winner.", action: { label: "Undo", onClick: () => swap(c) } })
    })

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2">
      {r.competitions.map((c) => {
        const status = stateOf(c).status
        return (
          <Panel key={c.id} className="min-w-0 gap-4">
            <div className="flex items-start gap-2">
              <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1">
                <h2 className="min-w-0 t-heading-s text-a-text [overflow-wrap:anywhere]">{c.name}</h2>
                <Tag tone={status === "running" ? "success" : undefined}>{stateLabel(c)}</Tag>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger render={<AdminButton aria-label={`Actions for ${c.name}`} hierarchy="ghost" size="md" iconOnly className="-mr-2 shrink-0" />}>
                  <MoreHorizontal />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => onEdit(c)}>{status === "ended" ? "View" : "Edit"}</DropdownMenuItem>
                  {status === "running" && <DropdownMenuItem onClick={() => endNow(c)}>End now</DropdownMenuItem>}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem variant="destructive" onClick={() => remove(c)}>Delete</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            <dl className="grid grid-cols-3 gap-4 px-1">
              {([["Ranks by", metricName(c.metric)], ["Prize", c.prize], ["Entrants", String(c.entrants + (joined.includes(c.id) ? 1 : 0))]] as const).map(([k, v]) => (
                <div key={k} className="grid min-w-0 content-start gap-1.5">
                  <dt className="t-caption text-a-text-2">{k}</dt>
                  <dd className="line-clamp-2 t-body-m text-a-text [overflow-wrap:anywhere]" title={v}>{v}</dd>
                </div>
              ))}
            </dl>
            <p className="t-caption text-a-text-2 [overflow-wrap:anywhere]">{dateLine(c)}</p>
          </Panel>
        )
      })}
    </div>
  )
}

// Figma (Screens · Admin, atualizado 01/12/2026): Ranking · 02c End now, 01c Leaderboard Nothing yet
