"use client"

import { useRef } from "react"
import { Trash2, Upload as UploadIcon } from "@/components/icons"
import { type Download, type Lesson } from "@/lib/data/learning"
import { toast } from "@/lib/toast"
import { AdminButton, EmptyState, FileItem } from "../ui"

/** The same limits as Downloads: no programs that run on their own, and nothing over 50 MB. */
const BLOCKED = new Set(["exe", "bat", "cmd", "msi", "sh", "dmg", "app", "jar", "scr", "com"])
const MAX_MB = 50
const sizeOf = (bytes: number) => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`)
const problemOf = (f: File, taken: Download[]) =>
  BLOCKED.has(f.name.split(".").pop()?.toLowerCase() ?? "") ? "This file type isn't allowed." : f.size > MAX_MB * 1024 * 1024 ? `This file is too large. The limit is ${MAX_MB} MB.` : taken.some((d) => d.name.toLowerCase() === f.name.toLowerCase()) ? "This lesson already has a file with this name." : ""

/** Lesson files (Figma 'Content · 05f Lesson · Files', 2088:827). */
export function FilesTab({ lesson, onChange, onUpdate }: { lesson: Lesson; onChange: (p: Partial<Lesson>) => void; onUpdate: (change: (l: Lesson) => Partial<Lesson>) => void }) {
  const input = useRef<HTMLInputElement>(null)
  // Figma Content 05f (the list) and 05h (one red notice per refused file: type, 50 MB, same name).
  const add = (files: File[]) => {
    if (!files.length) return
    // Simulated: with no connection nothing goes up, and the same files can be tried again.
    if (!navigator.onLine) return void toast.error("Couldn't add the file. Check your connection.", { action: { label: "Try again", onClick: () => add(files) } })
    const added: Download[] = []
    for (const f of files) {
      const problem = problemOf(f, [...lesson.downloads, ...added])
      if (problem) toast.error(`${f.name}: ${problem}`)
      else added.push({ name: f.name, size: sizeOf(f.size) })
    }
    if (!added.length) return
    onUpdate((l) => ({ downloads: [...l.downloads, ...added.filter((a) => !l.downloads.some((d) => d.name === a.name))] }))
    toast.success(added.length === 1 ? `${added[0].name} added.` : `${added.length} files added.`)
  }
  const remove = (at: number) => {
    const gone = lesson.downloads[at]
    onChange({ downloads: lesson.downloads.filter((_, i) => i !== at) })
    toast(`${gone.name} removed.`, { id: "files-undo", action: { label: "Undo", onClick: () => onUpdate((l) => (l.downloads.some((d) => d.name === gone.name) ? {} : { downloads: [...l.downloads.slice(0, at), gone, ...l.downloads.slice(at)] })) } })
  }
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <AdminButton hierarchy="secondary" onClick={() => input.current?.click()}>
          Add a file <UploadIcon />
        </AdminButton>
        <input ref={input} type="file" multiple aria-label="Lesson files" className="sr-only" tabIndex={-1} onChange={(e) => (add([...(e.target.files ?? [])]), (e.target.value = ""))} />
        <span className="t-caption text-a-text-3">Students download these under the video · up to {MAX_MB} MB each</span>
      </div>
      <ul className="grid gap-2">
        {lesson.downloads.map((d, i) => (
          <li key={d.name}>
            <FileItem name={d.name} meta={d.size} trailing={<AdminButton hierarchy="ghost" size="md" iconOnly aria-label={`Remove ${d.name}`} onClick={() => remove(i)}><Trash2 /></AdminButton>} />
          </li>
        ))}
        {lesson.downloads.length === 0 && <li><EmptyState compact title="No files on this lesson yet." /></li>}
      </ul>
    </div>
  )
}
