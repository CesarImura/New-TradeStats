"use client"

import { useSyncExternalStore } from "react"

/** What the demo panel decides for a screen: kept outside the product's own UI, and only while the page is open. */
export type PaymentResult = "paid" | "declined" | "bank"

let result: PaymentResult = "paid"
const listeners = new Set<() => void>()
const subscribe = (cb: () => void) => (listeners.add(cb), () => void listeners.delete(cb))

export const usePaymentResult = () => useSyncExternalStore(subscribe, () => result, () => "paid" as const)
export function setPaymentResult(next: PaymentResult) {
  result = next
  listeners.forEach((l) => l())
}
