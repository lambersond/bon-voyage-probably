import { TILE } from '../atlas'
import { routeTo } from './route'
import type { ArrowPose, Point } from './types'
import type { GameState } from '@/core'

/** How far along the walk the arrow points. */
const LOOK_AHEAD = 5
/** A goal this close, in tiles, is on the screen. */
const IN_VIEW = { x: 6, y: 4 }

/** The tile the arrow points at while a countdown runs. */
export const tileAhead = (state: GameState): Point | undefined => {
  const { player, urgent } = state
  const target = urgent?.target
  if (!target) return
  const route = routeTo(state, target)
  const isInView =
    Math.abs(target.x - player.x) <= IN_VIEW.x &&
    Math.abs(target.y - player.y) <= IN_VIEW.y
  if (isInView && route.length <= LOOK_AHEAD + 1) return target
  return route[Math.min(LOOK_AHEAD, route.length) - 1] ?? target
}

/** Hangs over the goal, or circles the player and points along the walk. */
export const arrowPose = (
  player: Point,
  ahead: Point,
  isGoal: boolean,
  bob: number,
): ArrowPose => {
  if (isGoal) {
    return {
      texture: 'straight',
      angle: 90,
      x: ahead.x * TILE + 8,
      y: ahead.y * TILE - 12 - bob * 2,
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
