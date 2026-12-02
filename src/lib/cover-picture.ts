"use client"

import { MIN_WIDTH, type Pic } from "@/lib/data/art"
import { readAsDataUrl } from "@/lib/images"

/** The most a picture may weigh once made smaller (as characters of its data URL). The prototype keeps pictures in the browser, which holds about 5 MB for everything. */
const MAX_CHARS = 420_000

/**
 * A picture for a cover or a thumbnail: read, checked and made smaller. It keeps the size it was sent at (`w`, `h`), so the screen can say
 * "May look soft" under SOFT_WIDTH. Rejects with a sentence the coach can read: not a picture, unreadable, narrower than MIN_WIDTH, or too big to keep.
 */
export async function coverFrom(file: File | string, { min = MIN_WIDTH }: { min?: number } = {}): Promise<Pic> {
  const url = typeof file === "string" ? file : await readAsDataUrl(file)
  if (!url.startsWith("data:image/")) throw new Error("This file isn't a picture. Use a PNG, JPG or WebP.")
  const img = new Image()
  img.src = url
  try {
    await img.decode()
  } catch {
    throw new Error("Couldn't open this picture. Try another file.")
  }
  const { width: w, height: h } = img
  if (w < min) throw new Error(`This picture is ${w} px wide. Use one at least ${min} px wide.`)
  for (const [max, quality] of [[1280, 0.76], [960, 0.7], [720, 0.66]] as const) {
    const s = Math.min(1, max / Math.max(w, h))
    const c = document.createElement("canvas")
    c.width = Math.round(w * s)
    c.height = Math.round(h * s)
    c.getContext("2d")?.drawImage(img, 0, 0, c.width, c.height)
    const src = c.toDataURL("image/jpeg", quality)
    if (src.length <= MAX_CHARS) return { src, w, h }
  }
  throw new Error("That picture is too big to keep here. Try a smaller one.")
}
