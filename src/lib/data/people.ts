// Coach-side sample data: students, team, money, AI, ranking.
// "Today" is the demo clock (lib/clock.ts): Wednesday 12 November 2025.

import type { Health } from "./sample"
import { generatedStudents } from "./people-generated"
import { TODAY_ISO } from "./schedule"
import { PAYMENT_ALERTS, type AlertKind } from "./payment-alerts"

export type Student = {
  id: string
  name: string
  initials: string
  email: string
  tier: string // tier id
  group?: string
  progress: number
  lastActive: string
  activeDays: number // of the last 14
  health: Health
  reason?: string
  joined: string
  paid: number // lifetime, euro
  broker: boolean
  discord: boolean
  country: string
  coach?: string // assistant coach
  /** Joined through an offer link (Offers): the plan and where the instalments stand. */
  offer?: { name: string; plan: number; paidCount: number; each: number; next: string; sentBy: string; failed?: boolean }
  trades30: number
  rules: number // % rules kept, last 30 days
  notes: { by: string; when: string; text: string }[]
  history: { when: string; text: string }[]
}

const H = (when: string, text: string) => ({ when, text })

const FEATURED_STUDENTS: Student[] = [
  {
    id: "s1", name: "Alex Moreau", initials: "AM", email: "alex.moreau@mail.com", tier: "core", progress: 62, lastActive: "2 h ago", activeDays: 11, health: "red", reason: "Payment failed",
    joined: "18 Jun 2025", paid: 245, broker: true, discord: true, country: "FR", trades30: 41, rules: 94,
    notes: [{ by: "Marco", when: "31 Oct", text: "Wants to pass a 50K funded challenge before December. Push the daily loss limit module." }],
    history: [H("Today 07:12", "Payment of €49 failed (card declined)"), H("Fri 7 Nov", "Asked for review: NQ long −1.2R"), H("18 Jun", "Joined Inner Circle")],
  },
  {
    id: "s2", name: "Mia Sørensen", initials: "MS", email: "mia.s@proton.me", tier: "desk", group: "Futures A", progress: 48, lastActive: "today", activeDays: 13, health: "amber", reason: "Broke loss limit twice",
    joined: "2 Aug 2025", paid: 3510, broker: true, discord: true, country: "DK", coach: "Jana", trades30: 68, rules: 61,
    notes: [{ by: "Jana", when: "6 Nov", text: "Revenge trades after the first loss. Suggest a hard stop after −2R." }],
    history: [H("Fri 7 Nov", "Broke daily loss limit"), H("Wed 5 Nov", "Broke daily loss limit"), H("10 Feb", "Joined Trading Desk")],
  },
  {
    id: "s3", name: "Tom Becker", initials: "TB", email: "tom.becker@web.de", tier: "core", progress: 23, lastActive: "9 days ago", activeDays: 2, health: "amber", reason: "Inactive for 9 days",
    joined: "18 Sep 2025", paid: 298, broker: false, discord: false, country: "DE", trades30: 0, rules: 0, notes: [],
    history: [H("1 Nov", "Last login"), H("18 Sep", "Joined Core")],
  },
  {
    id: "s4", name: "Lena Ito", initials: "LI", email: "lena.ito@gmail.com", tier: "vip", progress: 22, lastActive: "3 days ago", activeDays: 8, health: "amber", reason: "Stuck in Module 2 for 12 days",
    joined: "4 Nov 2025", paid: 600, offer: { name: "Coaching Silver", plan: 4, paidCount: 1, each: 600, next: "Thu 4 Dec", sentBy: "Ana Ribeiro" }, broker: true, discord: true, country: "JP", trades30: 17, rules: 88, notes: [],
    history: [H("Thu 6 Nov", "Asked for review: CL long −0.8R"), H("4 Nov", "Joined Coaching Silver")],
  },
  {
    id: "s5", name: "Jonas Pereira", initials: "JP", email: "jonas@pereira.pt", tier: "vip", progress: 94, lastActive: "today", activeDays: 14, health: "green",
    joined: "2 Sep 2025", paid: 4800, offer: { name: "Coaching Platinum", plan: 4, paidCount: 2, each: 2400, next: "Tue 25 Nov", sentBy: "Kairo" }, broker: true, discord: true, country: "PT", trades30: 52, rules: 96, notes: [{ by: "Marco", when: "29 Oct", text: "Ready to size up. Talk about scaling plan on next 1:1." }],
    history: [H("Thu 6 Nov", "Asked for review: ES short +2.4R"), H("2 Nov 2025", "Joined 1:1 VIP")],
  },
  {
    id: "s6", name: "Sara Kowalski", initials: "SK", email: "sara.kowalski@o2.pl", tier: "desk", progress: 70, lastActive: "2 days ago", activeDays: 10, health: "green",
    joined: "3 Jun 2025", paid: 2340, broker: true, discord: true, country: "PL", coach: "Jana", trades30: 33, rules: 92, notes: [], history: [H("3 Jun", "Joined Trading Desk")],
  },
  {
    id: "s7", name: "Tariq Bello", initials: "TB", email: "tariq.bello@icloud.com", tier: "core", group: "October cohort", progress: 48, lastActive: "today", activeDays: 12, health: "green",
    joined: "29 Oct 2025", paid: 149, broker: true, discord: true, country: "NG", trades30: 22, rules: 90, notes: [], history: [H("29 Oct", "Joined Core")],
  },
  {
    id: "s8", name: "Elena Rossi", initials: "ER", email: "elena.rossi@libero.it", tier: "core", progress: 57, lastActive: "yesterday", activeDays: 9, health: "green",
    joined: "13 Jul 2025", paid: 745, broker: false, discord: true, country: "IT", trades30: 0, rules: 0, notes: [], history: [H("13 Jul", "Joined Core")],
  },
  {
    id: "s9", name: "Noah Fischer", initials: "NF", email: "noah.f@gmx.ch", tier: "desk", progress: 12, lastActive: "today", activeDays: 3, health: "green",
    joined: "8 Nov 2025", paid: 390, broker: false, discord: false, country: "CH", trades30: 0, rules: 0, notes: [], history: [H("8 Nov", "Joined Trading Desk")],
  },
  {
    id: "s10", name: "Ava Lindqvist", initials: "AL", email: "ava.lindqvist@me.com", tier: "core", progress: 0, lastActive: "never", activeDays: 0, health: "amber", reason: "Invited 6 days ago, hasn't joined",
    joined: "invited 4 Nov", paid: 0, broker: false, discord: false, country: "SE", trades30: 0, rules: 0, notes: [], history: [H("4 Nov", "Invited by e-mail")],
  },
  {
    id: "s11", name: "Kofi Owusu", initials: "KO", email: "kofi@owusu.io", tier: "desk", group: "Futures B", progress: 91, lastActive: "today", activeDays: 13, health: "green",
    joined: "9 Mar 2025", paid: 1290, broker: true, discord: true, country: "GH", trades30: 36, rules: 97, notes: [], history: [H("9 Mar", "Joined Trading Desk")],
  },
  {
    id: "s12", name: "Hugo Martin", initials: "HM", email: "hugo.martin@me.com", tier: "free", progress: 8, lastActive: "never", activeDays: 0, health: "amber", reason: "Invited 8 days ago, hasn't joined",
    joined: "invited 4 Nov", paid: 0, broker: false, discord: false, country: "FR", trades30: 0, rules: 0, notes: [], history: [H("4 Nov", "Invited by e-mail")],
  },
  {
    id: "s13", name: "Ines Duarte", initials: "ID", email: "ines@duarte.pt", tier: "desk", group: "Futures B", progress: 77, lastActive: "yesterday", activeDays: 11, health: "green",
    joined: "22 Jan 2025", paid: 1590, broker: true, discord: true, country: "PT", trades30: 29, rules: 90, notes: [], history: [H("22 Jan", "Joined Trading Desk")],
  },
  {
    id: "s14", name: "Marek Nowak", initials: "MN", email: "marek.nowak@wp.pl", tier: "vip", progress: 100, lastActive: "4 days ago", activeDays: 7, health: "green",
    joined: "5 Nov 2024", paid: 9600, offer: { name: "Coaching Platinum", plan: 4, paidCount: 4, each: 2400, next: "—", sentBy: "Kairo" }, broker: true, discord: true, country: "PL", trades30: 44, rules: 99, notes: [], history: [H("5 Nov 2024", "Joined Coaching Platinum")],
  },
  {
    id: "s15", name: "Yuki Tanaka", initials: "YT", email: "yuki.t@icloud.com", tier: "desk", group: "Futures A", progress: 35, lastActive: "today", activeDays: 12, health: "green",
    joined: "27 Oct 2025", paid: 258, broker: true, discord: true, country: "JP", trades30: 19, rules: 72, notes: [], history: [H("27 Oct", "Joined Trading Desk")],
  },
  // The four people behind the other payment alerts (Sales · 01c). With Alex they are the 5 "Payment issues" of Students 01.
  {
    id: "s16", name: "Marco Bellini", initials: "MB", email: "marco.bellini@example.com", tier: "vip", progress: 62, lastActive: "today", activeDays: 6, health: "red",
    joined: "2 Nov 2025", paid: 3000, offer: { name: "Coaching Gold", plan: 4, paidCount: 2, each: 1500, next: "Tue 25 Nov", sentBy: "Ana Ribeiro", failed: true }, broker: true, discord: true, country: "IT", trades30: 23, rules: 94, notes: [],
    history: [H("Today 06:00", "Instalment 3 of 4 failed (card declined)"), H("2 Nov", "Instalments 1 and 2 of 4 paid"), H("2 Nov", "Joined Coaching Gold")],
  },
  {
    id: "s17", name: "Priya Nair", initials: "PN", email: "priya.nair@example.com", tier: "vip", progress: 41, lastActive: "3 d ago", activeDays: 3, health: "red", reason: "Instalment 2 of 2 failed · retries stopped",
    joined: "6 Nov 2025", paid: 1200, offer: { name: "Coaching Silver", plan: 2, paidCount: 1, each: 1200, next: "Retries stopped", sentBy: "Kairo" }, broker: false, discord: true, country: "IN", trades30: 9, rules: 0, notes: [],
    history: [H("Today 05:40", "Instalment 2 of 2 failed (card declined, 3 attempts)"), H("6 Nov", "Instalment 1 of 2 paid"), H("6 Nov", "Joined Coaching Silver")],
  },
  {
    id: "s18", name: "Tom Okafor", initials: "TO", email: "tom.okafor@example.com", tier: "desk", progress: 37, lastActive: "5 d ago", activeDays: 4, health: "red", reason: "Payment failed · retries stopped",
    joined: "14 Aug 2025", paid: 516, broker: true, discord: false, country: "GB", trades30: 12, rules: 68, notes: [],
    history: [H("Today 05:40", "Payment of €129 failed (insufficient funds, 3 attempts)"), H("14 Oct", "Renewed"), H("14 Aug", "Joined Trading Desk")],
  },
  {
    id: "s19", name: "Jonas Weber", initials: "JW", email: "jonas@beckerfx.de", tier: "vip", progress: 18, lastActive: "6 d ago", activeDays: 2, health: "red", reason: "Dispute opened 12 Nov · respond by 5 Dec",
    joined: "29 Oct 2025", paid: 1500, offer: { name: "Coaching Gold", plan: 4, paidCount: 1, each: 1500, next: "On hold", sentBy: "Kairo" }, broker: false, discord: false, country: "DE", trades30: 0, rules: 0, notes: [],
    history: [H("Today 08:05", "Opened a dispute: product not as described"), H("29 Oct", "Joined Coaching Gold")],
  },
]

