import { useState, useTransition } from 'react'
import type { AuthAnswer, AuthProblem } from './types'

const OFFLINE = 'The shore office is not answering. Try again in a moment.'

/** For answers that do not say what to do about them. */
const PROBLEMS = new Map([
  [
    'SESSION_EXPIRED',
    'You signed in more than a day ago, so we have to be sure that it is you. Sign out, sign in again, and come back here.',
  ],
  ['UNAUTHORIZED', 'You are not signed in any more. Reload the page.'],
  [
    'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL',
    'That email address has an account already. Sign in the way you made it.',
  ],
])

const explain = ({ code = '', message, error }: AuthProblem) =>
  PROBLEMS.get(code) ?? (message || error?.message || OFFLINE)

/** Sends a request to the account service, and says what went wrong. */
export const useAuthRequest = () => {
  const [isSending, setIsSending] = useState(false)
  const [isLeaving, startLeaving] = useTransition()
  const [error, setError] = useState('')

  /** Resolves to whether it worked. */
  const send = async (work: Promise<AuthAnswer>) => {
    setIsSending(true)
    setError('')
    const problem = await work.then(
      result => (result.error ? explain(result.error) : ''),
      () => OFFLINE,
    )
    setError(problem)
    setIsSending(false)
    return !problem
  }

  return {
    busy: isSending || isLeaving,
    error,
    setError,
    send,
    /** Keeps the form busy until the page that follows is there. */
    startLeaving,
  }
}
