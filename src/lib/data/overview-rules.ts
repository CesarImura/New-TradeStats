import { addDays, format, startOfDay } from "date-fns"

/**
 * Overview rules (docs/overview-flow.md): which livestream the banner shows, how far away it is and what a tier's share of the KPIs is.
 * Pure functions with no imports from the screens, so scripts/overview-flow.mjs can run them without a browser.
 */

/** One thing on the single agenda (Calendar, Livestreams, Overview) that is a live session. */
export type LiveCandidate = {
  key: string
  title: string
  start: Date
  end: Date
  /** Students who said they will join. */
  expected: number
  /** The livestream (its studio) behind it, when there is one. */
  streamId?: string
  /** The livestream is on air right now (the coach pressed Go live). */
  onAir?: boolean
}

export type NextLive = LiveCandidate & {
  /** On air now: the clock is inside the session, or the coach went live. */
  liveNow: boolean
  /** Minutes until it starts (0 once it is on). */
  minutes: number
}

/** The live session the banner shows: the one on air, otherwise the earliest that has not ended. Two entries for the same session (same title and same start: an event and the stream made from it) count once, the stream wins. */
export function pickNextLive(candidates: LiveCandidate[], now: Date): NextLive | null {
  const seen = new Map<string, LiveCandidate>()
  for (const c of candidates) {
    const k = `${c.title.trim().toLowerCase()}|${format(c.start, "yyyy-MM-dd HH:mm")}`
    const had = seen.get(k)
    if (!had || (c.streamId && !had.streamId)) seen.set(k, c)
  }
  const open = [...seen.values()].filter((c) => c.onAir || c.end > now).sort((a, b) => +!!b.onAir - +!!a.onAir || +a.start - +b.start)
  const next = open[0]
  if (!next) return null
  const liveNow = !!next.onAir || (next.start <= now && next.end > now)
  return { ...next, liveNow, minutes: liveNow ? 0 : Math.max(0, Math.round((+next.start - +now) / 60000)) }
}

/** "Today", "Tomorrow" or "Thu 20 Nov": the day label under the banner's time. */
export function dayLabel(start: Date, now: Date): string {
  const d = startOfDay(start)
  if (+d === +startOfDay(now)) return "Today"
  if (+d === +startOfDay(addDays(now, 1))) return "Tomorrow"
  return format(start, "EEE d MMM")
}

/** "2h 14m", "45m", "2 days": how far away the next live is. */
export function countdown(min: number): string {
  if (min < 1) return "now"
  if (min < 60) return `${min}m`
  if (min < 2880) return `${Math.floor(min / 60)}h${min % 60 ? ` ${min % 60}m` : ""}`
  return `${Math.round(min / 1440)} days`
}

/** The simulated failure of "Remind": the browser is offline. Online, it always works (the reminders are sent by the platform, not by this screen). */
export const remindFails = (online: boolean) => !online

// ---------- the KPIs of one tier

type TierLike = { id: string; price: string; members: number }
const priceOf = (t: TierLike) => Number(t.price.replace(/[^\d.]/g, "")) || 0

/**
 * What one tier takes of the community's numbers. Students, sign-ups and lessons follow the members; revenue follows what the members pay,
 * so a free tier takes €0 of the revenue, not its share of the students. "all" takes everything.
 */
export function tierShares(tiers: TierLike[], tierId: string): { people: number; revenue: number } {
  if (tierId === "all") return { people: 1, revenue: 1 }
  const t = tiers.find((x) => x.id === tierId)
  const members = tiers.reduce((n, x) => n + x.members, 0)
  const paid = tiers.reduce((n, x) => n + x.members * priceOf(x), 0)
  if (!t) return { people: 0, revenue: 0 }
  return { people: members ? t.members / members : 0, revenue: paid ? (t.members * priceOf(t)) / paid : 0 }
}
