import { newAccount, readTotals, readUnlocked, signUp } from '../account'
import { shows, canvases } from '../browser'
import { withKeys } from '../drivers'
import { board, isSame, planDay, readState } from '../game'
import { play } from '../play'
import { ACHIEVEMENTS } from '@/core'
import { formatScore } from '@/utils/format'
import type { Scenario, Tools } from '../types'

async function run({ check, visit }: Tools) {
  const guest = await visit()
  const { page } = guest
  await board(page, 'daily')
  check('one canvas', (await canvases(page)) === 1)

  const plan = planDay(await readState(page))
  const finish = new Promise<any>(resolve => {
    page.on('response', (response: any) => {
      if (response.url().endsWith('/finish')) resolve(response)
    })
  })
  await page.keyboard.down('Shift')
  const end = await play(page, withKeys(page), plan)
  await page.keyboard.up('Shift')
  const result = end.result!
  check(
    'a whole voyage with real keys',
    end.phase === 'ended',
    `${plan.actions.length} actions, ${result.outcome}, ${result.score} points`,
  )

  const response = await finish
  const answer = await response.json()
  const shown = await readState(page)
  check('the browser and the plan agree', isSame(shown.result, result))
  check('the server has the same result', isSame(answer.result, shown.result))
  check(
    'and the same badges',
    isSame([...answer.unlocked].toSorted(), [...plan.earned].toSorted()),
    answer.unlocked,
  )
  const score = formatScore(result.score)
  await page.getByText('only this browser can find it again').waitFor()
  check('the final bill shows it', await shows(page, score))

  await page.goto('/achievements')
  const badges = await readUnlocked(page)
  check('the guest has the badges', badges.length === plan.earned.length)
  await page.goto('/leaderboard')
  check('a guest is not listed', !(await shows(page, score)))

  await page.goto('/account')
  const before = await readTotals(page)
  check('the guest has the voyage', before.Voyages === '1', before)
  const account = newAccount('Deck')
  await signUp(page, account)
  const after = await readTotals(page)
  check('the voyage moved to the account', isSame(after, before), after)
  check(
    'and the badge count with it',
    after.Badges === `${plan.earned.length} of ${ACHIEVEMENTS.length}`,
  )
  check('and its ending', await shows(page, result.epitaph))
  await page.goto('/achievements')
  check('the same badges', isSame(await readUnlocked(page), badges))

  const stranger = await visit()
  for (const url of ['/leaderboard', '/leaderboard?board=all']) {
    await page.goto(url)
    const mine = page.getByRole('row', { name: `${account.name} (you)` })
    const text = await mine.textContent()
    check(`${url} lists you`, text.includes(score))
    await stranger.page.goto(url)
    const row = stranger.page.getByRole('row', { name: account.name })
    check(`${url} lists you to others`, (await row.count()) === 1)
    for (const who of [page, stranger.page]) {
      const source: string = await who.content()
      const leaks = [account.email, '@example', 'userid'].filter(text =>
        source.toLowerCase().includes(text),
      )
      check(`${url} has no email or id`, leaks.length === 0, leaks)
    }
  }
  const errors = [...guest.errors, ...stranger.errors]
  check('no console errors', errors.length === 0, errors)
}

export const voyage: Scenario = { name: 'voyage', run }
