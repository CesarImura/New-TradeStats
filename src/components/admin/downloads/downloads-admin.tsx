"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { Download, MoreHorizontal, RotateCcw, Trash2, Upload } from "@/components/icons"
import { toast } from "@/lib/toast"
import { useCoach } from "@/components/coach/coach-provider"
import { Checkbox } from "@/components/ui/checkbox"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Switch } from "@/components/ui/switch"
import { useTiers } from "@/lib/data/access"
import { DOWNLOAD_CATEGORIES, canDownload, categoryLabel, daysAgo, saveDownloads, shortDate, todayIso, useDownloads, type DownloadCategory, type DownloadFile, type DownloadItem } from "@/lib/data/downloads"
import { useCatalog } from "@/lib/data/learning"
import { cn } from "@/lib/utils"
import { PageHeader } from "../kit"
import { AdminSelect, AdminButton, AdminDrawer, AdminField, AdminFilter, AdminSearch, AdminSegmented, AdminTable, AdminTableFooter, AdminTableHead, AdminTabs, AdminTd, AdminTh, AdminToolbar, AdminTr, Callout, Dropzone, EmptyState, FileIcon, FileItem, Tag, adminControl } from "../ui"

const TYPES: Record<string, string> = {
  pdf: "PDF",
  doc: "Word",
  docx: "Word",
  xls: "Excel",
  xlsx: "Excel",
  csv: "CSV",
  zip: "Zip",
  pine: "Pine Script",
  ex4: "MetaTrader 4",
  ex5: "MetaTrader 5",
  mq4: "MetaTrader 4",
  mq5: "MetaTrader 5",
  ntwtemplate: "NinjaTrader template",
  png: "Image",
  jpg: "Image",
}

/** What the simulated upload refuses (Figma Downloads 02c and 02d): programs that run on their own, and anything over the limit. */
const BLOCKED = new Set(["exe", "bat", "cmd", "msi", "sh", "dmg", "app", "jar", "scr", "com"])
const MAX_MB = 50
const problemOf = (f: File) =>
  BLOCKED.has(f.name.split(".").pop()?.toLowerCase() ?? "") ? "This file type isn't allowed · use a PDF, Zip or script" : f.size === 0 ? "This file is empty · choose another" : f.size > MAX_MB * 1024 * 1024 ? `Too large · max ${MAX_MB} MB, try a Zip` : ""
