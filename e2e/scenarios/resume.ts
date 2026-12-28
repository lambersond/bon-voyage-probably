import { shows, canvases } from '../browser'
import { withKeys } from '../drivers'
import { act, board, isSame, planDay, readState, ready } from '../game'
import { play } from '../play'
import type { Page, Scenario, Tools } from '../types'

async function resume(page: Page) {
  await page.getByRole('button', { name: /^Resume/ }).click()
  await ready(page)
  return readState(page)
}

async function run({ check, visit }: Tools) {
  const { page, errors } = await visit()
  await board(page, 'free')
  const plan = planDay(await readState(page))
  const half = Math.floor(plan.actions.length / 2)
  await act(page, plan.actions.slice(0, half))
  const from = await readState(page)
  await play(page, withKeys(page), {
    from,
    actions: plan.actions.slice(half, half + 12),
  })
  const before = await readState(page)

  await page.reload()
  check('a reload loses nothing', isSame(await resume(page), before))
  check('one canvas', (await canvases(page)) === 1)

  await page.getByRole('button', { name: 'Menu' }).click()
  await page
    .getByRole('button', { name: 'Save and go to the title screen' })
    .click()
  await page.waitForURL('/')
  await page.getByRole('button', { name: /^Daily voyage/ }).click()
  const question = page.getByRole('dialog', { name: 'New voyage' })
  await question.getByRole('button', { name: 'Never mind' }).click()
  check('a new voyage asks first', isSame(await resume(page), before))

  await act(page, plan.actions.slice(half + 12))
  await page.getByText('only this browser can find it again').waitFor()
  const { result } = await readState(page)
  check('a resumed voyage is ranked', isSame(result, plan.to.result))

  await page.goto('/')
  await page.getByRole('button', { name: /^Random voyage/ }).waitFor()
  const saves = await page.getByRole('button', { name: /^Resume/ }).count()
  check('a finished voyage cannot be resumed', saves === 0)

  await board(page, 'free')
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Give up this voyage' }).click()
  await page.getByRole('button', { name: 'Give up', exact: true }).click()
  await page.getByRole('heading', { name: 'You wandered off' }).waitFor()
  check('giving up is not ranked', await shows(page, 'Not ranked.'))
  check('no console errors', errors.length === 0, errors)
}

export const resuming: Scenario = { name: 'resume', run }
