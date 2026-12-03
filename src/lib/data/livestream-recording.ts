"use client"

import { useEffect } from "react"
import type { Coach } from "./coaches"
import { saveCatalog, uid, useCatalog, type Lesson } from "./learning"
import { patchLivestream, type Livestream } from "./livestreams"
import { recordingOutcome } from "./livestream-rules"

const MAKING_MS = 3500

/** Saves the recording as a draft lesson in a module (Figma Livestreams 05) and marks the livestream with the course it went into. */
export function saveStreamAsLesson(coach: Coach, s: Livestream, courseId: string, moduleId: string, courseTitle: string, title = s.title, chatReplay = true) {
  const lesson: Lesson = { id: uid("l"), title: title.trim() || s.title, minutes: s.minutes ?? 0, status: "draft", video: `${s.title}.mp4`, chapters: [], downloads: [], chatReplay, streamId: s.id }
  saveCatalog(coach, (c) => ({ ...c, courses: c.courses.map((x) => (x.id === courseId ? { ...x, modules: x.modules.map((m) => (m.id === moduleId ? { ...m, lessons: [...m.lessons, lesson] } : m)) } : x)) }))
  patchLivestream(coach, s.id, { lesson: courseTitle })
}

/**
 * Makes the recordings: a livestream that ended becomes "ready" (or "failed", see recordingOutcome) a few seconds later,
 * wherever the coach is in the admin. When it asked to go into a course, the lesson is made then.
 */
export function useRecordingMaker(coach: Coach, streams: Livestream[]) {
  const catalog = useCatalog(coach)
  const waiting = streams.filter((s) => s.recording === "processing")
  const key = waiting.map((s) => `${s.id}:${s.recTries ?? 0}`).join(",")
  useEffect(() => {
    const timers = waiting.map((s) => {
      const left = Math.max(0, (s.endedAt ?? Date.now()) + MAKING_MS - Date.now())
      return setTimeout(() => {
        const outcome = recordingOutcome(s.title, s.recTries ?? 0)
        patchLivestream(coach, s.id, { recording: outcome, endedAt: undefined })
        const to = s.toCourse
        const course = to && catalog.courses.find((c) => c.id === to.courseId)
        if (outcome === "ready" && to && course && course.modules.some((m) => m.id === to.moduleId) && !s.lesson) saveStreamAsLesson(coach, s, to.courseId, to.moduleId, course.title)
      }, left)
    })
    return () => timers.forEach(clearTimeout)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, coach])
}
