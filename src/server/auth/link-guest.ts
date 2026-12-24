import { eq, inArray } from 'drizzle-orm'
import * as achievementRepository from '../achievement/achievement-repository'
import { user } from '../db/schema'
import * as runRepository from '../run/run-repository'
import type { Db } from '../db/types'

/**
 * Moves a guest's runs and achievements to a full account and deletes the
 * guest, all or nothing. The guest row stays locked throughout, so a run that
 * starts or finishes at the same moment is either moved or refused, never lost.
 */
export async function moveGuestData(db: Db, guestId: string, userId: string) {
  if (guestId === userId) return
  await db.transaction(async tx => {
    // A fixed order stops two of these from waiting on each other.
    const locked = await tx
      .select({ id: user.id, isAnonymous: user.isAnonymous })
      .from(user)
      .where(inArray(user.id, [guestId, userId]))
      .orderBy(user.id)
      .for('update')
    const guest = locked.find(row => row.id === guestId)
    if (!guest?.isAnonymous) return
    if (locked.length !== 2) throw new Error('The new account is missing.')

    await runRepository.moveToPlayer(tx, guestId, userId)
    await achievementRepository.copyToPlayer(tx, guestId, userId)
    await tx.delete(user).where(eq(user.id, guestId))
  })
}
