"use client"

import { useSyncExternalStore } from "react"
import { toast } from "@/lib/toast"
import { demoNow } from "@/lib/clock"
import type { CustomPage, MenuId, ModuleId, Wording } from "@/lib/data/coaches"
import type { CoursePageDraft } from "@/lib/data/course-page"
import type { JoinDraft } from "@/lib/data/join"
import type { HomeLayouts, PageLayouts } from "@/lib/widgets/layout"
import type { CoachTheme, Mode, Palette } from "@/lib/theme/types"

/**
 * Prototype-only persistence, standing in for the backend. Per coach it keeps:
 * - published: what students see
 * - draft: unpublished edits from the design editor (null = none)
 * - history: earlier published versions, newest first
 * Everything lives in localStorage, so the editor and its preview frame
 * (a separate document) stay in sync through storage events. localStorage holds
 * about 5 MB per site: a write that doesn't fit is reported (toast + `false`)
 * instead of looking saved, and history keeps each picture once (see `pack`).
 */

export type ThemeDraft = Partial<Omit<CoachTheme, "nav" | "fonts" | "palettes">> & {
  nav?: Partial<CoachTheme["nav"]>
  fonts?: Partial<CoachTheme["fonts"]>
  /** Single palette colours changed per mode (prototype: the template palette editor). */
  palettes?: Partial<Record<Mode, Partial<Palette>>>
  /** The coach's profit and loss colours; empty strings = use the template's. */
  trading?: CoachTheme["trading"]
}

export type ContentDraft = {
  name?: string
  tagline?: string
  mark?: string
  logo?: string // data URL of the uploaded logo
  wording?: Partial<Wording>
  menu?: MenuId[]
  customPages?: CustomPage[]
  modules?: Partial<Record<ModuleId, boolean>>
  /** Older drafts kept only Home here; it now lives in pages.home. */
  home?: HomeLayouts
  pages?: PageLayouts
  /** The screens people join through (log in, sign up, subscribe): their words, layout and own look. */
  join?: JoinDraft
  /** The page inside a course (Design → Course). */
  coursePage?: CoursePageDraft
}

export type Overrides = { theme: ThemeDraft; content: ContentDraft }
export type Version = { at: string; label: string; snapshot: Overrides }

export const EMPTY: Overrides = { theme: {}, content: {} }

const k = {
  pub: (s: string) => `proto:pub:${s}`,
  draft: (s: string) => `proto:draft:${s}`,
  history: (s: string) => `proto:history:${s}`,
  images: (s: string) => `proto:images:${s}`,
}

const listeners = new Set<() => void>()
const cache = new Map<string, { raw: string | null; value: unknown }>()

function read<T>(key: string, fallback: T): T {
  let raw: string | null = null
  try {
    raw = localStorage.getItem(key)
  } catch {}
  // Nothing saved: hand back the fallback itself, so a fallback that follows other
  // data (e.g. the catalog seeded from setup uploads) isn't frozen at first read.
  if (raw == null) return fallback
  const hit = cache.get(key)
  if (hit && hit.raw === raw) return hit.value as T
  let value: T = fallback
  try {
    value = sane(key, JSON.parse(raw), fallback)
  } catch {}
  cache.set(key, { raw, value })
  return value
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v)

/**
 * Data saved by an older prototype (or edited by hand) can have another shape.
 * Keep what still fits and fall back where it doesn't, so a page gets data of
 * the type it expects instead of breaking.
 */
function sane<T>(key: string, value: unknown, fallback: T): T {
  if (key.startsWith("proto:pub:") || key.startsWith("proto:draft:")) {
    if (!isObject(value)) return fallback
    return { ...value, theme: isObject(value.theme) ? value.theme : {}, content: isObject(value.content) ? value.content : {} } as T
  }
  if (key.startsWith("proto:history:")) return (Array.isArray(value) ? value.filter((v) => isObject(v) && isObject(v.snapshot)) : fallback) as T
  if (Array.isArray(fallback) && !Array.isArray(value)) return fallback
  if (isObject(fallback) && !isObject(value)) return fallback
  return value as T
}

let warnedAt = 0
function warnFull() {
  if (Date.now() - warnedAt < 4000) return
  warnedAt = Date.now()
  toast.error("Couldn't save: the browser's storage is full", {
    description: "Your last change wasn't kept. Remove a large picture, or reset this community from the demo settings, then try again.",
  })
}

