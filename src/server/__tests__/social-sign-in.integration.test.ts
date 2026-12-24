/** @jest-environment node */
import { eq, like } from 'drizzle-orm'
import { SOCIAL_PROVIDERS } from '@/constants/account'
import { moveGuestData } from '@/server/auth/link-guest'
import { getDb } from '@/server/db'
import { account, verification } from '@/server/db/schema'
import { leaderboardService } from '@/server/leaderboard'
import { Browser } from '@/test-utils/server/browser'
import { ORIGIN } from '@/test-utils/server/constants'
import { answerAsProvider, codeFor } from '@/test-utils/server/providers'
import { ok, statusOf } from '@/test-utils/server/responses'
import { runsOf, unlocksOf, userRow } from '@/test-utils/server/rows'
import { useTestDatabase } from '@/test-utils/server/test-database'

jest.mock('@/server/rules', () =>
  jest.requireActual('@/test-utils/server/fake-rules'),
)
jest.mock('@/server/auth/link-guest', () => {
  const actual = jest.requireActual('@/server/auth/link-guest')
  return { moveGuestData: jest.fn(actual.moveGuestData) }
})

for (const provider of SOCIAL_PROVIDERS) {
  const name = provider.toUpperCase()
  process.env[`${name}_CLIENT_ID`] = `${provider} id`
  process.env[`${name}_CLIENT_SECRET`] = `${provider} secret`
}

useTestDatabase()

beforeEach(() => {
  jest.spyOn(globalThis, 'fetch').mockImplementation(answerAsProvider)
})

afterEach(() => {
  jest.restoreAllMocks()
})

const HOME = '/account'
const problem = (code: string) => `/account?error=${code}`

/** Better Auth reports every sign-in that fails, and these ones should. */
const expectReports = () =>
  jest.spyOn(console, 'error').mockImplementation(() => {})

const loginsOf = async (userId: string) => {
  const db = await getDb()
  return db.select().from(account).where(eq(account.userId, userId))
}

/** The columns of a row that hold anything. */
const filled = (row: object) =>
  Object.entries(row).flatMap(([name, value]) => (value === null ? [] : [name]))

/** Someone who has just come from Google for the first time. */
const newcomer = async (email: string) => {
  const browser = new Browser()
  await browser.continueWith('google', email)
  return browser
}

const choose = (browser: Browser, body: Record<string, unknown>) =>
  browser.post('/api/auth/update-user', body)

