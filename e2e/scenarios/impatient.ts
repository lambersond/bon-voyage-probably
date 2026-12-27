import { PHONE } from '../constants'
import { act, boardSeed, isSame, readState } from '../game'
import { createGame, type Action } from '@/core'
import { EXPERT, playDay } from '@/test-utils/bot'
import { Player } from '@/test-utils/player'
import type { Page, Press, Scenario, Tools } from '../types'

const SEED = 'calm'
/** As fast as people press to get a talk over with. */
const EVERY_MS = 250
/** They go on for this long before they see that the talk has stopped. */
const UNREAD_MS = 900
/** Then they look at it, and try again. */
const MOMENT_MS = 700
/** Some never stop. Nobody has to press an answer for longer than this. */
const STUBBORN_MS = 4000
/** More than enough to press "Next" through every page. */
const READING_MS = 10_000
const ANSWERS = '[data-talk] li button'

const { width, height } = PHONE.viewport
const SCREENS = {
  desktop: {},
  upright: PHONE,
  sideways: { ...PHONE, viewport: { width: height, height: width } },
}

/**
 * The day up to the first incident with more than one page and some answers,
 * which are long enough to lie where "Next" was.
 */
function untilAsked(): Action[] {
  const player = new Player(createGame(SEED))
  let actions: Action[] | undefined
  player.onStep = (_, __, { dialogue }) => {
    if (!dialogue?.incident || dialogue.page > 0) return
    const { choices, pages } = dialogue
    if (pages.length > 1 && choices.length > 1) actions ??= [...player.log]
  }
  playDay(player, EXPERT, 1)
  return actions!
}

async function firstLine(page: Page) {
  const { dialogue } = await readState(page)
  return dialogue?.pages[0]
}

/** Presses one spot again and again, for some time at most. */
async function pressWhile(
  page: Page,
  press: () => Promise<void>,
  forMs: number,
  isGoingOn = async () => true,
) {
  const end = Date.now() + forMs
  while (Date.now() < end && (await isGoingOn())) {
    await press()
    await page.waitForTimeout(EVERY_MS)
  }
}

/** Comes to the question, and goes on pressing where "Next" was. */
async function pressOn(page: Page, actions: Action[], press: Press) {
  await boardSeed(page, SEED)
  await act(page, actions)
  const line = await firstLine(page)
  const box = await page.locator('[data-talk] button').last().boundingBox()
  const x = box.x + box.width / 2
  const y = box.y + box.height / 2
  const pressThere = () => press(x, y)
  const answers = page.locator(ANSWERS)
  const isReading = async () => (await answers.count()) === 0
  await pressWhile(page, pressThere, READING_MS, isReading)
  const askedAt = Date.now()
  await pressWhile(page, pressThere, UNREAD_MS)
  return {
    pressThere,
    askedAt,
    line,
    isUnanswered: isSame(await firstLine(page), line),
    /** The place in the list of the answer that lies there now. */
    under: await answers.evaluateAll(
      (all: Element[], [left, top]: [number, number]) =>
        all.indexOf(document.elementFromPoint(left, top)!.closest('button')!),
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
    const press: Press = (x, y) =>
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
    await second.pressThere()
    await goesOn(page, second.line)
    check(`${name}: the one right there works after a moment`, true)

    const third = await pressOn(page, actions, press)
    await pressWhile(page, third.pressThere, STUBBORN_MS, async () =>
      isSame(await firstLine(page), third.line),
    )
    const tookMs = Date.now() - third.askedAt
    check(
      `${name}: nobody is stuck who never stops pressing`,
      tookMs < STUBBORN_MS,
      `${tookMs} ms`,
    )
    check('no console errors', errors.length === 0, errors)
  }
}

export const impatient: Scenario = { name: 'impatient', run }
