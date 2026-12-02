// Ranking: the one base the Admin (Figma 'Admin · 14 Ranking', 1485:118296) and the student's page read.
// Scenarios simulated on top of it are listed in docs/ranking-flow.md.

import { ADMIN_BADGES, COMPETITIONS, COMPETITION_METRICS, POINTS, RANK_TODAY, STUDENTS, competitionState, dayLabel, type Competition, type CompetitionState } from "./people"

/** `endedOn`: the coach pressed "End now" on that day, before the end date. */
export type RankingCompetition = Competition & { endedOn?: string }
export type Badge = (typeof ADMIN_BADGES)[number]
export type PointRule = (typeof POINTS)[number]
/** `metric`, `period` and `nicknames` are no longer on any screen; saved setups still carry them. */
export type RankingSetup = { metric: string; period: string; nicknames: boolean; optOut: boolean; competitions: RankingCompetition[]; points: PointRule[]; badges?: Badge[] }

export const DEFAULT_RANKING: RankingSetup = { metric: "discipline", period: "month", nicknames: true, optOut: true, competitions: COMPETITIONS, points: POINTS, badges: ADMIN_BADGES }
/** A platform made in setup: no competitions, and nobody has earned a badge yet. */
export const NEW_RANKING: RankingSetup = { ...DEFAULT_RANKING, competitions: [], badges: ADMIN_BADGES.map((b) => ({ ...b, earned: 0 })) }

/** Saved setups from before the redesign hold competitions and points in the old shape: use the new ones then. The retired journal metric, point action and badge are renamed. */
export function normalizeRanking(r: RankingSetup): RankingSetup {
  const fresh = Array.isArray(r.competitions) && r.competitions.every((c) => "who" in c)
  const pts = Array.isArray(r.points) && r.points.every((p) => "on" in p)
  const competitions = fresh ? r.competitions.map((c) => ((c.metric as string) === "journal" ? { ...c, metric: "lessons" as const } : c)) : COMPETITIONS
  const points = pts ? r.points.map((p) => (p.action === "Log a trade in the journal" ? { ...p, action: "Pass a lesson quiz" } : p)) : POINTS
  const badges = (r.badges ?? ADMIN_BADGES).map((b) => (b.id === "b1" && b.text === "Logged 10 journal entries" ? { ...b, name: "First 10 lessons", text: "Finished 10 lessons" } : b))
  return { ...r, competitions, points, badges }
}

// ---------- the board

export type Period = "week" | "month" | "all"
/**
 * What each ranked student did this month (the points follow the coach's table), how the week and all time compare, and the nickname.
 * Who they are (name, tier, group, rules kept) comes from the one roster, `STUDENTS`. With the default table the totals are the Figma ones.
 */
const BOARD: { id: string; change: number; week: number; all: number; nick: string; done: Record<string, number>; rest: number }[] = [
  { id: "s6", change: 3, week: 0.28, all: 3.6, nick: "sarak", done: { "Finish a lesson": 71, "Pass a lesson quiz": 60, "Keep every rule for a day": 70, "Join a livestream": 8 }, rest: 0 },
  { id: "s5", change: -1, week: 0.25, all: 4.1, nick: "jp_scalps", done: { "Finish a lesson": 64, "Pass a lesson quiz": 60, "Keep every rule for a day": 62, "Join a livestream": 14 }, rest: 0 },
  { id: "s2", change: 5, week: 0.3, all: 3.2, nick: "miafx", done: { "Finish a lesson": 58, "Pass a lesson quiz": 56, "Keep every rule for a day": 55, "Join a livestream": 70 }, rest: 0 },
  { id: "s4", change: 0, week: 0.22, all: 3.9, nick: "lena_cl", done: { "Finish a lesson": 52, "Pass a lesson quiz": 48, "Keep every rule for a day": 48, "Join a livestream": 6 }, rest: 0 },
  { id: "s1", change: -2, week: 0.2, all: 3.7, nick: "alexm", done: { "Finish a lesson": 48, "Pass a lesson quiz": 48, "Keep every rule for a day": 44, "Join a livestream": 11 }, rest: 4 },
  { id: "s13", change: 1, week: 0.26, all: 4.4, nick: "inesd", done: { "Finish a lesson": 45, "Pass a lesson quiz": 48, "Keep every rule for a day": 41, "Join a livestream": 9 }, rest: 1 },
]
/** The demo student on the Terminal (Alex Moreau). */
export const ME = "s1"
/** The roster names groups; the Admin's groups have ids. A renamed group keeps its id, so the filter goes through this. */
const GROUP_IDS: Record<string, string> = { "December cohort": "dec", "Futures A": "futures", "Futures B": "futures-b" }

export function monthPoints(done: Record<string, number>, rest: number, table: PointRule[]) {
  const on = table.filter((p) => p.on)
  return on.length === 0 ? 0 : rest + on.reduce((sum, p) => sum + (done[p.action] ?? 0) * p.points, 0)
}

export type BoardRow = { id: string; name: string; short: string; initials: string; nick: string; tier: string; group?: string; rules: number; lessons: number; points: number; shown: number; change: number }