describe('signing in with Google or Discord', () => {
  it.each([
    ['google', 'https://accounts.google.com', 'openid email', 'select_account'],
    ['discord', 'https://discord.com', 'identify email', 'consent'],
  ] as const)(
    'asks %s for no more than an address, and who it is each time',
    async (provider, site, scope, prompt) => {
      const away = await new Browser().leaveFor(provider)
      expect(away.origin).toBe(site)
      expect(away.searchParams.get('scope')).toBe(scope)
      expect(away.searchParams.get('prompt')).toBe(prompt)
      expect(away.searchParams.get('client_id')).toBe(`${provider} id`)
      expect(away.searchParams.get('redirect_uri')).toBe(
        `${ORIGIN}/api/auth/callback/${provider}`,
      )
    },
  )

  it.each(['google', 'discord'] as const)(
    'brings the voyages of a guest along, by %s',
    async provider => {
      const browser = await new Browser().guest()
      const guestId = await browser.userId()
      await browser.play(80, ['first'])

      expect(
        await browser.continueWith(provider, `${provider}@a.example`),
      ).toBe(HOME)
      const userId = await browser.userId()
      expect(await browser.session()).toEqual({
        userId,
        isGuest: false,
        username: undefined,
      })
      expect(await userRow(guestId)).toBeUndefined()
      expect(await runsOf(userId)).toHaveLength(1)
      expect(await unlocksOf(userId)).toHaveLength(1)
      // The next time leads to the same account.
      const again = new Browser()
      await again.continueWith(provider, `${provider}@a.example`)
      expect(await again.userId()).toBe(userId)
    },
  )

  it.each([
    ['google', 'discord'],
    ['discord', 'google'],
  ] as const)(
    'opens one account for %s and %s, and never keeps a name, photo or key',
    async (first, second) => {
      const email = `${first}.first@a.example`
      const [browser, other] = [new Browser(), new Browser()]
      await browser.continueWith(first, email)
      await other.continueWith(second, email)
      const userId = await browser.userId()
      expect(await other.userId()).toBe(userId)
      await new Browser().continueWith(first, email)

      const player = await userRow(userId)
      expect(player).toMatchObject({ name: 'Passenger', email })
      expect(player?.image).toBeNull()
      const logins = await loginsOf(userId)
      expect(logins).toHaveLength(2)
      for (const login of logins) {
        expect(filled(login)).toEqual([
          'id',
          'accountId',
          'providerId',
          'userId',
          'createdAt',
          'updatedAt',
        ])
      }
    },
  )

  it('leaves an account with a password to its owner', async () => {
    expectReports()
    const owner = new Browser()
    await ok(owner.signUp('Early_Bird'))
    // Anyone can sign up with an address that is not theirs, so the address
    // alone must not open the account, or tie it to someone else.
    const other = new Browser()
    expect(await other.continueWith('google', 'early_bird@example.com')).toBe(
      problem('account_not_linked'),
    )
    expect(await other.session()).toBeUndefined()
    expect(await loginsOf(await owner.userId())).toHaveLength(1)
  })

  it('refuses a password for an address that came from Google', async () => {
    await newcomer('regular@a.example')
    const response = await new Browser().signUp('Regular', {
      email: 'regular@a.example',
    })
    // The form has its own words for this code.
    expect(await response.json()).toMatchObject({
      code: 'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL',
    })
  })

  it('does not trust an address that Discord has not checked', async () => {
    expectReports()
    const owner = new Browser()
    await owner.continueWith('google', 'owner@a.example')
    const other = new Browser()
    expect(
      await other.continueWith('discord', 'owner@a.example', {
        verified: false,
      }),
    ).toBe(problem('account_not_linked'))
    expect(await other.session()).toBeUndefined()
  })

  it('needs an address', async () => {
    expectReports()
    const browser = await new Browser().guest()
    const guestId = await browser.userId()
    expect(
      await browser.continueWith('discord', '', { email: undefined }),
    ).toBe(problem('email_not_found'))
    expect(await browser.userId()).toBe(guestId)
  })

  it('takes a player who turns back to the account page', async () => {
    const browser = new Browser()
    const away = await browser.leaveFor('google')
    const state = away.searchParams.get('state')!
    expect(
      await browser.comeBack('google', { error: 'access_denied', state }),
    ).toBe(problem('access_denied'))
  })

  it('takes an answer only in the browser that asked for it', async () => {
    expectReports()
    const away = await new Browser().leaveFor('discord')
    const other = new Browser()
    await other.leaveFor('discord')
    expect(
      await other.comeBack('discord', {
        code: codeFor('discord', 'lured@a.example'),
        state: away.searchParams.get('state')!,
      }),
    ).toBe(problem('state_mismatch'))
    expect(await other.session()).toBeUndefined()
  })

  it('takes an answer only once', async () => {
    expectReports()
    const browser = new Browser()
    const away = await browser.leaveFor('google')
    const answer = {
      code: codeFor('google', 'once@a.example'),
      state: away.searchParams.get('state')!,
    }
    const cookies = new Map(browser.cookies)
    expect(await browser.comeBack('google', answer)).toBe(HOME)
    browser.cookies = cookies
    expect(await browser.comeBack('google', answer)).toBe(
      problem('state_mismatch'),
    )
    expect(await browser.session()).toBeUndefined()
  })

  it.each<Record<string, string>>([
    {},
    { code: '1' },
    { state: '1' },
    { code: '1', state: '1' },
    { error: 'odd' },
  ])(
    'leads to the account page whatever comes back, as in %j',
    async answer => {
      expectReports()
      expect(await new Browser().comeBack('google', answer)).toMatch(
        /^\/account\?error=\w+/,
      )
    },
  )

  it('leads there even when the database fails', async () => {
    expectReports()
    const db = await getDb()
    await db.execute('alter table rate_limit rename to gone')
    const next = await new Browser().comeBack('google', { code: '1' })
    await db.execute('alter table gone rename to rate_limit')
    expect(next).toBe(problem('server_error'))
  })

  it('loses nothing when the move fails, and works on the next try', async () => {
    expectReports()
    const browser = await new Browser().guest()
    const guestId = await browser.userId()
    await browser.play(10)
    jest.mocked(moveGuestData).mockRejectedValueOnce(new Error('database down'))
    expect(await browser.continueWith('google', 'unlucky@a.example')).toBe(
      problem('server_error'),
    )
    expect(await browser.userId()).toBe(guestId)
    expect(await runsOf(guestId)).toHaveLength(1)

    expect(await browser.continueWith('google', 'unlucky@a.example')).toBe(HOME)
    expect(await userRow(guestId)).toBeUndefined()
    expect(await runsOf(await browser.userId())).toHaveLength(1)
  })

  it('asks for nothing else, whatever a request brings', async () => {
    const { url } = await ok<{ url: string }>(
      new Browser().post('/api/auth/sign-in/social', {
        provider: 'google',
        scopes: ['https://www.googleapis.com/auth/drive'],
        additionalParams: { prompt: 'none' },
        additionalData: { filler: 'x'.repeat(5000) },
        idToken: { token: 'x' },
      }),
    )
    const { searchParams } = new URL(url)
    expect(searchParams.get('scope')).toBe('openid email')
    expect(searchParams.get('prompt')).toBe('select_account')
    const db = await getDb()
    const [waiting] = await db
      .select()
      .from(verification)
      .where(like(verification.identifier, `%${searchParams.get('state')}`))
    expect(waiting?.value).not.toContain('filler')
  })

  it('gives a player ten minutes to agree', async () => {
    const response = await new Browser().post('/api/auth/sign-in/social', {
      provider: 'discord',
    })
    expect(response.headers.get('set-cookie')).toContain('Max-Age=600;')
  })

  it('lets one login belong to one account only', async () => {
    const browser = await newcomer('single@a.example')
    const [login] = await loginsOf(await browser.userId())
    const db = await getDb()
    const twin = db.insert(account).values({ ...login!, id: 'twin' })
    await expect(twin).rejects.toThrow()
  })

  it('never leads to another site', async () => {
    expectReports()
    const status = await statusOf(
      new Browser().post('/api/auth/sign-in/social', {
        provider: 'google',
        callbackURL: 'https://evil.example',
      }),
    )
    expect(status).toBe(403)
  })
})

