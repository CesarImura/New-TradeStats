"use client"

import { toast } from "@/lib/toast"
import { DEFAULT_RANKING, NEW_RANKING, normalizeRanking, type RankingSetup } from "@/lib/data/ranking"
import { saveFails } from "@/lib/data/schedule-rules"
import { useCommunityData } from "../kit"

const NOBODY: string[] = []

/** The coach's ranking of one community, read by the Admin and by the student's page. */
export function useRanking(slug: string) {
  const [stored, setStored] = useCommunityData(slug, "ranking", DEFAULT_RANKING, NEW_RANKING)
  const update = (change: (r: RankingSetup) => Partial<RankingSetup>) =>
    setStored((x) => {
      const now = normalizeRanking(x)
      return { ...now, ...change(now) }
    })
  return [normalizeRanking(stored), update] as const
}

/** Ids of the competitions the demo student takes part in. */
export function useJoined(slug: string) {
  return useCommunityData(slug, "rank-joined", NOBODY)
}

/**
 * Runs a change with the product's simulated failure (offline): says what didn't happen and offers "Try again", which runs the same change.
 * Forms use `saveFails` themselves, so the message stays inside the dialog.
 */
export function trySave(failed: string, change: () => void) {
  if (saveFails("", navigator.onLine)) {
    toast.error(failed, { id: `rank-fail-${Date.now()}`, description: "Check your connection and try again.", action: { label: "Try again", onClick: () => trySave(failed, change) } })
    return
  }
  change()
}
