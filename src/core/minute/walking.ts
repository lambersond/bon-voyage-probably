import { minute } from './minute'
import { watchTheDoor } from './urgent'
import type { Ctx } from '../context'

/** One step. Only every so many of them take a minute. */
export function stride(c: Ctx) {
  c.y.stride++
  if (c.y.stride >= c.s.pace) {
    c.y.stride = 0
    minute(c)
  } else if (c.y.urgent?.kind === 'wave') watchTheDoor(c)
}

/** The minutes that a walk takes at most. */
export const minutesFor = (c: Ctx, steps: number) => Math.ceil(steps / c.s.pace)
