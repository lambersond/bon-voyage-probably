import { lookup } from '../grid'
import type { Ctx } from '../context'
import type { Spot } from '../types'

/**
 * Whether something can be put down here. Not where somebody belongs, and not
 * at the foot of the stairs.
 */
export const freeTile = (c: Ctx, i: number) => {
  const { ship, player } = c.s
  const isHere = ({ x, y }: Spot) => y * ship.width + x === i
  return (
    lookup(ship).walk[i] === 1 &&
    !isHere(player) &&
    !ship.stairs.some(({ to }) => isHere(to)) &&
    !ship.props.some(p => isHere(p)) &&
    !ship.npcs.some(n => isHere(n) || (n.home && isHere(n.home)))
  )
}
