"use client"

import { useState } from "react"
import { ArrowLeft, ChevronDown, ChevronLeft, ChevronRight, ExternalLink } from "@/components/icons"
import { allLessons, type Course, type Lesson } from "@/lib/data/learning"
import { cn } from "@/lib/utils"
import { AdminButton, AdminFilter, AdminUnderlineTabs, Panel } from "../ui"
import { MARK_TONE, VISIBILITY_LABEL, lessonMark, moduleOf, visibilityOf, type Upload, type Visibility } from "./course-parts"
import { ChaptersTab } from "./chapters-tab"
import { FilesTab } from "./files-tab"
import { LessonTab } from "./lesson-tab"
import { useRenameUndo } from "./use-rename-undo"
import { QuizTab } from "./quiz-tab"
import { TabPanel } from "@/components/admin/ui"

type Tab = "lesson" | "chapters" | "quiz" | "files"
/** Content · 05 Lesson, 05c Chapters, 05d Quiz (and Files): one lesson beside the course outline. */
export function LessonPage({ course, lesson, upload, saved, onChange, onUpdate, onPick, onBack, onSelect, onPreview, openThumbnail }: { openThumbnail?: boolean; course: Course; lesson: Lesson; upload?: Upload; saved: boolean; onChange: (p: Partial<Lesson>) => void; onUpdate: (change: (l: Lesson) => Partial<Lesson>) => void; onPick: (file: File) => void; onBack: () => void; onSelect: (id: string) => void; onPreview: () => void }) {
  const [tab, setTab] = useState<Tab>("lesson")
  // On a phone the outline starts closed (it would push the lesson far down); from lg up it is always open.
  const [outline, setOutline] = useState(false)
  const [t, setT] = useState(0)
  const lessons = allLessons(course)
  const at = lessons.findIndex((l) => l.id === lesson.id)
  const mod = moduleOf(course, lesson.id)
  const rename = useRenameUndo(lesson.title, (title) => onChange({ title }))
  const vis = visibilityOf(lesson)
  const setVis = (v: Visibility) =>
    onChange(v === "hidden" ? { status: "draft", freePreview: false } : v === "scheduled" ? { status: "scheduled", unlockAt: lesson.unlockAt ?? "Thu 13 Nov", freePreview: false } : { status: "published", freePreview: v === "free" })

  return (
    <div data-tour="lesson" className="flex flex-col gap-4">
      <header className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <AdminButton hierarchy="secondary" size="xl" iconOnly aria-label="Back to the course" onClick={onBack}>
          <ArrowLeft />
        </AdminButton>
        <div className="flex min-w-0 flex-[1_1_14rem] flex-col gap-1">
          <h1 className="sr-only">{lesson.title}</h1>
          <input value={lesson.title} onChange={(e) => onChange({ title: e.target.value })} {...rename} aria-label="Lesson title" className="-mx-2 block w-[calc(100%+1rem)] truncate rounded-a-sm bg-transparent px-2 t-heading-xl text-a-text outline-none transition-colors duration-300 hover:bg-a-hover focus-visible:bg-a-field" />
          <p className="t-body-m text-a-text-2">
            {course.title} · Module {course.modules.indexOf(mod!) + 1} · Lesson {mod ? mod.lessons.indexOf(lesson) + 1 : at + 1}
          </p>
        </div>
        <span className="t-caption text-a-text-3">{saved ? "Saved" : ""}</span>
        <span data-tour="lesson-visibility" data-state={vis === "hidden" ? "hidden" : "visible"} className="rounded-a-md">
        <AdminFilter
          label="Visibility"
          value={vis}
          onValueChange={(v) => setVis(v as Visibility)}
          options={(Object.keys(VISIBILITY_LABEL) as Visibility[]).map((v) => ({ value: v, label: VISIBILITY_LABEL[v] }))}
        />
        </span>
        <AdminButton hierarchy="secondary" onClick={onPreview}>
          Preview as student <ExternalLink />
        </AdminButton>
      </header>

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[260px_minmax(0,1fr)]">
        <Panel className="gap-1 px-3 py-3.5">
          <div className="flex items-center justify-between px-1.5">
            <h2 className="min-w-0 flex-1 t-body-m-medium text-a-text">
              <button type="button" aria-expanded={outline} aria-controls="lesson-outline" onClick={() => setOutline((o) => !o)} className="-mx-1.5 flex w-[calc(100%+0.75rem)] items-center gap-1.5 rounded-a-sm px-1.5 py-1 text-left outline-none focus-visible:ring-2 focus-visible:ring-a-border-focus max-lg:hover:bg-a-hover lg:pointer-events-none">
                Course outline
                <ChevronDown aria-hidden className={cn("size-4 text-a-text-3 transition-transform duration-300 motion-reduce:transition-none lg:hidden", !outline && "-rotate-90")} />
              </button>
            </h2>
            <span className="flex gap-1">
              <AdminButton hierarchy="ghost" size="md" iconOnly aria-label="Previous lesson" disabled={at <= 0} onClick={() => onSelect(lessons[at - 1].id)}>
                <ChevronLeft />
              </AdminButton>
              <AdminButton hierarchy="ghost" size="md" iconOnly aria-label="Next lesson" disabled={at >= lessons.length - 1} onClick={() => onSelect(lessons[at + 1].id)}>
                <ChevronRight />
              </AdminButton>
            </span>
          </div>
          <nav id="lesson-outline" aria-label="Course outline" className={cn("flex-col gap-1 lg:flex", outline ? "flex" : "max-lg:hidden")}>
            {course.modules.map((m, mi) => (
              <div key={m.id} className="flex flex-col gap-1">
                <span className="px-2.5 pt-2.5 pb-1 t-micro text-a-text-3">
                  {mi + 1} · {m.title}
                </span>
                {m.lessons.map((l) => {
                  const mark = lessonMark(l, l.id === lesson.id ? upload : undefined)
                  return (
                    <button key={l.id} type="button" aria-current={l.id === lesson.id ? "page" : undefined} onClick={() => onSelect(l.id)}
                      className={cn("flex h-[34px] items-center gap-2 rounded-a-sm px-2.5 text-left t-body-m outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-a-border-focus", l.id === lesson.id ? "bg-a-selected text-a-text" : "text-a-text-2 hover:bg-a-hover hover:text-a-text")}>
                      <span className="min-w-0 flex-1 truncate">{l.title}</span>
                      {mark && <span className={cn("shrink-0 t-micro", MARK_TONE[mark.tone])}>{mark.text}</span>}
                    </button>
                  )
                })}
              </div>
            ))}
          </nav>
        </Panel>

        <div className="flex min-w-0 flex-col gap-4">
          <AdminUnderlineTabs
            label="Lesson sections"
            value={tab}
            onChange={setTab}
            tabs={[
              { id: "lesson", label: "Lesson" },
              { id: "chapters", label: "Chapters", count: lesson.chapters.length },
              { id: "quiz", label: "Quiz", count: lesson.quiz?.questions.length },
              { id: "files", label: "Files", count: lesson.downloads.length },
            ]}
          />
          <TabPanel value={tab} order={["lesson", "chapters", "quiz", "files"]}>
          {tab === "lesson" && <LessonTab course={course} lesson={lesson} upload={upload} t={t} openThumbnail={openThumbnail} onChange={onChange} onPick={onPick} next={lessons[at + 1] ? { title: lessons[at + 1].title, onPlay: () => onSelect(lessons[at + 1].id) } : undefined} />}
          {tab === "chapters" && <ChaptersTab course={course} lesson={lesson} t={t} setT={setT} onChange={onChange} onUpdate={onUpdate} />}
          {tab === "quiz" && <QuizTab lesson={lesson} onChange={onChange} onUpdate={onUpdate} />}
          {tab === "files" && <FilesTab lesson={lesson} onChange={onChange} onUpdate={onUpdate} />}
          </TabPanel>
        </div>
      </div>
    </div>
  )
}
