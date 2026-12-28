import { shows } from '../browser'
import { act, board, isSame, planDay, readState, ready } from '../game'
import type { Page, Scenario, Tools } from '../types'
import type { GameState } from '@/core'

async function boardRandom(page: Page, isAsked = false) {
  await page.getByRole('button', { name: /^Random ship/ }).click()
  if (isAsked) {
    await page.getByRole('button', { name: 'Start a new one' }).click()
  }
  await ready(page)
  return readState(page)
}

/** Plays the day to its end and leaves the bill with one of its buttons. */
async function sailOn(page: Page, voyage: GameState, button: string) {
  await act(page, planDay(voyage).actions)
  await page.getByText(`on ship ${voyage.seed}`).waitFor()
  await page.getByRole('button', { name: button }).click()
  await page.waitForFunction(() => globalThis.__game!.state()?.clock === 480)
  return readState(page)
}

/** A ship of one's own each time, which the server never hears of. */
async function run({ check, visit }: Tools) {
  const { page, errors } = await visit()
  await board(page, 'free')
  const real = await readState(page)

  const calls: string[] = []
  page.on('request', (request: { url: () => string }) => {
    if (request.url().includes('/api/runs')) calls.push(request.url())
  })
  await page.goto('/beta-test')
  const robots = page.locator('meta[name=robots]')
  const isHidden = (await robots.getAttribute('content')) === 'noindex'
  check('search engines leave it out', isHidden)

  const first = await boardRandom(page)
  await page.reload()
  await page.getByRole('button', { name: /^Resume/ }).click()
  await ready(page)
  check('a reload loses nothing', isSame(await readState(page), first))

  await page.getByRole('button', { name: 'Menu' }).click()
  await page
    .getByRole('button', { name: 'Save and go to the title screen' })
    .click()
  const second = await boardRandom(page, true)
  check('each voyage has another ship', second.seed !== first.seed)

  const again = await sailOn(page, second, 'Same ship again')
  check('the bill leads back to the same ship', isSame(again, second))
  const third = await sailOn(page, again, 'Sail again')
  check('or to yet another one', third.seed !== second.seed)
  check('the server hears of none', calls.length === 0, calls)

  await page.goto('/')
  await page.getByRole('button', { name: /^Resume/ }).click()
  await ready(page)
  check('the real voyage is still there', isSame(await readState(page), real))
  check('and still counts', !(await shows(page, 'Not ranked')))
  check('no console errors', errors.length === 0, errors)
}

export const betaTest: Scenario = { name: 'beta-test', run }
