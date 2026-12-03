"use client"

import type { Focus } from "./art"
import type { Coach } from "./coaches"
import { setStored, useStored } from "@/lib/prototype-store"
import { isSetupSlug } from "./communities"
import { TODAY_ISO } from "./schedule"
import { useEmptyIfSetup } from "./use-communities"

const NO_DOWNLOADS: DownloadItem[] = []

/**
 * Downloads: files students can take beyond the ones attached to a lesson
 * (indicators, chart templates, checklists, trading plans, spreadsheets).
 * One store per community; prices and files are for show, nothing is uploaded.
 */

export type DownloadCategory = "indicators" | "templates" | "checklists" | "plans" | "other"

export const DOWNLOAD_CATEGORIES: { id: DownloadCategory; label: string }[] = [
  { id: "indicators", label: "Indicators" },
  { id: "templates", label: "Chart templates" },
  { id: "checklists", label: "Checklists" },
  { id: "plans", label: "Trading plans" },
  { id: "other", label: "Other" },
]

export const categoryLabel = (c: DownloadCategory) => DOWNLOAD_CATEGORIES.find((x) => x.id === c)?.label ?? "Other"

export type DownloadFile = { name: string; size: string; type: string }

export type DownloadItem = {
  id: string
  title: string
  description: string
  category: DownloadCategory
  file: DownloadFile
  version: string
  /** ISO date. */
  updated: string
  /** Tier ids that can download it. Empty means everyone. */
  tiers: string[]
  /** Series colour index for the cover. */
  cover?: number
  /** The file's own picture (a small JPEG as a data URL). Empty: the generated cover in the series colour. */
  picture?: string
  pictureFocus?: Focus
  /** Tell students when it is added or updated. */
  notify?: boolean
  /** Real count once students download it; the sample files leave it out and get a stable made-up number. */
  downloads?: number
}

/** The prototype's "today" (the calendar's clock), so "new" means the same on every visit. */
export const TODAY = new Date(`${TODAY_ISO}T12:00:00`)
export const NEW_DAYS = 14

export const todayIso = () => TODAY_ISO
export const daysAgo = (iso: string) => Math.floor((TODAY.getTime() - new Date(`${iso}T12:00:00`).getTime()) / 86_400_000)
export const isRecent = (iso: string) => daysAgo(iso) >= 0 && daysAgo(iso) <= NEW_DAYS
export const shortDate = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })

/**
 * Does a student on this tier get the file? The tiers listed on the file are the lowest that get it: the ones above them (the coach's tiers are listed from
 * lowest to highest) get it too, so nobody on a pricier tier is told to "upgrade" to a cheaper one. Without the tier order, only the listed tiers match.
 */
export const canDownload = (d: Pick<DownloadItem, "tiers">, tier?: string, order?: string[]) => {
  if (d.tiers.length === 0) return true
  if (!tier) return false
  if (!order) return d.tiers.includes(tier)
  const lowest = Math.min(...d.tiers.map((t) => order.indexOf(t)).filter((i) => i >= 0))
  return Number.isFinite(lowest) ? order.indexOf(tier) >= lowest : d.tiers.includes(tier)
}

