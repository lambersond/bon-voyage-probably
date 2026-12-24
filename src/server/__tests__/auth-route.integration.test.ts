/** @jest-environment node */
import { eq, like, sql } from 'drizzle-orm'
import { getDb } from '@/server/db'
import { rateLimit } from '@/server/db/schema'
import { Browser } from '@/test-utils/server/browser'
import { ORIGIN } from '@/test-utils/server/constants'
import { errorCode, ok, statusOf } from '@/test-utils/server/responses'
import { useTestDatabase } from '@/test-utils/server/test-database'

jest.mock('@/server/rules', () =>
  jest.requireActual('@/test-utils/server/fake-rules'),
)

useTestDatabase()

const MINUTE_MS = 60_000

/** Makes every count look this much older. */
async function letTimePass(ms: number) {
  const db = await getDb()
  await db
    .update(rateLimit)
    .set({ lastRequest: sql`${rateLimit.lastRequest} - ${ms}::bigint` })
}

describe('the auth route', () => {
  it.each([
    ['POST', '/update-user/'],
    ['POST', '//update-user'],
    ['POST', '/change-email'],
    ['POST', '/change-password'],
    ['POST', '/is-username-available'],
    ['GET', '/ok'],
    ['GET', '/delete-user/callback'],
    ['POST', '/delete-anonymous-user'],
    ['POST', '/request-password-reset'],
    ['POST', '/send-verification-email'],
    ['POST', '/link-social'],
    ['GET', '/callback/github'],
    ['POST', '/callback/google'],
    ['POST', '/revoke-sessions'],
    ['GET', '/list-sessions'],
    ['GET', '/sign-out'],
    ['GET', '/verify-email'],
    ['GET', '/error'],
  ] as const)('keeps %s %s closed', async (method, path) => {
    const browser = await new Browser().guest()
    const response = await browser.send(
      method,
      `/api/auth${path}`,
      method === 'POST' ? { username: 'Guesty', name: 'x' } : undefined,
    )
    expect(response.status).toBe(404)
  })

  it.each(['google', 'discord'])(
    'has no sign-in with %s before it is set up',
    async provider => {
      jest.spyOn(console, 'error').mockImplementationOnce(() => {})
      const response = await new Browser().post('/api/auth/sign-in/social', {
        provider,
      })
      expect(response.status).toBe(404)
    },
  )

  it('refuses other origins, with and without cookies', async () => {
    for (const origin of ['https://evil.example', undefined]) {
      const response = await new Browser().post(
        '/api/auth/sign-in/anonymous',
        {},
        { origin },
      )
      expect(response.status).toBe(403)
      expect(await errorCode(response)).toBe('bad_origin')
    }
  })

  it('refuses large bodies', async () => {
    const response = await new Browser().signUp('Verbose', {
      padding: 'x'.repeat(10_000),
    })
    expect(response.status).toBe(413)
  })

  it('refuses redirects to other sites', async () => {
    const response = await new Browser().signUp('Redirect', {
      callbackURL: 'https://evil.example',
    })
    expect(response.status).toBe(403)
  })

  it('sets a cookie scripts cannot read', async () => {
    const response = await new Browser().post('/api/auth/sign-in/anonymous', {})
    const cookie = response.headers.getSetCookie().join('\n')
    expect(cookie).toMatch(/HttpOnly/i)
    expect(cookie).toMatch(/SameSite=Lax/i)
  })

  it('limits password guesses per address, in the database', async () => {
    await ok(new Browser().signUp('Guessable'))
    const attacker = new Browser()
    const statuses: number[] = []
    for (let i = 0; i < 12; i++) {
      statuses.push(await statusOf(attacker.signIn('Guessable', `guess ${i}`)))
    }
    expect(statuses).toEqual([
      ...Array.from({ length: 10 }).fill(401),
      429,
      429,
    ])
    const db = await getDb()
    const rows = await db
      .select()
      .from(rateLimit)
      .where(eq(rateLimit.key, `${attacker.ip}|/sign-in/username`))
    expect(rows).toMatchObject([{ count: 10 }])
    await ok(new Browser().signIn('Guessable'))
  })

  it('makes only so many guests per address', async () => {
    const { ip } = new Browser()
    const statuses: number[] = []
    for (let i = 0; i < 31; i++) {
      const visitor = new Browser()
      visitor.ip = ip
      statuses.push(
        await statusOf(visitor.post('/api/auth/sign-in/anonymous', {})),
      )
    }
    expect(statuses.slice(0, 30).every(status => status === 200)).toBe(true)
    expect(statuses[30]).toBe(429)
    await new Browser().guest()
  })

  it('counts guests by the hour, however steadily they arrive', async () => {
    const { ip } = new Browser()
    for (let i = 0; i < 40; i++) {
      const visitor = new Browser()
      visitor.ip = ip
      await visitor.guest()
      await letTimePass(10 * MINUTE_MS)
    }
  })

  it('keeps an hourly count when Better Auth clears out old ones', async () => {
    const guest = await new Browser().guest()
    await guest.start()
    const visitor = new Browser()
    await visitor.signIn('Nobody')
    await letTimePass(30 * MINUTE_MS)
    // This one is counted anew, which is when the old ones are cleared.
    await visitor.signIn('Nobody')
    await guest.start()

    const db = await getDb()
    const [row] = await db
      .select()
      .from(rateLimit)
      .where(eq(rateLimit.key, `${guest.ip}|/api/runs`))
    expect(row?.count).toBe(2)
  })

  it('drops the address of a visitor once it no longer counts', async () => {
    const visitor = await new Browser().guest()
    await visitor.start()
    await letTimePass(121 * MINUTE_MS)
    await new Browser().guest()

    const db = await getDb()
    const rows = await db
      .select()
      .from(rateLimit)
      .where(like(rateLimit.key, `${visitor.ip}|%`))
    expect(rows).toEqual([])
  })

  it('uses only the configured origin', () => {
    expect(process.env.BETTER_AUTH_URL).toBe(ORIGIN)
  })
})
