"use client"

import { useRef, useState } from "react"
import { MoreHorizontal, Plus, Trash2 } from "@/components/icons"
import { toast } from "@/lib/toast"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { type Chapter, type Course, type Lesson } from "@/lib/data/learning"
import { cn } from "@/lib/utils"
import { AdminButton, EmptyState, Tag } from "../ui"
import { PlayerFrame, clock } from "./course-parts"

const AI_CHAPTERS = ["Intro", "The idea", "On the chart", "Common mistakes", "Recap"]
const parseTime = (v: string) => {
  const [m, s] = v.split(":").map((x) => Number(x) || 0)
  return v.includes(":") ? m * 60 + s : m * 60
}

export function ChaptersTab({ course, lesson, t, setT, onChange, onUpdate }: { course: Course; lesson: Lesson; t: number; setT: (n: number) => void; onChange: (p: Partial<Lesson>) => void; onUpdate: (change: (l: Lesson) => Partial<Lesson>) => void }) {
  const duration = Math.max(60, lesson.minutes * 60)
  const bar = useRef<HTMLDivElement>(null)
  const [dragging, setDragging] = useState<number | null>(null)
  const set = (chapters: Chapter[]) => onChange({ chapters: [...chapters].sort((a, b) => a.at - b.at) })
  const update = (i: number, patch: Partial<Chapter>) => onChange({ chapters: lesson.chapters.map((c, j) => (j === i ? { ...c, ...patch, ai: false } : c)) })
  const now = t || Math.min(duration - 5, 261)
  const active = lesson.chapters.reduce((a, c, i) => (c.at <= now ? i : a), -1)

  const onMove = (e: React.PointerEvent) => {
    if (dragging === null || !bar.current) return
    const r = bar.current.getBoundingClientRect()
    update(dragging, { at: Math.round(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * duration) })
  }
  const redo = () => {
    const before = lesson.chapters
    set(AI_CHAPTERS.map((title, i) => ({ at: Math.round((duration / AI_CHAPTERS.length) * i), title, ai: true })))
    // Chapters the coach already had come back with Undo.
    toast("AI suggested chapters from the transcript.", before.length ? { id: "chapters-undo", action: { label: "Undo", onClick: () => onUpdate(() => ({ chapters: before })) } } : undefined)
  }
  const remove = (i: number) => {
    const gone = lesson.chapters[i]
    set(lesson.chapters.filter((_, j) => j !== i))
    toast(`“${gone.title}” deleted.`, { id: "chapters-undo", action: { label: "Undo", onClick: () => onUpdate((l) => ({ chapters: [...l.chapters, gone].sort((a, b) => a.at - b.at) })) } })
  }

  return (
    <div className="flex flex-col gap-4">
      <PlayerFrame lesson={lesson} course={course} controls={false} className="aspect-video">
        <div ref={bar} className="absolute inset-x-3.5 bottom-3.5 h-6 touch-none" onPointerMove={onMove} onPointerUp={() => (setDragging(null), set(lesson.chapters))} onPointerLeave={() => dragging !== null && (setDragging(null), set(lesson.chapters))}
          onClick={(e) => {
            if (!bar.current || dragging !== null) return
            const r = bar.current.getBoundingClientRect()
            setT(Math.round(((e.clientX - r.left) / r.width) * duration))
          }}>
          {/* Figma Content 05c: one segment per chapter, the one playing in white. The handles above them stay draggable. */}
          {lesson.chapters.map((c, i) => {
            const end = lesson.chapters[i + 1]?.at ?? duration
            return <span key={`seg-${i}`} aria-hidden className={cn("absolute top-1/2 h-[3px] -translate-y-1/2 rounded-full", i === active ? "bg-a-text" : "bg-a-track")} style={{ left: `${(c.at / duration) * 100}%`, width: `calc(${((end - c.at) / duration) * 100}% - 4px)` }} />
          })}
          {lesson.chapters.map((c, i) => (
            <button key={i} type="button" aria-label={`Move chapter ${c.title}`} onPointerDown={(e) => (e.stopPropagation(), bar.current?.setPointerCapture(e.pointerId), setDragging(i))} onClick={(e) => e.stopPropagation()}
              className={cn("absolute inset-y-1 w-3 -translate-x-1/2 outline-none", i === 0 ? "cursor-pointer" : "cursor-ew-resize")} style={{ left: `${(c.at / duration) * 100}%` }}>
              <span className={cn("mx-auto block h-full w-1 rounded-full bg-transparent transition-[background-color,width] duration-200 ease-out hover:bg-a-text-2 motion-reduce:transition-none", dragging === i && "w-1.5 bg-a-text")} />
            </button>
          ))}
        </div>
      </PlayerFrame>

      <div className="flex flex-wrap items-center gap-3">
        <AdminButton hierarchy="secondary" size="xl" onClick={() => (lesson.chapters.some((c) => c.at === now) ? toast(`A chapter already starts at ${clock(now)}. Move the playhead first.`) : (set([...lesson.chapters, { at: now, title: "New chapter" }]), setT(now)))}>
          Add chapter at {clock(now)} <Plus />
        </AdminButton>
        <AdminButton hierarchy="ghost" size="xl" onClick={redo}>
          Redo with AI
        </AdminButton>
        <span className="ml-auto t-caption text-a-text-3">AI chapters stay marked until you edit them</span>
      </div>

      <ul className="grid grid-cols-[minmax(0,1fr)] gap-1.5">
        {lesson.chapters.map((c, i) => (
          <li key={`${i}-${c.at}`} className={cn("flex h-[46px] items-center gap-3 rounded-a-md border px-3.5", i === active ? "border-a-border-active" : "border-a-border")}>
            <input defaultValue={clock(c.at)} aria-label="Start time" onFocus={() => setT(c.at)} onBlur={(e) => set(lesson.chapters.map((x, j) => (j === i ? { ...x, at: Math.min(duration, parseTime(e.target.value)), ai: false } : x)))} className="w-[34px] bg-transparent t-caption text-a-text-2 outline-none focus-visible:text-a-text" />
            <span aria-hidden className="-ml-2 t-caption text-a-text-2">– {clock(lesson.chapters[i + 1]?.at ?? duration)}</span>
            <input value={c.title} aria-label="Chapter title" onFocus={() => setT(c.at)} onChange={(e) => update(i, { title: e.target.value })} className="min-w-[4ch] max-w-full bg-transparent t-body-m text-a-text outline-none [field-sizing:content] focus-visible:ring-1 focus-visible:ring-[var(--admin-color-border-focus)]" />
            {c.ai && <Tag>AI</Tag>}
            <span aria-hidden className="min-w-0 flex-1" />
            <DropdownMenu>
              <DropdownMenuTrigger render={<AdminButton hierarchy="ghost" size="sm" iconOnly aria-label={`More for ${c.title}`} />}>
                <MoreHorizontal />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem variant="destructive" onClick={() => remove(i)}>
                  <Trash2 /> Delete chapter
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </li>
        ))}
        {lesson.chapters.length === 0 && <li><EmptyState compact title="No chapters yet. Add one at the current time, or let AI suggest them from the transcript." /></li>}
      </ul>
    </div>
  )
}