/** The fifteen written by hand plus the generated rest of the roster (201 in all). */
/**
 * The first eight rows are the ones Figma shows in Students 01, in that order; the rest of the written ones and the generated roster follow.
 * (The default order of the Students list is this array's order; "At risk first" is the other choice there.)
 */
const FIGMA_FIRST = ["s1", "s2", "s4", "s11", "s12", "s13", "s14", "s15"]
const ORDERED = [...FIGMA_FIRST.map((id) => FEATURED_STUDENTS.find((x) => x.id === id)!), ...FEATURED_STUDENTS.filter((x) => !FIGMA_FIRST.includes(x.id))]
export const STUDENTS: Student[] = [...ORDERED, ...generatedStudents(FEATURED_STUDENTS)]

export const GROUPS = [
  { id: "dec", name: "December cohort", start: "1 Dec 2025", end: "28 Feb 2026", seats: 20, members: 6, waiting: 0, tiers: ["desk"] },
  { id: "futures", name: "Futures A", start: "6 Oct 2025", end: "31 Dec 2025", seats: 0, members: 12, waiting: 0, tiers: ["desk"] },
  { id: "futures-b", name: "Futures B", start: "5 Jan 2026", end: "31 Mar 2026", seats: 12, members: 8, waiting: 0, tiers: ["desk"] },
]

