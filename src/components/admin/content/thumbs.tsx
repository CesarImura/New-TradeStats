/** The series colours of a course in the admin, which keeps its own neutral look: the swatches of the Cover page and the tint behind the video player. */
export const COVER_TINTS = ["#f97316", "#0ea5e9", "#8b5cf6", "#10b981", "#e11d48"]
export const tintOf = (color: number) => COVER_TINTS[color % COVER_TINTS.length]
