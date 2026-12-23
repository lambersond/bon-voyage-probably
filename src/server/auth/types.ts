import type { user } from '../db/schema'

export interface PlayerSession {
  userId: string
  isGuest: boolean
  /** The public name. Absent for guests. */
  username?: string
}

/** The part of a stored user that decides its public name. */
export type NamedUser = Partial<
  Pick<typeof user.$inferSelect, 'username' | 'displayUsername' | 'isAnonymous'>
>
