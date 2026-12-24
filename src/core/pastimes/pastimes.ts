import { expose } from '../body'
import { PASTIME_TEXT } from '../content'
import { toast, type Ctx } from '../context'
import { countRest, restingGoal } from '../goals'
import { PASTIMES, REMARKS_AT } from './constants'
import type { PastimeId } from '../types'

/** Settle down on a thing. Not while there is somewhere to be. */
export function settleDown(
  c: Ctx,
  id: PastimeId,
  { x, y }: { x: number; y: number },
) {
  if (c.y.urgent) return toast(c, 'You try to relax. The clock will not.')
  c.s.pastime = {
    id,
    ...PASTIMES[id],
    at: { x, y },
    minutes: 0,
    goal: restingGoal(c, id),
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
