import { shows } from '../browser'
import { boardSeed } from '../game'
import { go, readOn, say, skipTo } from '../play'
import { toStairs } from '@/test-utils/player'
import type { Page, Scenario, Tools } from '../types'

/** A ship on which nothing comes up on the way down and back. */
const SEED = 'stairs'

/** How the screen says that the crew minds a guest there. */
const NOTICED = 'Suspicion: +'

const isDrawn = (page: Page, number: number) =>
  page.waitForFunction(
    (deck: number) => globalThis.__game!.view!().deck === deck,
    number,
  )

/** Up to the stairs to another deck at once, and on with a key. */
async function take(page: Page, number: number) {
  await skipTo(page, player => toStairs(player, number))
  await go(page, player => player.go('up'))
}

async function goDown({ check }: Tools, page: Page) {
  await skipTo(page, player => readOn(player))
  await take(page, 10)
  await isDrawn(page, 10)
  await page.getByText('Deck 10: Guest Cabins').waitFor()
  check('the stairs lead down', true)
  check('to more guests', !(await shows(page, NOTICED)))

  await take(page, 11)
  await page.getByText('CREW ONLY').first().waitFor()
  check('the next ones have a rope across', true)
  await go(page, player => say(player, 'Step over the rope'))
  await isDrawn(page, 11)
  await page.getByText('Restricted area').waitFor()
  check('behind it is the restricted area', true)
  const isTold = await shows(page, `${NOTICED}1 every 4 min`)
  check('the crew notices guests there', isTold)
}

async function findHome({ check }: Tools, page: Page) {
  await page.keyboard.press('KeyM')
  const map = page.getByRole('dialog')
  await map.getByText('Crew Quarters, restricted area').waitFor()
  check('the map opens at this deck', true)
  await map.getByRole('button', { name: 'Deck 9' }).click()
  check('and has the others', await map.getByText('Main Deck').isVisible())
  // The sheet gets shorter, and the second click must not miss it.
  await map.getByRole('button', { name: 'Deck 10' }).dblclick()
  const isOpen = await map.getByText('Guest Cabins').isVisible()
  check('whose buttons stay where they are', isOpen)
  await page.keyboard.press('KeyM')
  await map.waitFor({ state: 'detached' })

  const list = page.locator('.play-goals')
  await list.getByRole('button', { name: /^Your cabin/ }).click()
  await page.waitForFunction(() => globalThis.__game!.view!().arrow)
  check('an arrow leads home from down here', true)
}

async function comeUp({ check }: Tools, page: Page) {
  await take(page, 12)
  await take(page, 14)
  await isDrawn(page, 14)
  const isFaster = await shows(page, `${NOTICED}1 every minute`)
  check('they notice guests faster at the bottom', isFaster)
  await skipTo(page, player => toStairs(player, 9))
  check('but not in the laundry', await shows(page, 'Nobody looks in here'))
  await go(page, player => player.go('up'))
  await isDrawn(page, 9)
  await page.getByText('Deck 9: Main Deck').waitFor()
  check('its elevator goes all the way up', true)
  check('where nobody minds a guest', !(await shows(page, NOTICED)))
}

/** Down all the stairs, and up with the linen. */
async function run(tools: Tools) {
  const { page, errors } = await tools.visit()
  await boardSeed(page, SEED)
  await goDown(tools, page)
  await findHome(tools, page)
  await comeUp(tools, page)
  tools.check('no console errors', errors.length === 0, errors)
}

export const decks: Scenario = { name: 'decks', run }
