import { isWater, STEP, type Dir, type GameState } from '@/core'

/** How much of a tile the stone rim takes up at the sides of the pool. */
const RIM = 4

/** How deep it is there, and how far to keep from the rim, in pixels. */
const depthsAt = ({ ship }: GameState, x: number, y: number) => {
  if (!isWater(ship, x, y)) return { depth: 0, aside: 0 }
  const away = Number(isWater(ship, x + 1, y)) - Number(isWater(ship, x - 1, y))
  return { depth: 1, aside: away * RIM }
}

/**
 * How deep in the water the player is on the way to the next tile: 0 is dry,
 * 1 swims, and in between they climb in or out.
 */
export const wading = (state: GameState, dir: Dir, progress: number) => {
  const { x, y } = state.player
  const [dx, dy] = STEP[dir]
  const from = depthsAt(state, x, y)
  if (progress === 0) return from
  const to = depthsAt(state, x + dx, y + dy)
  // The rim is halfway, so one half of the step is dry.
  const wet = to.depth === 1 ? progress : 1 - progress
  return {
    depth: from.depth === to.depth ? to.depth : Math.max(0, wet * 2 - 1),
    aside: from.aside + (to.aside - from.aside) * progress,
  }
}
