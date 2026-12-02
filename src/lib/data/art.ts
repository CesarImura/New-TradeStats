/**
 * The picture of a course, a lesson or a file, in one model for the admin, the editor's widgets, the student side and the
 * sales page (Figma Admin / Cover and Admin / Lesson thumb, Components › Admin · 12 Covers).
 *
 * A course can keep one picture for every format (the master) and, where the master crops badly, its own picture for a
 * format. Each picture has a focal point, so a crop keeps what matters. With no picture the format shows the generated
 * cover (components/art/generated-art.tsx) in the course's series colour.
 */

export type ArtFormat = "card" | "wide" | "poster" | "square" | "mini" | "lesson"

/** The formats a coach can give a picture of its own. The master is the one every other format crops from. */
export const COVER_FORMATS = ["card", "wide", "poster", "square"] as const
export type CoverFormat = (typeof COVER_FORMATS)[number]

/** A point on a picture, in percent from the top left. 50/50 is the centre. */
export type Focus = { x: number; y: number }

/** How a picture sits in its place: "fill" crops around the focal point, "fit" shows the whole picture over a blurred copy of itself (Hotmart's way for a picture the wrong shape). */
export type Fit = "fill" | "fit"

/** A picture (a small JPEG as a data URL), where to keep when it is cropped, how it sits, and its size in pixels as it was sent. `stale` marks a place's own picture that was kept when the main one changed. */
export type Pic = { src: string; fit?: Fit; w?: number; h?: number; stale?: boolean } & Partial<Focus>

/** The two places the coach sees (Content v2): Horizontal (`wide`: card, course page, sales, mini) and Vertical (`poster`: shelf posters and the square tile). `card` and `square` stay readable for courses saved before. */
export type Place = "wide" | "poster"
export const PLACES: readonly Place[] = ["wide", "poster"]
export const PLACE_LABEL: Record<Place, { label: string; where: string; add: string }> = {
  wide: { label: "Horizontal", where: "Card, course page, sales page", add: "Add a horizontal version" },
  poster: { label: "Vertical", where: "Shelf posters and square tiles", add: "Add a vertical version" },
}
export const placeOf = (format: ArtFormat): Place => (format === "poster" || format === "square" ? "poster" : "wide")

/** Pictures narrower than this look soft on a big screen (a warning); narrower than the minimum are not taken. */
export const SOFT_WIDTH = 1280
export const MIN_WIDTH = 640

/** The pictures of a course: `master` for every format, and one of its own for a format that needs it. */
export type CourseArt = Partial<Record<"master" | CoverFormat, Pic>> & { fit?: Partial<Record<Place, Fit>> }

/** Width over height of each format, as in Figma (Card 387×170, Wide 16:9, Poster 2:3, Square, Mini 56×36, Lesson 16:9). */
export const FORMAT_RATIO: Record<ArtFormat, number> = { card: 387 / 170, wide: 16 / 9, poster: 2 / 3, square: 1, mini: 56 / 36, lesson: 16 / 9 }

export const FORMAT_LABEL: Record<CoverFormat, { label: string; where: string }> = {
  card: { label: "Card", where: "Content grid, student course list, sales page" },
  wide: { label: "Wide 16:9", where: "Course page, lists with a side picture" },
  poster: { label: "Poster 2:3", where: "Posters and shelves on the student home" },
  square: { label: "Square", where: "Square tiles on the student home" },
}

/** The picture to show for a format: its own, else the master, else the old single `cover`. Empty: the generated cover. */
export function picFor(source: { art?: CourseArt; cover?: string }, format: ArtFormat): Pic | undefined {
  if (format === "lesson") return undefined
  const place = placeOf(format)
  const own = source.art?.[place] ?? source.art?.[format as CoverFormat]
  if (own?.src) return own
  const master = source.art?.master
  const fit = source.art?.fit?.[place]
  if (master?.src) return fit ? { ...master, fit } : master
  return source.cover ? { src: source.cover } : undefined
}

/** What `object-position` takes for a focal point. */
export const focusOf = (pic?: Pic) => `${pic?.x ?? 50}% ${pic?.y ?? 50}%`
