"use client"

import { readStored, setStored, useStored } from "@/lib/prototype-store"

/**
 * The coach's booking page (Calendly or similar): one address, set in Settings › General and in the Join editor, shown on the subscribe
 * page as "Book a call". We do not see the booking itself. Empty: the line is not shown.
 */
export const bookingUrlOk = (v: string) => /^https?:\/\/\S+$/.test(v.trim())

export function useBookingUrl(slug: string) {
  return useStored<string>(`${slug}:booking`, "")
}

export function saveBookingUrl(slug: string, url: string) {
  return setStored<string>(`${slug}:booking`, url, "")
}

/**
 * In the Join editor the link is a pending change, like the rest of the design: it is kept apart (null: nothing pending) and
 * goes live with Publish, so the Book a call button never shows on the real checkout before then. Settings › General saves it at once.
 */
const draftKey = (slug: string) => `${slug}:booking-draft`

export function useBookingDraft(slug: string) {
  return useStored<string | null>(draftKey(slug), null)
}

export function setBookingDraft(slug: string, url: string | null) {
  return setStored<string | null>(draftKey(slug), url, null)
}

/** What the editor shows in the field: the pending link, else the live one. */
export function useBookingEditing(slug: string) {
  const live = useBookingUrl(slug)
  const draft = useBookingDraft(slug)
  return { live, value: draft ?? live, dirty: draft !== null && draft.trim() !== live.trim() }
}

/** The link a page shows: in the editor's preview the pending one, for students only the live one. */
export function useShownBookingUrl(slug: string, preview: boolean) {
  const live = useBookingUrl(slug)
  const draft = useBookingDraft(slug)
  return preview && draft !== null ? draft : live
}

/** A link can be published when it is empty (the button goes away) or a full address. */
export const bookingPublishable = (v: string) => v.trim() === "" || bookingUrlOk(v)

/** Publish: the pending link goes live. Returns "none" when nothing was pending, "failed" when the browser refused it (the pending link stays). */
export function publishBooking(slug: string): "none" | "ok" | "failed" {
  const draft = readStored<string | null>(draftKey(slug), null)
  if (draft === null) return "none"
  if (!saveBookingUrl(slug, draft.trim())) return "failed"
  setBookingDraft(slug, null)
  return "ok"
}