/** A discount code. `tiers` empty means every tier; `ends` is an ISO date or empty for no end. */
export type Coupon = { /** `discount` and `active` are what the checkout reads; they follow the fields below. */ discount: string; active: boolean; code: string; kind: "percent" | "amount"; amount: number; duration: "first" | "3" | "forever"; tiers: string[]; used: number; limit?: number; ends?: string; paused?: boolean }
export const COUPONS: Coupon[] = [
  { discount: "20% off · first payment", active: true, code: "AUTUMN20", kind: "percent", amount: 20, duration: "first", tiers: [], used: 34, limit: 100, ends: "2025-11-30" },
  { discount: "€50 off · forever", active: true, code: "DESK50", kind: "amount", amount: 50, duration: "forever", tiers: ["desk"], used: 6, limit: 20 },
  { discount: "30% off · 3 months", active: false, code: "BF2024", kind: "percent", amount: 30, duration: "3", tiers: [], used: 100, limit: 100, ends: "2024-12-01" },
]

export const COUPON_TODAY = TODAY_ISO
/** A coupon never takes a paid plan below this price, in euros: New coupon refuses it and the checkout cuts the discount here. */
export const COUPON_FLOOR = 10
/** E-mails that already used each code (one use per person), in lower case. Elena's is the sample AUTUMN20 payment in Transactions. */
export const COUPON_USES: Record<string, string[]> = { AUTUMN20: ["elena.rossi@libero.it"] }
/** "20% off · first payment" */
export const couponLabel = (c: Coupon) => `${c.kind === "percent" ? `${c.amount}%` : `€${c.amount}`} off · ${c.duration === "first" ? "first payment" : c.duration === "3" ? "3 months" : "forever"}`
/** Out of date or out of uses. */
export const couponEnded = (c: Coupon) => (!!c.ends && c.ends < COUPON_TODAY) || (c.limit !== undefined && c.used >= c.limit)