/** Versions are numbers and dots ("1.0", "2.4.1"). */
const VERSION = /^\d+(\.\d+)*$/
const TITLE_MAX = 80
const sizeOf = (bytes: number) => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`)
const fileOf = (f: File): DownloadFile => ({ name: f.name, size: sizeOf(f.size), type: TYPES[f.name.split(".").pop()?.toLowerCase() ?? ""] ?? "File" })
const ago = (iso: string) => {
  const d = Math.max(0, daysAgo(iso))
  return d === 0 ? "today" : d < 7 ? `${d} d ago` : d < 30 ? `${Math.floor(d / 7)} w ago` : `${Math.floor(d / 30)} mo ago`
}
const count = (id: string) => ([...id].reduce((n, c) => n + c.charCodeAt(0), 0) * 7) % 400 + 14
/** One tab per category, in the words the Category column and the upload form use, then the files that come from lessons. */
const HEAD = "!h-[34px] !text-[11px] !leading-[14px]"
const TABS = [{ id: "all", label: "All" }, ...DOWNLOAD_CATEGORIES.map((c) => ({ id: c.id as string, label: c.label })), { id: "lesson", label: "Lesson files" }]

type Row = { id: string; title: string; sub: string; name: string; tag: string; version: string; who: string; whoIds: string[]; updated: string; date: string; downloads: number; item?: DownloadItem; course?: string }

/** Downloads (Figma 532:7152, 01 List, 02 Upload a file, 03 No files yet): files beyond the ones attached to a lesson, and the lesson files from Content. Figma 'Downloads · 01 List'. */
export function DownloadsAdmin() {
  const { coach, base } = useCoach()
  const items = useDownloads(coach)
  const catalog = useCatalog(coach)
  const tiers = useTiers(coach)
  const [tab, setTab] = useState<string>("all")
  const [q, setQ] = useState("")
  const [tierSel, setTierSel] = useState("all")
  const [editing, setEditing] = useState<DownloadItem | "new" | null>(null)
  // The listed tiers are the lowest that get the file, so the column names the lowest one and says "and up" when pricier tiers get it too.
  // A tier that was deleted or never existed here is left out instead of showing its id.
  const tierName = (d: DownloadItem) => {
    if (d.tiers.length === 0) return "Everyone"
    const at = d.tiers.map((id) => tiers.findIndex((t) => t.id === id)).filter((i) => i >= 0)
    if (at.length === 0) return "No tier yet"
    const low = Math.min(...at)
    return `${tiers[low].name}${low < tiers.length - 1 ? " and up" : ""}`
  }

  const own: Row[] = items.map((d) => ({ id: d.id, title: d.title, sub: d.file.type, name: d.file.name, tag: categoryLabel(d.category), version: `v${d.version}`, who: tierName(d), whoIds: d.tiers, updated: ago(d.updated), date: shortDate(d.updated), downloads: d.downloads ?? count(d.id), item: d }))
  // Only what students can open: published lessons of published courses (a draft or archived one would say "All tiers" for a file nobody can get).
  const lesson: Row[] = catalog.courses
    .filter((c) => c.status === "published")
    .flatMap((c) =>
      c.modules.flatMap((m) =>
        m.lessons.filter((l) => l.status === "published").flatMap((l) => l.downloads.map((f, k) => ({ id: `${l.id}-${k}`, title: f.name.replace(/\.[^.]+$/, ""), sub: `${TYPES[f.name.split(".").pop()?.toLowerCase() ?? ""] ?? "File"} · from ${c.title} · ${l.title}`, name: f.name, tag: "Lesson file", version: "—", who: "All tiers", whoIds: [], updated: "—", date: "", downloads: count(l.id), course: c.id }))),
      ),
    )
  const all = [...own, ...lesson]
  const rows = all.filter((r) => {
    const g = r.item ? r.item.category : "lesson"
    return (tab === "all" || tab === g) && (tierSel === "all" || canDownload({ tiers: r.whoIds }, tierSel, tiers.map((t) => t.id))) && (!q.trim() || `${r.title} ${r.name}`.toLowerCase().includes(q.trim().toLowerCase()))
  })
  const remove = (d: DownloadItem) => {
    saveDownloads(coach, (l) => l.filter((x) => x.id !== d.id))
    toast(`${d.title} deleted`, { action: { label: "Undo", onClick: () => saveDownloads(coach, (l) => [d, ...l]) } })
  }
  const upload = (hierarchy?: "secondary") => <AdminButton hierarchy={hierarchy} onClick={() => setEditing("new")}>Upload a file <Upload /></AdminButton>

  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-4">
      <PageHeader title="Downloads" text={all.length === 0 ? "No files yet" : `Files students can download · ${all.length} files · ${all.reduce((n, r) => n + r.downloads, 0).toLocaleString("en")} downloads this month`} actions={upload(all.length === 0 ? "secondary" : undefined)} />
      {!coach.modules.downloads && (
        <Callout tone="warning" action={<AdminButton nativeButton={false} render={<Link href={`${base}/design`} />} hierarchy="secondary" size="md">Review</AdminButton>}>
          Downloads is switched off, so students don&apos;t see it yet.
        </Callout>
      )}

      {all.length === 0 ? (
        <EmptyState icon={Download} title="No files yet" description="Share indicators, templates and worksheets. Students get a notification when you add one." actions={upload()} />
      ) : (
        <>
          <AdminToolbar>
            <AdminTabs label="Category" tabs={TABS.map((t) => ({ ...t, count: t.id === "all" ? all.length : all.filter((r) => (r.item ? r.item.category : "lesson") === t.id).length }))} value={tab} onChange={setTab} />
            <div className="flex-1" />
            <AdminSearch value={q} onChange={setQ} placeholder="Search files" hint="⌘K" />
            <AdminFilter ariaLabel="Tier" value={tierSel} onValueChange={setTierSel} options={[{ value: "all", label: "All tiers" }, ...tiers.map((t) => ({ value: t.id, label: t.name }))]} />
          </AdminToolbar>
          {rows.length === 0 ? (
            <EmptyState icon={Download} title="No files match" description="Clear the search or the filters." />
          ) : (
            <AdminTable minWidth={980} footer={<AdminTableFooter>Lesson files come from Content, in course order</AdminTableFooter>}>
              <AdminTableHead>
                {/* Figma Downloads 01: head 34px with the Micro (11px) label; columns 148, 87, 118, 106, 106 and 28 wide with 16px between. */}
                <AdminTh className={HEAD}>File</AdminTh>
                <AdminTh width={164} className={HEAD}>Category</AdminTh>
                <AdminTh width={103} className={HEAD}>Version</AdminTh>
                <AdminTh width={134} className={HEAD}>Who gets it</AdminTh>
                <AdminTh width={122} className={HEAD}>Updated</AdminTh>
                <AdminTh width={122} align="end" className={HEAD}>Downloads</AdminTh>
                <AdminTh width={48} className={HEAD} />
              </AdminTableHead>
              <tbody>
                {rows.map((r) => (
                  <AdminTr key={r.id}>
                    <AdminTd>
                      <div className="flex min-w-0 items-center gap-3">
                        <FileIcon name={r.name} size="md" />
                        <div className="grid min-w-0 gap-0.5">
                          <span className="truncate t-body-m text-a-text">{r.title}</span>
                          <span className="truncate t-caption text-a-text-2">{r.sub}</span>
                        </div>
                      </div>
                    </AdminTd>
                    <AdminTd><Tag className="h-[22px] !text-[11px] !leading-[14px] !font-normal">{r.tag}</Tag></AdminTd>
                    <AdminTd className="tabular-nums">{r.version}</AdminTd>
                    <AdminTd className="truncate">{r.who}</AdminTd>
                    <AdminTd className="whitespace-nowrap text-a-text-3" title={r.date || undefined}>{r.updated}</AdminTd>
                    <AdminTd align="end" className="tabular-nums">{r.downloads.toLocaleString("en")}</AdminTd>
                    <AdminTd align="end">
                      <DropdownMenu>
                        <DropdownMenuTrigger render={<AdminButton hierarchy="ghost" size="md" iconOnly aria-label={`Actions for ${r.title}`} className="text-a-text" />}><MoreHorizontal /></DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          {r.item ? (
                            <>
                              <DropdownMenuItem onClick={() => setEditing(r.item!)}>Edit</DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem variant="destructive" onClick={() => remove(r.item!)}><Trash2 /> Delete</DropdownMenuItem>
                            </>
                          ) : (
                            <DropdownMenuItem render={<Link href={`${base}/content${r.course ? `/${r.course}` : ""}`} />}>Open in Content</DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </AdminTd>
                  </AdminTr>
                ))}
              </tbody>
            </AdminTable>
          )}
        </>
      )}

      {editing && <UploadDrawer key={editing === "new" ? "new" : editing.id} item={editing === "new" ? undefined : editing} onClose={() => setEditing(null)} />}
    </div>
  )
}

/** Downloads · 02 Upload a file (Figma 1485:100254): the file first, then what it is and who gets it. Figma 'Downloads · 02 Upload a file'. */
function UploadDrawer({ item, onClose }: { item?: DownloadItem; onClose: () => void }) {
  const { coach } = useCoach()
  const tiers = useTiers(coach)
  const [open, setOpen] = useState(true)
  const [title, setTitle] = useState(item?.title ?? "")
  const [description, setDescription] = useState(item?.description ?? "")
  const [category, setCategory] = useState<DownloadCategory>(item?.category ?? "indicators")
  const [version, setVersion] = useState(item?.version ?? "1.0")
  const [chosen, setChosen] = useState<string[]>(item?.tiers ?? [])
  const [pick, setPick] = useState((item?.tiers.length ?? 0) > 0)
  const [file, setFile] = useState<DownloadFile | undefined>(item?.file)
  const [notify, setNotify] = useState(item?.notify ?? true)
  const [problem, setProblem] = useState("")
  const [phase, setPhase] = useState<"idle" | "uploading" | "failed">("idle")
  const [progress, setProgress] = useState(0)
  const timer = useRef<ReturnType<typeof setInterval> | null>(null)
  // The title taken from the file name follows the file; one the coach typed stays.
  const autoTitle = useRef("")
  useEffect(() => () => { if (timer.current) clearInterval(timer.current) }, [])
  const others = useDownloads(coach)
  // The same name already in Downloads is allowed (a second copy), but the coach is told before it happens.
  const twin = file && !problem && file !== item?.file ? others.find((x) => x.file.name === file.name && x.id !== item?.id) : undefined
  const take = (f?: File) => {
    if (!f) return
    setFile(fileOf(f))
    setProblem(problemOf(f))
    setPhase("idle")
    if (!title.trim() || title === autoTitle.current) {
      autoTitle.current = f.name.replace(/\.[^.]+$/, "")
      setTitle(autoTitle.current)
    }
  }
  const clearFile = () => (setFile(undefined), setProblem(""), setPhase("idle"), setProgress(0))
  const badVersion = version.trim() !== "" && !VERSION.test(version.trim())
  const missing = !title.trim() || !file || !!problem || badVersion || (pick && chosen.length === 0)
  const close = () => {
    if (timer.current) clearInterval(timer.current)
    setOpen(false)
    setTimeout(onClose, 250)
  }
  const commit = () => {
    if (!file) return
    const next: DownloadItem = { id: item?.id ?? `d${Date.now()}`, title: title.trim(), description: description.trim(), category, file, version: version.trim() || "1.0", updated: todayIso(), downloads: item ? item.downloads : 0, tiers: pick ? chosen : [], cover: item?.cover ?? Math.floor(Math.random() * 5), notify }
    saveDownloads(coach, (l) => (item ? l.map((x) => (x.id === item.id ? next : x)) : [next, ...l]))
    toast(item ? `${next.title} updated` : `${next.title} added`, { description: notify ? "Students get a notification." : undefined })
    close()
  }
  // Simulated upload: the bar runs, and it stops at 64% when the browser is offline or the file name says "fail", so the failed state can be tried.
  const save = () => {
    if (missing || !file) return
    if (file === item?.file) return commit()
    setPhase("uploading")
    setProgress(0)
    const fails = !navigator.onLine || /fail/i.test(file.name)
    let at = 0
    timer.current = setInterval(() => {
      at = Math.min(100, at + 9)
      if (fails && at >= 64) {
        if (timer.current) clearInterval(timer.current)
        setProgress(64)
        setPhase("failed")
        return
      }
      setProgress(at)
      if (at >= 100) {
        if (timer.current) clearInterval(timer.current)
        setTimeout(commit, 200)
      }
    }, 110)
  }

  return (
    <AdminDrawer
      open={open}
      onOpenChange={(o) => !o && close()}
      title={item ? "Edit file" : "Upload a file"}
      className="sm:data-[side=right]:w-[480px]"
      bodyClassName="gap-5"
      footer={
        <div className="flex w-full items-center gap-2">
          <AdminButton hierarchy="ghost" onClick={close}>Cancel</AdminButton>
          <span aria-hidden className="h-px min-w-px flex-1" />
          <AdminButton disabled={missing || phase === "uploading"} onClick={save}>{phase === "failed" ? "Try again" : item ? "Save" : "Upload"}</AdminButton>
        </div>
      }>
      {file ? (
        <FileItem
          name={file.name}
          meta={file.size}
          status={problem || phase === "failed" ? "error" : phase === "uploading" ? "uploading" : "done"}
          statusText={problem || (phase === "failed" ? "Upload failed · check your connection" : file !== item?.file && phase === "idle" ? "Ready to upload" : undefined)}
          progress={phase === "idle" ? undefined : progress}
          trailing={phase === "uploading" ? undefined : phase === "failed" ? <AdminButton hierarchy="ghost" size="md" iconOnly aria-label={`Try ${file.name} again`} onClick={save}><RotateCcw /></AdminButton> : <AdminButton hierarchy="ghost" size="md" iconOnly aria-label={`Remove ${file.name}`} onClick={clearFile}><Trash2 /></AdminButton>}
        />
      ) : (
        <Dropzone title="Drop a file here, or click to choose" hint={`Up to ${MAX_MB} MB.`} onFiles={(f) => take(f[0])} />
      )}
      {twin && <Callout tone="warning">{twin.file.name} is already in Downloads (v{twin.version}). Uploading adds a second file.</Callout>}
      <hr className="m-0 h-px shrink-0 border-0 bg-a-border-subtle" />
      <div className="flex flex-col gap-4">
        <AdminField label="Title">
          <input value={title} maxLength={TITLE_MAX} onChange={(e) => setTitle(e.target.value)} placeholder="Session levels indicator" className={cn(adminControl, "h-11")} />
        </AdminField>
        <AdminField label="Description">
          <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What it is and how to use it" className={cn(adminControl, "h-11")} />
        </AdminField>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="grid gap-1.5">
            <span className="t-caption text-a-text">Category</span>
            <AdminSelect ariaLabel="Category" value={category} onValueChange={(v) => setCategory(v as DownloadCategory)} options={DOWNLOAD_CATEGORIES.map((c) => ({ value: c.id, label: c.label }))} />
          </div>
          <AdminField label="Version" error={badVersion ? "Use numbers and dots, like 1.2" : undefined}>
            <input value={`v${version}`} onChange={(e) => setVersion(e.target.value.replace(/^v+/i, ""))} inputMode="decimal" className={cn(adminControl, "h-11 tabular-nums")} />
          </AdminField>
        </div>
      </div>
      <hr className="m-0 h-px shrink-0 border-0 bg-a-border-subtle" />
      <div className="flex flex-col gap-4">
        <div className="grid gap-1.5">
          <span className="t-caption text-a-text">Who gets it</span>
          <AdminSegmented label="Who gets it" value={pick ? "tiers" : "all"} onChange={(v) => setPick(v === "tiers")} options={[{ value: "all", label: "Everyone" }, { value: "tiers", label: "Pick tiers" }]} />
          {pick && (
            <div className="grid gap-2 pt-1">
              {tiers.map((t) => (
                <label key={t.id} className="flex items-center gap-2.5 t-body-m text-a-text">
                  <Checkbox checked={chosen.includes(t.id)} onCheckedChange={(v) => setChosen((c) => (v ? [...c, t.id] : c.filter((x) => x !== t.id)))} />
                  {t.name}
                </label>
              ))}
              <span className="t-caption text-a-text-2">Higher tiers get it too. Lower tiers see it locked.</span>
            </div>
          )}
        </div>
        <label className="flex items-center justify-between gap-6">
          <span className="grid gap-0.5">
            <span className="t-body-m text-a-text">Notify students</span>
            <span className="t-caption text-a-text-2">A notification says it is new or updated</span>
          </span>
          <Switch checked={notify} onCheckedChange={setNotify} />
        </label>
      </div>
    </AdminDrawer>
  )
}
