import { flag, hereKind, setFlag, type Ctx } from '../context'
import { isOnMainDeck, isWater } from '../grid'
import { startToLikeIt } from './bite'
import { SIGNED } from './constants'
import { firstToTurn, turned } from './guests'

/** Lunch has settled. There is no shrimp left. */
export function startOutbreak(c: Ctx) {
  const { ship } = c.s
  const first = firstToTurn(c.s)
  const npcs = ship.npcs.map(npc => (first.includes(npc) ? turned(npc) : npc))
  c.s.ship = { ...ship, npcs }
  c.y.sched = c.y.sched.filter(q => q.id !== 'dodgyShrimp')
  setFlag(c, 'zombies')
  if (flag(c, 'shrimp')) startToLikeIt(c, 'You had the shrimp, too.')
}

/** Whether any of them would come to where the player is. */
export function isWithinReach(c: Ctx) {
  const { ship, player } = c.s
  const kind = hereKind(c)
  return (
    isOnMainDeck(ship, player) &&
    !isWater(ship, player.x, player.y) &&
    !(kind && SIGNED.has(kind))
  )
}
