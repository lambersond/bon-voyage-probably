import { headers } from 'next/headers'
import { getAuth } from './auth'
import { publicName } from './utils'
import type { PlayerSession } from './types'

/**
 * Who is making this request, or nobody. Server components call it with no
 * argument. Route handlers pass request.headers. Never show userId to anyone but
 * the player.
 */
export async function getSession(
  from?: Headers,
): Promise<PlayerSession | undefined> {
  const requestHeaders = from ?? (await headers())
  const auth = await getAuth()
  const found = await auth.api.getSession({
    headers: requestHeaders,
    // Server components cannot set cookies, so only the browser client renews.
    query: { disableRefresh: true },
  })
  if (!found) return undefined
  const { user } = found
  return {
    userId: user.id,
    isGuest: user.isAnonymous === true,
    username: publicName(user),
  }
}
