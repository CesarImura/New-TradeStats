import { Suspense } from "react"
import { RankingGate } from "@/components/student/ranking-gate"
import { WidgetPage } from "@/components/student/widget-page"

export default function Page() {
  return (
    <RankingGate>
      <Suspense>
        <WidgetPage page="ranking" />
      </Suspense>
    </RankingGate>
  )
}
