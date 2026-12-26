import {
  blockersOf,
  isOnTheWay,
  isWalkable,
  isWater,
  STEP,
  type GameState,
} from '@/core'
import type { Point } from './types'

const STEPS = Object.values(STEP)

/** How many more steps it may take to go around zombies. */
const DETOUR = 6

/**
 * The walk from the player to a tile, without the starting tile. The last
 * tile is dry, and next to the goal when the goal is solid or in the water.
 * It leads around zombies, unless that takes too long.
 */
export const routeTo = (state: GameState, goal: Point): Point[] => {
  const direct = search(state, goal, [])
  const blockers = blockersOf(state)
  if (blockers.length === 0) return direct
  const around = search(state, goal, blockers)
  const isShort = around.length <= direct.length + DETOUR
  return around.length > 0 && isShort ? around : direct
}

const search = (
  state: GameState,
  goal: Point,
  avoid: readonly Point[],
): Point[] => {
  const { ship, player } = state
  const w = ship.width
  const at = (p: Point) => p.y * w + p.x
  const taken = new Set(avoid.map(p => at(p)))
  const isDry = (p: Point) => !isWater(ship, p.x, p.y)
  const done =
    isDry(goal) && isWalkable(state, goal.x, goal.y)
      ? (p: Point) => p.x === goal.x && p.y === goal.y
      : (p: Point) =>
          isDry(p) && Math.abs(p.x - goal.x) + Math.abs(p.y - goal.y) === 1

  const from = new Map<number, Point | undefined>([[at(player), undefined]])
  const queue: Point[] = [{ x: player.x, y: player.y }]
  for (let i = 0; i < queue.length; i++) {
    const here = queue[i]!
    if (done(here)) {
      const path: Point[] = []
      let p: Point | undefined = here
      while (p) {
        path.unshift(p)
        p = from.get(at(p))
      }
      return path.slice(1)
    }
    for (const [dx, dy] of STEPS) {
      const next = { x: here.x + dx, y: here.y + dy }
      if (from.has(at(next)) || taken.has(at(next))) continue
      if (!isOnTheWay(state, here, next)) continue
      from.set(at(next), here)
      queue.push(next)
    }
  }
  return []
}
