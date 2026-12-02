/**
 * Simulated upload failure (no backend): a file whose name has "fail" or "offline" in it
 * loses its connection, so the "Upload failed · connection lost" state and Try again can be seen.
 * Documented in docs/editor-menu-style.md.
 */
export const simulatedUploadFail = (file: File) => /fail|offline/i.test(file.name)

export const UPLOAD_FAILED = "Upload failed · connection lost"
