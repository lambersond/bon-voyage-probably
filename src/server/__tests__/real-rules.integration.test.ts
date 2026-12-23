/** @jest-environment node */
/** The server with the real game rules, not the stand-ins. */
import {
  ACHIEVEMENTS,
  createGame,
  dailySeed,
  encodeActions,
  replay,
  RULES_VERSION,
  step,
  MAX_ACTIONS,
  MAX_LOG_BYTES,
  type Action,
  type GameState,
} from '@/core'
import { Browser } from '@/test-utils/server/browser'
import { errorCode, ok } from '@/test-utils/server/responses'
import { useTestDatabase } from '@/test-utils/server/test-database'
import { utcDate } from '@/utils/utc-date'
import type { DialogueView } from '@/core/types'
import type { FinishRunResponse } from '@/types/api'

useTestDatabase()

/** Turns pages and takes the first choice on offer. */
function agree(dialogue: DialogueView | undefined): Action {
  if (!dialogue) return { t: 'wait' }
  const onLastPage = dialogue.page === dialogue.pages.length - 1
  const choice = dialogue.choices.findIndex(option => !option.disabled)
  return onLastPage && choice !== -1
    ? { t: 'choose', i: choice }
    : { t: 'advance' }
}

/** Stands around, agrees to everything and waits for the day to end. */
function playToTheEnd(seed: string) {
  let state: GameState = createGame(seed)
  const actions: Action[] = []
  const achievements = new Set<string>()
  while (state.phase !== 'ended' && actions.length < 20_000) {
    const { dialogue } = state
    const action = agree(dialogue)
    actions.push(action)
    const next = step(state, action)
    state = next.state
    for (const event of next.events) {
      if (event.t === 'achievement') achievements.add(event.id)
    }
  }
  return { state, actions, log: encodeActions(actions), achievements }
}

it('agrees with the browser about a finished day', async () => {
  const guest = await new Browser().guest()
  const { runId, seed, rulesVersion } = await guest.start('daily')
  expect(seed).toBe(dailySeed(utcDate()))
  expect(rulesVersion).toBe(RULES_VERSION)
  const played = playToTheEnd(seed)
  expect(played.state.phase).toBe('ended')

  const began = performance.now()
  const response = await guest.finish(runId, played.log, rulesVersion)
  expect(performance.now() - began).toBeLessThan(2000)
  const { result, unlocked, dailyDate } = await ok<FinishRunResponse>(response)
  expect(result).toEqual(played.state.result)
  expect(seed).toBe(dailySeed(dailyDate!))
  expect(unlocked).toEqual(
    ACHIEVEMENTS.map(({ id }) => id).filter(id => played.achievements.has(id)),
  )
})

it('refuses a day that stops early, continues too long or is junk', async () => {
  const guest = await new Browser().guest()
  const { runId, seed } = await guest.start()
  const { actions } = playToTheEnd(seed)
  for (const log of [
    encodeActions(actions.slice(0, 5)),
    encodeActions([...actions, { t: 'wait' }]),
    '',
    'not a log \u0000',
  ]) {
    const response = await guest.finish(runId, log, RULES_VERSION)
    expect(response.status).toBe(400)
    expect(await errorCode(response)).toBe('bad_log')
  }
})

it('takes the longest allowed log and answers quickly', async () => {
  const guest = await new Browser().guest()
  const { runId, seed } = await guest.start()
  const dirs = ['up', 'down', 'left', 'right'] as const
  // Past the welcome, then turning on the spot, so that every action counts.
  const { pages } = createGame(seed).dialogue!
  const log = encodeActions([
    ...pages.map(() => ({ t: 'advance' as const })),
    ...Array.from({ length: MAX_ACTIONS - pages.length }, (_, i) => ({
      t: 'face' as const,
      dir: dirs[i % 4]!,
    })),
  ])
  expect(replay(seed, log).error).toBeUndefined()
  expect(log.length).toBeLessThanOrEqual(MAX_LOG_BYTES)
  const began = performance.now()
  const response = await guest.finish(runId, log, RULES_VERSION)
  expect(performance.now() - began).toBeLessThan(2000)
  expect(await errorCode(response)).toBe('bad_log')
})
