"use client"

import { useId, useRef, useState } from "react"
import { MoreHorizontal, Plus, Star } from "@/components/icons"
import { toast } from "@/lib/toast"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Switch } from "@/components/ui/switch"
import { badgeTaken, pointsError, type Badge, type RankingSetup } from "@/lib/data/ranking"
import { saveFails } from "@/lib/data/schedule-rules"
import { cn } from "@/lib/utils"
import { AdminButton, AdminField, AdminModal, AdminTable, AdminTableHead, AdminTd, AdminTh, AdminTr, Callout, Panel, PanelHeader, adminControl } from "../ui"
import { trySave } from "./use-ranking"

type Update = (change: (r: RankingSetup) => Partial<RankingSetup>) => void

/** Ranking · 04 Points & badges (Figma 'Admin · 14 Ranking', 1485:118296): what each action is worth, and the badges. */
export function PointsAndBadges({ r, update }: { r: RankingSetup; update: Update }) {
  const [editing, setEditing] = useState<Badge | "new" | null>(null)
  const badges = r.badges ?? []
  const patch = (action: string, p: { points?: number; on?: boolean }, said: string, description?: string) =>
    trySave("Couldn't save the points", () => {
      update((now) => ({ points: now.points.map((x) => (x.action === action ? { ...x, ...p } : x)) }))
      toast.success(said, { description })
    })
  const remove = (b: Badge) =>
    trySave("Couldn't delete the badge", () => {
      const at = badges.findIndex((x) => x.id === b.id)
      update((now) => ({ badges: (now.badges ?? []).filter((x) => x.id !== b.id) }))
      toast(`${b.name} deleted`, { action: { label: "Undo", onClick: () => update((now) => ({ badges: [...(now.badges ?? []).slice(0, at), b, ...(now.badges ?? []).slice(at)] })) } })
    })

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 xl:grid-cols-[minmax(0,1fr)_420px]">
      <div className="grid min-w-0 gap-4">
        {r.points.every((p) => !p.on) && <Callout tone="warning">No action gives points, so the ranking stays still. Turn one on.</Callout>}
        {/* On a phone the number columns narrow, so Points and On stay on screen without sideways scrolling. */}
        <AdminTable minWidth={260} scrollLabel="Points per action">
          <AdminTableHead>
            <AdminTh>What ranks students</AdminTh>
            <AdminTh align="end" className="w-[130px] max-sm:w-[92px]">Points</AdminTh>
            <AdminTh align="end" className="w-[90px] max-sm:w-[68px]">On</AdminTh>
          </AdminTableHead>
          <tbody>
            {r.points.map((p) => (
              <AdminTr key={p.action}>
                <AdminTd className={cn("text-a-text", !p.on && "text-a-text-2")}>{p.action}</AdminTd>
                <AdminTd align="end">
                  <PointsCell label={p.action} value={p.points} onChange={(n) => patch(p.action, { points: n }, "Points saved", `${p.action}: ${n.toLocaleString("en")} points`)} />
                </AdminTd>
                <AdminTd align="end">
                  <Switch checked={p.on} onCheckedChange={(v) => patch(p.action, { on: v }, `${p.action} ${v ? "gives points" : "gives no points"}`)} aria-label={`${p.action} on`} />
                </AdminTd>
              </AdminTr>
            ))}
          </tbody>
        </AdminTable>
      </div>
      <Panel className="min-w-0 gap-3">
        <PanelHeader title="Badges" />
        {badges.length === 0 && <p className="t-body-m text-a-text-2">No badges yet. Add one for something worth celebrating.</p>}
        <ul className="flex flex-col gap-3">
          {badges.map((b) => (
            <li key={b.id} className="flex items-center gap-3">
              <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-a-accent-soft text-a-text-accent"><Star className="size-4" /></span>
              <span className="grid min-w-0 flex-1">
                <span className="truncate t-body-m text-a-text" title={b.name}>{b.name}</span>
                <span className="truncate t-caption text-a-text-2" title={b.text}>{b.text}</span>
              </span>
              <span className="shrink-0 t-caption text-a-text-2 tabular-nums">{b.earned === 0 ? "Not earned yet" : `${b.earned} ${b.earned === 1 ? "student" : "students"}`}</span>
              <DropdownMenu>
                <DropdownMenuTrigger render={<AdminButton aria-label={`Actions for ${b.name}`} hierarchy="ghost" size="md" iconOnly className="-mr-2 shrink-0" />}>
                  <MoreHorizontal />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => setEditing(b)}>Edit</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem variant="destructive" onClick={() => remove(b)}>Delete</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </li>
          ))}
        </ul>
        <div>
          <AdminButton hierarchy="ghost" size="md" onClick={() => setEditing("new")}>New badge <Plus /></AdminButton>
        </div>
      </Panel>
      <BadgeModal item={editing} badges={badges} update={update} onClose={() => setEditing(null)} />
    </div>
  )
}

