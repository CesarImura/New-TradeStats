"use client"

import { useRef, useState } from "react"
import { ImagePlus, RotateCcw, Trash2 } from "@/components/icons"
import { CourseArt } from "@/components/art/course-art"
import { SERIES_NAMES } from "@/components/art/generated-art"
import { PLACES, PLACE_LABEL, SOFT_WIDTH, focusOf, type CourseArt as Art, type Fit, type Pic, type Place } from "@/lib/data/art"
import { allLessons, type Course } from "@/lib/data/learning"
import { coverFrom } from "@/lib/cover-picture"
import { toast } from "@/lib/toast"
import { cn } from "@/lib/utils"
import { AdminButton, AdminSegmented, Callout, Tag } from "../ui"
import { Swatch } from "../design/fields/swatch"
import { COVER_TINTS } from "./thumbs"

/** What a cover edit keeps, to take it back with Undo. */
type Snapshot = Pick<Course, "art" | "cover" | "color">
export type CoverCourse = Pick<Course, "id" | "color" | "art" | "cover" | "status">

/** The sentence under a picture that is narrower than SOFT_WIDTH. */
export const softNote = (w?: number) => (w && w < SOFT_WIDTH ? `This picture is ${w} px wide. It may look soft on large screens; ${SOFT_WIDTH} px works best.` : undefined)
/** The picture a course shows for its main cover: the master, else the old single `cover`. */
export const masterOf = (c: Pick<Course, "art" | "cover">): Pic | undefined => (c.art?.master?.src ? c.art.master : c.cover ? { src: c.cover } : undefined)
/** True when a course has any picture of the coach's own. */
export const hasPicture = (c: Pick<Course, "art" | "cover">) => !!(masterOf(c) || c.art?.wide?.src || c.art?.poster?.src)

/** One take-your-pick file input that opens from a button and says why a picture was refused. */
function usePicker(onPick: (pic: Pic) => void) {
  const input = useRef<HTMLInputElement>(null)
  const el = (label: string) => (
    <input ref={input} type="file" accept="image/png,image/jpeg,image/webp" aria-label={label} className="sr-only" onChange={(e) => {
      const f = e.target.files?.[0]
      e.target.value = ""
      if (f) void coverFrom(f).then(onPick).catch((err) => toast.error(err instanceof Error ? err.message : "That picture couldn't be used."))
    }} />
  )
  return { open: () => input.current?.click(), el }
}

/** The five series colours of a course (Figma Admin / Swatch), as a radio group. */
export function ColorChoice({ value, onChange, className }: { value: number; onChange: (i: number) => void; className?: string }) {
  return (
    <div role="radiogroup" aria-label="Course colour" className={cn("flex items-center gap-3", className)}
      onKeyDown={(e) => {
        if (!["ArrowRight", "ArrowLeft"].includes(e.key)) return
        e.preventDefault()
        const n = (value + (e.key === "ArrowRight" ? 1 : COVER_TINTS.length - 1)) % COVER_TINTS.length
        onChange(n)
        ;(e.currentTarget.querySelector(`[data-i="${n}"]`) as HTMLElement | null)?.focus()
      }}>
      {COVER_TINTS.map((c, i) => (
        <Swatch key={c} role="radio" data-i={i} aria-checked={value === i} tabIndex={value === i ? 0 : -1} aria-label={SERIES_NAMES[i]} color={c} selected={value === i} onClick={() => onChange(i)} />
      ))}
    </div>
  )
}

/**
 * Content v2 · New course step 1 and the Cover subpage without a picture (Figma Content 02, 02b, 02c, 06c): the cover as it will look, the five colours, and
 * "Use your own picture". With a picture of the coach's own it shows it, how soft it may look, and Change / Remove.
 */
export function CoverLook({ course, title, tagline, lessons = 0, onColor, onPicture, onRemove, compact }: { course: CoverCourse; title?: string; tagline?: string; lessons?: number; onColor: (i: number) => void; onPicture: (pic: Pic) => void; onRemove: () => void; compact?: boolean }) {
  const own = masterOf(course)
  const picker = usePicker(onPicture)
  const note = softNote(own?.w)
  return (
    <div className="grid gap-3">
      <div className={cn("grid gap-4", !compact && "sm:grid-cols-[minmax(0,387px)_minmax(0,1fr)]")}>
        <CourseArt course={course} format="card" tone="dark" text={{ eyebrow: `COURSE · ${lessons} ${lessons === 1 ? "LESSON" : "LESSONS"}`, title: title?.trim() || "Your course", subtitle: tagline?.trim() || undefined }} className="aspect-[387/170] w-full rounded-a-md border border-a-border" />
        <div className="grid content-start gap-3">
          {own ? (
            <>
              <div className="grid gap-1">
                <h4 className="t-body-m-medium text-a-text">Your picture</h4>
                <p className="t-caption text-a-text-2">Cropped to fit each place. Fine-tune it in Course settings once the course exists.</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <AdminButton hierarchy="secondary" size="md" onClick={picker.open}>Change picture <ImagePlus /></AdminButton>
                <AdminButton hierarchy="ghost" size="md" onClick={onRemove}>Remove</AdminButton>
              </div>
            </>
          ) : (
            <>
              <div className="grid gap-2">
                <span id="course-colour-label" className="t-caption text-a-text-2">Color</span>
                <ColorChoice value={course.color} onChange={onColor} />
              </div>
              <p className="t-caption text-a-text-2">Your course gets a cover in this colour. You can add your own picture now or later.</p>
              <AdminButton hierarchy="secondary" size="md" className="w-fit" onClick={picker.open}>Use your own picture <ImagePlus /></AdminButton>
            </>
          )}
        </div>
      </div>
      {note && <Callout tone="warning">{note}</Callout>}
      {picker.el("Your own picture")}
    </div>
  )
}

