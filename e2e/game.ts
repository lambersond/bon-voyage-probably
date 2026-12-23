import { isDeepStrictEqual } from 'node:util'
import { EXPERT, playDay } from '@/test-utils/bot'
import { Player } from '@/test-utils/player'
import type { Page, Plan } from './types'
import type { Action, GameState } from '@/core'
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
  const name = mode === 'daily' ? /^Daily voyage/ : /^Free voyage/
  await page.getByRole('button', { name }).click()
  await ready(page)
}

export const readState = (page: Page): Promise<GameState> =>
  page.evaluate(() => globalThis.__game!.state())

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

/** What the server or the browser storage would hand back: no undefined. */
function throughJson(value: unknown): unknown {
  const text: string | undefined = JSON.stringify(value)
  return text === undefined ? undefined : JSON.parse(text)
}

/** The same as JSON, where an absent field and an undefined one are equal. */
export const isSame = (a: unknown, b: unknown) =>
  isDeepStrictEqual(throughJson(a), throughJson(b))
