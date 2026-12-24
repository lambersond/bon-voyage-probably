/** It took too long, came back twice or to another browser, or lost a cookie. */
const LOST_TRACK =
  'We lost track of that. Try again, and stay in this browser until you are back.'

/** Codes that Better Auth adds to the address when signing in fails. */
const PROBLEMS = new Map([
  ['access_denied', 'You turned back before signing in. Nothing has changed.'],
  [
    'account_not_linked',
    'That email address has an account already. Sign in the way you made it, such as with its password.',
  ],
  [
    'email_not_found',
    'We were not told an email address, and an account needs one. Add one over there, or use a password here.',
  ],
  ['state_mismatch', LOST_TRACK],
  ['state_not_found', LOST_TRACK],
])

/** Why signing in with Google or Discord did not work, in player words. */
export function signInProblem(code?: string | string[]): string | undefined {
  if (code === undefined) return
  return (
    PROBLEMS.get(String(code)) ??
    'Signing in did not work. Try again in a moment.'
  )
}
