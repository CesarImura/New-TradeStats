"use client"

import { useState } from "react"
import { Check, Lock, Pencil, Play } from "@/components/icons"
import { useCoach } from "@/components/coach/coach-provider"
import { allLessons, studentQuiz, type Course, type Lesson } from "@/lib/data/learning"
import { cn } from "@/lib/utils"
import { AdminButton, AdminProgress, Callout, FileItem, Panel, Tag } from "../ui"
import { PlayerFrame } from "./course-parts"

/** Content · 08 Preview as student: the lesson as a student of a chosen tier sees it, with a bar to go back and edit. */
export function StudentPreview({ course, lesson, onSelect, onEdit, onExit }: { course: Course; lesson: Lesson; onSelect: (id: string) => void; onEdit: () => void; onExit: () => void }) {
  const { coach } = useCoach()
  const [as, setAs] = useState<string>(course.tiers[0] ?? coach.tiers[0]?.id ?? "access")
  const isHidden = (l: Lesson) => l.status === "draft" || l.status === "archived"
  // Students don't get hidden lessons; the one being previewed stays, marked, so the coach can check it before showing it.
  const lessons = allLessons(course).filter((l) => !isHidden(l) || l.id === lesson.id)
  const hasAccess = as === "access" || (as !== "none" && (course.tiers.length === 0 || course.tiers.includes(as)))
  const open = (l: Lesson) => l.status !== "scheduled" && (hasAccess || !!l.freePreview)
  const idx = lessons.findIndex((l) => l.id === lesson.id)
  const done = idx > 0 ? idx : 0
  const gatedBy = (l: Lesson) => {
    const prev = lessons[lessons.indexOf(l) - 1]
    return prev && studentQuiz(prev)?.gate ? prev : undefined
  }
  const options = [{ id: "none", label: "No tier" }, ...coach.tiers.map((t) => ({ id: t.id, label: t.name })), { id: "access", label: "Has access" }]
  const locked = !open(lesson)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2.5 rounded-a-10 border border-a-border bg-a-panel px-3.5 py-2.5">
        <Tag>Preview</Tag>
        <span className="t-body-m text-a-text-2">Viewing as</span>
        <div role="radiogroup" aria-label="Viewing as" className="flex flex-wrap gap-1.5">
          {options.map((o) => (
            <button key={o.id} type="button" role="radio" aria-checked={as === o.id} onClick={() => setAs(o.id)} className={cn("h-9 rounded-a-md border px-3 t-body-m outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-a-border-focus", as === o.id ? "border-[var(--admin-color-control-on)] bg-a-raised text-a-text" : "border-a-border text-a-text-2 hover:bg-a-hover hover:text-a-text")}>
              {o.label}
            </button>
          ))}
        </div>
        <span className="flex-1" />
        <AdminButton hierarchy="secondary" onClick={onEdit}>Edit this lesson <Pencil /></AdminButton>
        <AdminButton hierarchy="ghost" className="hover:bg-transparent" onClick={onExit}>Exit preview</AdminButton>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex min-w-0 flex-col gap-3.5">
          {/* Figma Content 08b: a hidden lesson still shows, with this warning under the Preview bar. */}
          {isHidden(lesson) && <Callout tone="warning">This lesson is hidden. Students don&apos;t see it until you show it.</Callout>}
          <PlayerFrame lesson={lesson} course={course} controls={!locked} next={lessons[idx + 1] && idx >= 0 ? { title: lessons[idx + 1].title, onPlay: () => onSelect(lessons[idx + 1].id) } : undefined} className="aspect-[1.88]">
            {locked && (
              <div className="absolute inset-0 grid place-content-center justify-items-center gap-2 bg-a-page/70 text-center">
                <Lock className="size-5 text-a-text-2" />
                <span className="t-body-l-medium text-a-text">{lesson.status === "scheduled" ? `Opens ${lesson.unlockAt ?? "soon"}` : "Upgrade to watch this lesson"}</span>
              </div>
            )}
          </PlayerFrame>
          <div className="grid gap-3.5">
            <h1 className="t-heading-xl text-a-text">{lesson.title}</h1>
            {lesson.summary && <p className="t-body-l text-a-text-2">{lesson.summary}</p>}
          </div>
          {lesson.downloads.length > 0 && !locked && (
            <Panel className="gap-2.5">
              <h2 className="t-heading-s text-a-text">Files</h2>
              {lesson.downloads.map((d) => <FileItem key={d.name} name={d.name} meta={d.size} />)}
            </Panel>
          )}
        </div>

        <Panel className="gap-1 p-3.5">
          <h2 className="t-heading-s text-a-text">{course.title}</h2>
          <AdminProgress label="Course progress" tone="accent" value={lessons.length ? (done / lessons.length) * 100 : 0} />
          <ul className="mt-0 grid gap-1">
            {lessons.map((l, i) => {
              const gate = gatedBy(l)
              const isOpen = open(l) && !(gate && i > idx)
              return (
                <li key={l.id}>
                  <button type="button" onClick={() => onSelect(l.id)} aria-current={l.id === lesson.id ? "true" : undefined} className={cn("flex h-[34px] w-full items-center gap-2 rounded-a-sm px-2 text-left t-body-m outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-a-border-focus", l.id === lesson.id ? "bg-a-selected text-a-text" : "text-a-text-2 hover:bg-a-hover")}>
                    <span className="min-w-0 truncate">{l.title}</span>
                    {isHidden(l) && <span className="shrink-0 t-micro text-a-text-3">Hidden</span>}
                    {gate && !isOpen && <span className="flex shrink-0 items-center gap-1 t-micro text-a-text-3"><Lock className="size-2.5" aria-hidden /> Pass the quiz to open</span>}
                    <span className="ml-auto grid size-4 shrink-0 place-items-center text-a-text-3">
                      {!isOpen && !gate ? <Lock className="size-3" aria-label="Locked" /> : gate && !isOpen ? null : i < done ? <Check className="size-3.5" aria-label="Done" /> : l.id === lesson.id ? <Play className="size-3" aria-label="Playing" /> : null}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </Panel>
      </div>
    </div>
  )
}
