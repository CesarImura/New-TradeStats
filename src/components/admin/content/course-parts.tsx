"use client"

import { tintOf } from "./thumbs"
import { CourseArt, LessonArt } from "@/components/art/course-art"
import { AdminVideoPlayer } from "../ui/video-player"
import type { Coach } from "@/lib/data/coaches"
import { fmtTime, saveCatalog, uid, type Course, type Lesson, type Module } from "@/lib/data/learning"
import { cn } from "@/lib/utils"

/** One video going up. Lives in the builder, so the tray and the lesson page show the same progress. */
export type Upload = { id: string; lessonId: string; title: string; phase: "uploading" | "transcribing" | "chapters" | "ready" | "failed"; pct: number; file?: File }

/** Videos picked in New course, waiting for the builder to start uploading them (files cannot travel in a URL). */
export const uploadQueue = new Map<string, { lessonId: string; file: File }[]>()

export const PHASE_LABEL: Record<Upload["phase"], string> = { uploading: "Uploading", transcribing: "Transcribing", chapters: "Adding chapters", ready: "Ready", failed: "Failed" }

/** The largest video the simulated upload takes. */
const MAX_VIDEO_GB = 4
export const tooBig = (f: File) => f.size > MAX_VIDEO_GB * 1024 ** 3
/** Why a file cannot go up as a lesson video; empty when it can. */
export const videoProblem = (f: File) => (!f.type.startsWith("video/") ? "This file isn't a video. Use an MP4, MOV or WebM." : tooBig(f) ? `This video is too large. The limit is ${MAX_VIDEO_GB} GB.` : "")

/** A copy of a course, from the list or the builder: new ids all the way down (so progress is not shared), everything back to draft. */
export const copyOfCourse = (course: Course): Course => ({
  ...structuredClone(course),
  id: uid("c"),
  title: `${course.title} (copy)`,
  status: "draft",
  publishedOn: undefined,
  scheduledFor: undefined,
  scheduledAt: undefined,
  edited: "just now",
  modules: course.modules.map((m) => ({ ...structuredClone(m), id: uid("m"), lessons: m.lessons.map((l) => ({ ...structuredClone(l), id: uid("l"), status: "draft" as const })) })),
})
/** Undo of a deleted course: it goes back to its place, and what changed since stays. */
export const restoreCourse = (coach: Coach, course: Course, at: number) =>
  saveCatalog(coach, (cat) => (cat.courses.some((c) => c.id === course.id) ? cat : { ...cat, courses: [...cat.courses.slice(0, at), course, ...cat.courses.slice(at)] }))

export const minutesOf = (c: Course) => c.modules.flatMap((m) => m.lessons).reduce((n, l) => n + l.minutes, 0)
export const fmtLength = (min: number) => (min >= 60 ? `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, "0")} min` : `${min} min`)
export const clock = (s: number) => fmtTime(s).replace(/^(\d):/, "0$1:")

export type Visibility = "visible" | "free" | "hidden" | "scheduled"
export const visibilityOf = (l: Lesson): Visibility => (l.status === "draft" || l.status === "archived" ? "hidden" : l.status === "scheduled" ? "scheduled" : l.freePreview ? "free" : "visible")
export const VISIBILITY_LABEL: Record<Visibility, string> = { visible: "Visible", free: "Free preview", hidden: "Hidden", scheduled: "Scheduled" }

/** The small label beside a lesson in the outline: only what is out of the ordinary. */
export function lessonMark(l: Lesson, up?: Upload): { text: string; tone: "danger" | "warning" | "muted" | "accent" } | null {
  if (up?.phase === "failed") return { text: "Failed", tone: "danger" }
  if (up && up.phase !== "ready") return { text: up.phase === "uploading" ? `${up.pct}%` : PHASE_LABEL[up.phase], tone: "accent" }
  if (visibilityOf(l) === "hidden") return { text: "Hidden", tone: "muted" }
  if (l.status === "scheduled") return { text: l.unlockAt ?? "Scheduled", tone: "muted" }
  if (l.freePreview) return { text: "Free preview", tone: "muted" }
  if (!l.video) return { text: "No video", tone: "warning" }
  return null
}
export const MARK_TONE = { danger: "text-a-danger", warning: "text-a-warning", muted: "text-a-text-3", accent: "text-a-text-accent" } as const