describe('choosing a public name', () => {
  it('puts the account on the leaderboard', async () => {
    const browser = await newcomer('late@a.example')
    const { rank } = await browser.play(500)
    expect(rank).toBeUndefined()
    await ok(choose(browser, { username: 'LateComer' }))
    expect(await browser.session()).toMatchObject({ username: 'LateComer' })
    const board = await leaderboardService.getLeaderboard({ board: 'all' })
    expect(board).toMatchObject([{ username: 'LateComer', score: 500 }])
  })

  it('works once', async () => {
    const browser = await newcomer('fickle@a.example')
    await ok(choose(browser, { username: 'Fickle' }))
    for (const username of ['Other_Name', 'FICKLE']) {
      const response = await choose(browser, { username })
      expect(await response.json()).toMatchObject({
        code: 'USERNAME_IS_IMMUTABLE',
      })
    }
    expect(await browser.session()).toMatchObject({ username: 'Fickle' })
  })

  it('changes nothing else', async () => {
    const browser = await newcomer('sneaky@a.example')
    const userId = await browser.userId()
    const before = await userRow(userId)
    await ok(
      choose(browser, {
        username: 'Sneaky',
        displayUsername: 'The Captain',
        name: 'The Captain',
        image: 'https://evil.example/track.png',
        email: 'other@a.example',
        emailVerified: false,
        isAnonymous: true,
      }),
    )
    expect(await userRow(userId)).toEqual({
      ...before,
      name: 'Sneaky',
      username: 'sneaky',
      displayUsername: 'Sneaky',
      updatedAt: expect.any(Date),
    })
  })

  it('refuses names that are taken, reserved, malformed or missing', async () => {
    await ok(new Browser().signUp('Taken'))
    const browser = await newcomer('picky@a.example')
    for (const username of ['TAKEN', 'crew_1', 'a b', '', undefined, ['x']]) {
      expect(await statusOf(choose(browser, { username }))).toBe(400)
    }
    expect(await browser.session()).toMatchObject({ username: undefined })
  })

  it('is not for guests, strangers or accounts that have a name', async () => {
    const guest = await new Browser().guest()
    const named = new Browser()
    await ok(named.signUp('Settled'))
    const wish = { username: 'Wishful' }
    expect(await statusOf(choose(guest, wish))).toBe(400)
    expect(await statusOf(choose(named, wish))).toBe(400)
    expect(await statusOf(choose(new Browser(), wish))).toBe(401)
  })
})
