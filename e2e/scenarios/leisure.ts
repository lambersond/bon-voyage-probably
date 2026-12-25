import { shows } from '../browser'
import { PHONE } from '../constants'
import { KEYS, withKeys } from '../drivers'
import { act, boardSeed, readState } from '../game'
import { play } from '../play'
import {
  isWater,
  lockedRoomAt,
  roomAt,
  STEP,
  type Action,
  type Dir,
} from '@/core'
import { Player, settleDown } from '@/test-utils/player'
import type { Page, Scenario, Tools } from '../types'

/** A ship with a locked cabin near the cabin of the player. */
const SEED = 'restful'
const TIP = 'A minute goes by every second while you rest'

const DIRS = Object.keys(STEP) as Dir[]
const BACK: Record<Dir, Dir> = {
  up: 'down',
  down: 'up',
  left: 'right',
  right: 'left',
}

const readClock = async (page: Page) => {
  const { clock } = await readState(page)
  return clock
}

const readView = (page: Page) => page.evaluate(() => globalThis.__game!.view!())

/** Plans from where the game is now, and plays it with real keys. */
async function go(page: Page, plan: (player: Player) => void) {
  const from = await readState(page)
  const player = new Player(from)
  plan(player)
  await play(page, withKeys(page), { from, actions: player.log })
  return player
}

const readOn = (player: Player) => {
  while (player.state.dialogue) player.answer((_, open) => open.at(-1)!)
}

/** Rooms are dark until the player has looked inside. */
async function explore({ check }: Tools, page: Page) {
  await go(page, player => readOn(player))
  const { ship } = await readState(page)
  const { unknown: dark, hidden, locks } = await readView(page)
  const indoors = ship.rooms.filter(
    ({ kind }) => kind !== 'pool' && kind !== 'outerDeck',
  )
  check('all rooms but one are dark', dark === indoors.length - 1, dark)
  const home = ship.rooms.find(({ kind }) => kind === 'playerCabin')!
  const unseen = [...ship.props, ...ship.npcs].filter(({ roomId }) =>
    indoors.some(({ id }) => id === roomId && id !== home.id),
  )
  check('and hide what is in them', hidden === unseen.length, hidden)
  const shut = ship.tiles.filter((_, i) =>
    lockedRoomAt(ship, i % ship.width, Math.floor(i / ship.width)),
  )
  check('padlocks hang on the locked doors', locks === shut.length, locks)

  const isDoorway = (x: number, y: number) => !roomAt(ship, x, y)
  await go(page, player => {
    for (;;) {
      const { dir } = player.toward((x, y) => isDoorway(x, y))!
      if (!dir) return
      player.act({ t: 'move', dir })
    }
  })
  await page.waitForFunction(
    (before: number) => globalThis.__game!.view!().unknown === before - 1,
    dark,
  )
  check('the next one lights up from the doorway', true)
  const isHome = (x: number, y: number) => roomAt(ship, x, y) === home
  await go(page, player => {
    player.act({ t: 'move', dir: player.toward(isHome)!.dir! })
  })
  const { unknown } = await readView(page)
  check('and stays lit', unknown === dark - 1)
}

async function knock({ check }: Tools, page: Page) {
  const { ship } = await readState(page)
  const doors = ship.tiles
    .map((_, i) => ({ x: i % ship.width, y: Math.floor(i / ship.width) }))
    .filter(({ x, y }) => lockedRoomAt(ship, x, y)?.kind === 'cabin')
  let toward: Dir | undefined
  await go(page, player => {
    for (;;) {
      const { dir } = player.towardAny(doors)!
      if (!dir) break
      player.act({ t: 'move', dir })
    }
    const { x, y } = player.state.player
    toward = DIRS.find(dir =>
      doors.some(d => d.x === x + STEP[dir][0] && d.y === y + STEP[dir][1]),
    )
    player.act({ t: 'face', dir: toward! })
  })
  check('a locked door says so', await shows(page, 'Locked. Knock'))
  const { player: outside } = await readState(page)
  await go(page, player => {
    player.act({ t: 'interact' })
    if (!player.state.dialogue) throw new Error('Nobody answers')
    readOn(player)
  })
  await withKeys(page).go(toward!)
  await page.waitForTimeout(600)
  const { player } = await readState(page)
  check(
    'and stays shut after a knock',
    player.x === outside.x && player.y === outside.y,
  )
}

