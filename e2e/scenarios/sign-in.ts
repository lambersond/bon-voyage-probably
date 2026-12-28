import { newAccount, readTotals } from '../account'
import { shows } from '../browser'
import { act, board, planDay, readState } from '../game'
import { codeFor } from '@/test-utils/server/providers'
import type { Context, Page, Scenario, Tools } from '../types'
import type { SocialProvider } from '@/types/account'

const BOARD = '/leaderboard?board=all'
const SITES: Record<SocialProvider, string> = {
  google: 'https://accounts.google.com/**',
  discord: 'https://discord.com/**',
}

/** Shows our own page in place of the one that asks the player to agree. */
async function pretend(
  context: Context,
  provider: SocialProvider,
  email: string,
) {
  await context.route(SITES[provider], (route: any) => {
    const asked = new URL(route.request().url()).searchParams
    const answer = (name: string, value: string) => {
      const back = new URL(asked.get('redirect_uri')!)
      back.searchParams.set(name, value)
      back.searchParams.set('state', asked.get('state')!)
      return back.href.replaceAll('&', '&amp;')
    }
    return route.fulfill({
      contentType: 'text/html',
      body: `<a href="${answer('code', codeFor(provider, email))}">Agree</a>
        <a href="${answer('error', 'access_denied')}">Cancel</a>`,
    })
  })
}

const follow = (page: Page, name: string) =>
  page.getByRole('link', { name, exact: true }).click()

const press = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true }).click()

/** A guest who sails, signs in with Google and with Discord, and leaves. */
async function run({ check, visit }: Tools) {
  const { context, page, errors } = await visit()
  const { name, email } = newAccount('Pearl')
  await pretend(context, 'google', email)
  await pretend(context, 'discord', email)

  await board(page, 'free')
  await act(page, planDay(await readState(page)).actions)
  await follow(page, 'Make an account')
  await press(page, 'Continue with Google')
  await follow(page, 'Cancel')
  await page.getByText('You turned back').waitFor()
  check('turning back leads to the account page', true)

  await press(page, 'Continue with Google')
  await follow(page, 'Agree')
  await page.getByText("You're signed in.").waitFor()
  const { Voyages: voyages } = await readTotals(page)
  check('the voyage of the guest comes along', voyages === '1', voyages)
  check('nobody sees the real name', !(await shows(page, 'Real Name')))

  await page.goto(BOARD)
  await follow(page, 'Choose one')
  await page.getByLabel('Public name', { exact: true }).fill(name)
  await press(page, 'Use this name')
  await page.getByRole('heading', { level: 1, name }).waitFor()
  await page.goto(BOARD)
  check('the chosen name is on the leaderboard', await shows(page, name), name)

  await page.goto('/account')
  await press(page, 'Sign out')
  await press(page, 'Continue with Discord')
  await follow(page, 'Agree')
  await page.getByRole('heading', { level: 1, name }).waitFor()
  check('Discord opens the same account', true)

  await page.goto('/account?error=state_mismatch')
  await press(page, 'Delete my account')
  await press(page, 'Keep it')
  const opener = page.getByRole('button', { name: 'Delete my account' })
  const isBack = await opener.evaluate((b: Element) => b.matches(':focus'))
  check('keeping it leads back to the button', isBack)
  await press(page, 'Delete my account')
  await press(page, 'Delete it all')
  await page.getByText('Your account is gone').waitFor()
  await press(page, 'Close')
  await page.getByRole('button', { name: 'Continue with Google' }).waitFor()
  const isTold = await shows(page, 'We lost track of your sign-in')
  check('an old problem does not come back', !isTold)
  await follow(page, 'More about privacy')
  await page.getByRole('heading', { level: 1, name: 'Privacy' }).waitFor()
  await page.goto(BOARD)
  check('a deleted account is off the leaderboard', !(await shows(page, name)))
  check('no console errors', errors.length === 0, errors)
}

export const signIn: Scenario = { name: 'sign-in', run }
