"use client"

import { useSearchParams } from "next/navigation"
import { useCoach } from "@/components/coach/coach-provider"
import { Placeholder } from "@/components/prototype/placeholder"
import { PageRenderer } from "@/components/widgets/page-renderer"
import { heightOf } from "@/components/widgets/registry"
import { DataModeProvider, dataModeOf } from "@/components/widgets/parts/shared"
import { useViewerTier } from "@/lib/data/access"
import { pageLayout } from "@/lib/theme/resolve"
import type { PageId } from "@/lib/widgets/layout"

/** A module page as the coach laid it out in Design → Pages: its core widget plus any widgets around it, per tier. */
export function WidgetPage({ page }: { page: PageId }) {
  const { coach, theme, preview } = useCoach()
  const params = useSearchParams()
  const tier = useViewerTier(coach)
  // Design's style sections preview the Everyone layout (layout=everyone), like Home.
  const layoutTier = preview && params.get("layout") === "everyone" ? undefined : tier
  // Charts or Partners switched off, opened by its address: the same screen as any section that isn't there.
  if ((page === "charts" || page === "partners") && !preview && !coach.modules[page]) return <Placeholder area="student" section={page} />
  return (
    <DataModeProvider value={dataModeOf(params.get("data"))}>
      <PageRenderer page={page} layout={pageLayout(coach, page, theme.template, layoutTier, heightOf)} live={!preview} />
    </DataModeProvider>
  )
}