/** A quiet tint of the course colour, for the video player's background (the thumbnails use the generated art). */
const quiet = (color: number, state: "ok" | "failed" | "muted" = "ok") => {
  const c = state === "failed" ? "#e11d48" : state === "muted" ? "#9ca3af" : tintOf(color)
  return `linear-gradient(135deg, color-mix(in oklab, ${c} ${state === "muted" ? 12 : 17}%, #0d0d0d), color-mix(in oklab, ${c} ${state === "muted" ? 3 : 4}%, #111111))`
}

/** A course's cover in the admin lists, in the format the list needs (the Content card, the table's 56 px, the builder's header, the settings): its own picture, else the generated cover (the admin is always dark). */
export function CourseCover({ course, format = "card", className, children }: { course: Course; format?: "card" | "wide" | "mini"; className?: string; children?: React.ReactNode }) {
  return (
    <CourseArt course={course} format={format} tone="dark" className={className}>
      {children}
    </CourseArt>
  )
}

/** A lesson's picture, or the generated thumbnail of the course colour (muted when it has no video, rose when its upload failed), with the length in mono on the corner. */
export function LessonThumb({ lesson, course, className, showTime = true, upload, number, title = true }: { lesson: Lesson; course: Course; className?: string; showTime?: boolean; upload?: Upload; number?: number; title?: boolean }) {
  const state = upload?.phase === "failed" ? "failed" : visibilityOf(lesson) === "hidden" || !lesson.video ? "muted" : "ok"
  return (
    <LessonArt lesson={lesson} course={state === "failed" ? { ...course, color: 4 } : course} text={number ? { eyebrow: `LESSON ${String(number).padStart(2, "0")}`, ...(title ? { title: lesson.title } : {}) } : undefined} tone="dark" className={cn("rounded-a-md border border-a-border", state === "muted" && !lesson.thumbnail && "[&>.course-art]:opacity-55 [&>.course-art]:saturate-50", className)}>
      {showTime && lesson.minutes > 0 && <span className="absolute right-2 bottom-2 rounded-a-xs bg-a-scrim px-1.5 py-0.5 t-mono-data text-a-text-2">{String(lesson.minutes).padStart(2, "0")}:00</span>}
    </LessonArt>
  )
}

/** The lesson's video area: the shared Admin video player with the lesson's length, picture, chapters and course tint. It remembers where the viewer stopped and can offer the next lesson. */
export function PlayerFrame({ lesson, course, className, children, controls = true, t = 0, next, number }: { lesson: Lesson; course: Course; className?: string; children?: React.ReactNode; controls?: boolean; t?: number; next?: { title: string; onPlay: () => void }; number?: number }) {
  const n = number ?? (course.modules.find((m) => m.lessons.some((l) => l.id === lesson.id))?.lessons.findIndex((l) => l.id === lesson.id) ?? -1) + 1
  return (
    <AdminVideoPlayer
      seconds={Math.max(60, lesson.minutes * 60)}
      startAt={t}
      resetKey={lesson.id}
      resumeKey={controls ? `lesson:${lesson.id}` : undefined}
      art={<LessonArt lesson={lesson} course={course} tone="dark" play={false} text={{ eyebrow: n > 0 ? `LESSON ${String(n).padStart(2, "0")}` : undefined, title: lesson.title }} className="absolute inset-0" />}
      background={quiet(course.color)}
      controls={controls}
      chapters={lesson.chapters}
      next={next}
      className={className}
    >
      {children}
    </AdminVideoPlayer>
  )
}

export const moduleOf = (c: Course, lessonId: string): Module | undefined => c.modules.find((m) => m.lessons.some((l) => l.id === lessonId))

/** A date and time as the coach reads it: "Thu 27 Nov" and "Thu 27 Nov at 09:00". `iso` is local ("2025-11-27T09:00"). */
export const dayLabel = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }).replace(",", "")
/** "12 Nov": the day on its own, for "since 12 Nov". */
export const dayOf = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short" })
export const whenLabel = (iso: string) => `${dayLabel(iso)} at ${iso.slice(11, 16)}`
/** Local "YYYY-MM-DDTHH:MM" for a Date (what date and time inputs speak). */
export const localIso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}T${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`
