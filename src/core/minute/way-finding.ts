import {
  deckAt,
  depthOf,
  distances,
  endOf,
  isOpenTile,
  lookup,
  stepsBeside,
  tileOf,
} from '../grid'
import type { Ctx } from '../context'
import type { GameState, Ship, Spot } from '../types'

const here = ({ player, ship }: GameState) => tileOf(ship, player)

const rowOf = ({ width }: Ship, at: number) => ({ y: Math.floor(at / width) })

/** Steps to every tile where a walk can end, which is never in the water. */
const stepsFrom = (s: GameState, goals: readonly number[] = []): Int16Array => {
  const { player, ship } = s
  const end = endOf(ship, player, ...goals.map(at => rowOf(ship, at)))
  const dist = distances({ ...lookup(ship), end }, here(s))
  return dist.map((steps, i) => (ship.tiles[i] === 'pool' ? -1 : steps))
}

/** Nobody is sent into the restricted area, or deeper into it. */
export const isAllowed = ({ player, ship }: GameState, at: number) =>
  depthOf(deckAt(ship, rowOf(ship, at))) <= depthOf(deckAt(ship, player))

/**
 * Nearest of some tiles, with the steps to stand on it, or else beside it. One
 * deeper in the restricted area only counts if there is no other.
 */
export function nearestOf(s: GameState, tiles: readonly number[]) {
  const allowed = tiles.filter(at => isAllowed(s, at))
  const goals = allowed.length > 0 ? allowed : tiles
  const dist = stepsFrom(s, goals)
  let best = { at: here(s), steps: -1 }
  for (const at of goals) {
    const onIt = dist[at]!
    const steps = onIt < 0 ? stepsBeside(dist, s.ship.width, at) : onIt
    if (steps >= 0 && (best.steps < 0 || steps < best.steps)) {
      best = { at, steps }
    }
  }
  return best
}

/** The minutes that a walk takes at most. */
export const minutesFor = ({ s }: Ctx, steps: number) =>
  Math.ceil(steps / s.pace)

/**
 * The minutes for whoever goes back up the stairs. From the last deck the lift
 * is a lot quicker, but nobody knows where it goes who has not been in it.
 */
export function minutesByStairs({ s }: Ctx, to: Spot) {
  const { stairs, ...ground } = lookup(s.ship)
  const known = [...stairs].filter(([at]) => s.ship.tiles[at] !== 'lift')
  const dist = distances({ ...ground, stairs: new Map(known) }, here(s))
  return Math.ceil(dist[tileOf(s.ship, to)]! / s.pace)
}

/** The minutes that it takes to walk to the player's own cabin. */
export const minutesHome = (s: GameState) =>
  Math.ceil(nearestOf(s, [tileOf(s.ship, s.ship.spawn)]).steps / s.pace)

/** Nearest prop of a kind that works, with the steps to stand beside it. */
export function nearestProp({ s }: Ctx, kind: string) {
  const { props, width } = s.ship
  const found = props.filter(p => p.kind === kind && !p.isBroken)
  return nearestOf(
    s,
    found.map(p => p.y * width + p.x),
  )
}

/** Nearest free tile that passes a test. */
export function nearestTile({ s }: Ctx, test: (i: number) => boolean) {
  const dist = stepsFrom(s)
  let best = { at: here(s), steps: -1 }
  for (const [i, element] of dist.entries()) {
    const steps = element!
    if (steps < 0 || (best.steps >= 0 && steps >= best.steps)) continue
    if (isAllowed(s, i) && test(i)) best = { at: i, steps }
  }
  return best
}

export const isIndoors = (c: Ctx, i: number) => {
  const tile = c.s.ship.tiles[i]
  return isOpenTile(tile) && tile !== 'deck'
}
