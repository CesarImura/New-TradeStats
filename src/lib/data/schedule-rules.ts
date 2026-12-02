import { addDays, differenceInCalendarDays, format, setHours, setMinutes } from "date-fns"
import type { CalEvent, Window } from "./schedule"

/**
 * Calendar rules (docs/calendar.md): what the event form, the call drawer and the availability hours accept or refuse.
 * Pure functions with no imports from the screens, so scripts/calendar-flow.mjs can run them without a browser.
 */

const parse = (s: string) => {
  const [d, t = "00:00"] = s.split("T")
  const [y, m, day] = d.split("-").map(Number)
  const [h, mi] = t.split(":").map(Number)
  return new Date(y, m - 1, day, h, mi)
}
const minutes = (t: string) => {
  const [h, m] = t.split(":").map(Number)
  return h * 60 + m
}

/** Something on the calendar that an event or a call could run into. */
export type Busy = { title: string; start: Date; end: Date }

const overlaps = (a: { start: Date; end: Date }, b: { start: Date; end: Date }) => a.start < b.end && a.end > b.start

// ---------- the event form

export type EventProblems = { title?: string; start?: string; seats?: string; price?: string; tiers?: string; duplicate?: string }

/** Every problem that stops an event from being saved. `checkPast` is false when an existing event keeps its time. */
export function eventProblems(e: CalEvent, ctx: { now: Date; others: Busy[]; pickingTiers: boolean; checkPast: boolean }): EventProblems {
  const out: EventProblems = {}
  const title = e.title.trim()
  if (!title) out.title = "Add a title."
  if (ctx.checkPast && parse(e.start) < ctx.now) out.start = "That time has passed. Pick a later one."
  if (e.seats !== undefined && !(Number.isInteger(e.seats) && e.seats >= 1 && e.seats <= 10000)) out.seats = "Seats must be a whole number, 1 or more."
  if (e.price !== undefined) {
    const price = e.price.trim()
    if (!price) out.price = "Add a price."
    else if (!/^[€$£]?\s?\d+([.,]\d{1,2})?$/.test(price) || Number(price.replace(/[^\d.,]/g, "").replace(",", ".")) <= 0) out.price = "Use a number like €49."
  }
  if (ctx.pickingTiers && e.tiers.length === 0) out.tiers = "Pick at least one tier, or choose Everyone."
  if (title && !out.start) {
    const start = parse(e.start)
    const twin = ctx.others.find((o) => o.title.trim().toLowerCase() === title.toLowerCase() && +o.start === +start)
    if (twin) out.duplicate = `“${twin.title}” is already scheduled at that time.`
  }
  return out
}

/** What the event would run into: shown as a warning, not a block (a coach can run two things side by side). */
export function eventConflicts(e: CalEvent, others: Busy[]): Busy[] {
  const start = parse(e.start)
  const mine = { start, end: new Date(+start + e.minutes * 60_000) }
  const title = e.title.trim().toLowerCase()
  return others.filter((o) => overlaps(mine, o) && !(o.title.trim().toLowerCase() === title && +o.start === +start))
}

/** The simulated failure: the browser is offline, or the title says "fail". Rename it and the next try works. */
export const saveFails = (title: string, online: boolean) => !online || /fail/i.test(title)

// ---------- a weekly series

/** The series start that moves with one edit of an occurrence: same weekday shift in days, new time of day. */
export function shiftSeries(seriesStart: string, occurrenceStart: string, newStart: string): string {
  const days = differenceInCalendarDays(parse(newStart), parse(occurrenceStart))
  const n = parse(newStart)
  const moved = setMinutes(setHours(addDays(parse(seriesStart), days), n.getHours()), n.getMinutes())
  return format(moved, "yyyy-MM-dd'T'HH:mm")
}

/** Cancels one session of a series without touching the others. */
export const skipDay = (e: CalEvent, day: string): CalEvent => ({ ...e, skip: [...new Set([...(e.skip ?? []), day])] })

// ---------- a 1:1 call

/** Why a call can't move to `when`, or nothing when it can. */
export function rescheduleProblem(when: string, current: string, minutesLong: number, now: Date, busy: Busy[]): string | undefined {
  if (!when) return "Pick a new time."
  if (when === current) return "That is the current time."
  const start = parse(when)
  if (start < now) return "That time has passed. Pick a later one."
  const clash = busy.find((b) => overlaps({ start, end: new Date(+start + minutesLong * 60_000) }, b))
  if (clash) return `Overlaps ${clash.title} at ${format(clash.start, "HH:mm")}.`
  return undefined
}

/** The calls a student has booked in the month of `ref`, in order. The count behind "2 of 4 calls used". */
export const callsInMonth = <B extends { student: string; start: string }>(bookings: B[], student: string, ref: Date) =>
  bookings
    .filter((b) => b.student === student && parse(b.start).getFullYear() === ref.getFullYear() && parse(b.start).getMonth() === ref.getMonth())
    .sort((a, b) => +parse(a.start) - +parse(b.start))

// ---------- weekly hours

export function windowProblem(w: Window, all: Window[], index: number): string | undefined {
  if (!w.from || !w.to) return "Set both times."
  if (minutes(w.to) <= minutes(w.from)) return "Ends before it starts."
  const clash = all.some((o, j) => j !== index && o.from && o.to && minutes(o.to) > minutes(o.from) && minutes(w.from) < minutes(o.to) && minutes(w.to) > minutes(o.from))
  return clash ? "Overlaps another window." : undefined
}

/** The windows that can be booked: the ones with no problem. */
export const usableWindows = (ws: Window[]) => ws.filter((w, i) => !windowProblem(w, ws, i))

export const callsInWindow = (w: Window, length: number, buffer: number) =>
  !w.from || !w.to || minutes(w.to) <= minutes(w.from) ? 0 : Math.max(0, Math.floor((minutes(w.to) - minutes(w.from) + buffer) / (length + buffer)))

/** A whole number from 0 to `max`; anything else (empty, 2.5, 9999) is brought to the nearest. */
export const wholeCount = (n: number, max: number) => (Number.isFinite(n) ? Math.min(max, Math.max(0, Math.round(n))) : 0)

// ---------- the period label

/** "9 – 15 Nov 2025", "30 Nov – 6 Dec 2025" or "29 Dec 2025 – 4 Jan 2026". */
export function weekLabel(start: Date): string {
  const end = addDays(start, 6)
  if (start.getFullYear() !== end.getFullYear()) return `${format(start, "d MMM yyyy")} – ${format(end, "d MMM yyyy")}`
  if (start.getMonth() !== end.getMonth()) return `${format(start, "d MMM")} – ${format(end, "d MMM yyyy")}`
  return `${format(start, "d")} – ${format(end, "d MMM yyyy")}`
}
