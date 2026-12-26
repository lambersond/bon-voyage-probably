'use client'

import { anonymousClient, usernameClient } from 'better-auth/client/plugins'
import { createAuthClient } from 'better-auth/react'

export const authClient = createAuthClient({
  plugins: [usernameClient(), anonymousClient()],
})

let pending: Promise<void> | undefined

async function signInAsGuestIfNeeded() {
  const current = await authClient.getSession()
  if (current.error) {
    throw new Error('Could not check who is playing.', { cause: current.error })
  }
  if (current.data) return
  const guest = await authClient.signIn.anonymous()
  if (guest.error) {
    throw new Error('Could not start a guest session.', { cause: guest.error })
  }
}

/**
 * Makes a guest account if nobody is signed in. Safe to call repeatedly. When
 * the server refuses, the cause of the error is its answer.
 */
export function ensurePlayer(): Promise<void> {
  pending ??= signInAsGuestIfNeeded().finally(() => {
    pending = undefined
  })
  return pending
}
