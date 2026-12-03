"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { ArrowLeft, ExternalLink, Minus, Plus, Settings } from "@/components/icons"
import { toast } from "@/lib/toast"
import { useCoach } from "@/components/coach/coach-provider"
import { STATUS_LABEL, allLessons, saveCatalog, uid, useCatalog, type Course, type Lesson, type Status } from "@/lib/data/learning"
import { videoFrames } from "@/lib/video-frames"
import { cn } from "@/lib/utils"
import { isOfferOnly, useTiers } from "@/lib/data/access"
import { NOW } from "@/lib/data/schedule"
import { AdminButton, AdminProgress, Tag } from "../ui"
import { Curriculum } from "./curriculum"
import { CourseCover, PHASE_LABEL, copyOfCourse, dayOf, fmtLength, minutesOf, restoreCourse, uploadQueue, videoProblem, type Upload } from "./course-parts"
import { updateUploads, useCourseUploads } from "./upload-store"
import { CourseSettingsDrawer } from "./course-settings"
import { LessonPage } from "./lesson-page"
import { PublishReview } from "./publish-review"
import { StudentPreview } from "./student-preview"

type View = { k: "outline" } | { k: "lesson"; id: string; thumbnail?: boolean } | { k: "preview"; id: string }
const AI_CHAPTERS = ["Intro", "The idea", "On the chart", "Common mistakes", "Recap"]
const tone = (s: Status) => (s === "published" ? "success" : s === "scheduled" ? "warning" : "neutral")

