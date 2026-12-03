"use client"

import type { ArtFormat, Focus, Pic } from "@/lib/data/art"
import { focusOf, picFor } from "@/lib/data/art"
import type { Course, Lesson } from "@/lib/data/learning"
import { cn } from "@/lib/utils"
import { GeneratedArt, seedOf, type ArtText, type Tone } from "./generated-art"

/**
 * The one way every screen draws a picture of a course, a lesson or a file: the coach's own picture for the format (else
 * the master, cropped around its focal point), else the generated cover in the item's series colour. It fills the box its
 * class gives it (size, aspect, radius); `children` sit on top (a badge, a lock). Figma Admin / Cover and Admin / Lesson thumb.
 */
function Frame({ pic, className, children, generated }: { pic?: Pic; className?: string; children?: React.ReactNode; generated: React.ReactNode }) {
  return (
    <div className={cn("relative overflow-hidden", className)}>
      {pic ? (
        pic.fit === "fit" ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element -- an uploaded data URL */}
            <img src={pic.src} alt="" loading="lazy" decoding="async" aria-hidden className="absolute inset-0 size-full scale-125 object-cover opacity-70 blur-xl" />
            {/* eslint-disable-next-line @next/next/no-img-element -- an uploaded data URL */}
            <img src={pic.src} alt="" loading="lazy" decoding="async" className="absolute inset-0 size-full object-contain" />
          </>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element -- an uploaded data URL
          <img src={pic.src} alt="" loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover" style={{ objectPosition: focusOf(pic) }} />
        )
      ) : (
        generated
      )}
      {children}
    </div>
  )
}

/** A course's cover in one of its formats (card, wide, poster, square, mini). */
export function CourseArt({ course, format = "card", tone = "auto", text, className, children }: { course: Pick<Course, "id" | "color" | "art" | "cover">; format?: Exclude<ArtFormat, "lesson">; tone?: Tone; text?: ArtText; className?: string; children?: React.ReactNode }) {
  return (
    <Frame pic={picFor(course, format)} className={className} generated={<GeneratedArt series={course.color} seed={seedOf(course.id)} format={format} tone={tone} text={text} />}>
      {children}
    </Frame>
  )
}

/** A lesson's thumbnail (16:9): its own picture, else the generated one in the course colour with the lesson number and a play button. */
export function LessonArt({ lesson, course, number, tone = "auto", text, play = true, className, children }: { lesson: Pick<Lesson, "id" | "thumbnail" | "thumbnailFocus" | "thumbnailAt">; course: Pick<Course, "id" | "color">; number?: number; tone?: Tone; text?: ArtText; play?: boolean; className?: string; children?: React.ReactNode }) {
  const pic: Pic | undefined = lesson.thumbnail ? { src: lesson.thumbnail, ...lesson.thumbnailFocus } : undefined
  const words = text ?? (number ? { eyebrow: `LESSON ${String(number).padStart(2, "0")}` } : undefined)
  return (
    <Frame pic={pic} className={className} generated={<GeneratedArt series={course.color} seed={seedOf(lesson.thumbnailAt ? `${lesson.id}@${lesson.thumbnailAt}` : lesson.id)} format="lesson" tone={tone} text={words} play={play} />}>
      {/* The coach's own picture still carries the lesson number and title, as the generated one does. */}
      {pic && (words || play) && <GeneratedArt overlay series={course.color} seed={0} format="lesson" tone={tone} text={words} play={play} />}
      {children}
    </Frame>
  )
}

/** A file's cover (Downloads): its picture, else the generated cover in its colour with the file type on it. */
export function FileArt({ item, format = "card", tone = "auto", className, children }: { item: { id: string; cover?: number; picture?: string; pictureFocus?: Focus; file: { type: string } }; format?: Exclude<ArtFormat, "lesson">; tone?: Tone; className?: string; children?: React.ReactNode }) {
  const pic: Pic | undefined = item.picture ? { src: item.picture, ...item.pictureFocus } : undefined
  return (
    <Frame pic={pic} className={className} generated={<GeneratedArt series={item.cover ?? 0} seed={seedOf(item.id)} format={format} tone={tone} text={format === "mini" ? undefined : { chip: item.file.type }} />}>
      {children}
    </Frame>
  )
}