/** The picture with a dot to say what must stay in the crop. Drag the dot, or focus it and use the arrow keys (Shift: 10%). Saves when you let go. */
function FocalPicture({ pic, onFocus }: { pic: Pic; onFocus: (p: { x: number; y: number }) => void }) {
  const box = useRef<HTMLDivElement>(null)
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null)
  const at = drag ?? { x: pic.x ?? 50, y: pic.y ?? 50 }
  const from = (e: React.PointerEvent) => {
    const r = box.current!.getBoundingClientRect()
    return { x: Math.round(Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100))), y: Math.round(Math.min(100, Math.max(0, ((e.clientY - r.top) / r.height) * 100))) }
  }
  const end = () => {
    if (drag) onFocus(drag)
    setDrag(null)
  }
  return (
    <div ref={box} className="relative aspect-video w-full touch-none overflow-hidden rounded-a-md border border-a-border bg-a-sunk"
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); setDrag(from(e)) }}
      onPointerMove={(e) => drag && setDrag(from(e))}
      onPointerUp={end}
      onPointerCancel={() => setDrag(null)}
      onLostPointerCapture={end}>
      {/* eslint-disable-next-line @next/next/no-img-element -- an uploaded data URL */}
      <img src={pic.src} alt="" draggable={false} className="pointer-events-none absolute inset-0 size-full object-cover" style={{ objectPosition: focusOf({ ...pic, ...at }) }} />
      <button type="button" role="slider" aria-label="Focal point: what stays in the crop" aria-valuetext={`${at.x}% across, ${at.y}% down`} aria-valuenow={at.x} aria-valuemin={0} aria-valuemax={100}
        onKeyDown={(e) => {
          const d = e.shiftKey ? 10 : 2
          const step = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, -d], ArrowDown: [0, d] }[e.key]
          if (!step) return
          e.preventDefault()
          onFocus({ x: Math.min(100, Math.max(0, at.x + step[0])), y: Math.min(100, Math.max(0, at.y + step[1])) })
        }}
        className="absolute size-7 -translate-x-1/2 -translate-y-1/2 cursor-grab rounded-full border-2 border-a-text bg-a-text/15 shadow-[0_0_0_1px_rgb(0_0_0/0.5)] outline-none active:cursor-grabbing focus-visible:ring-2 focus-visible:ring-a-border-focus"
        style={{ left: `${at.x}%`, top: `${at.y}%` }}>
        <span aria-hidden className="absolute top-1/2 left-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-a-text" />
      </button>
    </div>
  )
}

const RATIO: Record<Place, number> = { wide: 16 / 9, poster: 2 / 3 }

/** One place a cover shows (Horizontal or Vertical): where, whether it is automatic, the coach's own, or generated, and how the picture sits in it. */
function PlaceCard({ place, course, patch, pickOwn }: { place: Place; course: CoverCourse; patch: (fn: (a: Art) => Art, message: string) => void; pickOwn: () => void }) {
  const master = masterOf(course)
  const own = course.art?.[place]
  const shown = own ?? master
  const fit: Fit = own?.fit ?? course.art?.fit?.[place] ?? "fill"
  const gap = master?.w && master.h && !own ? Math.max(master.w / master.h / RATIO[place], RATIO[place] / (master.w / master.h)) : 1
  const tag = own ? (own.stale ? "Custom · older picture" : "Custom") : master ? "Auto" : "Generated"
  const setFit = (v: Fit) => patch((a) => (own ? { ...a, [place]: { ...own, fit: v } } : { ...a, fit: { ...a.fit, [place]: v } }), "Cover updated")
  return (
    <div className="grid gap-3 rounded-a-lg border border-a-border p-4">
      <div className="flex items-center gap-4">
        <CourseArt course={course} format={place} tone="dark" className={cn("shrink-0 rounded-a-sm border border-a-border", place === "wide" ? "h-[68px] w-[120px]" : "h-[84px] w-14")} />
        <div className="grid min-w-0 flex-1 gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="t-body-m-medium text-a-text">{PLACE_LABEL[place].label}</h4>
            <Tag tone="neutral">{tag}</Tag>
          </div>
          <p className="t-caption text-a-text-2">{PLACE_LABEL[place].where}</p>
        </div>
        {!shown && null}
        {master && !own && <AdminButton hierarchy="secondary" size="md" onClick={pickOwn}>Add version</AdminButton>}
      </div>
      {shown && (
        <div className="flex flex-wrap items-center gap-2">
          <AdminSegmented label={`${PLACE_LABEL[place].label}: how the picture sits`} value={fit} onChange={setFit} options={[{ value: "fill", label: "Fill" }, { value: "fit", label: "Fit" }]} className="w-24" />
          <span className="flex-1" />
          {own && (
            <>
              <AdminButton hierarchy="secondary" size="md" onClick={pickOwn}>Use a different picture <ImagePlus /></AdminButton>
              <AdminButton hierarchy="ghost" size="md" onClick={() => patch((a) => ({ ...a, [place]: undefined }), "Back to auto")}>Reset to auto <RotateCcw /></AdminButton>
            </>
          )}
        </div>
      )}
      {gap > 2 && fit === "fill" && <p className="t-caption text-a-text-3">This picture is cropped a lot here. Try Fit, or add a version.</p>}
    </div>
  )
}

