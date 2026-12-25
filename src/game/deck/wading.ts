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
  const isGoingIn = to.depth === 1
  const way = isGoingIn ? progress : 1 - progress
  // The rim is halfway, so one half of the step is dry. At the lower side of
  // the pool, the feet are over the deck for longer.
  const dry = dir === (isGoingIn ? 'up' : 'down') ? 0.75 : 0.5
  const wet = Math.max(0, (way - dry) / (1 - dry))
  return {
    depth: from.depth === to.depth ? to.depth : wet,
    aside: from.aside + (to.aside - from.aside) * progress,
  }
}