/** Course builder, as the Figma "Content" flow: curriculum (04), lesson (05, 05b to 05h), settings (06, 06b to 06e), publish review (07), preview (08, 08b hidden lesson). */
export function CourseBuilder({ courseId }: { courseId: string }) {
  const { coach, base } = useCoach()
  const allTiers = useTiers(coach)
  const router = useRouter()
  const catalog = useCatalog(coach)
  const course = catalog.courses.find((c) => c.id === courseId)
  const [view, setView] = useState<View>({ k: "outline" })
  const [settings, setSettings] = useState<false | "settings" | "cover">(false)
  // `?sample=lesson` (see ContentBoard) lands on the sample course's first lesson; `?sample=course` stays on the course page.
  const search = useSearchParams()
  const sampleLesson = search.get("sample") === "lesson"
  // "Edit cover" in the Content list lands here with `?cover=1`: the settings drawer opens on its Cover page.
  const wantsCover = search.get("cover") === "1"
  const openedCover = useRef(false)
  useEffect(() => {
    if (wantsCover && course && !openedCover.current) {
      openedCover.current = true
      setSettings("cover")
      router.replace(`${base}/content/${course.id}`)
    }
  }, [wantsCover, course, router, base])
  const openedSample = useRef(false)
  useEffect(() => {
    const first = course?.modules[0]?.lessons[0]
    if (sampleLesson && first && !openedSample.current) {
      openedSample.current = true
      setView({ k: "lesson", id: first.id })
    }
  }, [sampleLesson, course])
  const [saved, setSaved] = useState(true)
  const [publishing, setPublishing] = useState(false)
  // Uploads live in a store, not in this screen: they keep going, and show on the Content board, when the coach leaves.
  const uploads = useCourseUploads(courseId)
  const setUploads = useCallback((fn: (u: Upload[]) => Upload[]) => updateUploads(courseId, fn), [courseId])
  const [tray, setTray] = useState(true)

  /** Saves the change; false when the browser had no room for it (the prototype keeps pictures in the browser). */
  const edit = useCallback((fn: (c: Course) => Course) => {
    const ok = saveCatalog(coach, (cat) => ({ ...cat, courses: cat.courses.map((x) => (x.id === courseId ? { ...fn(x), edited: "just now" } : x)) }))
    setSaved(ok)
    return ok
  }, [coach, courseId])
  const editLesson = useCallback((id: string, patch: Partial<Lesson>) => edit((c) => ({ ...c, modules: c.modules.map((m) => ({ ...m, lessons: m.lessons.map((l) => (l.id === id ? { ...l, ...patch } : l)) })) })), [edit])
  /** A change worked out from the lesson as it is now (an Undo pressed after other edits keeps them). */
  const updateLesson = useCallback((id: string, change: (l: Lesson) => Partial<Lesson>) => void edit((c) => ({ ...c, modules: c.modules.map((m) => ({ ...m, lessons: m.lessons.map((l) => (l.id === id ? { ...l, ...change(l) } : l)) })) })), [edit])
  const patchUpload = (id: string, patch: Partial<Upload>) => setUploads((u) => u.map((x) => (x.id === id ? { ...x, ...patch } : x)))
  const later = (fn: () => void, ms: number) => void setTimeout(fn, ms)

  /** A video going up: progress, then the transcript and AI chapters. The same bar shows in the tray and on the lesson. */
  const startUpload = async (lessonId: string, file: File) => {
    const problem = videoProblem(file)
    if (problem) return void toast.error(problem)
    const lesson = course && allLessons(course).find((l) => l.id === lessonId)
    let minutes = lesson?.minutes || 16
    let thumb: string | undefined
    try {
      const { frames, seconds } = await videoFrames(file)
      minutes = Math.max(1, Math.round(seconds / 60))
      thumb = lesson?.thumbnail ? undefined : frames[Math.floor(frames.length / 2)]
    } catch {
      // A video this browser can't read is still uploaded; it just has no frames to pick from.
    }
    const id = uid("u")
    setUploads((u) => [...u.filter((x) => x.lessonId !== lessonId), { id, lessonId, title: lesson?.title ?? file.name, phase: "uploading", pct: 0, file }])
    setTray(true)
    const tick = (pct: number) => {
      if (typeof navigator !== "undefined" && !navigator.onLine) return patchUpload(id, { phase: "failed", pct })
      if (pct < 100) { patchUpload(id, { pct }); return later(() => tick(Math.min(100, pct + 9)), 180) }
      patchUpload(id, { pct: 100, phase: "transcribing" })
      editLesson(lessonId, { video: file.name, minutes, ...(thumb ? { thumbnail: thumb } : {}) })
      later(() => {
        patchUpload(id, { phase: "chapters" })
        later(() => {
          patchUpload(id, { phase: "ready" })
          edit((c) => ({ ...c, modules: c.modules.map((m) => ({ ...m, lessons: m.lessons.map((l) => (l.id === lessonId && !l.chapters.length ? { ...l, chapters: AI_CHAPTERS.map((title, i) => ({ at: Math.round(((minutes * 60) / AI_CHAPTERS.length) * i), title, ai: true })) } : l)) })) }))
          toast.success("Video ready. AI added chapters and a transcript.")
        }, 1000)
      }, 1200)
    }
    tick(0)
  }

  // Videos picked in New course start going up as soon as the builder opens.
  const queued = course ? uploadQueue.get(course.id) : undefined
  useEffect(() => {
    if (!queued) return
    uploadQueue.delete(courseId)
    queued.forEach((q) => void startUpload(q.lessonId, q.file))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queued, courseId])

  if (!course) {
    return (
      <div className="grid place-items-center gap-3 py-24 text-center">
        <p className="t-heading-m text-a-text">This course no longer exists</p>
        <AdminButton hierarchy="secondary" nativeButton={false} render={<Link href={`${base}/content`} />}>Back to Content</AdminButton>
      </div>
    )
  }

  const lessons = allLessons(course)
  const current = view.k === "outline" ? undefined : lessons.find((l) => l.id === view.id)
  const first = lessons.find((l) => l.status === "published") ?? lessons[0]
  const tiers = course.tiers.length ? allTiers.filter((t) => course.tiers.includes(t.id) && !isOfferOnly(t)).map((t) => t.name).join(", ") || "No tier yet" : allTiers.length ? "All tiers" : "No tier yet"
  const publishNow = (o: { when: "now" | "later"; date: string; at: string; channels: string[] }) => {
    edit((c) => ({ ...c, status: o.when === "later" ? "scheduled" : "published", ...(o.when === "now" ? { publishedOn: dayOf(NOW) } : {}), scheduledFor: o.when === "later" ? o.date : c.scheduledFor, scheduledAt: o.when === "later" ? o.at : c.scheduledAt }))
    toast.success(o.when === "later" ? `Scheduled for ${o.date} at ${o.at.slice(11, 16)}.` : `Published.${o.channels.length ? ` Students are told ${o.channels.join(", ").replace("app", "on the platform").replace("email", "by e-mail").replace("discord", "in Discord")}.` : ""}`)
  }

  const header = (
    <header className="flex flex-wrap items-center gap-x-4 gap-y-3">
      <AdminButton hierarchy="secondary" size="xl" iconOnly aria-label="Back to Content" nativeButton={false} render={<Link href={`${base}/content`} />}><ArrowLeft /></AdminButton>
      <CourseCover course={course} format="mini" className="h-10 w-16 shrink-0 rounded-a-sm border border-a-border" />
      <div className="flex min-w-[12rem] flex-1 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h1 className="t-heading-xl min-w-0 truncate text-a-text">{course.title}</h1>
          <Tag tone={tone(course.status)}>{course.status === "scheduled" && course.scheduledFor ? `Scheduled · ${course.scheduledFor}` : STATUS_LABEL[course.status]}</Tag>
        </div>
        <p className="t-body-m text-a-text-2">{course.modules.length} {course.modules.length === 1 ? "module" : "modules"} · {lessons.length} {lessons.length === 1 ? "lesson" : "lessons"}{minutesOf(course) > 0 ? ` · ${fmtLength(minutesOf(course))}` : ""} · {course.soldSeparately ? "Sold on its own" : tiers}</p>
      </div>
      <span className="t-caption text-a-text-3">{saved ? "All changes saved" : ""}</span>
      <AdminButton hierarchy="secondary" onClick={() => setSettings("settings")}>Settings <Settings /></AdminButton>
      <AdminButton hierarchy="secondary" disabled={!first} onClick={() => first && setView({ k: "preview", id: first.id })}>Preview as student <ExternalLink /></AdminButton>
      {course.status !== "published" && <AdminButton onClick={() => setPublishing(true)}>Publish</AdminButton>}
    </header>
  )

  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-4">
      {view.k === "outline" && (
        <>
          {header}
          <Curriculum course={course} edit={edit} uploads={uploads} onOpen={(id) => setView({ k: "lesson", id })} onEditThumbnail={(id) => setView({ k: "lesson", id, thumbnail: true })} onUpload={startUpload} onReview={() => setPublishing(true)} />
        </>
      )}
      {view.k === "lesson" && current && (
        <LessonPage key={`${current.id}${view.k === "lesson" && view.thumbnail ? ":thumbnail" : ""}`} openThumbnail={view.k === "lesson" && view.thumbnail} course={course} lesson={current} upload={uploads.find((u) => u.lessonId === current.id)} saved={saved} onChange={(p) => editLesson(current.id, p)} onUpdate={(fn) => updateLesson(current.id, fn)} onPick={(f) => startUpload(current.id, f)} onBack={() => setView({ k: "outline" })} onSelect={(id) => setView({ k: "lesson", id })} onPreview={() => setView({ k: "preview", id: current.id })} />
      )}
      {view.k === "preview" && current && (
        <StudentPreview course={course} lesson={current} onSelect={(id) => setView({ k: "preview", id })} onEdit={() => setView({ k: "lesson", id: current.id })} onExit={() => setView({ k: "outline" })} />
      )}
      {view.k !== "outline" && !current && <p className="t-body-m text-a-text-2">That lesson no longer exists.</p>}

      <CourseSettingsDrawer
        course={course}
        open={settings !== false}
        view={settings === "cover" ? "cover" : "settings"}
        onView={setSettings}
        onOpenChange={(o) => setSettings(o ? "settings" : false)}
        edit={edit}
        onPublish={() => (setSettings(false), setPublishing(true))}
        onReviewAccess={() => (setSettings(false), setPublishing(true))}
        onDuplicate={() => {
          const copy = copyOfCourse(course)
          saveCatalog(coach, (cat) => ({ ...cat, courses: [...cat.courses, copy] }))
          setSettings(false)
          toast("Duplicated as a draft.", { action: { label: "Open", onClick: () => router.push(`${base}/content/${copy.id}`) } })
        }}
        onDelete={() => {
          const at = catalog.courses.findIndex((c) => c.id === course.id)
          saveCatalog(coach, (cat) => ({ ...cat, courses: cat.courses.filter((c) => c.id !== course.id) }))
          toast(`${course.title} deleted.`, { action: { label: "Undo", onClick: () => restoreCourse(coach, course, at) } })
          router.push(`${base}/content`)
        }}
      />
      <PublishReview course={course} uploads={uploads} open={publishing} onOpenChange={setPublishing} onOpenUploads={() => (setTray(true), setView({ k: "outline" }))} onOpenLesson={(id) => setView({ k: "lesson", id })} onEditCover={() => setSettings("cover")} onPublish={publishNow} onSaveDraft={() => (edit((c) => ({ ...c, status: "draft" })), toast("Saved as a draft."))} />
      <UploadTray course={course.title} onRetry={(u) => u.file && void startUpload(u.lessonId, u.file)} uploads={uploads} open={tray} setOpen={setTray} onClear={() => setUploads((u) => u.filter((x) => x.phase !== "ready"))} />
    </div>
  )
}

