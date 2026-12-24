import { distances, isOpenTile, lookup, stepsBeside } from '../grid'
import type { Ctx } from '../context'

const here = (c: Ctx) => c.s.player.y * c.s.ship.width + c.s.player.x

function stepsFrom(c: Ctx): Int16Array {
  return distances(lookup(c.s.ship).walk, c.s.ship.width, here(c))
}

/** Nearest prop of a kind, with the steps to stand beside it. */
export function nearestProp(c: Ctx, kind: string) {
  const { ship } = c.s
  const dist = stepsFrom(c)
  let best = { at: here(c), steps: -1 }
  for (const p of ship.props) {
    if (p.kind !== kind) continue
    const at = p.y * ship.width + p.x
    const steps = stepsBeside(dist, ship.width, at)
    if (steps >= 0 && (best.steps < 0 || steps < best.steps)) {
      best = { at, steps }
    }
  }
  return best
}

/** Nearest free tile that passes a test. */
export function nearestTile(c: Ctx, test: (i: number) => boolean) {
  const dist = stepsFrom(c)
  let best = { at: here(c), steps: -1 }
  for (const [i, element] of dist.entries()) {
    const steps = element!
    if (steps < 0 || (best.steps >= 0 && steps >= best.steps)) continue
    if (test(i)) best = { at: i, steps }
  }
  return best
}

export const isIndoors = (c: Ctx, i: number) => {
  const tile = c.s.ship.tiles[i]
  return isOpenTile(tile) && tile !== 'deck'
}
