"use client"

import { useRef, useState } from "react"
import { ImagePlus, RotateCcw } from "@/components/icons"
import { LessonArt } from "@/components/art/course-art"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import type { Course, Lesson } from "@/lib/data/learning"
import { coverFrom } from "@/lib/cover-picture"
import { toast } from "@/lib/toast"
import { cn } from "@/lib/utils"
import { AdminButton } from "../ui"
import { clock } from "./course-parts"

type Patch = Pick<Lesson, "thumbnail" | "thumbnailFocus" | "thumbnailAt">
/** Where in the video the three suggested frames are, as a share of its length. */
const SUGGESTED = [0.12, 0.38, 0.7] as const
const five = (s: number) => Math.round(s / 5) * 5

/**
 * Content v2 · the lesson's thumbnail (Figma Content 05g): a "Thumbnail" button on the video that opens a short popover. The lesson starts with an automatic frame of its
 * video; here the coach picks one of three suggested frames, scrubs to any frame and presses "Select this frame", uploads a picture, or goes back to the generated one.
 * The prototype has no real video to read frames from, so a frame is a different drawing of the generated thumbnail for that second. Every change says "Thumbnail updated" with Undo.
 */
export function ThumbnailPicker({ course, lesson, number, onChange, open, onOpenChange, triggerClassName }: { course: Course; lesson: Lesson; number: number; onChange: (p: Partial<Lesson>) => boolean | void; open: boolean; onOpenChange: (o: boolean) => void; triggerClassName?: string }) {
  const secs = Math.max(60, lesson.minutes * 60)
  const video = !!lesson.video
  const [scrub, setScrub] = useState(() => lesson.thumbnailAt ?? five(secs * SUGGESTED[1]))
  // The preview shows the chosen frame until the coach scrubs; then it shows where the scrubber is.
  const [moved, setMoved] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const words = { eyebrow: `LESSON ${String(number).padStart(2, "0")}`, title: lesson.title }
  const own = !!lesson.thumbnail
  const current = own ? undefined : lesson.thumbnailAt

  const commit = (patch: Patch, message: string) => {
    const before: Patch = { thumbnail: lesson.thumbnail, thumbnailFocus: lesson.thumbnailFocus, thumbnailAt: lesson.thumbnailAt }
    if (onChange(patch) === false) return
    toast(message, { id: "thumbnail-undo", description: course.status === "published" && lesson.status === "published" ? "Students see it now." : undefined, action: { label: "Undo", onClick: () => onChange(before) } })
  }
  const pickFrame = (at: number) => (setMoved(false), commit({ thumbnail: undefined, thumbnailFocus: undefined, thumbnailAt: at }, "Thumbnail updated"))
  const art = (at: number | undefined, text?: typeof words, play = false) => (
    <LessonArt lesson={{ id: lesson.id, thumbnail: own ? lesson.thumbnail : undefined, thumbnailFocus: lesson.thumbnailFocus, thumbnailAt: at }} course={course} tone="dark" play={play} text={text} className="absolute inset-0" />
  )

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger render={<AdminButton hierarchy="secondary" size="md" className={triggerClassName} aria-label="Thumbnail" />}>Thumbnail</PopoverTrigger>
      <PopoverContent align="end" sideOffset={8} className="w-[440px] max-w-[calc(100vw-1.5rem)] gap-4 rounded-a-lg border border-a-border-strong bg-a-raised p-4 text-a-text shadow-a-popover ring-0">
        <div className="grid gap-1">
          <h3 className="t-body-m-medium text-a-text">Thumbnail</h3>
          <p className="t-caption text-a-text-2">{video ? "Pick a frame, or upload your own image." : "No video yet, so no frames to pick. Upload an image or keep the generated one."}</p>
        </div>
        <div className="relative aspect-video w-full overflow-hidden rounded-a-md border border-a-border">{art(own ? undefined : moved ? scrub : lesson.thumbnailAt, words, true)}</div>
        {video && (
          <>
            <div className="grid gap-2">
              <span className="t-caption text-a-text-2">Suggested frames</span>
              <ul className="grid grid-cols-3 gap-2">
                {SUGGESTED.map((p) => {
                  const at = five(secs * p)
                  const on = current === at
                  return (
                    <li key={p}>
                      <button type="button" aria-pressed={on} aria-label={`Frame at ${clock(at)}`} onClick={() => (setScrub(at), pickFrame(at))} className={cn("relative block aspect-video w-full overflow-hidden rounded-a-md border outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-a-border-focus", on ? "border-a-border-accent ring-1 ring-a-border-accent" : "border-a-border hover:border-a-border-strong")}>
                        {art(at, undefined, true)}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
            <div className="flex items-center gap-3">
              <input type="range" min={0} max={secs} step={5} value={scrub} onChange={(e) => (setScrub(Number(e.target.value)), setMoved(true))} aria-label="Scrub the video to a frame" aria-valuetext={clock(scrub)} className="h-1 min-w-0 flex-1 cursor-pointer accent-a-text" />
              <span className="shrink-0 t-mono-data text-a-text-2">{clock(scrub)} / {clock(secs)}</span>
              <AdminButton hierarchy="secondary" size="md" onClick={() => pickFrame(five(scrub))}>Select this frame</AdminButton>
            </div>
          </>
        )}
        <div className="flex flex-wrap items-center gap-2 border-t border-a-border pt-4">
          <AdminButton hierarchy="secondary" size="md" onClick={() => input.current?.click()}>Upload an image <ImagePlus /></AdminButton>
          <AdminButton hierarchy="ghost" size="md" disabled={!own && !lesson.thumbnailAt} onClick={() => commit({ thumbnail: undefined, thumbnailFocus: undefined, thumbnailAt: undefined }, "Back to the generated thumbnail")}>Use generated <RotateCcw /></AdminButton>
        </div>
        <input ref={input} type="file" accept="image/png,image/jpeg,image/webp" aria-label="Thumbnail image" className="sr-only" onChange={(e) => {
          const f = e.target.files?.[0]
          e.target.value = ""
          if (f) void coverFrom(f, { min: 480 }).then((pic) => commit({ thumbnail: pic.src, thumbnailFocus: undefined, thumbnailAt: undefined }, "Thumbnail updated")).catch((err) => toast.error(err instanceof Error ? err.message : "That picture couldn't be used."))
        }} />
      </PopoverContent>
    </Popover>
  )
}
