import { lookup } from '../grid'
import type { Ctx } from '../context'

/** Whether something can be put down here. */
export const freeTile = (c: Ctx, i: number) => {
  const { ship, player } = c.s
  return (
    lookup(ship).walk[i] === 1 &&
    i !== player.y * ship.width + player.x &&
    !ship.props.some(p => p.y * ship.width + p.x === i)
  )
}
