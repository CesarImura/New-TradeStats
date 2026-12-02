"use client"

import Link from "next/link"
import { Trophy } from "@/components/icons"
import { useCoach } from "@/components/coach/coach-provider"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

/** The student's Ranking route: with the module switched off, someone who opens the address gets an empty state, not the board. */
export function RankingGate({ children }: { children: React.ReactNode }) {
  const { coach, base, preview } = useCoach()
  if (coach.modules.ranking || preview) return <>{children}</>
  return (
    <Card className="items-center gap-3 px-6 py-12 text-center">
      <Trophy className="size-8 text-muted-foreground" />
      <h1 className="text-xl">Ranking isn&apos;t available</h1>
      <p className="max-w-sm text-sm text-muted-foreground">{coach.coachName} hasn&apos;t switched it on for this platform.</p>
      <Button variant="secondary" className="max-lg:min-h-10" nativeButton={false} render={<Link href={base || "/"} />}>
        Back to home
      </Button>
    </Card>
  )
}
