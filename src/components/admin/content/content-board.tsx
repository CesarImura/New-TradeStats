"use client"

import { useEffect, useRef, useState } from "react"
import { useStoredChoice } from "@/lib/use-stored-choice"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import {
  Archive,
  ArrowRight,
  ArchiveRestore,
  BookOpen,
  Copy,
  Eye,
  ImagePlus,
  MoreHorizontal,
  Pencil,
  PlayLine,
  Plus,
  Trash2,
  Upload,
} from "@/components/icons"
import { toast } from "@/lib/toast"
import { useCoach } from "@/components/coach/coach-provider"
import { Checkbox } from "@/components/ui/checkbox"
import { PageHeader } from "../kit"
import { AdminButton, AdminFilter, AdminSearch, AdminTable, AdminTableFooter, AdminTableHead, AdminTabs, AdminTd, AdminTh, AdminToolbar, AdminTr, AdminViewToggle, CellDot, CellStack, EmptyState, MediaCard, MediaCardStatus, StatPanel, Tag } from "../ui"
import { NOW } from "@/lib/data/schedule"
import { CourseCover, copyOfCourse, dayOf, restoreCourse, type Upload as VideoUpload } from "./course-parts"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { STATUS_LABEL, allLessons, isSampleCourse, readyForLaunch, saveCatalog, useCatalog, type Catalog, type Course, type Status } from "@/lib/data/learning"
import { cn } from "@/lib/utils"
import { isOfferOnly, useTiers } from "@/lib/data/access"
import { NewCourse } from "./new-course"
import { useAllUploads } from "./upload-store"
import { SampleNotice, SetupTip, useWizardCommunity } from "../setup-checklist"

type Filter = "all" | "attention" | Status

/** Published and still holding a lesson that is not ready for students. */
const needsAttention = (c: Course) => c.status === "published" && allLessons(c).some((l) => l.status === "draft")

/** What the card says is out of the ordinary, if anything. */
const attentionOf = (c: Course, prelaunch = false, uploads: VideoUpload[] = []): { tone: "warning" | "muted" | "locked" | "danger" | "uploading"; text: string; action: string } | null => {
  // Videos going up come first (Figma Content 01): a failed one, else how far the batch has got.
  const failed = uploads.filter((u) => u.phase === "failed")
  if (failed.length) return { tone: "danger", text: `${failed.length} ${failed.length === 1 ? "upload" : "uploads"} failed · Lesson ${allLessons(c).findIndex((l) => l.id === failed[0].lessonId) + 1}`, action: "Retry" }
  const busy = uploads.filter((u) => u.phase !== "ready")
  if (busy.length) return { tone: "uploading", text: `Uploading ${uploads.length - busy.length} of ${uploads.length} videos`, action: `${Math.round(uploads.reduce((n, u) => n + (u.phase === "uploading" ? u.pct : 100), 0) / uploads.length)}%` }
  if (prelaunch && readyForLaunch(c)) return { tone: "muted", text: "Goes public when you go live", action: "Open" }
  if (c.status === "draft") return { tone: "locked", text: "No one can see this course", action: "Pick tiers" }
  const waiting = allLessons(c).filter((l) => l.status === "draft" || !l.video).length
  return c.status === "published" && waiting ? { tone: "warning", text: `${waiting} ${waiting === 1 ? "lesson isn't" : "lessons aren't"} ready`, action: "Review" } : null
}
const accessOf = (c: Course, tiers: { id: string; name: string; cadence?: string }[]) => (c.soldSeparately ? "Sold on its own" : c.tiers.length ? tiers.filter((t) => c.tiers.includes(t.id) && !isOfferOnly(t)).map((t) => t.name).join(", ") || "No tier yet" : tiers.length ? "All tiers" : "No tier yet")
/** "1 lesson", "3 lessons". */
const plural = (n: number, word: string) => `${n} ${n === 1 ? word : `${word}s`}`

