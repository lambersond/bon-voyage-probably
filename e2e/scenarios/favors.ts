import { shows } from '../browser'
import { BUY } from '../constants'
import { act, boardSeed, planDay, readState, readView } from '../game'
import { go, readOn } from '../play'
import { inText, ITEMS } from '@/core'
import { Player, visit } from '@/test-utils/player'
import type { Page, Scenario, Tools } from '../types'

/** A ship with a broken thing that nobody has to look for first. */
const SEED = 'favors'
const LAPTOP = { viewport: { width: 1536, height: 730 } }

const ALL = Object.keys(ITEMS) as (keyof typeof ITEMS)[]
const GIVE = ALL.map(id => `Give the ${inText(id)}`)
const USE = ALL.map(id => `Use the ${inText(id)}`)

/** Does this at once, without keys. */
async function skipTo(page: Page, plan: (player: Player) => void) {
  const player = new Player(await readState(page))
  plan(player)
  await act(page, player.log)
}

async function findSomething({ check }: Tools, page: Page) {
  await go(page, player => readOn(player))
  await page.waitForFunction(() => globalThis.__game!.view!().marks === 1)
  check('a question mark hangs over whoever wants something', true)
  await go(page, player => visit(player, player.npc('mate')))
  await page.waitForFunction(() => globalThis.__game!.view!().marks === 0)
  check('it goes once they have been asked', true)
  const wish = page.locator('.play-goals').getByText('Get gifts for back home')
  check('what somebody asks for is on the list', await wish.isVisible())

  await go(page, player => {
    visit(player, player.props('thing', 'playerCabin'))
  })
  const { bag } = await readState(page)
  check('what lies on the floor goes into the bag', bag.length === 1, bag)
  await page.getByText('People will ask you for').waitFor()
  check('a tip explains it', true)
  await page.keyboard.press('KeyB')
  const panel = page.getByRole('dialog', { name: 'Your bag' })
  await panel.getByText('On your list: Get gifts for back home').waitFor()
  check('B shows what it is for', true)
  await page.keyboard.press('KeyB')
  await panel.waitFor({ state: 'detached' })
}

async function giveGifts({ check }: Tools, page: Page) {
  const task = page
    .locator('.play-goals')
    .getByRole('button', { name: /^Get gifts/ })
  await task.click()
  await page.waitForFunction(() => globalThis.__game!.view!().arrow)
  check('an arrow leads to the gift shop', await shows(page, 'or try '))

  await skipTo(page, player => {
    visit(player, player.props('giftCounter'), ...BUY)
  })
  const { stats } = await readState(page)
  check('the shop sells what is missing', stats.money < 200, stats.money)
  await go(page, player => visit(player, player.npc('mate'), ...GIVE))
  check('it is done once they are handed over', (await task.count()) === 0)
}

async function repair({ check }: Tools, page: Page) {
  const signs = async () => {
    const view = await readView(page)
    return view.signs
  }
  await skipTo(page, player => {
    const broken = player.state.ship.props.filter(({ isBroken }) => isBroken)
    visit(player, player.props('noticeBoard'))
    for (;;) {
      const { dir } = player.towardAny(broken)!
      if (!dir) return
      player.go(dir)
    }
  })
  await page.waitForFunction(() => globalThis.__game!.view!().signs === 1)
  check('a yellow sign hangs on what is out of order', true)
  await go(page, player => {
    const broken = player.state.ship.props.filter(({ isBroken }) => isBroken)
    visit(player, broken, ...USE)
  })
  check('it goes with the repair', (await signs()) === 0)
}

/** When a goal can be done is said nowhere but on the list. */
async function readList(tools: Tools) {
  const { page } = await tools.visit(LAPTOP)
  await boardSeed(page, SEED)
  await skipTo(page, player => {
    visit(player, player.npc('mate'))
    visit(player, player.props('noticeBoard'))
  })
  const list = page.locator('.play-goals')
  await list.getByText('Get gifts for back home').waitFor()
  const [asked, goals] = await list.getByRole('list').all()
  const favors = await asked!.getByRole('listitem').count()
  const third = (await goals!.getByRole('listitem').nth(2).boundingBox())!
  const { y, height } = (await list.boundingBox())!
  const isInSight = third.y + third.height <= y + height
  const what = `${favors} favors leave room for three goals`
  tools.check(what, favors === 3 && isInSight, [third, y + height])
}

/** What others would like: found, bought or mended. */
async function run(tools: Tools) {
  await readList(tools)
  const { page, errors } = await tools.visit()
  await boardSeed(page, SEED)
  await findSomething(tools, page)
  await giveGifts(tools, page)
  await repair(tools, page)
  const { actions } = planDay(await readState(page))
  await act(page, actions)
  await page.getByText('Favors done: 2 of 3').waitFor()
  tools.check('the final bill counts them', true)
  const isHome = await shows(page, 'Came home with you')
  tools.check('and shows what came home in the bag', isHome)
  tools.check('no console errors', errors.length === 0, errors)
}

export const favors: Scenario = { name: 'favors', run }
