import { shows } from '../browser'
import { act, boardSeed, planDay, readState, readView } from '../game'
import { go, readOn, say, skipTo } from '../play'
import { goalPlace } from '@/core'
import { LOCK_TEXT, PINS } from '@/core/content/lock-text'
import { answerTo } from '@/test-utils/pick-lock'
import type { Page, Scenario, Tools } from '../types'
import type { Player } from '@/test-utils/player'

/** A ship on which the steward misses a book, which lies behind a lock. */
const SEED = 'book-191'
const BOOK = 'manual'
const TASK = 'The towel manual'
const PICK = 'Pick the lock'

const pageOf = ({ state }: Player) =>
  state.dialogue?.pages[state.dialogue.page] ?? ''

/** Goes where the arrow leads and says yes, up to this answer. */
function leadTo(player: Player, label: string) {
  for (;;) {
    const { dialogue } = player.state
    const isLast = dialogue?.page === (dialogue?.pages.length ?? 0) - 1
    if (isLast && dialogue?.choices.some(q => q.label === label)) return
    if (dialogue) player.answer((_, open) => open[0]!)
    else player.approach([goalPlace(player.state, BOOK)!])
  }
}

/** Moves one pin after the other, until the door is open. */
function pickOn(player: Player) {
  while (player.state.dialogue) {
    const push = answerTo(pageOf(player))
    player.answer((labels, open) => (push ? labels.indexOf(push) : open[0]!))
  }
}

async function hearOfIt({ check }: Tools, page: Page) {
  await skipTo(page, player => readOn(player))
  await skipTo(page, player => leadTo(player, 'Take the fork'))
  await go(page, player => say(player, 'Take the fork'))
  const task = page
    .locator('.play-goals')
    .getByRole('button', { name: new RegExp(`^${TASK}`) })
  await task.waitFor()
  check('an errand is on the list once somebody has asked', true)
  await task.click()
  await page.waitForFunction(() => globalThis.__game!.view!().arrow)
  check('an arrow leads down to it', await shows(page, 'on deck 11'))
}

async function breakIn({ check }: Tools, page: Page) {
  await skipTo(page, player => leadTo(player, PICK))
  await page.waitForFunction(() => globalThis.__game!.view!().deck === 11)
  const { stats } = await readState(page)
  const { locks } = await readView(page)
  await go(page, player => {
    player.answer(labels => labels.indexOf(PICK))
    const right = answerTo(pageOf(player))
    const wrong = PINS.find(({ answer }) => answer !== right)!
    player.answer(labels => labels.indexOf(wrong.answer))
  })
  await page.getByText(LOCK_TEXT.scrapes[0]!).first().waitFor()
  const now = await readState(page)
  const noise = now.stats.suspicion - stats.suspicion
  check('the wrong answer at a lock is loud', noise >= 3, noise)
  await go(page, player => pickOn(player))
  const after = await readView(page)
  check('the right ones open the door', after.locks < locks, after.locks)
}

async function bringItBack({ check }: Tools, page: Page) {
  await page.waitForFunction(() => globalThis.__game!.view!().marks === 1)
  check('a mark hangs over what is wanted', true)
  await skipTo(page, player => leadTo(player, 'Take the towel manual'))
  await go(page, player => say(player, 'Take the towel manual'))
  const { bag, stats } = await readState(page)
  check('it goes into the bag', bag.includes('manual'), bag)
  await page.getByText('The crew on deck 11 knows you now').waitFor()
  check('and nobody minds a friend on that deck', true)
  await skipTo(page, player =>
    leadTo(player, 'Give the steward the towel manual'),
  )
  await go(page, player =>
    say(player, 'Give the steward the towel manual', 'Take the $40'),
  )
  const after = await readState(page)
  check('it is paid', after.stats.money === stats.money + 40, after.stats)
}

/** Something to do on the crew's decks, with a lock on the way. */
async function run(tools: Tools) {
  const { page, errors } = await tools.visit()
  await boardSeed(page, SEED)
  await hearOfIt(tools, page)
  await breakIn(tools, page)
  await bringItBack(tools, page)
  const { actions } = planDay(await readState(page))
  await act(page, actions)
  await page.getByText(/^Errands below deck: \d of 3/).waitFor()
  tools.check('the final bill counts it', true)
  tools.check('no console errors', errors.length === 0, errors)
}

export const errand: Scenario = { name: 'errand', run }
