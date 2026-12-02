"use client"

import { Fragment, useEffect, useRef, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { ArrowRight, ArrowUp, ChevronDown, GripVertical, MoreHorizontal, X } from "@/components/icons"
import { toast } from "@/lib/toast"
import { useCoach } from "@/components/coach/coach-provider"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { tiersForNewCourse, useTiers } from "@/lib/data/access"
import { uid, useCatalog, type Course, type Lesson, type Module } from "@/lib/data/learning"
import type { Pic } from "@/lib/data/art"
import { cn } from "@/lib/utils"
import { AdminButton, AdminField, Callout, Dropzone, OptionCard, StepIndicator, adminControl } from "../ui"
import { tooBig, uploadQueue } from "./course-parts"
import { CoverLook } from "./cover-panel"

type Step = "course" | "content"
type Method = "blank" | "folder" | "links"
type Found = { module: string; name: string; file?: File; link?: string }

/** Two steps (Flavio, 14/11): who can watch comes from the tiers ("Courses it unlocks"), and is changed on the course's Access tab. */
/** The prototype's sample folder (Figma Content 03): 3 subfolders, 11 videos and one file that is not a video. */
const SAMPLE_FOLDER: [string, string[]][] = [
  ["01-market-structure", ["01-how-price-moves.mp4", "02-trends-and-ranges.mp4", "03-support-and-resistance.mp4", "04-reading-the-higher-timeframe.mp4"]],
  ["02-execution", ["01-entries-that-make-sense.mp4", "02-stops-and-targets.mp4", "03-managing-the-trade.mp4", "04-scaling-out.mp4"]],
  ["03-risk", ["01-position-sizing.mp4", "02-daily-loss-limits.mp4", "03-scaling-up-safely.mp4"]],
]
const sampleFolder = () => {
  // Sizes are made up (about 380 MB a video, 4.2 GB in all, as in Figma); the files themselves are empty.
  const mk = (path: string, type: string) => {
    const f = new File([], path.split("/").pop()!, { type })
    Object.defineProperty(f, "webkitRelativePath", { value: path })
    Object.defineProperty(f, "size", { value: type.startsWith("video/") ? 364 * 1024 * 1024 : 48 * 1024 })
    return f
  }
  return [...SAMPLE_FOLDER.flatMap(([dir, names]) => names.map((n) => mk(`Foundations/${dir}/${n}`, "video/mp4"))), mk("Foundations/notes.pdf", "application/pdf")]
}

const STEPS: { id: Step; label: string }[] = [{ id: "course", label: "Course" }, { id: "content", label: "Content" }]
/** Arrow keys move between the radio cards of a group and choose the one they land on, as a native radio group does. */
function radioArrows(e: React.KeyboardEvent<HTMLElement>) {
  if (!["ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft"].includes(e.key)) return
  const radios = [...e.currentTarget.querySelectorAll<HTMLElement>("[role=radio]:not(:disabled)")]
  const at = radios.indexOf(document.activeElement as HTMLElement)
  if (at < 0) return
  e.preventDefault()
  const next = radios[(at + (e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : -1) + radios.length) % radios.length]
  next.focus()
  next.click()
}

/** Open and close (rare, so it earns a little motion): the scrim fades, the window eases up from 0.97, and it leaves a touch faster than it came. */
const FADE = "transition-opacity duration-200 ease-out data-[starting-style]:opacity-0 data-[ending-style]:opacity-0 data-[ending-style]:duration-150 motion-reduce:transition-none"
const POP = "transition-[opacity,scale] duration-200 ease-out data-[starting-style]:scale-[0.97] data-[starting-style]:opacity-0 data-[ending-style]:scale-[0.98] data-[ending-style]:opacity-0 data-[ending-style]:duration-150 motion-reduce:transition-none"
const VIDEO = /\.(mp4|mov|mkv|webm|m4v)$/i
const cleanName = (f: string) => f.replace(VIDEO, "").replace(/^\d+[\s._-]*/, "").replace(/[-_]+/g, " ").trim().replace(/^./, (c) => c.toUpperCase())
const sizeOf = (bytes: number) => (bytes >= 1e9 ? `${(bytes / 1e9).toFixed(1)} GB` : `${Math.max(1, Math.round(bytes / 1e6))} MB`)

/** Content · 02 and 03 New course: two steps (Course, Content). Save as draft works as soon as there is a title. */
export function NewCourse({ open, onOpenChange, area, initialMethod = "blank", onCreate }: { open: boolean; onOpenChange: (o: boolean) => void; area: string; initialMethod?: Method; onCreate: (c: Course, o: { open: boolean }) => void }) {
  const { coach } = useCoach()
  const [step, setStep] = useState<Step>("course")
  const [title, setTitle] = useState("")
  const [titleTried, setTitleTried] = useState(false)
  const [tagline, setTagline] = useState("")
  const [pic, setPic] = useState<Pic | undefined>()
  // A new course starts on the next colour of the series, so a list of new courses is not all orange; the coach can pick another.
  const existing = useCatalog(coach).courses
  const startColor = existing.length % 5
  const [color, setColor] = useState(startColor)
  const allTiers = useTiers(coach)
  const [method, setMethod] = useState<Method>(initialMethod)
  /** The coach chose how to add videos (the Getting started tour waits for it); "Upload a folder" chose already. */
  const [picked, setPicked] = useState(initialMethod !== "blank")
  const [found, setFound] = useState<Found[]>([])
  const [skipped, setSkipped] = useState<string[]>([])
  /** Why the first skipped file was left out. */
  const [skipReason, setSkipReason] = useState("is not a video")
  const [links, setLinks] = useState("")
  const [shut, setShut] = useState<string[]>([])
  const [lastOpen, setLastOpen] = useState(open)
  const idx = STEPS.findIndex((s) => s.id === step)
  const titleRef = useRef<HTMLInputElement>(null)
  const modulesRef = useRef<HTMLDivElement>(null)
  /** Which way the last step change went, so the next step slides in from that side. */
  const [dir, setDir] = useState<"forward" | "back">("forward")
  const go = (to: Step, way: "forward" | "back") => {
    setDir(way)
    setStep(to)
  }
  const reset = () => (setTitle(""), setTagline(""), setPic(undefined), setColor(startColor), setFound([]), setSkipped([]), setLinks(""), setShut([]))
  // Every opening starts clean: Cancel, the X and Esc throw the form away (Save as draft is how to keep it), as in the other Admin dialogs.
  if (open !== lastOpen) {
    setLastOpen(open)
    if (open) {
      reset()
      setTitleTried(false)
      setStep("course")
      setMethod(initialMethod)
      setPicked(initialMethod !== "blank")
    }
  }

  const readFolder = (list: FileList | File[]) => {
    const all = [...list].sort((a, b) => ((a as File & { webkitRelativePath?: string }).webkitRelativePath || a.name).localeCompare((b as File & { webkitRelativePath?: string }).webkitRelativePath || b.name, undefined, { numeric: true }))
    const isVideo = (f: File) => f.type.startsWith("video/") || VIDEO.test(f.name)
    const videos = all.filter((f) => isVideo(f) && !tooBig(f))
    const left = all.filter((f) => !videos.includes(f))
    setSkipped(left.map((f) => f.name))
    setSkipReason(left[0] && isVideo(left[0]) ? "is over 4 GB" : "is not a video")
    setFound(
      videos.map((f) => {
        const parts = ((f as File & { webkitRelativePath?: string }).webkitRelativePath || "").split("/").slice(1, -1)
        return { module: parts[0] ? cleanName(parts[0]) || parts[0] : "Module 1", name: cleanName(f.name) || f.name, file: f }
      }),
    )
    if (!videos.length) toast.error("No videos to upload in that folder. Use MP4, MOV or WebM up to 4 GB.")
  }
  // Prototype shortcut for tours and tests: `?sample=folder` fills the Content step with the sample folder (once per open).
  const sampleParam = useSearchParams().get("sample")
  const sampled = useRef(false)
  useEffect(() => {
    if (!open) sampled.current = false
    else if (sampleParam === "folder" && step === "content" && method === "folder" && found.length === 0 && !sampled.current) {
      sampled.current = true
      readFolder(sampleFolder())
    }
  }, [open, step, method, found.length, sampleParam])
  const lines = links.split("\n").map((l) => l.trim()).filter(Boolean)
  const isVideoLink = (l: string) => /^(https?:\/\/)?(www\.|m\.)?(youtube\.com|youtu\.be|vimeo\.com|loom\.com)\/\S+/i.test(l)
  const badLinks = lines.filter((l) => !isVideoLink(l))
  const linkRows: Found[] = lines.filter(isVideoLink).map((l, i) => ({ module: "Module 1", name: `Lesson ${i + 1}`, link: l.replace(/^https?:\/\/(www\.)?/i, "") }))
  const skippedNow = method === "links" ? badLinks : skipped
  const rows = method === "folder" ? found : method === "links" ? linkRows : []
  const groups = rows.reduce<Record<string, Found[]>>((g, r) => ((g[r.module] ||= []).push(r), g), {})
  /** The Content step is 680px tall in Figma (Content 03); the Course step is 600px (Content 02). */
  const tall = step === "content"

  const build = () => {
    const modules: Module[] = Object.entries(groups).map(([name, items]) => ({
      id: uid("m"),
      title: name,
      lessons: items.map((r): Lesson => ({ id: uid("l"), title: r.name, minutes: 0, status: "draft", video: r.link, chapters: [], downloads: [] })),
    }))
    const course: Course = {
      id: uid("c"),
      title: title.trim(),
      tagline: tagline.trim(),
      area,
      status: "draft",
      // Open to every tier that unlocks all courses; tiers that picked their courses add it themselves.
      tiers: tiersForNewCourse(allTiers),
      color,
      art: pic ? { master: { ...pic, x: 50, y: 50 } } : undefined,
      edited: "just now",
      modules: modules.length ? modules : [{ id: uid("m"), title: "Module 1", lessons: [] }],
    }
    const queued = Object.values(groups).flat().map((r, i) => ({ r, i })).filter(({ r }) => r.file)
    if (queued.length) {
      const lessons = course.modules.flatMap((m) => m.lessons)
      uploadQueue.set(course.id, queued.map(({ r, i }) => ({ lessonId: lessons[i].id, file: r.file! })))
    }
    return course
  }
  // Two courses may share a name; the field says so, because students see only the name and the cover.
  // Figma Content 02c: the same name only shows a hint under Title; it does not block.
  const sameName = existing.some((c) => c.title.trim().toLowerCase() === title.trim().toLowerCase())
  const finish = (draftOnly: boolean) => {
    if (!title.trim()) return void toast.error("Give the course a title first.")
    const c = build()
    onCreate(c, { open: !draftOnly })
    if (draftOnly) toast.success("Saved as a draft.")
    reset()
    setStep("course")
    onOpenChange(false)
  }

  const next = () => {
    // An empty title is said under the field, which gets the focus (QA 14/11), not only in a toast.
    if (step === "course" && !title.trim()) return void (setTitleTried(true), titleRef.current?.focus())
    if (step === "content") return finish(false)
    go(STEPS[idx + 1].id, "forward")
  }
  const doneText: Record<Step, string | undefined> = {
    course: title.trim() || undefined,
    content: undefined,
  }

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Backdrop className={cn(FADE, "fixed inset-0 z-50 bg-a-scrim")} />
        <DialogPrimitive.Popup
          initialFocus={() => (step === "course" ? titleRef.current : undefined)}
          data-slot="dialog-content"
          className={cn(
            POP,
            "fixed top-1/2 left-1/2 z-50 grid max-h-[calc(100svh-2rem)] w-[calc(100vw-2rem)] max-w-[660px] -translate-x-1/2 -translate-y-1/2 grid-cols-1 overflow-hidden rounded-a-xl border border-a-border-strong bg-a-panel text-a-text shadow-a-modal outline-none",
            // Figma Modal / Course (660 wide, one column with a stepper): 664 tall, top at y=208 on a 1080 screen (19.26svh); the taller Content step (744) sits at y=168 (15.56svh). Centered unless the screen leaves 1rem under it.
            tall ? "h-[744px] [@media(min-height:900px)]:top-[15.56svh] [@media(min-height:900px)]:-translate-y-0" : "h-[664px] [@media(min-height:842px)]:top-[19.26svh] [@media(min-height:842px)]:-translate-y-0"
          )}
        >
          <div className="flex min-h-0 min-w-0 flex-col">
            <header className="flex items-center gap-2 border-b border-a-border px-6 py-4.5">
              <DialogPrimitive.Title render={<h2 />} className="t-heading-m text-a-text">New course</DialogPrimitive.Title>
              <DialogPrimitive.Description className="sr-only">Step {idx + 1} of {STEPS.length}: {STEPS[idx].label}</DialogPrimitive.Description>
              <span className="flex-1" />
              <AdminButton hierarchy="ghost" size="md" iconOnly aria-label="Close" onClick={() => onOpenChange(false)}><X /></AdminButton>
            </header>
            <ol aria-label="Steps" className="flex items-center gap-3 border-b border-a-border px-6 py-3">
              {STEPS.map((st, i) => {
                const done = i < idx
                const now = st.id === step
                return (
                  <Fragment key={st.id}>
                    {i > 0 && <span aria-hidden className="h-px w-8 shrink-0 bg-a-border" />}
                    <li aria-current={now ? "step" : undefined} className={cn("flex min-w-0 items-center gap-2.5 rounded-a-md px-2.5 py-1.5 transition-colors duration-300", now && "bg-a-muted")}>
                      <StepIndicator step={i + 1} state={done ? "done" : now ? "current" : "upcoming"} className="transition-colors duration-300" />
                      <span className="flex min-w-0 flex-col">
                        <span className={cn("t-body-m", now || done ? "text-a-text" : "text-a-text-2")}>{st.label}</span>
                        {done && doneText[st.id] && <span className="truncate t-caption text-a-text-3">{doneText[st.id]}</span>}
                      </span>
                    </li>
                  </Fragment>
                )
              })}
            </ol>

            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-6 py-5">
              {/* One keyed wrapper per step: it fades in and slides a few pixels from the side we are heading to. */}
              <div key={step} className={cn("flex min-h-0 flex-1 flex-col gap-4 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-200 motion-safe:ease-out", dir === "back" ? "motion-safe:slide-in-from-left-2" : "motion-safe:slide-in-from-right-2")}>
                {step === "course" && (
                  <>
                    <div data-tour="course-title"><AdminField label="Title" error={titleTried && !title.trim() ? "Give the course a title." : undefined} hint={title.trim() && sameName ? "You already have a course with this name." : undefined}>
                      {(p) => <input {...p} ref={titleRef} value={title} maxLength={80} onChange={(e) => setTitle(e.target.value)} onKeyDown={(e) => e.key === "Enter" && !e.nativeEvent.isComposing && next()} placeholder="e.g. Order flow basics" className={cn(adminControl, "h-11")} />}
                    </AdminField></div>
                    <AdminField label="Short description" optional hint="Students see it under the title. Up to 80 characters.">
                      {(p) => <input {...p} value={tagline} maxLength={80} placeholder="e.g. Read price like a trader" onChange={(e) => setTagline(e.target.value)} onKeyDown={(e) => e.key === "Enter" && !e.nativeEvent.isComposing && next()} className={cn(adminControl, "h-11")} />}
                    </AdminField>
                    <div className="grid gap-1.5" data-tour="course-cover">
                      <span className="t-caption text-a-text">Cover</span>
                      <CoverLook course={{ id: "new", color, art: pic ? { master: pic } : undefined, cover: undefined, status: "draft" }} title={title} tagline={tagline} onColor={setColor} onPicture={setPic} onRemove={() => setPic(undefined)} />
                    </div>
                  </>
                )}

                {step === "content" && (
                  <>
                    <div role="radiogroup" aria-label="How to add content" data-tour="course-method" data-picked={picked || undefined} onKeyDown={radioArrows} className="grid gap-2.5 sm:grid-cols-3">
                      {([["blank", "Start blank", "Empty course, add lessons later"], ["folder", "Upload a folder", "Subfolders become modules"], ["links", "Import links", "YouTube, Vimeo or Loom"]] as const).map(([v, label, text]) => (
                        <OptionCard key={v} side="right" checked={method === v} onSelect={() => (setMethod(v), setPicked(true))} title={label} description={text} />
                      ))}
                    </div>
                    {method === "folder" && rows.length === 0 && (
                      <div data-tour="course-folder-drop" data-picked={picked || undefined} className="flex flex-col"><Dropzone label="Folder of videos" title="Drop a folder of videos or browse" hint="MP4, MOV or WebM · each subfolder becomes a module" icon={<ArrowUp className="size-[22px]" />} directory size="md" onFiles={readFolder} /></div>
                    )}
                    {method === "folder" && rows.length === 0 && (
                      <p className="-mt-2 t-caption text-a-text-3">No folder handy? <button type="button" data-tour="course-sample-folder" onClick={() => readFolder(sampleFolder())} className="rounded-a-xs text-a-text outline-none hover:underline focus-visible:ring-2 focus-visible:ring-a-border-focus">Use a sample folder</button></p>
                    )}
                    {method === "blank" && (
                      <div data-tour="course-blank" data-picked={picked || undefined} className="flex flex-col gap-3 rounded-a-10 border border-a-border px-4 py-4">
                        <div className="flex flex-col gap-0.5">
                          <span className="t-body-l text-a-text">An empty course, ready to fill</span>
                          <span className="t-caption text-a-text-2">You land on the course page. Add modules and lessons there, one by one or by dropping files.</span>
                        </div>
                        <div aria-hidden className="flex flex-col overflow-hidden rounded-a-md border border-dashed border-a-border-strong">
                          <div className="flex items-center gap-2 px-3 py-2.5"><ChevronDown className="size-3 text-a-text-3" /><span className="t-body-m text-a-text-2">1 · Module 1</span><span className="t-caption text-a-text-3">0 videos</span></div>
                          <div className="flex h-[44px] items-center gap-2.5 border-t border-dashed border-a-border-strong px-2.5"><GripVertical className="size-4 text-a-text-3" /><span className="t-body-m text-a-text-3">Lesson 1</span></div>
                        </div>
                      </div>
                    )}
                    {method === "links" && (
                      <textarea data-tour="course-links" data-picked={picked || undefined} value={links} onChange={(e) => setLinks(e.target.value)} placeholder="One link per line" aria-label="Links" className={cn(adminControl, "min-h-[96px] resize-y py-3")} />
                    )}
                    {method === "links" && rows.length === 0 && <p className="-mt-2 t-caption text-a-text-3">Paste YouTube, Vimeo or Loom links. Each link becomes a lesson.</p>}
                    {rows.length > 0 && (
                      <>
                        <Callout action={<AdminButton hierarchy="secondary" size="md" onClick={() => modulesRef.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" })}>Review</AdminButton>}>
                          {Object.keys(groups).length} {Object.keys(groups).length === 1 ? "module" : "modules"} · {rows.length} {rows.length === 1 ? "video" : "videos"}{method === "folder" ? ` · ${sizeOf(found.reduce((n, r) => n + (r.file?.size ?? 0), 0))}` : ""}{skippedNow.length ? ` · ${skippedNow.length} ${method === "links" ? (skippedNow.length === 1 ? "line" : "lines") : skippedNow.length === 1 ? "file" : "files"} skipped` : ""}
                        </Callout>
                        {skippedNow.length > 0 && (
                          <Callout tone="warning"><span className="block truncate">{skippedNow[0]} {method === "links" ? "is not a YouTube, Vimeo or Loom link and will be skipped" : `${skipReason} and will be skipped`}{skippedNow.length > 1 ? ` (+${skippedNow.length - 1})` : ""}</span></Callout>
                        )}
                        <div ref={modulesRef} data-tour="course-folder" className="flex scroll-mt-2 flex-col gap-4">
                          {Object.entries(groups).map(([name, items], gi) => {
                            const isOpen = !shut.includes(name)
                            return (
                              <section key={name} className="overflow-hidden rounded-a-10 border border-a-border">
                                <div className="flex items-center gap-2 px-3 py-2.5">
                                  <button type="button" aria-expanded={isOpen} onClick={() => setShut((x) => (isOpen ? [...x, name] : x.filter((y) => y !== name)))} className="-my-1 -ml-1 flex min-w-0 flex-1 items-center gap-2 rounded-a-sm py-1 pl-1 text-left outline-none focus-visible:ring-2 focus-visible:ring-a-border-focus">
                                    <ChevronDown aria-hidden className={cn("size-3 shrink-0 text-a-text-3 transition-transform duration-200 ease-out motion-reduce:transition-none", !isOpen && "-rotate-90")} />
                                    <span className="truncate t-body-m text-a-text">{gi + 1} · {name}</span>
                                    <span className="shrink-0 t-caption text-a-text-3">{items.length} {items.length === 1 ? "video" : "videos"}</span>
                                  </button>
                                  <DropdownMenu>
                                    <DropdownMenuTrigger render={<AdminButton hierarchy="ghost" size="sm" iconOnly aria-label={`More for ${name}`} />}><MoreHorizontal className="size-3.5" /></DropdownMenuTrigger>
                                    <DropdownMenuContent align="end" className="w-44">
                                      <DropdownMenuItem onClick={() => (method === "folder" ? setFound((f) => f.filter((r) => r.module !== name)) : setLinks(""))}>Remove module</DropdownMenuItem>
                                      <DropdownMenuItem onClick={() => (setFound([]), setLinks(""), setSkipped([]))}>Start over</DropdownMenuItem>
                                    </DropdownMenuContent>
                                  </DropdownMenu>
                                </div>
                                <Collapse open={isOpen}>
                                  {items.map((r, i) => (
                                    <div key={i} className="flex h-[52px] items-center gap-2.5 border-t border-a-border px-2.5 transition-colors duration-300 hover:bg-a-hover">
                                      <GripVertical className="size-4 shrink-0 text-a-text-3" aria-hidden />
                                      <span className="min-w-0 flex-1 truncate t-body-m text-a-text">{r.name}</span>
                                      <span className="max-w-[45%] truncate t-caption text-a-text-3">{r.file?.name ?? r.link}</span>
                                    </div>
                                  ))}
                                </Collapse>
                              </section>
                            )
                          })}
                        </div>
                      </>
                    )}
                  </>
                )}
              </div>
            </div>

            <footer className="flex flex-wrap items-center gap-2 border-t border-a-border px-6 py-3.5">
              <AdminButton hierarchy="ghost" onClick={() => finish(true)}>Save as draft</AdminButton>
              <div className="ml-auto flex flex-wrap justify-end gap-2">
                {idx === 0 ? <AdminButton hierarchy="secondary" onClick={() => onOpenChange(false)}>Cancel</AdminButton> : <AdminButton hierarchy="secondary" onClick={() => go(STEPS[idx - 1].id, "back")}>Back</AdminButton>}
                <AdminButton data-tour="course-upload-button" onClick={next}>{step === "content" ? (method === "folder" && rows.length ? "Upload and create" : method === "links" && rows.length ? "Import and create" : "Create course") : <>Continue <ArrowRight /></>}</AdminButton>
              </div>
            </footer>
          </div>
        </DialogPrimitive.Popup>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}

/** Height-free open and close for a block: the grid row eases between 0 and its content, so nothing is measured in JS. */
function Collapse({ open, children }: { open: boolean; children: React.ReactNode }) {
  return (
    <div data-open={open} aria-hidden={!open} inert={!open} className="grid grid-rows-[0fr] transition-[grid-template-rows,opacity] duration-250 ease-out data-[open=true]:grid-rows-[1fr] max-sm:duration-200 not-data-[open=true]:opacity-0 motion-reduce:transition-none">
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  )
}

