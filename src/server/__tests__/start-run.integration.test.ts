/** @jest-environment node */
import { eq } from 'drizzle-orm'
import { HOUR_MS } from '@/server/constants'
import { getDb } from '@/server/db'
import { rateLimit, run } from '@/server/db/schema'
import {
  MAX_ADDRESS_STARTS_PER_HOUR,
  MAX_OPEN_RUNS,
  MAX_STARTS_PER_HOUR,
} from '@/server/run/constants'
import { Browser } from '@/test-utils/server/browser'
import { fakeLog } from '@/test-utils/server/fake-rules'
import { errorCode, ok } from '@/test-utils/server/responses'
import { runRow } from '@/test-utils/server/rows'
import { useTestDatabase } from '@/test-utils/server/test-database'
import { utcDate } from '@/utils/utc-date'

jest.mock('@/server/rules', () =>
  jest.requireActual('@/test-utils/server/fake-rules'),
)

useTestDatabase()

describe('starting a run', () => {
  it('needs a session', async () => {
    const response = await new Browser().post('/api/runs', { mode: 'free' })
    expect(response.status).toBe(401)
    expect(await errorCode(response)).toBe('not_signed_in')
  })

  it('gives guests a random seed for free runs', async () => {
    const guest = await new Browser().guest()
    const first = await guest.start('free')
    const second = await guest.start('free')
    expect(first).toEqual({
      runId: expect.any(String),
      seed: expect.any(String),
      mode: 'free',
      rulesVersion: 7,
    })
    expect(first.seed).not.toBe(second.seed)
  })

  it('uses the seed of the UTC date for daily runs, many times', async () => {
    const guest = await new Browser().guest()
    const seeds = [await guest.start('daily'), await guest.start('daily')]
    const seed = `daily-${utcDate()}`
    expect(seeds.map(started => started.seed)).toEqual([seed, seed])
  })

  it.each([
    [{ mode: 'weekly' }, {}],
    [{}, {}],
    ['not json', {}],
    [{ mode: 'free' }, { 'content-type': 'text/plain' }],
  ])('refuses %j %j', async (body, headers) => {
    const guest = await new Browser().guest()
    const response = await guest.post('/api/runs', body, headers)
    expect(response.status).toBe(400)
  })

  it.each([undefined, 'null', 'https://evil.example', 'http://localhost:3001'])(
    'refuses the origin %s',
    async origin => {
      const guest = await new Browser().guest()
      const { runId } = await guest.start()
      const body = { log: fakeLog(1), rulesVersion: 7 }
      for (const response of [
        await guest.post('/api/runs', { mode: 'free' }, { origin }),
        await guest.post(`/api/runs/${runId}/finish`, body, { origin }),
      ]) {
        expect(response.status).toBe(403)
        expect(await errorCode(response)).toBe('bad_origin')
      }
      expect(await runRow(runId)).toMatchObject({ status: 'open' })
    },
  )

  it('expires the oldest open run past the limit', async () => {
    const guest = await new Browser().guest()
    const ids: string[] = []
    for (let i = 0; i <= MAX_OPEN_RUNS; i++) {
      const { runId } = await guest.start()
      ids.push(runId)
    }
    const oldest = await guest.finish(ids[0]!, fakeLog(10))
    expect(oldest.status).toBe(410)
    expect(await errorCode(oldest)).toBe('run_expired')
    await ok(guest.finish(ids[1]!, fakeLog(10)))
  })

  it('keeps to the limits when starts arrive together', async () => {
    const guest = await new Browser().guest()
    const userId = await guest.userId()
    const db = await getDb()
    await db.insert(run).values(
      Array.from({ length: MAX_STARTS_PER_HOUR - 7 }, () => ({
        userId,
        mode: 'free' as const,
        seed: 'x',
        rulesVersion: 7,
        status: 'expired' as const,
      })),
    )
    const responses = await Promise.all(
      Array.from({ length: 12 }, () =>
        guest.post('/api/runs', { mode: 'free' }),
      ),
    )
    const statuses = responses.map(response => response.status)
    expect(statuses.filter(status => status === 200)).toHaveLength(7)
    const refused = responses.find(response => response.status !== 200)!
    expect(refused.status).toBe(429)
    expect(refused.headers.get('retry-after')).toBe('600')
    expect(await errorCode(refused)).toBe('too_many_runs')

    const rows = await db.select().from(run).where(eq(run.userId, userId))
    expect(rows.filter(row => row.status === 'open')).toHaveLength(
      MAX_OPEN_RUNS,
    )
  })
  it('counts starts per address, whoever is signed in', async () => {
    const guest = await new Browser().guest()
    await guest.start()
    const db = await getDb()
    const key = eq(rateLimit.key, `${guest.ip}|/api/runs`)
    const setCount = (count: number, endsIn: number) =>
      db
        .update(rateLimit)
        .set({ count, lastRequest: Date.now() + endsIn })
        .where(key)
    await setCount(MAX_ADDRESS_STARTS_PER_HOUR - 1, HOUR_MS)
    await guest.start()
    const other = await new Browser().guest()
    other.ip = guest.ip
    const refused = await other.post('/api/runs', { mode: 'free' })
    expect(refused.status).toBe(429)
    expect(await errorCode(refused)).toBe('too_many_runs')

    // The next hour starts from nothing.
    await setCount(MAX_ADDRESS_STARTS_PER_HOUR, 0)
    await other.start()
    const [row] = await db.select().from(rateLimit).where(key)
    expect(row?.count).toBe(1)
  })
})
