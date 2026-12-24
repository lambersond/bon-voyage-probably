/** @jest-environment node */
import { eq } from 'drizzle-orm'
import { HOUR_MS } from '@/server/constants'
import { getDb } from '@/server/db'
import { account, session, user } from '@/server/db/schema'
import { leaderboardService } from '@/server/leaderboard'
import { Browser } from '@/test-utils/server/browser'
import { ok, statusOf } from '@/test-utils/server/responses'
import { runsOf, unlocksOf, userRow } from '@/test-utils/server/rows'
import { useTestDatabase } from '@/test-utils/server/test-database'

jest.mock('@/server/rules', () =>
  jest.requireActual('@/test-utils/server/fake-rules'),
)

useTestDatabase()

describe('sessions', () => {
  it('describes guests, accounts and strangers', async () => {
    const browser = new Browser()
    expect(await browser.session()).toBeUndefined()
    await browser.guest()
    const guestId = await browser.userId()
    expect(await browser.session()).toEqual({
      userId: guestId,
      isGuest: true,
      username: undefined,
    })
    await ok(browser.signUp('DeckChair_9'))
    expect(await browser.session()).toEqual({
      userId: await browser.userId(),
      isGuest: false,
      username: 'DeckChair_9',
    })
    await ok(browser.post('/api/auth/sign-out', {}))
    expect(await browser.session()).toBeUndefined()
  })

  it('rejects a forged cookie', async () => {
    const browser = await new Browser().guest()
    for (const [name, value] of browser.cookies) {
      browser.cookies.set(name, value.replace(/\.[^.]*$/, '.AAAA'))
    }
    expect(await browser.session()).toBeUndefined()
  })

  it('keeps neither the internet address nor the name of the browser', async () => {
    const browser = new Browser()
    await ok(
      browser.post(
        '/api/auth/sign-in/anonymous',
        {},
        { 'user-agent': 'Firefox' },
      ),
    )
    const db = await getDb()
    const [row] = await db
      .select()
      .from(session)
      .where(eq(session.userId, await browser.userId()))
    expect(row?.ipAddress).toBeNull()
    expect(row?.userAgent).toBeNull()
  })

  it('does not make a second guest for a guest', async () => {
    const browser = await new Browser().guest()
    const again = await browser.post('/api/auth/sign-in/anonymous', {})
    expect(again.status).toBe(400)
  })
})

describe('accounts', () => {
  it('needs an acceptable username', async () => {
    const browser = new Browser()
    const bad = [undefined, '', 'ab', 'a'.repeat(17), 'has space', 'crew_1']
    for (const [i, username] of bad.entries()) {
      browser.ip = `10.9.0.${i}`
      const response = await browser.signUp(`filler${i}`, {
        username,
        displayUsername: 'Sneaky',
      })
      expect(response.status).toBe(400)
    }
    const db = await getDb()
    const rows = await db.select().from(user)
    expect(rows.some(row => row.email.startsWith('filler'))).toBe(false)
  })

  it('shows one name only and ignores fields it should not take', async () => {
    const browser = new Browser()
    await ok(
      browser.signUp('PlainJane', {
        name: 'The Captain',
        displayUsername: 'The Captain',
        image: 'https://evil.example/track.png',
      }),
    )
    const jane = await userRow(await browser.userId())
    expect(jane?.image).toBeNull()
    expect(jane).toMatchObject({
      name: 'PlainJane',
      username: 'plainjane',
      displayUsername: 'PlainJane',
      isAnonymous: false,
      emailVerified: false,
    })
    const cheat = new Browser()
    await cheat.signUp('Cheater', { isAnonymous: true, emailVerified: true })
    expect(await userRow(await cheat.userId())).toMatchObject({
      isAnonymous: false,
      emailVerified: false,
    })
  })

  it('gives a name to one of two simultaneous sign-ups', async () => {
    const [one, two] = [new Browser(), new Browser()]
    jest.spyOn(console, 'error').mockImplementationOnce(() => {})
    const statuses = await Promise.all([
      one.signUp('Twin', { email: 'one@example.com' }),
      two.signUp('TWIN', { email: 'two@example.com' }),
    ]).then(both =>
      both.map(response => response.status).toSorted((a, b) => a - b),
    )
    expect(statuses[0]).toBe(200)
    expect(statuses[1]).toBeGreaterThanOrEqual(400)
    expect(statuses[1]).toBeLessThan(500)
    const db = await getDb()
    const twins = await db.select().from(user).where(eq(user.username, 'twin'))
    expect(twins).toHaveLength(1)
    const logins = await db
      .select()
      .from(account)
      .where(eq(account.userId, twins[0]!.id))
    expect(logins).toHaveLength(1)
  })

  it('tells strangers nothing about an account', async () => {
    const owner = new Browser()
    await ok(owner.signUp('Private_Eye'))
    const userId = await owner.userId()
    await owner.play(100_000)
    const stranger = await new Browser().guest()
    const seen = [
      await stranger.signIn('Private_Eye', 'wrong password'),
      await stranger.signUp('private_EYE', { email: 'new@example.com' }),
    ]
    const texts = await Promise.all(seen.map(response => response.text()))
    texts.push(
      JSON.stringify(await leaderboardService.getLeaderboard({ board: 'all' })),
    )
    expect(texts[2]).toContain('Private_Eye')
    for (const text of texts) {
      expect(text).not.toContain('private_eye@example.com')
      expect(text).not.toContain(userId)
    }
  })

  it('never sends a password hash, even to the owner', async () => {
    const browser = new Browser()
    const seen = [
      await browser.signUp('HashBrown'),
      await browser.signIn('HashBrown'),
      await browser.send('GET', '/api/auth/get-session'),
    ]
    for (const response of seen) {
      expect(await response.text()).not.toMatch(/password|hash"/i)
    }
  })
})

const leave = (browser: Browser) => browser.post('/api/auth/delete-user', {})

describe('deleting an account', () => {
  it('leaves nothing behind', async () => {
    const [browser, phone] = [new Browser(), new Browser()]
    await ok(browser.signUp('Overboard'))
    await ok(phone.signIn('Overboard'))
    await browser.play(700, ['first'])
    const userId = await browser.userId()

    await ok(leave(browser))
    expect(await browser.session()).toBeUndefined()
    expect(await phone.session()).toBeUndefined()
    expect(await userRow(userId)).toBeUndefined()
    expect(await runsOf(userId)).toEqual([])
    expect(await unlocksOf(userId)).toEqual([])
    const db = await getDb()
    expect(
      await db.select().from(account).where(eq(account.userId, userId)),
    ).toEqual([])
  })

  it('needs someone who signed in today', async () => {
    const browser = new Browser()
    await ok(browser.signUp('Lingering'))
    const userId = await browser.userId()
    const db = await getDb()
    await db
      .update(session)
      .set({ createdAt: new Date(Date.now() - 25 * HOUR_MS) })
      .where(eq(session.userId, userId))
    const response = await leave(browser)
    expect(response.status).toBe(400)
    expect(await response.json()).toMatchObject({ code: 'SESSION_EXPIRED' })
    expect(await userRow(userId)).toBeDefined()

    await ok(browser.signIn('Lingering'))
    await ok(leave(browser))
    expect(await userRow(userId)).toBeUndefined()
  })

  it('is not for strangers', async () => {
    expect(await statusOf(leave(new Browser()))).toBe(401)
  })
})
