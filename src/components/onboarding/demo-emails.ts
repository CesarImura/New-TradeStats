/**
 * Prototype only: e-mails that show an error state of the sign-up (nothing is sent anywhere). The local part picks it:
 * `taken@…` already has an account (Create), `unknown@…` has none (Log in), `offline@…` fails to send the code once.
 * Listed in docs/onboarding-flow.md.
 */
export type DemoMail = "taken" | "unknown" | "offline"

export const demoMail = (email: string): DemoMail | undefined => {
  const local = email.trim().toLowerCase().split("@")[0]
  return local === "taken" || local === "unknown" || local === "offline" ? local : undefined
}

/** Prototype codes (Verify): 000000 doesn't match, 111111 expired, three misses lock the boxes until a new code is sent. */
export const CODE_WRONG = "000000"
export const CODE_EXPIRED = "111111"
export const MAX_TRIES = 3
