import { canvases } from '../browser'
import { withKeys } from '../drivers'
import { board, planDay, readState, ready } from '../game'
import { play } from '../play'
import type { Scenario, Tools } from '../types'

/** Strict Mode mounts everything twice, which is where canvases double. */
async function run({ check, visit }: Tools) {
  const { page, errors } = await visit()
  await board(page, 'free')
  check('one canvas in Strict Mode', (await canvases(page)) === 1)

  const { from, actions } = planDay(await readState(page))
  await play(page, withKeys(page), { from, actions: actions.slice(0, 25) })
  check('the game plays', true, '25 actions')

  for (const round of [1, 2]) {
    await page.goBack()
    await page.getByRole('button', { name: /^Resume/ }).waitFor()
    check(`no canvas after leaving, ${round}`, (await canvases(page)) === 0)
    await page.getByRole('button', { name: /^Resume/ }).click()
    await ready(page)
    check(`one canvas after returning, ${round}`, (await canvases(page)) === 1)
  }
  for (const url of ['/leaderboard', '/achievements', '/account', '/credits']) {
    await page.goto(url)
    await page.getByRole('heading', { level: 1 }).waitFor()
  }
  check('no console errors', errors.length === 0, errors)
}

export const dev: Scenario = { name: 'dev', run }