async function setPace(page: Page, steps: number) {
  await page.keyboard.press('Escape')
  await page.getByText(`${steps}`, { exact: true }).click()
  await page.getByRole('button', { name: 'Back to the ship' }).click()
  await page.waitForFunction(
    (pace: number) => globalThis.__game!.state()!.pace === pace,
    steps,
  )
}

/** Up and down the corridor, for as many steps. */
const stroll = (player: Player, steps: number) => {
  const { ship } = player.state
  const start = { ...player.state.player }
  const dir = DIRS.find(way => {
    const [dx, dy] = STEP[way]
    const isFloor = (n: number) =>
      roomAt(ship, start.x + dx * n, start.y + dy * n)?.kind === 'corridor'
    return isFloor(1) && isFloor(2)
  })!
  const way: Action[] = [dir, dir, BACK[dir], BACK[dir]].map(to => ({
    t: 'move',
    dir: to,
  }))
  for (let n = 0; n < steps; n++) player.act(way[n % 4]!)
}

async function changePace({ check }: Tools, page: Page) {
  for (const [steps, minutes] of [
    [1, 4],
    [4, 1],
    [2, 2],
  ] as const) {
    await setPace(page, steps)
    const before = await readClock(page)
    await go(page, player => stroll(player, 4))
    const passed = (await readClock(page)) - before
    check(`four steps at pace ${steps}`, passed === minutes, `${passed} min`)
  }
}

async function rest({ check }: Tools, page: Page) {
  await go(page, player => settleDown(player, 'railing'))
  const isShown = await shows(page, 'Leaning on the railing')
  check('the player leans on the railing', isShown)
  check('a tip explains it', await shows(page, TIP))

  const start = await readClock(page)
  const startedAt = Date.now()
  const reaches = (minutes: number) =>
    page.waitForFunction(
      (clock: number) => globalThis.__game!.state()!.clock >= clock,
      start + minutes,
    )
  await reaches(1)
  const firstAt = Date.now()
  await reaches(6)
  const perMinute = (Date.now() - firstAt) / 5
  check(
    'a minute takes about a second',
    perMinute > 900 && perMinute < 1200 && firstAt - startedAt < 1500,
    `${perMinute} ms`,
  )

  await page.keyboard.press('KeyH')
  await page.getByRole('dialog', { name: 'How to stay healthy' }).waitFor()
  check('H explains health', await shows(page, 'Water fountain'))
  const paused = await readClock(page)
  await page.waitForTimeout(2500)
  check('no time goes by meanwhile', (await readClock(page)) === paused)
  await page.keyboard.press('KeyH')

  await withKeys(page).use()
  await page.waitForFunction(() => !globalThis.__game!.state()!.pastime)
  const up = await readClock(page)
  await page.waitForTimeout(1500)
  check('nor after getting up', (await readClock(page)) === up)

  const { player } = await readState(page)
  const [toRailing] = KEYS[player.facing]
  await page.keyboard.down(toRailing)
  await withKeys(page).use()
  await page.waitForTimeout(700)
  const { pastime } = await readState(page)
  check('a key that is still down does not end a rest', pastime !== undefined)
  await page.keyboard.up(toRailing)
}

/** To the edge of the pool, facing a way with room for a few strokes. */
async function walkToPool(page: Page) {
  const player = new Player(await readState(page))
  const { ship } = player.state
  const wayIn = (x: number, y: number) =>
    DIRS.find(dir => {
      const [dx, dy] = STEP[dir]
      return [1, 2, 3].every(n => isWater(ship, x + dx * n, y + dy * n))
    })
  for (;;) {
    readOn(player)
    const { dir } = player.toward((x, y) => wayIn(x, y) !== undefined)!
    if (!dir) break
    player.act({ t: 'move', dir })
  }
  const dir = wayIn(player.state.player.x, player.state.player.y)!
  player.act({ t: 'face', dir })
  await act(page, player.log)
  return dir
}

const isSwimming = async (page: Page) => {
  const { swimming } = await readView(page)
  return swimming
}