/** A number that reads as text until you select it: then an input. A value that can't be saved keeps the input open and says why. */
function PointsCell({ label, value, onChange }: { label: string; value: number; onChange: (n: number) => void }) {
  const [edit, setEdit] = useState(false)
  const [draft, setDraft] = useState("")
  const [tried, setTried] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const id = useId()
  const error = pointsError(draft)
  // An emptied field only complains once the person asks to save it.
  const shown = edit && error && (draft.trim() !== "" || tried) ? error : ""
  const close = (refocus: boolean) => {
    setEdit(false)
    setTried(false)
    if (refocus) requestAnimationFrame(() => button.current?.focus())
  }
  const done = (byKey: boolean) => {
    if (error) return setTried(true)
    if (Number(draft) !== value) onChange(Number(draft))
    close(byKey)
  }
  if (edit)
    return (
      <span className="grid justify-items-end gap-1">
        <input
          autoFocus
          type="text"
          inputMode="numeric"
          aria-label={`Points for ${label}`}
          aria-invalid={!!shown || undefined}
          aria-describedby={shown ? id : undefined}
          value={draft}
          onFocus={(e) => e.currentTarget.select()}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={() => done(false)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault()
              done(true)
            }
            if (e.key === "Escape") {
              e.preventDefault()
              close(true)
            }
          }}
          className="h-7 w-full max-w-20 rounded-a-md border border-a-border-focus bg-a-field px-2 text-right t-body-m text-a-text tabular-nums outline-none aria-[invalid=true]:border-a-border-danger pointer-coarse:h-10"
        />
        {shown && <span id={id} role="alert" className="t-caption text-a-danger">{shown}</span>}
      </span>
    )
  return (
    <button ref={button} type="button" aria-label={`${label}: ${value} points. Change`} onClick={() => (setDraft(String(value)), setEdit(true))} className="-mr-1.5 rounded-a-sm px-1.5 py-1 t-body-m text-a-text-2 tabular-nums outline-none transition-colors duration-300 hover:bg-a-hover hover:text-a-text focus-visible:ring-2 focus-visible:ring-a-border-focus pointer-coarse:min-h-10">
      {value.toLocaleString("en")}
    </button>
  )
}

function BadgeModal({ item, badges, update, onClose }: { item: Badge | "new" | null; badges: Badge[]; update: Update; onClose: () => void }) {
  const [name, setName] = useState("")
  const [text, setText] = useState("")
  const [failed, setFailed] = useState(false)
  const [key, setKey] = useState<string | null>(null)
  const k = item === null ? null : item === "new" ? "new" : item.id
  const original = item === null || item === "new" ? undefined : item
  if (k !== key && k !== null) {
    setKey(k)
    setName(original?.name ?? "")
    setText(original?.text ?? "")
    setFailed(false)
  }
  if (k === null && key !== null) setKey(null)
  const taken = !!name.trim() && badgeTaken(name, badges, original?.id)
  const invalid = !name.trim() || !text.trim() || taken || (!!original && name.trim() === original.name && text.trim() === original.text)
  const save = () => {
    if (invalid) return
    if (saveFails(name, navigator.onLine)) return setFailed(true)
    const next: Badge = { id: original?.id ?? `b${Date.now()}`, name: name.trim(), text: text.trim(), earned: original?.earned ?? 0 }
    update((r) => ({ badges: original ? (r.badges ?? []).map((b) => (b.id === next.id ? next : b)) : [...(r.badges ?? []), next] }))
    toast.success(original ? `${next.name} saved` : `${next.name} added`, { description: original ? undefined : "Students see it in Ranking." })
    onClose()
  }
  const enter = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault()
      save()
    }
  }
  return (
    <AdminModal open={item !== null} onOpenChange={(o) => !o && onClose()} title={original ? "Edit badge" : "New badge"} subtitle="Students get it when they do what you describe." size="md" bodyClassName="gap-4" footer={<><AdminButton hierarchy="ghost" onClick={onClose}>Cancel</AdminButton><AdminButton disabled={invalid} onClick={save}>{failed ? "Try again" : original ? "Save badge" : "Add badge"}</AdminButton></>}>
      {failed && (
        <Callout tone="danger" action={<AdminButton hierarchy="secondary" size="md" onClick={save}>Try again</AdminButton>}>
          Couldn&apos;t save. Check your connection and try again.
        </Callout>
      )}
      <AdminField label="Name" error={taken ? "You already have a badge with this name" : undefined}>
        <input value={name} maxLength={40} aria-invalid={taken || undefined} onKeyDown={enter} onChange={(e) => (setName(e.target.value), setFailed(false))} placeholder="Early bird" className={cn(adminControl, "h-11")} />
      </AdminField>
      <AdminField label="How it's earned">
        <input value={text} maxLength={80} onKeyDown={enter} onChange={(e) => (setText(e.target.value), setFailed(false))} placeholder="Joined 5 live sessions" className={cn(adminControl, "h-11")} />
      </AdminField>
    </AdminModal>
  )
}

// Figma (Screens · Admin, atualizado 01/12/2026): Ranking · 04b Invalid points, 04c Badge name used, 04d Delete badge, 04e No action gives points
