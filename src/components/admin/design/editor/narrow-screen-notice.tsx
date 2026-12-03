"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import { useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { useFocusOnceShown } from "./use-focus-once-shown"

/**
 * The Design workspace needs room for its panel, canvas and preview side by side.
 * Below 1280px it says so, over the workspace, and offers the preview instead;
 * the coach can still go on (the workspace scrolls), but not by accident.
 * Figma 'Narrow screen · 01 Notice' (768 to 1279 px) and 'Narrow screen · 02 Notice · Phone' (under 768 px: no "Open the editor anyway").
 */
export function NarrowScreenNotice() {
  const { coach } = useParams<{ coach: string }>()
  const [dismissed, setDismissed] = useState(false)
  // Focus starts inside the notice, not on the Admin behind it.
  const box = useRef<HTMLDivElement>(null)
  useFocusOnceShown(box)
  // The button goes away with the notice: hand the focus to the editor, so the next Tab doesn't start on the Admin behind.
  const openAnyway = () => {
    setDismissed(true)
    document.querySelector<HTMLElement>("[data-design-ws]")?.focus({ preventScroll: true })
  }
  if (dismissed) return null
  return (
    <div ref={box} tabIndex={-1} data-narrow-notice role="dialog" aria-modal aria-labelledby="narrow-design-title" className="outline-none fixed inset-0 z-[60] grid place-items-center bg-background p-6 min-[1280px]:hidden">
      <div className="grid max-w-sm gap-4">
        <h1 id="narrow-design-title" className="text-xl font-medium">
          Design works best on a larger screen
        </h1>
        <p className="t-body-l text-muted-foreground">
          The editor shows its controls, your pages and a live preview side by side, which needs a screen at least 1280px wide. On this screen you can preview your platform as students
          see it.
        </p>
        <div className="grid gap-2">
          <Button nativeButton={false} render={<Link href={`/c/${coach}?preview=draft`} />}>Preview my platform</Button>
          <Button variant="outline" nativeButton={false} render={<Link href={`/admin/${coach}`} />}>
            Back to the admin
          </Button>
          {/* Under 768px the 336px panels would leave the screen: there the only ways on are Preview and Back. */}
          <Button variant="ghost" className="max-md:hidden" onClick={openAnyway}>
            Open the editor anyway
          </Button>
        </div>
      </div>
    </div>
  )
}
