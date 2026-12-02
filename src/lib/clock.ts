/**
 * One clock for the whole product demo: "now" is Wednesday 12 November 2025, 10:23, in the student's time zone (CET).
 * Change it here only.
 */
export const NOW = new Date(2025, 10, 12, 10, 23)
/** The same day as the ISO date other screens compare with (files, groups, coupons, competitions). */
export const TODAY_ISO = "2025-11-12"

const OPENED_AT = Date.now()
/** `NOW` plus the time this page has been open: for what is stamped when the person does something (a published version, a switch turned on). */
export const demoNow = () => new Date(NOW.getTime() + (Date.now() - OPENED_AT))
/** "Wednesday, 12 November": the greeting line of the student's Home. */
export const TODAY_LONG = `${NOW.toLocaleDateString("en-GB", { weekday: "long" })}, ${NOW.toLocaleDateString("en-GB", { day: "numeric", month: "long" })}`
