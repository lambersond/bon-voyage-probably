import { shows } from '../browser'
import { act, boardSeed, playUntil, readState, readView } from '../game'
import { go, readOn } from '../play'
import { isZombie, satisfaction, STEP, type Dir } from '@/core'
import { Player } from '@/test-utils/player'
import type { Page, Scenario, Tools } from '../types'

/** The shrimp gets to three guests, and the bar is not far from there. */
const SEED = 'special-39'

const DIRS = Object.keys(STEP) as Dir[]

/** Gives these answers, or else the last one, until nobody asks any more. */
const say = (player: Player, ...answers: string[]) => {
  while (player.state.dialogue) {
    player.answer(
      (labels, open) =>
        open.find(i => answers.includes(labels[i]!)) ?? open.at(-1)!,
    )
  }
}

/** Walks up to the nearest zombie, and turns to it. Says which way that is. */
function meet(player: Player): Dir {
  for (;;) {
    const { dir } = player.towardAny(player.zombies())!
    if (!dir) break
    player.act({ t: 'move', dir })
    readOn(player)
  }
  const { x, y } = player.state.player
  const dir = DIRS.find(way =>
    player
      .zombies()
      .some(npc => npc.x === x + STEP[way][0] && npc.y === y + STEP[way][1]),
  )!
  player.act({ t: 'face', dir })
  return dir
}

const countZombies = async (page: Page) => {
  const { ship } = await readState(page)
  return ship.npcs.filter(npc => isZombie(npc)).length
}

async function hearTheNews({ check }: Tools, page: Page) {
  await boardSeed(page, SEED)
  await playUntil(page, ({ dialogue }) => dialogue?.incident === 'zombies')
  await page.waitForFunction(
    () => globalThis.__game!.view!().scene === 'satisfaction',
  )
  check('a picture shows how satisfied they are', true)
  await go(page, player => say(player, 'Ask if they are zombies'))
  const { ship } = await readState(page)
  const share = `Satisfied: ${satisfaction(ship)}%`
  check('all can see how many it is', await shows(page, share), share)
}

async function getBitten({ check }: Tools, page: Page) {
  const { green } = await readView(page)
  await go(page, player => {
    meet(player)
    if (!player.state.conditions.includes('bitten')) {
      player.act({ t: 'interact' })
    }
    readOn(player)
  })
  await page.waitForFunction(() => globalThis.__game!.view!().green)
  check('whoever is bitten turns green', !green)
  const { arrow, zombies } = await readView(page)
  check('like whoever did it', zombies > 0, zombies)
  const isTold = await shows(page, 'Pay for something')
  check('and is led to where something costs money', arrow && isTold)
}

async function pay({ check }: Tools, page: Page) {
  const player = new Player(await readState(page))
  const bar = player.props('barCounter')
  while (player.towardAny(bar)?.dir) {
    player.go(player.towardAny(bar)!.dir!)
    readOn(player)
  }
  await act(page, player.log)
  await go(page, thirsty => {
    thirsty.approach(bar)
    say(thirsty, 'Buy water')
  })
  await page.waitForFunction(() => !globalThis.__game!.view!().green)
  const { conditions } = await readState(page)
  check('four dollars put an end to it', !conditions.includes('bitten'))
  await go(page, curious => {
    curious.act({ t: 'interact' })
    say(
      curious,
      'Ask about the one who woke up',
      "Print everybody's final bill",
    )
  })
}

async function disappointSomebody({ check }: Tools, page: Page) {
  const before = await countZombies(page)
  await go(page, player => {
    player.act({ t: 'move', dir: meet(player) })
    readOn(player)
  })
  const after = await countZombies(page)
  check('a bill turns one of them back', after === before - 1, after)
}

async function run(tools: Tools) {
  const { page } = await tools.visit()
  await hearTheNews(tools, page)
  await getBitten(tools, page)
  await pay(tools, page)
  await disappointSomebody(tools, page)
}

export const outbreak: Scenario = { name: 'outbreak', run }