/**
 * Content v2 · Course settings › Cover (Figma Content 06b to 06e). One main picture feeds every place; where the crop does not work (a picture
 * with text in it) the coach adds a version for that place. Every change says "Cover updated" with Undo, and for a published course that students see it now.
 */
export function CoverPanel({ course, edit }: { course: Course; edit: (fn: (c: Course) => Course) => boolean | void }) {
  const master = masterOf(course)
  const apply = (patch: (c: Course) => Course, message: string) => {
    const before: Snapshot = { art: course.art, cover: course.cover, color: course.color }
    // A change the browser had no room for is not announced: the store already said so.
    if (edit(patch) === false) return
    toast(message, { id: "cover-undo", description: course.status === "published" ? "Students see it now." : undefined, action: { label: "Undo", onClick: () => edit((c) => ({ ...c, ...before })) } })
  }
  const patchArt = (fn: (a: Art) => Art, message: string) => apply((c) => ({ ...c, art: fn(c.art ?? {}) }), message)
  const setMaster = (pic: Pic) =>
    apply((c) => {
      // A version the coach added for a place stays, and says it was made for an older picture.
      const keep = (p?: Pic) => (p?.src ? { ...p, stale: true } : undefined)
      return { ...c, cover: undefined, art: { ...c.art, master: { ...pic, x: 50, y: 50 }, wide: keep(c.art?.wide), poster: keep(c.art?.poster) } }
    }, "Cover updated")
  const main = usePicker(setMaster)
  const forPlace = useRef<Place>("wide")
  const own = usePicker((pic) => patchArt((a) => ({ ...a, [forPlace.current]: { ...pic, fit: a[forPlace.current]?.fit } }), "Cover updated"))
  const ask = (place: Place) => () => ((forPlace.current = place), own.open())
  const note = softNote(master?.w)
  return (
    <div className="grid gap-5">
      {master ? (
        <section className="grid gap-3">
          <div className="grid gap-1">
            <h3 className="t-body-l-medium text-a-text">Main picture</h3>
            <p className="t-caption text-a-text-2">One picture feeds every place. Move the dot to what must stay in the crop.</p>
          </div>
          <FocalPicture pic={master} onFocus={(f) => patchArt((a) => ({ ...a, master: { ...master, ...f } }), "Cover updated")} />
          <div className="flex flex-wrap items-center gap-2">
            <AdminButton hierarchy="secondary" size="md" onClick={main.open}>Change picture <ImagePlus /></AdminButton>
            <AdminButton hierarchy="ghost" size="md" onClick={() => apply((c) => ({ ...c, cover: undefined, art: { ...c.art, master: undefined } }), "Picture removed")}>Remove <Trash2 /></AdminButton>
            {master.w && master.h && <span className="ml-auto t-caption text-a-text-3">{master.w} × {master.h}</span>}
          </div>
          {note && <Callout tone="warning">{note}</Callout>}
        </section>
      ) : (
        <section className="grid gap-3">
          <div className="grid gap-1">
            <h3 className="t-body-l-medium text-a-text">Look</h3>
            <p className="t-caption text-a-text-2">No picture yet. The course shows a generated cover in its colour.</p>
          </div>
          <CoverLook compact course={course} title={course.title} tagline={course.tagline} lessons={allLessons(course).length} onColor={(i) => apply((c) => ({ ...c, color: i }), "Color changed")} onPicture={setMaster} onRemove={() => undefined} />
        </section>
      )}
      <span aria-hidden className="h-px bg-a-selected" />
      <section className="grid gap-3">
        <div className="grid gap-1">
          <h3 className="t-body-l-medium text-a-text">Where it shows</h3>
          <p className="t-caption text-a-text-2">{master ? "Add a version where the crop fails, like a picture with text. Fill crops around the dot; Fit shows the whole picture." : "Both places show the generated cover until you add a picture."}</p>
        </div>
        {PLACES.map((p) => <PlaceCard key={p} place={p} course={course} patch={patchArt} pickOwn={ask(p)} />)}
      </section>
      {main.el("Main picture")}
      {own.el("Picture for this place")}
    </div>
  )
}
