"use client"

import { useRef, useState } from "react"
import { Sparkles } from "@/components/icons"
import { useCoach } from "@/components/coach/coach-provider"
import { type Course, type Lesson } from "@/lib/data/learning"
import { cn } from "@/lib/utils"
import { AdminButton, AdminField, AdminProgress, Dropzone, adminControl } from "../ui"
import { PHASE_LABEL, PlayerFrame, type Upload } from "./course-parts"
import { ThumbnailPicker } from "./thumbnail-picker"
import { useRenameUndo } from "./use-rename-undo"

export function LessonTab({ course, lesson, upload, t, onChange, onPick, next, openThumbnail }: { course: Course; lesson: Lesson; upload?: Upload; t: number; onChange: (p: Partial<Lesson>) => void; onPick: (f: File) => void; next?: { title: string; onPlay: () => void }; openThumbnail?: boolean }) {
  const { coach } = useCoach()
  const input = useRef<HTMLInputElement>(null)
  const [thumb, setThumb] = useState(!!openThumbnail)
  const number = (course.modules.find((m) => m.lessons.some((l) => l.id === lesson.id))?.lessons.findIndex((l) => l.id === lesson.id) ?? -1) + 1
  const picker = <ThumbnailPicker course={course} lesson={lesson} number={Math.max(1, number)} onChange={onChange} open={thumb} onOpenChange={setThumb} />
  const rename = useRenameUndo(lesson.title, (title) => onChange({ title }))
  const busy = upload && upload.phase !== "ready" && upload.phase !== "failed"
  const videoInput = <input ref={input} type="file" accept="video/*" aria-label="Video" className="sr-only" onChange={(e) => (e.target.files?.[0] && onPick(e.target.files[0]), (e.target.value = ""))} />
  return (
    <div className="flex flex-col gap-4">
      {lesson.video && !busy && upload?.phase !== "failed" ? (
        <PlayerFrame lesson={lesson} course={course} t={t || 192} next={next} className="aspect-video sm:aspect-[2.72]">
          <div className="absolute top-3.5 right-3.5 flex gap-2">
            {picker}
            <AdminButton hierarchy="secondary" size="md" onClick={() => input.current?.click()}>Replace video</AdminButton>
          </div>
        </PlayerFrame>
      ) : busy || upload?.phase === "failed" ? (
        <div className="grid gap-3 rounded-a-lg border border-a-border bg-a-panel p-5">
          <div className="flex items-center gap-3 t-body-m">
            <span className="min-w-0 flex-1 text-a-text">{upload.phase === "failed" ? "The upload failed" : `${PHASE_LABEL[upload.phase]}…`}</span>
            <span className={cn("tabular-nums", upload.phase === "failed" ? "text-a-danger" : "text-a-text-2")}>{upload.phase === "uploading" ? `${upload.pct}%` : upload.phase === "failed" ? `at ${upload.pct}%` : ""}</span>
          </div>
          <AdminProgress label="Upload" tone={upload.phase === "failed" ? "danger" : "accent"} value={upload.phase === "uploading" || upload.phase === "failed" ? upload.pct : 100} indeterminate={upload.phase !== "uploading" && upload.phase !== "failed"} />
          <span className="t-caption text-a-text-3">{upload.phase === "failed" ? "Choose the file again to retry." : "You can keep editing. The upload continues in the background."}</span>
          {upload.phase === "failed" && <AdminButton hierarchy="secondary" size="md" className="w-fit" onClick={() => input.current?.click()}>Retry</AdminButton>}
        </div>
      ) : (
        <div data-tour="lesson-video" className="flex flex-col"><Dropzone label="Video" accept="video/*" title="Drop the video, or click to upload" hint="AI writes the transcript, chapters and a summary while it uploads. Then pick a frame as the thumbnail." className="aspect-[1.78] py-0" onFiles={(f) => onPick(f[0])} /></div>
      )}
      {!(lesson.video && !busy && upload?.phase !== "failed") && (
        <div className="-mt-1 flex flex-wrap items-center gap-3">
          {picker}
          <span className="t-caption text-a-text-2">{lesson.thumbnail || lesson.thumbnailAt ? "This lesson has its own thumbnail." : "Until there is a video, the lesson shows a generated thumbnail."}</span>
        </div>
      )}
      {videoInput}

      {/* The Getting started tour waits for a real name ("New lesson" is the placeholder title). */}
      <div data-tour="lesson-title" data-named={lesson.title.trim() && lesson.title !== "New lesson" ? true : undefined}>
      <AdminField label="Title" className="grid-cols-[minmax(0,1fr)]">
        {(p) => <input {...p} value={lesson.title} onChange={(e) => onChange({ title: e.target.value })} {...rename} className={cn(adminControl, "h-11")} />}
      </AdminField>
      </div>
      <AdminField label="Summary" className="grid-cols-[minmax(0,1fr)]">
        {(p) => (
          <>
            <textarea {...p} value={lesson.summary ?? ""} onChange={(e) => onChange({ summary: e.target.value, aiSummary: false })} placeholder="Two or three sentences on what students take away." className={cn(adminControl, "min-h-[72px] resize-none py-3")} />
            <div className="flex items-center gap-3 t-caption text-a-text-3">
              {lesson.aiSummary && <span>Written by AI from the transcript · edit freely</span>}
              <button type="button" onClick={() => onChange({ summary: `In this ${coach.wording.lesson.toLowerCase()} you'll learn ${lesson.title.toLowerCase()}, why it matters for your trading, and how to apply it on your next session.`, takeaways: ["The one idea to remember", "How it shows on the chart", "What to practise this week"], aiSummary: true })} className="flex items-center gap-1 text-a-text-2 outline-none hover:text-a-text focus-visible:text-a-text">
                {lesson.summary ? "Rewrite with AI" : "Write with AI"} <Sparkles className="size-3" />
              </button>
            </div>
          </>
        )}
      </AdminField>
      <AdminField label="Takeaways" hint="One per line." className="grid-cols-[minmax(0,1fr)]">
        {(p) => (
          <textarea
            {...p}
            value={(lesson.takeaways ?? []).join("\n")}
            onChange={(e) => onChange({ takeaways: e.target.value.split("\n") })}
            onBlur={() => onChange({ takeaways: (lesson.takeaways ?? []).map((x) => x.trim()).filter(Boolean) })}
            placeholder="What will students take away?"
            className={cn(adminControl, "min-h-[58px] resize-none py-3")}
          />
        )}
      </AdminField>
      <AdminField label="Task for students" className="grid-cols-[minmax(0,1fr)]">
        {(p) => <textarea {...p} value={lesson.text ?? ""} onChange={(e) => onChange({ text: e.target.value })} placeholder="Optional homework, shown under the video." className={cn(adminControl, "min-h-[80px] resize-none py-3")} />}
      </AdminField>
    </div>
  )
}
