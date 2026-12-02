"use client"

import { useRef } from "react"
import { toast } from "@/lib/toast"

/**
 * For a title that is saved as you type: when the field is left with a new name, a toast offers to take the rename back.
 * A name cannot be left empty: the old one comes back and `empty` says why.
 * Spread the result on the input (`onFocus`, `onBlur`).
 */
export function useRenameUndo(title: string, rename: (title: string) => void, empty = "A lesson needs a name.") {
  const before = useRef(title)
  return {
    onFocus: () => {
      before.current = title
    },
    onBlur: () => {
      const was = before.current
      if (!title.trim()) {
        if (was.trim()) {
          rename(was)
          toast.error(empty)
        }
        return
      }
      if (title === was) return
      toast(`Renamed to “${title}”.`, { action: { label: "Undo", onClick: () => rename(was) } })
    },
  }
}
