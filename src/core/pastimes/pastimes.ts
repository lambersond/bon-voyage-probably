import { canHeal, expose } from '../body'
import { LOW_HEALTH } from '../constants'
import { PASTIME_TEXT } from '../content'
import { toast, type Ctx } from '../context'
import { countRest, restingGoal, warnEarly } from '../goals'
import { isWater } from '../grid'
import { PASTIMES, REMARKS_AT } from './constants'
import type { PastimeId, Spot } from '../types'

/** Settle down on a thing. Not while there is somewhere to be. */
export function settleDown(c: Ctx, id: PastimeId, { x, y }: Spot) {
  if (c.y.urgent) return toast(c, "You try to relax. The clock won't let you.")
  c.s.pastime = {
    id,
    ...PASTIMES[id],
    at: { x, y },
    minutes: 0,
    goal: restingGoal(c, id),
  }
  warnEarly(c, id)
}

/** Whoever is in the water swims, for as long as they stay in it. */
export function swim(c: Ctx) {
  const { ship, player, pastime, phase, stats } = c.s
  const { x, y } = player
  if (!isWater(ship, x, y)) {
    if (pastime?.id === 'swim') c.s.pastime = undefined
    return
  }
  // After the last warning, no time may go by unless the player means it.
  const isDying = stats.health <= LOW_HEALTH && !canHeal(c.s)
  if (pastime) c.s.pastime = { ...pastime, at: { x, y } }
  else if (phase === 'explore' && !c.y.urgent && !isDying) {
    settleDown(c, 'swim', player)
  }
}

/** One minute of it. Rest heals faster, which `needs` takes care of. */
export function unwind(c: Ctx) {
  const { pastime } = c.s
  if (!pastime) return
  const { id } = pastime
  const minutes = pastime.minutes + 1
  countRest(c, id)
  // Whoever has just finished a goal is getting up.
  if (!c.s.pastime) return
  c.s.pastime = { ...pastime, minutes, goal: restingGoal(c, id) }
  if (id === 'swim' && c.s.clock % 10 === 0) expose(c, c.s.outbreak)
  remark(c, id, minutes)
}

function remark(c: Ctx, id: PastimeId, minutes: number) {
  const n = REMARKS_AT.indexOf(minutes % 60)
  if (n === -1) return
  const lines = PASTIME_TEXT[id]
  const start = c.s.clock - minutes
  toast(c, lines[(n + start) % lines.length]!)
}
