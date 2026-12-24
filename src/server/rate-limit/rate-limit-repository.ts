import { randomUUID } from 'node:crypto'
import { lte, sql } from 'drizzle-orm'
import { getDb } from '../db'
import { rateLimit } from '../db/schema'

/**
 * Adds one to a key and returns the total in its window. It shares the table
 * with Better Auth, which clears out rows with an old `lastRequest`. Here that
 * holds the end of the window, so no row is cleared while it still counts.
 */
export async function countRequest(
  key: string,
  now: number,
  windowMs: number,
): Promise<number> {
  const db = await getDb()
  const endsAt = now + windowMs
  const isOver = lte(rateLimit.lastRequest, now)
  const [row] = await db
    .insert(rateLimit)
    .values({ id: randomUUID(), key, count: 1, lastRequest: endsAt })
    .onConflictDoUpdate({
      target: rateLimit.key,
      set: {
        count: sql`case when ${isOver} then 1 else ${rateLimit.count} + 1 end`,
        lastRequest: sql`case when ${isOver} then ${endsAt}::bigint else ${rateLimit.lastRequest} end`,
      },
    })
    .returning({ count: rateLimit.count })
  if (!row) throw new Error('The request was not counted.')
  return row.count
}
