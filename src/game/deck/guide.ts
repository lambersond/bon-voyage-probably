import { TILE } from '../atlas'
import { legTo } from './route'
import { goalPlace, isWater, type GameState } from '@/core'
import type { Ahead, ArrowPose, Point } from './types'

/** How far along the walk the arrow points. */
const LOOK_AHEAD = 5
/** A goal this close, in tiles, is on the screen. */
const IN_VIEW = { x: 6, y: 4 }

/** Where the arrow leads. A countdown comes before the goal they picked. */
export const destination = (
  state: GameState,
  picked?: string,
): Point | undefined => {
  if (state.urgent) return state.urgent.target
  return picked === undefined ? undefined : goalPlace(state, picked)
}

/** The tile the arrow points at on the way there, or the stairs. */
export const tileAhead = (state: GameState, target: Point): Ahead => {
  const { player, ship } = state
  const { route, goal } = legTo(state, target)
  const end = { x: goal.x, y: goal.y, isGoal: true }
  // A swimmer has to see the way out first, however near the goal is.
  if (isWater(ship, player.x, player.y)) {
    const shore = route.find(({ x, y }) => !isWater(ship, x, y))
    return shore ? { ...shore, isGoal: false } : end
  }
  const isInView =
    Math.abs(goal.x - player.x) <= IN_VIEW.x &&
    Math.abs(goal.y - player.y) <= IN_VIEW.y
  if (isInView && route.length <= LOOK_AHEAD + 1) return end
  const next = route[Math.min(LOOK_AHEAD, route.length) - 1]
  return next ? { ...next, isGoal: false } : end
}

/** Hangs at the goal, or circles the player and points along the walk. */
export const arrowPose = (
  player: Point,
  ahead: Point,
  isGoal: boolean,
  bob: number,
): ArrowPose => {
  if (isGoal) {
    const x = ahead.x * TILE
    const y = ahead.y * TILE
    const reach = 12 + bob * 2
    // Over the goal, it would hang in the face of whoever passes right above.
    const isAbove = Math.abs(player.y + TILE - y) < TILE
    return {
      texture: 'straight',
      angle: isAbove ? -90 : 90,
      x: x + 8,
      y: isAbove ? y + TILE + reach : y - reach,
    }
  }
  const toX = ahead.x * TILE - player.x
  const toY = ahead.y * TILE - player.y
  const turn = Math.round(Math.atan2(toY, toX) / (Math.PI / 4))
  const angle = (turn * Math.PI) / 4
  const reach = 25 + bob * 2
  const isStraight = turn % 2 === 0
  return {
    texture: isStraight ? 'straight' : 'slanted',
    angle: (isStraight ? turn : turn - 1) * 45,
    x: Math.round(player.x + 8 + Math.cos(angle) * reach) + 0.5,
    y: Math.round(player.y + 4 + Math.sin(angle) * reach) + 0.5,
  }
}
