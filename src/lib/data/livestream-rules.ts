/**
 * Livestream rules (docs/livestreams.md): what the schedule form, the studio and the student page accept or refuse.
 * Pure functions with no imports from the screens, so scripts/livestreams-flow.mjs can run them without a browser.
 * The agenda rules (past times, conflicts, the simulated save failure) are the Calendar's, in schedule-rules.ts.
 */

const parse = (s: string) => {
  const [d, t = "00:00"] = s.split("T")
  const [y, m, day] = d.split("-").map(Number)
  const [h, mi] = t.split(":").map(Number)
  return new Date(y, m - 1, day, h, mi)
}

/** Another livestream or calendar item a new livestream could run into. */
export type StreamBusy = { title: string; start: Date; end: Date }

export type StreamForm = { title: string; startsAt: string; tiers: string[]; pickingTiers: boolean; addToCourse: boolean; courseId: string; moduleId: string }
export type StreamProblems = { title?: string; start?: string; tiers?: string; duplicate?: string; course?: string }

/** Every problem that stops a livestream from being saved. `checkPast` is false when an existing one keeps its time. */
export function streamProblems(f: StreamForm, ctx: { now: Date; others: StreamBusy[]; checkPast: boolean }): StreamProblems {
  const out: StreamProblems = {}
  const title = f.title.trim()
  if (!title) out.title = "Add a title."
  if (!f.startsAt) out.start = "Pick a start time."
  else if (ctx.checkPast && parse(f.startsAt) < ctx.now) out.start = "That time has passed. Pick a later one."
  if (f.pickingTiers && f.tiers.length === 0) out.tiers = "Pick at least one tier, or choose Everyone."
  if (f.addToCourse && (!f.courseId || !f.moduleId)) out.course = "Pick the course and module for the recording."
  if (title && !out.start) {
    const start = parse(f.startsAt)
    const twin = ctx.others.find((o) => o.title.trim().toLowerCase() === title.toLowerCase() && +o.start === +start)
    if (twin) out.duplicate = `“${twin.title}” is already scheduled at that time.`
  }
  return out
}

/** What the livestream would run into: shown as a warning, not a block (a coach can run two things side by side). */
export function streamConflicts(f: Pick<StreamForm, "title" | "startsAt">, minutes: number, others: StreamBusy[]): StreamBusy[] {
  if (!f.startsAt) return []
  const start = parse(f.startsAt)
  const end = new Date(+start + minutes * 60_000)
  const title = f.title.trim().toLowerCase()
  return others.filter((o) => o.start < end && o.end > start && !(o.title.trim().toLowerCase() === title && +o.start === +start))
}

/** Going live needs the studio to be free: a coach streams one livestream at a time. */
export function goLiveProblem(streams: { id: string; title: string; state: string }[], id: string): string | undefined {
  const other = streams.find((s) => s.id !== id && s.state === "live")
  return other ? `You are already live with “${other.title}”. End it first.` : undefined
}

export type CheckOutcome = "ok" | "offline" | "no-video" | "old-key"

/**
 * The simulated "Check the connection" in the studio. Offline: the browser has no network. A title with "no signal": OBS sends no video
 * the first time. A new key: OBS still uses the old one the first time. Check again and it works.
 */
export function checkOutcome(o: { online: boolean; title: string; tries: number; staleKey: boolean }): CheckOutcome {
  if (!o.online) return "offline"
  if (o.staleKey && o.tries === 0) return "old-key"
  if (/no signal/i.test(o.title) && o.tries === 0) return "no-video"
  return "ok"
}

export const CHECK_MESSAGES: Record<Exclude<CheckOutcome, "ok">, string> = {
  offline: "Couldn't reach OBS. Check your connection, then check again.",
  "no-video": "OBS isn't sending video yet. Press “Start Streaming” in OBS, then check again.",
  "old-key": "OBS is still using the old key. Paste the new key into OBS, then check again.",
}

/** The simulated recording after a livestream ends: a title with "no recording" fails the first time; Try again works. */
export const recordingOutcome = (title: string, tries: number): "ready" | "failed" => (/no recording/i.test(title) && tries === 0 ? "failed" : "ready")

/** Whether a tier can watch: no tiers listed means everyone; otherwise the lowest listed tier and every one above it (same as Downloads). */
export function tierOpens(streamTiers: string[], viewer: string | undefined, order: string[]): boolean {
  if (streamTiers.length === 0) return true
  if (!viewer) return false
  const lowest = Math.min(...streamTiers.map((t) => order.indexOf(t)).filter((i) => i >= 0))
  return Number.isFinite(lowest) ? order.indexOf(viewer) >= lowest : streamTiers.includes(viewer)
}

/** The tier to name in "Included in …": the lowest one that opens it. */
export function unlockTier(streamTiers: string[], order: string[]): string | undefined {
  return [...streamTiers].sort((a, b) => order.indexOf(a) - order.indexOf(b))[0]
}
