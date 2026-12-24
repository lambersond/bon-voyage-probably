import { shows } from '../browser'
import { act, board, isSame, planDay, readState } from '../game'
import { formatScore } from '@/utils/format'
import type { Scenario, Tools } from '../types'

/** What the browser itself reports when it cannot reach the server. */
const EXPECTED = /ERR_INTERNET_DISCONNECTED|ERR_FAILED/
const API = '**/api/**'

async function run({ check, visit }: Tools) {
  const { context, page, errors } = await visit()
  const again = page.getByRole('button', { name: 'Send again' })
  const saved = page.getByText('only this browser can find it again')

  await board(page, 'free')
  let plan = planDay(await readState(page))
  await act(page, plan.actions.slice(0, -3))
  await context.setOffline(true)
  await act(page, plan.actions.slice(-3))
  await again.waitFor()
  check('the day ends offline', await shows(page, 'Score, not ranked'))
  await again.click()
  await again.waitFor()
  check('a retry while still offline can be repeated', true)
  await context.setOffline(false)
  const [response] = await Promise.all([
    page.waitForResponse(/\/finish$/),
    again.click(),
  ])
  const { result } = await response.json()
  await saved.waitFor()
  check('it is ranked once back online', isSame(result, plan.to.result))

  await page.getByRole('button', { name: 'Sail again' }).click()
  await page.waitForFunction(() => globalThis.__game!.state()?.clock === 480)
  plan = planDay(await readState(page))
  await context.setOffline(true)
  await act(page, plan.actions)
  await again.waitFor()
  await context.setOffline(false)
  await page.goto('/')
  await page.getByRole('button', { name: 'Send', exact: true }).click()
  const score = formatScore(plan.to.result!.score)
  await page.getByText(`sent, ${score} points`).waitFor()
  check('or from the title screen later', true, score)
  await page.goto('/account')
  check('and kept', await shows(page, plan.to.result!.epitaph))

  await page.route(API, (route: any) => route.abort())
  await board(page, 'daily')
  const isWarned = await shows(page, 'Not ranked')
  check('a daily voyage may begin without the server', !isWarned)
  await page.unroute(API)
  plan = planDay(await readState(page))
  await act(page, plan.actions)
  await saved.waitFor()
  check('and is ranked at the end', true)

  const surprises = errors.filter(error => !EXPECTED.test(error))
  check('no other console errors', surprises.length === 0, surprises)
}

export const offline: Scenario = { name: 'offline', run }
