"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { addDays, addMinutes, endOfMonth, format, isSameMonth, startOfMonth, startOfWeek } from "date-fns"
import { ChevronDown, ChevronLeft, ChevronRight, Info, Plus, Settings, Trash2 } from "@/components/icons"
import { toast } from "@/lib/toast"
import { useCoach } from "@/components/coach/coach-provider"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Checkbox } from "@/components/ui/checkbox"
import { Switch } from "@/components/ui/switch"
import { STUDENTS, tierFor } from "@/lib/data/people"
import { newStreamKey, saveLivestreams, streamItems, useLivestreams, type Livestream } from "@/lib/data/livestreams"
import {
  NOW,
  at,
  freeSlots,
  hhmm,
  isSampleBooking,
  isSampleEvent,
  itemsBetween,
  saveSchedule,
  stamp,
  useSchedule,
  type Booking,
  type CalEvent,
  type EventKind,
  type Item,
  type NewsItem,
  type Window,
} from "@/lib/data/schedule"
import {
  callsInMonth,
  callsInWindow,
  eventConflicts,
  eventProblems,
  rescheduleProblem,
  saveFails,
  shiftSeries,
  skipDay,
  weekLabel,
  windowProblem,
  wholeCount,
  type Busy,
} from "@/lib/data/schedule-rules"
import { cn } from "@/lib/utils"
import { PageHeader } from "../kit"
import { SampleNotice, SetupTip, useWizardCommunity } from "../setup-checklist"
import { AdminSelect, AdminButton, AdminDrawer, AdminField, AdminFilter, AdminModal, AdminSegmented, AdminTable, AdminTableFooter, AdminTableHead, AdminTabs, AdminTd, AdminTh, AdminToolbar, AdminTr, Callout, EmptyState, OptionCard, Panel, StepIndicator, Tag, adminControl } from "../ui"
import { AdminMonth, AdminWeek, KIND_DOT } from "./calendar-views"
import { TabPanel } from "@/components/admin/ui"

/** What the calendar computes around the month on screen, so a weekly event never runs out when you page ahead. */
const rangeAround = (cursor: Date) => ({ from: addDays(startOfMonth(cursor), -7), to: addDays(endOfMonth(cursor), 8) })
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
const TABS = [
  { id: "calendar", label: "Calendar" },
  { id: "availability", label: "Availability" },
  { id: "news", label: "News" },
] as const
type Tab = (typeof TABS)[number]["id"]
type View = "week" | "month"
/** The event being edited: `event` is what the form starts from (an occurrence of a series starts on its own day); `series` is the stored event. */
type Editing = { event: CalEvent; series: CalEvent | null; /** Opened from the preview's Cancel event: only the confirmation shows. */ cancel?: boolean }
/** The preview of an event (Calendar 01e) and the box of the event it opened from, so it can sit beside it. */
type Peek = { item: Item; box: { left: number; right: number; top: number; bottom: number } | null }