const SEED = (first?: string, second?: string): DownloadItem[] => {
  const limited = first ? [first] : []
  // One file is for the second tier up, so a student on the lowest tier sees it locked ("See <tier>").
  const upper = second ? [second] : limited
  return [
    { id: "d1", title: "Session levels indicator (TradingView)", description: "Marks the Asia, London and New York highs and lows on any chart. Add it from the shared script link inside.", category: "indicators", file: { name: "session-levels-v1.3.pine", size: "18 KB", type: "Pine Script" }, version: "1.3", updated: "2025-11-08", tiers: [], cover: 0, notify: true },
    { id: "d2", title: "NQ scalping template (NinjaTrader)", description: "Chart layout with the volume profile, the opening range and the three levels we trade from.", category: "templates", file: { name: "nq-scalping.ntwtemplate", size: "142 KB", type: "NinjaTrader template" }, version: "2.0", updated: "2025-11-05", tiers: limited, cover: 1 },
    { id: "d3", title: "Pre-market checklist", description: "Ten checks before the first trade: news, levels, risk for the day and how you feel.", category: "checklists", file: { name: "Pre-market checklist.pdf", size: "212 KB", type: "PDF" }, version: "1.1", updated: "2025-10-15", tiers: [], cover: 2 },
    { id: "d4", title: "Trading plan template", description: "A plan to fill in once and review every month: markets, setups, risk and rules.", category: "plans", file: { name: "Trading plan template.docx", size: "86 KB", type: "Word" }, version: "3.2", updated: "2025-09-30", tiers: [], cover: 3 },
    { id: "d5", title: "Position size calculator", description: "Enter your account, risk percent and stop. It returns the size for futures, forex and stocks.", category: "other", file: { name: "Position size calculator.xlsx", size: "64 KB", type: "Excel" }, version: "2.4", updated: "2025-08-21", tiers: [], cover: 4 },
    { id: "d6", title: "Risk rules one-pager", description: "The rules we never break, on one page you can print and stick next to the screen.", category: "checklists", file: { name: "Risk rules one-pager.pdf", size: "96 KB", type: "PDF" }, version: "1.0", updated: "2025-07-13", tiers: [], cover: 1 },
    { id: "d7", title: "MT5 breakout indicator", description: "Draws the range and alerts on a close outside it. Works on every symbol and timeframe.", category: "indicators", file: { name: "breakout-range.ex5", size: "240 KB", type: "MetaTrader 5" }, version: "1.0", updated: "2025-11-01", tiers: upper, cover: 0, notify: true },
    { id: "d8", title: "Weekly review sheet", description: "Look back at the week: what you followed, what you broke and the one thing to change.", category: "templates", file: { name: "Weekly review sheet.xlsx", size: "58 KB", type: "Excel" }, version: "1.2", updated: "2025-10-28", tiers: [], cover: 2 },
  ]
}

const cache = new Map<string, DownloadItem[]>()
/** The sample files, with the coach's first tier (Figma Downloads 01 shows "Inner Circle" for the two limited files). Stable per coach, as the store needs. */
export function defaultDownloads(coach: Coach): DownloadItem[] {
  const hit = cache.get(coach.slug)
  if (hit) return hit
  const first = coach.tiers.find((t) => t.id === "core") ?? coach.tiers[0]
  const list = SEED(first?.id, coach.tiers[coach.tiers.indexOf(first) + 1]?.id)
  cache.set(coach.slug, list)
  return list
}

export function useDownloads(coach: Coach) {
  const sample = defaultDownloads(coach)
  return useEmptyIfSetup(coach.slug, useStored<DownloadItem[]>(`${coach.slug}:downloads`, sample), sample, NO_DOWNLOADS)
}

export function saveDownloads(coach: Coach, update: (d: DownloadItem[]) => DownloadItem[]) {
  setStored<DownloadItem[]>(`${coach.slug}:downloads`, update, isSetupSlug(coach.slug) ? NO_DOWNLOADS : defaultDownloads(coach))
}

// ---------- what this student already took

const NONE: string[] = []

export function useDownloaded(slug: string) {
  return useStored<string[]>(`${slug}:downloaded`, NONE)
}

/** What was taken is stored per version ("id@updated"), so editing a file makes it new again for who already has the old one. */
const takenKey = (d: Pick<DownloadItem, "id" | "updated">) => `${d.id}@${d.updated}`
/** Did this student take the current version? */
export const hasCurrent = (done: string[], d: Pick<DownloadItem, "id" | "updated">) => done.includes(takenKey(d))
/** Took an older version, and the coach has updated it since. */
export const hasOlder = (done: string[], d: Pick<DownloadItem, "id" | "updated">) => !hasCurrent(done, d) && done.some((x) => x.startsWith(`${d.id}@`))

export function markDownloaded(slug: string, d: Pick<DownloadItem, "id" | "updated">) {
  setStored<string[]>(`${slug}:downloaded`, (l) => (l.includes(takenKey(d)) ? l : [...l.filter((x) => !x.startsWith(`${d.id}@`)), takenKey(d)]), NONE)
}
