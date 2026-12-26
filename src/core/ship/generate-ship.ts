import { makeRng } from '../rng'
import { Builder, Retry } from './builder'
import { castNpcs } from './cast'
import { SHIP_NAMES } from './constants'
import { cutDoors } from './doors'
import { furnish } from './furnish'
import { shapeHull } from './hull'
import { addBridge, addOpenDeck, addPool } from './landmarks'
import { layOut } from './layout'
import { lockRooms } from './locks'
import { packRooms } from './rooms'
import { validateShip } from './validate-ship'
import type { Ship } from '../types'
import type { PoolPlace, Rect } from './types'

/** Checked by the tests. Used only if a seed fails every attempt. */
const FALLBACK_SEED = 'harbor-master'
const MAX_ATTEMPTS = 150

/** Throws Retry when a random draw does not work out. */
function attempt(seed: string): Ship {
  const r = makeRng(`${seed}|ship`)
  const height = r.int(25, 28)
  const poolAt = r.pick<PoolPlace>(['end', 'end', 'middle'])
  const width = poolAt === 'middle' ? 48 : r.int(45, 48)
  const b = new Builder(r, width, height)
  const bowRight = r.chance(50)
  const bow = r.int(9, 12)
  shapeHull(b, bow, r.int(1, 4), bowRight)

  const bridgeRight = poolAt === 'middle' || r.chance(70) ? bowRight : !bowRight
  const flip = (rect: Rect): Rect =>
    bridgeRight ? rect : { ...rect, x: width - rect.x - rect.w }
  const { strips, pool, bridgeX } = layOut(b, poolAt, flip)
  packRooms(b, strips)
  addBridge(b, bridgeX, flip)
  addPool(b, flip(pool))
  addOpenDeck(b)
  cutDoors(b)
  furnish(b)
  const spawn = findSpawn(b)
  b.used[spawn] = 1
  if (!castNpcs(b)) throw new Retry('casting')

  return {
    seed,
    name: r.pick(SHIP_NAMES),
    width,
    height,
    tiles: b.tiles,
    rooms: lockRooms(b.rooms, seed),
    props: b.props,
    npcs: b.npcs,
    spawn: {
      x: spawn % width,
      y: Math.floor(spawn / width),
      facing: 'down',
    },
  }
}

/** A free tile beside the player's bed. */
function findSpawn(b: Builder): number {
  const home = b.rooms.find(q => q.kind === 'playerCabin')!
  const beds = new Set(
    b.props.filter(p => p.kind === 'bed').map(p => b.at(p.x, p.y)),
  )
  const spawn = b.r
    .shuffle(b.cells(home))
    .find(i => b.isFree(i) && !b.used[i] && b.around(i).some(n => beds.has(n)))
  if (spawn === undefined) throw new Retry('no spawn')
  return spawn
}

function tryOnce(seed: string): Ship | undefined {
  try {
    const ship = attempt(seed)
    return validateShip(ship).length > 0 ? undefined : ship
  } catch (error) {
    if (error instanceof Retry) return undefined
    throw error
  }
}

/** Attempts used per seed, for the tests and tuning. */
export function buildShip(seed: string): { ship: Ship; attempts: number } {
  for (let n = 0; n < MAX_ATTEMPTS; n++) {
    const ship = tryOnce(`${seed}#${n}`)
    if (ship) return { ship: { ...ship, seed }, attempts: n + 1 }
  }
  for (let n = 0; ; n++) {
    const ship = tryOnce(`${FALLBACK_SEED}#${n}`)
    if (ship) return { ship: { ...ship, seed }, attempts: MAX_ATTEMPTS + n + 1 }
  }
}

export const generateShip = (seed: string): Ship => buildShip(seed).ship
