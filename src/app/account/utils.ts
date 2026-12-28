/** It took too long, came back twice or to another browser, or lost a cookie. */
const LOST_TRACK =
  "We lost track of your sign-in. Try again, and stay in this browser until you're back."

/** Codes that Better Auth adds to the address when signing in fails. */
const PROBLEMS = new Map([
  ['access_denied', 'You turned back before signing in. Nothing has changed.'],
  [
    'account_not_linked',
    "There's already an account with that email address. Sign in the way you did before, for example with your password.",
  ],
  [
    'email_not_found',
    "Google or Discord didn't give us an email address, and an account needs one. Add one there, or use a password here.",
  ],
  ['state_mismatch', LOST_TRACK],
  ['state_not_found', LOST_TRACK],
])

/** Why signing in with Google or Discord did not work, in player words. */
export function signInProblem(code?: string | string[]): string | undefined {
  if (code === undefined) return
  return (
    PROBLEMS.get(String(code)) ??
    "Signing in didn't work. Try again in a moment."
  )
}
