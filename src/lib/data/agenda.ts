import { addDays, startOfDay } from "date-fns"
import type { Livestream } from "./livestreams"
import { at, occurrences, type Schedule } from "./schedule"
import type { LiveCandidate } from "./overview-rules"

/**
 * The single agenda (Gustavo, 25/11): the Calendar, Livestreams and the Overview banner read the same two lists, the calendar's events
 * and the livestreams, so a live scheduled in one place shows in the others. This turns both into live sessions for `pickNextLive`.
 * The calendar's own screens use `occurrences` and `streamItems` (lib/data/schedule.ts, livestreams.ts); the rules are in schedule-rules.ts and overview-rules.ts.
 */
export function liveCandidates(schedule: Schedule, streams: Livestream[], now: Date, days = 60): LiveCandidate[] {
  const from = startOfDay(now)
  const to = addDays(from, days)
  const fromEvents = occurrences(schedule.events.filter((e) => e.kind === "live"), from, to).map<LiveCandidate>((i) => ({ key: i.key, title: i.title, start: i.start, end: i.end, expected: i.event?.signedUp ?? 0 }))
  const fromStreams = streams
    .filter((s) => s.state !== "ended")
    .map<LiveCandidate>((s) => {
      const start = at(s.startsAt)
      const length = s.planned ?? 60
      return { key: `stream-${s.id}`, title: s.title, start, end: new Date(+start + length * 60_000), expected: s.joining ?? 0, streamId: s.id, onAir: s.state === "live" }
    })
  return [...fromEvents, ...fromStreams]
}

/** The peak of the last livestream that ended: "Last live" in the banner. */
export const lastLivePeak = (streams: Livestream[]) =>
  streams
    .filter((s) => s.state === "ended")
    .sort((a, b) => +at(b.startsAt) - +at(a.startsAt))[0]?.peak
