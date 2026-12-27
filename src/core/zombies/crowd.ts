import {
  DIRS,
  distances,
  doorsOf,
  DRY,
  isWater,
  lookup,
  STAIRS,
  STEP,
  stepsBeside,
  WATER,
} from '../grid'
import { isCalm, isZombie } from '../undead'
import { NOTICES, SIGNED } from './constants'
import { canTurn } from './guests'
import type { Ctx } from '../context'
import type { Dir, Npc, Spot } from '../types'
import type { Lures, Walker } from './types'

export const tileOf = ({ s }: Ctx, { x, y }: Spot) => y * s.ship.width + x

export const tileBeside = ({ s }: Ctx, at: number, dir: Dir) =>
  at + STEP[dir][1] * s.ship.width + STEP[dir][0]

/** Nobody goes into the pool. Whoever was pushed in swims out, first of all. */
export function luresOf(c: Ctx, isSwimming = false): Lures {
  const { ship, player, pastime } = c.s
  const { walk, width, stairs } = lookup(ship)
  const footing = (tile: number) => {
    // Stairs are not included.
    if (tile === STAIRS) return 0
    return isSwimming && tile === WATER ? DRY : tile
  }
  const floor = walk.map(tile => footing(tile))
  for (const i of doorsOf(ship, r => SIGNED.has(r.kind)).keys()) floor[i] = 0
  // Whoever is home again stays put.
  for (const npc of ship.npcs) {
    if (npc.undead && !npc.home) floor[tileOf(c, npc)] = 0
  }
  // The player may sit on a chair that anybody can walk over.
  if (pastime) floor[tileOf(c, pastime.at)] = 0
  const stepsTo = (spots: readonly Spot[], open = floor) =>
    distances(
      { width, walk: open, stairs },
      ...spots.map(spot => tileOf(c, spot)),
    )
  // Whoever goes home walks around the player, who may rest there for an hour.
  const around = floor.with(tileOf(c, player), 0)
  // The sign at the pool says to shower first. None of them has.
  const isOutOfReach = isSwimming || isWater(ship, player.x, player.y)
  return {
    floor,
    player: stepsTo(isOutOfReach ? [] : [player]),
    guests: stepsTo(ship.npcs.filter(npc => canTurn(ship, npc))),
    buffet: stepsTo(ship.props.filter(p => p.kind === 'buffetCounter')),
    homeOf: npc => stepsTo([npc.home!], around),
  }
}

/** Those who are well go home. The others want the player, a guest or seconds. */
function lureOf(c: Ctx, npc: Npc, at: number, lures: Lures) {
  if (!isZombie(npc)) return lures.homeOf(npc)
  const steps = lures.player[at]!
  if (steps > 0 && steps <= NOTICES && !isCalm(c.s)) return lures.player
  return lures.guests[at]! > 0 ? lures.guests : lures.buffet
}

function walkerOf(c: Ctx, npc: Npc, lures: Lures): Walker {
  const at = tileOf(c, npc)
  const steps = lureOf(c, npc, at, lures)
  // Someone pushed into a doorway with a sign gets out.
  const isOffLimits = steps[at]! < 0
  const left = isOffLimits
    ? stepsBeside(steps, c.s.ship.width, at) + 1
    : steps[at]!
  const ways = DIRS.map(dir => tileBeside(c, at, dir)).filter(
    to => lures.floor[to] === DRY && steps[to]! >= 0 && steps[to]! < left,
  )
  return { npc, at, left, ways }
}

/** Two who meet head-on change places. An angry one pushes any zombie aside. */
const makesWay = (other: Walker, { npc, at, ways }: Walker) =>
  ways.includes(other.at) &&
  (other.ways.includes(at) || (isZombie(other.npc) && !isZombie(npc)))

/** Says where one step takes some people. The nearest go first. */
export function walk(c: Ctx, people: readonly Npc[], lures: Lures) {
  const waiting = people
    .map(npc => {
      const isSwimming = isWater(c.s.ship, npc.x, npc.y)
      return walkerOf(c, npc, isSwimming ? luresOf(c, true) : lures)
    })
    .toSorted((a, b) => a.left - b.left)
  const to = new Map(waiting.map(({ npc, at }) => [npc, at]))
  const taken = new Set([c.s.player, ...c.s.ship.npcs].map(p => tileOf(c, p)))
  const isWaiting = ({ npc, at }: Walker) => to.get(npc) === at
  for (const walker of waiting) {
    if (!isWaiting(walker)) continue
    const free = walker.ways.find(at => !taken.has(at))
    if (free !== undefined) {
      taken.delete(walker.at)
      taken.add(free)
      to.set(walker.npc, free)
      continue
    }
    const other = waiting.find(q => isWaiting(q) && makesWay(q, walker))
    if (!other) continue
    to.set(walker.npc, other.at)
    to.set(other.npc, walker.at)
  }
  return to
}