/** Calendar (Figma 532:7850, 01 to 05): the week, the event form, 1:1 availability, economic news and a call's details. */
export function AdminCalendar() {
  const { coach, base } = useCoach()
  const router = useRouter()
  const schedule = useSchedule(coach)
  const streams = useLivestreams(coach)
  const [tab, setTab] = useState<Tab>("calendar")
  const [impact, setImpact] = useState("all")
  const [period, setPeriod] = useState("week")
  const [view, setView] = useState<View>("week")
  const [cursor, setCursor] = useState(NOW)
  const [editing, setEditing] = useState<Editing | null>(null)
  const [isNew, setIsNew] = useState(false)
  const [open, setOpen] = useState<Item | null>(null)
  const [peek, setPeek] = useState<Peek | null>(null)
  const closePeek = useCallback(() => setPeek(null), [])

  // A community made in setup starts on the sample events; they read "Sample ·" until replaced.
  const wizard = useWizardCommunity(coach.slug)
  const sample = (e?: CalEvent) => !!wizard && !!e && isSampleEvent(coach, e.id)
  const sampleBooking = (b?: Booking) => !!wizard && !!b && isSampleBooking(coach, b.id)
  const range = rangeAround(cursor)
  const own = itemsBetween(schedule, range.from, range.to, { bookings: "all" })
  const items = [...own, ...streamItems(streams, own, range.from, range.to)]
    .sort((a, b) => +a.start - +b.start)
    .map((i) => (sample(i.event) || sampleBooking(i.booking) ? { ...i, title: `Sample · ${i.title}` } : i))
  const weekStart = startOfWeek(cursor, { weekStartsOn: 1 })
  const counted = items.filter((i) => i.kind !== "news" && (view === "month" ? isSameMonth(i.start, cursor) : i.start >= weekStart && i.start < addDays(weekStart, 7))).length
  const step = (dir: 1 | -1) => setCursor((c) => (view === "month" ? new Date(c.getFullYear(), c.getMonth() + dir, 1) : addDays(c, dir * 7)))

  const newEvent = (start: Date) => {
    setIsNew(true)
    setEditing({ series: null, event: { id: `e${Date.now()}`, kind: "live", title: "", start: stamp(start), minutes: 90, repeat: "none", tiers: [], signedUp: 0, streamed: true, reminders: ["1d", "1h"], host: coach.coachName } })
  }

  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-4">
      <PageHeader
        title="Calendar"
        text={`Livestreams, calls and news · ${counted} ${counted === 1 ? "event" : "events"} this ${view}`}
        actions={
          <>
            {tab !== "availability" && (
              <AdminButton onClick={() => setTab("availability")} hierarchy="secondary">
                Call settings <Settings />
              </AdminButton>
            )}
            <AdminButton onClick={() => newEvent(new Date(NOW.getFullYear(), NOW.getMonth(), NOW.getDate(), 15, 30))}>
              New event <Plus />
            </AdminButton>
          </>
        }
      />
      <SetupTip task="live" />
      <SampleNotice show={schedule.events.some((e) => sample(e))}>
        Events and 1:1 bookings marked Sample are examples, so you can see how your calendar looks. Replace or delete them before you invite students.
      </SampleNotice>

      <AdminToolbar className="min-h-8">
        <AdminTabs label="Calendar" value={tab} onChange={setTab} tabs={TABS} />
        <div className="flex-1" />
        {tab === "calendar" && (
          <>
            <AdminButton hierarchy="secondary" size="md" onClick={() => setCursor(NOW)}>Today</AdminButton>
            <AdminButton hierarchy="secondary" size="md" iconOnly aria-label="Previous" onClick={() => step(-1)}><ChevronLeft /></AdminButton>
            <AdminButton hierarchy="secondary" size="md" iconOnly aria-label="Next" onClick={() => step(1)}><ChevronRight /></AdminButton>
            <span aria-live="polite" className="px-1 t-body-m-medium text-a-text tabular-nums">{view === "month" ? format(cursor, "MMMM yyyy") : weekLabel(weekStart)}</span>
            <AdminSegmented label="View" value={view} onChange={setView} options={[{ value: "week", label: "Week" }, { value: "month", label: "Month" }]} className="w-[132px] gap-1.5" />
          </>
        )}
        {tab === "news" && (
          <>
            <AdminFilter label="Impact" value={impact} onValueChange={setImpact} options={[{ value: "all", label: "All" }, { value: "high", label: "High" }, { value: "medium", label: "Medium" }, { value: "low", label: "Low" }]} />
            <AdminFilter ariaLabel="Period" value={period} onValueChange={setPeriod} options={[{ value: "week", label: "This week" }, { value: "next", label: "Next week" }, { value: "all", label: "All upcoming" }]} />
          </>
        )}
      </AdminToolbar>

      <TabPanel value={tab} order={TABS.map((t) => t.id)} className="flex flex-col gap-4">
      {tab === "calendar" && (
        <>
          {view === "week" ? (
            <AdminWeek items={items} start={weekStart} onEmptySlot={newEvent} onSelect={select} />
          ) : (
            <AdminMonth items={items} cursor={cursor} onSelect={select} onDay={(d) => (setCursor(d), setView("week"))} />
          )}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 t-caption text-a-text-2">
            {(["live", "call", "one-on-one", "news"] as const).map((k) => (
              <span key={k} className="flex items-center gap-1.5">
                <span aria-hidden className={cn("h-3 w-0.5 rounded-full", KIND_DOT[k])} />
                {k === "call" ? "Group call / Workshop" : k === "news" ? "No-trade news" : k === "one-on-one" ? "1:1 call" : "Live session"}
              </span>
            ))}
            <span aria-hidden className="h-px min-w-px flex-1" />
            <span>Click an empty time to schedule something there.</span>
          </div>
        </>
      )}
      {tab === "availability" && <AvailabilityTab />}
      {tab === "news" && <NewsTab impact={impact} period={period} onOpen={(n) => setOpen({ key: n.id, kind: "news", title: n.title, start: at(n.start), end: addMinutes(at(n.start), 15), news: n })} />}
      </TabPanel>

      <EventPeek peek={peek} onClose={closePeek} onEdit={(i) => (setPeek(null), edit(i))} onCancel={(i) => (setPeek(null), edit(i, true))} onStart={(i) => (setPeek(null), startLive(i))} />
      <EventModal editing={editing} isNew={isNew} onClose={() => setEditing(null)} />
      <CallDrawer item={open?.booking ? open : null} onClose={() => setOpen(null)} />
      <NewsDrawer item={open?.news ? open : null} onClose={() => setOpen(null)} />
    </div>
  )

  function edit(i: Item, cancel?: boolean) {
    if (!i.event) return
    setIsNew(false)
    // The form opens on the session you clicked, not on the day the series started.
    setEditing({ series: i.event, event: { ...i.event, start: stamp(i.start) }, cancel })
  }
  /** Start live: the session gets its own livestream (made once), and the studio opens on it. */
  function startLive(i: Item) {
    const e = i.event
    if (!e) return
    const id = `lv-${e.id}-${stamp(i.start).slice(0, 10)}`
    if (!streams.some((s) => s.id === id)) {
      const s: Livestream = { id, title: e.title, description: e.description, startsAt: stamp(i.start), state: "scheduled", tiers: e.tiers, key: newStreamKey(), peak: 0, viewers: 0, chat: [], planned: e.minutes, where: "live" }
      saveLivestreams(coach, (l) => [...l, s])
    }
    router.push(`${base}/livestreams/${id}`)
  }
  function select(i: Item, el?: HTMLElement) {
    // Calendar 01e: a click opens the preview beside the event; Edit, Cancel event and Start live go on from it.
    if (i.event) {
      const r = el?.getBoundingClientRect()
      setPeek({ item: i, box: r ? { left: r.left, right: r.right, top: r.top, bottom: r.bottom } : null })
    } else if (i.stream) router.push(`${base}/livestreams/${i.stream.id}`)
    else setOpen(i)
  }
}

/* ---------- 02 New event ---------- */

