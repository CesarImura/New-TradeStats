import { useEffect, type RefObject } from "react"

/**
 * Moves the focus to a dialog as soon as it can take it. The coach provider keeps the page invisible until the saved theme
 * applies, and focus() does nothing on a hidden element: try again on each frame, for 5 s at most.
 * `yieldTo` is a dialog on top: once the focus is in there, leave it.
 */
export function useFocusOnceShown(ref: RefObject<HTMLElement | null>, yieldTo?: string) {
  useEffect(() => {
    let frame = 0
    const until = performance.now() + 5000
    const attempt = () => {
      const el = ref.current
      if (!el || el.contains(document.activeElement) || (yieldTo && document.activeElement?.closest(yieldTo))) return
      el.focus({ preventScroll: true })
      if (document.activeElement !== el && performance.now() < until) frame = requestAnimationFrame(attempt)
    }
    attempt()
    return () => cancelAnimationFrame(frame)
  }, [ref, yieldTo])
}