/** On a platform that isn't live yet, a draft with a visible lesson says "Ready for launch" (it opens with Go live). */
const StatusTag = ({ course, prelaunch = false, cover = false }: { course: Course; prelaunch?: boolean; cover?: boolean }) => (
  <Tag
    tone={prelaunch && readyForLaunch(course) ? "accent" : !cover && course.status === "published" ? "success" : "neutral"}
    // On a cover the tag is a dark chip (Figma Media card); in the table it takes the status tone.
    className={cn(cover && "h-[22px] border border-a-border bg-a-page text-a-text")}
  >
    {prelaunch && readyForLaunch(course) ? "Ready for launch" : STATUS_LABEL[course.status]}
    {course.status === "scheduled" && course.scheduledFor ? ` · ${course.scheduledFor}` : ""}
  </Tag>
)

const VIEWS = ["grid", "list"] as const

/** ADM-08: areas and courses as a board; drafts, scheduled and archived. */
export function ContentBoard() {
  const { coach, base } = useCoach()
  const catalog = useCatalog(coach)
  // A community made in setup starts on the sample courses; they carry a "Sample" label until replaced.
  const wizard = useWizardCommunity(coach.slug)
  // Tiers made in Sales (a new platform has none in its seed), so access says the real names (QA 14/11).
  const allTiers = useTiers(coach)
  const sample = (id: string) => !!wizard && isSampleCourse(coach, id)
  const prelaunch = wizard?.status === "setup"
  const router = useRouter()
  const [filter, setFilter] = useState<Filter>("all")
  const [creating, setCreating] = useState(false)
  const [method, setMethod] = useState<"blank" | "folder">("blank")
  const [picked, setPicked] = useState<string[]>([])
  const openWizard = (m: "blank" | "folder") => (setMethod(m), setCreating(true))
  const [q, setQ] = useState("")
  const [tierSel, setTierSel] = useState("all")
  const [sort, setSort] = useState("edited")
  // The view the coach chose stays between visits.
  const [view, setView] = useStoredChoice("proto:content-view", VIEWS, "grid")

  const uploads = useAllUploads()
  const edit = (fn: (c: Catalog) => Catalog) => saveCatalog(coach, fn)
  // Prototype shortcut for tours and tests: `?sample=course` or `?sample=lesson` (add `&video=ready` for a lesson that already has its video)
  // makes a sample draft course with one lesson and opens it. Without a video the lesson shows the Course tour's "Add the video" step.
  const params = useSearchParams()
  const sampleMode = params.get("sample")
  const sampled = useRef(false)
  useEffect(() => {
    if ((sampleMode !== "course" && sampleMode !== "lesson") || sampled.current) return
    sampled.current = true
    const id = "sample-course"
    if (!catalog.courses.some((c) => c.id === id)) {
      const lesson = { id: "sample-lesson", title: "New lesson", minutes: params.get("video") === "ready" ? 14 : 0, status: "draft" as const, chapters: [], downloads: [], ...(params.get("video") === "ready" ? { video: "sample.mp4" } : {}) }
      edit((c) => ({ ...c, courses: [...c.courses, { id, title: "Foundations", tagline: "", area: c.areas[0] ?? "Core", status: "draft" as const, tiers: [], color: 0, edited: "just now", modules: [{ id: "sample-module", title: "Module 1", lessons: [lesson] }] }] }))
    }
    router.replace(`${base}/content/${id}?sample=${sampleMode}`)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sampleMode])
  // The subtitle counts what the All tab shows: archived courses are out of both (Figma Content 01: "5 courses · 21 lessons" over All 5).
  const shown = catalog.courses.filter((c) => c.status !== "archived")
  const inFilter = (c: Course, f: Filter) => (f === "all" ? c.status !== "archived" : f === "attention" ? needsAttention(c) : c.status === f)
  const count = (f: Filter) => catalog.courses.filter((c) => inFilter(c, f)).length
  const list = catalog.courses
    .filter((c) => inFilter(c, filter) && (tierSel === "all" || !c.tiers.length || c.tiers.includes(tierSel)) && [c.title, c.tagline, ...allLessons(c).map((l) => l.title)].some((text) => text.toLowerCase().includes(q.trim().toLowerCase())))
    .sort((a, b) => (sort === "name" ? a.title.localeCompare(b.title) : 0))
  // The Course tour's "Open your course" points at the newest course in sight, in the grid or in the table.
  const tourId = [...catalog.courses].reverse().find((c) => list.some((x) => x.id === c.id))?.id

  const setStatus = (id: string, status: Status) => {
    // Videos still going up (or failed) block publishing, as in the course's Review and publish: say so instead of publishing around it.
    if (status === "published" && (uploads.get(id) ?? []).some((u) => u.phase !== "ready")) {
      const title = catalog.courses.find((c) => c.id === id)?.title
      return void toast.error(`${title ?? "This course"} still has videos uploading. Open it to review and publish.`)
    }
    edit((c) => ({ ...c, courses: c.courses.map((x) => (x.id === id ? { ...x, status, ...(status === "published" ? { publishedOn: dayOf(NOW) } : {}) } : x)) }))
    toast(status === "archived" ? "Archived. Students no longer see it; progress is kept." : status === "published" ? "Published. Students with access see it now." : "Moved to drafts.")
  }
  /** Publish or archive the selected rows: only those it changes, one message for the lot, and one Undo. */
  const bulk = (status: "published" | "archived") => {
    const rows = catalog.courses.filter((c) => picked.includes(c.id))
    const busy = (c: Course) => (uploads.get(c.id) ?? []).some((u) => u.phase !== "ready")
    const eligible = rows.filter((c) => (status === "published" ? c.status !== "published" && c.status !== "archived" && !busy(c) : c.status !== "archived"))
    if (!eligible.length) {
      return void toast.error(status === "archived" ? "These courses are already archived." : rows.some((c) => c.status !== "published" && c.status !== "archived" && busy(c)) ? "Videos are still uploading. Open the course to review and publish." : "Nothing to publish. Published and archived courses stay as they are.")
    }
    const ids = new Set(eligible.map((c) => c.id))
    edit((c) => ({ ...c, courses: c.courses.map((x) => (ids.has(x.id) ? { ...x, status, ...(status === "published" ? { publishedOn: dayOf(NOW) } : {}) } : x)) }))
    const skipped = rows.length - eligible.length
    toast(`${plural(eligible.length, "course")} ${status}.${skipped ? ` ${plural(skipped, "course")} left unchanged.` : ""}`, {
      action: { label: "Undo", onClick: () => edit((c) => ({ ...c, courses: c.courses.map((x) => { const was = eligible.find((e) => e.id === x.id); return was ? { ...x, status: was.status, publishedOn: was.publishedOn } : x }) })) },
    })
    setPicked([])
  }
  const duplicate = (course: Course) => {
    const copy = copyOfCourse(course)
    edit((c) => ({ ...c, courses: [...c.courses, copy] }))
    toast(`Duplicated as a draft: ${copy.title}`)
  }
  const remove = (course: Course) => {
    const at = catalog.courses.findIndex((x) => x.id === course.id)
    edit((c) => ({ ...c, courses: c.courses.filter((x) => x.id !== course.id) }))
    toast(`${course.title} deleted.`, { action: { label: "Undo", onClick: () => restoreCourse(coach, course, at) } })
  }

  // The course's ⋯ menu (Figma Content 01d): Edit, Edit cover, Preview as student, Duplicate, Publish now, Archive, Delete.
  const menu = (c: Course, hierarchy: "ghost" | "secondary") => (
    <DropdownMenu>
      <DropdownMenuTrigger render={<AdminButton hierarchy={hierarchy} size="md" iconOnly aria-label={`Actions for ${c.title}`} />}>
        <MoreHorizontal />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem onClick={() => router.push(`${base}/content/${c.id}`)}>
          <Pencil /> Edit
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => router.push(`${base}/content/${c.id}?cover=1`)}>
          <ImagePlus /> Edit cover
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => window.open(`/c/${coach.slug}/courses/${c.id}`, "_blank")} disabled={c.status !== "published"}>
          <Eye /> Preview as student
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => duplicate(c)}>
          <Copy /> Duplicate
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        {c.status !== "published" && c.status !== "archived" && (
          <DropdownMenuItem onClick={() => setStatus(c.id, "published")}>
            <Upload /> Publish now
          </DropdownMenuItem>
        )}
        {c.status === "archived" ? (
          <DropdownMenuItem onClick={() => setStatus(c.id, "draft")}>
            <ArchiveRestore /> Restore as draft
          </DropdownMenuItem>
        ) : (
          <DropdownMenuItem onClick={() => setStatus(c.id, "archived")}>
            <Archive /> Archive
          </DropdownMenuItem>
        )}
        {/* Same rule as the course settings: delete only shows on a course without students. */}
        {(wizard || (c.status !== "published" && c.status !== "archived")) && (
          <DropdownMenuItem variant="destructive" onClick={() => remove(c)}>
            <Trash2 /> Delete
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )

  return (
    <div className="mx-auto flex max-w-[1200px] flex-col gap-4">
      <PageHeader
        title="Content"
        text={catalog.courses.length === 0 ? "No courses yet" : `${plural(shown.length, "course")} · ${plural(shown.reduce((n, c) => n + allLessons(c).length, 0), "lesson")}`}
        actions={
          // One primary action per screen: with no courses the empty state's "New course" is the primary one.
          <AdminButton hierarchy={catalog.courses.length === 0 ? "secondary" : undefined} onClick={() => openWizard("blank")}>
            New course <Plus />
          </AdminButton>
        }
      />
      {catalog.courses.length === 0 ? (
        <EmptyState icon={PlayLine} title="Create your first course" description="Start blank, upload a folder of videos or import links. Videos keep uploading while you work."
          actions={<><AdminButton data-tour="course-new" onClick={() => openWizard("blank")}>New course <Plus /></AdminButton><AdminButton hierarchy="secondary" onClick={() => openWizard("folder")}>Upload a folder <Upload /></AdminButton></>} />
      ) : (
        <>
      {/* The sample numbers are for the demo platforms; a platform made at sign-up has no students yet (QA 14/11). */}
      {!wizard && <StatPanel
        stats={[
          { label: "Enrolled students", value: "201", delta: "+12 vs last 30 days" },
          { label: "Active this week", value: 86, delta: "43% of enrolled" },
          { label: "Avg. completion", value: "44%", delta: "+3 pp vs last 30 days", tone: "success" },
          { label: "Where students stop", value: "Lesson 2", delta: "Price action playbook · 31% don't go past it" },
        ]}
      />}
      <SetupTip task="course" />
      <SampleNotice show={catalog.courses.some((c) => sample(c.id))}>
        Courses marked Sample are examples, so you can see how your courses look. Replace or delete them before you invite students.
      </SampleNotice>

      <AdminToolbar className="min-h-[34px]">
        <AdminTabs
          label="Courses"
          value={filter}
          onChange={(v) => setFilter(v as Filter)}
          tabs={(["all", "attention", "published", "scheduled", "draft", "archived"] as Filter[]).map((f) => ({
            id: f,
            label: f === "all" ? "All" : f === "attention" ? "Needs attention" : STATUS_LABEL[f as Status],
            count: count(f),
          }))}
        />
        <div className="flex-1" />
        <AdminSearch value={q} onChange={setQ} placeholder="Search courses and lessons" hint="⌘K" className="w-[260px]" />
        <AdminFilter ariaLabel="Tier" value={tierSel} onValueChange={setTierSel} options={[{ value: "all", label: "All tiers" }, ...coach.tiers.filter((t) => !isOfferOnly(t)).map((t) => ({ value: t.id, label: t.name }))]} />
        <AdminFilter ariaLabel="Sort" value={sort} onValueChange={setSort} options={[{ value: "edited", label: "Last edited" }, { value: "name", label: "Name" }]} />
        <AdminViewToggle value={view} onChange={setView} />
      </AdminToolbar>

      {view === "list" && list.length > 0 && (
        <AdminTable
          minWidth={1100}
          footer={
            <AdminTableFooter>
              {picked.length === 0 ? (
                <span>{list.length} {list.length === 1 ? "course" : "courses"} · select rows to publish or archive several</span>
              ) : (
                <>
                  <span className="mr-auto text-a-text">{picked.length} selected</span>
                  {picked.length < list.length && <AdminButton hierarchy="ghost" size="sm" onClick={() => setPicked(list.map((c) => c.id))}>Select all</AdminButton>}
                  <AdminButton hierarchy="secondary" size="sm" onClick={() => bulk("published")}>Publish</AdminButton>
                  <AdminButton hierarchy="secondary" size="sm" onClick={() => bulk("archived")}>Archive</AdminButton>
                  <AdminButton hierarchy="ghost" size="sm" onClick={() => setPicked([])}>Clear</AdminButton>
                </>
              )}
            </AdminTableFooter>
          }
        >
          <AdminTableHead>
            <AdminTh>Course</AdminTh>
            <AdminTh width={198}>Status</AdminTh>
            <AdminTh width={184}>Attention</AdminTh>
            <AdminTh width={166}>Access</AdminTh>
            <AdminTh width={76} align="end">Lessons</AdminTh>
            <AdminTh width={76} align="end">Students</AdminTh>
            <AdminTh width={76} align="end">Done</AdminTh>
            <AdminTh width={96} align="end">Edited</AdminTh>
            <AdminTh width={60} align="end" />
          </AdminTableHead>
          <tbody>
            {list.map((c) => {
              const live = c.status === "published"
              const seed = [...c.id].reduce((n, ch) => n + ch.charCodeAt(0), 0)
              const att = attentionOf(c, prelaunch, uploads.get(c.id))
              const on = picked.includes(c.id)
              return (
                <AdminTr key={c.id} data-tour={view === "list" && c.id === tourId ? "course-card" : undefined} selected={on} onClick={() => router.push(`${base}/content/${c.id}`)}>
                  <AdminTd>
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="relative h-9 w-14 shrink-0">
                        <CourseCover course={c} format="mini" className="size-full rounded-a-sm border border-a-border" />
                        {/* The selection box sits on the picture: it shows on hover, on focus and once chosen, so the table has no extra column. */}
                        <span onClick={(e) => e.stopPropagation()} className={cn("absolute inset-0 grid place-items-center rounded-a-sm bg-a-scrim opacity-0 transition-opacity duration-200 group-hover/row:opacity-100 focus-within:opacity-100", on && "opacity-100")}>
                          <Checkbox aria-label={`Select ${c.title}`} checked={on} onCheckedChange={(v) => setPicked((p) => (v ? [...p, c.id] : p.filter((x) => x !== c.id)))} />
                        </span>
                      </span>
                      <Link href={`${base}/content/${c.id}`} onClick={(e) => e.stopPropagation()} className="min-w-0 flex-1 rounded-a-xs outline-none focus-visible:ring-2 focus-visible:ring-a-border-focus">
                        <CellStack title={c.title} subtitle={c.tagline} />
                      </Link>
                    </div>
                  </AdminTd>
                  <AdminTd><StatusTag course={c} prelaunch={prelaunch} /></AdminTd>
                  <AdminTd>{att ? <CellDot tone={att.tone === "warning" ? "warning" : att.tone === "danger" ? "danger" : "neutral"} label={att.text} /> : <span className="text-a-text-3">—</span>}</AdminTd>
                  <AdminTd>
                    <div className="flex flex-wrap gap-1">
                      {accessOf(c, allTiers).split(", ").map((a) => (
                        <Tag key={a}>{a}</Tag>
                      ))}
                    </div>
                  </AdminTd>
                  <AdminTd align="end">{allLessons(c).length}</AdminTd>
                  <AdminTd align="end">{live && !wizard ? 80 + ((seed * 37) % 120) : "—"}</AdminTd>
                  <AdminTd align="end">{live && !wizard ? `${20 + ((seed * 13) % 60)}%` : "—"}</AdminTd>
                  <AdminTd align="end" className="whitespace-nowrap text-a-text-3">{c.edited ?? "—"}</AdminTd>
                  <AdminTd align="end"><span onClick={(e) => e.stopPropagation()} className="inline-flex">{menu(c, "ghost")}</span></AdminTd>
                </AdminTr>
              )
            })}
          </tbody>
        </AdminTable>
      )}

      <div className={cn("grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2 xl:grid-cols-3", view === "list" && list.length > 0 && "hidden")}>
        {list.map((c) => {
          const lessons = allLessons(c)
          const live = c.status === "published"
          const seed = [...c.id].reduce((n, ch) => n + ch.charCodeAt(0), 0)
          const att = attentionOf(c, prelaunch, uploads.get(c.id))
          return (
            <MediaCard key={c.id} data-tour={view !== "list" && c.id === tourId ? "course-card" : undefined} onClick={() => router.push(`${base}/content/${c.id}`)} className={cn(c.status === "archived" && "opacity-70")}
              cover={
                <>
                  <Link href={`${base}/content/${c.id}`} aria-label={c.title} className="absolute inset-0 z-10 outline-none focus-visible:ring-2 focus-visible:ring-a-border-focus" />
                  <CourseCover course={c} format="card" className="size-full">
                    <span className="absolute top-3 left-3 flex h-7 items-center"><StatusTag course={c} prelaunch={prelaunch} cover /></span>
                    {att && <MediaCardStatus tone={att.tone} text={att.text} trailing={att.tone === "locked" ? <span className="inline-flex items-center gap-1.5">{att.action} <ArrowRight className="size-3" /></span> : att.action} />}
                  </CourseCover>
                  <span onClick={(e) => e.stopPropagation()} className="absolute top-3 right-3 z-20">{menu(c, "ghost")}</span>
                </>
              }
              title={c.title} subtitle={c.tagline}
              meta={<>{sample(c.id) && <Tag>Sample</Tag>}<span className="min-w-0 flex-1 truncate text-a-text-2">{accessOf(c, allTiers)}</span>{c.edited && <span className="shrink-0 text-a-text-3">Edited {c.edited}</span>}</>}
              stats={[[String(lessons.length), "Lessons"], [live && !wizard ? String(80 + ((seed * 37) % 120)) : "—", "Students"], [live && !wizard ? `${20 + ((seed * 13) % 60)}%` : "—", "Completed"]]} />
          )
        })}
        {list.length === 0 && (
          <button onClick={() => openWizard("blank")} className="grid place-items-center gap-1 rounded-a-lg border border-dashed border-a-border-strong p-10 text-center t-body-m text-a-text-2 outline-none transition-colors duration-300 hover:bg-a-hover sm:col-span-2 xl:col-span-3">
            <BookOpen className="size-5" />
            {q.trim() ? `No course or lesson matches “${q.trim()}”.` : filter === "all" ? "No courses yet. Add your first one." : filter === "attention" ? "Nothing needs attention." : `Nothing ${STATUS_LABEL[filter as Status].toLowerCase()} here.`}
          </button>
        )}
      </div>
        </>
      )}

      <NewCourse
        open={creating}
        onOpenChange={setCreating}
        area={catalog.areas[0] ?? "Core"}
        initialMethod={method}
        onCreate={(course, o) => {
          edit((c) => ({ ...c, courses: [...c.courses, course] }))
          if (o.open) router.push(`${base}/content/${course.id}`)
        }}
      />
    </div>
  )
}
