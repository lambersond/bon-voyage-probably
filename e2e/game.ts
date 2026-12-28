import { isDeepStrictEqual } from 'node:util'
import { step, type Action, type GameState } from '@/core'
import { EXPERT, playDay } from '@/test-utils/bot'
import { Player } from '@/test-utils/player'
import type { Page, Plan } from './types'
import type { RunMode } from '@/types/api'

/** Waits until the ship is drawn and the game listens. */
export const ready = (page: Page) =>
  page.waitForFunction(
    () =>
      globalThis.__game?.view !== undefined &&
      document.querySelector('canvas') !== null &&
      !document.body.textContent.includes('Lowering the gangway'),
  )

export async function board(page: Page, mode: RunMode) {
  await page.goto('/')
  const name = mode === 'daily' ? /^Daily voyage/ : /^Random voyage/
  await page.getByRole('button', { name }).click()
  await ready(page)
}

/** Boards a certain ship, so that the day goes the same way every time. */
export async function boardSeed(page: Page, seed: string) {
  await page.goto(`/beta-test?ship=${seed}`)
  const name = new RegExp(`^Ship ${seed}`)
  await page.getByRole('button', { name }).click()
  // The page asks before it gives up the voyage that somebody left there.
  const sure = page.getByRole('button', { name: 'Start a new one' })
  if (await sure.isVisible()) await sure.click()
  await ready(page)
}

export const readState = (page: Page): Promise<GameState> =>
  page.evaluate(() => globalThis.__game!.state())

/** What is on the screen. Only on a server with the test hook. */
export const readView = (page: Page) =>
  page.evaluate(() => globalThis.__game!.view!())

export async function readPlayer(page: Page) {
  const { player } = await readState(page)
  return player
}

/** Plays at once, without keys. For getting to the part under test. */
export const act = (page: Page, actions: readonly Action[]) =>
  page.evaluate(
    (list: Action[]) => globalThis.__game!.act(...list),
    [...actions],
  )

/** Finds a way through the rest of the day, starting from the live game. */
export function planDay(from: GameState): Plan {
  const player = new Player(from)
  playDay(player, EXPERT, 1)
  const earned = player.events.flatMap(e => (e.t === 'achievement' ? e.id : []))
  return { from, actions: player.log, to: player.state, earned }
}

/** Goes on with the day at once, without keys, until something is so. */
export async function playUntil(
  page: Page,
  isSo: (state: GameState) => boolean,
) {
  const { from, actions } = planDay(await readState(page))
  let state = from
  const last = actions.findIndex(action => {
    state = step(state, action).state
    return isSo(state)
  })
  if (last === -1) throw new Error('That never happens on this day')
  await act(page, actions.slice(0, last + 1))
}

/** What the server or the browser storage would hand back: no undefined. */
function throughJson(value: unknown): unknown {
  const text: string | undefined = JSON.stringify(value)
  return text === undefined ? undefined : JSON.parse(text)
}

/** The same as JSON, where an absent field and an undefined one are equal. */
export const isSame = (a: unknown, b: unknown) =>
  isDeepStrictEqual(throughJson(a), throughJson(b))
