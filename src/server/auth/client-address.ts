import { getIP } from 'better-auth/api'
import { getAuth } from './auth'

/** The visitor's address as Better Auth reads it, to count requests by. */
export async function getClientAddress(request: Request): Promise<string> {
  const { options } = await getAuth()
  return getIP(request, options) ?? 'unknown'
}
