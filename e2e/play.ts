import { withKeys } from './drivers'
import { act, readState } from './game'
import { step, type Action, type GameState } from '@/core'
import { Player } from '@/test-utils/player'
import type { Driver, Page, Plan } from './types'

const PATIENCE_MS = 5000
/** Longer than the game ignores presses, which each press starts again. */
const PRESS_EVERY_MS = 450
/** Longer than the game ignores "use" after a conversation. */
const AFTER_TALK_MS = 550

/** What one press can change, small enough to ask for many times a second. */
const summary = (state: GameState) => {
  const { clock, phase, player, stats, pastime, dialogue } = state
  return JSON.stringify([
    clock,
    phase,
    player,
    stats,
    pastime,
    dialogue?.pages,
    dialogue?.page,
  ])
}

const arrives = (page: Page, want: string, timeout = PATIENCE_MS) =>
  page
    .waitForFunction(
      (text: string) => {
        const { clock, phase, player, stats, pastime, dialogue } =
          globalThis.__game!.state()!
        return (
          text ===
          JSON.stringify([
            clock,
            phase,
            player,
            stats,
            pastime,
            dialogue?.pages,
            dialogue?.page,
          ])
        )
      },
      want,
      { timeout, polling: 15 },
    )
    .then(
      () => true,
      () => false,
    )

/**
 * Presses until it works. In a conversation the first press finishes the
 * typing, and the game ignores presses just after something new appears.
 */
async function insist(page: Page, press: () => Promise<void>, want: string) {
  const giveUpAt = Date.now() + PATIENCE_MS
  do {
    await press()
    if (await arrives(page, want, PRESS_EVERY_MS)) return true
  } while (Date.now() < giveUpAt)
  return false
}

async function showChoices(page: Page, driver: Driver) {
  const list = page.locator('[data-talk] li')
  while ((await list.count()) === 0) {
    await driver.confirm()
    await page.waitForTimeout(60)
  }
}

/** A press toward another side only turns, so a step that way takes two. */
async function walk(
  page: Page,
  driver: Driver,
  dir: GameState['player']['facing'],
  before: GameState,
  after: GameState,
) {
  const { player } = before
  const isStep = player.x !== after.player.x || player.y !== after.player.y
  await driver.go(dir)
  if (!isStep || player.facing === dir) return
  const turned = { ...before, player: { ...player, facing: dir } }
  await arrives(page, summary(turned))
  await driver.go(dir)
}

async function perform(
  page: Page,
  driver: Driver,
  action: Action,
  before: GameState,
  after: GameState,
): Promise<boolean> {
  const want = summary(after)
  switch (action.t) {
    case 'advance': {
      return insist(page, driver.confirm, want)
    }
    case 'choose': {
      await showChoices(page, driver)
      return insist(page, () => driver.choose(action.i), want)
    }
    case 'interact': {
      await driver.use()
      break
    }
    case 'wait': {
      // At rest, the minutes go by without a press.
      if (!before.pastime) await driver.wait()
      break
    }
    case 'pace': {
      throw new Error('No press sets the pace. The menu does.')
    }
    default: {
      await walk(page, driver, action.dir, before, after)
    }
  }
  return arrives(page, want)
}

/**
 * Plays a plan one press at a time. After each press the browser must be in
 * the state the rules give here, so a lost or doubled press is an error.
 */
export async function play(
  page: Page,
  driver: Driver,
  { from, actions }: Pick<Plan, 'from' | 'actions'>,
): Promise<GameState> {
  let state = from
  // What was skipped before this may have ended with a conversation.
  let hasJustTalked = true
  for (const [n, action] of actions.entries()) {
    const after = step(state, action).state
    if (hasJustTalked && action.t === 'interact') {
      await page.waitForTimeout(AFTER_TALK_MS)
    }
    if (!(await perform(page, driver, action, state, after))) {
      throw new Error(
        `Press ${n + 1} of ${actions.length} (${JSON.stringify(action)}) at ` +
          `${summary(state)} did not lead to ${summary(after)}`,
      )
    }
    // Whoever waits may still be pressing on. Whoever walks is not.
    hasJustTalked =
      state.phase === 'dialogue' || (hasJustTalked && action.t === 'wait')
    state = after
  }
  return state
}

/** Plans from where the game is now, and plays it with real keys. */
export async function go(page: Page, plan: (player: Player) => void) {
  const from = await readState(page)
  const player = new Player(from)
  plan(player)
  await play(page, withKeys(page), { from, actions: player.log })
  return player
}

/** The same at once, without keys. For getting to the part under test. */
export async function skipTo(page: Page, plan: (player: Player) => void) {
  const player = new Player(await readState(page))
  plan(player)
  await act(page, player.log)
}

/** Hears everybody out. Gives one of these answers, or the last there is. */
export const say = (player: Player, ...answers: string[]) => {
  while (player.state.dialogue) {
    player.answer(
      (labels, open) =>
        open.find(i => answers.includes(labels[i]!)) ?? open.at(-1)!,
    )
  }
}

/** Hears everybody out and gives the last answer there is. */
export const readOn = (player: Player) => say(player)