/** Holds a key until the player is on another tile. */
async function moveOn(page: Page, dir: Dir) {
  const [key] = KEYS[dir]
  const { player } = await readState(page)
  await page.keyboard.down(key)
  await page.waitForFunction(({ x, y }: { x: number; y: number }) => {
    const now = globalThis.__game!.state()!.player
    return now.x !== x || now.y !== y
  }, player)
  await page.keyboard.up(key)
}

async function swim({ check }: Tools, page: Page) {
  const dir = await walkToPool(page)
  const isEarly = await isSwimming(page)
  await moveOn(page, dir)
  const start = await readClock(page)
  const startedAt = Date.now()
  const isDrawn = await isSwimming(page)
  check('a key that is held leads to a swim in the pool', !isEarly && isDrawn)

  for (const way of [dir, BACK[dir], dir, BACK[dir], dir, BACK[dir]])
    await moveOn(page, way)
  const minutes = (await readClock(page)) - start
  const seconds = (Date.now() - startedAt) / 1000
  check(
    'no matter how far, a minute of it takes a second',
    minutes > 0 && Math.abs(minutes - seconds) < 1.5,
    `${minutes} min in ${seconds} s`,
  )
  check('and the player is still swimming', await isSwimming(page))

  while (await isSwimming(page)) await moveOn(page, BACK[dir])
  // The key may have started one more step.
  await page.waitForTimeout(500)
  const end = await readClock(page)
  await page.waitForTimeout(1500)
  check('no time goes by on dry land', (await readClock(page)) === end)
}

/** An arrow leads to what is picked on the list. */
async function pickGoal({ check }: Tools, page: Page) {
  const leads = async (isLeading: boolean) => {
    await page.waitForFunction(
      (is: boolean) => globalThis.__game!.view!().arrow === is,
      isLeading,
    )
  }
  await leads(false)
  await page.locator('.play-goals button').first().click()
  await leads(true)
  check('an arrow leads to a task that is picked', true)
  await page.keyboard.press('Space')
  await page.waitForTimeout(300)
  await leads(true)
  check('the next press is for the ship again', true)
  await page.keyboard.press('KeyL')
  const list = page.getByRole('dialog', { name: 'Your list for today' })
  await list.getByRole('button', { pressed: true }).click()
  await leads(false)
  check('it goes when the task is picked again', (await list.count()) === 0)
}

/** Whether a text lies over the middle of the player. */
const isHidden = (page: Page) =>
  page.evaluate(() => {
    const { player, camera } = globalThis.__game!.view!()
    const view = document.querySelector('.view canvas')!
    const { left, top, width } = view.getBoundingClientRect()
    const scale = width / 240
    const x = left + (player.x + 8 - camera.x) * scale
    const y = top + (player.y + 12 - camera.y) * scale
    return [...document.querySelectorAll('.view p')].some(text => {
      const box = text.getBoundingClientRect()
      const isAcross = box.left < x && x < box.right
      return isAcross && box.top < y && y < box.bottom
    })
  })

async function restOnPhone({ check, visit }: Tools) {
  const { page } = await visit(PHONE)
  await boardSeed(page, SEED)
  const player = new Player(await readState(page))
  readOn(player)
  settleDown(player, 'railing')
  await act(page, player.log)
  const tip = page.getByText(TIP)
  await tip.waitFor()
  check(
    'on a phone, the tip leaves the player in sight',
    !(await isHidden(page)),
  )
  await tip.waitFor({ state: 'hidden' })
  const remark = page.locator('.view [role=status] p')
  check('it makes way for a remark', (await remark.count()) === 1)
  check('and so does that', !(await isHidden(page)))

  await page.getByRole('button', { name: /^Health/ }).tap()
  await page.getByRole('dialog', { name: 'How to stay healthy' }).waitFor()
  check('a tap on the health bar explains it, too', true)
}

/** The parts of the day in which nothing goes wrong. */
async function run(tools: Tools) {
  const { check, visit } = tools
  const { page, errors } = await visit()
  await boardSeed(page, SEED)
  await explore(tools, page)
  await knock(tools, page)
  await changePace(tools, page)
  await rest(tools, page)
  await swim(tools, page)
  await pickGoal(tools, page)
  check('no console errors', errors.length === 0, errors)
  await restOnPhone(tools)
}

export const leisure: Scenario = { name: 'leisure', run }
