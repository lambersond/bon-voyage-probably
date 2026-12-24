'use client'

import { anonymousClient, usernameClient } from 'better-auth/client/plugins'
import { createAuthClient } from 'better-auth/react'

export const authClient = createAuthClient({
  plugins: [usernameClient(), anonymousClient()],
})

let pending: Promise<void> | undefined

async function signInAsGuestIfNeeded() {
  const current = await authClient.getSession()
  if (current.error) throw new Error('Could not check who is playing.')
  if (current.data) return
  const guest = await authClient.signIn.anonymous()
  if (guest.error) {
    throw new Error('Could not start a guest session.', {
      cause: guest.error.status,
    })
  }
}

/**
 * Makes a guest account if nobody is signed in. Safe to call repeatedly. When
 * the server refuses a guest, the cause of the error is the HTTP status.
 */
export function ensurePlayer(): Promise<void> {
  pending ??= signInAsGuestIfNeeded().finally(() => {
    pending = undefined
  })
  return pending
}