/** Saves `value` (null removes it). Returns false, and tells the coach, when the browser refuses it. */
function write(key: string, value: unknown, { quiet = false } = {}) {
  let ok = true
  try {
    if (value === null || value === undefined) localStorage.removeItem(key)
    else localStorage.setItem(key, JSON.stringify(value))
  } catch {
    ok = false
    if (!quiet) warnFull()
  }
  // Listeners re-read storage, so after a failed write the screen shows what is really saved.
  listeners.forEach((l) => l())
  return ok
}

function subscribe(cb: () => void) {
  listeners.add(cb)
  const onStorage = (e: StorageEvent) => e.key?.startsWith("proto:") && cb()
  window.addEventListener("storage", onStorage)
  return () => {
    listeners.delete(cb)
    window.removeEventListener("storage", onStorage)
  }
}

function useKey<T>(key: string, fallback: T): T {
  return useSyncExternalStore(subscribe, () => read(key, fallback), () => fallback)
}

// ---------- reads

export function usePublished(slug: string) {
  return useKey<Overrides>(k.pub(slug), EMPTY)
}

export function useDraft(slug: string) {
  return useKey<Overrides | null>(k.draft(slug), null)
}

/** What a page shows: the draft in the editor's preview, otherwise the published design. */
export function useOverrides(slug: string, source: "published" | "draft") {
  const pub = usePublished(slug)
  const draft = useDraft(slug)
  return source === "draft" ? (draft ?? pub) : pub
}

const NO_IMAGES: Record<string, string> = {}
const unpacked = new WeakMap<Version[], { images: Record<string, string>; value: Version[] }>()

/** Earlier published versions, newest first, with their pictures put back. */
export function useHistory(slug: string) {
  const stored = useKey<Version[]>(k.history(slug), [])
  const images = useKey(k.images(slug), NO_IMAGES)
  const hit = unpacked.get(stored)
  if (hit && hit.images === images) return hit.value
  const value = stored.map((v) => ({ ...v, snapshot: unpack(v.snapshot, images) }))
  unpacked.set(stored, { images, value })
  return value
}

// ---------- pictures in history

/**
 * Each version in history is a whole design, and designs carry pictures as data
 * URLs (logo, background, content widgets). Copying them into every version would
 * fill localStorage after a few publishes, so history stores each picture once,
 * under `proto:images:<slug>`, and versions point to it by a short id.
 */
const REF = "proto-img:"

function idOf(text: string) {
  // FNV-1a over the whole string, plus its length: plenty to tell a coach's pictures apart.
  let h = 0x811c9dc5
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193)
  return `${(h >>> 0).toString(36)}${text.length.toString(36)}`
}

function mapStrings<T>(value: T, fn: (s: string) => string): T {
  if (typeof value === "string") return fn(value) as T
  if (Array.isArray(value)) return value.map((v) => mapStrings(v, fn)) as T
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([key, v]) => [key, mapStrings(v, fn)])) as T
  return value
}

function pack(snapshot: Overrides, images: Record<string, string>) {
  return mapStrings(snapshot, (s) => {
    if (!s.startsWith("data:") || s.length < 512) return s
    const id = idOf(s)
    images[id] = s
    return REF + id
  })
}

function unpack(snapshot: Overrides, images: Record<string, string>) {
  return mapStrings(snapshot, (s) => (s.startsWith(REF) ? (images[s.slice(REF.length)] ?? "") : s))
}

// ---------- writes

export function mergeOverrides(base: Overrides, patch: Partial<Overrides>): Overrides {
  const t = patch.theme ?? {}
  const c = patch.content ?? {}
  return {
    theme: {
      ...base.theme,
      ...t,
      nav: { ...base.theme.nav, ...t.nav },
      fonts: { ...base.theme.fonts, ...t.fonts },
      palettes: { light: { ...base.theme.palettes?.light, ...t.palettes?.light }, dark: { ...base.theme.palettes?.dark, ...t.palettes?.dark } },
    },
    content: {
      ...base.content,
      ...c,
      wording: { ...base.content.wording, ...c.wording },
      modules: { ...base.content.modules, ...c.modules },
    },
  }
}

