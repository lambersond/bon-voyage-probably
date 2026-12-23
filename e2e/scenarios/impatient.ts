import { PHONE } from '../constants'
import { act, isSame, readState, ready } from '../game'
import { createGame, type Action } from '@/core'
import { EXPERT, playDay } from '@/test-utils/bot'
import { Player } from '@/test-utils/player'
import type { Page, Scenario, Tools } from '../types'

const SEED = 'calm'
/** As fast as people press to get a talk over with. */
const EVERY_MS = 250
/** Enough to get through every page, and to go on for a while after that. */
const PRESSES = 16
/** Time to see that the talk has stopped, and to try again. */
const MOMENT_MS = 700
const ANSWERS = '[data-talk] li button'

const { width, height } = PHONE.viewport
const SCREENS = {
  desktop: {},
  upright: PHONE,
  sideways: { ...PHONE, viewport: { width: height, height: width } },
}

/** The day up to the first talk with more than one page and some answers. */
function untilAsked(): Action[] {
  const player = new Player(createGame(SEED))
  let actions: Action[] | undefined
  player.onStep = (_, __, { dialogue }) => {
    if (!dialogue || dialogue.page > 0 || dialogue.pages.length === 1) return
    if (dialogue.choices.length > 1) actions ??= [...player.log]
  }
  playDay(player, EXPERT, 1)
  return actions!
}

async function firstLine(page: Page) {
  const { dialogue } = await readState(page)
  return dialogue?.pages[0]
}

/** Comes to the question, and goes on pressing where "Next" was. */
async function pressOn(
  page: Page,
  actions: Action[],
  press: (x: number, y: number) => Promise<void>,
) {
  await page.goto('/play')
  await page.waitForFunction(() => globalThis.__game?.start !== undefined)
  await page.evaluate((seed: string) => globalThis.__game!.start(seed), SEED)
  await ready(page)
  await act(page, actions)
  const line = await firstLine(page)
  const box = await page.locator('[data-talk] button').last().boundingBox()
  const x = box.x + box.width / 2
  const y = box.y + box.height / 2
  for (let n = 0; n < PRESSES; n++) {
    await press(x, y)
    await page.waitForTimeout(EVERY_MS)
  }
  return {
    x,
    y,
    line,
    isUnanswered: isSame(await firstLine(page), line),
    /** The place in the list of the answer that lies there now. */
    under: await page
      .locator(ANSWERS)
      .evaluateAll(
        (answers: Element[], [left, top]: [number, number]) =>
          answers.indexOf(
            document.elementFromPoint(left, top)!.closest('button')!,
          ),
        [x, y],
      ),
  }
}

/** The talk goes on after an answer. */
const goesOn = (page: Page, line?: string) =>
  page.waitForFunction(
    (before?: string) =>
      globalThis.__game!.state()!.dialogue?.pages[0] !== before,
    line,
    { timeout: 1000 },
  )

/** Goes on pressing "Next" when the talk has stopped and wants an answer. */
async function run({ check, visit }: Tools) {
  const actions = untilAsked()
  for (const [name, screen] of Object.entries(SCREENS)) {
    const { page, errors } = await visit(screen)
    const press = (x: number, y: number) =>
      screen === SCREENS.desktop
        ? page.mouse.click(x, y)
        : page.touchscreen.tap(x, y)

    const first = await pressOn(page, actions, press)
    check(
      `${name}: pressing "Next" on and on gives no answer`,
      first.isUnanswered,
    )
    check(
      `${name}: though one lies right there`,
      first.under !== -1,
      first.under + 1,
    )
    const answers = page.locator(ANSWERS)
    const box = await answers.nth(first.under === 0 ? 1 : 0).boundingBox()
    await press(box.x + box.width / 2, box.y + box.height / 2)
    await goesOn(page, first.line)
    check(`${name}: another answer works at once`, true)

    const second = await pressOn(page, actions, press)
    await page.waitForTimeout(MOMENT_MS)
    await press(second.x, second.y)
    await goesOn(page, second.line)
    check(`${name}: the one right there works after a moment`, true)
    check('no console errors', errors.length === 0, errors)
  }
}

export const impatient: Scenario = { name: 'impatient', run }