export type Txn = { id: string; when: string; who: string; what: string; amount: number; status: "paid" | "failed" | "refunded" | "retrying" | "disputed"; /** One payment of an offer plan (Offers): shown under Instalments. */ instalment?: boolean }
/** A payment that needs the coach, as a transaction: name, amount and status come from the payment alerts. */
const TXN_STATUS: Record<AlertKind, Txn["status"]> = { dispute: "disputed", failed: "failed", retrying: "retrying" }
const alertTxn = (alert: string, id: string, when: string, what?: string, instalment?: boolean): Txn => {
  const a = PAYMENT_ALERTS.find((x) => x.id === alert)!
  return { id, when, who: a.who, what: what ?? a.what, amount: a.amount, status: TXN_STATUS[a.kind], instalment }
}
export const TRANSACTIONS: Txn[] = [
  { id: "x1", when: "Today 09:12", who: "Mia Sørensen", what: "Trading Desk · monthly", amount: 129, status: "paid" },
  alertTxn("jonas", "x3", "Today 08:05", "Gold · instalment 1 of 4 · sent by Kairo", true),
  alertTxn("alex", "x2", "Today 07:12"),
  alertTxn("tom", "x5", "Today 05:40"),
  { id: "x4", when: "Yesterday", who: "Sara Kowalski", what: "Trading Desk · monthly", amount: 129, status: "paid" },
  { id: "x6", when: "3 d ago", who: "Elena Rossi", what: "Inner Circle · AUTUMN20", amount: 39.2, status: "paid" },
  // Offer instalments (Figma Sales 16): the client, the plan and who sent the link.
  alertTxn("marco", "x7", "Today 06:00", "Gold · instalment 3 of 4 · sent by Ana", true),
  alertTxn("priya", "x8", "Today 05:40", "Silver · instalment 2 of 2 · sent by Kairo", true),
  { id: "x12", when: "6 Nov", who: "Priya Nair", what: "Silver · instalment 1 of 2 · sent by Kairo", amount: 1200, status: "paid", instalment: true },
  { id: "x9", when: "4 Nov", who: "Lena Ito", what: "Silver · instalment 1 of 4 · sent by Ana", amount: 600, status: "paid", instalment: true },
  { id: "x10", when: "2 Nov", who: "Jonas Pereira", what: "Platinum · instalment 2 of 4 · sent by Kairo", amount: 2400, status: "paid", instalment: true },
]
/** Counts the Transactions filters show (the sample list above is only the newest few). Failed and disputed are the alerts themselves. */
const alertsOf = (kind: AlertKind) => PAYMENT_ALERTS.filter((a) => a.kind === kind).length
export const TXN_COUNTS = { all: 1210, failed: alertsOf("failed"), disputed: alertsOf("dispute"), refunded: 4 }

