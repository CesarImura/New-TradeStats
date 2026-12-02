"use client"

import { useState } from "react"
import Link from "next/link"
import { toast } from "@/lib/toast"
import { useCoach } from "@/components/coach/coach-provider"
import { Checkbox } from "@/components/ui/checkbox"
import { Switch } from "@/components/ui/switch"
import { isFreeTier, useGroups, useTiers } from "@/lib/data/access"
import { COMPETITION_METRICS, RANK_TODAY, dayLabel } from "@/lib/data/people"
import { competitionErrors, stateOf, type RankingCompetition, type RankingSetup } from "@/lib/data/ranking"
import { saveFails } from "@/lib/data/schedule-rules"
import { cn } from "@/lib/utils"
import { AdminButton, AdminField, AdminModal, AdminSegmented, Callout, adminControl } from "../ui"

const BLANK: RankingCompetition = { id: "", name: "", metric: "rules", start: "2025-11-15", end: "2025-11-30", prize: "", entrants: 0, who: "everyone", picked: [], nicknames: true }
const FIELDS = ["name", "metric", "start", "end", "prize", "who", "nicknames"] as const
const same = (a: RankingCompetition, b: RankingCompetition) => FIELDS.every((k) => a[k] === b[k]) && [...(a.picked ?? [])].sort().join() === [...(b.picked ?? [])].sort().join()