/** The leaderboard of a period, best first. Empty on a platform made in setup. */
export function leaderboard(table: PointRule[], period: Period, fresh: boolean): BoardRow[] {
  if (fresh) return []
  return BOARD.flatMap((b) => {
    const s = STUDENTS.find((x) => x.id === b.id)
    if (!s) return []
    const points = monthPoints(b.done, b.rest, table)
    const [first, last = ""] = s.name.split(" ")
    return [{ id: s.id, name: s.name, short: `${first} ${last.slice(0, 1)}.`, initials: s.initials, nick: b.nick, tier: s.tier, group: s.group ? (GROUP_IDS[s.group] ?? s.group) : undefined, rules: s.rules, lessons: b.done["Finish a lesson"], points, shown: Math.round(period === "week" ? points * b.week : period === "all" ? points * b.all : points), change: b.change }]
  }).sort((a, b) => b.shown - a.shown)
}

// ---------- competitions

export const stateOf = (c: RankingCompetition): CompetitionState => (c.endedOn ? { status: "ended", days: 0 } : competitionState(c))
export const metricName = (m: Competition["metric"]) => COMPETITION_METRICS.find((x) => x.value === m)?.label ?? m
export const days = (n: number) => `${n} ${n === 1 ? "day" : "days"}`
/** "Starts in 3 days", "Running · 5 days left", "Ends today", "Ended". */
export function stateLabel(c: RankingCompetition) {
  const s = stateOf(c)
  return s.status === "upcoming" ? `Starts in ${days(s.days)}` : s.status === "ended" ? "Ended" : s.days === 0 ? "Running · ends today" : `Running · ${days(s.days)} left`
}
export const dateLine = (c: RankingCompetition) => (stateOf(c).status === "ended" ? `Ended ${dayLabel(c.endedOn ?? c.end)}${c.winner ? ` · Winner: ${c.winner}` : ""}` : `${dayLabel(c.start)} – ${dayLabel(c.end)}`)

export const canEnter = (c: RankingCompetition, tier?: string, group?: string) => c.who !== "pick" || !!c.picked?.some((id) => id === tier || id === group)

/** The one competition a student sees: among those they can enter, the one running (ending first), else the next one to start. */
export function featuredCompetition(list: RankingCompetition[], tier?: string, group?: string) {
  const open = list.filter((c) => canEnter(c, tier, group))
  const by = (status: CompetitionState["status"], key: "start" | "end") => open.filter((c) => stateOf(c).status === status).sort((a, b) => a[key].localeCompare(b[key]))[0]
  return by("running", "end") ?? by("upcoming", "start")
}

/** Who wins if the competition ends now: the best ranked student who can enter. Nobody when nobody entered. */
export function winnerOf(c: RankingCompetition, table: PointRule[], fresh: boolean) {
  if (c.entrants === 0) return undefined
  const rows = leaderboard(table, "month", fresh).filter((r) => canEnter(c, r.tier, r.group))
  const score = (r: BoardRow) => (c.metric === "rules" ? r.rules : c.metric === "lessons" ? r.lessons : r.points)
  return [...rows].sort((a, b) => score(b) - score(a))[0]?.name
}

export type CompetitionErrors = { name: string; start: string; end: string; who: string }
/** What stops a competition from being saved. `original` is the saved one being edited; `options` how many tiers and groups can be picked. */
export function competitionErrors(c: RankingCompetition, ctx: { original?: RankingCompetition; others: RankingCompetition[]; options: string[] }): CompetitionErrors {
  const name = c.name.trim().toLowerCase()
  const past = "That date has passed. Pick today or later"
  const moved = (key: "start" | "end") => c[key] !== ctx.original?.[key] && c[key] < RANK_TODAY
  return {
    name: !name ? "Give it a name" : ctx.others.some((o) => o.id !== c.id && o.name.trim().toLowerCase() === name) ? "You already have a competition with this name" : "",
    start: !c.start ? "Pick a start date" : moved("start") ? past : "",
    end: !c.end ? "Pick an end date" : c.start && c.end < c.start ? "It can't end before it starts" : moved("end") ? past : "",
    who: c.who === "pick" && !c.picked?.some((id) => ctx.options.includes(id)) ? "Pick at least one tier or group" : "",
  }
}

// ---------- points, badges

export const MAX_POINTS = 99999
/** Why a typed number of points can't be saved, or nothing when it can. */
export function pointsError(draft: string) {
  const t = draft.trim()
  if (!t) return "Enter the points"
  const n = Number(t)
  if (!Number.isFinite(n)) return "Use a number"
  if (n < 0) return "Points can't be negative"
  if (!Number.isInteger(n)) return "Use a whole number"
  if (n > MAX_POINTS) return "Up to 99,999"
  return ""
}
export const badgeTaken = (name: string, badges: Badge[], id?: string) => badges.some((b) => b.id !== id && b.name.trim().toLowerCase() === name.trim().toLowerCase())
/** The sample badges the demo student already has. */
export const MY_BADGES = ["b1", "b2"]
