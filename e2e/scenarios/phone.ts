import { canvases } from '../browser'
import { BUY, PHONE, TABLET } from '../constants'
import { armAt, withTouch } from '../drivers'
import {
  act,
  board,
  boardSeed,
  planDay,
  playUntil,
  readPlayer,
  readState,
} from '../game'
import { play } from '../play'
import { isWalkable, STEP, type Dir, type GameState } from '@/core'
import { Player, visit } from '@/test-utils/player'
import type { Page, Scenario, Tools } from '../types'

/** Presses made with real touches before the rest is skipped. */
const TOUCHES = 60

const SMALL_SCREENS = {
  // An iPhone SE with larger text, with and without the bars of the browser.
  'shortest phone': { ...PHONE, viewport: { width: 320, height: 454 } },
  'narrowest phone': { ...PHONE, viewport: { width: 320, height: 553 } },
  // One half of an Android phone.
  'split screen': { ...PHONE, viewport: { width: 412, height: 360 } },
  'narrow window': { viewport: { width: 360, height: 640 } },
}
/** Phones on which the bar at the top has just enough room. */
const TIGHT_WIDTHS = [320, 384, 402]
/** Has a long question early on, and later a countdown in a power cut. */
const FULL_DAY = 'thumb'

/** A direction with a few free tiles, if nothing else is going on. */
function clearWay(state: GameState): Dir | undefined {
  if (state.phase !== 'explore' || state.urgent) return undefined
  const { x, y } = state.player
  return (Object.keys(STEP) as Dir[]).find(dir => {
    const [dx, dy] = STEP[dir]
    return [1, 2, 3, 4].every(n => isWalkable(state, x + dx * n, y + dy * n))
  })
}

async function holdPad({ check }: Tools, page: Page, dir: Dir) {
  const cdp = await page.context().newCDPSession(page)
  const touch = (type: string, touchPoints: object[]) =>
    cdp.send('Input.dispatchTouchEvent', { type, touchPoints })
  const start = await readPlayer(page)
  await touch('touchStart', [await armAt(page, dir)])
  await page.waitForFunction(
    ({ x, y }: { x: number; y: number }) => {
      const { player } = globalThis.__game!.state()!
      return Math.abs(player.x - x) + Math.abs(player.y - y) >= 2
    },
    start,
    { timeout: 5000 },
  )
  await touch('touchEnd', [])
  check('holding the pad keeps walking', true, dir)
  await page.waitForTimeout(500)
  const stopped = await readPlayer(page)
  await page.waitForTimeout(700)
  const { x, y } = await readPlayer(page)
  check('letting go stops', x === stopped.x && y === stopped.y)
}

/** Goes on with the day until there is room to walk, and holds the pad. */
async function walk(tools: Tools, page: Page) {
  await playUntil(page, state => clearWay(state) !== undefined)
  await holdPad(tools, page, clearWay(await readState(page))!)
}

/** The list scrolls, so its buttons may be out of sight. */
const BUTTONS = '.play button:not(.play-goals *)'

/** What does not fit: the width of the page, or buttons of the game. */
const cutOff = (page: Page): Promise<string[]> =>
  page.evaluate((buttons: string) => {
    const { clientWidth, clientHeight, scrollWidth } = document.documentElement
    const wide = scrollWidth > clientWidth ? ['page'] : []
    const out = [...document.querySelectorAll(buttons)]
      .filter(button => {
        const { width, left, right, top, bottom } =
          button.getBoundingClientRect()
        const isInside =
          left >= 0 &&
          right <= clientWidth &&
          top >= 0 &&
          bottom <= clientHeight
        return width > 0 && !isInside
      })
      .map(button => button.textContent)
    return [...wide, ...out]
  }, BUTTONS)