/** Saves the working copy. Returns false when the browser refused it (and the coach was told): the draft is then as it was. */
export function setDraft(slug: string, next: Overrides | null) {
  return write(k.draft(slug), next)
}

/**
 * Makes the draft live and keeps the design it replaces in history (up to 12).
 * Returns false when nothing could be published: the draft is then left as it was.
 * If history doesn't fit, its oldest versions are dropped first.
 */
export function publish(slug: string, label = "Published") {
  const draft = read<Overrides | null>(k.draft(slug), null)
  if (!draft) return false
  const pub = read<Overrides>(k.pub(slug), EMPTY)
  const oldImages = read<Record<string, string>>(k.images(slug), NO_IMAGES)
  const old = read<Version[]>(k.history(slug), []).map((v) => ({ ...v, snapshot: unpack(v.snapshot, oldImages) }))
  const versions = [{ at: demoNow().toISOString(), label, snapshot: pub }, ...old].slice(0, 12)

  // What students see comes first. If it doesn't fit, make room by dropping history.
  if (!write(k.pub(slug), draft, { quiet: true })) {
    write(k.history(slug), null, { quiet: true })
    write(k.images(slug), null, { quiet: true })
    if (!write(k.pub(slug), draft)) return false
    versions.length = 1
  }
  writeHistory(slug, versions)
  write(k.draft(slug), null)
  return true
}

/** Keeps a design in Earlier versions without publishing it (before switching looks, say). */
export function keepVersion(slug: string, label: string, snapshot: Overrides) {
  const oldImages = read<Record<string, string>>(k.images(slug), NO_IMAGES)
  const old = read<Version[]>(k.history(slug), []).map((v) => ({ ...v, snapshot: unpack(v.snapshot, oldImages) }))
  writeHistory(slug, [{ at: demoNow().toISOString(), label, snapshot }, ...old].slice(0, 12))
}

/** Keeps as many versions as fit, newest first, with only the pictures they use. */
function writeHistory(slug: string, versions: Version[]) {
  for (let n = versions.length; n > 0; n--) {
    const images: Record<string, string> = {}
    const packed = versions.slice(0, n).map((v) => ({ ...v, snapshot: pack(v.snapshot, images) }))
    if (write(k.images(slug), images, { quiet: true }) && write(k.history(slug), packed, { quiet: true })) break
    if (n === 1) {
      write(k.history(slug), null, { quiet: true })
      write(k.images(slug), null, { quiet: true })
    }
  }
}

/** Prototype bar: change the live design directly, or reset a coach (null). */
export function patchPublishedTheme(slug: string, patch: ThemeDraft | null) {
  if (patch === null) {
    ;[k.pub(slug), k.draft(slug), k.history(slug), k.images(slug)].forEach((key) => write(key, null))
    return
  }
  const pub = read<Overrides>(k.pub(slug), EMPTY)
  write(k.pub(slug), mergeOverrides(pub, { theme: patch }))
  const draft = read<Overrides | null>(k.draft(slug), null)
  if (draft) write(k.draft(slug), mergeOverrides(draft, { theme: patch }))
}

/** Start page: save edits straight to the live design (and any open draft). */
export function patchPublished(slug: string, patch: Partial<Overrides>) {
  write(k.pub(slug), mergeOverrides(read<Overrides>(k.pub(slug), EMPTY), patch))
  const draft = read<Overrides | null>(k.draft(slug), null)
  if (draft) write(k.draft(slug), mergeOverrides(draft, patch))
}

// ---------- other stored data (courses, calendar, student activity)

/**
 * Any other prototype data, under `proto:<key>`. `fallback` must be a stable
 * value (a module constant), since it is returned as-is until something is saved.
 */
export function useStored<T>(key: string, fallback: T): T {
  return useKey<T>(`proto:${key}`, fallback)
}

/** Read `proto:<key>` straight from storage: for effects that run before useStored has hydrated (its first render is the fallback). */
export function readStored<T>(key: string, fallback: T): T {
  return read<T>(`proto:${key}`, fallback)
}

/** Save under `proto:<key>`; pass a function to update from the current value. Returns false when the browser refused it (and the coach was told). */
export function setStored<T>(key: string, value: T | ((current: T) => T), fallback?: T) {
  const next = typeof value === "function" ? (value as (c: T) => T)(read<T>(`proto:${key}`, fallback as T)) : value
  return write(`proto:${key}`, next)
}