/** The uploads bar (Figma 529:7414, 340 px, bottom right): what is going up, grouped by course, the failed ones first. */
function UploadTray({ uploads, open, setOpen, onClear, course, onRetry }: { uploads: Upload[]; open: boolean; setOpen: (o: boolean) => void; onClear: () => void; course: string; onRetry: (u: Upload) => void }) {
  if (!uploads.length) return null
  const ready = uploads.filter((u) => u.phase === "ready").length
  const left = uploads.reduce((n, u) => n + (u.phase === "ready" || u.phase === "failed" ? 0 : (100 - u.pct) / 100 + (u.phase === "uploading" ? 0.2 : 0)), 0)
  // Failed first (it needs you), what is still going up next, what is done last.
  const rank = (u: Upload) => (u.phase === "failed" ? 0 : u.phase === "ready" ? 2 : 1)
  const sorted = [...uploads].sort((a, b) => rank(a) - rank(b))
  return (
    <aside aria-label="Uploads" className="fixed right-6 bottom-16 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2 motion-safe:duration-200 motion-safe:ease-out z-40 w-[340px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-a-lg border border-a-border-strong bg-a-raised shadow-a-popover">
      <div className="flex items-center gap-2 px-3.5 py-3">
        <div className="grid min-w-0 flex-1 gap-0.5">
          <span className="t-body-m text-a-text">{ready} of {uploads.length} ready</span>
          <span className="t-caption text-a-text-2">{ready === uploads.length ? "All done" : left > 0 ? `about ${Math.max(1, Math.round(left))} min left` : uploads.some((u) => u.phase === "failed") ? "Needs your attention" : "Almost done"}</span>
        </div>
        {ready > 0 && ready === uploads.length && <AdminButton hierarchy="ghost" size="md" onClick={onClear}>Clear</AdminButton>}
        <AdminButton hierarchy="ghost" size="sm" iconOnly aria-label={open ? "Minimise uploads" : "Show uploads"} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <Minus /> : <Plus />}</AdminButton>
      </div>
      {open && (
        <div className="max-h-80 overflow-y-auto border-t border-a-selected">
          <p className="px-3.5 pt-2.5 t-mono-label text-a-text-3">{course}</p>
          <ul>
            {sorted.map((u) => (
              <li key={u.id} className="grid gap-1.5 px-3.5 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="min-w-0 flex-1 truncate t-caption text-a-text">{u.title}</span>
                  <span className={cn("t-micro shrink-0", u.phase === "failed" ? "text-a-danger" : u.phase === "ready" ? "text-a-success" : "text-a-text-2")}>{u.phase === "uploading" ? `Uploading ${u.pct}%` : u.phase === "failed" ? `Failed at ${u.pct}%` : PHASE_LABEL[u.phase]}</span>
                  {u.phase === "failed" && u.file && <AdminButton hierarchy="ghost" size="md" onClick={() => onRetry(u)}>Retry</AdminButton>}
                </div>
                {u.phase !== "ready" && <AdminProgress
                    label={u.title}
                    tone={u.phase === "failed" ? "danger" : "default"}
                    // Figma Content 04: amber while it goes up, olive while it is processed, red when it failed.
                    className={u.phase === "uploading" ? "[&>span]:!bg-[var(--admin-component-progress-item-bar-fill)]" : u.phase === "failed" ? undefined : "[&>span]:!bg-[var(--admin-component-progress-item-bar-mid)]"}
                    value={u.phase === "uploading" || u.phase === "failed" ? u.pct : 100}
                  />}
              </li>
            ))}
          </ul>
        </div>
      )}
    </aside>
  )
}
