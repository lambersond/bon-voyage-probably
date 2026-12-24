import { stat } from '../body'
import { hereKind, narrate, setFlag, type Ctx } from '../context'
import { formatClock } from '../time'
import { defOf, finishGoal } from './goals'
import type { RoomKind } from '../types'
import type { GoalDef, GoalOffer, OfferedGoal } from './types'

/** Things that offer their goals in whatever room they stand. */
const ANYWHERE: ReadonlySet<string> = new Set(['railing', 'lifeRing'])

/** Goal choices for a prop, a tile (by its name) or a member of staff. */
export function goalOffers(c: Ctx, via: string): OfferedGoal[] {
  const here = hereKind(c)
  return c.s.goals.flatMap(({ id, status }) => {
    const g = defOf(id)
    if (status !== 'open' || !g.offer) return []
    return isOfferedBy(g, g.offer, via, here) ? [offerOf(c, g, g.offer)] : []
  })
}

function isOfferedBy(
  g: GoalDef,
  offer: GoalOffer,
  via: string,
  here: RoomKind | undefined,
): boolean {
  if (via === 'staff') return here === g.room
  if (!offer.props.includes(via)) return false
  // Every deck chair will do for lying down, but the class is at the pool.
  if (via === 'deckChair') return g.room === 'pool'
  return ANYWHERE.has(via) || here === g.room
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
