import { chairFacing, CHAR_H, CHAR_OFFSET, TILE } from '../atlas'
import { STEP, type GameState, type PastimeView } from '@/core'
import type { Point, Pose } from './types'

/** Rows that show of someone who sits. */
const SITTING = 19
/** A railing hides the shoes behind it. */
const BEHIND_RAILING = 20
/** From behind, the back of a chair hides all but the head. */
const BEHIND_CHAIR = 12
/** How far to move over to the railing and to the edge of the pool. */
const TO_RAILING = 8
const TO_POOL = 6

/** The picture of someone on a tile, moved by some pixels. */
const on = ({ x, y }: Point, dx: number, dy: number) => ({
  x: x * TILE + CHAR_OFFSET.dx + dx,
  y: y * TILE + CHAR_OFFSET.dy + dy,
  footY: (y + 1) * TILE,
})

/**
 * Where the player is while they rest, and how much of them shows. A swimmer
 * moves about and has no pose.
 */
export const restingPose = (
  { ship, player }: GameState,
  { id, at }: PastimeView,
): Pose | undefined => {
  const { facing } = player
  const [dx, dy] = STEP[facing]
  switch (id) {
    case 'railing': {
      return {
        ...on(player, dx * TO_RAILING, dy * TO_RAILING),
        facing,
        rows: facing === 'down' ? BEHIND_RAILING : CHAR_H,
      }
    }
    case 'poolside': {
      return {
        ...on(player, dx * TO_POOL, dy * TO_POOL + 3),
        facing,
        rows: SITTING,
      }
    }
    case 'deckChair': {
      return { ...on(at, 0, 0), facing: 'down', rows: CHAR_H }
    }
    case 'chair': {
      const chair = ship.props.find(
        p => p.kind === 'chair' && p.x === at.x && p.y === at.y,
      )
      const way = chair ? chairFacing(ship.props, chair) : facing
      return {
        ...on(at, 0, 3),
        facing: way,
        rows: way === 'up' ? BEHIND_CHAIR : SITTING,
      }
    }
  }
}
