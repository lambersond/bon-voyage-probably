import type { NamedUser } from './types'

/** The name other players see. Guests have none. */
export const publicName = (user: NamedUser): string | undefined =>
  user.isAnonymous
    ? undefined
    : (user.displayUsername ?? user.username ?? undefined)