/** Ranking · 03 New competition (Figma 'Admin · 14 Ranking', 1485:118296): create, edit, and (when it ended) look. */
export function CompetitionModal({ item, list, update, onClose, onSaved }: { item: RankingCompetition | "new" | null; list: RankingCompetition[]; update: (change: (r: RankingSetup) => Partial<RankingSetup>) => void; onClose: () => void; onSaved: () => void }) {
  const { coach, base } = useCoach()
  const tiers = useTiers(coach).filter((t) => !isFreeTier(t))
  const groups = useGroups(coach)
  const options = [...tiers.map((t) => ({ id: t.id, name: t.name })), ...groups.map((g) => ({ id: g.id, name: g.name }))]
  const [c, setC] = useState<RankingCompetition>(BLANK)
  const [failed, setFailed] = useState(false)
  const [key, setKey] = useState<string | null>(null)
  const k = item === null ? null : item === "new" ? "new" : item.id
  // Open with this competition's values each time (derived state, no effect).
  if (k !== key && k !== null) {
    setKey(k)
    setFailed(false)
    setC(item === "new" ? BLANK : { ...(item as RankingCompetition) })
  }
  if (k === null && key !== null) setKey(null)
  const isNew = item === "new"
  const original = item === null || item === "new" ? undefined : item
  const ended = !!original && stateOf(original).status === "ended"
  const set = (p: Partial<RankingCompetition>) => (setFailed(false), setC((v) => ({ ...v, ...p })))
  const errors = competitionErrors(c, { original, others: list, options: options.map((o) => o.id) })
  // Rule (19/11): the action stays disabled until the form is valid (and, when editing, changed); an empty name never shows an error.
  const invalid = Object.values(errors).some(Boolean) || (!!original && same(c, original))
  const submit = () => {
    if (invalid || ended) return
    if (saveFails(c.name, navigator.onLine)) return setFailed(true)
    const status = ({ upcoming: "scheduled", running: "running", ended: "ended" } as const)[stateOf(c).status]
    const next: RankingCompetition = { ...c, status, id: isNew ? `c${Date.now()}` : c.id, name: c.name.trim(), prize: c.prize.trim() || "Bragging rights", picked: c.who === "pick" ? (c.picked ?? []).filter((id) => options.some((o) => o.id === id)) : [] }
    update((r) => ({ competitions: isNew ? [next, ...r.competitions] : r.competitions.map((x) => (x.id === next.id ? next : x)) }))
    const when = next.start > RANK_TODAY ? `Starts ${dayLabel(next.start)}.` : `Ends ${dayLabel(next.end)}.`
    const who = coach.modules.ranking ? "Students who can enter see it in Ranking." : "Students see it once Ranking is switched on."
    toast.success(isNew ? `${next.name} ${status === "scheduled" ? "scheduled" : "is running"}` : `${next.name} saved`, { description: `${when} ${who}` })
    onSaved()
    onClose()
  }
  const toggle = (id: string, on: boolean) => set({ picked: on ? [...(c.picked ?? []), id] : (c.picked ?? []).filter((x) => x !== id) })

  return (
    <AdminModal
      open={item !== null}
      onOpenChange={(o) => !o && onClose()}
      title={isNew ? "New competition" : ended ? c.name : "Edit competition"}
      subtitle={ended ? "It ended, so it can't be changed." : "Students who can enter see it in Ranking."}
      className="sm:max-w-[560px] [&_h2]:[overflow-wrap:anywhere]"
      bodyClassName="gap-5"
      footer={
        <>
          <AdminButton hierarchy="ghost" onClick={onClose}>{ended ? "Close" : "Cancel"}</AdminButton>
          {!ended && <AdminButton disabled={invalid} onClick={submit}>{failed ? "Try again" : isNew ? "Create competition" : "Save competition"}</AdminButton>}
        </>
      }>
      {failed && (
        <Callout tone="danger" action={<AdminButton hierarchy="secondary" size="md" onClick={submit}>Try again</AdminButton>}>
          Couldn&apos;t save. Check your connection and try again.
        </Callout>
      )}
      <fieldset disabled={ended} className="contents">
        <div className="contents" onKeyDown={(e) => { if ((e.metaKey || e.ctrlKey) && e.key === "Enter") { e.preventDefault(); submit() } }}>
          <AdminField label="Name" error={c.name.trim() && errors.name ? errors.name : undefined}>
            <input value={c.name} maxLength={60} aria-invalid={(!!c.name.trim() && !!errors.name) || undefined} onChange={(e) => set({ name: e.target.value })} placeholder="November discipline cup" className={cn(adminControl, "h-11")} />
          </AdminField>
          <div className="grid gap-1.5">
            <span className="t-caption text-a-text">Ranks by</span>
            <AdminSegmented label="Ranks by" value={c.metric} onChange={(v) => set({ metric: v })} options={COMPETITION_METRICS} />
          </div>
          <div className="grid grid-cols-2 items-start gap-3 max-sm:grid-cols-1">
            <AdminField label="Starts" error={(!ended && errors.start) || undefined}>
              <input type="date" required value={c.start} aria-invalid={(!ended && !!errors.start) || undefined} onChange={(e) => set({ start: e.target.value })} className={cn(adminControl, "h-11")} />
            </AdminField>
            <AdminField label="Ends" error={(!ended && errors.end) || undefined}>
              <input type="date" required value={c.end} aria-invalid={(!ended && !!errors.end) || undefined} onChange={(e) => set({ end: e.target.value })} className={cn(adminControl, "h-11")} />
            </AdminField>
          </div>
          <div className="grid gap-1.5">
            <span className="t-caption text-a-text">Who can enter</span>
            <AdminSegmented label="Who can enter" value={c.who} onChange={(v) => set({ who: v })} options={[{ value: "everyone", label: "Everyone", disabled: ended }, { value: "pick", label: "Pick tiers or groups", disabled: ended }]} />
            {c.who === "pick" &&
              (options.length === 0 ? (
                <p className="mt-1 t-caption text-a-text-2">
                  No paid tiers or groups yet. <Link href={`${base}/sales?tab=tiers`} className="text-a-text underline underline-offset-2 outline-none focus-visible:ring-2 focus-visible:ring-a-border-focus">Add them in Sales &amp; payments</Link>, or choose Everyone.
                </p>
              ) : (
                <div className="mt-1 flex flex-wrap gap-x-5 gap-y-2">
                  {options.map((o) => (
                    <label key={o.id} className="flex min-w-0 items-center gap-2.5 t-body-m text-a-text pointer-coarse:min-h-10">
                      <Checkbox disabled={ended} checked={(c.picked ?? []).includes(o.id)} onCheckedChange={(v) => toggle(o.id, !!v)} />
                      <span className="min-w-0 [overflow-wrap:anywhere]">{o.name}</span>
                    </label>
                  ))}
                  {!ended && errors.who && <span className="w-full t-caption text-a-danger">{errors.who}</span>}
                </div>
              ))}
          </div>
          <AdminField label="Prize" optional>
            <input value={c.prize} maxLength={60} onChange={(e) => set({ prize: e.target.value })} placeholder="A free month of Trading Desk" className={cn(adminControl, "h-11")} />
          </AdminField>
          <span className="h-px shrink-0 bg-a-border" aria-hidden />
          <label className="flex items-center justify-between gap-4">
            <span className="grid"><span className="t-body-m text-a-text">Nicknames instead of real names</span><span className="t-caption text-a-text-2">They still see their own position</span></span>
            <Switch disabled={ended} checked={c.nicknames} onCheckedChange={(v) => set({ nicknames: v })} aria-label="Nicknames instead of real names" />
          </label>
        </div>
      </fieldset>
    </AdminModal>
  )
}

// Figma (Screens · Admin, atualizado 01/12/2026): Ranking · 03b Errors, 03c Couldn’t save
