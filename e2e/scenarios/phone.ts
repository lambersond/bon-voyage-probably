import { canvases } from '../browser'
import { PHONE, TABLET } from '../constants'
import { armAt, withTouch } from '../drivers'
import { act, board, planDay, readPlayer, readState } from '../game'
import { play } from '../play'
import { isWalkable, STEP, type Action, type Dir, type GameState } from '@/core'
import type { Page, Scenario, Tools } from '../types'

/** Presses made with real touches before the rest is skipped. */
const TOUCHES = 60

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
async function walk(tools: Tools, page: Page, actions: Action[]) {
  let dir: Dir | undefined
  for (const action of actions) {
    dir = clearWay(await readState(page))
    if (dir) break
    await act(page, [action])
  }
  if (dir) await holdPad(tools, page, dir)
  else tools.check('there is room to walk', false)
}

/** What sticks out sideways: the page as a whole, or buttons of the game. */
const cutOff = (page: Page): Promise<string[]> =>
  page.evaluate(() => {
    const width = document.documentElement.clientWidth
    const wide = document.documentElement.scrollWidth > width ? ['page'] : []
    const out = [...document.querySelectorAll('.play button')]
      .filter(button => {
        const box = button.getBoundingClientRect()
        return box.width > 0 && (box.left < 0 || box.right > width)
      })
      .map(button => button.textContent)
    return [...wide, ...out]
  })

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

  await walk(tools, page, plan.actions.slice(TOUCHES))

  for (const url of ['/', '/leaderboard', '/achievements', '/account']) {
    await page.goto(url)
    const wide = await cutOff(page)
    check(`${url} fits`, wide.length === 0, wide)
  }
  check('no console errors', errors.length === 0, errors)

  const tablet = await visit(TABLET)
  await board(tablet.page, 'free')
  const { actions } = planDay(await readState(tablet.page))
  await walk(tools, tablet.page, actions)
}

export const phone: Scenario = { name: 'phone', run }
