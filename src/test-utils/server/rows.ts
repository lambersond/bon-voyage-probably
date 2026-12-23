import { asc, eq } from 'drizzle-orm'
import { getDb } from '@/server/db'
import { achievementUnlock, run, user } from '@/server/db/schema'

/** What the database holds, past the code under test. */

export async function userRow(id: string) {
  const db = await getDb()
  const [found] = await db.select().from(user).where(eq(user.id, id))
  return found
}

export async function runRow(id: string) {
  const db = await getDb()
  const [found] = await db.select().from(run).where(eq(run.id, id))
  return found
}

export async function runsOf(userId: string) {
  const db = await getDb()
  return db
    .select()
    .from(run)
    .where(eq(run.userId, userId))
    .orderBy(asc(run.startedAt))
}

export async function unlocksOf(userId: string) {
  const db = await getDb()
  return db
    .select()
    .from(achievementUnlock)
    .where(eq(achievementUnlock.userId, userId))
    .orderBy(asc(achievementUnlock.achievementId))
}