/** Buttons, and parts of the pad, with something else in front of them. */
const covered = (page: Page): Promise<string[]> =>
  page.evaluate((buttons: string) => {
    const quarters = [0.25, 0.5, 0.75]
    return [...document.querySelectorAll(`${buttons}, .pad > *`)]
      .filter(part => {
        const { x, y, width, height } = part.getBoundingClientRect()
        const isFree = quarters.every(across =>
          quarters.every(down =>
            part.contains(
              document.elementFromPoint(x + width * across, y + height * down),
            ),
          ),
        )
        return width > 0 && !isFree
      })
      .map(part => part.textContent || 'pad')
  }, BUTTONS)

const isAsked = ({ dialogue }: GameState) =>
  dialogue !== undefined &&
  dialogue.page === dialogue.pages.length - 1 &&
  dialogue.choices.length > 3

const isRushed = ({ phase, urgent, conditions }: GameState) =>
  phase === 'explore' && urgent !== undefined && conditions.includes('dark')

/** Looks for the last answer, and for the buttons when the screen is full. */
async function checkSmall(
  { check, visit }: Tools,
  name: string,
  screen: Record<string, unknown>,
) {
  const { page } = await visit(screen)
  await boardSeed(page, FULL_DAY)

  await playUntil(page, isAsked)
  const last = page.locator('[data-talk] li button:not([aria-disabled])').last()
  const isInReach = await last.click({ trial: true, timeout: 8000 }).then(
    () => true,
    () => false,
  )
  check(`${name}: the last answer can be pressed`, isInReach)

  await playUntil(page, isRushed)
  const lost = [...(await cutOff(page)), ...(await covered(page))]
  check(`${name}: so can every button`, lost.length === 0, lost)
  const waits = page.locator('.play button:visible', { hasText: 'Wait' })
  check(`${name}: one of them is for waiting`, (await waits.count()) === 1)
}

/** Buys and picks up things until it takes two digits to count them. */
function fillBag(player: Player) {
  const { rooms } = player.state.ship
  const shut = new Set(rooms.filter(r => r.locked).map(({ id }) => id))
  visit(player, player.props('giftCounter'), ...BUY)
  while (player.state.bag.length < 10) {
    const things = player.props('thing').filter(q => !shut.has(q.roomId))
    visit(player, things)
  }
}

async function checkFullBag(tools: Tools) {
  const { page } = await tools.visit(PHONE)
  await boardSeed(page, 'calm')
  const player = new Player(await readState(page))
  fillBag(player)
  await act(page, player.log)
  for (const width of TIGHT_WIDTHS) {
    await page.setViewportSize({ width, height: 800 })
    const { height } = (await page.locator('.play-top').boundingBox())!
    tools.check(`${width} pixels fit a full bag`, height < 60, height)
  }
}

async function run(tools: Tools) {
  const { check, visit } = tools
  const { page, errors } = await visit(PHONE)
  await board(page, 'free')
  check('one canvas', (await canvases(page)) === 1)
  const hidden = await cutOff(page)
  check('the game fits', hidden.length === 0, hidden)

  const plan = planDay(await readState(page))
  const kinds = new Set(plan.actions.slice(0, TOUCHES).map(({ t }) => t))
  await play(page, withTouch(page), {
    from: plan.from,
    actions: plan.actions.slice(0, TOUCHES),
  })
  check('sixty actions by touch', kinds.has('choose'), [...kinds])

  await walk(tools, page)

  for (const url of ['/', '/leaderboard', '/achievements', '/account']) {
    await page.goto(url)
    const wide = await cutOff(page)
    check(`${url} fits`, wide.length === 0, wide)
  }
  check('no console errors', errors.length === 0, errors)

  for (const [name, screen] of Object.entries(SMALL_SCREENS))
    await checkSmall(tools, name, screen)
  await checkFullBag(tools)

  const tablet = await visit(TABLET)
  await board(tablet.page, 'free')
  await walk(tools, tablet.page)
}

export const phone: Scenario = { name: 'phone', run }
