import { SHIP_SPEAKERS } from '../constants'
import {
  flag,
  inEarshot,
  later,
  setFlag,
  shortName,
  toast,
  withoutTitle,
  type Ctx,
} from '../context'
import { asideOf, DIRS } from '../grid'
import { isCalm, isZombie, satisfaction, zombiesOf } from '../undead'
import { bite, leanIn } from './bite'
import { SLOWER } from './constants'
import { luresOf, tileBeside, tileOf, walk } from './crowd'
import { canTurn, turned } from './guests'
import type { Npc, Spot } from '../types'
import type { Lures } from './types'

const isOut = ({ home }: Npc) => home !== undefined

const isAnyoneOut = ({ s }: Ctx) => s.ship.npcs.some(npc => isOut(npc))

/** One step of the player's. Everybody else is slower. */
export function follow(c: Ctx, busyId?: string) {
  if (!isAnyoneOut(c)) return
  const steps = flag(c, 'followed') + 1
  setFlag(c, 'followed', steps)
  if (steps % SLOWER === 0) shuffle(c, busyId)
}

/**
 * Everybody who is out takes a step, except for somebody who is busy with the
 * player. But first, whoever leaned in the last time takes a bite, if the
 * player is still there.
 */
export function shuffle(c: Ctx, busyId?: string) {
  if (c.s.result || !isAnyoneOut(c)) return
  const lures = luresOf(c)
  const biter = c.s.ship.npcs.find(
    npc => npc.undead === 'leaning' && lures.player[tileOf(c, npc)] === 1,
  )
  if (biter) bite(c, withoutTitle(biter.name))
  if (c.s.result) return
  const { ship } = c.s
  const to = walk(
    c,
    ship.npcs.filter(npc => isOut(npc) && npc.id !== busyId),
    lures,
  )
  const npcs = ship.npcs.map(npc =>
    to.has(npc) ? arrive(c, npc, to.get(npc)!, lures) : npc,
  )
  c.s.ship = { ...ship, npcs }
  leanIn(c)
  spreadTheWord(c)
}

function arrive(c: Ctx, npc: Npc, at: number, lures: Lures): Npc {
  const { width } = c.s.ship
  const towards = (from: number, to: number) =>
    DIRS.find(dir => tileBeside(c, from, dir) === to)
  const moved: Npc = {
    ...npc,
    x: at % width,
    y: Math.floor(at / width),
    facing: towards(tileOf(c, npc), at) ?? npc.facing,
  }
  if (!isZombie(npc)) {
    const isHome = moved.x === npc.home!.x && moved.y === npc.home!.y
    return isHome ? { ...moved, home: undefined } : moved
  }
  if (lures.player[at] !== 1 || isCalm(c.s)) {
    return { ...moved, undead: 'roaming' }
  }
  const facing = towards(at, tileOf(c, c.s.player))!
  return { ...moved, facing, undead: 'leaning' }
}

/** Whoever stands beside one of them hears how good it is. */
function spreadTheWord(c: Ctx) {
  const { ship } = c.s
  const crowd = new Set(zombiesOf(ship).map(npc => tileOf(c, npc)))
  const isBesideOne = (npc: Npc) =>
    DIRS.some(dir => crowd.has(tileBeside(c, tileOf(c, npc), dir)))
  const told = ship.npcs.filter(npc => canTurn(ship, npc) && isBesideOne(npc))
  if (told.length === 0) return
  for (const { id } of told) {
    if (!inEarshot(c, id)) continue
    toast(
      c,
      `${shortName(c, id)} has no more complaints. That's one more satisfied guest.`,
    )
  }
  const npcs = ship.npcs.map(npc => (told.includes(npc) ? turned(npc) : npc))
  c.s.ship = { ...ship, npcs }
  if (npcs.some(npc => canTurn(ship, npc))) return
  later(c, {
    text: {
      speaker: SHIP_SPEAKERS,
      pages: [
        `Guest satisfaction is at ${satisfaction(c.s.ship)} percent. We're calling it a success.`,
        "A few guests are still holding us back. We know which cabin they're in.",
      ],
    },
  })
}

/**
 * Whoever is there makes way for the player, and goes back later. They change
 * places, unless there is another tile for them. Says who that is.
 */
export function changePlaces(
  c: Ctx,
  { x, y }: Spot,
  aside: Spot = c.s.player,
): string | undefined {
  const { ship, player } = c.s
  const passed = ship.npcs.find(npc => npc.x === x && npc.y === y)
  if (passed) {
    const home = passed.home ?? { x, y }
    const moved = { ...passed, x: aside.x, y: aside.y, home }
    const npcs = ship.npcs.map(npc => (npc === passed ? moved : npc))
    c.s.ship = { ...ship, npcs }
  }
  c.s.player = { ...player, x, y }
  return passed?.id
}

/**
 * Takes the player to the foot of some stairs. They come out of a wall, and
 * nobody has to change decks to make room there. Says who made way.
 */
export function climb(c: Ctx, to: Spot) {
  // Whoever is taken away from a door leaves its lock behind.
  c.y.queue = c.y.queue.filter(({ scene }) => scene?.id !== 'lock')
  c.s.player = { ...c.s.player, facing: 'down' }
  return changePlaces(c, to, asideOf(c.s.ship, to))
}