export const MONEY = {
  mrr: 37180,
  mrrChange: 6.2,
  /** What was paid out for October: revenue €37,180 minus the card fees (€1,118) and our share (€1,859). */
  month: 34203,
  fees: { label: "Our share (5%) and card fees", amount: 1118 },
  share: 1859,
  mrrMore: 2180,
  nextPayout: { amount: 8412, date: "Mon 17 Nov" },
  churn: 3.1,
  trials: 14,
}

export const LEGAL = [
  { id: "imprint", name: "Imprint", text: "Northline Trading GmbH\nBahnhofstrasse 1, 8001 Zürich, Switzerland\nCommercial register: CHE-123.456.789" },
  { id: "terms", name: "Terms", text: "1. Scope\nThese terms apply to all memberships of Northline Trading…" },
  { id: "privacy", name: "Privacy", text: "We process your data to provide the platform. Our payment partner processes payments…" },
  { id: "risk", name: "Risk warning", text: "Trading futures, forex and CFDs carries a high level of risk. Education only, no investment advice. Past results do not guarantee future results." },
]

// ---------- AI

/** What the AI can do for students. `plan` is off until the coach turns it on. */
export const AI_FEATURES = [
  { id: "answer", name: "Answer questions", on: true },
  { id: "journal", name: "Review a journal entry", on: true },
  { id: "lesson", name: "Explain a lesson", on: true },
  { id: "plan", name: "Pre-market plan", on: false },
]
/** Questions per day, per student, for each paid tier in order. null means the tier doesn't get the feature, 0 means unlimited. */
export const AI_LIMITS: Record<string, (number | null)[]> = {
  answer: [20, 50, 0],
  journal: [null, 5, 20],
  lesson: [10, 30, 0],
  plan: [null, null, 1],
}

export const AI_KNOWLEDGE = [
  { id: "k1", name: "Foundations", kind: "Course", items: "11 lessons", on: true, updated: "2 h ago" },
  { id: "k2", name: "Price action playbook", kind: "Course", items: "4 lessons", on: true, updated: "yesterday" },
  { id: "k3", name: "Risk rules.pdf", kind: "PDF", items: "12 pages", on: true, updated: "3 d ago" },
  { id: "k4", name: "FAQ from Discord", kind: "Q&A list", items: "48 answers", on: true, updated: "now", learning: true },
  { id: "k5", name: "Trading psychology", kind: "Course", items: "3 lessons", on: false, updated: "—" },
]

export type AiResult = "answered" | "handed" | "blocked"
/** What students asked lately: who, what, where the answer came from, how it ended. */
export const AI_QUESTIONS: { id: string; student: string; initials: string; q: string; from?: string; result: AiResult; ago: string }[] = [
  { id: "q1", student: "Mia Sørensen", initials: "MS", q: "Where do I put my stop on an ORB?", from: "Foundations · Lesson 4", result: "answered", ago: "2 h" },
  { id: "q2", student: "Alex Moreau", initials: "AM", q: "Can I trade during NFP?", from: "Your rules", result: "answered", ago: "3 h" },
  { id: "q3", student: "Lena Ito", initials: "LI", q: "Is my position size right for 2k?", result: "handed", ago: "5 h" },
  { id: "q4", student: "Jonas Weber", initials: "JW", q: "What's the best broker?", result: "blocked", ago: "1 d" },
]

// ---------- Ranking

export const RANK_METRICS = [
  { id: "discipline", name: "Discipline", text: "How well rules are kept" },
  { id: "consistency", name: "Consistency", text: "Steady results, small drawdowns" },
  { id: "return", name: "Return in %", text: "Only from verified broker trades" },
  { id: "progress", name: "Course progress", text: "Lessons done" },
  { id: "activity", name: "Activity", text: "Journal entries, reviews, livestreams attended" },
]

