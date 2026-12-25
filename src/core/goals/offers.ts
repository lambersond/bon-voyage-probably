import { stat } from '../body'
import { ahead, hereKind, narrate, setFlag, type Ctx } from '../context'
import { roomKindAt } from '../grid'
import { formatClock } from '../time'
import { defOf, finishGoal } from './goals'
import type { RoomKind } from '../types'
import type { GoalDef, GoalOffer, OfferedGoal } from './types'

/** Goal choices for a prop, a tile (by its name) or a member of staff. */
export function goalOffers(c: Ctx, via: string): OfferedGoal[] {
  const { x, y } = ahead(c)
  // Some things can be reached from outside of their room.
  const rooms = new Set([hereKind(c), roomKindAt(c.s.ship, x, y)])
  return c.s.goals.flatMap(({ id, status }) => {
    const g = defOf(id)
    if (status !== 'open' || !g.offer) return []
    return isOfferedBy(g, g.offer, via, rooms) ? [offerOf(c, g, g.offer)] : []
  })
}

function isOfferedBy(
  g: GoalDef,
  offer: GoalOffer,
  via: string,
  rooms: ReadonlySet<RoomKind | undefined>,
): boolean {
  return rooms.has(g.room) && (via === 'staff' || offer.props.includes(via))
}

function offerOf(c: Ctx, g: GoalDef, offer: GoalOffer): OfferedGoal {
  const { cost = 0, minutes, effect, text } = offer
  const early = c.s.clock < g.from
  const poor = cost > 0 && c.s.stats.money < cost
  let { hint } = offer
  if (early) hint = `Starts at ${formatClock(g.from)}`
  else if (poor) hint = `You need $${cost}`
  return {
    label: offer.label,
    hint,
    disabled: early || poor || c.y.urgent !== undefined,
    run: (q, spend) => {
      if (cost > 0) stat(q, 'money', -cost)
      // Started in time counts, even if the deadline passes meanwhile.
      setFlag(q, `doing:${g.id}`)
      spend(q, minutes)
      if (q.s.result) return
      effect?.(q)
      finishGoal(q, g.id)
      narrate(q, ...text)
    },
  }
}
