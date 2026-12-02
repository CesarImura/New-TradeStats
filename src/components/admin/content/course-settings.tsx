"use client"

import { useState } from "react"
import { ArrowLeft } from "@/components/icons"
import { toast } from "@/lib/toast"
import { useCoach } from "@/components/coach/coach-provider"
import { Checkbox } from "@/components/ui/checkbox"
import { isOfferOnly } from "@/lib/data/access"
import { STATUS_LABEL, type Course } from "@/lib/data/learning"
import { AdminButton, AdminDrawer, AdminField, AdminSegmented, Callout, Tag, adminControl } from "../ui"
import { CourseCover, whenLabel } from "./course-parts"
import { CoverPanel } from "./cover-panel"
import { useRenameUndo } from "./use-rename-undo"

/** Content · 06 Course settings: course, access, status and the danger zone. Changes save as you type. */
export function CourseSettingsDrawer({ course, open, view = "settings", onView, onOpenChange, edit, onDuplicate, onDelete, onPublish, onReviewAccess }: { course: Course; open: boolean; view?: "settings" | "cover"; onView?: (v: "settings" | "cover") => void; onOpenChange: (o: boolean) => void; edit: (fn: (c: Course) => Course) => boolean | void; onDuplicate: () => void; onDelete: () => void; onPublish: () => void; onReviewAccess: () => void }) {
  const { coach } = useCoach()
  const set = (patch: Partial<Course>) => edit((c) => ({ ...c, ...patch }))
  const rename = useRenameUndo(course.title, (title) => set({ title }), "A course needs a name.")
  // Who could see the course when the drawer opened, to tell the coach who loses access.
  const [was, setWas] = useState<string[]>(course.tiers)
  const [lastOpen, setLastOpen] = useState(open)
  if (open !== lastOpen) {
    setLastOpen(open)
    if (open) setWas(course.tiers)
  }

  // A tier that exists only inside offers (1:1 VIP) is not picked here: its buyers always keep access to a course that picks tiers.
  const offerIds = coach.tiers.filter(isOfferOnly).map((t) => t.id)
  const pickable = coach.tiers.filter((t) => !isOfferOnly(t))
  const withOffers = (ids: string[]) => [...ids, ...offerIds.filter((id) => !ids.includes(id))]
  const everyone = course.tiers.length === 0
  const members = (ids: string[]) => coach.tiers.filter((t) => (ids.length ? ids.includes(t.id) : true)).reduce((n, t) => n + t.members, 0)
  // Only a published course has students to lose: a draft or scheduled one has nobody yet.
  const lost = course.status !== "published" ? 0 : pickable.filter((t) => (was.length === 0 || was.includes(t.id)) && !(everyone || course.tiers.includes(t.id))).reduce((n, t) => n + t.members, 0)
  // Only a published (or archived) course has students; a draft or a scheduled one has none yet, so it can be deleted.
  const students = course.status === "published" || course.status === "archived" ? members(course.tiers) : 0
  const section = "grid gap-3"
  const divider = <span aria-hidden className="h-px shrink-0 bg-a-selected" />

  return (
    <AdminDrawer open={open} onOpenChange={onOpenChange} title={view === "cover" ? "Cover" : "Course settings"} subtitle={view === "cover" ? `${course.title} · Course settings` : `${course.title} · ${STATUS_LABEL[course.status]}`} className="sm:data-[side=right]:w-[480px]" bodyClassName="gap-5"
      footer={<><AdminButton hierarchy="ghost" onClick={() => onOpenChange(false)}>Close</AdminButton><span className="flex-1" /><span className="t-caption text-a-text-3">Changes save as you type</span></>}>
      {view === "cover" ? (
        <div key="cover" className="grid gap-5 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-right-2 motion-safe:duration-200 motion-safe:ease-out">
          <AdminButton hierarchy="ghost" size="md" className="-mt-1 w-fit" onClick={() => onView?.("settings")}><ArrowLeft /> Course settings</AdminButton>
          <CoverPanel course={course} edit={edit} />
        </div>
      ) : (<div key="settings" className="grid gap-5 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-left-2 motion-safe:duration-200 motion-safe:ease-out">
      <section className={section}>
        <h3 className="t-body-l-medium text-a-text">Course</h3>
        <AdminField label="Title">{(p) => <input {...p} value={course.title} onChange={(e) => set({ title: e.target.value })} {...rename} className={`${adminControl} h-11`} />}</AdminField>
        <AdminField label="Short description">{(p) => <input {...p} value={course.tagline} onChange={(e) => set({ tagline: e.target.value })} placeholder="e.g. Six setups, step by step" className={`${adminControl} h-11`} />}</AdminField>
        <div className="flex items-center gap-3">
          <CourseCover course={course} format="wide" className="h-[68px] w-[120px] shrink-0 rounded-a-sm border border-a-border" />
          <AdminButton hierarchy="secondary" size="md" onClick={() => onView?.("cover")}>Edit cover</AdminButton>
        </div>
      </section>
      {divider}

      <section className={section}>
        <h3 className="t-body-l-medium text-a-text">Access</h3>
        <AdminSegmented label="Who gets this course" value={everyone ? "all" : "pick"} onChange={(v) => set({ tiers: v === "all" ? [] : withOffers(pickable.slice(0, 1).map((t) => t.id)) })} options={[{ value: "all", label: "All tiers" }, { value: "pick", label: "Pick tiers" }]} />
        {!everyone && (
          <ul className="grid gap-2.5">
            {pickable.map((t) => (
              <li key={t.id}>
                <label className="flex h-[18px] items-center gap-2.5 t-body-m text-a-text">
                  <Checkbox checked={course.tiers.includes(t.id)} disabled={pickable.filter((x) => course.tiers.includes(x.id)).length === 1 && course.tiers.includes(t.id)} onCheckedChange={(v) => set({ tiers: v ? [...course.tiers, t.id] : course.tiers.filter((x) => x !== t.id) })} />
                  <span className="flex-1">{t.name}</span>
                  <span className="t-caption text-a-text-3">{t.members} students</span>
                </label>
              </li>
            ))}
          </ul>
        )}
        {lost > 0 && <Callout tone="warning" action={<AdminButton hierarchy="secondary" size="md" onClick={onReviewAccess}>Review</AdminButton>}>{lost} students lose access. Their progress is kept.</Callout>}
      </section>
      {divider}

      <section className={section}>
        <h3 className="t-body-l-medium text-a-text">Status</h3>
        <div className="flex items-center gap-2 t-caption text-a-text-2">
          <Tag tone={course.status === "published" ? "success" : course.status === "scheduled" ? "warning" : "neutral"}>{STATUS_LABEL[course.status]}</Tag>
          <span className="min-w-0 flex-1">{course.status === "published" ? `since ${course.publishedOn ?? "2 Oct"} · ${students} students can access` : course.status === "scheduled" ? `goes live ${course.scheduledAt ? whenLabel(course.scheduledAt) : (course.scheduledFor ?? "soon")}` : "Students can't see it yet"}</span>
          {course.status === "published" ? (
            <AdminButton hierarchy="secondary" size="md" onClick={() => (set({ status: "draft" }), toast("Unpublished. Students no longer see this course."))}>Unpublish</AdminButton>
          ) : (
            <AdminButton size="md" onClick={onPublish}>Publish</AdminButton>
          )}
        </div>
      </section>

        <div className="grid gap-3 rounded-a-lg border border-a-border p-5">
          <h4 className="t-body-l-medium text-a-text">Danger zone</h4>
          <div className="flex flex-wrap gap-2">
            <AdminButton hierarchy="secondary" size="md" onClick={onDuplicate}>Duplicate</AdminButton>
            <AdminButton hierarchy="danger" size="md" onClick={() => (set({ status: course.status === "archived" ? "draft" : "archived" }), toast(course.status === "archived" ? "Restored as a draft." : "Archived. Progress is kept."))}>
              {course.status === "archived" ? "Restore" : "Archive"}
            </AdminButton>
            {students === 0 && <AdminButton hierarchy="danger" size="md" onClick={onDelete}>Delete</AdminButton>}
          </div>
          {students > 0 && <p className="t-caption text-a-text-2">Delete only shows on courses without students.</p>}
        </div>
      </div>)}
    </AdminDrawer>
  )
}