export type Competition = { id: string; name: string; metric: "rules" | "lessons" | "points"; start: string; end: string; prize: string; entrants: number; winner?: string; who: "everyone" | "pick"; /** Tier and group ids when `who` is "pick". */ picked?: string[]; nicknames: boolean; /** Kept for the student side, which reads it. */ status?: "running" | "scheduled" | "ended" }
export const COMPETITIONS: Competition[] = [
  { id: "c1", name: "November discipline cup", metric: "rules", start: "2025-11-15", end: "2025-11-30", prize: "A free month", entrants: 64, who: "everyone", nicknames: true, status: "scheduled" },
  { id: "c2", name: "October consistency cup", metric: "lessons", start: "2025-10-01", end: "2025-10-31", prize: "Bragging rights", entrants: 52, winner: "Sara Kowalski", who: "everyone", nicknames: true, status: "ended" },
]
export const RANK_TODAY = TODAY_ISO
const WD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
const MO = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
/** "2025-11-15" → "Sat 15 Nov" */
export const dayLabel = (iso: string) => {
  const d = new Date(`${iso}T12:00:00Z`)
  return Number.isNaN(d.getTime()) ? iso : `${WD[d.getUTCDay()]} ${d.getUTCDate()} ${MO[d.getUTCMonth()]}`
}
const daysBetween = (a: string, b: string) => Math.round((new Date(`${b}T12:00:00Z`).getTime() - new Date(`${a}T12:00:00Z`).getTime()) / 86400000)
export type CompetitionState = { status: "upcoming" | "running" | "ended"; days: number }
/** Where a competition is today: it starts in `days`, ends in `days`, or is over. */
export const competitionState = (c: Competition): CompetitionState =>
  c.end < RANK_TODAY ? { status: "ended", days: 0 } : c.start > RANK_TODAY ? { status: "upcoming", days: daysBetween(RANK_TODAY, c.start) } : { status: "running", days: daysBetween(RANK_TODAY, c.end) }

export const COMPETITION_METRICS = [{ value: "rules", label: "Rules kept" }, { value: "lessons", label: "Lessons finished" }, { value: "points", label: "Points" }] as const

export const POINTS = [
  { action: "Finish a lesson", points: 10, on: true },
  { action: "Pass a lesson quiz", points: 5, on: true },
  { action: "Keep every rule for a day", points: 20, on: true },
  { action: "Join a livestream", points: 5, on: false },
]
export const LEVELS = [
  { name: "Rookie", from: 0 },
  { name: "Trader", from: 250 },
  { name: "Disciplined", from: 750 },
  { name: "Pro", from: 2000 },
  { name: "Elite", from: 5000 },
]
/** The badges the admin lists, with how each is earned. */
export const ADMIN_BADGES = [
  { id: "b1", name: "First 10 lessons", text: "Finished 10 lessons", earned: 142 },
  { id: "b2", name: "Rule keeper", text: "7 days with every rule kept", earned: 38 },
  { id: "b3", name: "Course finisher", text: "Finished a course", earned: 61 },
]
export const BADGES = [
  { name: "First trade logged", earned: 412 },
  { name: "7-day streak", earned: 158 },
  { name: "Rule keeper", earned: 61 },
  { name: "Course finisher", earned: 94 },
  { name: "Asked for feedback", earned: 203 },
]

// ---------- Community

export const ANNOUNCEMENTS = [
  { id: "n1", title: "New module is live", body: "Foundations · Module 3 is ready.", when: "Mon 10 Nov", pinned: true, channels: ["platform", "email", "discord"], reads: 128 },
  { id: "n2", title: "London open at 09:00", body: "A live session starts.", when: "Fri 7 Nov", pinned: false, channels: ["platform", "discord"], reads: 164 },
  { id: "n3", title: "Levels for this week", body: "A new marked-up chart.", when: "Mon 3 Nov", pinned: false, channels: ["platform"], reads: 171 },
  { id: "n4", title: "November discipline cup", body: "Starts Sat 15 Nov.", when: "Sat 15 Nov 08:00", pinned: false, channels: ["platform", "email"], reads: 0, scheduled: "Sat 15 Nov 08:00" },
]

export const DISCORD_ROLES = [
  { tier: "core", role: "@Core" },
  { tier: "desk", role: "@Trading Desk" },
  { tier: "vip", role: "@VIP" },
]

// ---------- Tiers across communities

const TIER_ORDER = ["core", "desk", "vip"]

/** The sample students use Northline's tier ids; other communities map them by position. */
export function tierFor(coach: { tiers: { id: string; name: string }[] }, id: string) {
  const direct = coach.tiers.find((t) => t.id === id)
  if (direct) return direct
  const i = Math.max(0, TIER_ORDER.indexOf(id))
  return coach.tiers[Math.min(i, coach.tiers.length - 1)] ?? { id, name: id }
}
