import { LAST_GUEST_DECK } from '../constants'
import { makeRng } from '../rng'
import { Builder, orUndefined, Retry } from './builder'
import { castAll } from './cast'
import { cutDoors } from './doors'
import { furnish } from './furnish'
import { closeHull } from './hull'
import { lockRooms } from './locks'
import { planBlock } from './plan-block'
import { packRooms } from './rooms'
import { cutLift, cutStairs } from './stairs'
import { validateDeck } from './validate-ship'
import type { Ship, TileKind } from '../types'
import type { DeckPlan, Rect } from './types'

/** Rows between the edge of the grid and the first wall. */
const MARGIN = 3
/** Fewest columns that hold a deck full of rooms. */
const LEAST_WIDTH = 24

/** The rows and columns that the hull leaves for rooms. */
function blockOf(b: Builder): Rect {
  const rows = { y: MARGIN, h: b.height - 2 * MARGIN }
  const columns = Array.from({ length: b.width }, (_, x) => x).filter(x =>
    b.cells({ ...rows, x, w: 1 }).every(i => b.depth[i]! >= 3),
  )
  if (columns.length < LEAST_WIDTH) throw new Retry('narrow hull')
  return { ...rows, x: columns[0]!, w: columns.length }
}

/** Throws Retry when a random draw does not work out. */
function attempt(seed: string, plan: DeckPlan, isLast: boolean): Ship {
  const r = makeRng(seed)
  const b = new Builder(r, r.int(40, 45), r.int(17, 21), plan.number)
  closeHull(b, r.int(6, 9), r.int(1, 3), plan.bowRight)
  const { floor } = plan
  const strips = planBlock(b, blockOf(b), { floor, isClosed: true })
  packRooms(b, strips, plan.needs, rng => rng.pick(plan.fill))
  cutDoors(b)
  const down: TileKind =
    plan.number === LAST_GUEST_DECK ? 'stairsRoped' : 'stairsDown'
  cutStairs(b, isLast ? ['stairsUp'] : ['stairsUp', down])
  if (isLast) cutLift(b)
  furnish(b)
  if (!castAll(b, plan.people)) throw new Retry('casting')
  const up = b.tiles.indexOf('stairsUp') + b.width
  const deck: Ship = {
    seed,
    name: plan.name,
    width: b.width,
    height: b.height,
    tiles: b.tiles,
    decks: [{ number: plan.number, name: plan.name, y: 0, h: b.height }],
    stairs: [],
    rooms: lockRooms(b.rooms, seed),
    props: b.props,
    npcs: b.npcs,
    spawn: {
      x: up % b.width,
      y: Math.floor(up / b.width),
      facing: 'down',
    },
  }
  const [problem] = validateDeck(deck)
  if (problem) throw new Retry(problem)
  return deck
}

const MAX_ATTEMPTS = 200

/** A deck below the main one, closed on all sides, as a ship of its own. */
export function buildLowerDeck(
  seed: string,
  plan: DeckPlan,
  isLast: boolean,
): { deck: Ship; attempts: number } {
  for (let n = 0; n < MAX_ATTEMPTS; n++) {
    const deck = orUndefined(() => attempt(`${seed}#${n}`, plan, isLast))
    if (deck) return { deck, attempts: n + 1 }
  }
  throw new Error(`No deck ${plan.number} for ${seed}`)
}