const KIND_OPTIONS: { value: EventKind; label: string; note: string }[] = [
  { value: "live", label: "Live session", note: "Streamed here, saved as a lesson" },
  { value: "call", label: "Group call", note: "Q&A or review on video" },
  { value: "workshop", label: "Workshop", note: "Limited seats, can be paid" },
]
const LENGTHS = [30, 45, 60, 90, 120].map((m) => ({ value: String(m), label: m < 60 ? `${m} min` : m % 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m / 60} h` }))

/**
 * Calendar · 01e Week · Event peek (Figma 1580:66290): a 300 px card beside the event with its type, its day and time, who can join
 * (with the number of students, from the tiers) and the reminders; Edit, Cancel event and Start live below. On a phone it sits at the bottom.
 */
function EventPeek({ peek, onClose, onEdit, onCancel, onStart }: { peek: Peek | null; onClose: () => void; onEdit: (i: Item) => void; onCancel: (i: Item) => void; onStart: (i: Item) => void }) {
  const { coach } = useCoach()
  const [last, setLast] = useState(peek)
  if (peek && peek !== last) setLast(peek)
  const ref = useRef<HTMLDivElement>(null)
  const shown = peek ?? last
  const open = !!peek
  const item = shown?.item
  const e = item?.event

  // Closes on Escape, on a click outside, and when the page moves under it.
  useEffect(() => {
    if (!open) return
    const key = (k: KeyboardEvent) => k.key === "Escape" && onClose()
    const down = (p: PointerEvent) => !ref.current?.contains(p.target as Node) && onClose()
    document.addEventListener("keydown", key)
    document.addEventListener("pointerdown", down)
    window.addEventListener("resize", onClose)
    window.addEventListener("scroll", onClose, true)
    ref.current?.querySelector<HTMLElement>("button")?.focus()
    return () => {
      document.removeEventListener("keydown", key)
      document.removeEventListener("pointerdown", down)
      window.removeEventListener("resize", onClose)
      window.removeEventListener("scroll", onClose, true)
    }
  }, [open, onClose])

  if (!open || !shown || !item || !e) return null
  const picked = e.tiers.length ? coach.tiers.filter((t) => e.tiers.includes(t.id)) : coach.tiers
  const students = picked.reduce((n, t) => n + t.members, 0)
  const who = `${e.tiers.length ? picked.map((t) => t.name).join(", ") : "Everyone"} · ${students} students`
  const rows: [string, string][] = [
    ["Type", KIND_OPTIONS.find((k) => k.value === e.kind)?.label ?? ""],
    ["Who can join", who],
    ["Reminders", e.reminders.length ? "1 day and 1 hour before" : "No reminders"],
  ]
  const W = 300
  const vw = typeof window === "undefined" ? 1440 : window.innerWidth
  const vh = typeof window === "undefined" ? 900 : window.innerHeight
  const box = shown.box
  const style: React.CSSProperties =
    box && vw >= 640
      ? { width: W, left: Math.max(16, box.right + 8 + W <= vw - 16 ? box.right + 8 : box.left - 8 - W), top: Math.min(Math.max(16, box.top), Math.max(16, vh - 240)) }
      : { left: 16, right: 16, bottom: 16 }
  return (
    <div ref={ref} role="dialog" aria-label={`${e.title}, preview`} style={style}
      className="fixed z-50 flex flex-col gap-3.5 rounded-a-lg border border-a-border-strong bg-a-panel p-4 text-a-text shadow-2xl motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-150">
      <div className="flex gap-2.5">
        <span aria-hidden className={cn("w-[3px] shrink-0 self-stretch rounded-full", KIND_DOT[item.kind])} />
        <div className="grid min-w-0 gap-0.5">
          <span className="truncate t-body-m-medium text-a-text">{e.title}</span>
          <span className="t-caption text-a-text-2">{format(item.start, "EEE d MMM")} · {hhmm(item.start)} – {hhmm(item.end)}</span>
        </div>
      </div>
      {rows.map(([k, v]) => (
        <div key={k} className="flex items-center gap-2 t-caption"><span className="shrink-0 text-a-text-2">{k}</span><span aria-hidden className="h-px min-w-px flex-1" /><span className="text-right text-a-text">{v}</span></div>
      ))}
      <div className="flex items-center gap-2">
        <AdminButton hierarchy="ghost" size="md" onClick={() => onEdit(item)}>Edit</AdminButton>
        <AdminButton hierarchy="danger" size="md" onClick={() => onCancel(item)}>Cancel event</AdminButton>
        <span aria-hidden className="h-px min-w-px flex-1" />
        {e.streamed && <AdminButton size="md" onClick={() => onStart(item)}>Start live</AdminButton>}
      </div>
    </div>
  )
}

type Scope = "session" | "series"

function EventModal({ editing, isNew, onClose }: { editing: Editing | null; isNew: boolean; onClose: () => void }) {
  const { coach } = useCoach()
  const schedule = useSchedule(coach)
  const streams = useLivestreams(coach)
  const event = editing?.event ?? null
  const series = editing?.series ?? null
  const weekly = !isNew && series?.repeat === "weekly"
  const [draft, setDraft] = useState<CalEvent | null>(event)
  const [last, setLast] = useState(editing)
  const [more, setMore] = useState(false)
  const [pick, setPick] = useState(false)
  const [scope, setScope] = useState<Scope>("session")
  const [shown, setShown] = useState(false)
  const [failed, setFailed] = useState(false)
  const [asking, setAsking] = useState(false)
  if (editing !== last) {
    setLast(editing)
    setDraft(event)
    setMore(false)
    setPick(!!event && event.tiers.length > 0)
    setScope("session")
    setShown(false)
    setFailed(false)
    setAsking(!!editing?.cancel)
  }
  const cancelOnly = !!editing?.cancel
  const e = draft
  const set = (patch: Partial<CalEvent>) => (setFailed(false), setDraft((d) => (d ? { ...d, ...patch } : d)))

  // What else is on the calendar that day: a twin blocks the save, an overlap only warns.
  const others: Busy[] = (() => {
    if (!e) return []
    const day = at(e.start)
    const from = addDays(day, -1)
    const to = addDays(day, 2)
    const own = itemsBetween(schedule, from, to, { bookings: "all" }).filter((i) => i.kind !== "news" && i.event?.id !== e.id)
    return [...own, ...streamItems(streams, own, from, to)].map((i) => ({ title: i.title, start: i.start, end: i.end }))
  })()
  const problems = e ? eventProblems(e, { now: NOW, others, pickingTiers: pick, checkPast: isNew || e.start !== event?.start }) : {}
  const blocked = Object.values(problems).some(Boolean)
  const conflicts = e && !blocked ? eventConflicts(e, others) : []
  const unchanged = !isNew && !!e && !!event && JSON.stringify(e) === JSON.stringify(event)

  const save = () => {
    if (!e || unchanged) return
    setShown(true)
    if (blocked) return
    if (saveFails(e.title, navigator.onLine)) return setFailed(true)
    const next = { ...e, title: e.title.trim() }
    if (isNew) saveSchedule(coach, (s) => ({ ...s, events: [...s.events, next] }))
    else if (weekly && series && scope === "session") {
      // One session: that day leaves the series and becomes an event of its own.
      saveSchedule(coach, (s) => ({ ...s, events: [...s.events.map((x) => (x.id === series.id ? skipDay(x, event!.start.slice(0, 10)) : x)), { ...next, id: `e${Date.now()}`, repeat: "none", signedUp: 0, skip: undefined }] }))
    } else if (series) {
      const start = weekly ? shiftSeries(series.start, event!.start, next.start) : next.start
      saveSchedule(coach, (s) => ({ ...s, events: s.events.map((x) => (x.id === series.id ? { ...next, id: series.id, start } : x)) }))
    }
    toast.success(isNew ? "Scheduled. Students with access see it now." : weekly && scope === "session" ? "Saved for this session. The rest of the series stays as it was." : "Saved. Signed-up students are told about the change.")
    onClose()
  }
  /** Cancels a session, or the whole series, and offers Undo. */
  const cancel = (what: Scope) => {
    if (!series || !event) return
    const before = schedule
    const day = event.start.slice(0, 10)
    saveSchedule(coach, (s) => ({ ...s, events: what === "series" || series.repeat !== "weekly" ? s.events.filter((x) => x.id !== series.id) : s.events.map((x) => (x.id === series.id ? skipDay(x, day) : x)) }))
    toast(`${series.title} cancelled${what === "session" && series.repeat === "weekly" ? " for this session" : ""}. Signed-up students get an e-mail.`, {
      action: { label: "Undo", onClick: () => saveSchedule(coach, () => before) },
    })
    setAsking(false)
    onClose()
  }
  const lengths = e && !LENGTHS.some((l) => l.value === String(e.minutes)) ? [...LENGTHS, { value: String(e.minutes), label: `${e.minutes} min` }] : LENGTHS
  const show = (k: keyof typeof problems) => (shown ? problems[k] : undefined)

  return (
    <>
    <AdminModal
      open={!!event && !cancelOnly}
      onOpenChange={(o) => !o && onClose()}
      title={isNew ? "New event" : "Edit event"}
      subtitle={weekly ? "This event repeats every week. Choose what your changes apply to." : "Students with access see it right away."}
      bodyClassName="gap-5"
      footer={
        <div className="flex w-full items-center gap-2">
          {isNew ? <AdminButton hierarchy="ghost" onClick={onClose}>Cancel</AdminButton> : <AdminButton hierarchy="danger" onClick={() => (weekly ? setAsking(true) : cancel("series"))}>Cancel event <Trash2 /></AdminButton>}
          <span aria-hidden className="h-px min-w-px flex-1" />
          <AdminButton onClick={save} disabled={unchanged}>{failed ? "Try again" : isNew ? "Schedule" : "Save changes"}</AdminButton>
        </div>
      }>
      {e && (
        <>
          {weekly && <AdminSegmented label="Apply changes to" value={scope} onChange={setScope} options={[{ value: "session", label: `Only ${format(at(event!.start), "EEE d MMM")}` }, { value: "series", label: "Every week" }]} />}
          {failed && (
            <Callout tone="danger" action={<AdminButton hierarchy="secondary" size="md" onClick={save}>Try again</AdminButton>}>
              Couldn&apos;t save. Check your connection and try again.
            </Callout>
          )}
          <div role="radiogroup" aria-label="Type" className="grid gap-2">
            {KIND_OPTIONS.map((k) => (
              <OptionCard key={k.value} checked={e.kind === k.value} title={k.label} description={k.note} onSelect={() => set({ kind: k.value, streamed: k.value !== "call", seats: k.value === "workshop" ? (e.seats ?? 20) : e.seats })} />
            ))}
          </div>
          <div className="flex flex-col gap-4">
            <AdminField label="Title" error={show("title") ?? show("duplicate")}>
              <input autoFocus={isNew} value={e.title} aria-invalid={!!(show("title") ?? show("duplicate")) || undefined} onChange={(x) => set({ title: x.target.value })} placeholder="NY open, live trading" className={cn(adminControl, "h-11")} />
            </AdminField>
            <div className="grid gap-1.5">
              <span className="t-caption text-a-text">Who can join</span>
              <AdminSegmented label="Who can join" value={pick ? "tiers" : "all"} onChange={(v) => (setPick(v === "tiers"), set({ tiers: v === "all" ? [] : e.tiers.length ? e.tiers : coach.tiers.slice(1).map((t) => t.id) }))} options={[{ value: "all", label: "Everyone" }, { value: "tiers", label: "Pick tiers" }]} />
              {show("tiers") && <span className="t-caption text-a-danger">{show("tiers")}</span>}
              {pick && (
                <div className="flex flex-wrap gap-x-4 gap-y-2 pt-1">
                  {coach.tiers.map((t) => (
                    <label key={t.id} className="flex items-center gap-2 t-body-m text-a-text">
                      <Checkbox checked={e.tiers.includes(t.id)} onCheckedChange={(v) => set({ tiers: v ? [...e.tiers, t.id] : e.tiers.filter((x) => x !== t.id) })} />
                      {t.name}
                    </label>
                  ))}
                </div>
              )}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <AdminField label="Starts" error={show("start")}>
                <input type="datetime-local" value={e.start} aria-invalid={!!show("start") || undefined} onChange={(x) => x.target.value && set({ start: x.target.value })} className={cn(adminControl, "h-11 scheme-dark")} />
              </AdminField>
              <div className="grid gap-1.5">
                <span className="t-caption text-a-text">Length</span>
                <AdminSelect ariaLabel="Length" value={String(e.minutes)} onValueChange={(v) => set({ minutes: Number(v) })} options={lengths} />
              </div>
            </div>
          </div>
          {conflicts.length > 0 && (
            <Callout tone="warning">
              Overlaps {conflicts.slice(0, 2).map((c) => `${c.title} at ${hhmm(c.start)}`).join(" and ")}
              {conflicts.length > 2 ? ` and ${conflicts.length - 2} more` : ""}. You can still schedule it.
            </Callout>
          )}
          <hr className="m-0 h-px shrink-0 border-0 bg-a-border-subtle" />
          <label className="flex items-center justify-between gap-6">
            <span className="grid gap-0.5">
              <span className="t-body-m text-a-text">Reminders</span>
              <span className="t-caption text-a-text-2">{e.reminders.length ? "1 day and 1 hour before" : "No reminders"}</span>
            </span>
            <Switch checked={e.reminders.length > 0} onCheckedChange={(v) => set({ reminders: v ? ["1d", "1h"] : [] })} />
          </label>
          <button type="button" aria-expanded={more} onClick={() => setMore((m) => !m)} className="-mt-3 flex w-fit items-center gap-1 rounded-a-xs t-body-m text-a-text-2 outline-none hover:text-a-text focus-visible:ring-2 focus-visible:ring-a-border-focus">
            <ChevronDown className={cn("size-3.5 transition-transform duration-200", more && "rotate-180")} /> More options
          </button>
          {more && (
            <div className="flex flex-col gap-4 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-200">
              <label className="flex items-center justify-between gap-6 t-body-m text-a-text">
                Repeat every {format(at(e.start), "EEEE")}
                <Switch checked={e.repeat === "weekly"} onCheckedChange={(v) => set({ repeat: v ? "weekly" : "none" })} />
              </label>
              <label className="flex items-center justify-between gap-6">
                <span className="grid gap-0.5">
                  <span className="t-body-m text-a-text">Live in the platform</span>
                  <span className="t-caption text-a-text-2">Go live from here; the recording becomes a lesson.</span>
                </span>
                <Switch checked={e.streamed} onCheckedChange={(v) => set({ streamed: v })} />
              </label>
              <div className="flex items-center justify-between gap-6 t-body-m text-a-text">
                <label htmlFor="ev-seats">Limit seats</label>
                <span className="flex items-center gap-2">
                  {e.seats !== undefined && <input id="ev-seats" type="number" min={1} value={Number.isNaN(e.seats) ? "" : e.seats} aria-invalid={!!show("seats") || undefined} aria-describedby={show("seats") ? "ev-seats-note" : undefined} onChange={(x) => set({ seats: x.target.value === "" ? NaN : Number(x.target.value) })} className={cn(adminControl, "h-8 w-20 px-2")} />}
                  <Switch aria-label="Limit seats" checked={e.seats !== undefined} onCheckedChange={(v) => set({ seats: v ? 20 : undefined })} />
                </span>
              </div>
              {show("seats") && <span id="ev-seats-note" className="-mt-2 text-right t-caption text-a-danger">{show("seats")}</span>}
              <div className="flex items-center justify-between gap-6 t-body-m text-a-text">
                <label htmlFor="ev-price">Paid</label>
                <span className="flex items-center gap-2">
                  {e.price !== undefined && <input id="ev-price" value={e.price} aria-invalid={!!show("price") || undefined} aria-describedby={show("price") ? "ev-price-note" : undefined} onChange={(x) => set({ price: x.target.value })} className={cn(adminControl, "h-8 w-24 px-2")} />}
                  <Switch aria-label="Paid" checked={e.price !== undefined} onCheckedChange={(v) => set({ price: v ? "€49" : undefined })} />
                </span>
              </div>
              {show("price") && <span id="ev-price-note" className="-mt-2 text-right t-caption text-a-danger">{show("price")}</span>}
              <AdminField label="Description" optional>
                <textarea value={e.description ?? ""} onChange={(x) => set({ description: x.target.value })} placeholder="What students can expect." className={cn(adminControl, "block h-20 resize-none py-2.5")} />
              </AdminField>
              {!isNew && <p className="t-caption text-a-text-2">{e.signedUp} signed up{e.seats ? ` of ${e.seats} seats` : ""}.</p>}
            </div>
          )}
        </>
      )}
    </AdminModal>
    <AdminModal open={asking} onOpenChange={(o) => (setAsking(o), !o && cancelOnly && onClose())} title="Cancel this event?" subtitle={series ? (weekly ? `${series.title} repeats every week.` : series.title) : undefined} size="sm"
      footer={
        <div className="flex w-full flex-wrap items-center gap-2">
          <AdminButton hierarchy="ghost" onClick={() => (setAsking(false), cancelOnly && onClose())}>Keep it</AdminButton>
          <span aria-hidden className="h-px min-w-px flex-1" />
          {weekly ? (
            <>
              <AdminButton hierarchy="secondary" onClick={() => cancel("session")}>Only {event ? format(at(event.start), "EEE d MMM") : "this one"}</AdminButton>
              <AdminButton hierarchy="danger" onClick={() => cancel("series")}>Every week</AdminButton>
            </>
          ) : (
            <AdminButton hierarchy="danger" onClick={() => cancel("series")}>Cancel event</AdminButton>
          )}
        </div>
      }>
      <p className="t-body-m text-a-text-2">Signed-up students get an e-mail. You can undo it right after.</p>
    </AdminModal>
    </>
  )
}

/* ---------- 03 Availability ---------- */

function AvailabilityTab() {
  const { coach } = useCoach()
  const schedule = useSchedule(coach)
  const a = schedule.availability
  const [openDay, setOpenDay] = useState<number | null>(null)
  const set = (patch: Partial<typeof a>) => saveSchedule(coach, (s) => ({ ...s, availability: { ...s.availability, ...patch } }))
  const setDay = (d: number, windows: Window[]) => set({ week: { ...a.week, [d]: windows } })
  const free = freeSlots(schedule, 14).filter((d) => d.times.length).slice(0, 2)
  const lengthOptions = [15, 30, 45, 60].includes(a.length) ? [15, 30, 45, 60] : [...[15, 30, 45, 60], a.length].sort((x, y) => x - y)
  const breakOptions = [0, 10, 15].includes(a.buffer) ? [0, 10, 15] : [...[0, 10, 15], a.buffer].sort((x, y) => x - y)

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[minmax(0,804fr)_minmax(0,380fr)]">
      <Panel className="gap-0 overflow-hidden p-0">
        <div className="flex items-center justify-between gap-3 px-5 py-4">
          <h2 className="t-heading-s text-a-text">Weekly hours</h2>
          <span className="t-caption text-a-text-3">Europe/Lisbon</span>
        </div>
        {DAYS.map((name, i) => {
          const d = i + 1
          const windows = a.week[d] ?? []
          const on = windows.length > 0
          const expanded = openDay === d && on
          return (
            <div key={d} className="border-t border-a-border">
              <div className={cn("flex flex-wrap items-center gap-x-3.5 gap-y-1 px-5", on ? "min-h-[52px] py-2" : "min-h-[42px] py-2")}>
                <Switch aria-label={`${name} available`} checked={on} onCheckedChange={(v) => (setDay(d, v ? [{ from: "09:00", to: "12:00" }] : []), setOpenDay(null))} />
                <span className="w-24 shrink-0 t-body-m text-a-text">{name}</span>
                {on ? (
                  <button type="button" aria-expanded={expanded} aria-label={`Edit ${name} hours`} onClick={() => setOpenDay(expanded ? null : d)} className="min-w-0 rounded-a-xs t-body-m text-a-text outline-none hover:text-a-text-accent focus-visible:ring-2 focus-visible:ring-a-border-focus">
                    {windows.map((w) => `${w.from} – ${w.to}`).join(" · ")}
                  </button>
                ) : (
                  <span className="t-body-m text-a-text-3">Not available</span>
                )}
                <span aria-hidden className="h-px min-w-px flex-1" />
                {on && (
                  <AdminButton hierarchy="ghost" size="md" onClick={() => (setDay(d, [...windows, { from: "15:00", to: "17:00" }]), setOpenDay(d))}>
                    Window <Plus />
                  </AdminButton>
                )}
              </div>
              {expanded && (
                <div className="grid gap-2 px-5 pb-3.5 pl-[86px] motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-200">
                  {windows.map((w, wi) => {
                    const problem = windowProblem(w, windows, wi)
                    const bad = !!problem
                    return (
                      <div key={wi} className="flex flex-wrap items-center gap-2">
                        <input type="time" aria-label={`${name} window ${wi + 1} from`} value={w.from} onChange={(x) => setDay(d, windows.map((y, j) => (j === wi ? { ...y, from: x.target.value } : y)))} className={cn(adminControl, "h-8 w-36 scheme-dark")} />
                        <span aria-hidden className="text-a-text-3">–</span>
                        <input type="time" aria-label={`${name} window ${wi + 1} to`} aria-invalid={bad || undefined} value={w.to} onChange={(x) => setDay(d, windows.map((y, j) => (j === wi ? { ...y, to: x.target.value } : y)))} className={cn(adminControl, "h-8 w-36 scheme-dark")} />
                        <span className={cn("t-caption", bad ? "text-a-danger" : "text-a-text-2")}>{problem ?? `${callsInWindow(w, a.length, a.buffer)} ${callsInWindow(w, a.length, a.buffer) === 1 ? "call" : "calls"}`}</span>
                        <AdminButton aria-label={`Remove ${name} window ${wi + 1}`} onClick={() => (setDay(d, windows.filter((_, j) => j !== wi)), windows.length === 1 && setOpenDay(null))} hierarchy="ghost" size="md" iconOnly><Trash2 /></AdminButton>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
      </Panel>

      <Panel className="gap-4">
        <h2 className="t-heading-s text-a-text">Call settings</h2>
        <div className="grid gap-1.5">
          <span className="t-caption text-a-text">Call length</span>
          <AdminSegmented label="Call length" value={String(a.length)} onChange={(v) => set({ length: Number(v) })} options={lengthOptions.map((m) => ({ value: String(m), label: `${m} min` }))} className="gap-1.5" />
        </div>
        <div className="grid gap-1.5">
          <span className="t-caption text-a-text">Break between calls</span>
          <AdminSegmented label="Break between calls" value={String(a.buffer)} onChange={(v) => set({ buffer: Number(v) })} options={breakOptions.map((m) => ({ value: String(m), label: m === 0 ? "None" : `${m} min` }))} className="gap-1.5" />
        </div>
        <div className="grid gap-1.5">
          <span className="t-caption text-a-text">Book at least</span>
          <AdminSelect ariaLabel="Book at least" value={String(a.noticeHours)} onValueChange={(v) => set({ noticeHours: Number(v) })} options={[...new Set([1, 2, 6, 12, 24, 48, a.noticeHours])].sort((x, y) => x - y).map((h) => ({ value: String(h), label: `${h} h ahead` }))} />
        </div>
        <div className="grid gap-2">
          <span className="t-caption text-a-text">Calls per month</span>
          {coach.tiers.map((t) => (
            <label key={t.id} className="flex items-center justify-between gap-3 t-body-m text-a-text">
              {t.name}
              <input type="number" min={0} max={31} step={1} aria-label={`Calls per month for ${t.name}`} value={a.perMonth[t.id] ?? 0} onChange={(x) => set({ perMonth: { ...a.perMonth, [t.id]: wholeCount(Number(x.target.value), 31) } })} className={cn(adminControl, "h-8 w-16 px-3 tabular-nums")} />
            </label>
          ))}
          <p className="t-caption text-a-text-3">By tier, 0 to 31. 0 means the tier can&apos;t book.</p>
        </div>
      </Panel>
      <div className="lg:col-span-2">
        <Callout tone="neutral" icon={<Info className="size-4" />} className="rounded-a-md py-2 t-caption">
          {free.length === 0 ? "No free times in the next two weeks." : `Next free times: ${free.map((d) => `${format(d.day, "EEE d MMM")} ${d.times.slice(0, 3).map(hhmm).join(", ")}`).join(" · ")}`}
        </Callout>
      </div>
    </div>
  )
}

/* ---------- 04 News ---------- */

const CCY = { US: "USD", EU: "EUR", UK: "GBP", DE: "EUR", JP: "JPY" } as const
const IMPACT_TONE = { high: "danger", medium: "warning", low: "neutral" } as const
const IMPACT_LABEL = { high: "High", medium: "Medium", low: "Low" } as const

function NewsTab({ onOpen, impact, period }: { onOpen: (n: NewsItem) => void; impact: string; period: string }) {
  const { coach } = useCoach()
  const schedule = useSchedule(coach)
  const wk = startOfWeek(NOW, { weekStartsOn: 1 })
  const rows = schedule.news
    .filter((n) => (impact === "all" || n.impact === impact) && (period === "all" ? at(n.start) >= addDays(NOW, -1) : period === "next" ? at(n.start) >= addDays(wk, 7) && at(n.start) < addDays(wk, 14) : at(n.start) >= wk && at(n.start) < addDays(wk, 7)))
    .sort((a, b) => +at(a.start) - +at(b.start))
  const toggle = (n: NewsItem, v: boolean) => saveSchedule(coach, (s) => ({ ...s, news: s.news.map((x) => (x.id === n.id ? { ...x, noTrade: v } : x)) }))
  if (rows.length === 0) return <EmptyState title="No news in this range" description="Change the impact or the period to see more." />
  return (
    <AdminTable minWidth={860} footer={<AdminTableFooter>No-trade events are marked in red for students; the journal checks the rule.</AdminTableFooter>}>
      <AdminTableHead>
        <AdminTh width={146} className="h-[34px]">When</AdminTh>
        <AdminTh width={86} className="h-[34px]" />
        <AdminTh className="h-[34px]">Event</AdminTh>
        <AdminTh width={116} align="end" className="h-[34px]">Forecast</AdminTh>
        <AdminTh width={116} align="end" className="h-[34px]">Actual</AdminTh>
        <AdminTh width={136} className="h-[34px]">Impact</AdminTh>
        <AdminTh width={110} align="end" className="h-[34px]">No trade</AdminTh>
      </AdminTableHead>
      <tbody>
        {rows.map((n) => (
          <AdminTr key={n.id} onClick={() => onOpen(n)} className="h-12">
            <AdminTd className="whitespace-nowrap">{format(at(n.start), "EEE d · HH:mm")}</AdminTd>
            <AdminTd><Tag>{CCY[n.country]}</Tag></AdminTd>
            <AdminTd className="truncate text-a-text">{n.title}</AdminTd>
            <AdminTd align="end">{n.forecast ?? "—"}</AdminTd>
            <AdminTd align="end">{n.actual ?? "—"}</AdminTd>
            <AdminTd><Tag tone={IMPACT_TONE[n.impact]}>{IMPACT_LABEL[n.impact]}</Tag></AdminTd>
            <AdminTd align="end" onClick={(e) => e.stopPropagation()}>
              <Switch aria-label={`${n.title}: no trade`} checked={n.noTrade} onCheckedChange={(v) => toggle(n, v)} />
            </AdminTd>
          </AdminTr>
        ))}
      </tbody>
    </AdminTable>
  )
}

function NewsDrawer({ item, onClose }: { item: Item | null; onClose: () => void }) {
  const { coach } = useCoach()
  const [last, setLast] = useState(item)
  const [noTrade, setNoTrade] = useState(false)
  const [comment, setComment] = useState("")
  if (item && item !== last) {
    setLast(item)
    setNoTrade(item.news!.noTrade)
    setComment(item.news!.comment ?? "")
  }
  const news = (item ?? last)?.news
  // Rule (19/11): an edit form saves only when something changed.
  const changed = !!news && (noTrade !== news.noTrade || comment.trim() !== (news.comment ?? ""))
  return (
    <AdminDrawer
      open={!!item}
      onOpenChange={(o) => !o && onClose()}
      title={news?.title ?? "News"}
      subtitle={news && `${CCY[news.country]} · ${format(at(news.start), "EEEE d MMMM, HH:mm")} · ${IMPACT_LABEL[news.impact]} impact`}
      className="sm:data-[side=right]:w-[440px]"
      bodyClassName="gap-5"
      footer={
        <div className="flex w-full items-center gap-2">
          <AdminButton hierarchy="ghost" onClick={onClose}>Cancel</AdminButton>
          <span aria-hidden className="h-px min-w-px flex-1" />
          <AdminButton disabled={!changed} onClick={() => {
            if (!news || !changed) return
            saveSchedule(coach, (s) => ({ ...s, news: s.news.map((n) => (n.id === news.id ? { ...n, noTrade, comment: comment.trim() || undefined } : n)) }))
            toast.success("Saved. Students see your note on the event.")
            onClose()
          }}>Save</AdminButton>
        </div>
      }>
      {news && (
        <>
          <div className="grid grid-cols-3 gap-4">
            {([["Forecast", news.forecast], ["Previous", news.previous], ["Actual", news.actual]] as const).map(([l, v]) => (
              <div key={l} className="grid gap-1.5">
                <span className="t-mono-label text-a-text-2">{l}</span>
                <span className="t-heading-m text-a-text tabular-nums">{v ?? "—"}</span>
              </div>
            ))}
          </div>
          <hr className="m-0 h-px shrink-0 border-0 bg-a-border-subtle" />
          <label className="flex items-center justify-between gap-6">
            <span className="grid gap-0.5">
              <span className="t-body-m text-a-text">No-trade event</span>
              <span className="t-caption text-a-text-2">Marked in red for students; the journal checks the rule.</span>
            </span>
            <Switch checked={noTrade} onCheckedChange={setNoTrade} />
          </label>
          <AdminField label="Your note for students" optional>
            <textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="No new positions from 14:20. Let the first move settle." className={cn(adminControl, "block h-28 resize-none py-2.5")} />
          </AdminField>
        </>
      )}
    </AdminDrawer>
  )
}

/* ---------- 05 Call details ---------- */

function CallDrawer({ item, onClose }: { item: Item | null; onClose: () => void }) {
  const { coach } = useCoach()
  const schedule = useSchedule(coach)
  const streams = useLivestreams(coach)
  const [last, setLast] = useState(item)
  const [note, setNote] = useState<string | null>(null)
  const [moving, setMoving] = useState(false)
  const [asking, setAsking] = useState(false)
  const [when, setWhen] = useState("")
  if (item && item !== last) {
    setLast(item)
    setNote(item.booking?.note ?? null)
  }
  const shown = item ?? last
  const b = shown?.booking
  const student = b ? STUDENTS.find((s) => s.name === b.student) : undefined
  const tier = student ? tierFor(coach, student.tier) : undefined
  // The month's calls come from the real bookings, not from a fixed count.
  const mine = b && shown ? callsInMonth(schedule.bookings, b.student, shown.start) : []
  const total = student ? (schedule.availability.perMonth[student.tier] ?? 0) : mine.length
  const used = mine.length
  const usedText = total > 0 ? `${used} of ${total} calls used this month` : `${used} ${used === 1 ? "call" : "calls"} this month`
  const first = b?.student.split(" ")[0] ?? ""
  const calls = Array.from({ length: Math.max(total, mine.length) }, (_, k) => k + 1)
  const noteChanged = note !== null && note.trim() !== (b?.note ?? "")
  const current = shown ? stamp(shown.start) : ""
  const busy: Busy[] = (() => {
    if (!b || !when) return []
    const day = at(when)
    const from = addDays(day, -1)
    const to = addDays(day, 2)
    const own = itemsBetween(schedule, from, to, { bookings: "all" }).filter((i) => i.kind !== "news" && i.booking?.id !== b.id)
    return [...own, ...streamItems(streams, own, from, to)].map((i) => ({ title: i.title, start: i.start, end: i.end }))
  })()
  const moveProblem = b ? rescheduleProblem(when, current, b.minutes, NOW, busy) : undefined
  const cancelCall = () => {
    if (!b) return
    const before = schedule
    saveSchedule(coach, (s) => ({ ...s, bookings: s.bookings.filter((x) => x.id !== b.id) }))
    toast(`Call cancelled. ${b.student} gets an e-mail with a link to rebook.`, { action: { label: "Undo", onClick: () => saveSchedule(coach, () => before) } })
    setAsking(false)
    onClose()
  }

  return (
    <>
      <AdminDrawer
        open={!!item}
        onOpenChange={(o) => !o && onClose()}
        title={b ? `1:1 · ${b.student}` : "1:1"}
        className="sm:data-[side=right]:w-[440px]"
        bodyClassName="gap-5"
        footer={
          b && shown && (
            <div className="flex w-full flex-wrap items-center gap-2">
              <AdminButton hierarchy="secondary" onClick={() => (setWhen(stamp(shown.start)), setMoving(true))}>Reschedule</AdminButton>
              <AdminButton hierarchy="danger" onClick={() => setAsking(true)}>Cancel call</AdminButton>
              <span aria-hidden className="h-px min-w-px flex-1" />
              <AdminButton onClick={() => toast("The video call would open here.")}>Start call</AdminButton>
            </div>
          )
        }>
        {b && shown && (
          <>
            <div className="flex items-center gap-3">
              <Avatar className="size-10 border border-a-border bg-a-track">
                <AvatarFallback className="bg-transparent t-body-m text-a-text">{b.initials}</AvatarFallback>
              </Avatar>
              <div className="grid min-w-0 gap-0.5">
                <span className="truncate t-body-m-medium text-a-text">{b.student}</span>
                <span className="truncate t-caption text-a-text-2">{tier ? `${tier.name} · ` : ""}{usedText}</span>
              </div>
            </div>
            <section className="flex flex-col gap-3">
              <h3 className="t-mono-label text-a-text-2">Call</h3>
              <div className="flex items-center gap-2 t-body-m"><span className="text-a-text-2">When</span><span aria-hidden className="h-px min-w-px flex-1" /><span className="text-a-text">{format(shown.start, "EEE d MMM")} · {hhmm(shown.start)} – {hhmm(shown.end)}</span></div>
              <div className="flex items-center gap-2 t-body-m"><span className="text-a-text-2">Where</span><span aria-hidden className="h-px min-w-px flex-1" /><span className="text-a-text">Video call in the platform</span></div>
            </section>
            {b.question && (
              <Panel className="gap-2.5">
                <h3 className="t-mono-label text-a-text-2">Their question</h3>
                <p className="t-body-m text-a-text">“{b.question}”</p>
              </Panel>
            )}
            <section className="flex flex-col gap-4">
              <h3 className="t-mono-label text-a-text-2">Calls this month · {total > 0 ? `${used} of ${total} used` : `${used} booked`}</h3>
              <ol className="flex flex-col gap-4">
                {calls.map((k) => {
                  const call = mine[k - 1]
                  const state = !call ? "upcoming" : call.id === b.id ? "current" : at(call.start) < NOW ? "done" : "upcoming"
                  return (
                    <li key={k} className="flex items-start gap-3">
                      <StepIndicator step={k} state={state} />
                      <div className="grid min-w-0 t-body-m">
                        <span className="text-a-text">Call {k}{call?.id === b.id ? " · This call" : ""}</span>
                        <span className="text-a-text-2">{call ? `${format(at(call.start), "EEE d MMM")} · ${hhmm(at(call.start))}` : "Not booked yet"}</span>
                      </div>
                    </li>
                  )
                })}
              </ol>
            </section>
            {note === null ? (
              <AdminButton hierarchy="ghost" className="self-center" onClick={() => setNote("")}>Add a note <Plus /></AdminButton>
            ) : (
              <div className="grid gap-2">
                <AdminField label={`Note about ${first}`}>
                  <textarea autoFocus value={note} onChange={(e) => setNote(e.target.value)} placeholder="Only your team sees this" className={cn(adminControl, "block h-24 resize-none py-2.5")} />
                </AdminField>
                <AdminButton hierarchy="secondary" size="md" className="justify-self-end" disabled={!noteChanged} onClick={() => {
                  saveSchedule(coach, (s) => ({ ...s, bookings: s.bookings.map((x) => (x.id === b.id ? { ...x, note: note.trim() || undefined } : x)) }))
                  toast.success("Note saved. Only your team sees it.")
                }}>Save note</AdminButton>
              </div>
            )}
          </>
        )}
      </AdminDrawer>
      <AdminModal open={moving} onOpenChange={setMoving} title="Reschedule call" subtitle={b ? `${b.student} gets an e-mail with the new time.` : undefined} size="sm"
        footer={
          <div className="flex w-full items-center gap-2">
            <span aria-hidden className="h-px min-w-px flex-1" />
            <AdminButton hierarchy="ghost" onClick={() => setMoving(false)}>Cancel</AdminButton>
            <AdminButton disabled={!b || !!moveProblem} onClick={() => {
              if (!b || moveProblem) return
              saveSchedule(coach, (s) => ({ ...s, bookings: s.bookings.map((x) => (x.id === b.id ? { ...x, start: when } : x)) }))
              toast.success("Call moved.")
              setMoving(false)
              onClose()
            }}>Move call</AdminButton>
          </div>
        }>
        <AdminField label="New time" error={when && when !== current ? moveProblem : undefined}>
          <input type="datetime-local" value={when} aria-invalid={!!(when && when !== current && moveProblem) || undefined} onChange={(e) => setWhen(e.target.value)} className={cn(adminControl, "h-11 scheme-dark")} />
        </AdminField>
      </AdminModal>
      <AdminModal open={asking} onOpenChange={setAsking} title="Cancel this call?" subtitle={b ? `${b.student} gets an e-mail with a link to rebook.` : undefined} size="sm"
        footer={
          <div className="flex w-full items-center gap-2">
            <span aria-hidden className="h-px min-w-px flex-1" />
            <AdminButton hierarchy="ghost" onClick={() => setAsking(false)}>Keep it</AdminButton>
            <AdminButton hierarchy="danger" onClick={cancelCall}>Cancel call</AdminButton>
          </div>
        }>
        <p className="t-body-m text-a-text-2">{shown ? `${format(shown.start, "EEE d MMM")} · ${hhmm(shown.start)} – ${hhmm(shown.end)}. You can undo it right after.` : ""}</p>
      </AdminModal>
    </>
  )
}

// Figma (Screens · Admin, atualizado 01/12/2026): Calendar · 02b to 02f New event errors, 03b Cancel call, 03c Reschedule overlaps, 03d Add a note, 04b Window errors
